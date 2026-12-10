# DoraHacks BUIDL Submission Draft: MintMark

Paste-ready text for the BUIDL form. The only open field is the demo video link.

## Title
MintMark

## Tagline
Prepaid community vouchers on Gno.land: fully backed by GNOT, spent in one transaction, paid out only to the address the issuer chose.

## Category
Payments / Public goods

## Links
- Try it (companion page): https://mintmark-app-seven.vercel.app
- GitHub: https://github.com/f-lab-jd/mintmark
- Realm on onyx-1 (gnoweb): https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2
- Kiosk on onyx-1: https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2
- Live JSON state: https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:api/state
- Demo video: `<YouTube link>`

## Description

### The problem
Meal vouchers at an event, a guild's drink tab, a sponsor matching a local stipend: someone prepays, people spend, a shop gets paid. On-chain this usually means a token contract plus `approve` and `transferFrom`, all campaigns sharing one treasury, and a shop trusting the issuer to pay out.

### What MintMark does
- **Each series is a real coin.** Notes are issued with `BankerTypeRealmIssue` as `/gno.land/r/<addr>/mintmark:<symbol>`, so they show up in `bank/balances` and move with a plain send.
- **Each series has its own vault.** GNOT backing sits in `cur.Sub("s/"+symbol)`. Every gnoweb page shows the vault next to what holders are owed right now.
- **Pay in one transaction.** The buyer sends notes with `mintmark_kiosk.Buy`. The kiosk passes a per-transaction `OriginSend` banker to MintMark, which burns the notes and pays the shop in GNOT. No approve step.
- **The issuer decides who gets paid (v2).** `AddMerchant(symbol, kiosk, payoutAddr)` binds a shop's payout address; a kiosk cannot redirect it.

### Three kinds of notes
1. **Expiring** (`grant`): full value until an expiry block; afterwards the issuer can take back what was not spent.
2. **Demurrage** (`freigeld`): loses value linearly to a floor, then holds the floor forever. The lost part goes to a commons address fixed at creation. Minting costs the current value, rounded up, with change refunded.
3. **Co-funded** (`brew`): a sponsor pays part of each note; these notes can only be spent at allowlisted shops, so nobody can mint cheap and cash out. The issuer can withdraw sponsor GNOT that has not matched any mint yet.

### What we verified
- 57 `gno test` functions pass, `gno lint` clean. They include a property test that redeems in random orders and checks the vault always covers what is owed.
- A local `gnodev` script deploys v2, runs every flow and checks the money moved as promised (shop payout, refund on a late mint, floor after expiry, refused reclaim, gnoweb pages).
- v1 has been live on onyx-1 since Dec 9 with all three modes seeded; transaction hashes are in `docs/MEASUREMENTS.md`.

### Honest limits
- onyx-1 runs v1. v2 fixes v1's demurrage pricing and payout-binding problems and is in the repo and tested locally, but is not yet deployed on onyx-1.
- Paying with Adena sends a realm-issued denom; this has not yet been confirmed end to end with a real wallet. The gnokey command always works.
- All activity so far comes from the team's own wallets.

### What's next
Deploy v2, run a real voucher round with a Gno community event, and add a shop-side page that shows today's takings.
