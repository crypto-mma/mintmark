# MintMark

Prepaid community vouchers on Gno.land. An issuer locks GNOT in a vault and gets a series of notes (`brew`, `grant`, `freigeld`, ...). People spend the notes at a shop and the shop is paid in GNOT from that vault, in one transaction. Every note is a real coin in the chain's bank module, not a balance inside a contract map.

**Try it:** https://mintmark-app-seven.vercel.app (static page, reads the chain directly; connect Adena to mint and pay)
**Code:** https://github.com/f-lab-jd/mintmark

## For judges: three links, two minutes

1. **The realm itself, rendered by gnoweb:** https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2 — each series shows its banknote, its vault balance and whether the vault covers every note.
2. **The shop:** https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2 — menu items priced in notes and the receipts of past purchases.
3. **The companion page:** https://mintmark-app-seven.vercel.app — a three-step walkthrough (get notes → pay at the kiosk → see the receipt), plus a slider that shows what a decaying note is worth at any future block.

## How Gno.land is used

v2 runs on onyx-1 under `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2`. Every link below opens the transaction on GnoScan. Expand the Events tab on GnoScan to see note amounts and burn events — GnoScan's Send field omits note amounts, and `g17s7jujl8a5a6zlvhyyl6que3s5pja5rw03n4pj` is the `mintmark/v2` realm address where redeemed notes return to be burned via `RemoveCoin`.

| Deploy | Block | TX |
| --- | ---: | --- |
| `p/.../banknote/v2` | 1745579 | [QzRQxGIvXP…](https://gnoscan.io/transactions/details?txhash=QzRQxGIvXP9seKDBM%2BIRrBguABWaIAf2oSm7ijlRtq8%3D&chainId=onyx-1) |
| `r/.../mintmark/v2` | 1745581 | [E636F3Y9Jw…](https://gnoscan.io/transactions/details?txhash=E636F3Y9JwxvcDBUkRvKdOPaCXezwsGPMhJI7JHacA0%3D&chainId=onyx-1) |
| `r/.../mintmark_kiosk/v2` | 1745582 | [AfuRGR7F55…](https://gnoscan.io/transactions/details?txhash=AfuRGR7F55CjZGabNaFdiSq85BnSime%2FjZReudWBRgg%3D&chainId=onyx-1) |

| Seed step (full list in [MEASUREMENTS §3b](docs/MEASUREMENTS.md#3b-v2-on-onyx-1)) | Block | TX |
| --- | ---: | --- |
| Co-funded mint: patron pays 500,000 ugnot, sponsor pool adds 500,000, 1,000 `brew` notes land in the bank | 1745622 | [19vMcpUfWd…](https://gnoscan.io/transactions/details?txhash=19vMcpUfWdCNV7zeMeHGryFva5h2wSsHt09SJ2cqU9U%3D&chainId=onyx-1) |
| Kiosk `Buy("mead")`: 500 `brew` burned, 500,000 ugnot paid to the issuer-bound shop address, one TX | 1745624 | [GCW4JvbQX0…](https://gnoscan.io/transactions/details?txhash=GCW4JvbQX0Wv7%2FG0AYb59hhQzX0AoECGiA0bpk8vLkI%3D&chainId=onyx-1) |
| Late demurrage mint: pays today's value, 22,000 ugnot change refunded, decay sent to the commons | 1745637 | [TfKb021ffL…](https://gnoscan.io/transactions/details?txhash=TfKb021ffLCQLAA2ApdPKu84fCfDvjv%2BwEP2dle0780%3D&chainId=onyx-1) |
| Redeem after expiry still pays the 60% floor | 1745648 | [DKjLMfRQjG…](https://gnoscan.io/transactions/details?txhash=DKjLMfRQjGGmHJ57ocS66ZKYgQpo45zndqn7gq5fF7U%3D&chainId=onyx-1) |

The Gno features doing the work, with the exact lines:

- **Realm-issued coins** (`BankerTypeRealmIssue`): notes are minted and burned as bank coins, so they show up in `bank/balances` and move with a plain send. [`coins.gno#L83-L94`](https://github.com/f-lab-jd/mintmark/blob/911321f/r/mintmark/coins.gno#L83-L94)
- **One vault per series** (`cur.Sub`): each series' GNOT sits in its own sub-account. [`coins.gno#L14`](https://github.com/f-lab-jd/mintmark/blob/911321f/r/mintmark/coins.gno#L14), paid out with a `BankerTypeRealmSend` banker scoped to that sub-account at [`coins.gno#L103-L104`](https://github.com/f-lab-jd/mintmark/blob/911321f/r/mintmark/coins.gno#L103-L104)
- **Per-transaction banker** (`BankerTypeOriginSend`): the kiosk hands MintMark a banker that can only move the notes the buyer attached, then MintMark burns them and pays the shop. [`kiosk.gno#L156-L159`](https://github.com/f-lab-jd/mintmark/blob/911321f/r/mintmark_kiosk/kiosk.gno#L156-L159)
- **Attached coins** (`unsafe.OriginSend`): every payable call checks exactly what was sent. [`coins.gno#L38-L61`](https://github.com/f-lab-jd/mintmark/blob/911321f/r/mintmark/coins.gno#L38-L61)
- **On-chain UI** (`Render`): gnoweb pages and the `:api/state` JSON come from the realm itself; the companion page reads them through ABCI `vm/qrender`. [`render.gno#L26-L31`](https://github.com/f-lab-jd/mintmark/blob/911321f/r/mintmark/render.gno#L26-L31)

## What problem it solves

Hackathon meal vouchers, guild perks, local "spend it here" stipends and matched civic vouchers all have the same shape: someone prepays, people spend, shops get paid. On most chains this becomes a token contract plus `approve` + `transferFrom`, and the shop has to trust that the issuer will actually pay out. MintMark makes three guarantees instead:

- **Fully backed.** Each series holds its GNOT in its own sub-account (`cur.Sub("s/"+symbol)`). Any page shows the vault balance next to what holders could redeem right now. (Expiring notes are stipends: after expiry they are worth nothing and the issuer takes back the unspent backing.)
- **One transaction to pay.** The buyer sends notes with the `Buy` call. The kiosk hands MintMark a per-transaction banker; MintMark burns the notes and pays the shop in GNOT. No approve step.
- **The issuer picks who gets paid, not the shop software (v2).** `AddMerchant(symbol, kioskRealm, payoutAddr)` binds a shop's payout address, so a kiosk realm cannot redirect money elsewhere. In v1 (still on onyx-1 as history) the kiosk chose the payout address.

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
| Decay sat in the vault until expiry. | Anything above what holders are owed is swept to the commons after each mint/redeem, or by anyone via `SweepCommons`. |
| A co-funded series with no expiry locked its sponsor pool forever. | The issuer can withdraw the *unused* pool with `WithdrawMatchPool`; GNOT backing existing notes stays put. |

### Deployment status (honest)

| | Code | Where it runs | Deployer namespace |
| --- | --- | --- | --- |
| **v1** | commits up to `8af82a3` (Dec 9) | **live on onyx-1** at `.../mintmark`, `.../mintmark_kiosk`, `p/.../banknote`, seeded with all three modes (TX hashes in [docs/MEASUREMENTS.md](docs/MEASUREMENTS.md)) | `g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7` |
| **v2** | from `84a57e3` (Dec 9) to `main` | **live on onyx-1** since block 1745579 (Dec 10) at `.../mintmark/v2`, `.../mintmark_kiosk/v2`, `p/.../banknote/v2`, seeded with all three modes plus the demurrage lifecycle proof (TX hashes in [docs/MEASUREMENTS.md](docs/MEASUREMENTS.md#3b-v2-on-onyx-1)); 57 tests and a local `gnodev` end-to-end run pass | `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2` |

- v2 gets a new deployer because the v1 deployer key can no longer sign. v1 stays on chain unchanged as history.
- `scripts/deploy_onyx.sh` rewrites the namespace in the source to the deploying key's address, then deploys; `scripts/seed_onyx.sh` seeds every mode. Runbook, measured cost and post-deploy checklist: [docs/DEPLOY_V2.md](docs/DEPLOY_V2.md).
- The companion page defaults to the v2 namespace, tries `/v2` first and falls back to v1, so it works with either.
- onyx-1 parks new packages as inert until a package approver enables them (about a minute here), so `deploy_v2_newkey.sh` deploys first and `SEED_ONLY=1` seeds once the packages are live.

## Development history

- **Dates.** The Gnome Tavern Hackathon runs Nov 23 – Dec 18, 2026 (KST). Every commit in this repo is from Dec 7, 2026 or later. The first commit is an empty one on Dec 7 at 17:28 KST; `git log` has the full list.
- **Why the first code commit is large.** `ce9b6da` (Dec 7, 17:55 KST) adds about 5,800 lines at once: the three Gno packages, 44 tests, the companion page, the deploy and seed scripts, and the first docs. The idea was chosen on Dec 7, and the code was written that day in a local working copy with AI coding assistants. It was reviewed and tested there, then pushed as one snapshot instead of many small commits. Everything after it is in small commits:
  - Dec 7: fixes from a pre-deploy security review, with regression tests.
  - Dec 9: v1 deployed on onyx-1. The v2 fixes followed: fair demurrage pricing, a floor that stays redeemable, and issuer-bound payouts.
  - Dec 10: v2 deployed and seeded on onyx-1. Then docs, screenshots and the video.
- **No earlier code.** Nothing here comes from an earlier project of ours, and no template was used. The only code we did not write is the Gno standard library and packages already on chain (`chain/*`, `gno.land/p/nt/*`, `gno.land/p/moul/*`), which we import and do not copy.

## Architecture

```text
p/<addr>/banknote/v2       pure package: rules, integer math (Quote, MintCost, RequiredBacking), SVG banknote
        │ imported by
r/<addr>/mintmark/v2       vaults (cur.Sub per series), RealmIssue coins, Mint / CoFundMint / Redeem,
        ▲                  RedeemWithBanker, AddMerchant(payout), SweepCommons, gnoweb pages, :api/state JSON
        │ cross call with a per-transaction OriginSend banker
r/<addr>/mintmark_kiosk/v2 Buy(itemID): takes notes sent with the call, gets the shop paid, writes a receipt
        ▲
        │ ABCI vm/qrender (no backend)
web/                       static companion page (Vercel), Adena for Mint and Buy
```

All amounts are integers. Before expiry, *holder gets + already decayed = face value*, to the ugnot. A property test redeems notes in random orders and checks the vault always covers what is owed.

## Run it yourself

Requires Go and Gno `v1.8.1` (`gno`, `gnokey`, `gnodev`).

```bash
gno lint ./p/banknote ./r/mintmark ./r/mintmark_kiosk
gno test -v ./p/banknote ./r/mintmark ./r/mintmark_kiosk      # 57 tests

# Local chain: deploys v2, seeds every mode, checks payouts, refunds,
# the floor after expiry, the refused reclaim, and that gnoweb pages return 200.
./scripts/verify_local_gnodev.sh            # KEEP_NODE=1 leaves gnodev running
python3 -m http.server 8080 --directory web # then open http://localhost:8080/?network=local
```

Step-by-step `gnokey` commands: [docs/TRY-IT.md](docs/TRY-IT.md).

## Screenshots (v2 on onyx-1, Dec 10)

| Companion page | Realm on gnoweb |
| --- | --- |
| ![Companion page reading mintmark/v2 on onyx-1](docs/screenshots/companion-spa-v2-onyx.png) | ![gnoweb home of mintmark/v2](docs/screenshots/gnoweb-v2-home-onyx.png) |
| **Kiosk on gnoweb** | **Demurrage series after expiry, at its floor** |
| ![gnoweb kiosk with receipts](docs/screenshots/gnoweb-v2-kiosk-onyx.png) | ![flash series at the 60% floor](docs/screenshots/gnoweb-v2-flash-onyx.png) |

`companion-spa-v2-local.png` and `gnoweb-v2-freigeld-local.png` are the same pages on local gnodev.

## Known limits

- **Wallet support for note denoms.** Minting sends plain `ugnot` and works in Adena. Paying at the kiosk sends a realm-issued denom (`/gno.land/r/<addr>/mintmark/v2:brew`). Adena's `DoContract` passes the `send` field through as a string, but this has not yet been confirmed end to end with a real wallet; the gnokey command always works.
- **Test activity so far comes from the team's own wallets.** There are no outside users yet.
- **Testnet only.** Nothing here has been audited.

## License

[MIT](LICENSE)
