#!/usr/bin/env bash
set -euo pipefail

# Seed live MintMark v2 state on Onyx Testnet (onyx-1) across all 3 monetary
# modes, plus a short-lived demurrage series ("flash") that proves on chain:
# a late minter pays today's value (with change refunded), decay reaches the
# commons as it accrues, the issuer cannot reclaim a demurrage series, and the
# floor stays redeemable after expiry.
#
# Onyx-1 block speed is ~3.72s/block (~23,213 blocks/day):
#   1. grant    - Expiring Grant Note (1,000 ugnot/unit, +700,000 blocks ~ 30 days)
#   2. freigeld - Demurrage Note (1,000 ugnot/unit, +500,000 blocks ~ 21.5 days, 60% floor)
#   3. brew     - 50:50 Co-Funded Merchant-Only Note (allowlisted Tavern Kiosk, perpetual)
#   4. flash    - Short-lived Demurrage Proof (1,000 ugnot/unit, +20 blocks ~ 75s, 60% floor)

REMOTE="${REMOTE:-https://rpc.onyx.testnets.gno.land:443}"
CHAIN_ID="${CHAIN_ID:-onyx-1}"
DEPLOY_KEY="${DEPLOY_KEY:-mintmark_deployer}"
PATRON_KEY="${PATRON_KEY:-mintmark_patron}"
COMMONS_KEY="${COMMONS_KEY:-mintmark_commons}"
KEY_PASS="${KEY_PASS:-}"
GAS_WANTED="${GAS_WANTED:-25000000}"
GAS_FEE="${GAS_FEE:-100000ugnot}"

if ! command -v gnokey >/dev/null 2>&1; then
  export PATH="$(go env GOPATH)/bin:$PATH"
fi

get_addr() {
  gnokey list | awk -v k="$1" '$2 == k { for (i=1; i<=NF; i++) if ($i == "addr:") print $(i+1) }'
}

current_height() {
  curl -sS "${REMOTE}/status" | jq -r '.result.sync_info.latest_block_height'
}

DEPLOY_ADDR="$(get_addr "$DEPLOY_KEY")"
PATRON_ADDR="$(get_addr "$PATRON_KEY")"
COMMONS_ADDR="${COMMONS_ADDR:-$(get_addr "$COMMONS_KEY")}"
if [ -z "$COMMONS_ADDR" ] || [ "$COMMONS_ADDR" = "$DEPLOY_ADDR" ]; then
  COMMONS_ADDR="g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864"
fi
MERCHANT_ADDR="${MERCHANT_ADDR:-$DEPLOY_ADDR}"

MINTMARK_PKG="gno.land/r/${DEPLOY_ADDR}/mintmark/v2"
KIOSK_PKG="gno.land/r/${DEPLOY_ADDR}/mintmark_kiosk/v2"

call_tx() {
  local key="$1"
  local pkg="$2"
  local fn="$3"
  local send="$4"
  shift 4

  local cmd=(gnokey maketx call -pkgpath "$pkg" -func "$fn" -gas-wanted "$GAS_WANTED" -gas-fee "$GAS_FEE" -max-deposit 5000000ugnot -broadcast -chainid "$CHAIN_ID" -remote "$REMOTE")
  if [ -n "$send" ]; then
    cmd+=(-send "$send")
  fi
  for a in "$@"; do
    cmd+=(-args "$a")
  done
  if [ -n "$KEY_PASS" ]; then
    printf '%s\n' "$KEY_PASS" | "${cmd[@]}" -insecure-password-stdin "$key"
  else
    "${cmd[@]}" "$key"
  fi
}

echo "==> Resolving Kiosk realm address via vm/qeval"
KIOSK_ADDR="$(gnokey query -remote "$REMOTE" -data "${KIOSK_PKG}.KioskAddress()" vm/qeval | sed -n 's/.*"\(g1[a-z0-9]*\)".*/\1/p' | head -n 1)"
if [ -z "$KIOSK_ADDR" ]; then
  echo "error: could not resolve KioskAddress()" >&2
  exit 1
fi
echo "Deployer: ${DEPLOY_ADDR}"
echo "Patron:   ${PATRON_ADDR}"
echo "Commons:  ${COMMONS_ADDR}"
echo "Merchant: ${MERCHANT_ADDR}"
echo "Kiosk:    ${KIOSK_ADDR}"

wait_height() {
  while [ "$(current_height)" -lt "$1" ]; do
    sleep 4
  done
}

echo ""
echo "==> 1. CreateSeries: grant (Mode 1: Expiring Grant, +700,000 blocks ~ 30 days)"
call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" CreateSeries "" \
  "grant" "Builder Stipend Grant" "1" "1000" "700000" "0" "0" "100000" "false" "$COMMONS_ADDR"

echo ""
echo "==> 2. CreateSeries: freigeld (Mode 2: Demurrage, +500,000 blocks ~ 21.5 days, 60% floor)"
call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" CreateSeries "" \
  "freigeld" "Tavern Commons Freigeld" "2" "1000" "500000" "6000" "0" "100000" "false" "$COMMONS_ADDR"

echo ""
echo "==> 3. CreateSeries: brew (Mode 3: 50:50 Co-Funded Merchant-Only + 2,000,000 ugnot initial match pool)"
call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" CreateSeries "2000000ugnot" \
  "brew" "Tavern Co-Funded Brew" "3" "1000" "0" "0" "5000" "100000" "true" "$COMMONS_ADDR"

echo ""
echo "==> 4. Issuer allowlists the kiosk on every series and binds its payout to ${MERCHANT_ADDR}"
for sym in grant freigeld brew; do
  call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" AddMerchant "" "$sym" "$KIOSK_ADDR" "$MERCHANT_ADDR"
done

echo ""
echo "==> 5. Register kiosk menu items (the kiosk no longer names a payout address)"
call_tx "$DEPLOY_KEY" "$KIOSK_PKG" AddItem "" \
  "mead" "Honey Mead" "Spiced tavern honey mead, half paid by the sponsor via brew notes" "brew" "500"
call_tx "$DEPLOY_KEY" "$KIOSK_PKG" AddItem "" \
  "water" "Cup of Water" "Cheapest thing on the menu: try a checkout for 5,000 ugnot of your own" "brew" "10"
call_tx "$DEPLOY_KEY" "$KIOSK_PKG" AddItem "" \
  "forge" "Forge Workshop Pass" "Full-day builder bench pass paid in grant notes" "grant" "1000"
call_tx "$DEPLOY_KEY" "$KIOSK_PKG" AddItem "" \
  "coffee" "Commons Espresso" "House espresso paid in freigeld; decay funds the commons" "freigeld" "250"

echo ""
echo "==> 6. Patron mints 1,500 grant notes (1,500,000 ugnot)"
call_tx "$PATRON_KEY" "$MINTMARK_PKG" Mint "1500000ugnot" "grant" "" "1500"

echo ""
echo "==> 7. Patron mints 1,000 freigeld notes (attaches 1,000,000 ugnot; any change comes back)"
call_tx "$PATRON_KEY" "$MINTMARK_PKG" Mint "1000000ugnot" "freigeld" "" "1000"

echo ""
echo "==> 8. Patron co-funds 1,000 brew notes (pays 500,000 ugnot; sponsor pool adds 500,000)"
call_tx "$PATRON_KEY" "$MINTMARK_PKG" CoFundMint "500000ugnot" "brew" ""

echo ""
echo "==> 9. Patron native bank balances (all three notes are bank coins)"
gnokey query -remote "$REMOTE" "bank/balances/${PATRON_ADDR}"

echo ""
echo "==> 10. Direct Redeem of merchant-only brew MUST fail"
if call_tx "$PATRON_KEY" "$MINTMARK_PKG" Redeem "100/${MINTMARK_PKG}:brew" "brew" 2>&1; then
  echo "ERROR: direct redeem on brew should have aborted!" >&2
  exit 1
else
  echo "PASS: onyx-1 rejected direct redeem on merchant-only brew."
fi

echo ""
echo "==> 11. Patron buys Honey Mead in one transaction (500 brew -> 500,000 ugnot to the bound payout)"
call_tx "$PATRON_KEY" "$KIOSK_PKG" Buy "500/${MINTMARK_PKG}:brew" "mead"

echo ""
echo "==> 12. Patron buys Commons Espresso with 250 freigeld"
call_tx "$PATRON_KEY" "$KIOSK_PKG" Buy "250/${MINTMARK_PKG}:freigeld" "coffee"

echo ""
echo "==> 13. Short demurrage lifecycle (flash, +20 blocks, 60% floor)"
FLASH_OUT="$(call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" CreateSeries "" \
  "flash" "Flash Demurrage Proof" "2" "1000" "20" "6000" "0" "10000" "false" "$COMMONS_ADDR")"
echo "$FLASH_OUT"
FLASH_START="$(echo "$FLASH_OUT" | awk '/^HEIGHT:/ { print $2 }' | head -n 1)"
FLASH_EXPIRY=$((FLASH_START + 20))
echo "flash created at height ${FLASH_START}, expires at height ${FLASH_EXPIRY}"

echo ""
echo "==> 14. Patron mints 500 flash at the start (attaches 500,000 ugnot)"
call_tx "$PATRON_KEY" "$MINTMARK_PKG" Mint "500000ugnot" "flash" "" "500"

echo ""
echo "==> 15. Late mint: at >= start+8 blocks, deployer attaches 100,000 ugnot for 100 flash and gets change back"
wait_height "$((FLASH_START + 8))"
call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" Mint "100000ugnot" "flash" "" "100"

echo ""
echo "==> 16. Patron redeems 200 flash mid-window (accrued decay of all flash notes goes to the commons)"
call_tx "$PATRON_KEY" "$MINTMARK_PKG" Redeem "200/${MINTMARK_PKG}:flash" "flash"

echo ""
echo "==> Waiting until height >= ${FLASH_EXPIRY} (flash expiry)"
wait_height "${FLASH_EXPIRY}"

echo ""
echo "==> 17. Issuer ReclaimExpired(flash) MUST fail: demurrage series never close"
if call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" ReclaimExpired "" "flash" 2>&1; then
  echo "ERROR: reclaim of a demurrage series should have aborted!" >&2
  exit 1
else
  echo "PASS: onyx-1 refused to let the issuer take the holders' floor."
fi

echo ""
echo "==> 18. After expiry, patron still redeems 100 flash at the 60% floor"
call_tx "$PATRON_KEY" "$MINTMARK_PKG" Redeem "100/${MINTMARK_PKG}:flash" "flash"

echo ""
echo "==> 19. Final balances"
for who in "Patron:${PATRON_ADDR}" "Commons:${COMMONS_ADDR}" "Deployer:${DEPLOY_ADDR}"; do
  echo "${who%%:*} (${who#*:}):"
  gnokey query -remote "$REMOTE" "bank/balances/${who#*:}"
done
