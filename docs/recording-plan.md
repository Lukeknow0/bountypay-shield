# Recording Plan

Goal: produce a 3-5 minute demo video after testnet funding/deployment or, if funding is still blocked, a clearly labeled local Leo execution demo.

## Demo URL

```text
http://127.0.0.1:5174
```

## Recording Flow

1. Start with title: `BountyPay Shield - AI-assisted private bounty payouts on Aleo`.
2. Click `Reset`.
3. Show the problem: bounty payouts expose contributor, amount, and history.
4. Click `Run Full Demo`.
5. Explain the AI review card.
6. Explain `payout_bounty`: Leo creates a private `Receipt` record.
7. Show the receipt record fields and `_nonce`.
8. Explain public verification cards:
   - paid / not double paid
   - receipt commitment
   - selective proof
9. Click `Try Duplicate Approve` and show rejection.
10. Open `Testnet Readiness` and show:
    - program status
    - deployer balance
    - funding shortfall
11. Open `Chain Mapping Query`, query the current claim nullifier, and explain the result.
12. Close with testnet status:
    - if deployed: show mapping value and transaction evidence
    - if not deployed: explain deploy preflight is complete and funding is the remaining blocker

## Testnet-Funded Version

Capture these exact shots:

- `npm run aleo:balance` showing at least `15` credits.
- `npm run aleo:deploy:print` showing the fee estimate.
- Deployment transaction ID after explicit approval.
- Frontend `Testnet Readiness` showing program deployed.
- `Chain Mapping Query` returning a value for `paid_claims`.
- Duplicate approval rejection.

## Funding-Blocked Version

If faucet funding is not ready, label the video honestly:

```text
Demo-mode relayer using real Leo record execution; testnet deployment pending funding.
```

Capture these exact shots:

- `npm run leo:build` passing.
- `npm run verify` passing.
- Frontend one-click full demo.
- Private receipt record with `_nonce`.
- `prove_paid` proof disclosed.
- `Try Duplicate Approve` rejection.
- `Testnet Readiness` showing balance and shortfall.
- `Chain Mapping Query` returning `null` before deployment.

## Key Lines

```text
Private by default, verifiable when needed.
```

```text
The public can verify that a claim was paid without seeing who received the payout or how much they received.
```

```text
AI helps review the claim, but Aleo provides the privacy and verification layer.
```

## Do Not Say

- Do not claim the program is deployed until it is deployed.
- Do not claim live mapping persistence until explorer returns values.
- Do not call the AI layer zkML. It is an assistant for claim review, not the privacy primitive.
