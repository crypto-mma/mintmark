# DoraHacks BUIDL Submission Draft — MintMark

> **Naming Compliance (Section 8)**: Project name `MintMark` (`p/banknote`, `r/mintmark`, `r/mintmark_kiosk`) does not contain `"Gno"` or imply official affiliation.

## BUIDL Title
**MintMark**

## One-Line Tagline
100%-backed programmable native banknotes with isolated `cur.Sub` vaults, Silvio Gesell demurrage, and 1-Tx approval-free merchant settlement on Gno.land.

## Category
DeFi / Public Goods / Native Payments Infrastructure

## Detailed Description (Paste-Ready)

### Problem
DAO grants, event meal stipends, and community vouchers on-chain usually rely on map-based token contracts (ERC20/GRC20). That creates three structural headaches:
1. **Two-transaction checkout friction & allowance risk**: Every user must `Approve()` before a merchant contract can call `TransferFrom()`.
2. **Co-mingled treasury risk**: Multiple voucher campaigns sitting inside one contract address share blast radius if any single campaign's accounting has a bug.
3. **Passive hoarding & subsidy arbitrage**: Unspent grants sit idle forever, and sponsor-matched vouchers can be cashed out directly unless merchant settlement is enforced on-chain.

### Solution — Built Specifically for Gno `v1.8.1`
MintMark combines four Gno-native primitives into one cohesive monetary protocol:
- **First-Class Native Coins (`BankerTypeRealmIssue`)**: Every series mints `/gno.land/r/<addr>/mintmark:<symbol>` directly in the consensus bank module (`bank/balances`), transferable with standard `MsgSend`.
- **Isolated Sub-Realm Vaults (`cur.Sub("s/" + symbol)`)**: Each currency series locks its `ugnot` backing in its own derived sub-realm bank account, giving VM-level isolation across series.
- **1-Tx Approval-Free Merchant Checkout (`BankerTypeOriginSend`)**: Buyers attach native notes directly to `mintmark_kiosk.Buy` via `-send`. The kiosk creates a non-persistable `BankerTypeOriginSend` banker and calls `mintmark.RedeemWithBanker`, which verifies `banker.IsCanonical(ob)` and the merchant allowlist, burns the notes from `cur.Address()`, and settles `ugnot` straight to the merchant inside the same transaction.
- **Deterministic On-Chain Engraving & Proof of Reserves (`p/nt/svg/v0`)**: Every Gnoweb page checks `ReadonlyBanker.GetCoin(subAddr, "ugnot")` against `TotalCoin(denom) * BackingPerUnit` and renders a Guilloché SVG banknote, consensus solvency bar, and demurrage curve with zero backend.

### Three Monetary Modes
1. **Expiring Grant (`grant`)**: 100% `ugnot`-backed notes with block-height expiry; unredeemed backing returns cleanly to the issuer after expiry.
2. **Gesell Demurrage (`freigeld`)**: Linear holding decay down to `FloorBps` over `[StartHeight, ExpiryHeight)`. Exact 128-bit integer arithmetic (`HolderPayout + CommonsShare == GrossBacking`, zero rounding dust) routes every decayed `ugnot` to the series Commons Vault—both on live redemptions and on post-expiry reclaim.
3. **Co-Funded Merchant Note (`brew`)**: Users pay `(10000 - MatchBps)/10000` and a sponsor match pool supplies the remainder to reach 100% backing. Strictly `MerchantOnly` to block direct EOA self-arbitrage while settling 1-Tx at allowlisted kiosks.

### Verification & Testing
- **50 passing `gno test` suites** across `p/banknote` (13), `r/mintmark` (28 including 13 adversarial security tests), and `r/mintmark_kiosk` (9 cross-realm E2E tests), zero `gno lint` warnings.
- **Live on Onyx Testnet (`onyx-1`)** (`vm/qpkgmeta_json` `"status":"live"` on blocks `#1715392`, `#1715394`, `#1715395`) with all 3 core modes seeded (`grant` +700k blk, `freigeld` +500k blk, `brew` 50:50 Co-Funded) plus a completed `flash` demurrage + `ReclaimExpired` lifecycle:
  - 1-Tx approval-free Co-Funded Kiosk checkout (`500 brew` -> `500,000 ugnot` instant merchant settlement): TX `FlwiQLX3aru0PueeyHdW44SjwkhmRfJ5AKjH13OJ6Ls=` (`#1715447`)
  - Mid-window Demurrage `Redeem` (`164,000 ugnot` holder + `36,000 ugnot` Commons Vault, 0 dust): TX `tymSU7CD9viAr9ssLcSSEzsqM4qjQeu+dFakskLuUHA=` (`#1715465`)
  - Post-expiry `ReclaimExpired` (`120,000 ugnot` Commons decay share + `180,000 ugnot` issuer floor, 0 dust): TX `8Z+MNBvBEj0yTbqiZgTbH6T4vAVjK8EGGCHu1fMWD8k=` (`#1715479`)
- **Zero-Backend Companion SPA (`web/`)** querying `https://rpc.onyx.testnets.gno.land:443` ABCI `vm/qrender` directly with an interactive `BigInt` demurrage block scrubber.

## Links (Fill Final URLs Before Submit)
- **Onyx-1 Main Realm**: `https://onyx.testnets.gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark`
- **Onyx-1 Kiosk Realm**: `https://onyx.testnets.gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark_kiosk`
- **Onyx-1 Pure Package**: `https://onyx.testnets.gno.land/p/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/banknote`
- **Onyx-1 Live JSON State**: `https://onyx.testnets.gno.land/r/g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7/mintmark:api/state`
- **GitHub Repository**: _`<insert public GitHub repo URL after push>`_
- **Companion Web App (GitHub Pages)**: _`<insert GitHub Pages URL>`_
- **Demo Video (<= 3 min, 1080p)**: _`<insert YouTube URL + GitHub Release mp4 backup>`_

## Pre-Submission JD Checklist (`[UI 확인 필요]`)
- [ ] Confirm logged-in DoraHacks Gnome Tavern terms have no Korea-specific restriction and note KYC deadline.
- [ ] Confirm 1st-place retention multiplier cap (3-month & 6-month milestones) on DoraHacks detail page.
- [ ] Verify all links (GitHub, Onyx Gnoweb, GitHub Pages, YouTube) return HTTP 200 in an incognito browser window.
- [ ] Submit at least 24 hours before deadline (**2026-12-18 10:00 KST / 01:00 UTC**).
