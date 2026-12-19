registerGuide("dependency-injection", {
  id: "dependency-injection",
  track: "lld",
  order: 2,
  level: "Medium",
  title: "What is dependency injection?",
  concepts: ["low-level design", "testing", "coupling", "architecture"],
  goal: "You will be able to explain dependency injection in one simple sentence, use it in plain functions, classes and React, show how it makes testing easy, and say when it is more than you need.",
  expects: "The interviewer wants a clear definition without a framework. They want to see a 'before and after', a test that becomes easy, and honesty: passing a parameter is already dependency injection, and a large container is often unnecessary in frontend code.",
  ask: [
    "What is dependency injection?",
    "How does it make code easier to test?",
    "How would you do it in React?",
    "When is it too much?"
  ],
  words: [
    ["Dependency", "Anything your code needs to do its work, such as an API client, a clock or a logger."],
    ["Injection", "Giving the dependency from outside, instead of letting the code create it or import it."],
    ["Hard-coded dependency", "One that is created or imported inside, so it cannot be replaced easily."],
    ["Coupling", "How strongly one part depends on the details of another."],
    ["Interface", "The agreed shape: which functions exist and what they accept. The caller depends on this, not on the details."],
    ["Constructor injection", "Passing dependencies when an object is created."],
    ["Parameter injection", "Passing a dependency as a function argument."],
    ["Composition root", "The one place, usually at the start of the app, where real dependencies are created and connected."],
    ["Fake", "A simple replacement used in tests, such as an API client that returns fixed data."],
    ["Mocking", "Replacing something during a test, sometimes by changing how modules are loaded."],
    ["DI container", "A tool that creates objects and their dependencies automatically, as in Angular."],
    ["Dependency inversion", "The principle that important code should depend on an interface, not on low-level details."]
  ],
  like: [
    "A lamp and a wall socket",
    "A lamp with a plug works in any room with a socket, and you can test it in the shop. A lamp whose wires are built into one wall works only there. If you want to move it or test it, you have to break the wall.",
    [
      ["The plug shape", "The interface."],
      ["The electricity", "The dependency."],
      ["Plugging it in", "Injection."],
      ["Wires built into the wall", "A hard-coded import."],
      ["The shop's test socket", "A fake in a test."]
    ]
  ],
  flow: [
    "1. Find what your code creates or imports for itself",
    "2. Describe the small shape it really needs",
    "3. Accept it as a parameter",
    "4. Create the real one in one place, at the start of the app",
    "5. Pass a simple fake in tests"
  ],
  who: ["what do I need", "small shape", "passed in", "connected once", "fake in tests"],
  read: "The code says 'I need something that can do this'. Someone outside decides which one it gets: the real one in the app, a fake one in a test.",
  explain: [
    "Dependency injection sounds complicated, but the idea is small: instead of creating the things it needs, a piece of code receives them. `function getUser(id) { return fetch(...) }` decides for itself how to reach the network. `function getUser(http, id) { return http.get(...) }` accepts anything that has a `get` function. That is dependency injection.",
    "Testing shows the benefit. Suppose a function says 'Good morning' before noon. If it reads the clock itself, your test passes only in the morning. If the current time is passed in, you can test 9 o'clock and 6 o'clock in the same second. The same is true for networks, random numbers and storage. You replace the slow or unpredictable part with a simple fake, and you do not need tricks that change how modules load.",
    "It also gives you freedom to change. If twenty files import an analytics library directly, replacing it means editing twenty files. If they receive a small `track(event)` function, you change one line where the app starts. In React, props are already dependency injection, and Context does it for deep trees. Large containers, as in Angular, help when there are many services with their own dependencies. In a small React app, they usually add more to learn than they give back."
  ],
  steps: [
    ["Spot the hidden dependency", "Look for `new`, `fetch`, `Date.now()`, `Math.random()`, `localStorage` or a library import in the middle of business logic.", "These are the parts that make a test slow or unpredictable."],
    ["Name the shape you need", "Write the smallest interface, such as `{ get(path) }`, not the whole library.", "A small shape is easy to fake and easy to replace."],
    ["Accept it from outside", "Use a parameter, a constructor argument or a factory function.", "The code no longer knows which version it uses."],
    ["Give a sensible default", "`function greeting(now = new Date())` is often enough.", "Callers stay simple, and tests can still replace it."],
    ["Connect everything in one place", "Create the real client, logger and storage in `main`, and pass them on.", "There is one file to look at when you want to know what is used."],
    ["Test with fakes", "Pass a plain object that returns fixed data.", "Tests are fast and read like a description."]
  ],
  detail: {
    gives: "Code that can be tested without a network and changed without touching every file.",
    not: "It does not remove dependencies. The code still needs them, but it does not choose them. If you inject everything, simple code becomes hard to follow."
  },
  tables: [
    {
      at: 3,
      title: "Ways to inject in frontend code",
      head: ["Way", "Looks like", "Good for"],
      rows: [
        ["Parameter", "`greeting(now)`", "A single function"],
        ["Factory", "`createUserApi({ http })`", "A group of functions sharing a dependency"],
        ["Props", "`<List renderRow={...} />`", "One component"],
        ["Context", "`const api = useApi()`", "Many components, deep in the tree"],
        ["Container", "`inject(UserService)` in Angular", "Many services that depend on each other"]
      ],
      note: "Start at the top and move down only when you need to."
    }
  ],
  more: {
    1: {
      how: "The hidden clock makes this impossible to test properly. Passing it in fixes that:",
      lang: "js",
      code: "const greeting = (now = new Date()) => (now.getHours() < 12 ? 'Good morning' : 'Good afternoon');\nconsole.log(greeting(new Date(2026, 0, 1, 9)));\nconsole.log(greeting(new Date(2026, 0, 1, 18)));",
      out: "Good morning\nGood afternoon",
      see: "Both cases are tested at any time of day, and normal callers can still write `greeting()`."
    }
  },
  staff: [
    "Once you're comfortable with the idea, put interfaces around things you may replace or cannot control, such as payments, analytics and feature flags. Do not wrap every small helper.",
    "Keep interfaces in your own words: `charge(amount)`, not `stripeCreatePaymentIntent(...)`. Otherwise the library's details still leak in.",
    "With server rendering, create dependencies for each request. A shared client that holds a user's token can mix up users.",
    "In React, keep the Context value stable (create it once), or every consumer will render again."
  ],
  deeper: {
    titles: ["Where an interface is worth it", "Interfaces in your own words", "Dependencies per request", "A stable value in Context"],
    next: ["solid-patterns", "state-store-design", "component-api-design"]
  },
  practice: {
    title: "Find three hidden dependencies",
    after: 1,
    points: [
      ["Time", "`Date.now()` in the middle of logic."],
      ["Network", "`fetch` inside a calculation."],
      ["Storage", "`localStorage` inside a helper."]
    ]
  },
  senior: {
    layers: {
      title: "Problems with and without injection",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Tests need a real server", "`fetch` is hard-coded", "Pass in an API client"],
        ["A test passes only before noon", "Hidden clock", "Pass in the time"],
        ["Replacing a library touches 20 files", "Imported directly everywhere", "One small interface, connected once"],
        ["Nobody can find which class is used", "Too much injection or a complex container", "Simplify: pass values directly"]
      ],
      note: "The last row matters as much as the first three."
    },
    groups: [["Compared with mocking modules", [
      ["Injection", "The test passes a different argument. It is visible and simple."],
      ["Module mocking", "The test tool replaces an import. It is useful for old code, but tied to file paths."]
    ]]],
    measure: ["How many tests need a network or special setup?", "How many files change when you replace a library?"],
    code: {
      lang: "js",
      src: "const createLogger = (send) => ({ error: (msg) => send({ level: 'error', msg }) });\nconst sent = [];\ncreateLogger((entry) => sent.push(entry)).error('Payment failed');\nconsole.log(sent);",
      see: "`[ { level: 'error', msg: 'Payment failed' } ]`. The fake `send` is one short function, and nothing left the computer."
    },
    add: "A strong answer defines it as 'receive instead of create', shows a small before and after with a test, connects it to props and Context, names one place where everything is connected, and says when not to do it."
  },
  sources: [
    ["Martin Fowler: Inversion of Control Containers and the Dependency Injection pattern", "https://martinfowler.com/articles/injection.html"],
    ["Angular: Dependency injection", "https://angular.dev/guide/di"],
    ["React: Passing Data Deeply with Context", "https://react.dev/learn/passing-data-deeply-with-context"]
  ],
  code: `// BEFORE: creates everything itself, so it is hard to test
async function placeOrderBefore(cart) {
  const res = await fetch('/api/orders', { method: 'POST', body: JSON.stringify(cart) });
  window.analytics.track('order', { at: Date.now() });
  return res.json();
}

// AFTER: receives what it needs
function createCheckout({ http, track, now = Date.now }) {
  return {
    async placeOrder(cart) {
      const order = await http.post('/orders', cart);
      track('order', { id: order.id, at: now() });
      return order;
    },
  };
}

// Composition root: the only place that knows the real versions
const http = {
  post: (path, body) =>
    fetch('/api' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).then((r) => r.json()),
};
const checkout = createCheckout({ http, track: (n, d) => window.analytics.track(n, d) });

// Test: no network, no analytics, no real clock
async function testPlaceOrder() {
  const events = [];
  const subject = createCheckout({
    http: { post: async () => ({ id: 'A1' }) },
    track: (name, data) => events.push([name, data]),
    now: () => 1000,
  });
  const order = await subject.placeOrder({ items: ['laptop'] });
  console.assert(order.id === 'A1');
  console.assert(events[0][1].at === 1000);
}`,
  walk: [
    "The first version reaches for `fetch`, a global analytics object and the clock. A test would need all three.",
    "`createCheckout` lists its needs in one line. Reading the signature tells you everything it depends on.",
    "`now` has a default, so normal code does not need to pass it.",
    "The composition root is the only place that mentions real tools.",
    "The test passes three tiny fakes and checks an exact time."
  ],
  blocks: {
    main: ["js", "A checkout before and after injection, with a test"],
    intro: "The same idea in React, using Context:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Inject an API client into components",
        src: "const ApiContext = createContext(null);\n\nexport function useApi() {\n  const api = useContext(ApiContext);\n  if (!api) throw new Error('Wrap the app in ApiContext.Provider');\n  return api;\n}\n\n// The real app\n<ApiContext.Provider value={realApi}><App /></ApiContext.Provider>\n\n// A test\nrender(\n  <ApiContext.Provider value={{ getUser: async () => ({ name: 'Ana' }) }}>\n    <Profile id=\"1\" />\n  </ApiContext.Provider>\n);",
        notes: ["Create `realApi` outside the component, so the value stays the same between renders."]
      },
      {
        lang: "js",
        title: "Swap the storage without changing the logic",
        src: "const createVisits = (storage) => () => {\n  const n = Number(storage.get('visits') ?? 0) + 1;\n  storage.set('visits', n);\n  return n;\n};\nconst visit = createVisits(new Map());   // a Map is a perfectly good fake\nvisit(); visit();\nconsole.log('visits:', visit());",
        out: "visits: 3",
        notes: ["In the app, pass a small wrapper around `localStorage` with the same `get` and `set`."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "files", label: "Files that use the analytics library", min: 1, max: 60, value: 25 },
      { id: "inject", label: "Is it injected? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => v.inject
      ? `To replace it you change <b style='color:#4ade80'>1 place</b>. The other ${v.files} files only know <code>track(event)</code>.`
      : `To replace it you change <b style='color:#f87171'>${v.files} file${v.files > 1 ? "s" : ""}</b>.`
  },
  exercises: [
    ["Make it testable", "`const isExpired = (token) => token.exp < Date.now();` How would you change it?", "What is hidden inside?", "`const isExpired = (token, now = Date.now()) => token.exp < now;`. Tests pass a fixed number."],
    ["Is this injection?", "A `<Button onClick={save}>` receives its click handler as a prop. Is that dependency injection?", "Who decides what happens?", "Yes. The button receives its behaviour from outside and does not know what `save` does."],
    ["Too much?", "A teammate wants to inject the function that adds two numbers. Agree?", "Would you ever replace it?", "No. It is pure, fast and predictable, so just import it. Inject what is slow, unpredictable or likely to be replaced."]
  ],
  myths: [
    ["You need a framework for dependency injection.", "Passing an argument is enough."],
    ["It is only useful for tests.", "It also makes it easier to replace a library or run in another environment."],
    ["It is the same as dependency inversion.", "Inversion is the principle of depending on an interface. Injection is one way to do it."],
    ["Everything should be injected.", "Pure helpers and stable code can be imported directly."],
    ["React has no dependency injection.", "Props and Context are both forms of it."]
  ],
  mistakes: [
    "Passing a huge object when the code needs one function.",
    "Interfaces that copy one library's names and shapes.",
    "Creating the Context value again on every render.",
    "Adding a container to a small app."
  ],
  say: "Dependency injection means that code receives the things it needs instead of creating them. If a function calls fetch and reads the clock by itself, I can only test it with a network and at the right time of day. If I pass in an API client and the current time, the test passes two small fakes and is fast and reliable. It also helps with change: if twenty-five files receive a small track function, I can replace the analytics library in one place. I connect the real versions in one spot where the app starts, often called the composition root. In React this is already familiar: props are injection, and Context does the same for deep trees. Angular has a container that does it automatically. I keep it simple, though. I inject things that are slow, unpredictable or likely to be replaced, such as the network, time, storage and third-party services, and I import pure helpers directly.",
  follow: [
    "A good one-line definition: 'don't create what you need, receive it'.",
    ["How is it different from a global singleton?", "A global is reachable from everywhere and hidden. An injected dependency is visible in the signature and can be replaced."],
    ["What are the downsides?", "More parameters, and one more step to find which version is used."],
    ["How do you avoid passing it through ten layers?", "Use a factory that keeps it in a closure, or Context in React."],
    ["How does it relate to SOLID?", "It supports the D: high-level code depends on a small interface, not on details."]
  ],
  check: [
    ["What is dependency injection in one sentence?", "Code receives what it needs from outside instead of creating it."],
    ["What is a composition root?", "The one place where the real dependencies are created and connected."]
  ],
  quiz: [
    ["Name three dependencies worth injecting.", "For example the network, the clock and storage. Random numbers also count."],
    ["Which two React features are forms of injection?", "Props and Context."],
    ["What is a fake?", "A simple replacement used in a test."],
    ["When should you not inject something?", "When it is pure, fast, predictable and unlikely to be replaced."]
  ],
  keys: [
    "Receive what you need. Do not create it.",
    "Depend on a small shape, in your own words.",
    "Connect the real versions in one place.",
    "Inject slow, unpredictable or replaceable things only."
  ],
  moreKeys: ["Defaults keep callers simple.", "Props and Context are injection."],
  rule: "Ask for a socket, do not build the power station.",
  portal: {
    good: [
      "Code receives its dependencies (API client, clock, storage) instead of creating them, so tests can pass simple fakes.",
      "Depend on a small interface, and connect the real versions in one composition root.",
      "In React, props and Context are dependency injection. Do not inject pure helpers."
    ],
    code: { lang: "js", tags: ["low-level design", "testing"], src: "const createUserApi = ({ http }) => ({ getUser: (id) => http.get('/users/' + id) });\n// app:  createUserApi({ http: realHttp })\n// test: createUserApi({ http: { get: async () => ({ name: 'Ana' }) } })" }
  }
});
