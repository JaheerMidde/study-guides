(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: what Nora sees, what the router remembers, what the server does.
  const fr = (seen, kept, server, note, k = 'd-dim', arrows = '') => `${T(100, 24, 'Nora sees', 'd-bold d-mid')}${T(360, 24, 'memory of the tab', 'd-bold d-mid')}${T(620, 24, 'server', 'd-bold d-mid')}
    ${B(12, 38, 176, 92, seen[0], ...seen[1])}${B(256, 38, 208, 92, kept[0], ...kept[1])}${B(532, 38, 176, 92, server[0], ...server[1])}${arrows}${T(360, 166, note, k + ' d-mid')}`;

  registerGuide('instant-back-forward', {
    schema: 2,
    id: 'instant-back-forward', track: 'react', order: 34, level: 'Hard',
    title: 'Make back/forward instant: router cache, prefetching and bfcache eligibility',
    concepts: ['react', 'nextjs', 'navigation', 'caching', 'performance'],
    verified: '2026-12-24',
    goal: 'In the archive of an old newspaper, a reader jumps between a list of results and single articles all afternoon. Each time she goes back, the list loads again and starts at the top. By the end of this guide you will be able to say which of two very different caches is responsible for a certain Back, explain what Next.js loads in advance and what it does not, keep the place and the typed text of the reader, find out why the browser refuses to keep a page, and bring back old pages without showing old facts.',
    question: ['Make back/forward instant: router cache, prefetching and bfcache eligibility.'],
    ask: [
      'A reader goes from a list to an article and presses **Back**. What makes this instant in the App Router, and what breaks it?',
      'What does **`<Link>`** load in advance, when, and how long is it kept?',
      'What is the **bfcache**, and when does it help instead of the router cache?',
      'Name reasons why a browser **refuses** to keep a page, and say how you would find them.'
    ],
    plain: 'Going back should feel like turning back one page in a book. Who remembers the last page, when do they forget it, and how do I stop making them forget?',
    expects: [
      'That you keep **two caches** apart: one belongs to Next.js, the other to the browser.',
      'That you know that a link called "Back" is **not** a Back navigation.',
      'That you test prefetching with a **production build**, because it is off in development.',
      'That you know the current state of **`unload`** and **`no-store`**, and not the state of five years ago.',
      'That you think about **stale and private data** when an old page comes back.'
    ],
    words: [
      ['Soft navigation', 'The app swaps the content, and the document stays. This is what `<Link>` does.'],
      ['Full navigation', 'The browser throws the document away and loads a new one, for example when you go to another website.'],
      ['Router cache', 'A memory in the tab in which Next.js keeps visited and prefetched routes. The documentation now calls it the client cache.'],
      ['bfcache', 'Short for back/forward cache. The browser freezes a whole page and thaws it when you come back.'],
      ['RSC payload', 'The compact description of a page that the server sends for a soft navigation, instead of HTML.'],
      ['Prefetching', 'Loading a page before anybody clicks on it.'],
      ['Static route', 'A page that is prepared once and is the same for everybody.'],
      ['Dynamic route', 'A page that the server builds anew for each request.'],
      ['`loading.js`', 'A file with the picture that is shown while a dynamic page is loading.'],
      ['Activity', 'A React component that hides a part of the page without forgetting its state.'],
      ['`pagehide`, `pageshow`', 'Events that fire when a page is left and when it is shown, also after thawing.'],
      ['`persisted`', 'A field of these events. In `pageshow`, `true` means: this page comes from the bfcache.'],
      ['`no-store`', 'A header value that tells caches not to keep an answer at all.'],
      ['`notRestoredReasons`', 'A list in Chromium browsers that says why a page was not thawed.']
    ],
    prereqs: [['app-router-rendering', 'what the server does when you open a page'], ['rendering-modes', 'the difference between static and dynamic pages'], ['tame-third-party-scripts', 'why foreign code can change how your page behaves']],
    analogy: {
      title: 'the reading room',
      paras: [
        'Nora sits in the reading room of an archive. On her desk lies a folder with everything she has already looked at today. If she wants to see the last sheet again, she reaches into the **folder**, and has it in a second. That is the router cache. It works as long as she stays at her desk.',
        'At noon she goes across the street for a coffee. A good caretaker **leaves her desk exactly as it is**: the folder, the open book, the pencil on the line. When she returns, she reads on. That is the bfcache. But the caretaker clears the desk if a note says "nothing may be left lying here" or "tell me when she is gone for ever". Then she has to order everything again. So making Back instant means two things: use the folder while you are inside, and do not give the caretaker a reason to clear the desk.'
      ]
    },
    figures: [
      {
        id: 'two', viewBox: '0 0 720 268', title: 'Two caches for two kinds of navigation',
        desc: 'Left: inside the archive. The document stays, and Nora moves between the list and article 35. The router cache in the memory of the tab keeps both. Right: from the archive to the website of a library and back. The document is replaced. The bfcache of the browser keeps the whole frozen page, including the router cache inside it.',
        caption: 'Left the **app** remembers, right the **browser** remembers. A repair on one side does nothing for the other.',
        svg: `${T(178, 24, 'inside the archive', 'd-title d-mid')}${T(544, 24, 'to another website', 'd-title d-mid')}${L('M360 10 V258')}
          <rect class="f-none d-dash" x="12" y="40" width="332" height="100" rx="10"/>${T(178, 60, 'the same document', S + ' d-mid')}${B(28, 72, 112, 52, 'f-blue', 'list')}${B(216, 72, 112, 52, 'f-blue', 'article 35')}${A('M140 88 H208')}${A('M216 110 H148', '-good')}
          ${B(28, 172, 300, 56, 'f-green', ['router cache', 'd-bold'], ['belongs to Next.js, keeps routes', S])}${A('M84 172 V132', '-good')}${T(178, 252, 'gone after a reload', 'd-dim d-mid')}
          ${B(380, 72, 120, 52, 'f-blue', 'archive')}${B(588, 72, 120, 52, 'f-grey', 'library site')}${A('M500 88 H580')}${A('M588 110 H508', '-good')}${T(544, 60, 'the document is replaced', S + ' d-mid')}
          ${B(380, 172, 328, 56, 'f-purple', ['bfcache', 'd-bold'], ['belongs to the browser, keeps the whole page', S])}${A('M440 172 V132', '-good')}${T(544, 252, 'gone after some minutes', 'd-dim d-mid')}`
      },
      {
        id: 'backlink', viewBox: '0 0 720 250', title: 'The Back button and a link called "Back"',
        desc: 'Two timelines of the history. Above: the entries list and article 35. The Back button moves one step to the left, to the existing entry, with its place in the list, and without a request. Below: a link to the list adds a third entry. The server searches again for 1.2 seconds, and the list begins at the top.',
        caption: 'The Back button goes **to an old entry**. A link always makes **a new one**, whatever is written on it.',
        svg: `${T(12, 28, 'Back button', 'd-bold')}${B(150, 44, 150, 52, 'f-green', 'list', ['at result 35', S])}${B(340, 44, 150, 52, 'f-grey', 'article 35')}${A('M340 70 H308', '-good')}${T(516, 66, '0 requests', 'd-good')}${T(516, 86, 'the place is kept', 'd-good')}
          ${L('M12 122 H708')}${T(12, 154, 'link "Back to results"', 'd-bold')}${B(150, 170, 150, 52, 'f-grey', 'list', ['at result 35', S])}${B(340, 170, 150, 52, 'f-grey', 'article 35')}${B(530, 170, 150, 52, 'f-red', 'list', ['at the top', S])}${L('M300 196 H340')}${A('M490 196 H522', '-bad')}${T(605, 244, '1 request, 1.2 s', 'd-bad d-mid')}`
      },
      {
        id: 'prefetch', viewBox: '0 0 720 236', title: 'What is loaded before the click?',
        desc: 'A table with three rows. A static article is loaded completely and kept for five minutes, and the click costs nothing. A dynamic page with loading.js is loaded down to the loading picture, and the click shows this picture at once, then waits for the server. A dynamic page without loading.js is not loaded, and after the click nothing happens until the server answers.',
        caption: 'Without Partial Prefetching, **static or dynamic** decides how much is there before the click.',
        svg: `${T(330, 24, 'loaded in advance', 'd-dim d-mid')}${T(590, 24, 'after the click', 'd-dim d-mid')}${[['static', 'article from 1911', 'the whole page', 'kept for 5 minutes', 'there at once', 'no request', 'f-green'], ['dynamic', 'with loading.js', 'only the loading picture', 'the page itself is not kept', 'picture at once', 'then the server', 'f-yellow'], ['dynamic', 'without loading.js', 'nothing', '', 'nothing moves', 'until the server answers', 'f-red']].map(([a, b, c, d, e, f, k], i) => { const y = 38 + i * 66; return `${T(12, y + 24, a, 'd-bold')}${T(12, y + 43, b, S)}${B(200, y, 260, 54, k, ...(d ? [c, [d, S]] : [c]))}${B(476, y, 232, 54, k, e, [f, S])}`; }).join('')}`
      },
      {
        id: 'freeze', viewBox: '0 0 720 232', title: 'The life of a page in the bfcache',
        desc: 'A timeline from left to right. The page is running. The user leaves, and pagehide fires with persisted true. Then the page is frozen: timers stand still, nothing runs. The user comes back, and pageshow fires with persisted true. The page runs on with everything in its memory. Below: if the page is not eligible, it is destroyed, and coming back means loading everything again.',
        caption: 'Thawing starts **no code anew**. Only `pageshow` tells you that time has passed.',
        svg: `${B(12, 44, 140, 60, 'f-green', 'running', ['Nora reads', S])}${B(258, 44, 180, 60, 'f-cyan', 'frozen', ['timers stand still', S])}${B(568, 44, 140, 60, 'f-green', 'running on', ['same memory', S])}${A('M152 74 H250')}${A('M438 74 H560', '-good')}${T(201, 34, 'pagehide', 'd-mono d-mid')}${T(499, 34, 'pageshow', 'd-mono d-mid')}${T(499, 96, 'persisted', 'd-mono d-small d-mid')}${T(499, 112, 'is true', S + ' d-mid')}
          ${A('M82 104 V152', '-bad')}${T(96, 134, 'not eligible', 'd-bad')}${B(12, 160, 140, 56, 'f-red', 'destroyed')}${A('M152 188 H560', '-bad')}${T(356, 178, 'loads the document, the code and the data again', 'd-small d-text d-mid')}${B(568, 160, 140, 56, 'f-red', 'starts anew')}`
      },
      {
        id: 'order', viewBox: '0 0 720 230', title: 'Back is slow: where do I look?',
        desc: 'A decision tree. First question: was the document loaded anew? If no, it is a matter for the router: is it a link instead of Back, was the cache cleared, or is the state not in the URL? If yes, second question: did she come from another website? If yes, look at the bfcache test in the developer tools. If no, look for a plain a tag or a reload in your own app.',
        caption: 'The **network panel** answers the first question.',
        svg: `${B(230, 12, 260, 48, 'f-blue', 'Was a document loaded?')}${A('M230 36 H120 V84')}${A('M490 36 H600 V84')}${T(170, 28, 'no', 'd-bold d-mid')}${T(546, 28, 'yes', 'd-bold d-mid')}
          ${B(12, 92, 216, 118, 'f-green', ['router', 'd-bold'], ['a link instead of Back?', S], ['cache cleared on the way?', S], ['state not in the URL?', S])}${B(492, 92, 216, 48, 'f-blue', 'From another site?')}${A('M556 140 V162')}${T(546, 156, 'no', 'd-bold d-end')}${A('M660 140 V162')}${T(672, 156, 'yes', 'd-bold')}
          ${B(452, 168, 136, 48, 'f-orange', ['plain &lt;a&gt; or reload', 'd-small'])}${B(600, 168, 108, 48, 'f-purple', ['bfcache test', 'd-small'])}`
      }
    ],
    steppers: [{
      id: 'afternoon', viewBox: '0 0 720 182', title: 'An afternoon with "mill fire"',
      desc: 'Seven frames with three boxes: what Nora sees, the memory of the tab, and the server. She searches, the server works for 1.2 seconds. The list is kept in the router cache. She opens article 35, which takes 0.3 seconds. The Back button takes the list from memory, at the same place. A link called Back to results starts a new search. She goes to the website of a library, and the tab is frozen or destroyed. Coming back, the frozen page appears with its whole memory.',
      svg: `<g class="step-frame" data-caption="Step 1: Nora searches for &quot;mill fire&quot;. The server searches through 112 years of newspapers. This takes 1.2 seconds, and nobody can avoid it the first time.">${fr(['f-blue', ['searches']], ['f-grey', [['still empty', S]]], ['f-orange', ['searches', ['1.2 s', 'd-bold']]], 'the first time costs something', 'd-dim', A('M100 130 V146 H620 V138'))}</g>
        <g class="step-frame" data-caption="Step 2: the list is there, with 40 results. The router has put it into its cache. Nora types &quot;1911&quot; into the filter field and scrolls down to result 35.">${fr(['f-blue', ['list, 40 results', ['at result 35', S]]], ['f-green', ['list', ['router cache', S]]], ['f-grey', [['rests', S]]], 'scrolled down 1,800 pixels')}</g>
        <g class="step-frame" data-caption="Step 3: she opens article 35. This is a soft navigation: the document stays, and only the content is swapped. The list disappears from the screen, but not from the cache.">${fr(['f-blue', ['article 35']], ['f-green', ['list', 'article 35', ['router cache', S]]], ['f-orange', ['sends article 35', ['0.3 s', 'd-bold']]], 'the document stays', 'd-dim', A('M532 84 H472'))}</g>
        <g class="step-frame" data-caption="Step 4: she presses the Back button of the browser. The router takes the list from its cache and scrolls to result 35. The server hears nothing about it.">${fr(['f-green', ['list, 40 results', ['at result 35', S]]], ['f-green', ['list', 'article 35', ['router cache', S]]], ['f-grey', [['hears nothing', S]]], '0 requests, there at once', 'd-good', A('M256 84 H196', '-good'))}</g>
        <g class="step-frame" data-caption="Step 5: next time she uses the link &quot;Back to results&quot; in the article. For the router this is a new visit to the search page. So the server searches again, and the list begins at the top.">${fr(['f-red', ['list, 40 results', ['at the top', S]]], ['f-yellow', ['list (new)', ['the old one is not used', S]]], ['f-orange', ['searches again', ['1.2 s', 'd-bold']]], 'a link makes a new entry', 'd-bad', A('M532 84 H472', '-bad'))}</g>
        <g class="step-frame" data-caption="Step 6: in article 12 there is a link to the scanned page on the website of a library. The document of the archive is left. Now the router cannot help any more. Either the browser freezes the page as a whole, or it throws it away.">${fr(['f-grey', ['library site']], ['f-cyan', ['frozen page', ['with its router cache', S]]], ['f-grey', [['rests', S]]], 'now the browser decides', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: she presses Back. The page was eligible, so the browser thaws it. Everything is there again: the article, the list in the router cache, and even running timers go on.">${fr(['f-green', ['article 12', ['as she left it', S]]], ['f-green', ['the whole memory', ['thawed', S]]], ['f-grey', [['hears nothing', S]]], 'pageshow with persisted: true', 'd-mono d-good', A('M256 84 H196', '-good'))}</g>`
    }],
    bigPicture: [
      'When people say "the Back button is slow", they mean one of two completely different things. Either they moved **inside** your app, or they left it and came back. For each case there is a cache of its own, with its own rules.',
      { figure: 'two' },
      'Next.js even has a value called `bfcacheId` that has nothing to do with the bfcache of the browser. So before you change anything, find out which of the two caches you are dealing with. Prefetching is the third part of the topic. It makes the **first** visit fast.'
    ],
    stepsIntro: ['The archive is `kestrel.example`, with every edition of the Kestrel Times from 1887 to 1999. It is built with the App Router. A search takes 1.2 seconds, and an article 0.3 seconds. Nora writes a book about a mill fire and opens twelve articles from one list of 40 results. The behaviour described here was tried out with small test pages in Next.js 16.5.3 and Chrome 159.'],
    steps: [
      {
        title: 'ask which kind of Back it is',
        body: [
          { figure: 'order' },
          'Open the network panel, tick "Preserve log", and repeat what Nora does. If a request of the type **document** appears, the page was loaded anew. If only small requests with `_rsc` in the address appear, or none at all, the router was at work.',
          { table: { title: 'Two caches, side by side', head: ['Question', 'Router cache', 'bfcache'], rows: [['Who owns it?', 'Next.js, in the memory of the tab', 'The browser'], ['When does it help?', 'Soft navigation inside the app', 'After a full navigation, for Back and Forward'], ['What is kept?', 'The payload of routes', 'The whole page with DOM, scripts and state'], ['What ends it?', 'A reload, `router.refresh()`, some Server Actions', 'Time, lack of memory, a reason to refuse'], ['How do you see it?', 'No request with `_rsc`', '`pageshow` with `persisted: true`']], note: 'If a page comes out of the bfcache, its router cache comes with it, because that is part of its memory.' } }
        ]
      },
      {
        title: 'use the Back that already works',
        body: [
          { stepper: 'afternoon' },
          'For the Back button there is nothing to build. The router keeps the routes you have visited, also dynamic ones, and it scrolls to the old place. In our test the list was back after about 12 milliseconds, without a single request.',
          'The archive was slow because of the helpful link "Back to results". It leads to the right address, but it is a **new** visit. A dynamic page is not reused for a new visit: since Next.js 15, it counts as stale at once.',
          { figure: 'backlink' },
          'For twelve articles that made twelve searches: more than 14 seconds of waiting, and twelve times scrolling to the right place. The repair is a link that looks at the history. If the list is directly before the article, it goes back. Otherwise it stays a normal link.'
        ]
      },
      {
        title: 'do not empty the cache by accident',
        body: [
          'The router cache is in the memory of the tab. A reload empties it. A plain `<a href="/article/35">` also loads a new document, and the new page starts with an empty router cache. In our test the old list still came back quickly, but only because the **browser** had frozen it.',
          'Some calls clear it on purpose: `router.refresh()`, and in a Server Action `revalidatePath`, `updateTag`, or setting a cookie. This is right if the data have changed. It is wrong in an effect, "to be on the safe side".',
          { callout: { kind: 'version', paras: ['With `experimental.staleTimes.dynamic` you can also let dynamic pages be reused for **new** visits, for example for 30 seconds. The default was 30 before version 15 and is 0 now. Back and Forward are not affected.'] } }
        ]
      },
      {
        title: 'keep what the reader has typed',
        body: [
          'Nora also typed "1911" into the filter field above the list. After Back the list was there, the place was right, and the field was **empty**. The router had kept the page, but React had removed the component and with it the state.',
          'The best place for a filter is the **URL**: `/search?q=mill+fire&year=1911`. Then it survives Back, a reload, and even sending the link to a friend. Change it with `router.replace`, so that not every letter makes a new entry in the history.',
          'For things that do not belong in a URL, such as an opened row or a draft, there is Cache Components. With `cacheComponents: true` Next.js no longer removes the last pages. It hides them with `<Activity>`, and their state stays. In our test the text was still there after Back. It keeps only a few pages, so do not rely on it for anything important.',
          { callout: { kind: 'warn', paras: ['With `<Activity>` the state also survives a new visit through a link. A half-finished form or an open menu is then suddenly there again. Decide for each of them whether this is wanted.'] } }
        ]
      },
      {
        title: 'make the first visit fast with prefetching',
        body: [
          'No cache helps with article 36, because nobody has opened it yet. For this there is prefetching. As soon as a `<Link>` comes into view, Next.js loads the target in the background. This happens **only in production**.',
          { figure: 'prefetch' },
          'An article from 1911 no longer changes. So make it static, and the click costs nothing. The search stays dynamic. There, a `loading.js` at least makes sure that something moves at once.',
          'But 40 results in view means up to 40 pages in advance, and Nora reads twelve. For long lists, wait with the prefetch until the pointer is over the link.',
          { callout: { kind: 'version', paras: ['With `partialPrefetching: true`, which needs Cache Components and is the default in new projects, a link loads only the common shell of a route, once for all 40 links. In our test, scrolling the list then caused no further requests, against 19 before. With `prefetch={true}` you also load the cached content for one certain address.'] } }
        ]
      },
      {
        title: 'give the browser no reason to throw the page away',
        body: [
          'Now to the trips to the library site. Here only the bfcache helps. It works by itself, as long as nothing speaks against it.',
          { figure: 'freeze' },
          { table: { title: 'What speaks against it?', head: ['Reason', 'Chrome', 'Other browsers', 'Repair'], rows: [['Listener for `unload`', 'No longer runs since version 155, so it does not block', 'Firefox refuses the page, Safari mostly ignores the listener', '`pagehide`'], ['`Cache-Control: no-store`', 'Allowed since 2025, with exceptions', 'May refuse the page', '`no-cache`, if nothing on the page is private'], ['Open WebSocket', 'Allowed since 149, but not together with `no-store`', 'Safari allows it, others refuse', 'Close in `pagehide`'], ['Open IndexedDB connection', 'Allowed in our simple test', 'Some refuse', 'Close in `pagehide`']], note: 'These rules change every year, so test. Chrome on iPhones behaves like Safari.' } },
          'The second row is the important one for Next.js. It sends **dynamic** pages with `private, no-cache, no-store`. Chrome would forgive that alone. But it refuses if such a page also loads data that are marked `no-store`, and this is exactly what the router does with each dynamic soft navigation. In our test, Chrome refused the article for this reason.',
          'The articles and the search are public, so `no-store` is not needed here. In `next.config.js` we send `private, no-cache` for them instead. After that Chrome thawed the page in the same test. For a page with an account on it, we would leave the header as it is.'
        ]
      },
      {
        title: 'refresh what must not be old, and measure',
        body: [
          'A thawed page shows the moment in which it was left. For an article from 1911 this is perfect. For a login it is not. So listen for `pageshow`, and if `persisted` is true, check only what may have changed: is she still logged in, how many copies has she ordered?',
          'Leave the list itself alone. If it is sorted anew when she returns, the article she was looking for is gone from its place.',
          'Then measure in the field. Count how many Back navigations were thawed and how many were loaded anew. In Chromium browsers `notRestoredReasons` also tells you why. One hundred per cent is impossible, because browsers clear the memory after some minutes, and because people close tabs. What matters is a sudden drop.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order for the wall' },
      { ordered: ['Inside the app or outside? Look for a document request.', 'Inside: a real Back instead of a new link.', 'State that must survive: into the URL.', 'First visit: static where possible, `loading.js` where not.', 'Outside: no `unload`, and `no-store` only for private pages.', 'After thawing: check only what may be old.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: how to notice a loss, how to deal with foreign code, what privacy demands, and what loading in advance costs.',
    staffPoints: [
      { title: 'Treat the hit rate like any other number', body: [
        'The bfcache can be lost without any error. Somebody adds a header, and all Back navigations take a second longer. No test fails.',
        'So record the share of thawed pages for each type of page, and set an alarm for a drop. In addition, run the bfcache test of Lighthouse for the three most important pages in the pipeline.'
      ] },
      { title: 'Foreign code decides as well', body: [
        'Your own code is quickly searched for `unload`. But an old statistics script or a chat window can add such a listener too. A frame inside the page can also block the whole page.',
        { callout: { kind: 'version', paras: ['The header `Permissions-Policy: unload=()` forbids `unload` for the page and everything in it. But only Chromium browsers understand it, and there `unload` has been switched off by default since Chrome 155 (October 2026). For Firefox only one thing helps: get rid of the listener. So put it into the contract with each supplier.'] } }
      ] },
      { title: 'Going back after a logout', body: [
        'In a library, two people share a computer. Nora logs out, and the next one presses Back. If the browser thaws her orders, that is a leak.',
        { callout: { kind: 'warn', paras: ['For pages with personal data I would keep `no-store`. Chrome then throws the page away as soon as a cookie changes, which is what happens at logout. In addition I check the login in `pageshow` and load the page anew if it is gone.'] } }
      ] },
      { title: 'Loading in advance is paid for by somebody', body: [
        'Each prefetch costs data on the phone of the reader, and for pages that are not ready yet, computing time on your server.',
        'So look at the ratio: how many of these pages were opened? If it is one in twenty, change to loading on hover. And no page may do anything as a side effect of being rendered, such as counting a visit, because it is also rendered when nobody comes.'
      ] }
    ],
    walks: [
      { label: 'back-to-results.jsx: a link that knows the history', lang: 'jsx',
        code: `// components/back-to-results.jsx: goes back if possible, otherwise it is a link
'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function BackToResults({ href }) {
  const router = useRouter();

  function goBack(event) {
    const { navigation } = window;
    const index = navigation?.currentEntry?.index ?? 0;
    const before = navigation?.entries()[index - 1];
    if (before?.url !== new URL(href, location.href).href) return;

    event.preventDefault();
    router.back();
  }

  return <Link href={href} onClick={goBack}>Back to results</Link>;
}`,
        notes: [
          '`navigation` is the Navigation API. It has been in all large browsers since January 2026. Unlike `history`, it knows the address of the entry before this one.',
          'If this is exactly the list, `preventDefault` stops the link, and `router.back()` does what the Back button does. In our test it caused no request.',
          'In all other cases the link works as always, for example in older browsers without `navigation`, or for readers who come from an email.',
          'It remains a real link. So it can be opened in a new tab, and it works before the JavaScript is ready.'
        ] },
      { label: 'result-link.jsx: load in advance only what is likely', lang: 'jsx',
        code: `// components/result-link.jsx: prefetch when the reader points at it
'use client';
import Link from 'next/link';
import { useState } from 'react';

export function ResultLink({ id, children }) {
  const [likely, setLikely] = useState(false);

  return (
    <Link
      href={\`/article/\${id}\`}
      prefetch={likely ? null : false}
      onMouseEnter={() => setLikely(true)}
      onFocus={() => setLikely(true)}
    >
      {children}
    </Link>
  );
}`,
        notes: [
          '`prefetch={false}` means: load nothing in advance, neither when the link comes into view nor on hover.',
          '`null` is the normal behaviour. As soon as the reader points at the link, it is switched on.',
          '`onFocus` does the same for people who use the keyboard.',
          'With Partial Prefetching, write `likely ? true : \'auto\'` instead. There the shell is loaded only once for all links, and `false` would take that away as well.'
        ] },
      { label: 'thaw-watch.jsx: refresh and measure', lang: 'jsx',
        code: `// components/thaw-watch.jsx: put it once into the root layout
'use client';
import { useEffect } from 'react';
import { checkLogin } from '@/lib/check-login';

function report(data) {
  navigator.sendBeacon('/api/vitals', JSON.stringify(data));
}

export function ThawWatch() {
  useEffect(() => {
    const [nav] = performance.getEntriesByType('navigation');
    if (nav?.type === 'back_forward') {
      const reasons = nav.notRestoredReasons?.reasons?.map(r => r.reason);
      report({ thawed: false, reasons: reasons ?? ['unknown'] });
    }
  }, []);

  useEffect(() => {
    function onShow(event) {
      if (!event.persisted) return;
      report({ thawed: true });
      checkLogin();
    }
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  return null;
}`,
        notes: [
          'The first effect runs when a page is really loaded. If the type is `back_forward`, it was a Back that was **not** thawed. So we send the reasons.',
          'The second one listens for thawing. No effect runs again then, because nothing is mounted anew. Only the event arrives.',
          '`checkLogin` is your own function. It asks the server whether Nora is still logged in, and loads the page anew if she is not.',
          'Typical reasons in Chrome are `response-cache-control-no-store` and `unload-listener`. The value `masked` means that the browser does not want to say it exactly.'
        ] },
      { label: 'next.config.js: public pages may be kept', lang: 'js',
        code: `// next.config.js: without no-store, but only where nothing is private
const mayBeKept = [{ key: 'Cache-Control', value: 'private, no-cache' }];

module.exports = {
  async headers() {
    return [
      { source: '/search', headers: mayBeKept },
      { source: '/article/:id', headers: mayBeKept },
      {
        source: '/:path*',
        headers: [{ key: 'Permissions-Policy', value: 'unload=()' }]
      }
    ];
  }
};`,
        notes: [
          'Without this rule, a dynamic page has `private, no-cache, no-store, max-age=0, must-revalidate`. The rule also applies to the small requests of the router.',
          '`no-cache` sounds stricter than it is. It means: you may keep it, but ask before you use it again. It does not speak against the bfcache.',
          '`private` keeps a CDN from storing the page for others.',
          'The page `/account` is missing here on purpose. It keeps the strict header.',
          'The last rule matters only for Chromium browsers before version 155. It does no harm, but it is no replacement for tidying up.'
        ] }
    ],
    demos: [
      {
        title: 'Nora\'s tab',
        intro: 'A small router with a real history and a real cache. Type something into the filter, scroll down, open an article, and try the three ways back. The waiting times are those of the archive.',
        markup: `<div class="demo-controls"><label>Router <select class="ba-model"><option value="old">without Cache Components</option><option value="cc">with Cache Components</option></select></label><button type="button" class="ba-back">Back button</button><button type="button" class="ba-fwd">Forward button</button><button type="button" class="ba-link">Link "Back to results"</button><button type="button" class="ba-reload">Reload the page</button></div>
          <div class="demo-stage"><p class="ba-url"></p><div class="ba-screen"></div></div><p class="demo-readout ba-read" aria-live="polite"></p>`,
        css: '.ba-url{font-family:ui-monospace,Menlo,monospace;font-size:.85rem;margin:0 0 8px}.ba-screen{min-height:220px}.ba-list{height:170px;overflow-y:auto;border:1px solid var(--line);border-radius:8px;padding:0 8px;margin-top:8px;position:relative}.ba-list button{display:block;width:100%;height:38px;margin:4px 0;text-align:left;background:transparent;color:inherit;border:1px solid var(--line);font-weight:400}',
        js(root, G) {
          const $ = s => root.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms));
          let entries, pos, cached, asked, waited, busy = false, note = '';
          const cc = () => $('.ba-model').value === 'cc';
          const here = () => entries[pos];
          function buttons() { const list = here().page === 'list'; $('.ba-back').disabled = busy || pos === 0; $('.ba-fwd').disabled = busy || pos === entries.length - 1; $('.ba-link').disabled = $('.ba-reload').disabled = busy || list; }
          function draw() {
            const e = here(); G.put($('.ba-url'), 'kestrel.example' + (e.page === 'list' ? '/search?q=mill+fire' : '/article/' + e.page) + '   (entry ' + (pos + 1) + ' of ' + entries.length + ')');
            if (e.page !== 'list') { G.put($('.ba-screen'), G.el('h4', {}, 'Article ' + e.page), G.el('p', {}, 'Kestrel Times, 1911. The fire at the mill was seen from the harbour.')); buttons(); return; }
            const input = G.el('input', { type: 'text', class: 'ba-note', value: note }); input.addEventListener('input', () => { note = input.value; });
            const box = G.el('div', { class: 'ba-list', tabindex: '0', role: 'group', 'aria-label': '40 results' });
            for (let i = 1; i <= 40; i++) { const b = G.el('button', { type: 'button' }, 'Result ' + i); b.addEventListener('click', () => open(i)); box.append(b); }
            box.addEventListener('scroll', () => { e.scroll = box.scrollTop; });
            G.put($('.ba-screen'), G.el('label', {}, 'Filter ', input), box); box.scrollTop = e.scroll; buttons();
          }
          function say(text) { G.put($('.ba-read'), text + ' Asked the server ' + asked + (asked === 1 ? ' time' : ' times') + ', waited ' + (waited / 1000).toFixed(1) + ' s in total.'); }
          async function show(text) {
            const e = here(), kept = cached.has(e);
            if (!kept) { const ms = e.page === 'list' ? 1200 : 300; busy = true; buttons(); asked++; waited += ms; G.put($('.ba-read'), 'Waiting for the server …'); await wait(ms); busy = false; cached.add(e); }
            draw(); say(text(kept));
          }
          function leave() { if (!cc()) note = ''; }
          function push(page, text) { leave(); entries = entries.slice(0, pos + 1); entries.push({ page, scroll: 0 }); pos++; return show(text); }
          const open = i => { if (!busy) push(i, () => 'A soft navigation to article ' + i + '.'); };
          const step = d => { leave(); pos += d; show(kept => kept ? 'From the router cache, at the old place.' : 'The router cache was empty, so the page had to be loaded.'); };
          $('.ba-back').addEventListener('click', () => step(-1)); $('.ba-fwd').addEventListener('click', () => step(1));
          $('.ba-link').addEventListener('click', () => push('list', () => 'A new entry: the list was searched again and begins at the top.'));
          $('.ba-reload').addEventListener('click', () => { cached = new Set(); entries.forEach(e => { e.scroll = 0; }); note = ''; show(() => 'Reloaded. The router cache now holds only this page.'); });
          function start() { note = ''; entries = [{ page: 'list', scroll: 0 }]; pos = 0; cached = new Set(entries); asked = 1; waited = 1200; draw(); say('The first search is done.'); }
          $('.ba-model').addEventListener('change', start); start();
        },
        read: 'Compare the Back button with the link: same address, different result. Then change the router and look at the filter field. With Cache Components the text stays, and it stays even if you use the link.'
      },
      {
        title: 'Will this page be thawed?',
        intro: 'Nora goes from an article to the library site and presses Back. Choose her browser and the properties of the page.',
        markup: `<div class="demo-controls"><label>Browser <select class="bf-browser"><option value="firefox">Firefox</option><option value="chrome">Chrome 155 or later</option><option value="safari">Safari</option></select></label><label><span><input type="checkbox" class="bf-unload" checked> old script listens for unload</span></label><label><span><input type="checkbox" class="bf-store" checked> page has no-store</span></label><label><span><input type="checkbox" class="bf-data" checked> its data have no-store too</span></label><label><span><input type="checkbox" class="bf-ws"> a web socket is open</span></label><label><span><input type="checkbox" class="bf-cookie"> a cookie changes meanwhile</span></label></div>
          <div class="demo-stage"><ul class="bf-why"></ul></div><p class="demo-readout bf-read" aria-live="polite"></p>`,
        css: '.bf-why{margin:0;padding-left:1.2em}.bf-why .is-no{color:#f87171}.bf-why .is-maybe{color:#fbbf24}.bf-why .is-yes{color:#4ade80}:root[data-theme="light"] .bf-why .is-no{color:#b91c1c}:root[data-theme="light"] .bf-why .is-maybe{color:#92400e}:root[data-theme="light"] .bf-why .is-yes{color:#166534}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = k => $('.bf-' + k).checked;
          function check() {
            const b = $('.bf-browser').value, chrome = b === 'chrome', fox = b === 'firefox', out = [], add = (k, t) => out.push([k, t]);
            if (on('unload')) add(fox ? 'no' : 'yes', chrome ? 'unload: the listener never runs, so it does not block. But its data are never sent either.' : fox ? 'unload: Firefox refuses such a page.' : 'unload: Safari tries to keep the page anyway and does not run the listener.');
            if (on('store') && !chrome) add('maybe', 'no-store on the page: this browser may refuse it. Test it.');
            if (on('store') && chrome) add('yes', 'no-store on the page: allowed on its own, but kept for 3 minutes at most.');
            if (on('data')) add(chrome && on('store') ? 'no' : 'yes', chrome && on('store') ? 'no-store on the data: together with no-store on the page, Chrome refuses.' : 'no-store on the data alone is no reason to refuse.');
            if (on('ws')) add(fox || (chrome && on('store')) ? 'no' : 'yes', fox ? 'Web socket: Firefox refuses while it is open.' : chrome && on('store') ? 'Web socket: Chrome refuses it together with no-store.' : 'Web socket: allowed. The connection may be closed when she returns.');
            if (on('cookie')) add(chrome && on('store') ? 'no' : 'yes', chrome && on('store') ? 'Cookie: Chrome throws a no-store page away if a cookie changes. This protects after a logout.' : 'Cookie: not looked at. So check the login yourself in pageshow.');
            G.put($('.bf-why'), ...(out.length ? out : [['yes', 'Nothing speaks against it.']]).map(([k, t]) => G.el('li', { class: 'is-' + k }, t)));
            const no = out.filter(o => o[0] === 'no').length, maybe = out.some(o => o[0] === 'maybe');
            G.put($('.bf-read'), no ? 'Loaded anew. ' + no + (no === 1 ? ' reason' : ' reasons') + ' to refuse.' : maybe ? 'Not certain. This depends on the browser and its version.' : 'Thawed. The page is there at once, with its router cache.');
          }
          root.querySelectorAll('select,input').forEach(x => x.addEventListener('change', check)); check();
        },
        read: 'Switch to Chrome and remove the two marks for no-store one after the other. One of them is enough. The rows for Chrome come from our test, those for Firefox and Safari from the documentation of the Chrome team.'
      }
    ],
    mistakes: [
      { wrong: 'Next.js has a cache for Back, so the bfcache does not matter to me.', right: 'The router cache lives inside the document. When the reader goes to another website, only the bfcache can save it.' },
      { wrong: 'My link says "Back", so it goes back.', right: 'A link makes a new visit. For a dynamic page this means a new request and the top of the list. Use `router.back()` if the list is directly before it.' },
      { wrong: 'Prefetching does not work, I do not see any requests.', right: 'It runs only in production. Test with `next build` and `next start`.' },
      { wrong: '`unload` is fine, it worked for years.', right: 'Chrome no longer runs it by default, Safari mostly does not either, and Firefox then refuses to keep the page. Use `pagehide` or `visibilitychange`.' },
      { wrong: '`no-store` always forbids the bfcache.', right: 'That was true for a long time. Chrome now keeps such pages under conditions. Other browsers may still refuse, so use `no-store` only for private pages.' },
      { wrong: 'After Back, my effect loads the fresh data.', right: 'After thawing, no effect runs again. Only `pageshow` with `persisted: true` tells you about it.' },
      { wrong: 'The test in the developer tools is green, so we are done.', right: 'It tests one page on one computer. Measure the share of thawed pages in the field, and look at it after each release.' }
    ],
    say: [
      'First I would ask which Back we mean. Inside the app it is a soft navigation, and the router cache of Next.js is responsible. If the reader comes from another website, the document was replaced, and only the bfcache of the browser can help. I see the difference in the network panel: is there a document request or not?',
      'Inside the app, Back works by itself. The router keeps visited routes, also dynamic ones, and restores the place. Typical mistakes are a link called "Back", which is a new visit, plain a tags, and router.refresh in an effect. State that should survive belongs in the URL, or it is kept with Cache Components, which hide the page with Activity.',
      'For the first visit there is prefetching, in production only. Static routes are loaded in full and kept for five minutes. Of dynamic routes, only the part down to loading.js is loaded. With Partial Prefetching it is one shell per route. For long lists I prefetch on hover.',
      'For the bfcache I remove reasons to refuse: no unload listener, no-store only on private pages, close connections in pagehide. After thawing I check login and counters in pageshow. And I measure the share of thawed pages and collect notRestoredReasons, so that we notice if a release breaks it.'
    ],
    follow: [
      ['Why does Next.js not reuse dynamic pages for new visits as well?', 'Because it cannot know how old they may be. Before version 15 it reused them for 30 seconds, and many teams were surprised by old data. Now a new visit asks the server, and only Back and Forward use the old page, because people expect the same picture there. You can change this with `staleTimes`, or for each piece of data with `cacheLife`, which I prefer.'],
      ['Is a thawed page not dangerous if prices have changed?', 'It shows what the person saw some minutes ago, just as if the tab had stayed open. I refresh the few critical values in `pageshow`, and the server checks the price again when somebody orders. Switching off the bfcache would not protect an open tab either.'],
      ['How do you find out which script uses `unload`?', 'In Chrome the developer tools have a test for the back/forward cache, under Application. It lists the reasons and calls some of them "actionable". Since Chrome no longer runs them, I also test in Firefox, because it still refuses the page.'],
      ['What about a single-page app without Next.js?', 'The division is the same. For soft navigation your own router has to remember the data and the place. The bfcache works for the app as a whole: whoever leaves it and returns finds it in the state in which they left it.'],
      ['Does going from the old Pages Router to the App Router count as soft?', 'No. If a route is served by the other router, it is a full navigation, and links do not prefetch across this border. During a migration, readers cross it often. So I would move pages that belong together at the same time, here list and article. And I keep both sides eligible for the bfcache, because only it helps at the border.']
    ],
    quiz: [
      ['Nora goes from the list to an article, reloads it, and presses Back. Where does the list come from?', 'From the server. The reload emptied the router cache, and Back is a soft navigation here, so the bfcache is not asked either.'],
      ['A page is static. How much of it is loaded when its link comes into view?', 'All of it, in production and with the normal settings. The payload is kept for five minutes. With Partial Prefetching it is only the shell.'],
      ['Back from another website takes 1.5 seconds, but Back inside the app is instant. Which cache do you look at?', 'The bfcache. Run the test in the developer tools and look for `unload`, `no-store` and open connections.'],
      ['`pageshow` fires, and `persisted` is `false`. What do you know?', 'The page was loaded normally. If the navigation type is also `back_forward`, a chance was missed, and in Chromium you can ask why.'],
      ['The list comes back at once, but the filter is empty. Is the cache broken?', 'No, it kept the page but not the state of the component. Put the filter into the URL, or keep the state with Cache Components.'],
      ['A colleague sets `no-store` on all pages, "to be safe". What does it cost?', 'Browsers other than Chrome may no longer keep the pages, and Chrome only with exceptions. For public pages `no-cache` is enough.'],
      ['A page counts its visitors while it is rendered on the server. Why are the numbers too high?', 'It is also rendered when it is prefetched. Count in an effect or in a Server Action, when somebody is really there.']
    ],
    takeaways: [
      'Inside the app the router cache helps, after leaving it only the bfcache does.',
      'The Back button goes to an old entry, a link always makes a new one.',
      'The router reuses dynamic pages for Back and Forward, but not for new visits.',
      'Prefetching makes first visits fast and runs only in production.',
      'State that must survive Back belongs in the URL.',
      'Use `pagehide`, never `unload`, and `no-store` only for private pages.',
      'After thawing no effect runs again: listen for `pageshow` with `persisted: true`.',
      'Measure the share of thawed pages, because it is lost without any error.'
    ],
    related: ['gssp-to-app-router', 'tame-third-party-scripts', 'core-web-vitals-lcp-inp-cls', 'react-19-2-activity-compiler', 'lcp-38s-nextjs-pdp'],
    staff: [
      'Record the share of thawed pages per type of page, and set an alarm for a sudden drop.',
      'Forbid `unload` in contracts with suppliers, because the header works only in Chromium browsers.',
      'Keep `no-store` for personal pages, and check the login after thawing.',
      'Compare prefetched pages with opened pages, and change to hover if most were in vain.'
    ],
    sources: [
      ['web.dev: Back/forward cache', 'https://web.dev/articles/bfcache'],
      ['Chrome for Developers: Deprecating the unload event', 'https://developer.chrome.com/docs/web-platform/deprecating-unload'],
      ['Chrome for Developers: Enabling bfcache for Cache-Control: no-store', 'https://developer.chrome.com/docs/web-platform/bfcache-ccns'],
      ['Next.js Docs: Prefetching', 'https://nextjs.org/docs/app/guides/prefetching'],
      ['Next.js Docs: staleTimes', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/staleTimes'],
      ['Next.js Docs: Preserving UI state', 'https://nextjs.org/docs/app/guides/preserving-ui-state'],
      ['MDN: Monitoring bfcache blocking reasons', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Monitoring_bfcache_blocking_reasons']
    ],
    portal: {
      good: [
        'Two caches: the router cache serves soft Back/Forward inside the app (also for dynamic routes), the bfcache of the browser serves full navigations. `<Link>` prefetching only helps the first visit, in production.',
        'Keep pages eligible: no `unload`, `no-store` only for private pages, close connections in `pagehide`. Refresh sensitive data in `pageshow` when `persisted` is true, and measure `notRestoredReasons`.'
      ],
      code: { lang: 'js', tags: ['nextjs', 'navigation', 'performance'], src: "window.addEventListener('pageshow', event => {\n  if (!event.persisted) return;   // a normal load\n  checkLogin();                   // thawed: only what may be old\n});" }
    }
  });
})();
