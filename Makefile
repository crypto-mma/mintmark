.PHONY: verify test bench e2e

# 10-second read-only verification of live onyx-1 v2 packages, TXs, solvency, and URLs (no wallet or gno binary needed).
verify:
	./scripts/verify_onyx_live.sh

# Lint and run all 57 Gno unit, invariant, and security tests (requires gno v1.8.1).
test:
	gno lint ./p/banknote ./r/mintmark ./r/mintmark_kiosk
	gno test -v ./p/banknote ./r/mintmark ./r/mintmark_kiosk

# Reproduce bench/results.json from live onyx-1 TXs and gno test -v.
bench:
	./bench/bench.sh

# Full local gnodev end-to-end verification across all 3 modes and failure guards.
e2e:
	./scripts/verify_local_gnodev.sh
