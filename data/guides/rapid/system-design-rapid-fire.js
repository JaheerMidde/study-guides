(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('system-design-rapid-fire', {
    schema: 3,
    id: 'system-design-rapid-fire',
    track: 'rapid',
    order: 17,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'System design rapid-fire: 15 quick decisions',
    concepts: ['system design', 'architecture', 'revision'],
    goal: 'After this guide you can make 15 typical design decisions in about twenty seconds each: a choice, a reason, and the price.',
    ask: ['**Rendering:** Which mode for which page?', '**Data:** REST or GraphQL? Cursor or offset? Where does state live?', '**Live:** Polling, SSE or WebSocket?', '**Large lists, offline, uploads:** What is the standard answer?', '**Architecture:** When micro-frontends, and when not?'],
    plain: 'In a design round, small questions come between the large ones: "Why SSE?" "Why not Redux?" If you have to think for a long time each time, you lose the thread. This set gives you a starting answer for each.',
    start: {
      know: 'You know the method for design questions and have worked through some of the examples.',
      need: 'The form of each answer is: **"I take X, because Y. The price is Z. I would change my mind if W."** This last half sentence separates experience from learning by heart.'
    },
    words: [
      ['Trade-off', 'A decision with which you gain one thing and pay with another.'], ['Server state', 'Data that belong to the server. The browser only has a copy that ages.'], ['Client state', 'Data that exist only in this browser, such as an open menu.'], ['Optimistic update', 'Show the result before the server has confirmed it, and take it back after an error.'], ['Idempotent', 'Doing it twice has the same effect as doing it once.'], ['Backoff', 'Waiting longer after each failed try, with some chance in it.'], ['Micro-frontend', 'A page put together from parts that several teams release independently.'], ['BFF', 'Backend for frontend: a small server that belongs to exactly one frontend.']
    ],
    big: [
      { figure: 'form' },
      { table: { title: 'The 15 decisions', head: ['Rendering and state', 'Network', 'Scale'], rows: [['1. Rendering mode', '6. REST or GraphQL', '11. Large lists'], ['2. Where does state live?', '7. Cursor or offset', '12. Uploads'], ['3. Redux or not', '8. Polling, SSE, WebSocket', '13. Offline'], ['4. What goes into the URL', '9. Failed requests', '14. Micro-frontends'], ['5. Optimistic updates', '10. BFF', '15. Rolling out a feature']] } }
    ],
    lesson: [
      { title: 'Rendering and state: decisions 1 to 5', body: [
        { word: ['Trade-off', 'There is hardly ever a right answer, only one that fits these requirements.'] },
        { think: { q: '1. A blog, a shop, a dashboard: which rendering mode?', a: 'Blog: static at build time. Product page: static with revalidation, stock and cart in the browser. Dashboard behind a login: in the browser, or on the server without a shared cache if the first load matters. I ask who may see it and how old it may be.' } },
        { word: ['Server state', 'Needs loading, caching, refreshing. A library such as TanStack Query does this.'] },
        { word: ['Client state', 'Needs none of that. `useState` is mostly enough.'] },
        { think: { q: '2. Where does state live?', a: 'As close as possible to where it is used. Server data in the query cache. What a link should contain, in the URL. Form input locally. Only what remains and is needed in many places goes into a store or a context. That is usually little.' } },
        { think: { q: '3. Do you need Redux?', a: 'Not at the beginning. With server state in a cache, little is left. For much shared state that changes often, a small store such as Zustand is enough. Redux Toolkit is worth it with many people, complicated flows, and the wish to trace every change.' } },
        { think: { q: '4. What belongs into the URL?', a: 'Everything that a person wants to share, mark, or find again after a reload: search, filters, page, open tab, open item. Not in it: secrets, half-finished input, and state that changes many times per second. For filters I use `replaceState` while typing.' } },
        { word: ['Optimistic update', 'Keep the old value, show the new one, and roll back after an error.'] },
        { think: { q: '5. When optimistic, and when not?', a: 'For actions that nearly always work and can easily be taken back: a like, a tick, a moved card. Not with money, bookings, or when the server decides about the result. There I show progress and wait.' } }
      ] },
      { title: 'Network: decisions 6 to 10', body: [
        { think: { q: '6. REST or GraphQL?', a: 'REST by default: simple, and HTTP caching works by itself. GraphQL if many different clients need many different pieces of connected data. The price: caching, permissions per field, and expensive queries become our problem. With TypeScript on both sides, tRPC is a third option.' } },
        { think: { q: '7. Cursor or offset?', a: 'Cursor for everything that grows or changes, such as a feed: no duplicates, and quick in the database even far down. Offset if people want to jump to page 17 and the data are quiet. The price of the cursor: no jumping and no total number of pages.' } },
        { think: { q: '8. Polling, SSE or WebSocket?', a: 'If some seconds of delay are fine: polling. If only the server sends: SSE, which is normal HTTP and reconnects by itself. If both sides talk quickly, such as in a chat with "is typing" or a shared document: WebSocket. The price of it: own reconnect, heartbeat and more complicated servers.' } },
        { word: ['Idempotent', 'GET, PUT and DELETE are, POST is not. An idempotency key makes a POST safe to repeat.'] },
        { word: ['Backoff', '1, 2, 4, 8 seconds, each with a random part.'] },
        { play: { id: 'backoff', title: 'Try it: why the random part?', task: 'Remove the jitter. What do 1,000 clients do then after a failure of the server?', js: 'const delay = (attempt, random) => Math.min(30000, 1000 * 2 ** attempt) * (0.5 + random / 2);\nlet seed = 7; const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // repeatable chance\nconst seconds = {};\nfor (let client = 0; client < 1000; client++) {\n  const bucket = Math.floor(delay(2, chance()) / 500) / 2;      // third try, in steps of half a second\n  seconds[bucket] = (seconds[bucket] ?? 0) + 1;\n}\nconsole.log(Object.keys(seconds).length + \' different half seconds\');\nconsole.log(\'most at the same time:\', Math.max(...Object.values(seconds)) < 300 ? \'under 300\' : \'too many\');' } },
        { think: { q: '9. A request fails. What do you do?', a: 'I repeat only what is idempotent, and only after network errors, 429 and 5xx, never after 400. At most three times, with exponential backoff and jitter, and I respect `Retry-After`. Then a message with a button. What was typed must never be lost.' } },
        { word: ['BFF', 'It collects several services into one answer, keeps tokens, and translates between their models.'] },
        { think: { q: '10. When does a BFF pay off?', a: 'If one page needs data from many services, if web and phone need different answers, or to keep tokens out of the browser. The price: one more service to operate, and the danger that business rules move into it. In Next.js, Server Components often take on this role.' } }
      ] },
      { title: 'Scale: decisions 11 to 13', body: [
        { think: { q: '11. A list with 50,000 entries?', a: 'First: does anybody want to read 50,000 entries? Search and filters on the server, pages with a cursor. If it must be long, virtualise. The price: searching in the page, printing and screen readers need extra work.' } },
        { think: { q: '12. An upload of 2 gigabytes?', a: 'Directly from the browser to the storage with presigned URLs, in parts of about 10 megabytes, some in parallel. Each part can be repeated, and after an interruption only the missing ones are sent. Our server handles only the beginning and the end.' } },
        { think: { q: '13. It should work offline. What does that mean?', a: 'I ask how much: only read, or also change? Reading: a service worker caches the shell and the last data. Changing: actions go into a queue in IndexedDB and are sent later. The hard part is conflicts. For many fields "the last one wins" is enough, for texts I need a merge.' } }
      ] },
      { title: 'Teams: decisions 14 and 15', body: [
        { word: ['Micro-frontend', 'A solution for an organisation problem, not for a technical one.'] },
        { think: { q: '14. Do you want micro-frontends?', a: 'Only if several teams block each other when releasing. Below about five teams, a modular monolith with clear borders is simpler. The price: larger downloads, versions that differ, a common design that must be kept together, and errors at the borders.' } },
        { think: { q: '15. How do you roll out a risky feature?', a: 'Behind a flag: first for the team, then 1, 10, 50 and 100 per cent. For each step I decide beforehand which value would stop it, such as error rate or conversion. Switching off must take seconds, without a release. Afterwards, the flag is removed.' } }
      ] },
      { title: 'Numbers for the head', body: [
        'With a few numbers, you can estimate instead of guessing.',
        { table: { title: 'Good enough for a whiteboard', head: ['What', 'About'], rows: [['a frame at 60 Hz', '16 ms'], ['noticeable delay after a click', 'from 100 ms'], ['round trip on a mobile network', '50 to 150 ms'], ['round trip between continents', '150 to 250 ms'], ['one JSON entry of a list', '0.5 KB'], ['a photo for a phone', '100 to 200 KB'], ['seconds per day', '86,400, so roughly 100,000']] } },
        { play: { id: 'estimate', title: 'Try it: requests per second', task: 'Estimate 5 million people a day, 20 requests each. The peak is about three times the average.', js: 'const perSecond = (people, requests, peak = 3) => Math.round(people * requests / 86400 * peak);\nconsole.log(\'chat, polling every 5 s, 100,000 online:\', 100000 / 5, \'per second\');\nconsole.log(\'shop, 1 million a day, 30 requests:\', perSecond(1e6, 30), \'per second at the peak\');\nconsole.log(\'page of 50 rows:\', 50 * 0.5, \'KB\');' } },
        { think: { q: 'What does the first line tell you about polling?', a: '20,000 requests per second, and most of them bring nothing. With SSE or a WebSocket, there would be 100,000 quiet connections and only real messages. Such a rough calculation is a better reason than "WebSockets are more modern".' } }
      ] }
    ],
    deeper: [
      { title: 'If they push back', body: [
        '"Why not GraphQL?" is mostly not a hint that you are wrong. They want to see whether you know the price of your choice. Say in which situation their suggestion would be the better one, and whether this situation exists here. Change your mind if there is a new fact, not because of the tone.'
      ] },
      { title: 'Monorepo or several repositories', body: [
        'A monorepo makes changes across packages possible in one commit, and there is only one version of each tool. It needs tools that build only what is affected. Several repositories give independence, but each shared change becomes a series of pull requests. This is again a question about teams.'
      ] },
      { title: 'Design system: build or buy', body: [
        'Take ready-made, unstyled components for the difficult patterns, such as Radix, React Aria or Base UI, and put your own tokens on top. A complete set of your own needs people permanently. Copying finished code into the project, as shadcn/ui does, is in between: quick, but updates are your own job.'
      ] },
      { title: 'Building for later', body: [
        'Do not build for a hundred times as many users if nobody expects them. Say instead at which number the design breaks, and what the next step would be. "Up to about 10,000 entries this runs in the browser. After that the filter moves to the server." That is planning without waste.'
      ] }
    ],
    walk: [
      'Three decisions, spoken in the form. Note that the last sentence is always there:',
      { code: { label: 'choice, reason, price, turning point', lang: 'text', src: '"How do new messages arrive?"\nSSE, because only the server sends here, and it reconnects by itself.\nThe price is one open connection per tab.\nIf we add "is typing", I would switch to a WebSocket.\n\n"Where are the filters stored?"\nIn the URL, so that links and the back button work.\nThe price is that I must validate everything that comes from there.\nIf a filter were private, I would keep it out.\n\n"Do you use a global store?"\nNot yet. Server data live in the query cache, the rest is local.\nThe price is that we decide again later.\nIf five distant parts need the same client state, I add Zustand.', notes: ['**Four sentences are enough.** Then wait for the next question.', '**The turning point** invites the interviewer to change the requirements. That is the best part of such rounds.'] } }
    ],
    mistakes: [
      { wrong: '"It depends." and nothing more.', right: 'On what? Then choose for this case.' },
      { wrong: 'A technology without its price.', right: 'Always say what it costs.' },
      { wrong: 'WebSocket for everything that is live.', right: 'The simplest way that meets the delay.' },
      { wrong: 'Micro-frontends because of the size of the code.', right: 'Because of the number of teams, if at all.' }
    ],
    say: [
      'I answer with a choice, a reason, the cost, and the point at which I would change my mind.',
      'By default: server state in a query cache, shareable state in the URL, everything else local. A global store comes only when several distant parts need the same client state.',
      'For live data I take the simplest transport that meets the latency: polling, then SSE, and WebSocket only for two-way traffic.',
      'I retry only idempotent requests, with exponential backoff and jitter, and I roll out risky changes behind a flag with a clear stop criterion.'
    ],
    follow: [
      ['How do you decide if you do not know a technology?', 'I say so, name what I would check, and take the option that is easiest to replace. In a real project, I would build a small trial for two days with one question that it must answer.'],
      ['Which of your past decisions was wrong?', 'Name a real one, when you noticed it, and what the change cost. This is one of the most important questions for senior roles, so prepare it.'],
      ['How do you document a decision?', 'One page: situation, options, choice, consequences. With a date, in the repository beside the code. In a year, somebody will ask why.'],
      ['What would you leave out if you had only half the time?', 'I keep the path that brings the most value, and make everything around it simpler: polling instead of live, pages instead of endless scrolling, one device size first. I say what the later repair will cost.']
    ],
    quiz: [
      ['What are the four parts of a good answer?', 'Choice, reason, price, turning point.'],
      ['Where does server state belong?', 'In a cache of requests, such as TanStack Query.'],
      ['Which transport if only the server sends?', 'SSE'],
      ['Which status codes do you repeat?', '429 and 5xx, for idempotent requests.'],
      ['What are micro-frontends a solution for?', 'Several teams that want to release independently.'],
      ['Roughly how many seconds does a day have?', 'About 100,000 (exactly 86,400).']
    ],
    takeaways: [
      'Choice, reason, price, turning point.',
      'The simplest thing that is enough.',
      'State close to its use.',
      'Repeat only what is idempotent.',
      'Estimate with round numbers.'
    ],
    figures: [
      { id: 'form', viewBox: '0 0 360 120', title: 'The form of an answer', desc: 'Choice, reason, price, turning point.', caption: 'Four short sentences. The last one shows that you know the limits of your choice.',
        svg: `${[['I take', 'SSE'], ['because', 'one way'], ['price', '1 connection'], ['unless', 'two ways']].map(([a, b], i) => B(4 + i * 90, 34, 80, 54, ['f-green', 'f-blue', 'f-red', 'f-yellow'][i], a, b) + (i < 3 ? A(`M${85 + i * 90} 61 H${92 + i * 90}`) : '')).join('')}` }
    ],
    steppers: [
      { id: 'live', viewBox: '0 0 360 130', title: 'Choosing the transport', desc: 'Seconds OK: polling. Server only: SSE. Both ways: WebSocket.',
        svg: frames([['polling', 'May it be some seconds late? Then ask regularly. Any server can do it.'], ['SSE', 'Should it be there at once, and only the server sends? Then SSE.'], ['WebSocket', 'Do both sides send often and quickly? Only then a WebSocket.']].map(([s, t]) => [t, `${['polling', 'SSE', 'WebSocket'].map((x, i) => B(6 + i * 120, 36, 108, 54, x === s ? 'f-green' : 'f-grey', x, ['seconds', 'one way', 'both ways'][i])).join('')}`])) }
    ],
    after: [{ stepper: 'live' }],
    demos: [],
    prereqs: [['design-method', 'the order of a design round'], ['realtime-polling-sse-ws', 'live connections'], ['offset-vs-cursor-pagination', 'pages'], ['rest-vs-graphql-frontend', 'interfaces'], ['choosing-state-management', 'where state lives'], ['design-offline-first-app', 'working offline']],
    related: ['design-method', 'choosing-state-management', 'realtime-polling-sse-ws', 'retry-backoff-jitter', 'client-feature-flags-no-flicker', 'mock-system-design-round'],
    staff: ['Name who pays the price: the user, the team, or operations.', 'Connect each decision with a requirement that was said at the beginning.', 'Say which decisions are hard to reverse, and spend your time on those.'],
    sources: [
      ['MDN: Server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events'],
      ['AWS Architecture Blog: Exponential Backoff and Jitter', 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/'],
      ['martinfowler.com: Micro Frontends', 'https://martinfowler.com/articles/micro-frontends.html'],
      ['TanStack Query: Overview', 'https://tanstack.com/query/latest/docs/framework/react/overview']
    ],
    portal: { good: ['Answer every design question with choice, reason, price and turning point. Defaults: server state in a query cache, shareable state in the URL, the rest local; REST; cursor for changing lists; polling, then SSE, then WebSocket.', 'Optimistic only for cheap, reversible actions. Retry idempotent requests on 429 and 5xx with backoff and jitter. Micro-frontends solve a team problem. Roll out behind a flag with a stop criterion.'], code: { lang: 'js', tags: ['system design', 'revision'], src: 'async function withRetry(request, tries = 3) {\n  for (let attempt = 0; ; attempt++) {\n    const response = await request().catch(() => null);                 // null = no network\n    const again = !response || response.status === 429 || response.status >= 500;\n    if (!again || attempt === tries - 1) return response;\n    const wait = Math.min(30000, 1000 * 2 ** attempt) * (0.5 + Math.random() / 2);\n    await new Promise(r => setTimeout(r, wait));\n  }\n}\n// only for idempotent requests: GET, PUT, DELETE, or POST with an idempotency key' } }
  });
})();
