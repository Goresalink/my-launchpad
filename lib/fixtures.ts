// Deterministic DEMO fixtures for My Launchpad.
// Every value here is fictional sample data, labeled DEMO in the UI.
// Live mode must use real chain reads through the same shapes (see lib/types.ts).

import type {
  ActivityEntry,
  EarnProgram,
  Holder,
  Lock,
  Position,
  RevenueRow,
  Token,
  Trade,
} from "./types";

export const CHAIN_ID = 91342;
export const CHAIN_NAME = "GIWA Sepolia";
export const QUOTE_ASSET = "WETH";
export const GRADUATION_TARGET_WETH = 6.5;
export const GRADUATION_TARGET_RAW = "6500000000000000000";

const A = (n: number) => `0x${n.toString(16).padStart(40, "0")}`;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const TOKENS: Token[] = [
  {
    id: `${CHAIN_ID}:${A(0x1001)}`, chainId: CHAIN_ID, address: A(0x1001),
    name: "Ember", symbol: "EMBR", color: "#ea580c",
    description: "A community ember token for the Foundry crew. Curve launch with daily burns of the team's allocation.",
    creator: "foundry", creatorAddress: A(0x9001),
    price: 0.00000042, marketCap: 42000, fdv: 420000, volume24h: 8200, change24h: 12.4,
    holders: 312, buyers24h: 41, ageHours: 26, phase: "curve", migrationStatus: 0,
    progress: 22, quoteReserve: 1.43, quoteTarget: 6.5, quoteAsset: QUOTE_ASSET,
    destination: "concentrated", configId: 11, configHash: "0x11aa" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { website: "https://example.invalid/ember", x: "@ember_fixture" },
    allocations: [
      { label: "Curve sale", pct: 60, recipient: "Curve" },
      { label: "Migration liquidity", pct: 25, recipient: "Pool" },
      { label: "Team (locked)", pct: 10, recipient: "Team" },
      { label: "Creator", pct: 5, recipient: "foundry" },
    ],
    createdAt: "2026-12-06T08:12:00Z",
  },
  {
    id: `${CHAIN_ID}:${A(0x1002)}`, chainId: CHAIN_ID, address: A(0x1002),
    name: "Basalt", symbol: "BSLT", color: "#475569",
    description: "Basalt is a rock-solid meme with a slow, honest curve. No promises, just stone.",
    creator: "stoneworks", creatorAddress: A(0x9002),
    price: 0.00000091, marketCap: 91000, fdv: 910000, volume24h: 15400, change24h: -3.2,
    holders: 488, buyers24h: 33, ageHours: 74, phase: "curve", migrationStatus: 1,
    progress: 48, quoteReserve: 3.12, quoteTarget: 6.5, quoteAsset: QUOTE_ASSET,
    destination: "compounding", configId: 11, configHash: "0x11aa" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { x: "@basalt_fixture" },
    allocations: [
      { label: "Curve sale", pct: 60, recipient: "Curve" },
      { label: "Migration liquidity", pct: 25, recipient: "Pool" },
      { label: "Team (locked)", pct: 10, recipient: "Team" },
      { label: "Creator", pct: 5, recipient: "stoneworks" },
    ],
    createdAt: "2026-12-04T11:40:00Z",
  },
  {
    id: `${CHAIN_ID}:${A(0x1003)}`, chainId: CHAIN_ID, address: A(0x1003),
    name: "Cinder", symbol: "CNDR", color: "#dc2626",
    description: "Cinder rose from the ashes of three failed launches. Fourth time is the charm.",
    creator: "ashline", creatorAddress: A(0x9003),
    price: 0.0000012, marketCap: 120000, fdv: 1200000, volume24h: 22100, change24h: 8.7,
    holders: 655, buyers24h: 58, ageHours: 120, phase: "curve", migrationStatus: 1,
    progress: 61, quoteReserve: 3.97, quoteTarget: 6.5, quoteAsset: QUOTE_ASSET,
    destination: "concentrated", configId: 11, configHash: "0x11aa" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { website: "https://example.invalid/cinder", telegram: "cinder_fixture" },
    allocations: [
      { label: "Curve sale", pct: 60, recipient: "Curve" },
      { label: "Migration liquidity", pct: 25, recipient: "Pool" },
      { label: "Team (locked)", pct: 10, recipient: "Team" },
      { label: "Creator", pct: 5, recipient: "ashline" },
    ],
    createdAt: "2026-12-02T09:05:00Z",
  },
  {
    id: `${CHAIN_ID}:${A(0x1004)}`, chainId: CHAIN_ID, address: A(0x1004),
    name: "Drift", symbol: "DRFT", color: "#0891b2",
    description: "Drift follows the current. A sailing-club token with weekly crew votes.",
    creator: "harborclub", creatorAddress: A(0x9004),
    price: 0.0000018, marketCap: 180000, fdv: 1800000, volume24h: 31200, change24h: 21.5,
    holders: 812, buyers24h: 74, ageHours: 190, phase: "near", migrationStatus: 1,
    progress: 87, quoteReserve: 5.66, quoteTarget: 6.5, quoteAsset: QUOTE_ASSET,
    destination: "concentrated", configId: 11, configHash: "0x11aa" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { x: "@drift_fixture" },
    allocations: [
      { label: "Curve sale", pct: 60, recipient: "Curve" },
      { label: "Migration liquidity", pct: 25, recipient: "Pool" },
      { label: "Team (locked)", pct: 10, recipient: "Team" },
      { label: "Creator", pct: 5, recipient: "harborclub" },
    ],
    createdAt: "2026-11-29T14:22:00Z",
  },
  {
    id: `${CHAIN_ID}:${A(0x1005)}`, chainId: CHAIN_ID, address: A(0x1005),
    name: "Fable", symbol: "FBL", color: "#7c3aed",
    description: "Every Fable holder gets a vote on the next chapter of the story.",
    creator: "storydao", creatorAddress: A(0x9005),
    price: 0.0000021, marketCap: 210000, fdv: 2100000, volume24h: 28900, change24h: 4.1,
    holders: 940, buyers24h: 52, ageHours: 240, phase: "near", migrationStatus: 1,
    progress: 94, quoteReserve: 6.11, quoteTarget: 6.5, quoteAsset: QUOTE_ASSET,
    destination: "compounding", configId: 11, configHash: "0x11aa" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { website: "https://example.invalid/fable" },
    allocations: [
      { label: "Curve sale", pct: 60, recipient: "Curve" },
      { label: "Migration liquidity", pct: 25, recipient: "Pool" },
      { label: "Team (locked)", pct: 10, recipient: "Team" },
      { label: "Creator", pct: 5, recipient: "storydao" },
    ],
    createdAt: "2026-11-27T10:00:00Z",
  },
  {
    id: `${CHAIN_ID}:${A(0x1006)}`, chainId: CHAIN_ID, address: A(0x1006),
    name: "Glacier", symbol: "GLCR", color: "#0284c7",
    description: "Slow, cold and steady. Glacier's curve has never had a red week.",
    creator: "northpole", creatorAddress: A(0x9006),
    price: 0.0000024, marketCap: 240000, fdv: 2400000, volume24h: 19800, change24h: 1.9,
    holders: 1104, buyers24h: 47, ageHours: 300, phase: "near", migrationStatus: 1,
    progress: 98, quoteReserve: 6.37, quoteTarget: 6.5, quoteAsset: QUOTE_ASSET,
    destination: "concentrated", configId: 11, configHash: "0x11aa" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { x: "@glacier_fixture" },
    allocations: [
      { label: "Curve sale", pct: 60, recipient: "Curve" },
      { label: "Migration liquidity", pct: 25, recipient: "Pool" },
      { label: "Team (locked)", pct: 10, recipient: "Team" },
      { label: "Creator", pct: 5, recipient: "northpole" },
    ],
    createdAt: "2026-11-25T07:30:00Z",
  },
  {
    id: `${CHAIN_ID}:${A(0x1007)}`, chainId: CHAIN_ID, address: A(0x1007),
    name: "Harbor", symbol: "HARB", color: "#059669",
    description: "Harbor reached its graduation target. Migration is ready and waiting for the creator's signature.",
    creator: "harborclub", creatorAddress: A(0x9004),
    price: 0.0000026, marketCap: 260000, fdv: 2600000, volume24h: 41200, change24h: 6.3,
    holders: 1280, buyers24h: 66, ageHours: 360, phase: "ready", migrationStatus: 2,
    progress: 100, quoteReserve: 6.5, quoteTarget: 6.5, quoteAsset: QUOTE_ASSET,
    destination: "concentrated", configId: 11, configHash: "0x11aa" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { website: "https://example.invalid/harbor" },
    allocations: [
      { label: "Curve sale", pct: 60, recipient: "Curve" },
      { label: "Migration liquidity", pct: 25, recipient: "Pool" },
      { label: "Team (locked)", pct: 10, recipient: "Team" },
      { label: "Creator", pct: 5, recipient: "harborclub" },
    ],
    createdAt: "2026-11-22T16:45:00Z",
  },
  {
    id: `${CHAIN_ID}:${A(0x1008)}`, chainId: CHAIN_ID, address: A(0x1008),
    name: "Iris", symbol: "IRIS", color: "#db2777",
    description: "Iris graduated under an older small policy (0.05 WETH target). Its actual target is kept as-is — old tokens are never rewritten to 6.5 WETH.",
    creator: "petaldao", creatorAddress: A(0x9008),
    price: 0.0000031, marketCap: 310000, fdv: 3100000, volume24h: 27400, change24h: -1.2,
    holders: 1530, buyers24h: 39, ageHours: 520, phase: "graduated", migrationStatus: 3,
    progress: 100, quoteReserve: 0.05, quoteTarget: 0.05, quoteAsset: QUOTE_ASSET,
    destination: "concentrated", configId: 10, configHash: "0x10bb" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { x: "@iris_fixture" },
    allocations: [
      { label: "Curve sale", pct: 70, recipient: "Curve" },
      { label: "Migration liquidity", pct: 20, recipient: "Pool" },
      { label: "Team (locked)", pct: 7, recipient: "Team" },
      { label: "Creator", pct: 3, recipient: "petaldao" },
    ],
    createdAt: "2026-11-15T12:00:00Z",
  },
  {
    id: `${CHAIN_ID}:${A(0x1009)}`, chainId: CHAIN_ID, address: A(0x1009),
    name: "Jasper", symbol: "JSPR", color: "#b45309",
    description: "Jasper graduated at the 6.5 WETH standard and now trades in its concentrated pool.",
    creator: "stonecutters", creatorAddress: A(0x9009),
    price: 0.0000038, marketCap: 380000, fdv: 3800000, volume24h: 52300, change24h: 9.8,
    holders: 1875, buyers24h: 81, ageHours: 640, phase: "graduated", migrationStatus: 3,
    progress: 100, quoteReserve: 6.5, quoteTarget: 6.5, quoteAsset: QUOTE_ASSET,
    destination: "compounding", configId: 11, configHash: "0x11aa" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { website: "https://example.invalid/jasper", x: "@jasper_fixture" },
    allocations: [
      { label: "Curve sale", pct: 60, recipient: "Curve" },
      { label: "Migration liquidity", pct: 25, recipient: "Pool" },
      { label: "Team (locked)", pct: 10, recipient: "Team" },
      { label: "Creator", pct: 5, recipient: "stonecutters" },
    ],
    createdAt: "2026-11-10T09:15:00Z",
  },
  {
    id: `${CHAIN_ID}:${A(0x100a)}`, chainId: CHAIN_ID, address: A(0x100a),
    name: "Kestrel", symbol: "KSTR", color: "#4d7c0f",
    description: "Kestrel is a bird-watching club token. Fresh on the curve, still finding its wings.",
    creator: "birders", creatorAddress: A(0x900a),
    price: 0.00000018, marketCap: 18000, fdv: 180000, volume24h: 3400, change24h: 33.0,
    holders: 144, buyers24h: 29, ageHours: 9, phase: "curve", migrationStatus: 0,
    progress: 12, quoteReserve: 0.78, quoteTarget: 6.5, quoteAsset: QUOTE_ASSET,
    destination: "concentrated", configId: 11, configHash: "0x11aa" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { telegram: "kestrel_fixture" },
    allocations: [
      { label: "Curve sale", pct: 60, recipient: "Curve" },
      { label: "Migration liquidity", pct: 25, recipient: "Pool" },
      { label: "Team (locked)", pct: 10, recipient: "Team" },
      { label: "Creator", pct: 5, recipient: "birders" },
    ],
    createdAt: "2026-12-07T05:40:00Z",
  },
  {
    id: `${CHAIN_ID}:${A(0x100b)}`, chainId: CHAIN_ID, address: A(0x100b),
    name: "Lumen", symbol: "LUMN", color: "#ca8a04",
    description: "Lumen lights the way for open-source grants. 5% of creator fees fund public goods.",
    creator: "lumenlabs", creatorAddress: A(0x900b),
    price: 0.0000022, marketCap: 220000, fdv: 2200000, volume24h: 24600, change24h: 14.2,
    holders: 990, buyers24h: 61, ageHours: 210, phase: "near", migrationStatus: 1,
    progress: 91, quoteReserve: 5.92, quoteTarget: 6.5, quoteAsset: QUOTE_ASSET,
    destination: "concentrated", configId: 11, configHash: "0x11aa" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { website: "https://example.invalid/lumen" },
    allocations: [
      { label: "Curve sale", pct: 60, recipient: "Curve" },
      { label: "Migration liquidity", pct: 25, recipient: "Pool" },
      { label: "Team (locked)", pct: 10, recipient: "Team" },
      { label: "Creator", pct: 5, recipient: "lumenlabs" },
    ],
    createdAt: "2026-11-28T20:10:00Z",
  },
  {
    id: `${CHAIN_ID}:${A(0x100c)}`, chainId: CHAIN_ID, address: A(0x100c),
    name: "Aurora", symbol: "AURA", color: "#0e7490",
    description: "Aurora paints the northern sky on-chain. Art drops unlock as the curve fills.",
    creator: "skywatch", creatorAddress: A(0x900c),
    price: 0.00000073, marketCap: 73000, fdv: 730000, volume24h: 11800, change24h: -6.8,
    holders: 402, buyers24h: 27, ageHours: 52, phase: "curve", migrationStatus: 0,
    progress: 35, quoteReserve: 2.28, quoteTarget: 6.5, quoteAsset: QUOTE_ASSET,
    destination: "compounding", configId: 11, configHash: "0x11aa" + "0".repeat(60),
    supply: 1000000000, decimals: 18,
    socials: { x: "@aurora_fixture" },
    allocations: [
      { label: "Curve sale", pct: 60, recipient: "Curve" },
      { label: "Migration liquidity", pct: 25, recipient: "Pool" },
      { label: "Team (locked)", pct: 10, recipient: "Team" },
      { label: "Creator", pct: 5, recipient: "skywatch" },
    ],
    createdAt: "2026-12-05T13:55:00Z",
  },
];

export function getToken(chainId: number, address: string): Token | undefined {
  return TOKENS.find(
    (t) => t.chainId === chainId && t.address.toLowerCase() === address.toLowerCase()
  );
}

export function tradesFor(token: Token, count = 14): Trade[] {
  const rnd = mulberry32(parseInt(token.address.slice(2, 10), 16));
  const out: Trade[] = [];
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const side = rnd() > 0.45 ? "buy" : "sell";
    const amountToken = Math.round((50000 + rnd() * 900000) / 1000) * 1000;
    const price = token.price * (0.94 + rnd() * 0.12);
    out.push({
      time: new Date(now - i * 1000 * 60 * (7 + Math.floor(rnd() * 20))).toISOString(),
      side,
      amountToken,
      amountQuote: amountToken * price,
      price,
      account: A(0x5000 + Math.floor(rnd() * 900)),
      hash: "0x" + Math.floor(rnd() * 1e16).toString(16).padStart(16, "0") + "a".repeat(48),
    });
  }
  return out;
}

export function holdersFor(token: Token, count = 8): Holder[] {
  const rnd = mulberry32(parseInt(token.address.slice(10, 18), 16));
  const shares = [22.4, 12.1, 8.6, 5.2, 3.9, 2.8, 2.1, 1.7];
  return shares.slice(0, count).map((share, i) => ({
    address: i === 0 ? "0xCurveReserve000000000000000000000000000001" : A(0x6000 + Math.floor(rnd() * 800)),
    balance: Math.round(token.supply * (share / 100)),
    share,
  }));
}

export const LOCKS: Lock[] = [
  {
    id: `${CHAIN_ID}:lock-1`, chainId: CHAIN_ID, lockAddress: A(0x7001),
    token: "Ember", tokenSymbol: "EMBR", recipient: A(0x9001),
    total: 100000000, claimed: 25000000, claimable: 12500000,
    start: "2026-12-06T08:12:00Z", cliff: "2027-01-06T08:12:00Z", end: "2027-06-06T08:12:00Z",
    status: "before-cliff",
  },
  {
    id: `${CHAIN_ID}:lock-2`, chainId: CHAIN_ID, lockAddress: A(0x7002),
    token: "Jasper", tokenSymbol: "JSPR", recipient: A(0x9009),
    total: 100000000, claimed: 40000000, claimable: 8000000,
    start: "2026-11-10T09:15:00Z", cliff: "2026-11-24T09:15:00Z", end: "2027-05-10T09:15:00Z",
    status: "claimable",
  },
  {
    id: `${CHAIN_ID}:lock-3`, chainId: CHAIN_ID, lockAddress: A(0x7003),
    token: "Iris", tokenSymbol: "IRIS", recipient: A(0x9008),
    total: 70000000, claimed: 70000000, claimable: 0,
    start: "2026-11-15T12:00:00Z", cliff: "2026-11-22T12:00:00Z", end: "2027-02-15T12:00:00Z",
    status: "completed",
  },
];

export const POSITIONS: Position[] = [
  {
    key: "concentrated-1", chainId: CHAIN_ID, model: "Concentrated",
    pool: A(0x8001), token: "Jasper", tokenSymbol: "JSPR",
    principal: 2.1, fees: 0.084, status: "active",
  },
  {
    key: "compounding-1", chainId: CHAIN_ID, model: "Compounding",
    pool: A(0x8002), token: "Iris", tokenSymbol: "IRIS",
    principal: 0.4, fees: 0.012, status: "active",
  },
];

export const REVENUE: RevenueRow[] = [
  { source: "Creator FeeVault", launch: "Ember (EMBR)", asset: "WETH", claimable: 0.42, claimed: 0.18, role: "Creator" },
  { source: "Creator FeeVault", launch: "Jasper (JSPR)", asset: "WETH", claimable: 1.15, claimed: 0.9, role: "Creator" },
  { source: "Partner creation fee", launch: "Basalt (BSLT)", asset: "WETH", claimable: 0.06, claimed: 0.02, role: "Partner" },
  { source: "LP fees", launch: "Jasper pool", asset: "WETH", claimable: 0.084, claimed: 0.05, role: "LP owner" },
];

export const ACTIVITY: ActivityEntry[] = [
  { id: "a1", time: "2026-12-07T14:02:00Z", type: "Buy", token: "Ember (EMBR)", status: "verified", hash: "0x" + "b1".repeat(32), detail: "Bought 250,000 EMBR for 0.105 WETH" },
  { id: "a2", time: "2026-12-07T09:41:00Z", type: "Create token", token: "Kestrel (KSTR)", status: "verified", hash: "0x" + "b2".repeat(32), detail: "Created Kestrel with Standard 6.5 WETH policy" },
  { id: "a3", time: "2026-12-06T22:18:00Z", type: "Claim fees", token: "Jasper (JSPR)", status: "verified", hash: "0x" + "b3".repeat(32), detail: "Claimed 0.9 WETH creator fees" },
  { id: "a4", time: "2026-12-06T18:03:00Z", type: "Migration", token: "Harbor (HARB)", status: "pending", hash: "0x" + "b4".repeat(32), detail: "Migration submitted, waiting for confirmations" },
  { id: "a5", time: "2026-12-05T11:26:00Z", type: "Sell", token: "Aurora (AURA)", status: "reverted", hash: "0x" + "b5".repeat(32), detail: "Sell reverted: slippage exceeded" },
];

export const EARN_PROGRAMS: EarnProgram[] = [
  { module: "staking", chainId: CHAIN_ID, contract: A(0x8101), name: "Jasper staking", status: "open" },
  { module: "vault", chainId: CHAIN_ID, contract: A(0x8102), name: "Foundry vault", status: "open" },
  { module: "presale", chainId: CHAIN_ID, contract: A(0x8103), name: "Lumen presale", status: "coming-soon", reason: "Presale opens after Lumen graduates." },
  { module: "airdrop", chainId: CHAIN_ID, contract: A(0x8104), name: "Ember points airdrop", status: "unavailable", reason: "No Merkle distributor is configured for this deployment." },
];

export const MARKET_SUMMARY = {
  tokenCount: TOKENS.length,
  volume24h: TOKENS.reduce((s, t) => s + t.volume24h, 0),
  largestMarketCap: Math.max(...TOKENS.map((t) => t.marketCap)),
  nearGraduation: TOKENS.filter((t) => t.phase === "near" || t.phase === "ready").length,
  asOf: "2026-12-07T14:00:00Z",
};
