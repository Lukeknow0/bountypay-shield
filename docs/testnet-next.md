# Testnet Next Milestone

The local MVP is complete enough for a demo. To strengthen the hackathon submission, the next technical milestone is testnet proof.

## Goal

Deploy a minimal version of `bountypay.aleo` to Aleo testnet and show at least one public transaction or mapping query in the demo.

## Work Items

1. Confirm deployer account has testnet credits.
2. Run `leo deploy` for `bountypay.aleo`.
3. Replace local-only proof labels with deployed program ID and transaction IDs.
4. Query public mapping status from Aleo RPC / explorer where supported.
5. Keep the current local relayer as fallback for recording stability.

Current preflight details are tracked in [testnet-status.md](./testnet-status.md).

## Current Implementation Support

- Backend endpoint: `GET /api/testnet/status`
- Backend endpoint: `GET /api/testnet/mapping/:program/:mapping/:key`
- Frontend panel: `Testnet Readiness`
- Frontend panel: `Chain Mapping Query`
- CLI: `npm run aleo:query:mapping -- bountypay.aleo paid_claims <claim_nullifier>`

## Fallback

If deployment is blocked by faucet, RPC, or account funding, keep local `leo run` as the main demo and clearly label it:

```text
Demo-mode relayer using real Leo record execution; testnet deployment pending.
```
