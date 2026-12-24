(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the four parts of the page on top, the shared cache below, the server on the right.
  const PARTS = ['Header', 'Map', 'Booking', 'Account'];
  const fr = (time, parts, cache, server, note, k = 'd-dim', wire = '') => `${T(360, 18, time, 'd-dim d-mid')}
    ${PARTS.map((p, i) => B(10 + i * 180, 30, 160, 62, parts[i][0], [p, 'd-bold'], [parts[i][1], S])).join('')}
    ${B(10, 124, 440, 62, cache[0], ['one cache, owned by the shell', S], [cache[1], M])}${B(580, 124, 130, 62, server[0], ['server', 'd-bold'], [server[1], S])}${wire}${T(360, 216, note, k + ' d-mid')}`;
  const ASK = A('M450 142 H572') + T(515, 134, 'request', 'd-dim d-small d-mid');
  const ANSWER = A('M580 170 H458', '-good') + T(515, 162, 'answer', 'd-dim d-small d-mid');

  registerGuide('tanstack-query-mfe', {
    schema: 2,
    id: 'tanstack-query-mfe', track: 'react', order: 31, level: 'Hard',
    title: 'Share TanStack Query state across micro-frontends without refetch storms or cache bloat',
    concepts: ['react', 'tanstack-query', 'micro-frontends', 'caching', 'performance'],
    verified: '2026-12-24',
    goal: 'A car-sharing app shows how much credit a customer has left. Four teams build this page, and four times the browser asks the server for the same number. After one booking, the page shows two different amounts. By the end of this guide you will know why this happens, how separately built parts can use one cache, how long an answer counts as fresh, who decides about the name of an entry, how the cache stays small, and when not to share at all.',
    question: ['Share TanStack Query state across micro-frontends without refetch storms or cache bloat.'],
    ask: [
      'Several micro-frontends on one page need the same data. Why does the **same request** appear several times in the Network tab?',
      'How do you share **one `QueryClient`** between a shell and its remotes, and what if they ship **different copies** of the library?',
      'What do **`staleTime`** and **`gcTime`** do, and which of them stops a refetch storm?',
      'How do you prevent teams from **overwriting each other\'s entries**, and the cache from growing without end?'
    ],
    plain: 'Several teams build one page together, and all of them need the same number from the server. How do you ask for it only once, show it the same everywhere, and still keep the teams independent?',
    expects: [
      'That you know that duplicate requests are removed only **inside one `QueryClient`**.',
      'That you can keep **`staleTime`** (when to ask again) and **`gcTime`** (when to delete) apart.',
      'That you know how a remote finds the client, and what happens with **two copies** of the library.',
      'That you treat a **query key as a contract** between teams, with an owner.',
      'That you can also say **when not to share**, because sharing ties teams together.'
    ],
    words: [
      ['Micro-frontend', 'A part of a page that a team builds and releases by itself.'],
      ['Shell', 'The outer app. It draws the frame of the page and loads the parts. Also called the host.'],
      ['Remote', 'One of these parts, loaded by the shell while the page is running.'],
      ['Module Federation', 'A technique of webpack and similar tools by which separately built apps load code from each other.'],
      ['Server state', 'Data that really live on the server. The page has only a copy, and this copy grows old.'],
      ['TanStack Query', 'A library that fetches server state and keeps the copies.'],
      ['QueryClient', 'The object that holds the cache. Whoever has the same client sees the same copies.'],
      ['Query key', 'The name of an entry in the cache, written as a list, for example `[\'account\', \'credit\']`.'],
      ['Observer', 'A mounted component that uses an entry. Each `useQuery` is one.'],
      ['staleTime', 'For how long an answer counts as fresh. While it is fresh, nobody asks again.'],
      ['gcTime', 'How long an entry stays in memory after the last component has stopped using it.'],
      ['Invalidate', 'To declare an entry out of date, usually because you have changed something on the server.'],
      ['Refetch storm', 'Many repeated requests in a short time, although nothing has changed.'],
      ['Contract package', 'A small shared package with the things that several teams must agree on.']
    ],
    prereqs: [['zustand-cross-user-ssr-leak', 'why a cache at the top of a file is dangerous on the server'], ['react-context-rerenders', 'how a provider hands something down'], ['fix-fetch-race', 'what can go wrong with a request in a component']],
    analogy: {
      title: 'the noticeboard in the shared flat',
      paras: [
        'Four people share a flat. Each of them wants to know how much money is left in the common purse. Everybody goes to the kitchen, counts it, and notes the number on a slip in their room. Then one of them buys milk and corrects **her own** slip. Now the other three are wrong, and nobody notices.',
        'So they hang up **one noticeboard** in the hall. Whoever needs the number looks there first. Only if the slip is too old does somebody go and count, and everybody else waits for that person. Three small rules are needed. How old may a slip be? When is a slip thrown away that nobody reads any more? And who is allowed to write under the heading "purse"? The first rule is `staleTime`, the second is `gcTime`, and the third is the contract about the keys.'
      ]
    },
    figures: [
      {
        id: 'boxes', viewBox: '0 0 720 268', title: 'Four caches against one',
        desc: 'Left: Header, Map, Booking and Account each have a cache of their own. Four arrows lead to the server, so there are four requests. Right: the same four parts all use one shared cache, and one arrow leads to the server.',
        caption: 'TanStack Query does remove duplicate requests, but only **inside one client**. Four clients know nothing about each other.',
        svg: `${T(170, 24, 'a client for each team', 'd-title d-mid')}${T(550, 24, 'one client for all', 'd-title d-mid')}${L('M362 10 V256')}
          ${PARTS.map((p, i) => `${B(10, 42 + i * 46, 92, 36, 'f-blue', p)}${A(`M102 ${60 + i * 46} H118`)}${B(126, 42 + i * 46, 100, 36, 'f-red', ['own cache', 'd-small'])}${A(`M226 ${60 + i * 46} H258`, '-bad')}`).join('')}${B(266, 42, 80, 174, 'f-grey', ['server', 'd-bold'])}${T(170, 246, '4 requests, 4 copies', 'd-bad d-mid')}
          ${PARTS.map((p, i) => `${B(380, 42 + i * 46, 92, 36, 'f-blue', p)}${A(`M472 ${60 + i * 46} H494`)}`).join('')}${B(502, 42, 96, 174, 'f-green', ['one cache', 'd-bold'], ['€24', 'd-text'])}${A('M598 129 H620', '-good')}${B(628, 42, 80, 174, 'f-grey', ['server', 'd-bold'])}${T(550, 246, '1 request, 1 copy', 'd-good d-mid')}`
      },
      {
        id: 'copies', viewBox: '0 0 720 250', title: 'Two copies of the library',
        desc: 'Top: the provider of the shell comes from copy A of the library, and the useQuery in the remote comes from copy B. It looks for the provider of copy B, does not find one, and throws the error No QueryClient set. Bottom: the shell hands its client to the remote as a parameter. The remote wraps itself in the provider of its own copy B, with this client. It works.',
        caption: 'A **provider** is found only by its own copy of the library. The **client** is an ordinary object, and it can be handed over.',
        svg: `${T(12, 24, 'the remote relies on the provider of the shell', 'd-bold')}${B(12, 38, 210, 58, 'f-blue', ['shell: provider', 'd-text'], ['copy A of the library', S])}${A('M222 67 H290', '-bad')}${B(298, 38, 196, 58, 'f-orange', ['remote: useQuery', 'd-text'], ['copy B of the library', S])}${T(508, 63, 'No QueryClient set', 'd-bad')}${T(508, 83, 'B does not know provider A', S)}
          ${L('M12 122 H708', ' d-dash')}
          ${T(12, 152, 'the remote gets the client and has its own provider', 'd-bold')}${B(12, 168, 150, 58, 'f-blue', ['shell: client', 'd-text'], ['made by copy A', S])}${A('M162 197 H290', '-good')}${T(226, 187, 'mount(el, …)', 'd-dim d-small d-mid')}${B(298, 162, 196, 72, 'f-green')}${T(396, 182, 'own provider, copy B', 'd-small d-text d-mid')}${B(312, 190, 168, 36, 'f-orange', ['useQuery, copy B', 'd-small'])}${T(508, 193, 'shows €24', 'd-good')}${T(508, 213, 'from the shared cache', S)}`
      },
      {
        id: 'clocks', viewBox: '0 0 720 224', title: 'Two clocks for one entry',
        desc: 'A time axis for the credit. The answer arrives, and for 60 seconds it is fresh: this is staleTime. After that it is stale: still shown, but asked for again on the next occasion. When the last component that uses it has gone, the second clock starts: gcTime, five minutes. Then the entry is deleted.',
        caption: '`staleTime` decides about **requests**, `gcTime` decides about **memory**. The second clock runs only when nobody is looking. (The widths are not to scale.)',
        svg: `${T(12, 34, 'answer arrives', 'd-small d-text')}${T(212, 34, 'after 60 s', 'd-small d-text')}${T(412, 34, 'last component goes', 'd-small d-text')}${T(612, 34, '5 min later', 'd-small d-text')}
          ${[12, 212, 412, 612].map(x => L(`M${x} 44 V70`)).join('')}
          ${B(12, 70, 196, 64, 'f-green', ['fresh', 'd-bold'], ['no request needed', S])}${B(212, 70, 196, 64, 'f-yellow', ['stale', 'd-bold'], ['shown, and asked again', S])}${B(412, 70, 196, 64, 'f-grey', ['not used', 'd-bold'], ['still in memory', S])}${B(612, 70, 96, 64, 'f-red', ['deleted', 'd-bold'])}
          ${L('M12 154 H208')}${T(110, 176, 'staleTime', 'd-mono d-good d-mid')}${T(110, 196, 'here 60 seconds', 'd-dim d-small d-mid')}${L('M412 154 H608')}${T(510, 176, 'gcTime', 'd-mono d-warn d-mid')}${T(510, 196, '5 minutes unless you change it', 'd-dim d-small d-mid')}`
      },
      {
        id: 'names', viewBox: '0 0 720 262', title: 'One name, two meanings',
        desc: 'Top: Map and Account both use the key credit. Map stores the plain number 24. Account expects an object with an amount, finds the number, and shows undefined. Bottom: both import creditOptions from the contract package. There is one key, account credit, one function, and one shape.',
        caption: 'The cache looks only at the **name**. Whoever comes first decides the shape for everybody.',
        svg: `${T(12, 24, 'each team invents its own name', 'd-bold')}${B(12, 38, 172, 60, 'f-blue', ['Map', 'd-bold'], ['returns a number', S])}${A('M184 68 H250', '-bad')}${B(258, 38, 190, 60, 'f-red', ["['credit']", M], ['24', M])}${A('M448 68 H508', '-bad')}${B(516, 38, 192, 60, 'f-orange', ['Account', 'd-bold'], ['reads data.amount', S])}${T(612, 120, 'shows "undefined"', 'd-bad d-mid')}
          ${L('M12 138 H708', ' d-dash')}
          ${T(12, 168, 'the owner of the data ships the name', 'd-bold')}${B(12, 184, 172, 60, 'f-blue', ['Map', 'd-bold'], ['creditOptions()', S])}${A('M184 214 H250', '-good')}${B(258, 184, 190, 60, 'f-green', ["['account', 'credit']", 'd-mono d-small'], ['{ amount: 24, … }', 'd-mono d-small'])}${A('M516 214 H456', '-good')}${B(516, 184, 192, 60, 'f-blue', ['Account', 'd-bold'], ['creditOptions()', S])}`
      },
      {
        id: 'tiles', viewBox: '0 0 720 262', title: 'Twelve positions of the map',
        desc: 'Left: the key contains the exact position. Twelve positions on a path lead to twelve entries in the cache. Right: the key contains only the tile of the map in which the position lies. The same twelve positions lie in three tiles, so there are three entries.',
        caption: 'The user has not done anything different. Only the **name of the entry** has become coarser.',
        svg: `${T(170, 24, 'exact position in the key', 'd-title d-mid')}${T(550, 24, 'tile in the key', 'd-title d-mid')}${L('M360 10 V250')}
          ${[20, 390].map(x0 => `${B(x0, 40, 300, 100, 'f-grey')}${x0 > 300 ? L(`M${x0 + 100} 40 V140`, ' d-dash') + L(`M${x0 + 200} 40 V140`, ' d-dash') : ''}${Array.from({ length: 12 }, (_, i) => `<circle class="f-blue" cx="${x0 + 14 + i * 24.7}" cy="${112 - [0, 8, 14, 24, 30, 34, 44, 40, 34, 40, 50, 56][i]}" r="6"/>`).join('')}`).join('')}
          ${Array.from({ length: 12 }, (_, i) => B(20 + i * 25.2, 166, 20, 34, 'f-red')).join('')}${T(170, 232, '12 requests, 12 entries', 'd-bad d-mid')}
          ${[0, 1, 2].map(i => A(`M${440 + i * 100} 140 V158`, '-good') + B(395 + i * 100, 166, 90, 34, 'f-green', ['tile ' + (i + 1), 'd-small'])).join('')}${T(540, 232, '3 requests, 3 entries', 'd-good d-mid')}`
      }
    ],
    steppers: [{
      id: 'trip', viewBox: '0 0 720 230', title: 'From opening the page to the first trip',
      desc: 'Seven frames with the four parts Header, Map, Booking and Account on top, the shared cache below, and the server on the right. The header asks for the credit. Map and Booking join the request that is already under way. The answer of 24 euros reaches all three. Account is opened 20 seconds later and is served from the cache. After a trip for 6 euros Booking declares the entry out of date. One new request brings 18 euros, and all four parts change together.',
      svg: `<g class="step-frame" data-caption="Step 1: the shell starts and creates one client. Its cache is still empty. The remotes are loading, and each of them will get this client when it is mounted.">${fr('0.0 s', [['f-grey', 'starting'], ['f-grey', 'loading'], ['f-grey', 'loading'], ['f-grey', 'not opened']], ['f-grey', 'empty'], ['f-grey', 'credit: €24'], 'one client, made in the shell')}</g>
        <g class="step-frame" data-caption="Step 2: the header needs the credit. There is no entry with this name, so the client creates one and asks the server. The entry is there at once, even though it has no data yet.">${fr('0.1 s', [['f-yellow', 'waits'], ['f-grey', 'loading'], ['f-grey', 'loading'], ['f-grey', 'not opened']], ['f-yellow', "['account', 'credit']: …"], ['f-grey', 'credit: €24'], 'request 1 is under way', 'd-warn', ASK)}</g>
        <g class="step-frame" data-caption="Step 3: Map and Booking are ready and ask for the same name. A request for it is already under way, so they join it. No second request leaves the browser.">${fr('0.2 s', [['f-yellow', 'waits'], ['f-yellow', 'waits with it'], ['f-yellow', 'waits with it'], ['f-grey', 'not opened']], ['f-yellow', "['account', 'credit']: …"], ['f-grey', 'credit: €24'], 'three observers, still one request', 'd-warn', ASK)}</g>
        <g class="step-frame" data-caption="Step 4: the answer arrives. The client writes 24 euros into the entry and tells all three observers. From now on the entry counts as fresh for 60 seconds.">${fr('0.4 s', [['f-green', '€24'], ['f-green', '€24'], ['f-green', '€24'], ['f-grey', 'not opened']], ['f-green', "['account', 'credit']: 24"], ['f-grey', 'credit: €24'], 'fresh for 60 seconds', 'd-good', ANSWER)}</g>
        <g class="step-frame" data-caption="Step 5: after 20 seconds the customer opens Account. The entry is still fresh, so Account shows 24 euros at once, without a spinner and without a request.">${fr('20 s', [['f-green', '€24'], ['f-green', '€24'], ['f-green', '€24'], ['f-green', '€24, at once']], ['f-green', "['account', 'credit']: 24"], ['f-grey', 'credit: €24'], 'served from the cache, no request', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the customer books a trip for 6 euros. On the server the credit is now 18. Booking declares the entry out of date. That works although it is still fresh, and it starts exactly one new request.">${fr('35 s', [['f-yellow', '€24, updating'], ['f-yellow', '€24, updating'], ['f-blue', 'trip booked'], ['f-yellow', '€24, updating']], ['f-orange', "['account', 'credit']: 24, old"], ['f-orange', 'credit: €18'], 'invalidateQueries: request 2', 'd-warn', ASK)}</g>
        <g class="step-frame" data-caption="Step 7: the answer is 18 euros, and all four parts change together. In 35 seconds there were two requests for the credit. With a client for each team there would have been five, and three of the four parts would still show 24.">${fr('35.3 s', [['f-green', '€18'], ['f-green', '€18'], ['f-green', '€18'], ['f-green', '€18']], ['f-green', "['account', 'credit']: 18"], ['f-grey', 'credit: €18'], 'one page, one truth', 'd-good', ANSWER)}</g>`
    }],
    bigPicture: [
      'TanStack Query is often described as "it removes duplicate requests". That is true, but there is a small addition that decides everything here: it does so within **one client**.',
      { figure: 'boxes' },
      'Each team has built its part properly, with a `QueryClient` as the documentation shows it. Only on the common page does it become a problem. This is typical for micro-frontends: the mistakes are not in the parts but **between** them.'
    ],
    stepsIntro: ['The app is `wheelie.example`. The shell shows the credit in the header. The teams Map, Booking and Account each ship a remote that needs the same number. All statements about requests were tried out with `@tanstack/react-query` 5.108.9 and React 19, and the finished code with webpack 5 and three real remotes.'],
    steps: [
      {
        title: 'count before you change anything',
        body: [
          'Open the Network tab, filter for `credit`, and do three things: load the page and open Account, change to another tab and come back, and book a trip. Count each time.',
          'At `wheelie.example` the result was 4, then 4 again, then 1. The first number shows that there are four clients. The second shows that every client asks anew when the tab gets the focus back. The third looks good and is the worst: only Booking has the new amount. The header still shows €24 next to €18.',
          'Nobody tests the fourth case. If the server fails, each client tries again three times. So one page sends **16 requests**, exactly when the server is already in trouble.'
        ]
      },
      {
        title: 'hand over the client, do not hope for the provider',
        body: [
          'The obvious idea: the shell renders a `QueryClientProvider`, and the remotes simply call `useQuery`. That may fail on the real page.',
          { figure: 'copies' },
          'If the remote brings its own copy of the library, it has a different context. It then does not find the provider and throws `No QueryClient set, use QueryClientProvider to set one`. And if the remote has a React root of its own, context does not reach it in any case, even with one single copy.',
          'So pass the client as a parameter to the `mount` function, and let the remote put its own provider around itself. This worked in the test even with separate copies of the same version. Still, share the library through Module Federation as a `singleton`. It saves the download, and no client of one version is used by code of another.',
          { callout: { kind: 'version', paras: ['`singleton: true` does not mean "the right version". webpack takes the **highest** version that any of the apps offers, and only gives a warning if it does not fit another app. With `strictVersion` it throws an error instead. So the teams still have to agree on a major version.'] } }
        ]
      },
      {
        title: 'let the shell create one client',
        body: [
          'The shell lives as long as the page, so it is the right owner. Follow the credit up to the first trip.',
          { stepper: 'trip' },
          'Note step 6. The entry was still fresh, and it was fetched again nevertheless. An invalidation is stronger than `staleTime`. That makes long times possible: you need not ask all the time if the one who changes something says so.',
          'An entry that nobody is using at the moment is only marked, and fetched when somebody needs it again. So an invalidation does not cause a storm either.'
        ]
      },
      {
        title: 'set the two clocks',
        body: [
          { figure: 'clocks' },
          'The default for `staleTime` is **0**: every answer is stale at once. The library would rather ask once too often than show something old. But micro-frontends are mounted one after the other, and every late one asks again.',
          { table: { title: 'What happens on which occasion?', head: ['Occasion', 'With staleTime 0', 'With 60 seconds'], rows: [['Four parts mount together', '1 request', '1 request'], ['A part mounts a little later', '1 more', 'none'], ['The tab gets the focus back', '1 more', 'none within the 60 s'], ['The connection comes back', '1 more', 'none within the 60 s'], ['`invalidateQueries`', '1 more', '1 more']], note: 'For one shared client. With four clients, loading and coming back cost four times as much.' } },
          'How long is right? Ask the business: how long may the credit be wrong if it was changed on another device? For the credit it was one minute, for the price list an hour. For free cars on the map it was ten seconds.'
        ]
      },
      {
        title: 'give every name an owner',
        body: [
          'In a shared cache a key is no longer a private matter. Two teams both called their entry `[\'credit\']`.',
          { figure: 'names' },
          'There is no warning. If the entry exists, the second function is not even called while the data are fresh. Whether the page breaks depends on which remote loads faster.',
          'The team that owns the data therefore ships a small package. It contains the key, the function and the `staleTime`, bundled with `queryOptions`. All others import `creditOptions()` and never write the key themselves. A team that needs only a part of it adds `select`.',
          'For everything that belongs to one team alone, the first word of the key is the name of the team: `[\'map\', \'cars\', …]`. This prevents collisions, and a team can invalidate all its entries at once.'
        ]
      },
      {
        title: 'keep the cache small',
        body: [
          'While somebody looked for a car, the page needed more and more memory. The reason was the map. The key contained the exact centre, and each small movement made a new entry.',
          { figure: 'tiles' },
          'Suppose one answer needs 40 kB. Then 40 movements within five minutes leave 1.6 MB of data that nobody will ever see again. With tiles there are three entries, and coming back to the same place costs nothing.',
          'So first look at the key: what in it is **finer than the answer** needs? Only then shorten `gcTime`, for map tiles to one minute for instance. If several components give different values for one entry, the longest counts. So one generous team can keep an entry alive for everybody.',
          { callout: { kind: 'warn', paras: ['Do not set `gcTime` to 0 in order to save memory. Then each short change of view throws the data away, and coming back always starts with a spinner.'] } }
        ]
      },
      {
        title: 'know when not to share',
        body: [
          'A shared cache ties the teams together: one version, common names. This is worth it for data that several parts show **at the same time**.',
          { table: { title: 'Shared client or own client?', head: ['Situation', 'Choice', 'Why'], rows: [['Credit, name and rights of the customer', 'Shared', 'Several parts show it together'], ['Search results of one team', 'Shared client, own prefix', 'Costs nothing, and the prefix protects'], ['Part from an outside company', 'Own client', 'It could read every entry in the cache'], ['Part with another major version', 'Own client', 'The insides do not fit together'], ['Only one number is needed', 'A simple parameter', 'No library is needed for that']], note: 'A client is not a safe. Whoever has it can read, change and delete everything in it.' } },
          'With an own client you still need a message such as "the credit has changed". A small event on the page is enough. The receiver then invalidates its own entry.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order of work' },
      { ordered: ['Count the requests: loading, coming back, changing something, server down.', 'Make one client in the shell and pass it to `mount`.', 'Share the library as a singleton, and agree on the major version.', 'Set `staleTime` per kind of data, in the package of the owner.', 'Invalidate after every change, with the function of the owner.', 'Look for keys that are too fine, and only then at `gcTime`.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: who may change the defaults, how versions move forward, what is different on the server and at logout, and how you notice when it gets worse again.',
    staffPoints: [
      { title: 'The defaults of the shell belong to everybody', body: [
        'Whoever sets `defaultOptions` in the shell changes the behaviour of all remotes. A higher `staleTime` can break a page of another team that relied on fresh data, although that team did not change a single line.',
        { callout: { kind: 'staff', paras: ['I would leave the defaults of the shell alone and write the times into the options of the owner. `setQueryDefaults([\'map\'], …)` lets a team set values for its own prefix only. If a default has to change after all, it is a breaking change, with an announcement and a date.'] } }
      ] },
      { title: 'Plan the next major version today', body: [
        'With a shared client, all teams have to change the major version together. That contradicts independent releases, so say it openly before you decide.',
        'There is a way through. The shell also passes its version, and a remote for which it does not fit creates its own client for a while. During the change there are more requests, but nothing breaks. Try out this path once before it is needed.'
      ] },
      { title: 'On the server and at logout, the cache is a risk', body: [
        'On the server, one client for everybody would mix up customers. There a new client is made for **each request**, and only the browser keeps one. The documentation shows a function `getQueryClient` for this.',
        'At logout, `clear()` seems to be enough. It is not. A component that is still mounted keeps its old observer and goes on showing the old data. In the test it did not even notice the entry of the next customer. So load the page anew at logout: that empties the memory of all teams at once.',
        { callout: { kind: 'warn', paras: ['The browser can bring back a whole page from memory with the Back button, including the cache. Listen for `pageshow`, and load the page anew if `event.persisted` is true and the customer is no longer logged in.'] } }
      ] },
      { title: 'Measure the space between the teams', body: [
        'No team feels responsible for four equal requests, because each sends only one. So the measurement belongs to the shell: requests to the same address per page view, and the number of entries in the cache after ten minutes.',
        '`client.getQueryCache().getAll()` lists every entry with its key. A test in the pipeline can load the whole page and fail if `/api/account/credit` is called more than once.'
      ] }
    ],
    walks: [
      { label: 'account-contract/index.js: the owner decides on name, shape and time', lang: 'js',
        code: `// @wheelie/account-contract/index.js: owned by the Account team
import { queryOptions } from '@tanstack/react-query';

async function fetchCredit({ signal }) {
  const res = await fetch('/api/account/credit', { signal });
  if (!res.ok) throw new Error(\`credit: \${res.status}\`);
  return res.json(); // { amount: 24, currency: 'EUR' }
}

export const accountKeys = {
  all: ['account'],
  credit: ['account', 'credit']
};

export const creditOptions = () => queryOptions({
  queryKey: accountKeys.credit,
  queryFn: fetchCredit,
  staleTime: 60_000
});

export const creditChanged = client =>
  client.invalidateQueries({ queryKey: accountKeys.credit });`,
        notes: [
          'Name, function and time stand together. Whoever uses `creditOptions()` cannot choose a name that does not fit the shape.',
          '`queryOptions` does nothing at runtime except return the object. With TypeScript it makes sure that the type of the data goes along.',
          '`fetch` does not throw for a 500. Without the check of `res.ok`, the text of an error would be stored as credit, for all teams.',
          '`creditChanged` hides the key from the others too. If it changes one day, only this package changes, and all teams take over the new version.'
        ] },
      { label: 'shell/webpack.config.js: share the libraries', lang: 'js',
        code: `// shell/webpack.config.js: each remote has the same "shared" block
const { ModuleFederationPlugin } = require('webpack').container;
const deps = require('./package.json').dependencies;

const one = name => ({ singleton: true, requiredVersion: deps[name] });

module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: 'shell',
      remotes: {
        map: 'map@https://map.wheelie.example/remoteEntry.js',
        booking: 'booking@https://booking.wheelie.example/remoteEntry.js',
        account: 'account@https://account.wheelie.example/remoteEntry.js'
      },
      shared: {
        react: one('react'),
        'react-dom': one('react-dom'),
        '@tanstack/react-query': one('@tanstack/react-query')
      }
    })
  ]
};`,
        notes: [
          'Only the lines about sharing are shown. Entry point, loaders and output are missing.',
          '`singleton` allows one version of each library on the page. For React this is a must, since hooks do not work across two copies.',
          '`requiredVersion` comes from `package.json`, so that the warning about a version that does not fit is correct.',
          'The start file of the shell must load the real app with `import(…)`. Otherwise the shared libraries are not ready yet, and webpack reports it with an error.'
        ] },
      { label: 'shell/app.jsx: one client, handed to every remote', lang: 'jsx',
        code: `// shell/app.jsx: the shell owns the one client
import { useEffect, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { creditOptions } from '@wheelie/account-contract';

const remotes = {
  map: () => import('map/mount'),
  booking: () => import('booking/mount'),
  account: () => import('account/mount')
};

function Remote({ name, client }) {
  const box = useRef(null);
  useEffect(() => {
    let unmount, gone = false;
    remotes[name]().then(({ mount }) => {
      if (!gone) unmount = mount(box.current, { client });
    });
    return () => { gone = true; unmount?.(); };
  }, [name, client]);
  return <section ref={box} />;
}

function Header() {
  const { data } = useQuery(creditOptions());
  return <header>Credit: {data ? \`€\${data.amount}\` : '…'}</header>;
}

export function App() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Header />
      {Object.keys(remotes).map(name => <Remote key={name} name={name} client={client} />)}
    </QueryClientProvider>
  );
}`,
        notes: [
          'The client is created in the starting function of `useState`. `new QueryClient()` directly in the component would make an empty cache at each render.',
          '`Remote` passes the client as an ordinary parameter.',
          '`gone` covers the case that the user leaves before the code of the remote has arrived. Error handling for a remote that does not load is left out here, but you need it.',
          'In a test with three real remotes this page sent one request for the credit. In `StrictMode` you may see two during development, because React mounts twice there and the first request is cancelled.'
        ] },
      { label: 'booking/mount.jsx: a remote that works alone, too', lang: 'jsx',
        code: `// booking/mount.jsx: what the Booking team ships
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { creditChanged, creditOptions } from '@wheelie/account-contract';

async function bookTrip(carId) {
  const res = await fetch(\`/api/cars/\${carId}/trips\`, { method: 'POST' });
  if (!res.ok) throw new Error(\`booking: \${res.status}\`);
}

function BookButton({ carId }) {
  const client = useQueryClient();
  const { data: euros } = useQuery({ ...creditOptions(), select: c => c.amount });
  const trip = useMutation({
    mutationFn: () => bookTrip(carId),
    onSuccess: () => creditChanged(client)
  });
  return (
    <button disabled={trip.isPending} onClick={() => trip.mutate()}>
      Book for €6 (you have €{euros ?? '…'})
    </button>
  );
}

export function mount(el, { client = new QueryClient() } = {}) {
  const host = el.appendChild(document.createElement('div'));
  const root = createRoot(host);
  root.render(
    <QueryClientProvider client={client}><BookButton carId="car-7" /></QueryClientProvider>
  );
  return () => setTimeout(() => { root.unmount(); host.remove(); });
}`,
        notes: [
          'The provider belongs to the remote, the client to the shell. If no client comes, the remote makes its own. So the team can work alone.',
          '`select` gives this component only the number. In the cache there is still the one entry with the whole object.',
          '`creditChanged(client)` is returned from `onSuccess`. So the button stays disabled until the new credit is there.',
          '`mount` returns a function for tidying up. Without it, observers of a closed remote would go on living and fetching. The `setTimeout` waits until the shell has finished its own render.'
        ] }
    ],
    demos: [
      {
        title: 'Four parts, and a counter for requests',
        intro: 'This is a small model of the page with the real rules for "fresh", "stale" and "invalidated". Press the buttons with four clients first. Then change to one client and do the same again.',
        markup: `<div class="demo-controls"><label>Clients <select class="qm-kind"><option value="own">one for each team</option><option value="one">one for the page</option></select></label><label>staleTime <select class="qm-stale"><option value="0">0 (default)</option><option value="60">60 seconds</option></select></label></div>
          <div class="demo-controls"><button type="button" class="qm-focus">Leave the tab and return</button><button type="button" class="qm-again">Close and open Account</button><button type="button" class="qm-book">Book a trip for €6</button><button type="button" class="qm-wait">Wait 60 seconds</button><button type="button" class="qm-new">Load the page anew</button></div>
          <div class="demo-stage"><div class="qm-parts"></div><p>On the server: <strong class="qm-server"></strong>. Requests for the credit: <strong class="qm-count"></strong></p><ol class="qm-log"></ol></div><p class="demo-readout qm-read" aria-live="polite"></p>`,
        css: '.qm-parts{display:flex;flex-wrap:wrap;gap:8px}.qm-part{flex:1 1 110px;border:1px solid var(--line);border-radius:8px;padding:8px 10px}.qm-part b{display:block}.qm-part.is-old{border-color:#f87171;color:#f87171}:root[data-theme="light"] .qm-part.is-old{border-color:#b91c1c;color:#b91c1c}.qm-log{margin:0;padding-left:1.4em}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['Header', 'Map', 'Booking', 'Account']; let server, now, count, caches, log;
          const cacheOf = i => $('.qm-kind').value === 'one' ? caches[0] : caches[i];
          const used = () => $('.qm-kind').value === 'one' ? [caches[0]] : caches;
          const stale = c => c.old || now - c.at >= Number($('.qm-stale').value);
          function ask(list) { list.forEach(c => { c.value = server; c.at = now; c.old = false; count++; }); return list.length; }
          function show(what, n, extra = '') {
            log.push(what + ': ' + (n ? n + (n > 1 ? ' requests' : ' request') : 'no request'));
            G.put($('.qm-parts'), names.map((p, i) => { const v = cacheOf(i).value; return G.el('div', { class: 'qm-part' + (v !== server ? ' is-old' : '') }, G.el('b', {}, p), '€' + v + (v !== server ? ' (out of date)' : '')); }));
            G.put($('.qm-server'), '€' + server); G.put($('.qm-count'), String(count)); G.put($('.qm-log'), log.slice(-6).map(l => G.el('li', {}, l)));
            const wrong = names.filter((p, i) => cacheOf(i).value !== server).length;
            G.put($('.qm-read'), log[log.length - 1] + '. ' + (extra || (wrong ? wrong + ' of 4 parts show an old amount.' : 'All four parts agree.')));
          }
          function load() { server = 24; now = 0; count = 0; log = []; caches = names.map(() => ({ value: null, at: 0, old: true })); show('Load the page', ask(used())); }
          $('.qm-focus').addEventListener('click', () => { now += 5; show('Return to the tab', ask(used().filter(stale))); });
          $('.qm-again').addEventListener('click', () => { now += 5; show('Open Account again', ask([cacheOf(3)].filter(stale))); });
          $('.qm-wait').addEventListener('click', () => { now += 60; show('Wait 60 seconds', 0); });
          $('.qm-book').addEventListener('click', () => { if (server < 6) { show('Book a trip', 0, 'Not enough credit. Load the page anew to start again.'); return; } now += 5; server -= 6; const c = cacheOf(2); c.old = true; show('Book a trip', ask([c])); });
          $('.qm-new').addEventListener('click', load); $('.qm-kind').addEventListener('change', load); $('.qm-stale').addEventListener('change', load);
          load();
        },
        read: 'With four clients, try 60 seconds and then book a trip. Returning to the tab at once no longer repairs the three old amounts, because each cache thinks that it is still fresh. So a longer `staleTime` without a shared client saves requests but keeps the contradiction alive for longer.'
      },
      {
        title: 'Move the map and watch the cache',
        intro: 'Each movement of the map takes one second and needs the cars at the new place. One answer is assumed to need 40 kB. Choose what stands in the key and how long unused entries stay.',
        markup: `<div class="demo-controls"><label>In the key <select class="qb-key"><option value="exact">the exact centre</option><option value="tile">the tile of the map</option></select></label><label>gcTime <select class="qb-gc"><option value="300">5 minutes (default)</option><option value="30">30 seconds</option></select></label></div>
          <div class="demo-controls"><button type="button" class="qb-move">Move the map 10 times</button><button type="button" class="qb-wait">Leave it alone for 1 minute</button><button type="button" class="qb-new">Start again</button></div>
          <div class="demo-stage"><p>Movements: <strong class="qb-moves"></strong>. Requests: <strong class="qb-req"></strong>. Entries: <strong class="qb-n"></strong></p><div class="qb-bar"><span class="qb-fill"></span></div><p class="qb-kb"></p><p>Newest key: <code class="qb-last"></code></p></div><p class="demo-readout qb-read" aria-live="polite"></p>`,
        css: '.qb-bar{height:16px;border:1px solid var(--line);border-radius:8px;overflow:hidden}.qb-fill{display:block;height:100%;background:#fbbf24}:root[data-theme="light"] .qb-fill{background:#b45309}.qb-last{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s), FRESH = 60; let step, now, requests, entries, current;
          // Distances in hundred-thousandths of a degree, so that there are no rounding errors.
          const place = i => { const k = i % 38, t = k < 19 ? k : 38 - k; return 1340000 + t * 300 + (i * 37) % 100; };
          const keyOf = i => $('.qb-key').value === 'tile' ? "['map', 'cars', 'tile " + (Math.floor(place(i) / 2000) - 669) + "']" : "['map', 'cars', " + (place(i) / 100000).toFixed(5) + ']';
          const sweep = () => { for (const [k, e] of entries) if (k !== current && now - e.left >= Number($('.qb-gc').value)) entries.delete(k); };
          function move() {
            now++; const k = keyOf(step++); if (k !== current && entries.has(current)) entries.get(current).left = now;
            current = k; const e = entries.get(k); if (!e || now - e.at >= FRESH) { requests++; entries.set(k, { at: now, left: now }); }
            sweep();
          }
          function show(text) {
            const n = entries.size, kb = n * 40; G.put($('.qb-moves'), String(step)); G.put($('.qb-req'), String(requests)); G.put($('.qb-n'), String(n));
            $('.qb-fill').style.width = Math.min(100, n) + '%'; G.put($('.qb-kb'), kb + ' kB in memory'); G.put($('.qb-last'), current || 'none yet');
            G.put($('.qb-read'), text || n + (n === 1 ? ' entry' : ' entries') + ' after ' + step + ' movements. Only one of them is on the screen.');
          }
          function reset() { step = 0; now = 0; requests = 0; entries = new Map(); current = null; show('The cache is empty. Move the map.'); }
          $('.qb-move').addEventListener('click', () => { for (let i = 0; i < 10; i++) move(); show(); });
          $('.qb-wait').addEventListener('click', () => { if (!step) return; const before = entries.size; now += 60; sweep(); show(before - entries.size + ' of ' + before + ' entries have been deleted. The one on the screen always stays.'); });
          $('.qb-new').addEventListener('click', reset); $('.qb-key').addEventListener('change', reset); $('.qb-gc').addEventListener('change', reset);
          reset();
        },
        read: 'Move the map 40 times with each key. The exact centre leaves 40 entries with the default time, the tile leaves 3. The shorter `gcTime` limits the memory of the exact key but does not save a single request. The better name does both.'
      }
    ],
    mistakes: [
      { wrong: 'TanStack Query removes duplicates, so every team can have its own provider.', right: 'It removes them only within one client. Four clients send four requests, and after a booking they show different amounts.' },
      { wrong: 'The shell has a provider, so `useQuery` works in every remote.', right: 'Not with a second copy of the library, and not in a separate React root. Pass the client to `mount`, and let the remote bring its own provider.' },
      { wrong: 'Fetched data are fresh for five minutes.', right: 'That is `gcTime`, the time until an unused entry is deleted. `staleTime` is 0 by default, so each new occasion leads to a request.' },
      { wrong: 'We set `staleTime` to infinity, then there are no storms.', right: 'Then nobody notices a change from another device. Choose a time that fits the data, and invalidate after your own changes.' },
      { wrong: 'The other team also calls it `[\'credit\']`, so we share the entry.', right: 'Only the name is shared, not the shape. Import the options of the owner instead of copying the key.' },
      { wrong: 'At logout we call `clear()`, and everything is gone.', right: 'The entries are gone, but mounted components keep on showing the old data. Load the page anew.' },
      { wrong: 'There is only one request now, so we are done.', right: 'Count it in a test of the whole page, watch the number of entries, and try out a remote with an older version.' }
    ],
    say: [
      'The library removes duplicate requests only inside one QueryClient. If every micro-frontend brings its own, the same data is fetched once per team, again on every focus, and after a change only one of them is right.',
      'So the shell creates one client and passes it to each remote through its mount function. The remote wraps itself in its own provider with that client. This does not depend on context crossing a React root or on both sides having the same copy of the library. I still share the library as a singleton.',
      'Then I set the two clocks. staleTime is zero by default, and it decides about requests. I choose it for each kind of data and invalidate after changes. gcTime decides about memory. If the cache grows, I look first for keys that are too fine, such as the exact centre of a map.',
      'A key in a shared cache is a contract. The team that owns the data ships a small package with queryOptions, so nobody else writes the key. And I do not share with third parties or across major versions. There I use separate clients and a small event.'
    ],
    follow: [
      ['Why not simply pass the credit from the shell as a parameter?', 'For one number I would even prefer it, because it needs no library. But the shell then has to pass each change on to every remote, and with each new value the interface between them grows. As soon as remotes also trigger changes or need loading states, the shared client is less work.'],
      ['Would HTTP caching not solve this?', 'Partly. With `Cache-Control: private, max-age=60` the browser can answer later requests from its own cache. But the parts would still have separate copies, and after a booking you would have to get past this cache. I use it for data that seldom changes.'],
      ['How do you keep several tabs in step?', 'Each tab has its own memory and its own client. Usually it is enough that the tab asks again when it gets the focus back and the data are stale. There is also a plugin called `broadcastQueryClient`, which passes entries on between tabs. Its documentation calls it experimental and warns of breaking changes in small releases. So I would rather send my own message through a `BroadcastChannel` and invalidate in the other tab.'],
      ['How do you test a remote if it needs the client of the shell?', 'It does not need it: without a client, `mount` makes its own. So the team runs its part alone, with a made-up answer for the credit. In addition there is one test for the whole page that loads all the remotes, counts the requests and books a trip.'],
      ['What if the credit must never be shown wrongly?', 'Then the display is not the right place for this safety. The server checks the credit at the moment of booking anyway. In the page I would ask anew before the last step. A number on the screen is always a copy.']
    ],
    quiz: [
      ['Four remotes mount at the same moment, with one shared client and `staleTime` 0. How many requests are there for the same key?', 'One. The first starts it, and the others join the request that is under way. Only a part that mounts after the answer asks again.'],
      ['The same four remotes each have a client of their own, and the server is down. How many requests are sent with the default settings?', '16. Each client tries once and repeats it three times.'],
      ['A colleague sets `gcTime` to one hour, so that there are fewer requests. Does it help?', 'No. The entry stays longer in memory, but it is still stale at once. The right setting is `staleTime`.'],
      ['Booking calls `invalidateQueries` for the credit, but the header does not change. What do you check first?', 'Whether both use the same client. If they do, compare the two keys. An invalidation reaches only matching keys in its own client.'],
      ['`useQuery` in a remote throws "No QueryClient set", although the shell has a provider. Name two possible reasons.', 'The remote has its own copy of the library, or it has its own React root. In both cases the provider of the shell is not found. Pass the client along.'],
      ['Map wants to show only the amount without the currency. Should it make a second entry `[\'map\', \'credit\']`?', 'No. It takes `creditOptions()` and adds `select`. A second entry would be a second copy that has to be invalidated separately.'],
      ['Why should the search box not put each typed letter into the key without any delay?', 'Each letter would be a new entry and a new request. Wait until the user pauses, and only then use the text in the key.']
    ],
    takeaways: [
      'Duplicate requests are removed only inside one `QueryClient`.',
      'The shell creates the client and passes it to `mount`. Each remote has its own provider.',
      '`staleTime` (default 0) decides about requests, `gcTime` (default five minutes) about memory.',
      'An invalidation also works on fresh data, and that makes longer times possible.',
      'A key is a contract. The team that owns the data ships it with `queryOptions`.',
      'If the cache grows, first make the key coarser and then shorten `gcTime`.',
      'At logout load the page anew, because `clear()` does not reach mounted components.',
      'Do not share the client with outside parties or across major versions.'
    ],
    related: ['zustand-cross-user-ssr-leak', 'rtk-query-vs-tanstack-query', 'mfe-cross-communication', 'mfe-react-version-skew', 'memory-leak-8hr-retail-session'],
    staff: [
      'Put times into the options of the data owner, and not into the defaults of the shell.',
      'Every remote must be able to work with its own client, so that a new major version is possible step by step.',
      'On the server make one client per request, and in the browser load the page anew at logout.',
      'Test the whole page: one request for the credit, and a limit for the number of entries.'
    ],
    sources: [
      ['TanStack Query Docs: Important Defaults', 'https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults'],
      ['TanStack Query Docs: Query Options', 'https://tanstack.com/query/latest/docs/framework/react/guides/query-options'],
      ['TanStack Query Docs: Advanced Server Rendering', 'https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr'],
      ['TanStack Query Docs: broadcastQueryClient (Experimental)', 'https://tanstack.com/query/latest/docs/framework/react/plugins/broadcastQueryClient'],
      ['webpack Docs: ModuleFederationPlugin, sharing hints', 'https://webpack.js.org/plugins/module-federation-plugin/'],
      ['web.dev: Back/forward cache and sensitive data', 'https://web.dev/articles/bfcache']
    ],
    portal: {
      good: [
        'Requests are deduplicated only inside one QueryClient, so the shell creates one and passes it to every remote, which wraps itself in its own provider.',
        '`staleTime` stops refetch storms, `gcTime` and coarse keys limit memory, and the owning team ships each key with `queryOptions`.'
      ],
      code: { lang: 'jsx', tags: ['react', 'tanstack-query', 'micro-frontends'], src: "export function mount(el, { client = new QueryClient() } = {}) {\n  const root = createRoot(el);\n  root.render(\n    <QueryClientProvider client={client}><BookButton carId=\"car-7\" /></QueryClientProvider>\n  );\n  return () => setTimeout(() => root.unmount());\n}" }
    }
  });
})();
