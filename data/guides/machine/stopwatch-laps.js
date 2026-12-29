(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('stopwatch-laps', {
    schema: 3,
    id: 'stopwatch-laps',
    track: 'machine',
    order: 10,
    level: 'Easy',
    title: 'Stopwatch (start, pause, reset, laps)',
    concepts: ['react', 'timers', 'useRef', 'requestAnimationFrame', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '30 min', needs: ['Start, pause, reset and laps', 'Correct time even if the tab was in the background', 'Timer stops when the component is removed', 'Readable time format'], hints: ['Do not count ticks. Store when the watch was started, and how much time was collected before.', 'The time is `banked + (now - startedAt)`.', 'Use `requestAnimationFrame` only to render again, and cancel it in the cleanup of the effect.'] },
    goal: 'After this guide you can build a stopwatch that is right even after ten minutes in the background, and explain why most first solutions are not.',
    ask: ['Build a stopwatch with **start, pause, reset and laps**.', 'Why does adding 10 to a counter every 10 milliseconds give a **wrong time**?', 'Where do you keep the start time: in **state** or in a **ref**?', 'How do you show the time of **each lap**, and mark the fastest and the slowest?'],
    plain: 'A stopwatch with the buttons Start, Pause, Lap and Reset. How do I build it so that the time is really right?',
    start: {
      know: 'You know state, and `useEffect` with a cleanup.',
      need: 'There is one single trap in this task, and nearly everybody falls into it. You find it in step 1. After that everything is simple.'
    },
    words: [
      ['Tick', 'One run of a timer.'], ['performance.now()', 'The time in milliseconds since the page was opened. It never jumps.'], ['startedAt', 'When was Start pressed the last time?'], ['banked', 'The time that was collected before the last pause.'], ['requestAnimationFrame', 'Runs a function before the next picture is drawn.'], ['Lap', 'A time in between, while the watch goes on.'], ['Split', 'The total time at a lap. The lap time is the difference.']
    ],
    big: [
      'Do not count. **Look at the clock.** A stopwatch only needs two numbers:',
      { figure: 'two' },
      { lines: { title: 'The time that is shown', lang: 'js', rows: [
        ['banked', 'What was collected before the last pause,'],
        ['+ (now - startedAt)', 'plus the time since the last start, if the watch is running.']
      ] } },
      'It does not matter how often you draw. Each time you calculate from the real clock, and the result is right.'
    ],
    lesson: [
      {
        title: 'The trap: counting',
        body: [
          { word: ['Tick', 'The first idea: add 10 every 10 milliseconds.'] },
          { lines: { title: 'Looks right, and is wrong', lang: 'js', rows: [
            ['setInterval(() => setMs(ms => ms + 10), 10);', '"Every 10 milliseconds, 10 more."']
          ] } },
          'A timer promises only "**not earlier** than 10 milliseconds". Often it is 12 or 15. In a background tab, the browser runs it only once a second, or even once a minute. After ten minutes the watch shows perhaps one.',
          { figure: 'late' },
          { demo: 0 },
          { think: { q: 'Would it be right with a tick of 1000 milliseconds?', a: 'It would be wrong more slowly. The small delays still add up, and in the background it is still wrong.' } }
        ]
      },
      {
        title: 'Looking at the clock',
        body: [
          { word: ['performance.now()', 'Better than `Date.now()` for measuring: if the computer corrects its clock, `Date.now()` jumps. This one does not.'] },
          { word: ['startedAt', '`null` means: the watch is not running.'] },
          { word: ['banked', 'At the beginning 0.'] },
          { lines: { lang: 'js', rows: [
            ['startedAt = performance.now();', '**Start:** remember the moment.'],
            ['banked = banked + performance.now() - startedAt;', '**Pause:** put the time since the start into the bank,'],
            ['startedAt = null;', 'and stop.'],
            ['banked = 0; startedAt = null;', '**Reset:** everything to the beginning.']
          ] } },
          { play: { id: 'two', title: 'Try it: with a clock of our own', task: 'We move the clock by hand. Which time comes out at the end? Then add one more pause of 60 seconds.', js: "let clock = 0;\nlet banked = 0;\nlet startedAt = null;\n\nconst time = () => banked + (startedAt === null ? 0 : clock - startedAt);\nconst start = () => { startedAt = clock; };\nconst pause = () => { banked = time(); startedAt = null; };\n\nstart();\nclock += 5000;\nconsole.log('running', time());\npause();\nclock += 60000;\nconsole.log('paused', time());\nstart();\nclock += 2000;\nconsole.log('running again', time());" } },
          { think: { q: 'The laptop sleeps for an hour while the watch is running. What does it show afterwards?', a: 'With `Date.now()`, the hour is counted. With `performance.now()` it depends on the system: some stop this clock during sleep. If it must be exact, use `Date.now()` and say why.' } }
        ]
      },
      {
        title: 'Which clock?',
        body: [
          'JavaScript has two clocks. Both give milliseconds, but they are made for different things.',
          { table: { title: 'Two clocks', head: ['', '`Date.now()`', '`performance.now()`'], rows: [
            ['counts from', '1 January 1970', 'the opening of the page'],
            ['can jump', '**yes**: if somebody changes the time, or the computer corrects its clock over the internet', 'no, it only runs forwards'],
            ['after a reload', 'goes on', 'begins at 0 again'],
            ['precision', 'whole milliseconds', 'parts of a millisecond'],
            ['good for', 'dates, "when did it happen?"', 'measuring, "how long did it take?"']
          ] } },
          'A computer clock is never exact. It compares itself with a time server from time to time and is then moved, by a few milliseconds or by some seconds. If this happens during a race, `Date.now()` would give a wrong time, perhaps even a negative one.',
          { play: { id: 'jump', title: 'Try it: the clock is corrected', task: 'Set the correction to `+60000`. Which mistake would nobody notice?', js: "let real = 0;                                   // the time that really passes\nlet correction = 0;                             // what the computer changes in its clock\nconst dateNow = () => 1_700_000_000_000 + real + correction;\nconst perfNow = () => real;                     // knows nothing about corrections\n\nconst startA = dateNow(), startB = perfNow();\nreal += 5000;                                   // 5 seconds pass\ncorrection = -7000;                             // the computer puts its clock back by 7 seconds\nconsole.log('with Date.now():       ', dateNow() - startA, 'ms');\nconsole.log('with performance.now():', perfNow() - startB, 'ms');" } },
          'Two details for the difficult questions. Browsers make `performance.now()` a little less exact on purpose, for example in steps of 0.1 milliseconds. Otherwise a page could measure other programs and guess secrets.',
          'And while a laptop **sleeps**, the clock stands still in some systems and runs on in others. If a stopwatch must be right after an hour of sleep, `Date.now()` is the safer choice.',
          { think: { q: 'You want to show when a lap was made: "at 14:32". Which clock?', a: '`Date.now()` or `new Date()`. `performance.now()` knows no time of day.' } }
        ]
      },
      {
        title: 'Drawing it',
        body: [
          { word: ['requestAnimationFrame', 'Fits better than an interval: it runs about 60 times per second, and stops in the background. That is fine, because we do not count.'] },
          { lines: { lang: 'jsx', rows: [
            ['const [now, setNow] = useState(0);', 'The last look at the clock. Only for drawing.'],
            ['useEffect(() => {', 'When the watch starts or stops:'],
            ['  if (startedAt === null) return;', 'Not running: draw nothing.'],
            ['  let frame = requestAnimationFrame(function tick() {', 'Before the next picture:'],
            ['    setNow(performance.now());', 'look at the clock, so React draws,'],
            ['    frame = requestAnimationFrame(tick);', 'and order the next picture.'],
            ['  });', 'The end of the function `tick`. From here on it calls itself again and again.'],
            ['  return () => cancelAnimationFrame(frame);', 'Pause or component gone: stop.'],
            ['}, [startedAt]);', 'Only when it starts or stops.']
          ] } },
          { think: { q: 'What happens without `cancelAnimationFrame`?', a: 'After a pause, the drawing goes on for nothing. After each new start there is one more loop, and the page gets slower and slower.' } }
        ]
      },
      {
        title: 'What happens in one picture',
        body: [
          '`requestAnimationFrame` sounds complicated, but it says only one thing: "Call me **just before** you draw the next picture."',
          'A normal screen draws 60 pictures per second, so one every 16.7 milliseconds. New ones draw 120. In each of these short moments the same happens:',
          { ordered: ['The browser calls all functions that are waiting for the next picture. Yours calls `setNow`.', 'React draws the component and changes one text in the page.', 'The browser calculates and paints the picture.', 'Your function has asked for the next picture again. So it goes on.'] },
          { table: { title: 'Timer or picture?', head: ['', '`setInterval(f, 10)`', '`requestAnimationFrame(f)`'], rows: [
            ['calls per second', 'up to 100', 'as many as the screen shows'],
            ['work for nothing', 'yes: 40 of 100 numbers are never seen', 'no'],
            ['tab in the background', 'about once per second', '**stands still**'],
            ['good for', 'things without a picture', 'everything that moves']
          ] } },
          '"Stands still in the background" would be terrible for a watch that **counts**. For ours it does not matter: when you come back, it looks at the clock, and the number is right at once.',
          { think: { q: 'Why must the function ask for the next picture each time?', a: '`requestAnimationFrame` calls only once. This is good: if you stop asking, everything stops by itself.' } }
        ]
      },
      {
        title: 'State or ref?',
        body: [
          'A popular question. Ask: does the page depend on it?',
          { table: { title: 'Where does what belong?', head: ['Value', 'Where', 'Why'], rows: [['`startedAt`', 'State', 'The button shows "Pause" or "Start" depending on it, and the effect needs it'], ['`banked`', 'State', 'Is part of the shown time'], ['The number of the frame', 'In the effect (or a ref)', 'Nobody sees it'], ['The laps', 'State', 'They are on the page']] } },
          'You can also find solutions with `startedAt` in a ref and an extra state `running`. This works too. But then two things must always fit together. With `startedAt === null` there is only one.',
          { think: { q: 'Do you need a state `running`?', a: 'No. `const running = startedAt !== null;` is calculated.' } }
        ]
      },
      {
        title: 'Laps',
        body: [
          { word: ['Lap', 'The user presses "Lap", and the watch goes on.'] },
          { word: ['Split', 'Store the **total time** at this moment. The time of the lap itself is the difference from the one before.'] },
          { play: { id: 'laps', title: 'Try it: lap times', task: 'The totals are in the list. Read how the differences come out. Which lap is the fastest?', js: "const totals = [4000, 9000, 12000, 20000];\n\nconst laps = totals.map((t, i) => t - (totals[i - 1] ?? 0));\nconst fastest = Math.min(...laps);\nconst slowest = Math.max(...laps);\n\nlaps.forEach((ms, i) => {\n  const mark = ms === fastest ? 'fastest' : ms === slowest ? 'slowest' : '';\n  console.log('Lap', i + 1, ms, mark);\n});" } },
          'Fastest and slowest are calculated and not stored. Show them only from the second lap on. And write the word, not only a colour.',
          { think: { q: 'Why store the totals and not the lap times?', a: 'Both work. With totals, nothing adds up wrongly, and you can calculate the lap time at any time. Say which one you take.' } }
        ]
      },
      {
        title: 'Showing the time nicely',
        body: [
          { play: { id: 'format', title: 'Try it: format', task: 'What does `padStart` do? Try 59999 and 3600000 too.', js: "function format(ms) {\n  const total = Math.floor(ms / 10);\n  const cents = String(total % 100).padStart(2, '0');\n  const sec = String(Math.floor(total / 100) % 60).padStart(2, '0');\n  const min = String(Math.floor(total / 6000)).padStart(2, '0');\n  return `${min}:${sec}.${cents}`;\n}\n\nconsole.log(format(0));\nconsole.log(format(1234));\nconsole.log(format(65430));" } },
          'Three details that make a good impression:',
          { ordered: ['`font-variant-numeric: tabular-nums` in the CSS: all digits are equally wide, so the number does not jiggle.', 'The running time is **not** a live region. A screen reader would talk without a break.', 'The buttons have clear words: "Start", "Pause", "Lap", "Reset".'] },
          { think: { q: 'Why `Math.floor` and not `Math.round`?', a: 'A watch must not show 1.00 before one second is over. And with rounding, 59.999 could become "00:60.00".' } }
        ]
      }
    ],
    deeper: [
      { title: 'What happens on a reload?', body: [
        'Everything is gone. If it should stay, store `banked` and the start in `localStorage`. But `performance.now()` begins at 0 again after a reload, so for this you need `Date.now()`.'
      ] },
      { title: 'Drawing less often', body: [
        '60 renders per second for one number are fine. If the list of laps is long, put the time into a small component of its own, so that the list does not render each time.'
      ] },
      { title: 'A countdown', body: [
        'The same idea the other way round: remember when it **ends**, and show `endsAt - now`. Again, no counting.'
      ] },
      { title: 'A hook of your own', body: [
        'Put the logic into `useStopwatch()`, which returns `{ ms, running, start, pause, reset }`. Then you can test it without the page and use it elsewhere.'
      ] }
    ],
    walk: [
      'The finished stopwatch:',
      { code: { label: 'Stopwatch.jsx', lang: 'jsx', src: "function format(ms) {\n  const total = Math.floor(ms / 10);\n  const two = n => String(n).padStart(2, '0');\n  return `${two(Math.floor(total / 6000))}:${two(Math.floor(total / 100) % 60)}.${two(total % 100)}`;\n}\n\nfunction Stopwatch() {\n  const [banked, setBanked] = useState(0);\n  const [startedAt, setStartedAt] = useState(null);\n  const [now, setNow] = useState(0);\n  const [totals, setTotals] = useState([]);\n\n  const running = startedAt !== null;\n  const read = clock => banked + (running ? Math.max(0, clock - startedAt) : 0);\n\n  useEffect(() => {\n    if (startedAt === null) return;\n    let frame = requestAnimationFrame(function tick() {\n      setNow(performance.now());\n      frame = requestAnimationFrame(tick);\n    });\n    return () => cancelAnimationFrame(frame);\n  }, [startedAt]);\n\n  function start() {\n    setStartedAt(performance.now());\n  }\n  function pause() {\n    setBanked(read(performance.now()));\n    setStartedAt(null);\n  }\n  function reset() {\n    setBanked(0);\n    setStartedAt(null);\n    setTotals([]);\n  }\n\n  const laps = totals.map((t, i) => t - (totals[i - 1] ?? 0));\n  const best = laps.length > 1 ? Math.min(...laps) : null;\n\n  return (\n    <section>\n      <p style={{ fontVariantNumeric: 'tabular-nums' }}>{format(read(now))}</p>\n      <button onClick={running ? pause : start}>{running ? 'Pause' : 'Start'}</button>\n      <button disabled={!running}\n        onClick={() => setTotals([...totals, read(performance.now())])}>Lap</button>\n      <button onClick={reset}>Reset</button>\n      <ol>\n        {laps.map((ms, i) => (\n          <li key={i}>{format(ms)} {ms === best && '(fastest)'}</li>\n        ))}\n      </ol>\n    </section>\n  );\n}", notes: [
        '**`read(clock)`** is the only calculation. Drawing, pause and lap use it.',
        '**In the click functions** we look at the clock again. `now` can be a few milliseconds old.',
        '**`Math.max(0, …)`**: directly after Start, `now` is still older than `startedAt`. Without this, a negative number would flash.',
        '**`key={i}`** is right here: laps are only added at the end and never sorted.'
      ] } }
    ],
    mistakes: [
      { wrong: 'Adding 10 every 10 milliseconds.', right: 'Remember the start, and calculate the difference from the clock.' },
      { wrong: 'Resetting the start time at a pause and losing the time.', right: 'Put the time so far into `banked` first.' },
      { wrong: 'A new loop at every start without stopping the old one.', right: 'Stop it in the cleanup of the effect.' },
      { wrong: 'Storing the fastest lap.', right: 'Calculate it from the laps.' },
      { wrong: 'Reading the running time aloud with `role="status"`.', right: 'Leave it silent. The user can read it at any time.' }
    ],
    say: [
      'I never count ticks, because timers come late and are slowed down in the background. I store when the watch was started and how much time was collected before. The time is banked plus now minus startedAt.',
      'requestAnimationFrame only draws. An effect starts the loop when the watch runs, and cancels it at a pause or when the component disappears. So the result is right even if hardly any pictures are drawn.',
      'For laps I store the total times and calculate the differences and the fastest one. startedAt is state, because the button depends on it, and running is just startedAt not equal to null.'
    ],
    follow: [
      ['Why `performance.now()` and not `Date.now()`?', 'It never jumps when the system time is corrected. For something that must survive a reload, I need `Date.now()`.'],
      ['How do you test it?', 'With fake timers that also replace the clock: press Start, move the clock by 5 seconds, press Pause, move it by a minute, and check that it still shows 5 seconds.'],
      ['How do you prevent the laps from rendering each time?', 'I put the time into a small component of its own, or wrap the list in `memo`.'],
      ['Would `setInterval` with 100 ms also be fine?', 'For drawing, yes, if I still calculate from the clock. It is even cheaper, if tenths of a second are enough.'],
      ['`Date.now()` or `performance.now()`?', 'For measuring `performance.now()`, because it never jumps when the computer corrects its time. For a time of day, or after a reload, `Date.now()`.']
    ],
    quiz: [
      ['Which two numbers does the stopwatch need?', 'The start time and the time collected so far.'],
      ['Start, 5 seconds, pause for a minute, start, 2 seconds. What does it show?', '7 seconds.'],
      ['What happens to `setInterval` in a background tab?', 'It is slowed down to once a second or less.'],
      ['How do you know whether the watch is running?', '`startedAt !== null`.'],
      ['Totals of 4, 9 and 12 seconds. How long was lap 3?', '3 seconds.'],
      ['What does the cleanup of the effect do?', '`cancelAnimationFrame`.'],
      ['The tab is in the background for five minutes while the watch runs. Is the time right afterwards?', 'Yes. Nothing was drawn, but the time is calculated from the clock and not counted.']
    ],
    takeaways: [
      'Do not count, look at the clock.',
      '`banked + (now - startedAt)`.',
      '`requestAnimationFrame` only draws. Stop it in the cleanup.',
      'Store the totals of the laps and calculate the rest.',
      'Digits of equal width, and no announcements while it runs.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 150', title: 'banked and startedAt',
        desc: 'A time line: 5 seconds running, a pause, then running since startedAt. The 5 seconds are in banked, the rest is now minus startedAt.',
        caption: 'Green counts, grey does not.',
        svg: `${B(6, 30, 120, 46, 'f-green', 'running', '5 s')}${B(130, 30, 100, 46, 'f-grey', 'pause')}${B(234, 30, 100, 46, 'f-green', 'running', '2 s')}${A('M66 80 V104')}${T(66, 124, 'banked = 5', 'd-text d-mid')}${T(284, 124, 'now - startedAt = 2', 'd-text d-mid')}${A('M284 80 V104')}${T(234, 20, 'startedAt', 'd-dim d-small d-mid')}${T(334, 20, 'now', 'd-dim d-small d-mid')}`
      },
      {
        id: 'late', viewBox: '0 0 360 150', title: 'Ticks come late',
        desc: 'Planned ticks at 10, 20, 30, 40. Real ticks at 13, 27, 41. After 41 milliseconds only 30 have been counted.',
        caption: 'Three ticks were counted, so 30. But 41 milliseconds are over.',
        svg: `${T(8, 22, 'planned', 'd-bold')}<path class="d-line" d="M10 44 H350"/>${[10, 20, 30, 40].map(t => `<circle class="f-grey" cx="${20 + t * 7}" cy="44" r="8"/>` + T(20 + t * 7, 68, String(t), 'd-dim d-small d-mid')).join('')}${T(8, 94, 'real', 'd-bold')}<path class="d-line" d="M10 114 H350"/>${[13, 27, 41].map(t => `<circle class="f-red" cx="${20 + t * 7}" cy="114" r="8"/>` + T(20 + t * 7, 138, String(t), 'd-dim d-small d-mid')).join('')}`
      }
    ],
    demos: [
      {
        title: 'Counting against looking',
        intro: 'Both watches run at the same time. Press "Block the page" a few times, or change to another tab for a while.',
        markup: `<div class="demo-controls"><button type="button" class="st-g">Start</button><button type="button" class="st-b">Block the page for 1 s</button><button type="button" class="st-z">Reset</button></div><div class="demo-stage"><p>Counts ticks: <b class="st-c">0.00</b> s</p><p>Looks at the clock: <b class="st-k">0.00</b> s</p></div><p class="demo-readout st-r" aria-live="polite">Press Start.</p>`,
        css: '.st-c,.st-k{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s); let id = null, ticks = 0, banked = 0, at = 0;
          const time = () => banked + (id === null ? 0 : performance.now() - at);
          function draw() { $('.st-c').textContent = (ticks / 100).toFixed(2); $('.st-k').textContent = (time() / 1000).toFixed(2); }
          function stop() { banked = time(); clearInterval(id); id = null; $('.st-g').textContent = 'Start'; }
          $('.st-g').addEventListener('click', () => {
            if (id !== null) { stop(); draw(); G.put($('.st-r'), 'The counting watch is ' + ((banked - ticks * 10) / 1000).toFixed(2) + ' seconds behind.'); return; }
            at = performance.now(); $('.st-g').textContent = 'Pause'; id = setInterval(() => { if (!root.isConnected) return clearInterval(id); ticks++; draw(); }, 10); G.put($('.st-r'), 'Both are running.');
          });
          $('.st-b').addEventListener('click', () => { const end = performance.now() + 1000; while (performance.now() < end); G.put($('.st-r'), 'For one second, no tick could run.'); });
          $('.st-z').addEventListener('click', () => { if (id !== null) stop(); ticks = 0; banked = 0; draw(); G.put($('.st-r'), 'Press Start.'); });
        },
        read: 'The first watch misses every tick that could not run. The second one makes up for it at the next look.'
      }
    ],
    prereqs: [['react-basics', 'components, state and events'], ['usestate-vs-useref', 'state or ref?'], ['useeffect-deps-cleanup', 'when the cleanup runs']],
    related: ['stale-closure-countdown', 'usestate-vs-useref', 'useeffect-deps-cleanup', 'countdown-timer', 'counter-quantity-stepper'],
    staff: [
      'Say how exact the watch can be, and what limits it.',
      'Keep the value that changes every frame in the smallest component.',
      'Choose the clock by what must be survived: clock changes, or reload and sleep.',
      'Treat saved data as untrusted input.'
    ],
    sources: [
      ['MDN: performance.now()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now'],
      ['MDN: setTimeout, timeouts in inactive tabs', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout'],
      ['MDN: requestAnimationFrame', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame'],
      ['W3C: High Resolution Time', 'https://www.w3.org/TR/hr-time-3/'],
      ['W3C High Resolution Time, issue 115 on sleep and other points', 'https://github.com/w3c/hr-time/issues/115'],
      ['React Docs: Referencing values with refs', 'https://react.dev/learn/referencing-values-with-refs'],
      ['React Docs: StrictMode', 'https://react.dev/reference/react/StrictMode'],
      ['MDN: ARIA timer role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/timer_role'],
      ['W3C ARIA APG: Button pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/button/'],
      ['MDN: font-variant-numeric', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric']
    ],
    portal: { good: ['Never count ticks. Keep `startedAt` and `banked`, read `performance.now()` in the handlers, and let a frame loop only redraw.', 'Cancel the frame in the effect cleanup, store lap totals, and keep the running time out of live regions.'], code: { lang: 'jsx', tags: ['react', 'machine coding', 'timers'], src: 'const ms = banked + (startedAt === null ? 0 : now - startedAt);\nuseEffect(() => {\n  if (startedAt === null) return;\n  let frame = requestAnimationFrame(function tick() { setNow(clock()); frame = requestAnimationFrame(tick); });\n  return () => cancelAnimationFrame(frame);\n}, [startedAt]);' } },
  });
})();
