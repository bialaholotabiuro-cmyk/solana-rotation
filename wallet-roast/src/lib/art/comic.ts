import { escapeXml } from "@/lib/art/escape";
import type { SceneSpec } from "@/lib/types";

export type ComicKind =
  | "wojak"
  | "chad"
  | "doomer"
  | "clown"
  | "dog"
  | "frog"
  | "cat"
  | "skull"
  | "whale"
  | "detective"
  | "dad"
  | "son"
  | "cashier"
  | "hooded"
  | "ghost"
  | "robot"
  | "smile"
  | "paper"
  | "diamond"
  | "brain"
  | "ape"
  | "npc";

export type ComicExpr =
  | "sweat"
  | "cry"
  | "smug"
  | "shock"
  | "dead"
  | "grin"
  | "panic"
  | "sideeye"
  | "laser"
  | "cope"
  | "rage";

export const INK = "#1a120c";

export function bubble(text: string, x: number, y: number, w = 160): string {
  const safe = escapeXml(text);
  const h = text.length > 24 ? 54 : 42;
  const font = text.length > 26 ? 11 : text.length > 18 ? 12 : 14;
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#fff8ea" stroke="${INK}" stroke-width="3.5"/>
    <path d="M${x + 22} ${y + h - 1} l-10 16 24 -16" fill="#fff8ea" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <text x="${x + w / 2}" y="${y + (h > 42 ? 32 : 27)}" text-anchor="middle" font-size="${font}" font-family="Outfit, sans-serif" font-weight="700" fill="${INK}">${safe}</text>
  </g>`;
}

export function chyron(text: string, y = 18, fill = "#e11d48"): string {
  const size = text.length > 26 ? 15 : text.length > 20 ? 17 : 20;
  return `<g>
    <rect x="16" y="${y}" width="368" height="36" rx="8" fill="${fill}" stroke="${INK}" stroke-width="3.5"/>
    <rect x="16" y="${y}" width="368" height="10" rx="8" fill="#fff" opacity="0.12"/>
    <text x="200" y="${y + 25}" text-anchor="middle" font-size="${size}" font-family="Bebas Neue, sans-serif" fill="#fff8ea">${escapeXml(text)}</text>
  </g>`;
}

export function halftone(color: string, opacity = 0.14): string {
  const dots: string[] = [];
  for (let y = 14; y < 400; y += 16) {
    for (let x = 10; x < 400; x += 16) {
      dots.push(`<circle cx="${x}" cy="${y}" r="${(x + y) % 32 === 0 ? 2.1 : 1.15}" fill="${color}"/>`);
    }
  }
  return `<g opacity="${opacity}">${dots.join("")}</g>`;
}

export function speedLines(color = "#fff8ea"): string {
  return `<g opacity="0.38" stroke="${color}" stroke-width="2.4">${Array.from({ length: 16 }, (_, i) => `<path d="M${8 + i * 26} 0 l-22 78"/>`).join("")}</g>`;
}

export function vignette(id: string): string {
  return `<rect width="400" height="400" fill="url(#vig-${escapeXml(id)})"/>`;
}

export function comicDefs(id: string, palette: SceneSpec["palette"]): string {
  const safe = escapeXml(id);
  return `<defs>
    <clipPath id="clip-${safe}">
      <rect x="11" y="11" width="378" height="378" rx="21"/>
    </clipPath>
    <radialGradient id="vig-${safe}" cx="50%" cy="42%" r="72%">
      <stop offset="52%" stop-color="#000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0.5"/>
    </radialGradient>
    <linearGradient id="glow-${safe}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${palette.glow}" stop-opacity="0.9"/>
      <stop offset="1" stop-color="${palette.accent}" stop-opacity="0.12"/>
    </linearGradient>
    <linearGradient id="cel-${safe}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.34"/>
      <stop offset="50%" stop-color="#fff" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0.28"/>
    </linearGradient>
    <linearGradient id="skin-${safe}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff6ea"/>
      <stop offset="1" stop-color="${palette.skin}"/>
    </linearGradient>
  </defs>`;
}

function brows(expr: ComicExpr): string {
  if (expr === "rage") return `<path d="M70 78 l30 12 M154 78 l-30 12" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  if (expr === "shock" || expr === "panic") return `<path d="M72 76 q16 -12 30 -2 M122 74 q16 -10 30 2" stroke="${INK}" stroke-width="4" fill="none"/>`;
  if (expr === "cry" || expr === "cope") return `<path d="M74 84 q14 8 28 0 M122 84 q14 8 28 0" stroke="${INK}" stroke-width="4" fill="none"/>`;
  if (expr === "smug" || expr === "sideeye") return `<path d="M74 82 h28 M124 78 h28" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  if (expr === "dead") return `<path d="M74 86 h28 M122 86 h28" stroke="${INK}" stroke-width="4"/>`;
  return `<path d="M74 80 q14 -8 28 0 M122 80 q14 -8 28 0" stroke="${INK}" stroke-width="3.5" fill="none"/>`;
}

function eyes(expr: ComicExpr): string {
  if (expr === "dead") {
    return `<path d="M78 98 h24 M122 98 h24" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M82 106 h16 M126 106 h16" stroke="${INK}" stroke-width="2"/>`;
  }
  if (expr === "shock" || expr === "panic") {
    return `<ellipse cx="90" cy="98" rx="13" ry="15" fill="#fff" stroke="${INK}" stroke-width="3"/><ellipse cx="134" cy="98" rx="13" ry="15" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="92" cy="100" r="6" fill="${INK}"/><circle cx="136" cy="100" r="6" fill="${INK}"/><circle cx="94" cy="97" r="2" fill="#fff"/><circle cx="138" cy="97" r="2" fill="#fff"/>`;
  }
  if (expr === "cry") {
    return `<path d="M76 96 q14 12 28 0 M120 96 q14 12 28 0" stroke="${INK}" stroke-width="4" fill="none"/><path d="M90 110 q-3 22 1 34 M134 110 q3 22 -1 34" stroke="#5eb0ff" stroke-width="5" fill="none"/>`;
  }
  if (expr === "smug") {
    return `<rect x="68" y="88" width="40" height="18" rx="5" fill="#111827" stroke="${INK}" stroke-width="3"/><rect x="116" y="88" width="40" height="18" rx="5" fill="#111827" stroke="${INK}" stroke-width="3"/><path d="M108 96 h8" stroke="${INK}" stroke-width="3"/><path d="M74 92 h10" stroke="#fff" stroke-width="2" opacity="0.45"/>`;
  }
  if (expr === "sideeye") {
    return `<ellipse cx="90" cy="98" rx="13" ry="9" fill="#fff" stroke="${INK}" stroke-width="3"/><ellipse cx="134" cy="98" rx="13" ry="9" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="97" cy="98" r="4.5" fill="${INK}"/><circle cx="141" cy="98" r="4.5" fill="${INK}"/>`;
  }
  if (expr === "laser") {
    return `<circle cx="90" cy="98" r="9" fill="#ff2d2d" stroke="${INK}" stroke-width="2"/><circle cx="134" cy="98" r="9" fill="#ff2d2d" stroke="${INK}" stroke-width="2"/><path d="M90 98 L18 62 M134 98 L206 62" stroke="#ff4d4d" stroke-width="5"/><path d="M90 98 L18 62 M134 98 L206 62" stroke="#ffe08a" stroke-width="2"/>`;
  }
  if (expr === "rage") {
    return `<circle cx="90" cy="100" r="6" fill="${INK}"/><circle cx="134" cy="100" r="6" fill="${INK}"/>`;
  }
  if (expr === "grin" || expr === "cope") {
    return `<path d="M76 98 q14 -10 28 0 M120 98 q14 -10 28 0" stroke="${INK}" stroke-width="4" fill="none"/><circle cx="90" cy="100" r="3.5" fill="${INK}"/><circle cx="134" cy="100" r="3.5" fill="${INK}"/>`;
  }
  return `<ellipse cx="90" cy="98" rx="11" ry="12" fill="#fff" stroke="${INK}" stroke-width="3"/><ellipse cx="134" cy="98" rx="11" ry="12" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="91" cy="99" r="5" fill="${INK}"/><circle cx="135" cy="99" r="5" fill="${INK}"/><path d="M154 80 q10 12 2 22" stroke="#7ec8ff" stroke-width="4" fill="none"/>`;
}

function mouth(expr: ComicExpr): string {
  if (expr === "cry" || expr === "panic" || expr === "shock") {
    return `<ellipse cx="112" cy="138" rx="13" ry="15" fill="#3b1d1d" stroke="${INK}" stroke-width="3"/><ellipse cx="112" cy="144" rx="7" ry="5" fill="#fb7185"/>`;
  }
  if (expr === "rage") return `<path d="M88 142 q24 -20 48 0" stroke="${INK}" stroke-width="4" fill="#7f1d1d"/>`;
  if (expr === "dead") return `<path d="M90 138 h44" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  if (expr === "smug" || expr === "grin" || expr === "cope") return `<path d="M86 128 q26 22 52 -2" stroke="${INK}" stroke-width="4" fill="none"/>`;
  return `<path d="M92 132 q20 12 40 0" stroke="${INK}" stroke-width="4" fill="none"/>`;
}

function hands(kind: ComicKind, skin: string): string {
  if (kind === "paper") {
    return `<g>
      <path d="M36 196 l28 -10 10 34 -30 8z" fill="#f7f1e3" stroke="${INK}" stroke-width="3"/>
      <path d="M188 196 l-28 -10 -10 34 30 8z" fill="#f7f1e3" stroke="${INK}" stroke-width="3"/>
      <path d="M46 204 h18 M52 214 h16 M160 204 h18 M154 214 h16" stroke="${INK}" stroke-width="1.6"/>
    </g>`;
  }
  if (kind === "diamond") {
    return `<g>
      <polygon points="28,198 52,172 76,198 52,228" fill="#7de3ff" stroke="${INK}" stroke-width="3"/>
      <polygon points="148,198 172,172 196,198 172,228" fill="#7de3ff" stroke="${INK}" stroke-width="3"/>
      <path d="M44 190 l8 -8 M164 190 l8 -8" stroke="#fff" stroke-width="2"/>
    </g>`;
  }
  return `<g>
    <ellipse cx="48" cy="214" rx="16" ry="13" fill="${skin}" stroke="${INK}" stroke-width="3.5"/>
    <ellipse cx="176" cy="214" rx="16" ry="13" fill="${skin}" stroke="${INK}" stroke-width="3.5"/>
  </g>`;
}

export function comicCharacter(
  kind: ComicKind,
  expr: ComicExpr,
  palette: SceneSpec["palette"],
  scale = 1,
): string {
  const skin =
    kind === "frog" ? "#7dce6a"
      : kind === "dog" ? "#d9a066"
        : kind === "cat" ? "#f0c27a"
          : kind === "skull" ? "#f3ead7"
            : kind === "ghost" ? "#e8eeff"
              : kind === "ape" ? "#8b5a3c"
                : kind === "chad" ? "#e8b48a"
                  : kind === "doomer" ? "#d7c4b0"
                    : palette.skin;
  const shirt =
    kind === "chad" ? "#111827"
      : kind === "clown" ? "#f4d35e"
        : kind === "hooded" ? "#2b2118"
          : kind === "cashier" ? "#e11d48"
            : kind === "detective" ? "#3f3a32"
              : kind === "dad" ? "#3f6212"
                : kind === "son" ? "#1d4ed8"
                  : kind === "doomer" ? "#334155"
                    : kind === "npc" ? "#64748b"
                      : kind === "ape" ? "#7c2d12"
                        : palette.accent;

  if (kind === "dog") {
    return `<g transform="scale(${scale})">
      <ellipse cx="74" cy="228" rx="24" ry="36" fill="#c9844a" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="150" cy="228" rx="24" ry="36" fill="#c9844a" stroke="${INK}" stroke-width="4"/>
      <path d="M58 176 q54 -30 108 0 v78 q-54 30 -108 0z" fill="#7c4a2d" stroke="${INK}" stroke-width="4.5"/>
      <ellipse cx="112" cy="118" rx="64" ry="56" fill="#d9a066" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="54" cy="112" rx="20" ry="32" fill="#c9844a" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="170" cy="112" rx="20" ry="32" fill="#c9844a" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="112" cy="136" rx="20" ry="15" fill="#f3d2b0" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="112" cy="130" rx="7" ry="6" fill="${INK}"/>
      <circle cx="88" cy="108" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="136" cy="108" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <circle cx="90" cy="109" r="3.5" fill="${INK}"/><circle cx="138" cy="109" r="3.5" fill="${INK}"/>
      <path d="M94 150 q18 12 36 0" stroke="${INK}" stroke-width="3.5" fill="none"/>
      <path d="M78 96 q18 -16 36 -2" fill="#fff" opacity="0.2"/>
    </g>`;
  }

  if (kind === "frog") {
    return `<g transform="scale(${scale})">
      <path d="M52 186 q60 -28 120 0 v84 q-60 28 -120 0z" fill="#3f8f3a" stroke="${INK}" stroke-width="4.5"/>
      <ellipse cx="112" cy="124" rx="70" ry="56" fill="#7dce6a" stroke="${INK}" stroke-width="5"/>
      <circle cx="74" cy="70" r="24" fill="#7dce6a" stroke="${INK}" stroke-width="4"/>
      <circle cx="150" cy="70" r="24" fill="#7dce6a" stroke="${INK}" stroke-width="4"/>
      <circle cx="74" cy="70" r="11" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="150" cy="70" r="11" fill="#fff" stroke="${INK}" stroke-width="3"/>
      <circle cx="77" cy="72" r="5" fill="${INK}"/><circle cx="153" cy="72" r="5" fill="${INK}"/>
      <path d="M80 140 q32 22 64 0" stroke="${INK}" stroke-width="4" fill="none"/>
      <ellipse cx="112" cy="128" rx="18" ry="8" fill="#5aa84e" opacity="0.5"/>
    </g>`;
  }

  if (kind === "cat") {
    return `<g transform="scale(${scale})">
      <path d="M54 186 q58 -26 116 0 v82 q-58 26 -116 0z" fill="${shirt}" stroke="${INK}" stroke-width="4.5"/>
      <path d="M58 92 l20 -46 28 36 M166 92 l-20 -46 -28 36" fill="#f0c27a" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="112" cy="122" rx="60" ry="54" fill="#f0c27a" stroke="${INK}" stroke-width="5"/>
      ${brows(expr)}${eyes(expr)}${mouth(expr)}
      <path d="M62 132 h32 M130 132 h32" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="112" cy="124" rx="8" ry="6" fill="#fb7185" stroke="${INK}" stroke-width="2"/>
    </g>`;
  }

  if (kind === "skull") {
    return `<g transform="scale(${scale})">
      <path d="M74 186 h76 v78 h-76z" fill="#efe6d6" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="112" cy="118" rx="56" ry="52" fill="#f3ead7" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="90" cy="114" rx="12" ry="14" fill="${INK}"/><ellipse cx="134" cy="114" rx="12" ry="14" fill="${INK}"/>
      <path d="M104 136 h16 l-8 14z" fill="${INK}"/>
      <path d="M86 156 h52" stroke="${INK}" stroke-width="3"/>
      <path d="M96 156 v10 M112 156 v10 M128 156 v10" stroke="${INK}" stroke-width="2"/>
    </g>`;
  }

  if (kind === "ghost") {
    return `<g transform="scale(${scale})">
      <path d="M50 176 q0 -112 62 -112 q62 0 62 112 v86 l-18 -16 -20 18 -20 -18 -20 18 -20 -18 -18 16z" fill="#e8eeff" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="112" cy="120" rx="40" ry="18" fill="#fff" opacity="0.35"/>
      ${eyes("dead")}${mouth("dead")}
    </g>`;
  }

  if (kind === "whale") {
    return `<g transform="scale(${scale})">
      <ellipse cx="118" cy="156" rx="96" ry="62" fill="#4c6fff" stroke="${INK}" stroke-width="5"/>
      <path d="M204 146 q44 -12 52 20 q-30 10 -52 4" fill="#4c6fff" stroke="${INK}" stroke-width="4"/>
      <circle cx="74" cy="142" r="10" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="77" cy="144" r="5" fill="${INK}"/>
      <path d="M64 172 q22 14 44 0" stroke="${INK}" stroke-width="3.5" fill="none"/>
      <path d="M116 98 q10 -32 26 -8" fill="#9db4ff" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="100" cy="140" rx="28" ry="12" fill="#fff" opacity="0.18"/>
    </g>`;
  }

  const hair =
    kind === "chad"
      ? `<path d="M58 86 q54 -56 108 0 v26 h-108z" fill="#2a1b12" stroke="${INK}" stroke-width="4"/><path d="M70 78 q42 -28 84 0" fill="#3f2a1c"/>`
      : kind === "doomer"
        ? `<path d="M54 92 q58 -60 116 0 v34 h-116z" fill="#2b2b33" stroke="${INK}" stroke-width="4"/><path d="M70 70 q20 28 8 48 M150 70 q-16 30 -4 50" stroke="#1f1f27" stroke-width="8"/>`
        : kind === "clown"
          ? `<path d="M48 86 q20 -42 44 -10 q22 -46 48 -8 q26 -40 52 12" fill="#ff5d8f" stroke="${INK}" stroke-width="4"/><path d="M56 78 q18 -28 34 -4" fill="#60a5fa"/><path d="M140 74 q20 -30 36 6" fill="#facc15"/>`
          : kind === "dad"
            ? `<path d="M62 84 q50 -40 100 0" fill="none" stroke="#6b4a32" stroke-width="12"/><path d="M86 128 q26 10 52 0" stroke="#6b4a32" stroke-width="5" fill="none"/>`
            : kind === "son"
              ? `<path d="M60 88 q52 -48 104 0 v18 h-104z" fill="#1f2937" stroke="${INK}" stroke-width="4"/>`
              : kind === "hooded"
                ? `<path d="M48 128 q12 -92 64 -98 q52 6 64 98" fill="#2b2118" stroke="${INK}" stroke-width="4.5"/>`
                : kind === "detective"
                  ? `<path d="M44 84 h136 l-18 24 h-100z" fill="#3f3a32" stroke="${INK}" stroke-width="4"/><rect x="84" y="60" width="56" height="26" rx="4" fill="#3f3a32" stroke="${INK}" stroke-width="3"/>`
                  : kind === "cashier"
                    ? `<path d="M54 80 h116 v20 h-116z" fill="#111" stroke="${INK}" stroke-width="3"/><rect x="96" y="72" width="32" height="10" fill="#f8fafc"/>`
                    : kind === "brain"
                      ? `<path d="M60 74 q52 -46 104 0 q14 30 -8 44 h-88 q-22 -14 -8 -44z" fill="#ff8fab" stroke="${INK}" stroke-width="4"/><path d="M78 78 q16 18 8 34 M112 70 q8 22 0 40 M146 78 q-14 18 -6 34" stroke="#fb7185" stroke-width="3" fill="none"/>`
                      : kind === "ape"
                        ? `<path d="M58 90 q54 -50 108 0" fill="#5b3a29" stroke="${INK}" stroke-width="4"/>`
                        : kind === "npc"
                          ? `<rect x="70" y="70" width="84" height="18" fill="#94a3b8" stroke="${INK}" stroke-width="3"/>`
                          : kind === "smile"
                            ? `<path d="M64 86 q48 -28 96 0" fill="none" stroke="#c4b5a0" stroke-width="8"/>`
                            : "";

  const extras =
    kind === "clown"
      ? `<circle cx="112" cy="126" r="10" fill="#e23d3d" stroke="${INK}" stroke-width="3"/><path d="M78 118 q10 8 20 0 M126 118 q10 8 20 0" stroke="#60a5fa" stroke-width="3" fill="none"/>`
      : kind === "smile"
        ? `<path d="M82 128 q30 22 60 0" stroke="${INK}" stroke-width="4.5" fill="none"/><path d="M78 108 h16 M130 108 h16" stroke="${INK}" stroke-width="3"/>`
        : kind === "robot"
          ? `<rect x="74" y="86" width="76" height="22" rx="5" fill="#111" stroke="${INK}" stroke-width="3"/><circle cx="96" cy="97" r="5" fill="#9cff57"/><circle cx="128" cy="97" r="5" fill="#9cff57"/>`
          : kind === "ape"
            ? `<ellipse cx="112" cy="128" rx="22" ry="16" fill="#c4a484" stroke="${INK}" stroke-width="3"/>`
            : kind === "dad"
              ? `<path d="M84 124 q28 12 56 0" stroke="#6b4a32" stroke-width="4" fill="none"/>`
              : "";

  const jaw = kind === "chad"
    ? `<path d="M60 112 q10 -70 52 -74 q42 4 52 74 q-6 58 -52 66 q-46 -8 -52 -66z" fill="${skin}" stroke="${INK}" stroke-width="5"/>`
    : `<path d="M62 112 q10 -68 50 -72 q40 4 50 72 q-8 56 -50 62 q-42 -6 -50 -62z" fill="${skin}" stroke="${INK}" stroke-width="5"/>`;

  return `<g transform="scale(${scale})">
    <path d="M42 268 v-78 q8 -42 70 -48 q62 6 70 48 v78z" fill="${shirt}" stroke="${INK}" stroke-width="5"/>
    <path d="M70 198 q42 18 84 0" fill="none" stroke="#000" stroke-opacity="0.2" stroke-width="10"/>
    <path d="M58 196 q-34 22 -24 58" stroke="${skin}" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M166 196 q34 22 24 58" stroke="${skin}" stroke-width="16" fill="none" stroke-linecap="round"/>
    ${hands(kind, skin)}
    <rect x="96" y="154" width="32" height="26" rx="10" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    ${jaw}
    <ellipse cx="62" cy="118" rx="8" ry="12" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="162" cy="118" rx="8" ry="12" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M80 92 q22 -20 44 -4" fill="#fff" opacity="0.24"/>
    <ellipse cx="136" cy="132" rx="18" ry="24" fill="#000" opacity="0.08"/>
    ${hair}
    ${kind === "smile" || kind === "robot" ? "" : brows(expr)}
    ${kind === "smile" || kind === "robot" ? "" : eyes(expr)}
    ${kind === "smile" ? "" : mouth(expr)}
    ${extras}
    ${expr === "sweat" || expr === "panic" ? `<path d="M160 78 q10 14 0 24" stroke="#7ec8ff" stroke-width="4.5" fill="none"/><path d="M168 92 q8 10 0 16" stroke="#7ec8ff" stroke-width="3" fill="none"/>` : ""}
    ${expr === "cope" ? `<path d="M78 118 h18 M128 118 h18" stroke="#94a3b8" stroke-width="3"/>` : ""}
  </g>`;
}

export function chartPanel(x: number, y: number, down: boolean, label?: string): string {
  const path = down ? "M14 18 l24 16 20 -8 22 30 26 -6" : "M14 52 l22 -12 18 10 24 -28 28 -12";
  const color = down ? "#ff4d6d" : "#3ee0a0";
  return `<g transform="translate(${x} ${y})">
    <rect width="116" height="80" rx="10" fill="#10151f" stroke="${INK}" stroke-width="4"/>
    <rect x="8" y="8" width="100" height="64" fill="#0b1220"/>
    <path d="${path}" fill="none" stroke="${color}" stroke-width="5"/>
    ${label ? `<text x="58" y="74" text-anchor="middle" font-size="12" fill="${color}" font-family="sans-serif" font-weight="700">${escapeXml(label)}</text>` : ""}
  </g>`;
}

export function mug(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <rect x="8" y="16" width="40" height="34" rx="7" fill="#f3e6d4" stroke="${INK}" stroke-width="3"/>
    <path d="M48 24 h12 q12 10 0 22 h-12" fill="none" stroke="${INK}" stroke-width="3"/>
    <path d="M18 8 q4 -12 8 0 M32 8 q4 -12 8 0" stroke="#fff" stroke-width="2.4" fill="none"/>
  </g>`;
}

export function tombstone(x: number, y: number, label: string): string {
  return `<g transform="translate(${x} ${y})">
    <path d="M8 82 v-44 q26 -32 52 0 v44z" fill="#8b93a7" stroke="${INK}" stroke-width="4"/>
    <text x="34" y="50" text-anchor="middle" font-size="11" fill="#1a120c" font-family="sans-serif" font-weight="700">${escapeXml(label)}</text>
  </g>`;
}

export function flames(): string {
  return `<g>
    <path d="M12 368 q34 -100 66 -22 q26 -90 60 -18 q30 -110 76 -20 q28 -78 58 -12 q32 -96 76 -16 q26 -68 54 -10 v78 h-390z" fill="#ff7a18"/>
    <path d="M36 378 q30 -68 58 -14 q24 -60 54 -10 q32 -78 70 -12 q26 -52 52 -8 v52 h-234z" fill="#ffd166"/>
  </g>`;
}

export function monitor(x: number, y: number, down = true): string {
  return `<g transform="translate(${x} ${y})">
    <rect width="128" height="92" rx="10" fill="#0b1220" stroke="${INK}" stroke-width="4"/>
    <rect x="8" y="8" width="112" height="66" fill="${down ? "#3a1020" : "#0d2a22"}"/>
    <path d="${down ? "M18 22 l26 18 20 -10 24 32 30 -8" : "M18 58 l24 -14 20 10 26 -30 30 -12"}" fill="none" stroke="${down ? "#ff4d6d" : "#3ee0a0"}" stroke-width="4.5"/>
    <rect x="48" y="92" width="32" height="12" fill="#1f2937"/>
    <rect x="36" y="104" width="56" height="8" rx="2" fill="#111827"/>
  </g>`;
}

export function desk(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <rect width="180" height="16" rx="3" fill="#6b3f28" stroke="${INK}" stroke-width="3"/>
    <rect x="12" y="16" width="12" height="46" fill="#4a2c1c"/>
    <rect x="156" y="16" width="12" height="46" fill="#4a2c1c"/>
  </g>`;
}

export function phone(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <rect width="28" height="50" rx="6" fill="#111827" stroke="${INK}" stroke-width="3"/>
    <rect x="4" y="8" width="20" height="32" fill="#3a1020"/>
    <path d="M7 16 l6 8 5 -4 6 10" fill="none" stroke="#ff4d6d" stroke-width="2"/>
  </g>`;
}

export function rocket(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <path d="M24 0 l22 70 -22 14 -22 -14z" fill="#f97316" stroke="${INK}" stroke-width="4"/>
    <circle cx="24" cy="36" r="8" fill="#7dd3fc" stroke="${INK}" stroke-width="3"/>
    <path d="M8 70 l-12 28 M40 70 l12 28" stroke="#fbbf24" stroke-width="6"/>
  </g>`;
}

export function knife(x: number, y: number): string {
  return `<g transform="translate(${x} ${y}) rotate(-28)">
    <rect x="0" y="0" width="18" height="54" rx="4" fill="#7c2d12" stroke="${INK}" stroke-width="3"/>
    <path d="M4 54 h10 l8 70 h-26z" fill="#e5e7eb" stroke="${INK}" stroke-width="3"/>
  </g>`;
}

export function toilet(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <rect x="18" y="0" width="54" height="36" rx="6" fill="#e5e7eb" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="45" cy="58" rx="40" ry="22" fill="#f8fafc" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="45" cy="58" rx="24" ry="12" fill="#93c5fd"/>
    <rect x="28" y="76" width="34" height="28" fill="#e5e7eb" stroke="${INK}" stroke-width="3"/>
  </g>`;
}

export function grass(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <path d="M0 40 q10 -40 20 0 M18 40 q12 -48 24 0 M40 40 q10 -36 22 0 M62 40 q14 -44 26 0" fill="none" stroke="#22c55e" stroke-width="5"/>
  </g>`;
}

export function book(x: number, y: number, label = "DOCS"): string {
  return `<g transform="translate(${x} ${y})">
    <rect width="70" height="52" rx="4" fill="#f8e7b0" stroke="${INK}" stroke-width="3"/>
    <path d="M35 0 v52" stroke="${INK}" stroke-width="2"/>
    <text x="35" y="32" text-anchor="middle" font-size="11" font-family="sans-serif" font-weight="700">${escapeXml(label)}</text>
  </g>`;
}

export function coins(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <ellipse cx="22" cy="28" rx="20" ry="10" fill="#f5c542" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="22" cy="18" rx="20" ry="10" fill="#fde68a" stroke="${INK}" stroke-width="3"/>
    <ellipse cx="48" cy="34" rx="18" ry="9" fill="#f5c542" stroke="${INK}" stroke-width="3"/>
  </g>`;
}

export function candle(x: number, y: number, green = true): string {
  const color = green ? "#3ee0a0" : "#ff4d6d";
  return `<g transform="translate(${x} ${y})">
    <path d="M16 0 v120" stroke="${color}" stroke-width="4"/>
    <rect x="4" y="28" width="24" height="64" fill="${color}" stroke="${INK}" stroke-width="3"/>
  </g>`;
}

export function dumpButton(x: number, y: number, label = "DUMP"): string {
  return `<g transform="translate(${x} ${y})">
    <rect width="150" height="52" rx="12" fill="#e11d48" stroke="${INK}" stroke-width="4"/>
    <text x="75" y="34" text-anchor="middle" font-size="22" font-family="sans-serif" font-weight="800" fill="#fff">${escapeXml(label)}</text>
  </g>`;
}

export function clock(x: number, y: number, time = "03:14"): string {
  return `<g transform="translate(${x} ${y})">
    <rect width="84" height="38" rx="7" fill="#111" stroke="#3ee0a0" stroke-width="3"/>
    <text x="42" y="26" text-anchor="middle" fill="#3ee0a0" font-size="18" font-family="monospace">${escapeXml(time)}</text>
  </g>`;
}

export function energyDrinks(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <rect x="0" y="18" width="22" height="48" rx="4" fill="#22c55e" stroke="${INK}" stroke-width="3"/>
    <rect x="30" y="30" width="22" height="36" rx="4" fill="#ef4444" stroke="${INK}" stroke-width="3"/>
    <rect x="60" y="8" width="22" height="58" rx="4" fill="#f59e0b" stroke="${INK}" stroke-width="3"/>
  </g>`;
}

export function lantern(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <path d="M16 0 v18" stroke="#c4a574" stroke-width="4"/>
    <rect x="4" y="18" width="24" height="30" rx="4" fill="#f5c542" stroke="${INK}" stroke-width="3"/>
    <circle cx="16" cy="33" r="6" fill="#fff7cc"/>
  </g>`;
}

export function shovel(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <path d="M16 0 v78" stroke="#c4a574" stroke-width="6"/>
    <path d="M2 74 h28 l-6 24 h-16z" fill="#e9c46a" stroke="${INK}" stroke-width="3"/>
  </g>`;
}

export function door(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <rect width="86" height="220" fill="#4a3428" stroke="${INK}" stroke-width="4"/>
    <rect x="10" y="12" width="66" height="196" fill="#3b291f"/>
    <circle cx="68" cy="118" r="6" fill="#f5c542" stroke="${INK}" stroke-width="2"/>
  </g>`;
}

export function mirror(x: number, y: number): string {
  return `<g transform="translate(${x} ${y})">
    <rect width="130" height="180" rx="12" fill="#f8fafc" stroke="${INK}" stroke-width="5"/>
    <circle cx="18" cy="16" r="6" fill="#f5c542"/><circle cx="46" cy="16" r="6" fill="#f5c542"/><circle cx="74" cy="16" r="6" fill="#f5c542"/><circle cx="102" cy="16" r="6" fill="#f5c542"/>
  </g>`;
}
