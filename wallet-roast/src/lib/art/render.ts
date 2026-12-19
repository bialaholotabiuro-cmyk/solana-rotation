import scenesJson from "@/data/scenes.json";
import titlesJson from "@/data/titles.json";
import type { RoastTitle, SceneSpec } from "@/lib/types";
import { escapeXml } from "@/lib/art/escape";
import { comicDefs, vignette } from "@/lib/art/comic";
import { composeTitleScene } from "@/lib/art/compose";
import { renderSignature } from "@/lib/art/signatures";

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

export function renderRoastArtSvg(titleId: string, size = 400): string {
  const scene = getScene(titleId);
  const title = getTitle(titleId);
  const inner = renderSignature(titleId, scene) ?? composeTitleScene(title, scene);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${size}" height="${size}" role="img" aria-label="${escapeXml(title.title)} illustration">
    ${comicDefs(titleId, scene.palette)}
    <g clip-path="url(#clip-${escapeXml(titleId)})">
      <rect width="400" height="400" fill="${scene.palette.bg}"/>
      ${inner}
      ${vignette(titleId)}
      <rect x="18" y="366" width="364" height="22" rx="8" fill="rgba(0,0,0,0.55)"/>
      <text x="200" y="382" text-anchor="middle" fill="${scene.palette.ink}" font-size="11" font-family="sans-serif">${escapeXml(title.rarity)} · ${escapeXml(title.category)}</text>
    </g>
    <rect x="8" y="8" width="384" height="384" rx="24" fill="none" stroke="${scene.palette.accent}" stroke-width="6"/>
  </svg>`;
}

export function renderAllArtSvgs(): string[] {
  return TITLES.map((title) => renderRoastArtSvg(title.id));
}
