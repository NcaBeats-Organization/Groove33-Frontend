"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useState } from "react";

import { cn } from "@/lib/utils";

const VinylModelScene = dynamic(
  () => import("@/components/store/vinyl-model-scene"),
  {
    ssr: false,
    loading: () => null,
  },
);

const ZOOM_LEVEL_MIN = -3;
const ZOOM_LEVEL_MAX = 6;

export function VinylModelViewer({
  coverUrl,
  title,
  artist,
  sku,
  tracks = [],
  coverColor = "#efeae0",
  coverTextColor = "#111111",
}: {
  coverUrl: string;
  title: string;
  artist: string;
  sku: string;
  tracks?: { side: string; title: string; duration?: string }[];
  coverColor?: string;
  coverTextColor?: string;
}) {
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<"3d" | "cover">("3d");
  const [zoomLevel, setZoomLevel] = useState(0);
  const show3d = view === "3d";
  const zoom = 1 + zoomLevel / 10;
  const canZoomOut = zoomLevel > ZOOM_LEVEL_MIN;
  const canZoomIn = zoomLevel < ZOOM_LEVEL_MAX;
  const handleReady = useCallback(() => setReady(true), []);

  function zoomOut() {
    setZoomLevel((level) => Math.max(ZOOM_LEVEL_MIN, level - 1));
  }

  function zoomIn() {
    setZoomLevel((level) => Math.min(ZOOM_LEVEL_MAX, level + 1));
  }

  function toggleView() {
    if (show3d) {
      setView("cover");
      return;
    }
    setReady(false);
    setView("3d");
  }

  return (
    <div className="relative aspect-square w-full overflow-hidden border-2 border-border bg-[radial-gradient(circle_at_30%_20%,#fff7e8_0,#efeae0_45%,#d9d2c0_100%)] shadow-[8px_8px_0_#111]">
      <Image
        src={coverUrl}
        alt={`Portada de ${title} de ${artist}`}
        fill
        sizes="(max-width: 1024px) 100vw, 560px"
        className={cn(
          "object-cover transition-opacity duration-500",
          show3d && ready ? "opacity-0" : "opacity-100",
        )}
      />

      {show3d ? (
        <div className="absolute inset-0">
          <VinylModelScene
            coverUrl={coverUrl}
            title={title}
            artist={artist}
            sku={sku}
            tracks={tracks}
            coverColor={coverColor}
            coverTextColor={coverTextColor}
            zoom={zoom}
            onReady={handleReady}
          />
        </div>
      ) : null}

      <button
        type="button"
        onClick={toggleView}
        className="absolute right-3 top-3 z-20 border border-border bg-main px-3 py-2 text-xs font-extrabold shadow-[3px_3px_0_#111] transition-transform hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
        aria-label={show3d ? "Ver portada" : "Ver en 3D"}
      >
        {show3d ? "Portada" : "3D"}
      </button>

      {show3d ? (
        <span className="pointer-events-none absolute bottom-3 left-3 border border-border bg-background/85 px-2 py-1 mono-label">
          Arrastra para girar
        </span>
      ) : null}

      {show3d && ready ? (
        <div className="absolute bottom-3 right-3 z-20 flex gap-2">
          <button
            type="button"
            onClick={zoomOut}
            disabled={!canZoomOut}
            className="flex h-10 w-10 items-center justify-center border border-border bg-background text-xl font-extrabold shadow-[3px_3px_0_#111] transition-transform enabled:hover:translate-x-[1px] enabled:hover:translate-y-[1px] enabled:hover:shadow-none disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            aria-label="Alejar zoom"
          >
            −
          </button>
          <button
            type="button"
            onClick={zoomIn}
            disabled={!canZoomIn}
            className="flex h-10 w-10 items-center justify-center border border-border bg-background text-xl font-extrabold shadow-[3px_3px_0_#111] transition-transform enabled:hover:translate-x-[1px] enabled:hover:translate-y-[1px] enabled:hover:shadow-none disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            aria-label="Acercar zoom"
          >
            +
          </button>
        </div>
      ) : null}

      {show3d && !ready ? (
        <span className="pointer-events-none absolute bottom-3 right-3 border border-border bg-background/85 px-2 py-1 mono-label">
          Cargando 3D…
        </span>
      ) : null}
    </div>
  );
}
