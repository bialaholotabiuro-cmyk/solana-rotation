"use client";

import { useEffect, useMemo, useState } from "react";
import { SCENES, TITLES } from "@/lib/art/render";
import { RoastArt } from "@/components/RoastArt";
import type { Rarity, RoastCategory } from "@/lib/types";

const RARITIES: Array<Rarity | "All"> = ["All", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Cursed"];
const CATEGORIES: Array<RoastCategory | "All"> = ["All", "meme", "trading", "lifestyle", "portfolio", "flex", "newcomer", "cursed"];

export function RoastDex({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState<(typeof RARITIES)[number]>("All");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered = useMemo(() => {
    return TITLES.filter((title) => {
      const matchesQuery = `${title.title} ${title.punchline}`.toLowerCase().includes(query.toLowerCase());
      const matchesRarity = rarity === "All" || title.rarity === rarity;
      const matchesCategory = category === "All" || title.category === category;
      return matchesQuery && matchesRarity && matchesCategory;
    });
  }, [query, rarity, category]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-black/80 p-4" onClick={onClose}>
      <div className="foil mx-auto max-w-6xl rounded-3xl p-5" onClick={(event) => event.stopPropagation()}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Roast Dex</p>
            <h2 className="font-[Bebas_Neue] text-5xl">All 200 titles</h2>
          </div>
          <button className="rounded-full bg-white/10 px-4 py-2" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="mb-4 grid gap-3 md:grid-cols-3">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search titles"
            className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3"
          />
          <select value={rarity} onChange={(event) => setRarity(event.target.value as (typeof RARITIES)[number])} className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
            {RARITIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select value={category} onChange={(event) => setCategory(event.target.value as (typeof CATEGORIES)[number])} className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
            {CATEGORIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        <p className="mb-4 text-sm text-slate-400">{filtered.length} shown · {SCENES.length} unique graphics</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {filtered.map((title) => (
            <article key={title.id} className="rounded-2xl border border-white/10 bg-black/25 p-3">
              <RoastArt titleId={title.id} title={title.title} rarity={title.rarity} lazy className="rounded-xl" />
              <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-slate-400">{title.rarity} · {title.category}</p>
              <h3 className="font-[Bebas_Neue] text-2xl leading-none">{title.title}</h3>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
