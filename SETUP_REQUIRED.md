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

## 3. Testnet configuration — SETUP_REQUIRED

- What the demo has: chain 91342 (GIWA Sepolia), registry
  `0x6d043014972b87406C4757a5f2d655A24e0b0aF9`, and Config #6
  (hash `0x6048908774397e0691bb0e19f72dabb790eb0d892d6081d3622b39e7f738e667`)
  shown as **BLOCKED for new launches** even if enabled — this is DEMO
  copy only; nothing is registered on-chain.
- What is missing: a live testnet deployment (registry + factory +
  Config registration), a wallet connection (WalletConnect/Reown), and
  on-chain reads/writes.
- Owner action: confirm the testnet deployment details and the Config to
  register for new launches; provide wallet-connect project credentials
  via the secure vault. New-launch recommendation stays **6.5 WETH**
  (`migrationQuoteThresholdRaw` "6500000000000000000").

## 4. Faucet link — SETUP_REQUIRED

- What the demo has: the Get started page says "Faucet: setup required
  in DEMO" and gives no link, because no faucet URL was provided.
- Owner action: provide the official GIWA Sepolia faucet URL so the Get
  started page can link it.

## 5. Public preview URL — SETUP_REQUIRED

- What the demo has: the dev server binds `127.0.0.1:3000` — reachable
  only on the machine that runs it. **There is no public URL.**
- Owner action: decide how the preview should be exposed (deploy to a
  host, or a tunnel for review). Do not invent a public URL for this
  preview.

## 6. Terms & Privacy approval — SETUP_REQUIRED

- Both pages carry a "DRAFT — not approved" banner. They need the
  owner's (or counsel's) review and approval before Stage 2.

## 7. Support / report channel — SETUP_REQUIRED

- The Help page states the report channel is not configured. The owner
  must choose and configure the support/report contact (email or form)
  before Stage 2.
