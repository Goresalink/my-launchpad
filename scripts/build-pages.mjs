/**
 * build-pages.mjs — build the GitHub Pages static export of My Launchpad.
 *
 * Sets PAGES_BUILD=1 (static export + basePath /my-launchpad in
 * next.config.mjs) and NEXT_PUBLIC_STATIC_EXPORT=1 (UI degrades gracefully
 * where there is no server: upload/metadata APIs unavailable on the public
 * preview, drafts stay browser-local).
 *
 * The local dev server is untouched: `npm run start:local` does not set
 * these variables, so /api/* keeps working locally.
 *
 * Route handlers (/api/*) cannot run on static hosting — a static export
 * refuses them (POST handlers cannot be force-static). This script therefore
 * moves app/api out of app/ entirely (to .api-local at the project root;
 * any folder under app/ would still be treated as a route) for the export
 * build, then restores it. It also regenerates a clean server .next
 * afterwards so the local dev server keeps a correct type cache.
 *
 * Run: npm run build:pages
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apiDir = path.join(root, "app", "api");
const apiHold = path.join(root, ".api-local");
const outDir = path.join(root, "out");

function log(msg) {
  console.log(`[build-pages] ${msg}`);
}

function run(cmd, args, env = {}) {
  const res = spawnSync(cmd, args, {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
  return res.status === 0;
}

function moveApiAside() {
  if (!fs.existsSync(apiDir)) return false;
  if (fs.existsSync(apiHold)) {
    fs.rmSync(apiHold, { recursive: true, force: true });
  }
  fs.renameSync(apiDir, apiHold);
  log("Moved app/api to .api-local for the static export (restored after the build).");
  return true;
}

function restoreApi() {
  if (fs.existsSync(apiHold)) {
    if (fs.existsSync(apiDir)) {
      fs.rmSync(apiDir, { recursive: true, force: true });
    }
    fs.renameSync(apiHold, apiDir);
    log("Restored app/api.");
  }
}

process.chdir(root);

const hadApi = moveApiAside();
let ok = false;
try {
  ok = run("npm", ["run", "build"], {
    PAGES_BUILD: "1",
    NEXT_PUBLIC_STATIC_EXPORT: "1",
  });
} finally {
  if (hadApi) restoreApi();
}

if (!ok) {
  console.error("[build-pages] Static export build FAILED.");
  process.exit(1);
}

if (!fs.existsSync(path.join(outDir, "index.html"))) {
  console.error("[build-pages] Build passed but out/index.html is missing.");
  process.exit(1);
}

// Regenerate a clean server .next so the local dev server's type cache
// matches the restored app/api (best effort — the export in out/ is done).
if (!run("npm", ["run", "build"])) {
  console.warn("[build-pages] Warning: server rebuild after the export failed; out/ is still valid. Run `npm run build` once to refresh .next.");
}

log("Static export ready in out/. Public URL: https://goresalink.github.io/my-launchpad/");
