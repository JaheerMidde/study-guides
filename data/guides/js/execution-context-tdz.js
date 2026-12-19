registerGuide("execution-context-tdz", {
  id: "execution-context-tdz",
  track: "js",
  order: 21,
  level: "Hard",
  title: "Execution contexts, this, the TDZ and Annex B hoisting: why a script-to-module migration broke",
  concepts: ["javascript", "execution-context", "hoisting", "esm"],
  goal: "You will be able to trace an execution context's creation and execution phases, explain exactly **four** things that silently change when migrating a classic `<script>` to `<script type=\"module\">` (strict mode, top-level `this`, top-level scoping, and Annex B block-function hoisting!), and fix migration breakages cleanly.",
  expects: "This is a Staff/Hard diagnostic question disguised as JS trivia. Interviewers want you to start from the **mental model of an execution context** (LexicalEnvironment, VariableEnvironment, ThisBinding), then identify the exact classic-script vs ES-module differences that break legacy code silently.",
  ask: [
    "What is inside a JavaScript Execution Context (creation vs execution phase)?",
    "What silently changes when converting a classic `<script>` to `<script type=\"module\">`?",
    "What is Annex B block-level function hoisting, and why does strict mode break it?",
    "Why does top-level `this` turn into `undefined` and `var foo` stop attaching to `window`?"
  ],
  words: [
    ["Execution context", "The internal runtime record JS creates for global/module code or each function call."],
    ["Creation phase", "Setup pass before line 1 executes: allocates bindings, hoists declarations and sets `this`."],
    ["Execution phase", "Running statements line by line, assigning values and invoking functions."],
    ["LexicalEnvironment", "Stores block-scoped `let`, `const`, `class` and module bindings (guarded by TDZ)."],
    ["VariableEnvironment", "Stores `var` bindings (initialised to `undefined` immediately) and function declarations."],
    ["ThisBinding", "The `this` value active for that execution context (`window` in classic script, `undefined` in ESM)."],
    ["Classic script", "Legacy `<script src=\"...\">` — sloppy mode by default, shared global scope."],
    ["ES module (`type=\"module\"`)", "Always **strict mode**, private module scope, async deferred execution, top-level `await`."],
    ["Annex B", "Web-compatibility section of the ECMAScript spec defining sloppy-mode quirks (like block-scoped `function` hoisting)."],
    ["TDZ (Temporal Dead Zone)", "The period between creation phase and declaration execution where reading `let`/`const`/`class` throws `ReferenceError`."],
    ["Sloppy mode", "Non-strict JavaScript where undeclared writes (`x = 1`) leak globals and `this` defaults to `window`."],
    ["`globalThis`", "Explicit, portable reference to the global object across scripts, modules, Workers and Node."]
  ],
  like: [
    "Moving a workshop out of a shared garage into a sealed studio",
    "Classic `<script>` files all share one unlocked garage; ES modules each get their own locked studio.",
    [
      ["Shared workbench (`window`)", "in classic scripts, `var config = {}` drops your tools right on the shared bench for every other script. In a module, tools stay inside your own studio unless you explicitly `export` them."],
      ["Strict safety rules", "classic scripts let you invent a tool without declaring it (`x = 1`). Modules flip on strict mode automatically and blow a whistle (`ReferenceError`)."],
      ["Annex B function-in-`if`", "classic sloppy scripts had an old browser compromise lifting `if (ok) { function f() {} }` out to the outer room. Strict modules block that compromise completely."]
    ]
  ],
  flow: [
    "Migration adds `type=\"module\"`",
    "Strict mode turns ON automatically",
    "Top-level `this` becomes `undefined`",
    "Top-level `var`/`function` stop hitting `window`",
    "Annex B `if { function f() {} }` stops leaking"
  ],
  who: ["single switch", "throws on globals", "breaks UMD", "breaks inline HTML", "ReferenceError"],
  read: "Every 'mysterious script-to-module breakage' reduces to one of these four spec differences — check them in exact order.",
  explain: [
    "Before a single line of a script, module or function runs, JS builds an **Execution Context** with three parts: `LexicalEnvironment` (`let`/`const`/`class` in TDZ), `VariableEnvironment` (`var` as `undefined`), and `ThisBinding`.",
    "Flipping `<script src=\"legacy.js\">` to `<script type=\"module\">` changes **all three** at once: modules are **strict by default**, have their **own private module scope** (no `window.foo` from top-level `var`/`function`), set top-level **`this` to `undefined`**, and disable **Annex B** sloppy-mode hoisting of `function` declarations inside `if` blocks.",
    "That's why old analytics snippets, inline `onclick=\"init()\"` HTML handlers, UMD libraries checking `this`, and `if (flag) { function helper() {} }` code suddenly crash with `ReferenceError` or `TypeError` after migration!"
  ],
  steps: [
    [
      "Step 1: Strict mode silently turns ON",
      "Undeclared assignments (`total = 0;`) used to create `window.total`; in ESM they throw `ReferenceError`. Duplicate param names and `with` throw `SyntaxError`.",
      "Always declare variables explicitly (`const`/`let`) and check legacy libraries for accidental global writes."
    ],
    [
      "Step 2: Top-level `this` becomes `undefined`",
      "Old IIFEs like `(function(global) { ... })(this)` or UMD wrappers relying on top-level `this === window` receive `undefined` inside modules.",
      "Replace top-level `this` with explicit **`globalThis`**."
    ],
    [
      "Step 3: Top-level `var` and `function` leave `window`",
      "Inline HTML like `<button onclick=\"openHelp()\">` and sibling classic scripts can no longer see `function openHelp() {}` defined inside an ES module.",
      "Use `export`/`import` between modules, replace inline `onclick` with `addEventListener`, or temporarily attach `window.openHelp = openHelp` during staged migration."
    ],
    [
      "Step 4: Annex B block-function hoisting vanishes",
      "In classic sloppy scripts, `if (true) { function foo() { return 1; } }` leaked `foo` outside the `if` block. In strict mode / ES modules, `foo` is **block-scoped** to the `if` braces!",
      "Calling `foo()` after the `if` block throws `ReferenceError: foo is not defined` — declare `let foo;` outside or use a top-level function expression."
    ],
    [
      "Step 5: Modules defer execution automatically",
      "Classic `<script>` runs immediately during HTML parsing. `<script type=\"module\">` is **deferred by default** (runs after HTML parsing, before `DOMContentLoaded`).",
      "Order between modules and old inline `<script>` tags can flip if the inline script ran before the module!"
    ],
    [
      "Step 6: Check `document.write()` & duplicate execution",
      "Modules are fetched once and cached per URL (executing once even if included twice). `document.write` is effectively broken in deferred modules.",
      "Replace `document.write` with DOM APIs (`createElement`/`append`)."
    ]
  ],
  detail: {
    gives: "Understanding Execution Contexts + Annex B turns 'weird migration breakages' into a predictable 5-point diagnostic checklist.",
    not: "ES modules do **not** run inside `file://` reliably in most browsers due to CORS — test migrated modules over a local HTTP server."
  },
  tables: [
    {
      at: 4,
      title: "Classic `<script>` vs `<script type=\"module\">`",
      head: ["Behaviour", "Classic `<script>`", "ES Module (`type=\"module\"`)"],
      rows: [
        ["Strict mode", "Opt-in (`'use strict'`)", "**Always strict**"],
        ["Top-level `this`", "`window` (`globalThis`)", "**`undefined`**"],
        ["Top-level `var`/`function`", "Attaches to `window`", "**Private module scope**"],
        ["Function inside `if {}`", "Annex B leaks outside (sloppy)", "**Block-scoped** (strict)"],
        ["Execution timing", "Blocks HTML parser immediately", "**Deferred** automatically"],
        ["Included twice", "Runs twice", "Executes **once** (cached)"]
      ],
      note: "Every single row in that table can break a real production script-to-module migration."
    }
  ],
  more: {
    4: {
      how: "Compare sloppy vs strict block-function scoping directly in Node.",
      lang: "js",
      code: "function sloppy() { if (true) { function f() { return 'leaked'; } } return typeof f; }\nfunction strict() { 'use strict'; if (true) { function f() { return 'scoped'; } } return typeof f; }\nconsole.log('sloppy:', sloppy(), '| strict:', strict());",
      out: "sloppy: function | strict: undefined",
      see: "In strict mode / ES modules, `f` stays trapped inside the `if` block (`undefined` outside)!"
    }
  },
  staff: [
    "When migrating a legacy multi-script app to ES modules, **never flip everything in one PR**: inventory global `window.*` reads/writes, inline HTML `onclick` handlers, top-level `this` usage (UMD/analytics), and script execution order *before* switching tags.",
    "Remember **parameter default TDZ**: `function f(a = b, b = 1) {}` throws `ReferenceError` because parameter expressions create an execution scope where `b` is still in the TDZ while evaluating `a`!",
    "Keep a clean temporary bridge (`globalThis.legacyApi = { ... }`) while migrating file by file, then delete it once all consumers use explicit `import`.",
    "Remember **timing differences**: classic synchronous scripts ran before inline `<script>` tags right beneath them; deferred modules run *after* parsing finishes."
  ],
  deeper: {
    titles: [
      "Audit globals & order before flipping flags",
      "Parameter-default TDZ trap",
      "Bridge incrementally with `globalThis`",
      "Execution-timing shifts break inline scripts"
    ],
    next: ["var-let-const", "esm-vs-cjs", "this-rules"]
  },
  practice: {
    title: "Script-to-module migration checklist",
    after: 0,
    points: [
      ["Run ESLint strict rules first", "Catch undeclared globals, `with`, duplicate params and block `function` declarations *before* migrating."],
      ["Search for `onclick=` / `onchange=`", "Replace inline HTML handlers with `addEventListener` inside the module."],
      ["Replace top-level `this`", "Swap legacy `(function(g){})(this)` for `globalThis`."]
    ]
  },
  senior: {
    layers: {
      title: "Triage table for broken module migration",
      head: ["Error after adding `type=\"module\"`", "Root cause", "Fix"],
      rows: [
        ["`ReferenceError: x is not defined` (assign)", "Implicit global under strict mode", "Add `let`/`const`"],
        ["`TypeError: Cannot read of undefined` (top-level)", "Top-level `this` became `undefined`", "Use `globalThis`"],
        ["`ReferenceError: openMenu is not defined` (HTML)", "Module function no longer on `window`", "Use `addEventListener` (or bridge on `window`)"],
        ["`ReferenceError: helper is not defined` (after `if`)", "Annex B disabled in strict mode", "Declare `let helper;` outside `if`"],
        ["Inline script sees `undefined` library", "Module is deferred until after HTML parse", "Move inline script into module or listen `DOMContentLoaded`"]
      ],
      note: "All five failures are completely deterministic spec differences — diagnose from the exact error message in seconds."
    },
    groups: [
      [
        "Two-pass Execution Context recap",
        [
          ["Creation → Execution", "Creation registers `var` (`undefined`), `let`/`const`/`class` (TDZ), `function` declarations, and `ThisBinding`. Execution runs line by line."]
        ]
      ]
    ],
    measure: [
      "**Browser smoke test over HTTP:** check zero `ReferenceError` / `TypeError` across every migrated entry point."
    ],
    code: {
      lang: "js",
      src: "function paramTdz(a = b, b = 1) { return a + b; }\ntry { paramTdz(); } catch (e) { console.log(e.name + ':', e.message); }",
      see: "`ReferenceError: Cannot access 'b' before initialization` — parameters have their own TDZ!"
    },
    add: "Senior engineers explain Execution Contexts cleanly (LexicalEnv, VariableEnv, ThisBinding), pinpoint all four classic-script vs ES-module shifts (strict mode, top-level `this`, private scope, Annex B block functions), catch deferred timing shifts and parameter TDZ, and migrate incrementally behind a temporary bridge."
  },
  sources: [
    ["MDN: JavaScript modules", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules"],
    ["ECMAScript Spec: Execution Contexts & Annex B", "https://tc39.es/ecma262/#sec-execution-contexts"],
    ["MDN: Strict mode", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode"]
  ],
  code: `// Safe pattern replacing sloppy Annex B block-function hoisting
function buildFormatter(useShort) {
  let format; // declared OUTSIDE the block cleanly
  if (useShort) {
    format = v => String(v).slice(0, 3);
  } else {
    format = v => String(v);
  }
  return format;
}

// Compare sloppy vs strict block-function scoping
function sloppyCheck() {
  if (true) { function leaked() { return 1; } }
  return typeof leaked;
}
function strictCheck() {
  'use strict';
  if (true) { function scoped() { return 1; } }
  return typeof scoped;
}

console.log(buildFormatter(true)('abcdef'));
console.log('sloppy:', sloppyCheck(), '| strict:', strictCheck());`,
  walk: [
    "`buildFormatter` declares `let format` outside the `if`/`else` so it behaves identically in sloppy *and* strict ES modules.",
    "`sloppyCheck()` shows Annex B lifting `leaked` out of `if (true)` (`'function'`).",
    "`strictCheck()` proves strict mode / ESM traps `scoped` inside the `if` block (`'undefined'` outside)."
  ],
  blocks: {
    main: ["javascript", "Annex B block-function leak vs strict ES module safety"],
    intro: "Run the sloppy vs strict comparison, then verify parameter-default TDZ.",
    blocks: [
      "main",
      {
        lang: "javascript",
        title: "parameter default expressions obey TDZ too",
        src: "function bad(a = b, b = 1) { return a + b; }\ntry { bad(); } catch (e) { console.log(e.name + ':', e.message); }",
        out: "ReferenceError: Cannot access 'b' before initialization",
        notes: [
          "Defaults evaluate left to right — `b` is in TDZ when `a = b` runs."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "sym", label: "Legacy breakage after adding type=\"module\"", options: ["Undeclared `x = 1` throws ReferenceError", "Top-level `this` is undefined", "HTML `onclick=\"foo()\"` fails", "`if (ok) { function f(){} }; f()` fails", "Inline script below module runs too early"] }
    ],
    run: v => {
      const m = {
        "Undeclared `x = 1` throws ReferenceError": "<b>Cause:</b> Modules enable <b>strict mode</b> automatically.<br><b>Fix:</b> Declare with <code>let</code> or <code>const</code>.",
        "Top-level `this` is undefined": "<b>Cause:</b> Module <code>ThisBinding</code> is always <code>undefined</code> (not <code>window</code>).<br><b>Fix:</b> Use explicit <code>globalThis</code>.",
        "HTML `onclick=\"foo()\"` fails": "<b>Cause:</b> Module top-level declarations stay private (never attached to <code>window</code>).<br><b>Fix:</b> Attach with <code>addEventListener</code> inside the module.",
        "`if (ok) { function f(){} }; f()` fails": "<b>Cause:</b> <b>Annex B</b> sloppy block-function hoisting is disabled in strict modules.<br><b>Fix:</b> Declare <code>let f;</code> outside the <code>if</code> block.",
        "Inline script below module runs too early": "<b>Cause:</b> Modules are <b>deferred</b> automatically until HTML parsing finishes.<br><b>Fix:</b> Move inline code into a module or wait for <code>DOMContentLoaded</code>."
      };
      return m[v.sym];
    }
  },
  exercises: [
    [
      "Name 4 differences in `<script type=\"module\">`",
      "A legacy script broke immediately after adding `type=\"module\"`. List 4 spec changes that could explain it.",
      "Strict, `this`, scope, Annex B / timing.",
      "1. Always strict mode. 2. Top-level `this` is `undefined`. 3. Private module scope (no `window` globals). 4. Annex B disabled (block functions stay trapped) + deferred timing."
    ],
    [
      "Fix sloppy block function",
      "Rewrite `if (cond) { function handler() {} } else { function handler() {} } run(handler);` safely for strict ESM.",
      "Declare one `let` binding above the `if`.",
      "`let handler; if (cond) { handler = () => {}; } else { handler = () => {}; } run(handler);`"
    ],
    [
      "Predict parameter TDZ",
      "What happens when calling `function demo(a = b, b = 2) { return a; } demo();`?",
      "Parameters evaluate left-to-right.",
      "Throws **`ReferenceError: Cannot access 'b' before initialization`**."
    ]
  ],
  myths: [
    ["Adding `type=\"module\"` only enables `import`/`export` syntax.", "It also forces strict mode, sets top-level `this` to `undefined`, scopes globals privately, disables Annex B and defers execution."],
    ["`function f() {}` inside an `if` block always leaks outside in JS.", "Only in legacy sloppy mode (Annex B); strict mode and ESM keep it block-scoped."],
    ["Modules execute synchronously like classic scripts.", "Modules are deferred automatically until HTML parsing finishes."],
    ["`this` at module top level equals `window` in browsers.", "It is always `undefined` — use `globalThis`."],
    ["A parameter default `a = b` can read a later parameter `b = 1`.", "Later parameters sit in the TDZ while earlier defaults evaluate."]
  ],
  mistakes: [
    "Switching legacy scripts to `type=\"module\"` without auditing `window` globals and inline `onclick`.",
    "Assuming UMD libraries work unchanged when top-level `this` is `undefined`.",
    "Writing `function` declarations inside `if`/`else` blocks instead of `let fn; if ... fn = ...`.",
    "Forgetting modules execute *once* even when referenced twice."
  ],
  say: "Every script, module or function creates an execution context with a LexicalEnvironment for let, const and class in the TDZ, a VariableEnvironment for var, and a ThisBinding. Migrating a classic script to an ES module changes all of those at once: strict mode turns on automatically so implicit globals throw, top-level this becomes undefined instead of window, top-level var and function stay private to the module breaking inline HTML handlers, Annex B sloppy hoisting of functions inside if blocks stops leaking, and execution becomes deferred. So I audit globals, inline handlers, UMD this usage and execution order before switching.",
  follow: [
    "During real migrations I bridge temporarily with explicit globalThis assignments while converting file by file, enable strict ESLint rules ahead of time to flush out implicit globals and block-level function declarations, and watch subtle TDZ edge cases like parameter defaults referencing later parameters.",
    ["What is Annex B?", "The ECMAScript web-compatibility annex allowing legacy sloppy-mode quirks such as block-level `function` declarations leaking outside `if` blocks."],
    ["What replaces top-level `this` safely everywhere?", "`globalThis` (works in browsers, modules, Web Workers and Node)."],
    ["How do execution timing rules differ?", "Classic scripts pause HTML parsing and run immediately; ES modules defer automatically and execute once per URL."],
    ["Why does `function f(a = b, b = 1) {}` throw?", "Parameter defaults evaluate left-to-right inside a TDZ scope, so `b` is uninitialised when `a` reads it."]
  ],
  check: [
    ["What is top-level `this` in `<script type=\"module\">`?", "`undefined`."],
    ["What happens to `if (true) { function f() {} }` in strict mode?", "`f` stays block-scoped inside the `if` braces (`ReferenceError` / `undefined` outside)."]
  ],
  quiz: [
    ["Which environment record stores `let`/`const`/`class` in TDZ?", "`LexicalEnvironment`."],
    ["What global identifier works across browsers, modules, Workers and Node?", "`globalThis`."],
    ["Does `<script type=\"module\">` run twice if linked twice with the same URL?", "No — modules are cached and evaluated once per URL."],
    ["Why does `function f(a = b, b = 1) {}` fail?", "Because `b` is in the temporal dead zone while `a`'s default evaluates."]
  ],
  keys: [
    "Execution context = `LexicalEnvironment` (TDZ) + `VariableEnvironment` (`var`) + `ThisBinding`.",
    "Classic → ESM flips: strict ON, top-level `this` → `undefined`, private scope, deferred timing.",
    "Annex B block-`function` hoisting disappears in strict mode / ESM.",
    "Audit globals, `onclick=`, `this` and timing before migrating."
  ],
  moreKeys: [
    "Use `globalThis` instead of top-level `this`.",
    "Declare `let fn;` outside `if`/`else` rather than block-scoped `function` declarations."
  ],
  rule: "A module is a clean strict sandbox — check strict mode, `this`, private scope, Annex B and deferred timing first.",
  portal: {
    good: [
      "Execution context = `LexicalEnvironment` (TDZ), `VariableEnvironment` (`var`), `ThisBinding`.",
      "Script → ESM: strict mode ON, top-level `this` = `undefined`, private module scope, Annex B disabled, deferred execution."
    ],
    code: {
      lang: "javascript",
      tags: ["javascript", "execution-context", "hoisting", "esm"],
      src: "'use strict';\nif (true) { function scoped() {} }\nconsole.log(typeof scoped); // undefined (unlike sloppy Annex B!)"
    }
  }
});
