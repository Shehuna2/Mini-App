// file: src/pages/CreatePage.tsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMiniKit } from "@coinbase/onchainkit/minikit";
import { decodeConfig, encodeConfig, normalizeHttpsUrl, type AppConfig } from "../lib/config";
import { normalizeSlug, slugify } from "../lib/slug";
import { ui } from "../lib/ui";

export default function CreatePage() {
  const { setFrameReady } = useMiniKit();
  const nav = useNavigate();
  const [sp] = useSearchParams();

  const prefill = useMemo<AppConfig | null>(() => {
    const encoded = sp.get("c");
    if (!encoded) return null;
    return decodeConfig(encoded);
  }, [sp]);

  const [name, setName] = useState(prefill?.name ?? "");
  const [url, setUrl] = useState(prefill?.url ?? "");
  const [advanced, setAdvanced] = useState(Boolean(prefill?.slug));
  const [customSlug, setCustomSlug] = useState(prefill?.slug ?? "");
  const [err, setErr] = useState("");

  useEffect(() => {
    setFrameReady?.();
  }, [setFrameReady]);

  function onNext() {
    const cleanName = name.trim();
    if (!cleanName) return setErr("Mini App name is required.");

    const safeUrl = normalizeHttpsUrl(url);
    if (!safeUrl) return setErr("Enter a valid https:// website URL (not localhost/private IP).");

    let finalSlug: string | undefined;
    if (advanced) {
      const normalized = normalizeSlug(customSlug);
      if (!normalized) return setErr("Custom slug must be letters/numbers/hyphens (3–48) and not reserved.");
      finalSlug = normalized;
    } else {
      finalSlug = slugify(cleanName);
    }

    setErr("");
    const encoded = encodeConfig({ name: cleanName, url: safeUrl, slug: finalSlug });
    nav(`/review?c=${encoded}`);
  }

  return (
    <div style={ui.page}>
      <div style={ui.card}>
        <h1 style={ui.h1}>MiniApp</h1>
        <p style={ui.sub}>Turn your website into a Base Mini App in 1 minute.</p>

        <div style={ui.field}>
          <div style={ui.label}>Your App name</div>
          <input style={ui.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. My Shop" />
        </div>

        <div style={ui.field}>
          <div style={ui.label}>Website URL (https)</div>
          <input
            style={ui.input}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://yourwebsite.com"
            inputMode="url"
          />
        </div>

        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 10 }}>
          <input
            id="adv"
            type="checkbox"
            checked={advanced}
            onChange={(e) => setAdvanced(e.target.checked)}
          />
          <label htmlFor="adv" style={{ fontSize: 13, opacity: 0.85 }}>
            Advanced: choose a custom link
          </label>
        </div>

        {advanced ? (
          <div style={ui.field}>
            <div style={ui.label}>Custom slug</div>
            <input
              style={ui.input}
              value={customSlug}
              onChange={(e) => setCustomSlug(e.target.value)}
              placeholder="e.g. my-shop"
            />
            <div style={ui.hint}>
              Your Mini App link will be like: <b>/app/{normalizeSlug(customSlug) ?? "my-shop"}</b>
            </div>
          </div>
        ) : (
          <div style={ui.hint}>
            Your Mini App link will be like: <b>/app/{slugify(name || "my-site")}</b>
          </div>
        )}

        {err ? <div style={ui.error}>{err}</div> : null}

        <div style={ui.row}>
          <button style={ui.btnPrimary} onClick={onNext}>
            Review
          </button>
        </div>

        <div style={ui.hint}>
          Some sites block embedding for security. If your site blocks it, MiniApp will still open it safely inside Base.
        </div>
      </div>
    </div>
  );
}
