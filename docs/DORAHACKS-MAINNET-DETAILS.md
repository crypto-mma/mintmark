<!--
For BUIDL 54000 (https://dorahacks.io/buidl/54000). Paste everything below this comment into Details.
The first two lines are the pitch and the mainnet link. If the live page already has its own
two mainnet lines on top, keep those and paste from "Try it" down.
Logo: docs/assets/mintmark-logo-square.png (1024x1024). Tagline: the first line below.
Demo video field: https://youtu.be/4r9Rd4ag7Tk (use only this one).
-->

Prepaid community vouchers on Gno.land: fully backed by GNOT, spent in one transaction, paid out only to the address the issuer chose.

**Live on Gno.land mainnet (`gnoland-1`) since Dec 22, 2026:** https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2

## Try it

- **No wallet needed:** https://mintmark-app-seven.vercel.app
- **Kiosk on mainnet:** https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2
- **Code:** https://github.com/crypto-mma/mintmark
- **Demo video (1:47):** https://youtu.be/4r9Rd4ag7Tk (recorded during the hackathon, before the mainnet launch; the first 2.9 seconds are a labelled AI-generated illustration)

## The problem

Meal vouchers at an event, a guild's drink tab, a sponsor matching a local stipend: someone prepays, people spend, a shop gets paid. On chain this usually means a token contract, an approval, a second transaction, and a shop that trusts the issuer to pay out later.

## What MintMark does

- **The money is already there.** Each voucher series keeps its GNOT in its own on-chain account, shown next to what holders are owed.
- **Paying takes one transaction.** The buyer sends vouchers with the purchase. They are burned and the shop is paid in GNOT.
- **The issuer decides who gets paid.** The payout address is fixed when the issuer accepts a shop. Shop software cannot change it.

## Three kinds of vouchers

1. **Expiring** (`grant`): full value until an expiry block. After that the issuer can take back what was not spent.
2. **Losing value over time** (`freigeld`): drops steadily to a 60% floor and keeps that floor forever. The lost part goes to a shared address.
3. **Co-funded** (`brew`): a sponsor pays half. These can only be spent at shops the issuer accepted.

## Proof on mainnet

- [One-transaction purchase](https://gnoscan.io/transactions/details?txhash=szf4hm2SrEZaIn2urz27Vg6ln0NoUl1ggO1M7ssOvP4%3D&chainId=gnoland-1): 10 `brew` burned, 10,000 ugnot paid from the `brew` vault to the shop, block 2453718.
- [Sponsor-matched mint](https://gnoscan.io/transactions/details?txhash=t3fu3reeGTab5uUwLVY%2FRffe0xifuojkOxWEImOiLMs%3D&chainId=gnoland-1): 10,000 ugnot paid by the user, 10,000 by the sponsor, 20 `brew` issued, block 2453716.
- The code on chain matches the public repo. `make verify` compares all 13 source files and rechecks every transaction in about 10 seconds.
- 68 tests pass, including 13 security tests on the voucher realm.

## Use it in your realm

```go
import mintmark "gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2"

ob := banker.NewBanker(banker.BankerTypeOriginSend, cur)
paid := mintmark.RedeemWithBanker(cross(cur), ob, "brew", 10)
```

Anyone can create a voucher series and accept their own realm. Guide with a tested example: https://github.com/crypto-mma/mintmark/blob/main/docs/INTEGRATE.md

## Honest limits

- As of Dec 24, 2026, all mainnet transactions come from our own wallet. The site shows outside use separately: https://mintmark-app-seven.vercel.app/metrics
- The mainnet purchase was signed with `gnokey`. We have not completed one with the Adena browser wallet on mainnet yet.
- The code is not audited.

## What's next

An open market where anyone can open a shop that takes these vouchers. The code and tests are in the repo and it is not on mainnet yet. After that, a real voucher round with a Gno community event.
