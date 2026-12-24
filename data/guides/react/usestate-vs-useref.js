(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';

  registerGuide('usestate-vs-useref', {
    schema: 2,
    id: 'usestate-vs-useref', track: 'react', order: 3, level: 'Easy',
    title: 'useState vs useRef: which one, and why a ref does not re-render',
    concepts: ['react', 'hooks', 'dom', 'rendering'],
    verified: '2026-12-24',
    goal: 'You build a stopwatch. You press Lap four times, the code stores 4, and the page still says 0. Then something unrelated happens and the page jumps straight to 4. By the end of this guide you will know what state and refs have in common, why only one of them updates the screen, why an ordinary variable is not enough, when it is safe to read a ref, and how to choose between the two in a few seconds.',
    question: ['useState vs useRef: which one, and why a ref does not re-render.'],
    ask: [
      'What is the difference between `useState` and `useRef`?',
      'Why doesn\'t mutating `ref.current` trigger a re-render?',
      'Why is `useRef(0)` better than a plain `let count = 0` inside a component?',
      'What are the dangers of reading or writing `ref.current` during render?'
    ],
    plain: 'A component can remember things in two ways. One of them tells React to redraw when it changes and the other keeps quiet. Which should you use, and what goes wrong if you pick the quiet one for something the user can see?',
    expects: [
      'That you give the one deciding question: **does the screen depend on this value?**',
      'That you explain **why** a ref is silent: it is a plain object, and nobody tells React that it changed.',
      'That you can compare **three** kinds of memory: a local variable, a ref and state.',
      'That you know the common jobs for a ref: **DOM elements, timer ids and other handles**.',
      'That you keep refs **out of the render**, and can say what goes wrong otherwise.'
    ],
    words: [
      ['Render', 'React calling your component function to find out what should be on screen.'],
      ['Commit', 'The moment after a render when React updates the real page.'],
      ['Hook', 'A function whose name starts with `use` and that gives a component a React feature, such as memory.'],
      ['State', 'Memory that belongs to the display. `const [laps, setLaps] = useState(0)` keeps a number, and `setLaps` asks for a new render.'],
      ['Setter', 'The function that changes state, such as `setLaps`. Calling it is how React learns that something changed.'],
      ['Ref', 'Memory that React keeps but does not watch. `const timer = useRef(null)` gives you an object with one field, `timer.current`.'],
      ['Mutate', 'To change an existing object in place, as in `timer.current = 5`, instead of making a new one.'],
      ['Local variable', 'A `let` or `const` inside the function. It is created again on every render and forgotten afterwards.'],
      ['Module variable', 'A variable outside every function in the file. All copies of the component share it.'],
      ['DOM element', 'A real element on the page, such as an `<input>`. Only the browser creates these, and a ref can hold one.'],
      ['Handle', 'Something you must keep in order to use or cancel it later: the id from `setInterval`, a socket, a map object.'],
      ['Event handler', 'A function that runs because the user did something, such as `onClick`. It does not run during the render.'],
      ['Effect', 'Code in `useEffect`, which runs after the page has been updated.'],
      ['Ref callback', 'A function passed as `ref`. React calls it with the element when the element appears.']
    ],
    prereqs: [['react-basics', 'components, `useState` and events'], ['props-vs-state', 'what counts as state']],
    analogy: {
      title: 'the scoreboard and the notebook',
      paras: [
        'At a village cricket match there is a big scoreboard and an umpire with a notebook. When a run is scored, someone tells the board operator, and the whole crowd sees the new number. The umpire also keeps private notes, such as how many balls are left in the over. They write those down without a word to anyone, because nobody in the crowd needs them.',
        'Now suppose the scorer writes the runs in the notebook instead. The number is correct and safely stored, and the board still says 0. Later the operator repaints the board for another reason, glances at the notebook and suddenly shows 4. Nothing was lost: the news simply never reached the board. State is the scoreboard and a ref is the notebook. The fix is not to repaint the board more often. It is to put public numbers on the board in the first place.'
      ]
    },
    figures: [
      {
        id: 'paths', viewBox: '0 0 720 300', title: 'What happens after a value changes',
        desc: 'Two rows. In the top row setLaps(4) stores the value and tells React, React calls the component again, and the screen shows 4, all in green. In the bottom row laps.current = 4 stores the value, and then there is a gap: React is not told, no render happens, and the screen still shows 0, in red.',
        caption: 'Both rows store the number. Only the setter **tells React**, and React renders only when it is told.',
        svg: `${B(16, 30, 180, 70, 'f-blue', ['setLaps(4)', M], ['stores 4', S])}${A('M196 65 H244', '-good')}${B(250, 30, 200, 70, 'f-green', ['React is told', 'd-bold'], ['calls the component', S])}${A('M450 65 H498', '-good')}${B(504, 30, 200, 70, 'f-green', ['the screen shows 4', 'd-bold'])}
          ${L('M16 140 H704')}
          ${B(16, 180, 180, 70, 'f-blue', ['laps.current = 4', M], ['stores 4', S])}<rect class="f-none" x="250" y="180" width="200" height="70" rx="8"/>${T(350, 211, 'nobody tells React', 'd-dim d-mid')}${T(350, 230, 'no render', S + ' d-mid')}${B(504, 180, 200, 70, 'f-red', ['the screen shows 0', 'd-bold'], ['until something else renders', 'd-bad d-small'])}`
      },
      {
        id: 'three', viewBox: '0 0 720 320', title: 'Three kinds of memory across three renders',
        desc: 'Three rows and three renders. A local variable starts at 0 in each render, so it is reset every time, shown in red. A ref is one box that stretches across all three renders and holds 0, then 1, then 2, but changing it did not cause any render. State has a separate value for each render, 0, 1 and 2, and each change caused the next render.',
        caption: 'A local variable is **forgotten**, a ref is **remembered quietly**, and state is **remembered and shown**.',
        svg: `${['render 1', 'render 2', 'render 3'].map((t, i) => T(250 + i * 190, 24, t, 'd-dim d-mid')).join('')}
          ${T(12, 72, 'let n = 0', M)}${T(12, 90, 'forgotten', 'd-bad d-small')}${[0, 1, 2].map(i => B(180 + i * 190, 46, 140, 52, 'f-red', ['starts at 0', M])).join('')}
          ${T(12, 162, 'useRef(0)', M)}${T(12, 180, 'one shared box', S)}<rect class="f-yellow" x="180" y="136" width="520" height="52" rx="8"/>${[0, 1, 2].map(i => T(250 + i * 190, 167, `current: ${i}`, 'd-mono d-mid')).join('')}
          ${T(12, 252, 'useState(0)', M)}${T(12, 270, 'causes the render', 'd-good d-small')}${[0, 1, 2].map(i => B(180 + i * 190, 226, 140, 52, 'f-green', [`n is ${i}`, M])).join('')}${A('M320 252 H364', '-good')}${A('M510 252 H554', '-good')}${T(345, 300, 'setN(1)', 'd-mono d-mid')}${T(535, 300, 'setN(2)', 'd-mono d-mid')}`
      },
      {
        id: 'choose', viewBox: '0 0 720 300', title: 'Which one do I need?',
        desc: 'Three questions from top to bottom. Can you calculate the value? Then use a plain variable. Does the screen depend on it? Then use useState. Must it survive to the next render, although nobody sees it? Then use useRef. If none applies, a local variable is enough.',
        caption: 'The second question decides nearly every case: **if the user can see it, it is state.**',
        svg: `${[['Can I calculate it', 'from other values?', 'a plain variable', 'f-grey'], ['Does the screen', 'depend on it?', 'useState', 'f-green'], ['Must it survive until', 'the next render?', 'useRef', 'f-yellow']].map(([a, b, c, k], i) => `${B(30, 14 + i * 96, 270, 60, 'f-blue', a, b)}${A(`M300 ${44 + i * 96} H434`, '-good')}${T(366, 36 + i * 96, 'yes', 'd-good d-small d-mid')}${B(440, 14 + i * 96, 250, 60, k, [c, i ? 'd-mono' : 'd-bold'])}${i < 2 ? A(`M165 ${74 + i * 96} V${104 + i * 96}`) + T(176, 96 + i * 96, 'no', S) : ''}`).join('')}${T(165, 288, 'no: a local variable is enough', S + ' d-mid')}${L('M165 266 V274')}`
      },
      {
        id: 'when', viewBox: '0 0 720 270', title: 'When a DOM ref is filled in',
        desc: 'A time line with four stages. During the first render the ref is null, shown in red. In the commit React creates the input and puts it in the ref. After that, effects and event handlers can use it, shown in green. When the element is removed, React sets the ref back to null.',
        caption: 'The element does not exist while your component is running for the first time. **Use the ref in handlers and effects**, not in the render.',
        svg: `${[['1. render', 'inputRef.current', 'null', 'f-red'], ['2. commit', 'React creates it', '&lt;input&gt;', 'f-yellow'], ['3. effects, events', 'inputRef.current', '&lt;input&gt;', 'f-green'], ['4. removed', 'React clears it', 'null', 'f-grey']].map(([a, b, c, k], i) => `${B(12 + i * 178, 50, 160, 92, k, [a, 'd-bold'], [b, S], [c, M])}${i < 3 ? A(`M${172 + i * 178} 96 H${184 + i * 178}`) : ''}`).join('')}
          ${T(92, 180, 'do not read it here', 'd-bad d-small d-mid')}${T(448, 180, 'focus(), scroll, measure', 'd-good d-small d-mid')}${L('M12 206 H704')}${T(358, 232, 'time', S + ' d-mid')}`
      },
      {
        id: 'purity', viewBox: '0 0 720 280', title: 'Why a ref in the render gives unreliable output',
        desc: 'A component writes seen.current plus 1 during its render. React may run the render once, twice in StrictMode, or start it and throw it away. The box ends up as 1, 2 or 3 for the same visible result, shown in red. With state set from the click handler, the value is 1 in every case, shown in green.',
        caption: 'React may repeat or drop a render. Code in a render must give the **same result however often it runs**.',
        svg: `${T(180, 26, 'seen.current += 1 in the render', 'd-mono d-mid')}${T(550, 26, 'setSeen(s =&gt; s + 1) in the click', 'd-mono d-mid')}${L('M365 12 V268')}
          ${[['rendered once', '1'], ['StrictMode renders twice', '2'], ['a render was thrown away', '3']].map(([a, n], i) => `${B(16, 50 + i * 68, 220, 48, 'f-grey', a)}${A(`M236 ${74 + i * 68} H274`, '-bad')}${B(280, 50 + i * 68, 66, 48, 'f-red', [n, 'd-mono d-bad'])}`).join('')}
          ${['one click, one render', 'one click, StrictMode', 'one click, a render dropped'].map((t, i) => `${B(384, 50 + i * 68, 220, 48, 'f-grey', t)}${A(`M604 ${74 + i * 68} H632`, '-good')}${B(638, 50 + i * 68, 66, 48, 'f-green', ['1', 'd-mono d-good'])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'laps', viewBox: '0 0 720 200', title: 'A lap counter kept in the wrong place',
      desc: 'Six frames follow a lap counter stored in a ref. The page shows 0. Each press of Lap changes the box to 1 and then 2, but the page stays at 0. Then an unrelated state change makes the component render, it reads the box, and the page jumps to 2.',
      svg: `${T(120, 28, 'laps.current (the box)', S + ' d-mid')}${T(360, 28, 'React', S + ' d-mid')}${T(600, 28, 'on screen', S + ' d-mid')}
        <g class="step-frame" data-caption="Step 1: the first render. useRef creates the box with 0, the JSX reads it, and the page shows 0 laps. Everything agrees.">${B(20, 40, 200, 80, 'f-yellow', ['0', 'd-title'])}${B(260, 40, 200, 80, 'f-green', 'rendered')}${B(500, 40, 200, 80, 'f-green', ['0 laps', 'd-title'])}${A('M220 80 H254')}${A('M460 80 H494')}</g>
        <g class="step-frame" data-caption="Step 2: the user presses Lap. The handler runs laps.current += 1. This is an ordinary assignment to an ordinary object, and the box now holds 1.">${B(20, 40, 200, 80, 'f-yellow', ['1', 'd-title'])}${B(260, 40, 200, 80, 'f-grey', 'not told')}${B(500, 40, 200, 80, 'f-red', ['0 laps', 'd-title d-bad'])}${T(20, 170, 'laps.current += 1', M)}</g>
        <g class="step-frame" data-caption="Step 3: nothing else happens. React does not watch the box, so it has no reason to call the component. The user sees 0 and presses again.">${B(20, 40, 200, 80, 'f-yellow', ['1', 'd-title'])}${B(260, 40, 200, 80, 'f-grey', 'idle')}${B(500, 40, 200, 80, 'f-red', ['0 laps', 'd-title d-bad'])}${T(500, 170, '"The button is broken"', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: the second press makes the box 2. The value is safe and correct. Only the display is behind.">${B(20, 40, 200, 80, 'f-yellow', ['2', 'd-title'])}${B(260, 40, 200, 80, 'f-grey', 'idle')}${B(500, 40, 200, 80, 'f-red', ['0 laps', 'd-title d-bad'])}${T(20, 170, 'laps.current += 1', M)}</g>
        <g class="step-frame" data-caption="Step 5: the user opens the settings panel, which is state. React is told about that change and calls the component again.">${B(20, 40, 200, 80, 'f-yellow', ['2', 'd-title'])}${B(260, 40, 200, 80, 'f-blue', 'rendering')}${B(500, 40, 200, 80, 'f-red', ['0 laps', 'd-title d-bad'])}${T(260, 170, 'setOpen(true)', M)}${A('M330 156 V126')}</g>
        <g class="step-frame" data-caption="Step 6: this render reads the box, finds 2, and the page jumps from 0 to 2. The bug seems to come and go, because the display is right only after some other update.">${B(20, 40, 200, 80, 'f-yellow', ['2', 'd-title'])}${A('M220 80 H254')}${B(260, 40, 200, 80, 'f-green', 'reads the box')}${A('M460 80 H494')}${B(500, 40, 200, 80, 'f-orange', ['2 laps', 'd-title'])}${T(500, 170, 'jumped from 0 to 2', 'd-warn')}</g>`
    }],
    bigPicture: [
      'Both hooks let a component remember something between renders. The difference is what happens when the value changes. State has a setter, and calling it is a message to React. A ref has no setter. You write to an ordinary object, and React never hears about it.',
      { figure: 'paths' },
      'So the choice does not depend on the type of the value. A number can be state or a ref, and so can an object. It depends on the **job**. If the value is part of what the user sees, React has to know when it changes. If it is a private detail, such as the id of a running timer, telling React would only cause a pointless render.',
      { figure: 'three' }
    ],
    stepsIntro: ['The running example is a stopwatch on `gym.example`. It has a Start button, a Stop button, a Lap button and a text field for the name of the exercise. It needs both kinds of memory, so it shows clearly which is which.'],
    steps: [
      {
        title: 'why an ordinary variable is not enough',
        body: [
          'A component is a function. When you write `let laps = 0` inside it, that line runs every time React calls the function, so each render begins again at 0. Whatever the last render stored is gone.',
          'There is a second problem. Changing a local variable does not tell React anything, so even within one render the page would not follow.',
          'Moving the variable outside the function seems to help, because the value now survives. But a module variable is shared by every copy of the component. Put two stopwatches on the page and they count each other\'s laps. On a server that renders pages for many people, one visitor\'s value can appear in another visitor\'s page.',
          'What you want is memory that belongs to **this** copy of the component and lasts as long as it does. React offers that in two forms.'
        ]
      },
      {
        title: 'state is memory that the screen depends on',
        body: [
          '`const [laps, setLaps] = useState(0)` gives you the current value and a setter. When you call `setLaps(1)`, React stores the 1 and plans a render. In that render `laps` is 1, the JSX contains 1, and React updates the page.',
          'Within a single render the value never changes. If you call `setLaps(laps + 1)` and then log `laps` on the next line, you still see the old number. The new one belongs to the next render. This is a feature: everything in one render agrees with everything else.',
          'For the stopwatch, the number of laps, the elapsed time and "is it running?" are all state. Each of them changes something that the user can see.'
        ]
      },
      {
        title: 'a ref is a box that React keeps and does not watch',
        body: [
          '`const timer = useRef(null)` gives you an object that looks like `{ current: null }`. React creates it in the first render and hands you the **same object** in every later render. You can put anything in `current` and take it out again.',
          'Why does changing it not cause a render? Because there is nothing special about it. `timer.current = 5` is a normal JavaScript assignment to a normal object. JavaScript does not announce assignments, and React does not go looking for them.',
          { stepper: 'laps' },
          'The last frame shows why this bug is confusing. The page is not always wrong. It corrects itself whenever something else happens to cause a render, so a tester may report that the counter "sometimes works".',
          { callout: { kind: 'warn', paras: ['If your JSX reads it, it must be state. If only your event handlers and effects read it, it can be a ref.'] } }
        ]
      },
      {
        title: 'use a ref for handles you need later',
        body: [
          'Pressing Start calls `setInterval`, and the browser gives back an id. Pressing Stop needs that id for `clearInterval`. The two clicks happen in different renders, so a local variable would have forgotten it.',
          'Could the id be state? It would work, but storing it would cause a render in which nothing on the page is different. Nobody looks at a timer id. That makes it a perfect fit for a ref.',
          'The same reasoning covers other handles: an `AbortController` for a request, a WebSocket, an observer, or the object that a map library returns. They have to survive, and they are not part of the picture.',
          { figure: 'choose' }
        ]
      },
      {
        title: 'use a ref to reach a real element',
        body: [
          'Most of the time you describe the page and let React build it. A few jobs need the actual element: moving focus, scrolling something into view, measuring a size, or playing a video. For those, pass the ref to the element: `<input ref={nameRef} />`.',
          'React fills in `nameRef.current` when it has created the element. That happens in the commit, **after** your function has returned. In the first render the ref is therefore still `null`, and `nameRef.current.focus()` in the body of the component would throw an error.',
          { figure: 'when' },
          'In a click handler the element is there, since the user has just clicked on a page that exists. In an effect it is there as well. If the element is shown only under a condition, the ref goes back to `null` when it disappears, so write `nameRef.current?.focus()` when you are not certain.',
          'Use this access for actions, not for changes that React also manages. If you remove a child or change text through a ref, React\'s description no longer agrees with the page, and the next update may fail or undo your change.'
        ]
      },
      {
        title: 'keep refs out of the render',
        body: [
          'React expects a render to be a calculation: the same props and state should give the same result. A ref is outside that agreement. Its value may change at any time, and nothing records which value a render used.',
          'Reading a ref in the JSX gives you a display that falls behind, as in the lap counter. Writing to a ref during the render is less obvious and also harmful. React may call your function twice in development, or start a render and abandon it when something more urgent arrives. Each of those calls would write again.',
          { figure: 'purity' },
          'There is one accepted exception, which is setting something up once. If the first value is expensive to create, you may write `if (player.current === null) player.current = createPlayer()`. The result is the same however often the render runs, so nothing becomes unpredictable.'
        ]
      },
      {
        title: 'put both together in the stopwatch',
        body: [
          'Now the design follows without much thought. Elapsed time, laps and `isRunning` are on the screen, so they are state. The interval id is only needed by Stop, so it is a ref. The text field needs focus after a reset, so it gets a DOM ref.',
          { table: { title: 'Every value in the stopwatch', head: ['Value', 'Does the user see it?', 'Memory'], rows: [['Elapsed seconds', 'Yes', '`useState`'], ['Number of laps', 'Yes', '`useState`'], ['Is it running?', 'Yes, it changes the button', '`useState`'], ['Interval id', 'No, only Stop needs it', '`useRef`'], ['The input element', 'The element yes, the ref no', '`useRef`'], ['Average lap time', 'Yes, but it can be calculated', 'A plain variable']], note: 'The last row is easy to miss. A value that follows from other values needs no memory of its own.' } },
          'If you later decide to show something that was private, such as "timer 7 is active", move it from the ref to state. The question has not changed. The answer has.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A quick check in code review' },
      { ordered: ['Search for `.current` inside the returned JSX. That value should probably be state.', 'Search for `.current =` in the body of a component. Only a one-time setup is acceptable there.', 'Look for state that no JSX uses. It causes renders for nothing and may belong in a ref.', 'Look for `let` at the top of a component file. Two copies of the component would share it.', 'Check that every handle kept in a ref is also cleaned up when the component leaves the page.'] },
      { callout: { kind: 'version', paras: ['In React 19 a component can receive `ref` as an ordinary prop, so `forwardRef` is no longer needed for new code. A ref callback may also return a cleanup function. In React 18 you still need `forwardRef`, and the callback is called with `null` instead (verify on your React version).'] } }
    ],
    staffIntro: 'A staff-level answer adds four points: how refs are passed in React 19, when a ref callback is better, why module variables are dangerous on a server, and how a ref can carry the latest value.',
    staffPoints: [
      { title: 'Pass a ref like any other prop, and expose as little as you can', body: [
        'A reusable `TextField` often has to let its parent focus the input. In React 19 it can take `ref` from its props and put it on the `<input>`. Older code wraps the component in `forwardRef`, which does the same job, and you will see it in libraries for years.',
        { callout: { kind: 'staff', paras: ['Handing out the raw element lets a parent change anything about it, and that becomes part of your public API without anyone deciding it. `useImperativeHandle` can expose just `focus()`. It is extra code, so use it for shared components rather than for everything.'] } }
      ] },
      { title: 'Use a ref callback when the element comes and goes', body: [
        'An effect with an empty dependency list runs once, after the first render. If the element is not on the page yet, because it is waiting for data, the effect finds `null` and never tries again. This is a common reason for an observer that "does not work on slow connections".',
        'A ref callback has no such gap. React calls it at the moment the element appears, whenever that is. In React 19 it can return a cleanup function, so connecting and disconnecting an observer sit in the same few lines.'
      ] },
      { title: 'Never keep per-user values in a module variable', body: [
        'In the browser each visitor has their own copy of your JavaScript, so a module variable looks harmless. On a server one copy handles many visitors. A variable that holds "the current user" is then overwritten by whichever request came last.',
        'This is a privacy incident and not only a display bug. A ref or state belongs to one component in one render tree, so it cannot leak in this way. Constants and shared caches of public data are fine at module level.'
      ] },
      { title: 'A ref can hold the latest value for old callbacks', body: [
        'A function that was handed to `setInterval` or to an outside library keeps the values from the render in which it was made. If it reads a ref instead, it gets whatever is in the box now. That makes a ref a useful bridge between React and code that does not know about React.',
        { callout: { kind: 'staff', paras: ['Inside an effect, prefer `useEffectEvent` in React 19.2 and later. It says the same thing more clearly and the linter understands it. Keep the ref version for callbacks that you give to other libraries.'] } }
      ] }
    ],
    walks: [
      { label: 'LapCounter.jsx: the ref that should be state', lang: 'jsx',
        code: `// LapCounter.jsx: stores the laps correctly and shows them wrongly
function LapCounter() {
  const laps = useRef(0);
  return (
    <>
      <p>{laps.current} laps</p>
      <button onClick={() => { laps.current += 1; }}>Lap</button>
    </>
  );
}

// Fixed: the page shows it, so it is state
function LapCounter() {
  const [laps, setLaps] = useState(0);
  return (
    <>
      <p>{laps} laps</p>
      <button onClick={() => setLaps(n => n + 1)}>Lap</button>
    </>
  );
}`,
        notes: [
          'In the first version the click works. The box really holds 1, then 2. But the paragraph was produced by an earlier render, and nothing asks for another.',
          'In the second version `setLaps` does two jobs: it stores the new number and requests a render. The form `n => n + 1` means "one more than the current value", so two quick clicks both count.'
        ] },
      { label: 'Stopwatch.jsx: state for the display, a ref for the timer', lang: 'jsx',
        code: `// Stopwatch.jsx: each value in the right kind of memory
import { useEffect, useRef, useState } from 'react';

export function Stopwatch() {
  const [startedAt, setStartedAt] = useState(null);
  const [now, setNow] = useState(0);
  const timer = useRef(null);

  function start() {
    clearInterval(timer.current);
    setStartedAt(Date.now());
    setNow(Date.now());
    timer.current = setInterval(() => setNow(Date.now()), 100);
  }
  function stop() {
    clearInterval(timer.current);
    timer.current = null;
  }
  useEffect(() => () => clearInterval(timer.current), []);

  const seconds = startedAt === null ? 0 : (now - startedAt) / 1000;
  return (
    <>
      <p>{seconds.toFixed(1)} s</p>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </>
  );
}`,
        notes: [
          'The two state values decide what the paragraph says. `seconds` is calculated from them, so it needs no memory of its own.',
          '`timer` is written in `start` and read in `stop`. Both are event handlers, so the render never touches the ref. Starting twice is safe, because `start` clears any earlier timer first.',
          'The effect has only one job, which is to clear the timer if the component leaves the page while it is running. The linter may point out that a ref can change before a cleanup runs. Here that is what we want: the cleanup should use the latest id.'
        ] },
      { label: 'ExerciseName.jsx: reaching a real element', lang: 'jsx',
        code: `// ExerciseName.jsx: clear the field and put the cursor back in it
export function ExerciseName({ onAdd }) {
  const [name, setName] = useState('');
  const inputRef = useRef(null);

  function add() {
    onAdd(name);
    setName('');
    inputRef.current.focus();
  }

  return (
    <>
      <label>Exercise
        <input ref={inputRef} value={name} onChange={e => setName(e.target.value)} />
      </label>
      <button onClick={add}>Add</button>
    </>
  );
}`,
        notes: [
          'The text is state, because the input shows it. The element is in a ref, because `focus()` is an action, and actions cannot be described in JSX.',
          '`inputRef.current` is read inside `add`, a click handler. By then the page exists, so the ref is filled in. The same line in the body of the component would fail in the first render.',
          'Moving focus back to the field is a small kindness for people who use a keyboard. They can type the next exercise without searching for the input.'
        ] },
      { label: 'VideoPlayer.jsx: create something expensive once', lang: 'jsx',
        code: `// VideoPlayer.jsx: the argument to useRef is evaluated on every render
const player = useRef(createPlayer()); // creates a player each time, keeps only the first

// Instead, fill the box the first time only
const player = useRef(null);
if (player.current === null) {
  player.current = createPlayer();
}`,
        notes: [
          'JavaScript evaluates arguments before it calls a function. So `createPlayer()` runs in every render, even though React ignores the result after the first one.',
          '`useState` has a neat answer to this, because it accepts a function: `useState(() => createPlayer())` calls it only once. `useRef` has no such form, so you write the check yourself.',
          'This is the one place where writing to a ref during a render is accepted, since every repeat gives the same result.'
        ] }
    ],
    demos: [
      {
        title: 'Three counters, one button',
        intro: 'Each press adds one to the memory you choose. Compare what is stored with what the page shows. The second button causes a render for an unrelated reason.',
        markup: `<div class="demo-controls"><label>Add one to <select class="ur-which"><option value="local">a local variable</option><option value="ref" selected>a ref</option><option value="state">state</option></select></label><button type="button" class="ur-add">Add one</button><button type="button" class="ur-render">Render for another reason</button><button type="button" class="ur-reset">Reset</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Memory</th><th scope="col">Stored now</th><th scope="col">On the page</th></tr></thead><tbody class="ur-rows"></tbody></table><p>Renders so far: <b class="ur-count"></b></p></div><p class="demo-readout ur-read" aria-live="polite"></p>`,
        css: '.ur-rows tr.is-behind td{color:var(--bad)}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let stored, page, renders;
          const names = { local: 'let n = 0', ref: 'useRef(0)', state: 'useState(0)' };
          function paint(note) {
            G.put($('.ur-rows'), Object.keys(names).map(k => G.el('tr', { class: stored[k] !== page[k] ? 'is-behind' : null }, G.el('th', { scope: 'row' }, G.el('code', {}, names[k])), G.el('td', {}, stored[k]), G.el('td', {}, page[k]))));
            G.put($('.ur-count'), renders); G.put($('.ur-read'), note);
          }
          // A render makes the local variable start again and copies the rest to the page.
          function render() { renders++; stored.local = 0; page = Object.assign({}, stored); }
          $('.ur-add').addEventListener('click', () => {
            const k = $('.ur-which').value, before = page.ref;
            stored[k]++;
            if (k === 'state') { render(); paint('The setter told React, so it rendered.' + (page.ref !== before ? ' That render also picked up the waiting ref value.' : '')); }
            else paint(k === 'ref' ? 'Stored: ' + stored.ref + '. Shown: ' + page.ref + '. React was not told.' : 'The variable changed, nobody was told, and the next render will reset it.');
          });
          $('.ur-render').addEventListener('click', () => {
            const lost = stored.local, late = stored.ref !== page.ref;
            render();
            paint((late ? 'The ref value finally appeared on the page. ' : 'The page was up to date already. ') + (lost ? 'The local variable went from ' + lost + ' back to 0.' : ''));
          });
          function reset() { stored = { local: 0, ref: 0, state: 0 }; page = { local: 0, ref: 0, state: 0 }; renders = 1; paint('Choose where to count, press Add one, and watch the two columns.'); }
          $('.ur-reset').addEventListener('click', reset);
          reset();
        },
        read: 'Add three to the ref and then one to state. The ref jumps from 0 to 3 on the page, although you did not touch it in that click.'
      },
      {
        title: 'When is the element there?',
        intro: 'A search field is shown or hidden. Try to focus it at three different moments. The field in the box below is real.',
        markup: `<div class="demo-controls"><button type="button" class="ud-show" aria-pressed="true">Field is shown</button><label>Call focus() <select class="ud-when"><option value="render">during the first render</option><option value="effect">in an effect</option><option value="click">in a click handler</option></select></label><button type="button" class="ud-go">Run it</button></div>
          <div class="demo-stage"><div class="ud-slot"></div><p>inputRef.current is <b class="ud-value"></b></p></div><p class="demo-readout ud-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s), ref = { current: null };
          let shown = true;
          function mount() {
            ref.current = shown ? G.el('input', { type: 'text', 'aria-label': 'Search exercises', placeholder: 'Search exercises' }) : null;
            G.put($('.ud-slot'), ref.current || G.el('p', { class: 'muted' }, 'The field is not on the page.'));
            G.put($('.ud-value'), ref.current ? 'the <input> element' : 'null');
          }
          $('.ud-show').addEventListener('click', () => { shown = !shown; $('.ud-show').setAttribute('aria-pressed', shown); G.put($('.ud-show'), shown ? 'Field is shown' : 'Field is hidden'); mount(); G.put($('.ud-read'), shown ? 'React created the element and filled the ref.' : 'React removed the element and set the ref to null.'); });
          $('.ud-go').addEventListener('click', () => {
            if ($('.ud-when').value === 'render') { G.put($('.ud-read'), 'TypeError: cannot read properties of null. In the first render the element has not been created yet.'); return; }
            if (!ref.current) { G.put($('.ud-read'), 'The ref is null because the field is hidden. With ?. the call is skipped, and without it the code throws.'); return; }
            ref.current.focus();
            G.put($('.ud-read'), 'It worked: the cursor is in the field. The commit had already filled the ref.');
          });
          mount(); G.put($('.ud-read'), 'Pick a moment and press Run it.');
        },
        read: 'Hide the field and run the effect or click version again. A ref to an optional element always needs a check.'
      }
    ],
    mistakes: [
      { wrong: 'I use refs for my counters, because they are faster than state.', right: 'They are faster because the page is not updated. If the user should see the number, that update is the point.' },
      { wrong: 'React will notice the changed ref on the next batch of updates.', right: 'React never checks refs. The value appears only if something else causes a render, which makes the bug look random.' },
      { wrong: '`useRef` is only for DOM elements.', right: 'It can hold any value that must survive renders without being displayed: timer ids, controllers, sockets or the previous value of a prop.' },
      { wrong: '`useRef(createPlayer())` creates the player once.', right: 'It keeps only the first, but it calls `createPlayer()` in every render. Start with `null` and create the player when the box is empty.' },
      { wrong: 'I read `inputRef.current.offsetWidth` at the top of the component to get the width.', right: 'In the first render it is `null`, and later you would read the size from before this update. Measure in an effect, and store the width in state if the page depends on it.' },
      { wrong: 'A `let` at the top of the file is simpler than a ref.', right: 'Every copy of the component shares it, and on a server every visitor does. Use a ref, so that each copy has its own.' },
      { wrong: 'It updated when I clicked around, so the counter works.', right: 'Another render may have hidden the bug. Test it alone: press the button once, touch nothing else, and expect the new number. Then turn on the lint rule that reports refs read during a render.' }
    ],
    say: [
      'Both hooks keep a value between renders. The difference is that changing state asks React to render again, and changing a ref does not. So my deciding question is: does the screen depend on this value? If yes, it is state. If only my handlers and effects need it, it can be a ref.',
      'A ref is silent because it is just an object with a `current` field. Assigning to it is ordinary JavaScript, and nobody tells React. With state, the setter is the message.',
      'A plain variable inside the component is not enough, because the function runs again on each render and the variable starts over. A variable outside the component is shared by every copy, and on a server by every user.',
      'Typical refs are a timer id, an AbortController, or a DOM element that I need to focus or measure. I do not read or write refs while rendering. React may render twice or throw a render away, so the result would be unpredictable, and a DOM ref is still null in the first render anyway.'
    ],
    follow: [
      ['How would you show the previous value of a prop?', 'If I need it for display, I would keep it in state, or calculate the difference at the moment the change happens. The well-known `usePrevious` hook stores it in a ref and reads that ref during the render. It usually works, but it breaks the rule about refs in renders, and it can give surprising results when React repeats a render. For logging in an effect, a ref is perfectly fine.'],
      ['Is it a problem to use state for a timer id?', 'It works, but each start and stop causes an extra render in which nothing changes on the page. It also suggests to readers that the id is part of the display. In a small component the cost is tiny, so I would mention it in a review and not block the change. A ref is a better description of what the value is.'],
      ['When do you prefer a ref callback to `useRef`?', 'When something must happen as soon as the element appears, and the element may appear late. Connecting an `IntersectionObserver` to a list that waits for data is a good example. The callback runs when the element arrives, and in React 19 it can return its own cleanup. The trade-off is that a new function on each render makes React disconnect and connect again, so keep the function stable if that is expensive.'],
      ['Can I put a ref in a dependency array?', 'You can, but it does nothing useful. The ref object is the same in every render, so React sees no change. `ref.current` in the array is misleading as well, because changing it does not cause a render, and so the effect is not checked at that moment. If an effect must run when a value changes, that value should be state.'],
      ['How do you read the size of an element correctly?', 'Attach a ref, measure in an effect, and put the result in state if the display needs it. If the user would see a jump, use `useLayoutEffect`, which runs before the browser paints. It delays that paint, so keep the work small. For sizes that keep changing, a `ResizeObserver` is better than measuring once.']
    ],
    quiz: [
      ['`clicks.current += 1` runs on each click, and the JSX shows `{clicks.current}`. After 3 clicks and nothing else, what is on the page?', '0. The box holds 3, but React was never asked to render. The 3 will appear with the next unrelated render.'],
      ['Two `<Counter />` components use the same `let total = 0` at the top of the file. You add 2 in one and 3 in the other. What does `total` hold?', '5. A module variable is shared by all copies. With a ref or state, they would hold 2 and 3.'],
      ['A search box keeps an `AbortController` so that it can cancel the previous request. State or ref?', 'A ref. The user never sees the controller, but the next keystroke needs it in order to cancel the old request.'],
      ['A button should say "Saving…" while a request runs. A colleague uses `isSaving.current`. What happens?', 'The label does not change. The text depends on the value, so it must be state: `const [isSaving, setIsSaving] = useState(false)`.'],
      ['`useEffect(() => { boxRef.current.focus() }, [])` fails with "null" on slow connections only. Why?', 'The element is shown only after data arrives. On a slow connection it is not there when the effect runs after the first render. Focus it from a ref callback, or run the effect when the data is ready.'],
      ['Clicking calls `setN(n + 1)` and then `console.log(n)`. `n` was 4. What is logged?', '4. The log uses the value that belongs to this render. The next render will have 5. A ref would log the new value immediately, because it is one shared box.'],
      ['`renders.current += 1` is in the body of the component, to count renders. In development the count is twice as high as expected. Is React broken?', 'No. StrictMode calls the function twice in development to reveal code that is not pure. Counting renders for debugging is better done in an effect or with the Profiler.']
    ],
    takeaways: [
      'State and refs both survive between renders, but only changing state makes React render again.',
      'If the user can see the value, use `useState`; if only handlers and effects need it, use `useRef`.',
      'A ref is silent because assigning to `ref.current` is ordinary JavaScript that React is not told about.',
      'A local variable starts again on every render, and a module variable is shared by every copy of the component.',
      'A DOM ref is `null` during the first render and is filled in when React creates the element.',
      'Read and write refs in event handlers and effects, not while rendering, apart from a one-time setup.',
      'Timer ids, sockets, controllers and DOM elements are typical refs, and each needs cleaning up when the component goes.'
    ],
    related: ['stale-closure-countdown', 'useeffect-deps-cleanup', 'uselayouteffect-tooltip-flicker', 'what-causes-rerender', 'zustand-cross-user-ssr-leak'],
    staff: [
      'In React 19 a component receives `ref` as a prop. For shared components, expose a small set of actions instead of the raw element.',
      'Use a ref callback when the element may appear late, because an effect with an empty list runs only once.',
      'Never keep per-user values in a module variable: on a server, one copy of the module serves many visitors.',
      'A ref can carry the latest value to a callback held by another library; inside effects, prefer `useEffectEvent`.'
    ],
    sources: [
      ['React Docs: useRef', 'https://react.dev/reference/react/useRef'],
      ['React Docs: Manipulating the DOM with Refs', 'https://react.dev/learn/manipulating-the-dom-with-refs'],
      ['React Docs: useState', 'https://react.dev/reference/react/useState'],
      ['React Docs: common components (ref callbacks)', 'https://react.dev/reference/react-dom/components/common']
    ],
    portal: {
      good: [
        'Changing state asks React to render. Changing `ref.current` is an ordinary assignment that React never hears about.',
        'If the screen depends on it, use state. Use refs for timer ids, handles and DOM elements, and only in handlers and effects.'
      ],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'dom'], src: "const [laps, setLaps] = useState(0); // shown on the page\nconst timer = useRef(null);          // only Stop needs it" }
    }
  });
})();
