"use client";

import Link from "next/link";
import { useState } from "react";
import { POSITIONS } from "@/lib/fixtures";
import { fmtWeth, shortAddr } from "@/lib/format";

type Action = "add" | "remove" | "claim" | "close";

const ACTION_LABELS: Record<Action, string> = {
  add: "Add liquidity",
  remove: "Remove liquidity",
  claim: "Claim fees",
  close: "Close position",
};

export default function PositionPage({ chainId, model, positionKey }: { chainId: string; model: string; positionKey: string }) {
  const position = POSITIONS.find(
    (p) => p.key === positionKey && p.chainId === Number(chainId)
  );
  const [principal, setPrincipal] = useState(position?.principal ?? 0);
  const [fees, setFees] = useState(position?.fees ?? 0);
  const [status, setStatus] = useState(position?.status ?? "active");
  const [pending, setPending] = useState<Action | null>(null);
  const [amount, setAmount] = useState("0.1");
  const [result, setResult] = useState<string | null>(null);

  if (!position) {
    return (
      <div>
        <h1>Position not found <span className="mode-chip">DEMO</span></h1>
        <div className="empty card">
          <p>No liquidity position matches chain {chainId}, model “{model}” and key “{positionKey}” in the DEMO data.</p>
          <p className="small">Positions shown here come only from the DEMO fixture list.</p>
        </div>
        <p><Link href="/liquidity">Back to Liquidity</Link></p>
      </div>
    );
  }

  const isClosed = status === "closed";

  function confirmAction() {
    if (!pending) return;
    if (pending === "add") {
      const add = Number(amount) || 0;
      setPrincipal((v) => v + add);
      setResult(`DEMO simulation only — ${fmtWeth(add)} was not really added. Local DEMO principal is now ${fmtWeth(principal + add)}. Nothing was broadcast.`);
    } else if (pending === "remove") {
      const remove = Math.min(Number(amount) || 0, principal);
      setPrincipal((v) => v - remove);
      setResult(`DEMO simulation only — ${fmtWeth(remove)} was not really removed. Local DEMO principal is now ${fmtWeth(principal - remove)}. Nothing was broadcast.`);
    } else if (pending === "claim") {
      setResult(`DEMO simulation only — ${fmtWeth(fees)} in fees was not really claimed.`);
      setFees(0);
    } else {
      setStatus("closed");
      setResult("DEMO simulation only — the position was not really closed on-chain. Its local DEMO status is now Closed.");
    }
    setPending(null);
  }

  return (
    <div>
      <h1>
        Manage position <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        {position.token} ({position.tokenSymbol}) — {position.model} model on GIWA Sepolia (chain {position.chainId}).
      </p>

      <div className="card">
        <dl className="kv">
          <dt>Model</dt><dd>{position.model}</dd>
          <dt>Pool</dt><dd className="mono small">{position.pool} ({shortAddr(position.pool)})</dd>
          <dt>Token</dt><dd>{position.token} ({position.tokenSymbol})</dd>
          <dt>Owner (fixture)</dt><dd className="mono small">LP owner — fixture data, not your connected wallet</dd>
          <dt>Principal</dt><dd>{fmtWeth(principal)}</dd>
          <dt>Unclaimed fees</dt><dd>{fmtWeth(fees)}</dd>
          <dt>Status</dt>
          <dd>
            <span className={`badge ${status === "active" ? "badge-graduated" : "badge-muted"}`}>
              {status === "active" ? "Active" : "Closed"}
            </span>
          </dd>
        </dl>
      </div>

      <h2>Actions</h2>
      <p className="small muted">Each action is a local DEMO simulation. Nothing is broadcast and no real funds move.</p>
      <div className="toolbar">
        {(Object.keys(ACTION_LABELS) as Action[]).map((a) => (
          <button
            key={a}
            className="btn"
            disabled={isClosed && a !== "claim"}
            onClick={() => { setPending(a); setResult(null); }}
          >
            {ACTION_LABELS[a]}
          </button>
        ))}
      </div>
      {isClosed && (
        <p className="small muted">This position is closed in DEMO, so Add / Remove / Close are unavailable. Claiming any remaining fixture fees is still shown as a simulation.</p>
      )}

      {pending && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Review: {ACTION_LABELS[pending]} (DEMO)</h3>
          <p className="small">
            Position: {position.token} ({position.tokenSymbol}), {position.model} pool {shortAddr(position.pool)}.
            {pending === "claim" ? ` Fees shown: ${fmtWeth(fees)}.` : ""}
            {pending === "close" ? " Closing is a simulation only." : ""}
          </p>
          {(pending === "add" || pending === "remove") && (
            <>
              <label className="field" htmlFor="amount">Amount (WETH)</label>
              <input id="amount" className="input" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" />
            </>
          )}
          <div className="toolbar">
            <button className="btn btn-primary" onClick={confirmAction}>Confirm DEMO simulation</button>
            <button className="btn" onClick={() => setPending(null)}>Cancel</button>
          </div>
        </div>
      )}

      {result && (
        <div className="notice notice-success">
          <strong>DEMO simulation result</strong>
          <p style={{ marginTop: 6 }}>{result}</p>
        </div>
      )}

      <div className="notice notice-warn">
        <strong>Advanced actions are not supported in DEMO.</strong> Range changes,
        rebalancing and cross-pool moves need a live pool connection and a signed
        wallet transaction, neither of which is available in this DEMO preview.
      </div>
      <p><Link href="/liquidity">Back to Liquidity</Link></p>
    </div>
  );
}
