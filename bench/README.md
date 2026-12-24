# Benchmark

**What is compared.** A MintMark purchase is one transaction: `Buy` with the vouchers attached. The usual token checkout is two: `approve`, then `transferFrom`. [baseline.md](baseline.md) explains the baseline.

**How it is measured.** `make bench` reads the gas and events of the mainnet (`gnoland-1`) purchase at block 2453718 and the three mints at blocks 2453713, 2453715 and 2453716, then runs all 86 tests with `gno` v1.8.1. Raw output: [results.json](results.json).

| | Samples | Gas used |
| --- | ---: | ---: |
| Kiosk `Buy` | 1 | 16,405,540 |
| Mint (three kinds) | 3 | 11,571,482 on average |

**Limits.** There is one mainnet purchase, so its gas is a single observation, not an average. The team wallet signed all four transactions. The comparison is the number of transactions; we did not measure the gas of an `approve` and `transferFrom` checkout.

Hackathon testnet results are in [docs/history/testnet/bench](../docs/history/testnet/bench).
