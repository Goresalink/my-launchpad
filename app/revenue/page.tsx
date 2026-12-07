"use client";

import { useMemo, useState } from "react";
import { REVENUE } from "@/lib/fixtures";
import { fmtWeth } from "@/lib/format";
import type { RevenueRow } from "@/lib/types";

interface ClaimedState {
  claimable: number;
  claimed: number;
}

export default function RevenuePage() {
  const [sourceFilter, setSourceFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [reviewKey, setReviewKey] = useState<string | null>(null);
  const [claimedState, setClaimedState] = useState<Record<string, ClaimedState>>({});
  const [results, setResults] = useState<Record<string, string>>({});

  const sources = useMemo(() => ["All", ...Array.from(new Set(REVENUE.map((r) => r.source)))], []);
  const roles = useMemo(() => ["All", ...Array.from(new Set(REVENUE.map((r) => r.role)))], []);

  const rows = useMemo(
    () =>
      REVENUE.map((r, i) => {
        const key = `${r.source}|${r.launch}|${r.role}|${i}`;
        const override = claimedState[key];
        return { ...r, key, claimable: override ? override.claimable : r.claimable, claimed: override ? override.claimed : r.claimed };
      }).filter((r) => {
        if (sourceFilter !== "All" && r.source !== sourceFilter) return false;
        if (roleFilter !== "All" && r.role !== roleFilter) return false;
        return true;
      }),
    [sourceFilter, roleFilter, claimedState]
  );

  const totalClaimable = rows.reduce((s, r) => s + r.claimable, 0);
  const totalClaimed = rows.reduce((s, r) => s + r.claimed, 0);
  const reviewRow = rows.find((r) => r.key === reviewKey) ?? null;

  const simulateClaim = (row: RevenueRow & { key: string }) => {
    setClaimedState((prev) => ({
      ...prev,
      [row.key]: { claimable: 0, claimed: row.claimed + row.claimable },
    }));
    setResults((prev) => ({
      ...prev,
      [row.key]: `DEMO claim simulated: ${fmtWeth(row.claimable)} ${row.asset} from ${row.source} (${row.launch}) marked as claimed locally. Nothing was broadcast and no real funds moved.`,
    }));
  };

  return (
    <div>
      <h1>
        Revenue and claims <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Creator and partner fees from the DEMO fixtures. All amounts are fictional sample
        data in WETH — no real funds are involved.
      </p>

      <div className="grid grid-3" style={{ margin: "12px 0" }}>
        <div className="card">
          <div className="stat-label">Claimable total</div>
          <div className="stat-value">{fmtWeth(totalClaimable)}</div>
        </div>
        <div className="card">
          <div className="stat-label">Claimed total</div>
          <div className="stat-value">{fmtWeth(totalClaimed)}</div>
        </div>
        <div className="card">
          <div className="stat-label">Asset</div>
          <div className="stat-value">WETH</div>
        </div>
      </div>

      <div className="toolbar">
        <label className="small" htmlFor="rev-source">
          Source
        </label>
        <select
          id="rev-source"
          className="input"
          style={{ width: 220 }}
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
        >
          {sources.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <label className="small" htmlFor="rev-role">
          Role
        </label>
        <select
          id="rev-role"
          className="input"
          style={{ width: 180 }}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          {roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Source</th>
              <th>Launch</th>
              <th>Asset</th>
              <th>Role</th>
              <th className="num">Claimable</th>
              <th className="num">Claimed</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td>{r.source}</td>
                <td>{r.launch}</td>
                <td>{r.asset}</td>
                <td>{r.role}</td>
                <td className="num">{fmtWeth(r.claimable)}</td>
                <td className="num">{fmtWeth(r.claimed)}</td>
                <td>
                  <button
                    className="btn btn-sm"
                    onClick={() => setReviewKey(reviewKey === r.key ? null : r.key)}
                    disabled={r.claimable <= 0}
                  >
                    Review claim
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && (
        <div className="empty card">
          <p>No revenue rows match these filters.</p>
        </div>
      )}

      {reviewRow && (
        <div className="card" style={{ marginTop: 12 }}>
          <h3 style={{ marginTop: 0 }}>Review claim — DEMO</h3>
          <dl className="kv">
            <dt>Source</dt>
            <dd>{reviewRow.source}</dd>
            <dt>Launch</dt>
            <dd>{reviewRow.launch}</dd>
            <dt>Recipient</dt>
            <dd>
              {reviewRow.role} (DEMO preview — no real wallet connected)
            </dd>
            <dt>Asset / amount</dt>
            <dd>
              {fmtWeth(reviewRow.claimable)} {reviewRow.asset}
            </dd>
            <dt>Already claimed</dt>
            <dd>{fmtWeth(reviewRow.claimed)}</dd>
            <dt>Costs</dt>
            <dd>DEMO simulation only — no gas is spent and nothing is broadcast.</dd>
          </dl>
          <button className="btn btn-primary" onClick={() => simulateClaim(reviewRow)}>
            Simulate claim (DEMO)
          </button>{" "}
          <button className="btn" onClick={() => setReviewKey(null)}>
            Close
          </button>
          {results[reviewRow.key] && (
            <div className="notice notice-success" style={{ marginTop: 12 }}>
              {results[reviewRow.key]}
            </div>
          )}
        </div>
      )}

      <div className="notice" style={{ marginTop: 20 }}>
        <strong>Batch claiming is not available in DEMO.</strong> Claims are reviewed and
        simulated one row at a time, and every simulation is local only — nothing is
        broadcast and no receipt is real.
      </div>
    </div>
  );
}
