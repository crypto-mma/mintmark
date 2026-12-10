# Deploying MintMark v2 to onyx-1

v1 stays live at the old namespace `g1lnrej8vxhu9ru63xn43y5qyv88w83ay34t7lx7`. v2 deploys from a new key:

| | |
| --- | --- |
| gnokey key | `mintmark-deploy-2` (password in the macOS Keychain, service `mintmark-gnokey`, account `mintmark-deploy-2`) |
| Address / namespace | `g1exf7u85fux9at7j369vf5q7ttrtd7h594km8a2` |
| Chain | `onyx-1`, RPC `https://rpc.onyx.testnets.gno.land:443` |
| Faucet | https://faucet.gno.land (choose onyx-1) |
| v2 paths | `gno.land/p/<addr>/banknote/v2`, `gno.land/r/<addr>/mintmark/v2`, `gno.land/r/<addr>/mintmark_kiosk/v2` |

## Budget (measured)

Package deploys were measured on a local gnodev with the same storage price as onyx-1 (`vm:p:storage_price` = 100 ugnot/byte on both):

| Step | Gas used | Gas limit in script | Storage fee | Gas fee | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| `banknote/v2` | 70.6M | 80M | 3.21 GNOT | 0.50 GNOT | 3.71 GNOT |
| `mintmark/v2` | 137.6M | 180M | 6.29 GNOT | 1.00 GNOT | 7.29 GNOT |
| `mintmark_kiosk/v2` | 50.3M | 100M | 2.33 GNOT | 0.60 GNOT | 2.93 GNOT |
| **Deploy subtotal** | | | | | **≈ 13.9 GNOT** |
| Seed: storage growth (from the v1 seed, 16 storing calls) | | | ≈ 5.0 GNOT | | |
| Seed: gas fees (~19 calls × 0.1 GNOT) | | | | ≈ 1.9 GNOT | |
| Seed: GNOT locked or paid out (brew pool 2.0, mints 3.6, shop payouts 0.75 to the merchant address; part comes back via redeems) | | | | | ≈ 5–6 GNOT |
| **Full deploy + seed** | | | | | **≈ 26 GNOT → ask for 30** |

20 GNOT covers the deploy and part of the seed, not the full seed. `deploy_v2_newkey.sh` refuses to start below `MIN_UGNOT` (default 30 GNOT).

## Run

```bash
export GNOROOT=<gno v1.8.1 checkout>        # needed by gno lint/test
./scripts/deploy_v2_newkey.sh              # preflight: key, Keychain, password, balance, tests, free paths
DEPLOY=1 ./scripts/deploy_v2_newkey.sh     # preflight, then deploy_onyx.sh + seed_onyx.sh
SEED_ONLY=1 ./scripts/deploy_v2_newkey.sh  # once vm/qpkgmeta_json says "live": seed only
```

onyx-1 parks a new package as `inert` until a package approver enables it, so the seed inside the `DEPLOY=1` pass fails at its first query. On Dec 10 all three packages went live within about a minute; then `SEED_ONLY=1` ran the full seed. Results: [MEASUREMENTS.md §3b](MEASUREMENTS.md#3b-v2-on-onyx-1).

The deploy script rewrites the namespace inside `p/` and `r/` to the new address before deploying (that edit is meant to be committed). The seed signs every step with the same key (issuer and patron) and binds the shop payout to the v1 patron address, which only receives.

## Post-deploy checklist

1. `vm/qpkgmeta_json` shows `"status":"live"` for all three v2 paths (the deploy script prints this).
2. The seed log ends with final balances, and these steps behaved as expected:
   - step 10: direct `Redeem` of brew was rejected;
   - step 15: the late mint emitted a `refund`;
   - step 17: `ReclaimExpired(flash)` was rejected;
   - step 18: the redeem after expiry paid the 60% floor.
3. gnoweb returns 200 for `/r/<addr>/mintmark/v2`, its pages `:s/grant`, `:s/freigeld`, `:s/brew` and `:api/state`, and for `/r/<addr>/mintmark_kiosk/v2`.
4. `:api/state` reports every series `"solvent":true`.
5. Commit the namespace rewrite in `p/` and `r/` (tests already pass under it, checked by the preflight).
6. Repoint the companion page:
   - `web/app.js`: the default `deployAddr` and the onyx `DEMO_SNAPSHOT` paths;
   - `web/index.html`: the namespace input value.
   Then redeploy to Vercel and confirm the status line says `read from mintmark/v2`.
7. Update the docs:
   - README: the judges' links point to v2, and the deployment table says v2 is live;
   - MEASUREMENTS: add a v2 onyx-1 section with TX hashes from the logs;
   - TRY-IT and the submission draft: links.
   Keep the v1 links as history.
8. Retake `docs/screenshots/` on onyx-1 v2 (done Dec 10).
9. One Adena payment at the kiosk on v2 (by hand), to settle the open wallet question.
