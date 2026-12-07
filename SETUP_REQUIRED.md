# SETUP_REQUIRED — what Stage 1 DEMO does not have

Stage 1 is a local DEMO preview. Nothing below is connected. Each item is
an owner/operator action for Stage 2.

## 1. TradingView Advanced Charts — SETUP_REQUIRED

- What the demo has: TradingView **Lightweight Charts** (package
  `lightweight-charts` 5.3.0), rendered through the adapter in
  `lib/charts.ts` / `components/ChartPanel.tsx`, with deterministic fixture
  candles. The chart panel is labeled as a preview.
- What is missing: TradingView **Advanced Charts** (the full charting
  library) requires a TradingView charting-library license/access and a
  datafeed implementation. Do not present the current chart as Advanced
  Charts.
- Owner action: provide Advanced Charts access (license + library files or
  hosted access) and a live market datafeed. Then swap the ChartPanel
  adapter to the Advanced Charts widget, keeping `lib/charts.ts` as the
  data-adapter boundary.

## 2. Storage provider — SETUP_REQUIRED

- What the demo has: local file storage only. Uploads land in
  `public/uploads/`; token metadata JSON in `data/metadata/`. The Operator
  page (Media & storage tab) shows Local = Ready and Cloudinary /
  Supabase / Pinata = "No credentials configured".
- What is missing: a cloud storage provider for production (images +
  metadata must survive outside this machine and be served publicly).
- Owner action: choose one provider (Cloudinary, Supabase Storage, or
  Pinata/IPFS), create the account/bucket, and provide its credentials
  through the secure vault — never in chat, env files committed to the
  repo, or `NEXT_PUBLIC` variables. Then wire `/api/upload` and
  `/api/metadata` to that provider.

## 3. Testnet configuration — LIVE READS DONE (Stage 2); Config selection pending

- What is now live (Stage 2, 8 Dec 2026): the real Ammora SDK
  (`@ammora-protocol/sdk` 0.3.9, viem 2.58.10) is installed and wired into
  the app behind a clearly labeled **TESTNET** mode (top bar). The app reads
  GIWA Sepolia (chain 91342, RPC https://sepolia-rpc.giwa.io) client-side,
  so the GitHub Pages static preview keeps working. Verified live:
  deployment core contracts, 171 Configs at finalized block 43324417,
  nextConfigId 172, WETH `0x4200…0006` (Wrapped Ether, 18 decimals),
  Config #6 hash matches the brief and is **enabled: false** (blocked for
  new launches), and the affected KILN curve
  `0x5DBf2731BF5F62Db48fF01f71c1cec87A6D49384` (status ReadyToMigrate,
  baseReserve 2, quoteReserve 0.05 WETH, no canonical pool). Sources are
  pinned in `docs/source-lock.json`; the reconciliation is in
  `docs/graduation-policy-coverage.json`.
- **Correction:** Stage 1 wrongly named Config #11 as the ready 6.5 WETH
  standard. Live Config #11 is a **0.0005 WETH test Config** (Compounding).
  The standard proposal now has **no approved Config**. Five live
  candidates reconcile to exactly 6.5 WETH: **#83 (best), #21, #169**
  (Concentrated, fully reconciled), **#170** (Compounding, curve
  reconciled, destination-base validation still open), **#171 — not
  qualified** (curve capacity below its sale allocation).
- What is missing: the owner's **Config selection** (in Operator → Setup
  tab), a live create transaction (needs a separate explicit approval),
  and — only if none of the five Configs fits — a new Config registration
  on-chain (also a separate approval; nothing registered yet).
- Wallet: injected wallets (MetaMask, BitKeep, …) connect in TESTNET mode
  and can switch to GIWA Sepolia. WalletConnect (QR) still needs a Reown
  project ID.
- Owner action: review the five candidates in Operator setup and select
  one; provide wallet-connect project credentials via the secure vault if
  WalletConnect is wanted. New-launch recommendation stays **6.5 WETH**
  (`migrationQuoteThresholdRaw` "6500000000000000000").

## 4. Faucet link — SETUP_REQUIRED

- What the demo has: the Get started page says "Faucet: setup required
  in DEMO" and gives no link, because no faucet URL was provided.
- Owner action: provide the official GIWA Sepolia faucet URL so the Get
  started page can link it.

## 5. Public preview URL — LIVE (Stage 1, 8 Dec 2026)

- The public preview is live at **https://goresalink.github.io/my-launchpad/**
  (GitHub Pages, static export). Stage 2 added a TESTNET mode to it (live
  read-only SDK reads work there; see section 3). The local dev server
  (http://127.0.0.1:3000) keeps the full upload/metadata APIs.

## 6. Terms & Privacy approval — SETUP_REQUIRED

- Both pages carry a "DRAFT — not approved" banner. They need the
  owner's (or counsel's) review and approval before Stage 2.

## 7. Support / report channel — SETUP_REQUIRED

- The Help page states the report channel is not configured. The owner
  must choose and configure the support/report contact (email or form)
  before Stage 2.
