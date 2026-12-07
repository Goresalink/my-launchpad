"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ACTIVITY, LOCKS, POSITIONS, REVENUE, TOKENS } from "@/lib/fixtures";
import { fmtNum, fmtWeth, shortAddr, timeAgo } from "@/lib/format";
import { getScenario } from "@/lib/store";
import type { Scenario } from "@/lib/types";

const TABS = ["holdings", "positions", "releases", "activity"] as const;
type Tab = (typeof TABS)[number];

const HOLDINGS: { symbol: string; amount: number }[] = [
  { symbol: "EMBR", amount: 250000 },
  { symbol: "JSPR", amount: 120000 },
  { symbol: "BSLT", amount: 80000 },
];

function scenarioAddress(s: Scenario): string {
  if (s === "recipient") return "0x0000000000000000000000000000000000009001";
  if (s === "creator") return "0x0000000000000000000000000000000000009004";
  return "0x0000000000000000000000000000000000009001";
}

function PortfolioInner() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const tab: Tab = TABS.includes(tabParam as Tab) ? (tabParam as Tab) : "holdings";
  const [scenario, setScenario] = useState<Scenario>("visitor");

  useEffect(() => {
    setScenario(getScenario());
    const on = () => setScenario(getScenario());
    window.addEventListener("ml-scenario", on);
    return () => window.removeEventListener("ml-scenario", on);
  }, []);

  const myAddress = scenarioAddress(scenario);
  const holdings = HOLDINGS.map((h) => {
    const token = TOKENS.find((t) => t.symbol === h.symbol);
    const valueWeth = token ? h.amount * token.price : 0;
    return { ...h, token, valueWeth };
  });
  const totalValueWeth = holdings.reduce((s, h) => s + h.valueWeth, 0);
  const claimableFees = REVENUE.reduce((s, r) => s + r.claimable, 0);
  const claimedFees = REVENUE.reduce((s, r) => s + r.claimed, 0);
  const myLocks = LOCKS.filter((l) => l.recipient.toLowerCase() === myAddress.toLowerCase());
  const nextRelease = myLocks.length > 0 ? myLocks[0] : null;
  const totalClaimableLocks = myLocks.reduce((s, l) => s + l.claimable, 0);
  const pendingOps = ACTIVITY.filter((a) => a.status === "pending");

  if (scenario === "visitor") {
    return (
      <div>
        <h1>
          My portfolio <span className="mode-chip">DEMO</span>
        </h1>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>No wallet connected in DEMO</h2>
          <p>
            Your portfolio is empty in the visitor preview because no wallet is connected.
            This DEMO never connects a real wallet — switch to a preview scenario (holder,
            creator, or recipient) to see sample holdings, or read the guide first.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link href="/get-started" className="btn btn-primary">
              Get started
            </Link>
            <Link href="/" className="btn">
              Browse launches
            </Link>
          </div>
          <p className="small muted" style={{ marginTop: 12 }}>
            Preview scenario: <strong>{scenario}</strong> (fictional sample data only — not a
            real wallet or account).
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>
        My portfolio <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Sample holdings for the <strong>{scenario}</strong> preview scenario (
        <span className="mono">{shortAddr(myAddress)}</span>). Fictional DEMO data — not a
        real wallet or account.
      </p>

      <div className="grid grid-4" style={{ margin: "12px 0" }}>
        <div className="card">
          <div className="stat-label">Holdings value</div>
          <div className="stat-value">{fmtWeth(totalValueWeth)}</div>
        </div>
        <div className="card">
          <div className="stat-label">Claimable fees</div>
          <div className="stat-value">{fmtWeth(claimableFees)}</div>
        </div>
        <div className="card">
          <div className="stat-label">Claimed fees</div>
          <div className="stat-value">{fmtWeth(claimedFees)}</div>
        </div>
        <div className="card">
          <div className="stat-label">Claimable releases</div>
          <div className="stat-value">{fmtNum(totalClaimableLocks)}</div>
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Portfolio sections">
        {TABS.map((t) => (
          <Link key={t} href={`/portfolio?tab=${t}`} className={tab === t ? "active" : ""}>
            {t === "holdings" ? "Holdings" : t === "positions" ? "Positions" : t === "releases" ? "Releases" : "Activity"}
          </Link>
        ))}
      </div>

      {tab === "holdings" && (
        <div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th className="num">Balance</th>
                  <th className="num">Price (WETH)</th>
                  <th className="num">Value (WETH)</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => (
                  <tr key={h.symbol}>
                    <td>
                      {h.token ? (
                        <Link href={`/launch/${h.token.chainId}/${h.token.address}`}>
                          <strong>{h.token.name}</strong> <span className="muted">{h.symbol}</span>
                        </Link>
                      ) : (
                        <strong>{h.symbol}</strong>
                      )}
                    </td>
                    <td className="num">{fmtNum(h.amount)}</td>
                    <td className="num mono">{h.token ? h.token.price.toFixed(8) : "—"}</td>
                    <td className="num">{fmtWeth(h.valueWeth)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 8 }}>
            Prices are DEMO sample prices. Values are computed from those sample prices only
            and are not real market values.
          </p>
        </div>
      )}

      {tab === "positions" && (
        <div>
          {POSITIONS.length === 0 ? (
            <div className="empty card">
              <p>No LP positions in this DEMO scenario.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Model</th>
                    <th>Pool</th>
                    <th>Token</th>
                    <th className="num">Principal (WETH)</th>
                    <th className="num">Fees (WETH)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {POSITIONS.map((p) => (
                    <tr key={p.key}>
                      <td>{p.model}</td>
                      <td className="mono">{shortAddr(p.pool)}</td>
                      <td>
                        {p.token} ({p.tokenSymbol})
                      </td>
                      <td className="num">{fmtWeth(p.principal)}</td>
                      <td className="num">{fmtWeth(p.fees)}</td>
                      <td>
                        <span className={`badge ${p.status === "active" ? "badge-graduated" : "badge-muted"}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="card" style={{ marginTop: 12 }}>
            <h3 style={{ marginTop: 0 }}>Claimable fees summary</h3>
            <dl className="kv">
              <dt>Total claimable</dt>
              <dd>{fmtWeth(claimableFees)}</dd>
              <dt>Total claimed</dt>
              <dd>{fmtWeth(claimedFees)}</dd>
              <dt>Asset</dt>
              <dd>WETH</dd>
            </dl>
            <p className="small muted">
              See the full breakdown on <Link href="/revenue">Revenue</Link>.
            </p>
          </div>
        </div>
      )}

      {tab === "releases" && (
        <div>
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Releases summary</h3>
            {nextRelease ? (
              <dl className="kv">
                <dt>Next release</dt>
                <dd>
                  {nextRelease.token} ({nextRelease.tokenSymbol}) — cliff{" "}
                  {new Date(nextRelease.cliff).toLocaleDateString("en-US")}
                </dd>
                <dt>Claimable now</dt>
                <dd>{fmtNum(totalClaimableLocks)} tokens</dd>
                <dt>Locks</dt>
                <dd>{myLocks.length}</dd>
              </dl>
            ) : (
              <p className="muted">No receivable locks for this preview scenario.</p>
            )}
            <p className="small muted">
              <Link href="/vesting">Open Token releases</Link>
            </p>
          </div>
          {myLocks.length > 0 && (
            <div className="table-wrap" style={{ marginTop: 12 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Lock</th>
                    <th>Token</th>
                    <th className="num">Total</th>
                    <th className="num">Claimed</th>
                    <th className="num">Claimable</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myLocks.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <Link href={`/vesting/${l.chainId}/${l.id.split(":")[1]}`}>{l.id}</Link>
                      </td>
                      <td>
                        {l.token} ({l.tokenSymbol})
                      </td>
                      <td className="num">{fmtNum(l.total)}</td>
                      <td className="num">{fmtNum(l.claimed)}</td>
                      <td className="num">{fmtNum(l.claimable)}</td>
                      <td>
                        <span className="badge badge-muted">{l.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "activity" && (
        <div>
          <h3>Pending operations</h3>
          {pendingOps.length === 0 ? (
            <div className="empty card">
              <p>No pending operations.</p>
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
                  </tr>
                </thead>
                <tbody>
                  {pendingOps.map((a) => (
                    <tr key={a.id}>
                      <td>{timeAgo(a.time)}</td>
                      <td>{a.type}</td>
                      <td>{a.token}</td>
                      <td>{a.detail}</td>
                      <td>
                        <span className="badge badge-near">{a.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="small muted" style={{ marginTop: 8 }}>
            <Link href="/activity">View full activity</Link> · pending entries are DEMO
            journal fixtures.
          </p>
        </div>
      )}
    </div>
  );
}

export default function PortfolioPage() {
  return (
    <Suspense>
      <PortfolioInner />
    </Suspense>
  );
}
