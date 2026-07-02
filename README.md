# BountyPay Shield

AI-assisted private bounty payout dApp on Aleo.

The MVP uses a demo-mode Node.js relayer to call `leo run` for the Aleo program. The frontend shows the full judging flow:

1. Submit a bounty claim.
2. Generate an AI review.
3. Admin approves payout.
4. Aleo mints a private receipt record.
5. Public verification shows paid / not double paid.
6. Contributor selectively discloses proof.
7. Receipt commitment verifies authenticity.
8. Duplicate payout is rejected.

## Run

```bash
npm --prefix frontend install
npm run leo:build
npm run backend
npm --prefix frontend run dev -- --host 127.0.0.1
```

Open:

- Frontend: `http://127.0.0.1:5174`
- Backend API: `http://127.0.0.1:8791/api/state`

## Verify CLI chain

With the backend running:

```bash
npm run verify
```

## Boundary

This is an Aleo-powered dApp MVP with a backend relayer. The Leo record creation and record-consuming proof flow are real local `leo run` executions. Testnet deployment and live mapping persistence are the next milestone.

## Submission Draft

See [SUBMISSION_DRAFT.md](./SUBMISSION_DRAFT.md).
