(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the click, the three values that are stored, and what the screen shows.
  const fr = (click, button, startedAt, banked, screen, laps, note, k = 'd-dim') => `${T(360, 20, click, 'd-title d-mid')}
    ${[['main button', button, 'f-grey'], ['startedAt', startedAt, startedAt === 'null' ? 'f-grey' : 'f-yellow'], ['banked', banked, 'f-green'], ['on screen', screen, 'f-blue']].map(([name, v, c], i) => `${T(92 + i * 179, 46, name, 'd-bold d-mid')}${B(14 + i * 179, 54, 156, 50, c, [v, M])}`).join('')}
    ${T(14, 136, 'laps (stored totals)', 'd-bold')}${B(196, 116, 512, 32, 'f-none', [laps, M])}${T(360, 182, note, k + ' d-mid')}`;
  const bar = (y, label, value, ms, c) => `${T(12, y + 19, label, 'd-text')}<rect class="${c}" x="250" y="${y}" width="${(ms / 60000 * 390).toFixed(1)}" height="28" rx="3"/>${T(252 + ms / 60000 * 390 + 6, y + 19, value, M)}`;
  const tx = ms => 30 + ms / 123000 * 660;
  const seg = (a, b, y, c) => `<rect class="${c}" x="${tx(a).toFixed(1)}" y="${y}" width="${(tx(b) - tx(a)).toFixed(1)}" height="40" rx="4"/>`;

  registerGuide('stopwatch-laps', {
    schema: 2,
    id: 'stopwatch-laps', track: 'machine', order: 10, level: 'Easy',
    title: 'Stopwatch (start, pause, reset, laps)',
    concepts: ['react', 'timers', 'useRef', 'requestAnimationFrame', 'machine coding'],
    build: {
      time: '30 min',
      needs: [
        'Start, pause, reset and laps',
        'Correct time even if the tab was in the background',
        'Timer stops when the component is removed',
        'Readable time format'
      ]
    },
    verified: '2026-12-24',
    goal: 'At a school sports day, a parent times the egg-and-spoon relay on a laptop. By the end of this guide you will be able to build that stopwatch in React with start, pause, resume, reset and laps, explain why a timer must never count its own ticks, keep the time right when the tab was hidden, stop the screen updates when the component goes away, and show the time in a form that a person can read at a glance.',
    question: ['Stopwatch (start, pause, reset, laps).'],
    ask: [
      'Build a stopwatch with **start, pause, reset and laps**.',
      'Why does adding 10 to a counter every 10 milliseconds give a **wrong time**?',
      'Where do you keep the start time: in **state** or in a **ref**?',
      'How do you show the time of **each lap**, and mark the fastest and the slowest?'
    ],
    plain: 'Make a stopwatch on a web page. It must tell the truth, even when the browser is busy or you are looking at another tab. How do you measure the time, and how do you show it?',
    expects: [
      'That you **measure** time from two readings of a clock and do not count ticks.',
      'That you know which values must **cause a render** and which need not.',
      'That you **stop** the frame loop on pause and when the component is removed.',
      'That pause and resume lose no time and add no time.',
      'That the buttons have clear names and a screen reader is **not** flooded with the running time.'
    ],
    words: [
      ['Render', 'One call of your component function. React then updates the page with what the function returned.'],
      ['State', 'Values that React remembers between renders. Changing one with its setter causes a new render.'],
      ['Ref', 'A box, `ref.current`, that lasts as long as the component. Changing it causes no render.'],
      ['Effect', 'Code passed to `useEffect`. React runs it after the screen is updated. It is used to start things outside React, such as a timer.'],
      ['Cleanup', 'The function that an effect returns. React calls it before the effect runs again and when the component is removed.'],
      ['Timer', 'A request to the browser to call your function later, made with `setTimeout` or `setInterval`.'],
      ['Tick', 'One call that such a timer makes.'],
      ['Drift', 'The growing gap between what a counter of ticks says and the real time.'],
      ['Throttling', 'The browser running timers less often on purpose, to save power, usually in tabs that you cannot see.'],
      ['`performance.now()`', 'The number of milliseconds since the page started, as read from a clock that only goes forwards.'],
      ['`Date.now()`', 'The number of milliseconds since 1 January 1970, as read from the clock of the computer, which can be changed.'],
      ['`requestAnimationFrame`', 'Asks the browser to call your function just before it next draws the screen, often 60 times a second.'],
      ['Lap', 'A time saved while the watch goes on running. In a relay it is the moment one runner hands over.'],
      ['StrictMode', 'A development tool of React that runs some code twice, to show effects that do not clean up properly.']
    ],
    prereqs: [['react-basics', 'components, state and events'], ['usestate-vs-useref', 'what a ref is and why changing it draws nothing'], ['useeffect-deps-cleanup', 'when an effect runs and when its cleanup runs']],
    analogy: {
      title: 'the chalk marks on the gym clock',
      paras: [
        'At the sports day, Mr Kaya has no stopwatch, only the big clock on the wall of the gym. One way to time a race is to count "one, two, three" aloud. If a child asks him a question, he stops counting for a moment, and those seconds are gone for good. That is a program that counts ticks.',
        'The better way: when the race starts, he writes down what the wall clock shows. Whenever somebody asks, he looks up and subtracts. He may talk, turn his back or go for tea, and the answer is still right. For a break, he writes down how much race time has passed so far, and at the restart he notes the clock again. Our code keeps exactly these two notes: the time collected so far, and when the present run began.'
      ]
    },
    figures: [
      {
        id: 'ticks', viewBox: '0 0 720 236', title: 'Sixty real seconds, as a tick counter saw them',
        desc: 'Four bars drawn to scale, measured in headless Chrome 159. Real time is 60.00 seconds. A counter that adds 10 milliseconds per tick shows 59.99 seconds in an idle visible page, 48.04 seconds when the page is busy a quarter of the time, and 0.80 seconds in a hidden tab.',
        caption: 'The counter looks fine on your own screen. In a **busy** page it loses 12 seconds, and in a **hidden** tab almost everything.',
        svg: `${T(360, 22, 'count += 10, asked for every 10 ms', 'd-mono d-mid')}
          ${bar(40, 'real time', '60.00 s', 60000, 'f-green')}${bar(84, 'idle, visible page', '59.99 s', 59990, 'f-blue')}${bar(128, 'busy, visible page', '48.04 s', 48040, 'f-orange')}${bar(172, 'hidden tab', '0.80 s', 800, 'f-red')}${T(360, 228, 'one run each, headless Chrome 159 on an Apple M5', S + ' d-mid')}`
      },
      {
        id: 'sum', viewBox: '0 0 720 186', title: 'Two runs and a break',
        desc: 'A time line of the page clock from 0 to 123,000 milliseconds, drawn to scale. The watch runs from 5,000 to 25,000, which is 20 seconds. It is paused from 25,000 to 85,000 while a dog is on the field. It runs again from 85,000 to 123,000, which is 38 seconds. The race time is 20 plus 38, so 58 seconds.',
        caption: 'Race time is **banked** plus the present run. The break is in neither of them, so nobody has to subtract it.',
        svg: `${seg(5000, 25000, 58, 'f-green')}${seg(25000, 85000, 58, 'f-grey d-dash')}${seg(85000, 123000, 58, 'f-blue')}${L(`M${tx(0)} 98 H${tx(123000)}`)}
          ${T(tx(15000), 84, '20 s', 'd-bold d-mid')}${T(tx(55000), 84, 'paused: not counted', 'd-dim d-mid')}${T(tx(104000), 84, '38 s', 'd-bold d-mid')}
          ${[5000, 25000, 85000, 123000].map(t => `${L(`M${tx(t)} 98 V108`)}${T(tx(t), 124, t.toLocaleString('en-GB'), M + ' d-mid d-small')}`).join('')}
          ${T(tx(15000), 40, 'banked = 20,000', 'd-good d-mid')}${T(tx(104000), 40, 'now − startedAt', 'd-accent d-mid')}${T(360, 160, '20,000 + 38,000 = 58,000 ms = 00:58.00', 'd-mono d-mid')}${T(360, 180, 'numbers under the line: performance.now() in milliseconds', S + ' d-mid')}`
      },
      {
        id: 'parts', viewBox: '0 0 720 222', title: 'Who renders, and how often',
        desc: 'The panel holds startedAt, banked and laps as state, which change only when a button is pressed. It passes the watch object to the RaceTime component. RaceTime holds one state value called now, which changes about 60 times a second while the watch runs, so only the digits are rendered that often.',
        caption: 'The value that changes 60 times a second lives in the **smallest** component that needs it.',
        svg: `${B(14, 40, 300, 130, 'f-blue', ['StopwatchPanel', 'd-bold'], ['startedAt, banked, laps', M], ['buttons, status, lap table', S])}${T(164, 196, 'renders on a click', 'd-good d-mid')}
          ${B(430, 60, 276, 90, 'f-yellow', ['RaceTime', 'd-bold'], ['now', M], ['the big digits', S])}${T(568, 196, 'renders about 60 times a second', 'd-warn d-mid')}${A('M314 105 H424')}${T(370, 92, 'watch', M + ' d-mid')}`
      },
      {
        id: 'laps', viewBox: '0 0 720 200', title: 'Store totals, work out lap times',
        desc: 'A bar drawn to scale, from 0 to 57.31 seconds, in four parts for the four runners of the relay. The stored totals are 12.48, 28.03, 39.75 and 57.31 seconds. The lap times are the differences: Noor 12.48, Theo 15.55, Priya 11.72, the fastest, and Sam 17.56, the slowest.',
        caption: 'Only the four **totals** are stored. Each lap time is a subtraction, done while drawing.',
        svg: (() => { const x = t => 20 + t / 57310 * 680, tot = [0, 12480, 28030, 39750, 57310]; return `${[['Noor', '12.48', 'f-grey'], ['Theo', '15.55', 'f-grey'], ['Priya', '11.72', 'f-green'], ['Sam', '17.56', 'f-red']].map(([n, v, c], i) => `<rect class="${c}" x="${x(tot[i]).toFixed(1)}" y="70" width="${(x(tot[i + 1]) - x(tot[i])).toFixed(1)}" height="50" rx="3"/>${T((x(tot[i]) + x(tot[i + 1])) / 2, 92, n, 'd-bold d-mid')}${T((x(tot[i]) + x(tot[i + 1])) / 2, 112, v, M + ' d-mid')}`).join('')}${tot.slice(1).map((t, i) => `${L(`M${x(t).toFixed(1)} 58 V70`)}${T(x(t) - 2, 50, ['12.48', '28.03', '39.75', '57.31'][i], M + ' d-end')}`).join('')}${T(20, 24, 'stored totals, in seconds', 'd-dim')}${T(x((28030 + 39750) / 2), 144, 'fastest', 'd-good d-mid')}${T(x((39750 + 57310) / 2), 144, 'slowest', 'd-bad d-mid')}${T(360, 180, 'lap 3 = 39.75 − 28.03 = 11.72', 'd-mono d-mid')}`; })()
      },
      {
        id: 'clocks', viewBox: '0 0 720 208', title: 'Two clocks, two weaknesses',
        desc: 'A table comparing performance.now and Date.now. When the computer clock is changed, performance.now is not affected and Date.now jumps. After a reload performance.now starts again near zero and Date.now goes on. While the computer sleeps performance.now stops in many browsers, and Date.now goes on.',
        caption: 'Use `performance.now()` for a short race, and `Date.now()` when the time must **survive** a reload or a sleeping laptop.',
        svg: `${T(360, 28, 'performance.now()', M + ' d-mid')}${T(584, 28, 'Date.now()', M + ' d-mid')}${[['the clock is changed', 'not affected', 'jumps', 'f-green', 'f-red'], ['the page reloads', 'starts near 0 again', 'goes on', 'f-red', 'f-green'], ['the computer sleeps', 'may stand still', 'goes on', 'f-yellow', 'f-green']].map(([a, b, c, k, j], i) => `${T(14, 71 + i * 54, a, 'd-bold')}${B(252, 44 + i * 54, 216, 44, k, b)}${B(484, 44 + i * 54, 224, 44, j, c)}`).join('')}`
      }
    ],
    steppers: [{
      id: 'relay', viewBox: '0 0 720 200', title: 'The relay, click by click',
      desc: 'Seven frames. The watch is idle. It is started when the page clock reads 5,000. A lap at 17,480 stores the total 12,480. A pause at 25,000 banks 20,000. A resume at 85,000 sets a new start. A lap at 93,030 stores 28,030. After two more laps a pause at 123,000 banks 58,000, so the watch shows 00:58.00.',
      svg: `<g class="step-frame" data-caption="Step 1: the page is open and nothing has been pressed. There is no start time, nothing is banked and there are no laps.">${fr('before the race', 'Start', 'null', '0', '00:00.00', '[ ]', 'two values are enough to know the time')}</g>
        <g class="step-frame" data-caption="Step 2: the whistle. The page clock reads 5,000 ms, and that number is saved as startedAt. Nothing counts anything. The screen is worked out from the clock at each frame.">${fr('Start, clock at 5,000', 'Pause', '5000', '0', 'running', '[ ]', 'screen = 0 + (now − 5,000)')}</g>
        <g class="step-frame" data-caption="Step 3: Noor hands over. The clock reads 17,480, so the total is 12,480 ms. It goes into the list of laps. The watch is not touched and keeps running.">${fr('Lap, clock at 17,480', 'Pause', '5000', '0', '00:12.48', '[12480]', '17,480 − 5,000 = 12,480', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: a dog runs onto the field at 25,000 ms and the judge stops the race. The 20,000 ms of this run are added to banked, and startedAt is set to null.">${fr('Pause, clock at 25,000', 'Resume', 'null', '20000', '00:20.00', '[12480]', 'banked = 0 + (25,000 − 5,000)', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: a minute later the dog is gone. Resume only saves a new start time. The minute of the break appears nowhere, so there is nothing to take away.">${fr('Resume, clock at 85,000', 'Pause', '85000', '20000', 'running', '[12480]', 'screen = 20,000 + (now − 85,000)')}</g>
        <g class="step-frame" data-caption="Step 6: Theo hands over at 93,030 ms. The total is 20,000 plus 8,030, which is 28,030. The lap is 28,030 minus 12,480, so 15.55 seconds.">${fr('Lap, clock at 93,030', 'Pause', '85000', '20000', '00:28.03', '[12480, 28030]', '20,000 + (93,030 − 85,000) = 28,030', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: Priya and Sam have finished, at totals 39,750 and 57,310. The judge presses Pause a moment later, at 123,000 ms. The watch shows 00:58.00 and keeps the four laps.">${fr('Pause, clock at 123,000', 'Resume', 'null', '58000', '00:58.00', '[12480, 28030, 39750, 57310]', '20,000 + (123,000 − 85,000) = 58,000', 'd-warn')}</g>`
    }],
    bigPicture: [
      'The screen of a stopwatch is simple: big digits, three buttons and a list. The difficulty is in one question, "what is the time now?". The wrong answer asks the browser to call a function every 10 milliseconds and adds 10 each time. The right answer reads a clock when the watch starts, reads it again when it needs the time, and subtracts.',
      'Then pause is a sum and a lap is a saved number. Say this early in the interview: "Timers are for drawing, the clock is for measuring."',
      'The guide `stale-closure-countdown` shows another timer trap, a countdown stuck at 59. Here the problem is not an old value but a wrong way of measuring.'
    ],
    stepsIntro: ['The plan for thirty minutes: agree on the rules (3 minutes), the two stored values with start and pause (8), the frame loop with its cleanup (5), laps and the time format (7), then buttons, status text and reset (7). If time runs short, leave out the fastest and slowest marks first. Never leave out the cleanup.'],
    steps: [
      {
        title: 'agree on the rules before you type',
        body: [
          'Ask a few short questions. Does Reset work while the watch runs? Does a lap stop the watch? How precise is the display? What happens after an hour? Here the answers are: Reset works only when stopped, a lap never stops the watch, the display shows hundredths, and hours appear only when needed.',
          'Then say what the four requirements mean in code, and start with the plain functions `format` and `lapRows`. **Start, pause, reset and laps**: three buttons and a list. **Correct time after a hidden tab**: measure with a clock. **The timer stops when the component is removed**: an effect with a cleanup. **A readable format**: minutes, seconds and hundredths, as in `00:12.48`.'
        ]
      },
      {
        title: 'do not count ticks',
        body: [
          'The tempting code is `setInterval(() => setMs(m => m + 10), 10)`. The number 10 in it is only a request. A browser calls the function **no sooner** than that, and often later. A busy page makes it wait, and a page that the reader cannot see is slowed down on purpose.',
          { figure: 'ticks' },
          'In the test, the busy page worked for 50 ms out of every 200 ms. In the hidden tab the calls came about once a second at first, and then about once a minute: the counter showed 0.80 s after one minute and only 0.84 s after four.',
          { table: { title: 'Chrome and timers in pages you cannot see (from MDN)', head: ['Situation', 'How often a repeating timer may run'], rows: [['Page is visible', 'About as often as asked'], ['Page is hidden', 'Once a second'], ['Hidden for more than 5 minutes, silent, and a chain of timers', 'Once a minute']], note: 'The test reached the slowest rate sooner than this table says. Treat every such limit as something that may change.' } },
          'A bigger step does not cure it. A counter that adds 100 every 100 ms showed 6.60 seconds after 60 in the hidden tab. A late call is never made up.'
        ]
      },
      {
        title: 'store a start time and a banked time',
        body: [
          'Keep two values. `startedAt` is the clock reading when the present run began, or `null` when the watch is stopped. `banked` is the time from all earlier runs. The race time is then `banked`, plus `now − startedAt` if the watch is running.',
          { figure: 'sum' },
          'The clock is `performance.now()`. It counts milliseconds since the page started and it never goes backwards. Somebody changing the time of the laptop in the middle of a race does not affect it. The code rounds each reading to a whole millisecond, so that the later subtractions have no long decimal tails.',
          { stepper: 'relay' },
          'The button handlers read the clock **themselves**. The digits on the screen were drawn a moment ago and are already old. If Pause used the number from the last drawing, each pause would lose a little, and in a hidden tab it could lose a lot.',
          'Should these values be state or refs? They are **state**, because the screen depends on them: the button names, the digits and the table. React also asks you not to read `ref.current` while rendering. A ref suits a value that only handlers or effects need. Here the one such value, the frame id, is a local variable inside the effect.'
        ]
      },
      {
        title: 'draw the time, and stop drawing',
        body: [
          'While the watch runs, the digits must change although nobody clicks. So an effect starts a loop with `requestAnimationFrame`. Each frame reads the clock into a state value called `now`, which causes a render, and asks for the next frame.',
          { figure: 'parts' },
          'Put this loop into a small component of its own, `RaceTime`. If `now` lived in the big component, the buttons and the whole lap table would be rendered 60 times a second for nothing. When the watch is stopped, the effect returns at once and no frame is requested.',
          { table: { title: 'Two ways to refresh the digits', head: ['Point', '`requestAnimationFrame`', '`setInterval`'], rows: [['How often', 'Before each screen drawing, 60 a second in the test', 'What you ask for, at best'], ['Hidden tab', 'No calls at all in the test', 'About once a second'], ['Good for', 'Hundredths that move smoothly', 'A display of whole seconds']], note: 'Both are only for drawing. The time itself always comes from the clock.' } },
          'No frames in a hidden tab is fine, because nobody is looking. When the reader comes back, the first frame reads the clock and shows the right time. In the test, the watch showed `00:00.99` through 30 seconds hidden and `00:31.50` just after the return.',
          'The **cleanup** of the effect calls `cancelAnimationFrame`. It runs on pause, because `startedAt` changes, and when the component is removed. This meets "the timer stops when the component is removed". Without the cleanup the loop goes on after removal, and the test in the third walk fails. StrictMode also runs effects twice when a component first appears, which matters for a watch that appears already running.'
        ]
      },
      {
        title: 'keep lap totals, and format the time',
        body: [
          'When the Lap button is pressed, save the **total** race time, not the length of the lap. The lap time is the total minus the total before. One list of numbers is then the only truth, and nothing can disagree with it.',
          { figure: 'laps' },
          'The fastest and slowest laps are found while drawing, with `Math.min` and `Math.max`. With one lap, or with all laps equal, nothing is marked. Mark them with a **word** as well as a colour, because not everybody sees the difference between red and green.',
          'The format has three rules. Round **down**, so the watch never shows a time that has not happened yet: 59,999 ms is `00:59.99` and never `00:60.00`. Pad each part with a zero. Add hours only from one hour on.',
          { table: { title: 'What format returns', head: ['Milliseconds', 'Shown', 'Comment'], rows: [['`12480`', '`00:12.48`', 'The first leg of the relay'], ['`59999`', '`00:59.99`', 'Cut down, not rounded up'], ['`60000`', '`01:00.00`', 'Carries into minutes'], ['`3723450`', '`1:02:03.45`', 'The whole afternoon, over an hour']], note: 'A tempting short cut, `(ms / 1000).toFixed(2)`, rounds 59.999 up to "60.00".' } },
          'There is a small trap with laps. Say the totals are 10,005 and 20,010 ms. Shown, they are 10.00 and 20.01. The second lap is 10,005 ms, which alone would show as 10.00, and 10.00 plus 10.00 is not 20.01. So `lapRows` first cuts each total to hundredths and then subtracts. The second lap shows 10.01, and the table adds up.'
        ]
      },
      {
        title: 'name the buttons and keep quiet',
        body: [
          'The main button changes its name: **Start**, then **Pause**, then **Resume**. Do not add `aria-pressed` here: the W3C says a toggle button keeps the same label, and a button whose label changes does not need that attribute.',
          'Some watches put Lap and Reset on one button. That has a nasty risk: a judge who stops the watch and then presses "Lap" once more wipes the whole race. So this design keeps them apart.',
          'A button that cannot be used gets `aria-disabled="true"` and its handler does nothing. The attribute `disabled` can throw away the focus, as the guide `counter-quantity-stepper` shows. After Reset, the focus stays on the Reset button.',
          'The big digits have `role="timer"` and the name "Race time". This role does **not** announce changes by itself, and you must not change that with `aria-live`. A screen reader that reads a new number many times a second is unusable. Instead a `role="status"` line says the things that matter: "Lap 1: 00:12.48", "Paused at 00:20.00", "Stopwatch reset".',
          'Finally add `font-variant-numeric: tabular-nums`. It gives every digit the same width, so the number does not wobble while it runs. In one test at 40 px, `11:11.11` was 124 px wide and `00:00.00` 165 px. With the property both were 165 px. The font must support it.'
        ]
      },
      {
        title: 'know what a reload and a sleeping laptop do',
        body: [
          { figure: 'clocks' },
          'A reload starts `performance.now()` again near zero, and the state is gone. To keep the race, save it, and use `Date.now()`, which means the same before and after. The fourth walk does this: it saves the whole watch object after each change.',
          'Sleep is harder. MDN says that the specification expects `performance.now()` to keep ticking while the computer sleeps, and that only browsers on Windows appear to do so. The current text of the specification does not spell this out, and a request to add it was still open when this guide was checked. So if the judge closes the laptop lid during a long event, the page clock may lose that time.',
          'For a one-minute relay this hardly matters. For an hour-long fun run, use `Date.now()` and accept that a change of the computer clock moves the race time with it.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to say while you type' },
      { ordered: ['"I store when this run started and what was banked before."', '"Timers only redraw. The clock measures."', '"The handlers read the clock, not the screen."', '"The effect cancels its frame, so nothing is left running."', '"I store lap totals and work out the lap times."'] },
      { h3: 'How to test it' },
      'Use the fake timers of your test tool, so that a minute passes in an instant. In Vitest, ask it to fake `performance`, `Date`, `requestAnimationFrame` and `cancelAnimationFrame` by name. Then check the four things that matter: a pause is not counted, lap times are right, Reset does nothing while running, and no frame is waiting after the component is removed. The third walk does all of this.'
    ],
    staffIntro: 'A staff-level answer says how exact the watch really is, what it costs, and what it must not be used for.',
    staffPoints: [
      { title: 'A click can be handled late', body: [
        'If the page is busy when the judge clicks, the handler runs afterwards and reads a later clock. The event itself remembers when it happened, in `event.timeStamp`, on the same scale as `performance.now()`. In a test, a click made about 150 ms into a 500 ms block had a `timeStamp` of 151 and was handled at 501.',
        'Using `timeStamp` removes that delay, but not the time a person needs to react. A button also reacts to Enter when the key goes down, and to Space when it comes up, so the two keys do not give quite the same instant.'
      ] },
      { title: 'Count the renders', body: [
        'A loop at 60 frames a second calls the `RaceTime` function 60 times a second. That is cheap for one short line of text. On a page with twenty running watches, share one loop, or lower the rate. Showing only tenths, ten updates a second are enough, and the measuring does not change at all.'
      ] },
      { title: 'This is not official timing', body: [
        'A web page timed by hand is right for a school field, not for a record. If the results matter, let a server keep a copy.'
      ] },
      { title: 'Saved data can be wrong', body: [
        'Text in `localStorage` can be old, broken or changed by hand, and storage can be blocked or full. So read it inside `try`, check that the values have the right types, and fall back to an empty watch. Put a version number in the key, for the day the shape changes.'
      ] }
    ],
    walks: [
      { label: 'stopwatch.jsx: the whole component', lang: 'jsx', code: "import { useEffect, useId, useState } from 'react';\n\nexport const IDLE = { startedAt: null, banked: 0, laps: [] };\nconst pageClock = () => Math.round(performance.now()); // whole milliseconds\nconst cut = ms => ms - (ms % 10); // down to whole hundredths\n\nexport function format(ms) {\n  const two = n => String(n).padStart(2, '0');\n  const cs = Math.floor(ms / 10);\n  const h = Math.floor(cs / 360000);\n  const m = Math.floor(cs / 6000) % 60;\n  const s = Math.floor(cs / 100) % 60;\n  return `${h ? `${h}:` : ''}${two(m)}:${two(s)}.${two(cs % 100)}`;\n}\n\nexport function lapRows(totals) {\n  const rows = totals.map((total, i) => ({\n    n: i + 1, total, time: cut(total) - cut(totals[i - 1] ?? 0)\n  }));\n  const times = rows.map(row => row.time);\n  const min = Math.min(...times), max = Math.max(...times);\n  return rows.map(row => ({ ...row,\n    mark: min === max ? '' : row.time === min ? 'fastest'\n      : row.time === max ? 'slowest' : '' }));\n}\n\nconst elapsed = (watch, now) => watch.banked +\n  (watch.startedAt === null ? 0 : Math.max(0, now - watch.startedAt));\n\n// The only part that renders on every frame.\nfunction RaceTime({ watch, clock }) {\n  const [now, setNow] = useState(0);\n  const { startedAt } = watch;\n\n  useEffect(() => {\n    if (startedAt === null) return;\n    let frame = requestAnimationFrame(function tick() {\n      setNow(clock());\n      frame = requestAnimationFrame(tick);\n    });\n    return () => cancelAnimationFrame(frame);\n  }, [startedAt, clock]);\n\n  return (\n    <div role=\"timer\" aria-label=\"Race time\" className=\"time\">\n      {format(elapsed(watch, now))}\n    </div>\n  );\n}\n\nexport function StopwatchPanel({ watch, setWatch, clock }) {\n  const id = useId();\n  const [note, setNote] = useState('');\n  const running = watch.startedAt !== null;\n  const used = running || watch.banked > 0;\n\n  function toggle() {\n    const now = clock();\n    if (running) {\n      const banked = elapsed(watch, now);\n      setWatch({ ...watch, startedAt: null, banked });\n      setNote(`Paused at ${format(banked)}`);\n    } else {\n      setWatch({ ...watch, startedAt: now });\n      setNote('');\n    }\n  }\n\n  function lap() {\n    if (!running) return;\n    const laps = [...watch.laps, elapsed(watch, clock())];\n    setWatch({ ...watch, laps });\n    const row = lapRows(laps).at(-1);\n    setNote(`Lap ${row.n}: ${format(row.time)}`);\n  }\n\n  function reset() {\n    if (running || !used) return;\n    setWatch(IDLE);\n    setNote('Stopwatch reset');\n  }\n\n  return (\n    <section className=\"stopwatch\" aria-labelledby={id}>\n      <h2 id={id}>Relay timer</h2>\n      <RaceTime watch={watch} clock={clock} />\n      <div className=\"buttons\">\n        <button type=\"button\" onClick={toggle}>\n          {running ? 'Pause' : used ? 'Resume' : 'Start'}\n        </button>\n        <button type=\"button\" onClick={lap} aria-disabled={!running}>\n          Lap\n        </button>\n        <button type=\"button\" onClick={reset}\n          aria-disabled={running || !used}>\n          Reset\n        </button>\n      </div>\n      <p role=\"status\">{note}</p>\n      {watch.laps.length > 0 && (\n        <table>\n          <caption>Laps, newest first</caption>\n          <thead>\n            <tr><th scope=\"col\">Lap</th><th scope=\"col\">Lap time</th>\n              <th scope=\"col\">Total</th><th scope=\"col\">Note</th></tr>\n          </thead>\n          <tbody>\n            {lapRows(watch.laps).reverse().map(row => (\n              <tr key={row.n} className={row.mark}>\n                <th scope=\"row\">{row.n}</th>\n                <td>{format(row.time)}</td>\n                <td>{format(row.total)}</td>\n                <td>{row.mark}</td>\n              </tr>\n            ))}\n          </tbody>\n        </table>\n      )}\n    </section>\n  );\n}\n\nexport function Stopwatch() {\n  const [watch, setWatch] = useState(IDLE);\n  return <StopwatchPanel watch={watch} setWatch={setWatch} clock={pageClock} />;\n}",
        notes: [
          'At the top are the plain parts: the clock, `format` and `lapRows`. Write and test these first.',
          '`RaceTime` owns `now`. `Math.max(0, …)` covers the first render after Resume, when `now` still holds an old reading from before the start. It then shows the banked time.',
          'Each handler builds the new watch from the values of the last render. React finishes that render before the next click is handled.',
          '`StopwatchPanel` receives the watch and the clock, so the saving version in the fourth walk can reuse all of it.',
          'The table shows the newest lap first. Its keys are the lap numbers, which never change.'
        ] },
      { label: 'stopwatch.css: steady digits and clear buttons', lang: 'css', code: `.stopwatch { max-width: 24rem; font-family: system-ui, sans-serif; }

.stopwatch .time {
  font-size: 3rem;
  font-variant-numeric: tabular-nums; /* every digit equally wide */
}

.stopwatch .buttons { display: flex; gap: 0.5rem; }

.stopwatch button {
  min-width: 6.5em;  /* Start, Pause and Resume keep one size */
  min-height: 44px;
}

.stopwatch button[aria-disabled="true"] { opacity: 0.45; cursor: default; }

.stopwatch table { font-variant-numeric: tabular-nums; }
.stopwatch th, .stopwatch td { padding: 0 0.6em; text-align: right; }
.stopwatch .fastest { color: #166534; }
.stopwatch .slowest { color: #991b1b; }

@media (forced-colors: active) {
  .stopwatch button[aria-disabled="true"] { color: GrayText; opacity: 1; }
}`,
        notes: [
          'The minimum width stops the other buttons from moving when the first one changes its name.',
          '`aria-disabled` has no look of its own, so the CSS must give it one.',
          'The colours are chosen for a light background. The words "fastest" and "slowest" carry the meaning without them.'
        ] },
      { label: 'stopwatch.test.jsx: what must stay true', lang: 'jsx', code: "// @vitest-environment jsdom\nimport { StrictMode } from 'react';\nimport { afterEach, beforeEach, expect, test, vi } from 'vitest';\nimport { act, cleanup, fireEvent, render, screen } from '@testing-library/react';\nimport { format, lapRows, Stopwatch } from './stopwatch';\nimport { SavedStopwatch } from './saved-stopwatch';\n\nbeforeEach(() => vi.useFakeTimers({\n  toFake: ['performance', 'Date', 'requestAnimationFrame', 'cancelAnimationFrame']\n}));\nafterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); });\n\nconst wait = ms => act(() => vi.advanceTimersByTime(ms));\nconst press = name => fireEvent.click(screen.getByRole('button', { name }));\nconst time = () => screen.getByRole('timer', { name: 'Race time' }).textContent;\n\ntest('format cuts down and knows about hours', () => {\n  expect(format(59999)).toBe('00:59.99');\n  expect(format(60000)).toBe('01:00.00');\n  expect(format(3723450)).toBe('1:02:03.45');\n});\n\ntest('lap times come from the totals', () => {\n  const rows = lapRows([12480, 28030, 39750, 57310]);\n  expect(rows.map(r => r.time)).toEqual([12480, 15550, 11720, 17560]);\n  expect(rows.map(r => r.mark)).toEqual(['', '', 'fastest', 'slowest']);\n  expect(lapRows([10005, 20010])[1].time).toBe(10010); // 10.00 + 10.01 = 20.01\n  expect(lapRows([9000])[0].mark).toBe('');\n});\n\ntest('a pause is not counted', async () => {\n  render(<StrictMode><Stopwatch /></StrictMode>);\n  press('Start');\n  await wait(20000);\n  press('Pause');\n  await wait(60000);\n  expect(time()).toBe('00:20.00');\n  press('Resume');\n  await wait(8030);\n  press('Lap');\n  expect(screen.getByRole('status').textContent).toBe('Lap 1: 00:28.03');\n});\n\ntest('reset works only when stopped', async () => {\n  render(<Stopwatch />);\n  press('Start');\n  await wait(1000);\n  press('Reset');\n  expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();\n  press('Pause');\n  press('Reset');\n  expect(time()).toBe('00:00.00');\n});\n\ntest('no frame is left behind', async () => {\n  const { unmount } = render(<StrictMode><Stopwatch /></StrictMode>);\n  press('Start');\n  await wait(500);\n  expect(vi.getTimerCount()).toBe(1);\n  unmount();\n  expect(vi.getTimerCount()).toBe(0);\n});\n\ntest('the saved watch runs on through a reload', async () => {\n  const first = render(<SavedStopwatch storageKey=\"relay\" />);\n  press('Start');\n  await wait(10000);\n  first.unmount();\n  await wait(5000); // the page is loading again\n  render(<SavedStopwatch storageKey=\"relay\" />);\n  await wait(16);\n  expect(time().startsWith('00:15.0')).toBe(true);\n});",
        notes: [
          'These six tests pass with React 19.3.1, Vitest 5.1.2 and Testing Library in jsdom.',
          'The fake clock moves only when `wait` is called, so the results are exact.',
          '`vi.getTimerCount()` counts the frames still waiting. It must be 1 while running, also in StrictMode, and 0 after removal. Delete the cleanup and this test fails.',
          'The last test removes the component and renders it again, which stands in for a reload. jsdom is not a browser, so try a real reload as well.'
        ] },
      { label: 'saved-stopwatch.jsx: a watch that survives a reload', lang: 'jsx', code: "import { useEffect, useState } from 'react';\nimport { IDLE, StopwatchPanel } from './stopwatch';\n\n// Date.now() means the same after a reload. performance.now() does not.\nconst wallClock = () => Date.now();\n\nfunction load(key) {\n  try {\n    const saved = JSON.parse(localStorage.getItem(key));\n    const ok = Number.isFinite(saved?.banked) && Array.isArray(saved.laps) &&\n      (saved.startedAt === null || Number.isFinite(saved.startedAt));\n    return ok ? saved : IDLE;\n  } catch {\n    return IDLE; // broken text, or storage is blocked\n  }\n}\n\nexport function SavedStopwatch({ storageKey }) {\n  const [watch, setWatch] = useState(() => load(storageKey));\n\n  useEffect(() => {\n    try {\n      localStorage.setItem(storageKey, JSON.stringify(watch));\n    } catch {\n      // storage full or blocked: the watch still works\n    }\n  }, [storageKey, watch]);\n\n  return (\n    <StopwatchPanel watch={watch} setWatch={setWatch} clock={wallClock} />\n  );\n}",
        notes: [
          'Only the clock changes: `Date.now()` in place of `performance.now()`. The panel is the same.',
          'The starting function of `useState` reads the storage once, when the component is first shown.',
          'A running watch is saved as its start time, so nothing has to be written while it runs.',
          'On a server there is no `localStorage`. There this component falls back to an empty watch, and the browser would then disagree with the server HTML. Render it only in the browser.'
        ] }
    ],
    demos: [
      {
        title: 'Time the relay',
        intro: 'The finished stopwatch in plain JavaScript, with the same names, roles and rules. Use the mouse, or Tab to a button and press Enter or Space. The last button fills in the relay from this guide.',
        markup: `<div class="sw"><div class="sw-time" role="timer" aria-label="Race time">00:00.00</div><div class="sw-buttons"><button type="button" class="sw-toggle">Start</button><button type="button" class="sw-lap" aria-disabled="true">Lap</button><button type="button" class="sw-reset" aria-disabled="true">Reset</button></div><p class="sw-note" role="status"></p><table class="sw-table"><caption>Laps, newest first</caption><thead><tr><th scope="col">Lap</th><th scope="col">Lap time</th><th scope="col">Total</th><th scope="col">Note</th></tr></thead><tbody class="sw-rows"></tbody></table></div><div class="demo-controls"><button type="button" class="sw-relay">Show the relay</button></div><p class="demo-readout sw-read" aria-live="polite"></p>`,
        css: '.sw-time{font-size:2.6em;font-variant-numeric:tabular-nums}.sw-buttons{display:flex;gap:8px}.sw-buttons button{min-width:6.5em;min-height:44px;cursor:pointer}.sw-buttons button[aria-disabled="true"]{opacity:.45;cursor:default}.sw-note{min-height:1.5em}.sw-table{font-variant-numeric:tabular-nums}.sw-table th,.sw-table td{padding:0 .6em;text-align:right}.sw-table .is-fastest{color:#4ade80}.sw-table .is-slowest{color:#f87171}:root[data-theme="light"] .sw-table .is-fastest{color:#166534}:root[data-theme="light"] .sw-table .is-slowest{color:#991b1b}@media (forced-colors:active){.sw-buttons button[aria-disabled="true"]{color:GrayText;opacity:1}}',
        js(root, G) {
          const $ = s => root.querySelector(s), clock = () => Math.round(performance.now());
          let startedAt = null, banked = 0, laps = [], frame = 0;
          const two = n => String(n).padStart(2, '0'), cut = ms => ms - (ms % 10);
          const format = ms => { const cs = Math.floor(ms / 10), h = Math.floor(cs / 360000); return (h ? h + ':' : '') + two(Math.floor(cs / 6000) % 60) + ':' + two(Math.floor(cs / 100) % 60) + '.' + two(cs % 100); };
          const elapsed = now => banked + (startedAt === null ? 0 : now - startedAt);
          const draw = () => { $('.sw-time').textContent = format(elapsed(clock())); };
          function loop() { draw(); frame = requestAnimationFrame(loop); }
          function paint() {
            const running = startedAt !== null, used = running || banked > 0;
            $('.sw-toggle').textContent = running ? 'Pause' : used ? 'Resume' : 'Start';
            $('.sw-lap').setAttribute('aria-disabled', String(!running));
            $('.sw-reset').setAttribute('aria-disabled', String(running || !used));
            $('.sw-table').hidden = !laps.length;
            const times = laps.map((t, i) => cut(t) - cut(i ? laps[i - 1] : 0)), min = Math.min(...times), max = Math.max(...times);
            G.put($('.sw-rows'), laps.map((total, i) => { const mark = min === max ? '' : times[i] === min ? 'fastest' : times[i] === max ? 'slowest' : ''; return G.el('tr', { class: mark ? 'is-' + mark : null }, G.el('th', { scope: 'row' }, String(i + 1)), G.el('td', {}, format(times[i])), G.el('td', {}, format(total)), G.el('td', {}, mark)); }).reverse());
            G.put($('.sw-read'), 'startedAt: ' + (running ? startedAt : 'null') + '. banked: ' + banked + '. Stored laps: ' + laps.length + '.');
            draw();
          }
          const say = text => G.put($('.sw-note'), text);
          $('.sw-toggle').addEventListener('click', () => {
            const now = clock();
            if (startedAt === null) { startedAt = now; say(''); frame = requestAnimationFrame(loop); }
            else { banked = elapsed(now); startedAt = null; cancelAnimationFrame(frame); say('Paused at ' + format(banked)); }
            paint();
          });
          $('.sw-lap').addEventListener('click', () => {
            if (startedAt === null) return;
            laps.push(elapsed(clock())); paint();
            const n = laps.length; say('Lap ' + n + ': ' + format(cut(laps[n - 1]) - cut(n > 1 ? laps[n - 2] : 0)));
          });
          $('.sw-reset').addEventListener('click', () => {
            if (startedAt !== null || !banked) return;
            banked = 0; laps = []; say('Stopwatch reset'); paint();
          });
          $('.sw-relay').addEventListener('click', () => {
            cancelAnimationFrame(frame); startedAt = null; banked = 58000; laps = [12480, 28030, 39750, 57310]; say('The relay is filled in.'); paint();
          });
          paint();
        },
        read: 'Press Start, then Lap a few times. Switch to another tab for a while and come back: the digits are right. The line below shows the only values the watch keeps. The relay button shows the four laps with Priya\'s 11.72 marked fastest and Sam\'s 17.56 slowest.'
      },
      {
        title: 'Counting against measuring',
        intro: 'Both watches start together. One adds 10 ms at each tick of a timer, the other subtracts two clock readings. Make the page busy, or look at another tab, and then compare.',
        markup: `<div class="demo-controls"><button type="button" class="tc-go">Start both</button><button type="button" class="tc-busy">Block the page for 1 second</button><button type="button" class="tc-stop">Stop both</button></div><div class="demo-stage"><p>Counting ticks: <strong class="tc-count">0.00 s</strong></p><p>Reading the clock: <strong class="tc-clock">0.00 s</strong></p></div><p class="demo-readout tc-read" aria-live="polite"></p>`,
        css: '.tc-count,.tc-clock{font-variant-numeric:tabular-nums;font-size:1.4em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let id = 0, count = 0, from = 0;
          const show = () => { $('.tc-count').textContent = (count / 1000).toFixed(2) + ' s'; $('.tc-clock').textContent = ((performance.now() - from) / 1000).toFixed(2) + ' s'; };
          const tell = text => G.put($('.tc-read'), text);
          $('.tc-go').addEventListener('click', () => {
            clearInterval(id); count = 0; from = performance.now();
            id = setInterval(() => { count += 10; show(); }, 10);
            tell('Both are running.');
          });
          $('.tc-busy').addEventListener('click', () => {
            const end = performance.now() + 1000;
            while (performance.now() < end) {}
            tell(id ? 'The page was busy for 1 second. The tick counter missed almost all of it.' : 'The page was busy for 1 second. Start the watches first.');
          });
          $('.tc-stop').addEventListener('click', () => {
            if (!id) return tell('Nothing is running.');
            clearInterval(id); id = 0; show();
            const lost = (performance.now() - from - count) / 1000;
            tell('The tick counter is ' + lost.toFixed(2) + ' s behind the clock.');
          });
          tell('Press Start both.');
        },
        read: 'Each press of the block button makes the tick counter fall behind by about one second more, because missed ticks are never made up. The clock reading does not care. While the page is blocked nothing is drawn, so both numbers stand still during that second. In this demo the tick counter only redraws when a tick arrives.'
      }
    ],
    mistakes: [
      { wrong: 'A timer every 10 ms gives 100 ticks a second, so counting them gives the time.', right: 'Ticks come late or not at all. Subtract two readings of a clock.' },
      { wrong: 'Pause can save the number that is on the screen.', right: 'The screen is from the last frame, or much older in a hidden tab. Read the clock in the handler.' },
      { wrong: 'The start time belongs in a ref, because it does not change often.', right: 'The deciding question is whether the screen depends on it. Here it does, so it is state.' },
      { wrong: 'Cancelling the frame is only needed on Pause.', right: 'It is also needed when the component is removed. Return it from the effect, and both are covered.' },
      { wrong: 'I store the lap times, and add them up for the total.', right: 'Store the totals. A lap time is a subtraction, and rounding errors do not pile up.' },
      { wrong: 'With `aria-live` on the digits, blind users can follow the race.', right: 'They would hear a stream of numbers. Use `role="timer"` and announce laps and pauses only.' },
      { wrong: '`performance.now()` is the best clock for everything.', right: 'It starts again after a reload and may stand still during sleep. For long or saved times use `Date.now()`.' }
    ],
    say: [
      'I will not count ticks. Timers run late, and hidden tabs are throttled, so I store the clock reading at the start and the time banked from earlier runs. The time is banked plus now minus start.',
      'Those are state, because the buttons and digits depend on them. A requestAnimationFrame loop in a small component updates the digits while running, and its cleanup cancels the frame on pause and on unmount.',
      'Lap stores the total. The lap time is the difference from the total before, and I cut to hundredths before subtracting, so the table adds up.',
      'The main button is named Start, Pause or Resume. Lap and Reset use aria-disabled. The digits have role timer and are not announced, and a status line announces laps and pauses. If the time must survive a reload, I switch to Date.now and save the object.'
    ],
    follow: [
      ['How would you turn this into a countdown?', 'Store the end time instead of the start time, and show `end − now`, but never less than 0. Pause saves what remains. When it reaches 0, call the callback once and stop the loop. A hidden tab needs a timer as well, because no frames arrive there.'],
      ['Why not `useRef` for the start time? Many answers do that.', 'It works as long as some other state change causes the render. But the render then reads `ref.current`, which React asks you to avoid. With the start time in state you also need no separate `running` flag.'],
      ['Could CSS animate the digits without React?', 'Not exact digits with pause and laps. A cheaper option than state is to write `textContent` through a ref from the frame loop. The digits are then outside React, so I would do it only after measuring a problem.'],
      ['How do you keep two judges\' screens in step?', 'Let one server keep the start time and send it to both. Each browser has its own clock, so each also needs an estimate of the difference from the server clock, made from a few round trips. Laps go to the server with the time of the click, and the server decides the order.'],
      ['What would you add with more time?', 'A keyboard shortcut for Lap that can be turned off or changed. An export of the laps. A guard against leaving the page while the watch runs. And the saving version as the default.']
    ],
    quiz: [
      ['The clock reads 85,000 at Resume, `banked` is 20,000, and the clock now reads 93,030. What is the race time?', '28,030 ms, shown as `00:28.03`: 20,000 plus 93,030 minus 85,000.'],
      ['The stored totals are 12480, 28030, 39750 and 57310. What is the second lap?', '15.55 seconds: 28,030 minus 12,480.'],
      ['What does `format(59999)` return, and why not one minute?', '`00:59.99`. The watch rounds down, so it never shows a time that has not passed.'],
      ['A counter adds 100 every 100 ms. The tab is hidden for a minute. Is the counter right?', 'No. A hidden tab gets about one call a second, so the counter gains about 100 ms per second. In the test it showed 6.60 s after 60.'],
      ['Which values cause a render while the watch runs without any clicks?', 'Only `now`, inside `RaceTime`. `startedAt`, `banked` and `laps` change only on clicks.'],
      ['Why is `event.timeStamp` sometimes better than `performance.now()` in a click handler?', 'The handler may run late on a busy page. The time stamp says when the click happened.'],
      ['The judge reloads the page in the middle of a race. What does the first version show, and the saving version?', 'The first shows `00:00.00`, because its state is gone. The saving version reads the start time from storage and goes on, including the time of the reload.']
    ],
    takeaways: [
      'Never add up ticks. Subtract two readings of a clock.',
      'Keep `startedAt` and `banked`, and the watch is running when `startedAt` is not null.',
      'Handlers read the clock themselves.',
      'Frames only redraw, and the cleanup cancels them.',
      'Store lap totals, and derive lap times.',
      'Round down, and cut totals before subtracting.',
      'Do not announce the running time. Announce laps and pauses.',
      'Use `Date.now()` when the time must survive a reload or sleep.'
    ],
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
    portal: {
      good: [
        'Never count ticks. Keep `startedAt` and `banked`, read `performance.now()` in the handlers, and let a frame loop only redraw.',
        'Cancel the frame in the effect cleanup, store lap totals, and keep the running time out of live regions.'
      ],
      code: { lang: 'jsx', tags: ['react', 'machine coding', 'timers'], src: "const ms = banked + (startedAt === null ? 0 : now - startedAt);\nuseEffect(() => {\n  if (startedAt === null) return;\n  let frame = requestAnimationFrame(function tick() { setNow(clock()); frame = requestAnimationFrame(tick); });\n  return () => cancelAnimationFrame(frame);\n}, [startedAt]);" }
    }
  });
})();
