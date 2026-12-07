"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Token } from "@/lib/types";
import { fmtNum, fmtPct, fmtUsd, ageLabel, shortAddr } from "@/lib/format";
import { phaseLabel, statusLabel } from "@/lib/policy";
import { getWatchlist, toggleWatchlist } from "@/lib/store";
import { MARKET_SUMMARY } from "@/lib/fixtures";

export function TokenArt({ token, size = "md" }: { token: Token; size?: "md" | "lg" }) {
  return (
    <span
      className={`token-art${size === "lg" ? " lg" : ""}`}
      style={{ background: token.color }}
      aria-hidden="true"
    >
      {token.symbol.slice(0, 1)}
    </span>
  );
}

export function PhaseBadge({ token }: { token: Token }) {
  const p = phaseLabel(token.phase);
  const s = statusLabel(token.migrationStatus);
  return (
    <span style={{ display: "inline-flex", gap: 4, flexWrap: "wrap" }}>
      <span className={`badge ${p.badge}`}>{p.text}</span>
      {token.migrationStatus === 2 && <span className={`badge ${s.badge}`}>{s.text}</span>}
      {token.migrationStatus === 3 && <span className={`badge ${s.badge}`}>{s.text}</span>}
    </span>
  );
}

export function WatchButton({ tokenId }: { tokenId: string }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    setSaved(getWatchlist().includes(tokenId));
    const on = () => setSaved(getWatchlist().includes(tokenId));
    window.addEventListener("ml-watchlist", on);
    return () => window.removeEventListener("ml-watchlist", on);
  }, [tokenId]);
  return (
    <button
      className="btn btn-sm"
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWatchlist(tokenId);
      }}
    >
      {saved ? "★ Saved" : "☆ Save"}
    </button>
  );
}

export function TokenTable({ tokens }: { tokens: Token[] }) {
  if (tokens.length === 0) {
    return (
      <div className="empty card">
        <p>No tokens match these filters.</p>
        <p className="small">Try clearing the search or choosing a different phase.</p>
      </div>
    );
  }
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Token</th>
            <th className="num">Price (WETH)</th>
            <th className="num">Market cap</th>
            <th className="num">24h</th>
            <th className="num">Volume 24h</th>
            <th className="num">Holders</th>
            <th>Age</th>
            <th>Graduation</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {tokens.map((t, i) => (
            <tr key={t.id}>
              <td>{i + 1}</td>
              <td>
                <Link href={`/launch/${t.chainId}/${t.address}`} className="token-id" style={{ color: "inherit" }}>
                  <TokenArt token={t} />
                  <span>
                    <strong>{t.name}</strong>{" "}
                    <span className="muted">{t.symbol}</span>
                    <br />
                    <span className="small mono muted">{shortAddr(t.address)}</span>
                  </span>
                </Link>
              </td>
              <td className="num mono">{t.price.toFixed(8)}</td>
              <td className="num">{fmtUsd(t.marketCap)}</td>
              <td className={`num ${t.change24h >= 0 ? "pos" : "neg"}`}>{fmtPct(t.change24h)}</td>
              <td className="num">{fmtUsd(t.volume24h)}</td>
              <td className="num">{fmtNum(t.holders)}</td>
              <td>{ageLabel(t.ageHours)}</td>
              <td>
                <PhaseBadge token={t} />
                <div className="small muted" style={{ marginTop: 4 }}>
                  {t.quoteReserve.toFixed(2)} / {t.quoteTarget} WETH
                </div>
              </td>
              <td>
                <WatchButton tokenId={t.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TokenGrid({ tokens }: { tokens: Token[] }) {
  if (tokens.length === 0) {
    return (
      <div className="empty card">
        <p>No tokens match these filters.</p>
      </div>
    );
  }
  return (
    <div className="grid grid-3">
      {tokens.map((t) => (
        <Link key={t.id} href={`/launch/${t.chainId}/${t.address}`} style={{ color: "inherit" }}>
          <article className="card" style={{ height: "100%" }}>
            <div className="token-id">
              <TokenArt token={t} size="lg" />
              <span>
                <strong>{t.name}</strong> <span className="muted">{t.symbol}</span>
                <br />
                <span className="small muted">by {t.creator}</span>
              </span>
            </div>
            <p className="small" style={{ marginTop: 10, minHeight: 40 }}>
              {t.description}
            </p>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
              <span>
                <span className="muted small">Market cap</span>
                <br />
                <strong>{fmtUsd(t.marketCap)}</strong>
              </span>
              <span style={{ textAlign: "right" }}>
                <span className="muted small">24h</span>
                <br />
                <strong className={t.change24h >= 0 ? "pos" : "neg"}>{fmtPct(t.change24h)}</strong>
              </span>
            </div>
            <div style={{ marginTop: 10 }}>
              <PhaseBadge token={t} />
            </div>
            <div className="progress" style={{ marginTop: 10 }} aria-label={`Graduation progress ${t.progress}%`}>
              <div style={{ width: `${t.progress}%` }} />
            </div>
            <div className="small muted" style={{ marginTop: 4 }}>
              {t.quoteReserve.toFixed(2)} / {t.quoteTarget} WETH · {t.progress}% · {fmtNum(t.holders)} holders
            </div>
            <div style={{ marginTop: 10 }}>
              <WatchButton tokenId={t.id} />
            </div>
          </article>
        </Link>
      ))}
    </div>
  );
}

export function MarketSummary() {
  return (
    <div className="grid grid-4" style={{ margin: "12px 0" }}>
      <div className="card">
        <div className="stat-label">Tokens listed</div>
        <div className="stat-value">{MARKET_SUMMARY.tokenCount}</div>
      </div>
      <div className="card">
        <div className="stat-label">24h volume</div>
        <div className="stat-value">{fmtUsd(MARKET_SUMMARY.volume24h)}</div>
      </div>
      <div className="card">
        <div className="stat-label">Largest market cap</div>
        <div className="stat-value">{fmtUsd(MARKET_SUMMARY.largestMarketCap)}</div>
      </div>
      <div className="card">
        <div className="stat-label">Near graduation</div>
        <div className="stat-value">{MARKET_SUMMARY.nearGraduation}</div>
      </div>
    </div>
  );
}
