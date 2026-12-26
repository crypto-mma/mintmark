# Try MintMark

## 1. In the browser, no wallet

Open https://mintmark-app-seven.vercel.app. Pick a voucher, move the waiting time, and spend it. The page uses the rules and live state of the mainnet realm and sends nothing to the chain.

## 2. On gnoweb

These pages are rendered by the realms themselves:

- [All vaults](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2)
- [`freigeld`, the note that loses value](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:s/freigeld)
- [What 100 `freigeld` would pay later](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:sim/freigeld/100/2500)
- [`brew`, half paid by a sponsor](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:s/brew)
- [Kiosk menu and receipts](https://gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2)

## 3. Check the deployment

```bash
make verify
```

It needs `python3` and a network connection. It checks package status, compares the code on chain with this checkout, re-reads all 17 transactions, checks that every vault covers what it owes, and opens the public pages.

## 4. Buy a cup of water on mainnet

This spends real GNOT: 5,000 ugnot for the vouchers, plus gas and a storage deposit. Our own purchase locked 0.2945 GNOT as a deposit, so keep about 2 GNOT in the wallet. The code is not audited.

```bash
export MINTMARK="gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2"
export KIOSK="gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2"
export REMOTE="https://rpc.gno.land:443"

# Pay 5,000 ugnot; the sponsor adds 5,000; you receive 10 brew
gnokey maketx call -pkgpath "$MINTMARK" -func CoFundMint \
  -args "brew" -args "" -send 5000ugnot \
  -gas-fee 50000ugnot -gas-wanted 25000000 -max-deposit 1500000ugnot \
  -broadcast -chainid gnoland-1 -remote "$REMOTE" <your-key>

# Your vouchers are ordinary coins in your balance
gnokey query -remote "$REMOTE" bank/balances/<your-address>

# Spend them; the shop receives 10,000 ugnot
gnokey maketx call -pkgpath "$KIOSK" -func Buy \
  -args "water" -send "10/$MINTMARK:brew" \
  -gas-fee 50000ugnot -gas-wanted 25000000 -max-deposit 1500000ugnot \
  -broadcast -chainid gnoland-1 -remote "$REMOTE" <your-key>
```

Redeeming `brew` directly from a wallet is refused, because half of it is sponsor money.

The web page can send the same transactions through Adena. It asks Adena to switch to `gnoland-1` and stops if the wallet stays on another chain. We have not yet completed a mainnet `Buy` with Adena.

## 5. Run every flow locally

```bash
make e2e
```

This starts a temporary `gnodev` chain and runs all three kinds of notes, the refusals, and the open market. It needs `gno`, `gnodev` and `gnokey` v1.8.1 and spends nothing.

## Community

Have questions or want to share a voucher series? Join [Discord](https://discord.gg/DbSBFwc9TU) or follow updates on [Telegram](https://t.me/mintmark_gno).
