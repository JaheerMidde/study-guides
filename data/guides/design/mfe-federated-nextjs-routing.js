(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-federated-nextjs-routing', {
    schema: 3,
    id: 'mfe-federated-nextjs-routing',
    track: 'design',
    order: 24,
    level: 'Hard',
    title: 'Who owns the URL? Routing in a federated Next.js platform',
    concepts: ['microfrontends', 'nextjs', 'routing', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can put several Next.js apps behind one address, so that every path has exactly one owner and nobody is sent back and forth.',
    ask: ['How many teams, and which paths belong to whom?', 'Do people often go from one area to another?', 'Is there one sign-in for all?', 'Are there languages in the address?'],
    plain: '`example.com/shop` comes from one Next.js app, `/account` from another, and visitors should not notice. You set it up, and strange things happen. `/account` shows an old page. Some pictures are missing. The browser jumps back and forth between `/shop` and `/shop/` until it gives up. Everything has the same cause: it is not settled **who owns the address**.',
    start: {
      know: 'You know the App Router, `<Link>`, and what a redirect is.',
      need: 'Each beginning of a path belongs to **exactly one** app. This stands in one table. In front there is a gate that reads the table and passes each request on. And whatever concerns the whole address, such as the slash at the end, languages or signing in, is decided in **one** place only.'
    },
    words: [
      ['Zone', 'An independent Next.js app that owns a part of the paths.'], ['Gate', 'The place in front that distributes requests.'], ['Rewrite', 'Fetch from another place, the address stays.'], ['Redirect', 'Send the browser to another address.'], ['assetPrefix', 'A name of its own for the files of an app.'], ['Soft navigation', 'Only the changed part is exchanged.'], ['Hard navigation', 'The browser loads the whole page again.'], ['Open redirect', 'A hole: your page sends people to a foreign one.'], ['Speculation Rules', 'The browser loads the next page in advance.']
    ],
    big: [
      { figure: 'gate' },
      { ordered: ['One table: who owns what?', 'The gate passes on.', 'Files of its own.', 'Links across the border.', 'Decide only once.', 'Signing in, and the way back.'] }
    ],
    lesson: [
      {
        title: 'Who owns what?',
        body: [
          { word: ['Zone', 'Each app gets one or more beginnings of paths. Write this down in **one** table that belongs to all teams together:'] },
          { play: { id: 'owner', title: 'Try it: ask the table', js: "const owners = [\n  { prefix: '/', zone: 'main' },\n  { prefix: '/shop', zone: 'shop' },\n  { prefix: '/account', zone: 'account' },\n  { prefix: '/shop/help', zone: 'main' },\n];\nconst under = (path, prefix) => prefix === '/' || path === prefix || path.startsWith(prefix + '/');\nconst ownerOf = path => owners.filter(o => under(path, o.prefix))\n  .sort((a, b) => b.prefix.length - a.prefix.length)[0].zone;\nfor (const p of ['/', '/shop/pen', '/shopping', '/shop/help', '/account']) console.log(p.padEnd(12), ownerOf(p));", task: 'Why does `/shopping` not belong to the shop?' } },
          'And a program should check it in the pipeline: does an app contain a page that does not belong to it? That happens easily if a path has moved and the old page was not deleted.',
          { play: { id: 'check', title: 'Try it: find foreign pages', js: "const ownerOf = p => p.startsWith('/account') ? 'account' : p.startsWith('/shop') ? 'shop' : 'main';\nconst pages = { main: ['/', '/about', '/account'], shop: ['/shop', '/shop/[id]'], account: ['/account'] };\nfor (const [app, list] of Object.entries(pages))\n  for (const p of list) if (ownerOf(p) !== app) console.log('ERROR:', app, 'still has', p + ', which belongs to', ownerOf(p));", task: 'Which app would answer `/account` if nobody noticed this?' } },
          { think: { q: 'By what do you cut the paths?', a: 'So that people rarely cross a border. Search, list and product belong together, since you go back and forth between them all the time.' } }
        ]
      },
      {
        title: 'The gate passes on',
        body: [
          { word: ['Gate', 'All requests arrive at one place: the main app, a proxy or the CDN.'] },
          { word: ['Rewrite', 'It fetches the page from the right app. The address in the browser does **not** change:'] },
          { lines: { title: 'next.config.js of the main app', lang: 'js', rows: [
            ['export default {', 'The configuration of the main app.'],
            ['  async rewrites() {', 'Next.js calls this function when it starts and reads the rules.'],
            ['    return {', 'Give back the rules.'],
            ['      beforeFiles: [', 'These rules are checked **before** the pages of the main app. So the main app cannot cover `/shop` by accident.'],
            ['        { source: \'/shop\', destination: `${process.env.SHOP_URL}/shop` },', 'The start page of the shop. The address of the shop app comes from an environment variable, so it can differ for each environment.'],
            ['        { source: \'/shop/:path*\', destination: `${process.env.SHOP_URL}/shop/:path*` },', 'All pages below it. `:path*` stands for any number of parts, and they are inserted again on the right.'],
            ['      ],', ''],
            ['    };', ''],
            ['  },', ''],
            ['};', '']
          ] } },
          { word: ['Redirect', 'Do not confuse this: a redirect tells the browser "go there". It makes a second request, and the address changes.'] },
          'A trap: with a plain list of rewrites, Next.js looks for its **own** page first. If the main app still has an old `/account`, this one is shown and not the new app. `beforeFiles` changes the order. Better still: delete the old page.',
          { think: { q: 'The paths stay the same (`/shop` leads to `/shop`). Why not leave the prefix out inside the shop app?', a: 'Then its own links and files would be wrong, because they do not know of the prefix. The same path inside and outside saves much trouble.' } }
        ]
      },
      {
        title: 'Files of its own',
        body: [
          'Each Next.js app loads its JavaScript from `/_next/static/…`. **All** of them. So the browser asks `example.com/_next/static/abc.js`, and the gate does not know which app this belongs to. It asks the main app, and gets 404.',
          { word: ['assetPrefix', 'So each zone gets a name of its own for its files:'] },
          { stepper: 'assets' },
          { code: { label: 'next.config.js of the shop', lang: 'js', src: "export default { assetPrefix: '/shop-static' };\n// at the gate in addition:\n// { source: '/shop-static/:path*', destination: `${SHOP_URL}/shop-static/:path*` }" } },
          { think: { q: 'The page appears, but no button works. Which clue leads you to the cause?', a: 'The network tab: some files under `/_next/` have 404. The HTML comes from the right app, but its JavaScript does not.' } }
        ]
      },
      {
        title: 'What belongs to everybody',
        body: [
          'Files of the apps are separated now. But a few addresses exist only **once** for the whole domain. Who delivers them?',
          { table: { title: 'Only one of each', head: ['Address', 'Who, and why'], rows: [
            ['`/robots.txt`, `/sitemap.xml`', 'the gate. The sitemap is a list that points to one sitemap for each zone.'],
            ['`/favicon.ico`, icons of the app', 'the main app'],
            ['`/sw.js`', 'only **one** service worker may stand at `/`. If two zones register one there, they take turns in replacing each other!'],
            ['`/api/…`', 'each zone gets its prefix, `/api/shop/…`'],
            ['`/_next/image`', 'each zone needs its own path here too, otherwise the main app makes the pictures of all'],
            ['cookies, `localStorage`', 'common for the whole domain. So names with a prefix: `shop.filter`']
          ] } },
          'The service worker is the nastiest trap.',
          "It lies at `/`, and so it catches the requests of **all** zones. If the shop team writes \"answer everything from the cache\" into it, they also break the account pages of others. So: one worker for the whole domain, and one team that owns it. Or a scope: `register('/shop/sw.js', { scope: '/shop/' })`.",
          { play: { id: 'common', title: 'Try it: who overwrites whom?', task: 'Give both zones a prefix. What does the program say?', js: "const zones = {\n  main: { files: ['/robots.txt', '/sw.js'], storage: ['theme'], cookies: ['session'] },\n  shop: { files: ['/sw.js', '/api/shop/list'], storage: ['filter', 'theme'], cookies: ['session', 'shop.ab'] },\n};\nfor (const kind of ['files', 'storage', 'cookies']) {\n  const owner = {};\n  for (const [zone, z] of Object.entries(zones)) for (const name of z[kind]) (owner[name] ??= []).push(zone);\n  for (const [name, who] of Object.entries(owner)) if (who.length > 1) console.log(kind.padEnd(8), name.padEnd(8), 'used by', who.join(' and '));\n}" } },
          'Not every double use is a mistake. `session` and `theme` are common **on purpose**. But this must be written down: who writes it, who only reads it, and which values are allowed.',
          { think: { q: 'After a release of the shop, visitors of the account page see old content. What do you suspect?', a: 'A service worker of the shop with the scope `/`. It also answers for the other zones. Limit its scope, or give it to one common team.' } }
        ]
      },
      {
        title: 'Links across the border',
        body: [
          { word: ['Soft navigation', 'Within a zone, `<Link>` exchanges only the changed part. State and scroll position of the layout stay.'] },
          { word: ['Hard navigation', 'Into another zone the browser must load everything again, since another app is there. `<Link>` would ask that app for something it cannot use. So take a normal `<a>`.'] },
          'Nobody can remember this. So write one component that asks the table:',
          { play: { id: 'link', title: 'Try it: which link?', js: "const ownerOf = p => p.startsWith('/shop') ? 'shop' : p.startsWith('/account') ? 'account' : 'main';\nconst link = (here, href) => ownerOf(href) === here ? '<Link>' : '<a>   ';\nfor (const href of ['/shop/pen', '/shop', '/account', '/about']) console.log(link('shop', href), href);", task: 'What changes when `/about` moves to the shop?' } },
          { word: ['Speculation Rules', 'So that the crossing is quick anyway, the browser can load the next page in advance, for example when the pointer rests on a link.'] },
          { think: { q: 'The basket number is in a React state. What happens when crossing?', a: 'It is gone, since the page is loaded again. So the truth must lie on the server or in a cookie, and each zone reads it from there.' } }
        ]
      },
      {
        title: 'Try it out before it is live',
        body: [
          'Each app runs alone on the computers of its team. Mistakes arise **between** them. How do you work on a page if you need the gate for it?',
          { ordered: ['**On your computer** only your own zone runs. All other paths go to the live site or to the test system. A small local gate reads the same table as the real one.', '**In the pull request** the preview of your zone is put behind the real gate, for you alone: a cookie `zone-shop=pr-812` tells the gate which version it should take.', '**After the merge** a handful of tests goes through all zones: start page, product, basket, account, back.'] },
          { lines: { title: 'Which version does the gate take?', lang: 'js', rows: [
            ['export function targetOf(request, owner) {', 'Runs in the gate for each request.'],
            ['  const wanted = request.cookies.get(`zone-${owner.zone}`)?.value;', 'Has someone asked for a preview?'],
            ['  if (wanted && /^pr-\\d+$/.test(wanted) && isStaff(request))', 'Only a harmless form, and only for signed-in colleagues.'],
            ['    return `https://${owner.zone}-${wanted}.preview.example`;', 'The host is **composed**, never taken over from the cookie.'],
            ['  return owner.live;', 'Everybody else: the live version.'],
            ['}', 'The end.']
          ] } },
          'The check in the third line is no decoration. If the gate took any address from the cookie, someone could send visitors to a foreign server under your name.',
          'Which tests are worth it across the zones? Only those that cross a border. Examples are crossing with a full basket, signing in halfway and coming back, the 404 page, and changing the language. Everything within one zone its own team tests.',
          { think: { q: 'Everybody works with the live version of the others. What do you not notice in this way?', a: 'That two **unreleased** changes do not fit together. So agree on changes across zones as with a contract: first both forms, then change over.' } }
        ]
      },
      {
        title: 'Decide only once',
        body: [
          'Now the jumping back and forth. The gate says: "`/shop/` with a slash is wrong, go to `/shop`." The shop app says: "without a slash is wrong, go to `/shop/`."',
          { play: { id: 'loop', title: 'Try it: back and forth', js: "const gate = p => p.endsWith('/') && p !== '/' ? p.slice(0, -1) : null;        // wants none\nconst shop = p => p.endsWith('/') ? null : p + '/';                              // wants one\nfunction visit(path, rules) {\n  const way = [path];\n  for (let i = 0; i < 6; i++) {\n    const next = rules.map(r => r(path)).find(Boolean);\n    if (!next) return way.join(' -> ') + '  fine';\n    way.push(path = next);\n  }\n  return way.join(' -> ') + ' ...  TOO MANY REDIRECTS';\n}\nconsole.log(visit('/shop', [gate, shop]));\nconsole.log(visit('/shop/', [gate]));", task: 'Browsers remember permanent redirects (308). What does this mean when trying things out?' } },
          'So: slashes, languages (`/en/…`), old addresses, `www` or not: only the gate decides about this. In the zones it is switched off.',
          { demo: 0 },
          { think: { q: 'Where does the 404 page come from?', a: 'From the zone that owns the path, in the common look. And the gate has one of its own for the case that a zone does not answer at all.' } }
        ]
      },
      {
        title: 'Signing in, and the way back',
        body: [
          'Signing in lives in **one** zone. It sets a cookie for the whole domain, and all others read it. Anyone who is not signed in goes to `/login?from=/account/orders`, and afterwards back again.',
          { word: ['Open redirect', 'Beware: anybody can write `from`. A mail with `example.com/login?from=//evil.example` looks genuine. After signing in, the person lands on a foreign page that looks exactly the same.'] },
          { play: { id: 'back', title: 'Try it: check the way back', js: "const HOME = 'https://example.com';\nfunction safe(value) {\n  if (!value?.startsWith('/')) return '/';\n  let url;\n  try { url = new URL(value, HOME); } catch { return '/'; }\n  if (url.origin !== HOME || url.pathname.startsWith('//')) return '/';\n  return url.pathname + url.search + url.hash;                 // put together again\n}\nfor (const v of ['/account/orders?p=2', '//evil.example', '/\\\\evil.example', 'https://evil.example', '/..//evil.example'])\n  console.log(v.padEnd(22), '->', safe(v));", task: 'Which of these would get through with only `startsWith("/")`?' } },
          'And a second trap: behind the gate, a zone sees its **inner** address, for example `shop.internal:3001`. If it builds a redirect from it, the browser is sent there. So always redirect with a path that begins with a slash.',
          { demo: 1 },
          { think: { q: 'Does each zone have to check the rights itself, although the gate already asks for the cookie?', a: 'Yes. The gate is only a convenience. The zone may also be reachable by other ways, and only it knows which order belongs to whom.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Zones or parts in one page?', body: [
        'With Module Federation, several teams can draw on **one** page. This is only necessary if something must go on while changing the page, such as a video. Zones are simpler and more robust.'
      ] },
      { title: 'Different Next.js versions', body: [
        'With zones no problem, since each one is an app of its own. So one can be updated after the other. This is one of their greatest advantages.'
      ] },
      { title: 'Search engines', body: [
        'They see only one site. Canonical addresses must show the outer address, not the inner one. And one sitemap index lists the sitemaps of all zones.'
      ] },
      { title: 'Trying it out locally', body: [
        'Nobody wants to start five apps. So the gate runs locally, and all zones except your own point to the test environment.'
      ] }
    ],
    walk: [
      'The table and everything that is made from it:',
      { code: { label: 'routes.js', lang: 'js', src: "export const owners = [\n  { prefix: '/', zone: 'main' },\n  { prefix: '/shop', zone: 'shop', assets: '/shop-static' },\n  { prefix: '/account', zone: 'account', assets: '/account-static' },\n];\nconst under = (path, prefix) => prefix === '/' || path === prefix || path.startsWith(prefix + '/');\n\nexport const ownerOf = path => owners\n  .filter(o => under(path, o.prefix))\n  .sort((a, b) => b.prefix.length - a.prefix.length)[0].zone;\n\n// for next.config.js of the main app\nexport function rewritesFor(urls) {\n  return owners\n    .filter(o => o.zone !== 'main')\n    .toSorted((a, b) => b.prefix.length - a.prefix.length)\n    .flatMap(o => [o.prefix, o.assets].flatMap(p => [\n      { source: p, destination: urls[o.zone] + p },\n      { source: `${p}/:path*`, destination: `${urls[o.zone]}${p}/:path*` },\n    ]));\n}\n\n// for the pipeline: does an app have pages that belong to others?\nexport const foreignPages = (zone, pages) => pages.filter(p => ownerOf(p) !== zone);\n\n// for /login?from=...\nexport function safeReturn(value, home) {\n  if (typeof value !== 'string' || !value.startsWith('/')) return '/';\n  let url;\n  try { url = new URL(value, home); } catch { return '/'; }\n  if (url.origin !== home || url.pathname.startsWith('//')) return '/';\n  return url.pathname + url.search + url.hash;\n}" } },
      'And the link that everybody uses:',
      { code: { label: 'AppLink.jsx', lang: 'jsx', src: "import Link from 'next/link';\nimport { ownerOf } from './routes';\n\nexport function AppLink({ href, ...rest }) {\n  const same = href.startsWith('/') && ownerOf(href.split(/[?#]/)[0]) === process.env.NEXT_PUBLIC_ZONE;\n  return same ? <Link href={href} {...rest} /> : <a href={href} {...rest} />;\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['owners', 'One table. Gate, links and pipeline read the same one.'],
        ['[o.prefix, o.assets]', 'The files go to the same zone as the pages.'],
        ['url.pathname + …', 'Never pass on the raw text.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Changing the rule at the gate and leaving the old page in the main app.', right: 'Delete it, and let the pipeline look for foreign pages.' },
      { wrong: 'Two zones without `assetPrefix`.', right: 'Each one needs its own name for its files.' },
      { wrong: '`<Link>` into another zone.', right: '`<a>`, chosen by a shared component.' },
      { wrong: 'Each zone decides about the slash at the end.', right: 'Only the gate does.' },
      { wrong: 'Checking the way back with `startsWith("/")`.', right: 'Read it with `URL`, compare the origin, put it together again.' },
      { wrong: 'A service worker at `/` that belongs to one zone.', right: 'It catches the requests of all zones. Limit the scope, or one common worker with one owner.' }
    ],
    say: [
      'Each beginning of a path belongs to exactly one app. This stands in one table, from which the gate gets its rules, the links their kind, and the pipeline its check for foreign pages.',
      'I begin with zones: independent Next.js apps behind one gate that passes on with rewrites. Each has its own `assetPrefix`, otherwise its files are looked for in the wrong app.',
      'Within a zone changes are soft, between zones the browser loads again. So I cut in such a way that people rarely cross the border.',
      'Slashes, languages and old addresses are decided only at the gate. Signing in lives in one zone. The way back is read, compared with your own origin and put together again.'
    ],
    follow: [
      ['How do you keep header and footer the same?', 'As a shared package with a version. Each zone builds it in. If something urgent has to appear everywhere at once, such as a notice, the header loads it as data.'],
      ['What happens if one zone fails?', 'Only its paths. The gate shows a page of its own: "The shop cannot be reached right now. Your account works." With links to what works.'],
      ['Can the gate try out something with a part of the people?', 'Yes, it can decide by a cookie to which version of a zone it passes on. The decision has to be part of the cache key.'],
      ['Who may change the table?', 'Everybody may propose it, and both teams concerned have to agree. It is a file in a repository, so that you see who changed what and when.'],
      ['What exists only once in a platform with several zones?', 'robots.txt, sitemap, icons, the service worker at the root, cookies and the storage of the browser. For each of these there is one owner and a prefix for the names.']
    ],
    quiz: [
      ['What stands in the table?', 'Which beginning of a path belongs to which app.'],
      ['What is the difference between rewrite and redirect?', 'With a rewrite the address stays, with a redirect the browser goes elsewhere.'],
      ['Why does each zone need an `assetPrefix`?', 'All apps otherwise use `/_next/`, and the gate does not know whom to ask.'],
      ['Which link leads into another zone?', 'A normal `<a>`.'],
      ['How do endless redirects come about?', 'Two places decide differently about the same thing.'],
      ['What is an open redirect?', 'Your page sends people to an address that someone else has chosen.'],
      ['Two zones both register `/sw.js`. What happens?', 'They replace each other in turn, because there is only one worker per scope.']
    ],
    takeaways: [
      'One path, one owner.',
      'One table for everybody.',
      'Files need a name of their own.',
      'Decide only once.',
      'Never trust the way back.'
    ],
    figures: [
      {
        id: 'gate', viewBox: '0 0 360 180', title: 'One address, three apps',
        desc: 'example.com gate passes /shop to shop, /account to account, rest to main.',
        caption: 'The visitor only sees `example.com`. The gate reads the table.',
        svg: `${B(4, 66, 96, 48, 'f-grey', 'browser')}${A('M102 90 H128')}${B(132, 60, 80, 60, 'f-yellow', 'gate', 'table')}${A('M214 76 L246 40')}${A('M214 90 H246')}${A('M214 104 L246 140')}${B(250, 10, 106, 48, 'f-blue', 'main', 'the rest')}${B(250, 66, 106, 48, 'f-green', 'shop', '/shop')}${B(250, 122, 106, 48, 'f-green', 'account', '/account')}`
      }
    ],
    steppers: [
      {
        id: 'assets', viewBox: '0 0 360 150', title: 'Whose file is it?',
        desc: 'Without prefix goes to main and 404; with prefix goes to shop.',
        svg: frames([['/_next/abc.js', 0, 'The page comes from the shop. Now the browser wants its JavaScript.'], ['/_next/abc.js', 1, 'This path does not say whose it is. The gate asks the main app, and there the file does not exist: 404.'], ['/shop-static/abc.js', 2, 'With a name of its own the gate knows: this belongs to the shop.']].map(([p, k, t]) => [t, `${B(4, 50, 170, 46, k === 1 ? 'f-red' : 'f-yellow', p)}${(k === 1 ? B(246, 14, 108, 46, 'f-red', 'main', '404') : B(246, 14, 108, 46, 'f-grey', 'main'))}${(k === 2 ? B(246, 88, 108, 46, 'f-green', 'shop', '200') : B(246, 88, 108, 46, 'f-grey', 'shop'))}${k === 1 ? A('M176 66 L242 42') : ''}${k === 2 ? A('M176 80 L242 106') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Who decides about the slash?',
        intro: 'Set what the gate and the shop want, and open `/shop`.',
        markup: `<div class="demo-controls"><label>Gate <select class="sl-g"><option value="0">does not care</option><option value="1" selected>without slash</option><option value="2">with slash</option></select></label><label>Shop <select class="sl-s"><option value="0">does not care</option><option value="1">without slash</option><option value="2" selected>with slash</option></select></label></div><div class="demo-stage"><p class="sl-w"></p></div><p class="demo-readout sl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), R = [() => null, p => p.endsWith('/') ? p.slice(0, -1) : null, p => p.endsWith('/') ? null : p + '/'];
          function draw() { const rs = [R[+$('.sl-g').value], R[+$('.sl-s').value]]; let p = '/shop'; const w = [p]; let ok = false; for (let i = 0; i < 6; i++) { const n = rs.map(r => r(p)).find(Boolean); if (!n) { ok = true; break; } w.push(p = n); } $('.sl-w').textContent = w.join(' → ') + (ok ? '' : ' → …'); G.put($('.sl-r'), ok ? (w.length > 1 ? 'One redirect, then the page.' : 'The page comes at once.') : 'Too many redirects. The browser gives up.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'It works as soon as only one of them has an opinion.'
      },
      {
        title: 'Where does the way back lead?',
        intro: 'Type what stands behind `from=`.',
        markup: `<div class="demo-stage"><label>from= <input type="text" class="bk-i" value="//evil.example/login" autocomplete="off" spellcheck="false"></label><p>Only checked for a slash at the beginning: <b class="bk-a"></b></p><p>Checked with URL: <b class="bk-b"></b></p></div><p class="demo-readout bk-r" aria-live="polite"></p>`,
        css: `.bk-i{width:min(300px,80%)}`,
        js(root, G) {
          const $ = s => root.querySelector(s), H = 'http' + 's:' + '//example.com';
          function draw() { const v = $('.bk-i').value; let a = 'example.com/', b = '/'; if (v.startsWith('/')) { try { const u = new URL(v, H); a = u.host + u.pathname; if (u.origin === H && !u.pathname.startsWith('//')) b = u.pathname + u.search; } catch { a = 'error'; } } G.put($('.bk-a'), a); G.put($('.bk-b'), 'example.com' + b); G.put($('.bk-r'), a.startsWith('example.com') || a === 'error' ? 'This one is harmless.' : 'The simple check sends people to a foreign site: ' + a); }
          $('.bk-i').addEventListener('input', draw); draw();
        },
        read: 'Two slashes at the beginning mean: the same protocol, but another site.'
      }
    ],
    prereqs: [['migrate-monolith-to-mfe', 'the door in front of old and new'], ['app-router-rendering', 'how Next.js builds a page'], ['mfe-remote-entry-contracts', 'what parts promise each other']],
    related: ['migrate-monolith-to-mfe', 'mfe-remote-entry-contracts', 'mfe-ssr-versions-hydration-cache', 'mfe-auth-bff-step-up', 'app-router-rendering'],
    staff: [
      'Exceptions in the check have a date.',
      'More than three zones: the gate is not one of the apps.',
      'The header as a package, first ask why it changes.',
      'One zone locally, all others from the test environment.'
    ],
    sources: [
      ['Next.js: Multi-zones', 'https://nextjs.org/docs/app/guides/multi-zones'],
      ['Next.js: rewrites, and their order', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites'],
      ['Next.js: assetPrefix', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/assetPrefix'],
      ['Next.js: trailingSlash', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/trailingSlash'],
      ['MDN: Speculation Rules API', 'https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API'],
      ['OWASP: Unvalidated Redirects and Forwards', 'https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html'],
      ['MDN: URL constructor', 'https://developer.mozilla.org/en-US/docs/Web/API/URL/URL']
    ],
    portal: {
      good: ['One owner per beginning of a path, in one table (longest match, up to the slash). The gate, the link component and a pipeline check for foreign pages all read it. A forgotten old page in the main app wins over a plain rewrite: delete it, or use `beforeFiles`.', 'Zones: `<Link>` within, `<a>` across, and an `assetPrefix` of its own, otherwise its files give 404. Slash and languages are decided only at the gate, or redirects go back and forth. Read the way back after signing in with `URL`, compare the origin, and put it together again.'],
      code: { lang: 'js', tags: ['nextjs', 'multi-zones', 'routing', 'open redirect'], src: "const under = (path, prefix) => prefix === '/' || path === prefix || path.startsWith(prefix + '/');\nconst ownerOf = path => owners.filter(o => under(path, o.prefix))\n  .sort((a, b) => b.prefix.length - a.prefix.length)[0].zone;\n\nfunction safeReturn(value, home) {                 // /login?from=...\n  if (!value?.startsWith('/')) return '/';\n  let url;\n  try { url = new URL(value, home); } catch { return '/'; }\n  if (url.origin !== home || url.pathname.startsWith('//')) return '/';\n  return url.pathname + url.search + url.hash;     // never the raw text\n}" }
    }
  });
})();
