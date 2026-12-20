import { BRAND_DOMAIN, BRAND_NAME } from "@/lib/brand";
import { graveyardLabel } from "@/lib/graveyard";
import { roastArtSrc } from "@/lib/art/asset";
import { renderRoastArtSvg } from "@/lib/art/render";
import { escapeXml } from "@/lib/art/escape";
import { formatHold, formatPct, formatUsd, formatUsdPlain } from "@/lib/format";
import { shortenAddress } from "@/lib/validate";
import type { CardAspect, CardVariant, RoastResult } from "@/lib/types";

export const CARD_SIZES = {
  landscape: { width: 1200, height: 675 },
  square: { width: 1080, height: 1080 },
} as const;

function rarityColor(rarity: string): string {
  switch (rarity) {
    case "Legendary":
      return "#f5c542";
    case "Epic":
      return "#c084fc";
    case "Rare":
      return "#38bdf8";
    case "Uncommon":
      return "#3ee0a0";
    case "Cursed":
      return "#fb7185";
    default:
      return "#cbd5e1";
  }
}

function svgFallbackUri(titleId: string): string {
  const svg = renderRoastArtSvg(titleId, 400);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function statBlock(label: string, value: string, x: number, y: number, color = "#f8fafc"): string {
  return `<g>
    <text x="${x}" y="${y}" fill="#94a3b8" font-size="18" font-family="Outfit, sans-serif">${escapeXml(label)}</text>
    <text x="${x}" y="${y + 36}" fill="${color}" font-size="34" font-family="Bebas Neue, sans-serif">${escapeXml(value)}</text>
  </g>`;
}

function layout(variant: CardVariant, aspect: CardAspect) {
  const landscape = aspect === "landscape";
  if (variant === "meme") {
    return landscape
      ? { artSize: 540, artX: 40, artY: 78, textX: 612, titleY: 250, titleSize: 58 }
      : { artSize: 780, artX: 150, artY: 86, textX: 540, titleY: 920, titleSize: 68 };
  }
  return landscape
    ? { artSize: 500, artX: 40, artY: 96, textX: 572, titleY: 188, titleSize: 50 }
    : { artSize: 640, artX: 220, artY: 88, textX: 540, titleY: 780, titleSize: 54 };
}

export function buildCardSvg(
  result: RoastResult,
  variant: CardVariant,
  aspect: CardAspect,
  fontCss = "",
  artHref = roastArtSrc(result.title.id),
): string {
  const { width, height } = CARD_SIZES[aspect];
  const { title, metrics } = result;
  const foil = rarityColor(title.rarity);
  const landscape = aspect === "landscape";
  const { artSize, artX, artY, textX, titleY, titleSize } = layout(variant, aspect);
  const pnlColor = (metrics.pnlUsd ?? 0) >= 0 ? "#3ee0a0" : "#fb7185";
  const href = artHref || svgFallbackUri(title.id);

  let body = "";
  if (variant === "classic") {
    body = `
      ${statBlock("YEARLY PNL", `${formatUsd(metrics.pnlUsd)}  ${formatPct(metrics.pnlPct)}`, textX, landscape ? 250 : 840, pnlColor)}
      ${statBlock("TRADES", String(metrics.tradeCount), textX, landscape ? 340 : 920)}
      <text x="${textX}" y="${landscape ? 450 : 1000}" text-anchor="${landscape ? "start" : "middle"}" fill="#e2e8f0" font-size="22" font-family="Outfit, sans-serif">${escapeXml(title.punchline)}</text>
    `;
  } else if (variant === "usd") {
    body = `
      ${statBlock("YEARLY PROFIT / LOSS", formatUsd(metrics.pnlUsd), textX, landscape ? 270 : 850, pnlColor)}
      ${statBlock("TRADES", String(metrics.tradeCount), textX, landscape ? 370 : 930)}
    `;
  } else if (variant === "percent") {
    body = `
      ${statBlock("YEARLY RETURN", formatPct(metrics.pnlPct), textX, landscape ? 270 : 850, pnlColor)}
      ${statBlock("WIN RATE", metrics.winRate === null ? "n/a" : `${metrics.winRate.toFixed(1)}%`, textX, landscape ? 370 : 930)}
    `;
  } else if (variant === "degen") {
    body = `
      ${statBlock("TRADES", String(metrics.tradeCount), textX, landscape ? 250 : 840)}
      ${statBlock("AVG HOLD", formatHold(metrics.avgHoldSeconds), textX + (landscape ? 0 : 280), landscape ? 340 : 840)}
      ${statBlock("GRAVEYARD", String(metrics.graveyardCount), textX, landscape ? 430 : 920)}
      ${
        metrics.graveyard.length
          ? `<text x="${textX}" y="${landscape ? 522 : 1004}" fill="#e2e8f0" font-size="18" font-family="Outfit, sans-serif">${escapeXml(
              metrics.graveyard
                .slice(0, 3)
                .map((coin) => graveyardLabel(coin))
                .join(" · ")
                .slice(0, landscape ? 42 : 54),
            )}</text>`
          : ""
      }
    `;
  } else {
    body = `<text x="${landscape ? textX : width / 2}" y="${landscape ? 340 : 990}" text-anchor="${landscape ? "start" : "middle"}" fill="#e2e8f0" font-size="26" font-family="Outfit, sans-serif">${escapeXml(title.punchline)}</text>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <style>
      ${fontCss}
      text { font-family: Outfit, sans-serif; }
    </style>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#07070c"/>
      <stop offset="1" stop-color="#141428"/>
    </linearGradient>
    <linearGradient id="foil" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${foil}"/>
      <stop offset="0.5" stop-color="#ffffff"/>
      <stop offset="1" stop-color="${foil}"/>
    </linearGradient>
    <clipPath id="artClip">
      <rect x="${artX}" y="${artY}" width="${artSize}" height="${artSize}" rx="28"/>
    </clipPath>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <rect x="16" y="16" width="${width - 32}" height="${height - 32}" rx="28" fill="none" stroke="url(#foil)" stroke-width="6"/>
  <text x="48" y="58" fill="#94a3b8" font-size="18" font-family="Outfit, sans-serif">${BRAND_NAME.toUpperCase()}</text>
  <text x="${width - 48}" y="58" text-anchor="end" fill="${foil}" font-size="18" font-family="Outfit, sans-serif">${escapeXml(title.rarity.toUpperCase())}</text>
  <image href="${escapeXml(href)}" x="${artX}" y="${artY}" width="${artSize}" height="${artSize}" preserveAspectRatio="xMidYMid slice" clip-path="url(#artClip)"/>
  <rect x="${artX}" y="${artY}" width="${artSize}" height="${artSize}" rx="28" fill="none" stroke="url(#foil)" stroke-width="5"/>
  <text x="${landscape ? textX : width / 2}" y="${titleY}" text-anchor="${landscape ? "start" : "middle"}" fill="#f8fafc" font-size="${titleSize}" font-family="Bebas Neue, sans-serif">${escapeXml(title.title)}</text>
  ${body}
  <text x="48" y="${height - 36}" fill="#64748b" font-size="16" font-family="Outfit, sans-serif">${escapeXml(shortenAddress(metrics.address, 6))} · ${BRAND_DOMAIN}</text>
  <text x="${width - 48}" y="${height - 36}" text-anchor="end" fill="#64748b" font-size="16" font-family="Outfit, sans-serif">${escapeXml(metrics.windowLabel.slice(0, 48))}</text>
</svg>`;
}

export function shareCaption(result: RoastResult, url: string): string {
  const pnl = result.metrics.pnlUsd === null ? "PnL n/a" : formatUsdPlain(result.metrics.pnlUsd);
  return `My ${BRAND_NAME} roast: "${result.title.title}". ${result.title.punchline} ${pnl}. ${url}`;
}
