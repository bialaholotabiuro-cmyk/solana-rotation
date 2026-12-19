import {
  book,
  bubble,
  candle,
  chartPanel,
  chyron,
  clock,
  comicCharacter,
  desk,
  door,
  dumpButton,
  energyDrinks,
  flames,
  grass,
  halftone,
  INK,
  lantern,
  mirror,
  monitor,
  mug,
  phone,
  rocket,
  shovel,
  speedLines,
  toilet,
  tombstone,
} from "@/lib/art/comic";
import type { SceneSpec } from "@/lib/types";

export const SIGNATURE_IDS = [
  "are-you-winning-son",
  "why-are-you-gay",
  "this-is-fine",
  "inside-info-suspect",
  "he-bought-dump-it",
  "exit-liquidity",
  "three-minute-paper-hands",
  "clown-makeup-complete",
  "night-shift-degen",
  "three-am-chart-staring",
  "graveyard-curator",
  "dead-coin-archaeologist",
  "sir-this-is-a-wendys",
  "diamond-hands-to-zero",
  "mev-sandwich-filling",
  "first-time",
  "hide-the-pain-holder",
  "stonks-not",
  "galaxy-brain-exit",
  "task-failed-successfully",
  "never-financially-recovering",
  "shut-up-take-my-sol",
  "wojak-at-3-am",
  "zero-trades-zero-losses",
  "actual-profit-rare",
  "devs-favorite-customer",
  "rug-collector",
  "one-does-not-simply-take-profit",
  "drake-said-no-to-profit",
  "millisecond-sniper",
  "ghost-wallet",
  "pump-fun-regular",
  "distracted-boyfriend-chart",
  "expanding-brain-ape",
  "two-buttons-both-rugs",
  "surprised-pikachu-candle",
  "woman-yelling-at-chart",
  "doge-much-loss",
  "buy-high-sell-cry",
  "toilet-trader",
  "financially-cooked",
  "is-this-a-loss",
  "panik-kalm-panik",
  "press-f-to-pay-respects",
  "guess-ill-die-holding",
  "floor-is-lava",
  "skill-issue",
  "change-my-mind-early",
  "confused-math-lady",
  "disaster-girl-portfolio",
] as const;

export function renderSignature(id: string, scene: SceneSpec): string | null {
  const p = scene.palette;
  switch (id) {
    case "are-you-winning-son":
      return `<g>
        <rect width="400" height="400" fill="#1a120e"/>
        <rect x="0" y="0" width="168" height="400" fill="#5a4032"/>
        <rect x="168" y="0" width="232" height="400" fill="#12100e"/>
        ${door(78, 40)}
        <g transform="translate(-8 86) scale(0.62)">${comicCharacter("dad", "sideeye", p)}</g>
        ${bubble("Are ya winning, son?", 14, 22, 176)}
        <rect x="196" y="248" width="170" height="18" fill="#3f2a1c" stroke="${INK}" stroke-width="3"/>
        ${monitor(214, 78, true)}
        <g transform="translate(188 148) scale(0.62)">${comicCharacter("son", "dead", p)}</g>
        <text x="292" y="176" fill="#ff4d6d" font-size="20" font-family="sans-serif" font-weight="800">-99%</text>
        ${energyDrinks(300, 268)}
        ${halftone("#f6d7b0", 0.08)}
      </g>`;
    case "why-are-you-gay":
      return `<g>
        <rect width="400" height="400" fill="#1b1020"/>
        <rect x="0" y="268" width="400" height="132" fill="#3b2418"/>
        <rect x="28" y="248" width="344" height="30" fill="#6b3f28" stroke="${INK}" stroke-width="3"/>
        <circle cx="64" cy="78" r="30" fill="#ffe08a" opacity="0.75"/>
        <circle cx="336" cy="78" r="30" fill="#ffe08a" opacity="0.75"/>
        <path d="M64 48 v-20 M336 48 v-20" stroke="#ffe08a" stroke-width="4"/>
        ${chyron("WHY?", 16, "#7c3aed")}
        <g transform="translate(8 118) scale(0.68)">${comicCharacter("chad", "sideeye", p)}</g>
        <g transform="translate(196 126) scale(0.66)">${comicCharacter("wojak", "sweat", p)}</g>
        <rect x="86" y="230" width="10" height="28" fill="#111"/><circle cx="91" cy="226" r="9" fill="#ddd" stroke="${INK}" stroke-width="2"/>
        <rect x="292" y="230" width="10" height="28" fill="#111"/><circle cx="297" cy="226" r="9" fill="#ddd" stroke="${INK}" stroke-width="2"/>
        ${bubble("the bags testified", 112, 300, 176)}
      </g>`;
    case "this-is-fine":
      return `<g>
        <rect width="400" height="400" fill="#3b1d12"/>
        ${flames()}
        <rect x="58" y="248" width="200" height="16" fill="#6b3f28" stroke="${INK}" stroke-width="3"/>
        <rect x="78" y="264" width="12" height="40" fill="#4a2c1c"/>
        <rect x="226" y="264" width="12" height="40" fill="#4a2c1c"/>
        <g transform="translate(70 96) scale(0.82)">${comicCharacter("dog", "grin", p)}</g>
        <path d="M112 128 h58 l-6 14 h-46z" fill="#1d4ed8" stroke="${INK}" stroke-width="3"/>
        <rect x="104" y="140" width="74" height="8" rx="3" fill="#1e3a8a" stroke="${INK}" stroke-width="2"/>
        ${mug(248, 228)}
        ${chartPanel(262, 64, true, "-99%")}
        ${chyron("THIS IS FINE", 16, "#b45309")}
      </g>`;
    case "inside-info-suspect":
      return `<g>
        <rect width="400" height="400" fill="#0d1220"/>
        ${speedLines("#7dd3fc")}
        ${candle(318, 48, true)}
        <g transform="translate(36 92) scale(0.86)">${comicCharacter("hooded", "smug", p)}</g>
        ${phone(196, 168)}
        <circle cx="292" cy="248" r="30" fill="none" stroke="#f5c542" stroke-width="7"/>
        <path d="M314 270 l28 28" stroke="#f5c542" stroke-width="7"/>
        <rect x="236" y="300" width="124" height="52" rx="6" fill="#f8e7b0" stroke="${INK}" stroke-width="3"/>
        <text x="298" y="332" text-anchor="middle" font-size="20" font-family="sans-serif" font-weight="800" fill="${INK}">SEC?</text>
        ${chyron("INSIDE INFO?", 16, "#0f766e")}
      </g>`;
    case "he-bought-dump-it":
      return `<g>
        <rect width="400" height="400" fill="#1a0f14"/>
        ${chartPanel(258, 36, true, "CLIFF")}
        <g transform="translate(8 96) scale(0.7)">${comicCharacter("wojak", "shock", p)}</g>
        <g transform="translate(196 128) scale(0.66)">${comicCharacter("hooded", "smug", p)}</g>
        ${phone(268, 168)}
        ${dumpButton(124, 300, "DUMP IT")}
        ${bubble("He bought?", 18, 22, 128)}
      </g>`;
    case "exit-liquidity":
      return `<g>
        <rect width="400" height="400" fill="#102018"/>
        <path d="M248 36 h124 v292 h-124z" fill="#14532d" stroke="${INK}" stroke-width="4"/>
        <path d="M268 56 h84 v40 h-84z" fill="#052e16"/>
        <text x="310" y="86" text-anchor="middle" font-size="28" fill="#3ee0a0" font-family="sans-serif" font-weight="800">EXIT</text>
        <path d="M292 120 l18 160 -18 16 -18 -16z" fill="#052e16"/>
        <g transform="translate(268 18) scale(0.38)">${comicCharacter("whale", "grin", p)}</g>
        <g transform="translate(300 70) scale(0.34)">${comicCharacter("whale", "grin", p)}</g>
        <g transform="translate(20 108) scale(0.8)">${comicCharacter("wojak", "grin", p)}</g>
        <path d="M150 248 q50 8 110 48" stroke="#f5c542" stroke-width="12" fill="none"/>
        <ellipse cx="168" cy="236" rx="28" ry="18" fill="#d4a373" stroke="${INK}" stroke-width="3"/>
        <text x="168" y="240" text-anchor="middle" font-size="12" font-family="sans-serif" font-weight="700">SOL</text>
        ${chyron("EXIT LIQUIDITY", 326, "#166534")}
      </g>`;
    case "three-minute-paper-hands":
      return `<g>
        <rect width="400" height="400" fill="#1c1917"/>
        ${speedLines("#fde68a")}
        ${rocket(268, 28)}
        <g transform="translate(54 36) scale(0.6)">${comicCharacter("wojak", "sweat", p)}</g>
        <path d="M70 168 l46 -16 18 42 -48 14z" fill="#f7f1e3" stroke="${INK}" stroke-width="4"/>
        <path d="M150 176 l50 -12 12 40 -52 14z" fill="#f7f1e3" stroke="${INK}" stroke-width="4"/>
        <path d="M88 178 h28 M96 190 h22 M168 184 h28" stroke="${INK}" stroke-width="2"/>
        ${chyron("3 MINUTES. SOLD.", 326, "#9a3412")}
      </g>`;
    case "clown-makeup-complete":
      return `<g>
        <rect width="400" height="400" fill="#2a1630"/>
        ${mirror(236, 48)}
        ${chartPanel(246, 92, true)}
        <g transform="translate(28 96) scale(0.86)">${comicCharacter("clown", "grin", p)}</g>
        <circle cx="86" cy="292" r="16" fill="#e23d3d" stroke="${INK}" stroke-width="3"/>
        <rect x="118" y="278" width="18" height="36" rx="4" fill="#60a5fa" stroke="${INK}" stroke-width="3"/>
        ${chyron("MAKEUP COMPLETE", 326, "#be185d")}
      </g>`;
    case "night-shift-degen":
    case "three-am-chart-staring":
    case "wojak-at-3-am":
      return `<g>
        <rect width="400" height="400" fill="#070b16"/>
        <rect width="400" height="400" fill="url(#glow-${id})"/>
        ${monitor(228, 78, true)}
        ${desk(210, 176)}
        <g transform="translate(20 108) scale(0.8)">${comicCharacter(id === "night-shift-degen" ? "doomer" : "wojak", "dead", p)}</g>
        ${clock(300, 24)}
        ${energyDrinks(36, 292)}
        ${chyron(id === "wojak-at-3-am" ? "WOJAK AT 3 AM" : id === "three-am-chart-staring" ? "3 AM CHART STARING" : "NIGHT SHIFT", 326, "#1e3a8a")}
      </g>`;
    case "graveyard-curator":
    case "dead-coin-archaeologist":
    case "rug-collector":
      return `<g>
        <rect width="400" height="400" fill="#0b1220"/>
        <circle cx="324" cy="62" r="28" fill="#f4e7b2"/>
        <ellipse cx="200" cy="348" rx="196" ry="38" fill="#1a1f18"/>
        ${tombstone(22, 236, "RUG")}
        ${tombstone(148, 252, "-99%")}
        ${tombstone(286, 232, "DEV SOLD")}
        <g transform="translate(86 86) scale(0.74)">${comicCharacter(id === "dead-coin-archaeologist" ? "detective" : "wojak", "dead", p)}</g>
        ${lantern(58, 196)}
        ${shovel(248, 196)}
        ${chyron(id === "rug-collector" ? "RUG COLLECTOR" : id === "dead-coin-archaeologist" ? "DEAD COIN DIG" : "GRAVEYARD CURATOR", 16, "#334155")}
      </g>`;
    case "sir-this-is-a-wendys":
      return `<g>
        <rect width="400" height="400" fill="#3f1d1d"/>
        <rect x="0" y="0" width="400" height="86" fill="#e11d48"/>
        <text x="200" y="58" text-anchor="middle" font-size="40" fill="#fff" font-family="sans-serif" font-weight="800">W</text>
        <rect x="16" y="214" width="368" height="24" fill="#f8fafc" stroke="${INK}" stroke-width="3"/>
        <g transform="translate(206 100) scale(0.66)">${comicCharacter("cashier", "dead", p)}</g>
        <g transform="translate(8 112) scale(0.66)">${comicCharacter("wojak", "panic", p)}</g>
        ${chartPanel(28, 250, true)}
        ${bubble("Sir, this is a Wendy's", 168, 300, 200)}
      </g>`;
    case "diamond-hands-to-zero":
      return `<g>
        <rect width="400" height="400" fill="#082f49"/>
        <path d="M0 70 q50 22 100 0 t100 0 t100 0 t100 0 v330 h-400z" fill="#0c4a6e"/>
        <path d="M28 308 l90 -24 46 34 78 -18 110 32 v48 h-324z" fill="#7c5a3a" stroke="${INK}" stroke-width="3"/>
        <path d="M70 300 l40 -50 70 18 50 -36 40 40" fill="none" stroke="#94a3b8" stroke-width="6"/>
        <text x="200" y="64" text-anchor="middle" fill="#ff4d6d" font-size="30" font-family="sans-serif" font-weight="800">-99.9%</text>
        <g transform="translate(86 112) scale(0.82)">${comicCharacter("diamond", "grin", p)}</g>
        ${chyron("DIAMOND HANDS TO ZERO", 326, "#075985")}
      </g>`;
    case "mev-sandwich-filling":
      return `<g>
        <rect width="400" height="400" fill="#3f2a14"/>
        <path d="M36 78 h328 l-22 54 h-284z" fill="#f4a261" stroke="${INK}" stroke-width="4"/>
        <rect x="48" y="148" width="304" height="78" fill="#2a9d8f" stroke="${INK}" stroke-width="3"/>
        <path d="M36 236 h328 l-22 58 h-284z" fill="#e9c46a" stroke="${INK}" stroke-width="4"/>
        <g transform="translate(108 118) scale(0.58)">${comicCharacter("wojak", "panic", p)}</g>
        <text x="200" y="70" text-anchor="middle" fill="#fff" font-size="16" font-family="sans-serif" font-weight="700">MEV BOT</text>
        <text x="200" y="318" text-anchor="middle" fill="#fff" font-size="16" font-family="sans-serif" font-weight="700">MEV BOT</text>
        ${chyron("SANDWICH FILLING", 326, "#9a3412")}
      </g>`;
    case "first-time":
      return `<g>
        <rect width="400" height="400" fill="#1f1230"/>
        <circle cx="78" cy="72" r="26" fill="#ef4444"/><circle cx="200" cy="54" r="26" fill="#f59e0b"/><circle cx="322" cy="72" r="26" fill="#22c55e"/>
        <g transform="translate(78 104) scale(0.86)">${comicCharacter("wojak", "shock", p)}</g>
        ${bubble("First time?", 118, 22, 160)}
        ${chartPanel(262, 250, true)}
      </g>`;
    case "hide-the-pain-holder":
      return `<g>
        <rect width="400" height="400" fill="#1e293b"/>
        ${chartPanel(258, 36, true, "PAIN")}
        <g transform="translate(36 96) scale(0.9)">${comicCharacter("smile", "cope", p)}</g>
        ${mug(278, 248)}
        ${chyron("HOLDING. SMILING.", 326, "#334155")}
      </g>`;
    case "stonks-not":
      return `<g>
        <rect width="400" height="400" fill="#111827"/>
        ${chartPanel(246, 64, true, "NOT")}
        <g transform="translate(16 96) scale(0.82)">${comicCharacter("wojak", "sideeye", p)}</g>
        <text x="300" y="188" fill="#ff4d6d" font-size="38" font-family="sans-serif" font-weight="800">NOT</text>
        ${chyron("STONKS (NOT)", 326, "#7f1d1d")}
      </g>`;
    case "galaxy-brain-exit":
      return `<g>
        <rect width="400" height="400" fill="#070616"/>
        <circle cx="200" cy="156" r="100" fill="${p.accent}" opacity="0.28"/>
        <circle cx="80" cy="70" r="3" fill="#fff"/><circle cx="320" cy="90" r="2" fill="#fff"/><circle cx="300" cy="200" r="2.5" fill="#fff"/>
        <g transform="translate(86 72) scale(0.88)">${comicCharacter("brain", "smug", p)}</g>
        ${chartPanel(262, 248, false, "EXIT")}
        ${chyron("GALAXY BRAIN EXIT", 16, "#4c1d95")}
      </g>`;
    case "task-failed-successfully":
      return `<g>
        <rect width="400" height="400" fill="#0f172a"/>
        <g transform="translate(70 78) scale(0.86)">${comicCharacter("robot", "grin", p)}</g>
        <rect x="36" y="300" width="156" height="50" rx="8" fill="#f5c542" stroke="${INK}" stroke-width="3"/>
        <text x="114" y="332" text-anchor="middle" font-size="15" font-family="sans-serif" font-weight="700">SUCCESS?</text>
        ${chartPanel(248, 248, true, "FAIL")}
        ${chyron("TASK FAILED SUCCESSFULLY", 16, "#1d4ed8")}
      </g>`;
    case "never-financially-recovering":
      return `<g>
        <rect width="400" height="400" fill="#0b1220"/>
        ${speedLines("#93c5fd")}
        <g transform="translate(70 92) scale(0.88)">${comicCharacter("doomer", "cry", p)}</g>
        <rect x="248" y="248" width="118" height="74" rx="8" fill="#3f3f46" stroke="${INK}" stroke-width="3"/>
        <text x="307" y="292" text-anchor="middle" fill="#fff" font-size="16" font-family="sans-serif">EMPTY</text>
        ${chyron("NEVER RECOVERING", 16, "#7f1d1d")}
      </g>`;
    case "shut-up-take-my-sol":
      return `<g>
        <rect width="400" height="400" fill="#1c1917"/>
        ${speedLines("#fde68a")}
        <g transform="translate(8 104) scale(0.76)">${comicCharacter("wojak", "panic", p)}</g>
        ${rocket(268, 48)}
        <rect x="228" y="236" width="128" height="72" rx="10" fill="#d4a373" stroke="${INK}" stroke-width="3"/>
        <text x="292" y="280" text-anchor="middle" font-size="24" font-family="sans-serif" font-weight="800">SOL</text>
        ${bubble("Shut up and take my SOL", 142, 20, 220)}
      </g>`;
    case "zero-trades-zero-losses":
      return `<g>
        <rect width="400" height="400" fill="#14532d"/>
        <g transform="translate(86 78) scale(0.9)">${comicCharacter("chad", "smug", p)}</g>
        <rect x="36" y="300" width="148" height="52" rx="8" fill="#f5c542" stroke="${INK}" stroke-width="3"/>
        <text x="110" y="334" text-anchor="middle" font-size="16" font-family="sans-serif" font-weight="700">UNDEFEATED</text>
        <rect x="228" y="300" width="136" height="52" rx="8" fill="#3f3f46" stroke="${INK}" stroke-width="3"/>
        <text x="296" y="334" text-anchor="middle" fill="#fff" font-size="15" font-family="sans-serif">0 TRADES</text>
        ${chyron("ZERO TRADES, ZERO LOSSES", 16, "#166534")}
      </g>`;
    case "actual-profit-rare":
      return `<g>
        <rect width="400" height="400" fill="#052e16"/>
        ${speedLines("#bbf7d0")}
        <g transform="translate(70 82) scale(0.9)">${comicCharacter("chad", "grin", p)}</g>
        ${chartPanel(258, 36, false, "GREEN")}
        <path d="M64 42 l18 -30 18 30 30 -8 -8 30 h-48z" fill="#f5c542" stroke="${INK}" stroke-width="3"/>
        ${chyron("ACTUAL PROFIT (RARE)", 326, "#166534")}
      </g>`;
    case "devs-favorite-customer":
      return `<g>
        <rect width="400" height="400" fill="#1e1b4b"/>
        <g transform="translate(16 104) scale(0.74)">${comicCharacter("wojak", "cope", p)}</g>
        <g transform="translate(196 92) scale(0.74)">${comicCharacter("chad", "smug", p)}</g>
        ${bubble("thanks for the liquidity", 142, 20, 214)}
        ${chartPanel(248, 268, true, "DEV SOLD")}
      </g>`;
    case "one-does-not-simply-take-profit":
      return `<g>
        <rect width="400" height="400" fill="#1c1917"/>
        <g transform="translate(70 78) scale(0.9)">${comicCharacter("chad", "sideeye", p)}</g>
        ${chartPanel(258, 36, false, "TP?")}
        ${bubble("One does not simply take profit", 58, 300, 270)}
      </g>`;
    case "drake-said-no-to-profit":
      return `<g>
        <rect width="400" height="400" fill="#111827"/>
        <rect x="16" y="24" width="368" height="164" rx="12" fill="#1f2937" stroke="${INK}" stroke-width="4"/>
        <rect x="16" y="208" width="368" height="148" rx="12" fill="#1f2937" stroke="${INK}" stroke-width="4"/>
        <g transform="translate(20 36) scale(0.46)">${comicCharacter("chad", "rage", p)}</g>
        <g transform="translate(20 216) scale(0.42)">${comicCharacter("chad", "grin", p)}</g>
        <text x="228" y="118" fill="#ff4d6d" font-size="22" font-family="sans-serif" font-weight="700">TAKE PROFIT</text>
        <text x="228" y="292" fill="#3ee0a0" font-size="22" font-family="sans-serif" font-weight="700">HOLD THE TOP</text>
      </g>`;
    case "millisecond-sniper":
      return `<g>
        <rect width="400" height="400" fill="#0f172a"/>
        ${speedLines("#f8fafc")}
        <g transform="translate(24 92) scale(0.82)">${comicCharacter("detective", "sideeye", p)}</g>
        <circle cx="300" cy="124" r="50" fill="none" stroke="#f5c542" stroke-width="7"/>
        <path d="M300 74 v100 M250 124 h100" stroke="#f5c542" stroke-width="3"/>
        ${chyron("MILLISECOND SNIPER", 326, "#1e3a8a")}
      </g>`;
    case "ghost-wallet":
      return `<g>
        <rect width="400" height="400" fill="#0b1220"/>
        <circle cx="324" cy="58" r="26" fill="#f4e7b2"/>
        <g transform="translate(86 68) scale(0.92)">${comicCharacter("ghost", "dead", p)}</g>
        <rect x="36" y="300" width="140" height="52" rx="8" fill="#3f3f46" stroke="${INK}" stroke-width="3"/>
        <text x="106" y="334" text-anchor="middle" fill="#fff" font-size="14" font-family="sans-serif">NO FOOTPRINTS</text>
        ${chyron("GHOST WALLET", 16, "#334155")}
      </g>`;
    case "pump-fun-regular":
      return `<g>
        <rect width="400" height="400" fill="#1c1917"/>
        ${rocket(268, 48)}
        <g transform="translate(24 104) scale(0.82)">${comicCharacter("frog", "grin", p)}</g>
        ${bubble("one more curve", 196, 248, 160)}
        ${chyron("PUMP.FUN REGULAR", 16, "#9a3412")}
      </g>`;
    case "distracted-boyfriend-chart":
      return `<g>
        <rect width="400" height="400" fill="#1f2937"/>
        <g transform="translate(-10 120) scale(0.52)">${comicCharacter("wojak", "rage", p)}</g>
        <g transform="translate(110 108) scale(0.58)">${comicCharacter("chad", "sideeye", p)}</g>
        <g transform="translate(230 118) scale(0.52)">${comicCharacter("frog", "grin", p)}</g>
        <text x="70" y="300" fill="#fda4af" font-size="13" font-family="sans-serif">MY BAG</text>
        <text x="300" y="300" fill="#86efac" font-size="13" font-family="sans-serif">NEW SHINY</text>
        ${chyron("DISTRACTED BY THE CHART", 16, "#9a3412")}
      </g>`;
    case "expanding-brain-ape":
      return `<g>
        <rect width="400" height="400" fill="#0f172a"/>
        <rect x="16" y="24" width="368" height="78" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="3"/>
        <rect x="16" y="112" width="368" height="78" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="3"/>
        <rect x="16" y="200" width="368" height="78" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="3"/>
        <rect x="16" y="288" width="368" height="70" rx="8" fill="#312e81" stroke="${INK}" stroke-width="3"/>
        <g transform="translate(20 28) scale(0.28)">${comicCharacter("ape", "dead", p)}</g>
        <g transform="translate(20 116) scale(0.28)">${comicCharacter("ape", "sideeye", p)}</g>
        <g transform="translate(20 204) scale(0.28)">${comicCharacter("brain", "grin", p)}</g>
        <g transform="translate(20 286) scale(0.26)">${comicCharacter("brain", "laser", p)}</g>
        <text x="150" y="70" fill="#e2e8f0" font-size="16" font-family="sans-serif">BUY HIGH</text>
        <text x="150" y="158" fill="#e2e8f0" font-size="16" font-family="sans-serif">HOLD THE DIP</text>
        <text x="150" y="246" fill="#e2e8f0" font-size="16" font-family="sans-serif">AVERAGE DOWN</text>
        <text x="150" y="330" fill="#c4b5fd" font-size="16" font-family="sans-serif">NEVER SELL</text>
      </g>`;
    case "two-buttons-both-rugs":
      return `<g>
        <rect width="400" height="400" fill="#1c1917"/>
        <g transform="translate(86 36) scale(0.7)">${comicCharacter("wojak", "sweat", p)}</g>
        <rect x="36" y="250" width="150" height="70" rx="10" fill="#e11d48" stroke="${INK}" stroke-width="4"/>
        <rect x="214" y="250" width="150" height="70" rx="10" fill="#e11d48" stroke="${INK}" stroke-width="4"/>
        <text x="111" y="292" text-anchor="middle" fill="#fff" font-size="16" font-family="sans-serif" font-weight="700">RUG A</text>
        <text x="289" y="292" text-anchor="middle" fill="#fff" font-size="16" font-family="sans-serif" font-weight="700">RUG B</text>
        ${chyron("TWO BUTTONS, BOTH RUGS", 16, "#7f1d1d")}
      </g>`;
    case "surprised-pikachu-candle":
      return `<g>
        <rect width="400" height="400" fill="#1e3a8a"/>
        ${candle(300, 70, false)}
        <ellipse cx="150" cy="210" rx="78" ry="70" fill="#facc15" stroke="${INK}" stroke-width="5"/>
        <path d="M86 150 l-18 -50 40 28 M214 150 l18 -50 -40 28" fill="#facc15" stroke="${INK}" stroke-width="4"/>
        <circle cx="122" cy="200" r="10" fill="${INK}"/><circle cx="178" cy="200" r="10" fill="${INK}"/>
        <ellipse cx="150" cy="236" rx="16" ry="18" fill="#3b1d1d" stroke="${INK}" stroke-width="3"/>
        <circle cx="108" cy="222" r="10" fill="#fb7185"/><circle cx="192" cy="222" r="10" fill="#fb7185"/>
        ${chyron("WAIT. IT DUMPED?", 16, "#1d4ed8")}
      </g>`;
    case "woman-yelling-at-chart":
      return `<g>
        <rect width="400" height="400" fill="#3f1d2e"/>
        <g transform="translate(8 100) scale(0.7)">${comicCharacter("wojak", "rage", p)}</g>
        <g transform="translate(200 110) scale(0.7)">${comicCharacter("cat", "dead", p)}</g>
        ${chartPanel(250, 40, true, "WHY")}
        ${bubble("IT WAS SUPPOSED TO PUMP", 18, 22, 230)}
      </g>`;
    case "doge-much-loss":
      return `<g>
        <rect width="400" height="400" fill="#1c1917"/>
        <g transform="translate(70 80) scale(0.9)">${comicCharacter("dog", "cry", p)}</g>
        ${chartPanel(258, 40, true, "SUCH")}
        ${bubble("wow. very red. such fees.", 70, 300, 240)}
      </g>`;
    case "buy-high-sell-cry":
      return `<g>
        <rect width="400" height="400" fill="#111827"/>
        ${candle(70, 70, true)}
        ${candle(300, 90, false)}
        <g transform="translate(86 100) scale(0.78)">${comicCharacter("wojak", "cry", p)}</g>
        ${chyron("BUY HIGH, SELL CRY", 326, "#7f1d1d")}
      </g>`;
    case "toilet-trader":
      return `<g>
        <rect width="400" height="400" fill="#0f172a"/>
        ${toilet(250, 210)}
        <g transform="translate(28 70) scale(0.78)">${comicCharacter("wojak", "dead", p)}</g>
        ${phone(150, 200)}
        ${monitor(250, 40, true)}
        ${chyron("TOILET TRADER", 326, "#1e3a8a")}
      </g>`;
    case "financially-cooked":
      return `<g>
        <rect width="400" height="400" fill="#3b1d12"/>
        ${flames()}
        <g transform="translate(80 70) scale(0.86)">${comicCharacter("wojak", "panic", p)}</g>
        ${chyron("FINANCIALLY COOKED", 326, "#9a3412")}
      </g>`;
    case "is-this-a-loss":
      return `<g>
        <rect width="400" height="400" fill="#1e293b"/>
        <rect x="40" y="70" width="200" height="150" fill="#334155" stroke="${INK}" stroke-width="4"/>
        ${chartPanel(70, 90, true)}
        <g transform="translate(200 120) scale(0.7)">${comicCharacter("wojak", "shock", p)}</g>
        ${bubble("Is this a loss?", 70, 300, 180)}
      </g>`;
    case "panik-kalm-panik":
      return `<g>
        <rect width="400" height="400" fill="#111827"/>
        <rect x="16" y="24" width="368" height="104" rx="8" fill="#1f2937" stroke="${INK}" stroke-width="3"/>
        <rect x="16" y="140" width="368" height="104" rx="8" fill="#1f2937" stroke="${INK}" stroke-width="3"/>
        <rect x="16" y="256" width="368" height="100" rx="8" fill="#1f2937" stroke="${INK}" stroke-width="3"/>
        <g transform="translate(20 28) scale(0.34)">${comicCharacter("wojak", "panic", p)}</g>
        <g transform="translate(20 144) scale(0.34)">${comicCharacter("wojak", "grin", p)}</g>
        <g transform="translate(20 258) scale(0.32)">${comicCharacter("wojak", "panic", p)}</g>
        <text x="170" y="84" fill="#fda4af" font-size="22" font-family="sans-serif">PANIK</text>
        <text x="170" y="200" fill="#86efac" font-size="22" font-family="sans-serif">KALM</text>
        <text x="170" y="314" fill="#fda4af" font-size="22" font-family="sans-serif">PANIK</text>
      </g>`;
    case "press-f-to-pay-respects":
      return `<g>
        <rect width="400" height="400" fill="#0b1220"/>
        ${tombstone(40, 220, "BAG")}
        ${tombstone(280, 220, "RIP")}
        <g transform="translate(90 70) scale(0.78)">${comicCharacter("wojak", "dead", p)}</g>
        <rect x="150" y="300" width="100" height="50" rx="8" fill="#f5c542" stroke="${INK}" stroke-width="3"/>
        <text x="200" y="334" text-anchor="middle" font-size="22" font-family="sans-serif" font-weight="800">F</text>
        ${chyron("PRESS F TO PAY RESPECTS", 16, "#334155")}
      </g>`;
    case "guess-ill-die-holding":
      return `<g>
        <rect width="400" height="400" fill="#1c1917"/>
        <g transform="translate(70 80) scale(0.88)">${comicCharacter("wojak", "dead", p)}</g>
        ${chartPanel(258, 40, true, "HOLD")}
        ${bubble("Guess I'll die holding", 70, 300, 240)}
      </g>`;
    case "floor-is-lava":
      return `<g>
        <rect width="400" height="400" fill="#1c1917"/>
        ${flames()}
        <rect x="40" y="210" width="70" height="18" fill="#6b3f28" stroke="${INK}" stroke-width="3"/>
        <rect x="290" y="190" width="70" height="18" fill="#6b3f28" stroke="${INK}" stroke-width="3"/>
        <g transform="translate(90 70) scale(0.78)">${comicCharacter("wojak", "panic", p)}</g>
        ${chyron("THE FLOOR IS LAVA", 326, "#9a3412")}
      </g>`;
    case "skill-issue":
      return `<g>
        <rect width="400" height="400" fill="#111827"/>
        <g transform="translate(80 80) scale(0.88)">${comicCharacter("chad", "smug", p)}</g>
        ${chartPanel(258, 40, true)}
        ${bubble("skill issue", 120, 300, 150)}
      </g>`;
    case "change-my-mind-early":
      return `<g>
        <rect width="400" height="400" fill="#14532d"/>
        ${grass(20, 300)}
        <g transform="translate(20 90) scale(0.7)">${comicCharacter("chad", "smug", p)}</g>
        <rect x="180" y="210" width="190" height="90" fill="#f8e7b0" stroke="${INK}" stroke-width="4"/>
        <text x="275" y="250" text-anchor="middle" font-size="16" font-family="sans-serif" font-weight="700">I'M EARLY</text>
        <text x="275" y="276" text-anchor="middle" font-size="14" font-family="sans-serif">CHANGE MY MIND</text>
        ${chyron("CHANGE MY MIND", 16, "#166534")}
      </g>`;
    case "confused-math-lady":
      return `<g>
        <rect width="400" height="400" fill="#1e1b4b"/>
        <g transform="translate(20 90) scale(0.78)">${comicCharacter("wojak", "shock", p)}</g>
        <text x="230" y="90" fill="#fde68a" font-size="22" font-family="sans-serif">PnL?</text>
        <text x="250" y="140" fill="#fda4af" font-size="22" font-family="sans-serif">FEES?</text>
        <text x="220" y="190" fill="#93c5fd" font-size="22" font-family="sans-serif">SLIPPAGE?</text>
        ${book(250, 230, "MATH")}
        ${chyron("CONFUSED MATH LADY", 326, "#4c1d95")}
      </g>`;
    case "disaster-girl-portfolio":
      return `<g>
        <rect width="400" height="400" fill="#3b1d12"/>
        ${flames()}
        <rect x="40" y="80" width="140" height="120" fill="#7c2d12" stroke="${INK}" stroke-width="4"/>
        <g transform="translate(200 100) scale(0.7)">${comicCharacter("wojak", "grin", p)}</g>
        ${chyron("DISASTER GIRL PORTFOLIO", 326, "#9a3412")}
      </g>`;
    default:
      return null;
  }
}
