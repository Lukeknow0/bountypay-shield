import { accounts } from "../backend/src/config.mjs";

const endpoint =
  process.env.ALEO_ENDPOINT || "https://api.explorer.provable.com/v1";
const address = process.argv[2] || accounts.admin.address;
const url = `${endpoint}/testnet/program/credits.aleo/mapping/account/${address}`;

const response = await fetch(url);
const text = await response.text();
if (!response.ok) throw new Error(`${response.status} ${text}`);

const value = JSON.parse(text);
const microcredits = value ? BigInt(String(value).replace("u64", "")) : 0n;
const credits = Number(microcredits) / 1_000_000;

console.log(
  JSON.stringify(
    {
      address,
      microcredits: `${microcredits}u64`,
      credits,
      endpoint,
    },
    null,
    2,
  ),
);
