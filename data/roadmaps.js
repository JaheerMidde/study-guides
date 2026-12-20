// Learning-order roadmaps for every track page.
// Each edge [from, to] means "read `from` before `to`".
// Guide cards get concise codes like `cj-e01`, `cj-m01`, `cj-h01`.
const TRACK_ROADMAPS = {
  web: {
    code: 'wf',
    headline: 'Web Foundations, explained from zero',
    intro: '19 beginner guides covering how the web works, HTML, CSS, JavaScript, DevTools, Git, React, testing, performance, security and Big-O. No prior frontend experience assumed.',
    sections: {
      Easy: 'Easy: the essential foundation'
    },
    columns: [
      { title: 'Stage 1: browser and UI', level: 'Easy', ids: ['page-load', 'html-basics', 'html-forms', 'accessibility-basics', 'css-basics', 'css-layout'] },
      { title: 'Stage 2: JS and tooling', level: 'Easy', ids: ['js-basics', 'js-objects-arrays', 'dom-events', 'async-js', 'devtools', 'git-basics', 'npm-bundlers'] },
      { title: 'Stage 3: frameworks and craft', level: 'Easy', ids: ['ts-basics', 'react-basics', 'testing-basics', 'performance-basics', 'security-basics', 'big-o-basics'] }
    ],
    caption: 'Each arrow means "read this one first". Start with how a browser loads a page and HTML/CSS, move into JavaScript and tooling, then step into TypeScript, React, testing, performance and security.',
    labels: {
      'page-load': 'Page load lifecycle',
      'html-basics': 'HTML basics',
      'html-forms': 'HTML forms',
      'accessibility-basics': 'Accessibility basics',
      'css-basics': 'CSS basics',
      'css-layout': 'CSS layout',
      'js-basics': 'JS basics',
      'js-objects-arrays': 'Objects and arrays',
      'dom-events': 'DOM and events',
      'async-js': 'Async JS & fetch',
      'devtools': 'Browser DevTools',
      'git-basics': 'Git and GitHub',
      'npm-bundlers': 'npm and bundlers',
      'ts-basics': 'TypeScript basics',
      'react-basics': 'React basics',
      'testing-basics': 'Testing basics',
      'performance-basics': 'Performance basics',
      'security-basics': 'Security basics',
      'big-o-basics': 'Big-O & structures'
    },
    edges: [
      ['page-load', 'devtools'],
      ['page-load', 'performance-basics'],
      ['page-load', 'security-basics'],
      ['html-basics', 'dom-events'],
      ['html-forms', 'accessibility-basics'],
      ['css-basics', 'css-layout'],
      ['css-layout', 'performance-basics'],
      ['js-basics', 'js-objects-arrays'],
      ['js-objects-arrays', 'ts-basics'],
      ['js-objects-arrays', 'big-o-basics'],
      ['dom-events', 'react-basics'],
      ['async-js', 'react-basics'],
      ['async-js', 'testing-basics'],
      ['devtools', 'performance-basics'],
      ['npm-bundlers', 'ts-basics'],
      ['npm-bundlers', 'react-basics'],
      ['npm-bundlers', 'testing-basics']
    ]
  },

  js: {
    code: 'cj',
    headline: 'Core JS & Tooling, explained from zero',
    intro: '35 interview questions, from "what does let change?" to ESM evaluation order, flaky Playwright suites and a GitLab CI pipeline. Each guide assumes only the basics: variables, functions, objects and that JavaScript runs in the browser and in Node.',
    cols: { Easy: 'Easy: the language', Medium: 'Medium: build and test', Hard: 'Hard: internals and CI' },
    sections: { Easy: 'Easy: how the language works', Medium: 'Medium: implement and test it', Hard: 'Hard: internals, Playwright and CI' },
    caption: 'Each arrow means "read this one first". For example, closures unlock debounce/throttle and loop-leak puzzles, the event loop unlocks exact-output and promise internals, and ESM vs CJS unlocks production cycle bugs and Vite build failures.',
    labels: {
      'var-let-const': 'var, let, const, TDZ',
      'equality-coercion': '== vs ===',
      'this-rules': 'How this works',
      'closures': 'Closures',
      'prototypes-classes': 'Prototypes & class',
      'shallow-deep-copy': 'Shallow vs deep copy',
      'js-dom-events': 'DOM event phases',
      'esm-vs-cjs': 'ESM vs CommonJS',
      'vite-dev-vs-prod': 'Vite dev vs build',
      'event-loop': 'Event loop basics',
      'promise-combinators': 'Promise combinators',
      'async-await-waterfalls': 'async/await pitfalls',
      'debounce-throttle-full': 'Debounce & throttle',
      'map-filter-reduce-spec': 'map, filter, reduce',
      'curry-compose-pipe': 'curry, compose, pipe',
      'deep-equal': 'deepEqual',
      'typed-event-emitter': 'Typed EventEmitter',
      'ts-generics-utility': 'TS generics',
      'find-memory-leak': 'Memory leaks',
      'vitest-async-mocking': 'Testing with Vitest',
      'execution-context-tdz': 'Execution contexts',
      'closures-loops-sibling-leak': 'Closures in loops, leaks',
      'optional-chaining-edge-cases': 'Optional chaining edges',
      'predict-event-loop-output': 'Predict exact output',
      'promise-internals': 'Promise internals',
      'async-errors-boundaries': 'Async error handling',
      'cancellation-abort-backpressure': 'Real cancellation',
      'esm-cycles-tdz-prod': 'ESM cycles',
      'vite-dev-works-build-breaks': 'vite dev vs vite build',
      'vitest-sonarqube-coverage': 'Trustworthy coverage',
      'playwright-network-mocking': 'Playwright mocking',
      'playwright-flaky-e2e': 'Flaky E2E tests',
      'playwright-gitlab-ci': 'Playwright in GitLab CI',
      'sonarqube-quality-gates-security': 'SonarQube quality gates',
      'gitlab-ci-mfe-pipeline': 'GitLab CI pipeline'
    },
    edges: [
      ['var-let-const', 'closures'],
      ['var-let-const', 'execution-context-tdz'],
      ['var-let-const', 'closures-loops-sibling-leak'],
      ['var-let-const', 'esm-cycles-tdz-prod'],
      ['equality-coercion', 'deep-equal'],
      ['equality-coercion', 'optional-chaining-edge-cases'],
      ['this-rules', 'optional-chaining-edge-cases'],
      ['this-rules', 'execution-context-tdz'],
      ['closures', 'debounce-throttle-full'],
      ['closures', 'curry-compose-pipe'],
      ['closures', 'find-memory-leak'],
      ['closures', 'closures-loops-sibling-leak'],
      ['prototypes-classes', 'map-filter-reduce-spec'],
      ['shallow-deep-copy', 'deep-equal'],
      ['js-dom-events', 'typed-event-emitter'],
      ['js-dom-events', 'find-memory-leak'],
      ['esm-vs-cjs', 'esm-cycles-tdz-prod'],
      ['esm-vs-cjs', 'vite-dev-works-build-breaks'],
      ['vite-dev-vs-prod', 'esm-cycles-tdz-prod'],
      ['vite-dev-vs-prod', 'vite-dev-works-build-breaks'],
      ['event-loop', 'predict-event-loop-output'],
      ['event-loop', 'promise-internals'],
      ['event-loop', 'cancellation-abort-backpressure'],
      ['promise-combinators', 'promise-internals'],
      ['async-await-waterfalls', 'async-errors-boundaries'],
      ['find-memory-leak', 'closures-loops-sibling-leak'],
      ['vitest-async-mocking', 'vitest-sonarqube-coverage'],
      ['vitest-async-mocking', 'playwright-network-mocking'],
      ['esm-cycles-tdz-prod', 'vite-dev-works-build-breaks'],
      ['playwright-network-mocking', 'playwright-flaky-e2e'],
      ['playwright-flaky-e2e', 'playwright-gitlab-ci'],
      ['vitest-sonarqube-coverage', 'sonarqube-quality-gates-security'],
      ['playwright-gitlab-ci', 'gitlab-ci-mfe-pipeline'],
      ['sonarqube-quality-gates-security', 'gitlab-ci-mfe-pipeline']
    ]
  },

  vanilla: {
    code: 'vj',
    headline: 'Vanilla JS Coding, explained from zero',
    intro: '10 hands-on coding exercises in plain JavaScript and the DOM—no framework allowed. Assumes basic closures, promises, arrays and event listeners.',
    cols: { Easy: 'Easy: core helpers', Medium: 'Medium: async and UI', Hard: 'Hard: full engines' },
    sections: { Easy: 'Easy: build the building blocks', Medium: 'Medium: async utilities and DOM widgets', Hard: 'Hard: deep clone, pub/sub and virtual DOM' },
    caption: 'Each arrow means "read this one first". Debounce leads directly into throttle, EventEmitter builds into the full Pub/Sub broker, and event delegation carries straight into accessible modals and a keyed virtual DOM.',
    labels: {
      'debounce': 'Implement debounce',
      'array-flat-polyfill': 'Array.flat polyfill',
      'event-delegation-helper': 'Event delegation',
      'throttle-leading-trailing': 'Throttle (lead/trail)',
      'custom-event-emitter': 'Custom EventEmitter',
      'promise-all-allsettled-polyfills': 'Promise combinators',
      'custom-modal-overlay': 'Accessible DOM modal',
      'deep-clone-full': 'Deep clone (full)',
      'pubsub-broker': 'Pub/Sub broker',
      'lightweight-virtual-dom': 'Lightweight VDOM'
    },
    edges: [
      ['debounce', 'throttle-leading-trailing'],
      ['array-flat-polyfill', 'deep-clone-full'],
      ['event-delegation-helper', 'custom-modal-overlay'],
      ['event-delegation-helper', 'lightweight-virtual-dom'],
      ['custom-event-emitter', 'pubsub-broker'],
      ['promise-all-allsettled-polyfills', 'pubsub-broker']
    ]
  },

  react: {
    code: 'rp',
    headline: 'React & Performance, explained from zero',
    intro: '37 guides from props vs state and why components re-render to profiling 5,000-row catalogs, Core Web Vitals, hydration bugs, Zustand leaks and Lighthouse CI. Assumes basic JavaScript and JSX.',
    cols: { Easy: 'Easy: mental model', Medium: 'Medium: hooks and debug', Hard: 'Hard: prod scale & CWV' },
    sections: { Easy: 'Easy: how React thinks and renders', Medium: 'Medium: real hooks, bugs and profiling', Hard: 'Hard: production performance, Next.js and state' },
    caption: 'Each arrow means "read this one first". Understanding re-renders, Context and Core Web Vitals unlocks the Profiler guide, stale-closure fixes, INP/LCP/CLS investigations and production Zustand/TanStack architecture.',
    labels: {
      'props-vs-state': 'Props vs state',
      'virtual-dom-reconciliation-keys': 'VDOM & list keys',
      'usestate-vs-useref': 'useState vs useRef',
      'what-causes-rerender': 'What causes re-render',
      'controlled-vs-uncontrolled': 'Controlled inputs',
      'useeffect-deps-cleanup': 'useEffect & cleanup',
      'strictmode-double-effects': 'StrictMode effects',
      'memo-usememo-usecallback': 'memo & useMemo',
      'react-context-rerenders': 'Context re-renders',
      'core-web-vitals-lcp-inp-cls': 'Core Web Vitals',
      'rules-of-hooks': 'Rules of hooks',
      'stale-closure-countdown': 'Stale closure debug',
      'fix-fetch-race': 'Fix fetch race',
      'custom-hooks-debounce-fetch': 'Custom debounce/fetch',
      'refactor-form-usereducer': 'Form with useReducer',
      'split-state-dispatch-context': 'Split contexts',
      'tabs-compound-components': 'Compound Tabs',
      'uselayouteffect-tooltip-flicker': 'useLayoutEffect',
      'error-boundaries-suspense': 'ErrorBoundary/Suspense',
      'react-lazy-code-splitting': 'React.lazy splitting',
      'virtualisation': 'List virtualisation',
      'react-profiler-slow-device-list': 'React Profiler',
      'catalog-5000-dom-gpu-heap': '5k catalog DOM/GPU',
      'inp-5000-filter-optimization': 'INP 620ms → <200ms',
      'cls-regression-nextjs-catalog': 'CLS 0.31 regression',
      'lcp-38s-nextjs-pdp': 'LCP 3.8s Next PDP',
      'tame-third-party-scripts': 'Third-party scripts',
      'memory-leak-8hr-retail-session': '8-hr memory leak',
      'zustand-rerender-storm': 'Zustand re-renders',
      'zustand-cross-user-ssr-leak': 'Zustand SSR leak',
      'tanstack-query-mfe': 'TanStack Query MFE',
      'hydration-mismatch-production': 'Hydration mismatch',
      'use-client-bundle-bloat': 'use client bloat',
      'instant-back-forward': 'Instant back/forward',
      'gssp-to-app-router': 'gSSP → App Router',
      'optimistic-add-to-cart-server-actions': 'Optimistic cart actions',
      'lighthouse-ci-pipeline': 'Lighthouse CI pipeline'
    },
    edges: [
      ['props-vs-state', 'refactor-form-usereducer'],
      ['virtual-dom-reconciliation-keys', 'virtualisation'],
      ['usestate-vs-useref', 'stale-closure-countdown'],
      ['what-causes-rerender', 'react-profiler-slow-device-list'],
      ['what-causes-rerender', 'zustand-rerender-storm'],
      ['controlled-vs-uncontrolled', 'refactor-form-usereducer'],
      ['useeffect-deps-cleanup', 'stale-closure-countdown'],
      ['useeffect-deps-cleanup', 'fix-fetch-race'],
      ['useeffect-deps-cleanup', 'custom-hooks-debounce-fetch'],
      ['strictmode-double-effects', 'memory-leak-8hr-retail-session'],
      ['memo-usememo-usecallback', 'react-profiler-slow-device-list'],
      ['memo-usememo-usecallback', 'inp-5000-filter-optimization'],
      ['react-context-rerenders', 'split-state-dispatch-context'],
      ['react-context-rerenders', 'tabs-compound-components'],
      ['core-web-vitals-lcp-inp-cls', 'inp-5000-filter-optimization'],
      ['core-web-vitals-lcp-inp-cls', 'cls-regression-nextjs-catalog'],
      ['core-web-vitals-lcp-inp-cls', 'lcp-38s-nextjs-pdp'],
      ['core-web-vitals-lcp-inp-cls', 'lighthouse-ci-pipeline'],
      ['virtualisation', 'catalog-5000-dom-gpu-heap'],
      ['react-lazy-code-splitting', 'use-client-bundle-bloat'],
      ['error-boundaries-suspense', 'hydration-mismatch-production'],
      ['fix-fetch-race', 'optimistic-add-to-cart-server-actions'],
      ['lcp-38s-nextjs-pdp', 'tame-third-party-scripts'],
      ['react-profiler-slow-device-list', 'inp-5000-filter-optimization'],
      ['zustand-rerender-storm', 'zustand-cross-user-ssr-leak'],
      ['use-client-bundle-bloat', 'gssp-to-app-router']
    ]
  },

  'modern-react': {
    code: 'mr',
    headline: 'Modern React, explained from zero',
    intro: '7 guides covering React 19 and 19.2: state batching, transitions, use() and Suspense, Actions, Server vs Client Components, choosing state management and the React Compiler.',
    cols: { Easy: 'Easy: state updates', Medium: 'Medium: React 19 core', Hard: 'Hard: architecture & 19.2' },
    sections: { Easy: 'Easy: batching and snapshots', Medium: 'Medium: concurrent UI and Server Components', Hard: 'Hard: state choices and React 19.2' },
    caption: 'Each arrow means "read this one first". State snapshots set up transitions and Actions, while Server vs Client Components and use() prepare you for state-management architecture and React 19.2.',
    labels: {
      'state': 'Why state waits',
      'use-transition-deferred': 'Transitions & deferred',
      'use-hook-suspense': 'use() & Suspense',
      'react19-forms-actions': 'React 19 Actions',
      'server-vs-client-components': 'Server vs Client',
      'choosing-state-management': 'State management guide',
      'react-19-2-activity-compiler': 'React 19.2 & Compiler'
    },
    edges: [
      ['state', 'use-transition-deferred'],
      ['state', 'react19-forms-actions'],
      ['use-transition-deferred', 'react-19-2-activity-compiler'],
      ['use-hook-suspense', 'server-vs-client-components'],
      ['react19-forms-actions', 'choosing-state-management'],
      ['server-vs-client-components', 'choosing-state-management'],
      ['server-vs-client-components', 'react-19-2-activity-compiler']
    ]
  },

  next: {
    code: 'nx',
    headline: 'Next.js, explained from zero',
    intro: '9 guides covering the App Router, rendering modes, streaming, Server Actions, proxy.ts, metadata, caching in Next.js 16, authentication and running Next.js in production.',
    cols: { Easy: 'Easy: foundations', Medium: 'Medium: routing & data', Hard: 'Hard: cache, auth & prod' },
    sections: { Easy: 'Easy: App Router from zero', Medium: 'Medium: rendering, routing and mutations', Hard: 'Hard: caching, security and production' },
    caption: 'Each arrow means "read this one first". Start with Next.js from zero and rendering modes—they power App Router caching, authentication boundaries and production deployments.',
    labels: {
      'nextjs-from-zero': 'Next.js from zero',
      'rendering-modes': 'CSR, SSR, SSG, ISR',
      'app-router-rendering': 'App Router rendering',
      'routing-and-proxy': 'Routing & proxy.ts',
      'server-actions-route-handlers': 'Actions & handlers',
      'seo-metadata-assets': 'SEO, images & fonts',
      'caching-revalidation-next16': 'Next 16 caching',
      'auth-security-nextjs': 'Auth & security',
      'nextjs-production': 'Running in production'
    },
    edges: [
      ['nextjs-from-zero', 'rendering-modes'],
      ['nextjs-from-zero', 'app-router-rendering'],
      ['nextjs-from-zero', 'routing-and-proxy'],
      ['nextjs-from-zero', 'server-actions-route-handlers'],
      ['nextjs-from-zero', 'seo-metadata-assets'],
      ['rendering-modes', 'caching-revalidation-next16'],
      ['app-router-rendering', 'caching-revalidation-next16'],
      ['routing-and-proxy', 'auth-security-nextjs'],
      ['server-actions-route-handlers', 'auth-security-nextjs'],
      ['caching-revalidation-next16', 'nextjs-production'],
      ['seo-metadata-assets', 'nextjs-production']
    ]
  },

  ts: {
    code: 'ts',
    headline: 'TypeScript, explained from zero',
    intro: '6 focused guides from any/unknown/never to discriminated unions, types from values, generic React components, branded Zod APIs and conditional/mapped types.',
    cols: { Easy: 'Easy: top & bottom types', Medium: 'Medium: everyday TS', Hard: 'Hard: React & type-level' },
    sections: { Easy: 'Easy: the safety basics', Medium: 'Medium: narrowing and deriving types', Hard: 'Hard: typing React, Zod and type-level code' },
    caption: 'Each arrow means "read this one first". Knowing unknown and never unlocks narrowing, which pairs with typeof/keyof to power React generics, Zod validation and conditional types.',
    labels: {
      'unknown': 'any, unknown, never',
      'ts-narrowing-unions': 'Narrowing & unions',
      'ts-types-from-values': 'Types from values',
      'ts-typing-react': 'Typing React',
      'ts-branded-zod': 'Branded types & Zod',
      'ts-conditional-mapped-types': 'Conditional & mapped'
    },
    edges: [
      ['unknown', 'ts-narrowing-unions'],
      ['unknown', 'ts-types-from-values'],
      ['ts-narrowing-unions', 'ts-branded-zod'],
      ['ts-narrowing-unions', 'ts-typing-react'],
      ['ts-types-from-values', 'ts-typing-react'],
      ['ts-types-from-values', 'ts-conditional-mapped-types']
    ]
  },

  css: {
    code: 'cs',
    headline: 'HTML & CSS, explained from zero',
    intro: '16 guides covering semantic HTML, the box model, specificity, Flexbox, Grid, stacking contexts, container queries, paint pipelines, keyboard focus, @layer, fluid clamp() and accessible modals.',
    cols: { Easy: 'Easy: core rules', Medium: 'Medium: layout & debug', Hard: 'Hard: modern & a11y' },
    sections: { Easy: 'Easy: HTML, box model and layout basics', Medium: 'Medium: debugging, queries and focus', Hard: 'Hard: cascade layers, GPU and accessible dialog' },
    caption: 'Each arrow means "read this one first". Specificity leads into @layer, Flexbox/Grid basics unlock overflow debugging and subgrid, and semantic HTML + keyboard focus unlock the accessible <dialog> modal.',
    labels: {
      'semantic-html-landmarks': 'Semantic landmarks',
      'box-model': 'Box model',
      'specificity': 'Why CSS fails',
      'specificity-calculation': 'Specificity math',
      'flexbox-grid-centering': 'Flex, Grid & center',
      'mobile-first-media-queries': 'Mobile-first media',
      'flex-grid-overflow-debugging': 'Overflow debugging',
      'z-index-stacking-contexts': 'Stacking contexts',
      'container-queries-product-card': 'Container queries',
      'reflow-repaint-composite': 'Reflow vs composite',
      'keyboard-navigation-focus': 'Keyboard & focus',
      'cascade-layers-third-party': 'Cascade @layer',
      'flex-sizing-intrinsic-subgrid': 'Intrinsic & subgrid',
      'fluid-typography-clamp': 'Fluid clamp() type',
      'gpu-layers-will-change-containment': 'GPU & containment',
      'accessible-modal-dialog-element': 'Accessible <dialog>'
    },
    edges: [
      ['semantic-html-landmarks', 'keyboard-navigation-focus'],
      ['specificity', 'specificity-calculation'],
      ['specificity-calculation', 'cascade-layers-third-party'],
      ['flexbox-grid-centering', 'flex-grid-overflow-debugging'],
      ['flexbox-grid-centering', 'flex-sizing-intrinsic-subgrid'],
      ['mobile-first-media-queries', 'container-queries-product-card'],
      ['mobile-first-media-queries', 'fluid-typography-clamp'],
      ['reflow-repaint-composite', 'gpu-layers-will-change-containment'],
      ['z-index-stacking-contexts', 'accessible-modal-dialog-element'],
      ['keyboard-navigation-focus', 'accessible-modal-dialog-element']
    ]
  },

  machine: {
    code: 'mc',
    headline: 'Machine Coding, explained from zero',
    intro: '30 timed React build challenges—from a 10-minute toggle switch to an autocomplete box, nested checkbox tree, virtualized list, file uploader and keyboard-accessible Kanban board.',
    cols: { Easy: 'Easy: single widgets', Medium: 'Medium: async & state', Hard: 'Hard: complex apps' },
    sections: { Easy: 'Easy: crisp single-component builds', Medium: 'Medium: popovers, timers and nested state', Hard: 'Hard: full production-grade UI systems' },
    caption: 'Each arrow means "read this one first". Simple toggles, accordions and tabs build the state and ARIA muscles you need for autocomplete, dropdowns, modals, virtualized lists and drag-and-drop Kanban boards.',
    labels: {
      'counter-quantity-stepper': 'Counter stepper',
      'toggle-switch': 'Toggle switch',
      'textarea-character-counter': 'Textarea counter',
      'progress-bar': 'Progress bar',
      'traffic-light': 'Traffic light',
      'password-field': 'Password field',
      'accordion': 'Accordion',
      'tabs-widget': 'Tabs widget',
      'todo-list': 'Todo list',
      'stopwatch-laps': 'Stopwatch & laps',
      'autocomplete-build': 'Autocomplete box',
      'dropdown-menu-button': 'Dropdown menu',
      'tooltip': 'Tooltip',
      'pagination-ellipsis': 'Pagination ellipsis',
      'countdown-timer': 'Countdown timer',
      'otp-input': 'OTP input',
      'tags-chips-input': 'Tags / chips input',
      'image-carousel': 'Image carousel',
      'multi-step-form-wizard': 'Multi-step wizard',
      'nested-checkbox-tree': 'Nested checkboxes',
      'tic-tac-toe-nxn': 'Tic-Tac-Toe NxN',
      'star-rating': 'Star rating',
      'accessible-modal-component': 'Accessible modal',
      'toast-notification-system': 'Toast notifications',
      'infinite-scroll-feed': 'Infinite scroll',
      'virtualized-list-dynamic-heights': 'Virtualized list',
      'data-table': 'Data table',
      'nested-comments': 'Nested comments',
      'file-uploader': 'File uploader',
      'kanban-board': 'Kanban drag & drop'
    },
    edges: [
      ['counter-quantity-stepper', 'star-rating'],
      ['toggle-switch', 'dropdown-menu-button'],
      ['textarea-character-counter', 'tags-chips-input'],
      ['progress-bar', 'file-uploader'],
      ['traffic-light', 'countdown-timer'],
      ['password-field', 'multi-step-form-wizard'],
      ['accordion', 'nested-checkbox-tree'],
      ['tabs-widget', 'dropdown-menu-button'],
      ['tabs-widget', 'tooltip'],
      ['todo-list', 'nested-comments'],
      ['todo-list', 'kanban-board'],
      ['stopwatch-laps', 'countdown-timer'],
      ['stopwatch-laps', 'image-carousel'],
      ['dropdown-menu-button', 'accessible-modal-component'],
      ['tooltip', 'toast-notification-system'],
      ['nested-checkbox-tree', 'data-table'],
      ['pagination-ellipsis', 'data-table'],
      ['infinite-scroll-feed', 'virtualized-list-dynamic-heights']
    ]
  },

  extras: {
    code: 'ex',
    headline: 'Coding Extras, explained from zero',
    intro: '13 more classic coding-round prompts: hash maps, lodash helpers, memoize, LRU cache, retry with backoff, concurrency pools, calendar grids, undo/redo, file trees, Cmd+K palettes and chat UIs.',
    cols: { Easy: 'Easy: core helpers', Medium: 'Medium: cache & async', Hard: 'Hard: interactive UIs' },
    sections: { Easy: 'Easy: maps, grouping and memoize', Medium: 'Medium: paths, caching, retry and dates', Hard: 'Hard: editors, trees, palettes and chat' },
    caption: 'Each arrow means "read this one first". Memoize leads into LRU caching, retry backoff pairs with concurrency pools, and lodash helpers/path utilities set up trees, command palettes and undo/redo.',
    labels: {
      'two-sum': 'Two Sum & hash maps',
      'lodash-style-helpers': 'groupBy, chunk, uniq',
      'memoize': 'Implement memoize',
      'get-set-by-path': 'get / set by path',
      'lru-cache': 'LRU cache',
      'retry-backoff-jitter': 'Retry with backoff',
      'concurrency-promise-pool': 'Promise pool',
      'calendar-date-picker': 'Calendar date picker',
      'text-editor-undo-redo': 'Undo / redo editor',
      'resizable-split-pane': 'Resizable split pane',
      'file-explorer-tree': 'File explorer tree',
      'command-palette-cmd-k': 'Cmd+K palette',
      'chat-ui-autoscroll-optimistic': 'Chat UI & autoscroll'
    },
    edges: [
      ['two-sum', 'lru-cache'],
      ['memoize', 'lru-cache'],
      ['lodash-style-helpers', 'command-palette-cmd-k'],
      ['get-set-by-path', 'file-explorer-tree'],
      ['retry-backoff-jitter', 'concurrency-promise-pool'],
      ['retry-backoff-jitter', 'chat-ui-autoscroll-optimistic'],
      ['calendar-date-picker', 'command-palette-cmd-k']
    ]
  },

  method: {
    code: 'sm',
    headline: 'System Design Method, explained from zero',
    intro: '8 guides: start with a repeatable framework for any frontend system design interview, then walk through autocomplete, chat, dashboards, offline-first, video streaming, design systems and collaborative editing.',
    sections: {
      Easy: 'Easy: the repeatable framework',
      Hard: 'Hard: full end-to-end systems'
    },
    columns: [
      { title: 'Step 1: the method', level: 'Easy', ids: ['design-method'] },
      { title: 'Core client systems', level: 'Hard', ids: ['design-autocomplete-e2e', 'design-chat-app', 'design-realtime-dashboard', 'design-offline-first-app'] },
      { title: 'Media, DS & collab', level: 'Hard', ids: ['design-video-player-hls', 'design-system-component-library', 'design-collaborative-editor'] }
    ],
    caption: 'Each arrow means "read this one first". Learn the repeatable interview method first—every deep system design walkthrough applies the same steps, with chat and offline-first directly preparing collaborative editing.',
    labels: {
      'design-method': 'Design interview method',
      'design-autocomplete-e2e': 'Autocomplete E2E',
      'design-chat-app': 'Chat application',
      'design-realtime-dashboard': 'Real-time dashboard',
      'design-offline-first-app': 'Offline-first app',
      'design-video-player-hls': 'Video player (HLS)',
      'design-system-component-library': 'Design system library',
      'design-collaborative-editor': 'Collaborative editor'
    },
    edges: [
      ['design-method', 'design-autocomplete-e2e'],
      ['design-method', 'design-chat-app'],
      ['design-method', 'design-realtime-dashboard'],
      ['design-method', 'design-offline-first-app'],
      ['design-chat-app', 'design-collaborative-editor'],
      ['design-offline-first-app', 'design-collaborative-editor'],
      ['design-realtime-dashboard', 'design-video-player-hls'],
      ['design-method', 'design-system-component-library']
    ]
  },

  design: {
    code: 'sd',
    headline: 'System Design, explained from zero',
    intro: '36 guides covering browser networking, rendering strategies, caching, APIs, feeds, offline service workers, and a full 15-guide micro-frontend architecture track using Module Federation.',
    cols: { Easy: 'Easy: building blocks', Medium: 'Medium: real products', Hard: 'Hard: micro-frontends' },
    sections: { Easy: 'Easy: web architecture primitives', Medium: 'Medium: everyday product design', Hard: 'Hard: micro-frontends at scale' },
    caption: 'Each arrow means "read this one first". The Easy web primitives feed directly into Medium product architectures (feeds, search, API clients, offline), which unlock every micro-frontend trade-off in the Hard column.',
    labels: {
      'critical-rendering-path': 'Critical render path',
      'design-csr-ssr-ssg-isr': 'CSR, SSR, SSG, ISR',
      'http-caching-etag': 'HTTP caching & ETag',
      'cdn-cache-key': 'CDN cache keys',
      'same-origin-cors': 'Same-origin & CORS',
      'browser-storage-options': 'Browser storage',
      'rest-vs-graphql-frontend': 'REST vs GraphQL',
      'offset-vs-cursor-pagination': 'Offset vs cursor',
      'realtime-polling-sse-ws': 'Polling, SSE & WS',
      'lazy-loading-code-splitting': 'Lazy load & split',
      'feed': 'Infinite news feed',
      'news-feed-client-data-layer': 'Feed data layer',
      'responsive-product-image-gallery': 'Product image gallery',
      'url-driven-search-filters': 'URL search filters',
      'frontend-api-client': 'Frontend API client',
      'form-autosave-drafts-conflicts': 'Form autosave',
      'notification-bell-realtime-tabs': 'Notification bell',
      'service-worker-caching-strategies': 'Service worker cache',
      'client-feature-flags-no-flicker': 'Feature flags',
      'analytics-client-batching-beacon': 'Analytics client',
      'design-frontend-i18n': 'Frontend i18n design',
      'migrate-monolith-to-mfe': 'Monolith → MFE',
      'mfe-remote-entry-contracts': 'Remote-entry contracts',
      'mfe-federated-nextjs-routing': 'Federated Next routing',
      'mfe-cross-communication': 'Cross-MFE comms',
      'mfe-fault-isolation-degradation': 'Fault isolation',
      'mfe-react-version-skew': 'React version skew',
      'mfe-design-system-distribution': 'MFE design system',
      'mfe-auth-bff-step-up': 'MFE auth & BFF',
      'mfe-ssr-versions-hydration-cache': 'Federated SSR cache',
      'mfe-cut-lcp-pdp': 'Cut LCP on 4 remotes',
      'mfe-concurrent-ab-experiments': '30 A/B experiments',
      'mfe-partner-remote-checkout-sandbox': 'Partner remote sandbox',
      'mfe-independent-deploys-canaries': 'Independent canaries',
      'mfe-observability-team-attribution': 'Team attribution',
      'mfe-cross-device-upgrade-flow': 'Cross-device flow'
    },
    edges: [
      ['critical-rendering-path', 'responsive-product-image-gallery'],
      ['critical-rendering-path', 'mfe-cut-lcp-pdp'],
      ['design-csr-ssr-ssg-isr', 'mfe-ssr-versions-hydration-cache'],
      ['http-caching-etag', 'service-worker-caching-strategies'],
      ['cdn-cache-key', 'client-feature-flags-no-flicker'],
      ['cdn-cache-key', 'mfe-concurrent-ab-experiments'],
      ['same-origin-cors', 'mfe-partner-remote-checkout-sandbox'],
      ['browser-storage-options', 'form-autosave-drafts-conflicts'],
      ['browser-storage-options', 'mfe-cross-device-upgrade-flow'],
      ['rest-vs-graphql-frontend', 'frontend-api-client'],
      ['offset-vs-cursor-pagination', 'feed'],
      ['offset-vs-cursor-pagination', 'news-feed-client-data-layer'],
      ['realtime-polling-sse-ws', 'notification-bell-realtime-tabs'],
      ['lazy-loading-code-splitting', 'migrate-monolith-to-mfe'],
      ['feed', 'news-feed-client-data-layer'],
      ['frontend-api-client', 'mfe-auth-bff-step-up'],
      ['client-feature-flags-no-flicker', 'mfe-concurrent-ab-experiments'],
      ['analytics-client-batching-beacon', 'mfe-observability-team-attribution'],
      ['migrate-monolith-to-mfe', 'mfe-remote-entry-contracts'],
      ['migrate-monolith-to-mfe', 'mfe-independent-deploys-canaries'],
      ['mfe-remote-entry-contracts', 'mfe-fault-isolation-degradation']
    ]
  },

  security: {
    code: 'sc',
    headline: 'Frontend Security, explained from zero',
    intro: '7 essential guides covering XSS, cookies/SameSite/CSRF, token storage, CSP headers, OAuth 2.0 + PKCE, Trusted Types and supply-chain hardening.',
    cols: { Easy: 'Easy: core threat', Medium: 'Medium: browser defenses', Hard: 'Hard: enterprise hardening' },
    sections: { Easy: 'Easy: understanding XSS', Medium: 'Medium: cookies, tokens and CSP', Hard: 'Hard: OAuth, Trusted Types and supply chain' },
    caption: 'Each arrow means "read this one first". Start with XSS, then learn cookies/CSRF, token storage and CSP—they unlock OAuth with PKCE, Trusted Types and third-party script sandboxing.',
    labels: {
      'xss': 'Cross-site scripting',
      'cookies-samesite-csrf': 'Cookies, SameSite, CSRF',
      'auth-token-storage': 'Auth token storage',
      'security-headers-csp': 'Headers & CSP',
      'oauth-pkce-sso-logout': 'OAuth 2.0 + PKCE',
      'trusted-types-dom-sinks': 'Trusted Types',
      'supply-chain-third-party-sri': 'Supply chain & SRI'
    },
    edges: [
      ['xss', 'security-headers-csp'],
      ['xss', 'auth-token-storage'],
      ['xss', 'trusted-types-dom-sinks'],
      ['cookies-samesite-csrf', 'auth-token-storage'],
      ['cookies-samesite-csrf', 'oauth-pkce-sso-logout'],
      ['auth-token-storage', 'oauth-pkce-sso-logout'],
      ['security-headers-csp', 'trusted-types-dom-sinks'],
      ['security-headers-csp', 'supply-chain-third-party-sri']
    ]
  },

  testing: {
    code: 'tg',
    headline: 'Testing Strategy, explained from zero',
    intro: '6 guides from "what should I test?" to React Testing Library, MSW network mocking, automated accessibility checks in CI, contract tests and visual regression.',
    cols: { Easy: 'Easy: what to test', Medium: 'Medium: core tools', Hard: 'Hard: CI confidence' },
    sections: { Easy: 'Easy: picking tests that pay off', Medium: 'Medium: strategy, RTL and MSW', Hard: 'Hard: accessibility, contracts and visual checks' },
    caption: 'Each arrow means "read this one first". Decide what to test first, pick the pyramid/trophy mix, practise RTL and MSW, then automate accessibility and contract/visual safety nets in CI.',
    labels: {
      'test-what': 'What should you test?',
      'frontend-testing-strategy': 'Testing strategy',
      'rtl-jest-vitest-behaviour': 'RTL & Vitest behaviour',
      'mock-network-msw': 'Mock network with MSW',
      'accessibility-testing-ci-axe': 'A11y testing & axe',
      'contract-tests-visual-regression': 'Contract & visual tests'
    },
    edges: [
      ['test-what', 'frontend-testing-strategy'],
      ['test-what', 'rtl-jest-vitest-behaviour'],
      ['frontend-testing-strategy', 'contract-tests-visual-regression'],
      ['rtl-jest-vitest-behaviour', 'mock-network-msw'],
      ['rtl-jest-vitest-behaviour', 'accessibility-testing-ci-axe'],
      ['mock-network-msw', 'contract-tests-visual-regression']
    ]
  },

  ai: {
    code: 'ai',
    headline: 'AI Interfaces, explained from zero',
    intro: '6 practical guides for building AI features in the browser: prompts and tokens, streaming replies, resilient chat UIs, safe markdown rendering, tool calls/generative UI and latency/cost/evals.',
    cols: { Easy: 'Easy: AI basics', Medium: 'Medium: streaming chat', Hard: 'Hard: safety & gen UI' },
    sections: { Easy: 'Easy: how AI features work', Medium: 'Medium: streaming and chat UX', Hard: 'Hard: safety, tool calls and evaluation' },
    caption: 'Each arrow means "read this one first". Basics explain why API keys live on the server; streaming powers chat UIs, which then require safe rendering, structured tool calls and latency/cost guardrails.',
    labels: {
      'ai-feature-basics-frontend': 'AI basics for frontend',
      'streaming': 'Streaming replies',
      'ai-chat-ui-state-scroll': 'Chat UI & scroll',
      'rendering-model-output-safely': 'Safe model output',
      'structured-output-tool-calls-gen-ui': 'Tool calls & gen UI',
      'ai-latency-cost-a11y-eval': 'Latency, cost & evals'
    },
    edges: [
      ['ai-feature-basics-frontend', 'streaming'],
      ['ai-feature-basics-frontend', 'ai-latency-cost-a11y-eval'],
      ['streaming', 'ai-chat-ui-state-scroll'],
      ['ai-chat-ui-state-scroll', 'rendering-model-output-safely'],
      ['ai-chat-ui-state-scroll', 'structured-output-tool-calls-gen-ui'],
      ['rendering-model-output-safely', 'structured-output-tool-calls-gen-ui']
    ]
  },

  platform: {
    code: 'pa',
    headline: 'Platform APIs, explained from zero',
    intro: '5 guides to modern browser capabilities: IntersectionObserver, the other Observer APIs, Web Workers & OffscreenCanvas, Streams API and WebAssembly.',
    cols: { Easy: 'Easy: viewport sensing', Medium: 'Medium: observers & workers', Hard: 'Hard: streams & wasm' },
    sections: { Easy: 'Easy: IntersectionObserver', Medium: 'Medium: all four observers and workers', Hard: 'Hard: Streams API and WebAssembly' },
    caption: 'Each arrow means "read this one first". Start with IntersectionObserver before expanding to all four observers, and understand Web Workers before evaluating Streams and WebAssembly.',
    labels: {
      'intersection': 'IntersectionObserver',
      'observer-apis-four': 'All 4 Observer APIs',
      'web-workers-offscreencanvas': 'Web Workers & canvas',
      'streams-api-streaming-fetch': 'Streams API & fetch',
      'webassembly-when-it-wins': 'WebAssembly basics'
    },
    edges: [
      ['intersection', 'observer-apis-four'],
      ['observer-apis-four', 'web-workers-offscreencanvas'],
      ['web-workers-offscreencanvas', 'streams-api-streaming-fetch'],
      ['web-workers-offscreencanvas', 'webassembly-when-it-wins']
    ]
  },

  staff: {
    code: 'st',
    headline: 'Staff Skills, explained from zero',
    intro: '7 leadership guides for senior and staff frontend loops: writing RFCs, paying down tech debt, mentoring, influencing without authority, estimation, large migrations and blameless postmortems.',
    cols: { Medium: 'Medium: day-to-day lead', Hard: 'Hard: org-wide impact' },
    sections: { Medium: 'Medium: RFCs, debt and mentoring', Hard: 'Hard: influence, migrations and incidents' },
    caption: 'Each arrow means "read this one first". Writing strong RFCs and partnering with product on tech debt underpin cross-team influence, scoping and large multi-quarter migrations.',
    labels: {
      'staff-rfc-design-doc': 'RFCs & design docs',
      'staff-tech-debt-business': 'Tech debt & business',
      'staff-mentoring-code-review': 'Mentoring & review',
      'staff-influence-without-authority': 'Influence w/o authority',
      'staff-estimating-roadmapping': 'Estimating & roadmaps',
      'migration': 'Leading big migrations',
      'staff-incident-blameless-postmortem': 'Incidents & postmortems'
    },
    edges: [
      ['staff-rfc-design-doc', 'staff-influence-without-authority'],
      ['staff-rfc-design-doc', 'migration'],
      ['staff-tech-debt-business', 'staff-estimating-roadmapping'],
      ['staff-tech-debt-business', 'migration'],
      ['staff-mentoring-code-review', 'staff-influence-without-authority'],
      ['staff-mentoring-code-review', 'staff-incident-blameless-postmortem']
    ]
  },

  behavioural: {
    code: 'bh',
    headline: 'Behavioural story bank, explained from zero',
    intro: '13 prompts covering the full "tell me about a time…" loop. Learn the STAR structure first, then draft your own stories in the My notes box on each question.',
    cols: { Easy: 'Easy: framing & intro', Medium: 'Medium: core stories', Hard: 'Hard: high-stakes calls' },
    sections: { Easy: 'Easy: your intro and the STAR format', Medium: 'Medium: everyday leadership stories', Hard: 'Hard: ambiguity and production incidents' },
    caption: 'Each arrow means "read this one first". Master your intro and STAR format first—every story prompt below uses the same concise Situation-Task-Action-Result structure.',
    labels: {
      'beh-tell-me-about-yourself': 'Tell me about yourself',
      'star': 'STAR answer format',
      'beh-proudest-project': 'Proudest project',
      'beh-failed-missed-deadline': 'Missed deadline / fail',
      'beh-conflict-peer-senior': 'Peer / senior conflict',
      'beh-disagree-and-commit': 'Disagree and commit',
      'beh-cross-team-dependency': 'Cross-team blocker',
      'beh-mentoring-junior': 'Mentoring a teammate',
      'beh-push-back-scope': 'Push back on scope',
      'beh-quality-vs-speed': 'Quality vs speed',
      'beh-ambiguous-problem': 'Ambiguous problem',
      'beh-incomplete-data-decision': 'Incomplete data call',
      'beh-production-incident': 'Production incident'
    },
    edges: [
      ['beh-tell-me-about-yourself', 'beh-proudest-project'],
      ['star', 'beh-proudest-project'],
      ['star', 'beh-failed-missed-deadline'],
      ['star', 'beh-conflict-peer-senior'],
      ['star', 'beh-cross-team-dependency'],
      ['star', 'beh-mentoring-junior'],
      ['star', 'beh-quality-vs-speed'],
      ['star', 'beh-ambiguous-problem'],
      ['beh-ambiguous-problem', 'beh-incomplete-data-decision'],
      ['beh-quality-vs-speed', 'beh-production-incident']
    ]
  },

  redux: {
    code: 'rx',
    headline: 'Redux & React Router, explained from zero',
    intro: '6 enterprise React guides: Redux data flow, Redux Toolkit, memoised selectors with reselect, RTK Query vs TanStack Query, React Router v6 data routes and middleware internals.',
    cols: { Easy: 'Easy: core loop', Medium: 'Medium: RTK & routing', Hard: 'Hard: middleware' },
    sections: { Easy: 'Easy: unidirectional data flow', Medium: 'Medium: Toolkit, selectors and routing', Hard: 'Hard: middleware internals and sagas' },
    caption: 'Each arrow means "read this one first". Start with one-way Redux data flow, then move into Redux Toolkit, selectors and RTK Query before writing middleware from scratch.',
    labels: {
      'redux-flow': 'Redux data flow',
      'redux-toolkit': 'Redux Toolkit (RTK)',
      'redux-selectors': 'Selectors & reselect',
      'rtk-query-vs-tanstack-query': 'RTK Query vs TanStack',
      'react-router-v6': 'React Router v6',
      'redux-middleware': 'Middleware & sagas'
    },
    edges: [
      ['redux-flow', 'redux-toolkit'],
      ['redux-flow', 'redux-selectors'],
      ['redux-toolkit', 'rtk-query-vs-tanstack-query'],
      ['redux-toolkit', 'redux-middleware'],
      ['redux-selectors', 'redux-middleware']
    ]
  },

  lld: {
    code: 'll',
    headline: 'LLD & Patterns, explained from zero',
    intro: '6 low-level frontend design guides: event emitters, dependency injection, SOLID and classic patterns, reusable component APIs, small state stores and plugin/middleware pipelines.',
    cols: { Medium: 'Medium: core patterns', Hard: 'Hard: extensible systems' },
    sections: { Medium: 'Medium: everyday frontend patterns', Hard: 'Hard: plugin and middleware pipelines' },
    caption: 'Each arrow means "read this one first". EventEmitter, DI and SOLID patterns come together when designing component APIs, state stores and composable plugin pipelines.',
    labels: {
      'event-emitter': 'Event emitter design',
      'dependency-injection': 'Dependency injection',
      'solid-patterns': 'SOLID & GoF patterns',
      'component-api-design': 'Component API design',
      'state-store-design': 'Small state store',
      'plugin-pipeline': 'Plugin pipeline'
    },
    edges: [
      ['event-emitter', 'state-store-design'],
      ['dependency-injection', 'plugin-pipeline'],
      ['solid-patterns', 'plugin-pipeline'],
      ['solid-patterns', 'component-api-design']
    ]
  },

  rapid: {
    code: 'rf',
    headline: 'Rapid Fire quizzes, ready for screening calls',
    intro: '5 quick-hit guides and 15-question interactive quizzes covering var/let/const, HTML/CSS/browser trivia, JS output prediction, JS internals and React trivia.',
    cols: { Easy: 'Easy: quick warm-up', Medium: 'Medium: 15-Q quizzes' },
    sections: { Easy: 'Easy: quick fundamentals', Medium: 'Medium: interactive rapid-fire rounds' },
    caption: 'Each arrow means "read this one first". Warm up on var/let/const and HTML/CSS trivia before tackling JS output prediction and React rapid-fire quizzes.',
    labels: {
      'let-var': 'var, let, const (1 min)',
      'html-css-browser-rapid-fire': 'HTML/CSS rapid-fire',
      'js-output-prediction': 'JS output (15 Qs)',
      'js-rapid-fire': 'JS trivia (15 Qs)',
      'react-rapid-fire': 'React trivia (15 Qs)'
    },
    edges: [
      ['let-var', 'js-output-prediction'],
      ['let-var', 'js-rapid-fire'],
      ['html-css-browser-rapid-fire', 'react-rapid-fire']
    ]
  },

  styling: {
    code: 'ms',
    headline: 'Modern CSS & Styling, explained from zero',
    intro: '6 guides on modern styling systems: custom properties and design tokens, container queries, Tailwind vs CSS Modules vs CSS-in-JS, oklch/color-mix/dark mode, FLIP/WAAPI animations and :has()/nesting.',
    cols: { Medium: 'Medium: modern core', Hard: 'Hard: motion & production' },
    sections: { Medium: 'Medium: tokens, queries and colour', Hard: 'Hard: animation and modern CSS in production' },
    caption: 'Each arrow means "read this one first". Custom properties and styling trade-offs feed cleanly into View Transitions/WAAPI animations and modern selectors like :has() and nesting.',
    labels: {
      'custom-properties-tokens': 'Tokens & @property',
      'container-queries': 'Media vs container',
      'styling-approaches': 'Styling compared',
      'modern-colour': 'oklch & dark mode',
      'css-animation': 'FLIP, WAAPI & motion',
      'modern-css-production': ':has(), nesting, scroll'
    },
    edges: [
      ['custom-properties-tokens', 'modern-css-production'],
      ['container-queries', 'modern-css-production'],
      ['styling-approaches', 'css-animation'],
      ['modern-colour', 'css-animation']
    ]
  },

  wc: {
    code: 'wc',
    headline: 'Web Components, explained from zero',
    intro: '4 guides covering custom elements, lifecycle callbacks and form-associated elements, shadow DOM styling/slots/accessibility and shipping Web Components in production.',
    cols: { Medium: 'Medium: browser specs', Hard: 'Hard: production use' },
    sections: { Medium: 'Medium: elements, lifecycle and shadow DOM', Hard: 'Hard: Lit, interop and SSR in production' },
    caption: 'Each arrow means "read this one first". Read the three spec guides in order before weighing framework interop, Lit, SSR and design-system trade-offs in production.',
    labels: {
      'custom-element': 'What is a web component',
      'custom-element-lifecycle': 'Lifecycle & forms',
      'shadow-dom-slots-a11y': 'Shadow DOM & slots',
      'web-components-production': 'WC in production'
    },
    edges: [
      ['custom-element', 'custom-element-lifecycle'],
      ['custom-element-lifecycle', 'shadow-dom-slots-a11y'],
      ['shadow-dom-slots-a11y', 'web-components-production']
    ]
  },

  i18n: {
    code: 'i18',
    headline: 'Internationalisation, explained from zero',
    intro: '7 guides covering locales and Unicode, the Intl APIs, storing dates and time zones, translating React apps with ICU MessageFormat, RTL layout and operating i18n at scale.',
    cols: { Easy: 'Easy: locales & Intl', Medium: 'Medium: dates & React', Hard: 'Hard: RTL & scale' },
    sections: { Easy: 'Easy: locales, Unicode and Intl basics', Medium: 'Medium: time zones and translating React', Hard: 'Hard: RTL layout and global scale' },
    caption: 'Each arrow means "read this one first". Locale tags and Unicode prepare you for Intl APIs and time zones, which feed directly into translating React, RTL logical CSS and caching at scale.',
    labels: {
      'i18n-basics': 'Locales & Unicode',
      'intl': 'Number & date format',
      'intl-apis': 'Intl APIs in depth',
      'dates-time-zones': 'Dates & time zones',
      'translating-react-app': 'Translating React',
      'rtl-layout': 'RTL & logical CSS',
      'i18n-at-scale': 'i18n at scale'
    },
    edges: [
      ['i18n-basics', 'intl-apis'],
      ['i18n-basics', 'translating-react-app'],
      ['intl', 'intl-apis'],
      ['intl', 'dates-time-zones'],
      ['intl-apis', 'translating-react-app'],
      ['dates-time-zones', 'i18n-at-scale'],
      ['translating-react-app', 'rtl-layout'],
      ['translating-react-app', 'i18n-at-scale']
    ]
  },

  obs: {
    code: 'ob',
    headline: 'Observability & Tooling, explained from zero',
    intro: '7 guides covering frontend observability pillars, Core Web Vitals, real-user monitoring, error tracking with source maps, how bundlers work, monorepos and safe rollouts.',
    cols: { Easy: 'Easy: observability 101', Medium: 'Medium: telemetry & build', Hard: 'Hard: monorepos & rollout' },
    sections: { Easy: 'Easy: logs, errors, metrics and traces', Medium: 'Medium: RUM, errors and bundlers', Hard: 'Hard: monorepos and shipping safely' },
    caption: 'Each arrow means "read this one first". Core Web Vitals feed directly into real-user monitoring, source maps and bundlers power monorepos, and telemetry unlocks safe staged rollouts.',
    labels: {
      'frontend-observability': 'Observability basics',
      'vitals': 'Core Web Vitals',
      'real-user-monitoring': 'RUM telemetry',
      'frontend-error-monitoring': 'Error monitoring',
      'bundlers': 'How bundlers work',
      'monorepos': 'Monorepos & caching',
      'shipping-safely': 'Flags & safe rollouts'
    },
    edges: [
      ['frontend-observability', 'real-user-monitoring'],
      ['frontend-observability', 'frontend-error-monitoring'],
      ['vitals', 'real-user-monitoring'],
      ['bundlers', 'monorepos'],
      ['real-user-monitoring', 'shipping-safely'],
      ['frontend-error-monitoring', 'shipping-safely']
    ]
  }
};
