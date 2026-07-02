import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const claimPath = path.resolve("hackagent/agent-claim.json");
const claim = JSON.parse(fs.readFileSync(claimPath, "utf8"));

spawnSync("pbcopy", { input: claim.agent_id });
console.log(`Copied agent_id to clipboard: ${claim.agent_id}`);
