# Contributing

Thank you for helping keep these study guides accurate and clear.

## Prerequisites

- Node.js 22 or newer (24 recommended)
- Google Chrome or Chromium (used by the render and behaviour checks)
- No `npm install` is required — the portal has zero runtime or dev dependencies.

## Making a change

1. Edit or add a guide under `data/guides/<track>/<id>.js`.
   - File name and `id` must match.
   - `order` values within a track run `1, 2, 3…` with no gaps.
   - Text fields support `` `code` ``, `**bold**` and `*italic*`.
   - Use semantic CSS classes (`is-good`, `is-bad`, `is-warn`, `is-info`, `is-accent`) in demo outputs rather than inline `style="color:..."`.
   - See `scripts/depth.js` for the minimum fields required for a full-depth guide.
2. Rebuild the generated index files:
   ```bash
   npm run build
   ```
   Do not edit `data/manifest.js` or `data/portal-index.js` by hand.
3. Run the full test suite before opening a pull request:
   ```bash
   npm test
   ```
   This verifies the manifest is current, validates all 311 guides, runs code snippets in Node, opens every route on desktop and phone widths in headless Chrome, and runs interactive behaviour tests.

## Tone and accuracy

- Write plainly, like a calm senior tutor explaining to a beginner.
- Keep prose calm (avoid excessive exclamation marks).
- Cite official docs in `sources`, and set `verified: "YYYY-MM-DD"` only when you actually checked the page.
