"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { DEFAULT_SETTINGS, getSettings, saveSettings } from "@/lib/store";
import type { Settings } from "@/lib/store";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [resetNote, setResetNote] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setSettings(getSettings());
    setLoaded(true);
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    saveSettings({ ...settings, theme: "light", language: "en" });
    setSavedNote("Settings saved — they survive reload and restart (browser-local).");
  }

  function resetLocalData() {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem("ml-watchlist");
    window.localStorage.removeItem("ml-create-draft");
    window.localStorage.removeItem("ml-settings");
    setSettings(DEFAULT_SETTINGS);
    setConfirmReset(false);
    setResetNote("Local data cleared: watchlist, create draft and settings were removed from this browser.");
  }

  if (!loaded) {
    return <p className="muted">Loading settings…</p>;
  }

  return (
    <div>
      <h1>
        Settings <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">Preferences stored only in your own browser. Nothing here changes anything on-chain.</p>

      <form onSubmit={onSubmit}>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Language</h2>
          <label className="field" htmlFor="language">Language</label>
          <select id="language" className="input" value="en" disabled>
            <option value="en">English</option>
          </select>
          <p className="field-hint">English only in this DEMO preview. Other languages are not available yet.</p>

          <h2>Theme</h2>
          <label className="field" htmlFor="theme">Theme</label>
          <select id="theme" className="input" value="light" disabled>
            <option value="light">Light</option>
          </select>
          <p className="field-hint">Light only in this DEMO preview. A dark theme is not available yet.</p>
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0 }}>Trading defaults</h2>
          <label className="field" htmlFor="slippage">Slippage (%)</label>
          <input
            id="slippage" className="input" value={settings.slippage}
            onChange={(e) => setSettings({ ...settings, slippage: e.target.value })} inputMode="decimal"
          />
          <label className="field" htmlFor="defaultAmount">Default amount (WETH)</label>
          <input
            id="defaultAmount" className="input" value={settings.defaultAmount}
            onChange={(e) => setSettings({ ...settings, defaultAmount: e.target.value })} inputMode="decimal"
          />
          <p className="field-hint">These are display defaults for the trade panel in DEMO. They do not place trades by themselves.</p>
          <div style={{ marginTop: 12 }}>
            <button className="btn btn-primary" type="submit">Save settings</button>
          </div>
          {savedNote && (
            <div className="notice notice-success" style={{ marginTop: 12 }}>
              <p style={{ margin: 0 }}>{savedNote}</p>
            </div>
          )}
        </div>
      </form>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Wallet and network</h2>
        <p><strong>Status:</strong> Disconnected in DEMO.</p>
        <p className="small muted">No wallet is connected in this preview, and no wallet data is collected. To see how connecting works in live testnet mode, read the guide.</p>
        <Link className="btn" href="/get-started">Go to Get started</Link>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Local data</h2>
        <p className="small">Reset removes your watchlist, your saved create-token draft and these settings from this browser only.</p>
        {!confirmReset ? (
          <button className="btn btn-danger" onClick={() => setConfirmReset(true)}>Reset local data</button>
        ) : (
          <div className="toolbar">
            <span className="small">Are you sure? This cannot be undone in this browser.</span>
            <button className="btn btn-danger" onClick={resetLocalData}>Yes, clear local data</button>
            <button className="btn" onClick={() => setConfirmReset(false)}>Cancel</button>
          </div>
        )}
        {resetNote && (
          <div className="notice notice-warn" style={{ marginTop: 12 }}>
            <p style={{ margin: 0 }}>{resetNote}</p>
          </div>
        )}
      </div>

      <div className="notice">
        <strong>Local preferences vs on-chain policy.</strong> These settings live in your
        browser and can be changed or cleared at any time. Graduation policy — for
        example the Standard 6.5 WETH target — is set by the launchpad operator and,
        once a token is created, its own policy is immutable on-chain. Changing a
        setting here never changes a token’s policy.
      </div>
      <p><Link href="/">Back to Discover</Link></p>
    </div>
  );
}
