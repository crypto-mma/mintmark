package mintmark_market

import (
	"chain"
	"chain/banker"
	"strings"
	"testing"

	"gno.land/p/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/banknote/v2"
	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	"gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2"
)

const testPkgPath = "gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_market/v1"

var (
	issuerAddr  = testutils.TestAddress("market_issuer")
	bakerAddr   = testutils.TestAddress("market_baker")
	bakerPayout = testutils.TestAddress("market_payout")
	buyerAddr   = testutils.TestAddress("market_buyer")
	thiefAddr   = testutils.TestAddress("market_thief")
	commonsAddr = testutils.TestAddress("market_commons")
)

func setupMarketTest(height int64) {
	marketPkgPath = testPkgPath
	initMarketState()
	testing.SetHeight(height)
	testing.SetOriginSend(nil)
	testing.SetOriginSpend(nil)
}

// payWith models the buyer attaching notes to Buy: they leave the buyer and
// arrive at the market, so TotalCoin stays equal to real supply.
func payWith(buyer address, denom string, units int64) {
	coins := chain.NewCoins(chain.NewCoin(denom, units))
	testing.IssueCoins(buyer, chain.Coins{chain.Coin{Denom: denom, Amount: -units}})
	testing.IssueCoins(chain.PackageAddress(testPkgPath), coins)
	testing.SetOriginSend(coins)
	testing.SetOriginSpend(nil)
}

// openBakery opens the baker's shop with one item priced at 10 notes.
func openBakery(cur realm, symbol string) {
	testing.SetRealm(testing.NewUserRealm(bakerAddr))
	OpenShop(cross(cur), "bakery", "Corner Bakery", bakerPayout)
	AddItem(cross(cur), "bakery", "loaf", "Sourdough", "Baked today", symbol, 10)
}

func createCoFunded(cur realm, symbol string) string {
	testing.SetRealm(testing.NewUserRealm(issuerAddr))
	return mintmark.CreateSeries(cross(cur), symbol, "Market Note", uint8(banknote.ModeCoFunded), 1000, 0, 0, 5000, 1000, true, "")
}

func mintCoFunded(cur realm, symbol string, units int64, to address) {
	testing.SetRealm(testing.NewCodeRealm(testPkgPath))
	testing.IssueCoins(chain.PackageAddress(testPkgPath), chain.NewCoins(chain.NewCoin("ugnot", units*1000)))
	rb := banker.NewBanker(banker.BankerTypeRealmSend, cur)
	mintmark.TopUpMatchPoolWithBanker(cross(cur), rb, symbol, units*500)
	mintmark.CoFundMintWithBanker(cross(cur), rb, symbol, units, to)
}

func TestMarketPaysIssuerBoundPayout(cur realm, t *testing.T) {
	setupMarketTest(60000)
	denom := createCoFunded(cur, "mpay")
	openBakery(cur, "mpay")
	uassert.False(t, Accepts("bakery", "mpay"))

	testing.SetRealm(testing.NewUserRealm(issuerAddr))
	mintmark.AddMerchant(cross(cur), "mpay", ShopAddress("bakery"), ShopPayout("bakery"))
	uassert.True(t, Accepts("bakery", "mpay"))

	mintCoFunded(cur, "mpay", 20, buyerAddr)
	ro := banker.NewReadonlyBanker()
	before := ro.GetCoin(bakerPayout, "ugnot")
	marketBefore := ro.GetCoin(chain.PackageAddress(testPkgPath), "ugnot")

	payWith(buyerAddr, denom, 10)
	testing.SetRealm(testing.NewUserRealm(buyerAddr))
	uassert.Equal(t, int64(10000), Buy(cross(cur), "bakery", "loaf"))

	uassert.Equal(t, before+10000, ro.GetCoin(bakerPayout, "ugnot"))
	uassert.Equal(t, int64(0), ro.GetCoin(bakerAddr, "ugnot"))
	// Neither the market nor the shop identity keeps notes or GNOT.
	uassert.Equal(t, marketBefore, ro.GetCoin(chain.PackageAddress(testPkgPath), "ugnot"))
	uassert.Equal(t, int64(0), ro.GetCoin(chain.PackageAddress(testPkgPath), denom))
	uassert.Equal(t, int64(0), ro.GetCoin(ShopAddress("bakery"), "ugnot"))
	uassert.Equal(t, int64(0), ro.GetCoin(ShopAddress("bakery"), denom))
	// The 10 paid notes were burned, the other 10 still circulate.
	uassert.Equal(t, int64(10), ro.TotalCoin(denom))
}

func TestMarketUsageLookupPerAddress(cur realm, t *testing.T) {
	setupMarketTest(61000)
	denom := createCoFunded(cur, "muse")
	openBakery(cur, "muse")
	testing.SetRealm(testing.NewUserRealm(issuerAddr))
	mintmark.AddMerchant(cross(cur), "muse", ShopAddress("bakery"), bakerPayout)
	mintCoFunded(cur, "muse", 20, buyerAddr)
	mintCoFunded(cur, "muse", 10, bakerAddr)

	uassert.False(t, HasUsed(buyerAddr))
	for i := 0; i < 2; i++ {
		payWith(buyerAddr, denom, 10)
		testing.SetRealm(testing.NewUserRealm(buyerAddr))
		Buy(cross(cur), "bakery", "loaf")
	}
	uassert.True(t, HasUsed(buyerAddr))
	uassert.Equal(t, int64(2), Purchases(buyerAddr))
	uassert.Equal(t, int64(2), ShopPurchases("bakery", buyerAddr))
	uassert.Equal(t, int64(0), ShopPurchases("other", buyerAddr))
	uassert.Equal(t, int64(0), Purchases(thiefAddr))

	// The shop owner buying from their own shop settles but is not usage.
	payWith(bakerAddr, denom, 10)
	testing.SetRealm(testing.NewUserRealm(bakerAddr))
	Buy(cross(cur), "bakery", "loaf")
	uassert.False(t, HasUsed(bakerAddr))
	uassert.Equal(t, 1, UniqueBuyers())
	uassert.Equal(t, 3, ReceiptCount())
}

func TestMarketDemurrageSplitsCommons(cur realm, t *testing.T) {
	setupMarketTest(62000)
	testing.SetRealm(testing.NewUserRealm(issuerAddr))
	denom := mintmark.CreateSeries(cross(cur), "mfrei", "Market Freigeld", uint8(banknote.ModeDemurrage), 1000, 1000, 6000, 0, 100, false, commonsAddr)
	openBakery(cur, "mfrei")
	testing.SetRealm(testing.NewUserRealm(issuerAddr))
	mintmark.AddMerchant(cross(cur), "mfrei", ShopAddress("bakery"), bakerPayout)

	testing.SetRealm(testing.NewCodeRealm(testPkgPath))
	testing.IssueCoins(chain.PackageAddress(testPkgPath), chain.NewCoins(chain.NewCoin("ugnot", 10000)))
	rb := banker.NewBanker(banker.BankerTypeRealmSend, cur)
	mintmark.MintWithBanker(cross(cur), rb, "mfrei", 10, buyerAddr)

	testing.SetHeight(62500)
	ro := banker.NewReadonlyBanker()
	beforePayout := ro.GetCoin(bakerPayout, "ugnot")
	beforeCommons := ro.GetCoin(commonsAddr, "ugnot")
	payWith(buyerAddr, denom, 10)
	testing.SetRealm(testing.NewUserRealm(buyerAddr))
	uassert.Equal(t, int64(8000), Buy(cross(cur), "bakery", "loaf"))
	uassert.Equal(t, beforePayout+8000, ro.GetCoin(bakerPayout, "ugnot"))
	uassert.Equal(t, beforeCommons+2000, ro.GetCoin(commonsAddr, "ugnot"))
}

func TestMarketUnapprovedShopCannotCashOut(cur realm, t *testing.T) {
	setupMarketTest(63000)
	denom := createCoFunded(cur, "mcash")
	mintCoFunded(cur, "mcash", 10, thiefAddr)

	// Anyone can open a shop, but without the issuer it cannot redeem notes.
	testing.SetRealm(testing.NewUserRealm(thiefAddr))
	OpenShop(cross(cur), "front", "Front Shop", thiefAddr)
	AddItem(cross(cur), "front", "nothing", "Nothing", "", "mcash", 10)
	payWith(thiefAddr, denom, 10)
	testing.SetRealm(testing.NewUserRealm(thiefAddr))
	uassert.AbortsWithMessage(t, cur, "the mcash issuer has not bound this shop to its payout address", func() {
		Buy(cross(cur), "front", "nothing")
	})

	// A payout other than the shop's declared one is refused too.
	testing.SetRealm(testing.NewUserRealm(issuerAddr))
	testing.SetOriginSend(nil)
	mintmark.AddMerchant(cross(cur), "mcash", ShopAddress("front"), issuerAddr)
	uassert.False(t, Accepts("front", "mcash"))
}

func TestMarketRevokedShopCannotSell(cur realm, t *testing.T) {
	setupMarketTest(64000)
	denom := createCoFunded(cur, "mrev")
	openBakery(cur, "mrev")
	testing.SetRealm(testing.NewUserRealm(issuerAddr))
	mintmark.AddMerchant(cross(cur), "mrev", ShopAddress("bakery"), bakerPayout)
	mintmark.RemoveMerchant(cross(cur), "mrev", ShopAddress("bakery"))
	mintCoFunded(cur, "mrev", 10, buyerAddr)

	payWith(buyerAddr, denom, 10)
	testing.SetRealm(testing.NewUserRealm(buyerAddr))
	uassert.AbortsWithMessage(t, cur, "the mrev issuer has not bound this shop to its payout address", func() {
		Buy(cross(cur), "bakery", "loaf")
	})
}

func TestMarketBuyRejectsBadPayment(cur realm, t *testing.T) {
	setupMarketTest(65000)
	denom := createCoFunded(cur, "mbad")
	openBakery(cur, "mbad")
	testing.SetRealm(testing.NewUserRealm(issuerAddr))
	mintmark.AddMerchant(cross(cur), "mbad", ShopAddress("bakery"), bakerPayout)
	mintCoFunded(cur, "mbad", 20, buyerAddr)

	payWith(buyerAddr, denom, 9)
	testing.SetRealm(testing.NewUserRealm(buyerAddr))
	uassert.AbortsWithMessage(t, cur, "payment amount must equal exact item price", func() {
		Buy(cross(cur), "bakery", "loaf")
	})
	testing.SetOriginSend(chain.NewCoins(chain.NewCoin("ugnot", 10)))
	uassert.AbortsWithMessage(t, cur, "must pay with exact series denom: "+denom, func() {
		Buy(cross(cur), "bakery", "loaf")
	})
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/test/caller"))
	uassert.AbortsWithMessage(t, cur, "Buy must be called directly by an EOA", func() {
		Buy(cross(cur), "bakery", "loaf")
	})
}

func TestMarketOnlyOwnerManagesShop(cur realm, t *testing.T) {
	setupMarketTest(66000)
	denom := createCoFunded(cur, "mown")
	openBakery(cur, "mown")

	testing.SetRealm(testing.NewUserRealm(thiefAddr))
	uassert.AbortsWithMessage(t, cur, "only the shop owner can do this", func() {
		AddItem(cross(cur), "bakery", "fake", "Fake", "", "mown", 1)
	})
	uassert.AbortsWithMessage(t, cur, "only the shop owner can do this", func() {
		SetItemActive(cross(cur), "bakery", "loaf", false)
	})
	uassert.AbortsWithMessage(t, cur, "shop already exists: bakery", func() {
		OpenShop(cross(cur), "bakery", "Copycat", thiefAddr)
	})

	testing.SetRealm(testing.NewUserRealm(bakerAddr))
	SetItemActive(cross(cur), "bakery", "loaf", false)
	testing.SetOriginSend(chain.NewCoins(chain.NewCoin(denom, 10)))
	testing.SetRealm(testing.NewUserRealm(buyerAddr))
	uassert.AbortsWithMessage(t, cur, "item is inactive", func() {
		Buy(cross(cur), "bakery", "loaf")
	})
}

func TestMarketShopIDRules(cur realm, t *testing.T) {
	setupMarketTest(67000)
	testing.SetRealm(testing.NewUserRealm(bakerAddr))
	for _, id := range []string{"Bad", "a/b", "-ab", "ab-", "a b"} {
		uassert.AbortsWithMessage(t, cur, "shop id must use a-z, 0-9 and inner hyphens", func() {
			OpenShop(cross(cur), id, "Shop", bakerPayout)
		})
	}
	uassert.AbortsWithMessage(t, cur, "shop id length must be 3..32", func() {
		OpenShop(cross(cur), "ab", "Shop", bakerPayout)
	})
	uassert.Equal(t, 0, ShopCount())
}

func TestMarketRenderEscapesAndLinks(cur realm, t *testing.T) {
	setupMarketTest(68000)
	createCoFunded(cur, "mview")
	testing.SetRealm(testing.NewUserRealm(bakerAddr))
	OpenShop(cross(cur), "bakery", "Corner | <b>Bakery</b>", bakerPayout)
	AddItem(cross(cur), "bakery", "loaf", "Sourdough", "[x](javascript:1)", "mview", 10)

	home := Render("")
	uassert.True(t, strings.Contains(home, ":shop/bakery)"))
	uassert.False(t, strings.Contains(home, "<b>"))

	page := Render("shop/bakery")
	uassert.True(t, strings.Contains(page, "func=AddMerchant&symbol=mview&merchantAddr="+ShopAddress("bakery").String()+"&payoutAddr="+bakerPayout.String()))
	uassert.True(t, strings.Contains(page, "/mintmark/v2$help"))
	uassert.False(t, strings.Contains(page, "[x](javascript:1)"))
	uassert.False(t, strings.Contains(page, "func=Buy"))

	testing.SetRealm(testing.NewUserRealm(issuerAddr))
	mintmark.AddMerchant(cross(cur), "mview", ShopAddress("bakery"), bakerPayout)
	uassert.True(t, strings.Contains(Render("shop/bakery"), "func=Buy"))

	uassert.True(t, strings.Contains(Render("shop/none"), "Shop not found"))
	uassert.True(t, strings.Contains(Render("user/"+buyerAddr.String()), "**0 purchases**"))
	uassert.True(t, strings.Contains(Render("api/state"), `"shopCount":1`))
}
