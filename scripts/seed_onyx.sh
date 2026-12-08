#!/usr/bin/env bash
set -euo pipefail

# Seed live MintMark state on Onyx Testnet (onyx-1) across all 3 monetary modes
# plus a short-lived demurrage series ("flash") to prove live on-chain CommonsShare > 0
# and post-expiry ReclaimExpired settlement.
#
# Onyx-1 block speed is ~3.72s/block (~23,213 blocks/day):
#   1. grant    - Expiring Grant Note (1,000 ugnot/unit, +700,000 blocks ~ 30 days)
#   2. freigeld - Gesell Demurrage Note (1,000 ugnot/unit, +500,000 blocks ~ 21.5 days, 60% floor)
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

MINTMARK_PKG="gno.land/r/${DEPLOY_ADDR}/mintmark"
KIOSK_PKG="gno.land/r/${DEPLOY_ADDR}/mintmark_kiosk"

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
echo "Kiosk:    ${KIOSK_ADDR}"

echo ""
echo "==> 1. CreateSeries: grant (Mode 1: Expiring Grant, +700,000 blocks ~ 30 days)"
call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" CreateSeries "" \
  "grant" "Builder Stipend Grant" "1" "1000" "700000" "0" "0" "100000" "false" "$COMMONS_ADDR"

echo ""
echo "==> 2. CreateSeries: freigeld (Mode 2: Gesell Demurrage, +500,000 blocks ~ 21.5 days, 60% floor)"
call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" CreateSeries "" \
  "freigeld" "Tavern Commons Freigeld" "2" "1000" "500000" "6000" "0" "100000" "false" "$COMMONS_ADDR"

echo ""
echo "==> 3. CreateSeries: brew (Mode 3: 50:50 Co-Funded Merchant-Only + 2,000,000 ugnot initial match pool)"
call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" CreateSeries "2000000ugnot" \
  "brew" "Tavern Co-Funded Brew" "3" "1000" "0" "0" "5000" "100000" "true" "$COMMONS_ADDR"

echo ""
echo "==> 4. Allowlist Kiosk realm on brew"
call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" AddMerchant "" "brew" "$KIOSK_ADDR"

echo ""
echo "==> 5. Register Kiosk menu items"
call_tx "$DEPLOY_KEY" "$KIOSK_PKG" AddItem "" \
  "mead" "Honey Mead" "Spiced tavern honey mead — 50% sponsor matched via brew notes" "brew" "500" "$MERCHANT_ADDR"
call_tx "$DEPLOY_KEY" "$KIOSK_PKG" AddItem "" \
  "forge" "Forge Workshop Pass" "Full-day builder bench pass paid in grant notes" "grant" "1000" "$MERCHANT_ADDR"
call_tx "$DEPLOY_KEY" "$KIOSK_PKG" AddItem "" \
  "coffee" "Commons Espresso" "Roasted house espresso — demurrage decay funds Commons Vault" "freigeld" "250" "$MERCHANT_ADDR"

echo ""
echo "==> 6. Patron mints 1,500 grant notes (1,500,000 ugnot)"
call_tx "$PATRON_KEY" "$MINTMARK_PKG" Mint "1500000ugnot" "grant" ""

echo ""
echo "==> 7. Patron mints 1,000 freigeld notes (1,000,000 ugnot)"
call_tx "$PATRON_KEY" "$MINTMARK_PKG" Mint "1000000ugnot" "freigeld" ""

echo ""
echo "==> 8. Patron CoFundMints 1,000 brew notes (pays 500,000 ugnot; sponsor matches 500,000 ugnot)"
call_tx "$PATRON_KEY" "$MINTMARK_PKG" CoFundMint "500000ugnot" "brew" ""

echo ""
echo "==> 9. Query Patron native bank balances (consensus bank holds all 3 native denoms)"
gnokey query -remote "$REMOTE" "bank/balances/${PATRON_ADDR}"

echo ""
echo "==> 10. Anti-arbitrage live check: EOA direct Redeem on merchant-only brew MUST fail"
if call_tx "$PATRON_KEY" "$MINTMARK_PKG" Redeem "100/${MINTMARK_PKG}:brew" "brew" 2>&1; then
  echo "ERROR: direct EOA redeem on brew should have aborted!" >&2
  exit 1
else
  echo "PASS: live onyx-1 rejected direct EOA redeem on merchant-only brew."
fi

echo ""
echo "==> 11. Patron buys Honey Mead at Kiosk in 1-Tx with ZERO approve() (500 brew -> 500,000 ugnot instant merchant payout)"
call_tx "$PATRON_KEY" "$KIOSK_PKG" Buy "500/${MINTMARK_PKG}:brew" "mead"

echo ""
echo "==> 12. Patron buys Commons Espresso in 1-Tx with 250 freigeld"
call_tx "$PATRON_KEY" "$KIOSK_PKG" Buy "250/${MINTMARK_PKG}:freigeld" "coffee"

echo ""
echo "==> 13. Short-lived Demurrage lifecycle proof (flash, +20 blocks ~ 75s, 60% floor)"
FLASH_OUT="$(call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" CreateSeries "" \
  "flash" "Flash Demurrage Proof" "2" "1000" "20" "6000" "0" "10000" "false" "$COMMONS_ADDR")"
echo "$FLASH_OUT"
FLASH_START="$(echo "$FLASH_OUT" | awk '/^HEIGHT:/ { print $2 }' | head -n 1)"
FLASH_EXPIRY=$((FLASH_START + 20))
echo "flash created at height ${FLASH_START}, expires at height ${FLASH_EXPIRY}"

echo ""
echo "==> 14. Patron mints 500 flash notes (500,000 ugnot)"
call_tx "$PATRON_KEY" "$MINTMARK_PKG" Mint "500000ugnot" "flash" ""

echo ""
echo "==> Waiting until height >= $((FLASH_START + 6)) for visible mid-window demurrage decay (~12%)"
while [ "$(current_height)" -lt "$((FLASH_START + 6))" ]; do
  sleep 4
done

echo ""
echo "==> 15. Patron redeems 200 flash mid-window (live CommonsShare > 0 transfer to ${COMMONS_ADDR})"
call_tx "$PATRON_KEY" "$MINTMARK_PKG" Redeem "200/${MINTMARK_PKG}:flash" "flash"

echo ""
echo "==> Waiting until height >= ${FLASH_EXPIRY} so flash expires for live ReclaimExpired proof"
while [ "$(current_height)" -lt "${FLASH_EXPIRY}" ]; do
  sleep 4
done

echo ""
echo "==> 16. Issuer calls ReclaimExpired(flash) — settles 40% decay on unredeemed supply to Commons Vault + 60% floor to Issuer"
call_tx "$DEPLOY_KEY" "$MINTMARK_PKG" ReclaimExpired "" "flash"

echo ""
echo "==> 17. Final Patron & Commons Vault native bank balances"
echo "Patron (${PATRON_ADDR}):"
gnokey query -remote "$REMOTE" "bank/balances/${PATRON_ADDR}"
echo "Commons (${COMMONS_ADDR}):"
gnokey query -remote "$REMOTE" "bank/balances/${COMMONS_ADDR}"
echo "Deployer (${DEPLOY_ADDR}):"
gnokey query -remote "$REMOTE" "bank/balances/${DEPLOY_ADDR}"
