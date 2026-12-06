"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Center,
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import * as THREE from "three";

const MODEL_URL = "/models/vinyl-record.glb";
const ZOOM_DAMPING = 12;

interface Track {
  side: string;
  title: string;
  duration?: string;
}

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(/\s+/);
  let line = "";
  let lineY = y;

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (context.measureText(test).width > maxWidth && line) {
      context.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }

  if (line) context.fillText(line, x, lineY);
  return lineY;
}

function countWrappedLines(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) {
  const words = text.split(/\s+/);
  let line = "";
  let lines = 1;

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (context.measureText(test).width > maxWidth && line) {
      lines += 1;
      line = word;
    } else {
      line = test;
    }
  }

  return lines;
}

function fitText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) {
  if (context.measureText(text).width <= maxWidth) return text;

  let low = 0;
  let high = text.length;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    const candidate = `${text.slice(0, middle).trimEnd()}…`;
    if (context.measureText(candidate).width <= maxWidth) {
      low = middle;
    } else {
      high = middle - 1;
    }
  }

  return `${text.slice(0, low).trimEnd()}…`;
}

function extractCoverPalette(image?: CanvasImageSource) {
  if (!image) return null;

  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;

  try {
    context.drawImage(image, 0, 0, 32, 32);
    const { data } = context.getImageData(0, 0, 32, 32);
    const buckets = new Map<
      string,
      { red: number; green: number; blue: number; count: number }
    >();

    for (let index = 0; index < data.length; index += 4) {
      if (data[index + 3] < 128) continue;
      const red = data[index];
      const green = data[index + 1];
      const blue = data[index + 2];
      const key = `${red >> 4}-${green >> 4}-${blue >> 4}`;
      const bucket =
        buckets.get(key) ?? { red: 0, green: 0, blue: 0, count: 0 };
      bucket.red += red;
      bucket.green += green;
      bucket.blue += blue;
      bucket.count += 1;
      buckets.set(key, bucket);
    }

    let best: { red: number; green: number; blue: number; count: number } | null =
      null;
    for (const bucket of buckets.values()) {
      if (!best || bucket.count > best.count) best = bucket;
    }
    if (!best) return null;

    const red = Math.round(best.red / best.count);
    const green = Math.round(best.green / best.count);
    const blue = Math.round(best.blue / best.count);
    const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
    const background = `#${[red, green, blue]
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("")}`;

    return {
      background,
      text: luminance > 0.55 ? "#111111" : "#EFEAE0",
    };
  } catch {
    return null;
  }
}

function groupTracks(tracks: Track[]) {
  const groups: { side: string; tracks: Track[] }[] = [];

  for (const track of [...tracks].sort((a, b) => a.side.localeCompare(b.side))) {
    let group = groups.find((item) => item.side === track.side);
    if (!group) {
      group = { side: track.side, tracks: [] };
      groups.push(group);
    }
    group.tracks.push(track);
  }

  return groups;
}

function sideLabel(side: string) {
  if (side === "E") return 'BONUS 7"';
  if (side === "F") return "BONUS";
  return `SIDE ${side}`;
}

const EAN_L = [
  "0001101",
  "0011001",
  "0010011",
  "0111101",
  "0100011",
  "0110001",
  "0101111",
  "0111011",
  "0110111",
  "0001011",
];
const EAN_G = [
  "0100111",
  "0110011",
  "0011011",
  "0100001",
  "0011101",
  "0111001",
  "0000101",
  "0010001",
  "0001001",
  "0010111",
];
const EAN_R = [
  "1110010",
  "1100110",
  "1101100",
  "1000010",
  "1011100",
  "1001110",
  "1010000",
  "1000100",
  "1001000",
  "1110100",
];
const EAN_PARITY = [
  "LLLLLL",
  "LLGLGG",
  "LLGGLG",
  "LLGGGL",
  "LGLLGG",
  "LGGLLG",
  "LGGGLL",
  "LGLGLG",
  "LGLGGL",
  "LGGLGL",
];

function ean13ForSku(sku: string) {
  const digits = sku.replace(/\D/g, "").padStart(9, "0").slice(-9);
  const base = `780${digits}`;
  let sum = 0;
  for (let index = 0; index < base.length; index += 1) {
    sum += Number(base[index]) * (index % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return `${base}${check}`;
}

function drawEan13(
  context: CanvasRenderingContext2D,
  code: string,
  x: number,
  y: number,
) {
  const moduleWidth = 4;
  const height = 72;
  const quiet = 20;
  const width = 95 * moduleWidth;

  context.fillStyle = "#efeae0";
  context.fillRect(x - quiet, y - 12, width + quiet * 2, height + 46);

  const first = Number(code[0]);
  let bits = "101";
  for (let index = 1; index <= 6; index += 1) {
    const digit = Number(code[index]);
    bits += EAN_PARITY[first][index - 1] === "L" ? EAN_L[digit] : EAN_G[digit];
  }
  bits += "01010";
  for (let index = 7; index <= 12; index += 1) {
    bits += EAN_R[Number(code[index])];
  }
  bits += "101";

  context.fillStyle = "#111111";
  for (let index = 0; index < bits.length; index += 1) {
    if (bits[index] === "1") {
      context.fillRect(x + index * moduleWidth, y, moduleWidth, height);
    }
  }

  context.fillStyle = "#111111";
  context.textAlign = "center";
  context.font = "500 20px monospace";
  context.fillText(code, x + width / 2, y + height + 24);
  context.textAlign = "left";
}

function makeLabelTexture({
  title,
  artist,
  sku,
  coverColor,
  coverTextColor,
  side,
}: {
  title: string;
  artist: string;
  sku: string;
  coverColor: string;
  coverTextColor: string;
  side: "A" | "B";
}) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("No se pudo crear el canvas de la etiqueta.");
  }

  context.fillStyle = coverColor;
  context.fillRect(0, 0, 1024, 1024);

  context.strokeStyle = coverTextColor;
  context.lineWidth = 34;
  context.beginPath();
  context.arc(512, 512, 456, 0, Math.PI * 2);
  context.stroke();

  context.globalAlpha = 0.35;
  context.lineWidth = 12;
  context.beginPath();
  context.arc(512, 512, 414, 0, Math.PI * 2);
  context.stroke();
  context.globalAlpha = 1;

  context.fillStyle = coverTextColor;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "700 42px Arial, sans-serif";
  context.fillText(`GROOVE33 · SIDE ${side}`, 512, 292);

  const titleSize = title.length > 28 ? 76 : title.length > 18 ? 92 : 108;
  context.font = `800 ${titleSize}px Arial, sans-serif`;
  wrapText(context, title, 512, 420, 660, titleSize + 4);

  context.font = "600 58px Arial, sans-serif";
  wrapText(context, artist, 512, 610, 640, 64);

  context.font = "500 38px monospace";
  context.fillText(sku, 512, 724);

  context.fillStyle = coverTextColor;
  context.beginPath();
  context.arc(512, 790, 34, 0, Math.PI * 2);
  context.fill();

  context.font = "500 22px monospace";
  context.fillText("33⅓ RPM · STEREO", 512, 858);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function drawTrackGroup({
  context,
  group,
  x,
  y,
  width,
  color,
  rowHeight,
  headerHeight,
  maxFontSize,
}: {
  context: CanvasRenderingContext2D;
  group: { side: string; tracks: Track[] };
  x: number;
  y: number;
  width: number;
  color: string;
  rowHeight: number;
  headerHeight: number;
  maxFontSize: number;
}) {
  context.fillStyle = color;
  context.textAlign = "left";
  context.textBaseline = "middle";
  context.font = `700 ${headerHeight > 40 ? 20 : 18}px monospace`;
  context.fillText(sideLabel(group.side), x, y + headerHeight / 2 - 2);

  context.globalAlpha = 0.35;
  context.fillRect(x, y + headerHeight - 12, width, 3);
  context.globalAlpha = 1;

  const fontSize = Math.max(13, Math.min(maxFontSize, rowHeight * 0.66));
  const positionWidth = Math.max(34, fontSize * 2.2);
  const durationWidth = Math.max(44, fontSize * 2.8);
  const titleWidth = width - positionWidth - durationWidth - 10;

  group.tracks.forEach((track, index) => {
    const rowY = y + headerHeight + index * rowHeight + rowHeight / 2;
    context.fillStyle = color;
    context.font = `500 ${fontSize}px monospace`;
    context.globalAlpha = 0.8;
    context.fillText(`${group.side}${index + 1}`, x, rowY);
    context.globalAlpha = 1;

    context.font = `500 ${fontSize + 1}px Arial, sans-serif`;
    context.fillText(
      fitText(context, track.title, titleWidth),
      x + positionWidth,
      rowY,
    );

    context.font = `500 ${fontSize}px monospace`;
    context.globalAlpha = 0.62;
    context.textAlign = "right";
    context.fillText(track.duration ?? "—", x + width, rowY);
    context.textAlign = "left";
    context.globalAlpha = 1;
  });
}

function makeBackTexture({
  title,
  artist,
  sku,
  tracks,
  coverColor,
  coverTextColor,
  coverImage,
}: {
  title: string;
  artist: string;
  sku: string;
  tracks: Track[];
  coverColor: string;
  coverTextColor: string;
  coverImage?: CanvasImageSource;
}) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("No se pudo crear el canvas de la contraportada.");
  }

  context.fillStyle = coverColor;
  context.fillRect(0, 0, 1024, 1024);

  if (coverImage) {
    context.save();
    context.filter = "blur(30px)";
    context.globalAlpha = 0.55;
    context.drawImage(coverImage, -90, -90, 1204, 1204);
    context.restore();
  }

  context.fillStyle = coverColor;
  context.globalAlpha = 0.7;
  context.fillRect(0, 0, 1024, 1024);
  context.globalAlpha = 1;

  context.strokeStyle = coverTextColor;
  context.lineWidth = 24;
  context.strokeRect(28, 28, 968, 968);

  context.fillStyle = coverTextColor;
  context.textAlign = "left";
  context.textBaseline = "middle";
  context.font = "700 30px monospace";
  context.fillText("GROOVE33", 76, 92);
  context.textAlign = "right";
  context.fillText(sku, 948, 92);
  context.textAlign = "left";

  let titleSize = 64;
  while (titleSize > 44) {
    context.font = `800 ${titleSize}px Arial, sans-serif`;
    if (countWrappedLines(context, title, 872) <= 2) break;
    titleSize -= 4;
  }
  context.font = `800 ${titleSize}px Arial, sans-serif`;
  const titleBottom = wrapText(context, title, 76, 172, 872, titleSize);
  const artistY = Math.min(Math.max(titleBottom + 54, 252), 292);

  context.font = "600 38px Arial, sans-serif";
  wrapText(context, artist, 76, artistY, 872, 42);

  context.globalAlpha = 0.55;
  context.lineWidth = 10;
  context.beginPath();
  context.moveTo(76, 330);
  context.lineTo(948, 330);
  context.stroke();
  context.globalAlpha = 1;

  const groups = groupTracks(tracks);
  const contentX = 76;
  const contentWidth = 872;
  const trackAreaY = 360;
  const trackAreaHeight = 460;
  const totalTracks = groups.reduce(
    (sum, group) => sum + group.tracks.length,
    0,
  );

  if (groups.length === 0) {
    context.fillStyle = coverTextColor;
    context.globalAlpha = 0.7;
    context.font = "500 28px Arial, sans-serif";
    context.fillText(
      "Edición Groove33 · audio revisado y catalogado.",
      contentX,
      trackAreaY + 70,
    );
    context.globalAlpha = 1;
  } else if (groups.length <= 2 && totalTracks <= 12) {
    const headerHeight = 42;
    const rowHeight = Math.min(
      40,
      (trackAreaHeight - groups.length * headerHeight) /
        Math.max(totalTracks, 1),
    );
    const listHeight =
      groups.length * headerHeight + totalTracks * rowHeight;
    let cursorY =
      trackAreaY + Math.max(0, (trackAreaHeight - listHeight) / 2);

    for (const group of groups) {
      drawTrackGroup({
        context,
        group,
        x: contentX,
        y: cursorY,
        width: contentWidth,
        color: coverTextColor,
        rowHeight,
        headerHeight,
        maxFontSize: 26,
      });
      cursorY += headerHeight + group.tracks.length * rowHeight;
    }
  } else {
    const columns = 2;
    const gridRows = Math.ceil(groups.length / columns);
    const gapX = 36;
    const gapY = 16;
    const cellWidth = (contentWidth - gapX) / columns;
    const cellHeight =
      (trackAreaHeight - (gridRows - 1) * gapY) / Math.max(gridRows, 1);
    const maxRows = Math.max(
      ...groups.map((group) => group.tracks.length),
      1,
    );
    const headerHeight = 38;
    const rowHeight = Math.min(
      34,
      (cellHeight - headerHeight) / Math.max(maxRows, 1),
    );
    const gridHeight = gridRows * cellHeight + (gridRows - 1) * gapY;
    const startY =
      trackAreaY + Math.max(0, (trackAreaHeight - gridHeight) / 2);

    groups.forEach((group, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      drawTrackGroup({
        context,
        group,
        x: contentX + column * (cellWidth + gapX),
        y: startY + row * (cellHeight + gapY),
        width: cellWidth,
        color: coverTextColor,
        rowHeight,
        headerHeight,
        maxFontSize: 21,
      });
    });
  }

  drawEan13(context, ean13ForSku(sku), 570, 850);

  context.fillStyle = coverTextColor;
  context.globalAlpha = 0.75;
  context.font = "500 22px monospace";
  context.textAlign = "left";
  context.fillText("33⅓ RPM · STEREO · GROOVE33.CL", 76, 982);
  context.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function replaceMaterialMap(
  mesh: THREE.Mesh,
  materialName: string,
  texture: THREE.Texture,
) {
  const materials = Array.isArray(mesh.material)
    ? mesh.material
    : [mesh.material];

  const updated = materials.map((material) => {
    if (!material.name.includes(materialName)) return material;
    const next = material.clone() as THREE.MeshStandardMaterial;
    next.map = texture;
    next.color.set("#ffffff");
    next.needsUpdate = true;
    return next;
  });

  mesh.material = Array.isArray(mesh.material) ? updated : updated[0];
}

function VinylModel({
  coverUrl,
  title,
  artist,
  sku,
  tracks,
  coverColor,
  coverTextColor,
  onReady,
}: {
  coverUrl: string;
  title: string;
  artist: string;
  sku: string;
  tracks: Track[];
  coverColor: string;
  coverTextColor: string;
  onReady?: () => void;
}) {
  const { scene } = useGLTF(MODEL_URL);
  const model = useMemo(() => scene.clone(true), [scene]);
  const loadedCover = useTexture(coverUrl);
  const cover = useMemo(() => {
    const next = loadedCover.clone();
    next.colorSpace = THREE.SRGBColorSpace;
    next.flipY = false;
    next.anisotropy = 8;
    next.needsUpdate = true;
    return next;
  }, [loadedCover]);
  const derivedPalette = useMemo(
    () => extractCoverPalette(loadedCover.image as CanvasImageSource | undefined),
    [loadedCover.image],
  );
  const labelColor = derivedPalette?.background ?? coverColor;
  const labelTextColor = derivedPalette?.text ?? coverTextColor;

  const labelA = useMemo(
    () =>
      makeLabelTexture({
        title,
        artist,
        sku,
        coverColor: labelColor,
        coverTextColor: labelTextColor,
        side: "A",
      }),
    [artist, labelColor, labelTextColor, sku, title],
  );
  const labelB = useMemo(
    () =>
      makeLabelTexture({
        title,
        artist,
        sku,
        coverColor: labelColor,
        coverTextColor: labelTextColor,
        side: "B",
      }),
    [artist, labelColor, labelTextColor, sku, title],
  );
  const back = useMemo(
    () =>
      makeBackTexture({
        title,
        artist,
        sku,
        tracks,
        coverColor: labelColor,
        coverTextColor: labelTextColor,
        coverImage: loadedCover.image as CanvasImageSource | undefined,
      }),
    [
      artist,
      labelColor,
      labelTextColor,
      loadedCover.image,
      sku,
      title,
      tracks,
    ],
  );

  useEffect(() => {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      replaceMaterialMap(object, "Jacket front", cover);
      replaceMaterialMap(object, "Jacket back", back);
      replaceMaterialMap(object, "Centre label, side A", labelA);
      replaceMaterialMap(object, "Centre label, side B", labelB);
    });
    onReady?.();
  }, [back, cover, labelA, labelB, model, onReady]);

  useEffect(() => {
    return () => {
      cover.dispose();
      labelA.dispose();
      labelB.dispose();
      back.dispose();
    };
  }, [back, cover, labelA, labelB]);

  return (
    <Center>
      <group rotation={[Math.PI / 2, -0.14, 0]} scale={6.5}>
        <primitive object={model} />
      </group>
    </Center>
  );
}

function ZoomController({ zoom }: { zoom: number }) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const baseDistance = useRef<number | null>(null);
  const targetDistance = useRef<number | null>(null);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (baseDistance.current === null) {
      baseDistance.current = controls.getDistance();
    }

    targetDistance.current = baseDistance.current / zoom;
  }, [zoom]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    const target = targetDistance.current;
    if (!controls || target === null) return;

    const current = controls.getDistance();
    if (Math.abs(current - target) < 0.002) return;

    const next = THREE.MathUtils.damp(
      current,
      target,
      ZOOM_DAMPING,
      Math.min(delta, 0.1),
    );
    if (next < current) {
      controls.dollyIn(next / current);
    } else {
      controls.dollyOut(current / next);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={4}
      maxDistance={10}
    />
  );
}

export default function VinylModelScene({
  coverUrl,
  title,
  artist,
  sku,
  tracks,
  coverColor,
  coverTextColor,
  zoom,
  onReady,
}: {
  coverUrl: string;
  title: string;
  artist: string;
  sku: string;
  tracks: Track[];
  coverColor: string;
  coverTextColor: string;
  zoom: number;
  onReady?: () => void;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6.8], fov: 35 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Suspense fallback={null}>
        <VinylModel
          coverUrl={coverUrl}
          title={title}
          artist={artist}
          sku={sku}
          tracks={tracks}
          coverColor={coverColor}
          coverTextColor={coverTextColor}
          onReady={onReady}
        />
        <ContactShadows
          position={[0, -1.22, 0]}
          opacity={0.4}
          scale={8}
          blur={2.2}
          far={4.5}
          color="#111111"
          frames={1}
        />
      </Suspense>

      <Environment resolution={128}>
        <Lightformer intensity={2.4} position={[0, 3, 3]} scale={[8, 4, 1]} />
        <Lightformer intensity={1.2} position={[-4, 0, 3]} scale={[4, 4, 1]} />
      </Environment>

      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 5, 4]} intensity={1.8} />
      <directionalLight position={[-4, 3, -4]} intensity={0.9} />

      <ZoomController zoom={zoom} />
    </Canvas>
  );
}
