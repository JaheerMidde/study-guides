registerGuide("use-client-bundle-bloat", {
  id: "use-client-bundle-bloat",
  track: "react",
  order: 33,
  level: "Hard",
  title: "A misplaced \"use client\" tripled the JS bundle and doubled the HTML size",
  concepts: ["react", "nextjs", "server-components", "bundle-size", "performance"],
  goal: "You will be able to explain what Server Components and Client Components are, what the \"use client\" line actually does, why putting it too high in the tree ships far more JavaScript, and why passing big props to a Client Component makes the HTML roughly twice as large.",
  expects: "The interviewer wants to see that you understand \"use client\" as a boundary, not a label for one file. Explain the two costs separately (more JavaScript, bigger HTML), show how you would find the bad boundary, and describe the fix: push the boundary down to small interactive leaves and pass only the data they need.",
  ask: [
    "What does \"use client\" do to the files a component imports?",
    "Why did the JavaScript bundle triple after one line was added to a layout?",
    "Why would the HTML size double when large props are passed to a Client Component?",
    "How do you find the bad boundary and move it?"
  ],
  words: [
    ["Server Component", "The default kind of component in the Next.js App Router. It runs only on the server, can read databases directly, and sends no JavaScript of its own to the browser."],
    ["Client Component", "A component that also runs in the browser so it can use state, effects and event handlers like `onClick`. Its code is shipped to the browser."],
    ["\"use client\"", "A line at the top of a file that marks a boundary. That file, and every module it imports, becomes client code that is shipped to the browser."],
    ["Client boundary", "The point in the tree where server code hands over to client code. Everything below an import from a \"use client\" file is client code."],
    ["RSC payload", "A compact description of the rendered Server Component tree that React sends to the browser alongside the HTML. It includes the props given to Client Components."],
    ["Serialisation", "Turning data into text so it can travel, like `JSON.stringify`. Props passed from a Server Component to a Client Component must be serialisable."],
    ["Bundle", "The JavaScript files the browser downloads. Bigger bundles take longer to download, parse and run, especially on slow phones."],
    ["children pattern", "Passing Server Components as `children` into a Client Component. The client wrapper renders them, but their code stays on the server."],
    ["Bundle analyzer", "A tool (for example `@next/bundle-analyzer`) that draws a map of what is inside each JavaScript chunk and how big it is."],
    ["server-only package", "Importing `server-only` in a file makes the build fail if that file is ever pulled into client code, protecting secrets and heavy code."],
    ["Leaf component", "A small component at the edge of the tree, like a button or a toggle. The ideal place for \"use client\"."],
    ["Hydration cost", "The work the browser does to make server HTML interactive. More Client Components means more hydration work."]
  ],
  like: [
    "A sticker that says 'pack everything from here down'",
    "Imagine moving house. A sticker on one box means 'take this box to the new flat'. Put it on the front door instead and the movers take the whole house, including the furniture you meant to leave behind.",
    [
      ["\"use client\" on a small button", "A sticker on one box: only that box travels to the browser."],
      ["\"use client\" on the root layout", "A sticker on the front door: every component and library under it is shipped."],
      ["Large props to a Client Component", "Writing the whole contents of the box on the label as well, so it is carried twice."],
      ["children pattern", "Putting a frame around furniture that stays put: the frame moves, the furniture does not."]
    ]
  ],
  flow: [
    "1. Compare bundle and HTML size before and after the change",
    "2. Open the bundle analyzer and find which big libraries became client code",
    "3. Find the \"use client\" that sits too high (layout, page or a big wrapper)",
    "4. Move it down to the small interactive part, pass server content as children",
    "5. Pass only the fields the client needs, and guard server code with `server-only`"
  ],
  who: ["boundary not label", "imports follow", "props are sent twice", "push to leaves", "children pattern"],
  read: "\"use client\" turns a file and everything it imports into browser code, and every prop crossing it is written into the page. Put it on the smallest interactive part, pass server content as children, and send only the data the browser really needs.",
  explain: [
    "Start with the two kinds of component. In the Next.js App Router, components are Server Components by default. They run on the server, can talk to the database, and their code never reaches the browser; only their HTML does. When a component needs interaction, such as state or an `onClick`, you write \"use client\" at the top of its file. That makes it a Client Component: its code is sent to the browser so it can run there.",
    "The surprise is that \"use client\" is not a label for one file. It is a boundary. Every module that file imports also becomes client code. So if someone adds \"use client\" to a layout because they wanted one small dropdown to work, every component the layout imports, plus their libraries (a markdown parser, a date library, a charts package), is now shipped to every visitor. That is how one line can triple a bundle.",
    "The HTML doubling has a different cause. When a Server Component renders a Client Component, the props it passes have to reach the browser so the client code can hydrate. React writes them into the RSC payload, which is embedded inside the HTML as script data. The visible HTML already contains the rendered product list, and the payload contains the same data again as props. Pass a 200-review product object to a client wrapper and the page carries it twice. The fixes match the causes: move \"use client\" down to the small interactive leaf, pass static content in as `children`, and give client components only the few fields they actually use."
  ],
  steps: [
    [
      "Measure both costs",
      "Run `next build` before and after the change and compare the First Load JS column for the route. Then save the page HTML (View Source or `curl`) and compare its size. Write both numbers down.",
      "Two separate numbers matter because they have two separate causes: code moving to the client, and data being serialised."
    ],
    [
      "Find what moved into the bundle",
      "Add `@next/bundle-analyzer`, build with `ANALYZE=true`, and look at the client chunks for the route. Large libraries that should only run on the server (markdown, syntax highlighting, date and validation libraries) are the clue.",
      "Then search the codebase for \"use client\" in layouts, pages and big wrapper components."
    ],
    [
      "Move the boundary down to the leaf",
      "Remove \"use client\" from the layout or page. Create a tiny file, for example `AddToCartButton.jsx` or `FilterToggle.jsx`, with \"use client\" and only the interactive code. Import that small component from the server layout.",
      "Why: the boundary should wrap only what needs the browser. Everything above it stays as zero-JavaScript Server Components."
    ],
    [
      "Use the children pattern for wrappers",
      "If a client wrapper (a collapsible panel, a modal, a theme provider) must surround server content, accept `children` and render them. The server passes `<Panel><ProductDetails /></Panel>`; `ProductDetails` stays a Server Component even though it sits inside a Client Component.",
      "A Client Component cannot import a Server Component, but it can receive one as children or as any other prop that holds JSX."
    ],
    [
      "Pass only the data the client needs",
      "Instead of `<ReviewsToggle product={product} />`, pass `<ReviewsToggle count={product.reviews.length} />`. Render the reviews themselves on the server. Each prop crossing the boundary is written into the payload, so smaller props mean smaller HTML.",
      "Watch for dates, class instances and functions too: they either fail to serialise or get converted in surprising ways."
    ],
    [
      "Add guardrails",
      "Import `server-only` in modules that must never reach the browser (database clients, secrets, heavy parsers). Add a bundle size budget in CI, for example with `size-limit`, so a future boundary mistake fails the build instead of reaching users.",
      "Review \"use client\" in pull requests as carefully as a new dependency."
    ]
  ],
  detail: {
    gives: "Pages where only small interactive islands ship JavaScript, the HTML carries each piece of data once, and slow phones load and respond faster.",
    not: "Server Components are not free: very large server-rendered pages still produce big HTML. The goal is to send each thing once, to the right place."
  },
  tables: [
    {
      at: 3,
      title: "Where the boundary sits and what it costs",
      head: ["\"use client\" placed on", "JavaScript shipped", "Typical outcome"],
      rows: [
        ["Root layout", "Every component and library on every page", "Bundle triples; hydration slow everywhere"],
        ["Page component", "The whole page tree", "Big route bundle; server-only libraries leak in"],
        ["Large wrapper (sidebar, product card)", "Wrapper plus everything it imports", "Often still too much"],
        ["Small leaf (button, toggle, input)", "Just that leaf", "The target"]
      ],
      note: "Moving the boundary down usually removes more JavaScript than any other single optimisation in an App Router project."
    },
    {
      at: 5,
      title: "Props across the boundary",
      head: ["You pass", "Written into the page", "Better"],
      rows: [
        ["`product` with 200 reviews", "About 10,000 characters", "`count={product.reviews.length}`"],
        ["Full user object", "Every field, including ones you did not show", "Just `name` and `avatarUrl`"],
        ["A function", "Build error (not serialisable)", "A Server Action, or define the handler on the client"]
      ],
      note: "Anything passed to a Client Component can be read in the page source, so never pass secrets as props."
    }
  ],
  more: {
    5: {
      how: "Measure how much text one prop adds to the page when it crosses the boundary:",
      lang: "js",
      code: "const product = {\n  id: 'p1', title: 'Laptop', price: 999,\n  reviews: Array.from({ length: 200 }, (_, i) => ({ id: i, text: 'Great laptop, fast and light.' })),\n};\nconsole.log('full product prop:', JSON.stringify(product).length, 'chars');\nconsole.log('just id and price:', JSON.stringify({ id: product.id, price: product.price }).length, 'chars');",
      out: "full product prop: 9942 chars\njust id and price: 23 chars",
      see: "Passing the whole object adds almost 10,000 characters to the page for a button that needed 23."
    }
  },
  staff: [
    "Once you're comfortable with the mechanics, set a team rule: \"use client\" is allowed only in files under a `components/client/` folder or in files that end with `.client.jsx`, which makes boundaries easy to spot in review.",
    "Add a CI budget per route for First Load JS and for HTML size. A one-line boundary mistake should fail the pipeline, not be found by users.",
    "Put shared providers (theme, query client, analytics) in one small `Providers` client component that takes `children`, and render it from the root layout. The layout itself stays a Server Component.",
    "Teach the payload cost explicitly. Many engineers know about bundle size but not that props are serialised into the HTML, so they pass whole database rows to client components."
  ],
  deeper: {
    titles: [
      "Naming conventions that make client boundaries visible",
      "Per-route budgets for JavaScript and HTML in CI",
      "A single Providers client component with children",
      "Teaching the hidden cost of serialised props"
    ],
    next: ["hydration-mismatch-production", "react-lazy-code-splitting", "lcp-38s-nextjs-pdp"]
  },
  practice: {
    title: "Boundary audit in five minutes",
    after: 2,
    points: [
      ["grep", "Search for \"use client\" in layout and page files. Each one is suspicious."],
      ["Analyzer", "Look for server-only libraries in client chunks."],
      ["View source", "Search the HTML for a long review text. If it appears twice, props are too big."]
    ]
  },
  senior: {
    layers: {
      title: "Diagnosing a bloated App Router page",
      head: ["Symptom", "Root cause", "Fix"],
      rows: [
        ["First Load JS tripled", "\"use client\" on a layout or page", "Move it to small interactive leaves"],
        ["Server libraries in client chunks", "Imported by a file below the boundary", "Keep them in Server Components; add `server-only`"],
        ["HTML roughly doubled", "Large props serialised into the RSC payload", "Pass only needed fields"],
        ["Wrapper needs state but wraps server content", "Content imported inside the client file", "Pass it as `children`"],
        ["Regression comes back", "No guardrail", "Route budgets in CI, boundary naming rule"]
      ],
      note: "Two costs, two causes: imports decide JavaScript size, props decide payload size."
    },
    groups: [
      [
        "What can cross the boundary",
        [
          ["Allowed", "Strings, numbers, booleans, plain objects and arrays, Dates, Promises, JSX (including Server Components) and Server Actions."],
          ["Not allowed", "Ordinary functions, class instances and anything with methods."]
        ]
      ]
    ],
    measure: [
      "First Load JS per route from `next build`, before and after.",
      "HTML transfer size and Total Blocking Time on a mid-range phone."
    ],
    code: {
      lang: "js",
      src: "const before = 312;\nconst after = 104;\nconsole.log('First Load JS:', before, 'kB ->', after, 'kB', '(' + Math.round((1 - after / before) * 100) + '% smaller)');",
      see: "`First Load JS: 312 kB -> 104 kB (67% smaller)`. A typical result of moving one boundary down."
    },
    add: "A senior answer separates the two costs, finds the boundary with the analyzer, moves it to leaves, uses the children pattern for wrappers, trims props, and adds budgets and `server-only` so the mistake cannot return."
  },
  sources: [
    ["React Docs: 'use client' directive", "https://react.dev/reference/rsc/use-client"],
    ["Next.js Docs: Server and Client Components", "https://nextjs.org/docs/app/getting-started/server-and-client-components"],
    ["Next.js Docs: Package Bundling and @next/bundle-analyzer", "https://nextjs.org/docs/app/guides/package-bundling"]
  ],
  code: `// app/products/[id]/page.jsx — stays a Server Component (no "use client")
import { getProduct } from '@/lib/db';          // server-only code
import { Markdown } from '@/components/Markdown'; // heavy parser, stays on the server
import { Collapsible } from '@/components/Collapsible.client';
import { AddToCart } from '@/components/AddToCart.client';

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  return (
    <main>
      <h1>{product.title}</h1>
      {/* Client leaf gets only the two fields it needs */}
      <AddToCart id={product.id} price={product.price} />

      {/* Client wrapper, server content passed in as children */}
      <Collapsible label={\`Reviews (\${product.reviews.length})\`}>
        {product.reviews.map((r) => (
          <Markdown key={r.id} text={r.text} />
        ))}
      </Collapsible>
    </main>
  );
}

// components/Collapsible.client.jsx
'use client';
import { useState } from 'react';

export function Collapsible({ label, children }) {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <button onClick={() => setOpen(!open)}>{label}</button>
      {open && children}
    </section>
  );
}`,
  walk: [
    "The page has no \"use client\", so it, `getProduct` and the heavy `Markdown` parser all stay on the server and ship no JavaScript.",
    "`AddToCart` is a client leaf that receives just `id` and `price`, so only 2 small values are serialised into the page.",
    "`Collapsible` needs state, so its file has \"use client\". It renders `children`, which are server-rendered reviews, so the markdown parser is never sent to the browser.",
    "The `.client.jsx` naming makes every boundary obvious in code review."
  ],
  blocks: {
    main: ["jsx", "Server page with small client leaves and the children pattern"],
    intro: "Compare the mistake with the fix side by side:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "The one-line mistake",
        src: "// app/layout.jsx\n'use client'; // added so one dropdown could use useState\nimport { Header } from './Header';     // now client code\nimport { Markdown } from './Markdown'; // whole parser now in every bundle\nimport { Footer } from './Footer';     // now client code\n\nexport default function RootLayout({ children }) {\n  return <html><body><Header />{children}<Footer /></body></html>;\n}",
        notes: [
          "Fix: delete the line, move the dropdown into `Dropdown.client.jsx`, and import that from the server Header."
        ]
      },
      {
        lang: "js",
        title: "How big is that prop?",
        src: "const product = {\n  id: 'p1', title: 'Laptop', price: 999,\n  reviews: Array.from({ length: 200 }, (_, i) => ({ id: i, text: 'Great laptop, fast and light.' })),\n};\n// Everything passed to a Client Component is serialised into the page\nconsole.log('full product prop:', JSON.stringify(product).length, 'chars');\nconsole.log('just id and price:', JSON.stringify({ id: product.id, price: product.price }).length, 'chars');",
        out: "full product prop: 9942 chars\njust id and price: 23 chars",
        notes: [
          "The visible HTML already shows the reviews. Passing them as props adds the same text again in the payload."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "level", label: "Boundary at (0 = leaf, 1 = card, 2 = page, 3 = root layout)", min: 0, max: 3, value: 3 },
      { id: "props", label: "Prop size passed to client (0 = needed fields, 1 = whole object)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const js = [40, 95, 210, 320][v.level];
      const html = v.props ? 180 : 95;
      const ok = v.level === 0 && v.props === 0;
      return `<b style='color:${ok ? '#4ade80' : '#f87171'}'>About ${js} kB of JavaScript</b> and <b>${html} kB of HTML</b> for this route.<br>` +
        (ok ? 'Only the button ships code, and each piece of data travels once.' : 'Move the boundary down and pass fewer props to shrink both numbers.');
    }
  },
  exercises: [
    [
      "Why did the bundle grow?",
      "A teammate added \"use client\" to `app/layout.jsx` so a theme toggle could use `useState`. First Load JS went from 100 kB to 300 kB. Explain why.",
      "What happens to the layout's imports?",
      "Every module the layout imports became client code, including header, footer and their libraries. Move the toggle into its own small client file and keep the layout a Server Component."
    ],
    [
      "Keep server content inside a client wrapper",
      "A `Modal` needs state, but its contents are a heavy server-rendered terms page. How do you avoid shipping the terms page code?",
      "Can a client component receive a server component?",
      "Yes, as `children`: render `<Modal><Terms /></Modal>` from a Server Component. `Terms` stays on the server."
    ],
    [
      "Spot the payload bloat",
      "View Source shows every product description twice. What is the likely cause?",
      "Where else do props go?",
      "The descriptions are passed as props to a Client Component, so they appear in the HTML and again in the RSC payload. Pass only what the client needs."
    ]
  ],
  myths: [
    ["\"use client\" only affects the file it is written in.", "It affects that file and every module it imports, which all become client code."],
    ["Client Components are not rendered on the server.", "They are still rendered to HTML on the server for the first load; they also ship JavaScript and hydrate."],
    ["A Client Component can never contain a Server Component.", "It cannot import one, but it can receive one as `children` or another JSX prop."],
    ["Props to Client Components are free.", "They are serialised into the page, so large props make the HTML bigger."],
    ["Adding \"use client\" high up is a safe quick fix.", "It is the fastest way to ship far more JavaScript than you intended."]
  ],
  mistakes: [
    "Adding \"use client\" to a layout or page to make one hook work.",
    "Passing entire database records to client components.",
    "Importing a server-only library inside a client file.",
    "Making a wrapper a client component and importing its content instead of passing children.",
    "Having no bundle size check in CI."
  ],
  say: "In the App Router, components are Server Components by default and ship no JavaScript. \"use client\" marks a boundary: that file and everything it imports become client code. So putting it on a layout turns the header, footer and all their libraries into browser code, which is how one line can triple the bundle. The HTML doubling is a separate cost: props passed to Client Components are serialised into the RSC payload inside the HTML, so a big product object appears once as rendered HTML and again as props. I measure both with next build and the page source, find the boundary with the bundle analyzer, move \"use client\" down to small interactive leaves, pass server content into client wrappers as children, and give client components only the fields they need. Then I add server-only imports and per-route bundle budgets in CI so it cannot regress.",
  follow: [
    "A neat summary: imports decide how much JavaScript ships, props decide how much data is written into the page.",
    ["Are Client Components rendered on the server?", "Yes, for the initial HTML. The difference is that their code also ships and hydrates in the browser."],
    ["What can you pass from a Server Component to a Client Component?", "Serialisable values: strings, numbers, plain objects, arrays, Dates, Promises, JSX and Server Actions. Not plain functions or class instances."],
    ["What does importing server-only do?", "It makes the build fail if that module ends up in client code, protecting secrets and heavy dependencies."],
    ["How do you share a context provider without making the layout a client component?", "Create a small `Providers` client component that takes children and render it from the server layout."]
  ],
  check: [
    ["What happens to modules imported by a \"use client\" file?", "They become client code and are shipped to the browser."],
    ["Why can large props to a Client Component increase HTML size?", "They are serialised into the RSC payload embedded in the HTML, alongside the rendered markup."]
  ],
  quiz: [
    ["How can a Client Component display a Server Component?", "By receiving it as `children` (or another JSX prop)."],
    ["Which package makes the build fail if server code reaches the client?", "`server-only`."],
    ["Which tool shows what is inside each JavaScript chunk?", "A bundle analyzer, such as `@next/bundle-analyzer`."],
    ["Where is the ideal place for \"use client\"?", "On the smallest interactive leaf component."]
  ],
  keys: [
    "\"use client\" is a boundary: the file and all its imports ship to the browser.",
    "Props crossing the boundary are written into the page, so keep them small.",
    "Push the boundary down to leaves and pass server content as children.",
    "Guard with server-only and per-route bundle budgets."
  ],
  moreKeys: [
    "Client Components still render HTML on the server; they additionally ship and hydrate.",
    "Never pass secrets as props, since they can be read in the page source."
  ],
  rule: "Mark the leaf, not the trunk, and pass only what the leaf needs.",
  portal: {
    good: [
      "\"use client\" makes a file and all its imports client code; high placement ships whole trees and libraries.",
      "Props are serialised into the RSC payload, so pass minimal fields; use the children pattern and server-only guards."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "nextjs", "server-components"],
      src: "<Collapsible label=\"Reviews\">\n  <ServerReviews id={id} />\n</Collapsible>"
    }
  }
});
