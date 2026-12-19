registerGuide("semantic-html-landmarks", {
  id: "semantic-html-landmarks",
  track: "css",
  order: 1,
  level: "Easy",
  title: "Semantic HTML5 landmarks, and button vs clickable div",
  concepts: ["html", "semantics", "accessibility", "landmarks", "buttons"],
  goal: "You will be able to explain what 'semantic HTML' means, use landmark elements such as `<header>`, `<nav>`, `<main>` and `<footer>` to give a page a clear structure, and explain why a real `<button>` is better than a `<div onClick>` for keyboard users, screen reader users and everyone else.",
  expects: "This is a foundations question that tells interviewers whether you build accessible interfaces by default. Explain that the right element gives you behaviour and meaning for free, list the main landmarks, and walk through everything a clickable div is missing.",
  ask: [
    "What does semantic HTML mean, and why does it matter?",
    "Which landmark elements would you use for a typical page layout?",
    "What does a `<button>` give you that a `<div onClick>` does not?",
    "When should you use a link and when a button?"
  ],
  words: [
    ["Semantic HTML", "Using the element that describes what the content is (a heading, a list, a button), not just how it looks."],
    ["Landmark", "An element that marks a major region of the page, such as navigation or main content, so assistive technology can jump between regions."],
    ["Screen reader", "Software that reads the page aloud for blind and low-vision users, and lets them navigate by headings, landmarks and links."],
    ["Accessibility tree", "The browser's description of the page for assistive technology: each element's role, name and state."],
    ["Role", "What an element is for, such as button, link, navigation or heading. Native elements have roles built in."],
    ["Accessible name", "The text assistive technology announces for an element, usually its visible text or an `aria-label`."],
    ["Focusable", "An element that can receive keyboard focus with Tab. Buttons, links and form fields are focusable by default; divs are not."],
    ["Keyboard activation", "Pressing Enter or Space on a focused button runs it. A div does not respond to these keys unless you code it."],
    ["ARIA", "Attributes like `role` and `aria-label` that add accessibility information. The first rule of ARIA: use a native element instead when one exists."],
    ["<main>", "The landmark for the page's main content. There should be one visible `<main>` per page."],
    ["<nav>", "The landmark for a major group of navigation links, such as the site menu."],
    ["Heading hierarchy", "Using `<h1>` to `<h6>` in order to outline the page, so users can skim and jump by heading."]
  ],
  like: [
    "Labelled rooms and real door handles",
    "A building with signs on every room (Reception, Kitchen, Exit) is easy to navigate even with your eyes closed if someone reads the signs to you. Landmarks are those signs. A `<button>` is a real door handle: you can find it, grab it and use it in the standard way. A clickable div is a painting of a handle: it looks right, but you cannot reach it with a keyboard and a screen reader does not know it is a handle.",
    [
      ["Landmarks", "Signs on each room of the building."],
      ["Heading levels", "The floor plan's titles and subtitles."],
      ["<button>", "A real handle that works with any hand: mouse, keyboard or voice."],
      ["<div onClick>", "A painted handle: looks right, does not work for many people."]
    ]
  ],
  flow: [
    "1. Mark page regions with header, nav, main, aside and footer",
    "2. Outline content with headings in order",
    "3. Use button for actions and a for navigation",
    "4. Reach for ARIA only when no native element fits",
    "5. Test with the keyboard and a screen reader"
  ],
  who: ["right element", "landmarks", "headings", "button for actions", "link for navigation"],
  read: "Use elements for what they mean: landmarks such as header, nav, main and footer for page regions, headings in order, `<button>` for actions and `<a href>` for navigation. Native elements give you focus, keyboard support, roles and names for free; a clickable div gives you none of them.",
  explain: [
    "Semantic HTML means choosing elements for their meaning, not their look. Browsers, search engines and assistive technology such as screen readers read that meaning. If your page has `<header>`, `<nav>`, `<main>`, `<aside>` and `<footer>`, a screen reader user can press a key to jump straight to the main content or the navigation, just like a sighted user glances at the layout. Headings (`<h1>` to `<h6>`) in a logical order give a second way to skim. A page built only from `<div>`s looks fine but is a single unlabelled block to these users.",
    "The most common real-world mistake is the clickable div: `<div class=\"btn\" onClick={save}>Save</div>`. With a mouse it works. But it is not focusable, so keyboard users cannot reach it with Tab. It does not respond to Enter or Space. A screen reader announces it as plain text, not as a button, so users do not know they can activate it. It is also not disabled properly, not submitted with forms, and voice-control users cannot say 'click Save'. To fix all of that by hand you need `role=\"button\"`, `tabIndex={0}`, key handlers and disabled logic, which is exactly what `<button>` already does.",
    "A simple rule decides between button and link. If it takes the user somewhere (another page, another place on this page), it is a link: `<a href=\"/cart\">`. If it does something here (save, open a menu, add to cart), it is a button: `<button type=\"button\">`. Inside forms, remember that a button defaults to `type=\"submit\"`, so add `type=\"button\"` for buttons that should not submit. Style them however you like with CSS; semantics and looks are separate."
  ],
  steps: [
    [
      "Lay out the page with landmarks",
      "Wrap the site header in `<header>`, the main menu in `<nav aria-label=\"Main\">`, the page content in a single `<main>`, side content in `<aside>`, and the bottom area in `<footer>`.",
      "Why: screen reader users can list and jump between these regions; without them, they must listen through everything."
    ],
    [
      "Outline content with headings",
      "One `<h1>` describing the page, then `<h2>` for sections and `<h3>` for subsections. Do not skip levels to get a smaller font; change the size with CSS instead.",
      "Many screen reader users navigate primarily by headings."
    ],
    [
      "Use button for actions",
      "`<button type=\"button\" onClick={openMenu}>Menu</button>`. It is focusable, works with Enter and Space, is announced as a button, and supports `disabled`.",
      "Reset its default styles with CSS if you need a custom look; never change the element to get the look."
    ],
    [
      "Use links for navigation",
      "`<a href=\"/orders\">My orders</a>` (or your framework's Link). Links can be opened in a new tab, bookmarked and are announced as links.",
      "A button that navigates, or a link with `href=\"#\"` that runs code, confuses users and breaks browser features."
    ],
    [
      "Give icon-only controls a name",
      "`<button type=\"button\" aria-label=\"Close dialog\"><XIcon aria-hidden=\"true\" /></button>`. The label is what screen readers announce; the icon is hidden from them.",
      "Without a name, the button is announced only as 'button', which tells the user nothing."
    ],
    [
      "Test with the keyboard and a screen reader",
      "Unplug the mouse: Tab through the page, make sure focus is visible, and activate every control with Enter or Space. Then try VoiceOver (macOS) or NVDA (Windows) and use the landmarks and headings lists.",
      "Lighthouse and axe catch many issues automatically, but only manual testing shows the real experience."
    ]
  ],
  detail: {
    gives: "Pages that work for keyboard and screen reader users by default, are easier to navigate, rank better in search, and need less custom JavaScript.",
    not: "Semantic HTML is the foundation, not the whole of accessibility. You still need colour contrast, visible focus, labels for form fields and accessible custom widgets."
  },
  tables: [
    {
      at: 1,
      title: "Main landmark elements",
      head: ["Element", "Region", "Notes"],
      rows: [
        ["<header>", "Banner: logo, site title", "Inside an article it is just that article's header"],
        ["<nav>", "Navigation links", "Add aria-label when there is more than one"],
        ["<main>", "Main content", "One per page; target of 'skip to content' links"],
        ["<aside>", "Complementary content", "Related links, filters, ads"],
        ["<footer>", "Content info: copyright, links", "Inside an article it is that article's footer"],
        ["<section> / <article>", "Thematic group / standalone item", "A section with a heading; an article like a product card or post"]
      ],
      note: "Landmarks only help when used for their meaning; one big <section> around everything adds nothing."
    },
    {
      at: 3,
      title: "Button versus clickable div",
      head: ["Feature", "<button>", "<div onClick>"],
      rows: [
        ["Reachable with Tab", "Yes", "No"],
        ["Enter and Space activate it", "Yes", "No"],
        ["Announced as a button", "Yes", "No (plain text)"],
        ["disabled attribute", "Yes", "No"],
        ["Submits forms", "Yes (type=submit by default)", "No"],
        ["Voice control 'click Save'", "Works", "Often fails"]
      ],
      note: "Recreating all of this on a div needs role, tabIndex, key handlers and disabled logic. Just use button."
    }
  ],
  more: {
    3: {
      how: "This small model lists what a div is missing compared with a button:",
      lang: "js",
      code: "const button = { focusable: true, enterAndSpace: true, role: 'button', disabledSupport: true };\nconst div = { focusable: false, enterAndSpace: false, role: 'generic', disabledSupport: false };\nconst missing = Object.keys(button).filter((k) => button[k] !== div[k]);\nconsole.log('a clickable div is missing:', missing.join(', '));",
      out: "a clickable div is missing: focusable, enterAndSpace, role, disabledSupport",
      see: "Each item is something you would have to rebuild by hand; the native button gives them all for free."
    }
  },
  staff: [
    "Once you're comfortable with the basics, enforce them: lint rules such as `jsx-a11y/no-static-element-interactions` and `click-events-have-key-events` catch clickable divs in code review automatically.",
    "Build design-system Button and Link components on the native elements, so product teams cannot accidentally ship div buttons.",
    "Add automated accessibility tests (axe in unit or end-to-end tests) to CI, and schedule regular manual screen reader checks of key journeys.",
    "Remember legal and business context: accessibility regulations such as the European Accessibility Act (in force from June 2025) make accessible markup a requirement, not a nice-to-have."
  ],
  deeper: {
    titles: [
      "Lint rules that catch clickable divs",
      "Design-system components on native elements",
      "Automated and manual accessibility testing",
      "Accessibility as a legal requirement"
    ],
    next: ["box-model", "specificity", "accessibility-basics"]
  },
  practice: {
    title: "Two-minute semantics audit",
    after: 3,
    points: [
      ["Landmarks", "Does the page have header, nav, main and footer?"],
      ["Tab through", "Can every clickable thing be reached and activated?"],
      ["Inspect", "Any div or span with onClick? Replace it with a button or link."]
    ]
  },
  senior: {
    layers: {
      title: "Semantic HTML problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Keyboard users cannot open the menu", "Menu trigger is a div", "Use <button type=\"button\">"],
        ["Screen reader says only 'button'", "Icon-only button without a name", "aria-label on the button, aria-hidden on the icon"],
        ["Form submits when opening a dropdown", "Button inside form without type", "type=\"button\""],
        ["Users cannot skip to content", "No <main> or skip link", "Add <main> and a skip link"],
        ["Headings jump from h1 to h4", "Heading chosen for font size", "Use the right level, style with CSS"]
      ],
      note: "Most fixes are simply using the element that already does the job."
    },
    groups: [
      [
        "Button or link?",
        [
          ["Goes somewhere", "<a href> (or framework Link)."],
          ["Does something here", "<button type=\"button\">."]
        ]
      ]
    ],
    measure: [
      "axe or Lighthouse accessibility violations per page.",
      "Keyboard-only completion of key journeys (checkout, sign-in)."
    ],
    code: {
      lang: "js",
      src: "const elements = ['header', 'nav', 'main', 'footer'];\nconst found = ['header', 'main'];\nconsole.log('missing landmarks:', elements.filter((e) => !found.includes(e)).join(', '));",
      see: "`missing landmarks: nav, footer`. A quick check you can automate in tests."
    },
    add: "A strong answer defines semantic HTML, lays out pages with landmarks and ordered headings, explains everything a clickable div lacks, chooses link versus button by navigation versus action, names icon buttons, and backs it with lint rules and testing."
  },
  sources: [
    ["MDN: HTML elements reference (sectioning and landmarks)", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element"],
    ["MDN: The Button element", "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button"],
    ["W3C WAI: ARIA Authoring Practices, Landmark Regions", "https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/"]
  ],
  code: `<body>
  <a class="skip-link" href="#content">Skip to main content</a>

  <header>
    <a href="/" aria-label="My Shop home"><img src="/logo.svg" alt="" /></a>
    <nav aria-label="Main">
      <ul>
        <li><a href="/laptops">Laptops</a></li>
        <li><a href="/phones">Phones</a></li>
      </ul>
    </nav>
    <!-- Action: a real button, not a div -->
    <button type="button" aria-expanded="false" aria-controls="cart-panel">Cart (2)</button>
  </header>

  <main id="content">
    <h1>Laptops</h1>
    <section aria-labelledby="deals">
      <h2 id="deals">Today's deals</h2>
      <article>
        <h3>MacBook Air 13</h3>
        <p>£999</p>
        <button type="button">Add to cart</button>
        <a href="/laptops/macbook-air-13">View details</a>
      </article>
    </section>
  </main>

  <aside aria-label="Filters">…</aside>

  <footer>
    <p>© 2026 My Shop</p>
  </footer>
</body>

<!-- Avoid: looks like a button, but not focusable, no keyboard, no role -->
<!-- <div class="btn" onclick="addToCart()">Add to cart</div> -->`,
  walk: [
    "A skip link lets keyboard users jump straight to `<main id=\"content\">`.",
    "`<header>`, `<nav aria-label=\"Main\">`, `<main>`, `<aside aria-label=\"Filters\">` and `<footer>` create landmarks screen reader users can jump between.",
    "The cart control is a `<button type=\"button\">` with `aria-expanded`, because it opens a panel (an action), not a new page.",
    "Headings go h1, h2, h3 in order, giving the page a clear outline.",
    "Inside the product card, 'Add to cart' is a button (action) and 'View details' is a link (navigation).",
    "The commented div shows the anti-pattern to avoid."
  ],
  blocks: {
    main: ["html", "A page with landmarks, ordered headings, buttons for actions and links for navigation"],
    intro: "If you are ever forced to fix a div button instead of replacing it, this is the amount of work involved:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "What it takes to fake a button (do not do this)",
        src: "<div\n  role=\"button\"\n  tabIndex={0}\n  aria-disabled={disabled}\n  onClick={disabled ? undefined : save}\n  onKeyDown={(e) => {\n    if (disabled) return;\n    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); save(); }\n  }}\n>\n  Save\n</div>\n\n// The same, done right:\n<button type=\"button\" disabled={disabled} onClick={save}>Save</button>",
        notes: [
          "Even this misses form submission and some assistive technology behaviour. Use the native element."
        ]
      },
      {
        lang: "js",
        title: "What a clickable div is missing",
        src: "const button = { focusable: true, enterAndSpace: true, role: 'button', disabledSupport: true };\nconst div = { focusable: false, enterAndSpace: false, role: 'generic', disabledSupport: false };\nconst missing = Object.keys(button).filter((k) => button[k] !== div[k]);\nconsole.log('a clickable div is missing:', missing.join(', '));",
        out: "a clickable div is missing: focusable, enterAndSpace, role, disabledSupport",
        notes: [
          "Every one of these affects real users: keyboard users, screen reader users, voice control users."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "el", label: "Element (0 = div with onClick, 1 = button)", min: 0, max: 1, value: 0 },
      { id: "user", label: "User (0 mouse, 1 keyboard, 2 screen reader)", min: 0, max: 2, value: 1 }
    ],
    run: v => {
      if (v.el === 1) return "<b style='color:#4ade80'>Works.</b> Focusable, activates with Enter/Space, announced as 'Add to cart, button'.";
      return [
        "<b style='color:#facc15'>Works with a mouse only.</b>",
        "<b style='color:#f87171'>Broken.</b> Tab skips it; Enter and Space do nothing.",
        "<b style='color:#f87171'>Broken.</b> Announced as plain text 'Add to cart'; the user does not know it can be activated."
      ][v.user];
    }
  },
  exercises: [
    [
      "Button or link?",
      "A 'View order' control opens the order details page. Which element?",
      "Does it go somewhere or do something?",
      "A link (`<a href=\"/orders/123\">`), because it navigates to another page."
    ],
    [
      "Fix the icon button",
      "`<button><TrashIcon /></button>` is announced only as 'button'. How do you fix it?",
      "It needs an accessible name.",
      "Add `aria-label=\"Delete item\"` to the button and `aria-hidden=\"true\"` to the icon (or include visually hidden text)."
    ],
    [
      "Unexpected form submit",
      "Clicking a 'Show password' button inside a login form submits the form. Why?",
      "What is a button's default type inside a form?",
      "Buttons default to type=\"submit\". Add `type=\"button\"`."
    ]
  ],
  myths: [
    ["Semantics only matter for SEO.", "They matter most for keyboard and assistive technology users."],
    ["A div with onClick is fine if it is styled like a button.", "It is not focusable, has no keyboard support and is not announced as a button."],
    ["Adding role=\"button\" fixes a div.", "It only fixes the announcement; you still need focus, keys and disabled handling."],
    ["Heading levels are for font sizes.", "They describe structure; change sizes with CSS."],
    ["More ARIA means more accessible.", "Native elements first; wrong ARIA makes things worse."]
  ],
  mistakes: [
    "Using divs and spans with onClick for actions.",
    "Links with href=\"#\" that run JavaScript instead of navigating.",
    "Buttons in forms without type=\"button\".",
    "Icon-only buttons with no accessible name.",
    "Skipping heading levels for visual reasons."
  ],
  say: "Semantic HTML means choosing elements for their meaning, which browsers, search engines and assistive technology rely on. I lay out pages with landmarks, header, nav with a label, a single main, aside and footer, so screen reader users can jump between regions, and use headings in order to outline the content. For controls, the rule is: if it navigates, it is a link with an href; if it does something on the page, it is a button, with type=\"button\" inside forms. A clickable div is missing everything a button gives for free: it is not focusable, does not respond to Enter or Space, is not announced as a button, has no disabled state and does not submit forms; faking it needs role, tabIndex, key handlers and disabled logic. Icon-only buttons need an accessible name via aria-label. I back this up with lint rules, axe in CI and keyboard and screen reader testing.",
  follow: [
    "Close with: the right element gives behaviour and meaning for free.",
    ["What is the first rule of ARIA?", "If a native HTML element or attribute provides what you need, use it instead of ARIA."],
    ["Why add aria-label to nav?", "When there are several nav regions, labels like 'Main' and 'Footer' let users tell them apart."],
    ["What is a skip link?", "A link at the top of the page, visible on focus, that jumps to the main content."],
    ["Can you style a button to look like a link?", "Yes; looks are CSS. Choose the element by behaviour, then style it."]
  ],
  check: [
    ["Name four landmark elements.", "Any four of: header, nav, main, aside, footer (and section/article with names)."],
    ["Give two things a button does that a clickable div does not.", "Any two of: receives Tab focus, activates with Enter/Space, is announced as a button, supports disabled, submits forms."]
  ],
  quiz: [
    ["How many visible main elements should a page have?", "One."],
    ["Which element should a control that opens another page be?", "A link (<a href>)."],
    ["What is a button's default type inside a form?", "submit."],
    ["How do you name an icon-only button?", "aria-label on the button (and aria-hidden on the icon)."]
  ],
  keys: [
    "Semantic HTML: elements chosen for meaning.",
    "Landmarks and ordered headings let users navigate by structure.",
    "Button for actions, link for navigation.",
    "Clickable divs lack focus, keyboard support, role and disabled state."
  ],
  moreKeys: [
    "Name icon-only buttons with aria-label.",
    "Test with keyboard and a screen reader; lint for div buttons."
  ],
  rule: "Use the element that already does the job.",
  portal: {
    good: [
      "Landmarks (header, nav, main, aside, footer) and ordered headings let assistive tech navigate; native elements give roles and behaviour.",
      "Button for actions (focusable, Enter/Space, announced, disabled, submits), link for navigation; div onClick lacks all of these."
    ],
    code: {
      lang: "html",
      tags: ["html", "accessibility", "semantics"],
      src: "<button type=\"button\" onclick=\"addToCart()\">Add to cart</button>\n<a href=\"/laptops/macbook-air\">View details</a>"
    }
  }
});
