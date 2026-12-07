// Server component: pre-renders the DEMO fixture params for the GitHub Pages
// static export. The interactive UI lives in ./client.tsx.
import { LOCKS } from "@/lib/fixtures";
import LockDetailPage from "./client";

export function generateStaticParams() {
  return LOCKS.map((l) => ({ chainId: String(l.chainId), lock: l.id.split(":")[1] }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ chainId: string; lock: string }>;
}) {
  const p = await params;
  return <LockDetailPage chainId={p.chainId} lock={p.lock} />;
}
