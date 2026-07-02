import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const rootDir = path.resolve(__dirname, "../..");
export const leoDir = path.join(rootDir, "leo_contract");
export const dataDir = path.join(rootDir, "backend/data");
export const logDir = path.join(rootDir, "backend/logs");
export const statePath = path.join(dataDir, "state.json");

export const accounts = {
  admin: {
    privateKey:
      process.env.ADMIN_PRIVATE_KEY ||
      "APrivateKey1zkp5wvamYgK3WCAdpBQxZqQX8XnuN2u11Y6QprZTriVwZVc",
    address:
      process.env.ADMIN_ADDRESS ||
      "aleo1fxs9s0w97lmkwlcmgn0z3nuxufdee5yck9wqrs0umevp7qs0sg9q5xxxzh",
  },
  recipient: {
    privateKey:
      process.env.RECIPIENT_PRIVATE_KEY ||
      "APrivateKey1zkpG9Af9z5Ha4ejVyMCqVFXRKknSm8L1ELEwcc4htk9YhVK",
    address:
      process.env.RECIPIENT_ADDRESS ||
      "aleo1yzlta2q5h8t0fqe0v6dyh9mtv4aggd53fgzr068jvplqhvqsnvzq7pj2ke",
  },
};

export const serverConfig = {
  port: Number(process.env.PORT || 8791),
};
