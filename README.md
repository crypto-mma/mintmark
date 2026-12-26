<p align="center"><img src="docs/assets/mintmark-logo.svg" width="112" alt="MintMark logo: a round coin with an engraved M"></p>

# MintMark

Prepaid community vouchers on Gno.land: fully backed by GNOT, spent in one transaction, paid out only to the address the issuer chose.

**Try it, no wallet needed:** https://mintmark-app-seven.vercel.app · **Demo video (1:47):** https://youtu.be/4r9Rd4ag7Tk

**Live on Gno.land mainnet (`gnoland-1`):** [mintmark/v2](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2) · [mintmark_kiosk/v2](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2) · [banknote/v2](https://gno.land/p/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/banknote/v2)

**Community:** [Telegram](https://t.me/mintmark_gno) · [Discord](https://discord.gg/DbSBFwc9TU)

[Accept vouchers in your realm](#accept-vouchers-in-your-realm) · [Run it yourself](#run-it-yourself) · [Known limits](#known-limits)

## Evidence for each judging criterion

| Criterion | What to look at | Check it |
| --- | --- | --- |
| **Technical quality (40%)** | Vouchers are coins the chain itself tracks. Each series keeps its GNOT in its own on-chain account. A purchase burns the vouchers and pays the shop in the same transaction. 86 tests pass. | [Mainnet purchase](https://gnoscan.io/transactions/details?txhash=szf4hm2SrEZaIn2urz27Vg6ln0NoUl1ggO1M7ssOvP4%3D&chainId=gnoland-1), [guards with code lines](#guards), `make test` |
| **User appeal (20%)** | Pick a voucher, wait a few days, spend it, and see who gets paid. No wallet or sign-up. It reads the live mainnet vaults. | [Open the trial](https://mintmark-app-seven.vercel.app/#try) |
| **Creativity (20%)** | Three kinds of voucher: one expires, one slowly loses value to a shared pool, one is half paid by a sponsor. The issuer, not the shop's software, decides where the money goes. | [Three kinds of notes](#three-kinds-of-notes) |
| **Docs & demo (20%)** | A tested example another realm can copy, and one command that compares the code on chain with this repo. | [INTEGRATE.md](docs/INTEGRATE.md), `make verify` |

### Public code matches deployed code

`make verify` downloads every file of the three mainnet packages and compares it with this checkout: 13 of 13 `.gno` files are identical.

| Mainnet package | Source here | Deployed at block |
| --- | --- | --- |
| [`p/g1exf7.../banknote/v2`](https://gno.land/p/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/banknote/v2) | [`p/banknote`](p/banknote) | [2450907](https://gnoscan.io/transactions/details?txhash=sCaOBnHwmWiGKjI%2BBfmlSbyhkmnSPrW7B8A5QWakxrE%3D&chainId=gnoland-1) |
| [`r/g1exf7.../mintmark/v2`](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2) | [`r/mintmark`](r/mintmark) | [2450909](https://gnoscan.io/transactions/details?txhash=E7pThGUJjmu%2F3pFl3k7tTZXc8YeJNaubaXp03AI4OWE%3D&chainId=gnoland-1) |
| [`r/g1exf7.../mintmark_kiosk/v2`](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2) | [`r/mintmark_kiosk`](r/mintmark_kiosk) | [2450911](https://gnoscan.io/transactions/details?txhash=wp0%2Ff8aa9qnXAxS0Exs%2B%2FC%2FjS3OBxg4Ub7u0cr9fvGE%3D&chainId=gnoland-1) |

`r/mintmark_market`, `r/mintmark_keeper`, `r/mintmark_sponsor` and `examples/accept_vouchers` are in this repo with tests but are **not deployed**.

## Accept vouchers in your realm

One import, one call. MintMark burns the vouchers your user attached and pays your shop in GNOT:

```go
import mintmark "gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2"

// Inside your payable function, after checking what was attached:
ob := banker.NewBanker(banker.BankerTypeOriginSend, cur)
paid := mintmark.RedeemWithBanker(cross(cur), ob, "brew", 10)
```

Your realm can redeem a series once its issuer accepts it with `AddMerchant(symbol, yourRealm, payout)`. Anyone can create a series, so you can be your own issuer. The full realm with its test is in [`examples/accept_vouchers`](examples/accept_vouchers), and the steps are in [docs/INTEGRATE.md](docs/INTEGRATE.md).

## What problem it solves

Meal vouchers at an event, a guild's drink tab, a sponsor matching a local stipend: someone prepays, people spend, a shop gets paid. On most chains this becomes a token contract plus `approve` and `transferFrom`, and the shop has to trust the issuer to pay out later. MintMark changes three things:

- **The money is already there.** Each series holds its GNOT in its own account (`cur.Sub("s/"+symbol)`). Every page shows that balance next to what holders could redeem right now.
- **Paying takes one transaction.** The buyer attaches vouchers to `Buy`. MintMark burns them and pays the shop. There is no approve step.
- **The issuer picks who gets paid.** `AddMerchant(symbol, shopRealm, payout)` fixes the shop's payout address, so shop software cannot send the money elsewhere.

| | Approve + transferFrom | MintMark |
| --- | --- | --- |
| Transactions the buyer signs | 2 | 1 |
| Standing permission left behind | Possible, if the approval is larger than the price | None |
| Shop is paid in | The voucher token | GNOT, from the series' own vault |

The one mainnet purchase so far used 16,405,540 gas ([transaction](https://gnoscan.io/transactions/details?txhash=szf4hm2SrEZaIn2urz27Vg6ln0NoUl1ggO1M7ssOvP4%3D&chainId=gnoland-1)): 10 `brew` burned, 10,000 ugnot paid from the `brew` vault to the shop. How we compare: [bench/README.md](bench/README.md).

## Three kinds of notes

| Kind | How it behaves | Live example |
| --- | --- | --- |
| Expiring | Full value until an expiry block. After that the issuer can take back what was not spent. | [`grant`](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:s/grant) |
| Demurrage | Loses value steadily down to a floor, then keeps the floor forever. The lost part goes to a shared address fixed at creation, never to the issuer unless they named themselves. | [`freigeld`](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:s/freigeld) |
| Co-funded | A sponsor pays part of each voucher. It can only be spent at shops the issuer accepted, so nobody can mint cheap and cash out directly. | [`brew`](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:s/brew) |

All amounts are integers. A property test redeems notes in random orders and checks that the vault always covers what is owed.

## Guards

| Guard | What it stops | Code | Test |
| --- | --- | --- | --- |
| Shop-only redemption | Minting a sponsored `brew` for half price and cashing out at full price | [mintmark.gno#L488-L490](r/mintmark/mintmark.gno#L488-L490) | `TestSecurityMerchantOnlyBlocksDirectEOARedeem` |
| Issuer-fixed payout | A shop realm sending the money to another address | [#L113-L128](r/mintmark/mintmark.gno#L113-L128), [#L552-L557](r/mintmark/mintmark.gno#L552-L557) | `TestKioskPayoutIsBoundByIssuerNotKiosk` |
| Permanent floor | An issuer closing a demurrage series and taking the holders' floor | [#L622-L624](r/mintmark/mintmark.gno#L622-L624) | `TestDemurrageFloorStaysRedeemableAfterExpiry` |
| Fair late mint | Paying full price for a note that has already lost value; the change comes back in the same transaction | [#L389-L408](r/mintmark/mintmark.gno#L389-L408) | `TestDemurrageLateMinterPaysCurrentValueAndGetsChange` |
| Separate vaults | One series spending another series' GNOT | [coins.gno#L13-L15](r/mintmark/coins.gno#L13-L15), [#L97-L105](r/mintmark/coins.gno#L97-L105) | 13 tests in [security_test.gno](r/mintmark/security_test.gno) |

## How it uses Gno.land

```text
p/<addr>/banknote/v2         rules, integer math and the SVG banknote (pure package)
        | imported by
r/<addr>/mintmark/v2         one vault per series, real chain coins, mint / redeem, gnoweb pages, JSON state
        ^
        | cross call, with a banker that can only touch the coins sent in this transaction
r/<addr>/mintmark_kiosk/v2   Buy(itemID): takes vouchers, gets the shop paid, writes a receipt
        ^
        | read-only RPC queries, no backend
web/                         static page: no-wallet trial, live vaults, public usage, Adena for real transactions
```

- **Real coins.** Notes are issued with `BankerTypeRealmIssue`, so they show up in `bank/balances` and move with a plain send.
- **On-chain pages.** gnoweb pages and the [`:api/state` JSON](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:api/state) come from the realm itself.

## Run it yourself

```bash
make verify   # compare mainnet with this checkout, about 10 seconds; needs python3, no wallet
make test     # lint and run all 86 tests; needs gno v1.8.1
make e2e      # every flow on a local gnodev chain; needs gno, gnodev and gnokey
make bench    # rebuild bench/results.json from mainnet transactions and the test run

python3 -m http.server 8080 --directory web   # the web page, no build step
```

To make a real mainnet purchase with `gnokey` or Adena, follow [docs/TRY-IT.md](docs/TRY-IT.md). Every transaction hash is in [docs/MEASUREMENTS.md](docs/MEASUREMENTS.md).

| No-wallet trial | Vaults on gnoweb | Kiosk on gnoweb |
| --- | --- | --- |
| ![Web page with the no-wallet voucher trial](docs/screenshots/web-home-mainnet.png) | ![gnoweb page of the mainnet vaults](docs/screenshots/gnoweb-mintmark-mainnet.png) | ![gnoweb page of the mainnet kiosk](docs/screenshots/gnoweb-kiosk-mainnet.png) |

## Known limits

- **No outside users yet** (checked Dec 24, 2026). All 17 mainnet transactions came from the team wallet `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2`. The [usage section](https://mintmark-app-seven.vercel.app/metrics) counts outside wallets separately from ours.
- **Not audited.** An independent review of v1 found real problems, which v2 fixes (below), but that is not a professional audit.
- **Adena checkout is untested on mainnet.** The mainnet purchase was signed with `gnokey`. The page refuses to sign on any chain other than `gnoland-1`, which we tested with a simulated wallet.
- **First purchases lock a storage deposit.** The mainnet `Buy` locked 0.2945 GNOT on top of gas because it wrote a new receipt.
- **An accepted shop can abuse a sponsor.** A shop owner could buy sponsored notes and spend them at their own shop. Issuers should only accept shops they trust and can remove one with `RemoveMerchant`.
- **The sample series are small and temporary.** `freigeld` reaches its 60% floor and `grant` expires in January 2027. The `brew` sponsor pool holds 0.49 GNOT.
- **An issuer cannot hand a series to another address.** That needs a new version of the realm.

## What's next

[`r/mintmark_market`](r/mintmark_market) lets anyone open a shop that takes MintMark vouchers, using the `mintmark/v2` already on mainnet, and lets other realms look up whether an address has used it. It passes 9 tests and the local end-to-end run. It is not on mainnet yet. Design: [docs/MARKET-DESIGN.md](docs/MARKET-DESIGN.md).

[`r/mintmark_keeper`](r/mintmark_keeper) and [`r/mintmark_sponsor`](r/mintmark_sponsor) connect MintMark to [Lamplighter](https://github.com/sontrh/lamplighter), an on-chain job scheduler: one sweeps a demurrage series to its commons, the other pays for jobs with vouchers. They pass 17 tests and the local end-to-end run, and are not on mainnet yet. Details: [docs/LAMPLIGHTER-INTEGRATION.md](docs/LAMPLIGHTER-INTEGRATION.md).

## What changed in v2

| v1 problem | v2 behaviour |
| --- | --- |
| A demurrage note minted late cost full price but was already worth less. | Minting costs the current value, rounded up. Extra GNOT is refunded in the same transaction. |
| A demurrage series could be closed after expiry and holders lost the floor. | It never closes. `ReclaimExpired` is refused. |
| The kiosk chose who got paid. | The issuer fixes the payout address in `AddMerchant`. |
| Lost value sat in the vault until expiry. | It goes to the shared address after each mint or redeem, or when anyone calls `SweepCommons`. |
| A co-funded series with no expiry locked its sponsor money forever. | The issuer can withdraw the unused part with `WithdrawMatchPool`. Backing for existing notes stays. |

## Development history

- **Built during the hackathon** (Nov 23 to Dec 18, 2026). The first commit is an empty one on Dec 7 at 17:28 KST.
- **One large first code commit.** `ce9b6da` (Dec 7, 17:55 KST) adds 5,777 lines in 30 files. The code was written that day with AI coding assistants, tested locally and pushed as one snapshot. Security fixes followed the same day, and v2 on Dec 9 and 10.
- **Mainnet on Dec 22, 2026.** Earlier testnet deployments, their transactions and the hackathon README are kept in [docs/history/testnet](docs/history/testnet).
- **No earlier project code.** The only code we did not write is the Gno standard library and packages already on chain (`chain/*`, `gno.land/p/nt/*`, `gno.land/p/moul/*`), which we import and do not copy.

## Community

Follow mainnet updates, share a community voucher series, or ask realm integration questions:

- **Telegram:** https://t.me/mintmark_gno
- **Discord:** https://discord.gg/DbSBFwc9TU

## License

[MIT](LICENSE)
