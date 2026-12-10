# MintMark Benchmark

**Comparison target.** MintMark settles a merchant voucher purchase in one transaction (`Buy` with native `BankerTypeRealmIssue` coins attached and a per-transaction `BankerTypeOriginSend` banker), compared against the standard two-transaction `approve` plus `transferFrom` flow used by ERC-20 and GRC-20 token contracts. See [baseline.md](baseline.md).

**Conditions.** `make bench` queries live `onyx-1` RPC for the actual gas and event outcomes of MintMark v2's on-chain kiosk purchases (`n=3`, blocks `1745624`, `1745625`, `1745704`) and demurrage lifecycle transactions (`1745637`, `1745648`), and runs the full `gno test -v` suite (`n=57`) on `gno v1.8.1`. Raw numbers are written to [results.json](results.json).

**Limits.** Measurements come from a single public testnet (`onyx-1`) with team-signed seed and verification transactions (`n=3` live kiosk purchases). They measure transaction count, on-chain gas, and integer rounding invariance under Gno `v1.8.1`, not mainnet throughput or multi-user concurrency.
