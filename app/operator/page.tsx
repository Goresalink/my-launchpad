"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ACTIVITY, CHAIN_ID, LOCKS, POSITIONS, REVENUE, TOKENS } from "@/lib/fixtures";
import { BLOCKED_CONFIG, STANDARD_PROPOSAL, TEST_PROFILES } from "@/lib/policy";
import { fmtUsd, fmtWeth, shortAddr } from "@/lib/format";
import { IS_STATIC_EXPORT } from "@/lib/static";
import { phaseLabel } from "@/lib/policy";

const TABS = [
  { value: "overview", label: "Overview" },
  { value: "launches", label: "Launches" },
  { value: "configs", label: "Configs / fees" },
  { value: "capabilities", label: "Capabilities" },
  { value: "data", label: "Data health" },
  { value: "reconciliation", label: "Reconciliation" },
  { value: "branding", label: "Branding" },
  { value: "reports", label: "Reports" },
  { value: "deployment", label: "Deployment" },
  { value: "storage", label: "Storage" },
] as const;

type TabValue = (typeof TABS)[number]["value"];

function isTab(v: string | null): v is TabValue {
  return TABS.some((t) => t.value === v);
}

const CAPABILITIES: { module: string; status: string; note: string }[] = [
  { module: "Curve trading", status: "Ready in DEMO", note: "Trade panel works as a local simulation on fixture data." },
  { module: "Token creation", status: "Ready in DEMO", note: "Create flow with draft saving; submission is a simulation." },
  { module: "Graduation / migration", status: "Ready in DEMO", note: "Standard 6.5 WETH policy shown; migration is simulated." },
  { module: "Liquidity positions", status: "Ready in DEMO", note: "Positions from fixtures; management actions are simulations." },
  { module: "Locks and releases", status: "Ready in DEMO", note: "Lock schedule from fixtures; claims are simulations." },
  { module: "Advanced Charts", status: "SETUP_REQUIRED", note: "Chart provider is not connected in DEMO." },
  { module: "Storage providers", status: "See storage tab", note: "Local demo storage only; cloud providers are not connected." },
  { module: "Rewards program", status: "Not configured", note: "No rewards program is configured — see /rewards." },
];

const RECONCILIATION = [
  { item: "Jasper creator fees (FeeVault)", status: "verified", note: "Fixture amounts match the revenue table." },
  { item: "Harbor migration (pending)", status: "pending", note: "Migration submitted, waiting for confirmations in the fixture journal." },
];

const REPORTS = [
  { id: "revenue-2026-12-07", name: "Revenue summary — 2026-12-07", rows: REVENUE.length },
  { id: "activity-2026-12-07", name: "Activity journal — 2026-12-07", rows: ACTIVITY.length },
];

function downloadJson(id: string, data: unknown, fileName: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
  void id;
}

function OperatorInner() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const tab: TabValue = isTab(tabParam) ? tabParam : "overview";

  const [branding, setBranding] = useState({ appName: "My Launchpad", accent: "violet", logoText: "ML" });
  const [brandingNote, setBrandingNote] = useState<string | null>(null);
  const [dryRun, setDryRun] = useState<string | null>(null);
  const [storageNote, setStorageNote] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("ml-branding");
      if (raw) setBranding({ ...branding, ...(JSON.parse(raw) as Partial<typeof branding>) });
    } catch {
      // Keep defaults.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalClaimable = REVENUE.reduce((s, r) => s + r.claimable, 0);

  return (
    <div>
      <h1>
        Operator workspace <span className="mode-chip">DEMO</span>
      </h1>
      <p className="muted">
        Visible in DEMO for review. Real operator actions require authenticated server
        roles in live mode — nothing here changes anything on-chain.
      </p>

      <div className="tabs" role="tablist" aria-label="Operator sections">
        {TABS.map((t) => (
          <Link key={t.value} href={`/operator?tab=${t.value}`} className={tab === t.value ? "active" : ""}>
            {t.label}
          </Link>
        ))}
      </div>

      {tab === "overview" && (
        <div>
          <div className="grid grid-4">
            <div className="card"><div className="stat-label">Tokens</div><div className="stat-value">{TOKENS.length}</div></div>
            <div className="card"><div className="stat-label">Liquidity positions</div><div className="stat-value">{POSITIONS.length}</div></div>
            <div className="card"><div className="stat-label">Locks</div><div className="stat-value">{LOCKS.length}</div></div>
            <div className="card"><div className="stat-label">Claimable revenue</div><div className="stat-value">{fmtWeth(totalClaimable)}</div></div>
          </div>
          <div className="card" style={{ marginTop: 12 }}>
            <p>Chain: GIWA Sepolia ({CHAIN_ID}) · Activity entries: {ACTIVITY.length} · 24h volume (fixture): {fmtUsd(TOKENS.reduce((s, t) => s + t.volume24h, 0))}</p>
            <p className="small muted">All counts come from the DEMO fixture data.</p>
          </div>
        </div>
      )}

      {tab === "launches" && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Token</th><th>Phase</th><th>Status</th><th className="num">Market cap</th><th className="num">Progress</th></tr></thead>
            <tbody>
              {TOKENS.map((t) => {
                const p = phaseLabel(t.phase);
                return (
                  <tr key={t.id}>
                    <td><Link href={`/launch/${t.chainId}/${t.address}`}>{t.name} <span className="muted">{t.symbol}</span></Link></td>
                    <td><span className={`badge ${p.badge}`}>{p.text}</span></td>
                    <td>{t.migrationStatus === 3 ? "Migrated" : t.migrationStatus === 2 ? "Ready to migrate" : t.migrationStatus === 1 ? "Filling" : "Active"}</td>
                    <td className="num">{fmtUsd(t.marketCap)}</td>
                    <td className="num">{t.progress}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === "configs" && (
        <div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>{STANDARD_PROPOSAL.label}</h2>
            <dl className="kv">
              <dt>Target</dt><dd>Standard {STANDARD_PROPOSAL.targetWeth} WETH</dd>
              <dt>Target (raw)</dt><dd className="mono small">{STANDARD_PROPOSAL.targetRaw}</dd>
              <dt>Trigger</dt><dd>{STANDARD_PROPOSAL.trigger}</dd>
              <dt>Destination</dt><dd>{STANDARD_PROPOSAL.destination} (Concentrated)</dd>
              <dt>Config ID</dt><dd>{STANDARD_PROPOSAL.configId}</dd>
              <dt>Status</dt><dd><span className="badge badge-graduated">Ready</span></dd>
            </dl>
            <p className="small muted">{STANDARD_PROPOSAL.note}</p>
          </div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Test profiles</h2>
            {TEST_PROFILES.map((p) => (
              <div key={p.label}>
                <p><strong>{p.label}</strong> — <span className="badge badge-near">Test only</span></p>
                <p className="small muted">{p.note} Trigger: {p.trigger}</p>
              </div>
            ))}
          </div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Blocked config</h2>
            <p><strong>Config #{BLOCKED_CONFIG.configId} — Blocked</strong> <span className="badge badge-danger">Blocked</span></p>
            <p className="small mono">Registry {shortAddr(BLOCKED_CONFIG.registry)} · {BLOCKED_CONFIG.hash.slice(0, 18)}…</p>
            <p>{BLOCKED_CONFIG.reason}</p>
          </div>
        </div>
      )}

      {tab === "capabilities" && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Module</th><th>Status</th><th>Note</th></tr></thead>
            <tbody>
              {CAPABILITIES.map((c) => (
                <tr key={c.module}>
                  <td>{c.module}</td>
                  <td>
                    <span className={`badge ${c.status === "Ready in DEMO" ? "badge-graduated" : c.status === "SETUP_REQUIRED" ? "badge-danger" : "badge-muted"}`}>
                      {c.status}
                    </span>
                  </td>
                  <td>{c.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "data" && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Data health (fixture index)</h2>
          <dl className="kv">
            <dt>Last indexed block</dt><dd className="mono">41,665,456</dd>
            <dt>Status</dt><dd><span className="badge badge-graduated">Indexed</span></dd>
            <dt>Lag note</dt><dd>Fixture index is a fixed snapshot as of 2026-12-07 14:00 UTC. In live mode this would show the live indexer lag; in DEMO the snapshot does not advance.</dd>
            <dt>Tokens indexed</dt><dd>{TOKENS.length}</dd>
            <dt>Activity entries</dt><dd>{ACTIVITY.length}</dd>
          </dl>
        </div>
      )}

      {tab === "reconciliation" && (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Item</th><th>Status</th><th>Note</th></tr></thead>
            <tbody>
              {RECONCILIATION.map((r) => (
                <tr key={r.item}>
                  <td>{r.item}</td>
                  <td>
                    <span className={`badge ${r.status === "verified" ? "badge-graduated" : "badge-near"}`}>{r.status}</span>
                  </td>
                  <td>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "branding" && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Branding</h2>
          <p className="small muted">Saved to localStorage key “ml-branding”. This changes display only — never on-chain economics.</p>
          <label className="field" htmlFor="appName">App name</label>
          <input id="appName" className="input" value={branding.appName} onChange={(e) => setBranding({ ...branding, appName: e.target.value })} />
          <label className="field" htmlFor="accent">Accent color</label>
          <select id="accent" className="input" value={branding.accent} onChange={(e) => setBranding({ ...branding, accent: e.target.value })}>
            <option value="violet">Violet</option>
            <option value="blue">Blue</option>
            <option value="green">Green</option>
            <option value="orange">Orange</option>
          </select>
          <label className="field" htmlFor="logoText">Logo text</label>
          <input id="logoText" className="input" value={branding.logoText} onChange={(e) => setBranding({ ...branding, logoText: e.target.value })} />
          <div style={{ marginTop: 12 }}>
            <button
              className="btn btn-primary"
              onClick={() => {
                window.localStorage.setItem("ml-branding", JSON.stringify(branding));
                setBrandingNote("Branding saved to this browser only (localStorage “ml-branding”). Display only — it never changes on-chain economics.");
              }}
            >
              Save branding
            </button>
          </div>
          {brandingNote && <div className="notice notice-success" style={{ marginTop: 12 }}><p style={{ margin: 0 }}>{brandingNote}</p></div>}
        </div>
      )}

      {tab === "reports" && (
        <div>
          {REPORTS.map((r) => (
            <div className="card" key={r.id}>
              <h3 style={{ marginTop: 0 }}>{r.name}</h3>
              <p className="small muted">{r.rows} fixture rows · DEMO data only.</p>
              <button
                className="btn"
                onClick={() =>
                  downloadJson(
                    r.id,
                    r.id.startsWith("revenue") ? REVENUE : ACTIVITY,
                    `${r.id}.json`
                  )
                }
              >
                Download as JSON
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "deployment" && (
        <div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Readiness checklist</h2>
            <ul>
              <li>Local checks pass in DEMO (fixtures load, pages render).</li>
              <li>Target: not selected — owner choice required.</li>
              <li>Mode: not selected — owner choice required.</li>
              <li>Cost: not selected — owner choice required.</li>
            </ul>
            <p className="small muted">Deployment target, mode and cost are not chosen in this DEMO. They are owner decisions, not defaults.</p>
          </div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Dry run (DEMO)</h2>
            <button className="btn btn-primary" onClick={() => setDryRun("Dry run complete (DEMO): local checks pass. No deployment was attempted — DEMO cannot deploy. Real deployment needs the owner's explicit Deploy choice plus a connected provider account.")}>
              Dry run (DEMO)
            </button>
            {dryRun && (
              <div className="notice notice-success" style={{ marginTop: 12 }}>
                <p style={{ margin: 0 }}>{dryRun}</p>
              </div>
            )}
            <p className="small muted" style={{ marginTop: 8 }}>
              This DEMO cannot deploy. A real deployment needs the owner’s explicit
              Deploy choice and a connected provider account — neither is available here.
            </p>
          </div>
        </div>
      )}

      {tab === "storage" && (
        <div>
          <div className="grid grid-2">
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Local demo <span className="badge badge-graduated">Ready</span></h3>
              <p>Uses <span className="mono">/api/upload</span>. Files are stored in <span className="mono">public/uploads</span> on this machine — local only, not published anywhere.</p>
              {IS_STATIC_EXPORT && (
                <p className="small muted">
                  Not available on this public preview: GitHub Pages is static hosting,
                  so there is no server to receive uploads. Use the local preview for
                  the upload flow.
                </p>
              )}
            </div>
            {["Cloudinary", "Supabase Storage", "Pinata"].map((name) => (
              <div className="card" key={name}>
                <h3 style={{ marginTop: 0 }}>{name} <span className="badge badge-muted">Not connected</span></h3>
                <p className="small muted">Setup required. No credentials are configured for {name} in this DEMO.</p>
                <button className="btn" onClick={() => setStorageNote(`No credentials configured — connect ${name} in operator setup. No connection was attempted and no success was faked.`)}>Test connection</button>
              </div>
            ))}
          </div>
          {storageNote && (
            <div className="notice notice-warn" style={{ marginTop: 12 }}>
              <p style={{ margin: 0 }}>{storageNote}</p>
            </div>
          )}
        </div>
      )}

      <p><Link href="/">Back to Discover</Link></p>
    </div>
  );
}

export default function OperatorPage() {
  return (
    <Suspense fallback={<p className="muted">Loading operator workspace…</p>}>
      <OperatorInner />
    </Suspense>
  );
}
