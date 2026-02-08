// file: src/lib/slug.ts
export function slugify(input: string): string {
  const s = input
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return s || `app-${Math.random().toString(36).slice(2, 8)}`;
}

export function normalizeSlug(raw: string): string | null {
  const s = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  if (!s) return null;
  if (["create", "review", "app"].includes(s)) return null;
  return s;
}

const LS_PREFIX = "basesite:v1:";

export function saveConfig(slug: string, encoded: string): void {
  localStorage.setItem(`${LS_PREFIX}${slug}`, encoded);
}

export function loadConfig(slug: string): string | null {
  return localStorage.getItem(`${LS_PREFIX}${slug}`);
}

export function clearConfig(slug: string): void {
  localStorage.removeItem(`${LS_PREFIX}${slug}`);
}
