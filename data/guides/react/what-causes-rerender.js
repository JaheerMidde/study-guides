(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // The music page as a tree. c maps a component to its fill class.
  const tree = (c = {}, note = {}) => { const n = (x, y, w, id) => B(x, y, w, 46, c[id] || 'f-grey', id, ...(note[id] ? [[note[id], S]] : [])); return `${L('M230 66 V84 M90 102 V84 H370 V102 M230 84 V102 M230 148 V184')}${n(150, 20, 160, 'App')}${n(20, 102, 140, 'Header')}${n(170, 102, 120, 'Playlist')}${n(300, 102, 140, 'PlayerBar')}${n(170, 184, 120, 'Row')}`; };

  registerGuide('what-causes-rerender', {
    schema: 2,
    id: 'what-causes-rerender', track: 'react', order: 4, level: 'Easy',
    title: 'What makes a React component re-render (and what does not)',
    concepts: ['react', 'rendering', 'performance'],
    verified: '2026-12-24',
    goal: 'You press Play on a music page, and a list of 500 songs renders again although not one song has changed. Elsewhere on the same page you add a song to an array, and nothing renders at all. By the end of this guide you will know the four things that make a component render, why a child renders even when its props are the same, what a render costs, why changing an object in place does nothing, and how to skip work without wrapping everything in `memo`.',
    question: ['What makes a React component re-render (and what does not).'],
    ask: [
      'What are the exact reasons a React component re-renders?',
      'If a parent component re-renders and a child receives **no props at all**, does the child re-render?',
      'Does re-rendering mean React touches the real DOM every time?',
      'What does **not** trigger a re-render (mutating state, refs, changing local variables)?'
    ],
    plain: 'React sometimes calls a component again when nothing about it seems to have changed, and sometimes does not call it when something has. What is the rule?',
    expects: [
      'That you can **list the causes**: its own state, a parent\'s render, a context it reads, and an outside store.',
      'That you know a prop change is **not a cause by itself**. New props arrive because the parent rendered.',
      'That you separate a **render** from a **DOM update**, and do not treat every render as a problem.',
      'That you can explain why **changing an object in place** is invisible to React.',
      'That you **move state or pass children** before you reach for `memo`.'
    ],
    words: [
      ['Render', 'React calling your component function to get a description of what should be on screen.'],
      ['Re-render', 'Any render of the same component after the first one.'],
      ['Commit', 'The step after rendering, when React updates the real page. If nothing differs, there is nothing to update.'],
      ['Trigger', 'What starts the process: a state setter was called, a context value changed or an outside store changed.'],
      ['Parent and descendants', 'The parent is the component whose output contains this one. Descendants are all the components below, at any depth.'],
      ['Context', 'A way to give a value to every component below a provider without passing props through each level.'],
      ['Consumer', 'A component that reads a context, with `useContext(ThemeContext)` for example.'],
      ['External store', 'State kept outside React, such as a Redux or Zustand store, to which components subscribe.'],
      ['`Object.is`', 'The comparison that React uses to ask "is this the same value?". For objects it checks whether they are the very same object, not whether they look alike.'],
      ['Mutation', 'Changing an object or array in place, as in `songs.push(song)`. The object is still the same object.'],
      ['Bail out', 'React deciding to skip a render because nothing relevant is different.'],
      ['`memo`', 'A wrapper that makes a component skip a parent\'s render when all its props are the same as last time.'],
      ['React Compiler', 'A build tool that adds this kind of skipping automatically.'],
      ['Profiler', 'A tab in React DevTools that records which components rendered, how long they took and why.']
    ],
    prereqs: [['react-basics', 'components, state and effects'], ['props-vs-state', 'who owns a value'], ['usestate-vs-useref', 'why a ref is silent']],
    analogy: {
      title: 'the head office and its branches',
      paras: [
        'A company has a head office, regional offices and shops. When a manager changes a plan, they send word to everyone who reports to them: "please prepare your part again". Every office below prepares its report, even if the new plan does not affect it, because it was asked. Most of the reports turn out to be identical to the last ones, so nothing in the shops is changed.',
        'An office on another branch hears nothing. And if somebody quietly edits the plan on their own desk without announcing it, nobody hears anything at all. So there are two different questions: who was **asked** to prepare a report, and whose report **changed something**. A render is being asked. A DOM update is the change in the shop. The fix for too many reports is not to forbid them. It is to let the decision be made by the manager closest to the work.'
      ]
    },
    figures: [
      {
        id: 'phases', viewBox: '0 0 720 250', title: 'From a trigger to the page',
        desc: 'Four boxes in a row. A trigger, such as a setter call, leads to a render, where React calls the component and everything below it. React then compares the new description with the last one. If something differs, it updates those DOM nodes, shown in green. If nothing differs, the DOM is not touched, shown in grey.',
        caption: 'A render is a **question**. The DOM changes only if the answer is different from last time.',
        svg: `${B(12, 76, 150, 76, 'f-blue', ['1. Trigger', 'd-bold'], ['a setter is called', S])}${B(196, 76, 150, 76, 'f-orange', ['2. Render', 'd-bold'], ['call the functions', S])}${B(380, 76, 140, 76, 'f-yellow', ['3. Compare', 'd-bold'], ['old and new', S])}
          ${B(566, 24, 142, 70, 'f-green', ['4. Update', 'd-bold'], ['only what differs', S])}${B(566, 136, 142, 70, 'f-grey', ['Do nothing', 'd-bold'], ['the DOM is untouched', S])}
          ${A('M162 114 H190')}${A('M346 114 H374')}${A('M520 100 L560 64', '-good')}${A('M520 128 L560 166')}${T(500, 62, 'different', 'd-good d-small d-mid')}${T(510, 178, 'the same', S + ' d-mid')}`
      },
      {
        id: 'causes', viewBox: '0 0 720 300', title: 'Four causes, and four things that are not causes',
        desc: 'Two columns. On the left, in orange, are the four causes of a render: its own state changed, its parent rendered, a context it reads changed, and a store it subscribes to changed. On the right, in grey, are four things that do not cause one: changing an object in place, writing to a ref, changing a local variable, and setting state to the value it already has.',
        caption: 'Everything on the left ends with **React being told**. Nothing on the right does, or there is nothing new to tell.',
        svg: `${T(180, 26, 'causes a render', 'd-bold d-mid')}${T(540, 26, 'does not', 'd-bold d-mid')}
          ${[['its own state changed', 'setPlaying(true)'], ['its parent rendered', 'even with the same props'], ['a context it reads changed', 'useContext(ThemeContext)'], ['a store it watches changed', 'useStore(s =&gt; s.volume)']].map(([a, b], i) => B(20, 42 + i * 62, 320, 52, 'f-orange', a, [b, 'd-mono d-dim'])).join('')}
          ${[['changing an object in place', 'songs.push(song)'], ['writing to a ref', 'timer.current = id'], ['changing a local variable', 'count = count + 1'], ['setting the same value again', 'setPlaying(true) twice']].map(([a, b], i) => B(380, 42 + i * 62, 320, 52, 'f-grey', a, [b, 'd-mono d-dim'])).join('')}`
      },
      {
        id: 'cascade', viewBox: '0 0 720 270', title: 'Renders travel down, never up or sideways',
        desc: 'The music page tree: App at the top, with Header, Playlist and PlayerBar below, and Row under Playlist. The state of Playlist changes. Playlist and Row are orange, because they render. App, Header and PlayerBar are grey, because they are above or beside it. Text on the right repeats the rule.',
        caption: 'The owner of the state and **everything below it** render. Parents and siblings are left alone.',
        svg: `${tree({ Playlist: 'f-orange', Row: 'f-orange' }, { Playlist: 'setSort()' })}${T(480, 48, 'above: not called', 'd-dim')}${T(480, 130, 'beside: not called', 'd-dim')}${T(310, 212, 'below: called, whatever its props', 'd-warn')}${T(20, 258, 'orange = rendered', 'd-warn d-small')}`
      },
      {
        id: 'identity', viewBox: '0 0 720 280', title: 'Same object or new object?',
        desc: 'Two rows. On top, songs.push changes the array in place. The old and new values are one box, Object.is says true, and React skips the render, shown in red. Below, a new array is made with the spread syntax. The old and new values are two separate boxes, Object.is says false, and React renders, shown in green.',
        caption: 'React does not look **inside** the array. It asks only whether it received a different one.',
        svg: `${T(12, 30, 'songs.push(song); setSongs(songs)', M)}${B(12, 44, 250, 66, 'f-grey', ['one array, 3 items', 'd-bold'], ['it is both old and new', S])}${A('M262 77 H304', '-bad')}${B(310, 44, 190, 66, 'f-grey', ['Object.is', M], ['true', 'd-mono d-bad'])}${A('M500 77 H542', '-bad')}${B(548, 44, 160, 66, 'f-red', ['no render', 'd-bold'], ['the page is stale', 'd-bad d-small'])}
          ${L('M12 134 H708')}
          ${T(12, 166, 'setSongs([...songs, song])', M)}${B(12, 180, 118, 66, 'f-grey', ['old array', 'd-bold'], ['2 items', S])}${B(144, 180, 118, 66, 'f-blue', ['new array', 'd-bold'], ['3 items', S])}${A('M262 213 H304', '-good')}${B(310, 180, 190, 66, 'f-grey', ['Object.is', M], ['false', 'd-mono d-good'])}${A('M500 213 H542', '-good')}${B(548, 180, 160, 66, 'f-green', ['render', 'd-bold'], ['3 songs shown', S])}`
      },
      {
        id: 'children', viewBox: '0 0 720 320', title: 'Pass the expensive part in as children',
        desc: 'Two trees. On the left ScrollArea holds the scroll state and creates SongList itself, so both render on each scroll, shown in orange. On the right App creates SongList and passes it to ScrollArea as children. When ScrollArea renders, it receives the same element as before, so SongList is skipped, shown in green.',
        caption: 'What matters is **who created the element**. App did not render, so its element is the same one, and React skips it.',
        svg: `${T(170, 24, 'created inside', 'd-bold d-mid')}${T(550, 24, 'passed as children', 'd-bold d-mid')}${L('M360 12 V308')}
          ${B(80, 42, 180, 46, 'f-grey', 'App')}${L('M170 88 V116')}${B(60, 116, 220, 58, 'f-orange', ['ScrollArea', 'd-bold'], ['state: scrollTop', S])}${A('M170 174 V210')}${T(182, 198, 'creates it', S)}${B(60, 216, 220, 52, 'f-orange', 'SongList (500 rows)')}${T(170, 298, 'both render on every scroll', 'd-bad d-mid')}
          ${B(460, 42, 180, 46, 'f-grey', 'App')}${L('M500 88 V116')}${B(392, 116, 200, 58, 'f-orange', ['ScrollArea', 'd-bold'], ['state: scrollTop', S])}${B(440, 216, 220, 52, 'f-green', 'SongList (500 rows)')}${A('M624 88 V210', '-good')}${T(634, 152, 'creates it', 'd-good d-small')}${L('M492 174 V216', ' d-dash')}${T(482, 200, 'children', S + ' d-end')}${T(550, 298, 'only ScrollArea renders', 'd-good d-mid')}`
      }
    ],
    steppers: [{
      id: 'play', viewBox: '0 0 720 260', title: 'Follow one press of Play',
      desc: 'Seven frames follow a state change in App. The setter is called, React plans a render, calls App, then Header, Playlist, Row and PlayerBar, although only PlayerBar receives a different prop. It compares the results, finds that only the button text differs, and updates one DOM node.',
      svg: `<g class="step-frame" data-caption="Step 1: the page is quiet. App owns the state playing, which is false, and passes it to PlayerBar only.">${tree({}, { App: 'playing = false' })}${T(480, 48, 'nothing is running', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 2: the user presses Play. The handler calls setPlaying(true). React compares true with false, sees a different value and plans a render of App.">${tree({ App: 'f-blue' }, { App: 'setPlaying(true)' })}${T(480, 48, 'trigger: its own state', 'd-accent')}</g>
        <g class="step-frame" data-caption="Step 3: React calls App. In this render playing is true. App returns a new description that contains Header, Playlist and PlayerBar.">${tree({ App: 'f-orange' }, { App: 'playing = true' })}${T(480, 48, '1 function called', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: React continues with the children. Header receives no props at all and is called anyway, because its parent rendered. React does not check first whether it was necessary.">${tree({ App: 'f-orange', Header: 'f-orange' }, { App: 'playing = true', Header: 'no props' })}${T(480, 48, '2 functions called', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: Playlist is called, and then every Row below it. With 500 songs this is the expensive part, and none of the songs has changed.">${tree({ App: 'f-orange', Header: 'f-orange', Playlist: 'f-orange', Row: 'f-red' }, { App: 'playing = true', Row: 'times 500' })}${T(480, 48, '503 functions called', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: PlayerBar is called last. It is the only child whose prop changed, and the only one that returns something different: a Pause button instead of a Play button.">${tree({ App: 'f-orange', Header: 'f-orange', Playlist: 'f-orange', Row: 'f-orange', PlayerBar: 'f-yellow' }, { App: 'playing = true', PlayerBar: 'now "Pause"' })}${T(480, 48, '504 functions called', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: React compares the descriptions and commits. One button text is updated in the DOM. The other 503 calls produced the same result as before and changed nothing.">${tree({ PlayerBar: 'f-green' }, { PlayerBar: 'DOM updated' })}${T(480, 48, '504 renders', 'd-text')}${T(480, 72, '1 DOM update', 'd-good')}</g>`
    }],
    bigPicture: [
      'Two events are easy to mix up. In a **render**, React calls your function and receives a description. In a **commit**, React changes the page. Every update begins with the first, and only some reach the second.',
      { figure: 'phases' },
      'That gives two separate questions for any performance problem. Why was this component called? And did calling it lead to any change on the page? The first has a short list of answers, and you can learn it by heart.',
      { figure: 'causes' }
    ],
    stepsIntro: ['We will use a page on `music.example`. `App` contains a `Header`, a `Playlist` with 500 `Row` components, and a `PlayerBar` with the Play button.'],
    steps: [
      {
        title: 'a component renders when its own state changes',
        body: [
          'The most direct cause is a setter. When `PlayerBar` calls `setVolume(40)`, React stores the 40 and plans a render of the component that **owns** that state. It does not matter which component called the setter. If `App` owns the state and a button deep inside the page calls it, `App` is the one that renders.',
          'State inside a custom hook counts as the component\'s own state. If `PlayerBar` uses `useAudioTime()`, and that hook updates its state ten times a second, then `PlayerBar` renders ten times a second. The `useState` line is in another file, and the state still belongs to the component that called the hook. This is a common answer to "but nothing changed here!".',
          'Several setter calls in one event handler lead to one render. React waits until the handler has finished and then renders once with all the new values.'
        ]
      },
      {
        title: 'when a parent renders, everything below it renders too',
        body: [
          'This is the cause that surprises people. React does not check whether a child\'s props have changed. If the parent was called, its children are called, then their children, all the way down. A child without any props is no exception.',
          { stepper: 'play' },
          'Why does React not check first? Comparing props has a cost of its own, and for most components calling the function is about as cheap as the comparison. Rendering again is also always **safe**: a pure component returns the right answer however often you ask. Skipping is only an optional extra.',
          'The direction matters as well. A render travels down the tree. A child\'s state change never makes its parent render, and it does not touch the siblings.',
          { figure: 'cascade' },
          { callout: { kind: 'warn', paras: ['A changed prop is not a cause of its own. Props can only change because the parent rendered, and that render is already the reason.'] } }
        ]
      },
      {
        title: 'context and stores reach a component directly',
        body: [
          'Context jumps over levels. When the `value` of a provider changes, every component that reads the context renders, however deep it is and whatever sits in between. Wrapping a consumer in `memo` does not stop this, because `memo` only guards against the parent.',
          'The usual mistake is a provider with an inline object: `<ThemeContext value={{ theme, setTheme }}>`. Each time the provider\'s parent renders, that object is new, so all consumers render, although `theme` is the same.',
          'Stores such as Redux and Zustand work by subscription. A component asks for a piece of the store with a selector, and renders when **that piece** changes. If the selector returns a new object each time, it always looks changed. Select the smallest value you need.'
        ]
      },
      {
        title: 'a render is not a DOM update',
        body: [
          'After a render, React compares the new description with the last one. It changes only the DOM nodes that differ. When a `Row` returns exactly what it returned before, the row on the page is not touched. It keeps its focus and its scroll position, and the browser has nothing to repaint.',
          'So most renders are cheap. A typical component takes a tiny fraction of a millisecond. You will not notice ten extra ones, and rewriting code to avoid them makes it harder to read for no gain.',
          'They become a problem in two situations: there are very many of them, such as 500 rows for each letter typed, or one of them does heavy work, such as sorting 20,000 items. In both cases the Profiler shows it clearly. Look before you change anything.'
        ]
      },
      {
        title: 'React cannot see a change that you make in place',
        body: [
          'Now the opposite complaint: something changed and nothing rendered. The usual reason is mutation. `songs.push(song)` changes the array, but it is still the same array. Even if you then call `setSongs(songs)`, React compares the old value with the new one, finds the very same object, and skips.',
          { figure: 'identity' },
          'The comparison is `Object.is`. For numbers and strings it compares the values. For objects and arrays it asks whether both are the same object in memory. React does not open the array and count the items, since that could be slow for large data.',
          'So give React a new object whenever the content is different: `setSongs([...songs, song])` for an array, or `setUser({ ...user, name })` for an object. For nested data, copy each level that you change.',
          { table: { title: 'Will this render?', head: ['Code', 'Renders?', 'Why'], rows: [['`setCount(count + 1)`', 'Yes', 'A different number'], ['`setCount(count)`', 'No*', 'The same value'], ['`songs.push(x); setSongs(songs)`', 'No', 'The same array'], ['`setSongs([...songs])`', 'Yes', 'A new array, even with the same items'], ['`ref.current = 5`', 'No', 'React does not watch refs'], ['`user.name = "Asha"`', 'No', 'No setter was called']], note: '*React may sometimes call the component once more before it decides to stop, but it does not continue to the children.' } }
        ]
      },
      {
        title: 'reduce renders by moving things, before you memoise',
        body: [
          'Suppose the Profiler shows that typing in the header\'s search field renders all 500 rows. First ask who owns the text. If `App` owns it but only `Header` uses it, move the state into `Header`. The rows are no longer below the owner, and the problem is gone.',
          'Sometimes the state has to wrap the expensive part, such as a scroll area around the list. Then let the parent create the list and pass it in as `children`.',
          { figure: 'children' },
          'This works because of how React compares elements. When `ScrollArea` renders, its `children` prop is the same object as last time, because `App`, which created it, did not run. When React meets the same element object in the same place, it knows that nothing below can differ, and it skips that branch.',
          'Neither technique needs a special function, and both usually make the code clearer.'
        ]
      },
      {
        title: 'use memo where a measured problem remains',
        body: [
          '`memo(Playlist)` adds the check that React normally leaves out. When the parent renders, React compares each prop with its previous value, using `Object.is`. If all of them are the same, it skips `Playlist` and everything below.',
          'The check is only as good as the props. `<Playlist songs={songs} onPick={id => play(id)} />` passes a new function every time, so the props are always different. You then pay for the comparison **and** for the render. To make `memo` work, keep functions and objects stable with `useCallback` and `useMemo`.',
          'Remember what `memo` does not do. It does not block a component\'s own state or a context that it reads. React also describes it as a performance optimisation and not a guarantee, so the page must be correct without it.',
          { callout: { kind: 'version', paras: ['The React Compiler can apply the same skipping to all your components automatically, which makes most hand-written `memo` and `useCallback` calls unnecessary. It has to be switched on in your build (verify in your project). The causes of a render are the same with it. It only skips more of the work that follows.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When someone says "it renders too much"' },
      { ordered: ['Record the slow action in the Profiler. Is it really slow, and which component takes the time?', 'Ask the Profiler why it rendered. The setting "Record why each component rendered" shows the cause.', 'If the parent is the cause, check whether the state can move down.', 'If the state has to stay, pass the expensive part as `children`.', 'If a context is the cause, make its value stable or split it.', 'Add `memo` with stable props to the component that still costs too much, and measure again.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: structure beats memoisation, the compiler changes the habit but not the model, context needs a stable value, and the cost must be measured in a production build.',
    staffPoints: [
      { title: 'Structure is a fix that nobody can break by accident', body: [
        '`memo` depends on every caller. One colleague adds an inline object to a prop next month, and the saving is gone without a warning or a failing test. State in the right place has no such weak point.',
        { callout: { kind: 'staff', paras: ['When you review a pull request full of `memo`, ask for the Profiler recording that led to it. If there is none, the likely outcome is more code and the same speed.'] } }
      ] },
      { title: 'Learn the causes even if a compiler skips the work', body: [
        'The compiler saves you from writing `useCallback` by hand. It does not change why a render starts. A context that updates ten times a second still renders its consumers, and a store selector that returns a new object still looks changed every time.',
        'It also relies on your code following the rules of React. A component that mutates its props or reads a ref while rendering may be left out or behave differently. So the knowledge moves from "where do I put `memo`?" to "is this component pure?".'
      ] },
      { title: 'Give context a value that changes only when it should', body: [
        'A provider near the top of the tree is a loudspeaker. If its value is a new object on each render, everybody who listens is called each time. Keep the object stable with `useMemo`, or split values that change often from values that never change.',
        'A good split is state in one context and the setter functions in another. Buttons that only trigger actions read the second one and never render because of the first.',
        { callout: { kind: 'staff', paras: ['If many components each need a different small part of a value that changes quickly, context is the wrong tool. A store with selectors lets each one listen to its own part.'] } }
      ] },
      { title: 'Measure in a production build, on a slow device', body: [
        'Development builds do extra checks, and StrictMode calls each component twice. Numbers from there are far too high and can point at the wrong component. Use a profiling build, and slow the CPU down in DevTools to imitate a mid-range phone.',
        'Then judge by what the user feels. The question is whether typing and clicking stay responsive, not how many components rendered. A page can render 2,000 components smoothly, and it can freeze because of a single one.'
      ] }
    ],
    walks: [
      { label: 'App.jsx: a child with no props renders anyway', lang: 'jsx',
        code: `// App.jsx: press Play and read the console
import { useState } from 'react';

function Header() {
  console.log('Header rendered');
  return <h1>Music</h1>;
}

export function App() {
  const [playing, setPlaying] = useState(false);
  return (
    <>
      <Header />
      <button onClick={() => setPlaying(p => !p)}>
        {playing ? 'Pause' : 'Play'}
      </button>
    </>
  );
}`,
        notes: [
          'Each press logs "Header rendered". `Header` has no props, no state and no context. It renders because `App` rendered.',
          'Now look at the Elements panel while you press. Only the text of the button flashes. The `<h1>` was described again, compared, and left alone.',
          'In development you may see each message twice, because StrictMode calls components a second time to check that they are pure. That does not happen in production.'
        ] },
      { label: 'Playlist.jsx: a mutation that React cannot see', lang: 'jsx',
        code: `// Playlist.jsx: the song is added and does not appear
function Playlist() {
  const [songs, setSongs] = useState(['Aurora', 'Harbour']);

  function addWrong(title) {
    songs.push(title);   // changes the existing array
    setSongs(songs);     // same array, so React skips
  }
  function addRight(title) {
    setSongs(list => [...list, title]); // a new array
  }
  return <SongList songs={songs} onAdd={addRight} />;
}`,
        notes: [
          '`addWrong` does call the setter, which makes the bug look mysterious. But the setter receives the array that React already has, so there is nothing new.',
          'The wrong version has a second effect. The song **is** in the array, so it appears later, when some other update causes a render. Bugs that fix themselves after a click elsewhere often come from a mutation.',
          '`addRight` builds a new array from the current one. The function form makes sure that two quick additions both count.'
        ] },
      { label: 'ScrollArea.jsx: skipping 500 rows without memo', lang: 'jsx',
        code: `// ScrollArea.jsx: owns fast-changing state, does not create the list
function ScrollArea({ children }) {
  const [top, setTop] = useState(0);
  return (
    <div className="scroll" onScroll={e => setTop(e.currentTarget.scrollTop)}>
      {top > 200 && <BackToTop />}
      {children}
    </div>
  );
}

function App() {
  return (
    <ScrollArea>
      <SongList />
    </ScrollArea>
  );
}`,
        notes: [
          'Scrolling changes `top` many times a second, and `ScrollArea` renders each time. That is cheap, because it only decides whether to show one button.',
          '`<SongList />` is written inside `App`. `App` did not render, so `children` is the same element object as before. React sees the same object and skips the whole list.',
          'If you moved `<SongList />` into the body of `ScrollArea`, every scroll would create a new element, and all the rows would render.'
        ] },
      { label: 'SongPage.jsx: memo needs props that stay the same', lang: 'jsx',
        code: `// SongPage.jsx: a memoised list and what defeats it
const SongList = memo(function SongList({ songs, onPick }) {
  return songs.map(s => <Row key={s.id} song={s} onPick={onPick} />);
});

function SongPage({ songs }) {
  const [current, setCurrent] = useState(null);

  // New function on every render: memo never skips
  // <SongList songs={songs} onPick={id => setCurrent(id)} />

  // Stable: setCurrent is the same function for the life of the component
  return (
    <>
      <NowPlaying id={current} />
      <SongList songs={songs} onPick={setCurrent} />
    </>
  );
}`,
        notes: [
          'Choosing a song changes `current`, so `SongPage` renders. Without `memo`, all rows would render as well, just to update the "now playing" line.',
          '`memo` compares `songs` and `onPick` with the last ones. The commented line passes a new arrow function each time, so that comparison would always fail.',
          'Passing the setter directly works because React keeps setters stable. If the callback had to do more, `useCallback` would keep it stable instead.'
        ] }
    ],
    demos: [
      {
        title: 'Render tracer',
        intro: 'Pick something that happens on the music page and press Go. Rendered components are outlined, each with its reason. Then switch on memo for Playlist and compare.',
        markup: `<div class="demo-controls"><label>What happens <select class="wr-event"><option value="app">App: setPlaying(true)</option><option value="header">Header: setSearch("au")</option><option value="theme">ThemeProvider: setTheme("dark")</option><option value="same">App: setPlaying to the value it already has</option><option value="mutate">Playlist: songs.push(song)</option><option value="ref">PlayerBar: ref.current = 5</option></select></label>
          <label><span><input class="wr-memo" type="checkbox"> Playlist is wrapped in memo</span></label><label><span><input class="wr-inline" type="checkbox"> App passes it an inline function</span></label><button type="button" class="wr-go">Go</button></div>
          <div class="demo-stage"><ul class="wr-list"></ul></div><p class="demo-readout wr-read" aria-live="polite"></p>`,
        css: '.wr-list{list-style:none;margin:0;padding:0}.wr-list li{border:2px solid var(--line);border-radius:8px;padding:4px 10px;margin:5px 0}.wr-list li.is-hit{border-color:#fb923c}.wr-list .wr-why{color:var(--muted);font-size:.9rem}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const nodes = [['ThemeProvider', 0], ['App', 1], ['Header', 2], ['Playlist', 2], ['Row (500 of them)', 3], ['PlayerBar', 2]];
          function run() {
            const e = $('.wr-event').value, memo = $('.wr-memo').checked, inline = $('.wr-inline').checked, why = {};
            const row = nodes[4][0];
            let dom = 0, note = '';
            if (e === 'app') {
              why.App = 'its own state changed'; why.Header = why.PlayerBar = 'its parent, App, rendered'; dom = 1;
              if (memo && !inline) note = ' memo compared the props, found them equal and skipped Playlist and its rows.';
              else { why.Playlist = memo ? 'memo saw a new function, so its props differ' : 'its parent, App, rendered'; why[row] = 'its parent, Playlist, rendered'; }
            }
            if (e === 'header') { why.Header = 'its own state changed'; dom = 1; note = ' Everything beside and above Header was left alone.'; }
            if (e === 'theme') { why.ThemeProvider = 'its own state changed'; why.PlayerBar = why[row] = 'it reads ThemeContext'; dom = 501; note = ' App was passed to the provider as children, so it was skipped.' + (memo ? ' memo on Playlist did not protect the rows, because they read the context.' : ''); }
            if (e === 'same') note = ' Object.is says the values are the same, so there is nothing to do.';
            if (e === 'mutate') note = ' The array was changed in place and React was not told. The new song is missing from the page.';
            if (e === 'ref') note = ' React does not watch refs.';
            G.put($('.wr-list'), nodes.map(([n, depth]) => { const li = G.el('li', { class: why[n] ? 'is-hit' : null }, n + ' ', G.el('span', { class: 'wr-why' }, why[n] ? 'rendered: ' + why[n] : 'not called')); li.style.marginLeft = depth * 22 + 'px'; return li; }));
            const total = Object.keys(why).reduce((s, n) => s + (n === row ? 500 : 1), 0);
            G.put($('.wr-read'), (total ? total + (total === 1 ? ' render, ' : ' renders, ') + dom + (dom === 1 ? ' DOM update.' : ' DOM updates.') : 'No renders.') + note);
          }
          function idle() { G.put($('.wr-list'), nodes.map(([n, depth]) => { const li = G.el('li', {}, n); li.style.marginLeft = depth * 22 + 'px'; return li; })); G.put($('.wr-read'), 'Which components will render? Guess, then press Go.'); }
          $('.wr-go').addEventListener('click', run);
          ['.wr-event', '.wr-memo', '.wr-inline'].forEach(s => $(s).addEventListener('change', idle));
          idle();
        },
        read: 'This models React without the compiler. In the model, PlayerBar and the rows read the theme from a context.'
      },
      {
        title: 'What does memo see?',
        intro: 'memo compares each prop with its last value using Object.is. Choose how the parent creates each prop and render the parent. The comparison below is done for real.',
        markup: `<div class="demo-controls"><label>title <select class="wm-title"><option value="a">"Morning mix", a string</option><option value="b">changes on each render</option></select></label><label>options <select class="wm-options"><option value="inline">{ sort: "asc" } written inline</option><option value="stable">one object made outside</option></select></label><label>onPick <select class="wm-fn"><option value="inline">an inline arrow function</option><option value="stable">a function kept by useCallback</option></select></label><button type="button" class="wm-go">Render the parent</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Prop</th><th scope="col">Object.is(last, new)</th><th scope="col">Looks the same?</th></tr></thead><tbody class="wm-rows"></tbody></table></div><p class="demo-readout wm-read" aria-live="polite"></p>`,
        css: '.wm-rows .is-new td{color:var(--bad)}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const stableOptions = { sort: 'asc' }, stableFn = id => id;
          let last, n;
          const make = () => ({ title: $('.wm-title').value === 'a' ? 'Morning mix' : 'Mix number ' + ++n, options: $('.wm-options').value === 'stable' ? stableOptions : { sort: 'asc' }, onPick: $('.wm-fn').value === 'stable' ? stableFn : id => id });
          const text = v => typeof v === 'function' ? String(v) : JSON.stringify(v);
          function reset() { n = 0; last = make(); G.put($('.wm-rows')); G.put($('.wm-read'), 'The first render is done. Now render the parent again.'); }
          $('.wm-go').addEventListener('click', () => {
            const next = make();
            const rows = Object.keys(next).map(k => ({ k, same: Object.is(last[k], next[k]), looks: text(last[k]) === text(next[k]) }));
            last = next;
            G.put($('.wm-rows'), rows.map(r => G.el('tr', { class: r.same ? null : 'is-new' }, G.el('th', { scope: 'row' }, r.k), G.el('td', {}, String(r.same)), G.el('td', {}, r.looks ? 'yes' : 'no'))));
            const changed = rows.filter(r => !r.same).map(r => r.k);
            G.put($('.wm-read'), changed.length ? 'memo renders the child, because of: ' + changed.join(', ') + '.' : 'All props are the same, so memo skips the child.');
          });
          ['.wm-title', '.wm-options', '.wm-fn'].forEach(s => $(s).addEventListener('change', reset));
          reset();
        },
        read: 'Look for a row that says "false" and "yes". Those props look the same to you and are new to React, and they are what usually defeats memo.'
      }
    ],
    mistakes: [
      { wrong: 'A component renders only when its props change.', right: 'It renders whenever its parent does, even without any props. Checking the props is what `memo` adds.' },
      { wrong: 'Every render repaints that part of the page.', right: 'React compares the new description with the old one and touches only the DOM nodes that differ. Most renders change nothing.' },
      { wrong: 'I called the setter, so React has to render.', right: 'Not if you passed the same value. After `songs.push(x)`, `songs` is still the same array. Pass a new one: `[...songs, x]`.' },
      { wrong: '`memo` protects this component from all unnecessary renders.', right: 'It only checks props when the parent renders. The component\'s own state and any context it reads still make it render.' },
      { wrong: 'Let us wrap every component in `memo`, just in case.', right: 'Each wrapper adds a comparison and depends on stable props. Move state down or pass `children` first, then use `memo` where the Profiler shows a cost.' },
      { wrong: 'The hook is in another file, so its state cannot be the reason.', right: 'State in a custom hook belongs to the component that calls the hook. Each update renders that component.' },
      { wrong: 'The render count dropped from 500 to 3, so the page is faster.', right: 'Check what users feel. Record the same action before and after, in a production build with a slowed CPU, and keep an eye on interaction times after the release.' }
    ],
    say: [
      'A component renders for one of four reasons: its own state changed, its parent rendered, a context it reads changed, or a store it subscribes to changed. State inside a custom hook counts as its own. A changed prop is not a separate reason, because props only change when the parent renders.',
      'So yes, a child without props renders when its parent does. React does not compare props by default. Rendering just means calling the function. React then compares the result with the last one and updates only the DOM nodes that differ, so most renders cost very little and change nothing.',
      'Things that do not cause a render are writing to a ref, changing a local variable, and changing an object in place. React compares with Object.is, so an array I pushed into is still the same array. I create a new one instead.',
      'If there is a real performance problem, I record it in the Profiler first. Then I move the state down, or pass the expensive part as children, so that it is not below the state that changes. I use memo after that, with stable props, or let the React Compiler do it.'
    ],
    follow: [
      ['Why does the `children` pattern avoid a render?', 'React skips a branch when it receives the same element object as last time. The `children` element was created by the parent of the wrapper. When only the wrapper\'s state changes, that parent does not run, so the element is the same object. The trade-off is that the wrapper cannot pass its own state to the children in this way. If they need it, use context or restructure.'],
      ['How do you find out why a component rendered?', 'With the Profiler in React DevTools, with "Record why each component rendered" switched on. It names the hook, prop or context that changed, or says that the parent rendered. A `console.log` in the component shows that it rendered, but not why. For hooks the Profiler gives only a number, so you may need to count the hooks in the component to find the right one.'],
      ['Is it bad if a component renders often?', 'Not in itself. A small component that renders 60 times a second during a drag can be perfectly smooth. It is bad when the work does not fit into the time available, so that typing or scrolling stutters. I would rather have a few unnecessary renders in simple code than complicated code that avoids them. I act when a measurement shows a delay that users can notice.'],
      ['Does changing a context value render everything below the provider?', 'No, only the components that read the context, plus what is below them. The components in between are skipped if the provider receives them as `children`. If the provider component also creates them in its own body, they render because their parent did. That is why providers are usually small components that accept `children`.'],
      ['What does batching mean here?', 'React collects the setter calls from one event and renders once at the end, with all the changes. Since React 18 this also applies after an `await` or inside a timer. It saves work and prevents half-updated screens. The cost is that you cannot read the new DOM on the next line. In the rare case where you need that, `flushSync` forces an immediate update, and it should stay rare.']
    ],
    quiz: [
      ['`App` has state and renders `<Footer />`, which has no props, state or context. `App`\'s state changes. Is `Footer` called?', 'Yes. Its parent rendered, and that is enough. Its output is the same, so the DOM does not change.'],
      ['A `Row` calls `setOpen(true)` on its own state. The list has 500 rows. How many rows render?', 'One, plus whatever is inside it. A state change renders the owner and the components below it, not its parent or its siblings.'],
      ['`user.name = "Ben"; setUser(user);` What appears on the page?', 'The old name. `user` is the same object, so React skips. Use `setUser({ ...user, name: "Ben" })`.'],
      ['`const Chart = memo(ChartView)` is used as `<Chart data={data} style={{ height: 200 }} />`. Does `memo` help?', 'No. The `style` object is new in each render, so the props always differ. Move the object outside the component or pass `height={200}`.'],
      ['A memoised `Avatar` reads `ThemeContext`. Its props are the same, and the theme changes. Does it render?', 'Yes. `memo` checks props when the parent renders. A context change reaches the component directly.'],
      ['A click handler calls `setA(1)`, `setB(2)` and `setC(3)`. How many renders follow?', 'One. React batches the three updates and renders once with all three values. (StrictMode calls the function twice in development, but it is still one update.)'],
      ['A clock component uses `useNow()`, a hook that updates every second. It wraps a chart that takes 80 ms to render. What do you change first?', 'The place of the state. Put the clock text in its own small component, so that the chart is no longer below the state that changes each second.']
    ],
    takeaways: [
      'A component renders when its own state changes, its parent renders, a context it reads changes, or a store it watches changes.',
      'Renders travel down the tree, so a state change never renders the parent or the siblings of its owner.',
      'By default React does not compare props, so a child renders with its parent even when it receives no props.',
      'A render calls your function, and React updates the DOM only where the result differs from last time.',
      'React compares values with `Object.is`, so an object changed in place looks unchanged and does not cause a render.',
      'Move state down or pass expensive parts as `children` before you add `memo`.',
      '`memo` skips a render only when every prop is the same value or the same object, and it does not block state or context.',
      'Measure with the Profiler before and after, because most extra renders are too cheap to notice.'
    ],
    related: ['memo-usememo-usecallback', 'react-context-rerenders', 'virtual-dom-reconciliation-keys', 'react-profiler-slow-device-list', 'react-19-2-activity-compiler'],
    staff: [
      'Prefer structure to memoisation: moving state down or passing `children` cannot be undone by one inline prop.',
      'The React Compiler skips more work, but the causes of a render stay the same, and it relies on pure components.',
      'Keep a context value stable, and split values that change often from setters that never change.',
      'Measure in a production build on a slowed CPU, and judge by how responsive the page feels, not by the number of renders.'
    ],
    sources: [
      ['React Docs: Render and Commit', 'https://react.dev/learn/render-and-commit'],
      ['React Docs: useState', 'https://react.dev/reference/react/useState'],
      ['React Docs: memo', 'https://react.dev/reference/react/memo']
    ],
    portal: {
      good: [
        'Four causes: own state, a parent\'s render (even with no props), a context it reads, or a store it watches.',
        'React compares with `Object.is`, so mutation is invisible. Move state down or pass `children` before using `memo`.'
      ],
      code: { lang: 'jsx', tags: ['react', 'rendering', 'performance'], src: "<ScrollArea><SongList /></ScrollArea> // SongList is skipped: same children element\nsetSongs(list => [...list, song]);     // a new array, so React sees the change" }
    }
  });
})();
