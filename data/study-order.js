// The one-by-one study order. Read by scripts/build-manifest.js, which writes the guides to
// data/manifest.js in this order. The question list and the Previous and Next links follow it.
//
// Every guide stands here exactly once, and never before a guide in its own `prereqs`:
// `npm run build` stops if one is missing or comes too early.
//
// A stage is [name, guide ids, optional note on who needs it].
const STUDY_ORDER = [
  ['Web Foundations', [
    'page-load', 'html-basics', 'html-forms', 'accessibility-basics', 'css-basics', 'css-layout', 'js-basics',
    'js-objects-arrays', 'dom-events', 'async-js', 'devtools', 'git-basics', 'npm-bundlers', 'ts-basics',
    'react-basics', 'testing-basics', 'performance-basics', 'security-basics', 'big-o-basics'
  ]],
  ['JavaScript: the language', [
    'var-let-const', 'equality-coercion', 'this-rules', 'closures', 'prototypes-classes', 'shallow-deep-copy',
    'js-dom-events', 'esm-vs-cjs', 'vite-dev-vs-prod', 'event-loop', 'promise-combinators', 'async-await-waterfalls',
    'debounce', 'array-flat-polyfill', 'debounce-throttle-full', 'map-filter-reduce-spec', 'curry-compose-pipe',
    'deep-equal', 'typed-event-emitter', 'unknown', 'ts-generics-utility', 'find-memory-leak', 'vitest-async-mocking'
  ]],
  ['JavaScript: internals', [
    'execution-context-tdz', 'closures-loops-sibling-leak', 'optional-chaining-edge-cases',
    'predict-event-loop-output', 'async-errors-boundaries', 'promise-internals', 'cancellation-abort-backpressure',
    'esm-cycles-tdz-prod', 'vite-dev-works-build-breaks'
  ]],
  ['JavaScript: coding rounds', [
    'throttle-leading-trailing', 'event-delegation-helper', 'custom-event-emitter',
    'promise-all-allsettled-polyfills', 'custom-modal-overlay', 'deep-clone-full', 'pubsub-broker',
    'retry-backoff-jitter'
  ]],
  ['React', [
    'props-vs-state', 'virtual-dom-reconciliation-keys', 'usestate-vs-useref', 'what-causes-rerender',
    'controlled-vs-uncontrolled', 'useeffect-deps-cleanup', 'strictmode-double-effects', 'memo-usememo-usecallback',
    'react-context-rerenders', 'critical-rendering-path', 'core-web-vitals-lcp-inp-cls', 'rules-of-hooks',
    'stale-closure-countdown', 'fix-fetch-race', 'custom-hooks-debounce-fetch', 'refactor-form-usereducer',
    'split-state-dispatch-context', 'tabs-widget', 'tabs-compound-components', 'uselayouteffect-tooltip-flicker',
    'error-boundaries-suspense', 'react-lazy-code-splitting', 'virtualisation', 'react-profiler-slow-device-list',
    'lightweight-virtual-dom'
  ]],
  ['Servers, caching and security', [
    'nextjs-from-zero', 'design-csr-ssr-ssg-isr', 'http-caching-etag', 'cdn-cache-key', 'same-origin-cors',
    'browser-storage-options', 'rest-vs-graphql-frontend', 'offset-vs-cursor-pagination', 'realtime-polling-sse-ws',
    'lazy-loading-code-splitting', 'xss', 'cookies-samesite-csrf', 'frontend-api-client', 'auth-token-storage',
    'security-headers-csp'
  ]],
  ['Modern React and Next.js', [
    'state', 'use-transition-deferred', 'use-hook-suspense', 'react19-forms-actions', 'server-vs-client-components',
    'rendering-modes', 'app-router-rendering', 'routing-and-proxy', 'server-actions-route-handlers',
    'seo-metadata-assets', 'caching-revalidation-next16', 'auth-security-nextjs', 'nextjs-production'
  ]],
  ['React in production', [
    'hydration-mismatch-production', 'gssp-to-app-router', 'catalog-5000-dom-gpu-heap',
    'inp-5000-filter-optimization', 'cls-regression-nextjs-catalog', 'lcp-38s-nextjs-pdp', 'tame-third-party-scripts',
    'memory-leak-8hr-retail-session', 'zustand-rerender-storm', 'zustand-cross-user-ssr-leak',
    'use-client-bundle-bloat', 'instant-back-forward', 'optimistic-add-to-cart-server-actions',
    'lighthouse-ci-pipeline', 'choosing-state-management', 'react-19-2-activity-compiler'
  ]],
  ['TypeScript', [
    'ts-narrowing-unions', 'ts-types-from-values', 'ts-typing-react', 'ts-branded-zod', 'ts-conditional-mapped-types'
  ]],
  ['HTML and CSS', [
    'semantic-html-landmarks', 'box-model', 'specificity', 'specificity-calculation', 'flexbox-grid-centering',
    'mobile-first-media-queries', 'flex-grid-overflow-debugging', 'z-index-stacking-contexts',
    'container-queries-product-card', 'reflow-repaint-composite', 'keyboard-navigation-focus',
    'cascade-layers-third-party', 'flex-sizing-intrinsic-subgrid', 'fluid-typography-clamp',
    'gpu-layers-will-change-containment', 'accessible-modal-dialog-element'
  ]],
  ['Machine coding', [
    'counter-quantity-stepper', 'toggle-switch', 'textarea-character-counter', 'progress-bar', 'traffic-light',
    'password-field', 'accordion', 'todo-list', 'stopwatch-laps', 'autocomplete-build', 'dropdown-menu-button',
    'tooltip', 'pagination-ellipsis', 'countdown-timer', 'otp-input', 'tags-chips-input', 'image-carousel',
    'multi-step-form-wizard', 'nested-checkbox-tree', 'tic-tac-toe-nxn', 'concurrency-promise-pool', 'intersection',
    'star-rating', 'accessible-modal-component', 'toast-notification-system', 'infinite-scroll-feed',
    'virtualized-list-dynamic-heights', 'data-table', 'nested-comments', 'file-uploader', 'kanban-board'
  ]],
  ['Coding extras', [
    'two-sum', 'lodash-style-helpers', 'memoize', 'get-set-by-path', 'lru-cache', 'calendar-date-picker',
    'text-editor-undo-redo', 'resizable-split-pane', 'file-explorer-tree', 'command-palette-cmd-k',
    'chat-ui-autoscroll-optimistic'
  ]],
  ['Testing and monitoring', [
    'test-what', 'frontend-testing-strategy', 'rtl-jest-vitest-behaviour', 'mock-network-msw',
    'playwright-network-mocking', 'playwright-flaky-e2e', 'accessibility-testing-ci-axe',
    'contract-tests-visual-regression', 'frontend-observability', 'vitals', 'real-user-monitoring',
    'frontend-error-monitoring'
  ]],
  ['System design: the method and products', [
    'design-method', 'design-autocomplete-e2e', 'design-chat-app', 'design-realtime-dashboard', 'feed',
    'news-feed-client-data-layer', 'responsive-product-image-gallery', 'url-driven-search-filters',
    'form-autosave-drafts-conflicts', 'notification-bell-realtime-tabs', 'service-worker-caching-strategies',
    'client-feature-flags-no-flicker', 'design-offline-first-app', 'design-video-player-hls',
    'design-collaborative-editor'
  ], 'for design rounds'],
  ['Patterns and state', [
    'redux-flow', 'redux-toolkit', 'redux-selectors', 'rtk-query-vs-tanstack-query', 'react-router-v6',
    'redux-middleware', 'event-emitter', 'dependency-injection', 'solid-patterns', 'component-api-design',
    'state-store-design', 'plugin-pipeline'
  ]],
  ['Senior security', [
    'supply-chain-third-party-sri', 'trusted-types-dom-sinks', 'oauth-pkce-sso-logout'
  ], 'for senior rounds'],
  ['AI interfaces', [
    'ai-feature-basics-frontend', 'streaming', 'ai-chat-ui-state-scroll', 'rendering-model-output-safely',
    'structured-output-tool-calls-gen-ui', 'ai-latency-cost-a11y-eval'
  ], 'if the role builds AI features'],
  ['Platform and tooling', [
    'observer-apis-four', 'web-workers-offscreencanvas', 'streams-api-streaming-fetch', 'webassembly-when-it-wins',
    'bundlers', 'shipping-safely', 'monorepos', 'analytics-client-batching-beacon'
  ], 'for senior rounds'],
  ['Behavioural', [
    'star', 'beh-tell-me-about-yourself', 'staff-rfc-design-doc', 'migration', 'staff-tech-debt-business',
    'staff-influence-without-authority', 'staff-estimating-roadmapping', 'staff-mentoring-code-review',
    'staff-incident-blameless-postmortem', 'beh-proudest-project', 'beh-failed-missed-deadline',
    'beh-conflict-peer-senior', 'beh-disagree-and-commit', 'beh-cross-team-dependency', 'beh-mentoring-junior',
    'beh-push-back-scope', 'beh-quality-vs-speed', 'beh-ambiguous-problem', 'beh-incomplete-data-decision',
    'beh-production-incident'
  ], 'for every interview'],
  ['Rapid fire', [
    'let-var', 'html-css-browser-rapid-fire', 'js-output-prediction', 'js-rapid-fire', 'react-rapid-fire'
  ], 'the day before a screening call'],
  ['Styling, languages and web components', [
    'modern-colour', 'custom-properties-tokens', 'container-queries', 'styling-approaches', 'css-animation',
    'modern-css-production', 'i18n-basics', 'intl', 'dates-time-zones', 'intl-apis', 'translating-react-app',
    'rtl-layout', 'i18n-at-scale', 'design-frontend-i18n', 'custom-element', 'custom-element-lifecycle',
    'shadow-dom-slots-a11y', 'web-components-production', 'design-system-component-library'
  ], 'only if the job asks'],
  ['Micro-frontends and pipelines', [
    'playwright-gitlab-ci', 'vitest-sonarqube-coverage', 'sonarqube-quality-gates-security',
    'migrate-monolith-to-mfe', 'mfe-remote-entry-contracts', 'mfe-federated-nextjs-routing',
    'mfe-cross-communication', 'mfe-fault-isolation-degradation', 'mfe-react-version-skew',
    'mfe-design-system-distribution', 'mfe-auth-bff-step-up', 'mfe-ssr-versions-hydration-cache', 'mfe-cut-lcp-pdp',
    'mfe-concurrent-ab-experiments', 'mfe-partner-remote-checkout-sandbox', 'mfe-observability-team-attribution',
    'mfe-independent-deploys-canaries', 'mfe-cross-device-upgrade-flow', 'tanstack-query-mfe',
    'gitlab-ci-mfe-pipeline'
  ], 'only if the job asks']
];
