const SOL_MINT = "So11111111111111111111111111111111111111112";

const ALLOWED_PRICE_HOSTS = new Set([
  "api.coingecko.com",
  "lite-api.jup.ag",
  "api.jup.ag",
  "api.dexscreener.com",
]);

async function fetchJson(url: string, timeoutMs = 10000): Promise<unknown> {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || !ALLOWED_PRICE_HOSTS.has(parsed.hostname)) {
    throw new Error("Blocked price host");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
    if (!response.ok) throw new Error(`Price HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function getSolUsdPrice(): Promise<number | null> {
  try {
    const gecko = (await fetchJson(
      "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd",
    )) as { solana?: { usd?: number } };
    if (gecko.solana?.usd) return gecko.solana.usd;
  } catch {
    // fall through
  }
  try {
    const jup = (await fetchJson(`https://lite-api.jup.ag/price/v3?ids=${SOL_MINT}`)) as Record<
      string,
      { usdPrice?: number }
    >;
    return jup[SOL_MINT]?.usdPrice ?? null;
  } catch {
    return null;
  }
}

export interface TokenMarket {
  mint: string;
  symbol: string;
  name: string;
  priceUsd: number | null;
  liquidityUsd: number | null;
}

export async function getTokenMarkets(mints: string[]): Promise<Map<string, TokenMarket>> {
  const unique = [...new Set(mints)].slice(0, 60);
  const markets = new Map<string, TokenMarket>();
  if (unique.length === 0) return markets;

  try {
    const jup = (await fetchJson(`https://lite-api.jup.ag/price/v3?ids=${unique.join(",")}`)) as Record<
      string,
      { usdPrice?: number; liquidity?: number }
    >;
    for (const mint of unique) {
      const row = jup[mint];
      if (row?.usdPrice) {
        markets.set(mint, {
          mint,
          symbol: "",
          name: "",
          priceUsd: row.usdPrice,
          liquidityUsd: row.liquidity ?? null,
        });
      }
    }
  } catch {
    // continue to dexscreener
  }

  const missing = unique.filter((mint) => !markets.get(mint)?.symbol);
  for (let i = 0; i < missing.length; i += 10) {
    const batch = missing.slice(i, i + 10);
    try {
      const dex = (await fetchJson(`https://api.dexscreener.com/latest/dex/tokens/${batch.join(",")}`)) as {
        pairs?: Array<{
          chainId?: string;
          baseToken?: { address?: string; symbol?: string; name?: string };
          priceUsd?: string;
          liquidity?: { usd?: number };
        }>;
      };
      for (const pair of dex.pairs ?? []) {
        if (pair.chainId !== "solana" || !pair.baseToken?.address) continue;
        const mint = pair.baseToken.address;
        const price = pair.priceUsd ? Number(pair.priceUsd) : null;
        const existing = markets.get(mint);
        if (!existing || (pair.liquidity?.usd ?? 0) > (existing.liquidityUsd ?? 0)) {
          markets.set(mint, {
            mint,
            symbol: pair.baseToken.symbol || "",
            name: pair.baseToken.name || pair.baseToken.symbol || "",
            priceUsd: Number.isFinite(price) ? price : null,
            liquidityUsd: pair.liquidity?.usd ?? null,
          });
        }
      }
    } catch {
      // leave missing
    }
  }

  return markets;
}

export async function getTokenMetadata(mints: string[]): Promise<Map<string, { symbol: string; name: string }>> {
  const unique = [...new Set(mints)].slice(0, 60);
  const metadata = new Map<string, { symbol: string; name: string }>();
  if (unique.length === 0) return metadata;

  for (let i = 0; i < unique.length; i += 50) {
    const batch = unique.slice(i, i + 50);
    try {
      const rows = (await fetchJson(
        `https://lite-api.jup.ag/tokens/v2/search?query=${batch.join(",")}`,
      )) as Array<{ id?: string; symbol?: string; name?: string }>;
      for (const row of rows ?? []) {
        if (!row.id) continue;
        const symbol = row.symbol?.trim() ?? "";
        const name = row.name?.trim() ?? "";
        if (symbol || name) metadata.set(row.id, { symbol, name });
      }
    } catch {
      // leave unresolved mints for the shortened-address fallback
    }
  }

  return metadata;
}

export { SOL_MINT };
