# ESCO alignment of the Skill-Master catalogue

Generates `app/src/features/skillMaster/data/catalog.js` (skills and target roles)
from the ESCO classification. Runs **by hand**; nothing in the app calls it.
The data under `data/` is a snapshot of **ESCO v1.2.1**, fetched from the ESCO API on
**2026-11-28**, so the catalogue can be regenerated without network access and the
result can be audited. Every file in the snapshot records its `escoVersion`.

**Version.** The ESCO API serves v1.0.9 unless a version is requested. Every script
here therefore sends `selectedVersion=ESCO_VERSION` (set once in `mapping.mjs`).
The first snapshot (2026-11-08) was fetched without it and was v1.0.9, although it
was labelled v1.2; it was replaced on 2026-11-28 (see below).

## Method

1. **Roles → ESCO occupations.** Each target role is matched to the ESCO occupation
   whose official description fits best (`ROLE_MAP` in `mapping.mjs`, with a fit
   rating and a note). Roles without a fitting occupation keep an expert-defined
   skill set and are marked "Kein eindeutiges ESCO-Konzept".
2. **Skills → ESCO concepts.** Each catalogue skill gets one core ESCO concept
   (URI, German label) plus closely related ESCO skills (`SKILL_MAP`). Every ESCO
   skill belongs to at most one catalogue skill, so nothing is counted twice.
   Fit `exact`/`close` → "ESCO-konzipiert"; `approx`/none → "Kein eindeutiges
   ESCO-Konzept" (with the nearest concept, if any).
3. **Levels.** A skill is *essential* for a role if its core concept or a related
   ESCO skill is listed as essential in the occupation profile; *optional* likewise.
   With two occupations, essential in either wins.

## Project decisions (2026-11-08)

- **Labels** follow the HSG course fact sheets (Swiss usage), not the German ESCO
  labels (`LABELS`); role labels stay as used at HSG. ESCO is the reference for
  the skill structure, not for the wording.
- **Critical thinking** is essential in every role (`ALWAYS_ESSENTIAL`),
  independent of ESCO, whose occupation profiles rarely list transversal skills.
- Roles without ESCO equivalent are kept, never deleted.
- Renamed after the review: Risk & Decision Analyst → Financial Risk Analyst,
  Supply Chain Planner → Logistics Analyst, Data Translator → Data Analyst.
- Added so that every taught skill belongs to an ESCO-based role:
  E-Business Manager, Chief Information Officer (CIO).
## Switch to ESCO v1.2.1 (2026-11-28)

- Snapshot re-fetched with `selectedVersion=v1.2.1` (30 occupations, all core concepts).
- Mapping titles brought to v1.2.1: renamed concepts take their new title
  (e.g. "write scientific papers" → "write scientific publications",
  "business model" → "analyse business model", now fit `close`); obsolete ones were
  replaced ("maintain relationships with stakeholders" → "manage relationships with
  stakeholders"; "SaaS (service-oriented modelling)" → "service-oriented modelling");
  "use logical reasoning" was dropped and "evaluate information" became "critically
  evaluate information and its sources". `check-titles.mjs` confirms that every
  mapped title exists in v1.2.1.
- Financial Risk Analyst: v1.2.1 calls the same ESCO concept "financial risk manager"
  (2412.5) and has no analyst occupation; the role keeps its label, fit now `close`.
- Effect on the catalogue: 11 skills became essential or optional in a role, none
  was dropped (197 → 208 role levels). Several ISCO codes changed (notes in `ROLE_MAP`).

## Further project decisions

- ESCO qualifications were not used: the ESCO API has no qualification type;
  ESCO publishes qualifications only through Europass (national databases).

## Files

| File | What it is |
| ---- | ---------- |
| `mapping.mjs` | the mapping tables and decisions above (the part to review) |
| `search.mjs` | searches ESCO occupations or skills by text |
| `check-titles.mjs` | checks that every mapped title exists in `ESCO_VERSION` (network) |
| `fetch-occ.mjs` | downloads occupation profiles into `data/occupations/` |
| `reuse.mjs` | fetches URI, German label and reuse level of every core concept → `data/core-skills.json` |
| `compare.mjs` | compares a catalogue's roles with the ESCO-derived levels |
| `generate-catalog.mjs` | writes `catalog.js` |
| `data/catalog-pre-esco.js` | the expert-defined catalogue before the ESCO review (generator input) |
| `data/comparison-pre-esco.*` | comparison of that catalogue with ESCO (against v1.2.1: 39 of 239 levels agreed) |

## Usage (from `app/`)

```bash
# look up candidates (network)
node scripts/esco/search.mjs occupation 5 "supply chain manager"
node scripts/esco/search.mjs skill 5 "design thinking"

# refresh the snapshot after changing ROLE_MAP / SKILL_MAP or ESCO_VERSION (network)
node scripts/esco/check-titles.mjs
node scripts/esco/fetch-occ.mjs scripts/esco/data/occupations <occupation-uuid> ...
node scripts/esco/reuse.mjs scripts/esco/data/occupations scripts/esco/data/core-skills.json

# regenerate the catalogue (offline)
node scripts/esco/generate-catalog.mjs scripts/esco/data/catalog-pre-esco.js \
  scripts/esco/data/occupations scripts/esco/data/core-skills.json \
  src/features/skillMaster/data/catalog.js

# then check that the semester skill files still fit the catalogue
node scripts/check-skill-data.mjs
```

An optional fifth argument takes the AI-exposure values of the HSG expert panel
into the catalogue; see `scripts/ai-exposure/README.md`.

A new skill or role is added to `data/catalog-pre-esco.js` (id, label,
aiAutomation, and for roles without ESCO equivalent its skills) and mapped in
`mapping.mjs`; then regenerate. Edit `catalog.js` only through the generator.
