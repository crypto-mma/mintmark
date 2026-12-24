# Open market (`mintmark_market/v1`)

Status: code, 9 unit tests and a local end-to-end run are done. **Not deployed to mainnet.**

Anyone can open a shop and sell items priced in MintMark vouchers. It works with the `mintmark/v2` already on mainnet and needs no change there. The current kiosk has one owner and one menu.

## How a shop gets paid

1. A shop owner calls `OpenShop("bakery", "Corner Bakery", payout)`. The market gives the shop its own address, `cur.Sub("shop/bakery")`.
2. The issuer of a series accepts that shop with the existing call: `mintmark.AddMerchant("brew", ShopAddress("bakery"), ShopPayout("bakery"))`.
3. A buyer calls `Buy("bakery", "loaf")` with the exact vouchers attached.
4. The market passes the vouchers to the shop's address and redeems them as that shop. `mintmark/v2` burns them and pays the shop's payout address directly.

Opening a shop needs no permission. Accepting a series does, because the issuer's sponsor may be paying for part of it. The market never holds GNOT, and `RemoveMerchant` cuts off one shop without touching the others.

## Why each shop has its own address

A simpler version would register the whole market once and forward the money to shops. We rejected it for two reasons:

- Anyone could open a shop, buy half-price `brew` and cash it out at their own counter. One approval would expose the whole sponsor pool.
- The market would hold other people's money between receiving and forwarding it.

## Functions

| Function | Notes |
| --- | --- |
| `OpenShop(shopID, name, payout) address` | Returns the shop address. The payout is permanent. IDs are 3 to 32 characters: `a-z`, `0-9` and inner hyphens |
| `AddItem(shopID, itemID, name, description, symbol, priceUnits)` | Shop owner only, up to 50 items |
| `SetItemActive(shopID, itemID, active)` | Shop owner only |
| `Buy(shopID, itemID) int64` | Direct wallet call with the exact price attached. Returns the ugnot paid |
| `HasUsed(addr) bool` | Whether an address has bought anything here |
| `Purchases(addr) int64` | Purchases across all shops |
| `ShopPurchases(shopID, addr) int64` | Purchases at one shop |
| `UniqueBuyers() int` | Number of addresses that have bought |
| `ShopAddress(shopID)`, `ShopPayout(shopID)`, `Accepts(shopID, symbol)` | What an issuer needs before and after accepting a shop |

Another realm can call `HasUsed(addr)` to give something to real voucher users. Pages: the home page, `shop/<id>`, `user/<address>` and `api/state`. The last 30 receipts are kept. Counters are kept forever.

## Usage counts

A purchase by the shop's owner or payout address still settles but does not count as usage. This catches the simple case only: someone with a second wallet can still raise the numbers, so do not treat `UniqueBuyers` as a count of people.

## What it does not solve

- An accepted shop owner can buy sponsored notes from another wallet and spend them at their own shop. The same is true of the kiosk today. Issuers should accept shops they trust.
- There is no refund, delivery tracking or dispute process.
- Items cannot be repriced. Turn one off and add another.

## Local results

`make e2e` on Dec 24, 2026: a purchase at an unaccepted shop was refused. After `AddMerchant`, the same purchase paid exactly 100,000 ugnot to the bakery's payout address and left the shop address with no GNOT. It used 18,638,513 gas, against 16,405,540 for the mainnet kiosk purchase.

## Before a mainnet deploy

1. Owner approval to spend GNOT on the deployment and its storage deposit.
2. `gno lint` and `make e2e` on the release commit.
3. Deploy `mintmark_market/v1`, wait until the package is active, then open one shop and have the issuer accept it.
4. Add the package to `scripts/verify_mainnet_live.sh` and the README's deployed-code table.
