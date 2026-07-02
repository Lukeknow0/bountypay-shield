# Aleo Testnet Status

Last checked: 2026-07-03

## Current State

- Program name `bountypay.aleo` is not found on testnet, so the namespace appears available.
- The local deploy transaction can be generated with `leo deploy --print`.
- Deployment is currently blocked by testnet credits.

## Deployer Balance

```text
Address: aleo10zt2d7gm8y06swtqq9603w92khju9a8y9kr7vk5t5pa85ka6psxqrmwnnl
Balance: 0u64 = 0 credits
```

## Deployment Cost Estimate

`leo deploy --print` estimated:

```text
Transaction Storage: 3.046000 credits
Program Synthesis:   0.276012 credits
Namespace:           10.000000 credits
Constructor:         0.002000 credits
Total Fee:           13.324012 credits
```

Minimum practical funding target: **15 credits**.

## Commands

Check balance:

```bash
npm run aleo:balance
```

Print deploy transaction without broadcasting:

```bash
npm run aleo:deploy:print
```

Broadcast after funding is confirmed:

```bash
CONFIRM_ALEO_DEPLOY=bountypay.aleo npm run aleo:deploy:broadcast
```

Query mapping after deployment:

```bash
npm run aleo:query:mapping -- bountypay.aleo paid_claims <claim_nullifier>
```

The frontend also includes:

- `Testnet Readiness`: program presence, deployer balance, and funding shortfall.
- `Chain Mapping Query`: direct explorer lookup for `paid_claims`, `receipt_commitments`, and `disclosed_proofs`.

## Deployment Gate

Do not broadcast until all checks are true:

- [ ] `npm run leo:build` passes.
- [ ] `npm run verify` passes.
- [ ] `npm run aleo:balance` shows at least `15` credits.
- [ ] `npm run aleo:deploy:print` still estimates a payable fee.
- [ ] User explicitly approves broadcasting.

## Evidence To Capture After Deployment

- Program ID: `bountypay.aleo`
- Deployment transaction ID
- One payout transaction ID
- One proof transaction ID
- Explorer query result for `paid_claims`
- Explorer query result for `disclosed_proofs`

## Next Action

Fund the deployer address with at least 15 Aleo testnet credits, then broadcast deployment.
