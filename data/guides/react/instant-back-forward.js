(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('instant-back-forward', {
    schema: 3,
    id: 'instant-back-forward',
    track: 'react',
    order: 34,
    level: 'Hard',
    title: 'Make back/forward instant: router cache, prefetching and bfcache eligibility',
    concepts: ['react', 'nextjs', 'navigation', 'caching', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can say which of two caches makes "Back" instant, what breaks them, and how you keep both working.',
    ask: ['Back **within** our app, or back from **another** website?', 'Next.js with the App Router, or an app without it?', 'What must be right after going back: scroll position, filters, typed text?', 'Which data must never be old, for example a balance?'],
    plain: 'Someone opens an article from a list, reads it, and presses Back. They expect the list at once, exactly where they were. Instead they see a loading wheel, and then the list from the top. How do you make "Back" instant?',
    start: {
      know: 'You know links, and that in Next.js `<Link>` changes the page without loading everything again.',
      need: 'There are **two** kinds of "Back" and for each its own memory. Within the app the router remembers, otherwise the **browser**. First find out which one it is about, because the repairs have nothing to do with each other.'
    },
    words: [
      ['Soft navigation', 'A change of page inside the app. The document stays.'], ['Full navigation', 'The browser loads a whole new document.'], ['Router cache', 'Next.js remembers visited pages in the browser.'], ['bfcache', 'The browser freezes the whole page and thaws it on Back.'], ['Prefetching', 'Load a page before someone clicks.'], ['pagehide', 'Event: the page is left or frozen.'], ['pageshow', 'Event: the page is shown, also after thawing.'], ['persisted', 'In `pageshow`: true if it was thawed.'], ['unload', 'An old event. Prevents freezing.'], ['no-store', 'Header: do not keep this page.'],
      ['Speculation Rules', 'A list in the page. It tells the browser which pages it may fetch or draw before the click.']
    ],
    big: [
      { figure: 'two' },
      { ordered: ['Which Back is it?', 'Within the app: do not break what works.', 'Keep what someone has set.', 'The first click: load in advance.', 'From outside: let the browser freeze the page.', 'After thawing: refresh what must not be old.'] }
    ],
    lesson: [
      {
        title: 'Which Back is it?',
        body: [
          { word: ['Soft navigation', 'A click on `<Link>`: Next.js fetches only the new content and exchanges it. The document, your state and your scripts stay.'] },
          { word: ['Full navigation', 'A link to another website, or an ordinary `<a href>`: the browser throws away the document and loads another one.'] },
          { lines: { title: 'How to tell them apart', lang: 'text', rows: [
            ['Network tab, press Back', 'Look at which kind of request appears.'],
            ['a line of the type "document"', 'Full navigation. Responsible: the bfcache of the browser.'],
            ['no "document"', 'Soft. Responsible: the router cache of Next.js.']
          ] } },
          { demo: 0 },
          { think: { q: 'Someone clicks on a payment page and comes back. Which memory helps?', a: 'The bfcache. The router cache lived in the old document, and that one was gone in the meantime.' } }
        ]
      },
      {
        title: 'Within the app: it already works',
        body: [
          { word: ['Router cache', 'Next.js keeps the pages you have visited. With Back it shows them at once and puts the scroll position back. This works by itself.'] },
          'If it does not, someone has broken it. The usual ways:',
          { table: { title: 'What breaks it', head: ['In the code', 'Effect'], rows: [
            ['`<Link href="/list">Back</Link>`', 'a **new** visit, begins at the top'],
            ['`<a href="/list">`', 'loads everything again'],
            ['`router.refresh()` in an effect', 'throws the cache away'],
            ['list only in the state, loaded in an effect', 'empty at first, so no position']
          ] } },
          'The first one is the most frequent. It says "Back", but it is a link forward. Better:',
          { lines: { title: 'BackButton.jsx', lang: 'jsx', rows: [
            ['\'use client\';', 'A click handler needs the browser.'],
            ['import { useRouter } from \'next/navigation\';', 'The router of Next.js.'],
            ['export function BackButton({ fallback }) {', '`fallback` is the address to go to if there is no way back.'],
            ['  const router = useRouter();', 'Get the router, so that we can change the page from code.'],
            ['  const back = () => {', 'Runs on a click.'],
            ['    if (window.navigation?.canGoBack) router.back();', 'There is a page of our own website before this one: go back. `?.` helps in browsers that do not know `navigation`.'],
            ['    else router.push(fallback);', 'Otherwise the visitor came directly, for example from a mail. Then open the list.'],
            ['  };', ''],
            ['  return <button onClick={back}>Back</button>;', 'A normal button.'],
            ['}', '']
          ] } },
          { think: { q: 'Why does the button need a `fallback`?', a: 'If someone opened the article directly from a mail, there is no list before it. Back would lead out of the app.' } }
        ]
      },
      {
        title: 'Keep what was set',
        body: [
          'The list is there again, but the filter is gone. State from `useState` disappears together with the component.',
          { ordered: ['**Into the address:** `?sort=price&color=red`. Then Back restores it, you can share the link, and a reload does no harm. The best way for filters, sorting and page number.', '**Into `sessionStorage`:** for typed text that does not belong in the address.', '**Keep the page:** with Cache Components, Next.js does not remove the old page but hides it, together with its state.'] },
          { play: { id: 'url', title: 'Try it: history with addresses', js: "// a tiny browser history\nconst history = [], open = address => history.push(address);\nconst read = address => Object.fromEntries(new URL(address, 'https://example.com').searchParams);\n\nopen('/list');\nhistory[history.length - 1] = '/list?color=red';           // filter: replace, not a new entry\nhistory[history.length - 1] = '/list?color=red&sort=price';\nopen('/article/7');\n\nhistory.pop();                                              // Back\nconsole.log('address:', history.at(-1));\nconsole.log('filters:', read(history.at(-1)));\nconsole.log('steps back needed: 1');", task: 'Use `open` for each filter instead of replacing. How often must someone press Back then?' } },
          { think: { q: 'So when `replace`, and when `push`?', a: '`replace` for small changes to the same page (filter, typing in a search). `push` for something that feels like a new page.' } }
        ]
      },
      {
        title: 'The first click: in advance',
        body: [
          'Back is quick because the page is already there. For the **first** visit you can achieve the same: load it before the click.',
          { word: ['Prefetching', '`<Link>` does this by itself as soon as the link becomes visible. But **only in the finished version**, never with `npm run dev`.'] },
          { table: { title: 'What is loaded in advance?', head: ['Page', 'In advance'], rows: [
            ['static (the same for all)', 'everything'],
            ['dynamic, with `loading.js`', 'only the frame up to the loading display'],
            ['dynamic, without `loading.js`', 'nothing']
          ] } },
          'So with dynamic pages `loading.js` helps twice: the frame appears at once on the click, instead of nothing happening.',
          'With a list of 200 links, switch it off and load only when the mouse comes near: `prefetch={false}` and `router.prefetch(href)` on `onPointerEnter`.',
          { think: { q: 'A colleague says: "Prefetching does not work, I see no requests." What do you ask first?', a: 'Whether they are testing with `npm run dev`. There it is switched off. `next build` and `next start` show it.' } }
        ]
      },
      {
        title: 'For full navigations: let the browser draw in advance',
        body: [
          '`<Link>` helps only within your app. But what about a jump to a page that loads completely, for example from the blog to the shop, which is another project? For this the browser has a function of its own:',
          { word: ['Speculation Rules', 'A piece of JSON in the page. With `prefetch` the browser fetches only the HTML of the next page. With `prerender` it draws the whole page in an invisible tab. At the click it only swaps them.'] },
          { lines: { title: 'in the blog', lang: 'html', rows: [
            ['<script type="speculationrules">', 'A `<script>` with rules for the browser. It is not a program.'],
            ['{', ''],
            ['  "prerender": [{', '`prerender` means: load the page and draw it invisibly in advance.'],
            ['    "where": { "and": [', 'Which links are meant? Both conditions must be true.'],
            ['      { "href_matches": "/shop/*" },', 'All links into the shop …'],
            ['      { "not": { "href_matches": "/shop/logout" } }', '… except the logout. Loading this address in advance could sign the visitor out.'],
            ['    ] },', ''],
            ['    "eagerness": "moderate"', 'Begin when the mouse rests on a link for a moment.'],
            ['  }]', ''],
            ['}', ''],
            ['</script>', '']
          ] } },
          { table: { title: 'When does it begin?', head: ['`eagerness`', 'Begins', 'For what'], rows: [
            ['`conservative`', 'when the mouse button goes down', 'many links, dear pages'],
            ['`moderate`', 'when the mouse rests on the link for a moment', 'the normal choice'],
            ['`immediate`', 'at once', 'only for the **one** next page that is nearly certain']
          ] } },
          'Look at the exception for `/shop/logout`. A page drawn in advance is really **opened** on the server. If a `GET` address does something, such as signing out or adding to the cart, it would happen without a click. Another reason for the rule that a `GET` never changes anything.',
          'And the page also runs its scripts before anybody sees it. Statistics and videos should wait:',
          { lines: { title: 'Only when someone really looks', lang: 'js', rows: [
            ['if (document.prerendering) {', 'Are we being drawn in advance at the moment?'],
            ["  document.addEventListener('prerenderingchange', start, { once: true });", 'Then begin only when the person has clicked.'],
            ['} else {', 'An ordinary visit.'],
            ['  start();', 'Begin at once.'],
            ['}', 'The end.']
          ] } },
          'Chrome and Edge can do this. Other browsers ignore the piece. In the DevTools under "Application", then "Speculative loads", you see which pages were prepared and why something was refused.',
          { think: { q: 'Both `prerender` and the bfcache keep finished pages. What is the difference?', a: 'The bfcache keeps a page that you have **already visited**, for Back. `prerender` prepares one that you have **not** visited, for the first click.' } }
        ]
      },
      {
        title: 'The browser freezes the page',
        body: [
          { word: ['bfcache', 'If one leaves the page completely, the browser can **freeze** it: with everything, also JavaScript and typed text. On Back it thaws it. That takes a few milliseconds.'] },
          { stepper: 'freeze' },
          'But it refuses if something speaks against it. The most frequent reasons:',
          { word: ['unload', 'A listener for `unload`. Often from a third-party script. Use `pagehide` instead.'] },
          { word: ['no-store', 'The page says "do not keep". Right for a bank statement, unnecessary for an article.'] },
          { word: ['pagehide', '**Open connections**, such as a socket. Close them in `pagehide`:'] },
          { code: { label: 'connection.js', lang: 'js', src: "let socket;\nconst connect = () => { socket = new WebSocket('wss://example.com/live'); };\n\naddEventListener('pagehide', () => socket?.close());\naddEventListener('pageshow', event => { if (event.persisted) connect(); });\nconnect();" } },
          'You find the reasons in the developer tools: Application, "Back/forward cache", press "Test".',
          { think: { q: 'Why did `unload` become such a problem?', a: 'It says: "The page ends forever now." Freezing means: "Perhaps it comes back." The two exclude each other. On phones `unload` never came reliably anyway.' } }
        ]
      },
      {
        title: 'How large is the gain?',
        body: [
          'People press Back more often than you think: on phones about every fifth change of page is a Back or Forward. Let us calculate what the freezing is worth for them:',
          { play: { id: 'gain', title: 'Try it: the average change of page', task: 'Raise `restored` to 0.9. How much does the average fall?', js: "const visits = 1000, backShare = 0.2;\nconst time = { load: 2400, thawed: 50 };                  // ms until the page is visible\n\nfor (const restored of [0, 0.5, 0.9]) {\n  const back = visits * backShare;\n  const total = (visits - back) * time.load + back * (restored * time.thawed + (1 - restored) * time.load);\n  console.log('thawed', restored * 100 + ' %', '-> average', Math.round(total / visits), 'ms');\n}" } },
          'No picture has become smaller and no script quicker, and the average still falls clearly. For the people who press Back it is not a little better but immediate.',
          'For the measured values this counts as well: a thawed page is a visit of its own, with a very good LCP and a CLS of 0. So each reason that you remove also improves your numbers.',
          { think: { q: 'Your share of thawed pages falls from 70 to 10 percent, without a release of yours. Where do you look?', a: 'At the reasons in `notRestoredReasons`. Very often a third-party script has a new `unload` listener. Forbid it for all with the header `Permissions-Policy: unload=()`.' } }
        ]
      },
      {
        title: 'After thawing',
        body: [
          'The page comes back exactly as it was, also with **old data**. Perhaps the person signed out in the meantime.',
          { word: ['pageshow', 'After thawing **no effect** runs and nothing is loaded. Only this event tells you about it.'] },
          { word: ['persisted', 'It is `true` if the page was thawed:'] },
          { code: { label: 'thaw.js', lang: 'js', src: "addEventListener('pageshow', async event => {\n  if (!event.persisted) return;                    // an ordinary load\n  const { user } = await (await fetch('/api/me')).json();\n  if (!user) return location.reload();             // signed out: show nothing old\n  refreshCart();                                   // only what must not be old\n});" } },
          'Only refresh what really must be fresh. If you load everything again, the advantage is gone.',
          { demo: 1 },
          'And measure in live operation how many Back visits were thawed: with `event.persisted`, and the reasons for refusal from `performance.getEntriesByType(\'navigation\')[0].notRestoredReasons`. A new third-party script can spoil it overnight.',
          { think: { q: 'Is it dangerous that a thawed page shows an old price?', a: 'For looking, no. When buying, the server checks the price anyway. But cart and sign-in should be refreshed.' } }
        ]
      }
    ],
    deeper: [
      { title: 'How long does Next.js keep pages?', body: [
        'For a **new** visit through a link: static ones five minutes, dynamic ones not at all by default. For **Back** it always takes the kept one. This can be changed with `staleTimes`.'
      ] },
      { title: 'After a change', body: [
        'If someone edits an article and goes back, the list must be new. For this there is `revalidatePath` in the server action: it empties exactly the right thing, instead of `router.refresh()` everywhere.'
      ] },
      { title: 'An app without Next.js', body: [
        'React Router and TanStack Query together do the same: a kept answer is shown at once and refreshed in the background. You must take care of the scroll position with `<ScrollRestoration />`.'
      ] },
      { title: 'Animated change of page', body: [
        'With the View Transitions API, list and article can change into each other softly. Pretty, but only once the change itself is quick.'
      ] }
    ],
    walk: [
      'A list that survives Back in both ways:',
      { code: { label: 'app/list/page.jsx (server)', lang: 'jsx', src: "export default async function Page({ searchParams }) {\n  const { color = 'all', sort = 'new' } = await searchParams;      // state from the address\n  const products = await getProducts({ color, sort });\n  return (\n    <>\n      <Filters color={color} sort={sort} />\n      <ul>\n        {products.map(p => (\n          <li key={p.id}><Link href={'/products/' + p.id}>{p.name}</Link></li>\n        ))}\n      </ul>\n    </>\n  );\n}" } },
      { code: { label: 'Filters.jsx', lang: 'jsx', src: "'use client';\nimport { usePathname, useRouter, useSearchParams } from 'next/navigation';\n\nexport function Filters({ color }) {\n  const router = useRouter(), path = usePathname(), params = useSearchParams();\n  const set = (name, value) => {\n    const next = new URLSearchParams(params);\n    next.set(name, value);\n    router.replace(path + '?' + next, { scroll: false });       // no new entry in the history\n  };\n  return (\n    <label>Color\n      <select value={color} onChange={e => set('color', e.target.value)}>\n        <option>all</option><option>red</option><option>blue</option>\n      </select>\n    </label>\n  );\n}" } },
      { lines: { title: 'Why Back works here', lang: 'jsx', rows: [
        ['searchParams', 'The filter is in the address, so it is there again after Back.'],
        ['router.replace', 'Ten changes of the filter are not ten steps back.'],
        ['<Link>', 'Soft: the router keeps the list and its position.'],
        ['drawn on the server', 'The list has its full height at once. So the browser can put the position back.']
      ] } },
      'And the test for both ways:',
      { code: { label: 'back.spec.js (Playwright)', lang: 'js', src: "test('Back shows the list at once, in the same place', async ({ page }) => {\n  await page.goto('/list?color=red');\n  await page.getByRole('link', { name: 'Pen 40' }).click();\n  await page.getByRole('heading', { name: 'Pen 40' }).waitFor();\n\n  const requests = [];\n  page.on('request', r => { if (r.resourceType() === 'document') requests.push(r.url()); });\n  await page.goBack();\n  await expect(page.getByRole('link', { name: 'Pen 40' })).toBeInViewport();\n  expect(page.url()).toContain('color=red');\n  expect(requests).toEqual([]);                             // stayed soft\n});" } }
    ],
    mistakes: [
      { wrong: 'A link with the text "Back".', right: '`router.back()`, with a fallback.' },
      { wrong: 'Filters only in `useState`.', right: 'In the address.' },
      { wrong: 'Testing prefetching with `npm run dev`.', right: 'Only the finished version does it.' },
      { wrong: 'A listener for `unload`.', right: '`pagehide`.' },
      { wrong: 'Trusting that an effect loads fresh data after thawing.', right: '`pageshow` with `persisted`.' },
      { wrong: '`prerender` for addresses that change something, such as `/logout`.', right: 'Exclude them, and better: never let a `GET` change anything.' }
    ],
    say: [
      'First I ask which Back is meant. Within the app the router cache is responsible, from another website the bfcache of the browser. I see the difference by whether a document is loaded.',
      'Within the app it works by itself. It is broken by links that are called "Back", ordinary `<a>`, and `router.refresh` in effects. Filters belong in the address.',
      'For the first visit there is prefetching, only in the finished version. For dynamic pages a `loading.js` helps.',
      'For the bfcache I remove reasons to refuse: no `unload`, `no-store` only for private pages, close connections in `pagehide`. After thawing I refresh sign-in and cart in `pageshow`.'
    ],
    follow: [
      ['How do you find out which script uses `unload`?', 'In the developer tools the test names the reason. With `getEventListeners(window).unload` in the console I see the place.'],
      ['How do you measure the success?', 'Share of Back visits with `persisted: true`, and the time until the list is visible. Separately for within and from outside.'],
      ['What if the list has loaded a hundred entries by endless scrolling?', 'Then the page number belongs in the address, or the entries in a store outside the component, so that the full height is there at once.'],
      ['Does `no-store` always prevent freezing?', 'For a long time yes. Chrome now makes exceptions, others do not. So I do not rely on it.'],
      ['What are Speculation Rules?', 'JSON in the page that lets the browser fetch or completely draw likely next pages before the click. It works for full navigations, at the moment in Chrome and Edge.']
    ],
    quiz: [
      ['Which memory helps within the app?', 'The router cache.'],
      ['Which one helps when returning from another website?', 'The bfcache.'],
      ['What is wrong with `<Link href="/list">Back</Link>`?', 'It is a new visit, not a step back.'],
      ['Where do filters belong?', 'In the address.'],
      ['Which event replaces `unload`?', '`pagehide`.'],
      ['How do you notice that a page was thawed?', '`pageshow` with `persisted: true`.'],
      ['How does a page notice that it is being drawn in advance?', '`document.prerendering` is `true`, and at the click `prerenderingchange` fires.']
    ],
    takeaways: [
      'Two kinds of Back, two memories.',
      'Do not break what works by itself.',
      'State into the address.',
      'No `unload`, close connections.',
      'After thawing refresh only the sensitive.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 190', title: 'Two memories',
        desc: 'Inside the app: list to article and back, router cache. Outside: list to other website and back, bfcache.',
        caption: 'Above the document stays. Below it is frozen and thawed.',
        svg: `${B(6, 14, 92, 52, 'f-blue', 'list')}${A('M98 32 H132')}${A('M132 50 H100')}${B(136, 14, 92, 52, 'f-blue', 'article')}${B(240, 14, 116, 52, 'f-green', 'router cache', 'Next.js')}${T(8, 88, 'soft: within the app', 'd-dim d-small')}${B(6, 108, 92, 52, 'f-blue', 'list')}${A('M98 126 H132')}${A('M132 144 H100')}${B(136, 108, 92, 52, 'f-grey', 'other site')}${B(240, 108, 116, 52, 'f-yellow', 'bfcache', 'browser')}${T(8, 182, 'full: the document changes', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'freeze', viewBox: '0 0 360 150', title: 'Freeze and thaw',
        desc: 'Page running. Leaving: pagehide, frozen with state. Back: pageshow persisted true, running again. With unload: thrown away.',
        svg: frames([['running', 'f-green', 'scroll 1200, text typed', 'The page is in use. Someone clicks on a link to another website.'], ['frozen', 'f-blue', 'pagehide', 'The browser fires pagehide and freezes the page, with position, text and JavaScript.'], ['thawed', 'f-green', 'pageshow, persisted: true', 'Back: the page is there again at once. No request, no effect, only pageshow.'], ['thrown away', 'f-red', 'because of unload', 'With a listener for unload the browser refuses. Back then means: load everything again.']].map(([s, c, d, t]) => [t, `${B(90, 28, 180, 60, c, s)}${T(180, 120, d, 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'What happens on Back?',
        intro: 'Where was the visitor, and what is in the code?',
        markup: `<div class="demo-controls"><label>Came from <select class="wb-f"><option value="0">an article in our app</option><option value="1">another website</option></select></label><label><input type="checkbox" class="wb-u"> somewhere there is an unload listener</label><label><input type="checkbox" class="wb-r"> router.refresh() in an effect</label></div><div class="demo-stage"><b class="wb-o"></b></div><p class="demo-readout wb-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const f = $('.wb-f').value === '1', u = $('.wb-u').checked, r = $('.wb-r').checked; const bad = f ? u : r; G.put($('.wb-o'), bad ? 'Loads again' : 'At once'); G.put($('.wb-t'), f ? (u ? 'The browser refuses to freeze the page.' : 'Thawed from the bfcache.' + (r ? ' The effect does not run at all.' : '')) : (r ? 'The list was in the router cache, but the effect throws it away.' : 'From the router cache.' + (u ? ' The unload listener does not matter here: the document stays.' : ''))); }
          for (const e of root.querySelectorAll('select, input')) e.addEventListener('change', draw); draw();
        },
        read: 'Each of the two mistakes harms only one kind of Back. That is why you ask first which one it is.'
      },
      {
        title: 'Refresh after thawing?',
        intro: 'The page was frozen for two hours. What do you load again?',
        markup: `<div class="demo-stage"><b class="rt-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Refresh</button><button type="button" data-a="1">Leave as it is</button><button type="button" class="rt-n">Next</button></div><p class="demo-readout rt-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['Is the person still signed in?', 0, 'On a shared computer this is a question of security.'], ['The number in the cart', 0, 'It may have changed in another tab.'], ['The article text', 1, 'Nobody minds if it is two hours old.'], ['The scroll position', 1, 'Exactly this is why you want to thaw.'], ['The live connection for prices', 0, 'It was closed when freezing. Connect it again.']]; let at = 0;
          function draw() { G.put($('.rt-q'), Q[at][0]); G.put($('.rt-r'), 'Thing ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.rt-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Leave it. ' : 'Refresh it. ')) + w); });
          $('.rt-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Few things, but the right ones. Otherwise Back is not instant any more.'
      }
    ],
    prereqs: [['app-router-rendering', 'what the server does when you open a page'], ['rendering-modes', 'static and dynamic pages'], ['tame-third-party-scripts', 'why untrusted code changes how your page behaves']],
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
      ['MDN: Monitoring bfcache blocking reasons', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Monitoring_bfcache_blocking_reasons'],
      ['MDN: Speculation Rules API', 'https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API']
    ],
    portal: {
      good: ['Two memories: the router cache serves Back inside the app, the bfcache of the browser serves returning from another document. A link called "Back", plain `<a>` and `router.refresh()` in effects break the first. Filters belong in the address, changed with `router.replace`.', 'Prefetching by `<Link>` only in production; dynamic pages need `loading.js`. For the bfcache: no `unload`, `no-store` only for private pages, close connections in `pagehide`. After thawing only `pageshow` with `persisted` runs: refresh sign-in and cart.'],
      code: { lang: 'js', tags: ['nextjs', 'navigation', 'performance'], src: "addEventListener('pagehide', () => socket?.close());          // never unload: the page could not be frozen\naddEventListener('pageshow', async event => {\n  if (!event.persisted) return;                               // an ordinary load\n  const { user } = await (await fetch('/api/me')).json();     // thawed: no effect has run\n  if (!user) return location.reload();\n  connect();\n  refreshCart();\n});" }
    }
  });
})();
