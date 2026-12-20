import { roastArtSrc } from "@/lib/art/asset";
import { renderRoastArtSvg } from "@/lib/art/render";
import { CARD_SIZES, buildCardSvg } from "@/lib/card";
import type { CardAspect, CardVariant, RoastResult } from "@/lib/types";

let fontCssPromise: Promise<string> | null = null;

async function bytesToBase64(buffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function fontToBase64(path: string): Promise<string> {
  const response = await fetch(path);
  const buffer = await response.arrayBuffer();
  return bytesToBase64(buffer);
}

async function loadFontCss(): Promise<string> {
  if (!fontCssPromise) {
    fontCssPromise = (async () => {
      const [bebas, outfit] = await Promise.all([
        fontToBase64("/fonts/BebasNeue-Regular.ttf"),
        fontToBase64("/fonts/Outfit.ttf"),
      ]);
      return `
        @font-face { font-family: "Bebas Neue"; src: url("data:font/ttf;base64,${bebas}") format("truetype"); }
        @font-face { font-family: "Outfit"; src: url("data:font/ttf;base64,${outfit}") format("truetype"); }
      `;
    })();
  }
  return fontCssPromise;
}

async function loadArtHref(titleId: string): Promise<string> {
  try {
    const response = await fetch(roastArtSrc(titleId));
    if (!response.ok) throw new Error("art missing");
    const buffer = await response.arrayBuffer();
    return `data:image/webp;base64,${await bytesToBase64(buffer)}`;
  } catch {
    const svg = renderRoastArtSvg(titleId, 768);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
}

export async function renderCardPng(
  result: RoastResult,
  variant: CardVariant,
  aspect: CardAspect,
): Promise<Blob> {
  const [fontCss, artHref] = await Promise.all([loadFontCss(), loadArtHref(result.title.id)]);
  const svg = buildCardSvg(result, variant, aspect, fontCss, artHref);
  const { width, height } = CARD_SIZES[aspect];
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Could not render card image"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.fillStyle = "#07070c";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(image, 0, 0, width, height);
    const png = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((value) => (value ? resolve(value) : reject(new Error("PNG export failed"))), "image/png");
    });
    return png;
  } finally {
    URL.revokeObjectURL(url);
  }
}
