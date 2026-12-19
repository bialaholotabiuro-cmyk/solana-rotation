import scenesJson from "@/data/scenes.json";
import titlesJson from "@/data/titles.json";
import type { RoastTitle, SceneSpec } from "@/lib/types";
import { escapeXml } from "@/lib/art/escape";

export const TITLES = titlesJson as RoastTitle[];
export const SCENES = scenesJson as SceneSpec[];

const TITLE_BY_ID = new Map(TITLES.map((title) => [title.id, title]));
const SCENE_BY_ID = new Map(SCENES.map((scene) => [scene.titleId, scene]));

export function getTitle(id: string): RoastTitle {
  const title = TITLE_BY_ID.get(id);
  if (!title) throw new Error(`Unknown title ${id}`);
  return title;
}

export function getScene(id: string): SceneSpec {
  const scene = SCENE_BY_ID.get(id);
  if (!scene) throw new Error(`Unknown scene ${id}`);
  return scene;
}

function face(expr: string, skin: string, ink: string, character = "wojak"): string {
  if (character === "dog") {
    return `<g>
      <ellipse cx="110" cy="112" rx="58" ry="50" fill="#d9a066" stroke="${ink}" stroke-width="4"/>
      <ellipse cx="62" cy="108" rx="16" ry="28" fill="#c9844a" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="158" cy="108" rx="16" ry="28" fill="#c9844a" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="110" cy="128" rx="16" ry="12" fill="#f3d2b0"/>
      <circle cx="110" cy="124" r="5" fill="${ink}"/>
      <circle cx="88" cy="104" r="5" fill="${ink}"/>
      <circle cx="132" cy="104" r="5" fill="${ink}"/>
      <path d="M96 140 q14 8 28 0" stroke="${ink}" stroke-width="3" fill="none"/>
    </g>`;
  }
  if (character === "frog") {
    return `<g>
      <ellipse cx="110" cy="112" rx="60" ry="50" fill="#7dce6a" stroke="${ink}" stroke-width="4"/>
      <circle cx="78" cy="70" r="18" fill="#7dce6a" stroke="${ink}" stroke-width="3"/>
      <circle cx="142" cy="70" r="18" fill="#7dce6a" stroke="${ink}" stroke-width="3"/>
      <circle cx="78" cy="70" r="7" fill="${ink}"/>
      <circle cx="142" cy="70" r="7" fill="${ink}"/>
      <path d="M86 128 q24 16 48 0" stroke="${ink}" stroke-width="4" fill="none"/>
    </g>`;
  }
  if (character === "cat") {
    return `<g>
      <path d="M62 78 l16 -34 22 28 M158 78 l-16 -34 -22 28" fill="#f0c27a" stroke="${ink}" stroke-width="3"/>
      <ellipse cx="110" cy="112" rx="54" ry="50" fill="#f0c27a" stroke="${ink}" stroke-width="4"/>
      <circle cx="88" cy="108" r="5" fill="${ink}"/>
      <circle cx="132" cy="108" r="5" fill="${ink}"/>
      <path d="M110 118 l-8 8 h16z" fill="#e38b8b"/>
      <path d="M70 124 h24 M126 124 h24" stroke="${ink}" stroke-width="2"/>
    </g>`;
  }
  const eyes =
    expr === "dead"
      ? `<path d="M78 92 l16 10 M94 92 l-16 10 M126 92 l16 10 M142 92 l-16 10" stroke="${ink}" stroke-width="4" fill="none"/>`
      : expr === "shock"
        ? `<circle cx="86" cy="96" r="8" fill="${ink}"/><circle cx="134" cy="96" r="8" fill="${ink}"/><circle cx="88" cy="94" r="2.5" fill="#fff"/><circle cx="136" cy="94" r="2.5" fill="#fff"/>`
        : expr === "sus"
          ? `<ellipse cx="86" cy="96" rx="10" ry="6" fill="${ink}"/><ellipse cx="134" cy="96" rx="10" ry="6" fill="${ink}"/><path d="M74 84 h24 M122 84 h24" stroke="${ink}" stroke-width="4"/>`
          : expr === "cry"
            ? `<path d="M76 92 q10 8 20 0 M124 92 q10 8 20 0" stroke="${ink}" stroke-width="4" fill="none"/><path d="M86 104 v16 M134 104 v16" stroke="#7ec8ff" stroke-width="3"/>`
            : expr === "rage"
              ? `<path d="M74 86 l24 8 M146 86 l-24 8" stroke="${ink}" stroke-width="5"/><circle cx="86" cy="98" r="5" fill="${ink}"/><circle cx="134" cy="98" r="5" fill="${ink}"/>`
              : expr === "smug" || expr === "smirk"
                ? `<path d="M76 94 h20 M124 90 h20" stroke="${ink}" stroke-width="4"/><circle cx="86" cy="98" r="4" fill="${ink}"/><circle cx="134" cy="96" r="4" fill="${ink}"/>`
                : expr === "zen"
                  ? `<path d="M76 96 h20 M124 96 h20" stroke="${ink}" stroke-width="4"/>`
                  : `<circle cx="86" cy="96" r="5" fill="${ink}"/><circle cx="134" cy="96" r="5" fill="${ink}"/><path d="M74 84 q12 -8 24 0 M122 84 q12 -8 24 0" stroke="${ink}" stroke-width="3" fill="none"/>`;

  const mouth =
    expr === "cope" || expr === "smug"
      ? `<path d="M92 128 q18 10 36 0" stroke="${ink}" stroke-width="4" fill="none"/>`
      : expr === "cry" || expr === "panic" || expr === "shock"
        ? `<ellipse cx="110" cy="132" rx="10" ry="12" fill="${ink}"/>`
        : expr === "rage"
          ? `<path d="M90 136 q20 -16 40 0" stroke="${ink}" stroke-width="4" fill="none"/>`
          : expr === "dead"
            ? `<path d="M92 132 h36" stroke="${ink}" stroke-width="4"/>`
            : expr === "smirk"
              ? `<path d="M96 128 q20 14 34 -2" stroke="${ink}" stroke-width="4" fill="none"/>`
              : `<path d="M94 130 q16 8 32 0" stroke="${ink}" stroke-width="4" fill="none"/>`;

  return `<g>
    <ellipse cx="110" cy="108" rx="52" ry="58" fill="${skin}" stroke="${ink}" stroke-width="4"/>
    ${eyes}${mouth}
  </g>`;
}

function body(character: string, pose: string, palette: SceneSpec["palette"], expression = "panic"): string {
  const { accent, accent2, ink, skin } = palette;
  const shirt =
    character === "chad"
      ? accent2
      : character === "clown"
        ? "#f4d35e"
        : character === "ghost"
          ? "#dfe7ff"
          : character === "robot"
            ? "#9aa7b8"
            : character === "skeleton"
              ? "#efe6d6"
              : accent;

  const arms =
    pose === "shrug"
      ? `<path d="M62 188 q-28 -8 -36 -28 M158 188 q28 -8 36 -28" stroke="${skin}" stroke-width="12" fill="none" stroke-linecap="round"/>`
      : pose === "point"
        ? `<path d="M62 190 q-20 18 -18 40 M158 186 q40 -10 62 -28" stroke="${skin}" stroke-width="12" fill="none" stroke-linecap="round"/>`
        : pose === "flex"
          ? `<path d="M64 186 q-26 -24 -8 -46 M156 186 q26 -24 8 -46" stroke="${skin}" stroke-width="12" fill="none" stroke-linecap="round"/>`
          : pose === "facepalm"
            ? `<path d="M62 190 q-16 24 -8 44 M150 176 q-8 -28 8 -46" stroke="${skin}" stroke-width="12" fill="none" stroke-linecap="round"/>`
            : pose === "hide"
              ? `<path d="M70 188 q-8 28 6 46 M150 188 q8 28 -6 46" stroke="${skin}" stroke-width="12" fill="none" stroke-linecap="round"/>`
              : pose === "run"
                ? `<path d="M64 188 q-30 10 -40 34 M156 188 q34 -18 48 -8" stroke="${skin}" stroke-width="12" fill="none" stroke-linecap="round"/>`
                : `<path d="M64 190 q-22 22 -16 46 M156 190 q22 22 16 46" stroke="${skin}" stroke-width="12" fill="none" stroke-linecap="round"/>`;

  const extras =
    character === "doomer"
      ? `<path d="M62 78 q48 -46 96 0 v18 h-96z" fill="#2b2b33" stroke="${ink}" stroke-width="3"/>`
      : character === "clown"
        ? `<circle cx="110" cy="128" r="8" fill="#e23d3d"/><path d="M58 70 q20 -28 40 -8 q18 -30 40 -6 q22 -24 36 8" fill="#ff5d8f" stroke="${ink}" stroke-width="3"/>`
        : character === "chad"
          ? `<path d="M70 150 h80 v18 h-80z" fill="#d9a066"/><path d="M78 58 h64 v16 h-64z" fill="#3b2a1d"/>`
          : character === "brain"
            ? `<path d="M70 62 q40 -36 80 0 q10 24 -8 34 h-64 q-18 -10 -8 -34z" fill="#ff8fab" stroke="${ink}" stroke-width="3"/>`
            : character === "sniper"
              ? `<rect x="78" y="86" width="64" height="16" rx="4" fill="#1b1f24"/><circle cx="150" cy="94" r="10" fill="none" stroke="${accent2}" stroke-width="3"/>`
              : character === "archaeologist"
                ? `<path d="M64 70 h92 l-10 18 h-72z" fill="#c4a574" stroke="${ink}" stroke-width="3"/>`
                : character === "whale"
                  ? `<ellipse cx="110" cy="70" rx="46" ry="16" fill="${accent2}"/>`
                  : character === "cat"
                    ? `<path d="M68 70 l12 -28 l18 22 M152 70 l-12 -28 l-18 22" fill="${skin}" stroke="${ink}" stroke-width="3"/>`
                    : character === "frog"
                      ? `<circle cx="78" cy="62" r="16" fill="#7dce6a" stroke="${ink}" stroke-width="3"/><circle cx="142" cy="62" r="16" fill="#7dce6a" stroke="${ink}" stroke-width="3"/>`
                      : character === "dog"
                        ? `<ellipse cx="62" cy="100" rx="16" ry="28" fill="#c9844a"/><ellipse cx="158" cy="100" rx="16" ry="28" fill="#c9844a"/>`
                        : character === "npc"
                          ? `<rect x="78" y="88" width="64" height="18" rx="3" fill="#222"/><text x="110" y="102" text-anchor="middle" font-size="12" fill="#9cff57" font-family="monospace">NPC</text>`
                          : character === "paper"
                            ? `<rect x="48" y="168" width="28" height="36" rx="4" fill="#f7f1e3" stroke="${ink}" stroke-width="3"/><rect x="144" y="168" width="28" height="36" rx="4" fill="#f7f1e3" stroke="${ink}" stroke-width="3"/>`
                            : character === "diamond"
                              ? `<polygon points="62,176 78,160 94,176 78,198" fill="#7de3ff" stroke="${ink}" stroke-width="3"/><polygon points="126,176 142,160 158,176 142,198" fill="#7de3ff" stroke="${ink}" stroke-width="3"/>`
                              : "";

  if (character === "ghost") {
    return `<g>
      <path d="M58 150 q0 -90 52 -90 q52 0 52 90 v70 l-16 -12 -18 14 -18 -14 -18 14 -18 -14 -16 12z" fill="#e8eeff" stroke="${ink}" stroke-width="4"/>
      ${face("dead", "#e8eeff", ink)}
    </g>`;
  }

  if (character === "skeleton") {
    return `<g>
      ${face("dead", "#f3ead7", ink)}
      <rect x="86" y="166" width="48" height="70" rx="8" fill="#f3ead7" stroke="${ink}" stroke-width="3"/>
      <path d="M70 180 h80 M78 198 h64 M86 216 h48" stroke="${ink}" stroke-width="3"/>
    </g>`;
  }

  return `<g>
    ${arms}
    <rect x="70" y="164" width="80" height="78" rx="18" fill="${shirt}" stroke="${ink}" stroke-width="4"/>
    ${face(character === "smile" ? "cope" : expression, skin, ink, character)}
    ${extras}
  </g>`;
}

function prop(name: string, x: number, y: number, palette: SceneSpec["palette"]): string {
  const { accent, accent2, ink } = palette;
  switch (name) {
    case "laptop":
      return `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="70" height="44" rx="4" fill="#1b2230" stroke="${ink}" stroke-width="3"/><rect x="6" y="6" width="58" height="30" fill="${accent}"/><rect x="-6" y="44" width="82" height="8" rx="2" fill="#2c3548"/></g>`;
    case "chart-down":
      return `<g transform="translate(${x} ${y})"><rect width="78" height="54" rx="6" fill="#141a24" stroke="${ink}" stroke-width="3"/><path d="M8 14 l18 10 14 -6 16 22 14 -4" fill="none" stroke="#ff5d73" stroke-width="4"/></g>`;
    case "chart-up":
      return `<g transform="translate(${x} ${y})"><rect width="78" height="54" rx="6" fill="#141a24" stroke="${ink}" stroke-width="3"/><path d="M8 40 l16 -8 14 6 16 -20 16 -8" fill="none" stroke="#3ee0a0" stroke-width="4"/></g>`;
    case "tombstone":
      return `<g transform="translate(${x} ${y})"><path d="M10 70 v-40 q20 -28 40 0 v40z" fill="#8b93a7" stroke="${ink}" stroke-width="3"/><text x="30" y="42" text-anchor="middle" font-size="11" fill="${ink}" font-family="sans-serif">RIP</text></g>`;
    case "burning-chair":
      return `<g transform="translate(${x} ${y})"><rect x="16" y="28" width="36" height="28" fill="#8a4b2f" stroke="${ink}" stroke-width="3"/><path d="M18 28 q8 -24 16 -8 q8 -26 18 -4 q8 -18 14 2" fill="#ff7a18"/><path d="M22 56 v22 M46 56 v22" stroke="${ink}" stroke-width="4"/></g>`;
    case "clown-wig":
      return `<g transform="translate(${x} ${y})"><path d="M8 36 q10 -30 28 -10 q16 -28 32 -4 q12 -20 24 8" fill="#ff5d8f" stroke="${ink}" stroke-width="3"/></g>`;
    case "paper-hands":
      return `<g transform="translate(${x} ${y})"><rect width="34" height="44" rx="4" fill="#f7f1e3" stroke="${ink}" stroke-width="3"/><path d="M8 12 h18 M8 22 h18 M8 32 h12" stroke="${ink}" stroke-width="2"/></g>`;
    case "diamond-hands":
      return `<g transform="translate(${x} ${y})"><polygon points="24,0 48,24 24,56 0,24" fill="#7de3ff" stroke="${ink}" stroke-width="3"/></g>`;
    case "scope":
      return `<g transform="translate(${x} ${y})"><circle cx="28" cy="28" r="24" fill="none" stroke="${accent2}" stroke-width="5"/><circle cx="28" cy="28" r="6" fill="${accent}"/><path d="M28 0 v56 M0 28 h56" stroke="${accent2}" stroke-width="2"/></g>`;
    case "trash":
      return `<g transform="translate(${x} ${y})"><rect x="8" y="16" width="40" height="48" rx="4" fill="#6b7280" stroke="${ink}" stroke-width="3"/><rect x="4" y="8" width="48" height="10" rx="2" fill="#9ca3af" stroke="${ink}" stroke-width="3"/></g>`;
    case "crown":
      return `<g transform="translate(${x} ${y})"><path d="M4 36 l10 -24 14 16 14 -22 14 22 14 -16 10 24z" fill="#f5c542" stroke="${ink}" stroke-width="3"/></g>`;
    case "rocket-crash":
      return `<g transform="translate(${x} ${y})"><path d="M28 4 l16 28 -16 10 -16 -10z" fill="${accent}" stroke="${ink}" stroke-width="3"/><path d="M12 40 l-8 18 M44 40 l8 18" stroke="#ff7a18" stroke-width="4"/></g>`;
    case "toilet-paper":
      return `<g transform="translate(${x} ${y})"><circle cx="24" cy="24" r="20" fill="#f7f1e3" stroke="${ink}" stroke-width="3"/><circle cx="24" cy="24" r="7" fill="#d6c7b0"/></g>`;
    case "phone":
      return `<g transform="translate(${x} ${y})"><rect width="28" height="50" rx="5" fill="#111827" stroke="${ink}" stroke-width="3"/><rect x="4" y="8" width="20" height="32" fill="${accent}"/></g>`;
    case "coffee":
      return `<g transform="translate(${x} ${y})"><rect x="6" y="12" width="30" height="28" rx="4" fill="#f3e6d4" stroke="${ink}" stroke-width="3"/><path d="M36 18 h10 q8 8 0 16 h-10" fill="none" stroke="${ink}" stroke-width="3"/><path d="M14 6 q4 -8 8 0 M24 6 q4 -8 8 0" stroke="#fff" stroke-width="2" fill="none"/></g>`;
    case "skull":
      return `<g transform="translate(${x} ${y})"><ellipse cx="24" cy="22" rx="20" ry="18" fill="#f3ead7" stroke="${ink}" stroke-width="3"/><circle cx="16" cy="22" r="4" fill="${ink}"/><circle cx="32" cy="22" r="4" fill="${ink}"/><path d="M16 40 h16" stroke="${ink}" stroke-width="3"/></g>`;
    case "candle":
      return `<g transform="translate(${x} ${y})"><rect x="16" y="18" width="16" height="36" fill="#f7f1e3" stroke="${ink}" stroke-width="3"/><path d="M24 18 q8 -16 0 -22 q-8 6 0 22" fill="#ffb703"/></g>`;
    case "sandwich":
      return `<g transform="translate(${x} ${y})"><path d="M4 28 h56 l-8 16 h-40z" fill="#e9c46a" stroke="${ink}" stroke-width="3"/><rect x="8" y="20" width="48" height="10" fill="#2a9d8f"/><path d="M6 20 h52 l-6 -12 h-40z" fill="#f4a261" stroke="${ink}" stroke-width="3"/></g>`;
    case "flag-red":
      return `<g transform="translate(${x} ${y})"><path d="M8 4 v60" stroke="${ink}" stroke-width="4"/><path d="M10 6 h40 l-8 14 8 14 h-40z" fill="#ff5d73" stroke="${ink}" stroke-width="3"/></g>`;
    case "flag-green":
      return `<g transform="translate(${x} ${y})"><path d="M8 4 v60" stroke="${ink}" stroke-width="4"/><path d="M10 6 h40 l-8 14 8 14 h-40z" fill="#3ee0a0" stroke="${ink}" stroke-width="3"/></g>`;
    case "money-bag":
      return `<g transform="translate(${x} ${y})"><path d="M16 18 q16 -16 32 0 l8 40 h-48z" fill="#d4a373" stroke="${ink}" stroke-width="3"/><text x="32" y="46" text-anchor="middle" font-size="16" fill="${ink}" font-family="sans-serif">$</text></g>`;
    case "empty-wallet":
      return `<g transform="translate(${x} ${y})"><rect width="58" height="40" rx="6" fill="#3f3f46" stroke="${ink}" stroke-width="3"/><rect x="34" y="14" width="24" height="14" rx="3" fill="${accent}"/></g>`;
    case "moon":
      return `<g transform="translate(${x} ${y})"><circle cx="24" cy="24" r="20" fill="#f4e7b2"/><circle cx="32" cy="18" r="16" fill="${palette.bg}"/></g>`;
    case "clock-3am":
      return `<g transform="translate(${x} ${y})"><circle cx="26" cy="26" r="24" fill="#111827" stroke="${ink}" stroke-width="3"/><path d="M26 26 v-14 M26 26 l10 6" stroke="${accent}" stroke-width="3"/><text x="26" y="58" text-anchor="middle" font-size="10" fill="${ink}" font-family="sans-serif">3 AM</text></g>`;
    case "wendys-bag":
      return `<g transform="translate(${x} ${y})"><path d="M8 16 h44 l-4 44 h-36z" fill="#e11d48" stroke="${ink}" stroke-width="3"/><text x="30" y="44" text-anchor="middle" font-size="10" fill="#fff" font-family="sans-serif">W</text></g>`;
    case "uno-card":
      return `<g transform="translate(${x} ${y})"><rect width="36" height="52" rx="4" fill="#2563eb" stroke="${ink}" stroke-width="3"/><text x="18" y="32" text-anchor="middle" font-size="11" fill="#fff" font-family="sans-serif">UNO</text></g>`;
    case "butterfly":
      return `<g transform="translate(${x} ${y})"><ellipse cx="14" cy="20" rx="12" ry="16" fill="${accent}"/><ellipse cx="38" cy="20" rx="12" ry="16" fill="${accent2}"/><rect x="24" y="10" width="4" height="24" fill="${ink}"/></g>`;
    case "sign":
      return `<g transform="translate(${x} ${y})"><rect width="64" height="36" rx="4" fill="#f7f1e3" stroke="${ink}" stroke-width="3"/><path d="M32 36 v24" stroke="${ink}" stroke-width="4"/></g>`;
    case "trophy":
      return `<g transform="translate(${x} ${y})"><path d="M12 8 h36 v16 q0 18 -18 18 q-18 0 -18 -18z" fill="#f5c542" stroke="${ink}" stroke-width="3"/><rect x="24" y="42" width="12" height="12" fill="#f5c542"/><rect x="16" y="54" width="28" height="8" fill="#f5c542"/></g>`;
    case "broom":
      return `<g transform="translate(${x} ${y})"><path d="M28 4 v36" stroke="#c4a574" stroke-width="5"/><path d="M10 40 h36 l-6 24 h-24z" fill="#e9c46a" stroke="${ink}" stroke-width="3"/></g>`;
    default:
      return `<g transform="translate(${x} ${y})"><circle cx="20" cy="20" r="16" fill="${accent}" stroke="${ink}" stroke-width="3"/></g>`;
  }
}

function background(scene: SceneSpec): string {
  const { bg, bg2, accent, accent2, glow } = scene.palette;
  const common = `<rect width="400" height="400" fill="${bg}"/><rect y="250" width="400" height="150" fill="${bg2}"/>`;
  switch (scene.bg) {
    case "night-room":
      return `${common}<circle cx="320" cy="70" r="28" fill="#f4e7b2"/><rect x="40" y="70" width="120" height="90" fill="#0b1220" stroke="${accent}" stroke-width="3"/><rect x="52" y="82" width="96" height="66" fill="${accent2}" opacity="0.35"/>`;
    case "graveyard":
      return `${common}<ellipse cx="200" cy="300" rx="180" ry="30" fill="#1a1f18"/><path d="M40 250 v-50 q18 -24 36 0 v50 M120 250 v-40 q16 -22 32 0 v40 M300 250 v-56 q20 -26 40 0 v56" fill="#6b7280"/>`;
    case "burning-room":
      return `${common}<rect x="30" y="40" width="340" height="220" fill="#3b1d12"/><path d="M40 250 q30 -80 60 -20 q20 -70 50 -10 q30 -90 70 -16 q24 -60 50 -8 q30 -70 70 -12" fill="#ff7a18" opacity="0.85"/>`;
    case "wendys":
      return `${common}<rect x="0" y="0" width="400" height="120" fill="#e11d48"/><text x="200" y="74" text-anchor="middle" font-size="42" fill="#fff" font-family="sans-serif" font-weight="700">W</text><rect x="40" y="180" width="320" height="18" fill="#f8fafc"/>`;
    case "trading-desk":
      return `${common}<rect x="30" y="50" width="150" height="100" fill="#0b1220" stroke="${accent}" stroke-width="3"/><rect x="210" y="40" width="160" height="120" fill="#0b1220" stroke="${accent2}" stroke-width="3"/><path d="M44 120 l30 -20 24 10 28 -36 30 16" fill="none" stroke="#3ee0a0" stroke-width="4"/><path d="M226 70 l28 16 22 -8 30 28 34 -10" fill="none" stroke="#ff5d73" stroke-width="4"/>`;
    case "toilet":
      return `${common}<rect x="250" y="150" width="90" height="110" rx="20" fill="#dbe4ee" stroke="#94a3b8" stroke-width="4"/><ellipse cx="295" cy="168" rx="40" ry="16" fill="#f8fafc"/>`;
    case "galaxy":
      return `<rect width="400" height="400" fill="#070616"/><circle cx="80" cy="70" r="2" fill="#fff"/><circle cx="140" cy="40" r="1.5" fill="#fff"/><circle cx="300" cy="90" r="2" fill="#fff"/><circle cx="250" cy="50" r="1.5" fill="#fff"/><circle cx="200" cy="160" r="70" fill="${accent}" opacity="0.25"/><circle cx="200" cy="160" r="36" fill="${glow}" opacity="0.5"/>`;
    case "museum":
      return `${common}<rect x="40" y="40" width="90" height="110" fill="#1f2937" stroke="${accent}" stroke-width="4"/><rect x="270" y="50" width="90" height="100" fill="#1f2937" stroke="${accent2}" stroke-width="4"/><rect x="0" y="300" width="400" height="20" fill="#111827"/>`;
    case "rain-city":
      return `${common}<rect x="30" y="80" width="50" height="170" fill="#1f2937"/><rect x="100" y="50" width="70" height="200" fill="#111827"/><rect x="200" y="90" width="60" height="160" fill="#1f2937"/><rect x="290" y="40" width="70" height="210" fill="#0f172a"/><path d="M40 20 l-10 30 M90 10 l-10 30 M160 24 l-10 30 M240 8 l-10 30 M320 18 l-10 30" stroke="#93c5fd" stroke-width="2"/>`;
    case "casino":
      return `${common}<circle cx="80" cy="80" r="28" fill="#ef4444"/><circle cx="200" cy="60" r="28" fill="#f59e0b"/><circle cx="320" cy="80" r="28" fill="#22c55e"/><rect x="60" y="200" width="280" height="20" fill="#7f1d1d"/>`;
    case "launchpad":
      return `${common}<rect x="150" y="180" width="100" height="20" fill="#64748b"/><path d="M200 40 l24 90 h-48z" fill="${accent}"/><path d="M176 130 l-16 40 M224 130 l16 40" stroke="#ff7a18" stroke-width="5"/>`;
    case "courtroom":
      return `${common}<rect x="40" y="40" width="320" height="24" fill="#7c5a3a"/><rect x="160" y="150" width="80" height="100" fill="#5b3b24"/><circle cx="200" cy="120" r="18" fill="#f5c542"/>`;
    case "dojo":
      return `${common}<rect x="0" y="0" width="400" height="80" fill="#7f1d1d"/><path d="M40 250 h320" stroke="#f8fafc" stroke-width="6"/><circle cx="200" cy="90" r="24" fill="#f8fafc"/>`;
    case "subway":
      return `${common}<rect x="20" y="40" width="360" height="160" rx="20" fill="#111827" stroke="${accent}" stroke-width="4"/><rect x="50" y="70" width="80" height="50" fill="${accent2}" opacity="0.4"/><rect x="270" y="70" width="80" height="50" fill="${accent}" opacity="0.4"/>`;
    case "rooftop":
      return `${common}<rect x="0" y="180" width="400" height="80" fill="#1e293b"/><rect x="40" y="100" width="40" height="80" fill="#334155"/><rect x="300" y="80" width="50" height="100" fill="#334155"/><circle cx="320" cy="50" r="18" fill="#f4e7b2"/>`;
    case "basement":
      return `${common}<rect x="20" y="20" width="360" height="230" fill="#1c1917"/><path d="M40 40 h40 M80 40 v40 M320 40 h40 M320 40 v40" stroke="#78716c" stroke-width="4"/>`;
    case "server-room":
      return `${common}<rect x="40" y="40" width="70" height="200" fill="#0f172a" stroke="${accent}" stroke-width="3"/><rect x="160" y="40" width="70" height="200" fill="#0f172a" stroke="${accent2}" stroke-width="3"/><rect x="280" y="40" width="70" height="200" fill="#0f172a" stroke="${glow}" stroke-width="3"/><circle cx="75" cy="70" r="4" fill="#22c55e"/><circle cx="195" cy="90" r="4" fill="#f59e0b"/><circle cx="315" cy="60" r="4" fill="#ef4444"/>`;
    case "beach":
      return `<rect width="400" height="400" fill="#38bdf8"/><rect y="230" width="400" height="170" fill="#f4d7a1"/><circle cx="320" cy="70" r="30" fill="#fde68a"/>`;
    case "office":
      return `${common}<rect x="40" y="40" width="140" height="90" fill="#0f172a" stroke="${accent}" stroke-width="3"/><rect x="230" y="180" width="120" height="16" fill="#64748b"/><rect x="250" y="120" width="80" height="60" fill="#1e293b"/>`;
    default:
      return `${common}<circle cx="200" cy="120" r="80" fill="${accent}" opacity="0.18"/><rect x="40" y="40" width="320" height="180" fill="none" stroke="${accent2}" stroke-width="4"/>`;
  }
}

function motif(scene: SceneSpec): string {
  const { accent, glow } = scene.palette;
  switch (scene.motif) {
    case "scanlines":
      return `<g opacity="0.12">${Array.from({ length: 20 }, (_, i) => `<rect y="${i * 20}" width="400" height="2" fill="#fff"/>`).join("")}</g>`;
    case "foil-rays":
      return `<g opacity="0.18">${Array.from({ length: 12 }, (_, i) => `<path d="M200 200 L${200 + Math.cos((i * Math.PI) / 6) * 260} ${200 + Math.sin((i * Math.PI) / 6) * 260}" stroke="${glow}" stroke-width="8"/>`).join("")}</g>`;
    case "halftone":
      return `<g opacity="0.16">${Array.from({ length: 36 }, (_, i) => `<circle cx="${(i % 9) * 46 + 20}" cy="${Math.floor(i / 9) * 46 + 20}" r="${(i % 3) + 2}" fill="${accent}"/>`).join("")}</g>`;
    case "grid":
      return `<g opacity="0.14" stroke="${accent}" stroke-width="1">${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 50} 0 v400 M0 ${i * 50} h400"/>`).join("")}</g>`;
    case "stars":
      return `<g fill="${glow}" opacity="0.7"><circle cx="40" cy="40" r="2"/><circle cx="90" cy="80" r="1.5"/><circle cx="340" cy="50" r="2"/><circle cx="300" cy="120" r="1.5"/><circle cx="60" cy="180" r="2"/></g>`;
    case "embers":
      return `<g fill="#ffb703" opacity="0.7"><circle cx="50" cy="300" r="3"/><circle cx="90" cy="260" r="2"/><circle cx="330" cy="280" r="3"/><circle cx="300" cy="240" r="2"/></g>`;
    case "rain":
      return `<g stroke="#93c5fd" stroke-width="2" opacity="0.45">${Array.from({ length: 16 }, (_, i) => `<path d="M${20 + i * 24} 10 l-8 28"/>`).join("")}</g>`;
    case "confetti":
      return `<g opacity="0.7"><rect x="40" y="40" width="8" height="8" fill="${accent}"/><rect x="340" y="70" width="8" height="8" fill="${glow}"/><rect x="80" y="120" width="8" height="8" fill="#fff"/><rect x="300" y="150" width="8" height="8" fill="${accent}"/></g>`;
    case "cracks":
      return `<path d="M20 40 l40 30 -10 40 30 20 M360 60 l-30 40 16 28" fill="none" stroke="${glow}" stroke-width="2" opacity="0.5"/>`;
    case "bubbles":
      return `<g fill="none" stroke="${glow}" opacity="0.4"><circle cx="60" cy="80" r="16"/><circle cx="330" cy="110" r="22"/><circle cx="90" cy="300" r="12"/></g>`;
    case "runes":
      return `<g fill="${glow}" opacity="0.45" font-family="serif" font-size="18"><text x="30" y="50">ᚠ</text><text x="350" y="80">ᚢ</text><text x="40" y="340">ᚦ</text><text x="340" y="330">ᚨ</text></g>`;
    case "ticker":
      return `<g opacity="0.35" fill="${accent}" font-family="monospace" font-size="12"><text x="16" y="24">SOL  BUY  SELL  RUG  HOLD</text><text x="16" y="388">WICK  FEE  BAG  EXIT  COPE</text></g>`;
    case "hex":
      return `<g fill="none" stroke="${accent}" opacity="0.25"><polygon points="40,40 60,28 80,40 80,64 60,76 40,64"/><polygon points="320,300 340,288 360,300 360,324 340,336 320,324"/></g>`;
    case "waves":
      return `<path d="M0 360 q50 -20 100 0 t100 0 t100 0 t100 0" fill="none" stroke="${glow}" stroke-width="4" opacity="0.4"/>`;
    default:
      return `<g fill="${glow}" opacity="0.6"><circle cx="48" cy="48" r="3"/><circle cx="352" cy="64" r="2"/><circle cx="70" cy="330" r="2"/></g>`;
  }
}

function signatureScene(scene: SceneSpec): string | null {
  const p = scene.palette;
  switch (scene.signature) {
    case "are-you-winning-son":
      return `<g>
        <rect width="400" height="400" fill="#1b1410"/>
        <rect x="0" y="0" width="150" height="400" fill="#3b2a22"/>
        <rect x="150" y="40" width="18" height="320" fill="#2a1d18"/>
        <g transform="translate(20 90)">${body("dad", "stand", p)}</g>
        <g transform="translate(190 150) scale(0.78)">${body("kid", "sit", p)}</g>
        ${prop("laptop", 250, 250, p)}
        ${prop("chart-down", 300, 70, p)}
        <text x="200" y="36" text-anchor="middle" fill="${p.ink}" font-size="18" font-family="sans-serif">Are you winning, son?</text>
      </g>`;
    case "why-are-you-gay":
      return `<g>
        <rect width="400" height="400" fill="#201018"/>
        <g transform="translate(20 80)">${body("chad", "point", p)}</g>
        <g transform="translate(190 110) scale(0.9)">${body("wojak", "hide", p)}</g>
        ${prop("sign", 150, 30, p)}
        <text x="200" y="380" text-anchor="middle" fill="${p.accent}" font-size="16" font-family="sans-serif">the bags testified</text>
      </g>`;
    case "this-is-fine":
      return `<g>
        ${background({ ...scene, bg: "burning-room" })}
        ${prop("burning-chair", 168, 214, p)}
        <g transform="translate(78 86)">${body("dog", "sit", { ...p, skin: "#d9a066" }, "zen")}</g>
        ${prop("coffee", 268, 236, p)}
        <text x="200" y="40" text-anchor="middle" fill="#fff" font-size="22" font-family="sans-serif">THIS IS FINE</text>
      </g>`;
    case "zero-trades-zero-losses":
      return `<g>
        ${background({ ...scene, bg: "dojo" })}
        <g transform="translate(90 78)">${body("chad", "flex", p, "zen")}</g>
        ${prop("trophy", 36, 246, p)}
        ${prop("empty-wallet", 292, 250, p)}
        <text x="200" y="42" text-anchor="middle" fill="#fff" font-size="18" font-family="sans-serif">UNDEFEATED</text>
      </g>`;
    case "he-bought-dump-it":
      return `<g>
        ${background({ ...scene, bg: "trading-desk" })}
        <g transform="translate(40 90)">${body("wojak", "shock", p)}</g>
        ${prop("chart-down", 250, 80, p)}
        ${prop("flag-red", 310, 200, p)}
        <text x="250" y="180" fill="${p.accent}" font-size="20" font-family="sans-serif">DUMP IT</text>
      </g>`;
    case "first-time":
      return `<g>
        ${background({ ...scene, bg: "casino" })}
        <g transform="translate(90 80)">${body("wojak", "stand", p)}</g>
        ${prop("money-bag", 40, 250, p)}
        ${prop("sign", 270, 240, p)}
        <text x="200" y="50" text-anchor="middle" fill="#fff" font-size="22" font-family="sans-serif">First time?</text>
      </g>`;
    case "clown-makeup-complete":
      return `<g>
        ${background({ ...scene, bg: "meme-stage" })}
        <g transform="translate(90 70)">${body("clown", "shrug", p)}</g>
        ${prop("clown-wig", 40, 40, p)}
        ${prop("mirror", 300, 80, p)}
      </g>`;
    case "hide-the-pain-holder":
      return `<g>
        ${background({ ...scene, bg: "office" })}
        <g transform="translate(90 70)">${body("smile", "stand", p)}</g>
        ${prop("chart-down", 280, 60, p)}
        ${prop("coffee", 40, 250, p)}
      </g>`;
    case "sir-this-is-a-wendys":
      return `<g>
        ${background({ ...scene, bg: "wendys" })}
        <g transform="translate(40 120)">${body("wojak", "point", p)}</g>
        ${prop("wendys-bag", 280, 220, p)}
        <text x="200" y="150" text-anchor="middle" fill="#fff" font-size="16" font-family="sans-serif">Sir, this is a Wendy's</text>
      </g>`;
    case "galaxy-brain-exit":
      return `<g>
        ${background({ ...scene, bg: "galaxy" })}
        <g transform="translate(90 80)">${body("brain", "flex", p)}</g>
        ${prop("chart-up", 280, 40, p)}
        ${prop("crown", 40, 40, p)}
      </g>`;
    case "task-failed-successfully":
      return `<g>
        ${background({ ...scene, bg: "server-room" })}
        <g transform="translate(90 80)">${body("robot", "shrug", p)}</g>
        ${prop("trophy", 40, 250, p)}
        ${prop("chart-down", 280, 250, p)}
      </g>`;
    case "never-financially-recovering":
      return `<g>
        ${background({ ...scene, bg: "rain-city" })}
        <g transform="translate(90 90)">${body("doomer", "kneel", p)}</g>
        ${prop("skull", 40, 250, p)}
        ${prop("empty-wallet", 290, 260, p)}
      </g>`;
    case "wojak-at-3-am":
      return `<g>
        ${background({ ...scene, bg: "night-room" })}
        <g transform="translate(70 100)">${body("wojak", "sit", p)}</g>
        ${prop("laptop", 230, 230, p)}
        ${prop("clock-3am", 300, 40, p)}
      </g>`;
    case "stonks-not":
      return `<g>
        ${background({ ...scene, bg: "meme-stage" })}
        <g transform="translate(40 90)">${body("wojak", "point", p)}</g>
        ${prop("chart-down", 250, 80, p)}
        <text x="280" y="180" fill="#ff5d73" font-size="28" font-family="sans-serif">NOT</text>
      </g>`;
    case "shut-up-take-my-sol":
      return `<g>
        ${background({ ...scene, bg: "launchpad" })}
        <g transform="translate(40 90)">${body("wojak", "run", p)}</g>
        ${prop("money-bag", 280, 230, p)}
        ${prop("rocket-crash", 300, 40, p)}
      </g>`;
    case "one-does-not-simply-take-profit":
      return `<g>
        ${background({ ...scene, bg: "dojo" })}
        <g transform="translate(90 80)">${body("chad", "stand", p)}</g>
        ${prop("flag-green", 40, 220, p)}
        ${prop("diamond-hands", 300, 230, p)}
      </g>`;
    case "drake-said-no-to-profit":
      return `<g>
        <rect width="400" height="400" fill="#111827"/>
        <rect x="20" y="30" width="360" height="150" rx="12" fill="#1f2937"/>
        <rect x="20" y="210" width="360" height="150" rx="12" fill="#1f2937"/>
        <g transform="translate(30 40) scale(0.55)">${body("chad", "hide", p)}</g>
        <g transform="translate(30 220) scale(0.55)">${body("chad", "point", p)}</g>
        <text x="220" y="115" fill="#ff5d73" font-size="22" font-family="sans-serif">TAKE PROFIT</text>
        <text x="220" y="295" fill="#3ee0a0" font-size="22" font-family="sans-serif">HOLD TOP</text>
      </g>`;
    case "distracted-boyfriend-chart":
      return `<g>
        ${background({ ...scene, bg: "subway" })}
        <g transform="translate(10 120) scale(0.7)">${body("wojak", "stand", p)}</g>
        <g transform="translate(140 100) scale(0.75)">${body("chad", "point", p)}</g>
        <g transform="translate(270 120) scale(0.7)">${body("frog", "stand", p)}</g>
      </g>`;
    case "disaster-girl-portfolio":
      return `<g>
        ${background({ ...scene, bg: "burning-room" })}
        <g transform="translate(40 100)">${body("kid", "stand", p)}</g>
        ${prop("tombstone", 280, 220, p)}
        ${prop("skull", 320, 80, p)}
      </g>`;
    case "is-this-a-loss":
      return `<g>
        ${background({ ...scene, bg: "basement" })}
        <g transform="translate(40 90)">${body("wojak", "stand", p)}</g>
        ${prop("butterfly", 280, 80, p)}
        ${prop("chart-down", 250, 220, p)}
        <text x="290" y="70" fill="${p.ink}" font-size="14" font-family="sans-serif">Is this a loss?</text>
      </g>`;
    case "press-f-to-pay-respects":
      return `<g>
        ${background({ ...scene, bg: "graveyard" })}
        <g transform="translate(90 80)">${body("ghost", "stand", p)}</g>
        ${prop("tombstone", 40, 230, p)}
        ${prop("tombstone", 300, 230, p)}
        <text x="200" y="50" text-anchor="middle" fill="#fff" font-size="22" font-family="sans-serif">PRESS F</text>
      </g>`;
    case "graveyard-curator":
      return `<g>
        ${background({ ...scene, bg: "graveyard" })}
        <g transform="translate(90 80)">${body("archaeologist", "stand", p)}</g>
        ${prop("tombstone", 30, 230, p)}
        ${prop("broom", 310, 230, p)}
      </g>`;
    case "night-shift-degen":
      return `<g>
        ${background({ ...scene, bg: "night-room" })}
        <g transform="translate(80 90)">${body("doomer", "sit", p)}</g>
        ${prop("laptop", 240, 230, p)}
        ${prop("coffee", 40, 260, p)}
        ${prop("moon", 320, 30, p)}
      </g>`;
    case "millisecond-sniper":
      return `<g>
        ${background({ ...scene, bg: "rooftop" })}
        <g transform="translate(80 80)">${body("sniper", "stand", p)}</g>
        ${prop("scope", 280, 60, p)}
        ${prop("clock-3am", 40, 250, p)}
      </g>`;
    case "diamond-hands-to-zero":
      return `<g>
        ${background({ ...scene, bg: "graveyard" })}
        <g transform="translate(90 80)">${body("diamond", "flex", p)}</g>
        ${prop("chart-down", 280, 60, p)}
        ${prop("tombstone", 40, 240, p)}
      </g>`;
    case "ghost-wallet":
      return `<g>
        ${background({ ...scene, bg: "night-room" })}
        <g transform="translate(90 70)">${body("ghost", "float", p)}</g>
        ${prop("empty-wallet", 40, 260, p)}
        ${prop("moon", 310, 40, p)}
      </g>`;
    case "actual-profit-rare":
      return `<g>
        ${background({ ...scene, bg: "casino" })}
        <g transform="translate(90 70)">${body("chad", "flex", p)}</g>
        ${prop("trophy", 40, 240, p)}
        ${prop("chart-up", 270, 230, p)}
        ${prop("crown", 300, 40, p)}
      </g>`;
    case "pump-fun-regular":
      return `<g>
        ${background({ ...scene, bg: "launchpad" })}
        <g transform="translate(80 90)">${body("frog", "run", p)}</g>
        ${prop("rocket-crash", 290, 40, p)}
        ${prop("phone", 40, 250, p)}
      </g>`;
    case "priority-fee-philanthropist":
      return `<g>
        ${background({ ...scene, bg: "server-room" })}
        <g transform="translate(90 80)">${body("whale", "stand", p)}</g>
        ${prop("money-bag", 40, 250, p)}
        ${prop("crown", 300, 240, p)}
      </g>`;
    case "exit-liquidity":
      return `<g>
        ${background({ ...scene, bg: "casino" })}
        <g transform="translate(80 90)">${body("wojak", "shock", p)}</g>
        ${prop("flag-red", 300, 200, p)}
        ${prop("sandwich", 40, 250, p)}
      </g>`;
    default:
      return null;
  }
}

function layoutTransform(layout: string): string {
  switch (layout) {
    case "left":
      return "translate(20 70)";
    case "right":
      return "translate(170 70)";
    case "split":
      return "translate(40 90) scale(0.92)";
    case "closeup":
      return "translate(70 40) scale(1.12)";
    default:
      return "translate(90 70)";
  }
}

export function renderRoastArtSvg(titleId: string, size = 400): string {
  const scene = getScene(titleId);
  const title = getTitle(titleId);
  const signature = signatureScene({ ...scene, signature: titleId }) ?? signatureScene(scene);
  const inner =
    signature ??
    `<g>
      ${background(scene)}
      ${motif(scene)}
      <g transform="${layoutTransform(scene.layout)}">${body(scene.character, scene.pose, scene.palette, scene.expression)}</g>
      ${prop(scene.props[0], 24, 300, scene.palette)}
      ${prop(scene.props[1], 300, 40, scene.palette)}
      ${prop(scene.props[2], 310, 300, scene.palette)}
    </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${size}" height="${size}" role="img" aria-label="${escapeXml(title.title)} illustration">
    <defs>
      <linearGradient id="foil-${escapeXml(titleId)}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${scene.palette.accent}"/>
        <stop offset="1" stop-color="${scene.palette.accent2}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="400" rx="28" fill="${scene.palette.bg}"/>
    ${inner}
    <rect x="8" y="8" width="384" height="384" rx="24" fill="none" stroke="url(#foil-${escapeXml(titleId)})" stroke-width="6"/>
    <rect x="18" y="352" width="364" height="30" rx="10" fill="rgba(0,0,0,0.45)"/>
    <text x="200" y="372" text-anchor="middle" fill="${scene.palette.ink}" font-size="13" font-family="sans-serif">${escapeXml(title.rarity)} · ${escapeXml(title.category)}</text>
  </svg>`;
}

export function renderAllArtSvgs(): string[] {
  return TITLES.map((title) => renderRoastArtSvg(title.id));
}
