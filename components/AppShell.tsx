"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getScenario, setScenario, type Settings } from "@/lib/store";
import type { Scenario } from "@/lib/types";
import { CHAIN_NAME } from "@/lib/fixtures";
import { getAppMode, setAppMode, type AppMode } from "@/lib/live";
import { useInjectedWallet, shortAddress } from "@/components/WalletConnect";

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
  const [mode, setModeState] = useState<AppMode>("demo");
  const [walletOpen, setWalletOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { wallet, connect, disconnect, switchToGiwaSepolia } = useInjectedWallet();

  useEffect(() => {
    setScenarioState(getScenario());
    setModeState(getAppMode());
    const onChange = () => setScenarioState(getScenario());
    const onMode = () => setModeState(getAppMode());
    window.addEventListener("ml-scenario", onChange);
    window.addEventListener("ml-mode", onMode);
    return () => {
      window.removeEventListener("ml-scenario", onChange);
      window.removeEventListener("ml-mode", onMode);
    };
  }, []);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/launches?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className="shell">
      <div className="demo-banner">
        {mode === "testnet" ? (
          <>
            <strong>TESTNET mode</strong> — live reads from GIWA Sepolia via the real
            Ammora SDK. No transaction is sent from this preview; live actions stay
            disabled until the owner completes setup. Network: {CHAIN_NAME} (testnet).
          </>
        ) : (
          <>
            <strong>DEMO preview</strong> — sample data only. No wallet is connected, no real
            transactions happen here. Network: {CHAIN_NAME} (testnet).
          </>
        )}
      </div>
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="brand">
            <span className="brand-mark">M</span> My Launchpad{" "}
            <span className="mode-chip">{mode === "testnet" ? "TESTNET" : "DEMO"}</span>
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
            <label className="small muted" htmlFor="mode">
              Mode
            </label>
            <select
              id="mode"
              className="input"
              style={{ width: 110 }}
              value={mode}
              onChange={(e) => setAppMode(e.target.value as AppMode)}
              title="DEMO uses sample data only. TESTNET reads live GIWA Sepolia data via the real Ammora SDK (read-only)."
            >
              <option value="demo">DEMO</option>
              <option value="testnet">TESTNET</option>
            </select>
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
              {wallet.connected && wallet.address
                ? shortAddress(wallet.address)
                : "Connect wallet"}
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
          <div className="card" style={{ maxWidth: 460, margin: 16 }} onClick={(e) => e.stopPropagation()}>
            <h2>Connect wallet</h2>
            {mode === "demo" ? (
              <>
                <p>
                  This is the <strong>DEMO preview</strong>. No wallet is connected and no
                  connection is attempted here — the preview works without one.
                </p>
                <p className="small muted">
                  Switch to TESTNET mode (top bar) to connect a real injected wallet on
                  GIWA Sepolia. Your seed phrase is never requested.
                </p>
              </>
            ) : wallet.connected && wallet.address ? (
              <>
                <p>
                  Connected: <span className="mono">{wallet.address}</span>
                </p>
                <p>
                  Network:{" "}
                  {wallet.onGiwaSepolia
                    ? "GIWA Sepolia (91342) — correct network"
                    : `chain ${wallet.chainId ?? "?"} — wrong network`}
                </p>
                {!wallet.onGiwaSepolia && (
                  <p>
                    <button className="btn btn-primary" onClick={switchToGiwaSepolia}>
                      Switch to GIWA Sepolia
                    </button>
                  </p>
                )}
                <p className="small muted">
                  Read-only connection. No transaction is sent from this dialog. Live
                  actions stay disabled until the owner completes setup in{" "}
                  <Link href="/operator?tab=setup" onClick={() => setWalletOpen(false)}>
                    Operator setup
                  </Link>
                  .
                </p>
                <p>
                  <button className="btn" onClick={disconnect}>
                    Disconnect (this tab)
                  </button>
                </p>
              </>
            ) : (
              <>
                <p>
                  TESTNET mode — connect an <strong>injected wallet</strong> (MetaMask,
                  BitKeep, or another EIP-1193 wallet) on GIWA Sepolia. Your seed phrase
                  is never requested.
                </p>
                {wallet.error && (
                  <div className="notice notice-warn">
                    <p style={{ margin: 0 }}>{wallet.error}</p>
                  </div>
                )}
                <p>
                  <button className="btn btn-primary" onClick={connect}>
                    Connect injected wallet
                  </button>
                </p>
                <p className="small muted">
                  WalletConnect (QR) is not available yet — it needs a Reown project ID,
                  which is an owner action. See Operator setup.
                </p>
              </>
            )}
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
