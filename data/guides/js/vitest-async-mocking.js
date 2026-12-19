registerGuide("vitest-async-mocking", {
  id: "vitest-async-mocking",
  track: "js",
  order: 20,
  level: "Medium",
  title: "Test async code with Vitest: fake timers, mocked fetch, and module mocks",
  concepts: ["testing", "vitest", "async", "mocking"],
  goal: "You will be able to write fast, deterministic async tests in Vitest using `vi.useFakeTimers()` (including `advanceTimersByTimeAsync`!), safe `fetch` mocking (and when MSW wins), clean module mocks (`vi.mock` hoisting + `vi.restoreAllMocks`), and zero flaky unhandled-rejection tests.",
  expects: "Interviewers check whether you actually know **how async Vitest tests break**: forgetting `vi.useRealTimers()` in `afterEach`, advancing sync timers when promises are queued (needing `advanceTimersByTimeAsync`!), **not awaiting** `expect(...).rejects`, leaking mocks across tests, and knowing **MSW** beats hand-stubbing `fetch` for integration tests.",
  ask: [
    "How do you test debounce/retry timers cleanly in Vitest without `sleep()`?",
    "How do you test rejected promises cleanly with `expect(...).rejects`?",
    "Why is `vi.mock()` hoisted, and how do you avoid leaking mocks between tests?",
    "When should you mock `fetch` directly vs use MSW?"
  ],
  words: [
    ["Vitest", "Fast Vite-native test runner sharing your app's Vite config, TS/ESM transform and Jest-like API (`vi`)."],
    ["Fake timers", "`vi.useFakeTimers()` replaces `setTimeout`, `setInterval` and `Date.now` with a controllable virtual clock."],
    ["`advanceTimersByTimeAsync`", "Advances the fake clock *and* flushes queued Promise microtasks between ticks (essential for async retry/fetch!)."],
    ["`vi.fn()`", "A spy/mock function recording every call's arguments, count and return value."],
    ["`vi.spyOn(obj, 'method')`", "Wraps an existing method so you can observe or temporarily override it (restored by `vi.restoreAllMocks()`)."],
    ["`vi.stubGlobal('fetch', fn)`", "Safely replaces global `fetch` for a test (reverted by `vi.unstubAllGlobals()`)."],
    ["`vi.mock(path, factory)`", "Replaces an entire imported module — Vitest **hoists** it to the top of the file before imports!"],
    ["`vi.hoisted()`", "Lets you create variables *before* hoisted `vi.mock()` factories run."],
    ["MSW (Mock Service Worker)", "Intercepts real HTTP requests at the network layer so `fetch`, headers, `res.ok` and parsing all run for real."],
    ["`restoreMocks` / cleanup", "Resetting spies, fake timers and global stubs in `afterEach` so tests never leak state into each other."],
    ["`expect().rejects`", "Vitest assertion waiting for a promise to reject (must always be `await`ed!)."],
    ["Test isolation", "Guaranteeing every test passes identically whether run alone, repeated or in random order."]
  ],
  like: [
    "A movie set with a controllable clock",
    "You wouldn't wait 30 real seconds in a test just to watch a retry backoff timer tick.",
    [
      ["Fake timers (`vi.useFakeTimers()`)", "is a **fast-forward remote** jumping straight 300 ms ahead in 0.1 ms of real time."],
      ["`advanceTimersByTimeAsync`", "is pressing fast-forward *and* letting queued promises finish before the next beep."],
      ["`vi.restoreAllMocks()` / `afterEach`", "is resetting every prop back to neutral between takes so Scene 2 doesn't start with Scene 1's broken window."],
      ["MSW", "is setting up a **real-looking post office down the street** instead of replacing your own envelope-opening code."]
    ]
  ],
  flow: [
    "Setup fake timers / mocks cleanly",
    "Trigger async code under test",
    "Advance async clock or resolve mock",
    "`await` every `.rejects` / assertion",
    "Restore timers, stubs & mocks in `afterEach`"
  ],
  who: ["`beforeEach`", "act", "flush microtasks", "no false greens", "full isolation"],
  read: "The #1 Vitest async bug: **`expect(fn()).rejects.toThrow()` WITHOUT `await`** — the test exits green before the assertion even runs!",
  explain: [
    "Testing async JavaScript with real waits makes suites slow and flaky. Vitest lets you replace time (`vi.useFakeTimers()`), stub globals (`vi.stubGlobal('fetch', ...)`), or mock modules (`vi.mock(...)`) so a 5-second retry backoff test runs in **2 milliseconds** deterministically.",
    "Three traps hit almost every team: (1) using sync `advanceTimersByTime` when a retry loop mixes timers *and* `await` (fix: **`await vi.advanceTimersByTimeAsync(ms)`**!), (2) forgetting to reset fake timers/globals in `afterEach`, leaking broken state to unrelated test files, and (3) referencing a local variable inside a hoisted `vi.mock()` factory without **`vi.hoisted()`**.",
    "For HTTP calls in integration tests, prefer **MSW** over stubbing `global.fetch` directly — MSW intercepts real `fetch` calls cleanly, catches broken URLs/headers and avoids hand-coding fake `Response` objects."
  ],
  steps: [
    [
      "Test timers instantaneously with fake timers",
      "Call `vi.useFakeTimers()` in `beforeEach` and `vi.useRealTimers()` in `afterEach`.",
      "Prefer `await vi.advanceTimersByTimeAsync(ms)` whenever timers interact with `Promise` / `async` code so microtasks flush between each timer tick!"
    ],
    [
      "Test rejected promises with `await expect(...).rejects`",
      "Always write `await expect(load()).rejects.toThrow('HTTP 500')` — never drop `await`!",
      "Combine fake timers + `.rejects` carefully: attach the `.rejects` assertion **before** advancing the timer so Node never flags a temporary unhandled rejection!"
    ],
    [
      "Stub `fetch` safely (or prefer MSW)",
      "For tiny unit tests, use `vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(...), { status: 200 })))` and call `vi.unstubAllGlobals()` in `afterEach`.",
      "Returning a real `new Response(...)` tests `res.ok` and `res.json()` faithfully — unlike fake `{ json: async () => ... }` objects!"
    ],
    [
      "Understand `vi.mock()` hoisting & `vi.hoisted()`",
      "Vitest hoists every top-level `vi.mock('./mod', () => ...)` *above* all `import` lines. Any helper variable referenced inside that factory must be wrapped in `vi.hoisted(() => ...)`.",
      "Using a plain `const mockFn = vi.fn()` above `vi.mock` throws `Cannot access 'mockFn' before initialization` (TDZ!)."
    ],
    [
      "Reset cleanly between every test",
      "Use `afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); })` — or enable `restoreMocks: true` / `unstubGlobals: true` in `vitest.config.ts`.",
      "Guarantees zero order-dependent flaky tests."
    ],
    [
      "Avoid over-mocking your own modules",
      "Mock external boundaries (HTTP via MSW, clock, randomness, payment SDK) — keep your own helpers, parsers and child components real.",
      "Tests that mock everything pass even when the real app is broken."
    ]
  ],
  detail: {
    gives: "Fake async timers, real `Response` / MSW stubs, `vi.hoisted` and automatic `afterEach` cleanup keep async tests running in milliseconds with zero flake.",
    not: "Fake timers do **not** simulate real browser layout timing or network jitter — keep critical journeys covered by Playwright E2E tests.",
    cards: {
      1: {
        rows: [
          ["vi.advanceTimersByTime(ms)", "Sync only", "Misses Promises queued *between* timer ticks (retries!)."],
          ["await vi.advanceTimersByTimeAsync(ms)", "Async-safe", "Flushes microtasks cleanly after every timer tick!"]
        ],
        read: "For retry-with-backoff tests, `advanceTimersByTimeAsync` is the difference between passing cleanly and mysterious hangs."
      }
    }
  },
  tables: [
    {
      at: 5,
      title: "`clearAllMocks` vs `resetAllMocks` vs `restoreAllMocks`",
      head: ["Method", "Clears call history?", "Wipes mock implementation?", "Restores original `spyOn`?"],
      rows: [
        ["`vi.clearAllMocks()`", "Yes", "No", "No"],
        ["`vi.resetAllMocks()`", "Yes", "**Yes** (returns `undefined`)", "No"],
        ["`vi.restoreAllMocks()`", "Yes", "Yes (for spies)", "**Yes**"]
      ],
      note: "The #1 Vitest surprise: `clearAllMocks` keeps your `mockResolvedValue` from test 1, leaking it into test 2!"
    }
  ],
  more: {
    2: {
      how: "Order for timer + rejection tests: attach the assertion **before** advancing the clock!",
      lang: "js",
      code: "// const promise = retryFetch();\n// const check = expect(promise).rejects.toThrow('fail'); // attach FIRST!\n// await vi.advanceTimersByTimeAsync(1000);\n// await check;",
      see: "Attaching `expect(...).rejects` first prevents spurious Node `UnhandledPromiseRejection` errors during the tick!"
    },
    3: {
      trade: "`new Response(body, { status: 404 })` tests real `res.ok` and headers; for multi-endpoint integration tests, MSW scales far better."
    }
  },
  staff: [
    "Set global safety defaults inside **`vitest.config.ts`** (`restoreMocks: true`, `clearMocks: true`, `unstubGlobals: true`) so clean isolation happens automatically across hundreds of test files instead of relying on every engineer remembering `afterEach`.",
    "Always verify **negative paths** too: `404`/`500` (testing `res.ok`), timeouts (`AbortError`), retry exhaustion, and stale responses arriving out of order.",
    "Watch out for **`vi.mock` inside `it()`** — `vi.mock` is hoisted to file top and applies to the whole module file; for per-test overrides use `vi.mocked(fn).mockResolvedValueOnce(...)` or `vi.doMock` + `vi.resetModules()`.",
    "Prefer **MSW** for frontend integration suites so `fetch`, headers, JSON parsing and error statuses execute through the real network pipeline, keeping Playwright E2E free for real-browser journeys."
  ],
  deeper: {
    titles: [
      "Automate cleanup in `vitest.config.ts`",
      "Test failure paths & out-of-order replies",
      "Per-test overrides vs hoisted `vi.mock`",
      "Scale with MSW for integration tests"
    ],
    next: ["testing-basics", "promise-combinators", "debounce-throttle-full"]
  },
  practice: {
    title: "Async Vitest checklist",
    after: 1,
    points: [
      ["Always `await` async assertions", "`await expect(p).rejects...` and `await findByRole(...)`."],
      ["Attach `.rejects` before advancing timers", "Avoids spurious unhandled rejections."],
      ["Use real `new Response(...)` or MSW", "Never hand-fake `{ ok: true, json: () => {} }` when `Response` is built in."]
    ]
  },
  senior: {
    layers: {
      title: "Most common Vitest async failures",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["Test passes even when promise never throws", "Missing `await` before `expect(fn()).rejects`", "Add `await` (enable lint rule)"],
        ["Retry backoff test hangs forever", "Used sync `advanceTimersByTime` with Promises", "Use `await vi.advanceTimersByTimeAsync(ms)`"],
        ["`Cannot access 'mockX' before init` in `vi.mock`", "`vi.mock` hoisted above `const mockX`", "Wrap setup in `vi.hoisted(() => ...)`"],
        ["Spurious `UnhandledPromiseRejection`", "Timer rejected before `expect().rejects` attached", "Create `const p = expect(...).rejects...` *before* advancing clock"],
        ["Test 2 fails only when run after Test 1", "Leaked fake timers or global `fetch` stub", "Clean up in `afterEach` + `vitest.config.ts`"]
      ],
      note: "Enabling ESLint `@vitest/valid-expect` + `no-floating-promises` catches forgotten `await`s on `.rejects` automatically."
    },
    groups: [
      [
        "Clean `vitest.config.ts` defaults",
        [
          ["Automate reset", "`test: { restoreMocks: true, unstubGlobals: true, clearMocks: true }` prevents cross-test contamination."]
        ]
      ]
    ],
    measure: [
      "**Test stability:** run `vitest run --shuffle` occasionally to prove zero hidden order dependencies."
    ],
    code: {
      lang: "js",
      src: "// Real Response works identically in Node 18+ and browsers\nconst res404 = new Response(JSON.stringify({ error: 'missing' }), { status: 404 });\nconsole.log('ok:', res404.ok, '| status:', res404.status);",
      see: "`ok: false | status: 404` — tests real `fetch` status handling with zero brittle fake objects."
    },
    add: "Senior engineers understand Vitest's async mechanics deeply: `advanceTimersByTimeAsync` vs sync ticks, attaching `.rejects` before advancing timers, `vi.hoisted` for `vi.mock` factories, `clear` vs `reset` vs `restore`, real `Response`/MSW over fake objects, and running `--shuffle` to verify isolation."
  },
  sources: [
    ["Vitest Docs: Mocking & Fake Timers", "https://vitest.dev/guide/mocking.html"],
    ["Vitest Docs: `vi` API (`hoisted`, `stubGlobal`)", "https://vitest.dev/api/vi.html"],
    ["MSW: Official Getting Started", "https://mswjs.io/docs/getting-started"]
  ],
  code: `// Example Vitest file: search.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockFn = vi.hoisted(() => vi.fn());
vi.mock('./analytics', () => ({ track: mockFn }));

describe('async fetch & timer helpers', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('handles HTTP 404 cleanly with real Response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response('Not Found', { status: 404 })
    ));
    // Always await expect(...).rejects!
    await expect(fetch('/missing').then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
    })).rejects.toThrow('HTTP 404');
  });

  it('advances fake timers AND flushes promises', async () => {
    const delayed = () => new Promise(r => setTimeout(() => r('done'), 300));
    const p = delayed();
    await vi.advanceTimersByTimeAsync(300);
    await expect(p).resolves.toBe('done');
  });
});`,
  walk: [
    "`vi.hoisted()` lets `mockFn` exist *before* the hoisted `vi.mock('./analytics', ...)` factory runs.",
    "`afterEach` restores real timers, unstubs globals and restores spies so tests stay completely isolated.",
    "Using a real `new Response(..., { status: 404 })` validates `r.ok === false` accurately.",
    "`await vi.advanceTimersByTimeAsync(300)` advances the clock AND flushes queued Promise microtasks.",
    "Every `.rejects` / `.resolves` assertion is `await`ed so nothing escapes silently."
  ],
  blocks: {
    main: ["javascript", "Vitest async test template: hoisted mock, fake timers & Response"],
    intro: "Keep this template handy for async Vitest suites — then check the ordering trick for timer rejections.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "attach .rejects BEFORE advancing fake timers",
        src: "// Prevent temporary UnhandledPromiseRejection warning:\n// const p = timeoutAfter(500);\n// const assertion = expect(p).rejects.toThrow('Timeout');\n// await vi.advanceTimersByTimeAsync(500);\n// await assertion;",
        notes: [
          "Starting the `expect(p).rejects` handler before ticking the clock ensures Node sees a rejection handler immediately."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "issue", label: "Vitest symptom", options: ["Retry loop hangs under fake timers", "`Cannot access 'fn' before init` in vi.mock", "Test passes even when promise never rejects", "Spurious unhandled rejection on timer test", "Mock leaks from Test 1 into Test 2"] }
    ],
    run: v => {
      const m = {
        "Retry loop hangs under fake timers": "<b>Fix:</b> Replace sync <code>vi.advanceTimersByTime</code> with <b><code>await vi.advanceTimersByTimeAsync(ms)</code></b> so promises flush between ticks.",
        "`Cannot access 'fn' before init` in vi.mock": "<b>Fix:</b> Declare the variable with <b><code>vi.hoisted(() =&gt; vi.fn())</code></b> because <code>vi.mock</code> is hoisted above imports.",
        "Test passes even when promise never rejects": "<b>Fix:</b> Add <b><code>await</code></b> in front of <code>expect(p).rejects.toThrow(...)</code>!",
        "Spurious unhandled rejection on timer test": "<b>Fix:</b> Assign <code>const check = expect(p).rejects...</code> <i>before</i> calling <code>advanceTimersByTimeAsync</code>.",
        "Mock leaks from Test 1 into Test 2": "<b>Fix:</b> Call <code>vi.restoreAllMocks()</code> + <code>vi.unstubAllGlobals()</code> + <code>vi.useRealTimers()</code> in <code>afterEach</code> (or enable in <code>vitest.config.ts</code>)."
      };
      return m[v.issue];
    }
  },
  exercises: [
    [
      "Fix the hoisted `vi.mock` TDZ error",
      "Why does `const track = vi.fn(); vi.mock('./a', () => ({ track }));` throw `ReferenceError`?",
      "Where does Vitest move `vi.mock`?",
      "`vi.mock` is hoisted to the top *above* `const track`. Fix with `const track = vi.hoisted(() => vi.fn());`."
    ],
    [
      "Spot the false-green test",
      "`it('fails', () => { expect(Promise.reject(new Error('x'))).rejects.toThrow('x'); });` — what is missing?",
      "Make the test async and wait.",
      "`async` + `await` (or `return`) before `expect(...).rejects.toThrow(...)`."
    ],
    [
      "Pick `clearAllMocks` vs `restoreAllMocks`",
      "Which resets `vi.spyOn(Date, 'now').mockReturnValue(0)` back to the real `Date.now`?",
      "`clear` only clears call history.",
      "`vi.restoreAllMocks()`."
    ]
  ],
  myths: [
    ["`vi.advanceTimersByTime(ms)` flushes awaited Promises too.", "Only `await vi.advanceTimersByTimeAsync(ms)` flushes Promise microtasks between timer ticks."],
    ["`vi.clearAllMocks()` resets `mockResolvedValue`.", "It only clears call counts/args; use `resetAllMocks` / `restoreAllMocks` (or `mockResolvedValueOnce`)."],
    ["`vi.mock` runs where it appears in the file.", "Top-level `vi.mock()` is hoisted *above* all imports."],
    ["Fake `{ json: async () => ... }` is as good as `new Response(...)`.", "Real `Response` checks `status`, `ok`, headers and body consumption accurately."],
    ["`expect(p).rejects.toThrow()` works without `await`.", "Without `await` or `return`, Vitest finishes the test before checking the rejection!"]
  ],
  mistakes: [
    "Forgetting `vi.useRealTimers()` in `afterEach`.",
    "Forgetting `await` on `expect(...).rejects`.",
    "Using `advanceTimersByTime` instead of `advanceTimersByTimeAsync` on async retries.",
    "Leaking stubbed `global.fetch` across unrelated tests."
  ],
  say: "To test async code deterministically in Vitest, I replace real waits with vi.useFakeTimers and advance using await vi.advanceTimersByTimeAsync so Promise microtasks flush between ticks — always attaching expect(p).rejects before ticking so no spurious unhandled rejections fire, and always awaiting every rejects assertion. For HTTP I prefer MSW in integration tests or vi.stubGlobal with a real Response in small unit tests. And because Vitest hoists vi.mock above imports, I declare factory variables with vi.hoisted and enforce automatic restoreMocks, unstubGlobals and useRealTimers in afterEach or vitest.config.ts.",
  follow: [
    "I also distinguish clearAllMocks — which wipes only call history — from resetAllMocks and restoreAllMocks, and periodically run vitest --shuffle to verify no hidden test-order dependencies slipped in.",
    ["Difference between `clearAllMocks`, `resetAllMocks` and `restoreAllMocks`?", "`clear` wipes call history only; `reset` also clears mock implementations; `restore` additionally restores original `spyOn` implementations."],
    ["Why do you need `vi.hoisted()`?", "Vitest hoists `vi.mock()` above imports, so normal `const` declarations sit in the TDZ when the factory runs."],
    ["Why use `advanceTimersByTimeAsync` instead of `advanceTimersByTime`?", "Async code like retries chains Promises across timer ticks; the async variant flushes microtasks cleanly between ticks."],
    ["Why use MSW over stubbing `global.fetch` in integration tests?", "MSW intercepts at the network layer so real `fetch`, headers, status codes and parsing run end to end."]
  ],
  check: [
    ["What must you put before `expect(fn()).rejects.toThrow()`?", "`await` (or `return`)."],
    ["Which fake-timer method flushes Promises between ticks?", "`await vi.advanceTimersByTimeAsync(ms)`."]
  ],
  quiz: [
    ["Which helper declares variables accessible inside hoisted `vi.mock` factories?", "`vi.hoisted()`."],
    ["Which method restores a `vi.spyOn` back to the real function?", "`vi.restoreAllMocks()`."],
    ["When testing a timer that rejects, should you attach `expect().rejects` before or after advancing the clock?", "**Before**."],
    ["What Vitest CLI flag helps catch tests leaking state into later tests?", "`--sequence.shuffle` (or `--shuffle`)."]
  ],
  keys: [
    "`vi.useFakeTimers()` + `await vi.advanceTimersByTimeAsync(ms)` for async timers.",
    "Always `await expect(p).rejects...` — attach before advancing rejecting timers.",
    "Use `vi.hoisted()` for variables read inside hoisted `vi.mock()` factories.",
    "Always clean up (`restoreMocks`, `unstubGlobals`, `useRealTimers`) per test."
  ],
  moreKeys: [
    "Prefer MSW (or real `new Response(...)`) over hand-faked fetch objects.",
    "`clear` keeps mock behaviour; `reset` wipes it; `restore` puts originals back."
  ],
  rule: "Mock only external boundaries, await every async assertion, flush timers asynchronously, and reset everything after every test.",
  portal: {
    good: [
      "Use `vi.useFakeTimers()` + `await vi.advanceTimersByTimeAsync(ms)` and attach `.rejects` before advancing.",
      "Wrap `vi.mock` factory variables in `vi.hoisted()`, always `await expect().rejects`.",
      "Use MSW (or real `new Response`) and automate `restoreMocks`/`unstubGlobals` in config."
    ],
    code: {
      lang: "javascript",
      tags: ["testing", "vitest", "async", "mocking"],
      src: "await vi.advanceTimersByTimeAsync(300);\nawait expect(p).resolves.toBe('done');"
    }
  }
});
