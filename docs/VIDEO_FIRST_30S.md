# MintMark: the first 30 seconds of the demo video

The opening shows money moving before it explains anything. Everything on screen is live on onyx-1 (v2, namespace `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2`). The rest of the video follows [DEMO_SCRIPT_165S.md](DEMO_SCRIPT_165S.md) from its 0:45 mark.

Setup before recording:

- Browser at 125% zoom, 1080p. Two tabs: the companion page (https://mintmark-app-seven.vercel.app) and the kiosk on gnoweb (`https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2`).
- A funded onyx-1 key with at least 10 `brew` notes. Use Adena if it accepts the note denom; otherwise use the copyable `gnokey` command in a terminal split beside the browser.
- Note the "Paid to shops" figure on the companion page before you start, so the jump is visible.

| Time | On screen | Narration |
| --- | --- | --- |
| 0:00–0:05 | Kiosk on gnoweb, cursor on **Cup of Water — 10 brew**. "Completed 1-Tx Orders" and "Instant Merchant Payout" are in view. | "This tavern takes vouchers. Watch the payout number." |
| 0:05–0:13 | Press **Pay 10 brew** (Adena) or run `gnokey maketx call ... -func Buy -args "water" -send "10/gno.land/r/.../mintmark/v2:brew"`. Sign. | "One transaction. I send ten brew notes to the kiosk." |
| 0:13–0:20 | Reload the kiosk page: order count +1, payout +10,000 ugnot, a new row in the receipts. | "The notes are burned, and the tavern got paid ten thousand ugnot in the same transaction. No approve step, no invoice." |
| 0:20–0:26 | Switch to the companion page, "Paid to shops" has gone up; the `brew` banknote shows **SOLVENT 100%+**. | "The money came out of the brew voucher's own vault, and the vault still covers every note left." |
| 0:26–0:30 | Hold on the page title. | "This is MintMark: prepaid vouchers on Gno.land that are fully backed and pay out in one transaction." |

Rules for this segment:

- Only show what happens on screen in that take. If the payment is done with `gnokey` because Adena refused the denom, don't say "with my wallet".
- The kiosk item id for Cup of Water is `water`; check the kiosk's "CLI 1-Tx Checkout Commands" section for the exact command before recording.
- Don't mention numbers that are not on screen.
