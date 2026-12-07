"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { REVENUE, TOKENS } from "@/lib/fixtures";
import { fmtUsd, fmtWeth } from "@/lib/format";
import { clearDraft, getDraft, getScenario } from "@/lib/store";
import { TokenTable } from "@/components/tokens";
import type { Scenario, TokenDraft } from "@/lib/types";

export default function CreatorPage() {
  const [scenario, setScenario] = useState<Scenario>("visitor");
  const [draft, setDraft] = useState<TokenDraft | null>(null);

  useEffect(() => {
    setScenario(getScenario());
    setDraft(getDraft());
    const on = () => {
      setScenario(getScenario());
      setDraft(getDraft());
    };
    window.addEventListener("ml-scenario", on);
    return () => window.removeEventListener("ml-scenario", on);
  }, []);

  const owned = TOKENS.filter((t) => t.creator === "harborclub");
  const claimable = REVENUE.reduce((s, r) => s + r.claimable, 0);
  const claimed = REVENUE.reduce((s, r) => s + r.claimed, 0);

  return (
    <div>
      <h1>
        My launches <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Launches owned by the <strong>{scenario}</strong> preview scenario. Fictional DEMO
        data — not a real wallet or account.
      </p>

      {scenario === "visitor" && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>No launches to show yet</h2>
          <p>
            You are browsing as a visitor, so no creator data is available. Switch to the{" "}
            <strong>Creator</strong> preview scenario to see sample launches, or read the
            guide to create your first token.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href="/get-started" className="btn btn-primary">
              Get started
            </Link>
            <Link href="/create" className="btn">
              Create a token
            </Link>
          </div>
        </div>
      )}

      {(scenario === "recipient" || scenario === "holder") && (
        <div className="notice">
          <strong>Creator data is hidden in this preview.</strong>
          <p className="small" style={{ marginTop: 6 }}>
            Switch to the <strong>Creator</strong> preview scenario (use the scenario selector
            in the header) to see creator launches, earnings, and drafts. This DEMO preview
            only shows fictional sample data for the selected scenario.
          </p>
        </div>
      )}

      {scenario === "creator" && (
        <div>
          <div className="toolbar">
            <Link href="/create" className="btn btn-primary">
              Create a token
            </Link>
            <Link href="/revenue" className="btn">
              View revenue
            </Link>
          </div>

          {draft && (
            <div className="notice notice-warn">
              <strong>Unfinished draft: {draft.name || "(unnamed token)"}</strong>
              <p className="small" style={{ marginTop: 6 }}>
                Symbol: {draft.symbol || "—"} · Last updated{" "}
                {new Date(draft.updatedAt).toLocaleString("en-US")} (DEMO, stored locally).
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <Link href="/create" className="btn btn-sm btn-primary">
                  Resume editing
                </Link>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => {
                    clearDraft();
                    setDraft(null);
                  }}
                >
                  Discard draft
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-3" style={{ margin: "12px 0" }}>
            <div className="card">
              <div className="stat-label">Launches</div>
              <div className="stat-value">{owned.length}</div>
            </div>
            <div className="card">
              <div className="stat-label">Claimable revenue</div>
              <div className="stat-value">{fmtWeth(claimable)}</div>
            </div>
            <div className="card">
              <div className="stat-label">Claimed revenue</div>
              <div className="stat-value">{fmtWeth(claimed)}</div>
            </div>
          </div>

          <h2>Owned launches</h2>
          {owned.length === 0 ? (
            <div className="empty card">
              <p>No launches owned in this DEMO scenario.</p>
            </div>
          ) : (
            <TokenTable tokens={owned} />
          )}

          <div className="card" style={{ marginTop: 12 }}>
            <h3 style={{ marginTop: 0 }}>Earnings summary (DEMO)</h3>
            <dl className="kv">
              <dt>Claimable</dt>
              <dd>{fmtWeth(claimable)}</dd>
              <dt>Claimed</dt>
              <dd>{fmtWeth(claimed)}</dd>
              <dt>Asset</dt>
              <dd>WETH</dd>
            </dl>
            <p className="small muted">
              Revenue figures are fictional sample data. See{" "}
              <Link href="/revenue">Revenue</Link> for the per-source breakdown. Combined
              sample market cap of owned launches: {fmtUsd(owned.reduce((s, t) => s + t.marketCap, 0))}.
            </p>
          </div>
        </div>
      )}

      {scenario === "operator" && (
        <div className="notice">
          <strong>Operator preview.</strong> Operator data lives on the operator screens, not
          here. Switch to the <strong>Creator</strong> preview scenario to see creator
          launches.
        </div>
      )}
    </div>
  );
}
