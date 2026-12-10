# MintMark: the first 30 seconds of `mintmark-final-v3-1080p.mp4`

The opening shows money moving before explaining architecture. Every product frame is recorded live from `onyx-1` (v2, namespace `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2`) at **`2026-12-10 05:17 UTC`**, using the existing seed purchase at block `1745624` (no new transaction was signed). v3 (1:45) shortens the AI hook from 7.8 s to 2.9 s so the live kiosk appears at 0:03; everything after the hook is the same recording as the 1:50 cut. The full shot list is in [DEMO_SCRIPT_165S.md](DEMO_SCRIPT_165S.md).

Recording specs:

- 1920×1080, 30 fps, English captions burned in (no voice). v3 captions are also in `mintmark-final-v3-1080p.en.srt`; there is no caption-free v3 yet.
- Live pages captured at 1440×810 DPR 8/3 (3840×2160 source frames) so gnoweb receipt block numbers stay on one line and zoom callouts remain sharp.
- Every live frame is badged with the source and UTC timestamp; the 0:00–0:02.9 hook is explicitly labelled as AI-generated (Veo 3.1).

| Time | On screen | Burned-in English caption |
| --- | --- | --- |
| 0:00–0:02.9 | AI hook (`AI-generated scene (Veo 3.1) · not a product shot`), the 7.8 s clip played at 2.7× speed: a blank cream paper voucher burns in a brass dish on an oak tavern counter and three blank brass discs drop into the dish. No UI, text, or numbers inside the footage. | "MintMark: the note burns, the shop is paid. One transaction." |
| 0:02.6–0:12 | Live gnoweb kiosk (`mintmark_kiosk/v2`, badged `recorded 2026-12-10 05:17 UTC`): top KPIs show **3 orders** and **1,250,000 ugnot** paid to the shop. | "A tavern kiosk realm on the onyx-1 testnet: 3 orders, 1,250,000 ugnot paid to the shop." |
| 0:12–0:17 | Live gnoweb kiosk receipts table: zoom to receipt #1 at block **1,745,624** (`Honey Mead`, 500 `brew` in, 500,000 ugnot out). | "Order 1, block 1,745,624: 500 brew in, 500,000 ugnot to the shop." |
| 0:17–0:22 | Live GnoScan for Buy TX `GCW4JvbQX0…` (badged `TX of 2026-12-10 00:15:09 UTC`): status **Success**, block **1745624**. | "Same order on GnoScan: one transaction, Success, block 1745624." |
| 0:22–0:28 | GnoScan message details: single call `Buy("mead")` with notes attached, then the expanded **Events** tab (`0:28–0:45`: `TransferEvent` 500 `brew` buyer → kiosk, 500,000 ugnot vault → `g1az8…kldd`, and `MintMarkMerchantSettled`). | "One call, Buy(\"mead\"), with the notes attached. No approve step." |

Notes:

- Every number in the captions is asserted directly against the live page text logged during recording.
- Expand the **Events** tab on GnoScan to see note amounts and burn events — GnoScan's Send field omits note amounts, and `g17s7jujl8a5a6zlvhyyl6que3s5pja5rw03n4pj` is the `mintmark/v2` realm address.
- **Note on the earlier draft:** An earlier draft of this opening planned a fresh live `Buy("water")` (`10 brew` → `10,000 ugnot`) transaction. The final cut keeps the same "money moves first, only what is on screen" rule using the already-confirmed block `1745624` seed purchase so no extra testnet transaction was needed; if a live narrated take is recorded later, run `Buy("water")` first and re-run the kiosk segment.
