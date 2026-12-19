registerGuide("nextjs-production", {
  id: "nextjs-production",
  track: "next",
  order: 9,
  level: "Hard",
  title: "Running Next.js in production: deployment targets, self-hosting, observability and migrating from the Pages Router",
  replacesTitle: "What do you need to run Next.js in production?",
  concepts: ["nextjs", "deployment", "self-hosting", "docker", "observability", "migration"],
  goal: "You will be able to explain the ways to deploy a Next.js app (a managed platform, a Node.js server, a Docker image with standalone output, or a static export), what you must handle yourself when self-hosting (shared caches, images, environment variables, version skew), how to see what the app is doing in production, and how to migrate from the Pages Router safely.",
  expects: "This is an operations question for senior roles. The interviewer wants to see that you know 'it works on my laptop' is not the same as running many instances behind a load balancer, and that you plan for caching, configuration, monitoring and gradual migration.",
  ask: [
    "What are the main ways to deploy a Next.js app, and what does each give up?",
    "What breaks when you run several self-hosted instances, and how do you fix it?",
    "How do you monitor a Next.js app in production?",
    "How would you migrate a large Pages Router app to the App Router?"
  ],
  words: [
    ["Deployment target", "Where and how the app runs: a managed platform such as Vercel, your own Node.js server, a container, or static files on a CDN."],
    ["next start", "The command that runs the production Node.js server after `next build`. It supports all Next.js features."],
    ["Standalone output", "`output: 'standalone'` makes the build copy only the files and dependencies needed to run, ideal for small Docker images."],
    ["Static export", "`output: 'export'` produces plain HTML, CSS and JS files. No server, so no SSR, Server Actions, ISR or proxy at request time."],
    ["Load balancer", "A service that spreads requests across several copies (instances) of your app."],
    ["Cache handler", "A plug-in that stores Next.js's server cache in a shared store such as Redis, so all instances see the same cached data and invalidations."],
    ["Version skew", "Users still running JavaScript from an old deploy while the server has a new one, which can break navigation or Server Actions."],
    ["Build-time vs runtime env vars", "`NEXT_PUBLIC_` variables are written into the JavaScript at build time; other variables are read on the server when it runs."],
    ["instrumentation.ts", "A file whose `register()` function runs when the server starts, used to set up monitoring such as OpenTelemetry."],
    ["OpenTelemetry", "An open standard for traces, metrics and logs, so you can see how long each request and data call takes."],
    ["onRequestError", "A hook in instrumentation.ts that receives server errors with context, for sending to an error tracker."],
    ["Incremental migration", "Moving from the Pages Router to the App Router route by route, with both routers working in the same app meanwhile."]
  ],
  like: [
    "Opening more branches of a restaurant",
    "One restaurant can keep its notes on its own whiteboard. Open three branches and each has a different whiteboard, so a price change written in one is unknown in the others. You need a shared noticeboard (shared cache), the same menu printed for everyone at the same time (versioning), and a manager who can see how every branch is doing (observability).",
    [
      ["Single instance", "One restaurant with its own whiteboard."],
      ["Several instances", "Branches that must share a noticeboard (cache handler)."],
      ["Version skew", "A customer ordering from last week's menu."],
      ["Observability", "A manager's dashboard showing every branch's queues and problems."]
    ]
  ],
  flow: [
    "1. Choose a target: managed platform, Node server, Docker standalone, or static export",
    "2. When self-hosting several instances: shared cache handler, image setup, consistent build ID",
    "3. Separate build-time from runtime configuration",
    "4. Add observability: instrumentation, traces, error reporting, Web Vitals",
    "5. Migrate from the Pages Router route by route"
  ],
  who: ["pick a target", "shared cache", "env vars", "instrumentation", "route-by-route migration"],
  read: "Pick a deployment target that supports the features you use. When self-hosting more than one instance, share the cache, handle images and version skew, and know which environment variables are fixed at build time. Add instrumentation for traces and errors, and migrate from the Pages Router one route at a time.",
  explain: [
    "There are four common ways to run Next.js. A managed platform such as Vercel supports every feature with little setup. A Node.js server running `next start` also supports every feature, and you manage it. A Docker image built with `output: 'standalone'` is the usual way to self-host on Kubernetes or a cloud container service, because it contains only what is needed to run. A static export (`output: 'export'`) is just files on a CDN: very cheap, but there is no server, so request-time features such as SSR, Server Actions, ISR, cookies and the proxy are not available.",
    "Self-hosting gets interesting when you run more than one instance. Each instance has its own in-memory cache by default, so when you call `revalidateTag` on one instance, the others keep serving old data. The fix is a cache handler that stores the cache in a shared store such as Redis. You also need image optimisation to work (Next.js uses the `sharp` library), a consistent build across instances, and a plan for version skew: users with an old tab open may load JavaScript from a previous deploy, so keep old assets available for a while and use the same build ID across instances. Remember that `NEXT_PUBLIC_` variables are baked in at build time, so changing them requires a rebuild, while server-only variables can differ per environment at runtime.",
    "Then you need to see what is happening. `instrumentation.ts` runs when the server starts; register OpenTelemetry there to get traces of each request, including data calls and render time, and implement `onRequestError` to send server errors to your error tracker. Report real-user Web Vitals from the browser. For migration, the Pages Router and App Router can live side by side, so move one route at a time, starting with a low-risk page: replace `getServerSideProps` with async Server Components, `_app` and `_document` with the root layout, and `next/router` with `next/navigation`, measuring each step."
  ],
  steps: [
    [
      "Choose the target by the features you use",
      "List features: SSR, ISR, Server Actions, proxy, image optimisation. If you need them, use a managed platform, `next start`, or Docker standalone. If the site is fully static, `output: 'export'` on a CDN is simplest.",
      "Choosing static export and later needing Server Actions means re-platforming, so decide early."
    ],
    [
      "Build a small Docker image with standalone output",
      "Set `output: 'standalone'` in next.config, build in a multi-stage Dockerfile, and copy `.next/standalone`, `.next/static` and `public` into the final image. Run `node server.js`.",
      "This avoids shipping all of `node_modules`, keeping images small and starts fast."
    ],
    [
      "Share the cache across instances",
      "Configure a cache handler (for example backed by Redis) so cached data and tag invalidations are shared. Make sure every instance uses the same build and build ID.",
      "Without this, one instance shows the new price and another the old one, depending on which the load balancer picks."
    ],
    [
      "Separate build-time and runtime configuration",
      "Keep secrets and per-environment server settings in runtime environment variables. Remember `NEXT_PUBLIC_` values are compiled into the client bundle, so build once per environment or move those values to a runtime config endpoint if you want one image for all environments.",
      "Never put secrets in `NEXT_PUBLIC_` variables."
    ],
    [
      "Add observability",
      "Create `instrumentation.ts` with `register()` that sets up OpenTelemetry (for example `registerOTel({ serviceName: 'shop-web' })` from `@vercel/otel`), and an `onRequestError` that reports errors. In the browser, report Web Vitals with `useReportWebVitals` or the `web-vitals` library.",
      "Traces show which data call made a page slow; Web Vitals show what users actually feel."
    ],
    [
      "Migrate from the Pages Router route by route",
      "Create `app/layout.js`, then move one page: data from `getServerSideProps` into an async Server Component, client-only parts into small Client Components, `next/router` hooks into `next/navigation`. Ship it, compare metrics, continue.",
      "Both routers work together, so there is no need for a risky big-bang rewrite."
    ]
  ],
  detail: {
    gives: "A production setup where every instance serves the same, fresh data, configuration is predictable, problems are visible quickly, and migrations happen safely in small steps.",
    not: "Self-hosting is not just running `next start`. Caching, images, scaling, version skew and monitoring are your job when you do not use a managed platform."
  },
  tables: [
    {
      at: 1,
      title: "Deployment targets compared",
      head: ["Target", "Features supported", "You manage"],
      rows: [
        ["Managed platform (for example Vercel)", "All", "Little: config and costs"],
        ["Node.js server (`next start`)", "All", "Servers, scaling, caching, images"],
        ["Docker with standalone output", "All", "Containers, scaling, shared cache, image optimisation"],
        ["Static export (`output: 'export'`)", "Static only: no SSR, Server Actions, ISR or proxy", "Just a CDN"]
      ],
      note: "Pick by required features first, cost and control second."
    },
    {
      at: 3,
      title: "Self-hosting checklist for multiple instances",
      head: ["Concern", "Problem if ignored", "Fix"],
      rows: [
        ["Server cache", "Instances disagree after revalidation", "Shared cache handler (for example Redis)"],
        ["Build ID", "Mismatched assets between instances", "Same build artifact everywhere"],
        ["Version skew", "Old tabs break after deploy", "Keep old static assets available for a while"],
        ["Images", "Slow or failing image optimisation", "Install sharp, or use an image CDN loader"],
        ["Env vars", "Wrong public values per environment", "Know that NEXT_PUBLIC_ is build-time"]
      ],
      note: "Most self-hosting incidents come from the first row."
    }
  ],
  more: {
    3: {
      how: "Model why separate in-memory caches disagree after an invalidation:",
      lang: "js",
      code: "const instanceA = new Map([['price', 999]]);\nconst instanceB = new Map([['price', 999]]);\n// The price changes; revalidation only runs on the instance that received the request\ninstanceA.set('price', 899);\nconsole.log('user hits A:', instanceA.get('price'));\nconsole.log('user hits B:', instanceB.get('price'));\nconst shared = new Map([['price', 899]]);\nconsole.log('with a shared cache, both see:', shared.get('price'));",
      out: "user hits A: 899\nuser hits B: 999\nwith a shared cache, both see: 899",
      see: "Two in-memory caches give two answers; a shared cache handler gives one."
    }
  },
  staff: [
    "Once you're comfortable with deployment, build once and promote the same artifact through staging and production, so what you tested is what you ship; handle per-environment public values deliberately.",
    "Plan for version skew: keep previous deploys' static assets for at least a day, and roll out gradually so you can roll back quickly.",
    "Set service-level objectives for the web app (for example 99.9% of requests under 1 s at the server, field LCP under 2.5 s at p75) and alert on them, not on raw CPU.",
    "Run migrations as a programme: inventory routes, migrate the simplest first to build patterns, keep a shared checklist, and track Web Vitals per migrated route."
  ],
  deeper: {
    titles: [
      "Build once, promote the same artifact",
      "Planning for version skew",
      "Service-level objectives for a web app",
      "Running a Pages to App Router migration programme"
    ],
    next: ["gssp-to-app-router", "caching-revalidation-next16", "lighthouse-ci-pipeline"]
  },
  practice: {
    title: "Is it production-ready?",
    after: 5,
    points: [
      ["Two instances", "Does a price edit show the same on both?"],
      ["New deploy", "Do open tabs from the old version still navigate?"],
      ["A slow page", "Can you see which data call was slow in traces?"]
    ]
  },
  senior: {
    layers: {
      title: "Production problems and fixes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Some users see old data after edits", "Per-instance in-memory cache", "Shared cache handler"],
        ["Errors right after deploys", "Version skew: old JS calling new server", "Keep old assets, consistent build ID, gradual rollout"],
        ["Public config wrong in production", "NEXT_PUBLIC_ value baked in at build", "Rebuild per environment or runtime config endpoint"],
        ["Server Actions missing on the CDN site", "Static export chosen", "Use a server target"],
        ["Slow pages with no explanation", "No tracing", "OpenTelemetry via instrumentation.ts"]
      ],
      note: "Production issues are rarely React bugs; they are infrastructure assumptions."
    },
    groups: [
      [
        "Migration mapping",
        [
          ["Data", "getServerSideProps / getStaticProps -> async Server Components with explicit caching."],
          ["Shell and navigation", "_app and _document -> app/layout.js; next/router -> next/navigation."]
        ]
      ]
    ],
    measure: [
      "Server latency percentiles and error rates per route.",
      "Field Web Vitals per route before and after migration."
    ],
    code: {
      lang: "js",
      src: "const routes = 120;\nconst migrated = 45;\nconsole.log('App Router migration:', Math.round((migrated / routes) * 100) + '% of routes');",
      see: "`App Router migration: 38% of routes`. Track progress and metrics per migrated route."
    },
    add: "A strong answer matches the deployment target to required features, covers shared caching, images, build IDs, version skew and build-time variables for self-hosting, adds tracing, error reporting and Web Vitals, and migrates route by route with measurements."
  },
  sources: [
    ["Next.js Docs: Deploying", "https://nextjs.org/docs/app/getting-started/deploying"],
    ["Next.js Docs: Self-Hosting", "https://nextjs.org/docs/app/guides/self-hosting"],
    ["Next.js Docs: OpenTelemetry", "https://nextjs.org/docs/app/guides/open-telemetry"]
  ],
  code: `// next.config.js
module.exports = {
  output: 'standalone',                         // minimal files for Docker
  // cacheHandler: require.resolve('./cache-handler.js'), // shared cache (e.g. Redis)
};

// Dockerfile (multi-stage)
// FROM node:22-alpine AS build
// WORKDIR /app
// COPY . .
// RUN npm ci && npm run build
//
// FROM node:22-alpine
// WORKDIR /app
// ENV NODE_ENV=production
// COPY --from=build /app/.next/standalone ./
// COPY --from=build /app/.next/static ./.next/static
// COPY --from=build /app/public ./public
// CMD ["node", "server.js"]

// instrumentation.ts — runs once when the server starts
import { registerOTel } from '@vercel/otel';

export function register() {
  registerOTel({ serviceName: 'shop-web' });    // traces for requests and data calls
}

export async function onRequestError(error, request, context) {
  await reportToErrorTracker(error, {
    path: request.path,
    routeType: context.routeType,               // 'render', 'action', 'route' ...
  });
}

// app/web-vitals.jsx — real-user metrics from the browser
'use client';
import { useReportWebVitals } from 'next/web-vitals';

export function WebVitals() {
  useReportWebVitals((metric) => {
    navigator.sendBeacon('/api/vitals', JSON.stringify(metric));
  });
  return null;
}`,
  walk: [
    "`output: 'standalone'` makes the build produce a minimal server and dependency set for a small container image.",
    "The Dockerfile builds in one stage and copies only the standalone server, static assets and public files into the final image.",
    "The commented `cacheHandler` line is where a shared cache (for example Redis) plugs in when running several instances.",
    "`register()` in instrumentation.ts sets up OpenTelemetry so each request and data call shows up in traces.",
    "`onRequestError` sends server errors with their path and route type to an error tracker.",
    "`WebVitals` reports real users' LCP, INP and CLS back to your server."
  ],
  blocks: {
    main: ["js", "Standalone output, Docker, instrumentation and Web Vitals"],
    intro: "Why multiple instances need a shared cache, in a small model:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Two instances, two caches",
        src: "const instanceA = new Map([['price', 999]]);\nconst instanceB = new Map([['price', 999]]);\n// revalidation ran only on the instance that received the edit\ninstanceA.set('price', 899);\nconsole.log('user hits A:', instanceA.get('price'));\nconsole.log('user hits B:', instanceB.get('price'));\nconst shared = new Map([['price', 899]]);\nconsole.log('with a shared cache, both see:', shared.get('price'));",
        out: "user hits A: 899\nuser hits B: 999\nwith a shared cache, both see: 899",
        notes: [
          "Which price a user sees would depend on which instance the load balancer chose."
        ]
      },
      {
        lang: "js",
        title: "Build-time public variables",
        src: "// In a Client Component\nconsole.log(process.env.NEXT_PUBLIC_API_URL);\n// After next build this line becomes a fixed string in the bundle, e.g.\n// console.log(\"https://api.staging.example\");\n// Changing the variable on the server later does NOT change it: rebuild.",
        notes: [
          "Server-only variables (without NEXT_PUBLIC_) are read at runtime instead."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "target", label: "Target (0 managed, 1 Node/Docker self-hosted, 2 static export)", min: 0, max: 2, value: 1 },
      { id: "instances", label: "Instances", min: 1, max: 6, value: 3 },
      { id: "shared", label: "Shared cache handler (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.target === 0) return "<b style='color:#4ade80'>Managed:</b> all features; caching across regions is handled by the platform.";
      if (v.target === 2) return "<b style='color:#facc15'>Static export:</b> cheap and fast, but no SSR, Server Actions, ISR or proxy.";
      if (v.instances > 1 && !v.shared) return `<b style='color:#f87171'>${v.instances} instances, ${v.instances} separate caches.</b> Users may see different data after an edit.`;
      return `<b style='color:#4ade80'>${v.instances} instance${v.instances > 1 ? 's' : ''}, consistent cache.</b> Remember images, build ID and version skew.`;
    }
  },
  exercises: [
    [
      "Which target?",
      "A marketing site has no logins, no forms that save data, and content changes weekly. Which deployment target is simplest?",
      "Which features does it need at request time?",
      "Static export to a CDN, rebuilding when content changes (or a server target if you want ISR instead of rebuilds)."
    ],
    [
      "Inconsistent prices",
      "After scaling from one to four containers, editors report that price changes appear only sometimes. Why?",
      "Where is the cache stored?",
      "Each container has its own in-memory cache and invalidation only reaches one. Configure a shared cache handler."
    ],
    [
      "Wrong API URL in production",
      "One Docker image is promoted from staging to production, but the browser still calls the staging API. Why?",
      "When is NEXT_PUBLIC_ resolved?",
      "NEXT_PUBLIC_API_URL was inlined at build time with the staging value. Build per environment, or load public config at runtime from the server."
    ]
  ],
  myths: [
    ["Self-hosting is just next start.", "With several instances you must share caches and handle images, builds and version skew."],
    ["Static export supports everything with less cost.", "It drops request-time features such as SSR, Server Actions, ISR and the proxy."],
    ["NEXT_PUBLIC_ variables can be changed at runtime.", "They are inlined at build time."],
    ["You must rewrite the whole app to move to the App Router.", "Both routers coexist; migrate route by route."],
    ["Server logs are enough observability.", "You need traces, error reporting and real-user Web Vitals."]
  ],
  mistakes: [
    "Running multiple instances with in-memory caches.",
    "Choosing static export and later needing server features.",
    "Putting secrets in NEXT_PUBLIC_ variables.",
    "Deleting old static assets immediately after a deploy.",
    "Big-bang migrations without metrics."
  ],
  say: "I choose the deployment target by the features we need: a managed platform or next start support everything, Docker with standalone output is the standard self-hosted option, and static export is just files on a CDN with no SSR, Server Actions, ISR or proxy. When self-hosting several instances I configure a shared cache handler, for example Redis, so revalidation reaches every instance; ensure image optimisation works with sharp; use one build artifact and build ID; and handle version skew by keeping old assets during rollouts. I remember NEXT_PUBLIC_ variables are baked in at build time while server variables are runtime. For observability, instrumentation.ts registers OpenTelemetry for traces and onRequestError reports server errors, and the browser reports Web Vitals. Migrating from the Pages Router, I add a root layout and move routes one at a time, getServerSideProps to async Server Components, _app to the layout, next/router to next/navigation, comparing metrics as I go.",
  follow: [
    "Close with: match the target to your features, share state between instances, and measure everything.",
    ["What does output: 'standalone' include?", "A minimal server.js and only the node_modules files the app actually needs; static assets are copied separately."],
    ["How do you handle skew protection on Vercel?", "The platform can route old clients to the matching old deployment; self-hosted, you approximate it by keeping old assets and rolling out gradually."],
    ["Where do you configure a cache handler?", "In next.config (cacheHandler, and cacheHandlers for 'use cache' in newer versions)."],
    ["What should you migrate first?", "A simple, low-risk route, to establish patterns before high-traffic pages."]
  ],
  check: [
    ["Which features does a static export lose?", "Request-time features: SSR, Server Actions, ISR, cookies/headers and the proxy."],
    ["Why do multiple self-hosted instances need a cache handler?", "Each instance otherwise has its own cache, so invalidations do not reach the others."]
  ],
  quiz: [
    ["Which next.config option produces a minimal Docker-friendly build?", "output: 'standalone'."],
    ["When are NEXT_PUBLIC_ variables resolved?", "At build time; they are inlined into the bundle."],
    ["Which file sets up OpenTelemetry in Next.js?", "instrumentation.ts (register function)."],
    ["Can the Pages Router and App Router run in the same app?", "Yes, which allows route-by-route migration."]
  ],
  keys: [
    "Choose the target by required features: managed, Node, Docker standalone or static export.",
    "Self-hosting many instances: shared cache handler, images, one build, version skew.",
    "NEXT_PUBLIC_ is build-time; secrets stay runtime and server-only.",
    "instrumentation.ts for traces and errors; migrate route by route."
  ],
  moreKeys: [
    "Keep old assets after deploys.",
    "Track Web Vitals per migrated route."
  ],
  rule: "Match the target to the features, share the cache, watch everything, migrate in steps.",
  portal: {
    good: [
      "Targets: managed, next start, Docker output standalone, static export (no SSR/actions/ISR/proxy); self-hosting needs shared cache handler, sharp, one build ID, skew handling.",
      "NEXT_PUBLIC_ is build-time; instrumentation.ts for OpenTelemetry and onRequestError; migrate Pages to App Router route by route."
    ],
    code: {
      lang: "js",
      tags: ["nextjs", "deployment", "observability"],
      src: "// next.config.js\nmodule.exports = { output: 'standalone' };\n// instrumentation.ts\nexport function register() { registerOTel({ serviceName: 'shop-web' }); }"
    }
  }
});
