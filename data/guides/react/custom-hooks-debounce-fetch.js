registerGuide("custom-hooks-debounce-fetch", {
  id: "custom-hooks-debounce-fetch",
  track: "react",
  order: 14,
  level: "Medium",
  title: "Write custom hooks: useDebouncedValue and a small, correct useFetch",
  concepts: ["react", "hooks", "async", "patterns"],
  goal: "You will be able to write two clean custom hooks from memory: `useDebouncedValue(value, delay)` (with timer cleanup and instant initial value) and a small, race-free `useFetch(url)` (discriminated status union, `AbortController`, `res.ok`, `signal.aborted` guard, and `url === null` skipping). The running example is a product search box at `books.example/search`.",
  verified: "2026-12-20",
  expects: "This is a live-coding filter for React fluency. A weak answer forgets `clearTimeout` cleanup, skips `AbortController`, or puts an inline `options` object into `useEffect` deps and triggers an infinite fetch loop. A strong candidate designs clean hook APIs, skips cleanly via `url === null` without breaking Rules of Hooks, prevents impossible states with a status union, and knows when to graduate to TanStack Query.",
  ask: [
    "Implement `useDebouncedValue(value, delay)` cleanly in React.",
    "Implement a small, race-free `useFetch(url)` hook handling loading, error, data, and `url = null`.",
    "How do you handle `options` (like headers) inside `useFetch(url, options)` without causing an infinite re-fetch loop?",
    "When should you stop expanding a custom `useFetch` and switch to TanStack Query / SWR?"
  ],
  words: [
    ["Custom Hook", "A reusable JS function starting with **`use`** that composes built-in Hooks to share stateful **logic** (NOT shared state)."],
    ["`useDebouncedValue(value, delay)`", "Takes a rapidly changing value (e.g. `query`) and returns a copy that updates only after `value` stops changing for `delay` ms."],
    ["`clearTimeout` cleanup", "Inside `useDebouncedValue`, returning `() => clearTimeout(id)` cancels the old timer whenever `value` or `delay` changes **or** on unmount."],
    ["Initial value behavior", "`useState(value)` starts immediately with `value` — no awkward `undefined` flash on mount."],
    ["Discriminated union state", "`{ status: 'idle' | 'loading' | 'success' | 'error', data, error }` — eliminates impossible states like `loading: true && error: 'boom'`."],
    ["Conditional fetching (`url = null`)", "Passing `null` or `undefined` skips the fetch cleanly **without** violating Rules of Hooks (`if (!url) return` *inside* `useEffect`)."],
    ["Options reference trap", "If a caller writes `useFetch('/api', { headers: { ... } })`, putting `[url, options]` in deps creates an **infinite re-fetch loop**."],
    ["`AbortController` in `useFetch`", "Cancels stale HTTP requests when `url` changes quickly or component unmounts."],
    ["`res.ok` check", "`fetch()` only rejects on network/abort failures — `404`/`500` **must** throw explicitly via `if (!res.ok) throw ...`."],
    ["`AbortError` & `finally` guard", "Suppress intentional cancellations in `catch`, and check `!ac.signal.aborted` before updating `status`/`loading`."],
    ["`isStale` / derived reset", "Clear old `data` (or expose `isStale: value !== debounced`) while waiting so callers can show subtle searching feedback."],
    ["TanStack Query boundary", "Once you need **caching, deduplication, pagination, retries, window-focus refetch, or mutations**, stop hand-rolling `useFetch`."]
  ],
  like: [
    "Two clean kitchen appliances instead of rebuilding the wiring on every counter",
    "Think of custom hooks as reusable, well-tested mini-machines.",
    [
      ["`useDebouncedValue`", "A calming echo — ignores rapid shouts while typing and hands the search API **only the final quiet word**."],
      ["`useFetch(url)`", "A polite waiter who cancels your old order the second you change your mind, never serves a cancelled dish, and calmly sleeps if `url` is `null`."]
    ]
  ],
  flow: [
    "`useDebouncedValue(value, delay)`: `useState(value)` -> `setTimeout` -> `clearTimeout` cleanup",
    "`useFetch(url)`: return `'idle'` immediately if `!url` (no broken hook rules)",
    "New `AbortController` per `url` -> pass `{ signal: ac.signal }`",
    "Check `res.ok`, guard `ac.signal.aborted` after `res.json()` & in `catch`",
    "Return `{ data, error, status, isLoading }` (clean union)"
  ],
  who: ["`clearTimeout`", "`url = null` skip", "`AbortController`", "no `[options]` loop", "TanStack limit"],
  read: "**`useDebouncedValue`** pairs `setTimeout` with `clearTimeout` cleanup; **`useFetch`** pairs **`url === null` skipping, `AbortController`, `res.ok`, and `signal.aborted` guards** — and knows when to hand off to TanStack Query.",
  explain: [
    "**`useDebouncedValue(value, delay)`** is delightfully small (~10 lines): store `const [debounced, setDebounced] = useState(value)`, schedule `setTimeout(() => setDebounced(value), delay)` inside `useEffect(..., [value, delay])`, and return `() => clearTimeout(timer)`. Every keystroke runs the previous cleanup first, cancelling the old timer. Pairing it with `useFetch(debounced ? `/api/search?q=${encodeURIComponent(debounced)}` : null)` gives a complete, race-free search bar in 3 lines.",
    "A **small, correct `useFetch(url)`** nails 5 details beginners miss: (1) accepts **`url = null`** to skip fetching conditionally while keeping the hook call top-level; (2) uses **`AbortController`** in cleanup; (3) checks **`if (!res.ok) throw ...`**; (4) guards **`controller.signal.aborted`** after `res.json()` and ignores `AbortError`; (5) models state cleanly (no contradictory `loading && error`).",
    "And watch the **#1 `useFetch` follow-up trap**: *'What if I add an `options` parameter?'* If callers pass an inline object literal `useFetch('/api', { headers: { ... } })`, putting `options` directly in `deps` triggers an **infinite fetch loop**. Either keep `useFetch(url)` focused, accept primitive/serialized key, or store non-reactive options via ref/effect-event — and once you need caching, retries, deduping, or invalidation, **graduate to TanStack Query / SWR**."
  ],
  steps: [
    [
      "Write `useDebouncedValue(value, delay)` in 10 lines",
      "Initialize `useState(value)` so initial render has a real value immediately (no `undefined` flash).",
      "Inside `useEffect(..., [value, delay])`, set timeout and return `() => clearTimeout(timer)` — automatically handles rapid updates AND unmount."
    ],
    [
      "Watch `value` type stability in `useDebouncedValue`",
      "Works seamlessly with primitives (`string`, `number`). Warn interviewers: passing a fresh inline object `{ q }` every render resets the timer on *every* render.",
      "Either debounce primitives or serialize/memoize objects."
    ],
    [
      "Design `useFetch(url)` with `url = null` support",
      "Inside `useEffect`, `if (!url) { setState({ status: 'idle', data: null, error: null }); return; }` — obeys **Rules of Hooks** while letting callers skip fetching until ready.",
      "Always encode query parameters with `encodeURIComponent(q)`."
    ],
    [
      "Wire `AbortController`, `res.ok`, and `signal.aborted` guards",
      "Pass `{ signal: ac.signal }`, throw on `!res.ok`, check `if (ac.signal.aborted) return;` after `await res.json()`, and ignore `AbortError` inside `catch`.",
      "Eliminates races, fake error flashes, and state updates after unmount."
    ],
    [
      "Prevent impossible states with a single state object",
      "Store `{ status: 'idle' | 'loading' | 'success' | 'error', data, error }` so transitioning to `'loading'` atomically resets `error: null` in **one** render (no extra batching surprises).",
      "Expose helpful derived flags like `isLoading: state.status === 'loading'`."
    ],
    [
      "Call out the `options` infinite-loop trap & TanStack boundary",
      "Explain why `[url, options]` loops infinitely on inline `{ headers: ... }` literals — and clearly name **when to switch to TanStack Query/SWR** (shared cache, deduping, retries, pagination, background refetch).",
      "A new object on every render looks like a change each time. And knowing when not to write your own hook is a sign of experience."
    ]
  ],
  detail: {
    gives: "Two crisp, leak-free, race-free custom hooks you can compose together cleanly (`useDebouncedValue` → `useFetch`).",
    not: "A 30-line `useFetch` is **not** a substitute for TanStack Query / SWR in production — it has zero caching, zero deduplication across sibling components, and zero retry/stale-while-revalidate."
  },
  tables: [
    {
      at: 5,
      title: "Custom `useFetch` vs TanStack Query / SWR",
      head: ["Capability", "Our small `useFetch(url)`", "TanStack Query / SWR"],
      rows: [
        ["Race-free cancellation", "**Yes (`AbortController`)**", "**Yes**"],
        ["Skips when `url` is `null`", "**Yes**", "`enabled: Boolean(url)`"],
        ["Shared cache across components", "No (refetches per mount)", "**Yes (keyed cache)**"],
        ["Request deduplication & retries", "No", "**Yes (built in)**"],
        ["Window-focus refetch & invalidation", "No", "**Yes**"]
      ],
      note: "Showing you know **where to stop** building custom `useFetch` scores huge Staff/Senior points."
    }
  ],
  more: {
    1: {
      how: "Verify `useDebouncedValue`'s timing flow with synchronous call tracing:",
      lang: "js",
      code: "const keys = ['c', 'ca', 'cat'];\nlet pendingTimer = null;\nlet debounced = '';\nkeys.forEach((k) => {\n  pendingTimer = `timer(${k})`; // previous timer cleared by cleanup!\n});\ndebounced = 'cat'; // only last timer fires!\nconsole.log('Active timer:', pendingTimer, '| Final value:', debounced);",
      out: "Active timer: timer(cat) | Final value: cat",
      see: "Typing `'c'`, `'ca'`, `'cat'` triggers **only 1** fetch (`'cat'`) — saving 2 wasted API calls."
    }
  },
  staff: [
    "**Under the hood: custom hooks share logic, not state.** On `books.example/search`, calling `useFetch(url)` in both the search box and a recent-searches sidebar creates two independent Fiber hook lists with no shared cache or request deduplication.",
    "**Trade-off: hand-rolled `useFetch` vs TanStack Query.** Keeping a 30-line `useFetch` avoids a dependency on tiny apps, but breaks down once you need caching, retries, pagination, or invalidation.",
    "**Failure mode: unencoded query strings and inline objects.** Forgetting `encodeURIComponent(debounced)` breaks searches like `C++ & JS` (`&` splits the query string). Passing an inline `{ headers }` object directly into `deps` triggers an infinite re-fetch loop.",
    "**UX polish:** compare `const isDebouncing = query !== debounced;` to show a subtle searching indicator during the debounce window, and consider returning `value` immediately if `delay <= 0`."
  ],
  deeper: {
    titles: [
      "Handling inline `options` objects without infinite re-fetches",
      "Composing `useDebouncedValue` + `useFetch` with `encodeURIComponent`",
      "Discriminated union state (`idle`/`loading`/`success`/`error`)",
      "When to graduate from `useFetch` to TanStack Query"
    ],
    next: ["fix-fetch-race", "debounce", "rules-of-hooks"]
  },
  practice: {
    title: "Composing both hooks in 4 lines",
    after: 1,
    points: [
      ["Step 1", "`const debounced = useDebouncedValue(query, 250);`"],
      ["Step 2", "`const url = debounced ? '/api/search?q=' + encodeURIComponent(debounced) : null;`"],
      ["Step 3", "`const { data, isLoading, error } = useFetch(url);`"]
    ]
  },
  senior: {
    layers: {
      title: "Production checks for both custom hooks",
      head: ["Hook", "Must-have checks"],
      rows: [
        ["`useDebouncedValue`", "Initializes to `value`, cleans up `clearTimeout`, warns on inline object inputs"],
        ["`useFetch`", "`url = null` idle skip, `AbortController`, `res.ok`, `signal.aborted` guard, ignore `AbortError`, union state"],
        ["`useFetch(url, opts)`", "Explains inline `opts` ref-loop trap; notes TanStack Query boundary"]
      ],
      note: "Pairing **`useDebouncedValue`** (cuts volume) + **`useFetch` w/ `AbortController`** (prevents races) solves **both** search problems cleanly."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Inline `options` object in deps", "`useFetch('/api', { headers: { Authorization: tok } })` re-fetches on **every single render** if `options` is inside `useEffect` deps."]
        ]
      ]
    ],
    measure: [
      "**Tests:** test `useDebouncedValue` with `vi.useFakeTimers()` (`advanceTimersByTime`); test `useFetch` with deferred mocks proving abort + race safety."
    ],
    code: {
      lang: "js",
      src: "const q = 'C++ & React';\nconsole.log('/api/search?q=' + encodeURIComponent(q));",
      see: "`/api/search?q=C%2B%2B%20%26%20React` — always encode user search strings."
    },
    add: "Senior engineers combine **`useDebouncedValue` (volume) + `AbortController` `useFetch` (order)**, use a **discriminated state union**, guard **`url = null`**, spot the **inline `options` infinite loop**, and explicitly name **when to switch to TanStack Query**."
  },
  sources: [
    ["React Docs: Reusing Logic with Custom Hooks", "https://react.dev/learn/reusing-logic-with-custom-hooks"],
    ["React Docs: `useEffect` Fetching & Cancellation", "https://react.dev/reference/react/useEffect#fetching-data-with-effects"],
    ["MDN: `encodeURIComponent()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent"]
  ],
  code: `import { useEffect, useState } from 'react';

// 1. useDebouncedValue: delays updates until value settles for \`delay\` ms
export function useDebouncedValue(value, delay = 250) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // cancel old timer on change OR unmount!
  }, [value, delay]);

  return debounced;
}

// 2. Small, race-free useFetch(url) — pass null to skip fetching cleanly
export function useFetch(url) {
  const [state, setState] = useState({ status: 'idle', data: null, error: null });

  useEffect(() => {
    if (!url) {
      setState({ status: 'idle', data: null, error: null });
      return;
    }

    const controller = new AbortController();
    setState({ status: 'loading', data: null, error: null });

    async function run() {
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
        const data = await res.json();
        if (controller.signal.aborted) return; // guard post-parse abort!
        setState({ status: 'success', data, error: null });
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) return;
        setState({ status: 'error', data: null, error: err });
      }
    }

    run();
    return () => controller.abort();
  }, [url]);

  return { ...state, isLoading: state.status === 'loading' };
}`,
  walk: [
    "`useDebouncedValue` starts with `value` immediately, schedules `setTimeout`, and cancels the previous timer via `clearTimeout` on every change or unmount.",
    "`useFetch` uses a **single `{ status, data, error }` object** — zero impossible states (`loading` + `error` at once) and single atomic renders.",
    "Passing `url = null` resets cleanly to `'idle'` without breaking Rules of Hooks.",
    "`AbortController` + `res.ok` + `signal.aborted` + ignoring `AbortError` makes `useFetch` race-proof and leak-free."
  ],
  blocks: {
    main: ["jsx", "useDebouncedValue + race-free useFetch"],
    intro: "Compose both hooks together for a complete, race-free search box in 5 lines:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Composing both hooks into SearchBox",
        src: "export function SearchBox() {\n  const [query, setQuery] = useState('');\n  const debounced = useDebouncedValue(query.trim(), 250);\n  const url = debounced ? \`/api/search?q=\${encodeURIComponent(debounced)}\` : null;\n  const { data, isLoading, error } = useFetch(url);\n  const isTyping = query.trim() !== debounced;\n  return (\n    <div>\n      <input value={query} onChange={(e) => setQuery(e.target.value)} />\n      {(isTyping || isLoading) && <span>Searching...</span>}\n      {error && <p role=\"alert\">{error.message}</p>}\n      {data && <ul>{data.items.map((x) => <li key={x.id}>{x.name}</li>)}</ul>}\n    </div>\n  );\n}",
        notes: [
          "Notice **`useDebouncedValue` cuts request count** AND **`useFetch` prevents race conditions** — both problems solved cleanly."
        ]
      }
    ]
  },
  demo: {
    read: "Before adjusting the sliders, predict how many API calls `books.example/search` fires for 6 fast keystrokes when the typing gap is shorter than the debounce delay.",
    controls: [
      { id: "delay", label: "Debounce delay (ms)", min: 0, max: 600, step: 50, value: 250 },
      { id: "gap", label: "Typing gap per key (ms)", min: 50, max: 500, step: 50, value: 120 }
    ],
    run: v => v.gap < v.delay
      ? `Typing 6 chars: <b>1 API call</b> (fires <b>${v.delay} ms</b> after last keystroke; 5 intermediate timers cleared).`
      : `Typing 6 chars: <b>6 API calls</b> (pause ≥ delay — old requests aborted by <code>useFetch</code>).`
  },
  exercises: [
    [
      "Why does `useFetch(url, { headers: {} })` loop infinitely?",
      "A dev adds `options` to `useEffect(..., [url, options])`. The Network tab explodes with 1,000 requests/sec. Why?",
      "Compare `{ headers: {} }` across renders.",
      "Every render creates a **new `options` object reference**, triggering `useEffect` → `setState({ status: 'loading' })` → re-render → new `options` → **infinite loop.**"
    ],
    [
      "Why NOT use `if (url) useFetch(url)`?",
      "A dev wants to skip fetching when `query` is empty. Fix it properly.",
      "Rule 1 of Hooks.",
      "Calling a hook conditionally crashes React. Always pass **`useFetch(query ? url : null)`** and handle `if (!url) return;` *inside* `useEffect`."
    ],
    [
      "How does `useDebouncedValue` cancel outdated timers?",
      "If `query` changes `'a' → 'ab' → 'abc'` within 100 ms (`delay = 300`), why don't `'a'` and `'ab'` fire?",
      "Effect cleanup timing.",
      "Each `query` change runs the **previous effect's cleanup** (`clearTimeout(timer)`) *before* scheduling the new 300 ms timer."
    ]
  ],
  myths: [
    ["`useFetch` replaces TanStack Query for full production apps.", "A tiny `useFetch` has **no caching, deduplication, retries, or invalidation** — graduate to TanStack Query as apps grow."],
    ["Adding `options` directly to `useEffect(..., [url, options])` is safe.", "Inline `{ headers: ... }` literals trigger an **infinite re-fetch loop**."],
    ["Skipping `useFetch` with `if (query) useFetch(url)` is clean.", "Violates Rules of Hooks — pass `null` into `useFetch(url)` instead."],
    ["`useDebouncedValue` alone prevents race conditions.", "No — pair with **`AbortController`** in `useFetch` so slow older replies never overwrite newer ones."],
    ["`useFetch` should store `data`, `loading`, and `error` as 3 separate `useState` calls forever.", "A single `{ status, data, error }` union prevents impossible states and keeps transitions atomic."]
  ],
  mistakes: [
    "Putting an inline `options` object inside `useFetch`'s dependency array.",
    "Forgetting `return () => clearTimeout(timer)` in `useDebouncedValue`.",
    "Forgetting `encodeURIComponent(query)` when composing search URLs.",
    "Forgetting `if (!res.ok) throw ...` or ignoring `AbortError`."
  ],
  say: "On `books.example/search`, `useDebouncedValue` starts with `value`, schedules `setTimeout` inside `useEffect` on `[value, delay]`, and returns `clearTimeout` so rapid edits or unmount cancel stale timers. My small `useFetch(url)` keeps a single `{ status, data, error }` union, skips cleanly when `url` is `null` inside `useEffect`, checks `res.ok`, aborts stale requests with `AbortController`, ignores `AbortError`, and guards `signal.aborted` after `res.json()`. Together with `encodeURIComponent`, they handle both volume and races — and I switch to TanStack Query once an app needs shared caching, deduplication, or retries.",
  follow: [
    "Notice we also expose a nice UX hint by comparing query.trim() !== debounced — letting the UI show a subtle 'Searching...' indicator even during the debounce pause.",
    ["What happens if `useFetch` accepts an inline `{ headers }` object in deps?", "New object ref every render + `setState` triggers an **infinite re-fetch loop**."],
    ["How do you skip fetching until a user enters text?", "Pass `null` (`useFetch(term ? url : null)`) and guard `if (!url) return;` inside `useEffect` — never wrap the hook in `if`."],
    ["Why use a single `{ status, data, error }` object instead of 3 separate `useState` calls?", "Prevents impossible states (like `isLoading: true` with stale `error`) and updates atomically."],
    ["When should you replace custom `useFetch` with TanStack Query?", "As soon as you need cross-component caching, request deduplication, retries, pagination, or focus refetching."]
  ],
  check: [
    ["Why does `useFetch(url, { headers: {} })` trigger an infinite loop if `options` is inside `useEffect` deps?", "Every render allocates a fresh object reference, so the effect re-runs, sets state, re-renders, and repeats indefinitely."],
    ["How do you skip fetching on `books.example/search` when the search box is empty without breaking Rules of Hooks?", "Always call `useFetch(query ? url : null)` at the top level and return early inside `useEffect` when `!url`."]
  ],
  quiz: [
    ["What goes wrong if a user searches `C++ & JS` on `books.example/search` without `encodeURIComponent`?", "The `&` splits the URL into a new query parameter, so the backend only receives `C++ ` and drops the rest."],
    ["Why does `useDebouncedValue` still need `AbortController` inside `useFetch`?", "Debounce reduces request count, but a user who pauses twice can still fire two overlapping requests that resolve out of order."],
    ["Why store `{ status, data, error }` as one object instead of three separate `useState` hooks?", "It prevents impossible states like `isLoading: true` alongside a stale error and updates all fields atomically in one commit."],
    ["When should you stop expanding a custom `useFetch` and adopt TanStack Query?", "As soon as sibling components need shared caching, request deduplication, retries, focus refetching, or mutation invalidation."]
  ],
  keys: [
    "`useDebouncedValue`: `useState(value)` + `setTimeout` + **`clearTimeout` cleanup**.",
    "`useFetch(url)`: **`url = null` skip**, **`AbortController`**, **`res.ok`**, **`signal.aborted`** guard.",
    "Single **`{ status, data, error }`** state eliminates impossible combinations.",
    "Beware inline `options` infinite loops; graduate to **TanStack Query** for caching/retries."
  ],
  moreKeys: [
    "Always wrap dynamic query text in `encodeURIComponent()`.",
    "Expose `query !== debounced` for instant typing feedback before fetch starts."
  ],
  rule: "Debounce cuts volume, `AbortController` guarantees order, and TanStack Query handles real caching.",
  portal: {
    good: [
      "`useDebouncedValue`: `useState(value)` + `setTimeout` + `clearTimeout` cleanup on `[value, delay]`.",
      "`useFetch(url)`: `url = null` skip, `AbortController`, `res.ok`, `signal.aborted` guard, union state."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "hooks", "async"],
      src: "useEffect(() => {\n  const id = setTimeout(() => setDebounced(value), delay);\n  return () => clearTimeout(id);\n}, [value, delay]);"
    }
  }
});
