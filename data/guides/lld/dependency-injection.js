(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('dependency-injection', {
    schema: 3,
    id: 'dependency-injection',
    track: 'lld',
    order: 2,
    level: 'Medium',
    title: 'What is dependency injection?',
    concepts: ['low-level design', 'testing', 'coupling', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain dependency injection in one sentence, use it in plain JavaScript and in React, and say when it is too much.',
    ask: ['Explain it in **one sentence**, without a framework.', 'How does it make code easier to **test**?', 'What do you use for it in **React**?', 'What is the difference from a **global** variable, or from replacing a module in a test?', 'When is it **too much**?'],
    plain: 'A function shows a greeting: "Good morning" or "Good evening". How do you test it at three in the afternoon? The answer to this small question is dependency injection.',
    start: {
      know: 'You know functions with parameters, and you have written a simple test.',
      need: 'The word sounds difficult, the idea is not: **a function does not fetch what it needs. It is handed it.** You have done this many times already.'
    },
    words: [
      ['Dependency', 'Something your code needs from outside: the clock, the server, the storage.'], ['Inject', 'To hand it in from outside.'], ['Hidden dependency', 'One that you cannot see when calling the function.'], ['Factory', 'A function that builds an object and gets the parts handed in.'], ['Interface', 'The agreement on which functions a part has.'], ['Composition root', 'The one place in which the real parts are put together.'], ['Fake', 'A simple stand-in that really works, for example a list instead of a database.'], ['Mock', 'A stand-in that notes down how it was called.'], ['Service locator', 'A global shelf from which everybody takes something.'], ['Container', 'A tool that puts the parts together by itself.'],
      ['Constructor injection', 'The parts are handed over when an object is created with `new`.'],
      ['Circular dependency', 'A needs B, and B needs A.']
    ],
    big: [
      { figure: 'before' },
      { ordered: ['Find out what your code secretly fetches.', 'Make a parameter out of it.', 'With several functions: a factory.', 'Put the real parts together in one place.', 'In tests hand in stand-ins.'] }
    ],
    lesson: [
      {
        title: 'What is hidden here?',
        body: [
          { word: ['Dependency', 'Look at this function. From the outside it needs nothing. Really?'] },
          { code: { label: 'before', lang: 'js', src: "function greet() {\n  const hour = new Date().getHours();\n  return hour < 12 ? 'Good morning' : 'Good evening';\n}" } },
          { word: ['Hidden dependency', 'It fetches the **time** by itself. You cannot see that when you write `greet()`. So the result changes, although you call it in the same way.'] },
          'Such hidden things are always the same ones: time, chance (`Math.random`), network (`fetch`), storage (`localStorage`) and the address (`location`). Also imported objects that do something in the world.',
          { demo: 0 },
          { think: { q: 'Is `Math.max(a, b)` a hidden dependency?', a: 'No. It always gives the same result and changes nothing. One does not have to hand in such things.' } }
        ]
      },
      {
        title: 'A parameter is enough',
        body: [
          { word: ['Inject', 'Make a parameter out of the hidden thing, with the normal case as the default value:'] },
          { play: { id: 'greet', title: 'Try it: test each hour', js: "function greet(now = new Date()) {\n  return now.getHours() < 12 ? 'Good morning' : 'Good evening';\n}\n\nconsole.log('now:', greet());\nfor (const time of ['08:00', '11:59', '12:00', '23:00']) {\n  console.log(time, greet(new Date('2027-03-01T' + time)));\n}", task: 'Add "Good afternoon" for 12 to 17 o\'clock, and test the exact borders.' } },
          'In normal use nothing changes: `greet()`. In a test you hand in the time that you need. This is already dependency injection. No framework, no new file.',
          { think: { q: 'Why is this better than changing the clock of the computer in the test?', a: 'Because it is visible and does not disturb other tests. A parameter belongs to this one call only.' } }
        ]
      },
      {
        title: 'Several functions: a factory',
        body: [
          { word: ['Factory', 'If several functions need the same parts, you do not want to pass them each time. So a function gets them once and builds an object:'] },
          { lines: { title: 'cart.js', lang: 'js', rows: [
            ['function createCart({ storage, saveOrder }) {', 'The parts, handed in once.'],
            ['  return {', 'The cart is an object with two functions. Both can still see `storage` and `saveOrder`.'],
            ['    add(product) {', 'Put something in.'],
            ['      storage.save([...storage.load(), product]);', 'Knows the parts through the closure.'],
            ['    },', 'The end of `add(product)`.'],
            ['    async order() {', 'Order everything that is in it.'],
            ['      await saveOrder(storage.load());', 'First send it. If this fails, the next line does not run, and the cart stays full.'],
            ['      storage.save([]);', 'Only emptied if it worked.'],
            ['    },', 'The end of `async order()`.'],
            ['  };', 'The end of `return`.'],
            ['}', 'The end of `function createCart({ storage, saveOrder })`.']
          ] } },
          { word: ['Interface', 'The cart asks for two things: something with `load` and `save`, and a function `saveOrder`. It does not care who is behind it.'] },
          'Hand in the **smallest** thing that is enough, and name it after what **your** code wants: `saveOrder` and not `axiosClient`. Then the stand-in in the test is one line long.',
          { think: { q: 'Why not hand in the whole API client with its forty functions?', a: 'Then nobody can see what the cart really needs, and the stand-in in the test would have to copy forty functions, or guess.' } }
        ]
      },
      {
        title: 'The same with classes',
        body: [
          'In many companies, and in Angular, you find classes. There the parts come through the **constructor**. The idea is exactly the same, it only looks different:',
          { word: ['Constructor injection', 'The class says in its constructor what it needs. Whoever writes `new Cart(…)` has to hand it over.'] },
          { code: { label: 'cart.ts', lang: 'ts', src: "class Cart {\n  constructor(private storage: Storage, private saveOrder: SaveOrder) {}\n\n  async order() {\n    await this.saveOrder(this.storage.load());\n    this.storage.save([]);\n  }\n}\nconst cart = new Cart(browserStorage, sendToServer);     // the real parts\nconst test = new Cart(new FakeStorage(), async () => {}); // stand-ins", notes: ['`private storage` in the brackets is a short form of TypeScript: it creates the field `this.storage` and fills it.'] } },
          { table: { title: 'Three ways to hand something in', head: ['Way', 'Example', 'When?'], rows: [
            ['as a parameter of the function', '`greet(now)`', 'one function needs it'],
            ['when creating (constructor, factory)', '`new Cart(storage)`', 'several functions share it'],
            ['afterwards, by a setter', '`cart.setLogger(log)`', '**avoid it.** In between, the object is half finished.']
          ] } },
          'Why is the third one bad? Between creating and setting, `cart.order()` can already be called, and then `this.log` is `undefined`. With the constructor there is no half-finished object.',
          'In Angular you do not write `new` yourself. You say `private http = inject(HttpClient)`, and the framework finds the fitting part. This is the **container** that you have met.',
          { think: { q: 'A constructor has nine parameters. What does it tell you?', a: 'The class does too much. Look which parameters are used together. Usually two or three smaller classes are hidden in it.' } }
        ]
      },
      {
        title: 'One place for the real parts',
        body: [
          { word: ['Composition root', 'Somewhere the real parts have to be chosen. Do it at **one** place, at the very outside, for example in `main.js`:'] },
          { code: { label: 'main.js', lang: 'js', src: "const cart = createCart({\n  storage: {\n    load: () => JSON.parse(localStorage.getItem('cart') ?? '[]'),\n    save: items => localStorage.setItem('cart', JSON.stringify(items)),\n  },\n  saveOrder: items => postJson('/api/orders', items),\n});" } },
          { stepper: 'plug' },
          { word: ['Service locator', 'Do not confuse this with a global shelf: `services.get(\'storage\')` in the middle of a function. There the need is hidden again, only behind another name.'] },
          { word: ['Container', 'In large systems, for example in Angular, a tool puts the parts together. In a frontend with React you rarely need one. The few lines above are enough.'] },
          { think: { q: 'How do you recognise a good composition root?', a: 'It contains almost no logic, only putting together. And everywhere else there is no `localStorage` and no `fetch` in the rules.' } }
        ]
      },
      {
        title: 'When two need each other',
        body: [
          'The cart needs the prices, and the prices need the cart for a discount. Which one do you create first?',
          { word: ['Circular dependency', 'A needs B and B needs A. With handing in one notices it at once: neither can be created before the other. With `import` one does not notice it, and it breaks strangely later.'] },
          { play: { id: 'circle', title: 'Try it: the import that is empty', task: 'Change the order: load `prices` first. Who is empty then?', js: "// This is roughly how modules load each other.\nconst files = {\n  cart:   need => { const prices = need('prices'); return { total: () => 2 * prices.of('pen'), name: 'cart' }; },\n  prices: need => { const cart = need('cart');     return { of: () => 40, sees: cart === undefined ? 'NOTHING yet' : cart.name }; },\n};\nconst loaded = {}, loading = new Set();\nfunction need(name) {\n  if (name in loaded) return loaded[name];\n  if (loading.has(name)) { console.log('circle! \"' + name + '\" is asked for, but not finished'); return undefined; }\n  loading.add(name);\n  loaded[name] = files[name](need);\n  return loaded[name];\n}\nconsole.log('total:', need('cart').total());\nconsole.log('prices sees the cart as:', need('prices').sees);" } },
          'It half works, and that is the nasty thing: whether it breaks depends on which file is loaded first. A small change elsewhere, and suddenly it says "Cannot read properties of undefined".',
          'Three ways out, the best one first:',
          { ordered: ['**Take out what both need.** The discount rule becomes a file of its own. Now both point to it, and the circle is gone.', '**Hand over the value and not the part.** Prices do not need the cart, only the number of pieces: `discount(count)`.', '**An event.** The cart says "changed", and prices listens. Then only one side knows the other.'] },
          'Tools find such circles for you: the ESLint rule `import/no-cycle`, or the program `madge`.',
          { think: { q: 'Does a circle always have to go?', a: 'Not if only types are imported: `import type`. They disappear when building. All others make it difficult to understand and test the two parts separately, because one never gets one without the other.' } }
        ]
      },
      {
        title: 'Tests that were impossible before',
        body: [
          { word: ['Fake', 'For the storage we take a simple list. It really works, only without a browser.'] },
          { word: ['Mock', 'If you want to know **how** something was called, note it down. With tools like Vitest: `vi.fn()`.'] },
          { play: { id: 'fakes', title: 'Try it: a cart without browser and server', js: "function createCart({ storage, saveOrder }) {\n  return {\n    add(product) { storage.save([...storage.load(), product]); },\n    count: () => storage.load().length,\n    async order() { await saveOrder(storage.load()); storage.save([]); },\n  };\n}\n\nfunction fakeStorage() {\n  let items = [];\n  return { load: () => items, save: next => { items = next; } };\n}\n\nasync function main() {\n  const sent = [];\n  const good = createCart({ storage: fakeStorage(), saveOrder: async items => { sent.push(items); } });\n  good.add('Pen');\n  await good.order();\n  console.log('sent', sent, '| left', good.count());\n\n  const offline = createCart({ storage: fakeStorage(), saveOrder: async () => { throw new Error('offline'); } });\n  offline.add('Pen');\n  await offline.order().catch(error => console.log('error:', error.message));\n  console.log('still there:', offline.count());\n}\nmain();", task: 'How would you test "offline" without injection? Swap the two steps in `order()`, and see which line shows the mistake.' } },
          { think: { q: 'All tests with stand-ins are green. Can it still be broken?', a: 'Yes. The stand-in may behave differently from the real thing, or `main.js` puts it together wrongly. So you also need one or two tests with the real parts.' } }
        ]
      },
      {
        title: 'In React',
        body: [
          'Props **are** dependency injection: `<Clock now={…} />`, `<Cart onOrder={saveOrder} />`. Always begin with that.',
          'If a part is needed far below, hand it down through a context. But only **tools** that do not change, no data:',
          { lines: { title: 'services.jsx', lang: 'jsx', rows: [
            ['const Services = createContext(null);', 'The channel through which the tools are handed down. `null`: nobody has given anything yet.'],
            ['function useServices() {', 'A small hook, so that everybody asks in the same way.'],
            ['  const services = useContext(Services);', 'Look for the nearest `<Services>` above.'],
            ['  if (!services) throw new Error(\'<Services> is missing\');', 'An error that one understands.'],
            ['  return services;', 'Now it is certain that it is there.'],
            ['}', 'The end of `function useServices()`.'],
            ['<Services value={{ saveOrder, track }}>', 'At the very outside, or in a test with stand-ins.']
          ] } },
          { demo: 1 },
          'And when is it **too much**? If you make a parameter out of everything, nobody finds the way any more. Hand in what is slow, accidental or acts in the world. Everything else you simply import.',
          { think: { q: 'Why should changing data not go into this context?', a: 'With every change all components that read it would be drawn again. Data belongs in state or in a store.' } }
        ]
      }
    ],
    deeper: [
      { title: 'And vi.mock?', body: [
        'Test tools can replace a whole module: `vi.mock(\'./api\')`. This works without changing the code. But the test then depends on file names, and the need stays hidden. Good for old code, second choice for new code.'
      ] },
      { title: 'Into an old project', body: [
        'Not everything at once. When you change a function, give it a parameter with the old thing as the default value. All callers stay as they are, and from today on you can test it.'
      ] },
      { title: 'Does the stand-in keep its promise?', body: [
        'Ask the fake and the real part the same questions in the same test: "save and then load gives the same back". This is called a contract test.'
      ] },
      { title: 'The D in SOLID', body: [
        'Dependency **inversion** is the idea behind it: your rules do not depend on the database, but the database part fits what your rules ask for. Injection is the way to do it.'
      ] }
    ],
    walk: [
      'A small reminder: "Your cart is still waiting", but only by day, only once a day, and only if something is in it. First the version that nobody can test:',
      { code: { label: 'before', lang: 'js', src: "import { api } from './api';\n\nexport async function remind() {\n  const hour = new Date().getHours();\n  if (hour < 9 || hour >= 20) return;\n  if (localStorage.getItem('reminded') === new Date().toDateString()) return;\n  const cart = await api.getCart();\n  if (cart.length === 0) return;\n  new Notification('Your cart is still waiting');\n  localStorage.setItem('reminded', new Date().toDateString());\n}" } },
      'Four hidden dependencies: time, storage, server, notification. Now they are handed in:',
      { code: { label: 'after', lang: 'js', src: "export function createReminder({ now = () => new Date(), getCart, memory, show }) {\n  return async function remind() {\n    const today = now();\n    if (today.getHours() < 9 || today.getHours() >= 20) return 'too early or too late';\n    if (memory.last() === today.toDateString()) return 'already reminded';\n    const cart = await getCart();\n    if (cart.length === 0) return 'nothing in it';\n    show('Your cart is still waiting');\n    memory.remember(today.toDateString());\n    return 'reminded';\n  };\n}" } },
      { lines: { title: 'What has changed?', lang: 'js', rows: [
        ['{ now = () => new Date(), … }', 'The first line shows everything that it needs.'],
        ['getCart, memory, show', 'Named after what the code wants, not after how it is done.'],
        ["return 'already reminded';", 'It says what it did. That makes tests easy.']
      ] } },
      { code: { label: 'in a test', lang: 'js', src: "function setup(parts = {}) {\n  let last = null;\n  const shown = [];\n  const remind = createReminder({\n    now: () => new Date('2027-03-01T10:00'),\n    getCart: async () => ['Pen'],\n    memory: { last: () => last, remember: day => { last = day; } },\n    show: text => shown.push(text),\n    ...parts,                                  // only what this test needs differently\n  });\n  return { remind, shown };\n}\n\ntest('only once a day', async () => {\n  const { remind, shown } = setup();\n  await remind();\n  expect(await remind()).toBe('already reminded');\n  expect(shown.length).toBe(1);\n});\n\ntest('not at night', async () => {\n  const { remind } = setup({ now: () => new Date('2027-03-01T23:00') });\n  expect(await remind()).toBe('too early or too late');\n});" } }
    ],
    mistakes: [
      { wrong: '"Dependency injection needs a framework."', right: 'A parameter is enough.' },
      { wrong: '`new Date()` in the middle of a rule.', right: 'Hand in the time, with a default value.' },
      { wrong: 'Handing in the whole API client.', right: 'The smallest thing: `saveOrder`.' },
      { wrong: "`services.get('storage')` inside the function.", right: 'This hides the need again.' },
      { wrong: 'A parameter for each small function.', right: 'Only for what is slow, accidental or acts in the world.' },
      { wrong: 'Handing in a part afterwards with a setter.', right: 'Hand it over when creating. Then there is never a half-finished object.' }
    ],
    say: [
      'Dependency injection means: code does not fetch what it needs, it is handed it. A parameter is already enough for this.',
      'It pays off for side effects: time, random values, network and storage. So I can test each hour of the day and each failure, quickly and without side effects.',
      'I hand in the smallest thing, named after what my code wants. In one place at the outside the real parts are put together.',
      'In React these are props and, for tools far below, a context. I have rarely needed a container in the frontend.'
    ],
    follow: [
      ['Why not simply replace the module in the test?', 'One can, and with old code it is often the quickest way. But then the need stays hidden, and the test depends on file names.'],
      ['What is the difference from a global variable?', 'With a global variable everybody secretly reaches for the same thing. When it is handed in, one can see it, and each test can have its own.'],
      ['Does it make the code slower?', 'Not noticeably. The price is another one: one more jump while reading. So only where it is worth it.'],
      ['What is the difference between a fake and a mock?', 'A fake really works, only more simply. A mock notes down calls. I prefer fakes, because the test then looks at the result and not at the inner steps.'],
      ['What is constructor injection?', 'The class names in its constructor what it needs, and whoever creates it hands it over. In plain JavaScript a factory function does the same.'],
      ['How do you resolve a circular dependency?', 'I take out what both need into a third part, or hand over only the value. If one side only has to know that something happened, an event is enough.']
    ],
    quiz: [
      ['What is dependency injection in one sentence?', 'Code is handed what it needs, instead of fetching it itself.'],
      ['Name four typical hidden dependencies.', 'Time, chance, network, storage.'],
      ['What is a composition root?', 'The one place in which the real parts are put together.'],
      ['How do you name what is handed in?', 'After what your code wants, and as small as possible.'],
      ['What are the first means in React?', 'Props, then context for tools.'],
      ['Why are tests with stand-ins not enough?', 'The stand-in may differ from the real thing, or be put together wrongly.'],
      ['Why is a constructor with nine parameters a warning?', 'The class probably does several things. Divide it.']
    ],
    takeaways: [
      'Hand in, do not fetch.',
      'A parameter with a default value is a good start.',
      'Small and named after your need.',
      'The real parts in one place.',
      'Only for what is slow, accidental or acts in the world.'
    ],
    figures: [
      {
        id: 'before', viewBox: '0 0 360 220', title: 'Fetching or being handed',
        desc: 'Before: greet reaches out to the clock, storage and server itself. After: they come in as parameters.',
        caption: 'The same parts. Only the direction of the arrows has changed.',
        svg: `${T(90, 18, 'fetches itself', 'd-dim d-small d-mid')}${B(30, 28, 120, 44, 'f-red', 'your code')}${['time', 'store', 'api'].map((n, i) => B(4 + i * 60, 120, 54, 40, 'f-blue', n) + A(`M${70 + i * 20} 72 L${31 + i * 60} 116`)).join('')}${T(272, 18, 'is handed them', 'd-dim d-small d-mid')}${B(212, 28, 120, 44, 'f-green', 'your code')}${['time', 'store', 'api'].map((n, i) => B(186 + i * 60, 120, 54, 40, 'f-blue', n) + A(`M${213 + i * 60} 120 L${252 + i * 20} 76`)).join('')}${T(90, 190, 'hidden, hard to test', 'd-dim d-small d-mid')}${T(272, 190, 'visible, can be replaced', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'plug', viewBox: '0 0 360 190', title: 'The same cart, other parts',
        desc: 'In the app: localStorage and server. In a test: list and note. In the demo: list and a fake answer. The cart does not change.',
        svg: frames([['in the app', 'localStorage', 'server', 'f-blue', 'In main.js the cart gets the real parts.'], ['in a test', 'a list', 'a note', 'f-green', 'In a test it gets a list, and a function that only notes down.'], ['without network', 'a list', 'throws', 'f-red', 'In the next test the server fails, on purpose and at once.'], ['in a preview', 'a list', 'fixed answer', 'f-yellow', 'In a preview for the designers nobody needs a server. The cart was never changed.']].map(([w, s, o, c, t]) => [t, `${T(180, 20, w, 'd-bold d-mid')}${B(110, 34, 140, 56, 'f-blue', 'cart', 'always the same')}${B(20, 126, 140, 48, c, s, 'storage')}${B(200, 126, 140, 48, c, o, 'saveOrder')}${A('M104 126 L140 94')}${A('M256 126 L220 94')}`]))
      }
    ],
    demos: [
      {
        title: 'Hand it in, or simply import it?',
        intro: 'What would you do with it?',
        markup: `<div class="demo-stage"><b class="hi-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Hand in</button><button type="button" data-a="0">Simply import</button><button type="button" class="hi-n">Next</button></div><p class="demo-readout hi-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['a request to the server', 1, 'Slow, can fail, and in a test nobody wants to send real orders.'], ['formatPrice(1200)', 0, 'Always the same result. There is nothing to replace.'], ['the current time', 1, 'Otherwise you would have to wait until evening for the evening test.'], ['a random number for the winner', 1, 'With a fixed number the test always has the same winner.'], ['a list of all weekdays', 0, 'It does not change and does nothing.'], ['the statistics service', 1, 'It acts in the world. Tests must not get into the statistics.']]; let at = 0;
          function draw() { G.put($('.hi-q'), Q[at][0]); G.put($('.hi-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.hi-r'), (+b.dataset.a === a ? 'Right. ' : 'I would ' + (a ? 'hand it in' : 'import it') + '. ') + w); });
          $('.hi-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The question is always: would I like to have it differently in a test?'
      },
      {
        title: 'Which way in React?',
        intro: 'Where is the part needed?',
        markup: `<div class="demo-controls"><label>Needed <select class="wr-s"><option value="0">in one child</option><option value="1">in many places, far below</option><option value="2">it is data that changes often</option></select></label></div><div class="demo-stage"><b class="wr-o"></b></div><p class="demo-readout wr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [['A prop', 'The simplest way, and everybody sees it. In a test you hand in something else.'], ['A context for tools', 'Set once at the outside. In a test the same context with stand-ins.'], ['State or a store', 'This is no tool. In a context everything that reads it would be drawn again and again.']];
          function draw() { const [o, r] = D[+$('.wr-s').value]; G.put($('.wr-o'), o); G.put($('.wr-r'), r); }
          $('.wr-s').addEventListener('change', draw); draw();
        },
        read: 'Begin with props. Most components never need more.'
      }
    ],
    prereqs: [['js-objects-arrays', 'objects and functions as values'], ['async-js', 'promises and waiting'], ['react-context-rerenders', 'handing something down in React']],
    related: ['solid-patterns', 'mock-network-msw', 'frontend-testing-strategy', 'event-emitter', 'frontend-api-client'],
    staff: [
      'Sockets where it has hurt before.',
      'The user of a socket decides its shape.',
      'The shell creates it, the parts are given it.',
      'Show the red test, not the word.'
    ],
    sources: [
      ['Martin Fowler: Inversion of control containers and the dependency injection pattern', 'https://martinfowler.com/articles/injection.html'],
      ['Martin Fowler: Mocks aren’t stubs', 'https://martinfowler.com/articles/mocksArentStubs.html'],
      ['Mark Seemann: Composition root', 'https://blog.ploeh.dk/2011/07/28/CompositionRoot/'],
      ['React: Passing data deeply with context', 'https://react.dev/learn/passing-data-deeply-with-context'],
      ['Vitest: Mocking modules', 'https://vitest.dev/guide/mocking/modules'],
      ['Angular: Dependency injection', 'https://angular.dev/guide/di']
    ],
    portal: {
      good: ['Code does not fetch what it needs, it is handed it; a parameter is enough (function greet(now = new Date())). Worth it for time, chance, network, storage, analytics. Hand in the smallest thing, named after your need: saveOrder, not axiosClient. Factory + closure for several functions; one composition root (main.js) picks the real parts.', 'React: props, or a services context for tools (throws without a provider, stable value). Not a service locator: services.get() hides the need again. Fakes can lie → same contract test for fake and real, plus one test of the wiring. Containers rarely needed in the frontend.'],
      code: { lang: 'js', tags: ['dependency injection', 'testing', 'low-level design'], src: "// Knows the rules, not the world\nexport function createReminder({ now = () => new Date(), getCart, memory, show }) {\n  return async function remind() {\n    const today = now();\n    if (today.getHours() < 9 || today.getHours() >= 20) return 'too early or too late';\n    if (memory.last() === today.toDateString()) return 'already reminded';\n    if ((await getCart()).length === 0) return 'nothing in it';\n    show('Your cart is still waiting');\n    memory.remember(today.toDateString());            // only after it worked\n    return 'reminded';\n  };\n}\n\n// main.js: the one place with the real parts\n// createReminder({ getCart: api.getCart, memory: browserMemory, show: text => new Notification(text) });\n\n// In a test\n// createReminder({ now: () => new Date('2027-03-01T23:00'), getCart: async () => ['Pen'], memory: fake, show: t => shown.push(t) })\n\n// React: tools far below\nconst Services = createContext(null);\nexport function useServices() {\n  const services = useContext(Services);\n  if (!services) throw new Error('<Services> is missing');\n  return services;\n}" }
    }
  });
})();
