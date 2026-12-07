"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getScenario, setScenario, type Settings } from "@/lib/store";
import type { Scenario } from "@/lib/types";
import { CHAIN_NAME } from "@/lib/fixtures";

const NAV = [
  { href: "/", label: "Discover" },
  { href: "/launches", label: "Launches" },
  { href: "/terminal", label: "Terminal" },
  { href: "/creator", label: "Creator" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/watchlist", label: "Watchlist" },
];

const SCENARIOS: { value: Scenario; label: string }[] = [
  { value: "visitor", label: "Visitor" },
  { value: "holder", label: "Holder" },
  { value: "creator", label: "Creator" },
  { value: "recipient", label: "Recipient" },
  { value: "operator", label: "Operator" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [scenario, setScenarioState] = useState<Scenario>("visitor");
  const [walletOpen, setWalletOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setScenarioState(getScenario());
    const onChange = () => setScenarioState(getScenario());
    window.addEventListener("ml-scenario", onChange);
    return () => window.removeEventListener("ml-scenario", onChange);
  }, []);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/launches?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className="shell">
      <div className="demo-banner">
        <strong>DEMO preview</strong> — sample data only. No wallet is connected, no real
        transactions happen here. Network: {CHAIN_NAME} (testnet).
      </div>
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="brand">
            <span className="brand-mark">M</span> My Launchpad{" "}
            <span className="mode-chip">DEMO</span>
          </Link>
          <nav className="nav" aria-label="Main">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={pathname === n.href ? "active" : ""}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="header-right">
            <form onSubmit={submitSearch} role="search">
              <input
                className="input"
                style={{ width: 180 }}
                placeholder="Search tokens…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search tokens"
              />
            </form>
            <label className="small muted" htmlFor="scenario">
              Preview as
            </label>
            <select
              id="scenario"
              className="input"
              style={{ width: 130 }}
              value={scenario}
              onChange={(e) => setScenario(e.target.value as Scenario)}
            >
              {SCENARIOS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <Link href="/create" className="btn btn-primary">
              Create
            </Link>
            <button className="btn" onClick={() => setWalletOpen(true)}>
              Connect wallet
            </button>
          </div>
        </div>
      </header>
      <main className="main">{children}</main>
      <footer className="footer">
        My Launchpad — DEMO preview on {CHAIN_NAME}. Sample data only.{" "}
        <Link href="/help">Help</Link> · <Link href="/terms">Terms</Link> ·{" "}
        <Link href="/privacy">Privacy</Link> · <Link href="/operator">Operator</Link>
      </footer>
      {walletOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Connect wallet"
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
          }}
          onClick={() => setWalletOpen(false)}
        >
          <div className="card" style={{ maxWidth: 420, margin: 16 }} onClick={(e) => e.stopPropagation()}>
            <h2>Connect wallet</h2>
            <p>
              This is the <strong>DEMO preview</strong>. No wallet is connected and no
              connection is attempted here — the preview works without one.
            </p>
            <p className="small muted">
              In the live testnet mode, this dialog will offer injected wallets and
              WalletConnect, show the {CHAIN_NAME} network, and ask you to switch
              networks if needed. Your seed phrase is never requested.
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <Link href="/get-started" className="btn" onClick={() => setWalletOpen(false)}>
                How connecting works
              </Link>
              <button className="btn btn-primary" onClick={() => setWalletOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export type { Settings };
