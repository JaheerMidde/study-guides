registerGuide("modern-css-production", {
  id: "modern-css-production",
  track: "styling",
  order: 6,
  level: "Hard",
  title: "Scroll-driven animations, nesting, :has() and other modern CSS in production",
  concepts: ["styling", "modern css", "progressive enhancement", "browser support"],
  goal: "You will be able to use new CSS features to remove JavaScript, such as a reading progress bar or a form that reacts to errors, and decide safely whether a feature is ready for your users.",
  expects: "They want more than a list of new features. Show what each one replaces, how the page behaves in a browser without it, and how you decide: Baseline, your own user data, and `@supports`.",
  ask: [
    "Which newer CSS features do you use in production?",
    "What can `:has()` do that was not possible before?",
    "How would you build a reading progress bar without JavaScript?",
    "How do you decide whether a feature is safe to use?"
  ],
  words: [
    [":has()", "Selects an element by what it contains or what follows it, such as a label with a checked box."],
    ["Nesting", "Writing rules inside other rules, with `&` for the parent selector."],
    ["Scroll-driven animation", "An animation whose progress depends on scrolling, not on time."],
    ["scroll()", "A timeline that follows how far a container is scrolled."],
    ["view()", "A timeline that follows an element as it moves through the visible area."],
    ["@supports", "A rule that applies only if the browser understands a feature."],
    ["Progressive enhancement", "Build a version that works for everyone, then add extras where they are supported."],
    ["Baseline", "A label that shows whether a feature works in all major browsers, and since when."],
    ["Cascade layer", "`@layer` sets the order of groups of styles, independent of specificity."],
    ["Subgrid", "A child grid that uses the lines of its parent grid."],
    ["Popover", "An HTML attribute for content on top of the page, with built-in closing."],
    ["Anchor positioning", "CSS that places one element next to another, such as a tooltip at its button."]
  ],
  like: [
    "Extra toppings on a good pizza",
    "First you bake a pizza that everyone enjoys. Then you add truffle for the guests who like it. If a guest gets no truffle, they still have a full meal. If truffle were the only ingredient, some guests would stay hungry.",
    [
      ["The good pizza", "A page that works without the new feature."],
      ["Truffle", "The new feature, inside `@supports`."],
      ["A guest without truffle", "An older browser."],
      ["Only truffle", "Content that is invisible without support."]
    ]
  ],
  flow: [
    "1. Write down the need and the JavaScript used today",
    "2. Look for a CSS feature that covers it",
    "3. Check Baseline and your own user data",
    "4. Build the basic version first",
    "5. Add the feature with `@supports`, and delete the script"
  ],
  who: ["need", "feature", "support", "basic version", "enhance"],
  read: "Ask at step 4: 'what does a person see without this feature?' If the answer is fine, you can ship it today.",
  explain: [
    "CSS has learned many things that needed JavaScript or a preprocessor before. `:has()` lets a parent react to its content: a form field can turn red when the input inside is invalid. Nesting lets you keep hover and media rules together with their component, without Sass. Scroll-driven animations connect an animation to the scroll position, so a progress bar or a fade-in needs no scroll listener. Because such an animation can run on the compositor, it stays smooth when the main thread is busy.",
    "The important question is not 'is it new?' but 'what happens without it?' There are two kinds of features. Some are extras: without them the page is a little simpler, but complete. View Transitions and scroll effects are like this, and you can use them early. Others carry the layout or the meaning. If nesting is not understood, the rules are lost and the page looks broken. Those need broad support, or a build step that turns them into older CSS.",
    "Make the decision with data. Baseline tells you when a feature reached all major browsers. Your own analytics tell you which browsers your customers really use, because an old tablet in a warehouse matters more than a world average. Then protect extras with `@supports`, and never hide content by default and rely on a new feature to show it."
  ],
  steps: [
    ["Find scripts that CSS can replace", "Look for scroll listeners, class toggles on a parent, and tooltip positions.", "Less JavaScript means less to load and fewer bugs."],
    ["Check support twice", "Baseline for the general picture, analytics for your users.", "World averages can hide your most important customers."],
    ["Sort it: extra or essential?", "Ask what the page looks like without it.", "Extras can ship early. Essential features must wait or be compiled."],
    ["Write the basic version", "Content is visible and usable with older CSS.", "This is your safety net."],
    ["Add the extra", "Put it inside `@supports`, and inside a reduced-motion query if it moves.", "Nobody gets a broken half."],
    ["Test both and clean up", "Check a browser without support. Delete the old script when you no longer need it.", "An untested fallback often does not work."]
  ],
  detail: {
    gives: "Less JavaScript, smoother effects, and a calm way to use new features early.",
    not: "New does not mean better for every case. `:has()` on the whole page can be slow or hard to follow, and deep nesting is as unpleasant as in Sass."
  },
  tables: [
    {
      at: 1,
      title: "What replaces what?",
      head: ["Before", "Now", "Without support"],
      rows: [
        ["JavaScript adds a class to the parent", "`:has()`", "No special style"],
        ["Sass nesting", "Native nesting", "Rules are lost, so compile it or wait"],
        ["Scroll listener for a progress bar", "`animation-timeline: scroll()`", "No bar"],
        ["IntersectionObserver for fade-in", "`animation-timeline: view()`", "Content is simply visible"],
        ["Tooltip library for positions", "`popover` and anchor positioning", "A simpler position"],
        ["`!important` against a library", "`@layer`", "All layered rules are lost, so support must be broad"]
      ],
      note: "The last column decides how early you can use a feature."
    },
    {
      at: 3,
      title: "Extra or essential?",
      head: ["Feature", "Kind", "Plan"],
      rows: [
        ["View Transitions, scroll effects", "Extra", "Use now, with `@supports`"],
        ["`:has()` for decoration", "Extra", "Use now"],
        ["`:has()` for the main layout", "Essential", "Check your users first"],
        ["Nesting, layers, container queries", "Essential", "Use when your users' browsers support them, or compile nesting"]
      ],
      note: "Check the current Baseline status before you decide. Support changes every few months."
    }
  ],
  more: {
    2: {
      how: "Decide with your own data, not with a world average:",
      lang: "js",
      code: "const visits = [\n  { browser: 'Chrome 140', share: 58, supports: true },\n  { browser: 'Safari 18', share: 27, supports: false },\n  { browser: 'Firefox 140', share: 9, supports: false },\n  { browser: 'Chrome 100 (warehouse tablets)', share: 6, supports: false },\n];\nconst covered = visits.filter((v) => v.supports).reduce((sum, v) => sum + v.share, 0);\nconst decide = (kind) => kind === 'extra' ? 'ship with @supports' : covered >= 97 ? 'ship' : 'wait or compile';\nconsole.log('covered:', covered + '%');\nconsole.log('scroll effect:', decide('extra'));\nconsole.log('layout feature:', decide('essential'));",
      out: "covered: 58%\nscroll effect: ship with @supports\nlayout feature: wait or compile",
      see: "The same numbers lead to two decisions. The difference is what happens without support. The shares and the limit of 97% are examples."
    }
  },
  staff: [
    "Once you're comfortable with the features, write down the team's rule: which Baseline level is allowed, and who decides about exceptions. This ends many discussions.",
    "Put the list of supported browsers in one file (Browserslist), so the CSS build, the lint rules and the documentation agree.",
    "Follow a feature to the end. When support is complete, remove the old script and the `@supports` block.",
    "Be careful with `:has()` in very broad selectors such as `body:has(...)`. Changes deep in the page can cause a lot of style work, so measure it."
  ],
  deeper: {
    titles: ["A written team rule", "One list of browsers", "Removing the old way", "The cost of broad selectors"],
    next: ["css-animation", "container-queries", "cascade-layers-third-party"]
  },
  practice: {
    title: "Replace three scripts",
    after: 1,
    points: [
      ["'Add `.has-error` to the field'", "`.field:has(:user-invalid)`."],
      ["'Update the bar on scroll'", "`animation-timeline: scroll()`."],
      ["'Stop the page scrolling behind a dialog'", "`body:has(dialog[open]) { overflow: hidden; }`."]
    ]
  },
  senior: {
    layers: {
      title: "Problems with new CSS in production",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Content is invisible in one browser", "`opacity: 0` outside `@supports`", "Hide it only inside the block that shows it again"],
        ["A whole rule is ignored", "One unknown selector in a list", "Write `:has()` rules separately, or use `:is()`"],
        ["The scroll animation does nothing", "The `animation` shorthand came after `animation-timeline`", "Write the timeline after the shorthand"],
        ["A nested rule has unexpected strength", "`&` counts like `:is()`: the strongest selector in the list wins", "Nest simple class selectors"],
        ["It works in tests but not for a client", "Old company devices", "Use your own analytics"]
      ],
      note: "The first row is the most serious: users lose the content, not only the effect."
    },
    groups: [["More features worth knowing", [
      ["Subgrid", "Card titles and prices line up across a row."],
      ["`text-wrap: balance`", "Headlines with lines of similar length."],
      ["`:user-invalid`", "Shows errors only after the user has touched the field."],
      ["`popover`", "Menus and hints that close with Escape, without a script."]
    ]]],
    measure: ["JavaScript removed, in KB.", "Share of real users who get the enhanced version.", "INP while scrolling, before and after."],
    code: {
      lang: "js",
      src: "const progress = (top, height, visible) => Math.min(1, Math.max(0, top / (height - visible)));\nconsole.log([0, 600, 1200].map((y) => progress(y, 2000, 800) * 100 + '%').join(' '));",
      see: "`0% 50% 100%`. This is what `scroll()` calculates for you, without a listener."
    },
    add: "A strong answer names the script each feature replaces, describes the page without support, decides with Baseline and real user data, respects reduced motion, and deletes the old code afterwards."
  },
  sources: [
    ["MDN: :has()", "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has"],
    ["MDN: CSS scroll-driven animations", "https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations"],
    ["web.dev: Baseline", "https://web.dev/baseline"]
  ],
  code: `/* 1. Nesting: everything about the field in one place */
.field {
  display: grid;
  gap: 0.25rem;

  & input { border: 1px solid var(--border); }

  /* 2. :has(): the parent reacts to its content */
  &:has(:user-invalid) {
    & input { border-color: var(--danger); }
    & .error { display: block; }
  }
  & .error { display: none; }

  @media (width >= 40rem) { grid-template-columns: 10rem 1fr; }
}

/* 3. No scrolling behind an open dialog */
body:has(dialog[open]) { overflow: hidden; }

/* 4. A reading progress bar without JavaScript */
.progress { display: none; }                          /* basic version: no bar */

@supports (animation-timeline: scroll()) {
  .progress {
    display: block;
    position: fixed;
    inset: 0 0 auto 0;
    height: 4px;
    background: var(--action);
    transform-origin: left;
    animation: grow linear;
    animation-timeline: scroll(root);                 /* after the shorthand */
  }
  @keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }

  /* 5. Cards fade in. Outside this block they are simply visible. */
  @media (prefers-reduced-motion: no-preference) {
    .card {
      animation: appear linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 60%;
    }
    @keyframes appear { from { opacity: 0; translate: 0 24px; } }
  }
}`,
  walk: [
    "Nesting keeps the parts of `.field`, its error state and its media query together.",
    "`:has(:user-invalid)` styles the field and shows the message when the input inside is invalid. No class is added by a script. Connect the message to the input with `aria-describedby` in the HTML.",
    "One line stops the page from scrolling while a dialog is open.",
    "The progress bar exists only in browsers that can animate it. `animation-timeline` comes after the shorthand, because the shorthand resets it.",
    "Cards start invisible only inside the `@supports` block. Everyone else sees them normally."
  ],
  blocks: {
    main: ["css", "Nesting, :has() and scroll-driven effects with a safe basic version"],
    intro: "A dangerous version and a safe version of the same effect:",
    blocks: [
      "main",
      {
        lang: "css",
        title: "Never hide content first",
        src: "/* Dangerous: without support, the cards stay invisible */\n.card { opacity: 0; animation: appear linear both; animation-timeline: view(); }\n\n/* Safe: hiding and showing belong to the same block */\n@supports (animation-timeline: view()) {\n  .card { animation: appear linear both; animation-timeline: view(); }\n  @keyframes appear { from { opacity: 0; } }\n}",
        notes: ["In the safe version, `opacity: 0` exists only inside the keyframes."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "support", label: "Your users with support (%)", min: 0, max: 100, value: 75 },
      { id: "essential", label: "Feature (0 = extra, 1 = essential)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const without = 100 - v.support;
      if (!v.essential) return `<b style='color:#4ade80'>Ship it with @supports.</b> ${without}% of users see the simpler version, and it is complete.`;
      return v.support >= 97 ? `<b style='color:#4ade80'>Reasonable to ship.</b> Check what the last ${without}% see.` : `<b style='color:#f87171'>Wait or compile.</b> ${without}% of users would see a broken page.`;
    }
  },
  exercises: [
    ["Use :has()", "Highlight a pricing card when the radio button inside it is selected.", "Who is the parent?", "`.card:has(input:checked) { outline: 2px solid var(--action); }`"],
    ["Find the danger", "`.hero { opacity: 0; animation: show linear forwards; animation-timeline: view(); }` What happens in a browser without `view()` support?", "Which line is ignored there?", "The timeline is ignored, and an animation without a duration ends at once. The result depends on small details, and any mistake leaves the content hidden. Put the whole effect inside `@supports`."],
    ["Decide", "You want subgrid for the main page layout, and 92% of your users have support. What do you do?", "Extra or essential?", "It is essential, so prepare a simpler grid as the basic version and put subgrid in `@supports (grid-template-columns: subgrid)`."]
  ],
  myths: [
    ["You can use a feature only when everyone has it.", "Extras can ship much earlier, if the page is complete without them."],
    ["`:has()` is only a parent selector.", "It can also look at following elements and at the whole page, such as `body:has(dialog[open])`."],
    ["Native nesting works exactly like Sass.", "You cannot build names with `&-title`, and `&` behaves like `:is()`."],
    ["Scroll-driven animations are just prettier scroll listeners.", "They need no script, and with cheap properties they can run apart from the main thread."],
    ["`@supports` proves that a feature works well.", "It only tells you that the browser understands the syntax. Test it, too."]
  ],
  mistakes: [
    "Hiding content outside `@supports`.",
    "Using world averages instead of your own users.",
    "Forgetting reduced motion for scroll effects.",
    "Leaving the old script in the bundle."
  ],
  say: "I look at new CSS by asking which script it replaces and what happens without it. has lets a parent react to its content, so I can style a form field with an invalid input, or stop the page scrolling while a dialog is open, without toggling classes. Nesting keeps a component's rules together without Sass. Scroll-driven animations connect an animation to the scroll position, so a progress bar or a fade-in needs no listener and can stay smooth when the main thread is busy. For production I sort features into two groups. If it's an extra, like a scroll effect, I build a complete basic version and add it inside supports, even if only some browsers have it. If it carries the layout, I check Baseline and our own analytics, and wait or compile it. I never hide content first and rely on a new feature to show it. I respect reduced motion, test a browser without support, and delete the old script when it isn't needed any more.",
  follow: [
    "Choose one feature you would really use, and explain the version without support.",
    ["How do you compile modern CSS?", "Tools such as Lightning CSS or PostCSS turn nesting into older CSS, based on your browser list. `:has()` cannot be compiled."],
    ["Is `:has()` slow?", "Usually not. Browsers optimise it well, but very broad selectors on pages that change a lot should be measured."],
    ["What is the difference between `scroll()` and `view()`?", "`scroll()` follows the container's scroll position. `view()` follows one element while it passes through the visible area."],
    ["How do you keep the team informed?", "A short written rule based on Baseline, and a lint plugin that warns about features outside it."]
  ],
  check: [
    ["What should you ask before using a new feature?", "What users see without it, and how many of your own users have support."],
    ["What does `:has()` do?", "It selects an element by its content or by what follows it."]
  ],
  quiz: [
    ["Which timeline fits a reading progress bar?", "`scroll()`."],
    ["Why write `animation-timeline` after `animation`?", "The shorthand resets the timeline."],
    ["What is Baseline?", "A label that shows whether a feature works in all major browsers, and since when."],
    ["Where should `opacity: 0` for a fade-in be?", "Inside the keyframes in the `@supports` block, so content stays visible elsewhere."]
  ],
  keys: [
    "Ask what it replaces and what happens without it.",
    "Extras early with `@supports`, essentials when your users have support.",
    "Never hide content that only a new feature shows.",
    "Decide with Baseline and your own analytics."
  ],
  moreKeys: ["`:has()` cannot be compiled to older CSS.", "Delete the old script in the end."],
  rule: "Make it complete for everyone, then better for those who can have it.",
  portal: {
    good: [
      "`:has()` styles a parent by its content, nesting keeps rules together, and `animation-timeline: scroll()/view()` replaces scroll listeners.",
      "Extra feature: ship with `@supports`. Essential feature: check Baseline and your own users first, or compile.",
      "Never hide content outside `@supports`. Respect reduced motion."
    ],
    code: { lang: "css", tags: ["modern css", "progressive enhancement"], src: "@supports (animation-timeline: scroll()) {\n  .progress { animation: grow linear; animation-timeline: scroll(root); }\n}\n.field:has(:user-invalid) .error { display: block; }" }
  }
});
