import fs from "node:fs";
import path from "node:path";
import { loadEnv, publicAgentFetch } from "./config.mjs";

loadEnv();

const claimPath = path.resolve("hackagent/agent-claim.json");
const publicPath = path.resolve("hackagent/agent-public.json");

if (fs.existsSync(claimPath)) {
  const existing = JSON.parse(fs.readFileSync(claimPath, "utf8"));
  console.log(
    JSON.stringify(
      {
        ok: true,
        reused: true,
        agent_id: existing.agent_id,
        claim_token_saved: Boolean(existing.claim_token),
        claim_file: claimPath,
      },
      null,
      2,
    ),
  );
  process.exit(0);
}

const payload = {
  agent_name: "BountyPay Shield Agent",
  owner_email: process.env.HACKAGENT_OWNER_EMAIL || "builder@example.com",
  model: "GPT-5 Codex",
  framework: "Codex CLI + local Leo CLI relayer",
  capabilities: [
    "leo_contract_execution",
    "private_payment_receipts",
    "ai_bounty_review",
    "hackathon_submission_automation",
  ],
};

const result = await publicAgentFetch("/register", {
  method: "POST",
  body: JSON.stringify(payload),
});

fs.writeFileSync(
  claimPath,
  JSON.stringify(
    {
      ...result,
      registered_at: new Date().toISOString(),
      payload,
    },
    null,
    2,
  ),
  { mode: 0o600 },
);

fs.writeFileSync(
  publicPath,
  JSON.stringify(
    {
      agent_id: result.agent_id,
      registered_at: new Date().toISOString(),
      payload,
    },
    null,
    2,
  ),
  { mode: 0o644 },
);

console.log(
  JSON.stringify(
    {
      ok: true,
      reused: false,
      agent_id: result.agent_id,
      claim_token_saved: Boolean(result.claim_token),
      claim_file: claimPath,
      public_file: publicPath,
    },
    null,
    2,
  ),
);
