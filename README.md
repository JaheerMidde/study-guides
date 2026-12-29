# Staff Prep (Personal Local Study Notes)

375 offline study guides for frontend interviews.

## Open it

Double-click `index.html`. Everything runs locally with no install needed.

Notes, finished marks, and theme choice are saved in your browser's `localStorage`. Use **Study guides → Your notes and progress** to export or restore a backup.

| Key | Does |
| --- | --- |
| `/` | Search (all words must match, in any order) |
| `Esc` | Clear search or close menu |
| `↑` `↓` `Home` `End` | Move between questions |

## If you edit a guide

Edit `data/guides/<track>/<id>.js`, then rebuild the index:

```bash
npm run build
```

The build stops if a guide has lost a topic. `scripts/topics.json` lists the topics of each guide, and the gaps that are still open (`node scripts/topics.js --gaps`).
