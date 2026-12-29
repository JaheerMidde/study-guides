(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('plugin-pipeline', {
    schema: 3,
    id: 'plugin-pipeline',
    track: 'lld',
    order: 6,
    level: 'Hard',
    title: 'Design a plugin or middleware pipeline',
    concepts: ['low-level design', 'extensibility', 'middleware', 'async'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a program so that others can plug something in, without one bad plugin bringing down everything.',
    ask: ['Who writes the plugins: your team, other teams, or strangers?', 'What may a plugin change?', 'Does the order matter?', 'What happens if one breaks or hangs?'],
    plain: 'You have a function that sends requests to the server. Then something is added: write a log. Sign in. Try again when something fails. Keep answers in the cache. After half a year the function has 300 lines, and four teams change it at the same time. Would it not be nicer if each of these things were a small **piece of its own** that one plugs in? That is possible, with about 20 lines. But then new questions arise: in which order? And what if one of the pieces is broken?',
    start: {
      know: 'You know functions that take functions, and what `await` does with an error.',
      need: 'The whole idea stands in one word: **`next`**. Each piece gets the request and a function `next`, which means "everything that comes after me". So it can do something beforehand, call `next`, and do something afterwards. Or not call it at all.'
    },
    words: [
      ['Pipeline', 'A row of stations through which something runs.'], ['Middleware', 'One such station.'], ['next', 'A function that runs all the following stations.'], ['compose', 'Makes one function out of a list of stations.'], ['Short circuit', 'A station answers by itself, and the rest does not run.'], ['Plugin', 'A piece that others deliver.'], ['Host', 'The program into which one plugs something.'], ['Topological sorting', 'Calculates an order from wishes such as "after X".'], ['Teardown', 'Tidying up when a plugin is taken out.'],
      ['Hook', 'A named place in the program at which plugins may do something.'],
      ['Waterfall, parallel, bail', 'Three ways to run several plugins at one hook.']
    ],
    big: [
      { figure: 'onion' },
      { ordered: ['What `next` can do.', 'Write `compose`.', 'The order is behaviour.', 'Calculate the order.', 'Bad plugins.', 'Who plugs in?'] }
    ],
    lesson: [
      {
        title: 'What next can do',
        body: [
          { word: ['Pipeline', 'A request runs through a row of stations to the server, and the answer comes back the same way.'] },
          { word: ['Middleware', 'Each station is a function with two parameters: the request, and'] },
          { word: ['next', 'a function that runs **everything after it** and hands back the answer. With this, four things are possible:'] },
          { lines: { title: 'Four kinds of stations', lang: 'js', rows: [
            ['async (req, next) => { const t = Date.now(); const res = await next(); print(Date.now() - t); return res; }', 'Something before **and** after: measure the time.'],
            ["async (req, next) => { req.headers.token = token(); return await next(); }", 'Change the request beforehand: sign in.'],
            ['async (req, next) => cache.get(req.url) ?? await next()', 'Perhaps not call `next` at all: cache.'],
            ['async (req, next) => { try { return await next(); } catch { return await next(); } }', 'Call it a second time: try again.']
          ] } },
          { word: ['Short circuit', 'In the third case the server is never asked. All stations behind it do not notice anything of the request.'] },
          { play: { id: 'four', title: 'Try it: before and after', wait: 200, js: "const time = async (req, next) => { console.log('time starts'); const res = await next(); console.log('time stops'); return res; };\nconst cache = async (req, next) => req.url === '/known' ? 'from the cache' : await next();\nconst server = async req => { console.log('   server is asked'); return 'answer to ' + req.url; };\nconst run = req => time(req, () => cache(req, () => server(req)));      // put together by hand\n(async () => { for (const url of ['/new', '/known']) console.log('->', await run({ url })); })();", task: 'What would change if the cache were on the outside and the time on the inside?' } },
          { think: { q: 'Why always `return await next()` and not only `next()`?', a: 'Without `return` the answer is lost. Without `await`, a `try` around it catches no errors, and "after" comes too early.' } }
        ]
      },
      {
        title: 'Write compose',
        body: [
          'By hand, this nesting becomes unreadable from the third station on. A function should do it from a list.',
          { word: ['compose', 'The trick is a small function `go(i)`: "run station number i". Its `next` is simply `go(i + 1)`:'] },
          { stepper: 'go' },
          { play: { id: 'compose', title: 'Try it: compose', wait: 200, js: "const compose = stations => (req, last) => {\n  const go = async i => i === stations.length ? last(req) : stations[i](req, () => go(i + 1));\n  return go(0);\n};\nconst say = name => async (req, next) => { console.log(name, 'in'); const r = await next(); console.log(name, 'out'); return r; };\ncompose([say('A'), say('B')])({ url: '/x' }, async () => { console.log('server'); return 42; }).then(r => console.log('answer', r));", task: 'What happens with an empty list `compose([])`?' } },
          'Two lines, and nothing more. Koa, Hono and many others have the same thing at their heart.',
          { think: { q: 'A station calls `next()` twice **at the same time**. Is this all right?', a: 'Hardly ever: the server would get two requests at the same moment. One after the other is all right, that is trying again. So report it if the first one is still running.' } }
        ]
      },
      {
        title: 'The order is behaviour',
        body: [
          'The same stations in another order do something different. An example: "sign in" puts a key into the request, "try again" repeats. The key has expired.',
          { table: { title: 'Outside or inside?', head: ['Order', 'What happens'], rows: [
            ['sign in, then try again', 'the key is fetched **once**. All three attempts use the same expired one'],
            ['try again, then sign in', 'with **each** attempt a fresh key is fetched. The second one succeeds']
          ] } },
          'The rule: what stands **outside** runs once. What stands **inside** runs with each attempt.',
          { play: { id: 'order', title: 'Try it: expired key', wait: 200, js: "const compose = s => (req, last) => { const go = async i => i === s.length ? last(req) : s[i](req, () => go(i + 1)); return go(0); };\nfunction world() {\n  let keys = 0;\n  return {\n    signIn: async (req, next) => { req.key = ++keys; return next(); },\n    again: async (req, next) => { for (let i = 1; ; i++) { try { return await next(); } catch (e) { console.log('  attempt', i, 'with key', req.key + ':', e.message); if (i === 3) return 'given up'; } } },\n    server: async req => { if (req.key < 2) throw new Error('401 expired'); return 'answer'; },\n  };\n}\n(async () => {\n  for (const names of [['signIn', 'again'], ['again', 'signIn']]) { const w = world(); console.log(names.join(', then ')); console.log(' ', await compose(names.map(n => w[n]))({}, w.server)); }\n})();", task: 'Where does \"measure the time\" belong: outside, so that all attempts together are measured, or inside?' } },
          { demo: 0 },
          { think: { q: 'The cache uses only the address as its key. What goes wrong when signed in?', a: 'Ravi gets the answer that Asha\'s request had fetched. The key must contain the person. This is a real gap in security, and not only a small mistake.' } }
        ]
      },
      {
        title: 'Not every place works like an onion',
        body: [
          '`compose` puts all stations around one request. But a build tool such as Vite or Rollup has dozens of places for plugins: "read a file", "change the code", "finished". Such a place is called a **hook**. Each needs another rule for how several answers become one:',
          { word: ['Hook', 'A named place in the program. The host says: "Now I am here. Does anybody want to do something?"'] },
          { word: ['Waterfall, parallel, bail', '**Waterfall:** each one gets the result of the one before. **Parallel:** all at once, nobody waits for another. **Bail:** ask one after the other, and the first answer ends it.'] },
          { table: { title: 'Which rule for which place?', head: ['Place', 'Rule', 'Why?'], rows: [
            ['change the code of a file', 'waterfall', 'each plugin works on what the last one has made'],
            ['"the build is finished"', 'parallel', 'everybody only wants to know it. The order does not matter.'],
            ['"where does this file lie?"', 'bail', 'the first who knows it is right. The others need not search.'],
            ['sending with sign-in and repeating', 'onion', 'something must happen before **and** after']
          ] } },
          { play: { id: 'hooks', title: 'Try it: three rules', task: 'Let `b` answer `null` at "resolve". Who is asked then?', js: "const plugins = [\n  { name: 'a', transform: c => c.replaceAll('  ', ' '), resolve: id => null,            done: async () => 'a: 120 files' },\n  { name: 'b', transform: c => c + ' // checked',       resolve: id => '/src/' + id,    done: async () => 'b: 34 kB' },\n  { name: 'c',                                          resolve: id => { console.log('c was asked'); return '/c/' + id; } },\n];\nconst having = hook => plugins.filter(p => p[hook]);           // only those that know this hook\n\nconst waterfall = (hook, value) => having(hook).reduce((v, p) => p[hook](v) ?? v, value);   // nothing returned: keep the old one\nconst bail = (hook, ...args) => { for (const p of having(hook)) { const r = p[hook](...args); if (r != null) return r; } return null; };\nconst parallel = async (hook, ...args) => (await Promise.allSettled(having(hook).map(p => p[hook](...args)))).map(r => r.value ?? r.reason);\n\nconsole.log(waterfall('transform', 'const  x  = 1'));\nconsole.log(bail('resolve', 'app.js'));\nparallel('done').then(r => console.log(r));" } },
          'Look at two details. In the waterfall `?? v` stands: if a plugin forgets to return something, the old value goes on. Without it, the next one would get `undefined`. That is the most frequent mistake when writing plugins.',
          'And in parallel `allSettled` and not `all`: if one of them fails, the others should finish nevertheless.',
          "You find these names in the documentation of Rollup and Vite, and in webpack's library Tapable. If you are asked \"How does a Vite plugin work?\", you can now answer: an object with a name and functions for certain hooks. For each hook it is fixed whether it is a waterfall, bail or parallel.",
          { think: { q: 'Why is "change the code" not run in parallel? It would be faster.', a: 'Two plugins would each change the **original**. Which of the two results counts? One change would be lost. Only different files can run in parallel.' } }
        ]
      },
      {
        title: 'Calculate the order',
        body: [
          'With four stations one writes the list by hand. With 15 from five teams nobody knows any more why "sign in" is in place seven. Numbers do not help: soon somebody writes 7.5.',
          { word: ['Topological sorting', 'So each one says only its **wish**: "after `retry`". And a program calculates an order from them that satisfies all.'] },
          { play: { id: 'sort', title: 'Try it: from wishes to an order', js: "function sort(list) {\n  const byName = new Map(list.map(p => [p.name, p])), out = [], state = new Map();\n  function visit(p, way) {\n    if (state.get(p) === 'done') return;\n    if (state.get(p) === 'busy') throw new Error('circle: ' + [...way, p.name].join(' -> '));\n    state.set(p, 'busy');\n    for (const n of p.after ?? []) {\n      if (!byName.has(n)) throw new Error(p.name + ' wants to stand after ' + n + ', but this does not exist');\n      visit(byName.get(n), [...way, p.name]);\n    }\n    state.set(p, 'done'); out.push(p.name);\n  }\n  list.forEach(p => visit(p, []));\n  return out;\n}\nconsole.log(sort([{ name: 'signIn', after: ['retry'] }, { name: 'retry', after: ['log'] }, { name: 'log' }]));\nfor (const bad of [[{ name: 'a', after: ['b'] }, { name: 'b', after: ['a'] }], [{ name: 'a', after: ['x'] }]]) try { sort(bad); } catch (e) { console.log(e.message); }", task: 'Why report a circle when **starting** and not only when a request comes?' } },
          { think: { q: 'Two plugins have no wish at all with regard to each other. Which one comes first?', a: 'Then it should not matter, but the result must be the **same** each time. So keep the order in which they were registered.' } }
        ]
      },
      {
        title: 'Bad plugins',
        body: [
          { word: ['Plugin', 'Now the pieces come from others, with a name and functions for beginning and ending.'] },
          { word: ['Host', 'Your program is the host. It has to stand it if a guest behaves badly:'] },
          { table: { title: 'What can happen', head: ['The plugin', 'The host'], rows: [
            ['throws an error when starting', 'leave it out, write down its name'],
            ['never gets ready', 'a time limit, then leave it out'],
            ['is **necessary** and does not start', 'stop everything, with a clear message'],
            ['has left timers and listeners behind', 'have `close` called when taking it out']
          ] } },
          { word: ['Teardown', 'When closing, go **backwards**: whoever came last goes first. For the later ones may still need the earlier ones.'] },
          { play: { id: 'host', title: 'Try it: a patient host', wait: 500, js: "const limit = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('not ready after ' + ms + ' ms')), ms))]);\nasync function start(plugins) {\n  const running = [];\n  for (const p of plugins) {\n    try { await limit(Promise.resolve().then(() => p.open()), 60); running.push(p); console.log('runs:    ', p.name); }\n    catch (e) { if (p.required) throw new Error(p.name + ' is necessary: ' + e.message); console.log('left out:', p.name, '(' + e.message + ')'); }\n  }\n  return async () => { for (const p of running.reverse()) { await p.close?.(); console.log('closed:  ', p.name); } };\n}\n(async () => {\n  const stop = await start([\n    { name: 'log', open() {} }, { name: 'broken', open() { throw new Error('typing mistake'); } },\n    { name: 'slow', open: () => new Promise(() => {}) }, { name: 'cache', open() {} },\n  ]);\n  await stop();\n})();", task: 'Give \"slow\" the field `required: true`. What happens now?' } },
          { think: { q: '"slow" becomes ready after all, after two seconds. What must one not forget?', a: 'It has already been left out. So call its `close`, or its timers run on without anybody knowing it.' } }
        ]
      },
      {
        title: 'Who plugs in?',
        body: [
          'How much of all this do you need? That depends on a single question, and it should be your **first** one in the interview:',
          { table: { title: 'Three cases', head: ['Who writes them', 'What you need'], rows: [
            ['your own team', 'a list of functions and `compose`. That is all'],
            ['other teams in the company', 'names, wishes for the order, time limits, a small interface'],
            ['strangers', 'a **wall**: an iframe on another domain, or a worker. Never in your own page']
          ] } },
          'A plugin in the same page can do everything that you can do. No `try` helps against that.',
          'And give plugins only a small `api`: `addButton`, `onSave`. Not the whole program. Whatever is in there you have to support for years.',
          { demo: 1 },
          { think: { q: 'When should you build **no** plugin system at all?', a: 'If there is only one case, or if you do not yet know the second and third one. Then an `if` is more honest. A wrong interface is worse than none.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Loading only when needed', body: [
        'Name, wishes and "when" are small and always there. The code itself comes with `import()` when it is needed. So the order can be calculated without loading anything.'
      ] },
      { title: 'Several want to change the same thing', body: [
        'Do not let them write into the same variable. Collect suggestions, and the host decides by a rule that is written down, for example: "the last one in the order wins".'
      ] },
      { title: 'Events or a pipeline?', body: [
        'If others only want to **know** that something happened, an event is enough. A pipeline is needed if they want to change something, hold it up or answer themselves.'
      ] },
      { title: 'Finding the slow one', body: [
        'Measure in `compose` for each station the time without the time of `next`. Then a list says: "sign in 3 ms, translate 180 ms".'
      ] }
    ],
    walk: [
      'The heart, with the checks from step 2:',
      { code: { label: 'compose.js', lang: 'js', src: "// stations: [{ name, run: async (req, next) => answer }]\nexport const compose = stations => (req, last) => {\n  const go = async i => {\n    if (i === stations.length) return last(req);\n    const { name, run } = stations[i];\n    let running = false;\n    const next = async () => {\n      if (running) throw new Error(`${name}: next() twice at the same time`);\n      running = true;\n      try { return await go(i + 1); } finally { running = false; }      // once more afterwards is all right\n    };\n    const answer = await run(req, next);\n    if (running) throw new Error(`${name}: did not wait for next()`);\n    return answer;\n  };\n  return go(0);\n};" } },
      'And the host around it:',
      { code: { label: 'host.js', lang: 'js', src: "export function sort(list) {\n  const byName = new Map(list.map(p => [p.name, p])), out = [], state = new Map();\n  const visit = (p, way) => {\n    if (state.get(p) === 'done') return;\n    if (state.get(p) === 'busy') throw new Error(`Circle: ${[...way, p.name].join(' -> ')}`);\n    state.set(p, 'busy');\n    for (const n of p.after ?? []) {\n      if (!byName.has(n)) throw new Error(`${p.name} wants to stand after ${n}, which does not exist`);\n      visit(byName.get(n), [...way, p.name]);\n    }\n    state.set(p, 'done');\n    out.push(p);\n  };\n  list.forEach(p => visit(p, []));\n  return out;\n}\n\nexport async function createHost(plugins, { api = {}, limit = 2000, print = console.warn } = {}) {\n  const running = [];\n  for (const p of sort(plugins)) {\n    let late = false, timer;\n    const opening = Promise.resolve().then(() => p.open?.(api));\n    opening.then(() => { if (late) p.close?.(); }, () => {});               // too late: tidy up at once\n    try {\n      await Promise.race([opening, new Promise((_, no) => { timer = setTimeout(() => { late = true; no(new Error(`not ready after ${limit} ms`)); }, limit); })]);\n      running.push(p);\n    } catch (error) {\n      if (p.required) { await closeAll(running, print); throw new Error(`${p.name} is necessary: ${error.message}`); }\n      print(`Left out: ${p.name} (${error.message})`);\n    } finally { clearTimeout(timer); }\n  }\n  const off = new Set();\n  return {\n    names: () => running.filter(p => !off.has(p)).map(p => p.name),\n    run: (req, last) => compose(running.filter(p => p.run && !off.has(p)))(req, last),\n    async remove(name) {                                                    // while everything is running\n      const p = running.find(p => p.name === name && !off.has(p));\n      if (p) { off.add(p); await closeAll([p], print); }\n    },\n    close: () => closeAll(running.filter(p => !off.has(p) && off.add(p)), print),\n  };\n}\n\nasync function closeAll(list, print) {\n  for (const p of [...list].reverse()) {                                    // backwards\n    try { await p.close?.(); } catch (error) { print(`${p.name} did not close: ${error.message}`); }\n  }\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['() => go(i + 1)', 'The whole secret of `next`.'],
        ['if (late) p.close?.()', 'Whoever comes too late is let out again politely.'],
        ['reverse()', 'Close backwards.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Sign in on the outside, try again on the inside.', right: 'What has to be new with each attempt stands further inside.' },
      { wrong: 'Forgetting `return await` before `next()`.', right: 'Otherwise the answer or the error is lost.' },
      { wrong: 'A cache with only the address as its key.', right: 'Person and address.' },
      { wrong: 'The order by numbers.', right: 'Wishes by name, and calculate.' },
      { wrong: 'Handing over the whole program to plugins.', right: 'A small `api`. Everything in it stays for years.' },
      { wrong: 'Running all plugins in parallel although each changes the same value.', right: 'Then changes are lost. Take a waterfall: each one gets the result of the one before.' }
    ],
    say: [
      'First I ask who writes the plugins. For my own team a list of functions is enough, for other teams I need names, time limits and a small interface, and for strangers a wall such as an iframe.',
      'The core is `compose`: each station gets the request and `next`, which runs everything after it. So it can act before and after, answer by itself, or repeat.',
      'The order is part of the behaviour: what stands outside runs once, what stands inside runs with each attempt. So each station names its wishes, and I sort topologically. Circles are reported when starting.',
      'The host starts plugins with a time limit, leaves out bad ones by name, stops if a necessary one is missing, and closes backwards.'
    ],
    follow: [
      ['How do you add a time limit for the whole request?', 'As a station on the very outside: with an `AbortSignal` in the request that all the others pass on. After the limit it aborts and answers with an error.'],
      ['How does this differ from Redux middleware?', 'The same idea with `next`. But there `next` answers at once, while here one waits. So here one can repeat, and there one cannot.'],
      ['How do you test that the order stays right?', 'Not the list, but the behaviour: "with an expired key the second attempt succeeds". Then you may change the list, and the test still says whether it works.'],
      ['How does the interface change later without breaking plugins?', 'Only add. Give the `api` a version, and let each plugin say which one it needs. Remove something only when nobody uses it any more.'],
      ['Which kinds of hooks do you know?', 'Waterfall: the value is passed on. Parallel: everybody at once. Bail: the first answer counts. And the onion with `next` if something happens before and after.'],
      ['How does a Vite plugin work?', 'It is an object with a name and functions such as `resolveId` and `transform`. The first one is "bail", the second one a waterfall.']
    ],
    quiz: [
      ['What does `next` do?', 'It runs all the following stations and hands back the answer.'],
      ['What is a short circuit?', 'A station answers by itself, and the rest does not run.'],
      ['What runs with each attempt?', 'What stands inside "try again".'],
      ['Why wishes instead of numbers?', 'So one can calculate the order, and sees why it is like that.'],
      ['In which order does one close?', 'Backwards.'],
      ['What do you need for strangers?', 'A wall, such as an iframe or a worker.'],
      ['A plugin in a waterfall returns nothing. What should the host do?', 'Pass on the old value.']
    ],
    takeaways: [
      '`next` is everything after me.',
      'compose is two lines.',
      'Outside once, inside each time.',
      'A guest must not bring down the house.',
      'Strangers get a room of their own.'
    ],
    figures: [
      {
        id: 'onion', viewBox: '0 0 360 180', title: 'Each station lies around the next',
        desc: 'Nested boxes log retry sign in server.',
        caption: 'The request goes from the outside inwards, the answer from the inside outwards.',
        svg: `<rect class="f-grey" x="40" y="8" width="312" height="164" rx="10"/><rect class="f-yellow" x="104" y="34" width="238" height="128" rx="10"/><rect class="f-blue" x="178" y="58" width="154" height="94" rx="10"/>${B(244, 80, 78, 54, 'f-green', 'server')}${T(72, 28, 'log', 'd-bold d-mid')}${T(144, 54, 'try again', 'd-bold d-mid')}${T(222, 76, 'sign in', 'd-bold d-mid')}${A('M4 98 H238')}${A('M238 120 H4')}`
      }
    ],
    steppers: [
      {
        id: 'go', viewBox: '0 0 360 130', title: 'go(0), go(1), go(2)',
        desc: 'go through stations then back.',
        svg: frames([[0, 1, 'go(0) runs the first station. It calls next().'], [1, 1, 'next() is go(1): the second station runs. The first one is waiting.'], [2, 1, 'go(2): the list is at its end, so the server is asked.'], [1, 0, 'The answer comes. The second station goes on after its next().'], [0, 0, 'And the first one, too. Everything is finished.']].map(([n, fwd, t]) => [t, `${['A', 'B', 'server'].map((x, i) => B(10 + i * 120, 34, 100, 52, i === n ? 'f-green' : i < n ? 'f-yellow' : 'f-grey', x, i === n ? 'runs' : i < n ? 'is waiting' : fwd ? 'not yet' : 'finished')).join('')}${T(180, 116, fwd ? 'there' : 'back', 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Change the order',
        intro: 'The key has expired, and the server is unavailable for the first attempt. Move the stations.',
        markup: `<div class="demo-controls"><label>Outside <select class="co-a"><option value="0">sign in</option><option value="1" selected>try again</option></select></label><button type="button" class="co-g">Send the request</button></div><div class="demo-stage"><ol class="co-l"></ol></div><p class="demo-readout co-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          async function run() { const out = []; let keys = 0; const sign = async (r, n) => { r.key = ++keys; out.push('sign in: key ' + r.key); return n(); }, again = async (r, n) => { for (let i = 1; i <= 3; i++) { try { return await n(); } catch (e) { out.push('attempt ' + i + ': ' + e.message); } } return null; }; const list = $('.co-a').value === '0' ? [sign, again] : [again, sign]; const go = async (i, r) => i === 2 ? (() => { if (r.key < 2) throw new Error('key ' + r.key + ' has expired'); return 'answer'; })() : list[i](r, () => go(i + 1, r)); const a = await go(0, {}); out.push(a ? 'the answer is there' : 'given up'); $('.co-l').replaceChildren(...out.map(x => { const li = document.createElement('li'); li.textContent = x; return li; })); G.put($('.co-r'), a ? 'A fresh key was fetched for the second attempt.' : 'Three times the same expired key.'); }
          $('.co-g').addEventListener('click', run); $('.co-a').addEventListener('change', run); run();
        },
        read: 'The same two stations. Only the order is different.'
      },
      {
        title: 'What do you need here?',
        intro: 'Choose the simplest thing that is enough.',
        markup: `<div class="demo-stage"><b class="wh2-q"></b></div><div class="demo-controls"><button type="button" data-a="0">An ordinary function</button><button type="button" data-a="1">A list with compose</button><button type="button" data-a="2">Plugins with a host</button><button type="button" data-a="3">A wall (iframe)</button><button type="button" class="wh2-n">Next</button></div><p class="demo-readout wh2-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['an ordinary function', 'a list with compose', 'plugins with a host', 'a wall']; const Q = [['Requests: log, sign in, try again. All from your team.', 1, 'Three functions in a list. Nobody needs names and time limits.'], ['Anybody on the internet can offer extensions for your editor.', 3, 'Foreign code must not get into your page.'], ['One single place formats the date differently.', 0, 'An if. No system for one case.'], ['Six teams deliver panels for the internal dashboard.', 2, 'Names, an order, time limits, and one broken panel must not disturb the others.']]; let at = 0;
          const draw = () => { G.put($('.wh2-q'), Q[at][0]); G.put($('.wh2-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wh2-r'), (+b.dataset.a === a ? 'Right. ' : 'Better ' + N[a] + '. ') + w); });
          $('.wh2-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Always begin with the smallest. Going up is easy, going back hardly ever.'
      }
    ],
    prereqs: [['event-emitter', 'the simplest form of "others can take part"'], ['redux-middleware', 'the same form with next, without waiting'], ['async-errors-boundaries', 'what await does with an error']],
    related: ['redux-middleware', 'event-emitter', 'dependency-injection', 'frontend-api-client', 'solid-patterns'],
    staff: [
      'Keep the api small and give it a version. It stays for years.',
      'Measure the own time of each plugin, without the time in next.',
      'An api object is not a wall. Strangers go into an iframe or a worker.',
      'Give authors a false host for testing.'
    ],
    sources: [
      ['Koa: cascading middleware', 'https://koajs.com/'],
      ['Vite: Plugin API', 'https://vite.dev/guide/api-plugin'],
      ['webpack: Plugins', 'https://webpack.js.org/concepts/plugins/'],
      ['MDN: Promise.race()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race'],
      ['MDN: 401 Unauthorized', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/401'],
      ['MDN: 503 Service Unavailable', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503'],
      ['MDN: the iframe element and sandbox', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe']
    ],
    portal: {
      good: ['`compose`: each station is `run(req, next)`, and `next` runs everything after it. Before and after (log), not at all (cache), again (retry). `next` again **one after the other** yes, **at the same time** no. The order is behaviour: **outside runs once, inside with each attempt**, so "sign in" stands inside "try again".', 'The order comes from wishes (`after: ["retry"]`), topologically sorted, with circles and missing names reported when starting. Host: a small `api`, a time limit, leave out bad ones by name, `required` stops everything, **close backwards** (latecomers too). Cache key = person and address. Code by strangers goes into an iframe or a worker.'],
      code: { lang: 'js', tags: ['lld', 'middleware', 'plugin', 'compose'], src: "export const compose = stations => (req, last) => {\n  const go = async i => {\n    if (i === stations.length) return last(req);\n    const { name, run } = stations[i];\n    let running = false;\n    const next = async () => {\n      if (running) throw new Error(`${name}: next() twice at the same time`);\n      running = true;\n      try { return await go(i + 1); } finally { running = false; }   // again afterwards is all right\n    };\n    const answer = await run(req, next);\n    if (running) throw new Error(`${name}: did not wait for next()`);\n    return answer;\n  };\n  return go(0);\n};\n\nconst send = compose([log, retry, signIn]);      // outside once, inside with each attempt" }
    }
  });
})();
