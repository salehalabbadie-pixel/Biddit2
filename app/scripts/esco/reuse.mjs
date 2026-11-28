// Fetches reuse level, skill type and German label of every core ESCO concept
// (version ESCO_VERSION). Usage: node reuse.mjs <occDir> <out.json>
import fs from "node:fs";
import { SKILL_MAP, ESCO_VERSION } from "./mapping.mjs";

const [occDir, outPath] = process.argv.slice(2);

// Resolve core URIs given without UUID from the skill lists of the downloaded occupations.
const byTitle = new Map();
for (const f of fs.readdirSync(occDir)) {
  const o = JSON.parse(fs.readFileSync(`${occDir}/${f}`, "utf8"));
  for (const s of [...o.essential, ...o.optional]) byTitle.set(s.title, s.uri);
}

const out = {};
for (const [id, m] of Object.entries(SKILL_MAP)) {
  const [title, uuid] = m.core;
  if (!title) { out[id] = { fit: m.fit }; continue; }
  const uri = uuid ? `http://data.europa.eu/esco/skill/${uuid}` : byTitle.get(title);
  if (!uri) throw new Error(`${id}: no URI for "${title}"`);
  const res = await fetch(
    `https://ec.europa.eu/esco/api/resource/skill?uri=${encodeURIComponent(uri)}&language=en&selectedVersion=${ESCO_VERSION}`
  );
  if (!res.ok) throw new Error(`${id}: ESCO API ${res.status}`);
  const s = await res.json();
  if (s.title !== title) throw new Error(`${id}: core is "${s.title}" in ESCO ${ESCO_VERSION}, mapping says "${title}"`);
  if (s.status !== "released") throw new Error(`${id}: "${title}" is ${s.status} in ESCO ${ESCO_VERSION}`);
  out[id] = {
    fit: m.fit,
    escoVersion: ESCO_VERSION,
    title: s.title,
    uri: s.uri,
    de: s.preferredLabel?.de,
    type: s._links.hasSkillType?.[0]?.title,
    reuse: s._links.hasReuseLevel?.[0]?.title,
    group: s._links.broaderHierarchyConcept?.[0]?.title,
  };
  const r = out[id];
  console.log(`${id.padEnd(26)} ${String(r.reuse).padEnd(38)} ${String(r.type).padEnd(10)} ${r.title} | de: ${r.de}`);
}
fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
