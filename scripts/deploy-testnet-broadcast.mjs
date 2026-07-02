import { spawnSync } from "node:child_process";
import { accounts, leoDir } from "../backend/src/config.mjs";

if (process.env.CONFIRM_ALEO_DEPLOY !== "bountypay.aleo") {
  throw new Error(
    "Refusing to broadcast. Set CONFIRM_ALEO_DEPLOY=bountypay.aleo after funding the deployer.",
  );
}

const endpoint =
  process.env.ALEO_ENDPOINT || "https://api.explorer.provable.com/v1";

const args = [
  "deploy",
  "--yes",
  "--broadcast",
  "--private-key",
  accounts.admin.privateKey,
  "--network",
  "testnet",
  "--endpoint",
  endpoint,
  "--path",
  leoDir,
];

const result = spawnSync("leo", args, {
  cwd: process.cwd(),
  encoding: "utf8",
  maxBuffer: 1024 * 1024 * 20,
});

const combined = `${result.stdout || ""}\n${result.stderr || ""}`;
const redacted = combined.replace(/APrivateKey1[^\s"]+/g, "APrivateKey1***");
process.stdout.write(redacted);

process.exit(result.status ?? 1);
