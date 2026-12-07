// Server component: pre-renders the DEMO fixture params for the GitHub Pages
// static export. The interactive UI lives in ./client.tsx.
import { CHAIN_ID, TOKENS } from "@/lib/fixtures";
import ProfilePage from "./client";

export function generateStaticParams() {
  const seen = new Set<string>();
  return TOKENS.filter((t) => {
    if (seen.has(t.creatorAddress)) return false;
    seen.add(t.creatorAddress);
    return true;
  }).map((t) => ({ chainId: String(t.chainId), address: t.creatorAddress }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ chainId: string; address: string }>;
}) {
  const p = await params;
  return <ProfilePage chainId={p.chainId} address={p.address} />;
}
