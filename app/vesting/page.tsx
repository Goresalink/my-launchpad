"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LOCKS, TOKENS } from "@/lib/fixtures";
import { fmtNum, shortAddr } from "@/lib/format";
import { getScenario } from "@/lib/store";
import type { Lock, Scenario } from "@/lib/types";

const RECIPIENT_ADDRESS = "0x0000000000000000000000000000000000009001";
const CREATOR_ADDRESS = "0x0000000000000000000000000000000000009004";

const STATUS_FILTERS = ["all", "before-cliff", "active", "claimable", "completed"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

function tokenCreatorAddress(symbol: string): string {
  const t = TOKENS.find((tok) => tok.symbol === symbol);
  return t ? t.creatorAddress : "";
}

export default function VestingPage() {
  const [scenario, setScenario] = useState<Scenario>("visitor");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [localLocks, setLocalLocks] = useState<Lock[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formToken, setFormToken] = useState(TOKENS[0].symbol);
  const [formRecipient, setFormRecipient] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formStart, setFormStart] = useState("");
  const [formCliff, setFormCliff] = useState("");
  const [formEnd, setFormEnd] = useState("");
  const [formError, setFormError] = useState("");
  const [confirmation, setConfirmation] = useState("");

  useEffect(() => {
    setScenario(getScenario());
    const on = () => setScenario(getScenario());
    window.addEventListener("ml-scenario", on);
    return () => window.removeEventListener("ml-scenario", on);
  }, []);

  const allLocks = useMemo(() => [...LOCKS, ...localLocks], [localLocks]);

  const receivable = allLocks.filter(
    (l) => l.recipient.toLowerCase() === RECIPIENT_ADDRESS.toLowerCase()
  );
  const createdByScenarioCreator = allLocks.filter((l) => {
    const creatorAddr =
      scenario === "creator" ? CREATOR_ADDRESS : scenario === "recipient" ? RECIPIENT_ADDRESS : "";
    return creatorAddr !== "" && tokenCreatorAddress(l.tokenSymbol).toLowerCase() === creatorAddr.toLowerCase();
  });

  const filterByStatus = (list: Lock[]) =>
    statusFilter === "all" ? list : list.filter((l) => l.status === statusFilter);

  const submitLock = () => {
    const amount = Number(formAmount);
    if (!formRecipient.trim() || !/^0x[0-9a-fA-F]{40}$/.test(formRecipient.trim())) {
      setFormError("Enter a valid recipient address (0x + 40 hex characters).");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError("Enter an amount greater than 0.");
      return;
    }
    if (!formStart || !formCliff || !formEnd) {
      setFormError("Pick a start, cliff, and end date.");
      return;
    }
    if (new Date(formCliff) < new Date(formStart) || new Date(formEnd) < new Date(formCliff)) {
      setFormError("Dates must run start, then cliff, then end.");
      return;
    }
    const token = TOKENS.find((t) => t.symbol === formToken) ?? TOKENS[0];
    const id = `91342:lock-local-${localLocks.length + 1}`;
    const lock: Lock = {
      id,
      chainId: 91342,
      lockAddress: "0x0000000000000000000000000000000000007000",
      token: token.name,
      tokenSymbol: token.symbol,
      recipient: formRecipient.trim(),
      total: amount,
      claimed: 0,
      claimable: 0,
      start: new Date(formStart).toISOString(),
      cliff: new Date(formCliff).toISOString(),
      end: new Date(formEnd).toISOString(),
      status: "before-cliff",
    };
    setLocalLocks((prev) => [...prev, lock]);
    setConfirmation(
      `DEMO lock created locally: ${fmtNum(amount)} ${token.symbol} for ${shortAddr(formRecipient.trim())}. This lock exists only in this browser session — nothing was broadcast and no tokens were locked on-chain.`
    );
    setShowForm(false);
    setFormError("");
    setFormRecipient("");
    setFormAmount("");
    setFormStart("");
    setFormCliff("");
    setFormEnd("");
  };

  const renderRows = (list: Lock[]) => {
    const filtered = filterByStatus(list);
    if (filtered.length === 0) {
      return (
        <div className="empty card">
          <p>No locks in this section match the selected status.</p>
        </div>
      );
    }
    return (
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Token</th>
              <th>Lock</th>
              <th>Recipient</th>
              <th className="num">Total</th>
              <th className="num">Claimed</th>
              <th className="num">Claimable</th>
              <th>Next release</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id}>
                <td>
                  {l.token} ({l.tokenSymbol})
                </td>
                <td>
                  <Link href={`/vesting/${l.chainId}/${l.id.split(":")[1]}`}>{l.id}</Link>
                </td>
                <td className="mono">{shortAddr(l.recipient)}</td>
                <td className="num">{fmtNum(l.total)}</td>
                <td className="num">{fmtNum(l.claimed)}</td>
                <td className="num">{fmtNum(l.claimable)}</td>
                <td>{new Date(l.cliff).toLocaleDateString("en-US")}</td>
                <td>
                  <span className="badge badge-muted">{l.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div>
      <h1>
        Token releases <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Vesting locks for the <strong>{scenario}</strong> preview scenario. Fictional DEMO
        data — not a real wallet or account.
      </p>

      <div className="toolbar">
        <div className="chip-row" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              className={`chip${statusFilter === f ? " active" : ""}`}
              onClick={() => setStatusFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <span style={{ flex: 1 }} />
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Close form" : "Create a lock (DEMO)"}
        </button>
      </div>

      {confirmation && <div className="notice notice-success">{confirmation}</div>}

      {showForm && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Create a lock — DEMO only</h3>
          <p className="small muted">
            This adds a lock to local browser state only. Nothing is broadcast and no tokens
            are locked on-chain.
          </p>
          <label className="field" htmlFor="lock-token">
            Token
          </label>
          <select
            id="lock-token"
            className="input"
            value={formToken}
            onChange={(e) => setFormToken(e.target.value)}
          >
            {TOKENS.map((t) => (
              <option key={t.symbol} value={t.symbol}>
                {t.name} ({t.symbol})
              </option>
            ))}
          </select>
          <label className="field" htmlFor="lock-recipient">
            Recipient address
          </label>
          <input
            id="lock-recipient"
            className="input mono"
            placeholder="0x…"
            value={formRecipient}
            onChange={(e) => setFormRecipient(e.target.value)}
          />
          <label className="field" htmlFor="lock-amount">
            Amount (tokens)
          </label>
          <input
            id="lock-amount"
            className="input"
            inputMode="decimal"
            placeholder="1000000"
            value={formAmount}
            onChange={(e) => setFormAmount(e.target.value)}
          />
          <div className="grid grid-3">
            <div>
              <label className="field" htmlFor="lock-start">
                Start date
              </label>
              <input
                id="lock-start"
                type="date"
                className="input"
                value={formStart}
                onChange={(e) => setFormStart(e.target.value)}
              />
            </div>
            <div>
              <label className="field" htmlFor="lock-cliff">
                Cliff date
              </label>
              <input
                id="lock-cliff"
                type="date"
                className="input"
                value={formCliff}
                onChange={(e) => setFormCliff(e.target.value)}
              />
            </div>
            <div>
              <label className="field" htmlFor="lock-end">
                End date
              </label>
              <input
                id="lock-end"
                type="date"
                className="input"
                value={formEnd}
                onChange={(e) => setFormEnd(e.target.value)}
              />
            </div>
          </div>
          {formError && <p className="field-error">{formError}</p>}
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={submitLock}>
            Create lock (DEMO)
          </button>
        </div>
      )}

      <h2>My receivable allocations</h2>
      <p className="small muted">
        Locks where the recipient is the scenario recipient address (
        <span className="mono">{shortAddr(RECIPIENT_ADDRESS)}</span>).
      </p>
      {renderRows(receivable)}

      <h2>Locks I created</h2>
      <p className="small muted">
        Locks on tokens created by the scenario creator. In the creator preview that is
        harborclub ({shortAddr(CREATOR_ADDRESS)}); in the recipient preview it is foundry (
        {shortAddr(RECIPIENT_ADDRESS)}).
      </p>
      {createdByScenarioCreator.length === 0 ? (
        <div className="empty card">
          <p>No locks created for your launches yet in the DEMO fixtures.</p>
        </div>
      ) : (
        renderRows(createdByScenarioCreator)
      )}
    </div>
  );
}
