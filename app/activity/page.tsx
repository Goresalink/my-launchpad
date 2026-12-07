"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ACTIVITY, CHAIN_ID } from "@/lib/fixtures";
import { shortAddr, timeAgo } from "@/lib/format";

const TYPE_FILTERS = ["All", "Trades", "Launches", "Claims", "Liquidity"] as const;
type TypeFilter = (typeof TYPE_FILTERS)[number];

const STATUS_FILTERS = ["All", "verified", "pending", "reverted", "rejected", "unknown"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

const STATUS_BADGE: Record<string, string> = {
  verified: "badge-graduated",
  pending: "badge-near",
  reverted: "badge-danger",
  rejected: "badge-danger",
  unknown: "badge-muted",
};

function typeCategory(type: string): TypeFilter {
  if (type === "Buy" || type === "Sell") return "Trades";
  if (type === "Create token") return "Launches";
  if (type === "Claim fees") return "Claims";
  if (type === "Migration") return "Liquidity";
  return "All";
}

export default function ActivityPage() {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [exported, setExported] = useState(false);

  const entries = useMemo(
    () =>
      ACTIVITY.filter((a) => {
        if (typeFilter !== "All" && typeCategory(a.type) !== typeFilter) return false;
        if (statusFilter !== "All" && a.status !== statusFilter) return false;
        return true;
      }),
    [typeFilter, statusFilter]
  );

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(ACTIVITY, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-launchpad-activity-demo.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 3000);
  };

  return (
    <div>
      <h1>
        Activity <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Every entry below is a local journal fixture — sample data only, not indexed chain
        history. A local journal is what this DEMO records on this device; indexed history
        would come from reading the chain, which DEMO mode does not do.
      </p>

      <div className="toolbar">
        <div className="chip-row" role="group" aria-label="Filter by type">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f}
              className={`chip${typeFilter === f ? " active" : ""}`}
              onClick={() => setTypeFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="chip-row" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              className={`chip${statusFilter === f ? " active" : ""}`}
              onClick={() => setStatusFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <span style={{ flex: 1 }} />
        <button className="btn" onClick={exportJson}>
          Export JSON
        </button>
      </div>
      {exported && (
        <p className="small" style={{ color: "var(--success)" }}>
          Downloaded my-launchpad-activity-demo.json ({ACTIVITY.length} entries).
        </p>
      )}

      <p className="small muted">
        {entries.length} entr{entries.length === 1 ? "y" : "ies"} shown · {ACTIVITY.length} total
        in the DEMO journal.
      </p>

      {entries.length === 0 ? (
        <div className="empty card">
          <p>No activity matches these filters.</p>
          <button
            className="btn btn-sm"
            onClick={() => {
              setTypeFilter("All");
              setStatusFilter("All");
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Type</th>
                <th>Token</th>
                <th>Detail</th>
                <th>Status</th>
                <th>Hash</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((a) => (
                <tr key={a.id}>
                  <td>{timeAgo(a.time)}</td>
                  <td>{a.type}</td>
                  <td>{a.token}</td>
                  <td>{a.detail}</td>
                  <td>
                    <span className={`badge ${STATUS_BADGE[a.status] ?? "badge-muted"}`}>{a.status}</span>
                  </td>
                  <td>
                    <Link href={`/transactions/${CHAIN_ID}/${a.hash}`} className="mono">
                      {shortAddr(a.hash)}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
