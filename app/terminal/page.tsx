"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { TOKENS } from "@/lib/fixtures";
import { TokenArt } from "@/components/tokens";
import { ageLabel, fmtUsd, fmtNum } from "@/lib/format";
import type { Token } from "@/lib/types";

function TerminalCard({ token }: { token: Token }) {
  return (
    <article className="card">
      <div className="token-id">
        <TokenArt token={token} />
        <span>
          <Link href={`/launch/${token.chainId}/${token.address}`}>
            <strong>{token.name}</strong>
          </Link>{" "}
          <span className="muted">{token.symbol}</span>
          <br />
          <span className="small muted">Age {ageLabel(token.ageHours)}</span>
        </span>
      </div>
      <dl className="kv" style={{ marginTop: 10, gridTemplateColumns: "120px 1fr" }}>
        <dt>Market cap</dt>
        <dd>{fmtUsd(token.marketCap)}</dd>
        <dt>Volume 24h</dt>
        <dd>{fmtUsd(token.volume24h)}</dd>
        <dt>Holders</dt>
        <dd>{fmtNum(token.holders)}</dd>
        <dt>Quote reserve</dt>
        <dd>
          {token.quoteReserve.toFixed(2)} / {token.quoteTarget} WETH
        </dd>
      </dl>
      <div className="progress" style={{ marginTop: 8 }} aria-label={`Graduation progress ${token.progress}%`}>
        <div style={{ width: `${token.progress}%` }} />
      </div>
      <div className="small muted" style={{ marginTop: 4 }}>
        {token.progress}% to graduation
      </div>
      <div style={{ marginTop: 10 }}>
        <Link href={`/launch/${token.chainId}/${token.address}`} className="btn btn-sm">
          View detail
        </Link>
      </div>
    </article>
  );
}

function Column({
  title,
  definition,
  tokens,
  empty,
}: {
  title: string;
  definition: string;
  tokens: Token[];
  empty: string;
}) {
  return (
    <section>
      <h2 style={{ marginTop: 0 }}>
        {title}{" "}
        <span className="badge badge-accent">{tokens.length}</span>
      </h2>
      <p className="small muted">{definition}</p>
      {tokens.length === 0 ? (
        <div className="empty card">
          <p>{empty}</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {tokens.map((t) => (
            <TerminalCard key={t.id} token={t} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function TerminalPage() {
  const [paused, setPaused] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(() => new Date());

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setLastUpdated(new Date()), 30000);
    return () => clearInterval(id);
  }, [paused]);

  const columns = useMemo(() => {
    const fresh = TOKENS.filter((t) => t.phase === "curve");
    const near = TOKENS.filter(
      (t) => t.progress >= 80 && t.migrationStatus !== 2 && t.migrationStatus !== 3
    );
    const graduated = TOKENS.filter((t) => t.migrationStatus === 3);
    return { fresh, near, graduated };
  }, []);

  return (
    <div>
      <h1>
        Lifecycle terminal <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Tokens grouped by where they are in the launch lifecycle. DEMO fixture data only —
        nothing here is a live market.
      </p>

      <div className="toolbar">
        <span className="small muted">
          Last updated:{" "}
          {lastUpdated.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          {paused ? " (paused)" : " · auto-refreshes every 30s (DEMO ticker)"}
        </span>
        <span style={{ flex: 1 }} />
        <button className="btn btn-sm" onClick={() => setPaused((v) => !v)}>
          {paused ? "Resume" : "Pause"}
        </button>
      </div>

      <div className="grid grid-3" style={{ alignItems: "start" }}>
        <Column
          title="New"
          definition="Tokens still on the curve (phase “curve”)."
          tokens={columns.fresh}
          empty="No new tokens on the curve in this DEMO dataset."
        />
        <Column
          title="Near graduation"
          definition="Progress ≥ 80% and not yet ready to migrate (migration status is not ReadyToMigrate or Migrated)."
          tokens={columns.near}
          empty="No token is near graduation right now — none is at 80% or more without being ready."
        />
        <Column
          title="Graduated"
          definition="Migration status 3 (Migrated) — the token has moved to its pool."
          tokens={columns.graduated}
          empty="No token has graduated in this DEMO dataset yet."
        />
      </div>

      <div className="notice" style={{ marginTop: 20 }}>
        <strong>Thresholds (DEMO).</strong> New: on the curve. Near graduation: graduation
        progress ≥ 80% and not yet ReadyToMigrate. Graduated: migrationStatus 3 (Migrated).
        Ready to migrate (status 2) is a separate state — a token can be at 100% and still
        waiting for migration.
      </div>
    </div>
  );
}
