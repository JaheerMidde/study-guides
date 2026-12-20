registerGuide("kanban-board", {
  id: "kanban-board",
  track: "machine",
  order: 30,
  level: "Hard",
  title: "Custom Drag-and-Drop Kanban Board (pointer + keyboard)",
  concepts: ["react", "drag and drop", "pointer events", "accessibility", "state", "machine coding"],
  build: {
    time: "90 min",
    needs: [
      "Move cards with pointer and keyboard",
      "Clear place marker while dragging",
      "Moves are saved, and undone on error",
      "Screen readers hear each move"
    ]
  },
  goal: "You will be able to build a Kanban board with columns and cards that can be moved by dragging with mouse, touch or pen (pointer events) and by keyboard, with a normalized state model, a clear drop indicator, announcements for screen reader users, optimistic persistence and sensible performance.",
  expects: "This is a top-level machine-coding challenge. Interviewers look for a clean data model (columns hold ordered card ids), a pure move function, pointer-event dragging (not just the HTML5 drag API, which does not work on touch), hit testing for drop positions, keyboard alternatives (pick up with Space, move with arrows, drop with Space, cancel with Escape), live-region announcements, and persistence with rollback.",
  ask: [
    "Build a Kanban board where cards can be dragged between columns and reordered.",
    "How do you model the state, and what does a move look like?",
    "Why not just use the HTML5 drag-and-drop API?",
    "How does a keyboard or screen reader user move a card?"
  ],
  words: [
    ["Kanban board", "Columns (To do, In progress, Done) containing cards that move between them."],
    ["Normalized state", "cards: id → card data; columns: id → { title, cardIds: [...] } in display order."],
    ["Move function", "A pure function move(state, cardId, toColumn, toIndex) returning new state."],
    ["Pointer events", "pointerdown/move/up with setPointerCapture: one API for mouse, touch and pen."],
    ["HTML5 drag and drop", "The draggable attribute and drag events; does not work on most touch devices and is hard to style."],
    ["Drag preview / ghost", "The element following the pointer while dragging."],
    ["Drop indicator", "A line or placeholder showing where the card will land."],
    ["Hit testing", "Working out the column and index under the pointer, using column rectangles and card midpoints."],
    ["Keyboard drag", "Space or Enter picks up a card, arrow keys move it, Space drops, Escape cancels."],
    ["Live region announcements", "'Picked up Fix login bug. Column To do, position 2 of 5.' then 'Moved to In progress, position 1.'"],
    ["Optimistic persistence", "Update the UI immediately, save to the server, roll back on failure."],
    ["Fractional indexing", "Storing order as sortable keys between neighbours so a move updates only one card on the server."]
  ],
  like: [
    "Moving sticky notes on a whiteboard",
    "You pick up a sticky note, carry it across the board, and a gap opens where it will go (drop indicator). A colleague who cannot reach the board can tell you 'move note 3 right one column, up one place' (keyboard moves), and you say out loud where it ended up (announcements). The board's list of notes per column is the real record (state).",
    [
      ["Columns' cardIds", "The order of notes in each column."],
      ["Pointer drag", "Carrying a note with your hand."],
      ["Keyboard moves", "Instructions 'right one column, up one place'."],
      ["Announcements", "Saying out loud where the note went."]
    ]
  ],
  flow: [
    "State: cards by id; columns with ordered cardIds",
    "Pure move(state, cardId, toCol, toIndex)",
    "Pointer drag: capture pointer, follow with a preview, hit-test for target, drop → move",
    "Keyboard drag: Space pick up, arrows move, Space drop, Escape cancel",
    "Announce each step; persist optimistically with rollback"
  ],
  who: ["normalized columns", "pure move", "pointer events", "keyboard moves", "announce and persist"],
  read: "Model columns as ordered lists of card ids and write one pure move function. Drag with pointer events (capture the pointer, show a preview, hit-test columns and card midpoints for the drop index), provide a full keyboard alternative (Space to pick up, arrows to move, Space to drop, Escape to cancel), announce every step in a live region, and save optimistically with rollback.",
  explain: [
    "Start with the model, which makes everything else easy. Store `cards` as a map from id to card data and `columns` as a map from id to `{ title, cardIds }`, plus an ordered list of column ids. A move is then a pure function: remove the card id from its current column's cardIds and insert it into the target column at the target index. Both mouse dragging and keyboard moves call this same function, and it is trivial to unit test.",
    "For dragging, use pointer events rather than the HTML5 drag-and-drop API, which does not work on most touch devices, is awkward to style and has accessibility gaps. On pointerdown on a card (or its handle), call setPointerCapture so you keep receiving events, and after a small movement threshold start dragging: render a floating preview that follows the pointer with transform, and on each pointermove hit-test. Find the column whose rectangle contains the pointer, then the index by comparing the pointer's y with the midpoints of that column's cards. Show a drop indicator at that position. On pointerup, call move; on Escape or pointercancel, abort. Auto-scroll columns when dragging near their edges.",
    "Dragging must not be the only way. Give each card a focusable handle (a button). Space or Enter picks the card up; arrow Up and Down move it within the column, Left and Right move it to neighbouring columns; Space drops; Escape cancels and restores the original position. After each step, announce the result in a polite live region ('Fix login bug, column In progress, position 2 of 4'). Persist moves optimistically: update state immediately, send the change, and roll back with a message if it fails. Libraries such as dnd-kit implement all of this, but interviews expect you to understand the pieces."
  ],
  steps: [
    [
      "State and move",
      "`function move(state, cardId, toCol, toIndex) { const fromCol = findColumn(state, cardId); const from = state.columns[fromCol].cardIds.filter(id => id !== cardId); const to = fromCol === toCol ? from : [...state.columns[toCol].cardIds]; to.splice(toIndex, 0, cardId); return { ...state, columns: { ...state.columns, [fromCol]: { ...state.columns[fromCol], cardIds: from }, [toCol]: { ...state.columns[toCol], cardIds: to } } }; }`",
      "One pure function for every kind of move."
    ],
    [
      "Pointer drag start",
      "onPointerDown on the handle: `e.currentTarget.setPointerCapture(e.pointerId)`, store the start point and card id; start dragging after moving more than ~5px.",
      "The threshold keeps clicks from becoming drags."
    ],
    [
      "Hit testing",
      "On pointermove: find the column whose getBoundingClientRect contains the pointer; within it, index = number of cards whose vertical midpoint is above the pointer (skipping the dragged card). Update a drop indicator state { col, index }.",
      "Midpoints make insertion feel natural."
    ],
    [
      "Drop and cancel",
      "On pointerup: `setState(s => move(s, cardId, target.col, target.index))`; on Escape or pointercancel: clear drag state without moving. Release capture.",
      "Always leave the board in a valid state."
    ],
    [
      "Keyboard moves",
      "Handle button onKeyDown: Space/Enter toggles 'grabbed'; when grabbed, ArrowUp/Down change index, ArrowLeft/Right change column (clamping index), Space drops, Escape restores the saved original position. Keep focus on the moved card's handle.",
      "The same move function powers keyboard moves."
    ],
    [
      "Announce and persist",
      "Polite live region messages for pick up, each move, drop and cancel. Save optimistically: `api.moveCard(cardId, toCol, toIndex).catch(() => { setState(previous); announce('Move failed, card returned.'); })`.",
      "Screen reader users always know where the card is; failures are visible."
    ]
  ],
  detail: {
    stepper: {
      at: 1,
      title: "Moving card B inside one column safely",
      boxes: {
        before: ["[A, B, C, D]", 0, 1],
        rem: ["Remove B -> [A, C, D]", 1, 1],
        ins: ["Insert at index 2", 2, 1],
        after: ["[A, C, B, D]", 3, 1],
        ann: ["aria-live announce", 3, 2]
      },
      arrows: [["before", "rem"], ["rem", "ins"], ["ins", "after"], ["after", "ann"]],
      frames: [
        {
          caption: "We start with `[A, B, C, D]` and want to place B *before* D (target index 3 in the original list, or index 2 after removal).",
          on: ["before"],
          hide: ["rem", "ins", "after", "ann"]
        },
        {
          caption: "Step 1: Remove B from `fromIndex = 1`. Every item after it (`C`, `D`) shifts left by 1.",
          on: ["before", "rem"],
          hide: ["ins", "after", "ann"]
        },
        {
          caption: "If dragging inside the same column and `fromIndex < toIndex`, subtract 1 from `toIndex` (`3 -> 2`) so B lands right where the preview line showed.",
          on: ["rem", "ins"],
          hide: ["after", "ann"]
        },
        {
          caption: "Step 2: Insert B at the adjusted index. Result: `[A, C, B, D]` — the exact position shown during drag.",
          on: ["ins", "after"],
          hide: ["ann"]
        },
        {
          caption: "Both pointer drops and keyboard Space/Arrow moves call this same pure `moveCard` function, then announce the new position via `aria-live=\"polite\"`.",
          on: ["after", "ann"]
        }
      ]
    },
    gives: "A board that works with mouse, touch, pen and keyboard, keeps state consistent through a single move function, tells assistive technology users what is happening and survives server failures.",
    not: "Drag and drop is not inherently accessible; without the keyboard path and announcements, many users cannot use the board."
  },
  tables: [
    {
      at: 2,
      title: "HTML5 drag and drop versus pointer events",
      head: ["", "HTML5 DnD (draggable)", "Pointer events"],
      rows: [
        ["Touch devices", "Poor or no support", "Works"],
        ["Custom preview and indicator", "Limited", "Full control"],
        ["File drops from the OS", "Yes", "No (use DnD API for files)"],
        ["Keyboard support", "None built in", "None built in (add your own)"]
      ],
      note: "Either way you must add keyboard moves and announcements yourself."
    },
    {
      at: 5,
      title: "Keyboard controls",
      head: ["Key", "Not grabbed", "Grabbed"],
      rows: [
        ["Space / Enter", "Pick up card", "Drop card"],
        ["Arrow Up / Down", "Move focus between cards", "Move card within column"],
        ["Arrow Left / Right", "Move focus between columns", "Move card to adjacent column"],
        ["Escape", "-", "Cancel, return to original position"]
      ],
      note: "Announce each change: column name and position 'n of total'."
    }
  ],
  more: {
    1: {
      how: "The pure move function and drop-index calculation:",
      lang: "js",
      code: "const state = { columns: { todo: ['a', 'b', 'c'], doing: ['d'], done: [] } };\nfunction move(s, card, toCol, toIndex) {\n  const cols = Object.fromEntries(Object.entries(s.columns).map(([k, ids]) => [k, ids.filter((id) => id !== card)]));\n  cols[toCol].splice(toIndex, 0, card);\n  return { columns: cols };\n}\nconst dropIndex = (pointerY, midpoints) => midpoints.filter((m) => m < pointerY).length;\nconst idx = dropIndex(130, [40, 100, 160]);          // pointer between 2nd and 3rd card\nconst next = move(state, 'a', 'doing', 0);\nconsole.log('drop index:', idx, '| doing:', next.columns.doing.join(','), '| todo:', next.columns.todo.join(','));",
      out: "drop index: 2 | doing: a,d | todo: b,c",
      see: "Hit testing counts card midpoints above the pointer; move removes the card everywhere and inserts it at the target."
    }
  },
  staff: [
    "Once you're comfortable with the mechanics, use a library such as dnd-kit in production (sensors, collision detection, keyboard and screen reader support) and focus on product behaviour.",
    "Persist order with fractional indexing (keys like 'a0', 'a0V') so a move updates one card row instead of renumbering a whole column, and resolve concurrent edits.",
    "Virtualise long columns and keep drag hit-testing cheap by caching rectangles at drag start.",
    "Support real-time collaboration carefully: apply remote moves without yanking a card out from under a user who is dragging it."
  ],
  deeper: {
    titles: [
      "dnd-kit and sensors",
      "Fractional indexing for order",
      "Performance in long columns",
      "Real-time collaboration"
    ],
    next: ["nested-comments", "tic-tac-toe-nxn", "optimistic-add-to-cart-server-actions"]
  },
  practice: {
    title: "Board checklist",
    after: 3,
    points: [
      ["Model", "Columns with ordered cardIds; pure move."],
      ["Input", "Pointer drag with indicator; keyboard pick-move-drop."],
      ["Feedback", "Announcements and optimistic save with rollback."]
    ]
  },
  senior: {
    layers: {
      title: "Kanban problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Drag does nothing on phones", "HTML5 drag API", "Pointer events with capture"],
        ["Cards end up in two columns", "Move not removing from source", "Pure move: remove everywhere, then insert"],
        ["Keyboard users cannot move cards", "Drag-only interaction", "Space/arrows/Space/Escape handle"],
        ["Screen reader users lost", "No announcements", "Polite live region messages"],
        ["Order lost after save failure", "No rollback", "Keep previous state, restore on error"]
      ],
      note: "One move function, two input methods, constant feedback."
    },
    groups: [
      [
        "Hit testing",
        [
          ["Column", "Pointer inside the column's rectangle."],
          ["Index", "Count of card midpoints above the pointer (excluding the dragged card)."]
        ]
      ]
    ],
    measure: [
      "Drag frame rate on low-end phones; failed move rate; keyboard task completion."
    ],
    code: {
      lang: "js",
      src: "const columns = ['To do', 'In progress', 'Done'];\nlet col = 0, pos = 2;\ncol = Math.min(columns.length - 1, col + 1); // ArrowRight while grabbed\nconsole.log('Moved to', columns[col] + ', position', pos + 1);",
      see: "`Moved to In progress, position 3`. The kind of message announced after each keyboard move."
    },
    add: "A strong answer models columns as ordered id lists with a pure move function, drags with pointer events, capture, a preview, threshold and midpoint hit testing, offers a full keyboard path with announcements, and persists optimistically with rollback, mentioning dnd-kit and fractional indexing."
  },
  scenario: {
    title: "dragging a card down inside the same column drops it one slot too low",
    text: [
      "Your team built a custom Kanban board with HTML5 drag-and-drop. On desktop it mostly works — except dragging card #1 down to slot #2 lands it in slot #3 instead, touch screens cannot drag at all, and keyboard users have no way to move a card from To Do to Doing."
    ],
    code: {
      lang: "js",
      src: "function moveSameCol(ids, from, to) {\n  const next = [...ids];\n  const [moved] = next.splice(from, 1);   // indices after 'from' shift LEFT by 1!\n  next.splice(to, 0, moved);              // inserts one slot off when from < to\n  return next;\n}"
    },
    asks: [
      "Why is storing `cards` by ID and `columns[colId].cardIds` better than nesting card objects inside columns?",
      "Why do Pointer Events (`pointerdown`/`pointermove`/`pointerup` + `setPointerCapture`) beat HTML5 drag-and-drop?",
      "How should a keyboard user pick up, move, drop and cancel a card?"
    ]
  },
  prereqs: ["nested-comments", "tic-tac-toe-nxn", "optimistic-add-to-cart-server-actions"],
  edge: [
    {
      q: "How do you avoid accidental drags when the user just meant to click a card?",
      a: "Track the initial `(startX, startY)` on `pointerdown` and only enter dragging mode once pointer movement exceeds a small threshold (typically `5 px`)."
    },
    {
      q: "The user drags fast outside the column or browser window and releases the mouse. What happens?",
      a: "Call `el.setPointerCapture(event.pointerId)` on drag start so `pointermove`/`pointerup` keep firing even outside the card. Also cancel cleanly on `Escape` and `pointercancel` (for example, OS gestures on mobile)."
    },
    {
      q: "Why does hitting `elementFromPoint(x, y)` keep returning the dragged card itself?",
      a: "The floating ghost sits right under the pointer. Give the drag preview `pointer-events: none` so `elementFromPoint` sees the column and drop slot underneath it."
    },
    {
      q: "What if the optimistic server reorder fails with a 500 or conflict?",
      a: "Keep the previous `columns` snapshot before applying `moveCard`. If the request fails, roll back to the snapshot and show an error toast (or refetch canonical order on a 409 conflict)."
    },
    {
      q: "How should keyboard drag-and-drop work?",
      a: "Press Space/Enter on a card's move handle to pick it up (`grabbed`), ArrowUp/Down to reorder within the column, ArrowLeft/Right to jump columns, Space/Enter to drop, and Escape to cancel and restore the original column and index."
    }
  ],
  verified: "2026-12-20",
  sources: [
    ["MDN: Pointer events and setPointerCapture", "https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture"],
    ["dnd-kit documentation (accessibility)", "https://docs.dndkit.com/guides/accessibility"],
    ["W3C WAI: Grid and keyboard interaction guidance", "https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/"]
  ],
  code: `import { useRef, useState } from 'react';

function move(columns, cardId, toCol, toIndex) {
  const next = Object.fromEntries(Object.entries(columns).map(([k, ids]) => [k, ids.filter((id) => id !== cardId)]));
  next[toCol].splice(Math.min(toIndex, next[toCol].length), 0, cardId);
  return next;
}
const where = (columns, cardId) => {
  for (const [col, ids] of Object.entries(columns)) { const i = ids.indexOf(cardId); if (i >= 0) return { col, i }; }
};

export function Board({ cards, initialColumns, order, titles, api }) {
  const [columns, setColumns] = useState(initialColumns);    // { todo: ['c1', ...], ... }
  const [drag, setDrag] = useState(null);                    // { cardId, x, y, target }
  const [grabbed, setGrabbed] = useState(null);              // keyboard: { cardId, original }
  const [message, setMessage] = useState('');
  const colRefs = useRef({});

  async function commit(next, prev, cardId) {
    setColumns(next);
    const { col, i } = where(next, cardId);
    try { await api.moveCard(cardId, col, i); }
    catch { setColumns(prev); setMessage('Move failed. The card was returned.'); }
  }

  function hitTest(x, y, cardId) {
    for (const col of order) {
      const r = colRefs.current[col]?.getBoundingClientRect();
      if (r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        const mids = [...colRefs.current[col].querySelectorAll('[data-card]')]
          .filter((el) => el.dataset.card !== cardId)
          .map((el) => { const b = el.getBoundingClientRect(); return b.top + b.height / 2; });
        return { col, index: mids.filter((m) => m < y).length };
      }
    }
    return null;
  }

  // Pointer dragging (mouse, touch, pen)
  const onPointerDown = (e, cardId) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ cardId, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, active: false, target: null });
  };
  const onPointerMove = (e) => {
    if (!drag) return;
    const active = drag.active || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 5;
    setDrag({ ...drag, active, x: e.clientX, y: e.clientY, target: active ? hitTest(e.clientX, e.clientY, drag.cardId) : null });
  };
  const onPointerUp = () => {
    if (drag?.active && drag.target) commit(move(columns, drag.cardId, drag.target.col, drag.target.index), columns, drag.cardId);
    setDrag(null);
  };

  // Keyboard moving
  function onKeyDown(e, cardId) {
    const pos = where(columns, cardId);
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!grabbed) { setGrabbed({ cardId, original: columns }); setMessage(\`Picked up \${cards[cardId].title}. \${titles[pos.col]}, position \${pos.i + 1} of \${columns[pos.col].length}.\`); }
      else { const original = grabbed.original; setGrabbed(null); commit(columns, original, cardId); setMessage(\`Dropped in \${titles[pos.col]}, position \${pos.i + 1}.\`); }
      return;
    }
    if (!grabbed) return;
    if (e.key === 'Escape') { setColumns(grabbed.original); setGrabbed(null); setMessage('Move cancelled.'); return; }
    const c = order.indexOf(pos.col);
    let toCol = pos.col, toIndex = pos.i;
    if (e.key === 'ArrowUp') toIndex = Math.max(0, pos.i - 1);
    if (e.key === 'ArrowDown') toIndex = Math.min(columns[pos.col].length - 1, pos.i + 1);
    if (e.key === 'ArrowLeft' && c > 0) toCol = order[c - 1];
    if (e.key === 'ArrowRight' && c < order.length - 1) toCol = order[c + 1];
    if (toCol !== pos.col || toIndex !== pos.i) {
      e.preventDefault();
      const next = move(columns, cardId, toCol, toIndex);
      setColumns(next);                                  // preview move; saved on drop
      const p = where(next, cardId);
      setMessage(\`\${titles[p.col]}, position \${p.i + 1} of \${next[p.col].length}.\`);
    }
  }

  return (
    <div className="board" onPointerMove={onPointerMove} onPointerUp={onPointerUp}
      onPointerCancel={() => setDrag(null)}>
      {order.map((col) => (
        <section key={col} ref={(el) => (colRefs.current[col] = el)} aria-labelledby={\`h-\${col}\`} className="column">
          <h2 id={\`h-\${col}\`}>{titles[col]} ({columns[col].length})</h2>
          <ul>
            {columns[col].map((id, i) => (
              <li key={id} data-card={id} className={drag?.cardId === id && drag.active ? 'card dragging' : 'card'}>
                {drag?.target?.col === col && drag.target.index === i && <div className="drop-indicator" />}
                <button type="button" className="handle" aria-pressed={grabbed?.cardId === id}
                  aria-describedby="kanban-help"
                  onPointerDown={(e) => onPointerDown(e, id)} onKeyDown={(e) => onKeyDown(e, id)}>
                  {cards[id].title}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p id="kanban-help" className="visually-hidden">Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.</p>
      <p className="visually-hidden" aria-live="polite">{message}</p>
    </div>
  );
}`,
  walk: [
    "Columns hold ordered card ids; `move` removes the card from every column and inserts it at the target index, used by both pointer and keyboard paths.",
    "Pointer dragging captures the pointer on the handle, starts after a 5px threshold, and hit-tests columns and card midpoints to compute the drop target shown by an indicator.",
    "On pointerup the move is committed optimistically: state updates, the server is called, and on failure the previous columns are restored with a message.",
    "Keyboard: Space or Enter picks up, arrows preview moves within and between columns, Space drops and saves, Escape restores the original layout.",
    "Each step is announced in a polite live region, and instructions are linked to each handle with aria-describedby."
  ],
  blocks: {
    main: ["jsx", "Kanban board with a pure move function, pointer dragging, keyboard moves and announcements"],
    intro: "The core logic without the DOM:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Move and drop index",
        src: "const state = { columns: { todo: ['a', 'b', 'c'], doing: ['d'], done: [] } };\nfunction move(s, card, toCol, toIndex) {\n  const cols = Object.fromEntries(Object.entries(s.columns).map(([k, ids]) => [k, ids.filter((id) => id !== card)]));\n  cols[toCol].splice(toIndex, 0, card);\n  return { columns: cols };\n}\nconst dropIndex = (pointerY, midpoints) => midpoints.filter((m) => m < pointerY).length;\nconst idx = dropIndex(130, [40, 100, 160]);          // pointer between 2nd and 3rd card\nconst next = move(state, 'a', 'doing', 0);\nconsole.log('drop index:', idx, '| doing:', next.columns.doing.join(','), '| todo:', next.columns.todo.join(','));",
        out: "drop index: 2 | doing: a,d | todo: b,c",
        notes: [
          "Pure functions like these are easy to unit test before wiring the UI."
        ]
      },
      {
        lang: "js",
        title: "pure immutable moveCard for same-column & cross-column drops (runnable)",
        src: "function moveCard(columns, cardId, fromCol, toCol, targetIndex) {\n  const sourceIds = columns[fromCol].cardIds;\n  const fromIndex = sourceIds.indexOf(cardId);\n  if (fromIndex === -1) return columns;\n\n  if (fromCol === toCol) {\n    const next = sourceIds.filter((id) => id !== cardId);\n    const adjusted = fromIndex < targetIndex ? targetIndex - 1 : targetIndex;\n    const clamped = Math.max(0, Math.min(adjusted, next.length));\n    next.splice(clamped, 0, cardId);\n    return { ...columns, [fromCol]: { ...columns[fromCol], cardIds: next } };\n  }\n\n  const nextSource = sourceIds.filter((id) => id !== cardId);\n  const nextTarget = [...columns[toCol].cardIds];\n  const clamped = Math.max(0, Math.min(targetIndex, nextTarget.length));\n  nextTarget.splice(clamped, 0, cardId);\n  return {\n    ...columns,\n    [fromCol]: { ...columns[fromCol], cardIds: nextSource },\n    [toCol]: { ...columns[toCol], cardIds: nextTarget },\n  };\n}\n\nconst cols = {\n  todo: { cardIds: ['A', 'B', 'C', 'D'] },\n  doing: { cardIds: ['E'] },\n};\nconsole.log('same col B before D:', moveCard(cols, 'B', 'todo', 'todo', 3).todo.cardIds);\nconsole.log('cross col A to end :', moveCard(cols, 'A', 'todo', 'doing', 99).doing.cardIds);",
        out: "same col B before D: [ 'A', 'C', 'B', 'D' ]\ncross col A to end : [ 'E', 'A' ]",
        notes: [
          "Clamping `targetIndex` guarantees a stale drop index can never create holes or throw.",
          "Because untouched columns keep the exact same object reference, `React.memo(Column)` skips re-rendering columns that did not change."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "input", label: "Input (0 mouse, 1 touch, 2 keyboard)", min: 0, max: 2, value: 1 },
      { id: "api", label: "Implementation (0 HTML5 draggable only, 1 pointer events + keyboard)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.api === 1) return "<b style='color:#4ade80'>Works</b> for every input, with announcements.";
      return ["<b style='color:#facc15'>Works with a mouse.</b>", "<b style='color:#f87171'>Fails on most touch devices.</b>", "<b style='color:#f87171'>Not possible with the keyboard.</b>"][v.input];
    }
  },
  exercises: [
    [
      "Model",
      "How would you store the board so moving a card is one simple operation?",
      "Ordered ids per column.",
      "cards by id, and columns with ordered cardIds; move removes the id from its column and splices it into the target column at the index."
    ],
    [
      "Touch support",
      "The board uses draggable and dragstart; it does not work on phones. What do you change?",
      "Which events cover all pointer types?",
      "Use pointer events with setPointerCapture (or a library like dnd-kit) instead of the HTML5 drag API."
    ],
    [
      "Keyboard path",
      "Describe how a keyboard user moves a card from To do to Done.",
      "Pick up, move, drop.",
      "Tab to the card handle, press Space to pick up, ArrowRight twice to move to Done, adjust position with arrows, Space to drop; each step is announced."
    ]
  ],
  myths: [
    ["HTML5 drag and drop works everywhere.", "It is poorly supported on touch devices."],
    ["Drag and drop is accessible if cards are focusable.", "You need keyboard moves and announcements."],
    ["Each input method needs its own move logic.", "One pure move function serves both."],
    ["Server order can be an index per card.", "Moves would renumber many cards; fractional indexing updates one."],
    ["Optimistic updates need no rollback.", "Save failures must restore the previous state."]
  ],
  mistakes: [
    "Relying on HTML5 DnD only.",
    "No movement threshold (clicks become drags).",
    "No keyboard alternative.",
    "No announcements.",
    "No rollback on failed saves."
  ],
  say: "I model the board with cards by id and columns holding ordered arrays of card ids, and write one pure move function that removes the card id everywhere and splices it into the target column at the target index; both input methods use it and it's easy to test. For dragging I use pointer events rather than the HTML5 drag API, which fails on most touch devices: pointerdown on a handle captures the pointer, a 5px threshold separates clicks from drags, a preview follows the pointer, and on each move I hit-test column rectangles and count card midpoints above the pointer to get the drop index for an indicator. Pointerup commits the move; Escape or pointercancel aborts. For keyboard users each card has a handle button: Space picks up, arrows move within and across columns, Space drops and Escape restores; every step is announced in a polite live region with column and position. Saves are optimistic with rollback, and in production I'd use dnd-kit and fractional indexing for order.",
  follow: [
    "Close with: one move function, pointer and keyboard inputs, constant announcements, safe persistence.",
    ["How do you auto-scroll while dragging?", "When the pointer nears a column's or the window's edge, scroll it in a requestAnimationFrame loop."],
    ["How does fractional indexing work?", "Each card stores a sortable key between its neighbours' keys, so inserting computes a new key without renumbering others."],
    ["How do you avoid layout thrashing during drag?", "Cache card and column rectangles at drag start and update the preview with transform only."],
    ["How do you reorder columns too?", "Treat columns as draggable items in an ordered list with the same move pattern."]
  ],
  check: [
    ["Why use pointer events instead of HTML5 drag and drop?", "They work for mouse, touch and pen and give full control of previews and indicators."],
    ["How is the drop index computed?", "Count the card midpoints above the pointer in the target column (excluding the dragged card)."]
  ],
  quiz: [
    ["What keeps a drag working when the pointer leaves the card?", "setPointerCapture."],
    ["Which keys move a grabbed card between columns?", "ArrowLeft and ArrowRight."],
    ["What should Escape do while grabbed?", "Cancel and restore the original position."],
    ["What happens if saving a move fails?", "Restore the previous state and announce the failure."]
  ],
  keys: [
    "Columns with ordered card ids; one pure move function.",
    "Pointer events with capture, threshold and midpoint hit testing.",
    "Keyboard pick up, move, drop and cancel.",
    "Live-region announcements; optimistic save with rollback."
  ],
  moreKeys: [
    "dnd-kit in production.",
    "Fractional indexing for persisted order."
  ],
  rule: "One move function, every input, always say where the card went.",
  portal: {
    good: [
      "State: cards by id + columns with ordered cardIds; pure move(cols, id, toCol, toIndex) used by pointer and keyboard paths.",
      "Pointer events + setPointerCapture + 5px threshold + midpoint hit testing; keyboard Space/arrows/Space/Escape; polite announcements; optimistic save with rollback."
    ],
    code: {
      lang: "js",
      tags: ["react", "drag and drop", "machine coding"],
      src: "const next = Object.fromEntries(Object.entries(cols).map(([k, ids]) => [k, ids.filter((x) => x !== id)]));\nnext[toCol].splice(toIndex, 0, id);"
    }
  }
});
