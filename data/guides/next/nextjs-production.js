(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: two servers behind the balancer, an old tab in a browser, and a line of text.
  const fr = (a, b, tab, note, k = 'd-dim') => `${T(130, 20, 'server A', S + ' d-mid')}${T(370, 20, 'server B', S + ' d-mid')}${T(605, 20, 'a tab opened before', S + ' d-mid')}${[[a, 20, 220], [b, 260, 220], [tab, 500, 208]].map(([v, x, w]) => B(x, 32, w, 74, v[0], [v[1], 'd-bold'], [v[2], S])).join('')}${T(360, 142, note, k + ' d-mid')}`;

  registerGuide('nextjs-production', {
    schema: 2,
    id: 'nextjs-production', track: 'next', order: 9, level: 'Hard',
    title: 'Running Next.js in production: deployment targets, self-hosting, observability and migrating from the Pages Router',
    concepts: ['nextjs', 'deployment', 'self-hosting', 'docker', 'observability', 'migration'],
    verified: '2026-12-25',
    goal: 'A tram company runs its website on one server, and everything is fine. For the summer it adds a second one. From that day on, half of the passengers see an old departure time, a form fails now and then, and an open tab breaks after each release. The code has not changed at all. By the end of this guide you will be able to choose where a Next.js app should run, make several servers behave like one, release a new version without breaking open tabs, see errors before the passengers report them, and move an old app to the App Router in small steps.',
    question: ['Running Next.js in production: deployment targets, self-hosting, observability and migrating from the Pages Router.'],
    ask: [
      'Which ways are there to run a Next.js app, and what does each one **give up**?',
      'What breaks when you run **several servers**, and how do you repair it?',
      'How do you find out what is happening in **production**?',
      'How do you move a large app from the **Pages Router** to the App Router?'
    ],
    plain: 'On your computer there is one server, one version and one user. In production there are several servers, for some minutes two versions, and people whose tab is open since yesterday. What do you have to prepare so that nobody notices any of this?',
    expects: [
      'That you choose the target by the **features** you need, and then by cost.',
      'That you name the three things that several servers must **share**: the cache, the build and the key for the actions.',
      'That you think of the tabs that are **already open** when you release.',
      'That you know which values are fixed during the **build** and which are read later.',
      'That you migrate **route by route**, and can stop at any time.'
    ],
    words: [
      ['Self-hosting', 'You run the servers yourself, or rent them empty, instead of using a platform that is made for Next.js.'],
      ['Instance', 'One running copy of your server.'],
      ['Load balancer', 'A machine in front that gives each request to one of the instances.'],
      ['Container, image', 'A package with your app and all it needs. An image is the file, a container is the running copy.'],
      ['`output: \'standalone\'`', 'The build puts everything that is needed to run into one small folder.'],
      ['Static export', 'The build writes only files. There is no server afterwards.'],
      ['Cache handler', 'A file of yours that tells Next.js where to store cached results.'],
      ['Version skew', 'Two versions are in use at the same time, for example an old tab and a new server.'],
      ['`deploymentId`', 'A name for a release. Server and browser can compare it.'],
      ['Rolling release', 'The instances are replaced one after the other, not all at once.'],
      ['Graceful shutdown', 'A server that has to stop first finishes the requests it has begun.'],
      ['`instrumentation.js`', 'A file with code that runs when the server starts, and when an error happens.'],
      ['Digest', 'A number for an error. The visitor gets only the number, and the log has the whole story.'],
      ['Trace', 'The way of one request through the system, with the time of each part.']
    ],
    prereqs: [['caching-revalidation-next16', 'what the server cache keeps and how it is invalidated'], ['rendering-modes', 'static and dynamic pages'], ['auth-security-nextjs', 'Server Actions as public addresses']],
    analogy: {
      title: 'a second ticket office',
      paras: [
        'The tram company has one ticket office. Behind the counter hangs a board with the departures. When something changes, Ingrid wipes the line and writes the new one. Now a second office opens at the other end of the valley. Ingrid still wipes one board. The people at the other counter get the old time, and nobody there has done anything wrong.',
        'So the two offices need one common list. They need the same forms, or a form from office A is not accepted at office B. And when a new kind of ticket comes, there are still people with the old ones in their pockets. A good company thinks of them, and does not turn them away at the door.'
      ]
    },
    figures: [
      {
        id: 'targets', viewBox: '0 0 720 262', title: 'Four ways to run the app',
        desc: 'Platform for Next.js: all features, you look after the cost. Node server with next start: all features, you look after servers and updates. Container with standalone output: all features, you look after scaling, shared cache and keys. Static export: no server features, you look after only files on a CDN.',
        caption: 'The first three can do **the same**. They differ in how much of the work is yours. Only the fourth one gives up features.',
        svg: `${T(262, 22, 'features', 'd-bold d-small')}${T(450, 22, 'what is left for you', 'd-bold d-small')}
          ${[['a platform for Next.js', 'all', 'settings and the bill', 'f-green'], ['next start on a server', 'all', 'machine, updates, restarts', 'f-blue'], ['container, standalone', 'all', 'the same, and all that is shared', 'f-blue'], ['static export', 'no cookies, no actions', 'files on a CDN', 'f-orange']].map(([a, b, c, k], i) => `${B(12, 36 + i * 56, 230, 44, k, [a, 'd-bold d-small'])}${T(262, 63 + i * 56, b, i === 3 ? 'd-warn d-small' : R)}${T(450, 63 + i * 56, c, R)}`).join('')}`
      },
      {
        id: 'shared', viewBox: '0 0 720 262', title: 'Two servers, one memory',
        desc: 'Both servers read and write cache entries in a common store. The webhook reaches server A. It writes the time of the invalidation of the tag into the store. Before its next answer, server B reads the tags from the store and sees that its entry is too old. Both show 10:35.',
        caption: 'Entries **and** tags must be in the common store. If only the entries are shared, B does not learn that one of them is out of date.',
        svg: `${B(12, 30, 120, 50, 'f-orange', ['webhook', 'd-bold d-small'])}${A('M132 55 H196')}${B(200, 20, 170, 70, 'f-green', ['server A', 'd-bold d-small'], ['shows 10:35', S])}${B(200, 172, 170, 70, 'f-green', ['server B', 'd-bold d-small'], ['shows 10:35', S])}
          ${B(480, 70, 228, 122, 'f-blue', ['common store', 'd-bold d-small'], ['for example Redis', S], ['entry: notice', M], ['tag: old since 09:02', M])}
          ${A('M370 46 C430 46 440 84 476 92')}${T(440, 46, 'writes the tag', R)}${A('M476 170 C440 176 430 206 374 208')}${T(420, 230, 'reads the tags, before it answers', R)}`
      },
      {
        id: 'when', viewBox: '0 0 720 224', title: 'Which value is fixed when?',
        desc: 'Two columns. During the build: variables with NEXT_PUBLIC, everything that a prerendered page reads, and the key for actions. When the server runs: variables read in a part that is rendered for each request, and in Route Handlers. In the test, NEXT_PUBLIC_CITY was changed at the start and the page still showed Kestrel, while REGION showed the new value north.',
        caption: 'If one image should run in testing and in production, everything that differs must be in the **right** column.',
        svg: `${B(12, 34, 336, 172, 'f-orange', ['NEXT_PUBLIC_CITY', 'd-mono d-small'], ['all that a page made in advance reads', R], ['the key for the actions', R], ['', R], ['changed at the start: still "Kestrel"', 'd-warn d-small'])}${T(180, 22, 'fixed during the build', 'd-bold d-small d-mid')}
          ${B(372, 34, 336, 172, 'f-green', ['REGION', 'd-mono d-small'], ['read in a part made for each request', R], ['or in a Route Handler', R], ['', R], ['changed at the start: "north"', 'd-good d-small'])}${T(540, 22, 'read while the server runs', 'd-bold d-small d-mid')}`
      },
      {
        id: 'stop', viewBox: '0 0 720 214', title: 'A server is told to stop',
        desc: 'A time line from the test. At 0 a request begins that needs 1.5 seconds. At 0.3 seconds the server gets the signal SIGTERM. A new request is refused at once. At 1.5 seconds the slow answer arrives completely. Then the work in after runs for half a second. The process ended after 4.5 seconds.',
        caption: 'The signal is a request, not a blow. The server finishes its work, if the environment gives it the **time**.',
        svg: `${B(80, 34, 330, 40, 'f-green', ['a slow request', 'd-bold d-small'])}${T(424, 59, '1.5 s: full answer, 200', R)}${B(410, 86, 110, 40, 'f-green', ['after()', M])}${T(534, 111, 'the work afterwards', R)}
          ${A('M146 178 V132', '-bad')}${T(146, 200, '0.3 s: stop signal', 'd-bad d-small d-mid')}${B(216, 138, 190, 36, 'f-red', ['new request: refused', 'd-bold d-small'])}${T(640, 200, '4.5 s: process ended', S + ' d-mid')}${T(80, 24, '0', S)}`
      },
      {
        id: 'error', viewBox: '0 0 720 224', title: 'One error, two readers',
        desc: 'A Server Component throws the error database password wrong for user tram. The visitor gets a page with only the digest, a number. The function onRequestError in instrumentation gets the message, the same digest, the path, the route and the kind of rendering, and sends it to the error service. Support can match the two by the number.',
        caption: 'The number connects both sides. Show it on your error page, so that a passenger can **read it out**.',
        svg: `${B(12, 82, 200, 60, 'f-red', ['error on the server', 'd-bold d-small'], ['in a Server Component', S])}${A('M212 98 C250 80 260 58 296 54')}${A('M212 126 C250 144 260 168 296 172')}
          ${B(300, 20, 408, 68, 'f-blue', ['the visitor', 'd-bold d-small'], ['digest 2861041425', M])}${B(300, 124, 408, 88, 'f-green', ['onRequestError', 'd-mono d-small'], ['digest 2861041425, GET /broken, render', M], ['password wrong for user tram', M])}`
      }
    ],
    steppers: [{
      id: 'release', viewBox: '0 0 720 156', title: 'A release, with a tab that is already open',
      desc: 'Seven frames with server A, server B and an open tab. 1: both servers run version 1. 2: B gets version 2, the tab has version 1. 3: the tab asks for a file of version 1 and lands on B: 404. 4: the tab sends a form and lands on B: failed to find the action, 409. 5: with the old files kept in a common place, the file is found. 6: with a fixed key, the action runs on both. 7: with a deployment id, server and browser can see that the versions differ, and the browser loads the page again.',
      svg: `<g class="step-frame" data-caption="Step 1: two servers run version 1. Somebody opens the site and leaves the tab open. The page in this tab knows the names of its JavaScript files, and the id of the Server Action behind its button.">${fr(['f-green', 'version 1', ''], ['f-green', 'version 1', ''], ['f-green', 'version 1', 'open since 9 o\'clock'], 'all the same')}</g>
        <g class="step-frame" data-caption="Step 2: a new version is released, one server after the other. For some minutes, both versions run at the same time. The tab belongs to the old one, and it can stay open for days.">${fr(['f-green', 'version 1', ''], ['f-blue', 'version 2', 'just started'], ['f-green', 'version 1', 'does not know it'], 'this moment comes with every release')}</g>
        <g class="step-frame" data-caption="Step 3: the tab needs one more JavaScript file. The request lands on server B, which has only the files of version 2. In the test, one of seven files of the old page was missing on the new server: 404.">${fr(['f-green', 'version 1', ''], ['f-red', 'version 2', '404: no such file'], ['f-red', 'version 1', 'a button does nothing'], 'missing file', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: the tab sends a form. Server B does not know the id of the action, and answers 409 with the message Failed to find Server Action. This happened in the test even when the code was the same and had only been built twice.">${fr(['f-green', 'version 1', 'would accept it'], ['f-red', 'version 2', '409: unknown action'], ['f-red', 'version 1', 'the report is lost'], 'failed to find Server Action', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the first repair. The files of the last releases stay in one place that all versions use, for example on the CDN. Their names contain a hash of the content, so they never get in each other's way.">${fr(['f-green', 'version 1', ''], ['f-green', 'version 2', 'old files are still there'], ['f-green', 'version 1', 'file found'], 'keep the files of old releases', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the second repair. All builds get the same key for the Server Actions as a variable. In the test, an action from the page of one build then ran on the other one, even after a change in another file.">${fr(['f-green', 'version 1', 'key K'], ['f-green', 'version 2', 'key K'], ['f-green', 'version 1', '200: report arrived'], 'one key for all builds', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the third repair. Each release has a deployment id. The files carry it, and the server sends its own id along. If the ids differ at the next click on a link, the browser loads the whole page again, and gets the new version.">${fr(['f-blue', 'version 2', 'id v2'], ['f-blue', 'version 2', 'id v2'], ['f-blue', 'version 2', 'loaded again at a click'], 'ids differ: load the page again', 'd-good')}</g>`
    }],
    bigPicture: [
      '"It works" on your computer means: one server, one version, and nobody was there before. Production takes away all three. So there are three groups of questions. **Where** does it run, and which features exist there? What must several servers **share**? And what happens in the minutes when the **old and the new** version are both in use?',
      { figure: 'targets' },
      'A platform that is made for Next.js answers most of these questions for you, and you pay for that. If you host it yourself, the answers are your work. It is not magic and it is not very much. But each point that you leave out shows up as a strange error that nobody can repeat, because on every single server everything is right.'
    ],
    stepsIntro: ['Kestrel Valley Tram shows its departures at `tram.example`. Ingrid changes the notices, and Marek runs the site. For this guide, a small version was built with Next.js 16.5.3, React 19.3.1 and Node 24.24.0, and started several times side by side on one computer. A small program took the place of the database and of the common store. The numbers come from requests to these servers. **Not tested**: a real container platform, a real Redis, a CDN, and the behaviour in a browser.'],
    steps: [
      {
        title: 'choose the target by the features',
        body: [
          'Write down what the app needs: cookies, Server Actions, pages that renew themselves, the proxy, optimised images. If any of these is on the list, you need a server. Then a platform, `next start` or a container are all possible.',
          'If nothing is on the list, `output: \'export\'` writes plain files. The result can lie on any web space and hardly ever fails. But decide early. In the test, the first Server Action stopped the build: "Server Actions are not supported with static export". A page that reads a cookie stopped it as well.',
          'After the features, ask who will look after it. A cheap server that nobody updates is not cheap.'
        ]
      },
      {
        title: 'build one small package',
        body: [
          'With `output: \'standalone\'`, the build collects what is really needed to run. In the test, `node_modules` had 360 MB, and the finished folder 39 MB. It started in about 0.3 seconds with `node server.js`.',
          'Two folders are **not** in it: `.next/static` and `public`. You copy them yourself, or put them on the CDN. If you forget it, the page appears without styles, and no button works.',
          'Build **once**, and start the same package everywhere. Do not build on each server. The reason follows in step 4: two builds of the same code are not the same.'
        ]
      },
      {
        title: 'give the servers a common memory',
        body: [
          'By default, each server keeps its cache for itself. In the test, the departure changed from 10:20 to 10:35, and the webhook reached server A. A showed 10:35, and B still showed 10:20. With the profile of this page, that can last for an hour or longer.',
          { figure: 'shared' },
          'The repair is a cache handler. It is a file with five functions: get an entry, set an entry, and three for the tags. In the test it needed about 40 lines, and both servers showed 10:35 with the next request. The database was read once and not twice.',
          'In production, you would use Redis and a ready-made handler. It must also forget old entries, and it must not fail when the store is away: then it answers "I have nothing", and the page is made the slow way.',
          { callout: { kind: 'version', paras: ['There are two settings with nearly the same name. `cacheHandlers`, plural, is for `\'use cache\'` in version 16. `cacheHandler`, singular, is for the older cache: pages that renew themselves and `fetch` with `revalidate`. An app in the middle of a migration may need both.'] } }
        ]
      },
      {
        title: 'think of the tabs that are already open',
        body: [
          { stepper: 'release' },
          'Three settings solve this together. Keep the files of the last releases. Set `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` to the same value for all builds. And give each release a `deploymentId`, so that server and browser notice when they do not fit together.',
          'The second one surprises most people. The same code was built twice in the test, without the key. The files of both builds had the same names, but the action of the one page failed on the other server with 409. With the key, it ran.',
          'What is typed into a form is lost when the page loads again. So store longer inputs in between.'
        ]
      },
      {
        title: 'know when a value is read',
        body: [
          { figure: 'when' },
          'Variables with `NEXT_PUBLIC_` are not read at the start. They are replaced by their value during the build, like with "search and replace". In the test, the value was changed when the server started, and the page still showed the old one.',
          'The same applies to every page that is made in advance: it contains what was true during the build. If a value should come from the running server, read it in a part that is made for each request, for example after `await connection()`.',
          'So for one package in several environments: no address and no switch with `NEXT_PUBLIC_`, if it differs between them. Give such values to the browser from the server, as a prop or from a small handler.'
        ]
      },
      {
        title: 'see what happens, and stop cleanly',
        body: [
          { figure: 'error' },
          'In production, the browser does not get the message of a server error, only a number. That protects your secrets, and it leaves you blind if you do nothing. The function `onRequestError` in `instrumentation.js` gets everything: message, number, path and route. Send it to your error service from there.',
          'In the test, the response had the status 200, although a part of the page had failed. The page was already on its way when the error came. So do not look only at status codes.',
          { figure: 'stop' },
          'At the end of a release, the old servers get a signal to stop. In the test, a request that had begun was answered completely, and the work in `after()` ran. New requests were refused at once. So the load balancer must stop sending requests **before** the signal, and the environment must wait long enough. The documentation recommends 10 to 30 seconds.'
        ]
      },
      {
        title: 'move from the Pages Router one route at a time',
        body: [
          'Both routers work in one app. In the test, a page in `pages/` with `getServerSideProps` and the new pages in `app/` came from the same server. So nobody has to rewrite everything at once.',
          { table: { title: 'What becomes what', head: ['Pages Router', 'App Router', 'Watch out'], rows: [
            ['`_app` and `_document`', '`app/layout.js`', 'both exist until the last page has moved'],
            ['`getServerSideProps`', '`await` in the page', 'one slow request after the other, if you are not careful'],
            ['`getStaticProps`, `revalidate`', '`\'use cache\'`, `cacheLife`', 'nothing is cached unless you write it'],
            ['`next/router`', '`next/navigation`', 'no `query` object, there are several hooks'],
            ['`pages/api`', '`app/.../route.js`', 'can stay for a long time']
          ] } },
          'Begin with a page that is small and not important. Then take a group of pages that people walk through together. A click from one router to the other loads the whole page, so a path that goes back and forth feels slow. Compare the numbers of each step with the ones before, and only then take the next one.'
        ]
      }
    ],
    stepsAfter: ['Marek now tries every release with two servers and one tab that he opened before. It takes three minutes. It has found more mistakes than all the tests that run against one fresh server.'],
    staffIntro: 'A staff-level answer adds four points: when self-hosting is worth it, how to go back, what to measure, and how a migration does not get stuck.',
    staffPoints: [
      { title: 'Count people, not only servers', body: [
        'A platform costs money every month. Your own servers cost nights, updates and knowledge. Good reasons for hosting it yourself are rules about where data may lie, an existing container platform with a team, or very high traffic. "The bill is too high" is a reason only if you have counted the working hours, too.',
        'Keep the exit open in both directions. If you use few special features of a platform, you can still move in two years.'
      ] },
      { title: 'Plan the way back', body: [
        'A release must be easy to undo. That works if the old package is still there, and if the old code can work with the new database. So change a table in two releases: first add, then remove.',
        'Remember the cache in the common store. After a step back, it may hold entries that the new version has written. For `\'use cache\'`, a changed function gets new keys by itself. Data that you store yourself needs the same care.'
      ] },
      { title: 'Four numbers on one screen', body: [
        'How many requests fail? How long do the slowest five per cent take? How many hits does the cache have? Which version do people use? Mark every release on these charts. Most problems begin at such a mark.',
        { callout: { kind: 'staff', paras: ['Traces connect the parts: this page took two seconds, and 1.8 of them were one query. Next.js creates such traces itself when OpenTelemetry is set up in `register`. And measure with real visitors as well, because a fast server does not help if the script is too big for an old phone.'] } }
      ] },
      { title: 'A migration needs an end', body: [
        'Many teams move the first ten pages quickly, and then keep two routers for three years. Each change then has to be made twice. So agree on a list, a date, and a rule: new pages only in `app/`. And count the pages that are left where all can see it.'
      ] }
    ],
    walks: [
      { label: 'the settings and the package', lang: 'js',
        code: `// next.config.mjs
import path from 'node:path';

export default {
  output: 'standalone',
  cacheComponents: true,
  partialPrefetching: true,
  deploymentId: process.env.DEPLOYMENT,                             // for example the short commit hash
  cacheHandlers: { default: path.resolve('cache-handler.cjs') }
};

// Dockerfile, shortened (not run for this guide)
//   FROM node:24-slim AS build
//   WORKDIR /app
//   COPY package.json package-lock.json ./
//   RUN npm ci
//   COPY . .
//   RUN npx next build          # DEPLOYMENT and the key for the actions must be set here
//
//   FROM node:24-slim
//   WORKDIR /app
//   COPY --from=build /app/.next/standalone ./
//   COPY --from=build /app/.next/static ./.next/static
//   COPY --from=build /app/public ./public
//   USER node
//   CMD ["node", "server.js"]

// measured without a container:
//   node_modules 360 MB     .next/standalone 39 MB     .next/static 1 MB     start 0.3 s`,
        notes: [
          'Pass secrets to the build with the secret function of your build tool. A value in an `ENV` line of the Dockerfile stays readable in the image.',
          'The server listens on `PORT` and `HOSTNAME`. In a container, the host name usually has to be `0.0.0.0`.'
        ] },
      { label: 'a cache handler for several servers', lang: 'js',
        code: `// cache-handler.cjs: the version used in the test, with plain HTTP in place of Redis
let tags = {};                                                      // copy of the common list

module.exports = {
  async get(key) {
    try {
      const e = await store.read(key);
      if (!e) return undefined;
      let revalidate = e.revalidate;
      for (const t of e.tags) {
        const { stale = 0, expired = 0 } = tags[t] ?? {};
        if (expired > e.timestamp && expired <= Date.now()) return undefined;   // gone: make a new one
        if (stale > e.timestamp) revalidate = -1;                               // old: show it, and renew
      }
      return { ...e, revalidate, value: new Blob([Buffer.from(e.value, 'base64')]).stream() };
    } catch { return undefined; }                                   // the store is away: a miss, no crash
  },
  async set(key, pending) {
    const e = await pending;
    const value = Buffer.from(await new Response(e.value).arrayBuffer()).toString('base64');
    await store.write(key, { ...e, value });
  },
  async refreshTags() { tags = await store.readTags(); },           // before the first read of a request
  async getExpiration(list) { return Math.max(0, ...list.map(t => tags[t]?.expired ?? 0)); },
  async updateTags(list, d) {
    const now = Date.now(), change = {};
    for (const t of list) change[t] = d ? { stale: now, expired: now + d.expire * 1000 } : { expired: now };
    Object.assign(tags, change);
    await store.addTags(change);
  }
};

// notice changed to 10:35, webhook to A         A        B       database reads
// each server for itself                        10:35    10:20   3 (B still old)
// with this handler                             10:35    10:35   2 (one before, one after)`,
        notes: [
          'It is shortened: `set` and the tag functions need the same `try` as `get`. Eviction is missing completely. Give each entry an end date in the store.',
          'The clocks of the servers matter here, because times are compared. Keep them in step with the usual time service.'
        ] },
      { label: 'open tabs: what the test showed', lang: 'text',
        code: `page loaded from build 1, then requests to build 2

                                   files missing     action sent to build 2
code changed, nothing set          1 of 7            409  Failed to find Server Action
same code, built twice             0 of 7            409  Failed to find Server Action
code changed, same key             1 of 7            200  the action ran

with deploymentId:
  file in the page of build 1      /_next/static/chunks/0cz1d0mv5g_q7.js?dpl=v1
  answer of the server v2          x-nextjs-deployment-id: v2

how to make the key, once, and store it with your other secrets:
  openssl rand -base64 32
  NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=...  next build`,
        notes: [
          'The key protects values that an action has taken from the page. Change it from time to time, and expect that open tabs then have to load again.',
          'That the browser loads the page again when the ids differ is from the documentation. The test only looked at the headers.'
        ] },
      { label: 'errors, start and stop', lang: 'js',
        code: `// instrumentation.js
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') await startTracing();  // for example OpenTelemetry
}

export async function onRequestError(error, request, context) {
  await sendToErrorService({
    message: error.message, digest: error.digest,
    path: request.path, route: context.routePath, kind: context.routeType
  });
}

// what arrived in the test for a page with a broken part
// { "message": "database password wrong for user tram", "digest": "2861041425",
//   "path": "/broken", "method": "GET", "routerKind": "App Router", "routePath": "/broken",
//   "routeType": "render", "renderSource": "react-server-components" }
// in the page for the visitor: the digest, not the message. Status of the response: 200.

// stop signal (SIGTERM) 0.3 s after the start of a slow request
//   slow request:        200, complete, after 1.5 s
//   work in after():     ran
//   new request:         ECONNREFUSED
//   end of the process:  after 4.5 s, exit code 143`,
        notes: [
          'Exit code 143 means "ended by SIGTERM". Some systems report this as a crash. Here it is normal.',
          'Before you send errors away, remove what is private: a path can contain a customer number, and a message a mail address.'
        ] }
    ],
    demos: [
      {
        title: 'Two servers behind one door',
        intro: 'Ingrid changes the departure. The balancer sends your requests to A and B in turn. Switch the common store on and off.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="tm-shared"> common store for entries and tags</label><button type="button" class="tm-change">Departure 5 minutes later, webhook to A</button><button type="button" class="tm-load">Load the page</button></div>
          <div class="demo-stage"><p>True departure: <strong class="tm-true"></strong></p><p>Server A: <strong class="tm-a"></strong> &nbsp; Server B: <strong class="tm-b"></strong></p><p>Reads of the database: <strong class="tm-reads"></strong></p></div><ol class="tm-log"></ol><p class="demo-readout tm-read" aria-live="polite"></p>`,
        css: '.tm-log{font-size:.9rem;padding-left:1.6em;min-height:5em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let min = 20, turn = 0, reads = 0, own = { A: null, B: null }, common = null, log = [];
          const time = m => `${10 + Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, on = () => $('.tm-shared').checked, val = s => on() ? common : own[s];
          function show(text) {
            G.put($('.tm-true'), time(min)); G.put($('.tm-reads'), String(reads));
            for (const s of ['A', 'B']) G.put($('.tm-' + s.toLowerCase()), val(s) === null ? 'nothing stored' : time(val(s)));
            G.put($('.tm-log'), log.slice(-5).map(l => G.el('li', {}, l))); G.put($('.tm-read'), text);
          }
          $('.tm-change').addEventListener('click', () => { min += 5; if (on()) common = null; else own.A = null; show(on() ? 'The tag is in the common list. Both servers will see it.' : 'Server A has forgotten its entry. Server B was not told.'); });
          $('.tm-load').addEventListener('click', () => {
            const s = 'AB'[turn++ % 2]; let from = 'from the cache';
            if (val(s) === null) { reads++; from = 'from the database'; if (on()) common = min; else own[s] = min; }
            log.push(`Server ${s}: ${time(val(s))}, ${from}`);
            show(val(s) === min ? `Server ${s} is right.` : `Server ${s} shows ${time(val(s))}, but the tram leaves at ${time(min)}. The next click may show the right time again.`);
          });
          $('.tm-shared').addEventListener('change', () => { own = { A: null, B: null }; common = null; reads = 0; log = []; turn = 0; show(on() ? 'Both servers use one store.' : 'Each server has its own memory.'); });
          show('Each server has its own memory. Load the page a few times.');
        },
        read: 'Without the common store, load twice, change, and load four times. The answers alternate. Count the reads as well: two servers ask twice for the same thing.'
      },
      {
        title: 'Where can this app run?',
        intro: 'Tick what the app needs and what the company has. The proposal follows the rules of this guide.',
        markup: `<fieldset class="dt-set"><legend>The app needs</legend><label><input type="checkbox" class="dt-cookies"> login with cookies</label><label><input type="checkbox" class="dt-actions"> Server Actions</label><label><input type="checkbox" class="dt-renew"> pages that renew themselves</label></fieldset>
          <fieldset class="dt-set"><legend>The company has</legend><label><input type="checkbox" class="dt-team"> a container platform and people for it</label><label><input type="checkbox" class="dt-many"> traffic for more than one server</label></fieldset>
          <div class="demo-stage"><p>Proposal: <strong class="dt-out"></strong></p><ul class="dt-todo"></ul></div><p class="demo-readout dt-read" aria-live="polite"></p>`,
        css: '.dt-set{border:1px solid currentColor;border-radius:8px;display:flex;flex-wrap:wrap;gap:12px;margin:0 0 10px}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = k => $('.dt-' + k).checked;
          function run() {
            const need = ['cookies', 'actions', 'renew'].filter(on), team = on('team'), many = on('many');
            const out = !need.length ? 'static export on a CDN' : team ? 'container with standalone output' : 'a platform for Next.js';
            const todo = !need.length ? ['build again when the content changes'] : team ? ['copy static and public into the image', 'send errors with onRequestError', 'keep the files of old releases, set a deploymentId'] : ['set a limit for the cost', 'send errors with onRequestError'];
            if (need.length && team && many) { if (on('renew')) todo.push('cache handler with a common store'); if (on('actions')) todo.push('the same key for the actions in all builds'); }
            G.put($('.dt-out'), out); G.put($('.dt-todo'), todo.map(t => G.el('li', {}, t)));
            G.put($('.dt-read'), !need.length ? 'Nothing here needs a server. Files hardly ever fail.' : !team && many ? 'Several servers without people for them are a risk. Let the platform do it.' : team && many ? 'Now the servers have to share things. Look at the last lines of the list.' : 'One server can do all of this. The work begins with the second one.');
          }
          for (const k of ['cookies', 'actions', 'renew', 'team', 'many']) $('.dt-' + k).addEventListener('change', run);
          run();
        },
        read: 'Start with nothing ticked. Then add one Server Action and see how the answer jumps.'
      }
    ],
    mistakes: [
      { wrong: 'We have the standalone folder, so the image is complete.', right: '`.next/static` and `public` are not in it. Copy them, or put them on the CDN.' },
      { wrong: 'Each server builds the app when it starts.', right: 'Two builds of the same code have different keys. Build once, and start the same package everywhere.' },
      { wrong: 'The webhook calls `revalidateTag`, so all visitors see the new time.', right: 'Only the server that was called knows it. Several servers need a common store for entries and tags.' },
      { wrong: 'I set `NEXT_PUBLIC_API` in the container.', right: 'It was fixed during the build. Read a normal variable on the server, and pass on the value.' },
      { wrong: 'After a release, I delete the old files.', right: 'Open tabs still ask for them. Keep the files of the last releases.' },
      { wrong: 'All answers have the status 200, so there are no errors.', right: 'With streaming, a part can fail after the status has been sent. Report errors with `onRequestError`.' },
      { wrong: 'We stop all work for two months and migrate.', right: 'Both routers run side by side. Move one route, measure, and go on.' }
    ],
    say: [
      'I choose by features first. If nothing needs a server, I export plain files. Otherwise there are three ways with the same features: a platform, next start on a server, or a container with standalone output. The question is then how much of the work we want to do ourselves.',
      'With several servers, three things have to be the same. The cache needs a common store, for the entries and for the tags. The build is made once and started everywhere. And the key for the Server Actions is fixed. I have tried it: the same code, built twice, and the form from one server failed on the other with 409.',
      'At a release, I think of open tabs. I keep the files of the last versions, and I set a deployment id, so that an old tab loads the new page at the next click. The old server gets a stop signal and time to finish.',
      'I report server errors in instrumentation with onRequestError. The visitor sees only a number, and in our error service I find the message for this number. And from the Pages Router I move route by route, because both routers work in one app. I start with a small page and compare the numbers.'
    ],
    follow: [
      ['What if Redis is down?', 'The handler catches the error and says that it has nothing. The pages are then made the slow way, but they appear. I set a short time limit for each look, or a slow Redis is worse than none. And I check with a test that the database survives this extra load, or I limit it there.'],
      ['Would you put a CDN in front?', 'Yes, at least for the files under `/_next/static`. Their names change with the content, so they can be kept for a year. For the pages it depends. Pages with personal parts are sent with `private, no-store` and must not be stored. For static pages it works well, but then I also have to clear the CDN when something changes.'],
      ['How do you test version skew?', 'I start the old and the new package side by side. A script loads a page from the old one, and then asks the new one for all files of this page and sends its form. That takes a few seconds, and it runs before every release.'],
      ['Which page do you migrate first?', 'One that is simple, has some visitors and is not in the way of a sale, for example the opening hours. With it I solve the general things: layout, fonts, analytics, login in the header. After that I take whole paths that people walk through, so that they seldom change between the routers.'],
      ['How many servers do you need?', 'At least two, so that a release or a broken machine does not take the site down. For more I look at measurements: with how many requests per second does the slowest answer become too slow? Then I plan so that the load still fits when one server is missing.']
    ],
    quiz: [
      ['Which target cannot run Server Actions?', 'The static export. The build stops with an error.'],
      ['Which two folders do you have to add to the standalone folder?', '`.next/static` and `public`.'],
      ['Half of the visitors see an old value after a change. What do you suspect?', 'Several servers with separate caches. Only one of them heard of the change.'],
      ['The same code is built twice. Why does a form fail on the other server?', 'Each build makes its own key for the Server Actions, if none is set.'],
      ['`NEXT_PUBLIC_CITY` is changed when the server starts. What does the page show?', 'The old value. It was put in during the build.'],
      ['A visitor reports the number 2861041425. What do you do?', 'Look for this digest in the error service. The message is stored there with it.'],
      ['How do you begin the move to the App Router?', 'With one small page. Both routers run in the same app.']
    ],
    takeaways: [
      'Choose by features, then by the work that you want to do yourself.',
      'Build once, and start the same package everywhere.',
      'Several servers share a store for entries and tags.',
      'One key for the Server Actions, in all builds.',
      'Old tabs are normal: keep old files and set a `deploymentId`.',
      '`NEXT_PUBLIC_` is fixed during the build.',
      'The visitor gets the digest, `onRequestError` gets the story.',
      'Migrate route by route, with an end date.'
    ],
    related: ['caching-revalidation-next16', 'rendering-modes', 'app-router-rendering', 'real-user-monitoring', 'auth-security-nextjs'],
    staff: [
      'Count the working hours before you decide for your own servers.',
      'Try each release with two servers and a tab that was opened before.',
      'Keep the way back open: old package, and tables that fit both versions.',
      'Mark releases on the charts, and give the migration an end date.'
    ],
    sources: [
      ['Next.js: Self-Hosting', 'https://nextjs.org/docs/app/guides/self-hosting'],
      ['Next.js: cacheHandlers', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheHandlers'],
      ['Next.js: output', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/output'],
      ['Next.js: deploymentId', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/deploymentId'],
      ['Next.js: instrumentation.js', 'https://nextjs.org/docs/app/api-reference/file-conventions/instrumentation'],
      ['Next.js: Static Exports', 'https://nextjs.org/docs/app/guides/static-exports'],
      ['Next.js: Migrating to the App Router', 'https://nextjs.org/docs/app/guides/migrating/app-router-migration']
    ],
    portal: {
      good: [
        'Several instances must share three things: a cache store for entries and tags (`cacheHandlers`), one build, and one `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`. Two builds of the same code without it: the form of one page fails on the other server (409).',
        'Old tabs: keep the static files of past releases and set `deploymentId`. `NEXT_PUBLIC_` is fixed at build time. `onRequestError` in instrumentation gets the message, the visitor only the digest. Static export: no actions, cookies or proxy.'
      ],
      code: { lang: 'js', tags: ['nextjs', 'self-hosting', 'docker', 'deployment'], src: "// next.config.mjs\nexport default {\n  output: 'standalone',              // copy .next/static and public yourself\n  deploymentId: process.env.DEPLOYMENT,\n  cacheHandlers: { default: path.resolve('cache-handler.cjs') }  // shared store\n};\n// build once with NEXT_SERVER_ACTIONS_ENCRYPTION_KEY set, start it everywhere" }
    }
  });
})();
