(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('use-hook-suspense', {
    schema: 3,
    id: 'use-hook-suspense',
    track: 'modern-react',
    order: 3,
    level: 'Medium',
    title: 'The use() hook, Suspense data fetching and streaming',
    concepts: ['react', 'use', 'suspense', 'streaming', 'data fetching'],
    verified: '2026-12-29',
    goal: 'After this guide you can load data with `use` and Suspense, avoid the endless spinner, and explain how a server sends a page in pieces.',
    ask: ['What happens if a component calls **`use(promise)`** and the promise is not ready?', 'Why does a promise that is **created while rendering** load for ever?', 'Where do errors go, and how do you build a **retry**?', 'How does a server **stream** a page in pieces?'],
    plain: 'How can a component simply write "give me the reviews", without `useEffect`, without `isLoading` and without `if`?',
    start: {
      know: 'You know promises, `<Suspense>` and error boundaries.',
      need: 'Up to now you rendered first and then loaded in an effect. Now it is the other way round: the request is **already running**, and the component reads its result.'
    },
    words: [
      ['use', 'A function of React that reads a promise or a context while rendering.'], ['To suspend', 'A component stops because it has to wait.'], ['Fallback', 'What Suspense shows in the meantime.'], ['Cache', 'A store that gives the same promise again.'], ['Server component', 'A component that runs only on the server and may use `await`.'], ['Client component', 'A component that also runs in the browser.'], ['Streaming', 'The server sends the page piece by piece.'], ['Shell', 'The first piece: everything that is ready at once.'], ['Waterfall', 'Requests wait for each other without need.']
    ],
    big: [
      { figure: 'three' },
      { code: { label: 'the smallest example', lang: 'jsx', src: "function Reviews({ reviewsPromise }) {\n  const reviews = use(reviewsPromise);\n  return <p>{reviews.length} reviews</p>;\n}\n\n<Suspense fallback={<p>Loading…</p>}>\n  <Reviews reviewsPromise={reviewsPromise} />\n</Suspense>" } },
      '`Reviews` contains no word about loading. It is written as if the data were already there.'
    ],
    lesson: [
      {
        title: 'What use does',
        body: [
          { word: ['use', 'It looks at the promise. There are three possibilities:'] },
          { lines: { title: 'Three answers', lang: 'text', rows: [
            ['not ready yet', 'The component stops here. The nearest `<Suspense>` shows its fallback.'],
            ['fulfilled', '`use` returns the value. Everything goes on normally.'],
            ['failed', '`use` throws the error. The nearest error boundary shows a message.']
          ] } },
          { word: ['To suspend', 'React remembers: "This promise is still missing." When it is ready, React calls the component **again from the beginning**.'] },
          { stepper: 'again' },
          'Unlike other hooks, `use` may stand in an `if`. It has no slot of its own.',
          { think: { q: 'The component is called twice. So what must be the same both times?', a: 'The promise. At the second call, `use` must find the one that is already finished.' } }
        ]
      },
      {
        title: 'How does React stop a component in the middle?',
        body: [
          'A JavaScript function cannot be paused from outside. So how does React do it? With a trick that you know from errors: `throw` leaves a function at once, no matter how deep you are.',
          '`use` looks at a note that React has attached to the promise. If it is still waiting, `use` throws a special signal. The nearest `<Suspense>` above catches it, shows the fallback, and calls the component again later.',
          { play: { id: 'suspend', title: 'Try it: build it yourself', task: 'Give the promise 100 ms and then 0 ms. How often does the component run?', js: "function use(promise) {\n  if (promise.status === 'fulfilled') return promise.value;\n  if (promise.status === 'rejected') throw promise.reason;\n  if (!promise.status) {                                   // seen for the first time\n    promise.status = 'pending';\n    promise.then(v => { promise.status = 'fulfilled'; promise.value = v; },\n                 e => { promise.status = 'rejected'; promise.reason = e; });\n  }\n  throw promise;                                           // the signal: \"not yet\"\n}\n\nasync function suspense(component, fallback) {\n  while (true) {\n    try { console.log(component()); return; }\n    catch (signal) {\n      if (!(signal instanceof Promise)) throw signal;      // a real error: pass it on\n      console.log(fallback);\n      await signal;\n    }\n  }\n}\n\nconst reviews = new Promise(done => setTimeout(() => done(['Good', 'Fine']), 30));\nlet runs = 0;\nsuspense(() => { runs++; const list = use(reviews); return list.length + ' reviews, run ' + runs; }, 'Loading…');" } },
          'Three things that seemed strange before are now clear:',
          { list: ['`try … catch` around `use` would catch the signal. So it is forbidden.', 'Everything **before** `use` runs twice. So nothing expensive should stand there.', 'A new promise has no note yet. So it always begins with "not yet", which gives the endless spinner.'] },
          { think: { q: 'Two components inside the same `<Suspense>` each use a slow promise. How long is the fallback visible?', a: 'Until **both** are ready. The boundary shows its content only as a whole. If one should appear earlier, it needs a boundary of its own.' } }
        ]
      },
      {
        title: 'The biggest trap: the endless spinner',
        body: [
          { code: { label: 'loads for ever', lang: 'jsx', src: "function Reviews({ id }) {\n  const reviews = use(fetch('/api/reviews/' + id).then(r => r.json()));\n  …\n}" } },
          'At every attempt a **new** promise is created. It is never ready at once. So: wait, try again, new promise, wait …',
          { play: { id: 'loop', title: 'Try it: a small imitation of React', wait: 300, js: "const done = new WeakMap();\nfunction use(promise) {\n  if (done.has(promise)) return done.get(promise);\n  throw promise;\n}\nasync function render(component, max = 4) {\n  for (let i = 1; i <= max; i++) {\n    try { console.log('shown after', i, 'attempts:', component()); return; }\n    catch (promise) { done.set(promise, await promise); }\n  }\n  console.log('gave up after', max, 'attempts');\n}\n\nconst load = async () => '3 reviews';\n\nasync function main() {\n  const kept = load();\n  await render(() => use(kept));\n  await render(() => use(load()));\n}\nmain();", task: 'Real React would not give up after four attempts. What would you see in the Network panel?' } },
          '`useMemo` around it does not help either. A component that has never been finished has no memory: React throws away its hooks at each attempt.',
          { think: { q: 'So where may the promise be created?', a: 'Anywhere that is **not** repeated: above the Suspense boundary, in an event handler, in a cache, or on the server.' } }
        ]
      },
      {
        title: 'Three good places for the promise',
        body: [
          { ordered: ['**On the server.** A server component starts the request and hands the promise on.', '**In a cache.** The same id always gives the same promise.', '**In a library,** such as TanStack Query with `useSuspenseQuery`. In a pure browser app this is the normal choice.'] },
          { word: ['Cache', 'The idea in a few lines:'] },
          { lines: { title: 'a small cache', lang: 'js', rows: [
            ['const cache = new Map();', 'A `Map` outside every component. So it survives each render.'],
            ['export function getReviews(id) {', 'Gives the promise with the reviews of one product.'],
            ['  if (!cache.has(id)) {', 'Only if we have not asked for this product yet …'],
            ['    cache.set(id, fetch(\'/api/reviews/\' + id).then(response => {', '… start the request and store the **promise** at once, not the finished data.'],
            ['      if (!response.ok) throw new Error(\'Status \' + response.status);', '`fetch` does not fail with a status like 500, so we throw the error ourselves.'],
            ['      return response.json();', 'The promise gives the parsed data at the end.'],
            ['    }));', ''],
            ['  }', ''],
            ['  return cache.get(id);', 'The first and every later call get the same promise.'],
            ['}', ''],
            ['export const forgetReviews = id => cache.delete(id);', 'For "Try again" or after a change: forget the entry, so that the next call asks again.']
          ] } },
          'Now `use(getReviews(id))` is allowed, even while rendering: at the second attempt the **same** promise comes back.',
          { think: { q: 'What is missing in this cache for a real app?', a: 'It never becomes outdated and only ever grows. Libraries also care about refreshing, limits and retries.' } }
        ]
      },
      {
        title: 'On the server: start, do not wait',
        body: [
          { word: ['Server component', 'It may be `async` and use `await`. It runs on the server, and its code is never sent to the browser.'] },
          { word: ['Client component', 'It has `\'use client\'` at the top. It may not be `async`, but it can call `use`.'] },
          { lines: { title: 'page.jsx', lang: 'jsx', rows: [
            ['export default async function ProductPage({ id }) {', 'A server component may be `async`.'],
            ['  const reviewsPromise = getReviews(id);', 'Start the request and keep the promise. Without `await`, the code goes straight on.'],
            ['  const product = await getProduct(id);', 'We wait for the product, because the heading needs it at once.'],
            ['  return (', ''],
            ['    <main>', ''],
            ['      <h1>{product.name}</h1>', 'This is sent to the browser immediately.'],
            ['      <Suspense fallback={<p>Loading reviews…</p>}>', 'The boundary: while something inside is waiting, the visitor sees the `fallback`.'],
            ['        <Reviews reviewsPromise={reviewsPromise} />', 'Pass the promise on. `Reviews` reads it with `use`.'],
            ['      </Suspense>', ''],
            ['    </main>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          { word: ['Waterfall', 'If you wrote `await getProduct()` first and only then started the reviews, the second request would wait for the first without need.'] },
          { think: { q: 'What would happen with `await reviewsPromise` directly in the page?', a: 'The **whole** page would wait for the reviews, and Suspense could no longer help. An `await` above the boundary holds everything up.' } }
        ]
      },
      {
        title: 'Streaming: the page comes in pieces',
        body: [
          { word: ['Streaming', 'The server does not wait for everything. It keeps **one** response open and sends what is ready.'] },
          { word: ['Shell', 'First the heading, the price and grey bars at the place of the reviews.'] },
          { stepper: 'stream' },
          'The visitor sees something after 100 ms instead of after 1.5 seconds. The later piece brings a tiny script that swaps the bars for the real content.',
          'One price: the status code 200 has already been sent with the first piece. If something fails later, you can no longer turn it into a 404. So clarify first whether the product exists.',
          { demo: 0 },
          { think: { q: 'How many requests does the browser send for this page?', a: 'One. The pieces come over the same open response.' } }
        ]
      },
      {
        title: 'Boundaries inside boundaries',
        body: [
          'You may put one `<Suspense>` into another. The inner one is only looked at when the outer one has been revealed. So you decide the **order** in which things appear:',
          { lines: { title: 'A deliberate order', lang: 'jsx', rows: [
            ['<Suspense fallback={<PageSkeleton />}>', 'Waits only for the product.'],
            ['  <Product id={id} />', 'The most important part: name, picture, price.'],
            ['  <Suspense fallback={<p>Loading reviews…</p>}>', 'Everything below may come later.'],
            ['    <Reviews id={id} />', 'If they are ready earlier, they still wait for the product.'],
            ['  </Suspense>', 'The end of the inner one.'],
            ['</Suspense>', 'The end.']
          ] } },
          'Why would you want this? Without an order, the reviews could appear first, and then the product pushes them down. The user has just begun to read and loses the place.',
          'And how many boundaries are right? Think of what people would **call one thing**. The price and the button "Buy" belong together. Nobody needs a button without a price. The recommendations are another thing.',
          { table: { title: 'Too few, too many', head: ['One boundary', 'Good boundaries', 'One for each word'], rows: [
            ['the slowest part holds up everything', 'each area appears when it is complete', 'ten spinners jump about']
          ] } },
          'Reserve the space as well: the fallback should be about as high as the content. Otherwise the page jumps, and the value CLS gets worse.',
          { think: { q: 'The product is slow and the reviews are quick. Both have a boundary next to each other, not inside each other. What does the user see?', a: 'First the reviews below a grey area, then the product above them. If the grey area is as high as the product, nothing jumps.' } }
        ]
      },
      {
        title: 'New data and errors',
        body: [
          { word: ['Fallback', 'When changing the page of the reviews, you do not want grey bars again, but the **old** reviews until the new ones are there. For this, set the state in `startTransition`.'] },
          { table: { title: 'What should the visitor see?', head: ['Case', 'How'], rows: [['the same thing, new data (page 2)', '`startTransition`: the old one stays'], ['a different thing (another product)', '`<Suspense key={id}>`: show bars again']] } },
          'And for "Try again" after an error: a failed promise stays failed. So **first** remove it from the cache, **then** reset the error boundary.',
          { lines: { title: 'A working retry', lang: 'jsx', rows: [
            ['function retry() {', 'Runs at a click on "Try again".'],
            ['  forgetReviews(id);', 'Throw away the failed promise.'],
            ['  resetBoundary();', 'Now the component asks again and gets a new one.'],
            ['}', 'The end.']
          ] } },
          { demo: 1 },
          { think: { q: 'Why no `try … catch` around `use`?', a: 'You would also catch the signal for "not ready yet", and Suspense would never learn about it. React does not allow it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'await or use?', body: [
        'On the server: `await`, if this component needs the data itself. `use` in a client component that got the promise from the server.'
      ] },
      { title: 'How many boundaries?', body: [
        'One around each part that makes sense on its own. Things that belong together, such as price and stock, get a common one. Too many small ones make the page flash.'
      ] },
      { title: 'And useEffect?', body: [
        'Loading in an effect begins only **after** the first render, and you must take care of races yourself. With `use` the request can start much earlier.'
      ] },
      { title: 'use with a context', body: [
        '`use(ThemeContext)` does the same as `useContext`, but may stand in an `if` or after an early `return`.'
      ] }
    ],
    walk: [
      'A box that puts everything together in the browser: cache, Suspense, transition and a new id.',
      { code: { label: 'ReviewsBox.jsx', lang: 'jsx', src: "function createCache(load) {\n  const cache = new Map();\n  return {\n    get(id) {\n      if (!cache.has(id)) cache.set(id, load(id));\n      return cache.get(id);\n    },\n    forget: id => cache.delete(id)\n  };\n}\n\nfunction Reviews({ promise }) {\n  const reviews = use(promise);\n  return <ul>{reviews.map(r => <li key={r}>{r}</li>)}</ul>;\n}\n\nfunction ReviewsBox({ cache }) {\n  const [page, setPage] = useState(1);\n  const [isPending, startPageChange] = useTransition();\n\n  return (\n    <section aria-busy={isPending}>\n      <button onClick={() => startPageChange(() => setPage(page + 1))}>Next page</button>\n      <Suspense fallback={<p>Loading reviews…</p>}>\n        <Reviews promise={cache.get(page)} />\n      </Suspense>\n    </section>\n  );\n}", notes: [
        '**`cache.get(page)`** gives the same promise at every render. So there is no endless loop.',
        '**`startPageChange`:** page 1 stays visible until page 2 is there.',
        '**First time:** there is nothing old yet, so the fallback appears.'
      ] } }
    ],
    mistakes: [
      { wrong: '`use(fetch(url))` in a component.', right: 'A new promise at every attempt: an endless spinner. Take a cache, a library or the server.' },
      { wrong: 'Putting the promise into `useMemo`.', right: 'A component that has never been finished has no memory.' },
      { wrong: '`try … catch` around `use`.', right: 'Use an error boundary.' },
      { wrong: 'Awaiting everything in the page.', right: 'Then the whole page waits. Start it there, and wait further down.' },
      { wrong: '"Try again" resets only the boundary.', right: 'The failed promise is still in the cache. Remove it first.' },
      { wrong: '`try … catch` around `use(promise)`.', right: 'It would catch the signal "not yet". Put an error boundary around the component.' }
    ],
    say: [
      'use reads a promise while rendering. If it is still pending, the component suspends, and the nearest Suspense shows its fallback. If it fails, the error goes to the error boundary.',
      'The promise must be the same at each attempt. So I never create it while rendering, but take it from a server component, a cache or a library.',
      'On the server I start all requests first and wait only for what the first piece needs. The rest is streamed: the shell goes out at once, and the late parts follow in the same response.'
    ],
    follow: [
      ['Does React show the fallback if the promise is already finished?', 'If it is already known to React as finished, no. Otherwise possibly for a very short moment.'],
      ['What about search engines?', 'The pieces belong to the same HTML response. The big search engines see the finished page. Titles and meta data belong in the first piece.'],
      ['Can the visitor click before everything is there?', 'Yes. Parts that have arrived are made interactive one after the other. What the visitor clicks on gets priority.'],
      ['Does `use` replace TanStack Query?', 'No. `use` only reads. Caching, refreshing and retries are done by the library.'],
      ['How does `use` stop a component?', 'It throws a special signal. The nearest Suspense catches it, waits for the promise and calls the component again from the beginning.'],
      ['In which order do nested boundaries appear?', 'From the outside to the inside. An inner one is never shown before the outer one.']
    ],
    quiz: [
      ['What does `use` do with an unfinished promise?', 'The component suspends, and Suspense shows its fallback.'],
      ['Why is there an endless spinner with `use(fetch(…))`?', 'At every attempt a new, unfinished promise is created.'],
      ['Where does an error go?', 'To the nearest error boundary.'],
      ['What does the shell contain?', 'Everything that is ready at once.'],
      ['How does the old content stay visible for new data?', 'With `startTransition`.'],
      ['What must a retry do first?', 'Throw away the failed promise.'],
      ['Two slow parts are in one Suspense. When does its content appear?', 'When both are ready.']
    ],
    takeaways: [
      '`use` waits, returns or throws.',
      'The same promise at every attempt.',
      'Start early, wait late.',
      'The server sends the shell first, the rest follows.',
      'Retry: first forget, then reset.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 200', title: 'Three ways out of use(promise)',
        desc: 'Not ready leads to Suspense fallback, fulfilled leads to the content, failed leads to the error boundary.',
        caption: 'The component itself writes only the middle case.',
        svg: `${B(8, 74, 112, 52, 'f-blue', 'use(promise)')}${A('M120 88 L186 36')}${A('M120 100 H186')}${A('M120 112 L186 164')}${B(190, 10, 162, 48, 'f-yellow', 'not ready', 'Suspense: fallback')}${B(190, 76, 162, 48, 'f-green', 'fulfilled', 'show the value')}${B(190, 142, 162, 48, 'f-red', 'failed', 'error boundary')}`
      }
    ],
    steppers: [
      {
        id: 'again', viewBox: '0 0 360 140', title: 'Two attempts, one promise',
        desc: 'First attempt: promise pending, suspend, fallback. Promise finishes. Second attempt: use returns the value.',
        svg: frames([
          ['First attempt: React calls Reviews. The promise is not ready.', `${B(8, 20, 110, 48, 'f-blue', 'Reviews', 'attempt 1')}${A('M118 44 H142')}${B(146, 20, 96, 48, 'f-yellow', 'promise', 'waiting')}`],
          ['Reviews stops. Suspense shows its fallback.', `${B(8, 20, 110, 48, 'f-grey', 'Reviews', 'stopped')}${A('M118 44 H142')}${B(146, 20, 96, 48, 'f-yellow', 'promise', 'waiting')}${B(256, 20, 96, 48, 'f-yellow', 'Loading…', 'on the page')}`],
          ['The promise is finished. React notices it.', `${B(8, 20, 110, 48, 'f-grey', 'Reviews', 'stopped')}${A('M118 44 H142')}${B(146, 20, 96, 48, 'f-green', 'promise', 'finished')}${B(256, 20, 96, 48, 'f-yellow', 'Loading…', 'on the page')}`],
          ['Second attempt, from the beginning, with the same promise. Now use returns the value.', `${B(8, 20, 110, 48, 'f-green', 'Reviews', 'attempt 2')}${A('M118 44 H142')}${B(146, 20, 96, 48, 'f-green', 'promise', 'finished')}${B(256, 20, 96, 48, 'f-green', '3 reviews', 'on the page')}`]
        ])
      },
      {
        id: 'stream', viewBox: '0 0 360 180', title: 'One response in two pieces',
        desc: 'After 100 ms the shell with heading and grey bars. After 1.2 s the reviews replace the bars.',
        svg: frames([
          ['The server has the product after 100 ms. The reviews are still missing.', `${B(8, 14, 110, 44, 'f-green', 'product', 'ready')}${B(8, 74, 110, 44, 'f-yellow', 'reviews', 'waiting')}${B(210, 10, 142, 130, 'f-grey', 'empty', 'browser')}`],
          ['It sends the shell at once. The response stays open.', `${B(8, 14, 110, 44, 'f-green', 'product', 'sent')}${A('M118 36 H204')}${B(8, 74, 110, 44, 'f-yellow', 'reviews', 'waiting')}${B(210, 10, 142, 130, 'f-grey', '')}${B(220, 20, 122, 40, 'f-green', 'Blue pen')}${B(220, 72, 122, 56, 'f-yellow', '▒▒▒▒', 'loading')}`],
          ['After 1.2 s the reviews are there. The second piece follows in the same response.', `${B(8, 14, 110, 44, 'f-grey', 'product', 'sent')}${B(8, 74, 110, 44, 'f-green', 'reviews', 'sent')}${A('M118 96 H214')}${B(210, 10, 142, 130, 'f-grey', '')}${B(220, 20, 122, 40, 'f-green', 'Blue pen')}${B(220, 72, 122, 56, 'f-green', '3 reviews')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'What does the visitor see when?',
        intro: 'The product takes 100 ms. How long do the reviews take?',
        markup: `<div class="demo-controls"><label>Reviews <input type="range" class="st-n" min="100" max="3000" step="100" value="1200"> <span class="st-v"></span> ms</label></div><div class="demo-stage"><p>await for everything: first content after <b class="st-a"></b> ms</p><p>With streaming: first content after <b class="st-b"></b> ms, complete after <b class="st-c"></b> ms</p></div><p class="demo-readout st-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.st-n').value; $('.st-v').textContent = n; $('.st-a').textContent = Math.max(100, n); $('.st-b').textContent = 100; $('.st-c').textContent = Math.max(100, n); G.put($('.st-r'), n <= 200 ? 'So quick that streaming hardly matters.' : 'The complete page is not earlier, but the visitor can read ' + (n - 100) + ' ms sooner.'); }
          $('.st-n').addEventListener('input', draw); draw();
        },
        read: 'Streaming does not make the slowest request faster. It only does not let the others wait.'
      },
      {
        title: 'Is this promise safe?',
        intro: 'May you pass this to use()?',
        markup: `<div class="demo-stage"><b class="up-q"></b></div><div class="demo-controls"><button type="button" data-a="ok">Safe</button><button type="button" data-a="no">Endless spinner</button><button type="button" class="up-n">Next</button></div><p class="demo-readout up-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['Created directly in the component that calls use', 'no', 'New at every attempt.'], ['Came as a prop from a server component', 'ok', 'Created once on the server.'], ['From a Map with the id as the key', 'ok', 'The same id gives the same promise.'], ['From useMemo in the component that calls use', 'no', 'Its memory is thrown away as long as it is waiting.'], ['Created in a click handler and stored in the state of the parent', 'ok', 'The handler runs once, and the parent is not waiting.']]; let at = 0;
          function draw() { G.put($('.up-q'), Q[at][0]); G.put($('.up-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.up-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.up-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The question is always: is it the same promise at the second attempt?'
      }
    ],
    prereqs: [['error-boundaries-suspense', 'waiting and failing'], ['async-js', 'what a promise is'], ['use-transition-deferred', 'what a transition does']],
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
      good: ['`use(promise)` suspends, returns or throws. The promise must be the same one at each attempt: from a server component, a cache or a library, never made while rendering.', 'Start requests early, group boundaries by meaning, and let the server stream the shell first. A retry needs a new promise.'],
      code: { lang: 'jsx', tags: ['react', 'use', 'suspense'], src: "const reviewsPromise = getReviews(id);      // start, no await\nconst product = await getProduct(id);      // the shell needs this\n\n<Suspense fallback={<p>Loading reviews…</p>}>\n  <Reviews reviewsPromise={reviewsPromise} />\n</Suspense>" }
    }
  });
})();
