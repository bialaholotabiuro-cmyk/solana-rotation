"use client";

import Image from "next/image";
import { useState } from "react";
import { roastArtSrc } from "@/lib/art/asset";
import { renderRoastArtSvg } from "@/lib/art/render";
import type { Rarity } from "@/lib/types";

const GLOW: Record<Rarity, string> = {
  Common: "rgba(203, 213, 225, 0.42)",
  Uncommon: "rgba(62, 224, 160, 0.55)",
  Rare: "rgba(56, 189, 248, 0.58)",
  Epic: "rgba(192, 132, 252, 0.62)",
  Legendary: "rgba(245, 197, 66, 0.72)",
  Cursed: "rgba(251, 113, 133, 0.66)",
};

export function RoastArt({
  titleId,
  title,
  rarity = "Common",
  className,
  lazy = false,
}: {
  titleId: string;
  title?: string;
  rarity?: Rarity;
  className?: string;
  lazy?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const glow = GLOW[rarity];

  return (
    <div
      className={`roast-art-frame ${className ?? ""}`}
      style={{ boxShadow: `0 0 0 1px ${glow}, 0 0 32px ${glow}` }}
    >
      {failed ? (
        <div
          className="roast-art-fallback"
          dangerouslySetInnerHTML={{ __html: renderRoastArtSvg(titleId) }}
        />
      ) : (
        <Image
          src={roastArtSrc(titleId)}
          alt={`${title ?? titleId} artwork`}
          width={768}
          height={768}
          unoptimized
          loading={lazy ? "lazy" : "eager"}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
