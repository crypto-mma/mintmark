# Try MintMark in 60 Seconds

Three ways to inspect and interact with MintMark on Onyx Testnet (`onyx-1`) or locally on `gnodev`.

> onyx-1 runs **v2** at `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2` (paths end in `/v2`). v1 stays on chain at `g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7` as history. On v2, `Mint` takes a third argument, the number of units (`-args "freigeld" -args "" -args "100"`), and charges the current value with change refunded.

## 1. Browse Live on Gnoweb (Zero Setup)

Open the deployed realms directly in your browser (rendered natively on-chain, zero backend):

- **Vaults & Banknote Gallery**: `https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2`
- **Demurrage Series (`freigeld`)**: `https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:s/freigeld`
- **Co-Funded Series (`brew`)**: `https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:s/brew`
- **Future Block Simulator (no gas)**: `https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:sim/freigeld/100/2500`
- **Tavern Kiosk (one-transaction checkout)**: `https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2`

## 2. Companion Explorer & Demurrage Scrubber (`web/`)

Open https://mintmark-app-seven.vercel.app, or serve `web/` locally:

```bash
python3 -m http.server 8080 --directory web
```

- Queries `https://rpc.onyx.testnets.gno.land:443` directly via ABCI `vm/qrender` (`:api/state`).
- Drag the **Simulated Block Height** slider to see exact `BigInt` holder payout vs. Commons Vault share update live.
- Click **Connect Adena** to mint (`Mint` / `CoFundMint`, paid in `ugnot`) and to pay at the kiosk (**Pay with Adena** sends the notes with `Buy`). Every action also has a copyable `gnokey` command.

## 3. End-to-End 1-Tx Native Coin Flow via `gnokey`

Fund a testnet key from `https://faucet.gno.land` (`onyx-1`), then run:

```bash
export DEPLOY_ADDR="g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2"
export MINTMARK="gno.land/r/${DEPLOY_ADDR}/mintmark/v2"
export KIOSK="gno.land/r/${DEPLOY_ADDR}/mintmark_kiosk/v2"
export REMOTE="https://rpc.onyx.testnets.gno.land:443"

# 1) Co-fund mint 500 brew notes (pay 250,000 ugnot; sponsor pool matches 250,000 ugnot)
gnokey maketx call -pkgpath "$MINTMARK" -func CoFundMint \
  -args "brew" -args "" -send 250000ugnot \
  -gas-fee 100000ugnot -gas-wanted 25000000 \
  -broadcast -chainid onyx-1 -remote "$REMOTE" <your-key>

# 2) Confirm native consensus coin in your bank balance
gnokey query -remote "$REMOTE" "bank/balances/<your-g1-addr>"

# 3) Verify anti-arbitrage guard: direct EOA Redeem on brew is rejected
gnokey maketx call -pkgpath "$MINTMARK" -func Redeem \
  -args "brew" -send "100/${MINTMARK}:brew" \
  -gas-fee 100000ugnot -gas-wanted 25000000 \
  -broadcast -chainid onyx-1 -remote "$REMOTE" <your-key>
# -> aborts: "series is merchant-only; redeem via allowlisted kiosk"

# 4) Spend 500 brew at Tavern Kiosk in ONE transaction (zero approve())
#    The issuer-bound shop payout receives 500,000 ugnot in the same tx.
gnokey maketx call -pkgpath "$KIOSK" -func Buy \
  -args "mead" -send "500/${MINTMARK}:brew" \
  -gas-fee 100000ugnot -gas-wanted 25000000 \
  -broadcast -chainid onyx-1 -remote "$REMOTE" <your-key>
```

## 4. Run v2 Locally

```bash
export GNOROOT=<path to a gno v1.8.1 checkout>
KEEP_NODE=1 ./scripts/verify_local_gnodev.sh     # deploys v2, seeds, checks, leaves gnodev up
python3 -m http.server 8080 --directory web
# open http://localhost:8080/?network=local  (the page finds mintmark/v2 automatically)
```
