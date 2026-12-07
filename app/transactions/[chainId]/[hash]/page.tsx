// Server component: pre-renders the DEMO fixture params for the GitHub Pages
// static export. The interactive UI lives in ./client.tsx.
import { ACTIVITY, CHAIN_ID } from "@/lib/fixtures";
import TransactionPage from "./client";

export function generateStaticParams() {
  return ACTIVITY.map((a) => ({ chainId: String(CHAIN_ID), hash: a.hash }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ chainId: string; hash: string }>;
}) {
  const p = await params;
  return <TransactionPage chainId={p.chainId} hash={p.hash} />;
}
