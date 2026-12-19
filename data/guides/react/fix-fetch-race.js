registerGuide("fix-fetch-race", {
  id: "fix-fetch-race",
  track: "react",
  order: 13,
  level: "Medium",
  title: "Fix a fetch race: the order details show the wrong order",
  concepts: ["react", "async", "hooks", "reliability"],
  goal: "You will be able to **reproduce, explain, and eliminate fetch race conditions** where clicking Order A then Order B briefly shows **Order B**, then **overwrites it with slower Order A** — mastering **`AbortController`**, the **`ignore` boolean flag**, **resetting stale UI immediately**, and **why TanStack Query solves this permanently**!",
  expects: "Extremely common real-world React bug (order details, search autocomplete, user tabs). Interviewers watch for **both** clean cancellation (`AbortController` vs `ignore` flag), **swallowing `AbortError` cleanly**, **clearing old order details / showing loading state**, and **not forgetting `finally` races** (`setLoading(false)` from the cancelled request!).",
  ask: [
    "Why can clicking Order #101 then quickly clicking Order #102 end up displaying **Order #101**?",
    "Fix it inside `useEffect` using **`AbortController`** AND explain the **`let ignore = false`** pattern.",
    "Why can `finally { setLoading(false); }` still introduce a subtle race bug even with `AbortController`?",
    "How do libraries like TanStack Query prevent this entire bug class?"
  ],
  words: [
    ["Fetch race condition", "When two async requests overlap and the **older, slower response finishes AFTER the newer one**, overwriting fresh UI with stale data!"],
    ["Network non-determinism", "HTTP responses do **NOT** arrive in FIFO order — server latency, caches, DB load and routing reorder replies unpredictably!"],
    ["`AbortController`", "Standard Web API creating `{ signal }` passed to `fetch(url, { signal })` — calling `ac.abort()` in cleanup **cancels the actual HTTP request** AND rejects it with `AbortError`."],
    ["`let ignore = false` flag", "Per-effect closure boolean flipped to `true` in cleanup — guarantees stale results never call `setState`, even for non-abortable SDK promises!"],
    ["`AbortError`", "Expected `DOMException` thrown when you cancel a `fetch` yourself — **must** be ignored in `catch` so you don't flash a fake error banner!"],
    ["`finally` race bug", "If Request #1 gets aborted while Request #2 is still loading, Request #1's `finally { setLoading(false) }` **kills Request #2's spinner prematurely** unless guarded by `if (!controller.signal.aborted)`!"],
    ["Stale UI flash", "Clicking Order #102 while Order #101's data stays visible on screen with no loading indicator — confuses users even without a network race!"],
    ["Debounce ≠ race fix", "Debounce only reduces how many requests fire — two debounced requests can **still** overlap and arrive out of order!"],
    ["Request sequence counter", "Alternative pattern for event-handler fetches: increment `const reqId = ++latestReqRef.current;` and apply results *only* if `reqId === latestReqRef.current`."],
    ["TanStack Query / SWR", "Server-state libraries keying cache by **`['order', orderId]`** — automatically handle races, caching, deduping, retries, and stale-while-revalidate!"],
    ["`signal.aborted` guard", "Checking `if (signal.aborted) return;` after `await res.json()` too (in case abort happened *after* headers arrived while parsing JSON!)."],
    ["Keep-previous-data UX", "Showing Order #101 dimmed (`isPending`) vs clearing to a skeleton while Order #102 loads — always communicate *which* order is visible!"]
  ],
  like: [
    "Ordering Pizza first, then immediately changing your order to Sushi",
    "You will spot every fetch race in code review immediately after this!",
    [
      ["The race bug", "Sushi arrives in **10 min** (looks right!). Pizza was stuck in traffic and arrives at **25 min** — the waiter throws your Sushi in the bin and puts **Pizza** on your table!"],
      ["`ignore = true`", "Still lets the Pizza driver drive to your house, but you put a note on the door: *'Ignore old order #101!'*"],
      ["`AbortController`", "Calling the Pizza shop immediately to **cancel the delivery** so they save the gas/bandwidth AND your table stays clean!"]
    ]
  ],
  flow: [
    "User clicks Order #101 (`fetch #1` starts, slow: 900 ms)",
    "User clicks Order #102 (`cleanup` runs!)",
    "Cleanup calls **`controller.abort()`** (and flips `ignore = true`)",
    "`fetch #2` starts (fast: 150 ms) -> renders **Order #102**",
    "Even if #1 resolves mid-parse: **`if (signal.aborted) return;`** blocks stale write!"
  ],
  who: ["out-of-order HTTP", "`AbortController`", "ignore `AbortError`", "guard `finally`!", "TanStack Query"],
  read: "Always **abort the previous request in cleanup**, check **`signal.aborted`** before *every* `setState` (including **`finally`**!), and ignore **`AbortError`**.",
  explain: [
    "Suppose clicking **Order #101** kicks off a slow 900 ms API call, and 100 ms later the user clicks **Order #102**, which returns in 150 ms. The screen correctly shows Order #102 at `t = 250 ms` — then at **`t = 900 ms`**, Order #101 finally returns and calls `setOrder(order101)`, **silently overwriting the screen with the wrong order!** (Bonus horror: the URL says `/orders/102` while the user clicks *'Refund'* on Order #101!)",
    "In `useEffect`, fix it with **`AbortController`** (cancels the underlying network request and stops bandwidth/backend waste) **and** check **`if (controller.signal.aborted) return;`** after *every* `await` — critically inside **`finally`** too! Without guarding `finally`, aborted Request #1 calls `setLoading(false)` while Request #2 is still in flight, flashing an empty error or premature state.",
    "For SDK methods that don't accept `AbortSignal` (e.g. Firebase/GraphQL wrappers), use a **`let ignore = false;`** closure flag flipped to `true` in cleanup. And in real production apps, prefer **TanStack Query / SWR** keyed by `['order', orderId]` so races, deduping, caching, and retries are solved once."
  ],
  steps: [
    [
      "Create a fresh `AbortController` per effect run",
      "Inside `useEffect(..., [orderId])`, create `const ac = new AbortController();` and pass `{ signal: ac.signal }` into `fetch()`.",
      "Cleanup simply returns `() => ac.abort();` — cancels Order #101 the instant `orderId` switches to `102`!"
    ],
    [
      "Guard **every** `setState` after `await` (even `res.json()`!)",
      "If abort fires *while `res.json()` is already parsing*, `fetch` already resolved and won't throw `AbortError`! Check `if (ac.signal.aborted) return;` right before `setOrder(data)`.",
      "Zero possibility of stale writes — ever."
    ],
    [
      "Guard `catch`: ignore `AbortError` silently",
      "`if (err.name === 'AbortError' || ac.signal.aborted) return;` — intentional cancellation is normal navigation, **not** a user-facing error!",
      "Otherwise every fast tab click flashes a scary red *'Failed to fetch'* alert!"
    ],
    [
      "Guard `finally` (the sneaky spinner bug!)",
      "Never write an unguarded `finally { setLoading(false); }`! Request #1's `finally` runs right when aborted — while Request #2 is still loading!",
      "Always write: `finally { if (!ac.signal.aborted) setLoading(false); }`."
    ],
    [
      "Use `let ignore = false` for non-abortable APIs",
      "If a third-party client doesn't accept `AbortSignal`, set `let ignore = false;` and `return () => { ignore = true; };` — check `if (!ignore)` before every state update.",
      "Works for literally *any* Promise in JavaScript!"
    ],
    [
      "Verify UX for stale data while loading + recommend TanStack Query",
      "Clear `setOrder(null)` (or show `isFetching` dimmed state with the header clearly saying `orderId`) so a user can never accidentally refund Order #101 while reading Order #102's ID!",
      "In real apps, TanStack Query (`useQuery({ queryKey: ['order', orderId], queryFn: ({ signal }) => ... })`) handles races, caching, and cancellation natively."
    ]
  ],
  detail: {
    gives: "100% deterministic async views where the displayed data ALWAYS matches the latest requested `orderId`.",
    not: "Debounce does **not** solve fetch races — two debounced requests can still overlap in flight and arrive out of order!"
  },
  tables: [
    {
      at: 5,
      title: "`AbortController` vs `ignore` flag vs Request ID vs TanStack Query",
      head: ["Approach", "Cancels real HTTP?", "Stops stale `setState`?", "Best for"],
      rows: [
        ["**`AbortController`**", "**Yes!**", "Yes (with `signal.aborted` guard)", "Standard `fetch` inside `useEffect`"],
        ["`let ignore = false`", "No (drops reply)", "**Yes**", "Non-abortable Promises / SDKs"],
        ["`latestReqId` ref", "No (unless paired)", "**Yes**", "Event-handler fetches (`onClick`)"],
        ["**TanStack Query**", "**Yes** (via `signal`)", "**Yes + cache/retry**", "**Production apps!**"]
      ],
      note: "Combining `AbortController` + `if (ac.signal.aborted) return;` gives **both** network cancellation and airtight state safety."
    }
  ],
  more: {
    1: {
      how: "Simulate the exact race condition (slow #101 vs fast #102) with and without cancellation guard:",
      lang: "js",
      code: "let latestId = 0;\nlet displayedBuggy = null;\nlet displayedSafe = null;\n\nfunction onFinish(id, reqId, payload) {\n  displayedBuggy = payload; // overwrites unconditionally!\n  if (reqId === latestId) displayedSafe = payload; // race-proof!\n}\n\nconst r1 = ++latestId; // Order #101 clicked first\nconst r2 = ++latestId; // Order #102 clicked second\nonFinish(102, r2, 'Order #102'); // fast reply arrives first\nonFinish(101, r1, 'Order #101'); // slow reply arrives SECOND!\nconsole.log('Buggy shows:', displayedBuggy, '| Safe shows:', displayedSafe);",
      out: "Buggy shows: Order #101 | Safe shows: Order #102",
      see: "Slow **Order #101** overwrote the buggy UI — the guarded UI safely stayed on **Order #102**!"
    }
  },
  staff: [
    "**Real-world severity:** showing Order #101 under URL `/orders/102` isn't just a visual glitch — it causes **wrong refunds, wrong account edits, and data-leak bugs**! Treat fetch races as P1 correctness bugs.",
    "**Always assert `order.id === orderId`** (defensive UX!) before displaying action buttons like *Refund* or *Delete*.",
    "**Test fetch races deterministically in Playwright** by holding two deferred `page.route()` promises and resolving `#101` *after* `#102` — proves your fix actually works!",
    "**Don't forget `fetch` `res.ok` check:** `fetch()` only rejects on network failure/abort — HTTP `404` / `500` resolves normally!"
  ],
  deeper: {
    titles: [
      "The sneaky unguarded `finally { setLoading(false) }` bug",
      "Testing out-of-order responses deterministically in Playwright",
      "Event-handler fetch races with `latestReqId` ref",
      "Passing `{ signal }` to TanStack Query `queryFn`"
    ],
    next: ["useeffect-deps-cleanup", "debounce", "cancellation-abort-backpressure"]
  },
  practice: {
    title: "Race-proof `useEffect` checklist",
    after: 1,
    points: [
      ["Fresh `AbortController` per run", "Pass `{ signal: ac.signal }`; return `() => ac.abort()`."],
      ["Check `ac.signal.aborted` everywhere", "Before `setData`, inside `catch`, AND inside **`finally`**!"],
      ["Check `res.ok` + ignore `AbortError`", "Never flash a fake error banner on intentional cancel."]
    ]
  },
  senior: {
    layers: {
      title: "Bulletproof async order loader",
      head: ["Failure mode", "Defense"],
      rows: [
        ["Older response overwrites newer", "`ac.abort()` in cleanup + `if (ac.signal.aborted) return;`"],
        ["Abort happens during `res.json()`", "Re-check `ac.signal.aborted` *after* `await res.json()`"],
        ["Fake error toast on fast clicks", "Ignore `err.name === 'AbortError'`"],
        ["Spinner turns off while #2 loads", "Guard **`finally { if (!ac.signal.aborted) setLoading(false); }`**"],
        ["SDK lacks `AbortSignal`", "Fallback `let ignore = false` flag flipped in cleanup"]
      ],
      note: "For production apps, **TanStack Query / SWR** eliminates re-implementing this pattern in every component."
    },
    groups: [
      [
        "Non-obvious UX trap",
        [
          ["Old order stays visible during load", "Clear stale order (or lock action buttons while `order.id !== orderId`) so users never act on the wrong order!"]
        ]
      ]
    ],
    measure: [
      "**Test:** resolve mock #101 *after* mock #102 in Vitest/Playwright and assert the screen still shows **#102**."
    ],
    code: {
      lang: "js",
      src: "const isAbort = (err, signal) => signal.aborted || err?.name === 'AbortError';\nconsole.log('intentional cancel:', isAbort({ name: 'AbortError' }, { aborted: true }));",
      see: "`intentional cancel: true` — suppress fake error alerts on cleanup aborts."
    },
    add: "Senior engineers catch **all 3 subtle holes** (`res.json()` post-header abort, unguarded **`finally { setLoading(false) }`**, and **wrong-order action buttons**), compare **`AbortController` vs `ignore` flag vs `latestReqId`**, and recommend **TanStack Query** with `{ signal }`."
  },
  sources: [
    ["React Docs: Fetching Data in Effects (Race Conditions)", "https://react.dev/reference/react/useEffect#fetching-data-with-effects"],
    ["MDN: `AbortController`", "https://developer.mozilla.org/en-US/docs/Web/API/AbortController"],
    ["TanStack Query Docs: Query Cancellation (`signal`)", "https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation"]
  ],
  code: `import { useEffect, useState } from 'react';

export function OrderDetails({ orderId }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController(); // fresh per orderId!
    setOrder(null);   // never leave Order #101 clickable under #102!
    setError(null);
    setLoading(true);

    async function loadOrder() {
      try {
        const res = await fetch(\`/api/orders/\${orderId}\`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
        const data = await res.json();

        // Guard AFTER res.json() too (abort may happen mid-parse!)
        if (controller.signal.aborted) return;
        setOrder(data);
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted) return;
        setError(err.message);
      } finally {
        // CRITICAL: don't kill Order #102's spinner when Order #101 aborts!
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadOrder();
    return () => controller.abort(); // cancels stale HTTP request immediately!
  }, [orderId]);

  if (loading) return <p>Loading order #{orderId}...</p>;
  if (error) return <p role="alert">{error}</p>;
  return <h2>Order #{order.id}: {order.total}</h2>;
}`,
  walk: [
    "Creates a brand-new `AbortController` inside `useEffect` whenever `orderId` changes and aborts the previous one in cleanup.",
    "Resets `order` to `null` immediately on `orderId` switch so a user can't accidentally click *Refund* on Order #101 while viewing Order #102.",
    "Checks `controller.signal.aborted` **after `await res.json()`**, inside `catch`, **and inside `finally`** (preventing the premature spinner-off bug!).",
    "Ignores `AbortError` cleanly so fast tab switching never flashes a fake error alert."
  ],
  blocks: {
    main: ["jsx", "Race-proof OrderDetails with AbortController"],
    intro: "Compare that boilerplate with how clean **TanStack Query** makes it in real production apps:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Production alternative: TanStack Query (auto-cancel + cache!)",
        src: "const { data: order, isPending, error } = useQuery({\n  queryKey: ['order', orderId],\n  queryFn: async ({ signal }) => {\n    const res = await fetch(\`/api/orders/\${orderId}\`, { signal });\n    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n    return res.json();\n  },\n});",
        notes: [
          "TanStack Query keys cache by `['order', orderId]`, passes `signal` for automatic abort, prevents stale overwrites, deduplicates calls, and retries transient failures!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "d101", label: "Order #101 latency (ms)", min: 100, max: 1200, step: 100, value: 900 },
      { id: "d102", label: "Order #102 latency (ms)", min: 100, max: 1200, step: 100, value: 200 },
      { id: "guarded", label: "AbortController guard? (1=yes, 0=no)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const t102 = 100 + v.d102;
      const race = v.d101 > t102;
      if (!race) return `No race this time: #101 finishes (${v.d101}ms) before #102 (${t102}ms) — <b>but real networks aren't predictable!</b>`;
      return v.guarded
        ? `<b style="color:#4ade80">SAFE!</b> #101 aborted at 100ms; #102 renders at ${t102}ms and stays displayed.`
        : `<b style="color:#f87171">BUG!</b> #102 renders at ${t102}ms, then slow #101 arrives at ${v.d101}ms and <b>OVERWRITES UI with Order #101!</b>`;
    }
  },
  exercises: [
    [
      "Find the sneaky `finally` bug",
      "A dev adds `AbortController` and ignores `AbortError`, yet keeps `finally { setLoading(false); }`. User clicks #101 then #102. What happens?",
      "When does #101's `finally` run?",
      "Right when #101 aborts — turning **`loading` to `false` while #102 is still fetching!** Wrap it in `if (!controller.signal.aborted)`."
    ],
    [
      "Does debouncing eliminate fetch races?",
      "You debounce a search box by 300 ms. A user pauses 350 ms on `'a'` (slow 2 s API) then types `'ab'` and pauses 350 ms (fast 100 ms API). Can `'a'` overwrite `'ab'`?",
      "Are both requests in flight at once?",
      "**Yes!** `'a'` and `'ab'` overlap on the network, so debounce alone does **not** fix races — always pair with `AbortController` / `ignore`!"
    ],
    [
      "Why check `signal.aborted` after `await res.json()`?",
      "Didn't `fetch(..., { signal })` already throw `AbortError`?",
      "What if abort runs *after* headers arrive?",
      "If abort happens while parsing the JSON body, `res.json()` may already be finishing without throwing — checking `if (signal.aborted) return;` closes that gap 100%."
    ]
  ],
  myths: [
    ["HTTP requests always come back in the order they were sent.", "False! DB load, caching, CDNs and packet routing reorder responses constantly."],
    ["Debouncing a search input completely prevents stale race conditions.", "It cuts request count only — two debounced calls can still overlap and finish out of order."],
    ["`AbortController` works automatically with `finally { setLoading(false) }`.", "No! An aborted request still runs its `finally` block and can turn off the **next** request's spinner!"],
    ["`fetch()` throws automatically on HTTP `404` or `500`.", "No — `fetch()` only rejects on network failure or abort; always check **`if (!res.ok)`**!"],
    ["Ignoring `AbortError` isn't needed inside `catch`.", "Without ignoring it, every quick click/navigation flashes a fake red error message."]
  ],
  mistakes: [
    "Writing `finally { setLoading(false); }` without `if (!controller.signal.aborted)`.",
    "Forgetting to ignore `AbortError` inside `catch`.",
    "Leaving stale Order #101 action buttons clickable while Order #102 is loading.",
    "Assuming `debounce` fixes out-of-order responses."
  ],
  say: "HTTP responses do not arrive in FIFO order, so clicking Order 101 then quickly clicking Order 102 lets a slower 101 reply overwrite 102. Inside useEffect I fix this by creating a fresh AbortController per run, passing its signal to fetch, and calling controller.abort() in cleanup — or using a let ignore = false flag when calling an SDK that does not accept AbortSignal. I guard every state update after each await, ignore AbortError in catch so intentional cancellation never shows a fake error, and crucially guard finally with if (!controller.signal.aborted) so the cancelled request cannot turn off the newer request's loading spinner. I also clear stale order data immediately, and in production apps prefer TanStack Query keyed by orderId with signal passed through.",
  follow: [
    "To be sure the bug never regresses, I write a Playwright or Vitest test that holds two deferred responses and deliberately resolves order 101 after order 102, asserting the UI keeps showing order 102.",
    ["Why guard `finally { setLoading(false) }`?", "The aborted request's `finally` runs while the newer request is still in flight, turning off the loading spinner prematurely."],
    ["What if your API client doesn't accept `AbortSignal`?", "Use a `let ignore = false;` flag per effect run, flip `ignore = true` in cleanup, and guard every `setState` with `if (!ignore)`."],
    ["Why check `signal.aborted` after `await res.json()`?", "An abort firing while parsing JSON might not throw from `fetch`, so re-checking blocks stale writes."],
    ["How does TanStack Query solve this cleanly?", "Keys responses by `['order', orderId]`, passes `{ signal }` to cancel obsolete fetches, and prevents older keys from writing to the active view."]
  ],
  check: [
    ["Which cleanup API actually cancels an in-flight `fetch()` request?", "`AbortController` (`controller.abort()` in `useEffect` cleanup)."],
    ["Which error name should you ignore inside `catch` when aborting a `fetch`?", "`AbortError`."]
  ],
  quiz: [
    ["What subtle bug happens if `finally { setLoading(false) }` is unguarded?", "The aborted older request turns off the loading spinner while the newer request is still running!"],
    ["Does `debounce` prevent fetch race conditions?", "**No** — two debounced requests can still overlap and return out of order."],
    ["What pattern handles race conditions for Promises that don't accept `AbortSignal`?", "A per-effect **`let ignore = false;`** flag flipped to `true` in cleanup."],
    ["Does `fetch()` reject on HTTP `500`?", "**No** — always check `if (!res.ok) throw ...`."]
  ],
  keys: [
    "Networks reorder replies — slow **#101** overwrites fast **#102** unless guarded.",
    "Use **`AbortController`** in cleanup + ignore **`AbortError`** + check **`res.ok`**.",
    "Guard **`signal.aborted`** after `res.json()` **AND inside `finally`**!",
    "Clear stale data during load; in production use **TanStack Query** (`queryKey` + `signal`)."
  ],
  moreKeys: [
    "Use `let ignore = false` for non-abortable SDK promises; `latestReqId` ref for event handlers.",
    "Test races deterministically by resolving the older mock *after* the newer one."
  ],
  rule: "Abort the old request, ignore `AbortError`, guard `finally`, and never trust network order.",
  portal: {
    good: [
      "Create `AbortController` per effect run; abort in cleanup, ignore `AbortError`, check `res.ok`.",
      "Guard `signal.aborted` after `res.json()` AND inside `finally`; prefer TanStack Query in prod."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "async", "hooks"],
      src: "finally {\n  if (!controller.signal.aborted) setLoading(false);\n}"
    }
  }
});
