import fs from "node:fs";
import path from "node:path";

const claimPath = path.resolve("hackagent/agent-claim.json");
if (!fs.existsSync(claimPath)) {
  throw new Error("Missing hackagent/agent-claim.json. Run register-agent.mjs first.");
}

const claim = JSON.parse(fs.readFileSync(claimPath, "utf8"));
console.log(
  JSON.stringify(
    {
      agent_id: claim.agent_id,
      claim_token_file: claimPath,
      next_step:
        "Open https://hackathon.xyz/my-agents, paste agent_id and claim_token from the local file, then click claim.",
      warning: "The claim_token is intentionally not printed here.",
    },
    null,
    2,
  ),
);
