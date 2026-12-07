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
  configId: 11,
  status: "ready",
  note: "Reviewed DEMO policy for new launches. Existing tokens keep their own actual targets.",
};

export const TEST_PROFILES: PolicyProposal[] = [
  {
    label: "Test — 0.05 WETH (test only)",
    quoteAsset: "WETH",
    quoteDecimals: 18,
    targetWeth: 0.05,
    targetRaw: "50000000000000000",
    trigger: "Net quote reserve reaches 0.05 WETH.",
    destination: "concentrated",
    configId: 10,
    status: "ready",
    note: "Explicitly labeled test profile. Not the normal default and not proof of commercial readiness.",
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
