"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CHAIN_ID } from "@/lib/fixtures";
import { BLOCKED_CONFIG, DESTINATIONS, STANDARD_PROPOSAL, TEST_PROFILES } from "@/lib/policy";
import { clearDraft, getDraft, saveDraft } from "@/lib/store";
import { IS_STATIC_EXPORT } from "@/lib/static";
import { getAppMode, getSelectedConfigId, type AppMode } from "@/lib/live";
import Link from "next/link";
import type { Destination, TokenDraft } from "@/lib/types";

const STEPS = ["Details & image", "Launch policy", "Allocations", "First buy", "Review"] as const;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIMES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const ALLOCATIONS = [
  { label: "Curve sale", pct: 60, recipient: "Curve" },
  { label: "Migration liquidity", pct: 25, recipient: "Pool" },
  { label: "Team (locked)", pct: 10, recipient: "Team" },
  { label: "Creator", pct: 5, recipient: "Creator" },
];

const EMPTY_DRAFT: TokenDraft = {
  name: "",
  symbol: "",
  description: "",
  website: "",
  x: "",
  telegram: "",
  supply: "1000000000",
  imageDataUrl: null,
  imageName: null,
  imageStoredPath: null,
  destination: "concentrated",
  firstBuy: "",
  updatedAt: "",
};

function randomHex32(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

interface UploadResponse {
  ok: boolean;
  path?: string;
  url?: string;
  size?: number;
  mime?: string;
  error?: string;
}

export default function CreatePage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<TokenDraft>(EMPTY_DRAFT);
  const [restored, setRestored] = useState(false);
  const [policy, setPolicy] = useState<"standard" | "test">("standard");
  const [mode, setMode] = useState<AppMode>("demo");
  const [selectedConfig, setSelectedConfig] = useState<number | null>(null);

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
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingFileRef = useRef<File | null>(null);

  // Resume a saved draft on mount.
  useEffect(() => {
    const saved = getDraft();
    if (saved) {
      setDraft(saved);
      setRestored(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Autosave the draft on every change.
  useEffect(() => {
    saveDraft(draft);
  }, [draft]);

  function update(patch: Partial<TokenDraft>) {
    setDraft((d) => ({ ...d, ...patch }));
  }

  function discardDraft() {
    clearDraft();
    setDraft(EMPTY_DRAFT);
    setRestored(false);
    setPolicy("standard");
    setStep(0);
  }

  function validateFile(file: File): string | null {
    if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
      return "SVG files are not allowed. Use PNG, JPG, WebP or GIF.";
    }
    if (!ALLOWED_MIMES.includes(file.type)) {
      return "Only PNG, JPG, WebP or GIF images are allowed (no SVG).";
    }
    if (file.size > MAX_FILE_BYTES) {
      return `File is ${(file.size / 1024 / 1024).toFixed(1)} MB — the maximum is 5 MB.`;
    }
    return null;
  }

  function readFile(file: File) {
    const err = validateFile(file);
    if (err) {
      setFileError(err);
      return;
    }
    setFileError(null);
    setUploadError(null);
    pendingFileRef.current = file;
    const reader = new FileReader();
    reader.onload = () => {
      update({ imageDataUrl: reader.result as string, imageName: file.name, imageStoredPath: null });
    };
    reader.readAsDataURL(file);
  }

  async function uploadFile() {
    const file = pendingFileRef.current;
    if (!file) return;
    // GitHub Pages is static hosting: there is no server to receive the
    // upload. Never fake success — the image stays as a browser-local
    // preview in this draft. The local preview keeps the real upload flow.
    if (IS_STATIC_EXPORT) {
      setUploadError(
        "Server upload is not available on this public preview (GitHub Pages is static hosting — there is no server). Your image is kept as a preview in this browser's draft only. Use the local preview for the full upload flow."
      );
      return;
    }
    setUploading(true);
    setUploadError(null);
    setUploadProgress(0);
    // Simulated progress while the request is in flight.
    const timer = setInterval(() => {
      setUploadProgress((p) => Math.min(p + 8, 90));
    }, 120);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = (await res.json()) as UploadResponse;
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? `Upload failed (HTTP ${res.status}).`);
      }
      setUploadProgress(100);
      update({ imageStoredPath: data.path ?? data.url ?? null });
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? `${err.message} Check the file and try again — the image is kept in your draft.`
          : "Upload failed. Check the file and try again — the image is kept in your draft."
      );
    } finally {
      clearInterval(timer);
      setUploading(false);
    }
  }

  const nameOk = draft.name.trim().length > 0;
  const symbolOk = draft.symbol.trim().length > 0;
  const canContinueStep1 = nameOk && symbolOk;

  const selectedPolicy = policy === "standard" ? STANDARD_PROPOSAL : TEST_PROFILES[0];
  const firstBuyNum = parseFloat(draft.firstBuy);
  const firstBuyValid = draft.firstBuy.trim() === "" || (Number.isFinite(firstBuyNum) && firstBuyNum > 0);
  const firstBuyFee = Number.isFinite(firstBuyNum) && firstBuyNum > 0 ? firstBuyNum * 0.01 : 0;

  function createToken() {
    setCreating(true);
    const hash = "0xdemo" + randomHex32();
    const tokenAddress = "0x" + hash.slice(6).padEnd(40, "0");
    const result = {
      hash,
      chainId: CHAIN_ID,
      tokenAddress,
      draft,
      policyLabel: selectedPolicy.label,
      policy: selectedPolicy,
      destination: draft.destination,
      firstBuy: draft.firstBuy,
      createdAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(`ml-created-${hash}`, JSON.stringify(result));
    } catch {
      setCreating(false);
      return;
    }
    router.push(`/create/result/${CHAIN_ID}/${hash}`);
  }

  return (
    <div>
      <h1>
        Create a token <span className="mode-chip">{mode === "testnet" ? "TESTNET" : "DEMO"}</span>
      </h1>
      {mode === "testnet" ? (
        <p className="muted">
          TESTNET mode: this page still only <strong>simulates</strong> a launch — no
          real token is created and nothing is broadcast. A live launch needs a
          Config selected in{" "}
          <Link href="/operator?tab=setup">Operator setup</Link>
          {selectedConfig !== null ? ` (Config #${selectedConfig} selected)` : " (none selected yet)"}{" "}
          plus an explicit live-create approval, which is not wired yet.
        </p>
      ) : (
        <p className="muted">
          A guided 5-step launch. Everything here is a DEMO simulation — no real token is
          created and nothing is broadcast.
        </p>
      )}

      {restored && (
        <div className="notice notice-success">
          <strong>Draft restored.</strong> Your previous entries were loaded from this browser.
          <div style={{ marginTop: 8 }}>
            <button className="btn btn-sm" onClick={discardDraft}>
              Discard draft
            </button>
          </div>
        </div>
      )}

      <div className="wizard-steps" aria-label="Create steps">
        {STEPS.map((label, i) => (
          <span key={label} className={i === step ? "on" : i < step ? "done" : ""}>
            {i + 1}. {label}
          </span>
        ))}
      </div>

      {/* Step 1 — Details & image */}
      {step === 0 && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Step 1 — Details &amp; image</h2>
          <label className="field" htmlFor="create-name">
            Token name *
          </label>
          <input
            id="create-name"
            className="input"
            value={draft.name}
            onChange={(e) => update({ name: e.target.value })}
            placeholder="e.g. Ember"
          />
          <label className="field" htmlFor="create-symbol">
            Symbol *
          </label>
          <input
            id="create-symbol"
            className="input"
            value={draft.symbol}
            onChange={(e) => update({ symbol: e.target.value.toUpperCase() })}
            placeholder="e.g. EMBR"
          />
          <label className="field" htmlFor="create-description">
            Description
          </label>
          <textarea
            id="create-description"
            className="input"
            rows={3}
            value={draft.description}
            onChange={(e) => update({ description: e.target.value })}
            placeholder="What is this token about?"
          />
          <p className="field-hint">
            {draft.description.length} / 280 characters
          </p>
          <label className="field" htmlFor="create-website">
            Website
          </label>
          <input
            id="create-website"
            className="input"
            value={draft.website}
            onChange={(e) => update({ website: e.target.value })}
            placeholder="https://example.com"
          />
          <label className="field" htmlFor="create-x">
            X (Twitter)
          </label>
          <input
            id="create-x"
            className="input"
            value={draft.x}
            onChange={(e) => update({ x: e.target.value })}
            placeholder="@handle"
          />
          <label className="field" htmlFor="create-telegram">
            Telegram
          </label>
          <input
            id="create-telegram"
            className="input"
            value={draft.telegram}
            onChange={(e) => update({ telegram: e.target.value })}
            placeholder="channel or group"
          />

          <h3>Token image</h3>
          <div
            className={`dropzone${dragOver ? " over" : ""}`}
            role="button"
            tabIndex={0}
            onClick={() => fileRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") fileRef.current?.click();
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) readFile(f);
            }}
          >
            {draft.imageDataUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={draft.imageDataUrl} alt="Token image preview" />
                <p>{draft.imageName}</p>
              </>
            ) : (
              <p>
                Drag an image here, or click to choose one.
                <br />
                <span className="small">PNG, JPG, WebP or GIF · max 5 MB · no SVG</span>
              </p>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) readFile(f);
              e.target.value = "";
            }}
          />
          {fileError && <p className="field-error">{fileError}</p>}
          {draft.imageDataUrl && (
            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              <button className="btn btn-sm" onClick={() => fileRef.current?.click()}>
                Replace image
              </button>
              <button
                className="btn btn-sm"
                onClick={() => {
                  pendingFileRef.current = null;
                  update({ imageDataUrl: null, imageName: null, imageStoredPath: null });
                }}
              >
                Remove image
              </button>
              <button
                className="btn btn-sm"
                onClick={uploadFile}
                disabled={uploading || !pendingFileRef.current}
              >
                {uploading ? "Uploading…" : draft.imageStoredPath ? "Re-upload" : "Upload image (DEMO)"}
              </button>
            </div>
          )}
          {IS_STATIC_EXPORT && draft.imageDataUrl && (
            <p className="small muted" style={{ marginTop: 8 }}>
              Public preview: server upload is not available here (GitHub Pages is
              static hosting). The image above is a preview kept in this
              browser&apos;s draft only — use the local preview for the full upload flow.
            </p>
          )}
          {uploading && (
            <div style={{ marginTop: 10 }}>
              <div className="progress" aria-label={`Upload progress ${uploadProgress}%`}>
                <div style={{ width: `${uploadProgress}%` }} />
              </div>
              <p className="small muted">Uploading… {uploadProgress}% (simulated progress)</p>
            </div>
          )}
          {uploadError && (
            <div className="notice notice-danger">
              <strong>Upload failed.</strong> {uploadError}
              <div style={{ marginTop: 8 }}>
                <button className="btn btn-sm" onClick={uploadFile} disabled={uploading}>
                  Retry upload
                </button>
              </div>
            </div>
          )}
          {draft.imageStoredPath && !uploadError && (
            <p className="small" style={{ marginTop: 8 }}>
              Stored at <span className="mono">{draft.imageStoredPath}</span> (DEMO upload).
            </p>
          )}
          {!canContinueStep1 && (
            <p className="field-error">Name and symbol are required to continue.</p>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button className="btn btn-primary" disabled={!canContinueStep1} onClick={() => setStep(1)}>
              Continue to launch policy
            </button>
          </div>
        </div>
      )}

      {/* Step 2 — Launch policy */}
      {step === 1 && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Step 2 — Launch policy</h2>
          <p className="muted">
            The policy sets the graduation target: the net quote reserve that must be reached
            before the token can migrate to a pool. This is not market cap or trading volume.
          </p>

          <label style={{ display: "block", border: "1px solid var(--border)", borderRadius: 10, padding: 12, marginBottom: 10 }}>
            <input
              type="radio"
              name="policy"
              checked={policy === "standard"}
              onChange={() => setPolicy("standard")}
            />{" "}
            <strong>{STANDARD_PROPOSAL.label} — recommended</strong>
            <span className="badge badge-near" style={{ marginLeft: 8 }}>
              Proposed — no Config approved
            </span>
            <dl className="kv" style={{ marginTop: 8 }}>
              <dt>Target</dt>
              <dd>{STANDARD_PROPOSAL.targetWeth} WETH (raw {STANDARD_PROPOSAL.targetRaw})</dd>
              <dt>Trigger</dt>
              <dd>{STANDARD_PROPOSAL.trigger}</dd>
              <dt>Config</dt>
              <dd>
                {STANDARD_PROPOSAL.configId === null
                  ? "None approved yet — select a Config in Operator setup"
                  : `Config #${STANDARD_PROPOSAL.configId}`}
                {selectedConfig !== null ? ` (selected: Config #${selectedConfig})` : ""}
              </dd>
              <dt>Note</dt>
              <dd>{STANDARD_PROPOSAL.note}</dd>
            </dl>
          </label>

          {TEST_PROFILES.map((p) => (
            <label
              key={p.label}
              style={{ display: "block", border: "1px solid var(--border)", borderRadius: 10, padding: 12, marginBottom: 10 }}
            >
              <input
                type="radio"
                name="policy"
                checked={policy === "test"}
                onChange={() => setPolicy("test")}
              />{" "}
              <strong>{p.label}</strong>
              <span className="badge badge-muted" style={{ marginLeft: 8 }}>
                Test only
              </span>
              <dl className="kv" style={{ marginTop: 8 }}>
                <dt>Target</dt>
                <dd>{p.targetWeth} WETH (raw {p.targetRaw})</dd>
                <dt>Trigger</dt>
                <dd>{p.trigger}</dd>
                <dt>Config</dt>
                <dd>Config #{p.configId}</dd>
                <dt>Note</dt>
                <dd>{p.note}</dd>
              </dl>
            </label>
          ))}

          <div className="notice notice-danger">
            <strong>Blocked: Config #{BLOCKED_CONFIG.configId}.</strong> {BLOCKED_CONFIG.reason}
          </div>

          <h3>Migration destination</h3>
          {(Object.keys(DESTINATIONS) as Destination[]).map((key) => (
            <label key={key} style={{ display: "block", marginBottom: 8 }}>
              <input
                type="radio"
                name="destination"
                checked={draft.destination === key}
                onChange={() => update({ destination: key })}
              />{" "}
              <strong>{DESTINATIONS[key].label}</strong> — {DESTINATIONS[key].description}
            </label>
          ))}

          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button className="btn" onClick={() => setStep(0)}>
              Back
            </button>
            <button className="btn btn-primary" onClick={() => setStep(2)}>
              Continue to allocations
            </button>
          </div>
        </div>
      )}

      {/* Step 3 — Allocations */}
      {step === 2 && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Step 3 — Allocations</h2>
          <div className="grid grid-2">
            <div>
              <label className="field" htmlFor="create-supply">
                Total supply
              </label>
              <input id="create-supply" className="input" value={draft.supply} readOnly />
              <p className="field-hint">Fixed default for DEMO launches.</p>
            </div>
            <div>
              <label className="field" htmlFor="create-decimals">
                Decimals
              </label>
              <input id="create-decimals" className="input" value="18" readOnly />
              <p className="field-hint">Fixed default for DEMO launches.</p>
            </div>
          </div>
          <div className="table-wrap" style={{ marginTop: 12 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Allocation</th>
                  <th className="num">Share</th>
                  <th>Recipient</th>
                </tr>
              </thead>
              <tbody>
                {ALLOCATIONS.map((a) => (
                  <tr key={a.label}>
                    <td>{a.label}</td>
                    <td className="num">{a.pct}%</td>
                    <td>{a.recipient}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small muted">
            Allocations are fixed for DEMO launches. The team share is locked and vests after
            graduation.
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button className="btn" onClick={() => setStep(1)}>
              Back
            </button>
            <button className="btn btn-primary" onClick={() => setStep(3)}>
              Continue to first buy
            </button>
          </div>
        </div>
      )}

      {/* Step 4 — Optional first buy */}
      {step === 3 && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Step 4 — Optional first buy (DEMO)</h2>
          <p className="muted">
            You can simulate buying your own token right after creation. This is optional and
            is only a DEMO estimate — no WETH is spent and nothing is broadcast.
          </p>
          <label className="field" htmlFor="create-first-buy">
            First buy amount (WETH)
          </label>
          <input
            id="create-first-buy"
            className="input"
            inputMode="decimal"
            value={draft.firstBuy}
            onChange={(e) => update({ firstBuy: e.target.value })}
            placeholder="Leave empty to skip"
          />
          {!firstBuyValid && (
            <p className="field-error">Enter an amount greater than 0, or leave it empty to skip.</p>
          )}
          {Number.isFinite(firstBuyNum) && firstBuyNum > 0 && (
            <dl className="kv" style={{ marginTop: 12 }}>
              <dt>Amount</dt>
              <dd>{firstBuyNum.toFixed(4)} WETH</dd>
              <dt>Estimated fee (1% demo)</dt>
              <dd>{firstBuyFee.toFixed(4)} WETH</dd>
              <dt>Estimated gas</dt>
              <dd>Gas is not charged in DEMO. In live mode the wallet would show the real gas estimate before signing.</dd>
            </dl>
          )}
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <button className="btn" onClick={() => setStep(2)}>
              Back
            </button>
            <button className="btn btn-primary" disabled={!firstBuyValid} onClick={() => setStep(4)}>
              {draft.firstBuy.trim() === "" ? "Skip & continue to review" : "Continue to review"}
            </button>
          </div>
        </div>
      )}

      {/* Step 5 — Review */}
      {step === 4 && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Step 5 — Review (DEMO)</h2>
          <p className="muted">
            Check everything below. This is a simulation: creating the token stores a DEMO
            result in this browser only.
          </p>
          <dl className="kv">
            <dt>Name</dt>
            <dd>
              {draft.name || "—"} <button className="btn btn-sm" onClick={() => setStep(0)}>Edit</button>
            </dd>
            <dt>Symbol</dt>
            <dd>{draft.symbol || "—"}</dd>
            <dt>Description</dt>
            <dd>{draft.description || "—"}</dd>
            <dt>Website</dt>
            <dd>{draft.website || "—"}</dd>
            <dt>X</dt>
            <dd>{draft.x || "—"}</dd>
            <dt>Telegram</dt>
            <dd>{draft.telegram || "—"}</dd>
            <dt>Image</dt>
            <dd>
              {draft.imageName ?? "No image"}{" "}
              {draft.imageStoredPath && <span className="mono small">({draft.imageStoredPath})</span>}{" "}
              <button className="btn btn-sm" onClick={() => setStep(0)}>Edit</button>
            </dd>
            <dt>Policy</dt>
            <dd>
              {selectedPolicy.label} — target {selectedPolicy.targetWeth} WETH, Config #
              {selectedPolicy.configId}{" "}
              <button className="btn btn-sm" onClick={() => setStep(1)}>Edit</button>
            </dd>
            <dt>Destination</dt>
            <dd>{DESTINATIONS[draft.destination].label}</dd>
            <dt>Supply / decimals</dt>
            <dd>
              {draft.supply} / 18 <button className="btn btn-sm" onClick={() => setStep(2)}>Edit</button>
            </dd>
            <dt>Allocations</dt>
            <dd>Curve sale 60% · Migration 25% · Team (locked) 10% · Creator 5%</dd>
            <dt>First buy</dt>
            <dd>
              {draft.firstBuy.trim() === ""
                ? "Skipped"
                : `${firstBuyNum.toFixed(4)} WETH (fee est. ${firstBuyFee.toFixed(4)} WETH)`}{" "}
              <button className="btn btn-sm" onClick={() => setStep(3)}>Edit</button>
            </dd>
            <dt>Chain</dt>
            <dd>GIWA Sepolia ({CHAIN_ID})</dd>
            <dt>Costs (DEMO)</dt>
            <dd>No real fees or gas are charged. This is a simulation only.</dd>
          </dl>
          <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
            <button className="btn" onClick={() => setStep(3)}>
              Back
            </button>
            <button className="btn btn-primary" disabled={creating} onClick={createToken}>
              {creating ? "Creating (DEMO)…" : "Create token (DEMO)"}
            </button>
            <button className="btn" onClick={discardDraft}>
              Discard draft
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
