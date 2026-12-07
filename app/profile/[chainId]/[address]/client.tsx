"use client";

import Link from "next/link";
import { useState } from "react";
import { ACTIVITY, TOKENS } from "@/lib/fixtures";
import { shortAddr, timeAgo } from "@/lib/format";
import { TokenTable } from "@/components/tokens";

const STATUS_BADGE: Record<string, string> = {
  verified: "badge-graduated",
  pending: "badge-near",
  reverted: "badge-danger",
  rejected: "badge-danger",
  unknown: "badge-muted",
};

export default function ProfilePage({ chainId, address }: { chainId: string; address: string }) {
  const [copied, setCopied] = useState(false);

  const launches = TOKENS.filter(
    (t) => t.creatorAddress.toLowerCase() === address.toLowerCase()
  );
  const displayName =
    launches.length > 0 ? launches[0].creator : `Creator ${shortAddr(address)}`;

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div>
      <h1>
        {displayName} <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">Public creator profile on GIWA Sepolia (chain {chainId}). Sample data only.</p>

      <div className="card">
        <dl className="kv">
          <dt>Display name</dt>
          <dd>
            <strong>{displayName}</strong>
          </dd>
          <dt>Address</dt>
          <dd>
            <span className="mono">{shortAddr(address)}</span>{" "}
            <span className="small muted mono">{address}</span>{" "}
            <button className="btn btn-sm" onClick={copyAddress}>
              {copied ? "Copied" : "Copy address"}
            </button>
          </dd>
          <dt>Chain</dt>
          <dd>GIWA Sepolia ({chainId})</dd>
          <dt>Launches</dt>
          <dd>
            {launches.length} public launch{launches.length === 1 ? "" : "es"}
          </dd>
        </dl>
      </div>

      <h2>Created launches</h2>
      {launches.length > 0 ? (
        <TokenTable tokens={launches} />
      ) : (
        <div className="empty card">
          <p>No public launches found for this address in the DEMO fixtures.</p>
          <p className="small">
            <Link href="/">Browse all launches</Link>
          </p>
        </div>
      )}

      <h2>Public chain activity (DEMO)</h2>
      <p className="small muted">
        Public activity entries from the DEMO journal. This is sample data, not a live chain
        index.
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Type</th>
              <th>Token</th>
              <th>Detail</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {ACTIVITY.map((a) => (
              <tr key={a.id}>
                <td>{timeAgo(a.time)}</td>
                <td>{a.type}</td>
                <td>{a.token}</td>
                <td>{a.detail}</td>
                <td>
                  <span className={`badge ${STATUS_BADGE[a.status] ?? "badge-muted"}`}>{a.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="notice" style={{ marginTop: 20 }}>
        <strong>Public profile only.</strong> No private drafts, settings, or operator data
        appear on this page. Those are only visible to the account owner in their own DEMO
        preview.
      </div>
    </div>
  );
}
