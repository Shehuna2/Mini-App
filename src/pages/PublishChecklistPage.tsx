// file: src/pages/PublishChecklistPage.tsx
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMiniKit } from "@coinbase/onchainkit/minikit";

export default function PublishChecklistPage() {
  const { setFrameReady } = useMiniKit();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setFrameReady?.();
  }, [setFrameReady]);

  const liveUrl = useMemo(() => window.location.origin, []);
  const reviewText = useMemo(
    () =>
      `BaseSite is a no-code creator tool that lets anyone publish a Base Mini App experience for their website.
It attempts to embed the website when allowed, and safely falls back to opening the website inside Base if embedding is blocked.
No iframe-bypass behavior. HTTPS only.`,
    []
  );

  async function copyReviewText() {
    await navigator.clipboard.writeText(reviewText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div style={{ minHeight: "100vh", padding: 20, fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ margin: 0, fontSize: 22 }}>Publish checklist</h1>
      <div style={{ marginTop: 8, fontSize: 12, opacity: 0.75 }}>
        Use this after publishing your mini app.
      </div>

      <div style={card}>
        <div style={h}>1) Confirm deployment</div>
        <ul style={ul}>
          <li>HTTPS is enabled</li>
          <li>BaseSite loads at: <b>{liveUrl}</b></li>
          <li>Routes work: <code>/create</code>, <code>/review</code>, <code>/app/&lt;slug&gt;</code></li>
        </ul>
      </div>

      <div style={card}>
        <div style={h}>2) Confirm Mini App behavior</div>
        <ul style={ul}>
          <li>Calls <code>setFrameReady()</code> (no stuck loading in Base)</li>
          <li>Iframe embed uses sandbox + referrerPolicy</li>
          <li>Blocked embed shows “Embedding blocked” + <b>Open</b> action</li>
          <li>Share copies a portable link with <code>?c=</code></li>
        </ul>
      </div>

      <div style={card}>
        <div style={h}>3) Reviewer-safe description</div>
        <div style={{ fontSize: 12, opacity: 0.8, whiteSpace: "pre-wrap", lineHeight: 1.35 }}>
          {reviewText}
        </div>
        <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button onClick={copyReviewText} style={btnPrimary}>
            {copied ? "Copied ✅" : "Copy description"}
          </button>
          <Link to="/my-apps" style={{ ...btn, textDecoration: "none", color: "black" }}>
            My Apps
          </Link>
        </div>
      </div>

      <div style={{ marginTop: 14, fontSize: 12, opacity: 0.75 }}>
        Reminder: embedding depends on the website’s security headers. BaseSite never bypasses that.
      </div>
    </div>
  );
}

const card: React.CSSProperties = {
  marginTop: 14,
  border: "1px solid #e5e7eb",
  borderRadius: 16,
  padding: 14,
  boxShadow: "0 6px 24px rgba(0,0,0,0.06)",
};

const h: React.CSSProperties = { fontWeight: 900, marginBottom: 8 };

const ul: React.CSSProperties = { margin: 0, paddingLeft: 18, fontSize: 13, opacity: 0.9 };

const btn: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid #e5e7eb",
  background: "white",
  cursor: "pointer",
  fontWeight: 900,
};

const btnPrimary: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "none",
  background: "black",
  color: "white",
  cursor: "pointer",
  fontWeight: 900,
};
