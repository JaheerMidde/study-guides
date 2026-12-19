registerGuide("server-vs-client-components", {
  id: "server-vs-client-components",
  track: "modern-react",
  order: 5,
  level: "Medium",
  title: "Server Components vs Client Components: the mental model",
  replacesTitle: "Server or Client Component: how do you decide?",
  concepts: ["react", "server-components", "client-components", "nextjs", "architecture"],
  goal: "You will be able to explain, in plain words, where each kind of component runs, what each one can and cannot do, how they fit together in one tree, and how to decide quickly which one a new component should be.",
  expects: "The interviewer wants a clear mental model rather than framework trivia. Explain that Server Components run only on the server and send no JavaScript, Client Components add interactivity in the browser, and that the decision comes down to one question: does this component need the browser?",
  ask: [
    "Where does a Server Component run, and what does it send to the browser?",
    "What can a Client Component do that a Server Component cannot?",
    "Can a Client Component render a Server Component?",
    "How do you decide which kind a new component should be?"
  ],
  words: [
    ["Server Component", "A component that runs only on the server. It can read files and databases directly, and the browser receives only its rendered result, never its code."],
    ["Client Component", "A component whose code is also sent to the browser, so it can use state, effects, event handlers and browser APIs. It is marked with \"use client\" at the top of its file (or imported by such a file)."],
    ["\"use client\"", "The line that marks where client code starts. That file and everything it imports run in the browser too."],
    ["Interactivity", "Anything that responds to the user after the page loads: clicks, typing, toggles, animations driven by state."],
    ["Browser API", "Features only the browser has, such as `window`, `localStorage`, `navigator` or `IntersectionObserver`."],
    ["Serialisable props", "Props that can be turned into text to travel from server to browser: strings, numbers, plain objects and arrays, dates, promises and JSX. Plain functions cannot."],
    ["Composition", "Building components from other components. Server Components can be passed into Client Components as `children`."],
    ["Bundle", "The JavaScript the browser downloads. Server Components add nothing to it."],
    ["Hydration", "React in the browser attaching event handlers to server HTML. Only Client Components need it."],
    ["Server Action", "A server function (\"use server\") that Client Components can call, for example when a form is submitted."],
    ["Secret", "A value such as an API key that must never reach the browser. Safe to use inside Server Components."],
    ["Default", "In the Next.js App Router, every component is a Server Component unless it is marked or imported as client code."]
  ],
  like: [
    "A restaurant kitchen and the dining room",
    "The kitchen (server) has the fridge, the knives and the recipes. Diners never see it; they only get the finished plate. The dining room (browser) is where people interact: they pour water, add salt, ask for the bill. You do not move the whole kitchen into the dining room just so someone can add salt.",
    [
      ["Server Component", "Cooking in the kitchen: ingredients and recipes stay there, only the plate goes out."],
      ["Client Component", "A salt shaker on the table: small, interactive, used by the diner."],
      ["\"use client\" too high", "Moving the entire kitchen into the dining room."],
      ["children pattern", "A serving tray (client) carrying food cooked in the kitchen (server)."]
    ]
  ],
  flow: [
    "1. Start every component as a Server Component (the default)",
    "2. Ask: does it need state, effects, event handlers or browser APIs?",
    "3. If yes, make only that small piece a Client Component",
    "4. Pass server-rendered content into client wrappers as children",
    "5. Keep data loading and secrets on the server; pass only small, serialisable props"
  ],
  who: ["runs where", "needs the browser?", "small client leaves", "children pattern", "serialisable props"],
  read: "Server Components run only on the server, can load data and use secrets, and ship no JavaScript. Client Components run in the browser too and add interactivity. Default to server, and make only the parts that need the browser into small Client Components.",
  explain: [
    "In the Next.js App Router and other React Server Components frameworks, there are two kinds of component. Server Components run only on the server. They can be async, load data straight from a database, read files and use secret keys, and the browser receives only the result. Their code, and the libraries they use, never reach the browser. That is why a page made mostly of Server Components loads quickly: there is very little JavaScript to download.",
    "Client Components are the React you already know. Their code is sent to the browser so they can use `useState`, `useEffect`, `onClick`, `window` and so on. They still render to HTML on the server for the first load, then hydrate in the browser. You mark a file with \"use client\", and from that point down in the import chain everything is client code. So the decision is simple: if a component needs to respond to the user or use a browser feature, it must be a Client Component; otherwise leave it as a Server Component.",
    "The two kinds fit together in one tree. A Server Component can render Client Components and pass them props, as long as the props are serialisable (plain data, not functions). A Client Component cannot import a Server Component, but it can receive one as `children` or as another prop holding JSX. That lets you write, for example, a client `<Tabs>` that switches between panels whose content was rendered on the server. A good habit is to keep Client Components small and near the leaves of the tree: a like button, a search box, a carousel."
  ],
  steps: [
    [
      "Default to Server Components",
      "Write new components without \"use client\". Load their data directly with `await`. Only add \"use client\" when the component actually needs the browser.",
      "Why: every Server Component you keep is JavaScript the user does not have to download."
    ],
    [
      "Apply the 'needs the browser' test",
      "Mark a component as client only if it uses state (`useState`, `useReducer`), effects (`useEffect`), event handlers (`onClick`, `onChange`), browser APIs (`window`, `localStorage`) or a library that does.",
      "If none apply, it stays on the server, even if it is large."
    ],
    [
      "Extract the interactive part",
      "If a big product card needs one Add to Cart button, keep the card as a Server Component and move only the button into `AddToCartButton.jsx` with \"use client\".",
      "This is the most useful habit: the client part becomes a small island in a server page."
    ],
    [
      "Use the children pattern for client wrappers",
      "A Client Component like `Accordion` can accept `children`. The Server Component writes `<Accordion><ProductSpecs /></Accordion>`, and `ProductSpecs` stays server-rendered.",
      "Client Components cannot import Server Components, but they can display them when they are passed in."
    ],
    [
      "Pass small, serialisable props",
      "From server to client, pass plain data like ids, strings and small objects. Do not pass functions (use Server Actions for server work) or huge objects (they are written into the page).",
      "Never pass secrets as props; anything given to a Client Component can be seen in the browser."
    ],
    [
      "Protect server-only code",
      "Add `import 'server-only'` to modules with database access or secrets. If one is ever imported into client code by mistake, the build fails.",
      "This turns a security mistake into a build error."
    ]
  ],
  detail: {
    gives: "Pages that ship much less JavaScript, keep data loading and secrets on the server, and still have all the interactivity users need.",
    not: "Server Components do not replace Client Components. Anything interactive still needs the browser; the skill is choosing the smallest client piece."
  },
  tables: [
    {
      at: 2,
      title: "What each kind can do",
      head: ["Capability", "Server Component", "Client Component"],
      rows: [
        ["`async` component and direct database access", "Yes", "No"],
        ["Use secrets such as API keys", "Yes", "No (would leak)"],
        ["useState, useEffect, event handlers", "No", "Yes"],
        ["Browser APIs (window, localStorage)", "No", "Yes"],
        ["Ships its code to the browser", "No", "Yes"],
        ["Rendered to HTML on the first load", "Yes", "Yes"]
      ],
      note: "The last row surprises people: Client Components also render on the server first, then hydrate."
    },
    {
      at: 4,
      title: "Who can render whom",
      head: ["Parent", "Child", "Allowed?"],
      rows: [
        ["Server Component", "Client Component (by import)", "Yes"],
        ["Server Component", "Server Component", "Yes"],
        ["Client Component", "Client Component", "Yes"],
        ["Client Component", "Server Component by import", "No (it would become client code)"],
        ["Client Component", "Server Component passed as children", "Yes"]
      ],
      note: "When in doubt, pass server content as children."
    }
  ],
  more: {
    2: {
      how: "The decision rule as a tiny function:",
      lang: "js",
      code: "function decide(needs) {\n  const browserOnly = ['state', 'effects', 'onClick', 'browser APIs'];\n  return needs.some((n) => browserOnly.includes(n)) ? 'Client Component' : 'Server Component';\n}\nconsole.log('product description:', decide(['database']));\nconsole.log('add to cart button:', decide(['onClick', 'state']));\nconsole.log('markdown article:', decide(['big library']));",
      out: "product description: Server Component\nadd to cart button: Client Component\nmarkdown article: Server Component",
      see: "A big library is a reason to stay on the server, not to move to the client."
    }
  },
  staff: [
    "Once you're comfortable with the model, set team conventions: client files in a predictable place or with a `.client.jsx` suffix, so boundaries are visible in code review.",
    "Think about data flow as well as interactivity: load data in Server Components close to where it is shown, and pass promises to Client Components that need streaming data.",
    "Keep providers (theme, query client) in one small client `Providers` component that takes children, so the root layout stays a Server Component.",
    "Explain the security angle: Server Components and Server Actions are part of your server's attack surface. Validate inputs in actions and never pass secrets across the boundary."
  ],
  deeper: {
    titles: [
      "Conventions that make client boundaries visible",
      "Loading data near where it is shown",
      "A single client Providers component",
      "Security across the server and client boundary"
    ],
    next: ["use-client-bundle-bloat", "use-hook-suspense", "react19-forms-actions"]
  },
  practice: {
    title: "Classify five components",
    after: 2,
    points: [
      ["Product title and description", "Server."],
      ["Image carousel with swipe", "Client."],
      ["Reviews list from the database", "Server; the 'show more' button inside it is client."]
    ]
  },
  senior: {
    layers: {
      title: "Common confusions",
      head: ["Confusion", "Reality", "Practical rule"],
      rows: [
        ["Client Components do not render on the server", "They render HTML on the server, then hydrate", "Client means 'also runs in the browser'"],
        ["\"use client\" affects one file", "It affects that file and all its imports", "Put it on small leaves"],
        ["A client wrapper forces its contents to the client", "Not if contents are passed as children", "Use the children pattern"],
        ["Functions can be passed as props from server", "Not serialisable", "Use Server Actions"],
        ["Server Components are always better", "They cannot handle interaction", "Pick the smallest client piece needed"]
      ],
      note: "One question decides it: does this exact component need the browser?"
    },
    groups: [
      [
        "Signs you need a Client Component",
        [
          ["Hooks", "useState, useEffect, useRef for DOM, custom hooks using these."],
          ["Events and browser", "onClick, onChange, window, localStorage, IntersectionObserver."]
        ]
      ]
    ],
    measure: [
      "First Load JS per route from `next build`.",
      "Number of \"use client\" files and their position in the tree."
    ],
    code: {
      lang: "js",
      src: "const components = ['Header', 'ProductInfo', 'Reviews', 'AddToCart', 'SearchBox'];\nconst client = ['AddToCart', 'SearchBox'];\nconsole.log('server:', components.length - client.length, '| client:', client.length);",
      see: "`server: 3 | client: 2`. A healthy page is mostly server components with a few small client islands."
    },
    add: "A strong answer explains where each kind runs, what each can do, the 'needs the browser' test, small client leaves, the children pattern, serialisable props, and server-only protection for secrets."
  },
  sources: [
    ["React Docs: Server Components", "https://react.dev/reference/rsc/server-components"],
    ["React Docs: 'use client'", "https://react.dev/reference/rsc/use-client"],
    ["Next.js Docs: Server and Client Components", "https://nextjs.org/docs/app/getting-started/server-and-client-components"]
  ],
  code: `// app/products/[id]/page.jsx — Server Component (the default)
import 'server-only';
import { db } from '@/lib/db';                  // database access: server only
import { AddToCartButton } from './AddToCartButton';
import { Accordion } from './Accordion';

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await db.product.find(id);    // no API route needed

  return (
    <main>
      <h1>{product.title}</h1>
      <p>{product.description}</p>

      {/* Small client island: only id and price cross the boundary */}
      <AddToCartButton id={product.id} price={product.price} />

      {/* Client wrapper, server content passed as children */}
      <Accordion title="Specifications">
        <ul>{product.specs.map((s) => <li key={s.name}>{s.name}: {s.value}</li>)}</ul>
      </Accordion>
    </main>
  );
}

// app/products/[id]/AddToCartButton.jsx
'use client';
import { useState } from 'react';

export function AddToCartButton({ id, price }) {
  const [added, setAdded] = useState(false);     // state: needs the browser
  return (
    <button onClick={() => setAdded(true)}>
      {added ? 'Added' : \`Add to cart · $\${price}\`}
    </button>
  );
}

// app/products/[id]/Accordion.jsx
'use client';
import { useState } from 'react';

export function Accordion({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <button onClick={() => setOpen(!open)}>{title}</button>
      {open && children}
    </section>
  );
}`,
  walk: [
    "The page is a Server Component: it reads the database directly and none of its code is sent to the browser.",
    "`AddToCartButton` uses state and onClick, so it is a Client Component. It receives just `id` and `price`.",
    "`Accordion` is a client wrapper that receives the specifications list as `children`. The list stays server-rendered.",
    "`import 'server-only'` makes the build fail if this database code is ever pulled into a Client Component."
  ],
  blocks: {
    main: ["jsx", "Server page with a small client button and a client wrapper using children"],
    intro: "The decision rule you can say out loud in an interview, as code:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Does it need the browser?",
        src: "function decide(needs) {\n  const browserOnly = ['state', 'effects', 'onClick', 'browser APIs'];\n  return needs.some((n) => browserOnly.includes(n)) ? 'Client Component' : 'Server Component';\n}\nconsole.log('product description:', decide(['database']));\nconsole.log('add to cart button:', decide(['onClick', 'state']));\nconsole.log('markdown article:', decide(['big library']));",
        out: "product description: Server Component\nadd to cart button: Client Component\nmarkdown article: Server Component",
        notes: [
          "Heavy libraries are a reason to keep a component on the server, so their code never ships."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "state", label: "Uses state or effects (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "events", label: "Uses onClick / onChange (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "db", label: "Reads the database or secrets (0 = no, 1 = yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const needsBrowser = v.state || v.events;
      if (needsBrowser && v.db) {
        return "<b style='color:#facc15'>Split it.</b> Load data in a Server Component, and move the interactive part into a small Client Component that receives plain props.";
      }
      if (needsBrowser) return "<b style='color:#60a5fa'>Client Component.</b> Add \"use client\" to this small file only.";
      return "<b style='color:#4ade80'>Server Component.</b> No \"use client\" needed; zero JavaScript shipped for it.";
    }
  },
  exercises: [
    [
      "Classify it",
      "A component shows a blog post rendered from markdown with a big parsing library, and has no interaction. Which kind?",
      "Does it need the browser?",
      "Server Component. It needs no browser features, and keeping it on the server means the parsing library is never downloaded."
    ],
    [
      "Fix the import",
      "A Client Component `Tabs` imports `ServerStats`, a component that queries the database. What goes wrong and how do you fix it?",
      "What happens to imports of a client file?",
      "`ServerStats` would become client code and cannot query the database. Have the server parent render `<Tabs stats={<ServerStats />} />` or pass it as children."
    ],
    [
      "Passing a function",
      "A Server Component passes `onSave={saveToDb}` to a Client Component. Why does it fail, and what should you use?",
      "Can functions be serialised?",
      "Plain functions cannot cross the boundary. Mark `saveToDb` as a Server Action with \"use server\" and pass that, or call it from a form action."
    ]
  ],
  myths: [
    ["Client Components only render in the browser.", "They render HTML on the server for the first load too, then hydrate."],
    ["Server Components are a replacement for Client Components.", "They work together; interaction still needs Client Components."],
    ["A Client Component can never show server-rendered content.", "It can, when that content is passed in as children or another JSX prop."],
    ["Large components should be Client Components.", "Size does not matter; the only question is whether they need the browser."],
    ["Props passed to Client Components are private.", "They are visible in the browser; never pass secrets."]
  ],
  mistakes: [
    "Adding \"use client\" to pages or layouts by default.",
    "Importing Server Components inside client files.",
    "Passing plain functions or huge objects as props across the boundary.",
    "Putting API keys in components that might become client code.",
    "Making a whole card a Client Component for one button."
  ],
  say: "Server Components run only on the server: they can be async, read databases and secrets directly, and the browser gets only their output, so they add no JavaScript. Client Components are the React I already know: their code ships to the browser so they can use state, effects, event handlers and browser APIs; they still render HTML on the server first, then hydrate. I default to Server Components and ask one question for each component: does it need the browser? If yes, I make only that small piece a Client Component with \"use client\", remembering that everything it imports becomes client code too. Server Components can render Client Components with serialisable props, and Client Components can display server content passed as children. I keep data and secrets on the server, use Server Actions instead of passing functions, and protect server modules with server-only.",
  follow: [
    "Close with the single test: does this exact component need the browser?",
    ["Can a Server Component use context?", "No. Context needs a client provider; put the provider in a small client component and read context in Client Components."],
    ["How does a Client Component trigger server work?", "By calling a Server Action, for example as a form action."],
    ["Where do third-party components without \"use client\" go?", "If they use hooks, wrap them in your own small client file that re-exports them."],
    ["Do Server Components re-render on the client?", "They re-render on the server when you navigate or refresh; the browser receives new output, not their code."]
  ],
  check: [
    ["Does a Server Component send its code to the browser?", "No, only its rendered output."],
    ["What single question decides if a component should be a Client Component?", "Does it need the browser (state, effects, event handlers or browser APIs)?"]
  ],
  quiz: [
    ["Can a Client Component import a Server Component?", "No, but it can receive one as children or a JSX prop."],
    ["Do Client Components render on the server?", "Yes, for the initial HTML, then they hydrate in the browser."],
    ["What should you use instead of passing a function from server to client?", "A Server Action."],
    ["What does `import 'server-only'` do?", "Fails the build if that module ends up in client code."]
  ],
  keys: [
    "Server Components: run on the server, load data, use secrets, ship no JavaScript.",
    "Client Components: also run in the browser for state, events and browser APIs.",
    "Default to server; make only small interactive leaves client.",
    "Pass server content to client wrappers as children; pass only small, serialisable props."
  ],
  moreKeys: [
    "\"use client\" affects the file and everything it imports.",
    "Protect server code with server-only; never pass secrets as props."
  ],
  rule: "Server by default; client only where the user touches it.",
  portal: {
    good: [
      "Server Components run only on the server (data, secrets, zero JS); Client Components add state, events and browser APIs.",
      "Default to server, keep client leaves small, pass server content as children, and only serialisable props cross."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "server-components", "nextjs"],
      src: "<Accordion title=\"Specs\">\n  <ServerSpecs id={id} />\n</Accordion>"
    }
  }
});
