registerGuide("accessibility-testing-ci-axe", {
  id: "accessibility-testing-ci-axe",
  track: "testing",
  order: 5,
  level: "Hard",
  title: "Accessibility testing in CI: axe, keyboard tests and what automation cannot see",
  concepts: ["testing", "accessibility", "playwright", "ci"],
  goal: "You will be able to build a **layered accessibility (a11y) testing gate in CI** — combining **`eslint-plugin-jsx-a11y`, `axe-core` in Playwright (real rendered CSS/contrast!), scripted keyboard tests (`Tab`, `Enter`, `Escape`, focus trap & return!), RTL role queries**, and **knowing *exactly* the ~50–70% of WCAG issues automation CANNOT see**!",
  expects: "Strong senior/staff frontend quality question! Interviewers immediately listen for **honesty that `axe` catches only ~30–50% of real a11y bugs (NEVER claim '100% WCAG compliant' from green `axe`!)**, **running `axe` in *real* Playwright (jsdom can't compute color contrast!)**, **automated keyboard tests for modals/menus**, **baselining existing debt without blocking all PRs**, and **manual screen-reader/zoom/cognitive checks**!",
  ask: [
    "How do you automate **accessibility testing in CI**?",
    "Why should **`axe-core`** run in **Playwright** (not just jsdom/Vitest)?",
    "What **critical accessibility bugs can automation NOT catch**?"
  ],
  words: [
    ["`axe-core` (`@axe-core/playwright`)", "Open-source rule engine auditing real DOM + computed styles against **WCAG 2.1/2.2 A/AA** rules (low false positives!)."],
    ["`eslint-plugin-jsx-a11y`", "Static linter catching obvious mistakes **in your editor** (`<img>` missing `alt`, `<div onClick>`, missing `<label>`)."],
    ["Zero-false-positive philosophy", "`axe` stays silent unless *sure* it's a bug — meaning **0 violations ≠ accessible!** (Only catches ~30–50% of issues!)"],
    ["jsdom contrast blind spot", "jsdom has **no real CSS/layout engine**, so `axe` in Vitest **skips color-contrast checks** and misses clipped/invisible focus rings!"],
    ["Keyboard E2E tests", "Playwright pressing `Tab`, `Shift+Tab`, `Enter`, `Space`, `ArrowDown`, and `Escape` — verifying **focus trap, roving tabindex & focus return**!"],
    ["Focus return", "Closing a modal/dropdown must **move keyboard focus back to the trigger button** — never dump users back at `<body>`!"],
    ["Focus obscured / contrast", "WCAG 2.2 rule: sticky headers/cookie banners must **not cover the focused element** (`scroll-margin-top`!), and focus rings need contrast!"],
    ["Meaningful `alt` vs decorative", "Automated tools catch *missing* `alt` — **NOT** useless `alt='image123.jpg'` or `alt='blue button'` on a logo!"],
    ["Logical tab order", "Automation sees elements are focusable — **NOT** whether CSS `order` / `flex-reverse` scrambled visual vs keyboard order!"],
    ["Screen-reader UX quality", "Testing with **VoiceOver / NVDA** reveals verbose announcements, missing `aria-live` timing, and confusing dynamic titles!"],
    ["Ratchet / Baseline debt", "Recording current violations on legacy pages and **failing CI only on *new* regressions** — lets teams adopt `axe` on Day 1!"],
    ["`prefers-reduced-motion`", "Honoring OS reduced-motion settings — easy to verify in Playwright via `reducedMotion: 'reduce'`!"]
  ],
  like: [
    "Running a spell-checker on a novel",
    "A spell-checker catches typos fast — it cannot tell if your plot makes sense!",
    [
      ["`eslint-plugin-jsx-a11y`", "Red squiggles **while you type** (missing `alt`, `<div onClick>`)."],
      ["`axe-core` in Playwright", "An automated **building inspector** checking door widths, ramp contrast, and missing labels in the *real* rendered room!"],
      ["Keyboard + Screen reader", "**Actually rolling through the doorway blindfolded** — catching confusing signposts and dead-end hallways no scanner notices!"]
    ]
  ],
  flow: [
    "**Layer 1 — IDE / Lint:** `eslint-plugin-jsx-a11y` + RTL **`getByRole`** queries catch bad semantics immediately!",
    "**Layer 2 — Real browser `axe`:** **`@axe-core/playwright`** runs on key routes + **open modals/menus/error states** (real **color contrast**!)",
    "**Layer 3 — Scripted keyboard E2E:** verify **Skip link**, **`Tab` order**, **Modal focus trap + `Escape` + focus return**, `Arrow` keys in tabs/menus!",
    "**Layer 4 — Manual reality check:** **VoiceOver / NVDA**, **200%–400% zoom reflow**, **cognitive clarity**, **real `alt` meaning** — automation **CANNOT** see these!"
  ],
  who: ["`axe` ≈ 30–50%", "Playwright > jsdom", "Keyboard E2E", "Focus trap/return", "Manual SR + zoom"],
  read: "**Automate the mechanical checks early (`jsx-a11y` + Playwright `axe` + keyboard tests)** — and **never pretend `0 axe violations` equals WCAG compliance**!",
  explain: [
    "Automated tools like **`axe-core`** are built for **near-zero false positives**: when `axe` flags a violation, it's genuinely broken (missing `<label>`, duplicate ID, invalid ARIA role, bad color contrast!). The trade-off is crucial to state clearly in interviews: **automation only catches roughly 30–50% of real WCAG issues!** Passing `axe` never means your app is *'100% accessible'* — it just means the mechanical baseline is clean.",
    "**Where you run `axe` matters massively:** running `jest-axe` / `vitest-axe` inside jsdom is fast for basic ARIA rules, **yet jsdom has no CSS rendering engine** — so it skips **color contrast** and misses CSS-hidden/clipped controls! Always run **`@axe-core/playwright`** against **real rendered pages AND interactive states** (open modals, dropdowns, validation errors, dark mode!). Pair it with **scripted Playwright keyboard tests** pressing real `Tab`, `Shift+Tab`, `ArrowDown`, and `Escape` — verifying **focus traps, visible focus, and focus return**!",
    "**To adopt on a huge legacy app cleanly**, don't turn on 500 red errors blocking all merges — **baseline / ratchet existing violations** so CI blocks **only *new* regressions**, while burning down debt steadily. Finally, bake a lightweight **manual checklist** into major feature PRs covering what **automation can never judge**: **meaningful `alt` text, logical tab order vs visual layout, dynamic `aria-live` UX in VoiceOver/NVDA, 400% zoom reflow, and clear plain-language errors!**"
  ],
  steps: [
    [
      "Layer 1: **`eslint-plugin-jsx-a11y` + RTL `getByRole`**",
      "Catch missing `alt`, `<div onClick>`, unlabeled inputs, and bad ARIA attributes instantly while coding.",
      "Fastest possible feedback — prevents half of common violations before CI even runs."
    ],
    [
      "Layer 2: **`@axe-core/playwright`** on routes **AND interactive states**",
      "Audit `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa` tags on **real rendered Chromium**, opening modals, error states, and **dark mode** too!",
      "Real browser engine computes **true color contrast** — impossible inside jsdom!"
    ],
    [
      "Layer 3: **Scripted keyboard E2E tests**",
      "Drive **Skip-to-content**, **Modal (`Tab` traps inside → `Escape` closes → focus returns to trigger!)**, and **Menus/Tabs (`Arrow` keys + `aria-selected`)**.",
      "Catches broken focus flows and keyboard traps that `axe` completely misses!"
    ],
    [
      "Adopt safely with a **violation ratchet (baseline)**",
      "Snapshot known legacy violations per route; fail CI **strictly on new/increased violations** (update baseline only downward!).",
      "Prevents blocking product teams on Day 1 while stopping new regressions immediately."
    ],
    [
      "Verify **visual motion & zoom** modes",
      "Check Playwright **`reducedMotion: 'reduce'`** + mobile **320px / 400% zoom reflow** (no horizontal scrolling or cut-off buttons!).",
      "Catches sticky headers covering focused fields (**WCAG 2.2 Focus Not Obscured**) and motion sickness hazards."
    ],
    [
      "Close the gap with a **manual PR checklist**",
      "Quick 5-min check on big UI changes: **VoiceOver/NVDA** pass, **tab-only navigation**, **meaningful `alt` text**, **error clarity**, and **logical reading order**.",
      "Covers the ~50–70% of real accessibility experience **no automated tool can judge**!"
    ]
  ],
  detail: {
    gives: "Catches mechanical WCAG bugs, broken contrast, and keyboard traps before merge — freeing human reviewers for real UX quality.",
    not: "**`0 axe violations` ≠ accessible or legally WCAG compliant** — always complement with keyboard + screen-reader + zoom checks!"
  },
  tables: [
    {
      at: 2,
      title: "What CI automation catches vs what it CANNOT see",
      head: ["Automated (`jsx-a11y` + Playwright `axe`)", "**Automation CANNOT see (needs human!)**"],
      rows: [
        ["Missing `alt` attribute", "Is `alt='photo123.jpg'` actually **meaningful**?"],
        ["Missing form `<label>` / invalid ARIA", "Is the **error message helpful & clear**?"],
        ["Text color **contrast ratio** (in Playwright!)", "Does **CSS `order`** scramble logical tab order?"],
        ["Scripted modal **focus trap + return**", "Does **VoiceOver/NVDA** announce flow naturally?"],
        ["Heading level jumps (`h1 → h4`)", "Do **real users** finish checkout with keyboard/zoom?"]
      ],
      note: "Rule of thumb: **automation catches ~30–50%** of WCAG issues — **still essential**, never sufficient alone!"
    }
  ],
  more: {
    3: {
      how: "Compare the **exact Playwright keyboard test** proving a modal traps focus and restores focus on `Escape`:",
      lang: "js",
      code: "const modalKeyboardChecks = [\n  '1. Focus trigger button & press Enter -> dialog opens',\n  '2. Assert focus moved INSIDE dialog',\n  '3. Press Tab past last item -> focus wraps inside dialog',\n  '4. Press Escape -> dialog closes',\n  '5. Assert focus RETURNED to exact trigger button!',\n];\nconsole.log('assertions:', modalKeyboardChecks.length);",
      out: "assertions: 5",
      see: "`axe` sees **none** of steps 2–5 — a 10-line Playwright keyboard test locks modal accessibility forever!",
      trade: "Prefer native **`<dialog>`** (`showModal()`) — gives focus trap, `Escape`, and backdrop top-layer natively!"
    }
  },
  staff: [
    "**Don't forget `axe` only tests the *current DOM state*!** Auditing `/settings` with the modal closed misses 100% of the modal! Open every **drawer, toast, error state, dropdown, and dark-mode theme** before running `analyze()`!",
    "**Don't slap `aria-label` everywhere trying to silence `axe`!** Overusing ARIA breaks real screen readers — **first rule of ARIA: prefer native HTML (`<button>`, `<label>`, `<dialog>`)!**",
    "**Check `color-contrast` on hover, focus, disabled, and gradient backgrounds:** `axe` flags ambiguous contrast over background images as *`incomplete`* (needs manual check — don't silently ignore `incomplete`!).",
    "**Include disabled users in usability testing** before major launches — real assistive-tech users spot friction points in 2 minutes that checklists miss for months."
  ],
  deeper: {
    titles: [
      "Why **`axe-core` in Playwright** beats jsdom (`color-contrast`!)",
      "The **~30–50% ceiling**: what automation **cannot** judge",
      "Scripted **Playwright keyboard & modal focus-return** tests",
      "Ratchet / baseline strategy for introducing `axe` into legacy apps"
    ],
    next: ["rtl-jest-vitest-behaviour", "contract-tests-visual-regression", "frontend-testing-strategy"]
  },
  practice: {
    title: "4-layer a11y CI gate",
    after: 1,
    points: [
      ["Shift left", "`eslint-plugin-jsx-a11y` + RTL **`getByRole`** catch bad markup early."],
      ["Real browser `axe`", "`@axe-core/playwright` on **routes, open modals, errors & dark mode**!"],
      ["Keyboard + Human", "Scripted `Tab`/`Escape`/focus-return + **VoiceOver/NVDA & 400% zoom**."]
    ]
  },
  senior: {
    layers: {
      title: "CI accessibility pipeline",
      head: ["Layer", "Tool", "Key catch"],
      rows: [
        ["Lint", "`eslint-plugin-jsx-a11y`", "Missing `alt`, `<div onClick>`, labels"],
        ["Unit/Int", "RTL **`getByRole` / `getByLabelText`**", "Semantic markup & names"],
        ["Browser audit", "**`@axe-core/playwright`** (WCAG tags)", "Real **contrast**, ARIA, open modals"],
        ["Keyboard", "Playwright `Tab` / `Arrow` / `Escape`", "Focus traps & **focus return**"],
        ["Manual / UX", "VoiceOver/NVDA + 400% zoom + `alt` meaning", "The **~50–70% automation misses!**"]
      ],
      note: "Never claim **'100% WCAG compliant'** just because `axe` returned `0` violations!"
    },
    groups: [
      [
        "Non-obvious WCAG 2.2 check",
        [
          ["Focus Not Obscured", "Sticky headers or cookie banners **covering the focused element** fail WCAG 2.2 — fix with **`scroll-padding-top`** / **`scroll-margin-top`**!"]
        ]
      ]
    ],
    measure: [
      "**Track:** net-new `axe` violations per PR (**`0` allowed!**), legacy baseline burn-down count, and manual SR checks on major flows."
    ],
    code: {
      lang: "js",
      src: "const results = await new AxeBuilder({ page })\n  .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])\n  .analyze();\nexpect(results.violations).toEqual([]);",
      see: "Runs against **real rendered CSS & computed contrast** in Playwright — not jsdom!"
    },
    add: "Senior engineers **honestly state `axe`'s ~30–50% ceiling**, run **`@axe-core/playwright`** (not just jsdom!) on **open modals/errors/dark mode**, write **scripted keyboard tests (`Tab`, `Escape`, focus return)**, **ratchet legacy debt**, check **WCAG 2.2 Focus Not Obscured**, and enforce **manual screen-reader/zoom/`alt`-meaning reviews**."
  },
  sources: [
    ["Playwright Docs: Accessibility Testing (`@axe-core/playwright`)", "https://playwright.dev/docs/accessibility-testing"],
    ["Deque: Automated Accessibility Testing Coverage (axe-core)", "https://www.deque.com/axe/core-documentation/"],
    ["W3C WAI-ARIA Authoring Practices Guide (Keyboard Patterns)", "https://www.w3.org/WAI/ARIA/apg/patterns/"]
  ],
  code: `// Violation ratchet check: lets legacy apps enforce axe on Day 1!
function checkA11yRatchet(baselineIds, currentViolations) {
  const baseline = new Set(baselineIds);
  const regressions = currentViolations.filter(v => !baseline.has(v.id + ":" + v.target));
  return { pass: regressions.length === 0, regressions };
}

console.log("no new bug:", checkA11yRatchet(["color-contrast:#old-btn"], [{ id: "color-contrast", target: "#old-btn" }]));
console.log("new regression:", checkA11yRatchet(["color-contrast:#old-btn"], [
  { id: "color-contrast", target: "#old-btn" },
  { id: "button-name", target: "#new-icon-btn" },
]));`,
  walk: [
    "Existing legacy violations live in a **tracked baseline file** (shrinking over time!).",
    "Any **brand-new** violation (`button-name:#new-icon-btn`) fails the PR immediately!",
    "Pair with **`@axe-core/playwright`** running on real Chromium (**computed contrast!**) and scripted **`Tab`/`Escape` focus tests**.",
    "Always inspect `results.incomplete` manually for contrast over gradients/photos!"
  ],
  blocks: {
    main: ["js", "CI axe violation ratchet for legacy codebases"],
    intro: "And remember why **First Rule of ARIA** matters when fixing `axe` reports:",
    blocks: [
      "main",
      {
        lang: "text",
        title: "First Rule of ARIA: native HTML beats bolted-on ARIA",
        src: "BAD:  <div role=\"button\" tabIndex={0} onClick={save}>Save</div>  # misses Enter/Space/focus!\nGOOD: <button type=\"button\" onClick={save}>Save</button>          # built-in keyboard + a11y!",
        notes: [
          "Native HTML elements (`<button>`, `<label>`, `<dialog>`, `<a>`) handle keyboard, roles, and focus automatically!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "env", label: "Where axe runs (0=jsdom only, 1=Playwright real browser)", min: 0, max: 1, value: 1 },
      { id: "manual", label: "Keyboard + manual SR check? (0=axe only, 1=layered)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (!v.env) return "<b style='color:#fbbf24'>BLIND TO CONTRAST:</b> jsdom lacks real CSS rendering — <code>axe</code> skips color contrast &amp; clipped focus rings! Run in <b>Playwright</b>!";
      return v.manual
        ? "<b style='color:#4ade80'>COMPLETE A11Y GATE:</b> Lint + Playwright <code>axe</code> (contrast, modals, dark mode) + scripted keyboard tests + manual VoiceOver/NVDA &amp; zoom!"
        : "<b style='color:#fbbf24'>ONLY ~30–50% COVERED:</b> Green <code>axe</code> alone misses <b>focus return, tab order, meaningful alt text &amp; screen-reader UX!</b>";
    }
  },
  exercises: [
    [
      "Why shouldn't you tell your manager *'We passed `axe` with 0 errors, so we're 100% WCAG compliant!'*?",
      "What percentage of real WCAG issues does `axe` catch?",
      "Automation ceiling.",
      "`axe` prioritizes zero false positives and catches only **`~30–50%`** of issues! It **cannot** judge **meaningful `alt` text, logical tab order, focus UX, or screen-reader clarity**."
    ],
    [
      "Why run **`@axe-core/playwright`** even if you already run **`vitest-axe`** in jsdom?",
      "What CSS calculation can jsdom NOT perform?",
      "Color contrast!",
      "jsdom has **no real CSS/layout engine**, so it skips **color-contrast**, obscured focus (**WCAG 2.2**), and computed visibility! Playwright checks the **real browser pixels**."
    ],
    [
      "A modal closes when pressing `Escape`, yet keyboard focus drops all the way back to the top of `<body>`. Why is that a failure?",
      "Where should focus land on close?",
      "Focus return.",
      "Users lose their place on the page! Closing a modal must **restore focus straight back to the trigger button** — catch it with a 10-line Playwright keyboard test."
    ]
  ],
  myths: [
    ["Zero `axe` violations means your app is 100% accessible.", "False — automation catches only **`~30–50%`** of real WCAG issues!"],
    ["Running `axe` inside jsdom/Vitest checks color contrast.", "False — jsdom lacks real CSS rendering; **run `@axe-core/playwright`**!"],
    ["Running `axe` once on page load tests your whole route.", "False — **open modals, dropdowns, error banners, and dark mode** first!"],
    ["Fixing accessibility means adding `aria-*` attributes everywhere.", "False — **native HTML (`<button>`, `<dialog>`, `<label>`)** always beats bolted-on ARIA!"],
    ["Accessibility overlay widgets make a site compliant automatically.", "False — widely criticized and **frequently break screen readers**; fix the real DOM!"]
  ],
  mistakes: [
    "Turning on `axe` on a 5-year-old legacy app with no ratchet/baseline (gets turned off in 2 days!).",
    "Silently ignoring `results.incomplete` (contrast over images/gradients!).",
    "Testing only light mode and empty closed states.",
    "Never testing keyboard-only navigation or 400% zoom reflow."
  ],
  say: "I automate accessibility in four layers while staying honest that automated scanners like axe only catch roughly 30 to 50 percent of real WCAG issues — so zero violations never means 100 percent compliant. Layer one is static linting with eslint-plugin-jsx-a11y plus React Testing Library getByRole queries to catch missing labels and div-buttons immediately. Layer two runs @axe-core/playwright against a real browser — never just jsdom, since jsdom skips computed color contrast and obscured focus — auditing routes as well as open modals, error states, and dark mode. On legacy apps I use a violation ratchet so CI blocks only new regressions while existing debt burns down. Layer three adds scripted Playwright keyboard tests verifying Tab order, modal focus traps, Escape closing, and focus returning to the trigger button, plus reduced-motion mode. Layer four stays manual for what automation cannot judge: meaningful alt text, logical reading order versus CSS order, VoiceOver or NVDA announcements, and 400 percent zoom reflow.",
  follow: [
    "I also remember not to ignore axe's incomplete bucket — those are things like contrast over background gradients that the tool explicitly flags for human review — and always prefer native HTML like button and dialog over bolted-on ARIA.",
    ["Why **baseline / ratchet** `axe` on an existing app?", "Blocking all PRs over 200 legacy violations makes teams disable `axe` immediately; blocking **only new regressions** lets adoption succeed on Day 1!"],
    ["What is **WCAG 2.2 Focus Not Obscured**?", "Focused elements must not be hidden behind **sticky headers, cookie banners, or chat bubbles** — fix with `scroll-padding-top` / `scroll-margin-top`!"],
    ["Why check **open modals & error states** explicitly?", "`axe` audits only the **current rendered DOM** — a closed modal is invisible to it!"],
    ["Why are **a11y overlay widgets** rejected by experts?", "They inject fragile patches that often clash with real screen readers rather than fixing underlying semantic HTML & focus management."]
  ],
  check: [
    ["Roughly what share of real WCAG issues can automated **`axe-core`** catch?", "**~30–50%** (near-zero false positives, **NOT** full compliance!)."],
    ["Why must **`axe`** run in **Playwright** rather than only jsdom/Vitest?", "jsdom has **no real CSS/layout engine**, so it skips **color contrast** and real visual visibility checks!"]
  ],
  quiz: [
    ["Where must keyboard focus go when a user presses **`Escape`** to close a modal?", "**Back to the trigger button** that opened it (**focus return**)!"],
    ["Name **2 accessibility issues automation CANNOT judge**.", "**Meaningful `alt` text**, **logical tab order vs CSS**, **screen-reader UX**, **400% zoom comprehension**!"],
    ["How do you roll out `axe` in CI on a legacy app with 100 existing bugs?", "Use a **violation ratchet / baseline** — fail CI only on **new regressions**!"],
    ["What is the **First Rule of ARIA**?", "Prefer **native HTML** (`<button>`, `<label>`, `<dialog>`) over bolted-on `role`/`aria-*`!"]
  ],
  keys: [
    "**Honest framing:** `axe` catches **~30–50%** (mechanical baseline, **NOT** 100% WCAG!).",
    "**Run in real Playwright:** checks **true color contrast** + open **modals, errors, dark mode**.",
    "**Script keyboard flows:** `Tab` wrap, **`Escape`**, **focus return**, `Arrow` keys, `reduced-motion`.",
    "**Ratchet legacy debt** + **manual check** (VoiceOver/NVDA, `alt` meaning, 400% zoom, `incomplete`!)."
  ],
  moreKeys: [
    "Avoid a11y overlay widgets — fix semantic HTML directly.",
    "Fix WCAG 2.2 Focus Not Obscured with `scroll-padding-top`."
  ],
  rule: "Let `axe` and keyboard tests guard the floor, and let real humans judge the experience.",
  portal: {
    good: [
      "Layered CI: `jsx-a11y` → **`@axe-core/playwright`** (real contrast, open modals, dark mode!) → scripted **keyboard/focus-return** tests.",
      "`axe` catches **~30–50%** only — ratchet legacy debt, pair with manual **VoiceOver/NVDA, `alt` meaning & 400% zoom**!"
    ],
    code: {
      lang: "js",
      tags: ["testing", "accessibility", "playwright"],
      src: "const res = await new AxeBuilder({ page }).withTags(['wcag2aa', 'wcag22aa']).analyze();\nexpect(res.violations).toEqual([]);"
    }
  }
});
