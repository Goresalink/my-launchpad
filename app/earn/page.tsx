"use client";

import Link from "next/link";
import { EARN_PROGRAMS } from "@/lib/fixtures";
import { shortAddr } from "@/lib/format";

export default function EarnPage() {
  return (
    <div>
      <h1>
        Earn and distributions <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Programs that distribute rewards for holding, staking or participating.
        Everything below is fictional sample data.
      </p>

      <div className="grid grid-2">
        {EARN_PROGRAMS.map((p) => (
          <article key={`${p.module}-${p.contract}`} className="card">
            <h2 style={{ marginTop: 0 }}>{p.name}</h2>
            <dl className="kv">
              <dt>Module</dt><dd>{p.module}</dd>
              <dt>Contract</dt><dd className="mono small">{shortAddr(p.contract)}</dd>
              <dt>Chain</dt><dd>GIWA Sepolia ({p.chainId})</dd>
              <dt>Status</dt>
              <dd>
                <span
                  className={`badge ${
                    p.status === "open" ? "badge-graduated" : p.status === "coming-soon" ? "badge-near" : "badge-muted"
                  }`}
                >
                  {p.status === "open" ? "Open" : p.status === "coming-soon" ? "Coming soon" : "Unavailable"}
                </span>
              </dd>
            </dl>
            {p.reason && <p className="small muted">{p.reason}</p>}
            {p.status === "open" ? (
              <Link className="btn btn-primary" href={`/earn/${p.module}/${p.chainId}/${p.contract}`}>
                View program
              </Link>
            ) : (
              <span className="small muted">Not open in DEMO.</span>
            )}
          </article>
        ))}
      </div>

      <div className="notice" style={{ marginTop: 16 }}>
        <strong>No returns are promised here.</strong> This page lists no APR, yield
        or expected earnings — none are invented for DEMO. Any real program would
        state its rules, eligibility and calculation window in writing before
        anyone could join.
      </div>
      <p>
        <Link href="/">Back to Discover</Link>
      </p>
    </div>
  );
}
