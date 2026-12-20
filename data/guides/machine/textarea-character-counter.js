registerGuide("textarea-character-counter", {
  id: "textarea-character-counter",
  track: "machine",
  order: 3,
  level: "Easy",
  title: "Textarea with Character Counter",
  concepts: ["react", "forms", "accessibility", "unicode", "machine coding"],
  build: {
    time: "20 min",
    needs: [
      "Live count of characters left",
      "Clear state near and past the limit",
      "Counts emoji the way people do",
      "Screen readers hear the limit without being flooded"
    ]
  },
  goal: "You will be able to build a textarea that shows 'characters remaining', warns as the limit gets close, announces the count politely to screen reader users without being noisy, counts emoji and accented letters correctly, and works with forms and validation.",
  expects: "It looks trivial, so interviewers use it to see attention to detail: controlled input, a clear warning state, accessible description and live region, the Unicode counting trap (`'👍'.length === 2`), and whether to block typing or allow going over the limit.",
  ask: [
    "Build a textarea with a 280-character counter.",
    "Do you block typing at the limit or let users go over and show an error?",
    "Why might `text.length` give the wrong count?",
    "How do screen reader users learn the remaining count?"
  ],
  words: [
    ["Controlled textarea", "A textarea whose value comes from React state, updated in onChange."],
    ["maxLength", "A native attribute that stops typing past a number of UTF-16 code units."],
    ["Character counter", "Text like '42 characters left' or '238 / 280'."],
    ["UTF-16 code unit", "What JavaScript's `.length` counts. Some characters, like many emoji, use two."],
    ["Grapheme", "What a person sees as one character, such as '👍🏽' or 'é', even if it is several code points."],
    ["Intl.Segmenter", "A built-in API that splits text into graphemes so you can count what users see."],
    ["aria-describedby", "Links the textarea to the counter text, so screen readers read it as a description."],
    ["Live region", "An element with `aria-live` whose changes are announced by screen readers."],
    ["aria-live=\"polite\"", "Announces changes when the user pauses, rather than interrupting."],
    ["aria-invalid", "Marks the field as having an error, for example when over the limit."],
    ["Warning threshold", "The point (say 20 left) where the counter changes colour to warn the user."],
    ["Soft limit", "Allowing users to exceed the limit while showing an error, so pasted text is not silently cut."]
  ],
  like: [
    "A tweet box with a fuel gauge",
    "A car's fuel gauge shows how much is left, turns orange when low and red when empty, and the car beeps only occasionally, not every second. A good counter is the same: always visible, warns near the end, and speaks up only when it matters.",
    [
      ["Counter text", "The fuel gauge."],
      ["Warning colour", "The low-fuel light."],
      ["Polite live region", "An occasional beep, not a constant alarm."],
      ["Grapheme counting", "Measuring litres, not counting molecules."]
    ]
  ],
  flow: [
    "Controlled textarea with state",
    "Count what users see (graphemes), not code units",
    "Show remaining characters; warn near the limit",
    "Choose hard limit or soft limit with an error",
    "Link the counter with aria-describedby; announce politely at key points"
  ],
  who: ["controlled", "count graphemes", "warn early", "hard vs soft limit", "polite announcements"],
  read: "Keep the text in state, count graphemes with Intl.Segmenter so emoji count as one, show the remaining count with a warning style near the limit, decide between blocking or allowing overflow with an error, and connect the counter to the textarea with aria-describedby plus a polite live region that only announces at thresholds.",
  explain: [
    "The basic version is quick: store the text in state, render `{max - text.length} characters left` under the textarea, and add `maxLength`. But there are three details that separate a good answer. The first is counting. JavaScript's `.length` counts UTF-16 code units, so '👍' is 2 and '👍🏽' is 4, while users see one character. Use `Intl.Segmenter` with granularity 'grapheme' to count what people see. Native `maxLength` counts code units too, which is why many products enforce the limit themselves.",
    "The second is the limit behaviour. A hard limit (maxLength) stops typing, but it also silently cuts off pasted text, which is confusing. Many products prefer a soft limit: let users go over, show '12 characters over' in red, set `aria-invalid`, and disable the submit button. Users can then edit their text down instead of losing it.",
    "The third is accessibility. Link the counter to the textarea with `aria-describedby`, so it is read when the field is focused. Announcing every keystroke would be exhausting, so use a separate `aria-live=\"polite\"` region that only updates at key points: 20 left, 0 left and when going over. Keep visible feedback for everyone, with a colour change plus text, not colour alone."
  ],
  steps: [
    [
      "Controlled textarea",
      "`const [text, setText] = useState('');` and `<textarea value={text} onChange={(e) => setText(e.target.value)} />` with a visible label.",
      "State lets you compute the count on every render."
    ],
    [
      "Count graphemes",
      "`const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' }); const count = [...seg.segment(text)].length;`",
      "Emoji, flags and accented letters now count as one each."
    ],
    [
      "Show remaining and warn",
      "`const left = max - count;` Render `${left} characters left`, with a warning class when `left <= 20` and an error class when `left < 0`.",
      "Add text as well as colour, such as 'over limit'."
    ],
    [
      "Pick the limit behaviour",
      "Soft limit: allow typing, set `aria-invalid={left < 0}`, disable submit. Hard limit: prevent extra graphemes in onChange (truncate by graphemes) and tell the user when paste was cut.",
      "Soft limits are friendlier for pasted text."
    ],
    [
      "Describe and announce",
      "`aria-describedby={counterId}` on the textarea. A visually hidden `aria-live=\"polite\"` element updates only when crossing 20 left, 0 left or going over.",
      "Screen reader users get the important information without constant interruptions."
    ],
    [
      "Validate on the server too",
      "Send the text and check its length on the server using the same counting rule.",
      "Client limits can be bypassed."
    ]
  ],
  detail: {
    gives: "A counter that is accurate for every language and emoji, friendly when users paste long text, and helpful for screen reader users without being noisy.",
    not: "Grapheme counting in the browser does not guarantee the server counts the same way; agree on one rule for both."
  },
  tables: [
    {
      at: 2,
      title: "Counting the same text three ways",
      head: ["Text", ".length", "Code points", "Graphemes (what users see)"],
      rows: [
        ["'hello'", "5", "5", "5"],
        ["'👍'", "2", "1", "1"],
        ["'👍🏽'", "4", "2", "1"],
        ["'🇮🇳'", "4", "2", "1"]
      ],
      note: "Intl.Segmenter with granularity 'grapheme' gives the last column."
    },
    {
      at: 4,
      title: "Hard versus soft limit",
      head: ["", "Hard (block)", "Soft (allow over)"],
      rows: [
        ["Typing past limit", "Blocked", "Allowed, shown as error"],
        ["Pasting long text", "Silently cut", "Kept; user edits down"],
        ["Submit", "Always valid length", "Disabled while over"],
        ["Feedback needed", "Tell users when paste was cut", "Clear error text and aria-invalid"]
      ],
      note: "Social platforms often use soft limits for this reason."
    }
  ],
  more: {
    2: {
      how: "Compare .length with grapheme counting:",
      lang: "js",
      code: "const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });\nconst graphemes = (s) => [...seg.segment(s)].length;\nfor (const s of ['hello', '👍', '👍🏽', '🇮🇳']) {\n  console.log(JSON.stringify(s), 'length', s.length, '| graphemes', graphemes(s));\n}",
      out: "\"hello\" length 5 | graphemes 5\n\"👍\" length 2 | graphemes 1\n\"👍🏽\" length 4 | graphemes 1\n\"🇮🇳\" length 4 | graphemes 1",
      see: ".length counts code units; graphemes match what users see."
    }
  },
  staff: [
    "Once you're comfortable with the component, share the counting function between client and server so limits agree exactly.",
    "Throttle announcements: only thresholds, never every keystroke, and test with a screen reader.",
    "Consider auto-growing textareas (field-sizing: content in modern browsers) so users see all their text.",
    "Make the counter text translatable with plural rules (Intl.PluralRules), for example '1 character left' versus '2 characters left'."
  ],
  deeper: {
    titles: [
      "One counting rule on client and server",
      "Throttled announcements",
      "Auto-growing textareas",
      "Plural-aware counter text"
    ],
    next: ["counter-quantity-stepper", "toggle-switch", "controlled-vs-uncontrolled"]
  },
  practice: {
    title: "Edge-case checklist",
    after: 3,
    points: [
      ["Emoji", "'👍🏽' counts as 1."],
      ["Paste", "Long paste is kept (soft) or the user is told it was cut (hard)."],
      ["Screen reader", "Hears count on focus and at thresholds only."]
    ]
  },
  senior: {
    layers: {
      title: "Counter bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Emoji count as 2 or 4", ".length counts code units", "Intl.Segmenter graphemes"],
        ["Pasted text silently cut", "maxLength hard limit", "Soft limit with error, or tell the user"],
        ["Screen reader talks on every key", "Live region updated every keystroke", "Announce at thresholds only"],
        ["Counter not read on focus", "Not linked", "aria-describedby"],
        ["Server rejects valid-looking text", "Different counting rules", "Share one counting function"]
      ],
      note: "Count what users see, and speak only when it matters."
    },
    groups: [
      [
        "Accessibility pieces",
        [
          ["Description", "aria-describedby links the visible counter."],
          ["Announcements", "Separate polite live region at thresholds."]
        ]
      ]
    ],
    measure: [
      "Test with emoji, other scripts, paste and a screen reader."
    ],
    code: {
      lang: "js",
      src: "const max = 280;\nconst count = 295;\nconst left = max - count;\nconsole.log(left >= 0 ? left + ' characters left' : Math.abs(left) + ' characters over');",
      see: "`15 characters over`. Soft limits show how far over the user is."
    },
    add: "A strong answer controls the textarea, counts graphemes, warns near the limit with text and colour, chooses soft or hard limits deliberately, links the counter with aria-describedby, announces only at thresholds and validates on the server."
  },
  sources: [
    ["MDN: Intl.Segmenter", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter"],
    ["MDN: ARIA live regions", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions"],
    ["MDN: aria-describedby", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-describedby"]
  ],
  code: `import { useId, useMemo, useState } from 'react';

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const countGraphemes = (s) => [...segmenter.segment(s)].length;

export function LimitedTextarea({ label = 'Your review', max = 280 }) {
  const [text, setText] = useState('');
  const id = useId();
  const counterId = id + '-counter';
  const count = useMemo(() => countGraphemes(text), [text]);
  const left = max - count;
  const status = left < 0 ? 'error' : left <= 20 ? 'warning' : 'ok';

  // Announce only at thresholds, not on every key
  const announcement =
    left < 0 ? 'Over the character limit' :
    left === 0 ? 'No characters left' :
    left === 20 ? '20 characters left' : '';

  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-describedby={counterId}
        aria-invalid={left < 0}
      />
      <p id={counterId} className={\`counter \${status}\`}>
        {left >= 0 ? \`\${left} characters left\` : \`\${-left} characters over the limit\`}
      </p>
      <span className="visually-hidden" aria-live="polite">{announcement}</span>
      <button type="submit" disabled={left < 0 || count === 0}>Post</button>
    </div>
  );
}`,
  walk: [
    "`countGraphemes` uses Intl.Segmenter so emoji and accented letters count as one character each.",
    "The textarea is controlled, linked to the counter with aria-describedby, and marked aria-invalid when over the limit.",
    "The counter text shows characters left or how far over, with a status class for warning and error colours.",
    "A visually hidden polite live region announces only at 20 left, 0 left and going over.",
    "Submit is disabled while empty or over the limit (a soft limit)."
  ],
  blocks: {
    main: ["jsx", "Grapheme-aware counter with soft limit and polite announcements"],
    intro: "See why .length is the wrong count:",
    blocks: [
      "main",
      {
        lang: "js",
        title: ".length versus graphemes",
        verify: false,
        src: "const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });\nconst graphemes = (s) => [...seg.segment(s)].length;\nfor (const s of ['hello', '👍', '👍🏽', '🇮🇳']) {\n  console.log(JSON.stringify(s), 'length', s.length, '| graphemes', graphemes(s));\n}",
        out: "\"hello\" length 5 | graphemes 5\n\"👍\" length 2 | graphemes 1\n\"👍🏽\" length 4 | graphemes 1\n\"🇮🇳\" length 4 | graphemes 1",
        notes: [
          "maxLength also counts code units, so it would let fewer emoji through than you expect."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "typed", label: "Characters typed", min: 0, max: 320, value: 265 },
      { id: "soft", label: "Limit type (0 = hard, 1 = soft)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const count = v.soft ? v.typed : Math.min(v.typed, 280);
      const left = 280 - count;
      if (left < 0) return `<b style='color:#f87171'>${-left} characters over the limit</b>; submit disabled; aria-invalid=true.`;
      if (!v.soft && v.typed > 280) return `<b style='color:#facc15'>0 characters left</b>; ${v.typed - 280} pasted characters were cut (tell the user).`;
      return `<b style='color:${left <= 20 ? '#facc15' : '#4ade80'}'>${left} characters left</b>.`;
    }
  },
  exercises: [
    [
      "Count it",
      "How many characters will users think '🇬🇧 ok' has, and what does .length say?",
      "Flags are two code points of two code units each.",
      "Users see 4 (flag, space, o, k); .length says 6."
    ],
    [
      "Hard or soft?",
      "Users paste long product descriptions and complain that the end disappears. What do you change?",
      "maxLength cuts silently.",
      "Use a soft limit: keep the text, show how far over it is, mark aria-invalid and disable submit until it is shortened."
    ],
    [
      "Too chatty",
      "A screen reader announces the count after every keystroke. How do you fix it?",
      "When does the user need to know?",
      "Link the counter with aria-describedby (read on focus) and use a polite live region that only updates at thresholds."
    ]
  ],
  myths: [
    ["text.length counts characters.", "It counts UTF-16 code units; emoji can be 2 or more."],
    ["maxLength is always the best limit.", "It silently truncates pasted text and counts code units."],
    ["Live regions should update on every change.", "That overwhelms screen reader users; announce at thresholds."],
    ["Colour is enough to warn.", "Add text such as 'over the limit'."],
    ["Client limits are enough.", "Validate on the server too."]
  ],
  mistakes: [
    "Counting with .length.",
    "Silent truncation of pasted text.",
    "Unlinked counter text.",
    "Announcing every keystroke.",
    "No server-side check."
  ],
  say: "I keep the textarea controlled and compute the count from state, but I count graphemes with Intl.Segmenter, because .length counts UTF-16 code units, so a thumbs-up is 2 and a skin-toned one is 4 while users see one character; maxLength has the same problem. I show '42 characters left', with a warning style near the limit and an error past it, using text as well as colour. I usually prefer a soft limit, letting users go over so pasted text isn't silently cut, showing how far over they are, setting aria-invalid and disabling submit. For accessibility the counter is linked with aria-describedby so it's read on focus, and a polite live region only announces at thresholds like 20 left, zero left and over the limit. The server validates with the same counting rule.",
  follow: [
    "Close with: count what users see, warn early, and speak only at thresholds.",
    ["What does field-sizing: content do?", "Lets a textarea grow with its content in supporting browsers, without JavaScript."],
    ["How do you truncate by graphemes for a hard limit?", "Segment the text and join the first max segments."],
    ["How would you translate the counter?", "Use Intl.PluralRules or an i18n library for correct singular and plural forms."],
    ["Why a separate live region instead of making the counter live?", "So you control when announcements happen; the visible counter can update constantly."]
  ],
  check: [
    ["Why can .length be wrong for emoji?", "It counts UTF-16 code units, and many emoji use two or more."],
    ["How do you link the counter to the textarea?", "aria-describedby on the textarea pointing at the counter's id."]
  ],
  quiz: [
    ["Which API counts what users see as characters?", "Intl.Segmenter with granularity 'grapheme'."],
    ["What is a soft limit?", "Allowing input over the limit while showing an error and blocking submit."],
    ["Which aria-live value avoids interrupting users?", "polite."],
    ["Which attribute marks the field as invalid?", "aria-invalid."]
  ],
  keys: [
    "Controlled textarea; count graphemes, not .length.",
    "Warn near the limit with text and colour.",
    "Prefer soft limits for pasted text.",
    "aria-describedby plus polite threshold announcements; validate on the server."
  ],
  moreKeys: [
    "maxLength counts code units.",
    "Plural-aware, translatable counter text."
  ],
  rule: "Count what users see, warn early, announce rarely.",
  portal: {
    good: [
      "Controlled textarea; count graphemes with Intl.Segmenter ('👍'.length is 2); warn near limit; soft limit with aria-invalid and disabled submit.",
      "aria-describedby to the counter; polite live region only at thresholds; same counting on the server."
    ],
    code: {
      lang: "js",
      tags: ["react", "forms", "unicode"],
      src: "const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });\nconst count = [...seg.segment(text)].length;"
    }
  }
});
