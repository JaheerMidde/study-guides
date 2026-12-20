registerGuide("todo-list", {
  id: "todo-list",
  track: "machine",
  order: 9,
  level: "Easy",
  title: "Todo List (add, toggle, edit, delete, filter)",
  concepts: ["react", "useReducer", "state", "forms", "accessibility", "machine coding"],
  build: {
    time: "35 min",
    needs: [
      "Add, edit, tick off and delete",
      "Filter all, active and done",
      "Focus goes to a sensible place after delete",
      "Stable ids as keys"
    ]
  },
  goal: "You will be able to build a todo app with add, complete, inline edit, delete and filters (all, active, completed), using a reducer to keep state changes in one place, stable ids for list keys, derived filtered lists and remaining counts, and accessible forms and buttons.",
  expects: "The interviewer wants clean state modelling (one array of todos, a filter value), immutable updates, derived data instead of duplicated state, stable keys, a form that submits with Enter, edit mode that handles Escape and blur, and labelled controls.",
  ask: [
    "Build a todo list with add, toggle, delete and filters.",
    "How do you store state, and why a reducer?",
    "How do you implement inline editing?",
    "What would you persist, and how?"
  ],
  words: [
    ["useReducer", "A hook where all state changes go through one function that takes the current state and an action and returns the new state."],
    ["Action", "An object describing what happened, such as { type: 'added', text: 'Buy milk' }."],
    ["Immutable update", "Creating new arrays and objects instead of changing existing ones, so React notices changes."],
    ["Stable id", "A unique id per todo (crypto.randomUUID()), used as the React key; never the array index."],
    ["Derived state", "Values computed from state, like the filtered list or 'items left', not stored separately."],
    ["Filter", "Which todos to show: all, active or completed."],
    ["Inline edit", "Turning a todo's text into an input in place, saving on Enter or blur and cancelling on Escape."],
    ["Controlled input", "An input whose value comes from state."],
    ["Form submit", "Wrapping the new-todo input in a form so Enter adds the todo."],
    ["aria-live", "Announces changes, such as '3 items left', politely to screen readers."],
    ["localStorage", "Browser storage to keep todos between visits; read once at start, write when todos change."],
    ["Empty state", "What to show when there are no todos, such as 'Nothing to do'."]
  ],
  like: [
    "A notebook with a strict secretary",
    "Instead of everyone scribbling in the notebook, all changes go through a secretary who writes a clean new page for each request (the reducer). You ask 'add this', 'tick that', 'cross that out', and the secretary handles the details. What you see on the desk (filtered list) is just the notebook viewed through a filter.",
    [
      ["Reducer", "The secretary who applies every change."],
      ["Action", "A request slip: add, toggle, edit, delete."],
      ["Derived filtered list", "Viewing the notebook through a filter."],
      ["Stable id", "A reference number on each line."]
    ]
  ],
  flow: [
    "State: todos array and filter value",
    "Reducer with actions: added, toggled, edited, deleted, cleared",
    "Derive visible todos and remaining count",
    "Form for adding; inline edit with Enter/Escape/blur",
    "Accessibility, empty states, optional persistence"
  ],
  who: ["reducer", "stable ids", "derived lists", "inline edit", "accessible form"],
  read: "Keep todos and the filter in state, route every change through a reducer that returns new arrays, use stable ids as keys, compute the visible list and remaining count during render, add with a form so Enter works, edit inline with Enter to save and Escape to cancel, and label every control.",
  explain: [
    "Start with the data shape: each todo is `{ id, text, done }`, stored in one array, plus a `filter` value ('all', 'active' or 'completed'). Everything else, the visible list and how many are left, is derived during render. Storing the filtered list separately would create two sources of truth that drift apart.",
    "A reducer is a good fit because there are several kinds of change. `useReducer(todosReducer, [])` with actions like added, toggled, edited, deleted and clearedCompleted keeps all the rules in one pure function that is easy to test. Each case returns a new array: `[...state, newTodo]`, `state.map(t => t.id === id ? { ...t, done: !t.done } : t)`, or `state.filter(t => t.id !== id)`. Give every todo a stable id with `crypto.randomUUID()` and use it as the key; using the index would mix up edit inputs and checkboxes when items are deleted.",
    "For the UI, wrap the new-todo input in a form so pressing Enter submits, trim the text and ignore empty values. Each todo row has a labelled checkbox, the text (double-click or an Edit button switches to an input), and a Delete button with an accessible name like 'Delete Buy milk'. In edit mode, Enter and blur save, Escape cancels and restores the old text, and focus moves into the input. Filters are buttons with aria-pressed. A polite live region can announce '3 items left' after changes. To persist, save todos to localStorage in an effect and read them once with a lazy initial state."
  ],
  steps: [
    [
      "Reducer",
      "`function todosReducer(state, action) { switch (action.type) { case 'added': return [...state, { id: action.id, text: action.text, done: false }]; case 'toggled': return state.map(...); case 'edited': ...; case 'deleted': return state.filter(t => t.id !== action.id); } }`",
      "Pure and testable without rendering."
    ],
    [
      "Add with a form",
      "`<form onSubmit={(e) => { e.preventDefault(); const text = draft.trim(); if (text) dispatch({ type: 'added', id: crypto.randomUUID(), text }); setDraft(''); }}>` with a labelled input.",
      "Generate the id in the event handler, not the reducer, to keep the reducer pure."
    ],
    [
      "Derive the view",
      "`const visible = todos.filter(t => filter === 'all' || (filter === 'active' ? !t.done : t.done)); const left = todos.filter(t => !t.done).length;`",
      "No extra state to keep in sync."
    ],
    [
      "Toggle and delete accessibly",
      "A checkbox with `checked={t.done}` and an aria-label built from the todo text, such as 'Mark Buy milk as done', and a Delete button labelled 'Delete Buy milk'.",
      "Every row's controls have unique, meaningful names."
    ],
    [
      "Inline edit",
      "Track `editingId`. When editing, render an input with the text; on Enter or blur dispatch 'edited' (delete if empty), on Escape cancel. Focus the input when entering edit mode.",
      "Escape restoring the old text is a detail interviewers like."
    ],
    [
      "Filters, empty states and persistence",
      "Filter buttons with aria-pressed; messages like 'No completed todos'; `useReducer(reducer, [], () => JSON.parse(localStorage.getItem('todos') || '[]'))` and an effect that saves on change.",
      "Lazy initial state reads storage only once."
    ]
  ],
  detail: {
    gives: "A small but solid app: predictable state changes, correct keys, accessible controls and a clean structure you can extend.",
    not: "A reducer is not required for tiny state, but it pays off as soon as there are several kinds of change."
  },
  tables: [
    {
      at: 1,
      title: "Actions and their updates",
      head: ["Action", "New state"],
      rows: [
        ["added", "[...state, { id, text, done: false }]"],
        ["toggled", "map: flip done for matching id"],
        ["edited", "map: replace text for matching id"],
        ["deleted", "filter: remove matching id"],
        ["clearedCompleted", "filter: keep only !done"]
      ],
      note: "Always return new arrays and objects."
    }
  ],
  more: {
    1: {
      how: "Run the reducer without React:",
      lang: "js",
      code: "function todos(state, a) {\n  switch (a.type) {\n    case 'added': return [...state, { id: a.id, text: a.text, done: false }];\n    case 'toggled': return state.map((t) => (t.id === a.id ? { ...t, done: !t.done } : t));\n    case 'deleted': return state.filter((t) => t.id !== a.id);\n    default: return state;\n  }\n}\nlet s = [];\ns = todos(s, { type: 'added', id: 1, text: 'Buy milk' });\ns = todos(s, { type: 'added', id: 2, text: 'Call Ana' });\ns = todos(s, { type: 'toggled', id: 1 });\nconst left = s.filter((t) => !t.done).length;\nconsole.log(s.map((t) => (t.done ? '[x] ' : '[ ] ') + t.text).join(' | '), '|', left, 'left');",
      out: "[x] Buy milk | [ ] Call Ana | 1 left",
      see: "Each action returns a new array; the remaining count is derived."
    }
  },
  staff: [
    "Once you're comfortable with the basics, test the reducer as a pure function and add a couple of interaction tests for adding and editing.",
    "For server-backed todos, use optimistic updates with rollback, and keep ids stable between client and server.",
    "Virtualise very long lists, and avoid re-rendering every row by memoising rows keyed by id.",
    "Think about multi-tab sync: listen to the storage event to update when todos change in another tab."
  ],
  deeper: {
    titles: [
      "Testing the reducer",
      "Optimistic server sync",
      "Long lists and memoised rows",
      "Multi-tab sync with the storage event"
    ],
    next: ["refactor-form-usereducer", "virtual-dom-reconciliation-keys", "tabs-widget"]
  },
  practice: {
    title: "Feature checklist",
    after: 2,
    points: [
      ["Add", "Enter adds; empty ignored; input clears."],
      ["Edit", "Enter/blur save, Escape cancels."],
      ["Filter", "Counts and empty states correct."]
    ]
  },
  senior: {
    layers: {
      title: "Todo app bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Wrong item stays checked after delete", "Index used as key", "Stable id keys"],
        ["List does not update", "Mutating the array", "Return new arrays"],
        ["Filtered list out of date", "Stored separately", "Derive during render"],
        ["Enter does nothing", "No form", "Wrap input in a form"],
        ["Screen reader hears 'Delete' 10 times", "Generic button names", "aria-label with the todo text"]
      ],
      note: "Data shape first; derive the rest."
    },
    groups: [
      [
        "Pure reducer",
        [
          ["Do", "Return new state from state and action."],
          ["Do not", "Generate random ids or touch localStorage inside it."]
        ]
      ]
    ],
    measure: [
      "Reducer unit tests; keyboard-only walkthrough."
    ],
    code: {
      lang: "js",
      src: "const todos = [{ done: true }, { done: false }, { done: false }];\nconst filters = { all: () => true, active: (t) => !t.done, completed: (t) => t.done };\nconsole.log(Object.keys(filters).map((f) => f + ':' + todos.filter(filters[f]).length).join(' '));",
      see: "`all:3 active:2 completed:1`. Filters are just functions over the same array."
    },
    add: "A strong answer models todos and filter minimally, uses a pure reducer with immutable updates, stable ids, derived lists and counts, a form for adding, inline edit with Enter/Escape/blur, accessible names, and lazy-initialised persistence."
  },
  sources: [
    ["React Docs: Extracting State Logic into a Reducer", "https://react.dev/learn/extracting-state-logic-into-a-reducer"],
    ["React Docs: Rendering Lists (keys)", "https://react.dev/learn/rendering-lists"],
    ["MDN: crypto.randomUUID()", "https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID"]
  ],
  code: `import { useEffect, useReducer, useRef, useState } from 'react';

function todosReducer(state, action) {
  switch (action.type) {
    case 'added':   return [...state, { id: action.id, text: action.text, done: false }];
    case 'toggled': return state.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case 'edited':  return state.map((t) => (t.id === action.id ? { ...t, text: action.text } : t));
    case 'deleted': return state.filter((t) => t.id !== action.id);
    case 'clearedCompleted': return state.filter((t) => !t.done);
    default: return state;
  }
}

const load = () => JSON.parse(localStorage.getItem('todos') || '[]');

export function TodoApp() {
  const [todos, dispatch] = useReducer(todosReducer, [], load);   // lazy init
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => { localStorage.setItem('todos', JSON.stringify(todos)); }, [todos]);

  const visible = todos.filter((t) => filter === 'all' || (filter === 'active' ? !t.done : t.done));
  const left = todos.filter((t) => !t.done).length;

  function add(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    dispatch({ type: 'added', id: crypto.randomUUID(), text });   // id made outside the reducer
    setDraft('');
  }

  return (
    <section>
      <form onSubmit={add}>
        <label htmlFor="new-todo">New todo</label>
        <input id="new-todo" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit">Add</button>
      </form>

      <ul>
        {visible.map((t) => (
          <li key={t.id}>
            <input type="checkbox" checked={t.done}
              onChange={() => dispatch({ type: 'toggled', id: t.id })}
              aria-label={\`Mark \${t.text} as \${t.done ? 'not done' : 'done'}\`} />
            {editingId === t.id
              ? <EditInput todo={t} onDone={(text) => {
                  setEditingId(null);
                  if (text === null) return;                          // Escape: cancel
                  dispatch(text ? { type: 'edited', id: t.id, text } : { type: 'deleted', id: t.id });
                }} />
              : <span onDoubleClick={() => setEditingId(t.id)}>{t.text}</span>}
            <button type="button" onClick={() => setEditingId(t.id)} aria-label={\`Edit \${t.text}\`}>Edit</button>
            <button type="button" onClick={() => dispatch({ type: 'deleted', id: t.id })} aria-label={\`Delete \${t.text}\`}>×</button>
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p>Nothing here yet.</p>}

      <p aria-live="polite">{left} {left === 1 ? 'item' : 'items'} left</p>
      {['all', 'active', 'completed'].map((f) => (
        <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
      ))}
      <button type="button" onClick={() => dispatch({ type: 'clearedCompleted' })}>Clear completed</button>
    </section>
  );
}

function EditInput({ todo, onDone }) {
  const ref = useRef(null);
  const [value, setValue] = useState(todo.text);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <input ref={ref} value={value} aria-label={\`Edit \${todo.text}\`}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onDone(value.trim());
        if (e.key === 'Escape') onDone(null);
      }}
      onBlur={() => onDone(value.trim())} />
  );
}`,
  walk: [
    "`todosReducer` holds every rule and returns new arrays; ids are generated in the handler so the reducer stays pure.",
    "State is lazily initialised from localStorage and saved whenever todos change.",
    "The visible list and items-left count are derived during render.",
    "Adding uses a form, so Enter works, and empty text is ignored.",
    "Each row has a labelled checkbox, Edit and Delete buttons whose names include the todo text, and inline edit with Enter, blur and Escape.",
    "Filter buttons use aria-pressed, and a polite live region announces how many items are left."
  ],
  blocks: {
    main: ["jsx", "Todo app with reducer, derived filters, inline edit and persistence"],
    intro: "The reducer works without React, so test it directly:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Reducer in action",
        src: "function todos(state, a) {\n  switch (a.type) {\n    case 'added': return [...state, { id: a.id, text: a.text, done: false }];\n    case 'toggled': return state.map((t) => (t.id === a.id ? { ...t, done: !t.done } : t));\n    case 'deleted': return state.filter((t) => t.id !== a.id);\n    default: return state;\n  }\n}\nlet s = [];\ns = todos(s, { type: 'added', id: 1, text: 'Buy milk' });\ns = todos(s, { type: 'added', id: 2, text: 'Call Ana' });\ns = todos(s, { type: 'toggled', id: 1 });\nconst left = s.filter((t) => !t.done).length;\nconsole.log(s.map((t) => (t.done ? '[x] ' : '[ ] ') + t.text).join(' | '), '|', left, 'left');",
        out: "[x] Buy milk | [ ] Call Ana | 1 left",
        notes: [
          "Unit-testing reducers is fast and catches most logic bugs."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "total", label: "Todos", min: 0, max: 10, value: 5 },
      { id: "done", label: "Completed", min: 0, max: 10, value: 2 },
      { id: "filter", label: "Filter (0 all, 1 active, 2 completed)", min: 0, max: 2, value: 1 }
    ],
    run: v => {
      const done = Math.min(v.done, v.total);
      const shown = [v.total, v.total - done, done][v.filter];
      const name = ['all', 'active', 'completed'][v.filter];
      return shown === 0 ? `No ${name} todos — show an empty state.` : `Showing <b>${shown}</b> ${name} todos · ${v.total - done} left.`;
    }
  },
  exercises: [
    [
      "Keys",
      "After deleting the first todo, the second todo's checkbox shows the wrong state. Why?",
      "What is used as the key?",
      "The array index is used as the key, so React reuses elements for different todos. Use stable ids."
    ],
    [
      "Derived or stored?",
      "Should `visibleTodos` be in useState?",
      "Can it be computed?",
      "No. Compute it from todos and filter during render to avoid it going out of sync."
    ],
    [
      "Escape in edit mode",
      "What should Escape do while editing, and how?",
      "Cancel versus save.",
      "Cancel: leave edit mode without dispatching, so the original text remains."
    ]
  ],
  myths: [
    ["Index keys are fine for todos.", "They break when items are deleted or reordered."],
    ["A filtered copy should be stored in state.", "Derive it."],
    ["Reducers can generate ids.", "Keep reducers pure; generate ids in handlers."],
    ["Enter needs a keydown handler.", "A form submit handles it."],
    ["One 'Delete' label is enough.", "Include the todo text so each button is distinguishable."]
  ],
  mistakes: [
    "Mutating the todos array.",
    "Index keys.",
    "Duplicated derived state.",
    "No empty-text check.",
    "Unlabelled checkboxes and icon buttons."
  ],
  say: "I keep a single array of todos, each with an id, text and done flag, plus a filter value, and derive the visible list and items-left count during render. All changes go through a pure reducer with actions like added, toggled, edited, deleted and clearedCompleted, each returning a new array; ids come from crypto.randomUUID() in the event handler and are used as keys, never the index. Adding happens in a form so Enter submits, with trimmed text and empty values ignored. Each row has a labelled checkbox and Edit and Delete buttons named with the todo text; inline editing saves on Enter or blur, deletes if emptied, and Escape cancels. Filters are buttons with aria-pressed, a polite live region announces the count, and todos persist to localStorage with a lazy initial state and a save effect.",
  follow: [
    "Close with: minimal state, pure reducer, derived views, stable ids.",
    ["Why lazy initial state?", "So localStorage is read only once, not on every render."],
    ["How would you add drag-to-reorder?", "Store order in the array, use a drag library with keyboard support, and dispatch a 'moved' action."],
    ["How do you sync across tabs?", "Listen for the storage event and replace state when the todos key changes."],
    ["How would you test editing?", "Testing Library: double-click, type, press Enter, assert the new text; press Escape, assert the old text."]
  ],
  check: [
    ["Why use stable ids as keys?", "So React matches rows to the right todos when items are added, removed or reordered."],
    ["What should be derived rather than stored?", "The filtered list and the remaining count."]
  ],
  quiz: [
    ["Which hook centralises multiple kinds of state change?", "useReducer."],
    ["Where should ids be generated?", "In the event handler, not in the reducer."],
    ["What makes Enter add a todo without a key handler?", "Wrapping the input in a form."],
    ["How do you read localStorage only once?", "Lazy initial state (third argument to useReducer or a function in useState)."]
  ],
  keys: [
    "Todos array + filter; derive the rest.",
    "Pure reducer with immutable updates.",
    "Stable ids as keys.",
    "Form for adding, inline edit with Enter/Escape/blur, accessible names."
  ],
  moreKeys: [
    "Lazy init and save effect for persistence.",
    "Empty states for each filter."
  ],
  rule: "Store the minimum, change it in one place, derive what you show.",
  portal: {
    good: [
      "State: todos [{id,text,done}] + filter; derive visible list and items left; pure reducer (added/toggled/edited/deleted) returning new arrays.",
      "Stable ids (randomUUID) as keys; form submit for Enter; inline edit Enter/blur save, Escape cancel; labelled controls; lazy-init localStorage."
    ],
    code: {
      lang: "js",
      tags: ["react", "useReducer", "machine coding"],
      src: "case 'toggled': return state.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));"
    }
  }
});
