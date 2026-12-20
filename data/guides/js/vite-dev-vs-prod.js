registerGuide("vite-dev-vs-prod", {
  id: "vite-dev-vs-prod",
  track: "js",
  order: 9,
  level: "Easy",
  title: "What Vite does in development vs production, and why dev starts so fast",
  concepts: ["vite", "bundlers", "esm", "tooling"],
  goal: "You will be able to explain why Vite starts a huge app in under a second during dev (native ESM + esbuild pre-bundling), why it **still bundles** for production (Rollup/Rolldown), how HMR updates only the changed module, and why some bugs appear *only* in `vite build`. The running example is a React + TS app.",
  expects: "Interviewers love this question because it separates 'I ran `npm run dev`' from actually understanding modern frontend build pipelines. Mention **native ES modules**, **dependency pre-bundling with esbuild**, **on-demand transforms**, **HMR**, and **why production still bundles** (network waterfalls, tree shaking, chunking, minification).",
  ask: [
    "Why does `vite dev` start so much faster than traditional bundle-first dev servers?",
    "If browsers support ES modules, why does `vite build` still bundle for production?",
    "What does dependency pre-bundling (esbuild) do in dev?",
    "What kinds of bugs work in `vite dev` yet break in `vite build`?"
  ],
  words: [
    ["Dev server", "Local server (`vite dev`) serving your app with instant reloads while you code."],
    ["Bundle-based dev server", "Older tools (like classic Webpack) that bundle the *entire* app before the browser can load page 1."],
    ["Native ESM", "Browsers directly loading `<script type=\"module\">` and fetching `import`ed files on demand."],
    ["On-demand transform", "Vite compiling a `.tsx` or `.css` file *only* when the browser actually requests it."],
    ["Pre-bundling", "Vite bundling `node_modules` dependencies once upfront with **esbuild** (Go/fast native speed)."],
    ["esbuild", "Ultra-fast bundler/transpiler written in Go (used by Vite in dev for pre-bundling & TS stripping)."],
    ["Rollup / Rolldown", "Bundler Vite uses for `vite build` to produce optimal tree-shaken, split production chunks."],
    ["HMR (Hot Module Replacement)", "Swapping just one edited module live in the browser *without* wiping app state or doing a full reload."],
    ["Network waterfall", "Hundreds of chained module requests slowing production page loads over real internet latency."],
    ["Content hash", "Fingerprint in built filenames (`index-B4k2a.js`) enabling safe long-term immutable caching."],
    ["Type stripping", "Removing TypeScript syntax *without* running full type checking (`tsc --noEmit` still required!)."],
    ["`VITE_*` env prefix", "Only env vars starting with `VITE_` are statically replaced into client code (and are completely public!)."]
  ],
  like: [
    "A made-to-order kitchen vs shipping packaged meal kits",
    "Think of development and production as two completely different jobs.",
    [
      ["Old bundle-first dev", "is cooking **every dish on the menu** before letting the very first guest sit down."],
      ["Vite dev", "is opening the doors instantly and cooking *only* the one dish the browser actually ordered (native ESM on demand)."],
      ["Pre-bundling (`node_modules`)", "is chopping onions once into a big jar upfront so you don't open 600 tiny spice packets (`lodash-es`) on every page load."],
      ["Vite prod build", "is sealing dishes into a few compact insulated boxes (bundles + tree shaking + hashes) so delivery over the highway (internet) is fast."]
    ]
  ],
  flow: [
    "Dev: pre-bundle deps (esbuild)",
    "Dev: serve native ESM on demand",
    "Dev: HMR swaps 1 edited file",
    "Prod: Rollup/Rolldown full bundle",
    "Prod: tree-shake, split, minify & hash"
  ],
  who: ["10–100× faster", "browser requests", "keeps state", "no waterfalls", "immutable cache"],
  read: "Dev optimises for **startup and edit feedback speed**. Production optimises for **minimal bytes and round trips** across real user networks.",
  explain: [
    "Traditional dev servers rebuild the entire dependency graph before serving anything — so startup gets slower as your app grows. **Vite splits work cleanly**: dependencies (rarely change) are pre-bundled *once* with Go-based **esbuild**; your source code (changes constantly) is served as **native ES modules** and transformed **on demand** only when requested.",
    "Why does **pre-bundling** matter even in dev? Two reasons: converting CommonJS packages into ESM for the browser, and merging packages with 600 tiny files (like `lodash-es`) into **one** HTTP request instead of stalling the browser.",
    "In **production (`vite build`)**, Vite switches to **Rollup (or Rolldown)** to bundle, tree-shake, code-split, minify and content-hash files — eliminating deep ESM waterfalls over real internet round trips."
  ],
  steps: [
    [
      "Pre-bundle `node_modules` once with esbuild",
      "Before serving source files, Vite scans imports and converts/bundles `node_modules` into `.vite/deps/` as single ESM files.",
      "Solves CJS-to-ESM compatibility and prevents 600 parallel browser requests from a single utility library."
    ],
    [
      "Serve app source via native ESM on demand",
      "Vite launches an HTTP server instantly; when the browser imports `/src/App.tsx`, Vite compiles just that file to JS right then.",
      "If your app has 500 routes and you're editing 1 route, Vite doesn't waste time compiling the other 499!"
    ],
    [
      "Update live with HMR",
      "When you save a file, Vite invalidates only the edited module chain and sends a WebSocket notice so the browser swaps it cleanly without losing React state.",
      "HMR stays fast regardless of how huge the overall repo grows."
    ],
    [
      "Cache smartly using HTTP headers in dev",
      "Pre-bundled deps get `Cache-Control: max-age=31536000, immutable` (they rarely change); source files use `304 Not Modified` revalidation.",
      "Reloads stay blazing fast because the browser skips re-downloading `react` every refresh."
    ],
    [
      "Bundle for production with Rollup / Rolldown",
      "`vite build` emits optimised, tree-shaken, code-split, minified and content-hashed chunks (`assets/index-8a2f.js`).",
      "Even with HTTP/2, unbundled shipping of hundreds of tiny files hurts compression and causes deep import waterfalls across real RTTs."
    ],
    [
      "Remember what Vite does NOT do",
      "Vite strips TypeScript syntax for speed — it does **not** type-check! Always run `tsc --noEmit` in CI alongside `vite build`.",
      "Also remember `import.meta.env.VITE_*` values are statically replaced as **public** plain-text strings."
    ]
  ],
  detail: {
    gives: "Vite gives sub-second dev startup, state-preserving HMR regardless of app size, and tightly optimised Rollup/Rolldown production bundles.",
    not: "Vite does **not** run TypeScript type checking during `dev` or `build`, and does **not** keep `VITE_*` env variables secret.",
    cards: {
      1: {
        rows: [
          ["vite dev", "Native ESM + esbuild", "No full bundle; on-demand transforms + instant HMR."],
          ["vite build", "Rollup / Rolldown", "Full graph bundle, tree-shake, split, minify & hash."]
        ],
        read: "Because dev and prod use *different pipelines*, always test the real `vite build && vite preview` before shipping!"
      }
    }
  },
  tables: [
    {
      at: 5,
      title: "Vite dev vs Vite production",
      head: ["Dimension", "`vite dev`", "`vite build`"],
      rows: [
        ["Primary goal", "Instant start & fast HMR", "Fastest real-user load"],
        ["Engine", "Native ESM + esbuild", "Rollup / Rolldown"],
        ["Transforms", "On demand (per requested file)", "Whole app ahead of time"],
        ["Tree shaking / minify", "No", "**Yes**"],
        ["Code splitting", "Native per-file modules", "Optimised route/vendor chunks"],
        ["Type checking", "No (strips types only)", "No (run `tsc --noEmit`!)"]
      ],
      note: "Think of Vite as **two tools under one roof**: an instant ESM dev server and a production bundler."
    }
  ],
  more: {
    1: {
      trade: "Pre-bundling costs ~1 second once on cold start (cached in `node_modules/.vite`), saving hundreds of browser requests on every reload."
    },
    5: {
      how: "Always verify your production bundle locally before deploying:",
      lang: "terminal",
      code: "npx tsc --noEmit && npm run build && npm run preview",
      see: "Type-checks first, emits `dist/`, and serves the real built bundle locally."
    }
  },
  staff: [
    "Because Vite uses **esbuild in dev and Rollup in prod**, subtle **dev-only passes / prod-only breaks** happen: CommonJS default-export interop quirks, dynamic imports that aren't statically analysable (`import(variable)`), missing `optimizeDeps`, circular ESM TDZ crashes after bundling, and minification dropping names code relied on (`fn.name`).",
    "Always run **`vite build` + Playwright E2E against the built `vite preview` output** (not only `vite dev`) in CI — otherwise prod-only interop and chunk errors hit real customers first.",
    "Check **env var exposure** explicitly: `import.meta.env.VITE_*` is public and baked statically during `build` (meaning one Docker image cannot swap runtime env vars unless injected via runtime config!).",
    "Use `rollup-plugin-visualizer` (or equivalent bundle report) + CI bundle budgets to inspect vendor chunks, duplicate dependencies and accidental whole-library imports."
  ],
  deeper: {
    titles: [
      "Why 'works in dev, breaks in prod' happens",
      "Run E2E against `vite preview`, not `dev`",
      "Build-time `VITE_*` env vars & Docker",
      "Inspect bundles with size budgets"
    ],
    next: ["esm-vs-cjs", "npm-bundlers", "var-let-const"]
  },
  practice: {
    title: "Production Vite checklist",
    after: 0,
    points: [
      ["Run `tsc --noEmit` in CI", "Never assume a green `vite build` means valid TypeScript."],
      ["Keep dynamic imports explicit", "Prefer `import(\\`./pages/\${name}.tsx\\`)` over totally dynamic `import(path)`."],
      ["Use content hashes + immutable cache", "Serve `dist/assets/*` forever; revalidate `index.html`."]
    ]
  },
  senior: {
    layers: {
      title: "Classic 'works in vite dev, breaks in vite build' bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["`pkg.default is not a function` in prod", "CJS/ESM interop difference (esbuild vs Rollup)", "Check `exports` / `commonjsOptions` or named import"],
        ["`Cannot access X before initialization` in prod", "Circular ESM imports exposed by bundling", "Break circular dependency"],
        ["Dynamic `import(url)` fails in prod", "Rollup cannot statically glob arbitrary variable", "Use `import.meta.glob` or explicit switch"],
        ["`VITE_API_URL` frozen at wrong env", "Build-time static replacement baked staging URL", "Inject runtime config or build per env"],
        ["Type errors slipped to prod", "`vite build` strips TS without checking", "Add `tsc --noEmit` gate in CI"]
      ],
      note: "Testing `vite preview` in CI eliminates virtually all dev-vs-prod surprises before deployment."
    },
    groups: [
      [
        "Smart dev caching",
        [
          ["Why reload feels slow sometimes", "Avoid barrel files re-exporting 200 modules — Vite dev has to serve every imported file in the chain over HTTP!"]
        ]
      ]
    ],
    measure: [
      "**CI pipeline:** `tsc --noEmit` + `vite build` + bundle size check + Playwright against built output."
    ],
    code: {
      lang: "js",
      src: "// Statically analysable dynamic import map (Vite bundles each cleanly!)\nconst loaders = {\n  home: () => import('./Home.js'),\n  help: () => import('./Help.js')\n};\nconsole.log('Routes:', Object.keys(loaders));",
      see: "`Routes: [ 'home', 'help' ]` — explicit maps guarantee reliable code-splitting in Rollup."
    },
    add: "Senior engineers explain Vite's dual-engine architecture (native ESM + esbuild dev, Rollup/Rolldown prod), connect pre-bundling to CJS conversion and request count, remember Vite skips type checking, and catch dev-vs-prod interop, circular TDZ, barrel-file and build-time env bugs."
  },
  sources: [
    ["Vite Docs: Why Vite", "https://vite.dev/guide/why.html"],
    ["Vite Docs: Dependency Pre-Bundling", "https://vite.dev/guide/dep-pre-bundling.html"],
    ["Vite Docs: Building for Production", "https://vite.dev/guide/build.html"]
  ],
  code: `// vite.config.js — minimal real-world config
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2022',
    sourcemap: 'hidden' // generate .map for error tracker, don't link publicly!
  },
  preview: {
    port: 4173
  }
});`,
  walk: [
    "`target: 'es2022'` ships leaner modern JS without unnecessary legacy polyfills.",
    "`sourcemap: 'hidden'` produces `.map` files for private upload to Sentry/Datadog without exposing the `//# sourceMappingURL` comment publicly.",
    "`preview` serves the real production `dist/` output locally so you can test the exact bundle users receive."
  ],
  blocks: {
    main: ["javascript", "clean production vite.config.js"],
    intro: "Review the Vite config above, then double-check why Vite separates `build` from `tsc --noEmit`.",
    blocks: [
      "main",
      {
        lang: "bash",
        title: "the safe CI build sequence",
        src: "npm ci\nnpx tsc --noEmit   # real TypeScript type check\nnpm run build      # Rollup/Rolldown bundle + tree-shake + hash\nnpm run preview    # smoke-test / E2E the ACTUAL built output",
        notes: [
          "Running Playwright E2E against `vite preview` catches CJS interop and chunk bugs that `vite dev` hides."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "mode", label: "Compare stage", options: ["Startup time (large app)", "Handling node_modules", "Editing 1 file", "Production shipping", "TypeScript checking"] }
    ],
    run: v => {
      const m = {
        "Startup time (large app)": "<b>Old bundler:</b> waits to build the entire app.<br><b>Vite dev:</b> starts almost instantly — transforms files only when requested.",
        "Handling node_modules": "<b>Vite dev:</b> pre-bundles deps once with fast Go-based <b>esbuild</b> (converts CJS → ESM and collapses 600-file libs into 1 request).",
        "Editing 1 file": "<b>Vite dev:</b> HMR invalidates only the edited module chain and swaps it live, keeping React state intact.",
        "Production shipping": "<b>Vite build:</b> bundles with <b>Rollup/Rolldown</b> to tree-shake, split chunks, minify, hash filenames and eliminate deep HTTP waterfalls.",
        "TypeScript checking": "<b>Neither <code>dev</code> nor <code>build</code> checks types!</b> Run <code>tsc --noEmit</code> separately in CI."
      };
      return m[v.mode];
    }
  },
  exercises: [
    [
      "Why does Vite still pre-bundle `node_modules`?",
      "If browsers support native ES modules, give the two reasons Vite pre-bundles `node_modules` with esbuild in dev.",
      "Think package formats and HTTP request count.",
      "1. Converting CommonJS dependencies into ESM. 2. Merging packages with hundreds of small internal files (like `lodash-es`) into a single request."
    ],
    [
      "Spot the missing CI step",
      "A team's CI runs `npm ci && vite build` and assumes TypeScript passed. What bug slips through?",
      "What does Vite do with TS annotations?",
      "Vite strips types *without* type-checking. Add `npx tsc --noEmit` to CI."
    ],
    [
      "Why can't you ship unbundled native ESM to prod yet?",
      "Name two real costs of shipping 300 unbundled ESM files directly to mobile users.",
      "Think latency chains and payload size.",
      "Nested import waterfalls over real RTTs, worse compression across many tiny files, and lack of tree shaking/minification."
    ]
  ],
  myths: [
    ["Vite never bundles anything, even in production.", "It avoids bundling *your source* in dev; `vite build` bundles with Rollup/Rolldown for production."],
    ["`vite build` verifies all TypeScript types.", "It only strips TS syntax — always run `tsc --noEmit` separately."],
    ["If it works in `vite dev`, it is guaranteed to work in `vite build`.", "Dev uses esbuild/native ESM; prod uses Rollup bundling — always test `vite preview` in CI."],
    ["`VITE_*` env vars stay secret and can change without rebuilding.", "They are statically baked as public plain text at build time."],
    ["Barrel `index.ts` files are free in Vite dev.", "Importing one helper from a huge barrel can cause the browser to request dozens of extra files in dev."]
  ],
  mistakes: [
    "Skipping `tsc --noEmit` in CI.",
    "Running E2E tests only against `vite dev` instead of `vite preview`.",
    "Putting private secrets in `VITE_*` variables.",
    "Using unanalysable dynamic `import(randomVariable)` calls."
  ],
  say: "Vite starts so fast in development because it separates dependencies from source code: it pre-bundles node_modules once with fast esbuild to convert CommonJS and avoid hundreds of tiny requests, then serves your own source as native ES modules transformed only on demand, using HMR to swap just the edited file. In production it still bundles with Rollup or Rolldown to eliminate import waterfalls, tree-shake, split chunks, minify and add content hashes. Because dev and prod use different engines and Vite doesn't type-check, I always run tsc --noEmit and test against vite preview in CI.",
  follow: [
    "Classic prod-only issues include CommonJS default-export interop mismatches, circular ESM TDZ errors exposed during bundling, and dynamic imports Rollup cannot statically analyse. I also remember VITE_* variables are public and baked at build time, and use hidden source maps for private error tracking.",
    ["Why does Vite pre-bundle `lodash-es` in dev?", "Without pre-bundling, importing one function could trigger hundreds of separate HTTP requests for internal sub-modules in the browser."],
    ["Why does `vite build` run faster or slower vs `tsc`?", "esbuild/Rollup strip TypeScript syntax without performing full type checking — so you must run `tsc --noEmit` in CI."],
    ["What does `sourcemap: 'hidden'` do?", "Emits `.map` files so you can upload them privately to an error tracker without adding public sourceMappingURL references."],
    ["Why can barrel files slow down `vite dev`?", "Because native ESM requests modules individually over HTTP, huge re-export barrels trigger extra network requests on every reload."]
  ],
  check: [
    ["What two things happen during `vite dev` startup?", "Dependencies are pre-bundled with esbuild; app source is served on demand as native ES modules."],
    ["Does `vite build` type-check TypeScript?", "No — run `tsc --noEmit` separately."]
  ],
  quiz: [
    ["Which engine does Vite use for production bundling?", "Rollup (or Rolldown in newer Vite versions)."],
    ["What does HMR stand for?", "Hot Module Replacement — updating edited modules in place without a full reload or losing state."],
    ["Are `VITE_*` env vars safe for API secrets?", "No — they are statically replaced into public client JavaScript."],
    ["What command serves the real production `dist/` output locally?", "`vite preview` (`npm run preview`)."]
  ],
  keys: [
    "`vite dev`: esbuild pre-bundles `node_modules` + serves source as on-demand native ESM.",
    "HMR swaps only the edited module, keeping app state intact.",
    "`vite build`: bundles with Rollup/Rolldown (tree-shake, split, minify, content hash).",
    "Run `tsc --noEmit` and test against `vite preview` in CI."
  ],
  moreKeys: [
    "`VITE_*` env vars are public AND statically baked at build time.",
    "Avoid massive barrel `index.ts` files — they slow down both dev and tree shaking."
  ],
  rule: "Dev optimises for instant feedback; production optimises for real user networks — always verify both with `tsc` and `vite preview`.",
  portal: {
    good: [
      "In dev, Vite pre-bundles `node_modules` with esbuild and serves source as on-demand native ESM with HMR.",
      "In prod, Vite bundles with Rollup/Rolldown to avoid waterfalls, tree-shake, split, minify and hash files.",
      "Vite strips TypeScript without type-checking — run `tsc --noEmit` and test `vite preview` in CI."
    ],
    code: {
      lang: "bash",
      tags: ["vite", "bundlers", "esm", "tooling"],
      src: "npx tsc --noEmit && npm run build && npm run preview"
    }
  }
});
