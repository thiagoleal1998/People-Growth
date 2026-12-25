"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

// Instagram's own oEmbed script renders any public post/reel URL as a real
// embed without needing the Graph API or a Business/Creator account linked
// — the trade-off (deliberate, see the portfolio/2FA plan) is that it's a
// curated list of pasted post links, not an auto-synced feed.
export function InstagramEmbedGrid({ postUrls }: { postUrls: string[] }) {
  useEffect(() => {
    if (postUrls.length === 0) return;
    if (window.instgrm) {
      window.instgrm.Embeds.process();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, [postUrls]);

  if (postUrls.length === 0) return null;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.5rem" }}>
      {postUrls.map((url) => (
        <blockquote
          key={url}
          className="instagram-media"
          data-instgrm-permalink={url}
          data-instgrm-version="14"
          style={{ margin: 0, minWidth: 0, width: "100%" }}
        />
      ))}
    </div>
  );
}
