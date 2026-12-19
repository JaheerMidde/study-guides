registerGuide("calendar-date-picker", {
  id: "calendar-date-picker",
  track: "extras",
  order: 8,
  level: "Medium",
  title: "Calendar and date picker: month grid, keyboard and ranges",
  concepts: ["ui", "accessibility", "dates", "algorithms"],
  goal: "You will be able to design and build an **accessible, timezone-safe Calendar & Date-Range Picker** — generating the **exact 6×7 (42-cell) month grid** cleanly without DST bugs, supporting **full WAI-ARIA roving keyboard navigation** (`Arrows`, `Home`/`End`, `PageUp`/`PageDown`, `Enter`/`Space`), **range selection + hover preview**, and **disabled min/max dates**!",
  expects: "Classic Medium UI component design question! Interviewers immediately spot **three real-world bugs**: (1) **timezone off-by-one** (`new Date('2026-05-01')` shifts to **April 30** in US timezones!), (2) **DST `+= 86400000 ms` bug** (adds 23 or 25 hours, repeating/skipping a day!), and (3) **no roving keyboard navigation** across the 42-day grid!",
  ask: [
    "How do you generate a **month grid (42 cells / 6 weeks)** cleanly for any `(year, month)`?",
    "Why does **`date.setTime(date.getTime() + 86400000)`** fail around Daylight Saving Time — and what's the safe alternative?",
    "Why does **`new Date('2026-05-01')`** show **April 30** for US users?",
    "What WAI-ARIA roles and keyboard shortcuts make a Date Picker fully accessible?"
  ],
  words: [
    ["42-cell (6×7) month grid", "Always rendering 6 full weeks (leading prev-month days + current month + trailing next-month days) so the calendar **height never jumps** when flipping months!"],
    ["ISO date string (`YYYY-MM-DD`)", "Plain **calendar date** (no time, no timezone!) — the safest way to represent a selected birthday, check-in, or booking day."],
    ["UTC-midnight / local trap", "`new Date('2026-05-01')` parses as **UTC midnight**, which in `UTC-5` displays as **`April 30, 19:00`**! Always construct `new Date(year, month, day)` (or use `Temporal.PlainDate`)."],
    ["DST `86,400,000 ms` bug", "Adding `24h` in milliseconds repeats/skips a day on DST spring-forward/fall-back! Always increment via **`new Date(y, m, d + 1)`** (or UTC arithmetic!)."],
    ["Week start (`weekStartsOn`)", "Locale-dependent: Sunday (`0`) in US, Monday (`1`) in EU/India — compute leading offset with **`(firstWeekday - weekStartsOn + 7) % 7`**!"],
    ["Roving `tabIndex` (calendar grid)", "Only **one** focused date cell has `tabIndex={0}` (all others `-1`) so users press `Tab` once into the grid and use Arrow keys inside!"],
    ["Calendar keyboard spec", "`ArrowLeft`/`Right` = ±1 day, `ArrowUp`/`Down` = ±7 days, `Home`/`End` = start/end of week, `PageUp`/`PageDown` = ±1 month, `Enter`/`Space` = select!"],
    ["Date-range state machine", "1st click sets `{ start, end: null }`. Hover previews `[min(start, hover), max(start, hover)]`. 2nd click commits sorted `{ start, end }`!"],
    ["Range auto-swap", "If user clicks `end` *before* `start`, gracefully swap `[end, start]` (never break or show a negative range!)."],
    ["`role='grid'` / `gridcell`", "WAI-ARIA table pattern for 2D keyboard-navigable calendars (`aria-selected`, `aria-disabled`, full readable `aria-label` like `'Thursday, May 1, 2026'`)."],
    ["`Intl.DateTimeFormat`", "Built-in browser API localizing month headers, weekday names, and accessible date labels in any language with zero heavy Moment.js!"],
    ["Blocked-date range check", "When picking a range, check if any disabled/booked date falls strictly between `start` and `end` (or clamp cleanly!)."]
  ],
  like: [
    "A fixed 6-row paper wall calendar",
    "This makes the 42-cell grid, DST safety, and keyboard navigation click instantly!",
    [
      ["Fixed 6×7 (42 cells)", "Every month fits inside **6 rows × 7 columns** — so flipping from February to March never shifts your buttons underneath the user's cursor!"],
      ["Calendar date (`YYYY-MM-DD`)", "Like writing *'May 1'* on a wall square — it is **May 1** in Tokyo, London, AND New York (never shifted to April 30!)."],
      ["Roving `tabIndex`", "Your finger sits on **one** date square — Arrows move left/right (±1 day) and up/down (±1 week)!"]
    ]
  ],
  flow: [
    "Represent selected dates as **plain `YYYY-MM-DD`** (zero timezone shift!)",
    "Build **42 cells** from `startOffset = (firstDay - weekStartsOn + 7) % 7` using `new Date(y, m, 1 - startOffset + i)`",
    "Wire **roving `tabIndex`** + Arrows (±1/±7), `Home`/`End`, `PageUp`/`PageDown`, `Enter`/`Space`",
    "Format headers & `aria-label`s via **`Intl.DateTimeFormat`**",
    "For ranges: 1st click = `start`, hover = live preview, 2nd click = sorted `{ start, end }`"
  ],
  who: ["42-cell grid", "no `864e5` DST bug", "no UTC shift", "roving Arrows", "range swap"],
  read: "Always build a **fixed 42-cell grid** using **`new Date(y, m, d)`** (never `+= 86400000` or `new Date('YYYY-MM-DD')`!), wire **roving Arrow/Page keys**, and auto-swap **date ranges** cleanly!",
  explain: [
    "A great date picker solves **3 classic date bugs** before rendering a single pixel: **(1) Off-by-one timezone bug:** `new Date('2026-05-01')` parses as **UTC midnight**, shifting to **April 30** in negative UTC offsets! Represent calendar dates as plain **`YYYY-MM-DD`** keys and build `Date` objects using **`new Date(year, month, day)`** (or UTC consistently!). **(2) DST `86,400,000 ms` bug:** adding 24 hours in ms repeats or skips a date across Daylight Saving Time transitions — instead pass **`day + 1`** straight into `Date.UTC(y, m, d + 1)` / `new Date(y, m, d + 1)` (JS auto-normalizes month & year rollovers!). **(3) Layout jumping:** rendering 4, 5, or 6 rows makes buttons jump when flipping months — always render a fixed **6×7 = 42 cells**!",
    "For **accessibility**, follow the WAI-ARIA **`role='grid'`** pattern: **roving `tabIndex`** (`0` only on the focused day, `-1` on the other 41!), `ArrowLeft`/`Right` (`±1` day), `ArrowUp`/`Down` (`±7` days), `Home`/`End` (week bounds), `PageUp`/`PageDown` (`±1` month), and full **`Intl.DateTimeFormat`** `aria-label`s (`'Friday, May 1, 2026'`).",
    "For **date ranges**, keep state super simple: 1st click sets `{ start: d, end: null }`; while `start && !end`, hovering highlights the preview between `min(start, hover)` and `max(start, hover)`; 2nd click commits the sorted range (and rejects/clamps if spanning a disabled date!)."
  ],
  steps: [
    [
      "Pick a timezone-safe date representation (`YYYY-MM-DD`)",
      "Store `selected` and compare keys as ISO calendar strings (`'2026-05-01'`), which even **compare lexicographically** (`'2026-05-01' < '2026-05-10'` is `true`!).",
      "Avoid mixing UTC timestamps with local calendar squares!"
    ],
    [
      "Build the exact 42-cell month grid cleanly",
      "`firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();` `leading = (firstWeekday - weekStartsOn + 7) % 7;` Loop `i = 0..41`: `new Date(Date.UTC(year, month, 1 - leading + i))`.",
      "JS automatically handles Feb 28/29 leap years, Dec→Jan, and Jan→Dec with **zero** DST bugs!"
    ],
    [
      "Localize headers & labels with `Intl.DateTimeFormat`",
      "Generate weekday headers (`Mon..Sun` or `Sun..Sat`), month title (`May 2026`), and full accessible `aria-label` per cell with zero external library bloat!",
      "Month names, weekday names and the first day of the week differ by country, and the browser already knows them."
    ],
    [
      "Implement WAI-ARIA roving `tabIndex` + keyboard navigation",
      "Keep a separate **`focusedKey`** from `selectedKey` so users can browse months with `PageDown`/`ArrowRight` *before* pressing `Enter` or `Space` to select!",
      "Wrap the grid in `role='grid'`, rows in `role='row'`, cells in `role='gridcell'`."
    ],
    [
      "Add clean range selection + live hover preview",
      "When `range.start && !range.end`, compute `[previewStart, previewEnd]` sorted ascending using `hoverKey` so picking backwards (e.g. click May 15, hover/click May 10) works naturally!",
      "People often pick the end first, and the preview shows what they will get before they click."
    ],
    [
      "Enforce min/max & disabled dates (keyboard + mouse)",
      "Mark disabled cells `aria-disabled='true'` (not only mouse-blocked — let arrow keys focus/read them or skip cleanly while blocking selection!). Never forget **direct typing input** too for power users.",
      "A date that is only grey for the mouse could still be chosen with the keyboard."
    ]
  ],
  detail: {
    gives: "Leap-year-safe, DST-safe, timezone-safe 42-cell calendar with full keyboard navigation, range preview, and zero heavy Moment.js dependency.",
    not: "This pattern handles **calendar dates** (`YYYY-MM-DD`) — for exact appointment times across timezones, store UTC ISO instants + IANA timezone separately!"
  },
  tables: [
    {
      at: 4,
      title: "WAI-ARIA Date Picker keyboard contract",
      head: ["Key", "Moves focus to", "Notes"],
      rows: [
        ["`ArrowLeft` / `ArrowRight`", "`-1` / `+1` day", "Crosses month boundary automatically"],
        ["`ArrowUp` / `ArrowDown`", "`-7` / `+7` days", "Same weekday prev/next week"],
        ["`Home` / `End`", "Start / end of week", "Respects `weekStartsOn`"],
        ["`PageUp` / `PageDown`", "`-1` / `+1` month", "Clamp day (`Jan 31 → Feb 28`, NOT Mar 3!)"],
        ["`Enter` / `Space`", "**Selects focused date**", "Blocked if `aria-disabled='true'`"]
      ],
      note: "Classic month-jump bug: `Jan 31 + 1 month` overflows to **`Mar 3`** unless you clamp `day` to `daysInTargetMonth`!"
    }
  ],
  more: {
    2: {
      how: "Verify our 42-cell UTC grid builder handles leap years (Feb 2024) AND Monday-start locales cleanly:",
      lang: "js",
      code: "function buildMonthGrid(year, month0, weekStartsOn = 1) {\n  const firstDay = new Date(Date.UTC(year, month0, 1)).getUTCDay();\n  const leading = (firstDay - weekStartsOn + 7) % 7;\n  return Array.from({ length: 42 }, (_, i) => {\n    const d = new Date(Date.UTC(year, month0, 1 - leading + i));\n    return {\n      key: d.toISOString().slice(0, 10),\n      inMonth: d.getUTCMonth() === month0,\n    };\n  });\n}\nconst feb2024 = buildMonthGrid(2024, 1, 1); // Feb 2024 (leap year, Mon-start)\nconsole.log('cells:', feb2024.length, '| first:', feb2024[0].key, '| has Feb 29:', feb2024.some(c => c.key === '2024-02-29'));",
      out: "cells: 42 | first: 2024-01-29 | has Feb 29: true",
      see: "Exact **42 cells**, starts Monday `2024-01-29`, includes leap day **`2024-02-29`** — zero DST bugs, zero magic tables!"
    }
  },
  staff: [
    "**`Jan 31 + 1 month` rollover bug:** calling `setUTCMonth(month + 1)` on Jan 31 lands on **March 3**! Always clamp the target day with `Math.min(day, daysInMonth(nextY, nextM))`!",
    "**Don't forget a plain text `<input>` alongside the popup calendar:** typing `'1990-04-12'` is **10× faster** than clicking `PageUp` 430 times for a birth date!",
    "**Consider `Temporal.PlainDate` (emerging standard) or `react-day-picker` / `React Aria`:** great to mention in production rather than rebuilding locale quirks from scratch.",
    "**Remember range strings compare cleanly:** `'2026-05-03' <= '2026-05-10'` is pure alphabetical `O(1)` comparison with zero timezone conversion!"
  ],
  deeper: {
    titles: [
      "Clamping `Jan 31 + 1 month → Feb 28/29` (no March 3 jump!)",
      "Why `new Date('2026-05-01')` shifts to April 30 in US timezones",
      "Adding `Temporal.PlainDate` / `Intl.DateTimeFormat` localization",
      "Keeping `focusedKey` separate from `selectedKey` for browsing"
    ],
    next: ["tabs-compound-components", "custom-modal-overlay", "accessibility-basics"]
  },
  practice: {
    title: "3-point Date Picker QA",
    after: 1,
    points: [
      ["Test in `TZ=America/New_York`", "Confirm May 1 stays May 1 (never April 30!)."],
      ["Test DST weekend & Leap Feb 29", "Zero skipped or duplicated days across `2024-02-29` and DST transitions."],
      ["Keyboard-only walk", "`Tab` in → Arrows/Home/End/PageDown → `Enter` selects."]
    ]
  },
  senior: {
    layers: {
      title: "Date Picker pitfalls & fixes",
      head: ["Bug", "Fix"],
      rows: [
        ["`new Date('2026-05-01')` shifts a day", "Use plain **`YYYY-MM-DD`** keys + `Date.UTC(y, m, d)`"],
        ["DST `+= 86400000 ms` repeats/skips day", "Use calendar day math: **`Date.UTC(y, m, d + 1)`**"],
        ["`Jan 31 + 1 month` jumps to `Mar 3`", "Clamp day to `daysInMonth(targetY, targetM)`"],
        ["Month flip jumps button height", "Always render fixed **6×7 = 42 cells**"],
        ["Mouse-only picker", "Roving `tabIndex` + Arrows/`Home`/`End`/`PageUp`/`PageDown`"]
      ],
      note: "For birthdays or far-away dates, always offer direct text input alongside the grid."
    },
    groups: [
      [
        "Non-obvious range check",
        [
          ["Clicking backwards", "`range.start = '2026-05-15'`, second click `'2026-05-10'` → swap cleanly to `['2026-05-10', '2026-05-15']`!"]
        ]
      ]
    ],
    measure: [
      "**Tests:** verify leap year `2024-02-29`, `Jan 31 → Feb 28`, negative UTC offset, Monday vs Sunday start, and range auto-swap."
    ],
    code: {
      lang: "js",
      src: "const daysInMonth = (y, m0) => new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate();\nconsole.log('Feb 2024:', daysInMonth(2024, 1), '| Feb 2025:', daysInMonth(2025, 1), '| Clamp Jan 31->Feb 25:', Math.min(31, daysInMonth(2025, 1)));",
      see: "`Feb 2024: 29 | Feb 2025: 28 | Clamp Jan 31->Feb 25: 28` — exact leap-year & month-clamp helper!"
    },
    add: "Senior engineers **eliminate all 3 classic JS `Date` bugs** (UTC-vs-local off-by-one, DST `864e5` ms math, `Jan 31 → Mar 3` overflow!), use a **fixed 42-cell grid**, wire **full WAI-ARIA `grid` roving keys**, support **reverse range selection + hover preview**, and mention **direct input + `Intl.DateTimeFormat`**."
  },
  sources: [
    ["W3C WAI-ARIA APG: Date Picker Dialog Example", "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/"],
    ["MDN: `Intl.DateTimeFormat`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat"],
    ["MDN: `Date.UTC()`", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/UTC"]
  ],
  code: `// DST-safe, timezone-safe 42-cell month grid builder (works for any weekStartsOn!)
export function buildMonthGrid(year, month0, weekStartsOn = 1) {
  const firstDay = new Date(Date.UTC(year, month0, 1)).getUTCDay();
  const leading = (firstDay - weekStartsOn + 7) % 7;

  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(Date.UTC(year, month0, 1 - leading + i));
    const key = d.toISOString().slice(0, 10); // plain 'YYYY-MM-DD'
    return { key, day: d.getUTCDate(), inMonth: d.getUTCMonth() === month0 };
  });
}

// Clamp day when jumping months (prevents Jan 31 -> Mar 3 rollover!)
export function addMonthsClamped(isoKey, delta) {
  const [y, m, d] = isoKey.split('-').map(Number);
  const target = new Date(Date.UTC(y, m - 1 + delta, 1));
  const ty = target.getUTCFullYear();
  const tm0 = target.getUTCMonth();
  const maxDay = new Date(Date.UTC(ty, tm0 + 1, 0)).getUTCDate();
  return new Date(Date.UTC(ty, tm0, Math.min(d, maxDay))).toISOString().slice(0, 10);
}

// Range helper: auto-sorts reversed clicks & previews on hover!
export function pickRange(range, clickedKey) {
  if (!range.start || range.end) return { start: clickedKey, end: null };
  return clickedKey < range.start
    ? { start: clickedKey, end: range.start }
    : { start: range.start, end: clickedKey };
}

export function isInRange(key, start, endOrHover) {
  if (!start || !endOrHover) return false;
  const lo = start < endOrHover ? start : endOrHover;
  const hi = start < endOrHover ? endOrHover : start;
  return key >= lo && key <= hi;
}`,
  walk: [
    "`buildMonthGrid` uses **`Date.UTC(year, month0, 1 - leading + i)`** — zero DST shifts, zero US off-by-one shifts, automatic leap years, and **fixed 42 cells** so height never jumps!",
    "`addMonthsClamped` prevents the sneaky **`Jan 31 + 1 month → Mar 3`** rollover by clamping to `daysInMonth`.",
    "`pickRange` + `isInRange` compare plain ISO strings (`'2026-05-01' < '2026-05-10'`), gracefully auto-swapping when users pick the end date *before* the start date!"
  ],
  blocks: {
    main: ["javascript", "DST-safe 42-cell grid, month clamp & range helpers"],
    intro: "Wire the helpers straight into a clean keyboard handler on `role='grid'`:",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "Roving Arrow/Home/End/PageUp/PageDown key mapping",
        src: "function moveFocus(isoKey, key, weekStartsOn = 1) {\n  const [y, m, d] = isoKey.split('-').map(Number);\n  const dt = new Date(Date.UTC(y, m - 1, d));\n  const shift = (days) => new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);\n  if (key === 'ArrowLeft') return shift(-1);\n  if (key === 'ArrowRight') return shift(1);\n  if (key === 'ArrowUp') return shift(-7);\n  if (key === 'ArrowDown') return shift(7);\n  if (key === 'Home') return shift(-((dt.getUTCDay() - weekStartsOn + 7) % 7));\n  if (key === 'End') return shift(6 - ((dt.getUTCDay() - weekStartsOn + 7) % 7));\n  if (key === 'PageUp') return addMonthsClamped(isoKey, -1);\n  if (key === 'PageDown') return addMonthsClamped(isoKey, 1);\n  return isoKey;\n}",
        notes: [
          "Focus moves independently of selection — only `Enter`/`Space` commits the focused date!"
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "month", label: "Month (1=Jan .. 12=Dec)", min: 1, max: 12, value: 2 },
      { id: "year", label: "Year", min: 2024, max: 2028, value: 2024 },
      { id: "monStart", label: "Week start (1=Mon, 0=Sun)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const m0 = v.month - 1;
      const first = new Date(Date.UTC(v.year, m0, 1)).getUTCDay();
      const lead = (first - v.monStart + 7) % 7;
      const days = new Date(Date.UTC(v.year, m0 + 1, 0)).getUTCDate();
      const trail = 42 - lead - days;
      return `<b>${v.year}-${String(v.month).padStart(2, "0")}</b> (${v.monStart ? "Mon" : "Sun"}-start):<br>
        Leading prev-month: <b>${lead}</b> · Current month: <b>${days}</b> days · Trailing next-month: <b>${trail}</b> → Total: <b>42 cells (6×7)</b>`;
    }
  },
  exercises: [
    [
      "Why does `new Date('2026-05-01')` show April 30 in New York?",
      "Explain the exact JS parsing rule causing this bug.",
      "UTC vs local interpretation.",
      "ISO date-only strings (`YYYY-MM-DD`) are parsed as **UTC midnight**, which converts to **`2026-04-30 20:00 EDT`** in New York! Store plain `YYYY-MM-DD` strings and use `Date.UTC` / `new Date(y, m, d)`."
    ],
    [
      "Fix the `Jan 31 + 1 month` bug",
      "Calling `d.setUTCMonth(d.getUTCMonth() + 1)` on `2025-01-31` yields **`2025-03-03`**. Why, and how do you fix it?",
      "How many days are in February 2025?",
      "Feb has only 28 days, so day 31 overflows 3 days into March! Clamp target day via `Math.min(day, daysInMonth(targetY, targetM))` → **`2025-02-28`**."
    ],
    [
      "Test range auto-swap",
      "User clicks May 20, then clicks May 12. What should your range state become?",
      "Order of `start` and `end`.",
      "`{ start: '2026-05-12', end: '2026-05-20' }` — swap cleanly instead of creating an empty/invalid range!"
    ]
  ],
  myths: [
    ["`date += 86400000` always moves to the exact next calendar day.", "Breaks on **DST spring-forward/fall-back** (23-hour and 25-hour days!). Use `Date.UTC(y, m, d + 1)`."],
    ["`new Date('2026-05-01')` gives local midnight May 1 everywhere.", "No — parses as **UTC midnight** (becomes April 30 in negative UTC offsets!)."],
    ["Rendering only 4 or 5 weeks saves useful height.", "Causes jarring **layout jumps** when flipping months — always render **6×7 = 42 cells**!"],
    ["Adding `1` to `getMonth()` safely moves `Jan 31 → Feb 28`.", "Overflows to **`Mar 3`** unless you explicitly clamp to `daysInMonth`!"],
    ["You must install Moment.js to localize month & weekday names.", "Built-in **`Intl.DateTimeFormat`** handles localization natively with **0 KB** bundle cost!"]
  ],
  mistakes: [
    "Advancing days with `+= 86_400_000` milliseconds instead of calendar arithmetic.",
    "Parsing `YYYY-MM-DD` strings straight into `new Date(str)` in local UI display.",
    "Forgetting to clamp `Jan 31 + 1 month`.",
    "Making all 42 date buttons `tabIndex={0}` (forcing users to press `Tab` 42 times!)."
  ],
  say: "For a calendar and date-range picker I represent calendar dates as plain YYYY-MM-DD strings so New York, London and Tokyo all agree on the date without UTC-to-local off-by-one shifts. I build a fixed 42-cell (6×7) grid using Date.UTC(year, month, 1 - leading + i) so leap years work, DST 86,400,000 ms bugs disappear, and the popup height never jumps between months. I localize headers and aria-labels with Intl.DateTimeFormat, clamp day numbers on PageUp/PageDown so Jan 31 moves to Feb 28 rather than March 3, and wire full WAI-ARIA grid navigation with roving tabIndex across Arrow keys, Home/End and Enter/Space. Range selection stores start and end, previews on hover, and auto-swaps reversed clicks cleanly.",
  follow: [
    "For far-away dates like birthdays I also keep a direct text input alongside the popup grid, and in production libraries like React Aria or react-day-picker handle locale quirks and complex disabled-range rules automatically.",
    ["Why does `d.setTime(d.getTime() + 86400000)` fail on DST weekends?", "DST days are 23 or 25 hours long, so adding 24 hours repeats or skips a calendar day."],
    ["Why always render **42 cells** (6 rows × 7 columns)?", "Every month fits in 6 weeks, preventing modal/navigation buttons from jumping up and down when switching months."],
    ["How does `weekStartsOn` affect leading days?", "`leading = (firstDayOfMonth - weekStartsOn + 7) % 7` works cleanly for both Sunday (`0`) and Monday (`1`) starts."],
    ["Why separate `focusedKey` from `selectedKey`?", "Lets keyboard users navigate across days and months before committing a new selection with `Enter` or `Space`."]
  ],
  check: [
    ["How many cells should a month grid always render so height never jumps?", "**42 cells** (6 rows × 7 columns)."],
    ["Why avoid adding `86,400,000 ms` to move to the next day?", "Breaks across **Daylight Saving Time** (23-hour / 25-hour days)."]
  ],
  quiz: [
    ["What does `new Date('2026-05-01')` display in `UTC-5`?", "**April 30** (because date-only ISO strings parse as UTC midnight!)."],
    ["What does `new Date(Date.UTC(2025, 0, 31))` jump to if you naively add 1 month?", "**March 3, 2025** unless you clamp to `daysInMonth` (`28`)."],
    ["Which Arrow key deltas move up/down one week inside a calendar grid?", "`ArrowUp` = **`-7`**, `ArrowDown` = **`+7`** days."],
    ["Which built-in API formats localized month/weekday labels with 0 KB bundle cost?", "`Intl.DateTimeFormat`."]
  ],
  keys: [
    "Represent calendar dates as plain **`YYYY-MM-DD`** (zero timezone off-by-one!).",
    "Build a **fixed 42-cell grid** via **`Date.UTC(y, m, 1 - leading + i)`** (DST & leap-year safe!).",
    "Clamp month jumps (**`Jan 31 → Feb 28`**, not Mar 3); localize with **`Intl.DateTimeFormat`**.",
    "WAI-ARIA **`role='grid'`**, **roving `tabIndex`**, Arrows/Home/End/PageUp/Down + **range auto-swap**."
  ],
  moreKeys: [
    "Pair popup calendars with a direct text `<input>` for birthdays & far-away dates.",
    "Check disabled dates inside a selected range before committing."
  ],
  rule: "Use plain `YYYY-MM-DD` strings, 42 UTC-safe cells, clamped month jumps, and roving Arrow keys.",
  portal: {
    good: [
      "Plain `YYYY-MM-DD` avoids UTC off-by-one; `Date.UTC(y, m, 1 - leading + i)` avoids DST `864e5` bugs.",
      "Fixed 42 cells, clamp `Jan 31 → Feb 28`, roving `tabIndex` + Arrows/Page keys, range auto-swap."
    ],
    code: {
      lang: "javascript",
      tags: ["ui", "accessibility", "dates"],
      src: "const leading = (firstDay - weekStartsOn + 7) % 7;\n// 42 cells: new Date(Date.UTC(year, month0, 1 - leading + i))"
    }
  }
});
