const PATH = [
  ['The core (1–7).', 'Web Foundations through TypeScript. Easy guides first.'],
  ['Practice (8–10).', 'HTML & CSS, then Machine Coding and Coding Extras. Build against a timer.'],
  ['Design rounds (11–12).', 'Learn the method, then practise system design.'],
  ['Senior rounds (13–15).', 'Security, testing and AI interfaces.'],
  ['Every interview.', 'Prepare your Behavioural stories. Before a screening call, try Rapid Fire.'],
  ['Pick by job.', 'The remaining tracks, only if the role asks for them.']
];

const TRACKS = [
  { id: 'web', name: 'Web Foundations', blurb: 'How the web works, HTML, CSS, JavaScript, the DOM, async code, DevTools, Git, npm, accessibility, TypeScript, React, testing, performance, security and Big-O.' },
  { id: 'js', name: 'Core JS & Tooling', blurb: 'Scope and hoisting, closures, the event loop, promises, ES modules, Vite, Vitest, Playwright, SonarQube and GitLab CI.' },
  { id: 'vanilla', name: 'Vanilla JS Coding', blurb: 'Debounce, throttle, flat, event delegation, EventEmitter, Promise polyfills, deep clone, pub/sub and a tiny virtual DOM.' },
  { id: 'react', name: 'React & Performance', blurb: 'Reconciliation, hooks, memoisation, Context, Core Web Vitals, hydration, Next.js App Router, Zustand and TanStack Query.' },
  { id: 'modern-react', name: 'Modern React', blurb: 'Transitions, React 19 forms and Actions, use() and Suspense, Server vs Client Components, state management choices, and what changed in React 19.2.' },
  { id: 'next', name: 'Next.js', blurb: 'The App Router, rendering and streaming, caching in Next.js 16, Server Actions, `proxy.ts`, authentication, metadata and images, and running it in production.' },
  { id: 'ts', name: 'TypeScript', blurb: 'Narrowing, types from values, conditional and mapped types, branded types with Zod validation, and typing React.' },
  { id: 'css', name: 'HTML & CSS', blurb: 'The cascade and specificity, the box model, Flexbox and Grid, stacking contexts, the rendering pipeline, accessibility and responsive design.' },
  { id: 'machine', name: 'Machine Coding', blurb: 'Build real React components under time pressure: from a toggle switch to a virtualised list, a Kanban board and a file uploader.' },
  { id: 'extras', name: 'Coding Extras', blurb: 'More coding rounds: memoize, LRU, retry, promise pools, helpers, get/set by path, calendar, command palette, file tree, chat UI, split pane and undo/redo.' },
  { id: 'method', name: 'System Design Method', blurb: 'A repeatable method for any frontend design question, then chat, collaborative editing, dashboards, video, offline-first, design systems and autocomplete.' },
  { id: 'design', name: 'System Design', blurb: 'Rendering strategies, caching, CDNs, real-time transports, API clients, offline support and micro-frontends with Module Federation.' },
  { id: 'security', name: 'Frontend Security', blurb: 'XSS, security headers and CSP, cookies and CSRF, token storage, Trusted Types, supply-chain risk, and OAuth with PKCE.' },
  { id: 'testing', name: 'Testing Strategy', blurb: 'A testing strategy, React Testing Library, MSW, contract and visual tests, and accessibility testing in CI.' },
  { id: 'ai', name: 'AI Interfaces', blurb: 'How an AI feature works from the frontend, streaming replies, chat UIs, rendering model output safely, structured output and tool calls, and latency, cost and accessibility.' },
  { id: 'platform', name: 'Platform APIs', blurb: 'Web Workers, the Observer APIs, Streams and WebAssembly.' },
  { id: 'staff', name: 'Staff Skills', blurb: 'RFCs, tech debt, incidents and postmortems, influence without authority, estimation, mentoring and behavioural stories.' },
  { id: 'behavioural', name: 'Behavioural', blurb: 'A story bank for the "tell me about a time…" rounds: conflict, failure, ambiguity, incidents, disagreement, mentoring, scope, trade-offs, your proudest project, and why you are leaving. Write your own stories in the My notes box on each question.' },
  { id: 'redux', name: 'Redux & React Router', blurb: 'Redux data flow and immutability, Redux Toolkit, middleware internals and sagas, selectors and reselect, RTK Query versus TanStack Query, and React Router v6 data routes.' },
  { id: 'lld', name: 'LLD & Patterns', blurb: 'Low-level design for the frontend: reusable component APIs, an event bus, plugin and middleware pipelines, a small state store, and SOLID with factory, strategy and adapter patterns.' },
  { id: 'rapid', name: 'Rapid Fire', blurb: 'Interactive quizzes of 15 short questions each: JavaScript output prediction, JavaScript and React trivia, and HTML, CSS and browser trivia.' },
  { id: 'styling', name: 'Modern CSS & Styling', blurb: 'Custom properties and tokens, modern colour and dark mode, styling approaches compared, animation performance, and modern CSS in production.' },
  { id: 'wc', name: 'Web Components', blurb: 'Custom elements, shadow DOM and templates, the element lifecycle and form-associated elements, styling and slots, and web components in production.' },
  { id: 'i18n', name: 'Internationalisation', blurb: 'Locales and Unicode, the Intl APIs, translating a React app, right-to-left and bidirectional layout, and internationalisation at scale.' },
  { id: 'obs', name: 'Observability & Tooling', blurb: 'What observability means for a frontend, error monitoring and source maps, real-user monitoring, how bundlers work, monorepos, and shipping safely with flags and staged rollouts.' }
];
const STEPS = ['Step 1 · Skim', 'Step 2 · Core', 'Step 3 · Core', 'Step 4 · Core', 'Step 5 · Core', 'Step 6 · Core', 'Step 7 · Core', 'Step 8 · Skim if strong', 'Step 9 · Core practice', 'Step 10 · Core practice', 'Step 11 · Core', 'Step 12 · Core', 'Step 13 · Senior rounds', 'Step 14 · Senior rounds', 'Step 15 · Current',
  'Pick by target', 'Pick by target', 'Every interview loop', 'Enterprise React', 'Senior rounds', 'Screening rounds', 'Only if the job asks', 'Only if the job asks', 'Only if the job asks', 'Only if the job asks'];
TRACKS.forEach((t, i) => { t.step = STEPS[i]; });
