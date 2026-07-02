import http from "node:http";
import { URL } from "node:url";
import { accounts, serverConfig } from "./config.mjs";
import {
  hashToFieldLiteral,
  makeAiReportHash,
  makeClaimNullifier,
  makeProofId,
  makeReceiptCommitment,
  normalizePrUrl,
} from "./field.mjs";
import { createReview } from "./ai-review.mjs";
import { getTestnetStatus, queryTestnetMapping } from "./aleo-rpc.mjs";
import { runLeo } from "./leo-runner.mjs";
import { appendEvent, loadState, resetState, saveState } from "./storage.mjs";

const jsonHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "OPTIONS") return send(res, 204, null);

    const url = new URL(req.url, `http://${req.headers.host}`);
    if (!url.pathname.startsWith("/api/")) return send(res, 404, { error: "Not found" });

    if (req.method === "GET" && url.pathname === "/api/state") {
      return send(res, 200, publicState(loadState()));
    }

    if (req.method === "GET" && url.pathname === "/api/config") {
      return send(res, 200, {
        adminAddress: accounts.admin.address,
        recipientAddress: accounts.recipient.address,
        program: "bountypay.aleo",
        mode: "demo relayer",
      });
    }

    if (req.method === "GET" && url.pathname === "/api/testnet/status") {
      const status = await getTestnetStatus({
        program: "bountypay.aleo",
        address: accounts.admin.address,
      });
      return send(res, 200, status);
    }

    if (req.method === "POST" && url.pathname === "/api/reset") {
      const state = resetState();
      appendEvent(state, "reset", { message: "Demo state reset" });
      saveState(state);
      return send(res, 200, publicState(state));
    }

    if (req.method === "POST" && url.pathname === "/api/claims") {
      const body = await readJson(req);
      const state = loadState();
      const id = `CLAIM-${String(state.claims.length + 1).padStart(3, "0")}`;
      const claim = {
        id,
        bountyId: body.bountyId || "ALEO-PAYMENTS-001",
        contributorClaimId: body.contributorClaimId || id,
        prUrl: normalizePrUrl(body.prUrl || "https://github.com/openbuild/demo/pull/42"),
        title: body.title || "Private bounty payout dashboard",
        description:
          body.description ||
          "Implements an Aleo private payout dashboard with receipt export, verification, and duplicate-claim protection.",
        contributor: body.contributor || "demo-builder",
        amount: Number(body.amount || 500),
        status: "submitted",
        createdAt: new Date().toISOString(),
      };
      claim.claimNullifier = makeClaimNullifier(claim);
      state.claims.unshift(claim);
      appendEvent(state, "claim.submitted", { claimId: claim.id });
      saveState(state);
      return send(res, 201, publicState(state));
    }

    const reviewMatch = url.pathname.match(/^\/api\/claims\/([^/]+)\/review$/);
    if (req.method === "POST" && reviewMatch) {
      const state = loadState();
      const claim = findClaim(state, reviewMatch[1]);
      const review = await createReview(claim);
      claim.review = review;
      claim.aiReportHash = makeAiReportHash(review);
      claim.status = "reviewed";
      appendEvent(state, "claim.reviewed", {
        claimId: claim.id,
        aiReportHash: claim.aiReportHash,
      });
      saveState(state);
      return send(res, 200, publicState(state));
    }

    const approveMatch = url.pathname.match(/^\/api\/claims\/([^/]+)\/approve$/);
    if (req.method === "POST" && approveMatch) {
      const state = loadState();
      const claim = findClaim(state, approveMatch[1]);
      if (state.paidClaims[claim.claimNullifier]) {
        return send(res, 409, {
          error: "Duplicate claim rejected",
          claimNullifier: claim.claimNullifier,
          state: publicState(state),
        });
      }
      if (!claim.review) {
        const review = await createReview(claim);
        claim.review = review;
        claim.aiReportHash = makeAiReportHash(review);
      }

      const salt = hashToFieldLiteral(`salt|${claim.id}|${Date.now()}`);
      const receiptCommitment = makeReceiptCommitment({
        owner: accounts.recipient.address,
        amount: claim.amount,
        claimNullifier: claim.claimNullifier,
        aiReportHash: claim.aiReportHash,
        salt,
      });
      const leo = await runLeo(
        "payout_bounty",
        [
          accounts.admin.address,
          accounts.recipient.address,
          `${claim.amount}u64`,
          claim.claimNullifier,
          claim.aiReportHash,
          salt,
          receiptCommitment,
        ],
        accounts.admin.privateKey,
      );
      const receiptRecord = leo.records[0];
      if (!receiptRecord) throw new Error("Leo payout did not return a receipt record");

      const receipt = {
        id: `RCT-${String(state.receipts.length + 1).padStart(3, "0")}`,
        claimId: claim.id,
        owner: accounts.recipient.address,
        amount: claim.amount,
        claimNullifier: claim.claimNullifier,
        aiReportHash: claim.aiReportHash,
        salt,
        receiptCommitment,
        record: receiptRecord,
        status: "private_receipt_issued",
        leo,
        createdAt: new Date().toISOString(),
      };

      claim.status = "paid";
      claim.receiptId = receipt.id;
      state.receipts.unshift(receipt);
      state.paidClaims[claim.claimNullifier] = {
        claimId: claim.id,
        receiptId: receipt.id,
        createdAt: new Date().toISOString(),
      };
      state.receiptCommitments[receiptCommitment] = {
        receiptId: receipt.id,
        claimId: claim.id,
      };
      appendEvent(state, "claim.approved", {
        claimId: claim.id,
        receiptId: receipt.id,
        seconds: leo.executionTime,
      });
      saveState(state);
      return send(res, 200, publicState(state));
    }

    const proveMatch = url.pathname.match(/^\/api\/receipts\/([^/]+)\/prove$/);
    if (req.method === "POST" && proveMatch) {
      const state = loadState();
      const receipt = state.receipts.find((item) => item.id === proveMatch[1]);
      if (!receipt) return send(res, 404, { error: "Receipt not found" });
      const proofId = makeProofId({
        receiptCommitment: receipt.receiptCommitment,
        context: "public-demo-disclosure",
      });
      const leo = await runLeo(
        "prove_paid",
        [receipt.record, proofId],
        accounts.recipient.privateKey,
      );
      const refreshedRecord = leo.records[0];
      if (!refreshedRecord) throw new Error("Leo prove_paid did not return refreshed receipt");

      receipt.record = refreshedRecord;
      receipt.status = "public_proof_disclosed";
      receipt.proofId = proofId;
      receipt.provedAt = new Date().toISOString();
      receipt.proveLeo = leo;
      state.proofs[proofId] = {
        receiptId: receipt.id,
        claimId: receipt.claimId,
        createdAt: receipt.provedAt,
      };
      appendEvent(state, "receipt.proved", {
        receiptId: receipt.id,
        proofId,
        seconds: leo.executionTime,
      });
      saveState(state);
      return send(res, 200, publicState(state));
    }

    const verifyClaimMatch = url.pathname.match(/^\/api\/verify\/claim\/(.+)$/);
    if (req.method === "GET" && verifyClaimMatch) {
      const state = loadState();
      const key = decodeURIComponent(verifyClaimMatch[1]);
      return send(res, 200, {
        paid: Boolean(state.paidClaims[key]),
        record: state.paidClaims[key] || null,
      });
    }

    const verifyProofMatch = url.pathname.match(/^\/api\/verify\/proof\/(.+)$/);
    if (req.method === "GET" && verifyProofMatch) {
      const state = loadState();
      const key = decodeURIComponent(verifyProofMatch[1]);
      return send(res, 200, {
        disclosed: Boolean(state.proofs[key]),
        record: state.proofs[key] || null,
      });
    }

    if (req.method === "POST" && url.pathname === "/api/verify/receipt") {
      const state = loadState();
      const body = await readJson(req);
      const commitment = body.receiptCommitment || body.commitment;
      return send(res, 200, {
        authentic: Boolean(state.receiptCommitments[commitment]),
        record: state.receiptCommitments[commitment] || null,
      });
    }

    const testnetMappingMatch = url.pathname.match(
      /^\/api\/testnet\/mapping\/([^/]+)\/([^/]+)\/(.+)$/,
    );
    if (req.method === "GET" && testnetMappingMatch) {
      const [, program, mapping, key] = testnetMappingMatch;
      const result = await queryTestnetMapping({
        program,
        mapping,
        key: decodeURIComponent(key),
      });
      return send(res, 200, result);
    }

    return send(res, 404, { error: "Not found" });
  } catch (error) {
    return send(res, error.message?.includes("not found") ? 404 : 500, {
      error: error.message || "Internal error",
      leo: error.result || null,
    });
  }
});

server.listen(serverConfig.port, "127.0.0.1", () => {
  console.log(`BountyPay Shield API listening on http://127.0.0.1:${serverConfig.port}`);
});

function send(res, status, payload) {
  res.writeHead(status, jsonHeaders);
  res.end(payload === null ? "" : JSON.stringify(payload, null, 2));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1024 * 1024) reject(new Error("Request too large"));
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

function findClaim(state, id) {
  const claim = state.claims.find((item) => item.id === id);
  if (!claim) throw new Error("Claim not found");
  return claim;
}

function publicState(state) {
  return {
    ...state,
    config: {
      adminAddress: accounts.admin.address,
      recipientAddress: accounts.recipient.address,
      program: "bountypay.aleo",
      executionMode: "Node.js relayer calling leo run",
    },
  };
}
