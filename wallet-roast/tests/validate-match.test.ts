import test from "node:test";
import assert from "node:assert/strict";
import { matchRoast } from "../src/lib/match";
import { isValidSolanaAddress } from "../src/lib/validate";
import type { WalletMetrics } from "../src/lib/types";

function metrics(partial: Partial<WalletMetrics>): WalletMetrics {
  return {
    address: "8deJ9xeUvXSJwicYptA9mHsU2rN2pDx37KWzkDkEXhU6",
    solBalance: 1,
    solUsdPrice: 60,
    portfolioUsd: 60,
    pnlUsd: -40,
    pnlPct: -20,
    pnlSol: -0.6,
    tradeCount: 12,
    winRate: 30,
    avgHoldSeconds: 400,
    bestTrade: null,
    worstTrade: null,
    graveyardCount: 2,
    graveyard: [],
    nightRatio: 0.2,
    peakHourUtc: 14,
    hourlyActivity: Array.from({ length: 24 }, () => 0),
    feeBurnSol: 0.01,
    tokenDiversity: 4,
    dustCount: 1,
    pumpRatio: 0.1,
    scannedTxCount: 20,
    signatureCount: 20,
    windowLabel: "Based on 20 signatures in the 12-month window",
    windowStart: 1,
    windowEnd: 2,
    historyTruncated: false,
    pricedTradeCoverage: 1,
    isEmpty: false,
    isLowActivity: false,
    methodology: [],
    ...partial,
  };
}

test("wallet validation accepts real addresses and rejects junk", () => {
  assert.equal(isValidSolanaAddress("8deJ9xeUvXSJwicYptA9mHsU2rN2pDx37KWzkDkEXhU6"), true);
  assert.equal(isValidSolanaAddress("4aS5XtPGPfyuPwbCpsj4wj4c4pB48HKTKns6DRnJP2q7"), true);
  assert.equal(isValidSolanaAddress("not-a-wallet"), false);
  assert.equal(isValidSolanaAddress("0xabc"), false);
  assert.equal(isValidSolanaAddress(""), false);
});

test("empty wallets map to newcomer roasts", () => {
  const title = matchRoast(
    metrics({
      address: "4aS5XtPGPfyuPwbCpsj4wj4c4pB48HKTKns6DRnJP2q7",
      solBalance: 0,
      tradeCount: 0,
      signatureCount: 0,
      isEmpty: true,
      isLowActivity: true,
      pnlUsd: null,
      pnlPct: null,
      pnlSol: null,
    }),
  );
  assert.equal(title.category, "newcomer");
});

test("matching is deterministic for the same wallet and metrics", () => {
  const sample = metrics({ nightRatio: 0.5, peakHourUtc: 3, tradeCount: 18 });
  assert.equal(matchRoast(sample).id, matchRoast(sample).id);
});

test("profitable wallets can land on flex titles", () => {
  const title = matchRoast(
    metrics({
      pnlUsd: 420,
      pnlPct: 80,
      pnlSol: 7,
      winRate: 70,
      tradeCount: 20,
      solBalance: 80,
    }),
  );
  assert.equal(title.category, "flex");
});
