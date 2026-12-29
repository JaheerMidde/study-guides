(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('service-worker-caching-strategies', {
    schema: 3,
    id: 'service-worker-caching-strategies',
    track: 'design',
    order: 18,
    level: 'Medium',
    title: 'Add offline support with a service worker: which caching strategy for which request',
    concepts: ['offline', 'caching', 'browser', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can make a website usable without a network, and choose the right caching strategy for each kind of request.',
    ask: ['The app should work **without a network**. Which parts, and which must not pretend to?', 'For each request you can take the **copy** first or the **network** first. How do you decide?', 'You release a **new version**, and someone has the old one open. What happens?', 'Something wrong is in the cache of 10,000 phones. How do you get it **out** again?'],
    plain: 'You are on a train, in a tunnel, and open a website. Usually an error page of the browser appears. How can your website still work?',
    start: {
      know: 'You know `fetch`, and roughly what a cache is.',
      need: 'The browser has a helper for this: a **service worker**. It stands between your page and the network, and may answer each request itself. The code is short. The difficult part is deciding what to answer.'
    },
    words: [
      ['Service worker', 'A script that runs beside the page and can answer its requests.'], ['Cache API', 'A store for answers that you fill yourself.'], ['Precache', 'Files that are stored at the very start.'], ['Cache first', 'Copy first, and the network only if there is none.'], ['Network first', 'Network first, and the copy only if that fails.'], ['Stale while revalidate', 'Show the copy at once, and fetch a new one in the background.'], ['Content hash', 'A part of the file name that changes with the content.'], ['skipWaiting', 'The new worker takes over at once.'],
      ['Stale-while-revalidate', 'The name of the strategy "the old one at once, the new one in the background".'],
      ['Navigation', 'The request for a whole page, not for a file on it.'],
      ['Navigation preload', 'The browser asks for the page already while the worker is still starting.'],
      ['Opaque response', 'An answer from another domain that nobody may look into.']
    ],
    big: [
      { figure: 'between' },
      { table: { title: 'The four strategies', head: ['Strategy', 'For what', 'Price'], rows: [['cache first', 'files with a hash in the name', 'never becomes new under the same name'], ['network first', 'pages', 'waits for the network'], ['stale while revalidate', 'lists, pictures of people', 'the first look can be old'], ['network only', 'account, payment, everything that writes', 'does not work offline']] } }
    ],
    lesson: [
      {
        title: 'What is a service worker?',
        body: [
          { word: ['Service worker', 'A JavaScript file of its own. It has no access to the page, but it receives an event for **every request** of the page:'] },
          { code: { label: 'in the page', lang: 'js', src: "if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');" } },
          { code: { label: 'sw.js, the smallest one', lang: 'js', src: "self.addEventListener('fetch', event => {\n  event.respondWith(fetch(event.request));      // hand on unchanged\n});" } },
          { list: ['It must be served from your own address, over HTTPS.', '`/sw.js` is responsible for the whole website, `/shop/sw.js` only for `/shop/`.', 'The first visit runs without it. It answers from the next loading on.'] },
          { think: { q: 'What happens in a browser without service workers?', a: 'The website works as before, only without offline. So it is an addition, never a condition.' } }
        ]
      },
      {
        title: 'Two questions for each request',
        body: [
          'Before you write code, ask for each kind of request:',
          { ordered: ['Can the content **change** under this address?', 'What does an **old answer** cost?'] },
          { demo: 0 },
          { word: ['Content hash', 'The file `app.8f3c.js` never changes. New content gets a new name. So an old copy is always right.'] },
          'An old list of products is unpleasant. An old bank balance is wrong. That is why there is no strategy for everything.',
          { think: { q: 'And requests that write, such as `POST`?', a: 'Never answer them from a copy. It would look as if something had been sent.' } }
        ]
      },
      {
        title: 'Cache first and precache',
        body: [
          { word: ['Cache API', '`caches.open(name)` opens a store. `match` looks for an answer, `put` stores one.'] },
          { word: ['Cache first', 'Is there a copy? Then take it. Otherwise fetch it and store it.'] },
          { play: { id: 'first', title: 'Try it: cache first', js: "// small stand-ins for the network and the cache\nlet requests = 0;\nconst network = async url => { requests++; return { ok: true, body: 'content of ' + url }; };\nconst cache = new Map();\n\nasync function cacheFirst(url) {\n  const copy = cache.get(url);\n  if (copy) return copy;\n  const answer = await network(url);\n  if (answer.ok) cache.set(url, answer);        // only good answers!\n  return answer;\n}\n\nasync function main() {\n  console.log((await cacheFirst('/app.8f3c.js')).body);\n  console.log((await cacheFirst('/app.8f3c.js')).body);\n  console.log('requests:', requests);\n}\nmain();", task: 'What would happen without `if (answer.ok)` if there is a short error 500?' } },
          { word: ['Precache', 'Some files are stored during installation, before anybody needs them: the styles, the script, and an offline page.'] },
          { think: { q: 'Should you store the whole website in advance?', a: 'No. That uses up data for pages which nobody opens.' } }
        ]
      },
      {
        title: 'Files from other domains',
        body: [
          'Your page uses a font from another domain. You store it in the cache, and later nothing appears, or the storage is suddenly full. Why?',
          'If a page fetches something from another domain without permission (CORS), the browser hands out a closed envelope:',
          { word: ['Opaque response', 'You may pass the answer on, for example to an `<img>`. But you may not look in. `status` is **0**, `ok` is `false`, and the body cannot be read.'] },
          'From this follow three traps:',
          { table: { title: 'Three traps with closed envelopes', head: ['Trap', 'What happens', 'Repair'], rows: [
            ['you cannot see an error', 'a 404 page is stored as a "picture", for ever', 'do not store it with "cache first"'],
            ['size', 'the browser counts much more than the real size, in Chrome several **megabytes** for each', 'store few of them, or none'],
            ['`if (answer.ok)`', 'is always `false`, so nothing is ever stored', 'ask with CORS']
          ] } },
          'Why the wrong size? If a page could see exactly how many bytes were stored, it could guess what is in the answer. For example, whether someone is logged in at another website. So the browser adds a random amount.',
          'The clean solution is to ask **with permission**. If the other server sends `Access-Control-Allow-Origin`, you get a normal answer:',
          { lines: { title: 'with permission', lang: 'js', rows: [
            ["const answer = await fetch('https://fonts.example/a.woff2', { mode: 'cors' });", 'Ask with CORS. If the server does not allow it, this is an error, and you notice it.'],
            ['console.log(answer.type, answer.status);', '`cors 200` and not `opaque 0`.']
          ] } },
          'In the HTML write `crossorigin` on the tag: `<img src="…" crossorigin>`. Then the request that arrives at your worker is one with CORS.',
          'And the simplest way of all: put the file on your own domain. Then you have no envelope, no second connection, and no foreign server that can fail.',
          { play: { id: 'opaque', title: 'Try it: may I store it?', task: 'Which answer changes if you allow opaque ones for "stale while revalidate"?', js: "function mayStore(answer, strategy) {\n  if (answer.type === 'opaque') return strategy === 'stale while revalidate' ? 'only in small numbers' : 'no: could be an error page, for ever';\n  if (answer.status === 206) return 'no: only a part of a file (video)';\n  return answer.status === 200 ? 'yes' : 'no: status ' + answer.status;\n}\nconsole.log(mayStore({ type: 'basic', status: 200 }, 'cache first'));\nconsole.log(mayStore({ type: 'basic', status: 503 }, 'cache first'));\nconsole.log(mayStore({ type: 'opaque', status: 0 }, 'cache first'));\nconsole.log(mayStore({ type: 'cors', status: 200 }, 'cache first'));" } },
          { think: { q: 'Why is an opaque answer less bad with "stale while revalidate"?', a: 'If an error was stored once, the next visit fetches it again in the background. With "cache first" it would stay for ever.' } }
        ]
      },
      {
        title: 'Network first, but not for ever',
        body: [
          { word: ['Network first', 'Pages should be fresh. So ask the network, and take the copy only if that fails.'] },
          'But a weak network is worse than none: the request does not fail, it hangs. So set a **limit** of about three seconds. After that comes the copy.',
          { stepper: 'limit' },
          { lines: { title: 'in sw.js', lang: 'js', rows: [
            ['async function networkFirst(request) {', 'Network first: we want the newest page, and the cache is only the reserve.'],
            ['  const cache = await caches.open(\'pages\');', 'Open the store with the name `pages`. If it does not exist, it is created.'],
            ['  try {', 'The network can fail, so we need `try`.'],
            ['    const answer = await fetch(request, { signal: AbortSignal.timeout(3000) });', 'Ask the network, but give up after 3 seconds.'],
            ['    if (answer.ok) await cache.put(request, answer.clone());', 'Store only good answers. An error page has no place in the cache.'],
            ['    return answer;', 'The page gets the fresh answer.'],
            ['  } catch {', 'We come here if there is no network or the 3 seconds are over.'],
            ['    return await cache.match(request) ?? await caches.match(\'/offline.html\');', 'Take the stored page. If there is none, `??` goes on to the prepared offline page.'],
            ['  }', ''],
            ['}', '']
          ] } },
          { think: { q: 'Why `answer.clone()`?', a: 'An answer can be read only once. One copy goes into the cache, and the other one to the page.' } }
        ]
      },
      {
        title: 'The worker slows down the first request',
        body: [
          'A surprising side effect: with a service worker the first page can become **slower**. Why? The browser stops the worker when it has nothing to do. If you then open a page, this happens:',
          { ordered: ['The browser starts the worker. On a phone this can take 50 to 300 milliseconds.', 'Only then does the worker see the request.', 'It says "network first", so now the request goes out.'] },
          'The time in step 1 is lost, although nobody needed it. The remedy: let both begin at the same time.',
          { word: ['Navigation preload', 'The browser sends the request for the page **while** the worker is starting. The worker later finds the answer ready.'] },
          { word: ['Navigation', 'It works only for pages: typed addresses, links, reload. Not for pictures or `fetch`.'] },
          { lines: { title: 'two places in sw.js', lang: 'js', rows: [
            ["self.addEventListener('activate', event => {", 'When the worker takes over.'],
            ['  event.waitUntil(self.registration.navigationPreload?.enable());', 'Switch it on. `?.`: older browsers do not have it.'],
            ['});', 'The end.'],
            ["self.addEventListener('fetch', event => {", 'For each request.'],
            ["  if (event.request.mode !== 'navigate') return;", 'Only pages.'],
            ['  event.respondWith((async () => {', 'We give the answer.'],
            ['    try {', 'First the network.'],
            ['      return (await event.preloadResponse) || (await fetch(event.request));', 'The prepared answer. If there is none, ask as usual.'],
            ["    } catch { return caches.match('/offline.html'); }", 'No network.'],
            ['  })());', 'The end.'],
            ['});', 'The end.']
          ] } },
          { play: { id: 'preload', title: 'Try it: how much does it save?', task: 'Take a fast computer: the worker starts in 20 ms. Is it still worth it?', js: "const start = 200, network = 300;                          // ms: starting the worker, answer of the server\nconsole.log('without a service worker:', network, 'ms');\nconsole.log('with one, without preload:', start + network, 'ms   (one after the other)');\nconsole.log('with preload:             ', Math.max(start, network), 'ms   (at the same time)');" } },
          { callout: { kind: 'warn', title: 'If you switch it on, you must use it', paras: ['If the worker calls `fetch(event.request)` without looking at `preloadResponse`, the page is requested **twice**.'] } },
          'With each of these requests the browser sends the header `Service-Worker-Navigation-Preload: true`. A server can use it to send only the middle part of the page. Most do not need this.',
          { think: { q: 'You use "cache first" for the pages. Does preload help?', a: 'No, it harms: the answer comes from the cache, and the prepared one is thrown away. Then leave it switched off.' } }
        ]
      },
      {
        title: 'First old, then new',
        body: [
          { word: ['Stale while revalidate', 'Show the copy immediately, and at the same time fetch a new one for the next time.'] },
          { play: { id: 'swr', title: 'Try it: stale while revalidate', js: "let version = 1;\nconst network = async () => ({ ok: true, body: 'list, version ' + version });\nconst cache = new Map();\n\nasync function staleWhileRevalidate(url) {\n  const copy = cache.get(url);\n  const fresh = network(url).then(answer => { if (answer.ok) cache.set(url, answer); return answer; });\n  return copy ?? fresh;                 // the copy at once, otherwise wait\n}\n\nasync function main() {\n  console.log('1st visit:', (await staleWhileRevalidate('/list')).body);\n  version = 2;                          // something changes on the server\n  console.log('2nd visit:', (await staleWhileRevalidate('/list')).body);\n  console.log('3rd visit:', (await staleWhileRevalidate('/list')).body);\n}\nmain();", task: 'On the second visit there is still version 1. For which data is that all right, and for which not?' } },
          'In a real worker the part in the background also needs `event.waitUntil(fresh)`. Otherwise the browser may stop the worker before the new copy is stored.',
          { demo: 1 },
          { think: { q: 'What do you do so that nobody mistakes the old list for a new one?', a: 'Show the state: "Updated at 9:40". Offline this is especially important.' } }
        ]
      },
      {
        title: 'A new version',
        body: [
          'If you change `sw.js`, the browser installs the new worker **beside** the old one. It then waits until all tabs with the old version are closed.',
          { stepper: 'update' },
          { word: ['skipWaiting', 'With this it takes over immediately. That sounds good, but it is dangerous: an open page has the old script and suddenly gets new files.'] },
          { ordered: ['Show: "A new version is available."', 'After the press: send the worker a message, and it calls `skipWaiting()`.', 'Then reload the page once.', 'In the `activate` event, delete the old caches.'] },
          { think: { q: 'Why delete in `activate` and not already in `install`?', a: 'During the installation the old worker is still at work and needs its caches.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Stale-while-revalidate', 'The name of the strategy "the old one at once, the new one in the background".'] }
    ],
    deeper: [
      { title: 'The emergency exit', body: [
        'If a worker with a mistake is out there, deleting `sw.js` is not a reliable help. Publish a new `sw.js` that deletes all caches and removes itself with `registration.unregister()`. Prepare it **before** you need it.'
      ] },
      { title: 'Personal data', body: [
        'The Cache API ignores `Cache-Control: no-store`. Your code decides alone. So do not store private answers, or delete them when logging out.'
      ] },
      { title: 'Space', body: [
        'The browser may delete everything if space becomes scarce. Limit the number of entries, and never keep the only copy of something important here.'
      ] },
      { title: 'Ready-made tools', body: [
        'Workbox by Google contains these strategies, tested and with limits. In a real project it is a good choice. In an interview you should still be able to explain them.'
      ] }
    ],
    walk: [
      'The complete `sw.js` with one rule for each kind of request:',
      { code: { label: 'sw.js', lang: 'js', src: "const VERSION = 'v2';\nconst FILES = 'files-' + VERSION;\nconst PAGES = 'pages-' + VERSION;\nconst START = ['/offline.html', '/app.8f3c.js', '/app.77b1.css'];\n\nself.addEventListener('install', event => {\n  event.waitUntil(caches.open(FILES).then(cache => cache.addAll(START)));\n});\n\nself.addEventListener('activate', event => {\n  event.waitUntil(caches.keys().then(names =>\n    Promise.all(names.filter(n => n !== FILES && n !== PAGES).map(n => caches.delete(n)))));\n});\n\nself.addEventListener('message', event => {\n  if (event.data === 'take over') self.skipWaiting();\n});\n\nself.addEventListener('fetch', event => {\n  const rule = ruleFor(event.request);\n  if (rule === 'cache first') event.respondWith(cacheFirst(event.request));\n  if (rule === 'network first') event.respondWith(networkFirst(event.request));\n  // everything else: no respondWith, the browser does it as usual\n});\n\nasync function cacheFirst(request) {\n  const copy = await caches.match(request);\n  if (copy) return copy;\n  const answer = await fetch(request);\n  if (answer.ok) (await caches.open(FILES)).put(request, answer.clone());\n  return answer;\n}", notes: [
        '**The version is in the name of the caches.** So `activate` can recognise the old ones.',
        '**`addAll`** fails as soon as one single file is missing. Then the new worker is not installed, and the old one stays. Good.',
        '**`networkFirst`** is the function from step 4.'
      ] } },
      'The rule is a pure function. So you can test it without a browser:',
      { play: { id: 'rule', title: 'ruleFor', js: "function ruleFor({ method, mode, url }) {\n  const { origin, pathname } = new URL(url);\n  if (method !== 'GET' || origin !== 'https://example.com') return 'network only';\n  if (pathname.startsWith('/api/account') || pathname.startsWith('/api/orders')) return 'network only';\n  if (mode === 'navigate') return 'network first';\n  if (/\\.[0-9a-f]{4,}\\.(js|css|woff2)$/.test(pathname)) return 'cache first';\n  if (pathname.startsWith('/api/products')) return 'stale while revalidate';\n  return 'network only';\n}\n\nconst requests = [\n  { method: 'GET', mode: 'navigate', url: 'https://example.com/products' },\n  { method: 'GET', mode: 'no-cors', url: 'https://example.com/app.8f3c.js' },\n  { method: 'GET', mode: 'cors', url: 'https://example.com/api/products' },\n  { method: 'GET', mode: 'cors', url: 'https://example.com/api/account' },\n  { method: 'POST', mode: 'cors', url: 'https://example.com/api/products' },\n];\nfor (const request of requests) {\n  console.log(request.method, new URL(request.url).pathname.padEnd(14), ruleFor(request));\n}", task: 'Why is the last line "network only" and not "cache first"? Think of requests that you have forgotten.' } }
    ],
    mistakes: [
      { wrong: 'Cache first for everything.', right: 'Then even the page itself never becomes new. Only for files with a hash.' },
      { wrong: 'Storing every answer.', right: 'Only `answer.ok`. Otherwise an error page stays for months.' },
      { wrong: 'Network first solves offline.', right: 'Only with a limit. A weak network does not fail, it hangs.' },
      { wrong: '`skipWaiting()` directly in `install`.', right: 'Open pages can break. Ask first, then reload.' },
      { wrong: 'Going back to the old `sw.js` repairs everything.', right: 'The wrong copies are still there. The new worker must delete them.' },
      { wrong: 'Switching on navigation preload and then calling `fetch(event.request)`.', right: 'Use `event.preloadResponse` first. Otherwise each page is requested twice.' },
      { wrong: 'Storing opaque answers with "cache first".', right: 'You cannot see whether it is an error. Ask with CORS, or put the file on your own domain.' }
    ],
    say: [
      'A service worker stands between page and network. For each kind of request I ask two things: can the content change under this address, and what does an old answer cost?',
      'Files with a hash: cache first. Pages: network first with a limit of three seconds, then the copy, then an offline page. Lists: stale-while-revalidate, so the old one at once and the new one in the background. Account and everything that writes: network only.',
      'A new worker waits until the old one is no longer needed. I offer the update, reload after a yes, and delete old caches in activate. For emergencies a worker lies ready that deletes everything and removes itself.'
    ],
    follow: [
      ['Which cache wins, that of the worker or the HTTP cache?', 'The worker is asked first. If it calls `fetch`, this request goes through the HTTP cache as usual.'],
      ['How do you test it?', 'The rules as pure functions. The rest in a real browser, for example with Playwright: load, switch off the network, load again.'],
      ['Can you send forms offline?', 'Store them in IndexedDB and send them later, with an idempotency key. And show clearly: "Not sent yet".'],
      ['Does every website need this?', 'No. Good HTTP headers are often enough. A worker is worth it if people really use the site on the move.'],
      ['Can a service worker make a page slower?', 'Yes, its start delays the first request. With navigation preload the browser asks for the page at the same time.'],
      ['What is an opaque response?', 'An answer from another domain without CORS. Status 0, unreadable, and counted much larger in the storage. I avoid it with CORS or by hosting the file myself.']
    ],
    quiz: [
      ['Which strategy fits `app.8f3c.js`?', 'Cache first.'],
      ['Which one fits pages?', 'Network first, with a limit.'],
      ['What does "stale while revalidate" show at once?', 'The old copy.'],
      ['What do you check before storing?', '`answer.ok`'],
      ['When does a new worker take over?', 'When all old tabs are closed, or after `skipWaiting()`.'],
      ['Where do you delete old caches?', 'In the `activate` event.'],
      ['Which `status` does an opaque response have?', '0, whether it worked or not.']
    ],
    takeaways: [
      'Two questions for each request.',
      'Hash: cache first. Page: network first.',
      'Never pretend with money or accounts.',
      'Offer updates, do not force them.',
      'Prepare the emergency exit.'
    ],
    figures: [
      {
        id: 'between', viewBox: '0 0 360 180', title: 'The helper in between',
        desc: 'The page asks the service worker. It answers from the cache or asks the network.',
        caption: 'The page does not notice where the answer comes from.',
        svg: `${B(8, 60, 90, 50, 'f-blue', 'Page')}${A('M98 85 H122')}${B(126, 54, 108, 62, 'f-yellow', 'Service', 'worker')}${A('M234 72 L264 44')}${B(268, 12, 84, 50, 'f-green', 'Cache')}${A('M234 98 L264 126')}${B(268, 108, 84, 50, 'f-grey', 'Network')}`
      }
    ],
    steppers: [
      {
        id: 'limit', viewBox: '0 0 360 160', title: 'Network first with a limit',
        desc: 'Good network: answer after 200 ms. Weak network: after 3 seconds the copy. No network and no copy: the offline page.',
        svg: frames([['f-green', 'after 0.2 s', 'f-grey', 'not needed', 'fresh page', 'Good network: the fresh page arrives and is also stored.'], ['f-red', 'hangs …', 'f-green', 'there', 'copy', 'Weak network: after 3 seconds we stop waiting and take the copy.'], ['f-red', 'none', 'f-red', 'empty', 'offline page', 'No network and no copy: the offline page says what is going on.']].map(([nc, n, cc, c, r, t]) => [t, `${B(8, 12, 150, 50, nc, 'Network', n)}${B(202, 12, 150, 50, cc, 'Cache', c)}${T(180, 96, 'The person sees:', 'd-dim d-small d-mid')}${B(95, 106, 170, 40, 'f-yellow', r)}`]))
      },
      {
        id: 'update', viewBox: '0 0 360 150', title: 'Old and new worker',
        desc: 'Version 1 works. Version 2 is installed and waits. After the press, version 2 takes over and version 1 is gone.',
        svg: frames([[['v1', 'works', 'f-green'], null, 'You have released nothing yet. Version 1 answers all requests.'], [['v1', 'works', 'f-green'], ['v2', 'installed, waits', 'f-yellow'], 'A new version is out. It loads its files and waits. The open page keeps on using version 1.'], [['v1', 'gone', 'f-grey'], ['v2', 'works', 'f-green'], 'The person presses "Update". Version 2 takes over, deletes the old caches, and the page reloads.']].map(([a, b, t]) => [t, `${B(16, 40, 150, 56, a[2], a[0], a[1])}${b ? B(194, 40, 150, 56, b[2], b[0], b[1]) : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Choose the strategy',
        intro: 'Answer the two questions.',
        markup: `<div class="demo-controls"><label>Can it change under this address? <select class="cs-a"><option value="n">no (hash in the name)</option><option value="y">yes</option></select></label><label>What does an old answer cost? <select class="cs-b"><option value="0">hardly anything</option><option value="1">it is annoying</option><option value="2">it is wrong or dangerous</option></select></label></div><div class="demo-stage"><b class="cs-o"></b></div><p class="demo-readout cs-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const b = $('.cs-b').value; const [o, r] = $('.cs-a').value === 'n' ? ['Cache first', 'For example app.8f3c.js. A copy is always right.'] : b === '0' ? ['Stale while revalidate', 'For example a list of articles. At once, and fresh next time.'] : b === '1' ? ['Network first, with a limit', 'For example the page itself.'] : ['Network only', 'For example the account or the price at checkout. Better an honest error.']; G.put($('.cs-o'), o); G.put($('.cs-r'), r); }
          root.addEventListener('change', draw); draw();
        },
        read: 'You do not have to learn the strategies by heart. They follow from the two answers.'
      },
      {
        title: 'Compare strategies',
        intro: 'The copy is from yesterday. What does the person see, and when?',
        markup: `<div class="demo-controls"><label>Strategy <select class="cp-s"><option>cache first</option><option>network first (limit 3 s)</option><option>stale while revalidate</option><option>network only</option></select></label><label>Network <select class="cp-n"><option value="g">good (0.2 s)</option><option value="w">weak (40 s)</option><option value="o">none</option></select></label></div><div class="demo-stage"><b class="cp-o"></b></div><p class="demo-readout cp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const s = $('.cp-s').selectedIndex, n = $('.cp-n').value; let o, r = ''; if (s === 0) { o = 'yesterday, at once'; r = 'And tomorrow still the same.'; } else if (s === 1) { o = n === 'g' ? 'today, after 0.2 s' : n === 'w' ? 'yesterday, after 3 s' : 'yesterday, almost at once'; r = n === 'w' ? 'Without the limit it would be 40 seconds.' : 'Fresh if possible.'; } else if (s === 2) { o = 'yesterday, at once'; r = n === 'o' ? 'The next time too, because nothing new could be fetched.' : 'The next time: today.'; } else { o = n === 'g' ? 'today, after 0.2 s' : n === 'w' ? 'today, after 40 s' : 'an error'; r = 'Never wrong, but not always there.'; } G.put($('.cp-o'), o); G.put($('.cp-r'), r); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Look at the weak network: there the strategies differ the most.'
      }
    ],
    prereqs: [['cdn-cache-key', 'copies on servers, and names with a hash'], ['news-feed-client-data-layer', 'a list that is old, and one that is fresh'], ['frontend-api-client', 'limits for waiting']],
    related: ['design-offline-first-app', 'cdn-cache-key', 'frontend-api-client', 'form-autosave-drafts-conflicts', 'lazy-loading-code-splitting'],
    staff: [
      'Ask first whether good cache headers are enough.',
      'Promise something that can be tested, such as "each opened walk works in the cellar".',
      'Release the worker to one visit in a hundred first.',
      'Mark measurements from pages with a worker, or your numbers will lie.'
    ],
    sources: [
      ['MDN: Using Service Workers', 'https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers'],
      ['web.dev: The service worker lifecycle', 'https://web.dev/articles/service-worker-lifecycle'],
      ['MDN: Cache', 'https://developer.mozilla.org/en-US/docs/Web/API/Cache'],
      ['MDN: ServiceWorkerContainer.register(), updateViaCache', 'https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register'],
      ['Chrome for Developers: Workbox', 'https://developer.chrome.com/docs/workbox'],
      ['Chrome for Developers: Removing buggy service workers', 'https://developer.chrome.com/docs/workbox/remove-buggy-service-workers'],
      ['MDN: Storage quotas and eviction criteria', 'https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria'],
      ['web.dev: Navigation preload', 'https://web.dev/blog/navigation-preload']
    ],
    portal: {
      good: ['Two questions: can it change under this address, what does an old answer cost? Hash files = cache first; pages = network first with a 3 s limit, then copy, then offline page; lists = stale while revalidate; account, payment, writes = network only.', 'A new worker waits beside the old one: offer the update, `skipWaiting` after a yes, reload; delete old caches in `activate`; store only `ok` answers; keep a self-removing worker ready.'],
      code: { lang: 'js', tags: ['offline', 'caching', 'browser'], src: "// network first, but not for ever\nasync function networkFirst(request) {\n  const cache = await caches.open('pages');\n  try {\n    const answer = await fetch(request, { signal: AbortSignal.timeout(3000) });\n    if (answer.ok) await cache.put(request, answer.clone());\n    return answer;\n  } catch {\n    return await cache.match(request) ?? await caches.match('/offline.html');\n  }\n}\n\n// which request gets which answer\nfunction ruleFor({ method, mode, url }) {\n  const { origin, pathname } = new URL(url);\n  if (method !== 'GET' || origin !== self.location.origin) return 'network only';\n  if (pathname.startsWith('/api/account')) return 'network only';\n  if (mode === 'navigate') return 'network first';\n  if (/\\.[0-9a-f]{4,}\\.(js|css|woff2)$/.test(pathname)) return 'cache first';\n  return pathname.startsWith('/api/products') ? 'stale while revalidate' : 'network only';\n}" }
    }
  });
})();
