# Try MintMark in 60 seconds

Four ways to inspect and verify MintMark on Onyx Testnet (`onyx-1`) or locally on `gnodev`.

> `onyx-1` runs **v2** at `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2` (paths end in `/v2`). v1 stays on chain at `g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7` as history. On v2, `Mint` takes a third argument, the number of units (`-args "freigeld" -args "" -args "100"`), and charges the current value with change refunded.

## 0. Verify live onyx-1 in 10 seconds (no wallet or gno binary)

```bash
make verify
# or directly:
./scripts/verify_onyx_live.sh
```

This checks all three live v2 packages via `vm/qpkgmeta_json`, verifies the 3 deploy TXs and 4 lifecycle proof TXs (including event payouts and refunds), confirms all four vaults report `"solvent": true` and `>= 3` kiosk receipts via `:api/state`, and checks HTTP 200 on gnoweb and Vercel.

## 1. Browse live on gnoweb (zero setup)

Open the deployed realms directly in your browser (rendered natively on chain, zero backend):

- **Vaults & Banknote Gallery**: `https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2`
- **Demurrage Series (`freigeld`)**: `https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:s/freigeld`
- **Co-Funded Series (`brew`)**: `https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:s/brew`
- **Future Block Simulator (no gas)**: `https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark/v2:sim/freigeld/100/2500`
- **Tavern Kiosk (one-transaction checkout)**: `https://onyx.testnets.gno.land/r/g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2/mintmark_kiosk/v2`

## 2. Companion explorer and demurrage scrubber (`web/`)

Open https://mintmark-app-seven.vercel.app (no login or wallet required to inspect vaults, scrub future blocks, or view kiosk receipts), or serve `web/` locally:

```bash
python3 -m http.server 8080 --directory web
```

- Queries `https://rpc.onyx.testnets.gno.land:443` directly via ABCI `vm/qrender` (`:api/state`).
- Drag the **Simulated Block Height** slider to see exact `BigInt` holder payout vs. already-decayed Commons share update live.
- Click **Connect Adena** to mint (`Mint` / `CoFundMint`, paid in `ugnot`) or pay at the kiosk (`Buy`, paid in note denoms). Real Chrome Adena signing is verified live on `onyx-1` for `Mint` (`freigeld`, `grant`) and `CoFundMint` (`brew`); Adena kiosk `Buy` with custom realm denoms is not yet confirmed on chain, and every action also has a verified, copyable `gnokey` command.

## 3. End-to-end 1-Tx native coin flow via `gnokey`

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

## 4. Run v2 locally

```bash
export GNOROOT=<path to a gno v1.8.1 checkout>
make test                                        # gno lint + 57 tests
make bench                                       # live onyx-1 gas + 57 tests -> bench/results.json
KEEP_NODE=1 ./scripts/verify_local_gnodev.sh     # deploys v2, seeds, checks, leaves gnodev up
python3 -m http.server 8080 --directory web
# open http://localhost:8080/?network=local  (the page finds mintmark/v2 automatically)
```
