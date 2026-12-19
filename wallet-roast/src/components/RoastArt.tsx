"use client";

import { renderRoastArtSvg } from "@/lib/art/render";

export function RoastArt({ titleId, className }: { titleId: string; className?: string }) {
  const svg = renderRoastArtSvg(titleId);
  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
