(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-autocomplete-e2e', {
    schema: 3,
    id: 'design-autocomplete-e2e',
    track: 'method',
    order: 2,
    level: 'Hard',
    title: 'Design an autocomplete service end to end: client, API, ranking and caching',
    concepts: ['system-design', 'performance', 'caching', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can design the suggestions under a search field from the key press to the server and back, and explain each part with a number.',
    ask: ['How many people type at the same time?', 'How quick should a suggestion be there?', 'Are the suggestions the same for everybody?', 'How up to date must they be?'],
    plain: 'Someone types "pe" into the search of a shop, and "pen", "pencil case" and "pepper" appear below. It feels like magic, because it is there after a blink. Behind it, thousands of questions per second may arrive, and each of them has a few milliseconds. "Ask the database with each letter" does not work. What does?',
    start: {
      know: 'You know the field itself (keys, roles, debounce), HTTP caching, and roughly how a design interview runs. You have built the field. New here is everything behind it: requests, ranking and caches.',
      need: 'Think of a row of **sieves**. Each one holds back questions that do not have to go further: the browser, the cache near the user, the server. And the server does not search at all. It only looks up what was calculated **in advance**.'
    },
    words: [
      ['Prefix', 'What has been typed so far, for example "pe".'], ['p95', '95 of 100 answers are quicker than this.'], ['Debounce', 'Wait until someone pauses briefly.'], ['Edge', 'A cache server near the user, part of a CDN.'], ['Origin', 'Your own server behind it.'], ['Index', 'A prepared table for looking up.'], ['Trie', 'A tree of letters. Another form of this table.'], ['Ranking', 'The order of the suggestions.'], ['Feedback loop', 'What is on top is clicked, and so stays on top.'], ['Purge', 'Remove something from the cache immediately.']
    ],
    big: [
      { figure: 'sieves' },
      { ordered: ['Agree on numbers.', 'The browser asks rarely.', 'One address, one answer.', 'Calculate in advance.', 'The order.', 'Caches, and what if it fails.'] }
    ],
    lesson: [
      {
        title: 'Agree on numbers',
        body: [
          'First ask, then calculate. Say, 10 million searches a day with six letters each:',
          { play: { id: 'load', title: 'Try it: calculate the load', js: "const searches = 10_000_000, letters = 6;\nconst perSecond = searches * letters / 86_400;\nconst busy = perSecond * 5;                       // in the evening five times as much\nconsole.log('average:', Math.round(perSecond), 'keys per second');\nconsole.log('evening:', Math.round(busy));\nconsole.log('with 7 % getting through:', Math.round(busy * 0.07));", task: 'What if only one million people search per day? Is a large design still needed?' } },
          { word: ['p95', 'And the speed: "Under 100 ms for 95 of 100 answers." Not the average, since that hides the slow ones.'] },
          'Say from **when** you count: from sending the question, not from the key press. In between there is a waiting time.',
          { think: { q: 'Why is "are they the same for everybody?" the most important question?', a: 'Only then one answer may be shared between people in a cache. This decides about almost the whole design.' } }
        ]
      },
      {
        title: 'The browser asks rarely',
        body: [
          'The cheapest question is the one that is never sent. Four things in the browser:',
          { word: ['Debounce', 'Only ask after a pause of about 120 ms. Anyone who types quickly asks once instead of four times. With 300 ms it feels slow.'] },
          { list: ['**Remember:** answers of the last minute. With Backspace, the answer is there already.', '**Break off:** cancel the old question with `AbortController`, so that a late answer does not overwrite a new one.', '**Filter by yourself:** if the server says "these are all", nothing has to be asked for the next letter.'] },
          { play: { id: 'client', title: 'Try it: who is asked?', js: "const answers = { p: { items: ['pen', 'paper', 'pencil'], all: false }, pen: { items: ['pen', 'pencil'], all: true } };\nconst memory = new Map();\nfunction suggest(q) {\n  if (memory.has(q)) return [memory.get(q).items, 'memory'];\n  for (let n = q.length - 1; n > 0; n--) {\n    const known = memory.get(q.slice(0, n));\n    if (known?.all) return [known.items.filter(i => i.startsWith(q)), 'filtered from ' + q.slice(0, n)];\n  }\n  memory.set(q, answers[q] ?? { items: [], all: true });\n  return [memory.get(q).items, 'SERVER'];\n}\nfor (const q of ['p', 'pen', 'penc', 'pen', 'p']) console.log(q.padEnd(5), ...suggest(q));", task: 'Set `all` to `false` for "pen". What would go wrong if it were still filtered?' } },
          { think: { q: 'From how many letters on do you ask?', a: 'Often from the first or second. For one letter there are only 26 answers, and they are always in the cache.' } }
        ]
      },
      {
        title: 'One address, one answer',
        body: [
          'The interface is small: `GET /suggest?q=pe&lang=en`. With GET, everything on the way can cache the answer.',
          { word: ['Prefix', 'Make many inputs into **one**: small letters, without accents, without double spaces. "PE", "pe" and "pé" should have the same address, otherwise the cache has three entries for the same thing.'] },
          { play: { id: 'fold', title: 'Try it: the same address', js: "const fold = q => q.normalize('NFD').replace(/\\p{M}/gu, '').toLowerCase().trim().replace(/\\s+/g, ' ').slice(0, 40);\nfor (const q of ['Pen', ' PEN ', 'pén', 'pen  case']) console.log(JSON.stringify(fold(q)));", task: 'Why the limit of 40 characters?' } },
          { code: { label: 'The answer', lang: 'json', src: "{ \"q\": \"pe\",\n  \"items\": [ { \"text\": \"pen\", \"kind\": \"search\" }, { \"text\": \"pencil case\", \"kind\": \"product\" } ],\n  \"all\": false }" } },
          'It contains `q`, so that the browser can check whether it still fits what is in the field. And nothing private, because it is shared.',
          { think: { q: 'The person\'s own last searches should be on top. How, without anything private in the shared answer?', a: 'They are stored on the device, and the browser puts them in front.' } }
        ]
      },
      {
        title: 'Where does the time go?',
        body: [
          'You promised: "95 of 100 answers within 100 milliseconds". Now divide these 100 among all stations. This is called a **time budget**, and it shows at once where you have to work:',
          { table: { title: 'One question on its way', head: ['Station', 'From the CDN', 'Down to the server'], rows: [
            ['to the nearest city', '15 ms', '15 ms'],
            ['looking in the store there', '2 ms', '2 ms'],
            ['from there to the server and back', '', '80 ms'],
            ['looking up in the table', '', '1 ms'],
            ['back to the browser', '15 ms', '15 ms'],
            ['**together**', '**32 ms**', '**113 ms**']
          ] } },
          'The most surprising line is the fourth. The search itself, about which everybody talks, takes **one** millisecond. Nearly everything else is distance.',
          'So the real question is: how many questions does the CDN answer? Calculate with the share of hits:',
          { play: { id: 'budget', title: 'Try it: how many hits are needed?', task: 'With servers in three parts of the world the way is 20 ms instead of 80. What changes?', js: "const hit = 32, miss = 113;                                     // ms, from the table\nfor (const share of [0.5, 0.8, 0.95, 0.99]) {\n  const average = hit * share + miss * (1 - share);\n  const p95 = share >= 0.95 ? hit : miss;                       // of 100 questions, the 95th slowest\n  console.log((share * 100) + ' % from the CDN | average', average.toFixed(0), 'ms | p95', p95, 'ms');\n}" } },
          'At 80 percent the average looks good, 48 milliseconds. But p95 is still 113. The goal is only reached from 95 percent on. This is why one agrees on percentiles and not on an average.',
          'How do you get so many hits? By few different addresses. Small letters, no spaces at the end, the same order of the parameters, and nothing personal in it. Each needless difference makes a new address and a miss.',
          { think: { q: 'Would HTTP/3 or a faster database help?', a: 'The database hardly, it only takes one millisecond. HTTP/3 helps with poor networks and at the beginning of a connection. But the greatest gain is: answer close to the people.' } }
        ]
      },
      {
        title: 'Calculate in advance',
        body: [
          { word: ['Origin', 'What reaches your own server must be answered in a few milliseconds. Going through 100,000 names each time is too slow.'] },
          { word: ['Index', 'So turn it round. For **each** possible beginning, calculate the best eight **once**, and store them in a table. Then the answer is one single look:'] },
          { stepper: 'index' },
          { play: { id: 'index', title: 'Try it: build the table', js: "const items = [['pen', 90], ['pencil case', 60], ['pepper', 75], ['paper', 80], ['red pen', 40]];\nconst index = new Map(), BEST = 3;\nfor (const [name] of items.toSorted((a, b) => b[1] - a[1])) {          // best first\n  const starts = new Set();\n  for (const word of [name, ...name.split(' ').slice(1)])               // later words count too\n    for (let n = 1; n <= word.length; n++) starts.add(word.slice(0, n));\n  for (const s of starts) {\n    const list = index.get(s) ?? { items: [], all: true };\n    list.items.length < BEST ? list.items.push(name) : list.all = false;\n    index.set(s, list);\n  }\n}\nconsole.log('p  ', index.get('p'));\nconsole.log('pen', index.get('pen'));\nconsole.log(index.size, 'entries');", task: 'Search for "red" and for "ca". Why does "ca" find something?' } },
          { word: ['Trie', 'Interviewers like to hear this word: a tree in which each step is a letter. It saves room, because common beginnings are stored once. The idea is the same: the best ones lie ready at each place.'] },
          { think: { q: 'The table is built again every hour. How do you put the new one in without a break?', a: 'Build it beside the old one, check it, and then change over in one step. If something is wrong, go back to the old one.' } }
        ]
      },
      {
        title: 'The order',
        body: [
          { word: ['Ranking', 'What is on top? Simple and good: what was searched and clicked most often, with older clicks counting less. In winter, "sun cream" should sink.'] },
          { word: ['Feedback loop', 'One trap: what is on top is seen and clicked more, and so stays on top, whether it is good or not. So correct by the place: a click on place 6 counts more than one on place 1.'] },
          { play: { id: 'rank', title: 'Try it: count fairly', js: "const seenAt = [1, 0.6, 0.4, 0.3, 0.25, 0.2];         // how many look at this place at all\nconst items = [{ name: 'A', place: 1, clicks: 1000, days: 2 }, { name: 'B', place: 6, clicks: 300, days: 2 }, { name: 'C', place: 1, clicks: 2000, days: 60 }];\nfor (const i of items) {\n  const fair = i.clicks / seenAt[i.place - 1];\n  const score = fair * 0.5 ** (i.days / 14);              // half as much after 14 days\n  console.log(i.name, 'clicks', i.clicks, '-> score', Math.round(score));\n}", task: 'C has the most clicks. Why is it last?' } },
          'And a protection: only take over a search as a suggestion if **many different** people have typed it. Otherwise names, addresses or insults show up there.',
          { think: { q: 'How do you find out whether a new order is better?', a: 'Give it to a small part of the people, and compare: how often is something chosen, and after how many letters?' } }
        ]
      },
      {
        title: 'Caches and failures',
        body: [
          { word: ['Edge', 'Between browser and server stands the CDN. Most people type the same beginnings, so nearly everything is answered there:'] },
          { lines: { title: 'One line decides', lang: 'text', rows: [
            ['Cache-Control: public,', 'May be shared, there is nothing private in it.'],
            ['max-age=60,', 'A minute in the browser.'],
            ['s-maxage=300,', 'Five minutes at the edge.'],
            ['stale-while-revalidate=600', 'After that, still give the old one and fetch a new one in the background.']
          ] } },
          { word: ['Purge', 'If a word must disappear **at once**, blocking it on the server is not enough. The edge would still give it out for up to 15 minutes. It has to be thrown out there too.'] },
          'If the suggestions fail: show nothing. No error message, no spinner. The search itself has to work with Enter without them.',
          { demo: 0 },
          { demo: 1 },
          { think: { q: 'What do you measure in operation?', a: 'p95 as seen by the browser, how much the edge answers itself, the share of empty answers, and how often a suggestion is chosen.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Typing mistakes', body: [
        'First look up normally. Only if nothing is found, look for similar beginnings with one changed letter. This is a second, slower way, and it is needed for few questions.'
      ] },
      { title: 'New trends', body: [
        'The hourly table does not know what has begun ten minutes ago. A second small table with the last minutes is laid over it.'
      ] },
      { title: 'WebSockets instead?', body: [
        'No. Each question is independent and short, and GET can be cached. With an open connection, the CDN would be of no use.'
      ] },
      { title: 'A small shop', body: [
        'With 2,000 products: send the whole list once, compressed perhaps 20 KB, and filter in the browser. No service at all. Say this in the interview, it shows judgement.'
      ] }
    ],
    walk: [
      'The heart of the server: build the table and answer.',
      { code: { label: 'suggest.js', lang: 'js', src: "const fold = q => q.normalize('NFD').replace(/\\p{M}/gu, '').toLowerCase().trim().replace(/\\s+/g, ' ').slice(0, 40);\n\nexport function buildIndex(items, blocked = new Set(), best = 8) {\n  const index = new Map();\n  for (const item of items.toSorted((a, b) => b.score - a.score)) {      // so every list is in order\n    const name = fold(item.text);\n    if (blocked.has(name)) continue;\n    const starts = new Set();\n    for (let from = 0; from >= 0; from = name.indexOf(' ', from) + 1 || -1) {\n      for (let to = from + 1; to <= name.length; to++) starts.add(name.slice(from, to));\n    }\n    for (const start of starts) {\n      const list = index.get(start) ?? { items: [], all: true };\n      list.items.length < best ? list.items.push({ text: item.text, kind: item.kind }) : list.all = false;\n      index.set(start, list);\n    }\n  }\n  return index;\n}\n\nlet index = new Map();\nexport const swap = next => { if (next.size > 0) index = next; };        // all at once\n\nexport function handle(url) {\n  const q = fold(url.searchParams.get('q') ?? '');\n  const { items, all } = index.get(q) ?? { items: [], all: true };\n  return Response.json({ q, items, all }, {\n    headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600' },\n  });\n}" } },
      'And how you go through it in 40 minutes:',
      { table: { title: 'A plan for the conversation', head: ['Minutes', 'What'], rows: [
        ['0 to 5', 'questions and numbers'],
        ['5 to 10', 'the row of sieves as a drawing'],
        ['10 to 20', 'browser and interface'],
        ['20 to 30', 'table and order'],
        ['30 to 40', 'caches, failures, measuring, what would come later']
      ] } }
    ],
    mistakes: [
      { wrong: 'Searching the database with each letter.', right: 'Calculate the best ones per beginning in advance.' },
      { wrong: '"100 ms after the key press", with 120 ms of waiting.', right: 'Say from when you count.' },
      { wrong: 'Own searches in the shared answer.', right: 'Add them on the device.' },
      { wrong: 'Ordering simply by clicks.', right: 'Correct by the place, and let old ones fade.' },
      { wrong: 'An error message when suggestions fail.', right: 'Nothing. Enter still searches.' }
    ],
    say: [
      'I begin with numbers: 10 million searches with six letters are about 700 keys per second, and in the evening around 3,500. I want 100 ms at p95, and I ask whether the suggestions are the same for everybody.',
      'The design is a row of sieves. The browser debounces by 120 ms, caches answers and filters locally if it knows all. Then the CDN answers most of the rest.',
      'My own server only looks up. For each beginning, the best eight lie ready in a table that is built again every hour and swapped in one step.',
      'The order comes from clicks, corrected by the place, and older ones count less. Nothing private is in the shared answer. If it fails, the list stays empty and the search still works.'
    ],
    follow: [
      ['How large does the table become?', '100,000 names with about 15 letters give perhaps a million beginnings. With eight entries each, that is some hundred megabytes, so it fits into memory. For more, limit the beginnings to ten letters.'],
      ['How do you handle several languages?', 'A table per language, and the language in the address, so that the cache separates them. Not from the `Accept-Language` header, since that has many variants.'],
      ['What if one server is not enough?', 'The table is only read, so simply copy it to several. This is the simplest kind of growth. Splitting it by first letter would only be needed if it no longer fits into memory.'],
      ['How do you test it?', 'The table with fixed examples, the client with a pretended network in which answers overtake each other, and the whole with a load test using real recorded inputs.'],
      ['Where does the time go in an autocomplete?', 'Nearly all of it into the distance. The look-up takes about a millisecond. So the share of answers from the CDN decides.']
    ],
    quiz: [
      ['What does p95 mean?', '95 of 100 answers are quicker.'],
      ['What are the sieves?', 'Waiting, memory and own filtering in the browser, then the edge, then the table.'],
      ['Why fold the input?', 'So that the same question has one address in the cache.'],
      ['What does the server do per question?', 'One look into a prepared table.'],
      ['What is the feedback loop?', 'What is on top is clicked more and stays on top.'],
      ['What if a word must go at once?', 'Block it on the server and purge it at the edge.'],
      ['80 percent hits in the CDN. Is p95 the time of a hit or of a miss?', 'Of a miss. The 95th of 100 questions belongs to the slow 20.']
    ],
    takeaways: [
      'Numbers first.',
      'The best question is never sent.',
      'Look up, do not search.',
      'Shared answers hold nothing private.',
      'If it fails, nobody notices.'
    ],
    figures: [
      {
        id: 'sieves', viewBox: '0 0 360 210', title: 'A row of sieves',
        desc: 'Keys 100, browser leaves 40, edge leaves 7, origin table.',
        caption: 'Of 100 key presses, about 7 reach your own server. The numbers are an example.',
        svg: `${[['100 keys', 340, 'f-grey'], ['browser: 40 go on', 250, 'f-blue'], ['edge: 7 go on', 170, 'f-yellow'], ['server: look up', 150, 'f-green']].map(([t, w, c], i) => B(180 - w / 2, 6 + i * 52, w, 38, c, t) + (i < 3 ? A('M180 ' + (45 + i * 52) + ' V' + (57 + i * 52)) : '')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'index', viewBox: '0 0 360 170', title: 'Building the table',
        desc: 'pen goes in under p, pe, pen; then paper; then pepper.',
        svg: frames([[['pen'], ['pen'], ['pen'], 'The most popular first: "pen" goes into p, pe and pen.'], [['pen', 'paper'], ['pen'], ['pen'], 'Then "paper": into p, and into pa, which is not drawn here.'], [['pen', 'paper', 'pepper'], ['pen', 'pepper'], ['pen'], 'Then "pepper". Each list is in the right order by itself, because we began with the best.']].map(([a, b, c, t]) => [t, [['p', a], ['pe', b], ['pen', c]].map(([k, l], r) => B(6, 8 + r * 54, 56, 42, 'f-blue', k) + l.map((x, i) => B(74 + i * 95, 8 + r * 54, 88, 42, 'f-green', x)).join('')).join('')]))
      }
    ],
    demos: [
      {
        title: 'How many get through?',
        intro: 'Set the sieves. How many of 3,500 keys per second reach your own server?',
        markup: `<div class="demo-controls"><label>Waiting <input type="range" class="sv-w" min="0" max="300" step="20" value="0"> <span class="sv-wl"></span></label><label><input type="checkbox" class="sv-m"> memory in the browser</label><label>Edge keeps it <select class="sv-e"><option value="0">not at all</option><option value="1">1 minute</option><option value="5">5 minutes</option></select></label></div><div class="demo-stage"><b class="sv-o"></b></div><p class="demo-readout sv-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const w = +$('.sv-w').value, e = +$('.sv-e').value; let n = 3500 * (1 - .55 * Math.min(1, w / 160)); if ($('.sv-m').checked) n *= .75; if (e) n *= e === 1 ? .32 : .18; G.put($('.sv-wl'), w + ' ms'); G.put($('.sv-o'), Math.round(n / 10) * 10 + ' questions per second'); G.put($('.sv-r'), (w > 180 ? 'The waiting is noticeable by now. ' : '') + (!e ? 'The edge would help most.' : n < 500 ? 'A single server is enough for this.' : 'Good, more is possible.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'The factors are estimates. What matters: which sieve holds back most?'
      },
      {
        title: 'A word must go',
        intro: 'At 12:00 a suggestion turns out to be wrong. How long do people still see it?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="pg-s" checked> blocked on the server</label><label><input type="checkbox" class="pg-e"> purged at the edge</label></div><p class="demo-readout pg-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const s = $('.pg-s').checked, e = $('.pg-e').checked; G.put($('.pg-r'), !s && !e ? 'For ever.' : !s ? 'It is away for a moment. Then the edge fetches it from the server again.' : !e ? 'Until about 12:15: five minutes fresh, and ten more as an old answer.' : 'Until 12:01. Only the memory of the browsers still has it for a minute.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Order matters: first block it on the server, then purge at the edge.'
      }
    ],
    prereqs: [['autocomplete-build', 'the field itself, with keys and roles'], ['design-method', 'how such a conversation runs'], ['http-caching-etag', 'what the cache headers mean']],
    related: ['autocomplete-build', 'design-method', 'command-palette-cmd-k', 'cancellation-abort-backpressure', 'concurrency-promise-pool'],
    staff: [
      'One table for each language, and the language in the address.',
      'Send twenty, let the device sort them for the person.',
      'Compare the new table with the old one before switching.',
      'For a small shop: send the whole list.'
    ],
    sources: [
      ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
      ['RFC 5861: stale-while-revalidate and stale-if-error', 'https://www.rfc-editor.org/rfc/rfc5861'],
      ['MDN: AbortController', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController'],
      ['MDN: String.normalize()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize'],
      ['W3C APG: Combobox Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/'],
      ['Nielsen Norman Group: Response times, the three limits', 'https://www.nngroup.com/articles/response-times-3-important-limits/'],
      ['Cloudflare: Purge cache', 'https://developers.cloudflare.com/cache/how-to/purge-cache/']
    ],
    portal: {
      good: ['A row of sieves: wait about 120 ms, memory in the browser, own filtering if the answer holds `all`, then a CDN with one folded public address, and at the end a table from beginning to best eight, calculated in advance. Only a few percent of the keys reach the origin.', 'Order from clicks, corrected by the place and fading with time, only searches by many different people. Own history is added on the device. A blocked word also needs a purge at the CDN. If suggestions fail, show nothing.'],
      code: { lang: 'js', tags: ['system design', 'autocomplete', 'caching', 'index'], src: "// most popular first, so every list is in order by itself\nfor (const item of items.toSorted((a, b) => b.score - a.score)) {\n  for (const start of beginnings(item.name)) {             // p, pe, pen, also of later words\n    const list = index.get(start) ?? { items: [], all: true };\n    list.items.length < 8 ? list.items.push(item) : list.all = false;\n    index.set(start, list);\n  }\n}\n// answering is one look: index.get(fold(q))\n// Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600" }
    }
  });
})();
