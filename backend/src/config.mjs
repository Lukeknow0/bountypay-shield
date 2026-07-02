import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const rootDir = path.resolve(__dirname, "../..");
export const leoDir = path.join(rootDir, "leo_contract");
export const dataDir = path.join(rootDir, "backend/data");
export const logDir = path.join(rootDir, "backend/logs");
export const statePath = path.join(dataDir, "state.json");
export const envPath = path.join(rootDir, ".env.local");

loadLocalEnv();

function loadLocalEnv() {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [key, ...valueParts] = trimmed.split("=");
    if (!process.env[key]) process.env[key] = valueParts.join("=");
  }
}

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable ${name}`);
  return value;
}

export const accounts = {
  admin: {
    privateKey: requiredEnv("ADMIN_PRIVATE_KEY"),
    address: requiredEnv("ADMIN_ADDRESS"),
  },
  recipient: {
    privateKey: requiredEnv("RECIPIENT_PRIVATE_KEY"),
    address: requiredEnv("RECIPIENT_ADDRESS"),
  },
};

export const serverConfig = {
  port: Number(process.env.PORT || 8791),
};
