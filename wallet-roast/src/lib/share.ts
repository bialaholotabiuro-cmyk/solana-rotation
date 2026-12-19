import type { RoastResult } from "@/lib/types";
import { shareCaption } from "@/lib/card";

export function roastUrl(address: string): string {
  if (typeof window === "undefined") return `/wallet/${address}`;
  return `${window.location.origin}/wallet/${address}`;
}

export function shareText(result: RoastResult): string {
  return shareCaption(result, roastUrl(result.metrics.address));
}

export function xIntent(result: RoastResult): string {
  const text = `My Solana wallet got roasted: "${result.title.title}". ${result.title.punchline}`;
  const url = roastUrl(result.metrics.address);
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

export function facebookShare(result: RoastResult): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(roastUrl(result.metrics.address))}`;
}

export function messengerShare(result: RoastResult): string {
  const url = roastUrl(result.metrics.address);
  const mobile = typeof navigator !== "undefined" && /Android|iPhone|iPad/i.test(navigator.userAgent);
  if (mobile) return `fb-messenger://share/?link=${encodeURIComponent(url)}`;
  return `https://www.facebook.com/dialog/send?link=${encodeURIComponent(url)}&redirect_uri=${encodeURIComponent(url)}`;
}

export function smsShare(result: RoastResult): string {
  return `sms:?body=${encodeURIComponent(shareText(result))}`;
}

export function emailShare(result: RoastResult): string {
  const subject = `Solana Wallet Roast: ${result.title.title}`;
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(shareText(result))}`;
}

export function whatsappShare(result: RoastResult): string {
  return `https://wa.me/?text=${encodeURIComponent(shareText(result))}`;
}

export function telegramShare(result: RoastResult): string {
  const url = roastUrl(result.metrics.address);
  const text = `My Solana wallet got roasted: "${result.title.title}". ${result.title.punchline}`;
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function copyPng(blob: Blob): Promise<boolean> {
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    return true;
  } catch {
    return false;
  }
}

export function canNativeShareFile(file: File): boolean {
  return typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
}

export async function nativeShare(result: RoastResult, file?: File): Promise<boolean> {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") return false;
  const payload: ShareData = {
    title: `Solana Wallet Roast: ${result.title.title}`,
    text: shareText(result),
    url: roastUrl(result.metrics.address),
  };
  if (file && canNativeShareFile(file)) {
    payload.files = [file];
  }
  try {
    await navigator.share(payload);
    return true;
  } catch {
    return false;
  }
}
