(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: old tab, waiting place, active worker, caches, a remark.
  const fr = (what, tab, wait, act, stores, note, k = 'f-green') => `${T(12, 20, what, 'd-warn')}
    ${T(12, 46, 'open tab', 'd-dim')}${B(12, 54, 200, 46, k, [tab, 'd-small'])}${T(260, 46, 'waiting', 'd-dim')}${B(260, 54, 200, 46, wait ? 'f-yellow' : 'f-none d-dash', [wait || 'nobody', wait ? 'd-small' : S])}${T(508, 46, 'active', 'd-dim')}${B(508, 54, 200, 46, act ? 'f-blue' : 'f-none d-dash', [act || 'nobody', act ? 'd-small' : S])}
    ${T(12, 134, 'caches', 'd-dim')}${stores.map((s, i) => B(90 + i * 160, 114, 150, 32, 'f-grey', [s, M])).join('')}${T(12, 184, note)}`;

  registerGuide('service-worker-caching-strategies', {
    schema: 2,
    id: 'service-worker-caching-strategies', track: 'design', order: 18, level: 'Medium',
    title: 'Add offline support with a service worker: which caching strategy for which request',
    concepts: ['offline', 'caching', 'browser', 'performance'],
    verified: '2026-12-25',
    goal: 'In the old town of Marrowgate, people walk from ghost story to ghost story at night, with a phone in the hand. The best stories are told in cellars, and there is no signal in cellars. A first attempt with a service worker made it worse: for two weeks, visitors saw a closing time that was wrong, and nobody could make the old page go away. By the end of this guide you will be able to choose an answer for each kind of request with two questions, bring out a new version without breaking open tabs, and say what must never be kept.',
    question: ['Add offline support with a service worker. Which caching strategy do you use for which request?'],
    ask: [
      'The app should work in a **cellar**. Which parts, and which parts must not pretend to?',
      'For each request you can take the **copy** first or the **network** first. How do you decide?',
      'You release a **new version**, and somebody has the old one open. What happens?',
      'Something wrong is in the cache of 10,000 phones. How do you get it **out** again?'
    ],
    plain: 'The app opens at once, also without a signal. What changes often is fetched fresh if that is possible, and otherwise you see the last copy, with its time. What must be right, like buying a ticket, never pretends. And a new version waits until you say yes.',
    expects: [
      'That you do not begin with names of strategies, but with **what an old answer would cost**.',
      'That you know the life of a worker: install, wait, activate, and why there is a **wait**.',
      'That pages (HTML) are treated differently from files with a hash in the name.',
      'That a 404 or 503 never gets into the cache.',
      'That you have a plan for logout, for full storage, and for getting **out** of a mistake.'
    ],
    words: [
      ['Service worker', 'A script that the browser runs between a page and the network. It lives without a tab.'],
      ['Scope', 'The part of a site for which a worker answers.'],
      ['Cache API', 'A store for pairs of request and answer. The worker decides what goes in and out.'],
      ['HTTP cache', 'The other store, which the browser runs itself, by the rules in the headers.'],
      ['Precache', 'Files that are fetched when the worker is installed, before anybody needs them.'],
      ['Cache first', 'Take the copy. Ask the network only if there is none.'],
      ['Network first', 'Ask the network. Take the copy if that fails or takes too long.'],
      ['Stale while revalidate', 'Take the copy at once, and fetch a new one for the next time.'],
      ['Navigation', 'A request for a whole page: an address, a link, a reload.'],
      ['Content hash', 'A piece of the file name made from its content: `app.7f3a.js`.'],
      ['`waitUntil`', 'Tells the browser that the worker still has something to do.'],
      ['`skipWaiting`', 'A new worker takes over without waiting for the old tabs.'],
      ['Opaque response', 'An answer from another site that a script may pass on but not look into.'],
      ['Quota', 'How much space the browser gives to one site.']
    ],
    prereqs: [
      ['cdn-cache-key', 'copies on servers, and names with a hash'],
      ['news-feed-client-data-layer', 'a list that is old, and one that is fresh'],
      ['frontend-api-client', 'limits for waiting, and which requests may be repeated']
    ],
    analogy: {
      title: 'the porter of the old inn',
      paras: [
        'The inn "At the Three Lanterns" had a **porter**. Guests did not go into the town themselves; they asked the porter. The porter kept some things in a cupboard. A map of the town, printed in 1890, edition 7? "Here you are", straight from the cupboard, because edition 7 will never be anything else. The programme for tonight? The porter sent a boy to the town hall, and only if the boy had not come back after three minutes, they gave out the last one, and said: "This is from this morning."',
        'A list of the ghosts? "Here is mine, and the boy is just getting a newer one." But when a guest wanted to **pay**, the porter never opened the cupboard. They pointed to the door. And when a new porter began, they did not push the old one off the chair in the middle of the evening. They sat down beside them and waited until the last guest of the old one had gone to bed.'
      ]
    },
    figures: [
      {
        id: 'between', viewBox: '0 0 720 204', title: 'Between the page and the network',
        desc: 'The page asks the service worker. The worker can answer from its cache, ask the network, do both, or do nothing. Without a service worker, or on the first visit, the page talks to the network directly.',
        caption: 'The worker is **not** a part of the page. It has no window and no DOM, and it lives when no tab is open.',
        svg: `${B(12, 70, 130, 60, 'f-grey', ['page', 'd-bold'])}${A('M144 92 H226')}${A('M226 110 H146')}${B(230, 50, 190, 100, 'f-blue', ['service worker', 'd-bold'], ['which rule fits?', S])}${A('M422 80 L506 46')}${A('M422 120 L506 154')}
          ${B(510, 20, 198, 50, 'f-yellow', ['its cache', 'd-bold'], ['copies that we chose', S])}${B(510, 130, 198, 50, 'f-green', ['network', 'd-bold'], ['may be slow, may be gone', S])}${T(325, 190, 'no rule: the browser asks the network itself', S + ' d-mid')}`
      },
      {
        id: 'questions', viewBox: '0 0 720 240', title: 'Two questions, four answers',
        desc: 'First question: can the content under this address change? No: cache first, for files with a hash. Yes: second question: what does an old answer cost? Money or trust, such as tickets and account: network only. Annoyance, such as pages and opening times: network first with a limit of 3 seconds. Almost nothing, such as the list of stops: stale while revalidate.',
        caption: 'You need no table to learn by heart. Ask **what an old answer costs**.',
        svg: `${B(12, 92, 190, 56, 'f-grey', ['can it change', 'd-text'], ['under this address?', 'd-text'])}${A('M204 104 L276 42')}${T(228, 58, 'no', 'd-good d-end')}${B(280, 14, 428, 44, 'f-green', ['cache first: /assets/app.7f3a.js', 'd-text'])}${A('M204 130 H276')}${T(240, 150, 'yes', 'd-dim d-mid')}${B(280, 98, 160, 60, 'f-grey', ['what does an', 'd-text'], ['old answer cost?', 'd-text'])}
          ${A('M442 112 L496 88')}${A('M442 128 H496')}${A('M442 146 L496 192')}${B(500, 70, 208, 44, 'f-blue', ['nothing: old first,', 'd-small'], ['then a new one', 'd-small'])}${B(500, 122, 208, 44, 'f-yellow', ['annoyance: network', 'd-small'], ['first, 3 s, then copy', 'd-small'])}${B(500, 174, 208, 44, 'f-red', ['money or trust:', 'd-small'], ['network only', 'd-small'])}`
      },
      {
        id: 'time', viewBox: '0 0 720 226', title: 'What the visitor waits for',
        desc: 'Bars for a weak signal that needs 8 seconds. Cache first: answer at once, no request. Stale while revalidate: answer at once with the old one, the new one is stored after 8 seconds. Network first without a limit: 8 seconds of white page. Network first with a limit of 3 seconds: the copy after 3 seconds, the new one is stored after 8.',
        caption: 'A weak signal is worse than none. Without a signal, network first fails quickly. With a weak one, it needs a **limit**.',
        svg: `${[['cache first', 0, 'copy', null], ['old first, then new', 0, 'copy', 8], ['network first', 8, 'fresh', null], ['network first, 3 s', 3, 'copy', 8]].map(([t, w, a, bg], i) => { const y = 14 + i * 48, x = 190, k = 56; return `${T(12, y + 22, t, 'd-bold')}${w ? B(x, y, w * k, 30, w > 3 ? 'f-red' : 'f-yellow', [w + ' s waiting', 'd-small']) : ''}${B(x + w * k + (w ? 4 : 0), y, 52, 30, 'f-green', [a, 'd-small'])}${bg ? `<path class="d-line d-dash" d="M${x + w * k + 62} ${y + 15} H${x + bg * k}"/>` + B(x + bg * k, y, 74, 30, 'f-blue', ['stored', 'd-small']) : ''}`; }).join('')}${T(190, 218, '0 s', S)}${T(638, 218, '8 s', S)}`
      },
      {
        id: 'trap', viewBox: '0 0 720 214', title: 'The new worker takes over too early',
        desc: 'The old tab has loaded index of version 1 and wants the map only when it is opened: map.1111.js. The new worker took over with skipWaiting, deleted the cache of version 1, and the server has only files of version 2. The request ends in 404, and the map does not open.',
        caption: '`skipWaiting` in `install` looks like a quick release. It pulls the floor from under **open tabs**.',
        svg: `${B(12, 24, 190, 60, 'f-grey', ['tab, version 1', 'd-bold'], ['opened an hour ago', S])}${A('M204 54 H286')}${T(245, 44, 'map.1111.js', M + ' d-mid')}${B(290, 24, 180, 60, 'f-blue', ['worker, version 2', 'd-bold'], ['cache 1 is deleted', S])}${A('M472 54 H536')}${B(540, 24, 168, 60, 'f-green', ['server', 'd-bold'], ['has only map.2222.js', S])}${A('M624 86 V130 H112 V88', '-bad')}${T(368, 122, '404: the map does not open', 'd-bad d-mid')}
          ${T(12, 172, 'Better:', 'd-bold')}${T(90, 172, 'wait, or ask the person, and then reload the page as well.')}${T(90, 196, 'And keep old files on the server for some days.', 'd-dim')}`
      },
      {
        id: 'never', viewBox: '0 0 720 198', title: 'What does not belong into the cupboard',
        desc: 'Five things with their reason: tickets and payments because an old answer costs money, the account because the next person on this phone would see it, answers with 404 or 503 because the error would stay, answers after a redirect because the browser refuses them for pages, large films because the space ends.',
        caption: 'The Cache API keeps everything that you give it. It does **not** read `Cache-Control`, not even `no-store`.',
        svg: `${[['tickets, payment', 'an old answer costs money'], ['account, private things', 'the next person at this device sees them'], ['404, 500, 503', 'the error would stay after it is repaired'], ['answers after a redirect', 'the browser refuses them for a page'], ['long films', 'the space ends, and then all of it may go']].map(([a, b], i) => `${B(12, 8 + i * 37, 230, 30, 'f-red', [a, 'd-small'])}${T(262, 28 + i * 37, b)}`).join('')}`
      }
    ],
    steppers: [{
      id: 'life', viewBox: '0 0 720 198', title: 'Two versions in one evening',
      desc: 'Seven frames with the open tab, the waiting worker, the active worker and the caches. The first visit installs version 1, the next page is served by it, version 2 is found and installed, it waits because a tab still uses version 1, the visitor says yes, version 2 takes over and deletes the old cache, and the page reloads.',
      svg: `<g class="step-frame" data-caption="Step 1: the first visit. The page comes from the network. In the background, the worker is installed and puts its files into a cache.">${fr('first visit', 'page 1, from the network', '', 'version 1', ['shell-1'], 'This page is not served by the worker yet. The next one will be.')}</g>
        <g class="step-frame" data-caption="Step 2: down in the cellar. A link is pressed, and there is no signal. The worker answers with the copy.">${fr('in the cellar', 'page 1, from the cache', '', 'version 1', ['shell-1', 'pages'], 'No signal, and the story is there.')}</g>
        <g class="step-frame" data-caption="Step 3: upstairs again. The browser has asked for sw.js, and one byte is different. Version 2 is installed beside version 1.">${fr('a new sw.js is found', 'page 1', 'version 2, installing', 'version 1', ['shell-1', 'pages', 'shell-2'], 'Both caches exist. Nothing has changed for the tab.')}</g>
        <g class="step-frame" data-caption="Step 4: version 2 is ready, but a tab still lives with version 1. So it waits. A reload is not enough, because the old page leaves only when the new one is there already.">${fr('version 2 waits', 'page 1', 'version 2, ready', 'version 1', ['shell-1', 'pages', 'shell-2'], 'The page shows: "A new version is ready. Load it?"')}</g>
        <g class="step-frame" data-caption="Step 5: Jun presses yes. The page sends a message, and version 2 calls skipWaiting.">${fr('Jun says yes', 'page 1, asks for the change', '', 'version 2', ['shell-1', 'pages', 'shell-2'], 'The person has chosen the moment, not we.', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 6: version 2 is activated. It deletes the cache of version 1, which nobody needs any more. The pages stay.">${fr('activated', 'page 1, reloads now', '', 'version 2', ['shell-2', 'pages'], 'Cleaning up belongs into activate, not into install.', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 7: the page has heard controllerchange and reloads once. Page and worker have the same version again.">${fr('after the reload', 'page 2', '', 'version 2', ['shell-2', 'pages'], 'Page and worker belong together.')}</g>`
    }],
    bigPicture: [
      'The first attempt in Marrowgate was the example that everybody finds: "Look into the cache, and if nothing is there, ask the network", for **all** requests. The app was wonderfully fast. But the page itself was in the cache as well, with the old closing time, and with the old script that would have fetched a new one.',
      { figure: 'between' },
      'A service worker gives you the power to answer for the network. Nobody checks whether your answer is right. So the design is a list of decisions: for each kind of request, what is better, an old answer or none?',
      'This guide is about reading. What people **write** while they are offline, and how it reaches the server, is the subject of the guide "Design an offline-first app".'
    ],
    stepsIntro: [
      'The app has pages for each walk, a list of stops, the sign "is the cellar open tonight?", tickets, and the program itself.'
    ],
    steps: [
      {
        title: 'ask two questions for each request',
        body: [
          { figure: 'questions' },
          '**Can the content change under this address?** `app.7f3a.js` can never change, because another content has another name. The copy is as good as the original, for ever. So take the copy first.',
          'If it can change: **what does an old answer cost?** An old list of stops costs almost nothing, so show it at once and fetch a new one for the next time. An old closing time costs annoyance, so try the network first. An old answer to "Is this ticket paid?" costs money or trust, so there is no copy at all.',
          'For the last group, the worker should not even try. If it calls no `respondWith`, the browser asks the network itself, as if there were no worker. That is the safest rule, and it is also the **default** for everything you have not thought about.'
        ]
      },
      {
        title: 'know when the worker works',
        body: [
          'A worker is installed at the first visit, while the page is there already. In `install` it fetches the files that the app needs to open: the program, the style and a page "no signal". `addAll` is strict: if one of them is missing, nothing is installed, and the old state stays. This is what you want.',
          'This first page is **not** served by the worker. The next one is. So test offline only after a second visit, or you will search for an error that is none.',
          'The browser stops the worker when it has nothing to do, after some seconds, and starts it again for the next request. So variables are not a memory. And if you want to store a copy **after** the answer has been given, you must say so with `event.waitUntil`, or the worker may be stopped in the middle of writing.'
        ]
      },
      {
        title: 'files with a hash: the copy first',
        body: [
          'This is the easy case, and it has one trap: storing what is **not** a file. During a release, a server may answer 404 for some seconds. If this answer goes into the cache, the app is broken on this phone, also when the server is well again. `cache.put` does not complain. So look at `response.ok` before you store.',
          'The names come from the build. It knows all files and writes the list into the worker. Do not put everything on the list. Forty language files that nobody needs are megabytes on a weak signal. The program that opens the app is enough, and the rest is kept when it is used for the first time.'
        ]
      },
      {
        title: 'pages: the network first, but not for ever',
        body: [
          { figure: 'time' },
          'The page is the one thing that must not be old, because it knows the names of all others. So: the network first, and the copy if this fails. If there is no copy either, the page "no signal" from the installation.',
          'In a cellar there is often a **little** signal. The request does not fail. It simply takes 40 seconds. So we wait three seconds and then take the copy, if there is one. The request goes on, and its answer is stored for the next time.',
          'What counts as failed? No connection, of course. But also a 503: when the server is in trouble, a copy from this morning is better than its error page. A 404 is different. It is a true answer: this walk does not exist any more.',
          'A trap that costs an afternoon: some servers send `/offline.html` on to `/offline`. The cached answer then carries the mark "redirected", and the browser refuses it for a page. Put the final address on the list, and do not store redirected answers.'
        ]
      },
      {
        title: 'lists: the old one at once, the new one behind it',
        body: [
          'For the stops of the walk, speed is worth more than the last change. The worker gives the copy at once and fetches a new one for the next time. The visitor sees yesterday\'s list today, and today\'s list tomorrow.',
          'If this is too late, let the page hear about it. The worker compares the `ETag` of both answers, and if they differ, it sends a message to the page. The page can then load the list again, or show "Updated". It should not push away what somebody is reading.',
          'Whenever a copy is shown, its **age** should be visible, at least for things that change: "Cellar open tonight, as of 18:05". The answer has a `Date` header. This one line turns a wrong statement into an honest one.'
        ]
      },
      {
        title: 'bring a new version without breaking the old one',
        body: [
          { stepper: 'life' },
          'The browser looks for a new `sw.js` when a page is opened, and at the latest after a day. By default it asks the network for this file and not the HTTP cache. If one byte is different, the new worker is installed **beside** the old one, and waits until no tab uses the old one.',
          { figure: 'trap' },
          'Many examples write `self.skipWaiting()` into `install`, so that the new one takes over at once. Then an old page lives with a new worker. The old page wants a part of the program that it has not loaded yet, and it is gone. We played this in a test: the answer is 404.',
          'So the page asks: "A new version is ready. Load it?" After a yes, the new worker takes over, and the page **reloads**. If nobody answers, nothing bad happens. The next evening, all tabs were closed, and the new version is simply there.'
        ]
      },
      {
        title: 'clean up, forget, and find the way out',
        body: [
          { figure: 'never' },
          'At the logout, the page tells the worker to delete the caches with pages and answers. The Cache API knows nothing about people. What was stored for Jun is given to the next person on the same phone.',
          'Space is limited. If a phone is full, the browser deletes **everything** of a site, not only the oldest part. So limit the number of entries yourself, for example to the last 30 walks. Look at `navigator.storage.estimate()`. And avoid storing opaque answers from other sites: browsers count them much larger than they are, so that nobody can measure them.',
          'At last, the way out. When something wrong is in the caches of 10,000 phones, you cannot reach them. They come to you, for a new `sw.js`. So keep a small worker ready that deletes all caches and removes itself, and try it **before** you need it. And never change the address of `sw.js`. The old page, which is in the cache, still registers the old one.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The list for Marrowgate' },
      { table: { title: 'One row for each kind of request', head: ['Request', 'Old answer costs', 'Answer'], rows: [['`/assets/app.7f3a.js`', 'cannot be old', 'cache first'], ['a page, such as `/walk`', 'annoyance', 'network first, 3 s, then copy, then "no signal"'], ['`/api/tonight`', 'annoyance', 'network first, with its time on the page'], ['`/api/stops`', 'almost nothing', 'old first, then new'], ['`/api/tickets`, `/account`', 'money, trust', 'network only'], ['`POST`, other sites', '', 'not ours']] } },
      { h3: 'Write it yourself?' },
      'In a project, take **Workbox**. It has these strategies, the list from the build, limits by number and age, and the question for a new version. But it does not know what an old answer costs in your app. The table above is your part, with or without a library.'
    ],
    staffIntro: 'A senior answer adds four things: whether to do it at all, a promise that can be tested, the first minute of a release, and what is seen in the numbers.',
    staffPoints: [
      { title: 'Perhaps you do not need one', body: [
        'If the wish is "faster at the second visit", good headers for the HTTP cache do most of it, without any code that can get stuck. A service worker is worth it when people really are without a signal, or when the app is installed. Ask how often this happens. In Marrowgate, one visitor in three loses the signal at least once. In an office tool, it may be one in a thousand.'
      ] },
      { title: 'Say what works offline', body: [
        '"Works offline" is not a promise that anybody can test. "Whoever has opened the walk upstairs can read and hear all its stories in the cellar" is one. It leads to a decision: when a walk is opened, its stories are fetched, 14 MB, with a button and a sign "Ready for the cellar". Do not fetch them for all walks, and look at `navigator.connection.saveData` where it exists.'
      ] },
      { title: 'Release it slowly', body: [
        'A wrong page is repaired in a minute. A wrong worker stays until each phone comes back. So release the worker behind a switch: first for 1 in 100 visits, and the page decides whether it registers. Keep the files of the last versions on the server for at least some days, because old pages in caches will still ask for them.',
        { callout: { kind: 'staff', paras: ['Write the date of the last test beside the worker that removes itself. If nobody has tried it for a year, you do not have one.'] } }
      ] },
      { title: 'What do the numbers say now?', body: [
        'With a worker, your statistics change. Pages from the cache never reach the server, so its log shows fewer visits. Loading times fall, because of copies. Send along with each measurement whether the page had a worker and where the answer came from. `workerStart` in the timing entry shows how long it took to wake the worker. On old phones this can be a noticeable part of the first request.'
      ] }
    ],
    walks: [
      { label: 'strategies.js: four ways to answer', lang: 'js',
        code: `// strategies.js: four ways to answer. "later" keeps the worker awake until the copy is written
const keep = (cache, request, response) => {
  if (response.ok && !response.redirected) return cache.put(request, response.clone());   // no 404, no 500
};

export async function cacheFirst({ request, cache, later }) {
  const kept = await cache.match(request);
  if (kept) return kept;
  const response = await fetch(request);
  later(keep(cache, request, response));
  return response;
}

export async function networkFirst({ request, cache, later, limit = 3000, fallback = () => Response.error() }) {
  const network = fetch(request).then(async response => { await keep(cache, request, response); return response; });
  later(network.catch(() => {}));                          // it may finish after we have answered
  let timer;
  const first = await Promise.race([network.catch(() => null), new Promise(done => { timer = setTimeout(done, limit, null); })]);
  clearTimeout(timer);
  if (first && first.status < 500) return first;           // a 404 is an answer, a 503 is not
  return await cache.match(request) ?? network.catch(fallback);
}

export async function staleWhileRevalidate({ request, cache, later, changed = () => {} }) {
  const kept = await cache.match(request);
  const network = fetch(request).then(async response => {
    const other = kept && response.ok && response.headers.get('etag') !== kept.headers.get('etag');
    await keep(cache, request, response);
    if (other) await changed(request.url);
    return response;
  });
  later(network.catch(() => {}));
  return kept ?? network;
}
// The fourth one is: do nothing. Without respondWith, the browser asks the network itself.`,
        notes: [
          'An answer can be read only once. `clone()` makes a second one, and it must happen before the first one is given away.',
          '`later` is `event.waitUntil`. In `networkFirst`, the slow request goes on after the copy was shown.',
          'Only `networkFirst` treats a 5xx like a failure. For `cacheFirst`, an error is passed on and not stored.'
        ] },
      { label: 'sw.js: the list of decisions', lang: 'js',
        code: `// sw.js: which request gets which answer
import { cacheFirst, networkFirst, staleWhileRevalidate } from './strategies.js';

const VERSION = '7f3a';                                    // both lines are written by the build
const SHELL = ['/offline', '/assets/app.7f3a.js', '/assets/app.7f3a.css'];
const SHELL_CACHE = \`shell-\${VERSION}\`, OURS = [SHELL_CACHE, 'pages', 'stops'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(SHELL_CACHE).then(cache => cache.addAll(SHELL)));    // all of them, or not installed
});
self.addEventListener('activate', event => {               // no tab uses the old version any more
  event.waitUntil(caches.keys().then(names => Promise.all(names.filter(name => !OURS.includes(name)).map(name => caches.delete(name)))));
});

export function rule({ method, mode, url }) {
  const { origin, pathname: path } = new URL(url);
  if (method !== 'GET' || origin !== self.location.origin) return null;
  if (path.startsWith('/api/tickets') || path.startsWith('/account')) return null;         // never a copy
  if (mode === 'navigate') return ['pages', networkFirst];
  if (path.startsWith('/assets/')) return [SHELL_CACHE, cacheFirst];                       // a new content has a new name
  if (path === '/api/tonight') return ['stops', networkFirst];                             // is the cellar open?
  if (path.startsWith('/api/stops')) return ['stops', staleWhileRevalidate];
  return null;
}

self.addEventListener('fetch', event => {
  const found = rule(event.request);
  if (!found) return;                                      // the browser does it, as if we were not there
  const [name, answer] = found;
  event.respondWith(caches.open(name).then(cache => answer({
    request: event.request, cache, later: promise => event.waitUntil(promise),
    fallback: () => (event.request.mode === 'navigate' ? caches.match('/offline') : Response.error()),
    changed: async url => { for (const page of await self.clients.matchAll()) page.postMessage({ type: 'changed', url }); },
  })));
});

self.addEventListener('message', event => {
  if (event.data.type === 'take over') self.skipWaiting();                                 // the person has said yes
  if (event.data.type === 'forget') event.waitUntil(Promise.all(['pages', 'stops'].map(name => caches.delete(name))));   // logout
});`,
        notes: [
          '`rule` is an ordinary function, so the whole list can be tested without a browser. The rows for tickets and account stand first.',
          '`import` in a worker works in all current browsers since January 2026, with `type: \'module\'` at the registration. For older ones, let the build make one file.',
          'The caches "pages" and "stops" have no version. If the format of an answer changes, give them a new name.'
        ] },
      { label: 'register.js: ask before the change', lang: 'js',
        code: `// register.js: in the page. A new version waits until somebody says yes
export async function register(ask, { container = navigator.serviceWorker, reload = () => location.reload() } = {}) {
  const updating = Boolean(container.controller);          // false on the very first visit
  const registration = await container.register('/sw.js', { type: 'module' });
  const offer = worker => ask(() => worker.postMessage({ type: 'take over' }));

  if (registration.waiting && updating) offer(registration.waiting);
  registration.addEventListener('updatefound', () => {
    const worker = registration.installing;
    worker.addEventListener('statechange', () => { if (worker.state === 'installed' && container.controller) offer(worker); });
  });
  if (updating) container.addEventListener('controllerchange', reload, { once: true });    // new worker, new page
}`,
        notes: [
          '`updating` is false at the first visit. Without this check, each new visitor would be asked to load a new version at once.',
          'If two tabs are open, a yes in one of them reloads both. Save what people are writing before you reload.'
        ] },
      { label: 'sw.test.js: a town that we can switch off', lang: 'js',
        code: `// @vitest-environment node
// sw.test.js: the worker with a real Cache (from undici) and a town that we can switch off
import { Response, caches } from 'undici';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { register } from './register.js';

const HOME = 'https://ghosts.example', handlers = {}, told = [];
let town, asked, delay;
globalThis.Response = Response;                            // the Cache of undici wants its own answers
globalThis.self = {
  location: { origin: HOME }, skipWaiting: vi.fn(), addEventListener: (type, run) => { handlers[type] = run; },
  clients: { matchAll: async () => [{ postMessage: message => told.push(message) }] },
};
const full = input => (typeof input === 'string' ? HOME + input : input.url);
globalThis.caches = {                                      // paths become addresses, as in a browser
  ...Object.fromEntries(['keys', 'delete'].map(name => [name, (...a) => caches[name](...a)])),
  match: path => caches.match(full(path)),
  async open(name) {
    const cache = await caches.open(name);
    return { match: request => cache.match(full(request)), put: (request, response) => cache.put(full(request), response),
      async addAll(paths) {
        const all = await Promise.all(paths.map(path => fetch(path)));
        if (all.some(response => !response.ok)) throw new TypeError('one is missing');
        await Promise.all(all.map((response, i) => cache.put(full(paths[i]), response)));
      } };
  },
};
const { rule } = await import('./sw.js');

const page = (text, headers) => () => new Response(text, { headers });
async function ask(path, { mode = 'cors', method = 'GET' } = {}) {
  const waits = []; let answer;
  handlers.fetch({ request: { url: HOME + path, method, mode }, respondWith: promise => { answer = promise; }, waitUntil: promise => waits.push(promise) });
  if (!answer) return 'not ours';
  const response = await answer, text = response.type === 'error' ? 'error' : \`\${response.status} \${await response.text()}\`;
  ask.settled = Promise.all(waits);
  return text;
}
const lifecycle = type => { let wait; handlers[type]({ waitUntil: promise => { wait = promise; } }); return wait; };

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  asked = []; told.length = 0; delay = 0;
  town = { '/offline': page('no signal'), '/assets/app.7f3a.js': page('app'), '/assets/app.7f3a.css': page('style'), '/walk': page('walk 1'), '/api/stops': page('9 stops', { etag: 'a' }), '/api/tonight': page('cellar open') };
  vi.stubGlobal('fetch', async input => {
    const path = full(input).slice(HOME.length); asked.push(path);
    if (delay) await new Promise(done => setTimeout(done, delay));
    if (!town) throw new TypeError('Failed to fetch');
    return town[path]?.() ?? new Response('nothing here', { status: 404 });
  });
  await lifecycle('install');
  asked = [];
});
afterEach(async () => { vi.useRealTimers(); for (const name of await caches.keys()) await caches.delete(name); });

describe('answers', () => {
  test('files with a hash: never asked for twice, and no 404 is kept', async () => {
    expect(await ask('/assets/app.7f3a.js')).toBe('200 app');
    expect(asked).toEqual([]);
    expect(await ask('/assets/old.js')).toBe('404 nothing here'); await ask.settled;
    town['/assets/old.js'] = page('there again');
    expect(await ask('/assets/old.js')).toBe('200 there again');
  });

  test('pages: fresh if possible, then the copy, then the offline page', async () => {
    const go = path => ask(path, { mode: 'navigate' });
    await go('/walk'); town['/walk'] = page('walk 2');
    expect(await go('/walk')).toBe('200 walk 2');
    town = null;
    expect(await go('/walk')).toBe('200 walk 2');
    expect(await go('/never-seen')).toBe('200 no signal');
  });

  test('pages: a weak signal waits three seconds, and the fresh copy is kept for later', async () => {
    await ask('/walk', { mode: 'navigate' });
    town['/walk'] = page('walk 2'); delay = 8000;
    const answer = ask('/walk', { mode: 'navigate' });
    await vi.advanceTimersByTimeAsync(3000);
    expect(await answer).toBe('200 walk 1');
    await vi.advanceTimersByTimeAsync(5000); await ask.settled;
    town = null; delay = 0;
    expect(await ask('/walk', { mode: 'navigate' })).toBe('200 walk 2');
  });

  test('a 503 is not better than a copy', async () => {
    await ask('/api/tonight');
    town['/api/tonight'] = () => new Response('sorry', { status: 503 });
    expect(await ask('/api/tonight')).toBe('200 cellar open');
  });

  test('stops: the copy at once, the new one next time, and the page hears about it', async () => {
    await ask('/api/stops'); await ask.settled;
    town['/api/stops'] = page('10 stops', { etag: 'b' });
    expect(await ask('/api/stops')).toBe('200 9 stops'); await ask.settled;
    expect(told).toEqual([{ type: 'changed', url: \`\${HOME}/api/stops\` }]);
    expect(await ask('/api/stops')).toBe('200 10 stops');
  });

  test('tickets, POST and other sites are left alone', async () => {
    expect(await Promise.all([ask('/api/tickets/7'), ask('/account', { mode: 'navigate' }), ask('/api/stops', { method: 'POST' })])).toEqual(['not ours', 'not ours', 'not ours']);
    expect(rule({ method: 'GET', mode: 'cors', url: 'https://map.example/tile.png' })).toBe(null);
  });
});

describe('versions', () => {
  test('one missing file, and the new version is not installed', async () => {
    delete town['/assets/app.7f3a.css'];
    await expect(lifecycle('install')).rejects.toThrow('one is missing');
  });

  test('what happens to an old tab if the new worker takes over at once', async () => {
    const old = await globalThis.caches.open('shell-1111');
    await old.put('/assets/map.1111.js', new Response('old map'));
    await lifecycle('activate');                           // the old cache is gone, and the server has only new files
    expect(await ask('/assets/map.1111.js')).toBe('404 nothing here');
    expect(await caches.keys()).toEqual(['shell-7f3a']);
  });

  test('logout forgets pages and answers, and keeps the program', async () => {
    await ask('/walk', { mode: 'navigate' }); await ask('/api/stops'); await ask.settled;
    let wait; handlers.message({ data: { type: 'forget' }, waitUntil: promise => { wait = promise; } }); await wait;
    expect(await caches.keys()).toEqual(['shell-7f3a']);
  });

  test('the page asks first, and reloads once', async () => {
    const target = extra => Object.assign(new EventTarget(), extra);
    const worker = target({ state: 'installing', postMessage: vi.fn() }), registration = target({ installing: worker });
    const container = target({ controller: {}, register: async () => registration }), ask = vi.fn(), reload = vi.fn();
    await register(ask, { container, reload });
    registration.dispatchEvent(new Event('updatefound'));
    worker.state = 'installed'; worker.dispatchEvent(new Event('statechange'));
    expect([ask.mock.calls.length, worker.postMessage.mock.calls.length]).toEqual([1, 0]);
    ask.mock.calls[0][0]();                                // somebody has pressed "Load the new version"
    expect(worker.postMessage).toHaveBeenCalledWith({ type: 'take over' });
    container.dispatchEvent(new Event('controllerchange')); container.dispatchEvent(new Event('controllerchange'));
    expect(reload).toHaveBeenCalledTimes(1);
  });
});`,
        notes: [
          'These 10 tests passed with Vitest 5.1.2 on Node 24, with the Cache of undici 8.14.1. It is a real implementation of the same interface, but not the one of a browser.',
          'Installing, waiting and stopping by a real browser were not tested here. In the developer tools, look at Application, Service workers: "Offline" and "Update on reload" are there.'
        ] }
    ],
    demos: [
      {
        title: 'The porter and the weather',
        intro: 'Choose a strategy and a signal, and ask several times. In between, let the town change something.',
        markup: `<div class="demo-controls"><label>Strategy <select class="sv-how"><option value="cache">cache first</option><option value="old">old first, then new</option><option value="net3">network first, 3 s</option><option value="net">network first, no limit</option><option value="only">network only</option></select></label><label>Signal <select class="sv-net"><option value="good">good, 0.3 s</option><option value="weak">weak, 8 s</option><option value="off">none</option></select></label><button type="button" class="sv-ask">Ask</button><button type="button" class="sv-change">The town changes it</button></div>
          <div class="demo-stage"><div class="sv-boxes"></div><ol class="sv-log"></ol></div><p class="demo-readout sv-read" aria-live="polite"></p>`,
        css: '.sv-boxes{display:flex;flex-wrap:wrap;gap:12px}.sv-box{border:1px solid #64748b;border-radius:10px;padding:10px 14px;min-width:150px}.sv-log{margin:14px 0 0;padding-inline-start:22px;line-height:1.7;min-height:5em}',
        js(root, G) {
          const $ = s => root.querySelector(s); let town = 1, copy = null, log = [];
          function draw(say) { G.put($('.sv-boxes'), G.el('div', { class: 'sv-box' }, 'Town: version ' + town), G.el('div', { class: 'sv-box' }, 'Cupboard: ' + (copy ? 'version ' + copy : 'empty'))); G.put($('.sv-log'), log.slice(-6).map(t => G.el('li', {}, t))); G.put($('.sv-read'), say); }
          function ask() {
            const how = $('.sv-how').value, net = $('.sv-net').value, time = net === 'good' ? 0.3 : 8, had = copy; let got = null, wait = 0, after = '';
            const fresh = () => { got = town; wait = time; if (how !== 'only') copy = town; };
            if (how === 'cache') { if (had) got = had; else if (net !== 'off') fresh(); }
            else if (how === 'old') { if (had) { got = had; if (net !== 'off') { copy = town; if (town !== had) after = ' Version ' + town + ' is in the cupboard for the next time.'; } } else if (net !== 'off') fresh(); }
            else if (net === 'off') { if (how !== 'only' && had) got = had; }
            else if (how === 'net3' && time > 3 && had) { got = had; wait = 3; copy = town; if (town !== had) after = ' Version ' + town + ' arrives later and is stored.'; }
            else fresh();
            const text = got ? 'version ' + got + ' after ' + wait + ' s' + (got < town ? ', old' : '') : 'nothing: "No signal"'; log.push($('.sv-how').selectedOptions[0].textContent + ', signal ' + net + ': ' + text); draw((got ? 'The visitor sees ' + text + '.' : 'The visitor sees the page "No signal".') + after);
          }
          $('.sv-ask').addEventListener('click', ask); $('.sv-change').addEventListener('click', () => { town++; draw('The town has version ' + town + ' now. Nobody at the inn knows it yet.'); });
          draw('The cupboard is empty. Ask once.');
        },
        read: 'Take "cache first", ask, change it, and ask as often as you like: the old version stays for ever. That was the closing time in Marrowgate. Then choose the weak signal and compare the two kinds of network first.'
      },
      {
        title: 'Which answer for which request?',
        intro: 'Answer the two questions for a request of your own app.',
        markup: `<div class="demo-controls"><label>Can it change under this address? <select class="sq-change"><option value="yes">yes</option><option value="no">no, the name has a hash</option></select></label><label>What does an old answer cost? <select class="sq-cost"><option value="none">almost nothing</option><option value="bother">annoyance</option><option value="money">money or trust</option></select></label><label class="sq-check"><input type="checkbox" class="sq-own"> it belongs to one person</label></div>
          <div class="demo-stage"><p class="sq-out"></p><p class="sq-why"></p></div><p class="demo-readout sq-read" aria-live="polite"></p>`,
        css: '.sq-check{flex-direction:row!important;align-items:center;gap:6px!important}.sq-out{font-size:1.25em;font-weight:700;margin:0 0 6px}.sq-why{margin:0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const change = $('.sq-change').value === 'yes', cost = $('.sq-cost').value, own = $('.sq-own').checked;
            const [out, why] = cost === 'money' && change ? ['Network only', 'No copy. Without a signal, the page says so. The worker does not call respondWith.'] : !change ? ['Cache first', 'Another content has another name, so the copy is always right.'] : cost === 'none' ? ['Old first, then new', 'The answer comes at once. The new one is there the next time, or the page hears about it.'] : ['Network first, with a limit of 3 seconds', 'Fresh if possible. Otherwise the copy, with its time beside it.'];
            G.put($('.sq-out'), out); G.put($('.sq-why'), why);
            G.put($('.sq-read'), own && out !== 'Network only' ? 'It belongs to one person: use a cache of its own, delete it at the logout, and ask whether it must be on the device at all.' : own ? 'It belongs to one person, and there is no copy. Nothing to delete at the logout.' : 'Store only good answers: no 404, no 503.');
          }
          ['.sq-change', '.sq-cost', '.sq-own'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Try it with a page, a profile picture, a price and a font. For the price, two people will give two answers. That is a good discussion, and it belongs to the product and not to the frontend alone.'
      }
    ],
    mistakes: [
      { wrong: 'Cache first for everything, then it is fast.', right: 'Then the page itself never becomes new, and with it nothing else.' },
      { wrong: 'I call `skipWaiting()` in `install`, so everybody has the new version at once.', right: 'Open tabs lose the files of their version. Ask, change, and reload the page.' },
      { wrong: 'I store each answer that comes.', right: 'A 404 from the seconds of a release then stays for months. Check `response.ok`.' },
      { wrong: 'Network first means that offline is solved.', right: 'With a weak signal it waits for 40 seconds. It needs a limit.' },
      { wrong: 'The server sends `no-store`, so private answers are not kept.', right: 'The Cache API does not read this header. Your list of rules decides.' },
      { wrong: 'Old caches are deleted in `install`.', right: 'The old worker still needs them. Clean up in `activate`.' },
      { wrong: 'If something goes wrong, we put the old `sw.js` back.', right: 'The wrong copies are still in the caches. You need a worker that deletes them and removes itself.' }
    ],
    say: [
      'A service worker answers in place of the network. So for each kind of request I ask two things: can the content change under this address, and what does an old answer cost?',
      'Files with a hash: cache first. Pages: network first with a limit of three seconds, then the copy, then an offline page. Lists: the old one at once and a new one behind it. Tickets, account and everything that writes: network only.',
      'A new worker is installed beside the old one and waits. The page offers the new version, and after a yes the worker takes over and the page reloads. Old caches are deleted in `activate`.',
      'I store only good answers, delete personal caches at the logout, limit the number of entries, and keep a worker ready that deletes everything and removes itself.'
    ],
    follow: [
      ['The ghost stories are sound files. They play online, but not from the cache on an iPhone. Why?', 'A player often asks for a part of a file, with a `Range` header, and expects the status 206. The cache gives the whole file with 200, and Safari refuses it. So for sound and film, the worker must cut the part out of the stored file and answer with 206 and `Content-Range`. Workbox has a plugin for this.'],
      ['Which cache wins, the one of the worker or the HTTP cache?', 'The worker is asked first. When it calls `fetch`, this request goes through the HTTP cache like any other. So "network first" may get a copy from there, if the headers allow it. For pages I send `Cache-Control: no-cache`, and in the worker I can call `fetch(request, { cache: "no-cache" })` where I must be sure.'],
      ['Can the worker tell people at night that the cellar is open now?', 'Yes, with push messages. The worker is woken up without a page and shows a notification. For this it needs the permission of the person, and on an iPhone the app must be on the home screen. I would ask for it only after somebody has pressed "Tell me", never at the first visit.'],
      ['How do you test the change of versions automatically?', 'With Playwright and two builds. Open the page with build 1, wait until the worker is active, replace the files with build 2, open a second page, and check that the question appears, that nothing changes without a yes, and that after the yes a new version is there. A second test opens build 1 and loads a part that is new only in build 2.'],
      ['Two apps are on the same address, `/walks` and `/shop`. One worker or two?', 'Two, each with its own scope and its own names for the caches. A worker in `/walks/` answers only for this path. If both share the names of caches, the clean-up of one deletes the files of the other, so the name of the app belongs into each cache name. One worker in `/` for both would tie the releases of two teams together.']
    ],
    quiz: [
      ['Which strategy fits `/assets/map.91bc.js`?', 'Cache first. Another content would have another name.'],
      ['The signal is weak, the request takes 8 seconds, and there is a copy. What does network first with a limit of 3 seconds do?', 'It shows the copy after 3 seconds. The request goes on, and its answer is stored for the next time.'],
      ['The server answers 503 to a page, and there is a copy from this morning. What do you show?', 'The copy, with its time. For a 404 you show the 404, because it is a true answer.'],
      ['Version 2 is installed, and a tab with version 1 is open. Who answers its requests?', 'Version 1. Version 2 waits until no tab uses the old one, or until it is told to take over.'],
      ['Where are the caches of the old version deleted?', 'In `activate`. At `install`, the old worker is still working with them.'],
      ['The answer has `Cache-Control: no-store`, and the worker calls `cache.put`. Is it stored?', 'Yes. The Cache API does not look at this header.'],
      ['On the very first visit, the network is switched off after the page has loaded. Then somebody presses a link. Does the worker answer?', 'Usually not. The first page was loaded without it. Only pages that are opened after the installation belong to it.']
    ],
    takeaways: [
      'Ask what an old answer costs, then choose.',
      'Hash in the name: cache first. Pages: network first with a limit.',
      'Lists: old at once, new behind it. Money and accounts: network only.',
      'Only good answers go into the cache.',
      'A new worker waits. Ask, change, reload.',
      'Clean up in `activate`, and forget at the logout.',
      'Show the age of a copy.',
      'Keep a worker that removes itself, and test it.'
    ],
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
      ['MDN: Storage quotas and eviction criteria', 'https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria']
    ],
    portal: {
      good: [
        'Two questions: can it change under this address, what does an old answer cost? Hash files = cache first; pages = network first with a 3 s limit, copy, offline page; lists = old first, then new; tickets, account, writes = network only (no `respondWith`).',
        'New worker waits beside the old one: offer it, `skipWaiting` after a yes, reload on `controllerchange`; delete old caches in `activate`; store only `response.ok`; forget personal caches at logout; keep a self-removing worker ready.'
      ],
      code: { lang: 'js', tags: ['offline', 'caching', 'browser'], src: "// Network first, but not for ever\nasync function networkFirst({ request, cache, later, limit = 3000, fallback }) {\n  const network = fetch(request).then(async response => {\n    if (response.ok && !response.redirected) await cache.put(request, response.clone());\n    return response;\n  });\n  later(network.catch(() => {}));                       // event.waitUntil: may finish afterwards\n  const slow = new Promise(done => setTimeout(done, limit, null));\n  const first = await Promise.race([network.catch(() => null), slow]);\n  if (first && first.status < 500) return first;        // a 404 is an answer, a 503 is not\n  return await cache.match(request) ?? network.catch(fallback);\n}\n\n// Which request gets which answer\nfunction rule({ method, mode, url }) {\n  const { origin, pathname: path } = new URL(url);\n  if (method !== 'GET' || origin !== self.location.origin) return null;\n  if (path.startsWith('/api/tickets') || path.startsWith('/account')) return null;   // never a copy\n  if (mode === 'navigate') return 'network first';\n  if (path.startsWith('/assets/')) return 'cache first';\n  return path.startsWith('/api/stops') ? 'old first, then new' : null;\n}" }
    }
  });
})();
