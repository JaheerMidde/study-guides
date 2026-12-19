registerGuide("bundlers", {
  id: "bundlers",
  track: "obs",
  order: 5,
  level: "Medium",
  title: "How bundlers work: module graphs, tree shaking, code splitting and reading a bundle report",
  concepts: ["bundlers", "performance", "tooling", "modules"],
  goal: "You will be able to explain what a bundler does step by step, why unused code sometimes stays in the bundle, how code is split into files, and how to read a bundle report and decide what to change.",
  expects: "They want the idea of the module graph first. Then tree shaking with its conditions (ES modules and no side effects), code splitting by route, and a practical story: you opened a report, found something large, and fixed it.",
  ask: [
    "What does a bundler do?",
    "How does tree shaking work, and when does it fail?",
    "How do you split a bundle?",
    "Your bundle grew by 300 KB. How do you find out why?"
  ],
  words: [
    ["Module", "One file that imports and exports code."],
    ["Bundler", "A tool that turns many modules into a few files for the browser, such as Vite, webpack or Rollup."],
    ["Entry point", "The file where the bundler starts."],
    ["Module graph", "The map of all files and who imports whom."],
    ["Chunk", "One output file."],
    ["Tree shaking", "Leaving out exports that nobody uses."],
    ["Side effect", "Something a file does just by being imported, such as changing a global or adding CSS."],
    ["Code splitting", "Dividing the output, so a page loads only what it needs."],
    ["Dynamic import", "`import('./file.js')`: loads a file later, when it is needed."],
    ["Minification", "Shortening names and removing spaces."],
    ["Content hash", "A part of the file name that changes only when the content does."],
    ["Barrel file", "An `index.js` that only re-exports other files."]
  ],
  like: [
    "Packing for a trip",
    "You start with 'two days by the sea' and note everything you need for it, and what those things need. You leave out what is on no list. You put the diving equipment in a second bag and collect it only if you really dive.",
    [
      ["The start: 'two days by the sea'", "The entry point."],
      ["The list of things and what they need", "The module graph."],
      ["Leaving things out", "Tree shaking."],
      ["The second bag", "Code splitting."],
      ["Looking into the bag before you go", "The bundle report."]
    ]
  ],
  flow: [
    "1. Start at the entry file and read its imports",
    "2. Follow every import and build the graph",
    "3. Mark which exports are really used",
    "4. Divide the graph into chunks at dynamic imports",
    "5. Minify, add a hash to the name, write the files"
  ],
  who: ["entry", "graph", "mark", "split", "write"],
  read: "Everything depends on step 2. If you can imagine the graph, you can explain why something is in the bundle: there is a path of imports that leads to it.",
  explain: [
    "Your project has thousands of small files, plus the packages you installed. A browser could load them one by one, but each import would be discovered only after the previous file has arrived. A bundler reads all of them first. It starts at the entry file, follows every import, and builds a map called the module graph. From this map it creates a few optimised files.",
    "With the map it can also see what is not used. If you import only `debounce` from a library, the other functions can be left out. This is called tree shaking. It has two conditions. The code must use ES modules (`import` and `export`), because those can be understood without running them. CommonJS (`require`) is decided while running, so bundlers have to be careful. And the file must have no side effects. If a file changes something global when it is imported, removing it could break the app, so it stays. Packages can declare `\"sideEffects\": false` to say that it is safe.",
    "Finally, not everyone needs everything. A dynamic `import()` is a border in the graph: what is behind it goes into its own chunk and is loaded later. Good borders are routes, dialogs, editors and charts. To see the result, create a bundle report. It shows each package as a rectangle, and the area is its size. Look for three things: something large that the page doesn't need at the start, the same library twice, and a whole library where you use one function."
  ],
  steps: [
    ["Read the graph", "Ask 'who imports this?' Most tools can show the path.", "Code is never in the bundle without a reason."],
    ["Help tree shaking", "Use packages with ES modules, named imports, and `sideEffects` in your own packages.", "The bundler removes only what is certainly unused."],
    ["Split by route", "Frameworks do this for each page. In a plain app, use `lazy(() => import('./Page'))`.", "It is the largest gain for the least work."],
    ["Split heavy extras", "Editor, chart, map, PDF: load them when they are needed.", "Most visitors never open them."],
    ["Look at the report", "Create it for the production build, and look at compressed sizes.", "A guess is usually wrong. The report shows the truth."],
    ["Set a limit in CI", "Fail the check if the first load grows by more than, for example, 10 KB.", "Bundles grow slowly, one harmless import at a time."]
  ],
  detail: {
    gives: "Smaller first downloads, good caching, and an explanation for every kilobyte.",
    not: "It does not make slow code fast. And too many tiny chunks create chains of requests, so splitting also has a limit."
  },
  tables: [
    {
      at: 2,
      title: "Why unused code stays in the bundle",
      head: ["Reason", "Example", "What to do"],
      rows: [
        ["CommonJS", "`lodash`", "`lodash-es`, or a native function"],
        ["Side effects", "A file that changes `Array.prototype`", "Remove it, or mark only these files"],
        ["Barrel file with side effects", "`import { Button } from './components'`", "`sideEffects: false`, or import the file directly"],
        ["Used in a way the tool cannot see", "`import * as icons; icons[name]`", "A map with only the icons you need"],
        ["Classes", "One method is used, all of them stay", "Separate functions"]
      ],
      note: "The fourth row often costs hundreds of KB, because every icon is included."
    },
    {
      at: 5,
      title: "What you may see in a report",
      head: ["You see", "It means", "Try"],
      rows: [
        ["A date library with all languages", "Everything is imported", "`Intl`, or a smaller library"],
        ["The same package twice", "Two versions are installed", "Align versions, then `npm dedupe`"],
        ["An editor in the start chunk", "It is imported normally", "Dynamic import"],
        ["A very large 'vendor' file", "All packages are in one chunk", "Let the bundler split it by page"],
        ["Old polyfills", "The browser list is too old", "Update Browserslist"]
      ],
      note: "Always compare compressed sizes (gzip or Brotli). That is what people download. The browser still has to run the full size."
    }
  ],
  more: {
    1: {
      how: "A tiny bundler that builds the graph and marks what is used:",
      lang: "js",
      code: "const files = {\n  'main.js': { imports: { 'math.js': ['add'] }, lazy: ['chart.js'] },\n  'math.js': { exports: ['add', 'multiply'], imports: {} },\n  'chart.js': { exports: ['draw'], imports: { 'd3.js': ['scale'] } },\n  'd3.js': { exports: ['scale', 'map', 'force'], imports: {} },\n  'old.js': { exports: ['unused'], imports: {} },\n};\nfunction chunk(entry, queue) {\n  const used = {}, visit = (name) => {\n    for (const [dep, names] of Object.entries(files[name].imports)) { used[dep] = names; visit(dep); }\n    for (const l of files[name].lazy ?? []) queue.push(l);\n  };\n  visit(entry);\n  return Object.entries(used).map(([f, names]) => f + ' (' + names + ')');\n}\nconst queue = ['main.js'];\nwhile (queue.length) { const entry = queue.shift(); console.log(entry, '->', chunk(entry, queue).join(', ')); }",
      out: "main.js -> math.js (add)\nchart.js -> d3.js (scale)",
      see: "Two chunks, because `chart.js` is loaded dynamically. `multiply` is not used, and `old.js` is never reached."
    }
  },
  staff: [
    "Once you're comfortable with reports, set a budget for each page type in KB of JavaScript, based on your users' phones. Give every budget an owner.",
    "Review new dependencies before they arrive: size, ES modules, maintenance, and whether the platform already offers it.",
    "Look at caching, too. Packages that change rarely should not be in the same file as code that changes daily.",
    "Development and production may use different tools or settings. Run important tests against the production build."
  ],
  deeper: {
    titles: ["Budgets with owners", "Checking new dependencies", "Chunks and caching", "Development is not production"],
    next: ["monorepos", "real-user-monitoring", "page-load"]
  },
  practice: {
    title: "Find 200 KB in half an hour",
    after: 5,
    points: [
      ["1", "Create a report for the production build."],
      ["2", "Find the three largest packages on the start page."],
      ["3", "For each one ask: needed now, needed later, or not at all?"]
    ]
  },
  senior: {
    layers: {
      title: "Bundle problems in real projects",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["The start page loads the admin area", "One shared file imports it", "Show the import path, then move the shared part"],
        ["Splitting had no effect", "The same module is also imported normally elsewhere", "Remove the normal import"],
        ["A chain of small requests", "Dynamic imports inside dynamic imports", "Preload the second one, or join them"],
        ["All files change their hash with each release", "A shared file contains ids or the build time", "Move the changing part out"],
        ["An error appears only in production", "A file with side effects was removed", "List it in `sideEffects`, for example `*.css`"]
      ],
      note: "The second row surprises many people. One normal import is enough to keep the module in the main chunk."
    },
    groups: [["Bundlers in short", [
      ["Vite", "Serves separate modules in development and creates an optimised build for production."],
      ["webpack", "Very flexible, with many plugins, common in older projects."],
      ["Rollup and Rolldown", "Good for libraries. Rolldown is the fast successor, written in Rust."],
      ["esbuild, Turbopack, Rspack", "Fast tools in Go or Rust, often used inside other tools."]
    ]]],
    measure: ["Compressed JavaScript for the first view of each page type.", "Share of unused code in the Coverage panel.", "Share of chunks that are still cached after a release."],
    code: {
      lang: "js",
      src: "const before = { react: 45, app: 60, editor: 180, dates: 70 };\nconst after = { react: 45, app: 60, dates: 4 };          // editor loads later, Intl instead of a library\nconst total = (o) => Object.values(o).reduce((a, b) => a + b, 0);\nconsole.log(total(before) + ' KB ->', total(after) + ' KB');",
      see: "`355 KB -> 109 KB`. Two decisions, and no line of the app's own code became shorter. The sizes are examples."
    },
    add: "A strong answer explains the graph, names the conditions for tree shaking, chooses split points by user need, reads the report with compressed sizes, and protects the result with a limit in CI."
  },
  sources: [
    ["webpack: Tree Shaking", "https://webpack.js.org/guides/tree-shaking/"],
    ["Vite: Why Vite", "https://vite.dev/guide/why.html"],
    ["web.dev: Reduce JavaScript payloads with code splitting", "https://web.dev/articles/reduce-javascript-payloads-with-code-splitting"]
  ],
  code: `// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    process.env.REPORT && visualizer({ filename: 'report.html', gzipSize: true, brotliSize: true }),
  ],
  build: { sourcemap: true },
});

// App.jsx: borders in the graph
import { lazy, Suspense, useState } from 'react';

const Admin = lazy(() => import('./pages/Admin'));            // one chunk for each route
const loadEditor = () => import('./Editor');                  // 180 KB, rarely needed
const Editor = lazy(loadEditor);

export function Comment() {
  const [editing, setEditing] = useState(false);
  if (!editing) {
    return (
      <button
        onPointerEnter={loadEditor}                            // start loading a little earlier
        onFocus={loadEditor}
        onClick={() => setEditing(true)}
      >
        Write a comment
      </button>
    );
  }
  return <Suspense fallback={<p>Loading editor…</p>}><Editor /></Suspense>;
}

// Imports that help tree shaking
import { debounce } from 'lodash-es';                          // ES modules: only debounce
// import _ from 'lodash';                                     // CommonJS: everything

// Icons: only the ones you use
import { Cart, User } from './icons';
const icons = { cart: Cart, user: User };                      // not: import * as icons

/* package.json of your own component library
   "type": "module",
   "sideEffects": ["*.css"]        // everything else can be removed if it is not used

   Create the report:  REPORT=1 npx vite build                                             */`,
  walk: [
    "The report is created only on request, with compressed sizes.",
    "`lazy(() => import(...))` is a border in the graph. Everything that only `Editor` needs moves into its chunk.",
    "The editor starts loading when the pointer or focus reaches the button, so the click feels fast. Calling `import()` twice loads the file only once.",
    "`lodash-es` uses ES modules, so only `debounce` and its helpers are included.",
    "`sideEffects` tells the bundler which files must stay even if nothing is imported from them."
  ],
  blocks: {
    main: ["jsx", "A report, split points and imports that can be shaken"],
    intro: "A simple limit you can run in CI:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Compare sizes with the main branch",
        src: "function check(main, branch, { maxTotal, maxGrowth }) {\n  const problems = [];\n  for (const page of Object.keys(branch)) {\n    const growth = branch[page] - (main[page] ?? 0);\n    if (branch[page] > maxTotal) problems.push(page + ': ' + branch[page] + ' KB is over the limit of ' + maxTotal);\n    else if (growth > maxGrowth) problems.push(page + ': grew by ' + growth + ' KB');\n  }\n  return problems;\n}\nconst main = { home: 110, product: 140 };\nconst branch = { home: 112, product: 165 };\nconsole.log(check(main, branch, { maxTotal: 170, maxGrowth: 10 }));",
        out: "[ 'product: grew by 25 KB' ]",
        notes: ["The author sees it in the pull request, when it is still easy to change."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "module", label: "Package type (0 = CommonJS, 1 = ES modules)", min: 0, max: 1, value: 0 },
      { id: "size", label: "Package size (KB)", min: 10, max: 500, step: 10, value: 200 },
      { id: "used", label: "Part you use (%)", min: 1, max: 100, value: 5 }
    ],
    run: v => {
      const kb = v.module ? Math.max(1, Math.round(v.size * v.used / 100)) : v.size;
      return `About <b style='color:${kb > 100 ? "#f87171" : "#4ade80"}'>${kb} KB</b> end up in the bundle. ${v.module ? "Unused exports can be left out, if there are no side effects." : "The bundler usually keeps everything, to be safe."}`;
    }
  },
  exercises: [
    ["It is still there", "You changed a chart to `import('./Chart')`, but it is still in the main chunk. Why?", "Is it imported in a second place?", "Another file imports it normally, perhaps through an `index.js`. Find this path and change it."],
    ["Choose the borders", "Which parts of a shop would you split: header, product page, payment form, map of stores, 'add to cart' button?", "What does everyone need at once?", "Product page and payment form by route, and the map on demand. Header and button are needed immediately and are small."],
    ["Explain the growth", "A pull request adds one line, and the bundle grows by 280 KB. How do you find the reason?", "Compare two reports.", "Create reports for both versions, find the new package and the path that imports it. Often one function brings a whole library, so look for a smaller way."]
  ],
  myths: [
    ["Tree shaking removes all unused code.", "Only exports that are certainly unused, in ES modules without side effects."],
    ["HTTP/2 makes bundling unnecessary.", "Many small files still create chains of imports and compress less well."],
    ["More chunks are always better.", "Each border can add a waiting time. Split where users really separate."],
    ["The gzip size is all that matters.", "It decides the download. The phone must still read and run the full size."],
    ["Barrel files are free.", "They can pull in much more than you need and slow down development."]
  ],
  mistakes: [
    "Optimising without looking at a report.",
    "`import * as icons` with a name from data.",
    "Splitting something everyone needs at once.",
    "No limit in CI."
  ],
  say: "A bundler starts at the entry file, follows every import and builds a module graph. From that it knows what's needed, and creates a few optimised files. Tree shaking leaves out exports nobody uses. It works with ES modules, because imports are clear without running the code, and only if a file has no side effects. So a CommonJS package, or a file that changes something global, stays in. Code splitting divides the graph at dynamic imports. I split by route first, then heavy extras like an editor or a map, and start loading them when the user points at the button. When a bundle grows, I create a report of the production build, look at compressed sizes, and ask three questions: is there something we don't need at the start, is the same library there twice, and do we import a whole library for one function? Then I follow the import path to the reason. One normal import somewhere else is enough to undo a split. To keep it small, a check in CI compares the size with the main branch.",
  follow: [
    "Draw a small graph with four files. Tree shaking and splitting are then easy to explain.",
    ["What is a content hash for?", "The name changes only with the content, so browsers can cache files for a year."],
    ["Why is Vite fast in development?", "It serves modules one by one as the browser asks for them, so it doesn't build everything first."],
    ["How do you avoid chains of requests?", "Preload chunks you will need for sure, and don't put a dynamic import inside another one without a reason."],
    ["How do Server Components change this?", "Code of Server Components is never sent to the browser. Only Client Components and their imports are in the bundle."]
  ],
  check: [
    ["What is a module graph?", "The map of all files and their imports, starting at the entry."],
    ["What two things does tree shaking need?", "ES modules and files without side effects."]
  ],
  quiz: [
    ["What creates a new chunk?", "A dynamic `import()`, such as a lazy route."],
    ["What does `\"sideEffects\": false` say?", "Files in this package can be removed if none of their exports are used."],
    ["What do you look for in a bundle report?", "Large things that are not needed at the start, duplicates, and whole libraries used for one function."],
    ["Why can a dynamic import have no effect?", "The same module is also imported normally somewhere else."]
  ],
  keys: [
    "Entry → graph → mark → split → write.",
    "ES modules and no side effects for tree shaking.",
    "Split by route, then heavy extras.",
    "Report first, limit in CI."
  ],
  moreKeys: ["There is always an import path to the reason.", "Compressed size for the network, full size for the CPU."],
  rule: "Every kilobyte has a path that leads to it. Find the path, then decide if it should exist.",
  portal: {
    good: [
      "A bundler builds a module graph from the entry, drops unused exports, splits at `import()` and writes hashed files.",
      "Tree shaking needs ES modules and no side effects. CommonJS, barrels and `import * as` often block it.",
      "Split by route and for heavy extras. Read a report with compressed sizes, and set a limit in CI."
    ],
    code: { lang: "jsx", tags: ["bundlers", "performance"], src: "const loadEditor = () => import('./Editor');\nconst Editor = lazy(loadEditor);\n<button onPointerEnter={loadEditor} onClick={() => setEditing(true)}>Edit</button>" }
  }
});
