// file: src/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { OnchainKitProvider } from "@coinbase/onchainkit";
import { base } from "wagmi/chains";

import CreatePage from "./pages/CreatePage";
import ReviewPage from "./pages/ReviewPage";
import RuntimePage from "./pages/RuntimePage";
import MyAppsPage from "./pages/MyAppsPage";
import PublishChecklistPage from "./pages/PublishChecklistPage";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <OnchainKitProvider
      apiKey={import.meta.env.VITE_ONCHAINKIT_API_KEY}
      chain={base}
      miniKit={{ enabled: true }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/create" replace />} />
          <Route path="/create" element={<CreatePage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/my-apps" element={<MyAppsPage />} />
          <Route path="/publish" element={<PublishChecklistPage />} />
          <Route path="/app/:slug" element={<RuntimePage />} />
        </Routes>
      </BrowserRouter>
    </OnchainKitProvider>
  </React.StrictMode>
);
