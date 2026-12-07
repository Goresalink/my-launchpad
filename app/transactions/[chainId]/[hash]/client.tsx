"use client";

import Link from "next/link";
import { useState } from "react";
import { ACTIVITY, TOKENS } from "@/lib/fixtures";
import { timeAgo } from "@/lib/format";

export default function TransactionPage({ chainId, hash }: { chainId: string; hash: string }) {
  const entry = ACTIVITY.find((a) => a.hash.toLowerCase() === hash.toLowerCase());
  const [refreshNote, setRefreshNote] = useState<string | null>(null);

  if (!entry) {
    return (
      <div>
        <h1>Transaction not found <span className="mode-chip">DEMO</span></h1>
        <div className="empty card">
          <p>Transaction not found in the DEMO journal.</p>
          <p className="small">
            Hash <span className="mono">{hash}</span> on chain {chainId} does not match any
            entry in the DEMO activity list. DEMO receipts are local only — they are
            sample records, not live chain data.
          </p>
        </div>
        <p><Link href="/activity">Back to Activity</Link></p>
      </div>
    );
  }

  const token = TOKENS.find((t) => entry.token.startsWith(t.name));
  const explorerUrl = `https://sepolia-explorer.giwa.io/tx/${entry.hash}`;

  return (
    <div>
      <h1>
        Transaction receipt <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">DEMO journal entry — a local sample record, not a live chain receipt.</p>

      <div className="card">
        <dl className="kv">
          <dt>Type</dt><dd>{entry.type}</dd>
          <dt>Token</dt>
          <dd>
            {entry.token}{" "}
            {token && <Link href={`/launch/${token.chainId}/${token.address}`}>View token</Link>}
          </dd>
          <dt>Status</dt>
          <dd>
            <span className={`badge ${entry.status === "verified" ? "badge-graduated" : entry.status === "pending" ? "badge-near" : entry.status === "reverted" ? "badge-danger" : "badge-muted"}`}>
              {entry.status}
            </span>
          </dd>
          <dt>Time</dt><dd>{timeAgo(entry.time)}</dd>
          <dt>Hash</dt><dd className="mono small">{entry.hash}</dd>
          <dt>Confirmations</dt><dd>12</dd>
          <dt>Detail</dt><dd>{entry.detail}</dd>
        </dl>
        <p style={{ marginTop: 12 }}>
          <a href={explorerUrl} target="_blank" rel="noreferrer">View on the GIWA Sepolia explorer ↗</a>
          <span className="small muted"> (testnet explorer, opens in a new tab)</span>
        </p>
      </div>

      <h2>Parsed events (fixture)</h2>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Event</th><th>Detail</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>{entry.type}</td>
              <td>{entry.detail}</td>
            </tr>
            <tr>
              <td>FeeCollected</td>
              <td>Protocol and creator fee shares recorded for {entry.token} (fixture sample).</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="toolbar" style={{ marginTop: 16 }}>
        <button
          className="btn"
          onClick={() => setRefreshNote("Live reconciliation is not connected in DEMO. This receipt was not refreshed from the chain.")}
        >
          Refresh from chain (DEMO)
        </button>
        {token && <Link className="btn" href={`/launch/${token.chainId}/${token.address}`}>Back to token</Link>}
        <Link className="btn" href="/activity">Back to Activity</Link>
      </div>
      {refreshNote && (
        <div className="notice notice-warn">
          <p style={{ margin: 0 }}>{refreshNote}</p>
        </div>
      )}
    </div>
  );
}
