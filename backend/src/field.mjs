import crypto from "node:crypto";

export function stableJson(value) {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

export function normalizePrUrl(input = "") {
  const trimmed = String(input).trim();
  try {
    const url = new URL(trimmed);
    url.hash = "";
    url.search = "";
    url.hostname = url.hostname.toLowerCase();
    return url.toString().replace(/\/$/, "");
  } catch {
    return trimmed.toLowerCase().replace(/\/$/, "");
  }
}

export function hashToFieldLiteral(input) {
  const digest = crypto.createHash("sha256").update(String(input)).digest("hex");
  const short = BigInt(`0x${digest.slice(0, 30)}`);
  return `${short === 0n ? 1n : short}field`;
}

export function makeClaimNullifier({ bountyId, prUrl, contributorClaimId }) {
  return hashToFieldLiteral(
    `claim|${bountyId}|${normalizePrUrl(prUrl)}|${contributorClaimId}`,
  );
}

export function makeAiReportHash(report) {
  return hashToFieldLiteral(`ai-report|${stableJson(report)}`);
}

export function makeReceiptCommitment({
  owner,
  amount,
  claimNullifier,
  aiReportHash,
  salt,
}) {
  return hashToFieldLiteral(
    `receipt|${owner}|${amount}|${claimNullifier}|${aiReportHash}|${salt}`,
  );
}

export function makeProofId({ receiptCommitment, context }) {
  return hashToFieldLiteral(`proof|${receiptCommitment}|${context}`);
}
