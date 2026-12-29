(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-fault-isolation-degradation', {
    schema: 3,
    id: 'mfe-fault-isolation-degradation',
    track: 'design',
    order: 26,
    level: 'Hard',
    title: 'Keep the page usable when a remote is down, slow, or half-deployed',
    concepts: ['microfrontends', 'reliability', 'performance', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a page of several parts that stays usable if one of them is slow, broken or half-released.',
    ask: ['Which parts are needed, and which are only nice?', 'Is the page put together on the server or in the browser?', 'What does the visitor see instead of a broken part?', 'How do we notice it?'],
    plain: 'A product page is put together from six parts of six teams. The part "also bought" hangs. Nobody needs it, but the whole page waits for it: eight seconds white, and nobody can buy. With six parts, something is always broken somewhere. The question is not how to prevent this. The question is: **can people still buy?**',
    start: {
      know: 'You know error boundaries and `Suspense` in React.',
      need: 'Sort the parts first: **needed**, **helpful**, **extra**. What is needed is never loaded as a foreign part. All others get a time limit, a wall around them, and a plan for what stands there if they fail.'
    },
    words: [
      ['Remote', 'A part of the page that comes from another team.'], ['Critical', 'Without it the page is of no use.'], ['Time limit', 'After this time one goes on without the part.'], ['Streaming', 'The server sends the page piece by piece.'], ['Circuit breaker', 'After several failures it does not even ask for a while.'], ['Fallback', 'What stands there instead.'], ['Error boundary', 'Catches errors while drawing in React.'], ['Half-released', 'Some files are new, others are still missing.'], ['Kill switch', 'Turn a part off without a release.']
    ],
    big: [
      { figure: 'sort' },
      { ordered: ['Sort the parts.', 'A time limit on the server.', 'The circuit breaker.', 'A wall around each part.', '"Try again" that really tries.', 'Notice it, and practise.'] }
    ],
    lesson: [
      {
        title: 'Sort the parts',
        body: [
          { word: ['Critical', 'What must work, no matter what happens? Decide this with the business and not alone:'] },
          { table: { title: 'A product page', head: ['Part', 'Kind', 'If it fails'], rows: [
            ['name, price, "Buy"', 'needed', 'must not fail'],
            ['delivery date', 'helpful', 'the last known answer, or a sentence'],
            ['reviews', 'helpful', '"cannot be shown right now", try again'],
            ['also bought', 'extra', 'simply not there']
          ] } },
          { word: ['Remote', 'Whatever is needed is **not** loaded as a foreign part. It is built into the page, and is in the first piece of HTML. "Buy" is a normal `<form>` that even works before the JavaScript has arrived.'] },
          { play: { id: 'chance', title: 'Try it: how often is all well?', js: "const works = 0.995;                                  // each part works 99.5 % of the time\nfor (const n of [1, 3, 6, 12]) console.log(n + ' parts, all needed:', (works ** n * 100).toFixed(1) + ' % of visits are fine');\nconsole.log('6 parts, one needed:', works * 100 + ' %');", task: 'How many minutes per month is 3 percent?' } },
          { think: { q: 'The team of the reviews says: "Ours is needed too." What do you ask?', a: '"Can somebody buy without it?" If yes, it is helpful. This is no judgement on its value.' } }
        ]
      },
      {
        title: 'A time limit on the server',
        body: [
          { word: ['Streaming', 'With `Suspense`, the server sends the finished parts at once and the slow ones later. That sounds as if everything were solved.'] },
          { word: ['Time limit', 'But the answer stays **open** until the last part has arrived. If one never answers, the page never ends. So each part needs a limit, for example 800 ms:'] },
          { stepper: 'wait' },
          { play: { id: 'limit', title: 'Try it: with a limit', wait: 500, js: "const after = (ms, v) => new Promise(ok => setTimeout(() => ok(v), ms));\nconst parts = { delivery: () => after(60, 'Tuesday'), reviews: () => after(5000, '4.5'), also: async () => { throw new Error('500'); } };\n\nasync function part(name, limit = 200) {\n  try {\n    const late = after(limit).then(() => { throw new Error('too slow'); });\n    return { name, state: 'fresh', data: await Promise.race([parts[name](), late]) };\n  } catch (e) { return { name, state: 'missing', why: e.message }; }       // never throws\n}\nconst t0 = Date.now();\nPromise.all(Object.keys(parts).map(n => part(n))).then(all => {\n  all.forEach(p => console.log(JSON.stringify(p)));\n  console.log('page finished after less than 300 ms:', Date.now() - t0 < 300);\n});", task: 'Why does the function `part` never throw, but always return something?' } },
          { think: { q: 'How long should the limit be?', a: 'Look at how long 99 of 100 answers take, and add a little. Shorter ones hit healthy answers, longer ones make everybody wait.' } }
        ]
      },
      {
        title: 'The circuit breaker',
        body: [
          'A part is down for ten minutes. With the limit, each visitor waits 800 ms for nothing. And the broken service gets thousands of requests while it is trying to get up again.',
          { word: ['Circuit breaker', 'Like the fuse in the house: after three failures in a row it opens. For 30 seconds nobody asks at all. Then **one** may try. If it works, it closes again.'] },
          { play: { id: 'fuse', title: 'Try it: ask or not', js: "function createFuse({ fails = 3, pause = 30 } = {}) {\n  let bad = 0, openUntil = 0;\n  return {\n    mayAsk(now) { if (bad < fails) return true; if (now < openUntil) return false; openUntil = now + pause; return true; },\n    worked() { bad = 0; },\n    failed(now) { if (++bad >= fails) openUntil = now + pause; },\n  };\n}\nconst fuse = createFuse();\nconst down = t => t < 70;                                 // the service is down until second 70\nlet asked = 0;\nfor (let t = 0; t < 120; t += 5) {\n  if (!fuse.mayAsk(t)) continue;\n  asked++;\n  down(t) ? fuse.failed(t) : fuse.worked();\n  if (t < 80) console.log('second', t, down(t) ? 'failed' : 'works again');\n}\nconsole.log('asked', asked, 'times instead of 24');", task: 'With a pause of 5 seconds: what gets better, what gets worse?' } },
          { word: ['Fallback', 'What do you show in the meantime? Best is the **last good answer**, if it is not too old: "4.5 stars" from an hour ago is right. A price from an hour ago is not.'] },
          { think: { q: 'With twenty servers, each one has a fuse of its own. Is that bad?', a: 'No. Each one learns it after three failures. That is simple and good enough. A shared one would be one more thing that can fail.' } }
        ]
      },
      {
        title: 'Keep the last good answer',
        body: [
          "\"Delivery date: cannot be shown.\" That is honest but of little help. Yesterday's answer would often be better than none. When may one show it?",
          { table: { title: 'Old, but useful?', head: ['Data', 'At most how old?', 'How do you show it?'], rows: [
            ['reviews, description', 'a day', 'without a remark'],
            ['delivery date', 'an hour', '"usually tomorrow"'],
            ['stock', 'a minute', '"probably available", and check when ordering'],
            ['price', 'not at all', 'the order would be wrong. Better no "Buy" button.']
          ] } },
          'So the answer to "what if it fails?" is not a question of technology but of the subject. Ask the owner of the data: "What happens if somebody sees a value from an hour ago?"',
          { play: { id: 'stale', title: 'Try it: fresh, old or nothing', task: 'Let 200 minutes go by. What does each of the three say?', js: "let now = 0, down = false;\nconst kept = new Map();\nasync function ask(name, fetchIt, maxAge) {\n  try {\n    const value = await fetchIt();\n    kept.set(name, { value, at: now });\n    return { state: 'fresh', value };\n  } catch {\n    const old = kept.get(name);\n    if (old && now - old.at <= maxAge) return { state: `old, ${now - old.at} min`, value: old.value };\n    return { state: 'missing' };\n  }\n}\nconst service = value => async () => { if (down) throw new Error('down'); return value; };\nconst round = async () => [await ask('reviews', service('4.6 stars'), 1440), await ask('delivery', service('tomorrow'), 60), await ask('price', service('₹900'), 0)];\n(async () => {\n  console.log(await round());\n  down = true; now = 30;\n  console.log(await round());\n  now = 90;\n  console.log(await round());\n})();" } },
          'A CDN can do the same for whole answers, without any code: `Cache-Control: max-age=60, stale-if-error=86400`. This means: fresh for a minute, and if the server fails, you may give out the old one for a day.',
          { think: { q: 'Why must an old answer always carry its age?', a: 'So that the page can decide what it says, and so that your measurement does not count "old" as "fresh". Otherwise nobody notices that the service has been down since yesterday.' } }
        ]
      },
      {
        title: 'A wall around each part',
        body: [
          { word: ['Error boundary', 'If a part crashes in the browser while drawing, React takes away the **whole** page. Unless there is an error boundary around it. So: one around **each** part.'] },
          'But know its holes. It does **not** catch:',
          { list: ['errors in click handlers and timers,', 'errors after an `await`,', 'errors on the **server**: there `Suspense` is the border.'] },
          { play: { id: 'holes', title: 'Try it: who catches it?', js: "function draw(part) {                                       // the error boundary in one line\n  try { return part(); } catch { return 'replacement'; }\n}\nconst crash = () => { throw new Error('x'); };\nconsole.log('while drawing:', draw(crash));\n\nconst withButton = () => ({ onClick: crash });              // drawing works\nconst drawn = draw(withButton);\nconsole.log('drawing the button:', typeof drawn.onClick);\ntry { drawn.onClick(); } catch { console.log('the click: nobody caught it, only the console sees it'); }", task: 'How would you catch the click? Think of `window.addEventListener("error", …)`.' } },
          'Reserve the room as well. If a part disappears from the middle, everything below jumps, and somebody taps on the wrong thing.',
          { demo: 0 },
          { think: { q: 'One error boundary around the whole page: what is wrong with it?', a: 'A crash in "also bought" then also takes "Buy" away. The wall must be as small as the part.' } }
        ]
      },
      {
        title: 'Try again, really',
        body: [
          'You give the reader a button "Try again". It only sets the error of the boundary back. And nothing happens. Why?',
          '`React.lazy` loads a part **once** and remembers the result, also a failure. The browser remembers a failed `import()` as well. So for a new attempt you need a **new** `lazy` and a slightly different address:',
          { code: { label: 'A new attempt', lang: 'jsx', src: "const [attempt, setAttempt] = useState(0);\nconst Part = useMemo(\n  () => lazy(() => import(/* @vite-ignore */ `${url}?attempt=${attempt}`)),\n  [url, attempt],\n);" } },
          { word: ['Half-released', 'A frequent reason for failures in the first place: the new list is already there, but some files are not yet uploaded. So the order when releasing is always: **first all files, then the list**. And old files stay.'] },
          { think: { q: 'Should the page try again by itself?', a: 'Once, after a short random pause, yes. Not again and again: with thousands of visitors this brings down a service that is just getting up.' } }
        ]
      },
      {
        title: 'Half released',
        body: [
          'Of all failures this is the most frequent one, and it does not look like one. At 2 PM a new version of the reviews is uploaded. For some minutes there are two worlds:',
          { table: { title: 'Three mixtures', head: ['What does the visitor have?', 'What happens?'], rows: [
            ['old page, old files deleted', '"Failed to fetch dynamically imported module"'],
            ['new HTML from the server, old script from the cache', 'the texts do not fit, React complains or rebuilds'],
            ['half of the servers new, half old', 'with each click another version']
          ] } },
          'The first case can be prevented: do not delete old folders. And it can be caught. If loading a chunk fails, there are only two reasons: network gone, or version gone. For the second, reloading the page helps, but only **once**, otherwise the page runs in circles:',
          { lines: { title: 'Reload once, and only once', lang: 'js', rows: [
            ["addEventListener('vite:preloadError', event => {", 'Vite reports a chunk that cannot be loaded. With webpack it is an error with the name `ChunkLoadError`.'],
            ["  const last = Number(sessionStorage.getItem('reloaded') ?? 0);", 'When did we last reload for this reason?'],
            ['  if (Date.now() - last < 60_000) return;', 'Less than a minute ago: it does not help. Let the wall show its message.'],
            ['  event.preventDefault();', 'Otherwise Vite throws the error in addition.'],
            ["  sessionStorage.setItem('reloaded', String(Date.now()));", 'Remember it. `sessionStorage` survives the reloading.'],
            ['  location.reload();', 'Fetches the new HTML with the new names.'],
            ['});', 'The end.']
          ] } },
          'Beware if somebody is just filling in a form: a reload deletes their entries. So first save them, or show a line "There is a new version. Reload" with a button.',
          { think: { q: 'Reloading brings the same error again. What is probably wrong?', a: 'The HTML itself is old, from a cache or a service worker, and names files that no longer exist. `index.html` needs `no-cache`.' } }
        ]
      },
      {
        title: 'Notice it, and practise',
        body: [
          'A page that hides everything well has one disadvantage: **nobody notices** that the reviews have been missing for three weeks.',
          'So count for each part how often it was really shown: fresh, old answer, missing. And raise an alarm if "missing" goes above, say, two percent.',
          { word: ['Kill switch', 'And have a switch for each part except the needed ones. If a part does damage, one can turn it off without waiting for its team.'] },
          'Practise it: break each part on purpose, in a test: too slow, error, crash, file missing. After each one ask the same question:',
          { play: { id: 'drill', title: 'Try it: the drill', js: "const parts = { buy: 'needed', delivery: 'helpful', reviews: 'helpful', also: 'extra' };\nconst faults = ['slow', 'error', 'crash', 'file missing'];\nfunction canBuy(broken) { return parts[broken] !== 'needed'; }\nlet bad = 0;\nfor (const p of Object.keys(parts)) for (const f of faults) if (!canBuy(p)) { bad++; console.log('cannot buy:', p, f); }\nconsole.log(bad === 4 ? 'only \"buy\" itself may stop the page' : 'walls are missing');", task: 'In reality this is a test with Playwright that blocks addresses. Which addresses?' } },
          { demo: 1 },
          { think: { q: 'The part answers, but with nonsense: "₹0". What helps?', a: 'Check the content where it comes in: form with a schema, plus simple rules such as "price above zero". If it does not fit, treat it like a missing answer.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A slow part in the browser', body: [
        'All parts share one main thread. If one calculates for 300 ms, all buttons hang. An error boundary does not help here. Measure long tasks per part, and agree on a budget.'
      ] },
      { title: 'Styles', body: [
        'A part can also do damage with CSS: a rule `button { display: none }`. Therefore names of their own and layers. This is a topic of its own.'
      ] },
      { title: 'How one speaks to the visitor', body: [
        '"The reviews cannot be shown right now." Not "Error 503", and not only a grey box. For extras: nothing at all.'
      ] },
      { title: 'Releasing slowly', body: [
        'First give the new version to one percent, and compare the numbers of this part with the others. Most failures come from releases and not from the network.'
      ] }
    ],
    walk: [
      'On the server: ask for a part without ever throwing or waiting too long.',
      { code: { label: 'part.js', lang: 'jsx', src: "export function createFuse({ fails = 3, pause = 30_000, now = Date.now } = {}) {\n  let bad = 0, openUntil = 0;\n  return {\n    mayAsk() {\n      if (bad < fails) return true;\n      if (now() < openUntil) return false;\n      openUntil = now() + pause;                             // exactly one may try\n      return true;\n    },\n    worked() { bad = 0; },\n    failed() { if (++bad >= fails) openUntil = now() + pause; },\n  };\n}\n\nexport function createPart({ load, limit = 800, keep = 3_600_000, fuse = createFuse(), count = () => {}, now = Date.now }) {\n  let last = null;\n  return async function part() {                             // never throws\n    let why = 'fuse';\n    if (fuse.mayAsk()) {\n      const stop = new AbortController();\n      let timer;\n      try {\n        const late = new Promise((_, no) => { timer = setTimeout(() => { no(new Error('slow')); stop.abort(); }, limit); });\n        const data = await Promise.race([load(stop.signal), late]);\n        fuse.worked();\n        last = { data, at: now() };\n        count('fresh');\n        return { state: 'fresh', data };\n      } catch (error) {\n        fuse.failed();\n        why = error.message;\n      } finally {\n        clearTimeout(timer);\n      }\n    }\n    if (last && now() - last.at < keep) { count('kept'); return { state: 'kept', data: last.data }; }\n    count('missing');\n    return { state: 'missing', why };\n  };\n}" } },
      'And in the browser: a wall with a button that really tries again.',
      { code: { label: 'Slot.jsx', lang: 'jsx', src: "import { Component, lazy, Suspense, useMemo, useState } from 'react';\n\nclass Wall extends Component {\n  state = { broken: false };\n  static getDerivedStateFromError() { return { broken: true }; }\n  componentDidCatch(error) { this.props.report(error); }\n  render() { return this.state.broken ? this.props.instead : this.props.children; }\n}\n\nexport function Slot({ name, kind, height, load, report, ...props }) {\n  const [attempt, setAttempt] = useState(0);\n  const Part = useMemo(() => lazy(() => load(attempt)), [load, attempt]);        // new attempt, new lazy\n  const instead = kind === 'extra' ? null : (\n    <p>\n      {name} cannot be shown right now. <button onClick={() => setAttempt(attempt + 1)}>Try again</button>\n    </p>\n  );\n  return (\n    <section aria-label={name} style={{ minHeight: height }}>\n      <Wall key={attempt} instead={instead} report={error => report(name, error)}>\n        <Suspense fallback={kind === 'extra' ? null : <p>Loading {name} …</p>}>\n          <Part {...props} />\n        </Suspense>\n      </Wall>\n    </section>\n  );\n}" } },
      { lines: { title: 'What to notice', lang: 'jsx', rows: [
        ['key={attempt}', 'With a new attempt the wall is new as well, without the old error.'],
        ['minHeight: height', 'The page does not jump.'],
        ["return { state: 'missing', why }", 'An ordinary answer. The page decides what it makes of it.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Loading "Buy" as a foreign part.', right: 'What is needed is built in and is in the first HTML.' },
      { wrong: '`Suspense` without a time limit.', right: 'The page begins quickly and never ends. Each part needs a limit.' },
      { wrong: 'One error boundary around everything.', right: 'One around each part.' },
      { wrong: '"Try again" only clears the error.', right: 'A new `lazy` with a new address.' },
      { wrong: 'Hiding missing parts and telling nobody.', right: 'Count them, and raise an alarm.' },
      { wrong: 'Showing an old price because the service is down.', right: 'For some data no answer is better than an old one. Decide the maximum age per kind of data.' }
    ],
    say: [
      'First I sort the parts with the business: needed, helpful, extra. What is needed is no foreign part. It is built in, comes in the first HTML, and is a form that works without JavaScript.',
      'All others get a time limit on the server. `Suspense` alone is not enough, since the answer stays open until the slowest part. After three failures a circuit breaker opens, and I show the last good answer if it is still useful.',
      'In the browser each part sits in its own error boundary with reserved height. It catches neither clicks nor async errors, so there is also a listener for the whole page.',
      'I count how often each part is really shown, have a switch for each, and test by breaking one after another. The question is always: can people still buy?'
    ],
    follow: [
      ['Should the server ask a second time if a part fails?', 'At most once, and only if there is time left within the limit. Otherwise a small failure becomes double the load.'],
      ['How do you put an error down to a part?', 'By the address of the file in the error stack. Each part has its own folder, so the name is in it. The listener adds it to the report.'],
      ['What about hydration?', 'If a part crashes while hydrating, the nearest `Suspense` border is drawn anew in the browser. So each part needs both: a `Suspense` and an error boundary.'],
      ['Who decides that a part is turned off?', 'Whoever is on duty, without asking first. The owner is told straight afterwards. This has to be agreed on beforehand.'],
      ['When do you show an old answer?', 'It depends on the damage. Reviews may be a day old, stock a minute, prices not at all. The answer carries its age, so that the page can say it.'],
      ['A chunk cannot be loaded after a release. What do you do?', 'Prevent it by keeping old folders. If it happens, reload the page once, remember this, and not a second time within a minute.']
    ],
    quiz: [
      ['What is the first step?', 'Sort the parts into needed, helpful and extra.'],
      ['Why is `Suspense` alone not enough?', 'The answer stays open until the slowest part has arrived.'],
      ['What does a circuit breaker do?', 'After some failures it stops asking for a while.'],
      ['What does an error boundary not catch?', 'Clicks, timers, async errors, and nothing on the server.'],
      ['Why does "Try again" often do nothing?', '`lazy` remembers the failure.'],
      ['In which order is a release uploaded?', 'First all files, then the list.'],
      ['What does `stale-if-error=86400` allow?', 'If the server fails, the cache may give out the old answer for a day.']
    ],
    takeaways: [
      'Something is always broken.',
      'What is needed is built in.',
      'Each part has a limit and a wall.',
      'An old answer is often good enough.',
      'Count what is missing.'
    ],
    figures: [
      {
        id: 'sort', viewBox: '0 0 360 200', title: 'A page, sorted',
        desc: 'Buy built in; delivery, reviews with walls; also bought extra.',
        caption: 'Green is built in. Everything else has a wall around it and may be missing.',
        svg: `<rect class="f-grey" x="6" y="6" width="348" height="188" rx="10"/>${B(20, 20, 200, 78, 'f-green', 'name, price, Buy', 'needed')}${B(232, 20, 108, 78, 'f-blue d-dash', 'delivery', 'helpful')}${B(20, 110, 200, 70, 'f-blue d-dash', 'reviews', 'helpful')}${B(232, 110, 108, 70, 'f-yellow d-dash', 'also bought', 'extra')}`
      }
    ],
    steppers: [
      {
        id: 'wait', viewBox: '0 0 360 140', title: 'One part takes 8 seconds',
        desc: 'await all: 8s; Suspense: start at once, end 8s; with limit: end 0.8.',
        svg: frames([[340, 340, 'nothing for 8 s', 'f-red', 'Wait for all: eight seconds of nothing.'], [12, 340, 'at once, but open for 8 s', 'f-yellow', '`Suspense`: the page appears at once. But the browser goes on loading for eight seconds.'], [12, 46, 'at once, finished after 0.8 s', 'f-green', '`Suspense` and a limit: finished after 0.8 seconds, with a replacement for the slow part.']].map(([s, e, t, c, x]) => [x.replaceAll('`', ''), `${T(8, 20, 'first picture', 'd-dim d-small')}<rect class="${c}" x="8" y="28" width="${s}" height="24" rx="4"/>${T(8, 76, 'finished', 'd-dim d-small')}<rect class="${c}" x="8" y="84" width="${e}" height="24" rx="4"/>${T(180, 130, t, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Break the page',
        intro: 'Let parts fail, with and without walls. Can one still buy?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="bp-w" checked> a wall around each part</label><button type="button" data-p="1">Break delivery</button><button type="button" data-p="2">Break reviews</button><button type="button" data-p="3">Break also bought</button><button type="button" class="bp-x">Repair all</button></div><div class="demo-stage"><div class="bp-g"></div></div><p class="demo-readout bp-r" aria-live="polite"></p>`,
        css: `.bp-g{display:grid;grid-template-columns:2fr 1fr;gap:8px;min-height:150px}.bp-g div{border:1px solid var(--line);border-radius:8px;padding:10px}`,
        js(root, G) {
          const $ = s => root.querySelector(s), P = ['Pen, ₹120', 'Delivery: Tuesday', '4.5 stars', 'Also bought: Bag'], F = ['', 'Delivery: 2 to 4 days', 'Reviews cannot be shown right now', '']; const b = new Set();
          function draw() { const w = $('.bp-w').checked, dead = !w && b.size; $('.bp-g').replaceChildren(...(dead ? [] : P.map((t, i) => { const d = document.createElement('div'); d.textContent = b.has(i) ? F[i] : t; if (!i) { const x = document.createElement('button'); x.type = 'button'; x.textContent = 'Buy'; x.addEventListener('click', () => G.put($('.bp-r'), 'Bought.')); d.append(document.createElement('br'), x); } return d; }))); G.put($('.bp-r'), dead ? 'The whole page is gone. Nobody can buy, because of ' + b.size + (b.size > 1 ? ' parts' : ' part') + ' that nobody needs.' : b.size ? b.size + ' broken. One can still buy.' : 'Everything works.'); }
          for (const x of root.querySelectorAll('[data-p]')) x.addEventListener('click', () => { b.add(+x.dataset.p); draw(); }); $('.bp-w').addEventListener('change', draw); $('.bp-x').addEventListener('click', () => { b.clear(); draw(); }); draw();
        },
        read: 'Break all three with walls. Then take the walls away.'
      },
      {
        title: 'The fuse',
        intro: 'Ask a service that is broken. Watch when the fuse stops asking.',
        markup: `<div class="demo-controls"><button type="button" class="fu-a">A visitor comes</button><button type="button" class="fu-t">Wait 30 seconds</button><label><input type="checkbox" class="fu-b" checked> the service is broken</label></div><div class="demo-stage"><p>Fuse: <b class="fu-s"></b></p></div><p class="demo-readout fu-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let bad = 0, open = false, trial = false;
          const draw = t => { G.put($('.fu-s'), open ? (trial ? 'open, one may try' : 'open') : 'closed (' + bad + ' failures)'); G.put($('.fu-r'), t); };
          $('.fu-a').addEventListener('click', () => { if (open && !trial) return draw('Not asked at all. The replacement is there at once, 0 ms.'); trial = false; if ($('.fu-b').checked) { bad++; if (bad >= 3) open = true; draw('Asked, waited 800 ms, and failed.' + (open ? ' From now on nobody asks for 30 seconds.' : '')); } else { bad = 0; open = false; draw('Asked and answered after 40 ms.'); } });
          $('.fu-t').addEventListener('click', () => { if (open) trial = true; draw('30 seconds later.'); }); draw('The service is broken. Nobody knows it yet.');
        },
        read: 'Let three visitors come, and then a fourth. Repair the service, wait, and see how the fuse closes.'
      }
    ],
    prereqs: [['error-boundaries-suspense', 'catching errors, and waiting'], ['mfe-remote-entry-contracts', 'how a part gets into the page'], ['mfe-cross-communication', 'how parts talk']],
    related: ['mfe-remote-entry-contracts', 'mfe-cross-communication', 'mfe-independent-deploys-canaries', 'mfe-observability-team-attribution', 'error-boundaries-suspense'],
    staff: [
      'Write down beforehand who is called for what.',
      'Count how often each part is seen.',
      'Going back is a pointer and no release.',
      'Look for what all parts need in the background.'
    ],
    sources: [
      ['React: Component, catching rendering errors', 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary'],
      ['React: Suspense, errors on the server', 'https://react.dev/reference/react/Suspense#providing-a-fallback-for-server-errors-and-client-only-content'],
      ['React: renderToPipeableStream', 'https://react.dev/reference/react-dom/server/renderToPipeableStream'],
      ['Martin Fowler: CircuitBreaker', 'https://martinfowler.com/bliki/CircuitBreaker.html'],
      ['MDN: AbortSignal.timeout', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static'],
      ['HTML standard: do not keep failed modules (merged in July 2026)', 'https://github.com/whatwg/html/pull/10327'],
      ['Firefox 155: the same change', 'https://bugzilla.mozilla.org/show_bug.cgi?id=2055211']
    ],
    portal: {
      good: ['Sort the parts: needed (built in, first HTML, a plain form), helpful (time limit, last good answer, try again), extra (simply missing). `Suspense` alone keeps the answer open until the slowest part, so each part needs a limit on the server.', 'Circuit breaker: three failures, 30 seconds of not asking, one try. Error boundaries miss clicks, timers and async errors, and do nothing on the server. "Try again" needs a new `lazy`. Release files first, list last. Count how often each part is really shown.'],
      code: { lang: 'js', tags: ['resilience', 'timeout', 'circuit breaker', 'react'], src: "async function part() {                          // never throws, never waits too long\n  let why = 'fuse';\n  if (fuse.mayAsk()) {\n    try {\n      const data = await Promise.race([load(), late(800)]);\n      fuse.worked();\n      last = { data, at: Date.now() };\n      return { state: 'fresh', data };\n    } catch (error) { fuse.failed(); why = error.message; }\n  }\n  if (last && Date.now() - last.at < KEEP) return { state: 'kept', data: last.data };\n  return { state: 'missing', why };\n}" }
    }
  });
})();
