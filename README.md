# My Launchpad — Stage 1 local DEMO preview

A local DEMO preview of an Ammora-style token launchpad (GIWA Sepolia,
chain 91342, quote token WETH). Sample data only: no wallet, no real
transactions, nothing is broadcast.

## Quick start

```bash
cd ~/workspace/my-launchpad
npm run start:local
```

Open http://127.0.0.1:3000 in a browser. The script installs missing locked
dependencies once, picks a free port if 3000 is taken, starts the dev server,
and waits for `/api/health` before printing READY.

Other commands:

```bash
npm run dev        # plain dev server on port 3000
npm run build      # production build
npm run start      # serve the production build on port 3000
npm run typecheck  # tsc --noEmit
```

## Stack (pinned, see package-lock.json)

- Next.js 16.5.1 (App Router, Turbopack), React 19.3.1, TypeScript 5.9.3
- TradingView Lightweight Charts 5.3.0 (labeled chart **preview** — this is
  NOT TradingView Advanced Charts; see SETUP_REQUIRED.md)

## Project layout

- `app/` — all 27 routes + API routes (`/api/health`, `/api/upload`,
  `/api/metadata`)
- `components/` — AppShell, token table/grid, ChartPanel, TradePanel
- `lib/` — types, fixtures (12 fictional tokens), formatting, graduation
  policy, charts adapter, localStorage store
- `public/uploads/` — demo image uploads (survives restart)
- `data/metadata/` — demo token JSON (survives restart)
- `docs/delivery-state.json` — delivery status
- `OWNER_GUIDE.md` — plain-language owner guide
- `SETUP_REQUIRED.md` — everything Stage 2 still needs

## Graduation policy (DEMO copy)

- New-launch recommendation: **6.5 WETH** net quote-reserve target
  (`migrationQuoteThresholdRaw` "6500000000000000000", 18 decimals).
- Config #6 on GIWA Sepolia (chain 91342) is **BLOCKED for new launches**,
  even if enabled.
- Tiny test presets exist only as explicitly labeled test profiles, never
  the default.
- ReadyToMigrate (status 2) and Migrated (status 3) render as separate
  states. Destinations: Concentrated = 0, Compounding = 1.

## Notes

- Drafts and settings live in the browser's localStorage
  (`lib/store.ts`: `ml-draft`, `ml-settings`, `ml-watchlist`,
  `ml-created-<hash>`). Uploads and token metadata live on disk and
  survive a server restart (verified 7 Dec 2026).
- No secrets anywhere. No API keys, no `NEXT_PUBLIC` vars, no wallet.
- The brief that defined this build is untouched at
  `~/workspace/user/files/pasted-text.txt`.
