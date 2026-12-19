registerGuide("plugin-pipeline", {
  id: "plugin-pipeline",
  track: "lld",
  order: 6,
  level: "Hard",
  title: "Design a plugin or middleware pipeline",
  concepts: ["low-level design", "extensibility", "middleware", "async"],
  goal: "You will be able to design a small core that others can extend without changing it: a middleware chain where each step can act before and after the next one, and a plugin system with clear hooks, a fixed order and safe failure.",
  expects: "This is a design discussion with code. The interviewer wants to see `compose` written correctly, the difference between middleware and hooks, and your answers about order, errors, timeouts, clean-up and what plugins are allowed to touch.",
  ask: [
    "Design a request pipeline that supports logging, authentication and retries.",
    "Write a compose function for async middleware.",
    "How do plugins register, and in which order do they run?",
    "What happens when a plugin fails or is slow?"
  ],
  words: [
    ["Core", "The small part that always exists and knows nothing about individual plugins."],
    ["Plugin", "Extra behaviour that can be added without changing the core."],
    ["Extension point (hook)", "A named moment where the core asks plugins for help, such as `beforeSave`."],
    ["Middleware", "A step in a chain that wraps the steps after it."],
    ["Pipeline", "A series of steps that an input passes through."],
    ["Context object", "An object that travels through all steps and carries the request, the response and shared data."],
    ["next()", "Runs the rest of the chain and returns when it is finished."],
    ["compose", "A function that turns a list of middleware into a single function."],
    ["Short-circuit", "Stopping early, such as answering from a cache without calling `next()`."],
    ["Waterfall hook", "Each plugin receives the result of the previous one."],
    ["Parallel hook", "All plugins run at the same time, and nobody changes the result."],
    ["Teardown", "Undoing what a plugin set up, such as listeners or timers."]
  ],
  like: [
    "A letter passing through office desks",
    "Each desk can read the letter, add a stamp, or send it back. If it passes the letter on, it also sees the answer on the way back and can add a note. The office can add a new desk without teaching the others anything.",
    [
      ["Each desk", "One middleware."],
      ["Passing it on", "`await next()`."],
      ["Sending it back at once", "Short-circuit."],
      ["Adding a note on the answer", "Work after `next()`."],
      ["The rules for adding a desk", "The plugin interface."]
    ]
  ],
  flow: [
    "1. Plugins register with a name and declare what they need",
    "2. The core sorts them and runs their setup",
    "3. A request enters the chain from the outside in",
    "4. The core does the real work in the middle",
    "5. The result travels back out, and teardown cleans up later"
  ],
  who: ["small core", "clear hooks", "fixed order", "safe failure", "clean up"],
  read: "Think of an onion. A request goes in through the layers and the answer comes back out through the same layers, in the opposite order.",
  explain: [
    "The goal is a core that you rarely need to change. Every feature that is not essential, such as logging, caching or authentication, lives outside and connects through a small, documented interface. There are two common shapes, and choosing between them is part of the answer.",
    "Middleware is best when one thing passes through many steps, such as a request. Each step receives a context and `next`. Code before `await next()` runs on the way in, and code after it runs on the way out. This lets one function measure time, catch errors from everything inside it, or answer early. The heart is `compose`: a dispatch function that calls middleware number i and passes 'run number i + 1' as `next`. Good versions also stop a middleware from calling `next()` twice.",
    "Hooks are best when the core has several separate moments, such as `beforeSave` and `afterSave`. Plugins subscribe to the ones they care about. Decide the type of each hook: waterfall, where each plugin may change the value, or parallel, where they only react. Then plan for trouble. Order must be predictable, for example by declared dependencies. One failing plugin should not break the app, unless it is marked as required. Slow plugins need a time limit. Plugins need teardown, so they can be removed. And plugins run with your app's full power: ordinary JavaScript plugins can read everything on the page, so untrusted ones need real isolation, such as an iframe or a worker."
  ],
  steps: [
    ["Ask who writes the plugins", "Your own team, other teams or strangers?", "This decides how much safety and documentation you need."],
    ["Choose the shape", "One thing passing through steps: middleware. Several separate moments: hooks.", "Many systems use both."],
    ["Write compose", "Dispatch number i with a `next` that runs number i + 1, and reject double calls.", "This is the part you will be asked to write."],
    ["Define the plugin interface", "`{ name, after: [], setup(api) { … return teardown } }`.", "A small `api` object limits what plugins can touch."],
    ["Make the order predictable", "Sort by declared dependencies, and report missing ones and circles.", "'It works if you import it first' is a hidden bug."],
    ["Plan for failure", "Catch errors with the plugin's name, set a time limit, and allow plugins to be switched off.", "You can find and stop a bad plugin quickly."]
  ],
  detail: {
    gives: "Features that can be added, removed and tested separately, while the core stays small.",
    not: "It is not free. Behaviour is spread out and harder to follow. If only your own team adds features, ordinary functions may be enough."
  },
  tables: [
    {
      at: 2,
      title: "Middleware or hooks?",
      head: ["", "Middleware chain", "Named hooks"],
      rows: [
        ["Good for", "Requests, commands, uploads", "Editors, build tools, app lifecycle"],
        ["Can stop the process?", "Yes, by not calling `next()`", "Only if the hook is designed for it"],
        ["Sees before and after?", "Yes, in one function", "Through two separate hooks"],
        ["Order", "Very important", "Important only for waterfall hooks"],
        ["Examples", "Koa, Redux", "Vite, webpack, Babel"]
      ],
      note: "If a feature needs 'around' behaviour such as timing or retrying, choose middleware."
    }
  ],
  more: {
    5: {
      how: "Sort plugins by what they must run after:",
      lang: "js",
      code: "function sortPlugins(plugins) {\n  const byName = new Map(plugins.map((p) => [p.name, p]));\n  const done = new Set(), path = new Set(), order = [];\n  const visit = (p) => {\n    if (done.has(p.name)) return;\n    if (path.has(p.name)) throw new Error('Circle: ' + [...path, p.name].join(' -> '));\n    path.add(p.name);\n    for (const dep of p.after ?? []) {\n      if (!byName.has(dep)) throw new Error(p.name + ' needs missing plugin ' + dep);\n      visit(byName.get(dep));\n    }\n    path.delete(p.name); done.add(p.name); order.push(p.name);\n  };\n  plugins.forEach(visit);\n  return order;\n}\nconsole.log(sortPlugins([{ name: 'retry', after: ['auth'] }, { name: 'auth', after: ['log'] }, { name: 'log' }]).join(' -> '));\ntry { sortPlugins([{ name: 'a', after: ['b'] }, { name: 'b', after: ['a'] }]); } catch (e) { console.log(e.message); }",
      out: "log -> auth -> retry\nCircle: a -> b -> a",
      see: "The order no longer depends on who was imported first, and mistakes give a clear message."
    }
  },
  staff: [
    "Once you're comfortable with the mechanics, treat the plugin API as a public contract: version it, publish a change log, and keep it much smaller than what the core can do.",
    "Measure plugins by name: time, errors and size. Without this, the core's team receives every complaint.",
    "Separate trust levels. Reviewed plugins can run in the page. Untrusted ones need an iframe or a worker and messages with a checked format.",
    "Offer a test kit: a fake core that plugin authors can use, so they find problems before you do."
  ],
  deeper: {
    titles: ["The API as a contract", "Measuring each plugin", "Trust and isolation", "A test kit for authors"],
    next: ["redux-middleware", "event-emitter", "solid-patterns"]
  },
  practice: {
    title: "Write compose from memory",
    after: 3,
    points: [
      ["Signature", "`compose(list)` returns `(ctx, final) => Promise`."],
      ["Inside", "`dispatch(i)` calls number i with `() => dispatch(i + 1)`."],
      ["Guard", "Reject if `next()` is called twice."]
    ]
  },
  senior: {
    layers: {
      title: "What goes wrong in plugin systems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["The app breaks when one plugin fails", "Its error is not isolated", "try/catch for each plugin, with its name"],
        ["It works on one machine only", "Order depends on imports", "Declared dependencies"],
        ["The steps after `next()` run too early", "`next()` was not awaited", "`await next()`, and lint for it"],
        ["Memory grows when plugins are reloaded", "No teardown", "`setup` returns a clean-up function"],
        ["An update of the core breaks plugins", "They used internal details", "Give them a small `api` object only"]
      ],
      note: "Most of these can be prevented by a good interface, not by documentation."
    },
    groups: [["Order for a typical request pipeline", [
      ["Outside", "Logging and error handling, so they see everything."],
      ["Middle", "Authentication and caching."],
      ["Inside", "Retry, close to the real request, so that only the request is repeated."]
    ]]],
    measure: ["Time for each middleware.", "Errors for each plugin.", "Time added to app start."],
    code: {
      lang: "js",
      src: "const tap = { taps: [], call(v) { return this.taps.reduce((acc, fn) => fn(acc), v); } };\ntap.taps.push((title) => title.trim(), (title) => title + ' | Shop');\nconsole.log(tap.call('  Laptops '));",
      see: "`Laptops | Shop`. A waterfall hook is a `reduce` over plugins."
    },
    add: "A strong answer asks who writes plugins, picks middleware or hooks for a reason, writes `compose` with a double-call guard, sorts by dependencies, isolates failures, limits time, supports teardown, and is honest about security."
  },
  sources: [
    ["Koa: Cascading middleware", "https://koajs.com/"],
    ["Vite: Plugin API", "https://vite.dev/guide/api-plugin"],
    ["webpack: Plugins", "https://webpack.js.org/concepts/plugins/"]
  ],
  code: `// 1. compose: a list of middleware becomes one function
export function compose(middleware) {
  return function run(ctx, final = async () => {}) {
    let last = -1;
    const dispatch = async (i) => {
      if (i <= last) throw new Error('next() was called twice');
      last = i;
      const fn = middleware[i];
      return fn ? fn(ctx, () => dispatch(i + 1)) : final(ctx);
    };
    return dispatch(0);
  };
}

// 2. Middleware for a request pipeline, from outside to inside
const timing = async (ctx, next) => {
  const start = performance.now();
  try { await next(); }
  finally { ctx.log(ctx.url, Math.round(performance.now() - start) + ' ms'); }
};
const cache = (store = new Map()) => async (ctx, next) => {
  if (ctx.method !== 'GET') return next();
  if (store.has(ctx.url)) { ctx.data = store.get(ctx.url); return; }   // short-circuit
  await next();
  store.set(ctx.url, ctx.data);
};
const auth = (getToken) => async (ctx, next) => {
  ctx.headers.Authorization = 'Bearer ' + (await getToken());
  await next();
};
const send = async (ctx) => {
  const res = await fetch(ctx.url, { method: ctx.method, headers: ctx.headers });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  ctx.data = await res.json();
};

export function createClient(middleware) {
  const run = compose(middleware);
  return async (url, { method = 'GET' } = {}) => {
    const ctx = { url, method, headers: {}, data: undefined, log: console.log };
    await run(ctx, send);
    return ctx.data;
  };
}

// 3. Plugins: named, isolated, removable
export function createHost(api) {
  const active = new Map();
  return {
    use(plugin) {
      if (active.has(plugin.name)) throw new Error(plugin.name + ' is already installed');
      try {
        active.set(plugin.name, plugin.setup(api) ?? (() => {}));      // keep its teardown
      } catch (error) {
        console.error('Plugin "' + plugin.name + '" failed to start', error);
        if (plugin.required) throw error;
      }
    },
    remove(name) { active.get(name)?.(); active.delete(name); },
  };
}

// createClient([timing, cache(), auth(getToken)])
// host.use({ name: 'shortcuts', setup(api) { return api.onKey('k', openSearch); } });`,
  walk: [
    "`dispatch(i)` runs middleware i and gives it a `next` that runs i + 1. At the end it calls `final`, the real work.",
    "`last` remembers how far the chain has gone, so calling `next()` twice gives a clear error.",
    "`timing` wraps everything and uses `finally`, so it also measures failed requests.",
    "`cache` can answer without calling `next()`. It handles only GET requests. In a real app, keep one cache for each user.",
    "The plugin host isolates start errors, remembers each teardown function and can remove a plugin again."
  ],
  blocks: {
    main: ["js", "compose, a request pipeline and a small plugin host"],
    intro: "Follow the order in a synchronous version:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "In through the layers, and out again",
        src: "const compose = (list) => (ctx, final) => {\n  const go = (i) => (i === list.length ? final(ctx) : list[i](ctx, () => go(i + 1)));\n  return go(0);\n};\nconst log = [];\nconst outer = (c, next) => { log.push('log in'); next(); log.push('log out'); };\nconst cache = (c, next) => { if (c.cached) { log.push('from cache'); return; } next(); };\nconst auth = (c, next) => { log.push('add token'); next(); };\nconst run = compose([outer, cache, auth]);\nrun({ cached: false }, () => log.push('REQUEST'));\nconsole.log(log.splice(0).join(' > '));\nrun({ cached: true }, () => log.push('REQUEST'));\nconsole.log(log.join(' > '));",
        out: "log in > add token > REQUEST > log out\nlog in > from cache > log out",
        notes: ["With the cached request, the token and the network step were skipped, but the outer layer still saw the end."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "fails", label: "Does a plugin fail? (0 = no, 1 = yes)", min: 0, max: 1, value: 1 },
      { id: "isolated", label: "Errors isolated? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "required", label: "Is this plugin required? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (!v.fails) return "<b style='color:#4ade80'>Everything runs.</b> Try making a plugin fail.";
      if (!v.isolated) return "<b style='color:#f87171'>The whole app stops</b>, and nobody can see which plugin caused it.";
      return v.required ? "<b style='color:#facc15'>Start-up stops on purpose</b>, with the plugin's name in the message." : "<b style='color:#4ade80'>The app continues</b> without it. The error is reported with the plugin's name.";
    }
  },
  exercises: [
    ["Place the middleware", "You have retry, logging and authentication. Logging should show one line for each user request. What is the order from outside to inside?", "Who should see the repeats?", "Logging, authentication, retry. Retry is closest to the request, so logging sees the whole operation once."],
    ["Find the bug", "`async (ctx, next) => { next(); console.log(ctx.data); }` prints undefined. Why?", "What is missing?", "`next()` is not awaited, so the log runs before the data arrives. Use `await next()`."],
    ["Hook type", "Plugins may change the page title before it is shown. Which hook type do you need?", "Does each plugin need the previous result?", "A waterfall hook: each plugin receives the title and returns a new one."]
  ],
  myths: [
    ["Middleware and plugins are the same.", "Middleware wraps one flow. Plugins can add any behaviour through many hooks."],
    ["A try/catch makes plugins secure.", "It stops errors, not bad intentions. Untrusted code needs an iframe or a worker."],
    ["Plugins should receive the whole core.", "Give them a small API, or you can never change the core."],
    ["The order of registration is good enough.", "It breaks when imports move. Declare dependencies."],
    ["Every app benefits from a plugin system.", "Build one when others really need to extend it without you."]
  ],
  mistakes: [
    "Forgetting `await` before `next()`.",
    "Letting one plugin's error stop everything.",
    "No teardown.",
    "Giving plugins access to internal objects."
  ],
  say: "I'd first ask who writes the plugins, because that decides how much safety I need. If one thing passes through steps, such as a request, I use middleware. Each step gets a context and next. Code before await next runs on the way in, and code after it on the way out, so one function can measure time, catch errors or answer early from a cache. The core is compose: dispatch calls middleware i and gives it a next that runs i plus one, with a guard against calling next twice. If there are several separate moments, like before and after saving, I use named hooks, and decide for each whether it's a waterfall that can change a value or just a notification. A plugin has a name, its dependencies, and a setup function that returns a teardown. I sort by dependencies so the order is predictable, isolate failures and report them with the plugin's name, and limit time. Plugins get a small API, not the core itself. And try/catch isn't security. Untrusted plugins need an iframe or a worker.",
  follow: [
    "Draw the onion. It explains the order faster than words.",
    ["How do you stop a slow middleware?", "Use `Promise.race` with a timer, and pass an AbortSignal in the context so the work really stops."],
    ["How would you type the context?", "Generic types, so each middleware can declare the fields it adds."],
    ["How do you release a change to the plugin API?", "Version it, support the old version for a while, and warn in development."],
    ["How do you debug a long pipeline?", "Give each middleware a name, and record the time and result of each step."]
  ],
  check: [
    ["What does code after `await next()` see?", "The result of everything further inside the chain."],
    ["How does a middleware short-circuit?", "It returns without calling `next()`."]
  ],
  quiz: [
    ["What is a waterfall hook?", "Each plugin receives the previous plugin's result and can change it."],
    ["Why should setup return a function?", "It is the teardown, so the plugin can be removed cleanly."],
    ["Why should logging be the outermost middleware?", "It then sees everything, including errors from all inner steps."],
    ["How do you run untrusted plugins more safely?", "In an iframe or a worker, with checked messages."]
  ],
  keys: [
    "Small core, small public API.",
    "Middleware wraps one flow. Hooks mark moments.",
    "compose: dispatch(i) with next = dispatch(i + 1).",
    "Predictable order, isolated failures, teardown."
  ],
  moreKeys: ["Always `await next()`.", "try/catch is not security."],
  rule: "Keep the core small, make the order clear, and expect every plugin to fail one day.",
  portal: {
    good: [
      "Use middleware (`(ctx, next)`) for one flow through many steps, and hooks for separate moments. Waterfall hooks change a value.",
      "`compose`: `dispatch(i)` runs step i with `next = () => dispatch(i + 1)`, and rejects double calls.",
      "Plugins need a name, dependencies, a small API, isolated errors, a time limit and teardown. Untrusted code needs an iframe or worker."
    ],
    code: { lang: "js", tags: ["low-level design", "middleware"], src: "const compose = (list) => (ctx, final) => {\n  const go = async (i) => (i === list.length ? final(ctx) : list[i](ctx, () => go(i + 1)));\n  return go(0);\n};" }
  }
});
