registerGuide("styling-approaches", {
  id: "styling-approaches",
  track: "styling",
  order: 3,
  level: "Medium",
  title: "Styling approaches compared: CSS Modules, Tailwind, CSS-in-JS and zero-runtime CSS",
  concepts: ["styling", "css modules", "tailwind", "css-in-js", "architecture"],
  goal: "You will be able to explain what each styling approach does, which problem it solves and what it costs, and recommend one for a given team without turning it into a matter of taste.",
  expects: "They want a fair comparison based on the project: server rendering, team size, design system, performance. 'I like Tailwind' is not an answer. 'For this team I'd choose it because…, and the cost is…' is.",
  ask: [
    "How would you choose a styling approach for a new React app?",
    "What are the problems with runtime CSS-in-JS?",
    "Isn't Tailwind just inline styles?",
    "What does zero-runtime mean?"
  ],
  words: [
    ["Global CSS", "Styles that apply to the whole page. Any class name can clash with another."],
    ["Scoped styles", "Styles that affect only one component."],
    ["CSS Modules", "Normal CSS files whose class names are made unique in the build."],
    ["Utility class", "A class that does one thing, such as `p-4` for padding."],
    ["Tailwind CSS", "A tool that creates utility classes from your design settings, and only those you use."],
    ["CSS-in-JS", "Writing styles in JavaScript files, next to the component."],
    ["Runtime CSS-in-JS", "The browser creates the styles while the app runs, as styled-components and Emotion do."],
    ["Zero-runtime CSS", "You write styles in JavaScript or TypeScript, and the build turns them into a normal CSS file."],
    ["Atomic CSS", "Each style declaration exists once as a small class and is reused."],
    ["Co-location", "Keeping things that change together in the same place."],
    ["Dead CSS", "Styles that nothing uses any more, and that nobody dares to delete."],
    ["Hydration", "The browser connecting React to HTML that came from the server."]
  ],
  like: [
    "Ways to label food in a shared fridge",
    "In a shared fridge, a box called 'soup' causes trouble. You can add your name automatically to each label (CSS Modules). You can use standard containers that everyone knows (utility classes). You can have a cook prepare each meal when you order it (runtime CSS-in-JS), or order in advance and find it ready (zero-runtime).",
    [
      ["Two boxes called 'soup'", "Global class names that clash."],
      ["Your name on each label", "CSS Modules."],
      ["Standard containers", "Tailwind utilities."],
      ["Cooked when ordered", "Runtime CSS-in-JS."],
      ["Prepared in advance", "Zero-runtime CSS."]
    ]
  ],
  flow: [
    "1. List the needs: server rendering, design system, team size",
    "2. Remove the options that don't fit",
    "3. Build one real component with each of the last two",
    "4. Choose one, write down why",
    "5. Support it with tokens and lint rules"
  ],
  who: ["needs", "remove", "try", "decide", "support"],
  read: "The middle step matters most. A real component shows problems that comparison tables hide.",
  explain: [
    "All these tools solve the same three problems. In a large app, class names clash, nobody knows which CSS can be deleted, and styles are far from the component they belong to. They differ in where the styles live and when they are created.",
    "CSS Modules let you write normal CSS, and the build renames `.title` to something unique. They are simple and work everywhere. Tailwind gives you small classes such as `flex gap-4 p-6`. You rarely need new names, the CSS file stays small because classes are reused, and the choices come from your design settings. The cost is long class lists and something to learn. It is not the same as inline styles, because utilities support hover, media queries and limited values.",
    "Runtime CSS-in-JS, such as styled-components or Emotion, was popular because styles can use props directly. But the browser has to create the styles while rendering. That means more JavaScript, more work on each render, and extra setup for streaming. It also needs React Context, so it does not work inside Server Components. Zero-runtime tools, such as vanilla-extract, Panda CSS or StyleX, keep the good part, which is types and co-location, and produce a plain CSS file in the build. For new projects with server rendering, the choice today is usually between CSS Modules, Tailwind and a zero-runtime tool."
  ],
  steps: [
    ["Ask about the project", "Server Components? Several brands? Many teams? Do people know CSS well?", "The answers remove half of the options."],
    ["Compare what the browser has to do", "A finished CSS file is cheapest. Creating styles at run time costs time on each device.", "Slow phones feel it first."],
    ["Compare how people work", "Finding a style, changing it, deleting it, and reviewing it.", "Daily work matters more than a benchmark."],
    ["Handle changing values", "Use a class for each variant, and a custom property for free values such as a width in percent.", "This removes most of the need for styles created at run time."],
    ["Try it with one real component", "Build a button with variants, or a card with a dark theme.", "You learn more in an hour than from ten articles."],
    ["Agree on rules", "Design tokens, one way of writing variants, and a lint rule.", "Every approach becomes messy without shared rules."]
  ],
  detail: {
    gives: "A decision you can explain, based on the needs of the project.",
    not: "No approach creates a good design system by itself. And changing an existing app has a high cost, so a small gain is not a reason."
  },
  tables: [
    {
      at: 2,
      title: "Side by side",
      head: ["", "CSS Modules", "Tailwind", "Runtime CSS-in-JS", "Zero-runtime"],
      rows: [
        ["Extra JavaScript", "Almost none", "Almost none", "Yes", "Almost none"],
        ["Works in Server Components", "Yes", "Yes", "No", "Yes"],
        ["CSS grows with the app", "Yes", "Slowly", "Yes", "Depends (atomic tools: slowly)"],
        ["Values from props", "Custom properties", "Custom properties", "Very easy", "Variants, custom properties"],
        ["Type-safe", "With extra tools", "With an editor plugin", "Partly", "Yes"],
        ["Main cost", "You invent names", "Long class lists", "Speed and setup", "Build setup, smaller community"]
      ],
      note: "The second row decides many projects today."
    }
  ],
  more: {
    4: {
      how: "Variants need no library. A small function picks the classes:",
      lang: "js",
      code: "const variants = {\n  base: 'btn',\n  tone: { primary: 'btn-primary', danger: 'btn-danger' },\n  size: { sm: 'btn-sm', lg: 'btn-lg' },\n};\nconst button = ({ tone = 'primary', size = 'sm' } = {}) => [variants.base, variants.tone[tone], variants.size[size]].join(' ');\nconsole.log(button());\nconsole.log(button({ tone: 'danger', size: 'lg' }));",
      out: "btn btn-primary btn-sm\nbtn btn-danger btn-lg",
      see: "The same idea works with CSS Modules, Tailwind and zero-runtime tools."
    }
  },
  staff: [
    "Once you're comfortable with the comparison, plan for change: keep design tokens as plain custom properties, so they survive a move to another tool.",
    "If you leave runtime CSS-in-JS, move one component at a time, starting with the ones that render often. Both systems can live together, and cascade layers keep the order clear.",
    "For a library used by other teams, ship plain CSS with custom properties. Do not force your tool on them.",
    "Write down the decision with its reasons. In two years someone will want to change it."
  ],
  deeper: {
    titles: ["Tokens that outlive the tool", "Moving away step by step", "Styling a shared library", "Recording the decision"],
    next: ["custom-properties-tokens", "cascade-layers-third-party", "component-api-design"]
  },
  practice: {
    title: "Choose for three teams",
    after: 5,
    points: [
      ["A content site with Next.js and two developers", "CSS Modules or Tailwind. Both are simple and fast."],
      ["A design system for many products", "Plain CSS with tokens, or a typed zero-runtime tool."],
      ["An old app with styled-components that works well", "Keep it. Move slow parts first, if there are any."]
    ]
  },
  senior: {
    layers: {
      title: "What goes wrong with each",
      head: ["Approach", "Typical problem", "What helps"],
      rows: [
        ["Global CSS", "One change breaks another page", "Scoping or cascade layers"],
        ["CSS Modules", "The same styles written many times", "Design tokens and shared components"],
        ["Tailwind", "The same long list in twenty files", "Make a component, not a new class"],
        ["Runtime CSS-in-JS", "Slow renders in large lists", "Static styles, custom properties"],
        ["Zero-runtime", "Values that the build cannot know", "Variants and custom properties"]
      ],
      note: "In Tailwind, a class name built from pieces, such as `'p-' + size`, is not found by the build. Write the full names."
    },
    groups: [["Fair answers to strong opinions", [
      ["'Tailwind is ugly'", "The markup is busier. In return, you don't need to invent names or search for styles."],
      ["'CSS-in-JS is dead'", "Runtime versions fit badly with Server Components. The idea continues in zero-runtime tools."],
      ["'Plain CSS is enough'", "With nesting, layers, `@scope` and custom properties, this is more and more true."]
    ]]],
    measure: ["Size of the CSS and JavaScript on one page.", "Time spent on styles in the React Profiler.", "How long a new teammate needs to change a style."],
    code: {
      lang: "js",
      src: "const rows = 1000;\nconst perRow = ['padding', 'color', 'border'];\nconsole.log('component classes:', rows > 0 ? 1 : 0, 'rule with', perRow.length, 'declarations | atomic:', perRow.length, 'small rules, reused everywhere');",
      see: "`component classes: 1 rule with 3 declarations | atomic: 3 small rules, reused everywhere`. For one component there is no difference. Over hundreds of components, atomic CSS stops growing."
    },
    add: "A strong answer starts with the project's needs, explains run time and build time clearly, mentions Server Components, names one cost of its own choice, and keeps tokens independent of the tool."
  },
  sources: [
    ["Next.js: CSS", "https://nextjs.org/docs/app/getting-started/css"],
    ["Tailwind CSS: Styling with utility classes", "https://tailwindcss.com/docs/styling-with-utility-classes"],
    ["vanilla-extract: Getting started", "https://vanilla-extract.style/documentation/getting-started/"]
  ],
  code: `/* ---------- 1. CSS Modules: button.module.css ---------- */
.button { padding: 0.5rem 1rem; border-radius: 0.5rem; }
.danger { background: var(--color-danger); color: white; }

import styles from './button.module.css';
<button className={styles.button + ' ' + styles.danger}>Delete</button>
// in the page: class="button_x7f2 danger_k91a"

/* ---------- 2. Tailwind: no CSS file ---------- */
<button className="rounded-lg bg-red-700 px-4 py-2 text-white hover:bg-red-800">Delete</button>

/* ---------- 3. Runtime CSS-in-JS: created in the browser ---------- */
const Button = styled.button\`
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  background: \${(p) => (p.$danger ? 'var(--color-danger)' : 'var(--color-action)')};
\`;
<Button $danger>Delete</Button>

/* ---------- 4. Zero-runtime: button.css.ts, a CSS file after the build ---------- */
import { recipe } from '@vanilla-extract/recipes';
export const button = recipe({
  base: { padding: '0.5rem 1rem', borderRadius: '0.5rem' },
  variants: {
    tone: {
      danger: { background: 'var(--color-danger)', color: 'white' },
      action: { background: 'var(--color-action)', color: 'white' },
    },
  },
  defaultVariants: { tone: 'action' },
});
<button className={button({ tone: 'danger' })}>Delete</button>`,
  walk: [
    "All four create the same button. Look at where the style is and when it is created.",
    "CSS Modules: normal CSS. The build makes the names unique.",
    "Tailwind: the style is in the markup, and the CSS file contains only the classes you used.",
    "Runtime: the function runs in the browser for each button, and the library adds the styles to the page.",
    "Zero-runtime: it looks like JavaScript, but the build has already written the CSS. Only class names are chosen in the browser."
  ],
  blocks: {
    main: ["tsx", "The same button in four approaches"],
    intro: "A value that is only known when the page runs does not need runtime CSS-in-JS:",
    blocks: [
      "main",
      {
        lang: "tsx",
        title: "Send the value through a custom property",
        src: "// Works with every approach, also on the server\n<div className={styles.bar} style={{ '--done': percent + '%' } as React.CSSProperties} />\n\n/* bar.module.css */\n.bar::before { content: ''; display: block; height: 100%; width: var(--done); background: var(--color-action); }",
        notes: ["React passes the number, and CSS keeps all the styling."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "rsc", label: "Server Components? (0 = no, 1 = yes)", min: 0, max: 1, value: 1 },
      { id: "types", label: "Typed styles wanted? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "utility", label: "Does the team like utility classes? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const pick = v.types ? "A zero-runtime tool" : v.utility ? "Tailwind" : "CSS Modules";
      return `<b style='color:#4ade80'>${pick}</b> is a good start. ${v.rsc ? "Avoid runtime CSS-in-JS here, because it does not work inside Server Components." : "Runtime CSS-in-JS would work, but it costs time in the browser."}`;
    }
  },
  exercises: [
    ["Why is the class missing?", "In Tailwind, `className={'bg-' + color + '-600'}` has no colour in production. Why?", "When does Tailwind look for classes?", "The build searches the files for complete class names, and this one never appears. Use a map with full names: `{ red: 'bg-red-600' }`."],
    ["Same list in twenty files", "A long list of utilities is repeated for each card. What do you do?", "What is the unit of reuse in React?", "Create a `Card` component. You need a new CSS class only if a component is not possible."],
    ["Convince or keep?", "A stable internal tool uses Emotion, and performance is fine. A colleague wants to rewrite it with Tailwind. What do you say?", "What does the user gain?", "Keep it. A rewrite costs weeks and gives users nothing. Use the new approach for new projects."]
  ],
  myths: [
    ["Tailwind is the same as inline styles.", "It supports hover, media queries and themes, and limits values to your design settings."],
    ["CSS Modules are a library in the browser.", "They are a build step. The browser receives normal CSS."],
    ["CSS-in-JS always slows the page.", "Runtime versions do work in the browser. Zero-runtime versions do it in the build."],
    ["One approach is the best for everyone.", "Server rendering, team and design system decide."],
    ["You must use only one approach for ever.", "Two can live together during a move, if their order is clear."]
  ],
  mistakes: [
    "Choosing by popularity.",
    "Building Tailwind class names from pieces.",
    "Creating styled components inside a render function.",
    "Rewriting a working app for a small gain."
  ],
  say: "All of these solve the same problems: names that clash, CSS nobody dares to delete, and styles far from their component. The difference is where styles live and when they're created. CSS Modules are normal CSS with names made unique in the build. They're simple and work everywhere. Tailwind uses small utility classes from the design settings. The CSS stays small and nobody invents names, but the markup gets busy. Runtime CSS-in-JS makes dynamic styles easy, but the browser has to create them, which costs JavaScript and render time, and it doesn't work inside Server Components. Zero-runtime tools keep the types and co-location and write a normal CSS file in the build. So for a new server-rendered app I'd choose between CSS Modules, Tailwind and a zero-runtime tool, depending on the team and whether we need typed variants. In every case I keep the design tokens as custom properties, so they don't depend on the tool. And I wouldn't rewrite a working app just to change the approach.",
  follow: [
    "Always name one cost of the option you recommend. It makes the rest believable.",
    ["How do you override a style in each approach?", "Offer variants or custom properties. Relying on the order of classes is fragile, and in Tailwind a helper such as tailwind-merge can resolve conflicts."],
    ["What is `@scope`?", "A CSS rule that limits styles to one part of the page. Check browser support for your users."],
    ["How do you stop unused CSS?", "Tailwind and zero-runtime tools create only what is used. With CSS Modules, deleting the component's file deletes its styles."],
    ["How would you move away from styled-components?", "Put new work in the new approach, convert components that render often, and keep tokens shared."]
  ],
  check: [
    ["What is the main difference between runtime and zero-runtime CSS-in-JS?", "When the CSS is created: in the browser while rendering, or in the build."],
    ["How do CSS Modules avoid clashes?", "The build gives every class a unique name."]
  ],
  quiz: [
    ["Why does runtime CSS-in-JS not work in Server Components?", "It depends on React Context and on code running in the browser."],
    ["How do you pass a free value, such as a percentage, to CSS?", "With a custom property in `style`."],
    ["Why must Tailwind class names be written in full?", "The build searches the source text for complete names."],
    ["What should not depend on the styling tool?", "The design tokens."]
  ],
  keys: [
    "Ask where styles live and when they are created.",
    "Server Components rule out runtime CSS-in-JS.",
    "Variants as classes, free values as custom properties.",
    "Tokens should outlive the tool."
  ],
  moreKeys: ["Name the cost of your choice.", "Don't rewrite a working app for style."],
  rule: "Choose for the project and the team, and let the build do the work instead of the browser.",
  portal: {
    good: [
      "CSS Modules: normal CSS, unique names. Tailwind: small CSS and shared choices, busy markup. Runtime CSS-in-JS: easy dynamic styles, but browser cost and no Server Components. Zero-runtime: typed styles, CSS made in the build.",
      "Use classes for variants and custom properties for free values.",
      "Decide by server rendering, team and design system. Keep tokens independent."
    ],
    code: { lang: "jsx", tags: ["styling", "architecture"], src: "// variant = class, free value = custom property\n<div className={styles.bar} style={{ '--done': percent + '%' }} />" }
  }
});
