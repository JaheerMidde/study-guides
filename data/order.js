// Canonical beginner -> intermediate -> staff learning order for every track's remaining questions
// (and starter guides, once promoted). Web Foundations already carries explicit `order: 1..19` on its files.
const TRACK_ORDER = {
  js: [
    // Easy: core language fundamentals -> DOM -> copying -> modules -> tooling
    'var, let and const: scope, hoisting and the temporal dead zone',
    '== vs ===, type coercion, and the equality results that surprise people',
    'How this is determined: call site rules, call/apply/bind and arrow functions',
    'What a closure is, with three practical uses',
    'Prototypal inheritance and what the class keyword really creates',
    'Shallow vs deep copy: spread, Object.assign, JSON and structuredClone',
    'DOM events: capture, target and bubble phases, and event delegation',
    'ES modules vs CommonJS: syntax, loading, live bindings and tree shaking',
    'What Vite does in development vs production, and why dev starts so fast',
    // Medium: event loop & async -> utilities -> polyfills -> TS -> memory -> testing
    'What is the event loop?',
    'Promise.all, allSettled, race and any: pick the right one, then implement promiseAll',
    'async/await: accidental waterfalls, parallel work, and error handling that does not swallow failures',
    'Implement debounce and throttle, with cancel, flush and leading/trailing options',
    'Implement Array.prototype.map, filter and reduce the way the spec does',
    'Implement curry, compose and pipe, and know when they help',
    'Implement deepEqual: objects, arrays, Dates, Maps, Sets, NaN and cycles',
    'Implement a typed EventEmitter with on, off, once and safe emit',
    'TypeScript generics and utility types for everyday frontend code',
    'Find and fix a memory leak: listeners, detached DOM nodes and caches',
    'Test async code with Vitest: fake timers, mocked fetch, and module mocks',
    // Hard: JS internals -> async edge cases -> bundler/ESM -> testing & CI
    'Execution contexts, this, the TDZ and Annex B hoisting: why a script-to-module migration broke',
    'Closures in loops, per-iteration bindings, and the leak a sibling closure causes',
    'Optional chaining edge cases: short-circuit scope, this, side effects, and transpiler divergence',
    'Predict the exact output: microtasks, tasks, rAF, MessageChannel, and Node phases',
    'Promise internals: thenable adoption ticks, settle-once, finally, combinators and unhandled rejections',
    'Errors across async boundaries: lost stack traces, swallowed failures and finally overrides',
    'Cancellation that actually cancels: AbortSignal, async generators, return() and backpressure',
    '"Cannot access X before initialization" only in the production build: ESM cycles and evaluation order',
    'Works in vite dev, breaks in vite build: interop, env leaks, dynamic imports and minification',
    'Vitest shows 86% coverage, SonarQube shows 0% (then 61%): make coverage numbers trustworthy',
    'Mocking network requests in Playwright: route ordering, service workers, HAR replay and race-free waits',
    'Why the E2E suite is 7% flaky: actionability, web-first assertions, isolation and retries that lie',
    'Playwright in GitLab CI: sharding, blob-report merging, browser images and trace artifacts',
    'Enforce SonarQube quality gates and close open security findings on squad-owned surfaces',
    'Design a fast, trustworthy GitLab CI pipeline for a micro-frontend repository'
  ],
  vanilla: [
    'Implement debounce',
    'Throttle (leading / trailing, cancel)',
    'Array.prototype.flat polyfill',
    'Event Delegation Helper',
    'Custom EventEmitter',
    'Promise.all and Promise.allSettled polyfills',
    'Custom Modal Overlay (native DOM, accessible)',
    'Deep Clone (circular refs, Date, RegExp, Map, Set, typed arrays)',
    'Pub/Sub Broker (wildcards, priority, sticky, AbortSignal)',
    'Lightweight Virtual DOM with Keyed Diffing'
  ],
  react: [
    // Easy: React core model -> hooks -> context -> perf basics
    'Props vs state, lifting state up, and keeping state where it belongs',
    'Virtual DOM, reconciliation and why list keys matter',
    'useState vs useRef: which one, and why a ref does not re-render',
    'What makes a React component re-render (and what does not)',
    'Controlled vs uncontrolled inputs, and the "changing an uncontrolled input" warning',
    'useEffect: the dependency array, cleanup, and when you do not need an effect',
    'Why StrictMode runs effects twice in development, and what it is telling you',
    'React.memo, useMemo and useCallback: what each one does and when it helps',
    'React Context: what it is for, and why every consumer re-renders',
    'Core Web Vitals: what LCP, INP and CLS measure, and how to collect them',
    // Medium: hooks mastery -> patterns -> performance debugging
    'What are the rules of hooks, and why?',
    'Debug a stale closure: a countdown that never goes below 59',
    'Fix a fetch race: the order details show the wrong order',
    'Write custom hooks: useDebouncedValue and a small, correct useFetch',
    'Refactor a form with 9 useState calls into a useReducer',
    'Split state and dispatch contexts so action-only components stop re-rendering',
    'Design a Tabs component with the compound components pattern',
    'useLayoutEffect vs useEffect: fix a tooltip that flickers in the wrong position',
    'Compose Error Boundaries and Suspense so one broken widget does not blank the page',
    'Route-level code splitting with React.lazy: loading states, prefetch and chunk errors',
    'How do you render a list of 10,000 rows?',
    'Use the React Profiler to find and fix a slow, re-rendering device list',
    // Hard: production performance, SSR/Next, state & architecture
    'Render a 5,000-product catalog without drowning the DOM, the GPU or the heap',
    'Bring INP on a 5,000-product filter from 620 ms to under 200 ms',
    'Fix a CLS regression on a Next.js catalog route from 0.04 to 0.31',
    'Break down and fix a 3.8 s LCP on a Next.js App Router product page',
    'Third-party scripts own 60% of main-thread time: tame them without losing the business',
    'Hunt down a memory leak that crashes an 8-hour retail-store session',
    'Stop a Zustand re-render storm in a live device configurator',
    'A Zustand store showed one customer another customer\'s cart',
    'Share TanStack Query state across micro-frontends without refetch storms or cache bloat',
    'Triage a hydration mismatch that only happens in production for some users',
    'A misplaced "use client" tripled the JS bundle and doubled the HTML size',
    'Make back/forward instant: router cache, prefetching and bfcache eligibility',
    'Migrate getServerSideProps to the App Router without waterfalls, stale prices, or cache stampedes',
    'Optimistic add-to-cart with Server Actions: races, rollback and double submits',
    'Build a Lighthouse CI pipeline engineers trust instead of ignoring'
  ],
  'modern-react': [
    'Why did my state not update immediately?',
    'useTransition and useDeferredValue: keeping typing responsive',
    'The use() hook, Suspense data fetching and streaming',
    'React 19 forms: Actions, useActionState, useFormStatus and useOptimistic',
    'Server Components vs Client Components: the mental model',
    'Choosing state management: local state, Context, Redux Toolkit, Zustand, signals and state machines',
    'Activity, useEffectEvent and the React Compiler: what changed in React 19.2'
  ],
  next: [
    'Next.js from zero: what it adds to React, the App Router and its file conventions',
    'CSR, SSR, SSG and ISR: which and when?',
    'Rendering in the App Router: static, dynamic and streaming, and what decides which',
    'Routing in depth and proxy.ts: dynamic, parallel and intercepting routes, redirects, rewrites and what a proxy should do',
    'Server Actions and Route Handlers: mutations, forms, validation and when to use which',
    'SEO, metadata and assets in Next.js: metadata API, images, fonts and scripts',
    'Caching and revalidation in Next.js 16: what is cached, where, for how long and how to invalidate',
    'Authentication and security in Next.js: where to check, sessions, server-only code and secrets',
    'Running Next.js in production: deployment targets, self-hosting, observability and migrating from the Pages Router'
  ],
  ts: [
    'What is the difference between any, unknown and never?',
    'Narrowing, discriminated unions and exhaustive checks',
    'Types from values: typeof, keyof, as const and satisfies',
    'Typing React: props, generic components, polymorphic components and hooks',
    'Branded types, type-safe APIs and runtime validation with Zod',
    'Conditional, mapped and template-literal types, with infer'
  ],
  css: [
    // Easy: semantics -> box model -> cascade/specificity -> layout -> responsive
    'Semantic HTML5 landmarks, and button vs clickable div',
    'Box model: content-box vs border-box',
    'Why is my CSS rule not applying?',
    'How CSS specificity is calculated',
    'Flexbox vs Grid, and how to center anything',
    'Mobile-first media queries and the viewport meta tag',
    // Medium: layout debugging -> stacking -> container queries -> perf -> a11y
    'Debugging Flexbox overflow and responsive Grid tracks',
    'Debugging "z-index: 9999 does not work" (stacking contexts)',
    'Container queries for a reusable product card',
    'Reflow vs repaint vs composite, and fixing layout thrashing',
    'Keyboard navigation: skip links, focus order and :focus-visible',
    // Hard: architecture -> modern sizing -> GPU -> accessible overlays
    'Taming third-party CSS with cascade layers (@layer)',
    'How Flexbox resolves sizes, intrinsic sizing, and subgrid',
    'Zoom-safe fluid typography with clamp()',
    'GPU layers, will-change misuse, and CSS containment',
    'Accessible modal: <dialog>, inert, focus trap and focus return'
  ],
  machine: [
    // Easy: warm-up stateful widgets
    'Counter / Quantity Stepper (step, min, max)',
    'Toggle Switch',
    'Textarea with Character Counter',
    'Progress Bar (determinate and indeterminate)',
    'Traffic Light',
    'Password Field (show/hide, rules, strength)',
    'Accordion (single or multiple open)',
    'Tabs',
    'Todo List (add, toggle, edit, delete, filter)',
    'Stopwatch (start, pause, reset, laps)',
    // Medium: classic interview components
    'Build an autocomplete box',
    'Dropdown Menu Button',
    'Tooltip (flip, shift, hover and focus)',
    'Pagination with Ellipsis',
    'Countdown Timer (useCountdown hook)',
    'OTP / Verification Code Input',
    'Tags / Chips Input (invite by email)',
    'Image Carousel (autoplay, pause, swipe)',
    'Multi-step Form Wizard',
    'Nested Checkbox Tree (indeterminate parents)',
    'Tic-Tac-Toe (N x N, history, keyboard)',
    // Hard: senior machine-coding challenges
    'Star Rating Widget (half stars, keyboard, read-only, form-ready)',
    'Accessible Modal Dialog (focus trap, inert background, stacking)',
    'Toast Notification System (queue, pause-on-hover, live regions)',
    'Infinite Scroll Feed with IntersectionObserver',
    'Virtualized List with Dynamic Row Heights',
    'Data Table (sort, filter, paginate, select with indeterminate)',
    'Multi-level Nested Comments (reply, edit, delete, collapse)',
    'File Uploader (drop zone, validation, concurrent queue, progress, cancel/retry)',
    'Custom Drag-and-Drop Kanban Board (pointer + keyboard)'
  ],
  extras: [
    // Easy
    'Two Sum, and what a hash map buys you',
    'groupBy, chunk, uniq, zip and other lodash-style helpers',
    'memoize: cache keys, limits and when memoising backfires',
    // Medium
    'get and set by path: lodash-style access with arrays and defaults',
    'LRU cache: a Map-based and a linked-list version',
    'retry with exponential backoff, jitter and abort',
    'A concurrency-limited promise pool (mapLimit)',
    'Calendar and date picker: month grid, keyboard and ranges',
    // Hard
    'Text editor with undo and redo: the command pattern',
    'Resizable split pane: pointer and keyboard',
    'File explorer: an expandable folder tree with rename and keyboard support',
    'Command palette (Cmd+K): fuzzy search and keyboard control',
    'Chat UI: message list, auto-scroll and optimistic send'
  ],
  method: [
    'How do you run a frontend design interview?',
    'Design an autocomplete service end to end: client, API, ranking and caching',
    'Design a chat application: ordering, delivery state and offline',
    'Design a real-time dashboard with many live widgets',
    'Design an offline-first app with sync and conflict resolution',
    'Design a video player and streaming UI: HLS and DASH, buffering and controls',
    'Design a design system and component library: API, theming, versioning and adoption',
    'Design a real-time collaborative editor: OT vs CRDT, presence and undo'
  ],
  design: [
    // Easy: core building blocks
    'Walk through the critical rendering path from URL to pixels',
    'CSR, SSR, SSG and ISR: what each one is and when to pick it',
    'HTTP caching: Cache-Control, ETag and content-hashed assets',
    'What a CDN does, and how the cache key decides what gets shared',
    'Same-origin policy and CORS: why the request failed and how to fix it properly',
    'Cookies, localStorage, sessionStorage and IndexedDB: what goes where',
    'REST vs GraphQL from the frontend point of view',
    'Offset vs cursor pagination, and which one a feed needs',
    'Polling, long polling, Server-Sent Events and WebSockets compared',
    'Lazy loading and code splitting: what to defer, and how',
    // Medium: classic system design scenarios
    'Design an infinite news feed',
    'Design the client data layer for a news feed with likes and comments',
    'Design a responsive, fast product image gallery (srcset, sizes, formats, CLS)',
    'Design a search results page whose filters live in the URL',
    'Design a frontend API client: timeouts, retries, errors and idempotency',
    'Design autosave for a long form: drafts, conflicts and lost connections',
    'Design a notification bell: unread count, live updates and multiple tabs',
    'Add offline support with a service worker: which caching strategy for which request',
    'Design client-side feature flags with safe defaults and no flicker',
    'Design a lightweight analytics client: batching, delivery on page exit, consent',
    'Design i18n for a frontend: message loading, Intl formatting, plurals and RTL',
    // Hard: micro-frontends & large-scale federation
    'Migrate a legacy monolith to micro-frontends incrementally, and know when not to',
    'Orchestrate remote-entry contracts across 6 independently deployed repos',
    'Who owns the URL? Routing in a federated Next.js platform',
    'Design cross-micro-frontend communication that survives independent deploys',
    'Keep the page usable when a remote is down, slow, or half-deployed',
    'React version skew across federated remotes: singleton negotiation and upgrade waves',
    'Distribute a design system across remotes without CSS wars or version drift',
    'Authentication across remotes: BFF, single-flight refresh, and step-up for sensitive actions',
    'Server-side rendering with federated remotes: versions, hydration, and cache invalidation',
    'Cut LCP on a PDP composed of four federated remotes',
    'Run 30 concurrent A/B experiments across micro-frontends without flicker or cache poisoning',
    'Load a partner-built remote into checkout without handing over your origin',
    'Independent deploys with per-remote canaries and rollback in seconds',
    'Attribute every error and slow interaction to the remote and team that owns it',
    'Preserve a device-upgrade flow across phone, laptop, and in-store tablet'
  ],
  security: [
    'What is cross-site scripting (XSS)?',
    'Cookies, SameSite and CSRF: how the browser decides what to send',
    'Where to store auth tokens: memory, cookies or localStorage',
    'Security headers and Content Security Policy: a safe rollout',
    'OAuth 2.0 with PKCE, SSO and logout in a single-page app',
    'Trusted Types, DOM sinks and defending a large codebase against XSS',
    'Supply-chain and third-party script risk: SRI, lockfiles, npm audit and sandboxing'
  ],
  testing: [
    'What should you test?',
    'A testing strategy for a frontend: pyramid, trophy and what to test where',
    'React Testing Library and Jest or Vitest: test behaviour the way a user sees it',
    'Mock the network with MSW instead of mocking fetch',
    'Accessibility testing in CI: axe, keyboard tests and what automation cannot see',
    'Contract tests and visual regression: catching what unit tests miss'
  ],
  ai: [
    'How an AI feature works from the frontend: prompts, tokens, context windows and why the key stays on the server',
    'How do you stream a model’s reply into the page?',
    'Building a chat interface: message state, stop, retry, regenerate and scrolling',
    'Rendering model output safely: markdown, code blocks, XSS, link and image tricks, prompt injection',
    'Structured output, tool calls and generative UI: letting a model pick components safely',
    'Making AI features fast, affordable, accessible and trustworthy: latency, cost, a11y and evaluation'
  ],
  platform: [
    'How do you know when something scrolls into view?',
    'The Observer APIs: Intersection, Resize, Mutation and Performance observers',
    'Web Workers: moving work off the main thread (and OffscreenCanvas)',
    'Streams API and streaming fetch: processing data as it arrives',
    'WebAssembly: what it is, when it wins, and how to ship it'
  ],
  staff: [
    'Write an RFC or design doc that gets approved',
    'Prioritising and paying down tech debt with the business',
    'Mentoring, code review and behavioural interview stories',
    'Influence across teams without authority: standards, migrations and adoption',
    'Estimating, scoping and roadmapping ambiguous frontend projects',
    'How would you lead a large migration?',
    'Lead an incident and write a blameless postmortem'
  ],
  behavioural: [
    'Tell me about yourself, why you are leaving, and why this company',
    'How do you answer “tell me about a time…”?',
    'Your proudest project: impact and metrics',
    'Tell me about a time you failed or missed a deadline',
    'Tell me about a conflict with a peer or a senior engineer',
    'Tell me about a time you disagreed with a decision and then committed to it',
    'Tell me about a cross-team dependency that was blocking you',
    'Tell me about mentoring a struggling or junior teammate',
    'Push back on scope or an unrealistic deadline',
    'A tight-deadline trade-off: quality versus speed',
    'Tell me about owning an ambiguous problem with no clear spec',
    'Tell me about a decision you made with incomplete data',
    'Tell me about a production incident you led or handled'
  ],
  redux: [
    'How does data flow in Redux?',
    'Redux Toolkit: createSlice, Immer and createAsyncThunk',
    'Selectors and reselect: memoisation and avoiding needless re-renders',
    'RTK Query versus TanStack Query: server state versus client state',
    'React Router v6: nested routes, loaders and actions, protected routes and lazy routes',
    'Middleware internals: write one, and thunks versus sagas'
  ],
  lld: [
    'Design an event emitter',
    'What is dependency injection?',
    'SOLID and the factory, strategy and adapter patterns in frontend code',
    'Design a reusable component API: controlled and uncontrolled, compound and headless',
    'Design a small state store: observer, singleton and testability',
    'Design a plugin or middleware pipeline'
  ],
  rapid: [
    'var, let and const in one minute',
    'HTML, CSS and browser rapid-fire: 15 quick questions',
    'JS output prediction: 15 snippets (hoisting, this, closures, the event loop)',
    'JS rapid-fire: 15 quick questions (WeakMap, generators, Proxy, Symbol, bind and more)',
    'React rapid-fire: 15 quick questions (keys, batching, refs, effects, Context and more)'
  ],
  styling: [
    'CSS custom properties, @property and design tokens',
    'Media queries or container queries?',
    'Styling approaches compared: CSS Modules, Tailwind, CSS-in-JS and zero-runtime CSS',
    'Colour in modern CSS: oklch, color-mix, light-dark() and dark mode',
    'CSS animation and transitions: what is cheap, FLIP, WAAPI and View Transitions',
    'Scroll-driven animations, nesting, :has() and other modern CSS in production'
  ],
  wc: [
    'What is a web component?',
    'Custom element lifecycle, attributes vs properties, events and form-associated elements',
    'Shadow DOM styling, slots and accessibility across the shadow boundary',
    'Web Components in production: design systems, Lit, framework interop, SSR and when not to'
  ],
  i18n: [
    'Internationalisation basics: locales, language tags, Unicode and why you cannot just translate strings',
    'How do you format numbers and dates for any language?',
    'The Intl APIs: formatting dates, numbers, plurals, lists and sorting correctly',
    'How do you store dates and time zones?',
    'Translating a React app: message catalogs, ICU MessageFormat, loading locales and fallbacks',
    'Layout for any language: RTL, bidirectional text, logical CSS properties and text expansion',
    'Internationalisation at scale: routing, SEO, caching, rollouts and translation operations'
  ],
  obs: [
    'What observability means for a frontend: logs, errors, metrics and traces, and why users cannot tell you what broke',
    'What are Core Web Vitals?',
    'Real-user monitoring and performance telemetry: collecting Web Vitals, percentiles and sampling',
    'Frontend error monitoring: global handlers, error boundaries, source maps, release tagging and noise control',
    'How bundlers work: module graphs, tree shaking, code splitting and reading a bundle report',
    'Monorepos: workspaces, task graphs, remote caching and keeping boundaries clean',
    'Shipping safely: feature flags, staged rollouts, frontend SLOs, deploy skew and fast rollback'
  ]
};

// Apply canonical ordering to every track's `next` list AND set `.order` on matching GUIDES.
for (const [trackId, list] of Object.entries(TRACK_ORDER)) {
  const rank = new Map(list.map((title, i) => [title, i + 1]));
  const track = TRACKS.find(t => t.id === trackId);
  if (track) {
    track.next.sort((a, b) => {
      const qa = Array.isArray(a) ? a[0] : a;
      const qb = Array.isArray(b) ? b[0] : b;
      return (rank.get(qa) ?? 9999) - (rank.get(qb) ?? 9999);
    });
  }
  for (const g of GUIDES) {
    if (g.track === trackId && g.order === undefined && rank.has(g.title)) {
      g.order = rank.get(g.title);
    }
  }
}
