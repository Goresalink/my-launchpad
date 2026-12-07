"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LOCKS } from "@/lib/fixtures";
import { fmtNum, shortAddr } from "@/lib/format";

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function LockDetailPage({ chainId, lock }: { chainId: string; lock: string }) {
  const lockId = `${chainId}:${lock}`;
  const found = LOCKS.find((l) => l.id === lockId);

  const [claimed, setClaimed] = useState<number | null>(null);
  const [claimable, setClaimable] = useState<number | null>(null);
  const [result, setResult] = useState("");

  const total = found ? found.total : 0;
  const claimedNow = claimed ?? found?.claimed ?? 0;
  const claimableNow = claimable ?? found?.claimable ?? 0;
  const remaining = total - claimedNow - claimableNow;

  const schedule = useMemo(() => {
    if (!found) return null;
    const start = new Date(found.start).getTime();
    const cliff = new Date(found.cliff).getTime();
    const end = new Date(found.end).getTime();
    const now = Date.now();
    const clamp = (v: number) => Math.max(0, Math.min(100, v));
    return {
      elapsedPct: clamp(((now - start) / (end - start)) * 100),
      cliffPct: clamp(((cliff - start) / (end - start)) * 100),
      vestedPct: total > 0 ? clamp(((claimedNow + claimableNow) / total) * 100) : 0,
    };
  }, [found, claimedNow, claimableNow, total]);

  if (!found) {
    return (
      <div>
        <h1>
          Lock not found <span className="mode-chip">DEMO</span>
        </h1>
        <div className="empty card">
          <p>
            No vesting lock with ID <span className="mono">{lockId}</span> exists in the DEMO
            fixtures.
          </p>
          <p className="small">
            Locks created locally in this browser session are not stored on-chain and cannot
            be opened here. <Link href="/vesting">Go back to Token releases</Link>.
          </p>
        </div>
      </div>
    );
  }

  const claimBlockedReason =
    found.status === "completed"
      ? "This lock is completed — everything has already been claimed."
      : found.status === "before-cliff"
        ? `Before cliff — nothing unlocks until the cliff on ${fmtDate(found.cliff)}.`
        : claimableNow <= 0
          ? "Nothing claimable right now."
          : "";
  const canClaim = found.status === "claimable" && claimableNow > 0;

  const claimHistory = [
    {
      date: found.cliff,
      amount: Math.round(claimedNow * 0.6),
      note: "First vested tranche (DEMO fixture)",
    },
    {
      date: new Date(new Date(found.cliff).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      amount: claimedNow - Math.round(claimedNow * 0.6),
      note: "Second vested tranche (DEMO fixture)",
    },
  ].filter((h) => h.amount > 0);

  const simulateClaim = () => {
    setClaimed(claimedNow + claimableNow);
    setClaimable(0);
    setResult(
      `DEMO claim simulated: ${fmtNum(claimableNow)} ${found.tokenSymbol} marked as claimed locally. Nothing was broadcast and no real tokens moved.`
    );
  };

  return (
    <div>
      <p className="small muted">
        <Link href="/vesting">Token releases</Link> / {found.id}
      </p>
      <h1>
        {found.token} ({found.tokenSymbol}) lock <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">Release schedule for a non-revocable vesting lock. Sample DEMO data.</p>

      <div className="card">
        <dl className="kv">
          <dt>Lock ID</dt>
          <dd className="mono">{found.id}</dd>
          <dt>Lock contract</dt>
          <dd className="mono">{shortAddr(found.lockAddress)}</dd>
          <dt>Token</dt>
          <dd>
            {found.token} ({found.tokenSymbol})
          </dd>
          <dt>Recipient</dt>
          <dd className="mono">{shortAddr(found.recipient)}</dd>
          <dt>Status</dt>
          <dd>
            <span className="badge badge-muted">{found.status}</span>
          </dd>
        </dl>
      </div>

      <h2>Funded schedule</h2>
      <div className="card">
        <div className="grid grid-3">
          <div>
            <div className="stat-label">Start</div>
            <div>{fmtDate(found.start)}</div>
          </div>
          <div>
            <div className="stat-label">Cliff</div>
            <div>{fmtDate(found.cliff)}</div>
          </div>
          <div>
            <div className="stat-label">End</div>
            <div>{fmtDate(found.end)}</div>
          </div>
        </div>
        {schedule && (
          <div style={{ marginTop: 16 }}>
            <div
              style={{
                position: "relative",
                height: 12,
                background: "var(--surface-muted)",
                borderRadius: 999,
              }}
              aria-label="Vesting timeline"
            >
              <div
                style={{
                  width: `${schedule.elapsedPct}%`,
                  height: "100%",
                  background: "var(--accent)",
                  borderRadius: 999,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: `${schedule.cliffPct}%`,
                  top: -4,
                  bottom: -4,
                  width: 2,
                  background: "var(--warn)",
                }}
                title="Cliff"
              />
            </div>
            <p className="small muted" style={{ marginTop: 8 }}>
              Purple: time elapsed · amber marker: cliff · vested so far:{" "}
              {schedule.vestedPct.toFixed(1)}% of total.
            </p>
          </div>
        )}
      </div>

      <h2>Totals</h2>
      <div className="grid grid-4" style={{ margin: "12px 0" }}>
        <div className="card">
          <div className="stat-label">Total</div>
          <div className="stat-value">{fmtNum(total)}</div>
        </div>
        <div className="card">
          <div className="stat-label">Claimed</div>
          <div className="stat-value">{fmtNum(claimedNow)}</div>
        </div>
        <div className="card">
          <div className="stat-label">Claimable</div>
          <div className="stat-value">{fmtNum(claimableNow)}</div>
        </div>
        <div className="card">
          <div className="stat-label">Remaining</div>
          <div className="stat-value">{fmtNum(remaining)}</div>
        </div>
      </div>
      <p className="small muted">
        Next unlock: cliff on {fmtDate(found.cliff)} · schedule ends {fmtDate(found.end)}.
      </p>

      <h2>Claim history</h2>
      {claimHistory.length === 0 ? (
        <div className="empty card">
          <p>No claims recorded yet for this lock.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th className="num">Amount</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {claimHistory.map((h, i) => (
                <tr key={i}>
                  <td>{fmtDate(h.date)}</td>
                  <td className="num">
                    {fmtNum(h.amount)} {found.tokenSymbol}
                  </td>
                  <td>{h.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Claim</h3>
        {!canClaim && (
          <div className="notice notice-warn">
            <strong>Claim unavailable.</strong> {claimBlockedReason}
          </div>
        )}
        <button className="btn btn-primary" disabled={!canClaim} onClick={simulateClaim}>
          Simulate claim (DEMO)
        </button>
        {result && (
          <div className="notice notice-success" style={{ marginTop: 12 }}>
            {result}
          </div>
        )}
      </div>

      <div className="notice" style={{ marginTop: 20 }}>
        <strong>Non-revocable lock.</strong> This lock profile cannot be revoked, and the
        recipient cannot be changed after creation.
      </div>
    </div>
  );
}
