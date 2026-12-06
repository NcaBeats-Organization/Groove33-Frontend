"use client";

import { useState } from "react";

export function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  function openShare(network: "whatsapp" | "x") {
    const url = window.location.href;
    const text = `${title} · Groove33`;
    const target =
      network === "whatsapp"
        ? `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`
        : `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    window.open(target, "_blank", "noopener,noreferrer");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mono-label mr-1 text-muted-foreground">Compartir</span>
      <button
        type="button"
        onClick={copyLink}
        className="border border-border px-3.5 py-2 text-sm font-semibold hover:bg-main"
      >
        {copied ? "Copiado ✓" : "Link"}
      </button>
      <button
        type="button"
        onClick={() => openShare("whatsapp")}
        className="border border-border px-3.5 py-2 text-sm font-semibold hover:bg-main"
      >
        WhatsApp
      </button>
      <button
        type="button"
        onClick={() => openShare("x")}
        className="border border-border px-3.5 py-2 text-sm font-semibold hover:bg-main"
      >
        X
      </button>
    </div>
  );
}
