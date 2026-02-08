// file: src/lib/appsIndex.ts
import { decodeConfig, type AppConfig } from "./config";

const INDEX_KEY = "basesite:index:v1";
const APP_PREFIX = "basesite:v1:";

export type IndexedApp = {
  slug: string;
  name: string;
  url: string;
  updatedAt: number;
};

function now(): number {
  return Date.now();
}

export function upsertIndex(slug: string, encoded: string): void {
  const cfg = decodeConfig(encoded);
  if (!cfg) return;

  const items = loadIndex();
  const existingIdx = items.findIndex((x) => x.slug === slug);
  const next: IndexedApp = {
    slug,
    name: cfg.name,
    url: cfg.url,
    updatedAt: now(),
  };

  if (existingIdx >= 0) items[existingIdx] = next;
  else items.unshift(next);

  localStorage.setItem(INDEX_KEY, JSON.stringify(items));
}

export function loadIndex(): IndexedApp[] {
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x) =>
          x &&
          typeof x.slug === "string" &&
          typeof x.name === "string" &&
          typeof x.url === "string" &&
          typeof x.updatedAt === "number"
      )
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export function removeFromIndex(slug: string): void {
  const items = loadIndex().filter((x) => x.slug !== slug);
  localStorage.setItem(INDEX_KEY, JSON.stringify(items));
}

export function clearAll(): void {
  // remove all app configs
  for (const { slug } of loadIndex()) {
    localStorage.removeItem(`${APP_PREFIX}${slug}`);
  }
  localStorage.removeItem(INDEX_KEY);
}

export function formatDate(ts: number): string {
  try {
    return new Date(ts).toLocaleString();
  } catch {
    return "";
  }
}
