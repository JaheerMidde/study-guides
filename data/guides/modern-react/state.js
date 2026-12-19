registerGuide("state", {
  id: "state",
  track: "modern-react",
  order: 1,
  level: "Easy",
  title: "Why did my state not update immediately?",
  concepts: ["react", "state management", "rendering", "useState"],
  goal: "You will be able to explain why `console.log(count)` right after `setCount(count + 1)` still shows the old number, describe state as a snapshot that belongs to one render, and choose between passing a value and passing an updater function to a setter.",
  expects: "This is a classic beginner question that tests your mental model of rendering. Saying 'setState is async' is only half an answer and is not quite accurate. The stronger answer: each render has its own fixed state values, the setter asks React for a future render, and the updater form is how you build on the latest queued value.",
  ask: [
    "Why does logging state right after setting it show the old value?",
    "Why does calling `setCount(count + 1)` three times only add one?",
    "When do you need the updater form `setCount(c => c + 1)`?",
    "Why must you never change state objects or arrays directly?"
  ],
  words: [
    ["Component", "A JavaScript function that returns what a piece of the screen should look like."],
    ["Render", "React calling your component function to work out what the screen should show. Every state change causes a new render."],
    ["State", "Data a component remembers between renders, created with `const [count, setCount] = useState(0)`."],
    ["Setter", "The function from `useState`, such as `setCount`. It does not change the variable; it asks React to render again with a new value."],
    ["Snapshot", "The fixed value of state during one render. Inside that render, `count` never changes, just like a photo."],
    ["Queue", "React's list of requested state updates. They are applied together before the next render."],
    ["Batching", "React grouping several state updates from the same event into one render, so the screen updates once instead of three times."],
    ["Updater function", "Passing a function to the setter, such as `setCount(c => c + 1)`. React calls it with the latest queued value."],
    ["Closure", "A function remembering the variables from where it was created. Event handlers remember the `count` from the render they belong to."],
    ["Mutation", "Changing an existing object or array in place, such as `items.push(x)`, instead of making a new one."],
    ["Immutable update", "Making a new object or array with the change, such as `[...items, x]`, so React can see that something changed."],
    ["Re-render", "React running the component again with the new state and updating only the parts of the page that changed."]
  ],
  like: [
    "Photos of a whiteboard",
    "Imagine every render takes a photo of a whiteboard, and your code can only look at the photo. Writing on the board (calling the setter) does not change the photo you are holding. You see the new value in the next photo.",
    [
      ["State during a render", "The photo. It never changes while you look at it."],
      ["Calling `setCount(5)`", "Leaving a note: 'please write 5 on the board'."],
      ["Calling `setCount(c => c + 1)`", "Leaving a note: 'add one to whatever is on the board by then'."],
      ["The next render", "A new photo that shows the updated board."]
    ]
  ],
  flow: [
    "1. A click runs your event handler with the current render's `count`",
    "2. Each setter call adds an update to React's queue",
    "3. The handler finishes; `count` in it never changed",
    "4. React applies the queued updates in order",
    "5. React renders once with the new state"
  ],
  who: ["snapshot", "setter asks", "batching", "updater function", "no mutation"],
  read: "State is a snapshot for one render. Calling a setter queues a change for the next render, so code in the current handler still sees the old value. Use `setX(prev => ...)` when the new value depends on the previous one, and always create new objects and arrays instead of changing them.",
  explain: [
    "Start with what a render is. React calls your component function, and that call reads `count` from state, say 0. Everything created during that call, including your click handler, sees `count` as 0. When you call `setCount(count + 1)`, you are not changing that variable. You are asking React: next time you render, please use 1. Your handler keeps running with its own `count`, still 0, so `console.log(count)` prints 0. It is less about being 'async' and more that each render has fixed values, like a photo.",
    "This also explains the famous 'three calls add only one' surprise. `setCount(count + 1)` three times in one handler is really `setCount(0 + 1)` three times, so React queues 'set to 1' three times and ends at 1. React batches them into one render. If you want each update to build on the previous one, pass a function: `setCount(c => c + 1)`. React runs these functions in order, giving each one the latest value from the queue, so three calls give 3.",
    "Finally, React decides whether state changed by comparing the old and new value with `Object.is`. If you change an array in place with `items.push(x)` and then call `setItems(items)`, it is the same array, so React may skip the render and the screen does not update. Always make a new value: `setItems([...items, x])` or `setUser({ ...user, name: 'Ana' })`. If you need the new value straight away in the same handler, calculate it into a local variable first and use that."
  ],
  steps: [
    [
      "See the snapshot for yourself",
      "Write a button that calls `setCount(count + 1)` and then `console.log(count)`. Click it and watch the console print the old value while the screen shows the new one.",
      "Why: seeing it once is better than memorising the rule. The log belongs to the old render; the screen belongs to the new one."
    ],
    [
      "Use a local variable when you need the new value now",
      "Write `const next = count + 1; setCount(next); console.log(next); sendAnalytics(next);`. You calculate the value once and use it everywhere in the handler.",
      "This is the simplest fix for 'I need the updated value right away'."
    ],
    [
      "Use the updater form when the next value depends on the previous one",
      "Replace `setCount(count + 1)` with `setCount(c => c + 1)` whenever you increment, toggle (`setOpen(o => !o)`), or update inside timers and async code.",
      "The updater always receives the latest queued value, so it is correct even when several updates happen together or the handler's `count` is out of date."
    ],
    [
      "Update objects and arrays immutably",
      "Add: `setItems(prev => [...prev, newItem])`. Remove: `setItems(prev => prev.filter(i => i.id !== id))`. Change a field: `setUser(prev => ({ ...prev, name }))`.",
      "React compares references. A new array or object tells React something changed; a mutated one can look unchanged."
    ],
    [
      "Use useEffect only to react to a change, not to read it",
      "If something must happen after state changes and the screen updates, such as saving to localStorage, put it in `useEffect(() => { ... }, [count])`. Do not add an effect just to log the new value; log it in the next render or use the local variable.",
      "Most 'I need the new state' problems are solved by computing the value in the handler, not by adding effects."
    ],
    [
      "Explain batching",
      "Since React 18, updates from clicks, timeouts, promises and native event handlers are all batched into one render. That is why three setter calls cause one render, not three.",
      "In an interview, say: setters queue updates, React batches them, and the component renders once with the final value."
    ]
  ],
  detail: {
    gives: "Predictable components: you know exactly which value your code sees, why the screen updates once, and how to build on previous state safely.",
    not: "The updater form does not make the new value appear in the current handler. `count` in this render stays the same no matter which form you use."
  },
  tables: [
    {
      at: 3,
      title: "Value versus updater function",
      head: ["Code in one click handler", "Queued updates", "Result"],
      rows: [
        ["`setCount(count + 1)` three times (count is 0)", "set to 1, set to 1, set to 1", "1"],
        ["`setCount(c => c + 1)` three times", "0→1, 1→2, 2→3", "3"],
        ["`setCount(5); setCount(c => c + 1)`", "set to 5, then 5→6", "6"],
        ["`setCount(c => c + 1); setCount(10)`", "0→1, then set to 10", "10"]
      ],
      note: "React applies the queue in order. A plain value replaces whatever is there; a function builds on it."
    },
    {
      at: 4,
      title: "Mutating versus immutable updates",
      head: ["Goal", "Wrong (mutation)", "Right (new value)"],
      rows: [
        ["Add an item", "`items.push(x); setItems(items)`", "`setItems(prev => [...prev, x])`"],
        ["Remove an item", "`items.splice(i, 1)`", "`setItems(prev => prev.filter(it => it.id !== id))`"],
        ["Change a field", "`user.name = 'Ana'`", "`setUser(prev => ({ ...prev, name: 'Ana' }))`"]
      ],
      note: "A mutated array is still the same array, so React can decide nothing changed."
    }
  ],
  more: {
    4: {
      how: "See why a mutated array looks unchanged to React, which compares with Object.is:",
      lang: "js",
      code: "const items = ['a'];\nconst mutated = items;\nmutated.push('b');\nconsole.log('mutated looks changed?', !Object.is(items, mutated));\nconst copy = [...items, 'c'];\nconsole.log('new array looks changed?', !Object.is(items, copy));",
      out: "mutated looks changed? false\nnew array looks changed? true",
      see: "The pushed array is the same object, so React sees no change. The spread copy is a new object."
    }
  },
  staff: [
    "Once you're comfortable with snapshots, use them to explain stale closures: a `setInterval` created in the first render keeps that render's values forever unless you use the updater form or a ref.",
    "Prefer deriving values during render (`const total = items.length`) over storing them in extra state. Fewer pieces of state means fewer chances for them to disagree.",
    "When state transitions get complex (several related fields changing together), move to `useReducer`, where every change is a named action applied to the previous state.",
    "Explain that React may render a component more than once (for example in StrictMode in development), which is why updater functions and render code must be pure."
  ],
  deeper: {
    titles: [
      "Snapshots explain stale closures in timers",
      "Derive values instead of storing extra state",
      "When to move from useState to useReducer",
      "Why updater functions must be pure"
    ],
    next: ["stale-closure-countdown", "refactor-form-usereducer", "strictmode-double-effects"]
  },
  practice: {
    title: "Predict the number",
    after: 3,
    points: [
      ["`setCount(count + 1)` ×3", "Result 1: each call uses the same snapshot."],
      ["`setCount(c => c + 1)` ×3", "Result 3: each call builds on the previous."],
      ["`setCount(5); setCount(c => c + 1)`", "Result 6: a value, then a function."]
    ]
  },
  senior: {
    layers: {
      title: "State surprises and their causes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Log shows old value", "Log reads this render's snapshot", "Use a local variable for the new value"],
        ["Three increments add one", "All use the same snapshot value", "Updater function `c => c + 1`"],
        ["Screen does not update", "Object or array mutated in place", "Create a new object or array"],
        ["Timer always uses the first value", "Closure from the first render", "Updater function or a ref"],
        ["Two pieces of state disagree", "Duplicated or derived state", "Derive during render, or useReducer"]
      ],
      note: "All five come from the same idea: each render has its own fixed values."
    },
    groups: [
      [
        "What 'async' really means here",
        [
          ["Not a promise", "`setCount` returns nothing to await; you cannot `await setCount(...)`."],
          ["Deferred render", "React applies the update and re-renders after your handler finishes."]
        ]
      ]
    ],
    measure: [
      "React DevTools Profiler shows one render per click when updates are batched."
    ],
    code: {
      lang: "js",
      src: "let count = 0;\nconst queue = [(c) => c + 1, (c) => c + 1, (c) => c + 1];\ncount = queue.reduce((value, update) => update(value), count);\nconsole.log('after one render:', count);",
      see: "`after one render: 3`. React runs each updater function on the result of the previous one."
    },
    add: "A strong answer explains state as a per-render snapshot, setters as requests for a future render, batching, the updater form for dependent updates, immutable updates for objects and arrays, and links it to stale closures and pure render code."
  },
  sources: [
    ["React Docs: State as a Snapshot", "https://react.dev/learn/state-as-a-snapshot"],
    ["React Docs: Queueing a Series of State Updates", "https://react.dev/learn/queueing-a-series-of-state-updates"],
    ["React Docs: Updating Objects in State", "https://react.dev/learn/updating-objects-in-state"]
  ],
  code: `import { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);

  function handleClickWrong() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);       // all three mean "set to 0 + 1"
    console.log(count);        // still 0: this render's snapshot
  }

  function handleClickRight() {
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);    // each builds on the previous: +3
  }

  function handleSave() {
    const next = count + 1;    // need the new value now? compute it
    setCount(next);
    console.log('saving', next);
  }

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={handleClickWrong}>+3 (wrong)</button>
      <button onClick={handleClickRight}>+3 (right)</button>
      <button onClick={handleSave}>+1 and save</button>
    </div>
  );
}

export function TodoList() {
  const [items, setItems] = useState([]);
  // Always a NEW array, never items.push(...)
  const add = (text) => setItems((prev) => [...prev, { id: crypto.randomUUID(), text }]);
  const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
  return null;
}`,
  walk: [
    "`handleClickWrong` reads `count` from this render (0) three times, so it queues 'set to 1' three times. The log prints 0 because the snapshot does not change.",
    "`handleClickRight` passes functions. React runs them in order on the latest value, so the count goes up by 3.",
    "`handleSave` computes `next` once and uses it for both the setter and the log, which is the simplest way to use the new value straight away.",
    "`TodoList` always creates a new array with spread or `filter`, so React sees a new reference and re-renders."
  ],
  blocks: {
    main: ["jsx", "Snapshot, updater functions and immutable updates"],
    intro: "This small model imitates React's update queue, so you can see both results:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Values versus updater functions in the queue",
        src: "// What React does with a queue of updates (simplified)\nconst apply = (start, queue) =>\n  queue.reduce((s, u) => (typeof u === 'function' ? u(s) : u), start);\n\nconst count = 0; // this render's snapshot\nconsole.log('three values:', apply(count, [count + 1, count + 1, count + 1]));\nconsole.log('three updaters:', apply(count, [(c) => c + 1, (c) => c + 1, (c) => c + 1]));\nconsole.log('value then updater:', apply(count, [5, (c) => c + 1]));",
        out: "three values: 1\nthree updaters: 3\nvalue then updater: 6",
        notes: [
          "A plain value replaces whatever is in the queue so far; a function builds on it."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "calls", label: "Setter calls in one click", min: 1, max: 5, value: 3 },
      { id: "updater", label: "Use updater function (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const result = v.updater ? v.calls : 1;
      const colour = result === v.calls ? '#4ade80' : '#f87171';
      return `Count goes from 0 to <b style='color:${colour}'>${result}</b> after ${v.calls} call${v.calls === 1 ? '' : 's'}, in one render.<br>` +
        `<code>console.log(count)</code> inside the handler still prints <b>0</b> either way.`;
    }
  },
  exercises: [
    [
      "Predict the output",
      "`count` is 0. A handler runs `setCount(count + 1); console.log(count);`. What is logged, and what does the screen show?",
      "Which render does the log belong to?",
      "It logs 0, because `count` is this render's snapshot. The screen shows 1 after React re-renders."
    ],
    [
      "Fix the triple increment",
      "A button should add 3 with three calls to `setCount(count + 1)`, but adds 1. Fix it without changing to a single call.",
      "Each call needs the latest value.",
      "Use `setCount(c => c + 1)` three times. Each updater receives the result of the previous one."
    ],
    [
      "Why does the list not update?",
      "`items.push(newItem); setItems(items);` does not update the screen. Why, and what is the fix?",
      "Is it a new array?",
      "It is the same array, so React sees no change. Use `setItems(prev => [...prev, newItem])`."
    ]
  ],
  myths: [
    ["setState is a promise you can await.", "Setters return nothing. You cannot await them; React re-renders after the handler finishes."],
    ["The state variable changes as soon as you call the setter.", "It stays the same for the rest of this render. The new value appears in the next render."],
    ["Calling the setter three times causes three renders.", "React batches updates from the same event into one render."],
    ["Mutating an array and calling the setter is fine.", "React compares references; a mutated array is the same reference and may not re-render."],
    ["You need useEffect to get the latest state.", "Usually you just compute the new value in the handler and use that."]
  ],
  mistakes: [
    "Logging state right after setting it and thinking the setter failed.",
    "Using `setCount(count + 1)` repeatedly instead of the updater form.",
    "Pushing to or editing state arrays and objects directly.",
    "Adding a useEffect just to read the new value.",
    "Storing values in state that can be calculated from other state."
  ],
  say: "State in React is a snapshot for one render. When I call a setter, I am not changing the variable I am holding; I am asking React to render again with a new value. So code in the same handler still sees the old value, which is why a console.log right after setCount shows the old number. React queues the updates and batches them into a single render. If the next value depends on the previous one, I use the updater form, setCount(c => c + 1), because React passes each updater the latest queued value; three plain setCount(count + 1) calls add only one. If I need the new value immediately, I compute it into a local variable. And I always update objects and arrays immutably, because React compares references with Object.is, so a mutated array can look unchanged.",
  follow: [
    "Finish with the one-sentence model: each render has its own fixed state; setters schedule the next render.",
    ["Does batching apply inside setTimeout and promises?", "Yes, since React 18 updates are batched everywhere, not only in React event handlers."],
    ["How do you read the latest value inside a setInterval?", "Use the updater form for updates, or keep the latest value in a ref."],
    ["What is flushSync?", "A rarely needed function that forces React to apply updates immediately, for example before measuring the DOM. Avoid it in normal code."],
    ["Why can React render a component twice in development?", "StrictMode double-invokes render to help catch impure code. Pure render and updater functions are unaffected."]
  ],
  check: [
    ["Why does `console.log(count)` after `setCount(count + 1)` show the old value?", "`count` is the snapshot for the current render; the new value appears in the next render."],
    ["What does `setCount(c => c + 1)` do differently?", "React calls the function with the latest queued value, so repeated calls build on each other."]
  ],
  quiz: [
    ["`count` is 0. What is the result of `setCount(count + 1)` three times?", "1."],
    ["What is the result of `setCount(5); setCount(c => c + 1)`?", "6."],
    ["How does React decide whether state changed?", "It compares old and new values with `Object.is`."],
    ["What is the correct way to add an item to a state array?", "`setItems(prev => [...prev, item])`."]
  ],
  keys: [
    "State is a snapshot for one render; it does not change inside that render.",
    "Setters queue updates; React batches them into one render.",
    "Use the updater form when the next value depends on the previous one.",
    "Never mutate state; create new objects and arrays."
  ],
  moreKeys: [
    "Need the new value now? Compute it in a local variable.",
    "Derive values during render instead of storing extra state."
  ],
  rule: "Each render is a photo; setters order the next photo.",
  portal: {
    good: [
      "State is a snapshot per render; setters queue a re-render, so the current handler still sees the old value.",
      "Use `setX(prev => ...)` for dependent updates, compute local values when needed now, and update immutably."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "state", "useState"],
      src: "setCount((c) => c + 1);\nsetCount((c) => c + 1); // +2, not +1"
    }
  }
});
