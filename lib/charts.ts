// Deterministic candle data for the DEMO chart preview.
// The same adapter shape is used by live mode: getBars(token, resolution, from, to).
// DEMO candles are generated from the token address so every token has its own
// distinct series. No invented live prices — every chart is labeled DEMO.

import type { Token } from "./types";

export interface Candle {
  time: number; // UTC seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

function seedFrom(address: string): number {
  let h = 2166136261;
  for (let i = 2; i < address.length; i++) {
    h ^= address.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const RESOLUTIONS = ["1m", "5m", "15m", "1h", "4h", "1D"] as const;
export type Resolution = (typeof RESOLUTIONS)[number];

const STEP_SECONDS: Record<Resolution, number> = {
  "1m": 60,
  "5m": 300,
  "15m": 900,
  "1h": 3600,
  "4h": 14400,
  "1D": 86400,
};

/** Deterministic candles ending at the token's latest price. */
export function getBars(token: Token, resolution: Resolution, count = 120): Candle[] {
  const rnd = mulberry32(seedFrom(token.address));
  const step = STEP_SECONDS[resolution];
  const end = Math.floor(Date.now() / 1000 / step) * step;
  const bars: Candle[] = [];
  let price = token.price / (1 + token.change24h / 100);
  const drift = (token.change24h / 100 / count) * price;
  for (let i = count - 1; i >= 0; i--) {
    const t = end - i * step;
    const open = price;
    const vol = 0.5 + rnd() * 4;
    const change = (rnd() - 0.48) * price * 0.06 + drift;
    const close = Math.max(price * 0.5, open + change);
    const high = Math.max(open, close) * (1 + rnd() * 0.02);
    const low = Math.min(open, close) * (1 - rnd() * 0.02);
    bars.push({ time: t, open, high, low, close, volume: vol * token.volume24h / 1000 });
    price = close;
  }
  // Anchor the last close to the token's current price.
  const last = bars[bars.length - 1];
  if (last) {
    const ratio = token.price / last.close;
    last.close = token.price;
    last.high = Math.max(last.high * ratio, last.close);
    last.low = Math.min(last.low * ratio, last.close);
  }
  return bars;
}
