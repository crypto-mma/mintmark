#!/usr/bin/env bash
set -euo pipefail

# End-to-end local verification on ephemeral gnodev (v1.8.1).
# Verifies all 3 modes, one-transaction kiosk checkout to the issuer-bound
# payout, merchant-only rejection, demurrage late-mint refund, the floor staying
# redeemable after expiry, an open shop on the market realm, the Lamplighter
# keeper and sponsor realms (with real rollback), gnoweb rendering, and
# :api/state JSON validity.
# Needs GNOROOT pointing at a gnolang/gno v1.8.1 checkout if gnodev cannot find it.

export PATH="$(go env GOPATH)/bin:/opt/homebrew/bin:$PATH"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP_DIR="/tmp/mintmark-local-e2e"
rm -rf "$TMP_DIR"
mkdir -p "$TMP_DIR/keys"

# Copy workspace into tmp and rewrite address to gnodev default dev account so
# gnodev auto-loads all our packages as live local realms. The Lamplighter
# registry they import is fetched from mainnet at its real path.
DEV_ADDR="g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5"
PATRON_ADDR="g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd"
cp -R "$ROOT_DIR/gnowork.toml" "$ROOT_DIR/p" "$ROOT_DIR/r" "$TMP_DIR/"
CUR_ADDR="$(sed -n 's/^module = "gno\.land\/p\/\([^/]*\)\/banknote\/v2"/\1/p' "$TMP_DIR/p/banknote/gnomod.toml")"
find "$TMP_DIR/p" "$TMP_DIR/r" -type f \( -name '*.gno' -o -name 'gnomod.toml' \) -exec sed -i '' "s/${CUR_ADDR}/${DEV_ADDR}/g" {} +

printf 'source bonus chronic canvas draft south burst lottery vacant surface solve popular case indicate oppose farm nothing bullet exhibit title speed wink action roast\n\n\n' | \
  gnokey add dev -home "$TMP_DIR/keys" -recover -insecure-password-stdin -nobackup >/dev/null

cd "$TMP_DIR"
gnodev local -remote gno.land=https://rpc.gno.land:443 -node-rpc-listener 127.0.0.1:26657 -web-listener 127.0.0.1:8888 -no-watch > "$TMP_DIR/gnodev.log" 2>&1 &
GPID=$!
if [ -z "${KEEP_NODE:-}" ]; then trap "kill $GPID 2>/dev/null || true" EXIT; else echo "KEEP_NODE set: gnodev stays up (pid $GPID)"; fi

# The first run on a machine also downloads the registry, so allow two minutes.
for i in $(seq 1 240); do
  if grep -q "node is ready" "$TMP_DIR/gnodev.log" 2>/dev/null || ! kill -0 "$GPID" 2>/dev/null; then
    break
  fi
  sleep 0.5
done
if ! grep -q "node is ready" "$TMP_DIR/gnodev.log"; then
  echo "ERROR: gnodev did not start; last lines of its log:" >&2
  tail -n 20 "$TMP_DIR/gnodev.log" >&2
  exit 1
fi

MINTMARK_PKG="gno.land/r/${DEV_ADDR}/mintmark/v2"
KIOSK_PKG="gno.land/r/${DEV_ADDR}/mintmark_kiosk/v2"
MARKET_PKG="gno.land/r/${DEV_ADDR}/mintmark_market/v1"
KEEPER_PKG="gno.land/r/${DEV_ADDR}/mintmark_keeper/v1"
SPONSOR_PKG="gno.land/r/${DEV_ADDR}/mintmark_sponsor/v1"
WRAPPED_CLAIM_PKG="gno.land/r/${DEV_ADDR}/wrapped_claim/v1"
WRAPPED_PKG="gno.land/r/g1qe24fyqlcuswu2lsc7sanzyfd2dfkja7eg5t4k/wrapped/v1"
REGISTRY_PKG="gno.land/r/g1zjumaghw5cgzhyj46eygvd452p6the6n56dppx/lamplighter/registry/v2"
MERCHANT_ADDR="g1p2d69xe8zwds5vjz9c696la9mawp6gfnp9u0ax"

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
for sym in grant freigeld brew; do
  call_dev "$MINTMARK_PKG" AddMerchant "" "$sym" "$KIOSK_ADDR" "$MERCHANT_ADDR" >/dev/null
done
call_dev "$KIOSK_PKG" AddItem "" "mead" "Honey Mead" "Spiced tavern honey mead" "brew" "500" >/dev/null
call_dev "$KIOSK_PKG" AddItem "" "coffee" "Commons Espresso" "Demurrage-funded espresso" "freigeld" "250" >/dev/null

call_dev "$MINTMARK_PKG" Mint "1500000ugnot" "grant" "" "1500" >/dev/null
call_dev "$MINTMARK_PKG" Mint "1000000ugnot" "freigeld" "" "1000" >/dev/null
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

bal() { gnokey query -remote http://127.0.0.1:26657 "bank/balances/$1" | sed -n 's/^data: "\(.*\)"/\1/p' | tr ',' '\n' | sed -n "s|^\([0-9]*\)$2\$|\1|p"; }

echo "=== 1-Tx approval-free Kiosk Buy with 500 brew (paid to the issuer-bound payout) ==="
M0="$(bal "$MERCHANT_ADDR" ugnot)"; M0="${M0:-0}"
call_dev "$KIOSK_PKG" Buy "500/${MINTMARK_PKG}:brew" "mead" | grep -E '(int64|TX HASH|GAS USED)'
M1="$(bal "$MERCHANT_ADDR" ugnot)"
echo "merchant payout address received $((M1 - M0)) ugnot"
[ "$((M1 - M0))" = "500000" ]

echo "=== 1-Tx approval-free Kiosk Buy with 250 freigeld ==="
call_dev "$KIOSK_PKG" Buy "250/${MINTMARK_PKG}:freigeld" "coffee" | grep -E '(int64|TX HASH|GAS USED)'

echo "=== Open market: a shop sells only after the series issuer binds its payout ==="
call_dev "$MARKET_PKG" OpenShop "" "bakery" "Corner Bakery" "$MERCHANT_ADDR" >/dev/null
call_dev "$MARKET_PKG" AddItem "" "bakery" "loaf" "Sourdough" "Baked today" "brew" "100" >/dev/null
if call_dev "$MARKET_PKG" Buy "100/${MINTMARK_PKG}:brew" "bakery" "loaf" >/dev/null 2>&1; then
  echo "ERROR: an unapproved shop must not be able to redeem notes" >&2; exit 1
fi
echo "PASS: unapproved shop cannot redeem notes"
SHOP_ADDR="$(gnokey query -remote http://127.0.0.1:26657 -data "${MARKET_PKG}.ShopAddress(\"bakery\")" vm/qeval | sed -n 's/.*"\(g1[a-z0-9]*\)".*/\1/p' | head -n 1)"
call_dev "$MINTMARK_PKG" AddMerchant "" "brew" "$SHOP_ADDR" "$MERCHANT_ADDR" >/dev/null
M0="$(bal "$MERCHANT_ADDR" ugnot)"
call_dev "$MARKET_PKG" Buy "100/${MINTMARK_PKG}:brew" "bakery" "loaf" | grep -E '(int64|TX HASH|GAS USED)'
M1="$(bal "$MERCHANT_ADDR" ugnot)"
echo "bakery payout address received $((M1 - M0)) ugnot"
[ "$((M1 - M0))" = "100000" ]
gnokey query -remote http://127.0.0.1:26657 -data "${MARKET_PKG}.HasUsed(\"${DEV_ADDR}\")" vm/qeval | grep '^data'
[ -z "$(bal "$SHOP_ADDR" ugnot)" ]

qeval() { gnokey query -remote http://127.0.0.1:26657 -data "$1" vm/qeval | sed -n 's/^data: (\(.*\) [^ ]*)$/\1/p' | tr -d '"'; }
job() { qeval "${REGISTRY_PKG}.$1($2)"; }
opened() { sed -n 's/^(\([0-9]*\) uint64)$/\1/p'; }

echo "=== Lamplighter keeper: a registry run sweeps freigeld to its commons ==="
JOB="$(call_dev "$KEEPER_PKG" Open "" "freigeld" "0" "0" "200000" "10" | opened)"
call_dev "$REGISTRY_PKG" Fund "200000ugnot" "$JOB" >/dev/null
C0="$(bal "$PATRON_ADDR" ugnot)"; C0="${C0:-0}"
call_dev "$REGISTRY_PKG" Exec "" "$JOB" | grep -E '(TX HASH|GAS USED|STORAGE)'
C1="$(bal "$PATRON_ADDR" ugnot)"
echo "job ${JOB} moved $((C1 - C0)) ugnot to the commons; oil left $(job Balance "$JOB")"
[ "$((C1 - C0))" -ge 10 ] && [ "$(job Balance "$JOB")" = "0" ] && [ "$(job Done "$JOB")" = "true" ]

echo "=== Lamplighter keeper: a repeating job must sweep at least its reward ==="
if OUT="$(call_dev "$KEEPER_PKG" Open "" "freigeld" "0" "3600" "200000" "199999" 2>&1)"; then
  echo "ERROR: a repeating job with minSweep below its reward must be refused" >&2; exit 1
fi
printf '%s' "$OUT" | grep -q "a repeating job needs minSweep of at least its reward"
echo "PASS: minSweep 199999 refused for a repeating job that pays 200000"

echo "=== Lamplighter keeper: too little to sweep reverts the whole run ==="
IDLE="$(call_dev "$KEEPER_PKG" Open "" "freigeld" "0" "0" "200000" "1000000000" | opened)"
call_dev "$REGISTRY_PKG" Fund "200000ugnot" "$IDLE" >/dev/null
DUE0="$(job NextDue "$IDLE")"
if OUT="$(call_dev "$REGISTRY_PKG" Exec "" "$IDLE" 2>&1)"; then
  echo "ERROR: a run below minSweep must fail" >&2; exit 1
fi
printf '%s' "$OUT" | grep -q "too little to sweep yet"
[ "$(bal "$PATRON_ADDR" ugnot)" = "$C1" ]
[ "$(job Balance "$IDLE")" = "200000" ] && [ "$(job NextDue "$IDLE")" = "$DUE0" ] && [ "$(job IsDue "$IDLE")" = "true" ]
echo "PASS: commons unchanged, 200000 ugnot of oil kept, job ${IDLE} still due"
call_dev "$KEEPER_PKG" Close "" "$IDLE" >/dev/null
[ "$(job Exists "$IDLE")" = "false" ]

echo "=== Lamplighter sponsor: brew vouchers become oil for an accepted job ==="
JOB="$(call_dev "$KEEPER_PKG" Open "" "freigeld" "0" "0" "200000" "10" | opened)"
B0="$(bal "$DEV_ADDR" "/${MINTMARK_PKG}:brew")"
call_dev "$MINTMARK_PKG" CoFundMint "100000ugnot" "brew" "" >/dev/null
B1="$(bal "$DEV_ADDR" "/${MINTMARK_PKG}:brew")"
echo "100000 ugnot minted $((B1 - B0)) brew"
[ "$((B1 - B0))" = "200" ]
if OUT="$(call_dev "$SPONSOR_PKG" Sponsor "200/${MINTMARK_PKG}:brew" "brew" "$JOB" 2>&1)"; then
  echo "ERROR: a job the issuer has not accepted must be refused" >&2; exit 1
fi
printf '%s' "$OUT" | grep -q "the issuer of brew has not accepted job ${JOB}"
JOB_ADDR="$(qeval "${SPONSOR_PKG}.JobAddress(${JOB})")"
REGISTRY_ADDR="$(qeval "${SPONSOR_PKG}.RegistryAddress()")"
call_dev "$MINTMARK_PKG" AddMerchant "" "brew" "$JOB_ADDR" "$REGISTRY_ADDR" >/dev/null
call_dev "$SPONSOR_PKG" Sponsor "200/${MINTMARK_PKG}:brew" "brew" "$JOB" | grep -E '(int64|TX HASH|GAS USED|STORAGE)'
[ "$(job Balance "$JOB")" = "200000" ] && [ "$(qeval "${REGISTRY_PKG}.Unaccounted()")" = "0" ]
[ -z "$(bal "$JOB_ADDR" ugnot)" ]
echo "PASS: unaccepted job refused, then 200 brew credited 200000 ugnot to job ${JOB}"
call_dev "$REGISTRY_PKG" Exec "" "$JOB" | grep -E '(TX HASH|GAS USED|STORAGE)'
[ "$(job Balance "$JOB")" = "0" ] && [ "$(job Done "$JOB")" = "true" ]
echo "PASS: job ${JOB} ran on oil paid with vouchers"

echo "=== Lamplighter sponsor: a credit the registry refuses gives the vouchers back ==="
ONCE="$(call_dev "$KEEPER_PKG" Open "" "freigeld" "0" "0" "50000" "10" | opened)"
call_dev "$MINTMARK_PKG" AddMerchant "" "brew" "$(qeval "${SPONSOR_PKG}.JobAddress(${ONCE})")" "$REGISTRY_ADDR" >/dev/null
B0="$(bal "$DEV_ADDR" "/${MINTMARK_PKG}:brew")"
if OUT="$(call_dev "$SPONSOR_PKG" Sponsor "60/${MINTMARK_PKG}:brew" "brew" "$ONCE" 2>&1)"; then
  echo "ERROR: a job that runs once must not take more than one reward" >&2; exit 1
fi
printf '%s' "$OUT" | grep -q "a job that runs once holds one reward"
[ -n "$B0" ] && [ "$(bal "$DEV_ADDR" "/${MINTMARK_PKG}:brew")" = "$B0" ] && [ "$(job Balance "$ONCE")" = "0" ]
echo "PASS: ${B0} brew before and after"

echo "=== Realm Wrapped voucher claim: s1 gate, 1-per-address, Unsign block, total cap ==="
call_as() {
  local key="$1"
  local pkg="$2"
  local fn="$3"
  local send="$4"
  shift 4
  local cmd=(gnokey maketx call -home "$TMP_DIR/keys" -insecure-password-stdin -pkgpath "$pkg" -func "$fn" -gas-wanted 25000000 -gas-fee 1000000ugnot -broadcast -chainid dev -remote http://127.0.0.1:26657)
  if [ -n "$send" ]; then
    cmd+=(-send "$send")
  fi
  for a in "$@"; do
    cmd+=(-args "$a")
  done
  printf '\n' | "${cmd[@]}" "$key"
}

printf '\n\n' | gnokey add signer2 -home "$TMP_DIR/keys" -insecure-password-stdin -nobackup >/dev/null
printf '\n\n' | gnokey add signer3 -home "$TMP_DIR/keys" -insecure-password-stdin -nobackup >/dev/null
SIGNER2_ADDR="$(gnokey list -home "$TMP_DIR/keys" | awk '$2 == "signer2" { for (i=1; i<=NF; i++) if ($i == "addr:") print $(i+1) }')"
SIGNER3_ADDR="$(gnokey list -home "$TMP_DIR/keys" | awk '$2 == "signer3" { for (i=1; i<=NF; i++) if ($i == "addr:") print $(i+1) }')"
for dst in "$SIGNER2_ADDR" "$SIGNER3_ADDR"; do
  printf '\n' | gnokey maketx send -home "$TMP_DIR/keys" -insecure-password-stdin -to "$dst" -send 20000000ugnot -gas-wanted 5000000 -gas-fee 1000000ugnot -broadcast -chainid dev -remote http://127.0.0.1:26657 dev >/dev/null
done

# Build a 4-leaf Tendermint simple Merkle tree for Season 1 covering dev, signer2, signer3.
eval "$(python3 - "$DEV_ADDR" "$SIGNER2_ADDR" "$SIGNER3_ADDR" <<'PY'
import hashlib, sys
a0, a1, a2 = sys.argv[1:4]
a3 = "g1v3shve2lta047h6lta047h6lta047h6lel7d9l"
leaves = [
    f"s1|{a0}|defi-pilot|century|120,15,5,10",
    f"s1|{a1}|builder|pioneer|45,9,12,20",
    f"s1|{a2}|realm-hopper|streak|80,11,7,15",
    f"s1|{a3}|first-steps||3,1,30,50",
]
lh = [hashlib.sha256(b"\x00" + s.encode()).digest() for s in leaves]
ih = lambda l, r: hashlib.sha256(b"\x01" + l + r).digest()
left, right = ih(lh[0], lh[1]), ih(lh[2], lh[3])
root = ih(left, right)
print(f"W_ROOT={root.hex()}")
print(f"W_PROOF0={(lh[1] + right).hex()}")
print(f"W_PROOF1={(lh[0] + right).hex()}")
print(f"W_PROOF2={(lh[3] + left).hex()}")
PY
)"

call_dev "$WRAPPED_PKG" SetRoot "" "s1" "$W_ROOT" "2026-12-20" "2274554" "defi-pilot=500,builder=300,realm-hopper=400,first-steps=800" "false" >/dev/null
call_dev "$WRAPPED_CLAIM_PKG" Configure "" "brew" "10" "2" "true" >/dev/null
call_dev "$WRAPPED_CLAIM_PKG" Fund "20000ugnot" >/dev/null

# Unsigned wallet and demo-only signer must be rejected.
if OUT="$(call_dev "$WRAPPED_CLAIM_PKG" Claim "" 2>&1)"; then
  echo "ERROR: unsigned wallet must not claim" >&2; exit 1
fi
printf '%s' "$OUT" | grep -q "address has not signed Realm Wrapped s1"
call_dev "$WRAPPED_PKG" SignDemo "" "demo only" >/dev/null
if OUT="$(call_dev "$WRAPPED_CLAIM_PKG" Claim "" 2>&1)"; then
  echo "ERROR: demo-only signer must not claim" >&2; exit 1
fi
printf '%s' "$OUT" | grep -q "address has not signed Realm Wrapped s1"
echo "PASS: unsigned and demo-only signers rejected"

# Sign s1 -> claim 10 brew -> Unsign -> re-Sign -> second claim still blocked.
call_dev "$WRAPPED_PKG" Sign "" "s1" "defi-pilot" "century" "120,15,5,10" "0" "4" "$W_PROOF0" "gm" >/dev/null
B0="$(bal "$DEV_ADDR" "/${MINTMARK_PKG}:brew")"; B0="${B0:-0}"
call_dev "$WRAPPED_CLAIM_PKG" Claim "" | grep -E '(int64|TX HASH|GAS USED|STORAGE)'
B1="$(bal "$DEV_ADDR" "/${MINTMARK_PKG}:brew")"
[ "$((B1 - B0))" = "10" ] && [ "$(qeval "${WRAPPED_CLAIM_PKG}.ClaimedCount()")" = "1" ]
call_dev "$WRAPPED_PKG" Unsign "" "s1" >/dev/null
call_dev "$WRAPPED_PKG" Sign "" "s1" "defi-pilot" "century" "120,15,5,10" "0" "4" "$W_PROOF0" "back" >/dev/null
if OUT="$(call_dev "$WRAPPED_CLAIM_PKG" Claim "" 2>&1)"; then
  echo "ERROR: reclaim after Unsign+Sign must be blocked" >&2; exit 1
fi
printf '%s' "$OUT" | grep -q "address has already claimed"
echo "PASS: s1 signer claimed 10 brew once; Unsign+re-Sign reclaim blocked"

# Second signer hits cap=2; third eligible signer is blocked by total cap.
call_as signer2 "$WRAPPED_PKG" Sign "" "s1" "builder" "pioneer" "45,9,12,20" "1" "4" "$W_PROOF1" "s2" >/dev/null
call_as signer2 "$WRAPPED_CLAIM_PKG" Claim "" >/dev/null
[ "$(bal "$SIGNER2_ADDR" "/${MINTMARK_PKG}:brew")" = "10" ] && [ "$(qeval "${WRAPPED_CLAIM_PKG}.ClaimedCount()")" = "2" ]
call_as signer3 "$WRAPPED_PKG" Sign "" "s1" "realm-hopper" "streak" "80,11,7,15" "2" "4" "$W_PROOF2" "s3" >/dev/null
if OUT="$(call_as signer3 "$WRAPPED_CLAIM_PKG" Claim "" 2>&1)"; then
  echo "ERROR: claim above maxClaims cap must be rejected" >&2; exit 1
fi
printf '%s' "$OUT" | grep -q "claim cap reached"
[ -z "$(bal "$SIGNER3_ADDR" "/${MINTMARK_PKG}:brew")" ]
echo "PASS: total cap (2) enforced; third s1 signer blocked"

echo "=== Demurrage lifecycle on a 6-block series (flash) ==="
call_dev "$MINTMARK_PKG" CreateSeries "" "flash" "Flash" "2" "1000" "6" "6000" "0" "10000" "false" "$PATRON_ADDR" >/dev/null
call_dev "$MINTMARK_PKG" Mint "100000ugnot" "flash" "" "100" >/dev/null
OUT="$(call_dev "$MINTMARK_PKG" Mint "100000ugnot" "flash" "" "100")"
BACKING="$(printf '%s' "$OUT" | grep -o '"key":"backing","value":"[0-9]*"' | grep -o '[0-9]*"$' | tr -d '"')"
REFUND="$(printf '%s' "$OUT" | grep -o '"key":"refund","value":"[0-9]*"' | grep -o '[0-9]*"$' | tr -d '"')"
echo "late mint of 100 flash: paid ${BACKING} ugnot, ${REFUND} ugnot change refunded"
[ -n "$REFUND" ] && [ "$REFUND" -gt 0 ] && [ "$((BACKING + REFUND))" = "100000" ]
for i in 1 2 3 4; do call_dev "$MINTMARK_PKG" SweepCommons "" "flash" >/dev/null; done
if call_dev "$MINTMARK_PKG" ReclaimExpired "" "flash" >/dev/null 2>&1; then
  echo "ERROR: reclaim of demurrage series should fail" >&2; exit 1
else
  echo "PASS: issuer cannot reclaim a demurrage series"
fi
OUT="$(call_dev "$MINTMARK_PKG" Redeem "100/${MINTMARK_PKG}:flash" "flash")"
PAYOUT="$(printf '%s' "$OUT" | sed -n 's/^(\([0-9]*\) int64)$/\1/p')"
echo "after expiry, 100 flash redeemed for ${PAYOUT} ugnot (60% floor = 60000)"
[ "$PAYOUT" = "60000" ]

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
for path in "" ":s/freigeld" ":s/brew" ":s/flash" ":sim/freigeld/100/2500"; do
  code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:8888/r/${DEV_ADDR}/mintmark/v2${path}")"
  echo "GET /r/${DEV_ADDR}/mintmark/v2${path} -> HTTP ${code}"
  [ "$code" = "200" ]
done
code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:8888/r/${DEV_ADDR}/mintmark_kiosk/v2")"
echo "GET /r/${DEV_ADDR}/mintmark_kiosk/v2 -> HTTP ${code}"
[ "$code" = "200" ]
for path in "" ":shop/bakery" ":user/${DEV_ADDR}"; do
  code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:8888/r/${DEV_ADDR}/mintmark_market/v1${path}")"
  echo "GET /r/${DEV_ADDR}/mintmark_market/v1${path} -> HTTP ${code}"
  [ "$code" = "200" ]
done
for path in mintmark_keeper/v1 mintmark_sponsor/v1 "mintmark_sponsor/v1:job/${JOB}" wrapped_claim/v1 "wrapped_claim/v1:addr/${DEV_ADDR}"; do
  code="$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:8888/r/${DEV_ADDR}/${path}")"
  echo "GET /r/${DEV_ADDR}/${path} -> HTTP ${code}"
  [ "$code" = "200" ]
done

echo "ALL LOCAL GNODEV E2E CHECKS PASSED!"
