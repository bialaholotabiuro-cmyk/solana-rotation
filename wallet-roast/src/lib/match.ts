import { TITLES } from "@/lib/art/render";
import type { RoastBadge, RoastTitle, WalletMetrics } from "@/lib/types";

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function has(title: RoastTitle, tag: string): boolean {
  return title.tags.includes(tag);
}

function scoreTitle(title: RoastTitle, metrics: WalletMetrics): number {
  let score = 0;
  const pnl = metrics.pnlUsd ?? 0;
  const win = metrics.winRate ?? 0;
  const hold = metrics.avgHoldSeconds ?? 0;
  const night = metrics.nightRatio ?? 0;
  const pump = metrics.pumpRatio ?? 0;
  const trades = metrics.tradeCount;

  if (metrics.isEmpty || metrics.isLowActivity) {
    if (title.category === "newcomer") score += 40;
    else score -= 25;
  } else if (title.category === "newcomer") {
    score -= 30;
  }

  if (metrics.isEmpty && has(title, "empty")) score += 50;
  if (metrics.solBalance > 0 && metrics.solBalance < 0.01 && metrics.tradeCount === 0 && title.id === "tiny-sol-dreamer") {
    score += 80;
  }
  if (metrics.tradeCount === 0 && metrics.signatureCount === 0 && title.id === "zero-trades-zero-losses") score += 70;
  if (metrics.tradeCount === 0 && title.id === "ghost-wallet" && metrics.solBalance === 0) score += 60;
  if (metrics.tradeCount === 0 && title.id === "touch-grass-champion") score += 35;

  if (has(title, "profit") && pnl > 0) score += 28 + Math.min(20, pnl / 50);
  if (has(title, "profit") && pnl <= 0) score -= 30;
  if (has(title, "loss") && pnl < 0) score += 18 + Math.min(20, Math.abs(pnl) / 40);
  if (has(title, "heavy") && pnl < -250) score += 16;
  if (has(title, "win") && win >= 55) score += 16;
  if (has(title, "win") && win < 40) score -= 10;

  if (has(title, "paper") && hold > 0 && hold < 15 * 60) score += 18;
  if (has(title, "sniper") && hold > 0 && hold < 120) score += 22;
  if (has(title, "hold") && hold > 6 * 3600) score += 14;
  if (has(title, "hold") && hold > 0 && hold < 10 * 60) score -= 8;

  if (has(title, "night") && night >= 0.35) score += 20;
  if (has(title, "day") && metrics.peakHourUtc !== null && metrics.peakHourUtc >= 11 && metrics.peakHourUtc <= 16) score += 12;
  if (title.id === "three-am-chart-staring" && metrics.peakHourUtc === 3) score += 24;
  if (title.id === "wojak-at-3-am" && (metrics.peakHourUtc === 3 || night >= 0.3)) score += 18;

  if (has(title, "graveyard") && metrics.graveyardCount >= 4) score += 16 + Math.min(16, metrics.graveyardCount);
  if (has(title, "dust") && metrics.dustCount >= 5) score += 14;
  if (has(title, "diversity") && metrics.tokenDiversity >= 12) score += 14;
  if (has(title, "concentration") && metrics.tokenDiversity > 0 && metrics.tokenDiversity <= 2) score += 16;
  if (has(title, "pump") && pump >= 0.35) score += 20;
  if (has(title, "fees") && metrics.feeBurnSol >= 0.05) score += 12 + Math.min(12, metrics.feeBurnSol * 20);
  if (has(title, "trades") && trades >= 12) score += 10;
  if (has(title, "few") && trades <= 2) score += 16;
  if (has(title, "fomo") && trades >= 8 && (metrics.pnlUsd ?? 0) <= 0) score += 10;
  if (has(title, "top") && (metrics.winRate ?? 50) < 45) score += 8;
  if (has(title, "whale") && metrics.solBalance >= 50) score += 18;
  if (has(title, "size") && trades >= 4 && metrics.solBalance >= 5) score += 8;
  if (has(title, "rug") && metrics.graveyardCount >= 6) score += 12;
  if (has(title, "cursed") && pnl < 0 && metrics.graveyardCount >= 3) score += 14;
  if (has(title, "best") && (metrics.bestTrade?.pnlUsd ?? 0) > 100) score += 16;
  if (has(title, "exit") && pnl > 0 && (metrics.avgHoldSeconds ?? 0) < 86400) score += 10;
  if (has(title, "roundtrip") && pnl < 0 && trades >= 6) score += 8;
  if (has(title, "meme-token") && metrics.graveyard.some((coin) => /cat|dog|ai|gpt|inu|pepe/i.test(`${coin.symbol} ${coin.name}`))) {
    score += 18;
  }

  if (title.category === "flex" && pnl <= 0) score -= 40;
  if (title.category === "flex" && pnl > 0 && win >= 50) score += 12;
  if (title.rarity === "Legendary" && !(pnl > 50 && win >= 55)) score -= 8;
  if (title.rarity === "Cursed" && pnl >= 0) score -= 12;

  return score;
}

export function matchRoast(metrics: WalletMetrics): RoastTitle {
  const ranked = TITLES.map((title) => ({
    title,
    score: scoreTitle(title, metrics),
    tie: hashString(`${metrics.address}:${title.id}`),
  })).sort((a, b) => b.score - a.score || a.tie - b.tie);

  return ranked[0].title;
}

export function buildCommentary(title: RoastTitle, metrics: WalletMetrics): string {
  const bits = [title.commentary];
  if (metrics.pnlUsd !== null) {
    bits.push(
      metrics.pnlUsd >= 0
        ? `Scanned window PnL printed ${metrics.pnlUsd >= 0 ? "+" : ""}$${metrics.pnlUsd.toFixed(2)}.`
        : `Scanned window PnL printed -$${Math.abs(metrics.pnlUsd).toFixed(2)}.`,
    );
  } else {
    bits.push("USD PnL could not be fully priced from public markets, so the roast leans on activity, holdings, and fees.");
  }
  bits.push(metrics.windowLabel + ".");
  return bits.join(" ");
}

export function buildBadges(metrics: WalletMetrics): RoastBadge[] {
  const badges: RoastBadge[] = [];
  if (metrics.nightRatio !== null && metrics.nightRatio >= 0.35) badges.push({ id: "night", label: "Night Shift" });
  if (metrics.graveyardCount >= 3) badges.push({ id: "graveyard", label: `${metrics.graveyardCount} Graveyard Bags` });
  if (metrics.avgHoldSeconds !== null && metrics.avgHoldSeconds < 15 * 60) badges.push({ id: "paper", label: "Paper Hands Clock" });
  if (metrics.avgHoldSeconds !== null && metrics.avgHoldSeconds > 6 * 3600) badges.push({ id: "diamond", label: "Long Hold" });
  if (metrics.feeBurnSol >= 0.02) badges.push({ id: "fees", label: "Fee Donor" });
  if ((metrics.pumpRatio ?? 0) >= 0.3) badges.push({ id: "pump", label: "Pump.fun Regular" });
  if ((metrics.winRate ?? 0) >= 55) badges.push({ id: "win", label: "Win Rate Flex" });
  if (metrics.tradeCount === 0) badges.push({ id: "clean", label: "No Swaps Found" });
  if (metrics.historyTruncated) badges.push({ id: "window", label: "Partial History" });
  if (metrics.dustCount >= 5) badges.push({ id: "dust", label: "Dust Museum" });
  return badges.slice(0, 4);
}
