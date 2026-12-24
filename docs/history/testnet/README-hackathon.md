# MintMark

Prepaid community vouchers on Gno.land. An issuer locks GNOT in a vault and gets a series of notes (`brew`, `grant`, `freigeld`, `flash`). People spend the notes at a shop and the shop is paid in GNOT from that vault in one transaction. Every note is a real coin in the chain's bank module, not a balance inside a contract map.

**Live app (no login or wallet needed to browse, simulate, or inspect receipts):** https://mintmark-app-seven.vercel.app
**Live realm (gnoweb):** https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2
**Live kiosk (gnoweb):** https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2
**Code:** https://github.com/crypto-mma/mintmark
**Demo video (1:47 1080p YouTube demo with English narration, calm BGM, and captions):** https://youtu.be/4r9Rd4ag7Tk

## ERC-20 2-TX (`approve` + `transferFrom`) vs Gno Native Coin 1-TX (0-Approve Atomic Settlement)

MintMark issues vouchers as first-class native bank coins (`BankerTypeRealmIssue`) locked in isolated per-series vaults (`cur.Sub("s/"+symbol)`). At checkout, the buyer attaches notes directly to `kiosk.Buy` (`BankerTypeOriginSend`), burning the notes and paying the issuer-bound merchant in GNOT in one atomic transaction.

| Dimension | ERC-20 / GRC-20 2-TX (`approve` + `transferFrom`) | MintMark on Gno.land 1-TX (Native Coin) |
| --- | --- | --- |
| **Transactions required** | `2 TXs` (`approve` + `transferFrom`) | `1 TX` (`50%` fewer user signatures; native coin attached via `BankerTypeOriginSend` / `OriginSend`) |
| **Approval attack surface** | Unlimited ERC-20 allowance and front-run window | `0` `approve()` calls (banker scoped strictly to coins attached to the call) |
| **Failure recovery** | Orphaned approval stays open if step 2 reverts | Single-TX atomic revert (all-or-nothing burn and GNOT payout) |
| **Merchant payout routing** | Mutable recipient or intermediary custody | Issuer-bound payout address (`AddMerchant`) paid from isolated `cur.Sub("s/"+symbol)` vault |
| **Verified `onyx-1` gas / test proof** | 2 separate signatures + allowance storage write | `16.49M` median kiosk gas (`p50 = 16,491,832`, `mean = 16,773,046.7`, `n=3`, `0` failures); `57/57` `gno test` PASS ([bench/results.json](bench/results.json)) |

### Confirmed `onyx-1` Lifecycle Event Ledger (`Mint` -> `Kiosk 1-TX Buy` -> `60% Floor Redeem`)

All three lifecycle transactions below are live on `onyx-1` (`mintmark/v2` realm `g17s7jujl8a5a6zlvhyyl6que3s5pja5rw03n4pj`, `mintmark_kiosk/v2` realm `g1eknpfmggls35nnxsjj4jf02du53qlspeucdgl7`). Open any GnoScan link and expand the **Events** tab to verify these exact emitted events on chain:

| Lifecycle step | Block / Gas | GnoScan TX | Verified on-chain event log excerpt (`onyx-1`) |
| --- | --- | --- | --- |
| **1. Co-Funded Mint** `CoFundMint("brew")` | `#1,745,622` / `11,567,801` | [19vMcpUfWd...](https://gnoscan.io/transactions/details?txhash=19vMcpUfWdCNV7zeMeHGryFva5h2wSsHt09SJ2cqU9U%3D&chainId=onyx-1) | `MintMarkNotesCoFunded`: `symbol=brew`, `units=1000`, `user_paid=500000`, `sponsor_match=500000`, `recipient=g1exf7...m8a2`; `/bank.TransferEvent`: `500000ugnot` -> `cur.Sub("s/brew")` (`g1ka7w...np0z`) |
| **2. Kiosk 1-TX Buy** `Buy("mead")` | `#1,745,624` / `16,426,170` | [GCW4JvbQX0...](https://gnoscan.io/transactions/details?txhash=GCW4JvbQX0Wv7%2FG0AYb59hhQzX0AoECGiA0bpk8vLkI%3D&chainId=onyx-1) | `/bank.TransferEvent`: `500/.../mintmark/v2:brew` -> kiosk -> `mintmark/v2` (burned via `RemoveCoin`), `500000ugnot` from `cur.Sub("s/brew")` -> issuer-bound shop (`g1az8y...kldd`); `MintMarkMerchantSettled`: `symbol=brew`, `units=500`, `payout=500000`, `commons=0`; `MintMarkKioskPurchase`: `receipt_id=1`, `item_id=mead`, `ugnot_settled=500000` |
| **3. 60% Floor Redeem** `Redeem("flash")` (post-expiry) | `#1,745,648` / `13,237,234` | [DKjLMfRQjG...](https://gnoscan.io/transactions/details?txhash=DKjLMfRQjGGmHJ57ocS66ZKYgQpo45zndqn7gq5fF7U%3D&chainId=onyx-1) | `/bank.TransferEvent`: `100/.../mintmark/v2:flash` -> `mintmark/v2` (burned), `60000ugnot` from `cur.Sub("s/flash")` (`g1fu6q...uqgl`) -> holder, `64000ugnot` -> commons (`g18lvl...v864`); `MintMarkNotesRedeemed`: `symbol=flash`, `units=100`, `payout=60000`, `commons=64000`, `rate_bps=6000` |

## For judges: three links, two minutes

1. **The realm itself, rendered by gnoweb:** https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2. Each series shows its SVG banknote, its vault balance, and whether the vault covers every circulating note.
2. **The shop:** https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2. Menu items priced in notes and the on-chain receipts of past purchases.
3. **The companion page:** https://mintmark-app-seven.vercel.app. Opens with no login or wallet required: inspect live vaults, drag the demurrage block slider, browse the kiosk menu and receipts, or connect Adena to mint and pay.
4. **One-command live check (10 s, no wallet or `gno` binary needed):** run `make verify` (or `./scripts/verify_onyx_live.sh`) to verify live package status, onyx-1 TX hashes, event payouts, vault solvency, and HTTP 200 URLs directly against `rpc.onyx.testnets.gno.land`.

## Judging criteria and evidence

Gnome Tavern evaluates submissions on four weighted criteria. Every row maps one criterion to verifiable public evidence in this repo and on `onyx-1`.

| Criterion (weight) | Official description | Direct MintMark v2 evidence |
| --- | --- | --- |
| **Technical quality (40%)** | Correct, clear code that works as described in the deployment. | 3 live v2 packages on `onyx-1` (blocks `1745579`, `1745581`, `1745582`), 4 lifecycle proof TXs below, pinned Gno API lines below, 57 passing `gno test` functions (16 `banknote`, 31 `mintmark` including 13 security tests, 10 `mintmark_kiosk`), `gno lint` clean, `make verify` and `make bench` ([bench/results.json](bench/results.json)). |
| **User appeal (20%)** | Something people would want to use or share, with a clear and polished experience. | Zero-login companion app ([mintmark-app-seven.vercel.app](https://mintmark-app-seven.vercel.app)) reading `onyx-1` directly over ABCI `vm/qrender`, interactive `BigInt` demurrage slider, live gnoweb kiosk (`mintmark_kiosk/v2`) with receipts, copyable `gnokey` commands, and live Chrome Adena wallet signing confirmed on `onyx-1` across all three modes (`freigeld`, `grant`, `brew`). |
| **Creativity (20%)** | An original idea, or a fresh take on what can be built on Gno.land. | Three monetary rules (`Expiring`, `Demurrage` with a permanent floor and automatic commons sweep, `Co-Funded` with merchant-only settlement) issued as native bank coins (`BankerTypeRealmIssue`), isolated in `cur.Sub` sub-account vaults, and settled in 1 transaction via `BankerTypeOriginSend` (zero `approve()`). |
| **Docs & demo (20%)** | A clear README and a demo that clearly shows what the product does. | Plain-language README, 60-second [docs/TRY-IT.md](docs/TRY-IT.md), [docs/MEASUREMENTS.md](docs/MEASUREMENTS.md), [bench/README.md](bench/README.md), live `onyx-1` screenshots below, transparent development history, honest limits, and the [1:47 1080p YouTube demo with English narration, calm BGM, and captions](https://youtu.be/4r9Rd4ag7Tk) showing live kiosk receipts at 0:03 ([docs/VIDEO_FIRST_30S.md](docs/VIDEO_FIRST_30S.md)). |

## How Gno.land is used

v2 runs on `onyx-1` under `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2`. Every link below opens the transaction on GnoScan. Expand the **Events** tab on GnoScan to see note amounts and burn events, because GnoScan's Send field omits note amounts. `g17s7jujl8a5a6zlvhyyl6que3s5pja5rw03n4pj` is the `mintmark/v2` realm address where redeemed notes return to be burned via `RemoveCoin`.

| Deploy | Block | Gas used | TX |
| --- | ---: | ---: | --- |
| `p/.../banknote/v2` | 1745579 | 63,025,651 | [QzRQxGIvXP...](https://gnoscan.io/transactions/details?txhash=QzRQxGIvXP9seKDBM%2BIRrBguABWaIAf2oSm7ijlRtq8%3D&chainId=onyx-1) |
| `r/.../mintmark/v2` | 1745581 | 119,887,804 | [E636F3Y9Jw...](https://gnoscan.io/transactions/details?txhash=E636F3Y9JwxvcDBUkRvKdOPaCXezwsGPMhJI7JHacA0%3D&chainId=onyx-1) |
| `r/.../mintmark_kiosk/v2` | 1745582 | 35,402,425 | [AfuRGR7F55...](https://gnoscan.io/transactions/details?txhash=AfuRGR7F55CjZGabNaFdiSq85BnSime%2FjZReudWBRgg%3D&chainId=onyx-1) |

| Lifecycle proof step (full log in [MEASUREMENTS §3b](docs/MEASUREMENTS.md#3b-v2-on-onyx-1)) | Block | Gas used | TX |
| --- | ---: | ---: | --- |
| Co-funded mint: patron pays 500,000 ugnot, sponsor pool adds 500,000, 1,000 `brew` notes land in the bank | 1745622 | 11,567,801 | [19vMcpUfWd...](https://gnoscan.io/transactions/details?txhash=19vMcpUfWdCNV7zeMeHGryFva5h2wSsHt09SJ2cqU9U%3D&chainId=onyx-1) |
| Kiosk `Buy("mead")`: 500 `brew` burned, 500,000 ugnot paid to issuer-bound shop address, 1 TX | 1745624 | 16,426,170 | [GCW4JvbQX0...](https://gnoscan.io/transactions/details?txhash=GCW4JvbQX0Wv7%2FG0AYb59hhQzX0AoECGiA0bpk8vLkI%3D&chainId=onyx-1) |
| Late demurrage mint: pays today's value (78,000 ugnot), 22,000 ugnot change refunded, 100,000 ugnot decay swept to commons | 1745637 | 13,718,523 | [TfKb021ffL...](https://gnoscan.io/transactions/details?txhash=TfKb021ffLCQLAA2ApdPKu84fCfDvjv%2BwEP2dle0780%3D&chainId=onyx-1) |
| Post-expiry demurrage redeem: 100 `flash` still pays 60,000 ugnot (60% floor), 64,000 ugnot decay swept to commons | 1745648 | 13,237,234 | [DKjLMfRQjG...](https://gnoscan.io/transactions/details?txhash=DKjLMfRQjGGmHJ57ocS66ZKYgQpo45zndqn7gq5fF7U%3D&chainId=onyx-1) |

### Real Adena browser wallet proof on onyx-1

Signed in Chrome with a real Adena browser wallet (`g1a65hljdwcz56e2ew7tu9kk7ac3znvjxenw39a2`, `sequence: 3`) directly through the live companion app (`https://mintmark-app-seven.vercel.app`), covering all three MintMark series modes:

| Adena browser TX (full log in [MEASUREMENTS §3b](docs/MEASUREMENTS.md#real-adena-browser-wallet-proof-on-onyx-1)) | Block | Gas used | TX |
| --- | ---: | ---: | --- |
| Demurrage `Mint("freigeld", 100)`: paid exact current price `98,820 ugnot` (`0` refund), auto-swept `8,850 ugnot` accrued decay to commons | 1760402 | 13,925,433 | [n+F86KTAlp...](https://gnoscan.io/transactions/details?txhash=n%2BF86KTAlpL75IeJqRZmLurnc%2Bf0RrOTD1IlTDp8SFU%3D&chainId=onyx-1) |
| Expiring `Mint("grant", 100)`: paid `100,000 ugnot`, minted `100 grant` to wallet | 1760407 | 13,277,454 | [COlga9tG8n...](https://gnoscan.io/transactions/details?txhash=COlga9tG8nO7xS%2F2ErcwazU7SSN%2BDaF3gSxEw5dhCy0%3D&chainId=onyx-1) |
| Co-funded `CoFundMint("brew", 100)`: paid `50,000 ugnot` + `50,000 ugnot` sponsor match, minted `100 brew` to wallet | 1760410 | 13,396,206 | [sw22ip2PuY...](https://gnoscan.io/transactions/details?txhash=sw22ip2PuYgsB9HSsFcYVO%2BjV0yxtbvCDmzVDcGyszA%3D&chainId=onyx-1) |

Resulting live state on `onyx-1`: `g1a65hl...w39a2` holds `100 freigeld`, `100 grant`, `100 brew`, and `299,346,121 ugnot`; total v2 vault backing is `4,419,970 ugnot` (all 4 series `solvent: true`); commons treasury `g18lvlq...zv864` rose to `340,850 ugnot` (`+8,850 ugnot` from the `freigeld` mint sweep); `mintmark_kiosk/v2` remains at `3` receipts totalling `1,250,000 ugnot` settled (no Adena kiosk `Buy` TX has been executed on chain yet).

The Gno APIs doing the work, with exact code lines:

- **Realm-issued coins** (`BankerTypeRealmIssue`): notes are minted and burned as bank coins, so they appear in `bank/balances` and move with a plain send. [`coins.gno#L83-L95`](https://github.com/crypto-mma/mintmark/blob/911321f/r/mintmark/coins.gno#L83-L95)
- **One vault per series** (`cur.Sub`): each series keeps its GNOT in its own sub-account. [`coins.gno#L14`](https://github.com/crypto-mma/mintmark/blob/911321f/r/mintmark/coins.gno#L14), paid out with a `BankerTypeRealmSend` banker scoped to that sub-account at [`coins.gno#L103-L104`](https://github.com/crypto-mma/mintmark/blob/911321f/r/mintmark/coins.gno#L103-L104)
- **Per-transaction banker** (`BankerTypeOriginSend`): the kiosk hands MintMark a banker that can only move the notes attached to that call, then MintMark burns them and pays the shop. [`kiosk.gno#L156-L159`](https://github.com/crypto-mma/mintmark/blob/911321f/r/mintmark_kiosk/kiosk.gno#L156-L159)
- **Attached coins** (`unsafe.OriginSend`): every payable call checks the exact denom and positive amount sent. [`coins.gno#L38-L69`](https://github.com/crypto-mma/mintmark/blob/911321f/r/mintmark/coins.gno#L38-L69)
- **On-chain UI** (`Render`): gnoweb pages and the `:api/state` JSON come from the realm itself; the companion page reads them through ABCI `vm/qrender`. [`render.gno#L26-L31`](https://github.com/crypto-mma/mintmark/blob/911321f/r/mintmark/render.gno#L26-L31)

## Deterministic guards and failure handling

| Guard | Failure prevented | Code line | Proof (test and live `onyx-1`) |
| --- | --- | --- | --- |
| Merchant-only gate | Stops a buyer from minting subsidized `brew` at 50% and cashing out directly via EOA `Redeem`. | [`mintmark.gno#L488-L490`](https://github.com/crypto-mma/mintmark/blob/911321f/r/mintmark/mintmark.gno#L488-L490) | `TestSecurityMerchantOnlyBlocksDirectEOARedeem`; rejected in `verify_local_gnodev.sh` and `seed_onyx.sh` step 10 (`series is merchant-only; redeem via allowlisted kiosk`). |
| Permanent demurrage floor | Stops an issuer from calling `ReclaimExpired` on a demurrage series and taking holders' floor backing. | [`mintmark.gno#L622-L624`](https://github.com/crypto-mma/mintmark/blob/911321f/r/mintmark/mintmark.gno#L622-L624) | `TestDemurrageFloorStaysRedeemableAfterExpiry`; `ReclaimExpired("flash")` rejected in `verify_local_gnodev.sh` and `seed_onyx.sh` step 17; post-expiry floor redeem confirmed at block `1745648` ([DKjLMfRQjG...](https://gnoscan.io/transactions/details?txhash=DKjLMfRQjGGmHJ57ocS66ZKYgQpo45zndqn7gq5fF7U%3D&chainId=onyx-1)). |
| Late demurrage mint refund | Stops a late minter from overpaying face value for an already-decayed note. | [`mintmark.gno#L389-L408`](https://github.com/crypto-mma/mintmark/blob/911321f/r/mintmark/mintmark.gno#L389-L408) | `TestDemurrageLateMinterPaysCurrentValueAndGetsChange`; live `onyx-1` block `1745637` ([TfKb021ffL...](https://gnoscan.io/transactions/details?txhash=TfKb021ffLCQLAA2ApdPKu84fCfDvjv%2BwEP2dle0780%3D&chainId=onyx-1)) kept `78,000` backing and refunded `22,000 ugnot` in the same TX. |
| Issuer-bound kiosk payout | Stops a kiosk realm from redirecting merchant proceeds to itself or another address. | [`mintmark.gno#L113-L128`](https://github.com/crypto-mma/mintmark/blob/911321f/r/mintmark/mintmark.gno#L113-L128), [`#L552-L557`](https://github.com/crypto-mma/mintmark/blob/911321f/r/mintmark/mintmark.gno#L552-L557) | `TestKioskPayoutIsBoundByIssuerNotKiosk`; live `onyx-1` block `1745624` ([GCW4JvbQX0...](https://gnoscan.io/transactions/details?txhash=GCW4JvbQX0Wv7%2FG0AYb59hhQzX0AoECGiA0bpk8vLkI%3D&chainId=onyx-1)) paid `500,000 ugnot` straight to `g1az8...kldd`. |

## Measured benchmark (`make bench`)

Compared against the standard two-transaction ERC-20 / GRC-20 checkout (`approve` + `transferFrom`; see [bench/baseline.md](bench/baseline.md) and [bench/README.md](bench/README.md)), MintMark settles a purchase in 1 transaction with 0 approval transactions (`50%` fewer user signatures). Across all `n=3` live `onyx-1` v2 kiosk purchases (blocks `1745624`, `1745625`, `1745704`), mean gas was `16,773,046.7` (`p50 = 16,491,832`, `p95 = 17,401,138`, `0` failures), and all `57/57` tests in `gno test -v` passed including the zero-dust integer invariant property test. Raw data: [bench/results.json](bench/results.json). Reproduce with `make bench`.

## What problem it solves

Hackathon meal vouchers, guild perks, local "spend it here" stipends, and matched civic vouchers all have the same shape: someone prepays, people spend, shops get paid. On most chains this becomes a token contract plus `approve` and `transferFrom`, and the shop has to trust that the issuer will pay out. MintMark makes three guarantees instead:

- **Fully backed.** Each series holds its GNOT in its own sub-account (`cur.Sub("s/"+symbol)`). Every page shows the vault balance next to what holders could redeem right now. Expiring notes are stipends: after expiry they are worth nothing and the issuer takes back the unspent backing.
- **One transaction to pay.** The buyer sends notes with the `Buy` call. The kiosk hands MintMark a per-transaction banker; MintMark burns the notes and pays the shop in GNOT. No approve step.
- **The issuer picks who gets paid, not the shop software (v2).** `AddMerchant(symbol, kioskRealm, payoutAddr)` binds a shop's payout address, so a kiosk realm cannot redirect money elsewhere. In v1 (still on `onyx-1` as history) the kiosk chose the payout address.

## Three kinds of notes

| Mode | How it behaves | Example |
| --- | --- | --- |
| Expiring | Worth full value until an expiry block. After that the issuer can take back what was not spent. | Hackathon meal vouchers |
| Demurrage (*freigeld*) | Loses value linearly from 100% to a floor, then stays at the floor forever. The lost part goes to a commons address chosen at creation, never to the issuer. Holding costs something, so notes circulate. | Community currency that funds a shared pool |
| Co-funded | A sponsor pays part of each note (e.g. 50%). To stop people minting cheap and cashing out, these notes can only be spent at allowlisted shops. | Matched local vouchers |

## What changed in v2 (and why)

An independent review of v1 found real problems. v2 fixes them; all fixes have regression tests.

| v1 problem | v2 behaviour |
| --- | --- |
| A demurrage note minted late still cost full price but was already worth less. | Mint costs the note's *current* value, rounded up; extra GNOT is refunded in the same transaction. |
| After expiry a demurrage series could be closed and holders lost the floor. | Demurrage series never close. The floor stays redeemable forever; `ReclaimExpired` is refused. |
| The kiosk chose who got paid. | The issuer binds the payout address in `AddMerchant`; the kiosk only routes. |
| Decay sat in the vault until expiry. | Anything above what holders are owed is swept to the commons after each mint or redeem, or by anyone via `SweepCommons`. |
| A co-funded series with no expiry locked its sponsor pool forever. | The issuer can withdraw the *unused* pool with `WithdrawMatchPool`; GNOT backing existing notes stays put. |

### Deployment status (honest)

| | Code | Where it runs | Deployer namespace |
| --- | --- | --- | --- |
| **v1** | commits up to `8af82a3` (Dec 9) | **live on onyx-1** at `.../mintmark`, `.../mintmark_kiosk`, `p/.../banknote`, seeded with all three modes (TX hashes in [docs/MEASUREMENTS.md](docs/MEASUREMENTS.md)) | `g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7` |
| **v2** | from `84a57e3` (Dec 9) to `main` | **live on onyx-1** since block 1745579 (Dec 10) at `.../mintmark/v2`, `.../mintmark_kiosk/v2`, `p/.../banknote/v2`, seeded with all three modes plus the demurrage lifecycle proof (TX hashes in [docs/MEASUREMENTS.md](docs/MEASUREMENTS.md#3b-v2-on-onyx-1)); 57 tests and a local `gnodev` end-to-end run pass | `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2` |

- v2 uses a new deployer because the v1 deployer key can no longer sign. v1 stays on chain unchanged as history.
- `scripts/deploy_onyx.sh` rewrites the namespace in the source to the deploying key's address, then deploys; `scripts/seed_onyx.sh` seeds every mode. Runbook, measured cost, and post-deploy checklist: [docs/DEPLOY_V2.md](docs/DEPLOY_V2.md).
- The companion page defaults to the v2 namespace, tries `/v2` first and falls back to v1, so it works with either.
- `onyx-1` parks new packages as inert until a package approver enables them (about a minute here), so `deploy_v2_newkey.sh` deploys first and `SEED_ONLY=1` seeds once the packages are live.

## Development history

- **Dates.** The Gnome Tavern Hackathon runs Nov 23 to Dec 18, 2026 (KST). Every commit in this repo is from Dec 7, 2026 or later. The first commit is an empty one on Dec 7 at 17:28 KST; `git log` has the full list.
- **Why the first code commit is large.** `ce9b6da` (Dec 7, 17:55 KST) adds 5,777 lines across 30 files at once: the three Gno packages, 44 tests, the companion page, the deploy and seed scripts, and the first docs. The idea was chosen on Dec 7, and the code was written that day in a local working copy with AI coding assistants. It was reviewed and tested there, then pushed as one snapshot instead of many small commits. Everything after it is in small commits:
  - Dec 7: fixes from a pre-deploy security review, with regression tests.
  - Dec 9: v1 deployed on `onyx-1`. The v2 fixes followed: fair demurrage pricing, a floor that stays redeemable, and issuer-bound payouts.
  - Dec 10: v2 deployed and seeded on `onyx-1`. Then docs, screenshots, benchmark scripts, and the video cut.
- **No earlier code.** Nothing here comes from an earlier project of ours, and no template was used. The only code we did not write is the Gno standard library and packages already on chain (`chain/*`, `gno.land/p/nt/*`, `gno.land/p/moul/*`), which we import and do not copy.

## Architecture

```text
p/<addr>/banknote/v2       pure package: rules, integer math (Quote, MintCost, RequiredBacking), SVG banknote
        | imported by
r/<addr>/mintmark/v2       vaults (cur.Sub per series), RealmIssue coins, Mint / CoFundMint / Redeem,
        ^                  RedeemWithBanker, AddMerchant(payout), SweepCommons, gnoweb pages, :api/state JSON
        | cross call with a per-transaction OriginSend banker
r/<addr>/mintmark_kiosk/v2 Buy(itemID): takes notes sent with the call, gets the shop paid, writes a receipt
        ^
        | ABCI vm/qrender (no backend)
web/                       static companion page (Vercel), Adena for Mint and Buy
```

All amounts are integers. Before expiry, *holder gets + already decayed = face value*, to the ugnot. A property test redeems notes in random orders and checks the vault always covers what is owed.

## Run it yourself

Verify the live `onyx-1` deployment in 10 seconds with only `python3` and `curl` (no wallet or `gno` install needed):

```bash
make verify
```

Run the full test suite, benchmark, and local `gnodev` end-to-end verification (requires Go and Gno `v1.8.1`: `gno`, `gnokey`, `gnodev`, with `GNOROOT` pointing at a `gnolang/gno` `v1.8.1` checkout):

```bash
make test                                   # gno lint + 57 tests
make bench                                  # live onyx-1 gas + 57 tests -> bench/results.json
make e2e                                    # deploys v2 on local gnodev, tests all modes and guards
python3 -m http.server 8080 --directory web # then open http://localhost:8080/?network=local
```

Step-by-step `gnokey` commands: [docs/TRY-IT.md](docs/TRY-IT.md).

## Screenshots (v2 on onyx-1, Dec 10)

| Companion page | Realm on gnoweb |
| --- | --- |
| ![Companion page reading mintmark/v2 on onyx-1](docs/screenshots/companion-spa-v2-onyx.png) | ![gnoweb home of mintmark/v2](docs/screenshots/gnoweb-v2-home-onyx.png) |
| **Kiosk on gnoweb** | **Demurrage series after expiry, at its floor** |
| ![gnoweb kiosk with receipts](docs/screenshots/gnoweb-v2-kiosk-onyx.png) | ![flash series at the 60% floor](docs/screenshots/gnoweb-v2-flash-onyx.png) |

`companion-spa-v2-local.png` and `gnoweb-v2-freigeld-local.png` are the same pages on local `gnodev`.

## Known limits

- **Wallet support for note denoms.** Minting sends plain `ugnot` and is verified end to end with a real Chrome Adena browser wallet on `onyx-1` across all three series modes (`Mint` on `freigeld` and `grant`, `CoFundMint` on `brew`; blocks `1760402`, `1760407`, `1760410` above). Paying at the kiosk sends a realm-issued denom (`/gno.land/r/<addr>/mintmark/v2:brew`); Adena's `DoContract` passes the `send` field through as a string, but a real Adena kiosk `Buy` TX has not been signed on chain yet. Kiosk 1-Tx `Buy` checkout is verified live on `onyx-1` via `gnokey` (`3` receipts, `1,250,000 ugnot` settled).
- **Test activity so far comes from the team's own wallets.** There are no outside users yet.
- **Testnet only.** Nothing here has been audited.

## License

[MIT](LICENSE)
