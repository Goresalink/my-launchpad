"use client";

import Link from "next/link";
import { useState } from "react";

const FAQS: { q: string; a: string }[] = [
  { q: "How do I launch a token?", a: "Use Create, fill in the name, symbol, description and supply, pick a destination (Concentrated or Compounding), and review the Standard 6.5 WETH graduation policy before you confirm. In DEMO, creating is a local simulation." },
  { q: "How do I trade a token?", a: "Open a token from Discover, use the trade panel to choose buy or sell and an amount in WETH, and review the preview. In DEMO no trade is broadcast and no real funds move." },
  { q: "What does it mean for a token to graduate?", a: "Graduation happens when the net quote reserve on the curve reaches the token's target — 6.5 WETH for new launches under the Standard policy. The reserve then moves into a liquidity pool. Existing tokens keep their own actual targets." },
  { q: "How do I receive fees?", a: "Creator and partner fees accumulate in a FeeVault and are shown on the Revenue page. Claiming is a separate action and, in live mode, needs a wallet signature. In DEMO, claiming is a simulation." },
  { q: "How do I claim token releases (locks)?", a: "Locked allocations are listed on the Locks page with their cliff and end dates. Only the claimable amount can be claimed, and only after the cliff. In DEMO, claims are simulations." },
  { q: "My transaction is pending — what should I do?", a: "Wait for confirmations. A pending transaction in live mode may still confirm; do not submit the same trade twice. In DEMO, pending entries are fixture samples and the 'Refresh from chain' button will honestly say live reconciliation is not connected." },
  { q: "I am on the wrong network. What now?", a: "Switch your wallet to GIWA Sepolia (chain ID 91342). This DEMO only describes that testnet. If your wallet is on another network, trades and launches will not work in live mode." },
  { q: "How do I report a problem?", a: "See the support section below. In DEMO, no report channel is configured, so reports cannot be sent from this page yet." },
];

export default function HelpPage() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = FAQS.filter(
    (f) => !q || `${f.q} ${f.a}`.toLowerCase().includes(q)
  );

  return (
    <div>
      <h1>
        Help <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">Answers to common questions. All examples use fictional DEMO data.</p>

      <input
        className="input"
        placeholder="Search help…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search help"
      />

      <h2>Frequently asked questions</h2>
      {filtered.length === 0 ? (
        <div className="empty card">
          <p>No answers match “{query}”.</p>
          <p className="small">Try a different word, for example “graduate” or “fees”.</p>
        </div>
      ) : (
        filtered.map((f) => (
          <div className="card" key={f.q}>
            <h3 style={{ marginTop: 0 }}>{f.q}</h3>
            <p style={{ marginBottom: 0 }}>{f.a}</p>
          </div>
        ))
      )}

      <h2>Support and reporting a problem</h2>
      <div className="card">
        <p>
          <strong>The report channel is not configured in DEMO.</strong> There is no
          support inbox, form endpoint or chat connected to this preview, so a
          report sent from here would go nowhere — and no report form is faked.
        </p>
        <p>To set this up, the operator needs to configure:</p>
        <ul>
          <li>A support contact (email address or support form URL) to display on this page.</li>
          <li>What to include in a report: the token or transaction hash, the chain (GIWA Sepolia, 91342), what was expected, and what happened.</li>
          <li>Where reports are stored and who reviews them.</li>
        </ul>
        <p className="small muted">Until then, keep any transaction hash or screenshot from the DEMO journal if you need to describe what you saw.</p>
      </div>

      <h2>Fees, explained</h2>
      <div className="card">
        <p>
          The creator fee is a share of the non-protocol fees collected on a launch —
          it is <strong>not</strong> a percentage of trading volume. In other words, the
          creator receives part of the fees the launchpad itself collects, not a cut
          of every trade’s size. The exact split is set by the launch’s policy and
          shown on the token and revenue pages. No fee rate is invented here: the
          DEMO shows fixture fee amounts only.
        </p>
      </div>
      <p><Link href="/">Back to Discover</Link></p>
    </div>
  );
}
