(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: address bar, the two requests, and the details panel.
  const fr = (url, r1, c1, r2, c2, panel, cp) => `${T(105, 26, 'address', 'd-dim d-mid')}${T(360, 26, 'requests', 'd-dim d-mid')}${T(615, 26, 'details panel', 'd-dim d-mid')}${B(15, 42, 180, 110, 'f-blue', [url, 'd-mono d-bold'])}${B(250, 42, 220, 50, c1, r1)}${B(250, 102, 220, 50, c2, r2)}${B(525, 42, 180, 110, cp, ...panel)}`;

  registerGuide('fix-fetch-race', {
    schema: 2,
    id: 'fix-fetch-race', track: 'react', order: 13, level: 'Medium',
    title: 'Fix a fetch race: the order details show the wrong order',
    concepts: ['react', 'async', 'hooks', 'reliability'],
    verified: '2026-12-24',
    goal: 'A support agent clicks order 101 and, a moment later, order 102. The address bar says 102, and the details belong to 101. The agent presses Refund. By the end of this guide you will know how this happens although every line of the code looks right, how to repair it with an `ignore` flag and with `AbortController`, why the loading message can still be wrong after the repair, how to write a test that fails every time and not only sometimes, and what a query library does for you.',
    question: ['Fix a fetch race: the order details show the wrong order.'],
    ask: [
      'Why can clicking Order #101 then quickly clicking Order #102 end up displaying **Order #101**?',
      'Fix it inside `useEffect` using **`AbortController`** AND explain the **`let ignore = false`** pattern.',
      'Why can `finally { setLoading(false); }` still introduce a subtle race bug even with `AbortController`?',
      'How do libraries like TanStack Query prevent this entire bug class?'
    ],
    plain: 'Two questions were asked, and the answers came back in the other order. How do you make sure that the page shows the answer to the last question, and not simply the last answer?',
    expects: [
      'That you explain the bug with a **time line**: two requests, and the older one finishes last.',
      'That each run of the effect has **its own** flag or controller, and that cleanup uses it.',
      'That you check for cancellation in **every** place that sets state, including `catch` and `finally`.',
      'That you know what `fetch` does **not** do: it does not reject for a 404 or a 500.',
      'That you can **prove** the repair with a test in which you control the order of the answers.'
    ],
    words: [
      ['Race condition', 'A bug in which the result depends on which of two things finishes first.'],
      ['Request and response', 'The question that the browser sends to a server, and the answer it receives.'],
      ['Stale', 'Out of date. A stale answer belongs to a question that nobody is asking any more.'],
      ['Promise', 'An object that stands for a result that will arrive later. It is either fulfilled or rejected.'],
      ['Rejected', 'Said of a promise that has failed. `await` then throws the error.'],
      ['Effect run', 'One execution of the function in `useEffect`. Each run has its own variables.'],
      ['`AbortController`', 'A browser object with a `signal` and an `abort()` method. It lets you cancel a request.'],
      ['Signal', 'The part of the controller that you hand to `fetch`. `signal.aborted` tells you whether it was cancelled.'],
      ['`AbortError`', 'The error with which a cancelled `fetch` rejects.'],
      ['`finally`', 'A block that runs after `try` and `catch`, whether there was an error or not.'],
      ['Response body', 'The content of the answer. It is read separately, for example with `res.json()`, and that takes time as well.'],
      ['Debounce', 'To wait until the user has stopped for a moment before doing something.'],
      ['Query key', 'The name under which a query library stores an answer, such as `["order", 102]`.'],
      ['Deferred promise', 'A promise that you settle yourself, from outside. It is useful in tests.']
    ],
    prereqs: [['useeffect-deps-cleanup', 'when cleanup runs'], ['async-js', 'promises and `await`'], ['stale-closure-countdown', 'why each run keeps its own values']],
    analogy: {
      title: 'two letters to the archive',
      paras: [
        'You write to an archive and ask for file 101. An hour later you change your mind and ask for file 102. The second letter happens to reach a quick clerk, and file 102 is on your desk by noon. In the evening file 101 arrives too. If your assistant simply puts whatever comes **last** on top, you are now reading the wrong file, and nobody has made a mistake on purpose.',
        'There are two sensible instructions for the assistant. "I no longer need 101. If it arrives, throw it away." That is the `ignore` flag. Or: "Call the archive and cancel 101." That is `AbortController`, and it also saves the clerk some work. What does not help is waiting a little before you write each letter. Two letters can still overtake each other.'
      ]
    },
    figures: [
      {
        id: 'lanes', viewBox: '0 0 720 290', title: 'The older question gets the later answer',
        desc: 'Three horizontal lanes: the user, request 101 and request 102. The user clicks 101 at time 0 and 102 at 200 milliseconds. Request 101 takes until 1400 because of a slow database. Request 102 takes until 600. The page shows 102 from 600 to 1400, in green, and then 101, in red.',
        caption: 'Both requests succeed. The error is that the page shows **the last answer** and not the answer to the last question.',
        svg: `${T(12, 48, 'user', 'd-dim')}${B(110, 26, 90, 36, 'f-blue', ['click 101', 'd-small'])}${B(212, 26, 90, 36, 'f-blue', ['click 102', 'd-small'])}
          ${T(12, 110, 'GET 101', M)}${B(110, 88, 480, 36, 'f-yellow', ['slow database', 'd-small'])}${T(12, 164, 'GET 102', M)}${B(212, 142, 160, 36, 'f-green', ['from a cache', 'd-small'])}
          ${T(12, 236, 'the page', 'd-dim')}${B(372, 212, 214, 40, 'f-green', ['order 102', 'd-bold'])}${B(590, 212, 118, 40, 'f-red', ['order 101', 'd-bold d-bad'])}${A('M372 178 V206', '-good')}${A('M590 124 V206', '-bad')}${T(110, 280, '0', S)}${T(212, 280, '200 ms', S)}${T(372, 280, '600 ms', S)}${T(590, 280, '1,400 ms', S)}`
      },
      {
        id: 'tools', viewBox: '0 0 720 270', title: 'Ignore the answer, or cancel the question',
        desc: 'Two rows. In the top row cleanup sets ignore to true. The request continues to the end, its answer arrives, and the check throws it away. In the bottom row cleanup calls abort. The request stops, fetch rejects with AbortError, and nothing arrives.',
        caption: 'Both give a correct page. Only `abort` **saves the download**, and only `ignore` works with code that cannot be cancelled.',
        svg: `${T(12, 26, 'ignore = true', M)}${B(12, 38, 150, 64, 'f-blue', ['cleanup', 'd-bold'], ['sets a flag', S])}${A('M162 70 H196')}${B(202, 38, 160, 64, 'f-yellow', ['request 101', 'd-bold'], ['goes on', S])}${A('M362 70 H396')}${B(402, 38, 130, 64, 'f-grey', ['answer', 'd-bold'], ['arrives', S])}${A('M532 70 H566', '-good')}${B(572, 38, 136, 64, 'f-green', ['dropped', 'd-bold'], ['if (!ignore)', 'd-mono d-small'])}
          ${L('M12 130 H708')}
          ${T(12, 162, 'controller.abort()', M)}${B(12, 174, 150, 64, 'f-blue', ['cleanup', 'd-bold'], ['cancels', S])}${A('M162 206 H196')}${B(202, 174, 160, 64, 'f-red', ['request 101', 'd-bold'], ['stops here', S])}${A('M362 206 H396', '-bad')}${B(402, 174, 130, 64, 'f-orange', ['AbortError', 'd-mono'], ['fetch rejects', S])}${A('M532 206 H566', '-good')}${B(572, 174, 136, 64, 'f-green', ['not shown', 'd-bold'], ['it is no failure', S])}`
      },
      {
        id: 'finally', viewBox: '0 0 720 290', title: 'The loading message that disappears too early',
        desc: 'A time line. Request 101 starts and loading becomes true. The user clicks 102, request 101 is cancelled, and request 102 starts, setting loading to true again. Then the finally block of 101 runs and sets loading to false, shown in red, while request 102 is still running. For the rest of the time the page has no loading message and no data. With a check in finally, loading stays true until 102 is finished, shown in green.',
        caption: '`finally` runs for a cancelled request **as well**, and it runs a moment later, when the next request has already begun.',
        svg: `${T(12, 48, 'GET 101', M)}${B(120, 28, 130, 34, 'f-yellow', ['cancelled', 'd-small'])}${T(12, 98, 'GET 102', M)}${B(250, 78, 380, 34, 'f-blue', ['still running', 'd-small'])}
          ${L('M250 18 V260', ' d-dash')}${T(258, 22, 'click 102', S)}
          ${T(12, 166, 'loading', 'd-dim')}${T(12, 182, 'no check', S)}${B(120, 146, 150, 40, 'f-green', ['true', M])}${B(274, 146, 356, 40, 'f-red', ['false, and nothing to show', 'd-bad'])}${A('M250 62 L272 140', '-bad')}
          ${T(12, 236, 'loading', 'd-dim')}${T(12, 252, 'with check', S)}${B(120, 216, 510, 40, 'f-green', ['true until 102 has finished', 'd-text'])}${B(634, 216, 74, 40, 'f-grey', ['false', M])}`
      },
      {
        id: 'gates', viewBox: '0 0 720 250', title: 'Where an old run can still do harm',
        desc: 'A line of steps in one effect run: fetch, check res.ok, read the body, set the data. Below are the catch and finally blocks. Three places are marked with a check: before setting the data, before setting the error in catch, and before setting loading in finally.',
        caption: 'The rule is simple: **no setter without a check**. It is not enough to protect only the successful case.',
        svg: `${[['await fetch', 'may reject', 'f-blue'], ['res.ok?', '404, 500', 'f-blue'], ['await res.json()', 'takes time too', 'f-blue'], ['setOrder', 'check first', 'f-green']].map(([a, b, k], i) => `${B(12 + i * 178, 24, 162, 66, k, [a, M], [b, S])}${i < 3 ? A(`M${174 + i * 178} 57 H${186 + i * 178}`) : ''}`).join('')}
          ${A('M93 90 V146', '-bad')}${A('M271 90 V146', '-bad')}${A('M449 90 V146', '-bad')}${B(12, 152, 518, 66, 'f-orange', ['catch: setError', M], ['check first', S])}${A('M627 90 V146')}${A('M530 185 H540')}${B(546, 152, 162, 66, 'f-orange', ['finally', M], ['check first', S])}`
      },
      {
        id: 'keys', viewBox: '0 0 720 270', title: 'Answers with a name cannot be mixed up',
        desc: 'On the left are the two answers, 102 first and 101 later. In the middle is a cache with two drawers labelled order 101 and order 102. Each answer goes into its own drawer. On the right the page asks for order 102 and reads only that drawer. The late answer for 101 fills the other drawer and does not affect the page.',
        caption: 'A query library does not prevent the late answer. It **files it under its own key**, where it does no harm and may even be useful.',
        svg: `${B(12, 40, 170, 60, 'f-green', ['answer 102', 'd-bold'], ['arrives first', S])}${B(12, 166, 170, 60, 'f-yellow', ['answer 101', 'd-bold'], ['arrives late', S])}
          ${T(360, 24, 'the cache', 'd-dim d-mid')}${B(250, 40, 220, 60, 'f-green', ["['order', 102]", M], ['fresh', S])}${B(250, 166, 220, 60, 'f-grey', ["['order', 101]", M], ['kept for later', S])}
          ${A('M182 70 H244', '-good')}${A('M182 196 H244')}${A('M470 70 H532', '-good')}${B(538, 40, 170, 60, 'f-blue', ['the page', 'd-bold'], ['asks for 102', S])}${T(623, 192, 'no connection to', S + ' d-mid')}${T(623, 208, 'the page', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'wrong', viewBox: '0 0 720 170', title: 'How the agent came to see the wrong order',
      desc: 'Seven frames. The agent opens order 101 and a request starts. The agent opens order 102 and a second request starts. The answer for 102 arrives and is shown. The answer for 101 arrives and replaces it, while the address still says 102. In the last frame the first request was cancelled, and the panel keeps 102.',
      svg: `<g class="step-frame" data-caption="Step 1: the agent clicks order 101. The address changes, the component renders, and the effect sends the first request. This one will be slow.">${fr('/orders/101', '101: waiting', 'f-yellow', ['no request', 'd-dim'], 'f-grey', [['loading', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 2: 200 milliseconds later the agent clicks order 102. The effect runs again and sends a second request. The first one is still on its way, and nobody has told it to stop.">${fr('/orders/102', '101: waiting', 'f-yellow', '102: waiting', 'f-yellow', [['loading', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 3: the answer for order 102 arrives first, because the server had it in a cache. The code calls setOrder, and the panel shows order 102. Everything is right at this moment.">${fr('/orders/102', '101: waiting', 'f-yellow', '102: done', 'f-green', [['order 102', 'd-bold'], ['Ben, £40', S]], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 4: the agent reads the details. Nothing seems to be happening, and most people who test the page stop looking here.">${fr('/orders/102', '101: waiting', 'f-yellow', '102: done', 'f-green', [['order 102', 'd-bold'], ['Ben, £40', S]], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 5: now the answer for order 101 arrives. The first effect run is still waiting for it. It calls setOrder with what it received, because no line of code asks whether anyone still wants it.">${fr('/orders/102', '101: done', 'f-red', '102: done', 'f-grey', [['order 101', 'd-bold d-bad'], ['Asha, £900', S]], 'f-red')}</g>
        <g class="step-frame" data-caption="Step 6: address and panel now contradict each other, and no error was reported. If the agent presses Refund, the wrong customer gets the money.">${fr('/orders/102', '101: done', 'f-grey', '102: done', 'f-grey', [['order 101', 'd-bold d-bad'], ['[Refund]', 'd-mono d-bad']], 'f-red')}</g>
        <g class="step-frame" data-caption="Step 7: the repaired version. When the agent clicked 102, the cleanup of the first run cancelled request 101. Its answer never reaches setOrder, and the panel stays right.">${fr('/orders/102', ['101: cancelled', 'd-dim'], 'f-grey', '102: done', 'f-green', [['order 102', 'd-bold'], ['Ben, £40', S]], 'f-green')}</g>`
    }],
    bigPicture: [
      'When you call `fetch`, your code does not stop. It hands over the question and continues when an answer comes. If the user asks a second question in the meantime, two pieces of code are waiting, and neither knows about the other.',
      { figure: 'lanes' },
      'Networks make no promise about order. One request meets a busy database, and the next is answered by a cache nearby. So the code itself has to know which answer still matters. That is the whole topic: **deciding, at the moment an answer arrives, whether it is still wanted**.'
    ],
    stepsIntro: ['The page is `/orders/:id` in the support tool of `orders.example`. The component receives an `orderId`, loads the order in an effect, and shows it with a Refund button.'],
    steps: [
      {
        title: 'see the bug as a time line, not as a wrong line',
        body: [
          'The first version is what most people would write: an effect with `[orderId]` that fetches and then calls `setOrder(data)`. The dependency is right and the address is right. Reading the code will not show you the error.',
          { stepper: 'wrong' },
          'The mistake is something that is **missing**. The first run of the effect is over in the eyes of the user, but it still has a line to execute, and that line changes the page.',
          'It is rare on a fast office network, and that makes it worse. Slow the network down in DevTools and click quickly, and you will see it within a minute.'
        ]
      },
      {
        title: 'repair it with a flag that belongs to one run',
        body: [
          'Every run of the effect creates its own `let ignore = false`. The cleanup of that run sets it to `true`. After waiting, the code asks `if (!ignore)` before it touches any state.',
          'Why does this work? When `orderId` changes from 101 to 102, React calls the cleanup of the first run, and only then the second setup. The variable of the first run becomes `true`. The second run has a variable of its own, which is still `false`. Two runs, two variables.',
          'A single flag for the whole component, for example in a ref, would not do. The second run would set it back to `false`, and the late answer for 101 would be let through again.'
        ]
      },
      {
        title: 'cancel the request as well with AbortController',
        body: [
          'The flag keeps the page right, but the first request continues to the end. For large answers or impatient users, that wastes data and server time.',
          { figure: 'tools' },
          'Create a controller in the effect, pass `{ signal: controller.signal }` to `fetch`, and call `controller.abort()` in the cleanup. The browser stops the request, and the waiting `await` throws an error with the name `AbortError`.',
          'This error is not a failure. The user did not lose anything, they only looked at something else. If you treat it like other errors, a red message flashes on each quick click. So check first whether this run was cancelled, and return quietly.',
          'Cancelling stops the browser from waiting. It does not undo anything on the server. For reading that makes no difference, but never use it to "take back" a refund.'
        ]
      },
      {
        title: 'the loading message has a race of its own',
        body: [
          'Many repairs stop here and still contain a bug. The code ends with `finally { setLoading(false); }`, which looks tidy.',
          { figure: 'finally' },
          'Look at the order of events. The user clicks 102. The cleanup cancels request 101. The new run starts and calls `setLoading(true)`. **Then** the rejected promise of 101 continues, goes through `catch`, and reaches `finally`. It sets `loading` to `false`, while request 102 is still running.',
          'The page now shows no loading message and no order. Depending on your code, it may even say "Order not found". The repair is the same check: `if (!controller.signal.aborted) setLoading(false)`.'
        ]
      },
      {
        title: 'no setter without a check',
        body: [
          'It is easy to protect the successful path and forget the others. Go through one run and mark each place that changes state.',
          { figure: 'gates' },
          'Reading the body is a second wait. The headers of the answer can arrive, the user can click, and `res.json()` finishes afterwards. With `abort`, reading the body is cancelled too. With a flag, or with a client library that does not know signals, you need the check **after the last** `await`.',
          'And one more trap: `fetch` rejects when the network fails or the request is cancelled. For a 404 or a 500 it is fulfilled like any other answer. Without `if (!res.ok)`, the error page of the server is treated as an order.',
          { table: { title: 'What happens in each case', head: ['Case', '`fetch`', 'What the page should do'], rows: [['200', 'is fulfilled', 'Show the order, if this run is current'], ['404 or 500', 'is fulfilled, `res.ok` is false', 'Show an error, if this run is current'], ['The network is down', 'rejects with a `TypeError`', 'Show an error, if this run is current'], ['Cancelled by cleanup', 'rejects with an `AbortError`', 'Nothing at all'], ['200, but too late', 'is fulfilled', 'Nothing at all']] } }
        ]
      },
      {
        title: 'keep one state for one request',
        body: [
          'There is a cleaner way to avoid contradictions. Three separate values, `order`, `loading` and `error`, can be combined in ways that make no sense, such as "not loading, no error, no order".',
          'Store one object instead: `{ status: "loading" }`, `{ status: "ready", order }` or `{ status: "failed", error }`. A run then sets its result with one call, and there is no `finally` that could be forgotten.',
          'Add the id to what you show. If the panel compares `order.id` with `orderId` before it enables Refund, a mistake somewhere else can no longer cost money. This does not replace the repair. It is a second lock on a dangerous door.'
        ]
      },
      {
        title: 'let a query library own the problem',
        body: [
          'Every component that loads data needs all of the above. TanStack Query and similar libraries solve it once, by giving each answer a **name**.',
          { figure: 'keys' },
          'You write `useQuery({ queryKey: ["order", orderId], queryFn })`. The page always shows the entry whose key contains the current id. A late answer for 101 goes into the entry for 101. If the agent goes back to it, it is there immediately.',
          'The library also passes a `signal` to your function. If you hand it to `fetch`, a request that nobody needs any more is cancelled. If you do not, the request finishes, and its answer is stored.',
          'The key has to contain **everything** the answer depends on. If you leave the currency out, two different answers share one name, and you have built the same bug again.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Checking a hand-written fetch' },
      { ordered: ['Does each run have its own flag or controller, created **inside** the effect?', 'Does the cleanup use it?', 'Is there a check after the last `await`, in `catch` and in `finally`?', 'Is `res.ok` tested?', 'Is a cancelled request silent, and does a real error still appear?', 'Is there a test in which the old answer arrives last?'] }
    ],
    staffIntro: 'A staff-level answer adds four points: judge the damage and not the frequency, protect actions on their own, make the order testable, and watch the same pattern outside effects.',
    staffPoints: [
      { title: 'Judge the bug by what the user does next', body: [
        'A wrong picture in a gallery is ugly. A wrong order beside a Refund button is a financial error, and it may show one customer\'s data in another customer\'s case. The same three missing lines deserve a different priority.',
        { callout: { kind: 'staff', paras: ['Search the code base for effects that fetch without a cleanup, and sort them by the actions on the page. Repair the ones beside payments, permissions and deletion first. Then add a lint rule or a shared hook, so that no new ones appear.'] } }
      ] },
      { title: 'Let the server check the action', body: [
        'The interface can always be out of date. Another agent may have refunded the order a minute ago. So the refund request should carry the order id that was **displayed**, and the version or amount that the agent saw. The server refuses if that no longer fits.',
        'This catches the fetch race, two agents working at the same time, and a tab that was open all night. A check in the browser catches only the first.'
      ] },
      { title: 'Test with answers that you control', body: [
        'A test with `setTimeout` of 200 and 100 milliseconds passes on your laptop and fails at random on a busy CI machine. Create two promises that you settle yourself, answer 102 first and 101 second, and check the page after both.',
        'Then test the test: remove the cleanup and see whether it fails. A race test that has never been red proves nothing.'
      ] },
      { title: 'Recognise the pattern elsewhere', body: [
        'The same bug exists wherever code waits and then writes: a search box, an autosave, a route loader, a click handler with two requests. Handlers have no cleanup, so there you compare a counter or use a controller kept in a ref.',
        { callout: { kind: 'staff', paras: ['For writes the question is different. If a user types quickly and each version is saved, cancelling is not enough, because the server may already have the older one and process it last. Send a version number, or queue the saves one after the other.'] } }
      ] }
    ],
    walks: [
      { label: 'OrderDetails.jsx: with the ignore flag', lang: 'jsx',
        code: `// OrderDetails.jsx: a late answer is thrown away
useEffect(() => {
  let ignore = false;
  setState({ status: 'loading' });

  async function load() {
    try {
      const order = await api.getOrder(orderId);
      if (!ignore) setState({ status: 'ready', order });
    } catch (error) {
      if (!ignore) setState({ status: 'failed', error });
    }
  }
  load();
  return () => { ignore = true; };
}, [orderId]);`,
        notes: [
          '`ignore` is declared inside the effect. Each run gets its own, and `load` and the cleanup of the same run share it.',
          'It works with any function that returns a promise. `api.getOrder` does not have to know anything about signals.',
          'There is one state object, so there is no `finally` and no second place that could switch the loading message off.',
          'The old request still runs to its end. For small answers that is acceptable.'
        ] },
      { label: 'useOrder.js: with AbortController and all the checks', lang: 'js',
        code: `// useOrder.js: cancels the old request and stays quiet about it
export function useOrder(orderId) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      setOrder(null); setError(null); setLoading(true);
      try {
        const res = await fetch('/api/orders/' + orderId, { signal });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (!signal.aborted) setOrder(data);
      } catch (err) {
        if (!signal.aborted) setError(err);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [orderId]);

  return { order, error, loading };
}`,
        notes: [
          'This version keeps three states on purpose, because it is what you will meet in existing code. All three setters after the wait are protected by the same question.',
          'Asking `signal.aborted` is safer than comparing `err.name` with "AbortError". A cancelled run can also end with another error, for example if the connection breaks at the same moment.',
          '`setOrder(null)` removes the previous order as soon as the effect runs, so the agent does not wait in front of the data of 101. One render with the new id and the old order comes before that. This is why the id check beside Refund is worth having.',
          'A 404 becomes an error through `res.ok`. Without that line, `res.json()` might fail with a confusing message, or deliver an error object as the order.'
        ] },
      { label: 'OrderPage.jsx: with TanStack Query', lang: 'jsx',
        code: `// OrderPage.jsx: the key names the answer
import { useQuery } from '@tanstack/react-query';

function OrderPage({ orderId }) {
  const { data: order, isPending, error } = useQuery({
    queryKey: ['order', orderId],
    queryFn: async ({ signal }) => {
      const res = await fetch('/api/orders/' + orderId, { signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }
  });

  if (isPending) return <p>Loading order {orderId}…</p>;
  if (error) return <p role="alert">Order {orderId} could not be loaded.</p>;
  return <OrderPanel order={order} canRefund={order.id === orderId} />;
}`,
        notes: [
          'No effect, no flag and no cleanup are visible. When `orderId` changes, the component simply looks at a different key.',
          'The `signal` comes from the library. Passing it on allows a request to be cancelled when no component uses it any more.',
          'Checking `res.ok` is still your job. The library treats a query as failed only if the function throws.',
          '`canRefund` is the second lock. It assumes that both ids have the same type. An id from the address is text, so convert it once at the edge.'
        ] },
      { label: 'useOrder.test.jsx: the old answer arrives last', lang: 'jsx',
        code: `// useOrder.test.jsx: the test decides the order, not the clock
const deferred = () => {
  let resolve;
  const promise = new Promise(r => { resolve = r; });
  return { promise, resolve };
};
const answer = body => ({ ok: true, json: async () => body });

test('keeps order 102 when the answer for 101 is late', async () => {
  const first = deferred(), second = deferred();
  vi.spyOn(globalThis, 'fetch')
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise);

  const { result, rerender } = renderHook(({ id }) => useOrder(id),
    { initialProps: { id: 101 } });
  rerender({ id: 102 });

  await act(async () => second.resolve(answer({ id: 102 })));
  await act(async () => first.resolve(answer({ id: 101 })));

  expect(result.current.order).toEqual({ id: 102 });
  expect(result.current.loading).toBe(false);
});`,
        notes: [
          'Nothing in this test waits for a number of milliseconds. The answers arrive exactly when the test says so, on every machine.',
          'The fake `fetch` ignores the signal and delivers the late answer anyway. That is deliberate: it tests the check after `res.json()`, not only the cancelling.',
          'Remove `if (!signal.aborted)` in front of `setOrder`, and the test must fail. If it does not, it is testing something else.',
          'Add a second test in which 102 has not answered yet, and check that `loading` is still `true` after 101 has ended. That one covers `finally`.'
        ] }
    ],
    demos: [
      {
        title: 'Two clicks, two answers',
        intro: 'This clicks order 101 and then order 102 for you, with real timers and a real AbortController. Order 101 takes 900 milliseconds and order 102 takes 500. Choose the code and press Run.',
        markup: `<div class="demo-controls"><label>Version of the code <select class="fr-mode"><option value="none">no protection</option><option value="ignore">ignore flag</option><option value="abort">abort, but finally has no check</option><option value="full">abort, with all checks</option></select></label><button type="button" class="fr-run">Run</button></div>
          <div class="demo-stage"><p>Address: <strong class="fr-url"></strong></p><p>Panel: <strong class="fr-panel"></strong></p><p>Loading message: <strong class="fr-load"></strong></p><ol class="fr-log"></ol></div><p class="demo-readout fr-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          let run = 0;
          // Stands in for a request: answers after ms, or rejects as soon as the signal is cancelled.
          const request = (id, ms, signal) => new Promise((resolve, reject) => {
            const timer = setTimeout(() => resolve({ id }), ms);
            if (signal) signal.addEventListener('abort', () => { clearTimeout(timer); reject(new DOMException('cancelled', 'AbortError')); });
          });
          function start() {
            const mine = ++run, mode = $('.fr-mode').value, t0 = performance.now(), log = [];
            let order = null, loading = false, id = null, gap = false;
            const live = () => mine === run;
            const show = () => { if (!live()) return; G.put($('.fr-url'), '/orders/' + id); G.put($('.fr-panel'), order ? 'order ' + order.id : 'empty'); G.put($('.fr-load'), loading ? 'shown' : 'hidden'); G.put($('.fr-log'), log.map(l => G.el('li', {}, l))); };
            const say = text => { log.push(Math.round((performance.now() - t0) / 100) * 100 + ' ms: ' + text); show(); };
            function effect(orderId, ms) {
              let ignore = false;
              const controller = new AbortController(), aborts = mode === 'abort' || mode === 'full';
              id = orderId; order = null; loading = true; say('click ' + orderId + ', the request starts');
              const work = (async () => {
                try {
                  const data = await request(orderId, ms, aborts ? controller.signal : null);
                  if (ignore) { say('answer ' + orderId + ' arrives and is ignored'); return; }
                  order = data; say('answer ' + orderId + ' is shown');
                } catch (e) { say('request ' + orderId + ' was cancelled'); }
                finally {
                  const stop = mode === 'none' || mode === 'abort' || (mode === 'ignore' ? !ignore : !controller.signal.aborted);
                  if (stop && loading) { loading = false; if (id !== orderId && !order) gap = true; say('finally of ' + orderId + ' hides the loading message'); }
                }
              })();
              return { work, cleanup: () => { if (mode === 'ignore') ignore = true; if (aborts) controller.abort(); } };
            }
            $('.fr-run').disabled = true; $('.fr-mode').disabled = true; G.put($('.fr-read'), 'Running…');
            const one = effect(101, 900);
            setTimeout(async () => {
              one.cleanup(); const two = effect(102, 500);
              await Promise.all([one.work, two.work, new Promise(r => setTimeout(r, 750))]);
              if (!live()) return;
              $('.fr-run').disabled = false; $('.fr-mode').disabled = false;
              G.put($('.fr-read'), order.id !== id ? 'Bug: the address says 102, and the panel shows order ' + order.id + '.' : gap ? 'The order is right, but for a while the page was empty without a loading message.' : 'Correct: order 102 is shown, and the loading message was there for as long as it was needed.');
            }, 200);
          }
          $('.fr-run').addEventListener('click', start);
          G.put($('.fr-url'), '/orders'); G.put($('.fr-panel'), 'empty'); G.put($('.fr-load'), 'hidden'); G.put($('.fr-read'), 'Press Run and watch the panel until both answers are there.');
        },
        read: 'The third version is the interesting one. The final result is right, so a quick test passes, and yet the user sees an empty panel in between.'
      },
      {
        title: 'What does cancelling do at this moment?',
        intro: 'A request has two waiting times: for the answer, and for its body. Choose when the cancelling happens, and see which blocks of the code run.',
        markup: `<div class="demo-controls"><label>Status <select class="fa-status"><option value="200">200</option><option value="404">404</option></select></label><label>Cancel <select class="fa-when"><option value="never">never</option><option value="first">while waiting for the answer</option><option value="body">while reading the body</option><option value="after">after everything is finished</option></select></label></div>
          <div class="demo-stage"><ol class="fa-log"></ol></div><p class="demo-readout fa-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          let turn = 0;
          async function run() {
            const mine = ++turn, log = [], c = new AbortController(), when = $('.fa-when').value, status = Number($('.fa-status').value);
            const stage = name => { if (when === name) { c.abort(); log.push('cleanup calls abort()'); } if (c.signal.aborted) throw new DOMException('cancelled', 'AbortError'); return Promise.resolve(); };
            let shown = 'nothing';
            try {
              log.push('await fetch'); await stage('first');
              log.push('the answer has status ' + status);
              if (status !== 200) throw new Error('HTTP ' + status);
              log.push('await res.json()'); await stage('body');
              log.push('setOrder'); shown = 'the order';
            } catch (e) {
              log.push('catch: ' + (e.name === 'AbortError' ? 'AbortError, and the check keeps it quiet' : e.message + ', setError'));
              if (!c.signal.aborted) shown = 'an error message';
            } finally { log.push('finally: ' + (c.signal.aborted ? 'the check skips setLoading' : 'setLoading(false)')); }
            if (when === 'after') { c.abort(); log.push('cleanup calls abort(), and nothing happens'); }
            if (mine !== turn) return;
            G.put($('.fa-log'), log.map(l => G.el('li', {}, l)));
            G.put($('.fa-read'), 'The user sees ' + shown + ' from this run.' + (status === 404 && !c.signal.aborted ? ' fetch did not reject for the 404. The error comes from the test of res.ok.' : when === 'after' ? ' Cancelling a finished request is harmless.' : ''));
          }
          ['.fa-status', '.fa-when'].forEach(s => $(s).addEventListener('change', run)); run();
        },
        read: 'Try 404 together with "while reading the body". The error is thrown before the body is read, so the cancelling never gets its turn.'
      }
    ],
    mistakes: [
      { wrong: 'Requests are answered in the order in which they were sent.', right: 'Each one takes its own way through networks, caches and databases. The second answer can easily be the first to arrive.' },
      { wrong: 'With a debounce the race is gone.', right: 'A debounce sends fewer requests. Two that are sent can still overlap, so you need the check as well.' },
      { wrong: 'After `abort()`, the rest of the function does not run.', right: '`await` throws, and then `catch` and `finally` run as usual. Both need the check.' },
      { wrong: '`fetch` throws for a 404, so `catch` will handle it.', right: 'It is fulfilled with `res.ok` set to `false`. Test it, and throw an error yourself.' },
      { wrong: 'One `isCancelled` ref for the component is enough.', right: 'The new run would reset it while the old one is still waiting. Each run needs its own variable or controller.' },
      { wrong: 'Aborting a request undoes it.', right: 'The browser stops waiting, but the server may already have done the work. Never rely on it for writes.' },
      { wrong: 'I clicked quickly and it was right, so the bug is fixed.', right: 'Write a test in which the old answer arrives last, and see it fail without the repair. In production, record a warning whenever the id of the data differs from the id in the address.' }
    ],
    say: [
      'Clicking 101 starts a request, and clicking 102 starts another. If the answer for 101 takes longer, it arrives last and calls `setOrder`, so the page shows 101 under the address of 102. Both requests worked. What is missing is the question whether the answer is still wanted.',
      'Each run of the effect needs its own marker. With `let ignore = false`, the cleanup sets it to true, and I check it before every setter. With AbortController, I pass the signal to fetch and call `abort` in the cleanup, which also stops the download. A cancelled request is not an error, so I show nothing.',
      'The loading flag needs the same check. The `finally` of the cancelled request runs after the new request has started. Without the check it hides the loading message too early. I also test `res.ok`, because fetch does not reject for a 404.',
      'In a real project I would use a query library. It stores each answer under a key such as order and id, so a late answer goes into its own entry and cannot appear on the wrong page. And I would write a test with two promises that I resolve in the wrong order.'
    ],
    follow: [
      ['When is the `ignore` flag better than `AbortController`?', 'When the code I call does not accept a signal, such as an older SDK, or when I want the answer to finish so that it can be stored. The flag is also a little simpler, because no special error appears. `AbortController` is better for large answers and for searches with many requests. In doubt I use the controller and check `signal.aborted`, which does both jobs.'],
      ['How do you handle the race in a click handler, where there is no cleanup?', 'I keep a controller in a ref. The handler cancels the previous one, creates a new one, and checks its own signal after each `await`. A counter works too: I remember its value at the start and compare it later. Both need an extra cleanup when the component is removed. If the click changes an id, I would rather change state and let the normal loading do the rest.'],
      ['The API is quick. Is this worth the effort?', 'The cost is a few lines, or a library that the project probably needs anyway. The risk depends on the page. Beside a Refund button I would never leave it open, because slow answers do occur, on a train or during an incident. For a decorative list I would still use the shared hook, simply because it is the easiest way to write it.'],
      ['Would React Suspense with `use` solve the race?', 'It avoids it, because a component reads the promise it was given for the current id, and an old promise belongs to an old render. The promise has to come from a stable place, such as a loader or a cache. If I create it during rendering in a client component, a new one is made in each render. So in practice I would use it through a framework.'],
      ['How would you find such bugs in production?', 'They cause no exception, so error reports stay empty. I would compare the id in the data with the id in the address when the panel is drawn, and send a small report if they differ. That costs almost nothing. It tells me how often it happens, but not every user who was affected before, so I would also look at refunds that were reversed soon afterwards.']
    ],
    quiz: [
      ['A search sends "la" and then "lamp". The answer for "la" arrives last, and there is no check. What does the user see?', 'The results for "la" under the text "lamp". It is the same race as with the orders.'],
      ['An effect creates `const controller = new AbortController()` at the top of the component, **outside** the effect. What goes wrong in development?', 'Under StrictMode, setup, cleanup and setup belong to the same render, so the second setup receives a controller that is already aborted, and the request is cancelled at once. The same happens with one controller kept in a ref. A controller cannot be used again, so create it inside the effect.'],
      ['The catch block is `if (err.name !== "AbortError") setError(err)`. Request 101 is cancelled at the moment when its server answers with a 500. What can happen?', 'The error may be "HTTP 500" and not an `AbortError`, so an error for 101 appears on the page of 102. Checking `signal.aborted` covers this case.'],
      ['The query key is `["orders"]`, and the function reads `status` from a filter. The user changes the filter. What happens?', 'The library sees the same key and shows the stored answer of the old filter. The key must contain the filter: `["orders", { status }]`.'],
      ['A test resolves 101 first and then 102, and it passes. What does it prove?', 'Nothing about the race, because this order works without any protection. Resolve 102 first and 101 last.'],
      ['An autosave cancels the previous save before it sends the next one. Can the server still end up with the older text?', 'Yes. The older request may already have reached the server and be processed later. Send a version number, or wait for one save before starting the next.'],
      ['The page shows "Order not found" for half a second after a quick second click. The final result is right. Where do you look?', 'In `finally`. The cancelled run has set `loading` to `false` while `order` was still empty. Add the check there.']
    ],
    takeaways: [
      'Answers can arrive in a different order from the requests, so "the last answer" is not "the right answer".',
      'Give each effect run its own `ignore` flag or `AbortController`, and use it in the cleanup.',
      'Check before every setter that follows an `await`, including those in `catch` and `finally`.',
      'A cancelled request ends with an `AbortError`, which should be silent.',
      '`fetch` does not reject for a 404 or a 500, so test `res.ok`.',
      'A query library stores each answer under a key, so a late one cannot appear on the wrong page.',
      'Test with promises that you settle yourself, and let the old answer arrive last.',
      'Cancelling in the browser does not undo work on the server.'
    ],
    related: ['useeffect-deps-cleanup', 'custom-hooks-debounce-fetch', 'tanstack-query-mfe', 'cancellation-abort-backpressure', 'strictmode-double-effects'],
    staff: [
      'Rank these bugs by the action beside the data: payments, permissions and deletion come first.',
      'Send the displayed id and version with each action, and let the server refuse if they no longer fit.',
      'Use deferred promises instead of timers in race tests, and see the test fail once without the repair.',
      'Look for the same pattern in handlers, autosave and route loaders, where no cleanup runs for you.'
    ],
    sources: [
      ['React Docs: useEffect, fetching data', 'https://react.dev/reference/react/useEffect#fetching-data-with-effects'],
      ['MDN: AbortController', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController'],
      ['MDN: fetch()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch'],
      ['TanStack Query: Query Cancellation', 'https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation']
    ],
    portal: {
      good: [
        'Each effect run gets its own `ignore` flag or `AbortController`. Cleanup uses it, and every setter after an `await` checks it.',
        'Check in `catch` and `finally` too, test `res.ok`, and prefer a query library that stores answers by key.'
      ],
      code: { lang: 'jsx', tags: ['react', 'async', 'hooks'], src: "finally {\n  if (!signal.aborted) setLoading(false); // a cancelled run must not hide the new spinner\n}" }
    }
  });
})();
