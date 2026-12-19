registerGuide("use-transition-deferred", {
  id: "use-transition-deferred",
  track: "modern-react",
  order: 2,
  level: "Medium",
  title: "useTransition and useDeferredValue: keeping typing responsive",
  replacesTitle: "What does `useTransition` do?",
  concepts: ["react", "concurrent rendering", "useTransition", "useDeferredValue", "performance"],
  goal: "You will be able to explain why typing into a search box can feel laggy when a big list re-renders on every key, what 'urgent' and 'non-urgent' updates mean in React, and how `useTransition` and `useDeferredValue` keep the input smooth while the slow part catches up.",
  expects: "The interviewer wants a clear mental model, not just the hook names. Explain urgent versus non-urgent updates, show which hook to use when you own the setter and which when you only receive a value, and say how they differ from debouncing.",
  ask: [
    "Why does typing lag when each key press filters a 20,000-item list?",
    "What does `startTransition` change about an update?",
    "When would you use `useDeferredValue` instead of `useTransition`?",
    "How are these different from debouncing the input?"
  ],
  words: [
    ["Urgent update", "An update the user expects to see immediately, such as the letter they just typed appearing in the input."],
    ["Non-urgent update (transition)", "An update that can wait a moment, such as the filtered results list. React can pause or restart it to stay responsive."],
    ["useTransition", "A hook that returns `[isPending, startTransition]`. State updates made inside `startTransition` are treated as non-urgent."],
    ["startTransition", "The function that marks the updates inside it as a transition, for example `startTransition(() => setQuery(text))`."],
    ["isPending", "True while a transition is still rendering in the background. Useful for showing a subtle loading hint."],
    ["useDeferredValue", "A hook that gives you a copy of a value that lags behind during busy moments: `const deferredQuery = useDeferredValue(query)`."],
    ["Interruptible rendering", "React can stop working on a transition render if a more urgent update arrives, then start again with the newest value."],
    ["Debounce", "Waiting a fixed time (for example 300 ms) after the last key press before doing work. Simple, but always adds that delay."],
    ["React.memo", "Wrapping a component so it skips re-rendering when its props have not changed. Needed for useDeferredValue to save work."],
    ["Main thread", "The single browser thread that runs JavaScript and handles input. If it is busy rendering, key presses wait."],
    ["Concurrent rendering", "React's ability to prepare more than one version of the UI and choose which to finish first."],
    ["Stale content", "Showing the previous results for a moment while new ones render, often dimmed to signal they are updating."]
  ],
  like: [
    "A restaurant with a fast counter and a slow kitchen",
    "When you order, the cashier repeats your order immediately (urgent). The kitchen then cooks it (non-urgent). If you change your order halfway, the kitchen throws away the old dish and starts the new one; the cashier never makes you wait.",
    [
      ["Typing in the input", "The cashier repeating your order straight away."],
      ["Filtering the big list in a transition", "The kitchen cooking, which can be restarted."],
      ["isPending", "A little 'your order is being prepared' light."],
      ["Debounce", "A kitchen that waits 300 ms after you stop talking before starting, even when it is not busy."]
    ]
  ],
  flow: [
    "1. Keep the input's own state urgent so each letter appears immediately",
    "2. Mark the expensive update as non-urgent (transition or deferred value)",
    "3. React renders the input first, then works on the list in the background",
    "4. If another key arrives, React drops the old list render and starts again",
    "5. Show the old results dimmed while `isPending` or the deferred value lags"
  ],
  who: ["urgent vs not", "startTransition", "useDeferredValue", "memo the slow part", "not debounce"],
  read: "Keep the input's state urgent and mark the expensive result as non-urgent. Use `useTransition` when you own the state update, and `useDeferredValue` when you only receive the value. React then keeps typing smooth and can restart the slow render when new keys arrive.",
  explain: [
    "Picture a search box above a list of 20,000 products. Every key press updates `query`, and the list filters and re-renders. If that render takes 150 ms, the browser cannot show the next letter until it finishes, so typing feels sticky. The problem is not the filtering itself, it is that React treats the input update and the list update as equally urgent and does them together.",
    "React 18 introduced a way to say 'this part can wait'. With `useTransition` you get `startTransition`, and any state update inside it becomes a transition: low priority and interruptible. You keep two pieces of state, the text in the input (updated normally, so it is instant) and the query used for filtering (updated inside `startTransition`). React shows the new letter immediately, then renders the filtered list in the background. If you type another letter before it finishes, React throws that half-done render away and starts again with the newest query. `isPending` tells you a transition is in progress, so you can dim the old results.",
    "`useDeferredValue` solves the same problem from the other side. Sometimes you do not own the state update, for example a list component receives `query` as a prop. Then you write `const deferredQuery = useDeferredValue(query)` and render the slow list with `deferredQuery`. During busy moments it lags behind the real value, so the input stays responsive. For this to save work, the slow list should be wrapped in `React.memo`, so it only re-renders when the deferred value actually changes. Unlike debouncing, there is no fixed delay: on a fast laptop the list updates almost instantly, and on a slow phone React simply waits until it has time."
  ],
  steps: [
    [
      "Confirm the lag and find the slow render",
      "Type quickly in the search box with DevTools CPU throttling at 4x, and record a React Profiler session. If the list component takes more than about 50 ms per render, it is blocking typing.",
      "Measure first: if the list is cheap, you do not need these hooks at all."
    ],
    [
      "Split urgent and non-urgent state",
      "Keep `text` for the input (`value={text}`, updated normally on change) and a separate `query` used for filtering. The input must stay urgent, because a controlled input that updates late feels broken.",
      "Why: React can only prioritise updates that are separate. One piece of state cannot be both instant and deferred."
    ],
    [
      "Wrap the expensive update in startTransition",
      "`const [isPending, startTransition] = useTransition();` then in `onChange`: `setText(e.target.value); startTransition(() => setQuery(e.target.value));`.",
      "React now renders the input immediately and prepares the filtered list in the background, restarting if more keys arrive."
    ],
    [
      "Show that results are updating",
      "Use `isPending` to dim the list slightly or show a small spinner: `<div style={{ opacity: isPending ? 0.6 : 1 }}>`. Users see the old results while new ones are prepared, which feels much better than a frozen input.",
      "Avoid replacing the whole list with a big spinner; that causes flicker on fast devices."
    ],
    [
      "Use useDeferredValue when you only have the value",
      "In a component that receives `query` as a prop: `const deferredQuery = useDeferredValue(query); const isStale = query !== deferredQuery;` and render `<ResultsList query={deferredQuery} />`, where `ResultsList` is wrapped in `memo`.",
      "Without `memo`, the list re-renders anyway whenever the parent renders, and you save nothing."
    ],
    [
      "Choose between transition, deferred value and debounce",
      "Use transitions or deferred values for expensive rendering. Use debouncing (or both) when the cost is network requests, because transitions do not reduce how many requests you send. For huge lists, virtualisation reduces the render cost itself.",
      "In React 19, `startTransition` also accepts async functions (Actions), which is how forms show pending states."
    ]
  ],
  detail: {
    gives: "An input that responds to every key immediately, with results that catch up as fast as the device allows, and no fixed artificial delay.",
    not: "These hooks do not make slow rendering faster. They schedule it better. If a single render takes 2 seconds, fix the render (memoisation, virtualisation) as well."
  },
  tables: [
    {
      at: 3,
      title: "Which tool for which problem",
      head: ["Tool", "Use when", "Does not help with"],
      rows: [
        ["useTransition", "You own the state setter for the slow update", "Number of network requests"],
        ["useDeferredValue", "You receive the value as a prop or from a hook", "Renders not wrapped in memo"],
        ["Debounce", "Each change triggers a network request", "Adds a delay even on fast devices"],
        ["Virtualisation", "The list itself is huge", "Slow per-item calculations"]
      ],
      note: "They combine well: deferred rendering for the list, debounced requests for the server."
    },
    {
      at: 6,
      title: "Transition versus debounce",
      head: ["Property", "startTransition / useDeferredValue", "Debounce 300 ms"],
      rows: [
        ["Delay on a fast device", "Almost none", "Always 300 ms"],
        ["On a slow device", "Waits until React has time", "Still 300 ms, then may block"],
        ["Interruptible", "Yes, restarts with newest value", "No, the render runs to completion"],
        ["Reduces network calls", "No", "Yes"]
      ],
      note: "Say this table out loud in an interview; it is the most common follow-up."
    }
  ],
  more: {
    2: {
      how: "See how much work one key press triggers when the list is filtered on every change:",
      lang: "js",
      code: "const products = Array.from({ length: 20000 }, (_, i) => ({ name: i % 2 ? 'laptop ' + i : 'phone ' + i }));\nconst query = 'laptop 1999';\nconst matches = products.filter((p) => p.name.includes(query));\nconsole.log('items checked per keystroke:', products.length);\nconsole.log('matches:', matches.length);",
      out: "items checked per keystroke: 20000\nmatches: 6",
      see: "Filtering is quick, but rendering thousands of result rows is what blocks typing. That render is what you mark as non-urgent."
    }
  },
  staff: [
    "Once you're comfortable with the hooks, explain the limits: transitions help rendering cost, not long synchronous JavaScript. A 500 ms loop inside an event handler still blocks; move it to a Web Worker or split it up.",
    "Combine strategies deliberately: deferred rendering for the visible list, debounced fetching for server search, and virtualisation when the list is long, measured with INP in the field.",
    "In React 19, transitions power Actions: `startTransition(async () => { await save(); })` gives you `isPending` for async work and integrates with `useOptimistic`.",
    "Watch for misuse: wrapping a controlled input's own value in a transition makes typing lag, and using transitions for state that drives a modal opening makes the UI feel unresponsive."
  ],
  deeper: {
    titles: [
      "Transitions do not fix long synchronous JavaScript",
      "Combining deferred rendering, debounced fetching and virtualisation",
      "Async transitions and Actions in React 19",
      "Updates that must never be transitions"
    ],
    next: ["inp-5000-filter-optimization", "memo-usememo-usecallback", "virtualisation"]
  },
  practice: {
    title: "Fix a laggy search in three moves",
    after: 3,
    points: [
      ["Split state", "`text` for the input, `query` for the list."],
      ["Transition", "`startTransition(() => setQuery(value))`."],
      ["Feedback", "Dim results while `isPending`."]
    ]
  },
  senior: {
    layers: {
      title: "Laggy input diagnosis",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Letters appear late", "List renders with every key, same priority as input", "Transition or deferred value for the list"],
        ["useDeferredValue changed nothing", "Slow child not memoised", "Wrap it in `React.memo`"],
        ["Typing lags even with a transition", "Input value itself set inside the transition", "Keep the input's state urgent"],
        ["Too many API calls", "Transitions do not reduce requests", "Debounce the fetch"],
        ["Still slow on phones", "Each render is very expensive", "Virtualise or optimise the list"]
      ],
      note: "Transitions change when work happens, not how much work there is."
    },
    groups: [
      [
        "Picking the hook",
        [
          ["I call the setter", "useTransition."],
          ["I receive the value", "useDeferredValue plus memo on the slow child."]
        ]
      ]
    ],
    measure: [
      "INP on the search page, before and after.",
      "React Profiler: input renders should stay short while list renders happen separately."
    ],
    code: {
      lang: "js",
      src: "const query = 'lapt';\nconst deferredQuery = 'lap';\nconsole.log(query !== deferredQuery ? 'showing stale results (dimmed)' : 'results up to date');",
      see: "`showing stale results (dimmed)`. Comparing the value with its deferred copy tells you the list is catching up."
    },
    add: "A strong answer separates urgent and non-urgent state, picks useTransition or useDeferredValue depending on who owns the update, memoises the slow part, shows pending feedback, and explains how this differs from debouncing and when to combine them."
  },
  sources: [
    ["React Docs: useTransition", "https://react.dev/reference/react/useTransition"],
    ["React Docs: useDeferredValue", "https://react.dev/reference/react/useDeferredValue"],
    ["web.dev: Interaction to Next Paint (INP)", "https://web.dev/articles/inp"]
  ],
  code: `import { memo, useDeferredValue, useState, useTransition } from 'react';

// Option A: you own the state, so use useTransition
export function ProductSearch({ products }) {
  const [text, setText] = useState('');    // urgent: what the input shows
  const [query, setQuery] = useState('');  // non-urgent: what the list uses
  const [isPending, startTransition] = useTransition();

  function handleChange(e) {
    setText(e.target.value);                         // shows the letter now
    startTransition(() => setQuery(e.target.value)); // list can wait
  }

  return (
    <>
      <input value={text} onChange={handleChange} placeholder="Search" />
      <div style={{ opacity: isPending ? 0.6 : 1 }}>
        <ResultsList products={products} query={query} />
      </div>
    </>
  );
}

// Option B: you only receive the value, so use useDeferredValue
export function Results({ products, query }) {
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;
  return (
    <div style={{ opacity: isStale ? 0.6 : 1 }}>
      <ResultsList products={products} query={deferredQuery} />
    </div>
  );
}

// memo is what lets the deferred value skip work
const ResultsList = memo(function ResultsList({ products, query }) {
  const q = query.toLowerCase();
  const visible = products.filter((p) => p.name.toLowerCase().includes(q));
  return <ul>{visible.map((p) => <li key={p.id}>{p.name}</li>)}</ul>;
});`,
  walk: [
    "In Option A, `text` updates normally so the input never lags, and `query` updates inside `startTransition` so the list render is low priority.",
    "`isPending` dims the results while React prepares the new list, which tells the user something is happening without hiding the old results.",
    "In Option B, the component receives `query` and creates `deferredQuery`, which lags behind during busy moments.",
    "Comparing `query` with `deferredQuery` shows whether the list is stale, so it can be dimmed in the same way.",
    "`ResultsList` is wrapped in `memo`, so it only re-renders when its props change. Without it, deferring the value would save nothing."
  ],
  blocks: {
    main: ["jsx", "useTransition when you own the state, useDeferredValue when you receive it"],
    intro: "The most common mistake, shown side by side with the fix:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Do not put the input's own value in a transition",
        src: "// WRONG: the input itself now updates late, typing feels broken\nconst onChange = (e) => startTransition(() => setText(e.target.value));\n<input value={text} onChange={onChange} />\n\n// RIGHT: input urgent, list non-urgent\nconst onChange = (e) => {\n  setText(e.target.value);\n  startTransition(() => setQuery(e.target.value));\n};",
        notes: [
          "Two pieces of state let React give them different priorities."
        ]
      },
      {
        lang: "js",
        title: "How much work one key press can trigger",
        src: "const products = Array.from({ length: 20000 }, (_, i) => ({ name: i % 2 ? 'laptop ' + i : 'phone ' + i }));\nconst query = 'laptop 1999';\nconst matches = products.filter((p) => p.name.includes(query));\nconsole.log('items checked per keystroke:', products.length);\nconsole.log('matches:', matches.length);",
        out: "items checked per keystroke: 20000\nmatches: 6",
        notes: [
          "With an empty or short query, thousands of rows match and must render, which is the slow part."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "cost", label: "List render time (ms)", min: 10, max: 300, value: 150 },
      { id: "mode", label: "Mode (0 = plain, 1 = transition, 2 = debounce 300 ms)", min: 0, max: 2, value: 0 }
    ],
    run: v => {
      if (v.mode === 0) {
        const lag = v.cost;
        return `<b style='color:${lag > 50 ? '#f87171' : '#4ade80'}'>Each letter appears after about ${lag} ms.</b> The list blocks the input.`;
      }
      if (v.mode === 1) {
        return `<b style='color:#4ade80'>Letters appear immediately.</b> Results follow after about ${v.cost} ms, and half-done renders are thrown away when you keep typing.`;
      }
      return `<b style='color:#facc15'>Letters appear immediately,</b> but results always wait at least 300 ms, then the ${v.cost} ms render can still block the next key.`;
    }
  },
  exercises: [
    [
      "Which hook?",
      "A `ResultsChart` component receives `filters` as a prop from a parent you cannot change, and renders slowly. Which hook do you use?",
      "Do you own the setter?",
      "useDeferredValue: `const deferredFilters = useDeferredValue(filters)`, render the chart with it, and wrap the chart in memo."
    ],
    [
      "Why is it still laggy?",
      "A developer wrapped `setText` (the input's value) in startTransition and typing got worse. Why?",
      "Which update must be urgent?",
      "The input's own value must be urgent. Keep `setText` outside the transition and put only the list's query inside."
    ],
    [
      "Transition or debounce?",
      "Every key press sends a search request to the server. Will startTransition reduce the number of requests?",
      "What does a transition change?",
      "No. Transitions change render priority, not how often code runs. Debounce the request, and optionally defer the rendering of results."
    ]
  ],
  myths: [
    ["useTransition makes rendering faster.", "It makes rendering interruptible and lower priority. The total work is the same."],
    ["useDeferredValue is just a debounce.", "It has no fixed delay and adapts to the device; it also lets React drop outdated renders."],
    ["You can put the input's value in a transition.", "Controlled input values must stay urgent, or typing lags."],
    ["useDeferredValue works without memo.", "If the slow child re-renders with the parent anyway, deferring the value saves nothing."],
    ["Transitions reduce network requests.", "They do not. Debounce or cancel requests for that."]
  ],
  mistakes: [
    "Using one piece of state for both the input and the list.",
    "Forgetting `memo` on the component that uses the deferred value.",
    "Replacing results with a full-page spinner while pending.",
    "Expecting transitions to fix a slow synchronous loop in an event handler.",
    "Reaching for these hooks before measuring whether the render is actually slow."
  ],
  say: "Typing lags when a big list re-renders on every key, because React treats the input update and the list update as equally urgent. useTransition and useDeferredValue let me mark the list as non-urgent. With useTransition I keep two pieces of state: the input text, updated normally so letters appear immediately, and the query, updated inside startTransition. React renders the input first, prepares the list in the background, and throws away half-done renders when more keys arrive; isPending lets me dim the old results. When I only receive the value, I use useDeferredValue and render the slow child, wrapped in memo, with the deferred copy. Unlike debouncing there is no fixed delay, so fast devices update almost instantly, but these hooks do not reduce network requests, so I still debounce fetching and virtualise very long lists.",
  follow: [
    "End with the principle: urgent updates first, expensive updates when React has time.",
    ["Can you use useTransition outside a component?", "Yes, React exports a standalone `startTransition` function, but it does not give you `isPending`."],
    ["What happens to a transition when an urgent update arrives?", "React pauses or discards the in-progress transition render, handles the urgent update, then restarts the transition with the latest state."],
    ["Can startTransition take an async function?", "In React 19, yes. Those are Actions, and isPending stays true until the async work finishes."],
    ["Does useDeferredValue take an initial value?", "In React 19 it accepts an optional second argument used for the first render, so the slow part can render in the background immediately."]
  ],
  check: [
    ["What does startTransition do to the updates inside it?", "Marks them as non-urgent and interruptible."],
    ["When should you use useDeferredValue instead of useTransition?", "When you receive the value (prop or hook result) and do not control its setter."]
  ],
  quiz: [
    ["What does useTransition return?", "`[isPending, startTransition]`."],
    ["Why wrap the slow child in memo when using useDeferredValue?", "So it skips re-rendering until the deferred value actually changes."],
    ["Do transitions reduce the number of API calls?", "No; use debouncing for that."],
    ["Which update must stay urgent in a search box?", "The input's own value."]
  ],
  keys: [
    "Keep the input urgent; mark the expensive list update as non-urgent.",
    "useTransition when you own the setter; useDeferredValue when you receive the value.",
    "Memoise the slow component so deferring actually saves work.",
    "These schedule work better; they do not reduce it or cut network calls."
  ],
  moreKeys: [
    "Show stale results dimmed while pending.",
    "Combine with debounced fetching and virtualisation when needed."
  ],
  rule: "Type now, render the heavy part when React has time.",
  portal: {
    good: [
      "Split input text (urgent) from list query (startTransition); show isPending by dimming results.",
      "useDeferredValue when you only receive the value, with the slow child in memo; unlike debounce there is no fixed delay."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "useTransition", "performance"],
      src: "setText(value);\nstartTransition(() => setQuery(value));"
    }
  }
});
