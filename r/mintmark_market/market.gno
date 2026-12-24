// Package mintmark_market lets anyone open a shop that accepts MintMark
// vouchers. It works with the deployed mintmark/v2 realm as is.
//
// Every shop gets its own sub-realm address (cur.Sub("shop/"+id)). A series
// issuer accepts a shop by binding that address to the shop's payout address:
//
//	mintmark.AddMerchant(symbol, ShopAddress(id), ShopPayout(id))
//
// At checkout the market redeems the notes under the shop's identity, so
// mintmark pays the bound address directly. The market never holds GNOT.
package mintmark_market

import (
	"chain"
	"chain/banker"
	"chain/runtime"
	"chain/runtime/unsafe"
	"strconv"

	"gno.land/p/nt/avl/v0"
	"gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2"
)

const (
	EventShopOpened     = "MintMarkMarketShopOpened"
	EventItemAdded      = "MintMarkMarketItemAdded"
	EventItemStatus     = "MintMarkMarketItemStatus"
	EventMarketPurchase = "MintMarkMarketPurchase"

	maxItemsPerShop = 50
	maxReceipts     = 30
)

// Shop is a storefront. Owner and Payout never change after OpenShop.
type Shop struct {
	ID           string
	Name         string
	Owner        address
	Payout       address // where the shop wants to be paid
	Addr         address // sub-realm address the issuer allowlists
	OpenedHeight int64
	SalesCount   int64
	UgnotSettled int64
	items        *avl.Tree // itemID -> *Item
	itemOrder    []string
}

// Item is a good or service priced in whole notes of one MintMark series.
type Item struct {
	ID          string
	Name        string
	Description string
	Symbol      string
	PriceUnits  int64
	Active      bool
	SalesCount  int64
}

// Receipt records one checkout.
type Receipt struct {
	ID           int64
	ShopID       string
	ItemID       string
	Buyer        address
	Payout       address
	Symbol       string
	UnitsPaid    int64
	UgnotSettled int64
	Height       int64
}

var (
	marketPkgPath string
	shops         *avl.Tree // shopID -> *Shop
	shopOrder     []string
	usage         *avl.Tree // buyer -> int64 purchases across all shops
	shopUsage     *avl.Tree // shopID + "/" + buyer -> int64 purchases
	receipts      []*Receipt
	nextReceipt   int64
	totalSettled  int64
)

func init() {
	marketPkgPath = unsafe.CurrentRealm().PkgPath()
	initMarketState()
	initMarketRouter()
}

func initMarketState() {
	shops = avl.NewTree()
	shopOrder = nil
	usage = avl.NewTree()
	shopUsage = avl.NewTree()
	receipts = nil
	nextReceipt = 1
	totalSettled = 0
}

// OpenShop registers a shop owned by the caller and returns the shop address
// that a series issuer passes to mintmark.AddMerchant. No approval is needed.
// The payout address is permanent; open another shop to use a different one.
func OpenShop(cur realm, shopID, name string, payout address) address {
	assertNonPayable(cur)
	assertShopID(shopID)
	if len(name) == 0 || len(name) > 64 {
		panic("shop name length must be 1..64")
	}
	if !payout.IsValid() {
		panic("invalid payout address")
	}
	if shops.Has(shopID) {
		panic("shop already exists: " + shopID)
	}

	sh := &Shop{
		ID:           shopID,
		Name:         name,
		Owner:        cur.Previous().Address(),
		Payout:       payout,
		Addr:         ShopAddress(shopID),
		OpenedHeight: runtime.ChainHeight(),
		items:        avl.NewTree(),
	}
	shops.Set(shopID, sh)
	shopOrder = append(shopOrder, shopID)

	chain.Emit(
		EventShopOpened,
		"shop_id", shopID,
		"owner", sh.Owner.String(),
		"shop_addr", sh.Addr.String(),
		"payout", payout.String(),
	)
	return sh.Addr
}

// AddItem lists an item in the caller's own shop. Checkout works once the
// series issuer has bound the shop address to the shop's payout address.
func AddItem(cur realm, shopID, itemID, name, description, symbol string, priceUnits int64) {
	assertNonPayable(cur)
	sh := mustOwnShop(cur, shopID)
	if len(itemID) == 0 || len(itemID) > 32 {
		panic("item id length must be 1..32")
	}
	if len(name) == 0 || len(name) > 64 {
		panic("item name length must be 1..64")
	}
	if len(description) > 160 {
		panic("item description too long")
	}
	if sh.items.Has(itemID) {
		panic("item already exists: " + itemID)
	}
	if len(sh.itemOrder) >= maxItemsPerShop {
		panic("shop item limit reached")
	}
	if !mintmark.HasSeries(symbol) {
		panic("unknown mintmark series: " + symbol)
	}
	if priceUnits <= 0 {
		panic("price units must be positive")
	}
	// Quote panics on overflow, so Render can never panic on a listed item.
	_, _, _, _ = mintmark.Quote(symbol, priceUnits)

	sh.items.Set(itemID, &Item{
		ID:          itemID,
		Name:        name,
		Description: description,
		Symbol:      symbol,
		PriceUnits:  priceUnits,
		Active:      true,
	})
	sh.itemOrder = append(sh.itemOrder, itemID)

	chain.Emit(
		EventItemAdded,
		"shop_id", shopID,
		"item_id", itemID,
		"symbol", symbol,
		"price_units", strconv.FormatInt(priceUnits, 10),
	)
}

// SetItemActive pauses or resumes sales of one item in the caller's own shop.
func SetItemActive(cur realm, shopID, itemID string, active bool) {
	assertNonPayable(cur)
	sh := mustOwnShop(cur, shopID)
	mustItem(sh, itemID).Active = active
	chain.Emit(
		EventItemStatus,
		"shop_id", shopID,
		"item_id", itemID,
		"active", strconv.FormatBool(active),
	)
}

// Buy pays for one item with the exact notes attached to the call. The notes
// are burned and mintmark pays the shop's payout address in the same
// transaction. Returns the ugnot the shop received.
func Buy(cur realm, shopID, itemID string) int64 {
	if !cur.IsCurrent() {
		panic("realm handle is not current")
	}
	if !cur.Previous().IsUserCall() {
		panic("Buy must be called directly by an EOA")
	}
	sh := mustShop(shopID)
	it := mustItem(sh, itemID)
	if !it.Active {
		panic("item is inactive")
	}
	assertAccepted(sh, it.Symbol)

	denom := mintmark.SeriesDenom(it.Symbol)
	sent := unsafe.OriginSend()
	if len(sent) != 1 || sent[0].Denom != denom {
		panic("must pay with exact series denom: " + denom)
	}
	if sent[0].Amount != it.PriceUnits {
		panic("payment amount must equal exact item price")
	}

	// Hand the attached notes to the shop identity and redeem as that shop.
	sub := cur.Sub(shopSubpath(shopID))
	ob := banker.NewBanker(banker.BankerTypeOriginSend, cur)
	ob.SendCoins(cur.Address(), sub.Address(), sent)
	sb := banker.NewBanker(banker.BankerTypeRealmSend, sub)
	settled := mintmark.RedeemWithBanker(cross(sub), sb, it.Symbol, it.PriceUnits)

	buyer := cur.Previous().Address()
	it.SalesCount++
	sh.SalesCount++
	sh.UgnotSettled += settled
	totalSettled += settled
	// A shop buying from itself is not usage.
	if buyer != sh.Owner && buyer != sh.Payout {
		addCount(usage, buyer.String())
		addCount(shopUsage, usageKey(shopID, buyer))
	}

	rcpt := &Receipt{
		ID:           nextReceipt,
		ShopID:       shopID,
		ItemID:       itemID,
		Buyer:        buyer,
		Payout:       sh.Payout,
		Symbol:       it.Symbol,
		UnitsPaid:    it.PriceUnits,
		UgnotSettled: settled,
		Height:       runtime.ChainHeight(),
	}
	nextReceipt++
	receipts = append(receipts, rcpt)
	if len(receipts) > maxReceipts {
		receipts = receipts[len(receipts)-maxReceipts:]
	}

	chain.Emit(
		EventMarketPurchase,
		"receipt_id", strconv.FormatInt(rcpt.ID, 10),
		"shop_id", shopID,
		"item_id", itemID,
		"buyer", buyer.String(),
		"payout", sh.Payout.String(),
		"symbol", it.Symbol,
		"units", strconv.FormatInt(it.PriceUnits, 10),
		"ugnot_settled", strconv.FormatInt(settled, 10),
	)
	return settled
}

// HasUsed reports whether addr has bought anything here with a voucher.
// Purchases from the buyer's own shop do not count.
func HasUsed(addr address) bool {
	return usage.Has(addr.String())
}

// Purchases returns how many purchases addr has made across all shops.
func Purchases(addr address) int64 {
	return getCount(usage, addr.String())
}

// ShopPurchases returns how many purchases addr has made at one shop.
func ShopPurchases(shopID string, addr address) int64 {
	return getCount(shopUsage, usageKey(shopID, addr))
}

// UniqueBuyers returns the number of addresses for which HasUsed is true.
func UniqueBuyers() int {
	return usage.Size()
}

// ShopAddress returns the address an issuer allowlists for shopID.
func ShopAddress(shopID string) address {
	return chain.DerivePkgSubAddr(marketPkgPath, shopSubpath(shopID))
}

// ShopPayout returns the permanent payout address of shopID.
func ShopPayout(shopID string) address {
	return mustShop(shopID).Payout
}

// Accepts reports whether shopID can take notes of symbol right now, meaning
// the issuer has bound the shop address to the shop's own payout address.
func Accepts(shopID, symbol string) bool {
	return accepts(mustShop(shopID), symbol)
}

// ShopCount returns the number of open shops.
func ShopCount() int {
	return len(shopOrder)
}

// ReceiptCount returns the number of completed purchases.
func ReceiptCount() int {
	return int(nextReceipt - 1)
}

func accepts(sh *Shop, symbol string) bool {
	return mintmark.MerchantPayout(symbol, sh.Addr) == sh.Payout
}

func assertAccepted(sh *Shop, symbol string) {
	if !accepts(sh, symbol) {
		panic("the " + symbol + " issuer has not bound this shop to its payout address")
	}
}

func assertNonPayable(cur realm) {
	if !cur.IsCurrent() {
		panic("realm handle is not current")
	}
	if len(unsafe.OriginSend()) > 0 {
		panic("this function does not accept attached coins")
	}
}

func assertShopID(id string) {
	if len(id) < 3 || len(id) > 32 {
		panic("shop id length must be 3..32")
	}
	for i := 0; i < len(id); i++ {
		c := id[i]
		alnum := (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9')
		if !alnum && (c != '-' || i == 0 || i == len(id)-1) {
			panic("shop id must use a-z, 0-9 and inner hyphens")
		}
	}
}

func mustShop(shopID string) *Shop {
	v := shops.Get(shopID)
	if v == nil {
		panic("shop not found: " + shopID)
	}
	return v.(*Shop)
}

func mustOwnShop(cur realm, shopID string) *Shop {
	sh := mustShop(shopID)
	if cur.Previous().Address() != sh.Owner {
		panic("only the shop owner can do this")
	}
	return sh
}

func mustItem(sh *Shop, itemID string) *Item {
	v := sh.items.Get(itemID)
	if v == nil {
		panic("item not found: " + itemID)
	}
	return v.(*Item)
}

func shopSubpath(shopID string) string {
	return "shop/" + shopID
}

func usageKey(shopID string, addr address) string {
	return shopID + "/" + addr.String()
}

func addCount(t *avl.Tree, key string) {
	t.Set(key, getCount(t, key)+1)
}

func getCount(t *avl.Tree, key string) int64 {
	v := t.Get(key)
	if v == nil {
		return 0
	}
	return v.(int64)
}
