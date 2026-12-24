(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the render, what the effect does, and which live connections are open.
  const fr = (render, effect, ec, open, oc) => `${T(120, 28, 'render', 'd-dim d-mid')}${T(360, 28, 'effect', 'd-dim d-mid')}${T(600, 28, 'open connections', 'd-dim d-mid')}${B(20, 44, 200, 90, 'f-blue', ...render)}${B(260, 44, 200, 90, ec, ...effect)}${B(500, 44, 200, 90, oc, ...open)}${A('M220 89 H254')}${A('M460 89 H494')}`;

  registerGuide('useeffect-deps-cleanup', {
    schema: 2,
    id: 'useeffect-deps-cleanup', track: 'react', order: 6, level: 'Easy',
    title: 'useEffect: the dependency array, cleanup, and when you do not need an effect',
    concepts: ['react', 'hooks', 'effects', 'async'],
    verified: '2026-12-24',
    goal: 'A parcel tracking page opens a live connection for the parcel you choose. After you have looked at five parcels, five connections are open, and the page sometimes shows the position of the wrong van. By the end of this guide you will know when an effect runs, what the dependency array really means, when cleanup happens and which values it sees, how to stop an old answer from replacing a new one, and how to spot code that should not be in an effect at all.',
    question: ['useEffect: the dependency array, cleanup, and when you do not need an effect.'],
    ask: [
      'Explain how `useEffect`\'s dependency array works (no array vs `[]` vs `[a, b]`).',
      'When exactly does a `useEffect` cleanup function run?',
      'Why shouldn\'t you silence the `exhaustive-deps` ESLint rule?',
      'Give 3 examples of code people mistakenly put inside `useEffect` that shouldn\'t be there.'
    ],
    plain: 'Some code has to keep the page connected to something outside React. When does React start that code, when does it stop it, and how do you tell it apart from code that never needed an effect?',
    expects: [
      'That you say what an effect is **for**: keeping something outside React in step with your state.',
      'That you explain the three forms of the array, and that React compares each entry with **`Object.is`**.',
      'That you know cleanup runs **before the next run as well as on removal**, and that it sees the old values.',
      'That you treat the array as a **description of the code**, not as a way to choose when it runs.',
      'That you can name code that belongs **in the render or in an event handler** instead.'
    ],
    words: [
      ['Effect', 'Code that React runs after it has updated the page, in order to connect the component to something outside React.'],
      ['Side effect', 'Anything a function does besides returning a result, such as starting a timer or sending a request.'],
      ['Setup', 'The function you pass to `useEffect`. It starts the work.'],
      ['Cleanup', 'The function that setup returns. It stops or undoes what setup started.'],
      ['Dependency array', 'The list in the second argument of `useEffect`. It names the values that the effect uses.'],
      ['Reactive value', 'A prop, a state value, or anything calculated from them in the component. It can differ from one render to the next.'],
      ['Mount and unmount', 'A component mounts when it first appears on the page and unmounts when it is removed.'],
      ['Commit', 'The moment when React applies the result of a render to the page.'],
      ['`Object.is`', 'The comparison that React uses for each dependency. Two objects are the same only if they are the very same object.'],
      ['Synchronise', 'To keep two things in step. Here it means your state and an outside system.'],
      ['Subscription', 'An arrangement to be told about news until you cancel it, such as an event listener or a live connection.'],
      ['Race condition', 'A bug in which the result depends on which of two things finishes first.'],
      ['`exhaustive-deps`', 'The lint rule that reads your effect and reports values that are missing from the array.'],
      ['StrictMode', 'A development tool that runs each new effect, cleans it up and runs it again, so that missing cleanup is noticed early.']
    ],
    prereqs: [['react-basics', 'components, state and events'], ['what-causes-rerender', 'why a component renders'], ['async-js', 'code that finishes later']],
    analogy: {
      title: 'the newspaper that follows you when you move',
      paras: [
        'You arrange for a newspaper to be delivered to your home. The arrangement depends on one fact, your address. If you repaint the kitchen, you do not call the newspaper. If you move, you do two things in this order: cancel the delivery to the **old** address, and then start one to the new address. If you leave the country, you cancel and start nothing.',
        'An effect works the same way. Setup starts the delivery, cleanup cancels it, and the dependency array says "this arrangement depends on the address". People who forget to cancel end up paying for papers at five old homes. People who leave the address out of the list move house and never see a paper again. And if you only want to read today\'s news once, you do not need a subscription. You walk to the shop, and that is an event handler.'
      ]
    },
    figures: [
      {
        id: 'when', viewBox: '0 0 720 230', title: 'When does an effect run?',
        desc: 'Four boxes in order. React renders by calling the component, then commits by updating the page. The browser usually paints, so the user sees the new screen. After that the effect runs. A note says that after an interaction such as a click, React may run the effect before the paint.',
        caption: 'The effect comes **after** the page has been updated, so it can use the real elements and does not usually delay the first picture.',
        svg: `${[['1. Render', 'call the component', 'f-blue'], ['2. Commit', 'update the page', 'f-blue'], ['3. Paint', 'the user sees it', 'f-grey'], ['4. Effect', 'connect to the outside', 'f-orange']].map(([a, b, k], i) => `${B(12 + i * 178, 50, 162, 78, k, [a, 'd-bold'], [b, S])}${i < 3 ? A(`M${174 + i * 178} 89 H${186 + i * 178}`) : ''}`).join('')}${T(360, 170, 'After a click, React may run the effect before the paint.', 'd-dim d-mid')}${T(360, 194, 'Do not rely on the exact order of steps 3 and 4.', 'd-dim d-mid')}`
      },
      {
        id: 'arrays', viewBox: '0 0 720 290', title: 'The three forms, over four renders',
        desc: 'A grid. The columns are four renders: the first shows parcel A, the second changes only the theme, the third changes the parcel to B, and the fourth changes only the theme. With no array the effect runs in all four. With an empty array it runs only in the first. With parcelId in the array it runs in the first and the third.',
        caption: 'The array does not **trigger** anything. After each render React asks whether an entry has changed, and skips the effect if none has.',
        svg: `${[['render 1', 'parcel A'], ['render 2', 'theme changed'], ['render 3', 'parcel B'], ['render 4', 'theme changed']].map(([a, b], i) => T(252 + i * 130, 26, a, 'd-bold d-mid') + T(252 + i * 130, 46, b, S + ' d-mid')).join('')}
          ${[['no array', [1, 1, 1, 1]], ['[]', [1, 0, 0, 0]], ['[parcelId]', [1, 0, 1, 0]]].map(([n, r], j) => T(14, 96 + j * 74, n, 'd-mono') + r.map((v, i) => B(196 + i * 130, 62 + j * 74, 112, 56, v ? 'f-orange' : 'f-grey', [v ? 'runs' : 'skipped', v ? 'd-bold' : 'd-dim'])).join('')).join('')}`
      },
      {
        id: 'swap', viewBox: '0 0 720 250', title: 'Changing the parcel from A to B',
        desc: 'A time line with four events. First the setup for A opens connection A. Then the user chooses B and the component renders. Then the cleanup that was made in the render for A runs and closes A. Last, the setup for B opens connection B. Bars below show that connection A ends before connection B starts.',
        caption: 'Cleanup belongs to the render that created it. It still sees `parcelId` as **A**, so it closes the right connection.',
        svg: `${[['setup', 'open A', 'f-green'], ['render', 'parcelId = B', 'f-blue'], ['cleanup', 'close A', 'f-red'], ['setup', 'open B', 'f-green']].map(([a, b, k], i) => `${B(12 + i * 178, 24, 162, 72, k, [a, 'd-bold'], [b, M])}${i < 3 ? A(`M${174 + i * 178} 60 H${186 + i * 178}`) : ''}`).join('')}
          ${B(12, 130, 436, 36, 'f-green', ['connection A is open', 'd-text'])}${B(546, 186, 162, 36, 'f-green', ['connection B', 'd-text'])}${L('M448 104 V228', ' d-dash')}${L('M546 104 V180', ' d-dash')}${T(497, 152, 'none', S + ' d-mid')}`
      },
      {
        id: 'race', viewBox: '0 0 720 300', title: 'The slow answer that arrives last',
        desc: 'A time line from left to right. The request for parcel A starts first and is slow. The user switches to B, whose request starts later and finishes first, shown in green. Then the answer for A arrives. Without a check it replaces B on the page, shown in red. With an ignore flag set by cleanup it is dropped, shown in grey.',
        caption: 'The order of the **questions** does not decide the order of the **answers**. Cleanup marks the old question as no longer interesting.',
        svg: `${T(12, 60, 'request A', M)}${B(110, 36, 400, 40, 'f-yellow', ['slow network', 'd-dim'])}${T(12, 126, 'request B', M)}${B(230, 102, 150, 40, 'f-blue', ['fast', 'd-dim'])}
          ${L('M230 20 V160', ' d-dash')}${T(236, 24, 'the user chooses B, cleanup for A runs', S)}
          ${A('M380 142 V186', '-good')}${B(300, 192, 160, 60, 'f-green', ['page shows B', 'd-bold'], ['correct', 'd-good d-small'])}
          ${A('M510 76 V186', '-bad')}${B(480, 192, 228, 40, 'f-red', ['no check: page shows A', 'd-bad'])}${B(480, 242, 228, 40, 'f-grey', ['ignore = true: dropped', 'd-text'])}${T(12, 284, 'time runs from left to right', S)}`
      },
      {
        id: 'where', viewBox: '0 0 720 330', title: 'Does this code need an effect?',
        desc: 'Three questions from top to bottom. Can it be calculated from props and state? Then calculate it during the render. Does it happen because the user did something? Then put it in the event handler. Does it keep an outside system in step while the component is on the page? Then it is an effect, with cleanup.',
        caption: 'Only the **last** row is an effect. In many code bases most effects belong in the first two rows.',
        svg: `${[['Can it be calculated', 'from props and state?', 'in the render', 'const total = sum(items)', 'f-green'], ['Does it happen because', 'the user did something?', 'in the event handler', 'onClick={buy}', 'f-green'], ['Does it keep something', 'outside React in step?', 'in an effect', 'setup and cleanup', 'f-orange']].map(([a, b, c, d, k], i) => `${B(30, 16 + i * 106, 280, 68, 'f-blue', a, b)}${A(`M310 ${50 + i * 106} H424`, '-good')}${T(366, 42 + i * 106, 'yes', 'd-good d-small d-mid')}${B(430, 16 + i * 106, 260, 68, k, [c, 'd-bold'], [d, 'd-mono d-dim'])}${i < 2 ? A(`M170 ${84 + i * 106} V${116 + i * 106}`) + T(182, 106 + i * 106, 'no', S) : ''}`).join('')}`
      }
    ],
    steppers: [{
      id: 'life', viewBox: '0 0 720 170', title: 'The life of one effect with [parcelId]',
      desc: 'Seven frames. The panel appears with parcel A and the effect opens connection A. The theme changes and the effect is skipped. The parcel changes to B, cleanup closes A, and setup opens B. Finally the panel is removed, cleanup closes B, and no connection is left.',
      svg: `<g class="step-frame" data-caption="Step 1: the panel appears for parcel A. React calls the component and updates the page. The effect has not run yet, so no connection is open.">${fr([['parcelId = A', M], ['theme = light', 'd-mono d-dim']], [['waiting', 'd-dim']], 'f-grey', [['none', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 2: after the page is updated, setup runs for the first time. It opens a connection for A. It also returns a cleanup function, which React keeps for later.">${fr([['parcelId = A', M], ['theme = light', 'd-mono d-dim']], [['setup', 'd-bold'], ['open A', M]], 'f-green', [['A', 'd-title']], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 3: the user switches to the dark theme, and the component renders again. React compares the array: A was there last time and A is there now. The effect is skipped and the connection stays open.">${fr([['parcelId = A', M], ['theme = dark', 'd-mono d-accent']], [['skipped', 'd-bold'], ['A is still A', S]], 'f-grey', [['A', 'd-title']], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 4: the user chooses parcel B. The component renders with the new value and the page is updated. This time the array has changed, so the effect has to run again.">${fr([['parcelId = B', 'd-mono d-accent'], ['theme = dark', 'd-mono d-dim']], [['A is not B', 'd-bold'], ['run again', S]], 'f-yellow', [['A', 'd-title']], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 5: before the new setup, React calls the cleanup that it kept in step 2. That function was created when parcelId was A, so it closes A.">${fr([['parcelId = B', M], ['theme = dark', 'd-mono d-dim']], [['old cleanup', 'd-bold'], ['close A', M]], 'f-red', [['none', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 6: now setup runs with parcelId B and opens the new connection. There was never a moment with two connections.">${fr([['parcelId = B', M], ['theme = dark', 'd-mono d-dim']], [['setup', 'd-bold'], ['open B', M]], 'f-green', [['B', 'd-title']], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 7: the user closes the panel. The component is removed, and React calls the last cleanup, which closes B. Nothing is left running.">${fr([['removed', 'd-dim']], [['last cleanup', 'd-bold'], ['close B', M]], 'f-red', [['none', 'd-dim']], 'f-grey')}</g>`
    }],
    bigPicture: [
      'Most of a React component is a calculation: props and state go in, and a description of the page comes out. Some things do not fit into that. A live connection, a timer or a map widget exists outside React, and somebody has to start it and stop it. That is the job of an effect.',
      { figure: 'when' },
      'It helps to think of an effect as a **rule** and not as an event. "When the panel opens, connect" is an event, and it leaves out what happens when the parcel changes. "While parcel X is shown, be connected to X" is a rule, and React can apply it at any time by running cleanup and setup.'
    ],
    stepsIntro: ['We will build the tracking panel of `parcels.example`. It receives a `parcelId` and a `theme`. While it is on the page, it listens to live position updates for that parcel.'],
    steps: [
      {
        title: 'setup starts the work and returns the way to stop it',
        body: [
          'An effect has two halves. Setup calls `connect(parcelId)`. Then it returns a function that calls `disconnect()`. React runs the first half now and keeps the second half for later.',
          'Write both halves at the same time. A good test is to ask: "If this ran ten times in a row, with cleanup in between, would the user notice?" If the answer is no, the effect is correct. If ten runs leave ten connections open, the cleanup is missing or incomplete.',
          'Not every effect needs a cleanup. Setting `document.title` leaves nothing running, because the next run overwrites it. Timers, listeners, subscriptions and requests do need one.'
        ]
      },
      {
        title: 'the array tells React when it may skip the effect',
        body: [
          'Without a second argument, the effect runs after **every** render that reaches the page. That is safe and often wasteful. The array allows React to skip: if every entry is the same as last time, nothing has to be done.',
          { figure: 'arrays' },
          '`[parcelId]` means "this effect uses `parcelId`". A theme change renders the component, React compares A with A, and the connection stays open. An empty array means "this effect uses nothing that can change", so there is never a reason to run it again while the component is on the page.',
          'React compares entries with `Object.is`. For strings and numbers that does what you expect. An object or function created during the render is new each time, so it always counts as changed. `[{ id: parcelId }]` behaves as if there were no array.'
        ]
      },
      {
        title: 'cleanup runs before every new run, and at the end',
        body: [
          'Many people know that cleanup runs when the component is removed. That is only the last time. It also runs whenever the effect is about to run again, before the new setup.',
          { stepper: 'life' },
          'Which values does cleanup see? The ones from the render that created it. When the parcel changes from A to B, the cleanup from A\'s render runs, and in that function `parcelId` is still A. This is why it closes the right connection.',
          { figure: 'swap' },
          { callout: { kind: 'version', paras: ['With StrictMode in development, React runs setup, cleanup and setup again when a component first appears. It does this to show you a missing cleanup straight away. It does not happen in production, so do not work around it with a ref. Fix the cleanup.'] } }
        ]
      },
      {
        title: 'you do not choose the dependencies',
        body: [
          'The array looks like a setting: "run this when these change". It is really a description. If the code inside the effect reads `parcelId`, then `parcelId` is a dependency, whether you like it or not. The lint rule `exhaustive-deps` compares your code with your list and reports the difference.',
          'Suppose you write `[]` to connect only once, and silence the warning. The page works while you test with one parcel. Then a user switches to another, the panel shows B in the heading, and the position still comes from A. No error appears anywhere.',
          'If the effect runs too often, change the **code**, so that it needs less. Then the list becomes shorter by itself.',
          { table: { title: 'Honest ways to remove a dependency', head: ['The effect reads', 'Change the code to', 'Why it helps'], rows: [['`count`, only to calculate the next one', '`setCount(c => c + 1)`', 'The effect no longer reads `count`'], ['an object made in the render', 'Create it inside the effect', 'Only the plain values in it remain'], ['a function used only here', 'Move it into the effect', 'It is no longer new in each render'], ['a constant', 'Move it outside the component', 'It can never change'], ['a value you only want to look at', '`useEffectEvent` (React 19.2)', 'It reads the latest value without reacting to it']] } }
        ]
      },
      {
        title: 'requests need a cleanup too, because answers can overtake each other',
        body: [
          'Now the panel should also load the parcel\'s details with `fetch`. The effect depends on `parcelId`, the list is right, and there is still a bug. The user clicks A and then B. The answer for B arrives first. A second later the slow answer for A arrives and calls `setDetails`. The heading says B and the details belong to A.',
          { figure: 'race' },
          'The solution uses what you already know. Setup creates a variable, `let ignore = false`, and cleanup sets it to `true`. Each run has its own variable. When A\'s answer arrives, it finds that its own flag is true and does nothing.',
          'An `AbortController` goes further and cancels the request, which also saves data. You still have to handle the error that a cancelled request produces.',
          'One more rule: the setup function itself must not be `async`. An async function returns a promise, and React expects either nothing or a cleanup function. Define an async function inside and call it.'
        ]
      },
      {
        title: 'a lot of code does not belong in an effect',
        body: [
          'Because effects can do anything, they attract code that has nothing to do with the outside world. That code still works, but it renders twice, is harder to follow, and can be wrong for a moment.',
          { figure: 'where' },
          '**First example: calculated values.** `useEffect(() => setLate(eta > promised), [eta, promised])` renders once with the old answer and then again with the right one. `const late = eta > promised` is right immediately.',
          '**Second: reactions to a click.** A message such as "Parcel redirected" belongs in the handler that redirected it. In an effect it depends on a state flag, and it may appear again when the page is reloaded with that flag set.',
          '**Third: resetting state when a prop changes.** An effect that clears the note field when `parcelId` changes shows the old note for one render. `<NoteField key={parcelId} />` creates a fresh field instead.'
        ]
      },
      {
        title: 'chains of effects are a warning sign',
        body: [
          'Sometimes one effect sets a state value, which starts a second effect, which sets another value, which starts a third. Each link costs a render, and nobody can read the order from the code. A change in the first link can create an endless loop.',
          'Find the event that begins the chain, which is usually a click. Calculate everything there and set all the values together. React then renders once.',
          'An endless loop has a simple form too: an effect without an array that sets state. It runs, sets state, causes a render, and runs again. If you see "Maximum update depth exceeded", look for an effect that changes one of its own dependencies.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Reviewing an effect in six questions' },
      { ordered: ['Which system outside React does it keep in step? If you cannot name one, it is probably not an effect.', 'Could the value be calculated during the render?', 'Does it react to something the user did? Then move it into the handler.', 'Does cleanup undo everything that setup started?', 'Is every value it reads in the array, with the lint rule switched on?', 'If it waits for an answer, what happens when the answer is late?'] }
    ],
    staffIntro: 'A staff-level answer adds four points: fetching is better left to a library, dependencies should be simple values, some values should be read without being reacted to, and effects deserve a place of their own.',
    staffPoints: [
      { title: 'Do not build a data layer out of effects', body: [
        'A correct fetch in an effect has to deal with late answers, errors, loading states and cancelling. After that, you still have no cache, so going back to parcel A loads it again. The request also starts only after the component has rendered, and a child that fetches has to wait for its parent. Such waterfalls are slow on a phone.',
        { callout: { kind: 'staff', paras: ['Use the loader of your framework or a library such as TanStack Query for server data, and keep effects for connections, timers and widgets. One hand-written fetch in a small tool is fine. The tenth one is a data layer that nobody designed.'] } }
      ] },
      { title: 'Depend on simple values', body: [
        'A custom hook that takes an options object, `useParcel({ id, live: true })`, receives a new object in each render. If its effect lists `options`, it connects again every time. The caller sees a flickering connection and cannot tell why.',
        'Take the object apart at the top of the hook and list `id` and `live`. Strings and numbers are compared by value, so the caller may write the object inline without causing any harm. That is better than asking every caller to use `useMemo`.'
      ] },
      { title: 'Separate what you react to from what you only read', body: [
        'Suppose each connection should play a sound, but only if the user has not muted the page. The effect now reads `muted`. If it goes into the array, muting closes the connection and opens it again. If it is left out, the list is wrong.',
        '`useEffectEvent` is made for this. You put the part that reads `muted` in an effect event, and the effect calls it. It always sees the latest value and is not a dependency.',
        { callout: { kind: 'version', paras: ['`useEffectEvent` is available from React 19.2. In earlier versions a common substitute is a ref that is updated in its own effect (verify on your React version). Neither is a way to hide a dependency that the effect should react to.'] } }
      ] },
      { title: 'Give each effect a name and a home', body: [
        'A component with six effects is hard to review, because each could touch any state. Move an effect into a custom hook with a name that says what stays in step, such as `useLivePosition(parcelId)`. The component then reads like a description, and the hook can be tested alone.',
        'Split effects by purpose, not by timing. The connection and the page title both depend on `parcelId`, and they are still two effects, because one could change without the other. In a team, switch on `exhaustive-deps` as an error, and ask for a written reason for every exception.'
      ] }
    ],
    walks: [
      { label: 'TrackingPanel.jsx: setup, cleanup and one dependency', lang: 'jsx',
        code: `// TrackingPanel.jsx: connected while the panel shows this parcel
import { useEffect, useState } from 'react';

export function TrackingPanel({ parcelId, theme }) {
  const [position, setPosition] = useState(null);

  useEffect(() => {
    const connection = connect(parcelId);
    connection.on('position', setPosition);
    return () => connection.disconnect();
  }, [parcelId]);

  return <Map className={theme} position={position} />;
}`,
        notes: [
          'Setup opens the connection and starts listening. The returned function closes it. `connection` is a normal variable, and the cleanup remembers it because both were created in the same run.',
          '`theme` is used in the output and not in the effect, so it is not a dependency. Changing the theme does not disturb the connection.',
          '`setPosition` is used inside, but React keeps setters the same for the life of the component. The lint rule knows this and does not ask for it.',
          'One small gap remains: after a switch, the map shows the last position of the old parcel until the first update arrives. The parent can use `key={parcelId}` to start with an empty map.'
        ] },
      { label: 'useParcelDetails.js: a fetch that ignores late answers', lang: 'js',
        code: `// useParcelDetails.js: each run has its own ignore flag
export function useParcelDetails(parcelId) {
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let ignore = false;

    async function load() {
      setState({ status: 'loading' });
      try {
        const res = await fetch('/api/parcels/' + parcelId);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const details = await res.json();
        if (!ignore) setState({ status: 'ready', details });
      } catch (error) {
        if (!ignore) setState({ status: 'failed', error });
      }
    }
    load();
    return () => { ignore = true; };
  }, [parcelId]);

  return state;
}`,
        notes: [
          '`load` is async and setup is not. Setup calls it and then returns the cleanup function at once, without waiting for the answer.',
          'When the parcel changes, cleanup sets the flag of the **old** run. The new run has a new variable that is still false. The old answer can arrive whenever it likes and will change nothing.',
          'The flag is checked in the `catch` as well. Otherwise a late error for parcel A would appear on the page of parcel B.',
          '`fetch` does not fail for a 404 or a 500, so `res.ok` has to be checked by hand.'
        ] },
      { label: 'Elapsed.jsx: removing a dependency honestly', lang: 'jsx',
        code: `// Elapsed.jsx: seconds since the last update
// Wrong: the list says "nothing", but the code reads seconds
useEffect(() => {
  const id = setInterval(() => setSeconds(seconds + 1), 1000);
  return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);

// Right: the code no longer reads seconds, so the list is true
useEffect(() => {
  const id = setInterval(() => setSeconds(s => s + 1), 1000);
  return () => clearInterval(id);
}, []);`,
        notes: [
          'The first version stops at 1. Its timer was created in the first render, where `seconds` was 0, and it calculates 0 + 1 every second.',
          'Both versions have the same empty array. The difference is that the second one is telling the truth, so no comment is needed to silence the rule.',
          'This is the general method. Do not argue with the list. Change the code until the short list is correct.'
        ] },
      { label: 'ParcelPage.jsx: three effects that should not exist', lang: 'jsx',
        code: `// ParcelPage.jsx: before
useEffect(() => { setLate(eta > promised); }, [eta, promised]);
useEffect(() => { if (redirected) showToast('Redirected'); }, [redirected]);
useEffect(() => { setNote(''); }, [parcelId]);

// ParcelPage.jsx: after
const late = eta > promised;               // calculated in the render

async function handleRedirect(address) {   // caused by a click
  await redirectParcel(parcelId, address);
  showToast('Redirected');
}

<NoteField key={parcelId} />               // a new parcel, a new field`,
        notes: [
          'The first effect copies something that could be calculated. The copy is always one render late.',
          'The second hides the cause. The toast appears because someone pressed a button, so it belongs next to that button\'s code.',
          'The third shows the old note under the new parcel for one render. With a key, React removes the old field together with its state.',
          'The result has no effects, one state value less, and an order that you can read from top to bottom.'
        ] }
    ],
    demos: [
      {
        title: 'Effect logbook',
        intro: 'This panel is connected to parcel A. Change the parcel and the theme, and watch which functions run and which connections stay open. Then try the other arrays, and remove the cleanup.',
        markup: `<div class="demo-controls"><label>Dependency array <select class="ue-deps"><option value="id">[parcelId]</option><option value="empty">[]</option><option value="none">no array</option><option value="object">[{ id: parcelId }]</option></select></label><label><span><input class="ue-clean" type="checkbox" checked> The effect returns a cleanup</span></label></div>
          <div class="demo-controls"><button type="button" class="ue-parcel">Next parcel</button><button type="button" class="ue-theme">Switch theme</button><button type="button" class="ue-close">Close panel</button><button type="button" class="ue-reset">Start again</button></div>
          <div class="demo-stage"><p>On the page: <strong class="ue-page"></strong></p><p>Open connections: <strong class="ue-open"></strong></p><ol class="ue-log"></ol></div><p class="demo-readout ue-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          let parcel, theme, mounted, last, cleanup, open, log, runs;
          const deps = () => ({ id: [parcel], empty: [], none: undefined, object: [{ id: parcel }] })[$('.ue-deps').value];
          function setup() {
            const mine = parcel;
            open.push(mine); runs++; log.push('setup: open ' + mine);
            return $('.ue-clean').checked ? () => { open.splice(open.indexOf(mine), 1); log.push('cleanup: close ' + mine); } : null;
          }
          function render(why) {
            log.push('render: ' + why);
            const next = deps(), same = last && next && next.every((d, i) => Object.is(d, last[i]));
            if (same) log.push('effect skipped: nothing in the array changed');
            else { if (cleanup) cleanup(); cleanup = setup(); }
            last = next; draw();
          }
          function draw() {
            G.put($('.ue-page'), mounted ? 'parcel ' + parcel + ', ' + theme + ' theme' : 'the panel is closed');
            G.put($('.ue-open'), open.length ? open.join(', ') : 'none');
            G.put($('.ue-log'), log.slice(-8).map(t => G.el('li', {}, t)));
            $('.ue-log').start = Math.max(1, log.length - 7);
            const wrong = mounted ? open.length !== 1 || open[0] !== parcel : open.length > 0;
            G.put($('.ue-read'), !wrong ? (mounted ? 'Correct: one connection, for the parcel on the page. The effect has run ' + runs + (runs === 1 ? ' time.' : ' times.') : 'Correct: nothing is left running.') : !mounted ? 'Leak: the panel is gone and a connection is still open.' : open.length > 1 ? 'Leak: ' + open.length + ' connections are open for one panel.' : 'Out of step: the page shows ' + parcel + ' and the connection is for ' + open[0] + '.');
            ['.ue-parcel', '.ue-theme', '.ue-close'].forEach(s => { $(s).disabled = !mounted; });
          }
          function reset() { parcel = 'A'; theme = 'light'; mounted = true; last = null; cleanup = null; open = []; log = []; runs = 0; render('first time, parcel A'); }
          $('.ue-parcel').addEventListener('click', () => { parcel = 'ABCDE'['ABCDE'.indexOf(parcel) + 1] || 'A'; render('parcel is now ' + parcel); });
          $('.ue-theme').addEventListener('click', () => { theme = theme === 'light' ? 'dark' : 'light'; render('theme is now ' + theme); });
          $('.ue-close').addEventListener('click', () => { mounted = false; log.push('panel removed'); if (cleanup) cleanup(); cleanup = null; draw(); });
          ['.ue-deps', '.ue-clean'].forEach(s => $(s).addEventListener('change', reset)); $('.ue-reset').addEventListener('click', reset);
          reset();
        },
        read: 'With no array the result is correct and the connection is rebuilt after every render. An empty array is quiet and wrong. Quiet bugs are the expensive ones.'
      },
      {
        title: 'You decide which answer arrives first',
        intro: 'Choose parcel A, then parcel B. Both requests are now waiting. Let them answer in any order, with and without the ignore flag.',
        markup: `<div class="demo-controls"><label><span><input class="uf-flag" type="checkbox"> Cleanup sets ignore = true</span></label><button type="button" class="uf-a">Choose A</button><button type="button" class="uf-b">Choose B</button><button type="button" class="uf-reset">Reset</button></div>
          <div class="demo-stage"><p>Heading: <strong class="uf-head"></strong></p><p>Details: <strong class="uf-details"></strong></p><div class="uf-wait demo-controls"></div></div><p class="demo-readout uf-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s), info = { A: 'parcel A, a lamp, in Leeds', B: 'parcel B, two books, in York' };
          let chosen, details, waiting, current;
          function draw(note) {
            G.put($('.uf-head'), chosen ? 'Parcel ' + chosen : 'nothing chosen'); G.put($('.uf-details'), details ? info[details] : chosen ? 'loading' : 'nothing yet');
            G.put($('.uf-wait'), waiting.map((r, i) => { const b = G.el('button', { type: 'button', class: 'uf-answer' }, 'The answer for ' + r.id + ' arrives'); b.addEventListener('click', () => answer(i)); return b; }));
            G.put($('.uf-read'), note);
          }
          function choose(id) {
            if (id === chosen) { draw('Parcel ' + id + ' is already chosen, so the effect does not run.'); return; }
            if (current && $('.uf-flag').checked) current.ignore = true;
            chosen = id; details = null; current = { id, ignore: false }; waiting.push(current);
            draw('The request for ' + id + ' has been sent. ' + (waiting.length > 1 ? 'More than one request is waiting.' : 'Now choose the other parcel before it answers.'));
          }
          function answer(i) {
            const r = waiting.splice(i, 1)[0];
            if (r.ignore) { draw('The answer for ' + r.id + ' was dropped, because the cleanup of its run had set ignore to true.'); return; }
            details = r.id;
            draw(r.id === chosen ? 'The answer for ' + r.id + ' is shown. Heading and details match.' : 'Bug: the heading says ' + chosen + ' and the details belong to ' + r.id + '.');
          }
          function reset() { chosen = details = current = null; waiting = []; draw('Choose A to begin.'); }
          $('.uf-a').addEventListener('click', () => choose('A')); $('.uf-b').addEventListener('click', () => choose('B')); $('.uf-reset').addEventListener('click', reset); $('.uf-flag').addEventListener('change', reset);
          reset();
        },
        read: 'Without the flag the page is right or wrong depending on luck. On a fast office network the answers nearly always arrive in order, which is why this bug is usually reported by users.'
      }
    ],
    mistakes: [
      { wrong: 'The array decides when I want the effect to run.', right: 'It lists what the effect reads, so that React knows when it can skip. If the list is inconvenient, change the code inside the effect.' },
      { wrong: 'Cleanup runs only when the component is removed.', right: 'It also runs before each new run of the effect, with the values of the render that created it.' },
      { wrong: 'The lint rule is annoying, and disabling it on one line is harmless.', right: 'The effect then keeps using old values without any error. Remove the need for the dependency, with an updater function for example.' },
      { wrong: '`useEffect(async () => { … }, [])` is a handy way to load data.', right: 'An async function returns a promise where React expects a cleanup function. Define an async function inside the effect and call it.' },
      { wrong: 'When some state changes, an effect should update the other state.', right: 'If it can be calculated, calculate it in the render. If a click caused it, set both values in the handler.' },
      { wrong: 'The effect runs twice in development, so I will block the second run with a ref.', right: 'StrictMode is testing your cleanup. If the second run does harm, the cleanup is incomplete, and users will meet the same bug when they leave the page and come back.' },
      { wrong: 'I added the cleanup and the page works, so the leak is fixed.', right: 'Prove it. Switch between parcels twenty times and count the open connections, then watch that number on the server after the release.' }
    ],
    say: [
      'An effect keeps something outside React in step with my component, such as a connection, a timer or a listener. Without an array it runs after every render that reaches the page. With an empty array it runs once, when the component appears. With values in the array it runs again when one of them differs, compared with Object.is.',
      'Cleanup runs before the effect runs again, and once more when the component is removed. It sees the props and state of the render it came from. When a parcel id changes from A to B, the old cleanup closes A, and then the new setup opens B.',
      'I do not silence exhaustive-deps, because the array describes the code. If I hide a value, the effect goes on using an old one, and nothing reports it. I change the code instead, with a functional updater, or by creating the object inside the effect.',
      'Three things that do not belong in an effect are values that I can calculate during rendering, reactions to a click, and resetting state when a prop changes, where a key is better. When I fetch in an effect I use an ignore flag for late answers, but for real server data I prefer the framework or a query library.'
    ],
    follow: [
      ['How do you stop a slow old request from overwriting a newer one?', 'I use an `ignore` variable that cleanup sets to true, and I check it before I set state. An `AbortController` cancels the request as well, which saves data, but I then have to recognise the abort error and not show it. The flag alone is enough for correct output. In a larger app I would leave both to a query library.'],
      ['What is the difference between `useEffect` and `useLayoutEffect`?', '`useLayoutEffect` always runs after the page is updated and before the browser paints. I need it when I measure an element and then move something, because the user would otherwise see it jump. The cost is that it delays the picture, so slow code there makes the page feel slow. `useEffect` is the default.'],
      ['How would you fetch data without an effect?', 'With a loader or a server component if the framework offers one, because the request then starts before the component renders. In a client-only app I use a query library, which adds a cache, retries and shared requests. Both are extra concepts for the team to learn, so for one request in an internal tool a careful effect is good enough.'],
      ['An effect needs an object from props. How do you keep it from running every time?', 'I take out the simple values I need, and list those: `const { id, live } = options`. They are compared by value. Asking the caller to use `useMemo` works too, but every caller has to remember it. If the object is large and really used as a whole, a stable reference from the owner is the better answer.'],
      ['Is there a case for running code only once when the app starts?', 'Yes, such as setting up error reporting. That should run once per page load, not once per component. An effect with an empty array runs again each time the component appears, and twice in StrictMode. I put such code at the top level of a module or in the entry file, and make sure it does not run on the server by accident.']
    ],
    quiz: [
      ['An effect with `[parcelId]` runs for A. The user changes the theme and then selects B. List the setup and cleanup calls.', 'Setup A, then nothing for the theme, then cleanup A, then setup B. The cleanup sees A even though the page already shows B.'],
      ['`useEffect(() => { document.title = name; });` has no array. Is it a bug?', 'No. It runs after every render and sets the same title again, which is harmless. Adding `[name]` saves a little work and shows the intention better.'],
      ['A hook has an effect with `[filters]`, and the caller passes `{ status: "late" }` inline. What happens?', 'The effect runs after every render, because the object is new each time. If it also sets state, it can loop for ever. Depend on `filters.status`.'],
      ['`useEffect(() => { window.addEventListener("resize", onResize); }, [])` passes the first test. What will go wrong later?', 'The listener is never removed. Each time the component appears, another is added, and they all go on running. Return a function that calls `removeEventListener` with the same function.'],
      ['A cart uses an effect to set `total` whenever `items` changes. What does the user see, and what is the fix?', 'React first renders the new items with the old total and then renders again. Calculate it instead: `const total = sum(items)`.'],
      ['An effect posts an order when `submitted` becomes true. In development two orders are created. What is the real problem?', 'Buying is caused by a click, so the request belongs in the submit handler. StrictMode only made visible that the effect can run more than once.'],
      ['The ignore flag is in place, but the server is still busy with old requests. What do you add?', 'An `AbortController`: pass its `signal` to `fetch` and call `abort()` in cleanup. The flag hides old answers, and aborting lets the browser give up the request. The server may still finish work that it has started.']
    ],
    takeaways: [
      'An effect is for keeping something outside React in step with your props and state.',
      'With no array it runs after every render that reaches the page, with `[]` once per mount, and with `[a, b]` when either value differs.',
      'Cleanup runs before each new run and on removal, and it sees the values of the render that created it.',
      'The array describes what the code reads, so change the code when you want a shorter list.',
      'Objects and functions made during a render are new each time and make an effect run again.',
      'Use an ignore flag or an `AbortController`, because answers can arrive in a different order from the requests.',
      'Calculate values in the render, react to clicks in handlers, and reset state with a `key`.',
      'If running an effect twice causes a bug, the cleanup is incomplete.'
    ],
    related: ['stale-closure-countdown', 'fix-fetch-race', 'strictmode-double-effects', 'uselayouteffect-tooltip-flicker', 'custom-hooks-debounce-fetch'],
    staff: [
      'Leave server data to a framework or a query library, and keep effects for connections, timers and widgets.',
      'Take option objects apart and depend on strings and numbers, so that callers can pass inline objects safely.',
      'Use `useEffectEvent` (React 19.2) to read a current value without reacting to it, not to hide a real dependency.',
      'Put each effect in a custom hook named after what it keeps in step, and make `exhaustive-deps` an error.'
    ],
    sources: [
      ['React Docs: Synchronizing with Effects', 'https://react.dev/learn/synchronizing-with-effects'],
      ['React Docs: You Might Not Need an Effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['React Docs: useEffect', 'https://react.dev/reference/react/useEffect']
    ],
    portal: {
      good: [
        'The array lists what the effect reads: none means every render, `[]` once per mount, `[a]` when `a` differs. Cleanup runs before each new run and on removal.',
        'Do not use effects for calculated values, reactions to clicks, or resetting state. Guard requests with an ignore flag.'
      ],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'effects'], src: "useEffect(() => {\n  const connection = connect(parcelId);\n  return () => connection.disconnect(); // runs with the old parcelId\n}, [parcelId]);" }
    }
  });
})();
