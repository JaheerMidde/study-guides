(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('frontend-observability', {
    schema: 3,
    id: 'frontend-observability',
    track: 'obs',
    order: 1,
    level: 'Easy',
    title: 'What observability means for a frontend: logs, errors, metrics and traces, and why users cannot tell you what broke',
    concepts: ['observability', 'monitoring', 'production'],
    verified: '2026-12-29',
    goal: 'After this guide you know how to find out what goes wrong in the browsers of your users, although you never see them.',
    ask: ['How is **observability** different from **monitoring**?', 'What are **logs**, **errors**, **metrics** and **traces**, and what is each good for?', 'A user says "it does not work". How do you find out **why**?', 'What would you watch **first**, and what must you **not** collect?'],
    plain: 'Your app runs on thousands of phones you do not control. On your computer everything works. How do you learn that it is broken somewhere?',
    start: {
      know: 'You know `console.log` and the red errors in DevTools.',
      need: 'The console of the user is **on their device**. You never see it. So the page itself has to report to you what happened.'
    },
    words: [
      ['Observability', 'You can find out what is happening from outside, even for questions you did not think of before.'], ['Monitoring', 'Watching known numbers and giving an alarm.'], ['Event', 'One report: this has happened.'], ['Metric', 'A number over time, for example errors per minute.'], ['Trace', 'The way of one request from the click to the database.'], ['Release', 'One published version of your app.'], ['Stack trace', 'The list of functions that led to the error.'], ['Source map', 'Translates the small, packed code back into yours.'], ['Percentile', 'p75 = 75 percent of the visits are at least this good.']
    ],
    big: [
      'Why do users not simply tell you? Most of them just leave. And the others write: "It does not work." So your app has to speak:',
      { figure: 'four' },
      { table: { title: 'Which question does each one answer?', head: ['Signal', 'Question', 'Example'], rows: [['**Event / log**', 'What happened?', '"Pay pressed, step 3"'], ['**Error**', 'What broke, and where?', '`Cart.jsx`, line 42'], ['**Metric**', 'How many are affected?', '3 percent of the payments fail'], ['**Trace**', 'Where was the time lost?', '2 s in the database']] } }
    ],
    lesson: [
      {
        title: 'Observability and monitoring',
        body: [
          { word: ['Monitoring', '"Tell me if more than 2 percent of the payments fail."'] },
          { word: ['Observability', '"Why does paying fail only in Safari and only since yesterday?" Nobody had thought of this question before.'] },
          'Monitoring tells you **that** something is wrong. With good observability you find out **why**. You need both.',
          { think: { q: 'There is no error in your list. Does this mean that everything is fine?', a: 'No. Perhaps the reporting itself is broken. Or a button does nothing at all: that is no error in the technical sense, but the user is stuck.' } }
        ]
      },
      {
        title: 'What belongs in a report?',
        body: [
          { word: ['Event', 'A small object. The most important thing are the circumstances.'] },
          { word: ['Release', 'Without it, you do not know whether the error is from today or was repaired long ago.'] },
          { lines: { title: 'A good report', lang: 'js', rows: [
            ['{ name: \'pay_failed\',', 'What happened, always written in the same way.'],
            ["  release: '2027.01.15',", 'Which version was running?'],
            ["  route: '/checkout',", 'On which page?'],
            ["  step: 'card',", 'At which step?'],
            ["  browser: 'Safari 26',", 'Where does it happen?'],
            ["  traceId: 'a8f3…' }", 'With this, you find the same request on the server.']
          ] } },
          { callout: { kind: 'warn', title: 'What never belongs in it', paras: ['Names, mail addresses, card numbers, passwords, texts that someone has typed, and complete addresses with secret parts. Collect only what you need in order to repair something.'] } },
          { think: { q: 'Why `route: \'/orders/:id\'` and not `/orders/8812`?', a: 'Then all orders are counted together, and you do not store which order someone looked at.' } }
        ]
      },
      {
        title: 'Catching errors',
        body: [
          'Two listeners catch everything that nobody has caught:',
          { play: { id: 'catch', title: 'Try it: catch both kinds', run: true, height: 70, wait: 300, html: "<button>Break something</button>\n\n<script>\n  const report = (kind, message) => console.log('REPORT', kind + ':', message);\n\n  window.addEventListener('error', e => report('error', e.message));\n  window.addEventListener('unhandledrejection', e => report('promise', e.reason.message));\n\n  document.querySelector('button').addEventListener('click', () => {\n    Promise.reject(new Error('the server did not answer'));\n    null.name;\n  });\n</script>", task: 'Press the button. There are two lines with REPORT, one for each kind. The two red lines are what the console shows anyway.' } },
          { word: ['Stack trace', 'It says in which file and line the error happened.'] },
          { word: ['Source map', 'On the live page, everything points to `app-3f9a.js:1:48213`. The source map makes `Cart.jsx:42` out of it. Give it only to your error tool, not to the public.'] },
          'What these listeners do **not** see:',
          { list: ['The server answers with 500, because for `fetch` that is not an error.', 'Errors that you have caught yourself with `try/catch`.', 'A button that does nothing.', 'In React: errors during rendering that an error boundary has caught. Report them there.'] },
          { think: { q: 'How do you make sure that a 500 is reported?', a: 'In the one place through which all your requests go: if `!res.ok`, send a report with the status and the route.' } }
        ]
      },
      {
        title: 'Sending without disturbing',
        body: [
          'A report for each small thing would load the network. So you collect and send several together. And what if the user closes the page?',
          { code: { label: 'collect and send', lang: 'js', src: "const queue = [];\n\nexport function report(event) {\n  queue.push({ ...event, release: RELEASE, route: currentRoute() });\n  if (queue.length >= 20) flush();\n}\n\nfunction flush() {\n  if (queue.length === 0) return;\n  navigator.sendBeacon('/events', JSON.stringify(queue.splice(0)));\n}\n\ndocument.addEventListener('visibilitychange', () => {\n  if (document.visibilityState === 'hidden') flush();\n});", notes: ['**`sendBeacon`** sends even if the page is just being closed.', '**`visibilitychange`** is more reliable than `unload`, especially on phones.', '**`queue.splice(0)`** takes everything out and leaves the list empty.'] } },
          'In practice, a tool does this for you, for example Sentry or Datadog. Interviewers still like to hear that you know how it works.',
          { think: { q: 'An endless loop produces 10,000 errors per second. What happens?', a: 'Without a limit, 10,000 reports. So: at most a certain number per page view, and count equal errors instead of sending each one.' } }
        ]
      },
      {
        title: 'What do you watch?',
        body: [
          { word: ['Metric', 'Do not begin with 50 numbers, but with three.'] },
          { ordered: ['**Does the most important thing succeed?** For example: how many of 100 started payments are completed?', '**Errors for each release:** did it get worse after publishing?', '**Speed:** LCP, INP and CLS of real visits.'] },
          { word: ['Percentile', 'An average hides the slow ones. So look at p75.'] },
          { play: { id: 'p75', title: 'Try it: average and p75', wait: 100, js: "const seconds = [1, 1, 1, 1, 1, 1, 6, 7, 8, 9];\n\nconst average = seconds.reduce((a, b) => a + b, 0) / seconds.length;\nconst sorted = [...seconds].sort((a, b) => a - b);\nconst p75 = sorted[Math.ceil(0.75 * sorted.length) - 1];\n\nconsole.log('average', average);\nconsole.log('p75', p75);", task: 'The average is 3.6 seconds. Did a single person experience that?' } },
          'And an alarm only for something that users **feel**. If the phone rings at night for every small error, soon nobody picks it up.',
          { demo: 0 },
          { think: { q: 'The number of errors rises tenfold, but payments work as usual. Do you wake someone?', a: 'No. Look at it during the day. Often it is a browser extension or a single third-party script.' } }
        ]
      },
      {
        title: 'An alarm that people believe',
        body: [
          'A number falls. When should a phone ring? If it rings too rarely, customers notice it first. If it rings too often, people switch it off. Both happen all the time.',
          { table: { title: 'Is it worth an alarm?', head: ['Situation', 'Alarm?'], rows: [
            ['payments per minute at zero, normally 40', '**at once**, day and night'],
            ['errors doubled since the last release', 'a message to the team, during the day'],
            ['one browser from 2019 fails', 'a ticket'],
            ['a single error', 'nothing, it goes into the list']
          ] } },
          'A fixed limit is rarely good. 5 orders per hour are normal at 4 am and a catastrophe at 8 pm. So compare with **the same hour last week**. And demand that it lasts, for example three minutes in a row, so that a short flicker does not wake anybody.',
          { play: { id: 'alarm', title: 'Try it: ring or not?', task: 'Remove the rule "three in a row". How often does it ring then?', js: "const usual = [40, 42, 41, 39, 40, 43, 41, 40, 42, 41];        // the same minutes last week\nconst today = [39, 12, 41, 38, 40, 11, 9, 8, 7, 9];\nlet bad = 0;\ntoday.forEach((n, i) => {\n  bad = n < usual[i] * 0.5 ? bad + 1 : 0;                      // less than half: suspicious\n  const what = bad === 3 ? 'RING' : bad > 0 ? 'watch (' + bad + ')' : 'fine';\n  console.log('minute', i + 1, '| orders', String(n).padStart(2), '|', what);\n});" } },
          'In minute 2 it was only a flicker. From minute 6 on it is serious, and in minute 8 it rings. So you lose two minutes, and gain the trust of the people who are woken.',
          'And each alarm needs three sentences with it: **what** is broken, **how** bad it is for users, and **what to do first**. For example a link to "go back to the last version". At 3 am nobody wants to begin thinking.',
          { think: { q: 'The alarm rang, and it was nothing. What do you do the next day?', a: 'Change the rule or delete it. An alarm that was wrong three times is ignored the fourth time, and then it is right.' } }
        ]
      },
      {
        title: '"It does not work": the search',
        body: [
          { word: ['Trace', 'The browser gives each request a number, and the server writes it into its logs too.'] },
          { stepper: 'hunt' },
          'Always the same order:',
          { ordered: ['**How large?** One person or ten percent?', '**Since when?** Compare it with the releases.', '**For whom?** Split by browser, page, country.', '**What exactly?** Open the most frequent error and read the stack trace.', '**Reproduce, repair**, or go back to the old version.', '**Prove it:** the same number must be good again.'] },
          { demo: 1 },
          { think: { q: 'The repair is published. Why do errors still arrive?', a: 'Many people still have the old version open in a tab. So look at the release in the reports: in the new one there must be none.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Goals and budget', body: [
        'A goal such as "99 of 100 payments succeed" is called an **SLO**. The one that may fail is the **error budget**. If it is used up, the team repairs first and builds nothing new.'
      ] },
      { title: 'Sampling', body: [
        'With a million visits you need not store everything. Ten percent of the normal visits and all errors are often enough. But then remember this when you count.'
      ] },
      { title: 'Breadcrumbs', body: [
        'The last 20 actions before the error: "page opened, filter set, Pay pressed". Often you see the cause from them at once.'
      ] },
      { title: 'Consent', body: [
        'Depending on the country, you need the consent of the users for some data. So decide early what is really necessary, and ask someone who knows the law.'
      ] }
    ],
    walk: [
      'A small reporter for your app that keeps to all rules: limited, without private data, and equal errors only once:',
      { play: { id: 'rep', title: 'reporter.js', wait: 100, js: "function createReporter({ release, send, max = 20 }) {\n  const seen = new Map();\n  let sent = 0;\n\n  return function report(name, details = {}) {\n    const { step, status, message } = details;          // only what we know\n    const key = name + '|' + (message ?? '') + '|' + (step ?? '');\n    seen.set(key, (seen.get(key) ?? 0) + 1);\n    if (seen.get(key) > 1 || sent >= max) return;\n    sent++;\n    send({ name, step, status, message, release });\n  };\n}\n\nconst report = createReporter({\n  release: '2027.01.15',\n  send: event => console.log(JSON.stringify(event))\n});\n\nreport('pay_failed', { step: 'card', status: 500, email: 'asha@example.com' });\nreport('pay_failed', { step: 'card', status: 500 });\nreport('error', { message: 'x is undefined' });", task: 'The mail address was passed on by mistake. Look at the output: why is it not in it?' } },
      { lines: { title: 'The three protections', lang: 'js', rows: [
        ['const { step, status, message } = details', 'Only known fields. Everything else is dropped.'],
        ['if (seen.get(key) > 1 || sent >= max) return', 'The same error only once, and never more than 20.'],
        ['release', 'Is in every report, without anybody having to think of it.']
      ] } }
    ],
    mistakes: [
      { wrong: '"It works on my computer."', right: 'Collect errors from real visits, with browser and release.' },
      { wrong: 'Recording everything.', right: 'Only what helps with repairing, and nothing personal.' },
      { wrong: 'An alarm for every error.', right: 'Only if users feel it.' },
      { wrong: 'Looking only at the average.', right: 'p75, and split by device.' },
      { wrong: 'Publishing source maps for everybody.', right: 'Upload them only to the error tool.' }
    ],
    say: [
      'Monitoring watches known numbers. Observability means that I can also answer questions that I did not have before, for example why something fails only in one browser.',
      'I use events, errors, metrics and traces. Each report contains the release, the page and the step, but nothing personal. I catch errors globally, and send with sendBeacon when the page is hidden.',
      'If something is broken, I ask: how large, since when, for whom, what exactly. Then I repair or go back, and prove it with the same number.'
    ],
    follow: [
      ['What would you set up first?', 'Errors with the release, and the success of the most important action. Then Core Web Vitals. Traces come later.'],
      ['Why not only logs?', 'Counting from logs is slow and expensive. A metric is cheap, but does not tell you the line. Each has its own task.'],
      ['How do you find the error of one certain user?', 'With the error message I show a short number that is also in the report. With it I find exactly this case.'],
      ['How do you deal with errors from browser extensions?', 'The stack trace shows addresses that begin with `chrome-extension://`. I filter them out with a written rule.'],
      ['When does an alarm ring in your project?', 'Only for things that users feel, for example completed payments. Compared with the same hour last week, and only if it lasts some minutes. Everything else is a ticket.']
    ],
    quiz: [
      ['Which signal says how many are affected?', 'A metric.'],
      ['Which signal shows the way of one request?', 'A trace.'],
      ['Which event catches promises without `catch`?', '`unhandledrejection`.'],
      ['Is a 500 an error for `fetch`?', 'No, you have to check `res.ok`.'],
      ['How do you send when the page is being closed?', '`navigator.sendBeacon`.'],
      ['What must never be in a report?', 'Personal data.'],
      ['Why compare with last week and not with a fixed number?', 'Because the normal number is different at night and at the weekend.']
    ],
    takeaways: [
      'You do not see the console of your users. The page must report.',
      'Events, errors, metrics, traces: four different questions.',
      'Every report with release, page and step. Nothing personal.',
      'Begin with the success of the most important action.',
      'How large, since when, for whom, what exactly, repair, prove.'
    ],
    figures: [
      {
        id: 'four', viewBox: '0 0 360 190', title: 'From the browser to you',
        desc: 'Three browsers send reports to a collector. From there four kinds of signals arise: events, errors, metrics, traces.',
        caption: 'The browsers send, you look at the right side.',
        svg: `${['Asha', 'Ravi', 'Meena'].map((n, i) => B(6, 14 + i * 58, 78, 42, 'f-grey', n) + A(`M88 ${35 + i * 58} L126 ${[80, 93, 106][i]}`)).join('')}${B(130, 62, 90, 62, 'f-yellow', 'collector')}${['events', 'errors', 'metrics', 'traces'].map((t, i) => A(`M224 ${[78, 88, 98, 108][i]} L258 ${26 + i * 45}`) + B(262, 8 + i * 45, 92, 36, ['f-blue', 'f-red', 'f-green', 'f-purple'][i], t)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'hunt', viewBox: '0 0 360 130', title: 'A search in five steps',
        desc: 'Payments fall from 97 to 90 percent. Since release 15. Only Safari. Error in Pay.jsx line 18. After the repair 97 again.',
        svg: frames([
          ['How large? Usually 97 of 100 payments succeed, today only 90.', `${B(30, 30, 130, 70, 'f-green', '97%', 'yesterday')}${A('M164 65 H196')}${B(200, 30, 130, 70, 'f-red', '90%', 'today')}`],
          ['Since when? Since the release of this morning.', `${B(30, 30, 130, 70, 'f-green', 'release 14', '97%')}${B(200, 30, 130, 70, 'f-red', 'release 15', '90%')}`],
          ['For whom? Only for Safari.', `${B(8, 30, 108, 70, 'f-green', 'Chrome', '97%')}${B(126, 30, 108, 70, 'f-green', 'Firefox', '97%')}${B(244, 30, 108, 70, 'f-red', 'Safari', '55%')}`],
          ['What exactly? The most frequent error there: Pay.jsx, line 18.', `${B(60, 30, 240, 70, 'f-red', 'Pay.jsx:18', 'x is not a function')}`],
          ['Repaired and proved: in release 16, Safari is at 97 again.', `${B(30, 30, 130, 70, 'f-red', 'release 15', 'Safari 55%')}${A('M164 65 H196')}${B(200, 30, 130, 70, 'f-green', 'release 16', 'Safari 97%')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Alarm or not?',
        intro: 'It is 3 am. Do you wake a colleague?',
        markup: `<div class="demo-stage"><b class="al-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Wake someone</button><button type="button" data-a="0">Tomorrow</button><button type="button" class="al-n">Next</button></div><p class="demo-readout al-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['Payments succeed only in 40 of 100 cases', 1, 'Users cannot do the most important thing.'], ['A new error, 12 times, all from one browser extension', 0, 'No user of yours is stuck.'], ['One payment of two failed in the last minute', 0, 'With two attempts, 50 percent means nothing. An alarm needs a minimum number.'], ['The start page is white for everybody', 1, 'Nobody gets any further.'], ['LCP has risen from 2.1 to 2.4 seconds', 0, 'Worth a look, but not at night.']];
          let at = 0;
          function draw() { G.put($('.al-q'), Q[at][0]); G.put($('.al-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.al-r'), (+b.dataset.a === a ? 'I agree. ' : 'I would decide differently. ') + w); });
          $('.al-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The question is always: can a user not do something important right now?'
      },
      {
        title: 'Find the cause',
        intro: 'Payments have become worse. Split the numbers until you see it.',
        markup: `<div class="demo-controls"><label>Split by <select class="fc-s"><option value="0">nothing</option><option value="1">release</option><option value="2">country</option><option value="3">browser</option></select></label></div><div class="demo-stage"><ul class="fc-l"></ul></div><p class="demo-readout fc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const D = [[['all', '90%'], 'Something is wrong, but what?'], [['release 14', '97%', 'release 15', '89%'], 'It began with release 15. So look at what was changed there.'], [['India', '90%', 'Germany', '90%', 'USA', '89%'], 'The same everywhere. The country is not the reason.'], [['Chrome', '97%', 'Firefox', '97%', 'Safari', '55%'], 'Only Safari. Now read the errors of Safari in release 15.']];
          function draw() { const [r, t] = D[+$('.fc-s').value]; const L = []; for (let i = 0; i < r.length; i += 2) { const li = document.createElement('li'); li.textContent = r[i] + ': ' + r[i + 1] + ' succeed'; L.push(li); } $('.fc-l').replaceChildren(...L); G.put($('.fc-r'), t); }
          $('.fc-s').addEventListener('change', draw); draw();
        },
        read: 'This works only if release, country and browser are in every report. So think of it before something breaks.'
      }
    ],
    prereqs: [['dom-events', 'listeners for events'], ['async-js', 'promises and `fetch`'], ['performance-basics', 'LCP, INP and CLS']],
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
    portal: { good: ['Events with release, step and trace id, errors grouped and mapped with private source maps, a success rate for the key task with a target, and traces to the server, all without personal data.', 'Investigate from size and start time, split by release and browser, then the error group, reproduce, repair, and prove it with the same number.'], code: { lang: 'js', tags: ['observability'], src: 'addEventListener(\'unhandledrejection\', e => report(e.reason));\naddEventListener(\'visibilitychange\', () => {\n  if (document.visibilityState === \'hidden\') navigator.sendBeacon(\'/events\', JSON.stringify(queue));\n});' } },
  });
})();
