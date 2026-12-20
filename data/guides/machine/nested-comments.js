registerGuide("nested-comments", {
  id: "nested-comments",
  track: "machine",
  order: 28,
  level: "Hard",
  title: "Multi-level Nested Comments (reply, edit, delete, collapse)",
  concepts: ["react", "recursion", "normalized state", "trees", "accessibility", "machine coding"],
  build: {
    time: "60 min",
    needs: [
      "Reply, edit, delete and collapse",
      "Flat storage for a deep tree",
      "Deleted parents keep their replies",
      "Focus and drafts are not lost"
    ]
  },
  goal: "You will be able to build a threaded comment section where people can reply at any depth, edit and delete their comments, collapse threads, and see changes instantly, by storing comments in a normalized map (id → comment with parentId) and rendering the tree recursively with sensible depth limits.",
  expects: "Interviewers want to see good data modelling (flat, normalized state instead of deeply nested objects), recursive rendering, immutable updates that are easy (add reply, edit, soft delete), collapse state, optimistic updates, depth handling on small screens, and accessible structure.",
  ask: [
    "Build a comment thread with unlimited nested replies.",
    "How do you store comments so replying deep in the tree is easy?",
    "What happens when a comment with replies is deleted?",
    "How do you keep deep threads readable on a phone?"
  ],
  words: [
    ["Thread", "A comment and all replies under it, at any depth."],
    ["Nested data", "Comments containing arrays of child comments; natural to read but painful to update deep down."],
    ["Normalized state", "A flat map from id to comment, each storing its parentId (and optionally childIds), like a database table."],
    ["parentId", "The id of the comment being replied to, or null for top-level comments."],
    ["Children index", "A map from parentId to an ordered list of child ids, built from the flat map."],
    ["Recursive component", "A Comment component that renders its replies using Comment again."],
    ["Soft delete", "Replacing a deleted comment's text with '[deleted]' but keeping it so its replies stay in context."],
    ["Optimistic update", "Showing a new reply immediately, then confirming or rolling back after the server responds."],
    ["Collapse", "Hiding a comment's replies, remembered per comment id."],
    ["Depth limit", "After a certain depth (for example 5), stop indenting or show 'Continue thread' to keep text readable."],
    ["aria-expanded", "On the collapse button, tells screen readers whether replies are shown."],
    ["Lazy loading replies", "Loading deep or large threads on demand ('Load 12 more replies')."]
  ],
  like: [
    "A family tree on index cards",
    "Instead of gluing cards inside each other (nested), you keep every person on their own card with a note 'child of: Card 12' (parentId), all in one box. Adding a child or fixing a name means finding one card, not unpacking a stack. To draw the tree, you lay out cards by following the 'child of' notes.",
    [
      ["Normalized map", "One box of cards, each with an id."],
      ["parentId", "The 'child of' note."],
      ["Recursive rendering", "Drawing each person and then their children the same way."],
      ["Soft delete", "Keeping the card but greying out the name so the family line still makes sense."]
    ]
  ],
  flow: [
    "Store comments flat: byId map with parentId",
    "Derive a children index (parentId → ids) for rendering",
    "Recursive Comment renders text, actions and child Comments",
    "Reply/edit/delete update one entry immutably (soft delete if it has replies)",
    "Collapse per id, depth limits, optimistic updates, accessible structure"
  ],
  who: ["flat byId map", "parentId", "recursive render", "soft delete", "collapse and depth"],
  read: "Store comments as a flat map of id → { parentId, text, author }, derive which ids belong under each parent, and render recursively. Replying, editing and deleting then touch a single entry; deletions with replies become '[deleted]' placeholders. Keep collapsed ids in a Set, limit visual depth, update optimistically, and use lists and labelled buttons for accessibility.",
  explain: [
    "The tempting data shape mirrors the UI: each comment has a `replies` array of comments, nested arbitrarily deep. Reading it is easy, but updating it is painful: to edit a reply five levels down you must find it recursively and copy every ancestor to keep updates immutable. A normalized shape is much simpler: a flat object `byId` where each comment stores `id`, `parentId` (null for top-level), `author`, `text` and `createdAt`. This is how a database stores it, and how most APIs return it.",
    "To render, derive a children index once per change: `childrenOf = { null: ['c1', 'c4'], c1: ['c2', 'c3'], ... }`, sorted by time. A recursive `Comment` component takes an id, renders that comment, and maps over `childrenOf[id]` to render more `Comment`s. Adding a reply is just inserting `{ id, parentId, text }` into byId. Editing replaces one entry's text. Deleting a comment with no replies removes it; deleting one that has replies should be a soft delete that keeps the node with '[deleted]', otherwise the replies lose their context.",
    "Polish matters in interviews. Keep a Set of collapsed ids; the collapse button shows the reply count and has aria-expanded. Indentation helps up to a point, but on phones deep nesting squeezes text, so cap the visual depth (for example 4 levels) and offer 'Continue this thread' links beyond. Add replies optimistically with a temporary id and replace it with the server's id when saved, rolling back on error. Use nested lists (`ul` inside `li`) or articles with headings so screen readers understand the structure, and give action buttons names like 'Reply to Ana'."
  ],
  steps: [
    [
      "Normalize",
      "`const [byId, setById] = useState(() => Object.fromEntries(apiComments.map(c => [c.id, c])));` each with `parentId`.",
      "Flat data, easy updates."
    ],
    [
      "Children index",
      "`const childrenOf = useMemo(() => { const m = {}; for (const c of Object.values(byId)) (m[c.parentId ?? 'root'] ??= []).push(c.id); /* sort by createdAt */ return m; }, [byId]);`",
      "Derived, so it always matches byId."
    ],
    [
      "Recursive rendering",
      "`function Comment({ id, depth }) { const c = byId[id]; return <li>…{childrenOf[id]?.length > 0 && !collapsed.has(id) && <ul>{childrenOf[id].map(k => <Comment key={k} id={k} depth={depth + 1} />)}</ul>}</li>; }`",
      "One component handles every level."
    ],
    [
      "Reply, edit, delete",
      "Reply: add `{ id: tempId, parentId: id, text }`. Edit: `setById(m => ({ ...m, [id]: { ...m[id], text } }))`. Delete: if it has children, set `deleted: true` and clear text; otherwise remove the key.",
      "Each operation touches one entry."
    ],
    [
      "Collapse and depth",
      "`collapsed` Set toggled by a button showing 'Hide 5 replies' with aria-expanded. Beyond depth 4, stop indenting and show 'Continue thread' linking to a focused view of that comment.",
      "Readable threads on small screens."
    ],
    [
      "Optimistic saves and loading",
      "Insert replies with temporary ids, send to the server, then replace with the real id (re-pointing any children) or roll back with an error. Load large reply sets on demand.",
      "Instant feedback without losing correctness."
    ]
  ],
  detail: {
    stepper: {
      at: 1,
      title: "Normalized byId + children index",
      boxes: {
        byId: ["byId map (O(1) edit)", 0, 1],
        idx: ["childrenByParent", 1, 1],
        r1: ["Root (id: 1)", 2, 0],
        r2: ["Deleted tombstone", 2, 1],
        r3: ["Reply (id: 3)", 3, 1]
      },
      arrows: [["byId", "idx"], ["idx", "r1"], ["r1", "r2"], ["r2", "r3"]],
      frames: [
        {
          caption: "Store every comment once in a flat `byId` object keyed by ID, with only a `parentId` pointer (`null` for root comments).",
          on: ["byId"],
          hide: ["idx", "r1", "r2", "r3"]
        },
        {
          caption: "Derive `childrenByParent` in one `O(n)` pass so rendering a node looks up its direct children in `O(1)` instead of scanning the whole array.",
          on: ["byId", "idx"],
          hide: ["r1", "r2", "r3"]
        },
        {
          caption: "Editing comment #3 replaces a single entry `{ ...byId, 3: { ...byId[3], text } }` — no deep recursive cloning.",
          on: ["byId", "r3"],
          hide: ["r1", "r2"]
        },
        {
          caption: "Deleting comment #2 when it still has replies flips `deleted: true` and clears `author`/`text` (a tombstone), keeping reply #3 reachable.",
          on: ["r1", "r2", "r3"]
        },
        {
          caption: "If a leaf comment has no children, it can be removed cleanly from `byId`. Visually cap indentation past depth 4–5 and offer a 'Continue thread' link.",
          on: ["byId", "idx", "r1", "r2", "r3"]
        }
      ]
    },
    gives: "A threaded discussion that is easy to update at any depth, keeps context when comments are deleted, stays readable on phones and feels instant.",
    not: "Unlimited nesting is not always good UX; many products cap depth or flatten replies after a level."
  },
  tables: [
    {
      at: 1,
      title: "Nested versus normalized storage",
      head: ["Task", "Nested replies arrays", "Normalized byId + parentId"],
      rows: [
        ["Render the tree", "Direct", "Build children index, then recurse"],
        ["Edit a deep reply", "Recursive search + copy all ancestors", "Replace one entry"],
        ["Add a reply", "Find parent recursively", "Insert one entry"],
        ["Match API/database", "Often not", "Usually yes"]
      ],
      note: "Normalize for updates; derive the tree for rendering."
    },
    {
      at: 4,
      title: "Deleting comments",
      head: ["Comment has replies?", "Action", "Shown as"],
      rows: [
        ["No", "Remove the entry", "Gone"],
        ["Yes", "Soft delete (keep node, clear text)", "'[deleted]' with replies intact"]
      ],
      note: "Soft-deleted nodes with no remaining replies can be cleaned up later."
    }
  ],
  more: {
    2: {
      how: "Build the children index and render the tree as text with recursion:",
      lang: "js",
      code: "const byId = {\n  c1: { id: 'c1', parentId: null, text: 'Great laptop' },\n  c2: { id: 'c2', parentId: 'c1', text: 'Agreed' },\n  c3: { id: 'c3', parentId: 'c2', text: 'Battery?' },\n  c4: { id: 'c4', parentId: null, text: 'Too heavy' },\n};\nconst childrenOf = {};\nfor (const c of Object.values(byId)) (childrenOf[c.parentId ?? 'root'] ??= []).push(c.id);\nfunction render(id, depth = 0) {\n  const lines = ['  '.repeat(depth) + byId[id].text];\n  for (const k of childrenOf[id] ?? []) lines.push(...render(k, depth + 1));\n  return lines;\n}\nconsole.log(childrenOf.root.flatMap((id) => render(id)).join('\\n'));",
      out: "Great laptop\n  Agreed\n    Battery?\nToo heavy",
      see: "The flat map becomes a tree only at render time."
    }
  },
  staff: [
    "Once you're comfortable with the component, align the client model with the API: return comments flat with parentId and paginate top-level threads and long reply lists.",
    "Add permissions and moderation: who can edit or delete, time limits on edits, and audit history.",
    "Virtualise very long threads or render top-level comments lazily to keep the DOM small.",
    "Consider real-time updates (websockets) carefully: merge incoming comments into byId and preserve scroll and focus."
  ],
  deeper: {
    titles: [
      "Flat, paginated comment APIs",
      "Permissions and moderation",
      "Virtualising long threads",
      "Merging real-time updates"
    ],
    next: ["nested-checkbox-tree", "optimistic-add-to-cart-server-actions", "todo-list"]
  },
  practice: {
    title: "Operations checklist",
    after: 3,
    points: [
      ["Reply at depth 5", "One insert into byId."],
      ["Delete with replies", "'[deleted]' placeholder, replies kept."],
      ["Collapse", "Button with count and aria-expanded."]
    ]
  },
  senior: {
    layers: {
      title: "Nested comments problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Editing deep replies is complex and buggy", "Deeply nested state", "Normalize by id with parentId"],
        ["Replies vanish when parent deleted", "Hard delete with children", "Soft delete"],
        ["Text squeezed on phones", "Unlimited indentation", "Cap visual depth, 'Continue thread'"],
        ["New reply appears late", "Waiting for the server", "Optimistic insert with temp id"],
        ["Screen reader cannot follow structure", "Divs only", "Nested lists or articles with headings, labelled buttons"]
      ],
      note: "Normalize, derive, recurse."
    },
    groups: [
      [
        "Temporary ids",
        [
          ["On reply", "Insert with tmp-… id, mark pending."],
          ["On success", "Replace with real id and update children's parentId."]
        ]
      ]
    ],
    measure: [
      "Render time for large threads; reply latency perceived by users."
    ],
    code: {
      lang: "js",
      src: "const byId = { c1: { text: 'Hi' }, c2: { text: 'Hello' } };\nconst next = { ...byId, c2: { ...byId.c2, text: 'Hello there' } };\nconsole.log(byId.c2.text, '->', next.c2.text, '| c1 unchanged:', next.c1 === byId.c1);",
      see: "`Hello -> Hello there | c1 unchanged: true`. Editing touches one entry; others keep their references."
    },
    add: "A strong answer normalizes comments by id with parentId, derives a children index, renders recursively, updates single entries for reply and edit, soft-deletes comments with replies, manages collapse and depth, and adds optimistic updates and accessible structure."
  },
  scenario: {
    title: "deleting one comment wipes out 14 replies beneath it",
    text: [
      "Your forum stores comments as deeply nested objects (`comment.replies`). Editing a reply five levels down requires copying five ancestor objects recursively. Worse, when a moderator deletes a spam comment that has 14 healthy replies, the whole subtree vanishes from the thread."
    ],
    code: {
      lang: "js",
      src: "// Hard to update immutably, easy to lose children on delete:\nconst tree = [{\n  id: 1, text: 'Root',\n  replies: [{ id: 2, text: 'Child', replies: [{ id: 3, text: 'Grandchild', replies: [] }] }]\n}];"
    },
    asks: [
      "How do you flatten the tree so editing any comment is `O(1)`?",
      "How should deleting a comment with replies behave vs deleting a leaf comment?",
      "How do you keep a thread 12 levels deep readable on a 375 px phone?"
    ]
  },
  prereqs: ["kanban-board", "data-table", "virtualized-list-dynamic-heights"],
  edge: [
    {
      q: "What if malformed backend data creates a cycle (`A.parentId = B`, `B.parentId = A`)?",
      a: "A naive recursive renderer overflows the call stack and crashes the tab. Pass a `visited` `Set` (and a hard `maxDepth`) while walking children so corrupted data stops safely."
    },
    {
      q: "Why does `useMemo(() => groupByParent(byId))` beat filtering `allComments.filter(c => c.parentId === id)` inside every `<Comment>`?",
      a: "Filtering inside each component turns rendering `n` comments into `O(n^2)` work. Grouping once turns it into `O(n)`."
    },
    {
      q: "How do you avoid losing typed text when a user clicks Reply on two comments?",
      a: "Store draft text per `parentId` (for example `drafts[parentId]`) or keep one active reply box at a time and confirm before discarding non-empty text."
    },
    {
      q: "How do you prevent nested margins from squeezing text into 2-word columns on mobile?",
      a: "Stop increasing left padding past depth `4` (or `5`), reduce per-level indent on small viewports (12 px instead of 24 px), and add a 'Continue thread ->' view that promotes deep replies to root."
    },
    {
      q: "When should a collapsed thread mention how many replies are hidden?",
      a: "Always compute or store the descendant count and label the toggle button clearly (`aria-expanded=\"false\"`, 'Expand 7 replies') so users never miss active discussion."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["Redux Docs: Normalizing State Shape", "https://redux.js.org/usage/structuring-reducers/normalizing-state-shape"],
    ["React Docs: Choosing the State Structure (avoid deeply nested state)", "https://react.dev/learn/choosing-the-state-structure#avoid-deeply-nested-state"],
    ["MDN: aria-expanded", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded"]
  ],
  code: `import { useMemo, useState } from 'react';

export function Comments({ initial, currentUser, api }) {
  const [byId, setById] = useState(() => Object.fromEntries(initial.map((c) => [c.id, c])));
  const [collapsed, setCollapsed] = useState(() => new Set());

  const childrenOf = useMemo(() => {
    const m = {};
    Object.values(byId)
      .sort((a, b) => a.createdAt - b.createdAt)
      .forEach((c) => { (m[c.parentId ?? 'root'] ??= []).push(c.id); });
    return m;
  }, [byId]);

  async function reply(parentId, text) {
    const tempId = 'tmp-' + crypto.randomUUID();
    const draft = { id: tempId, parentId, text, author: currentUser, createdAt: Date.now(), pending: true };
    setById((m) => ({ ...m, [tempId]: draft }));                      // optimistic
    try {
      const saved = await api.create({ parentId, text });
      setById((m) => { const { [tempId]: _, ...rest } = m; return { ...rest, [saved.id]: saved }; });
    } catch {
      setById((m) => { const { [tempId]: _, ...rest } = m; return rest; }); // rollback
    }
  }

  const edit = (id, text) => setById((m) => ({ ...m, [id]: { ...m[id], text } }));
  const remove = (id) => setById((m) => {
    if (childrenOf[id]?.length) return { ...m, [id]: { ...m[id], text: '', deleted: true } }; // soft delete
    const { [id]: _, ...rest } = m;
    return rest;
  });
  const toggle = (id) => setCollapsed((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  function Comment({ id, depth }) {
    const c = byId[id];
    const kids = childrenOf[id] ?? [];
    const isCollapsed = collapsed.has(id);
    return (
      <li>
        <article aria-label={\`Comment by \${c.author}\`}>
          <p><strong>{c.author}</strong> {c.pending && <em>(sending…)</em>}</p>
          <p>{c.deleted ? '[deleted]' : c.text}</p>
          {!c.deleted && <ReplyBox onSubmit={(t) => reply(id, t)} label={\`Reply to \${c.author}\`} />}
          {c.author === currentUser && !c.deleted && (
            <>
              <button type="button" onClick={() => edit(id, prompt('Edit comment', c.text) ?? c.text)}>Edit</button>
              <button type="button" onClick={() => remove(id)}>Delete</button>
            </>
          )}
          {kids.length > 0 && (
            <button type="button" aria-expanded={!isCollapsed} onClick={() => toggle(id)}>
              {isCollapsed ? \`Show \${kids.length} replies\` : 'Hide replies'}
            </button>
          )}
        </article>
        {kids.length > 0 && !isCollapsed && (
          <ul className={depth < 4 ? 'indent' : 'flat'}>      {/* cap visual depth */}
            {kids.map((k) => <Comment key={k} id={k} depth={depth + 1} />)}
          </ul>
        )}
      </li>
    );
  }

  return <ul className="comments">{(childrenOf.root ?? []).map((id) => <Comment key={id} id={id} depth={0} />)}</ul>;
}

function ReplyBox({ onSubmit, label }) {
  const [text, setText] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onSubmit(text.trim()); setText(''); } }}>
      <label>{label}<textarea value={text} onChange={(e) => setText(e.target.value)} /></label>
      <button type="submit">Reply</button>
    </form>
  );
}`,
  walk: [
    "Comments live in a flat byId map; the children index is derived and sorted by creation time.",
    "The recursive Comment renders a comment, its actions and, unless collapsed, a nested list of child comments.",
    "Replies are inserted optimistically with a temporary id, replaced by the server's comment on success or removed on failure.",
    "Edit replaces one entry; delete removes leaf comments but soft-deletes comments that have replies.",
    "Collapse state is a Set of ids; the toggle shows a reply count and aria-expanded.",
    "Beyond depth 4 the list stops indenting to keep text readable; buttons and articles have descriptive names."
  ],
  blocks: {
    main: ["jsx", "Normalized comments with recursive rendering, optimistic replies and soft delete"],
    intro: "From flat map to tree with recursion:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Children index and recursive render",
        src: "const byId = {\n  c1: { id: 'c1', parentId: null, text: 'Great laptop' },\n  c2: { id: 'c2', parentId: 'c1', text: 'Agreed' },\n  c3: { id: 'c3', parentId: 'c2', text: 'Battery?' },\n  c4: { id: 'c4', parentId: null, text: 'Too heavy' },\n};\nconst childrenOf = {};\nfor (const c of Object.values(byId)) (childrenOf[c.parentId ?? 'root'] ??= []).push(c.id);\nfunction render(id, depth = 0) {\n  const lines = ['  '.repeat(depth) + byId[id].text];\n  for (const k of childrenOf[id] ?? []) lines.push(...render(k, depth + 1));\n  return lines;\n}\nconsole.log(childrenOf.root.flatMap((id) => render(id)).join('\\n'));",
        out: "Great laptop\n  Agreed\n    Battery?\nToo heavy",
        notes: [
          "The same recursion powers the React component."
        ]
      },
      {
        lang: "js",
        title: "normalized index, tombstone delete & cycle-safe descendant count (runnable)",
        src: "function groupChildren(byId) {\n  const map = new Map();\n  for (const c of Object.values(byId)) {\n    const key = c.parentId ?? '__root__';\n    if (!map.has(key)) map.set(key, []);\n    map.get(key).push(c.id);\n  }\n  return map;\n}\n\nfunction countDescendants(id, childrenMap, visited = new Set()) {\n  if (visited.has(id)) return 0;\n  visited.add(id);\n  let total = 0;\n  for (const cid of childrenMap.get(id) || []) {\n    total += 1 + countDescendants(cid, childrenMap, visited);\n  }\n  return total;\n}\n\nfunction deleteComment(byId, childrenMap, id) {\n  if (!byId[id]) return byId;\n  const hasKids = (childrenMap.get(id) || []).length > 0;\n  if (hasKids) {\n    return { ...byId, [id]: { ...byId[id], author: '[deleted]', text: '[deleted]', deleted: true } };\n  }\n  const copy = { ...byId };\n  delete copy[id];\n  return copy;\n}\n\nconst byId = {\n  1: { id: 1, parentId: null, author: 'Ana', text: 'Great post' },\n  2: { id: 2, parentId: 1, author: 'Ben', text: 'Removed reply' },\n  3: { id: 3, parentId: 2, author: 'Cat', text: 'Still visible!' },\n  4: { id: 4, parentId: 1, author: 'Dan', text: 'Leaf comment' },\n};\nconst kids = groupChildren(byId);\nconst after = deleteComment(byId, kids, 2);\nconst afterLeaf = deleteComment(after, kids, 4);\nconsole.log('descendants of 1:', countDescendants(1, kids));\nconsole.log('2 tombstoned:', afterLeaf[2].deleted, '3 kept:', !!afterLeaf[3], '4 removed:', !afterLeaf[4]);",
        out: "descendants of 1: 3\n2 tombstoned: true 3 kept: true 4 removed: true",
        notes: [
          "The tombstone keeps reply #3 connected to root #1 while scrubbing the deleted author and text.",
          "Passing `visited` makes `countDescendants` safe even against corrupted cyclic data."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "hasReplies", label: "Deleted comment has replies (0/1)", min: 0, max: 1, value: 1 },
      { id: "depth", label: "Reply depth", min: 0, max: 8, value: 6 }
    ],
    run: v => {
      const del = v.hasReplies ? "Delete → <b>soft delete</b>: '[deleted]' kept so replies have context." : 'Delete → entry removed.';
      const depth = v.depth > 4 ? `Depth ${v.depth}: indentation capped at 4; offer 'Continue thread'.` : `Depth ${v.depth}: indented normally.`;
      return `${del}<br>${depth}`;
    }
  },
  exercises: [
    [
      "Data shape",
      "Why is `{ id, text, replies: [...] }` nested state hard to update?",
      "Think about editing a reply 5 levels deep immutably.",
      "You must search recursively and copy every ancestor. With a flat byId map and parentId, you replace one entry."
    ],
    [
      "Deleting a parent",
      "A comment with 10 replies is deleted. What should users see?",
      "Context.",
      "A '[deleted]' placeholder that keeps the replies attached; hard delete only leaf comments."
    ],
    [
      "Optimistic replies",
      "How do you show a reply instantly but use the server's id later?",
      "Temporary ids.",
      "Insert with a temporary id marked pending; on success replace it with the saved comment (updating any children's parentId); on failure remove it and show an error."
    ]
  ],
  myths: [
    ["State should mirror the nested UI.", "Normalized flat state is easier to update; derive the tree for rendering."],
    ["Deleting a parent should delete its replies.", "Soft delete keeps the conversation readable."],
    ["Unlimited indentation is fine.", "Cap visual depth for readability on small screens."],
    ["Recursion is slow in React.", "It is fine; virtualise only for very large threads."],
    ["Optimistic updates are risky.", "With temp ids and rollback, they are safe and feel instant."]
  ],
  mistakes: [
    "Deeply nested state.",
    "Hard-deleting comments with replies.",
    "No collapse or depth handling.",
    "Waiting for the server before showing replies.",
    "Unlabelled reply and collapse buttons."
  ],
  say: "I store comments normalized: a flat byId map where each comment has a parentId, null for top-level, which matches how APIs and databases store them. From that I derive a children index, parentId to sorted child ids, and render with a recursive Comment component that renders the comment, its actions and its children. Replying inserts one entry, optimistically with a temporary id that's replaced by the server's id or rolled back; editing replaces one entry's text; deleting removes leaves but soft-deletes comments with replies so the thread keeps context. Collapsed ids live in a Set, with a toggle showing the reply count and aria-expanded. On small screens I cap indentation at about four levels and offer 'Continue thread'. Structure uses nested lists and articles with labelled buttons like 'Reply to Ana'.",
  follow: [
    "Close with: normalize, derive, recurse, soft delete.",
    ["How do you paginate replies?", "Load top-level threads by page and fetch replies for a comment on demand ('Load more replies'), merging into byId."],
    ["How do you handle real-time comments?", "Merge incoming comments into byId by id; the derived tree updates automatically."],
    ["Why not store childIds in each comment?", "You can, but deriving children from parentId avoids keeping two references in sync."],
    ["How deep can recursion go?", "React handles deep trees fine; very deep threads are a UX problem before they are a technical one."]
  ],
  check: [
    ["What does normalized state look like here?", "A flat map from id to comment, each with a parentId."],
    ["When should a comment be soft-deleted?", "When it has replies."]
  ],
  quiz: [
    ["How is the tree built for rendering?", "By deriving a children index from parentId and rendering recursively."],
    ["What is a temporary id for?", "Showing an optimistic reply before the server returns the real id."],
    ["How is collapse state stored?", "A Set of collapsed comment ids."],
    ["Why cap visual depth?", "Deep indentation squeezes text on small screens."]
  ],
  keys: [
    "Normalize comments by id with parentId.",
    "Derive children index; render recursively.",
    "Single-entry updates; soft delete with replies.",
    "Collapse Set, depth cap, optimistic replies, accessible structure."
  ],
  moreKeys: [
    "Paginate and lazy-load replies.",
    "Merge real-time updates into byId."
  ],
  rule: "Store flat, render deep.",
  portal: {
    good: [
      "Normalized byId map with parentId; derived childrenOf index; recursive Comment component; single-entry updates for reply/edit.",
      "Soft delete when replies exist; collapse Set with aria-expanded; cap indentation depth; optimistic replies with temp ids and rollback."
    ],
    code: {
      lang: "js",
      tags: ["react", "recursion", "machine coding"],
      src: "const childrenOf = {};\nfor (const c of Object.values(byId)) (childrenOf[c.parentId ?? 'root'] ??= []).push(c.id);"
    }
  }
});
