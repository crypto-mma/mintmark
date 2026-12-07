# MintMark Verification & On-Chain Measurements

Every metric below is directly observed from Gno `v1.8.1` execution (`gno test`, local `gnodev`, and live `onyx-1`).

## 1. Automated Test Suite (`gno v1.8.1`)

Command:
```bash
gno lint ./p/banknote ./r/mintmark ./r/mintmark_kiosk
gno test -v ./p/banknote ./r/mintmark ./r/mintmark_kiosk
```

| Package | Test Functions | Result | Highlights |
| --- | ---: | --- | --- |
| `p/banknote` | 13 | PASS (0.90s) | 1,260+ zero-dust prime sweep cases, 128-bit overflow guards, XML & Markdown alt-text escaping, SVG < 6 KB |
| `r/mintmark` | 28 | PASS (1.34s) | 15 lifecycle/render/boundary tests + 13 adversarial security tests (int64 overflow cap, canonical banker, self-arbitrage, non-payable coin guard, donation attack, non-custodial burn-only) |
| `r/mintmark_kiosk` | 9 | PASS (0.90s) | 1-Tx `BankerTypeOriginSend` checkout for CoFunded & Demurrage, allowlist gate, exact-price/overflow/stray-coin & expiry guards |
| **Total** | **50** | **100% PASS** | Zero `gno lint` warnings |

## 2. Local `gnodev` (`v1.8.1`) E2E Smoke Verification

Executed via `./scripts/verify_local_gnodev.sh`:

- **Native coin issuance (`BankerTypeRealmIssue`)**: Confirmed all 3 denoms simultaneously held in consensus bank balances (`1000/...:brew`, `1000/...:freigeld`, `1500/...:grant`).
- **Anti-arbitrage enforcement**: Direct EOA `Redeem` on `brew` aborted with `series is merchant-only; redeem via allowlisted kiosk`.
- **1-Tx Kiosk Buy (`500 brew` -> Honey Mead)**: Settled `500,000 ugnot` to merchant in 1 tx (`gas used: 15,906,957`, TX hash `JNw9zR+rH4VDufgmEkGNWR+K7I4oJqLRmGBI7PLG2z0=`).
- **1-Tx Kiosk Buy (`250 freigeld` -> Commons Espresso)**: Settled `249,925 ugnot` to merchant + `75 ugnot` to Commons Vault (`249,925 + 75 == 250,000`, zero dust, `gas used: 15,432,287`, TX hash `CA7MpJNkdaig+vWNFO2XlklkXhXSa7VKPWf8rSderpo=`).
- **Gnoweb `txlink.SetSend` custom-denom verification**: Confirmed `gnoweb` `v1.8.1` renders `data-action-function-send-value="5/gno.land/r/.../probe:tst"` and generates valid `gnokey maketx call -send` CLI commands on `$help` pages.
- **Gnoweb HTTP 200 checks**: Verified `/mintmark`, `:s/freigeld`, `:s/brew`, `:sim/freigeld/100/2500`, and `/mintmark_kiosk` all return HTTP 200 and valid `:api/state` JSON (`solventAll: true`).

## 3. Live Onyx Testnet (`onyx-1`) Deployment & Seed Transactions

> **Status**: Pending Onyx-1 faucet funding for `g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7` (faucet at `https://faucet.gno.land` requires human reCAPTCHA verification). This table will be populated with exact live `onyx-1` TX hashes, block heights, gas used, storage fees, and `vm/qpkgmeta_json` live proofs immediately upon funding.

| Step | Action | Block | Gas Used | TX Hash | Notes |
| --- | --- | ---: | ---: | --- | --- |
| 0 | Smoke Probe (`BankerTypeRealmIssue` + `cur.Sub` + `OriginSend`) | _pending_ | _pending_ | _pending_ | Day-1 live gate |
| 1 | `addpkg` `p/<addr>/banknote` | _pending_ | _pending_ | _pending_ | `vm/qpkgmeta_json` `"status":"live"` |
| 2 | `addpkg` `r/<addr>/mintmark` | _pending_ | _pending_ | _pending_ | `vm/qpkgmeta_json` `"status":"live"` |
| 3 | `addpkg` `r/<addr>/mintmark_kiosk` | _pending_ | _pending_ | _pending_ | `vm/qpkgmeta_json` `"status":"live"` |
| 4 | Seed `CreateSeries` (`grant`, `freigeld`, `brew`) | _pending_ | _pending_ | _pending_ | All 3 modes live |
| 5 | `AddMerchant` (`brew` -> Kiosk) + `AddItem` x3 | _pending_ | _pending_ | _pending_ | Kiosk allowlisted |
| 6 | Patron `Mint` (`grant`, `freigeld`) + `CoFundMint` (`brew`) | _pending_ | _pending_ | _pending_ | Verified via `bank/balances` |
| 7 | Patron 1-Tx `mintmark_kiosk.Buy` (`mead` w/ `brew`, `coffee` w/ `freigeld`) | _pending_ | _pending_ | _pending_ | Zero `approve()`, instant `ugnot` payout |
| 8 | Patron EOA `Redeem` (`freigeld`) | _pending_ | _pending_ | _pending_ | Commons Vault decay payout verified |

## 4. Wallet Compatibility Notes

- **`gnokey` CLI (`v1.8.1`)**: Full support for `-send "<N>/gno.land/r/<addr>/mintmark:<sym>"` across both `Redeem` and `mintmark_kiosk.Buy`.
- **`gnoweb` `txlink.SetSend`**: Correctly URL-encodes and decodes `.send` with slash/colon realm denoms in the `$help` transaction builder.
- **Adena Browser Extension**: Standard `ugnot` calls (`Mint`, `CoFundMint`, `TopUpMatchPool`) work via `window.adena.DoContract`. Custom realm-denom `-send` UI rendering varies by wallet version, so every Gnoweb detail page and the Companion SPA include copy-ready `gnokey` commands as a guaranteed fallback.
