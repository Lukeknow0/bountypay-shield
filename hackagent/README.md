# HackAgent API Helper

Event:

```text
e7ad6199-0078-42ee-9846-b82c385e4c0e
```

Payments track:

```text
cmc32o6d4z
```

## Setup

Create `.env.local` at the project root:

```bash
HACKAGENT_API_KEY=your_hackagent_api_key
```

Do not commit this file.

## Commands

```bash
npm run agent:register
npm run agent:bind-help
npm run agent:copy-id
npm run agent:copy-token
npm run agent:status
node hackagent/submit-preview.mjs
```

`register-agent.mjs` creates the HackAgent identity and stores the one-time claim token in `hackagent/agent-claim.json`. `status.mjs` queries your registration status. `submit-preview.mjs` prints the exact JSON payload we will use later for final project submission.

## Bind Agent in UI

Open:

```text
https://hackathon.xyz/my-agents
```

1. Run `npm run agent:copy-id`, paste into `Agent ID`.
2. Run `npm run agent:copy-token`, paste into `claim_token`.
3. Click `认领`.
