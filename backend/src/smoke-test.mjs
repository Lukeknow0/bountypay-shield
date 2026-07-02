const base = `http://127.0.0.1:${process.env.PORT || 8791}/api`;

async function request(path, options = {}) {
  const response = await fetch(`${base}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(`${path} failed: ${response.status} ${text}`);
  }
  return data;
}

async function expectStatus(path, status, options = {}) {
  const response = await fetch(`${base}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (response.status !== status) {
    throw new Error(`${path} expected ${status}, got ${response.status}: ${text}`);
  }
  return data;
}

await request("/reset", { method: "POST" });
let state = await request("/claims", {
  method: "POST",
  body: JSON.stringify({
    prUrl: "https://github.com/openbuild/bountypay/pull/42",
    amount: 500,
  }),
});
const claimId = state.claims[0].id;
state = await request(`/claims/${claimId}/review`, { method: "POST" });
state = await request(`/claims/${claimId}/approve`, { method: "POST" });
const receiptId = state.receipts[0].id;
state = await request(`/receipts/${receiptId}/prove`, { method: "POST" });
const duplicate = await expectStatus(`/claims/${claimId}/approve`, 409, {
  method: "POST",
});

console.log(
  JSON.stringify(
    {
      ok: true,
      claimId,
      receiptId,
      proofId: state.receipts[0].proofId,
      receiptCommitment: state.receipts[0].receiptCommitment,
      duplicateRejected: duplicate.error === "Duplicate claim rejected",
    },
    null,
    2,
  ),
);
