#!/usr/bin/env bash
set -euo pipefail

# Deploy MintMark packages sequentially to Onyx Testnet (onyx-1):
#   1. gno.land/p/<DEPLOY_ADDR>/banknote/v2
#   2. gno.land/r/<DEPLOY_ADDR>/mintmark/v2
#   3. gno.land/r/<DEPLOY_ADDR>/mintmark_kiosk/v2
# (v1 lives at the same paths without /v2 and stays on chain as history.)
#
# Usage:
#   DEPLOY_KEY=mintmark_deployer ./scripts/deploy_onyx.sh

REMOTE="${REMOTE:-https://rpc.onyx.testnets.gno.land:443}"
CHAIN_ID="${CHAIN_ID:-onyx-1}"
DEPLOY_KEY="${DEPLOY_KEY:-mintmark_deployer}"
KEY_PASS="${KEY_PASS:-}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if ! command -v gnokey >/dev/null 2>&1; then
  export PATH="$(go env GOPATH)/bin:$PATH"
fi

DEPLOY_ADDR="$(gnokey list | awk -v k="$DEPLOY_KEY" '$2 == k { for (i=1; i<=NF; i++) if ($i == "addr:") print $(i+1) }')"
if [ -z "$DEPLOY_ADDR" ]; then
  echo "error: gnokey key '$DEPLOY_KEY' not found" >&2
  exit 1
fi

echo "Deploying MintMark to ${CHAIN_ID} (${REMOTE}) from ${DEPLOY_KEY} (${DEPLOY_ADDR})"

# Ensure module paths and internal imports match DEPLOY_ADDR.
CURRENT_ADDR="$(sed -n 's/^module = "gno\.land\/p\/\([^/]*\)\/banknote\/v2"/\1/p' p/banknote/gnomod.toml)"
if [ "$CURRENT_ADDR" != "$DEPLOY_ADDR" ]; then
  echo "Rewriting module namespace from ${CURRENT_ADDR} -> ${DEPLOY_ADDR}..."
  find p r -type f \( -name '*.gno' -o -name 'gnomod.toml' \) -exec sed -i '' "s/${CURRENT_ADDR}/${DEPLOY_ADDR}/g" {} +
fi

echo "Running pre-deploy gno lint & gno test..."
gno lint ./p/banknote ./r/mintmark ./r/mintmark_kiosk
gno test ./p/banknote ./r/mintmark ./r/mintmark_kiosk

run_addpkg() {
  local pkgpath="$1"
  local pkgdir="$2"
  local gas_wanted="$3"
  local gas_fee="$4"
  local max_deposit="$5"

  echo ""
  echo "==> Deploying ${pkgpath} (${pkgdir})"
  if [ -n "$KEY_PASS" ]; then
    printf '%s\n' "$KEY_PASS" | gnokey maketx addpkg \
      -insecure-password-stdin \
      -pkgpath "$pkgpath" \
      -pkgdir "$pkgdir" \
      -gas-wanted "$gas_wanted" \
      -gas-fee "$gas_fee" \
      -max-deposit "$max_deposit" \
      -broadcast \
      -chainid "$CHAIN_ID" \
      -remote "$REMOTE" \
      "$DEPLOY_KEY"
  else
    gnokey maketx addpkg \
      -pkgpath "$pkgpath" \
      -pkgdir "$pkgdir" \
      -gas-wanted "$gas_wanted" \
      -gas-fee "$gas_fee" \
      -max-deposit "$max_deposit" \
      -broadcast \
      -chainid "$CHAIN_ID" \
      -remote "$REMOTE" \
      "$DEPLOY_KEY"
  fi
}

run_addpkg "gno.land/p/${DEPLOY_ADDR}/banknote/v2" "./p/banknote" 80000000 "500000ugnot" "15000000ugnot"
run_addpkg "gno.land/r/${DEPLOY_ADDR}/mintmark/v2" "./r/mintmark" 180000000 "1000000ugnot" "25000000ugnot"
run_addpkg "gno.land/r/${DEPLOY_ADDR}/mintmark_kiosk/v2" "./r/mintmark_kiosk" 100000000 "600000ugnot" "15000000ugnot"

echo ""
echo "==> Verifying live status via vm/qpkgmeta_json"
for p in "gno.land/p/${DEPLOY_ADDR}/banknote/v2" "gno.land/r/${DEPLOY_ADDR}/mintmark/v2" "gno.land/r/${DEPLOY_ADDR}/mintmark_kiosk/v2"; do
  echo -n "${p}: "
  gnokey query -remote "$REMOTE" -data "$p" vm/qpkgmeta_json | grep '^data:' || true
done
