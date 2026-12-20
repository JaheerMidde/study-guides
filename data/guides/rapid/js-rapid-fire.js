registerGuide("js-rapid-fire", {
  id: "js-rapid-fire",
  track: "rapid",
  order: 4,
  level: "Medium",
  title: "JS rapid-fire: 15 quick questions (WeakMap, generators, Proxy, Symbol, bind and more)",
  concepts: ["javascript", "language", "revision"],
  goal: "You will be able to explain fifteen less common JavaScript features in a few sentences each, with one honest use for every one, so that a surprise question does not throw you.",
  expects: "Interviewers want to see if you know the language beyond daily use. A short definition and one realistic use is enough. It is fine to say 'I've rarely needed it, but a library I use does'.",
  ask: [
    "What is a WeakMap, and when would you use it?",
    "What does a generator do?",
    "What is the difference between `call`, `apply` and `bind`?",
    "What is a Proxy?"
  ],
  words: [
    ["Map", "Key and value pairs where a key can be anything, even an object."],
    ["WeakMap", "A Map with object keys that does not keep those objects alive."],
    ["Garbage collection", "The engine freeing memory that nobody can reach any more."],
    ["Symbol", "A unique value that can be used as a property key and never clashes."],
    ["Iterable", "Something you can use in `for...of`, such as an array, string or Map."],
    ["Generator", "A function that can pause with `yield` and continue later."],
    ["Proxy", "A wrapper that can react when someone reads or changes an object."],
    ["bind", "Creates a new function with a fixed `this`."],
    ["Prototype", "The object where JavaScript looks for a property if the object itself does not have it."],
    ["Currying", "Turning a function of several arguments into a chain of functions with one argument each."],
    ["Nullish", "`null` or `undefined`, and nothing else."],
    ["Shallow", "Only the first level. Deeper objects are not included."]
  ],
  like: [
    "A toolbox with special tools",
    "You use the hammer and the screwdriver every day. At the bottom are tools you need once a year. You don't have to be an expert with them, but you should know what each one is for, so that you recognise the job when it comes.",
    [
      ["Hammer and screwdriver", "Arrays, objects, functions and promises."],
      ["Special tools", "WeakMap, Proxy, Symbol, generators."],
      ["Knowing what it is for", "One sentence and one real use."],
      ["Using a special tool for everything", "Showing off, which makes code harder to read."]
    ]
  ],
  flow: [
    "Say what it is in one sentence",
    "Say which problem it solves",
    "Give one real use, or a library that uses it",
    "Mention one limit"
  ],
  who: ["what", "why", "where", "limit"],
  read: "For rare features, 'where is it used?' is the most convincing part. Anyone can learn a definition.",
  explain: [
    "These questions are about the less common parts of JavaScript. You may not use them every week, but your tools do. Vue uses Proxy to notice changes, `for...of` works because of a Symbol, and caches use WeakMap.",
    "They form four groups. Collections (Map, Set, WeakMap) are about where you keep data and how long it lives. Functions (`bind`, currying, generators) are about controlling how and when code runs. Objects (prototype, Proxy, Symbol, getters) are about what happens when someone reads a property. Small operators (`??`, `?.`, `===`) are about avoiding surprises with empty values.",
    "Prepare one sentence and one use for each. If you have never used a feature, say that openly and describe what it would be good for. That is honest, and it still answers the question."
  ],
  steps: [
    ["Collections (questions 1–3)", "Map or object, Set, and WeakMap.", "The main question is always: what can be a key, and who keeps it alive?"],
    ["Functions (questions 4–7)", "`call`, `apply`, `bind`, currying, generators and iterables.", "They control `this`, arguments and timing."],
    ["Objects (questions 8–11)", "Prototypes, Symbol, Proxy, and copying or freezing.", "They explain how libraries seem to do magic."],
    ["Values and operators (questions 12–14)", "`==` and `===`, `??` and `||`, and `null` and `undefined`.", "They are small, and they cause real bugs."],
    ["Async (question 15)", "The four ways to combine promises.", "You will use this one often."],
    ["Add a use for each", "Write one real use next to each feature.", "That turns a definition into an answer."]
  ],
  detail: {
    gives: "Calm, short answers about features you rarely touch.",
    not: "You don't need to use these features to look experienced. Simple code is still the goal."
  },
  tables: [
    {
      at: 1,
      title: "Object, Map or WeakMap?",
      head: ["", "Object", "Map", "WeakMap"],
      rows: [
        ["Keys", "Strings and symbols", "Anything", "Objects (and unregistered symbols)"],
        ["Can be listed?", "Yes", "Yes, in insertion order", "No"],
        ["Has a size?", "No, you count the keys", "`map.size`", "No"],
        ["Keeps keys alive?", "Does not apply", "Yes", "No"],
        ["Good for", "Records with known fields", "Lookups that change often", "Extra data about objects you do not own"]
      ],
      note: "You cannot list a WeakMap, because its content can change whenever memory is cleaned."
    },
    {
      at: 5,
      title: "Combining promises",
      head: ["", "Finishes when", "If one fails"],
      rows: [
        ["`Promise.all`", "All succeed", "Fails at once"],
        ["`Promise.allSettled`", "All are finished", "Never fails, you get a status for each"],
        ["`Promise.race`", "The first one finishes", "Fails if the first one failed"],
        ["`Promise.any`", "The first one succeeds", "Fails only if all fail"]
      ],
      note: "None of them cancels the others. Use an AbortController for that."
    }
  ],
  more: {
    3: {
      how: "A Proxy that gives a clear error for misspelled settings:",
      lang: "js",
      code: "const strict = (obj) => new Proxy(obj, {\n  get(target, key) {\n    if (!(key in target)) throw new Error('Unknown setting: ' + String(key));\n    return target[key];\n  },\n});\nconst settings = strict({ theme: 'dark' });\nconsole.log(settings.theme);\ntry { settings.them; } catch (e) { console.log(e.message); }",
      out: "dark\nUnknown setting: them",
      see: "The Proxy steps in on every read. Vue uses the same idea to learn which data a template needs."
    }
  },
  staff: [
    "Once you're comfortable with the definitions, be ready for the trade-off. A Proxy is clever but makes debugging harder, so a plain function is often better.",
    "Explain where a feature appears in your stack: generators in Redux-Saga, Symbols in iterables, WeakMap in caches for DOM elements.",
    "When you review code, ask whether the rare feature is needed. The next reader pays for it."
  ],
  deeper: {
    titles: ["The cost of clever features", "Where your tools use them", "Reviewing rare features"],
    next: ["js-output-prediction", "let-var", "event-loop"]
  },
  practice: {
    title: "One sentence, one use",
    after: 2,
    points: [
      ["WeakMap", "'Data about an object that disappears with it', such as cached sizes of DOM elements."],
      ["Generator", "'A function that can pause', such as creating ids one by one."],
      ["Symbol", "'A key that never clashes', such as `Symbol.iterator`."]
    ]
  },
  senior: {
    layers: {
      title: "Feature, problem and limit",
      head: ["Feature", "Solves", "Limit"],
      rows: [
        ["WeakMap", "Memory leaks in caches for objects", "Cannot be listed or counted"],
        ["Proxy", "Reacting to reads and writes", "Slower and harder to debug"],
        ["Generator", "Values one at a time, even endless ones", "Unfamiliar to many readers"],
        ["Symbol", "Keys without name clashes", "Ignored by `JSON.stringify`"],
        ["`structuredClone`", "Deep copies, including dates and circles", "Fails on functions"]
      ],
      note: "Naming the limit is what makes the answer sound experienced."
    },
    groups: [["Quick comparisons", [
      ["`call` and `apply`", "Both run the function now. `apply` takes the arguments as an array."],
      ["`bind`", "Runs nothing. It returns a new function."],
      ["`Object.freeze` and `const`", "`freeze` protects the first level of the content. `const` protects only the name."]
    ]]],
    measure: ["How many features you can explain with a real use.", "Answers shorter than thirty seconds."],
    code: {
      lang: "js",
      src: "const count = 0;\nconsole.log('||:', count || 10, '| ??:', count ?? 10);",
      see: "`||: 10 | ??: 0`. `||` replaces every falsy value, and `??` only `null` and `undefined`."
    },
    add: "A strong candidate gives a definition, a real use and a limit, and admits openly what they have not used."
  },
  sources: [
    ["MDN: WeakMap", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap"],
    ["MDN: Iterators and generators", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Iterators_and_generators"],
    ["MDN: Proxy", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy"]
  ],
  code: `// WeakMap: remember something about an object without keeping it alive
const cache = new WeakMap();
function summary(order) {
  if (!cache.has(order)) cache.set(order, order.items.reduce((sum, i) => sum + i.price, 0));
  return cache.get(order);
}
console.log('total:', summary({ items: [{ price: 5 }, { price: 7 }] }));

// Generator: values one at a time, even from an endless list
function* ids(prefix) {
  let n = 1;
  while (true) yield prefix + n++;       // pauses here until the next call
}
const next = ids('row-');
console.log(next.next().value, next.next().value);

// Symbol.iterator: make your own object work with for...of and spread
const range = {
  from: 1, to: 4,
  *[Symbol.iterator]() { for (let i = this.from; i <= this.to; i++) yield i; },
};
console.log([...range].join(' '));

// call, apply, bind
function price(tax, discount) { return this.base * (1 + tax) - discount; }
const item = { base: 100 };
console.log(price.call(item, 0.5, 10), price.apply(item, [0.5, 10]), price.bind(item, 0.5)(10));`,
  walk: [
    "The WeakMap stores the total for each order object. When the order is no longer used anywhere, its entry can be cleaned up too.",
    "`while (true)` is safe here, because the generator stops at every `yield` until someone asks for the next value.",
    "`Symbol.iterator` is the agreed key that `for...of` and spread look for.",
    "`call` takes separate arguments and `apply` takes an array. `bind` returns a function, which is then called with the last argument."
  ],
  blocks: {
    main: ["js", "WeakMap, generators, iterables and bind in action"],
    intro: "The first block prints `total: 12`, `row-1 row-2`, `1 2 3 4` and `140 140 140`. Now some small comparisons:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Copying and freezing",
        src: "const original = { date: new Date(0), nested: { n: 1 } };\nconst shallow = { ...original };\nconst viaJson = JSON.parse(JSON.stringify(original));\nshallow.nested.n = 2;\nconsole.log('shared with the shallow copy:', original.nested.n);\nconsole.log('a date after JSON:', typeof viaJson.date);\n\nconst frozen = Object.freeze({ list: [1] });\nfrozen.list.push(2);\nconsole.log('freeze is shallow:', frozen.list.length);",
        out: "shared with the shallow copy: 2\na date after JSON: string\nfreeze is shallow: 2",
        notes: ["For a real deep copy use `structuredClone(original)`. It keeps dates, but it cannot copy functions."]
      },
      {
        lang: "js",
        title: "Set, currying and prototypes",
        src: "console.log([...new Set([3, 1, 3, 2, 1])].join(' '));\n\nconst multiply = (a) => (b) => a * b;\nconsole.log([1, 2, 3].map(multiply(10)).join(' '));\n\nconst animal = { eats: true };\nconst cat = Object.create(animal);\ncat.name = 'Mia';\nconsole.log(cat.eats, Object.hasOwn(cat, 'eats'));",
        out: "3 1 2\n10 20 30\ntrue false",
        notes: ["`cat` does not have `eats` itself. JavaScript finds it on the prototype."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "weak", label: "Cache type (0 = Map, 1 = WeakMap)", min: 0, max: 1, value: 0 },
      { id: "n", label: "Elements removed from the page", min: 0, max: 1000, value: 400 }
    ],
    run: v => v.weak
      ? "<b style='color:#4ade80'>Nothing is held back.</b> When an element is gone, its entry can be cleaned up as well."
      : `<b style='color:${v.n ? "#f87171" : "#4ade80"}'>${v.n} old element${v.n === 1 ? "" : "s"}</b> stay${v.n === 1 ? "s" : ""} in memory, because the Map still refers to ${v.n === 1 ? "it" : "them"}.`
  },
  exercises: [
    ["Pick the collection", "You want to remember the last known size of many DOM elements, which come and go. What do you use?", "Who should keep the elements alive?", "A WeakMap with the element as the key. When the element is removed, the cache does not hold it back."],
    ["Pick the operator", "A volume setting can be 0. Which is correct: `volume || 50` or `volume ?? 50`?", "Is 0 a valid choice?", "`volume ?? 50`. The other one would turn a muted player to 50."],
    ["Pick the promise helper", "A dashboard loads five widgets. One failure must not hide the others. Which method?", "Who should decide about failures?", "`Promise.allSettled`, and then show an error only in the widget that failed."]
  ],
  myths: [
    ["WeakMap is just a smaller Map.", "The point is memory: it does not keep its keys alive."],
    ["Generators run in the background.", "They run on the same thread and only pause when they reach `yield`."],
    ["Symbols are private.", "They avoid name clashes, but `Object.getOwnPropertySymbols` can find them. Use `#field` for privacy."],
    ["`bind` calls the function.", "It returns a new one. `call` and `apply` run it at once."],
    ["`Promise.race` cancels the slower ones.", "They continue. Only their result is ignored."]
  ],
  mistakes: [
    "Giving a definition without a use.",
    "Pretending to have used a feature.",
    "Using `||` for a default when 0 or an empty string is valid.",
    "Using a Proxy where a function would do."
  ],
  say: "I try to give what it is, why it exists, and one use. A WeakMap holds data about objects without keeping those objects alive, so it's good for caches about DOM elements. A generator is a function that can pause with yield, so it can create values one at a time, even from an endless list. A Symbol is a key that never clashes with another one, and for of works through Symbol.iterator. A Proxy wraps an object and reacts to reads and writes. That's how Vue notices changes, though I'd rarely write one myself, because it makes debugging harder. Call and apply run a function with a chosen this, and bind returns a new function with a fixed this. For defaults I use the nullish operator, because zero and an empty string can be valid values. And for promises: all needs every one, allSettled waits for every result, race takes the first to finish, and any takes the first success.",
  follow: [
    "If you have not used something, say it and name a library that does.",
    ["When is a plain object better than a Map?", "For records with known fields, and when you need JSON."],
    ["Does `bind` work on arrow functions?", "It cannot change their `this`. It can still fix arguments in advance."],
    ["What can't `structuredClone` copy?", "Functions and DOM nodes throw an error, and class instances lose their prototype."],
    ["How do you cancel the slower requests after a race?", "Pass an AbortController signal to each request and abort when you have a result."]
  ],
  check: [
    ["What is special about a WeakMap?", "It does not keep its key objects alive, and you cannot list its content."],
    ["How do `call`, `apply` and `bind` differ?", "`call` and `apply` run the function now, with separate arguments or an array. `bind` returns a new function."]
  ],
  quiz: [
    ["1. Map or object?", "An object for records with known fields. A Map for changing lookups, any type of key, `size` and insertion order."],
    ["2. What is a Set good for?", "Unique values and fast `has` checks. `[...new Set(list)]` removes duplicates."],
    ["3. What is a WeakMap?", "A map with object keys that does not stop those objects from being cleaned up. Good for caches and private data."],
    ["4. What do `call`, `apply` and `bind` do?", "All set `this`. `call` and `apply` run the function at once, and `bind` returns a new one."],
    ["5. What is currying?", "Turning `f(a, b)` into `f(a)(b)`, so you can fix the first argument and reuse the rest."],
    ["6. What is a generator?", "A `function*` that pauses at `yield` and continues on `next()`. Good for values on demand."],
    ["7. What makes something iterable?", "A method under `Symbol.iterator`. Then `for...of` and spread work."],
    ["8. What is the prototype chain?", "If an object lacks a property, JavaScript looks at its prototype, then the next one, until `null`."],
    ["9. What is a Symbol?", "A unique value for keys that can never clash. Also used for agreed language hooks such as `Symbol.iterator`."],
    ["10. What is a Proxy?", "A wrapper that reacts when an object is read or changed. Vue's reactivity is built on it."],
    ["11. Shallow or deep copy?", "Spread copies one level. `structuredClone` copies all levels, but not functions. `Object.freeze` is shallow too."],
    ["12. `==` or `===`?", "`===` compares without changing types. The only common use of `==` is `value == null`, which checks for both `null` and `undefined`."],
    ["13. `||` or `??`?", "`||` replaces every falsy value. `??` replaces only `null` and `undefined`."],
    ["14. `null` or `undefined`?", "`undefined` means no value was given. `null` means 'empty on purpose'. `typeof null` is 'object', an old mistake in the language."],
    ["15. `Promise.all`, `allSettled`, `race` or `any`?", "All must succeed, wait for every result, first to finish, or first success."]
  ],
  runner: [
    {
      q: "What is special about a WeakMap?",
      options: ["It does not keep its keys alive in memory", "It can only hold a few entries", "It is a faster Map"],
      why: "When nothing else uses the key object, its entry can be cleaned up. Good for caches about DOM elements."
    },
    {
      q: "What does this print?",
      code: "function* ids() { let n = 1; while (true) yield n++; }\nconst it = ids();\nconsole.log(it.next().value, it.next().value);",
      options: ["1 2", "1 1", "undefined undefined"],
      why: "A generator pauses at each `yield` and continues from there on the next call."
    },
    {
      q: "What does `bind` do?",
      options: ["Returns a new function with a fixed `this`", "Calls the function at once with another `this`", "Changes the original function"],
      why: "`call` and `apply` run the function now. `bind` gives you a new one for later."
    },
    {
      q: "What does this print?",
      code: "const volume = 0;\nconsole.log(volume || 10, volume ?? 10);",
      options: ["10 0", "0 0", "10 10"],
      why: "`||` replaces every falsy value. `??` replaces only `null` and `undefined`."
    },
    {
      q: "When do you use a Map instead of an object?",
      options: ["When keys are added and removed often, or are not text", "Always, objects are outdated", "When you need JSON"],
      why: "A Map takes any key, knows its size and keeps the order. Objects fit records with known fields, and JSON."
    },
    {
      q: "What does this print?",
      code: "console.log(null == undefined, null == 0);",
      options: ["true false", "true true", "false false"],
      why: "`==` treats `null` and `undefined` as equal to each other, but to nothing else."
    },
    {
      q: "What is a Symbol good for?",
      options: ["A property key that can never clash with another", "Making a property secret", "Faster property access"],
      why: "Two symbols are never equal. They are not private, though: use `#field` for that."
    },
    {
      q: "One of five requests may fail, and you want all the results. Which do you use?",
      options: ["`Promise.allSettled`", "`Promise.all`", "`Promise.race`"],
      why: "`all` gives up at the first failure. `allSettled` waits and gives you a status for each."
    },
    {
      q: "What does this print?",
      code: "const animal = { eats: true };\nconst cat = Object.create(animal);\nconsole.log(cat.eats, Object.hasOwn(cat, 'eats'));",
      options: ["true false", "true true", "false true"],
      why: "`cat` finds `eats` on its prototype, but does not own it."
    },
    {
      q: "What is currying?",
      options: ["Turning `f(a, b)` into `f(a)(b)`", "Remembering earlier results", "Running functions in parallel"],
      why: "It lets you fix the first argument now and pass the rest later. Remembering results is memoisation."
    },
    {
      q: "What does this print?",
      code: "const o = Object.freeze({ list: [1] });\no.list.push(2);\nconsole.log(o.list.length);",
      options: ["2", "1", "TypeError"],
      why: "`freeze` protects only the first level. The array inside can still grow."
    },
    {
      q: "What makes `for...of` work on your own object?",
      options: ["A method under `Symbol.iterator`", "A `length` property", "Extending Array"],
      why: "`for...of` and spread look for this method. A generator is the shortest way to write it."
    },
    {
      q: "How does Vue notice that you changed an object?",
      options: ["It wraps the object in a Proxy", "It compares the object every second", "It uses WeakMap events"],
      why: "A Proxy can react to every read and write. React works differently: you tell it with a state setter."
    },
    {
      q: "Which copy keeps dates and also copies nested objects?",
      options: ["`structuredClone(obj)`", "`{ ...obj }`", "`JSON.parse(JSON.stringify(obj))`"],
      why: "Spread copies one level, and JSON turns dates into text. `structuredClone` cannot copy functions."
    },
    {
      q: "What does this print?",
      code: "console.log(typeof null, typeof undefined);",
      options: ["object undefined", "null undefined", "object object"],
      why: "`typeof null` is an old mistake in the language that can no longer be changed."
    }
  ],
  keys: [
    "What, why, where, limit.",
    "WeakMap is about memory, Symbol about clashes, Proxy about reacting.",
    "`bind` returns a function. `call` and `apply` run it.",
    "`??` keeps 0 and empty strings."
  ],
  moreKeys: ["Honest answers are fine.", "Rare features have a cost for readers."],
  rule: "Know what each special tool is for, and keep using the simple ones.",
  portal: {
    good: [
      "WeakMap: object keys that are not kept alive. Generator: a function that pauses. Symbol: a key that never clashes. Proxy: reacts to reads and writes.",
      "`call`/`apply` run now, `bind` returns a function. `??` only replaces `null` and `undefined`.",
      "`all` needs every success, `allSettled` every result, `race` the first to finish, `any` the first success."
    ],
    code: { lang: "js", tags: ["javascript", "language"], src: "function* ids() { let n = 1; while (true) yield n++; }\nconst it = ids();\nit.next().value; // 1\nit.next().value; // 2" }
  }
});
