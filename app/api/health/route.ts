import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

// Readiness: the app is up, the local data directory exists, and the mode is DEMO.
export async function GET() {
  const dataDir = path.join(process.cwd(), "data");
  const uploadsDir = path.join(dataDir, "uploads");
  const dataOk = fs.existsSync(dataDir) && fs.existsSync(uploadsDir);
  const body = {
    status: dataOk ? "ok" : "degraded",
    mode: "DEMO",
    chain: { id: 91342, name: "GIWA Sepolia" },
    services: {
      web: "ok",
      localStorage: dataOk ? "ok" : "missing-data-dir",
    },
    time: new Date().toISOString(),
  };
  return NextResponse.json(body, { status: dataOk ? 200 : 500 });
}
