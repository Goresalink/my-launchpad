// Shared types for My Launchpad (Stage 1 DEMO).
// All data here is fictional fixture data. Live mode uses the same shapes.

export type Phase = "curve" | "near" | "ready" | "graduated";
export type MigrationStatus = 0 | 1 | 2 | 3; // 0 active, 1 filling, 2 ReadyToMigrate, 3 Migrated
export type Destination = "concentrated" | "compounding";

export interface Socials {
  website?: string;
  x?: string;
  telegram?: string;
}

export interface Token {
  id: string; // `${chainId}:${address}`
  chainId: number;
  address: string;
  name: string;
  symbol: string;
  description: string;
  color: string; // artwork fallback color
  creator: string;
  creatorAddress: string;
  price: number; // WETH
  marketCap: number; // USD
  fdv: number; // USD
  volume24h: number; // USD
  change24h: number; // percent
  holders: number;
  buyers24h: number;
  ageHours: number;
  phase: Phase;
  migrationStatus: MigrationStatus;
  progress: number; // 0..100 toward graduation trigger
  quoteReserve: number; // WETH on the curve
  quoteTarget: number; // WETH graduation target (this token's ACTUAL policy)
  quoteAsset: string;
  destination: Destination;
  configId: number;
  configHash: string;
  supply: number;
  decimals: number;
  socials: Socials;
  allocations: { label: string; pct: number; recipient: string }[];
  createdAt: string;
}

export interface Trade {
  time: string;
  side: "buy" | "sell";
  amountToken: number;
  amountQuote: number;
  price: number;
  account: string;
  hash: string;
}

export interface Holder {
  address: string;
  balance: number;
  share: number;
}

export interface Lock {
  id: string;
  chainId: number;
  lockAddress: string;
  token: string;
  tokenSymbol: string;
  recipient: string;
  total: number;
  claimed: number;
  claimable: number;
  start: string;
  cliff: string;
  end: string;
  status: "before-cliff" | "active" | "claimable" | "completed";
}

export interface Position {
  key: string;
  chainId: number;
  model: string;
  pool: string;
  token: string;
  tokenSymbol: string;
  principal: number;
  fees: number;
  status: "active" | "closed";
}

export interface RevenueRow {
  source: string;
  launch: string;
  asset: string;
  claimable: number;
  claimed: number;
  role: string;
}

export interface ActivityEntry {
  id: string;
  time: string;
  type: string;
  token: string;
  status: "verified" | "pending" | "reverted" | "rejected" | "unknown";
  hash: string;
  detail: string;
}

export interface EarnProgram {
  module: string;
  chainId: number;
  contract: string;
  name: string;
  status: "open" | "coming-soon" | "unavailable";
  reason?: string;
}

export type Scenario = "visitor" | "holder" | "creator" | "recipient" | "operator";

export interface TokenDraft {
  name: string;
  symbol: string;
  description: string;
  website: string;
  x: string;
  telegram: string;
  supply: string;
  imageDataUrl: string | null;
  imageName: string | null;
  imageStoredPath: string | null;
  destination: Destination;
  firstBuy: string;
  updatedAt: string;
}
