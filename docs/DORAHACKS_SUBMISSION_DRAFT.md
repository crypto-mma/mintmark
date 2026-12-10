# DoraHacks BUIDL submission draft: MintMark

Paste-ready text for the BUIDL form. Demo video is live at https://youtu.be/pWtjB4459ME (1:45 1080p YouTube demo with English narration, calm BGM, and captions; caption text in `mintmark-final-v3-1080p.en.srt`, 16 cues).

## Title
MintMark

## Tagline
Prepaid community vouchers on Gno.land: fully backed by GNOT, spent in one transaction, paid out only to the address the issuer chose.

## Category
Payments / Public goods

## Links
- Try it (companion page, no login or wallet needed): https://mintmark-app-seven.vercel.app
- GitHub: https://github.com/crypto-mma/mintmark
- Realm on onyx-1 (gnoweb): https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2
- Kiosk on onyx-1: https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2
- Live JSON state: https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:api/state
- Demo video: https://youtu.be/pWtjB4459ME (1:45 1080p YouTube demo with English narration, calm BGM, and captions; the opening 2.9 s is a labelled AI-generated illustration (Veo 3.1), and the live onyx-1 kiosk appears at 0:03.)
- Thumbnail / cover image: `thumbnail-1920x1080.png` (16:9, live `brew` banknote from the companion page; 720p copy: `thumbnail-1280x720.png`)

### Key v2 transactions on GnoScan (`onyx-1`)
> Expand the Events tab on GnoScan to see note amounts and burn events, because GnoScan's Send field omits note amounts. `g17s7jujl8a5a6zlvhyyl6que3s5pja5rw03n4pj` is the `mintmark/v2` realm address where redeemed notes return to be burned via `RemoveCoin`.

- Kiosk 1-Tx `Buy("mead")` (block `1745624`, 500 `brew` to 500,000 ugnot to issuer-bound payout `g1az8...kldd`): https://gnoscan.io/transactions/details?txhash=GCW4JvbQX0Wv7%2FG0AYb59hhQzX0AoECGiA0bpk8vLkI%3D&chainId=onyx-1
- Late demurrage `Mint("flash", 100)` (block `1745637`, 78,000 ugnot backing + 22,000 ugnot refunded + 100,000 ugnot decay swept to commons): https://gnoscan.io/transactions/details?txhash=TfKb021ffLCQLAA2ApdPKu84fCfDvjv%2BwEP2dle0780%3D&chainId=onyx-1
- Post-expiry `Redeem("flash")` at 60% floor (block `1745648`, 60,000 ugnot to holder + 64,000 ugnot decay swept to commons): https://gnoscan.io/transactions/details?txhash=DKjLMfRQjGGmHJ57ocS66ZKYgQpo45zndqn7gq5fF7U%3D&chainId=onyx-1

## Description

### The problem
Meal vouchers at an event, a guild's drink tab, a sponsor matching a local stipend: someone prepays, people spend, a shop gets paid. On chain this usually means a token contract plus `approve` and `transferFrom`, all campaigns sharing one treasury, and a shop trusting the issuer to pay out.

### What MintMark does
- **Each series is a real coin.** Notes are issued with `BankerTypeRealmIssue` as `/gno.land/r/<addr>/mintmark/v2:<symbol>`, so they appear in `bank/balances` and move with a plain send.
- **Each series has its own vault.** GNOT backing sits in `cur.Sub("s/"+symbol)`. Every gnoweb page shows the vault next to what holders are owed right now.
- **Pay in one transaction.** The buyer sends notes with `mintmark_kiosk.Buy`. The kiosk passes a per-transaction `OriginSend` banker to MintMark, which burns the notes and pays the shop in GNOT. No approve step (1 TX vs 2 TX on ERC-20/GRC-20).
- **The issuer decides who gets paid (v2).** `AddMerchant(symbol, kiosk, payoutAddr)` binds a shop's payout address; a kiosk cannot redirect it.

### Three kinds of notes
1. **Expiring** (`grant`): full value until an expiry block; afterwards the issuer can take back what was not spent.
2. **Demurrage** (`freigeld`, `flash`): loses value linearly to a floor, then holds the floor forever. The lost part goes to a commons address fixed at creation. Minting costs the current value, rounded up, with change refunded.
3. **Co-funded** (`brew`): a sponsor pays part of each note; these notes can only be spent at allowlisted shops, so nobody can mint cheap and cash out. The issuer can withdraw sponsor GNOT that has not matched any mint yet.

### What we verified
- 57 `gno test` functions pass, `gno lint` clean. They include a property test that redeems in random orders and checks the vault always covers what is owed, plus 13 security tests.
- `make verify` checks all 3 live v2 packages, 7 `onyx-1` deploy/lifecycle TXs, vault solvency, kiosk receipts, and HTTP 200 URLs in 10 seconds with no wallet required. `make bench` reproduces `bench/results.json` (`n=3` live kiosk buys, mean `16,773,046.7` gas, `0` failures, `57/57` tests).
- A local `gnodev` script (`make e2e`) deploys v2, runs every flow and checks the money moved as promised (shop payout, refund on a late mint, floor after expiry, refused reclaim, merchant-only rejection, gnoweb HTTP 200).
- **v2 has been live on onyx-1 since block `1745579` (Dec 10, 2026)** under `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2`, seeded with all three modes (`grant`, `freigeld`, `brew`) plus the `flash` demurrage lifecycle proof (late mint with 22,000 ugnot change refund at block `1745637`, refused `ReclaimExpired`, and post-expiry 60% floor redeem at block `1745648`). Full transaction hashes and GnoScan links are in `docs/MEASUREMENTS.md` §3b and the README's "How Gno.land is used" table.

### Honest limits
- v2 runs on `onyx-1`; v1 stays on chain as history.
- Paying with Adena sends a realm-issued denom (`/gno.land/r/<addr>/mintmark/v2:brew`); neither `Mint` nor `Buy` has been confirmed end to end with a real Adena wallet yet. The `gnokey` commands are verified live on `onyx-1`.
- All activity so far comes from the team's own wallets. Testnet only; not audited.

### What's next
Run a real voucher round with a Gno community event, confirm end-to-end Adena note-denom checkout, and add a shop-side page that shows today's takings.
