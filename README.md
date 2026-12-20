# Staff Prep

311 study guides for frontend interviews, from "How does a browser load a page?" to system design and staff-level topics. Every guide explains the words first, then the idea, then the code, and ends with a spoken answer and questions to test yourself.

## Open it

Double-click `index.html`. Nothing to install, and it works offline.

Your notes and finished marks are stored in your browser only. **Study guides → Your notes and progress** downloads a backup and restores it on another computer.

| Key | Does |
| --- | --- |
| `/` | Search. Every word has to match, in any order |
| `Esc` | Clear the search, or close the menu |
| `↑` `↓` `Home` `End` | Move between questions |

## How it is built

| Path | What it is |
| --- | --- |
| `data/guides/<track>/<id>.js` | One guide. This is the content you edit |
| `data/tracks.js`, `data/concepts.js` | The 25 topics, and the lists on the Concepts page |
| `app.js`, `learn.js`, `highlight.js`, `styles.css` | Turn guide data into pages |
| `data/manifest.js`, `data/portal-index.js` | Written by `npm run build`. Do not edit by hand |

## Change or add a guide

1. Copy a guide from the same track and give it a new `id` (the same as the file name), `title` and `order`. Orders in a track run 1, 2, 3… without gaps.
2. Text fields understand `` `code` ``, `**bold**` and `*italic*`.
3. Run `npm run build`, then `npm test`.

`npm test` needs Node 22 or newer and Google Chrome. It checks that

- every guide is complete, and nothing like `**` or `undefined` shows on its page,
- every JavaScript sample prints exactly what the guide says,
- all pages open without errors or sideways scrolling on desktop and phone,
- search, filters, notes, backup, keyboard and the phone menu work.

`npm run links` checks the source links.

`scripts/depth.js` defines the minimum for a full guide.

Found a wrong fact? Open an issue with the guide's name and a source.

## Scope notes

- **Canonical repository:** `study-guides` is the maintained offline portal (`interview-portal` is not present locally and is superseded by this repo).
- **Offline first, zero dependencies:** Everything runs directly over `file://` with no build step for readers. Over HTTPS or localhost, `sw.js` adds cache-first offline support.
- **License:** MIT (`LICENSE`).
- **Deferred:** A live React/TypeScript playground is intentionally omitted while keeping the portal dependency-free. See `CONTRIBUTING.md` to propose changes.
