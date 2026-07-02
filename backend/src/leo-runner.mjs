import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { leoDir, logDir } from "./config.mjs";
import { extractRecords } from "./receipt-parser.mjs";

fs.mkdirSync(logDir, { recursive: true });

export function runLeo(functionName, inputs, privateKey, timeoutMs = 15000) {
  const started = Date.now();
  const args = [
    "run",
    "--private-key",
    privateKey,
    "--network",
    "testnet",
    functionName,
    ...inputs,
  ];

  return new Promise((resolve, reject) => {
    execFile(
      "leo",
      args,
      {
        cwd: leoDir,
        timeout: timeoutMs,
        maxBuffer: 1024 * 1024 * 5,
        encoding: "utf8",
      },
      (error, stdout, stderr) => {
        const executionTime = Number(((Date.now() - started) / 1000).toFixed(2));
        const result = {
          ok: !error,
          command: `leo ${args.map(maskPrivateKey).join(" ")}`,
          stdout,
          stderr,
          records: extractRecords(stdout),
          executionTime,
        };

        const logName = `${Date.now()}-${functionName}.json`;
        fs.writeFileSync(path.join(logDir, logName), JSON.stringify(result, null, 2));

        if (error) {
          const wrapped = new Error(stderr || stdout || error.message);
          wrapped.result = result;
          reject(wrapped);
          return;
        }

        resolve(result);
      },
    );
  });
}

function maskPrivateKey(value) {
  if (String(value).startsWith("APrivateKey")) return "APrivateKey***";
  return value;
}
