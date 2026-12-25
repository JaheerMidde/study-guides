(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: Runa's browser, the page server, the two systems behind it.
  const fr = (time, dep, berths, server, sys, note, nk, arrows) => `${T(360, 18, time, 'd-bold d-mid')}${T(120, 42, 'browser of Runa', 'd-dim d-mid')}${T(380, 42, 'page server', 'd-dim d-mid')}${T(620, 42, 'the two systems', 'd-dim d-mid')}
    ${B(12, 52, 216, 44, dep[0], dep[1])}${B(12, 102, 216, 44, berths[0], berths[1])}${B(300, 66, 160, 66, 'f-blue', ...server)}${B(532, 52, 176, 44, sys[0], sys[1])}${B(532, 102, 176, 44, sys[2], sys[3])}${arrows}${T(360, 180, note, nk + ' d-mid')}`;
  const out1 = A('M460 88 L524 76'), out2 = A('M460 110 L524 122'), in1 = A('M532 74 L468 86', '-good'), in2 = A('M532 124 L468 112', '-good');
  const sx = ms => 130 + ms * .4;

  registerGuide('use-hook-suspense', {
    schema: 2,
    id: 'use-hook-suspense', track: 'modern-react', order: 3, level: 'Medium',
    title: 'The use() hook, Suspense data fetching and streaming',
    concepts: ['react', 'use', 'suspense', 'streaming', 'data fetching'],
    verified: '2026-12-25',
    goal: 'A page shows the night trains of this evening. The departures come in a tenth of a second. The number of free berths comes from an old booking system and needs more than a second. Travellers should not have to wait for the berths in order to see the trains. By the end of this guide you will be able to explain what `use` does with a **pending**, a **fulfilled** and a **rejected** promise, why a promise made while rendering loads for ever, where to put boundaries, how to try again after an error, and how the server sends one page in two pieces.',
    question: ['The `use()` hook, Suspense data fetching and streaming: how do they work together?'],
    ask: [
      'What happens when a component calls **`use(promise)`** and the promise is not ready?',
      'Why does a promise that is **created while rendering** load for ever?',
      'Where do errors go, and how do you build a **retry** that works?',
      'How does a server **stream** a page in pieces, and what does the visitor see at which moment?'
    ],
    plain: 'One part of the page is ready at once, another part needs a second. How do you show the first part immediately and let the second one follow, without writing a loading state into every component?',
    expects: [
      'That you can say what `use` does in **all three states** of a promise.',
      'That you know that the promise must be **the same one** at each attempt, and who can guarantee that.',
      'That you place boundaries by **what belongs together**, and see hidden waterfalls.',
      'That a retry needs a **new promise**, and not only a reset.',
      'That you know the limits of streaming: status code, proxies, and pages without JavaScript.'
    ],
    words: [
      ['Promise', 'An object for a value that comes later. It is pending, then fulfilled or rejected.'],
      ['`use`', 'A function from React that reads a promise or a context while rendering.'],
      ['Suspend', 'A component stops in the middle of rendering, because something is not ready.'],
      ['Suspense boundary', 'The component `<Suspense>`. It shows its fallback as long as something inside it is suspended.'],
      ['Fallback', 'What stands there in the meantime, for example grey lines or a short text.'],
      ['Error boundary', 'A component that shows a message in place of a part that has thrown an error.'],
      ['Server component', 'A component that runs only on the server. It may be `async` and may use `await`.'],
      ['Client component', 'A component that also runs in the browser. It can have state and handle clicks.'],
      ['Streaming', 'The server sends the beginning of an answer while it is still working on the rest.'],
      ['Chunk', 'One piece of a streamed answer.'],
      ['Shell', 'The part of the page outside of all waiting boundaries. It is sent first.'],
      ['Waterfall', 'Requests that start one after the other, although they do not need each other.'],
      ['Cache', 'A place that keeps answers under a key and hands out the same one again.'],
      ['Transition', 'A state update that may wait. React keeps the old content in the meantime.']
    ],
    prereqs: [['error-boundaries-suspense', 'how boundaries are nested and what they catch'], ['async-js', 'what a promise is'], ['use-transition-deferred', 'what a transition does']],
    analogy: {
      title: 'the departure hall',
      paras: [
        'In the hall of a station stands a big board. The clerk hangs up the departures as soon as the hall opens. For the free berths there is an empty frame with a card: "Counting, please wait". Then a colleague comes back from the platform with the numbers, and the clerk puts them into the frame.',
        'This works because the clerk sends **one** colleague and waits for this one. Imagine a clerk who forgets everything each time the frame is still empty, and sends another colleague. The first one returns with the numbers, but the clerk is already waiting for the second, and then for the third. The card stays there for ever. This is the usual mistake with `use`. The cure is to write down whom you have sent.'
      ]
    },
    figures: [
      {
        id: 'states', viewBox: '0 0 720 226', title: 'Three states, three ways',
        desc: 'On the left, a component calls use with a promise. Three arrows lead to the right. Pending: the component suspends, and the nearest Suspense boundary shows its fallback. Fulfilled: use returns the value and the component goes on. Rejected: use throws the reason, and the nearest error boundary shows its message.',
        caption: 'The component has code for **one** state only. The other two belong to the boundaries around it.',
        svg: `${B(12, 80, 190, 66, 'f-blue', ['use(berthsPromise)', M])}
          ${A('M202 96 L272 46')}${A('M202 113 H272', '-good')}${A('M202 130 L272 180', '-bad')}
          ${B(280, 16, 130, 54, 'f-yellow', ['pending', 'd-bold'])}${B(280, 86, 130, 54, 'f-green', ['fulfilled', 'd-bold'])}${B(280, 156, 130, 54, 'f-red', ['rejected', 'd-bold'])}
          ${T(430, 38, 'the component suspends')}${T(430, 58, 'nearest Suspense: fallback', 'd-dim')}${T(430, 108, 'use returns the value')}${T(430, 128, 'the component goes on', 'd-dim')}${T(430, 178, 'use throws the reason')}${T(430, 198, 'nearest error boundary: message', 'd-dim')}`
      },
      {
        id: 'loop', viewBox: '0 0 720 262', title: 'Why it loads for ever',
        desc: 'Left, a circle of three boxes. The component renders and creates promise 1. It suspends. Promise 1 is fulfilled, so React renders the component again from the beginning, and it creates promise 2, which is pending. And so on without end. Right, with a cache: the component renders and gets promise A. It suspends. Promise A is fulfilled, React renders again, gets the same promise A and shows the numbers.',
        caption: 'React keeps its word and tries again. It is the component that brings **a new question** each time.',
        svg: `${T(170, 24, 'use(fetchBerths())', 'd-mono d-bad d-mid')}${T(546, 24, 'use(loadBerths("Friday"))', 'd-mono d-good d-mid')}${L('M360 10 V252')}
          ${B(60, 44, 220, 48, 'f-red', 'render: a new promise')}${A('M170 92 V116', '-bad')}${B(60, 124, 220, 48, 'f-yellow', 'suspend, show the fallback')}${A('M170 172 V196', '-bad')}${B(60, 204, 220, 48, 'f-grey', 'it is fulfilled: try again')}
          ${A('M60 228 H28 V68 H52', '-bad')}
          ${B(436, 44, 220, 48, 'f-blue', 'render: promise A')}${A('M546 92 V116')}${B(436, 124, 220, 48, 'f-yellow', 'suspend, show the fallback')}${A('M546 172 V196', '-good')}${B(436, 204, 220, 48, 'f-green', ['A again: it has a value', 'd-text'], ['show the numbers', S])}`
      },
      {
        id: 'bounds', viewBox: '0 0 720 312', title: 'Measured: one boundary, two, or three',
        desc: 'Three groups of bars to scale, for sections whose answers arrive after 100, 400 and 1,200 milliseconds. With one boundary all three appear at about 1,206. With two boundaries, departures appear at 305, and breakfast and berths together at 1,205. With three boundaries, departures appear at 303, breakfast at 606 and berths at 1,203.',
        caption: 'Inside one boundary, **everybody waits for the slowest**. The answers came at 100, 400 and 1,200 ms, but React reveals at most once every 300 ms.',
        svg: `${[['one boundary', [['departures', 1206], ['breakfast', 1206], ['berths', 1206]]], ['two', [['departures', 305], ['breakfast', 1205], ['berths', 1205]]], ['three', [['departures', 303], ['breakfast', 606], ['berths', 1203]]]].map(([n, rows], g) => `${T(12, 24 + g * 104, n, 'd-bold')}${rows.map(([r, ms], i) => { const y = 34 + g * 104 + i * 22; return `${T(118, y + 13, r, 'd-small d-text d-end')}${R(130, y, ms * .4, 17, ms > 1000 ? 'f-yellow' : 'f-green')}${T(138 + ms * .4, y + 13, ms.toLocaleString('en') + ' ms', S)}`; }).join('')}`).join('')}`
      },
      {
        id: 'chunks', viewBox: '0 0 720 236', title: 'Measured: one page in two pieces',
        desc: 'A time axis from 0 to 1,400 milliseconds, to scale. Above, the page that waits for both answers one after the other: nothing arrives until 1,314 milliseconds, then everything. Below, the streamed page: heading, departures and the text Counting free berths arrive at 112 milliseconds, and the berths follow at 1,213 milliseconds in the same answer.',
        caption: 'The berths come only a little earlier. The departures come **1,200 ms earlier**, and that is what most visitors look for.',
        svg: `${T(12, 28, 'wait for both', 'd-bold')}${R(130, 40, 1314 * .4, 34, 'f-grey')}${T(sx(657), 62, 'nothing', 'd-dim d-mid')}${T(sx(1314), 28, 'everything, at 1,314', 'd-warn d-end')}
          ${T(12, 108, 'streamed', 'd-bold')}${R(130, 120, 112 * .4, 34, 'f-grey')}${R(sx(112), 120, 1101 * .4, 34, 'f-yellow')}${T(sx(662), 142, 'departures, "Counting free berths…"', 'd-text d-mid')}${R(sx(1213), 120, 75, 34, 'f-green')}${T(sx(1213) + 37, 142, 'berths', 'd-text d-mid')}
          ${L(`M130 172 H${sx(1400)}`)}${[0, 112, 1213].map(ms => L(`M${sx(ms)} 166 V178`) + T(sx(ms), 196, ms.toLocaleString('en') + (ms ? '' : ' ms'), 'd-dim d-mid')).join('')}${T(sx(112), 220, 'chunk with the shell', 'd-good')}${T(sx(1213), 220, 'second chunk', 'd-good d-mid')}`
      },
      {
        id: 'change', viewBox: '0 0 720 240', title: 'From Friday to Saturday, in three ways',
        desc: 'Three rows to scale, for an answer that needs 150 milliseconds. Ordinary update: Friday is hidden, the fallback is shown until 311 milliseconds, then Saturday. Transition: Friday stays visible until 155 milliseconds, then Saturday. Transition with a new key on the boundary: the fallback is shown until 305 milliseconds, then Saturday.',
        caption: 'A fallback that has been shown stays for at least 300 ms. In a **transition** there is none, so Saturday is there sooner.',
        svg: `${[['ordinary update', 311, 'f-yellow', 'fallback'], ['transition', 155, 'f-blue', 'Friday stays'], ['transition, new key', 305, 'f-yellow', 'fallback']].map(([n, ms, k, t], i) => { const y = 24 + i * 66, w = ms * 1.2; return `${T(12, y + 25, n, 'd-bold')}${R(170, y, w, 40, k)}${T(170 + w / 2, y + 25, t, 'd-text d-mid')}${R(170 + w, y, 700 - 170 - w, 40, 'f-green')}${T(170 + w + (530 - w) / 2, y + 25, 'Saturday', 'd-text d-mid')}${T(170 + w, y + 55, ms + ' ms', 'd-dim d-mid d-small')}`; }).join('')}${T(170, 226, 'click', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'visit', viewBox: '0 0 720 194', title: 'One visit, one answer, two pieces',
      desc: 'Seven frames with the browser of Runa, the page server, and the two systems for departures and berths. The server starts both questions, waits for the departures only, sends the shell with a fallback, keeps the answer open, receives the berths, sends them as a second piece, and closes.',
      svg: `<g class="step-frame" data-caption="Step 1: Runa opens the page. The server component starts both questions at once. The berths question is only started, there is no await.">${fr('0 ms', ['f-grey', ['blank', 'd-dim']], ['f-grey', ['', 'd-dim']], [['starts both', 'd-text']], ['f-yellow', 'departures?', 'f-yellow', 'free berths?'], 'getFreeBerths() without await', 'd-mono d-dim', out1 + out2)}</g>
        <g class="step-frame" data-caption="Step 2: the departures arrive. The server waited for them, because the page makes no sense without them.">${fr('about 100 ms', ['f-grey', ['blank', 'd-dim']], ['f-grey', ['', 'd-dim']], [['renders the page', 'd-text']], ['f-green', 'departures: 3 trains', 'f-yellow', 'still counting'], 'await getDepartures() is over', 'd-mono d-dim', in1)}</g>
        <g class="step-frame" data-caption="Step 3: while rendering, the berths component calls use with a pending promise. It suspends. The server puts the fallback in its place and sends the first piece.">${fr('112 ms', ['f-green', 'three departures'], ['f-yellow', 'Counting free berths…'], [['sends piece 1', 'd-text']], ['f-grey', ['done', 'd-dim'], 'f-yellow', 'still counting'], 'Runa can already read and choose a train', 'd-good', A('M300 88 L236 78', '-good') + A('M300 110 L236 120', '-good'))}</g>
        <g class="step-frame" data-caption="Step 4: the answer is not finished. The connection stays open, and the browser shows what it has. React wakes up in the browser at the same time.">${fr('until 1,200 ms', ['f-green', 'three departures'], ['f-yellow', 'Counting free berths…'], [['keeps the', 'd-text'], ['answer open', 'd-text']], ['f-grey', ['done', 'd-dim'], 'f-yellow', 'still counting'], 'one request, one answer, not yet closed', 'd-dim', '')}</g>
        <g class="step-frame" data-caption="Step 5: the berths arrive at the server. The promise is fulfilled, and the server renders the component that has suspended, now with the numbers.">${fr('about 1,200 ms', ['f-green', 'three departures'], ['f-yellow', 'Counting free berths…'], [['renders the', 'd-text'], ['berths', 'd-text']], ['f-grey', ['done', 'd-dim'], 'f-green', 'berths: 6, 0, 23'], 'use(berthsPromise) now returns a value', 'd-mono d-dim', in2)}</g>
        <g class="step-frame" data-caption="Step 6: the server sends the second piece: the finished HTML in a hidden box, the value for the promise in the browser, and a small script that puts the HTML into the right place.">${fr('1,213 ms', ['f-green', 'three departures'], ['f-green', '6, 0 and 23 free'], [['sends piece 2', 'd-text']], ['f-grey', ['done', 'd-dim'], 'f-grey', ['done', 'd-dim']], 'the script swaps the fallback for the numbers', 'd-good', A('M300 110 L236 120', '-good'))}</g>
        <g class="step-frame" data-caption="Step 7: the answer is closed. The browser has asked no question of its own: the promise travelled with the page, and the berths were counted only once.">${fr('finished', ['f-green', 'three departures'], ['f-green', '6, 0 and 23 free'], [['closed', 'd-text']], ['f-grey', ['asked once', 'd-dim'], 'f-grey', ['asked once', 'd-dim']], 'two questions in total, none from the browser', 'd-good', '')}</g>`
    }],
    bigPicture: [
      'For years each component with data had the same three things in it: a state for the data, a state for "loading", a state for the error. `use` turns this round. The component reads the value **as if it were already there**. If it is not, React takes care of it.',
      { figure: 'states' },
      'This is not a tool for loading data. `use` starts no request, keeps nothing and repeats nothing. It only reads a promise that somebody else has made.'
    ],
    stepsIntro: ['The page is `nighttrain.example`. The train system answers after 100 ms, the booking system after 1,200 ms. All behaviour was tried with React 19.3.1. The streamed page is a production build of Next.js 16.5.3 on one computer, read in Chrome 159.'],
    steps: [
      {
        title: 'see what use does while rendering',
        body: [
          'Pending: `use` stops the component on the spot. Internally it throws a special object, and React catches it. The component has no result yet, so the nearest `<Suspense>` above it shows its fallback. When the promise settles, React calls the component **again from the first line**.',
          'Fulfilled: `use` returns the value, and the next line runs. Rejected: `use` throws the reason, and this goes to the nearest error boundary.',
          'Because of that special object, `use` must not stand inside `try` and `catch`. Your `catch` would take the signal away from React. In development the page then showed the text "Suspense Exception: This is not a real error!".',
          'In spite of its name `use` is not a hook. It needs no fixed place in the order of calls, so it may stand in an `if` or in a loop. It also reads a **context**: `use(LanguageContext)` does the same as `useContext`, but may come after an early `return`. The guide "What are the rules of hooks, and why?" explains the reason.'
        ]
      },
      {
        title: 'never make the promise while rendering',
        body: [
          '`use(fetchBerths())` in a client component looks right and never ends.',
          { figure: 'loop' },
          'A component that suspends **before it was on the screen for the first time** leaves nothing behind. React keeps no state for it. So `useMemo` or `useState` in the same component do not help. In the test, both sent 16 requests in 1.5 seconds, like the version without them, and the numbers never appeared.',
          'Do not wait for a warning. The documentation describes one: "A component was suspended by an uncached promise". With React 19.3.1 in development mode it appeared only when the promise was ready almost at once, and then the page even worked. With a request of 100 ms there was **no message at all**, only the fallback and one request after another. Inside a transition you do not even see the fallback: the old page simply stays.',
          'Two relatives behave in the same way. `loadBerths().then(sort)` in the render makes a new promise, even if the first one is cached. And an `async` client component returns a new promise at each call. About that one, React does complain in development.'
        ]
      },
      {
        title: 'get the promise from a safe place',
        body: [
          { table: { title: 'Who made this promise?', head: ['Place', 'Works?', 'Why'], rows: [['Server component, passed as a prop', 'Yes', 'It runs once per request, and the browser receives the same promise'], ['Cache with a key, outside of React', 'Yes', 'The same key gives the same promise'], ['TanStack Query, a router, a framework', 'Yes', 'They have such a cache inside'], ['Click handler, then stored in state', 'Yes', 'A click happens once'], ['`useState(() => loadBerths())` **above** the boundary', 'Yes', 'This component does not suspend, so its state stays'], ['`useMemo` or `useState` in the suspending component', 'No', 'Thrown away with the attempt'], ['Directly in `use(…)`', 'No', 'New at each attempt']], note: 'In a server component you usually need no `use` at all: write `await`. `use` is for client components, which cannot be `async`.' } },
          'With a server component, the value must be something that can travel: text, numbers, lists, plain objects. A function or an open database connection cannot.',
          'Several components may read the same promise. They all get the same value, and only one request is made. If they are far apart, put the promise into a context: `use(use(BerthsContext))` first reads the context and then the promise.'
        ]
      },
      {
        title: 'place the boundaries by what belongs together',
        body: [
          'Suppose the page has a third part, the breakfast menu, whose answer needs 400 ms. How many boundaries?',
          { figure: 'bounds' },
          'With one boundary, a menu that is ready after 400 ms waits 800 ms for the berths. With three, each part comes by itself. But look at the numbers: the departures were ready after 100 ms and appeared after 303. To avoid flicker, React reveals suspended content at most once every 300 ms, and what is ready in the meantime appears together.',
          'Three parts that jump in one after the other are restless. So ask: is this part useful **without** the other? Departures yes. A price without its currency no.',
          'A **waterfall** has nothing to do with boundaries, but with the start of the requests. Two reads in one component, `use(load(a))` and below it `use(load(b))`, run one after the other, because the component stops at the first. In the test this took 502 ms instead of 405. A child that loads only after its parent is ready took 604 ms. Siblings were fine: React rendered them all, and their requests started together. The safe rule: **start everything first, then read.**'
        ]
      },
      {
        title: 'give a retry a new promise',
        body: [
          'A rejected promise stays rejected. If you only reset the error boundary, the component reads the same promise and throws again. So a retry needs two things: forget the old answer, and reset the boundary.',
          'There is a second trap that is harder to see. Suppose a parent writes `<Berths berthsPromise={loadBerths(night)} />` inside the boundary. The reset renders the boundary again, but **not the parent**. The boundary still has the old child with the old promise. In the first version of the code below, exactly this happened: the button seemed dead. Either the component inside the boundary asks for the promise itself, or the reset must change a state above.',
          'With a server component the new promise can come only from the server. In Next.js you call `router.refresh()` and the reset together in one transition. And do not expect to read the reason in the browser: in production the message is replaced, and only a number (`digest`) connects it with the log on the server.',
          'If the part is optional, you may also turn the error into a value: `loadBerths(night).catch(() => null)`, once, inside the cache. Then the component shows "unknown", and no boundary is needed. But report the error, or nobody will learn of it.'
        ]
      },
      {
        title: 'decide what the visitor sees when the data change',
        body: [
          'Somebody switches from Friday to Saturday. The component suspends again, this time while content is visible.',
          { figure: 'change' },
          'With an ordinary update, the numbers for Friday are hidden and the fallback comes back. With a transition, Friday stays until Saturday is ready. This is right as long as the old content is still **true enough**.',
          'If it is not, for example for a different train, give the boundary a `key`. A new key means a new boundary, and a new boundary shows its fallback, in a transition too. Same thing, newer data: transition. Another thing: key.'
        ]
      },
      {
        title: 'let the server send the page in pieces',
        body: [
          { stepper: 'visit' },
          'On the server, a waiting boundary is no reason to hold back the page. Everything outside of it is the **shell**, and it goes out first. Plain React does this with `renderToPipeableStream`. A framework such as Next.js adds what the browser needs to continue: the value of the promise travels in the same answer.',
          { figure: 'chunks' },
          'The page waits for the departures, because they are its content. Each `await` above the boundary delays the first piece.',
          'And **without JavaScript**? The second piece contains finished HTML, but in a hidden box that a small script moves. With JavaScript switched off, the text "Counting free berths…" stayed for ever. So what must be readable for everybody belongs in the shell.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'If a fallback does not go away' },
      { ordered: ['Open the Network panel. Does the same request repeat? Then the promise is made while rendering.', 'Is there one request without an answer? Then the server is slow, and Suspense is innocent.', 'Has the answer arrived? Look for a second promise: a `.then` in the render, or another key.', 'Is JavaScript running? Without it, streamed content stays hidden.', 'Only in a test? Then an `await act` is missing.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: what a stream promises to the outside world, who owns the cache, how the fallback affects the layout, and how to test all this without waiting.',
    staffPoints: [
      { title: 'A stream has already said "200"', body: [
        'The status code goes out with the first piece. When the booking system failed in the test, the page still answered 200, and the error message stood in the content. For the berths this is right. For the train itself it is not: whether train NT 58 exists must be known **before** the first boundary, or a missing page is reported as found.',
        { callout: { kind: 'warn', paras: ['Everything between the server and the visitor must pass the pieces on. A proxy that collects the answer first makes one late page out of a stream. nginx does this by default, and the Next.js documentation shows the header `X-Accel-Buffering: no`.'] } }
      ] },
      { title: 'The little cache is a sketch', body: [
        'A `Map` in a file has no age and no limit. Berths from ten minutes ago look new. And if that file is also used on the **server**, all visitors share the map. The guide "A Zustand store showed one customer another customer\'s cart" shows where that leads.',
        'In a real project, take something better. In server components, `cache` from React lasts for one request. In the browser, `useSuspenseQuery` from TanStack Query gives you Suspense together with age, repetition and cleaning up.'
      ] },
      { title: 'The fallback decides whether the page jumps', body: [
        'A one-line text that turns into a table pushes everything below it down. Give the fallback the **size** of what is to come: three grey lines for three trains.',
        { callout: { kind: 'staff', paras: ['Where a boundary stands is a product decision. I would ask the people who know the visitors: what may come late, and what must never be missing? Then I check that the largest element of the page is in the shell, because otherwise streaming does not improve LCP.'] } }
      ] },
      { title: 'Tests must wait on purpose', body: [
        'A component that suspends needs an awaited `act` around the render. With a plain `render` and `findByText`, the fallback stayed until the test timed out, although the promise was long fulfilled. React wrote the reason to the console: "the `act` call was not awaited".',
        'Do not use timers in such tests. Hold the promise in the test and settle it when you want. Then you can also check the state **in between**.'
      ] }
    ],
    walks: [
      { label: 'app/page.jsx: start both, wait for one', lang: 'jsx',
        code: `// app/page.jsx: a server component, it starts both and waits for one
import { getDepartures, getFreeBerths } from '../lib/trains';
import { BerthsBox } from '../components/BerthsBox';

export default async function NightTrains() {
  const berthsPromise = getFreeBerths();
  berthsPromise.catch(() => {}); // the box below shows the error
  const departures = await getDepartures();

  return (
    <main>
      <h1>Night trains this evening</h1>
      <ul>
        {departures.map(train => (
          <li key={train.id}>{train.time} {train.to} ({train.id})</li>
        ))}
      </ul>
      <h2>Free berths</h2>
      <BerthsBox berthsPromise={berthsPromise} />
    </main>
  );
}`,
        notes: [
          'The call starts the request. The slow one comes first and has no `await`, so both run at the same time.',
          'The line with `catch` looks strange. If the booking system fails within the first 100 ms, nobody has read the promise yet, and Node reports an unhandled rejection. This line prevents only that report. The original promise stays rejected, and the box still shows the error.',
          '`await` is written once, for the data without which the page would be empty.',
          'The promise is an ordinary prop. Its value follows later, in the same answer.'
        ] },
      { label: 'components/BerthsBox.jsx: read, wait, fail, try again', lang: 'jsx',
        code: `// components/BerthsBox.jsx: a client component reads the promise
'use client';
import { startTransition, Suspense, use } from 'react';
import { useRouter } from 'next/navigation';
import { ErrorBoundary } from 'react-error-boundary';

function Berths({ berthsPromise }) {
  const berths = use(berthsPromise);
  return (
    <ul>
      {berths.map(b => <li key={b.train}>{b.train}: {b.free} free</li>)}
    </ul>
  );
}

function Failed({ resetErrorBoundary }) {
  const router = useRouter();
  function retry() {
    startTransition(() => {
      router.refresh();
      resetErrorBoundary();
    });
  }
  return (
    <p role="alert">
      The free berths are not available. <button onClick={retry}>Try again</button>
    </p>
  );
}

export function BerthsBox({ berthsPromise }) {
  return (
    <ErrorBoundary FallbackComponent={Failed}>
      <Suspense fallback={<p>Counting free berths…</p>}>
        <Berths berthsPromise={berthsPromise} />
      </Suspense>
    </ErrorBoundary>
  );
}`,
        notes: [
          '`Berths` has no state and no effect. It is written as if the numbers were there.',
          'The component that calls `use` must be **below** the boundary.',
          'The error boundary stands outside, so that a retry shows the fallback again.',
          '`router.refresh()` asks the server for the page again, with a new promise. The transition holds the reset back until the new page begins to arrive. In the test, the fallback came back, and then the numbers.'
        ] },
      { label: 'berths-cache.js and NightPicker.jsx: only in the browser', lang: 'jsx',
        code: `// berths-cache.js: one promise for each night, made outside of rendering
const answers = new Map();

export function loadBerths(night) {
  if (!answers.has(night)) answers.set(night, fetchBerths(night));
  return answers.get(night);
}

export function forgetBerths(night) {
  answers.delete(night);
}

async function fetchBerths(night) {
  const res = await fetch(\`/api/berths?night=\${night}\`);
  if (!res.ok) throw new Error(\`Berths for \${night}: status \${res.status}\`);
  return res.json();
}

// NightPicker.jsx: another night, without a flash
import { Suspense, use, useState, useTransition } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { forgetBerths, loadBerths } from './berths-cache.js';

function Berths({ night }) {
  const berths = use(loadBerths(night));
  return berths.map(b => <p key={b.train}>{b.train}: {b.free} free</p>);
}

export function NightPicker({ nights }) {
  const [night, setNight] = useState(nights[0]);
  const [isPending, startTransition] = useTransition();

  return (
    <>
      {nights.map(n => (
        <button key={n} aria-pressed={n === night}
          onClick={() => startTransition(() => setNight(n))}>{n}</button>
      ))}
      <h2>{night}{isPending && ', loading the next one…'}</h2>
      <ErrorBoundary resetKeys={[night]} fallbackRender={({ resetErrorBoundary }) => (
        <button onClick={() => { forgetBerths(night); resetErrorBoundary(); }}>
          No answer. Try again
        </button>
      )}>
        <Suspense fallback={<p>Counting free berths…</p>}>
          <Berths night={night} />
        </Suspense>
      </ErrorBoundary>
    </>
  );
}`,
        notes: [
          'This is a tool for the station staff, a page without a server that renders. So here a `Map` in a file belongs to one person.',
          '`loadBerths` is called while rendering, and that is allowed, because the second call returns the **same** promise.',
          '`Berths` receives the night, not the promise. So after the reset it asks the cache again and gets a new promise.',
          'During the transition, `night` in the heading is still the old one. Heading and numbers always match.'
        ] },
      { label: 'NightPicker.test.jsx: the test holds the answer', lang: 'jsx',
        code: `// NightPicker.test.jsx: the test decides when an answer arrives
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { NightPicker } from './NightPicker.jsx';

let answer;
beforeEach(() => {
  answer = {};
  vi.stubGlobal('fetch', vi.fn(url => new Promise(resolve => {
    const night = url.split('=')[1];
    answer[night] = (free, ok = true) => act(async () =>
      resolve({ ok, status: ok ? 200 : 503, json: async () => [{ train: 'NT 58', free }] }));
  })));
});
afterEach(cleanup);
const click = name => act(async () => screen.getByRole('button', { name }).click());

test('keeps the old night, then shows the new one', async () => {
  await act(async () => render(<NightPicker nights={['Friday', 'Saturday']} />));
  expect(screen.getByText('Counting free berths…')).toBeDefined();
  await answer.Friday(4);
  expect(screen.getByText('NT 58: 4 free')).toBeDefined();

  await click('Saturday');
  expect(screen.getByText('NT 58: 4 free')).toBeDefined();
  expect(screen.getByRole('heading').textContent).toBe('Friday, loading the next one…');
  await answer.Saturday(0);
  expect(screen.getByText('NT 58: 0 free')).toBeDefined();
  expect(fetch).toHaveBeenCalledTimes(2);
});

test('asks again after a failure', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await act(async () => render(<NightPicker nights={['Sunday']} />));
  await answer.Sunday(0, false);
  await click('No answer. Try again');
  await answer.Sunday(9);
  expect(screen.getByText('NT 58: 9 free')).toBeDefined();
  expect(fetch).toHaveBeenCalledTimes(2);
});`,
        notes: [
          '`await act(async () => render(…))` is the line that people forget. Without the `await`, React does not finish its work.',
          '`answer.Friday(4)` settles the first request at a moment that the test chooses.',
          'The number of requests is part of the test. Without the cache, both tests fail. Without `forgetBerths`, the second one fails, without the transition, the first.',
          'Both tests pass with Vitest 5.1.2, Testing Library 16.3.3 and jsdom.'
        ] }
    ],
    demos: [
      {
        title: 'The clerk who forgets',
        intro: 'A small imitation of React with a pretend booking system that needs 100 ms. Choose where the promise is made, start, and count the requests. It stops after 1.5 seconds.',
        markup: `<div class="demo-controls"><label>The promise is made <select class="uf-where"><option value="render">while rendering</option><option value="memo">in useMemo, same component</option><option value="cache">by a cache</option><option value="above">in state above the boundary</option></select></label><button type="button" class="uf-start">Open the page</button></div>
          <div class="demo-stage"><p>On the screen: <strong class="uf-screen"></strong></p><p>Requests sent: <strong class="uf-count"></strong></p><ol class="uf-log"></ol></div><p class="demo-readout uf-read" aria-live="polite"></p>`,
        css: '.uf-log{margin:0;padding-left:1.6em;min-height:8em}.uf-log .is-bad{color:#f87171}:root[data-theme="light"] .uf-log .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s); let run = 0;
          function open() {
            const me = ++run, where = $('.uf-where').value, start = performance.now(), end = start + 1500;
            let sent = 0, shown = false; const lines = [], cache = new Map();
            const at = () => Math.round(performance.now() - start) + ' ms: ';
            function say(text, bad) { lines.push([at() + text, bad]); G.put($('.uf-log'), lines.slice(-5).map(([t, b]) => G.el('li', { class: b ? 'is-bad' : null }, t))); }
            function ask() {
              sent++; G.put($('.uf-count'), String(sent)); const p = { status: 'pending', no: sent };
              p.done = new Promise(r => setTimeout(() => { p.status = 'fulfilled'; p.value = '6, 0 and 23 free'; r(); }, 100)); return p;
            }
            const above = where === 'above' ? ask() : null;
            function component() {
              // Nothing survives an attempt that suspends before the first commit, a memo neither.
              const memo = [];
              if (where === 'above') return above;
              if (where === 'cache') { if (!cache.has('Friday')) cache.set('Friday', ask()); return cache.get('Friday'); }
              if (where === 'memo') { memo[0] ??= ask(); return memo[0]; }
              return ask();
            }
            function attempt() {
              if (me !== run) return;
              if (performance.now() > end) { G.put($('.uf-read'), sent + ' requests, and the numbers were never shown. Stopped here. React would go on.'); return; }
              const p = component();
              if (p.status === 'fulfilled') { shown = true; say('promise ' + p.no + ' has a value, show it'); G.put($('.uf-screen'), p.value); G.put($('.uf-read'), 'One request, and the numbers are there.'); return; }
              say('promise ' + p.no + ' is pending, suspend', p.no > 1); if (!shown) G.put($('.uf-screen'), 'Counting free berths…');
              p.done.then(attempt);
            }
            G.put($('.uf-count'), String(sent)); G.put($('.uf-read'), 'Running.'); attempt();
          }
          function reset() { run++; G.put($('.uf-log')); G.put($('.uf-screen'), 'nothing yet'); G.put($('.uf-count'), '0'); G.put($('.uf-read'), 'Open the page.'); }
          $('.uf-start').addEventListener('click', open); $('.uf-where').addEventListener('change', reset); reset();
        },
        read: 'The first two choices never end: each attempt waits for a promise that the next attempt no longer knows. The other two send one request. Real React 19.3.1 sent 16 to 18 requests in the same time, and showed nothing either. One thing is simpler here: React would keep the fallback for at least 300 ms.'
      },
      {
        title: 'Move the boundaries',
        intro: 'Three parts of the page and their answer times in milliseconds. Choose how they are grouped, and see when each part appears in the browser, with the 300 ms rule of React.',
        markup: `<div class="demo-controls"><label>Boundaries <select class="bo-how"><option value="0,0,0">one around everything</option><option value="0,1,1">departures alone, the rest together</option><option value="0,1,2">one for each part</option></select></label><label>Departures <select class="bo-a"><option>100</option><option>350</option><option>800</option></select></label><label>Breakfast <select class="bo-b"><option>400</option><option>150</option><option>900</option></select></label><label>Berths <select class="bo-c"><option>1200</option><option>450</option><option>1700</option></select></label></div>
          <div class="demo-stage"><ul class="bo-rows"></ul></div><p class="demo-readout bo-read" aria-live="polite"></p>`,
        css: '.bo-rows{list-style:none;margin:0;padding:0}.bo-rows li{display:grid;grid-template-columns:7em 1fr 13em;gap:.6em;align-items:center;margin:.4em 0}.bo-track{height:1.1em;border:1px solid #64748b;border-radius:3px;overflow:hidden}.bo-fill{display:block;height:100%;background:#fbbf24}:root[data-theme="light"] .bo-fill{background:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['departures', 'breakfast', 'berths'];
          function plan(groups, times) {
            const ready = {}; groups.forEach((g, i) => { ready[g] = Math.max(ready[g] || 0, times[i]); });
            const shown = {}; let last = 0;
            for (const g of Object.keys(ready).sort((a, b) => ready[a] - ready[b])) {
              if (ready[g] <= last) { shown[g] = last; continue; }
              shown[g] = last = Math.max(ready[g], last + 300);
            }
            return groups.map(g => shown[g]);
          }
          function show() {
            const times = ['.bo-a', '.bo-b', '.bo-c'].map(s => +$(s).value), seen = plan($('.bo-how').value.split(','), times);
            G.put($('.bo-rows'), names.map((n, i) => { const bar = G.el('span', { class: 'bo-fill' }); bar.style.width = seen[i] / 2000 * 100 + '%'; return G.el('li', {}, G.el('strong', {}, n), G.el('span', { class: 'bo-track' }, bar), G.el('span', {}, 'answer ' + times[i] + ', shown ' + seen[i])); }));
            const lost = seen.map((s, i) => s - times[i]), most = lost.indexOf(Math.max(...lost)), steps = new Set(seen).size;
            G.put($('.bo-read'), 'The page changes ' + steps + (steps === 1 ? ' time' : ' times') + ' after the fallback. ' + (lost[most] ? names[most][0].toUpperCase() + names[most].slice(1) + (most === 1 ? ' waits' : ' wait') + ' longest without need: ' + lost[most] + ' ms.' : 'Nobody waits without need.'));
          }
          ['.bo-how', '.bo-a', '.bo-b', '.bo-c'].forEach(s => $(s).addEventListener('change', show)); show();
        },
        read: 'Leave the times as they are and go from one boundary to three: the longest useless wait becomes shorter, but the page changes more often. The times are calculated, and the rule behind them was compared with real React 19.3.1 for all 81 combinations of this demo. The real times were a few milliseconds later.'
      }
    ],
    mistakes: [
      { wrong: '`use(fetch(url))` is the modern way to load data.', right: '`use` only reads. In a client component this line makes a new request at each attempt and never shows anything.' },
      { wrong: 'I put the promise into `useMemo`, then it is always the same one.', right: 'Not in a component that suspends. Its memory is thrown away before the first commit. Keep the promise above the boundary, in a cache, or on the server.' },
      { wrong: 'If I had made this mistake, React would have warned me.', right: 'With a real request there was no warning in 19.3.1. Look at the Network panel: requests that repeat are the sign.' },
      { wrong: 'I catch errors with `try` and `catch` around `use`.', right: 'Then you also catch the signal for "not ready". Use an error boundary, or turn the failure into a value with `.catch` where the promise is made.' },
      { wrong: 'The button "Try again" resets the error boundary, and that is enough.', right: 'The rejected promise is still there. Forget it first, and make sure that the component inside the boundary asks for a new one.' },
      { wrong: 'More boundaries make the page faster.', right: 'They let finished parts out earlier, at most once every 300 ms. A request does not start sooner because of them. For this, start all requests first.' },
      { wrong: 'With `<Suspense>` around it, I can `await` everything in the page component.', right: 'An `await` above the boundary holds back the whole page. Start the request there, and wait further down.' }
    ],
    say: [
      'use reads a promise while rendering. If it is pending, the component suspends and the nearest Suspense boundary shows its fallback. If it is fulfilled, I get the value. If it is rejected, the error goes to the nearest error boundary.',
      'The promise must be the same one at every attempt. A component that suspends before its first commit keeps no state, so a promise created in render, even in useMemo, means a new request each time and a fallback for ever. I get it from a server component, a cache or a query library.',
      'I start all requests first and read them further down. Parts that make sense alone get a boundary of their own, and parts that belong together share one. For new data of the same thing I use a transition, so the old content stays. For a different thing I use a key.',
      'On the server the same boundaries allow streaming. The shell with the departures goes out after 112 milliseconds, the berths follow in the same response after 1.2 seconds. The price is that the status code is already sent, and that the late part needs JavaScript to appear.'
    ],
    follow: [
      ['When do you write `await`, and when `use`?', 'In a server component I write `await`, because it is an ordinary async function. In a client component I cannot, so there I pass the promise down and read it with `use`. If the part needs no clicks and no state, I leave it on the server and wrap an async server component in `<Suspense>`. That streams in the same way and sends less JavaScript. But a server part can change only by asking the server again.'],
      ['How does this differ from loading in `useEffect`?', 'An effect starts only after the first commit, so the request always starts late, and it does not run on the server at all. Each component also needs its own states for loading and errors, and protection against answers in the wrong order. With `use` the start of the request and the reading are separate. The price is that somebody has to own the promise.'],
      ['A promise is already fulfilled. Does React still show the fallback?', 'Possibly. A promise cannot be asked for its state, so React has to wait a moment when it sees it for the first time. In the test, a finished promise led to a fallback of 300 ms. Libraries avoid that by writing `status` and `value` onto the promise, and React reads those. In a transition it does not matter, because the old content stays.'],
      ['What about search engines and link previews?', 'The whole HTML is in the answer, but the late part stands at the end in a hidden box and needs a script. Google runs scripts, others may not. So title, description and main content belong in the shell. The cost is that the shell is then only as fast as its slowest important part.'],
      ['Can a user click on something before the late part has arrived?', 'Yes. The shell can become interactive while a boundary is still waiting, because React wakes up each boundary separately. But it needs the JavaScript of these parts, so a page with huge scripts gains little.']
    ],
    quiz: [
      ['A client component contains `use(getMenu().then(m => m.dishes))`, and `getMenu` has a cache. Does it work?', 'No. `.then` makes a new promise at each attempt. Put the `.then` inside the cached function.'],
      ['`BerthsBox` calls `use` itself and returns `<Suspense>` with the list in it. Where does the fallback appear?', 'Further up. A component can only be caught by a boundary **above** it.'],
      ['The booking system fails after the first piece was sent. Which status code does the visitor get?', '200. It was sent with the first piece. The error can only be shown in the page.'],
      ['Departures take 100 ms and berths 1,200 ms. Both are in one boundary. When does the list of departures appear?', 'After about 1,200 ms. Inside one boundary everything appears together.'],
      ['A click on "Saturday" makes the numbers disappear for a moment. What do you change?', 'Put the update into a transition. The Friday numbers stay until the new ones are there, and `isPending` shows that something is on its way.'],
      ['May `use(LanguageContext)` stand after `if (!open) return null`?', 'Yes. `use` has no fixed place in the order of hooks. `useContext` would not be allowed there.'],
      ['`const a = use(loadA()); const b = use(loadB());` with cached functions. What is wrong?', 'It works, but one after the other. `loadB` is called only when `a` is there. Call both functions first and then read both promises.']
    ],
    takeaways: [
      '`use` reads a promise: pending suspends, fulfilled returns, rejected throws.',
      'It must get the same promise at every attempt.',
      'A promise made while rendering loads for ever, often without a warning.',
      '`useMemo` and `useState` do not save it in the component that suspends.',
      'Start all requests first, and read them inside the boundaries.',
      'One boundary reveals everything together, so group by meaning.',
      'A retry needs a new promise and a reset.',
      'With streaming the shell comes first, the status code is fixed, and late parts need JavaScript.'
    ],
    related: ['error-boundaries-suspense', 'use-transition-deferred', 'async-await-waterfalls', 'fix-fetch-race', 'nextjs-from-zero'],
    staff: [
      'Know what must be decided before the first piece: status code, redirects, title.',
      'Check that no proxy collects the stream.',
      'Give fallbacks the size of the content.',
      'Leave caching to a framework or library that knows age and limits.'
    ],
    sources: [
      ['React Docs: use', 'https://react.dev/reference/react/use'],
      ['React Docs: Suspense', 'https://react.dev/reference/react/Suspense'],
      ['React Docs: renderToPipeableStream', 'https://react.dev/reference/react-dom/server/renderToPipeableStream'],
      ['Next.js Docs: Fetching data', 'https://nextjs.org/docs/app/getting-started/fetching-data'],
      ['Next.js Docs: Streaming', 'https://nextjs.org/docs/app/guides/streaming'],
      ['React Docs: act', 'https://react.dev/reference/react/act']
    ],
    portal: {
      good: [
        '`use(promise)` suspends, returns or throws. The promise must be the same one at each attempt: from a server component, a cache or a library, never made while rendering.',
        'Start requests early, group boundaries by meaning, and let the server stream the shell first. A retry needs a new promise.'
      ],
      code: { lang: 'jsx', tags: ['react', 'use', 'suspense'], src: "const berthsPromise = getFreeBerths();       // start, no await\nconst departures = await getDepartures();    // the shell needs these\n\n<Suspense fallback={<p>Counting free berths…</p>}>\n  <Berths berthsPromise={berthsPromise} />\n</Suspense>" }
    }
  });
})();
