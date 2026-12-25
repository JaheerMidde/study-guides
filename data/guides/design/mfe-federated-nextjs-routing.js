(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the address bar, the gate, and which of four zones answers.
  const fr = (addr, on, note, k = 'd-dim', kind = 'f-green') => `${B(14, 34, 270, 40, 'f-yellow', [addr, M])}${T(149, 22, 'the address', S + ' d-mid')}${A('M284 54 H318')}${B(322, 34, 90, 40, 'f-blue', ['the gate', R])}${['main', 'tickets', 'shop', 'members'].map((z, i) => B(436 + i * 68, 34, 66, 40, z === on ? kind : 'f-none', [z, z === on ? R : S])).join('')}${T(576, 22, 'four apps', S + ' d-mid')}${A('M412 54 H433')}${T(360, 116, note, k + ' d-small d-mid')}`;

  registerGuide('mfe-federated-nextjs-routing', {
    schema: 2,
    id: 'mfe-federated-nextjs-routing', track: 'design', order: 24, level: 'Hard',
    title: 'Who owns the URL? Routing in a federated Next.js platform',
    concepts: ['microfrontends', 'nextjs', 'routing', 'architecture'],
    verified: '2026-12-25',
    goal: 'The website of Ravenscar Castle consists of four Next.js apps, but visitors see one address. After the tickets had moved into an app of their own, the first page still showed last year\'s prices, while all pages behind it were right. Nobody had made a mistake in the new app. By the end of this guide you will be able to say for each address who answers it, find four traps of such a setup before your visitors do, and decide when a page change may be a real one.',
    question: ['Five teams build one platform with Next.js, each with an app of its own. Everything runs under one domain. Who decides which app answers an address? How do links, redirects, sign-in and "not found" work across the borders?'],
    ask: [
      'Two apps both have a page `/tickets`. **Which one** does the visitor get?',
      'Why may a `<Link>` not lead into **another** app?',
      'The browser jumps back and forth between `/tickets` and `/tickets/`. Who is to blame?',
      'After signing in, one should get back to where one came from. How does this become a **security hole**?'
    ],
    plain: 'Several teams each build a part of one website. How do you make sure that every address belongs to exactly one of them, and that visitors do not notice the borders?',
    expects: [
      'That each address has **exactly one** owner, written down in one place.',
      'That a program **checks** it, and not a meeting.',
      'That you know **zones**, and why the change between them loads a new page.',
      'That redirects, slashes and languages are decided in **one** place.',
      'That addresses for going back are **checked**.'
    ],
    words: [
      ['Zone', 'An independent Next.js app that answers certain paths of the domain.'],
      ['Gate', 'The place that all requests pass, and that sends them to the zones. A proxy, a CDN, or one of the apps.'],
      ['`rewrites`', 'A rule in Next.js: fetch this path from somewhere else, the address in the browser stays the same.'],
      ['`redirect`', 'An answer to the browser: please go to this other address.'],
      ['`assetPrefix`', 'A name of its own in front of the JavaScript and CSS files of a zone.'],
      ['Soft change', 'Only the content is exchanged. The page stays, with its memory.'],
      ['Hard change', 'The browser loads a completely new page.'],
      ['Shadow', 'A page that hides another one, because it is found first.'],
      ['Open redirect', 'A page that sends people to any address that somebody has written into the link.'],
      ['Speculation Rules', 'A note to the browser which pages it may already load in the background.'],
      ['Shell', 'With parts loaded at run time: the app around them, which alone changes the address.']
    ],
    prereqs: [['migrate-monolith-to-mfe', 'the door in front of old and new'], ['app-router-rendering', 'how Next.js builds a page'], ['mfe-remote-entry-contracts', 'what parts promise each other']],
    analogy: {
      title: 'one castle, four stewards',
      paras: [
        'Ravenscar has one gate and four stewards: one for the courtyard, one for tickets, one for the shop, one for the members\' tower. At the gate hangs a plan that says which door belongs to whom. Whoever asks for "tickets" is taken to Rosamund, whatever door she has built inside.',
        'Last spring, the tickets moved from the courtyard into a house of their own. The sign on the plan was changed. But the old ticket office in the courtyard still stood there, with the lights on. And because visitors pass the courtyard first, they went in there and bought at the old price. The plan was right. Only nobody had looked whether there was still an **old door** somewhere.'
      ]
    },
    figures: [
      {
        id: 'table', viewBox: '0 0 720 218', title: 'One table, and each path has one owner',
        desc: 'The gate reads a table. /tickets belongs to the zone tickets, /shop to shop, /members and /login to members, everything else to main. The files under /tickets-static also go to tickets.',
        caption: 'The gate does not look into the apps. It only knows **beginnings** of paths. The longest one that fits wins.',
        svg: `${B(14, 84, 110, 56, 'f-yellow', ['visitor', R], ['one address', S])}${A('M124 112 H158')}${B(162, 24, 250, 176, 'f-blue', ['the gate', 'd-bold d-small'], ['/tickets', M], ['/tickets-static', M], ['/shop', M], ['/members  /login', M], ['/  everything else', M])}${[['tickets', 'Rosamund'], ['shop', 'its own team'], ['members', 'its own team'], ['main', 'Cornelius']].map(([z, w], i) => `${A(`M412 ${64 + i * 32} L522 ${36 + i * 48}`, '-good')}${B(526, 16 + i * 48, 180, 40, 'f-green', [`${z}: ${w}`, R])}`).join('')}`
      },
      {
        id: 'shadow', viewBox: '0 0 720 212', title: 'The old page stands in front of the new one',
        desc: 'With normal rewrites, Next.js first looks for a page of its own. /tickets still exists in main, so it answers with the old prices. /tickets/sat does not exist there, so the rewrite takes effect, and the zone answers. With beforeFiles, the rewrite comes first.',
        caption: 'Tried out with Next.js 16.5: exactly **one** address was wrong, and all others were right. Such mistakes are found late.',
        svg: `${T(14, 34, '/tickets', 'd-mono d-bold')}${A('M110 29 H146')}${B(150, 10, 230, 40, 'f-red', ['page in main? yes, the old one', R])}${T(396, 35, 'last year&#39;s prices', 'd-bad d-small')}${T(14, 94, '/tickets/sat', 'd-mono d-bold')}${A('M130 89 H146')}${B(150, 70, 230, 40, 'f-grey', ['page in main? no', R])}${A('M380 90 H412')}${B(416, 70, 130, 40, 'f-blue', ['rewrite', R])}${A('M546 90 H578', '-good')}${B(582, 70, 124, 40, 'f-green', ['zone', R])}${T(14, 160, 'beforeFiles', 'd-mono d-bold')}${A('M130 155 H146')}${B(150, 136, 230, 40, 'f-blue', ['rewrite first', R])}${A('M380 156 H578', '-good')}${B(582, 136, 124, 40, 'f-green', ['zone', R])}${T(360, 204, 'better still: delete the old page, and have it checked', S + ' d-mid')}`
      },
      {
        id: 'pingpong', viewBox: '0 0 720 178', title: 'With a slash, without a slash, with a slash ...',
        desc: 'Main wants addresses without a slash at the end, the zone with one. /tickets/ is sent to /tickets by main. /tickets is sent to /tickets/ by the zone. After six requests, still no page.',
        caption: 'Each app is right by its **own** rule. Measured: 308, 308, 308 ... until the browser gives up.',
        svg: `${B(14, 60, 180, 48, 'f-yellow', ['/tickets', 'd-mono d-bold'])}${B(526, 60, 180, 48, 'f-yellow', ['/tickets/', 'd-mono d-bold'])}${L('M104 60 V26 H616')}${A('M616 26 V56')}${L('M616 108 V146 H104')}${A('M104 146 V112')}${B(260, 8, 200, 36, 'f-red', ['tickets: please with a slash', R])}${B(260, 128, 200, 36, 'f-red', ['main: please without', R])}`
      },
      {
        id: 'inside', viewBox: '0 0 720 190', title: 'The app behind the gate does not know its own address',
        desc: 'The visitor asks for ravenscar.example/tickets/go. The gate passes it on to localhost:4712. In the zone, request.url is http://localhost:4712/tickets/go. If one builds the target of a redirect from it, the visitor is sent to localhost:4712/login. A target that begins with a slash is right.',
        caption: 'This also worked in testing, since there the visitor **was** on localhost. In the tests with real servers it showed at once.',
        svg: `${B(14, 24, 200, 48, 'f-yellow', ['ravenscar.example', M])}${A('M214 48 H266')}${B(270, 24, 90, 48, 'f-blue', ['gate', R])}${A('M360 48 H412')}${B(416, 24, 290, 48, 'f-grey', ['zone, sees localhost:4712', M])}${T(14, 116, 'new URL(&#39;/login&#39;, request.url)', M)}${A('M290 111 H412')}${B(416, 92, 290, 38, 'f-red', ['http://localhost:4712/login', M])}${T(14, 166, 'Location: /login', M)}${A('M290 161 H412', '-good')}${B(416, 142, 290, 38, 'f-green', ['stays on the domain', R])}`
      },
      {
        id: 'which', viewBox: '0 0 720 186', title: 'Zones, or parts in one page?',
        desc: 'Zones: whole pages, change by reloading, apps completely independent, simple. Parts at run time: several teams on one page, no reloading, the shell alone owns the address, much more effort.',
        caption: 'Begin with zones. Take the right side only for places at which reloading really **hurts**.',
        svg: `${B(14, 20, 338, 150, 'f-green', ['zones', 'd-bold d-small'], ['a path belongs to an app', S], ['changing loads a new page', S], ['each app has its own Next.js version', S], ['if one fails, the others run', S])}${B(368, 20, 338, 150, 'f-yellow', ['parts loaded at run time', 'd-bold d-small'], ['several teams on one page', S], ['music or a chat goes on', S], ['only the shell changes the address', S], ['shared versions, more that can fail', S])}`
      }
    ],
    steppers: [{
      id: 'visit', viewBox: '0 0 720 132', title: 'A visitor, seven addresses',
      desc: 'Seven frames with the address, the gate and the four zones. 1: / goes to main. 2: /tickets by a normal link, new page from tickets. 3: /tickets/sat by Link, soft change within tickets. 4: /ticketshop is not tickets, goes to main. 5: /login?from=/tickets/sat goes to members. 6: back to /tickets/sat, checked. 7: tickets is down, only its pages are affected.',
      svg: `<g class="step-frame" data-caption="Step 1: the start page. No special rule fits, so main answers.">${fr('/', 'main', 'everything that nobody else owns')}</g>
        <g class="step-frame" data-caption="Step 2: a click on tickets. This is another app, so it is a normal link, and the browser loads a new page. That costs a moment, once.">${fr('/tickets', 'tickets', 'hard change: another app', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 3: now Saturday. This is the same app, so a Link from Next.js, and only the content is exchanged. Most clicks are of this kind, if the borders are in the right place.">${fr('/tickets/sat', 'tickets', 'soft change: the same app', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: somebody types ticketshop. It begins with the same letters, but it is not tickets. The rule goes up to the slash. Main shows its page for not found.">${fr('/ticketshop', 'main', 'not found, in the look of main')}</g>
        <g class="step-frame" data-caption="Step 5: to book, one has to sign in. That is the job of members, for all zones. The address says where one came from.">${fr('/login?from=/tickets/sat', 'members', 'one place for signing in')}</g>
        <g class="step-frame" data-caption="Step 6: afterwards back to Saturday. But first the address is checked: does it begin with one slash, and does it stay on our own site? The cookie is valid for the whole domain, so tickets knows the visitor.">${fr('/tickets/sat', 'tickets', 'checked, then sent back', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the tickets app has crashed. Everything under /tickets answers with an error, all others go on as normal. The gate should show a page of its own here, for the bare 500 of the test helps nobody.">${fr('/tickets', 'tickets', 'only this zone is affected', 'd-warn', 'f-red')}</g>`
    }],
    bigPicture: [
      'The address is the only thing that all teams share, whether they want to or not. It stands in bookmarks, in search engines, on posters. So it needs an owner like a room needs a key. The answer to the question in the title is: **one team per beginning of a path, and one table that says so**.',
      { figure: 'table' },
      'Most mistakes do not arise because the table is wrong. They arise because apps do not keep to it. An old page is still there. An app sends people to an address that does not belong to it. Two apps have different opinions about a slash. That is why this guide is mostly about checking.'
    ],
    stepsIntro: ['Cornelius looks after the main app with the gate, Rosamund after the tickets. For this guide, two real Next.js 16.5 apps were built and run behind each other, in five variants, and asked with real requests. The table and its check have six tests, and they were also let loose on the folders of these apps. How it looks in a browser was not tested.'],
    steps: [
      {
        title: 'zones or parts at run time?',
        body: [
          { figure: 'which' },
          'Next.js itself recommends zones: each app answers certain paths, and in front stands a gate. The price is that the change between two apps loads a new page. So ask: how often do people change back and forth between them? From the start page to the tickets once, that is fine. Between a list and its details twenty times, that belongs in **one** app.',
          'Parts that are loaded into one page at run time are worth it if something has to go on, such as music or a conversation. Then the shell is the only one that may change the address. A part says "somebody wants to go to Saturday", and the shell does it. With the App Router and server rendering, this is hard work, so you should have a good reason.'
        ]
      },
      {
        title: 'one table, checked by a program',
        body: [
          'A small file in a shared package says who owns what. The rules for the gate are made from it, and so is the check. It asks three things. Does a path stand there twice? Is the longest one taken, and is it compared up to the slash, so that `/ticketshop` does not end up with the tickets? And: does each app **only** have pages that belong to it?',
          { figure: 'shadow' },
          'The third question is the one that is forgotten. The check goes through the folder `app` of each zone and compares. In the lab it found the old page at once: "main has /tickets, but that belongs to tickets". It takes less than a second, and runs with each change.'
        ]
      },
      {
        title: 'files of its own for each zone',
        body: [
          'Each Next.js app puts its JavaScript under `/_next/static/`. With two apps on one domain, the browser asks for a file of the tickets, and the gate sends the question to main. `assetPrefix: \'/tickets-static\'` solves this, together with a rule in the gate.',
          'Without it, the lab showed something nasty: of six files, **four** arrived and two gave a 404. The four are parts of Next.js that are the same in both apps. As soon as one app has another version, all six are missing. So the page works a little, with one team, today.',
          'The same goes for `/api` and for pictures under `/_next/image`. They too need a home that shows to whom they belong, for instance `/tickets/api/...`.'
        ]
      },
      {
        title: 'links across the border',
        body: [
          { stepper: 'visit' },
          'Within an app: `<Link>`. To another app: a normal `<a>`. If a `<Link>` leads into another zone, Next.js tries to fetch the page in advance and to exchange only the content. According to the documentation this does not work across zones. You get useless requests, and the change comes late.',
          'Nobody should have to remember this. A component `<SiteLink>` asks the table and takes the right one. If the shop moves into an app of its own next year, one line in the table changes, and all links are right again.',
          'And the hard change can become nearly as quick as a soft one. With Speculation Rules, one tells the browser that it may already load the tickets page when the mouse is over the link. Browsers that do not know this ignore it.'
        ]
      },
      {
        title: 'slashes, languages, redirects: decide once',
        body: [
          { figure: 'pingpong' },
          'With or without a slash at the end, capital letters, `/fr/` for French, old addresses from before: all of this is decided at the **gate**, once, before a zone is asked. The zones have the same setting or none at all. In the lab, one different line (`trailingSlash`) was enough for a page that nobody could open any more.',
          'Take everything behind the question mark along when redirecting. Otherwise the numbers of the advertising department disappear, and they will find out in three weeks.',
          { figure: 'inside' },
          'And do not build a target from `request.url`. Behind the gate, a zone only sees its inner address. In the lab, the visitor was sent to `http://localhost:4712/login`. `redirect(\'/login\')` from Next.js was right.'
        ]
      },
      {
        title: 'signing in, and the way back',
        body: [
          'One zone signs people in, for all of them. The cookie is valid for the whole domain, is `HttpOnly`, and no zone reads out of it by itself who somebody is; they ask the server. Then `/login?from=/tickets/sat` sends the person back.',
          { callout: { kind: 'warn', paras: ['If one simply takes over what stands in `from`, anybody can write a link with your domain that leads to their site: `/login?from=https://evil.example`. People have just signed in and trust it. And it is harder to check than it looks. `//evil.example` begins with a slash and is a foreign site. `/..//evil.example` got through the first version of the check in this guide, because `..` disappears when the address is read.'] } },
          'So: read it with `new URL` against your own address, compare the origin, and give out only path, search and anchor, never the text that came in.'
        ]
      },
      {
        title: 'not found, broken, and who notices?',
        body: [
          'Each zone has its page for "not found", and all look the same, because they come from the shared package. If a zone is down, the gate answers. In the lab this was a bare 500. In operation, a page belongs there that says "Tickets are not available at the moment, the castle is open", and it lies at the gate and not in the zone.',
          'Measure per zone: how many answers with 404 and 500, how quick is the first page after changing over. And look for the pages with more than two redirects in a row. There is nearly always one.',
          { table: { title: 'Who decides what?', head: ['Question', 'Gate', 'Zone'], rows: [
            ['Which app answers?', 'Yes', 'No'],
            ['Slash, language, old addresses', 'Yes', 'No'],
            ['What does the page show?', 'No', 'Yes'],
            ['Is this person allowed to?', 'No', 'Yes, on its server'],
            ['Page when a zone is down', 'Yes', 'Cannot']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, answer the question in the title in one sentence first: "Each beginning of a path belongs to exactly one team, it stands in a table, and a program checks that the apps keep to it." Then draw the gate with four apps behind it. If somebody asks what can go wrong, you have four examples that really happened: the old page in front of the new one, the slash, the inner address, and the way back after signing in.',
      'And do not forget the simplest question: do these teams need apps of their own at all? One Next.js app with folders for each team has none of these problems. Zones pay off if teams wait for each other, or if one part has to be able to move at a different speed for years.'
    ],
    staffIntro: 'A staff-level answer adds four points: how an address moves, where the gate should stand, the shared header, and what it looks like while developing.',
    staffPoints: [
      { title: 'An address changes its owner', body: [
        'The guided tours move from main to the tickets. Order: first the new pages are there under the same path, reachable only with a special header. Then the line in the table changes, with a way back. Then the old pages are deleted, and the check is told to be strict.',
        { callout: { kind: 'staff', paras: ['Until then, both exist, and that is allowed for a limited time. So the check needs a list of exceptions with a **date**: "main may have /guided-tours until 15 January". After that it turns red. Without a date, the exception stays, and in spring somebody buys at the old price.'] } }
      ] },
      { title: 'Where does the gate stand?', body: [
        'One of the Next.js apps can be the gate, with `rewrites`. That is the quickest way to begin. But then a failure of main takes all others with it, and each change of the table needs a release of main. With more than three zones I would put it into the CDN or a proxy that nobody releases together with pages. The table stays the same. It is only read by somebody else.'
      ] },
      { title: 'The header that all of them have', body: [
        'Four apps, one header, with the number of things in the basket. As a package, it is quick and safe, but after a change four teams have to release. Put together at the gate, it is the same everywhere at once, but the gate now does more than it should. I would begin with the package and let the number in the basket come from the browser. If the header changes more than once a month, I ask why first.'
      ] },
      { title: 'Developing without starting four apps', body: [
        'Rosamund wants to start the tickets on her computer and nothing else. So the gate can also run locally: her zone from her own computer, all others from the test environment. This only works if the zones find each other by the table and not by fixed addresses in the code. It is a day of work and decides whether people like the setup.'
      ] }
    ],
    walks: [
      { label: 'next.config.js: zone and gate', lang: 'js',
        code: `// apps/tickets/next.config.js
export default {
  assetPrefix: '/tickets-static',          // no trailingSlash of its own
};

// apps/main/next.config.js: main is the gate here
const TICKETS = process.env.TICKETS_URL;
export default {
  async rewrites() {
    return {
      beforeFiles: [                       // before main looks for a page of its own
        { source: '/tickets', destination: \`\${TICKETS}/tickets\` },
        { source: '/tickets/:path+', destination: \`\${TICKETS}/tickets/:path+\` },
        { source: '/tickets-static/:path+', destination: \`\${TICKETS}/tickets-static/:path+\` },
      ],
    };
  },
};`,
        notes: [
          'If `rewrites` returns a plain list, main looks for a page of its own first. With `beforeFiles` it does not. Both were tried out with Next.js 16.5.',
          'Before Next.js 15, the zone needed a rule of its own for its files. That is no longer necessary.',
          'Whoever uses Server Actions in a zone has to list the outer domain in `serverActions.allowedOrigins`.'
        ] },
      { label: 'routes.js: the table and three questions', lang: 'js',
        code: `// One table for all teams. Whoever stands here owns the path and everything below it.
export const zones = {
  main:    { owns: ['/'] },
  tickets: { owns: ['/tickets', '/guided-tours'] },
  shop:    { owns: ['/shop'] },
  members: { owns: ['/members', '/login'] },
};

const under = (path, prefix) => prefix === '/' || path === prefix || path.startsWith(prefix + '/');

export function ownerOf(path, table = zones) {
  const [name] = Object.entries(table)
    .flatMap(([zone, { owns }]) => owns.filter(p => under(path, p)).map(p => [zone, p.length]))
    .sort((a, b) => b[1] - a[1])[0];                       // the longest one wins
  return name;
}

// Inside a zone Next changes the page by itself. To another zone it has to be a real link.
export function linkKind(from, href, table = zones) {
  const url = new URL(href, 'https://castle.example');
  if (url.origin !== 'https://castle.example') return 'outside';
  return ownerOf(url.pathname, table) === from ? 'Link' : 'a';
}

// After signing in, go back to where one came from. But only on our own site.
export function safeReturn(value, fallback = '/') {
  if (typeof value !== 'string') return fallback;
  let url;
  try { url = new URL(value, 'https://castle.example'); } catch { return fallback; }
  if (url.origin !== 'https://castle.example' || !value.startsWith('/')) return fallback;
  if (url.pathname.startsWith('//')) return fallback;        // "/..//evil.example" ends up like this
  return url.pathname + url.search + url.hash;
}`,
        notes: [
          '`ownerOf` needs both: comparing up to the slash, and the longest one first.',
          '`safeReturn` never gives back the text that came in, but what `URL` has read from it. The line with the two slashes was missing at first.'
        ] },
      { label: 'check.js: do the apps keep to it?', lang: 'js',
        code: `// In the pipeline of each zone: does it only have pages that belong to it?
import fs from 'node:fs';
import path from 'node:path';
import { ownerOf, zones } from './routes.js';

export function pagesOf(appDir) {
  return fs.readdirSync(appDir, { recursive: true })
    .filter(f => /(^|\\/)(page|route)\\.[jt]sx?$/.test(f.split(path.sep).join('/')))
    .map(f => path.dirname(f).split(path.sep).filter(s => s !== '.' && !/^[(@]/.test(s)))   // (group), @slot
    .filter(parts => !parts.some(p => p.startsWith('_')))
    .map(parts => '/' + parts.join('/'));
}

export const strays = (zone, pages, table = zones) => pages
  .filter(page => ownerOf(page, table) !== zone)
  .map(page => \`\${zone} has \${page}, but that belongs to \${ownerOf(page, table)}\`);

export function doubles(table = zones) {
  const all = Object.entries(table).flatMap(([zone, { owns }]) => owns.map(p => [p, zone]));
  return all.filter(([p], i) => all.findIndex(([q]) => q === p) !== i).map(([p, zone]) => \`\${p} also stands with \${zone}\`);
}`,
        notes: [
          'In the pipeline of each zone: `assert.deepEqual(strays(\'main\', pagesOf(\'app\')), [])`.',
          'With a language at the front, such as `/[lang]/tickets`, the first piece has to be removed before asking the table.'
        ] },
      { label: 'SiteLink.jsx: nobody has to remember it', lang: 'jsx',
        code: `import NextLink from 'next/link';
import { linkKind } from '@castle/routes';

const ZONE = process.env.NEXT_PUBLIC_ZONE;         // 'tickets', set when building

export function SiteLink({ href, ...rest }) {
  return linkKind(ZONE, href) === 'Link'
    ? <NextLink href={href} {...rest} />           // only the content is exchanged
    : <a href={href} {...rest} />;                 // another app: a real page change
}`,
        notes: ['The function behind it is tested. The component itself was not run.', 'A lint rule that forbids `next/link` outside this file makes sure that it is really used.'] },
      { label: 'what the two apps answered', lang: 'text',
        code: `Next.js 16.5, main in front, tickets behind it

/                                      200  main
/tickets, /tickets/sat                 200  tickets
/anything, main has app/[slug]         200  main

main still has app/tickets/page.jsx
  /tickets                             200  main, the OLD page
  /tickets/sat                         200  tickets
  the same with beforeFiles            200  tickets

trailingSlash only in the zone
  /tickets  308  /tickets/  308  /tickets  308  /tickets/ ...

without assetPrefix, 6 files            404 200 404 200 200 200
with assetPrefix, 6 files               200 200 200 200 200 200

redirect('/login') in the zone         -> /login
new URL('/login', request.url)         -> http://localhost:4712/login

tickets is switched off                /tickets 500, /about 200`,
        notes: ['By the way, a page such as `app/[slug]` in main does **not** get in front of the zone. Next.js looks at normal rewrites before pages with parameters.'] }
    ],
    demos: [
      {
        title: 'Who answers?',
        intro: 'Type an address of the castle. The table and the rules are those of the guide.',
        markup: `<div class="demo-controls"><label>Address <input type="text" class="zn-in" value="/tickets/sat" spellcheck="false" autocomplete="off"></label><label>I am in <select class="zn-from"><option value="main">main</option><option value="tickets">tickets</option><option value="shop">shop</option><option value="members">members</option></select></label><label><input type="checkbox" class="zn-old"> main still has the old /tickets page</label><label><input type="checkbox" class="zn-before"> beforeFiles</label></div>
          <div class="demo-stage"><ul class="zn-list"></ul></div><p class="demo-readout zn-read" aria-live="polite"></p>`,
        css: '.zn-list{list-style:none;margin:0;padding:0;display:grid;gap:6px}.zn-list li{border:1px solid var(--line);border-radius:8px;padding:8px 10px;font-size:14px}.zn-list .zn-on{border-color:#16a34a;border-width:2px;font-weight:600}.zn-list .zn-bad{border-color:#dc2626;border-width:2px;font-weight:600}',
        js(root, G) {
          const $ = s => root.querySelector(s), Z = { main: ['/'], tickets: ['/tickets', '/guided-tours'], shop: ['/shop'], members: ['/members', '/login'] }, under = (p, x) => x === '/' || p === x || p.startsWith(x + '/');
          function show() { const v = $('.zn-in').value.trim(); if (!/^\/(?![/\\])/.test(v)) { G.put($('.zn-list'), []); return G.put($('.zn-read'), 'Please begin with exactly one slash. Two of them would lead to another site.'); } const p = v.split(/[?#]/)[0], best = Object.entries(Z).flatMap(([z, o]) => o.filter(x => under(p, x)).map(x => [z, x])).sort((a, b) => b[1].length - a[1].length)[0], shadow = $('.zn-old').checked && !$('.zn-before').checked && p === '/tickets', real = shadow ? 'main' : best[0];
            G.put($('.zn-list'), Object.entries(Z).map(([z, o]) => G.el('li', { class: z === real ? (shadow ? 'zn-bad' : 'zn-on') : '' }, `${z}: ${z === 'main' ? 'everything else' : o.join(', ')}`))); G.put($('.zn-read'), shadow ? 'It belongs to tickets, but main answers with its old page. The check in the pipeline would have found it.' : `${real} answers, because of "${best[1]}". From ${$('.zn-from').value} it is ${$('.zn-from').value === real ? 'a <Link>, only the content changes' : 'a normal <a>, a new page is loaded'}.`); }
          $('.zn-in').addEventListener('input', show); for (const c of ['.zn-from', '.zn-old', '.zn-before']) $(c).addEventListener('change', show); show();
        },
        read: 'Try /ticketshop, /login?from=/shop and /guided-tours/dungeon. Then /tickets with the old page.'
      },
      {
        title: 'Back to where one came from',
        intro: 'What stands in from? Choose an example, and compare three ways of checking it. The last one is that of the guide.',
        markup: `<div class="demo-controls"><label>from= <select class="bk-in"></select></label></div>
          <div class="demo-stage"><table class="bk-t"><thead><tr><th scope="col">Check</th><th scope="col">leads to</th><th scope="col">own site?</th></tr></thead><tbody class="bk-b"></tbody></table></div><p class="demo-readout bk-read" aria-live="polite"></p>`,
        css: '.bk-t{width:100%;border-collapse:collapse;font-size:14px}.bk-t th,.bk-t td{text-align:left;padding:8px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}',
        js(root, G) {
          // What the browser makes of each value, worked out beforehand with new URL(value, own address).
          const $ = s => root.querySelector(s), own = 'castle.example', rows = [
            ['//evil.example/login', ['evil.example/login', 'evil.example/login', own + '/'], 'It begins with a slash, and yet it is a foreign site.'],
            ['/\\evil.example', ['evil.example/', 'evil.example/', own + '/'], 'Browsers read a backslash here like a slash.'],
            ['/..//evil.example', ['castle.example//evil.example', 'castle.example//evil.example', own + '/'], 'The first jump stays at home. But whoever sends on only the path that was read, which is "//evil.example", sends people away.'],
            ['evil.example without a slash', ['castle.example/evil.example', own + '/', own + '/'], 'Harmless here, but the check does not have to guess.'],
            ['/tickets/sat?guests=2', ['castle.example/tickets/sat?guests=2', 'castle.example/tickets/sat?guests=2', 'castle.example/tickets/sat?guests=2'], 'This is how it is meant. All three lead to the same place.']], names = ['none', 'begins with a slash', 'read, compare, rebuild'];
          G.put($('.bk-in'), rows.map(([v], i) => G.el('option', { value: i }, v)));
          function show() { const [, to, note] = rows[+$('.bk-in').value]; G.put($('.bk-b'), names.map((n, i) => G.el('tr', {}, [G.el('td', {}, n), G.el('td', {}, to[i]), G.el('td', {}, to[i].startsWith(own) ? 'yes' : 'NO')]))); G.put($('.bk-read'), note); }
          $('.bk-in').addEventListener('change', show); show();
        },
        read: 'Nothing is opened here. The table shows where each value would lead.'
      }
    ],
    mistakes: [
      { wrong: 'Changing the rule at the gate and leaving the old page there.', right: 'It stands in front of the new one. Delete it, and have a program check that no app has foreign pages.' },
      { wrong: 'Two zones without `assetPrefix`.', right: 'Some files arrive by chance, others give a 404. Each zone needs a name of its own for its files.' },
      { wrong: '`<Link>` into another zone.', right: 'Next.js fetches what it cannot use. A normal `<a>`, chosen by a shared component.' },
      { wrong: 'Each zone decides about slashes and languages.', right: 'Then two rules can send the browser back and forth. Decide it at the gate.' },
      { wrong: '`new URL(\'/login\', request.url)` in a zone.', right: 'There stands the inner address. Send a path that begins with a slash.' },
      { wrong: 'Checking the way back with `startsWith(\'/\')`.', right: '`//evil.example` begins with a slash. Read it, compare the origin, rebuild it.' },
      { wrong: 'The gate shows the bare error when a zone is down.', right: 'A page at the gate says what does not work and what does.' }
    ],
    say: [
      'Each beginning of a path belongs to exactly one team. This stands in one table, from which the gate gets its rules. And a program checks in each pipeline that an app only has pages that belong to it. Otherwise an old page stands in front of a new one, and nobody notices.',
      'I would begin with zones: independent Next.js apps behind one gate. Within a zone, changes are soft; between zones, the browser loads a new page. So I cut in such a way that people rarely cross the border, and use a link component that asks the table.',
      'Each zone gets its own `assetPrefix`. Slashes, languages and old addresses are decided at the gate, and only there, or two apps send the browser back and forth. A zone never builds redirects from the address of its request, since behind the gate it sees an inner one.',
      'Signing in lives in one zone, with a cookie for the whole domain. The address for the way back is read, compared with our own origin and put together anew. Parts loaded at run time I would take only where something has to go on during the change, and then only the shell may touch the address.'
    ],
    follow: [
      ['How do you keep the basket when the browser loads a new page?', 'It must not live only in the memory of the page. What belongs to the person lies on the server, and each zone asks there. What is only a small thing, such as an open filter, belongs into the address or into `sessionStorage`. This sounds like a restriction, but it is a good test: whatever gets lost with a hard change would also get lost when reloading, and people do that all the time.'],
      ['Could the gate also decide by the user, for a trial?', 'Yes. In Next.js, a `proxy.js` can look at a cookie and choose another zone. But the answer must then be cached per variant and not per address, and the decision has to stay the same for each person. I would use it for moving, not as a permanent state. Each rule in the gate that needs more than the path makes it slower and harder to understand.'],
      ['What about different versions of Next.js in the zones?', 'With zones that is no problem, and it is one of the best reasons for them. Each app brings its own React and its own Next.js. What they share is the table, the look and the cookie. A team can upgrade on its own. It costs a bit of data, since the visitor loads React again when crossing over for the first time, unless both happen to have exactly the same files.'],
      ['How do search engines see this?', 'As one site, if you do it right. One sitemap that is put together from the parts of the zones, `canonical` with the outer address, and one form for each address, so with or without a slash, but not both. The inner addresses of the zones must not be reachable from outside, or they turn up in the search results. In my experience, that last thing is the one that gets forgotten.'],
      ['Who is allowed to change the table?', 'Everybody may propose, and the owner of the path has to agree, both of them if a path moves. That can be written down as code owners in the repository. The check runs along with it. I would not appoint a committee. If a new path is needed once a month, a merge request is enough. If there is a fight about paths every week, then the cut between the teams is wrong, and no table helps.']
    ],
    quiz: [
      ['Who owns `/ticketshop` if tickets owns `/tickets`?', 'Main. The comparison goes up to the slash.'],
      ['Main still has `app/tickets/page.jsx` and a normal rewrite for `/tickets`. Who answers?', 'Main, with the old page. With `beforeFiles`, the zone.'],
      ['Why did four of six files arrive without `assetPrefix`?', 'They are the same in both apps. This is chance and not a solution.'],
      ['Which kind of link leads into another zone?', 'A normal `<a>`. Next.js cannot change softly there.'],
      ['/tickets, /tickets/, /tickets ... What is the matter?', 'Main and the zone have different rules for the slash.'],
      ['Why is `request.url` in a zone a bad basis for a redirect?', 'It contains the inner address behind the gate.'],
      ['Why is `from.startsWith(\'/\')` not enough?', '`//evil.example` also begins with a slash and leads to a foreign site.']
    ],
    takeaways: [
      'One owner for each beginning of a path.',
      'One table, and a program that checks the apps.',
      'An old page stands in front of a new zone.',
      'Soft within a zone, hard between them.',
      'Files of a zone have a name of their own.',
      'Slash and language: once, at the gate.',
      'No redirects from the inner address.',
      'Read the way back, compare it, rebuild it.'
    ],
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
      good: [
        'One owner per path prefix (longest match, up to the slash) in one table that feeds the gate, plus a pipeline check that each app only has its own pages. In Next.js 16.5 a leftover `app/tickets/page` in the main app won over a plain rewrite; `beforeFiles` or deleting it fixes that.',
        'Zones: `<Link>` inside, `<a>` across, own `assetPrefix` (without it 2 of 6 files gave 404). Trailing slash and locale are decided once, or 308s ping-pong. Never redirect with `new URL(x, request.url)` in a zone (inner host leaks). Rebuild return addresses from `URL` after an origin check.'
      ],
      code: { lang: 'js', tags: ['Next.js', 'multi-zones', 'routing', 'open redirect'], src: "const under = (path, prefix) => prefix === '/' || path === prefix || path.startsWith(prefix + '/');\nconst ownerOf = path => owners.filter(o => under(path, o.prefix))\n  .sort((a, b) => b.prefix.length - a.prefix.length)[0].zone;\n\nfunction safeReturn(value, fallback = '/') {        // /login?from=...\n  let url;\n  try { url = new URL(value, ORIGIN); } catch { return fallback; }\n  if (url.origin !== ORIGIN || !value.startsWith('/')) return fallback;\n  if (url.pathname.startsWith('//')) return fallback;   // from \"/..//evil.example\"\n  return url.pathname + url.search + url.hash;          // never the raw text\n}" }
    }
  });
})();
