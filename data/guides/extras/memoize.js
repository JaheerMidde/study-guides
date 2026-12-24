(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: the three places of a cache with room for three, oldest on the left.
  const fr = (call, verdict, k, slots, gone, note) => `${T(12, 22, call, 'd-mono d-bold')}${T(708, 22, verdict, k + ' d-bold d-end')}
    ${T(12, 52, 'oldest', S)}${T(528, 52, 'newest', S + ' d-end')}
    ${[0, 1, 2].map(i => B(12 + i * 174, 62, 160, 56, slots[i] ? slots[i][1] : 'f-none d-dash', [slots[i] ? slots[i][0] : 'empty', slots[i] ? M : S])).join('')}
    ${gone ? T(624, 52, 'thrown out', 'd-bad d-small d-mid') + B(560, 62, 128, 56, 'f-red', [gone, M]) : ''}
    ${T(360, 154, note, 'd-dim d-mid')}`;

  registerGuide('memoize', {
    schema: 2,
    id: 'memoize', track: 'extras', order: 3, level: 'Easy',
    title: 'memoize: cache keys, limits and when memoising backfires',
    concepts: ['javascript', 'caching', 'closures', 'performance', 'utility functions'],
    verified: '2026-12-24',
    goal: 'Odile makes sundials. On her web page a visitor chooses a town and a date, and the page draws the shadow lines that a dial there would show. The same questions come again and again, so she wants the page to remember answers. By the end of this guide you will be able to write a `memoize` function, build a key that does not mix up two questions, limit how much is remembered, handle promises and failures, and say when remembering makes things worse.',
    question: ['memoize: cache keys, limits and when memoising backfires.'],
    ask: [
      'Write `memoize(fn)` for a function with **one argument**.',
      'How do you build a **cache key** for several arguments, or for objects?',
      'What happens to **memory** if the function sees millions of different inputs?',
      'How do you memoise an **async** function safely, and when should you not memoise at all?'
    ],
    plain: 'If the page was asked this before, can it give the old answer instead of working it out again? And how can that go wrong?',
    expects: [
      'That you keep the cache in a **closure**, and know why that keeps it private.',
      'That you see the **key** as the hard part, and can show two inputs that share one key by mistake.',
      'That you bound the cache with a **size limit** or a **time to live**.',
      'That you cache the **promise** of an async function and remove it when it fails.',
      'That you memoise only **pure** functions, and **measure** before you claim it is faster.'
    ],
    words: [
      ['Memoisation', 'Keeping the result of a function, so that the same input gets the stored answer and the function does not run again.'],
      ['Cache', 'The place where the stored answers are. Here it is usually a `Map`.'],
      ['Cache key', 'The value under which an answer is stored. It stands for the inputs.'],
      ['Hit and miss', 'A **hit** means the key is in the cache. A **miss** means the answer must be computed.'],
      ['Pure function', 'The same input always gives the same result, and calling it changes nothing outside.'],
      ['Closure', 'A function together with the variables of the place where it was made. It can still use them later.'],
      ['Resolver', 'A function that you supply to turn the arguments into a key.'],
      ['`WeakMap`', 'A map whose keys are objects. It does not keep a key object alive.'],
      ['Garbage collection', 'The engine frees memory that nothing can reach any more.'],
      ['Eviction', 'Removing an entry to make room.'],
      ['LRU', '**Least recently used**: when the cache is full, remove the entry that has not been asked for the longest.'],
      ['TTL', '**Time to live**: how long an entry may be used before it counts as old.'],
      ['Promise', 'An object for a result that arrives later. It ends either fulfilled or rejected.'],
      ['Nanosecond', 'A billionth of a second. A million of them make one millisecond.']
    ],
    prereqs: [['closures', 'why a returned function can remember a variable'], ['js-objects-arrays', 'objects, arrays and comparing them'], ['big-o-basics', 'why a `Map` looks things up quickly']],
    analogy: {
      title: 'the book of drawn dials',
      paras: [
        'Odile has a thick book next to her drawing table. When a customer asks for the lines of a dial for latitude 52° on 21 June, she first looks in the book. If the page is there, she copies it. If not, she does the trigonometry, draws the page and puts it in the book. The second customer with the same question waits only for her to find the page. The book is the cache, and the heading of each page is the key.',
        'The book has its own dangers. If she heads a page only "21 June" and forgets the town, a customer from another town gets the wrong dial. If she never throws pages away, the shelves fill. If she writes down "the time now" as a page, it is wrong one minute later. Writing the look-up is easy. Choosing the heading and the size of the book is the real work.'
      ]
    },
    figures: [
      {
        id: 'wrapper', viewBox: '0 0 720 250', title: 'A wrapper with a book inside',
        desc: 'A caller asks the memoised function for the noon shadow at latitude 52 on 21 June. The wrapper looks in its Map. On a hit, it returns the stored number 54.4 at once. On a miss, it calls the original function, stores the result under the key, and returns it. The Map lives in the closure, out of reach of the caller.',
        caption: 'The caller cannot tell a hit from a miss, except by the **time** it takes.',
        svg: `${B(10, 90, 130, 60, 'f-grey', ['caller', 'd-bold'], ['52, 21 June', S])}
          <rect class="f-none d-dash" x="186" y="26" width="300" height="196" rx="10"/>${T(336, 46, 'memoised function (closure)', 'd-dim d-mid d-small')}
          ${B(212, 76, 120, 60, 'f-blue', ['look up', 'd-bold'], ['the key', S])}${B(346, 76, 120, 60, 'f-yellow', ['Map', 'd-mono d-bold'], ['key → 54.4', M])}
          ${A('M140 108 H206')}${A('M334 90 H342', '-good')}
          ${B(560, 90, 150, 60, 'f-purple', ['original noon()', M], ['does the maths', S])}
          ${A('M270 136 V184 H600 V156', '-bad')}${T(420, 178, 'miss: call it, then store', 'd-bad d-small d-mid')}
          ${A('M250 76 V60 H76 V86', '-good')}${T(150, 52, 'hit: 54.4 cm', 'd-good d-small d-mid')}`
      },
      {
        id: 'keys', viewBox: '0 0 720 250', title: 'Two ways to build a key, and how each fails',
        desc: 'A table of four rows. The pair of texts a|b and c, and the pair a and b|c, both join with a vertical bar to the same key a|b|c, while JSON.stringify keeps them apart. The number 1 and the text 1 join to the same key, while JSON keeps them apart. Undefined and null are the same key under JSON and under join. The same settings object written with its properties in another order gives two different JSON keys, although they mean the same.',
        caption: 'Red means the key is **wrong**: two different inputs share it, or two equal inputs get two.',
        svg: `${T(12, 24, 'inputs', 'd-dim d-small')}${T(380, 24, 'join(&quot;|&quot;)', 'd-mono d-small d-mid')}${T(590, 24, 'JSON.stringify', 'd-mono d-small d-mid')}
          ${[['&quot;a|b&quot;,&quot;c&quot; and &quot;a&quot;,&quot;b|c&quot;', ['same key', 'f-red'], ['two keys', 'f-green']], ['1 and &quot;1&quot;', ['same key', 'f-red'], ['two keys', 'f-green']], ['[undefined] and [null]', ['same key', 'f-red'], ['same key', 'f-red']], ['{lat,stick} and {stick,lat}', ['useless: [object Object]', 'f-red'], ['two keys', 'f-red']]].map((r, i) => `${T(12, 68 + i * 52, r[0], 'd-mono d-small')}${B(280, 42 + i * 52, 200, 40, r[1][1], [r[1][0], 'd-small d-text'])}${B(496, 42 + i * 52, 188, 40, r[2][1], [r[2][0], 'd-small d-text'])}`).join('')}`
      },
      {
        id: 'promise', viewBox: '0 0 720 250', title: 'Two calls share one promise',
        desc: 'A time line. Call 1 for the tide data of a town misses and starts one request, and the promise is stored at once. Call 2 arrives before the answer and gets the same promise. When the request fails, both calls see the error and the entry is removed, so that call 3 starts a new request.',
        caption: 'Store the **promise**, not the answer. Remove it when it **fails**.',
        svg: `${[['call 1', 40], ['call 2', 100], ['call 3', 190]].map(([n, y]) => T(12, y + 5, n, 'd-bold')).join('')}
          ${B(90, 22, 110, 36, 'f-blue', ['miss', 'd-small d-text'])}${B(206, 22, 250, 36, 'f-yellow', ['request is running', 'd-small d-text'])}${B(462, 22, 120, 36, 'f-red', ['rejects', 'd-small d-text'])}
          ${B(250, 82, 206, 36, 'f-yellow', ['same promise', 'd-small d-text'])}${B(462, 82, 120, 36, 'f-red', ['same error', 'd-small d-text'])}
          ${T(522, 142, 'entry removed', 'd-warn d-small d-mid')}${A('M522 120 V128')}
          ${B(560, 172, 140, 36, 'f-blue', ['new request', 'd-small d-text'])}${T(150, 142, 'the promise is stored here', S + ' d-mid')}${A('M150 128 V62')}
          ${T(12, 236, 'time →', S)}`
      },
      {
        id: 'cost', viewBox: '0 0 720 250', title: 'What a noon shadow costs, to scale',
        desc: 'Bars drawn to scale, measured with Node 26.15.1 on one Apple M5 computer. Computing one noon shadow takes about 140 nanoseconds. A cache hit with a JSON.stringify key takes about 65, a hit with a joined text key about 37, and a miss, which computes, builds the key and stores, takes about 330.',
        caption: 'For work this small a hit saves little, and a **miss** costs more than **twice** the plain work.',
        svg: `${[['computed, no cache', 140, 'f-grey'], ['hit, JSON key', 65, 'f-green'], ['hit, text key', 37, 'f-green'], ['miss: compute and store', 330, 'f-red']].map(([n, v, k], i) => `${T(12, 40 + i * 46, n, 'd-small d-text')}${R(200, 24 + i * 46, v * 1.4, 24, k)}${T(210 + v * 1.4, 41 + i * 46, v + ' ns', 'd-small d-text')}`).join('')}${T(12, 232, 'one computer, one run of each kind: a guide to size, not a law', S)}`
      },
      {
        id: 'shared', viewBox: '0 0 720 240', title: 'One cache on the class, two dials',
        desc: 'Two dial objects: one for latitude 52 and one for latitude 50.5. Both use one cache that lives on the class and is keyed only by the date. The first dial stores 54.4 under 21 June. The second dial asks for 21 June, finds the entry, and receives 54.4 although its own answer is 51.1.',
        caption: 'The key forgot `this`. The second dial gets **the first dial\'s** answer.',
        svg: `${B(12, 24, 200, 60, 'f-blue', ['dial A, lat 52', 'd-bold'], ['own answer 54.4', S])}${B(12, 150, 200, 60, 'f-blue', ['dial B, lat 50.5', 'd-bold'], ['own answer 51.1', S])}
          ${B(300, 80, 190, 80, 'f-yellow', ['one Map', 'd-bold'], ['&quot;06-21&quot; → 54.4', M])}${A('M212 54 L296 98', '-good')}${A('M212 180 L296 142', '-bad')}
          ${B(560, 150, 148, 60, 'f-red', ['B gets 54.4', 'd-bold'], ['wrong', S])}${A('M490 142 L556 176', '-bad')}`
      }
    ],
    steppers: [{
      id: 'lru', viewBox: '0 0 720 172', title: 'A book with room for three pages',
      desc: 'Seven frames of a cache with room for three entries, the oldest on the left. It starts empty. 21 June, 21 December and 21 March each miss and are added. 21 June hits and moves to the newest end. 23 September misses, and 21 December, the oldest, is thrown out. 21 December misses again, and 21 March is thrown out.',
      svg: `<g class="step-frame" data-caption="Step 1: the cache is empty and has room for three dates. New and recently used entries go to the right.">${fr('max = 3', '', 'd-dim', [], '', 'nothing stored yet')}</g>
        <g class="step-frame" data-caption="Step 2: 21 June is asked for. It is not there, so the lines are computed and stored.">${fr('get("06-21")', 'miss', 'd-warn', [['06-21', 'f-yellow']], '', 'computed and stored')}</g>
        <g class="step-frame" data-caption="Step 3: 21 December and 21 March follow. Both are misses, and now the cache is full.">${fr('get("12-21") get("03-21")', 'miss, miss', 'd-warn', [['06-21', 'f-blue'], ['12-21', 'f-yellow'], ['03-21', 'f-yellow']], '', 'full: 3 of 3')}</g>
        <g class="step-frame" data-caption="Step 4: somebody asks for 21 June again. It is a hit. Nothing is computed, but the entry is about to be moved.">${fr('get("06-21")', 'hit', 'd-good', [['06-21', 'f-green'], ['12-21', 'f-blue'], ['03-21', 'f-blue']], '', 'found: no maths')}</g>
        <g class="step-frame" data-caption="Step 5: we delete the entry and set it again. In a Map this puts it at the newest end, so 12-21 is now the oldest.">${fr('delete, then set', 'moved', 'd-good', [['12-21', 'f-blue'], ['03-21', 'f-blue'], ['06-21', 'f-green']], '', 'a Map keeps the order in which keys were added')}</g>
        <g class="step-frame" data-caption="Step 6: 23 September is new. After storing it there are four entries, so the first one, 12-21, is removed.">${fr('get("09-23")', 'miss', 'd-warn', [['03-21', 'f-blue'], ['06-21', 'f-blue'], ['09-23', 'f-yellow']], '12-21', 'the first key of the Map is the least recently used')}</g>
        <g class="step-frame" data-caption="Step 7: 21 December is asked for again. It was thrown out, so it is computed again, and now 03-21 leaves. A limit trades some repeated work for bounded memory.">${fr('get("12-21")', 'miss again', 'd-bad', [['06-21', 'f-blue'], ['09-23', 'f-blue'], ['12-21', 'f-yellow']], '03-21', 'computed for the second time')}</g>`
    }],
    bigPicture: [
      'Memoising means: **remember an answer under a name, and use the name next time**. You write a function that takes another function and gives back a new one. The new one checks its book before it works.',
      { figure: 'wrapper' },
      'Everything that can go wrong follows from two sentences. The stored answer is right only if it depends on nothing except the key. And the book grows with every new key, until you stop it.'
    ],
    stepsIntro: ['Odile\'s page computes the length of the shadow of a stick 100 cm high. It does this for a town, given by its **latitude** (how far north of the equator), and a date. At noon on 21 June the shadow is **54.4 cm** at latitude 52 and **51.1 cm** at latitude 50.5. On 21 December, at latitude 52, it is **385.0 cm**. The page also draws the thirteen lines from 6 to 18 o\'clock, and for a printed calendar the lines of a whole year.'],
    steps: [
      {
        title: 'put a Map inside a closure',
        body: [
          'Start with one argument. `memoize` creates an empty `Map`, and returns a function that looks in that map first. The returned function still sees the map after `memoize` has finished. This is a **closure**, and it also means that nothing outside can read or change the cache by accident.',
          { table: { title: 'The smallest version, line by line', head: ['Line', 'What it does'], rows: [['`const cache = new Map()`', 'One book for this one memoised function'], ['`return function (arg) {`', 'A normal function, so that `this` can be passed on'], ['`if (cache.has(arg)) return cache.get(arg)`', 'Hit: answer at once'], ['`const result = fn.call(this, arg)`', 'Miss: run the real function'], ['`cache.set(arg, result); return result`', 'Store, then answer']], note: 'Use `has` to ask whether there is an entry. `get` alone cannot tell "not there" from "the answer is `undefined`".' } },
          'The last note is a classic mistake. A function that returns `undefined` for "no shadow, the sun has not risen" would be run again every time if you wrote `const hit = cache.get(arg); if (hit !== undefined) return hit`.',
          'Also notice what happens on an **error**. If `fn` throws, the line that stores is never reached. Nothing is cached, and the next call tries again.'
        ]
      },
      {
        title: 'choose the key with care',
        body: [
          'With one argument, the argument itself can be the key. A `Map` treats two values as the same key when they are equal in the sense of "same value, zero": `NaN` matches `NaN`, and `-0` matches `0`. Two different objects never match, even if they look alike.',
          'With two arguments, such as `noon(52, "2027-06-21")`, you need one key that stands for both. Beginners often reach for `args.join("|")`, or for `JSON.stringify(args)`. Both work for simple data, and both have holes.',
          { figure: 'keys' },
          'Joining with a separator breaks when the separator appears in the data, so that `("a|b", "c")` and `("a", "b|c")` collide. It also turns `undefined` and `null` into empty text, and every ordinary object into `[object Object]`.',
          { table: { title: 'What `JSON.stringify` does with awkward values', head: ['Value', 'In the key', 'Risk'], rows: [['Properties in another order', 'Other text', 'A needless miss'], ['`undefined` in an array', '`null`', 'Collides with `null`'], ['`undefined` as a property', 'Left out', '`{a: undefined}` is the key `{}`'], ['`NaN`, `Infinity`', '`null`', 'Collide with each other and with `null`'], ['`-0`', '`0`', 'Collides with `0`'], ['A function inside an array', '`null`', 'All functions look alike'], ['A `Map` or `Set`', '`{}`', 'All look empty'], ['A cycle or a `BigInt`', 'Throws `TypeError`', 'The call fails']], note: 'These results come from running `JSON.stringify` and reading MDN. A `Date` becomes its ISO text, which is usually fine.' } },
          'So the good answer is not "always JSON". It is: **write the key yourself, for the values you really have**. For Odile the key is the latitude and the date, as in `52|2027-06-21`. Latitude is a number and the date has a fixed form, so the bar cannot appear inside either.',
          'A function that builds the key is called a **resolver**. The library lodash has `_.memoize(func, resolver)`. Without a resolver it uses **only the first argument** as the key. So a lodash-memoised `add(1, 2)` followed by `add(1, 5)` answers `3` both times. The current version, 4.18.1, still does this.'
        ]
      },
      {
        title: 'handle objects: by identity, or level by level',
        body: [
          'Sometimes the argument is an object, such as a town `{ name, lat }`. You can key by the object itself, using a `Map`. The problem is that the map then **holds on** to every town it has ever seen, so the engine cannot free them.',
          'A `WeakMap` solves this. Its keys must be objects (or symbols that are not registered), and it does not keep them alive. When nothing else refers to a town, the town and its entry can be collected. You cannot list or count the entries of a `WeakMap`, so it cannot do LRU.',
          '**Identity** has two sides. Two objects with the same content are two keys, so `{ ...town }` misses. And if somebody changes the object in place, the key is still the same object, so you get the **old answer**. Change `town.lat` from 52 to 50.5 and the cache still says 54.4.',
          'For several arguments without any text key, use one `Map` per argument, nested inside each other. Latitude first, then date: nothing can collide.'
        ]
      },
      {
        title: 'pass on this, and put it in the key if it matters',
        body: [
          'A wrapper written as an arrow function has no `this` of its own. If you memoise a method that reads `this.lat`, the arrow loses it. So write the wrapper with `function`, and call the original with `fn.apply(this, args)`.',
          'Passing `this` on is only half. If the answer depends on `this`, the **key** must depend on it too. Suppose Odile has a class `Dial` with its latitude in `this.lat`, and one cache on the prototype keyed only by the date.',
          { figure: 'shared' },
          'The repair is to add `this.lat` to the key, or to make the cache in the constructor so that each dial has its own book.',
          'Dials share one method, so they share one cache. The general rule: **everything that changes the answer belongs in the key**. That includes hidden inputs such as a setting read from a global variable, the current language, or the person who is logged in.'
        ]
      },
      {
        title: 'stop the growth: a size limit and a time limit',
        body: [
          'A memoised function never forgets by itself. Every new input adds an entry. If visitors can type any latitude, the cache has no natural end. On a page that stays open for days, or on a server that runs for weeks, this is a **memory leak**.',
          'In one test, 100,000 different noon entries used about **9.4 MB**. One table with the lines of a whole year used about **340 KB**, so 100 such tables need around 34 MB.',
          'The usual answer is a maximum size. When the cache is full, throw out something. The usual choice is **least recently used**. A `Map` helps here because it remembers the **order in which keys were added**. On a hit, delete the entry and set it again. The first key of the map is then the oldest.',
          { stepper: 'lru' },
          'The other limit is time. Store next to each value the moment when it expires, and treat an old entry as a miss. A shadow for a given latitude and date never changes, so Odile does not need this. Prices, opening hours or weather do. A time limit does not bound memory: old entries stay until you ask for them again or the size limit removes them.'
        ]
      },
      {
        title: 'for async work, keep the promise',
        body: [
          'Suppose the page asks a server for the town\'s tide table, which takes a moment. If you cache the **answer**, then two calls made before it arrives both miss and both send a request. Cache the **promise** at once instead. An `async` function returns it immediately, so the second call finds it.',
          { figure: 'promise' },
          'The new danger is failure. A rejected promise is still a value in the map. Every later call gets the same rejection, even after the network is back. So when the promise rejects, **delete the entry**.',
          'One small detail: check that the entry you delete is still the one that failed. If the limit removed it, and a new attempt has been stored under the same key, you must not delete the new one. Lodash does none of this: its `_.memoize` keeps a rejected promise.'
        ]
      },
      {
        title: 'know when not to memoise',
        body: [
          'Only a **pure** function is safe. A function that reads the clock gives the same answer for ever once cached: `minutesUntilSunset()` would freeze at the first value. The same holds for `Math.random()`. A function with a **side effect** is worse: a memoised `sendOrder(order)` would send the first time and silently do nothing the second time.',
          'A cached **object or array** is shared by everybody who gets it. If one caller sorts the list of lines in place, the next caller receives the sorted list. Return a copy, or freeze the result with `Object.freeze` (which only freezes one level).',
          'Then there is cost. A cache hit is not free: you build the key, hash it and look it up. If the work is cheaper than that, you lose.',
          { figure: 'cost' },
          'For one noon shadow the computation took about 140 ns, and most of that was reading the date text. A hit with a `JSON.stringify` key took about 65 ns, so a hit saves some 75 ns. But a miss took about 330 ns. If most inputs are new, the cache **slows the page down** and fills memory too.',
          'A year table is a different story: about 830,000 ns to compute, and a few nanoseconds to fetch from the map. Here memoising is clearly worth it. So measure with real inputs, and count how often you actually get a hit.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What this has to do with React' },
      'React has its own tools. `useMemo(calculate, deps)` keeps a value between renders of **one component**, and compares the dependencies with `Object.is`. It remembers only the last value, not a whole book. `useCallback` does the same for a function. React says these are performance tools: in some cases it may throw the value away.',
      '**React Compiler** (version 1.0) adds this kind of memoisation at build time. The React documentation says it memoises components and hooks only, and that its cache is not shared between components. So a heavy plain function used in many places may still want a `memoize` of your own.'
    ],
    staffIntro: 'A stronger answer adds four points: where the cache lives, who can see it, how you know it helps, and how you test it.',
    staffPoints: [
      { title: 'Choose the lifetime on purpose', body: [
        'A `memoize` at the top of a module lives as long as the page or the process. A `useMemo` lives with one component. React has `cache` for Server Components, which forgets everything after each server request, and it also remembers **errors**.'
      ] },
      { title: 'A server cache is shared by everybody', body: [
        'In the browser a cache serves one person. On a server one process answers many people, so a module-level cache is **shared between visitors**. Shadow lines for a latitude are public, so sharing is fine.',
        { callout: { kind: 'warn', paras: ['A function that returns something about one person, such as `ordersFor(userId)`, must have the user in the key. A key that forgets it sends one customer the data of another.'] } },
        'Put a limit on it even then.'
      ] },
      { title: 'Count hits before you keep the cache', body: [
        'A cache that never hits is only memory and extra code. In development, count hits and misses and print the ratio.',
        'Ask also what a wrong answer would cost. A wrong sundial line is visible to a customer, a wrong price is money.'
      ] },
      { title: 'Test with a counter', body: [
        'The only way to see that a cache works is to count **real calls**. Wrap the function in a counter, call the memoised version, and check the number. Test one hit, one miss, the eviction order, the time limit and the failed promise.',
        'Make the clock a parameter, like `now` in the code below. Then a test can jump 1000 milliseconds without waiting.'
      ] }
    ],
    walks: [
      { label: 'memoize.js: the complete function', lang: 'js',
        code: `// memoize.js: several arguments, a size limit, a time to live, promises
export function memoize(fn, {
  key = first => first,        // like lodash: only the first argument
  max = Infinity,
  ttl = Infinity,              // milliseconds
  now = Date.now
} = {}) {
  const cache = new Map();

  function memoized(...args) {
    const k = key.apply(this, args);
    const hit = cache.get(k);
    if (hit && now() < hit.expires) {
      cache.delete(k);
      cache.set(k, hit);       // move to the newest end
      return hit.value;
    }
    const value = fn.apply(this, args);   // a throw stores nothing
    const entry = { value, expires: now() + ttl };
    cache.delete(k);
    cache.set(k, entry);
    if (cache.size > max) cache.delete(cache.keys().next().value);
    if (typeof value?.then === 'function') {
      value.then(undefined, () => {
        if (cache.get(k) === entry) cache.delete(k);
      });
    }
    return value;
  }

  memoized.cache = cache;
  return memoized;
}`,
        notes: [
          'Each entry is a small object `{ value, expires }`. So `hit` is an object even when the value is `undefined` or `0`, and the simple test `if (hit ...)` is safe.',
          '`delete` then `set` keeps the order right in two places: after a hit, and when an expired entry is replaced.',
          '`value.then(undefined, ...)` attaches a failure handler. The caller still receives the original promise and sees the error. A side effect: the engine then counts the rejection as handled.',
          '`memoized.cache` lets a test look at the entries, as lodash does.'
        ] },
      { label: 'keys.mjs: print what the keys really are', lang: 'js',
        code: `// keys.mjs: what two common ways of building a key really produce
const show = (label, ...args) =>
  console.log(label.padEnd(10), JSON.stringify(args), '|', args.join('|'));

show('order A', { lat: 52, stick: 100 });
show('order B', { stick: 100, lat: 52 });
show('undefined', undefined, null);
show('NaN', NaN, Infinity);
show('zeros', -0, 0);
show('types', 1, '1');
show('map', new Map([['lat', 52]]));
show('pipe 1', 'a|b', 'c');
show('pipe 2', 'a', 'b|c');

const loop = {};
loop.self = loop;
try { JSON.stringify(loop); } catch (error) { console.log(error.constructor.name); }`,
        notes: [
          'The run printed `[{"lat":52,"stick":100}]` for order A and `[{"stick":100,"lat":52}]` for order B. Same meaning, two keys. The join gave `[object Object]` for both, one key for any object.',
          '`undefined` with `null` printed `[null,null]`, and so did `NaN` with `Infinity`. `-0, 0` printed `[0,0]`.',
          '`pipe 1` and `pipe 2` both joined to `a|b|c`, while JSON kept them apart. `types` joined to `1|1`, again one key for two inputs.',
          'The last line printed `TypeError`: a structure that contains itself cannot become JSON.'
        ] },
      { label: 'many.mjs: nested maps and a WeakMap', lang: 'js',
        code: `// many.mjs: one Map level per argument, object keys, and this
import { noon } from './sundial.mjs';   // noon(latitude, date) gives centimetres

export function memoizeMany(fn) {
  const root = new Map();
  const RESULT = Symbol('result');
  return function (...args) {
    let node = root;
    for (const arg of args) {
      if (!node.has(arg)) node.set(arg, new Map());
      node = node.get(arg);
    }
    if (!node.has(RESULT)) node.set(RESULT, fn.apply(this, args));
    return node.get(RESULT);
  };
}

export function memoizeByObject(fn) {
  const cache = new WeakMap();
  return function (object) {
    if (!cache.has(object)) cache.set(object, fn.call(this, object));
    return cache.get(object);
  };
}

const town = { lat: 52 };
const june = memoizeByObject(t => noon(t.lat, '2027-06-21'));
console.log(june(town).toFixed(1));
town.lat = 50.5;                        // the object is changed in place
console.log(june(town).toFixed(1), june({ ...town }).toFixed(1));`,
        notes: [
          'In `memoizeMany`, a unique `Symbol` marks the slot for the result, so it can never clash with a real argument. It also stores `undefined` correctly, because it asks with `has`.',
          'The run printed `54.4` first. After the change it printed `54.4 51.1`: the old object still gives the old answer, and the copy, a new key, gives the new one.',
          'Do not memoise by identity an object that you mutate.',
          'The maps in `memoizeMany` grow without a limit. It is fine for a few values such as towns, and wrong for free text.'
        ] },
      { label: 'memoize.test.mjs: count the real calls', lang: 'js',
        code: `// memoize.test.mjs: count the real calls
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { memoize } from './memoize.js';

function counter(fn) {
  const spy = (...args) => { spy.calls++; return fn(...args); };
  spy.calls = 0;
  return spy;
}
const key = (a, b) => JSON.stringify([a, b]);

test('same input, one call, and undefined is cached too', () => {
  const work = counter(() => undefined);
  const m = memoize(work);
  m('a'); m('a');
  assert.equal(work.calls, 1);
});

test('the key uses both arguments', () => {
  const m = memoize((a, b) => a + b, { key });
  assert.equal(m(1, 2), 3);
  assert.equal(m(1, 3), 4);
});

test('the least recently used entry leaves first', () => {
  const work = counter(x => x);
  const m = memoize(work, { max: 2 });
  m('jun'); m('dec'); m('jun'); m('mar');   // dec must go
  assert.deepEqual([...m.cache.keys()], ['jun', 'mar']);
  assert.equal(work.calls, 3);
});

test('an entry expires', () => {
  let time = 0;
  const work = counter(x => x);
  const m = memoize(work, { ttl: 1000, now: () => time });
  m('a'); time = 999; m('a'); time = 1000; m('a');
  assert.equal(work.calls, 2);
});

test('two calls share a promise, a failure is dropped', async () => {
  const work = counter(async () => { throw new Error('offline'); });
  const m = memoize(work);
  const first = m('town'), second = m('town');
  assert.equal(first, second);
  await assert.rejects(first, /offline/);
  assert.equal(m.cache.size, 0);
  await assert.rejects(m('town'), /offline/);
  assert.equal(work.calls, 2);
});`,
        notes: [
          'All five tests passed with Node 26.15.1 (`node --test memoize.test.mjs`).',
          'The third test shows that the hit on `jun` protected it: `dec` was the oldest and left.',
          'At `time = 999` the entry is still good. At `1000` it is old, because the test is `now() < expires`.',
          'The last test checks that the two calls get the **same** promise object, and that after the failure a new call really runs the function again.'
        ] }
    ],
    demos: [
      {
        title: 'Can you make two questions share one key?',
        intro: 'Pick two inputs and a way of building the key. The function behind the cache is the honest one: it writes its inputs out as text, so you can see when the cache gives the wrong answer.',
        markup: `<div class="demo-controls"><label>Inputs <select class="kk-pair"><option value="sep">("a|b", "c") then ("a", "b|c")</option><option value="type">(1, 2) then ("1", 2)</option><option value="second">(52, "06-21") then (52, "12-21")</option><option value="nothing">(undefined) then (null)</option></select></label><label>Key <select class="kk-key"><option value="first">first argument only (lodash default)</option><option value="join">args.join("|")</option><option value="json">JSON.stringify(args)</option></select></label><button type="button" class="kk-run">Make both calls</button></div>
          <div class="demo-stage"><ol class="kk-log"></ol></div><p class="demo-readout kk-read" aria-live="polite"></p>`,
        css: '.kk-log{margin:0;padding-left:1.4em;font-family:ui-monospace,Menlo,monospace;font-size:.85em}.kk-log .is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .kk-log .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const pairs = { sep: [['a|b', 'c'], ['a', 'b|c']], type: [[1, 2], ['1', 2]], second: [[52, '06-21'], [52, '12-21']], nothing: [[undefined], [null]] };
          const keys = { first: a => a[0], join: a => a.join('|'), json: a => JSON.stringify(a) };
          const text = v => v === undefined ? 'undefined' : JSON.stringify(v);
          const work = a => a.map(text).join(' plus ');
          function run() {
            const cache = new Map(), key = keys[$('.kk-key').value];
            const rows = pairs[$('.kk-pair').value].map(args => {
              const k = key(args), hit = cache.has(k), honest = work(args);
              if (!hit) cache.set(k, honest);
              const got = cache.get(k);
              return { args, k, hit, got, wrong: got !== honest };
            });
            G.put($('.kk-log'), rows.map(r => G.el('li', { class: r.wrong ? 'is-bad' : null }, '(' + r.args.map(text).join(', ') + ')  key ' + text(r.k) + '  ' + (r.hit ? 'hit' : 'miss') + '  gets ' + r.got + (r.wrong ? '  (wrong)' : ''))));
            G.put($('.kk-read'), rows[1].wrong ? 'The two calls share a key, so the second gets the first one\'s answer.' : 'Two different keys: both answers are right.');
          }
          $('.kk-run').addEventListener('click', run);
          $('.kk-pair').addEventListener('change', run); $('.kk-key').addEventListener('change', run);
          run();
        },
        read: 'With the first pair, `join` shares a key and JSON does not. The second pair also fools `join`. The third pair fools only the first-argument key. With `(undefined)` and `(null)`, JSON shares a key, and so does `join`.'
      },
      {
        title: 'The book with limited room',
        intro: 'This cache holds the lines of a few dates. Ask for dates and watch the order: the oldest is on the left. A hit moves an entry to the right.',
        markup: `<div class="demo-controls"><label>Room <select class="bk-max"><option value="2">2 dates</option><option value="3" selected>3 dates</option><option value="4">4 dates</option></select></label><button type="button" class="bk-d" data-date="06-21">21 June</button><button type="button" class="bk-d" data-date="12-21">21 December</button><button type="button" class="bk-d" data-date="03-21">21 March</button><button type="button" class="bk-d" data-date="09-23">23 September</button><button type="button" class="bk-reset">Empty it</button></div>
          <div class="demo-stage"><ul class="bk-book" aria-label="Cache, oldest first"></ul><p class="bk-count"></p></div><p class="demo-readout bk-read" aria-live="polite"></p>`,
        css: '.bk-book{display:flex;gap:8px;flex-wrap:wrap;list-style:none;margin:0;padding:0;min-height:2.4em}.bk-book li{border:1px solid #7c9cff;border-radius:8px;padding:4px 10px}.bk-book li.is-new{background:rgba(124,156,255,.25)}:root[data-theme="light"] .bk-book li{border-color:#2f4bc0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const cache = new Map(); let hits = 0, misses = 0;
          function paint(msg, last) {
            G.put($('.bk-book'), [...cache.keys()].map(k => G.el('li', { class: k === last ? 'is-new' : null }, k)));
            G.put($('.bk-count'), 'hits ' + hits + ', misses ' + misses);
            G.put($('.bk-read'), msg);
          }
          function ask(date) {
            const max = Number($('.bk-max').value); let msg;
            if (cache.has(date)) { cache.delete(date); cache.set(date, true); hits++; msg = date + ' was stored: hit. It moves to the newest end.'; }
            else {
              misses++; cache.set(date, true); msg = date + ' was not stored: miss. Computed and stored.';
              if (cache.size > max) { const old = cache.keys().next().value; cache.delete(old); msg += ' ' + old + ' was thrown out.'; }
            }
            paint(msg, date);
          }
          function reset(msg) { cache.clear(); hits = 0; misses = 0; paint(msg); }
          root.querySelectorAll('.bk-d').forEach(b => b.addEventListener('click', () => ask(b.dataset.date)));
          $('.bk-reset').addEventListener('click', () => reset('Empty. Ask for a date.'));
          $('.bk-max').addEventListener('change', () => reset('New room size, so the book starts empty.'));
          reset('Ask for a date.');
        },
        read: 'With room for 3, ask 21 June, 21 December, 21 March and then 21 June again. Then ask 23 September: 21 December leaves, as in the stepper. With room for 2 and three dates in turn, every call is a miss.'
      }
    ],
    mistakes: [
      { wrong: 'I check `cache.get(key) !== undefined` to see if there is an answer.', right: 'An answer can be `undefined`. Use `cache.has(key)`, or store a wrapper object.' },
      { wrong: 'The default key uses all arguments, so `add(1, 2)` and `add(1, 5)` differ.', right: 'In lodash the default key is the first argument only. Pass a resolver.' },
      { wrong: '`JSON.stringify(args)` is a safe key for anything.', right: 'It loses `undefined`, `NaN` and `-0`, depends on property order and throws on cycles. Write the key for your data.' },
      { wrong: 'My cache is in a closure, so it cannot leak memory.', right: 'The closure keeps every entry alive as long as the function exists. Set a size limit, or use a `WeakMap` for object keys.' },
      { wrong: 'For async functions I store the result when it arrives.', right: 'Then calls made meanwhile all miss. Store the promise at once, and delete it if it rejects.' },
      { wrong: 'Memoising makes a function faster.', right: 'Only if the work costs more than the key and if inputs repeat. Otherwise it is slower and uses memory. Measure.' },
      { wrong: 'I memoise the function that reads the current time, because it is called often.', right: 'It would return the first time for ever. Memoise only pure functions.' }
    ],
    say: [
      'Memoising stores a function\'s result under a key, so the same input does not run the function again. I write a wrapper with a `Map` in a closure, check `has` first, and call the original with `this` and the arguments passed on.',
      'The key is the difficult part. For one primitive I use the value. For several I write a resolver for the data I have, because joining can collide and `JSON.stringify` depends on property order and loses some values. For one object I can use a `WeakMap`, as long as nobody mutates it.',
      'I bound the cache with a maximum size and least-recently-used eviction, which a `Map` gives me by deleting and re-adding on a hit, and I add a time to live if the data can go stale. For async functions I cache the promise and delete it when it rejects.',
      'I memoise only pure functions, and I watch for shared caches on a server, where the key must include the user. I measure hit rate and time, because for cheap work a miss costs more than it saves.'
    ],
    follow: [
      ['How would you memoise a recursive function such as Fibonacci?', 'The recursive calls must go through the memoised version. Write `const fib = memoize(n => n < 2 ? n : fib(n - 1) + fib(n - 2))`. Inside the arrow, the name `fib` already points to the wrapper. If you memoise a named function that calls itself by its own name, only the outer call is cached.'],
      ['Why not an object instead of a `Map`?', 'An object turns every key into text, so `1` and `"1"` are one entry, and names such as `__proto__` behave strangely. A `Map` takes any value as a key, knows its `size`, and keeps insertion order. That order is what makes a simple LRU possible.'],
      ['How is this different from `useMemo`?', '`useMemo` remembers one value for one component and compares dependencies with `Object.is`. A `memoize` function can remember many answers and can be shared. React may throw a `useMemo` value away, so the result must be safe to compute again.'],
      ['Should the cache be cleared when something changes?', 'If the answer depends on a setting that can change, either put the setting in the key, or clear the cache when it changes. Keys are safer, because nobody can forget to clear them. Clearing is needed when data is changed on a server, and then a data library that handles invalidation is often better.'],
      ['Can two different `memoize` calls share a cache?', 'Not in this version, because each call to `memoize` creates its own map. If you wrap the same function twice you get two books, and each misses on its own. Make one memoised function and import it where needed.']
    ],
    quiz: [
      ['`const m = memoize((a, b) => a * b)` with the default key. What does `m(2, 3); m(2, 10)` return?', '`6` both times. The key is only the first argument, `2`.'],
      ['The function returns `0` for some inputs and the code says `if (cache.get(k)) return cache.get(k)`. What goes wrong?', '`0` counts as false, so every such call runs the function again. Use `cache.has(k)`.'],
      ['Which two inputs share the `JSON.stringify` key `[null]`?', '`[undefined]` and `[null]`, and also `[NaN]` and `[Infinity]`.'],
      ['A memoised `tides(town)` returns a promise that rejected once because the network was down. What happens on the next call, without special code?', 'The same rejected promise is returned, although the network may be fine. Delete the entry on rejection.'],
      ['The cache has `max: 2` and holds `jun, dec`. You ask for `jun`, then `mar`. Which entries remain?', '`jun` and `mar`. The hit moved `jun` to the newest end, so `dec` left.'],
      ['`const rows = linesFor("06-21"); rows.reverse();` on a memoised function. Is this safe?', 'No. `reverse` changes the cached array itself. Copy it first, with `[...rows].reverse()` or `rows.toReversed()`.'],
      ['A computation takes 140 ns, a miss with the cache 330 ns, and every input is new. Is memoising a good idea?', 'No. Every call is a miss, so it is more than twice as slow and the memory only grows.']
    ],
    takeaways: [
      'Memoising stores answers under a key, in a `Map` kept by a closure.',
      'Ask with `has`, or wrap values, because `undefined`, `0` and `false` are real answers.',
      'Everything that changes the answer belongs in the key, including `this`.',
      'Joining and `JSON.stringify` can both give one key to two inputs.',
      'Without a limit a cache is a leak; a `Map` can do least recently used.',
      'Cache promises, and delete them when they reject.',
      'Memoise only pure functions, and do not change what comes out of the cache.',
      'Measure: a miss costs more than plain computing.'
    ],
    related: ['memo-usememo-usecallback', 'lru-cache', 'closures', 'debounce', 'zustand-cross-user-ssr-leak'],
    staff: [
      'Choose where the cache lives and how long, before writing the code.',
      'On a server, keys must include the user, and caches need a limit.',
      'Record the hit rate and the size, and remove a cache that does not help.',
      'Make the clock a parameter so that expiry can be tested.'
    ],
    sources: [
      ['MDN: Map', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'],
      ['MDN: WeakMap', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap'],
      ['MDN: JSON.stringify', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify'],
      ['Lodash documentation: memoize', 'https://lodash.com/docs/4.18.1#memoize'],
      ['React: useMemo', 'https://react.dev/reference/react/useMemo'],
      ['React: cache', 'https://react.dev/reference/react/cache'],
      ['React: React Compiler', 'https://react.dev/learn/react-compiler/introduction'],
      ['MDN: Memory management', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management']
    ],
    portal: {
      good: [
        'A closure over a `Map`, a key that covers everything that changes the answer, a size limit, and a promise cache that drops failures.',
        'Only pure functions, and a measurement: cheap work or new inputs make memoising slower.'
      ],
      code: { lang: 'js', tags: ['javascript', 'caching'], src: "function memoize(fn, key = first => first) {\n  const cache = new Map();\n  return function (...args) {\n    const k = key.apply(this, args);\n    if (!cache.has(k)) cache.set(k, fn.apply(this, args));\n    return cache.get(k);\n  };\n}" }
    }
  });
})();
