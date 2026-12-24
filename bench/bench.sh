#!/usr/bin/env bash
set -euo pipefail

# Measures MintMark v2 directly from live gnoland-1 transactions and the local
# gno v1.8.1 test suite, writing reproducible raw data to bench/results.json.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

export PATH="$(go env GOPATH 2>/dev/null || echo "$HOME/go")/bin:/opt/homebrew/bin:$PATH"
REMOTE="${REMOTE:-https://rpc.gno.land:443}"
OUT_FILE="${OUT_FILE:-$ROOT_DIR/bench/results.json}"

TEST_LOG="$(mktemp)"
trap 'rm -f "$TEST_LOG"' EXIT
gno test -v ./p/banknote ./r/mintmark ./r/mintmark_kiosk ./r/mintmark_market ./r/mintmark_keeper ./r/mintmark_sponsor ./examples/accept_vouchers >"$TEST_LOG" 2>&1
tail -n 10 "$TEST_LOG"

python3 - "$REMOTE" "$OUT_FILE" "$TEST_LOG" <<'PY'
import base64
import datetime
import json
import pathlib
import re
import statistics
import sys
import urllib.request

remote, out_file, test_log = sys.argv[1], sys.argv[2], sys.argv[3]
test_out = pathlib.Path(test_log).read_text()

pass_matches = re.findall(r"--- PASS: (\S+)", test_out)
fail_matches = re.findall(r"--- FAIL: (\S+)", test_out)
gas_matches = [int(x) for x in re.findall(r"--- GAS:\s+(\d+)", test_out)]

def fetch_tx(b64_hash):
    hx = "0x" + base64.b64decode(b64_hash).hex()
    with urllib.request.urlopen(f"{remote}/tx?hash={hx}", timeout=15) as r:
        body = json.loads(r.read().decode())
    return body["result"]

def stats_summary(values):
    sv = sorted(values)
    n = len(sv)
    p50 = sv[(n - 1) // 2] if n else 0
    p95 = sv[min(n - 1, int((n - 1) * 0.95 + 0.9999))] if n else 0
    return {
        "n": n,
        "mean": round(statistics.mean(sv), 1) if n else 0,
        "p50": p50,
        "p95": p95,
        "min": sv[0] if n else 0,
        "max": sv[-1] if n else 0,
    }

def measure(txs):
    records = []
    for label, height, b64 in txs:
        res = fetch_tx(b64)
        assert int(res["height"]) == height, f"{label}: height {res['height']} != {height}"
        tr = res["tx_result"]
        records.append({
            "label": label,
            "height": height,
            "tx_hash": b64,
            "gas_used": int(tr["GasUsed"]),
            "ok": tr["ResponseBase"].get("Error") is None,
        })
    return records

def gas_summary(records):
    return {
        **stats_summary([r["gas_used"] for r in records]),
        "failures": sum(not r["ok"] for r in records),
    }

kiosk_records = measure([
    ("Buy water (10 brew -> 10,000 ugnot)", 2453718, "szf4hm2SrEZaIn2urz27Vg6ln0NoUl1ggO1M7ssOvP4="),
])
mint_records = measure([
    ("Mint 100 grant", 2453713, "VxeZwt0fWDZ3gQahNCrt4AvRqA0hfPvcbfWGmOK8lrc="),
    ("Mint 100 freigeld", 2453715, "xXEFo5AjiIYNCEAHDqbhGxmkl9ZWxgs7SdnJWA7X36E="),
    ("CoFundMint 20 brew", 2453716, "t3fu3reeGTab5uUwLVY/Rffe0xifuojkOxWEImOiLMs="),
])

result = {
    "measured_at_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "chain_id": "gnoland-1",
    "namespace": "g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2",
    "checkout_comparison": {
        "baseline_tx_count": 2,
        "baseline_name": "ERC-20 / GRC-20 Approve + TransferFrom",
        "mintmark_tx_count": 1,
        "mintmark_approve_tx_count": 0,
        "tx_reduction_pct": 50.0,
        "live_kiosk_gas": gas_summary(kiosk_records),
        "samples": kiosk_records,
    },
    "mint_gas": {
        **gas_summary(mint_records),
        "samples": mint_records,
    },
    "gno_test_suite": {
        "n": len(pass_matches) + len(fail_matches),
        "passed": len(pass_matches),
        "failed": len(fail_matches),
        "zero_dust_property_test_passed": "TestQuoteDemurrageZeroDustInvariant" in pass_matches and "TestRequiredBackingCoversAnyRedemptionOrder" in pass_matches,
        "test_gas_summary": stats_summary(gas_matches),
    },
}

with open(out_file, "w") as f:
    json.dump(result, f, indent=2)
    f.write("\n")

kiosk = result["checkout_comparison"]["live_kiosk_gas"]
tests = result["gno_test_suite"]
print(f"Wrote {out_file}: kiosk n={kiosk['n']} gas={kiosk['mean']} failures={kiosk['failures']}; tests={tests['passed']}/{tests['n']}")
PY
