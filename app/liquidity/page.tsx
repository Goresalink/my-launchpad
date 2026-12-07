"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { POSITIONS, TOKENS } from "@/lib/fixtures";
import { fmtWeth, shortAddr } from "@/lib/format";

export default function LiquidityPage() {
  const pools = POSITIONS.map((p) => p.pool);
  const jasper = TOKENS.find((t) => t.symbol === "JSPR");
  const iris = TOKENS.find((t) => t.symbol === "IRIS");
  const extraPools = [jasper?.address, iris?.address].filter((a): a is string => Boolean(a));
  const poolOptions = Array.from(new Set([...pools, ...extraPools]));

  const [pool, setPool] = useState(poolOptions[0] ?? "");
  const [tokenAmount, setTokenAmount] = useState("100000");
  const [wethAmount, setWethAmount] = useState("0.1");
  const [result, setResult] = useState<string | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setResult(
      `DEMO simulation only — no liquidity was added and nothing was broadcast. ` +
        `This would add ${tokenAmount} tokens and ${wethAmount} WETH to pool ${shortAddr(pool)} on GIWA Sepolia. ` +
        `In live mode this step would ask your wallet to sign a real transaction.`
    );
  }

  return (
    <div>
      <h1>
        Liquidity <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Liquidity positions after graduation. All positions below are fictional sample
        data — no real funds are shown here.
      </p>

      <h2>Positions</h2>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Model</th>
              <th>Pool</th>
              <th>Token</th>
              <th className="num">Principal</th>
              <th className="num">Fees</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {POSITIONS.map((p) => (
              <tr key={p.key}>
                <td>{p.model}</td>
                <td className="mono small">{shortAddr(p.pool)}</td>
                <td>
                  {p.token} <span className="muted">{p.tokenSymbol}</span>
                </td>
                <td className="num">{fmtWeth(p.principal)}</td>
                <td className="num">{fmtWeth(p.fees)}</td>
                <td>
                  <span className={`badge ${p.status === "active" ? "badge-graduated" : "badge-muted"}`}>
                    {p.status === "active" ? "Active" : "Closed"}
                  </span>
                </td>
                <td>
                  <Link href={`/liquidity/${p.chainId}/${p.model.toLowerCase()}/${p.key}`}>Manage</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2 style={{ marginTop: 0 }}>Add liquidity (DEMO)</h2>
        <p className="small muted">
          This is a local simulation. Filling in the form does not move any funds.
        </p>
        <form onSubmit={onSubmit}>
          <label className="field" htmlFor="pool">Pool</label>
          <select id="pool" className="input" value={pool} onChange={(e) => setPool(e.target.value)}>
            {poolOptions.map((addr) => {
              const token = TOKENS.find((t) => t.address === addr);
              const position = POSITIONS.find((p) => p.pool === addr);
              const label = position
                ? `${position.model} — ${position.token} (${shortAddr(addr)})`
                : token
                  ? `${token.name} (${token.symbol}) — ${shortAddr(addr)}`
                  : shortAddr(addr);
              return (
                <option key={addr} value={addr}>{label}</option>
              );
            })}
          </select>
          <label className="field" htmlFor="tokenAmount">Token amount</label>
          <input id="tokenAmount" className="input" value={tokenAmount} onChange={(e) => setTokenAmount(e.target.value)} inputMode="decimal" />
          <label className="field" htmlFor="wethAmount">WETH amount</label>
          <input id="wethAmount" className="input" value={wethAmount} onChange={(e) => setWethAmount(e.target.value)} inputMode="decimal" />
          <div style={{ marginTop: 12 }}>
            <button className="btn btn-primary" type="submit">Simulate adding liquidity</button>
          </div>
        </form>
        {result && (
          <div className="notice notice-success" style={{ marginTop: 12 }}>
            <strong>DEMO simulation result</strong>
            <p style={{ marginTop: 6 }}>{result}</p>
          </div>
        )}
      </div>

      <div className="notice" style={{ marginTop: 16 }}>
        <strong>About the labels.</strong> “Model” is the pool type — Concentrated or
        Compounding — chosen at graduation. “Owner” in the position detail is the
        fixture owner of that position, not your wallet: no wallet is connected in
        DEMO. Positions, principals and fees are fixture data, not live balances.
      </div>
      <p>
        <Link href="/">Back to Discover</Link>
      </p>
    </div>
  );
}
