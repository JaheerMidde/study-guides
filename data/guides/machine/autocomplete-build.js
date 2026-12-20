registerGuide("autocomplete-build", {
  id: "autocomplete-build",
  track: "machine",
  order: 11,
  level: "Medium",
  title: "Build an autocomplete box",
  concepts: ["react", "async", "debounce", "abortcontroller", "accessibility", "combobox"],
  build: {
    time: "50 min",
    needs: [
      "Debounced requests, old answers ignored",
      "Arrow keys, Enter and Escape",
      "Loading, empty and error states",
      "Combobox roles and highlighted matches"
    ]
  },
  goal: "You will be able to build a search box that shows suggestions as the user types: debounced requests, cancelled stale requests so old answers never overwrite new ones, loading, empty and error states, keyboard navigation with arrow keys, Enter and Escape, and the ARIA combobox pattern so screen readers can use it.",
  expects: "This is the classic medium machine-coding round. Interviewers watch your plan (states first), how you handle async problems (debounce, abort, races, caching), and whether the result is usable without a mouse. A working, well-explained basic version beats an unfinished clever one.",
  ask: [
    "Build a search input that suggests products as you type.",
    "What happens if the reply for 'lap' arrives after the reply for 'laptop'?",
    "How do keyboard users choose a suggestion?",
    "Which ARIA attributes make it a combobox?"
  ],
  words: [
    ["Autocomplete / typeahead", "A text input that shows matching suggestions while you type."],
    ["Debounce", "Waiting until the user pauses typing (for example 250 ms) before sending a request."],
    ["AbortController", "A browser API to cancel a fetch that is no longer needed."],
    ["Race condition", "An older, slower response arriving after a newer one and replacing the right results with wrong ones."],
    ["Request state", "What the widget is doing: idle, loading, success, empty or error."],
    ["Cache", "Remembering results per query so typing back to a previous query is instant."],
    ["Combobox", "The ARIA role for an input that controls a popup list of options."],
    ["Listbox and option", "The popup list (role=\"listbox\") and its items (role=\"option\")."],
    ["aria-activedescendant", "On the input, points to the id of the highlighted option, so focus stays in the input while screen readers read the option."],
    ["aria-expanded", "On the input: true when the suggestion list is open."],
    ["Highlighting", "Bold text for the part of a suggestion that matches the query."],
    ["Minimum characters", "Only searching after, say, 2 characters to avoid useless requests."]
  ],
  like: [
    "A helpful shop assistant",
    "You start describing what you want. A good assistant lets you finish your sentence before searching (debounce), forgets your first idea when you change your mind (abort), says 'we don't have that' instead of staring blankly (empty state), and lets you point at an item without walking over (keyboard selection).",
    [
      ["Debounce", "Letting you finish the sentence."],
      ["Abort", "Dropping the first search when you change your mind."],
      ["Empty state", "'Sorry, nothing matches.'"],
      ["aria-activedescendant", "Pointing at an item while still talking to the assistant."]
    ]
  ],
  flow: [
    "Input → debounce the query",
    "Cancel the previous request, start a new one (check cache first)",
    "Show loading, results, empty or error",
    "Arrow keys move the highlight, Enter selects, Escape closes",
    "Combobox ARIA: aria-expanded, aria-controls, aria-activedescendant"
  ],
  who: ["states first", "debounce", "abort and races", "keyboard", "combobox ARIA"],
  read: "Debounce the input, cancel the previous request with AbortController (and ignore any stale reply), cache results, show loading, empty and error states, let arrow keys move a highlight with Enter to select and Escape to close, and use the combobox pattern with aria-activedescendant so focus stays in the input.",
  explain: [
    "Begin by naming the states out loud: idle (nothing typed), loading, results, empty (no matches) and error. It shows the interviewer you have a plan, and each state needs something on screen. Then build the simplest version: an input and a hard-coded list that filters as you type. Now you have something working within minutes.",
    "Next connect real data and handle the async problems. Debounce the query so typing 'laptop' sends one request instead of six. Before sending a new request, abort the previous one with AbortController; this saves bandwidth and, combined with a check that the reply belongs to the latest query, prevents the classic race where the slow reply for 'lap' arrives after 'laptop' and replaces the correct results. Cache results by query in a Map so going back to a previous query is instant. Skip requests below two characters.",
    "Finally make it usable without a mouse. Focus stays in the input. ArrowDown and ArrowUp move a highlighted index through the options, Enter selects the highlighted one, Escape closes the list (and a second Escape can clear the input). For screen readers use the combobox pattern: the input has role=\"combobox\", aria-expanded, aria-controls pointing to the listbox, aria-autocomplete=\"list\" and aria-activedescendant pointing to the highlighted option's id; the list has role=\"listbox\" and each item role=\"option\" with aria-selected. A polite live region can announce '5 results available'."
  ],
  steps: [
    [
      "Static version first",
      "Render an input and a filtered list from a local array. Clicking an option fills the input and closes the list.",
      "You have a working demo in five minutes and a base to improve."
    ],
    [
      "Debounce the query",
      "`const debounced = useDebouncedValue(query, 250);` and fetch in an effect that depends on `debounced`.",
      "One request per pause instead of per keystroke."
    ],
    [
      "Abort and guard against races",
      "In the effect: `const controller = new AbortController(); fetch(url, { signal: controller.signal })...; return () => controller.abort();`. Ignore AbortError.",
      "The cleanup aborts the old request whenever the query changes, so stale replies never update state."
    ],
    [
      "Cache and minimum length",
      "Keep `const cache = useRef(new Map())`; if `cache.current.has(q)`, use it without fetching. Do nothing for fewer than 2 characters.",
      "Instant results when users backspace."
    ],
    [
      "Keyboard navigation",
      "Track `active` index. ArrowDown: `(active + 1) % results.length`, ArrowUp: wrap backwards, Enter: select `results[active]`, Escape: close. Prevent default on arrows so the cursor does not jump.",
      "Mouse hover can also set the active index."
    ],
    [
      "Combobox ARIA and states",
      "Input: role=\"combobox\", aria-expanded, aria-controls, aria-autocomplete=\"list\", aria-activedescendant. List: role=\"listbox\"; items: role=\"option\", id, aria-selected. Show 'Loading…', 'No results' and 'Something went wrong, try again'.",
      "Screen reader users hear the highlighted option while typing continues."
    ]
  ],
  detail: {
    gives: "A fast, correct autocomplete that never shows results for an old query, handles slow and failing networks, and works with keyboard and screen readers.",
    not: "Debouncing alone does not prevent races; you still need to abort or ignore stale responses.",
    seq: {
      at: 3,
      lanes: ["User", "Page", "Server"],
      rows: [
        ["First search", 0, 1, "Types “a”"],
        ["First search", 1, 2, "Search “a” (slow)"],
        ["Second search", 0, 1, "Types “ap”"],
        ["Second search", 1, 2, "Search “ap”"],
        ["Second search", 2, 1, "Results for “ap”"],
        ["Second search", 1, 0, "Shows them"],
        ["Too late", 2, 1, "Results for “a”: ignore"]
      ],
      read: "The older reply arrives last. Without a cancel or a check, it would replace the right results."
    }
  },
  tables: [
    {
      at: 3,
      title: "Async problems and fixes",
      head: ["Problem", "Fix"],
      rows: [
        ["A request on every keystroke", "Debounce (and a minimum length)"],
        ["Old reply overwrites new results", "AbortController in effect cleanup, or ignore stale replies"],
        ["Repeat queries refetch", "Cache by query"],
        ["Slow or failing network", "Loading and error states with retry"],
        ["Flashing spinner on fast replies", "Delay showing loading by ~150 ms"]
      ],
      note: "Name these before coding; it frames the whole answer."
    },
    {
      at: 6,
      title: "Combobox attributes",
      head: ["Element", "Attributes"],
      rows: [
        ["Input", "role=combobox, aria-expanded, aria-controls, aria-autocomplete=list, aria-activedescendant"],
        ["List", "role=listbox, id"],
        ["Option", "role=option, id, aria-selected"],
        ["Status", "aria-live=polite region: 'N results available'"]
      ],
      note: "Focus never leaves the input; aria-activedescendant tells screen readers which option is active."
    }
  ],
  more: {
    3: {
      how: "Model the race and the guard: only the latest query's reply may update the results:",
      lang: "js",
      code: "let latest = 0;\nlet shown = null;\nfunction send(query) {\n  const id = ++latest;\n  return (reply) => { if (id === latest) shown = reply; };   // stale replies ignored\n}\nconst replyLap = send('lap');\nconst replyLaptop = send('laptop');\nreplyLaptop(['Laptop stand', 'Laptop bag']);\nreplyLap(['Lapel pin', 'Lap tray']);   // arrives late\nconsole.log('shown:', shown);",
      out: "shown: [ 'Laptop stand', 'Laptop bag' ]",
      see: "The late reply for 'lap' is ignored because a newer request was sent after it."
    }
  },
  staff: [
    "Once you're comfortable with the component, move fetching into a data library (TanStack Query with the query as part of the key and an abort signal) to get caching, deduplication and cancellation for free.",
    "Measure: track time to first suggestion and request volume, and tune debounce delay and minimum length with real data.",
    "Handle internationalisation: normalise accents for matching, and highlight with Intl-aware comparisons.",
    "Consider server-side support: prefix indexes or a search service, rate limiting per user, and returning top results only."
  ],
  deeper: {
    titles: [
      "Using a data library for fetching",
      "Measuring and tuning debounce",
      "Accent-insensitive matching",
      "Server support for fast suggestions"
    ],
    next: ["fix-fetch-race", "custom-hooks-debounce-fetch", "tabs-widget"]
  },
  practice: {
    title: "Build in 45 minutes",
    after: 1,
    points: [
      ["10 min", "Static filter list with click to select."],
      ["15 min", "Debounce, abort, loading/empty/error, cache."],
      ["15 min", "Keyboard and combobox ARIA; 5 min to talk through edge cases."]
    ]
  },
  senior: {
    layers: {
      title: "Autocomplete bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Wrong results flash", "Stale response overwrites newer one", "Abort in cleanup / ignore stale replies"],
        ["Server overloaded", "Request per keystroke", "Debounce + minimum length + cache"],
        ["Arrow keys move the text cursor", "No preventDefault", "preventDefault on ArrowUp/Down"],
        ["Screen reader silent while arrowing", "No aria-activedescendant", "Set it to the highlighted option's id"],
        ["List stays open after selecting", "No close on select/Escape/blur", "Close in those handlers"]
      ],
      note: "Async correctness and keyboard support are where most candidates lose points."
    },
    groups: [
      [
        "Debounce versus abort",
        [
          ["Debounce", "Fewer requests."],
          ["Abort / stale guard", "Correct results."]
        ]
      ]
    ],
    measure: [
      "Requests per search, time to first suggestion, error rate."
    ],
    code: {
      lang: "js",
      src: "const keystrokes = 'laptop'.length;\nconst requestsWithDebounce = 1;\nconsole.log('requests:', keystrokes, '->', requestsWithDebounce);",
      see: "`requests: 6 -> 1`. Debouncing typing 'laptop' in one burst."
    },
    add: "A strong answer plans the states, debounces, aborts stale requests and guards races, caches, shows loading, empty and error, supports arrows, Enter and Escape with focus in the input, and implements the combobox pattern with aria-activedescendant."
  },
  sources: [
    ["W3C WAI: Combobox Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/combobox/"],
    ["MDN: AbortController", "https://developer.mozilla.org/en-US/docs/Web/API/AbortController"],
    ["React Docs: Fetching data with Effects (race conditions)", "https://react.dev/learn/synchronizing-with-effects#fetching-data"]
  ],
  code: `import { useEffect, useId, useRef, useState } from 'react';

function useDebouncedValue(value, delay) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return v;
}

export function Autocomplete({ onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('idle');     // idle | loading | done | error
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const cache = useRef(new Map());
  const debounced = useDebouncedValue(query.trim(), 250);
  const listId = useId();

  useEffect(() => {
    if (debounced.length < 2) { setResults([]); setStatus('idle'); return; }
    if (cache.current.has(debounced)) {
      setResults(cache.current.get(debounced)); setStatus('done'); return;
    }
    const controller = new AbortController();
    setStatus('loading');
    fetch(\`/api/search?q=\${encodeURIComponent(debounced)}\`, { signal: controller.signal })
      .then((r) => { if (!r.ok) throw new Error('Request failed'); return r.json(); })
      .then((data) => {
        cache.current.set(debounced, data);
        setResults(data); setStatus('done'); setActive(-1);
      })
      .catch((err) => { if (err.name !== 'AbortError') setStatus('error'); });
    return () => controller.abort();               // stale request cancelled
  }, [debounced]);

  function choose(item) {
    setQuery(item.name); setOpen(false); setActive(-1); onSelect?.(item);
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown' && results.length) { e.preventDefault(); setOpen(true); setActive((a) => (a + 1) % results.length); }
    else if (e.key === 'ArrowUp' && results.length) { e.preventDefault(); setActive((a) => (a - 1 + results.length) % results.length); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); choose(results[active]); }
    else if (e.key === 'Escape') { setOpen(false); setActive(-1); }
  }

  const expanded = open && debounced.length >= 2;

  return (
    <div className="autocomplete">
      <label htmlFor={listId + '-input'}>Search products</label>
      <input
        id={listId + '-input'}
        role="combobox"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? \`\${listId}-opt-\${active}\` : undefined}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onKeyDown={onKeyDown}
        onBlur={() => setTimeout(() => setOpen(false), 100)}
      />
      {expanded && (
        <ul id={listId} role="listbox">
          {status === 'loading' && <li role="presentation">Loading…</li>}
          {status === 'error' && <li role="presentation">Something went wrong. Try again.</li>}
          {status === 'done' && results.length === 0 && <li role="presentation">No results for “{debounced}”</li>}
          {results.map((item, i) => (
            <li key={item.id} id={\`\${listId}-opt-\${i}\`} role="option" aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}   // keep focus in the input
              onClick={() => choose(item)} onMouseEnter={() => setActive(i)}>
              {item.name}
            </li>
          ))}
        </ul>
      )}
      <div className="visually-hidden" aria-live="polite">
        {status === 'done' && expanded ? \`\${results.length} results available\` : ''}
      </div>
    </div>
  );
}`,
  walk: [
    "`useDebouncedValue` waits 250 ms after typing stops before the query is used.",
    "The effect skips short queries, uses the cache when possible, and otherwise fetches with an AbortController; its cleanup aborts the old request whenever the query changes, so stale replies never update state.",
    "Status drives loading, error and empty messages.",
    "Arrow keys move the active index with wrapping, Enter chooses, Escape closes; preventDefault stops the cursor jumping.",
    "The input is a combobox with aria-expanded, aria-controls and aria-activedescendant; options have ids and aria-selected; a live region announces the result count.",
    "onMouseDown preventDefault on options keeps focus in the input so clicks register before blur closes the list."
  ],
  blocks: {
    main: ["jsx", "Debounced, abortable, cached, keyboard-accessible combobox"],
    intro: "The race condition and its guard, in miniature:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Only the latest reply wins",
        src: "let latest = 0;\nlet shown = null;\nfunction send(query) {\n  const id = ++latest;\n  return (reply) => { if (id === latest) shown = reply; };   // stale replies ignored\n}\nconst replyLap = send('lap');\nconst replyLaptop = send('laptop');\nreplyLaptop(['Laptop stand', 'Laptop bag']);\nreplyLap(['Lapel pin', 'Lap tray']);   // arrives late\nconsole.log('shown:', shown);",
        out: "shown: [ 'Laptop stand', 'Laptop bag' ]",
        notes: [
          "AbortController in the effect cleanup achieves the same and also saves bandwidth."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "abort", label: "Abort stale requests (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "slowFirst", label: "Reply for 'lap' arrives (0 = first, 1 = after 'laptop')", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      if (v.slowFirst && !v.abort) return "<b style='color:#f87171'>Shows results for 'lap'</b> while the input says 'laptop': the race bug.";
      return "<b style='color:#4ade80'>Shows results for 'laptop'</b>, matching the input.";
    }
  },
  exercises: [
    [
      "Debounce is not enough",
      "You added a 300 ms debounce, but users still sometimes see results for an older query. Why?",
      "Network speed varies.",
      "An older request can still finish later than a newer one. Abort the previous request in the effect cleanup or ignore replies whose query is not the latest."
    ],
    [
      "Keep focus",
      "Why use aria-activedescendant instead of moving focus to the options?",
      "Where does the user keep typing?",
      "Focus stays in the input so typing continues, while screen readers announce the highlighted option."
    ],
    [
      "States",
      "List the UI states and what each shows.",
      "Think network.",
      "Idle (hint or nothing), loading (spinner/text), results (list), empty ('No results for …'), error (message and retry)."
    ]
  ],
  myths: [
    ["Debouncing prevents race conditions.", "It reduces requests; you still need abort or stale checks."],
    ["Moving focus into the list is the accessible way.", "The combobox pattern keeps focus in the input with aria-activedescendant."],
    ["Empty results need no message.", "Always say nothing matched."],
    ["Caching is premature optimisation.", "A tiny Map makes backspacing instant and cuts requests."],
    ["Mouse support is enough for a demo.", "Keyboard support is expected in interviews."]
  ],
  mistakes: [
    "No abort or stale-response guard.",
    "Request on every keystroke.",
    "No loading, empty or error states.",
    "Arrow keys not prevented from moving the cursor.",
    "Missing combobox ARIA."
  ],
  say: "I start by naming the states, idle, loading, results, empty and error, and build a static filtered list first. Then I debounce the query, skip queries under two characters, and fetch in an effect keyed on the debounced value, creating an AbortController and aborting it in the cleanup, so a slow reply for an older query can never overwrite newer results; I also cache results per query in a Map. Loading, empty and error each get a message. For keyboard use, focus stays in the input: ArrowDown and ArrowUp move a highlighted index with wrapping and preventDefault, Enter selects, and Escape closes. I implement the combobox pattern: the input has role combobox, aria-expanded, aria-controls, aria-autocomplete=list and aria-activedescendant pointing to the highlighted option, the list is a listbox of options with aria-selected, and a polite live region announces the result count.",
  follow: [
    "Close with: debounce for volume, abort for correctness, combobox ARIA for access.",
    ["How would TanStack Query help?", "Use the query as part of the key and pass the signal to fetch; it caches, dedupes and cancels for you."],
    ["Why onMouseDown preventDefault on options?", "So clicking an option does not blur the input and close the list before the click fires."],
    ["How do you highlight the matched text?", "Split the label around the match index and wrap the match in a <mark> or <strong>."],
    ["What about recent searches?", "Show them when the input is focused and empty, stored per user, as a separate group in the listbox."]
  ],
  check: [
    ["What stops stale replies from showing?", "Aborting the previous request (or ignoring replies for non-latest queries)."],
    ["Which attribute tells screen readers which option is highlighted?", "aria-activedescendant on the input."]
  ],
  quiz: [
    ["What does debounce reduce?", "The number of requests sent while typing."],
    ["What role does the input get?", "combobox."],
    ["Which keys must work?", "ArrowDown, ArrowUp, Enter and Escape."],
    ["Where can you cache results?", "A Map keyed by query (for example in a ref)."]
  ],
  keys: [
    "Plan states: idle, loading, results, empty, error.",
    "Debounce, minimum length, cache.",
    "Abort stale requests in effect cleanup.",
    "Arrows/Enter/Escape with combobox ARIA and aria-activedescendant."
  ],
  moreKeys: [
    "Keep focus in the input.",
    "Announce result counts politely."
  ],
  rule: "Debounce the typing, cancel the stale, keep the keyboard in charge.",
  portal: {
    good: [
      "States (idle/loading/results/empty/error); debounce + min length + cache; AbortController in effect cleanup so stale replies never win.",
      "Focus stays in input: arrows move active index, Enter selects, Escape closes; combobox ARIA with aria-activedescendant, listbox/option."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "async", "combobox"],
      src: "useEffect(() => {\n  const c = new AbortController();\n  fetch(url(debounced), { signal: c.signal }).then(r => r.json()).then(setResults).catch(() => {});\n  return () => c.abort();\n}, [debounced]);"
    }
  }
});
