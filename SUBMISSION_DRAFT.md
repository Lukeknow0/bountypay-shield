# BountyPay Shield Submission Draft

## Project Name

BountyPay Shield

## Track

Payments

## Repository

https://github.com/Lukeknow0/bountypay-shield

## One-liner

AI-assisted private bounty payout dApp on Aleo: private receipts by default, public verification when needed.

## Short Description

BountyPay Shield helps hackathons, DAOs, and open-source bounty platforms review bounty claims, issue private Aleo payment receipts, prevent duplicate payouts, and let contributors selectively prove payment without revealing recipient or amount.

## Problem

Public bounty payout systems expose too much information: contributor identity, payout amount, and payment history are often visible to everyone. At the same time, bounty operators still need a public way to prove that a claim has been paid and cannot be paid twice.

## Solution

BountyPay Shield separates private payout data from public verification:

- AI reviews a bounty claim and produces a structured recommendation.
- A human admin approves the payout.
- The Aleo program issues a private receipt record to the contributor.
- Public verification can confirm a claim was paid and not duplicated.
- The contributor can selectively disclose proof when needed.

## Why Aleo

Aleo is the right fit because this workflow needs private records plus public verification. The amount and recipient should stay private, while the paid/nullifier/proof status should remain verifiable. This is exactly the "private by default, verifiable when needed" pattern.

## What Works Now

- React demo UI for the full claim-to-proof workflow.
- Node.js relayer backend.
- Leo program compiled with Leo 4.0.2.
- `leo run payout_bounty` creates a private receipt record.
- `leo run prove_paid` consumes the receipt and returns a refreshed receipt.
- Duplicate claim approval is rejected in the demo state.
- One-click full demo for recording.
- Testnet readiness panel queries live explorer state.
- Chain mapping query panel is wired for `paid_claims`, `receipt_commitments`, and `disclosed_proofs`.
- Testnet deployment preflight completed; current blocker is deployer funding.

## Technical Boundary

The current MVP is an Aleo-powered dApp with a demo-mode backend relayer. The Leo record creation and record-consuming proof flow are real local `leo run` executions. Testnet deployment and live on-chain mapping persistence are the next milestone.

Current testnet preflight:

- Program name `bountypay.aleo` appears available.
- Deployer balance is `0` credits.
- Estimated deploy fee is `13.324012` credits.
- Funding target is at least `15` credits.

Once funded, the final submission should add:

- deployment transaction ID
- payout transaction ID
- proof transaction ID
- explorer link or mapping query output

## Demo Flow

1. Submit a GitHub bounty claim.
2. Run AI Review.
3. Admin approves payout.
4. Aleo mints a private receipt record.
5. Public verify shows paid / not double paid.
6. Contributor generates selective proof.
7. Receipt commitment verifies authenticity.
8. Duplicate approval is rejected.

## Repository Commands

```bash
npm --prefix frontend install
npm run leo:build
npm run backend
npm --prefix frontend run dev -- --host 127.0.0.1
```

Open:

```text
http://127.0.0.1:5174
```

## Final Submission Note

Do not submit this draft as final until README, demo video, testnet evidence, and public project links are complete.
