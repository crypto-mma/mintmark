#!/usr/bin/env bash
set -euo pipefail

# Preflight, then deploy and seed MintMark v2 on onyx-1 from a gnokey key whose
# password lives in the macOS Keychain (service "mintmark-gnokey", account = key
# name). The password is read into the environment of the child scripts only;
# it is never echoed or written to disk.
#
#   ./scripts/deploy_v2_newkey.sh            # preflight only (default, no broadcast)
#   DEPLOY=1 ./scripts/deploy_v2_newkey.sh   # preflight, then deploy_onyx.sh + seed_onyx.sh
#   SEED_ONLY=1 ./scripts/deploy_v2_newkey.sh  # packages already live: preflight, then seed_onyx.sh only
#
# onyx-1 parks new packages as "inert" until a package approver enables them, so
# the seed cannot run in the same pass as the deploy. Deploy first, wait for
# vm/qpkgmeta_json to say "live", then run SEED_ONLY=1.
#
# Env:
#   KEY          gnokey key name            (default: mintmark-deploy-2)
#   MIN_UGNOT    balance needed to proceed  (default: 30000000 = 30 GNOT; see docs/DEPLOY_V2.md)
#   MERCHANT_ADDR  receive-only shop payout (default: the v1 patron address)
#   LOG_DIR      where deploy/seed logs go  (default: a temp dir outside the repo)

KEY="${KEY:-mintmark-deploy-2}"
MIN_UGNOT="${MIN_UGNOT:-30000000}"
REMOTE="${REMOTE:-https://rpc.onyx.testnets.gno.land:443}"
CHAIN_ID="${CHAIN_ID:-onyx-1}"
MERCHANT_ADDR="${MERCHANT_ADDR:-g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd}"
COMMONS_ADDR="${COMMONS_ADDR:-g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864}"
KEYCHAIN_SERVICE="mintmark-gnokey"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
export PATH="$(go env GOPATH 2>/dev/null || echo "$HOME/go")/bin:/opt/homebrew/bin:$PATH"

fail() { echo "PREFLIGHT FAIL: $*" >&2; exit 1; }
ok() { echo "ok   $*"; }

# 1. Key exists locally.
ADDR="$(gnokey list | awk -v k="$KEY" '$2 == k { for (i=1; i<=NF; i++) if ($i == "addr:") print $(i+1) }')"
[ -n "$ADDR" ] || fail "gnokey key '$KEY' not found"
ok "key $KEY -> $ADDR"

# 2. Keychain item exists (attributes only; -w is never used for display).
security find-generic-password -s "$KEYCHAIN_SERVICE" -a "$KEY" >/dev/null 2>&1 \
  || fail "no Keychain item service=$KEYCHAIN_SERVICE account=$KEY"
ok "Keychain item $KEYCHAIN_SERVICE/$KEY present"

# 3. Keychain password decrypts the key (signs a 1ugnot send; never broadcast).
SIGN_OUT="$(security find-generic-password -s "$KEYCHAIN_SERVICE" -a "$KEY" -w | \
  gnokey maketx send -insecure-password-stdin -send 1ugnot -to "$ADDR" -gas-wanted 100000 -gas-fee 1000ugnot \
  -chainid "$CHAIN_ID" -remote "$REMOTE" "$KEY" 2>&1 || true)"
if printf '%s' "$SIGN_OUT" | grep -q "invalid account password"; then
  fail "Keychain password does not decrypt $KEY"
fi
ok "password decrypts $KEY"

# 4. Balance on chain.
BAL="$(gnokey query -remote "$REMOTE" "bank/balances/$ADDR" | sed -n 's/^data: "\([0-9]*\)ugnot.*/\1/p')"
BAL="${BAL:-0}"
echo "info balance $ADDR = $BAL ugnot (need >= $MIN_UGNOT)"

# 5. Lint and test a copy rewritten to the new namespace (repo is not touched).
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
cp -R gnowork.toml p r "$TMP/"
CUR_ADDR="$(sed -n 's/^module = "gno\.land\/p\/\([^/]*\)\/banknote\/v2"/\1/p' p/banknote/gnomod.toml)"
find "$TMP/p" "$TMP/r" -type f \( -name '*.gno' -o -name 'gnomod.toml' \) -exec sed -i '' "s/${CUR_ADDR}/${ADDR}/g" {} +
(cd "$TMP" && gno lint ./p/banknote ./r/mintmark ./r/mintmark_kiosk >/dev/null && gno test ./p/banknote ./r/mintmark ./r/mintmark_kiosk >/dev/null) \
  || fail "lint/test failed on the namespace-rewritten copy"
ok "lint + tests pass under namespace $ADDR"

# 6. Paths are free on chain (a v2 deploy must not collide), or live for SEED_ONLY.
# qpkgmeta_json answers "absent" for a free path, "inert" while it awaits approval,
# "live" once enabled.
WANT_STATUS="absent"
[ -n "${SEED_ONLY:-}" ] && WANT_STATUS="live"
for pp in "gno.land/p/${ADDR}/banknote/v2" "gno.land/r/${ADDR}/mintmark/v2" "gno.land/r/${ADDR}/mintmark_kiosk/v2"; do
  if ! gnokey query -remote "$REMOTE" -data "$pp" vm/qpkgmeta_json 2>/dev/null | grep -q "\"status\":\"${WANT_STATUS}\""; then
    fail "$pp is not ${WANT_STATUS} on chain (or the RPC did not answer)"
  fi
done
ok "v2 package paths are ${WANT_STATUS}"

if [ "$BAL" -lt "$MIN_UGNOT" ]; then
  echo "WAITING: fund $ADDR on $CHAIN_ID (have $BAL, need $MIN_UGNOT ugnot). Everything else is ready."
  exit 2
fi
ok "balance sufficient"

if [ -z "${DEPLOY:-}" ] && [ -z "${SEED_ONLY:-}" ]; then
  echo "Preflight passed. Re-run with DEPLOY=1 to deploy and seed."
  exit 0
fi

LOG_DIR="${LOG_DIR:-$(mktemp -d -t mintmark-v2-deploy)}"
echo "Deploying; logs in $LOG_DIR (they contain TX hashes, no secrets)"
KEY_PASS="$(security find-generic-password -s "$KEYCHAIN_SERVICE" -a "$KEY" -w)"
export KEY_PASS REMOTE CHAIN_ID MERCHANT_ADDR COMMONS_ADDR
if [ -z "${SEED_ONLY:-}" ]; then
  DEPLOY_KEY="$KEY" ./scripts/deploy_onyx.sh 2>&1 | tee "$LOG_DIR/deploy.log"
fi
DEPLOY_KEY="$KEY" PATRON_KEY="$KEY" ./scripts/seed_onyx.sh 2>&1 | tee "$LOG_DIR/seed.log"
unset KEY_PASS
echo "Done. Next: follow docs/DEPLOY_V2.md (post-deploy checklist)."
