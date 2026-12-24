(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', s0 = 'd-small d-text';
  // A lamp post. `on` names the lit lamp.
  const pole = (x, y, on) => `<rect class="f-grey" x="${x}" y="${y}" width="56" height="134" rx="10"/>` +
    [['red', 'f-red'], ['yellow', 'f-yellow'], ['green', 'f-green']].map(([n, c], i) => `<circle class="${n === on ? c : 'f-none'}" cx="${x + 28}" cy="${y + 25 + i * 42}" r="${n === on ? 18 : 12}"/>`).join('');
  // One stepper frame: the clock, the lamp post, the state object and the timer.
  const fr = o => `${T(360, 22, 'seconds since the start: ' + o.t, 'd-title d-mid')}${pole(40, 40, o.on)}${T(68, 196, o.label, 'd-bold d-small d-mid')}
    ${B(150, 40, 270, 134, 'f-purple')}${T(285, 62, 'state', 'd-dim d-mid')}${o.state.map((s, i) => T(170, 92 + i * 26, s, M)).join('')}
    ${B(440, 40, 268, 134, o.k || 'f-blue')}${T(574, 62, 'timer', 'd-dim d-mid')}${o.timer.map((s, i) => T(574, 100 + i * 24, s, s0 + ' d-mid')).join('')}
    ${B(150, 188, 558, 36, 'f-none', [o.note, s0])}`;

  registerGuide('traffic-light', {
    schema: 2,
    id: 'traffic-light', track: 'machine', order: 5, level: 'Easy',
    title: 'Traffic Light',
    concepts: ['react', 'state machines', 'timers', 'useEffect', 'machine coding'],
    build: {
      time: '20 min',
      needs: [
        'Cycles through the colours with its own time for each',
        'Times come from data, not from if statements',
        'Timers are cleaned up',
        'The state is readable without colour'
      ]
    },
    verified: '2026-12-24',
    goal: 'In a model village, a small road crosses a bridge that is only one lane wide. Tom, who runs the village, wants a little traffic light beside it: red for 6 seconds, green for 4, yellow for 2, again and again. By the end of this guide you will be able to build it in React with the rules written as data, one timer that is always cleared, a pause button that remembers the time left, a clock that does not fall behind, and a light that somebody can read without seeing colour.',
    question: ['Traffic Light.'],
    ask: [
      'Build a traffic light that shows **red, green and yellow**, each for **its own time**.',
      'Where do the **times and the order** live, and how would you add a phase?',
      'What happens to your **timer** when the component is removed, paused or run in StrictMode?',
      'How does somebody who **cannot tell the colours apart** read the light?'
    ],
    plain: 'Something changes by itself after some time, then again, for ever. How do I write this so that it is easy to change, never runs twice, and can be stopped?',
    expects: [
      'That you describe the cycle as **data**, not as a chain of `if` statements.',
      'That you keep **one piece of state** and calculate the lamps from it.',
      'That every timer you start in an effect has a **cleanup** that stops it.',
      'That you can explain why timers are **late**, and what to do when being late matters.',
      'That the light has **words**, can be **paused**, and does not talk all the time.'
    ],
    words: [
      ['State machine', 'A thing that is always in exactly one of a few states, with fixed rules for moving to the next one.'],
      ['Phase', 'One state of the light, such as red, together with how long it lasts.'],
      ['Configuration', 'Plain data that tells code what to do, so that you can change behaviour without changing code.'],
      ['`setTimeout`', 'A browser function that runs your function once, after at least the given number of milliseconds.'],
      ['`setInterval`', 'A browser function that runs your function again and again, at a fixed distance.'],
      ['Effect', 'Code that React runs after it has updated the page, started with `useEffect`.'],
      ['Cleanup', 'The function that an effect returns. React runs it before the effect runs again and when the component goes away.'],
      ['StrictMode', 'A development check in React that runs effects, cleans them and runs them again, to find missing cleanups.'],
      ['Drift', 'A small delay at every step that adds up, so that the clock falls further and further behind.'],
      ['Timestamp', 'A number that names a moment, such as the result of `Date.now()` in milliseconds.'],
      ['Throttling', 'The browser running timers less often, mostly in tabs that you cannot see.'],
      ['Live region', 'A part of the page whose changes a screen reader reads out, for example with `role="status"`.'],
      ['WCAG', 'The Web Content Accessibility Guidelines, the usual standard for accessible web pages.'],
      ['Fake timers', 'A testing tool that replaces the clock, so that a test can jump forward in time at once.']
    ],
    prereqs: [['react-basics', 'components, state and effects'], ['state', 'why a setter can take a function'], ['js-basics', 'functions, objects and conditions']],
    analogy: {
      title: 'the card beside the switch',
      paras: [
        'Imagine that you work the light at the bridge by hand. You have a card: "Red: wait 6 seconds, then green. Green: 4 seconds, then yellow. Yellow: 2 seconds, then red." You do not think about rules. You read the line you are on, set a kitchen timer, and move your finger when it rings.',
        'This card is your **data**, the finger is the **state**, and the kitchen timer is the **timer**. Before you set it again, you stop the old one, or two timers would ring and you would jump a line. And if you go for a long coffee, you look at the clock on the wall when you come back, and do not just go on from where your finger was.'
      ]
    },
    figures: [
      {
        id: 'cycle', viewBox: '0 0 720 208', title: 'The cycle as a state machine',
        desc: 'Three boxes in a row: red, 6 seconds; green, 4 seconds; yellow, 2 seconds. Arrows lead from red to green, from green to yellow, and from yellow back to red. The widths of the boxes are in the ratio 6 to 4 to 2.',
        caption: 'Each phase knows **how long** it lasts and **what comes next**. That is the whole logic.',
        svg: `${B(12, 50, 312, 64, 'f-red', ['red: "Red: wait"', 'd-bold'], ['ms: 6000, next: green', M])}${B(360, 50, 208, 64, 'f-green', ['green', 'd-bold'], ['ms: 4000', M])}${B(604, 50, 104, 64, 'f-yellow', ['yellow', 'd-bold'], ['2000', M])}
          ${A('M324 82 H356')}${A('M568 82 H600')}${A('M656 114 V156 H168 V118')}${T(412, 148, 'back to red', S)}${T(360, 28, 'one round takes 12 seconds, drawn to scale', 'd-dim d-mid')}${T(360, 194, 'a new phase is a new line of data', 'd-good d-mid')}`
      },
      {
        id: 'derive', viewBox: '0 0 720 226', title: 'One value in state, everything else calculated',
        desc: 'On the left the state holds the name green, and when the phase ends. Arrows lead to the table of phases, where the line for green gives the lamps and the label. From that line the component draws the lit green lamp and the words Green: go.',
        caption: 'The lamps are **not** state. They cannot disagree with the text.',
        svg: `${B(12, 70, 200, 80, 'f-purple', ['state', 'd-dim'], ['name: "green"', M], ['endsAt: …', M])}${A('M212 110 H262')}
          ${B(268, 34, 228, 156, 'f-blue')}${T(382, 56, 'the table', 'd-dim d-mid')}${['red     lamps: red', 'green   lamps: green', 'yellow  lamps: yellow'].map((s, i) => `${i === 1 ? '<rect class="f-green" x="276" y="96" width="212" height="28" rx="6"/>' : ''}<text class="d-mono d-small" xml:space="preserve" x="284" y="${82 + i * 33}">${s}</text>`).join('')}
          ${A('M496 110 H546', '-good')}${pole(556, 42, 'green')}${T(660, 114, 'Green: go', 'd-bold d-mid d-small')}`
      },
      {
        id: 'effect', viewBox: '0 0 720 244', title: 'One timer at a time',
        desc: 'Top row, with cleanup: the effect for red starts timer 1. When the phase changes, the cleanup stops timer 1, then the effect for green starts timer 2, and later timer 3. Only one is alive at any moment. Bottom row, without cleanup in StrictMode: the effect runs twice at the start, so two timers for red are alive. Both fire after 6 seconds.',
        caption: 'The cleanup runs **before** the next effect, so there is never a second timer.',
        svg: `${T(12, 24, 'with cleanup', 'd-title')}${[['start red', 'timer 1'], ['stop 1, start', 'timer 2'], ['stop 2, start', 'timer 3']].map(([a, b], i) => B(12 + i * 238, 38, 220, 56, 'f-green', [a, s0], [b, 'd-bold d-small']) + (i < 2 ? A(`M${232 + i * 238} 66 H${248 + i * 238}`, '-good') : '')).join('')}
          ${L('M12 112 H708')}${T(12, 142, 'without cleanup, StrictMode in development', 'd-title')}${B(12, 156, 220, 34, 'f-red', ['timer A for red', s0])}${B(12, 196, 220, 34, 'f-red', ['timer B for red', s0])}${A('M232 173 H340', '-bad')}${A('M232 213 H340', '-bad')}${B(346, 156, 362, 74, 'f-grey', ['both fire after 6 s', 'd-bold'], ['with an updater: red, green, yellow at once', S])}`
      },
      {
        id: 'drift', viewBox: '0 0 720 224', title: 'Thirty changes, each 200 ms late',
        desc: 'Three time lines drawn to the same scale. The plan: thirty changes take 120 seconds. A chain of timers, each started when the previous one has fired: every delay is added, so the thirtieth change happens at 126 seconds. Counting each end from the previous planned end: only the last delay remains, so it happens at 120.2 seconds.',
        caption: 'The chain is **6 seconds** behind, half a round. Counting from the planned end stays within one delay.',
        svg: `${[['plan', 120, 'f-grey', '120 s', 'd-text'], ['chain of timers', 126, 'f-red', '126 s', 'd-bad'], ['from the planned end', 120.2, 'f-green', '120.2 s', 'd-good']].map(([n, v, c, t, k], i) => { const y = 24 + i * 58; return `${T(12, y + 21, n, s0)}<rect class="${c}" x="180" y="${y}" width="${v * 3.6}" height="32" rx="4"/>${T(188 + v * 3.6, y + 21, t, k + ' d-small')}`; }).join('')}${L('M612 14 V188', ' d-dash')}${T(612, 212, 'planned: 120 s', S + ' d-mid')}`
      },
      {
        id: 'pause', viewBox: '0 0 720 204', title: 'Pause keeps the time that is left',
        desc: 'The green phase of 4 seconds drawn as a bar. 2 seconds are used when Tom presses Pause, so 2000 milliseconds are stored as left. The pause lasts 12 seconds and counts for nothing. After Resume, the phase ends 2 seconds later.',
        caption: 'While paused there is **no end time and no timer**, only the number of milliseconds left.',
        svg: `${T(12, 26, 'green lasts 4000 ms', 'd-title')}${B(12, 50, 200, 46, 'f-green', ['used: 2000 ms', s0])}${B(232, 50, 260, 46, 'f-grey d-dash', ['paused for 12 s', s0])}${B(512, 50, 196, 46, 'f-green', ['left: 2000 ms', s0])}
          ${[[212, 'Pause at 8 s'], [492, 'Resume at 20 s']].map(([x, t]) => A(`M${x + 10} 140 V104`) + T(x + 10, 158, t, s0 + ' d-mid')).join('')}${B(12, 164, 300, 32, 'f-purple', ['endsAt: null, left: 2000', M])}${T(708, 186, 'ends at 22 s', 'd-end d-good d-small')}`
      }
    ],
    steppers: [{
      id: 'run', viewBox: '0 0 720 236', title: 'Tom\'s light, from the start',
      desc: 'Seven frames, each with the lamp post, the state object and the timer. At 0 seconds red with a timer of 6 seconds. At 6 green. At 8 paused with 2000 milliseconds left and no timer. At 20 resumed. At 22 yellow. At 23 the tab is hidden and the timer may be late. At 85 the tab is seen again and the light jumps to red, ending at 90.',
      svg: `<g class="step-frame" data-caption="Step 1: the start. The state says red, ending at second 6. The effect has started one timer for 6 seconds.">${fr({ t: '0', on: 'red', label: 'Red: wait', state: ['name: "red"', 'endsAt: 6 s', 'left: null'], timer: ['one timer', 'fires in 6 s'], note: 'the text and the lamp come from the same line of data' })}</g>
        <g class="step-frame" data-caption="Step 2: the timer fires. The code counts the next end from the last one: 6 + 4 = 10. The cleanup clears the old timer and the effect starts a new one.">${fr({ t: '6', on: 'green', label: 'Green: go', state: ['name: "green"', 'endsAt: 10 s', 'left: null'], timer: ['old one cleared', 'new one: 4 s'], note: 'the new end is the old end plus 4000 ms' })}</g>
        <g class="step-frame" data-caption="Step 3: Tom presses Pause. 2 seconds of green are left. They go into left, endsAt becomes null, the cleanup stops the timer and no new one is started.">${fr({ t: '8', on: 'green', label: 'Green: go', state: ['name: "green"', 'endsAt: null', 'left: 2000'], timer: ['no timer'], k: 'f-grey', note: 'the button now says Resume' })}</g>
        <g class="step-frame" data-caption="Step 4: Tom presses Resume. The end is now plus what was left: 20 + 2 = 22. The new timer is for 2 seconds, not for the full 4.">${fr({ t: '20', on: 'green', label: 'Green: go', state: ['name: "green"', 'endsAt: 22 s', 'left: null'], timer: ['new one: 2 s'], note: 'the 12 seconds of pause count for nothing' })}</g>
        <g class="step-frame" data-caption="Step 5: the green time is over. Yellow ends 2 seconds after green ended, at second 24.">${fr({ t: '22', on: 'yellow', label: 'Yellow: stop', state: ['name: "yellow"', 'endsAt: 24 s', 'left: null'], timer: ['new one: 2 s'], note: 'one value changed, and the screen followed' })}</g>
        <g class="step-frame" data-caption="Step 6: Tom opens another tab. The browser may now run the timer late, in the worst case only once a minute. The state still holds a moment on the clock, so nothing is lost.">${fr({ t: '23', on: 'yellow', label: 'Yellow: stop', state: ['name: "yellow"', 'endsAt: 24 s', 'left: null'], timer: ['waiting,', 'may fire late'], k: 'f-orange', note: 'the tab is hidden' })}</g>
        <g class="step-frame" data-caption="Step 7: at second 85 Tom comes back. The code walks forward from second 24, phase by phase, until the end lies in the future: red, until second 90. The new timer is for 5 seconds.">${fr({ t: '85', on: 'red', label: 'Red: wait', state: ['name: "red"', 'endsAt: 90 s', 'left: null'], timer: ['new one: 5 s'], k: 'f-green', note: 'catchUp: the right phase, not the next phase' })}</g>`
    }],
    bigPicture: [
      'A traffic light looks like a question about timers. Most of it is a question about **where the knowledge lives**. If the order and the times are spread over `if` statements and counters, each change means reading all the code again.',
      { figure: 'cycle' },
      'Written as data, the light is a tiny **state machine**: it is always in one phase, and the phase names the next one. The component then has one job, to wait for the time of the current phase and follow the arrow.'
    ],
    stepsIntro: ['You have 20 minutes. Say your plan first: "I write the phases as data, keep the current one in state, and use one timeout per phase with a cleanup." Then build in that order, and add pause and the words under the light after the basic cycle works.'],
    steps: [
      {
        title: 'write the rules as data',
        body: [
          'Make an object with one entry per phase. Each entry holds the duration in milliseconds, the lamps that are lit, the words to show, and the name of the next phase. Put it **outside** the component, so that it is the same object in every render.',
          'The lamps are a list, although only one lamp is lit today. Some countries show red and yellow together before green. With a list, that phase needs one new entry and no new code.',
          'Compare this with the common first attempt: one `setInterval` that counts seconds, and a chain of `if` statements that turns the count into a colour.',
          { table: { title: 'Two ways to build the cycle', head: ['Question', 'One timeout per phase, rules as data', 'One interval and `if` statements'], rows: [['Where are the times?', 'In one table', 'Inside the conditions, as sums such as 6 + 4'], ['Add a phase', 'Add one entry and change one `next`', 'Rewrite the conditions and the round length'], ['Wake-ups in one round', '3', '12, one each second'], ['Pause', 'Keep the milliseconds left', 'Stop the count, and lose the part of a second']], note: 'An interval is not wrong for a countdown that shows every second. For a light that changes three times in 12 seconds it does the wrong job.' } }
        ]
      },
      {
        title: 'keep one value and calculate the rest',
        body: [
          { figure: 'derive' },
          'The state needs the **name** of the current phase, and something about time. It does not need `isRedOn`, `isGreenOn` and a text. Three booleans can say that red and green are both lit, or that nothing is. One name cannot.',
          'So during rendering, look up `phases[light.name]` and draw from it. Draw the three lamps in fixed places, red at the top. The place is a clue of its own for people who do not see the colour.'
        ]
      },
      {
        title: 'start one timer and clean it up',
        body: [
          'Waiting is work that happens outside of rendering, so it belongs in `useEffect`. The effect starts **one** `setTimeout` for the current phase and returns a function that calls `clearTimeout`. When the state changes, React runs that cleanup and then the effect again.',
          { figure: 'effect' },
          'Without the cleanup, two problems appear. In development, StrictMode runs each effect, cleans it up and runs it again when the component appears, so two timers for red are alive. If each one moves "to the next phase" with a function in the setter, the light jumps from red over green to yellow. That was checked with React 19.3.1.',
          'The second problem happens in production too. After Pause, the timer that was already waiting still fires and changes the paused light. After the component is removed, it still runs.',
          { stepper: 'run' }
        ]
      },
      {
        title: 'do not let the clock fall behind',
        body: [
          '`setTimeout` promises **at least** the delay, not exactly it. The function runs when the delay has passed and the browser is free. If each new timer starts only when the last one has fired, every small delay stays for ever.',
          { figure: 'drift' },
          'The cure is to store **when the phase ends**, as a timestamp, and to count the next end from that moment, not from "now". The timer waits for `endsAt - Date.now()`. A late timer then makes one change late, and the next one is on time again.',
          'Hidden tabs make this much worse. Browsers throttle their timers. Chrome can hold timers back until once a minute when a page has been hidden for more than 5 minutes and the timers form a chain, as ours do. So the code does not move "one step". It calls `catchUp`, which walks forward until the end lies in the future. It also listens for `visibilitychange`, so that the light is right as soon as Tom looks at it.',
          { callout: { kind: 'staff', paras: ['`Date.now()` follows the computer\'s clock, so somebody who changes the clock moves the light. `performance.now()` does not jump with it, but may not count the time while a device sleeps. For a model village, the wall clock is the better choice. Say which one you chose and why.'] } }
        ]
      },
      {
        title: 'pause and resume with the time that is left',
        body: [
          { figure: 'pause' },
          'Pausing by stopping the timer is easy. The mistake comes at Resume: if the effect simply starts again, green gets its full 4 seconds once more. Press Pause and Resume often enough and green never ends.',
          'So on Pause, calculate `left = endsAt - now` and set `endsAt` to `null`. The effect sees `null` and starts nothing. On Resume, set `endsAt = now + left`. The button is a real `<button>`, and its name changes between "Pause" and "Resume". Use either a changing name or `aria-pressed` with a fixed name, not both, or a screen reader may say "Resume, pressed", which nobody understands.'
        ]
      },
      {
        title: 'make the light readable and quiet',
        body: [
          'Colour alone is not enough. Red and green are hard to tell apart for many people with colour blindness, and WCAG 1.4.1 says that colour must not be the only way to carry information. Write the phase in words under the post: "Red: wait". Hide the lamps from screen readers with `aria-hidden`, because the words already say it.',
          'Should a screen reader announce each change? Usually **not**. A normal element has `aria-live` set to off, which means that changes are silent, and the reader finds the words when it gets there. `role="timer"` is silent by default too. A light that speaks every few seconds would talk over the whole page. Here a checkbox, off at the start, sends the words into a `role="status"` region for somebody who wants to follow along.',
          { h3: 'Movement and stopping' },
          'A lamp that switches on is not movement across the screen. The short fade is removed for `prefers-reduced-motion`. WCAG 2.2.2, "Pause, Stop, Hide", asks for a way to pause, stop, hide or slow content that **updates by itself**, starts automatically and sits beside other content, unless the updating is essential. A demonstration light beside other text is not essential in that sense, so the Pause button is part of the job, not a bonus. A real signal on a road is hardware and a different subject.',
          'In forced colours mode the browser replaces your lamp colours. The style sheet then draws the lit lamp filled and the others as rings, with the system colour `CanvasText`.'
        ]
      },
      {
        title: 'change the data, then test with a fake clock',
        body: [
          'Now Tom wants a phase for walkers: after red, the road stays closed for 5 seconds and a sign says "cross". You add one entry, `walk`, and change `red.next`. The component is not touched. It shows the walkers line because some phase in the table has `walk: true`.',
          'This works for any phase that fits the shape. A light that **waits for a button** does not: that is an event, and the table would need a new kind of rule. Say so, instead of squeezing it in.',
          'For tests, replace the clock with `vi.useFakeTimers()`. Then a test moves 6 seconds in no time. Move **one phase at a time**, inside `act`, because React has to render before the effect can start the next timer. Check the change at 5,999 and 6,000 milliseconds, the time left after a pause, the jump after a long sleep, and that no timer is left after `unmount`.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Checklist before you say "done"' },
      { ordered: ['The times and the order are in one table.', 'State holds the phase name and the time, nothing you can calculate.', 'Every timer has a cleanup.', 'Resume continues and does not restart.', 'Words under the lamps, silent by default, with a Pause button.', 'Fake-timer tests, one of them in StrictMode.'] }
    ],
    staffIntro: 'A staff-level answer adds what happens when the light grows: a reusable hook, rules that react to events, data that might be wrong, and two lights that must agree.',
    staffPoints: [
      { title: 'Pull out the machine when there is a second user', body: [
        'The logic does not care about lamps. A `useTimedPhases(phases, first)` hook can return the current name, `paused` and `toggle`, and also drive a tutorial or a slide show. I would write it when the second use exists, not before.',
        'For a few phases, plain state is enough. When events join in, a button for walkers or an emergency vehicle, move to `useReducer`, where each event has one place. A state machine library is worth its cost only when states nest or need a diagram.'
      ] },
      { title: 'Check the data before you trust it', body: [
        'As long as the table is in your code, a test can check it: every `next` names a phase, and every `ms` is above 0. A duration of 0 would make `catchUp` loop for ever.',
        { callout: { kind: 'warn', paras: ['If Tom can edit the times in a settings page, or they come from a server, the check must run when the data arrives, and the old table must stay in use when the new one is bad.'] } }
      ] },
      { title: 'Two lights at one bridge must not disagree', body: [
        'A one-lane bridge needs a light at each end, and both must never be green. Two independent components with their own timers would drift apart. Keep **one** state and derive both signals from it, so that "both green" cannot be written down. Add a phase where both are red, to let the bridge empty.',
        'If the two screens are two devices, neither should decide alone. One source sends the phase and the end time, and each screen only displays it. Their clocks may differ, so send the time left or agree on the server\'s time.'
      ] },
      { title: 'Know what a browser cannot promise', body: [
        'A web page can be frozen, throttled or closed. It is fine for showing a light and wrong for controlling anything that could hurt somebody.',
        'Interviewers like to hear where your design stops: "This displays a cycle. A real controller runs on its own hardware with fail-safe rules."'
      ] }
    ],
    walks: [
      { label: 'TrafficLight.jsx: the whole component', lang: 'jsx', code: "// TrafficLight.jsx: the rules are data, the component only follows them\nimport { useEffect, useState } from 'react';\n\nexport const BRIDGE = {\n  red:    { ms: 6000, lamps: ['red'], label: 'Red: wait', next: 'green' },\n  green:  { ms: 4000, lamps: ['green'], label: 'Green: go', next: 'yellow' },\n  yellow: { ms: 2000, lamps: ['yellow'], label: 'Yellow: stop', next: 'red' }\n};\nconst LAMPS = ['red', 'yellow', 'green']; // top to bottom\n\n// Which phase is it at the time `now`? Every end is counted from the last end.\nexport function catchUp(phases, light, now) {\n  let { name, endsAt } = light;\n  while (endsAt <= now) {\n    name = phases[name].next;\n    endsAt += phases[name].ms; // every ms must be above 0\n  }\n  return { name, endsAt, left: null };\n}\n\nexport function TrafficLight({ phases = BRIDGE, first = 'red' }) {\n  // Running: endsAt is a clock time. Paused: endsAt is null and left is in ms.\n  const [light, setLight] = useState(() => (\n    { name: first, endsAt: Date.now() + phases[first].ms, left: null }\n  ));\n  const [announce, setAnnounce] = useState(false);\n  const paused = light.endsAt === null;\n\n  useEffect(() => {\n    if (light.endsAt === null) return;\n    const update = () => {\n      const now = Date.now();\n      setLight(l => (l.endsAt === null ? l : catchUp(phases, l, now)));\n    };\n    const id = setTimeout(update, Math.max(0, light.endsAt - Date.now()));\n    document.addEventListener('visibilitychange', update);\n    return () => {\n      clearTimeout(id);\n      document.removeEventListener('visibilitychange', update);\n    };\n  }, [light, phases]);\n\n  function togglePause() {\n    const now = Date.now();\n    setLight(l => {\n      if (l.endsAt === null) return { name: l.name, endsAt: now + l.left, left: null };\n      const c = catchUp(phases, l, now);\n      return { name: c.name, endsAt: null, left: c.endsAt - now };\n    });\n  }\n\n  const phase = phases[light.name];\n  const walkers = Object.values(phases).some(p => p.walk);\n  const walkText = phase.walk ? 'Walkers: cross' : 'Walkers: wait';\n\n  return (\n    <div className=\"signal\">\n      <div className=\"pole\" aria-hidden=\"true\">\n        {LAMPS.map(c => (\n          <span key={c} className={`lamp ${c}${phase.lamps.includes(c) ? ' on' : ''}`} />\n        ))}\n      </div>\n      <p className=\"signal-text\">{phase.label}</p>\n      {walkers && <p>{walkText}</p>}\n      <button type=\"button\" onClick={togglePause}>{paused ? 'Resume' : 'Pause'}</button>\n      <label>\n        <input type=\"checkbox\" checked={announce}\n          onChange={e => setAnnounce(e.target.checked)} />\n        Announce changes\n      </label>\n      <p role=\"status\" className=\"visually-hidden\">\n        {announce ? (walkers ? `${phase.label}. ${walkText}` : phase.label) : ''}\n      </p>\n    </div>\n  );\n}",
        notes: [
          '`BRIDGE` is the table. `catchUp` is a plain function, so it can be tested without React.',
          'State is one object: the phase, its end as a timestamp, and `left` while paused. The initial value is made by a function, so it is calculated only for the first render.',
          'The effect depends on `light`. Each change clears the old timer and starts one for the time that remains. The setter receives a function, and returns the old value when the light is paused.',
          'The lamps are hidden from screen readers, the words are normal text, and the status region stays empty until the box is checked. It is always in the page, so that its first message can be noticed.'
        ] },
      { label: 'light.css: lamps, hidden text, motion and forced colours', lang: 'css', code: "/* light.css */\n.pole { display: grid; justify-items: center; gap: 8px; width: 60px; padding: 8px;\n  background: #111827; border-radius: 12px; }\n.lamp { width: 44px; height: 44px; border-radius: 50%;\n  opacity: 0.2; transition: opacity 150ms; }\n.lamp.red { background: #ef4444; }\n.lamp.yellow { background: #facc15; }\n.lamp.green { background: #22c55e; }\n.lamp.on { opacity: 1; }\n.signal-text { font-weight: 700; font-size: 1.25rem; }\n\n/* Hidden from the eye, still there for a screen reader. */\n.visually-hidden { position: absolute; width: 1px; height: 1px;\n  overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n\n@media (prefers-reduced-motion: reduce) {\n  .lamp { transition: none; }\n}\n\n/* Forced colours replace the lamp colours. Draw \"on\" as filled, \"off\" as a ring. */\n@media (forced-colors: active) {\n  .lamp { border: 2px solid CanvasText; opacity: 1; }\n  .lamp.on { background: CanvasText; }\n}",
        notes: [
          'An unlit lamp is the same lamp at 20% opacity, so that the three places are always visible.',
          '`.visually-hidden` keeps the status text readable for assistive technology while the eye does not see a second copy.',
          'The forced colours rule was checked in headless Chrome 159: two rings and one filled circle. It was not checked in a real high contrast theme.'
        ] },
      { label: 'Bridge.jsx: the walkers phase, data only', lang: 'jsx', code: "// Bridge.jsx: a pedestrian phase, added without touching the component\nimport { BRIDGE, TrafficLight } from './TrafficLight.jsx';\n\n// Outside the component, so that it is the same object on every render.\nconst WITH_WALKERS = {\n  ...BRIDGE,\n  red: { ...BRIDGE.red, next: 'walk' },\n  walk: { ms: 5000, lamps: ['red'], label: 'Red: wait', walk: true, next: 'green' }\n};\n\nexport function Bridge() {\n  return <TrafficLight phases={WITH_WALKERS} />;\n}",
        notes: [
          'The spread `...BRIDGE` copies the three phases, `red` gets a new `next`, and `walk` is added.',
          'One round is now 6 + 5 + 4 + 2 = 17 seconds. No line of the component changed.',
          'The table is created once, outside the component. Created inside, it would be new on every render and the effect would restart each time.'
        ] },
      { label: 'TickingLight.jsx: the usual mistake', lang: 'jsx', code: "// TickingLight.jsx: the usual first attempt. Do not copy it.\nimport { useEffect, useState } from 'react';\n\nexport function TickingLight() {\n  const [tick, setTick] = useState(0);\n\n  useEffect(() => {\n    setInterval(() => setTick(t => t + 1), 1000); // never cleared\n  }, []);\n\n  const second = tick % 12;\n  let colour;\n  if (second < 6) colour = 'Red';\n  else if (second < 10) colour = 'Green';\n  else colour = 'Yellow';\n\n  return <p>{colour}</p>;\n}",
        notes: [
          'The times are hidden in the numbers 6 and 10, and the round length in 12. To make green longer, you must change two numbers, and to make red longer, all three.',
          'The effect returns nothing. In StrictMode two intervals run, the count goes up twice a second, and the light turns green after 3 seconds. Both go on after the component is gone.',
          'Add `const id = …` and `return () => clearInterval(id);` and the double speed is cured. The hidden rules remain.'
        ] },
      { label: 'TrafficLight.test.jsx: seven checks with a fake clock', lang: 'jsx', code: "// TrafficLight.test.jsx: npx vitest run --environment jsdom\nimport { StrictMode } from 'react';\nimport { render, screen, cleanup, fireEvent, act } from '@testing-library/react';\nimport { afterEach, beforeEach, expect, test, vi } from 'vitest';\nimport { TrafficLight } from './TrafficLight.jsx';\nimport { Bridge } from './Bridge.jsx';\nimport { TickingLight } from './TickingLight.jsx';\n\nbeforeEach(() => vi.useFakeTimers());\nafterEach(() => { cleanup(); vi.useRealTimers(); });\n\nconst strict = ui => render(<StrictMode>{ui}</StrictMode>);\nconst pass = ms => act(() => vi.advanceTimersByTime(ms));\nconst shows = text => screen.queryByText(text, { selector: 'p:not([role])' }) !== null;\nconst press = name => fireEvent.click(screen.getByRole('button', { name }));\n\ntest('each phase lasts its own time', () => {\n  strict(<TrafficLight />);\n  pass(5999); expect(shows('Red: wait')).toBe(true);\n  pass(1);    expect(shows('Green: go')).toBe(true);\n  pass(4000); expect(shows('Yellow: stop')).toBe(true);\n  pass(2000); expect(shows('Red: wait')).toBe(true);\n});\n\ntest('resume gives only the time that was left', () => {\n  strict(<TrafficLight />);\n  pass(6000); pass(2000);      // 2 s of green used\n  press('Pause');\n  pass(60000);                 // nothing may happen\n  expect(shows('Green: go')).toBe(true);\n  press('Resume');\n  pass(1999); expect(shows('Green: go')).toBe(true);\n  pass(1);    expect(shows('Yellow: stop')).toBe(true);\n});\n\ntest('after a long sleep it jumps to the right phase', () => {\n  strict(<TrafficLight />);\n  vi.setSystemTime(Date.now() + 85000); // the clock moves, no timer has run\n  fireEvent(document, new Event('visibilitychange'));\n  expect(shows('Red: wait')).toBe(true); // 85 s = 7 rounds + 1 s\n  pass(5000);\n  expect(shows('Green: go')).toBe(true);\n});\n\ntest('silent until the visitor asks', () => {\n  strict(<TrafficLight />);\n  expect(screen.getByRole('status').textContent).toBe('');\n  fireEvent.click(screen.getByRole('checkbox', { name: 'Announce changes' }));\n  pass(6000);\n  expect(screen.getByRole('status').textContent).toBe('Green: go');\n});\n\ntest('the walkers phase comes from the data', () => {\n  strict(<Bridge />);\n  expect(shows('Walkers: wait')).toBe(true);\n  pass(6000); expect(shows('Walkers: cross')).toBe(true);\n  pass(5000); expect(shows('Green: go')).toBe(true);\n});\n\ntest('no timer is left after unmount', () => {\n  const { unmount } = strict(<TrafficLight />);\n  expect(vi.getTimerCount()).toBe(1);\n  unmount();\n  expect(vi.getTimerCount()).toBe(0);\n});\n\ntest('the first attempt runs twice as fast in StrictMode', () => {\n  const { unmount } = strict(<TickingLight />);\n  expect(vi.getTimerCount()).toBe(2);\n  pass(3000); expect(shows('Green')).toBe(true); // should still be red\n  unmount();\n  expect(vi.getTimerCount()).toBe(2); // and both go on for ever\n});",
        notes: [
          '`pass` moves the fake clock inside `act`, so React renders before the next step.',
          '`vi.setSystemTime` moves the clock **without** running timers. That imitates a sleeping computer better than advancing the timers.',
          'All seven tests passed with Vitest 5.1.2, jsdom and React 19.3.1. The last one records the mistake: it expects green where a correct light is still red.'
        ] }
    ],
    demos: [
      {
        title: 'The light at the bridge',
        intro: 'This is the working component in plain JavaScript, with the same table, timer and texts. Use it with the mouse or with Tab, Space and Enter.',
        markup: '<div class="demo-controls"><button type="button" class="tl-pause">Pause</button><label class="tl-check"><input type="checkbox" class="tl-say"> Announce changes</label><label class="tl-check"><input type="checkbox" class="tl-walk"> Add the walkers phase</label></div><div class="demo-stage"><div class="tl-pole" aria-hidden="true"><span class="tl-lamp tl-r"></span><span class="tl-lamp tl-y"></span><span class="tl-lamp tl-g"></span></div><p class="tl-text"></p><p class="tl-walktext"></p><p class="tl-info"></p><p class="tl-status" role="status"></p></div><p class="demo-readout tl-read" aria-live="polite"></p>',
        css: '.tl-check{flex-direction:row!important;align-items:center}.tl-pole{display:grid;justify-items:center;gap:8px;width:60px;padding:8px;background:#111827;border-radius:12px}.tl-lamp{width:44px;height:44px;border-radius:50%;opacity:.2;transition:opacity 150ms}.tl-r{background:#ef4444}.tl-y{background:#facc15}.tl-g{background:#22c55e}.tl-lamp.is-on{opacity:1}.tl-text{font-weight:700;font-size:1.2rem}.tl-info{font-family:ui-monospace,monospace;font-size:.85rem}.tl-status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}:root[data-theme="light"] .tl-pole{background:#1f2937}@media (prefers-reduced-motion:reduce){.tl-lamp{transition:none}}@media (forced-colors:active){.tl-lamp{border:2px solid CanvasText;opacity:1}.tl-lamp.is-on{background:CanvasText}}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const base = { red: { ms: 6000, lamp: 'r', label: 'Red: wait', next: 'green' }, green: { ms: 4000, lamp: 'g', label: 'Green: go', next: 'yellow' }, yellow: { ms: 2000, lamp: 'y', label: 'Yellow: stop', next: 'red' } };
          const walkers = Object.assign({}, base, { red: Object.assign({}, base.red, { next: 'walk' }), walk: { ms: 5000, lamp: 'r', label: 'Red: wait', walk: true, next: 'green' } });
          let phases = base, light = { name: 'red', endsAt: Date.now() + 6000, left: null }, timer = null;
          function catchUp(l, now) { let name = l.name, endsAt = l.endsAt; while (endsAt <= now) { name = phases[name].next; endsAt += phases[name].ms; } return { name, endsAt, left: null }; }
          function info() {
            const ms = light.endsAt === null ? light.left : Math.max(0, light.endsAt - Date.now());
            G.put($('.tl-info'), 'phase ' + light.name + ', ' + Math.ceil(ms / 1000) + ' s left' + (light.endsAt === null ? ' (paused)' : ''));
          }
          function draw() {
            const p = phases[light.name], hasWalk = phases !== base;
            ['r', 'y', 'g'].forEach(c => $('.tl-' + c).classList.toggle('is-on', p.lamp === c));
            const walk = hasWalk ? (p.walk ? 'Walkers: cross' : 'Walkers: wait') : '';
            G.put($('.tl-text'), p.label); G.put($('.tl-walktext'), walk);
            const said = $('.tl-say').checked ? p.label + (walk ? '. ' + walk : '') : '';
            if ($('.tl-status').textContent !== said) G.put($('.tl-status'), said);
            info();
          }
          function schedule() {
            clearTimeout(timer);
            if (light.endsAt === null) return;
            timer = setTimeout(update, Math.max(0, light.endsAt - Date.now()));
          }
          function update() { if (light.endsAt !== null) light = catchUp(light, Date.now()); draw(); schedule(); }
          $('.tl-pause').addEventListener('click', () => {
            const now = Date.now();
            if (light.endsAt === null) light = { name: light.name, endsAt: now + light.left, left: null };
            else { const c = catchUp(light, now); light = { name: c.name, endsAt: null, left: c.endsAt - now }; }
            G.put($('.tl-pause'), light.endsAt === null ? 'Resume' : 'Pause');
            G.put($('.tl-read'), light.endsAt === null ? 'Paused. The time left is kept and no timer is waiting.' : 'Running again, with the time that was left.');
            draw(); schedule();
          });
          $('.tl-say').addEventListener('change', () => { draw(); G.put($('.tl-read'), $('.tl-say').checked ? 'Each change is now sent to a status region.' : 'Changes are silent again.'); });
          $('.tl-walk').addEventListener('change', () => {
            phases = $('.tl-walk').checked ? walkers : base;
            if (!phases[light.name]) light = { name: 'green', endsAt: light.endsAt === null ? null : Date.now() + 4000, left: light.endsAt === null ? 4000 : null };
            draw(); schedule();
            G.put($('.tl-read'), phases === base ? 'Three phases: one round takes 12 seconds.' : 'Four phases: one round takes 17 seconds.');
          });
          document.addEventListener('visibilitychange', update);
          setInterval(info, 250);
          draw(); schedule(); G.put($('.tl-read'), 'Running. One round takes 12 seconds.');
        },
        read: 'Press Pause while green has about 2 seconds left, wait, then press Resume: the small line counts on from the same number. The sentence below the box changes only when you do something, never because the light changed. With the walkers phase the round takes 17 seconds.'
      },
      {
        title: 'Late timers: chain or planned end?',
        intro: 'This is a calculation, not a real timer. Choose how late every timer fires and how many changes to follow, with the times 6, 4 and 2 seconds.',
        markup: '<div class="demo-controls"><label>Each timer is late by (ms) <input type="range" class="dr-late" min="0" max="500" step="50" value="200"></label><label>Changes <input type="range" class="dr-n" min="3" max="60" step="3" value="30"></label></div><div class="demo-stage"><table><thead><tr><th scope="col">Method</th><th scope="col">Last change at</th><th scope="col">Behind by</th></tr></thead><tbody class="dr-rows"></tbody></table></div><p class="demo-readout dr-read" aria-live="polite"></p>',
        css: '.dr-rows td{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function update() {
            const late = Number($('.dr-late').value), n = Number($('.dr-n').value);
            const plan = n / 3 * 12000, chain = plan + n * late, anchored = plan + late;
            const s = ms => (ms / 1000).toFixed(1) + ' s';
            G.put($('.dr-rows'), [['plan', plan], ['chain of timers', chain], ['from the planned end', anchored]].map(([name, at]) => G.el('tr', {}, G.el('th', { scope: 'row' }, name), G.el('td', {}, s(at)), G.el('td', {}, s(at - plan)))));
            G.put($('.dr-read'), n + ' changes, ' + late + ' ms late each: the chain is ' + s(chain - plan) + ' behind, the planned end ' + s(late) + '.');
          }
          $('.dr-late').addEventListener('input', update); $('.dr-n').addEventListener('input', update); update();
        },
        read: 'The delay of the chain grows with the number of changes. The delay of the planned end stays the size of one late timer. Real delays are uneven and often much smaller than 200 ms in a visible tab, and much larger in a hidden one.'
      }
    ],
    mistakes: [
      { wrong: 'I use one `setInterval` and decide the colour with `if` statements.', right: 'Write the phases as data and start one timeout per phase. The interval hides the rules in sums.' },
      { wrong: 'I start the timer in the effect and that is all. It runs only once anyway.', right: 'Return `clearTimeout`. StrictMode runs effects twice in development, and a waiting timer outlives a pause or the component.' },
      { wrong: 'I keep `isRed`, `isYellow` and `isGreen` in state.', right: 'Keep the phase name and calculate the lamps. Impossible mixtures then cannot exist.' },
      { wrong: 'On Resume, the effect starts again and that is fine.', right: 'It gives the phase its full time again. Store the milliseconds left and use them.' },
      { wrong: '`setTimeout(f, 6000)` runs `f` after exactly 6 seconds.', right: 'After at least 6 seconds, and much later in a hidden tab. Count from a stored end time.' },
      { wrong: 'The lamp colour is enough, everybody knows a traffic light.', right: 'Add words and fixed places. Some people cannot tell red from green, and some see no page at all.' },
      { wrong: 'I put `aria-live="assertive"` on the light so that nobody misses a change.', right: 'It would interrupt all other reading every few seconds. Stay silent by default, and let the visitor turn announcements on.' }
    ],
    say: [
      'I model the light as data: each phase has a duration, the lamps, a label and the next phase. The component holds only the current phase and when it ends.',
      'One effect starts one timeout for the time left and returns `clearTimeout`, so StrictMode, pause and unmount cannot leave a second timer behind.',
      'I count each end from the previous end, so delays do not add up, and after a hidden tab I walk forward to the right phase. Pause stores the milliseconds left.',
      'The phase is written in words, the lamps have fixed places, and changes are not announced unless asked for. There is a Pause button because the content updates by itself. I test with fake timers.'
    ],
    follow: [
      ['Would `useReducer` be better here?', 'With one timer event and one pause button, `useState` is short and clear. When I add a walkers button or an emergency mode, a reducer gives every event one place and is easy to test as a plain function. The timer stays in an effect either way, because a reducer must not start timers.'],
      ['Why is `phases` in the dependency list?', 'The effect reads it, so the list should name it. The module constant never changes, so nothing restarts. If a parent builds the object during rendering, the effect restarts each time, but the end time is stored, so the light stays right. It is still wasted work.'],
      ['Could `requestAnimationFrame` drive the light?', 'It runs before each repaint, up to the refresh rate, and is paused in most hidden tabs. That is right for smooth animation and wasteful for three changes in 12 seconds. A timeout wakes up only when something happens. For a smooth countdown ring I would add it for the ring only.'],
      ['How would you show a countdown?', 'With the same `endsAt`, and a second small interval that only redraws the number as `endsAt - now`. It never decides the phase. I would not put that number in a live region.'],
      ['What if the server renders the page?', '`Date.now()` in the first state differs between server and browser. The text here would still match, because both start in the same phase, but the end time should be set in the browser. I would start with `endsAt` as `null` on the server and begin the cycle in an effect.']
    ],
    quiz: [
      ['Green lasts 4 seconds. Tom pauses after 3 seconds and resumes a minute later. How long does green stay?', '1 second. The 1,000 ms left were stored, and the minute of pause does not count.'],
      ['The effect has no cleanup. In StrictMode the light goes from red straight to yellow. Why?', 'Two timers for red were started, and each moved one step forward with an updater function. The cleanup would have cleared the first one.'],
      ['The tab was hidden and the light woke up at second 85. The state said yellow until 24. What should it show?', 'Red, until second 90. New rounds start at 24, 36, 48 and so on. The one that starts at 84 is in its red phase at 85. Simply moving to the next phase after yellow would be right only by chance.'],
      ['Every timer fires 200 ms late. How far behind is a chain of timers after 30 changes?', '6 seconds, which is 30 times 200 ms. Counting from the planned end, only 200 ms.'],
      ['Does a screen reader announce "Green: go" when a normal paragraph changes to it?', 'Normally no. Without a live region, changes are silent. That is what we want here unless the visitor asks.'],
      ['Which part of the walkers feature needed new component code?', 'None for the new phase itself. The component already had the line that shows walkers when a phase has `walk`. A button that requests the phase would need new code.'],
      ['A test advances the fake clock by 12,000 ms in one `act` call, starting at red. What does it see?', 'Green, not red again. React renders only when `act` ends, so only the first timer existed. Advance one phase at a time.']
    ],
    takeaways: [
      'Put the order, the times and the words in one table, and let the component follow it.',
      'Keep the phase in state and calculate the lamps from it.',
      'An effect that starts a timer must return a function that stops it.',
      'StrictMode shows a missing cleanup early.',
      'Store when the phase ends, and count the next end from there.',
      'Pause keeps the milliseconds left.',
      'Words and fixed places carry the meaning, not colour alone.',
      'Changing content stays silent by default and can be paused.'
    ],
    related: ['progress-bar', 'countdown-timer', 'stopwatch-laps', 'rules-of-hooks', 'state'],
    staff: [
      'Validate a table that can be edited, because a zero duration would loop for ever.',
      'Drive two lights from one state, so that both green cannot happen.',
      'Extract a hook at the second use, not the first.',
      'Say clearly that a web page displays signals and does not control real ones.'
    ],
    sources: [
      ['React Docs: Synchronizing with Effects', 'https://react.dev/learn/synchronizing-with-effects'],
      ['MDN: setTimeout, reasons for longer delays', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout'],
      ['Chrome for Developers: timer throttling since Chrome 88', 'https://developer.chrome.com/blog/timer-throttling-in-chrome-88'],
      ['MDN: the visibilitychange event', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event'],
      ['MDN: aria-live', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live'],
      ['MDN: ARIA timer role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/timer_role'],
      ['WCAG 2.2: Understanding Pause, Stop, Hide', 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html'],
      ['WCAG 2.2: Understanding criterion 1.4.1, use of colour', 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html'],
      ['Vitest: fake timers in the vi helper', 'https://vitest.dev/api/vi.html']
    ],
    portal: {
      good: [
        'Phases as data `{ ms, lamps, label, next }`; state holds the phase and its end time; one `setTimeout` per phase in an effect with `clearTimeout`.',
        'Count ends from ends to avoid drift, keep the time left on pause, show words, stay silent by default, and test with fake timers.'
      ],
      code: { lang: 'jsx', tags: ['react', 'timers', 'state machines'], src: "useEffect(() => {\n  if (light.endsAt === null) return;\n  const id = setTimeout(update, light.endsAt - Date.now());\n  return () => clearTimeout(id);\n}, [light, phases]);" }
    }
  });
})();
