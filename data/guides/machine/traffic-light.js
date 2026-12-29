(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('traffic-light', {
    schema: 3,
    id: 'traffic-light',
    track: 'machine',
    order: 5,
    level: 'Easy',
    title: 'Traffic Light',
    concepts: ['react', 'state machines', 'timers', 'useEffect', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '20 min', needs: ['Cycles through the colours with its own time for each', 'Times come from data, not from if statements', 'Timers are cleaned up', 'The state is readable without colour'], hints: ['Describe the phases as data: name, duration and next phase.', 'Keep one value in state: the current phase.', 'Start one `setTimeout` per phase in an effect, and clear it in the cleanup.'] },
    goal: 'After this guide you can build a traffic light that changes by itself, and you know why the rules belong in data and not in if statements.',
    ask: ['Build a traffic light that shows **red, green and yellow**, each for **its own time**.', 'Where do the **times and the order** live, and how would you add a phase?', 'What happens to your **timer** when the component is removed, paused or run in StrictMode?', 'How does somebody who **cannot tell the colours apart** read the light?'],
    plain: 'Red for 4 seconds, green for 3, yellow for 1, and then from the beginning. How do I build something that changes by itself?',
    start: {
      know: 'You know `useState`, `useEffect` and the cleanup function.',
      need: 'This task tests two things: do you separate the **rules** from the **code**, and do you clean up your timer? Look out for both.'
    },
    words: [
      ['State machine', 'A thing that is always in exactly one state and knows which one comes next.'], ['Phase', 'One of the states: red, green or yellow.'], ['Configuration', 'The rules as data: how long, and what comes next?'], ['setTimeout', 'Runs a function once after some time.'], ['Cleanup', 'Stops the timer when the phase changes or the component disappears.'], ['Drift', 'Small delays that add up.'], ['Fake timers', 'A clock in the test that you move yourself.']
    ],
    big: [
      'At any time, the light is in exactly one phase. Each phase knows its duration and its successor:',
      { figure: 'cycle' },
      { lines: { title: 'The same as data', lang: 'js', rows: [
        ['const PHASES = {', 'The whole behaviour is in here.'],
        ["  red: { ms: 4000, next: 'green' },", 'Red takes 4 seconds, then comes green.'],
        ["  green: { ms: 3000, next: 'yellow' },", 'Then yellow.'],
        ["  yellow: { ms: 1000, next: 'red' }", 'And back to the beginning.'],
        ['};', 'The end.']
      ] } }
    ],
    lesson: [
      {
        title: 'The rules as data',
        body: [
          { word: ['State machine', 'Sounds difficult, but it is only this: one state, and rules for what comes next.'] },
          { word: ['Phase', 'We store only its name, for example `\'red\'`.'] },
          { word: ['Configuration', 'The table from above. The component only reads it.'] },
          'The other way would be a chain of `if`:',
          { code: { label: 'not like this', lang: 'js', src: "if (phase === 'red') { setTimeout(() => setPhase('green'), 4000); }\nelse if (phase === 'green') { setTimeout(() => setPhase('yellow'), 3000); }\nelse { setTimeout(() => setPhase('red'), 1000); }" } },
          'It works. But for a fourth phase you would have to change the code. With the table you add one line, and somebody without knowledge of the code can do it too.',
          { think: { q: 'Three separate states `isRed`, `isGreen`, `isYellow`: what can go wrong?', a: 'Two of them can be true at the same time. With **one** state, this is impossible.' } }
        ]
      },
      {
        title: 'One timer for each phase',
        body: [
          { word: ['setTimeout', 'We take it and not `setInterval`, because each phase has a different duration.'] },
          { word: ['Cleanup', 'The effect gives back a function that stops the timer.'] },
          { lines: { lang: 'jsx', rows: [
            ["const [phase, setPhase] = useState('red');", 'The only state.'],
            ['useEffect(() => {', 'After each change of the phase:'],
            ['  const { ms, next } = PHASES[phase];', 'Read the rules for the current phase.'],
            ['  const t = setTimeout(() => setPhase(next), ms);', 'After this time: the next phase.'],
            ['  return () => clearTimeout(t);', 'Clean up.'],
            ['}, [phase]);', 'Each new phase starts a new timer.']
          ] } },
          { stepper: 'run' },
          { think: { q: 'What happens without the cleanup in `StrictMode`?', a: 'Two timers are started. Both set the phase. At the beginning you hardly notice it, but if you add a pause or change the phases, the light jumps at the wrong time.' } }
        ]
      },
      {
        title: 'How exact is `setTimeout`?',
        body: [
          '`setTimeout(f, 4000)` means: "not before 4 seconds". It does not mean "exactly after 4 seconds". To see why, look at how the browser works.',
          'JavaScript has **one** thread, so it does one thing at a time. When the 4 seconds are over, the browser puts your function into a queue. It runs when everything before it is finished. If something takes 300 milliseconds, your light changes 300 milliseconds late.',
          { play: { id: 'late', title: 'Try it: a busy page', task: 'Change 300 to 0 and then to 800. What happens to the lamp?', js: "const start = performance.now();\nconst since = () => Math.round(performance.now() - start) + ' ms';\n\nsetTimeout(() => console.log('the light changes after', since()), 200);   // wanted: after 200 ms\n\nconsole.log('busy work begins', since());\nwhile (performance.now() - start < 300) { /* 300 ms of hard work: nothing else can run */ }\nconsole.log('busy work ends  ', since());" } },
          'For one light on a page this does not matter. But the delays **add up**, because each phase begins when the last one was late. After an hour, the light can be several seconds behind.',
          'Three more facts that interviewers like to hear:',
          { list: ['In a tab in the background, timers run at most once per second. After some minutes Chrome slows them down to once per minute.', 'The largest time is about 24.8 days (2,147,483,647 milliseconds). A larger number runs **at once**.', 'Timers inside timers get at least 4 milliseconds from the fifth level on, even if you write 0.'] },
          { think: { q: 'Two lights stand next to each other and should always show the same. Is one timer per light a good idea?', a: 'No. Their delays differ, and after a while they drift apart. Use one state for both, or calculate the phase from the clock.' } }
        ]
      },
      {
        title: 'Drawing the light',
        body: [
          { lines: { lang: 'jsx', rows: [
            ["{['red', 'yellow', 'green'].map(colour => (", 'Three lamps, from top to bottom.'],
            ['  <span', 'One lamp.'],
            ['    key={colour}', 'The key for the list.'],
            ["    className={colour === phase ? `lamp ${colour}` : 'lamp'}", 'Only the active one gets its colour.'],
            ['  />', 'The lamp has no content, so the tag closes itself.'],
            ['))}', 'The end of the list.']
          ] } },
          'The order of the lamps (red, yellow, green) is **not** the order of the phases (red, green, yellow). So you need both: the table for time, and this list for the picture.',
          { play: { id: 'step', title: 'Try it: the machine without a timer', task: 'The function plays the light and adds up the time. Add a phase `both` (red and yellow together, 1 second) between red and green.', js: "const PHASES = {\n  red: { ms: 4000, next: 'green' },\n  green: { ms: 3000, next: 'yellow' },\n  yellow: { ms: 1000, next: 'red' }\n};\n\nlet phase = 'red';\nlet time = 0;\n\nfor (let i = 0; i < 6; i++) {\n  console.log(time / 1000 + 's', phase);\n  time += PHASES[phase].ms;\n  phase = PHASES[phase].next;\n}", solution: "const PHASES = {\n  red: { ms: 4000, next: 'both' },\n  both: { ms: 1000, next: 'green' },\n  green: { ms: 3000, next: 'yellow' },\n  yellow: { ms: 1000, next: 'red' }\n};\n\nlet phase = 'red';\nlet time = 0;\n\nfor (let i = 0; i < 6; i++) {\n  console.log(time / 1000 + 's', phase);\n  time += PHASES[phase].ms;\n  phase = PHASES[phase].next;\n}" } },
          { think: { q: 'How do you draw the phase `both`, in which two lamps are on?', a: "Give each phase a list: `lamps: ['red', 'yellow']`. In the drawing you ask `PHASES[phase].lamps.includes(colour)`." } }
        ]
      },
      {
        title: 'Two lights at a crossing',
        body: [
          'A popular follow-up question: "Now add a second light for the crossing street. Never may both be green."',
          'Many people build two components with two timers and hope that they fit together. Better: it is still **one** machine. A phase simply describes both lights:',
          { lines: { title: 'one table for both', lang: 'js', rows: [
            ['const PHASES = {', 'Still one table.'],
            ["  northGo:   { ms: 4000, north: 'green',  east: 'red',    next: 'northSlow' },", 'North drives, east waits.'],
            ["  northSlow: { ms: 1000, north: 'yellow', east: 'red',    next: 'eastGo' },", 'North must stop.'],
            ["  eastGo:    { ms: 4000, north: 'red',    east: 'green',  next: 'eastSlow' },", 'Now the other way round.'],
            ["  eastSlow:  { ms: 1000, north: 'red',    east: 'yellow', next: 'northGo' },", 'Then from the beginning.'],
            ['};', '"Both green" is in no row. So it cannot happen.']
          ] } },
          'This is the real gain of a state machine. You do not have to **check** that nothing forbidden happens. The forbidden state does not exist.',
          { play: { id: 'safe', title: 'Try it: prove it', task: 'Add a phase `allRed` of 1 second before each green. Real lights do this.', js: "const PHASES = {\n  northGo:   { north: 'green',  east: 'red',    next: 'northSlow' },\n  northSlow: { north: 'yellow', east: 'red',    next: 'eastGo' },\n  eastGo:    { north: 'red',    east: 'green',  next: 'eastSlow' },\n  eastSlow:  { north: 'red',    east: 'yellow', next: 'northGo' },\n};\nconst seen = new Set();\nlet phase = 'northGo';\nwhile (!seen.has(phase)) {                       // until we are back at a phase that we know\n  seen.add(phase);\n  const { north, east, next } = PHASES[phase];\n  const danger = north !== 'red' && east !== 'red';\n  console.log(phase.padEnd(10), north.padEnd(7), east.padEnd(7), danger ? 'DANGER' : 'safe');\n  phase = next;\n}\nconsole.log('phases reached:', seen.size, 'of', Object.keys(PHASES).length);" } },
          { think: { q: 'What does the last line of the output tell you?', a: 'Whether every phase can be reached. If it said 3 of 4, one row would be in the table that nobody ever uses, probably because of a typing mistake in `next`.' } }
        ]
      },
      {
        title: 'Without seeing colours',
        body: [
          'About 1 in 12 men has difficulty telling red from green. And a blind person sees no lamp at all. So:',
          { ordered: ['The **position** shows the state too: red is always at the top.', 'A **word** is next to it: "Stop", "Go", "Wait".', 'The three lamps are only decoration: `aria-hidden="true"`.'] },
          { lines: { lang: 'jsx', rows: [
            ['<p>{PHASES[phase].label}</p>', 'The word, for everybody.'],
            ['<div aria-hidden="true">…</div>', 'The picture. The screen reader skips it.']
          ] } },
          'Do not make the word a live region. A light that is read aloud every few seconds makes a page unusable. The user can go to the text and read it when they want.',
          { think: { q: 'When would an announcement be right?', a: 'If the user is waiting for exactly this change, for example in a game. Then make it something that can be switched off.' } }
        ]
      },
      {
        title: 'Pause and continue',
        body: [
          'A popular follow-up question. The simple version starts the phase again from the beginning when it continues:',
          { lines: { lang: 'jsx', rows: [
            ['const [paused, setPaused] = useState(false);', 'A second state.'],
            ['useEffect(() => {', 'The effect from before, with one more line:'],
            ['  if (paused) return;', 'Paused: start no timer. The cleanup has already stopped the old one.'],
            ['  const t = setTimeout(…);', 'As before.'],
            ['  return () => clearTimeout(t);', 'As before.'],
            ['}, [phase, paused]);', 'Now it depends on both.']
          ] } },
          'If it should continue exactly where it stopped, remember when the phase **ends**. At the pause, calculate how much is left: `left = endsAt - Date.now()`. When it continues, start a timer with `left`.',
          { demo: 0 },
          { think: { q: 'Which version do you build in the interview?', a: 'First the simple one, and say aloud what it does. Then ask whether the remaining time should be kept.' } }
        ]
      },
      {
        title: 'Testing without waiting',
        body: [
          { word: ['Fake timers', 'A test should not wait for 8 seconds. So you replace the clock.'] },
          { lines: { lang: 'js', rows: [
            ['vi.useFakeTimers();', 'From now on, time stands still.'],
            ['render(<TrafficLight />);', 'Draw the light.'],
            ["expect(screen.getByText('Stop')).toBeVisible();", 'At the beginning: red.'],
            ['act(() => vi.advanceTimersByTime(4000));', 'Move the clock by 4 seconds.'],
            ["expect(screen.getByText('Go')).toBeVisible();", 'Now: green.']
          ] } },
          { word: ['Drift', 'Real timers are always a little late, a few milliseconds each time. For a light on a page this does not matter. For a clock it would.'] },
          { think: { q: 'The user switches to another tab for a minute. What does the light do?', a: 'Browsers slow down timers in the background, to about one per second or even one per minute. The light then runs more slowly. If it must be exact, calculate the phase from the real time when the user comes back.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Without drift', body: [
        'Remember the end of the phase and add to it: `nextEnd = oldEnd + ms`, and start the timer with `nextEnd - Date.now()`. A delay in one phase is then made up in the next one.'
      ] },
      { title: 'Calculating in place of storing', body: [
        'If all lights in a town should show the same, you need no state at all. Take the time since midnight modulo 8 seconds, and calculate the phase from it.'
      ] },
      { title: 'useReducer', body: [
        'If you need several actions ("next", "pause", "night mode"), collect them in a reducer. Then all rules for changes are in one function without React, and are easy to test.'
      ] },
      { title: 'Where state machines are useful', body: [
        'A request is one too: `idle`, `loading`, `done`, `failed`. So are a checkout or a video player. The idea "one state and clear transitions" saves you from impossible combinations.'
      ] }
    ],
    walk: [
      'The finished component with a pause button:',
      { code: { label: 'TrafficLight.jsx', lang: 'jsx', src: "const PHASES = {\n  red:    { ms: 4000, next: 'green',  label: 'Stop' },\n  green:  { ms: 3000, next: 'yellow', label: 'Go' },\n  yellow: { ms: 1000, next: 'red',    label: 'Wait' }\n};\n\nfunction TrafficLight({ phases = PHASES, start = 'red' }) {\n  const [phase, setPhase] = useState(start);\n  const [paused, setPaused] = useState(false);\n\n  useEffect(() => {\n    if (paused) return;\n    const { ms, next } = phases[phase];\n    const t = setTimeout(() => setPhase(next), ms);\n    return () => clearTimeout(t);\n  }, [phase, paused, phases]);\n\n  return (\n    <div>\n      <div className=\"light\" aria-hidden=\"true\">\n        {['red', 'yellow', 'green'].map(colour => (\n          <span key={colour} className={colour === phase ? `lamp ${colour}` : 'lamp'} />\n        ))}\n      </div>\n      <p>{phases[phase].label}</p>\n      <button type=\"button\" onClick={() => setPaused(!paused)}>\n        {paused ? 'Continue' : 'Pause'}\n      </button>\n    </div>\n  );\n}", notes: [
        '**`PHASES`** is outside of the component. So it is the same object at each render, and the effect does not run without a reason.',
        '**`phases` as a prop**: other times, other order, the same component.',
        '**The effect** knows nothing about colours. It only reads the table.',
        '**One state for the phase.** What is on, and the word, are calculated from it.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', run: true, height: 200, task: 'Write `show()` and `run()`: colour the right lamp, show the word, and go to the next phase after the time.', html: "<style>\n  .lamp { display: block; width: 36px; height: 36px; margin: 4px; border-radius: 50%; background: #444; }\n</style>\n\n<div id=\"light\" aria-hidden=\"true\">\n  <span class=\"lamp\" data-c=\"red\"></span>\n  <span class=\"lamp\" data-c=\"yellow\"></span>\n  <span class=\"lamp\" data-c=\"green\"></span>\n</div>\n<p id=\"word\"></p>\n\n<script>\nconst PHASES = {\n  red: { ms: 2000, next: 'green', label: 'Stop' },\n  green: { ms: 1500, next: 'yellow', label: 'Go' },\n  yellow: { ms: 700, next: 'red', label: 'Wait' }\n};\nlet phase = 'red';\n\nfunction show() {\n  // your code\n}\n\nfunction run() {\n  // your code\n}\n\nrun();\n</script>", solution: "<style>\n  .lamp { display: block; width: 36px; height: 36px; margin: 4px; border-radius: 50%; background: #444; }\n</style>\n\n<div id=\"light\" aria-hidden=\"true\">\n  <span class=\"lamp\" data-c=\"red\"></span>\n  <span class=\"lamp\" data-c=\"yellow\"></span>\n  <span class=\"lamp\" data-c=\"green\"></span>\n</div>\n<p id=\"word\"></p>\n\n<script>\nconst PHASES = {\n  red: { ms: 2000, next: 'green', label: 'Stop' },\n  green: { ms: 1500, next: 'yellow', label: 'Go' },\n  yellow: { ms: 700, next: 'red', label: 'Wait' }\n};\nlet phase = 'red';\n\nfunction show() {\n  for (const lamp of document.querySelectorAll('.lamp')) {\n    lamp.style.background = lamp.dataset.c === phase ? phase : '#444';\n  }\n  document.querySelector('#word').textContent = PHASES[phase].label;\n}\n\nfunction run() {\n  show();\n  setTimeout(() => {\n    phase = PHASES[phase].next;\n    run();\n  }, PHASES[phase].ms);\n}\n\nrun();\n</script>" } }
    ],
    mistakes: [
      { wrong: 'A chain of `if` with times and colours.', right: 'Put the rules into a table. The code only reads it.' },
      { wrong: 'One boolean for each colour.', right: 'One state with the name of the phase.' },
      { wrong: '`setInterval` with a fixed time.', right: 'The phases have different lengths. Use one `setTimeout` for each.' },
      { wrong: 'No `clearTimeout`.', right: 'After a pause or when the component disappears, the old timer would still run.' },
      { wrong: 'Only colours.', right: 'Also show a word. Not everybody sees the difference.' }
    ],
    say: [
      'I describe the light as data: for each phase the duration, the next phase and a word. The state is only the name of the current phase. What is on the page is calculated from it.',
      'An effect starts one setTimeout for each phase and clears it in the cleanup. So nothing runs twice, neither in StrictMode nor after a pause nor when the component disappears.',
      'A new phase is one new line in the table. I show a word next to the colours, hide the lamps from screen readers, and test with fake timers.'
    ],
    follow: [
      ['How do you add red and yellow together?', 'A new phase in the table, and each phase gets a list of the lamps that are on.'],
      ['How does it continue exactly after a pause?', 'I remember when the phase ends. At the pause I store the remaining time, and start the next timer with it.'],
      ['How do you make two lights that take turns?', 'One state for the whole crossing, with phases such as "A green, B red". Two separate lights could both become green.'],
      ['When would you use a library such as XState?', 'When there are many states with many transitions, and other people should be able to see them as a drawing. Not for three phases.'],
      ['Two lights at a crossing: how do you make sure that both are never green?', 'One machine for both. Each phase says the colour of both lights, and no phase has two greens. So the wrong state does not exist.']
    ],
    quiz: [
      ['How many states does the simple light need?', 'One: the name of the phase.'],
      ['Why `setTimeout` and not `setInterval`?', 'Each phase has another duration.'],
      ['What belongs in the table for each phase?', 'Duration, next phase, and the word.'],
      ['How do you pause it in the effect?', '`if (paused) return;`, and `paused` in the list.'],
      ['Why is `PHASES` outside of the component?', 'So that it is the same object at each render.'],
      ['How do you test it without waiting?', 'With fake timers.'],
      ['Does `setTimeout(f, 1000)` run after exactly one second?', 'No, not **before** one second. If the page is busy or the tab is in the background, it runs later.']
    ],
    takeaways: [
      'Rules as data, code only reads them.',
      'One state, never several booleans.',
      'One `setTimeout` for each phase, always with `clearTimeout`.',
      'Position and word in addition to the colour.',
      'Test with a clock that you move yourself.'
    ],
    figures: [
      {
        id: 'cycle', viewBox: '0 0 360 180', title: 'Three phases in a circle',
        desc: 'Red for 4 seconds leads to green for 3 seconds, this leads to yellow for 1 second, and back to red.',
        caption: 'Each box knows two things: how long, and what is next.',
        svg: `${B(16, 10, 130, 58, 'f-red', 'red', '4 seconds')}${B(214, 10, 130, 58, 'f-green', 'green', '3 seconds')}${B(115, 112, 130, 58, 'f-yellow', 'yellow', '1 second')}${A('M150 39 H210')}${A('M278 72 L226 108')}${A('M134 108 L82 72')}`
      }
    ],
    steppers: [
      {
        id: 'run', viewBox: '0 0 360 120', title: 'What the effect does',
        desc: 'Phase red starts a timer of 4 seconds. It sets green. The cleanup stops the old timer, and a new one of 3 seconds starts.',
        svg: frames([
          ['The phase is red. The effect starts a timer of 4 seconds.', `${B(20, 30, 140, 60, 'f-red', 'phase', 'red')}${B(200, 30, 140, 60, 'f-blue', 'timer', '4 s')}${A('M164 60 H196')}`],
          ['The time is over. The timer calls `setPhase` with green.', `${B(20, 30, 140, 60, 'f-green', 'phase', 'green')}${B(200, 30, 140, 60, 'f-grey', 'timer', 'finished')}${A('M196 60 H164')}`],
          ['React renders. The cleanup runs, and the effect starts a new timer of 3 seconds.', `${B(20, 30, 140, 60, 'f-green', 'phase', 'green')}${B(200, 30, 140, 60, 'f-blue', 'timer', '3 s')}${A('M164 60 H196')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'A traffic light with a pause',
        intro: 'Watch the remaining time. Choose what happens when it continues.',
        markup: `<div class="demo-controls"><button type="button" class="tl-p">Pause</button><label>Continue <select class="tl-k"><option value="new">from the beginning of the phase</option><option value="left">with the time that is left</option></select></label></div><div class="demo-stage tl-s"><div class="tl-b" aria-hidden="true"><span data-c="red"></span><span data-c="yellow"></span><span data-c="green"></span></div><div><p><b class="tl-w"></b></p><p>Time left: <b class="tl-t"></b> s</p></div></div><p class="demo-readout tl-r" aria-live="polite">It is running.</p>`,
        css: '.tl-s{display:flex;gap:24px;align-items:center}.tl-b{display:grid;gap:8px;padding:10px;border:2px solid var(--line);border-radius:12px}.tl-b span{width:34px;height:34px;border-radius:50%;background:var(--line);opacity:.5}.tl-b .on{opacity:1}.tl-b [data-c=red].on{background:var(--bad)}.tl-b [data-c=yellow].on{background:#e0b000}.tl-b [data-c=green].on{background:var(--good)}',
        js(root, G) {
          const $ = s => root.querySelector(s), P = { red: [4, 'green', 'Stop'], green: [3, 'yellow', 'Go'], yellow: [1, 'red', 'Wait'] };
          let phase = 'red', ends = Date.now() + 4000, left = null;
          function draw() { root.querySelectorAll('.tl-b span').forEach(s => s.classList.toggle('on', s.dataset.c === phase)); $('.tl-w').textContent = P[phase][2]; $('.tl-t').textContent = Math.max(0, (left ?? ends - Date.now()) / 1000).toFixed(1); }
          const id = setInterval(() => { if (!root.isConnected) return clearInterval(id); if (left === null && Date.now() >= ends) { phase = P[phase][1]; ends = Date.now() + P[phase][0] * 1000; } draw(); }, 100);
          $('.tl-p').addEventListener('click', () => {
            if (left === null) { left = Math.max(0, ends - Date.now()); $('.tl-p').textContent = 'Continue'; G.put($('.tl-r'), 'Paused with ' + (left / 1000).toFixed(1) + ' seconds left.'); }
            else { const ms = $('.tl-k').value === 'left' ? left : P[phase][0] * 1000; ends = Date.now() + ms; left = null; $('.tl-p').textContent = 'Pause'; G.put($('.tl-r'), 'Continues with ' + (ms / 1000).toFixed(1) + ' seconds.'); } draw();
          }); draw();
        },
        read: 'Pause shortly before the end of red. With the first choice, red takes 4 seconds again.'
      }
    ],
    prereqs: [['react-basics', 'components, state and effects'], ['useeffect-deps-cleanup', 'why the timer needs a cleanup'], ['js-basics', 'functions and objects']],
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
    portal: { good: ['Phases as data `{ ms, lamps, label, next }`; state holds the phase and its end time; one `setTimeout` per phase in an effect with `clearTimeout`.', 'Count ends from ends to avoid drift, keep the time left on pause, show words, stay silent by default, and test with fake timers.'], code: { lang: 'jsx', tags: ['react', 'timers', 'state machines'], src: 'useEffect(() => {\n  if (light.endsAt === null) return;\n  const id = setTimeout(update, light.endsAt - Date.now());\n  return () => clearTimeout(id);\n}, [light, phases]);' } },
  });
})();
