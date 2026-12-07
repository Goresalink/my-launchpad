/**
 * start-local.mjs — one command to bring up the whole local stack.
 * - Installs missing locked dependencies once (npm ci when node_modules is absent).
 * - Starts the Next.js dev server on a free port (3000 preferred).
 * - Waits for the /api/health readiness endpoint, then prints the preview URL.
 * - Keeps the server alive in the foreground; stop with Ctrl+C.
 * Run: npm run start:local
 */
import { spawn, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const net = require("node:net");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 3000);
const HOST = "127.0.0.1";

function log(msg) {
  console.log(`[start-local] ${msg}`);
}

function portFree(port) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once("error", () => resolve(false));
    srv.once("listening", () => srv.close(() => resolve(true)));
    srv.listen(port, HOST);
  });
}

async function findPort(start) {
  for (let p = start; p < start + 20; p++) {
    // eslint-disable-next-line no-await-in-loop
    if (await portFree(p)) return p;
  }
  throw new Error(`No free port found in ${start}..${start + 19}`);
}

async function waitReady(port, tries = 90) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(`http://${HOST}:${port}/api/health`);
      if (res.ok) return true;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

async function main() {
  process.chdir(root);
  log(`Project directory: ${root}`);

  if (!fs.existsSync(path.join(root, "node_modules", "next", "package.json"))) {
    log("Dependencies missing — installing from the lockfile (npm ci) …");
    execSync("npm ci", { stdio: "inherit" });
  } else {
    log("Dependencies present — skipping install.");
  }

  const port = await findPort(PORT);
  if (port !== PORT) log(`Port ${PORT} is occupied — using free port ${port}.`);
  log(`Starting dev server on http://${HOST}:${port} …`);

  const child = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "dev", "-p", String(port), "-H", HOST],
    { stdio: "inherit", cwd: root }
  );

  const ready = await waitReady(port);
  if (ready) {
    log(`READY — open the preview: http://${HOST}:${port}`);
    log("Mode: DEMO (sample data, no wallet, no real transactions).");
  } else {
    log(`WARNING — server did not answer /api/health within 90s on port ${port}.`);
  }

  const shutdown = () => {
    log("Stopping dev server …");
    child.kill("SIGTERM");
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  child.on("exit", (code) => process.exit(code ?? 0));
}

main().catch((err) => {
  console.error(`[start-local] FAILED: ${err.message}`);
  process.exit(1);
});
