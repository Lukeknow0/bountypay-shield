import { EVENT_ID, hackagentFetch } from "./config.mjs";
import fs from "node:fs";

const payloadPath = process.argv[2];
if (!payloadPath) {
  throw new Error("Usage: node hackagent/submit-project.mjs payload.json");
}

const payload = JSON.parse(fs.readFileSync(payloadPath, "utf8"));
const result = await hackagentFetch(`/events/${EVENT_ID}/submit`, {
  method: "POST",
  body: JSON.stringify(payload),
});

console.log(JSON.stringify(result, null, 2));

