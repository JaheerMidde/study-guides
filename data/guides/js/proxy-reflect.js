(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('proxy-reflect', {
    schema: 3,
    id: 'proxy-reflect',
    track: 'js',
    order: 38,
    level: 'Medium',
    title: 'Proxy and Reflect: catch every read and write on an object',
    concepts: ['javascript', 'metaprogramming', 'reactivity'],
    verified: '2026-12-29',
    goal: 'After this guide you can wrap an object in a Proxy, react to reads and writes with traps, pass the work on with Reflect, and explain how frameworks use this for reactive state.',
    ask: ['What is a **Proxy**, and what is a **trap**?', 'Why do traps usually call **Reflect**?', 'How do Vue and Immer use proxies?', 'What are the costs and traps of a Proxy?'],
    plain: 'I want to know every time someone reads or changes a field of my object, without changing the code that uses it. Is that possible?',
    start: {
      know: 'You know objects, functions and `this`.',
      need: 'A Proxy is a **stand-in**. Code talks to the stand-in as if it were the object. The stand-in can watch, change or refuse each action before it reaches the real object.'
    },
    words: [
      ['Proxy', 'An object that stands in for another object and can step into every basic action on it.'],
      ['Target', 'The real object behind the Proxy.'],
      ['Handler', 'A plain object whose methods decide what the Proxy does.'],
      ['Trap', 'One method on the handler, such as `get` or `set`. It runs instead of the normal action.'],
      ['Reflect', 'A built-in object with one function per trap. Each one does the normal action, so a trap can pass the work on.'],
      ['Reactivity', 'Updating the screen by itself when data changes. Some frameworks build it with proxies.']
    ],
    big: [
      { figure: 'standin' },
      'Every read, write, `in` check or delete on the Proxy goes to the handler first. If the handler has no trap for it, the action goes straight to the target.'
    ],
    lesson: [
      {
        title: 'A first Proxy',
        body: [
          { word: ['Proxy', '`new Proxy(target, handler)` returns the stand-in. Use it exactly like the target.'] },
          { word: ['Target', 'The object that holds the real data. The Proxy does not copy it.'] },
          { word: ['Handler', 'The object with your traps. An empty handler `{}` makes a Proxy that does nothing special.'] },
          { play: { id: 'log', title: 'Try it: log every read', task: 'Read `p.missing`. What does the trap print, and what is the result?', js: "const user = { name: 'Asha', role: 'admin' };\n\nconst p = new Proxy(user, {\n  get(target, key) {\n    console.log('read', String(key));\n    return target[key];\n  }\n});\n\nconsole.log(p.name);\nconsole.log(p.role);" } },
          { think: { q: 'You change `user.name` directly, not through `p`. Does the trap run?', a: 'No. The trap only sees actions on the Proxy. The target itself is a normal object.' } }
        ]
      },
      {
        title: 'Traps: one per kind of action',
        body: [
          { word: ['Trap', 'Each trap has a fixed name and arguments. The common ones are below.'] },
          { table: { title: 'Common traps', head: ['Trap', 'Runs for'], rows: [['`get`', '`p.x`, `p[key]`'], ['`set`', '`p.x = 1`'], ['`has`', '`\'x\' in p`'], ['`deleteProperty`', '`delete p.x`'], ['`ownKeys`', '`Object.keys(p)`, `for...in`'], ['`apply`', 'calling a Proxy of a function'], ['`construct`', '`new` on a Proxy of a class']] } },
          { play: { id: 'validate', title: 'Try it: refuse bad values', task: 'Set `p.age = 30`, then `p.age = -1`. Then remove the `return true` line and set a good value. What happens in strict code?', js: "'use strict';\nconst p = new Proxy({}, {\n  set(target, key, value) {\n    if (key === 'age' && (!Number.isInteger(value) || value < 0)) {\n      throw new TypeError('age must be a whole number from 0');\n    }\n    target[key] = value;\n    return true;              // tells JavaScript the write worked\n  }\n});\n\np.age = 30;\nconsole.log(p.age);\ntry { p.age = 'old'; } catch (e) { console.log(e.message); }" } },
          { think: { q: 'Why must a `set` trap return `true`?', a: 'The return value says whether the write worked. In strict mode, a `false` or missing return makes the write throw a `TypeError`.' } }
        ]
      },
      {
        title: 'Reflect: do the normal thing',
        body: [
          { word: ['Reflect', 'For every trap there is a function with the same name and arguments: `Reflect.get`, `Reflect.set`, `Reflect.has` and so on. Each does exactly what JavaScript would do without the Proxy.'] },
          'So a trap that only wants to watch can do its own work and then hand over to Reflect:',
          { code: { label: 'watch, then pass on', lang: 'js', src: "const handler = {\n  get(target, key, receiver) {\n    console.log('read', key);\n    return Reflect.get(target, key, receiver);\n  },\n  set(target, key, value, receiver) {\n    console.log('write', key, value);\n    return Reflect.set(target, key, value, receiver);\n  }\n};", notes: ['**`receiver`** is the Proxy itself. Passing it on keeps getters and `this` pointing at the Proxy, so their reads are watched too.', '`Reflect.set` already returns `true` or `false`, so the trap simply returns its result.'] } },
          { think: { q: 'Why is `Reflect.get(target, key, receiver)` safer than `target[key]`?', a: 'Say the target has a getter that reads `this.other`. With `target[key]`, `this` is the target, so that inner read skips your trap. With `receiver`, `this` is the Proxy.' } }
        ]
      },
      {
        title: 'How frameworks use it',
        body: [
          { word: ['Reactivity', 'Vue 3 wraps your state in a Proxy. The `get` trap notes which component read which field. The `set` trap tells exactly those components to draw again.'] },
          { stepper: 'reactive' },
          { play: { id: 'reactive', title: 'Try it: a tiny reactive store', task: 'Add a second watcher that prints only the count. Change `count` and `label` and watch who runs.', js: "function reactive(obj, onChange) {\n  return new Proxy(obj, {\n    set(target, key, value, receiver) {\n      const old = target[key];\n      const ok = Reflect.set(target, key, value, receiver);\n      if (old !== value) onChange(key, value);\n      return ok;\n    }\n  });\n}\n\nconst state = reactive({ count: 0, label: 'Cart' }, (key, value) => {\n  console.log('draw again, because', key, 'is now', value);\n});\n\nstate.count++;\nstate.count = 1;      // same value, nothing happens\nstate.label = 'Basket';" } },
          'Immer uses the same idea the other way round. You "change" a draft Proxy, the traps record what you did, and Immer builds a new object from that record. The original stays unchanged.',
          { think: { q: 'Why does `state.count = 1` print nothing the second time?', a: 'The trap compares the old and the new value and only reports a real change. Frameworks do the same to avoid useless renders.' } }
        ]
      },
      {
        title: 'Costs and surprises',
        body: [
          { list: ['**Speed:** every action runs a function. Fine for app state, too slow for a hot loop over millions of reads.', '**Identity:** `p === target` is `false`. A Set that holds the target does not find the Proxy.', '**Private fields:** a class method that reads `this.#secret` throws when `this` is the Proxy, because the Proxy has no such field.', '**Rules you cannot break:** a trap may not lie about a field that the target made fixed with `Object.freeze`, or JavaScript throws.'] },
          { think: { q: 'A team wraps a `Date` in a Proxy, and `p.getTime()` throws. Why?', a: 'Built-in methods like `getTime` check that `this` is a real Date. Here `this` is the Proxy. The `get` trap must bind such methods to the target.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Revocable proxies', body: [
        '`Proxy.revocable(target, handler)` gives you a Proxy and a `revoke` function. After `revoke()`, every action on the Proxy throws. This is useful for giving out access that can be taken back.'
      ] },
      { title: 'Deep watching', body: [
        'A Proxy only watches its own level. To watch nested objects, the `get` trap returns a new Proxy for each object it hands out, and keeps them in a WeakMap so it makes each one only once.'
      ] }
    ],
    walk: [
      'An interview favourite: an object that gives a safe default instead of `undefined`, and logs mistyped keys.',
      { code: { label: 'with-defaults.js', lang: 'js', src: "function withDefaults(target, fallback) {\n  return new Proxy(target, {\n    get(t, key, receiver) {\n      if (typeof key === 'string' && !(key in t)) {\n        console.warn('unknown key:', key);\n        return fallback;\n      }\n      return Reflect.get(t, key, receiver);\n    }\n  });\n}\n\nconst labels = withDefaults({ save: 'Save', close: 'Close' }, '?');\nconsole.log(labels.save, labels.sav);   // Save ?", notes: ['**`typeof key === \'string\'`** lets symbol reads, such as the ones that `console.log` makes, pass through quietly.', '**`key in t`** checks the target, including fields inherited from its prototype.'] } }
    ],
    mistakes: [
      { wrong: 'A `set` trap that forgets to return `true`.', right: 'Return `true`, or the result of `Reflect.set`, or strict code throws.' },
      { wrong: 'Changing the target and expecting the trap to run.', right: 'Traps only run for actions on the Proxy.' },
      { wrong: 'Using `target[key]` inside traps everywhere.', right: 'Use `Reflect` with `receiver`, so getters see the Proxy as `this`.' },
      { wrong: 'Putting a Proxy around data in a hot loop.', right: 'Each action costs a function call. Keep proxies for state, not for number crunching.' },
      { wrong: 'Expecting `proxy === target`.', right: 'They are two different objects. Store and compare one of them consistently.' }
    ],
    say: [
      'A Proxy is a stand-in for a target object. A handler object holds traps such as get, set, has and deleteProperty, and each trap runs instead of the normal action on the Proxy.',
      'Reflect has one function per trap that does the default behaviour, so a trap usually does its own work and then returns Reflect.get or Reflect.set with the receiver, which keeps getters correct.',
      'Frameworks use this: Vue tracks reads in get and triggers updates in set, and Immer records changes on a draft Proxy. The costs are speed, identity, and built-ins or private fields that expect the real object as this.'
    ],
    follow: [
      ['What does the `receiver` argument hold?', 'The object that the action started on, usually the Proxy. Pass it to Reflect so getters run with the right `this`.'],
      ['Can a Proxy watch nested objects?', 'Only if the `get` trap wraps each nested object in its own Proxy.'],
      ['How is this different from `Object.defineProperty` getters?', 'Getters must be defined per known field. A Proxy also catches fields that do not exist yet, deletes and `in` checks.'],
      ['Why is a Proxy of a class with private fields a problem?', 'Methods run with `this` as the Proxy, and the Proxy has no private fields, so reading `this.#x` throws.']
    ],
    quiz: [
      ['What are the two arguments of `new Proxy`?', 'The target and the handler.'],
      ['Which trap runs for `p.x = 1`?', '`set`.'],
      ['What does `Reflect.get` do?', 'The normal read, as if there were no Proxy.'],
      ['What must a `set` trap return when the write worked?', '`true`.'],
      ['Which framework tracks reads and writes with proxies?', 'Vue 3, and also Immer for drafts.'],
      ['Does changing the target directly run a trap?', 'No.']
    ],
    takeaways: [
      'A Proxy stands in for a target and sends each action to a trap.',
      'No trap means the normal action on the target.',
      'Use Reflect with receiver to pass work on correctly.',
      'set traps return true when the write worked.',
      'Proxies power reactivity in Vue and drafts in Immer, at a small cost per action.'
    ],
    figures: [
      {
        id: 'standin', viewBox: '0 0 360 170', title: 'A Proxy in front of an object',
        desc: 'Your code talks to the Proxy. The handler can watch, change or refuse each action. Then it may pass the action on to the target.',
        caption: 'Code never notices that it talks to a stand-in.',
        svg: `${B(10, 50, 90, 60, 'f-grey', 'your code', 'p.name')}${A('M104 80 H126')}${B(130, 30, 110, 100, 'f-yellow', 'Proxy', 'handler traps', 'get, set, has')}${A('M244 80 H266')}${T(255, 70, 'Reflect', 'd-dim d-small d-mid')}${B(270, 50, 80, 60, 'f-green', 'target', 'real data')}${T(180, 160, 'a trap can also stop the action here', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'reactive', viewBox: '0 0 360 130', title: 'Reactivity with a Proxy',
        desc: 'A component reads state.count, and the get trap notes it. Later code sets state.count, and the set trap tells that component to draw again.',
        svg: frames([
          ['The component draws and reads state.count. The get trap notes: this component needs count.', `${B(20, 30, 140, 64, 'f-blue', 'component', 'reads count')}${A('M164 62 H196')}${B(200, 30, 140, 64, 'f-yellow', 'get trap', 'notes the reader')}`],
          ['A click runs state.count++. The set trap writes the new value with Reflect.set.', `${B(20, 30, 140, 64, 'f-grey', 'click', 'count++')}${A('M164 62 H196')}${B(200, 30, 140, 64, 'f-yellow', 'set trap', 'writes 1')}`],
          ['The set trap looks up who read count, and asks only that component to draw again.', `${B(20, 30, 140, 64, 'f-yellow', 'set trap', 'finds readers')}${A('M164 62 H196')}${B(200, 30, 140, 64, 'f-green', 'component', 'draws again')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['this-rules', 'how this is set'], ['prototypes-classes', 'getters and classes']],
    related: ['map-set-weakmap', 'redux-toolkit', 'state-store-design', 'choosing-state-management'],
    staff: [
      'Keep proxies at the edges, such as state and config, not inside hot code.',
      'Document which objects are proxies, because identity checks change.',
      'Prefer Reflect in every trap that passes work on.'
    ],
    sources: [
      ['MDN: Proxy', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy'],
      ['MDN: Reflect', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect'],
      ['MDN: Meta programming', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Meta_programming'],
      ['Vue: Reactivity in depth', 'https://vuejs.org/guide/extras/reactivity-in-depth.html']
    ],
    portal: {
      good: ['new Proxy(target, handler): traps like get, set, has and deleteProperty run instead of the normal action; Reflect does the default, so traps return Reflect.get/set with the receiver.', 'Vue tracks reads and triggers writes with proxies, Immer records drafts. Costs: speed, identity, built-ins and private fields that need the real object.'],
      code: { lang: 'js', tags: ['javascript', 'proxy', 'reflect'], src: "const p = new Proxy(obj, {\n  set(t, k, v, r) { log(k, v); return Reflect.set(t, k, v, r); }\n});" }
    }
  });
})();
