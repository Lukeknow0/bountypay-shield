# Architecture

```mermaid
flowchart LR
  Contributor["Contributor"] --> UI["React Demo UI"]
  Admin["Admin"] --> UI
  UI --> API["Node.js API / Demo Relayer"]
  API --> AI["Mock / LLM Review"]
  API --> CLI["leo run CLI"]
  CLI --> Leo["bountypay.aleo"]
  API --> Explorer["Aleo Testnet Explorer API"]
  API --> Store["JSON Demo Store"]
  UI --> Verify["Public Verify Panel"]
  Store --> Verify
  Explorer --> Verify
```

## Components

- `frontend/`: React UI for claim submission, AI review, approval, private receipt display, proof generation, and public verification.
- `backend/`: Node.js API and demo relayer.
- `leo_contract/`: Aleo Leo program.

## Privacy Model

- Admin sees contributor, PR, amount, and AI report.
- Public sees only paid status, receipt commitment status, and disclosed proof status.
- Contributor holds the private receipt record in demo JSON form.

## Current Execution Mode

The backend relayer calls `leo run` locally:

```text
payout_bounty -> private Receipt record
prove_paid -> consumes Receipt and returns refreshed Receipt
```

This confirms record creation and record input handling. Testnet execution is intentionally separated as the next milestone.

## Chain Read Path

The app already queries live Aleo testnet explorer endpoints for readiness and mapping values:

```text
GET /api/testnet/status
GET /api/testnet/mapping/:program/:mapping/:key
```

This means the demo can show two separate facts:

- The Leo privacy workflow is working locally through real `leo run` record execution.
- The public verification path is ready to read live testnet mappings once deployment is funded.

## Testnet Mapping Query Path

The backend includes a testnet mapping query endpoint:

```text
GET /api/testnet/mapping/:program/:mapping/:key
```

Example after deployment:

```text
/api/testnet/mapping/bountypay.aleo/paid_claims/123field
```

Supported mappings:

- `paid_claims`: proves a claim nullifier has been paid once.
- `receipt_commitments`: proves a private receipt JSON matches a public commitment.
- `disclosed_proofs`: proves a contributor selectively disclosed payment proof.
