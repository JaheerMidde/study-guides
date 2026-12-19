registerGuide("rtl-jest-vitest-behaviour", {
  id: "rtl-jest-vitest-behaviour",
  track: "testing",
  order: 3,
  level: "Medium",
  title: "React Testing Library and Jest or Vitest: test behaviour the way a user sees it",
  concepts: ["testing", "react", "accessibility", "js"],
  goal: "You will be able to write **clean, flake-free, refactor-proof React tests** with **React Testing Library (RTL) + Vitest/Jest** — mastering **query priority (`getByRole` > `getByLabelText` > `getByTestId`), `userEvent` over `fireEvent`, `getBy` vs `queryBy` vs `findBy`, async waiting (`findBy`/`waitFor`), and fake timers**!",
  expects: "Hands-on frontend testing interview staple! Interviewers check if you know **exact RTL query priority (`getByRole` first!)**, **why `userEvent.setup()` beats `fireEvent`**, **when to use `getBy` vs `queryBy` vs `findBy`**, **avoiding `act()` warnings & `waitFor` side-effects**, and **Vitest vs Jest differences (ESM/Vite speed!)**!",
  ask: [
    "What is **RTL's query priority**, and why is **`getByRole`** #1?",
    "When should you use **`getBy`**, **`queryBy`**, and **`findBy`**?",
    "Why prefer **`userEvent`** over **`fireEvent`** — and **Vitest** vs **Jest**?"
  ],
  words: [
    ["`getByRole` (#1 query!)", "Finds elements the exact way **assistive tech & users** do (`role` + accessible name, e.g. `getByRole('button', { name: /save/i })`)!"],
    ["Query priority order", "**1.** `Role` → **2.** `LabelText` → **3.** `Placeholder` → **4.** `Text` → **5.** `DisplayValue` → **last resort:** `TestId`!"],
    ["`getBy*`", "Returns element immediately or **throws** — use when element **MUST already be visible**!"],
    ["`queryBy*`", "Returns element or **`null`** (never throws!) — use **ONLY** to assert something is **NOT in the document** (`expect(queryBy...).not.toBeInTheDocument()`)!"],
    ["`findBy*`", "Returns a **Promise** (auto-retries until timeout!) — use whenever waiting for **async UI to appear**!"],
    ["`userEvent.setup()`", "Simulates **full real user interaction** (`pointerover → focus → keydown → input → keyup`, respects `disabled`!), unlike low-level `fireEvent`!"],
    ["`fireEvent`", "Dispatches **one raw synthetic DOM event** — skips focus/blur/keyboard sequence, can click `disabled` elements!"],
    ["`waitFor`", "Retries an assertion callback until it passes — **keep callbacks pure** (never put `userEvent.click()` inside `waitFor`!)."],
    ["`within(el)`", "Scopes queries inside a specific card/modal/row (`within(dialog).getByRole('button', { name: 'Delete' })`)."],
    ["`act(...)` warning", "React telling you a state update happened **outside** a properly awaited RTL interaction — usually fixed by **`await findBy*`** or **`await user.click()`**!"],
    ["Fake timers (`vi.useFakeTimers`)", "Controls `setTimeout`/debounce deterministically — **zero real waiting & zero flake!** (Remember `vi.useRealTimers()` in `afterEach`!)"],
    ["Vitest vs Jest", "**Vitest** shares your **Vite config, ESM & TS natively** (much faster watch mode + Jest-compatible API!). **Jest** remains standard in older CRA/Webpack/RN repos."]
  ],
  like: [
    "Writing instructions for a human tester — not a surgeon cutting open the TV!",
    "Say *'Click the Save button'*, not *'Toggle `div.css-19ak` and check `_isSaved`!'*",
    [
      ["`getByRole('button', { name: 'Save' })`", "Simultaneously proves **the button exists AND screen readers can find it**!"],
      ["`userEvent.setup()`", "Actually **moves focus, types every letter, and presses keys** like a human — unlike teleporting a raw event (`fireEvent`)."],
      ["`findBy*` vs `queryBy*`", "`findBy` waits for **toast to arrive**; `queryBy` checks **error banner is gone**!"]
    ]
  ],
  flow: [
    "**Render cleanly:** `render(<Checkout />)` with real providers (wrap router/QueryClient in a tiny **`renderWithProviders`** helper!)",
    "**Query like a user:** **`getByRole`** → **`getByLabelText`** → **`getByText`** (**`getByTestId` strictly last!**)",
    "**Act like a user:** `const user = userEvent.setup(); await user.type(...); await user.click(...);`",
    "**Assert cleanly:** `expect(await screen.findByText('Saved')).toBeVisible()` | absence: `expect(screen.queryByRole('alert')).not.toBeInTheDocument()`!",
    "**Reset cleanly:** `afterEach(() => vi.restoreAllMocks())` & clear QueryClient/timers per test — **zero cross-test pollution!**"
  ],
  who: ["`getByRole` #1", "`get/query/find`", "`userEvent` > `fire`", "Pure `waitFor`", "Vitest ≈ Jest API"],
  read: "Query by **accessible role**, act with **`await userEvent`**, wait with **`findBy*`**, use **`queryBy*` only for absence**, and **keep tests isolated with zero `sleep()`s**!",
  explain: [
    "**React Testing Library's golden rule** is simple: *the more your tests resemble the way your software is used, the more confidence they give you.* Picking **`getByRole('button', { name: /submit/i })`** over `container.querySelector('.submit-btn')` gives a double win: your test **survives CSS/DOM refactors** *and* catches missing accessibility (`<div onClick>` fails `getByRole('button')` instantly!). Use **`getByLabelText`** for form inputs and save **`getByTestId`** strictly as a last resort.",
    "**Never mix up `getBy`, `queryBy`, and `findBy`:** **`getBy`** = synchronous, throws if missing (present right now!). **`queryBy`** = synchronous, returns `null` (use *only* for `.not.toBeInTheDocument()`!). **`findBy`** = async Promise that polls until present (replaces `waitFor(() => getBy(...))`!). Always use **`const user = userEvent.setup()`** and **`await user.click(...)`** instead of `fireEvent.click(...)` — `userEvent` honors `disabled`, fires focus/blur/keydown events, and actually catches broken tab/form wiring!",
    "**Vitest vs Jest:** Vitest mirrors Jest's familiar API (`describe`, `it`, `expect`, `vi.fn()` ≈ `jest.fn()`) while plugging straight into **Vite's ESM & TypeScript pipeline** — delivering near-instant watch mode and cleaner ESM mocking! **Bonus fix for `act()` warnings:** almost every `act()` warning disappears once you properly **`await` `userEvent`** calls and wait for the UI update with **`await screen.findBy*`**!"
  ],
  steps: [
    [
      "Build one tiny **`renderWithProviders`** test helper",
      "Wrap `<QueryClientProvider retry={false}>`, Router (`MemoryRouter`), and Theme once — **fresh `QueryClient` per test**!",
      "Stops stale cached API responses leaking from Test #1 into Test #2 (classic flake source!)."
    ],
    [
      "Query using **accessible priority** (`getByRole` first!)",
      "1. `getByRole` (+ `{ name }`) 2. `getByLabelText` 3. `getByPlaceholderText` 4. `getByText` 5. `within(...)` scoping 6. `getByTestId` last!",
      "Tests **accessibility & UX simultaneously** and survives refactors effortlessly."
    ],
    [
      "Always interact with **`const user = userEvent.setup()`**",
      "Always **`await`** every `user.click`, `user.type`, `user.tab`, `user.keyboard('{Enter}')`. Remember to pass `{ advanceTimers }` if using fake timers!",
      "`userEvent` refuses to click `disabled` controls and triggers realistic focus/input events."
    ],
    [
      "Use the **exact right query variant** (`getBy` / `queryBy` / `findBy`)",
      "Already visible → `getBy`. Asserting **absence** → `queryBy` + `.not.toBeInTheDocument()`. Appears **after async** → `await findBy`!",
      "Kills 90% of unnecessary `waitFor` wrappers and cryptic test failures."
    ],
    [
      "Keep **`waitFor` clean** & eliminate **`act()` / timer flakes**",
      "Put **only assertions** inside `waitFor` (never side effects like clicks!). Use `vi.useFakeTimers()` for debounces — always restore real timers in `afterEach`!",
      "Wait on **observable DOM changes**, never `setTimeout(500)`!"
    ],
    [
      "Pick **Vitest** for Vite/modern ESM, **Jest** for legacy/RN",
      "Same Jest-style assertions (`expect`, `toBeVisible`, `toHaveAccessibleName`). **Never** test `container.innerHTML` snapshots or internal hook state unless writing a shared reusable hook library (`renderHook`).",
      "Gives instant dev watch feedback with rock-solid CI parity."
    ]
  ],
  detail: {
    gives: "Readable, refactor-proof React tests that catch real UX, async, and accessibility bugs automatically.",
    not: "Remember RTL runs on **jsdom** — it does **NOT** execute real CSS layout, `:hover` visuals, sticky positioning, or focus-ring contrast (use Playwright!)."
  },
  tables: [
    {
      at: 4,
      title: "`getBy` vs `queryBy` vs `findBy` cheat sheet",
      head: ["Prefix", "Missing element?", "Async?", "Exact use case"],
      rows: [
        ["**`getBy*`**", "Throws error", "No", "Element **is already** on screen"],
        ["**`queryBy*`**", "Returns `null`", "No", "Assert element is **NOT** present"],
        ["**`findBy*`**", "Retries → rejects", "**Yes (`Promise`)**", "Wait for element to **appear asynchronously**"]
      ],
      note: "Plural twins (`getAllBy`, `queryAllBy`, `findAllBy`) follow the exact same rules!"
    }
  ],
  more: {
    4: {
      how: "Compare the **classic `queryBy` vs `getBy` vs `findBy` mistake**:",
      lang: "js",
      code: "function pickQuery({ shouldExist, isAsync }) {\n  if (!shouldExist) return 'queryByRole (with .not.toBeInTheDocument())';\n  return isAsync ? 'await findByRole' : 'getByRole';\n}\nconsole.log('absent:', pickQuery({ shouldExist: false, isAsync: false }));\nconsole.log('after fetch:', pickQuery({ shouldExist: true, isAsync: true }));\nconsole.log('immediate:', pickQuery({ shouldExist: true, isAsync: false }));",
      out: "absent: queryByRole (with .not.toBeInTheDocument())\nafter fetch: await findByRole\nimmediate: getByRole",
      see: "One crisp mental rule covers **99% of every RTL test you'll ever write**!",
      trade: "Never write `expect(queryByRole(...)).toBeInTheDocument()` — use `getByRole` (gives way better error output!)."
    }
  },
  staff: [
    "**Don't call `userEvent.click()` inside `waitFor()`!** `waitFor` retries its callback every 50ms — putting clicks inside fires **10 clicks in a row**!",
    "**Watch fake timers + `userEvent.setup()`:** with `vi.useFakeTimers()`, pass **`userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`** or `user.type()` **hangs forever until test timeout!**",
    "**Prefer `toBeVisible()` over `toBeInTheDocument()`** when checking UI messages — catches inline `hidden` / `display: none` / `visibility: hidden` bugs!",
    "**Avoid giant JSX snapshot tests (`expect(asFragment()).toMatchSnapshot()`):** everybody blindly hits `u` to update 400-line snapshots during PR reviews! Use **targeted behavior assertions** (or visual diffs for UI!)."
  ],
  deeper: {
    titles: [
      "**RTL query priority** (`getByRole` doubles as an a11y test!)",
      "`userEvent.setup()` (+ `advanceTimers` trap with fake timers!)",
      "Fixing **`act()` warnings** & keeping `waitFor` pure",
      "**Vitest vs Jest** (`ESM`, Vite config reuse, speed)"
    ],
    next: ["mock-network-msw", "frontend-testing-strategy", "accessibility-testing-ci-axe"]
  },
  practice: {
    title: "5-second RTL hygiene checklist",
    after: 1,
    points: [
      ["Query like a human", "**`getByRole`** → `getByLabelText` → `getByText` (`TestId` last!)."],
      ["Act like a human", "**`await userEvent.setup()`** — not `fireEvent`."],
      ["Clean async & timers", "**`findBy`** for async, **`queryBy`** for absence, **no clicks inside `waitFor`**!"]
    ]
  },
  senior: {
    layers: {
      title: "Clean RTL + Vitest patterns",
      head: ["Situation", "Best practice", "Common mistake"],
      rows: [
        ["Find button", "`getByRole('button', { name: /save/i })`", "`querySelector('.btn-primary')`"],
        ["Find input", "`getByLabelText(/email/i)`", "`getByTestId('email-inp')`"],
        ["Click / type", "`await user.click(...)` (`userEvent`)", "`fireEvent.click(...)`"],
        ["Async appear", "`await screen.findByText('Saved')`", "`waitFor(() => getByText(...))`"],
        ["Check hidden", "`expect(queryByRole('alert')).toBeNull()`", "`expect(getByRole('alert'))...`"],
        ["Debounce test", "`vi.useFakeTimers()` + `advanceTimers`", "`await sleep(600)`"]
      ],
      note: "Always create a **fresh `QueryClient` (`retry: false`)** inside `renderWithProviders` per test!"
    },
    groups: [
      [
        "Non-obvious fake-timer hang",
        [
          ["`vi.useFakeTimers()` + `userEvent.setup()`", "Without `{ advanceTimers: vi.advanceTimersByTime }`, **`await user.type()` deadlocks forever** waiting on internal timers!"]
        ]
      ]
    ],
    measure: [
      "**Review check:** grep PRs for `sleep(`, `fireEvent`, `querySelector`, `container.`, and `getByTestId` — keep them near **zero**!"
    ],
    code: {
      lang: "js",
      src: "const user = userEvent.setup();\nrender(<ProfileForm />);\nawait user.type(screen.getByLabelText(/name/i), 'Ada');\nawait user.click(screen.getByRole('button', { name: /save/i }));\nexpect(await screen.findByText(/saved/i)).toBeVisible();",
      see: "Reads just like a **real QA script** — zero implementation details, zero flake!"
    },
    add: "Senior engineers enforce **RTL query priority (`getByRole` catches `<div onClick>` bugs!)**, use **`userEvent.setup()`** (knowing the **`advanceTimers` fake-timer trap!**), distinguish **`getBy`/`queryBy`/`findBy`**, keep **`waitFor` side-effect free**, create a **fresh `QueryClient` (`retry: false`)** per test, ban **giant JSX snapshots**, and pick **Vitest** for modern Vite/ESM repos."
  },
  sources: [
    ["Testing Library Docs: About Queries (Priority Order)", "https://testing-library.com/docs/queries/about/#priority"],
    ["Testing Library Docs: `user-event` (`setup`, `advanceTimers`)", "https://testing-library.com/docs/user-event/intro"],
    ["Vitest Official Docs: Comparisons with Jest", "https://vitest.dev/guide/comparisons.html"]
  ],
  code: `// Pattern showcase: ideal refactor-proof React Testing Library test (Vitest)
// (Conceptual snippet showing exact APIs without importing React in Node!)
const exampleTest = \`
it('shows error banner when email is invalid', async () => {
  const user = userEvent.setup();
  render(<NewsletterForm />);

  await user.type(screen.getByLabelText(/email/i), 'not-an-email');
  await user.click(screen.getByRole('button', { name: /subscribe/i }));

  expect(await screen.findByRole('alert')).toHaveTextContent(/valid email/i);
  expect(screen.queryByText(/thanks for joining/i)).not.toBeInTheDocument();
});
\`;
console.log("checks role+label+async:", exampleTest.includes("getByRole") && exampleTest.includes("findByRole"));`,
  walk: [
    "`getByLabelText(/email/i)` confirms the input actually has a **real `<label>`** connected (a11y win!).",
    "`getByRole('button', { name: /subscribe/i })` confirms it's a real semantic `<button>` with an accessible name.",
    "`await screen.findByRole('alert')` handles async state updates cleanly — zero `act()` warning, zero `sleep()`!",
    "`queryByText` checks that the success confirmation did **NOT** accidentally render."
  ],
  blocks: {
    main: ["js", "Refactor-proof RTL + Vitest user-behavior test"],
    intro: "Compare the **classic `userEvent` + fake timers** setup so tests never hang:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Avoid deadlocking userEvent when using Vitest fake timers",
        src: "const setupWithTimers = useFake => (\n  useFake ? 'userEvent.setup({ advanceTimers: vi.advanceTimersByTime })' : 'userEvent.setup()'\n);\nconsole.log('fake timers:', setupWithTimers(true));\nconsole.log('real timers:', setupWithTimers(false));",
        out: "fake timers: userEvent.setup({ advanceTimers: vi.advanceTimersByTime })\nreal timers: userEvent.setup()",
        notes: [
          "And remember **`afterEach(() => vi.useRealTimers())`** so fake timers never leak into the next test file!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "target", label: "Need (0=present now, 1=assert absent, 2=async appear)", min: 0, max: 2, value: 2 },
      { id: "action", label: "Event helper (0=fireEvent, 1=userEvent.setup)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const q = v.target === 0 ? "getByRole(...)" : v.target === 1 ? "queryByRole(...) + .not.toBeInTheDocument()" : "await findByRole(...)";
      const ev = v.action ? "<b style='color:#4ade80'>await userEvent.setup()</b> (realistic focus/type/disabled checks!)" : "<b style='color:#fbbf24'>fireEvent</b> (raw single event — skips focus &amp; disabled checks!)";
      return `Query: <b>${q}</b><br>Action: ${ev}`;
    }
  },
  exercises: [
    [
      "Why is **`getByRole('button', { name: 'Save' })`** better than **`getByTestId('save-btn')`**?",
      "What breaks if a dev changes `<button>` to `<div onClick>`?",
      "Accessibility + semantics.",
      "`getByTestId` **still passes** on an inaccessible `<div onClick>`! **`getByRole('button')` catches the bug immediately** and needs no extra test attributes."
    ],
    [
      "Why does **`await user.type(...)`** suddenly **hang forever** after adding **`vi.useFakeTimers()`**?",
      "What clock does `userEvent` use internally?",
      "Fake-timer mismatch.",
      "`userEvent` waits on internal timers that are frozen! Pass **`userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`**."
    ],
    [
      "When should you use **`queryByRole`** instead of **`getByRole`**?",
      "Check what each returns when missing.",
      "Absence assertions.",
      "**ONLY when asserting an element is NOT in the document** (`expect(queryByRole('alert')).not.toBeInTheDocument()`). Use `getBy` / `findBy` everywhere else!"
    ]
  ],
  myths: [
    ["Add `data-testid` to every element so tests stay stable.", "False — `getByRole` / `getByLabelText` are **more resilient AND catch a11y bugs**! Save `TestId` for last resort."],
    ["`fireEvent.click` and `userEvent.click` do the exact same thing.", "False — `userEvent` fires the **full real pointer/focus/keyboard sequence** and respects **`disabled`**!"],
    ["Use `queryByRole` for all assertions (it won't throw!).", "False — `getByRole` / `findByRole` produce much clearer failure dumps and handle async automatically."],
    ["Put `userEvent.click()` inside `waitFor()` so it keeps trying until it works.", "False — `waitFor` retries every 50 ms, firing **multiple unintended clicks**!"],
    ["Large JSX `.toMatchSnapshot()` files catch real React bugs.", "False — noisy diffs train devs to blindly press **`u`** to update snapshots without reading!"]
  ],
  mistakes: [
    "Reusing one global `QueryClient` across tests (leaked cache = mystery flakes!).",
    "Using `setTimeout(500)` instead of `await screen.findBy*` or fake timers.",
    "Forgetting `vi.useRealTimers()` in `afterEach`.",
    "Querying by CSS class name (`container.querySelector('.card-title')`)."
  ],
  say: "With React Testing Library and Vitest or Jest, I test components the exact way a real user experiences them. I follow RTL's query priority — getByRole with an accessible name first, then getByLabelText, getByText, and getByTestId strictly as a last resort — because role queries survive refactors and simultaneously catch broken semantics like a div pretending to be a button. For interactions I always use await userEvent.setup() instead of fireEvent so tests respect disabled states and fire realistic focus, keyboard, and input sequences — passing advanceTimers whenever fake timers are enabled so typing never hangs. I keep the three query variants crisp: getBy when present now, queryBy strictly for asserting absence, and await findBy for async appearance, keeping waitFor callbacks pure with zero clicks inside. Each test mounts with a fresh QueryClient with retry disabled, avoids giant JSX snapshots, and picks Vitest on Vite projects for native ESM and fast watch mode while Jest stays natural in legacy Webpack or React Native repos.",
  follow: [
    "And when checking that a message is actually shown to the user rather than hidden with CSS, I prefer toBeVisible() over toBeInTheDocument(), while still remembering jsdom can't verify full real-browser CSS layout.",
    ["Why **Vitest** over **Jest** on a Vite/React project?", "Reuses your exact **Vite config, aliases, ESM, and TypeScript transform** — dramatically faster startup and watch mode with a Jest-compatible API!"],
    ["How do you fix most **`act()` warnings**?", "Properly **`await`** every `userEvent` call and finish tests with **`await screen.findBy*`** so React's pending async update finishes before teardown!"],
    ["How do you test a **component inside a 20-card list** cleanly?", "Scope queries with **`within(card)`** (`within(dialog).getByRole('button', { name: 'Delete' })`)."],
    ["Why set **`retry: false`** on `QueryClient` in tests?", "Otherwise testing a `500` error waits through **3 automatic retries** (3–7 seconds per error test!) or times out!"]
  ],
  check: [
    ["What is the **#1 preferred query** in React Testing Library?", "**`getByRole`** (e.g. `getByRole('button', { name: /save/i })`)!"],
    ["Which RTL query prefix should you use to **assert an element is NOT rendered**?", "**`queryBy*`** (returns `null` instead of throwing)!"]
  ],
  quiz: [
    ["Why prefer **`userEvent.setup()`** over **`fireEvent`**?", "Simulates **full real user sequence** (focus, typing, pointer) and respects **`disabled`** attributes!"],
    ["Which RTL query prefix waits asynchronously for an element to **appear**?", "**`findBy*`** (returns a Promise!)."],
    ["What option prevents **`userEvent.type()` from hanging** with `vi.useFakeTimers()`?", "**`{ advanceTimers: vi.advanceTimersByTime }`**."],
    ["Why avoid putting **`user.click()` inside `waitFor()`**?", "`waitFor` retries every ~50 ms — firing **repeated duplicate clicks**!"]
  ],
  keys: [
    "**Query priority:** **`getByRole`** → `getByLabelText` → `getByText` (`TestId` strictly last!).",
    "**3 prefixes:** `getBy` (present) | **`queryBy`** (absence!) | **`await findBy`** (async appear!).",
    "**`await userEvent.setup()`** (pass `advanceTimers` with fake timers!); keep `waitFor` pure!",
    "**Fresh `QueryClient({ retry: false })`** per test; **Vitest** for Vite/ESM speed; skip giant JSX snapshots."
  ],
  moreKeys: [
    "Use `within(dialog)` to scope queries inside modals/cards cleanly.",
    "Remember `afterEach(() => vi.useRealTimers())`!"
  ],
  rule: "Query by role, act like a real user, wait with `findBy`, and never touch implementation details.",
  portal: {
    good: [
      "Priority: **`getByRole`** → `getByLabelText` → `getByText` (`TestId` last). `getBy` (now), **`queryBy`** (absent), **`findBy`** (async).",
      "Use **`await userEvent.setup()`** (`advanceTimers` w/ fake timers!), fresh `QueryClient` (`retry: false`), Vitest for Vite/ESM!"
    ],
    code: {
      lang: "js",
      tags: ["testing", "react", "accessibility"],
      src: "const user = userEvent.setup();\nawait user.click(screen.getByRole('button', { name: /save/i }));\nexpect(await screen.findByText(/saved/i)).toBeVisible();"
    }
  }
});
