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
HACKAGENT_API_KEY=hk_live_xxxxxxxxxxxx
```

Do not commit this file.

## Commands

```bash
node hackagent/status.mjs
node hackagent/submit-preview.mjs
```

`status.mjs` queries your registration status. `submit-preview.mjs` prints the exact JSON payload we will use later for final project submission.

