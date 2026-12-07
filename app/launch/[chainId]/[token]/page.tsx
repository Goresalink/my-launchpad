// Server component: pre-renders the DEMO fixture params for the GitHub Pages
// static export. The interactive UI lives in ./client.tsx.
import { TOKENS } from "@/lib/fixtures";
import TokenDetailClient from "./client";

export function generateStaticParams() {
  return TOKENS.map((t) => ({ chainId: String(t.chainId), token: t.address }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ chainId: string; token: string }>;
}) {
  const p = await params;
  return <TokenDetailClient chainId={p.chainId} token={p.token} />;
}
