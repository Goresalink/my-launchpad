// Server component: pre-renders the DEMO fixture params for the GitHub Pages
// static export. The interactive UI lives in ./client.tsx.
import { EARN_PROGRAMS } from "@/lib/fixtures";
import EarnProgramPage from "./client";

export function generateStaticParams() {
  return EARN_PROGRAMS.map((p) => ({ module: p.module, chainId: String(p.chainId), contract: p.contract }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ module: string; chainId: string; contract: string }>;
}) {
  const p = await params;
  return <EarnProgramPage module={p.module} chainId={p.chainId} contract={p.contract} />;
}
