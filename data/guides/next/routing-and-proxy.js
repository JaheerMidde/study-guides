(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One browser window: name, address, then the two slots of the layout.
  const win = (x, name, addr, kids, photo, lit = '') => `${B(x, 34, 330, 178, 'f-grey')}${T(x + 165, 24, name, 'd-bold d-mid')}${B(x + 12, 46, 306, 30, lit === 'addr' ? 'f-yellow' : 'f-none', [addr, M])}
    ${T(x + 85, 98, 'children', 'd-dim d-small d-mid')}${T(x + 245, 98, 'photo', 'd-dim d-small d-mid')}${B(x + 12, 108, 146, 88, ...kids)}${B(x + 172, 108, 146, 88, ...photo)}`;
  const LIST = ['f-blue', ['All kites', 'd-bold'], ['4 links', S]], NONE = ['f-none', ['nothing', S]], OVER = ['f-green', ['Box Kite', 'd-bold'], ['in a dialog', S]], FULL = ['f-orange', ['Box Kite', 'd-bold'], ['the full page', S]];
  const fr = (a, b, note, k = 'd-dim', more = '') => `${win(12, 'Nerys', ...a)}${win(378, 'Lorcan', ...b)}${more}${T(360, 242, note, k + ' d-mid')}`;
  const WAIT = ['', ['f-none'], ['f-none']];

  registerGuide('routing-and-proxy', {
    schema: 2,
    id: 'routing-and-proxy', track: 'next', order: 4, level: 'Medium',
    title: 'Routing in depth and proxy.ts: dynamic, parallel and intercepting routes, redirects, rewrites and what a proxy should do',
    concepts: ['nextjs', 'routing', 'proxy', 'redirects', 'parallel routes', 'intercepting routes'],
    verified: '2026-12-25',
    goal: 'A kite museum gets a new website. A photo should open above the list and still have an address of its own. Twenty years of old links must go on working. And the page with the flight plans is for members only. By the end of this guide you will be able to say which folder answers an address, build the photo with parallel and intercepting routes, send old addresses on with the right status code, and say what `proxy.ts` is good for and what it must never do alone.',
    question: ['Routing in depth and proxy.ts: dynamic, parallel and intercepting routes, redirects, rewrites and what a proxy should do.'],
    ask: [
      'What is the difference between **`[id]`**, **`[...place]`** and **`[[...place]]`**, and which one wins?',
      'How do you build a photo that opens **above a list** and has its **own address**?',
      'What is the difference between a **redirect** and a **rewrite**, and which status codes do you see?',
      'What should **`proxy.ts`** do, and why is it not enough as a **security check**?'
    ],
    plain: 'Somebody types an address or clicks a link. Which files answer, and what does the person see after a reload?',
    expects: [
      'That you can say what a **click** shows and what a **reload** shows, and why they differ.',
      'That you give every slot an answer for **every address**.',
      'That you choose a status code **on purpose**, and look at the real answer with `curl`.',
      'That you know the **order**: redirects, proxy, rewrites, files, dynamic folders.',
      'That the proxy **directs** people, and the check that counts stands beside the data.'
    ],
    words: [
      ['Segment', 'One part of an address between slashes, such as `kites` in `/kites/box-kite`.'],
      ['Dynamic segment', 'A folder such as `[id]`. It matches any one segment.'],
      ['Catch-all', '`[...place]` matches one or more segments. `[[...place]]` also matches none.'],
      ['Route group', 'A folder in round brackets, such as `(info)`. It sorts your files and is not part of the address.'],
      ['Slot', 'A folder with an at sign, such as `@photo`. The layout beside it gets its content as a prop.'],
      ['Parallel routes', 'One layout shows several slots at the same time.'],
      ['Intercepting route', 'A second page for the same address. It is used when somebody arrives by a click inside the app.'],
      ['Soft navigation', 'A click on a `Link`. Only the changed parts are loaded, and the document stays.'],
      ['Hard navigation', 'Reload, typed address, or a link from outside. The whole document is loaded.'],
      ['Redirect', 'The server answers "go to that address". The browser asks again, and the address bar changes.'],
      ['Rewrite', 'The server shows the content of another address. The address bar stays the same.'],
      ['Proxy', 'The function in `proxy.ts`. It runs on the server before the page.'],
      ['Matcher', 'The list of paths for which the proxy runs.'],
      ['Open redirect', 'A page that sends visitors to any address that stands in the link. Cheats like it.']
    ],
    prereqs: [['nextjs-from-zero', 'folders, layouts and the special files'], ['custom-modal-overlay', 'what a dialog must do with the focus'], ['gssp-to-app-router', 'the static shell and `Suspense`']],
    analogy: {
      title: 'the museum with an entrance desk',
      paras: [
        'Every showcase in the museum has a number. If you stand in the hall and ask for a closer look, an attendant holds the photo in front of you, and the hall stays behind it. A friend at home who gets only the number is led straight to the showcase. It is the same number, but the way there was different.',
        'At the entrance somebody sits at a desk and says "the café has moved" or "you need a member card for that door". But the desk is **not the lock** on the cabinet with the flight plans. Some visitors come in by the side door, so the cabinet has a lock of its own.'
      ]
    },
    figures: [
      {
        id: 'order', viewBox: '0 0 720 308', title: 'The way of one request',
        desc: 'Seven boxes in the order in which they are asked. One: redirects from next.config, with the example gallery box-kite.html. Two: proxy.ts, with the example members. Three: rewrites in beforeFiles. Four: files and fixed folders, with the example rooms map. Five: rewrites in afterFiles, with the example shop. Six: dynamic folders, with the example kites box-kite. Seven: rewrites in fallback, with the example news-1999.html. If nobody answers, the visitor gets a 404.',
        caption: 'The **first** one that can answer wins. So a redirect in `next.config.ts` is finished before the proxy hears of the request.',
        svg: `${[['1 redirects', '/gallery/box-kite.html', 'f-orange'], ['2 proxy.ts', '/members', 'f-purple'], ['3 beforeFiles', 'not used here', 'f-grey'], ['4 files, fixed folders', '/rooms/map', 'f-green'], ['5 afterFiles', '/shop/tickets', 'f-cyan'], ['6 dynamic folders', '/kites/box-kite', 'f-green'], ['7 fallback', '/news-1999.html', 'f-cyan']].map(([a, b, k], i) => { const r = Math.floor(i / 3), x = 12 + (i % 3) * 240, y = 14 + r * 96; return `${B(x, y, 212, 64, k, [a, 'd-bold'], [b, 'd-mono'])}${i % 3 < 2 && i < 6 ? A(`M${x + 212} ${y + 32} H${x + 232}`) : ''}${i % 3 === 2 && i < 6 ? A(`M${x + 106} ${y + 64} V${y + 80} H118 V${y + 88}`) : ''}`; }).join('')}${A('M224 238 H244')}${B(252, 206, 212, 64, 'f-red', ['nobody', 'd-bold'], ['404', M])}${T(590, 242, 'cyan: the former site', 'd-dim d-mid')}${T(360, 298, 'the first box that can answer ends the way', 'd-dim d-mid')}`
      },
      {
        id: 'match', viewBox: '0 0 720 268', title: 'Four addresses, three folders',
        desc: 'A table. rooms slash map is answered by the fixed folder map. rooms slash east is answered by the folder floor in square brackets, with floor equal to east. rooms slash east slash case-4 is answered by the optional catch-all, with place equal to the list east, case-4. rooms alone is also answered by the optional catch-all, and place is missing.',
        caption: 'The most **exact** folder wins: a fixed name, then `[floor]`, then the catch-all.',
        svg: `${T(112, 22, 'address', 'd-dim d-mid')}${T(360, 22, 'folder in app/(info)/rooms', 'd-dim d-mid')}${T(606, 22, 'params', 'd-dim d-mid')}${[['/rooms/map', 'map', 'none', 'f-green'], ['/rooms/east', '[floor]', "floor: 'east'", 'f-blue'], ['/rooms/east/case-4', '[[...place]]', "['east', 'case-4']", 'f-purple'], ['/rooms', '[[...place]]', 'place is missing', 'f-purple']].map(([a, b, c, k], i) => { const y = 34 + i * 58; return `${B(12, y, 200, 44, 'f-grey', [a, M])}${A(`M212 ${y + 22} H262`)}${B(270, y, 180, 44, k, [b, M])}${A(`M450 ${y + 22} H496`)}${B(504, y, 204, 44, 'f-grey', [c, i ? M : S])}`; }).join('')}`
      },
      {
        id: 'slots', viewBox: '0 0 720 262', title: 'The same address after a click and after a reload',
        desc: 'The page today slash forecast has three slots: children, wind and tours. After a click from today, children shows Forecast, wind shows 22 kilometres per hour for tomorrow, and tours still shows 3 places left, because this slot has no page for the address and keeps its content. After a reload, children and wind are the same, but tours shows its default file: see the desk.',
        caption: 'After a click a slot without a page **keeps what it had**. After a reload nobody knows what it had, so `default.tsx` answers.',
        svg: `${T(12, 24, '/today/forecast', 'd-mono')}${T(258, 24, 'children', 'd-dim d-mid')}${T(436, 24, '@wind', 'd-mono d-mid')}${T(616, 24, '@tours', 'd-mono d-mid')}${[['after a click', 'on the page /today', ['f-orange', ['3 places left', 'd-bold'], ['kept from /today', S]]], ['after a reload', 'or a typed address', ['f-yellow', ['see the desk', 'd-bold'], ['default.tsx', M]]]].map(([a, b, t], i) => { const y = 42 + i * 112; return `${T(12, y + 42, a, 'd-bold')}${T(12, y + 62, b, S)}${B(174, y, 168, 92, 'f-green', ['Forecast', 'd-bold'], ['page.tsx', M])}${B(352, y, 168, 92, 'f-green', ['22 km/h', 'd-bold'], ['page.tsx', M])}${B(530, y, 178, 92, ...t)}`; }).join('')}`
      },
      {
        id: 'levels', viewBox: '0 0 720 262', title: 'Count the address, not the folders',
        desc: 'On the left the folder path: app, museum in round brackets, kites, at photo, and then the folder with the mark. Only kites is a segment. The group and the slot do not count. On the right three marks that all work in the test: one dot with id means beside, so kites slash id. Two dots with kites slash id means one segment up. Three dots with kites slash id means from the start of app. Two times two dots stops the build.',
        caption: 'Seen from `@photo`, we stand at `/kites`. The folders `(museum)` and `@photo` are **not in the address**, so they are not counted.',
        svg: `${T(130, 22, 'folders', 'd-dim d-mid')}${[['app', 'the start', 'f-grey'], ['(museum)', 'does not count', 'f-none'], ['kites', 'segment 1', 'f-blue'], ['@photo', 'does not count', 'f-none']].map(([a, b, k], i) => `${B(12 + i * 14, 34 + i * 52, 116, 38, k, [a, M])}${T(140 + i * 14, 58 + i * 52, b, k === 'f-blue' ? 'd-bold d-small' : S)}`).join('')}${L('M292 14 V250')}${T(506, 22, 'marks tried in this folder', 'd-dim d-mid')}${[['(.)[id]', 'beside: /kites/[id]', 'f-green'], ['(..)kites/[id]', 'one up: /kites/[id]', 'f-green'], ['(...)kites/[id]', 'from app: /kites/[id]', 'f-green'], ['(..)(..)kites/[id]', 'the build stops', 'f-red']].map(([a, b, k], i) => `${B(308, 34 + i * 52, 192, 38, k, [a, M])}${T(512, 58 + i * 52, b, k === 'f-red' ? 'd-bad' : 'd-text')}`).join('')}`
      },
      {
        id: 'moves', viewBox: '0 0 720 296', title: 'Redirect and rewrite',
        desc: 'Above, the redirect. The browser asks for gallery box-kite.html, the server answers 308 with the new address, the browser asks a second time for kites box-kite and gets 200. The address bar shows the new address. Below, the rewrite. The browser asks for shop tickets. The Next.js server asks the former site and passes the answer on with 200. The address bar still shows shop tickets.',
        caption: 'A redirect costs the browser a **second request**. A rewrite is a second request made by **our server**, and the browser never hears of it.',
        svg: `${T(12, 22, 'redirect', 'd-title')}${B(12, 34, 116, 96, 'f-blue', ['browser', 'd-bold'])}${B(424, 34, 116, 96, 'f-grey', ['Next.js', 'd-bold'])}${A('M128 52 H416')}${T(272, 46, '/gallery/box-kite.html', 'd-mono d-mid')}${A('M424 78 H136', '-bad')}${T(272, 72, '308, go to /kites/box-kite', 'd-mid')}${A('M128 116 H416', '-good')}${T(272, 108, '/kites/box-kite', 'd-mono d-mid')}${T(632, 76, 'address bar:', 'd-dim d-mid')}${T(632, 96, 'new', 'd-good d-mid')}
          ${L('M12 152 H708')}${T(12, 180, 'rewrite', 'd-title')}${B(12, 192, 116, 74, 'f-blue', ['browser', 'd-bold'])}${B(298, 192, 110, 74, 'f-grey', ['Next.js', 'd-bold'])}${B(560, 192, 148, 74, 'f-cyan', ['former site', 'd-bold'])}${A('M128 214 H290')}${T(210, 206, '/shop/tickets', 'd-mono d-mid')}${A('M298 248 H136', '-good')}${T(214, 242, '200', 'd-mid')}${A('M408 214 H552')}${T(480, 206, '/shop/tickets', 'd-mono d-mid')}${A('M560 248 H416', '-good')}${T(484, 242, '200', 'd-mid')}${T(210, 288, 'address bar: still /shop/tickets', 'd-good d-mid')}`
      }
    ],
    steppers: [{
      id: 'photo', viewBox: '0 0 720 256', title: 'One address, two views',
      desc: 'Seven frames with two browser windows. Each window shows its address and the two slots children and photo. Nerys opens the list, clicks on Box Kite and gets a dialog above the list with a new address. Nerys sends the address to Lorcan, who gets the full page. Nerys reloads and gets the full page too. Back leads to the list. Nerys opens the photo again and closes it with Escape, and the focus is on the link again.',
      svg: `<g class="step-frame" data-caption="Step 1: Nerys opens the list. This is a full load. The slot children shows the list, and the slot photo has nothing to show.">${fr(['/kites', LIST, NONE], WAIT, 'hard navigation: the whole document')}</g>
        <g class="step-frame" data-caption="Step 2: Nerys clicks on Box Kite. The address changes, and so does the title of the tab. The list stays where it is, and the slot photo shows the intercepted page in a dialog.">${fr(['/kites/box-kite', LIST, OVER, 'addr'], WAIT, 'soft navigation: (.)[id] answers', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: Nerys copies the address and sends it to Lorcan. The address says which kite, but it does not say that there was a list behind it.">${fr(['/kites/box-kite', LIST, OVER, 'addr'], ['/kites/box-kite', ['f-none'], ['f-none'], 'addr'], 'the same address in two browsers', 'd-dim', A('M326 61 H382'))}</g>
        <g class="step-frame" data-caption="Step 4: Lorcan opens the address. This is a full load, so nothing is intercepted. The slot children shows the full page, and default.tsx returns null for the slot photo.">${fr(['/kites/box-kite', LIST, OVER], ['/kites/box-kite', FULL, NONE, 'addr'], 'hard navigation: [id] answers', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: Nerys presses reload and now sees the same as Lorcan. Nothing is lost: the photo is still there, only the list behind it has gone.">${fr(['/kites/box-kite', FULL, NONE, 'addr'], ['/kites/box-kite', FULL, NONE], 'a reload is a hard navigation as well')}</g>
        <g class="step-frame" data-caption="Step 6: Nerys presses Back. The address of the list is the entry before it in the history, so the list comes back.">${fr(['/kites', LIST, NONE, 'addr'], ['/kites/box-kite', FULL, NONE], 'Back leads to the list, not out of the site')}</g>
        <g class="step-frame" data-caption="Step 7: Nerys opens the photo again and presses Escape. The dialog closes, our code goes one step back in the history, and the focus is on the link Box Kite again.">${fr(['/kites', LIST, NONE, 'addr'], ['/kites/box-kite', FULL, NONE], 'closed: address and focus are back where they were', 'd-good')}</g>`
    }],
    bigPicture: [
      '"A folder is an address" is the easy half of routing. The harder half begins when one address has **two views**, when it has **moved**, or when somebody may **not** see what lies behind it.',
      { figure: 'order' },
      'Our site is the **Skylark Kite Museum**. It has a list of four kites, rooms, a page for today, and flight plans for members such as Nerys and Lorcan. The former site still runs on another server, with the ticket shop and some old news.',
      'Everything here was run with **Next.js 16.5.3**, React 19.3.1 and Node 26 as a production build, and clicked through in Chrome 159.'
    ],
    steps: [
      {
        title: 'let the most exact folder win',
        body: [
          'For the rooms of the museum, three folders lie side by side: `map`, `[floor]` and `[[...place]]`.',
          { figure: 'match' },
          'Next.js does not take the first folder that fits. It takes the **most exact** one. `[floor]` matches exactly one segment, `[...place]` one or more, and `[[...place]]` also the bare `/rooms`.',
          'If two folders are equally exact, the build stops. `[id]` beside `[slug]` was refused as "Ambiguous app routes", and so was a `rooms/page.tsx` beside `rooms/[[...place]]`: both would answer `/rooms`.',
          '`[id]` matches `/kites/zz` as well. So your page has to look the kite up and call `notFound()`.'
        ]
      },
      {
        title: 'read params, and use groups for order',
        body: [
          '`params` is a **promise**. Write `const { id } = await params`. In a client component you read it with `use(params)` or `useParams()`.',
          'With `generateStaticParams` you list the values that are known at build time, and their pages are prepared in advance. Pages for other values are made when the first visitor asks. Step 6 shows a surprising effect of this.',
          'A folder in round brackets, such as `(info)`, is a **group**. `app/(info)/rooms/map` still answers `/rooms/map`. It is useful for a layout that only some pages share. Two groups must not contain the same path.'
        ]
      },
      {
        title: 'give each slot an answer for every address',
        body: [
          'The page `/today` shows a heading, the wind, and the guided tours. With the folders `@wind` and `@tours`, each part is a page of its own, with its own `loading.tsx` and `error.tsx` if you like. The layout gets them as props beside `children`.',
          'Now `@wind` gets a second page, `forecast`, and `@tours` does not. What does `@tours` show at `/today/forecast`?',
          { figure: 'slots' },
          'After a click it keeps "3 places left". After a reload Next.js cannot know what was there before, so it shows `default.tsx`. If this file is missing, version 16.5.3 does not even build: "/today/forecast is missing a matching page or default.tsx in @tours".',
          { callout: { kind: 'version', paras: ['`children` is a slot too. The documentation says that a missing `default` for `children` gives a 404 and does not stop the build. In our test with 16.5.3 it did stop it. With the setting `deprecated.looseRouteMatching` the build passed, and the reload gave a 404.'] } },
          'A slot is not a permission. If a layout shows either `@admin` or `@visitor`, **both** are rendered, and the documentation says that the hidden one is sent to the browser too.'
        ]
      },
      {
        title: 'put the photo above the list',
        body: [
          'A click on "Box Kite" should show the photo above the list. The address should change, so that it can be shared. For this you need **two pages for one address**: `kites/[id]/page.tsx` is the full page, and `kites/@photo/(.)[id]/page.tsx` is the same kite in a dialog.',
          { stepper: 'photo' },
          'The mark `(.)` means "intercept this address, but only for a click inside the app". The slot `@photo` gives the result a place **beside** the list. Without a slot, the intercepted page would replace the list.',
          'The marks look like paths in a terminal, but they count **segments of the address**, not folders.',
          { figure: 'levels' },
          'If you count a group or a slot by mistake, 16.5.3 helps: the build stops with "Invalid interception route" or "Interception routes must have a canonical route". The second message also appears if you forget the full page.',
          'One thing gives no message. Our slot lies in the layout of `/kites`, so a link to the Box Kite on the **home page** opened the full page. To open it above every page, put the slot into the root layout.'
        ]
      },
      {
        title: 'close it in every way that people use',
        body: [
          'The photo is open because the address says so. So "close" means **go back one step in the history** with `router.back()`. This is safe, because the dialog was always reached by a click from the list.',
          'We use the native `<dialog>`, which the guide `vanilla/custom-modal-overlay` explains. First, Escape and the button close the dialog, and its `close` event goes back. If the visitor presses Back in the browser instead, our code must close the dialog **without** going back a second time.',
          'Second, the focus. With the cleanup in `useEffect`, the focus was on `body` in Chrome, because Next.js had already hidden the dialog. With `useLayoutEffect` the dialog is closed while it is still visible, and the browser puts the focus on the link again. This was checked for Escape, the button and Back.',
          'The title of the tab is right too, since the intercepted page exports `generateMetadata` as well.',
          { callout: { kind: 'warn', paras: ['A link inside the dialog to `/kites` changed the address, but the photo **stayed**. The slot had no page for `/kites` and kept its content, as in step 3. The repair is a file `@photo/page.tsx` that returns `null`.'] } }
        ]
      },
      {
        title: 'send old addresses on, with the right number',
        body: [
          'Addresses of the former site, such as `/gallery/box-kite.html`, are printed on posters and stored in search engines. A **redirect** sends people to the new one. A **rewrite** shows something from elsewhere under the old address, such as the ticket shop on the former server.',
          { figure: 'moves' },
          'Is the move final? Then use 308, "permanent". Search engines update their entry, and browsers may keep the answer: at the second visit, Chrome did not ask our server for the old address again. So a wrong 308 is hard to take back. For something that may change, such as `/summer`, use 307.',
          'Both keep the **method**: a `POST` stays a `POST`. With 301 and 302, many browsers turned it into a `GET`, and that is why Next.js uses the newer pair.',
          { table: { title: 'What the server really answered', head: ['Where', 'First visit', 'Second visit'], rows: [['`redirects` with `permanent: true`', '308', '308'], ['`redirects` with `permanent: false`', '307', '307'], ['`permanentRedirect()` in a page made at build time', '308', '308'], ['`permanentRedirect()` in `[id]`, value not known at build time', '**200**', '308'], ['`notFound()` in `[id]`, value not known at build time', '**200**', '404'], ['`NextResponse.redirect()` in the proxy', '307', '307']], note: 'Next.js 16.5.3 with `cacheComponents`, `next start`, asked with `curl`.' } },
          'The two lines with 200 are no misprint. Next.js sends the shell of the page at once, and with it the status. Only then does it find out that the kite has a new name. In the browser, JavaScript still led to the right page, but a program that reads the status sees a 200. So put every move that you know in advance into `next.config.ts`.'
        ]
      },
      {
        title: 'keep the proxy small and precise',
        body: [
          '`proxy.ts` lies beside `app/`. Up to version 15 the file was called `middleware.ts`. The old name still works with a warning, but both files together stop the build. The proxy always runs in **Node.js**: a line `export const runtime` in it stops the build too.',
          'It is good for quick decisions that need only the request: send somebody without a session to the login, show the new home page to people with a preview cookie, set a header. It is a bad place for slow work, because **each matched request waits** for it.',
          'The `matcher` decides where it runs. Without one it runs for everything. One visit to the list of kites then started it **26 times**: for the page, for 8 files, and for all links that Next.js fetches in advance. For a visitor without a session, even the stylesheet was sent to `/login`, and the page had no styles.',
          { table: { title: 'Does the proxy run?', head: ['Matcher', '`/members`', '`/members/plans`', 'stylesheet', '`/apia`'], rows: [['none', 'yes', 'yes', 'yes', 'yes'], ["`'/members/:path*'`", 'yes', 'yes', 'no', 'no'], ["`'/members/(.*)'`", '**no**', 'yes', 'no', 'no'], ["`'/((?!api|_next/static).*)'`", 'yes', 'yes', 'no', '**no**']], note: '`/apia` is a page about kites from Samoa. The pattern leaves out everything that **begins** with `api`. Write `api/` instead.' } },
          'When a click loads only the data of `/members/plans`, the request goes to the same path. So the matcher covers it too, and it was sent to the login as well.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which tool for which wish?' },
      { ordered: ['The address has moved, and you know both: `redirects` in `next.config.ts`.', 'Same address, content from elsewhere: `rewrites`.', 'It depends on a cookie or header: `proxy.ts`.', 'It depends on data, such as a new name in the database: `redirect()` or `permanentRedirect()` in the page.', 'It depends on **who** is asking: the check beside the data.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: the lock, the `next=` link, the old addresses, and the tests.',
    staffPoints: [
      { title: 'The proxy is a sign, not a lock', body: [
        'In March 2025 a critical hole in Next.js was published: **CVE-2025-29927**. If an app checked permissions only in the middleware, as the proxy was called then, a request from outside could get past this check. It was repaired in 15.2.3, 14.2.25, 13.5.9 and 12.3.5. Version 16 is not in the list of affected versions.',
        'A check at the door can also fail in quiet ways: a small mistake in the matcher, a page that has moved, an action that is called from another route. So the function that reads the flight plans asks for the session **itself**. In our test the proxy let an invented session cookie pass, and the data function refused it.',
        { callout: { kind: 'staff', paras: ['Then why ask in the proxy at all? Because it answers before the page has begun, with a clean 307. The refusal of the data function came after the shell, with the status 200. The login itself is the topic of `next/auth-security-nextjs`.'] } }
      ] },
      { title: 'Look where the link leads', body: [
        'After the login, people should come back to the page that they wanted. So the address contains `?next=/members/plans`. Unchecked, anybody can send your members a link to **your** site that ends on a foreign one.',
        'A test for "begins with a slash" is not enough: `//evil.example` and `/\\evil.example` are foreign addresses. So let `new URL()` read the value and compare the origin. Even then one gap was left in our test: `/.//evil.example` becomes the path `//evil.example`. The function in the last walk refuses it.'
      ] },
      { title: 'Treat old addresses as data', body: [
        'Collect them before the move, from the server logs and the old sitemap. Then let a script ask for each one and check the status, and that it takes only **one** step. `/gallery/red-fighter.html` first led to `/kites/red-fighter` and from there to `/kites/red-rokkaku`.',
        'A `fallback` rewrite to the former site is a good safety net while you move page by page. But give it an end date.'
      ] },
      { title: 'Test the rules, not the clicks', body: [
        'The package `next/experimental/testing/server` can say whether the proxy runs for a path, and where it sends somebody. The name says "experimental", so use it in one file only.',
        'The photo needs a real browser: what do you see after a click, a reload, Back and Forward, and where is the focus after closing? The status codes need the **production** build and a value that nobody has asked for before.'
      ] }
    ],
    walks: [
      { label: 'app/kites: a list, a slot and a page for the dialog', lang: 'tsx',
        code: `// app/kites/layout.tsx: the list, and a slot for the photo above it
export default function KitesLayout({ children, photo }: LayoutProps<'/kites'>) {
  return (
    <>
      {children}
      {photo}
    </>
  );
}

// app/kites/@photo/(.)[id]/page.tsx: the same address, above the list
import { loadKite } from '@/lib/kites';
import { KitePhoto } from '../../kite-photo';
import { PhotoDialog } from '../../photo-dialog';

export { generateMetadata, generateStaticParams } from '../../[id]/page';

export default async function KiteInDialog({ params }: PageProps<'/kites/[id]'>) {
  const { id } = await params;
  const kite = await loadKite(id);
  return (
    <PhotoDialog title={kite.name}>
      <KitePhoto kite={kite} />
    </PhotoDialog>
  );
}

// app/kites/@photo/default.tsx: after a reload there is no photo above the page
export default function Default() { return null; }

// app/kites/@photo/page.tsx: at /kites there is no photo either
export default function None() { return null; }`,
        notes: [
          'Four files. The full page `app/kites/[id]/page.tsx` shows the same `<KitePhoto>` below an `<h1>`.',
          'Both pages call `loadKite`. It finds the kite, sends an old name on, or calls `notFound()`. When only the full page knew the old names, a click on an old link replaced the whole list with a 404.',
          'Not shown: a `loading.tsx` in `(.)[id]` that returns `null`. Without it, `next dev` complains that this navigation has to wait.'
        ] },
      { label: 'app/kites/photo-dialog.tsx: open and close with the address', lang: 'tsx',
        code: `'use client'; // app/kites/photo-dialog.tsx: the frame above the list
import { useRouter } from 'next/navigation';
import { useLayoutEffect, useRef } from 'react';

type Props = { title: string; children: React.ReactNode };

export function PhotoDialog({ title, children }: Props) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const box = dialog.current!;
    const goBack = () => { if (!box.open) router.back(); };
    box.showModal();
    box.addEventListener('close', goBack);
    return () => {
      box.removeEventListener('close', goBack);
      box.close();
    };
  }, [router]);

  return (
    <dialog ref={dialog} aria-labelledby="photo-title">
      <h2 id="photo-title">{title}</h2>
      {children}
      <button type="button" onClick={() => dialog.current?.close()}>Close</button>
    </dialog>
  );
}`,
        notes: [
          'The button and Escape do the same: they close the dialog, and the event `close` goes one step back.',
          'If the browser goes back first, the cleanup runs. It removes the listener **before** it closes, so there is no second step back.',
          'The question `!box.open` is for development. Strict Mode runs the effect twice, and a late `close` event would otherwise shut the photo again.',
          'The photo is passed in as `children`, so it stays a server component.'
        ] },
      { label: 'next.config.ts: the former site, and what curl says', lang: 'ts',
        code: `// next.config.ts: addresses from the former site
import type { NextConfig } from 'next';

const OLD_SITE = 'http://localhost:4001';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      { source: '/gallery/:kite.html', destination: '/kites/:kite', permanent: true },
      {
        source: '/exhibit.php',
        has: [{ type: 'query', key: 'id', value: '12' }],
        destination: '/kites/box-kite',
        permanent: true
      },
      { source: '/summer', destination: '/today', permanent: false }
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [{ source: '/shop/:path*', destination: \`\${OLD_SITE}/shop/:path*\` }],
      fallback: [{ source: '/:path*', destination: \`\${OLD_SITE}/:path*\` }]
    };
  }
};

export default nextConfig;

// $ curl -sI http://localhost:3100/gallery/box-kite.html
// HTTP/1.1 308 Permanent Redirect
// location: /kites/box-kite
// Refresh: 0;url=/kites/box-kite`,
        notes: [
          '`:kite` takes one segment from the old address and puts it into the new one. Capital letters do not matter: `/Gallery/box-kite.html` was sent on as well.',
          '`has` looks at the part after the question mark. But the query is passed on: the visitor ended at `/kites/box-kite?id=12`.',
          '`fallback` is asked last. `/news-1999.html` came from the former site, and `/kites/zz` did not, because the folder `[id]` had already taken it.',
          'The output is from Next.js 16.5.3, without the lines for date and connection.'
        ] },
      { label: 'proxy.ts and lib/members.ts: the sign and the lock', lang: 'ts',
        code: `// proxy.ts: lies beside app/ and runs before a page is rendered
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === '/') {
    return request.cookies.has('preview')
      ? NextResponse.rewrite(new URL('/home-b', request.url))
      : NextResponse.next();
  }

  if (!request.cookies.has('session')) {
    const login = new URL('/login', request.url);
    login.searchParams.set('next', pathname + search);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/', '/members/:path*'] };

// lib/members.ts: the only way to the flight plans
import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const sessions = new Map([['s-71', 'nerys'], ['s-72', 'lorcan']]);
const plans = [
  { owner: 'nerys', text: 'Sunday, north beach, Box Kite' },
  { owner: 'lorcan', text: 'Monday, harbour, Barn Door' }
];

export async function getFlightPlans() {
  const id = (await cookies()).get('session')?.value;
  const member = id ? sessions.get(id) : undefined;
  if (!member) redirect('/login');
  return plans.filter(plan => plan.owner === member);
}`,
        notes: [
          'The proxy only asks whether there **is** a cookie. That is cheap and needs no database.',
          '`matcher` must be written out. A variable in it is ignored, because the build reads it without running the file.',
          '`getFlightPlans` finds out who is asking and returns only the plans of this member. No page can forget the check, because there is no other way to the plans.',
          'The two lists stand for a database, and `s-71` for a long random value.'
        ] },
      { label: 'test/routing.test.ts: the rules, without a server', lang: 'ts',
        code: `// lib/safe-next.ts: only a path of our own site may be the target
const BASE = 'http://own.invalid';

export function safeNext(next: unknown, fallback = '/members') {
  if (typeof next !== 'string' || !next.startsWith('/')) return fallback;
  try {
    const url = new URL(next, BASE);
    if (url.origin !== BASE || url.pathname.startsWith('//')) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}

// test/routing.test.ts: the rules, without a server
import { NextRequest } from 'next/server';
import {
  getRedirectUrl, getRewrittenUrl, unstable_doesMiddlewareMatch as runsOn
} from 'next/experimental/testing/server';
import { expect, test } from 'vitest';
import { config, proxy } from '../proxy';
import { safeNext } from '../lib/safe-next';

const at = (path: string, cookie = '') =>
  proxy(new NextRequest(\`https://kites.example\${path}\`, { headers: { cookie } }));

test.each([
  ['/members', true], ['/members/plans', true], ['/', true],
  ['/kites', false], ['/login', false], ['/_next/static/a.css', false]
])('%s runs the proxy: %s', (url, expected) => {
  expect(runsOn({ config, url })).toBe(expected);
});

test('a visitor without a session goes to the login and comes back', () => {
  const to = getRedirectUrl(at('/members/plans?week=2'));
  expect(to).toBe('https://kites.example/login?next=%2Fmembers%2Fplans%3Fweek%3D2');
  expect(getRedirectUrl(at('/members/plans', 'session=s-71'))).toBeNull();
});

test('only the preview cookie shows the new home page', () => {
  expect(getRewrittenUrl(at('/', 'preview=1'))).toBe('https://kites.example/home-b');
  expect(getRewrittenUrl(at('/'))).toBeNull();
});

test.each([
  '//evil.example', '/\\\\evil.example', '/.//evil.example', '/\\t/evil.example',
  'https://evil.example', 'javascript:alert(1)', '', undefined
])('%j is no target', next => {
  expect(safeNext(next)).toBe('/members');
});

test('a path of our own site is kept', () => {
  expect(safeNext('/members/plans?week=2')).toBe('/members/plans?week=2');
});`,
        notes: [
          'The first test finds a matcher that no longer fits after a page has moved. It also says which paths must stay **free**.',
          '`own.invalid` is a name that can never exist. If the origin is still the same after reading, the value was a path of our own site.',
          'All 17 cases pass with Vitest 5.1.2 and need no running server.'
        ] }
    ],
    demos: [
      {
        title: 'The photo with an address of its own',
        intro: 'This is a small browser for the museum. Click on a kite, then try reload, back and forward. Then take away the file `@photo/page.tsx` and use the link in the photo.',
        markup: `<div class="demo-controls"><label class="pr-chk"><input type="checkbox" class="pr-page" checked><code>@photo/page.tsx</code><span>exists</span></label></div>
          <div class="demo-stage pr-win"><div class="pr-bar"><button type="button" class="pr-back">Back</button><button type="button" class="pr-fwd">Forward</button><button type="button" class="pr-load">Reload</button><code class="pr-addr"></code></div><div class="pr-view"></div></div><p class="demo-readout pr-read" aria-live="polite"></p>`,
        css: '.demo-controls .pr-chk{display:inline-flex;flex-direction:row;align-items:center;gap:8px}.pr-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}.pr-view{border:1px solid var(--border-strong,#64748b);border-radius:8px;padding:12px;min-height:150px}.pr-photo{border:2px solid #4ade80;border-radius:8px;padding:10px;margin-top:10px}:root[data-theme="light"] .pr-photo{border-color:#15803d}.pr-links{display:flex;flex-wrap:wrap;gap:8px}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = { 'box-kite': 'Box Kite', centipede: 'Long Centipede' };
          let hist, i;
          const hard = path => ({ path, kids: path === '/kites' ? 'list' : path.slice(7), photo: null });
          const push = e => { hist = hist.slice(0, i + 1); hist.push(e); i++; };
          const btn = (text, cls, fn) => { const b = G.el('button', { type: 'button', class: cls }, text); b.addEventListener('click', fn); return b; };
          const open = id => { push({ path: '/kites/' + id, kids: 'list', photo: id }); draw('Soft navigation: the list stays, and (.)[id] fills the slot photo.'); };
          const toList = () => { const had = hist[i].photo, keep = !$('.pr-page').checked; push({ path: '/kites', kids: 'list', photo: keep ? had : null }); draw(keep && had ? 'The address is /kites, but the photo stays: the slot has no page for it and keeps its content.' : 'Soft navigation to the list. The slot photo is empty.'); };
          function draw(text) {
            const e = hist[i], stuck = e.photo && e.path === '/kites', view = [];
            if (e.kids === 'list') view.push(G.el('strong', {}, 'All kites'), G.el('div', { class: 'pr-links' }, Object.keys(names).map(id => { const b = btn(names[id], 'pr-open-' + id, () => open(id)); b.disabled = !!e.photo; return b; })));
            else view.push(G.el('strong', {}, names[e.kids] + ', the full page'), G.el('div', { class: 'pr-links' }, btn('All kites', 'pr-list', toList)));
            if (e.photo) { const close = btn('Close', 'pr-close', () => { i--; draw('Closed with one step back in the history.'); }); close.disabled = !!stuck; view.push(G.el('div', { class: 'pr-photo' }, G.el('strong', {}, names[e.photo] + ', in the dialog'), G.el('div', { class: 'pr-links' }, close, btn('All kites', 'pr-list', toList)))); }
            G.put($('.pr-view'), view); G.put($('.pr-addr'), e.path); $('.pr-back').disabled = i === 0; $('.pr-fwd').disabled = i === hist.length - 1; G.put($('.pr-read'), text);
          }
          const reset = text => { hist = [hard('/kites')]; i = 0; draw(text); };
          $('.pr-back').addEventListener('click', () => { i--; draw('Back: the view that belongs to this entry returns.'); });
          $('.pr-fwd').addEventListener('click', () => { i++; draw('Forward: the view that belongs to this entry returns.'); });
          $('.pr-load').addEventListener('click', () => { hist[i] = hard(hist[i].path); draw('Hard navigation: ' + (hist[i].path === '/kites' ? 'the list.' : '[id] answers with the full page.')); });
          $('.pr-page').addEventListener('change', () => reset('The site was built again. You are at the list.'));
          reset('You are at the list.');
        },
        read: 'After a click you see the list with the photo. After a reload the same address shows the full page. Without the file, the link "All kites" in the photo changes only the address, and the photo stays until you reload. The demo imitates these rules; it does not run Next.js.'
      },
      {
        title: 'Whom does the proxy stop?',
        intro: 'The proxy sends everybody without a session cookie to `/login`. Choose a matcher and see what happens to five requests.',
        markup: `<div class="demo-controls"><label>Matcher <select class="mx-m"><option value="none">no matcher</option><option value="path">'/members/:path*'</option><option value="star">'/members/(.*)'</option><option value="not">'/((?!api|_next/static).*)'</option></select></label><label class="mx-chk"><input type="checkbox" class="mx-c"><span>session cookie</span></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Request</th><th scope="col">Proxy runs</th><th scope="col">Answer</th></tr></thead><tbody class="mx-rows"></tbody></table></div><p class="demo-readout mx-read" aria-live="polite"></p>`,
        css: '.demo-controls .mx-chk{display:inline-flex;flex-direction:row;align-items:center;gap:8px}.mx-rows .is-bad{color:#f87171;font-weight:700}.mx-rows .is-ok{color:#4ade80}:root[data-theme="light"] .mx-rows .is-bad{color:#b91c1c}:root[data-theme="light"] .mx-rows .is-ok{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const rules = { none: () => true, path: p => /^\/members(\/.*)?$/.test(p), star: p => /^\/members\/.*$/.test(p), not: p => !/^\/(api|_next\/static)/.test(p) };
          const list = [['/members', true], ['/members/plans', true], ['/_next/static/site.css', false], ['/kites', false], ['/apia', false]];
          const say = {
            none: 'Even the stylesheet is sent to the login. The page has no styles.', path: 'Exactly the two member pages are stopped.',
            star: 'The bare /members slips through, because this pattern wants a slash after it.', not: 'The stylesheet is free, but /kites is now closed to visitors, and /apia is skipped only because it begins with "api".'
          };
          function draw() {
            const m = $('.mx-m').value, cookie = $('.mx-c').checked;
            G.put($('.mx-rows'), list.map(([p, secret]) => {
              const runs = rules[m](p), stopped = runs && !cookie, right = cookie || stopped === secret;
              return G.el('tr', {}, G.el('th', { scope: 'row' }, p), G.el('td', {}, runs ? 'yes' : 'no'), G.el('td', { class: right ? 'is-ok' : 'is-bad' }, (stopped ? '307 to /login' : 'passes') + (right ? '' : ', wrong')));
            }));
            G.put($('.mx-read'), cookie ? 'With a cookie everybody passes. Whether it is a real one is checked beside the data.' : say[m]);
          }
          $('.mx-m').addEventListener('change', draw); $('.mx-c').addEventListener('change', draw); draw();
        },
        read: 'Only the member pages should be stopped. "Wrong" marks a request that is stopped although it is public, or that passes although it is for members. With the cookie nothing is stopped.'
      }
    ],
    mistakes: [
      { wrong: 'The photo works after a click, so the route is finished.', right: 'Press reload. Then the full page answers, and every slot without a page needs its `default.tsx`.' },
      { wrong: '`(..)` goes one folder up.', right: 'It goes one **segment** up. Groups such as `(museum)` and slots such as `@photo` are not counted.' },
      { wrong: 'I close the photo with a link to the list.', right: 'This adds a new entry to the history, and the slot keeps the photo if it has no page for `/kites`. Go back instead.' },
      { wrong: '`permanentRedirect()` always gives a 308.', right: 'In a page with an unknown `[id]`, the first answer was a 200. Known moves belong in `next.config.ts`.' },
      { wrong: 'The matcher leaves out `api`, so my pages are all covered.', right: 'It also leaves out `/apia` and everything else that begins with these letters. Write `api/`, and test the pattern with real paths.' },
      { wrong: 'The proxy checks the session, so the flight plans are safe.', right: 'The proxy is only the first question. The function that reads the plans must check the session itself.' },
      { wrong: '`next` begins with a slash, so it is one of our pages.', right: '`//evil.example` begins with a slash too. Read the value with `new URL()` and compare the origin.' }
    ],
    say: [
      'I use [id] for one segment, [...slug] for one or more, and double brackets if the bare path should match as well. The most exact folder wins, and params is a promise.',
      'For a photo above a list I need two pages for one address. The normal [id] page answers a reload or a shared link. A (.)[id] page in an @photo slot answers a click inside the app and shows a dialog. Closing means going back. Every slot gets a default file, for the reload.',
      'If an address has moved, I use a redirect in next.config: 308 for good, 307 for now. A rewrite keeps the address and shows content from elsewhere. I check the status with curl on a production build, because a redirect in a streamed page can come after the 200.',
      'proxy.ts, called middleware before version 16, runs after the config redirects and before the pages. I keep it small, with a tight matcher. It is not my lock: the session is checked in the function that reads the data, and the CVE from March 2025 shows why.'
    ],
    follow: [
      ['Why not simply open the photo with `useState`?', 'For a small preview that nobody shares, I would. But then a reload loses the photo, the Back button leaves the list, and nobody can send a link. If one of these matters, the photo needs an address. The price is a second page and a few small files.'],
      ['Could you use a search parameter instead, such as `/kites?photo=box-kite`?', 'Yes, and it is simpler: one page, and after a reload the photo is still above the list. I would choose it if the photo makes sense only together with the list. The intercepted route is better if the kite deserves a full page of its own, for search engines and for visitors from outside.'],
      ['Where would you put an A/B test for the home page?', 'In the proxy, as a rewrite that depends on a cookie. The address stays the same, and both pages can still be prepared in advance. The price: the proxy now runs for every visit to the home page.'],
      ['What if you have 5,000 old addresses?', 'One line with `:kite` can cover hundreds, so I look for patterns first. For the rest I would look the path up in a table in the proxy, with a matcher for the old area only, such as `/gallery`. That costs a lookup per request, but the list can change without a new build.'],
      ['Why was middleware renamed?', 'The documentation says that people mixed the word up with the middleware of Express. "Proxy" says that it stands in front of the app. The documentation recommends it only as a last resort.']
    ],
    quiz: [
      ['There are `rooms/[floor]` and `rooms/[[...place]]`. Who answers `/rooms/west`?', '`[floor]`. Both fit, but it is more exact than the catch-all.'],
      ['A layout has the slot `@tours` without `default.tsx`, and only `@wind` has the page `forecast`. What happens in 16.5.3?', 'The build stops and names the address and the slot.'],
      ['Nerys sends the address of an open photo. What does Lorcan see?', 'The full page of the kite. The first load of a document is never intercepted.'],
      ['The slot lies in `app/(museum)/kites/@photo`. Which mark catches `/kites/[id]`?', '`(.)[id]`. In the address we stand at `/kites`, since the group and the slot do not count.'],
      ['`curl` shows 200 for an old kite name, but the browser ends on the right page. Why?', 'The page had already sent its shell, and the redirect came afterwards through JavaScript.'],
      ['`redirects` and `proxy.ts` both know `/gallery/box-kite.html`. Who decides?', '`redirects`. It is asked first, and the proxy never sees this request.'],
      ['After a new matcher the site has no styles for visitors without a login. Your guess?', 'The proxy also runs for the stylesheet and sends it to `/login`. The browser gets HTML instead of CSS.']
    ],
    takeaways: [
      'The most exact folder wins: fixed name, `[id]`, then the catch-all.',
      'After a click a slot keeps its content. After a reload `default.tsx` answers.',
      'A photo with its own address needs two pages: `[id]` and `(.)[id]` in a slot.',
      'The marks count segments of the address, not folders.',
      'Closing means going back in the history, and the focus returns to the link.',
      '308 is for good, 307 is for now, and a rewrite leaves the address alone.',
      'Order: redirects, proxy, `beforeFiles`, files, `afterFiles`, dynamic folders, `fallback`.',
      'The proxy points the way. The lock is beside the data.'
    ],
    related: ['auth-security-nextjs', 'instant-back-forward', 'server-actions-route-handlers', 'url-driven-search-filters', 'app-router-rendering'],
    staff: [
      'Check the session in the function that reads the data, and use the proxy only for a quick and friendly answer.',
      'Compare the origin of every `next=` value before you redirect.',
      'Move old addresses with a list, a script and an end date for the fallback.',
      'Test the matcher with paths that must match and with paths that must not.'
    ],
    sources: [
      ['Next.js Docs: Dynamic Route Segments', 'https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes'],
      ['Next.js Docs: Parallel Routes', 'https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes'],
      ['Next.js Docs: Intercepting Routes', 'https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes'],
      ['Next.js Docs: proxy.js', 'https://nextjs.org/docs/app/api-reference/file-conventions/proxy'],
      ['Next.js Docs: redirects', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/redirects'],
      ['Next.js Docs: rewrites', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites'],
      ['GitHub Advisory: Authorization Bypass in Next.js Middleware (CVE-2025-29927)', 'https://github.com/advisories/GHSA-f82v-jwr5-mffw'],
      ['MDN: 308 Permanent Redirect', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/308']
    ],
    portal: {
      good: [
        'A shareable photo above a list: `[id]` for reloads and links, `(.)[id]` in an `@photo` slot for clicks, `default.tsx` returning `null`, and `router.back()` to close.',
        'Order of a request: config redirects, `proxy.ts`, rewrites, files, dynamic folders. The proxy only directs; the session is checked beside the data.'
      ],
      code: { lang: 'ts', tags: ['nextjs', 'routing', 'proxy'], src: "export function proxy(request: NextRequest) {\n  if (!request.cookies.has('session')) {\n    return NextResponse.redirect(new URL('/login', request.url));\n  }\n}\n// a sign, not a lock: check the session again beside the data\nexport const config = { matcher: ['/members/:path*'] };" }
    }
  });
})();
