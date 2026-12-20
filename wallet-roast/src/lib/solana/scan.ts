import { getSolUsdPrice, getTokenMarkets, getTokenMetadata, SOL_MINT, type TokenMarket } from "@/lib/solana/prices";
import { getOnChainTokenMetadata } from "@/lib/solana/metadata";
import { shortMint } from "@/lib/graveyard";
import { mapPool, rpcCall } from "@/lib/solana/rpc";
import type { GraveyardCoin, TradeHighlight, WalletMetrics } from "@/lib/types";

const TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const TOKEN_2022_PROGRAM = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const PUMP_PROGRAM = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P";
const YEAR_SECONDS = 365 * 24 * 60 * 60;
const MAX_SIGNATURES = 240;
const MAX_PARSED_TXS = 80;
const MAX_PRICED_HOLDINGS = 60;

interface SignatureInfo {
  signature: string;
  blockTime: number | null;
  err: unknown;
}

interface TokenBalance {
  mint: string;
  owner?: string;
  uiTokenAmount?: {
    uiAmount?: number | null;
    uiAmountString?: string;
    amount?: string;
    decimals?: number;
  };
}

interface ParsedTx {
  blockTime: number | null;
  meta: {
    err: unknown;
    fee: number;
    preBalances: number[];
    postBalances: number[];
    preTokenBalances?: TokenBalance[];
    postTokenBalances?: TokenBalance[];
  } | null;
  transaction: {
    message: {
      accountKeys: Array<string | { pubkey: string }>;
    };
  };
}

interface TokenAccount {
  pubkey: string;
  account: {
    data: {
      parsed?: {
        info?: {
          mint?: string;
          tokenAmount?: { uiAmount?: number | null; uiAmountString?: string };
        };
      };
    };
  };
}

interface SwapEvent {
  signature: string;
  time: number;
  mint: string;
  side: "buy" | "sell";
  tokenAmount: number;
  solAmount: number;
  pump: boolean;
}

interface Lot {
  amount: number;
  costSol: number;
  time: number;
}

const cache = new Map<string, { expires: number; metrics: WalletMetrics }>();

function accountKey(key: string | { pubkey: string }): string {
  return typeof key === "string" ? key : key.pubkey;
}

function tokenUiAmount(row: TokenBalance): number {
  const info = row.uiTokenAmount;
  if (!info) return 0;
  if (typeof info.uiAmount === "number" && Number.isFinite(info.uiAmount)) return info.uiAmount;
  if (info.uiAmountString && Number.isFinite(Number(info.uiAmountString))) return Number(info.uiAmountString);
  if (info.amount && typeof info.decimals === "number") return Number(info.amount) / 10 ** info.decimals;
  return 0;
}

function ownerTokenMap(balances: TokenBalance[] | undefined, owner: string): Map<string, number> {
  const map = new Map<string, number>();
  for (const row of balances ?? []) {
    if (row.owner && row.owner !== owner) continue;
    const amount = tokenUiAmount(row);
    map.set(row.mint, (map.get(row.mint) ?? 0) + amount);
  }
  return map;
}

async function collectSignatures(address: string, now: number): Promise<{ signatures: SignatureInfo[]; truncated: boolean }> {
  const signatures: SignatureInfo[] = [];
  let before: string | undefined;
  let truncated = false;

  while (signatures.length < MAX_SIGNATURES) {
    const batch = await rpcCall<SignatureInfo[]>("getSignaturesForAddress", [
      address,
      { limit: 100, ...(before ? { before } : {}) },
    ]);
    if (!batch.length) break;
    for (const item of batch) {
      if (item.blockTime && now - item.blockTime > YEAR_SECONDS) {
        return { signatures, truncated };
      }
      signatures.push(item);
      if (signatures.length >= MAX_SIGNATURES) {
        truncated = true;
        break;
      }
    }
    before = batch[batch.length - 1]?.signature;
    if (batch.length < 100) break;
  }

  return { signatures, truncated };
}

async function getParsedTx(signature: string): Promise<ParsedTx | null> {
  try {
    return await rpcCall<ParsedTx | null>("getTransaction", [
      signature,
      { encoding: "jsonParsed", maxSupportedTransactionVersion: 1 },
    ]);
  } catch {
    return null;
  }
}

async function getHoldings(address: string): Promise<Array<{ mint: string; amount: number }>> {
  const holdings: Array<{ mint: string; amount: number }> = [];
  for (const programId of [TOKEN_PROGRAM, TOKEN_2022_PROGRAM]) {
    try {
      const result = await rpcCall<{ value: TokenAccount[] }>("getTokenAccountsByOwner", [
        address,
        { programId },
        { encoding: "jsonParsed" },
      ]);
      for (const row of result.value ?? []) {
        const mint = row.account.data.parsed?.info?.mint;
        const tokenAmount = row.account.data.parsed?.info?.tokenAmount;
        const amount =
          typeof tokenAmount?.uiAmount === "number"
            ? tokenAmount.uiAmount
            : Number((tokenAmount as { uiAmountString?: string } | undefined)?.uiAmountString ?? 0);
        if (mint && amount > 0) holdings.push({ mint, amount });
      }
    } catch {
      // continue with whatever we have
    }
  }
  return holdings;
}

function parseSwaps(address: string, signature: string, tx: ParsedTx): { swaps: SwapEvent[]; feeSol: number; pump: boolean } {
  const feeSol = (tx.meta?.fee ?? 0) / 1e9;
  if (!tx.meta || tx.meta.err || !tx.blockTime) return { swaps: [], feeSol, pump: false };

  const keys = tx.transaction.message.accountKeys.map(accountKey);
  const ownerIndex = keys.indexOf(address);
  const preSol = ownerIndex >= 0 ? (tx.meta.preBalances[ownerIndex] ?? 0) / 1e9 : 0;
  const postSol = ownerIndex >= 0 ? (tx.meta.postBalances[ownerIndex] ?? 0) / 1e9 : 0;
  const solDelta = postSol - preSol;
  const pump = keys.includes(PUMP_PROGRAM);

  const pre = ownerTokenMap(tx.meta.preTokenBalances, address);
  const post = ownerTokenMap(tx.meta.postTokenBalances, address);
  const wsolDelta = (post.get(SOL_MINT) ?? 0) - (pre.get(SOL_MINT) ?? 0);
  const quoteDelta = solDelta + wsolDelta;
  const mints = new Set([...pre.keys(), ...post.keys()]);
  const swaps: SwapEvent[] = [];

  for (const mint of mints) {
    if (mint === SOL_MINT) continue;
    const delta = (post.get(mint) ?? 0) - (pre.get(mint) ?? 0);
    if (Math.abs(delta) < 1e-12) continue;
    if (delta > 0 && quoteDelta < -0.00001) {
      swaps.push({
        signature,
        time: tx.blockTime,
        mint,
        side: "buy",
        tokenAmount: delta,
        solAmount: Math.abs(quoteDelta),
        pump: pump || mint.toLowerCase().endsWith("pump"),
      });
    } else if (delta < 0 && quoteDelta > 0.00001) {
      swaps.push({
        signature,
        time: tx.blockTime,
        mint,
        side: "sell",
        tokenAmount: Math.abs(delta),
        solAmount: quoteDelta,
        pump: pump || mint.toLowerCase().endsWith("pump"),
      });
    }
  }

  return { swaps, feeSol, pump };
}

function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function symbolFor(mint: string, markets: Map<string, TokenMarket>): string {
  const symbol = markets.get(mint)?.symbol;
  return symbol && symbol.length > 0 ? symbol : shortMint(mint);
}

export async function scanWallet(address: string): Promise<WalletMetrics> {
  const cached = cache.get(address);
  if (cached && cached.expires > Date.now()) return cached.metrics;

  const now = Math.floor(Date.now() / 1000);
  const methodology = [
    "Read-only scan using public Solana RPC and public price APIs. No wallet connection.",
    "Graveyard coins are labeled from DexScreener, Jupiter token search, and on-chain Metaplex or Token-2022 metadata.",
    "PnL is estimated from parsed swaps in the scanned window using FIFO lots and current public prices.",
    "If history exceeds free RPC limits, metrics cover the scanned transactions only.",
  ];

  const [balanceResult, signaturePack, holdings, solUsdPrice] = await Promise.all([
    rpcCall<{ value: number }>("getBalance", [address]),
    collectSignatures(address, now),
    getHoldings(address),
    getSolUsdPrice(),
  ]);

  const resolvedSol = Number(balanceResult?.value ?? 0) / 1e9;

  const signatures = signaturePack.signatures.filter((item) => !item.err);
  const toParse = signatures.slice(0, MAX_PARSED_TXS);
  const parsed = await mapPool(toParse, 4, async (item) => ({
    signature: item.signature,
    tx: await getParsedTx(item.signature),
  }));

  const swaps: SwapEvent[] = [];
  let feeBurnSol = 0;
  let pumpSwaps = 0;
  const hourlyActivity = Array.from({ length: 24 }, () => 0);
  const times: number[] = [];

  for (const row of parsed) {
    if (!row.tx) continue;
    const parsedSwaps = parseSwaps(address, row.signature, row.tx);
    feeBurnSol += parsedSwaps.feeSol;
    if (row.tx.blockTime) {
      times.push(row.tx.blockTime);
      hourlyActivity[new Date(row.tx.blockTime * 1000).getUTCHours()] += 1;
    }
    for (const swap of parsedSwaps.swaps) {
      swaps.push(swap);
      if (swap.pump) pumpSwaps += 1;
    }
  }

  const pricedHoldingsList = holdings.slice(0, MAX_PRICED_HOLDINGS);
  const mints = [...new Set([...pricedHoldingsList.map((h) => h.mint), ...swaps.map((s) => s.mint)])];
  const markets = await getTokenMarkets(mints);

  const lots = new Map<string, Lot[]>();
  const closed: Array<{ mint: string; pnlSol: number; hold: number }> = [];
  const holdTimes: number[] = [];

  for (const swap of [...swaps].sort((a, b) => a.time - b.time)) {
    const queue = lots.get(swap.mint) ?? [];
    if (swap.side === "buy") {
      queue.push({ amount: swap.tokenAmount, costSol: swap.solAmount, time: swap.time });
      lots.set(swap.mint, queue);
      continue;
    }
    let remaining = swap.tokenAmount;
    const proceeds = swap.solAmount;
    let cost = 0;
    let openedAt: number | null = null;
    while (remaining > 1e-12 && queue.length) {
      const lot = queue[0];
      const take = Math.min(lot.amount, remaining);
      const portion = take / lot.amount;
      cost += lot.costSol * portion;
      openedAt = openedAt ?? lot.time;
      lot.amount -= take;
      lot.costSol -= lot.costSol * portion;
      remaining -= take;
      if (lot.amount <= 1e-12) queue.shift();
    }
    lots.set(swap.mint, queue);
    if (openedAt) {
      const hold = Math.max(0, swap.time - openedAt);
      holdTimes.push(hold);
      closed.push({ mint: swap.mint, pnlSol: proceeds - cost, hold });
    }
  }

  let unrealizedSol = 0;
  let pricedHoldings = 0;
  for (const [mint, queue] of lots) {
    const amount = queue.reduce((sum, lot) => sum + lot.amount, 0);
    const cost = queue.reduce((sum, lot) => sum + lot.costSol, 0);
    const price = markets.get(mint)?.priceUsd;
    if (amount > 0 && price && solUsdPrice) {
      unrealizedSol += (amount * price) / solUsdPrice - cost;
      pricedHoldings += 1;
    }
  }

  const realizedSol = closed.reduce((sum, trade) => sum + trade.pnlSol, 0);
  const pnlSol = closed.length || pricedHoldings ? realizedSol + unrealizedSol : null;
  const pnlUsd = pnlSol !== null && solUsdPrice ? pnlSol * solUsdPrice : null;
  const capitalSol = swaps.filter((s) => s.side === "buy").reduce((sum, s) => sum + s.solAmount, 0);
  const pnlPct = pnlSol !== null && capitalSol > 0 ? (pnlSol / capitalSol) * 100 : null;

  const wins = closed.filter((trade) => trade.pnlSol > 0).length;
  const winRate = closed.length ? (wins / closed.length) * 100 : null;

  const ranked = [...closed].sort((a, b) => b.pnlSol - a.pnlSol);
  const best = ranked[0];
  const worst = ranked[ranked.length - 1];
  const toHighlight = (trade: typeof best | undefined, side: "win" | "loss"): TradeHighlight | null => {
    if (!trade) return null;
    return {
      mint: trade.mint,
      symbol: symbolFor(trade.mint, markets),
      pnlSol: trade.pnlSol,
      pnlUsd: solUsdPrice ? trade.pnlSol * solUsdPrice : null,
      side,
    };
  };

  const graveyard: GraveyardCoin[] = [];
  let dustCount = 0;
  let portfolioUsd = solUsdPrice ? resolvedSol * solUsdPrice : null;
  for (const holding of pricedHoldingsList) {
    const market = markets.get(holding.mint);
    const checked = markets.has(holding.mint) || mints.includes(holding.mint);
    const valueUsd = market?.priceUsd != null ? holding.amount * market.priceUsd : null;
    if (valueUsd !== null && portfolioUsd !== null) portfolioUsd += valueUsd;
    if (valueUsd !== null && valueUsd < 1) dustCount += 1;
    const dead =
      checked &&
      (valueUsd === null ||
        valueUsd < 1 ||
        (market?.liquidityUsd !== null && market?.liquidityUsd !== undefined && market.liquidityUsd < 500) ||
        (market?.priceUsd !== null && market?.priceUsd !== undefined && market.priceUsd < 0.000001));
    if (dead) {
      graveyard.push({
        mint: holding.mint,
        symbol: market?.symbol || "",
        name: market?.name || "",
        amount: holding.amount,
        valueUsd,
        reason:
          valueUsd === null
            ? "No public price"
            : valueUsd < 1
              ? "Near-zero value"
              : "Thin or missing liquidity",
      });
    }
  }
  const unresolved = graveyard
    .filter((coin) => !coin.symbol || !coin.name)
    .map((coin) => coin.mint);
  if (unresolved.length > 0) {
    const metadata = await getTokenMetadata(unresolved);
    for (const coin of graveyard) {
      const row = metadata.get(coin.mint);
      if (!coin.symbol && row?.symbol) coin.symbol = row.symbol;
      if (!coin.name && row?.name) coin.name = row.name;
    }
  }
  const stillMissing = graveyard
    .filter((coin) => !coin.symbol || !coin.name)
    .map((coin) => coin.mint);
  if (stillMissing.length > 0) {
    const onChain = await getOnChainTokenMetadata(stillMissing);
    for (const coin of graveyard) {
      const row = onChain.get(coin.mint);
      if (!coin.symbol && row?.symbol) coin.symbol = row.symbol;
      if (!coin.name && row?.name) coin.name = row.name;
    }
  }
  for (const coin of graveyard) {
    if (!coin.symbol) coin.symbol = shortMint(coin.mint);
    if (!coin.name) coin.name = coin.symbol;
  }
  if (holdings.length > pricedHoldingsList.length) {
    methodology.push(
      `Wallet holds ${holdings.length} token accounts. Graveyard and dust counts are based on the first ${pricedHoldingsList.length} accounts checked against public prices.`,
    );
  }

  const nightCount = hourlyActivity.slice(0, 6).reduce((sum, n) => sum + n, 0);
  const totalHours = hourlyActivity.reduce((sum, n) => sum + n, 0);
  const peakHourUtc = totalHours
    ? hourlyActivity.indexOf(Math.max(...hourlyActivity))
    : null;

  const windowStart = times.length ? Math.min(...times) : signatures.at(-1)?.blockTime ?? null;
  const windowEnd = times.length ? Math.max(...times) : signatures[0]?.blockTime ?? null;
  const historyTruncated = signaturePack.truncated || signatures.length > toParse.length;
  const windowLabel = historyTruncated
    ? `Based on last ${toParse.length} parsed transactions / ${signatures.length} signatures in the 12-month window`
    : signatures.length
      ? `Based on ${signatures.length} signatures in the 12-month window`
      : "No transactions found in the 12-month window";

  const tradeCount = swaps.length;
  const metrics: WalletMetrics = {
    address,
    solBalance: resolvedSol,
    solUsdPrice,
    portfolioUsd,
    pnlUsd,
    pnlPct,
    pnlSol,
    tradeCount,
    winRate,
    avgHoldSeconds: median(holdTimes),
    bestTrade: toHighlight(best, "win"),
    worstTrade: worst && worst !== best ? toHighlight(worst, "loss") : toHighlight(worst, worst && worst.pnlSol >= 0 ? "win" : "loss"),
    graveyardCount: graveyard.length,
    graveyard: graveyard.slice(0, 12),
    nightRatio: totalHours ? nightCount / totalHours : null,
    peakHourUtc,
    hourlyActivity,
    feeBurnSol,
    tokenDiversity: holdings.length,
    dustCount,
    pumpRatio: tradeCount ? pumpSwaps / tradeCount : null,
    scannedTxCount: parsed.filter((row) => row.tx).length,
    signatureCount: signatures.length,
    windowLabel,
    windowStart,
    windowEnd,
    historyTruncated,
    pricedTradeCoverage: swaps.length ? closed.length / Math.max(1, swaps.filter((s) => s.side === "sell").length) : null,
    isEmpty: signatures.length === 0 && resolvedSol === 0 && holdings.length === 0,
    isLowActivity: tradeCount <= 1 && signatures.length <= 3,
    methodology,
  };

  cache.set(address, { expires: Date.now() + 8 * 60 * 1000, metrics });
  return metrics;
}

export function clearScanCache() {
  cache.clear();
}
