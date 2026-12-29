(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('frontend-error-monitoring', {
    schema: 3,
    id: 'frontend-error-monitoring',
    track: 'obs',
    order: 4,
    level: 'Medium',
    title: 'Frontend error monitoring: global handlers, error boundaries, source maps, release tagging and noise control',
    concepts: ['monitoring', 'error handling', 'react', 'source maps'],
    verified: '2026-12-26',
    goal: 'After this guide you can catch every kind of error in a frontend, make the reports readable, and prevent anybody from drowning in them.',
    ask: ['Is there already a tool, such as Sentry or Datadog?', 'Which framework? React catches some errors itself.', 'How often do we release?', 'May the source maps be public?', 'Who looks at the reports, and **who** repairs?'],
    plain: 'If something breaks on the server, it is in the log there. If something breaks in the browser of a customer, nobody finds out, unless the page reports it itself. How do you build this so that the reports really help?',
    start: {
      know: 'You know `try/catch`, promises, and perhaps error boundaries in React.',
      need: 'There is not **one** place in which all errors arrive. There are several, and each one misses something. So we put up several nets.'
    },
    words: [
      ['Uncaught error', 'An error that nobody has caught.'], ['Global handler', 'A listener on `window` for such errors.'], ['Unhandled rejection', 'A failed promise without a `catch`.'], ['Error boundary', 'A React component that catches errors while drawing.'], ['Stack trace', 'The way through the functions to the place of the error.'], ['Minified', 'Code shortened for the browser.'], ['Source map', 'Translates shortened code back into yours.'], ['Release', 'The version that is live.'], ['Fingerprint', 'By what one recognises that two reports are the same.'], ['Breadcrumbs', 'What happened shortly before.'], ['Regression', 'A repaired error that comes back.']
    ],
    big: [
      { figure: 'nets' },
      { ordered: ['Put up four nets.', 'Know what each one misses.', 'Make the reports readable (source maps).', 'Send along what one would ask anyway.', 'Make **one** entry out of a thousand equal reports.', 'Wake somebody only if there is something to do.'] }
    ],
    lesson: [
      {
        title: 'Two nets on the window',
        body: [
          { word: ['Uncaught error', 'It wanders through all functions to the top. If nobody catches it, it lands at the window.'] },
          { word: ['Global handler', 'There you listen:'] },
          { word: ['Unhandled rejection', 'Failed promises have an event of their own. Whoever listens only to `error` misses everything with `async`:'] },
          { play: { id: 'nets', title: 'Try it: which net catches what?', height: 170, run: true, html: "<button onclick=\"nothing.name\">Error in a click</button>\n<button onclick=\"load()\">Error after await</button>\n<button onclick=\"try { nothing.name } catch {}\">Swallowed</button>\n<ul id=\"log\"></ul>\n\n<script>\nconst note = text => { const li = document.createElement('li'); li.textContent = text; log.append(li); };\nconst nothingLoaded = null;\nasync function load() { await null; nothingLoaded.items; }\n\naddEventListener('error', e => note('error: ' + e.message));\naddEventListener('unhandledrejection', e => note('promise: ' + e.reason.message));\n</script>", task: 'Press all three. Why does nothing at all arrive with the last one?' } },
          { think: { q: 'What is the worst line in a code base with regard to errors?', a: '`catch {}`. It hides the error from everybody. If it really does not matter, write down why.' } }
        ]
      },
      {
        title: 'Two nets that one forgets',
        body: [
          { word: ['Error boundary', 'React catches errors while drawing and shows your replacement. But the error is then no longer "uncaught", so it does not necessarily reach the window. That is why React 19 has callbacks of its own:'] },
          { lines: { title: 'main.jsx', lang: 'jsx', rows: [
            ["createRoot(element, {", ''],
            ["  onCaughtError: (error, info) => report(error, 'boundary', info),", 'A boundary has caught it.'],
            ["  onUncaughtError: (error, info) => report(error, 'react', info),", 'No boundary was there: the page is empty.'],
            ['}).render(<App />);', '']
          ] } },
          'A boundary sees only drawing and effects. A broken click handler leaves the page as it is, with a button that does nothing.',
          'And the fourth net: for `fetch`, an answer with status 500 is **no error**. You have to look yourself:',
          { code: { label: 'request.js', lang: 'js', src: "export async function request(url, options) {\n  const answer = await fetch(url, options);\n  if (!answer.ok) throw new Error((options?.method ?? 'GET') + ' ' + url.replace(/\\d+/g, ':id') + ' answered ' + answer.status);\n  return answer;\n}" } },
          { demo: 0 },
          { think: { q: 'Why `replace(/\\d+/g, \':id\')`?', a: 'Otherwise `/orders/17` and `/orders/18` would be two different errors. So they become one: `/orders/:id`.' } }
        ]
      },
      {
        title: 'Make it readable',
        body: [
          { word: ['Minified', 'In the live version the report says: `t is undefined at a.js:1:48213`. Nobody can do anything with this.'] },
          { word: ['Stack trace', 'The place is right, but in the shortened code.'] },
          { word: ['Source map', 'While building, a second file is made (`a.js.map`) that translates each place back: `Cart.jsx, line 42`.'] },
          { stepper: 'map' },
          { word: ['Release', 'The map fits only to **exactly this** version. So each release gets a name, it stands in the code **and** at the uploaded map.'] },
          'Upload the maps to your monitoring tool, and do not put them on the public server. Otherwise anybody can read your original code.',
          { think: { q: 'The map is missing for one release. Can you make it later?', a: 'Only if you can repeat the build exactly. It is safer to upload it in the pipeline, and to stop the release if this fails.' } }
        ]
      },
      {
        title: 'Send along what one would ask',
        body: [
          'For each report you would ask: which version, which browser, which page, what did the person do before? So send it along right away.',
          { word: ['Breadcrumbs', 'The last twenty things: clicks, page changes, requests with their status. Often the error can be understood from this alone.'] },
          { code: { label: 'a good report', lang: 'js', src: "{\n  message: \"Cannot read properties of null (reading 'items')\",\n  stack: '…',\n  how: 'promise',                    // which net\n  release: '2027-03-05.2',\n  page: 'cart',                      // the type, not the address\n  visit: 'a81f…',                    // random, not a name\n  crumbs: ['click button.apply', 'POST /coupons 500', 'click button.pay'],\n}" } },
          '**Not** in it: names, mail addresses, what somebody has typed, tokens. Once they are in the tool, it is difficult to get them out again.',
          { think: { q: 'What do the breadcrumbs above tell you?', a: 'The coupon answered with 500, and afterwards `null` was used as if it were a cart. So check the case in which the coupon fails.' } }
        ]
      },
      {
        title: 'One entry instead of a thousand',
        body: [
          { word: ['Fingerprint', 'The same error with a thousand people should be **one** entry with a counter. By what do you recognise it? By the kind, the message without numbers, and the first line of your own code:'] },
          { play: { id: 'group', title: 'Try it: group reports', js: "const reports = [\n  { user: 1, message: 'Order 17 not found', at: 'Orders.jsx:20' },\n  { user: 2, message: 'Order 18 not found', at: 'Orders.jsx:20' },\n  { user: 2, message: 'Order 18 not found', at: 'Orders.jsx:20' },\n  { user: 2, message: 'Order 18 not found', at: 'Orders.jsx:20' },\n  { user: 3, message: 'x is null', at: 'Cart.jsx:42' },\n  { user: 4, message: 'x is null', at: 'Cart.jsx:42' },\n  { user: 5, message: 'x is null', at: 'Cart.jsx:42' },\n  { user: 6, message: 'boom', at: 'chrome-extension://abc:1' },\n];\n\nconst noise = r => r.at.startsWith('chrome-extension');\nconst fingerprint = r => r.message.replace(/\\d+/g, '#') + ' @ ' + r.at;\n\nconst groups = Map.groupBy(reports.filter(r => !noise(r)), fingerprint);\nconst list = [...groups].map(([key, all]) => ({ key, reports: all.length, people: new Set(all.map(r => r.user)).size }));\nconsole.log(list.sort((a, b) => b.people - a.people));", task: 'Which entry has more reports, and which hits more people? Which one do you repair first?' } },
          'Sort by **people** and not by reports. One single browser in an endless loop can send ten thousand reports.',
          'Throw away what you cannot repair: errors from browser extensions, "ResizeObserver loop", very old browsers.',
          { think: { q: 'After each release there are errors such as "Failed to fetch dynamically imported module". What is this?', a: 'Somebody still has the old page open and wants a file that no longer exists on the server. Remedy: keep old files for a few days, and offer to reload.' } }
        ]
      },
      {
        title: 'When does somebody have to act?',
        body: [
          { word: ['Regression', 'An alarm for every error leads to nobody looking at all after a week. Three occasions are worth it: an error is **new**, it **grows** quickly, or it is **back again** although it was repaired.'] },
          { demo: 1 },
          'And each error needs somebody who is responsible. Otherwise everybody thinks that somebody else is looking after it.',
          'One more thing that no net catches: a button that does nothing throws no error. So also count **successes**: "orders per hour". If this number falls, something is wrong, even without a single error report.',
          { think: { q: 'How do you notice that the monitoring itself is broken?', a: 'Zero errors is suspicious. Trigger a test error after each release and check whether it arrives, with readable code.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Server Components', body: [
        'Errors in them happen on the server and belong in the monitoring there. In the browser one sees only a short number (`digest`). With it you find the matching entry on the server.'
      ] },
      { title: 'Hydration mismatches', body: [
        'If server and browser draw different things, React repairs it and reports it to `onRecoverableError`. Collect this as well: it costs time and is often a sign of a real mistake.'
      ] },
      { title: '"Script error."', body: [
        'If a script comes from another domain, the browser hides the details. With `crossorigin` at the script tag and the right header at the other server you get to see them.'
      ] },
      { title: 'Does it slow the page down?', body: [
        'Errors at the very start are the most important ones. So: a tiny piece of code in the head collects at once, and the large tool is loaded later and takes them over.'
      ] }
    ],
    walk: [
      'A small complete reporter. It shows what tools like Sentry do in essence:',
      { code: { label: 'report.js', lang: 'js', src: "const RELEASE = '2027-03-05.2';                    // set by the build\nconst crumbs = [];\nconst seen = new WeakSet();\nlet sent = 0;\n\nexport function crumb(text) {\n  crumbs.push(text);\n  if (crumbs.length > 20) crumbs.shift();\n}\n\nexport function report(problem, how) {\n  const error = problem instanceof Error ? problem : new Error(String(problem));\n  if (seen.has(error)) return;                     // the same one through two nets\n  seen.add(error);\n  if (/extension:\\/\\/|ResizeObserver loop/.test(error.stack + error.message)) return;\n  if (++sent > 20) return;                         // a broken loop must not flood us\n\n  navigator.sendBeacon('/errors', JSON.stringify({\n    message: error.message,\n    stack: error.stack,\n    cause: error.cause && String(error.cause),\n    how,\n    release: RELEASE,\n    page: document.body.dataset.page,\n    crumbs: [...crumbs],\n  }));\n}\n\nexport function startReporting() {\n  addEventListener('error', event => report(event.error ?? event.message, 'window'));\n  addEventListener('unhandledrejection', event => report(event.reason, 'promise'));\n  addEventListener('click', event => {\n    const button = event.target.closest?.('button, a');\n    if (button) crumb('click ' + (button.id || button.tagName.toLowerCase()));\n  }, true);\n}" } },
      { lines: { title: 'The important lines', lang: 'js', rows: [
        ['problem instanceof Error ? …', 'One may also write `throw \'text\'`. Then there is no stack, but at least the text.'],
        ['seen.has(error)', 'If React reports it and then the window does, it counts once.'],
        ['++sent > 20', 'At most 20 per visit.'],
        ["button.id || button.tagName…", 'Never the text of the button: it could contain a name.']
      ] } },
      { code: { label: 'main.jsx', lang: 'jsx', src: "startReporting();\n\ncreateRoot(document.getElementById('root'), {\n  onCaughtError: error => report(error, 'boundary'),\n  onUncaughtError: error => report(error, 'react'),\n}).render(<App />);\n\n// where you catch something yourself and can go on\ntry {\n  await saveDraft(draft);\n} catch (error) {\n  report(error, 'handled');\n  showMessage('Not saved yet. We will try again.');\n}" } }
    ],
    mistakes: [
      { wrong: 'Trusting that the error boundary catches everything.', right: 'It sees only drawing and effects.' },
      { wrong: 'Taking a 500 for an error that is thrown.', right: 'Check `answer.ok`.' },
      { wrong: 'Source maps on the public server, or none at all.', right: 'Upload them to the tool, per release.' },
      { wrong: 'An alarm for every error.', right: 'New, growing, back again.' },
      { wrong: 'Counting reports.', right: 'Counting people.' },
      { wrong: '`catch {}`', right: 'Report it, or write down why it does not matter.' }
    ],
    say: [
      'I put up four nets: the callbacks of React, `error`, `unhandledrejection`, and a check of `answer.ok` for requests.',
      'An error boundary only catches errors while rendering. A broken click handler leaves the page standing, with a dead button.',
      'Each report carries the release, and in the pipeline we upload the source maps for exactly this release. They are not public.',
      'I sort by people, and somebody is only told if something is new, grows or comes back. And I count successes, because a dead button throws nothing.'
    ],
    follow: [
      ['Who should be woken at night?', 'Only if many people cannot do the most important thing, for example pay. Everything else waits until the morning.'],
      ['How do you deal with a hundred open errors?', 'Do not work through all of them. Sort by people and by how much it disturbs. Take the first three, close what nobody will ever repair, and from then on watch only new ones.'],
      ['Build it yourself or take a tool?', 'A tool. Grouping, source maps and alarms are a lot of work. The code here shows what happens in it.'],
      ['How do you reproduce an error that you do not see?', 'With the breadcrumbs, the browser and the release. If this is not enough, I add a crumb at the suspicious place and wait for the next report.']
    ],
    quiz: [
      ['Which event reports a failed promise?', '`unhandledrejection`.'],
      ['What does an error boundary not see?', 'Errors in handlers, timers and promises.'],
      ['Does `fetch` throw with a 500?', 'No. You have to check `answer.ok`.'],
      ['What does a source map do?', 'It translates the shortened code back into yours.'],
      ['By what do you sort errors?', 'By the number of people affected.'],
      ['When is an alarm worth it?', 'New, growing quickly, or back again.']
    ],
    takeaways: [
      'Four nets, each one misses something.',
      'Release and source map belong together.',
      'Send along what one would ask, but nothing private.',
      'Group, and count people.',
      'Also count successes.'
    ],
    figures: [
      {
        id: 'nets', viewBox: '0 0 360 210', title: 'Four nets, one reporter',
        desc: 'Drawing: React callbacks. Handler: window error. Promise: unhandledrejection. Status 500: own check. All go to report().',
        caption: 'On the left what breaks, in the middle who notices it.',
        svg: `${[['drawing', 'React callback'], ['click', 'error'], ['promise', 'rejection'], ['status 500', 'answer.ok']].map(([a, b], i) => B(4, 6 + i * 50, 94, 40, 'f-red', a) + A('M98 ' + (26 + i * 50) + ' H112') + B(116, 6 + i * 50, 126, 40, 'f-yellow', b) + A(`M242 ${26 + i * 50} L266 ${84 + i * 14}`)).join('')}${B(270, 74, 86, 62, 'f-green', 'report()')}`
      }
    ],
    steppers: [
      {
        id: 'map', viewBox: '0 0 360 190', title: 'From a.js back to Cart.jsx',
        desc: 'Report says a.js 1:48213. With release name the tool finds the right map. Result Cart.jsx line 42.',
        svg: frames([[1, 'The report comes from the shortened code. Nobody can read it.'], [2, 'It carries the name of its release. With it the tool looks for the matching map.'], [3, 'The map translates: Cart.jsx, line 42. Now you know where to look.']].map(([n, t]) => [t, `${B(6, 14, 160, 52, 'f-red', 'a.js 1:48213', 'release 05.2')}${n > 1 ? A('M166 40 H190') + B(194, 14, 160, 52, 'f-yellow', 'a.js.map', 'release 05.2') : ''}${n > 2 ? A('M274 66 V104') + B(100, 108, 254, 54, 'f-green', 'Cart.jsx, line 42', 'cart.items.length') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Which net catches it?',
        intro: 'Something breaks. Who notices it first?',
        markup: `<div class="demo-stage"><b class="wn-q"></b></div><div class="demo-controls"><button type="button" data-a="0">React callback</button><button type="button" data-a="1">error</button><button type="button" data-a="2">unhandledrejection</button><button type="button" data-a="3">None by itself</button><button type="button" class="wn-n">Next</button></div><p class="demo-readout wn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['the React callback', 'the event error', 'unhandledrejection', 'none by itself']; const Q = [['While drawing: user.name, and user is null', 0, 'React catches it and calls onCaughtError or onUncaughtError.'], ['In setTimeout: a spelling mistake', 1, 'It runs outside React and lands at the window.'], ['await loadCart() fails, without try', 2, 'A failed promise that nobody has caught.'], ['The server answers with 500', 3, 'For the browser this is a normal answer. You must check answer.ok.'], ['A button whose handler was forgotten', 3, 'Nothing is thrown. Only the missing orders show it.']]; let at = 0;
          function draw() { G.put($('.wn-q'), Q[at][0]); G.put($('.wn-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wn-r'), (+b.dataset.a === a ? 'Right: ' : 'It is ') + N[a] + '. ' + w); });
          $('.wn-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Two of five cases do not get into any net without your help.'
      },
      {
        title: 'Alarm or not?',
        intro: 'Describe the error.',
        markup: `<div class="demo-controls"><label>People per hour <input type="range" class="al-p" min="1" max="500" value="3"></label><label><input type="checkbox" class="al-n" checked> new since the last release</label><label><input type="checkbox" class="al-b"> prevents paying</label></div><div class="demo-stage"><b class="al-o"></b></div><p class="demo-readout al-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const p = +$('.al-p').value, n = $('.al-n').checked, b = $('.al-b').checked; const l = b && p >= 20 ? 2 : n || p >= 50 || b ? 1 : 0; G.put($('.al-o'), ['Only in the list', 'A message to the team', 'Wake somebody'][l]); G.put($('.al-r'), p + ' people per hour. ' + ['It is known and small. It is looked at when planning.', b ? 'Few people, but it is about money. Look at it today.' : n ? 'New after a release: now one still knows what was changed.' : 'Not new, but many. Somebody should take it on.', 'Many people cannot pay. Perhaps go back to the previous version first, and search afterwards.'][l]); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'The numbers are examples. Agree on your own ones in the team, before the first night.'
      }
    ],
    prereqs: [['frontend-observability', 'what a page should report at all'], ['error-boundaries-suspense', 'how a boundary works'], ['async-js', 'promises and `async`']],
    related: ['frontend-observability', 'error-boundaries-suspense', 'real-user-monitoring', 'shipping-safely', 'async-js'],
    staff: [
      'Each part has an owner.',
      'Agree on a rate, not on zero.',
      'Compare releases while rolling out.',
      'One hour of tidying each week.'
    ],
    sources: [
      ['React: createRoot, error callbacks', 'https://react.dev/reference/react-dom/client/createRoot'],
      ['React: error boundaries', 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary'],
      ['MDN: error event on window', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/error_event'],
      ['MDN: unhandledrejection', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event'],
      ['MDN: crossorigin', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/crossorigin'],
      ['esbuild: source maps', 'https://esbuild.github.io/api/#sourcemap']
    ],
    portal: {
      good: ['Nets: createRoot onCaughtError / onUncaughtError / onRecoverableError, window error, unhandledrejection, and answer.ok for requests. A boundary sees drawing and effects, not handlers, timers or promises.', 'Release id in code and in the source map upload, maps not public. Fingerprint = kind + message without numbers + first stack line. Sort by people, filter extensions and ResizeObserver, tell somebody only for new, growing, back again. Also count successes.'],
      code: { lang: 'jsx', tags: ['monitoring', 'errors', 'react'], src: "const seen = new WeakSet();\nfunction report(problem, how, more = {}) {\n  const error = problem instanceof Error ? problem : new Error(String(problem?.message ?? problem));\n  if (seen.has(error)) return; seen.add(error);\n  navigator.sendBeacon('/errors', JSON.stringify({ message: error.message, stack: error.stack, how, release: RELEASE, ...more }));\n}\naddEventListener('error', e => report(e.error ?? e, 'window'));\naddEventListener('unhandledrejection', e => report(e.reason, 'promise'));\n\ncreateRoot(document.getElementById('root'), {\n  onCaughtError: (error, info) => report(error, 'boundary', { components: info.componentStack }),\n  onUncaughtError: (error, info) => report(error, 'react', { components: info.componentStack }),\n}).render(<App />);\n\nasync function request(url, options) {               // a 500 is no error for fetch\n  const answer = await fetch(url, options);\n  if (!answer.ok) throw new Error(`${url.replace(/\\d+/g, ':id')} answered ${answer.status}`);\n  return answer;\n}" }
    }
  });
})();
