import fs from "node:fs";
import { dataDir, statePath } from "./config.mjs";

const initialState = {
  claims: [],
  receipts: [],
  paidClaims: {},
  receiptCommitments: {},
  proofs: {},
  events: [],
};

export function loadState() {
  fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(statePath)) {
    saveState(initialState);
    return structuredClone(initialState);
  }
  return JSON.parse(fs.readFileSync(statePath, "utf8"));
}

export function saveState(state) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
}

export function resetState() {
  saveState(initialState);
  return loadState();
}

export function appendEvent(state, type, payload) {
  state.events.unshift({
    id: `evt-${Date.now()}`,
    type,
    payload,
    createdAt: new Date().toISOString(),
  });
  state.events = state.events.slice(0, 40);
}
