"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CHAIN_ID, LOCKS, getToken, holdersFor, tradesFor } from "@/lib/fixtures";
import { PhaseBadge, TokenArt, WatchButton } from "@/components/tokens";
import ChartPanel from "@/components/ChartPanel";
import TradePanel from "@/components/TradePanel";
import { ageLabel, fmtNum, fmtPct, fmtUsd, fmtWeth, shortAddr, timeAgo } from "@/lib/format";
import { DESTINATIONS, statusLabel } from "@/lib/policy";

type Tab = "trades" | "holders" | "about" | "releases";

const TABS: { value: Tab; label: string }[] = [
  { value: "trades", label: "Trades" },
  { value: "holders", label: "Holders" },
  { value: "about", label: "About" },
  { value: "releases", label: "Releases" },
];

function TokenDetailInner({ chainId, token: address }: { chainId: string; token: string }) {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const tab: Tab = TABS.some((t) => t.value === tabParam) ? (tabParam as Tab) : "trades";

  const [copied, setCopied] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportSent, setReportSent] = useState(false);

  const parsedChainId = Number(chainId);
  const token = Number.isFinite(parsedChainId) ? getToken(parsedChainId, address) : undefined;

  if (!token) {
    return (
      <div>
        <h1>
          Token not found <span className="mode-chip">DEMO</span>
        </h1>
        <div className="card">
          <p>
            <strong>Token not found in this DEMO dataset.</strong>
          </p>
          <p className="muted">
            No token with address <span className="mono">{address}</span> on chain{" "}
            {chainId} exists in the sample data. The DEMO dataset only contains the
            fictional tokens listed on the explore page.
          </p>
          <Link href="/launches" className="btn btn-primary">
            Browse launches
          </Link>
        </div>
      </div>
    );
  }

  const trades = tradesFor(token);
  const holders = holdersFor(token);
  const locks = LOCKS.filter((l) => l.tokenSymbol === token.symbol);
  const status = statusLabel(token.migrationStatus);
  const destination = DESTINATIONS[token.destination];
  const t = token; // captured: narrowing does not survive into closures

  function copyAddress() {
    void navigator.clipboard?.writeText(t.address).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function submitReport(e: React.FormEvent) {
    e.preventDefault();
    setReportSent(true);
  }

  return (
    <div>
      {/* Identity strip */}
      <div className="card">
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
          <TokenArt token={token} size="lg" />
          <div style={{ flex: 1, minWidth: 220 }}>
            <h1 style={{ marginBottom: 2 }}>
              {token.name} <span className="muted">{token.symbol}</span>
            </h1>
            <p className="small muted" style={{ marginBottom: 6 }}>
              Chain {token.chainId === CHAIN_ID ? "GIWA Sepolia" : token.chainId} ({token.chainId}) ·{" "}
              <span className="mono">{token.address}</span>{" "}
              <button className="btn btn-sm" onClick={copyAddress}>
                {copied ? "Copied" : "Copy"}
              </button>
            </p>
            <p className="small" style={{ marginBottom: 6 }}>
              Creator:{" "}
              <Link href={`/profile/${token.chainId}/${token.creatorAddress}`}>
                {token.creator} ({shortAddr(token.creatorAddress)})
              </Link>
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <PhaseBadge token={token} />
              {token.socials.website && (
                <a href={token.socials.website} target="_blank" rel="noreferrer">
                  Website
                </a>
              )}
              {token.socials.x && (
                <a
                  href={`https://x.com/${token.socials.x.replace(/^@/, "")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {token.socials.x}
                </a>
              )}
              {token.socials.telegram && (
                <a
                  href={`https://t.me/${token.socials.telegram}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Telegram
                </a>
              )}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <WatchButton tokenId={token.id} />
            <button className="btn btn-sm" onClick={() => setShowReport((v) => !v)}>
              Report
            </button>
          </div>
        </div>

        {showReport && (
          <div style={{ marginTop: 14, borderTop: "1px solid var(--border)", paddingTop: 12 }}>
            {reportSent ? (
              <div className="notice notice-warn" style={{ margin: 0 }}>
                <strong>Report channel not configured in DEMO — setup required.</strong>
                <p className="small" style={{ marginTop: 6 }}>
                  This report was not sent anywhere. Reporting needs a configured moderation
                  channel in live mode.
                </p>
              </div>
            ) : (
              <form onSubmit={submitReport}>
                <label className="field" htmlFor="report-reason">
                  Why are you reporting {token.name} ({token.symbol})?
                </label>
                <textarea
                  id="report-reason"
                  className="input"
                  rows={3}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Describe the issue (DEMO — this form does not send anywhere yet)"
                />
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Submit report (DEMO)
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => setShowReport(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-4" style={{ margin: "12px 0" }}>
        <div className="card">
          <div className="stat-label">Price</div>
          <div className="stat-value mono" style={{ fontSize: 16 }}>
            {token.price.toFixed(8)} WETH
          </div>
          <div className={`small ${token.change24h >= 0 ? "pos" : "neg"}`}>{fmtPct(token.change24h)} (24h)</div>
        </div>
        <div className="card">
          <div className="stat-label">Market cap</div>
          <div className="stat-value">{fmtUsd(token.marketCap)}</div>
          <div className="small muted">FDV {fmtUsd(token.fdv)}</div>
        </div>
        <div className="card">
          <div className="stat-label">Volume 24h</div>
          <div className="stat-value">{fmtUsd(token.volume24h)}</div>
          <div className="small muted">{fmtNum(token.buyers24h)} buyers (24h)</div>
        </div>
        <div className="card">
          <div className="stat-label">Holders</div>
          <div className="stat-value">{fmtNum(token.holders)}</div>
          <div className="small muted">Age {ageLabel(token.ageHours)}</div>
        </div>
      </div>

      {/* Graduation panel */}
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Graduation</h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className={`badge ${status.badge}`}>{status.text}</span>
          <PhaseBadge token={token} />
          <span className="small muted">
            Destination: {destination.label} — {destination.description}
          </span>
        </div>
        <div className="progress" style={{ marginTop: 12 }} aria-label={`Graduation progress ${token.progress}%`}>
          <div style={{ width: `${token.progress}%` }} />
        </div>
        <dl className="kv" style={{ marginTop: 12 }}>
          <dt>Quote reserve</dt>
          <dd>
            {fmtWeth(token.quoteReserve)} of {fmtWeth(token.quoteTarget)} target ({token.quoteAsset})
          </dd>
          <dt>Progress</dt>
          <dd>{token.progress}%</dd>
          <dt>Migration status</dt>
          <dd>
            {token.migrationStatus === 2
              ? "ReadyToMigrate (status 2) — target reached, migration not yet done. This is a separate state from Migrated."
              : token.migrationStatus === 3
                ? "Migrated (status 3) — the token has moved to its pool. This is a separate state from ReadyToMigrate."
                : `Status ${token.migrationStatus} — ${status.text}`}
          </dd>
        </dl>
        {token.migrationStatus === 2 && (
          <p className="small muted">
            Ready to migrate: the curve target is reached, but no pool exists yet. Migration is
            a separate step from the final buy.
          </p>
        )}
        {token.migrationStatus === 3 && (
          <p className="small muted">
            This token graduated. Trading continues in its {token.destination} pool — the same
            token page is kept after graduation.
          </p>
        )}
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1fr 340px", marginTop: 12, alignItems: "start" }}>
        <div>
          <div className="card">
            <ChartPanel token={token} />
          </div>

          <div className="tabs" role="tablist" aria-label="Research tabs" style={{ marginTop: 20 }}>
            {TABS.map((t) => (
              <Link
                key={t.value}
                role="tab"
                aria-selected={tab === t.value}
                className={tab === t.value ? "active" : ""}
                href={`/launch/${token.chainId}/${token.address}?tab=${t.value}`}
              >
                {t.label}
              </Link>
            ))}
          </div>

          {tab === "trades" && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Side</th>
                    <th className="num">Amount ({token.symbol})</th>
                    <th className="num">Amount (WETH)</th>
                    <th className="num">Price (WETH)</th>
                    <th>Account</th>
                    <th>Tx</th>
                  </tr>
                </thead>
                <tbody>
                  {trades.map((tr) => (
                    <tr key={tr.hash}>
                      <td>{timeAgo(tr.time)}</td>
                      <td className={tr.side === "buy" ? "pos" : "neg"}>{tr.side}</td>
                      <td className="num">{fmtNum(tr.amountToken)}</td>
                      <td className="num">{tr.amountQuote.toFixed(4)}</td>
                      <td className="num mono">{tr.price.toFixed(8)}</td>
                      <td className="mono">{shortAddr(tr.account)}</td>
                      <td className="mono">{shortAddr(tr.hash)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="small muted" style={{ padding: "8px 12px" }}>
                DEMO trades generated from fixture data — not real transactions.
              </p>
            </div>
          )}

          {tab === "holders" && (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Address</th>
                    <th className="num">Balance ({token.symbol})</th>
                    <th className="num">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {holders.map((h, i) => (
                    <tr key={h.address}>
                      <td>{i + 1}</td>
                      <td className="mono">{shortAddr(h.address)}</td>
                      <td className="num">{fmtNum(h.balance)}</td>
                      <td className="num">{h.share.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="small muted" style={{ padding: "8px 12px" }}>
                DEMO holder distribution from fixture data.
              </p>
            </div>
          )}

          {tab === "about" && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>About {token.name}</h3>
              <p>{token.description}</p>
              <dl className="kv">
                <dt>Creator</dt>
                <dd>
                  <Link href={`/profile/${token.chainId}/${token.creatorAddress}`}>
                    {token.creator} ({shortAddr(token.creatorAddress)})
                  </Link>
                </dd>
                <dt>Contract</dt>
                <dd className="mono">{token.address}</dd>
                <dt>Config</dt>
                <dd>
                  Config #{token.configId} · hash{" "}
                  <span className="mono">{shortAddr(token.configHash)}</span>
                </dd>
                <dt>Supply</dt>
                <dd>
                  {fmtNum(token.supply)} {token.symbol} · {token.decimals} decimals
                </dd>
                <dt>Created</dt>
                <dd>{new Date(token.createdAt).toLocaleString("en-GB")}</dd>
                <dt>Fees</dt>
                <dd>1% demo trading fee (see Trade panel). No real fees are charged in DEMO.</dd>
              </dl>
              <h3>Allocations</h3>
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
                    {token.allocations.map((a) => (
                      <tr key={a.label}>
                        <td>{a.label}</td>
                        <td className="num">{a.pct}%</td>
                        <td>{a.recipient}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3>LP &amp; vesting terms</h3>
              <p className="small">
                On graduation, {token.quoteTarget} WETH of quote reserve migrates into a{" "}
                {destination.label} pool. The team allocation (see table above) is locked and
                vests under the locks listed in the Releases tab. Vesting schedules are DEMO
                fixture data; no real tokens are locked.
              </p>
            </div>
          )}

          {tab === "releases" && (
            <div>
              {locks.length === 0 ? (
                <div className="empty card">
                  <p>No vesting locks for {token.symbol} in this DEMO dataset.</p>
                </div>
              ) : (
                <div className="grid">
                  {locks.map((l) => (
                    <article key={l.id} className="card">
                      <h3 style={{ marginTop: 0 }}>
                        Lock {shortAddr(l.lockAddress)} — {l.token} ({l.tokenSymbol})
                      </h3>
                      <dl className="kv">
                        <dt>Status</dt>
                        <dd>{l.status}</dd>
                        <dt>Total</dt>
                        <dd>{fmtNum(l.total)} {l.tokenSymbol}</dd>
                        <dt>Claimed</dt>
                        <dd>{fmtNum(l.claimed)} {l.tokenSymbol}</dd>
                        <dt>Claimable</dt>
                        <dd>{fmtNum(l.claimable)} {l.tokenSymbol}</dd>
                        <dt>Start</dt>
                        <dd>{new Date(l.start).toLocaleString("en-GB")}</dd>
                        <dt>Cliff</dt>
                        <dd>{new Date(l.cliff).toLocaleString("en-GB")}</dd>
                        <dt>End</dt>
                        <dd>{new Date(l.end).toLocaleString("en-GB")}</dd>
                        <dt>Recipient</dt>
                        <dd className="mono">{shortAddr(l.recipient)}</dd>
                      </dl>
                      <Link href={`/vesting/${l.chainId}/${l.id.split(":")[1]}`} className="btn btn-sm">
                        View vesting
                      </Link>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <aside>
          <TradePanel token={token} />
        </aside>
      </div>
    </div>
  );
}

export default function TokenDetailClient({ chainId, token }: { chainId: string; token: string }) {
  return (
    <Suspense>
      <TokenDetailInner chainId={chainId} token={token} />
    </Suspense>
  );
}
