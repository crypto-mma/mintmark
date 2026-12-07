#!/usr/bin/env bash
set -euo pipefail

# End-to-end local verification on ephemeral gnodev (v1.8.1).
# Verifies all 3 modes, 1-Tx Kiosk checkout, anti-arbitrage rejection,
# gnoweb rendering, and :api/state JSON validity.

export PATH="$(go env GOPATH)/bin:/opt/homebrew/bin:$PATH"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP_DIR="/tmp/mintmark-local-e2e"
rm -rf "$TMP_DIR"
mkdir -p "$TMP_DIR/keys"

# Copy workspace into tmp and rewrite address to gnodev default dev account so
# gnodev auto-loads all 3 packages as live local realms.
DEV_ADDR="g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5"
PATRON_ADDR="g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd"
cp -R "$ROOT_DIR/gnowork.toml" "$ROOT_DIR/p" "$ROOT_DIR/r" "$TMP_DIR/"
CUR_ADDR="$(sed -n 's/^module = "gno\.land\/p\/\([^/]*\)\/banknote"/\1/p' "$TMP_DIR/p/banknote/gnomod.toml")"
find "$TMP_DIR/p" "$TMP_DIR/r" -type f \( -name '*.gno' -o -name 'gnomod.toml' \) -exec sed -i '' "s/${CUR_ADDR}/${DEV_ADDR}/g" {} +

printf 'source bonus chronic canvas draft south burst lottery vacant surface solve popular case indicate oppose farm nothing bullet exhibit title speed wink action roast\n\n\n' | \
  gnokey add dev -home "$TMP_DIR/keys" -recover -insecure-password-stdin -nobackup >/dev/null

cd "$TMP_DIR"
gnodev local -node-rpc-listener 127.0.0.1:26657 -web-listener 127.0.0.1:8888 -no-watch > "$TMP_DIR/gnodev.log" 2>&1 &
GPID=$!
trap "kill $GPID 2>/dev/null || true" EXIT

for i in $(seq 1 40); do
  if grep -q "node is ready" "$TMP_DIR/gnodev.log" 2>/dev/null; then
    break
  fi
  sleep 0.5
done

MINTMARK_PKG="gno.land/r/${DEV_ADDR}/mintmark"
KIOSK_PKG="gno.land/r/${DEV_ADDR}/mintmark_kiosk"

call_dev() {
  local pkg="$1"
  local fn="$2"
  local send="$3"
  shift 3
  local cmd=(gnokey maketx call -home "$TMP_DIR/keys" -insecure-password-stdin -pkgpath "$pkg" -func "$fn" -gas-wanted 25000000 -gas-fee 1000000ugnot -broadcast -chainid dev -remote http://127.0.0.1:26657)
  if [ -n "$send" ]; then
    cmd+=(-send "$send")
  fi
  for a in "$@"; do
    cmd+=(-args "$a")
  done
  printf '\n' | "${cmd[@]}" dev
}

KIOSK_ADDR="$(gnokey query -remote http://127.0.0.1:26657 -data "${KIOSK_PKG}.KioskAddress()" vm/qeval | sed -n 's/.*"\(g1[a-z0-9]*\)".*/\1/p' | head -n 1)"
echo "Local Kiosk Address: ${KIOSK_ADDR}"

call_dev "$MINTMARK_PKG" CreateSeries "" "grant" "Builder Stipend Grant" "1" "1000" "50000" "0" "0" "100000" "false" "$DEV_ADDR" >/dev/null
call_dev "$MINTMARK_PKG" CreateSeries "" "freigeld" "Tavern Commons Freigeld" "2" "1000" "20000" "6000" "0" "100000" "false" "$PATRON_ADDR" >/dev/null
call_dev "$MINTMARK_PKG" CreateSeries "2000000ugnot" "brew" "Tavern Co-Funded Brew" "3" "1000" "0" "0" "5000" "100000" "true" "$DEV_ADDR" >/dev/null
call_dev "$MINTMARK_PKG" AddMerchant "" "brew" "$KIOSK_ADDR" >/dev/null
call_dev "$KIOSK_PKG" AddItem "" "mead" "Honey Mead" "Spiced tavern honey mead" "brew" "500" "$PATRON_ADDR" >/dev/null
call_dev "$KIOSK_PKG" AddItem "" "coffee" "Commons Espresso" "Demurrage-funded espresso" "freigeld" "250" "$PATRON_ADDR" >/dev/null

call_dev "$MINTMARK_PKG" Mint "1500000ugnot" "grant" "" >/dev/null
call_dev "$MINTMARK_PKG" Mint "1000000ugnot" "freigeld" "" >/dev/null
call_dev "$MINTMARK_PKG" CoFundMint "500000ugnot" "brew" "" >/dev/null

echo "=== Native balances after minting all 3 modes ==="
gnokey query -remote http://127.0.0.1:26657 "bank/balances/${DEV_ADDR}"

echo "=== Anti-arbitrage test: EOA direct Redeem on brew MUST fail ==="
if call_dev "$MINTMARK_PKG" Redeem "100/${MINTMARK_PKG}:brew" "brew" >/dev/null 2>&1; then
  echo "ERROR: direct EOA redeem on merchant-only brew should have failed!" >&2
  exit 1
else
  echo "PASS: direct EOA redeem blocked by merchant-only rule."
fi

echo "=== 1-Tx approval-free Kiosk Buy with 500 brew ==="
call_dev "$KIOSK_PKG" Buy "500/${MINTMARK_PKG}:brew" "mead" | grep -E '(int64|TX HASH|GAS USED)'

echo "=== 1-Tx approval-free Kiosk Buy with 250 freigeld ==="
call_dev "$KIOSK_PKG" Buy "250/${MINTMARK_PKG}:freigeld" "coffee" | grep -E '(int64|TX HASH|GAS USED)'

echo "=== Verify :api/state JSON (mintmark & kiosk) with jq ==="
B64_MM="$(printf '%s' "${MINTMARK_PKG}:api/state" | base64)"
curl -sS -X POST http://127.0.0.1:26657 -H 'Content-Type: application/json' \
  -d "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"abci_query\",\"params\":{\"path\":\"vm/qrender\",\"data\":\"${B64_MM}\"}}" \
  | jq -r '.result.response.ResponseBase.Data' | base64 -d | jq '{chainId, height, seriesCount: (.series | length), totals, solventAll: (.series | all(.solvent))}'

B64_KK="$(printf '%s' "${KIOSK_PKG}:api/state" | base64)"
curl -sS -X POST http://127.0.0.1:26657 -H 'Content-Type: application/json' \
  -d "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"abci_query\",\"params\":{\"path\":\"vm/qrender\",\"data\":\"${B64_KK}\"}}" \
  | jq -r '.result.response.ResponseBase.Data' | base64 -d | jq '{kioskAddr, receiptCount, totalSettledUgnot, items: (.items | length)}'

echo "=== Verify gnoweb HTML status codes ==="
for path in "" ":s/freigeld" ":s/brew" ":sim/freigeld/100/2500"; do
  code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:8888/r/${DEV_ADDR}/mintmark${path}")"
  echo "GET /r/${DEV_ADDR}/mintmark${path} -> HTTP ${code}"
  [ "$code" = "200" ]
done
code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:8888/r/${DEV_ADDR}/mintmark_kiosk")"
echo "GET /r/${DEV_ADDR}/mintmark_kiosk -> HTTP ${code}"
[ "$code" = "200" ]

echo "ALL LOCAL GNODEV E2E CHECKS PASSED!"
