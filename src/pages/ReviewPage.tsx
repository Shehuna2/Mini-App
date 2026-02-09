// file: src/pages/ReviewPage.tsx
import { useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMiniKit } from "@coinbase/onchainkit/minikit";
import { decodeConfig, encodeConfig, type AppConfig } from "../lib/config";
import { loadConfig, slugify } from "../lib/slug";
import { ui } from "../lib/ui";

export default function ReviewPage() {
  const { setFrameReady } = useMiniKit();
  const nav = useNavigate();
  const [sp] = useSearchParams();

  const config = useMemo<AppConfig | null>(() => {
    const encoded = sp.get("c");
    if (!encoded) return null;
    return decodeConfig(encoded);
  }, [sp]);

  useEffect(() => {
    setFrameReady?.();
  }, [setFrameReady]);

  if (!config) {
    return (
      <div style={ui.page}>
        <div style={ui.card}>
          <h1 style={ui.h1}>Missing config</h1>
          <p style={ui.sub}>Go back and create your Mini App.</p>
          <div style={ui.row}>
            <button style={ui.btnPrimary} onClick={() => nav("/create")}>
              Back to Create
            </button>
          </div>
        </div>
      </div>
    );
  }

  const finalSlug = config.slug ?? slugify(config.name);
  const encoded = encodeConfig({ ...config, slug: finalSlug });
  

  // Slug collision guard (client-side, MVP):
  // If this browser already has a different config stored under the same slug, warn.
  const collision = useMemo(() => {
    const stored = loadConfig(finalSlug);
    return stored && stored !== encoded;
  }, [finalSlug, encoded]);

  function publishWithSlug(slug: string) {
    nav(`/app/${slug}?c=${encoded}`);
  }

  function publishWithNewSlug() {
  if (!config) return; // <-- add this

  const newSlug = `${finalSlug}-${Math.random().toString(36).slice(2, 6)}`;
  const reEncoded = encodeConfig({ name: config.name, url: config.url, slug: newSlug });
  nav(`/app/${newSlug}?c=${reEncoded}`);
}


  return (
    <div style={ui.page}>
      <div style={ui.card}>
        <h1 style={ui.h1}>Review</h1>
        <p style={ui.sub}>Confirm your Mini App details before publishing.</p>

        <div style={ui.field}>
          <div style={ui.label}>Your App name</div>
          <div style={{ fontWeight: 700 }}>{config.name}</div>
        </div>

        <div style={ui.field}>
          <div style={ui.label}>Website</div>
          <div style={{ wordBreak: "break-all" }}>{config.url}</div>
        </div>

        <div style={ui.field}>
          <div style={ui.label}>Mini App link</div>
          <div style={{ wordBreak: "break-all" }}>{`/app/${finalSlug}`}</div>
        </div>

        {collision ? (
          <div style={{ ...ui.error, color: "#b45309" }}>
            This link is already used on this device/browser. You can still publish, but it may overwrite your local saved
            version. Recommended: publish with a new slug.
          </div>
        ) : null}

        <div style={ui.hint}>
          If the website blocks embedding, it may not render inside BaseSite. We’ll still provide a safe “Open” action.
        </div>

        <div style={ui.row}>
          <button style={ui.btn} onClick={() => nav(`/create?c=${encoded}`)}>
            Edit
          </button>

          {collision ? (
            <>
              <button style={ui.btn} onClick={() => publishWithSlug(finalSlug)}>
                Publish anyway
              </button>
              <button style={ui.btnPrimary} onClick={publishWithNewSlug}>
                Publish with new slug
              </button>
            </>
          ) : (
            <button style={ui.btnPrimary} onClick={() => publishWithSlug(finalSlug)}>
              Publish
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
