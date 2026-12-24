# MintMark: final demo video script (`mintmark-final-v3-1080p.mp4`, 1:47)

Published demo: **https://youtu.be/4r9Rd4ag7Tk** (1:47 1080p YouTube demo with English narration, calm BGM, and captions; `106.9s`, `1920x1080`, `30 fps`, H.264, SRT in `mintmark-final-v3-1080p.en.srt`, 16 cues). v3 shortens the opening AI hook from `7.8 s` to `2.9 s` so the live kiosk appears at `0:03`. The earlier `1:50` cut (`mintmark-final-1080p-nocaps.mp4` + `mintmark-final-1080p.en.srt`) stays available if a caption-free base is needed.

- **Recorded:** `2026-12-10 05:17 UTC` on live `onyx-1` (gnoweb, GnoScan, and the companion page at https://mintmark-app-seven.vercel.app).
- **Transactions shown (from the 2026-12-10 seed run, no new TX signed):**
  - Kiosk 1-Tx Buy TX `GCW4JvbQX0...` (block `1745624`, `2026-12-10 00:15:09 UTC`): `Buy("mead")` with 500 `brew` paying 500,000 ugnot to `g1az8...kldd`.
  - Late demurrage Mint TX `TfKb021ffL...` (block `1745637`, `2026-12-10 00:15:57 UTC`): `Mint("flash", 100)` with 100,000 ugnot taking 78,000 ugnot backing and refunding 22,000 ugnot.
- **Honest labelling:** Every screen-recording frame carries a live badge (`gnoweb`, `GnoScan`, or `Companion page · live on onyx-1 testnet · recorded 2026-12-10 05:17 UTC` or absolute TX UTC time); the opening `2.9 s` is labelled `AI-generated scene (Veo 3.1) · not a product shot`; the `freigeld` slider shot is labelled `computed (no TX)`.
- **GnoScan Events note:** Expand the **Events** tab on GnoScan to see note amounts and burn events, because GnoScan's Send field omits note amounts. `g17s7jujl8a5a6zlvhyyl6que3s5pja5rw03n4pj` is the `mintmark/v2` realm address. The video expands Events on both GnoScan shots.

| Time | On screen | Burned-in English caption (`mintmark-final-v3-1080p.en.srt`) |
| --- | --- | --- |
| 0:00 to 0:02.9 | AI-generated scene (Veo 3.1 Lite, 7.8 s clip at 2.7x speed, corner label `"AI-generated scene (Veo 3.1) · not a product shot"`): blank cream paper voucher burns in a brass dish on an oak tavern counter; three blank brass discs drop into the dish. | "MintMark: the note burns, the shop is paid. One transaction." |
| 0:03 to 0:17 | Live gnoweb `mintmark_kiosk/v2` (`onyx-1`, recorded `2026-12-10 05:17 UTC`): 3 orders, 1,250,000 ugnot paid to the shop; zoom to receipt #1 at block `1,745,624` (500 `brew` in, 500,000 ugnot out). | "A tavern kiosk realm on the onyx-1 testnet: 3 orders, 1,250,000 ugnot paid to the shop." / "Order 1, block 1,745,624: 500 brew in, 500,000 ugnot to the shop." |
| 0:17 to 0:45 | Live GnoScan Buy TX `GCW4JvbQX0...` (block `1745624`, TX of `2026-12-10 00:15:09 UTC`): `Success`, single call `Buy("mead")` with notes attached; **Events** expanded showing `TransferEvent` 500 `brew` buyer to kiosk realm, `TransferEvent` 500,000 ugnot from `brew` vault `g1ka7...p0z` to issuer-bound payout `g1az8...kldd`, and `MintMarkMerchantSettled` (`units: 500`, `payout: 500000`). | "Same order on GnoScan: one transaction, Success, block 1745624." / "One call, Buy(\"mead\"), with the notes attached. No approve step." / "Inside it, 500 brew go from the buyer to the kiosk realm..." / "...and 500,000 ugnot go from the brew vault to the shop's payout address." / "MintMark's event: 500 units settled, 500000 ugnot paid to g1az8...kldd." |
| 0:45 to 1:02 | Live gnoweb `mintmark/v2:s/brew`: vault `g1ka7...p0z` holds 1,750,000 ugnot (500,000 owed to holders + 1,250,000 sponsor pool, `SOLVENT`); Allowlisted Merchant Realms binds the kiosk's payout to `g1az8...kldd`. | "On gnoweb: the brew vault, g1ka7...p0z, is the one that paid." / "It holds 1,750,000: 500,000 owed to holders + 1,250,000 sponsor pool. SOLVENT." / "The issuer bound the kiosk's payout to g1az8...kldd. The kiosk can't change it." |
| 1:03 to 1:26 | Live companion page (https://mintmark-app-seven.vercel.app): reads the same realms over RPC (4 vaults, all 100%+ solvent); `freigeld` block slider dragged to a future block (`computed (no TX)`) hitting the 60% floor (60,000 ugnot to holder, 40,000 ugnot to commons). | "The companion page reads the same realms over RPC: 4 vaults, all 100%+ solvent." / "freigeld notes lose value over time. A future block, computed (no TX)..." / "...a note stops at its 60% floor: 60,000 to the holder, 40,000 to the commons." |
| 1:27 to 1:39 | Live GnoScan late-mint TX `TfKb021ffL...` (block `1745637`, TX of `2026-12-10 00:15:57 UTC`): `Mint("flash", 100)` with 100,000 ugnot attached; **Events** expanded showing `MintMarkNotesMinted` (`backing: 78000`, `refund: 22000`). | "A late mint on GnoScan: Mint(\"flash\", 100) with 100,000 ugnot attached." / "It took what the notes were worth then: 78,000 backing, 22,000 refunded." |
| 1:39 to 1:47 | Typeset end card: MintMark, one-line summary, companion URL, GitHub URL, `onyx-1` realm path, and `"Testnet only (onyx-1). Activity so far comes from the team's own wallets. Not audited."` | *(end card text only)* |

See [VIDEO_FIRST_30S.md](VIDEO_FIRST_30S.md) for the opening 30-second breakdown.

---

### Earlier 2:45 draft (not used for submission)

This file originally drafted a 2:45 (165 s) cut with a live Adena payment and terminal test run (`gno test` 57 PASS + `verify_local_gnodev.sh`). The published v3 cut (https://youtu.be/4r9Rd4ag7Tk, 1:47 / 106.9s 1080p YouTube demo with English narration, calm BGM, and captions) supersedes that draft using existing `onyx-1` seed transactions, recorded at `1440x810` DPR `8/3` so gnoweb block numbers do not wrap.
