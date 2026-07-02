const DEFAULT_ENDPOINT = "https://api.explorer.provable.com/v1";

export async function queryTestnetMapping({
  program,
  mapping,
  key,
  endpoint = process.env.ALEO_ENDPOINT || DEFAULT_ENDPOINT,
}) {
  const url = `${endpoint}/testnet/program/${program}/mapping/${mapping}/${encodeURIComponent(
    key,
  )}`;
  const response = await fetch(url);
  const text = await response.text();
  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      url,
      error: text,
    };
  }

  const value = parseExplorerJson(text);

  return {
    ok: value !== null && value !== undefined,
    status: response.status,
    url,
    value,
  };
}

export async function getTestnetStatus({
  program = "bountypay.aleo",
  address,
  endpoint = process.env.ALEO_ENDPOINT || DEFAULT_ENDPOINT,
  estimatedDeployFeeCredits = 13.324012,
  fundingTargetCredits = 15,
}) {
  const [programStatus, balanceStatus] = await Promise.all([
    queryProgram({ program, endpoint }),
    queryBalance({ address, endpoint }),
  ]);

  const credits = balanceStatus.ok ? balanceStatus.credits : 0;

  return {
    endpoint,
    program,
    checkedAt: new Date().toISOString(),
    programStatus,
    deployerBalance: balanceStatus,
    deployment: {
      estimatedDeployFeeCredits,
      fundingTargetCredits,
      hasFunding: credits >= fundingTargetCredits,
      shortfallCredits: Math.max(0, fundingTargetCredits - credits),
      blockedBy:
        credits >= fundingTargetCredits ? null : "deployer needs more testnet credits",
    },
  };
}

async function queryProgram({ program, endpoint }) {
  const url = `${endpoint}/testnet/program/${program}`;
  const response = await fetch(url);
  const text = await response.text();

  return {
    ok: response.ok,
    exists: response.ok,
    status: response.status,
    url,
    error: response.ok ? null : text,
  };
}

async function queryBalance({ address, endpoint }) {
  const url = `${endpoint}/testnet/program/credits.aleo/mapping/account/${address}`;
  const response = await fetch(url);
  const text = await response.text();
  if (!response.ok) {
    return {
      ok: false,
      address,
      status: response.status,
      url,
      error: text,
      microcredits: "0u64",
      credits: 0,
    };
  }

  const value = parseExplorerJson(text);
  const microcredits = value ? BigInt(String(value).replace("u64", "")) : 0n;

  return {
    ok: true,
    address,
    status: response.status,
    url,
    microcredits: `${microcredits}u64`,
    credits: Number(microcredits) / 1_000_000,
  };
}

function parseExplorerJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
