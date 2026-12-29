(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('nextjs-production', {
    schema: 3,
    id: 'nextjs-production',
    track: 'next',
    order: 9,
    level: 'Hard',
    title: 'Running Next.js in production: deployment targets, self-hosting, observability and migrating from the Pages Router',
    concepts: ['nextjs', 'deployment', 'self-hosting', 'docker', 'observability', 'migration'],
    verified: '2026-12-25',
    goal: 'After this guide you can choose a way to run a Next.js app, name what breaks with several servers, and move an old app step by step.',
    ask: ['Which features does the app use: server actions, images, caching?', 'Who looks after servers with us, and do they want to?', 'How many visitors are there, and how much does an outage cost?', 'Where must the data lie?'],
    plain: 'The app runs on your computer. Now it should go to where visitors can reach it, on two servers in case one fails. After the first release strange things happen: a form reports "not found", an old price appears every second time, and open tabs show errors. Why?',
    start: {
      know: 'You know `next build` and `next start`, and that Next.js remembers results on the server.',
      need: 'With **one** server and **one** version everything is simple. In live operation there are several servers and, for some time after each release, **two versions at once**: the old one in open tabs and the new one on the server. Almost all surprises come from this.'
    },
    words: [
      ['Self-hosting', 'You run the servers yourself.'], ['Instance', 'One of several running copies of the app.'], ['Load balancer', 'Spreads visitors over the instances.'], ['Container', 'The app packed together with everything it needs.'], ['standalone', 'Next.js puts only the needed files into one folder.'], ['Static export', 'Only finished files, no server.'], ['Version skew', 'An old tab speaks with a new server.'], ['deploymentId', 'The name of a version.'], ['Graceful shutdown', 'Finish the running requests, then stop.'], ['Digest', 'A number in place of the error text.']
    ],
    big: [
      { figure: 'two' },
      { ordered: ['Choose the way by the features.', 'Build one package.', 'What several servers must share.', 'Open tabs and new versions.', 'See what happens, and stop cleanly.', 'Move an old app route by route.'] }
    ],
    lesson: [
      {
        title: 'Which way?',
        body: [
          { word: ['Static export', '`output: \'export\'` gives only files. They can lie anywhere and hardly cost anything. But without a server there are no server actions, no cookies, no fresh data.'] },
          { word: ['Self-hosting', 'If you need a server, there are two directions: a platform that runs Next.js for you, or your own servers.'] },
          { table: { title: 'What do you get, what do you give?', head: ['Way', 'Good', 'Your work'], rows: [
            ['static export', 'cheap, unbreakable', 'live without server features'],
            ['platform (e.g. Vercel)', 'everything works at once', 'costs, dependence'],
            ['own container', 'full control, any place', 'cache, updates, observing, scaling']
          ] } },
          'So begin with the **features**, and then ask who takes on the work. Own servers are not cheaper if two people look after them.',
          { think: { q: 'A company website with ten pages and a contact form. Which way?', a: 'Static export, and the form goes to a small service. A server for one form is a lot of work for little.' } }
        ]
      },
      {
        title: 'One package',
        body: [
          { word: ['Container', 'App, Node.js and settings in one package. It runs the same everywhere.'] },
          { word: ['standalone', 'With `output: \'standalone\'` Next.js looks for the really needed files. The package becomes many times smaller.'] },
          { code: { label: 'Dockerfile', lang: 'text', src: "FROM node:24-slim AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:24-slim\nWORKDIR /app\nENV NODE_ENV=production HOSTNAME=0.0.0.0\nCOPY --from=build /app/.next/standalone ./\nCOPY --from=build /app/.next/static ./.next/static       # is NOT included\nCOPY --from=build /app/public ./public                   # neither\nUSER node\nCMD [\"node\", \"server.js\"]" } },
          'The two copied folders are often forgotten. Then the page appears without styles and without JavaScript.',
          'And watch out with variables. `NEXT_PUBLIC_…` is written into the JavaScript **while building**. Setting it later in the container has no effect. All others are read on the server while running.',
          { play: { id: 'env', title: 'Try it: when is the value read?', js: "// building: NEXT_PUBLIC_ is replaced in the text\nconst source = 'fetch(process.env.NEXT_PUBLIC_API + \"/products\")';\nconst atBuild = { NEXT_PUBLIC_API: 'https://test.example.com' };\nconst built = source.replace(/process\\.env\\.(NEXT_PUBLIC_\\w+)/g, (_, name) => JSON.stringify(atBuild[name]));\n\nconsole.log('in the finished file:', built);\nconsole.log('container starts with NEXT_PUBLIC_API=https://live.example.com');\nconsole.log('in the finished file:', built);", task: 'How do you get a value into the browser that differs from server to server?' } },
          { think: { q: 'So how do you use the same package for test and live?', a: 'Read an ordinary variable on the server and hand the value to the client component as a prop. Then building once is enough.' } }
        ]
      },
      {
        title: 'What servers must share',
        body: [
          { word: ['Instance', 'Two copies of the app run at the same time, so that one may fail.'] },
          { word: ['Load balancer', 'Sends each request to one of them. The next one may land somewhere else. So nobody may rely on something that lies only in the memory of **one** copy.'] },
          'Three things must therefore be the same everywhere:',
          { ordered: ['**The cache:** a common store (`cacheHandlers`, for example Redis), otherwise the price jumps.', '**The build:** build once and start the same package everywhere. Two builds have different names for files.', '**The key for server actions:** `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`, fixed while building. Otherwise server B does not understand the form from server A.'] },
          { play: { id: 'build', title: 'Try it: built twice', js: "let counter = 0;\nconst build = key => ({ key: key ?? 'random-' + ++counter });          // without a fixed key: random\nconst drawForm = server => ({ action: 'saveOrder', sealedWith: server.key });\nconst send = (form, server) => form.sealedWith === server.key ? 'saved' : 'error: action not found';\n\nconst a = build(), b = build();\nconsole.log('each server builds itself: ', send(drawForm(a), a), '|', send(drawForm(a), b));\n\nconst one = build();\nconsole.log('one build, started twice:  ', send(drawForm(one), one), '|', send(drawForm(one), one));\nconsole.log('fixed key, two builds:     ', send(drawForm(build('K')), build('K')));", task: 'Why does nobody notice this mistake with a single server?' } },
          { demo: 0 },
          { think: { q: 'Where do uploaded files go?', a: 'Not onto the disk of one server. The other one does not have them, and with the next release they are gone. They belong in a storage service.' } }
        ]
      },
      {
        title: 'Two versions at once',
        body: [
          { word: ['Version skew', 'You release version 2. Asha has had a tab with version 1 open for an hour. She clicks. Her old JavaScript asks for files and actions that no longer exist.'] },
          { stepper: 'skew' },
          'Two measures belong together:',
          { word: ['deploymentId', 'The name of the version in the configuration. If an old tab meets a new server, Next.js notices it and loads the page completely anew at the next click.'] },
          '**Keep old files:** put the static files of the last versions on the CDN and delete them only after days.',
          { code: { label: 'next.config.js', lang: 'js', src: "export default {\n  output: 'standalone',\n  deploymentId: process.env.GIT_SHA,                  // e.g. the commit\n  assetPrefix: 'https://cdn.example.com',             // here the old files stay\n  cacheMaxMemorySize: 0,                              // no cache of its own per server\n  cacheHandlers: { default: require.resolve('./shared-cache.js') },\n};" } },
          { think: { q: 'The form is half filled in, and the page reloads by itself. How do you soften this?', a: 'Reload only when changing the page, not in the middle of typing. And keep long inputs in `sessionStorage`.' } }
        ]
      },
      {
        title: 'See and stop',
        body: [
          'On your computer you see errors in the terminal. In live operation you must send them somewhere:',
          { code: { label: 'instrumentation.js', lang: 'js', src: "export function register() {\n  // runs once when the server starts: connect the monitoring\n}\n\nexport async function onRequestError(error, request, context) {\n  await report({\n    message: error.message,\n    digest: error.digest,\n    path: request.path,\n    route: context.routePath,\n  });\n}" } },
          { word: ['Digest', 'The visitor sees no details, only a number such as "Error 2849". In your monitoring you find the full text for this number.'] },
          'Beware: with streaming, the status 200 has long been sent when something fails at the bottom. So "all answers are 200" does not mean that everything is well.',
          { word: ['Graceful shutdown', 'With a release the old server receives the signal `SIGTERM`. It should finish the running requests, take no new ones, and only then stop.'] },
          { lines: { title: 'And an address for the load balancer', lang: 'js', rows: [
            ["// app/api/health/route.js", ''],
            ["export const GET = () => new Response('ok');", 'If no answer comes, this server gets no more visitors.']
          ] } },
          { think: { q: 'Should the health address also ask the database?', a: 'Careful. If the database is slow for a moment, all servers are taken out at the same time, and everything is dark. Better observe the database separately.' } }
        ]
      },
      {
        title: 'Move an old app',
        body: [
          'Many large apps still use the **Pages Router** (`pages/`). Both can run side by side in one app. So never everything at once:',
          { ordered: ['Update Next.js, change nothing else, release.', 'Move the layout: `app/layout.js` beside `_app.js`.', 'Move one small, unimportant page. Measure speed and errors.', 'Then page by page, the important ones in the middle, not last.', 'Delete the old one as soon as the new one is stable.'] },
          { demo: 1 },
          'Between an old and a new page the browser loads everything anew. So move pages that belong together at the same time, for example list and detail.',
          { think: { q: 'Why not begin with the most important page? It would bring the most.', a: 'On the first page you learn. Mistakes there should hit few people. After two or three small ones comes the important one.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A CDN in front', body: [
        'Yes, for files and for pages that are the same for all. Check that it takes the headers of Next.js into account. Otherwise it mixes up HTML and data for the router.'
      ] },
      { title: 'What if the common cache fails?', body: [
        'The app must go on: catch the error, calculate anew, and report it. A cache is an acceleration, not a precondition.'
      ] },
      { title: 'How many servers?', body: [
        'At least two, so that one may fail. For the rest: measure how many requests one can manage, and leave a third in reserve.'
      ] },
      { title: 'Images', body: [
        '`next/image` calculates sizes on your server and needs computing power for it. With many pictures, hand this over to a CDN with a `loader`.'
      ] }
    ],
    walk: [
      'A release without interruption, step by step:',
      { table: { title: 'The sequence', head: ['Step', 'Why'], rows: [
        ['build **once**, name = commit', 'the same everywhere'],
        ['copy the static files to the CDN', 'before the first new page asks for them'],
        ['start a new server, wait for `health`', 'nobody lands on something unfinished'],
        ['send 5 percent of the visitors there', 'mistakes hit few'],
        ['compare errors and speed', 'decide by numbers'],
        ['all to the new one, old one gets `SIGTERM`', 'it finishes its work'],
        ['keep the old files for a week', 'for open tabs']
      ] } },
      { play: { id: 'release', title: 'The traffic light between 5 and 100 percent', js: "function decide({ oldErrors, newErrors, visits }) {\n  if (visits < 500) return 'wait: too few visits';\n  if (newErrors > oldErrors * 1.5 + 0.1) return 'back: ' + newErrors + ' % instead of ' + oldErrors + ' %';\n  return 'go on';\n}\nconsole.log(decide({ oldErrors: 0.4, newErrors: 2.0, visits: 120 }));\nconsole.log(decide({ oldErrors: 0.4, newErrors: 2.0, visits: 900 }));\nconsole.log(decide({ oldErrors: 0.4, newErrors: 0.5, visits: 900 }));", task: 'Why not go back already with 120 visits? How many errors would that be?' } },
      { lines: { title: 'How do you test all this before?', lang: 'text', rows: [
        ['start two instances locally', 'ports 3001 and 3002, a small proxy in front'],
        ['send a form', 'Drawn by A, received by B.'],
        ['change a price', 'Reload ten times: does it jump?'],
        ['leave a tab open, start version 2, click', 'Does it recover by itself?'],
        ['send SIGTERM during a slow request', 'Is it still answered?']
      ] } }
    ],
    mistakes: [
      { wrong: '"The standalone folder is complete."', right: '`.next/static` and `public` must be copied as well.' },
      { wrong: 'Each server builds for itself when starting.', right: 'Build once, start everywhere.' },
      { wrong: 'Setting `NEXT_PUBLIC_…` in the container.', right: 'It was fixed while building.' },
      { wrong: 'Deleting old files right after the release.', right: 'Open tabs still need them.' },
      { wrong: '"All answers are 200."', right: 'With streaming a part can fail later. Use `onRequestError`.' }
    ],
    say: [
      'I choose by features: without a server a static export, otherwise a platform or a container of our own. The question is who takes on the work.',
      'Several servers must share three things: the cache, one build, and the key for server actions.',
      'After each release there are two versions at the same time. So I keep old files and set a `deploymentId`.',
      'Errors go to the monitoring through `onRequestError`. When stopping, the server finishes its requests. And from the Pages Router I move route by route.'
    ],
    follow: [
      ['How do you test version skew?', 'Open a tab, release a new version, click in the old tab. As a Playwright test with two builds this can also be automated.'],
      ['Edge or Node.js?', 'Node.js as a rule. It can do everything and is close to the database. Edge brings something only for tiny decisions in front of the page.'],
      ['How do you go back after a bad release?', 'Start the previous package again, it still exists. Changes to the database must therefore always fit the old version as well.'],
      ['What costs the most when hosting yourself?', 'Not the servers but the attention: updates, alarms at night, scaling. I calculate this in hours.']
    ],
    quiz: [
      ['What is missing in the standalone folder?', '`.next/static` and `public`.'],
      ['When is `NEXT_PUBLIC_` read?', 'While building.'],
      ['What must several servers share?', 'Cache, build and the key for server actions.'],
      ['What is version skew?', 'An old tab speaks with a new server.'],
      ['What does the visitor see of an error?', 'Only the digest, a number.'],
      ['How do you move from the Pages Router?', 'Route by route, both side by side.']
    ],
    takeaways: [
      'Features first, then the way.',
      'Build once, start everywhere.',
      'Nothing important in the memory of one server.',
      'After a release two versions live.',
      'Move in small steps.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 190', title: 'Two servers and what they share',
        desc: 'Visitors to load balancer to server A and B; both use shared cache, same build, same key.',
        caption: 'Everything green must be the same for both. Otherwise it depends on chance what you see.',
        svg: `${B(110, 4, 140, 36, 'f-grey', 'load balancer')}${A('M150 40 L96 58')}${A('M210 40 L264 58')}${B(20, 62, 130, 40, 'f-blue', 'server A')}${B(210, 62, 130, 40, 'f-blue', 'server B')}${A('M86 102 V126')}${A('M274 102 V126')}<rect class="f-green" x="10" y="130" width="340" height="50" rx="8"/>${T(180, 151, 'the same for both', 'd-bold d-mid')}${T(180, 170, 'cache · build · key', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'skew', viewBox: '0 0 360 150', title: 'An old tab and a new server',
        desc: 'Tab v1, server v1: fine. Release: server v2. Click: asks for old file, 404. With id: page loads v2.',
        svg: frames([['tab: v1', 'server: v1', 'fits', 'f-green', 'f-green', 'The tab and the server have the same version.'], ['tab: v1', 'server: v2', 'fits no longer', 'f-yellow', 'f-green', 'A release. The tab knows nothing about it.'], ['tab: v1', 'server: v2', 'file not found', 'f-red', 'f-green', 'A click: the old JavaScript asks for a file that no longer exists.'], ['tab: v2', 'server: v2', 'loaded anew', 'f-green', 'f-green', 'With a deploymentId the difference is noticed, and the page is loaded completely.']].map(([a, b, m, c, d, t]) => [t, `${B(20, 30, 130, 54, c, a)}${A('M150 57 H204')}${B(210, 30, 130, 54, d, b)}${T(180, 118, m, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'What breaks with two servers?',
        intro: 'Tick what you have already taken care of.',
        markup: `<div class="demo-controls"><label>Servers <select class="tw-n"><option>1</option><option selected>2</option></select></label><label><input type="checkbox" class="tw-c"> common cache</label><label><input type="checkbox" class="tw-b"> built once, fixed key</label><label><input type="checkbox" class="tw-f"> uploads in a storage service</label></div><div class="demo-stage"><b class="tw-o"></b></div><p class="demo-readout tw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const two = $('.tw-n').value === '2'; const bad = []; if (two && !$('.tw-c').checked) bad.push('the price jumps on reloading'); if (two && !$('.tw-b').checked) bad.push('forms fail every second time'); if (two && !$('.tw-f').checked) bad.push('pictures are sometimes missing'); G.put($('.tw-o'), bad.length ? bad.length + (bad.length > 1 ? ' problems' : ' problem') : 'Runs'); G.put($('.tw-r'), bad.length ? 'Visitors report: ' + bad.join('; ') + '.' : two ? 'It does not matter which server answers.' : 'With one server everything works, also without these three. That is why nobody notices it before.'); }
          for (const e of root.querySelectorAll('select, input')) e.addEventListener('change', draw); draw();
        },
        read: 'Switch to one server without ticks: no problem at all. Exactly so the trap arises.'
      },
      {
        title: 'Which page first?',
        intro: 'Four pages of an old app. Choose the first one to move.',
        markup: `<div class="demo-controls"><button type="button" data-a="0">Checkout</button><button type="button" data-a="1">Imprint</button><button type="button" data-a="2">Home page</button><button type="button" data-a="3">Admin area with 40 forms</button></div><div class="demo-stage"><b class="fp-o"></b></div><p class="demo-readout fp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['Not first', 'Here every mistake costs money. It comes when you have practice.'], ['Good start', 'Hardly any visitors, hardly any logic. You learn the layout and the release with it.'], ['As the third or fourth', 'It brings much, but also hits everybody. First two small ones.'], ['Perhaps never', 'Much work, few people, and it works. Both routers may stay side by side.']];
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [o, r] = R[+b.dataset.a]; G.put($('.fp-o'), o); G.put($('.fp-r'), r); });
          G.put($('.fp-o'), 'Choose'); G.put($('.fp-r'), 'Think of: how many are hit, and how much do you learn?');
        },
        read: 'Moving is not an end in itself. Each page must gain something by it.'
      }
    ],
    prereqs: [['caching-revalidation-next16', 'what the server cache keeps and how it is thrown away'], ['rendering-modes', 'static and dynamic pages'], ['auth-security-nextjs', 'server actions as public addresses']],
    related: ['caching-revalidation-next16', 'rendering-modes', 'app-router-rendering', 'real-user-monitoring', 'auth-security-nextjs', 'nextjs-rapid-fire'],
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
      good: ['Several servers must share the cache (`cacheHandlers`), one build, and `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`. Otherwise prices jump and forms fail every second time. `standalone` lacks `.next/static` and `public`; `NEXT_PUBLIC_` is fixed while building.', 'After a release old tabs meet a new server: keep the static files of past versions and set `deploymentId`. Errors go through `onRequestError`, the visitor sees only the digest. Stop with a graceful shutdown, and move from the Pages Router one route at a time.'],
      code: { lang: 'js', tags: ['nextjs', 'self-hosting', 'docker', 'deployment'], src: "// next.config.js\nexport default {\n  output: 'standalone',                               // copy .next/static and public yourself\n  deploymentId: process.env.GIT_SHA,                  // old tabs notice the new version\n  cacheMaxMemorySize: 0,\n  cacheHandlers: { default: require.resolve('./shared-cache.js') },   // one store for all servers\n};\n// build ONCE with NEXT_SERVER_ACTIONS_ENCRYPTION_KEY set, start the same package everywhere" }
    }
  });
})();
