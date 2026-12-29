(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('routing-and-proxy', {
    schema: 3,
    id: 'routing-and-proxy',
    track: 'next',
    order: 4,
    level: 'Medium',
    title: 'Routing in depth and proxy.ts: dynamic, parallel and intercepting routes, redirects, rewrites and what a proxy should do',
    concepts: ['nextjs', 'routing', 'proxy', 'redirects', 'parallel routes', 'intercepting routes'],
    verified: '2026-12-29',
    goal: 'After this guide you can read the folder names of a Next.js app, build a picture that opens above a list, and use redirects and `proxy.ts` correctly.',
    ask: ['What is the difference between **`[id]`**, **`[...slug]`** and **`[[...slug]]`**?', 'How do you build a picture that opens **above a list** and has its **own address**?', 'What is the difference between a **redirect** and a **rewrite**?', 'What should **`proxy.ts`** do, and why is it not enough as a **security check**?'],
    plain: 'In Next.js, folders make the addresses. What do all the brackets, the @ and the dots in the folder names mean?',
    start: {
      know: 'You know that `app/about/page.jsx` becomes the address `/about`.',
      need: 'We go from simple to special: first variable parts, then two pages at the same time, then what happens **before** a page is found.'
    },
    words: [
      ['Segment', 'One part of the address between two slashes.'], ['Dynamic segment', 'A folder in brackets that fits any value.'], ['Catch-all', '`[...slug]`: takes several segments at once.'], ['Route group', 'A folder in round brackets. It does not appear in the address.'], ['Parallel route', 'A folder with `@`: a second place in the layout.'], ['Intercepting route', 'A folder with `(.)`: takes over a click inside the app.'], ['Redirect', 'Sends the visitor to another address.'], ['Rewrite', 'Shows other content, the address stays.'], ['Proxy', 'Code that runs before the page. Formerly called middleware.']
    ],
    big: [
      { figure: 'folders' },
      { table: { title: 'The signs in folder names', head: ['Sign', 'Meaning'], rows: [['`[id]`', 'any value, exactly one segment'], ['`[...slug]`', 'one or more segments'], ['`[[...slug]]`', 'none, one or more'], ['`(shop)`', 'only for order, not in the address'], ['`@modal`', 'a second place in the layout'], ['`(.)id`', 'takes over the click on a neighbour']] } }
    ],
    lesson: [
      {
        title: 'Variable parts of the address',
        body: [
          { word: ['Segment', '`/products/7/reviews` has three segments.'] },
          { word: ['Dynamic segment', '`app/products/[id]/page.jsx` fits `/products/7`, `/products/8` and so on. The value is in `params`:'] },
          { code: { label: 'app/products/[id]/page.jsx', lang: 'jsx', src: "export default async function Page({ params }) {\n  const { id } = await params;     // a promise, so await\n  return <h1>Product {id}</h1>;    // id is always a text\n}" } },
          { word: ['Catch-all', '`app/docs/[...slug]` fits `/docs/a/b/c`. `slug` is then the list `[\'a\', \'b\', \'c\']`. With double brackets, `/docs` alone fits too.'] },
          'If several folders fit, the **most exact** one wins: `products/new` before `products/[id]` before `[...slug]`.',
          { demo: 0 },
          { think: { q: '`/products/new` and a folder `[id]`: which page appears if there is no folder `new`?', a: 'The one with `[id]`, and `id` is the text "new". So always check whether the id is valid.' } }
        ]
      },
      {
        title: 'How does Next.js find the right folder?',
        body: [
          'Imagine all folders as a tree. The address is cut at each `/`, and Next.js goes down one level for each piece. At each level the order is: exact name, then `[id]`, then `[...slug]`.',
          { play: { id: 'router', title: 'Try it: a small router', task: 'Add `/products/new/print`. Which folder wins?', js: "const routes = ['/products', '/products/new', '/products/[id]', '/products/[id]/reviews', '/[...slug]'];\n\nconst rank = piece => piece.startsWith('[...') ? 2 : piece.startsWith('[') ? 1 : 0;\nconst cut = path => path.split('/').filter(Boolean);\n\nfunction fits(route, path) {\n  const r = cut(route), p = cut(path), params = {};\n  for (let i = 0; i < r.length; i++) {\n    if (r[i].startsWith('[...')) { params[r[i].slice(4, -1)] = p.slice(i); return p.length > i ? params : null; }\n    if (p[i] === undefined) return null;\n    if (r[i].startsWith('[')) params[r[i].slice(1, -1)] = p[i];\n    else if (r[i] !== p[i]) return null;\n  }\n  return r.length === p.length ? params : null;\n}\nconst sorted = [...routes].sort((a, b) => cut(a).map(rank).join('') < cut(b).map(rank).join('') ? -1 : 1);\n\nfor (const path of ['/products/new', '/products/7', '/products/7/reviews', '/a/b/c']) {\n  const hit = sorted.find(route => fits(route, path));\n  console.log(path.padEnd(21), '->', hit.padEnd(23), JSON.stringify(fits(hit, path)));\n}" } },
          "Everything in `params` is **text**. `/products/7` gives `'7'` and not the number 7. So convert it and check: `Number(id)` can also be `NaN`. Special characters arrive encoded, for example a space as `%20`. Read them with `decodeURIComponent`.",
          'The values after the `?` are not part of the folders. They come as `searchParams`, also a promise. And watch out: `?tag=a&tag=b` gives a list, and `?tag=a` a single text. Your code must handle both.',
          { think: { q: 'In a client component you need the id from the address. How do you get it?', a: 'With `useParams()`. For the whole path there is `usePathname()`, and for the part after the `?` `useSearchParams()`. All three come from `next/navigation`.' } }
        ]
      },
      {
        title: 'What happens at a click on a Link?',
        body: [
          'A normal `<a>` throws the page away and loads a new one. `<Link>` does something else, in three steps:',
          { ordered: ['**Before the click:** as soon as the link becomes visible, Next.js already fetches the static part of the target (prefetch). This only happens in the finished build, not in `next dev`.', '**At the click:** it compares the old and the new address. Layouts that both have in common **stay**, with their state. Only the part below is fetched and exchanged.', '**Afterwards:** it changes the address, scrolls up, and tells screen readers the title of the new page.'] },
          { table: { title: 'What stays from /shop/pens to /shop/bags?', head: ['Part', 'What happens?'], rows: [
            ['`app/layout.jsx`', 'stays, also a playing video in it'],
            ['`app/shop/layout.jsx`', 'stays, a filled search field keeps its text'],
            ['`app/shop/[kind]/page.jsx`', 'is exchanged'],
            ['`template.jsx`', 'is built again']
          ] } },
          'This is quick, but it has consequences. A layout does **not** run again at a click. So a check for the login in it would not run either. And a layout does not get `searchParams`, because they could be outdated.',
          'For very long lists with hundreds of links, the prefetching can cause many requests. Switch it off there with `prefetch={false}`.',
          { think: { q: 'When do you use `router.push` and not `<Link>`?', a: 'When the way goes on **after** an action, for example after saving. For everything that people click, take `<Link>`. It is a real link: right click, new tab and keyboard work.' } }
        ]
      },
      {
        title: 'Groups for order',
        body: [
          { word: ['Route group', '`app/(shop)/cart/page.jsx` has the address `/cart`. The round brackets are only for you.'] },
          'What for? So that different areas get **different layouts**, without a word in the address:',
          { lines: { title: 'Two areas', lang: 'text', rows: [
            ['app/(shop)/layout.jsx', 'Layout with a cart icon.'],
            ['app/(shop)/cart/page.jsx', '→ `/cart`'],
            ['app/(legal)/layout.jsx', 'Simple layout only with text.'],
            ['app/(legal)/imprint/page.jsx', '→ `/imprint`']
          ] } },
          { think: { q: 'What happens with `app/(shop)/info/page.jsx` and `app/(legal)/info/page.jsx`?', a: 'Both would have the address `/info`. The build reports an error.' } }
        ]
      },
      {
        title: 'A picture above the list, with its own address',
        body: [
          'You know this from picture sites: a click opens the picture above the list, and the address changes. If you **reload**, or send the link to someone, a full page appears instead.',
          'So the same address has two faces. For this you need two folders:',
          { word: ['Parallel route', '`@modal` is a second place in the layout. It gets its content as a prop with the same name.'] },
          { word: ['Intercepting route', '`(.)[id]` in it says: "If someone clicks on `/photos/7` **inside the app**, show me here instead."'] },
          { code: { label: 'the folders', lang: 'text', src: "app/photos/\n  layout.jsx              { children, modal }\n  page.jsx                the list, /photos\n  [id]/page.jsx           the full page, /photos/7\n  @modal/\n    default.jsx           return null\n    (.)[id]/page.jsx      the picture in a window" } },
          { stepper: 'photo' },
          { lines: { title: 'app/photos/layout.jsx', lang: 'jsx', rows: [
            ['export default function Layout({ children, modal }) {', 'The second place arrives as a prop.'],
            ['  return <>{children}{modal}</>;', 'List and window stand next to each other.'],
            ['}', 'The end of the layout.']
          ] } },
          { think: { q: 'What is `default.jsx` with `return null` for?', a: 'After a reload, Next.js does not know what stood in `@modal`. `default` says: nothing. Without it you would get an error page.' } }
        ]
      },
      {
        title: 'Close it properly',
        body: [
          'The window is opened by an address, so it is closed by going **back**:',
          { lines: { title: 'PhotoDialog.jsx', lang: 'jsx', rows: [
            ['\'use client\';', 'A dialog needs the browser.'],
            ['import { useRouter } from \'next/navigation\';', 'The function that gives access to the router.'],
            ['export function PhotoDialog({ children }) {', 'The content of the photo comes from outside.'],
            ['  const router = useRouter();', 'The router can change the page.'],
            ['  const ref = useRef(null);', 'A ref to the `<dialog>` element.'],
            ['  useEffect(() => { ref.current.showModal(); }, []);', 'Open it as a real dialog after the first drawing. A ref is only filled by then.'],
            ['  return (', ''],
            ['    <dialog ref={ref} onClose={() => router.back()} aria-label="Photo">', '`onClose` fires for every way of closing. Then one step back in the history, to the list.'],
            ['      <form method="dialog"><button>Close</button></form>', 'In a form with `method="dialog"`, the button closes the dialog without any JavaScript.'],
            ['      {children}', 'The photo.'],
            ['    </dialog>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          'Not with a link to `/photos`: this would add a **new** entry to the history. The user would then have to press "Back" twice.',
          { think: { q: 'Would a simple `useState` not be enough for the window?', a: 'It would, if nobody needs to share the picture. But then the address does not change, "Back" leaves the page, and a reload loses the picture.' } }
        ]
      },
      {
        title: 'Redirect or rewrite?',
        body: [
          { word: ['Redirect', '"This has moved." The browser gets a new address and asks again. The user sees it in the address bar.'] },
          { word: ['Rewrite', '"I will fetch it for you." The address stays, but the content comes from somewhere else.'] },
          { lines: { title: 'next.config.js', lang: 'js', rows: [
            ['export default {', 'The configuration of the app.'],
            ['  async redirects() {', 'A list of redirects. The browser is told to go to another address.'],
            ['    return [{ source: \'/old-shop\', destination: \'/shop\', permanent: true }];', 'The old address has moved for good. `permanent: true` sends the code 308.'],
            ['  },', ''],
            ['  async rewrites() {', 'A list of rewrites. The address in the browser stays the same.'],
            ['    return [{ source: \'/blog/:path*\', destination: \'https://blog.example.com/:path*\' }];', 'Requests under `/blog` are fetched from another server and passed on. The visitor does not notice.'],
            ['  }', ''],
            ['};', '']
          ] } },
          { table: { title: 'The numbers', head: ['Code', 'Meaning', 'Browser remembers it'], rows: [['308', 'moved for good', 'yes, for a long time'], ['307', 'only for now', 'no'], ['404', 'does not exist', '']] } },
          { think: { q: 'You are not sure whether the new address will stay. 307 or 308?', a: '307. Browsers remember a 308, and you can hardly take it back.' } }
        ]
      },
      {
        title: 'proxy.ts: small and early',
        body: [
          { word: ['Proxy', 'One file next to `app/`. It runs **before** the page, for every address that fits the `matcher`. Up to version 15 it was called `middleware.ts`.'] },
          { lines: { title: 'proxy.ts', lang: 'ts', rows: [
            ['import { NextResponse, type NextRequest } from \'next/server\';', '`NextResponse` builds answers. `type` in front of the second name means: only a type, it disappears at the build.'],
            ['export function proxy(request: NextRequest) {', 'This function runs before the page.'],
            ['  if (!request.cookies.has(\'session\')) {', 'It only asks whether there **is** a session cookie. It does not check whether it is valid.'],
            ['    const login = new URL(\'/login\', request.url);', 'The address of the login page on the same website.'],
            ['    login.searchParams.set(\'next\', request.nextUrl.pathname);', 'Remember where the visitor wanted to go, so that the login can lead back there.'],
            ['    return NextResponse.redirect(login);', 'Send the visitor to the login.'],
            ['  }', ''],
            ['}', ''],
            ['export const config = { matcher: [\'/account/:path*\'] };', 'Run only for addresses under `/account`. All others are not slowed down.']
          ] } },
          'Good for: sending visitors without a session to the login, choosing a language, an A/B test. **Not** for: loading data or long calculations, because every request waits for it.',
          '**It is a sign, not a lock.** It only checks whether a cookie is there, not whether it is valid. And in 2025 there was a security hole with which you could skip the middleware completely. So check the session **again, where the data is read**.',
          { demo: 1 },
          { think: { q: 'After the login you send the user to `next` from the address. What can go wrong?', a: 'Someone sends a link with `next=//evil.example`. After the login your site leads to a false one. Allow only addresses of your own: compare the `origin`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The order', body: [
        'First redirects from the config, then `proxy.ts`, then rewrites, then fixed files and pages, last the dynamic folders. If a redirect in the config is enough, you do not need the proxy.'
      ] },
      { title: '(..) counts segments', body: [
        '`(.)` means the same level, `(..)` one level up, `(...)` from the root. It counts **segments** of the address, not folders. `@modal` and `(shop)` do not count.'
      ] },
      { title: 'Several slots', body: [
        'A dashboard can have `@sales` and `@visitors`. Each part loads on its own, and has its own `loading.jsx` and `error.jsx`.'
      ] },
      { title: '5,000 old addresses', body: [
        'Do not put them into the config. Keep them in a table and look them up in the page that would otherwise show a 404, or in the proxy with a very fast store.'
      ] }
    ],
    walk: [
      'A safe check for the address after the login. This is a small function that is often asked for:',
      { play: { id: 'safe', title: 'Try it: may we go there?', wait: 100, js: "function safeNext(next, origin) {\n  try {\n    const url = new URL(next, origin);\n    return url.origin === origin ? url.pathname + url.search : '/';\n  } catch {\n    return '/';\n  }\n}\n\nconst origin = 'https://example.com';\nfor (const next of ['/account?tab=2', '//evil.example/x', 'https://evil.example', '/\\\\evil.example', '']) {\n  console.log(JSON.stringify(next), '->', safeNext(next, origin));\n}", task: 'Why is `next.startsWith(\'/\')` not enough? Test it with the second line.' } },
      'And the check where the data is read. This is the real lock:',
      { code: { label: 'lib/orders.js', lang: 'js', src: "import 'server-only';\nimport { cookies } from 'next/headers';\n\nexport async function getMyOrders() {\n  const token = (await cookies()).get('session')?.value;\n  const user = token ? await findUserBySession(token) : null;\n  if (!user) throw new Error('Not logged in');\n  return db.orders.findMany({ userId: user.id });\n}", notes: [
        '**The session is really checked** in the database, not only whether a cookie exists.',
        '**`userId: user.id`** comes from the session, never from the address.',
        '**However someone gets here**, with or without the proxy: without a valid session there is no data.'
      ] } }
    ],
    mistakes: [
      { wrong: 'The picture opens after a click, so it is finished.', right: 'Reload the page. Then the full page and `default.jsx` must work.' },
      { wrong: 'Closing with a link to the list.', right: 'Go back with `router.back()`.' },
      { wrong: '`(..)` goes one folder up.', right: 'One segment of the address up. Groups and slots do not count.' },
      { wrong: 'The proxy protects the account page.', right: 'It only directs. Check the session again beside the data.' },
      { wrong: 'An address that begins with `/` is one of ours.', right: '`//evil.example` does too. Compare the `origin`.' },
      { wrong: 'Treating `params.id` as a number.', right: 'It is always text. Convert it and check for `NaN`.' },
      { wrong: 'A button with `router.push` where a link would do.', right: 'Use `<Link>`. Then "open in a new tab" works, and the target is loaded in advance.' }
    ],
    say: [
      'One pair of brackets is one segment, three dots take several, and double brackets also allow none. The most exact folder wins, and params is a promise.',
      'For a picture above a list I need two pages for one address: the normal one for a reload and a shared link, and an intercepting one in a parallel slot for the click inside the app. Closing means going back.',
      'A redirect changes the address, a rewrite does not. The proxy runs before the pages. I keep it small, and it is not my lock: the session is checked again where the data is read.'
    ],
    follow: [
      ['How do you navigate by code?', '`useRouter()` from `next/navigation` in the browser, `redirect()` on the server.'],
      ['What is the difference between `push` and `replace`?', '`push` adds an entry to the history, `replace` replaces the current one. For filters, `replace` is often better.'],
      ['Where does a page for "not found" belong?', 'In `not-found.jsx`. Call `notFound()` if the data does not exist.'],
      ['Why was middleware renamed?', 'Because many confused it with the middleware of Express. "Proxy" says better that it stands in front of the app.'],
      ['What stays when you click on a `<Link>`?', 'All layouts that both addresses share, with their state. Only the different part is fetched and exchanged.'],
      ['In which order does Next.js choose a folder?', 'At each level: the exact name, then `[id]`, then `[...slug]`.']
    ],
    quiz: [
      ['Which folder fits `/docs/a/b`?', '`docs/[...slug]`'],
      ['Does `(shop)` appear in the address?', 'No.'],
      ['What does `@modal` create?', 'A second place in the layout, as a prop.'],
      ['Which page appears for `/photos/7` after a reload?', 'The full page, `[id]/page.jsx`.'],
      ['Which status code means "moved for good"?', '308.'],
      ['Where is the real check of the session?', 'In the function that reads the data.'],
      ['Does a layout run again when you go from one page below it to another?', 'No, it stays.']
    ],
    takeaways: [
      'Folders make addresses, brackets make them variable.',
      'Slot plus interception: a window with its own address.',
      'Always test with a reload too.',
      'Redirect: the address changes. Rewrite: it stays.',
      'The proxy is a sign, not a lock.'
    ],
    figures: [
      {
        id: 'folders', viewBox: '0 0 360 210', title: 'From the folder to the address',
        desc: 'app/about becomes /about. app/products/[id] becomes /products/7. app/(shop)/cart becomes /cart. app/docs/[...slug] becomes /docs/a/b.',
        caption: 'Round brackets disappear, square brackets become a value.',
        svg: `${[['about', '/about'], ['products/[id]', '/products/7'], ['(shop)/cart', '/cart'], ['docs/[...slug]', '/docs/a/b']].map(([a, b], i) => `${B(8, 8 + i * 50, 150, 40, 'f-blue', a)}${A('M158 ' + (28 + i * 50) + ' H196')}${B(200, 8 + i * 50, 152, 40, 'f-green', b)}`).join('')}`
      }
    ],
    steppers: [
      {
        id: 'photo', viewBox: '0 0 360 200', title: 'One address, two faces',
        desc: 'On the list. Click: list stays, modal slot shows the picture, address /photos/7. Reload: full page. Back: list only.',
        svg: frames([
          ['The user is on the list. The slot @modal is empty.', `${T(8, 18, '/photos', 'd-bold')}${B(8, 28, 200, 140, 'f-blue', 'list', 'children')}${B(230, 28, 122, 60, 'f-grey d-dash', 'nothing', '@modal')}`],
          ['A click on picture 7. The address changes, but the list stays. @modal shows the picture.', `${T(8, 18, '/photos/7', 'd-bold')}${B(8, 28, 200, 140, 'f-blue', 'list', 'still there')}${B(230, 28, 122, 60, 'f-green', 'picture 7', '@modal/(.)[id]')}`],
          ['The user reloads, or opens the link somewhere else. Now there is no "click inside the app": the full page appears.', `${T(8, 18, '/photos/7', 'd-bold')}${B(8, 28, 200, 140, 'f-green', 'picture 7, large', '[id]/page.jsx')}${B(230, 28, 122, 60, 'f-grey d-dash', 'nothing', 'default.jsx')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Which folder wins?',
        intro: 'There are four folders: products/new, products/[id], docs/[...slug] and [[...rest]].',
        markup: `<div class="demo-controls"><label>Address <select class="rf-s"><option>/products/new</option><option>/products/7</option><option>/products/7/reviews</option><option>/docs/a/b/c</option><option>/docs</option><option>/</option></select></label></div><div class="demo-stage"><p>Folder: <b class="rf-f"></b></p><p>params: <b class="rf-p"></b></p></div><p class="demo-readout rf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const M = { '/products/new': ['products/new', '{ }', 'A fixed name is the most exact.'], '/products/7': ['products/[id]', "{ id: '7' }", 'Exactly one segment. The value is a text.'], '/products/7/reviews': ['[[...rest]]', "{ rest: ['products', '7', 'reviews'] }", '[id] takes only one segment, so it does not fit.'], '/docs/a/b/c': ['docs/[...slug]', "{ slug: ['a', 'b', 'c'] }", 'Several segments become a list.'], '/docs': ['[[...rest]]', "{ rest: ['docs'] }", '[...slug] needs at least one segment after docs.'], '/': ['[[...rest]]', '{ }', 'Double brackets fit nothing at all too.'] };
          function draw() { const m = M[$('.rf-s').value]; G.put($('.rf-f'), m[0]); G.put($('.rf-p'), m[1]); G.put($('.rf-r'), m[2]); }
          $('.rf-s').addEventListener('change', draw); draw();
        },
        read: 'Guess first, then choose the address.'
      },
      {
        title: 'Where does it belong?',
        intro: 'Config, proxy, or beside the data?',
        markup: `<div class="demo-stage"><b class="wb-q"></b></div><div class="demo-controls"><button type="button" data-a="c">next.config</button><button type="button" data-a="p">proxy.ts</button><button type="button" data-a="d">Beside the data</button><button type="button" class="wb-n">Next</button></div><p class="demo-readout wb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['/old-shop has moved to /shop for good', 'c', 'A fixed rule. No code needed.'], ['Send visitors without a cookie to the login', 'p', 'Convenient for the visitor. But not the real protection.'], ['Make sure that Asha sees only her own orders', 'd', 'Only here is it certain, whichever way someone comes.'], ['Choose the language by the header of the browser', 'p', 'It depends on the request and must happen before the page.']]; let at = 0;
          function draw() { G.put($('.wb-q'), Q[at][0]); G.put($('.wb-r'), 'Task ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.wb-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.wb-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Fixed rule: config. Depends on the request: proxy. Protection: beside the data.'
      }
    ],
    prereqs: [['nextjs-from-zero', 'folders, layouts and special files'], ['custom-modal-overlay', 'what a window must do'], ['app-router-rendering', 'static and dynamic pages']],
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
      good: ['A shareable photo above a list: `[id]` for reloads and links, `(.)[id]` in an `@modal` slot for clicks, `default.jsx` returning `null`, and `router.back()` to close.', 'Order of a request: config redirects, `proxy.ts`, rewrites, files, dynamic folders. The proxy only directs; the session is checked beside the data.'],
      code: { lang: 'ts', tags: ['nextjs', 'routing', 'proxy'], src: "export function proxy(request: NextRequest) {\n  if (!request.cookies.has('session')) {\n    return NextResponse.redirect(new URL('/login', request.url));\n  }\n}\n// a sign, not a lock: check the session again beside the data\nexport const config = { matcher: ['/account/:path*'] };" }
    }
  });
})();
