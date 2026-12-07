"use client";

import Link from "next/link";

export default function TermsPage() {
  return (
    <div>
      <div className="notice notice-warn">
        <strong>DRAFT — not approved.</strong> These terms are a draft for review only.
        They have not been approved by the owner and are not the live terms of any service.
      </div>
      <h1>Service terms (draft)</h1>
      <p className="muted">Short, readable draft sections. Operational publication needs owner-approved policy.</p>

      <h2>Service description</h2>
      <div className="card">
        <p>
          My Launchpad is a web interface for creating tokens on a bonding curve,
          trading them while they fill, and graduating them into a liquidity pool
          once they reach their graduation target. The interface shows token pages,
          charts, liquidity positions, locks, revenue and activity.
        </p>
      </div>

      <h2>DEMO mode</h2>
      <div className="card">
        <p>
          This preview runs in DEMO mode with fictional sample data. No wallet is
          connected, no transaction is broadcast, and no price, balance or receipt
          shown here is real. Every action labelled DEMO is a local simulation.
          Do not rely on DEMO data for any real decision.
        </p>
      </div>

      <h2>No financial advice</h2>
      <div className="card">
        <p>
          Nothing on this site is financial advice, an offer to sell a security, or
          a promise of any return. Tokens shown here are samples. Any real token
          can lose value, and past fixture figures say nothing about the future.
        </p>
      </div>

      <h2>Testnet only</h2>
      <div className="card">
        <p>
          This DEMO describes the GIWA Sepolia testnet (chain ID 91342) only.
          Testnet tokens have no real-world value. Connecting to any other network,
          sending real funds, or using mainnet assets is out of scope for this preview.
        </p>
      </div>

      <div className="notice">
        <strong>Before publication:</strong> these draft terms need review and explicit
        approval from the owner, together with the approved graduation policy,
        fee split and support contact. Until then, this page stays marked as a draft.
      </div>
      <p><Link href="/">Back to Discover</Link></p>
    </div>
  );
}
