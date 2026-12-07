# My Launchpad — Owner Guide (Stage 1 DEMO + Stage 2 TESTNET reads)

Plain-language guide. No terminal commands here — your operator runs them.

## What this is

A working preview of your launchpad website, running on this computer only.
Everything you see is **sample data**: 12 made-up tokens (Ember, Basalt,
Cinder, Drift, Fable, Glacier, Harbor, Iris, Jasper, Kestrel, Lumen,
Aurora). Nothing here is a real token, no wallet is connected, and no button
in the preview spends real money or creates anything on a blockchain.
Every page carries a **DEMO** label.

## How to open it

The preview address is:

**http://127.0.0.1:3000**

Important: this address only works on the computer that runs the preview.
It is **not** a public website link — opening it from your phone will not
work unless your operator makes it reachable another way. Ask your operator
about that before sharing the link with anyone.

## Public preview — LIVE on GitHub Pages (8 December 2026)

You asked for a public link you can open from your phone — **here it is:**

**https://goresalink.github.io/my-launchpad/**

Open it in your phone's browser. It is the same DEMO preview as the local
one: 12 fictional tokens, sample data only, no wallet, no real transactions.

**Two limits of this public copy (please read):**

- **Image upload does not work here.** On the Create page, uploading a
  picture falls back to a browser-local preview and tells you so — the
  upload and metadata features need a running server, and GitHub Pages is
  static hosting. If you want uploads to work in public, the next step is
  a hosted deployment (Vercel, Netlify or Cloudflare) — ask your operator.
- **It is a DEMO, not a live service.** Nothing here creates a real token,
  takes real money, or connects to a real wallet.

The local preview on this computer (http://127.0.0.1:3000) still works and
still has the full upload/metadata features. Both show the same DEMO data.

## Stage 2 — TESTNET mode: live reads from GIWA Sepolia (8 December 2026)

Next to the scenario selector at the top of every page there is now a
**Mode** switch: **DEMO** or **TESTNET**.

- **DEMO** is what you had before: 12 made-up tokens, sample data only.
- **TESTNET** reads the real Ammora system on the GIWA Sepolia testnet
  (chain 91342) through the real Ammora SDK — live, read-only. It shows
  the live deployment (registry, factory, fee policy), the live Config
  list, any launch curve's live state by address, and any address's ETH +
  WETH balances. If the live read fails, the page says so plainly — it
  never silently shows sample data as if it were live.
- **Nothing in TESTNET mode sends a transaction.** No token is created,
  no Config is registered, and no money moves. A live launch needs two
  more steps that are both still missing: you select a Config in
  Operator → Setup, and you give a separate explicit approval for the
  live create transaction.

### A correction from Stage 1 (please read)

Stage 1 said Config #11 was the ready 6.5 WETH standard. That was
**wrong**. The real Config #11 is a tiny **0.0005 WETH test Config**.
The 6.5 WETH standard now has **no approved Config**. Five real Configs
were checked live and do match 6.5 WETH exactly: **#83 (best), #21,
#169** (fully checked), **#170** (curve checked; its Compounding
destination still needs one more check), and **#171 — not qualified**,
do not pick it. You choose one in Operator → Setup. The full numbers
are in the Setup tab and in `docs/graduation-policy-coverage.json`.

### The "Connect wallet" button (TESTNET mode)

In TESTNET mode the button actually works with an **injected wallet**
(MetaMask, BitKeep, or another wallet browser on your phone). It shows
your address and asks you to switch to GIWA Sepolia if you are on the
wrong network. It never asks for your seed phrase. WalletConnect (QR
code) is not available yet — it needs a Reown project ID, which is an
owner action.

### Operator → Setup tab (new)

A guided setup page: (1) switch to TESTNET, (2) connect your wallet,
(3) the quote asset WETH (already verified live), (4) check any
address's ETH + WETH balance, (5) **choose the launch Config** — the
table shows each candidate's sale size, who receives partner fees, the
creator fee share, and its live on-chain state, (6) who receives fees
and how the token-release (vesting) schedule works — both are fixed by
the Config you pick and cannot be changed after a launch starts. Until
all steps are done, live Create stays disabled and the page tells you
exactly which step is missing.

## What you can click

- **Discover (home page)** — featured tokens at the top, a market summary,
  then the full list. Use the search box, the tabs (All / On curve / Near
  graduation / Graduated), the filter panel, and the sort menu. Switch
  between the table and the grid with the "Table / Grid" buttons.
- **A token's page** — click any token name. You get its price chart (a
  clearly labeled preview chart with time buttons 1m / 5m / 15m / 1h / 4h /
  1D), and tabs for Trades, Holders, About and Releases. The "Buy / Sell"
  panel on the right is a demo only — it never buys or sells anything.
- **Terminal** — three columns: live-ish token list, Near graduation, and
  Graduated. A Pause / Resume button stops the 30-second refresh.
- **Create** — a 5-step wizard: token details, image upload, economics,
  review, done. You can upload a picture (PNG, JPG, WebP or GIF, max 5 MB),
  see a thumbnail, replace or remove it. Your draft is saved in the browser
  automatically — leave and come back and it is still there. The standard
  graduation target is **6.5 WETH**; tiny test settings are only shown as
  clearly labeled test options, never the default. Pressing "Create token
  (DEMO)" only simulates a creation — it stores a result in your browser
  and shows a result page. No real token is created.
- **Watchlist** — star any token (the star button on its row) and it
  appears here.
- **Portfolio** — sample holdings, shown for the scenario you pick at the
  top of the page.
- **Creator** — your launches as a creator (sample: Drift and Harbor), with
  a resumable draft card if you left a Create draft unfinished.
- **Revenue** — sample fee earnings, with a per-row demo claim simulation.
- **Vesting** — locks you can receive or create (demo only).
- **Liquidity** — sample liquidity positions, with demo add / remove /
  claim actions.
- **Earn** — sample reward programs. One program shows a sample staked
  position; the rest honestly say no position in the demo.
- **Activity** — the demo activity journal; you can download it as a JSON
  file.
- **Operator** — the control panel. Tabs at the top: Overview, **Setup** (new,
  Stage 2 — the guided owner setup: mode, wallet, quote asset, balances,
  Config selection, fee recipients and release schedule), Launches, Config,
  Capabilities, Data health, Reconciliation, Branding, Reports, Deployment,
  Media & storage. The Configs tab now shows the live-verified 6.5 WETH
  candidates and re-checks them on-chain in TESTNET mode; the Data health
  tab shows the live chain head and a live curve lookup (the affected KILN
  curve is prefilled). The Deployment tab has a "Dry run (DEMO)"
  button — the demo **cannot** deploy anything. Media & storage shows
  Local storage as Ready; Cloudinary, Supabase and Pinata say "No
  credentials configured" until Stage 2 connects one.
- **Rewards** — no rewards program is configured yet; the page says so
  plainly.
- **Settings** — language is English only and the theme is Light only in
  this preview (both say so on the page). You can change slippage and the
  default trade amount; those settings are saved in your browser. There is
  also a "Reset local data" button that clears the demo watchlist, draft
  and settings.
- **Get started / Help / Terms / Privacy** — plain reading pages. Terms
  and Privacy are marked **DRAFT — not approved**; they need your approval
  before they mean anything.

## The mode switcher (new, Stage 2)

Next to the scenario selector there is a **Mode** selector: DEMO or
TESTNET. DEMO shows the sample data. TESTNET reads the live GIWA Sepolia
testnet through the real Ammora SDK (read-only) and shows a TESTNET label
in the banner and next to the logo. Live reads never silently fall back
to sample data — if a read fails, the page says it failed.

## The scenario switcher

At the top of every page there is a scenario selector: Visitor, Holder,
Creator, Recipient, Operator. It only changes which sample data you see
(for example, Portfolio shows different sample holdings). It never gives
real authority and never connects a wallet.

## The "Connect wallet" button

In DEMO mode it always shows a disconnected / demo state. In TESTNET mode
it connects an injected wallet (MetaMask, BitKeep, …), shows your address,
and asks you to switch to GIWA Sepolia if needed. It never asks for your
seed phrase, and it never sends a transaction by itself.

## What survives a restart

- Uploaded images and saved token details are stored in the project folder
  (`public/uploads/` and `data/metadata/`) and survive the preview being
  stopped and started again — verified on 7 December 2026.
- Drafts, watchlist and settings are stored in your **browser**. They
  survive closing and reopening the browser on the same device, but they do
  not follow you to another browser or phone.

## Known demo quirks (honest list)

- On the Terminal page, Harbor (100% to graduation, status "Ready") appears
  in neither the "Near graduation" nor the "Graduated" column, because it
  sits between the two states. The page explains this in its threshold box.
- On the Vesting page, a lock you create with the "Create a lock (DEMO)"
  form exists only while the page is open — refresh and it is gone. The
  page says so.
- After a demo token creation, the result page links to a token detail page
  that will say "not found", because the created token is not part of the
  sample list. The result page itself is the record of the simulation.

## If the preview is not running

The preview runs from the project folder
`/home/hatch/workspace/my-launchpad`. The command to start it is
`npm run start:local` (run in that folder). If the page does not load,
the preview server may have stopped — ask your operator to start it again
with that command.

## What is still missing (after Stage 2)

See `SETUP_REQUIRED.md`. Still needed from you: pick a launch Config in
Operator → Setup; Advanced Charts access; a cloud storage provider;
a faucet link; Terms & Privacy approval; a support/report channel; and —
only if you want WalletConnect — a Reown project ID. A live create
transaction and any new Config registration each need your separate
explicit approval. None of those are needed to review this preview.
