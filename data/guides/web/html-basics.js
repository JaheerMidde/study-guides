registerGuide("html-basics", {
  id: "html-basics",
  track: "web",
  order: 2,
  level: "Easy",
  title: "HTML basics: structure, text, links, images, lists and tables",
  concepts: ["html", "semantics", "accessibility"],
  goal: "You will be able to structure any web page with the right HTML elements, explain why meaning beats appearance, and choose between links, buttons, lists, images and tables with confidence. The running example is a trail-guide website at `trails.example`.",
  expects: "Hiring teams treat clean HTML as a baseline signal. They want to hear that you pick elements for what content *is* (not how it looks), know the difference between a link and a button, write useful `alt` text, and understand how headings, landmarks and tables help both screen readers and search engines.",
  ask: [
    "What does semantic HTML mean, and why does it matter?",
    "When do you use an `<a>` link and when a `<button>`?",
    "What should `alt` text say for informative vs decorative images?",
    "When is a `<table>` the right choice, and what makes it accessible?"
  ],
  words: [
    ["HTML", "HyperText Markup Language: the plain text format that tells the browser what each piece of a page is."],
    ["Element", "One piece of HTML, usually a start tag, content and an end tag, like `<p>Hello</p>`."],
    ["Tag", "The label inside angle brackets, such as `<h1>` to open a heading or `</h1>` to close it."],
    ["Void element", "An element that holds no content and has no closing tag, such as `<img>` or `<meta>`."],
    ["Attribute", "A `name=\"value\"` setting on an opening tag, like `href=\"/trails\"` or `alt=\"Lake path\"`."],
    ["Document", "The whole HTML file representing one web page, starting with `<!doctype html>`."],
    ["Standards mode", "The browser's modern, predictable layout mode, switched on by `<!doctype html>`."],
    ["Head and body", "`<head>` holds facts *about* the page (title, CSS links). `<body>` holds what visitors actually see."],
    ["Semantic HTML", "Using elements that match the meaning of the content (`<nav>`, `<main>`, `<button>`) rather than generic boxes (`<div>`)."],
    ["Landmark", "A major page region such as `<header>`, `<nav>`, `<main>` or `<footer>` that assistive tools can jump straight to."],
    ["Heading outline", "The tree of headings from `<h1>` down to `<h6>` that summarises a page's structure."],
    ["Link", "An `<a>` element with an `href` that takes the visitor somewhere else (another page or section)."],
    ["Button", "A `<button>` element that performs an action right where you are (save, open a menu, submit)."],
    ["Alternative text", "The `alt` attribute on an `<img>`, read aloud when the image cannot be seen or fails to load."],
    ["Screen reader", "Software that reads a page aloud or sends it to a Braille display for people who cannot see the screen."],
    ["Data table", "A grid of related facts arranged in rows and columns, such as walking times or prices."],
    ["Layout shift", "Content jumping unexpectedly while a page loads, often because an image had no reserved size."]
  ],
  like: [
    "Writing a newspaper article for a blindfolded typesetter",
    "Imagine handing raw text to a designer and a voice actor at the same time. If you only say 'make this big and bold', the voice actor has no idea whether it is a headline, a warning or a footnote.",
    [
      ["`<!doctype html>`", "is the note at the top saying 'use today's printing rules, not the 1995 ones'."],
      ["Landmarks (`<nav>`, `<main>`, `<footer>`)", "are the section labels: Contents, Main Story, About the Paper."],
      ["Headings (`<h1>`–`<h6>`)", "are the headline and sub-headlines that let readers scan before reading every word."],
      ["`alt` text", "is the short caption the voice actor reads in place of a photograph."],
      ["`<div>` and `<span>`", "are blank sticky notes with no label — useful for styling, silent about meaning."]
    ]
  ],
  flow: [
    "Declare doctype and language",
    "Add `<head>` metadata",
    "Wrap regions in landmarks",
    "Structure text with headings and lists",
    "Add links, buttons, images and data tables"
  ],
  who: ["browser mode", "tabs & crawlers", "screen readers", "scanners", "interactions & data"],
  read: "Start at the outside of the file and move inward. The first two boxes tell the browser how to interpret the document. The last three give visitors clear regions, a readable outline and working controls before a single line of CSS or JavaScript runs.",
  explain: [
    "HTML is not a programming language; it is a labelling language. Every browser, search crawler and screen reader reads those labels to understand your page even if CSS fails to download or JavaScript crashes.",
    "The core habit is simple: describe **what something is**, never **how it should look**. You pick `<h1>` because it is the main title, not because you want 32 px bold text. CSS handles size, colour and spacing later.",
    "Because native elements already come with keyboard controls, focus styles, right-click menus and spoken roles, choosing the right tag gives you accessibility and resilience for free."
  ],
  steps: [
    [
      "Start the document cleanly",
      "Begin every HTML file with `<!doctype html>`, `<html lang=\"en\">`, `<meta charset=\"utf-8\">` and the viewport meta tag.",
      "Without the doctype, browsers fall back to quirks mode from the 1990s. `lang` tells screen readers which accent and rules to use, `utf-8` prevents garbled characters, and `viewport` stops phones shrinking your page to desktop width.",
      [
        ["<!doctype html>", "Doctype", "switches on standards mode"],
        ["lang=\"en\"", "Language", "guides voice & translation"],
        ["charset=\"utf-8\"", "Encoding", "handles accents & emoji"],
        ["<title>", "Page name", "shown in tab & search"]
      ]
    ],
    [
      "Separate `<head>` from `<body>`",
      "Put page metadata, CSS links, deferred scripts and the `<title>` inside `<head>`. Put all visible content inside `<body>`.",
      "Tools and browsers read `<head>` first to load styles, decide how to index the page and show a name in the browser tab and bookmark list."
    ],
    [
      "Divide the page into landmarks",
      "Wrap major sections in `<header>`, `<nav>`, `<main>`, `<aside>` and `<footer>` instead of nesting anonymous `<div>` boxes.",
      "Keyboard and screen-reader users can pull up a landmarks menu and jump straight to `<main>`, skipping repeated menus on every page. Use one visible `<main>` per page, and label repeated `<nav>` blocks with `aria-label`."
    ],
    [
      "Build a honest heading outline",
      "Use one `<h1>` for the page's main topic, `<h2>` for major sections and `<h3>` for subsections. Do not skip levels just to get smaller text.",
      "Headings are the table of contents for assistive tech and search engines. Jumping from `<h1>` to `<h4>` breaks that outline. Pick the level by structure, then set the font size in CSS."
    ],
    [
      "Pick `<a>` for navigation and `<button>` for actions",
      "If clicking changes the URL or scrolls to an anchor, use `<a href=\"...\">`. If clicking runs an action in place (open a modal, toggle a filter, submit a form), use `<button>`.",
      "Links support middle-click to open in a new tab, bookmarking and URL previews. Buttons fire on both `Enter` and `Space`, can be `disabled` natively and announce as controls. A clickable `<div>` loses all of those unless you rebuild them by hand."
    ],
    [
      "Use images with clear `alt` text and fixed dimensions",
      "Give every informative `<img>` a concise `alt` describing what the picture contributes, and give purely decorative images empty `alt=\"\"`. Always include `width` and `height` attributes.",
      "Empty `alt=\"\"` tells screen readers to skip decoration cleanly (omitting `alt` altogether makes them read the raw filename like `IMG_4821.jpg`). Setting `width` and `height` lets the browser reserve the right aspect ratio before the image arrives, preventing layout shift."
    ],
    [
      "Group items with the right list element",
      "Use `<ul>` when order does not matter (items to bring), `<ol>` when order matters (step-by-step directions) and `<dl>` (`<dt>` + `<dd>`) for name–value pairs (distance: 6 km).",
      "Screen readers announce the list type and total count ('list, 4 items') so listeners know how much is coming. Even navigation bars are commonly a `<ul>` inside `<nav>`."
    ],
    [
      "Use `<table>` only for real tabular data",
      "Wrap headings in `<thead>`, data rows in `<tbody>`, add a `<caption>` for the table title and mark header cells with `<th scope=\"col\">` or `<th scope=\"row\">`.",
      "As a user moves cell by cell, screen readers announce the matching column and row header ('North shore, Minutes: 40'). Using tables for visual page layout confuses that navigation and breaks on small screens."
    ],
    [
      "Check the live tree and heading outline",
      "Open DevTools and inspect the Elements tab alongside the Accessibility tree to verify every landmark, link name and image description.",
      "Seeing what assistive technology actually receives catches invisible bugs like icon-only buttons with no name or a missing `<h1>`."
    ]
  ],
  detail: {
    gives: "Semantic HTML gives you keyboard support, screen-reader navigation, search clarity, copy/paste fidelity and graceful fallback when CSS or JS fails — at zero runtime cost.",
    not: "HTML does not enforce visual design, validate untrusted server submissions by itself, or replace thoughtful testing with real keyboards and screen readers.",
    code: {
      8: {
        lang: "html",
        src: "<table>\n  <caption>Walking times</caption>\n  <thead>\n    <tr><th scope=\"col\">Section</th><th scope=\"col\">Minutes</th></tr>\n  </thead>\n  <tbody>\n    <tr><th scope=\"row\">North shore</th><td>40</td></tr>\n    <tr><th scope=\"row\">Pine ridge</th><td>55</td></tr>\n  </tbody>\n</table>"
      }
    },
    cards: {
      6: {
        rows: [
          ["Informative", "alt=\"Map of the north shore trail\"", "Conveys meaning missing from nearby text."],
          ["Decorative", "alt=\"\"", "Skipped cleanly by screen readers."],
          ["Functional", "alt=\"Download trail map (PDF)\"", "Describes the action when the image is inside a link or button."],
          ["Missing alt", "(no attribute)", "Bad: tools often read out the raw filename."]
        ],
        read: "Ask one question: if the image vanished tomorrow, what information would a reader lose? Write that short answer — or `\"\"` if nothing is lost."
      }
    },
    points: {
      9: [
        "Right-click the page and choose Inspect, then switch to the Elements panel.",
        "Open the Accessibility tab inside the right-hand pane and inspect the computed role and name of each button, link and image.",
        "Hover an `<a>` without text (for example an icon-only link): if Name is empty, screen-reader users hear only 'link'.",
        "Check your heading sequence (`h1` → `h2` → `h3`) from top to bottom."
      ]
    }
  },
  tables: [
    {
      at: 5,
      title: "Link, button or clickable div?",
      head: ["Element", "Use when", "Keyboard keys", "New tab?"],
      rows: [
        ["`<a href=\"...\">`", "Going to another URL or `#section`", "`Enter`", "Yes (middle-click / Cmd+click)"],
        ["`<button type=\"button\">`", "Running a JS action on the page", "`Enter` and `Space`", "No"],
        ["`<button type=\"submit\">`", "Sending a `<form>`", "`Enter` and `Space`", "No"],
        ["`<div onClick=...>`", "Avoid for interactive controls", "None unless manually added", "No"]
      ],
      note: "A `<button>` inside a `<form>` defaults to `type=\"submit\"`. Write `type=\"button\"` whenever you do **not** want it to submit."
    },
    {
      at: 3,
      title: "Common HTML5 landmarks",
      head: ["Element", "Role", "Typical content"],
      rows: [
        ["`<header>`", "Top banner (when a child of `<body>`)", "Logo, site title, search"],
        ["`<nav>`", "Navigation menu", "Primary links, breadcrumbs"],
        ["`<main>`", "Primary unique content (one per page)", "Article, dashboard, product"],
        ["`<aside>`", "Related side content", "Sidebar, related links, callout"],
        ["`<footer>`", "Bottom info", "Copyright, legal links, contact"],
        ["`<section>`", "Named thematic group", "Only a landmark if given `aria-label`/`aria-labelledby`"]
      ],
      note: "Do not wrap everything in `<section>`. Use it when a group has its own heading, and use `<div>` when a wrapper exists purely for CSS layout."
    }
  ],
  more: {
    1: {
      trade: "Putting `lang` and `charset` at the very top costs two dozen bytes and prevents entire classes of invisible accessibility and encoding bugs."
    },
    5: {
      how: "Open the browser Console on any page and check whether there are clickable `<div>` elements or links missing an `href`.",
      lang: "js",
      code: "console.log('Links without href:', document.querySelectorAll('a:not([href])').length);\nconsole.log('Clickable divs:', document.querySelectorAll('div[onclick]').length);",
      see: "Two counts. On a clean semantic page both numbers are `0`."
    },
    6: {
      trade: "Reserving `width` and `height` fixes layout shift before CSS loads, while CSS `height: auto; max-width: 100%` still lets the image shrink smoothly on phones."
    }
  },
  staff: [
    "Good HTML is the highest-return accessibility, SEO and resilience investment a team can make, because the browser executes it before any framework hydrates. When JS fails on a flaky train connection, semantic links and forms still let users finish core journeys.",
    "At scale, teams should never rely on individual developers remembering `scope=\"col\"` or `type=\"button\"` in every PR. Bake semantic defaults into shared design-system components — for example a `<Button>` that renders `<button>` and a `<Link>` that wraps `<a>` — so product squads get correct markup automatically.",
    "Images are frequently the largest file on the page and the Largest Contentful Paint (LCP) element. Provide responsive candidates with `srcset` and `sizes`, use modern formats (AVIF/WebP) with `<picture>` when needed, set `loading=\"lazy\"` on below-the-fold images, and **never** lazy-load the hero image at the top of the screen.",
    "Automate structural checks in CI (HTML validation, heading order, missing `alt`, empty link names via axe-core or Playwright), then verify critical flows manually with keyboard navigation and a real screen reader like VoiceOver or NVDA."
  ],
  deeper: {
    titles: [
      "Resilience before JavaScript",
      "Bake semantics into the design system",
      "Responsive images and LCP",
      "Enforce structure automatically"
    ],
    next: ["html-forms", "css-basics", "page-load"]
  },
  practice: {
    title: "How teams keep markup clean across squads",
    after: 1,
    points: [
      ["Separate style from tag choice", "Allow a visual `Button` look on a link only through an explicit link component (`<LinkButton href=\"...\">`), never by giving a `<button>` a fake click-router."],
      ["Lint during development", "Tools like `eslint-plugin-jsx-a11y` catch missing `alt`, clickable `div`s and broken `label` links in the editor before review."],
      ["Test the real accessible name", "In Testing Library and Playwright, query by role (`getByRole('button', { name: 'Save' })`). If a test cannot find the element, neither can a screen reader."]
    ]
  },
  senior: {
    layers: {
      title: "What can go wrong with HTML",
      head: ["Problem", "What visitors experience", "First check"],
      rows: [
        ["Missing `<!doctype html>`", "Weird spacing and broken box sizes", "View Page Source line 1"],
        ["Div used instead of button", "Cannot Tab to it or press Enter/Space", "Try completing the flow without a mouse"],
        ["Missing `alt` attribute", "Screen reader reads `DSC0192.JPG`", "Run DevTools Lighthouse or axe"],
        ["No `width`/`height` on `<img>`", "Page jumps down right as user clicks", "Reload with Slow 3G in Network tab"],
        ["Skipped heading levels", "Broken outline in assistive tools", "Inspect heading tree in DevTools"],
        ["Lazy-loaded hero image", "Main photo waits for JS/layout, hurting LCP", "Check `loading` attribute on first image"]
      ],
      note: "Structural HTML bugs are cheap to fix early and expensive to patch once dozens of components wrap the wrong element."
    },
    groups: [
      [
        "Responsive images without bloat",
        [
          ["`srcset` and `sizes`", "Give the browser multiple widths and tell it how wide the slot will be, so a 390 px phone does not download a 2400 px desktop banner."],
          ["`fetchpriority=\"high\"`", "Tell the browser to prioritise the single hero image above below-the-fold pictures."],
          ["`decoding=\"async\"`", "Allow non-critical images off screen to decode without blocking the main thread."]
        ]
      ],
      [
        "Document hygiene",
        [
          ["Use `rel=\"noopener\"` awareness", "Modern browsers imply `noopener` on `target=\"_blank\"`, but explicitly review external links opening new tabs and consider warning users."],
          ["Do not disable zoom", "Never put `user-scalable=no` or `maximum-scale=1` in the viewport meta tag; low-vision readers rely on pinch zoom."]
        ]
      ]
    ],
    measure: [
      "**Automated audit:** zero missing `alt`, empty link/button names or broken table headers in axe-core CI runs.",
      "**Keyboard walkthrough:** press `Tab` from the address bar through the main flow; focus must be visible and logical.",
      "**Real-world LCP & CLS:** confirm the hero image is not lazy-loaded and images carry explicit aspect ratios."
    ],
    code: {
      lang: "html",
      src: "<img\n  src=\"/lake-800.jpg\"\n  srcset=\"/lake-400.jpg 400w, /lake-800.jpg 800w, /lake-1600.jpg 1600w\"\n  sizes=\"(max-width: 640px) 100vw, 800px\"\n  alt=\"Wooden path beside a calm lake at sunrise\"\n  width=\"800\" height=\"450\"\n  fetchpriority=\"high\"\n>",
      see: "The browser picks the right file width for the viewport, reserves the 16:9 box before download starts, and prioritises the hero image."
    },
    add: "Senior engineers connect markup directly to business outcomes: faster LCP from non-lazy hero images, fewer layout-shift bugs from explicit dimensions, lower legal/accessibility risk from design-system defaults, and tests that assert semantic roles instead of brittle CSS classes."
  },
  sources: [
    ["MDN: HTML elements reference", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element"],
    ["MDN: Structuring documents", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content"],
    ["web.dev: Semantic HTML and accessibility", "https://web.dev/learn/html/semantic-html"]
  ],
  code: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Trail guide</title>
</head>
<body>
  <nav aria-label="Main"><a href="/trails">All trails</a></nav>
  <main>
    <h1>Lake loop</h1>
    <p>An easy walk around the water.</p>
    <img src="lake.jpg" alt="Wooden path beside a calm lake" width="800" height="450">
    <h2>What to bring</h2>
    <ul><li>Water</li><li>A map</li></ul>
    <table>
      <caption>Walking times</caption>
      <thead><tr><th scope="col">Section</th><th scope="col">Minutes</th></tr></thead>
      <tbody><tr><th scope="row">North shore</th><td>40</td></tr></tbody>
    </table>
  </main>
</body>
</html>`,
  walk: [
    "`<!doctype html>` switches on standards mode and `<html lang=\"en\">` declares the page language for screen readers and translation tools.",
    "`<meta charset=\"utf-8\">` and the `viewport` tag ensure text renders cleanly and mobile browsers do not shrink the layout.",
    "`<nav>` and `<main>` create jumpable landmarks, with one `<h1>` followed by `<h2>`.",
    "The `<img>` includes both meaningful `alt` text and `width`/`height` so the browser reserves space before loading.",
    "The `<ul>` groups unordered items, and the `<table>` pairs `<caption>`, `<thead>`/`<tbody>` and `<th scope>` for accessible data reading."
  ],
  blocks: {
    main: ["html", "a complete semantic page"],
    intro: "First inspect the full trail-guide page, then look at two small patterns candidates often get wrong: choosing controls and responsive images.",
    blocks: [
      "main",
      {
        lang: "html",
        title: "link vs button vs icon-only button",
        src: "<!-- Goes to another page: use <a> -->\n<a href=\"/trails/lake-loop\">View lake loop</a>\n\n<!-- Performs an action here: use <button> -->\n<button type=\"button\">Save trail</button>\n\n<!-- Icon-only button needs an accessible name -->\n<button type=\"button\" aria-label=\"Bookmark lake loop\">\n  <svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"></svg>\n</button>",
        notes: [
          "The icon-only button hides the decorative `<svg>` with `aria-hidden=\"true\"` and provides a human name with `aria-label`.",
          "Both buttons set `type=\"button\"` so they will not accidentally submit if placed inside a form later."
        ]
      },
      {
        lang: "html",
        title: "a definition list for key–value trail facts",
        src: "<dl>\n  <dt>Distance</dt><dd>6.2 km</dd>\n  <dt>Difficulty</dt><dd>Easy</dd>\n  <dt>Surface</dt><dd>Gravel and boardwalk</dd>\n</dl>",
        notes: [
          "`<dl>` is often forgotten, yet it matches fact sheets, FAQs and order summaries far better than two parallel `<div>` columns.",
          "CSS Grid or Flexbox can lay `<dt>` and `<dd>` out side by side while preserving the semantic pairing."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "intent", label: "What does it do?", options: ["Takes the user to another page", "Runs an action on this page", "Submits a form", "Shows a photo that explains data", "Shows a decorative flourish"] }
    ],
    run: v => {
      const map = {
        "Takes the user to another page": "<b>Use <code>&lt;a href=\"/path\"&gt;</code>.</b> Gives you keyboard Enter, URL preview, bookmarking and middle-click to open in a new tab.",
        "Runs an action on this page": "<b>Use <code>&lt;button type=\"button\"&gt;</code>.</b> Gives you focus, Enter + Space activation, disabled state and button role.",
        "Submits a form": "<b>Use <code>&lt;button type=\"submit\"&gt;</code>.</b> Connects automatically to the parent <code>&lt;form&gt;</code> and triggers built-in validation.",
        "Shows a photo that explains data": "<b>Use <code>&lt;img src=\"...\" alt=\"short description\" width=\"...\" height=\"...\"&gt;</code>.</b> Conveys meaning and prevents layout shift.",
        "Shows a decorative flourish": "<b>Use <code>&lt;img src=\"...\" alt=\"\"&gt;</code> (or CSS background).</b> Empty <code>alt</code> tells screen readers to skip it cleanly."
      };
      return map[v.intent];
    }
  },
  demos: [
    {
      title: "Check an image's alt text and loading choice",
      read: "Pick the role and position of an image to see the exact attributes to write.",
      controls: [
        { id: "role", label: "Image role", options: ["Informative", "Decorative", "Inside a link/button"] },
        { id: "pos", label: "Position", options: ["Above the fold (hero)", "Below the fold"] }
      ],
      run: v => {
        const alt = v.role === "Decorative" ? 'alt=""' : v.role === "Inside a link/button" ? 'alt="Open trail map"' : 'alt="Wooden boardwalk over the lake"';
        const load = v.pos === "Above the fold (hero)" ? 'fetchpriority="high"' : 'loading="lazy"';
        return `<pre><code>&lt;img src="lake.jpg" ${esc(alt)} width="800" height="450" ${esc(load)}&gt;</code></pre>
          <p>${v.pos === "Above the fold (hero)" ? "Do <b>not</b> lazy-load the hero image — it delays your LCP." : "Lazy-loading below-the-fold images saves bandwidth on initial load."}</p>`;
      }
    }
  ],
  exercises: [
    [
      "Fix a broken card",
      "Rewrite `<div class=\"btn\" onclick=\"go()\">Read guide</div>` and `<img src=\"map.png\">` so both work cleanly for keyboard and screen-reader users.",
      "Ask whether `Read guide` navigates or acts, and what `map.png` needs so the filename is not read aloud.",
      "`<a href=\"/guide\" class=\"btn\">Read guide</a>` (or `<button type=\"button\">` if it only opens an in-page panel) and `<img src=\"map.png\" alt=\"Map showing the north shore loop\" width=\"600\" height=\"400\">`."
    ],
    [
      "Repair a heading outline",
      "A page uses `<h1>Trail guide</h1>`, then `<h4>Parking</h4>`, then `<h3>Maps</h3>`. How do you fix it without changing font sizes?",
      "Keep CSS classes for size, and choose heading tags strictly by nesting depth.",
      "Change `<h4>` and `<h3>` to `<h2>` (both are top-level sections under `<h1>`), and style them with classes like `.small-heading` so the visual design stays identical."
    ],
    [
      "Make a schedule table accessible",
      "What four additions turn a bare `<table><tr><td>Route</td><td>Time</td></tr><tr><td>Loop</td><td>40 min</td></tr></table>` into an accessible data table?",
      "Think title, header/body grouping, header cell tag and direction.",
      "Add `<caption>Trail schedule</caption>`, wrap the first row in `<thead>` and data in `<tbody>`, change header cells to `<th scope=\"col\">`, and make `Loop` a `<th scope=\"row\">`."
    ]
  ],
  myths: [
    ["HTML is easy, so semantic tags do not matter once CSS makes it look right.", "Visual users see CSS; keyboards, crawlers, reader modes and screen readers rely on the HTML tags underneath."],
    ["You can skip heading levels like `<h1>` → `<h4>` to get a smaller font.", "Pick the heading level by outline depth and control the font size with CSS."],
    ["Omitting `alt` on a decorative image is the same as `alt=\"\"`.", "Omitting `alt` makes screen readers announce the image or read its filename; `alt=\"\"` explicitly silences it."],
    ["`<div onClick>` is fine if you add `cursor: pointer`.", "It lacks keyboard focus, `Enter`/`Space` handling and an interactive role, locking out keyboard and assistive-tech users."],
    ["Tables are bad and should never be used.", "Tables are *ideal* for real tabular data; they are only wrong when used purely to arrange page layout."],
    ["`<img>` `width` and `height` break responsive images.", "They set the initial aspect ratio to stop layout shift; CSS `max-width: 100%; height: auto` keeps the image fluid."]
  ],
  mistakes: [
    "Using `alt=\"image of...\"` or `alt=\"photo\"` — screen readers already announce 'image'; jump straight to what it shows.",
    "Putting block content (like `<p>` or `<div>`) inside phrasing-only tags like `<p>` (which auto-closes the paragraph unexpectedly).",
    "Forgetting `type=\"button\"` on secondary buttons inside a `<form>`, causing unintended submits.",
    "Adding `loading=\"lazy\"` to the main hero image above the fold, slowing LCP."
  ],
  say: "Semantic HTML means choosing elements for what content is, not how it looks. I start with the doctype, language, UTF-8 encoding and viewport tag, then structure regions with landmarks like header, nav, main and footer and a logical heading outline from a single h1. I use links for navigation and buttons for actions, give images explicit dimensions and purposeful alt text — or empty alt for decoration — and reserve tables with captions and scoped headers for real data.",
  follow: [
    "That matters because native elements bring keyboard support, screen-reader roles and resilience even before JavaScript loads. On a team, I bake those defaults into design-system components so everyone gets accessible markup automatically, keep hero images eager with responsive srcset sizing, and verify roles in CI with automated checks plus a manual keyboard pass.",
    ["Why not just use a `<div role=\"button\">`?", "You would also need `tabindex=\"0\"`, keyboard listeners for both `Enter` and `Space`, disabled handling and focus styling. A real `<button>` gives you all of that reliably in one tag."],
    ["Can a page have more than one `<h1>`?", "Best practice is one `<h1>` representing the page's main topic so the outline stays unambiguous, even though specs historically discussed multiple sectioning `<h1>`s."],
    ["When should you use `<section>` vs `<div>`?", "Use `<section>` for a thematic group that typically has its own heading. Use `<div>` when you only need a styling or layout wrapper."],
    ["Why does `width` and `height` on `<img>` help Core Web Vitals?", "They let the browser compute the aspect ratio before the file downloads, reserving exact vertical space and preventing Cumulative Layout Shift (CLS)."]
  ],
  check: [
    ["What does `<!doctype html>` switch on?", "Standards mode, so the browser uses modern CSS and layout rules instead of legacy quirks mode."],
    ["What should `alt` be on a purely decorative icon or divider image?", "An empty string: `alt=\"\"`, so screen readers skip it cleanly."]
  ],
  quiz: [
    ["When should you use `<a>` instead of `<button>`?", "Whenever clicking navigates to a URL or page fragment rather than triggering an in-place action."],
    ["Why does `<th scope=\"col\">` matter in a data table?", "It tells screen readers which column header belongs to each data cell as the user navigates."],
    ["What happens if you add `loading=\"lazy\"` to your hero banner?", "The browser may delay downloading the main visible image, hurting Largest Contentful Paint (LCP)."],
    ["Which list element fits term–definition pairs like `Distance: 6 km`?", "`<dl>` with `<dt>` for the term and `<dd>` for the description."]
  ],
  keys: [
    "Choose tags for meaning, never appearance — CSS handles the look.",
    "One `<h1>`, logical heading order, and clear landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`).",
    "Use `<a>` for going somewhere and `<button>` for doing something.",
    "Every `<img>` needs an `alt` attribute (empty for decoration) plus `width` and `height`."
  ],
  moreKeys: [
    "Data tables need `<caption>`, `<thead>`, `<tbody>` and `<th scope>`.",
    "Bake semantic elements into shared design-system components so teams get them right by default."
  ],
  rule: "Use the most specific built-in HTML element that matches what the content *is*; reach for `<div>` or ARIA only when HTML has no match.",
  portal: {
    good: [
      "`<!doctype html>` keeps the browser in standards mode, and `lang` tells tools which language the page is in.",
      "Use `ul` when order does not matter and `ol` when it does.",
      "A decorative image takes `alt=\"\"` so screen readers skip it.",
      "Data tables need `th` cells with `scope`, and a `caption` helps.",
      "Set image `width` and `height` so the page does not jump while loading."
    ],
    code: {
      lang: "html",
      tags: ["html", "semantics", "accessibility"],
      src: "<!doctype html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n  <title>Trail guide</title>\n</head>\n<body>\n  <nav aria-label=\"Main\"><a href=\"/trails\">All trails</a></nav>\n  <main>\n    <h1>Lake loop</h1>\n    <p>An easy walk around the water.</p>\n    <img src=\"lake.jpg\" alt=\"Wooden path beside a calm lake\" width=\"800\" height=\"450\">\n    <h2>What to bring</h2>\n    <ul><li>Water</li><li>A map</li></ul>\n    <table>\n      <caption>Walking times</caption>\n      <thead><tr><th scope=\"col\">Section</th><th scope=\"col\">Minutes</th></tr></thead>\n      <tbody><tr><th scope=\"row\">North shore</th><td>40</td></tr></tbody>\n    </table>\n  </main>\n</body>\n</html>"
    }
  }
});
