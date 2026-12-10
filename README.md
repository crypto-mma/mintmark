# MintMark

Prepaid community vouchers on Gno.land. An issuer locks GNOT in a vault and gets a series of notes (`brew`, `grant`, `freigeld`, ...). People spend the notes at a shop and the shop is paid in GNOT from that vault, in one transaction. Every note is a real coin in the chain's bank module, not a balance inside a contract map.

**Try it:** https://mintmark-app-seven.vercel.app (static page, reads the chain directly; connect Adena to mint and pay)
**Code:** https://github.com/f-lab-jd/mintmark

## For judges: three links, two minutes

1. **The realm itself, rendered by gnoweb:** https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2 — each series shows its banknote, its vault balance and whether the vault covers every note.
2. **The shop:** https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2 — menu items priced in notes and the receipts of past purchases.
3. **The companion page:** https://mintmark-app-seven.vercel.app — a three-step walkthrough (get notes → pay at the kiosk → see the receipt), plus a slider that shows what a decaying note is worth at any future block.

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

### Built during the hackathon

Everything in this repo was written during the Gnome Tavern Hackathon (Nov 23 – Dec 18, 2026 KST). The first commit is from Dec 7, 2026; the full history is in `git log`.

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

Step-by-step `gnokey` commands: [docs/TRY-IT.md](docs/TRY-IT.md). Screenshots: `docs/screenshots/` (`companion-spa-v2-local.png` and `gnoweb-v2-freigeld-local.png` are v2 on local gnodev; the others are v1 on onyx-1).

## Known limits

- **Wallet support for note denoms.** Minting sends plain `ugnot` and works in Adena. Paying at the kiosk sends a realm-issued denom (`/gno.land/r/<addr>/mintmark:brew`). Adena's `DoContract` passes the `send` field through as a string, but this has not yet been confirmed end to end with a real wallet; the gnokey command always works.
- **Test activity so far comes from the team's own wallets.** There are no outside users yet.
- **Testnet only.** Nothing here has been audited.

## License

[MIT](LICENSE)
