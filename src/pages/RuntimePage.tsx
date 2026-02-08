// file: src/pages/RuntimePage.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import { useMiniKit, useOpenUrl } from "@coinbase/onchainkit/minikit";
import { decodeConfig, encodeConfig, type AppConfig } from "../lib/config";
import { loadConfig, saveConfig } from "../lib/slug";
import { upsertIndex } from "../lib/appsIndex";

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
    // If arrived via portable link (?c=...), persist and clean URL. Also index it.
    if (!slug || !encodedFromUrl) return;
    const parsed = decodeConfig(encodedFromUrl);
    if (!parsed) return;

    saveConfig(slug, encodedFromUrl);
    upsertIndex(slug, encodedFromUrl);

    const clean = new URL(window.location.href);
    clean.search = "";
    window.history.replaceState({}, "", clean.toString());
  }, [slug, encodedFromUrl]);

  useEffect(() => {
    setIframeLoaded(false);
    setShowEmbedBlocked(false);

    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setShowEmbedBlocked(true), EMBED_TIMEOUT_MS);

    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    };
  }, [config?.url]);

  async function copyLink() {
    if (!encoded || !slug) return;

    const shareUrl = new URL(window.location.href);
    shareUrl.pathname = `/app/${slug}`;
    shareUrl.search = `?c=${encoded}`; // portable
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
            <Link
              to="/my-apps"
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                background: "white",
                textDecoration: "none",
                color: "black",
                fontWeight: 800,
              }}
            >
              My Apps
            </Link>

            <button
              onClick={() => nav(`/create?c=${encoded}`)}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #e5e7eb",
                background: "white",
                cursor: "pointer",
                fontWeight: 800,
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
                fontWeight: 800,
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
                fontWeight: 900,
              }}
            >
              {copied ? "Copied ✅" : "Share"}
            </button>
          </div>
        </div>

        <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
          Tip: If the site blocks embedding, use <b>Open</b>. Need help publishing?{" "}
          <Link to="/publish">Publish checklist</Link>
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
          <Overlay title="Loading your site…" body="If it doesn’t load soon, it may block embedding." />
        ) : null}

        {showEmbedBlocked ? (
          <Overlay
            title="Embedding blocked"
            body="Some sites prevent being shown inside other apps. You can still open it safely inside Base."
            actions={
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
                    fontWeight: 900,
                  }}
                >
                  Open site
                </button>
                <button
                  onClick={() => {
                    setShowEmbedBlocked(false);
                    setIframeLoaded(false);
                    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
                    timeoutRef.current = window.setTimeout(() => setShowEmbedBlocked(true), EMBED_TIMEOUT_MS);
                  }}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: "1px solid #e5e7eb",
                    background: "white",
                    cursor: "pointer",
                    fontWeight: 900,
                  }}
                >
                  Try again
                </button>
              </div>
            }
          />
        ) : null}
      </main>
    </div>
  );
}

function Overlay(props: { title: string; body: string; actions?: React.ReactNode }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        placeItems: "center",
        background: "rgba(255,255,255,0.85)",
      }}
    >
      <div
        style={{
          width: "min(420px, 92%)",
          border: "1px solid #e5e7eb",
          borderRadius: 16,
          padding: 14,
          background: "white",
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        }}
      >
        <div style={{ fontWeight: 900, fontSize: 14 }}>{props.title}</div>
        <div style={{ marginTop: 6, fontSize: 12, opacity: 0.8, lineHeight: 1.35 }}>{props.body}</div>
        {props.actions ?? null}
      </div>
    </div>
  );
}
