registerGuide("text-editor-undo-redo", {
  id: "text-editor-undo-redo",
  track: "extras",
  order: 9,
  level: "Hard",
  title: "Text editor with undo and redo: the command pattern",
  concepts: ["patterns", "data-structures", "ui", "architecture"],
  goal: "You will be able to **architect Undo / Redo for a text editor** using the **Command Pattern (`execute()` / `undo()`)**, comparing **snapshots vs reversible commands**, handling **the #1 redo-branch invariant (`redoStack.length = 0` on new edit!)**, **history memory caps**, **transaction coalescing/batching** (grouping keystrokes into words, not 1 char per Undo!), and **restoring cursor/selection positions**!",
  expects: "Classic Hard LLD/UI-architecture question. Interviewers look past two naive arrays (`past.push(fullText)`!) and probe: **(1) Snapshot RAM vs Command memory**, **(2) clearing `redoStack` on any new edit**, **(3) coalescing rapid keystrokes** into word/pause chunks, **(4) bounded history stack**, and **(5) restoring exact caret selection** on Undo!",
  ask: [
    "Design Undo / Redo for a text editor using the **Command pattern**.",
    "Compare **full-state snapshots** vs **reversible commands** (`execute` / `undo`).",
    "What **must** happen to the `redo` stack when the user hits Undo twice and then types a new word?",
    "How do you avoid making the user press **`Cmd+Z` 12 times** just to undo typing `'hello world!'`?"
  ],
  words: [
    ["Command pattern", "Encapsulating every edit as an object with **`execute()`** and **`undo()`** (plus metadata like timestamp and cursor before/after!)."],
    ["`undoStack` (past) & `redoStack` (future)", "Two LIFO stacks: **Execute** pushes to `undo` (**clears `redo`!**); **Undo** pops `undo`, calls `.undo()`, pushes to `redo`; **Redo** pops `redo`, calls `.execute()`, pushes to `undo`!"],
    ["Redo invalidation invariant", "Whenever a brand-new edit occurs, **`redoStack` MUST be cleared (`= []`)** — you just forked a new timeline!"],
    ["Snapshot approach", "Saving the entire document string on every edit (`past.push(text)`) — dead simple, **burns massive RAM** on large documents!"],
    ["Reversible delta command", "`{ type: 'insert', pos, text }` — `undo()` simply deletes `text.length` chars at `pos` (**tiny memory**, even on a 1 MB doc!)."],
    ["Coalescing (batching / merging)", "Merging consecutive rapid keystrokes (e.g. typed within `500 ms` at adjacent positions) into **one single Undo step** (stops 1-char-at-a-time Undo hell!)."],
    ["Transaction boundary", "Explicit flush point breaking coalescing: whitespace/punctuation, cursor jump, paste, delete vs insert switch, or `> 500 ms` pause."],
    ["Caret / selection restore", "Storing **`selBefore`** and **`selAfter`** on every command so Undo puts the blinking cursor right back where you were!"],
    ["History cap (`maxHistory`)", "Dropping the **oldest** command when `undoStack.length > maxHistory` (e.g. `200`) so long editing sessions never leak memory!"],
    ["Invertibility requirement", "Every `delete` command **must save `deletedText`** before deleting — otherwise `undo()` cannot put the removed text back!"],
    ["Composite / batch command", "Grouping multiple atomic edits (e.g. *'Find & Replace All — 42 matches'*) into **one single Undo/Redo click**!"],
    ["Immutable editor model / React", "Calling `editor.execute(cmd)` returns/publishes the new doc string + selection so React UI stays cleanly synchronized."]
  ],
  like: [
    "Two stacks of labeled index cards on your desk (Past & Future)",
    "One desk picture explains Undo, Redo, branching, AND coalescing forever!",
    [
      ["Execute new edit", "Do the edit, drop a card on **`undoStack`**, and **sweep `redoStack` into the bin** (new timeline!)."],
      ["Undo (`Cmd+Z`)", "Flip top card from `undoStack`, reverse it, place it on **`redoStack`**."],
      ["Redo (`Cmd+Shift+Z`)", "Flip top card from `redoStack`, re-apply it, move it back to **`undoStack`**."],
      ["Coalescing", "Merging `'h'`, `'e'`, `'l'`, `'l'`, `'o'` into **one card** (`'hello'`) instead of 5 annoying cards!"]
    ]
  ],
  flow: [
    "Edit arrives (`Insert` / `Delete` / `Replace` / `Composite`)",
    "Try **coalesce** with top of `undoStack` (adjacent + same kind + within 500 ms)?",
    "Else execute -> push to **`undoStack`** (cap at `maxHistory`) -> **clear `redoStack = []`!**",
    "**Undo:** pop `undoStack` -> run **`cmd.undo(doc)`** + restore `selBefore` -> push `redoStack`",
    "**Redo:** pop `redoStack` -> run **`cmd.execute(doc)`** + restore `selAfter` -> push `undoStack`"
  ],
  who: ["`execute` / `undo`", "clear `redo`!", "delta not full doc", "coalesce typing", "restore caret"],
  read: "Model edits as **reversible delta commands (`execute`/`undo`)**, **clear `redoStack` on every new edit**, **coalesce adjacent typing**, **cap history**, and **restore caret selection**!",
  explain: [
    "The naive way to build Undo/Redo is saving a full copy of the document (`history.push(doc)`) on every change. On a 500 KB essay with 1,000 edits, that eats **500 MB of RAM**! The **Command pattern** stores only the **small reversible change** instead: e.g. `{ type: 'insert', pos: 12, text: 'hello' }` (where `undo` slices those 5 characters out) and `{ type: 'delete', pos: 12, deleted: 'world' }` (where `undo` inserts `'world'` back at index `12`!).",
    "Two stacks power the entire timeline: **execute** runs `cmd.execute(state)`, pushes `cmd` onto `undoStack`, and **clears `redoStack`** (branching history!). **Undo** pops `undoStack`, runs `cmd.undo(state)`, and pushes onto `redoStack`. **Redo** pops `redoStack`, re-runs `cmd.execute(state)`, and pushes back onto `undoStack`.",
    "Two polish details make it feel like VS Code or Notion instead of a toy: **(1) Coalescing** — adjacent character inserts typed within `~500 ms` (until space/cursor jump/delete switch) merge into **one command** so `Cmd+Z` undoes whole words/phrases instead of single letters; **(2) Composite commands & caret restore** — *Find & Replace All* wraps 42 edits in one undoable batch, and every command restores **`selBefore`/`selAfter`**!"
  ],
  steps: [
    [
      "Define the minimal reversible Command interface",
      "Each command knows: **`execute(doc)`**, **`undo(doc)`**, `selBefore`, `selAfter`, `timestamp`, and optional `mergeWith(nextCmd)`!",
      "Crucial invariant: **`delete`** MUST capture `deletedText` so `undo()` is 100% lossless."
    ],
    [
      "Wire `undoStack` + `redoStack` (+ clear `redo` on new edit!)",
      "New edit -> push to `undoStack`, **`redoStack.length = 0`**! (If you forget clearing `redoStack`, hitting Redo after typing new text **corrupts** positions and garbles the document!).",
      "The redo steps were made for an older text, so their positions no longer fit."
    ],
    [
      "Implement `InsertCommand`, `DeleteCommand`, and `CompositeCommand`",
      "`Insert(pos, text)`: `execute` inserts `text` at `pos`; `undo` removes `[pos, pos + text.length)`. `Delete(pos, deleted)`: reverse! `Composite(cmds)`: `execute` runs `0..n-1`; `undo` runs **`n-1..0` (reverse order!)**!",
      "Each command knows how to reverse itself, so undo needs no copy of the whole document."
    ],
    [
      "Add keystroke **coalescing** (word/pause grouping)",
      "If previous command is `Insert`, new command is `Insert`, `next.pos === prev.pos + prev.text.length` (no cursor jump!), `next.ts - prev.ts < 500`, and no word boundary (`' '`/`'\\n'`), **merge `prev.text += next.text`** (and update `prev.selAfter`)!",
      "Also clear `redoStack` on merged edits too!"
    ],
    [
      "Bound history size (`maxHistory`) to prevent leaks",
      "Drop the oldest command (`undoStack.shift()` or ring buffer) when `undoStack.length > maxHistory` (e.g. `200–500`).",
      "Memory stays strictly `O(maxHistory × avgDeltaSize)` — tiny even after hours of editing!"
    ],
    [
      "Save & restore cursor selection + mention real-editor extensions",
      "Restore `selectionStart = selectionEnd = cmd.selBefore` on Undo and `cmd.selAfter` on Redo (using `requestAnimationFrame` or `useLayoutEffect` after React updates `<textarea value>`!).",
      "Bonus context: **collaborative multi-user undo** (Google Docs / Figma) requires **OT or CRDT** per-user history — plain linear stacks undo *someone else's* edits!"
    ]
  ],
  detail: {
    gives: "Tiny-memory, word-grouped Undo/Redo supporting `Composite` batch operations, exact caret restoration, and zero corrupted redo branches.",
    not: "A single linear Command stack is **not** safe for real-time **multi-user collaborative** editing — use per-user **OT/CRDT** undo managers there!"
  },
  tables: [
    {
      at: 2,
      title: "Snapshots vs Reversible Commands vs CRDT",
      head: ["Approach", "Memory (1 MB doc, 1k edits)", "Batching / `Replace All`", "Best for"],
      rows: [
        ["**Full snapshots**", "**~1 GB!** (terrible)", "Trivial", "Tiny state (< 10 KB, simple canvas)"],
        ["**Command deltas**", "**~10–50 KB**", "**Clean `CompositeCommand`**", "**Text editors, Figma local, IDEs**"],
        ["**OT / CRDT undo**", "Compact op log", "Per-user undo safe", "Google Docs / multiplayer"]
      ],
      note: "For large documents, **deltas beat snapshots by 10,000× in RAM**!"
    }
  ],
  more: {
    3: {
      how: "Verify `CompositeCommand` **MUST undo in reverse order (`n-1 → 0`)**:",
      lang: "js",
      code: "const apply = (s, c) => s.slice(0, c.pos) + c.text + s.slice(c.pos);\nconst unapply = (s, c) => s.slice(0, c.pos) + s.slice(c.pos + c.text.length);\nconst c1 = { pos: 0, text: 'Hi ' };\nconst c2 = { pos: 3, text: 'Ali' };\nlet doc = '';\ndoc = apply(apply(doc, c1), c2); // 'Hi Ali'\nconst reverted = unapply(unapply(doc, c2), c1); // reverse order c2 -> c1!\nconsole.log('after batch:', JSON.stringify(doc), '| after reverse undo:', JSON.stringify(reverted));",
      out: "after batch: \"Hi Ali\" | after reverse undo: \"\"",
      see: "Reversing order (`c2 → c1`) restores **`\"\"`** cleanly — undoing `c1` first would have sliced the wrong offset!"
    }
  },
  staff: [
    "**Don't forget `CompositeCommand` reverse order:** executing `[c1, c2, c3]` requires undoing **`[c3, c2, c1]`** — otherwise index positions corrupt immediately!",
    "**IME composition events (Japanese/Chinese/Korean):** never push intermediate `compositionupdate` states onto `undoStack` — wait for `compositionend`!",
    "**Controlled `<textarea>` cursor jump in React:** updating `value` programmatically jumps the cursor to the end unless you restore `textarea.setSelectionRange(pos, pos)` inside `useLayoutEffect` right after Undo/Redo!",
    "**Clear `redoStack` even when a new edit coalesces** (good defense-in-depth, though normally `redoStack` was already empty on edit)."
  ],
  deeper: {
    titles: [
      "Why `CompositeCommand` must execute forward & undo in reverse",
      "Coalescing adjacent keystrokes vs whitespace/pause boundaries",
      "Preventing cursor jumps on React controlled `<textarea>`",
      "Handling IME `compositionstart` / `compositionend` cleanly"
    ],
    next: ["uselayouteffect-tooltip-flicker", "lru-cache", "design-method"]
  },
  practice: {
    title: "Undo/Redo invariants checklist",
    after: 1,
    points: [
      ["New edit clears `redoStack`", "Never leave stale future commands waiting to corrupt indices!"],
      ["`delete` saves `deletedText`", "Every command must be 100% lossless & invertible."],
      ["`Cmd+Z` / `Cmd+Shift+Z` (`Ctrl+Y`)", "Support both macOS & Windows shortcuts + restore exact caret!"]
    ]
  },
  senior: {
    layers: {
      title: "Text editor Undo/Redo architecture",
      head: ["Component", "Responsibility"],
      rows: [
        ["`InsertCommand` / `DeleteCommand`", "Tiny invertible delta + `selBefore`/`selAfter` + `ts`"],
        ["`CompositeCommand`", "Executes `0..n-1`; undoes **`n-1..0`** (atomic `Replace All`!)"],
        ["`HistoryManager`", "`undoStack`, `redoStack` (cleared on new edit!), `maxHistory` cap, coalescing"],
        ["React binding", "Restore caret via `setSelectionRange` in **`useLayoutEffect`**"],
        ["Collaborative note", "Single stack breaks multiplayer — upgrade to per-user **OT/CRDT**"]
      ],
      note: "The #1 test interviewers run: **type `'abc'`, undo, type `'x'`, redo** → Redo **must do nothing** (not re-insert `'c'`!)."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Typing `'a'` then hitting Delete", "Different command types **never coalesce** — break coalescing on insert↔delete switch, whitespace, cursor jump, or `> 500 ms` gap."]
        ]
      ]
    ],
    measure: [
      "**Verify:** type `'hi'` → coalesce 1 undo; Undo → Redo; Undo → type `'x'` → Redo is no-op; `Composite` undoes in exact reverse order."
    ],
    code: {
      lang: "js",
      src: "const undo = ['c1', 'c2'], redo = ['c3'];\n// New edit arrives:\nundo.push('c4'); redo.length = 0;\nconsole.log('undo:', undo, '| redo (MUST be empty):', redo);",
      see: "`undo: [ 'c1', 'c2', 'c4' ] | redo (MUST be empty): []` — new timeline clears future!"
    },
    add: "Senior engineers choose **reversible delta commands over full snapshots**, clear **`redoStack` on every new edit**, **coalesce adjacent typing**, undo **`CompositeCommand` in reverse**, **cap `maxHistory`**, restore **caret selection in `useLayoutEffect`**, handle **IME composition**, and note **OT/CRDT for multiplayer**."
  },
  sources: [
    ["Refactoring Guru: Command Pattern", "https://refactoring.guru/design-patterns/command"],
    ["MDN: `HTMLTextAreaElement.setSelectionRange()`", "https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/setSelectionRange"],
    ["MDN: `compositionend` (IME Input)", "https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionend_event"]
  ],
  code: `class InsertCommand {
  constructor(pos, text, selBefore, selAfter, ts = Date.now()) {
    this.pos = pos;
    this.text = text;
    this.selBefore = selBefore;
    this.selAfter = selAfter;
    this.ts = ts;
  }
  execute(doc) {
    return doc.slice(0, this.pos) + this.text + doc.slice(this.pos);
  }
  undo(doc) {
    return doc.slice(0, this.pos) + doc.slice(this.pos + this.text.length);
  }
  canMerge(next, windowMs = 500) {
    return (
      next instanceof InsertCommand &&
      next.ts - this.ts <= windowMs &&
      next.pos === this.pos + this.text.length && // adjacent (no cursor jump!)
      !/\\s/.test(next.text)                       // break chunk on whitespace!
    );
  }
  merge(next) {
    this.text += next.text;
    this.selAfter = next.selAfter;
    this.ts = next.ts;
  }
}

class DeleteCommand {
  constructor(pos, deleted, selBefore, selAfter) {
    this.pos = pos;
    this.deleted = deleted; // MUST save removed text for lossless undo!
    this.selBefore = selBefore;
    this.selAfter = selAfter;
  }
  execute(doc) {
    return doc.slice(0, this.pos) + doc.slice(this.pos + this.deleted.length);
  }
  undo(doc) {
    return doc.slice(0, this.pos) + this.deleted + doc.slice(this.pos);
  }
}

class CompositeCommand {
  constructor(commands) { this.commands = commands; }
  execute(doc) { return this.commands.reduce((d, c) => c.execute(d), doc); }
  undo(doc) { return [...this.commands].reverse().reduce((d, c) => c.undo(d), doc); }
}

class HistoryEditor {
  constructor(initial = '', { maxHistory = 200 } = {}) {
    this.doc = initial;
    this.undoStack = [];
    this.redoStack = [];
    this.maxHistory = maxHistory;
  }
  execute(cmd) {
    this.doc = cmd.execute(this.doc);
    this.redoStack.length = 0; // CRITICAL: fork clears redo future!
    const top = this.undoStack[this.undoStack.length - 1];
    if (top?.canMerge?.(cmd)) {
      top.merge(cmd);
    } else {
      this.undoStack.push(cmd);
      if (this.undoStack.length > this.maxHistory) this.undoStack.shift();
    }
    return this.doc;
  }
  undo() {
    const cmd = this.undoStack.pop();
    if (!cmd) return this.doc;
    this.doc = cmd.undo(this.doc);
    this.redoStack.push(cmd);
    return this.doc;
  }
  redo() {
    const cmd = this.redoStack.pop();
    if (!cmd) return this.doc;
    this.doc = cmd.execute(this.doc);
    this.undoStack.push(cmd);
    return this.doc;
  }
}`,
  walk: [
    "`InsertCommand` merges adjacent non-whitespace keystrokes within `500 ms` into **one word-sized undo step** — no pressing `Cmd+Z` 10 times for `'JavaScript'`!",
    "`DeleteCommand` stores `deleted` text explicitly so `undo()` restores the exact deleted slice losslessly.",
    "`CompositeCommand` executes forward (`0..n-1`) and undoes in **reverse (`n-1..0`)**, keeping indices mathematically exact.",
    "`HistoryEditor.execute()` **clears `redoStack`** on every new edit and caps `undoStack` at `maxHistory`."
  ],
  blocks: {
    main: ["javascript", "Command-pattern Undo/Redo HistoryEditor"],
    intro: "Run one verified trace proving coalescing, undo, redo, **redo invalidation on new edit**, and delete undo:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Verify coalescing, undo/redo & redo-branch invalidation",
        cont: true,
        src: "const ed = new HistoryEditor('');\ned.execute(new InsertCommand(0, 'H', 0, 1, 100));\ned.execute(new InsertCommand(1, 'i', 1, 2, 200)); // coalesced with 'H'!\nconsole.log('after typing:', ed.doc, '| undo steps:', ed.undoStack.length);\ned.execute(new DeleteCommand(1, 'i', 2, 1));\nconsole.log('after del:', ed.doc);\ned.undo();\nconsole.log('after undo del:', ed.doc);\ned.undo();\nconsole.log('after undo Hi:', JSON.stringify(ed.doc));\ned.redo();\nconsole.log('after redo Hi:', ed.doc);\ned.execute(new InsertCommand(2, '!', 2, 3, 900));\nconsole.log('redo cleared?:', ed.redoStack.length === 0, '| final:', ed.doc);",
        out: "after typing: Hi | undo steps: 1\nafter del: H\nafter undo del: Hi\nafter undo Hi: \"\"\nafter redo Hi: Hi\nredo cleared?: true | final: Hi!",
        notes: [
          "Typing `'H'` + `'i'` merged into **1** undo step; undo/redo restored exact states; typing `'!'` cleared `redoStack` cleanly!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "action", label: "Step (0=type 'Hi', 1=undo, 2=redo, 3=undo + type 'Yo')", min: 0, max: 3, value: 3 }
    ],
    run: v => {
      const states = [
        "Doc: <b><code>'Hi'</code></b> · Undo: <code>['Hi']</code> · Redo: <code>[]</code>",
        "Doc: <b><code>''</code></b> · Undo: <code>[]</code> · Redo: <code>['Hi']</code>",
        "Doc: <b><code>'Hi'</code></b> · Undo: <code>['Hi']</code> · Redo: <code>[]</code>",
        "Doc: <b><code>'Yo'</code></b> · Undo: <code>['Yo']</code> · Redo: <b><code>[]</code> (cleared — new timeline!)</b>"
      ];
      return states[v.action];
    }
  },
  exercises: [
    [
      "Why clear `redoStack` on a new edit?",
      "Doc is `'abc'`. User undoes `'c'` (doc `'ab'`, redo holds `Insert(2, 'c')`). User types `'XYZ'` (doc `'abXYZ'`). What happens if `redoStack` is NOT cleared and user hits Redo?",
      "Check index `2`!",
      "`Insert(2, 'c')` fires inside `'abXYZ'`, producing garbled **`'abcXYZ'`**! Clearing `redoStack = []` on every new edit guarantees timeline integrity."
    ],
    [
      "Why must `CompositeCommand.undo()` run backwards?",
      "Batch executes `[Insert(0, 'A'), Insert(1, 'B')]` on `''` → `'AB'`. What happens if `undo()` runs **forward** (`0` then `1`)?",
      "Trace index `0` then `1`!",
      "Deleting index `0` leaves `'B'` (length 1). Deleting index `1` now deletes **nothing** → leaves corrupted **`'B'`** instead of **`''`**!"
    ],
    [
      "Why not push full `doc` strings to `undoStack`?",
      "Compare memory of 1,000 single-character edits on a `500 KB` document.",
      "Snapshots vs deltas.",
      "Snapshots: `1,000 × 500 KB =` **`500 MB`**. Delta commands: `1,000 × ~60 bytes =` **`60 KB`** (**8,000× smaller**!)."
    ]
  ],
  myths: [
    ["Saving full document strings in an array is best for text editors.", "Fine for tiny 2 KB forms; **disastrous RAM** on large documents — use **delta commands**!"],
    ["Undoing a batch (`CompositeCommand`) in forward order works identically.", "Index shifts corrupt the document — **always undo in reverse (`n-1..0`)**!"],
    ["You should keep `redoStack` intact after a new edit so users never lose old text.", "Re-applying old index-based deltas onto a diverged document corrupts text — clear `redoStack` (or build a true History *Tree*)."],
    ["Every single character typed should be its own Undo step.", "Terrible UX — **coalesce** adjacent keystrokes (within ~500 ms until space/cursor jump)!"],
    ["A single `undoStack` works seamlessly for multiplayer Google Docs editing.", "It would undo *other users'* edits! Collaborative apps need per-user **OT/CRDT** undo managers."]
  ],
  mistakes: [
    "Forgetting `this.redoStack.length = 0;` when executing a new command.",
    "Forgetting to save `deletedText` inside `DeleteCommand`.",
    "Undoing `CompositeCommand` forward instead of reverse.",
    "Not restoring caret selection (`setSelectionRange`) after Undo/Redo in React."
  ],
  say: "I model Undo and Redo with the Command pattern: each edit is a small reversible delta object with execute() and undo(), saving selBefore, selAfter and a timestamp — so even on a 500 KB document, a thousand edits take kilobytes instead of 500 MB of full snapshots. Two LIFO stacks track history: execute runs the command, pushes to undoStack and strictly clears redoStack so new edits fork cleanly without corrupting future indices; undo pops undoStack, runs undo() and pushes to redoStack; redo reverses that. For real-editor polish, I coalesce adjacent non-whitespace inserts within 500 ms into one word-sized step, execute CompositeCommands forward and undo them in reverse, cap history at maxHistory, wait for IME compositionend, restore caret position in useLayoutEffect, and note that multiplayer editing requires per-user OT or CRDT undo.",
  follow: [
    "One classic UI bug in React is that updating a controlled textarea's value on Undo snaps the blinking cursor to the end — storing selBefore and selAfter on each command and calling setSelectionRange inside useLayoutEffect keeps editing seamless.",
    ["Why does `CompositeCommand.undo()` run in reverse order?", "Later commands depend on index positions produced by earlier commands — undoing forward shifts indices and leaves corrupted text."],
    ["What must `DeleteCommand` store to stay invertible?", "The exact **`deleted` substring** (plus `pos`) before removing it."],
    ["When should keystroke coalescing stop merging?", "On whitespace/newline, cursor jump (`next.pos !== end`), pause `> 500 ms`, or switching between insert and delete."],
    ["Why do Google Docs / Figma not use one simple linear `undoStack`?", "Multiple users edit concurrently — a linear stack would undo another user's work; they use per-user **OT or CRDT** undo stacks."]
  ],
  check: [
    ["What must happen to `redoStack` whenever a **new** command is executed?", "It **must be cleared (`redoStack.length = 0`)**."],
    ["In what order must `CompositeCommand.undo()` execute its inner commands?", "**Reverse order (`n-1 → 0`)**."]
  ],
  quiz: [
    ["Why do delta commands beat full-document snapshots on large files?", "**Massive memory savings** (`~60 B/edit` vs `500 KB/edit`)."],
    ["What data must `DeleteCommand` save so `undo()` works losslessly?", "The exact **`deleted` text** and `pos`."],
    ["Which IME browser event tells you a composed CJK word is finished and safe to push to Undo?", "`compositionend`."],
    ["How do you prevent `Cmd+Z` from jumping the cursor to the end in a React controlled `<textarea>`?", "Restore **`setSelectionRange(selBefore, selBefore)`** inside **`useLayoutEffect`**."]
  ],
  keys: [
    "Store **tiny invertible delta commands** (`Insert`, `Delete`, `Composite`) — NOT full snapshots!",
    "Invariant: new edit **clears `redoStack`**; `Composite.undo()` runs in **reverse order**.",
    "**Coalesce** adjacent typing (`< 500 ms`, no space/jump); cap with **`maxHistory`**.",
    "Restore **caret (`setSelectionRange`)** in `useLayoutEffect`; wait for IME **`compositionend`**."
  ],
  moreKeys: [
    "Always store `deleted` text inside `DeleteCommand`.",
    "For real-time multiplayer undo, use per-user **OT / CRDT** undo stacks."
  ],
  rule: "Store reversible deltas, clear redo on new edits, undo batches backwards, and always restore the caret.",
  portal: {
    good: [
      "Command deltas (`execute`/`undo`) beat full snapshots in RAM; **clear `redoStack`** on every new edit.",
      "Coalesce adjacent keystrokes, undo `Composite` in reverse, cap `maxHistory`, restore caret."
    ],
    code: {
      lang: "javascript",
      tags: ["patterns", "data-structures", "ui"],
      src: "this.doc = cmd.execute(this.doc);\nthis.redoStack.length = 0; // fork clears redo future!"
    }
  }
});
