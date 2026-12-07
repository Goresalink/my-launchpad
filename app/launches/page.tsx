"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { TOKENS } from "@/lib/fixtures";
import { TokenGrid, TokenTable } from "@/components/tokens";
import type { Phase, Token } from "@/lib/types";

const PAGE_SIZE = 6;

type Tab = "new" | "trending" | "near" | "graduated";
type Sort = "marketCap" | "volume24h" | "change24h" | "newest";

const TABS: { value: Tab; label: string }[] = [
  { value: "new", label: "New" },
  { value: "trending", label: "Trending" },
  { value: "near", label: "Near graduation" },
  { value: "graduated", label: "Graduated" },
];

function buildQuery(params: Record<string, string>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  const s = sp.toString();
  return s ? `/launches?${s}` : "/launches";
}

function LaunchesInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQ = searchParams.get("q") ?? "";
  const initialPhase = searchParams.get("phase") ?? "all";
  const initialSort = (searchParams.get("sort") as Sort) || "marketCap";
  const initialView = (searchParams.get("view") as "table" | "grid") || "table";
  const initialTab = (searchParams.get("tab") as Tab) || "new";

  const [query, setQuery] = useState(initialQ);
  const [debouncedQ, setDebouncedQ] = useState(initialQ);
  const [tab, setTab] = useState<Tab>(["new", "trending", "near", "graduated"].includes(initialTab) ? initialTab : "new");
  const [phase, setPhase] = useState(initialPhase);
  const [quote, setQuote] = useState(searchParams.get("quote") ?? "all");
  const [minMcap, setMinMcap] = useState(searchParams.get("minMcap") ?? "");
  const [sort, setSort] = useState<Sort>(["marketCap", "volume24h", "change24h", "newest"].includes(initialSort) ? initialSort : "marketCap");
  const [view, setView] = useState<"table" | "grid">(initialView === "grid" ? "grid" : "table");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);

  // Debounced search: update the applied query (and URL) 300ms after typing stops.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    router.replace(
      buildQuery({
        q: debouncedQ,
        tab,
        phase,
        quote,
        minMcap,
        sort,
        view,
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ, tab, phase, quote, minMcap, sort, view]);

  const tokens = useMemo(() => {
    const q = debouncedQ.trim().toLowerCase();
    const min = parseFloat(minMcap);
    let list: Token[] = TOKENS.filter((t) => {
      if (tab === "near" && !(t.phase === "near" || t.phase === "ready")) return false;
      if (tab === "graduated" && t.phase !== "graduated") return false;
      if (phase !== "all" && t.phase !== (phase as Phase)) return false;
      if (quote !== "all" && t.quoteAsset !== quote) return false;
      if (Number.isFinite(min) && t.marketCap < min) return false;
      if (q) {
        const hay = `${t.name} ${t.symbol} ${t.address} ${t.creator}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "newest") return a.ageHours - b.ageHours;
      if (sort === "change24h") return b.change24h - a.change24h;
      if (sort === "volume24h") return b.volume24h - a.volume24h;
      if (tab === "trending") return b.volume24h - a.volume24h;
      return b.marketCap - a.marketCap;
    });
    return list;
  }, [debouncedQ, tab, phase, quote, minMcap, sort]);

  // Reset pagination whenever the result set changes.
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [debouncedQ, tab, phase, quote, minMcap, sort]);

  const shown = tokens.slice(0, visible);
  const hasActiveFilters = Boolean(debouncedQ) || phase !== "all" || quote !== "all" || minMcap !== "";

  function resetAll() {
    setQuery("");
    setDebouncedQ("");
    setTab("new");
    setPhase("all");
    setQuote("all");
    setMinMcap("");
    setSort("marketCap");
  }

  return (
    <div>
      <h1>
        Explore launches <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        The same DEMO token dataset as the home page. Sample data only — nothing here is a
        real market.
      </p>

      <div className="tabs" role="tablist" aria-label="Explore tabs">
        {TABS.map((t) => (
          <button
            key={t.value}
            role="tab"
            aria-selected={tab === t.value}
            className={tab === t.value ? "active" : ""}
            onClick={() => setTab(t.value)}
          >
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
        <select
          className="input"
          style={{ width: 180 }}
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          aria-label="Sort by"
        >
          <option value="marketCap">Sort: market cap</option>
          <option value="volume24h">Sort: volume 24h</option>
          <option value="change24h">Sort: 24h change</option>
          <option value="newest">Sort: newest</option>
        </select>
        <div className="chip-row" role="group" aria-label="View">
          <button className={`chip${view === "table" ? " active" : ""}`} onClick={() => setView("table")}>
            Table
          </button>
          <button className={`chip${view === "grid" ? " active" : ""}`} onClick={() => setView("grid")}>
            Grid
          </button>
        </div>
        <button className="btn btn-sm" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>
          {showFilters ? "Hide filters" : "Filters"}
        </button>
        {hasActiveFilters && (
          <button className="btn btn-sm" onClick={resetAll}>
            Reset filters
          </button>
        )}
      </div>

      {showFilters && (
        <div className="card" style={{ marginBottom: 12 }}>
          <h3 style={{ marginTop: 0 }}>Filters</h3>
          <div className="grid grid-3">
            <div>
              <label className="field" htmlFor="filter-phase">
                Phase
              </label>
              <select
                id="filter-phase"
                className="input"
                value={phase}
                onChange={(e) => setPhase(e.target.value)}
              >
                <option value="all">All phases</option>
                <option value="curve">On curve</option>
                <option value="near">Near graduation</option>
                <option value="ready">Ready to migrate</option>
                <option value="graduated">Graduated</option>
              </select>
            </div>
            <div>
              <label className="field" htmlFor="filter-quote">
                Quote asset
              </label>
              <select
                id="filter-quote"
                className="input"
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
              >
                <option value="all">Any quote asset</option>
                <option value="WETH">WETH</option>
              </select>
              <p className="field-hint">All DEMO tokens quote in WETH.</p>
            </div>
            <div>
              <label className="field" htmlFor="filter-min-mcap">
                Min market cap (USD)
              </label>
              <input
                id="filter-min-mcap"
                className="input"
                inputMode="decimal"
                placeholder="e.g. 100000"
                value={minMcap}
                onChange={(e) => setMinMcap(e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      <p className="small muted">
        {tokens.length} token{tokens.length === 1 ? "" : "s"} · showing {shown.length} · DEMO
        data as of 2026-12-07 14:00 UTC · prices in WETH.
      </p>

      {view === "table" ? <TokenTable tokens={shown} /> : <TokenGrid tokens={shown} />}

      {visible < tokens.length && (
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <button className="btn" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            Load more ({tokens.length - visible} remaining)
          </button>
        </div>
      )}
    </div>
  );
}

export default function LaunchesPage() {
  return (
    <Suspense>
      <LaunchesInner />
    </Suspense>
  );
}
