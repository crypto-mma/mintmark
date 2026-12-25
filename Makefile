.PHONY: verify test bench e2e

PKGS = ./p/banknote ./r/mintmark ./r/mintmark_kiosk ./r/mintmark_market ./r/mintmark_keeper ./r/mintmark_sponsor ./r/wrapped_claim ./examples/accept_vouchers

# Read-only check of the live gnoland-1 deployment: package status, source match,
# TXs, solvency, and URLs (python3 only, no wallet or gno binary needed).
verify:
	./scripts/verify_mainnet_live.sh

# Lint and run all 94 Gno unit, invariant, and security tests (requires gno v1.8.1).
test:
	gno lint $(PKGS)
	gno test -v $(PKGS)

# Reproduce bench/results.json from live gnoland-1 TXs and gno test -v.
bench:
	./bench/bench.sh

# Full local gnodev end-to-end verification across all 3 modes and failure guards.
e2e:
	./scripts/verify_local_gnodev.sh
