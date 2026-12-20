registerGuide("html-css-browser-rapid-fire", {
  id: "html-css-browser-rapid-fire",
  track: "rapid",
  order: 2,
  level: "Easy",
  title: "HTML, CSS and browser rapid-fire: 15 quick questions",
  concepts: ["html", "css", "browser", "revision"],
  goal: "You will be able to answer fifteen common HTML, CSS and browser questions in two or three sentences each, and know which small detail interviewers like to ask about next.",
  expects: "Short and correct answers. Say the main point first, add one reason or example, then stop. If you don't know something, say so and explain how you would find out.",
  ask: [
    "What does the doctype do?",
    "What is the difference between `display: none` and `visibility: hidden`?",
    "What do `defer` and `async` do?",
    "Cookies, localStorage or sessionStorage?"
  ],
  words: [
    ["Semantic HTML", "Elements that say what the content is, such as `nav`, `button` and `article`."],
    ["Doctype", "The first line, `<!doctype html>`. It tells the browser to use modern rules."],
    ["Box model", "Every element is a box: content, padding, border and margin."],
    ["Specificity", "The score that decides which CSS rule wins."],
    ["Containing block", "The box that a positioned element measures from."],
    ["Stacking context", "A group of layers. `z-index` only compares elements inside the same group."],
    ["DOM", "The browser's live tree of the page."],
    ["Render-blocking", "Something the browser must finish before it can show the page, such as a normal stylesheet."],
    ["Layout", "Calculating sizes and positions."],
    ["Paint", "Drawing the pixels."],
    ["Origin", "Scheme, host and port together, such as `https://shop.com`."],
    ["Viewport", "The visible area of the page in the browser."]
  ],
  like: [
    "A vocabulary test before a conversation",
    "A language teacher first asks a few quick words. They want to know whether you can move on to a real conversation. Nobody expects a speech for each word, but a clear meaning and a small example show that you really use it.",
    [
      ["The quick words", "These fifteen questions."],
      ["A clear meaning", "Your first sentence."],
      ["A small example", "Your second sentence."],
      ["The real conversation", "The deeper questions that follow."]
    ]
  ],
  flow: [
    "Say the main point in one sentence",
    "Add a reason or an example",
    "Mention one common trap, if you know one",
    "Stop and let them choose what to ask next"
  ],
  who: ["point", "reason", "trap", "stop"],
  read: "Use the same small shape for all fifteen answers. It keeps you calm, and it keeps you short.",
  explain: [
    "Rapid-fire rounds check whether you know the basics without searching. You get many small questions, so a long answer to one costs you time for the others. Aim for about twenty seconds each.",
    "The questions fall into three groups. HTML questions are about meaning: which element, and why it helps people and browsers. CSS questions are about who decides: which rule wins, what an element measures from, and what is on top. Browser questions are about order: what must be loaded first, what is stored where, and what happens between typing an address and seeing a page.",
    "Don't learn the answers word for word. Understand one reason for each, and you can rebuild the answer even when the question is asked differently. All fifteen questions are in the quiz at the end of this guide, so cover the answers and try them aloud."
  ],
  steps: [
    ["HTML: meaning (questions 1–4)", "Doctype, semantic elements, `alt` text, and button or link.", "The right element gives you keyboard support and screen reader support for free."],
    ["CSS: size and place (questions 5–7)", "Box model, hiding elements, and `position`.", "Most layout surprises come from not knowing what an element measures from."],
    ["CSS: who wins (questions 8–10)", "Specificity, `z-index`, and units such as `rem`.", "These are behind the question 'why does my style not work?'"],
    ["Browser: loading (questions 11–13)", "Scripts with `defer` and `async`, what blocks rendering, and reflow and repaint.", "They connect the basics with performance."],
    ["Browser: storage and safety (questions 14–15)", "Cookies and web storage, and the same-origin policy.", "Security is the usual follow-up."],
    ["Practise aloud", "Use a timer and answer all fifteen in five minutes.", "Reading feels like knowing. Speaking shows whether you do."]
  ],
  detail: {
    gives: "A fast check of the basics, and a calm way to answer small questions.",
    not: "It does not replace the full guides. When an answer feels shaky, open the guide about that topic."
  },
  tables: [
    {
      at: 2,
      title: "Three ways to hide something",
      head: ["", "Takes up space?", "Can be focused?", "Screen readers"],
      rows: [
        ["`display: none`", "No", "No", "Hidden"],
        ["`visibility: hidden`", "Yes", "No", "Hidden"],
        ["`opacity: 0`", "Yes", "Yes", "Still read"]
      ],
      note: "`opacity: 0` is the trap: an invisible button can still be clicked."
    },
    {
      at: 4,
      title: "Loading a script",
      head: ["", "Blocks HTML parsing?", "Runs when", "Order kept?"],
      rows: [
        ["`<script>`", "Yes", "At once", "Yes"],
        ["`<script async>`", "Only while it runs", "As soon as it is downloaded", "No"],
        ["`<script defer>`", "No", "After the HTML is parsed", "Yes"],
        ["`<script type='module'>`", "No", "After the HTML is parsed", "Yes"]
      ],
      note: "Use `defer` for your own code, and `async` for independent scripts such as analytics."
    },
    {
      at: 5,
      title: "Where should I store it?",
      head: ["", "Sent to the server?", "Lives until", "Size"],
      rows: [
        ["Cookie", "Yes, with matching requests", "Its expiry date", "About 4 KB"],
        ["`localStorage`", "No", "It is deleted", "About 5 MB"],
        ["`sessionStorage`", "No", "The tab is closed", "About 5 MB"]
      ],
      note: "Keep login sessions in an `HttpOnly` cookie, which JavaScript cannot read."
    }
  ],
  more: {
    3: {
      how: "Specificity is compared from left to right, not added up:",
      lang: "js",
      code: "const wins = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i] ? 'first' : 'second'; return 'the later rule'; };\nconsole.log('#nav vs 11 classes:', wins([1, 0, 0], [0, 11, 0]));\nconsole.log('.a.b vs .a p:', wins([0, 2, 0], [0, 1, 1]));\nconsole.log('.a vs .b:', wins([0, 1, 0], [0, 1, 0]));",
      out: "#nav vs 11 classes: first\n.a.b vs .a p: first\n.a vs .b: the later rule",
      see: "One id beats any number of classes. When the scores are equal, the rule that comes later wins."
    }
  },
  staff: [
    "Once you're comfortable with the short answers, connect each one to a real effect: `alt` text to search and accessibility, `defer` to a faster first view.",
    "When you interview others, use a rapid-fire round only to choose where to go deeper. Remembering facts is a weak sign of skill.",
    "Saying 'I'm not sure, I would check MDN' is better than guessing. A confident wrong answer costs more trust."
  ],
  deeper: {
    titles: ["From fact to effect", "Using rapid-fire as an interviewer", "Not knowing"],
    next: ["specificity", "page-load", "let-var"]
  },
  practice: {
    title: "Five minutes, fifteen answers",
    after: 2,
    points: [
      ["Round 1", "Answer aloud with a timer. Mark the shaky ones."],
      ["Round 2", "Read the full guide for each marked topic."],
      ["Round 3", "Repeat the next day. Forgetting a little and remembering again is how it stays."]
    ]
  },
  senior: {
    layers: {
      title: "Short answers and the usual follow-up",
      head: ["Question", "Core answer", "They may ask next"],
      rows: [
        ["Button or link?", "Button for actions, link for going somewhere", "Why not a clickable div?"],
        ["`rem` or `px`?", "`rem` follows the user's font size", "What is `em`?"],
        ["Why is CSS in the head?", "So that the page is not shown without styles", "What is critical CSS?"],
        ["`z-index: 9999` does not work?", "It is inside another stacking context", "What creates one?"]
      ],
      note: "Prepare the third column too. It is where the conversation goes."
    },
    groups: [["Common slips", [
      ["'async keeps the order'", "Only `defer` does."],
      ["'Margins always add up'", "Vertical margins between normal blocks collapse into the larger one."],
      ["'CORS protects my server'", "It controls what browsers let other sites read."]
    ]]],
    measure: ["How many of the fifteen you can answer aloud in five minutes.", "Which ones needed a second try."],
    code: {
      lang: "js",
      src: "const box = ({ width, padding, border }, sizing) => sizing === 'border-box' ? width : width + 2 * padding + 2 * border;\nconst card = { width: 300, padding: 20, border: 1 };\nconsole.log('content-box:', box(card, 'content-box'), '| border-box:', box(card, 'border-box'));",
      see: "`content-box: 342 | border-box: 300`. With `border-box`, the width you write is the width you get."
    },
    add: "A strong candidate answers in two sentences, gives the reason, and offers one practical detail without being asked."
  },
  sources: [
    ["MDN: HTML elements reference", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements"],
    ["MDN: The box model", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model"],
    ["MDN: The script element", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script"]
  ],
  code: `<!doctype html>                                   <!-- 1. modern rules -->
<html lang="en">                                  <!-- helps screen readers and translation -->
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Shop</title>
    <link rel="stylesheet" href="/styles.css" />  <!-- 12. blocks rendering -->
    <script src="/app.js" defer></script>         <!-- 11. runs after parsing, in order -->
    <script src="https://stats.example/s.js" async></script>
  </head>
  <body>
    <header><nav><a href="/sale">Sale</a></nav></header>   <!-- 4. a link goes somewhere -->
    <main>                                                 <!-- 2. meaning, not just divs -->
      <article class="card">
        <img src="/boots.jpg" alt="Brown leather boots" width="300" height="200" />
        <button type="button" class="buy">Add to cart</button>  <!-- 4. a button does something -->
      </article>
    </main>
  </body>
</html>

<style>
  *, *::before, *::after { box-sizing: border-box; }  /* 5. width includes padding and border */
  .card { position: relative; padding: 1.25rem; }     /* 7. the parent to measure from */
  .buy  { position: absolute; right: 1rem; bottom: 1rem; font-size: 1rem; } /* 10. rem */
</style>`,
  walk: [
    "The doctype turns on modern rules. `lang` tells screen readers which pronunciation to use.",
    "The stylesheet blocks rendering on purpose, so people never see an unstyled page.",
    "Your own script uses `defer`. The independent analytics script uses `async`.",
    "A link goes somewhere and a button does something. The image has a description and a size, so the page does not jump.",
    "`.buy` measures from `.card`, because the card is the nearest positioned parent."
  ],
  blocks: {
    main: ["html", "One small page that answers nine of the questions"],
    intro: "Two CSS questions that people often get wrong:",
    blocks: [
      "main",
      {
        lang: "css",
        title: "Why z-index does not work",
        src: ".header { position: relative; z-index: 1; }   /* creates a group at level 1 */\n.header .menu { position: absolute; z-index: 9999; }\n\n.banner { position: relative; z-index: 2; }   /* level 2 is above the whole header group */\n\n/* Fix: raise the group, not the menu */\n.header { z-index: 3; }",
        notes: ["The menu's 9999 only counts inside the header's group.", "`opacity` below 1 and `transform` also create such a group."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "width", label: "CSS width (px)", min: 100, max: 500, value: 300 },
      { id: "padding", label: "Padding on each side (px)", min: 0, max: 60, value: 20 },
      { id: "bb", label: "box-sizing (0 = content-box, 1 = border-box)", min: 0, max: 1, value: 0 }
    ],
    run: v => v.bb
      ? `The box is <b style='color:#4ade80'>${Math.max(v.width, 2 * v.padding)} px</b> wide. The content gets ${Math.max(0, v.width - 2 * v.padding)} px.`
      : `The box is <b style='color:${v.padding ? "#facc15" : "#4ade80"}'>${v.width + 2 * v.padding} px</b> wide: ${v.width} for the content and ${2 * v.padding} for the padding.`
  },
  exercises: [
    ["Shorten it", "Someone answers 'What is semantic HTML?' with a three-minute speech. Write a two-sentence version.", "Point first, then a reason.", "Semantic HTML means choosing elements that describe the content, such as `nav` or `button`. Browsers, screen readers and search engines can then understand the page, and you get keyboard support for free."],
    ["Find the mistake", "`<div class='btn' onclick='save()'>Save</div>`. What is wrong?", "Try it with the keyboard.", "It cannot be focused, Enter and Space do nothing, and screen readers do not announce a button. Use `<button type='button'>`."],
    ["Choose the storage", "Where do you keep a login session, a colour theme, and a half-finished form in one tab?", "Who needs to read each one?", "The session in an `HttpOnly` cookie, the theme in `localStorage`, and the form in `sessionStorage`."]
  ],
  myths: [
    ["async and defer are the same.", "`defer` waits for the HTML and keeps the order. `async` runs as soon as it is downloaded."],
    ["A high z-index always wins.", "It is compared only inside its own stacking context."],
    ["Every image needs a descriptive alt text.", "Decorative images should have an empty one: `alt=''`."],
    ["localStorage is a safe place for tokens.", "Any script on the page can read it, including an injected one."],
    ["`opacity: 0` removes an element.", "It is still there. It can be clicked, focused and read aloud."]
  ],
  mistakes: [
    "Talking for two minutes about one quick question.",
    "Guessing with confidence.",
    "Giving a definition without a reason.",
    "Using a div where a button or link belongs."
  ],
  say: "For quick questions I give the point first and then one reason. For example: the doctype tells the browser to use modern rules, and without it old layout behaviour can appear. Display none removes an element from the layout, visibility hidden keeps its space, and opacity zero only makes it invisible, so it can still be clicked. Defer downloads a script in the background and runs it after the HTML, in order, while async runs it as soon as it arrives. A cookie is sent to the server with requests, local storage stays in the browser until it's deleted, and session storage ends with the tab. I'd keep a session in an HttpOnly cookie, because scripts can't read it. If I don't know an answer, I say so and tell you where I'd check.",
  follow: [
    "Stop after two or three sentences. Silence is fine: the interviewer is choosing the next question.",
    ["Why is a clickable div a problem?", "No keyboard support, no focus and no role. You would have to rebuild what `button` already does."],
    ["What creates a stacking context?", "For example a positioned element with a `z-index`, `opacity` below 1, `transform`, or `isolation: isolate`."],
    ["What is the difference between reflow and repaint?", "Reflow calculates sizes and positions again. Repaint only draws again. Reflow usually costs more."],
    ["What should you say when you don't know?", "'I'm not sure. My guess is X, and I'd check it on MDN.'"]
  ],
  check: [
    ["What is a good shape for a rapid-fire answer?", "The point, one reason or example, then stop."],
    ["Which three groups do these questions fall into?", "HTML (meaning), CSS (who decides) and browser (loading and storage)."]
  ],
  quiz: [
    ["1. What does `<!doctype html>` do?", "It tells the browser to use modern standards mode. Without it, pages can fall back to old layout rules."],
    ["2. What is semantic HTML, and why use it?", "Elements that describe their content, such as `nav` and `main`. They help screen readers, search engines and other developers."],
    ["3. What is `alt` text for?", "It describes an image for people who cannot see it, and appears if the image fails to load. Decorative images use `alt=''`."],
    ["4. Button or link?", "A link goes to another place. A button does something on this page."],
    ["5. What is the box model?", "Content, padding, border and margin. With `box-sizing: border-box`, the width includes padding and border."],
    ["6. How are `display: none`, `visibility: hidden` and `opacity: 0` different?", "The first removes the element from the layout, the second keeps its space, and the third only makes it see-through, so it can still be clicked."],
    ["7. What do the `position` values do?", "`static` is normal. `relative` moves from its own place. `absolute` measures from the nearest positioned parent. `fixed` stays in the viewport. `sticky` scrolls, then sticks."],
    ["8. How does specificity work?", "Ids beat classes, and classes beat elements. With the same score, the later rule wins. Inline styles and `!important` come above that."],
    ["9. Why might `z-index: 9999` not work?", "The element is inside a stacking context that is itself below something else. Raise that parent instead."],
    ["10. `px`, `em` or `rem`?", "`px` is fixed, `em` depends on the element's own font size, and `rem` depends on the root font size. `rem` respects the user's setting."],
    ["11. What do `defer` and `async` do?", "Both download without stopping the HTML. `defer` runs after parsing and in order. `async` runs as soon as it is ready."],
    ["12. Why is CSS in the head and render-blocking?", "The browser waits for it, so people never see an unstyled page. Keep it small so the wait is short."],
    ["13. What are reflow and repaint?", "Reflow recalculates sizes and positions, and repaint draws pixels. Animating `transform` and `opacity` can usually avoid both."],
    ["14. Cookies, `localStorage` or `sessionStorage`?", "Cookies are sent to the server and are small. `localStorage` stays until it is deleted. `sessionStorage` ends with the tab."],
    ["15. What is the same-origin policy?", "A page cannot freely read data from another origin (scheme, host and port). CORS lets a server allow it."]
  ],
  runner: [
    {
      q: "What does `<!doctype html>` do?",
      options: ["Turns on the browser's modern rules", "Loads HTML version 5", "Nothing, it is a comment"],
      why: "Without it, pages can fall back to old layout behaviour."
    },
    {
      q: "What do you lose with `<div onclick>` instead of `<button>`?",
      options: ["Keyboard use, focus and the right name for screen readers", "Only the default style", "Nothing"],
      why: "You would have to rebuild all of it by hand."
    },
    {
      q: "What is the right `alt` for a purely decorative image?",
      options: ["`alt=\"\"`", "No `alt` at all", "`alt=\"image\"`"],
      why: "An empty `alt` tells screen readers to skip it. Without `alt`, they may read the file name."
    },
    {
      q: "A link or a button?",
      options: ["A link goes somewhere, a button does something", "They are the same", "A link is for text, a button for forms"],
      why: "People also expect it: links open in new tabs, and buttons react to Space."
    },
    {
      q: "`width: 300px; padding: 20px; box-sizing: border-box`. How wide is the box?",
      options: ["300 px", "340 px", "260 px"],
      why: "With `border-box` the width includes padding and border. With `content-box` it would be 340."
    },
    {
      q: "Which one can still be clicked?",
      options: ["`opacity: 0`", "`visibility: hidden`", "`display: none`"],
      why: "It is only see-through. The other two cannot be clicked or focused."
    },
    {
      q: "What does `position: absolute` measure from?",
      options: ["The nearest positioned ancestor", "The browser window", "Its normal place"],
      why: "That is why the parent often gets `position: relative`."
    },
    {
      q: "Which rule wins?",
      options: ["`#nav`", "`.a.b.c.d`", "`nav ul li a`"],
      why: "One id beats any number of classes, and one class beats any number of elements."
    },
    {
      q: "Why can `z-index: 9999` stay behind something?",
      options: ["Its stacking context is below the other one", "9999 is above the limit", "It needs `!important`"],
      why: "`z-index` only compares elements in the same group. Raise the parent."
    },
    {
      q: "Which unit follows the reader's font size setting?",
      options: ["`rem`", "`px`", "`vh`"],
      why: "`rem` is based on the root font size, which people can change in their browser."
    },
    {
      q: "Your own script needs the page and must run in order. What do you use?",
      options: ["`defer`", "`async`", "Neither, put it in the head"],
      why: "`defer` runs after the HTML is read, in order. `async` runs whenever it is ready."
    },
    {
      q: "Why does CSS block the first paint?",
      options: ["So that nobody sees an unstyled page", "Because CSS is slow to run", "It does not"],
      why: "Keep it small, because everything waits for it."
    },
    {
      q: "Which change is cheapest to animate?",
      options: ["`transform`", "`top`", "`width`"],
      why: "It usually needs no new layout and no new paint."
    },
    {
      q: "Where should a login session be kept?",
      options: ["In an `HttpOnly` cookie", "In `localStorage`", "In the URL"],
      why: "Scripts cannot read an `HttpOnly` cookie, so injected code cannot steal it."
    },
    {
      q: "Is `https://shop.com` the same origin as `https://api.shop.com`?",
      options: ["No, the host is different", "Yes, the domain is the same", "Only with HTTPS"],
      why: "An origin is scheme, host and port together. CORS lets a server allow others."
    }
  ],
  keys: [
    "Point, reason, stop.",
    "The right HTML element gives you accessibility for free.",
    "Ask what an element measures from and which group it is in.",
    "`defer` for your code, `async` for independent scripts."
  ],
  moreKeys: ["Say 'I'm not sure' when you aren't.", "Practise aloud, not only by reading."],
  rule: "Two clear sentences beat two minutes.",
  portal: {
    good: [
      "Answer with the point, one reason, then stop.",
      "Know these pairs: none/hidden/opacity, defer/async, cookie/localStorage/sessionStorage, rem/em/px, button/link.",
      "`z-index` works inside a stacking context, and an id beats any number of classes."
    ],
    code: { lang: "html", tags: ["html", "css", "browser"], src: "<script src=\"/app.js\" defer></script>      <!-- after the HTML, in order -->\n<script src=\"/stats.js\" async></script>    <!-- as soon as it is ready -->" }
  }
});
