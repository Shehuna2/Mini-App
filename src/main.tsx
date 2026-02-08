import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { OnchainKitProvider } from "@coinbase/onchainkit";
import { base } from "wagmi/chains";
import { useMiniKit } from "@coinbase/onchainkit/minikit";

function CreateScreen() {
  const { setFrameReady } = useMiniKit();

  React.useEffect(() => {
    setFrameReady?.();
  }, [setFrameReady]);

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>BaseSite</h1>
      <p style={styles.subtitle}>
        Turn your website into a Base Mini App
      </p>

      <div style={styles.card}>
        <input
          placeholder="Mini App name"
          style={styles.input}
        />
        <input
          placeholder="https://yourwebsite.com"
          style={styles.input}
        />

        <button style={styles.button}>
          Create Mini App
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    padding: 20,
    fontFamily: "system-ui, sans-serif",
  },
  title: { margin: 0, fontSize: 28 },
  subtitle: { marginTop: 8, opacity: 0.8 },
  card: {
    marginTop: 20,
    width: "min(420px, 100%)",
    border: "1px solid #e5e7eb",
    borderRadius: 16,
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  input: {
    padding: 12,
    borderRadius: 12,
    border: "1px solid #e5e7eb",
  },
  button: {
    padding: 12,
    borderRadius: 12,
    border: "none",
    background: "black",
    color: "white",
    fontWeight: 600,
    cursor: "pointer",
  },
};

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <OnchainKitProvider
      apiKey={import.meta.env.VITE_ONCHAINKIT_API_KEY}
      chain={base}
      miniKit={{ enabled: true }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CreateScreen />} />
        </Routes>
      </BrowserRouter>
    </OnchainKitProvider>
  </React.StrictMode>
);
