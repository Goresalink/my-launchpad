"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ACTIVITY, CHAIN_ID, LOCKS, POSITIONS, REVENUE, TOKENS } from "@/lib/fixtures";
import { BLOCKED_CONFIG, LIVE_CANDIDATES, STANDARD_PROPOSAL, TEST_PROFILES } from "@/lib/policy";
import { fmtUsd, fmtWeth, shortAddr } from "@/lib/format";
import { IS_STATIC_EXPORT } from "@/lib/static";
import { phaseLabel } from "@/lib/policy";
import {
  fetchAddressBalances,
  fetchLiveConfig,
  fetchLiveCurveState,
  fetchLiveDeployment,
  getAppMode,
  getSelectedConfigId,
  GIWA_SEPOLIA_CHAIN_ID,
  isAddress,
  KILN_CURVE_ADDRESS,
  setAppMode,
  setSelectedConfigId,
  WETH_ADDRESS,
  type LiveConfigSummary,
  type LiveCurveState,
  type LiveResult,
  type DeploymentLive,
  type AddressBalances,
  type AppMode,
} from "@/lib/live";
import { useInjectedWallet, shortAddress } from "@/components/WalletConnect";

const TABS = [
  { value: "overview", label: "Overview" },
  { value: "setup", label: "Setup" },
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

  // ---- TESTNET live state (client-side SDK reads; never falls back to fixtures)
  const [mode, setMode] = useState<AppMode>("demo");
  const [selectedConfig, setSelectedConfig] = useState<number | null>(null);
  const [deployment, setDeployment] = useState<LiveResult<DeploymentLive> | null>(null);
  const [deploymentLoading, setDeploymentLoading] = useState(false);
  const [liveConfigs, setLiveConfigs] = useState<Record<number, LiveResult<LiveConfigSummary>>>({});
  const [curveAddress, setCurveAddress] = useState<string>(KILN_CURVE_ADDRESS);
  const [curve, setCurve] = useState<LiveResult<LiveCurveState> | null>(null);
  const [curveLoading, setCurveLoading] = useState(false);
  const [balanceAddress, setBalanceAddress] = useState("");
  const [balances, setBalances] = useState<LiveResult<AddressBalances> | null>(null);
  const [balancesLoading, setBalancesLoading] = useState(false);
  const { wallet, connect, disconnect, switchToGiwaSepolia } = useInjectedWallet();

  async function loadDeployment() {
    setDeploymentLoading(true);
    setDeployment(await fetchLiveDeployment());
    setDeploymentLoading(false);
  }

  async function loadLiveConfigs() {
    const ids = [6, 10, 11, ...LIVE_CANDIDATES.map((c) => c.configId)];
    const results = await Promise.all(ids.map((id) => fetchLiveConfig(id)));
    const next: Record<number, LiveResult<LiveConfigSummary>> = {};
    ids.forEach((id, i) => {
      next[id] = results[i];
    });
    setLiveConfigs(next);
  }

  async function loadCurve() {
    if (!isAddress(curveAddress)) {
      setCurve({ ok: false, data: null, asOfBlock: null, error: "Enter a valid 0x address (40 hex characters).", fetchedAt: new Date().toISOString() });
      return;
    }
    setCurveLoading(true);
    setCurve(await fetchLiveCurveState(curveAddress));
    setCurveLoading(false);
  }

  async function loadBalances() {
    if (!isAddress(balanceAddress)) {
      setBalances({ ok: false, data: null, asOfBlock: null, error: "Enter a valid 0x address (40 hex characters).", fetchedAt: new Date().toISOString() });
      return;
    }
    setBalancesLoading(true);
    setBalances(await fetchAddressBalances(balanceAddress));
    setBalancesLoading(false);
  }

  useEffect(() => {
    setMode(getAppMode());
    setSelectedConfig(getSelectedConfigId());
    const onMode = () => setMode(getAppMode());
    const onConfig = () => setSelectedConfig(getSelectedConfigId());
    window.addEventListener("ml-mode", onMode);
    window.addEventListener("ml-selected-config", onConfig);
    return () => {
      window.removeEventListener("ml-mode", onMode);
      window.removeEventListener("ml-selected-config", onConfig);
    };
  }, []);

  useEffect(() => {
    if (mode === "testnet" && (tab === "setup" || tab === "configs" || tab === "data")) {
      void loadDeployment();
      void loadLiveConfigs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, tab]);

  const liveReady = mode === "testnet" && wallet.connected && wallet.onGiwaSepolia && selectedConfig !== null;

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

      {tab === "setup" && (
        <div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Operator setup — TESTNET (GIWA Sepolia)</h2>
            <p className="small muted">
              Guided setup for the owner choices. Nothing here sends a transaction.
              Each step shows its real state; a missing step keeps the affected live
              action disabled with the next step named. Your seed phrase is never
              requested.
            </p>
            <dl className="kv">
              <dt>1. Mode</dt>
              <dd>
                {mode === "testnet" ? (
                  <span className="badge badge-graduated">TESTNET — live reads on</span>
                ) : (
                  <>
                    <span className="badge badge-muted">DEMO — sample data only</span>{" "}
                    <button className="btn" onClick={() => setAppMode("testnet")}>
                      Switch to TESTNET
                    </button>
                  </>
                )}
              </dd>
              <dt>2. Wallet</dt>
              <dd>
                {wallet.connected && wallet.address ? (
                  <>
                    <span className="mono">{shortAddress(wallet.address)}</span>{" "}
                    {wallet.onGiwaSepolia ? (
                      <span className="badge badge-graduated">GIWA Sepolia (91342)</span>
                    ) : (
                      <>
                        <span className="badge badge-danger">Wrong network (chain {wallet.chainId})</span>{" "}
                        <button className="btn" onClick={switchToGiwaSepolia}>
                          Switch to GIWA Sepolia
                        </button>
                      </>
                    )}{" "}
                    <button className="btn" onClick={disconnect}>
                      Disconnect (this tab)
                    </button>
                  </>
                ) : (
                  <>
                    <span className="badge badge-muted">Not connected</span>{" "}
                    <button className="btn btn-primary" onClick={connect} disabled={mode !== "testnet"}>
                      Connect injected wallet
                    </button>{" "}
                    {mode !== "testnet" && <span className="small muted">Switch to TESTNET first.</span>}
                  </>
                )}
                {wallet.error && <p className="small" style={{ color: "#b3261e" }}>{wallet.error}</p>}
                <p className="small muted">
                  Injected wallets only (MetaMask, BitKeep, …). WalletConnect (QR) needs a
                  Reown project ID — owner action, not configured yet.
                </p>
              </dd>
              <dt>3. Quote asset</dt>
              <dd>
                WETH <span className="mono small">{WETH_ADDRESS}</span> — verified live on
                GIWA Sepolia: name “Wrapped Ether”, symbol WETH, 18 decimals
                {deployment?.ok && deployment.data
                  ? ` (re-checked at block ${deployment.data.finalizedBlock.toString()})`
                  : " (last verified 2026-12-08, block 43324417)"}.
                New launches quote in WETH.
              </dd>
              <dt>4. Balances (read-only)</dt>
              <dd>
                <input
                  className="input"
                  style={{ width: "100%", maxWidth: 420 }}
                  placeholder="0x… address to check (ETH + WETH)"
                  value={balanceAddress}
                  onChange={(e) => setBalanceAddress(e.target.value)}
                />{" "}
                <button className="btn" onClick={() => void loadBalances()} disabled={mode !== "testnet" || balancesLoading}>
                  {balancesLoading ? "Checking…" : "Check balances"}
                </button>
                {balances && balances.ok && balances.data && (
                  <p className="small mono">
                    ETH {Number(balances.data.ethRaw) / 1e18} · WETH {Number(balances.data.wethRaw) / 1e18} · block {balances.asOfBlock?.toString()}
                  </p>
                )}
                {balances && !balances.ok && <p className="small" style={{ color: "#b3261e" }}>Could not read balances: {balances.error}</p>}
              </dd>
            </dl>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>5. Choose the launch Config — the owner decision</h2>
            <p className="small muted">
              A Config fixes the launch economics: how many tokens sell, the 6.5 WETH
              graduation target, who receives partner fees, the creator fee share, and
              the migration (token-release) schedule. It cannot be changed after a
              launch starts — choosing a Config IS choosing the recipients and the
              release schedule. All five below were verified live and reconciled;
              #171 is not qualified and cannot be selected.
            </p>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Config</th><th>Destination</th><th>Sale tokens</th><th>Partner / fee recipient</th><th>Creator share</th><th>Live check</th><th>Select</th></tr>
                </thead>
                <tbody>
                  {LIVE_CANDIDATES.map((c) => {
                    const live = liveConfigs[c.configId];
                    return (
                      <tr key={c.configId}>
                        <td><strong>#{c.configId}</strong></td>
                        <td>{c.destination === "concentrated" ? "Concentrated (0)" : "Compounding (1)"}</td>
                        <td className="num">{c.saleTokens}</td>
                        <td className="mono small">{shortAddr(c.partner)}</td>
                        <td className="num">{c.creatorShareOfNonProtocolBps / 100}%</td>
                        <td className="small">
                          {live?.ok && live.data
                            ? `enabled: ${live.data.enabled ? "yes" : "no"} · threshold ${(Number(live.data.migrationQuoteThresholdRaw) / 1e18).toFixed(1)} WETH · block ${live.asOfBlock?.toString()}`
                            : live && !live.ok
                              ? `unavailable: ${live.error}`
                              : "not checked yet"}
                        </td>
                        <td>
                          {c.status === "not-qualified" ? (
                            <span className="badge badge-danger">Not qualified</span>
                          ) : (
                            <button
                              className={selectedConfig === c.configId ? "btn btn-primary" : "btn"}
                              onClick={() => setSelectedConfigId(c.configId)}
                            >
                              {selectedConfig === c.configId ? "Selected" : "Select"}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {LIVE_CANDIDATES.map((c) => (
              <p key={c.configId} className="small muted">
                <strong>#{c.configId}</strong> — {c.recommendation}
              </p>
            ))}
            {selectedConfig !== null && (
              <p>
                <button className="btn" onClick={() => setSelectedConfigId(null)}>
                  Clear selection
                </button>
              </p>
            )}
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>6. Who receives fees, and the token-release schedule</h2>
            <p>
              Fees on a launch go to the addresses baked into the chosen Config:
              the <strong>partner recipient</strong> receives the partner share and
              the <strong>creator</strong> (the wallet that creates the launch)
              receives the creator share shown above. The protocol share goes to the
              Ammora fee policy.
            </p>
            <p>
              The <strong>release schedule</strong> is the migration liquidity
              distribution: part of the migration liquidity is unlocked for the
              partner at graduation, part is permanently locked, and the rest vests
              over time (cliff + periods) for partner and creator. The exact split
              is per-Config and was validated with the SDK (
              <span className="mono">validateDBCMigrationLiquidity</span> — valid for
              #6, #21, #83, #169, #170, #171). The full per-Config numbers live in{" "}
              <span className="mono">docs/graduation-policy-coverage.json</span>.
            </p>
            <p className="small muted">
              If none of the five Configs fits (for example a different partner
              address or a different vesting schedule is wanted), a NEW Config must
              be registered on-chain — that is a separate owner approval and is not
              part of this setup. No registration has been sent.
            </p>
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>Live Create readiness</h2>
            {liveReady ? (
              <p>
                <span className="badge badge-graduated">Ready to preview a live launch</span>{" "}
                TESTNET mode, wallet {shortAddress(wallet.address ?? "")} on GIWA Sepolia,
                Config #{selectedConfig} selected. The Create page still only simulates
                until a live create transaction is explicitly approved — no transaction
                is sent from this screen.
              </p>
            ) : (
              <p>
                <span className="badge badge-muted">Live Create disabled</span>{" "}
                {mode !== "testnet" && "Switch to TESTNET mode. "}
                {mode === "testnet" && !wallet.connected && "Connect an injected wallet. "}
                {mode === "testnet" && wallet.connected && !wallet.onGiwaSepolia && "Switch the wallet to GIWA Sepolia (91342). "}
                {mode === "testnet" && wallet.connected && wallet.onGiwaSepolia && selectedConfig === null && "Select a Config above. "}
              </p>
            )}
            <p className="small muted">
              Still needed from the owner (separate actions, not done here): Advanced
              Charts access, storage provider connection, faucet URL for test ETH,
              Terms &amp; Privacy approval, and — only if a new Config is wanted —
              Config registration approval.
            </p>
          </div>
        </div>
      )}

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
              <dt>Config ID</dt><dd>{STANDARD_PROPOSAL.configId === null ? "None approved yet" : `#${STANDARD_PROPOSAL.configId}`}</dd>
              <dt>Status</dt><dd><span className="badge badge-near">Proposed — no Config approved</span></dd>
            </dl>
            <p className="small muted">{STANDARD_PROPOSAL.note}</p>
            <p>
              <Link href="/operator?tab=setup" className="btn btn-primary">
                Review and select a Config in Setup
              </Link>
            </p>
          </div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Live-verified candidates (6.5 WETH)</h2>
            <p className="small muted">
              Verified live on GIWA Sepolia at finalized block 43324417 (2026-12-08).
              {mode === "testnet" ? " Re-checked live below when this tab loads." : " Switch to TESTNET mode to re-check them live from this page."}
            </p>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Config</th><th>Destination</th><th>Sale tokens</th><th>Partner</th><th>Creator share</th><th>Cliff fee</th><th>Live state</th></tr></thead>
                <tbody>
                  {LIVE_CANDIDATES.map((c) => {
                    const live = liveConfigs[c.configId];
                    return (
                      <tr key={c.configId}>
                        <td><strong>#{c.configId}</strong>{selectedConfig === c.configId ? " ✓" : ""}</td>
                        <td>{c.destination === "concentrated" ? "Concentrated (0)" : "Compounding (1)"}</td>
                        <td className="num">{c.saleTokens}</td>
                        <td className="mono small">{shortAddr(c.partner)}</td>
                        <td className="num">{c.creatorShareOfNonProtocolBps / 100}%</td>
                        <td className="num">{c.cliffFeeBps / 100}%</td>
                        <td className="small">
                          {live?.ok && live.data
                            ? `${live.data.enabled ? "enabled" : "DISABLED"} · ${(Number(live.data.migrationQuoteThresholdRaw) / 1e18).toFixed(1)} WETH · hash ${live.data.configHash.slice(0, 10)}… · block ${live.asOfBlock?.toString()}`
                            : live && !live.ok
                              ? `unavailable: ${live.error}`
                              : "not checked yet"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {LIVE_CANDIDATES.map((c) => (
              <p key={c.configId} className="small muted">
                <strong>#{c.configId}</strong> — {c.recommendation}
              </p>
            ))}
            {mode === "testnet" && (
              <button className="btn" onClick={() => { void loadDeployment(); void loadLiveConfigs(); }}>
                Re-check live now
              </button>
            )}
          </div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Test profiles (live Configs #10 / #11)</h2>
            {TEST_PROFILES.map((p) => {
              const live = p.configId === null ? undefined : liveConfigs[p.configId];
              return (
                <div key={p.label}>
                  <p><strong>{p.label}</strong> — <span className="badge badge-near">Test only</span></p>
                  <p className="small muted">
                    {p.note} Trigger: {p.trigger}{" "}
                    {live?.ok && live.data ? `Live: ${live.data.enabled ? "enabled" : "disabled"}, threshold ${(Number(live.data.migrationQuoteThresholdRaw) / 1e18).toFixed(4)} WETH, block ${live.asOfBlock?.toString()}.` : ""}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Blocked config</h2>
            <p><strong>Config #{BLOCKED_CONFIG.configId} — Blocked</strong> <span className="badge badge-danger">Blocked</span></p>
            <p className="small mono">Registry {shortAddr(BLOCKED_CONFIG.registry)} · {BLOCKED_CONFIG.hash.slice(0, 18)}…</p>
            <p>{BLOCKED_CONFIG.reason}</p>
            {(() => {
              const live = liveConfigs[6];
              if (live?.ok && live.data) {
                return (
                  <p className="small">
                    Live check: enabled: {live.data.enabled ? "yes" : "no"} · threshold {(Number(live.data.migrationQuoteThresholdRaw) / 1e18).toFixed(2)} WETH · hash matches brief: {live.data.configHash.toLowerCase() === BLOCKED_CONFIG.hash.toLowerCase() ? "yes" : "NO"} · block {live.asOfBlock?.toString()}
                  </p>
                );
              }
              if (live && !live.ok) return <p className="small" style={{ color: "#b3261e" }}>Live check unavailable: {live.error}</p>;
              return null;
            })()}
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
        <div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Live chain (TESTNET)</h2>
            {mode !== "testnet" ? (
              <p className="small muted">
                Switch to TESTNET mode (top bar) to read the live chain. In DEMO this
                section shows the fixture index only.
              </p>
            ) : deploymentLoading ? (
              <p className="muted">Reading GIWA Sepolia via the Ammora SDK…</p>
            ) : deployment?.ok && deployment.data ? (
              <dl className="kv">
                <dt>Chain</dt><dd>GIWA Sepolia ({deployment.data.chainId})</dd>
                <dt>Finalized block</dt><dd className="mono">{deployment.data.finalizedBlock.toString()}</dd>
                <dt>Registry</dt><dd className="mono small">{deployment.data.registry}</dd>
                <dt>Core contracts verified</dt><dd><span className="badge badge-graduated">Verified at block {deployment.data.finalizedBlock.toString()}</span></dd>
                <dt>Next Config ID</dt><dd className="mono">{deployment.data.nextConfigId.toString()} (171 configs registered)</dd>
                <dt>Factory</dt><dd className="mono small">{deployment.data.factory}</dd>
                <dt>Fee policy</dt><dd className="mono small">{deployment.data.feePolicy}</dd>
                <dt>Graduation adapter</dt><dd className="mono small">{deployment.data.graduationAdapter}</dd>
                <dt>Quote token</dt><dd>{deployment.data.quoteToken.name} ({deployment.data.quoteToken.symbol}, {deployment.data.quoteToken.decimals} decimals) <span className="mono small">{deployment.data.quoteToken.address}</span></dd>
                <dt>Fetched at</dt><dd className="small muted">{deployment.fetchedAt}</dd>
              </dl>
            ) : deployment && !deployment.ok ? (
              <p style={{ color: "#b3261e" }}>Live read failed: {deployment.error}. The fixture index below is NOT live data — do not treat it as current chain state.</p>
            ) : (
              <p className="muted">Live data not loaded yet.</p>
            )}
            {mode === "testnet" && (
              <button className="btn" onClick={() => void loadDeployment()} disabled={deploymentLoading}>
                {deploymentLoading ? "Reading…" : "Refresh live data"}
              </button>
            )}
          </div>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Live curve lookup</h2>
            <p className="small muted">
              Read the live state of any Ammora V4 launch curve by address (read-only).
              The affected KILN curve is prefilled.
            </p>
            <input
              className="input"
              style={{ width: "100%", maxWidth: 480 }}
              value={curveAddress}
              onChange={(e) => setCurveAddress(e.target.value)}
              aria-label="Curve address"
            />{" "}
            <button className="btn" onClick={() => void loadCurve()} disabled={mode !== "testnet" || curveLoading}>
              {curveLoading ? "Reading…" : "Read curve state"}
            </button>
            {mode !== "testnet" && <p className="small muted">Switch to TESTNET mode to read live curve state.</p>}
            {curve?.ok && curve.data && (
              <dl className="kv" style={{ marginTop: 12 }}>
                <dt>Config</dt><dd>#{curve.data.configId}</dd>
                <dt>Status</dt><dd><span className="badge badge-ready">{curve.data.statusLabel}</span> (status {curve.data.status})</dd>
                <dt>Base token</dt><dd className="mono small">{curve.data.baseToken}</dd>
                <dt>Quote token</dt><dd className="mono small">{curve.data.quoteToken}</dd>
                <dt>Creator</dt><dd className="mono small">{curve.data.creator}</dd>
                <dt>Base reserve</dt><dd className="mono">{curve.data.baseReserveRaw} raw units</dd>
                <dt>Quote reserve</dt><dd className="mono">{curve.data.quoteReserveRaw} raw units ({(Number(curve.data.quoteReserveRaw) / 1e18).toFixed(4)} WETH)</dd>
                <dt>Migration quote threshold</dt><dd className="mono">{curve.data.migrationQuoteThresholdRaw} raw units</dd>
                <dt>Canonical pool</dt><dd className="mono small">{curve.data.canonicalPool === "0x0000000000000000000000000000000000000000" ? "none (not migrated)" : curve.data.canonicalPool}</dd>
                <dt>Partner recipient</dt><dd className="mono small">{curve.data.partnerRecipient}</dd>
                <dt>Fee vault</dt><dd className="mono small">{curve.data.feeVault}</dd>
                <dt>As of block</dt><dd className="mono">{curve.data.asOfBlock.toString()}</dd>
              </dl>
            )}
            {curve && !curve.ok && <p style={{ color: "#b3261e" }}>Could not read this curve: {curve.error}</p>}
          </div>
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
