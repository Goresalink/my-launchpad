// Server component: pre-renders the DEMO fixture params for the GitHub Pages
// static export. The interactive UI lives in ./client.tsx.
import { CHAIN_ID } from "@/lib/fixtures";
import CreateResultPage from "./client";

export function generateStaticParams() {
  return [{ chainId: String(CHAIN_ID), hash: "0xdemo" + "0".repeat(60) }];
}

export default async function Page({
  params,
}: {
  params: Promise<{ chainId: string; hash: string }>;
}) {
  const p = await params;
  return <CreateResultPage chainId={p.chainId} hash={p.hash} />;
}
