package mintmark_market

import (
	"strconv"
	"strings"

	"gno.land/p/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/banknote/v2"
	"gno.land/p/moul/txlink/v0"
	"gno.land/p/nt/markdown/sanitize/v0"
	"gno.land/p/nt/mux/v0"
	"gno.land/p/nt/ufmt/v0"
	"gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2"
)

const renderShopLimit = 20

var (
	marketBaseURL string
	marketRouter  *mux.Router
)

func initMarketRouter() {
	marketBaseURL, _, _ = strings.Cut(txlink.NewLink("Render").URL(), "$")

	marketRouter = mux.NewRouter()
	marketRouter.HandleFunc("", renderMarketHome)
	marketRouter.HandleFunc("shop/{id}", renderShop)
	marketRouter.HandleFunc("user/{addr}", renderUser)
	marketRouter.HandleFunc("api/state", renderMarketAPI)
}

// Render serves the shop directory, one page per shop, and usage lookups.
func Render(path string) string {
	return marketRouter.Render(path)
}

func renderMarketHome(res *mux.ResponseWriter, req *mux.Request) {
	var out strings.Builder
	out.WriteString("# MintMark Market\n\n")
	out.WriteString("Open a shop and get paid in MintMark vouchers. Buyers attach notes to `Buy`; the notes are burned and the series vault pays the shop in GNOT in the same transaction.\n\n")
	out.WriteString(ufmt.Sprintf("**%d shops, %d purchases, %d unique buyers, %s ugnot paid to shops.** Purchases from a buyer's own shop are not counted as buyers.\n\n",
		ShopCount(), ReceiptCount(), UniqueBuyers(), banknote.FormatInt(totalSettled)))

	out.WriteString("## Open a shop\n\n")
	out.WriteString("1. Call `OpenShop(shopID, name, payout)`. Anyone can. The payout address is permanent.\n")
	out.WriteString("2. Call `AddItem` with a price in notes of any MintMark series.\n")
	out.WriteString("3. Ask that series' issuer to bind your shop address to your payout address. Each shop page has the link.\n\n")

	out.WriteString("## Shops\n\n")
	if len(shopOrder) == 0 {
		out.WriteString("No shops yet.\n")
		res.Write(out.String())
		return
	}
	out.WriteString("| Shop | Items | Sales | Paid to shop |\n| --- | ---: | ---: | ---: |\n")
	for i := len(shopOrder) - 1; i >= 0 && i >= len(shopOrder)-renderShopLimit; i-- {
		sh := mustShop(shopOrder[i])
		out.WriteString(ufmt.Sprintf("| [%s](%s:shop/%s) | %d | %d | %s ugnot |\n",
			sanitize.TableCell(sh.Name), marketBaseURL, sh.ID, len(sh.itemOrder), sh.SalesCount, banknote.FormatInt(sh.UgnotSettled)))
	}
	if len(shopOrder) > renderShopLimit {
		out.WriteString(ufmt.Sprintf("\nShowing the newest %d shops. Open any shop at `:shop/<id>`.\n", renderShopLimit))
	}
	res.Write(out.String())
}

func renderShop(res *mux.ResponseWriter, req *mux.Request) {
	id := req.GetVar("id")
	if !shops.Has(id) {
		res.Write("# Shop not found\n")
		return
	}
	sh := mustShop(id)

	var out strings.Builder
	out.WriteString("# " + sanitize.InlineText(sh.Name) + "\n\n")
	out.WriteString(ufmt.Sprintf("- Paid to: `%s` (permanent)\n- Shop address: `%s`\n- Sales: %d, %s ugnot\n\n",
		sh.Payout.String(), sh.Addr.String(), sh.SalesCount, banknote.FormatInt(sh.UgnotSettled)))

	if len(sh.itemOrder) == 0 {
		out.WriteString("No items yet.\n")
	}
	for _, itemID := range sh.itemOrder {
		it := mustItem(sh, itemID)
		if !it.Active {
			continue
		}
		holderOut, _, _, expired := mintmark.Quote(it.Symbol, it.PriceUnits)
		out.WriteString(ufmt.Sprintf("## %s\n\n", sanitize.InlineText(it.Name)))
		if it.Description != "" {
			out.WriteString(sanitize.InlineText(it.Description) + "\n\n")
		}
		out.WriteString(ufmt.Sprintf("Price: **%s %s**. The shop receives %s ugnot at this block.\n\n",
			banknote.FormatInt(it.PriceUnits), it.Symbol, banknote.FormatInt(holderOut)))
		switch {
		case expired:
			out.WriteString("This series has expired.\n\n")
		case accepts(sh, it.Symbol):
			buyURL := txlink.NewLink("Buy").
				AddArgs("shopID", sh.ID, "itemID", it.ID).
				SetSend(strconv.FormatInt(it.PriceUnits, 10) + mintmark.SeriesDenom(it.Symbol)).URL()
			out.WriteString(ufmt.Sprintf("<gno-button href=\"%s\" label=\"Pay %s %s\" variant=\"success\" />\n\n",
				buyURL, banknote.FormatInt(it.PriceUnits), it.Symbol))
		default:
			out.WriteString(ufmt.Sprintf("Waiting for the `%s` issuer. [Issuer: accept this shop](%s)\n\n",
				it.Symbol, acceptURL(sh, it.Symbol)))
		}
	}
	res.Write(out.String())
}

// acceptURL is the transaction a series issuer signs to accept a shop.
func acceptURL(sh *Shop, symbol string) string {
	base := strings.Replace(marketBaseURL, "mintmark_market/v1", "mintmark/v2", 1)
	return base + "$help&func=AddMerchant&symbol=" + symbol +
		"&merchantAddr=" + sh.Addr.String() + "&payoutAddr=" + sh.Payout.String()
}

func renderUser(res *mux.ResponseWriter, req *mux.Request) {
	addr := address(req.GetVar("addr"))
	if !addr.IsValid() {
		res.Write("# Invalid address\n")
		return
	}
	res.Write(ufmt.Sprintf("# Voucher use\n\n`%s` has made **%d purchases** in this market.\n", addr.String(), Purchases(addr)))
}

func renderMarketAPI(res *mux.ResponseWriter, req *mux.Request) {
	res.Write(ufmt.Sprintf(`{"pkgPath":"%s","shopCount":%d,"receiptCount":%d,"uniqueBuyers":%d,"totalSettledUgnot":%d}`,
		marketPkgPath, ShopCount(), ReceiptCount(), UniqueBuyers(), totalSettled))
}
