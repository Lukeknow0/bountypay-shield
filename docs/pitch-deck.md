# Pitch Deck Outline

## Slide 1 - BountyPay Shield

AI-assisted private bounty payouts on Aleo.

Tagline: Private by default, verifiable when needed.

## Slide 2 - Problem

Open bounty payouts expose too much:

- contributor identity
- payout amount
- payment history
- duplicate payment disputes

## Slide 3 - Product

BountyPay Shield lets hackathons, DAOs, and open-source programs:

- review bounty claims with AI
- approve payouts manually
- issue private Aleo receipts
- verify paid status publicly
- prevent duplicate payouts

Core workflow:

```text
claim -> AI review -> admin approve -> private receipt -> public proof
```

## Slide 4 - Why Aleo

This needs both privacy and verification:

- private record for receipt ownership and amount
- public nullifier for paid status
- public commitment for receipt authenticity
- selective proof when contributor wants to disclose

The product is not just a normal payment app. It needs payment facts to be auditable without making the whole payout graph public.

## Slide 5 - Demo Flow

1. Submit claim
2. AI review
3. Admin approve
4. Private receipt minted
5. Public verify
6. Selective proof
7. Duplicate reject

## Slide 6 - Architecture

React UI + Node.js relayer + Leo program.

Current MVP uses local `leo run`; testnet deploy preflight is complete and blocked only by deployer funding.

Public read path is already wired through Aleo testnet explorer mapping queries.

## Slide 7 - Current Status

Done:

- Leo build
- private receipt record creation
- record-consuming `prove_paid`
- duplicate rejection
- one-click demo
- HackAgent registration helper
- testnet readiness panel
- live mapping query panel

Next:

- fund deployer
- deploy to testnet
- query live mapping
- record final demo

## Slide 8 - Demo Evidence

Show:

- private receipt record
- public nullifier verified
- commitment verified
- selective proof disclosed
- duplicate claim rejected
- testnet status and mapping query

## Slide 9 - Ask / Closing

BountyPay Shield makes privacy-preserving payment verification practical for hackathons, DAOs, and contributor ecosystems.
