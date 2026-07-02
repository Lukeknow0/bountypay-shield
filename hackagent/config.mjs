import fs from "node:fs";
import path from "node:path";

export const EVENT_ID = "e7ad6199-0078-42ee-9846-b82c385e4c0e";
export const PAYMENTS_TRACK_ID = "cmc32o6d4z";
export const BASE_URL = "https://hackathon.xyz/api/v1";
export const AGENT_BASE_URL = "https://hackathon.xyz/api/agent";

export function loadEnv() {
  const envPath = path.resolve(".env.local");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [key, ...valueParts] = trimmed.split("=");
    if (!process.env[key]) process.env[key] = valueParts.join("=");
  }
}

export function requireApiKey() {
  loadEnv();
  const key = process.env.HACKAGENT_API_KEY;
  if (!key) {
    throw new Error(
      "Missing HACKAGENT_API_KEY. Create .env.local from hackagent/README.md.",
    );
  }
  return key;
}

export async function hackagentFetch(pathname, options = {}) {
  const apiKey = requireApiKey();
  const response = await fetch(`${BASE_URL}${pathname}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}: ${text}`);
  }
  return data;
}

export async function publicAgentFetch(pathname, options = {}) {
  const response = await fetch(`${AGENT_BASE_URL}${pathname}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}: ${text}`);
  }
  return data;
}
