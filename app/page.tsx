"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { TOKENS } from "@/lib/fixtures";
import { MarketSummary, TokenGrid, TokenTable } from "@/components/tokens";
import type { Phase } from "@/lib/types";

const TABS: { value: "all" | Phase; label: string }[] = [
  { value: "all", label: "New" },
  { value: "curve", label: "On curve" },
  { value: "near", label: "Near graduation" },
  { value: "graduated", label: "Graduated" },
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState<"all" | Phase>("all");
  const [view, setView] = useState<"table" | "grid">("table");
  const [sort, setSort] = useState<"marketCap" | "volume24h" | "change24h" | "ageHours">("marketCap");

  const featured = useMemo(
    () => [...TOKENS].sort((a, b) => b.volume24h - a.volume24h).slice(0, 5),
    []
  );

  const tokens = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = TOKENS.filter((t) => {
      if (phase !== "all") {
        if (phase === "graduated") {
          if (t.phase !== "graduated" && t.phase !== "ready") return false;
        } else if (t.phase !== phase) return false;
      }
      if (q) {
        const hay = `${t.name} ${t.symbol} ${t.address} ${t.creator}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "ageHours") return a.ageHours - b.ageHours;
      return b[sort] - a[sort];
    });
    return list;
  }, [query, phase, sort]);

  return (
    <div>
      <h1>
        Discover launches <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Token launches on GIWA Sepolia (testnet). Sample data only — nothing here is a real
        market. Open any token for its chart, research and trade panel.
      </p>

      <h2>Featured</h2>
      <div className="grid grid-3">
        {featured.map((t) => (
          <Link key={t.id} href={`/launch/${t.chainId}/${t.address}`} style={{ color: "inherit" }}>
            <article className="card" style={{ height: "100%" }}>
              <strong>{t.name}</strong> <span className="muted">{t.symbol}</span>
              <div className="small muted" style={{ marginTop: 4 }}>
                {t.description}
              </div>
              <div style={{ marginTop: 8, fontSize: 14 }}>
                Market cap <strong>${t.marketCap.toLocaleString()}</strong> · 24h volume{" "}
                <strong>${t.volume24h.toLocaleString()}</strong>
              </div>
            </article>
          </Link>
        ))}
      </div>

      <MarketSummary />

      <div className="tabs" role="tablist" aria-label="Discovery phases">
        {TABS.map((t) => (
          <button key={t.value} className={phase === t.value ? "active" : ""} onClick={() => setPhase(t.value)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <input
          className="input"
          placeholder="Search name, symbol or address…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search tokens"
        />
        <select className="input" style={{ width: 170 }} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort by">
          <option value="marketCap">Sort: market cap</option>
          <option value="volume24h">Sort: volume 24h</option>
          <option value="change24h">Sort: 24h change</option>
          <option value="ageHours">Sort: newest</option>
        </select>
        <div className="chip-row" role="group" aria-label="View">
          <button className={`chip${view === "table" ? " active" : ""}`} onClick={() => setView("table")}>
            Table
          </button>
          <button className={`chip${view === "grid" ? " active" : ""}`} onClick={() => setView("grid")}>
            Grid
          </button>
        </div>
        {(query || phase !== "all") && (
          <button
            className="btn btn-sm"
            onClick={() => {
              setQuery("");
              setPhase("all");
            }}
          >
            Reset filters
          </button>
        )}
      </div>

      <p className="small muted">
        {tokens.length} token{tokens.length === 1 ? "" : "s"} · DEMO data as of 2026-12-07 14:00 UTC ·
        prices in WETH.
      </p>

      {view === "table" ? <TokenTable tokens={tokens} /> : <TokenGrid tokens={tokens} />}

      <div className="notice" style={{ marginTop: 20 }}>
        <strong>What is this?</strong> A launchpad is where new tokens are created on a price
        curve, traded while they fill, and then “graduated” into a real liquidity pool once
        they reach their target — here the recommended target for new launches is{" "}
        <strong>6.5 WETH</strong> of net quote reserve. Read the plain-language guide on{" "}
        <Link href="/get-started">Get started</Link>.
      </div>
    </div>
  );
}
