#!/usr/bin/env bash
set -euo pipefail

# Verifies live MintMark v2 state on onyx-1 without a wallet, key, or local node.
# Checks:
#   1. All three v2 packages report status "live" via vm/qpkgmeta_json.
#   2. All three deploy TXs and four lifecycle proof TXs confirm on onyx-1 with no error.
#   3. Live :api/state reports all four vaults solvent and >= 3 kiosk receipts.
#   4. Public gnoweb pages and the Vercel companion page return HTTP 200.

REMOTE="${REMOTE:-https://rpc.onyx.testnets.gno.land:443}"
ADDR="${ADDR:-g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2}"
GNOWEB="${GNOWEB:-https://onyx.testnets.gno.land}"
APP_URL="${APP_URL:-https://mintmark-app-seven.vercel.app}"

python3 - "$REMOTE" "$ADDR" "$GNOWEB" "$APP_URL" <<'PY'
import base64
import json
import sys
import urllib.request

remote, addr, gnoweb, app_url = sys.argv[1:5]
mm_pkg = f"gno.land/r/{addr}/mintmark/v2"
kk_pkg = f"gno.land/r/{addr}/mintmark_kiosk/v2"
bn_pkg = f"gno.land/p/{addr}/banknote/v2"

def rpc_abci(path, data_str):
    payload = json.dumps({
        "jsonrpc": "2.0",
        "id": 1,
        "method": "abci_query",
        "params": {
            "path": path,
            "data": base64.b64encode(data_str.encode()).decode(),
        },
    }).encode()
    req = urllib.request.Request(remote, data=payload, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=15) as r:
        body = json.loads(r.read().decode())
    base = body["result"]["response"]["ResponseBase"]
    if base.get("Error"):
        raise RuntimeError(f"ABCI error on {path}({data_str}): {base['Error']}")
    return base64.b64decode(base["Data"]).decode()

def fetch_tx(b64_hash):
    hx = "0x" + base64.b64decode(b64_hash).hex()
    with urllib.request.urlopen(f"{remote}/tx?hash={hx}", timeout=15) as r:
        body = json.loads(r.read().decode())
    return body["result"]

print("1) Checking v2 package status on onyx-1...")
for pkg in (bn_pkg, mm_pkg, kk_pkg):
    meta = json.loads(rpc_abci("vm/qpkgmeta_json", pkg))
    assert meta.get("status") == "live", f"{pkg} status is {meta.get('status')}"
    print(f"   PASS live: {pkg}")

print("2) Checking v2 deploy and lifecycle proof TXs on onyx-1...")
tx_checks = [
    ("deploy banknote/v2", 1745579, "QzRQxGIvXP9seKDBM+IRrBguABWaIAf2oSm7ijlRtq8=", None, {}),
    ("deploy mintmark/v2", 1745581, "E636F3Y9JwxvcDBUkRvKdOPaCXezwsGPMhJI7JHacA0=", None, {}),
    ("deploy kiosk/v2",    1745582, "AfuRGR7F55CjZGabNaFdiSq85BnSime/jZReudWBRgg=", None, {}),
    ("CoFundMint brew",    1745622, "19vMcpUfWdCNV7zeMeHGryFva5h2wSsHt09SJ2cqU9U=", "MintMarkNotesCoFunded", {"units": "1000", "user_paid": "500000", "sponsor_match": "500000"}),
    ("Buy mead (1-Tx)",    1745624, "GCW4JvbQX0Wv7/G0AYb59hhQzX0AoECGiA0bpk8vLkI=", "MintMarkMerchantSettled", {"units": "500", "payout": "500000"}),
    ("Late mint flash",    1745637, "TfKb021ffLCQLAA2ApdPKu84fCfDvjv+wEP2dle0780=", "MintMarkNotesMinted", {"units": "100", "backing": "78000", "refund": "22000"}),
    ("Floor redeem flash", 1745648, "DKjLMfRQjGGmHJ57ocS66ZKYgQpo45zndqn7gq5fF7U=", "MintMarkNotesRedeemed", {"units": "100", "payout": "60000", "rate_bps": "6000"}),
]
for label, exp_height, b64_hash, exp_event, exp_attrs in tx_checks:
    res = fetch_tx(b64_hash)
    height = int(res["height"])
    tr = res["tx_result"]
    err = tr["ResponseBase"].get("Error")
    assert height == exp_height, f"{label}: height {height} != {exp_height}"
    assert err is None, f"{label}: tx error {err}"
    if exp_event:
        events = tr["ResponseBase"].get("Events") or []
        matched = [e for e in events if e.get("type") == exp_event]
        assert matched, f"{label}: missing event {exp_event}"
        attrs = {a["key"]: a["value"] for a in (matched[0].get("attrs") or [])}
        for k, v in exp_attrs.items():
            assert attrs.get(k) == v, f"{label}: {k}={attrs.get(k)} != {v}"
    print(f"   PASS block {height}: {label} (gas={tr.get('GasUsed')})")

print("3) Checking live :api/state solvency and kiosk receipts...")
mm = json.loads(rpc_abci("vm/qrender", f"{mm_pkg}:api/state"))
kk = json.loads(rpc_abci("vm/qrender", f"{kk_pkg}:api/state"))
assert mm["chainId"] == "onyx-1"
assert len(mm["series"]) >= 4
for s in mm["series"]:
    assert s["solvent"] is True, f"series {s['symbol']} is not solvent"
assert kk["receiptCount"] >= 3, f"expected >= 3 kiosk receipts, got {kk['receiptCount']}"
print(f"   PASS mintmark/v2 at block #{mm['height']}: {len(mm['series'])} series, all solvent=true, vault={mm['totals']['vaultUgnot']} ugnot")
print(f"   PASS mintmark_kiosk/v2: {kk['receiptCount']} receipts, {kk['totalSettledUgnot']} ugnot settled")

print("4) Checking HTTP 200 on public gnoweb pages and companion app...")
urls = [
    app_url,
    f"{gnoweb}/r/{addr}/mintmark/v2",
    f"{gnoweb}/r/{addr}/mintmark/v2:s/brew",
    f"{gnoweb}/r/{addr}/mintmark/v2:s/freigeld",
    f"{gnoweb}/r/{addr}/mintmark/v2:s/flash",
    f"{gnoweb}/r/{addr}/mintmark_kiosk/v2",
]
for url in urls:
    req = urllib.request.Request(url, method="GET", headers={"User-Agent": "mintmark-verify/1.0"})
    with urllib.request.urlopen(req, timeout=15) as r:
        assert r.status == 200, f"{url} returned {r.status}"
        print(f"   PASS HTTP {r.status}: {url}")

print("ALL LIVE ONYX-1 CHECKS PASSED!")
PY
