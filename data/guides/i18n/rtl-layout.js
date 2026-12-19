registerGuide("rtl-layout", {
  id: "rtl-layout",
  track: "i18n",
  order: 6,
  level: "Hard",
  title: "Layout for any language: RTL, bidirectional text, logical CSS properties and text expansion",
  concepts: ["internationalisation", "css", "rtl", "layout"],
  goal: "You will be able to build one layout that works for English, German, Arabic and Japanese: with start and end instead of left and right, correct mixed-direction text, icons that flip only when they should, and boxes that can grow.",
  expects: "They want `dir='rtl'` with logical properties rather than a second stylesheet. The difficult part is mixed text, such as an English name inside an Arabic sentence. Naming `<bdi>` and `dir='auto'` shows experience.",
  ask: [
    "How do you support right-to-left languages?",
    "What are logical CSS properties?",
    "Why does punctuation jump to the wrong side in mixed text?",
    "Which icons should be mirrored?"
  ],
  words: [
    ["RTL", "Right to left. Used for Arabic, Hebrew, Persian and Urdu."],
    ["LTR", "Left to right, as in English."],
    ["dir", "The HTML attribute that sets the direction: `ltr`, `rtl` or `auto`."],
    ["Logical property", "A CSS property that depends on the reading direction, such as `margin-inline-start`."],
    ["Physical property", "A CSS property with a fixed side, such as `margin-left`."],
    ["Inline direction", "The direction in which words follow each other in a line."],
    ["Block direction", "The direction in which paragraphs follow each other, usually downwards."],
    ["Bidirectional text (bidi)", "Text that mixes both directions, such as an English brand in Arabic."],
    ["Bidi algorithm", "The Unicode rules the browser uses to arrange mixed text."],
    ["<bdi>", "An HTML element that isolates a piece of text, so that it does not disturb its neighbours."],
    ["Mirroring", "Flipping layout or icons horizontally."],
    ["Text expansion", "A translation that is longer than the original."]
  ],
  like: [
    "A theatre with mirrored seating plans",
    "If the plan says 'the entrance is at the start of the row', it works in every theatre. If it says 'on the left', it is wrong in half of them. And when a guest sings in another language, you give them their own microphone, so that they don't confuse the choir.",
    [
      ["'At the start of the row'", "Logical properties."],
      ["'On the left'", "Physical properties."],
      ["The mirrored theatre", "`dir='rtl'`."],
      ["The guest's own microphone", "`<bdi>` isolates mixed text."]
    ]
  ],
  flow: [
    "1. Set `lang` and `dir` on the html element",
    "2. Replace left and right with start and end",
    "3. Isolate names and other text from users",
    "4. Flip only icons that show direction",
    "5. Let boxes grow, and test with long texts"
  ],
  who: ["dir", "start and end", "isolate", "icons", "room to grow"],
  read: "Steps 1 and 2 solve most of it. Steps 3 to 5 are the details that users of these languages notice at once.",
  explain: [
    "In Arabic and Hebrew people read from right to left, and they expect the whole page to follow: the menu on the right, the 'next' button on the left. You do not need a second design. Set `dir='rtl'` on the `html` element, and the browser changes text direction, Flexbox, Grid and tables by itself. What does not change is every place where you wrote `left` or `right`.",
    "That is why logical properties exist. `margin-inline-start` means 'the side where reading begins'. In English this is the left, and in Arabic the right. Write `padding-inline`, `inset-inline-end`, `border-start-start-radius` and `text-align: start`, and one stylesheet is enough for both.",
    "Mixed text is the surprising part. Numbers and Latin words run from left to right, even inside an Arabic sentence. The browser arranges this with a fixed algorithm, but it has to guess where neutral characters such as brackets or a full stop belong. If a username in another direction appears in your sentence, the punctuation may jump. Put such text into `<bdi>`, or use `dir='auto'` for content written by users. Finally, length: a German or Finnish button can be much longer, so avoid fixed widths, allow line breaks, and use `min-width` rather than `width`. Scripts such as Thai or Arabic also need more height, so do not fix the height of lines."
  ],
  steps: [
    ["Set the direction once", "`<html lang='ar' dir='rtl'>`, on the server if possible.", "Direction belongs to the content. Setting it in CSS alone is not enough for the browser and screen readers."],
    ["Write start and end", "Change `left/right` to `inline-start/inline-end`, and `text-align: left` to `start`.", "One stylesheet works in both directions."],
    ["Isolate mixed text", "`<bdi>{username}</bdi>`, `dir='auto'` for comments and inputs, `dir='ltr'` for phone numbers and code.", "Neighbouring punctuation stays in its place."],
    ["Decide about icons", "Mirror arrows, 'back', and progress. Do not mirror logos, clocks, play buttons or check marks.", "Only things that show reading direction should turn around."],
    ["Leave room for text", "No fixed widths or heights, `flex-wrap`, and `overflow-wrap: anywhere` for long words.", "Short English words can become three times as long."],
    ["Test without speaking the language", "A pseudo-locale with longer text, and an RTL switch in Storybook or visual tests.", "Developers find nearly all layout problems without a translator."]
  ],
  detail: {
    gives: "One layout for all languages, instead of a separate stylesheet that is always out of date.",
    not: "Mirroring is not the whole job. Ask native readers to check fonts, line breaks and tone."
  },
  tables: [
    {
      at: 2,
      title: "Physical and logical CSS",
      head: ["Instead of", "Write"],
      rows: [
        ["`margin-left`, `padding-right`", "`margin-inline-start`, `padding-inline-end`"],
        ["`left: 0`", "`inset-inline-start: 0`"],
        ["`text-align: left`", "`text-align: start`"],
        ["`border-top-left-radius`", "`border-start-start-radius`"],
        ["`width`, `height`", "`inline-size`, `block-size` (only needed for vertical writing)"],
        ["`translateX(100%)`", "No logical version: multiply by a variable that is 1 or -1"]
      ],
      note: "`transform`, shadows and gradients are always physical. These are the typical leftovers."
    },
    {
      at: 4,
      title: "Mirror or not?",
      head: ["Mirror", "Do not mirror"],
      rows: [
        ["Arrows for back, next and send", "Logos and photos"],
        ["Progress bars and sliders", "Clocks (they turn the same way everywhere)"],
        ["Lists with indentation", "Play and fast forward in media players"],
        ["A question mark in Arabic (؟)", "Phone numbers, code, check marks"]
      ],
      note: "Ask: does this picture show the direction of reading? If not, leave it."
    }
  ],
  more: {
    5: {
      how: "How a pseudo-locale shows layout problems before any translation exists:",
      lang: "js",
      code: "const accents = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', S: 'Š', c: 'ç', n: 'ñ' };\nconst pseudo = (text) => {\n  const changed = text.replace(/\\{\\w+\\}|./g, (m) => (m.length > 1 ? m : accents[m] ?? m));\n  const extra = '~'.repeat(Math.ceil(text.length * (text.length < 12 ? 1 : 0.4)));\n  return '[' + changed + extra + ']';\n};\nconsole.log(pseudo('Save'));\nconsole.log(pseudo('Hello {name}, welcome'));",
      out: "[Šávé~~~~]\n[Hélló {name}, wélçómé~~~~~~~~~]",
      see: "If the brackets are cut off, the box is too small. A text without accents was written directly in the code. The gap `{name}` stays as it is."
    }
  },
  staff: [
    "Once you're comfortable with the CSS, stop new mistakes: a Stylelint rule that forbids physical properties keeps the code clean.",
    "Put the direction into the design system. If every component is tested in both directions, pages are nearly free.",
    "Be careful with code that uses coordinates: drag and drop, carousels, charts and `scrollLeft`, which is zero or negative in RTL.",
    "Let only one thing change the direction at a time. A portal or an iframe outside your root needs its own `dir`."
  ],
  deeper: {
    titles: ["Lint rules for CSS", "Direction in the design system", "Code that uses coordinates", "Portals and iframes"],
    next: ["i18n-basics", "i18n-at-scale", "custom-properties-tokens"]
  },
  practice: {
    title: "Convert a card",
    after: 2,
    points: [
      ["`margin-left: 1rem`", "`margin-inline-start: 1rem`"],
      ["`position: absolute; right: 0`", "`inset-inline-end: 0`"],
      ["`transform: translateX(8px)`", "`translate: calc(8px * var(--dir))`"]
    ]
  },
  senior: {
    layers: {
      title: "Problems in RTL and long languages",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["An icon overlaps the text", "`padding-left` for the icon", "`padding-inline-start`"],
        ["'(Ana)' appears as ')Ana('", "Mixed text without isolation", "`<bdi>`"],
        ["A drawer slides in from the wrong side", "`translateX` is physical", "A direction variable"],
        ["The carousel jumps", "`scrollLeft` is negative in RTL", "`scrollIntoView`, or `scrollBy` with the direction"],
        ["A button shows 'Einstellun…'", "Fixed width", "`min-width`, and let the text wrap"],
        ["Dots under letters are cut off", "Fixed line height with `overflow: hidden`", "A larger `line-height` and no fixed height"]
      ],
      note: "Avoid `letter-spacing` in Arabic. It breaks the connections between letters."
    },
    groups: [["How much longer does text get?", [
      ["Very short English texts", "Up to two or three times as long."],
      ["Whole sentences", "About 30–40% longer in German or Finnish."],
      ["Chinese and Japanese", "Often shorter, but with larger, wider characters, and line breaks without spaces."]
    ]]],
    measure: ["Number of physical properties left in the CSS.", "Visual tests in LTR, RTL and the pseudo-locale."],
    code: {
      lang: "js",
      src: "const css = 'a{margin-left:4px}b{padding-inline:8px}c{left:0;text-align:right}';\nconst physical = css.match(/(margin|padding|border)-(left|right)|(^|[{;])(left|right):|text-align:(left|right)/g);\nconsole.log(physical.length, 'physical rules to change');",
      see: "`3 physical rules to change`. A count like this, or a lint rule, shows how much work is left."
    },
    add: "A strong answer sets `dir` in HTML, uses logical properties everywhere, isolates user text, knows which icons flip, handles `transform` and scrolling, and tests with a pseudo-locale."
  },
  sources: [
    ["MDN: CSS logical properties and values", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values"],
    ["W3C: Structural markup and right-to-left text in HTML", "https://www.w3.org/International/questions/qa-html-dir"],
    ["MDN: The bdi element", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/bdi"]
  ],
  code: `<html lang="ar" dir="rtl">

<article class="comment">
  <img class="avatar" src="/ana.jpg" alt="" />
  <div>
    <!-- The name may be in any direction: isolate it -->
    <h3><bdi>Ana (Admin)</bdi></h3>
    <!-- Written by a user: the browser decides from the first letter -->
    <p dir="auto">مرحبا بكم في React</p>
    <a href="tel:+4930123456" dir="ltr">+49 30 123456</a>
  </div>
  <button class="reply">رد <svg class="icon-arrow" aria-hidden="true">…</svg></button>
</article>

<style>
  :root { --dir: 1; }
  :root[dir="rtl"] { --dir: -1; }                 /* for things without a logical version */

  .comment {
    display: flex;                                /* turns around by itself */
    flex-wrap: wrap;                              /* long texts may use a second line */
    gap: 1rem;
    padding-inline: 1rem;
    border-inline-start: 4px solid var(--action); /* at the side where reading begins */
    text-align: start;
  }
  .comment > div { flex: 1 1 12rem; min-inline-size: 0; overflow-wrap: anywhere; }

  .reply {
    margin-inline-start: auto;                    /* moves to the end of the row */
    min-inline-size: 6rem;                        /* a minimum, not a fixed width */
    padding: 0.5em 1em;                           /* no fixed height */
  }

  .icon-arrow { scale: var(--dir) 1; }            /* shows direction: mirror it */
  .drawer { position: fixed; inset-block: 0; inset-inline-end: 0;
            translate: calc(100% * var(--dir)); }
  .drawer[data-open] { translate: 0; }
</style>`,
  walk: [
    "`dir='rtl'` on `html` turns Flexbox, text and tables around.",
    "`<bdi>` keeps the brackets of the name in place, whatever the direction of the sentence is.",
    "`dir='auto'` looks at the first strong letter of a user's text. The phone number is always left to right.",
    "All spacing uses start and end. The button has a minimum width, so longer texts fit.",
    "`--dir` is 1 or -1 and helps with `translate` and `scale`, which have no logical version."
  ],
  blocks: {
    main: ["html", "One comment component for both directions"],
    intro: "Keyboard and scrolling also depend on the direction:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Arrow keys follow the reading direction",
        src: "// 'Next' is the left arrow in RTL\nconst step = (key, dir) => {\n  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return 0;\n  const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';\n  return key === forward ? 1 : -1;\n};\nconsole.log('ltr, right:', step('ArrowRight', 'ltr'), '| rtl, right:', step('ArrowRight', 'rtl'));\nconsole.log('rtl, left:', step('ArrowLeft', 'rtl'));",
        out: "ltr, right: 1 | rtl, right: -1\nrtl, left: 1",
        notes: ["Read the direction with `getComputedStyle(element).direction`, so that it also works inside a part with another `dir`."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "rtl", label: "Direction (0 = LTR, 1 = RTL)", min: 0, max: 1, value: 1 },
      { id: "logical", label: "CSS (0 = padding-left, 1 = padding-inline-start)", min: 0, max: 1, value: 0 }
    ],
    run: v => `<div dir="${v.rtl ? "rtl" : "ltr"}" style="border:1px dashed #8ea2ff;padding-block:12px;${v.logical ? "padding-inline-start" : "padding-left"}:48px;${v.logical ? "border-inline-start" : "border-left"}:6px solid #8ea2ff">${v.rtl ? "مرحبا" : "Hello"}</div>${v.rtl && !v.logical ? "<b style='color:#f87171'>The space and the line are on the wrong side.</b>" : "<b style='color:#4ade80'>The space and the line are where reading begins.</b>"}`
  },
  exercises: [
    ["Convert it", "`.badge { position: absolute; top: 8px; right: 8px; }` How do you write it for both directions?", "Which side changes?", "`.badge { position: absolute; inset-block-start: 8px; inset-inline-end: 8px; }`"],
    ["Explain the brackets", "In an Arabic sentence, 'Ana (Admin)' shows the last bracket on the wrong side. Why, and what do you do?", "What direction do brackets have?", "Brackets are neutral, so the browser uses the direction of the sentence. Put the name in `<bdi>`."],
    ["Flip or not?", "Which ones do you mirror: a back arrow, a play button, a clock, a progress bar?", "Does it show the reading direction?", "Mirror the back arrow and the progress bar. Leave the play button and the clock."]
  ],
  myths: [
    ["You need a second stylesheet for RTL.", "With logical properties, one is enough."],
    ["`direction: rtl` in CSS is the same as `dir='rtl'`.", "The attribute belongs to the content and works without CSS. Use it in HTML."],
    ["Everything must be mirrored.", "Logos, media controls, clocks and phone numbers stay as they are."],
    ["Numbers are written from right to left in Arabic.", "Numbers run from left to right, also inside RTL text."],
    ["Translations have about the same length.", "Short texts can become two or three times as long."]
  ],
  mistakes: [
    "Using `left` and `right` in new CSS.",
    "Giving buttons a fixed width or height.",
    "Putting usernames into a sentence without `<bdi>`.",
    "Forgetting `translateX` and `scrollLeft`."
  ],
  say: "I set lang and dir on the html element, and then the browser turns text, Flexbox, Grid and tables around. In CSS I write start and end instead of left and right: margin-inline-start, inset-inline-end, text-align start. One stylesheet then works for both directions. Transforms have no logical version, so I use a variable that's 1 or minus 1, and I check code that uses scrollLeft or arrow keys. The hard part is mixed text. Brackets and punctuation have no direction of their own, so an English name in an Arabic sentence can move them. I put such text into bdi, use dir auto for content from users, and dir ltr for phone numbers and code. I mirror only icons that show reading direction, like back arrows, not logos or play buttons. And text gets longer. A short label can double in German, so I avoid fixed widths and heights and let things wrap. I test all this early with a pseudo-locale and an RTL mode in visual tests, so we find problems before we have any translations.",
  follow: [
    "Mention `<bdi>` with a small example. Most candidates stop at `dir='rtl'`.",
    ["How do you convert an old codebase?", "A tool or script can replace most physical properties. Add a lint rule, then check transforms and absolute positions by hand."],
    ["What about libraries that only know left and right?", "Look for an RTL option, or convert their CSS in the build with a tool such as RTLCSS."],
    ["How do you handle vertical Japanese text?", "Logical properties also work with `writing-mode: vertical-rl`. Then use `inline-size` and `block-size`, too."],
    ["How do you choose fonts?", "One font rarely has all scripts. Define a list, load parts with `unicode-range`, and check the height of lines."]
  ],
  check: [
    ["What does `margin-inline-start` mean in Arabic?", "The margin on the right, where reading begins."],
    ["What is `<bdi>` for?", "It isolates text with an unknown direction, so its neighbours stay in place."]
  ],
  quiz: [
    ["Where do you set the direction of a page?", "With `dir` on the `html` element."],
    ["Which CSS properties have no logical version?", "For example `transform`, shadows and gradients."],
    ["What does `dir='auto'` do?", "The browser chooses the direction from the first strong letter."],
    ["How can you test layout without translations?", "With a pseudo-locale that makes texts longer, and a switch for RTL."]
  ],
  keys: [
    "`dir` in HTML, start and end in CSS.",
    "Isolate names and user text.",
    "Mirror only what shows reading direction.",
    "Let boxes grow."
  ],
  moreKeys: ["Check `translateX`, `scrollLeft` and arrow keys.", "No `letter-spacing` in Arabic."],
  rule: "Describe where reading begins, not where left is.",
  portal: {
    good: [
      "`<html lang='ar' dir='rtl'>` plus logical properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`): one stylesheet.",
      "Mixed text: `<bdi>` for names, `dir='auto'` for user content, `dir='ltr'` for phone numbers.",
      "Mirror arrows, not logos or play buttons. No fixed widths, because text can double."
    ],
    code: { lang: "css", tags: ["rtl", "css"], src: ".card { padding-inline: 1rem; border-inline-start: 4px solid; text-align: start; }\n.badge { position: absolute; inset-inline-end: 8px; }\n:root { --dir: 1; } :root[dir=\"rtl\"] { --dir: -1; }\n.arrow { scale: var(--dir) 1; }" }
  }
});
