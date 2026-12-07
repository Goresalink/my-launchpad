// Browser-local persistence for DEMO state (watchlist, drafts, settings,
// preview scenario). Survives reload and server restart because it lives in
// the browser. Never stores secrets, keys or signatures.

import type { Scenario, TokenDraft } from "./types";

const KEYS = {
  watchlist: "ml-watchlist",
  draft: "ml-create-draft",
  settings: "ml-settings",
  scenario: "ml-scenario",
} as const;

export interface Settings {
  theme: "light";
  language: "en";
  slippage: string;
  defaultAmount: string;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  language: "en",
  slippage: "1",
  defaultAmount: "0.1",
};

export function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — draft is kept in memory only.
  }
}

export function getWatchlist(): string[] {
  return readJson<string[]>(KEYS.watchlist, []);
}

export function toggleWatchlist(id: string): string[] {
  const list = getWatchlist();
  const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  writeJson(KEYS.watchlist, next);
  window.dispatchEvent(new Event("ml-watchlist"));
  return next;
}

export function getDraft(): TokenDraft | null {
  return readJson<TokenDraft | null>(KEYS.draft, null);
}

export function saveDraft(draft: TokenDraft): void {
  writeJson(KEYS.draft, { ...draft, updatedAt: new Date().toISOString() });
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEYS.draft);
}

export function getSettings(): Settings {
  return { ...DEFAULT_SETTINGS, ...readJson<Partial<Settings>>(KEYS.settings, {}) };
}

export function saveSettings(s: Settings): void {
  writeJson(KEYS.settings, s);
}

export function getScenario(): Scenario {
  return readJson<Scenario>(KEYS.scenario, "visitor");
}

export function setScenario(s: Scenario): void {
  writeJson(KEYS.scenario, s);
  window.dispatchEvent(new Event("ml-scenario"));
}
