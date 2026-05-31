"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdSenseAdProps = {
  slot: string;
  format?: string;
  responsive?: boolean;
};

export function AdSenseAd({
  slot,
  format = "auto",
  responsive = true,
}: AdSenseAdProps) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  useEffect(() => {
    if (!client) {
      return;
    }

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch (error) {
      console.warn("AdSense push failed", error);
    }
  }, [client, slot]);

  if (!client) {
    return null;
  }

  return (
    <aside className="my-10 border-t border-slate-800 pt-5">
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
        Advertisement
      </p>
      <ins
        className="adsbygoogle block min-h-24 w-full rounded-lg border border-slate-800 bg-slate-900/60"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? "true" : "false"}
      />
    </aside>
  );
}
