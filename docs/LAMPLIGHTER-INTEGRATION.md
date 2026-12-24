# MintMark x Lamplighter (`mintmark_keeper/v1`, `mintmark_sponsor/v1`)

Status: code, 18 unit tests and a local end-to-end run are done. **Not deployed to mainnet.**

[Lamplighter](https://github.com/sontrh/lamplighter) is an on-chain job scheduler. A realm registers a job, anyone pays oil (GNOT) into it, and whoever runs it when it is due earns the reward. Two small realms connect it to the `mintmark/v2` already on mainnet, which needs no change:

- **Keeper:** a job that sweeps a demurrage series' accrued GNOT to its commons address.
- **Sponsor:** turns MintMark vouchers into oil for a job.

Both import the live registry, `gno.land/r/g1zjumaghw5cgzhyj46eygvd452p6the6n56dppx/lamplighter/registry/v2`. We compared its mainnet source with the Lamplighter repository at commit `2f56fe4`: the `.gno` files are identical.

## Keeper

| Function | Notes |
| --- | --- |
| `Open(symbol, firstDue, interval, reward, minSweep) uint64` | Operator only. Registers a sweep job and returns its ID. `interval` 0 means run once. A `firstDue` in the past means now |
| `Close(id)` | Operator only. Cancels the job and refunds its oil to the operator |
| `JobInfo(id)`, `Operator()` | Read only |

The operator is the MintMark team wallet, set in the code. The sweep itself needs no permission: `mintmark/v2` lets anyone call `SweepCommons` and pays only the series' own commons address.

**Too little to sweep is an error.** If a run would move less than `minSweep`, the callback returns an error, not `nil`. `Exec` then panics and the whole transaction reverts: the oil stays, the job stays due, and a bot that simulates first pays nothing. The callback also refuses any caller but the registry, and any job this realm did not open.

**A repeating job needs `minSweep` of at least its reward.** `SweepCommons` also moves GNOT that someone sent straight to the vault. With a low `minSweep`, a runner could send that little, run the job and keep the larger reward, at every interval until the oil is gone. `Open` refuses such a job, so each reward paid puts at least as much into the commons. A job that runs once (`interval` 0) may go lower, because it can lose one reward at most.

**There is no `ReclaimExpired` job.** `mintmark/v2` allows only the issuer to reclaim, and the issuer of `grant`, `freigeld` and `brew` is a wallet, so a job for them would always fail. It becomes possible in two cases: the keeper creates a series itself, which also needs a function to send the reclaimed GNOT on, or a later MintMark version opens the call to anyone.

## Sponsor

| Function | Notes |
| --- | --- |
| `Sponsor(symbol, id) int64` | Direct wallet call with vouchers of one series attached. Returns the ugnot credited to the job |
| `JobAddress(id)`, `RegistryAddress()` | The two addresses an issuer passes to `AddMerchant` |
| `Accepts(symbol, id) bool` | Whether the issuer has accepted this job |

1. The issuer accepts one job: `mintmark.AddMerchant(symbol, JobAddress(id), RegistryAddress())`.
2. A holder calls `Sponsor(symbol, id)` with vouchers attached.
3. The realm redeems them as that job. `mintmark/v2` burns them and pays the registry directly.
4. In the same call the realm runs `registry.Credit(id, paid)` for exactly that amount. If the registry refuses, everything reverts and the holder keeps the vouchers.

With a co-funded series such as `brew`, a sponsor fills the pool with `TopUpMatchPool`, holders buy vouchers at a discount, and their choice of job decides where the pool goes. The realm never holds GNOT and has no admin. To pay GNOT straight into a job, use the registry's own `Fund`.

**Why the issuer accepts each job.** A job's owner can cancel it and take the oil. If any job were accepted, someone could buy half-price vouchers, spend them on their own job, cancel it and keep the full backing. Accepting a job therefore means trusting its owner, as with a shop. `RemoveMerchant` withdraws it.

**Check the reward too, not only the owner.** The reward goes to whoever calls `Exec`, and that can be the person who bought the vouchers at half price: they fill the job, run it and keep the reward. Accept only a job whose reward is close to what a run costs, and which runs only when there is real work to do.

**Do not send GNOT to a `JobAddress`.** It only identifies the job. No function can return coins sent there.

## Reward and storage deposit

Storage costs 100 ugnot per byte on mainnet. `mintmark/v2` records each paid sweep in a list that keeps 20 entries. Until the list is full, each sweep adds about 1,200 bytes, and the wallet that runs the job pays the deposit.

| Per run, measured locally | List still filling | List full |
| --- | ---: | ---: |
| Storage deposit | 1,223 bytes = 0.1223 GNOT | 11 bytes = 0.0011 GNOT |
| Gas at 1 ugnot per 1,000 | 17,010,188 = 0.0170 GNOT | 20,876,954 = 0.0209 GNOT |
| Total cost to the runner | 0.1393 GNOT | 0.0220 GNOT |
| Reward to set | **0.2 GNOT** (`RewardWhileListFills`) | **0.05 GNOT** (`RewardOnceListFull`) |
| Left for the runner | 0.0607 GNOT | 0.0280 GNOT |

The mainnet list held 7 entries on Dec 24, 2026. The author of Lamplighter raised their mainnet bot's deposit limit to 0.2 GNOT for these runs. A job's reward is fixed, so to change it, `Close` the job and `Open` a new one. No redeploy is needed.

**Run `freigeld` once or twice, not on a schedule.** At height 2,505,711 it had 4,160 ugnot to sweep, and it will release 40,000 in total by the end of its decay. One run costs more than that. A regular schedule needs a much larger series: with the 0.05 GNOT reward, at least 50,000 ugnot must build up between runs.

## Mainnet deploy

Not run yet. It needs the owner's approval to spend GNOT.

| Step | Measured locally |
| --- | --- |
| Deploy keeper | 34,744,778 gas, 1.3473 GNOT deposit |
| Deploy sponsor | 35,344,158 gas, 1.0033 GNOT deposit |
| `Open` one job | 13,918,801 gas, 0.8936 GNOT deposit; `Close` returned 0.8893 |
| `Sponsor` | 21,994,205 gas, 0.1210 GNOT deposit |

Keep about 4 GNOT in the operator wallet for both deploys and one job.

```bash
REMOTE=https://rpc.gno.land:443
ME=g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2
REGISTRY=gno.land/r/g1zjumaghw5cgzhyj46eygvd452p6the6n56dppx/lamplighter/registry/v2
TX=(-gas-fee 60000ugnot -gas-wanted 45000000 -broadcast -chainid gnoland-1 -remote "$REMOTE")

gnokey maketx addpkg -pkgpath gno.land/r/$ME/mintmark_keeper/v1 -pkgdir r/mintmark_keeper \
  -max-deposit 2000000ugnot "${TX[@]}" <your-key>
gnokey maketx addpkg -pkgpath gno.land/r/$ME/mintmark_sponsor/v1 -pkgdir r/mintmark_sponsor \
  -max-deposit 1500000ugnot "${TX[@]}" <your-key>
```

Wait until both packages are active before calling them.

### First job: one sweep of `freigeld`

| Parameter | Value | Why |
| --- | --- | --- |
| `symbol` | `freigeld` | The only demurrage series on mainnet |
| `firstDue` | `0` | Due at once |
| `interval` | `0` | Runs once |
| `reward` | `200000` | 0.2 GNOT while the list fills |
| `minSweep` | `1000` | Below what has accrued. Check it again on the day |

```bash
gnokey maketx call -pkgpath gno.land/r/$ME/mintmark_keeper/v1 -func Open \
  -args freigeld -args 0 -args 0 -args 200000 -args 1000 -max-deposit 1200000ugnot "${TX[@]}" <your-key>

# JOB is the ID that Open returned.
gnokey maketx call -pkgpath $REGISTRY -func Fund -args $JOB -send 200000ugnot \
  -max-deposit 100000ugnot "${TX[@]}" <your-key>
```

Anyone can now run it. Add `-simulate only` first to see whether it would pass:

```bash
gnokey maketx call -pkgpath $REGISTRY -func Exec -args $JOB -max-deposit 200000ugnot "${TX[@]}" <any-key>
```

After the run, `Close` the job to get its storage deposit back.

### Second job: paid with vouchers

`Open` another job with the same parameters once more than 1,000 ugnot has accrued again, and pay for it with vouchers instead of `Fund`. The holder first needs 200 `brew`: 100,000 ugnot buys them, and the sponsor pool adds the other 100,000 (it held 490,000 at height 2,505,882).

Do not send GNOT to `$JOB_ADDRESS` in any of these steps. No function can return it.

```bash
# The holder mints 200 brew.
gnokey maketx call -pkgpath gno.land/r/$ME/mintmark/v2 -func CoFundMint \
  -args brew -args "" -send 100000ugnot -max-deposit 200000ugnot "${TX[@]}" <holder-key>

# The issuer accepts the job. Both addresses are on /r/$ME/mintmark_sponsor/v1:job/$JOB
gnokey maketx call -pkgpath gno.land/r/$ME/mintmark/v2 -func AddMerchant \
  -args brew -args $JOB_ADDRESS -args $REGISTRY_ADDRESS -max-deposit 1000000ugnot "${TX[@]}" <issuer-key>

# The holder pays for the job.
gnokey maketx call -pkgpath gno.land/r/$ME/mintmark_sponsor/v1 -func Sponsor \
  -args brew -args $JOB -send "200/gno.land/r/$ME/mintmark/v2:brew" -max-deposit 200000ugnot "${TX[@]}" <holder-key>
```

200 `brew` are worth exactly one 0.2 GNOT reward, the most a job that runs once can hold.

## Test checklist

Done locally (`make test`, `make e2e`):

- [x] A stranger runs a due job, the commons is paid and the oil becomes the reward
- [x] Only the operator can open or close a job; bad parameters are refused
- [x] A repeating job with `minSweep` below its reward is refused, also on a real node; at the reward, a runner who fills the vault gains nothing
- [x] The callback refuses direct calls and unknown job IDs
- [x] Below `minSweep` on a real node: the run fails, 200,000 ugnot of oil is kept, the job is still due, the commons is unchanged
- [x] `Sponsor` credits exactly what the vouchers redeem for, including a decayed demurrage series, and leaves nothing unaccounted in the registry
- [x] Refused: a job the issuer has not accepted, a payout other than the registry, other coins, calls through a realm, cancelled jobs, expired vouchers
- [x] The second job above on a real node: 100,000 ugnot mints 200 `brew`, they fill the job, and the job runs
- [x] A credit the registry refuses on a real node: the holder still has every voucher

To do on mainnet, after approval:

- [ ] Run `make test`, `make e2e` and `make verify` on the release commit
- [ ] Deploy both packages and wait until they are active
- [ ] Read `freigeld`'s accrued amount and the length of `recentActivity` from `:api/state`; set `minSweep` and `reward`
- [ ] Open and fund the first job; simulate `Exec`
- [ ] Someone else runs it. Check the commons address received the sweep and record the transaction
- [ ] Mint 200 `brew`, then run one job paid with them
- [ ] Close both jobs and check the deposits came back
- [ ] Add both packages to `scripts/verify_mainnet_live.sh` and the README's deployed-code table
