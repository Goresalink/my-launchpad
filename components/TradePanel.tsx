"use client";

// DEMO trade panel. Quotes are computed from fixture prices only.
// No wallet is connected in DEMO, so the panel ends at an honest
// "connect wallet to trade" state — it never broadcasts anything.

import { useMemo, useState } from "react";
import type { Token } from "@/lib/types";
import { fmtWeth } from "@/lib/format";
import { getSettings } from "@/lib/store";

export default function TradePanel({ token }: { token: Token }) {
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState(getSettings().defaultAmount);
  const [review, setReview] = useState(false);
  const [done, setDone] = useState(false);

  const parsed = parseFloat(amount);
  const valid = Number.isFinite(parsed) && parsed > 0;
  const quote = useMemo(() => {
    if (!valid) return null;
    if (side === "buy") {
      const receive = parsed / token.price;
      const fee = parsed * 0.01;
      return { pay: `${parsed.toFixed(4)} WETH`, receive: `${receive.toLocaleString("en-US", { maximumFractionDigits: 0 })} ${token.symbol}`, fee: `${fee.toFixed(4)} WETH (1% demo fee)` };
    }
    const receive = parsed * token.price;
    const fee = receive * 0.01;
    return { pay: `${parsed.toLocaleString()} ${token.symbol}`, receive: `${receive.toFixed(4)} WETH`, fee: `${fee.toFixed(4)} WETH (1% demo fee)` };
  }, [parsed, valid, side, token]);

  if (done) {
    return (
      <div className="notice notice-success">
        <strong>DEMO trade recorded (not broadcast).</strong>
        <p className="small" style={{ marginTop: 6 }}>
          In DEMO mode this trade is only a local simulation. No wallet was connected and
          nothing was sent to the chain. Connect a wallet in live testnet mode to trade for real.
        </p>
        <button className="btn btn-sm" onClick={() => { setDone(false); setReview(false); }}>
          Make another demo trade
        </button>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="tabs" style={{ marginTop: 0 }}>
        <button className={side === "buy" ? "active" : ""} onClick={() => { setSide("buy"); setReview(false); }}>
          Buy
        </button>
        <button className={side === "sell" ? "active" : ""} onClick={() => { setSide("sell"); setReview(false); }}>
          Sell
        </button>
      </div>
      {!review ? (
        <>
          <label className="field" htmlFor="trade-amount">
            Amount ({side === "buy" ? "WETH to spend" : `${token.symbol} to sell`})
          </label>
          <input
            id="trade-amount"
            className="input"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <div className="chip-row" style={{ marginTop: 8 }}>
            {["0.05", "0.1", "0.5", "1"].map((v) => (
              <button key={v} className="chip" onClick={() => setAmount(v)}>
                {v}
              </button>
            ))}
            <button className="chip" onClick={() => setAmount(side === "buy" ? "1" : "100000")}>
              MAX
            </button>
          </div>
          {quote && (
            <dl className="kv" style={{ marginTop: 12 }}>
              <dt>You pay</dt>
              <dd>{quote.pay}</dd>
              <dt>You receive (est.)</dt>
              <dd>{quote.receive}</dd>
              <dt>Fee (est.)</dt>
              <dd>{quote.fee}</dd>
              <dt>Price</dt>
              <dd className="mono">{token.price.toFixed(8)} WETH / {token.symbol}</dd>
            </dl>
          )}
          {!valid && <p className="field-error">Enter an amount greater than 0.</p>}
          <button className="btn btn-primary" style={{ width: "100%", marginTop: 12 }} disabled={!valid} onClick={() => setReview(true)}>
            Review {side}
          </button>
          <p className="small muted" style={{ marginTop: 8 }}>
            DEMO mode: quotes use sample prices. No wallet is connected.
          </p>
        </>
      ) : (
        <>
          <h3 style={{ marginTop: 0 }}>Review {side} — DEMO</h3>
          <dl className="kv">
            <dt>Token</dt>
            <dd>{token.name} ({token.symbol})</dd>
            <dt>Chain</dt>
            <dd>GIWA Sepolia (91342)</dd>
            <dt>You pay</dt>
            <dd>{quote?.pay}</dd>
            <dt>You receive (est.)</dt>
            <dd>{quote?.receive}</dd>
            <dt>Fee (est.)</dt>
            <dd>{quote?.fee}</dd>
            <dt>Slippage</dt>
            <dd>{getSettings().slippage}%</dd>
          </dl>
          <div className="notice notice-warn">
            <strong>Not a real transaction.</strong> DEMO mode cannot broadcast. In live mode
            this step would ask your wallet to sign, and the receipt would be reconciled here.
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn" onClick={() => setReview(false)}>
              Back / edit
            </button>
            <button className="btn btn-primary" onClick={() => setDone(true)}>
              Simulate {side} (DEMO)
            </button>
          </div>
        </>
      )}
      {token.migrationStatus === 3 && (
        <p className="small muted" style={{ marginTop: 12 }}>
          This token graduated. Trading continues in its {token.destination} pool — the same
          token page is kept after graduation.
        </p>
      )}
      {token.migrationStatus === 2 && (
        <p className="small muted" style={{ marginTop: 12 }}>
          Ready to migrate: the curve target is reached, but no pool exists yet. Migration is a
          separate step from the final buy.
        </p>
      )}
    </div>
  );
}

export { fmtWeth };
