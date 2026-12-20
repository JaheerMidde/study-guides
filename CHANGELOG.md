# Changelog

All notable changes to Staff Prep are documented here.

## Unreleased

### Added
- Interactive step-through SVG diagrams (`learn.js`) and 15-question quiz runners for all 5 Rapid Fire guides.
- Optional `scenario`, `prereqs`, `edge`, and `verified` guide fields.
- Deepened 25 flagship Hard guides across JavaScript, machine coding, React performance, and monorepos with runnable logic, step-through diagrams, edge cases, and source checks.
- Multi-term search with highlighting, level and progress filters, tag links, concept deep-links (`#/concepts/<slug>`), syntax highlighting (`highlight.js`), debounced notes persistence, Markdown notes export, and JSON backup/restore.
- Automated verification suite (`npm test`): manifest freshness check, real-render validator, Node snippet runner, headless Chrome render check (desktop + phone widths), interactive behaviour tests, and weekly link check workflow.
- Community files (`CONTRIBUTING.md`, issue template for factual reports, PR template, `CHANGELOG.md`) and social/referrer metadata in `index.html`.

### Changed
- Split startup payload into `data/manifest.js` (titles/metadata) and lazily loaded `data/portal-index.js` (full answers/search text), and removed dead migration data.
- Migrated Next.js 16 examples off single-argument `revalidateTag()` (to `updateTag()` / `revalidateTag(tag, 'max')`) and off deprecated `next/image` `priority` (to `preload` + `fetchPriority="high"`).
- Calmed excessive exclamation marks across prose in 11 tracks without altering code samples.
- Replaced 501 static semantic inline `style="color:..."` attributes in guide data with CSS classes (`.is-good`, `.is-bad`, `.is-warn`, `.is-info`, `.is-accent`).
- Hardened headless Chrome CI flags (`--disable-dev-shm-usage`, `--disable-setuid-sandbox`), ran CI browser checks sequentially, and upgraded workflow actions to `v5` (Node 24).

### Fixed
- Fixed `rich()` rendering of bold, italic, and code spans, removed redundant `strong()`, clamped `practice.after`, normalized duplicate `.flow` numbering, aligned `flow`/`who` counts, and added missing chart phase colours.
- Updated remaining single-argument `revalidateTag` calls and `default.js` parallel route guidance for Next.js 16.
