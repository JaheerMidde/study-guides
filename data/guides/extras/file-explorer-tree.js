registerGuide("file-explorer-tree", {
  id: "file-explorer-tree",
  track: "extras",
  order: 11,
  level: "Hard",
  title: "File explorer: an expandable folder tree with rename and keyboard support",
  concepts: ["react", "data-structures", "accessibility", "ui"],
  goal: "You will be able to **architect a VS Code-style File Explorer tree** — choosing **normalized flat state (`Record<id, Node>`) over deeply nested recursion**, implementing **immutable expand/collapse, inline rename (validation + `Escape` cancel + duplicate check)**, **create/delete**, and **full WAI-ARIA Tree View keyboard navigation (`ArrowUp`/`Down`/`Right`/`Left`, `Home`/`End`, `F2`/`Enter`)**!",
  expects: "Classic Hard frontend machine-coding/architecture prompt (VS Code / IDE sidebar). Interviewers watch immediately for **how you model tree state** (flat normalized map vs recursive nested clone hell!), **clean immutable updates**, **inline rename UX edge cases** (empty name, duplicate sibling name, slash `/`, `Escape` reverts!), and **real WAI-ARIA `role='tree'` keyboard rules**!",
  ask: [
    "Should you store a file explorer tree as **nested JSON** or a **normalized flat map (`byId` + `childrenIds`)**?",
    "Walk through the exact **WAI-ARIA Tree View keyboard shortcuts** (`ArrowRight`, `ArrowLeft`, `ArrowUp`, `ArrowDown`, `Home`, `End`).",
    "What edge cases must **inline rename** handle cleanly?",
    "How do you delete a folder safely without leaving orphaned descendants in a normalized map?"
  ],
  words: [
    ["Normalized tree state", "Flat map `nodesById: Record<id, { id, name, type, parentId, childrenIds }>` + `rootIds` — makes rename/lookup **`O(1)`** with zero deep recursion!"],
    ["Nested tree state", "`{ name, children: [...] }` — easy to display initially, painful for updates (cloning 8 ancestor levels just to rename 1 leaf file!)."],
    ["Flattened visible list", "Computing `visibleIds` (walking only **expanded** folders in DFS order) once per expand/collapse — makes `ArrowUp`/`ArrowDown` AND **virtualisation** trivial!"],
    ["`expandedIds` (`Set<id>`)", "Keeping open/closed UI state **separate** from the file-node data itself (easy to persist or toggle in `O(1)`!)."],
    ["WAI-ARIA Tree roles", "`role='tree'` on root, `role='treeitem'` (`aria-expanded`, `aria-level`, `aria-setsize`, `aria-posinset`) on rows, `role='group'` on nested lists."],
    ["`ArrowRight` rule", "Closed folder → **expand it**. Already-open folder → **move focus to its first child**! File → do nothing."],
    ["`ArrowLeft` rule", "Open folder → **collapse it**. Closed folder or file → **move focus to its parent folder**!"],
    ["Roving `tabIndex` (tree)", "Only the active focused treeitem has `tabIndex={0}` (all others `-1`) so `Tab` enters/leaves the sidebar in **one stop**!"],
    ["Inline rename validation", "Trim whitespace, reject empty names, reject `/` or `\\`, reject **duplicate sibling names** (case-sensitive/insensitive per OS!), revert on **`Escape`**, commit on **`Enter` / `blur`**!"],
    ["Blur + `Escape` race", "Pressing `Escape` to cancel rename often triggers `onBlur` too — guard with a `cancelledRef` so `Escape` doesn't accidentally commit the bad name!"],
    ["Recursive subtree delete", "When deleting a folder in a normalized map, DFS-collect all descendant IDs and delete them all from `nodesById` + remove folder ID from `parent.childrenIds`!"],
    ["Natural sorting", "Sort folders before files, then **`localeCompare(b, undefined, { numeric: true })`** so `file2.ts` sorts **before** `file10.ts`!"]
  ],
  like: [
    "An apartment building directory vs nested Russian dolls",
    "This makes normalized tree state click instantly!",
    [
      ["Nested Russian dolls", "To rename one file 6 folders deep, you have to **open and rebuild all 6 outer dolls**!"],
      ["Normalized flat map (`nodesById`)", "Every file & folder has its own **flat mailbox (`O(1)`)** listing its `parentId` and `childrenIds` — renaming 1 file touches **1 mailbox only!**"],
      ["Visible rows DFS list", "Pressing `ArrowDown` simply walks index `i → i + 1` down the visible rows!"]
    ]
  ],
  flow: [
    "Model **`nodesById`** (`O(1)` lookup/rename) + **`expandedIds` Set** + `rootIds`",
    "Derive **`visibleIds`** (DFS over expanded folders, folders first + natural sort!)",
    "Keyboard: **`ArrowUp`/`Down`** walk `visibleIds`; **`ArrowRight`/`Left`** follow VS Code expand/child/collapse/parent rules!",
    "Inline rename (`F2` / double-click): validate empty, `/`, duplicate sibling; guard **`Escape` vs `onBlur`**!",
    "Delete folder: remove from parent's `childrenIds` + **DFS-delete all descendants**"
  ],
  who: ["flat `nodesById`", "`expandedIds` Set", "`visibleIds` DFS", "ARIA Arrow rules", "rename `Escape` guard"],
  read: "Store the tree **normalized (`nodesById` + `parentId` + `childrenIds`)**, derive a flat **`visibleIds`** list for **Arrows & virtualisation**, and guard **`Escape` vs `onBlur`** during inline rename!",
  explain: [
    "Beginners store a file explorer as deeply nested JS objects (`children: [...]`). That works for reading, yet **renaming, toggling, moving, or selecting** a file 6 levels deep forces awkward recursive immutable cloning of every ancestor. Normalizing into **`nodesById: Record<id, Node>`** (with `parentId` and `childrenIds`) + a separate **`expandedIds` `Set`** makes lookups, renames, and expand toggles **`O(1)`** and keeps drag-and-drop / move operations clean!",
    "For both **accessibility** and **performance**, derive a flat **`visibleIds`** array via DFS skipping collapsed folders (sorting folders before files with **`localeCompare(..., { numeric: true })`** so `item2` comes before `item10`!). Now `ArrowUp`/`ArrowDown` is literally `idx ± 1`, and plugging in virtualisation for 50,000 files takes 10 lines!",
    "Follow exact **WAI-ARIA Tree View** keyboard rules (`ArrowRight`: open closed folder OR enter first child; `ArrowLeft`: close open folder OR jump to parent!), and nail the **3 inline-rename edge cases**: (1) reject empty, `/`, or **duplicate sibling names**; (2) guard **`Escape` vs `onBlur`** using a ref so cancelling with `Escape` doesn't commit on blur; (3) **focus back onto the treeitem** when rename finishes or cancels!"
  ],
  steps: [
    [
      "Normalize state: `nodesById` + `rootIds` + `expandedIds`",
      "Each node: `{ id, name, type: 'file' | 'folder', parentId, childrenIds }`. Keeping `expandedIds` as a separate `Set<id>` lets you toggle open/close in `O(1)` without mutating nodes!",
      "With a flat map you can change one item without copying every folder above it."
    ],
    [
      "Derive sorted `visibleIds` (DFS over expanded folders)",
      "Walk `rootIds` recursively **only descending when `expandedIds.has(id)`**. Sort siblings: **folders first**, then `a.name.localeCompare(b.name, undefined, { numeric: true })` so `file2.js` precedes `file10.js`.",
      "Rendering, keyboard movement and virtualisation can all use the same simple list."
    ],
    [
      "Wire exact WAI-ARIA Tree View keyboard contract",
      "Roving `tabIndex` (`0` on `focusedId`, `-1` elsewhere). **`ArrowDown`/`ArrowUp`**: move along `visibleIds`. **`ArrowRight`**: closed folder → expand; open folder → focus 1st child. **`ArrowLeft`**: open folder → collapse; closed folder/file → focus `parentId`! **`Home`/`End`**: jump to 1st/last visible. **`F2`**: start inline rename!",
      "Screen reader and keyboard users expect a tree to work exactly like this, as it does in their system."
    ],
    [
      "Handle inline rename edge cases cleanly",
      "Validate trimmed name: reject empty, reject `/` or `\\`, reject **duplicate sibling name** (excluding self!). Guard **`Escape` vs `onBlur`** with `cancelledRef` so pressing `Escape` cancels cleanly and **never** commits! Restore focus to the treeitem after commit/cancel.",
      "Renaming goes wrong in small ways, such as saving when the person pressed Escape."
    ],
    [
      "Implement safe recursive delete (no orphans!)",
      "When deleting a folder, detach `id` from `parent.childrenIds` (or `rootIds`), **DFS-collect every descendant ID**, and delete all of them from `nodesById` — plus clear `focusedId` to the nearest surviving sibling/parent!",
      "Children that are left behind stay in memory and can appear again later."
    ],
    [
      "Bonus polish: cycle check on move & focus restoration",
      "If supporting drag-and-drop move later, **reject moving a folder into itself or any of its own descendants** (walk `parentId` upward from target!). Also note virtualising `visibleIds` scales seamlessly to huge repos.",
      "A folder inside itself creates an endless loop, and the whole branch disappears from the tree."
    ]
  ],
  detail: {
    gives: "`O(1)` lookup/rename, clean DFS keyboard navigation, lossless cascade delete, rock-solid inline rename, and virtualisation-ready `visibleIds`.",
    not: "Don't forget to **stop `ArrowRight` from opening a folder that's already empty**? Actually expanding/toggling is fine — just don't focus `undefined` when `childrenIds.length === 0`!"
  },
  tables: [
    {
      at: 3,
      title: "WAI-ARIA Tree View keyboard contract",
      head: ["Key", "On Closed Folder", "On Open Folder", "On File"],
      rows: [
        ["`ArrowRight`", "**Expand folder**", "**Focus 1st child** (if any)", "No-op"],
        ["`ArrowLeft`", "Focus **`parentId`**", "**Collapse folder**", "Focus **`parentId`**"],
        ["`ArrowDown` / `ArrowUp`", "Next / prev `visibleIds`", "Next / prev `visibleIds`", "Next / prev `visibleIds`"],
        ["`Home` / `End`", "1st / last visible item", "1st / last visible item", "1st / last visible item"],
        ["`Enter` / `Space`", "Toggle expand", "Toggle expand", "Open file"],
        ["`F2`", "Start inline rename", "Start inline rename", "Start inline rename"]
      ],
      note: "These exact bindings match **VS Code, macOS Finder, and W3C WAI-ARIA APG**!"
    }
  ],
  more: {
    2: {
      how: "Verify natural sorting (`file2` before `file10`!) and normalized `flattenVisible` in Node JS:",
      lang: "js",
      code: "const nodes = {\n  src: { id: 'src', name: 'src', type: 'folder', childrenIds: ['f10', 'f2', 'sub'] },\n  f10: { id: 'f10', name: 'file10.ts', type: 'file', childrenIds: [] },\n  f2: { id: 'f2', name: 'file2.ts', type: 'file', childrenIds: [] },\n  sub: { id: 'sub', name: 'utils', type: 'folder', childrenIds: ['h'] },\n  h: { id: 'h', name: 'helper.ts', type: 'file', childrenIds: [] },\n};\nconst cmp = (a, b) => (a.type === b.type ? a.name.localeCompare(b.name, undefined, { numeric: true }) : a.type === 'folder' ? -1 : 1);\nfunction flatten(ids, expanded, out = []) {\n  const sorted = ids.map(id => nodes[id]).sort(cmp);\n  for (const n of sorted) {\n    out.push(n.name);\n    if (n.type === 'folder' && expanded.has(n.id)) flatten(n.childrenIds, expanded, out);\n  }\n  return out;\n}\nconsole.log('src expanded:', flatten(['src'], new Set(['src'])));",
      out: "src expanded: [ 'src', 'utils', 'file2.ts', 'file10.ts' ]",
      see: "Folders sorted first (`utils`), natural sort puts **`file2.ts` before `file10.ts`**, collapsed `utils` hides `helper.ts`!"
    }
  },
  staff: [
    "**Preventing cycles on drag-and-drop move:** before moving folder `A` into folder `B`, walk `B.parentId → ... → root`; if you encounter `A`, **reject the move** (otherwise `A` vanishes from the entire tree forever!).",
    "**Don't forget `Escape` vs `onBlur` on inline rename:** pressing `Escape` closes the `<input>` which immediately fires `onBlur`. Track `skipBlurCommitRef.current = true` inside `onKeyDown('Escape')` so cancelling **never** accidentally commits the edited text!",
    "**Keep focus predictable after Delete:** when deleting the focused file, move `focusedId` to the next visible sibling, else previous visible item, else parent — **never** strand focus on `<body>`!",
    "**Virtualise `visibleIds` for large repos:** because `visibleIds` is already a flat array, swapping in `@tanstack/react-virtual` takes minutes and handles 50,000 files effortlessly!"
  ],
  deeper: {
    titles: [
      "Preventing circular folder moves (`isDescendant` check)",
      "Handling the `Escape` + `onBlur` race in inline rename",
      "Natural alphanumeric sorting with `localeCompare({ numeric: true })`",
      "Scaling a flat `visibleIds` tree with virtualisation"
    ],
    next: ["virtualisation", "tabs-compound-components", "accessibility-basics"]
  },
  practice: {
    title: "File Explorer QA checklist",
    after: 1,
    points: [
      ["Rename edge cases", "Empty string, `/` char, duplicate sibling name, **`Escape` reverts** (doesn't commit on blur!)."],
      ["Arrow rules", "`ArrowRight` opens then enters; `ArrowLeft` closes then climbs to parent."],
      ["Delete folder", "Removes ALL nested descendants from `nodesById` + moves focus cleanly!"]
    ]
  },
  senior: {
    layers: {
      title: "Normalized File Explorer architecture",
      head: ["Concern", "Choice"],
      rows: [
        ["State shape", "Flat **`nodesById`** + `rootIds` + separate **`expandedIds` `Set`**"],
        ["Navigation", "Derived flat **`visibleIds`** DFS array (folders first, `numeric: true` sort)"],
        ["Keyboard", "WAI-ARIA `role='tree'` + roving `tabIndex` + exact `ArrowRight`/`Left`/`F2`"],
        ["Inline rename", "Validate empty / `/` / dup sibling; **`skipBlurRef`** guards `Escape` vs `onBlur`"],
        ["Delete / Move", "DFS cascade delete (zero orphans!) + ancestor cycle check on move"]
      ],
      note: "Flattening `visibleIds` unlocks both **trivial Arrow-key math** and **instant virtualisation**!"
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Renaming to the *same* name", "When checking duplicate sibling names, **exclude the node being renamed (`sibId !== node.id`)** — otherwise pressing `Enter` without changes falsely shows *'Already exists!'*."]
        ]
      ]
    ],
    measure: [
      "**Verify:** rename `file2` → `file2` succeeds silently; rename to duplicate sibling fails with inline error; `Escape` reverts cleanly; folder delete leaves 0 orphans."
    ],
    code: {
      lang: "js",
      src: "const names = ['file10.ts', 'file2.ts', 'file1.ts'];\nconsole.log('Natural sort:', names.sort((a, b) => a.localeCompare(b, undefined, { numeric: true })));",
      see: "`Natural sort: [ 'file1.ts', 'file2.ts', 'file10.ts' ]` — human-friendly ordering with zero custom regex!"
    },
    add: "Senior engineers choose **normalized `nodesById` over nested JSON**, derive **naturally-sorted `visibleIds`**, implement **exact WAI-ARIA `ArrowRight`/`ArrowLeft` rules**, guard **`Escape` vs `onBlur` + self-duplicate** on rename, **DFS-delete orphans**, and mention **cycle checks on move**."
  },
  sources: [
    ["W3C WAI-ARIA APG: Tree View Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/treeview/"],
    ["React Docs: Choosing the State Structure (Flat/Normalized)", "https://react.dev/learn/choosing-the-state-structure#avoid-deeply-nested-state"],
    ["MDN: `String.prototype.localeCompare()` (`numeric: true`)", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare"]
  ],
  code: `// Normalized tree helpers: O(1) rename/lookup, zero orphan delete, cycle-safe move!

export function renameNode(state, id, rawName) {
  const node = state.nodesById[id];
  if (!node) return { state, error: 'Node not found' };

  const name = rawName.trim();
  if (!name) return { state, error: 'Name cannot be empty' };
  if (/[\\\\/]/.test(name)) return { state, error: 'Name cannot contain slashes' };

  const siblingIds = node.parentId
    ? state.nodesById[node.parentId].childrenIds
    : state.rootIds;

  // Exclude self (id) so saving unchanged name succeeds silently!
  const duplicate = siblingIds.some(
    (sibId) => sibId !== id && state.nodesById[sibId].name === name
  );
  if (duplicate) return { state, error: \`"\${name}" already exists\` };

  return {
    error: null,
    state: {
      ...state,
      nodesById: { ...state.nodesById, [id]: { ...node, name } },
    },
  };
}

export function deleteNodeSubtree(state, id) {
  const target = state.nodesById[id];
  if (!target) return state;

  // DFS-collect target + ALL descendants so no orphans leak in nodesById!
  const toDelete = new Set();
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop();
    toDelete.add(cur);
    for (const childId of state.nodesById[cur]?.childrenIds ?? []) {
      stack.push(childId);
    }
  }

  const nodesById = { ...state.nodesById };
  for (const deadId of toDelete) delete nodesById[deadId];

  let rootIds = state.rootIds;
  if (target.parentId && nodesById[target.parentId]) {
    const parent = nodesById[target.parentId];
    nodesById[target.parentId] = {
      ...parent,
      childrenIds: parent.childrenIds.filter((c) => c !== id),
    };
  } else {
    rootIds = rootIds.filter((r) => r !== id);
  }

  return { ...state, nodesById, rootIds };
}

export function isDescendant(nodesById, ancestorId, candidateId) {
  let cur = candidateId;
  while (cur) {
    if (cur === ancestorId) return true;
    cur = nodesById[cur]?.parentId ?? null;
  }
  return false; // safe to move ancestorId inside candidateId!
}`,
  walk: [
    "`renameNode` validates trimmed non-empty name, forbids slashes, and checks **duplicate siblings while excluding `id` itself** — pure **`O(1)` immutable update**!",
    "`deleteNodeSubtree` uses an iterative DFS stack to delete every nested descendant from `nodesById` (zero orphaned records!) and removes `id` from `parent.childrenIds` (or `rootIds`).",
    "`isDescendant` walks `parentId` upward so moving a folder into itself or its own subfolder is blocked immediately!"
  ],
  blocks: {
    main: ["javascript", "Normalized File Explorer state reducers"],
    intro: "And remember the tiny 4-line guard preventing `Escape` from accidentally committing rename on `onBlur`:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Guarding the Escape vs onBlur inline-rename race",
        src: "const cancelRef = useRef(false);\n// inside <input>:\nonKeyDown={(e) => {\n  if (e.key === 'Escape') { cancelRef.current = true; onCancel(); }\n  if (e.key === 'Enter') { onCommit(draft); }\n}}\nonBlur={() => {\n  if (cancelRef.current) { cancelRef.current = false; return; }\n  onCommit(draft);\n}}",
        notes: [
          "Without `cancelRef`, unmounting/blurring after pressing `Escape` fires `onBlur` and **accidentally saves** the discarded rename!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "key", label: "Key on selected node (0=ArrowRight closed, 1=ArrowRight open, 2=ArrowLeft open, 3=ArrowLeft file)", min: 0, max: 3, value: 0 }
    ],
    run: v => {
      const actions = [
        "<code>ArrowRight</code> on <b>closed folder</b> → <b>expands folder</b> (focus stays on folder!)",
        "<code>ArrowRight</code> on <b>open folder</b> → <b>moves focus to first child</b>!",
        "<code>ArrowLeft</code> on <b>open folder</b> → <b>collapses folder</b> (focus stays on folder!)",
        "<code>ArrowLeft</code> on <b>file (or closed folder)</b> → <b>moves focus up to <code>parentId</code>!</b>"
      ];
      return actions[v.key];
    }
  },
  exercises: [
    [
      "Why normalize instead of nested JSON?",
      "Rename a file nested 6 folders deep. Compare work required in nested JSON vs normalized `nodesById`.",
      "Cloning ancestors.",
      "Nested JSON must clone all **6 ancestor folders + arrays** recursively. Normalized `nodesById` updates **1 single entry in `O(1)`**!"
    ],
    [
      "Spot the self-duplicate rename bug",
      "A dev validates rename with `siblingIds.some(sid => nodes[sid].name === name)`. User hits `F2` then `Enter` without changing anything — gets *'Already exists!'*. Fix?",
      "Check `sibId`.",
      "Add **`sibId !== id`** so matching yourself is allowed!"
    ],
    [
      "Prevent a folder from disappearing on move",
      "User drags folder `src/` into `src/components/`. What breaks without `isDescendant`?",
      "Cycle in `parentId`.",
      "Creates a disconnected cycle — `src/` and all its files **vanish from `rootIds` forever!** Walk `parentId` upward and reject if target is inside source."
    ]
  ],
  myths: [
    ["Deeply nested JSON `{ name, children: [...] }` is best for interactive tree editors.", "Painful for updates/renames/moves — use a **normalized `nodesById` map**!"],
    ["Pressing `ArrowRight` on a closed folder should immediately expand AND jump focus to the child.", "WAI-ARIA Tree View expands first; a **2nd** `ArrowRight` moves focus into the first child!"],
    ["Deleting a folder ID from `parent.childrenIds` is enough in a normalized map.", "Leaves all nested descendants **leaked/orphaned** inside `nodesById` — always DFS-delete the subtree!"],
    ["Standard `.sort()` puts `file2.ts` before `file10.ts`.", "Lexicographic sort puts `'file10'` before `'file2'` — use **`localeCompare(..., { numeric: true })`**!"],
    ["Listening to `onBlur` + `onKeyDown('Escape')` on inline rename needs no guard.", "Cancelling with `Escape` often triggers `onBlur`, accidentally committing the cancelled name!"]
  ],
  mistakes: [
    "Storing `expanded` inside nested node objects and recursively cloning 8 layers on click.",
    "Forgetting `sibId !== id` when checking duplicate sibling names on rename.",
    "Forgetting `cancelRef` to stop `Escape` from committing via `onBlur`.",
    "Leaving orphaned descendants in `nodesById` when deleting a folder."
  ],
  say: "I model a file explorer with normalized flat state — nodesById holding parentId and childrenIds, rootIds, and a separate expandedIds Set — so lookup, expand/collapse and rename are O(1) without deeply nested cloning. I derive a flat visibleIds list via DFS over expanded folders, sorting folders first with numeric localeCompare so file2 precedes file10 — which makes ArrowUp/ArrowDown trivial and virtualisation plug-in ready. For WAI-ARIA role='tree' keyboard support, I use roving tabIndex, ArrowRight expands a closed folder or enters its first child, ArrowLeft collapses an open folder or jumps to parent, and F2 triggers inline rename. Inline rename trims, rejects empty, slashes and duplicate siblings (excluding self), and guards the Escape-vs-onBlur race with a ref. Deleting a folder DFS-removes all descendants to avoid orphans, and moving checks isDescendant to block cycles.",
  follow: [
    "After deleting a focused node I move focus to the next visible sibling (or previous, or parent) so keyboard users never get dropped back onto document body.",
    ["What does `ArrowLeft` do on a **file** vs an **open folder**?", "On an open folder it collapses the folder; on a file (or closed folder) it moves focus up to `parentId`."],
    ["Why keep `expandedIds` separate from `nodesById`?", "Toggling folders is pure UI state — keeping it in a separate `Set` avoids rewriting node objects and makes persisting open folders easy."],
    ["How do you avoid circular folder moves?", "Walk `parentId` upward from the destination folder; if you encounter the dragged folder ID, reject the move."],
    ["How do you handle `file2.ts` vs `file10.ts` sorting?", "Use `a.name.localeCompare(b.name, undefined, { numeric: true })`."]
  ],
  check: [
    ["Why is normalized `nodesById` better than deeply nested objects for a file explorer?", "**`O(1)`** lookup, rename, and toggle updates without recursive ancestor cloning."],
    ["What does `ArrowRight` do on a **closed** folder vs an **open** folder?", "Closed: **expand** folder. Open: move focus to its **first child**."]
  ],
  quiz: [
    ["What race happens on inline rename when pressing `Escape`?", "`Escape` triggers **`onBlur`**, which can accidentally commit the discarded name — guard with a `cancelRef`!"],
    ["Why DFS-collect descendants when deleting a folder from `nodesById`?", "Prevents leaking orphaned descendant entries inside the normalized map."],
    ["Which `localeCompare` option sorts `file2` before `file10`?", "`{ numeric: true }`."],
    ["What check prevents a folder from disappearing when dragged into its own subfolder?", "**`isDescendant`** ancestor cycle check before moving."]
  ],
  keys: [
    "Normalize state (**`nodesById` + `parentId` + `childrenIds` + `expandedIds` `Set`**).",
    "Derive **`visibleIds`** DFS array (**folders first + `{ numeric: true }`**) -> easy Arrows & virtualisation!",
    "ARIA Tree: **`ArrowRight`** expand/enter; **`ArrowLeft`** collapse/parent; **`F2`** rename.",
    "Guard **`Escape` vs `onBlur`**, **`sibId !== id`**, **DFS orphan delete**, and **cycle check**."
  ],
  moreKeys: [
    "Always move focus to nearest surviving sibling/parent after deleting the focused node.",
    "Swap in `@tanstack/react-virtual` over `visibleIds` for 50,000-file repos."
  ],
  rule: "Keep the tree flat, walk only what's visible, guard rename blur, and never leave orphans or cycles.",
  portal: {
    good: [
      "Normalized `nodesById` + `expandedIds` `Set` + derived DFS `visibleIds` (folders first, `numeric: true`).",
      "ARIA `role='tree'` Arrows, `F2` rename (`cancelRef` guards `Escape` vs `onBlur`), DFS delete, cycle check."
    ],
    code: {
      lang: "javascript",
      tags: ["react", "data-structures", "accessibility"],
      src: "a.name.localeCompare(b.name, undefined, { numeric: true }); // file2 < file10!"
    }
  }
});
