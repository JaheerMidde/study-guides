(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const S = 'd-dim d-small';
  // One stepper frame: a question, up to three rows of numbers, and what is learnt.
  const fr = (question, rows, learnt, k = 'd-good') => `${T(360, 26, question, 'd-bold d-mid')}
    ${rows.map(([name, value, c], i) => B(110, 44 + i * 46, 500, 36, c, [value ? name + ': ' + value : name, 'd-text'])).join('')}${T(360, 208, learnt, k + ' d-mid')}`;

  registerGuide('frontend-observability', {
    schema: 2,
    id: 'frontend-observability', track: 'obs', order: 1, level: 'Easy',
    title: 'What observability means for a frontend: logs, errors, metrics and traces, and why users cannot tell you what broke',
    concepts: ['observability', 'monitoring', 'production'],
    verified: '2026-12-25',
    goal: 'A mountain observatory sells places at its star-watching evenings on the web. Since Tuesday some people cannot finish a booking. Only one of them writes, and the message says: "it does not work". By the end of this guide you will be able to say which data a page should send, how to catch errors in other people\'s browsers without collecting their personal data, how to tell that something is wrong from numbers alone, and how to go from a drop in those numbers to the cause and to proof that it is repaired.',
    question: ['What does observability mean for a frontend? Explain logs, errors, metrics and traces, and why users cannot tell you what broke.'],
    ask: [
      'How is **observability** different from **monitoring**?',
      'What are **logs**, **errors**, **metrics** and **traces**, and what is each good for?',
      'A user says "it does not work". How do you find out **why**?',
      'What would you watch **first** in a new app, and what must you **not** collect?'
    ],
    plain: 'Your code runs on other people\'s devices, where you cannot look. How do you find out what happens there?',
    expects: [
      'That you give a simple picture of each **signal** and connect them in one story.',
      'That you know what is special about **browsers**: you do not own them, and pages close.',
      'That you measure what **users** care about, such as finishing a booking.',
      'That you protect **personal data** from the start.',
      'That you finish an investigation with **proof** that the repair worked.'
    ],
    words: [
      ['Monitoring', 'Watching chosen numbers and warning when they are bad.'],
      ['Observability', 'Being able to ask new questions about what happened, from the data the system already sends.'],
      ['Signal', 'One kind of such data: logs, errors, metrics or traces.'],
      ['Event', 'One record that something happened, with a time and some facts.'],
      ['Release', 'One version of your app that went live, with a name such as `2026.12.3`.'],
      ['Stack trace', 'The list of functions that were running when an error happened.'],
      ['Source map', 'A file that translates positions in the built code back to your own source.'],
      ['Breadcrumbs', 'The last few things that happened before an error.'],
      ['Sampling', 'Keeping only a share of the data.'],
      ['Percentile', 'At the 75th percentile, 75 of 100 visits are this good or better.'],
      ['Service level objective (SLO)', 'A target such as "99% of bookings succeed, counted over 28 days".'],
      ['Error budget', 'The share that may fail before the target is broken.'],
      ['Trace', 'The path of one action through several programs, with the time each part took.'],
      ['Collector', 'Your server that receives the events.']
    ],
    prereqs: [['dom-events', 'how a page hears about what happens'], ['performance-basics', 'what LCP, INP and CLS mean, and the 75th percentile'], ['async-js', 'promises and `fetch`, where many errors hide']],
    analogy: {
      title: 'the night the telescope would not turn',
      paras: [
        'At the observatory on the ridge, a visitor says at the door: "your telescope did not work". The staff cannot do much with that. Which telescope? At what time? Turning, or showing a picture? So the observatory keeps a **logbook** for each dome, counts how many guests saw Saturn, and can follow one command from the keyboard to the motor.',
        'The booking page needs the same. Tove writes "it does not work" and nothing more. Others with the same trouble just leave. The page itself has to say **what** happened, **where** in the booking, **which version** was running and **on what kind of device**, and it has to say it without telling who Tove is.'
      ]
    },
    figures: [
      {
        id: 'signals', viewBox: '0 0 720 250', title: 'Four signals about one broken booking',
        desc: 'Four boxes. A log or event: Confirm was pressed at the confirm step. An error: TypeError, Object.groupBy is not a function, in booking.js line 8. A metric: booking success fell from 99.5 to 91 percent. A trace: the click has a trace id, and no request to the server belongs to it.',
        caption: 'The **metric** says that something is wrong, the **error** says what, the **events** say where, and the **trace** says how far the action got.',
        svg: `${[['event (log)', 'confirm step: Confirm pressed', 'where in the story', 'f-blue'], ['error', 'TypeError: Object.groupBy', 'what broke', 'f-red'], ['metric', 'success 99.5% → 91%', 'that it matters', 'f-yellow'], ['trace', 'no request reached the server', 'how far it got', 'f-purple']].map(([a, b, c, k], i) => { const x = 12 + (i % 2) * 354, y = 12 + Math.floor(i / 2) * 120; return B(x, y, 342, 104, k, [a, 'd-bold'], [b, 'd-small'], [c, S]); }).join('')}`
      },
      {
        id: 'funnel', viewBox: '0 0 720 250', title: 'One day of bookings, to scale',
        desc: 'Bars drawn to scale for one day after the release: 1,000 visits reach the choice of an evening, 700 choose seats, 500 fill in their details, 400 press Confirm and 364 are booked, which is 91 percent of 400. Before the release about 398 of 400 were booked.',
        caption: 'People drop out at every step for good reasons. The last step is different: **36 of 400** pressed Confirm and got nothing.',
        svg: `${[['evening chosen', 1000, 'f-blue'], ['seats chosen', 700, 'f-blue'], ['details filled', 500, 'f-blue'], ['Confirm pressed', 400, 'f-blue'], ['booked', 364, 'f-green']].map(([n, v, c], i) => `${T(12, 36 + i * 42, n, 'd-bold')}${R(170, 20 + i * 42, v / 2, 24, c)}${T((i === 4 ? 198 : 178) + v / 2, 36 + i * 42, v.toLocaleString('en-GB'), 'd-text')}`).join('')}${R(352, 188, 18, 24, 'f-red')}${T(440, 204, '36 failed', 'd-bad')}${T(360, 240, 'story numbers for one day', 'd-faint d-small d-mid')}`
      },
      {
        id: 'catch', viewBox: '0 0 720 270', title: 'What a global handler hears, and what it does not',
        desc: 'Left, heard: an error thrown in a script or click handler, a rejected promise that nobody handles, a script or image that did not load when you listen in the capture phase, and an error in a script from another origin, but only as the words Script error. Right, not heard: an error you caught, a console.error call, a server answer with status 500, and a button that simply does nothing.',
        caption: 'Silence does not mean health. The right column needs **your own** event, sent where the problem is noticed.',
        svg: `${T(180, 24, 'heard', 'd-good d-mid')}${T(540, 24, 'not heard', 'd-bad d-mid')}${['thrown in a handler', 'unhandled rejection', 'file failed (capture)', 'other origin: "Script error."'].map((s, i) => B(20, 40 + i * 54, 320, 42, i === 3 ? 'f-yellow' : 'f-green', [s, 'd-small'])).join('')}${['error you caught', 'console.error', 'server answered 500', 'button does nothing'].map((s, i) => B(380, 40 + i * 54, 320, 42, 'f-red', [s, 'd-small'])).join('')}`
      },
      {
        id: 'trace', viewBox: '0 0 720 240', title: 'One click, followed from the page to the database',
        desc: 'Two traces on the same time scale from 0 to 400 milliseconds. A good booking: the click span lasts 320 milliseconds, the request 280, the server 190 and the database 90, all with the same trace id. A failed booking: a click span of 5 milliseconds and nothing else, because the error happened before the request.',
        caption: 'A trace that **stops early** is a finding too: the fault is in the browser, not on the server.',
        svg: `${T(12, 24, 'a good booking (times are story values)', 'd-good')}${[['click', 0, 320, 'f-blue'], ['request', 20, 280, 'f-cyan'], ['server', 60, 190, 'f-purple'], ['database', 110, 90, 'f-orange']].map(([n, at, len, c], i) => `${T(12, 48 + i * 26, n, S)}${R(100 + at * 1.5, 34 + i * 26, len * 1.5, 18, c)}${T(108 + (at + len) * 1.5, 48 + i * 26, len + ' ms', S)}`).join('')}
          ${L('M12 146 H708', ' d-dash')}${T(12, 172, 'a failed booking', 'd-bad')}${T(12, 200, 'click', S)}${R(100, 186, 8, 18, 'f-red')}${T(116, 200, '5 ms, then the TypeError. No request, no server span.', 'd-bad d-small')}`
      },
      {
        id: 'budget', viewBox: '0 0 720 222', title: 'The error budget, spent in three days',
        desc: 'The budget is 112 failed bookings in 28 days, one percent of 11,200. Before the release about 2 bookings failed each day, so 28 days would use 56 of the 112. After the release 36 fail each day and the whole budget is gone in about 3 days.',
        caption: 'At **9%** failing instead of the allowed 1%, the budget burns **nine times** too fast.',
        svg: `${T(12, 24, 'budget: 112 failures in 28 days', 'd-bold')}${T(12, 62, 'normal', S)}${R(100, 46, 280, 24, 'f-green')}${R(380, 46, 280, 24, 'f-none d-dash')}${T(100, 90, '2 a day × 28 = 56 used', 'd-good d-small')}
          ${T(12, 132, 'after', S)}${[0, 1, 2].map(i => R(100 + i * 180, 116, 180, 24, 'f-red')).join('')}${R(640, 116, 20, 24, 'f-red')}${[1, 2, 3].map(d => T(10 + d * 180, 160, 'day ' + d, 'd-dim d-small d-mid')).join('')}${T(100, 190, '36 a day: all 112 gone in 3.1 days', 'd-bad')}`
      }
    ],
    steppers: [{
      id: 'hunt', viewBox: '0 0 720 224', title: 'From a number to the cause and back',
      desc: 'Seven frames of the investigation. The booking success rate drops. It is split by step and only Confirm is bad. Split by release, it starts with 2026.12.3. Split by browser, Safari 16 fails every time. The error group gives the message and the line. The fault is reproduced by removing the missing function. After the repair the rate returns.',
      svg: `<g class="step-frame" data-caption="Step 1: the alert. Booking success over the last 3 hours is under 95%. Nobody has complained yet.">${fr('Is it real?', [['before Tuesday', '99.5% booked', 'f-green'], ['now', '91% booked', 'f-red']], 'yes: many visits, a large drop', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 2: split by booking step. Evening, seats and details look as always. Only Confirm has changed.">${fr('Where does it happen?', [['choosing and details', 'unchanged', 'f-green'], ['Confirm', '36 of 400 fail', 'f-red']], 'look at the Confirm step only')}</g>
        <g class="step-frame" data-caption="Step 3: split by release. The old release books normally. The drop begins with 2026.12.3, which went out on Tuesday.">${fr('Since which version?', [['2026.12.2', 'normal', 'f-green'], ['2026.12.3', 'failing', 'f-red']], 'something in that release')}</g>
        <g class="step-frame" data-caption="Step 4: split by browser and version. Current browsers book. Safari 16 fails every single time. Tove uses an old tablet.">${fr('For whom?', [['current browsers', 'booked', 'f-green'], ['Safari 16', '0 booked', 'f-red']], 'a missing feature is now likely')}</g>
        <g class="step-frame" data-caption="Step 5: the error group for those visits says TypeError, Object.groupBy is not a function. The private source map points to line 8 of booking.js.">${fr('What exactly?', [['message', 'Object.groupBy is not a function', 'f-red'], ['where', 'booking.js line 8', 'f-yellow'], ['before it', 'pressed Confirm', 'f-grey']], 'Safari has Object.groupBy from 17.4')}</g>
        <g class="step-frame" data-caption="Step 6: reproduce it. In a test browser the function is deleted before the page loads. Confirm does nothing and the same error arrives.">${fr('Can we see it ourselves?', [['delete Object.groupBy', '', 'f-grey'], ['press Confirm', 'nothing happens', 'f-red']], 'cause confirmed, now repair it')}</g>
        <g class="step-frame" data-caption="Step 7: release 2026.12.4 writes the summary without that function. In the test all visits book, and in the numbers the rate goes back.">${fr('Is it repaired?', [['release 2026.12.4', 'booked on old and new', 'f-green'], ['error group', 'no new events', 'f-green']], 'proof, then close, then add a test')}</g>`
    }],
    bigPicture: [
      'On your own server you can log in and look. A frontend runs on thousands of devices that you do not own: old tablets, slow phones, weak networks, browser extensions that change the page, blockers that remove scripts. Several versions of your app are open at once, because tabs stay open for days. And a page can be closed at any moment.',
      'So you cannot wait for people to tell you. Most leave without a word, and those who write seldom know what the browser saw.',
      '**Monitoring** watches questions you thought of before: "is the booking rate below 95%?". **Observability** means that you can also ask questions you did not expect, such as "is it only old tablets?", because each event carries enough facts to sort by.',
      { figure: 'signals' }
    ],
    stepsIntro: ['The site is `arnika.example`, the booking page of the observatory on Arnika ridge: choose an evening, choose seats, give your details, press Confirm. A small reporter and a small collector, both shown below, were run against it in headless Chrome. Daily numbers are story values.'],
    steps: [
      {
        title: 'decide what one good event contains',
        body: [
          'Everything else is built from events, so their shape matters most. A good event says what happened, and carries the facts you will later want to **sort by**.',
          { table: { title: 'One event from the booking page', head: ['Field', 'Example', 'Why'], rows: [['`release`', '`2026.12.3`', 'did it start with a new version?'], ['`route`, `step`', '`/book`, `confirm`', 'where in the task?'], ['`browser`', '`Safari 16.6`, added by the collector', 'who is affected?'], ['`visit`', 'a random id for this page view', 'count visits, not events'], ['`trace`', '32 hexadecimal characters', 'join with server records'], ['`crumbs`', '`pressed Confirm`', 'what happened just before?']] } },
          'What is **not** there matters as much. No name, no e-mail address, no card number, no text the visitor typed. Addresses lose their query part, which often carries such data, and messages are cleaned in the browser, before anything is sent. A filter cannot catch everything, so put in as little as possible.'
        ]
      },
      {
        title: 'catch errors, and know what you miss',
        body: [
          'Two window events cover most of it. `error` fires when an exception reaches the top, and `unhandledrejection` when a promise fails and nobody handles it. An `async` click handler that throws ends in the second.',
          'A script or image that fails to load also fires `error`, but on the element, and it does not bubble. Listen in the **capture** phase, with `true` as the third argument, or you never hear of a blocked script.',
          { figure: 'catch' },
          'For a script from **another origin**, the browser hides the details: the test got only `Script error.`, with line 0 and no file. To get them, the script tag needs `crossorigin="anonymous"` **and** the other server must send `Access-Control-Allow-Origin`. With the attribute but without the header, the script did not run at all.',
          'Frameworks add their own layer. A React **error boundary** catches errors while drawing, and not those in event handlers or asynchronous code. The guide on error boundaries and Suspense explains this.',
          'The quiet failures need your own events. `fetch` does not reject for a 500, so check `response.ok`.'
        ]
      },
      {
        title: 'send it while the page is still alive',
        body: [
          'Events are collected and sent in **batches**, to spare the battery and the network. The last moment you can rely on is when the page becomes hidden, so send on `visibilitychange`. Do not wait for `unload`: on phones it often never comes.',
          '`navigator.sendBeacon` hands the data to the browser, which sends it even if the tab closes. It returns `false` if it cannot take it. In Chrome 159 it accepted 65,536 bytes and refused 65,537, and the space was shared with other `keepalive` requests still in flight. So keep batches small, and keep the events if the answer is `false`. `fetch` with `keepalive: true` does the same job with headers.',
          'An error is sent **at once**, since the next moment the page may be gone.',
          'When traffic grows, **sampling** saves money. The observatory has 3,000 visits a day. It keeps every error and every booking step, and only 10% of speed measurements, which is 300 a day. Never sample errors blindly: a fault that hits 3 visits a day would be missed completely on about 73 days in 100 with a 10% sample, because 0.9 × 0.9 × 0.9 = 0.73. Choose by **visit**, so that a kept visit is whole, and multiply counts back up.'
        ]
      },
      {
        title: 'turn events into something you can read',
        body: [
          'A thousand copies of one error should be **one** line with a count. The collector makes a fingerprint from the name, the message without its numbers and the file, and groups by it.',
          'Built code is minified, so a stack says `booking.js:1:1400`. A **source map** turns this back into your own line. The build writes the map as a separate file, without a comment that points to it, and you give it to the collector only. A map on the public site shows your source to everybody. Keep the maps of **every** release that may still be open.',
          '**Breadcrumbs** are a short list of recent actions, at most 20 here. Make them from your own code, not from everything typed or clicked.'
        ]
      },
      {
        title: 'measure what users care about',
        body: [
          'An error count alone can mislead. It rises with more visitors, and a broken button may produce no error at all. Start with the **task**: of all visits that pressed Confirm, how many were booked?',
          { figure: 'funnel' },
          'Next to it, watch the three Core Web Vitals at the **75th percentile**, for phones and computers separately: LCP up to 2.5 s, INP up to 200 ms and CLS up to 0.1 count as good. Layout shifts are reported only by Chromium browsers, so say which visitors a number covers.',
          'Turn the task into an **SLO**: 99% of booking attempts succeed, over 28 days. With 400 attempts a day that is 11,200, and 1% of them, **112**, may fail. That is the error budget.',
          { figure: 'budget' },
          'This also gives you sensible **alerts**. Warn on **symptoms** that users feel, not on every error: here, under 95% success over 3 hours with at least 30 attempts. The minimum stops one unlucky visitor at night from waking somebody. Every alert should name what to look at first.'
        ]
      },
      {
        title: 'follow one action across the server',
        body: [
          'A **trace** joins the records of several programs. The page makes a random id, and sends it with the request in a header that the W3C has standardised, `traceparent`: a version, a trace id of 32 hexadecimal characters, a parent id of 16, and flags, joined by dashes. A real one from the test: `00-9042322975908c56d88ed95f26503eb3-9171326569ee4edb-01`.',
          'The server writes the same trace id into its own records, and passes it on to the database layer. Now one search shows the whole path.',
          { figure: 'trace' },
          'A request to another origin needs that server to allow the header in its CORS answer. Do not send your trace header to third parties.',
          '**OpenTelemetry** is an open standard with libraries for logs, metrics and traces. It is mature on many servers. For browsers, its own documentation warns that client instrumentation is **experimental and mostly unspecified**. Using its trace format is safe; check the state of the browser library before you depend on it.'
        ]
      },
      {
        title: 'investigate, repair and prove it',
        body: [
          { stepper: 'hunt' },
          'The order matters: first **how big** and **since when**, then **who**, and only then the line of code. Splitting by release, browser and step costs minutes and removes most guesses.',
          'In the lab the reporter ran in 100 visits, 8 of them imitating Safari 16.6 by changing the user agent and deleting `Object.groupBy`. The collector showed 92 of 100 booked, all 8 failures in Safari, and one error group with 8 events. With the repaired release, 100 of 100 booked.',
          'Then close the loop: write to Tove, add a test for the old browser, and add the rule to the build that would have caught it. If users are losing bookings right now, **roll back first** and study afterwards.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Session replay and consent' },
      'A **session replay** tool records what happens on the screen so that you can watch it later. It can show what no error does, such as a button hidden behind a banner. It can also record names, addresses and health facts. If you use one, mask all text and inputs by default, sample it, limit who may watch, delete it soon and name it in your privacy notice.',
      'In the EU and many other places, rules on personal data and on storing things on a device apply to monitoring too. An IP address can be personal data. Whether you need consent depends on what you collect and why, so decide it with the person responsible for data protection, before release.',
      { h3: 'What to set up first in a new app' },
      { ordered: ['Errors with release and source maps.', 'The success rate of the most important task.', 'Core Web Vitals from real visits.', 'One alert on that success rate, with an owner.', 'Traces, when you have a server part to follow.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: connect data to decisions, control cost and privacy as design limits, make releases safe, and give every signal an owner.',
    staffPoints: [
      { title: 'Let the budget decide', body: [
        'An SLO is useful when something follows from it. While budget is left, the team ships. When it is spent, repairs come before features. Agree on this **before** the bad week, with the people who sell the evenings.',
        'Choose the target from what users need. 100% is the wrong goal: it cannot be reached on devices and networks you do not control, and it forbids all change.'
      ] },
      { title: 'Cost and privacy are design limits', body: [
        'Each new field is money to store and a risk to hold. A field with endless different values, such as a full address, also makes metric systems expensive. Set a list of allowed fields, a retention time and a sampling rule, and test the cleaning code like any other.',
        { callout: { kind: 'staff', paras: ['I would ask of each field: which question does it answer, and what happens if this database leaks?'] } }
      ] },
      { title: 'Watch releases, not only the site', body: [
        'Most new faults arrive with a change. Release to a small share first, compare that share with the rest on the same hours, and stop automatically if success falls. A feature flag that switches off the new part is faster than a new build.'
      ] },
      { title: 'Monitor the monitoring', body: [
        'A reporter can break, be blocked by an extension or be removed in a refactor. A sudden **silence** looks like perfect health. Watch the number of events per visit, keep a test that triggers an error on purpose, and make sure that the reporter itself never throws.'
      ] }
    ],
    walks: [
      { label: 'app/reporter.js: the whole browser side', lang: 'js', code: `// reporter.js: collects a few events and sends them when the page is hidden
const LIMIT = 60_000; // bytes per request, below the 64 KiB of sendBeacon

export function clean(text) {
  return String(text ?? '')
    .replace(/[^\\s@/]+@[^\\s@/]+\\.[a-z]{2,}/gi, '[email]')
    .replace(/\\d{6,}/g, '[number]')
    .replace(/[?#][^\\s:)]*/g, '') // query strings and fragments
    .slice(0, 2000);
}

export function createReporter({ url, release }) {
  const queue = [], crumbs = [];
  let route = '', step = '', trace = '';
  const visit = crypto.randomUUID(); // one page view, not stored anywhere

  function send(type, data = {}) {
    queue.push({ type, time: Date.now(), release, visit, route, step, trace, ...data });
    if (queue.length >= 20) flush();
  }

  function fail(kind, error) {
    send('error', {
      kind,
      message: clean(error?.message ?? error),
      name: error?.name ?? 'Error',
      stack: clean(error?.stack),
      crumbs: [...crumbs]
    });
    flush(); // an error may be the last thing this page does
  }

  function flush() {
    while (queue.length) {
      let n = queue.length, body = JSON.stringify(queue);
      while (n > 1 && new Blob([body]).size > LIMIT) body = JSON.stringify(queue.slice(0, n = Math.ceil(n / 2)));
      if (!navigator.sendBeacon(url, body)) return; // keep the events for the next try
      queue.splice(0, n);
    }
  }

  addEventListener('error', event => {
    const target = event.target;
    if (target && target !== window) // a file that did not load
      send('error', { kind: 'resource', message: clean(target.src || target.href), name: target.tagName });
    else fail('error', event.error ?? { message: event.message });
  }, true); // capture: resource errors do not bubble
  addEventListener('unhandledrejection', event => fail('rejection', event.reason));
  addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });

  return {
    send, fail, flush,
    crumb(text) { crumbs.push(clean(text)); if (crumbs.length > 20) crumbs.shift(); },
    at(newRoute, newStep) { route = newRoute; step = newStep; send('step'); },
    startTrace() {
      const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
      trace = hex(16);
      return \`00-\${trace}-\${hex(8)}-01\`; // the W3C traceparent header
    }
  };
}`,
        notes: [
          '`clean` removes e-mail addresses, long numbers and query strings. It is a safety net and not a promise.',
          '`flush` splits a large batch until it fits, and keeps the events if `sendBeacon` says no.',
          'The `visit` id lives only in memory. It connects the events of one page view and is gone after it.',
          'A real product also needs a limit on repeated errors, or one loop can send thousands.'
        ] },
      { label: 'app/booking.js: the release with the fault', lang: 'js', code: `// booking.js: the last step of the booking
import { createReporter } from './reporter.js';

const report = createReporter({ url: '/events', release: RELEASE });
report.at('/book', 'details');

const seats = [{ type: 'adult' }, { type: 'adult' }, { type: 'child' }];
const summary = () => Object.entries(Object.groupBy(seats, s => s.type))
  .map(([type, list]) => \`\${list.length} x \${type}\`).join(', ');

document.querySelector('#confirm').addEventListener('click', async () => {
  report.crumb('pressed Confirm');
  const traceparent = report.startTrace();
  report.at('/book', 'confirm');
  const text = summary();
  const response = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'content-type': 'application/json', traceparent },
    body: JSON.stringify({ evening: '2027-01-09', seats })
  });
  report.crumb(\`POST /api/bookings \${response.status}\`);
  if (!response.ok) return report.fail('http', new Error(\`booking answered \${response.status}\`));
  report.send('booked');
  document.querySelector('#result').textContent = \`Booked: \${text}\`;
});`,
        notes: [
          '`Object.groupBy` does not exist in Safari before 17.4. The call throws inside an `async` handler, so the visitor sees **nothing** and the reporter hears an unhandled rejection.',
          '`RELEASE` is filled in by the build, here with `--define:RELEASE=\'"2026.12.3"\'`.',
          'The repaired release builds the same summary with `[\'adult\', \'child\'].map(…)` and `filter`.',
          'The page should also say something when booking fails: an error that is only reported helps you and not the visitor.'
        ] },
      { label: 'collector.mjs: receive, translate, group, count', lang: 'js', code: `// collector.mjs: takes events, groups errors, counts bookings
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { SourceMap } from 'node:module';

export function browserOf(ua = '') {
  const m = ua.match(/(Firefox|Edg|Chrome)\\/(\\d+)/) ?? ua.match(/(Version)\\/(\\d+\\.\\d+).*Safari/);
  return m ? \`\${m[1] === 'Version' ? 'Safari' : m[1]} \${m[2]}\` : 'other';
}

// turn "booking.js:1:2345" back into the line in your own source
export function original(stack, maps) {
  return String(stack).replace(/https?:\\/\\/[^\\s)]*\\/([\\w.-]+\\.js):(\\d+):(\\d+)/g, (all, file, line, column) => {
    const entry = maps[file]?.findEntry(Number(line) - 1, Number(column) - 1);
    return entry?.originalSource
      ? \`\${entry.originalSource.split('/').pop()}:\${entry.originalLine + 1}:\${entry.originalColumn + 1}\`
      : all;
  });
}

export function fingerprint(event) {
  const message = event.message.replace(/\\d+/g, 'N');
  const frame = event.stack?.match(/([\\w.-]+\\.js):\\d+/)?.[1] ?? '';
  return \`\${event.name}|\${message}|\${frame}\`;
}

export function successRates(events, by) {
  const visits = new Map();
  for (const e of events) {
    const v = visits.get(e.visit) ?? {};
    v.key = e[by];
    if (e.type === 'step' && e.step === 'confirm') v.tried = true;
    if (e.type === 'booked') v.booked = true;
    visits.set(e.visit, v);
  }
  const rates = {};
  for (const v of visits.values()) {
    if (!v.tried) continue;
    const r = (rates[v.key] ??= { tried: 0, booked: 0 });
    r.tried++;
    if (v.booked) r.booked++;
  }
  return rates;
}

export function createCollector({ maps = {}, events = [] } = {}) {
  const server = createServer((req, res) => {
    if (req.method !== 'POST' || req.url !== '/events') return res.writeHead(404).end();
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 65_536) req.destroy(); // refuse floods
    });
    req.on('end', () => {
      try {
        for (const e of JSON.parse(body)) {
          if (typeof e.type !== 'string' || typeof e.visit !== 'string') continue;
          e.browser = browserOf(req.headers['user-agent']);
          if (e.stack) e.stack = original(e.stack, maps);
          events.push(e); // no IP address is stored
        }
        res.writeHead(204).end();
      } catch {
        res.writeHead(400).end();
      }
    });
  });
  return { server, events };
}

export const loadMap = path => new SourceMap(JSON.parse(readFileSync(path, 'utf8')));`,
        notes: [
          '`SourceMap` is built into Node. Function names stay minified, but file, line and column are yours again.',
          '`successRates` counts **visits** that reached Confirm, so a double click cannot improve the number.',
          'This collector stores events in memory and takes them from anybody. A real one needs storage, a rate limit and checks on every field, because these events are untrusted input.',
          'The browser name comes from the user agent. It is a rough guide, and some tablets call themselves computers.'
        ] },
      { label: 'collector.test.mjs: the tests', lang: 'js', code: `// collector.test.mjs: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { browserOf, fingerprint, successRates, createCollector } from './collector.mjs';
import { clean } from './app/reporter.js';

test('personal data does not leave the page', () => {
  assert.equal(clean('no seat for ana@example.org, card 4111111111111111'), 'no seat for [email], card [number]');
  assert.equal(clean('GET /book?email=a%40b.example failed'), 'GET /book failed');
});

test('the same fault gets the same group', () => {
  const e = n => ({ name: 'Error', message: \`no seat \${n}\`, stack: \`at x (booking.js:\${n}:1)\` });
  assert.equal(fingerprint(e(3)), fingerprint(e(8)));
});

test('success rate counts visits, not events', () => {
  const e = (visit, type, step) => ({ visit, type, step, release: 'r1' });
  const events = [e('a', 'step', 'confirm'), e('a', 'booked'), e('a', 'booked'), e('b', 'step', 'confirm'), e('c', 'step', 'details')];
  assert.deepEqual(successRates(events, 'release'), { r1: { tried: 2, booked: 1 } });
});

test('the collector stores events and names the browser', async t => {
  const { server, events } = createCollector();
  await new Promise(r => server.listen(0, r));
  t.after(() => server.close());
  const url = \`http://localhost:\${server.address().port}/events\`;
  const ok = await fetch(url, { method: 'POST', headers: { 'user-agent': 'Version/16.6 Safari/605' }, body: '[{"type":"booked","visit":"a"}]' });
  assert.equal(ok.status, 204);
  assert.equal(events[0].browser, 'Safari 16.6');
  assert.equal((await fetch(url, { method: 'POST', body: 'nonsense' })).status, 400);
  assert.equal(browserOf('x'), 'other');
});`,
        notes: [
          'The four tests pass with `node --test` on Node 26.',
          'The first one matters most: it fails if personal data starts to leave the page.',
          'The last one starts the collector on a free port and sends it a good and a bad request.'
        ] }
    ],
    demos: [
      {
        title: 'What would you hear?',
        intro: 'Break the booking page in different ways and see what a global error handler receives. The behaviour follows the tests in Chrome.',
        markup: `<div class="demo-controls"><label>Fault <select class="oh-kind"><option value="async">the async click handler throws</option><option value="caught">an error is caught and ignored</option><option value="http">the server answers 500</option><option value="image">a photo of a telescope does not load</option><option value="third">a script from another origin throws</option></select></label><label><input type="checkbox" class="oh-own"> add our own checks</label><button type="button" class="oh-run">Break it</button></div>
          <div class="demo-stage"><p class="oh-out"></p></div><p class="demo-readout oh-read" aria-live="polite"></p>`,
        css: '.oh-out{margin:0;white-space:pre-wrap;min-height:3em;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const kinds = {
            async: ['unhandledrejection: TypeError: Object.groupBy is not a function', null],
            caught: ['', 'own event: caught TypeError at step confirm'],
            http: ['', 'own event: booking answered 500'],
            image: ['error (capture phase): resource IMG', null],
            third: ['error: Script error.  (line 0, no file)', 'error: the full message, after crossorigin and the CORS header']
          };
          function run() {
            const k = $('.oh-kind').value, own = $('.oh-own').checked, [global, better] = kinds[k];
            const got = own && better ? better : global;
            G.put($('.oh-out'), got || '(nothing)');
            G.put($('.oh-read'), !got ? 'Silence. The global handlers never hear of this one.' : own && better ? 'Heard, because the code or the script tag was changed.' : k === 'third' ? 'Heard, but with no detail.' : 'Heard by a global handler.');
          }
          $('.oh-run').addEventListener('click', run);
          $('.oh-kind').addEventListener('change', () => { G.put($('.oh-out')); G.put($('.oh-read'), 'Press Break it.'); });
          G.put($('.oh-read'), 'Press Break it.');
        },
        read: 'Choose the caught error or the answer 500 without your own checks: nothing arrives, although the visitor has no booking. The missing photo is heard only because the listener is in the capture phase.'
      },
      {
        title: 'Cut the number until it speaks',
        intro: 'One day of Confirm presses, with story numbers. Split the success rate in three ways, then switch to the repaired release.',
        markup: `<div class="demo-controls"><label>Split by <select class="cu-by"><option value="none">nothing</option><option value="step">booking step</option><option value="browser">browser</option><option value="device">device type</option></select></label><label><input type="checkbox" class="cu-fix"> after release 2026.12.4</label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Group</th><th scope="col">Tried</th><th scope="col">Passed</th><th scope="col">Success</th></tr></thead><tbody class="cu-rows"></tbody></table></div><p class="demo-readout cu-read" aria-live="polite"></p>`,
        css: '.cu-rows .is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .cu-rows .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const data = {
            none: [['all Confirm presses', 400, 364, 398]],
            step: [['seats to details', 700, 500, 500], ['details to Confirm', 500, 400, 400], ['Confirm to booked', 400, 364, 398]],
            browser: [['current browsers', 366, 364, 364], ['Safari 16', 34, 0, 34]],
            device: [['phones', 240, 226, 239], ['tablets', 60, 39, 60], ['computers', 100, 99, 99]]
          };
          function draw() {
            const by = $('.cu-by').value, fixed = $('.cu-fix').checked;
            G.put($('.cu-rows'), data[by].map(([name, tried, before, after]) => {
              const passed = fixed ? after : before, pct = 100 * passed / tried;
              const bad = !fixed && (by === 'step' ? name.startsWith('Confirm') : pct < 95);
              return G.el('tr', {}, G.el('th', { scope: 'row' }, name), G.el('td', {}, String(tried)), G.el('td', {}, String(passed)), G.el('td', { class: bad ? 'is-bad' : null }, pct.toFixed(1) + '%'));
            }));
            const text = { none: 'One number: something is wrong, but not what.', step: 'Only the last step has changed. The others lose people as always.', browser: 'Every Safari 16 attempt fails. This is the lead.', device: 'Tablets look bad, but not all fail: the device type is only a hint of the real cause.' };
            G.put($('.cu-read'), fixed ? 'After the repair the groups are back to normal.' : text[by]);
          }
          $('.cu-by').addEventListener('change', draw); $('.cu-fix').addEventListener('change', draw);
          draw();
        },
        read: 'Split by device type first and then by browser. The device split points near the cause, and only the browser version explains all the new failures. Tick the box to see the proof: the same splits after the repair.'
      }
    ],
    mistakes: [
      { wrong: 'No errors in the console on my computer, so it works.', right: 'Your computer is one device. Collect errors from real visits, with release and browser.' },
      { wrong: 'Log everything, we can search later.', right: 'It costs money, hides the important lines and collects personal data. Choose the events and the fields.' },
      { wrong: 'An alert for every error keeps us safe.', right: 'People learn to ignore it. Alert on what users feel, such as failing bookings, with a minimum number of attempts.' },
      { wrong: 'The average load time is fine.', right: 'An average hides the slow group. Look at the 75th percentile, split by device.' },
      { wrong: 'Publish the source maps so that errors are readable.', right: 'Give them to the collector only, one set for each release.' },
      { wrong: 'The global handler catches everything.', right: 'Not caught errors, not server error answers, not a button that does nothing. Report those yourself.' },
      { wrong: 'The fix is deployed, so it is solved.', right: 'Old tabs still run the old release. Show the success rate and the error group after the release before you close it.' }
    ],
    say: [
      'Observability means that I can find out what happens in browsers I do not own, including questions I did not think of in advance. Monitoring is watching known numbers inside that.',
      'I use four signals. Events say what happened, errors say what broke and where in the code, metrics say how many are affected, and traces follow one action from the click to the database. Each carries the release, the route, the step and a trace id, and no personal data.',
      'In the browser I listen for errors and unhandled rejections, add my own events for quiet failures, send with sendBeacon when the page is hidden, and keep source maps private.',
      'When a number drops, I check how big and since when, split by release, browser and step, find the error group, reproduce, repair or roll back, and prove it with the same number.'
    ],
    follow: [
      ['What would you monitor first?', 'Errors with their release, and the success rate of the one task that matters, here booking. Then Core Web Vitals from real visits. I add traces when there is a server path to follow. The trade-off is that a small start misses some things, but a team reads it.'],
      ['Errors went up tenfold, but bookings are normal. What do you do?', 'I do not wake anybody, and I look the same day. I split by message and browser. It is often one extension or one noisy script. I filter it with a written rule, not by switching reporting off.'],
      ['Logs, metrics and traces: could one replace the others?', 'You can count log lines to get a metric, but it becomes costly, and sampling changes the counts. A metric is cheap and cannot tell you which line broke. A trace shows the path of one action but is usually sampled. They are linked by shared fields.'],
      ['How do you handle errors from old tabs?', 'Every event names its release, so I can separate them. I keep source maps for older releases, and can ask the page to reload when its version is too old, without throwing away what was typed.'],
      ['A user sends only a screenshot. What helps?', 'The time and the step narrow the search. A short code shown with the error message, the same one as in the event, finds the exact record. That is better than asking for their browser and history.']
    ],
    quiz: [
      ['A click handler is `async` and throws. Which window event sees it?', '`unhandledrejection`, because the throw becomes a rejected promise that nobody handles.'],
      ['An image fails to load and your listener, without the third argument, sees nothing. Why?', 'Resource errors do not bubble. Listen in the capture phase with `true`.'],
      ['Your error list shows only `Script error.` What is missing?', 'The script comes from another origin. Add `crossorigin` to the tag and the CORS header on that server.'],
      ['Success falls from 99.5% to 91% with 400 attempts a day. How many fail each day now?', '36, against about 2 before. With a budget of 112 failures, it lasts about 3 days.'],
      ['You keep 10% of visits. A fault hits 3 visits a day. Are you sure to see it?', 'No. The chance that none of the 3 is kept is 0.9 × 0.9 × 0.9, about 73%.'],
      ['The server has no record of the failed booking. What does that tell you?', 'The fault is probably before the request reaches it: in the browser or on the way. The trace stops early.'],
      ['Why not send events in `unload`?', 'It often does not fire, above all on phones. Send when the page becomes hidden, with `sendBeacon`.']
    ],
    takeaways: [
      'Users rarely report faults, and rarely know the cause.',
      'Events, errors, metrics and traces answer different questions.',
      'Put release, step, browser and trace id on events, and no personal data.',
      'Capture errors and rejections, and report quiet failures yourself.',
      'Send when the page is hidden, in small batches.',
      'Measure the task the user came for, with a target and an error budget.',
      'Alert on symptoms, not on every error.',
      'Keep source maps private and by release.',
      'Prove a repair with the same number that showed the fault.'
    ],
    related: ['error-boundaries-suspense', 'core-web-vitals-lcp-inp-cls', 'performance-basics', 'frontend-error-monitoring', 'real-user-monitoring'],
    staff: [
      'Agree in advance what happens when the error budget is spent.',
      'Keep a list of allowed fields and a retention time.',
      'Compare each release with the rest before it reaches everybody.',
      'Watch for silence: the reporter can break too.'
    ],
    sources: [
      ['MDN: Window error event', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/error_event'],
      ['MDN: unhandledrejection event', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event'],
      ['MDN: sendBeacon()', 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon'],
      ['MDN: RequestInit, keepalive', 'https://developer.mozilla.org/en-US/docs/Web/API/RequestInit'],
      ['React: Component, error boundaries', 'https://react.dev/reference/react/Component'],
      ['web.dev: Web Vitals', 'https://web.dev/articles/vitals'],
      ['web.dev: source maps', 'https://web.dev/articles/source-maps'],
      ['W3C: Trace Context', 'https://www.w3.org/TR/trace-context/'],
      ['OpenTelemetry: JavaScript in the browser', 'https://opentelemetry.io/docs/languages/js/getting-started/browser/'],
      ['Google SRE book: service level objectives', 'https://sre.google/sre-book/service-level-objectives/'],
      ['Google SRE workbook: alerting on SLOs', 'https://sre.google/workbook/alerting-on-slos/']
    ],
    portal: {
      good: [
        'Events with release, step and trace id, errors grouped and mapped with private source maps, a success rate for the key task with a target, and traces to the server, all without personal data.',
        'Investigate from size and start time, split by release and browser, then the error group, reproduce, repair, and prove it with the same number.'
      ],
      code: { lang: 'js', tags: ['observability'], src: "addEventListener('unhandledrejection', e => report(e.reason));\naddEventListener('visibilitychange', () => {\n  if (document.visibilityState === 'hidden') navigator.sendBeacon('/events', JSON.stringify(queue));\n});" }
    }
  });
})();
