"use client";

import Link from "next/link";
import { useState } from "react";
import { EARN_PROGRAMS } from "@/lib/fixtures";
import { fmtNum, shortAddr } from "@/lib/format";

const TERMS: Record<string, string[]> = {
  staking: [
    "Stake JSPR to participate in the Jasper staking program.",
    "Rewards shown are fixture sample amounts, not a promised rate.",
    "Exiting returns the staked amount shown in the DEMO account position.",
  ],
  vault: [
    "Deposit into the Foundry vault program.",
    "Vault terms are fixture sample text for the DEMO preview.",
    "No yield, APR or return is stated — none is promised.",
  ],
  presale: ["Presale terms are published only when the presale opens."],
  airdrop: ["Airdrop terms depend on a Merkle distributor, which is not configured for this deployment."],
};

export default function EarnProgramPage({ module, chainId, contract }: { module: string; chainId: string; contract: string }) {
  const program = EARN_PROGRAMS.find(
    (p) =>
      p.module.toLowerCase() === module.toLowerCase() &&
      p.chainId === Number(chainId) &&
      p.contract.toLowerCase() === contract.toLowerCase()
  );
  const [result, setResult] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);

  if (!program) {
    return (
      <div>
        <h1>Program not found <span className="mode-chip">DEMO</span></h1>
        <div className="empty card">
          <p>No earn program matches module “{module}”, chain {chainId} and contract “{shortAddr(contract)}” in the DEMO data.</p>
          <p className="small">Programs shown here come only from the DEMO fixture list.</p>
        </div>
        <p><Link href="/earn">Back to Earn</Link></p>
      </div>
    );
  }

  const isStaking = program.module === "staking";
  const disabled = program.status !== "open";
  const terms = TERMS[program.module] ?? ["Terms are fixture sample text for the DEMO preview."];

  return (
    <div>
      <h1>
        {program.name} <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">Module {program.module} on GIWA Sepolia (chain {program.chainId}).</p>

      <div className="card">
        <dl className="kv">
          <dt>Module</dt><dd>{program.module}</dd>
          <dt>Contract</dt><dd className="mono small">{program.contract} ({shortAddr(program.contract)})</dd>
          <dt>Status</dt>
          <dd>
            <span
              className={`badge ${
                program.status === "open" ? "badge-graduated" : program.status === "coming-soon" ? "badge-near" : "badge-muted"
              }`}
            >
              {program.status === "open" ? "Open" : program.status === "coming-soon" ? "Coming soon" : "Unavailable"}
            </span>
          </dd>
        </dl>
        {program.reason && <p className="small muted">{program.reason}</p>}
      </div>

      <h2>Terms (fixture)</h2>
      <div className="card">
        <ul>
          {terms.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>

      <h2>Your account position (DEMO)</h2>
      <div className="card">
        {isStaking ? (
          <dl className="kv">
            <dt>Staked</dt><dd>{fmtNum(1000)} JSPR</dd>
            <dt>Rewards</dt><dd>12.5 JSPR</dd>
            <dt>Note</dt><dd className="small muted">Fixture sample amounts for the DEMO scenario. Not a live balance and not a promised return.</dd>
          </dl>
        ) : (
          <p className="muted">No position in DEMO.</p>
        )}
      </div>

      <h2>Eligibility</h2>
      <div className="card">
        {disabled ? (
          <p className="muted">
            This program is {program.status === "coming-soon" ? "coming soon" : "unavailable"}.
            {program.reason ? ` ${program.reason}` : ""} Join and Exit are disabled
            until the program opens and its rules are published.
          </p>
        ) : (
          <p>Open to any DEMO scenario holder. In live mode, eligibility would be checked against the program contract before joining.</p>
        )}
      </div>

      <div className="toolbar">
        <button
          className="btn btn-primary"
          disabled={disabled}
          onClick={() => {
            setJoined(true);
            setResult("DEMO simulation only — you did not really join this program. Nothing was broadcast and no tokens moved.");
          }}
        >
          Join (DEMO)
        </button>
        <button
          className="btn"
          disabled={disabled || (!joined && !isStaking)}
          onClick={() => {
            setJoined(false);
            setResult("DEMO simulation only — you did not really exit this program. Nothing was broadcast and no tokens moved.");
          }}
        >
          Exit (DEMO)
        </button>
      </div>
      {disabled && (
        <p className="small muted">Actions are disabled because this program is not open. No simulation is available for a program that has not started.</p>
      )}
      {result && (
        <div className="notice notice-success">
          <strong>DEMO simulation result</strong>
          <p style={{ marginTop: 6 }}>{result}</p>
        </div>
      )}
      <p><Link href="/earn">Back to Earn</Link></p>
    </div>
  );
}
