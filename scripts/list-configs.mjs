/**
 * list-configs.mjs — read-only V4 Config listing at one explicit block.
 * Adapted from the verified Ammora example src/quickstart/list-configs.ts
 * (manifest sha256 8892a5f7d4a8f70a2d39828f3d139e1edb274ddd4436d881c3d3b8f15002144f).
 * No writes, no signatures. Writes full detail to docs/live-configs.json.
 *
 *   node scripts/list-configs.mjs [limit]
 */
import { createPublicClient, defineChain, http } from "viem";
import {
  giwaSepoliaAutoRouteDeployment,
  giwaSepoliaAutoRoute,
  resolveAmmoraFinalizedHead,
  getAmmoraV4ConfigAtBlock,
  getAmmoraV4NextConfigId,
  verifyAmmoraV4CoreAtBlock,
} from "@ammora-protocol/sdk";
import fs from "node:fs";

const RPC_URL = "https://sepolia-rpc.giwa.io";
const deployment = giwaSepoliaAutoRouteDeployment;
if (deployment.chain.id !== 91342) throw new Error("GIWA Sepolia required");
if (deployment.contracts.launch.protocolVersion !== 4) throw new Error("V4 required");

const chain = defineChain({
  id: deployment.chain.id,
  name: deployment.chain.name,
  nativeCurrency: deployment.chain.nativeCurrency,
  rpcUrls: { default: { http: [RPC_URL] } },
});
const client = createPublicClient({ chain, transport: http(RPC_URL) });

const actualChainId = await client.getChainId();
if (actualChainId !== 91342) throw new Error(`RPC chain ${actualChainId} != 91342`);
const contracts = deployment.contracts.launch;
const blockNumber = await resolveAmmoraFinalizedHead([client], giwaSepoliaAutoRoute.finality);
console.log(`finalized block: ${blockNumber}`);

await verifyAmmoraV4CoreAtBlock(client, {
  configRegistry: contracts.configRegistry,
  launchFactory: contracts.factory,
  graduationAdapter: contracts.graduationAdapter,
  feePolicy: contracts.feePolicy,
}, blockNumber);
console.log("core verification: OK");

const limit = Number(process.argv[2] ?? "100");
const nextConfigId = await getAmmoraV4NextConfigId(client, contracts.configRegistry, blockNumber);
const registered = nextConfigId > 1n ? nextConfigId - 1n : 0n;
const count = Number(registered > BigInt(limit) ? BigInt(limit) : registered);
console.log(`nextConfigId: ${nextConfigId} (registered: ${registered}, reading: ${count})`);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const configs = [];
for (let i = 0; i < count; i++) {
  if (i > 0) await sleep(1000);
  const entry = await getAmmoraV4ConfigAtBlock(client, contracts.configRegistry, BigInt(i + 1), blockNumber);
  const json = JSON.parse(JSON.stringify(entry, (k, v) => (typeof v === "bigint" ? v.toString() : v)));
  configs.push(json);
  console.log(`#${i + 1} enabled=${entry.enabled} hash=${entry.configHash} quote=${entry.config.quoteToken} quoteThreshold=${entry.config.migrationQuoteThreshold} baseThreshold=${entry.config.migrationBaseThreshold} mode=${entry.config.migrationMode} segments=${entry.segments.length}`);
}

const out = {
  chainId: 91342,
  chainName: "GIWA Sepolia",
  slot: deployment.slot,
  registry: contracts.configRegistry,
  factory: contracts.factory,
  feePolicy: contracts.feePolicy,
  graduationAdapter: contracts.graduationAdapter,
  concentratedFactory: contracts.concentratedFactory,
  compoundingFactory: contracts.compoundingFactory,
  blockNumber: blockNumber.toString(),
  nextConfigId: nextConfigId.toString(),
  generatedAt: new Date().toISOString(),
  configs,
};
fs.writeFileSync(new URL("../docs/live-configs.json", import.meta.url), JSON.stringify(out, null, 2));
console.log(`wrote docs/live-configs.json (${configs.length} configs)`);
