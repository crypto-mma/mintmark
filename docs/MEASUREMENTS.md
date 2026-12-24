# Measurements

Observed on Gno.land mainnet (`gnoland-1`) and with `gno` v1.8.1 on Dec 24, 2026. `make verify`, `make test` and `make bench` repeat them.

## Mainnet transactions

| Transaction | Block | Gas used | Link |
| --- | ---: | ---: | --- |
| Deploy `banknote/v2` | 2450907 | 63,025,748 | [GnoScan](https://gnoscan.io/transactions/details?txhash=sCaOBnHwmWiGKjI%2BBfmlSbyhkmnSPrW7B8A5QWakxrE%3D&chainId=gnoland-1) |
| Deploy `mintmark/v2` | 2450909 | 120,562,174 | [GnoScan](https://gnoscan.io/transactions/details?txhash=E7pThGUJjmu%2F3pFl3k7tTZXc8YeJNaubaXp03AI4OWE%3D&chainId=gnoland-1) |
| Deploy `mintmark_kiosk/v2` | 2450911 | 35,384,644 | [GnoScan](https://gnoscan.io/transactions/details?txhash=wp0%2Ff8aa9qnXAxS0Exs%2B%2FC%2FjS3OBxg4Ub7u0cr9fvGE%3D&chainId=gnoland-1) |
| `Mint` 100 `grant` | 2453713 | 11,286,274 | [GnoScan](https://gnoscan.io/transactions/details?txhash=VxeZwt0fWDZ3gQahNCrt4AvRqA0hfPvcbfWGmOK8lrc%3D&chainId=gnoland-1) |
| `Mint` 100 `freigeld` | 2453715 | 11,863,798 | [GnoScan](https://gnoscan.io/transactions/details?txhash=xXEFo5AjiIYNCEAHDqbhGxmkl9ZWxgs7SdnJWA7X36E%3D&chainId=gnoland-1) |
| `CoFundMint` 20 `brew`: 10,000 ugnot paid, 10,000 matched | 2453716 | 11,564,373 | [GnoScan](https://gnoscan.io/transactions/details?txhash=t3fu3reeGTab5uUwLVY%2FRffe0xifuojkOxWEImOiLMs%3D&chainId=gnoland-1) |
| `Buy` water: 10 `brew` burned, 10,000 ugnot to the shop | 2453718 | 16,405,540 | [GnoScan](https://gnoscan.io/transactions/details?txhash=szf4hm2SrEZaIn2urz27Vg6ln0NoUl1ggO1M7ssOvP4%3D&chainId=gnoland-1) |

The other 10 transactions set up the samples: three `CreateSeries` (blocks 2453695, 2453696, 2453698), three `AddMerchant` (2453700, 2453702, 2453703) and four `AddItem` (2453705, 2453707, 2453709, 2453711). [verify_mainnet_live.sh](../scripts/verify_mainnet_live.sh) lists every hash. All 17 were signed by the team wallet `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2`.

The `Buy` also locked a storage deposit of 294,500 ugnot: 120,200 for `mintmark/v2` and 174,300 for the kiosk.

## Vaults at block 2495372

| Series | Notes alive | Vault | Owed to holders | Sponsor pool |
| --- | ---: | ---: | ---: | ---: |
| `grant` | 100 | 100,000 ugnot | 100,000 ugnot | none |
| `freigeld` | 100 | 100,000 ugnot | 96,670 ugnot | none |
| `brew` | 10 | 500,000 ugnot | 10,000 ugnot | 490,000 ugnot |

The 3,330 ugnot gap in `freigeld` is value already lost. It goes to the shared address on the next mint or redeem.

## Addresses

| Role | Address |
| --- | --- |
| Deployer and issuer | `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2` |
| `mintmark/v2` realm | `g17s7jujl8a5a6zlvhyyl6que3s5pja5rw03n4pj` |
| `mintmark_kiosk/v2` realm | `g1eknpfmggls35nnxsjj4jf02du53qlspeucdgl7` |
| Shop payout | `g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd` |
| Shared address for lost value | `g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864` |

## Tests

| Package | Tests | On mainnet |
| --- | ---: | --- |
| `p/banknote` | 16 | yes |
| `r/mintmark` | 32, of which 13 are security tests | yes |
| `r/mintmark_kiosk` | 10 | yes |
| `r/mintmark_market` | 9 | no |
| `r/mintmark_keeper` | 7 | no |
| `r/mintmark_sponsor` | 10 | no |
| `examples/accept_vouchers` | 1 | no |
| **Total** | **85 pass, 0 fail** | |

## Local end-to-end run

`make e2e` checks balances and events on a temporary chain:

- the kiosk's bound address receives exactly the price;
- a wallet cannot redeem a shop-only series;
- a late mint of a demurrage note refunds the change;
- after expiry the 60% floor still pays, and the issuer cannot reclaim it;
- a market shop is refused before the issuer accepts it, and paid in full afterwards;
- a Lamplighter run sweeps a series to its commons, and a run with too little to sweep reverts and keeps its oil;
- vouchers become oil only for a job the issuer accepted, and a refused credit gives them back.

Testnet measurements from the hackathon are in [history/testnet/MEASUREMENTS.md](history/testnet/MEASUREMENTS.md).
