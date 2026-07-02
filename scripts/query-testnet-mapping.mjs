import { queryTestnetMapping } from "../backend/src/aleo-rpc.mjs";

const [program = "bountypay.aleo", mapping = "paid_claims", key] =
  process.argv.slice(2);

if (!key) {
  throw new Error(
    "Usage: node scripts/query-testnet-mapping.mjs <program> <mapping> <key>",
  );
}

const result = await queryTestnetMapping({ program, mapping, key });
console.log(JSON.stringify(result, null, 2));
process.exit(result.ok ? 0 : 1);
