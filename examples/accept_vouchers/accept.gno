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
