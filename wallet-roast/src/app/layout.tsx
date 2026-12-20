import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://mywalletrank.xyz"),
  title: "MyWalletRank",
  description: "Paste a Solana wallet, get a brutal on-chain roast card and rank. Read-only. No wallet connect.",
  openGraph: {
    title: "MyWalletRank",
    description: "Paste a Solana wallet, get a brutal on-chain roast card and rank. Read-only. No wallet connect.",
    url: "https://mywalletrank.xyz",
    siteName: "MyWalletRank",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MyWalletRank",
    description: "Paste a Solana wallet, get a brutal on-chain roast card and rank. Read-only. No wallet connect.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/Outfit.ttf" as="font" type="font/ttf" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/BebasNeue-Regular.ttf" as="font" type="font/ttf" crossOrigin="anonymous" />
        <style>{`
          @font-face { font-family: Outfit; src: url("/fonts/Outfit.ttf") format("truetype"); font-display: swap; }
          @font-face { font-family: "Bebas Neue"; src: url("/fonts/BebasNeue-Regular.ttf") format("truetype"); font-display: swap; }
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}
