# MintMark: 2:45 Demo Video Script

Target: 2:45 (165 s), 1080p, English narration. Lead with the story, then the proof. Record the companion page (https://mintmark-app-seven.vercel.app), gnoweb on onyx-1, and one terminal.

Before recording: have Adena on onyx-1 with a little test GNOT. If Adena refuses the note denom at the kiosk, use the "Copy gnokey command" button and run it in the terminal instead; the result is the same.

| Time | On screen | Narration |
| --- | --- | --- |
| 0:00–0:20 | A tavern menu card: "Honey Mead: 500 brew". | "A guild wants to give its members drink vouchers. A sponsor pays half. The tavern wants real money, not an IOU. That's three parties who don't trust each other. MintMark is how they do it on Gno.land." |
| 0:20–0:45 | gnoweb `r/.../mintmark`: scroll the banknotes, open `:s/brew`. Point at the vault balance and the "covers every note" badge. | "Each voucher series is a real coin in the chain's bank, backed by GNOT in its own vault. This page is rendered by the realm itself. The vault balance and what holders are owed sit side by side, so anyone can check the backing." |
| 0:45–1:15 | Companion page: run the three-step tour. Mint brew with Adena, then show the wallet balance line with the new notes. | "I mint brew notes. The sponsor's pool pays half, so I pay half. The notes land in my wallet like any other coin." |
| 1:15–1:45 | Kiosk section: press **Pay … with Adena**, sign, then the new row in the receipts table. Show the shop address balance going up on gnoweb. | "Now I spend them. One transaction: my notes are burned and the tavern is paid in GNOT from the brew vault. No approve step. The tavern's payout address was set by the voucher issuer, so the kiosk can't send the money anywhere else." |
| 1:45–2:15 | Companion page: select `freigeld`, drag the block slider to the floor and past expiry. | "Some communities want money that moves. A freigeld note loses value over time until it reaches a floor, then holds that floor forever. What it loses goes to a commons address, not to the issuer. Someone minting late pays only what the note is worth then, and gets change back." |
| 2:15–2:35 | Terminal: `gno test ./p/banknote ./r/mintmark ./r/mintmark_kiosk` → 57 PASS; then `verify_local_gnodev.sh` ending in "ALL LOCAL GNODEV E2E CHECKS PASSED". | "Fifty-seven tests, including a property test that redeems in random orders and checks the vault always covers what's owed, and a full local chain run of every flow." |
| 2:35–2:45 | End card: companion URL, GitHub URL, gnoweb URL. | "MintMark: prepaid vouchers that are fully backed, pay out in one transaction, and can't be redirected. Links below." |

Notes for the recorder:
- onyx-1 runs v1. v1 also mints and pays in one transaction, so the 0:45–1:45 shots work there. Don't claim on camera that late minters get change, or that the kiosk cannot redirect payouts, on onyx-1 unless v2 has been deployed by then. Show those parts on local gnodev (`KEEP_NODE=1 ./scripts/verify_local_gnodev.sh`, then the page with `?network=local`).
- Keep the cursor still while narrating numbers. Zoom the browser to 125% so text is readable at 1080p.
