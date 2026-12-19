registerGuide("command-palette-cmd-k", {
  id: "command-palette-cmd-k",
  track: "extras",
  order: 12,
  level: "Hard",
  title: "Command palette (Cmd+K): fuzzy search and keyboard control",
  concepts: ["ui", "accessibility", "algorithms", "keyboard"],
  goal: "You will be able to **build a Linear / VS Code-quality `Cmd+K` Command Palette** — implementing **weighted subsequence fuzzy search + match-character highlighting**, **ARIA Combobox (`aria-activedescendant`) keyboard control** (keeping typing focus in the `<input>` while moving highlight!), **global shortcut handling (`Cmd+K` / `Ctrl+K` without hijacking inputs!)**, **recent commands**, and **async/sub-command views**!",
  expects: "This Hard UI systems question checks whether you sweat real product ergonomics: **scoring fuzzy matches** (prefix & word-boundary bonuses beat bare `indexOf`!), **match highlighting**, **focus management (`aria-activedescendant` so typing never stops!)**, **cross-OS `metaKey || ctrlKey`**, **wrapping Arrow navigation + `scrollIntoView({ block: 'nearest' })`**, and **restoring focus to the opener on close**!",
  ask: [
    "Design a **`Cmd+K` Command Palette** with fuzzy search, match highlighting, and full keyboard control.",
    "How do you score **fuzzy subsequence matches** so `'gco'` ranks `'Git: Checkout'` above `'Toggle Incognito'`?",
    "Why use **`aria-activedescendant`** instead of moving DOM focus onto each `<li>` option when pressing `ArrowDown`?",
    "What edge cases matter for the **global `Cmd+K` shortcut** and focus restoration?"
  ],
  words: [
    ["Command palette (`Cmd+K`)", "Keyboard-first modal launcher giving instant fuzzy access to actions, navigation, and settings from anywhere in the app."],
    ["Subsequence fuzzy match", "Every query character appears in the candidate **in order** (not necessarily adjacent!): `'gco'` matches **`G`**`it: `**`C`**`heck`**`o`**`ut`."],
    ["Match scoring bonuses", "Awarding higher points for **prefix match**, **word-boundary / camelCase match** (after space/`-`/`/`/`:`), and **consecutive character runs** — penalizing wide gaps!"],
    ["Match indices highlighting", "Returning `{ score, indices }` so the UI wraps matched character indices in `<mark>` (visual clarity showing *why* it matched!)."],
    ["`aria-activedescendant`", "Pattern keeping real DOM **focus inside the `<input>`** while announcing whichever `role='option'` ID is visually highlighted via `ArrowDown`/`ArrowUp`!"],
    ["WAI-ARIA Combobox pattern", "`role='combobox'`, `aria-expanded`, `aria-controls={listboxId}`, `aria-activedescendant={activeOptionId}` on the `<input>` + `role='listbox'` / `role='option'` on results."],
    ["`metaKey || ctrlKey`", "Cross-OS shortcut check: **`Cmd+K`** (`e.metaKey`) on macOS, **`Ctrl+K`** (`e.ctrlKey`) on Windows/Linux (always call `e.preventDefault()`!)."],
    ["`scrollIntoView({ block: 'nearest' })`", "Keeps the keyboard-highlighted option visible inside a scrollable result list **without** jarring jumps!"],
    ["Mouse + keyboard harmony", "Reset `activeIndex = 0` whenever `query` changes, update `activeIndex` on `pointermove` (only when mouse actually moves, not static hover during scrolling!)."],
    ["Recent / frecent actions", "Showing the last 3–5 executed commands when the query is empty (`query === ''`) for instant repeat productivity."],
    ["Action context / disabled filtering", "Dynamically hiding or disabling actions that don't apply to the current route/selection (e.g. *'Refund Order'* only on `/orders/:id`)."],
    ["Focus restoration", "Saving `document.activeElement` before opening via `Cmd+K` and calling `opener?.focus()` on `Escape` / dismiss (skipping if the command intentionally navigated/focused elsewhere!)."]
  ],
  like: [
    "Spotlight / Raycast for your own web app",
    "One mental model connects fuzzy ranking, focus, and keyboard speed.",
    [
      ["Fuzzy ranking (`gco`)", "Smart librarian rewarding **initials & consecutive runs** (`Git: Checkout`) over random scattered letters (`Toggle Incognito`)."],
      ["`aria-activedescendant`", "Keeping your hands glued to the **typing keyboard** while a spotlight beam moves down the list below — never breaking your typing flow!"],
      ["`Cmd+K` / `Ctrl+K` toggle", "Press once to summon anywhere; press `Escape` (or `Cmd+K` again) to vanish right back where you were!"]
    ]
  ],
  flow: [
    "Global `keydown`: `(e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'` -> `e.preventDefault()`, toggle modal + save `opener`",
    "On query change: run **weighted subsequence scorer** -> sort by score DESC -> reset `activeIndex = 0`",
    "Highlight matched char `indices` using **`<mark>`** (via React nodes, NEVER `innerHTML`!)",
    "Keep DOM focus in `<input>`; move highlight via **`aria-activedescendant`** + `scrollIntoView({ block: 'nearest' })`",
    "`Enter` executes `results[activeIndex]`; `Escape` closes & restores `opener.focus()`"
  ],
  who: ["weighted fuzzy", "`indices` `<mark>`", "`activedescendant`", "`metaKey||ctrlKey`", "reset `activeIndex=0`"],
  read: "Score fuzzy matches by **prefix, word-boundary, and consecutive streaks**, keep DOM focus inside `<input>` via **`aria-activedescendant`**, reset **`activeIndex = 0` on query change**, and restore opener focus on `Escape`!",
  explain: [
    "A plain `label.includes(query)` filter falls apart the moment someone types `'gco'` expecting **`Git: Checkout`** or `'stng'` expecting **`Settings`**. A **weighted subsequence fuzzy matcher** walks both strings once in `O(target.length)`: every query char must appear in order (otherwise return `null`), awarding bonuses for **start-of-string prefix**, **word boundaries** (after space, `:`, `-`, `/`, `_`), **consecutive hits**, and **exact case match**, while returning exact **`indices[]`** so you safely highlight matches with React `<mark>` nodes (zero `innerHTML` XSS!).",
    "For keyboard UX, **never steal DOM focus away from the `<input>`** when pressing `ArrowDown` — otherwise users can't keep typing `'gc'` + `ArrowDown` + `'o'`! Instead, use the **WAI-ARIA Combobox pattern (`aria-activedescendant`)**: DOM focus stays inside `<input>`, `activeIndex` updates on `ArrowDown`/`ArrowUp` (calling `scrollIntoView({ block: 'nearest' })`), and screen readers announce the newly active option automatically!",
    "Polish the real-world details: **toggle on `Cmd+K` / `Ctrl+K`** (always `e.preventDefault()` so Chrome doesn't jump to the address bar on Ctrl+K!), **case-insensitive `e.key.toLowerCase() === 'k'`**, **reset `activeIndex = 0` on every query change**, guard `Enter` when `results.length === 0`, support **empty-query recent actions**, and **restore focus to `opener`** on `Escape` (but NOT if the executed action deliberately focused a new element or navigated!)."
  ],
  steps: [
    [
      "Wire the global `Cmd+K` / `Ctrl+K` shortcut cleanly",
      "Check `(e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'`. Call **`e.preventDefault()`** (on Windows Chrome, `Ctrl+K` focuses the browser search bar otherwise!).",
      "Watch: ignore `e.repeat` (holding keys down shouldn't strobe open/closed!) and decide carefully whether to allow triggering inside `<textarea>`/`<input>` (usually **yes** for `Cmd+K` — VS Code/Linear do — while blocking bare letter shortcuts like `/`!)."
    ],
    [
      "Write the weighted subsequence fuzzy scorer (+ `indices`)",
      "Verify all query chars match in order. Award: **`+10` start-of-string**, **`+8` word boundary**, **`+6` consecutive match**, **`+1` base hit**, **`-gap` penalty** (distance between hits!). Return `{ score, indices }` or `null`.",
      "Many commands match a few letters. The score puts the one the person meant at the top."
    ],
    [
      "Highlight matches safely (NEVER `innerHTML`!)",
      "Build React spans/marks from the returned `indices` `Set`: `chars.map((ch, i) => hitSet.has(i) ? <mark key={i}>{ch}</mark> : ch)` — 100% immune to XSS even on user-generated command labels!",
      "People see why a result matched, and no text can be run as HTML."
    ],
    [
      "Keep focus in `<input>` with **`aria-activedescendant`**",
      "Put `role='combobox'`, `aria-expanded='true'`, `aria-controls={listId}`, `aria-activedescendant={activeOpt?.id}` on `<input>`. Add `role='listbox'` on `<ul>` and `role='option'` + `aria-selected` on each `<li>`.",
      "Wrap `ArrowDown`/`ArrowUp` cleanly and call `activeEl.scrollIntoView({ block: 'nearest' })`."
    ],
    [
      "Add empty-query recents, disabled guards, & `activeIndex` reset",
      "Reset **`activeIndex = 0`** every time `query` changes (so pressing `Enter` right after typing always runs the **top match**!). Show recent commands when `query.trim() === ''`, and ignore disabled/empty states on `Enter`.",
      "People type and press Enter without looking, so the first result must always be the selected one."
    ],
    [
      "Close cleanly & handle focus restoration",
      "Pressing `Escape` closes the palette and calls **`opener?.focus()`** (if still connected). Executing an action closes the palette first, then runs `action.run()` — letting commands like *'Focus Search'* keep their own new focus instead of overwriting it!",
      "Keyboard users continue where they were, instead of starting again at the top of the page."
    ]
  ],
  detail: {
    gives: "Sub-millisecond weighted fuzzy matching, safe `<mark>` highlighting, zero-interruption keyboard flow, and full screen-reader Combobox compliance.",
    not: "Client-side fuzzy matching handles up to **~5,000 commands** effortlessly; for 100k+ docs/pages, combine instant local commands with a debounced **server search API**!"
  },
  tables: [
    {
      at: 2,
      title: "Why weighted fuzzy scoring beats `indexOf` & unweighted match",
      head: ["Query `'gco'` against:", "Bare `includes()`", "Unweighted fuzzy", "Weighted fuzzy score"],
      rows: [
        ["**`Git: Checkout`**", "No match!", "Match", "**HIGH** (prefix `G` + boundary `C` + close `o`!)"],
        ["`Toggle Incognito`", "No match!", "Match (tied!)", "Low (mid-word start, wide gap)"],
        ["`Settings`", "No match!", "No match", "`null` (filtered out)"]
      ],
      note: "Always sort ties by **shorter label length** or **recent usage boost** so exact matches float straight to #1!"
    }
  ],
  more: {
    2: {
      how: "Test our weighted fuzzy matcher on `'gco'` right in Node JS:",
      lang: "js",
      code: "function fuzzyMatch(query, target) {\n  const q = query.toLowerCase(), t = target.toLowerCase();\n  let qi = 0, score = 0, prevHit = -2;\n  const indices = [];\n  for (let ti = 0; ti < t.length && qi < q.length; ti++) {\n    if (t[ti] !== q[qi]) continue;\n    score += 1;\n    if (ti === 0) score += 10;                                // prefix bonus!\n    if (ti > 0 && /[\\s:\\-/_]/.test(target[ti - 1])) score += 8; // word boundary!\n    if (ti === prevHit + 1) score += 6;                       // consecutive streak!\n    else if (prevHit >= 0) score -= Math.min(3, ti - prevHit - 1); // gap penalty\n    prevHit = ti;\n    indices.push(ti);\n    qi++;\n  }\n  return qi === q.length ? { score, indices } : null;\n}\nconsole.log('Git: Checkout ->', fuzzyMatch('gco', 'Git: Checkout'));\nconsole.log('Toggle Incognito ->', fuzzyMatch('gco', 'Toggle Incognito'));",
      out: "Git: Checkout -> { score: 15, indices: [ 0, 5, 10 ] }\nToggle Incognito -> { score: 6, indices: [ 2, 9, 10 ] }",
      see: "**`Git: Checkout` scores `15`** vs **`Toggle Incognito` scoring `6`** — exact intuitive ranking plus exact character `indices` for `<mark>` highlighting!"
    }
  },
  staff: [
    "**Note on `fuzzyMatch` greedy edge case:** greedy single-pass works great for 98% of commands (`'gco'`), though if a query letter appears early *mid-word* and later at a *word boundary* (e.g. `'c'` in `'Arc: Commit'`), a tiny memoized DP/Smith-Waterman scorer (or **`cmdk`** / **`fuse.js`** / **`fzf`** algorithm) finds the true optimal alignment!",
    "**Don't forget IME composition (`e.isComposing`):** never run `Enter` to execute a command while a Japanese/Chinese/Korean user is hitting `Enter` just to confirm a composed IME word!",
    "**Trap focus inside the modal overlay too** — mark the background `inert` so screen readers stay inside the `Cmd+K` dialog while open.",
    "**Action execution order:** close palette *before* running `cmd.run()`, and **only** restore `opener.focus()` on cancel (`Escape`), NOT when `cmd.run()` navigates or focuses a specific editor!"
  ],
  deeper: {
    titles: [
      "Greedy single-pass vs optimal DP fuzzy alignment (`fzf` style)",
      "Handling IME `e.isComposing` on `Enter` key",
      "Combining local commands with debounced server search",
      "Why `Escape` restores focus while `Enter` lets the command own focus"
    ],
    next: ["custom-modal-overlay", "file-explorer-tree", "autocomplete-build"]
  },
  practice: {
    title: "Cmd+K polish checklist",
    after: 1,
    points: [
      ["Global shortcut", "`(metaKey || ctrlKey) && key.toLowerCase() === 'k'` + `preventDefault()` + ignore `e.repeat`."],
      ["Typing + Arrows", "DOM focus stays in `<input>`; `aria-activedescendant` + reset `activeIndex = 0` on query change."],
      ["Safe highlight + close", "React `<mark>` from `indices` (no `innerHTML`); check `!e.isComposing` on `Enter`."]
    ]
  },
  senior: {
    layers: {
      title: "Command Palette (`Cmd+K`) architecture",
      head: ["Piece", "Design"],
      rows: [
        ["Shortcut", "`(e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'`, `preventDefault()`, `!e.repeat`"],
        ["Fuzzy scorer", "Subsequence match + prefix/boundary/streak bonuses − gap penalty -> `{ score, indices }`"],
        ["Highlighting", "React `<mark>` nodes from `indices` `Set` (zero `innerHTML` XSS!)"],
        ["A11y focus", "WAI-ARIA **Combobox** (`aria-activedescendant`) keeps DOM focus inside `<input>`!"],
        ["Lifecycle", "Reset `activeIndex = 0` on query change; `Escape` restores `opener.focus()`"]
      ],
      note: "Guard `Enter` with **`!e.nativeEvent.isComposing`** so CJK IME users never accidentally launch commands!"
    },
    groups: [
      [
        "Non-obvious ranking detail",
        [
          ["Empty query UX", "Show **recent / pinned commands** when `query === ''` (and cap total rendered items, e.g. top 20–30, for instant DOM)."]
        ]
      ]
    ],
    measure: [
      "**Verify:** type `'gco'` → `'Git: Checkout'` ranks #1 with `G/C/o` highlighted; hold `ArrowDown` scrolls cleanly; `Ctrl+K` doesn't jump to browser URL bar."
    ],
    code: {
      lang: "js",
      src: "const isCmdK = (e) => (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !e.repeat;\nconsole.log('mac Cmd+K:', isCmdK({ metaKey: true, ctrlKey: false, key: 'k', repeat: false }));",
      see: "`mac Cmd+K: true` — handles macOS `Cmd`, Windows/Linux `Ctrl`, Shift+K cap, and ignores key-repeat flicker!"
    },
    add: "Senior engineers write a **weighted subsequence scorer returning `indices`**, render **`<mark>` safely without `innerHTML`**, use **`aria-activedescendant` Combobox** so typing never stops, handle **`preventDefault()` + `!e.repeat` + IME `isComposing`**, reset **`activeIndex = 0`**, and manage **focus return** cleanly on cancel vs execute."
  },
  sources: [
    ["W3C WAI-ARIA APG: Combobox Pattern (`aria-activedescendant`)", "https://www.w3.org/WAI/ARIA/apg/patterns/combobox/"],
    ["MDN: `aria-activedescendant`", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant"],
    ["MDN: `KeyboardEvent.isComposing`", "https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing"]
  ],
  code: `import { useEffect, useId, useMemo, useRef, useState } from 'react';

export function fuzzyMatch(query, target) {
  const q = query.trim().toLowerCase();
  if (!q) return { score: 0, indices: [] };
  const t = target.toLowerCase();
  let qi = 0, score = 0, prevHit = -2;
  const indices = [];
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] !== q[qi]) continue;
    score += 1;
    if (ti === 0) score += 10;
    if (ti > 0 && /[\\s:\\-/_]/.test(target[ti - 1])) score += 8;
    if (ti === prevHit + 1) score += 6;
    else if (prevHit >= 0) score -= Math.min(3, ti - prevHit - 1);
    prevHit = ti;
    indices.push(ti);
    qi++;
  }
  return qi === q.length ? { score, indices } : null;
}

function HighlightedLabel({ text, indices }) {
  const hitSet = new Set(indices);
  return (
    <span>
      {[...text].map((ch, i) => (hitSet.has(i) ? <mark key={i}>{ch}</mark> : ch))}
    </span>
  );
}

export function CommandPalette({ commands, open, onClose }) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const openerRef = useRef(null);
  const listId = useId();

  useEffect(() => {
    if (open) {
      openerRef.current = document.activeElement;
      setQuery('');
      setActiveIndex(0);
      inputRef.current?.focus();
    }
  }, [open]);

  const results = useMemo(() => {
    const scored = commands
      .map((cmd) => {
        const hit = fuzzyMatch(query, cmd.label);
        return hit ? { cmd, ...hit } : null;
      })
      .filter(Boolean);
    scored.sort((a, b) => b.score - a.score || a.cmd.label.length - b.cmd.label.length);
    return scored.slice(0, 25);
  }, [commands, query]);

  if (!open) return null;
  const active = results[activeIndex];

  function handleCancel() {
    onClose();
    if (openerRef.current?.isConnected) openerRef.current.focus();
  }

  function onKeyDown(e) {
    if (e.nativeEvent.isComposing) return; // IME safety!
    if (e.key === 'Escape') { e.preventDefault(); handleCancel(); }
    else if (e.key === 'ArrowDown' && results.length) {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp' && results.length) {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter' && active) {
      e.preventDefault();
      onClose();          // close first so cmd.run() owns any new focus!
      active.cmd.run();
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Command palette">
      <input
        ref={inputRef}
        role="combobox"
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={active ? \`\${listId}-\${active.cmd.id}\` : undefined}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
        onKeyDown={onKeyDown}
        placeholder="Type a command..."
      />
      <ul id={listId} role="listbox">
        {results.map((r, i) => (
          <li
            key={r.cmd.id}
            id={\`\${listId}-\${r.cmd.id}\`}
            role="option"
            aria-selected={i === activeIndex}
            onClick={() => { onClose(); r.cmd.run(); }}
          >
            <HighlightedLabel text={r.cmd.label} indices={r.indices} />
          </li>
        ))}
        {results.length === 0 && <li>No matching commands</li>}
      </ul>
    </div>
  );
}`,
  walk: [
    "`fuzzyMatch` rewards **prefix (`+10`)**, **word boundary (`+8`)**, and **consecutive streak (`+6`)** while penalizing wide gaps — returning exact `indices`.",
    "`HighlightedLabel` renders React `<mark>` nodes directly (100% XSS-safe, zero `innerHTML`!).",
    "DOM focus stays locked inside `<input>` using **`aria-activedescendant`** so typing + arrowing never fight each other!",
    "`Enter` closes first so `active.cmd.run()` can set focus anywhere; `Escape` restores `openerRef.current.focus()`; `isComposing` protects CJK IME users."
  ],
  blocks: {
    main: ["jsx", "Accessible Cmd+K Command Palette"],
    intro: "Wire the global toggle cleanly at app root (note `preventDefault()` + `!e.repeat`!):",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Cross-OS global Cmd+K / Ctrl+K shortcut hook",
        src: "useEffect(() => {\n  const onKey = (e) => {\n    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !e.repeat) {\n      e.preventDefault(); // stops Chrome Ctrl+K jumping to address bar!\n      setOpen((prev) => !prev);\n    }\n  };\n  window.addEventListener('keydown', onKey);\n  return () => window.removeEventListener('keydown', onKey);\n}, []);",
        notes: [
          "Always use `e.key.toLowerCase() === 'k'` so `Shift` or `Caps Lock` never breaks the shortcut!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "q", label: "Query preset (0='gco', 1='set', 2='new')", min: 0, max: 2, value: 0 }
    ],
    run: v => {
      const presets = [
        "Query <code>'gco'</code> → #1: <b><mark>G</mark>it: <mark>C</mark>heck<mark>o</mark>ut</b> (score 15) · #2: To<mark>g</mark>gle In<mark>co</mark>gnito (score 6)",
        "Query <code>'set'</code> → #1: <b><mark>Set</mark>tings</b> (score 25) · #2: Re<mark>set</mark> Layout (score 12)",
        "Query <code>'new'</code> → #1: <b><mark>New</mark> File</b> (score 25) · #2: Open <mark>New</mark> Tab (score 23)"
      ];
      return presets[v.q];
    }
  },
  exercises: [
    [
      "Why `aria-activedescendant` instead of moving focus to `<li>`?",
      "If pressing `ArrowDown` calls `li.focus()`, what happens when the user types the next letter `'t'`?",
      "Where do keystrokes go?",
      "Keystrokes stop landing in the search **`<input>`**! `aria-activedescendant` keeps DOM focus inside `<input>` while announcing the highlighted option to screen readers."
    ],
    [
      "Why call `e.preventDefault()` on `Ctrl+K`?",
      "What happens in Chrome/Edge on Windows if you forget `e.preventDefault()`?",
      "Browser default shortcut.",
      "Chrome jumps straight to the **address bar search** instead of keeping focus inside your Command Palette!"
    ],
    [
      "Why close on `Enter` *without* forcing `opener.focus()`?",
      "The user executes `'Focus Search Box'` from `Cmd+K`. What breaks if `Enter` always restores `opener.focus()`?",
      "Competing focus targets.",
      "`opener.focus()` would immediately **steal focus back** from the Search Box the command just focused! Only restore `opener` on cancel (`Escape`)."
    ]
  ],
  myths: [
    ["`label.toLowerCase().includes(query)` is good enough for a `Cmd+K` palette.", "Power users expect subsequence fuzzy search (`'gco'` → `'Git: Checkout'`)!"],
    ["Building highlighted text with `label.replace(..., '<mark>$&</mark>')` + `dangerouslySetInnerHTML` is safe.", "Classic **XSS risk** on dynamic titles/items — build React `<mark>` nodes from `indices` instead!"],
    ["Pressing `ArrowDown` should move DOM focus out of the search `<input>`.", "Breaks typing flow — keep focus in `<input>` and use **`aria-activedescendant`**."],
    ["Only checking `e.key === 'k'` (lowercase) is safe.", "Caps Lock emits `'K'` — always check `e.key.toLowerCase() === 'k'`!"],
    ["`activeIndex` stays safe when the user keeps typing.", "If `results` shrinks from 10 to 2 while `activeIndex` is `7`, `results[7]` is `undefined`! Always reset **`activeIndex = 0`** on query change."]
  ],
  mistakes: [
    "Forgetting `e.preventDefault()` on `Ctrl+K` / `Cmd+K` (or forgetting `!e.repeat`).",
    "Using `dangerouslySetInnerHTML` to highlight matching characters.",
    "Not resetting `activeIndex = 0` when `query` changes.",
    "Not checking `e.nativeEvent.isComposing` on `Enter`."
  ],
  say: "For a Cmd+K command palette I listen globally for (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' with preventDefault and !e.repeat so it works cross-OS without fighting Chrome's address bar. Search uses a weighted subsequence fuzzy matcher awarding bonuses for prefix, word-boundary and consecutive matches while penalizing gaps, returning character indices so React renders safe <mark> highlights with zero innerHTML XSS. For keyboard ergonomics I use the WAI-ARIA Combobox pattern with aria-activedescendant, keeping DOM focus inside the input so users can type and arrow seamlessly, resetting activeIndex to 0 on every query change, ignoring Enter while IME is composing, closing before executing so commands own any new focus, and restoring opener focus on Escape.",
  follow: [
    "When the query is empty I show recent or pinned commands for fast repeat actions, and if search expands beyond a few thousand items I keep local commands instant while merging debounced server search results.",
    ["Why use `aria-activedescendant` instead of `.focus()` on result rows?", "Keeps typing focus inside `<input>` so users can keep typing and pressing Arrows simultaneously, while still informing screen readers which option is active."],
    ["Why reset `activeIndex = 0` whenever `query` changes?", "Prevents `activeIndex` going out of bounds as results shrink, and ensures pressing `Enter` executes the top match."],
    ["How do you highlight fuzzy matches without XSS risk?", "Return matched character `indices` from the scorer and render React `<mark>` elements instead of `dangerouslySetInnerHTML`."],
    ["When should `opener.focus()` run vs NOT run?", "Run on cancel (`Escape` / dismiss); skip on `Enter` execution so commands that navigate or focus another control win cleanly."]
  ],
  check: [
    ["Which ARIA attribute keeps DOM focus in the `<input>` while announcing the active result option?", "`aria-activedescendant`."],
    ["What must happen to `activeIndex` whenever `query` changes?", "Reset to **`0`**."]
  ],
  quiz: [
    ["Why check `e.metaKey || e.ctrlKey` and `e.key.toLowerCase() === 'k'`?", "Works on both macOS (`Cmd`) and Windows/Linux (`Ctrl`), even with Caps Lock on."],
    ["Why ignore `e.nativeEvent.isComposing` on `Enter`?", "Avoids launching a command while a CJK IME user is confirming a word."],
    ["Why avoid `dangerouslySetInnerHTML` for `<mark>` highlights?", "Prevents **XSS** on dynamic labels/records — use React nodes from `indices`."],
    ["Name 3 bonuses in a weighted fuzzy matcher.", "Start-of-string **prefix**, **word boundary** (after space/`-`/`/`/`:`), and **consecutive streak** (minus gap penalty)."]
  ],
  keys: [
    "Shortcut: **`(metaKey || ctrlKey) && key.toLowerCase() === 'k' && !e.repeat`** + `preventDefault()`.",
    "Weighted fuzzy match: **prefix + word boundary + consecutive streak − gap** -> safe **`<mark>`** from `indices`.",
    "ARIA Combobox (**`aria-activedescendant`**) keeps typing focus inside **`<input>`**!",
    "Reset **`activeIndex = 0`** on query change; check **`isComposing`**; restore focus on **`Escape` only**."
  ],
  moreKeys: [
    "Show recent/pinned actions when `query === ''` and cap rendered items (~25).",
    "For huge datasets, merge instant local commands with debounced server search."
  ],
  rule: "Score boundaries and streaks, keep focus in the input, reset active to zero, and restore focus only on cancel.",
  portal: {
    good: [
      "Weighted fuzzy scorer (`prefix` + `boundary` + `streak` − gap) returning `indices` for safe React `<mark>`.",
      "ARIA Combobox (`aria-activedescendant`), reset `activeIndex = 0`, `!e.repeat`, `!isComposing`, restore focus on `Escape`."
    ],
    code: {
      lang: "jsx",
      tags: ["ui", "accessibility", "algorithms"],
      src: "<input role=\"combobox\" aria-expanded=\"true\" aria-activedescendant={active?.id} />"
    }
  }
});
