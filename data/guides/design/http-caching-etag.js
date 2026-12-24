(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the browser with its cache on the left, the server on the right.
  const fr = (when, br, sv, ask, ans, note, k = 'd-dim', ak = '-good') => `${T(360, 20, when, 'd-dim d-mid')}${T(110, 46, 'browser of Noor', 'd-bold d-mid')}${T(610, 46, 'server', 'd-bold d-mid')}
    ${B(12, 58, 196, 96, br[0], ...br[1])}${B(512, 58, 196, 96, sv[0], ...sv[1])}${ask ? A('M214 86 H504') + T(360, 78, ask, M + ' d-mid') : ''}${ans ? A('M506 130 H216', ak) + T(360, 122, ans, M + ' d-mid') : ''}${T(360, 184, note, k + ' d-mid')}`;
  // Time axis of the midnight figure: 23:50 to 01:00, 8 units per minute.
  const X = m => 100 + (m + 10) * 8;

  registerGuide('http-caching-etag', {
    schema: 2,
    id: 'http-caching-etag', track: 'design', order: 3, level: 'Easy',
    title: 'HTTP caching: Cache-Control, ETag and content-hashed assets',
    concepts: ['networking', 'caching', 'performance', 'http'],
    verified: '2026-12-24',
    goal: 'A crossword site puts a new puzzle online at midnight. At ten past twelve a solver called Noor still sees yesterday\'s puzzle, and nothing is broken: the browser did what it was told. By the end of this guide you will be able to read and write the headers that decide this, explain `no-cache` and `no-store`, use `ETag` to avoid sending a file twice, give long lifetimes to files with a hash in their name, and survive a new release.',
    question: ['HTTP caching: Cache-Control, ETag and content-hashed assets.'],
    ask: [
      'What is the difference between **`no-cache`** and **`no-store`**?',
      'How do **`ETag`**, **`If-None-Match`** and the answer **`304`** work together?',
      'Why can a file with a hash in its name be kept for a year, and why not the HTML?',
      'What happens to open pages when you release a new version?'
    ],
    plain: 'A browser keeps copies of files so that it need not fetch them again. You tell it how long each copy may be used. Tell it wrong, and people see old things, or your server does needless work.',
    expects: [
      'That you know that `no-cache` **stores** the copy and asks before each use.',
      'That you give the HTML and the hashed files **different** headers.',
      'That you can tell a **private** cache from a **shared** one.',
      'That you think about the **release**: old pages that ask for new or removed files.',
      'That you can check all this in the browser.'
    ],
    words: [
      ['Cache', 'A store of copies, kept to answer again without doing the work again.'],
      ['Response header', 'A line of information that the server sends before the file.'],
      ['`Cache-Control`', 'The header that says who may keep a copy and for how long.'],
      ['Private cache', 'The cache of one browser. Only one person uses it.'],
      ['Shared cache', 'A cache that serves many people, such as a CDN or a proxy.'],
      ['Fresh', 'Still inside its lifetime, so it may be used without asking.'],
      ['Stale', 'Older than its lifetime.'],
      ['`ETag`', 'A label for one version of a file, chosen by the server.'],
      ['Revalidate', 'Ask the server whether the stored copy is still right.'],
      ['`304 Not Modified`', 'An answer without a body: keep your copy.'],
      ['Content hash', 'A short code computed from the text of a file. Other text, other code.'],
      ['Release', 'Putting a new version of the site online.'],
      ['Origin', 'Your own server, where the files really come from.'],
      ['`Age`', 'The header with the seconds that an answer has already spent in caches.']
    ],
    prereqs: [['page-load', 'requests, answers and the files of a page'], ['design-csr-ssr-ssg-isr', 'where the HTML of a page comes from']],
    analogy: {
      title: 'the puzzle on the fridge',
      paras: [
        'You cut the crossword out of the paper and stick it on the fridge. A friend comes and asks for today\'s puzzle. You can hand over the one on the fridge without thinking: fast, but perhaps yesterday\'s. You can first phone the newsagent and ask "is it still number 812?" If yes, you keep yours, and the call was short. If not, you go and fetch the new one.',
        'The newspaper with its date on the front is different. The paper of 23 December will never change, so there is no reason to phone about it. But you must know **which date** to ask for. That is the job of the small note that changes every day.'
      ]
    },
    figures: [
      {
        id: 'places', viewBox: '0 0 720 190', title: 'Where copies can live',
        desc: 'Three boxes in a row. The browser cache of Noor, private, used by one person. A CDN, shared, used by many people. The server of the site, the origin. A request passes from left to right and stops at the first cache that may answer it.',
        caption: 'A request stops at the **first** cache that may answer. The server only sees what gets through.',
        svg: `${B(12, 40, 186, 84, 'f-blue', ['browser cache', 'd-bold'], ['private: Noor only', S])}${B(267, 40, 186, 84, 'f-purple', ['CDN', 'd-bold'], ['shared: everybody', S])}${B(522, 40, 186, 84, 'f-green', ['origin server', 'd-bold'], ['makes the answer', S])}${A('M204 82 H260')}${A('M459 82 H515')}${T(232, 72, 'miss', S + ' d-mid')}${T(487, 72, 'miss', S + ' d-mid')}${T(105, 156, '`max-age`', 'd-mono d-small d-mid')}${T(360, 156, 's-maxage, max-age', 'd-mono d-small d-mid')}${T(615, 156, 'sends the headers', S + ' d-mid')}`.replace(/`/g, '')
      },
      {
        id: 'midnight', viewBox: '0 0 720 210', title: 'One hour of lifetime across midnight',
        desc: 'A time line from 23:50 to 01:00, to scale. Noor loads today\'s puzzle at 23:50 with max-age=3600, so the copy is fresh until 00:50. The puzzle changes at 00:00. From 00:00 to 00:50, fifty minutes, the browser shows the old puzzle without asking.',
        caption: 'Drawn to scale: **50 minutes** of the old puzzle, although the server already has the new one.',
        svg: `${[['23:50', -10], ['00:00', 0], ['00:50', 50], ['01:00', 60]].map(([t, m]) => `${L(`M${X(m)} 46 V156`, ' d-dash')}${T(X(m), 36, t, S + ' d-mid')}`).join('')}${T(12, 74, 'server', 'd-bold')}${R(X(-10), 58, 80, 26, 'f-blue')}${R(X(0), 58, 480, 26, 'f-green')}${T(X(-10) + 40, 76, '23 Dec', s0 + ' d-mid')}${T(X(30), 76, '24 Dec is online', s0 + ' d-mid')}${T(12, 126, 'browser', 'd-bold')}${R(X(-10), 110, 80, 26, 'f-blue')}${R(X(0), 110, 400, 26, 'f-red')}${R(X(50), 110, 80, 26, 'f-green')}${T(X(-10) + 40, 128, '23 Dec', s0 + ' d-mid')}${T(X(25), 128, 'fresh copy of 23 Dec: wrong', s0 + ' d-mid')}${T(X(55), 128, '24 Dec', s0 + ' d-mid')}${T(360, 188, 'max-age=3600 from 23:50: fresh until 00:50', 'd-mono d-small d-mid')}`
      },
      {
        id: 'validate', viewBox: '0 0 720 240', title: 'Asking instead of downloading',
        desc: 'Two exchanges. First: the browser asks for the page, the server answers 200 with the whole page and ETag 6c1e08. Later: the browser asks with If-None-Match 6c1e08. The server has the same version and answers 304 with no body, so the browser uses its stored copy.',
        caption: 'The second trip still happens, but the **file** does not travel again.',
        svg: `${T(80, 22, 'browser', 'd-bold d-mid')}${T(640, 22, 'server', 'd-bold d-mid')}${L('M80 34 V226', ' d-dash')}${L('M640 34 V226', ' d-dash')}${A('M84 56 H634')}${T(360, 48, 'GET /', M + ' d-mid')}${A('M636 92 H86', '-good')}${T(360, 84, '200 · whole page · ETag: "6c1e08"', M + ' d-mid')}${T(360, 116, 'later', S + ' d-mid')}${A('M84 158 H634')}${T(360, 150, 'GET / · If-None-Match: "6c1e08"', M + ' d-mid')}${A('M636 198 H86', '-good')}${T(360, 190, '304 · no body', M + ' d-mid')}${T(360, 224, 'use the stored copy', 'd-small d-good d-mid')}`
      },
      {
        id: 'deploy', viewBox: '0 0 720 230', title: 'The release that breaks an open page',
        desc: 'Noor opened the page before a release, so her page knows the file help.1a2b.js. After the release the server only has help.9f8e.js. When she taps Help, the old page asks for the old file and gets 404.',
        caption: 'A page that is **already open** still asks for the old names. Keep the old files for a while.',
        svg: `${B(12, 24, 214, 92, 'f-yellow', ['open page, build 1', 'd-bold'], ['wants help.1a2b.js', M])}${B(494, 24, 214, 92, 'f-green', ['server, build 2', 'd-bold'], ['has help.9f8e.js', M])}${A('M232 70 H486', '-bad')}${T(360, 60, 'GET help.1a2b.js', M + ' d-mid')}${T(360, 92, '404 Not Found', 'd-mono d-small d-bad d-mid')}${B(12, 146, 696, 66, 'f-grey', ['repair: keep files of earlier builds for some weeks', 'd-bold'], ['and never cache a 404 for a long time', S])}`
      },
      {
        id: 'choose', viewBox: '0 0 720 250', title: 'Which header for this answer?',
        desc: 'A decision in three questions. Does the answer contain secrets or personal data that must not be kept? Then no-store. Does the same address always give the same bytes? Then a long max-age with immutable. Otherwise, no-cache with an ETag, or a short max-age if a little old is acceptable.',
        caption: 'Ask **in this order**: secret, then never changing, then everything else.',
        svg: `${[['secret or very personal?', 'no-store', 'f-red'], ['same address, same bytes, for ever?', 'max-age=31536000, immutable', 'f-green'], ['must it be right every time?', 'no-cache + ETag', 'f-blue']].map(([q, h, k], i) => { const y = 14 + i * 62; return `${B(12, y, 300, 44, 'f-grey', [q, s0])}${A(`M316 ${y + 22} H386`)}${T(350, y + 14, 'yes', S + ' d-mid')}${B(392, y, 316, 44, k, [h, M])}${i < 2 ? A(`M160 ${y + 46} V${y + 58}`) : ''}`; }).join('')}${A('M160 182 V216')}${T(176, 204, 'no', S)}${T(12, 236, 'a little old is fine: a short max-age, such as 300', s0)}`
      }
    ],
    steppers: [{
      id: 'life', viewBox: '0 0 720 200', title: 'One browser, two builds',
      desc: 'Seven frames of the browser cache and the server. First visit: all files with 200. Second visit: the HTML is revalidated and answers 304, hashed files are not requested. A release gives new names. The next visit gets 200 for the HTML and downloads the new script. An old file name is asked: 404 unless the old file is kept.',
      svg: `<g class="step-frame" data-caption="Step 1: the first visit. The cache is empty. The page comes with no-cache and an ETag.">${fr('first visit', ['f-grey', [['cache: empty', S]]], ['f-green', [['build 1', 'd-text']]], 'GET /', '200 + ETag', 'the page is stored, but must be checked next time')}</g>
        <g class="step-frame" data-caption="Step 2: the page names app.bb2e76.js. It arrives with a lifetime of one year and immutable.">${fr('first visit', ['f-blue', [['page: 6c1e08', 'd-text']]], ['f-green', [['build 1', 'd-text']]], 'GET app.bb2e76.js', '200, one year', 'the script is stored too')}</g>
        <g class="step-frame" data-caption="Step 3: a second visit. The browser asks about the page with If-None-Match. Nothing changed, so the answer is 304 with no body.">${fr('second visit', ['f-blue', [['page: 6c1e08', 'd-text'], ['script: fresh', S]]], ['f-green', [['build 1', 'd-text']]], 'If-None-Match "6c1e08"', '304, no body', 'one small request for the page', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: the script is still fresh for a year, so no request is made for it at all.">${fr('second visit', ['f-green', [['script from cache', 'd-text'], ['no request', S]]], ['f-grey', [['not asked', S]]], '', '', 'fresh means: use it without asking', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: a release. The new script has new text, so it gets a new name, and the page points to it.">${fr('release', ['f-blue', [['page: 6c1e08', 'd-text'], ['old script', S]]], ['f-orange', [['build 2', 'd-bold'], ['app.bf4437.js', S]]], '', '', 'the browser knows nothing yet', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the next visit asks about the page. The ETag no longer matches, so the answer is 200 with the new page, which names the new script. It is downloaded.">${fr('next visit', ['f-green', [['new page', 'd-text'], ['new script', S]]], ['f-orange', [['build 2', 'd-text']]], 'If-None-Match "6c1e08"', '200, new page', 'the old script is never asked for again', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: a tab that was open since build 1 now asks for an old file. If the server removed it, the answer is 404.">${fr('a tab from build 1', ['f-yellow', [['old page', 'd-text'], ['wants old file', S]]], ['f-red', [['build 2 only', 'd-text']]], 'GET help.1a2b.js', '404', 'so keep the files of old builds for a while', 'd-bad', '-bad')}</g>`
    }],
    bigPicture: [
      'Every file on the web has one question to answer: **may you use the copy you already have?** The server answers it in headers that travel with the file. The browser and every cache on the way obey. You cannot reach into a visitor\'s cache afterwards to take a copy back, so the header you send today decides what happens for as long as it said.',
      { figure: 'places' },
      'There are two tools. A **lifetime** says "use the copy without asking". **Validation** says "ask me first, and I will say whether your copy is still right". Good sites use each where it fits.'
    ],
    stepsIntro: ['The site is `crossword.example`. A new puzzle appears at **00:00 UTC**. The page is HTML with a script and a style sheet built with hashes in their names, a logo without a hash, `/api/today` that says which puzzle is today\'s, the puzzles themselves such as `/puzzles/2026-12-24.json`, and `/api/me` with the progress of one solver. The behaviour of the browser described here was tried in Chrome 159 against a small server.'],
    steps: [
      {
        title: 'know who keeps copies, and what fresh means',
        body: [
          'The **private cache** is inside one browser. The **shared cache** sits between many people and your server, for example a CDN. A header can speak to both, or to one of them.',
          'A stored answer is **fresh** while its age is smaller than its lifetime. `Cache-Control: max-age=3600` means one hour. A fresh copy is used **without any request**: the server does not know that somebody is reading it. After that it is **stale**, and the cache normally asks the server again.',
          'The age counts from when the server made the answer, not from when it reached you. A shared cache adds an `Age` header with the seconds the answer has already waited. In a test, an answer with `max-age=60` and `Age: 59` was asked for again two seconds later, and one with `Age: 30` was not.',
          'Now the midnight problem. The site served `/api/today` with `max-age=3600`. Noor loaded it at 23:50.',
          { figure: 'midnight' },
          'Nothing is broken. The browser was told that the answer is good for an hour, and it kept its promise.',
          'What if a server sends **no** `Cache-Control` at all? The cache may still keep the answer and guess a lifetime, called **heuristic freshness**. The HTTP standard suggests about **10%** of the time since `Last-Modified`. A file last changed 100 days ago may then be used for about 10 days. In the test, Chrome used such an answer a second time without asking. Always send `Cache-Control` yourself.'
        ]
      },
      {
        title: 'read the words of Cache-Control',
        body: [
          'The names are unlucky, so read them carefully. `no-cache` does **not** mean "do not cache". The browser may store the answer, but must ask the server before every use. `no-store` means do not store it at all.',
          { table: { title: 'The response directives that you meet', head: ['Directive', 'What it tells a cache'], rows: [['`max-age=N`', 'fresh for N seconds'], ['`s-maxage=N`', 'for shared caches only, replaces `max-age`'], ['`no-cache`', 'store it, but ask before each use'], ['`no-store`', 'do not store it'], ['`private`', 'only the browser of one person may keep it'], ['`public`', 'shared caches may keep it, even in cases where they otherwise would not'], ['`must-revalidate`', 'once stale, never use it without asking'], ['`immutable`', 'never changes, so do not ask on reload'], ['`stale-while-revalidate=N`', 'for N seconds after stale: show it, and check behind'], ['`stale-if-error=N`', 'for N seconds after stale: show it if the server fails']] } },
          '`public` is often written without need. An answer with `max-age` can already be stored by a shared cache. It matters mostly for requests with an `Authorization` header, which shared caches otherwise do not keep. `private` is the important one: it keeps a CDN from giving the progress of one solver to another.',
          '`no-cache` and `max-age=0, must-revalidate` have nearly the same effect. MDN calls the longer form a habit from old software and recommends `no-cache`.',
          '`must-revalidate` matters when the server cannot be reached. Without it, a cache may in some situations still use a stale copy. With it, the cache must fail with an error rather than show the old one.',
          '`no-store` also does not remove what is already stored. A copy that was saved under an older header can still be used.',
          'Support differs for the extensions. `stale-while-revalidate` works in Chrome, Firefox and Safari: in the test, Chrome showed a stale copy at once and fetched a new one behind it. `stale-if-error` was ignored by Chrome in the same test, which showed the server\'s 503. Some CDNs use it, so check yours. `immutable` is supported by Firefox and Safari. Chrome does not need it on reload, as step 5 shows.'
        ]
      },
      {
        title: 'ask instead of downloading: ETag and 304',
        body: [
          'An `ETag` is a label that names one version of a file. The server may make it from a hash of the content, or from a version number. The browser stores it with the copy. When the copy must be checked, the browser sends it back in `If-None-Match`.',
          'If the label still matches, the server answers **`304 Not Modified`** and sends no body. The browser keeps its copy. If not, the answer is a normal **`200`** with the new file and a new label.',
          { figure: 'validate' },
          'The trip still happens, so `304` saves bytes and not waiting time. On a slow connection, a 304 takes about one round trip, while a fresh copy takes none.',
          'A label that starts with `W/` is **weak**: the two versions are equal in meaning, though perhaps not byte for byte. `If-None-Match` compares them in this weak way. Partial downloads need a **strong** label.',
          '`Last-Modified` with `If-Modified-Since` is the older way, with a resolution of one second. If a request has both, the server must ignore `If-Modified-Since`. Several servers with different labels for the same file make every check fail, so make the label come from the content.'
        ]
      },
      {
        title: 'name files by their content, and keep the HTML checked',
        body: [
          'Build tools such as Vite and webpack can put a **hash of the content** into the file name: `app.bb2e76.js`. If one letter in the file changes, the name changes. So the bytes at one address never change, and the browser may keep them for a year: `public, max-age=31536000, immutable`.',
          'Then how does a browser learn about a new file? From the **HTML**, which names it. So the HTML must not be kept without asking: `no-cache` with an `ETag`. If the HTML had a long lifetime, a visitor would keep the old page with the old names, and your release would not reach them.',
          { stepper: 'life' },
          'The same idea fits the puzzle. `/puzzles/2026-12-24.json` has the date in its address, so it can be kept for a day. Only the small answer `/api/today`, which names the puzzle, must be checked. A file with no hash, such as `logo.svg`, gets a moderate lifetime, for example one day, and you wait that long after changing it.',
          { table: { title: 'Headers for each kind of file on the crossword site', head: ['File', 'Cache-Control', 'Why'], rows: [['`index.html`', '`no-cache`', 'names the current files'], ['`app.bb2e76.js`, `.css`, fonts', '`public, max-age=31536000, immutable`', 'new content, new name'], ['`logo.svg`', '`public, max-age=86400`', 'no hash, rarely changes'], ['`/api/today`', '`public, max-age=0, s-maxage=30`', 'browser always asks, CDN may answer for 30 seconds'], ['`/puzzles/2026-12-24.json`', '`public, max-age=86400`', 'dated address; a clue may be corrected'], ['`/api/me`', '`private, no-cache`', 'one person, always checked'], ['account page', '`no-store`', 'do not keep at all'], ['a 404 for a file', '`no-store`', 'it may exist in a minute']] }, },
          'The row for `/api/today` uses `s-maxage`: the browser asks each time, but a thousand browsers at 00:00 do not all reach your server. The price is that the CDN may give the old answer for up to 30 seconds after midnight.',
          { figure: 'choose' }
        ]
      },
      {
        title: 'know what reload, hard reload and Back do',
        body: [
          'These buttons change the rules, and they confuse many tests. The server was watched during each in Chrome 159.',
          { table: { title: 'What Chrome sent for the crossword page', head: ['Action', 'HTML', 'Script, style, logo'], rows: [['Visit again', 'asks with `If-None-Match`: 304', 'no request'], ['Reload', 'asks, with `Cache-Control: max-age=0`: 304', 'no request'], ['Hard reload', '`Cache-Control: no-cache`: 200', 'all asked again: 200']] } },
          'So in Chrome, a normal reload checks the page itself and takes fresh files from the cache. Other browsers and older versions may check more, which is what `immutable` stops. A **hard reload** ignores every copy. It is a tool for you, not something you can ask a visitor to do.',
          'The **Back** button is different again. Browsers keep the whole page in memory, the **back/forward cache**, and show it as it was. No request is made and no header is read. In the test even a `no-store` page came back this way, so do not rely on `no-store` to stop it.',
          'For the puzzle, listen for `pageshow` and check the day again. The fourth code example does it.'
        ]
      },
      {
        title: 'survive a release',
        body: [
          'A release replaces files. Pages that are already open do not know. They were loaded from the old build and they ask for the old names, often later: a part of the app that loads only when you tap **Help**, for example.',
          { figure: 'deploy' },
          'Keep the hashed files of earlier builds on the server or CDN for some weeks. They cost little storage. Upload the new files **before** the new HTML. And never let a 404 be kept for long: a 404 is one of the answers that a cache may keep by guessing, so send `no-store` with it.',
          'If a chunk is still missing, the app should notice the failed load and offer to reload. The guide "Route-level code splitting with React.lazy: loading states, prefetch and chunk errors" shows how.',
          '`Cache-Control` cannot reach copies that are already stored. The header `Clear-Site-Data: "cache"` asks the browser to delete the cached files of your site. It works only on secure pages (HTTPS or localhost), and support differs: Chrome, Firefox and Safari support it in current versions, but older ones may not. It helps only when the visitor requests something from you, so a page served from a long-lived copy never gets it.',
          'A **service worker** is a script that sits between your pages and the network and can keep its own copies. Its store does **not** follow `Cache-Control`: your code decides. That gives power and also a new way to show old content. See "Service worker caching strategies" before you use one.'
        ]
      },
      {
        title: 'check it, instead of hoping',
        body: [
          'Open the developer tools, look at the **Network** panel, and load the page twice. A stored copy is shown with a size such as "disk cache" or "memory cache"; a `304` shows a small size. Turn off "Disable cache" while testing, or you test nothing.',
          'From the command line, `curl -i` prints the headers. Send the label back with `-H \'If-None-Match: "6c1e08"\'` and look for `304`. A test of your server can check the headers of each kind of file, as the second code example does.',
          { list: ['Does the HTML have `no-cache` or a very short lifetime?', 'Do hashed files have a year and `immutable`?', 'Does every personal answer have `private` or `no-store`?', 'Is there a `Vary` header for every request header that changes the answer?', 'Are old files kept after a release?'] },
          '`Vary` names the request headers that change the answer, such as `Accept-Encoding` or `Accept-Language`. A cache then treats different values as different answers. In a test, Chrome kept only one version per address: a change of value replaced the stored copy. `Vary: User-Agent` or `Cookie` makes a shared cache nearly useless, which the next guide explains.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The rule in one line' },
      'Check the HTML every time, keep what has a hash for a year, keep personal data private, and keep old files after a release.'
    ],
    staffIntro: 'A staff-level answer adds the questions that come up in production.',
    staffPoints: [
      { title: 'Decide at one place', body: [
        'Headers that are set in three places (framework, proxy, CDN) override one another in ways nobody remembers. Choose one place, write the table above as code, and test it in the build. A CDN may ignore or rewrite `Cache-Control`, so test the headers that reach the browser.'
      ] },
      { title: 'A mistake stays as long as you said', body: [
        'If you gave a wrong file a year, you cannot call it back from browsers. You can only change its address. That is why hashed names and a checked HTML are safe defaults, and long lifetimes on fixed addresses are not.',
        { callout: { kind: 'warn', paras: ['Never give `max-age` of a year to an address without a hash or a version, such as `/app.js`.'] } }
      ] },
      { title: 'Personal data and shared caches', body: [
        'A `Cache-Control` of `max-age=600` on an answer that depends on a cookie lets a shared cache give it to somebody else. Send `private`, or `no-store` for sensitive data. A response with `Set-Cookie` needs the same care.'
      ] },
      { title: 'Measure the effect', body: [
        'Look at the share of requests answered from a cache, the number of 304s and the bytes sent. In the browser, `transferSize` in the Resource Timing API is 0 for an entry read from the local cache, for same-origin files.'
      ] }
    ],
    walks: [
      { label: 'server.mjs: one rule for each kind of file', lang: 'js',
        code: `// server.mjs: the crossword site, with one caching rule for each kind of file
import http from 'node:http';
import { createHash } from 'node:crypto';

export const site = { day: '2026-12-24', version: 1 };
const hash = body => createHash('sha256').update(body).digest('hex').slice(0, 6);
const js = () => \`document.title = 'Crossword, build \${site.version}';\`;
const css = 'body { font-family: serif }';
export const names = () => ({ js: \`/assets/app.\${hash(js())}.js\`, css: \`/assets/app.\${hash(css)}.css\` });

const YEAR = 'public, max-age=31536000, immutable';
function route(path) {
  const n = names();
  if (path === '/') return { type: 'text/html', cache: 'no-cache',
    body: \`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="\${n.css}"><h1>Crossword</h1><img src="/logo.svg" alt=""><script src="\${n.js}"></script>\` };
  if (path === n.js) return { type: 'text/javascript', cache: YEAR, body: js() };
  if (path === n.css) return { type: 'text/css', cache: YEAR, body: css };
  if (path === '/logo.svg') return { type: 'image/svg+xml', cache: 'public, max-age=86400',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20"/></svg>' };
  if (path === '/api/today') return { type: 'application/json', cache: 'public, max-age=0, s-maxage=30',
    body: JSON.stringify({ day: site.day, puzzle: \`/puzzles/\${site.day}.json\` }) };
  if (/^\\/puzzles\\/\\d{4}-\\d\\d-\\d\\d\\.json$/.test(path)) return { type: 'application/json', cache: 'public, max-age=86400',
    body: JSON.stringify({ day: path.slice(9, 19), size: 15 }) };
  if (path === '/api/me') return { type: 'application/json', cache: 'private, no-cache',
    body: JSON.stringify({ solver: 'Noor', solved: 41 }) };
  if (path === '/account') return { type: 'text/html', cache: 'no-store', body: '<h1>Account of Noor</h1>' };
  return null;
}

export const log = [];
export function createServer() {
  return http.createServer((req, res) => {
    const path = req.url.split('?')[0];
    const found = route(path);
    let status = 200, headers = {}, body = '';
    if (!found) {
      status = 404; headers = { 'cache-control': 'no-store' }; body = 'not found';
    } else {
      const etag = \`"\${hash(found.body)}"\`;
      headers = { 'content-type': found.type, 'cache-control': found.cache, etag };
      const sent = (req.headers['if-none-match'] ?? '').split(',').map(t => t.trim().replace(/^W\\//, ''));
      if (sent.includes(etag)) status = 304; else body = found.body;
    }
    log.push({ path, status, ifNoneMatch: req.headers['if-none-match'], cacheControl: req.headers['cache-control'] });
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' || status === 304 ? undefined : body);
  });
}
if (process.argv[1] === import.meta.filename) createServer().listen(4620, () => console.log('http://localhost:4620'));`,
        notes: [
          'Run it with `node server.mjs`, open `/` in a browser and watch the Network panel.',
          'The `ETag` is a hash of the body, so two servers with the same file give the same label.',
          'The `304` answer carries the headers again, including `Cache-Control`, but no body.',
          'A path that does not exist gets `404` with `no-store`, so that no cache remembers the failure.'
        ] },
      { label: 'server.test.mjs: the headers as a test', lang: 'js',
        code: `// server.test.mjs: node --test server.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer, site, names } from './server.mjs';

test('the headers of the crossword site', async t => {
  const server = createServer().listen(0);
  t.after(() => server.close());
  await new Promise(r => server.once('listening', r));
  const get = (path, headers = {}) => fetch(\`http://localhost:\${server.address().port}\${path}\`, { headers });

  const first = await get('/');
  const etag = first.headers.get('etag');
  assert.equal(first.headers.get('cache-control'), 'no-cache');

  const again = await get('/', { 'if-none-match': etag });
  assert.equal(again.status, 304);
  assert.equal(await again.text(), '');

  assert.match((await get(names().js)).headers.get('cache-control'), /max-age=31536000, immutable/);
  assert.equal((await get('/account')).headers.get('cache-control'), 'no-store');

  const old = names().js;
  site.version = 2;                                   // a new release
  assert.notEqual(names().js, old);
  assert.equal((await get('/', { 'if-none-match': etag })).status, 200);
  const gone = await get(old);
  assert.equal(gone.status, 404);
  assert.equal(gone.headers.get('cache-control'), 'no-store');

  const today = await get('/api/today');
  site.day = '2026-12-25';                            // midnight
  const next = await get('/api/today', { 'if-none-match': today.headers.get('etag') });
  assert.equal(next.status, 200);
  assert.equal((await next.json()).day, '2026-12-25');
});`,
        notes: [
          'The test speaks real HTTP to the real server, on a free port.',
          'The release test shows the problem of this guide: the old file is gone, and the new page names a new one.',
          'Run it in your pipeline, so that nobody can change a header without noticing.',
          'It passed with Node 26.'
        ] },
      { label: 'midnight.mjs: a lifetime that ends at midnight', lang: 'js',
        code: `// midnight.mjs: a lifetime that ends exactly when the next puzzle appears (UTC)
export function secondsToMidnight(now) {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.floor((next - now.getTime()) / 1000);
}

export const todayHeader = now => \`public, max-age=\${secondsToMidnight(now)}, must-revalidate\`;

if (process.argv[1] === import.meta.filename) {
  for (const t of ['2026-12-23T23:50:00Z', '2026-12-24T00:00:00Z', '2026-12-31T12:00:00Z']) {
    console.log(t, '->', todayHeader(new Date(t)));
  }
}`,
        notes: [
          'It printed `max-age=600`, `86400` and `43200` for the three times.',
          'This is a second way to solve the midnight problem, for an answer that changes at a known moment. All browsers ask again at the same second.',
          'A wrong clock or a correction before midnight is its weakness. The server above uses `max-age=0` instead and asks each time.'
        ] },
      { label: 'page.js: check again when the page is shown', lang: 'js',
        code: `// page.js: what the crossword page does when it is shown again
let shownDay;

async function checkPuzzle() {
  const res = await fetch('/api/today', { cache: 'no-cache' });   // ask, even if a copy is fresh
  const today = await res.json();
  if (today.day !== shownDay) {
    shownDay = today.day;
    document.querySelector('#day').textContent = 'Puzzle of ' + today.day;
  }
}

addEventListener('pageshow', checkPuzzle);                        // first load and Back button
addEventListener('visibilitychange', () => { if (!document.hidden) checkPuzzle(); });`,
        notes: [
          '`pageshow` also fires when the page comes back from the back/forward cache.',
          '`cache: \'no-cache\'` makes `fetch` ask the server even if the stored answer is fresh.',
          'In a test the day changed while the page was away, and after Back it showed the new date.',
          'The page needs an element with `id="day"`, and no lifetime on the answer is assumed.'
        ] }
    ],
    demos: [
      {
        title: 'May the cache use its copy?',
        intro: 'Choose the header of a stored answer, the cache, how old the copy is and whether the file has changed on the server.',
        markup: `<div class="demo-controls"><label>Header <select class="hc-h"><option value="none">no header, changed 100 days ago</option><option value="max-age=3600">max-age=3600</option><option value="no-cache">no-cache</option><option value="no-store">no-store</option><option value="private, max-age=600">private, max-age=600</option><option value="max-age=0, s-maxage=30">max-age=0, s-maxage=30</option><option value="max-age=60, stale-while-revalidate=600">max-age=60, stale-while-revalidate=600</option><option value="max-age=31536000, immutable">max-age=31536000, immutable</option></select></label><label>Cache <select class="hc-c"><option value="browser">browser</option><option value="shared">CDN</option></select></label><label>Age of the copy <select class="hc-a"><option value="10">10 seconds</option><option value="300">5 minutes</option><option value="7200">2 hours</option><option value="2592000">30 days</option></select></label><label class="hc-check"><input type="checkbox" class="hc-x"> the file changed on the server</label></div>
          <p class="demo-readout hc-read" aria-live="polite"></p>`,
        css: '.demo-controls label.hc-check{flex-direction:row;align-items:center;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const h = $('.hc-h').value, shared = $('.hc-c').value === 'shared', age = Number($('.hc-a').value), changed = $('.hc-x').checked;
            const num = name => { const m = h.match(new RegExp('(?:^|, )' + name + '=(\\d+)')); return m ? Number(m[1]) : null; };
            const ask = changed ? 'asks, and gets 200 with the new file.' : 'asks, and gets 304: the copy is used.';
            const stale = () => changed ? 'It shows the old copy.' : 'The copy is still right.';
            let out;
            if (h === 'no-store' || (shared && h.startsWith('private'))) out = 'Nothing is stored here, so the full file is fetched.';
            else if (h === 'no-cache') out = 'Stored, but the cache ' + ask;
            else {
              let life = h === 'none' ? 864000 : (shared && num('s-maxage') !== null ? num('s-maxage') : num('max-age'));
              const swr = num('stale-while-revalidate') || 0;
              if (age < life) out = 'Fresh: used without asking. ' + stale();
              else if (age < life + swr) out = 'Stale: shown at once, and checked in the background. ' + stale();
              else out = 'Stale: the cache ' + ask;
            }
            $('.hc-read').textContent = out;
          }
          for (const c of ['.hc-h', '.hc-c', '.hc-a', '.hc-x']) $(c).addEventListener('change', draw);
          draw();
        },
        read: 'With no header, an answer whose file last changed 100 days ago is treated as fresh for about 10 days. With `max-age=3600` a copy of 5 minutes is used even if the file changed, which is the midnight problem. The rules are those of this guide, simplified.'
      },
      {
        title: 'Release day on the crossword site',
        intro: 'The visitor loaded build 1. Release build 2, then visit again or tap Help, which loads a file only when needed. Change the two settings and compare.',
        markup: `<div class="demo-controls"><label>HTML header <select class="rd-h"><option value="no-cache">no-cache</option><option value="max-age=3600">max-age=3600</option></select></label><label class="rd-check"><input type="checkbox" class="rd-k" checked> server keeps old files</label><button type="button" class="rd-rel">Release build 2</button><button type="button" class="rd-visit">Visit again</button><button type="button" class="rd-help">Tap Help</button><button type="button" class="rd-reset">Start again</button></div>
          <div class="demo-stage"><p class="rd-state"></p></div><p class="demo-readout rd-read" aria-live="polite"></p>`,
        css: '.demo-controls label.rd-check{flex-direction:row;align-items:center;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let server, open, haveHelp;
          function state() { $('.rd-state').textContent = 'Server: build ' + server + ' · the open page: build ' + open + (haveHelp ? ' · Help file is stored' : ''); }
          function reset() { server = 1; open = 1; haveHelp = false; state(); $('.rd-read').textContent = 'The page of build 1 is open. Help is not downloaded yet.'; }
          $('.rd-rel').addEventListener('click', () => { server = 2; state(); $('.rd-read').textContent = 'Build 2 is online. Nobody has asked for it yet.'; });
          $('.rd-visit').addEventListener('click', () => {
            let text;
            if ($('.rd-h').value === 'no-cache') {
              if (open === server) text = 'The page was checked: 304, nothing new.';
              else { open = server; haveHelp = false; text = 'The page was checked: 200, the new build.'; }
            } else text = open === server ? 'The stored page is used without asking.' : 'The stored page is used without asking, although build ' + server + ' is online.';
            state(); $('.rd-read').textContent = text;
          });
          $('.rd-help').addEventListener('click', () => {
            let text;
            if (haveHelp) text = 'Help opens from the cache.';
            else if (open === server || $('.rd-k').checked) { haveHelp = true; text = 'Help loads the file of build ' + open + ' and opens.'; }
            else text = '404: the file of build ' + open + ' is gone. Help does not open.';
            state(); $('.rd-read').textContent = text;
          });
          $('.rd-reset').addEventListener('click', reset);
          reset();
        },
        read: 'Untick "server keeps old files", release build 2 and tap Help: the open page of build 1 asks for a file that is gone. With the header `max-age=3600`, "Visit again" still shows build 1 for up to an hour.'
      }
    ],
    mistakes: [
      { wrong: '`no-cache` means the browser must not keep a copy.', right: 'It keeps one and asks before each use. `no-store` is the one that keeps nothing.' },
      { wrong: 'A long `max-age` on the HTML makes the site fast.', right: 'It keeps the old names and your release does not arrive. Check the HTML every time.' },
      { wrong: 'I changed the file, so visitors get the new one.', right: 'Only if the address changed or their copy is stale or checked. Put a hash in the name.' },
      { wrong: 'A `304` costs nothing.', right: 'It saves the body, not the trip. A fresh copy saves both.' },
      { wrong: '`private` encrypts the answer.', right: 'It only tells shared caches not to keep it. Privacy on the way needs HTTPS.' },
      { wrong: 'Old files can be deleted as soon as the release is done.', right: 'Open pages still ask for them. Keep them for a while.' },
      { wrong: 'With `no-store` the page is safe from the Back button.', right: 'The back/forward cache is separate. Check on `pageshow`.' }
    ],
    say: [
      'I separate two things: a lifetime, which lets a copy be used without asking, and validation, which asks first. `no-cache` stores and validates, `no-store` stores nothing.',
      'For a single-page app I check the HTML every time with `no-cache` and an ETag, and give hashed files a year with `immutable`, because a new content means a new name.',
      'Personal answers get `private` or `no-store`, so no shared cache hands them out. For a CDN I use `s-maxage`, so the browser and the edge can differ.',
      'At a release I upload new files first and keep old ones for a while, and I test the headers in the pipeline.'
    ],
    follow: [
      ['How would you make a change visible at once that has a long lifetime?', 'I cannot take it back from browsers. I change the address: a hash or a version number in it, and a checked HTML that names the new one. For a CDN I can purge its copy.'],
      ['Why both `ETag` and `Last-Modified`?', 'Old software may only know the second. When both are sent, `If-None-Match` is used and the date is ignored.'],
      ['What if ETags differ between your servers?', 'Every check then returns 200 although the file is the same. Compute the label from the content, or use a build version.'],
      ['Is `stale-while-revalidate` safe for the puzzle?', 'For the first visitor after midnight it would show yesterday\'s puzzle once. For the script of the site it is fine. It depends on whether an old answer is acceptable.'],
      ['What would you do if a bad script went out with a one-year lifetime at a fixed name?', 'Change the name in the HTML at once, so that new loads fetch the fixed file. The old address cannot be reached again by the header. `Clear-Site-Data` helps those who request something from you.']
    ],
    quiz: [
      ['A browser has a copy with `max-age=600` that is 4 minutes old. Does it ask the server?', 'No. It is fresh, so it is used without a request.'],
      ['What does the server answer if the `If-None-Match` label still matches?', '`304 Not Modified`, without a body.'],
      ['Which header do you send with `app.bb2e76.js`?', '`public, max-age=31536000, immutable`.'],
      ['A response has no `Cache-Control` and `Last-Modified` 50 days ago. What may a cache do?', 'Keep it and treat it as fresh for a guessed time, typically about 5 days.'],
      ['`max-age=0, s-maxage=30`: how long may a CDN keep the answer without asking?', '30 seconds. A browser asks each time.'],
      ['Noor taps Back after midnight and sees yesterday\'s puzzle. Why?', 'The page came from the back/forward cache, which reads no header. The page must check again on `pageshow`.'],
      ['After a release, an open tab gets 404 for a script. What went wrong?', 'The old files were deleted, while open pages still ask for them.']
    ],
    takeaways: [
      'A fresh copy is used without any request.',
      '`no-cache` stores and asks, `no-store` stores nothing.',
      '`ETag` with `If-None-Match` gives a `304` without a body.',
      'Hashed files: one year and `immutable`. HTML: `no-cache`.',
      'Personal answers: `private` or `no-store`.',
      'Send `Cache-Control` always, or a cache guesses.',
      'Keep old files after a release.',
      'Back and Forward can show the page without any request.'
    ],
    related: ['cdn-cache-key', 'design-csr-ssr-ssg-isr', 'service-worker-caching-strategies', 'react-lazy-code-splitting', 'page-load'],
    staff: [
      'Set caching headers in one place and test them in the pipeline.',
      'A wrong long lifetime cannot be recalled: change the address.',
      'Keep old build files for weeks.'
    ],
    sources: [
      ['RFC 9111: HTTP Caching', 'https://www.rfc-editor.org/rfc/rfc9111.html'],
      ['RFC 9110: HTTP Semantics', 'https://www.rfc-editor.org/rfc/rfc9110.html'],
      ['RFC 5861: stale-while-revalidate and stale-if-error', 'https://www.rfc-editor.org/rfc/rfc5861.html'],
      ['RFC 8246: HTTP Immutable Responses', 'https://www.rfc-editor.org/rfc/rfc8246.html'],
      ['MDN: HTTP caching', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching'],
      ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
      ['MDN: ETag', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag'],
      ['MDN: Vary', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary'],
      ['MDN: Clear-Site-Data', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Clear-Site-Data'],
      ['MDN: the Cache API of service workers', 'https://developer.mozilla.org/en-US/docs/Web/API/Cache'],
      ['web.dev: Back/forward cache', 'https://web.dev/articles/bfcache'],
      ['web.dev: the HTTP cache', 'https://web.dev/articles/http-cache']
    ],
    portal: {
      good: [
        'A lifetime uses a copy without asking; validation asks with `If-None-Match` and gets a `304`. `no-cache` stores and checks, `no-store` keeps nothing.',
        'HTML: `no-cache`. Hashed files: one year and `immutable`. Personal: `private` or `no-store`. Keep old files after a release.'
      ],
      code: { lang: 'text', tags: ['caching', 'http'], src: 'index.html  Cache-Control: no-cache\napp.3f9a.js Cache-Control: public, max-age=31536000, immutable\n/api/me     Cache-Control: private, no-cache' }
    }
  });
})();
