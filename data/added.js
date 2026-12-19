// Questions copied from the shared portal: titles only. E, M or H, then the title.
// "new title <= old title" replaces a question that was already here, in any category.
const ADDED = {
  web: `
E Testing basics: unit, integration and end-to-end tests
E Web performance basics: what slow means and how to measure it
E Web security basics: HTTPS, XSS, CSRF and never trusting the client
E Big-O and the data structures every frontend engineer uses`,
  js: `
E var, let and const: scope, hoisting and the temporal dead zone <= What are scope and hoisting?
E == vs ===, type coercion, and the equality results that surprise people
E How this is determined: call site rules, call/apply/bind and arrow functions
E What a closure is, with three practical uses <= How do closures work?
E Prototypal inheritance and what the class keyword really creates
E DOM events: capture, target and bubble phases, and event delegation
E Shallow vs deep copy: spread, Object.assign, JSON and structuredClone
E ES modules vs CommonJS: syntax, loading, live bindings and tree shaking <= How do ES modules differ from CommonJS?
E What Vite does in development vs production, and why dev starts so fast <= What does Vite do in development and in a build?
M Implement debounce and throttle, with cancel, flush and leading/trailing options
M Promise.all, allSettled, race and any: pick the right one, then implement promiseAll
M async/await: accidental waterfalls, parallel work, and error handling that does not swallow failures
M Implement deepEqual: objects, arrays, Dates, Maps, Sets, NaN and cycles
M Implement a typed EventEmitter with on, off, once and safe emit
M Implement Array.prototype.map, filter and reduce the way the spec does
M Test async code with Vitest: fake timers, mocked fetch, and module mocks
M TypeScript generics and utility types for everyday frontend code
M Find and fix a memory leak: listeners, detached DOM nodes and caches
M Implement curry, compose and pipe, and know when they help
H Closures in loops, per-iteration bindings, and the leak a sibling closure causes
H Predict the exact output: microtasks, tasks, rAF, MessageChannel, and Node phases
H Optional chaining edge cases: short-circuit scope, this, side effects, and transpiler divergence
H Promise internals: thenable adoption ticks, settle-once, finally, combinators and unhandled rejections
H Execution contexts, this, the TDZ and Annex B hoisting: why a script-to-module migration broke
H Cancellation that actually cancels: AbortSignal, async generators, return() and backpressure
H "Cannot access X before initialization" only in the production build: ESM cycles and evaluation order
H Errors across async boundaries: lost stack traces, swallowed failures and finally overrides
H Works in vite dev, breaks in vite build: interop, env leaks, dynamic imports and minification
H Vitest shows 86% coverage, SonarQube shows 0% (then 61%): make coverage numbers trustworthy
H Mocking network requests in Playwright: route ordering, service workers, HAR replay and race-free waits
H Why the E2E suite is 7% flaky: actionability, web-first assertions, isolation and retries that lie
H Playwright in GitLab CI: sharding, blob-report merging, browser images and trace artifacts
H Enforce SonarQube quality gates and close open security findings on squad-owned surfaces
H Design a fast, trustworthy GitLab CI pipeline for a micro-frontend repository`,
  vanilla: `
E Array.prototype.flat polyfill <= Implement \`Array.prototype.flat\`.
E Event Delegation Helper <= Use event delegation for a long list.
M Throttle (leading / trailing, cancel) <= Implement \`throttle\`.
M Custom EventEmitter
M Promise.all and Promise.allSettled polyfills <= Implement \`Promise.all\` and \`Promise.race\`.
M Custom Modal Overlay (native DOM, accessible)
H Deep Clone (circular refs, Date, RegExp, Map, Set, typed arrays) <= Write a deep clone that handles cycles.
H Pub/Sub Broker (wildcards, priority, sticky, AbortSignal) <= Build a publish/subscribe helper.
H Lightweight Virtual DOM with Keyed Diffing <= Build a tiny virtual DOM.`,
  react: `
E Virtual DOM, reconciliation and why list keys matter <= How does reconciliation use keys?
E useState vs useRef: which one, and why a ref does not re-render
E useEffect: the dependency array, cleanup, and when you do not need an effect
E Controlled vs uncontrolled inputs, and the "changing an uncontrolled input" warning
E Props vs state, lifting state up, and keeping state where it belongs
E React.memo, useMemo and useCallback: what each one does and when it helps <= When do \`memo\`, \`useMemo\` and \`useCallback\` help?
E What makes a React component re-render (and what does not)
E Core Web Vitals: what LCP, INP and CLS measure, and how to collect them
E React Context: what it is for, and why every consumer re-renders <= Why can Context cause extra renders?
E Why StrictMode runs effects twice in development, and what it is telling you
M Debug a stale closure: a countdown that never goes below 59
M Fix a fetch race: the order details show the wrong order
M Write custom hooks: useDebouncedValue and a small, correct useFetch
M Compose Error Boundaries and Suspense so one broken widget does not blank the page
M Route-level code splitting with React.lazy: loading states, prefetch and chunk errors
M Use the React Profiler to find and fix a slow, re-rendering device list
M Refactor a form with 9 useState calls into a useReducer
M Design a Tabs component with the compound components pattern
M Split state and dispatch contexts so action-only components stop re-rendering
M useLayoutEffect vs useEffect: fix a tooltip that flickers in the wrong position
H Triage a hydration mismatch that only happens in production for some users <= What causes a hydration mismatch?
H Fix a CLS regression on a Next.js catalog route from 0.04 to 0.31
H Share TanStack Query state across micro-frontends without refetch storms or cache bloat
H A Zustand store showed one customer another customer's cart
H Stop a Zustand re-render storm in a live device configurator
H Bring INP on a 5,000-product filter from 620 ms to under 200 ms
H Break down and fix a 3.8 s LCP on a Next.js App Router product page
H Hunt down a memory leak that crashes an 8-hour retail-store session
H A misplaced "use client" tripled the JS bundle and doubled the HTML size
H Migrate getServerSideProps to the App Router without waterfalls, stale prices, or cache stampedes
H Make back/forward instant: router cache, prefetching and bfcache eligibility
H Build a Lighthouse CI pipeline engineers trust instead of ignoring
H Render a 5,000-product catalog without drowning the DOM, the GPU or the heap
H Optimistic add-to-cart with Server Actions: races, rollback and double submits
H Third-party scripts own 60% of main-thread time: tame them without losing the business`,
  'modern-react': `
M useTransition and useDeferredValue: keeping typing responsive <= What does \`useTransition\` do?
M React 19 forms: Actions, useActionState, useFormStatus and useOptimistic <= How do Actions change forms in React 19?
M The use() hook, Suspense data fetching and streaming <= How do \`use()\` and Suspense work together?
M Server Components vs Client Components: the mental model <= Server or Client Component: how do you decide?
H Choosing state management: local state, Context, Redux Toolkit, Zustand, signals and state machines <= How do you choose a state management approach?
H Activity, useEffectEvent and the React Compiler: what changed in React 19.2 <= What changed in React 19.2?`,
  next: `
E Next.js from zero: what it adds to React, the App Router and its file conventions <= How does the App Router organise a page?
M Rendering in the App Router: static, dynamic and streaming, and what decides which
H Caching and revalidation in Next.js 16: what is cached, where, for how long and how to invalidate <= How does caching work in Next.js 16?
M Server Actions and Route Handlers: mutations, forms, validation and when to use which <= What are Server Actions?
M Routing in depth and proxy.ts: dynamic, parallel and intercepting routes, redirects, rewrites and what a proxy should do <= What is \`proxy.ts\` for?
H Authentication and security in Next.js: where to check, sessions, server-only code and secrets <= Where should you check authentication?
M SEO, metadata and assets in Next.js: metadata API, images, fonts and scripts <= How do metadata and image optimisation work?
H Running Next.js in production: deployment targets, self-hosting, observability and migrating from the Pages Router <= What do you need to run Next.js in production?`,
  ts: `
M Narrowing, discriminated unions and exhaustive checks <= How does narrowing work?
M Types from values: typeof, keyof, as const and satisfies <= How do you derive a type from a value?
H Conditional, mapped and template-literal types, with infer <= How do conditional types work?
H Branded types, type-safe APIs and runtime validation with Zod <= What is a branded type, and how does Zod help?
H Typing React: props, generic components, polymorphic components and hooks <= How do you type React props and events?`,
  css: `
E How CSS specificity is calculated
E Box model: content-box vs border-box <= How does the box model work?
E Flexbox vs Grid, and how to center anything <= Flexbox or Grid?
E Semantic HTML5 landmarks, and button vs clickable div
E Mobile-first media queries and the viewport meta tag
M Debugging "z-index: 9999 does not work" (stacking contexts) <= Why is my \`z-index\` not working?
M Debugging Flexbox overflow and responsive Grid tracks
M Reflow vs repaint vs composite, and fixing layout thrashing <= Which CSS changes trigger layout, paint or only compositing?
M Keyboard navigation: skip links, focus order and :focus-visible
M Container queries for a reusable product card
H Taming third-party CSS with cascade layers (@layer)
H How Flexbox resolves sizes, intrinsic sizing, and subgrid
H GPU layers, will-change misuse, and CSS containment
H Accessible modal: <dialog>, inert, focus trap and focus return
H Zoom-safe fluid typography with clamp()`,
  machine: `
E Toggle Switch <= Build a toggle switch.
E Counter / Quantity Stepper (step, min, max)
E Accordion (single or multiple open)
E Tabs <= Build a tabs component.
E Stopwatch (start, pause, reset, laps)
E Todo List (add, toggle, edit, delete, filter)
E Textarea with Character Counter
E Password Field (show/hide, rules, strength)
E Progress Bar (determinate and indeterminate)
E Traffic Light
M Pagination with Ellipsis
M Image Carousel (autoplay, pause, swipe)
M OTP / Verification Code Input
M Multi-step Form Wizard
M Dropdown Menu Button
M Tooltip (flip, shift, hover and focus)
M Nested Checkbox Tree (indeterminate parents)
M Tic-Tac-Toe (N x N, history, keyboard)
M Tags / Chips Input (invite by email)
M Countdown Timer (useCountdown hook)
H Infinite Scroll Feed with IntersectionObserver
H Multi-level Nested Comments (reply, edit, delete, collapse)
H Star Rating Widget (half stars, keyboard, read-only, form-ready)
H Virtualized List with Dynamic Row Heights <= Build a virtualised list.
H Custom Drag-and-Drop Kanban Board (pointer + keyboard) <= Build a Kanban board.
H Accessible Modal Dialog (focus trap, inert background, stacking)
H Data Table (sort, filter, paginate, select with indeterminate) <= Build a paginated table.
H File Uploader (drop zone, validation, concurrent queue, progress, cancel/retry) <= Build a file uploader.
H Toast Notification System (queue, pause-on-hover, live regions)`,
  extras: `
E memoize: cache keys, limits and when memoising backfires
M LRU cache: a Map-based and a linked-list version <= Build an LRU cache.
M retry with exponential backoff, jitter and abort
M A concurrency-limited promise pool (mapLimit)
E groupBy, chunk, uniq, zip and other lodash-style helpers <= Group objects by a key.
M get and set by path: lodash-style access with arrays and defaults
M Calendar and date picker: month grid, keyboard and ranges
H Command palette (Cmd+K): fuzzy search and keyboard control
H File explorer: an expandable folder tree with rename and keyboard support
H Chat UI: message list, auto-scroll and optimistic send
H Resizable split pane: pointer and keyboard
H Text editor with undo and redo: the command pattern`,
  method: `
H Design a chat application: ordering, delivery state and offline <= Design a chat app.
H Design a real-time collaborative editor: OT vs CRDT, presence and undo
H Design a real-time dashboard with many live widgets
H Design a video player and streaming UI: HLS and DASH, buffering and controls
H Design an offline-first app with sync and conflict resolution
H Design a design system and component library: API, theming, versioning and adoption
H Design an autocomplete service end to end: client, API, ranking and caching <= Design an autocomplete.`,
  design: `
E CSR, SSR, SSG and ISR: what each one is and when to pick it
E Walk through the critical rendering path from URL to pixels
E HTTP caching: Cache-Control, ETag and content-hashed assets
E What a CDN does, and how the cache key decides what gets shared
E Polling, long polling, Server-Sent Events and WebSockets compared
E Cookies, localStorage, sessionStorage and IndexedDB: what goes where
E REST vs GraphQL from the frontend point of view
E Lazy loading and code splitting: what to defer, and how
E Same-origin policy and CORS: why the request failed and how to fix it properly
E Offset vs cursor pagination, and which one a feed needs
M Design the client data layer for a news feed with likes and comments
M Design autosave for a long form: drafts, conflicts and lost connections
M Design a responsive, fast product image gallery (srcset, sizes, formats, CLS) <= Design an image gallery.
M Design a notification bell: unread count, live updates and multiple tabs
M Design client-side feature flags with safe defaults and no flicker
M Add offline support with a service worker: which caching strategy for which request
M Design i18n for a frontend: message loading, Intl formatting, plurals and RTL
M Design a search results page whose filters live in the URL
M Design a frontend API client: timeouts, retries, errors and idempotency
M Design a lightweight analytics client: batching, delivery on page exit, consent
H Orchestrate remote-entry contracts across 6 independently deployed repos
H React version skew across federated remotes: singleton negotiation and upgrade waves
H Preserve a device-upgrade flow across phone, laptop, and in-store tablet
H Run 30 concurrent A/B experiments across micro-frontends without flicker or cache poisoning
H Load a partner-built remote into checkout without handing over your origin
H Keep the page usable when a remote is down, slow, or half-deployed
H Design cross-micro-frontend communication that survives independent deploys
H Who owns the URL? Routing in a federated Next.js platform
H Independent deploys with per-remote canaries and rollback in seconds
H Cut LCP on a PDP composed of four federated remotes
H Server-side rendering with federated remotes: versions, hydration, and cache invalidation
H Distribute a design system across remotes without CSS wars or version drift
H Authentication across remotes: BFF, single-flight refresh, and step-up for sensitive actions
H Attribute every error and slow interaction to the remote and team that owns it
H Migrate a legacy monolith to micro-frontends incrementally, and know when not to`,
  security: `
M Security headers and Content Security Policy: a safe rollout <= What does Content Security Policy do?
M Cookies, SameSite and CSRF: how the browser decides what to send <= What is CSRF?
M Where to store auth tokens: memory, cookies or localStorage <= Where should tokens be stored?
H Trusted Types, DOM sinks and defending a large codebase against XSS
H Supply-chain and third-party script risk: SRI, lockfiles, npm audit and sandboxing
H OAuth 2.0 with PKCE, SSO and logout in a single-page app`,
  testing: `
M A testing strategy for a frontend: pyramid, trophy and what to test where <= Unit, integration or end-to-end?
M React Testing Library and Jest or Vitest: test behaviour the way a user sees it
M Mock the network with MSW instead of mocking fetch
H Contract tests and visual regression: catching what unit tests miss
H Accessibility testing in CI: axe, keyboard tests and what automation cannot see`,
  ai: `
E How an AI feature works from the frontend: prompts, tokens, context windows and why the key stays on the server
M Building a chat interface: message state, stop, retry, regenerate and scrolling
H Rendering model output safely: markdown, code blocks, XSS, link and image tricks, prompt injection <= Why is rendering model output as HTML risky?
H Structured output, tool calls and generative UI: letting a model pick components safely
H Making AI features fast, affordable, accessible and trustworthy: latency, cost, a11y and evaluation`,
  platform: `
M Web Workers: moving work off the main thread (and OffscreenCanvas) <= When would you use a Web Worker?
M The Observer APIs: Intersection, Resize, Mutation and Performance observers
H Streams API and streaming fetch: processing data as it arrives
H WebAssembly: what it is, when it wins, and how to ship it`,
  staff: `
M Write an RFC or design doc that gets approved <= How do you write a design proposal?
M Prioritising and paying down tech debt with the business
H Lead an incident and write a blameless postmortem
H Influence across teams without authority: standards, migrations and adoption <= How do you raise quality across teams?
H Estimating, scoping and roadmapping ambiguous frontend projects
M Mentoring, code review and behavioural interview stories`,
  behavioural: `
M Tell me about a conflict with a peer or a senior engineer <= Tell me about a disagreement with a teammate.
M Tell me about a time you failed or missed a deadline <= Tell me about a mistake you made.
M Tell me about owning an ambiguous problem with no clear spec
H Tell me about a production incident you led or handled
M Tell me about a time you disagreed with a decision and then committed to it
M Tell me about mentoring a struggling or junior teammate
M Push back on scope or an unrealistic deadline
H Tell me about a decision you made with incomplete data
M A tight-deadline trade-off: quality versus speed
M Tell me about a cross-team dependency that was blocking you
M Your proudest project: impact and metrics
E Tell me about yourself, why you are leaving, and why this company <= Why this company?`,
  redux: `
M Redux Toolkit: createSlice, Immer and createAsyncThunk <= What is Redux Toolkit?
H Middleware internals: write one, and thunks versus sagas
M Selectors and reselect: memoisation and avoiding needless re-renders <= What are selectors?
M RTK Query versus TanStack Query: server state versus client state
M React Router v6: nested routes, loaders and actions, protected routes and lazy routes <= How do you protect a route?`,
  lld: `
M Design a reusable component API: controlled and uncontrolled, compound and headless <= What are compound components?
H Design a plugin or middleware pipeline
M Design a small state store: observer, singleton and testability
M SOLID and the factory, strategy and adapter patterns in frontend code`,
  rapid: `
M JS output prediction: 15 snippets (hoisting, this, closures, the event loop)
M JS rapid-fire: 15 quick questions (WeakMap, generators, Proxy, Symbol, bind and more)
M React rapid-fire: 15 quick questions (keys, batching, refs, effects, Context and more)
E HTML, CSS and browser rapid-fire: 15 quick questions`,
  styling: `
M CSS custom properties, @property and design tokens
M Colour in modern CSS: oklch, color-mix, light-dark() and dark mode
M Styling approaches compared: CSS Modules, Tailwind, CSS-in-JS and zero-runtime CSS <= CSS Modules or utility classes?
H CSS animation and transitions: what is cheap, FLIP, WAAPI and View Transitions
H Scroll-driven animations, nesting, :has() and other modern CSS in production <= What does \`:has()\` do?`,
  wc: `
M Custom element lifecycle, attributes vs properties, events and form-associated elements <= How do components send events out?
M Shadow DOM styling, slots and accessibility across the shadow boundary <= What are slots?
H Web Components in production: design systems, Lit, framework interop, SSR and when not to`,
  i18n: `
E Internationalisation basics: locales, language tags, Unicode and why you cannot just translate strings
M The Intl APIs: formatting dates, numbers, plurals, lists and sorting correctly <= How do plurals differ between languages?
M Translating a React app: message catalogs, ICU MessageFormat, loading locales and fallbacks
H Layout for any language: RTL, bidirectional text, logical CSS properties and text expansion <= How do you support right-to-left layouts?
H Internationalisation at scale: routing, SEO, caching, rollouts and translation operations`,
  obs: `
E What observability means for a frontend: logs, errors, metrics and traces, and why users cannot tell you what broke <= What should you log on the client?
M Frontend error monitoring: global handlers, error boundaries, source maps, release tagging and noise control <= What are source maps?
M Real-user monitoring and performance telemetry: collecting Web Vitals, percentiles and sampling
M How bundlers work: module graphs, tree shaking, code splitting and reading a bundle report
H Monorepos: workspaces, task graphs, remote caching and keeping boundaries clean
H Shipping safely: feature flags, staged rollouts, frontend SLOs, deploy skew and fast rollback <= How do you roll back a bad release?`
};
const LEVELS = {};
for (const [id, text] of Object.entries(ADDED)) {
  const track = TRACKS.find(t => t.id === id);
  for (const line of text.trim().split('\n')) {
    const [title, old] = line.slice(2).split(' <= ');
    LEVELS[title] = { E: 'Easy', M: 'Medium', H: 'Hard' }[line[0]];
    const from = old && TRACKS.find(t => t.next.includes(old));
    if (old && !from) console.warn('Not found, so not replaced:', old);
    const at = from === track ? track.next.indexOf(old) : -1;
    if (from && from !== track) from.next.splice(from.next.indexOf(old), 1);
    if (at < 0) track.next.push(title); else track.next[at] = title;
  }
}

// Short questions kept from before: the shared list does not cover them.
for (const q of ['What are the rules of hooks, and why?', 'What is dependency injection?', 'How do you store dates and time zones?']) LEVELS[q] = 'Medium';

// Older short questions that the shared ones already cover. Delete a line to bring that question back.
const COVERED = `
How do promises and \`async\`/\`await\` relate?
When would you use Vitest, and when Playwright?
What does SonarQube check?
What are the stages of a GitLab CI pipeline?
When would you choose Zustand?
What does TanStack Query handle for you?
How does streaming work with \`loading.tsx\`?
How do mapped types work?
What makes a form accessible?
How do you build a responsive layout?
Flatten a nested array.
Which requirements should you ask about first?
How do you present trade-offs?
How do you split your time?
What should you mock?
How do you deal with flaky tests?
How do you show errors in a streamed reply?
How do you let users stop a response?
Design a toast system.
\`==\` or \`===\`?
\`null\` or \`undefined\`?
\`defer\` or \`async\` on a script?
What is a service worker?
What is \`AbortController\`?
How do you say no?
What are cascade layers?
What is the shadow DOM?`.trim().split('\n');
for (const q of COVERED) {
  const track = TRACKS.find(t => t.next.includes(q));
  if (track) track.next.splice(track.next.indexOf(q), 1); else console.warn('Not found, so not removed:', q);
}
