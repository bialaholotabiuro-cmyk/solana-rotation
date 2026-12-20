import type { GraveyardCoin } from "@/lib/types";

function usable(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return null;
  if (trimmed === "Unknown token") return null;
  if (trimmed.includes("…") || trimmed.includes("...")) return null;
  return trimmed;
}

export function shortMint(mint: string): string {
  if (mint.length <= 10) return mint;
  return `${mint.slice(0, 4)}…${mint.slice(-4)}`;
}

export function graveyardLabel(coin: Pick<GraveyardCoin, "mint" | "symbol" | "name">): string {
  const symbol = usable(coin.symbol);
  const name = usable(coin.name);
  const ticker = symbol ? `$${symbol.replace(/^\$/, "")}` : null;
  if (ticker && name && name.toLowerCase() !== symbol?.toLowerCase()) return `${ticker} · ${name}`;
  if (ticker) return ticker;
  if (name) return name;
  return shortMint(coin.mint);
}
