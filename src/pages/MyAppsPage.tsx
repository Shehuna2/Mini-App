// file: src/pages/MyAppsPage.tsx
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMiniKit } from "@coinbase/onchainkit/minikit";
import { loadIndex, removeFromIndex, formatDate, clearAll } from "../lib/appsIndex";
import { loadConfig, clearConfig } from "../lib/slug";

export default function MyAppsPage() {
  const { setFrameReady } = useMiniKit();
  const nav = useNavigate();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    setFrameReady?.();
  }, [setFrameReady]);

  const items = useMemo(() => loadIndex(), [tick]);

  function refresh() {
    setTick((t) => t + 1);
  }

  function onDelete(slug: string) {
    clearConfig(slug);
    removeFromIndex(slug);
    refresh();
  }

  return (
    <div style={{ minHeight: "100vh", padding: 20, fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>My Mini Apps</h1>
          <div style={{ marginTop: 6, fontSize: 12, opacity: 0.75 }}>
            Saved on this device only.
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link
            to="/create"
            style={{
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              background: "white",
              textDecoration: "none",
              color: "black",
              fontWeight: 900,
            }}
          >
            Create
          </Link>
          <Link
            to="/publish"
            style={{
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              background: "white",
              textDecoration: "none",
              color: "black",
              fontWeight: 900,
            }}
          >
            Publish checklist
          </Link>
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        {items.length === 0 ? (
          <div style={{ marginTop: 20, opacity: 0.8 }}>
            No saved Mini Apps yet. Create one from <Link to="/create">Create</Link>.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
            {items.map((app) => (
              <div
                key={app.slug}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 16,
                  padding: 14,
                  boxShadow: "0 6px 24px rgba(0,0,0,0.06)",
                }}
              >
                <div style={{ fontWeight: 900 }}>{app.name}</div>
                <div style={{ fontSize: 12, opacity: 0.75, wordBreak: "break-all", marginTop: 4 }}>{app.url}</div>
                <div style={{ fontSize: 12, opacity: 0.65, marginTop: 6 }}>
                  Updated: {formatDate(app.updatedAt)}
                </div>

                <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
                  <button
                    onClick={() => nav(`/app/${app.slug}`)}
                    style={btnPrimary}
                  >
                    Open
                  </button>

                  <button
                    onClick={() => {
                      const encoded = loadConfig(app.slug);
                      if (!encoded) return nav(`/app/${app.slug}`);
                      nav(`/create?c=${encoded}`);
                    }}
                    style={btn}
                  >
                    Edit
                  </button>

                  <button onClick={() => onDelete(app.slug)} style={btnDanger}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {items.length > 0 ? (
        <div style={{ marginTop: 20 }}>
          <button
            onClick={() => {
              clearAll();
              refresh();
            }}
            style={btn}
          >
            Clear all (this device)
          </button>
        </div>
      ) : null}
    </div>
  );
}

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

const btnDanger: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid #fecaca",
  background: "white",
  cursor: "pointer",
  fontWeight: 900,
};
