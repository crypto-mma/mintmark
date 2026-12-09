# MintMark Verification & On-Chain Measurements

Every number and TX hash below was observed from Gno `v1.8.1` runs: `gno test`, local `gnodev`, and the live Onyx testnet (`onyx-1`).

- **v2** (this repo's code, paths `.../v2`): sections 1 and 1b. Verified with tests and a local gnodev end-to-end run. Not yet deployed to onyx-1.
- **v1** (live on onyx-1 since Dec 9): sections 2 to 4.

## 1. Automated Test Suite, v2 (`gno v1.8.1`)

```bash
gno lint ./p/banknote ./r/mintmark ./r/mintmark_kiosk
gno test -v ./p/banknote ./r/mintmark ./r/mintmark_kiosk
```

| Package | Test functions | Result | Highlights |
| --- | ---: | --- | --- |
| `p/banknote/v2` | 16 | PASS | integer-exact quote sweep, `MintCost` rounds up at the current rate, `RequiredBacking` holds for any redemption order (property test), demurrage never closes |
| `r/mintmark/v2` | 31 | PASS | lifecycle, render and boundary tests plus adversarial tests: overflow caps, canonical banker, self-arbitrage, under/over-payment refund, donation sweep, burn-only, late minter pays current value, issuer can withdraw only the unused sponsor pool |
| `r/mintmark_kiosk/v2` | 10 | PASS | one-transaction checkout for co-funded and demurrage notes, allowlist gate, payout bound by issuer (kiosk cannot redirect), version-aware links |
| **Total** | **57** | **PASS** | `gno lint` clean |

## 1b. Local gnodev End-to-End, v2 (`scripts/verify_local_gnodev.sh`)

Deploys the three v2 packages to a fresh `gnodev`, seeds every mode and checks results from transaction events and bank balances:

| Check | Observed |
| --- | --- |
| Direct `Redeem` on the co-funded `brew` series | rejected (merchant-only) |
| Kiosk `Buy("mead")` with 500 brew | the issuer-bound payout address received `500,000 ugnot` |
| Late mint of 100 `flash` (demurrage) partway through its window | paid `73,340 ugnot`, `26,660 ugnot` change refunded in the same TX |
| `ReclaimExpired("flash")` by the issuer after expiry | rejected: demurrage series never close |
| Redeem 100 `flash` after expiry | `60,000 ugnot` (60% floor), as promised |
| gnoweb pages for `mintmark/v2`, its series and simulator pages, `mintmark_kiosk/v2` | HTTP 200 |

## 2. Live Onyx Testnet (`onyx-1`) Deployment, v1

- **Chain ID**: `onyx-1` (`https://rpc.onyx.testnets.gno.land:443`)
- **Deployer / Issuer**: `g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7`
- **Patron (Seed Buyer/Holder)**: `g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd`
- **Commons Treasury**: `g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864`
- **MintMark Realm Address**: `g124h2p4a8zcsa5smjx046xn3k9z5dx7pjcjpf5g`
- **Tavern Kiosk Realm Address**: `g1p2d69xe8zwds5vjz9c696la9mawp6gfnp9u0ax`

### Package Deployments (`vm/qpkgmeta_json` Verified `"status":"live"`)

| Package | Block | Gas Used | TX Hash (Base64 SHA-256) | Live Gnoweb URL |
| --- | ---: | ---: | --- | --- |
| `gno.land/p/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/banknote` | `1715392` | `53,940,924` | `Tq8DDwItjyj7u1iHWLF1z+M4f7S+KMA/2huRWtbjRmI=` | https://onyx.testnets.gno.land/p/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/banknote |
| `gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark` | `1715394` | `104,691,392` | `4C3foVrZCiEsaKHSwW23M7wsuJ3G0df5yULqBA559qI=` | https://onyx.testnets.gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark |
| `gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark_kiosk` | `1715395` | `32,148,517` | `uUIXWBY5j7MA8JNNBnXaf8nEUQJdIKEc/4VPxJ7c9/I=` | https://onyx.testnets.gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark_kiosk |

### Isolated Sub-Realm Vaults (`cur.Sub("s/" + symbol)`)

| Series | Mode | Isolated `cur.Sub` Address | Window / Rule |
| --- | --- | --- | --- |
| `grant` | `ModeExpiring` (`1`) | `g19a6x4uryjhymg060acw5jmhzvp5ch7vyr4v47f` | `#1,715,425` -> `#2,415,425` (+700,000 blk, ~30 days) |
| `freigeld` | `ModeDemurrage` (`2`) | `g1pkemn5xj8snv7vyr42n2yt3y78tm5zr0r0jefr` | `#1,715,426` -> `#2,215,426` (+500,000 blk, ~21.5 days, 60% floor) |
| `brew` | `ModeCoFunded` (`3`) | `g1mlnzmfnwlvdquyazzryp475j364rdtnx6dq73z` | Perpetual, 50:50 match, `MerchantOnly=true` (Kiosk allowlisted) |
| `flash` | `ModeDemurrage` (`2`) | `g17n9fd6ahw0493y0sgualegq99j7n268c8s2zra` | `#1,715,456` -> `#1,715,476` (+20 blk, 60% floor; reclaimed `#1,715,479`) |

## 3. Live Onyx-1 Seed & Lifecycle Proof Transactions, v1

> In v1, row 18 let the issuer close a demurrage series and keep the floor share. v2 removes that: the floor stays redeemable for holders (see 1b).

| # | Action | Block | Gas Used | Storage Fee | TX Hash (Base64 SHA-256) | Verified On-Chain Outcome |
| ---: | --- | ---: | ---: | ---: | --- | --- |
| 1 | `MsgSend` fund patron (`15 GNOT`) | `1715416` | `1,238,065` | — | `HIT6cbcUdrfZCScbWGqt0eJXuvemM+t+Gu5ak8qSGGg=` | `g1az8y...` funded with `15,000,000 ugnot` |
| 2 | `CreateSeries("grant")` | `1715425` | `7,366,322` | `596,300 ugnot` | `bm6nDwYPYji9vHQF0enubWrEPBbyNDW9gnRL3+UGsbg=` | Expiring grant series (+700,000 blocks) |
| 3 | `CreateSeries("freigeld")` | `1715426` | `7,922,979` | `632,400 ugnot` | `vP8ca1La8OfAxIhmhL+nESbyE1PVZ+843Bvog5tz76M=` | Gesell demurrage series (+500,000 blocks, 60% floor) |
| 4 | `CreateSeries("brew")` + `2 GNOT` pool | `1715427` | `10,327,492` | `632,600 ugnot` | `IPBPL06jh0EA+dA+RnfKSwVgMS/9av9wMcYWdLjDRVE=` | 50:50 Co-Funded `MerchantOnly` + `2,000,000 ugnot` match pool |
| 5 | `AddMerchant("brew", kiosk)` | `1715428` | `7,244,381` | `108,400 ugnot` | `tPRnuCcvDmcfXcJEykmG7Eih9FWJHmVuxSUIFRR8e44=` | Kiosk `g1p2d6...` allowlisted for `brew` |
| 6 | `kiosk.AddItem("mead")` | `1715429` | `8,423,548` | `271,700 ugnot` | `NA0x9892+P4fnY0hH0V6NuwNBn+mGXQPlhEimY7osz0=` | Honey Mead (`500 brew`) listed |
| 7 | `kiosk.AddItem("forge")` | `1715436` | `8,460,854` | `336,500 ugnot` | `aEXSjUtwWcfU1pXhNJuJP7vzPFsEeW/Q17+HEbZHeBc=` | Forge Workshop Pass (`1,000 grant`) listed |
| 8 | `kiosk.AddItem("coffee")` | `1715438` | `9,340,580` | `338,400 ugnot` | `Dlk5XNQCG10plnAbWEKyOK65NmZvidj6O1S8QJS30LU=` | Commons Espresso (`250 freigeld`) listed |
| 9 | Patron `Mint("grant", 1500)` | `1715440` | `10,389,068` | `120,700 ugnot` | `tVKl7TIJ8LZEUh5HExZAw9yBAfdRMW23xz5UfsUhjTg=` | `1,500,000 ugnot` locked in `cur.Sub("s/grant")` |
| 10 | Patron `Mint("freigeld", 1000)` | `1715442` | `10,709,910` | `121,000 ugnot` | `/bWFB4Dxje1X7ZeHh6+zGdAELU5xa/4aEzqhFX0EXL4=` | `1,000,000 ugnot` locked in `cur.Sub("s/freigeld")` |
| 11 | Patron `CoFundMint("brew", 1000)` | `1715444` | `11,401,668` | `119,300 ugnot` | `JQm6diRuuOUOStp48RE17u9pkXXfZ8A56dU09JjWF9E=` | Patron paid `500,000` + sponsor matched `500,000` -> `1,000 brew` |
| 12 | Anti-arbitrage check: EOA `Redeem("brew")` | — | — | — | _(aborted in CheckTx)_ | VM panic: `series is merchant-only; redeem via allowlisted kiosk` |
| 13 | **1-Tx Kiosk `Buy("mead")` (`500 brew`)** | `1715447` | `15,840,983` | `292,700 ugnot` | `FlwiQLX3aru0PueeyHdW44SjwkhmRfJ5AKjH13OJ6Ls=` | **Zero `approve()`**: `500 brew` burned, `500,000 ugnot` settled instantly to merchant (`receipt #1`) |
| 14 | **1-Tx Kiosk `Buy("coffee")` (`250 freigeld`)** | `1715449` | `15,576,350` | `266,500 ugnot` | `LQHk81KvJY/X+4sAU1Q5mFeQQ+A3eYw8Rxb5bgTekWI=` | **Zero `approve()`**: `250 freigeld` burned, `250,000 ugnot` settled (`receipt #2`) |
| 15 | `CreateSeries("flash")` (+20 blk proof) | `1715456` | `10,184,966` | `634,900 ugnot` | `5hiKJMFalsSpjnA7uSa5aYSQzAjBhfD6PLY9OOFz0/A=` | Short-lived demurrage proof (`#1,715,456` -> `#1,715,476`) |
| 16 | Patron `Mint("flash", 500)` | `1715458` | `11,695,601` | `124,300 ugnot` | `DhCpqjWa6cKIJoQ1mBikQA2+4S/mmVeD4oAclm1bgNM=` | `500,000 ugnot` locked in `cur.Sub("s/flash")` |
| 17 | **Mid-window `Redeem("flash", 200)`** | `1715465` | `12,733,325` | `119,500 ugnot` | `tymSU7CD9viAr9ssLcSSEzsqM4qjQeu+dFakskLuUHA=` | Rate `8200 bps`: **`164,000 ugnot`** holder + **`36,000 ugnot`** -> Commons (`0 dust`) |
| 18 | **Post-expiry `ReclaimExpired("flash")`** | `1715479` | `11,087,023` | `119,600 ugnot` | `8Z+MNBvBEj0yTbqiZgTbH6T4vAVjK8EGGCHu1fMWD8k=` | 300 unredeemed: **`120,000 ugnot`** (40% decay) -> Commons + **`180,000 ugnot`** (60% floor) -> Issuer (`0 dust`) |

### Verified Post-Seed Native Bank Balances on `onyx-1`

- **Patron (`g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd`)**:
  `500/gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark:brew, 300/...:flash, 750/...:freigeld, 1500/...:grant, 9800000ugnot`
- **Commons Treasury (`g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864`)**:
  `156000ugnot` (`36,000` mid-window demurrage + `120,000` post-expiry decay share = `156,000 ugnot`, zero dust)
- **Live Public Gnoweb HTTP Checks (10/10 HTTP 200)**:
  Verified `HTTP 200` on `/p/.../banknote`, `/r/.../mintmark`, `:s/grant`, `:s/freigeld`, `:s/brew`, `:s/flash`, `:sim/freigeld/100/50000`, `:api/state`, `/r/.../mintmark_kiosk`, and `/r/.../mintmark_kiosk:api/state` (`all solvent: true`).

## 4. Wallet & Tooling Compatibility Notes

- **`gnokey` CLI (`v1.8.1`)**: Full support for `-send "<N>/gno.land/r/<addr>/mintmark:<sym>"` across both `Redeem` and `mintmark_kiosk.Buy`, verified live on `onyx-1` in TXs #13, #14, and #17 above.
- **`gnoweb` `txlink.SetSend`**: Correctly URL-encodes and decodes `.send` with slash/colon realm denoms in the `$help` transaction builder.
- **Adena Browser Extension**: The companion page sends `Mint` and `CoFundMint` (paid in `ugnot`) and kiosk `Buy` (paid in a note denom) through `window.adena.DoContract`. Neither has yet been signed end to end with a real wallet in our tests; the gnokey commands are verified. Custom realm-denom `-send` UI rendering varies by wallet version, so every Gnoweb detail page and the Companion SPA include copy-ready `gnokey` commands as a guaranteed fallback.
