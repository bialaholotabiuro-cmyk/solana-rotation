import { NextRequest, NextResponse } from "next/server";
import { matchRoast, buildBadges, buildCommentary } from "@/lib/match";
import { scanWallet } from "@/lib/solana/scan";
import { isValidSolanaAddress, normalizeWalletInput } from "@/lib/validate";
import type { RoastResult } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (hits.get(ip) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= 12) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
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

  try {
    const metrics = await scanWallet(wallet);
    const title = matchRoast(metrics);
    const result: RoastResult = {
      metrics,
      title,
      commentary: buildCommentary(title, metrics),
      badges: buildBadges(metrics),
      sharePath: `/wallet/${wallet}`,
    };
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Scan failed";
    return NextResponse.json(
      { error: "The chain scan hit a public RPC limit or timeout. Try again in a moment.", detail: message },
      { status: 502 },
    );
  }
}
