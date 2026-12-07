"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getToken, LOCKS, REVENUE } from "@/lib/fixtures";
import { fmtNum, fmtUsd, fmtWeth, shortAddr } from "@/lib/format";
import { phaseLabel, statusLabel } from "@/lib/policy";
import { TokenArt } from "@/components/tokens";

const TABS = ["overview", "economics", "graduation", "revenue", "releases"] as const;
type Tab = (typeof TABS)[number];

function ManageInner({ chainId, token }: { chainId: string; token: string }) {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const tab: Tab = TABS.includes(tabParam as Tab) ? (tabParam as Tab) : "overview";
  const [migrationSimulated, setMigrationSimulated] = useState(false);

  const chainIdNum = Number(chainId);
  const t = getToken(chainIdNum, token);
  const tokenRevenue = t ? REVENUE.filter((r) => r.launch.startsWith(`${t.name} (`)) : [];
  const tokenLocks = t ? LOCKS.filter((l) => l.tokenSymbol === t.symbol) : [];

  if (!t) {
    return (
      <div>
        <h1>
          Launch not found <span className="mode-chip">DEMO</span>
        </h1>
        <div className="empty card">
          <p>
            No token with address <span className="mono">{shortAddr(token)}</span> exists on
            chain {chainId} in the DEMO fixtures.
          </p>
          <p className="small">
            Check the address, or <Link href="/creator">go back to My launches</Link>.
          </p>
        </div>
      </div>
    );
  }

  const phase = phaseLabel(t.phase);
  const status = statusLabel(t.migrationStatus);
  const effectiveStatus = migrationSimulated ? 3 : t.migrationStatus;

  return (
    <div>
      <p className="small muted">
        <Link href="/creator">My launches</Link> / Manage
      </p>
      <h1>
        {t.name} ({t.symbol}) <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">{t.description}</p>

      <div className="tabs" role="tablist" aria-label="Manage launch sections">
        {TABS.map((tb) => (
          <Link
            key={tb}
            href={`/creator/${t.chainId}/${t.address}?tab=${tb}`}
            className={tab === tb ? "active" : ""}
          >
            {tb === "overview"
              ? "Overview"
              : tb === "economics"
                ? "Economics"
                : tb === "graduation"
                  ? "Graduation"
                  : tb === "revenue"
                    ? "Revenue"
                    : "Releases"}
          </Link>
        ))}
      </div>

      {tab === "overview" && (
        <div>
          <div className="card">
            <div className="token-id">
              <TokenArt token={t} size="lg" />
              <span>
                <strong>
                  {t.name} ({t.symbol})
                </strong>
                <br />
                <span className="small muted">
                  by {t.creator} · <span className="mono">{shortAddr(t.address)}</span>
                </span>
              </span>
            </div>
            <div style={{ marginTop: 12 }}>
              <span className={`badge ${phase.badge}`}>{phase.text}</span>{" "}
              <span className={`badge ${status.badge}`}>{status.text}</span>
            </div>
            <dl className="kv" style={{ marginTop: 12 }}>
              <dt>Price</dt>
              <dd className="mono">{t.price.toFixed(8)} WETH</dd>
              <dt>Market cap</dt>
              <dd>{fmtUsd(t.marketCap)}</dd>
              <dt>FDV</dt>
              <dd>{fmtUsd(t.fdv)}</dd>
              <dt>Volume 24h</dt>
              <dd>{fmtUsd(t.volume24h)}</dd>
              <dt>Holders</dt>
              <dd>{fmtNum(t.holders)}</dd>
              <dt>Supply</dt>
              <dd>{fmtNum(t.supply)}</dd>
              <dt>Destination</dt>
              <dd>{t.destination}</dd>
              <dt>Created</dt>
              <dd>{new Date(t.createdAt).toLocaleString("en-US")}</dd>
            </dl>
            <p style={{ marginTop: 12 }}>
              <Link href={`/launch/${t.chainId}/${t.address}`} className="btn btn-sm">
                Open public token page
              </Link>
            </p>
          </div>
        </div>
      )}

      {tab === "economics" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Allocations</h3>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Allocation</th>
                  <th className="num">Share</th>
                  <th>Recipient</th>
                </tr>
              </thead>
              <tbody>
                {t.allocations.map((a) => (
                  <tr key={a.label}>
                    <td>{a.label}</td>
                    <td className="num">{a.pct}%</td>
                    <td>{a.recipient}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>Config identity</h3>
          <dl className="kv">
            <dt>Config ID</dt>
            <dd>#{t.configId}</dd>
            <dt>Config hash</dt>
            <dd className="mono">{shortAddr(t.configHash)}</dd>
            <dt>Quote asset</dt>
            <dd>{t.quoteAsset}</dd>
            <dt>Graduation target</dt>
            <dd>
              {t.quoteTarget} {t.quoteAsset}
            </dd>
          </dl>
          <div className="notice">
            <strong>Fee note.</strong> Trading on the curve carries a 1% demo fee, and creator
            fees accrue in the Creator FeeVault in WETH. Figures here are fictional DEMO
            sample data.
          </div>
        </div>
      )}

      {tab === "graduation" && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Graduation progress</h3>
          <div className="progress" aria-label={`Graduation progress ${t.progress}%`}>
            <div style={{ width: `${t.progress}%` }} />
          </div>
          <p className="small muted" style={{ marginTop: 6 }}>
            {t.quoteReserve.toFixed(2)} / {t.quoteTarget} {t.quoteAsset} · {t.progress}%
          </p>
          <dl className="kv">
            <dt>Quote reserve</dt>
            <dd>
              {t.quoteReserve.toFixed(2)} {t.quoteAsset}
            </dd>
            <dt>Quote target</dt>
            <dd>
              {t.quoteTarget} {t.quoteAsset}
            </dd>
            <dt>Status</dt>
            <dd>
              <span className={`badge ${status.badge}`}>{status.text}</span>
            </dd>
          </dl>

          {effectiveStatus === 2 && !migrationSimulated && (
            <div>
              <div className="notice notice-warn">
                <strong>Ready to migrate.</strong> The curve target of {t.quoteTarget}{" "}
                {t.quoteAsset} is reached, but no pool exists yet. Migration is a separate
                step from the final buy, and it needs the creator&apos;s signature in live
                mode.
              </div>
              <button className="btn btn-primary" onClick={() => setMigrationSimulated(true)}>
                Simulate migration (DEMO)
              </button>
            </div>
          )}

          {migrationSimulated && (
            <div className="notice notice-success">
              <strong>Migration simulated — DEMO only, no pool created.</strong>
              <p className="small" style={{ marginTop: 6 }}>
                This is a local simulation. Nothing was broadcast and no liquidity pool was
                created. In live mode this step would create the {t.destination} pool.
              </p>
            </div>
          )}

          {t.migrationStatus === 3 && (
            <div className="notice notice-success">
              <strong>Migrated.</strong> This token graduated and now trades in its{" "}
              {t.destination} pool.
              <p style={{ marginTop: 8 }}>
                <Link href="/liquidity" className="btn btn-sm">
                  View liquidity
                </Link>
              </p>
            </div>
          )}

          {t.migrationStatus < 2 && (
            <div className="notice">
              <strong>Not ready yet.</strong> The curve is still filling — migration unlocks
              once the quote reserve reaches {t.quoteTarget} {t.quoteAsset}.
            </div>
          )}
        </div>
      )}

      {tab === "revenue" && (
        <div>
          {tokenRevenue.length === 0 ? (
            <div className="empty card">
              <p>No revenue rows for {t.name} in the DEMO fixtures.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Source</th>
                    <th>Role</th>
                    <th>Asset</th>
                    <th className="num">Claimable</th>
                    <th className="num">Claimed</th>
                  </tr>
                </thead>
                <tbody>
                  {tokenRevenue.map((r, i) => (
                    <tr key={`${r.source}-${i}`}>
                      <td>{r.source}</td>
                      <td>{r.role}</td>
                      <td>{r.asset}</td>
                      <td className="num">{fmtWeth(r.claimable)}</td>
                      <td className="num">{fmtWeth(r.claimed)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="small muted" style={{ marginTop: 8 }}>
            <Link href="/revenue">Open full revenue page</Link>
          </p>
        </div>
      )}

      {tab === "releases" && (
        <div>
          {tokenLocks.length === 0 ? (
            <div className="empty card">
              <p>No vesting locks for {t.name} in the DEMO fixtures.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Lock</th>
                    <th>Recipient</th>
                    <th className="num">Total</th>
                    <th className="num">Claimed</th>
                    <th className="num">Claimable</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tokenLocks.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <Link href={`/vesting/${l.chainId}/${l.id.split(":")[1]}`}>{l.id}</Link>
                      </td>
                      <td className="mono">{shortAddr(l.recipient)}</td>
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
    </div>
  );
}

export default function ManageLaunchClient({ chainId, token }: { chainId: string; token: string }) {
  return (
    <Suspense>
      <ManageInner chainId={chainId} token={token} />
    </Suspense>
  );
}
