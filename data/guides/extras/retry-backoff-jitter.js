registerGuide("retry-backoff-jitter", {
  id: "retry-backoff-jitter",
  track: "extras",
  order: 6,
  level: "Medium",
  title: "retry with exponential backoff, jitter and abort",
  concepts: ["async", "reliability", "networking", "algorithms"],
  goal: "You will be able to write a **production-safe `retry(fn, opts)` utility** with **exponential backoff** (`base * 2^attempt` capped at `maxDelay`), **full jitter** (preventing thundering-herd retry storms!), **`AbortSignal` cancellation *during the sleep too***, **`shouldRetry` filtering** (retry `5xx`/`429`/network, **never** `400`/`401`/`404`!), and **`Retry-After` header awareness**!",
  expects: "Very common Medium async-utility question (frontend API clients, uploads, microservices). Interviewers immediately check **4 traps**: (1) retrying **400/401/403/404** client errors, (2) forgetting **jitter** (thundering herd!), (3) **not waking up `sleep(delay)` on `abort`** (leaks timers & hangs UI!), and (4) **retrying non-idempotent `POST`s** without an idempotency key!",
  ask: [
    "Write a `retry(fn, { retries, baseDelay, maxDelay, signal, shouldRetry })` helper.",
    "Why is **jitter** critical on top of exponential backoff?",
    "How do you make `sleep(ms, signal)` **cancel immediately** and clean up its timer/listener?",
    "Which HTTP errors should you **retry**, and which should you **never retry** (and what about `POST`)?"
  ],
  words: [
    ["Exponential backoff", "Doubling the wait after each failure: `base * 2^attempt` (`200 → 400 → 800 → 1600 ms`), capped at `maxDelay`."],
    ["Jitter (full jitter)", "Randomizing backoff (`Math.random() * cap`) so 10,000 failed clients don't all hammer the recovering server at the **exact same millisecond**!"],
    ["Thundering herd", "Synchronized retry spike from thousands of clients retrying on identical backoff intervals — knocks a recovering server straight back down!"],
    ["Idempotent operation", "Safe to run multiple times with the same outcome (`GET`, `PUT`, `DELETE`, or `POST` with an **`Idempotency-Key`** header!)."],
    ["Retryable status codes", "Transient failures worth retrying: network errors, **`429` (Rate Limit)**, **`502` / `503` / `504`**, and timeouts."],
    ["Non-retryable status codes", "Permanent client/auth bugs: **`400`, `401`, `403`, `404`, `422`** — retrying them just wastes bandwidth and delays error UX!"],
    ["`Retry-After` header", "HTTP response header on `429` / `503` telling the client *exact* seconds (or HTTP date) to wait before retrying."],
    ["Abortable `sleep(ms, signal)`", "Timer Promise listening to `signal` `'abort'` — clears `setTimeout` immediately, removes `'abort'` listener on normal resolve, and rejects with `AbortError`!"],
    ["`maxDelay` cap", "Upper ceiling (e.g. `10_000 ms`) stopping exponential backoff from exploding to hours on large retry counts."],
    ["Already-aborted check", "Checking `signal?.throwIfAborted?.()` before attempt 0 so cancelled calls never fire a wasted request."],
    ["Retry budget / circuit breaker", "System-level safeguard limiting total retries (e.g. max 10–20% of traffic) so retries don't amplify an outage into a meltdown."],
    ["`DOMException('Aborted', 'AbortError')`", "Standard Web error shape returned when `AbortSignal` cancels `retry` (never retried!)."]
  ],
  like: [
    "Redialing a busy restaurant phone line with 500 hungry callers",
    "This explains exponential backoff AND full jitter instantly!",
    [
      ["Fixed retry every 1 s", "All 500 callers slam redial at `t = 1 s, 2 s, 3 s` — the phone line stays jammed forever (**thundering herd**!)."],
      ["Exponential backoff + **full jitter**", "Each caller waits a **random** window inside `0..2s`, then `0..4s`, then `0..8s` — spreading calls smoothly so everyone gets through!"],
      ["Abortable `sleep`", "Hanging up immediately if the user closes the page — instead of holding the line asleep for 8 seconds!"]
    ]
  ],
  flow: [
    "Check `signal?.throwIfAborted()` before each attempt",
    "Run `await fn(attempt, signal)`",
    "Succeeded? Return result immediately!",
    "Failed -> aborted OR `attempt === retries` OR `!shouldRetry(err)`? **Re-throw immediately!**",
    "Wait **`sleep(jitteredDelay, signal)`** (capped at `maxDelay`, honoring `Retry-After`) -> loop!"
  ],
  who: ["`2^attempt` + cap", "**full jitter**", "abortable `sleep`", "no `4xx` retry", "idempotency key"],
  read: "Retry **only transient idempotent failures** with **capped exponential backoff + full jitter**, and make **`sleep()` abort immediately** with clean timer + listener cleanup!",
  explain: [
    "Retrying immediately in a `while` loop turns a brief 2-second hiccup into a self-inflicted DDoS. **Exponential backoff** (`Math.min(maxDelay, baseDelay * 2 ** attempt)`) gives the server breathing room; **full jitter** (`Math.random() * cap`) spreads thousands of clients smoothly across time so they never synchronize into a **thundering herd**!",
    "Equally important is knowing **what NOT to retry**: never retry **`400`, `401`, `403`, `404`, `422`** (they won't magically succeed!), **never retry `AbortError`**, and **never blindly retry non-idempotent `POST` requests** (like charging a credit card!) without an **`Idempotency-Key`** header! When a server responds `429` or `503` with a **`Retry-After`** header, respect it instead of guessing.",
    "Finally, make **`sleep(ms, signal)` truly abortable**: (1) reject immediately if `signal.aborted`; (2) attach an `'abort'` listener that calls `clearTimeout(id)` and rejects with `signal.reason`; (3) **remove the `'abort'` listener** when the timer finishes normally so a long-lived `AbortSignal` never leaks memory!"
  ],
  steps: [
    [
      "Check `signal?.aborted` upfront (fail fast!)",
      "Throw `signal.reason ?? abortError()` before running attempt `0` so already-cancelled actions make zero network calls.",
      "Pass `signal` straight through to `fn(attempt, signal)` so callers wire it to `fetch()`!"
    ],
    [
      "Distinguish retryable vs non-retryable errors via `shouldRetry`",
      "Retry: network failures, `429`, `502`, `503`, `504`, `408`. Do **NOT** retry: `400`, `401`, `403`, `404`, `422`, or **`AbortError`**!",
      "Always re-throw immediately if `signal?.aborted` or `!shouldRetry(err, attempt)`."
    ],
    [
      "Compute capped exponential backoff + **full jitter**",
      "`const cap = Math.min(maxDelay, baseDelay * 2 ** attempt);` → **`const delay = Math.random() * cap;`** (AWS's classic 'Full Jitter' formula — proven in simulations to cut peak load drastically over unjittered backoff!).",
      "If `err.retryAfterMs` is provided from a `Retry-After` header, clamp to `Math.min(maxDelay, Math.max(delay, err.retryAfterMs))`."
    ],
    [
      "Write a leak-free abortable `sleep(ms, signal)`",
      "Clear `setTimeout` if `abort` fires, AND call `signal.removeEventListener('abort', onAbort)` inside `setTimeout`'s resolve callback!",
      "Zero dangling timers, zero leaked listeners on long-lived signals!"
    ],
    [
      "Beware retrying **non-idempotent** writes (`POST`)",
      "If `POST /orders` succeeded on the server right before the Wi-Fi dropped, retrying **charges the customer twice**! Require an **`Idempotency-Key`** UUID generated once before the retry loop (so the server deduplicates retries!).",
      "The browser can't know whether a lost answer means 'not done' or 'done, but you didn't hear it'."
    ],
    [
      "Protect the whole system with sensible caps",
      "Default small budgets for interactive UI (`retries: 2–3`, `baseDelay: 200 ms`, `maxDelay: 5_000 ms`) — don't leave a user staring at a spinner for 60 seconds! Surface clear error + manual Retry button once exhausted.",
      "Retries help with short problems. With long ones, they only make people wait and add load."
    ]
  ],
  detail: {
    gives: "Resilient API recovery against transient network blips and `429`/`503` spikes — with zero thundering herd, zero double-charges, and instant abort.",
    not: "Retries are **not** a substitute for timeouts or fixing overloaded backends — combining **per-attempt timeout + bounded retries + jitter** is the real production pattern!"
  },
  tables: [
    {
      at: 2,
      title: "What to retry vs what NOT to retry",
      head: ["Error / Status", "Retry?", "Note"],
      rows: [
        ["Network error / timeout", "**Yes** (if idempotent!)", "Brief Wi-Fi/packet blip"],
        ["`429 Too Many Requests`", "**Yes**", "Respect **`Retry-After`** header!"],
        ["`502` / `503` / `504`", "**Yes**", "Transient gateway/upstream outage"],
        ["`400` / `403` / `404` / `422`", "**No!**", "Permanent client/validation bug"],
        ["`401 Unauthorized`", "**No** (refresh token once instead)", "Not a transient blip"],
        ["`AbortError` / `signal.aborted`", "**No!**", "User intentionally cancelled!"]
      ],
      note: "For `POST` mutations, always attach one **`Idempotency-Key`** UUID generated *before* attempt 0."
    }
  ],
  more: {
    3: {
      how: "Compare unjittered backoff vs Full Jitter ranges across attempts 0–4:",
      lang: "js",
      code: "const base = 200, max = 3000;\nfor (let a = 0; a < 5; a++) {\n  const cap = Math.min(max, base * 2 ** a);\n  console.log(`attempt ${a}: cap=${cap}ms | full-jitter range=[0, ${cap}]ms`);\n}",
      out: "attempt 0: cap=200ms | full-jitter range=[0, 200]ms\nattempt 1: cap=400ms | full-jitter range=[0, 400]ms\nattempt 2: cap=800ms | full-jitter range=[0, 800]ms\nattempt 3: cap=1600ms | full-jitter range=[0, 1600]ms\nattempt 4: cap=3000ms | full-jitter range=[0, 3000]ms",
      see: "`maxDelay = 3000 ms` clamps exponential growth cleanly while randomizing each client smoothly across `[0, cap]`!"
    }
  },
  staff: [
    "**`Full Jitter` vs `Equal Jitter`:** AWS Architecture Blog showed **Full Jitter (`random(0, cap)`)** produces dramatically lower peak contention on recovering servers than unjittered backoff or constant backoff.",
    "**Never wait silently on a `60 s` `Retry-After` inside a button click!** Cap wait to your UI timeout budget (e.g. `maxDelay: 5_000`) and return an actionable error if `Retry-After` exceeds it.",
    "**Combine with per-attempt `AbortSignal.timeout()`** (`AbortSignal.any([userSignal, AbortSignal.timeout(5000)])`) so a hung socket times out cleanly *and* respects user cancel!",
    "**Don't forget retry amplification:** 3 layers each retrying 3× (`browser → BFF → API → DB`) multiplies **1 blip into `3 × 3 × 3 = 27` requests**! Retry mostly at one well-chosen layer."
  ],
  deeper: {
    titles: [
      "AWS Full Jitter vs Equal Jitter vs unjittered backoff",
      "Retry amplification across browser → BFF → microservice layers",
      "`Idempotency-Key` headers for safe `POST` retries",
      "Combining user cancel + per-attempt timeout with `AbortSignal.any`"
    ],
    next: ["cancellation-abort-backpressure", "concurrency-promise-pool", "fix-fetch-race"]
  },
  practice: {
    title: "Safe retry defaults for frontend fetches",
    after: 1,
    points: [
      ["Small budget", "`retries: 2`, `baseDelay: 200 ms`, `maxDelay: 4_000 ms`, full jitter."],
      ["Strict `shouldRetry`", "Skip `4xx` (except `429`), skip `AbortError`, skip non-idempotent `POST`s."],
      ["Abortable `sleep`", "Cancels timer immediately and removes `'abort'` listener on resolve."]
    ]
  },
  senior: {
    layers: {
      title: "Production `retry()` checklist",
      head: ["Concern", "Implementation"],
      rows: [
        ["Backoff formula", "`cap = Math.min(maxDelay, baseDelay * 2 ** attempt)`"],
        ["Jitter", "Full jitter: `Math.random() * cap` (prevents thundering herd)"],
        ["Cancellation", "`signal.throwIfAborted()` + abortable `sleep` (clears timer + listener!)"],
        ["Status filter", "Retry `429`/`502`/`503`/`504`/network; **never** `400`/`401`/`403`/`404`/`AbortError`"],
        ["Mutations", "Require **`Idempotency-Key`** UUID before retrying `POST`"],
        ["`Retry-After`", "Parse seconds / HTTP date and respect up to `maxDelay`"]
      ],
      note: "Don't multiply retries across layers (`browser × BFF × backend = 27× storm`!)."
    },
    groups: [
      [
        "Non-obvious gotcha",
        [
          ["Timer leak on normal `sleep` resolve", "If `sleep()` resolves normally and forgets `signal.removeEventListener('abort', onAbort)`, a shared long-lived `AbortSignal` leaks every resolved retry closure!"]
        ]
      ]
    ],
    measure: [
      "**Verify with fake timers:** test retries count, exponential ceiling, immediate abort during sleep, and zero retry on `400` / `AbortError`."
    ],
    code: {
      lang: "js",
      src: "const calcCap = (a, base = 200, max = 3000) => Math.min(max, base * 2 ** a);\nconsole.log([0, 1, 2, 3, 4, 5].map(a => calcCap(a)));",
      see: "`[ 200, 400, 800, 1600, 3000, 3000 ]` — clean exponential growth capped at `maxDelay`!"
    },
    add: "Senior engineers include **full jitter**, write a **leak-free abortable `sleep`**, never retry **`4xx` / `AbortError`**, require **`Idempotency-Key` for `POST`**, honor **`Retry-After`**, and warn about **multi-layer retry amplification**."
  },
  sources: [
    ["AWS Architecture Blog: Exponential Backoff And Jitter", "https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/"],
    ["MDN: `AbortSignal.any()` & `AbortSignal.timeout()`", "https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static"],
    ["MDN: HTTP `Retry-After` Header", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After"]
  ],
  code: `function makeAbortError(signal) {
  return signal?.reason ?? new DOMException('Aborted', 'AbortError');
}

// Abortable sleep with ZERO timer or AbortSignal listener leaks!
function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(makeAbortError(signal));

    const onAbort = () => {
      clearTimeout(timer);
      reject(makeAbortError(signal));
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort); // cleanup!
      resolve();
    }, ms);

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function defaultShouldRetry(err) {
  if (!err || err.name === 'AbortError') return false;
  if (typeof err.status === 'number') {
    return err.status === 429 || err.status >= 500; // NEVER 400/401/403/404!
  }
  return true; // transient network error
}

export async function retry(
  fn,
  { retries = 3, baseDelay = 200, maxDelay = 5000, signal, shouldRetry = defaultShouldRetry } = {}
) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (signal?.aborted) throw makeAbortError(signal);
    try {
      return await fn(attempt, signal);
    } catch (err) {
      const canRetry = attempt < retries && !signal?.aborted && shouldRetry(err, attempt);
      if (!canRetry) throw err;

      const cap = Math.min(maxDelay, baseDelay * 2 ** attempt);
      const jittered = Math.random() * cap; // Full Jitter!
      const waitMs = err.retryAfterMs
        ? Math.min(maxDelay, Math.max(jittered, err.retryAfterMs))
        : jittered;

      await sleep(waitMs, signal);
    }
  }
}`,
  walk: [
    "`for (let attempt = 0; attempt <= retries; attempt++)` executes **1 initial attempt + up to `retries` retries** cleanly without recursion.",
    "`sleep(ms, signal)` rejects immediately if aborted, clears `setTimeout` on abort, and calls `removeEventListener('abort', onAbort)` on normal resolve (zero leaks!).",
    "`defaultShouldRetry` refuses `AbortError` and `4xx` client errors (except `429`), retrying only transient network / `5xx` / `429` failures.",
    "**Full Jitter (`Math.random() * cap`)** prevents thundering-herd spikes, while honoring optional `err.retryAfterMs` clamped to `maxDelay`."
  ],
  blocks: {
    main: ["javascript", "retry() with exponential backoff, full jitter & abortable sleep"],
    intro: "Note how clean combining user cancel + per-attempt timeout is in modern JS:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Combining user cancel + 5s per-attempt timeout with AbortSignal.any",
        src: "const data = await retry(\n  (attempt, sig) => fetch('/api/items', {\n    signal: AbortSignal.any([sig, AbortSignal.timeout(5000)])\n  }).then(r => { if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status }); return r.json(); }),\n  { retries: 3, signal: userController.signal }\n);",
        notes: [
          "One timed-out attempt retries cleanly; if the *user* cancels `userController`, `retry` exits immediately!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "attempt", label: "Failed attempt # (0-based)", min: 0, max: 6, value: 2 },
      { id: "base", label: "baseDelay (ms)", min: 100, max: 500, step: 100, value: 200 },
      { id: "max", label: "maxDelay cap (ms)", min: 1000, max: 10000, step: 1000, value: 4000 }
    ],
    run: v => {
      const cap = Math.min(v.max, v.base * 2 ** v.attempt);
      return `Attempt <b>${v.attempt}</b> failed → raw backoff <code>${v.base * 2 ** v.attempt} ms</code> → capped at <b><code>${cap} ms</code></b><br>
        Full-jitter wait chosen randomly from <b><code>[0 ms, ${cap} ms]</code></b> (spreads clients evenly!).`;
    }
  },
  exercises: [
    [
      "Why add **jitter** to exponential backoff?",
      "10,000 clients all fail at `12:00:00` and use pure `200 * 2^attempt` backoff (no randomness). What happens at `12:00:00.2`, `12:00:00.6`, and `12:00:01.4`?",
      "Synchronized waves.",
      "All 10,000 clients retry in **synchronized waves** (**thundering herd**!), repeatedly crashing the recovering server. Full jitter spreads them smoothly across `[0, cap]`!"
    ],
    [
      "Spot the retry bug on checkout",
      "A dev wraps `fetch('/api/orders', { method: 'POST', body: card })` inside `retry(..., { retries: 3 })`. What disaster can happen on a flaky mobile network?",
      "Server succeeded, response lost.",
      "The **customer gets charged 2–4 times!** Always require an **`Idempotency-Key`** UUID generated once before retrying any `POST`!"
    ],
    [
      "Find the listener leak inside `sleep(ms, signal)`",
      "If `sleep()` resolves when the timer completes, why still call `signal.removeEventListener('abort', onAbort)`?",
      "Shared long-lived `AbortSignal`.",
      "Without removing it, a long-lived `signal` retains the `onAbort` closure + rejected promise handle in memory until the controller is GC'd!"
    ]
  ],
  myths: [
    ["Retrying every failed HTTP request makes apps more reliable.", "Retrying `400`/`401`/`403`/`404` wastes resources, delays errors, and hides bugs!"],
    ["Exponential backoff alone prevents thundering-herd retry spikes.", "Clients failing together still retry in synchronized waves — you **must** add **jitter**!"],
    ["Retrying `POST` requests is safe if you cap retries at 2.", "Even 1 retry can double-charge a card unless the server deduplicates via **`Idempotency-Key`**!"],
    ["Putting retries in browser + BFF + API (3 each) gives 9 retries.", "It **multiplies** them: `3 × 3 × 3 = 27` requests (**retry amplification!**)."],
    ["You only need to check `signal.aborted` *after* `await sleep(delay)`.", "That leaves users waiting 5 seconds and holds dangling timers — cancel **immediately** inside `sleep()`!"]
  ],
  mistakes: [
    "Retrying `4xx` validation/auth errors or `AbortError`.",
    "Omitting jitter on exponential backoff (thundering herd!).",
    "Not aborting `sleep()` immediately (or leaking the `'abort'` listener).",
    "Retrying `POST` mutations without an `Idempotency-Key` header."
  ],
  say: "I write retry with a simple loop up to retries attempts, checking signal.aborted upfront and passing signal through to fn. When an error occurs, I immediately rethrow if aborted, exhausted, or non-retryable — retrying only network errors, 429 and 5xx, never 400, 401, 403, 404 or AbortError, and requiring an Idempotency-Key before ever retrying POST mutations. Wait delay uses capped exponential backoff with AWS-style full jitter (random between 0 and min(maxDelay, base * 2^attempt)) to prevent thundering-herd waves, respecting Retry-After when present. Crucially, sleep() listens to abort so it cancels the timer immediately and removes the abort listener on normal resolve to prevent leaks.",
  follow: [
    "One architectural detail worth flagging is retry amplification: if the browser, BFF and internal services each retry 3 times, one brief blip explodes into 27× traffic — so I keep retries tight and concentrated at one deliberate layer.",
    ["Difference between exponential backoff and **full jitter**?", "Backoff doubles the cap each attempt; full jitter picks a random wait in `[0, cap]` so synchronized clients spread smoothly over time."],
    ["Why never blindly retry `POST /api/payments`?", "If the server processed the request but the response dropped on Wi-Fi, retrying double-charges the user unless deduplicated with an `Idempotency-Key`."],
    ["How does `Retry-After` fit into `retry()`?", "On `429` or `503`, parse `Retry-After` (seconds or HTTP date) and wait at least that long, clamped to `maxDelay`."],
    ["How do you clean up `sleep(ms, signal)` in both outcomes?", "Clear `setTimeout` inside `onAbort`; call `signal.removeEventListener('abort', onAbort)` inside the timer resolve callback."]
  ],
  check: [
    ["Why add **jitter** to exponential backoff?", "Prevents synchronized **thundering-herd** retry spikes from knocking down a recovering server."],
    ["Which HTTP status codes should **NOT** be retried?", "Client/auth errors like **`400`, `401`, `403`, `404`, `422`** (and **`AbortError`**)."]
  ],
  quiz: [
    ["What formula gives AWS-style **Full Jitter**?", "`Math.random() * Math.min(maxDelay, baseDelay * 2 ** attempt)`."],
    ["What header makes retrying a `POST` request safe against double-charging?", "`Idempotency-Key` (UUID generated once before the retry loop)."],
    ["What header on `429`/`503` tells clients how long to pause?", "`Retry-After`."],
    ["What happens if 3 architectural layers each retry 3×?", "**Retry amplification** (`3 × 3 × 3 = 27×` request surge!)."]
  ],
  keys: [
    "Retry **only transient errors** (`429`, `5xx`, network) — **never `4xx` or `AbortError`**.",
    "Use **`Math.random() * Math.min(maxDelay, base * 2 ** attempt)`** (**Full Jitter**!).",
    "Write **abortable `sleep(ms, signal)`** clearing both timer **and** `'abort'` listener.",
    "Require **`Idempotency-Key`** for `POST`s; watch **retry amplification** across layers."
  ],
  moreKeys: [
    "Honor `Retry-After` headers on `429` / `503` (clamped to UI `maxDelay`).",
    "Combine user cancel + per-attempt timeout via `AbortSignal.any(...)`."
  ],
  rule: "Back off exponentially, randomize with jitter, cancel immediately, and never double-submit writes.",
  portal: {
    good: [
      "Full jitter: `Math.random() * Math.min(maxDelay, base * 2 ** attempt)`; respect `Retry-After`.",
      "Abortable `sleep()` cleans timer + listener; never retry `4xx`/`AbortError`/non-idempotent `POST`s."
    ],
    code: {
      lang: "javascript",
      tags: ["async", "reliability", "networking"],
      src: "const cap = Math.min(maxDelay, baseDelay * 2 ** attempt);\nawait sleep(Math.random() * cap, signal);"
    }
  }
});
