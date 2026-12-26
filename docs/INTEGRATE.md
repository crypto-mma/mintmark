# Accept MintMark vouchers in your realm

Prepaid community vouchers on Gno.land: fully backed by GNOT, spent in one transaction, paid out only to the address the issuer chose.

Your realm takes vouchers, calls MintMark once, and your payout address receives GNOT in the same transaction. You do not hold a balance or ask for an approval. Everything below uses `mintmark/v2` as it runs on Gno.land mainnet (`gnoland-1`).

## 1. Copy the realm

This is [`examples/accept_vouchers/accept.gno`](../examples/accept_vouchers/accept.gno). Change `pkgPath`, `symbol` and `price`, and put your own logic after the redeem call.

```go
// Package accept_vouchers is the smallest shop that takes MintMark vouchers.
// Copy it, change the symbol and price, and deploy it under your own path.
package accept_vouchers

import (
	"chain"
	"chain/banker"
	"chain/runtime/unsafe"

	mintmark "gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2"
)

const (
	pkgPath = "gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/accept_vouchers/v1" // your realm path
	symbol  = "brew"
	price   = int64(10)
)

// ShopAddress is the address the issuer passes to mintmark.AddMerchant.
func ShopAddress() address {
	return chain.PackageAddress(pkgPath)
}

// Checkout takes the vouchers attached to the call, burns them, and returns the
// ugnot MintMark paid to the address the issuer bound to this realm.
func Checkout(cur realm) int64 {
	if !cur.Previous().IsUserCall() {
		panic("call Checkout directly from a wallet")
	}
	sent := unsafe.OriginSend()
	if len(sent) != 1 || sent[0].Denom != mintmark.SeriesDenom(symbol) || sent[0].Amount != price {
		panic("attach exactly the price in vouchers")
	}
	return mintmark.RedeemWithBanker(cross(cur), banker.NewBanker(banker.BankerTypeOriginSend, cur), symbol, price)
}
```

In `gnomod.toml`, use your own address:

```toml
module = "gno.land/r/<your-address>/<your-realm>"
gno = "0.9"
```

**Keep the attached-coin check.** `RedeemWithBanker` burns the number of units you pass, so your realm must confirm that the user attached exactly that amount of that series.

## 2. Test it

From a clone of this repo, with `gno` v1.8.1:

```bash
gno test -v ./examples/accept_vouchers
```

The [test](../examples/accept_vouchers/accept_test.gno) creates a series, shows that checkout is refused before the issuer accepts the realm, refuses a wrong amount, and then checks that exactly 10,000 ugnot reaches the payout address.

## 3. Get accepted by an issuer

A realm can redeem a series only after its issuer calls `AddMerchant`. The issuer also sets your payout address there, and your realm cannot change it.

**Use your own series.** Anyone can create one. This makes an expiring voucher worth 1,000 ugnot each, valid for 500,000 blocks (about 22 days at 3.9 seconds per block):

```bash
export MINTMARK="gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2"
export REMOTE="https://rpc.gno.land:443"

gnokey maketx call -pkgpath "$MINTMARK" -func CreateSeries \
  -args "mysymbol" -args "My voucher" -args "1" -args "1000" -args "500000" \
  -args "0" -args "0" -args "10000" -args "false" -args "" \
  -gas-fee 50000ugnot -gas-wanted 25000000 -max-deposit 1500000ugnot \
  -broadcast -chainid gnoland-1 -remote "$REMOTE" <your-key>
```

Look up your realm's address, which is not your wallet address:

```bash
gnokey query -remote "$REMOTE" -data 'gno.land/r/<your-address>/<your-realm>.ShopAddress()' vm/qeval
```

Then accept it, using that value as `<realm-address>`:

```bash
gnokey maketx call -pkgpath "$MINTMARK" -func AddMerchant \
  -args "mysymbol" -args "<realm-address>" -args "<payout-address>" \
  -gas-fee 50000ugnot -gas-wanted 25000000 -max-deposit 1500000ugnot \
  -broadcast -chainid gnoland-1 -remote "$REMOTE" <your-key>
```

**Use an existing series**, such as our sample `brew`: open a [GitHub issue](https://github.com/crypto-mma/mintmark/issues) or reach out on [Discord](https://discord.gg/DbSBFwc9TU) or [Telegram](https://t.me/mintmark_gno) with your realm path and payout address. The issuer decides.

Check the result without a wallet:

```bash
gnokey query -remote "$REMOTE" -data "$MINTMARK.MerchantPayout(\"mysymbol\",\"<realm-address>\")" vm/qeval
```

## `CreateSeries` arguments

| # | Argument | Meaning |
| --- | --- | --- |
| 1 | `symbol` | Short name, also the end of the coin's denom |
| 2 | `title` | Display name |
| 3 | `mode` | `1` expiring, `2` demurrage, `3` co-funded |
| 4 | `backingPerUnit` | ugnot behind each unit |
| 5 | `expiryBlocks` | Blocks until expiry, or until the floor for demurrage; `0` means none |
| 6 | `floorBps` | Demurrage floor, `6000` is 60% |
| 7 | `matchBps` | Sponsor's share for co-funded, `5000` is 50% |
| 8 | `maxSupply` | Most units alive at once |
| 9 | `merchantOnly` | `true` means only accepted realms can redeem; use it for co-funded series |
| 10 | `commonsAddr` | Where lost value goes; required for demurrage, otherwise empty means the issuer |

For a co-funded series, attach the sponsor's first GNOT with `-send`, or add it later with `TopUpMatchPool`.

## Functions you are likely to call

| Function | Use |
| --- | --- |
| `RedeemWithBanker(cross(cur), ob, symbol, units) int64` | Burn vouchers, pay the bound address, return the ugnot paid |
| `Quote(symbol, units) (holderOut, commonsOut, rateBps, expired)` | What the units pay right now |
| `SeriesDenom(symbol) string` | Full coin denom to check against |
| `HasSeries(symbol) bool` | Whether the series exists |
| `IsMerchant(symbol, realm) bool` | Whether a realm is accepted |
| `MerchantPayout(symbol, realm) address` | The payout address the issuer set |

For demurrage series, price with `Quote`: 10 units pay less next week than today.

## Things that go wrong

| Message | Cause |
| --- | --- |
| `caller realm is not an allowlisted merchant` | The issuer has not called `AddMerchant` for this realm address |
| `non-canonical banker` | The banker was not made with `banker.NewBanker` |
| `series is merchant-only; redeem via allowlisted kiosk` | A wallet called `Redeem` directly on a shop-only series |

## Community

Building a realm that accepts MintMark vouchers or launching a community series? Ask questions in [Discord](https://discord.gg/DbSBFwc9TU) or follow updates on [Telegram](https://t.me/mintmark_gno).
