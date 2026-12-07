// Live TESTNET reads (Stage 2) — real Ammora SDK + GIWA Sepolia RPC.
// Client-side only, so the GitHub Pages static export keeps working.
// Every read returns { ok, data, asOfBlock, error } and NEVER silently falls
// back to DEMO fixtures: if live data is unavailable, the UI shows the honest
// stale/unavailable state with the reason. No writes live here.

import { createPublicClient, defineChain, http, parseAbi, type Address, type PublicClient } from "viem";
import {
  AmmoraV4LaunchCurveClient,
  getAmmoraV4ConfigAtBlock,
  getAmmoraV4NextConfigId,
  giwaSepoliaAutoRoute,
  giwaSepoliaAutoRouteDeployment,
  resolveAmmoraFinalizedHead,
  verifyAmmoraV4CoreAtBlock,
} from "@ammora-protocol/sdk";

export const GIWA_SEPOLIA_CHAIN_ID = 91342;
export const GIWA_SEPOLIA_RPC = "https://sepolia-rpc.giwa.io";
export const GIWA_SEPOLIA_EXPLORER = "https://sepolia-explorer.giwa.io";
export const REGISTRY_ADDRESS = "0x6d043014972b87406C4757a5f2d655A24e0b0aF9" as Address;
export const WETH_ADDRESS = "0x4200000000000000000000000000000000000006" as Address;
export const KILN_CURVE_ADDRESS = "0x5DBf2731BF5F62Db48fF01f71c1cec87A6D49384" as Address;

export const giwaSepoliaChain = defineChain({
  id: GIWA_SEPOLIA_CHAIN_ID,
  name: "GIWA Sepolia",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: { default: { http: [GIWA_SEPOLIA_RPC] } },
  blockExplorers: { default: { name: "GIWA Sepolia Explorer", url: GIWA_SEPOLIA_EXPLORER } },
});

let cachedClient: PublicClient | null = null;

export function getPublicClient(): PublicClient {
  if (!cachedClient) {
    cachedClient = createPublicClient({ chain: giwaSepoliaChain, transport: http(GIWA_SEPOLIA_RPC) });
  }
  return cachedClient;
}

// ---------------------------------------------------------------- mode ----

export type AppMode = "demo" | "testnet";

const MODE_KEY = "ml-mode";
const SELECTED_CONFIG_KEY = "ml-selected-config";

export function getAppMode(): AppMode {
  if (typeof window === "undefined") return "demo";
  try {
    return window.localStorage.getItem(MODE_KEY) === "testnet" ? "testnet" : "demo";
  } catch {
    return "demo";
  }
}

export function setAppMode(mode: AppMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MODE_KEY, mode);
  } catch {
    // Storage unavailable — mode change applies to this tab only.
  }
  window.dispatchEvent(new Event("ml-mode"));
}

export function getSelectedConfigId(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SELECTED_CONFIG_KEY);
    const n = raw === null ? NaN : Number(raw);
    return Number.isInteger(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

export function setSelectedConfigId(configId: number | null): void {
  if (typeof window === "undefined") return;
  try {
    if (configId === null) window.localStorage.removeItem(SELECTED_CONFIG_KEY);
    else window.localStorage.setItem(SELECTED_CONFIG_KEY, String(configId));
  } catch {
    // Storage unavailable — selection applies to this tab only.
  }
  window.dispatchEvent(new Event("ml-selected-config"));
}

// ------------------------------------------------------------- live reads ----

export type LiveResult<T> = {
  ok: boolean;
  data: T | null;
  asOfBlock: bigint | null;
  error: string | null;
  fetchedAt: string;
};

function fail<T>(error: unknown): LiveResult<T> {
  return {
    ok: false,
    data: null,
    asOfBlock: null,
    error: error instanceof Error ? error.message : String(error),
    fetchedAt: new Date().toISOString(),
  };
}

export interface DeploymentLive {
  chainId: number;
  finalizedBlock: bigint;
  nextConfigId: bigint;
  coreVerified: boolean;
  registry: Address;
  factory: Address;
  feePolicy: Address;
  graduationAdapter: Address;
  quoteToken: { address: Address; name: string; symbol: string; decimals: number };
}

const ERC20_META_ABI = parseAbi([
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
]);

export async function fetchLiveDeployment(): Promise<LiveResult<DeploymentLive>> {
  try {
    const client = getPublicClient();
    const deployment = giwaSepoliaAutoRouteDeployment;
    const block = await resolveAmmoraFinalizedHead([client], giwaSepoliaAutoRoute.finality);
    const core = await verifyAmmoraV4CoreAtBlock(
      client,
      {
        launchFactory: deployment.contracts.launch.factory,
        feePolicy: deployment.contracts.launch.feePolicy,
        configRegistry: REGISTRY_ADDRESS,
        graduationAdapter: deployment.contracts.launch.graduationAdapter,
      },
      block,
    );
    const nextConfigId = await getAmmoraV4NextConfigId(client, REGISTRY_ADDRESS, block);
    const [name, symbol, decimals] = await Promise.all([
      client.readContract({ address: WETH_ADDRESS, abi: ERC20_META_ABI, functionName: "name" }),
      client.readContract({ address: WETH_ADDRESS, abi: ERC20_META_ABI, functionName: "symbol" }),
      client.readContract({ address: WETH_ADDRESS, abi: ERC20_META_ABI, functionName: "decimals" }),
    ]);
    const chainId = await client.getChainId();
    return {
      ok: true,
      data: {
        chainId,
        finalizedBlock: block,
        nextConfigId,
        coreVerified: core.asOfBlock === block,
        registry: REGISTRY_ADDRESS,
        factory: deployment.contracts.launch.factory,
        feePolicy: deployment.contracts.launch.feePolicy,
        graduationAdapter: deployment.contracts.launch.graduationAdapter,
        quoteToken: { address: WETH_ADDRESS, name, symbol, decimals },
      },
      asOfBlock: block,
      error: null,
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    return fail<DeploymentLive>(error);
  }
}

export interface LiveConfigSummary {
  configId: number;
  configHash: string;
  enabled: boolean;
  quoteToken: Address;
  migrationQuoteThresholdRaw: string;
  migrationBaseThresholdRaw: string;
  totalSupplyRaw: string;
  migrationMode: number;
  owner: string;
  partnerRecipient: string;
  asOfBlock: bigint;
}

export async function fetchLiveConfig(configId: number): Promise<LiveResult<LiveConfigSummary>> {
  try {
    const client = getPublicClient();
    const block = await resolveAmmoraFinalizedHead([client], giwaSepoliaAutoRoute.finality);
    const snap = await getAmmoraV4ConfigAtBlock(client, REGISTRY_ADDRESS, BigInt(configId), block);
    const config = snap.config as unknown as Record<string, unknown>;
    const str = (v: unknown) => (typeof v === "bigint" ? v.toString() : String(v ?? ""));
    return {
      ok: true,
      data: {
        configId,
        configHash: str(snap.configHash),
        enabled: Boolean(snap.enabled),
        quoteToken: String(config.quoteToken ?? "") as Address,
        migrationQuoteThresholdRaw: str(config.migrationQuoteThreshold),
        migrationBaseThresholdRaw: str(config.migrationBaseThreshold),
        totalSupplyRaw: str(config.totalSupply),
        migrationMode: Number(config.migrationMode ?? -1),
        owner: str(config.owner),
        partnerRecipient: str(config.partnerRecipient),
        asOfBlock: block,
      },
      asOfBlock: block,
      error: null,
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    return fail<LiveConfigSummary>(error);
  }
}

export interface LiveCurveState {
  curve: Address;
  configId: number;
  baseToken: Address;
  quoteToken: Address;
  creator: string;
  status: number;
  statusLabel: string;
  baseReserveRaw: string;
  quoteReserveRaw: string;
  migrationQuoteThresholdRaw: string;
  migrationBaseThresholdRaw: string;
  canonicalPool: Address;
  partnerRecipient: string;
  feeVault: string;
  asOfBlock: bigint;
}

const STATUS_LABELS: Record<number, string> = {
  0: "Active",
  1: "Filling",
  2: "Ready to migrate",
  3: "Migrated",
};

export async function fetchLiveCurveState(curveAddress: string): Promise<LiveResult<LiveCurveState>> {
  try {
    const client = getPublicClient();
    const deployment = giwaSepoliaAutoRouteDeployment;
    const block = await resolveAmmoraFinalizedHead([client], giwaSepoliaAutoRoute.finality);
    const curve = new AmmoraV4LaunchCurveClient(client, curveAddress as Address, {
      launchFactory: deployment.contracts.launch.factory,
      feePolicy: deployment.contracts.launch.feePolicy,
    });
    const s = await curve.getStateAtBlock(block);
    const str = (v: unknown) => (typeof v === "bigint" ? v.toString() : String(v ?? ""));
    return {
      ok: true,
      data: {
        curve: curveAddress as Address,
        configId: Number(s.configId),
        baseToken: s.baseToken,
        quoteToken: s.quoteToken,
        creator: str(s.creator),
        status: Number(s.status),
        statusLabel: STATUS_LABELS[Number(s.status)] ?? `Status ${Number(s.status)}`,
        baseReserveRaw: str(s.baseReserve),
        quoteReserveRaw: str(s.quoteReserve),
        migrationQuoteThresholdRaw: str(s.migrationQuoteThreshold),
        migrationBaseThresholdRaw: str(s.migrationBaseThreshold),
        canonicalPool: s.canonicalPool,
        partnerRecipient: str(s.partnerRecipient),
        feeVault: str(s.feeVault),
        asOfBlock: block,
      },
      asOfBlock: block,
      error: null,
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    return fail<LiveCurveState>(error);
  }
}

export interface AddressBalances {
  address: Address;
  ethRaw: string;
  wethRaw: string;
}

const ERC20_BALANCE_ABI = parseAbi(["function balanceOf(address) view returns (uint256)"]);

export async function fetchAddressBalances(address: string): Promise<LiveResult<AddressBalances>> {
  try {
    const client = getPublicClient();
    const block = await resolveAmmoraFinalizedHead([client], giwaSepoliaAutoRoute.finality);
    const [eth, weth] = await Promise.all([
      client.getBalance({ address: address as Address, blockNumber: block }),
      client.readContract({
        address: WETH_ADDRESS,
        abi: ERC20_BALANCE_ABI,
        functionName: "balanceOf",
        args: [address as Address],
        blockNumber: block,
      }),
    ]);
    return {
      ok: true,
      data: { address: address as Address, ethRaw: eth.toString(), wethRaw: weth.toString() },
      asOfBlock: block,
      error: null,
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    return fail<AddressBalances>(error);
  }
}

export function isAddress(value: string): value is Address {
  return /^0x[0-9a-fA-F]{40}$/.test(value.trim());
}
