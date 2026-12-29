(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-observability-team-attribution', {
    schema: 3,
    id: 'mfe-observability-team-attribution',
    track: 'design',
    order: 35,
    level: 'Hard',
    title: 'Attribute every error and slow interaction to the remote and team that owns it',
    concepts: ['microfrontends', 'observability', 'performance', 'staff'],
    verified: '2026-12-29',
    goal: 'After this guide you can find out, for each error and each slow click on a page made of several parts, which part and which team it belongs to, automatically.',
    ask: ['How many teams put something on the same page?', 'Do the files of the parts lie in separate folders?', 'Where are the source maps?', 'Who gets a message at three in the morning?'],
    plain: 'Four teams put their parts on one page. In the error tool stands: `TypeError: cannot read "price"`, 3,000 times since noon. The basket team says: "not ours". The product team says the same. After two hours it turns out that it was the search. The error was corrected in five minutes. Finding out **whose** it is took two hours. This can be done by a program in a millisecond.',
    start: {
      know: 'You know what an error boundary is, and that each part has a folder with its version.',
      need: 'The whole idea: the owner is **in the address**. If the code of the basket lies under `/basket/42/`, each line in the error text says where it comes from. One only has to read it. The rest of the guide deals with the cases in which this is not enough.'
    },
    words: [
      ['Stack', 'The list of functions that were running when the error happened.'], ['Owner', 'The team that has to repair it.'], ['Collector', 'The one piece of code that receives all errors.'], ['CORS', 'Permission to read a file from another host.'], ['Error boundary', 'Catches errors while React draws a part.'], ['Source map', 'Translates compressed code back to yours.'], ['Release', 'Which version of a part was running.'], ['Long animation frame', 'A picture that took longer than 50 ms, with the scripts to blame.'], ['INP', 'How long the page takes to react to a click.'], ['Profiler', 'React measures how long a part needed for drawing.'],
      ['Timing-Allow-Origin', 'Header with which a foreign host allows exact loading times to be read.']
    ],
    big: [
      { figure: 'read' },
      { ordered: ['One collector.', 'Read the owner from the address.', 'Make sure there is something to read.', 'If the address is not enough.', 'Who made the click slow?', 'To the right team, not too loud.'] }
    ],
    lesson: [
      {
        title: 'One collector',
        body: [
          { word: ['Collector', 'If each team brings its own error tool, each error is reported four times, or not at all. So the shell starts **one**. The parts only get a function `report(error)`.'] },
          'The browser tells the collector about two kinds of errors:',
          { lines: { title: 'Listen', lang: 'js', rows: [
            ["addEventListener('error', …)", 'An error that nobody has caught.'],
            ["addEventListener('unhandledrejection', …)", 'A promise that has failed, without a `catch`.']
          ] } },
          { word: ['Release', 'And with each message go the versions of **all** parts on the page. So one sees later: "only since basket 42".'] },
          { play: { id: 'since', title: 'Try it: since which version?', js: "const messages = [\n  { error: 'price', versions: { basket: 41, search: 18 } }, { error: 'price', versions: { basket: 42, search: 18 } },\n  { error: 'price', versions: { basket: 42, search: 18 } }, { error: 'other', versions: { basket: 42, search: 17 } },\n];\nfunction common(messages) {                                  // what do all of them have in common?\n  const [first, ...rest] = messages.map(m => m.versions);\n  return Object.keys(first).filter(p => rest.every(v => v[p] === first[p])).map(p => p + ' ' + first[p]);\n}\nconsole.log(common(messages.filter(m => m.error === 'price')));", task: 'Search 18 is on all of these pages. Does this prove that it is to blame?' } },
          { think: { q: 'Why does the collector have to be the very first script on the page?', a: 'Because an error before it goes unnoticed. The most interesting ones happen when starting.' } }
        ]
      },
      {
        title: 'Read the owner',
        body: [
          { word: ['Stack', 'Each error carries a list: which function, in which file, on which line. The newest is at the top.'] },
          { word: ['Owner', 'One goes through it from the top and compares the addresses with the folders of the parts:'] },
          { stepper: 'top' },
          { play: { id: 'whose', title: 'Try it: whose error?', js: "const parts = { search: 'https://cdn.example/search/18/', basket: 'https://cdn.example/basket/42/' };\nfunction whose(stack) {\n  for (const [, url] of stack.matchAll(/(https?:\\/\\/[^\\s()]+?):\\d+:\\d+/g)) {\n    if (url.includes('/shared/')) continue;                       // the caller is meant\n    const hit = Object.keys(parts).find(p => url.startsWith(parts[p]));\n    if (hit) return hit;\n  }\n  return 'platform';\n}\nconsole.log(whose('TypeError: x\\n at total (https://cdn.example/basket/42/a.js:1:20)'));\nconsole.log(whose('TypeError: x\\n at money (https://cdn.example/shared/format.js:1:9)\\n at row (https://cdn.example/search/18/b.js:1:77)'));\nconsole.log(whose('TypeError: x\\n at start (https://cdn.example/shell.js:1:5)'));", task: 'In the second case the top line is in shared code. Why is that nevertheless not the owner?' } },
          'The shared function `money` gets nonsense from the search and breaks. Whoever gave the nonsense has to repair it. So skip shared code.',
          { think: { q: 'What about errors from extensions in the browser of the visitor?', a: 'Their addresses begin with `chrome-extension://`. If this is at the top, throw the message away. Nobody of you can repair it.' } }
        ]
      },
      {
        title: 'Something to read',
        body: [
          'Often only this arrives: `Script error.` No file, no line. The browser hides the details if the script comes from **another host**, for reasons of safety.',
          { word: ['CORS', 'Two things are needed for this: on the tag `crossorigin`, and in the answer of the CDN `Access-Control-Allow-Origin`. With scripts loaded by `import()`, the first is already the case.'] },
          { play: { id: 'hidden', title: 'Try it: what arrives?', js: "function arrives({ sameHost, crossorigin, header }) {\n  if (sameHost) return 'TypeError: cannot read price (basket/42/a.js:1:20)';\n  if (!crossorigin) return 'Script error.';\n  return header ? 'TypeError: cannot read price (basket/42/a.js:1:20)' : 'the script does not even load';\n}\nfor (const c of [{ sameHost: true }, {}, { crossorigin: true }, { crossorigin: true, header: true }]) console.log(JSON.stringify(c), '->', arrives(c));", task: 'In which order do you therefore change the two: tag first, or header first?' } },
          { word: ['Source map', 'And even then it only says `a.js:1:48213`, since the code is compressed. The source map translates this back to `Total.jsx, line 17`.'] },
          'It contains your whole source code. So do not put it on the public CDN, but into a private place, by part and version. The server translates.',
          { think: { q: 'Each team builds by itself. Who takes care that the maps arrive?', a: 'The pipeline. A version without a stored map must not be switched on. Otherwise one notices it only in an emergency.' } }
        ]
      },
      {
        title: 'Slow, but which part? The loading times',
        body: [
          "Not only errors need an owner, slow files do as well. The browser notes for each file how long everything took: `performance.getEntriesByType('resource')`. For files of the parts you see this:",
          { code: { label: 'what the browser gives away', lang: 'js', src: "{ name: 'https://parts.example/search/18/client.js', duration: 840,\n  requestStart: 0, responseStart: 0, transferSize: 0 }      // zeros!" } },
          '840 ms altogether, and otherwise only zeros. Was the server slow, or is the file large? You do not find out. Why does the browser hide this? From exact times and sizes a foreign page could guess whether somebody is signed in elsewhere.',
          { word: ['Timing-Allow-Origin', 'The other host sends `Timing-Allow-Origin: https://shop.example`. Then this page may see the exact values. With `*` everybody may, and for public files that is all right.'] },
          { play: { id: 'timing', title: 'Try it: divide by part', task: 'Give `basket` the header as well. What do you then find out about it?', js: "const entries = [\n  { name: '/search/18/client.js', duration: 840, requestStart: 120, responseStart: 700, transferSize: 41_000 },\n  { name: '/reviews/7/client.js', duration: 620, requestStart: 90, responseStart: 130, transferSize: 890_000 },\n  { name: '/basket/42/client.js', duration: 900, requestStart: 0, responseStart: 0, transferSize: 0 },\n];\nfor (const e of entries) {\n  const part = e.name.split('/')[1];\n  if (!e.responseStart) { console.log(part.padEnd(8), e.duration, 'ms, reason hidden: Timing-Allow-Origin is missing'); continue; }\n  const waiting = e.responseStart - e.requestStart, loading = e.duration - e.responseStart;\n  console.log(part.padEnd(8), e.duration, 'ms, waiting', waiting, 'loading', loading, '->', waiting > loading ? 'server or cache of this team' : `file too large (${Math.round(e.transferSize / 1000)} kB)`);\n}" } },
          'The same number, 600 to 900 ms, and two quite different tasks. The search team has to look at its cache, the reviews team at its bundle.',
          'So there are three headers that every folder of a part should send from the first day: `Access-Control-Allow-Origin` for readable errors, `Timing-Allow-Origin` for times, and a long `Cache-Control`. Put them into the common pipeline, and no team can forget them.',
          { think: { q: '`transferSize` is 0, although the header is there. What does this mean?', a: 'The file came from the cache of the browser. Nothing was transferred.' } }
        ]
      },
      {
        title: 'If the address is not enough',
        body: [
          'A shared button from the design system breaks while drawing. The stack: button, React, React, React. No part appears in it at all! For React **itself** calls the components.',
          { word: ['Error boundary', 'But the shell has put a boundary around each part, and this knows the name of its part. So it is the second source:'] },
          { play: { id: 'two', title: 'Try it: first the stack, then the boundary', js: "function owner({ stackPart, boundary }) {\n  if (stackPart) return stackPart + ' (stack)';\n  if (boundary) return boundary + ' (boundary)';\n  return 'platform (nobody else)';\n}\nconsole.log('click in the basket:         ', owner({ stackPart: 'basket' }));\nconsole.log('shared button while drawing:', owner({ boundary: 'search' }));\nconsole.log('basket code shown in search: ', owner({ stackPart: 'basket', boundary: 'search' }));\nconsole.log('shell:                       ', owner({}));", task: 'Why not the other way round, boundary first? Look at the third line.' } },
          'And a boundary does not notice errors in clicks and timers. So neither is enough by itself. Whatever remains belongs to the platform team. "Nobody" does not exist.',
          { think: { q: 'The search gets a list without prices from the server and breaks. The stack says "search". Is this fair?', a: 'No. So check data when they arrive, and name the source in the error: "price service delivered no price". Then the message goes to the right place by itself.' } }
        ]
      },
      {
        title: 'Who made the click slow?',
        body: [
          { word: ['INP', 'The time from the click until something changes on the screen. Over 200 ms it feels sluggish. This number applies to the **page**. To which team does it belong?'] },
          { word: ['Long animation frame', 'The browser reports each picture that took longer than 50 ms, **with the scripts** that were running, and their addresses. So the same calculation as above works:'] },
          { play: { id: 'slow', title: 'Try it: divide up a slow click', js: "const frame = { duration: 420, scripts: [\n  { sourceURL: 'https://cdn.example/basket/42/a.js', duration: 90 },\n  { sourceURL: 'https://cdn.example/search/18/b.js', duration: 240 },\n  { sourceURL: 'https://cdn.example/shared/react.js', duration: 60 } ] };\nconst share = {};\nfor (const s of frame.scripts) {\n  const part = s.sourceURL.split('/')[3];\n  share[part] = (share[part] ?? 0) + s.duration;\n}\nshare['layout and painting'] = frame.duration - frame.scripts.reduce((a, s) => a + s.duration, 0);\nfor (const [p, ms] of Object.entries(share).sort((a, b) => b[1] - a[1])) console.log(p.padEnd(20), ms + ' ms');", task: 'The click was in the basket. Whom do you call?' } },
          { word: ['Profiler', 'With React, "react" often stands there, since it is what calls all components. Then a `<Profiler>` around each part helps: it says how long **this** part needed for drawing.'] },
          'The normal React build does not report this, though. For it there is `react-dom/profiling`. It is somewhat slower, so give it to a small share of the visitors.',
          { demo: 0 },
          { think: { q: 'A click in the basket, and the search costs 240 ms. How can this be?', a: 'It listens to the same store and draws itself anew, although nothing in it has changed. Such things are only found if one looks across the parts.' } }
        ]
      },
      {
        title: 'From the click to the server',
        body: [
          '"Search is slow." The search team says: "Our server answers in 80 ms." Both can be right. To see it, the click and the request need a **common number**:',
          { ordered: ['The collector makes up a random number for each action, for example `a81f…`.', 'It goes along with each request, in the header `traceparent`.', 'Each server writes it into its log and passes it on to the next one.', 'In the tool you see **one** picture: click, request, server, database.'] },
          { play: { id: 'trace', title: 'Try it: where does the time go?', task: 'Which team would you call? And who would have been called without the picture?', js: "const spans = [\n  { who: 'browser: basket', what: 'click until sent', from: 0, to: 45 },\n  { who: 'network', what: 'way there', from: 45, to: 165 },\n  { who: 'BFF', what: 'check session', from: 165, to: 395 },\n  { who: 'search server', what: 'search', from: 395, to: 475 },\n  { who: 'network', what: 'way back', from: 475, to: 595 },\n  { who: 'browser: search', what: 'draw the list', from: 595, to: 850 },\n];\nfor (const s of spans) console.log(s.who.padEnd(16), ' '.repeat(s.from / 20) + '='.repeat(Math.max(1, (s.to - s.from) / 20)), s.to - s.from, 'ms', s.what);\nconst slowest = spans.reduce((a, b) => (b.to - b.from > a.to - a.from ? b : a));\nconsole.log('slowest piece:', slowest.who, '-', slowest.what);" } },
          'The search server really needs only 80 ms. Checking the session and drawing cost six times as much. Without this picture two teams would argue about whose number is right.',
          'Do not send this for each visitor, that is too much. One percent is enough, plus **all** with an error. And do not put anything personal into the number. It is random and belongs to one action.',
          { think: { q: 'Why must the header `traceparent` not go to foreign hosts?', a: 'They do not need it, and an unknown header triggers a preflight request with them. So only add it to your own addresses.' } }
        ]
      },
      {
        title: 'To the right team, not too loud',
        body: [
          'Now the message has an owner. If each of the 3,000 were sent, the team would switch the channel to mute, and the next real one goes unnoticed.',
          { list: ['**The same error** only once: summarise by kind, part and line.', '**Send** the 1st, the 10th, the 100th of a page, not all.', '**Wake somebody** only if people cannot do something: "Buy" fails for more than 2 percent.', 'Everything else waits as a list for the morning.'] },
          { play: { id: 'loud', title: 'Try it: how many get through?', js: "const seen = new Map();\nfunction send(key) {\n  const n = (seen.get(key) ?? 0) + 1;\n  seen.set(key, n);\n  return Number.isInteger(Math.log10(n));                       // 1, 10, 100, 1000\n}\nlet sent = 0;\nfor (let i = 0; i < 3000; i++) if (send('basket|price|Total.jsx:17')) sent++;\nif (send('search|list|List.jsx:4')) sent++;\nconsole.log('3001 errors,', sent, 'messages, real number is sent along:', Object.fromEntries(seen));", task: 'Why does the number have to be sent along?' } },
          'Nothing about people goes into it: no names, no entered text, no addresses with an email in them. And make no ranking list of the teams. Then errors are hidden instead of repaired.',
          { demo: 1 },
          { think: { q: 'What do you measure instead of "number of errors per team"?', a: 'How long it takes from the first message until the repair. It gets shorter if messages come to the right place at once.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Parts that stay silent', body: [
        'If a part remains empty, there is no error. So each part reports "I am visible". If this does not come within ten seconds, the shell reports it, with the owner.'
      ] },
      { title: 'Across the server', body: [
        'Give each click a random number and send it along with each request (`traceparent`). So one can follow in the logs of the servers what this one click has triggered.'
      ] },
      { title: 'The owners change', body: [
        'The list "part to team" lies next to the plan of versions, in one place. If it is maintained by hand in three tools, one of them is always wrong.'
      ] },
      { title: 'Does this slow the page down?', body: [
        'Hardly. Evaluate later (`requestIdleCallback`), collect, and send with `sendBeacon` when leaving. The collector itself should stay below 5 KB.'
      ] }
    ],
    walk: [
      'The heart of it: from an error to an owner.',
      { code: { label: 'whose.js', lang: 'js', src: "const ADDRESS = /((?:https?|chrome-extension|moz-extension):\\/\\/[^\\s()]+?):\\d+:\\d+/g;\n\n// parts: { basket: { at: 'https://cdn.example/basket/42/', team: 'buying', version: '42' } }\nexport function whose(error, parts, boundary) {\n  const urls = [...String(error?.stack ?? '').matchAll(ADDRESS)].map(m => m[1]);\n  if (/-extension:/.test(urls[0])) return null;                          // not ours\n  for (const url of urls) {\n    if (url.includes('/shared/')) continue;                               // the caller is meant\n    const name = Object.keys(parts).find(p => url.startsWith(parts[p].at));\n    if (name) return { part: name, team: parts[name].team, by: 'stack' };\n  }\n  if (parts[boundary]) return { part: boundary, team: parts[boundary].team, by: 'boundary' };\n  return { part: 'shell', team: 'platform', by: 'rest' };\n}" } },
      'The collector around it:',
      { code: { label: 'collector.js', lang: 'js', src: "export function startCollector({ parts, send, target = window }) {\n  const seen = new Map();\n  const versions = Object.fromEntries(Object.entries(parts).map(([p, v]) => [p, v.version]));\n\n  function report(error, { boundary } = {}) {\n    const owner = whose(error, parts, boundary);\n    if (!owner) return;\n    const line = String(error?.stack ?? '').split('\\n')[1]?.trim() ?? '';\n    const key = `${owner.part}|${error?.name}|${line}`;\n    const count = (seen.get(key) ?? 0) + 1;\n    seen.set(key, count);\n    if (!Number.isInteger(Math.log10(count))) return;                     // 1, 10, 100, …\n    send({ ...owner, name: error?.name, message: String(error?.message).slice(0, 200), stack: error?.stack, count, versions });\n  }\n\n  target.addEventListener('error', event => report(event.error ?? new Error(event.message)));\n  target.addEventListener('unhandledrejection', event => report(event.reason));\n  return report;                                                          // the parts and boundaries get this\n}\n\nexport function blame(frame, parts) {                                      // a long animation frame\n  const share = {};\n  for (const script of frame.scripts) {\n    const name = Object.keys(parts).find(p => script.sourceURL?.startsWith(parts[p].at)) ?? 'shared';\n    share[name] = (share[name] ?? 0) + script.duration;\n  }\n  return Object.entries(share).sort((a, b) => b[1] - a[1]);\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ["url.startsWith(parts[p].at)", 'With the version in the address one also knows which one it was.'],
        ["by: 'boundary'", 'Say how it was found out. It helps if it was wrong.'],
        ['event.error ?? …', '`Script error.` has no `error` object.']
      ] } }
    ],
    mistakes: [
      { wrong: 'All errors into one common channel.', right: 'Each to its team. What belongs to everybody is read by nobody.' },
      { wrong: 'The top line of the stack is the culprit.', right: 'Skip shared code.' },
      { wrong: 'Scripts from the CDN without `crossorigin`.', right: 'Otherwise only `Script error.` arrives.' },
      { wrong: 'Source maps publicly on the CDN.', right: 'In a private place, by part and version.' },
      { wrong: 'A ranking of teams by errors.', right: 'Measure how fast they are repaired.' },
      { wrong: 'Files of the parts without `Timing-Allow-Origin`.', right: 'All times are zero, and nobody knows whether the server or the size is to blame.' }
    ],
    say: [
      'The shell starts one collector, and the parts only get a `report` function. With each message go the versions of all parts on the page.',
      'The owner is in the address, because each part lies in its own folder. I go through the stack from the top and skip shared code. If no part appears in it, the error boundary around the part decides, and otherwise it is the platform team.',
      'For this, scripts have to be loaded with CORS, or there is only "Script error.". Source maps lie privately, by part and version.',
      'For slow clicks I use long animation frames, which name the scripts. If only React stands there, a Profiler around each part helps, for a small share of the visitors.'
    ],
    follow: [
      ['What if all teams share one bundle?', 'Then the address does not help. The bundler can write the name of the part into the names of the files (chunks), or the source map leads to the folder in the repository, and this to the owner.'],
      ['Who gets errors in shared code?', 'Usually the caller. But if the same shared line breaks in several parts, the owner of the shared code. This is easy to calculate: the same line, more than one part.'],
      ['How do you introduce this with teams that have their own tool?', 'First only collect in addition and show them how many errors they do not see. Then switch theirs off, one after the other.'],
      ['What does somebody on duty see first?', 'Which part, since which version, for how many people, and a button to go back to the previous version. Not the stack.'],
      ['Why do you only see zeros in the loading times?', 'The file comes from another host that does not send `Timing-Allow-Origin`. The browser then hides details.'],
      ['How do you find out whether the browser, the network or the server is slow?', 'Each action gets a random number that goes along in the header `traceparent`. All servers write it down, and in one picture you see the pieces.']
    ],
    quiz: [
      ['Where does one read the owner?', 'From the addresses in the stack.'],
      ['Why skip shared code?', 'The one who called it with nonsense is meant.'],
      ['What does "Script error." mean?', 'The script comes from another host without CORS.'],
      ['When does the error boundary help?', 'If no part is in the stack, as with shared components while drawing.'],
      ['What names the scripts for a slow click?', 'A long animation frame.'],
      ['How often is the same error sent?', 'The 1st, 10th, 100th time, with the number.'],
      ['Which three headers should the files of each part have?', '`Access-Control-Allow-Origin`, `Timing-Allow-Origin` and a long `Cache-Control`.']
    ],
    takeaways: [
      'The address knows the owner.',
      'One collector for all.',
      'Every error belongs to somebody.',
      'Always send the versions along.',
      'Loud is not the same as useful.'
    ],
    figures: [
      {
        id: 'read', viewBox: '0 0 360 170', title: 'From the error to the team',
        desc: 'Stack with addresses; whose; basket team; platform.',
        caption: 'Shared code is skipped. The first address that belongs to a part decides.',
        svg: `<rect class="f-grey" x="4" y="10" width="172" height="118" rx="8"/>${T(16, 32, 'TypeError: price', 'd-bold')}<rect class="f-green" x="12" y="68" width="156" height="24" rx="4"/>${T(20, 56, '/shared/format.js', 'd-dim d-small')}${T(20, 84, '/basket/42/a.js', 'd-text d-small')}${T(20, 112, '/shared/react.js', 'd-dim d-small')}${A('M178 80 H236')}${B(240, 50, 116, 60, 'f-green', 'basket', 'version 42')}${T(90, 152, 'the stack', 'd-dim d-small d-mid')}${T(298, 134, 'the owner', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'top', viewBox: '0 0 360 140', title: 'From the top',
        desc: 'shared skip; search found; or nothing then boundary.',
        svg: frames([[0, ['/shared/format.js', '/search/18/b.js', '/shared/react.js'], 'skip', 'The top line is in shared code. Go on.'], [1, ['/shared/format.js', '/search/18/b.js', '/shared/react.js'], 'search', 'This address lies in the folder of the search. Found, and the version, too.'], [3, ['/shared/button.js', '/shared/react.js', '/shared/react.js'], 'ask the boundary', 'Another case: no part at all in the stack. Then the boundary that caught it decides.']].map(([n, l, r, t]) => [t, `${l.map((x, i) => `<rect class="${i === n ? (r === 'skip' ? 'f-yellow' : 'f-green') : 'f-grey'}" x="6" y="${8 + i * 42}" width="170" height="34" rx="6"/>` + T(16, 30 + i * 42, x, 'd-text d-small')).join('')}${T(274, 74, r, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Whose is it?',
        intro: 'Read the stack from the top.',
        markup: `<div class="demo-stage"><code class="ws-q" style="white-space:pre-line"></code><p class="ws-b"></p></div><div class="demo-controls"><button type="button" data-a="search">search</button><button type="button" data-a="basket">basket</button><button type="button" data-a="platform">platform</button><button type="button" data-a="nobody">throw away</button><button type="button" class="ws-n">Next</button></div><p class="demo-readout ws-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['/basket/42/a.js\n/shared/react.js', '', 'basket', 'The first line is already in the folder of the basket.'], ['/shared/format.js\n/search/18/b.js', '', 'search', 'Skip the shared one. The search has called it.'], ['/shared/button.js\n/shared/react.js', 'caught by the boundary around: basket', 'basket', 'No part in the stack, so the boundary decides.'], ['chrome-extension://abc/x.js', '', 'nobody', 'An extension of the visitor.'], ['/shell.js', '', 'platform', 'The shell belongs to the platform team.'], ['/basket/42/a.js\n/shared/react.js', 'caught by the boundary around: search', 'basket', 'The stack comes first. The search shows a piece of the basket.']]; let at = 0;
          const draw = () => { G.put($('.ws-q'), Q[at][0]); G.put($('.ws-b'), Q[at][1]); G.put($('.ws-r'), 'Error ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, , a, w] = Q[at]; G.put($('.ws-r'), (b.dataset.a === a ? 'Right. ' : (a === 'nobody' ? 'Throw it away. ' : 'It is: ' + a + '. ')) + w); });
          $('.ws-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The same steps are in the function in section 6.'
      },
      {
        title: 'Wake somebody up?',
        intro: 'It is three in the morning.',
        markup: `<div class="demo-controls"><label>What fails <select class="wu-w"><option value="1">"Buy"</option><option value="0">the picture in the footer</option></select></label><label>For how many <input type="range" class="wu-n" min="0" max="10" step="0.5" value="0.5"></label><label>Minutes already <input type="range" class="wu-m" min="0" max="30" step="1" value="2"></label></div><p class="demo-readout wu-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const buy = $('.wu-w').value === '1', n = +$('.wu-n').value, m = +$('.wu-m').value; const s = n + ' % of visitors, for ' + m + ' minutes: '; G.put($('.wu-r'), s + (n === 0 ? 'nothing to do.' : !buy ? 'let them sleep. It goes on the list for the morning.' : n < 2 ? 'not yet. Watch it, and put it on the list.' : m < 5 ? 'wait a moment, perhaps it is only a short jolt.' : 'yes. People cannot buy, and it does not stop.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'What counts is what people cannot do, how many, and whether it lasts. Not the number of errors.'
      }
    ],
    prereqs: [['mfe-fault-isolation-degradation', 'a boundary around each part'], ['mfe-remote-entry-contracts', 'folders with versions'], ['core-web-vitals-lcp-inp-cls', 'what INP means']],
    related: ['mfe-fault-isolation-degradation', 'mfe-independent-deploys-canaries', 'mfe-cut-lcp-pdp', 'mfe-remote-entry-contracts', 'core-web-vitals-lcp-inp-cls'],
    staff: [
      '"Unknown" and "passed on" below 5 %.',
      'One shared line with three owners: ask the shared package.',
      '`traceparent` with the part, only to your own servers.',
      'Few values for charts, the rest in the single message.'
    ],
    sources: [
      ['W3C: Long Animation Frames API', 'https://www.w3.org/TR/long-animation-frames/'],
      ['Chrome for Developers: Long Animation Frames', 'https://developer.chrome.com/articles/long-animation-frames'],
      ['MDN: PerformanceScriptTiming', 'https://developer.mozilla.org/en-US/docs/Web/API/PerformanceScriptTiming'],
      ['MDN: Window error event', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/error_event'],
      ['React: Profiler', 'https://react.dev/reference/react/Profiler'],
      ['Node.js: module.SourceMap', 'https://nodejs.org/api/module.html#class-modulesourcemap'],
      ['W3C: Trace Context', 'https://www.w3.org/TR/trace-context/']
    ],
    portal: {
      good: ['One collector in the shell, the parts only get `report(error)`. The owner is the first address of a **part** in the stack, shared code is skipped. If there is none (a shared component while drawing), the **error boundary** decides, and otherwise the platform team. Send the versions of all parts, and the 1st, 10th, 100th of the same error.', 'Load scripts with `crossorigin` and the CORS header, or only "Script error." arrives. Source maps private, by part and version. Slow clicks: **long animation frames** name the scripts. If only React stands there, a `<Profiler>` per part with `react-dom/profiling` for a few visitors.'],
      code: { lang: 'js', tags: ['observability', 'stack', 'ownership', 'microfrontends'], src: "// parts: { basket: { at: 'https://cdn.example/basket/42/', team: 'buying' } }\nconst ADDRESS = /((?:https?|chrome-extension):\\/\\/[^\\s()]+?):\\d+:\\d+/g;\n\nfunction whose(error, parts, boundary) {\n  const urls = [...String(error?.stack ?? '').matchAll(ADDRESS)].map(m => m[1]);\n  if (/-extension:/.test(urls[0])) return null;             // not ours\n  for (const url of urls) {\n    if (url.includes('/shared/')) continue;                 // the caller is meant\n    const name = Object.keys(parts).find(p => url.startsWith(parts[p].at));\n    if (name) return { part: name, team: parts[name].team };\n  }\n  return parts[boundary]                                    // React calls components itself\n    ? { part: boundary, team: parts[boundary].team }\n    : { part: 'shell', team: 'platform' };\n}" }
    }
  });
})();
