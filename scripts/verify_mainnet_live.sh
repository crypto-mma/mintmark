#!/usr/bin/env bash
set -euo pipefail

# Verifies live MintMark v2 on gnoland-1 without a wallet, key, or local node.
# Checks:
#   1. All three v2 packages report status "live" via vm/qpkgmeta_json.
#   2. Every .gno file on chain is byte-identical to the file in this checkout.
#   3. All 17 deploy, setup, and proof TXs confirm with no error.
#   4. Live :api/state reports every vault solvent and at least one receipt.
#   5. Public gnoweb pages and the web app return HTTP 200.

REMOTE="${REMOTE:-https://rpc.gno.land:443}"
ADDR="${ADDR:-g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2}"
GNOWEB="${GNOWEB:-https://gno.land}"
APP_URL="${APP_URL:-https://mintmark-app-seven.vercel.app}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

python3 - "$REMOTE" "$ADDR" "$GNOWEB" "$APP_URL" "$ROOT_DIR" <<'PY'
import base64
import hashlib
import json
import pathlib
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

remote, addr, gnoweb, app_url, root = sys.argv[1:6]
root = pathlib.Path(root)
mm_pkg = f"gno.land/r/{addr}/mintmark/v2"
kk_pkg = f"gno.land/r/{addr}/mintmark_kiosk/v2"
bn_pkg = f"gno.land/p/{addr}/banknote/v2"
sources = {bn_pkg: "p/banknote", mm_pkg: "r/mintmark", kk_pkg: "r/mintmark_kiosk"}
pool = ThreadPoolExecutor(8)

def check(ok, message):
    if not ok:
        sys.exit(f"   FAIL {message}")

def abci(path, data):
    payload = json.dumps({
        "jsonrpc": "2.0",
        "id": 1,
        "method": "abci_query",
        "params": {"path": path, "data": base64.b64encode(data.encode()).decode()},
    }).encode()
    req = urllib.request.Request(remote, data=payload, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=20) as r:
        base = json.load(r)["result"]["response"]["ResponseBase"]
    check(not base.get("Error"), f"ABCI error on {path}({data}): {base.get('Error')}")
    return base64.b64decode(base["Data"])

def fetch_tx(b64_hash):
    hx = "0x" + base64.b64decode(b64_hash).hex()
    with urllib.request.urlopen(f"{remote}/tx?hash={hx}", timeout=20) as r:
        return json.load(r)["result"]

def http_status(url):
    req = urllib.request.Request(url, headers={"User-Agent": "mintmark-verify/1.0"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.status

print("1) Package status on gnoland-1")
for pkg, raw in zip(sources, pool.map(lambda p: abci("vm/qpkgmeta_json", p), sources)):
    meta = json.loads(raw)
    check(meta.get("status") == "live", f"{pkg} status is {meta.get('status')}")
    print(f"   PASS live: {pkg}")

print("2) On-chain source against this checkout")
listings = pool.map(lambda p: abci("vm/qfile", p).decode().split(), sources)
for (pkg, local_dir), names in zip(sources.items(), listings):
    local = {p.name for p in (root / local_dir).iterdir() if p.suffix in (".gno", ".toml")}
    check(set(names) == local, f"{local_dir}: file list differs: {sorted(set(names) ^ local)}")
    chain_files = dict(zip(names, pool.map(lambda n: abci("vm/qfile", f"{pkg}/{n}"), names)))
    for name, data in sorted(chain_files.items()):
        mine = (root / local_dir / name).read_bytes()
        if name == "gnomod.toml":
            # The chain appends its own [addpkg] block (creator, height, deposit).
            head, _, _ = data.partition(b"[addpkg]")
            check(head.strip() == mine.strip(), f"{local_dir}/{name} differs from chain")
            print(f"   PASS same module: {local_dir}/{name}")
            continue
        check(data == mine, f"{local_dir}/{name} differs from chain")
        print(f"   PASS identical {hashlib.sha256(data).hexdigest()[:16]}: {local_dir}/{name}")

print("3) Deploy, setup, and proof TXs")
tx_checks = [
    ("deploy banknote/v2", 2450907, "sCaOBnHwmWiGKjI+BfmlSbyhkmnSPrW7B8A5QWakxrE=", None, {}),
    ("deploy mintmark/v2", 2450909, "E7pThGUJjmu/3pFl3k7tTZXc8YeJNaubaXp03AI4OWE=", None, {}),
    ("deploy kiosk/v2", 2450911, "wp0/f8aa9qnXAxS0Exs+/C/jS3OBxg4Ub7u0cr9fvGE=", None, {}),
    ("CreateSeries grant", 2453695, "fcB3vA+xRlIQfknKcKHOfS5589UC7X8RQ0eNo/PFh+0=", None, {}),
    ("CreateSeries freigeld", 2453696, "PwyQ0bZn3+7DKtSSIPX1OtXmnjhGNcyNPa8bbugYCmA=", None, {}),
    ("CreateSeries brew", 2453698, "O8zXejXs4yxKQfz9+g16Df9g3UXh9iwG2YsC+i1cLr0=", None, {}),
    ("AddMerchant grant", 2453700, "Gh3oV4JnqRTzP+69uKEG5XJZskr6E7sXnP6EzGUXyMs=", "MintMarkMerchantAdded", {"symbol": "grant"}),
    ("AddMerchant freigeld", 2453702, "O46foPYgejy29tp/K4QJc9jIZHhDfvpfAJXEGmDu7+M=", "MintMarkMerchantAdded", {"symbol": "freigeld"}),
    ("AddMerchant brew", 2453703, "1Cv74LTnEKhI8kMNb5mDuklZ712PKDqiwP74F6u8YCA=", "MintMarkMerchantAdded", {"symbol": "brew"}),
    ("AddItem mead", 2453705, "OfO6B2R23x49/d1peSiOmgie1pRNlGq7hl4GV6sMk+w=", None, {}),
    ("AddItem water", 2453707, "Yw42LC7i19jShla8GUD8bjokBZ1nUWMfxl3lgifPa9o=", None, {}),
    ("AddItem forge", 2453709, "umxF6NIQMJMmWZN+TRCz8SuTGp1YiDtHy63l/PDWzU0=", None, {}),
    ("AddItem coffee", 2453711, "kJI0NQ/EC56COVJF/PqbWTUllmR6P0lrQldj4iQg4xk=", None, {}),
    ("Mint grant", 2453713, "VxeZwt0fWDZ3gQahNCrt4AvRqA0hfPvcbfWGmOK8lrc=", "MintMarkNotesMinted", {"units": "100"}),
    ("Mint freigeld", 2453715, "xXEFo5AjiIYNCEAHDqbhGxmkl9ZWxgs7SdnJWA7X36E=", "MintMarkNotesMinted", {"units": "100"}),
    ("CoFundMint brew", 2453716, "t3fu3reeGTab5uUwLVY/Rffe0xifuojkOxWEImOiLMs=", "MintMarkNotesCoFunded", {"units": "20", "user_paid": "10000", "sponsor_match": "10000"}),
    ("Buy water", 2453718, "szf4hm2SrEZaIn2urz27Vg6ln0NoUl1ggO1M7ssOvP4=", "MintMarkMerchantSettled", {"units": "10", "payout": "10000"}),
]
for (label, want_height, _, want_event, want_attrs), res in zip(tx_checks, pool.map(lambda c: fetch_tx(c[2]), tx_checks)):
    result = res["tx_result"]
    base = result["ResponseBase"]
    check(int(res["height"]) == want_height, f"{label}: height {res['height']} != {want_height}")
    check(base.get("Error") is None, f"{label}: tx error {base.get('Error')}")
    if want_event:
        events = [e for e in (base.get("Events") or []) if e.get("type") == want_event]
        check(events, f"{label}: missing event {want_event}")
        attrs = {a["key"]: a["value"] for a in (events[0].get("attrs") or [])}
        for key, value in want_attrs.items():
            check(attrs.get(key) == value, f"{label}: {key}={attrs.get(key)} != {value}")
    print(f"   PASS block {want_height}: {label} (gas={result.get('GasUsed')})")

print("4) Live vaults and receipts")
mm = json.loads(abci("vm/qrender", f"{mm_pkg}:api/state"))
kk = json.loads(abci("vm/qrender", f"{kk_pkg}:api/state"))
check(mm["chainId"] == "gnoland-1", f"chain id is {mm['chainId']}")
check(len(mm["series"]) >= 3, f"expected at least 3 series, got {len(mm['series'])}")
for s in mm["series"]:
    check(s["solvent"] is True, f"series {s['symbol']} is not solvent")
check(kk["receiptCount"] >= 1, "expected at least 1 kiosk receipt")
print(f"   PASS block {mm['height']}: {len(mm['series'])} series, all solvent, {mm['totals']['vaultUgnot']} ugnot in vaults")
print(f"   PASS kiosk: {kk['receiptCount']} receipt(s), {kk['totalSettledUgnot']} ugnot settled")

print("5) Public pages")
urls = [app_url, f"{gnoweb}/r/{addr}/mintmark_kiosk/v2", f"{gnoweb}/r/{addr}/mintmark/v2"]
urls += [f"{gnoweb}/r/{addr}/mintmark/v2:s/{s['symbol']}" for s in mm["series"]]
for url, status in zip(urls, pool.map(http_status, urls)):
    check(status == 200, f"{url} returned {status}")
    print(f"   PASS HTTP {status}: {url}")

print("ALL GNOLAND-1 CHECKS PASSED")
PY
