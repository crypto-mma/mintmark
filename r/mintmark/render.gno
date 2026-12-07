package mintmark

import (
	"chain"
	"chain/banker"
	"chain/runtime"
	"strconv"
	"strings"

	"gno.land/p/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/banknote"
	"gno.land/p/moul/md/v0"
	"gno.land/p/moul/txlink/v0"
	"gno.land/p/nt/markdown/sanitize/v0"
	"gno.land/p/nt/mux/v0"
	"gno.land/p/nt/ufmt/v0"
)

func initRouter() {
	baseURL, _, _ = strings.Cut(txlink.NewLink("Render").URL(), "$")

	router = mux.NewRouter()
	router.HandleFunc("", renderHome)
	router.HandleFunc("s/{symbol}", renderSeriesDetail)
	router.HandleFunc("sim/{symbol}/{units}/{delta}", renderSimulator)
	router.HandleFunc("api/state", renderAPIState)
}

// Render serves the multi-page Gnoweb UI and deterministic :api/state JSON endpoint.
func Render(path string) string {
	return router.Render(path)
}

func routeURL(route string) string {
	if route == "" {
		return baseURL
	}
	return baseURL + ":" + route
}

func kioskBaseURL() string {
	return baseURL + "_kiosk"
}

func shortAddr(a address) string {
	s := a.String()
	if len(s) <= 16 {
		return s
	}
	return s[:10] + "..." + s[len(s)-6:]
}

func escapeJSON(s string) string {
	var b strings.Builder
	for i := 0; i < len(s); i++ {
		c := s[i]
		switch c {
		case '"':
			b.WriteString(`\"`)
		case '\\':
			b.WriteString(`\\`)
		case '\n':
			b.WriteString(`\n`)
		case '\r':
			b.WriteString(`\r`)
		case '\t':
			b.WriteString(`\t`)
		default:
			if c < 0x20 {
				b.WriteString(ufmt.Sprintf(`\u%04x`, int(c)))
			} else {
				b.WriteByte(c)
			}
		}
	}
	return b.String()
}

func renderHome(res *mux.ResponseWriter, req *mux.Request) {
	ro := banker.NewReadonlyBanker()
	pkgPath := realmPkgPath
	now := runtime.ChainHeight()

	var totalVault, totalCommons, totalSettled int64
	activeCount := 0
	for _, sym := range seriesOrder {
		s := getSeries(sym)
		totalVault += ro.GetCoin(s.SubAddr, nativeDenom)
		totalCommons += s.TotalCommonsPaid
		totalSettled += s.TotalKioskSettled
		if !s.Reclaimed && !s.Spec.IsExpired(now) {
			activeCount++
		}
	}

	var out strings.Builder
	out.WriteString("# MintMark\n\n")
	out.WriteString("Native realm-issued banknotes (`BankerTypeRealmIssue`) backed 100% by isolated sub-realm vaults (`cur.Sub`) with 1-Tx approval-free merchant settlement (`BankerTypeOriginSend`).\n\n")

	out.WriteString(ufmt.Sprintf(
		`<gno-button href="%s" label="Open Tavern Kiosk (1-Tx Pay)" variant="success" /> <gno-button href="%s" label="Live JSON (:api/state)" variant="outline" />`,
		kioskBaseURL(),
		routeURL("api/state"),
	))
	out.WriteString("\n\n")

	// 3 KPI columns via p/moul/md/v0 (emits v1.8.1 <gno-columns-sep>).
	cols := []string{
		ufmt.Sprintf("### Isolated Vault Reserves\n**%s ugnot**\n\nHeld across %d independent `cur.Sub` accounts", banknote.FormatInt(totalVault), len(seriesOrder)),
		ufmt.Sprintf("### Active Note Series\n**%d active** / %d total\n\nBlock height `#%s` on `%s`", activeCount, len(seriesOrder), banknote.FormatInt(now), runtime.ChainID()),
		ufmt.Sprintf("### Settlement & Commons\n**%s ugnot** kiosk 1-Tx\n\n**%s ugnot** flowed to Commons Vaults", banknote.FormatInt(totalSettled), banknote.FormatInt(totalCommons)),
	}
	out.WriteString(md.Columns(cols, false))
	out.WriteString("\n")

	out.WriteString("## Live Banknote Series\n\n")
	if len(seriesOrder) == 0 {
		out.WriteString("No banknote series registered yet. Use `CreateSeries` below to mint the first native series.\n\n")
	} else {
		limit := len(seriesOrder)
		if limit > renderListLimit {
			limit = renderListLimit
		}
		for i := 0; i < limit; i++ {
			sym := seriesOrder[i]
			s := getSeries(sym)
			denom := chain.CoinDenom(pkgPath, sym)
			vault := ro.GetCoin(s.SubAddr, nativeDenom)
			supply := ro.TotalCoin(denom)

			out.WriteString(ufmt.Sprintf("### %s (`%s`)\n\n", sanitize.InlineText(s.Spec.Title), sym))
			out.WriteString(banknote.RenderNoteSVG(s.Spec, denom, vault, supply, now))
			out.WriteString("\n\n")

			detailHref := routeURL("s/" + sym)
			actionRow := ufmt.Sprintf(`<gno-button href="%s" label="Inspect &amp; Audit %s" variant="tip" />`, detailHref, sym)
			if !s.Reclaimed && !s.Spec.IsExpired(now) {
				if s.Spec.Mode == banknote.ModeCoFunded {
					unitUser, _, _, err := banknote.CoFundSplit(s.Spec, 10)
					if err == nil {
						mintHref := txlink.NewLink("CoFundMint").AddArgs("symbol", sym, "recipient", "").SetSend(ufmt.Sprintf("%dugnot", unitUser)).URL()
						actionRow += ufmt.Sprintf(` <gno-button href="%s" label="Co-Fund Mint 10 %s (%s ugnot)" variant="success" />`, mintHref, sym, banknote.FormatInt(unitUser))
					}
				} else {
					cost := s.Spec.BackingPerUnit * 10
					mintHref := txlink.NewLink("Mint").AddArgs("symbol", sym, "recipient", "").SetSend(ufmt.Sprintf("%dugnot", cost)).URL()
					actionRow += ufmt.Sprintf(` <gno-button href="%s" label="Mint 10 %s (%s ugnot)" variant="success" />`, mintHref, sym, banknote.FormatInt(cost))
				}
			}
			if s.Spec.Mode == banknote.ModeDemurrage {
				simHref := routeURL(ufmt.Sprintf("sim/%s/100/2500", sym))
				actionRow += ufmt.Sprintf(` <gno-button href="%s" label="Simulate +2,500 Blocks" variant="outline" />`, simHref)
			}
			out.WriteString(actionRow + "\n\n")
		}
	}

	if len(recentActivity) > 0 {
		out.WriteString("## Recent On-Chain Activity\n\n")
		out.WriteString("| Block | Event | Series | Actor | Units | Amount (ugnot) |\n")
		out.WriteString("| --- | --- | --- | --- | ---: | ---: |\n")
		for i := len(recentActivity) - 1; i >= 0; i-- {
			ev := recentActivity[i]
			out.WriteString(ufmt.Sprintf("| #%s | %s | `%s` | `%s` | %s | %s |\n",
				banknote.FormatInt(ev.Height),
				sanitize.TableCell(ev.Kind),
				ev.Symbol,
				shortAddr(ev.Actor),
				banknote.FormatInt(ev.Units),
				banknote.FormatInt(ev.Ugnot),
			))
		}
		out.WriteString("\n")
	}

	out.WriteString("## Create a New Banknote Series\n\n")
	out.WriteString("<gno-form exec=\"CreateSeries\">\n")
	out.WriteString("<gno-input name=\"symbol\" placeholder=\"3-16 lowercase letters/digits (e.g. mead)\" required=\"true\" />\n")
	out.WriteString("<gno-input name=\"title\" placeholder=\"Display title (e.g. Tavern Mead Stipend)\" required=\"true\" />\n")
	out.WriteString("<gno-select name=\"mode\" value=\"1\" selected=\"true\" />\n")
	out.WriteString("<gno-select name=\"mode\" value=\"2\" />\n")
	out.WriteString("<gno-select name=\"mode\" value=\"3\" />\n")
	out.WriteString("<gno-input name=\"backingPerUnit\" type=\"number\" placeholder=\"ugnot per unit (e.g. 1000)\" value=\"1000\" required=\"true\" />\n")
	out.WriteString("<gno-input name=\"expiryBlocks\" type=\"number\" placeholder=\"blocks until expiry (e.g. 50000; 0 for cofunded)\" value=\"50000\" />\n")
	out.WriteString("<gno-input name=\"floorBps\" type=\"number\" placeholder=\"demurrage floor bps (e.g. 6000 for mode 2, else 0)\" value=\"0\" />\n")
	out.WriteString("<gno-input name=\"matchBps\" type=\"number\" placeholder=\"sponsor match bps (e.g. 5000 for mode 3, else 0)\" value=\"0\" />\n")
	out.WriteString("<gno-input name=\"maxSupply\" type=\"number\" placeholder=\"max supply (e.g. 100000)\" value=\"100000\" required=\"true\" />\n")
	out.WriteString("<gno-input name=\"merchantOnly\" placeholder=\"true or false\" value=\"false\" />\n")
	out.WriteString("<gno-input name=\"commonsAddr\" placeholder=\"commons g1... address (blank = issuer)\" value=\"\" />\n")
	out.WriteString("</gno-form>\n")

	res.Write(out.String())
}

func renderSeriesDetail(res *mux.ResponseWriter, req *mux.Request) {
	sym := req.GetVar("symbol")
	if !seriesBySymbol.Has(sym) {
		res.Write(ufmt.Sprintf("# Series Not Found\n\nNo series registered for `%s`.\n\n<gno-button href=\"%s\" label=\"Back to MintMark\" variant=\"outline\" />\n", sanitize.InlineText(sym), routeURL("")))
		return
	}

	s := getSeries(sym)
	ro := banker.NewReadonlyBanker()
	pkgPath := realmPkgPath
	denom := chain.CoinDenom(pkgPath, sym)
	now := runtime.ChainHeight()
	vault := ro.GetCoin(s.SubAddr, nativeDenom)
	supply := ro.TotalCoin(denom)
	liability := supply * s.Spec.BackingPerUnit
	required := liability + s.MatchPool

	q100, _ := banknote.Quote(s.Spec, 100, now)

	var out strings.Builder
	out.WriteString(ufmt.Sprintf("# %s (`%s`)\n\n", sanitize.InlineText(s.Spec.Title), sym))
	out.WriteString(ufmt.Sprintf(`<gno-button href="%s" label="All Series" variant="outline" /> <gno-button href="%s" label="Tavern Kiosk" variant="tip" />`, routeURL(""), kioskBaseURL()))
	out.WriteString("\n\n")

	out.WriteString(banknote.RenderNoteSVG(s.Spec, denom, vault, supply, now))
	out.WriteString("\n\n")

	out.WriteString("## Consensus Proof of Reserves\n\n")
	out.WriteString(banknote.RenderSolvencyBarSVG(sym, vault, liability, 0, s.MatchPool))
	out.WriteString("\n\n")

	solvency := "SOLVENT (100%+)"
	if vault < required && !s.Reclaimed {
		solvency = "UNDERCOLLATERALIZED"
	} else if vault > required {
		solvency = ufmt.Sprintf("OVERCOLLATERALIZED (+%s ugnot)", banknote.FormatInt(vault-required))
	}

	out.WriteString("| Audit Field | Consensus Value |\n")
	out.WriteString("| --- | --- |\n")
	out.WriteString(ufmt.Sprintf("| Native Coin Denom | `%s` |\n", denom))
	out.WriteString(ufmt.Sprintf("| Isolated Sub-Realm Vault (`cur.Sub`) | `%s` |\n", s.SubAddr.String()))
	out.WriteString(ufmt.Sprintf("| Actual Bank Vault (`ro.GetCoin`) | **%s ugnot** |\n", banknote.FormatInt(vault)))
	out.WriteString(ufmt.Sprintf("| Circulating Supply (`ro.TotalCoin`) | **%s %s** (cap %s) |\n", banknote.FormatInt(supply), sym, banknote.FormatInt(s.Spec.MaxSupply)))
	out.WriteString(ufmt.Sprintf("| Backing Liability | %s ugnot (%s/unit) |\n", banknote.FormatInt(liability), banknote.FormatInt(s.Spec.BackingPerUnit)))
	if s.Spec.Mode == banknote.ModeCoFunded {
		out.WriteString(ufmt.Sprintf("| Sponsor Match Pool | %s ugnot (%s match) |\n", banknote.FormatInt(s.MatchPool), banknote.FormatBps(s.Spec.MatchBps)))
	}
	out.WriteString(ufmt.Sprintf("| Reserve Status | **%s** |\n", solvency))
	out.WriteString(ufmt.Sprintf("| Current Rate (block `#%s`) | **%s** (100 notes -> %s holder / %s commons) |\n",
		banknote.FormatInt(now),
		banknote.FormatBps(q100.RateBps),
		banknote.FormatInt(q100.HolderPayout),
		banknote.FormatInt(q100.CommonsShare),
	))
	out.WriteString(ufmt.Sprintf("| Commons Vault Paid | %s ugnot -> `%s` |\n", banknote.FormatInt(s.TotalCommonsPaid), s.CommonsAddr.String()))
	out.WriteString(ufmt.Sprintf("| Kiosk 1-Tx Settled | %s ugnot |\n", banknote.FormatInt(s.TotalKioskSettled)))
	out.WriteString(ufmt.Sprintf("| Settlement Rule | %s |\n", settlementRuleText(s.Spec.MerchantOnly)))
	out.WriteString(ufmt.Sprintf("| Issuer | `%s` |\n\n", s.Issuer.String()))

	if s.Spec.Mode == banknote.ModeDemurrage {
		out.WriteString("## Gesell Demurrage Curve\n\n")
		out.WriteString(banknote.RenderDecayCurveSVG(s.Spec, now))
		out.WriteString("\n\n")
		out.WriteString(ufmt.Sprintf(
			`Simulate future block heights (zero gas): <gno-button href="%s" label="+500 blocks" variant="outline" /> <gno-button href="%s" label="+2,500 blocks" variant="outline" /> <gno-button href="%s" label="+10,000 blocks" variant="outline" />`,
			routeURL(ufmt.Sprintf("sim/%s/100/500", sym)),
			routeURL(ufmt.Sprintf("sim/%s/100/2500", sym)),
			routeURL(ufmt.Sprintf("sim/%s/100/10000", sym)),
		))
		out.WriteString("\n\n")
	}

	out.WriteString("## Interactive Actions\n\n")
	if s.Spec.Mode == banknote.ModeCoFunded {
		userCost10, sponsor10, _, err := banknote.CoFundSplit(s.Spec, 10)
		if err == nil {
			coHref := txlink.NewLink("CoFundMint").AddArgs("symbol", sym, "recipient", "").SetSend(ufmt.Sprintf("%dugnot", userCost10)).URL()
			out.WriteString(ufmt.Sprintf("Pay **%s ugnot** + **%s ugnot** sponsor match to mint **10 %s** (100%% backed):\n\n", banknote.FormatInt(userCost10), banknote.FormatInt(sponsor10), sym))
			out.WriteString(ufmt.Sprintf(`<gno-button href="%s" label="Co-Fund Mint 10 %s" variant="success" /> <gno-button href="%s" label="Spend at Tavern Kiosk (1-Tx)" variant="tip" />`, coHref, sym, kioskBaseURL()))
			out.WriteString("\n\n")
		}
		out.WriteString("<gno-form exec=\"CoFundMint\">\n")
		out.WriteString(ufmt.Sprintf("<gno-input name=\"symbol\" value=\"%s\" readonly=\"true\" />\n", sym))
		out.WriteString("<gno-input name=\"recipient\" placeholder=\"recipient g1... (blank = sender)\" value=\"\" />\n")
		out.WriteString("</gno-form>\n\n")
	} else {
		cost10 := s.Spec.BackingPerUnit * 10
		mintHref := txlink.NewLink("Mint").AddArgs("symbol", sym, "recipient", "").SetSend(ufmt.Sprintf("%dugnot", cost10)).URL()
		redeemHref := txlink.NewLink("Redeem").AddArgs("symbol", sym).SetSend(ufmt.Sprintf("5%s", denom)).URL()
		out.WriteString(ufmt.Sprintf(`<gno-button href="%s" label="Mint 10 %s (%s ugnot)" variant="success" />`, mintHref, sym, banknote.FormatInt(cost10)))
		if !s.Spec.MerchantOnly {
			out.WriteString(ufmt.Sprintf(` <gno-button href="%s" label="Redeem 5 %s" variant="warning" />`, redeemHref, sym))
		}
		out.WriteString("\n\n")
		out.WriteString("<gno-form exec=\"Mint\">\n")
		out.WriteString(ufmt.Sprintf("<gno-input name=\"symbol\" value=\"%s\" readonly=\"true\" />\n", sym))
		out.WriteString("<gno-input name=\"recipient\" placeholder=\"recipient g1... (blank = sender)\" value=\"\" />\n")
		out.WriteString("</gno-form>\n\n")
	}

	// Copy-pasteable gnokey CLI commands (always works even when browser wallets lack custom denom UI).
	out.WriteString("## CLI 1-Tx Commands (`gnokey`)\n\n")
	var cli strings.Builder
	if s.Spec.Mode == banknote.ModeCoFunded {
		userCost10, _, _, _ := banknote.CoFundSplit(s.Spec, 10)
		cli.WriteString(ufmt.Sprintf("# Co-fund mint 10 %s (pay %d ugnot, sponsor matches the rest)\n", sym, userCost10))
		cli.WriteString(ufmt.Sprintf("gnokey maketx call -pkgpath %q -func CoFundMint -args %q -args \"\" -send %dugnot -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid %s -remote https://rpc.onyx.testnets.gno.land:443 <key>\n", pkgPath, sym, userCost10, runtime.ChainID()))
	} else {
		cli.WriteString(ufmt.Sprintf("# Mint 10 %s (100%% ugnot backed in isolated cur.Sub vault)\n", sym))
		cli.WriteString(ufmt.Sprintf("gnokey maketx call -pkgpath %q -func Mint -args %q -args \"\" -send %dugnot -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid %s -remote https://rpc.onyx.testnets.gno.land:443 <key>\n\n", pkgPath, sym, s.Spec.BackingPerUnit*10, runtime.ChainID()))
		if !s.Spec.MerchantOnly {
			cli.WriteString(ufmt.Sprintf("# Direct 1-Tx redeem 5 %s (no approve() needed)\n", sym))
			cli.WriteString(ufmt.Sprintf("gnokey maketx call -pkgpath %q -func Redeem -args %q -send \"5%s\" -gas-fee 100000ugnot -gas-wanted 25000000 -broadcast -chainid %s -remote https://rpc.onyx.testnets.gno.land:443 <key>\n", pkgPath, sym, denom, runtime.ChainID()))
		}
	}
	out.WriteString(md.LanguageCodeBlock("bash", cli.String()))
	out.WriteString("\n\n")

	// Allowlisted merchant realms.
	out.WriteString("## Allowlisted Merchant Realms\n\n")
	if s.Merchants.Size() == 0 {
		out.WriteString("None registered yet.\n")
	} else {
		s.Merchants.Iterate("", "", func(k string, _ any) bool {
			out.WriteString("- `" + sanitize.InlineText(k) + "`\n")
			return false
		})
	}

	res.Write(out.String())
}

func settlementRuleText(merchantOnly bool) string {
	if merchantOnly {
		return "Merchant-Only (`RedeemWithBanker` via allowlisted realm; direct EOA `Redeem` blocked)"
	}
	return "Open (EOA `Redeem` or Merchant `RedeemWithBanker`)"
}

func renderSimulator(res *mux.ResponseWriter, req *mux.Request) {
	sym := req.GetVar("symbol")
	if !seriesBySymbol.Has(sym) {
		res.Write(ufmt.Sprintf("# Simulator: Series Not Found\n\nUnknown series `%s`.\n", sanitize.InlineText(sym)))
		return
	}
	units, err1 := strconv.ParseInt(req.GetVar("units"), 10, 64)
	delta, err2 := strconv.ParseInt(req.GetVar("delta"), 10, 64)
	if err1 != nil || units <= 0 {
		units = 100
	}
	if err2 != nil || delta < 0 {
		delta = 0
	}

	s := getSeries(sym)
	ro := banker.NewReadonlyBanker()
	pkgPath := realmPkgPath
	denom := chain.CoinDenom(pkgPath, sym)
	now := runtime.ChainHeight()
	targetHeight := now + delta
	q, err := banknote.Quote(s.Spec, units, targetHeight)

	var out strings.Builder
	out.WriteString(ufmt.Sprintf("# Zero-Gas Simulator: %s (`+%s` blocks)\n\n", sanitize.InlineText(s.Spec.Title), banknote.FormatInt(delta)))
	out.WriteString(ufmt.Sprintf(`<gno-button href="%s" label="Back to %s" variant="outline" /> <gno-button href="%s" label="+1,000 blk" variant="outline" /> <gno-button href="%s" label="+5,000 blk" variant="outline" /> <gno-button href="%s" label="+25,000 blk" variant="outline" />`,
		routeURL("s/"+sym),
		sym,
		routeURL(ufmt.Sprintf("sim/%s/%d/1000", sym, units)),
		routeURL(ufmt.Sprintf("sim/%s/%d/5000", sym, units)),
		routeURL(ufmt.Sprintf("sim/%s/%d/25000", sym, units)),
	))
	out.WriteString("\n\n")

	vault := ro.GetCoin(s.SubAddr, nativeDenom)
	supply := ro.TotalCoin(denom)
	out.WriteString(banknote.RenderNoteSVG(s.Spec, denom, vault, supply, targetHeight))
	out.WriteString("\n\n")
	if s.Spec.Mode == banknote.ModeDemurrage {
		out.WriteString(banknote.RenderDecayCurveSVG(s.Spec, targetHeight))
		out.WriteString("\n\n")
	}

	if err != nil {
		out.WriteString("Simulation error: " + sanitize.InlineText(err.Error()) + "\n")
	} else {
		out.WriteString("| Metric | Simulated Value |\n")
		out.WriteString("| --- | --- |\n")
		out.WriteString(ufmt.Sprintf("| Current Block | `#%s` |\n", banknote.FormatInt(now)))
		out.WriteString(ufmt.Sprintf("| Simulated Block | `#%s` (`+%s`) |\n", banknote.FormatInt(targetHeight), banknote.FormatInt(delta)))
		out.WriteString(ufmt.Sprintf("| Units Redeemed | %s %s |\n", banknote.FormatInt(units), sym))
		out.WriteString(ufmt.Sprintf("| Gross Backing | %s ugnot |\n", banknote.FormatInt(q.GrossBacking)))
		out.WriteString(ufmt.Sprintf("| Effective Rate | **%s** |\n", banknote.FormatBps(q.RateBps)))
		out.WriteString(ufmt.Sprintf("| Holder Payout | **%s ugnot** |\n", banknote.FormatInt(q.HolderPayout)))
		out.WriteString(ufmt.Sprintf("| Commons Vault Share | **%s ugnot** |\n", banknote.FormatInt(q.CommonsShare)))
		out.WriteString(ufmt.Sprintf("| Zero-Dust Check (`Holder + Commons == Gross`) | `%t` |\n", q.Expired || (q.HolderPayout+q.CommonsShare == q.GrossBacking)))
	}

	res.Write(out.String())
}

func renderAPIState(res *mux.ResponseWriter, req *mux.Request) {
	ro := banker.NewReadonlyBanker()
	pkgPath := realmPkgPath
	now := runtime.ChainHeight()

	var totalVault, totalCommons, totalSettled int64
	var sb strings.Builder
	sb.WriteString(`{"chainId":"` + escapeJSON(runtime.ChainID()) + `"`)
	sb.WriteString(`,"height":` + strconv.FormatInt(now, 10))
	sb.WriteString(`,"pkgPath":"` + escapeJSON(pkgPath) + `"`)
	sb.WriteString(`,"baseUrl":"` + escapeJSON(baseURL) + `"`)
	sb.WriteString(`,"kioskBaseUrl":"` + escapeJSON(kioskBaseURL()) + `"`)
	sb.WriteString(`,"series":[`)

	for i, sym := range seriesOrder {
		if i > 0 {
			sb.WriteByte(',')
		}
		s := getSeries(sym)
		denom := chain.CoinDenom(pkgPath, sym)
		vault := ro.GetCoin(s.SubAddr, nativeDenom)
		supply := ro.TotalCoin(denom)
		liability := supply * s.Spec.BackingPerUnit
		q1, _ := banknote.Quote(s.Spec, 1, now)

		totalVault += vault
		totalCommons += s.TotalCommonsPaid
		totalSettled += s.TotalKioskSettled

		sb.WriteString(`{"symbol":"` + escapeJSON(sym) + `"`)
		sb.WriteString(`,"title":"` + escapeJSON(s.Spec.Title) + `"`)
		sb.WriteString(`,"mode":` + strconv.Itoa(int(s.Spec.Mode)))
		sb.WriteString(`,"modeName":"` + escapeJSON(s.Spec.Mode.String()) + `"`)
		sb.WriteString(`,"modeLabel":"` + escapeJSON(s.Spec.Mode.Label()) + `"`)
		sb.WriteString(`,"denom":"` + escapeJSON(denom) + `"`)
		sb.WriteString(`,"issuer":"` + escapeJSON(s.Issuer.String()) + `"`)
		sb.WriteString(`,"subAddr":"` + escapeJSON(s.SubAddr.String()) + `"`)
		sb.WriteString(`,"commonsAddr":"` + escapeJSON(s.CommonsAddr.String()) + `"`)
		sb.WriteString(`,"backingPerUnit":` + strconv.FormatInt(s.Spec.BackingPerUnit, 10))
		sb.WriteString(`,"startHeight":` + strconv.FormatInt(s.Spec.StartHeight, 10))
		sb.WriteString(`,"expiryHeight":` + strconv.FormatInt(s.Spec.ExpiryHeight, 10))
		sb.WriteString(`,"floorBps":` + strconv.FormatInt(s.Spec.FloorBps, 10))
		sb.WriteString(`,"matchBps":` + strconv.FormatInt(s.Spec.MatchBps, 10))
		sb.WriteString(`,"merchantOnly":` + strconv.FormatBool(s.Spec.MerchantOnly))
		sb.WriteString(`,"maxSupply":` + strconv.FormatInt(s.Spec.MaxSupply, 10))
		sb.WriteString(`,"liveSupply":` + strconv.FormatInt(supply, 10))
		sb.WriteString(`,"vaultUgnot":` + strconv.FormatInt(vault, 10))
		sb.WriteString(`,"liabilityUgnot":` + strconv.FormatInt(liability, 10))
		sb.WriteString(`,"matchPoolUgnot":` + strconv.FormatInt(s.MatchPool, 10))
		sb.WriteString(`,"currentRateBps":` + strconv.FormatInt(q1.RateBps, 10))
		sb.WriteString(`,"expired":` + strconv.FormatBool(q1.Expired))
		sb.WriteString(`,"reclaimed":` + strconv.FormatBool(s.Reclaimed))
		sb.WriteString(`,"totalMinted":` + strconv.FormatInt(s.TotalMinted, 10))
		sb.WriteString(`,"totalRedeemed":` + strconv.FormatInt(s.TotalRedeemed, 10))
		sb.WriteString(`,"totalKioskSettled":` + strconv.FormatInt(s.TotalKioskSettled, 10))
		sb.WriteString(`,"totalCommonsPaid":` + strconv.FormatInt(s.TotalCommonsPaid, 10))
		sb.WriteString(`,"solvent":` + strconv.FormatBool(s.Reclaimed || vault >= liability+s.MatchPool))
		sb.WriteString(`,"merchants":[`)
		mi := 0
		s.Merchants.Iterate("", "", func(k string, _ any) bool {
			if mi > 0 {
				sb.WriteByte(',')
			}
			sb.WriteString(`"` + escapeJSON(k) + `"`)
			mi++
			return false
		})
		sb.WriteString(`]}`)
	}

	sb.WriteString(`],"totals":{"vaultUgnot":` + strconv.FormatInt(totalVault, 10))
	sb.WriteString(`,"commonsPaidUgnot":` + strconv.FormatInt(totalCommons, 10))
	sb.WriteString(`,"kioskSettledUgnot":` + strconv.FormatInt(totalSettled, 10))
	sb.WriteString(`},"activities":[`)
	for i, ev := range recentActivity {
		if i > 0 {
			sb.WriteByte(',')
		}
		sb.WriteString(`{"kind":"` + escapeJSON(ev.Kind) + `"`)
		sb.WriteString(`,"symbol":"` + escapeJSON(ev.Symbol) + `"`)
		sb.WriteString(`,"actor":"` + escapeJSON(ev.Actor.String()) + `"`)
		sb.WriteString(`,"units":` + strconv.FormatInt(ev.Units, 10))
		sb.WriteString(`,"ugnot":` + strconv.FormatInt(ev.Ugnot, 10))
		sb.WriteString(`,"height":` + strconv.FormatInt(ev.Height, 10) + `}`)
	}
	sb.WriteString(`]}`)

	res.Write(sb.String())
}
