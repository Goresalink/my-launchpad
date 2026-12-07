// Graduation policy for My Launchpad (Stage 1 DEMO).
// Nothing here registers anything on-chain. These are the reviewed rules the
// Create flow and operator screens present in plain language.

import { CHAIN_ID, GRADUATION_TARGET_RAW, GRADUATION_TARGET_WETH } from "./fixtures";

export const REGISTRY_ADDRESS = "0x6d043014972b87406C4757a5f2d655A24e0b0aF9";

export const BLOCKED_CONFIG = {
  chainId: CHAIN_ID,
  registry: REGISTRY_ADDRESS,
  configId: 6,
  hash: "0x6048908774397e0691bb0e19f72dabb790eb0d892d6081d3622b39e7f738e667",
  reason:
    "Config #6 cannot graduate: its curve can sell all 1,000,000,000 base tokens but is short 333,333,333.34 base tokens for the graduation pool. Its 0.05 WETH target was reached and migration still reverted (MigrationNotReady). Blocked for new launches even if the registry reports it enabled.",
};

export interface PolicyProposal {
  label: string;
  quoteAsset: string;
  quoteDecimals: number;
  targetWeth: number;
  targetRaw: string;
  trigger: string;
  destination: "concentrated" | "compounding";
  configId: number | null; // null = no matching registered Config yet
  status: "proposed" | "ready" | "blocked";
  note: string;
}

export const STANDARD_PROPOSAL: PolicyProposal = {
  label: "Standard — 6.5 WETH",
  quoteAsset: "WETH",
  quoteDecimals: 18,
  targetWeth: GRADUATION_TARGET_WETH,
  targetRaw: GRADUATION_TARGET_RAW,
  trigger:
    "Net quote reserve on the curve reaches 6.5 WETH (migrationQuoteThreshold). This is not market cap or trading volume.",
  destination: "concentrated",
  configId: null,
  status: "proposed",
  note: "CORRECTED in Stage 2: no Config is approved yet. Stage 1 wrongly named Config #11 as the ready standard — live Config #11 is a 0.0005 WETH test Config. Verified live candidates (#21, #83, #169 Concentrated; #170 Compounding) reconcile to exactly 6.5 WETH; the owner must review and select one in Operator setup before any live launch. See docs/graduation-policy-coverage.json.",
};

// Live-verified 6.5 WETH Config candidates (GIWA Sepolia registry
// 0x6d043014972b87406C4757a5f2d655A24e0b0aF9, finalized block 43324417,
// 2026-12-08). Every candidate below was reconciled with exact rational
// arithmetic (curve sells exactly its sale allocation and collects exactly
// 6.5 WETH; destination needs match the Config thresholds within 2 raw units
// of integer rounding dust). Selection is the owner's decision — none is
// approved until he picks it in Operator setup.
export interface LiveConfigCandidate {
  configId: number;
  configHash: string;
  mode: 0 | 1;
  destination: "concentrated" | "compounding";
  saleTokens: string;
  totalSupplyRaw: string;
  owner: string;
  partner: string;
  cliffFeeBps: number;
  creatorShareOfNonProtocolBps: number;
  createdBlock: number;
  status: "fully-reconciled" | "curve-reconciled-compounding-destination-unvalidated" | "not-qualified";
  recommendation: string;
}

export const LIVE_CANDIDATES: LiveConfigCandidate[] = [
  {
    configId: 83,
    configHash: "0x6fe5030c40d2c86c5993efc11bbdb4a0139cb0084810f2ab94c646c8fbe90281",
    mode: 0,
    destination: "concentrated",
    saleTokens: "1,000,000,000",
    totalSupplyRaw: "1090909090909090910",
    owner: "0x35Bf68b558C25f2e8df34e7E9A0AE2b44716C52C",
    partner: "0x35Bf68b558C25f2e8df34e7E9A0AE2b44716C52C",
    cliffFeeBps: 125,
    creatorShareOfNonProtocolBps: 8000,
    createdBlock: 42077876,
    status: "fully-reconciled",
    recommendation: "Best candidate — 1,000,000,000 sale tokens plus an exact 90,909,090.909091 migration reserve; range 1.0x to 6.5x start price, post-migration up to 13x.",
  },
  {
    configId: 21,
    configHash: "0x402c2cdd223ecd8297374eb066368d395478615dd5323ac88ad14b8dcb5e7371",
    mode: 0,
    destination: "concentrated",
    saleTokens: "750,000,000",
    totalSupplyRaw: "750867386276035301",
    owner: "0x13cD27a6E337097dB858C9C4FA472FbAd2F2c637",
    partner: "0xF8eD5c7a8e70BB148cFcC7422222473Df2F44764",
    cliffFeeBps: 100,
    creatorShareOfNonProtocolBps: 7000,
    createdBlock: 39749160,
    status: "fully-reconciled",
    recommendation: "Also reconciled — smaller sale (750,000,000 tokens); owner is the KILN operator (same address as blocked Config #6 owner).",
  },
  {
    configId: 169,
    configHash: "0x8d46332c97d46202fd8eaae81ff25aec5680186e07829279ee5b25da017a2e92",
    mode: 0,
    destination: "concentrated",
    saleTokens: "800,000,000",
    totalSupplyRaw: "953846153846153847",
    owner: "0xEbAB8ec437Faac6c2A9a60557647F6A6e00BF521",
    partner: "0xEbAB8ec437Faac6c2A9a60557647F6A6e00BF521",
    cliffFeeBps: 100,
    creatorShareOfNonProtocolBps: 5000,
    createdBlock: 43291470,
    status: "fully-reconciled",
    recommendation: "Reconciled — 800,000,000 sale tokens; lowest creator fee share (5000 bps) of the three Concentrated candidates; created very recently.",
  },
  {
    configId: 170,
    configHash: "0xf360ec60a9a90362419dd587c6bcb890363be4b248ec27c061e4fe902ce00161",
    mode: 1,
    destination: "compounding",
    saleTokens: "800,000,000",
    totalSupplyRaw: "953846153846153847",
    owner: "0xEbAB8ec437Faac6c2A9a60557647F6A6e00BF521",
    partner: "0xEbAB8ec437Faac6c2A9a60557647F6A6e00BF521",
    cliffFeeBps: 100,
    creatorShareOfNonProtocolBps: 5000,
    createdBlock: 43294895,
    status: "curve-reconciled-compounding-destination-unvalidated",
    recommendation: "Alternative — curve side reconciles exactly; same owner/fees as #169 but Compounding destination. Destination-base validation is an open item, not a failure.",
  },
  {
    configId: 171,
    configHash: "0x141c2937aa4fe331395d873bd82979abeff7cf4ec0b533a48b8c73d132fd868c",
    mode: 1,
    destination: "compounding",
    saleTokens: "800,000,000 (capacity) vs 844,430.769 (allocation)",
    totalSupplyRaw: "1000000000000000000",
    owner: "0x1D445e71…",
    partner: "0x13cD27a6E337097dB858C9C4FA472FbAd2F2c637",
    cliffFeeBps: 125,
    creatorShareOfNonProtocolBps: 3000,
    createdBlock: 43311829,
    status: "not-qualified",
    recommendation: "NOT qualified — curve capacity (800,000 tokens) is below its sale allocation (844,430.769); 44,430.769 tokens could never sell. Do not select.",
  },
];

export const TEST_PROFILES: PolicyProposal[] = [
  {
    label: "Test — 0.0005 WETH (Config #10, test only)",
    quoteAsset: "WETH",
    quoteDecimals: 18,
    targetWeth: 0.0005,
    targetRaw: "500000000000000",
    trigger: "Net quote reserve reaches 0.0005 WETH.",
    destination: "concentrated",
    configId: 10,
    status: "ready",
    note: "Live Config #10, verified 2026-12-08 (block 43324417): 0.0005 WETH threshold, Concentrated, totalSupply 2e15. Explicitly labeled test profile — not the 6.5 WETH standard.",
  },
  {
    label: "Test — 0.0005 WETH (Config #11, test only)",
    quoteAsset: "WETH",
    quoteDecimals: 18,
    targetWeth: 0.0005,
    targetRaw: "500000000000000",
    trigger: "Net quote reserve reaches 0.0005 WETH.",
    destination: "compounding",
    configId: 11,
    status: "ready",
    note: "Live Config #11, verified 2026-12-08 (block 43324417): 0.0005 WETH threshold, Compounding, totalSupply 2e15. This is NOT the 6.5 WETH standard — Stage 1 mislabeled it; corrected in Stage 2.",
  },
];

export function isBlockedConfig(chainId: number, registry: string, configId: number, hash: string): boolean {
  return (
    chainId === BLOCKED_CONFIG.chainId &&
    registry.toLowerCase() === BLOCKED_CONFIG.registry.toLowerCase() &&
    configId === BLOCKED_CONFIG.configId &&
    hash.toLowerCase() === BLOCKED_CONFIG.hash.toLowerCase()
  );
}

export const DESTINATIONS = {
  concentrated: {
    value: 0,
    label: "Concentrated (0)",
    description:
      "Creates the supported concentrated-liquidity destination pool and associated positions after graduation.",
  },
  compounding: {
    value: 1,
    label: "Compounding (1)",
    description:
      "Uses the supported compounding pool and its LP ownership / position flow after graduation.",
  },
} as const;

export function statusLabel(status: number): { text: string; badge: string } {
  switch (status) {
    case 2:
      return { text: "Ready to migrate", badge: "badge-ready" };
    case 3:
      return { text: "Migrated", badge: "badge-graduated" };
    case 1:
      return { text: "Filling", badge: "badge-curve" };
    default:
      return { text: "Active", badge: "badge-curve" };
  }
}

export function phaseLabel(phase: string): { text: string; badge: string } {
  switch (phase) {
    case "graduated":
      return { text: "Graduated", badge: "badge-graduated" };
    case "ready":
      return { text: "Ready to migrate", badge: "badge-ready" };
    case "near":
      return { text: "Near graduation", badge: "badge-near" };
    default:
      return { text: "On curve", badge: "badge-curve" };
  }
}
