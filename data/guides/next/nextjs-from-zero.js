(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the visitor, the Next.js server and the ticket system. on lists the lit boxes.
  const fr = (top, on, note, arrows = '', k = 'd-dim') => `${T(360, 22, top, 'd-dim d-mid')}
    ${B(12, 40, 184, 84, on[0][0], ...on[0][1])}${B(268, 40, 184, 84, on[1][0], ...on[1][1])}${B(524, 40, 184, 84, on[2][0], ...on[2][1])}${arrows}${T(360, 176, note, k + ' d-mid')}`;
  const V = (c, a) => [c, [['visitor', 'd-bold'], [a, S]]], N = (c, a) => [c, [['Next.js server', 'd-bold'], [a, S]]], K = (c, a) => [c, [['ticket system', 'd-bold'], [a, S]]];

  registerGuide('nextjs-from-zero', {
    schema: 2,
    id: 'nextjs-from-zero', track: 'next', order: 1, level: 'Easy',
    title: 'Next.js from zero: what it adds to React, the App Router and its file conventions',
    concepts: ['nextjs', 'app router', 'routing', 'react', 'file conventions'],
    verified: '2026-12-24',
    goal: 'A small cinema wants a website: tonight\'s programme, a page for each film, and a newsletter form. You know some React, and React alone does not say which address shows which component, or where the data comes from. By the end of this guide you will know what Next.js adds, which file name does what, which code runs on the server and which in the browser, when a page is built in advance, and how to run the finished site.',
    question: ['Next.js from zero: what it adds to React, the App Router and its file conventions.'],
    ask: [
      'What does Next.js give you that **React alone** does not?',
      'How do **folders and file names** become addresses and screens?',
      'What is the difference between a **server component** and a **client component**?',
      'When is a page prepared at **build time**, and when for each **request**?'
    ],
    plain: 'React draws components. Next.js is the structure around it: addresses, pages, a server and a build. Which file does which job?',
    expects: [
      'That you can say React is a **library** and Next.js a **framework** built on it.',
      'That you can turn a URL into the **files** that render it.',
      'That you know components are **server** components unless you mark them.',
      'That you know a server action is a **public door** and must check its input.',
      'That you can explain what is **prerendered** and what waits for the request.'
    ],
    words: [
      ['React', 'A library for building a user interface from components.'],
      ['Framework', 'A ready structure with rules, tools and a server, in which you fill in your own code.'],
      ['Route', 'An address of your site, such as `/films/paper-moons`, and what it shows.'],
      ['App Router', 'The part of Next.js that turns the folders inside `app/` into routes.'],
      ['Segment', 'One part of an address between slashes, and the folder that matches it.'],
      ['Layout', 'A component that frames the pages below it, such as a header with a menu.'],
      ['Dynamic segment', 'A folder in square brackets, such as `[slug]`, that matches any value.'],
      ['Server component', 'A component that runs only on the server. Its code is not sent to the browser.'],
      ['Client component', 'A component marked with `\'use client\'`. It can use state and events in the browser.'],
      ['Hydration', 'React in the browser takes over the HTML that the server sent.'],
      ['Prerendering', 'Making the HTML before anybody asks for it, mostly during the build.'],
      ['Streaming', 'Sending one response in pieces, so the first part can be shown before the rest is ready.'],
      ['Server action', 'A function marked `\'use server\'` that a form or button can call. It runs on the server.'],
      ['Environment variable', 'A setting given to the program from outside, such as the address of another service.']
    ],
    prereqs: [['react-basics', 'components, props and state'], ['html-forms', 'how a form sends its fields'], ['async-js', '`async` and `await`']],
    analogy: {
      title: 'the cinema building',
      paras: [
        'React is a very good projector. It shows a picture and changes it when the film changes. But a projector is not a cinema. You still need a front door, halls with numbers on them, somebody who fetches the reels, and a plan of what can be prepared in the morning and what must wait for the audience.',
        'Next.js is the building around the projector. The folders are the doors and halls: the address a visitor types leads to one of them. Posters are printed in the morning (prerendering). The number of free seats is written on a board only when a visitor stands there (request time). And the box office is behind a counter that visitors cannot walk behind (the server).'
      ]
    },
    figures: [
      {
        id: 'adds', viewBox: '0 0 720 260', title: 'React in the middle, Next.js around it',
        desc: 'A small box labelled React: components, state and events. Around it a larger frame labelled Next.js with six parts: routing by folders, server rendering, data fetching on the server, caching, server actions, and a build with a server.',
        caption: 'React decides what a component **shows**. Next.js decides **where, when and on which machine** it runs.',
        svg: `<rect class="f-none d-dash" x="8" y="8" width="704" height="244" rx="10"/>${T(360, 32, 'Next.js', 'd-title d-mid')}
          ${B(260, 100, 200, 74, 'f-blue', ['React', 'd-bold'], ['components, state, events', S])}
          ${[['routes from folders', 24, 48], ['HTML from the server', 24, 112], ['data on the server', 24, 176], ['caching', 484, 48], ['server actions', 484, 112], ['build and server', 484, 176]].map(([t, x, y]) => B(x, y, 212, 50, 'f-green', [t, 'd-small'])).join('')}`
      },
      {
        id: 'tree', viewBox: '0 0 720 300', title: 'Folders become addresses',
        desc: 'On the left the files of the app folder, on the right the address each one answers. app/page.tsx answers the address slash. app/newsletter/page.tsx answers slash newsletter. app/films/[slug]/page.tsx answers slash films slash any film name. app/api/films/route.ts answers slash api slash films with data.',
        caption: 'Only a **`page`** or a **`route`** file makes an address answer. Other files can sit in the same folder unseen.',
        svg: `${T(190, 22, 'files', 'd-title d-mid')}${T(560, 22, 'addresses', 'd-title d-mid')}${[['app/page.tsx', '/', 'f-blue'], ['app/newsletter/page.tsx', '/newsletter', 'f-blue'], ['app/films/[slug]/page.tsx', '/films/paper-moons', 'f-blue'], ['app/api/films/route.ts', '/api/films', 'f-orange'], ['app/newsletter/signup-form.tsx', 'no address of its own', 'f-grey']].map(([f, u, c], i) => `${B(12, 38 + i * 52, 356, 40, c, [f, M])}${A(`M372 ${58 + i * 52} H436`, i === 4 ? '-bad' : '-good')}${B(440, 38 + i * 52, 268, 40, c, [u, M])}`).join('')}`
      },
      {
        id: 'wrap', viewBox: '0 0 720 320', title: 'How the special files wrap each other',
        desc: 'Boxes inside boxes. The layout is outside. Inside it the error boundary from error.tsx, inside that the Suspense boundary with loading.tsx, inside that not-found.tsx, and in the middle the page.',
        caption: 'The **layout stays outside**, so it is still there while the page loads or after it fails.',
        svg: `<rect class="f-blue" x="12" y="10" width="696" height="300" rx="10"/>${T(28, 34, 'layout.tsx: menu and frame', 'd-bold')}
          <rect class="f-red" x="48" y="46" width="624" height="250" rx="10"/>${T(64, 70, 'error.tsx: shown if something below throws', 'd-bold')}
          <rect class="f-yellow" x="84" y="82" width="552" height="200" rx="10"/>${T(100, 106, 'loading.tsx: shown while waiting', 'd-bold')}
          <rect class="f-grey" x="120" y="118" width="480" height="150" rx="10"/>${T(136, 142, 'not-found.tsx: shown after notFound()', 'd-bold')}
          ${B(160, 158, 400, 90, 'f-green', ['page.tsx', 'd-bold'], ['the content of this address', S])}`
      },
      {
        id: 'sides', viewBox: '0 0 720 250', title: 'Server component and client component',
        desc: 'On the server the newsletter page is a server component. It renders the heading and places the SignupForm. The SignupForm is a client component marked use client: its HTML is also made on the server, and its code is sent to the browser, where it becomes interactive. When the form is sent, the server action subscribe runs on the server.',
        caption: 'The mark `\'use client\'` is a **border**: from that file on, code also goes to the browser.',
        svg: `${T(180, 24, 'on the server only', 'd-title d-mid')}${T(540, 24, 'also in the browser', 'd-title d-mid')}
          ${B(30, 46, 300, 56, 'f-blue', ['newsletter/page.tsx', M], ['server component', S])}${A('M334 74 H386', '-good')}${B(390, 46, 300, 56, 'f-green', ['signup-form.tsx', M], ['\'use client\'', S])}
          ${B(30, 164, 300, 56, 'f-orange', ['newsletter/actions.ts', M], ['\'use server\'', S])}${A('M386 192 H334', '-good')}${B(390, 164, 300, 56, 'f-grey', ['the visitor presses Subscribe', 'd-small'])}
          ${A('M540 106 V158')}${T(552, 138, 'form is sent', 'd-dim d-small')}`
      },
      {
        id: 'shell', viewBox: '0 0 720 250', title: 'The home page arrives in two pieces',
        desc: 'The first piece is the shell, prepared at build time: the heading Tonight, the three films with their times, and the text Counting seats. The second piece arrives in the same response at request time: Free seats tonight 79, which replaces the fallback.',
        caption: 'What is known in advance is sent **at once**. Only the part inside `Suspense` waits.',
        svg: `${T(190, 24, 'ready from the build', 'd-good d-mid d-bold')}${T(540, 24, 'made for this request', 'd-warn d-mid d-bold')}
          ${B(30, 40, 320, 40, 'f-green', ['Tonight', 'd-bold'])}${B(30, 88, 320, 40, 'f-green', ['17:00 The Glass Harbour', 'd-small'])}${B(30, 136, 320, 40, 'f-green', ['19:30 Paper Moons', 'd-small'])}${B(30, 184, 320, 40, 'f-green', ['21:45 Night Ferry', 'd-small'])}
          ${B(390, 88, 300, 40, 'f-grey', ['Counting seats...', 'd-small'])}${A('M540 132 V180')}${B(390, 184, 300, 40, 'f-yellow', ['Free seats tonight: 79', 'd-bold'])}${T(552, 162, 'replaces it', 'd-dim d-small')}`
      }
    ],
    steppers: [{
      id: 'request', viewBox: '0 0 720 196', title: 'From the build to a visit',
      desc: 'Seven frames with the visitor, the Next.js server and the ticket system. The build asks the ticket system for the films and prerenders the pages. A visitor asks for the home page, gets the shell at once, the server asks for the free seats and streams them. The link to a film was fetched in advance, and clicking it changes the page without reloading the document.',
      svg: `<g class="step-frame" data-caption="Step 1: npm run build. Next.js runs the cached function getFilms, which asks the ticket system for the programme.">${fr('build time', [V('f-grey', 'nobody yet'), N('f-orange', 'building'), K('f-orange', '/films')], 'the programme is asked before any visitor', A('M456 82 H520', '-good'), 'd-good')}</g>
        <g class="step-frame" data-caption="Step 2: the build stores a ready shell of the home page and a full page for each of the three films. The seat count is not known, so its place holds the fallback.">${fr('build time', [V('f-grey', 'nobody yet'), N('f-green', 'shell + 3 film pages'), K('f-grey', 'not asked for seats')], 'stored as files, ready to send')}</g>
        <g class="step-frame" data-caption="Step 3: a visitor opens /. The server sends the shell at once: heading, three films and Counting seats.">${fr('request time', [V('f-blue', 'sees the programme'), N('f-green', 'sends the shell'), K('f-grey', 'idle')], 'first piece of the response', A('M264 82 H200', '-good'), 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: the server runs the Seats component, which asks the ticket system for the free seats. The response is still open.">${fr('request time', [V('f-blue', 'sees Counting seats'), N('f-orange', 'runs Seats'), K('f-orange', '/seats')], 'this call happens on every visit', A('M456 82 H520', '-good'))}</g>
        <g class="step-frame" data-caption="Step 5: the answer arrives. The server sends the second piece in the same response, and the page shows Free seats tonight: 79.">${fr('request time', [V('f-green', 'sees 79 seats'), N('f-green', 'streams the rest'), K('f-grey', 'answered 79')], 'one request, two pieces', A('M264 82 H200', '-good'))}</g>
        <g class="step-frame" data-caption="Step 6: the links on the page are visible, so Next.js has already fetched the film routes in the background.">${fr('before the click', [V('f-blue', 'has film routes'), N('f-green', 'sends them early'), K('f-grey', 'idle')], 'prefetching, only in the production build', A('M264 82 H200', '-good'))}</g>
        <g class="step-frame" data-caption="Step 7: the visitor clicks Paper Moons. The title and content change, and the document is not loaded again. The menu from the layout stays.">${fr('after the click', [V('f-green', 'sees Paper Moons'), N('f-grey', 'no new document'), K('f-grey', 'idle')], 'client-side navigation', '', 'd-good')}</g>`
    }],
    bigPicture: [
      'React gives you components. To make a website from them, somebody has to decide which address shows which component, how HTML reaches the browser, where the data comes from and how the whole thing is built. A plain React project leaves those choices to you. **Next.js makes them**, with file names as the rules.',
      { figure: 'adds' },
      'Our site is **Lantern Cinema**. It has one hall with 80 seats and three films tonight: The Glass Harbour at 17:00, Paper Moons at 19:30 and Night Ferry at 21:45. A separate ticket system knows the programme and the number of free seats. In the tests for this guide it was a small program on port 4000 that counted how often it was asked.',
      'Everything below was run with **Next.js 16.5.3** and React 19.3.1, both in development and as a production build.'
    ],
    stepsIntro: ['We create the project, add pages file by file, decide what runs where, and then build it. Each step adds one idea.'],
    steps: [
      {
        title: 'create the project',
        body: [
          'You need Node.js 20.9 or newer. Then run `npx create-next-app@latest cinema`, answer the questions (or accept the defaults with `--yes`), and go into the folder with `cd cinema`. You get TypeScript, a linter, an `app/` folder with a first page, and three commands: `npm run dev`, `npm run build` and `npm start`.',
          'The settings file `next.config.ts` of a new 16.5.3 project contains `cacheComponents: true` and `partialPrefetching: true`. They choose the current caching model, which step 6 explains. An older project without them behaves differently, so look in that file first.',
          'Next.js can send anonymous usage data. To switch that off, run `npx next telemetry disable`, or set the variable `NEXT_TELEMETRY_DISABLED=1`.',
          'Two folders matter at the start. `app/` holds your pages, and `public/` holds files that are served as they are, such as `public/logo.png` at the address `/logo.png`. Code that is not a page, such as `lib/films.ts` for talking to the ticket system, can live in any other folder.'
        ]
      },
      {
        title: 'turn folders into addresses',
        body: [
          'Inside `app/`, a folder is a **segment** of the address. A file named `page.tsx` makes that address show something. `app/page.tsx` is the home page `/`, and `app/newsletter/page.tsx` is `/newsletter`.',
          'A film page for each film would be tiresome, so the folder `app/films/[slug]` uses square brackets: a **dynamic segment**. It matches `/films/paper-moons`, `/films/night-ferry` and anything else. A *slug* is the readable name of a thing in an address.',
          { figure: 'tree' },
          'The page receives the value in `params`, and since Next.js 15 `params` is a **promise**. You write `const { slug } = await params;`. Without `await`, TypeScript 5 in the project reports `Property \'slug\' does not exist on type \'Promise<{ slug: string; }>\'`. In version 16 the old way of reading it directly is gone.',
          'A `route.ts` file is different from a page: it answers with data and no screen. `app/api/films/route.ts` exports a function named `GET` and returns the programme as JSON. A folder cannot have both a `page` and a `route` file.',
          'Because a folder only gets an address through `page` or `route`, you can keep a form component or a helper right next to the page that uses it.'
        ]
      },
      {
        title: 'frame pages with layouts and the other special files',
        body: [
          'A `layout.tsx` is a component that receives `children` and puts something around them. The **root layout** at `app/layout.tsx` is required, and it writes the `<html>` and `<body>` tags. Ours holds the menu with "Programme" and "Newsletter".',
          'Layouts **nest**. `app/films/layout.tsx` adds "Back to the programme" around every film page, inside the root layout. When you move from one film to another, the layouts stay in place and only the page changes. So a layout keeps its state, such as an open menu.',
          { figure: 'wrap' },
          '`loading.tsx` is shown while the page next to it is not ready. Next.js puts the page inside React\'s `Suspense` for you. `not-found.tsx` is shown when your code calls `notFound()`, for example for `/films/nope`. `error.tsx` is an **error boundary**: if something below it throws, it shows instead. It must be a client component, and it receives `error` and a function `retry` that tries again.',
          { table: { title: 'The special file names', head: ['File', 'Job'], rows: [['`page.tsx`', 'the content of an address'], ['`layout.tsx`', 'the frame around this folder and everything below'], ['`loading.tsx`', 'shown while waiting'], ['`error.tsx`', 'shown when rendering throws'], ['`not-found.tsx`', 'shown after `notFound()`'], ['`route.ts`', 'answers with data instead of a page']] } },
          'One detail surprises people. In the test build, `/films/nope` answered with status **200**, not 404, because the page had already started to stream with "Loading the film..." before `notFound()` ran. The response contained `<meta name="robots" content="noindex">`, so search engines skip it. An address that matches no folder at all, such as `/nowhere`, did answer 404.'
        ]
      },
      {
        title: 'decide what runs on the server',
        body: [
          'Every component inside `app/` is a **server component** unless you say otherwise. It runs on the server, can be `async`, and can read the ticket system or a database directly. Its code is not sent to the browser. It cannot use `useState` or `onClick`, because nothing of it lives in the browser.',
          'For that you write `\'use client\'` at the top of a file. Such a **client component** can use state, effects and events. "Client" is a little misleading: its HTML is also made on the server for the first view, and then the browser loads its code and takes over (hydration).',
          { figure: 'sides' },
          'Keep the client part small. Our newsletter page is a server component, and only the form inside it is a client component. If you put `\'use client\'` on a whole page, everything it imports goes to the browser too. The guide `react/use-client-bundle-bloat` shows how much that can cost.'
        ]
      },
      {
        title: 'fetch data where the component is',
        body: [
          'A server component can simply `await` data. The home page asks `getFilms()` for the programme and renders a list. There is no `useEffect`, no loading state in your code, and the address of the ticket system never reaches the browser.',
          'The second piece of data is the number of free seats, which changes all the time. A separate component, `Seats`, fetches it, and the page wraps it in `<Suspense fallback={<p>Counting seats...</p>}>`. The rest of the page does not wait for it.',
          { figure: 'shell' },
          'Two calls to the same address with `fetch` during one render are answered once, so two components may each ask for the data they need. Nothing is kept for the **next** visitor unless you ask for it.'
        ]
      },
      {
        title: 'know what is built in advance and what waits',
        body: [
          'A page can be made **at build time**, or **at request time**. With `cacheComponents`, one page can do both. Everything that can be known in advance goes into a static **shell**. The parts that cannot are inside `Suspense` and arrive when somebody visits.',
          'Two things make a part wait for the request: fetching data that you did not cache, and reading something that only a request has, such as cookies or headers. To put fetched data **into** the shell, you say so with `\'use cache\'`, as `getFilms` does. `cacheLife(\'hours\')` means: after an hour the server may make a new copy, and after a day without a request the copy is thrown away. `cacheTag(\'films\')` gives the copy a name, so code can throw it away when the programme changes.',
          'If you fetch without cache and without `Suspense`, the build stops. When the wrapper around `Seats` was removed for a test, `npm run build` said: `Route "/": Next.js encountered uncached or runtime data during prerendering.` It suggests `Suspense`, `\'use cache\'`, or an explicit setting that lets the whole page wait.',
          { table: { title: 'The three kinds of content on the home page', head: ['Content', 'How it is written', 'When it is made'], rows: [['Menu, heading', 'plain JSX', 'build'], ['Programme', '`\'use cache\'`', 'build, renewed about hourly'], ['Free seats', '`Suspense` around an uncached fetch', 'every visit']] } },
          'The build prints a table of routes. Ours marked `/` with `◐` (partial prerender: a static shell with parts streamed in), and `/newsletter` and the three film pages with `○` (static). The film pages are built in advance because `generateStaticParams` returns their slugs. The guide `react/gssp-to-app-router` goes deeper into this model.',
          { stepper: 'request' }
        ]
      },
      {
        title: 'add the form, the settings, and run it',
        body: [
          'The newsletter form uses a **server action**. The file `actions.ts` starts with `\'use server\'` and exports `subscribe`. The form\'s `action` prop calls it, with the fields as `FormData`. No API address has to be written by hand. In the test, the form also worked with JavaScript switched off in the browser.',
          'An action is a **public door**: anybody can send a request to it, not only your form. So check the input on the server, and in a real app check who is asking. A check in the browser only helps the user.',
          'Settings live in **environment variables**, for local work in `.env.local`, which the new project already keeps out of git. A normal variable such as `TICKETS_URL` is meant for the server. Only names that start with `NEXT_PUBLIC_` are copied into the browser code, and they are fixed at **build** time: after changing one and restarting without a new build, the page still showed the old value.',
          'Do not read a secret variable in a client component. It is undefined in the browser, but the HTML made on the server can still contain it, as a test showed. Images go through the `Image` component from `next/image`, which asks for width and height to avoid jumps and loads them lazily. Fonts go through `next/font`, which downloads them at build time and serves them from your own site. For the title and description of a page, export `metadata`, or `generateMetadata` when it depends on the address.',
          '`npm run dev` is for working: it reloads as you save and shows helpful errors. `npm run build` followed by `npm start` is what visitors get. Test that one before you release, because prefetching and prerendering behave differently.',
          'When you change the programme, the shell does not change at once. In production it is renewed according to the cache life. To renew it sooner, a server action can call `updateTag(\'films\')`, as the guide `react/optimistic-add-to-cart-server-actions` uses it.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Reading a project you did not write' },
      { ordered: ['Open `next.config.ts` and the version in `package.json`.', 'Turn the address into folders under `app/`, and find the `page.tsx`.', 'Collect every `layout.tsx` on the way down.', 'Look for `\'use client\'` and `\'use server\'` to see the borders.', 'Run `npm run build` and read the route table.'] }
    ],
    staffIntro: 'A stronger answer adds four points about using the framework well.',
    staffPoints: [
      { title: 'Draw the client border low', body: [
        'Every client file and everything it imports is shipped to the browser. Put `\'use client\'` on the button or the form, not on the page.',
        { callout: { kind: 'staff', paras: ['A useful question in review: "which part of this file needs the browser?" Often it is ten lines.'] } }
      ] },
      { title: 'Treat actions and route handlers as an API', body: [
        'Validate input, check permissions inside the function, and limit how often it may be called. Return only what the screen needs.',
        { callout: { kind: 'warn', paras: ['Hiding a button does not protect the action behind it.'] } }
      ] },
      { title: 'Decide how fresh each piece must be', body: [
        'The programme may be an hour old, the seat count may not, and the price at checkout must never be. Write that down before writing `\'use cache\'`.',
        'A production build with several servers also needs a shared cache if they must agree.'
      ] },
      { title: 'Pin versions and read the upgrade notes', body: [
        { callout: { kind: 'version', paras: ['Checked with Next.js 16.5.3. The caching defaults changed more than once: a project without `cacheComponents` follows older rules, where a page that only uses `fetch` can be built once into HTML and show the data of the build.'] } },
        'When you read advice online, check which version and which settings it assumes.'
      ] }
    ],
    walks: [
      { label: 'lib/films.ts: the programme, cached', lang: 'ts', code: `// lib/films.ts: the programme, asked from the ticket system
import { cacheLife, cacheTag } from 'next/cache';

export type Film = { slug: string; title: string; minutes: number; time: string };

export async function getFilms(): Promise<Film[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('films');
  const res = await fetch(\`\${process.env.TICKETS_URL}/films\`);
  if (!res.ok) throw new Error('the ticket system answered ' + res.status);
  return res.json();
}`,
        notes: [
          '`\'use cache\'` as the first line of the function keeps its result, so it can go into the shell.',
          '`TICKETS_URL` is read on the server only. An error is thrown for a bad answer, so that `error.tsx` can show it.'
        ] },
      { label: 'app/page.tsx: the home page', lang: 'tsx', code: `// app/page.tsx: the programme, at the address /
import { Suspense } from 'react';
import Link from 'next/link';
import { getFilms } from '@/lib/films';

async function Seats() {
  const res = await fetch(\`\${process.env.TICKETS_URL}/seats\`);
  const { free } = await res.json();
  return <p>Free seats tonight: {free}</p>;
}

export default async function Home() {
  const films = await getFilms();
  return (
    <main>
      <h1>Tonight</h1>
      <ul>
        {films.map(film => (
          <li key={film.slug}>
            {film.time} <Link href={\`/films/\${film.slug}\`}>{film.title}</Link>
          </li>
        ))}
      </ul>
      <Suspense fallback={<p>Counting seats...</p>}>
        <Seats />
      </Suspense>
    </main>
  );
}`,
        notes: [
          '`Home` is an `async` server component. It awaits the programme and renders it.',
          '`Seats` is uncached, so it sits inside `Suspense`. Each visit asks the ticket system again: in the test, the number went down by one for every visit.',
          'When the ticket system was stopped, this page showed "Something went wrong" from `error.tsx` with a code, while the already built film pages still worked.'
        ] },
      { label: 'app/films/[slug]/page.tsx: one page for every film', lang: 'tsx', code: `// app/films/[slug]/page.tsx: one page for every film
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFilms } from '@/lib/films';

async function findFilm(slug: string) {
  return (await getFilms()).find(f => f.slug === slug);
}

export async function generateStaticParams() {
  return (await getFilms()).map(f => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: PageProps<'/films/[slug]'>): Promise<Metadata> {
  const film = await findFilm((await params).slug);
  return { title: film ? film.title : 'Film not found' };
}

export default async function FilmPage({ params }: PageProps<'/films/[slug]'>) {
  const { slug } = await params;
  const film = await findFilm(slug);
  if (!film) notFound();
  return (
    <article>
      <h1>{film.title}</h1>
      <p>{film.time}, {film.minutes} minutes</p>
    </article>
  );
}`,
        notes: [
          '`generateStaticParams` returns the three slugs, so the three pages are built in advance.',
          '`params` is awaited. An unknown slug calls `notFound()`, which shows `not-found.tsx`.',
          '`generateMetadata` gives each page its own title. The layout turns it into "Paper Moons | Lantern Cinema".'
        ] },
      { label: 'app/newsletter: a server action and its form', lang: 'tsx', code: `'use server'; // app/newsletter/actions.ts: runs only on the server

export type State = { message: string };

export async function subscribe(previous: State, formData: FormData): Promise<State> {
  const email = String(formData.get('email') ?? '').trim();
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
    return { message: 'Please write a full email address.' };
  }
  console.log('new subscriber:', email); // a real site saves it here
  return { message: 'Thank you. Look for our mail on Friday.' };
}

'use client'; // app/newsletter/signup-form.tsx: needs state, so it is a client component
import { useActionState } from 'react';
import { subscribe } from './actions';

export default function SignupForm() {
  const [state, formAction, pending] = useActionState(subscribe, { message: '' });
  return (
    <form action={formAction}>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="text" />
      <button disabled={pending}>Subscribe</button>
      <p role="status">{state.message}</p>
    </form>
  );
}`,
        notes: [
          'These are two files, `actions.ts` and `signup-form.tsx`, shown one after the other.',
          'The action trims and checks the address. With "mira" it answers "Please write a full email address.", with "mira@example.com" it says thank you and logs the address.',
          '`useActionState` holds the answer, and `pending` disables the button while the action runs.',
          'The field has `type="text"` here so that "mira" reaches the check on the server. On a real site use `type="email"`: phones show a better keyboard, and the browser checks first.'
        ] },
      { label: 'terminal: build the site and start it', lang: 'bash',
        code: `# the ticket system must be running: the build asks it for the programme
export NEXT_TELEMETRY_DISABLED=1
npm run build
npm start

# part of what the build printed
Route (app)                 Revalidate  Expire
┌ ◐ /                               1h      1d
├ ○ /_not-found
├ ○ /api/films                      1h      1d
├   /films/[slug]
│ ├ ◐ /films/[slug]
│ ├ ○ /films/glass-harbour          1h      1d
│ ├ ○ /films/paper-moons            1h      1d
│ └ ○ /films/night-ferry            1h      1d
└ ○ /newsletter`,
        notes: [
          '`○` means fully static and `◐` means a static shell with parts that arrive later. `1h` and `1d` are the cache life of the programme.',
          '`/films/[slug]` marked `◐` is the general version for a slug that was not listed at build time.'
        ] }
    ],
    demos: [
      {
        title: 'Which files answer this address?',
        intro: 'Pick an address of the cinema site. The list shows the files that take part, from the outside in.',
        markup: `<div class="demo-controls"><label>Address <select class="nx-url"><option value="/">/</option><option value="/newsletter">/newsletter</option><option value="/films/paper-moons">/films/paper-moons</option><option value="/films/nope">/films/nope</option><option value="/api/films">/api/films</option></select></label></div>
          <div class="demo-stage"><ol class="nx-files"></ol></div><p class="demo-readout nx-read" aria-live="polite"></p>`,
        css: '.nx-files{margin:0;padding-left:1.4em;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const film = ['app/layout.tsx', 'app/error.tsx', 'app/films/layout.tsx', 'app/films/[slug]/loading.tsx'];
          const map = {
            '/': [['app/layout.tsx', 'app/error.tsx', 'app/page.tsx'], 'The root frame around the home page. The seat count arrives after the shell.'],
            '/newsletter': [['app/layout.tsx', 'app/error.tsx', 'app/newsletter/page.tsx', 'app/newsletter/signup-form.tsx'], 'The page is a server component, the form inside it a client component.'],
            '/films/paper-moons': [[...film, 'app/films/[slug]/not-found.tsx', 'app/films/[slug]/page.tsx'], 'Two layouts nest. slug is "paper-moons".'],
            '/films/nope': [[...film, 'app/films/[slug]/not-found.tsx'], 'The page calls notFound(), so not-found.tsx is shown in the two layouts.'],
            '/api/films': [['app/api/films/route.ts'], 'A route handler answers with JSON. No layout takes part.']
          };
          function draw() {
            const [files, text] = map[$('.nx-url').value];
            G.put($('.nx-files'), files.map(f => G.el('li', {}, f)));
            G.put($('.nx-read'), text);
          }
          $('.nx-url').addEventListener('change', draw);
          draw();
        },
        read: 'For `/films/paper-moons` you see both layouts, then the loading, error and not-found files that wait in case they are needed, and the page. `/films/nope` ends with `not-found.tsx` instead of the page. `/api/films` uses one file only.'
      },
      {
        title: 'Build once, visit many times',
        intro: 'Choose how the home page gets the seat count. Build the site, then visit it. The counter shows how often the ticket system is asked for seats.',
        markup: `<div class="demo-controls"><label>Seat count is <select class="nb-how"><option value="suspense">fetched inside Suspense</option><option value="cached">cached with 'use cache'</option><option value="bare">fetched with neither</option></select></label><button type="button" class="nb-build">npm run build</button><button type="button" class="nb-visit">Visit /</button></div>
          <div class="demo-stage"><p>Calls for seats: <strong class="nb-calls"></strong></p><p class="nb-page"></p></div><p class="demo-readout nb-read" aria-live="polite"></p>`,
        css: '.nb-page{margin:0;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s); let built, calls, free, stored;
          const show = (page, text) => { G.put($('.nb-calls'), String(calls)); G.put($('.nb-page'), page); G.put($('.nb-read'), text); };
          const ask = () => { calls++; return --free; };
          function reset() { built = false; calls = 0; free = 80; stored = null; show('not built yet', 'Press "npm run build".'); }
          $('.nb-build').addEventListener('click', () => {
            reset(); const how = $('.nb-how').value;
            if (how === 'bare') { show('the build stopped', 'Uncached data outside Suspense: the build fails with "Next.js encountered uncached or runtime data during prerendering".'); return; }
            built = true;
            if (how === 'cached') { stored = ask(); show('shell: programme, ' + stored + ' seats', 'Built. The number is now part of the shell.'); }
            else show('shell: programme, Counting seats...', 'Built. The seat count waits for a visitor.');
          });
          $('.nb-visit').addEventListener('click', () => {
            if (!built) { G.put($('.nb-read'), 'Build the site first.'); return; }
            if (stored !== null) show('programme, ' + stored + ' seats', 'Sent from the cache. The number is as old as the copy.');
            else { const n = ask(); show('programme, ' + n + ' seats', 'Shell first, then the fresh number from the ticket system.'); }
          });
          $('.nb-how').addEventListener('change', reset);
          reset();
        },
        read: 'With "fetched inside Suspense" the build makes no call for seats, and every visit makes one: 79, then 78, and so on. With "cached" the build makes the only call, and every visit shows the same 79 until the copy is renewed, which this demo does not simulate. With "neither" the build stops. The demo imitates these rules; it does not run Next.js.'
      }
    ],
    mistakes: [
      { wrong: 'Next.js replaces React.', right: 'It is a framework built on React. Your components are React components.' },
      { wrong: 'Any file in `app/` gets an address.', right: 'Only `page` and `route` files make an address answer. Other files can sit beside them.' },
      { wrong: 'I put `\'use client\'` at the top of every page, so hooks work.', right: 'Mark only the small component that needs state or events, so less code goes to the browser.' },
      { wrong: 'A client component never runs on the server.', right: 'Its HTML is made on the server for the first view, and it then continues in the browser.' },
      { wrong: 'I read `params.slug` directly.', right: '`params` is a promise. Await it first.' },
      { wrong: 'My server action is safe because only my form calls it.', right: 'Anybody can send a request to it. Validate input and check permissions inside.' },
      { wrong: 'It works with `npm run dev`, so it will work when released.', right: 'Run `npm run build` and `npm start`. Prerendering and prefetching differ there.' }
    ],
    say: [
      'React is a library for user interfaces. Next.js is a framework around it that adds routing by folders, rendering on the server, data fetching, caching, server actions and a build.',
      'In the App Router, folders are segments and special files have jobs: page for content, layout for the frame, loading and error for waiting and failure, not-found, and route for data.',
      'Components are server components by default, so they can fetch directly and send no code to the browser. I add use client only for interaction, as low as possible.',
      'With cache components, I cache what may be a bit old, so it goes into the static shell, and put what must be fresh inside Suspense, so it streams on each request.'
    ],
    follow: [
      ['What is the difference between a layout and a page?', 'A page is the content of one address. A layout wraps all pages below its folder and stays in place while you move between them, keeping its state.'],
      ['Why not fetch in `useEffect` as before?', 'The server can fetch before sending HTML, near the data, without sending the code or secrets to the browser. Fetching in the browser still makes sense for data that changes as the user interacts.'],
      ['How does `Link` differ from a normal `a` tag?', '`Link` changes the page without reloading the whole document and, in production, fetches routes in advance. A normal `a` asks the server for a new document.'],
      ['When would you use a route handler and not a server action?', 'When something outside your own pages needs data or sends a request: another app, a webhook, a feed. For forms and buttons in your own pages, an action is simpler.'],
      ['Is every page static unless it uses cookies?', 'No. In the current model, uncached data also has to wait for the request, and the build tells you if it is not inside Suspense. Without the setting, the old rules apply.']
    ],
    quiz: [
      ['Which file makes `/newsletter` show something?', '`app/newsletter/page.tsx`.'],
      ['Can a server component call `useState`?', 'No. It runs only on the server. Put the state in a client component.'],
      ['What is wrong with `const { slug } = params;`?', '`params` is a promise, so write `await params`.'],
      ['You put a fresh `fetch` in a page without `Suspense` and build with cache components. What happens?', 'The build stops with a message about uncached or runtime data during prerendering.'],
      ['`/films/nope` returns status 200. Why can that be correct?', 'The response had started to stream before `notFound()` ran. It carries a `noindex` tag.'],
      ['You change `NEXT_PUBLIC_CINEMA_NAME` on the server and restart. Does the browser show it?', 'No. It was copied into the code at build time, so build again.'],
      ['Who can call the `subscribe` action?', 'Anybody who can send a request to the site, so it must check its input itself.']
    ],
    takeaways: [
      'Next.js adds routing, a server, data fetching, caching and a build around React.',
      'In `app/`, folders are address segments and special file names have jobs.',
      'Components are server components unless marked with `\'use client\'`.',
      '`params` is a promise, so await it.',
      'Cached data goes into the shell; fresh data waits inside `Suspense`.',
      'A server action is public: validate on the server.',
      'Only `NEXT_PUBLIC_` variables reach the browser, and they are fixed at build time.',
      'Test a production build before you release.'
    ],
    related: ['routing-and-proxy', 'rendering-modes', 'caching-revalidation-next16', 'server-actions-route-handlers', 'gssp-to-app-router'],
    staff: [
      'Keep the client border as low as possible.',
      'Check permissions inside every action and route handler.',
      'Decide the freshness of each piece of data before caching it.',
      'Check version and settings before trusting advice.'
    ],
    sources: [
      ['Next.js Docs: Installation', 'https://nextjs.org/docs/app/getting-started/installation'],
      ['Next.js Docs: Layouts and Pages', 'https://nextjs.org/docs/app/getting-started/layouts-and-pages'],
      ['Next.js Docs: Server and Client Components', 'https://nextjs.org/docs/app/getting-started/server-and-client-components'],
      ['Next.js Docs: Caching', 'https://nextjs.org/docs/app/getting-started/caching'],
      ['Next.js Docs: Mutating Data', 'https://nextjs.org/docs/app/getting-started/mutating-data'],
      ['Next.js Docs: loading.js and status codes', 'https://nextjs.org/docs/app/api-reference/file-conventions/loading'],
      ['Next.js Docs: Environment Variables', 'https://nextjs.org/docs/app/guides/environment-variables']
    ],
    portal: {
      good: [
        'Next.js is a React framework: folders become routes, special files handle layout, waiting and errors, and components are server components by default.',
        'Cache what may be old, stream what must be fresh inside Suspense, and validate every server action.'
      ],
      code: { lang: 'tsx', tags: ['nextjs', 'app router', 'routing'], src: "export default async function Page({ params }) {\n  const { slug } = await params;\n  return <h1>{slug}</h1>;\n}" }
    }
  });
})();
