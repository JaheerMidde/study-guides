(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('countdown-timer', {
    schema: 3,
    id: 'countdown-timer',
    track: 'machine',
    order: 15,
    level: 'Medium',
    title: 'Countdown Timer (useCountdown hook)',
    concepts: ['react', 'custom hooks', 'timers', 'dates', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '30 min', needs: ['Counts down to a date', 'No drift over time', 'Stops at zero and calls back once', 'Pause and cleanup'], hints: ['Store the moment of the end, not the seconds that are left.', 'In each tick, calculate `endAt - Date.now()`. Then a late tick does no harm.', 'Round up when you show the seconds, and call the callback in the tick that reaches zero, not in the render.'] },
    goal: 'After this guide you can write a hook that counts down correctly, even if the tab was in the background, and reports the end exactly once.',
    ask: ['Write a hook **`useCountdown`** and a small page for it.', 'Why do you store the **moment of the end** and not a number that you reduce?', 'How do you make sure that the end is reported **exactly once**?', 'What changes when you count down to a **date**?'],
    plain: 'Every second, reduce a number by one. That sounds like three lines. Why is it wrong after a few minutes?',
    start: {
      know: 'You know `useState`, `useEffect` with cleanup, and `setTimeout`.',
      need: 'A browser timer is **not exact**. It comes late, and in a hidden tab much too rarely. So we never count its calls. We look at the clock.'
    },
    words: [
      ['Countdown', 'Shows how much time is left.'], ['Tick', 'One call of the timer.'], ['Drift', 'The error that grows with every inaccurate tick.'], ['Date.now()', 'The current time in milliseconds.'], ['End moment', 'The time at which it is over.'], ['Round up', '`Math.ceil`: 4.2 becomes 5.'], ['useEffectEvent', 'A function for effects that always sees the newest values.'], ['Offset', 'The difference between the clock of the device and that of the server.'],
      ['Shared ticker', 'One single timer that wakes many countdowns.']
    ],
    big: [
      { stepper: 'note' },
      { lines: { title: 'The whole idea', lang: 'js', rows: [
        ['const endAt = Date.now() + 60_000;', 'At the start: note when it will be over.'],
        ['const left = endAt - Date.now();', 'At each tick: how much is left? Always right.']
      ] } }
    ],
    lesson: [
      {
        title: 'Do not count the ticks',
        body: [
          { word: ['Countdown', 'The obvious way: every second `setLeft(left - 1)`.'] },
          { word: ['Tick', '`setInterval(fn, 1000)` does not mean "exactly every 1000 ms", but "**not before** 1000 ms". If the browser is busy, it comes later.'] },
          { word: ['Drift', 'Each delay is added. In a hidden tab, browsers call a timer only once per second, later even only once per **minute**. Then your countdown is wrong by minutes.'] },
          { demo: 0 },
          { think: { q: 'The laptop is closed for ten minutes. What does a counting timer show afterwards?', a: 'Almost the same as before. During this time there were no ticks.' } }
        ]
      },
      {
        title: 'Note the end',
        body: [
          { word: ['End moment', 'At the start we calculate **once** when it is over, and store this moment. At each tick we ask the clock.'] },
          { word: ['Date.now()', 'Milliseconds since 1970. It goes on even while the device sleeps.'] },
          { play: { id: 'late', title: 'Try it: late ticks', js: "// a pretend clock, so that we do not have to wait\nlet now = 0;\nconst endAt = now + 10_000;     // 10 seconds\nlet counted = 10;\n\nfor (const delay of [1000, 1300, 1000, 4000, 1100]) {   // some ticks are late\n  now += delay;\n  counted = counted - 1;\n  const right = (endAt - now) / 1000;\n  console.log('counted:', counted, '| with the clock:', right.toFixed(1));\n}", task: 'By how many seconds is the counted one wrong at the end?' } },
          { think: { q: 'How do you build "Pause"?', a: 'Calculate what is left, store it, and forget the end moment. When going on: new end = now + rest.' } }
        ]
      },
      {
        title: 'From milliseconds to days, hours and minutes',
        body: [
          'For a date in the future you want "2 days 03:15:09". You need division with a rest. Think of it like coins: first as many large ones as possible, then the rest into smaller ones.',
          { play: { id: 'parts', title: 'Try it: split the time', task: 'Add weeks. Where must the new line stand?', js: "function parts(ms) {\n  let rest = Math.ceil(ms / 1000);                          // whole seconds\n  const days = Math.floor(rest / 86400);  rest %= 86400;    // 86,400 seconds are one day\n  const hours = Math.floor(rest / 3600);  rest %= 3600;     // what is left after the days\n  const minutes = Math.floor(rest / 60);\n  const seconds = rest % 60;\n  return { days, hours, minutes, seconds };\n}\nconst two = n => String(n).padStart(2, '0');                // 3 becomes \"03\"\nfunction show(ms) {\n  const { days, hours, minutes, seconds } = parts(ms);\n  return (days ? days + ' days ' : '') + [hours, minutes, seconds].map(two).join(':');\n}\nfor (const ms of [183_309_000, 3_600_000, 59_100, 0]) console.log(String(ms).padStart(11), '->', show(ms));" } },
          '`Math.floor` gives how often a day fits. `%` gives what is left. After each line, `rest` is smaller, until only seconds remain.',
          'A trap: "a day" is not always 24 hours. When the clocks change in spring, one day has 23. A countdown to a **moment** does not care, because it only counts milliseconds.',
          'But "in 3 days at 9 am" is a question for the calendar. Calculate this end moment with a date, not with `3 * 86_400_000`.',
          { think: { q: 'Why round up only once, at the beginning, and then always round down?', a: 'Otherwise the parts do not fit together. With 59.1 seconds you would round up the seconds to 60 and show "00:00:60".' } }
        ]
      },
      {
        title: 'Round up, and wait the right time',
        body: [
          { word: ['Round up', 'With 4.2 seconds left we show **5**. Only when really nothing is left, 0 appears. With rounding down, 0 would already be there one second too early.'] },
          { play: { id: 'format', title: 'Try it: the display', js: "function format(ms) {\n  const seconds = Math.max(0, Math.ceil(ms / 1000));\n  const minutes = Math.floor(seconds / 60);\n  return minutes + ':' + String(seconds % 60).padStart(2, '0');\n}\n\nfor (const ms of [60_000, 59_999, 4200, 1, 0, -50]) console.log(ms, '->', format(ms));", task: 'Extend it with hours: 3,661,000 should become 1:01:01.' } },
          'When must the next tick come? Not in 1000 ms, but when the displayed number changes. With 4200 ms left, this is in 200 ms:',
          { code: { label: 'until the next whole second', lang: 'js', src: "const wait = left % 1000 || 1000;     // 4200 % 1000 = 200" } },
          { think: { q: 'What is the `|| 1000` for?', a: 'With exactly 4000 ms, the remainder is 0. Then we wait a full second.' } }
        ]
      },
      {
        title: 'Two numbers in the state',
        body: [
          { table: { title: 'What do we store?', head: ['State', 'running', 'paused'], rows: [['`endAt`', 'the end moment', '`null`'], ['`left`', 'what the last tick calculated', 'the rest']] } },
          '"Is it running?" we do not store. It is simply `endAt !== null`.',
          { figure: 'states' },
          { think: { q: 'Why does "Pause" calculate `left` once more?', a: 'The last tick can be up to a second old. Without calculating again you would give away time at each pause.' } }
        ]
      },
      {
        title: 'Report the end exactly once',
        body: [
          'At zero, a function should be called, for example "Time is over". It is tempting to write an effect that watches `left === 0`. But it can run several times.',
          'Better: the tick that finds the end reports it, and at the same time sets `endAt` to `null`. After that there is no further tick.',
          { word: ['useEffectEvent', 'The parent hands over a new function `onEnd` at each render. If it were in the dependencies, the timer would start again each time. `useEffectEvent` always calls the newest one, without being a dependency.'] },
          { code: { label: 'in the effect', lang: 'jsx', src: "const reportEnd = useEffectEvent(onEnd);\n\nif (rest === 0) {\n  setEndAt(null);     // no further tick\n  reportEnd();        // exactly here, once\n}" } },
          { think: { q: 'The tab is hidden when the time is over. When is it reported?', a: 'At the next tick. This can be up to a minute late. If it must be exact, the server has to do it.' } }
        ]
      },
      {
        title: 'Count down to a date',
        body: [
          '"The sale ends on Sunday at 20:00." Then the end moment is given: `new Date(\'2027-01-03T20:00:00+05:30\').getTime()`. Always with the time zone, otherwise everybody calculates with their own.',
          { word: ['Offset', 'The clock of the device can be wrong. If this matters, ask the server for the time once and remember the difference:'] },
          { code: { label: 'the clock of the server', lang: 'js', src: "const offset = serverNow - Date.now();       // calculated once\nconst now = () => Date.now() + offset;       // use this from now on" } },
          { demo: 1 },
          { think: { q: 'At 0:00 in the browser, is the offer really over?', a: 'The server decides that. The display is only a service. Anybody can change the clock of their computer.' } }
        ]
      },
      {
        title: 'Fifty countdowns on one page',
        body: [
          'A shop shows 50 offers, and each has its own "still 01:23:45". The simple solution uses the hook 50 times. Then there are 50 timers. What is bad about it?',
          'They do not run together. One wakes after 3 milliseconds, the next after 7. The browser is woken 50 times per second, and React draws 50 times. On a phone this costs battery.',
          { word: ['Shared ticker', '**One** timer for the whole page. Everybody who wants to know the time registers. Once per second it tells all of them at the same moment.'] },
          { play: { id: 'ticker', title: 'Try it: one timer for all', task: 'Let `stopB()` come one tick earlier. When does the ticker stop?', js: "function createTicker() {\n  const listeners = new Set();\n  let timer = null;\n  return {\n    subscribe(fn) {\n      listeners.add(fn);\n      if (timer === null) {                                   // the first one starts the clock\n        timer = setInterval(() => listeners.forEach(f => f()), 20);   // 20 ms, only for this test\n        console.log('ticker starts');\n      }\n      return () => {\n        listeners.delete(fn);\n        if (listeners.size === 0) { clearInterval(timer); timer = null; console.log('ticker stops'); }\n      };\n    },\n  };\n}\nconst ticker = createTicker();\nlet a = 0, b = 0;\nconst stopA = ticker.subscribe(() => a++);\nconst stopB = ticker.subscribe(() => b++);\nsetTimeout(() => { stopA(); console.log('A has seen', a >= 2 ? 'several ticks' : 'few ticks'); }, 70);\nsetTimeout(() => { stopB(); console.log('B has seen more than A:', b > a); }, 150);" } },
          'In React, `useSyncExternalStore` connects such a store with the components. You know it from the guide on stores. Our ticker gets one small addition: a function that runs **first** at every tick.',
          { lines: { title: 'the hook', lang: 'js', rows: [
            ['let now = Date.now();', 'The time of the last tick. All countdowns see the same one.'],
            ['const seconds = createTicker(() => { now = Date.now(); });', 'At each tick, the ticker first notes the time and then tells everybody.'],
            ['function useNow() {', 'Gives the current time and draws once per second.'],
            ['  return useSyncExternalStore(seconds.subscribe, () => now, () => null);', 'Subscribe, read, and on the server: nothing yet.'],
            ['}', 'The end.'],
            ['const left = Math.max(0, endAt - useNow());', 'In each offer only this line is needed.']
          ] } },
          'React puts all changes of one tick together. So there is **one** drawing per second and not 50. And all numbers change at the same moment, which looks calmer.',
          { table: { title: 'Is it worth it?', head: ['On the page', 'Solution'], rows: [
            ['one countdown', 'a timer in the hook'],
            ['ten or more', 'a shared ticker'],
            ['hundreds, most of them not visible', 'a ticker, and only for the visible ones (`IntersectionObserver`)']
          ] } },
          { think: { q: 'Why does the store give `now` and not call `Date.now()` in the second function?', a: '`useSyncExternalStore` compares the value of two reads. If it is different each time, React believes that something has changed again and again, and stops with an error. A fixed value per tick prevents this.' } }
        ]
      }
    ],
    deeper: [
      { title: 'performance.now()?', body: [
        'It is more precise and cannot be changed. But on many systems it stands still while the device sleeps. For a countdown, `Date.now()` is the better choice.'
      ] },
      { title: 'Screen readers', body: [
        'An `aria-live` area that speaks every second is unbearable. Use `role="timer"`, which is not read out by itself, and announce only important moments: "One minute left".'
      ] },
      { title: 'The tab comes back', body: [
        'If the tab was hidden, the display can be old for a moment. A listener for `visibilitychange` that calculates at once repairs this.'
      ] },
      { title: 'Server rendering', body: [
        'The server and the browser calculate at different moments, so the texts do not match. Render a placeholder first and calculate in the effect.'
      ] }
    ],
    walk: [
      'The complete hook:',
      { code: { label: 'useCountdown.jsx', lang: 'jsx', src: "function useCountdown(duration, onEnd) {\n  const [endAt, setEndAt] = useState(null);     // null: it stands still\n  const [left, setLeft] = useState(duration);\n  const reportEnd = useEffectEvent(onEnd);\n\n  useEffect(() => {\n    if (endAt === null) return;\n    let timer;\n    function tick() {\n      const rest = Math.max(0, endAt - Date.now());\n      setLeft(rest);\n      if (rest === 0) {\n        setEndAt(null);\n        reportEnd();\n        return;\n      }\n      timer = setTimeout(tick, rest % 1000 || 1000);\n    }\n    tick();\n    return () => clearTimeout(timer);\n  }, [endAt]);\n\n  return {\n    left,\n    running: endAt !== null,\n    start: () => setEndAt(Date.now() + (left === 0 ? duration : left)),\n    pause: () => { setLeft(Math.max(0, endAt - Date.now())); setEndAt(null); },\n    reset: () => { setEndAt(null); setLeft(duration); },\n  };\n}", notes: [
        '**The effect depends only on `endAt`.** Start and pause change it, so the timer starts and stops by itself.',
        '**`rest % 1000`:** wait exactly until the displayed number changes.',
        '**`start`** goes on with the rest. If it was over, it begins from the front.',
        '**The cleanup** stops the timer on pause and when the page is left.'
      ] } },
      { code: { label: 'Timer.jsx', lang: 'jsx', src: "function format(ms) {\n  const seconds = Math.max(0, Math.ceil(ms / 1000));\n  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');\n}\n\nfunction Timer({ duration }) {\n  const [message, setMessage] = useState('');\n  const { left, running, start, pause, reset } = useCountdown(duration, () => setMessage('Time is over.'));\n\n  return (\n    <section aria-label=\"Timer\">\n      <p role=\"timer\">{format(left)}</p>\n      <button onClick={running ? pause : () => { setMessage(''); start(); }}>\n        {running ? 'Pause' : 'Start'}\n      </button>\n      <button onClick={() => { setMessage(''); reset(); }}>Reset</button>\n      <p role=\"status\">{message}</p>\n    </section>\n  );\n}", notes: ['**`role="status"`** is read out once at the end. The numbers themselves are not.'] } }
    ],
    mistakes: [
      { wrong: '`setLeft(left - 1)` every second.', right: 'Store the end and subtract the clock.' },
      { wrong: 'Rounding down.', right: 'Then 0 appears one second too early. Use `Math.ceil`.' },
      { wrong: 'An effect that watches `left === 0`.', right: 'Report the end in the tick that finds it.' },
      { wrong: '`onEnd` in the dependencies.', right: 'Then each render restarts the timer. Use `useEffectEvent`.' },
      { wrong: 'A date without a time zone.', right: 'Always with an offset such as `+05:30` or `Z`.' },
      { wrong: 'Fifty countdowns with fifty timers.', right: 'One shared ticker. All numbers change together, and React draws once per second.' }
    ],
    say: [
      'Timers in the browser are late, and in a hidden tab they come rarely. So I do not count ticks. At the start I store the end moment, and each tick calculates end minus now.',
      'The state has two values: endAt, which is null while paused, and left. One effect depends on endAt. I round up, and wait exactly until the next whole second.',
      'The tick that finds zero sets endAt to null and calls onEnd, so it happens once. For a date I take the time zone along, and the server decides whether it is really over.'
    ],
    follow: [
      ['How do you test it without waiting?', 'With fake timers: `vi.useFakeTimers()` also replaces `Date.now()`. Then you move the time forward by 60 seconds.'],
      ['Ten countdowns on one page: ten timers?', 'That is no problem. With hundreds, one common timer that updates all of them is better.'],
      ['How do you survive a reload?', 'Store `endAt` in `sessionStorage`. As it is a moment and not a rest, it is still right after the reload.'],
      ['Why `setTimeout` and not `setInterval`?', 'Because each pause has a different length: always until the next whole second.'],
      ['There are 50 countdowns on a page. What do you change?', 'One timer for all of them, in a small store with `subscribe`. The first subscriber starts it, the last one stops it. Each countdown only calculates `endAt - now`.']
    ],
    quiz: [
      ['Why is counting ticks wrong?', 'They come late, and in a hidden tab only rarely.'],
      ['What do we store at the start?', 'The end moment: `Date.now() + duration`.'],
      ['What does 4200 ms show?', '5 seconds, because we round up.'],
      ['How do you see that it is paused?', '`endAt` is `null`.'],
      ['Where is the end reported?', 'In the tick that finds 0.'],
      ['Who decides whether an offer is over?', 'The server.'],
      ['When does a shared ticker stop its timer?', 'When the last listener has gone. Otherwise it would run for ever for nobody.']
    ],
    takeaways: [
      'Never count ticks, ask the clock.',
      'Store the end moment.',
      'Round up.',
      'Report the end in the tick, once.',
      'A date needs its time zone.'
    ],
    figures: [
      {
        id: 'states', viewBox: '0 0 360 170', title: 'Paused and running',
        desc: 'Paused: endAt null, left 42 seconds. Start leads to running: endAt is a moment. Pause leads back. Zero leads to over.',
        caption: 'Start and pause only change these two values.',
        svg: `${B(8, 20, 130, 56, 'f-grey', 'paused', 'endAt: null')}${B(222, 20, 130, 56, 'f-green', 'running', 'endAt: 10:05:00')}${A('M138 36 H218')}${T(180, 28, 'start', 'd-dim d-small d-mid')}${A('M222 62 H142')}${T(180, 80, 'pause', 'd-dim d-small d-mid')}${A('M287 76 V106')}${T(312, 96, 'zero', 'd-dim d-small d-mid')}${B(222, 110, 130, 50, 'f-yellow', 'over', 'onEnd, once')}${A('M222 135 L90 80')}`
      }
    ],
    steppers: [
      {
        id: 'note', viewBox: '0 0 360 160', title: 'The end stands firm',
        desc: 'Start at 10:00:00, end 10:01:00. Ticks at 10:00:01, then late at 10:00:14. The rest is always right.',
        svg: frames([['10:00:00', '60', 'Start. We note the end: 10:01:00. It does not change any more.', 'f-yellow'], ['10:00:01', '59', 'First tick: the end minus now is 59 seconds.', 'f-green'], ['10:00:14', '46', 'The tab was hidden, the next tick comes 12 seconds late. End minus now: 46. Still right.', 'f-green'], ['10:01:00', '0', 'End minus now is 0. Over, exactly on time.', 'f-blue']].map(([now, left, t, c]) => [t, `${B(8, 10, 160, 52, 'f-grey', now, 'now')}${B(192, 10, 160, 52, 'f-yellow', '10:01:00', 'end')}${A('M88 62 L160 92')}${A('M272 62 L200 92')}${B(110, 96, 140, 52, c, left + ' s', 'end minus now')}`]))
      }
    ],
    demos: [
      {
        title: 'Counted or calculated',
        intro: 'Start both. Then block the page a few times.',
        markup: `<div class="demo-controls"><button type="button" class="cd-s">Start 30 seconds</button><button type="button" class="cd-b">Block for 1.5 seconds</button></div><div class="demo-stage"><p>Counted: <b class="cd-a">30</b></p><p>With the clock: <b class="cd-c">30</b></p></div><p class="demo-readout cd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let t, n = 30, end = 0;
          G.put($('.cd-r'), 'Press Start.');
          function tick() { n--; const c = Math.max(0, Math.ceil((end - Date.now()) / 1000)); $('.cd-a').textContent = Math.max(0, n); $('.cd-c').textContent = c; if (c === 0 || !root.isConnected) clearInterval(t); if (c === 0) G.put($('.cd-r'), 'The clock says: over. The counted one still shows ' + Math.max(0, n) + '.'); }
          $('.cd-s').addEventListener('click', () => { clearInterval(t); n = 30; end = Date.now() + 30000; $('.cd-a').textContent = $('.cd-c').textContent = 30; t = setInterval(tick, 1000); G.put($('.cd-r'), 'Both are running. Now block the page several times.'); });
          $('.cd-b').addEventListener('click', () => { const x = Date.now() + 1500; while (Date.now() < x); G.put($('.cd-r'), 'The page stood still for 1.5 seconds. Compare the two numbers.'); });
        },
        read: 'You can also change to another tab for a while. The counted one falls further behind.'
      },
      {
        title: 'Round up or down?',
        intro: 'Move the time that is left.',
        markup: `<div class="demo-controls"><label>Left <input type="range" class="ru-w" min="0" max="3000" step="100" value="900"></label></div><div class="demo-stage"><p>Rounded down: <b class="ru-d"></b></p><p>Rounded up: <b class="ru-u"></b></p></div><p class="demo-readout ru-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const v = +$('.ru-w').value; $('.ru-d').textContent = '0:0' + Math.floor(v / 1000); $('.ru-u').textContent = '0:0' + Math.ceil(v / 1000); G.put($('.ru-r'), v + ' ms left. ' + (v > 0 && v < 1000 ? 'Rounded down it already says 0, although time is left.' : v === 0 ? 'Now both say 0.' : 'Next change of the upper display in ' + (v % 1000 || 1000) + ' ms.')); }
          $('.ru-w').addEventListener('input', draw); draw();
        },
        read: 'A stopwatch rounds down, a countdown rounds up.'
      }
    ],
    prereqs: [['stopwatch-laps', 'why the clock is asked'], ['stale-closure-countdown', 'why a countdown can stop at 59'], ['useeffect-deps-cleanup', 'effect and cleanup']],
    related: ['stopwatch-laps', 'stale-closure-countdown', 'react-19-2-activity-compiler', 'dates-time-zones', 'progress-bar', 'analog-clock'],
    staff: [
      'Say early what a page cannot do: ring while it is asleep.',
      'Use one clock for many countdowns on a screen.',
      'Let the server decide about the end, and agree on the grey zone of the last second.',
      'Pass the clock as an argument, so that a test can put the page to sleep.'
    ],
    sources: [
      ['MDN: Performance.now()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now'],
      ['MDN: setTimeout, delays and throttling', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout'],
      ['Chrome for Developers: heavy throttling of chained timers', 'https://developer.chrome.com/blog/timer-throttling-in-chrome-88'],
      ['React Docs: useEffectEvent', 'https://react.dev/reference/react/useEffectEvent'],
      ['MDN: the timer role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/timer_role'],
      ['MDN: date time string format', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date#date_time_string_format'],
      ['MDN: Screen Wake Lock API', 'https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API']
    ],
    portal: {
      good: ['Store the moment of the end and work out `end - now` in each tick: late ticks and hidden tabs do no harm. Round up, wait for the next whole second.', 'Two numbers in the state (`endAt`, `left`); the tick that finds zero reports the end once; `useEffectEvent` for the callback.'],
      code: { lang: 'jsx', tags: ['react', 'custom hooks', 'timers'], src: "useEffect(() => {\n  if (endAt === null) return;\n  let timer;\n  function tick() {\n    const rest = Math.max(0, endAt - Date.now());   // ask the clock\n    setLeft(rest);\n    if (rest === 0) { setEndAt(null); reportEnd(); return; }\n    timer = setTimeout(tick, rest % 1000 || 1000);\n  }\n  tick();\n  return () => clearTimeout(timer);\n}, [endAt]);" }
    }
  });
})();
