// file: src/lib/ui.ts
import type React from "react";

export const ui: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: 20,
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
    display: "grid",
    placeItems: "center",
  },
  card: {
    width: "min(520px, 100%)",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 16,
    boxShadow: "0 6px 24px rgba(0,0,0,0.06)",
    background: "white",
  },
  h1: { margin: 0, fontSize: 26 },
  sub: { marginTop: 8, opacity: 0.8 },
  field: { display: "flex", flexDirection: "column", gap: 6, marginTop: 12 },
  label: { fontSize: 12, opacity: 0.75 },
  input: { padding: 12, borderRadius: 12, border: "1px solid #e5e7eb" },
  row: { display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" },
  btn: {
    padding: "12px 14px",
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    background: "white",
    cursor: "pointer",
    fontWeight: 600,
  },
  btnPrimary: {
    padding: "12px 14px",
    borderRadius: 12,
    border: "none",
    background: "black",
    color: "white",
    cursor: "pointer",
    fontWeight: 700,
  },
  error: { marginTop: 10, color: "crimson", fontSize: 13 },
  hint: { marginTop: 10, fontSize: 12, opacity: 0.75, lineHeight: 1.35 },
};

