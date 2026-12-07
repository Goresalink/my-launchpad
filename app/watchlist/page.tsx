"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TOKENS } from "@/lib/fixtures";
import { getWatchlist, toggleWatchlist } from "@/lib/store";
import { TokenArt } from "@/components/tokens";
import { fmtUsd, fmtPct } from "@/lib/format";

export default function WatchlistPage() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    const refresh = () => setIds(getWatchlist());
    refresh();
    window.addEventListener("ml-watchlist", refresh);
    return () => window.removeEventListener("ml-watchlist", refresh);
  }, []);

  const tokens = TOKENS.filter((t) => ids.includes(t.id));

  function remove(id: string) {
    toggleWatchlist(id);
  }

  function clearAll() {
    [...ids].forEach((id) => toggleWatchlist(id));
  }

  return (
    <div>
      <h1>
        Watchlist <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Tokens you saved from the explore feed and token pages. Your watchlist is stored
        only in this browser (localStorage) — it is not synced to an account or a wallet.
      </p>

      {tokens.length === 0 ? (
        <div className="empty card">
          <p>
            <strong>Your watchlist is empty.</strong>
          </p>
          <p>
            Save tokens with the “Save” button on any token card or row. The watchlist lives
            only in this browser, so it will not follow you to another device.
          </p>
          <Link href="/launches" className="btn btn-primary">
            Browse launches
          </Link>
        </div>
      ) : (
        <>
          <div className="toolbar">
            <span className="small muted">
              {tokens.length} saved token{tokens.length === 1 ? "" : "s"}
            </span>
            <span style={{ flex: 1 }} />
            <button className="btn btn-danger btn-sm" onClick={clearAll}>
              Clear all
            </button>
          </div>
          <div className="grid grid-3">
            {tokens.map((t) => (
              <article key={t.id} className="card">
                <div className="token-id">
                  <TokenArt token={t} size="lg" />
                  <span>
                    <Link href={`/launch/${t.chainId}/${t.address}`}>
                      <strong>{t.name}</strong>
                    </Link>{" "}
                    <span className="muted">{t.symbol}</span>
                    <br />
                    <span className="small muted">by {t.creator}</span>
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 14,
                    marginTop: 12,
                  }}
                >
                  <span>
                    <span className="muted small">Market cap</span>
                    <br />
                    <strong>{fmtUsd(t.marketCap)}</strong>
                  </span>
                  <span style={{ textAlign: "right" }}>
                    <span className="muted small">24h</span>
                    <br />
                    <strong className={t.change24h >= 0 ? "pos" : "neg"}>
                      {fmtPct(t.change24h)}
                    </strong>
                  </span>
                  <span style={{ textAlign: "right" }}>
                    <span className="muted small">Volume 24h</span>
                    <br />
                    <strong>{fmtUsd(t.volume24h)}</strong>
                  </span>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <Link href={`/launch/${t.chainId}/${t.address}`} className="btn btn-sm">
                    View token
                  </Link>
                  <button className="btn btn-sm" onClick={() => remove(t.id)}>
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
