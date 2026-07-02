import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BadgeCheck,
  Bot,
  Braces,
  CheckCircle2,
  Copy,
  Database,
  FileCheck2,
  LockKeyhole,
  Play,
  ReceiptText,
  RefreshCcw,
  Search,
  ServerCog,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import "./styles.css";

const api = {
  async getState() {
    return request("/api/state");
  },
  async reset() {
    return request("/api/reset", { method: "POST" });
  },
  async submitClaim(payload) {
    return request("/api/claims", { method: "POST", body: JSON.stringify(payload) });
  },
  async reviewClaim(id) {
    return request(`/api/claims/${id}/review`, { method: "POST" });
  },
  async approveClaim(id) {
    return request(`/api/claims/${id}/approve`, { method: "POST" });
  },
  async proveReceipt(id) {
    return request(`/api/receipts/${id}/prove`, { method: "POST" });
  },
  async getTestnetStatus() {
    return request("/api/testnet/status");
  },
  async queryTestnetMapping({ program, mapping, key }) {
    return request(
      `/api/testnet/mapping/${encodeURIComponent(program)}/${encodeURIComponent(
        mapping,
      )}/${encodeURIComponent(key)}`,
    );
  },
};

async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const error = new Error(data?.error || `Request failed: ${response.status}`);
    error.data = data;
    throw error;
  }
  return data;
}

function App() {
  const [state, setState] = useState(null);
  const [testnet, setTestnet] = useState(null);
  const [mappingResult, setMappingResult] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [mappingLookup, setMappingLookup] = useState({
    program: "bountypay.aleo",
    mapping: "paid_claims",
    key: "",
  });
  const [form, setForm] = useState({
    title: "Private bounty payout dashboard",
    prUrl: "https://github.com/openbuild/bountypay-shield/pull/42",
    contributor: "demo-builder",
    amount: 500,
    description:
      "Implements an Aleo private payout dashboard with receipt export, public verification, proof disclosure, and duplicate-claim protection. Includes tests and a demo preview.",
  });

  const claim = state?.claims?.[0];
  const receipt = state?.receipts?.[0];
  const review = claim?.review;

  useEffect(() => {
    api
      .getState()
      .then(setState)
      .catch((err) => setError(err.message));
    api.getTestnetStatus().then(setTestnet).catch(() => {});
  }, []);

  useEffect(() => {
    if (!claim?.claimNullifier || mappingLookup.key) return;
    setMappingLookup((current) => ({
      ...current,
      key: claim.claimNullifier,
    }));
  }, [claim?.claimNullifier, mappingLookup.key]);

  const steps = useMemo(
    () => [
      ["Claim submitted", Boolean(claim)],
      ["AI review ready", Boolean(review)],
      ["Private receipt issued", Boolean(receipt)],
      ["Public paid status", Boolean(claim && state?.paidClaims?.[claim.claimNullifier])],
      ["Proof disclosed", Boolean(receipt?.proofId)],
      ["Duplicate rejection ready", Boolean(claim)],
    ],
    [claim, receipt, review, state],
  );

  async function run(label, action) {
    setBusy(label);
    setError("");
    try {
      const next = await action();
      setState(next.state || next);
    } catch (err) {
      setError(err.message);
      if (err.data?.state) setState(err.data.state);
    } finally {
      setBusy("");
    }
  }

  async function runFullDemo() {
    setBusy("Running full demo");
    setError("");
    try {
      await api.reset();
      let next = await api.submitClaim(form);
      const demoClaim = next.claims[0];
      next = await api.reviewClaim(demoClaim.id);
      next = await api.approveClaim(demoClaim.id);
      const demoReceipt = next.receipts[0];
      next = await api.proveReceipt(demoReceipt.id);
      setState(next);
    } catch (err) {
      setError(err.message);
      if (err.data?.state) setState(err.data.state);
    } finally {
      setBusy("");
    }
  }

  async function refreshTestnetStatus() {
    setBusy("Checking testnet");
    setError("");
    try {
      setTestnet(await api.getTestnetStatus());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function queryMapping() {
    if (!mappingLookup.key) {
      setError("Mapping key is required");
      return;
    }
    setBusy("Querying testnet mapping");
    setError("");
    try {
      setMappingResult(await api.queryTestnetMapping(mappingLookup));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  const canReview = claim && !review;
  const canApprove = claim && !receipt;
  const canProve = receipt && !receipt.proofId;

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <div className="eyebrow">Aleo Payments Track</div>
          <h1>BountyPay Shield</h1>
          <p>
            AI-assisted private bounty payout receipts. Private by default,
            verifiable when needed.
          </p>
        </div>
        <div className="headerActions">
          <button className="primary" disabled={Boolean(busy)} onClick={runFullDemo}>
            <Play size={16} /> Run Full Demo
          </button>
          <button className="ghost" onClick={() => run("Resetting demo", api.reset)}>
            <RefreshCcw size={16} /> Reset
          </button>
          <StatusPill busy={busy} />
        </div>
      </header>

      <main className="layout">
        <section className="workspace">
          {error && (
            <div className="error">
              <TriangleAlert size={18} />
              <span>{error}</span>
            </div>
          )}

          <Panel title="1. Submit Bounty Claim" icon={<FileCheck2 />}>
            <div className="formGrid">
              <label>
                Claim title
                <input
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                />
              </label>
              <label>
                PR URL
                <input
                  value={form.prUrl}
                  onChange={(event) => setForm({ ...form, prUrl: event.target.value })}
                />
              </label>
              <label>
                Contributor
                <input
                  value={form.contributor}
                  onChange={(event) => setForm({ ...form, contributor: event.target.value })}
                />
              </label>
              <label>
                Amount
                <input
                  type="number"
                  value={form.amount}
                  onChange={(event) =>
                    setForm({ ...form, amount: Number(event.target.value || 0) })
                  }
                />
              </label>
              <label className="wide">
                Evidence
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                />
              </label>
            </div>
            <button
              className="primary"
              disabled={Boolean(claim) || Boolean(busy)}
              onClick={() => run("Submitting claim", () => api.submitClaim(form))}
            >
              <Play size={16} /> Submit Claim
            </button>
          </Panel>

          <div className="twoCol">
            <Panel title="2. AI Review" icon={<Bot />}>
              {review ? (
                <ReviewCard review={review} />
              ) : (
                <EmptyState text="No AI report yet." />
              )}
              <button
                className="secondary"
                disabled={!canReview || Boolean(busy)}
                onClick={() => run("Running AI review", () => api.reviewClaim(claim.id))}
              >
                <Bot size={16} /> Run AI Review
              </button>
            </Panel>

            <Panel title="3. Admin Approve" icon={<ShieldCheck />}>
              <DataRow label="Admin" value={state?.config?.adminAddress || "-"} />
              <DataRow label="Recipient" value={state?.config?.recipientAddress || "-"} />
              <DataRow label="Claim nullifier" value={claim?.claimNullifier || "-"} />
              <button
                className="primary"
                disabled={!canApprove || Boolean(busy)}
                onClick={() => run("Calling leo run payout_bounty", () => api.approveClaim(claim.id))}
              >
                <ShieldCheck size={16} /> Approve & Issue Receipt
              </button>
            </Panel>
          </div>

          <Panel title="4. Private Receipt & Selective Proof" icon={<ReceiptText />}>
            {receipt ? (
              <div className="receiptGrid">
                <div>
                  <DataRow label="Receipt ID" value={receipt.id} />
                  <DataRow label="Commitment" value={receipt.receiptCommitment} />
                  <DataRow label="Status" value={receipt.status} />
                  <button
                    className="secondary"
                    disabled={!canProve || Boolean(busy)}
                    onClick={() => run("Calling leo run prove_paid", () => api.proveReceipt(receipt.id))}
                  >
                    <LockKeyhole size={16} /> Generate Proof
                  </button>
                </div>
                <CodeBlock code={receipt.record} />
              </div>
            ) : (
              <EmptyState text="Approve the claim to mint a private Aleo receipt." />
            )}
          </Panel>

          <Panel title="5. Public Verify" icon={<BadgeCheck />}>
            <div className="verifyGrid">
              <VerifyCard
                title="Paid / Not Double Paid"
                ok={Boolean(claim && state?.paidClaims?.[claim.claimNullifier])}
                value={claim?.claimNullifier}
              />
              <VerifyCard
                title="Receipt Commitment"
                ok={Boolean(receipt && state?.receiptCommitments?.[receipt.receiptCommitment])}
                value={receipt?.receiptCommitment}
              />
              <VerifyCard
                title="Selective Proof"
                ok={Boolean(receipt?.proofId)}
                value={receipt?.proofId}
              />
            </div>
            <button
              className="danger"
              disabled={!claim || Boolean(busy)}
              onClick={() => run("Testing duplicate rejection", () => api.approveClaim(claim.id))}
            >
              <TriangleAlert size={16} /> Try Duplicate Approve
            </button>
          </Panel>

          <Panel title="6. Chain Mapping Query" icon={<Database />}>
            <div className="notice">
              This reads Aleo testnet explorer state. Before deployment, a null
              value is expected and proves the query path is wired.
            </div>
            <div className="mappingForm">
              <label>
                Program
                <input
                  value={mappingLookup.program}
                  onChange={(event) =>
                    setMappingLookup({ ...mappingLookup, program: event.target.value })
                  }
                />
              </label>
              <label>
                Mapping
                <input
                  value={mappingLookup.mapping}
                  onChange={(event) =>
                    setMappingLookup({ ...mappingLookup, mapping: event.target.value })
                  }
                />
              </label>
              <label className="wide">
                Key
                <input
                  value={mappingLookup.key}
                  onChange={(event) =>
                    setMappingLookup({ ...mappingLookup, key: event.target.value })
                  }
                />
              </label>
            </div>
            <button
              className="secondary"
              disabled={Boolean(busy) || !mappingLookup.key}
              onClick={queryMapping}
            >
              <Search size={16} /> Query Mapping
            </button>
            {mappingResult && (
              <div className={`mappingResult ${mappingResult.ok ? "ok" : ""}`}>
                <div className="resultHeader">
                  <strong>{mappingResult.ok ? "Mapping value found" : "No live value yet"}</strong>
                  <span>HTTP {mappingResult.status}</span>
                </div>
                <CodeBlock code={JSON.stringify(mappingResult, null, 2)} />
              </div>
            )}
          </Panel>
        </section>

        <aside className="sidebar">
          <Panel title="Demo Progress" icon={<CheckCircle2 />}>
            <div className="steps">
              {steps.map(([label, done]) => (
                <div className={`step ${done ? "done" : ""}`} key={label}>
                  <CheckCircle2 size={17} />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Aleo Execution" icon={<Braces />}>
            <DataRow label="Program" value="bountypay.aleo" />
            <DataRow label="Mode" value={state?.config?.executionMode || "Node relayer"} />
            <DataRow label="Last payout" value={receipt?.leo?.executionTime ? `${receipt.leo.executionTime}s` : "-"} />
            <DataRow label="Last proof" value={receipt?.proveLeo?.executionTime ? `${receipt.proveLeo.executionTime}s` : "-"} />
          </Panel>

          <Panel title="Testnet Readiness" icon={<ServerCog />}>
            <div className="testnetSummary">
              <VerifyCard
                title="Program"
                ok={Boolean(testnet?.programStatus?.exists)}
                value={testnet?.programStatus?.exists ? "deployed" : "not deployed"}
              />
              <VerifyCard
                title="Funding"
                ok={Boolean(testnet?.deployment?.hasFunding)}
                value={
                  testnet?.deployerBalance
                    ? `${formatCredits(testnet.deployerBalance.credits)} credits`
                    : "-"
                }
              />
            </div>
            <DataRow
              label="Shortfall"
              value={
                testnet?.deployment
                  ? `${formatCredits(testnet.deployment.shortfallCredits)} credits`
                  : "-"
              }
            />
            <DataRow label="Endpoint" value={testnet?.endpoint || "-"} />
            <button
              className="ghost fullWidth"
              disabled={Boolean(busy)}
              onClick={refreshTestnetStatus}
            >
              <RefreshCcw size={16} /> Refresh Testnet
            </button>
          </Panel>

          <Panel title="Event Log" icon={<ReceiptText />}>
            <div className="events">
              {(state?.events || []).map((event) => (
                <div className="event" key={event.id}>
                  <strong>{event.type}</strong>
                  <span>{new Date(event.createdAt).toLocaleTimeString()}</span>
                </div>
              ))}
              {!state?.events?.length && <EmptyState text="No events yet." />}
            </div>
          </Panel>
        </aside>
      </main>
    </div>
  );
}

function Panel({ title, icon, children }) {
  return (
    <section className="panel">
      <div className="panelTitle">
        {React.cloneElement(icon, { size: 19 })}
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function StatusPill({ busy }) {
  return <div className={`status ${busy ? "busy" : ""}`}>{busy || "Ready"}</div>;
}

function ReviewCard({ review }) {
  return (
    <div className="review">
      <div className="score">{review.alignmentScore}</div>
      <div>
        <strong>{review.summary}</strong>
        <p>Recommended payout: ${review.recommendedAmount}</p>
        <p>Duplicate risk: {review.duplicateRisk}</p>
        <ul>
          {review.risks.map((risk) => (
            <li key={risk}>{risk}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DataRow({ label, value }) {
  return (
    <div className="dataRow">
      <span>{label}</span>
      <code title={value}>{short(value)}</code>
      {value && value !== "-" && (
        <button className="iconBtn" onClick={() => navigator.clipboard.writeText(value)}>
          <Copy size={13} />
        </button>
      )}
    </div>
  );
}

function VerifyCard({ title, ok, value }) {
  return (
    <div className={`verify ${ok ? "ok" : ""}`}>
      <div>{ok ? <BadgeCheck size={20} /> : <TriangleAlert size={20} />}</div>
      <strong>{title}</strong>
      <span>{ok ? "Verified" : "Pending"}</span>
      <code>{short(value || "-")}</code>
    </div>
  );
}

function CodeBlock({ code }) {
  return <pre className="code">{code}</pre>;
}

function EmptyState({ text }) {
  return <div className="empty">{text}</div>;
}

function short(value) {
  if (!value) return "-";
  const text = String(value);
  if (text.length < 30) return text;
  return `${text.slice(0, 15)}...${text.slice(-10)}`;
}

function formatCredits(value) {
  if (value === undefined || value === null) return "-";
  return Number(value).toFixed(4).replace(/\.?0+$/, "");
}

createRoot(document.getElementById("root")).render(<App />);
