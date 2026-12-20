registerGuide("strictmode-double-effects", {
  id: "strictmode-double-effects",
  track: "react",
  order: 7,
  level: "Easy",
  title: "Why StrictMode runs effects twice in development, and what it is telling you",
  concepts: ["react", "hooks", "debugging", "strictmode"],
  goal: "You will know **exactly why `<StrictMode>` runs effects (and renders) twice in development**, **confirm it NEVER runs twice in production**, recognize the **exact bugs it catches** (missing cleanup, duplicate listeners/sockets, non-idempotent POSTs, impure renders), and **fix them the right way instead of deleting `<StrictMode>`**.",
  verified: "2026-12-20",
  expects: "Classic Easy React interview trap. Interviewers hear juniors say *'I deleted StrictMode because my API ran twice'* — the exact wrong answer. They want to hear: **dev-only stress test** (`mount → cleanup → remount`), **verifies effect resiliency** (future React features like Offscreen/`<Activity>`), and **how to fix each symptom properly**.",
  ask: [
    "Why does `useEffect(() => ..., [])` run twice in development in React 18+?",
    "Does `<StrictMode>` double-run effects in **production** builds?",
    "What exact real-world bugs is `<StrictMode>` trying to catch?",
    "What should you do when StrictMode exposes a duplicate `fetch` or duplicate `WebSocket`?"
  ],
  words: [
    ["`<StrictMode>`", "React development-only wrapper (`<StrictMode><App /></StrictMode>`) that intentionally stress-tests purity and effect cleanup."],
    ["Dev-only behavior", "StrictMode checks compile out completely in **production** (`NODE_ENV === 'production'`) — zero prod double-runs or overhead."],
    ["`mount → cleanup → remount`", "Exact sequence React 18+ runs in dev: runs `setup`, immediately calls your `cleanup`, then runs `setup` a second time."],
    ["Idempotent / resilient effect", "An effect whose behavior stays completely correct even if mounted, cleaned up, and mounted again (like switching tabs or bfcache)."],
    ["Missing cleanup bug", "If `setup()` adds a `keydown` listener or opens a WebSocket and forgets `return () => ...`, you instantly get **2 listeners / 2 sockets**."],
    ["Impure render", "A component that mutates an external array, prop, or module variable during render — double-calling reveals duplicate items immediately."],
    ["State updater double-call", "StrictMode also calls `setState(prev => ...)` updaters, `useMemo`, and `useReducer` **twice** in dev to catch accidental mutation."],
    ["`<Activity>` / Offscreen preservation", "React 19.2+ feature that hides/shows routes while keeping state — unmounts/remounts **effects** without destroying state."],
    ["`AbortController` cancellation", "Proper fix for double-run `fetch` effects in dev: run 1 is immediately aborted during the simulated cleanup."],
    ["Module-level `didInit` hack", "Anti-pattern: `if (didInit) return;` silences StrictMode for one-time app init — okay **rarely** for truly global boot code, bad for component effects."],
    ["POST / payment double-charge", "If a credit-card charge or POST fires inside `useEffect([], ...)` instead of `onClick`, StrictMode exposes a catastrophic real-world bug."],
    ["StrictMode ref cycle", "React 18/19 also runs ref callback attach → detach → attach in dev so your ref cleanup gets tested too."]
  ],
  like: [
    "A fire drill before opening a hotel to real guests",
    "This instantly explains why deleting `<StrictMode>` is turning off the smoke alarm.",
    [
      ["StrictMode in dev (`setup → cleanup → setup`)", "The inspector pulls the fire alarm twice to prove the doors unlock, reset, and work cleanly every time."],
      ["Real production users", "Switching tabs, hitting Back/Forward (bfcache), or Fast Refresh — **exact same remount sequence**."],
      ["Deleting `<StrictMode>`", "Ripping the battery out of the smoke alarm because the beep annoyed you."]
    ]
  ],
  flow: [
    "Dev only (`mount` -> `setup()` #1)",
    "React simulates leaving: calls **`cleanup()` #1**",
    "React simulates returning: calls **`setup()` #2**",
    "Bug exposed (2 sockets / mutated array / double POST)? -> **Fix the bug.**",
    "Production build: runs **once** (zero overhead)"
  ],
  who: ["dev-only test", "`setup→clean→setup`", "catches leaks", "never delete it", "fix cleanup"],
  read: "StrictMode is a **dev-only fire drill** (`setup → cleanup → setup`): if double-running breaks your component, **fix the missing cleanup or move the POST to an event handler** — never delete `<StrictMode>`!",
  explain: [
    "In **development only**, React 18+ `<StrictMode>` intentionally mounts every component, runs `setup()`, immediately runs your **`cleanup()`**, and runs `setup()` a second time. In **production builds**, `<StrictMode>` does **nothing at all** — zero double renders, zero double effects.",
    "Why did React add this? Because real users *already* trigger `setup → cleanup → setup` when switching routes, toggling `<Activity>` (React 19.2 offscreen tabs), using Fast Refresh, or navigating with browser Back/Forward cache. StrictMode simply catches **missing cleanups** right on your laptop instead of letting them leak silently in production.",
    "What exact bugs does it expose? (1) **Missing listener/timer/socket cleanup** (you get 2 handlers firing per keystroke); (2) **Impure mutations during render** (mutating a prop array `props.items.push(...)` renders duplicates); (3) **Side effects in the wrong place** — like firing a non-idempotent `POST /api/purchase` inside `useEffect([], ...)` instead of inside the button's `onClick` handler; (4) **Missing `AbortController`** on read fetches (with proper abort cleanup, the first dev request is cancelled cleanly)."
  ],
  steps: [
    [
      "Confirm immediately: dev-only, NEVER in production",
      "StrictMode executes extra render/effect cycles strictly when running in development mode.",
      "Production bundles strip the double-invocation checks completely."
    ],
    [
      "Understand the exact sequence (`setup → cleanup → setup`)",
      "React isn't blindly running `setup` twice — it specifically runs **`cleanup()` in between** to prove your teardown completely undoes your setup.",
      "If you forgot `cleanup()`, both setups stay active simultaneously — instant loud bug detection."
    ],
    [
      "Fix Symptom #1: Duplicate event listener / interval / WebSocket",
      "Return the exact teardown: `return () => window.removeEventListener(...)`, `return () => clearInterval(id)`, or `return () => socket.close()`.",
      "Bonus: check React DevTools / Network tab to verify only **1** listener/connection remains active."
    ],
    [
      "Fix Symptom #2: Duplicate `fetch` in dev Network tab",
      "For **GET** reads: return `() => controller.abort()` (or `ignore = true`) so request #1 cancels cleanly — and remember in production you'll only see 1 request anyway (or use TanStack Query which deduplicates).",
      "Seeing a cancelled first request in dev Network tab is **normal and healthy**."
    ],
    [
      "Fix Symptom #3: Duplicate `POST` / analytics / purchase",
      "A non-idempotent action like *'Buy product'* or *'Log button click'* **never belongs in `useEffect`**. Move it straight into `onClick` / `onSubmit`.",
      "If it truly must run once per *app load* (e.g. initializing Sentry), put it at **module init** before `createRoot().render()` — NOT inside a component effect."
    ],
    [
      "Fix Symptom #4: What else StrictMode double-invokes",
      "It also double-calls: component render bodies, `useState` initializer & updater functions (`prev => ...`), `useMemo`/`useCallback` factories, `useReducer` reducers, and callback refs (attach → detach → attach).",
      "All to catch accidental in-place mutation and missing cleanup."
    ]
  ],
  detail: {
    gives: "Zero leaked listeners/timers/sockets, pure renders ready for concurrent React & `<Activity>`, and no accidental double-POST bugs.",
    not: "StrictMode double-fetching in dev does **not** mean your production site fires 2 requests per user — it is strictly a dev-time safety check."
  },
  tables: [
    {
      at: 3,
      title: "StrictMode symptom → Root cause → Right fix",
      head: ["Dev symptom", "Real bug exposed", "Right fix (keep `<StrictMode>`!)"],
      rows: [
        ["Keypress fires handler **twice**", "Forgot `removeEventListener`", "Return `() => el.removeEventListener(...)`"],
        ["2 open **WebSockets**", "Forgot `socket.close()`", "Return `() => socket.close()`"],
        ["2 **GET** requests in Network tab", "Normal dev drill (or missing abort)", "Add `AbortController` cleanup (or TanStack Query)"],
        ["2 **POST / purchase** requests.", "Wrong place (`useEffect` vs handler)", "Move to **`onClick` / `onSubmit`**."],
        ["List renders duplicate items", "Impure mutation during render", "Never mutate props/arrays during render"]
      ],
      note: "Only **1** legitimate bypass exists: truly app-wide once-per-page-load setup (e.g. analytics SDK boot) → put it **outside** React or guard at module scope."
    }
  ],
  more: {
    2: {
      how: "Simulate StrictMode's dev cycle with and without proper cleanup:",
      lang: "js",
      code: "function testStrict(hasCleanup) {\n  let activeListeners = 0;\n  const setup = () => { activeListeners++; return hasCleanup ? () => { activeListeners--; } : undefined; };\n  const clean = setup(); // mount #1\n  if (clean) clean();    // simulated unmount\n  setup();               // remount #2\n  return activeListeners;\n}\nconsole.log('With cleanup:', testStrict(true), '| Missing cleanup:', testStrict(false));",
      out: "With cleanup: 1 | Missing cleanup: 2",
      see: "With cleanup → **1** active listener (healthy). Missing cleanup → **2** active listeners (leak caught immediately)."
    }
  },
  staff: [
    "**Removing `<StrictMode>` is a code-review red flag.** It hides real memory leaks and breaks compatibility with React 19.2 **`<Activity>`** (keeping UI mounted in background while tearing down/restarting effects).",
    "**Watch `useEffect` + `useRef(false)` `hasFetched` hacks:** teams often slap `if (ranRef.current) return; ranRef.current = true;` onto every effect — that **defeats StrictMode** AND silently breaks Fast Refresh and re-mounting. Use `AbortController` for reads and event handlers for writes instead.",
    "**One-time global SDK init** (Sentry, Datadog, Stripe.js) belongs in your app entry module (`main.tsx`) **outside React components** — zero need for `useEffect` at all.",
    "**Console logs looking 'greyed out'**: modern React DevTools dims the 2nd dev render log automatically so debugging stays readable."
  ],
  deeper: {
    titles: [
      "Why `if (ranRef.current) return` hacks hide real bugs",
      "Future-proofing for React 19.2 `<Activity>` offscreen tabs",
      "App-wide SDK init outside `useEffect` (`main.tsx`)",
      "Handling `POST /purchase` idempotency keys + event handlers"
    ],
    next: ["useeffect-deps-cleanup", "what-causes-rerender", "usestate-vs-useref"]
  },
  practice: {
    title: "When you see a double effect in dev",
    after: 1,
    points: [
      ["Never delete `<StrictMode>`", "Treat the double run as a free automated test."],
      ["Check cleanup first", "Listeners, timers, observers, sockets, and `AbortController`."],
      ["Check placement second", "Should this actually be an event handler or app-boot module init?"]
    ]
  },
  senior: {
    layers: {
      title: "Everything `<StrictMode>` stress-tests in dev",
      head: ["Target", "Dev check"],
      rows: [
        ["Component body", "Called 2× (catches impure render mutations)"],
        ["`useEffect` / `useLayoutEffect`", "`setup → cleanup → setup` (catches missing cleanups)"],
        ["Callback refs (React 19)", "`attach → detach → attach` (verifies ref cleanup)"],
        ["`useState` / `useReducer` / `useMemo`", "Updaters & factories called 2× (catches mutation)"],
        ["Production build", "**Zero** double invocations"]
      ],
      note: "It simulates real-world remounts (Fast Refresh, `<Activity>` tabs, bfcache) early in dev."
    },
    groups: [
      [
        "Non-obvious mistake",
        [
          ["Slapping `useRef(false)` on every effect", "Adding `if (didRun.current) return;` silences StrictMode while leaving real cleanup/race bugs completely unfixed."]
        ]
      ]
    ],
    measure: [
      "**Verification:** check Network tab (1st GET shows `canceled` via `AbortController`) and verify `getEventListeners` shows count **`1`** (not `2`)."
    ],
    code: {
      lang: "js",
      src: "const isDev = true;\nconst calls = isDev ? ['setup', 'cleanup', 'setup'] : ['setup'];\nconsole.log('Dev sequence:', calls.join(' -> '));",
      see: "`Dev sequence: setup -> cleanup -> setup` — production runs only `setup` once!"
    },
    add: "Senior engineers immediately clarify **dev-only (`0` prod overhead)**, explain **`setup → cleanup → setup`**, refuse to remove `<StrictMode>` or spam **`didRun.current` ref guards**, move **POSTs to handlers**, and link it to **React 19.2 `<Activity>`** readiness."
  },
  sources: [
    ["React Docs: `<StrictMode>`", "https://react.dev/reference/react/StrictMode"],
    ["React Docs: Fixing Bugs Found by Re-running Effects", "https://react.dev/learn/synchronizing-with-effects#how-to-handle-the-effect-firing-twice-in-development"],
    ["React Docs: `useEffect` Cleanup", "https://react.dev/reference/react/useEffect#my-effect-runs-twice-when-the-component-mounts"]
  ],
  code: `import { StrictMode, useEffect, useState } from 'react';

// main.tsx — keep StrictMode ON so leaks are caught in dev!
// <StrictMode><App /></StrictMode>

export function LivePriceTicker({ symbol }) {
  const [price, setPrice] = useState(null);

  useEffect(() => {
    const ws = new WebSocket(\`wss://ticks.example/\${symbol}\`);
    ws.onmessage = (e) => setPrice(JSON.parse(e.data).price);

    // Cleanup makes StrictMode's setup -> cleanup -> setup 100% leak-free!
    return () => ws.close();
  }, [symbol]);

  return <span>{symbol}: {price ?? '...'}</span>;
}

// Non-idempotent side effect? NEVER in useEffect — put in onClick!
export function BuyButton({ productId }) {
  async function handleBuy() {
    await fetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    });
  }
  return <button onClick={handleBuy}>Buy now</button>;
}`,
  walk: [
    "In dev, React runs `new WebSocket(...)` → `ws.close()` → `new WebSocket(...)` — proving only **1** open socket survives.",
    "In production, React creates just **1** WebSocket on mount and closes it on unmount.",
    "`BuyButton` keeps the non-idempotent `POST /api/orders` inside **`onClick`**, never inside `useEffect`!",
    "If you ever used `useRef(false)` to block StrictMode instead of returning `() => ws.close()`, a real route switch or `<Activity>` resume would leak or break."
  ],
  blocks: {
    main: ["jsx", "StrictMode-safe WebSocket cleanup & handler POST"],
    intro: "Contrast the hacky `didRun.current` guard with the clean fix:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Avoid silencing StrictMode with ranRef hacks.",
        src: "// BAD: hides missing cleanup & breaks Fast Refresh / <Activity>!\nconst ran = useRef(false);\nuseEffect(() => {\n  if (ran.current) return;\n  ran.current = true;\n  window.addEventListener('keydown', onKey);\n}, []);\n\n// GOOD: clean up honestly!\nuseEffect(() => {\n  window.addEventListener('keydown', onKey);\n  return () => window.removeEventListener('keydown', onKey);\n}, [onKey]);",
        notes: [
          "Returning the matching `removeEventListener` fixes the double-fire cleanly and keeps `<StrictMode>` working for you."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "env", label: "Environment (0=dev StrictMode, 1=production)", min: 0, max: 1, value: 0 },
      { id: "hasCleanup", label: "Cleanup returned? (1=yes, 0=missing)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.env === 1) return "Production build: effect runs <b>1×</b> (StrictMode disabled). Missing cleanup still leaks on real route/tab switches!";
      return v.hasCleanup
        ? "Dev StrictMode: <code>setup → cleanup → setup</code> → <b>1 active resource</b> (PASS — resilient!)"
        : "<b class='is-bad'>Dev StrictMode:</b> <code>setup → (no cleanup!) → setup</code> → <b>2 active resources (BUG CAUGHT!)</b>";
    }
  },
  exercises: [
    [
      "Why did my keyboard shortcut fire twice in dev?",
      "A dev adds `window.addEventListener('keydown', handleSave)` in `useEffect([], ...)` and pressing Ctrl+S runs `handleSave` twice in dev. Fix it.",
      "What did StrictMode test?",
      "Return **`() => window.removeEventListener('keydown', handleSave)`** — StrictMode ran `setup → (missing cleanup!) → setup`, exposing the leak."
    ],
    [
      "Does `<StrictMode>` slow down production users?",
      "A teammate wants to delete `<StrictMode>` right before launch 'so users don't get double API calls'. Explain why that's wrong.",
      "Where does StrictMode run?",
      "StrictMode double-invocation is **100% dev-only** and stripped from production builds. Deleting it only removes your leak-detection safety net."
    ],
    [
      "Where should `Sentry.init(...)` live?",
      "An engineer put `Sentry.init()` inside `<App />`'s `useEffect([], ...)`, and it initializes twice in dev. Best fix?",
      "Does Sentry depend on React component lifecycle?",
      "Move `Sentry.init()` **outside React** into `main.tsx` before `createRoot().render()` — it runs once per page load."
    ]
  ],
  myths: [
    ["`<StrictMode>` runs effects twice for real users in production.", "False. It is **100% development-only** — zero production overhead or double calls."],
    ["Deleting `<StrictMode>` fixes duplicate API calls properly.", "It only hides bugs — fix missing cleanup (`AbortController`) or move POSTs to event handlers."],
    ["`if (didRun.current) return;` is the official React fix for StrictMode.", "It disables cleanup verification and breaks Fast Refresh / React 19.2 `<Activity>`."],
    ["StrictMode only double-runs `useEffect`.", "It also double-calls render bodies, `useState`/`useReducer` updaters, `useMemo`, and ref callbacks."],
    ["Seeing a cancelled first GET fetch in dev Network tab means your app is broken.", "No — that proves your **`AbortController` cleanup** works cleanly."]
  ],
  mistakes: [
    "Removing `<StrictMode>` from `main.tsx` to silence dev double-calls.",
    "Wrapping every effect in `if (hasRunRef.current) return;`.",
    "Putting non-idempotent `POST` requests inside `useEffect([], ...)`.",
    "Forgetting to clean up listeners, intervals, observers, or WebSockets."
  ],
  say: "In React 18 and later, StrictMode runs a development-only stress test: it executes each effect's setup, immediately runs its cleanup, and runs setup a second time. It never does this in production builds — it exists to catch missing cleanups, leaked listeners or sockets, impure render mutations, and non-idempotent side effects like POST requests accidentally placed in useEffect instead of event handlers. It also prepares apps for features like React 19.2 Activity where effects unmount and remount while state stays alive. So I never delete StrictMode or plaster ranRef guards everywhere — I fix the root cause with proper cleanup functions, AbortController for read fetches, event handlers for mutations, and module-level init for app-wide SDKs.",
  follow: [
    "StrictMode also double-invokes component render bodies, state updaters, reducers and useMemo factories in dev to catch accidental in-place mutations early.",
    ["Does `<StrictMode>` affect production builds?", "No — double-invocations are stripped completely in production."],
    ["What's the right fix for a GET request firing twice in dev?", "Return `() => controller.abort()` (or `ignore = true`) so the first request cancels cleanly; in prod it only runs once, or use TanStack Query."],
    ["Why avoid `if (ranRef.current) return;`?", "It masks missing cleanups and breaks when React remounts effects (Fast Refresh, `<Activity>`)."],
    ["Where should one-time SDK init like Sentry or analytics go?", "Outside React components at app module entry (`main.tsx`), before `createRoot().render()`."]
  ],
  check: [
    ["Does `<StrictMode>` double-run effects in production builds?", "**No** — strictly development-only."],
    ["What exact sequence does StrictMode run for effects in dev?", "`setup()` → **`cleanup()`** → `setup()`."]
  ],
  quiz: [
    ["If a `keydown` listener fires twice in dev, what's the proper fix?", "Return `() => window.removeEventListener(...)` from the effect (keep `<StrictMode>`!)."],
    ["Where should a non-idempotent `POST /api/purchase` live instead of `useEffect`?", "Inside the user's **`onClick` / `onSubmit` event handler**."],
    ["Which React 19.2 feature unmounts/remounts effects while preserving component state?", "`<Activity>` (formerly Offscreen)."],
    ["Why is a `canceled` first GET fetch in dev Network tab actually a good sign?", "It proves your **`AbortController` cleanup** works cleanly."]
  ],
  keys: [
    "`<StrictMode>` is **100% dev-only** — zero double runs in production.",
    "Runs **`setup → cleanup → setup`** to expose missing cleanups & leaks immediately.",
    "Fix the bug: **return cleanup**, **`AbortController`** for GET, **event handlers** for POST.",
    "Never delete `<StrictMode>` or spam **`ranRef.current`** guards."
  ],
  moreKeys: [
    "Put truly once-per-page-load SDK init (`Sentry.init`) outside React in `main.tsx`.",
    "Also double-invokes render bodies, reducers, state updaters & ref callbacks in dev."
  ],
  rule: "Never turn off the smoke alarm — fix the cleanup, move mutations to handlers, and keep StrictMode on.",
  portal: {
    good: [
      "Dev-only `setup → cleanup → setup` stress test; **0** double runs in production.",
      "Never remove `<StrictMode>` — return proper cleanups, abort stale GETs, move POSTs to handlers."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "hooks", "debugging"],
      src: "useEffect(() => {\n  const ws = new WebSocket(url);\n  return () => ws.close(); // 1 active socket even under StrictMode!\n}, [url]);"
    }
  }
});
