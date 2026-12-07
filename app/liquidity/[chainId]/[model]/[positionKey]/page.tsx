// Server component: pre-renders the DEMO fixture params for the GitHub Pages
// static export. The interactive UI lives in ./client.tsx.
import { POSITIONS } from "@/lib/fixtures";
import PositionPage from "./client";

export function generateStaticParams() {
  return POSITIONS.map((p) => ({ chainId: String(p.chainId), model: p.model, positionKey: p.key }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ chainId: string; model: string; positionKey: string }>;
}) {
  const p = await params;
  return <PositionPage chainId={p.chainId} model={p.model} positionKey={p.positionKey} />;
}
