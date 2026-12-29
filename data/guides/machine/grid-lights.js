(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  // A 3 by 3 grid. `on` lists the lit cells, `gap` is the empty middle cell.
  const grid = (on, ox = 100) => {
    let s = '';
    for (let i = 0; i < 9; i++) {
      if (i === 4) continue;
      const x = ox + (i % 3) * 54, y = 10 + Math.floor(i / 3) * 34;
      s += `<rect class="${on.includes(i) ? 'f-green' : 'f-grey'}" x="${x}" y="${y}" width="48" height="28" rx="6"/>`;
      const n = on.indexOf(i);
      if (n >= 0) s += T(x + 24, y + 19, String(n + 1), 'd-small d-mid');
    }
    return s;
  };

  registerGuide('grid-lights', {
    schema: 3,
    id: 'grid-lights',
    track: 'machine',
    order: 38,
    level: 'Easy',
    title: 'Grid Lights',
    concepts: ['react', 'state', 'timers', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '25 min', needs: ['A 3 by 3 grid without the middle cell', 'Clicking a cell lights it', 'When all eight are lit, they go out one by one in the reverse order of clicking', 'No clicks are taken while they go out'], hints: ['Keep one array in state: the order in which cells were lit.', 'A cell is lit when its index is in that array.', 'When the array is full, remove the last item every 300 ms with a timer that you clean up.'] },
    goal: 'After this guide you can build the grid lights task, choose a state shape that makes the reverse order easy, and run a timed sequence that never leaks timers.',
    ask: ['Build a **3 by 3 grid** where the middle cell is empty.', 'Clicking a cell **lights** it. When all are lit, they **go out in reverse order** of clicking, one every 300 ms.', 'What do you keep in state, and how do you stop clicks during the sequence?'],
    plain: 'Eight boxes light up when I click them. When all are on, they switch off one after another, last clicked first. How do I remember the order?',
    start: {
      know: 'You know `useState`, `useEffect`, cleanup and how to render a list.',
      need: 'The trick is the state shape. If you store **the order of clicks**, both "is it lit?" and "which goes out next?" come out of one array.'
    },
    words: [
      ['Order array', 'An array of cell indexes in the order they were clicked, such as `[2, 0, 7]`.'],
      ['Derived value', 'Something you calculate from state when rendering, instead of storing it twice.'],
      ['Deactivation phase', 'The time when the lights go out one by one and clicks are ignored.'],
      ['Cleanup', 'The function an effect returns. It stops the timer when state changes or the component goes away.'],
      ['Stack', 'Last in, first out. The last cell clicked is the first to go out.']
    ],
    big: [
      { figure: 'shape' },
      { word: ['Stack', 'Reverse order of clicking is exactly a stack: you push on click and pop during the deactivation phase.'] }
    ],
    lesson: [
      {
        title: 'Choose the state',
        body: [
          { word: ['Order array', 'Keep `const [order, setOrder] = useState([])`. A click pushes the cell index. Nothing else is stored.'] },
          { word: ['Derived value', 'Whether a cell is lit is `order.includes(i)`. Whether all are lit is `order.length === 8`. Neither needs its own state.'] },
          { table: { title: 'Two ways to store it', head: ['State shape', 'Lit?', 'Reverse order?'], rows: [['array of 8 booleans', 'easy', 'lost: you do not know the order'], ['booleans plus an order array', 'easy', 'easy, but two things to keep in step'], ['only the order array', '`includes`', 'pop the last item']] } },
          { think: { q: 'A user clicks a cell that is already lit. What should happen?', a: 'Nothing. Check `order.includes(i)` first, or the same index lands in the array twice and the count reaches 8 too early.' } }
        ]
      },
      {
        title: 'Draw the grid',
        body: [
          'Make the grid from data: a list of nine flags where `0` means "no cell here". This keeps the empty middle out of your logic, and the task can change the shape later.',
          { code: { label: 'Grid.jsx', lang: 'jsx', src: "const CONFIG = [\n  [1, 1, 1],\n  [1, 0, 1],\n  [1, 1, 1],\n].flat();\nconst TOTAL = CONFIG.filter(Boolean).length;   // 8\n\n<div className=\"grid\" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>\n  {CONFIG.map((has, i) => has ? (\n    <button\n      key={i}\n      type=\"button\"\n      aria-label={`Cell ${i + 1}`}\n      aria-pressed={order.includes(i)}\n      className={order.includes(i) ? 'cell on' : 'cell'}\n      disabled={busy || order.includes(i)}\n      onClick={() => light(i)}\n    />\n  ) : <span key={i} />)}\n</div>", notes: ['**Buttons**, not divs, so the grid works with a keyboard.', '**`aria-pressed`** tells a screen reader whether the cell is lit.', 'An empty `<span>` keeps the middle place in the CSS grid.'] } },
          { think: { q: 'Why count `TOTAL` from the config instead of writing 8?', a: 'If the interviewer asks for a 4 by 4 grid or another shape, only the config changes.' } }
        ]
      },
      {
        title: 'Run the deactivation',
        body: [
          { word: ['Deactivation phase', 'Keep `busy` in state. It turns on when the last cell is clicked and off when the array is empty again.'] },
          { word: ['Cleanup', 'Each step starts one `setTimeout` and the effect returns `clearTimeout`, so a step never runs twice.'] },
          { code: { label: 'the effect', lang: 'jsx', src: "function light(i) {\n  if (busy || order.includes(i)) return;\n  const next = [...order, i];\n  setOrder(next);\n  if (next.length === TOTAL) setBusy(true);\n}\n\nuseEffect(() => {\n  if (!busy) return;\n  if (order.length === 0) { setBusy(false); return; }\n  const t = setTimeout(() => setOrder(o => o.slice(0, -1)), 300);\n  return () => clearTimeout(t);\n}, [busy, order]);", notes: ['Each removal changes `order`, which runs the effect again and starts the next timer.', '`slice(0, -1)` makes a new array without the last item. Never `pop` the state array itself.'] } },
          { stepper: 'run' },
          { play: { id: 'stack', title: 'Try it: the order of going out', task: 'Change the clicks to [7, 6, 5, 3, 2, 1, 0, 8]. Which cell goes out first?', js: "const clicks = [2, 0, 7, 3, 8, 1, 6, 5];\nlet order = [];\nfor (const c of clicks) order = [...order, c];\n\nconst out = [];\nwhile (order.length) {\n  out.push(order.at(-1));       // the last one clicked\n  order = order.slice(0, -1);\n}\nconsole.log('clicked :', clicks.join(' '));\nconsole.log('goes out:', out.join(' '));" } },
          { think: { q: 'Why is `setInterval` riskier here than one `setTimeout` per step?', a: 'An interval must be stopped at the right moment. If you forget, it keeps removing from an empty array or runs twice in StrictMode. One timeout per step stops by itself.' } }
        ]
      },
      {
        title: 'Try the whole thing',
        body: [
          { play: { id: 'grid', run: true, height: 260, title: 'Try it: grid lights in plain JavaScript', task: 'Change 300 to 600. Then let the grid go out in click order instead of reverse order.', html: "<style>\n  .g { display: grid; grid-template-columns: repeat(3, 56px); gap: 8px; }\n  .g button { height: 56px; border: 2px solid #888; border-radius: 8px; background: #fff; }\n  .g button.on { background: #2e9e5b; }\n</style>\n<div class=\"g\" id=\"g\"></div>\n<p id=\"s\">Click every cell.</p>\n<script>\n  const CONFIG = [1, 1, 1, 1, 0, 1, 1, 1, 1];\n  const TOTAL = CONFIG.filter(Boolean).length;\n  let order = [], busy = false;\n  const g = document.getElementById('g');\n\n  function draw() {\n    g.textContent = '';\n    CONFIG.forEach((has, i) => {\n      if (!has) { g.append(document.createElement('span')); return; }\n      const b = document.createElement('button');\n      b.setAttribute('aria-label', 'Cell ' + (i + 1));\n      b.setAttribute('aria-pressed', order.includes(i));\n      b.className = order.includes(i) ? 'on' : '';\n      b.disabled = busy || order.includes(i);\n      b.onclick = () => light(i);\n      g.append(b);\n    });\n    document.getElementById('s').textContent = busy ? 'Going out...' : order.length + ' of ' + TOTAL + ' lit';\n  }\n  function light(i) {\n    order = [...order, i];\n    if (order.length === TOTAL) { busy = true; step(); }\n    draw();\n  }\n  function step() {\n    if (!order.length) { busy = false; draw(); return; }\n    setTimeout(() => { order = order.slice(0, -1); draw(); step(); }, 300);\n  }\n  draw();\n</script>" } },
          { think: { q: 'In this version, what stops two sequences from running at once?', a: '`busy` disables every button, so no new click can call `light` until the array is empty.' } }
        ]
      },
      {
        title: 'Follow-up questions',
        body: [
          { list: ['**Any grid size:** read rows and columns from props and build `CONFIG` from them.', '**Click a lit cell to switch it off early:** remove that index from the array with `filter`.', '**Pause the sequence:** add `paused` to the effect, like the traffic light guide.', '**Unmount during the sequence:** the cleanup clears the pending timer, so nothing updates a gone component.'] },
          { think: { q: 'The interviewer says "now also show the click number on each lit cell". Do you need new state?', a: 'No. The number is `order.indexOf(i) + 1`, derived from the same array.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Using a reducer', body: [
        'With more actions, such as "light", "step", "reset" and "pause", a reducer keeps all rules in one pure function that you can test without React.'
      ] },
      { title: 'Respecting reduced motion', body: [
        'Add a CSS transition on the background so lights fade. Turn it off inside `@media (prefers-reduced-motion: reduce)`.'
      ] }
    ],
    walk: [
      'The finished component:',
      { code: { label: 'GridLights.jsx', lang: 'jsx', src: "const CONFIG = [1, 1, 1, 1, 0, 1, 1, 1, 1];\nconst TOTAL = CONFIG.filter(Boolean).length;\n\nexport default function GridLights({ stepMs = 300 }) {\n  const [order, setOrder] = useState([]);\n  const [busy, setBusy] = useState(false);\n\n  function light(i) {\n    if (busy || order.includes(i)) return;\n    const next = [...order, i];\n    setOrder(next);\n    if (next.length === TOTAL) setBusy(true);\n  }\n\n  useEffect(() => {\n    if (!busy) return;\n    if (order.length === 0) { setBusy(false); return; }\n    const t = setTimeout(() => setOrder(o => o.slice(0, -1)), stepMs);\n    return () => clearTimeout(t);\n  }, [busy, order, stepMs]);\n\n  return (\n    <>\n      <div className=\"grid\">\n        {CONFIG.map((has, i) => has ? (\n          <button key={i} type=\"button\" aria-label={`Cell ${i + 1}`}\n            aria-pressed={order.includes(i)}\n            className={order.includes(i) ? 'cell on' : 'cell'}\n            disabled={busy || order.includes(i)}\n            onClick={() => light(i)} />\n        ) : <span key={i} />)}\n      </div>\n      <p aria-live=\"polite\">{busy ? 'Going out' : `${order.length} of ${TOTAL} lit`}</p>\n    </>\n  );\n}", notes: ['**One array** holds the whole game. Lit, count and click number are derived.', '**`busy`** blocks clicks during the sequence.', '**The effect** removes one cell per run and always cleans up its timer.'] } }
    ],
    mistakes: [
      { wrong: 'Eight booleans only.', right: 'Store the click order, so the reverse order is known.' },
      { wrong: 'Letting a lit cell be clicked again.', right: 'Ignore it, or the count reaches the total too early.' },
      { wrong: '`order.pop()` on the state array.', right: 'Make a new array with `slice(0, -1)`.' },
      { wrong: 'Clicks allowed while the lights go out.', right: 'Disable the cells while `busy` is true.' },
      { wrong: 'Divs with click handlers.', right: 'Buttons with `aria-pressed`, so keyboard and screen readers work.' }
    ],
    say: [
      'I keep one array of cell indexes in click order. Whether a cell is lit, the count and the click number are all derived from it, so nothing can get out of step.',
      'When the array reaches the number of cells, I set busy, which disables the buttons. An effect removes the last index every 300 ms with one setTimeout per step and clears it in the cleanup, so reverse order falls out of the stack.',
      'The grid shape comes from a config, the cells are buttons with aria-pressed, and the delay is a prop.'
    ],
    follow: [
      ['How do you support a 5 by 5 grid?', 'Build the config from rows and columns, and count the total from it.'],
      ['What if they should go out in click order?', 'Remove the first item with `slice(1)` instead of the last.'],
      ['Why not store `isLit` per cell as well?', 'It would duplicate the array and could disagree with it.'],
      ['How would you test it?', 'With fake timers: click all cells, advance 300 ms, and check that the last clicked cell is off.']
    ],
    quiz: [
      ['What is the only state the game needs, apart from busy?', 'The array of indexes in click order.'],
      ['How do you know a cell is lit?', '`order.includes(i)`.'],
      ['Which data structure gives reverse order?', 'A stack: push on click, pop at the end.'],
      ['How do you remove the last item without changing state?', '`order.slice(0, -1)`.'],
      ['What stops clicks during the sequence?', 'The busy flag disables the buttons.'],
      ['Why return `clearTimeout` from the effect?', 'So each step runs once and nothing runs after unmount.']
    ],
    takeaways: [
      'Store the click order, derive everything else.',
      'Reverse order is a stack.',
      'One timeout per step, cleaned up in the effect.',
      'Block clicks while the sequence runs.',
      'Buttons with aria-pressed, shape from config.'
    ],
    figures: [
      {
        id: 'shape', viewBox: '0 0 360 120', title: 'The grid and its state',
        desc: 'A 3 by 3 grid without the middle cell. Three cells are lit, numbered 1, 2 and 3 in click order.',
        caption: 'State: order = [2, 0, 7]. The numbers are the click order.',
        svg: grid([2, 0, 7])
      }
    ],
    steppers: [
      {
        id: 'run', viewBox: '0 0 360 120', title: 'Going out in reverse order',
        desc: 'All eight cells are lit. Every 300 ms the last clicked cell goes out, until none are lit.',
        svg: frames([
          ['All eight are lit. busy turns on, and the cells are disabled.', grid([2, 0, 7, 3, 8, 1, 6, 5])],
          ['After 300 ms, the cell clicked last, number 8, goes out.', grid([2, 0, 7, 3, 8, 1, 6])],
          ['After another 300 ms, number 7 goes out. This repeats.', grid([2, 0, 7, 3, 8, 1])],
          ['The array is empty, busy turns off, and the grid can be played again.', grid([])]
        ])
      }
    ],
    demos: [],
    prereqs: [['react-basics', 'components and state'], ['useeffect-deps-cleanup', 'effects and cleanup']],
    related: ['traffic-light', 'memory-game', 'tic-tac-toe-nxn', 'stopwatch-laps'],
    staff: [
      'Ask first whether order matters, because it decides the state shape.',
      'Keep timing and rules in a reducer once there are more than two actions.',
      'Make the delay a prop, so tests and design can change it.'
    ],
    sources: [
      ['React Docs: Choosing the state structure', 'https://react.dev/learn/choosing-the-state-structure'],
      ['React Docs: Synchronizing with Effects', 'https://react.dev/learn/synchronizing-with-effects'],
      ['MDN: aria-pressed', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed']
    ],
    portal: {
      good: ['State is one array of indexes in click order; lit is includes(i), count is length, click number is indexOf + 1.', 'When full, set busy (disables buttons) and an effect pops the last index every 300 ms with one setTimeout per step and clearTimeout in cleanup.'],
      code: { lang: 'jsx', tags: ['react', 'machine coding'], src: "useEffect(() => {\n  if (!busy) return;\n  if (!order.length) return setBusy(false);\n  const t = setTimeout(() => setOrder(o => o.slice(0, -1)), 300);\n  return () => clearTimeout(t);\n}, [busy, order]);" }
    }
  });
})();
