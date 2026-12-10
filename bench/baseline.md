# Baseline: Two-Transaction Token Checkout

MintMark compares its single-transaction merchant checkout against the standard allowance-based token checkout pattern:

1. **ERC-20 (`approve` + `transferFrom`)**: Defined in [EIP-20](https://eips.ethereum.org/EIPS/eip-20). A buyer first signs `approve(merchant, amount)` to grant an allowance, then signs a second transaction calling the merchant contract, which invokes `transferFrom(buyer, merchant, amount)`.
2. **GRC-20 on Gno.land (`Approve` + `TransferFrom`)**: Implemented in Gno's standard token package [gno.land/p/nt/grc20](https://github.com/gnolang/gno/tree/v1.8.1/examples/gno.land/p/nt/grc20). Because GRC-20 balances live inside realm storage rather than the consensus bank module, a separate merchant realm cannot pull coins attached to a call without an allowance step or a custom callback.

**MintMark on Gno.land (`BankerTypeRealmIssue` + `BankerTypeOriginSend`)**:
- Notes are issued as native bank coins via [`chain/banker`](https://github.com/gnolang/gno/tree/v1.8.1/gnovm/stdlibs/chain/banker) (`BankerTypeRealmIssue`).
- The buyer attaches notes directly to `mintmark_kiosk.Buy` in 1 transaction.
- The kiosk passes a non-persistable `BankerTypeOriginSend` banker to `mintmark.RedeemWithBanker`, which burns the notes and pays `ugnot` to the issuer-bound shop address in the same transaction.
- Transaction count drops from 2 (`Approve` + `Buy`) to 1 (`Buy`), and no persistent allowance is ever granted to a merchant realm.
