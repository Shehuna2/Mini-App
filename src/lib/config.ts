// file: src/lib/config.ts
export type AppConfig = {
  name: string;
  url: string;
  slug?: string; // advanced
};

function base64UrlEncode(bytes: Uint8Array): string {
  let str = "";
  for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]);
  const b64 = btoa(str);
  return b64.replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlDecodeToBytes(b64url: string): Uint8Array {
  const b64 = b64url.replaceAll("-", "+").replaceAll("_", "/") + "===".slice((b64url.length + 3) % 4);
  const str = atob(b64);
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i);
  return bytes;
}

export function encodeConfig(config: AppConfig): string {
  const json = JSON.stringify(config);
  const bytes = new TextEncoder().encode(json);
  return base64UrlEncode(bytes);
}

export function decodeConfig(encoded: string): AppConfig | null {
  try {
    const bytes = base64UrlDecodeToBytes(encoded);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<AppConfig>;
    if (!parsed || typeof parsed.name !== "string" || typeof parsed.url !== "string") return null;
    if (parsed.slug !== undefined && typeof parsed.slug !== "string") return null;
    return { name: parsed.name, url: parsed.url, slug: parsed.slug };
  } catch {
    return null;
  }
}

export function normalizeHttpsUrl(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:") return null;

    const host = u.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".local")) return null;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      const [a, b] = host.split(".").map((x) => Number(x));
      if (a === 10) return null;
      if (a === 172 && b >= 16 && b <= 31) return null;
      if (a === 192 && b === 168) return null;
    }

    return u.toString();
  } catch {
    return null;
  }
}




