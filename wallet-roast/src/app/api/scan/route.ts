import { NextRequest, NextResponse } from "next/server";
import { matchRoast, buildBadges, buildCommentary } from "@/lib/match";
import { scanWallet } from "@/lib/solana/scan";
import { isValidSolanaAddress, normalizeWalletInput } from "@/lib/validate";
import type { RoastResult } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT = 12;
const SCAN_TIMEOUT_MS = 45_000;
const MAX_CONCURRENT_SCANS = 3;
const RESULT_TTL_MS = 8 * 60 * 1000;

const hits = new Map<string, number[]>();
const resultCache = new Map<string, { expires: number; result: RoastResult }>();
let activeScans = 0;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 2000) {
    for (const [key, stamps] of hits) {
      const recent = stamps.filter((stamp) => now - stamp < RATE_WINDOW_MS);
      if (recent.length === 0) hits.delete(key);
      else hits.set(key, recent);
    }
  }
  const recent = (hits.get(ip) ?? []).filter((stamp) => now - stamp < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Scan timed out")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function buildResult(wallet: string): Promise<RoastResult> {
  const cached = resultCache.get(wallet);
  if (cached && cached.expires > Date.now()) return cached.result;

  const metrics = await scanWallet(wallet);
  const title = matchRoast(metrics);
  const result: RoastResult = {
    metrics,
    title,
    commentary: buildCommentary(title, metrics),
    badges: buildBadges(metrics),
    sharePath: `/wallet/${wallet}`,
  };
  resultCache.set(wallet, { expires: Date.now() + RESULT_TTL_MS, result });
  return result;
}

export async function GET(request: NextRequest) {
  const wallet = normalizeWalletInput(request.nextUrl.searchParams.get("wallet") ?? "");
  if (!isValidSolanaAddress(wallet)) {
    return NextResponse.json({ error: "Enter a valid Solana wallet address." }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many scans from this network. Try again in a few minutes." }, { status: 429 });
  }

  const cached = resultCache.get(wallet);
  if (cached && cached.expires > Date.now()) {
    return NextResponse.json(cached.result);
  }

  if (activeScans >= MAX_CONCURRENT_SCANS) {
    return NextResponse.json(
      { error: "The scanner is busy with other wallets. Try again in a moment." },
      { status: 503 },
    );
  }

  activeScans += 1;
  try {
    const result = await withTimeout(buildResult(wallet), SCAN_TIMEOUT_MS);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "The chain scan hit a public RPC limit or timeout. Try again in a moment." },
      { status: 502 },
    );
  } finally {
    activeScans = Math.max(0, activeScans - 1);
  }
}
