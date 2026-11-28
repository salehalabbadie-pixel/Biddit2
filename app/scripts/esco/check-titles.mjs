// Checks that every ESCO title in SKILL_MAP (core and variants) is a released skill
// concept of ESCO_VERSION. Occupation profiles are matched by title, so a title that
// was renamed or made obsolete would silently stop matching. Network; exit code 1 on misses.
// Usage: node check-titles.mjs
import { SKILL_MAP, ESCO_VERSION } from "./mapping.mjs";

const API = "https://ec.europa.eu/esco/api/search";
const owner = new Map();
const missing = [];
for (const [id, m] of Object.entries(SKILL_MAP)) {
  for (const title of [m.core[0], ...m.variants].filter(Boolean)) {
    if (owner.has(title)) throw new Error(`"${title}" used by ${owner.get(title)} and ${id}`);
    owner.set(title, id);
    const url = `${API}?text=${encodeURIComponent(title)}&type=skill&language=en&limit=25&full=false&selectedVersion=${ESCO_VERSION}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`ESCO API ${res.status}`);
    const data = await res.json();
    if (!(data._embedded?.results ?? []).some((r) => r.title === title)) missing.push(`${id}: "${title}"`);
  }
}
console.log(`ESCO ${ESCO_VERSION}: ${owner.size} titles checked, ${missing.length} not found`);
for (const m of missing) console.log(`  - ${m}`);
process.exit(missing.length ? 1 : 0);
