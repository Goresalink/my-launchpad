"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CHAIN_ID } from "@/lib/fixtures";
import { shortAddr } from "@/lib/format";
import type { TokenDraft } from "@/lib/types";

interface CreatedResult {
  hash: string;
  chainId: number;
  tokenAddress: string;
  draft: TokenDraft;
  policyLabel: string;
  destination: string;
  firstBuy: string;
  createdAt: string;
}

const TIMELINE = ["Draft", "Review", "DEMO simulated", "Verified demo"] as const;

export default function CreateResultPage({ chainId, hash }: { chainId: string; hash: string }) {
  const [result, setResult] = useState<CreatedResult | null | undefined>(undefined);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(`ml-created-${hash}`);
      setResult(raw ? (JSON.parse(raw) as CreatedResult) : null);
    } catch {
      setResult(null);
    }
  }, [hash]);

  if (result === undefined) {
    return (
      <div>
        <h1>
          Create result <span className="mode-chip">DEMO</span>
        </h1>
        <p className="muted">Loading the DEMO result from this browser…</p>
      </div>
    );
  }

  if (result === null) {
    return (
      <div>
        <h1>
          Result not found <span className="mode-chip">DEMO</span>
        </h1>
        <div className="card">
          <p>
            <strong>Result not found locally.</strong>
          </p>
          <p className="muted">
            DEMO create results live only in the browser that created them (localStorage
            key <span className="mono">ml-created-{hash}</span>). This browser has no result
            for hash <span className="mono">{shortAddr(hash)}</span> on chain {chainId} — it
            may have been created in a different browser, or the browser data was cleared.
          </p>
          <Link href="/create" className="btn btn-primary">
            Create a token (DEMO)
          </Link>
        </div>
      </div>
    );
  }

  const d = result.draft;
  const res = result; // captured: narrowing does not survive into closures

  function copy(text: string, which: string) {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(which);
      setTimeout(() => setCopied(null), 2000);
    });
  }

  function share() {
    const text = `DEMO token ${d.name} (${d.symbol}) — ${res.tokenAddress} on GIWA Sepolia (${res.chainId}). Simulated creation, not a real token.`;
    if (navigator.share) {
      void navigator.share({ title: `${d.name} (${d.symbol}) — DEMO`, text });
    } else {
      copy(text, "share");
    }
  }

  return (
    <div>
      <h1>
        Token created (DEMO) <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Simulated creation complete. No real token was created and nothing was broadcast —
        the hash below is a DEMO identifier, not a chain transaction.
      </p>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Status timeline</h2>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          {TIMELINE.map((s, i) => (
            <li key={s} style={{ marginBottom: 4 }}>
              <strong>{s}</strong>
              {i === TIMELINE.length - 1 && (
                <span className="badge badge-graduated" style={{ marginLeft: 8 }}>
                  Current
                </span>
              )}
            </li>
          ))}
        </ol>
        <p className="small muted" style={{ marginTop: 10 }}>
          Created {new Date(result.createdAt).toLocaleString("en-GB")} (DEMO simulation).
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Token identity</h2>
        <dl className="kv">
          <dt>Name</dt>
          <dd>
            {d.name} ({d.symbol})
          </dd>
          <dt>Token address (derived)</dt>
          <dd>
            <span className="mono">{result.tokenAddress}</span>{" "}
            <button className="btn btn-sm" onClick={() => copy(result.tokenAddress, "address")}>
              {copied === "address" ? "Copied" : "Copy"}
            </button>
          </dd>
          <dt>Chain</dt>
          <dd>
            {result.chainId === CHAIN_ID ? "GIWA Sepolia" : result.chainId} ({result.chainId})
          </dd>
          <dt>DEMO hash</dt>
          <dd>
            <span className="mono">{result.hash}</span>{" "}
            <button className="btn btn-sm" onClick={() => copy(result.hash, "hash")}>
              {copied === "hash" ? "Copied" : "Copy"}
            </button>
          </dd>
          <dt>Policy used</dt>
          <dd>{result.policyLabel}</dd>
          <dt>Destination</dt>
          <dd>{result.destination}</dd>
          <dt>First buy</dt>
          <dd>{result.firstBuy.trim() === "" ? "Skipped" : `${result.firstBuy} WETH (DEMO)`}</dd>
          <dt>Description</dt>
          <dd>{d.description || "—"}</dd>
        </dl>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Links</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link
            href={`/launch/${result.chainId}/${result.tokenAddress}`}
            className="btn btn-primary"
          >
            View token detail
          </Link>
          <Link href={`/transactions/${result.chainId}/${result.hash}`} className="btn">
            View transaction (DEMO)
          </Link>
          <button className="btn" onClick={share}>
            {copied === "share" ? "Copied share text" : "Share"}
          </button>
          <Link href="/create" className="btn">
            Create another token
          </Link>
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>
          The token-detail link points at the derived DEMO address, which is not part of the
          fixture dataset — it will show the “Token not found in this DEMO dataset” state
          until a live backend registers it.
        </p>
      </div>

      <div className="notice">
        <strong>DEMO only.</strong> No real token was created, no WETH was spent, and the hash
        above is a local DEMO identifier — not a transaction on any chain. The result is
        stored only in this browser.
      </div>
    </div>
  );
}
