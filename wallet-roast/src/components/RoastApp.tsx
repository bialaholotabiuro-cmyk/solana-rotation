"use client";

import { useEffect, useMemo, useState } from "react";
import { RoastArt } from "@/components/RoastArt";
import { RoastDex } from "@/components/RoastDex";
import { ShareModal } from "@/components/ShareModal";
import { DEMO_WALLETS, LOADING_STEPS } from "@/lib/demo";
import { renderCardPng } from "@/lib/exportPng";
import { formatHold, formatHour, formatPct, formatSol, formatUsd, formatUsdPlain } from "@/lib/format";
import { copyPng, downloadBlob } from "@/lib/share";
import { BRAND_DOMAIN, BRAND_NAME } from "@/lib/brand";
import { graveyardLabel } from "@/lib/graveyard";
import { isValidSolanaAddress, shortenAddress } from "@/lib/validate";
import type { CardAspect, CardVariant, RoastResult } from "@/lib/types";

const VARIANTS: Array<{ id: CardVariant; label: string }> = [
  { id: "classic", label: "Classic Full Roast" },
  { id: "usd", label: "USD PnL Card" },
  { id: "percent", label: "Percent PnL Card" },
  { id: "degen", label: "Degen Activity Card" },
  { id: "meme", label: "Pure Meme Card" },
];

export function RoastApp({ initialWallet = "" }: { initialWallet?: string }) {
  const [wallet, setWallet] = useState(initialWallet);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RoastResult | null>(null);
  const [variant, setVariant] = useState<CardVariant>("classic");
  const [aspect, setAspect] = useState<CardAspect>("landscape");
  const [shareOpen, setShareOpen] = useState(false);
  const [dexOpen, setDexOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(true);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!loading) return;
    const timer = setInterval(() => setStep((value) => (value + 1) % LOADING_STEPS.length), 1400);
    return () => clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    if (initialWallet && isValidSolanaAddress(initialWallet)) {
      void scan(initialWallet);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialWallet]);

  async function scan(address = wallet) {
    const next = address.trim();
    if (!isValidSolanaAddress(next)) {
      setError("Enter a valid Solana wallet address.");
      return;
    }
    setWallet(next);
    setLoading(true);
    setError(null);
    setStep(0);
    try {
      const response = await fetch(`/api/scan?wallet=${encodeURIComponent(next)}`);
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Scan failed");
      setResult(json as RoastResult);
      window.history.replaceState(null, "", `/wallet/${next}`);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  }

  const pnlColor = useMemo(() => {
    if (!result || result.metrics.pnlUsd === null) return "text-slate-200";
    return result.metrics.pnlUsd >= 0 ? "text-emerald-300" : "text-rose-300";
  }, [result]);

  async function downloadActive() {
    if (!result) return;
    const blob = await renderCardPng(result, variant, aspect);
    downloadBlob(blob, `mywalletrank-${result.metrics.address.slice(0, 6)}.png`);
    setToast("PNG downloaded");
  }

  async function copyActive() {
    if (!result) return;
    const blob = await renderCardPng(result, variant, aspect);
    const ok = await copyPng(blob);
    setToast(ok ? "Image copied" : "Could not copy image");
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-emerald-300">Read-only · no wallet connect</p>
          <h1 className="font-[Bebas_Neue] text-6xl leading-none sm:text-7xl">{BRAND_NAME}</h1>
          <p className="mt-1 text-sm uppercase tracking-[0.22em] text-slate-400">{BRAND_DOMAIN}</p>
          <p className="mt-2 max-w-2xl text-slate-300">
            Paste any public Solana address. We scan the chain, never ask you to connect a wallet, and mint a shareable roast card.
          </p>
        </div>
        <button className="rounded-full border border-white/15 px-4 py-2" onClick={() => setDexOpen(true)}>
          Open Roast Dex
        </button>
      </header>

      <section className="foil rounded-3xl p-4 sm:p-6">
        <label className="mb-2 block text-sm text-slate-300">Solana wallet address</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={wallet}
            onChange={(event) => setWallet(event.target.value)}
            placeholder="Paste a base58 public key"
            className="flex-1 rounded-2xl border border-white/10 bg-black/30 px-4 py-3"
          />
          <button className="rounded-2xl bg-emerald-400 px-5 py-3 font-semibold text-black" onClick={() => scan()} disabled={loading}>
            {loading ? "Scanning..." : "Roast wallet"}
          </button>
        </div>
        <p className="mt-3 text-sm text-emerald-200">You never connect a wallet. This is a public-key lookup only.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {DEMO_WALLETS.map((demo) => (
            <button
              key={demo.address}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm"
              onClick={() => scan(demo.address)}
            >
              {demo.label}
            </button>
          ))}
        </div>
      </section>

      {loading && (
        <section className="foil mt-6 rounded-3xl p-6">
          <p className="font-[Bebas_Neue] text-4xl">{LOADING_STEPS[step]}</p>
          <p className="mt-2 text-slate-400">Public RPCs can be slow. We cache scans and fall back across endpoints.</p>
        </section>
      )}

      {error && <p className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-rose-100">{error}</p>}

      {result && (
        <>
          <section className="mt-6 grid items-start gap-4 lg:grid-cols-[1.4fr_0.8fr]">
            <article className={`foil h-fit overflow-hidden rounded-[28px] p-4 ${aspect === "square" || variant === "meme" ? "mx-auto w-full max-w-[640px]" : ""}`}>
              <div className="mb-3 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-slate-400">
                <span>{BRAND_NAME}</span>
                <span>{result.title.rarity}</span>
              </div>
              <div className={`grid gap-4 ${aspect === "landscape" && variant !== "meme" ? "md:grid-cols-[1.15fr_0.85fr]" : ""}`}>
                <RoastArt
                  titleId={result.title.id}
                  title={result.title.title}
                  rarity={result.title.rarity}
                  className={variant === "meme" || aspect === "square" ? "mx-auto w-full" : ""}
                />
                <div className="flex flex-col justify-center">
                  <h2 className="font-[Bebas_Neue] text-5xl leading-none sm:text-6xl">{result.title.title}</h2>
                  {variant === "classic" && (
                    <>
                      <p className={`mt-4 font-[Bebas_Neue] text-4xl ${pnlColor}`}>
                        {formatUsd(result.metrics.pnlUsd)} · {formatPct(result.metrics.pnlPct)}
                      </p>
                      <p className="mt-2 text-slate-300">{result.metrics.tradeCount} trades</p>
                      <p className="mt-3 text-lg text-slate-200">{result.title.punchline}</p>
                    </>
                  )}
                  {variant === "usd" && (
                    <>
                      <p className={`mt-4 font-[Bebas_Neue] text-6xl ${pnlColor}`}>{formatUsd(result.metrics.pnlUsd)}</p>
                      <p className="mt-2 text-slate-300">{result.metrics.tradeCount} trades</p>
                    </>
                  )}
                  {variant === "percent" && (
                    <>
                      <p className={`mt-4 font-[Bebas_Neue] text-6xl ${pnlColor}`}>{formatPct(result.metrics.pnlPct)}</p>
                      <p className="mt-2 text-slate-300">Win rate {result.metrics.winRate === null ? "n/a" : `${result.metrics.winRate.toFixed(1)}%`}</p>
                    </>
                  )}
                  {variant === "degen" && (
                    <>
                      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                        <div><p className="text-xs text-slate-400">Trades</p><p className="font-[Bebas_Neue] text-4xl">{result.metrics.tradeCount}</p></div>
                        <div><p className="text-xs text-slate-400">Avg hold</p><p className="font-[Bebas_Neue] text-4xl">{formatHold(result.metrics.avgHoldSeconds)}</p></div>
                        <div><p className="text-xs text-slate-400">Graveyard</p><p className="font-[Bebas_Neue] text-4xl">{result.metrics.graveyardCount}</p></div>
                      </div>
                      {result.metrics.graveyard.length > 0 && (
                        <p className="mt-3 text-sm text-slate-300">
                          {result.metrics.graveyard.slice(0, 3).map((coin) => graveyardLabel(coin)).join(" · ")}
                        </p>
                      )}
                    </>
                  )}
                  {variant === "meme" && <p className="mt-4 text-xl text-slate-200">{result.title.punchline}</p>}
                  <p className="mt-4 text-sm text-slate-400">{shortenAddress(result.metrics.address, 6)} · {BRAND_DOMAIN}</p>
                </div>
              </div>
            </article>

            <aside className="foil rounded-3xl p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Card formats</p>
              <div className="mt-3 grid gap-2">
                {VARIANTS.map((item) => (
                  <button
                    key={item.id}
                    className={`rounded-2xl px-3 py-3 text-left ${variant === item.id ? "bg-emerald-400 text-black" : "bg-white/6"}`}
                    onClick={() => setVariant(item.id)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <button className={`flex-1 rounded-2xl px-3 py-2 ${aspect === "landscape" ? "bg-white text-black" : "bg-white/8"}`} onClick={() => setAspect("landscape")}>
                  X Landscape
                </button>
                <button className={`flex-1 rounded-2xl px-3 py-2 ${aspect === "square" ? "bg-white text-black" : "bg-white/8"}`} onClick={() => setAspect("square")}>
                  Square
                </button>
              </div>
              <div className="mt-4 grid gap-2">
                <button className="rounded-2xl bg-white px-4 py-3 font-semibold text-black" onClick={() => setShareOpen(true)}>
                  Share
                </button>
                <button className="rounded-2xl bg-white/8 px-4 py-3" onClick={downloadActive}>
                  Download PNG
                </button>
                <button className="rounded-2xl bg-white/8 px-4 py-3" onClick={copyActive}>
                  Copy Image
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {result.badges.map((badge) => (
                  <span key={badge.id} className="rounded-full border border-white/10 px-3 py-1 text-xs">
                    {badge.label}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-sm text-slate-300">{result.commentary}</p>
            </aside>
          </section>

          <section className="foil mt-6 rounded-3xl p-5">
            <button className="mb-4 font-[Bebas_Neue] text-4xl" onClick={() => setDetailsOpen((value) => !value)}>
              Full scan breakdown {detailsOpen ? "−" : "+"}
            </button>
            {detailsOpen && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <Stat label="SOL balance" value={formatSol(result.metrics.solBalance).replace("+", "")} />
                  <Stat label="Yearly PnL" value={`${formatUsd(result.metrics.pnlUsd)} / ${formatPct(result.metrics.pnlPct)} / ${formatSol(result.metrics.pnlSol)}`} />
                  <Stat label="Trades" value={String(result.metrics.tradeCount)} />
                  <Stat label="Win rate" value={result.metrics.winRate === null ? "n/a" : `${result.metrics.winRate.toFixed(1)}%`} />
                  <Stat label="Avg hold" value={formatHold(result.metrics.avgHoldSeconds)} />
                  <Stat label="Fee burn" value={`${result.metrics.feeBurnSol.toFixed(4)} SOL`} />
                  <Stat label="Token diversity" value={String(result.metrics.tokenDiversity)} />
                  <Stat label="Dust count" value={String(result.metrics.dustCount)} />
                  <Stat label="Pump ratio" value={result.metrics.pumpRatio === null ? "n/a" : `${Math.round(result.metrics.pumpRatio * 100)}%`} />
                  <Stat label="Night ratio" value={result.metrics.nightRatio === null ? "n/a" : `${Math.round(result.metrics.nightRatio * 100)}%`} />
                  <Stat label="Peak hour" value={formatHour(result.metrics.peakHourUtc)} />
                  <Stat label="Graveyard" value={String(result.metrics.graveyardCount)} />
                </div>
                <div>
                  <h3 className="font-[Bebas_Neue] text-3xl">Best / worst trade</h3>
                  <p className="text-sm text-slate-300">Best: {result.metrics.bestTrade ? `${result.metrics.bestTrade.symbol} ${formatUsdPlain(result.metrics.bestTrade.pnlUsd)}` : "n/a"}</p>
                  <p className="text-sm text-slate-300">Worst: {result.metrics.worstTrade ? `${result.metrics.worstTrade.symbol} ${formatUsdPlain(result.metrics.worstTrade.pnlUsd)}` : "n/a"}</p>
                  <h3 className="mt-4 font-[Bebas_Neue] text-3xl">Wallet Graveyard</h3>
                  {result.metrics.graveyard.length === 0 ? (
                    <p className="text-sm text-slate-400">No dead bags found in current token accounts.</p>
                  ) : (
                    <ul className="mt-2 space-y-1 text-sm text-slate-300">
                      {result.metrics.graveyard.map((coin) => (
                        <li key={coin.mint}>{graveyardLabel(coin)} · {coin.reason}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="md:col-span-2">
                  <h3 className="font-[Bebas_Neue] text-3xl">Trading hours (UTC)</h3>
                  <div className="mt-3 flex h-28 items-end gap-1">
                    {result.metrics.hourlyActivity.map((count, hour) => (
                      <div key={hour} className="flex-1 rounded-t bg-emerald-400/70" style={{ height: `${Math.max(6, count * 12)}px` }} title={`${hour}:00 · ${count}`} />
                    ))}
                  </div>
                  <h3 className="mt-4 font-[Bebas_Neue] text-3xl">Methodology</h3>
                  <p className="mt-2 text-sm text-slate-400">{result.metrics.methodology.join(" ")}</p>
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {result && (
        <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} result={result} variant={variant} aspect={aspect} onToast={setToast} />
      )}
      <RoastDex open={dexOpen} onClose={() => setDexOpen(false)} />
      {toast && <div className="toast">{toast}</div>}
      <footer className="mt-10 pb-4 text-sm text-slate-500">
        {BRAND_NAME} · {BRAND_DOMAIN} · read-only Solana wallet roasts
      </footer>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-black/25 p-3">
      <p className="text-xs uppercase tracking-[0.16em] text-slate-400">{label}</p>
      <p className="mt-1 text-slate-100">{value}</p>
    </div>
  );
}
