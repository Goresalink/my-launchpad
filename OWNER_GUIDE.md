# My Launchpad — Owner Guide (Stage 1 DEMO)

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

## Public preview — status 8 December 2026

You asked for a public link you can open from your phone. Your operator
tried on 8 December 2026 (~01:05 WIB) and **there is no public link yet**:

- The two no-account tunnel services (Cloudflare quick tunnel and
  localtunnel) both fail from this computer, because its internet access
  goes through a restricted proxy: Cloudflare's tunnel service blocks the
  request, and localtunnel trips over the proxy settings. This is a limit
  of this computer's network, not of the website — the website itself is
  ready to be published (a production build passes cleanly).
- No hosting account is connected yet: not Vercel, not Netlify, not
  Cloudflare. Connecting one is a one-time tap on a login screen on your
  phone — your operator will show you the link when you choose this.

**What you need to do (pick one):**

1. **Connect a hosting account** (recommended) — Vercel, Netlify or
   Cloudflare. Your operator will show you the connect link; once it is
   connected, the operator deploys the preview and gives you a permanent
   public link. Uploads and the full demo keep working there.
2. **Publish a simpler static copy on GitHub Pages** — no new account
   needed, but the image-upload and metadata features will not work in
   that copy (they need a running server), and some pages that need an
   address you type in will be limited. Only if you say yes to this
   trade-off.
3. **Connect Tailscale** — gives you a private link only you (and devices
   on your Tailscale network) can open from your phone. Also a one-time
   login on your phone.

Until one of these is done, the preview stays reachable only at
http://127.0.0.1:3000 on this computer.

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
- **Operator** — the control panel. Tabs at the top: Overview, Launches,
  Config, Capabilities, Data health, Reconciliation, Branding, Reports,
  Deployment, Media & storage. The Deployment tab has a "Dry run (DEMO)"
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

## The scenario switcher

At the top of every page there is a scenario selector: Visitor, Holder,
Creator, Recipient, Operator. It only changes which sample data you see
(for example, Portfolio shows different sample holdings). It never gives
real authority and never connects a wallet.

## The "Connect wallet" button

It always shows a disconnected / demo state. It does not connect a wallet
in this preview, and it never pretends to.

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

## What is still missing (Stage 2)

See `SETUP_REQUIRED.md`: the real TradingView Advanced Charts, a cloud
storage provider for images, the real testnet configuration, and a faucet
link. None of those are needed to review this preview.
