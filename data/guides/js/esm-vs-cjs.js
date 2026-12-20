registerGuide("esm-vs-cjs", {
  id: "esm-vs-cjs",
  track: "js",
  order: 8,
  level: "Easy",
  title: "ES modules vs CommonJS: syntax, loading, live bindings and tree shaking",
  concepts: ["javascript", "modules", "esm", "bundlers"],
  goal: "You will be able to compare ES Modules (ESM) and CommonJS (CJS) cleanly across syntax, static vs dynamic loading, live bindings vs value copies, strict mode, top-level `await` and tree shaking — and explain why ESM wins for modern browsers and bundlers. The running example is a counter module imported twice.",
  expects: "Interviewers expect concrete mechanical differences — not just '`import` vs `require`'. Highlight **static analysis (tree shaking)**, **live read-only bindings vs copied snapshots**, **async vs synchronous loading**, and real **Node/Vite interop** issues teams run into.",
  ask: [
    "How do ES modules (`import`/`export`) differ from CommonJS (`require`/`module.exports`)?",
    "What is a live binding in ESM vs a value copy in CommonJS?",
    "Why can bundlers tree-shake ESM reliably but struggle with CommonJS?",
    "How do Node and Vite decide whether a `.js` file is ESM or CJS?"
  ],
  words: [
    ["Module", "A self-contained JS file with its own private scope that explicitly exports what others may import."],
    ["ES Modules (ESM)", "The official JavaScript module standard (`import` / `export`), supported natively in browsers and Node."],
    ["CommonJS (CJS)", "Node's original module format (`require()` / `module.exports`), designed for local disk loading."],
    ["Static analysis", "Bundlers reading `import`/`export` structure *without executing* the file."],
    ["Tree shaking", "Build tools removing exported code that no file ever imports."],
    ["Live binding", "An ESM import points directly to the exporter's *live variable* — updates inside the exporter appear automatically in importers."],
    ["Snapshot copy", "CommonJS `require()` returns a plain exported object/value copy at the moment `require()` ran."],
    ["Top-level `await`", "Using `await` directly outside an `async` function at module top level (allowed in ESM only!)."],
    ["Dynamic `import()`", "Function-like `import('./chunk.js')` returning a promise for lazy loading — works in both ESM and CJS."],
    ["Strict mode", "Always enabled automatically inside every ESM module (never optional)."],
    ["`__dirname` vs `import.meta.url`", "CJS provides `__dirname`/`__filename`; ESM uses `import.meta.url` (or `import.meta.dirname` in Node 20.11+)."],
    ["Dual package hazard", "Loading *both* the CJS and ESM builds of the same package accidentally, creating two separate module states!"]
  ],
  like: [
    "Subscribing to a live whiteboard vs photocopying a sheet",
    "Suppose `counter.js` exports a number `count` and a function `inc()`.",
    [
      ["CommonJS (`require`)", "is photocopying `count` (`0`) onto your desk. Calling `inc()` updates *their* board to `1`, while your photocopy still reads `0`."],
      ["ESM (`import`)", "is looking through a **glass window** at their whiteboard (**live binding**): you cannot erase it yourself (read-only), yet the moment `inc()` updates it, you immediately see `1`."],
      ["Tree shaking", "is reading the menu *before* cooking (static `import`), so unused dishes are never even bought."]
    ]
  ],
  flow: [
    "ESM: parse imports statically",
    "Build full module dependency graph",
    "Link live read-only bindings",
    "Tree-shake unused exports",
    "Execute modules asynchronously"
  ],
  who: ["before running", "no `if (require)`", "exporter owns value", "smaller bundle", "supports top-level `await`"],
  read: "Because CommonJS allows `if (flag) require('./' + name)` at runtime, bundlers cannot safely know what is unused until the code actually runs.",
  explain: [
    "**CommonJS** was built for Node reading local files synchronously (`const x = require('./x')`). Because `require` is just a regular JS function, you can call it conditionally inside `if` blocks with computed strings — flexible, yet impossible to analyse reliably ahead of time.",
    "**ES Modules (ESM)** are the official language standard built for browsers *and* servers. `import` and `export` are static syntax at the top level, loaded **asynchronously**, always running in **strict mode**, supporting **top-level `await`**, and exposing **live read-only bindings**.",
    "That static structure is the superpower that lets Vite, Rollup and Webpack **tree-shake** dead exports out of production bundles and split code cleanly via dynamic `import()`."
  ],
  steps: [
    [
      "Compare syntax & static rules",
      "ESM uses top-level `import { a } from './a.js'` and `export`. CJS uses `const { a } = require('./a')` and `module.exports = { a }` anywhere inside code.",
      "Because ESM imports are fixed at parse time, tools know the entire dependency graph without executing a single line."
    ],
    [
      "Understand live bindings vs value copies",
      "In ESM, `import { count, inc } from './counter.js'` sees `count` update from `0` → `1` after `inc()`. In CJS, destructuring `const { count, inc } = require('./counter')` copies `0` forever.",
      "Note that ESM importers **cannot reassign** `count = 5` (throws `TypeError`) — only the exporting module can change it."
    ],
    [
      "Compare synchronous vs asynchronous loading",
      "CJS loads synchronously off disk (blocks execution). ESM fetches/parses asynchronously over HTTP or disk, which also enables **top-level `await`**.",
      "That's why browsers natively support `<script type=\"module\">`, never `require()`."
    ],
    [
      "See why ESM enables tree shaking",
      "If `utils.js` exports 20 helpers and your app imports only 1, Rollup/Vite/Webpack safely drops the other 19 during production builds.",
      "Note: tree shaking still requires modules to be **side-effect free** (otherwise bundlers keep code that might mutate globals)."
    ],
    [
      "Know how Node picks ESM vs CJS",
      "`.mjs` = always ESM, `.cjs` = always CJS. For `.js`, Node checks the nearest `package.json`: `\"type\": \"module\"` means ESM; missing/other means CJS.",
      "In ESM on Node, relative imports also require explicit extensions (`./math.js`, not `./math`)."
    ],
    [
      "Use `import.meta.url` instead of `__dirname`",
      "In ESM, `__dirname` and `__filename` do not exist. Use `import.meta.dirname` (Node 20.11+) or `path.dirname(fileURLToPath(import.meta.url))`.",
      "One of the most frequent errors when migrating build scripts from CJS to ESM."
    ]
  ],
  detail: {
    gives: "ESM gives native browser support, static dependency graphs, reliable tree shaking, live bindings, automatic strict mode and top-level `await`.",
    not: "Switching a library to ESM alone does **not** guarantee tree shaking if the module executes top-level side effects when imported.",
    cards: {
      2: {
        rows: [
          ["ESM import { count }", "Live read-only view", "Reflects updates made by the exporting module immediately."],
          ["CJS { count } = require()", "Copied primitive", "Frozen at the value from the moment `require()` ran."]
        ],
        read: "Live bindings also make circular module dependencies slightly safer to resolve (though TDZ can still bite!)."
      }
    }
  },
  tables: [
    {
      at: 3,
      title: "ES Modules (ESM) vs CommonJS (CJS)",
      head: ["Feature", "ES Modules (ESM)", "CommonJS (CJS)"],
      rows: [
        ["Syntax", "`import` / `export`", "`require()` / `module.exports`"],
        ["Analysis", "Static (parse time)", "Dynamic (runtime function call)"],
        ["Loading", "Asynchronous", "Synchronous"],
        ["Bindings", "**Live read-only**", "Copied value snapshot (for primitives)"],
        ["Tree shaking", "**Yes** (with side-effect-free code)", "Very hard / unreliable"],
        ["Top-level `await`", "**Yes**", "No"],
        ["Strict mode", "Always on", "Opt-in (`'use strict'`)"],
        ["Browser native?", "**Yes** (`type=\"module\"`)", "No"],
        ["Top-level `this`", "`undefined`", "`module.exports`"]
      ],
      note: "Dynamic `import('./lazy.js')` works inside **both** ESM and CJS — useful for loading ESM-only packages from a legacy CJS file."
    }
  ],
  more: {
    5: {
      trade: "Adding `\"type\": \"module\"` aligns Node scripts with browser code, though older Jest/CJS tooling occasionally requires extra config or `.cjs` extensions."
    },
    6: {
      how: "Check how ESM resolves paths vs CJS inside Node.",
      lang: "terminal",
      code: "node --input-type=module -e \"console.log(import.meta.url)\"",
      see: "Prints a `file://` URL pointing to the module location."
    }
  },
  staff: [
    "In real production apps, CJS/ESM **interop** is where bugs hide: a package publishing broken `exports` fields can trigger the **dual package hazard** (loading *both* the CJS and ESM copies, creating two React Contexts or two singleton stores!), or crash only in `vite build` even though `vite dev` worked.",
    "Always mark pure internal packages `\"sideEffects\": false` in `package.json` so bundlers can safely drop untouched re-exported files (especially if anyone uses barrel `index.ts` files).",
    "Remember **circular ESM imports**: live bindings mean cycles parse cleanly, *yet* reading an imported `const`/`let` before the sibling module finishes evaluating throws `ReferenceError: Cannot access X before initialization` (TDZ).",
    "When shipping a library, configure `package.json` `\"exports\"` carefully and test consuming it from **both** ESM and CJS environments."
  ],
  deeper: {
    titles: [
      "Dual package hazard & interop bugs",
      "Set `\"sideEffects\": false` for tree shaking",
      "Circular ESM imports & TDZ crashes",
      "Test library `exports` from both formats"
    ],
    next: ["npm-bundlers", "var-let-const", "vite-dev-vs-prod"]
  },
  practice: {
    title: "Module hygiene for modern apps",
    after: 0,
    points: [
      ["Prefer named exports", "Consistent names help refactoring, autocomplete and tree shaking."],
      ["Use dynamic `import()` for heavy features", "Split charts, PDF viewers and admin screens into lazy chunks."],
      ["Avoid top-level side effects", "Don't run DOM edits or `fetch` merely from importing a utility file."]
    ]
  },
  senior: {
    layers: {
      title: "Common ESM / CJS migration bugs",
      head: ["Error", "Cause", "Fix"],
      rows: [
        ["`__dirname is not defined`", "Using CJS global in ESM file", "Use `import.meta.dirname` or `fileURLToPath`"],
        ["`ERR_REQUIRE_ESM`", "Using `require()` on an ESM-only package", "Switch to ESM or dynamic `await import()`"],
        ["`Cannot access X before initialization`", "Circular ESM import reading `const` in TDZ", "Break cycle or extract shared file"],
        ["Works in `vite dev`, breaks in `vite build`", "CJS default-export interop difference", "Check library `exports` / `optimizeDeps`"],
        ["Two separate Context instances fail", "Dual package hazard (CJS + ESM loaded)", "Dedupe package / check `exports` map"]
      ],
      note: "The dual-package hazard silently breaks `instanceof`, React Context and singleton caches — verify only one copy exists in your bundle."
    },
    groups: [
      [
        "Explicit `\"exports\"` field",
        [
          ["Control public entrypoints", "Define `\"exports\": { \".\": { \"import\": \"./dist/index.js\", \"require\": \"./dist/index.cjs\" } }` to prevent deep internal imports."]
        ]
      ]
    ],
    measure: [
      "**Bundle analyser:** check that unused library exports aren't sneaking into initial chunks.",
      "**Cycle checker:** run `madge --circular` in CI to catch risky ESM cycles early."
    ],
    code: {
      lang: "js",
      src: "// ESM live binding example\nlet count = 0;\nconst inc = () => { count++; };\nconsole.log('CJS snapshot copy:', { count }.count, 'after inc:', (inc(), 0), 'vs live count:', count);",
      see: "`CJS snapshot copy: 0 after inc: 0 vs live count: 1` — the copied property stays `0` while the live binding reads `1`."
    },
    add: "Senior engineers explain static parse-time graphs, live read-only bindings vs CJS copies, why tree shaking needs side-effect-free ESM, and real production failures: `__dirname`, circular TDZ crashes, CJS/ESM interop mismatches in Vite builds and the dual package hazard."
  },
  sources: [
    ["MDN: JavaScript modules", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules"],
    ["Node.js Docs: ECMAScript Modules", "https://nodejs.org/api/esm.html"],
    ["web.dev: Reduce JavaScript payloads with tree shaking", "https://web.dev/articles/reduce-javascript-payloads-with-tree-shaking"]
  ],
  code: `// counter.mjs (ES Module — live read-only binding)
export let count = 0;
export function inc() { count += 1; }

// main.mjs:
// import { count, inc } from './counter.mjs';
// console.log(count); // 0
// inc();
// console.log(count); // 1  <-- LIVE! Updated automatically!
// count = 99;         // TypeError: Assignment to constant variable

// Compare CommonJS (counter.cjs):
// let count = 0;
// module.exports = { count, inc: () => { count += 1; } };
// const { count, inc } = require('./counter.cjs');
// inc();
// console.log(count); // STILL 0 (copied primitive snapshot!)`,
  walk: [
    "In ESM, importing `count` gives a live read-only window to the exporter's variable — `inc()` makes it read `1`.",
    "Trying `count = 99` in the importer throws `TypeError` because only the owning module can mutate its binding.",
    "In CommonJS, destructuring `const { count, inc } = require(...)` copies `0` at load time, so it stays `0` forever."
  ],
  blocks: {
    main: ["javascript", "live bindings (ESM) vs snapshot copy (CJS)"],
    intro: "Compare the ESM vs CJS module bindings above, then inspect how tree shaking drops unused exports.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "why static imports unlock tree shaking",
        verify: false,
        src: "// math.js exports both:\nexport const add = (a, b) => a + b;\nexport const hugeUnused = () => 'dropped by bundler!';\n\n// app.js imports only add:\n// import { add } from './math.js';\nconsole.log(add(2, 3)); // hugeUnused is stripped from prod bundle",
        out: "5",
        notes: [
          "Bundlers see statically that `hugeUnused` is never referenced and omit it completely (if side-effect free)."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "prop", label: "Compare feature", options: ["Bindings when exporter mutates `count`", "Loading mode", "Tree shaking", "Top-level `await`", "Default strict mode", "`__dirname` / file path"] }
    ],
    run: v => {
      const m = {
        "Bindings when exporter mutates `count`": "<b>ESM:</b> Live read-only binding (sees updated value).<br><b>CJS:</b> Value copy snapshot (stays at old value for primitives).",
        "Loading mode": "<b>ESM:</b> Asynchronous (works natively in browsers).<br><b>CJS:</b> Synchronous (Node disk reads only).",
        "Tree shaking": "<b>ESM:</b> Reliable (static top-level syntax).<br><b>CJS:</b> Hard/unreliable (dynamic <code>require()</code> inside <code>if</code>/loops).",
        "Top-level `await`": "<b>ESM:</b> Supported.<br><b>CJS:</b> Not supported.",
        "Default strict mode": "<b>ESM:</b> Always strict.<br><b>CJS:</b> Opt-in (<code>'use strict'</code>).",
        "`__dirname` / file path": "<b>ESM:</b> <code>import.meta.url</code> / <code>import.meta.dirname</code>.<br><b>CJS:</b> <code>__dirname</code> / <code>__filename</code>."
      };
      return m[v.prop];
    }
  },
  exercises: [
    [
      "Predict ESM vs CJS live binding",
      "`counter` exports `count = 0` and `inc()`. After importing `{ count, inc }` and calling `inc()`, what does `console.log(count)` print in ESM vs CJS?",
      "Live window vs snapshot photocopy.",
      "ESM prints **`1`** (live binding). CJS prints **`0`** (copied primitive)."
    ],
    [
      "Why can't bundlers easily tree-shake `require()`?",
      "Give a 1-line example of `require()` that static analysis cannot predict.",
      "Think dynamic strings or conditions.",
      "`if (Math.random() > 0.5) require('./' + userChoice);` — impossible to know ahead of execution."
    ],
    [
      "Fix `__dirname` in an ESM Node script",
      "A `.mjs` file crashes with `ReferenceError: __dirname is not defined`. What replaces it?",
      "Check `import.meta`.",
      "`import.meta.dirname` (Node 20.11+) or `path.dirname(fileURLToPath(import.meta.url))`."
    ]
  ],
  myths: [
    ["ESM is just prettier syntax for CommonJS.", "They differ in loading (async vs sync), static analysis, live bindings, strict mode and top-level `await`."],
    ["An ESM importer can reassign an imported `let` variable.", "Live bindings are **read-only** for importers — attempting to reassign throws `TypeError`."],
    ["Tree shaking works automatically on any ESM file even with top-level side effects.", "Side-effectful imports force bundlers to keep code unless proven safe (`\"sideEffects\": false`)."],
    ["`dynamic import()` only works in ESM files.", "Dynamic `import()` works inside CommonJS too, letting CJS load ESM-only packages asynchronously."],
    ["Top-level `this` equals `window` in browser ES modules.", "Top-level `this` inside an ES module is always `undefined` (strict mode)."]
  ],
  mistakes: [
    "Writing `require()` inside browser-targeted code or `.mjs` files.",
    "Forgetting file extensions (`./util.js`) on relative imports inside Node ESM.",
    "Expecting `const` exports in circular ESM files to always be initialised early.",
    "Ignoring `\"sideEffects\": false` in shared internal packages."
  ],
  say: "ES modules are the official JavaScript standard using static top-level import and export, while CommonJS is Node's older dynamic require and module.exports format. ESM loads asynchronously, always runs in strict mode, supports top-level await, and exposes live read-only bindings — so updates inside the exporter show up in importers, unlike CJS primitive snapshots. Because ESM syntax is static, bundlers can build the dependency graph ahead of time and tree-shake unused exports.",
  follow: [
    "In real projects, the tricky spots are CJS/ESM interop: Node chooses format via .mjs/.cjs or package.json type module, bundlers need sideEffects false to tree-shake cleanly, circular ESM imports can still hit TDZ errors, and mixing CJS and ESM copies of one package causes the dual package hazard — duplicating Context or singleton state.",
    ["What is a live binding in ESM?", "An import references the exporter's actual variable slot (read-only), so changes inside the exporter immediately appear to importers."],
    ["What is the dual package hazard?", "When an app accidentally loads both the CJS and ESM builds of the same dependency, breaking singletons, `instanceof` and React Context."],
    ["How do you tell Node a `.js` file is ESM?", "Set `\"type\": \"module\"` in the nearest `package.json` (or rename the file to `.mjs`)."],
    ["Does top-level `await` work in CommonJS?", "No — only in ES modules."]
  ],
  check: [
    ["Which supports tree shaking reliably: ESM or CommonJS?", "ESM, because `import`/`export` are static and analysable without executing code."],
    ["What is top-level `this` inside an ES module?", "`undefined`."]
  ],
  quiz: [
    ["Can an ESM importer reassign `export let x = 0`?", "No — imported bindings are read-only (`TypeError`)."],
    ["Which module format supports top-level `await`?", "ES Modules (ESM)."],
    ["What replaces `__dirname` in modern Node ESM?", "`import.meta.dirname` (or `fileURLToPath(import.meta.url)`)."],
    ["Why does `\"sideEffects\": false` help bundlers?", "It tells bundlers unused re-exported modules can be safely dropped during tree shaking."]
  ],
  keys: [
    "ESM: static `import`/`export`, async, always strict, top-level `await`, browser-native.",
    "CJS: dynamic `require()`/`module.exports`, sync, snapshot copies.",
    "ESM exposes **live read-only bindings** (reflects exporter updates).",
    "Static ESM + `\"sideEffects\": false` powers reliable tree shaking."
  ],
  moreKeys: [
    "Watch circular ESM TDZ crashes and the CJS/ESM dual-package hazard.",
    "In Node ESM, use `import.meta.dirname` / `import.meta.url` instead of `__dirname`."
  ],
  rule: "Author modern code in ES modules — static graphs unlock browsers, tree shaking and clean lazy splitting.",
  portal: {
    good: [
      "ESM uses static `import`/`export`, loads async, runs strict, supports top-level `await` and live read-only bindings.",
      "CJS uses dynamic `require()`, loads sync and copies primitives at load time.",
      "Static ESM syntax lets bundlers tree-shake unused exports cleanly.",
      "Watch CJS/ESM interop, circular TDZ errors and the dual-package hazard."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "modules", "esm", "bundlers"],
      src: "// ESM: export let count = 0; export const inc = () => count++;\n// import { count, inc } from './counter.mjs'; // live read-only binding!"
    }
  }
});
