// file: src/pages/RuntimePage.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMiniKit, useOpenUrl } from "@coinbase/onchainkit/minikit";
import { decodeConfig, encodeConfig, type AppConfig } from "../lib/config";
import { loadConfig, saveConfig } from "../lib/slug";

const EMBED_TIMEOUT_MS = 3500;

export default function RuntimePage() {
  const { setFrameReady } = useMiniKit();
  const { openUrl } = useOpenUrl();
  const nav = useNavigate();
  const { slug = "" } = useParams();
  const [sp] = useSearchParams();

  const encodedFromUrl = sp.get("c");

  const config = useMemo<AppConfig | null>(() => {
    if (encodedFromUrl) return decodeConfig(encodedFromUrl);
    const stored = loadConfig(slug);
    return stored ? decodeConfig(stored) : null;
  }, [encodedFromUrl, slug]);

  const encoded = useMemo(() => (config ? encodeConfig(config) : null), [config]);
  const [copied, setCopied] = useState(false);

  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [showEmbedBlocked, setShowEmbedBlocked] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setFrameReady?.();
  }, [setFrameReady]);

  useEffect(() => {
    if (!slug || !encodedFromUrl) return;
    const parsed = decodeConfig(encodedFromUrl);
    if (!parsed) return;

    saveConfig(slug, encodedFromUrl);

    const clean = new URL(window.location.href);
    clean.search = "";
    window.history.replaceState({}, "", clean.toString());
  }, [slug, encodedFromUrl]);

  useEffect(() => {
    // best-effort: if iframe doesn't load quickly, show overlay
    setIframeLoaded(false);
    setShowEmbedBlocked(false);

    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      setShowEmbedBlocked(true);
    }, EMBED_TIMEOUT_MS);

    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    };
  }, [config?.url]);

  async function copyLink() {
    if (!encoded || !slug) return;

    const shareUrl = new URL(window.location.href);
    shareUrl.pathname = `/app/${slug}`;
    shareUrl.search = `?c=${encoded}`;
    await navigator.clipboard.writeText(shareUrl.toString());

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  if (!config || !encoded) {
    return (
      <div style={{ padding: 16, fontFamily: "system-ui, sans-serif" }}>
        Missing app config. <button onClick={() => nav("/create")}>Create a Mini App</button>
      </div>
    );
  }

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ padding: 12, borderBottom: "1px solid #e5e7eb" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>{config.name}</div>
            <div style={{ fontSize: 12, opacity: 0.7, wordBreak: "break-all" }}>{config.url}</div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
            <button
              onClick={() => nav(`/create?c=${encoded}`)}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                background: "white",
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              Edit
            </button>

            <button
              onClick={() => openUrl?.(config.url)}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                background: "white",
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              Open
            </button>

            <button
              onClick={copyLink}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "none",
                background: "black",
                color: "white",
                cursor: "pointer",
                fontWeight: 800,
              }}
            >
              {copied ? "Copied ✅" : "Share"}
            </button>
          </div>
        </div>

        <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
          Tip: If the site blocks embedding, use <b>Open</b>.
        </div>
      </header>

      <main style={{ flex: 1, position: "relative" }}>
        <iframe
          key={config.url}
          src={config.url}
          title={config.name}
          style={{ width: "100%", height: "100%", border: 0 }}
          sandbox="allow-scripts allow-forms allow-popups allow-downloads allow-same-origin"
          referrerPolicy="no-referrer"
          onLoad={() => {
            setIframeLoaded(true);
            setShowEmbedBlocked(false);
            if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
          }}
        />

        {!iframeLoaded && !showEmbedBlocked ? (
          <div style={overlayStyle}>
            <div style={overlayCardStyle}>
              <div style={{ fontWeight: 800, fontSize: 14 }}>Loading your site…</div>
              <div style={{ marginTop: 6, fontSize: 12, opacity: 0.75 }}>
                If it doesn’t load soon, it may block embedding.
              </div>
            </div>
          </div>
        ) : null}

        {showEmbedBlocked ? (
          <div style={overlayStyle}>
            <div style={overlayCardStyle}>
              <div style={{ fontWeight: 900, fontSize: 14 }}>Embedding blocked</div>
              <div style={{ marginTop: 6, fontSize: 12, opacity: 0.8, lineHeight: 1.35 }}>
                Some websites prevent being shown inside other apps. You can still open it safely inside Base.
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                <button
                  onClick={() => openUrl?.(config.url)}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: "none",
                    background: "black",
                    color: "white",
                    cursor: "pointer",
                    fontWeight: 800,
                  }}
                >
                  Open site
                </button>
                <button
                  onClick={() => {
                    setShowEmbedBlocked(false);
                    setIframeLoaded(false);
                    // restart timer
                    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
                    timeoutRef.current = window.setTimeout(() => setShowEmbedBlocked(true), EMBED_TIMEOUT_MS);
                  }}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: "1px solid #e5e7eb",
                    background: "white",
                    cursor: "pointer",
                    fontWeight: 800,
                  }}
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}

const overlayStyle: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  display: "grid",
  placeItems: "center",
  background: "rgba(255,255,255,0.85)",
};

const overlayCardStyle: React.CSSProperties = {
  width: "min(420px, 92%)",
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: 14,
  background: "white",
  boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
};
