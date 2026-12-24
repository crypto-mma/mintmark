# MintMark Verification & On-Chain Measurements

Every number and TX hash below was observed from Gno `v1.8.1` runs: `gno test`, local `gnodev`, and the live Onyx testnet (`onyx-1`).

- **v2** (this repo's code, paths `.../v2`): sections 1, 1b, and 3b. Verified with 57 tests, a local `gnodev` end-to-end run, and live deployment + seed on `onyx-1` since block `1745579` (Dec 10, 2026).
- **v1** (on `onyx-1` since Dec 9, retained on chain as history): sections 2 and 3.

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
| 1 | `MsgSend` fund patron (`15 GNOT`) | `1715416` | `1,238,065` | n/a | `HIT6cbcUdrfZCScbWGqt0eJXuvemM+t+Gu5ak8qSGGg=` | `g1az8y...` funded with `15,000,000 ugnot` |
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
| 12 | Anti-arbitrage check: EOA `Redeem("brew")` | n/a | n/a | n/a | _(aborted in CheckTx)_ | VM panic: `series is merchant-only; redeem via allowlisted kiosk` |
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

## 3b. v2 on onyx-1

Deployed and seeded on Dec 10, 2026 from `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2` (key `mintmark-deploy-2`) with `scripts/deploy_v2_newkey.sh`. onyx-1 parks new packages as inert until a package approver enables them; all three were live within about a minute, then the seed ran with `SEED_ONLY=1`. Issuer and patron are the same key; the shop payout is bound to `g1az8ym7el5wtchyxd8fun38mywtuj3pvek5kldd`, the commons is `g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864`, the `mintmark/v2` realm address is `g17s7jujl8a5a6zlvhyyl6que3s5pja5rw03n4pj`, and the `mintmark_kiosk/v2` realm address is `g1eknpfmggls35nnxsjj4jf02du53qlspeucdgl7`.

> Expand the Events tab on GnoScan to see note amounts and burn events, because GnoScan's Send field omits note amounts. `g17s7jujl8a5a6zlvhyyl6que3s5pja5rw03n4pj` is the `mintmark/v2` realm address where redeemed notes return to be burned via `RemoveCoin`.

| Package | Height | Gas used | TX hash |
| --- | ---: | ---: | --- |
| `gno.land/p/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/banknote/v2` | `1745579` | `63,025,651` | `QzRQxGIvXP9seKDBM+IRrBguABWaIAf2oSm7ijlRtq8=` |
| `gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2` | `1745581` | `119,887,804` | `E636F3Y9JwxvcDBUkRvKdOPaCXezwsGPMhJI7JHacA0=` |
| `gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2` | `1745582` | `35,402,425` | `AfuRGR7F55CjZGabNaFdiSq85BnSime/jZReudWBRgg=` |

| # | Step | Height | TX hash / result |
| ---: | --- | ---: | --- |
| 1 | `CreateSeries` grant (expiring) | `1745610` | `aLe2FtDXtUBe+eIXJu8ta9ed0USAuCQEd1eNjWfcfyI=` |
| 2 | `CreateSeries` freigeld (demurrage, 60% floor) | `1745611` | `RnD5zucr5TA/OU1gPpEsV+OApnZFgnnS5cAgvJVMn1g=` |
| 3 | `CreateSeries` brew (50:50 co-funded, merchant-only, 2 GNOT pool) | `1745612` | `HzoA1eNX7/+Zsz0o3u53Nx6fDuOKeIPLju7dhpX6v9c=` |
| 4 | `AddMerchant` kiosk + bound payout, 3 series | `1745613` to `1745615` | `twznOfP6egcEsWaZ0k6ZMHrZ5jHZObdh7AYlExlJFdk=`, `0X91Wqa2h9YJbHD+TEW8ke/w2nvhARTcNZ/9Cfi0B9k=`, `Wf8P3tXwkCRW/WQuDrspLH4dQhEtTiU5G9++HoNPwuI=` |
| 5 | Kiosk `AddItem` x4 | `1745616` to `1745619` | `Snnyv7VDULXu/T2hvNs498FOnPhoS3X/VJQaRnVJ3Gc=`, `NPoHabGBtG0HAgzXOrtU8fgf89KoYM+yx1SOqeBYtQE=`, `wnZkLz3KNU6tCncVtqKnQCHHhWbt727hL/+cAu8JTGw=`, `jdcPrz/3mmS578zqMxPUmFAg46biOJT0Dz8+6VVGAKg=` |
| 6 | Mint 1,500 grant | `1745620` | `T/VGfqxngAN6IiG3rfuTbO67cWOg6w1+d/E6ehPnzJI=` |
| 7 | Mint 1,000 freigeld | `1745621` | `CMfxppzk1BL2ZEWOutOc7zDGM3UjYoiR0K2xWPHSDDg=` |
| 8 | `CoFundMint` 1,000 brew (500k paid + 500k from pool) | `1745622` | `19vMcpUfWdCNV7zeMeHGryFva5h2wSsHt09SJ2cqU9U=` |
| 10 | Direct `Redeem` of merchant-only brew | n/a | **rejected** as expected: `series is merchant-only; redeem via allowlisted kiosk` |
| 11 | Kiosk `Buy` Honey Mead with 500 brew (one TX, 500,000 ugnot to the bound payout) | `1745624` | `GCW4JvbQX0Wv7/G0AYb59hhQzX0AoECGiA0bpk8vLkI=` |
| 12 | Kiosk `Buy` Commons Espresso with 250 freigeld | `1745625` | `uYFxg5F1yKOQWy+rwakvCyqRPuO86AhfJ5BSo702mso=` |
| 13 | `CreateSeries` flash (demurrage, +20 blocks, 60% floor) | `1745626` | `VWeEclhdumr/FUBIdpzdEhC7bdWC77w4xBTWQZ6iJ4c=` |
| 14 | Mint 500 flash at start (490,000 backing, 10,000 refunded) | `1745627` | `2j6XpKGi1WUVSf+AoGKb0qDfYkYfY6a5bjImTu5MjNQ=` |
| 15 | Late mint 100 flash (78,000 backing, **22,000 refunded**; 100,000 accrued decay paid to the commons) | `1745637` | `TfKb021ffLCQLAA2ApdPKu84fCfDvjv+wEP2dle0780=` |
| 16 | Redeem 200 flash mid-window (152,000 payout, 12,000 commons, rate 7600 bps) | `1745638` | `becHXrpl7xbUWNtpCSoadbjL9I4chlZnUaGEtHkmeoM=` |
| 17 | Issuer `ReclaimExpired(flash)` | n/a | **rejected** as expected: `demurrage series never close; holders can always redeem the floor` |
| 18 | Redeem 100 flash after expiry, at the 60% floor (60,000 payout, 64,000 commons) | `1745648` | `DKjLMfRQjGGmHJ57ocS66ZKYgQpo45zndqn7gq5fF7U=` |
| 19 | Post-seed `TRY-IT.md` check: `CoFundMint` 500 brew (250k paid + 250k from pool) | `1745702` | `XXUJItPQSO5P8cMokeCtR4Ksg/HnczvZCN7VBUBSrew=` |
| 20 | Post-seed `TRY-IT.md` check: Kiosk `Buy("mead")` receipt #3 (500 brew -> 500,000 ugnot) | `1745704` | `RvRJtJucdCU8gNIvkMgeot1ydT+jd6Kstyu+rH9sM/c=` |

After the seed and `TRY-IT.md` check: the key holds `1500 grant, 750 freigeld, 500 brew, 300 flash` and `272,385,900 ugnot` (`273,218,100 ugnot` immediately after step 18); the commons address `g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864` holds `332,000 ugnot` (`176,000` from v2 `flash` + `156,000` from v1 `flash`); `mintmark_kiosk/v2` records 3 receipts totalling `1,250,000 ugnot`; `:api/state` reports every series `"solvent":true`. Deploy plus seed took 26.8 GNOT from the key (300 to 273.2), including GNOT still locked in vaults or paid to the shop and commons.

### Real Adena browser wallet proof on onyx-1

On Dec 10, 2026 (15:25 to 15:26 UTC / Dec 11 00:25 to 00:26 KST), a separate Chrome Adena browser wallet (`g1a65hljdwcz56e2ew7tu9kk7ac3znvjxenw39a2`, `account_number: 7968`, `sequence: 3`) signed three live transactions against `mintmark/v2` via the companion app (`https://mintmark-app-seven.vercel.app`, `window.adena.DoContract`), exercising all three series modes:

| # | Action (memo) | Height | Gas Used | Storage Fee | TX Hash (GnoScan) | Verified On-Chain Outcome |
| ---: | --- | ---: | ---: | ---: | --- | --- |
| 1 | `Mint("freigeld", "", "100")` (`MintMark freigeld`) | `1760402` | `13,925,433` | `120,200 ugnot` | [`n+F86KTAlpL75IeJqRZmLurnc+f0RrOTD1IlTDp8SFU=`](https://gnoscan.io/transactions/details?txhash=n%2BF86KTAlpL75IeJqRZmLurnc%2Bf0RrOTD1IlTDp8SFU%3D&chainId=onyx-1) | Paid exact current demurrage price `98,820 ugnot` (`refund=0`), minted `100 freigeld` to `g1a65hl...w39a2`, and auto-swept `8,850 ugnot` accrued decay from `freigeld` vault to commons `g18lvlq...zv864` |
| 2 | `Mint("grant", "", "100")` (`MintMark grant`) | `1760407` | `13,277,454` | `120,200 ugnot` | [`COlga9tG8nO7xS/2ErcwazU7SSN+DaF3gSxEw5dhCy0=`](https://gnoscan.io/transactions/details?txhash=COlga9tG8nO7xS%2F2ErcwazU7SSN%2BDaF3gSxEw5dhCy0%3D&chainId=onyx-1) | Paid `100,000 ugnot` (`refund=0`), locked in `grant` vault, minted `100 grant` to `g1a65hl...w39a2` |
| 3 | `CoFundMint("brew", "")` (`MintMark brew`) | `1760410` | `13,396,206` | `120,000 ugnot` | [`sw22ip2PuYgsB9HSsFcYVO+jV0yxtbvCDmzVDcGyszA=`](https://gnoscan.io/transactions/details?txhash=sw22ip2PuYgsB9HSsFcYVO%2BjV0yxtbvCDmzVDcGyszA%3D&chainId=onyx-1) | Paid `50,000 ugnot` + `50,000 ugnot` sponsor match, minted `100 brew` to `g1a65hl...w39a2` |

Verified post-Adena on-chain state (queried at block `#1760764` / `#1760791`):
- **Adena wallet (`g1a65hljdwcz56e2ew7tu9kk7ac3znvjxenw39a2`)**: `100/gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:brew, 100/...:freigeld, 100/...:grant, 299346121ugnot` (`300,000,000` faucet start minus `248,820` mint backing, `44,659` gas fees, and `360,400` storage fees = `299,346,121 ugnot` exact).
- **Vaults (`mintmark/v2:api/state`)**: `grant` `1,600` live (`1,600,000 ugnot`), `freigeld` `850` live (`839,970 ugnot`), `brew` `600` live (`1,800,000 ugnot` vault, `1,200,000 ugnot` remaining match pool), `flash` `300` live (`180,000 ugnot`); total vault backing `4,419,970 ugnot`, all four series `"solvent":true`.
- **Commons treasury (`g18lvlquc4gxdd5rh6n6jf5udumzns0hzuszv864`)**: `340,850 ugnot` (`184,850` from v2 = `176,000 flash` + `8,850 freigeld`, plus `156,000` from v1 `flash`).
- **Tavern kiosk (`mintmark_kiosk/v2:api/state`)**: unchanged at `3` receipts totalling `1,250,000 ugnot` settled (`2x Honey Mead`, `1x Commons Espresso`, all from `gnokey`). No Adena-signed kiosk `Buy` transaction has been executed on chain yet.

## 4. Wallet & Tooling Compatibility Notes

- **`gnokey` CLI (`v1.8.1`)**: Full support for `-send "<N>/gno.land/r/<addr>/mintmark/v2:<sym>"` (and v1 paths) across both `Redeem` and `mintmark_kiosk.Buy`, verified live on `onyx-1` in v1 TXs #13, #14, #17 and v2 TXs #11, #12, #16, #18, #20 above.
- **`gnoweb` `txlink.SetSend`**: Correctly URL-encodes and decodes `.send` with slash/colon realm denoms in the `$help` transaction builder.
- **Adena Browser Extension**: The companion page sends `Mint` and `CoFundMint` (paid in `ugnot`) and kiosk `Buy` (paid in a note denom) through `window.adena.DoContract`. `Mint` (`freigeld`, `grant`) and `CoFundMint` (`brew`) are verified live end to end on `onyx-1` with a real Chrome Adena extension (`g1a65hljdwcz56e2ew7tu9kk7ac3znvjxenw39a2`, blocks `1760402`, `1760407`, `1760410` above). Kiosk `Buy` with a custom realm-issued note denom has not yet been signed with Adena on chain; custom realm-denom `-send` UI rendering varies by wallet version, so every Gnoweb detail page and the Companion SPA include verified, copy-ready `gnokey` commands as a guaranteed fallback.
