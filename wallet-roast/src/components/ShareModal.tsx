"use client";

import { useEffect, useMemo, useState } from "react";
import type { CardAspect, CardVariant, RoastResult } from "@/lib/types";
import { renderCardPng } from "@/lib/exportPng";
import {
  copyPng,
  copyText,
  downloadBlob,
  emailShare,
  facebookShare,
  messengerShare,
  nativeShare,
  roastUrl,
  shareText,
  smsShare,
  telegramShare,
  whatsappShare,
  xIntent,
} from "@/lib/share";

type ToastFn = (message: string) => void;

function Icon({ name }: { name: string }) {
  const common = "h-6 w-6";
  switch (name) {
    case "x":
      return <svg viewBox="0 0 24 24" className={common} fill="currentColor"><path d="M18.9 2H22l-6.8 7.8L23 22h-6.5l-5.1-6.7L5.6 22H2.5l7.3-8.3L1 2h6.7l4.6 6.1L18.9 2zm-1.1 18h1.8L6.3 3.9H4.4L17.8 20z"/></svg>;
    case "instagram":
      return <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>;
    case "facebook":
      return <svg viewBox="0 0 24 24" className={common} fill="currentColor"><path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z"/></svg>;
    case "tiktok":
      return <svg viewBox="0 0 24 24" className={common} fill="currentColor"><path d="M14 3h2.2c.3 2.4 1.8 4.2 4.3 4.5v2.3c-1.6 0-3.1-.5-4.3-1.4v6.8A6.2 6.2 0 1 1 9.2 9v2.4a3.8 3.8 0 1 0 2.8 3.7V3z"/></svg>;
    case "messenger":
      return <svg viewBox="0 0 24 24" className={common} fill="currentColor"><path d="M12 3C6.5 3 2 7 2 12c0 2.8 1.4 5.3 3.6 7V22l3.3-1.8c.9.3 1.9.4 3.1.4 5.5 0 10-4 10-9s-4.5-8.6-10-8.6zm1 11.2-2.5-2.7-4.8 2.7 5.3-5.6 2.6 2.7 4.7-2.7-5.3 5.6z"/></svg>;
    case "sms":
      return <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 5h16v11H8l-4 3V5z"/></svg>;
    default:
      return <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>;
  }
}

export function ShareModal({
  open,
  onClose,
  result,
  variant,
  aspect,
  onToast,
}: {
  open: boolean;
  onClose: () => void;
  result: RoastResult;
  variant: CardVariant;
  aspect: CardAspect;
  onToast: ToastFn;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const caption = useMemo(() => shareText(result), [result]);
  const url = roastUrl(result.metrics.address);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function pngFile() {
    const blob = await renderCardPng(result, variant, aspect);
    return {
      blob,
      file: new File([blob], `wallet-roast-${result.metrics.address.slice(0, 6)}.png`, { type: "image/png" }),
    };
  }

  async function downloadAndCopy(platform: string) {
    setBusy(platform);
    try {
      const { blob } = await pngFile();
      downloadBlob(blob, `wallet-roast-${result.metrics.address.slice(0, 6)}.png`);
      await copyText(caption);
      onToast(`${platform}: card downloaded and caption copied`);
    } catch {
      onToast(`Could not prepare the ${platform} card`);
    } finally {
      setBusy(null);
    }
  }

  async function shareImagePlatform(platform: "Instagram" | "TikTok") {
    setBusy(platform);
    try {
      const { file } = await pngFile();
      const shared = await nativeShare(result, file);
      if (shared) {
        onToast(`${platform}: native share opened`);
        return;
      }
      downloadBlob(file, file.name);
      await copyText(caption);
      onToast(`${platform}: image downloaded, caption and link copied`);
    } catch {
      onToast(`Could not prepare the ${platform} share`);
    } finally {
      setBusy(null);
    }
  }

  function openLink(href: string) {
    window.open(href, "_blank", "noopener,noreferrer");
  }

  const primary = [
    {
      id: "x",
      label: "X",
      icon: "𝕏",
      action: () => {
        openLink(xIntent(result));
        onToast("X composer opened");
      },
    },
    {
      id: "instagram",
      label: "Instagram",
      icon: "◎",
      action: () => shareImagePlatform("Instagram"),
    },
    {
      id: "facebook",
      label: "Facebook",
      icon: "f",
      action: () => {
        openLink(facebookShare(result));
        onToast("Facebook share dialog opened");
      },
    },
    {
      id: "tiktok",
      label: "TikTok",
      icon: "♪",
      action: () => shareImagePlatform("TikTok"),
    },
    {
      id: "messenger",
      label: "Messenger",
      icon: "✈",
      action: async () => {
        const href = messengerShare(result);
        const opened = window.open(href, "_blank", "noopener,noreferrer");
        if (!opened) {
          await copyText(url);
          onToast("Messenger unavailable. Link copied.");
          return;
        }
        onToast("Messenger share opened");
      },
    },
    {
      id: "sms",
      label: "SMS",
      icon: "✉",
      action: () => {
        window.location.href = smsShare(result);
        onToast("SMS composer opened");
      },
    },
    {
      id: "email",
      label: "Email",
      icon: "@",
      action: () => {
        window.location.href = emailShare(result);
        onToast("Email composer opened");
      },
    },
  ];

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-black/70 p-0 sm:place-items-center sm:p-6" onClick={onClose}>
      <div
        className="foil w-full max-w-lg rounded-t-3xl p-5 sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Share roast card"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Share</p>
            <h2 className="font-[Bebas_Neue] text-4xl">Send the roast anywhere</h2>
          </div>
          <button className="rounded-full bg-white/10 px-3 py-1 text-sm" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {primary.map((item) => (
            <button
              key={item.id}
              className="flex flex-col items-center gap-2 rounded-2xl p-2 text-xs text-slate-200 hover:bg-white/8"
              onClick={() => item.action()}
              disabled={busy !== null}
            >
              <Icon name={item.id} />
              {busy === item.label ? "..." : item.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button className="flex items-center gap-2 rounded-2xl bg-white/8 px-3 py-3 text-sm" onClick={() => { openLink(whatsappShare(result)); onToast("WhatsApp opened"); }}>
            <span aria-hidden>🟢</span> WhatsApp
          </button>
          <button className="flex items-center gap-2 rounded-2xl bg-white/8 px-3 py-3 text-sm" onClick={() => { openLink(telegramShare(result)); onToast("Telegram opened"); }}>
            <span aria-hidden>✈️</span> Telegram
          </button>
          <button
            className="flex items-center gap-2 rounded-2xl bg-white/8 px-3 py-3 text-sm"
            onClick={async () => {
              const ok = await copyText(url);
              onToast(ok ? "Link copied" : "Could not copy link");
            }}
          >
            <span aria-hidden>🔗</span> Copy Link
          </button>
          <button
            className="flex items-center gap-2 rounded-2xl bg-white/8 px-3 py-3 text-sm"
            onClick={async () => {
              try {
                const { blob } = await pngFile();
                const ok = await copyPng(blob);
                if (!ok) {
                  downloadBlob(blob, `wallet-roast-${result.metrics.address.slice(0, 6)}.png`);
                  onToast("Clipboard blocked. PNG downloaded instead.");
                  return;
                }
                onToast("Image copied");
              } catch {
                onToast("Could not copy image");
              }
            }}
          >
            <span aria-hidden>🖼️</span> Copy Image
          </button>
          <button className="flex items-center gap-2 rounded-2xl bg-white/8 px-3 py-3 text-sm" onClick={() => downloadAndCopy("Download")}>
            <span aria-hidden>⬇️</span> Download PNG
          </button>
          <button
            className="flex items-center gap-2 rounded-2xl bg-emerald-400/15 px-3 py-3 text-sm text-emerald-200"
            onClick={async () => {
              try {
                const { file } = await pngFile();
                const ok = await nativeShare(result, file);
                onToast(ok ? "Native share opened" : "Native share is not available here");
              } catch {
                onToast("Native share failed");
              }
            }}
          >
            <span aria-hidden>📤</span> Native Share
          </button>
        </div>
      </div>
    </div>
  );
}
