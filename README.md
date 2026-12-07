# MintMark

100%-backed programmable native banknotes on Gno.land (`onyx-1`), built on `v1.8.1` realm-issued consensus coins (`BankerTypeRealmIssue`), isolated sub-realm vaults (`cur.Sub`), and single-transaction approval-free merchant settlement (`BankerTypeOriginSend`).

## Why Native Banknotes Instead of GRC20

Standard token realms store balances in an `avl.Tree` map and require two transactions (`Approve` then `TransferFrom`) plus persistent allowance risk before a merchant realm can accept payment.

MintMark uses four `v1.8.1` primitives together so every currency series is a first-class coin in the consensus bank module:

1. **First-class native coins (`BankerTypeRealmIssue`)**: Each series mints `/gno.land/r/<addr>/mintmark:<symbol>` directly into user bank accounts. Notes transfer with standard `MsgSend` and appear in `gnokey query bank/balances`.
2. **Per-series vault isolation (`cur.Sub("s/" + symbol)`)**: Each series locks its `ugnot` collateral in its own derived sub-realm bank account. Series A's redemption or expiry logic cannot reach Series B's reserves at the VM bank keeper level.
3. **1-Tx approval-free checkout (`BankerTypeOriginSend`)**: A buyer sends native notes directly to `mintmark_kiosk.Buy` in one transaction (`-send "500/gno.land/r/.../mintmark:brew"`). The kiosk creates a non-persistable `BankerTypeOriginSend` banker and passes it to `mintmark.RedeemWithBanker`, which verifies `banker.IsCanonical(ob)` and the merchant allowlist, burns the notes from `cur.Address()`, and pays `ugnot` straight to the merchant inside the same transaction.
4. **Consensus-level proof of reserves (`NewReadonlyBanker`)**: Every `Render()` compares live `ro.GetCoin(subAddr, "ugnot")` against `ro.TotalCoin(denom) * BackingPerUnit` and engraves a deterministic SVG banknote, reserve bar, and demurrage curve using `p/nt/svg/v0`.

## Three Monetary Modes

| Mode | Rule | Target Use Case |
| --- | --- | --- |
| `ModeExpiring` (`1`) | 100% `ugnot` backed until `ExpiryHeight`; issuer reclaims unredeemed backing after expiry. | DAO builder stipends, hackathon meal vouchers, time-boxed grants. |
| `ModeDemurrage` (`2`) | Linear Silvio Gesell holding decay from `100%` to `FloorBps` over `[StartHeight, ExpiryHeight)`. Every decayed `ugnot` (including integer division remainder) routes to `CommonsAddr`. | Velocity-encouraging community currencies that fund a shared commons vault. |
| `ModeCoFunded` (`3`) | User pays `(10000 - MatchBps) / 10000` and a sponsor match pool supplies the rest to reach 100% backing. Strictly `MerchantOnly` to block self-arbitrage. | Local merchant subsidies, matched civic vouchers, guild perks. |

### Zero-Dust Accounting Invariants

- All math in `p/banknote` uses pure integer arithmetic (`int64` with 128-bit `math/bits` intermediates—no floating point).
- Before expiry: `HolderPayout + CommonsShare == units * BackingPerUnit` holds to the exact `ugnot`.
- After expiry on `ModeDemurrage`: `ReclaimExpired` computes the accrued decay share `(10000 - FloorBps)` of any unredeemed supply and transfers it to `CommonsAddr` before returning the remaining floor share to the issuer.
- Non-custodial burn-only: `RemoveCoin` is only ever called on `cur.Address()` for notes explicitly sent in the active transaction; no admin function can burn coins from a holder's account.

## Architecture

```text
+-------------------------------------------------------------------+
| p/<addr>/banknote   (Pure stateless package)                      |
|  - Spec validation & int64 overflow guards                        |
|  - Quote / CoFundUnitsForPayment / ReclaimSplit (zero-dust math)  |
|  - Guilloche SVG banknote, decay curve & solvency bar (p/nt/svg)  |
+---------------------------------+---------------------------------+
                                  | imported by
                                  v
+-------------------------------------------------------------------+
| r/<addr>/mintmark   (Main currency & vault realm)                 |
|  - cur.Sub("s/" + sym) isolated ugnot vault per series            |
|  - BankerTypeRealmIssue -> /gno.land/r/<addr>/mintmark:<sym>      |
|  - CreateSeries / Mint / CoFundMint / Redeem / RedeemWithBanker   |
|  - ReclaimExpired / TopUpMatchPool / AddMerchant / Quote          |
|  - Multi-page Gnoweb UI + :sim/... + :api/state JSON              |
+---------------------------------+---------------------------------+
                                  ^
                                  | 1-Tx cross(cur) + BankerTypeOriginSend
                                  | (non-persistable, canonical-checked)
+-------------------------------------------------------------------+
| r/<addr>/mintmark_kiosk   (Composable merchant checkout realm)    |
|  - Buy(itemID) accepts native notes via -send (zero approve())    |
|  - Instant ugnot settlement to merchant + on-chain receipt ledger |
+-------------------------------------------------------------------+
                                  ^
                                  | ABCI vm/qrender (:api/state)
+-------------------------------------------------------------------+
| web/   (Zero-backend static Companion SPA)                        |
|  - Direct Onyx-1 RPC queries, live demurrage scrubber, Adena/CLI  |
+-------------------------------------------------------------------+
```

## Live Onyx-1 Deployment

> Namespace: `g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7` (`onyx-1`) — exact live TX hashes, block heights, and gas measurements are tracked in [docs/MEASUREMENTS.md](docs/MEASUREMENTS.md).

- Pure package: `gno.land/p/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/banknote`
- Main realm: `https://onyx.testnets.gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark`
- Tavern Kiosk realm: `https://onyx.testnets.gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark_kiosk`

## Repository Layout

```text
.
├── gnowork.toml                  # Local Gno workspace (p/banknote, r/mintmark, r/mintmark_kiosk)
├── p/banknote/                   # Pure package: rules, zero-dust math, SVG engraving, 13 tests
├── r/mintmark/                   # Main realm: vaults, issuance, redemption, Gnoweb UI, 28 tests
├── r/mintmark_kiosk/             # Composable 1-Tx merchant checkout realm, 9 tests
├── web/                          # Zero-backend static explorer & demurrage block scrubber
├── scripts/                      # deploy_onyx.sh, seed_onyx.sh, verify_local_gnodev.sh
├── docs/                         # TRY-IT.md, MEASUREMENTS.md, DEMO_SCRIPT_165S.md, submission draft
└── .github/workflows/ci.yml      # Gno v1.8.1 lint + full test suite
```

## Running Tests & Local Node

Requires Go and Gno `v1.8.1` (`gno`, `gnokey`, `gnodev`).

```bash
# Lint and run all 50 unit, invariant, and adversarial security tests
gno lint ./p/banknote ./r/mintmark ./r/mintmark_kiosk
gno test -v ./p/banknote ./r/mintmark ./r/mintmark_kiosk

# Run full local gnodev E2E verification (3 modes, anti-arbitrage check, 1-Tx Kiosk Buy, gnoweb 200 OK)
./scripts/verify_local_gnodev.sh
```

To inspect the Companion SPA locally:

```bash
python3 -m http.server 8080 --directory web
# Open http://localhost:8080
```

See [docs/TRY-IT.md](docs/TRY-IT.md) for step-by-step Onyx-1 interaction commands (`gnokey`, Gnoweb, and Adena).

## Known Limitations & Design Notes

- **Custom native denom UI in browser wallets**: `Mint` and `CoFundMint` send standard `ugnot` and work directly with Adena `DoContract`. Sending realm-qualified native coin denoms (`/gno.land/r/<addr>/mintmark:<sym>`) for `Redeem` and `mintmark_kiosk.Buy` is natively supported by `gnokey maketx call -send` and `gnoweb` `txlink.SetSend`, while some browser wallet signing dialogs may not yet render custom slash/colon denoms. Every Gnoweb page and the Companion SPA provide exact 1-click copy `gnokey` commands alongside transaction links.
- **Direct vault donations**: If a third party sends `ugnot` directly to a `cur.Sub` address outside `Mint`, consensus solvency checks (`vault >= required`) remain green and `ReclaimExpired` accounts for and sweeps excess funds to the issuer upon expiry so no `ugnot` is permanently stranded.

## License

[MIT](LICENSE)
