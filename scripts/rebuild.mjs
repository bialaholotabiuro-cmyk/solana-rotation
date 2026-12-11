#!/usr/bin/env node
// Re-render the weekly note from the saved docs/data/latest.json without calling the API (for editing templates).
import { readFile, writeFile } from 'node:fs/promises';
import { writeNote, capDaysAgo } from '../lib/analyze.mjs';
const url = new URL('../docs/data/latest.json', import.meta.url);
const m = JSON.parse(await readFile(url, 'utf8'));
// fill fields added after the snapshot was taken, from the per-coin list
for (const sec of m.sectors) {
  if (sec.drivers) continue;
  sec.drivers = m.coins.filter(c => c.sector === sec.id)
    .map(c => ({ ...c, d7: c.cap - (capDaysAgo(c.cap, c.p7) ?? c.cap) }))
    .sort((x, y) => Math.abs(y.d7) - Math.abs(x.d7)).slice(0, 3);
}
m.note = writeNote(m);
await writeFile(url, JSON.stringify(m));
await writeFile(new URL('../docs/data/notes/latest.md', import.meta.url), m.note.markdown + '\n');
console.log(m.note.markdown);
