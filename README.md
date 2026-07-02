# BountyPay Shield

AI-assisted private bounty payout dApp on Aleo.

> Private by default, verifiable when needed.

BountyPay Shield helps hackathons, DAOs, and open-source bounty platforms review bounty claims, issue private Aleo payment receipts, prevent duplicate payouts, and let contributors selectively prove payment without revealing recipient or amount.

## Why This Matters

Public bounty payout systems expose too much information: contributor identity, payout amount, and payment history are often visible to everyone. Bounty operators still need public auditability, but contributors should not have to reveal sensitive payment details by default.

BountyPay Shield separates private payout data from public verification:

- AI reviews a bounty claim and produces a structured recommendation.
- A human admin approves the payout.
- The Aleo program creates a private `Receipt` record.
- Public verification confirms paid / not double paid without showing amount or recipient.
- The contributor can selectively disclose proof when needed.

## Demo Flow

The MVP frontend shows the full judging flow:

1. Submit a bounty claim.
2. Generate an AI review.
3. Admin approves payout.
4. Aleo mints a private receipt record.
5. Public verification shows paid / not double paid.
6. Contributor selectively discloses proof.
7. Receipt commitment verifies authenticity.
8. Duplicate payout is rejected.

## Architecture

```text
React UI
  -> Node.js demo relayer
  -> leo run CLI
  -> bountypay.aleo
```

Core code:

- Leo program: [`leo_contract/src/main.leo`](./leo_contract/src/main.leo)
- Backend API: [`backend/src/server.mjs`](./backend/src/server.mjs)
- Leo CLI runner: [`backend/src/leo-runner.mjs`](./backend/src/leo-runner.mjs)
- Frontend UI: [`frontend/src/main.jsx`](./frontend/src/main.jsx)

## What Works Now

- `leo build` passes with Leo 4.0.2.
- `leo run payout_bounty` creates a private receipt record.
- `leo run prove_paid` consumes a receipt record and returns a refreshed receipt.
- The backend parses Leo stdout records including `_nonce`.
- The UI can run the full demo in one click.
- Duplicate claim approval is rejected in the demo state.
- The UI exposes testnet readiness and live mapping lookup panels.
- The backend can query Aleo testnet explorer mappings.
- HackAgent registration helper scripts are included.

## Testnet Status

Testnet deployment is prepared but currently blocked by deployer funding.

- Program name `bountypay.aleo` appears available on testnet.
- Current deployer balance: `0` credits.
- Estimated deployment fee: `13.324012` credits.
- Funding target: at least `15` testnet credits.

Details: [`docs/testnet-status.md`](./docs/testnet-status.md)

Useful commands:

```bash
npm run aleo:balance
npm run aleo:deploy:print
npm run aleo:query:mapping -- bountypay.aleo paid_claims <claim_nullifier>
```

Broadcast is guarded and should only be run after funding is confirmed:

```bash
CONFIRM_ALEO_DEPLOY=bountypay.aleo npm run aleo:deploy:broadcast
```

## Run Locally

Create local environment:

```bash
cp .env.example .env.local
```

Fill Aleo demo private keys in `.env.local`, then run:

```bash
npm --prefix frontend install
npm run leo:build
npm run dev
```

Open:

- Frontend: `http://127.0.0.1:5174`
- Backend API: `http://127.0.0.1:8791/api/state`

## Verify

With the backend running:

```bash
npm run verify
```

Expected output includes:

```json
{
  "ok": true,
  "duplicateRejected": true
}
```

## Optional Real AI Review

The demo is stable without external AI keys. If you want live AI review, add one of these to `.env.local` before starting the backend:

```bash
OPENAI_API_KEY=...
# or
OPENROUTER_API_KEY=...
```

If the AI call fails or takes longer than 5 seconds, the backend falls back to the deterministic mock review for recording stability.

## HackAgent Helper

Registration status:

```bash
npm run agent:status
```

Agent binding helper:

```bash
npm run agent:register
npm run agent:copy-id
npm run agent:copy-token
```

Open `https://hackathon.xyz/my-agents` and paste the copied values.

## Boundary

This is an Aleo-powered dApp MVP with a backend relayer. The Leo record creation and record-consuming proof flow are real local `leo run` executions. Testnet deployment and live on-chain mapping persistence are the next milestone once the deployer is funded.

Do not submit the final hackathon project until the public repo, demo recording, testnet status, and submission copy are all ready.

## Submission Draft

See [`SUBMISSION_DRAFT.md`](./SUBMISSION_DRAFT.md).
