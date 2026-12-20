registerGuide("use-hook-suspense", {
  id: "use-hook-suspense",
  track: "modern-react",
  order: 3,
  level: "Medium",
  title: "The use() hook, Suspense data fetching and streaming",
  concepts: ["react", "use", "suspense", "streaming", "data fetching"],
  goal: "You will be able to explain what `use()` does when you give it a promise, how `<Suspense>` shows a fallback while data loads, how errors reach an error boundary, and how a server can stream the fast parts of a page first and the slow parts later.",
  verified: "2026-12-20",
  expects: "The interviewer wants to know that you understand the idea of suspending: a component says 'I am not ready yet', and React shows the nearest fallback instead. Explain it in plain words, show the one big rule (the promise must be stable, not created on every render), and connect it to streaming.",
  ask: [
    "What happens when a component calls `use(promise)` and the promise is still pending?",
    "Why does creating the promise inside a client component cause an endless loading state?",
    "How do you handle errors from a promise read with `use()`?",
    "How do Suspense boundaries let the server stream a page in pieces?"
  ],
  words: [
    ["Promise", "A JavaScript object for a value that will arrive later, such as the result of a network request. It is pending, then fulfilled or rejected."],
    ["use()", "A React API that reads the value of a promise (or a context). If the promise is not ready, the component suspends."],
    ["Suspend", "A component telling React 'I cannot render yet'. React pauses it and shows the nearest Suspense fallback instead."],
    ["Suspense boundary", "`<Suspense fallback={<Spinner />}>...</Suspense>`: a wrapper that shows the fallback while anything inside is suspended."],
    ["Fallback", "What a Suspense boundary shows while waiting, usually a skeleton or spinner."],
    ["Error boundary", "A component that catches errors from its children and shows an error screen. A rejected promise read with `use()` goes here."],
    ["Stable promise", "The same promise object on every render, for example created once on the server or stored in a cache, rather than a new one each time."],
    ["Streaming", "The server sends HTML in pieces: the page shell and fast parts first, then each slow section when its data is ready."],
    ["Server Component", "A component that runs on the server. It can start a data request and pass the promise to a Client Component."],
    ["Waterfall", "Requests that start one after another because each component only starts loading after its parent finished."],
    ["Skeleton", "A grey placeholder shaped like the content that will appear, which avoids layout jumps."],
    ["Context with use()", "`use(ThemeContext)` reads context like `useContext`, but can be called inside `if` statements and loops."]
  ],
  like: [
    "A restaurant that brings dishes as they are ready",
    "Instead of waiting until every dish is cooked and bringing them all at once, the waiter brings the bread straight away, then the soup, then the main course. Each empty plate on the table has a small card saying 'coming soon'.",
    [
      ["use(promise)", "A dish saying 'I am not ready yet'."],
      ["Suspense fallback", "The 'coming soon' card in that place on the table."],
      ["Streaming", "The waiter bringing each dish as soon as it is ready."],
      ["Error boundary", "The waiter explaining that the kitchen ran out of that dish."]
    ]
  ],
  flow: [
    "Start the data request early (in a Server Component or a cache)",
    "Pass the promise down to the component that needs the data",
    "That component calls `use(promise)`; if pending, it suspends",
    "The nearest `<Suspense>` shows its fallback; the rest of the page renders",
    "When the promise resolves, React renders the real content (streamed from the server if SSR)"
  ],
  who: ["use(promise)", "suspend", "Suspense fallback", "stable promise", "streaming"],
  read: "Start the request early, pass the promise down, and read it with `use()` inside a `<Suspense>` boundary. While it is pending, React shows the fallback and renders everything else; errors go to the nearest error boundary. On the server, each boundary can stream in when its data is ready.",
  explain: [
    "Before Suspense, every component that loaded data needed its own loading state: `const [data, setData] = useState(null)`, a `useEffect` to fetch, and `if (!data) return <Spinner />`. That is a lot of repeated code, and it often creates waterfalls because a child only starts fetching after its parent has finished. React's newer model is simpler. A component reads data with `use(promise)`. If the promise is ready, it gets the value. If not, the component suspends, which means React stops rendering it and shows the nearest `<Suspense>` fallback instead.",
    "There is one rule that trips everyone up: the promise must be stable. If a Client Component does `use(fetch('/api/user').then(r => r.json()))`, a new promise is created on every render. It suspends, React tries again later, which creates another new promise, and the component never finishes. The fix is to create the promise somewhere that does not re-run on every render: in a Server Component (which then passes it to a Client Component as a prop), in a framework loader, or in a cache that returns the same promise for the same key. Libraries like TanStack Query handle this for you.",
    "Suspense also makes streaming possible. When React renders on the server, it sends the HTML for everything that is ready, with the fallback HTML in place of anything still suspended. When a slow piece of data arrives, the server sends that section's HTML in the same response, and React swaps it in. So the page header and product title can appear immediately while reviews stream in later. If a promise rejects, `use()` throws the error to the nearest error boundary, so you wrap risky sections in both an error boundary and a Suspense boundary."
  ],
  steps: [
    [
      "Start the request as early and as high as possible",
      "In a Server Component (or route loader), call `const reviewsPromise = getReviews(id)` without `await`. Starting it early means it loads in parallel with everything else.",
      "Why: the earlier a request starts, the sooner it finishes, and you avoid waterfalls."
    ],
    [
      "Pass the promise down as a prop",
      "Render `<Reviews reviewsPromise={reviewsPromise} />`. Promises can be passed from Server Components to Client Components, and React serialises them for you.",
      "The component that needs the data reads it; the components above do not have to wait."
    ],
    [
      "Read it with use() inside Suspense",
      "In `Reviews`, write `const reviews = use(reviewsPromise)`. Wrap it where it is rendered: `<Suspense fallback={<ReviewsSkeleton />}><Reviews ... /></Suspense>`.",
      "`use()` can be called inside `if` statements and loops, unlike other hooks, but not inside try/catch."
    ],
    [
      "Add an error boundary for rejected promises",
      "Wrap the same section in an error boundary (for example `react-error-boundary`, or `error.js` in Next.js). If the promise rejects, the boundary shows 'Could not load reviews' instead of breaking the whole page.",
      "Place error and Suspense boundaries around independent sections so one failure or slow request does not affect the rest."
    ],
    [
      "Choose boundary positions carefully",
      "Put boundaries around sections that load independently: reviews, recommendations, comments. Avoid one giant boundary around the page (everything waits for the slowest part) and avoid dozens of tiny ones (the page pops in piece by piece).",
      "Use skeletons the same size as the final content to avoid layout shift."
    ],
    [
      "Never create the promise during a client render",
      "If you must start a request in a Client Component, use a library or a cache that returns the same promise for the same key, or start it in an event handler and store it in state. Do not call `use(fetchSomething())` directly in render.",
      "A quick check: would this line create a new promise every time the component renders? If yes, move it."
    ]
  ],
  detail: {
    gives: "Less loading-state code, requests that start in parallel, pages whose fast parts appear immediately, and errors contained to the section that failed.",
    not: "`use()` is not a data-fetching library. It does not cache, retry or refresh data. You still need a framework, a cache or a library for that."
  },
  tables: [
    {
      at: 3,
      title: "Old pattern versus use() with Suspense",
      head: ["Concern", "useEffect + useState", "use() + Suspense"],
      rows: [
        ["Loading state", "Written in every component", "One fallback per boundary"],
        ["When the request starts", "After the component renders (often a waterfall)", "Early, before rendering, passed down"],
        ["Error handling", "Manual error state in each component", "Nearest error boundary"],
        ["Server streaming", "Not possible", "Each boundary streams when ready"]
      ],
      note: "The biggest win is usually starting requests earlier, not the shorter code."
    },
    {
      at: 6,
      title: "Where the promise comes from",
      head: ["Source", "Stable?", "OK with use()?"],
      rows: [
        ["Created in a Server Component and passed as a prop", "Yes", "Yes"],
        ["Returned by a cache or library for the same key", "Yes", "Yes"],
        ["`use(fetch(...))` written directly in a Client Component", "No, new each render", "No, endless suspense"],
        ["Created in an event handler and stored in state", "Yes", "Yes"]
      ],
      note: "React warns in development when a component suspends on an uncached promise."
    }
  ],
  more: {
    6: {
      how: "See the difference between a cached promise and one created on every render:",
      lang: "js",
      code: "const cache = new Map();\nfunction getUser(id) {\n  if (!cache.has(id)) cache.set(id, Promise.resolve({ id, name: 'Ana' }));\n  return cache.get(id);\n}\nconsole.log('same promise each render?', getUser(1) === getUser(1));\nconst fresh = () => Promise.resolve({ id: 1 });\nconsole.log('new promise each render?', fresh() === fresh());",
      out: "same promise each render? true\nnew promise each render? false",
      see: "React can wait for the cached promise. The fresh one is a different object every render, so React never sees it finish."
    }
  },
  staff: [
    "Once you're comfortable with the basics, design boundaries with the product team: decide which sections may appear late and what their skeletons look like, because boundary placement is a user experience decision.",
    "Start data requests in parallel at the route level and pass promises down. This removes most waterfalls without changing component structure.",
    "Pair Suspense with transitions: when navigating, `startTransition` keeps the old page visible instead of flashing the fallback for content that was already on screen.",
    "Measure streaming benefits with real metrics. Time to First Byte and LCP should improve when the shell streams first; if LCP content is inside a late boundary, move it out."
  ],
  deeper: {
    titles: [
      "Boundary placement is a product decision",
      "Starting all route requests in parallel",
      "Suspense with transitions avoids fallback flashes",
      "Measuring streaming with TTFB and LCP"
    ],
    next: ["error-boundaries-suspense", "gssp-to-app-router", "use-transition-deferred"]
  },
  practice: {
    title: "Spot the endless spinner",
    after: 3,
    points: [
      ["Find use(...) calls", "Is the promise created in render? Move it."],
      ["Check boundaries", "Is there a Suspense boundary above every use(promise)?"],
      ["Check errors", "Is there an error boundary for each risky section?"]
    ]
  },
  senior: {
    layers: {
      title: "Suspense problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Spinner never goes away", "New promise created on each client render", "Create it on the server or in a cache"],
        ["Whole page waits for reviews", "One boundary around everything", "Separate boundary around reviews"],
        ["Page breaks when reviews fail", "No error boundary", "Error boundary around the section"],
        ["Content flashes back to skeleton on navigation", "Update not in a transition", "Navigate with startTransition"],
        ["Requests start one after another", "Each child starts its own fetch after its parent", "Start requests early at the route level"]
      ],
      note: "Most Suspense bugs are about where promises are created and where boundaries are placed."
    },
    groups: [
      [
        "use() versus other hooks",
        [
          ["Can be conditional", "`use()` may be called in `if` statements and loops."],
          ["Cannot be in try/catch", "Use an error boundary instead."]
        ]
      ]
    ],
    measure: [
      "LCP and Time to First Byte on streamed pages.",
      "Network waterfall: requests should start together, not in a staircase."
    ],
    code: {
      lang: "js",
      src: "const sections = { header: 50, product: 300, reviews: 1200 };\nconsole.log('without streaming, first HTML after', Math.max(...Object.values(sections)), 'ms');\nconsole.log('with streaming, shell after', sections.header, 'ms');",
      see: "`without streaming, first HTML after 1200 ms` and `with streaming, shell after 50 ms`."
    },
    add: "A strong answer explains suspending, insists on stable promises started early, places Suspense and error boundaries around independent sections, uses transitions to avoid fallback flashes, and connects boundaries to streaming and LCP."
  },
  sources: [
    ["React Docs: use", "https://react.dev/reference/react/use"],
    ["React Docs: Suspense", "https://react.dev/reference/react/Suspense"],
    ["Next.js Docs: Loading UI and Streaming", "https://nextjs.org/docs/app/api-reference/file-conventions/loading"]
  ],
  code: `// app/products/[id]/page.jsx (Server Component)
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Reviews } from './Reviews';

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);   // needed for the title: wait for it
  const reviewsPromise = getReviews(id);  // slow: start it, do NOT await

  return (
    <main>
      <h1>{product.title}</h1>
      <ErrorBoundary fallback={<p>Could not load reviews.</p>}>
        <Suspense fallback={<p>Loading reviews…</p>}>
          <Reviews reviewsPromise={reviewsPromise} />
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}

// app/products/[id]/Reviews.jsx
'use client';
import { use } from 'react';

export function Reviews({ reviewsPromise }) {
  const reviews = use(reviewsPromise); // suspends until the promise resolves
  return (
    <ul>
      {reviews.map((r) => <li key={r.id}>{r.text}</li>)}
    </ul>
  );
}`,
  walk: [
    "The page awaits the product because the title is needed immediately, but only starts the reviews request without awaiting it.",
    "The promise is passed to the `Reviews` Client Component as a prop. It was created once on the server, so it is stable.",
    "`use(reviewsPromise)` suspends `Reviews` until the data arrives. Meanwhile the Suspense fallback is shown and the title is already visible.",
    "On the server, the title HTML is sent first and the reviews HTML streams in when the promise resolves.",
    "If the reviews request fails, the error boundary shows a message for that section only."
  ],
  blocks: {
    main: ["jsx", "Start on the server, read with use() inside Suspense and an error boundary"],
    intro: "The most common bug, and how to check promise stability:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "The endless loading bug",
        src: "'use client';\nexport function Profile() {\n  // WRONG: a brand-new promise on every render, so it never settles from React's view\n  const user = use(fetch('/api/me').then((r) => r.json()));\n  return <p>{user.name}</p>;\n}",
        notes: [
          "Create the promise in a Server Component, a cache or a library such as TanStack Query instead."
        ]
      },
      {
        lang: "js",
        title: "Stable versus fresh promises",
        src: "const cache = new Map();\n// Returns the SAME promise for the same id\nfunction getUser(id) {\n  if (!cache.has(id)) cache.set(id, Promise.resolve({ id, name: 'Ana' }));\n  return cache.get(id);\n}\nconsole.log('same promise each render?', getUser(1) === getUser(1));\nconst fresh = () => Promise.resolve({ id: 1 });\nconsole.log('new promise each render?', fresh() === fresh());",
        out: "same promise each render? true\nnew promise each render? false",
        notes: [
          "React needs the same promise each time it retries the render."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "boundary", label: "Boundaries (0 = one around page, 1 = one per section)", min: 0, max: 1, value: 0 },
      { id: "reviews", label: "Reviews load time (ms)", min: 100, max: 3000, value: 1200 }
    ],
    run: v => {
      const first = v.boundary ? 300 : Math.max(300, v.reviews);
      const colour = first <= 300 ? '#4ade80' : '#f87171';
      return `<b style='color:${colour}'>Product title visible after ${first} ms.</b> ` +
        (v.boundary ? `Reviews stream in at ${v.reviews} ms with a skeleton until then.` : 'Everything waits for the slowest section.');
    }
  },
  exercises: [
    [
      "Why does it never load?",
      "A Client Component calls `use(getData())`, where `getData` calls fetch. The fallback shows forever. Why?",
      "How many promises are created?",
      "Each render creates a new promise, so the one React was waiting for is replaced every retry. Create the promise once (server, cache or library) and pass it in."
    ],
    [
      "Place the boundaries",
      "A product page has a title (fast), price (fast), reviews (slow) and recommendations (slow, sometimes fails). Where do you put Suspense and error boundaries?",
      "Which parts are independent?",
      "Render title and price directly. Wrap reviews in its own Suspense boundary, and recommendations in its own error boundary plus Suspense boundary."
    ],
    [
      "Conditional use",
      "Can you write `if (showDetails) { const d = use(detailsPromise); }`?",
      "Is use() like other hooks?",
      "Yes. `use()` is allowed inside conditions and loops, unlike `useState` or `useEffect`. It cannot be inside try/catch."
    ]
  ],
  myths: [
    ["use() fetches data for you.", "It only reads a promise you provide. Caching and fetching come from elsewhere."],
    ["You can create the promise anywhere.", "In a Client Component it must be stable; creating it during render causes endless suspense."],
    ["use() follows the same rules as other hooks.", "It can be called conditionally and in loops, but not inside try/catch."],
    ["One Suspense boundary around the app is enough.", "Then everything waits for the slowest part. Use boundaries around independent sections."],
    ["Suspense handles errors.", "Suspense handles waiting; error boundaries handle failures."]
  ],
  mistakes: [
    "Calling `use(fetch(...))` directly in a Client Component.",
    "Awaiting slow data at the top of the page instead of passing the promise down.",
    "Forgetting an error boundary around sections that can fail.",
    "Using skeletons of the wrong size, causing layout shift.",
    "Wrapping `use()` in try/catch."
  ],
  say: "use() reads the value of a promise. If the promise is still pending, the component suspends, and React shows the nearest Suspense fallback while rendering everything else. If it rejects, the error goes to the nearest error boundary. The key rule is that the promise must be stable: if a Client Component creates it during render, every retry creates a new one and it never finishes, so I start requests in a Server Component, a route loader or a cache and pass the promise down as a prop. That also removes waterfalls, because requests start early and in parallel. I place Suspense and error boundaries around independent sections like reviews and recommendations, with skeletons that match the final size. On the server, this enables streaming: the shell and fast parts are sent first, and each boundary's HTML streams in when its data resolves.",
  follow: [
    "Close with: start early, pass the promise, suspend near where data is used.",
    ["Can use() read context?", "Yes, `use(MyContext)` works like useContext and can be called conditionally."],
    ["What does React show during navigation if new content suspends?", "If the navigation is in a transition, the old content stays visible; otherwise the fallback appears."],
    ["How does streaming improve LCP?", "The shell and above-the-fold content arrive without waiting for slow sections, as long as the LCP element is not inside a late boundary."],
    ["Why not await everything in the Server Component?", "Awaiting slow data blocks the whole page. Passing the promise lets fast parts render and stream first."]
  ],
  check: [
    ["What happens when use() receives a pending promise?", "The component suspends and the nearest Suspense boundary shows its fallback."],
    ["Where does a rejected promise from use() go?", "To the nearest error boundary."]
  ],
  quiz: [
    ["Why must the promise passed to use() be stable?", "A new promise each render means React never sees the one it waited for resolve."],
    ["Can use() be called inside an if statement?", "Yes."],
    ["How do you pass data loading from a Server Component to a Client Component without blocking?", "Start the request, pass the promise as a prop, and read it with use() in the client."],
    ["What does streaming send first?", "HTML for everything ready, with fallbacks for suspended sections."]
  ],
  keys: [
    "use(promise) suspends until ready; Suspense shows the fallback meanwhile.",
    "The promise must be stable: create it on the server, in a cache or a library.",
    "Start requests early and pass promises down to avoid waterfalls.",
    "Place Suspense and error boundaries around independent sections; the server streams each when ready."
  ],
  moreKeys: [
    "use() can be conditional but not inside try/catch.",
    "Use transitions to avoid flashing fallbacks during navigation."
  ],
  rule: "Start early, pass the promise, suspend close to the data.",
  portal: {
    good: [
      "use(promise) suspends until resolved; nearest Suspense shows fallback, errors go to error boundaries.",
      "Promise must be stable (server, cache, library); start early and pass down; boundaries per section enable streaming."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "use", "suspense"],
      src: "<Suspense fallback={<Skeleton />}>\n  <Reviews reviewsPromise={getReviews(id)} />\n</Suspense>"
    }
  }
});
