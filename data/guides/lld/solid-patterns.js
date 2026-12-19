registerGuide("solid-patterns", {
  id: "solid-patterns",
  track: "lld",
  order: 3,
  level: "Medium",
  title: "SOLID and the factory, strategy and adapter patterns in frontend code",
  concepts: ["low-level design", "design patterns", "solid", "refactoring"],
  goal: "You will be able to explain the five SOLID ideas with frontend examples, and recognise three useful patterns: strategy (choose a behaviour), adapter (translate a shape) and factory (decide what to create).",
  expects: "The interviewer does not want textbook definitions. They want everyday examples from UI code, the problem that each idea solves, and the judgement to leave simple code alone.",
  ask: [
    "Explain SOLID with examples from frontend work.",
    "This function has a growing if/else for payment types. How would you improve it?",
    "When do you use an adapter?",
    "Can you overuse design patterns?"
  ],
  words: [
    ["SOLID", "Five design ideas that help code stay easy to change."],
    ["Single responsibility (S)", "One part should have one reason to change."],
    ["Open/closed (O)", "You can add new behaviour without editing code that already works."],
    ["Liskov substitution (L)", "A replacement must keep the promises of the thing it replaces."],
    ["Interface segregation (I)", "Do not make code depend on things it does not use."],
    ["Dependency inversion (D)", "Important code depends on a small agreed shape, not on a certain library."],
    ["Design pattern", "A known solution to a common problem, with a name people recognise."],
    ["Strategy", "Several interchangeable ways to do one job, chosen while the program runs."],
    ["Adapter", "A translator between the shape you receive and the shape you want."],
    ["Factory", "A function that decides which object to create and how."],
    ["Over-engineering", "Adding flexibility that nobody needs yet."],
    ["Rule of three", "Wait until you have seen the same need about three times before you create an abstraction."]
  ],
  like: [
    "Travelling with your electronics",
    "A travel plug lets your charger fit a foreign socket (adapter). You choose between train, bus or taxi depending on the day, and all of them get you there (strategy). The rental desk hands you a suitable car, and you do not build it yourself (factory).",
    [
      ["Travel plug", "Adapter: the shape is translated."],
      ["Train, bus or taxi", "Strategy: same goal, different way."],
      ["Rental desk", "Factory: it decides what you get."],
      ["Not packing ten plugs for one country", "Do not over-engineer."]
    ]
  ],
  flow: [
    "1. Notice the pain: one change touches many places",
    "2. Name the part that keeps changing",
    "3. Separate it from the part that stays the same",
    "4. Choose the smallest pattern that fits",
    "5. Stop when the next change becomes easy"
  ],
  who: ["what changes", "what stays", "separate them", "small pattern", "stop early"],
  read: "All of these ideas do the same thing: they put the part that changes often behind a small, stable shape, so a change stays in one place.",
  explain: [
    "SOLID came from object-oriented programming, but the ideas work well in frontend code. Single responsibility: a component that loads data, formats money and draws a chart has three reasons to change, so split it. Open/closed: adding a new notification type should mean adding an entry to a map, not editing a long switch. Liskov: if your `FancyInput` replaces `<input>`, it must still support `value`, `onChange`, `disabled` and focus. Interface segregation: an `Avatar` should receive `name` and `imageUrl`, not a whole `user` object. Dependency inversion: your checkout knows `pay(amount)`, not the name of a payment company.",
    "Three patterns cover most needs. Strategy replaces a growing `if/else`. Put each behaviour in an object under a name, and look it up. In JavaScript this is often simply a map of functions. Adapter protects you from shapes you do not control. When the API sends `first_name` and a date as text, translate it once, at the border, into the shape your app uses. If the API changes, you edit one file. Factory puts the decision 'which one, and how is it set up?' in one function, such as `createLogger('production')`.",
    "Judgement matters more than names. Each abstraction has a cost: one more step for the reader. If there are two payment types and no plan for a third, an `if` is fine. A good habit is the rule of three: wait until the need has appeared a few times, and then you will know what really varies. In an interview, saying 'I would not use a pattern here yet' is often the most senior answer."
  ],
  steps: [
    ["Start from a problem", "Find a change that touches many files or a condition that keeps growing.", "A pattern without a problem is decoration."],
    ["Split by reason to change", "Move data loading into a hook, formatting into a function, and keep the component for display.", "Each part can be tested and changed alone."],
    ["Replace long conditions with strategies", "`const strategies = { card, paypal }; strategies[type](order)`.", "Adding a type means adding one entry."],
    ["Translate at the border", "Write `toProduct(apiProduct)` and use it where the data arrives.", "The rest of the app never sees the API's shape."],
    ["Centralise creation", "Use a factory when setting something up needs decisions or several steps.", "Callers ask for what they want, not how to build it."],
    ["Check if it helped", "Make the next real change and count the files you touched.", "If the number did not fall, undo the abstraction."]
  ],
  detail: {
    gives: "Changes that stay small, and names that help a team discuss design quickly.",
    not: "SOLID is not a law, and more patterns do not mean better code. They are tools for code that really changes."
  },
  tables: [
    {
      at: 2,
      title: "SOLID in everyday UI code",
      head: ["Idea", "Warning sign", "Better"],
      rows: [
        ["S", "A 600-line component that loads, formats and draws", "A hook, a formatter and a small view"],
        ["O", "Each new type edits the same switch", "A map from type to component"],
        ["L", "A custom button that ignores `disabled`", "Pass on all native button props"],
        ["I", "`<Avatar user={user} />` needs the whole user", "`<Avatar name imageUrl />`"],
        ["D", "Components import a payment library directly", "They use your own `pay()` function"]
      ],
      note: "You will use S and I almost daily, and the others less often."
    }
  ],
  more: {
    3: {
      how: "From a growing condition to a map of strategies:",
      lang: "js",
      code: "const shipping = {\n  standard: (kg) => 4 + kg * 1,\n  express: (kg) => 9 + kg * 2,\n  pickup: () => 0,\n};\nfunction price(method, kg) {\n  if (!Object.hasOwn(shipping, method)) throw new Error('Unknown method: ' + method);\n  return shipping[method](kg);\n}\nfor (const m of Object.keys(shipping)) console.log(m, price(m, 3));",
      out: "standard 7\nexpress 15\npickup 0",
      see: "A new method is one new line. `price` never changes."
    }
  },
  staff: [
    "Once you're comfortable with the patterns, use them to draw borders between teams. An adapter at the edge lets two teams change at different speeds.",
    "Prefer duplication to the wrong abstraction. Two similar components are cheaper than one with fifteen options.",
    "Remove abstractions that no longer help. A strategy map with one entry is just a detour.",
    "In code reviews, talk about the change that hurts ('this would touch five files'), not about the principle's name."
  ],
  deeper: {
    titles: ["Patterns as team borders", "Duplication before the wrong abstraction", "Removing abstractions", "Talking about design in reviews"],
    next: ["dependency-injection", "component-api-design", "plugin-pipeline"]
  },
  practice: {
    title: "Match the problem to the pattern",
    after: 5,
    points: [
      ["'The API sends snake_case names'", "Adapter."],
      ["'Sort by price, rating or date'", "Strategy."],
      ["'Different logger in development and production'", "Factory."]
    ]
  },
  senior: {
    layers: {
      title: "Too little, right, or too much",
      head: ["Situation", "Too little", "Too much"],
      rows: [
        ["Two payment types", "Copying the whole checkout page", "An abstract class with six layers"],
        ["API data", "`user.first_name` in forty components", "Three translation layers for one field"],
        ["A shared button", "Seven slightly different buttons", "One button with twenty options"]
      ],
      note: "The right answer is usually a small function or a plain object."
    },
    groups: [["Patterns you already use", [
      ["Observer", "`addEventListener` and store subscriptions."],
      ["Decorator", "A function that wraps another, such as `memo(Component)`."],
      ["Facade", "A custom hook that hides several steps behind one call."]
    ]]],
    measure: ["Files touched for a typical change.", "How long a new teammate needs to find where something happens."],
    code: {
      lang: "js",
      src: "const toUser = (api) => ({ id: String(api.user_id), name: (api.first_name + ' ' + (api.last_name ?? '')).trim() });\nconsole.log(toUser({ user_id: 7, first_name: 'Ana', last_name: null }));",
      see: "`{ id: '7', name: 'Ana' }`. The missing last name and the number id are handled once, at the border."
    },
    add: "A strong answer explains each idea through a UI problem, shows strategy as a map of functions, adapter at the API border and factory for setup, and says clearly when a plain `if` is better."
  },
  sources: [
    ["Refactoring Guru: Strategy pattern", "https://refactoring.guru/design-patterns/strategy"],
    ["Refactoring Guru: Design Patterns", "https://refactoring.guru/design-patterns"],
    ["Kent C. Dodds: AHA Programming (Avoid Hasty Abstractions)", "https://kentcdodds.com/blog/aha-programming"]
  ],
  code: `// ADAPTER: translate the API's shape once, where the data arrives
const toOrder = (api) => ({
  id: String(api.order_id),
  total: api.total_cents / 100,
  placedAt: new Date(api.created_at),
  payment: api.payment_type ?? 'card',
});

// STRATEGY: one job, several interchangeable ways
const paymentMethods = {
  card: { label: 'Card', fee: (total) => total * 0.02 },
  wallet: { label: 'Wallet', fee: () => 0 },
  invoice: { label: 'Invoice', fee: () => 1.5 },
};

function paymentFee(order) {
  const method = paymentMethods[order.payment];
  if (!method) throw new Error('Unsupported payment: ' + order.payment);
  return method.fee(order.total);
}

// FACTORY: decide what to create, in one place
function createLogger(env) {
  if (env === 'test') return { error() {} };                 // silent
  if (env === 'production') return { error: (m) => sendToMonitoring(m) };
  return { error: (m) => console.error(m) };                 // development
}

// SINGLE RESPONSIBILITY: loading, logic and display are separate
function useOrder(id) {
  return useQuery({ queryKey: ['order', id], queryFn: () => getJson('/orders/' + id).then(toOrder) });
}
function OrderSummary({ total, fee }) {                      // only what it needs
  return <p>Total {total.toFixed(2)} (fee {fee.toFixed(2)})</p>;
}
function OrderPage({ id }) {
  const { data: order } = useOrder(id);
  if (!order) return <p>Loading…</p>;
  return <OrderSummary total={order.total} fee={paymentFee(order)} />;
}`,
  walk: [
    "`toOrder` is the only code that knows about cents, text dates and snake_case names.",
    "`paymentMethods` is a map of strategies. A new method is one new entry, with its label and fee together.",
    "An unknown type gives a clear error instead of a silent wrong price.",
    "`createLogger` hides the decision about which logger to use.",
    "The hook loads, the function calculates and the component displays. `OrderSummary` receives two numbers, not the whole order."
  ],
  blocks: {
    main: ["jsx", "Adapter, strategy, factory and single responsibility in one feature"],
    intro: "See the adapter and the strategy work together:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Messy API data in, clean result out",
        src: "const toOrder = (api) => ({ id: String(api.order_id), total: api.total_cents / 100, payment: api.payment_type ?? 'card' });\nconst fees = { card: (t) => t * 0.02, wallet: () => 0, invoice: () => 1.5 };\nconst fromApi = [\n  { order_id: 1, total_cents: 5000 },\n  { order_id: 2, total_cents: 8000, payment_type: 'invoice' },\n];\nfor (const o of fromApi.map(toOrder)) console.log(o.id, o.payment, o.total, 'fee', fees[o.payment](o.total));",
        out: "1 card 50 fee 1\n2 invoice 80 fee 1.5",
        notes: ["The fee code never sees cents or a missing payment type."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "kinds", label: "Number of variants today", min: 1, max: 10, value: 2 },
      { id: "growth", label: "New variants expected this year", min: 0, max: 8, value: 0 }
    ],
    run: v => {
      if (v.kinds <= 2 && v.growth === 0) return "<b style='color:#4ade80'>Keep the if.</b> A pattern would only add reading.";
      if (v.kinds <= 3 && v.growth <= 1) return "<b style='color:#facc15'>Borderline.</b> A small map of functions is fine. Avoid anything bigger.";
      return `<b style='color:#4ade80'>Use a strategy map.</b> ${v.growth} new variants mean ${v.growth} new entries and no edits to existing logic.`;
    }
  },
  exercises: [
    ["Name the problem", "`<Invoice user={user} />` uses only `user.email`. Which idea helps, and why?", "What does it depend on?", "Interface segregation. Pass `email`, so the component can be used and tested without a whole user."],
    ["Refactor it", "A `formatMessage` function has a switch with eight notification types, and more are coming. What do you do?", "What keeps changing?", "Use a map from type to format function, with a clear fallback for unknown types."],
    ["Spot the broken promise", "`IconButton` replaces `<button>` but ignores `type` and `disabled`. Which principle is broken?", "Can it stand in for a button?", "Liskov substitution. Pass the native props through, so it behaves like a button."]
  ],
  myths: [
    ["SOLID is only for classes.", "The ideas work for functions, hooks and components."],
    ["Single responsibility means one function per file.", "It means one reason to change. Closely related code can stay together."],
    ["More patterns make code more professional.", "Simple code with a clear purpose is better."],
    ["You should remove every `if`.", "A small, stable condition is easier to read than a pattern."],
    ["Strategy needs an interface and several classes.", "In JavaScript a plain object of functions is enough."]
  ],
  mistakes: [
    "Creating an abstraction after seeing the need once.",
    "Letting the API's field names spread through the app.",
    "A shared component with a new option for each team.",
    "Explaining principles without an example."
  ],
  say: "I think of SOLID as ways to keep a change in one place. Single responsibility: I separate loading, calculating and displaying, because they change for different reasons. Open/closed: if new notification types keep arriving, I use a map from type to component, so adding one doesn't edit working code. Liskov: a custom button must still behave like a button, including disabled and type. Interface segregation: an avatar gets a name and an image, not the whole user. Dependency inversion: checkout calls my own pay function, not a payment company's library. Three patterns cover most cases. Strategy is a map of functions instead of a growing if. Adapter translates API data once, at the border, so field names don't spread. Factory decides which version to create, such as a silent logger in tests. I also try not to overdo it. With two stable cases, a simple if is easier to read, and I prefer a little duplication to the wrong abstraction.",
  follow: [
    "Use one example from your own project. It is stronger than five definitions.",
    ["Which principle do you use most?", "Single responsibility and small interfaces, because they help in almost every component."],
    ["What is the difference between adapter and facade?", "An adapter changes a shape to one you expect. A facade hides several steps behind a simpler call."],
    ["Where does the adapter go?", "Where data enters: the API client or the query function."],
    ["Tell me about an abstraction you regret.", "Prepare one, such as a shared component with too many options, and how you split it."]
  ],
  check: [
    ["What does single responsibility mean?", "A part should have one reason to change."],
    ["Which pattern replaces a growing if/else of behaviours?", "Strategy: a map from name to function."]
  ],
  quiz: [
    ["Which pattern translates API field names?", "Adapter."],
    ["Which pattern decides what to create?", "Factory."],
    ["Why pass `name` instead of `user` to a small component?", "It then depends only on what it uses (interface segregation)."],
    ["What is the rule of three?", "Wait until the same need has appeared about three times before you abstract it."]
  ],
  keys: [
    "Separate what changes from what stays the same.",
    "Strategy: a map of functions. Adapter: translate at the border. Factory: one place to create.",
    "Pass components only what they use.",
    "A plain `if` is often the right design."
  ],
  moreKeys: ["Prefer duplication to the wrong abstraction.", "Judge by how many files a change touches."],
  rule: "Give the part that changes its own small place, and leave the rest alone.",
  portal: {
    good: [
      "S: one reason to change. O: add entries, not edits. L: keep the promises of what you replace. I: pass only what is used. D: depend on your own small interface.",
      "Strategy is a map of functions, adapter translates API data at the border, and factory centralises creation.",
      "Do not abstract too early. With two stable cases, use a simple `if`."
    ],
    code: { lang: "js", tags: ["design patterns", "solid"], src: "const strategies = { card: payByCard, wallet: payByWallet };\nstrategies[type](order);\n\nconst toUser = (api) => ({ id: api.user_id, name: api.first_name });" }
  }
});
