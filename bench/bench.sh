#!/usr/bin/env bash
set -euo pipefail

# Measures MintMark v2 directly from live onyx-1 transactions and the local
# gno v1.8.1 test suite, writing reproducible raw data to bench/results.json.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

export PATH="$(go env GOPATH 2>/dev/null || echo "$HOME/go")/bin:/opt/homebrew/bin:$PATH"
REMOTE="${REMOTE:-https://rpc.onyx.testnets.gno.land:443}"
OUT_FILE="${OUT_FILE:-$ROOT_DIR/bench/results.json}"

TEST_LOG="$(mktemp)"
trap 'rm -f "$TEST_LOG"' EXIT
gno test -v ./p/banknote ./r/mintmark ./r/mintmark_kiosk >"$TEST_LOG" 2>&1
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

kiosk_txs = [
    ("Buy mead #1 (500 brew -> 500,000 ugnot)",     1745624, "GCW4JvbQX0Wv7/G0AYb59hhQzX0AoECGiA0bpk8vLkI="),
    ("Buy coffee (250 freigeld -> 250,000 ugnot)",  1745625, "uYFxg5F1yKOQWy+rwakvCyqRPuO86AhfJ5BSo702mso="),
    ("Buy mead #2 (500 brew -> 500,000 ugnot)",     1745704, "RvRJtJucdCU8gNIvkMgeot1ydT+jd6Kstyu+rH9sM/c="),
]
kiosk_records = []
kiosk_failures = 0
for label, exp_h, b64 in kiosk_txs:
    res = fetch_tx(b64)
    tr = res["tx_result"]
    err = tr["ResponseBase"].get("Error")
    if err is not None:
        kiosk_failures += 1
    kiosk_records.append({
        "label": label,
        "height": int(res["height"]),
        "tx_hash": b64,
        "tx_count": 1,
        "approve_tx_count": 0,
        "gas_used": int(tr["GasUsed"]),
        "ok": err is None,
    })

demurrage_txs = [
    ("Late mint 100 flash (78,000 backing + 22,000 refund)", 1745637, "TfKb021ffLCQLAA2ApdPKu84fCfDvjv+wEP2dle0780="),
    ("Post-expiry redeem 100 flash at 60% floor (60,000 ugnot)", 1745648, "DKjLMfRQjGGmHJ57ocS66ZKYgQpo45zndqn7gq5fF7U="),
]
demurrage_records = []
demurrage_failures = 0
for label, exp_h, b64 in demurrage_txs:
    res = fetch_tx(b64)
    tr = res["tx_result"]
    err = tr["ResponseBase"].get("Error")
    if err is not None:
        demurrage_failures += 1
    demurrage_records.append({
        "label": label,
        "height": int(res["height"]),
        "tx_hash": b64,
        "gas_used": int(tr["GasUsed"]),
        "ok": err is None,
    })

result = {
    "measured_at_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "chain_id": "onyx-1",
    "namespace": "g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2",
    "checkout_comparison": {
        "baseline_tx_count": 2,
        "baseline_name": "ERC-20 / GRC-20 Approve + TransferFrom",
        "mintmark_tx_count": 1,
        "mintmark_approve_tx_count": 0,
        "tx_reduction_pct": 50.0,
        "onyx_live_kiosk_gas": {
            **stats_summary([r["gas_used"] for r in kiosk_records]),
            "failures": kiosk_failures,
        },
        "samples": kiosk_records,
    },
    "demurrage_lifecycle_onyx": {
        **stats_summary([r["gas_used"] for r in demurrage_records]),
        "failures": demurrage_failures,
        "samples": demurrage_records,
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

print(f"Wrote {out_file}: kiosk n={result['checkout_comparison']['onyx_live_kiosk_gas']['n']} mean_gas={result['checkout_comparison']['onyx_live_kiosk_gas']['mean']} failures={kiosk_failures}; tests={result['gno_test_suite']['passed']}/{result['gno_test_suite']['n']}")
PY
