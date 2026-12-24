package accept_vouchers

import (
	"chain"
	"chain/banker"
	"testing"

	"gno.land/p/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/banknote/v2"
	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	mintmark "gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2"
)

var (
	issuer   = testutils.TestAddress("accept_issuer")
	customer = testutils.TestAddress("accept_customer")
	payout   = testutils.TestAddress("accept_payout")
)

func attachNotes(denom string, units int64) {
	coins := chain.NewCoins(chain.NewCoin(denom, units))
	testing.IssueCoins(chain.PackageAddress(pkgPath), coins)
	testing.SetOriginSend(coins)
	testing.SetOriginSpend(nil)
}

func TestCheckout(cur realm, t *testing.T) {
	testing.SetHeight(1000)
	self := chain.PackageAddress(pkgPath)

	testing.SetRealm(testing.NewUserRealm(issuer))
	denom := mintmark.CreateSeries(cross(cur), symbol, "Drink voucher", uint8(banknote.ModeCoFunded), 1000, 0, 0, 5000, 100, true, "")

	testing.SetRealm(testing.NewCodeRealm(pkgPath))
	testing.IssueCoins(self, chain.NewCoins(chain.NewCoin("ugnot", 15000)))
	rb := banker.NewBanker(banker.BankerTypeRealmSend, cur)
	mintmark.TopUpMatchPoolWithBanker(cross(cur), rb, symbol, 10000)
	mintmark.CoFundMintWithBanker(cross(cur), rb, symbol, price, customer)

	// Before the issuer accepts this realm, nothing is paid.
	attachNotes(denom, price)
	testing.SetRealm(testing.NewUserRealm(customer))
	uassert.AbortsWithMessage(t, cur, "caller realm is not an allowlisted merchant", func() {
		Checkout(cross(cur))
	})

	testing.SetOriginSend(nil)
	testing.SetRealm(testing.NewUserRealm(issuer))
	mintmark.AddMerchant(cross(cur), symbol, ShopAddress(), payout)

	// A wrong amount is refused, so no change can get stuck in the shop.
	testing.SetOriginSend(chain.NewCoins(chain.NewCoin(denom, price+1)))
	testing.SetRealm(testing.NewUserRealm(customer))
	uassert.AbortsWithMessage(t, cur, "attach exactly the price in vouchers", func() {
		Checkout(cross(cur))
	})

	testing.SetOriginSend(chain.NewCoins(chain.NewCoin(denom, price)))
	testing.SetOriginSpend(nil)
	testing.SetRealm(testing.NewUserRealm(customer))
	uassert.Equal(t, int64(10000), Checkout(cross(cur)))
	uassert.Equal(t, int64(10000), banker.NewReadonlyBanker().GetCoin(payout, "ugnot"))
}
