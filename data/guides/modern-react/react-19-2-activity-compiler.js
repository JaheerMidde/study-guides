(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: what the visitor sees, the note in the panel, its effects, its elements.
  const fr = (see, note, eff, dom, text, k = 'd-dim') => `${[['on the screen', see], ['the note', note], ['the sensor', eff], ['in the page', dom]].map(([t, v], i) => `${T(92 + i * 179, 22, t, 'd-dim d-small d-mid')}${B(12 + i * 179, 34, 160, 80, v[0], [v[1], 'd-bold d-small'], [v[2], v[3] || S])}`).join('')}${T(360, 150, text, k + ' d-mid')}`;

  registerGuide('react-19-2-activity-compiler', {
    schema: 2,
    id: 'react-19-2-activity-compiler', track: 'modern-react', order: 7, level: 'Hard',
    title: 'Activity, useEffectEvent and the React Compiler: what changed in React 19.2',
    concepts: ['react', 'react 19.2', 'activity', 'useEffectEvent', 'react compiler', 'performance'],
    verified: '2026-12-25',
    goal: 'In the app of a cheese cellar, a half-written tasting note is gone after a look at the camera tab. Pressing "mute" disconnects the temperature sensor. And after somebody switched on the React Compiler, one table stopped updating. By the end of this guide you will be able to explain `Activity`, `useEffectEvent` and the React Compiler by the problem each one solves, say exactly what they do with state, effects and rendering, and name the cases in which each of them surprises people.',
    question: ['Activity, useEffectEvent and the React Compiler: what changed in React 19.2.'],
    ask: [
      'What is the difference between `<Activity mode="hidden">`, `display: none` and not rendering at all?',
      'An effect reads a value, but should **not restart** when it changes. What do you do?',
      'What does the React Compiler really **save**? Do you still need `memo`?',
      'Which code gets **worse** when the compiler is switched on?'
    ],
    plain: 'React got two new tools and a new build step. One hides a part of the page without forgetting it. One lets background work read the newest values without starting again. One remembers results for you. What exactly do they do, and where can they go wrong?',
    expects: [
      'That you explain each tool by the **problem** it removes and not by its name.',
      'That you know a hidden Activity keeps state and elements, but its **effects are off**.',
      'That you do not use an Effect Event to silence a warning about dependencies.',
      'That you can say what the compiler **caches**, and that it does not wrap your components in `memo`.',
      'That you know what breaks it: data that changes without a new object, and rendering that is not pure.'
    ],
    words: [
      ['Mount and unmount', 'To create a component on the page, and to remove it. With the removal, its state is gone.'],
      ['Effect', 'Code in `useEffect` that connects the component with something outside of React, and the clean-up that ends the connection.'],
      ['Dependencies', 'The list after an effect. If one value in it changes, the effect is cleaned up and started again.'],
      ['Activity', 'A component that shows or hides its children, and remembers their state while they are hidden.'],
      ['Effect Event', 'A function made with `useEffectEvent`. It is called from an effect and always sees the newest values.'],
      ['Stale value', 'An old value that a function still holds, because it was created in an earlier render.'],
      ['React Compiler', 'A build step that rewrites components so that they reuse earlier results.'],
      ['Memoise', 'To keep a result and use it again as long as the inputs are the same.'],
      ['`memo`', 'A wrapper: React skips the component if all its props are the same as last time.'],
      ['Pure', 'The same inputs give the same result, and nothing outside is changed. Rendering must be pure.'],
      ['Rules of React', 'Rendering is pure, props and state are not changed, hooks are called at the top level.'],
      ['Mutate', 'To change an object from the inside. Its identity stays the same, so a comparison sees no change.'],
      ['Identity', 'Whether two variables hold the very same object, as `===` tests it.'],
      ['Directive', 'A text at the start of a function that gives an order to a tool: `\'use no memo\'`.']
    ],
    prereqs: [['state', 'state and rendering'], ['choosing-state-management', 'who renders again, and why'], ['use-transition-deferred', 'updates with low priority']],
    analogy: {
      title: 'the desk, the note on the door, the assistant',
      paras: [
        'Nerys makes cheese at Underhill. When she goes down into the cellar, she does not clear her desk. The half-written page stays there, but she switches off the lamp and the radio. That is Activity: everything stays where it is, and nothing keeps running. An assistant who clears the desk each time would be an unmount. Leaving the lamp and the radio on all night is `display: none`.',
        'The sensor in the cellar calls her when it gets too warm. Whether the bell should ring is written on a note on the door. She can change the note at any time without reconnecting the sensor: whoever takes the call reads it at that moment. That is an Effect Event. And the compiler is a helper who says "I have that answer already" when the question is the same. He is quick and reliable, as long as nobody changes things behind his back.'
      ]
    },
    figures: [
      {
        id: 'hide', viewBox: '0 0 720 250', title: 'Three ways to hide a panel',
        desc: 'A table. Not rendering: the typed note is lost, the effects are stopped, nothing is in the page, showing it again starts from zero. display none: the note is kept, the effects keep running, the elements stay. Activity hidden: the note is kept, the effects are stopped, the elements stay with display none, showing it again starts the effects.',
        caption: 'Activity takes the good half of both. The note stays, and the **sensor is disconnected** while nobody is looking.',
        svg: `${['typed note', 'effects', 'elements in the page'].map((t, i) => T(330 + i * 155, 24, t, 'd-bold d-small d-mid')).join('')}
          ${[['show ? panel : null', ['lost', 'f-red'], ['stopped', 'f-green'], ['none', 'f-grey']], ['display: none', ['kept', 'f-green'], ['still running', 'f-red'], ['all, invisible', 'f-grey']], ['Activity, hidden', ['kept', 'f-green'], ['stopped', 'f-green'], ['all, invisible', 'f-grey']]].map(([n, ...c], i) => `${T(14, 72 + i * 66, n, 'd-mono d-small')}${c.map(([t, k], j) => B(258 + j * 155, 44 + i * 66, 145, 48, k, [t, R])).join('')}`).join('')}`
      },
      {
        id: 'mute', viewBox: '0 0 720 262', title: 'Mute is pressed, then the alarm comes',
        desc: 'Three versions of the same effect. With muted in the dependencies: connect, on mute close and connect again, alarm is silent. With muted left out: connect once, the alarm beeps although it is muted. With an Effect Event: connect once, the alarm is silent.',
        caption: 'The first version is right but loses the connection. The second keeps it and is **wrong**. The Effect Event separates "when to connect" from "what to read".',
        svg: `${[['[cellar, muted]', [['connect', 'f-blue'], ['close, connect', 'f-orange'], ['silent', 'f-green']]], ['[cellar], warning ignored', [['connect', 'f-blue'], ['nothing', 'f-grey'], ['BEEP', 'f-red']]], ['[cellar] and Effect Event', [['connect', 'f-blue'], ['nothing', 'f-grey'], ['silent', 'f-green']]]].map(([n, c], i) => `${T(14, 76 + i * 66, n, R)}${c.map(([t, k], j) => `${B(258 + j * 160, 46 + i * 66, 136, 48, k, [t, 'd-bold d-small'])}${j ? A(`M${234 + j * 160} ${70 + i * 66} H${254 + j * 160}`) : ''}`).join('')}`).join('')}
          ${['page opens', 'mute pressed', 'too warm'].map((t, i) => T(326 + i * 160, 26, t, 'd-dim d-small d-mid')).join('')}`
      },
      {
        id: 'cache', viewBox: '0 0 720 240', title: 'What the compiler writes into a component',
        desc: 'Left: your component computes a label from cheese and picked and returns an element. Right: the compiled version has two slots. It computes the label, compares it with slot 0. If it is different, it creates the element and stores both. If it is the same, it returns the element from slot 1.',
        caption: 'The function still **runs**. But if it returns the very same element as last time, React does not go into what is below it.',
        svg: `${B(12, 40, 210, 60, 'f-blue', ['compute the label', 'd-bold d-small'], ['each time', S])}${A('M222 70 H262')}${B(266, 40, 190, 60, 'f-purple', ['same as slot 0?', 'd-bold d-small'], ['$[0] !== label', M])}
          ${A('M456 56 C480 40 484 34 506 34', '-bad')}${T(470, 30, 'no', 'd-bad d-small d-mid')}${B(510, 10, 198, 56, 'f-orange', ['make a new element', 'd-bold d-small'], ['store both', S])}
          ${A('M456 86 C480 104 484 112 506 112', '-good')}${T(468, 118, 'yes', 'd-good d-small d-mid')}${B(510, 84, 198, 56, 'f-green', ['take the old one', 'd-bold d-small'], ['from slot 1', S])}
          ${T(120, 176, 'the slots belong to this one', 'd-dim d-small d-mid')}${T(120, 194, 'component on the page', 'd-dim d-small d-mid')}${B(266, 160, 90, 44, 'f-yellow', ['$[0]', M], ['label', S])}${B(366, 160, 90, 44, 'f-yellow', ['$[1]', M], ['element', S])}`
      },
      {
        id: 'list', viewBox: '0 0 720 262', title: 'One cheese of 200 is picked',
        desc: 'How many card functions ran and how many label pictures inside the cards rendered. Without compiler: 200 and 200. With memo and an arrow function as prop: 200 and 200. With memo and a stable function: 1 and 1. With the compiler alone: 200 and 0. Compiler, memo and a stable function: 1 and 0.',
        caption: 'The compiler made the renders **cheap**, but in a list it did not avoid them. For that, `memo` around the card was still needed.',
        svg: `${T(14, 22, 'version', 'd-bold d-small')}${T(270, 22, 'cards (orange), pictures inside (blue)', 'd-bold d-small')}
          ${[['nothing', 200, 200], ['memo, prop is id =&gt; pick(id)', 200, 200], ['memo, prop is setPicked', 1, 1], ['compiler', 200, 0], ['compiler + memo, setPicked', 1, 0]].map(([n, a, b], i) => `${T(14, 56 + i * 44, n, R)}<rect class="f-orange" x="270" y="${38 + i * 44}" width="${Math.max(3, a * 1.9)}" height="15" rx="3"/>${T(280 + Math.max(3, a * 1.9), 50 + i * 44, a, R)}<rect class="f-blue" x="270" y="${56 + i * 44}" width="${Math.max(3, b * 1.9)}" height="15" rx="3"/>${T(280 + Math.max(3, b * 1.9), 68 + i * 44, b, R)}`).join('')}`
      },
      {
        id: 'mutable', viewBox: '0 0 720 226', title: 'The same object, with something new inside',
        desc: 'The shelf object holds one cheese. A second one is added inside the object. The object is the same as before. Without the compiler, the component calls shelf.rows again on the next render and shows 2. With the compiler, it compares shelf with the last one, finds the same object, and shows the stored answer: 1.',
        caption: 'The component did render. It asked its cache, and the cache said: **same shelf, same answer**.',
        svg: `${B(12, 70, 170, 60, 'f-yellow', ['shelf', 'd-bold'], ['1 cheese, now 2', S])}${T(97, 154, 'the same object', 'd-dim d-small d-mid')}
          ${A('M182 88 C220 60 230 46 262 46')}${B(266, 20, 220, 52, 'f-blue', ['without the compiler', 'd-bold d-small'], ['calls shelf.rows()', M])}${A('M486 46 H532', '-good')}${B(536, 20, 172, 52, 'f-green', ['2 cheeses', 'd-bold d-small'])}
          ${A('M182 112 C220 140 230 154 262 154')}${B(266, 128, 220, 52, 'f-purple', ['with the compiler', 'd-bold d-small'], ['shelf unchanged: reuse', S])}${A('M486 154 H532', '-bad')}${B(536, 128, 172, 52, 'f-red', ['1 cheese', 'd-bold d-small'])}
          ${T(360, 214, 'no error, no warning', 'd-warn d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'tab', viewBox: '0 0 720 166', title: 'A tasting note, hidden and shown again',
      desc: 'Seven frames with the screen, the typed note, the sensor connection and the elements in the page. 1: the note tab is visible, the sensor is connected. 2: Nerys types. 3: she opens the camera, the tab becomes hidden, the effects are cleaned up. 4: while hidden, the elements stay with display none. 5: new data arrives, the hidden tab renders later. 6: she comes back, the effects start again, the note is there. 7: the camera tab was rendered in advance, without effects.',
      svg: `<g class="step-frame" data-caption="Step 1: the tab with the tasting note is open. Its Activity is visible, so everything works as usual: the component has state, its effect has connected the temperature sensor.">${fr(['f-blue', 'note tab', 'visible'], ['f-grey', 'empty', 'nothing typed'], ['f-green', 'connected', 'cellar 7'], ['f-grey', 'section', 'visible'], 'mode is visible')}</g>
        <g class="step-frame" data-caption="Step 2: Nerys types: nutty, a little sharp. The text lives in the input element. She has not saved it, and no other part of the app knows about it.">${fr(['f-blue', 'note tab', 'visible'], ['f-yellow', 'nutty, a little', 'typed, not saved'], ['f-green', 'connected', 'cellar 7'], ['f-grey', 'section', 'visible'], 'known only to the input')}</g>
        <g class="step-frame" data-caption="Step 3: she opens the camera tab. The Activity of the note becomes hidden. React runs the clean-up of all effects inside it, first the layout effects and then the others. The sensor is disconnected.">${fr(['f-blue', 'camera tab', 'visible'], ['f-yellow', 'nutty, a little', 'still there'], ['f-grey', 'closed', 'clean-up has run'], ['f-orange', 'section', 'display: none', M], 'mode is hidden: effects off')}</g>
        <g class="step-frame" data-caption="Step 4: the elements stay in the page and are invisible. The state stays too. This costs memory, but no connection, no timer and no request, as long as every effect has a proper clean-up.">${fr(['f-blue', 'camera tab', 'visible'], ['f-yellow', 'nutty, a little', 'still there'], ['f-grey', 'closed', 'nothing runs'], ['f-orange', 'section', 'display: none', M], 'asleep, not gone')}</g>
        <g class="step-frame" data-caption="Step 5: the name of the cheese changes. The hidden tab renders as well, but only after the visible part is done. In the test, the visible component always came first and the hidden one second.">${fr(['f-blue', 'camera tab', 'renders first'], ['f-yellow', 'nutty, a little', 'still there'], ['f-grey', 'closed', 'nothing runs'], ['f-purple', 'section', 'updated later'], 'updates with low priority')}</g>
        <g class="step-frame" data-caption="Step 6: she comes back. The section becomes visible, the effects start again, and the sensor connects. The note is where she left it, with the cursor position lost but every letter there.">${fr(['f-blue', 'note tab', 'visible'], ['f-green', 'nutty, a little', 'nothing lost'], ['f-green', 'connected', 'effect started again'], ['f-grey', 'section', 'visible'], 'same state, new effects', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the other direction. The camera tab was in a hidden Activity from the start. React had rendered it in advance, without running its effects. So it opens at once. Do this for one likely next step, not for everything.">${fr(['f-blue', 'note tab', 'visible'], ['f-grey', 'camera', 'prepared'], ['f-grey', 'no effects', 'not shown yet'], ['f-purple', 'camera section', 'display: none', M], 'born hidden: rendered in advance')}</g>`
    }],
    bigPicture: [
      'All three additions answer the same complaint: "I had to choose between two bad ways." Hide a panel and lose its state, or keep it and pay for it. Restart an effect too often, or let it work with old values. Write `useMemo` everywhere, or live with slow updates. Each new tool takes one of these choices away.',
      { figure: 'hide' },
      'They also share a condition. All three rely on your components following the **Rules of React**. An effect without a clean-up keeps running in a hidden Activity. A component that changes objects from the inside confuses the compiler. So the honest summary is: the new tools reward clean code and make hidden mistakes visible, sometimes in production.'
    ],
    stepsIntro: ['Underhill Cheese Cellar uses an app at `cheese.example` with three tabs: the shelf with 200 cheeses, a tasting note, and a camera. Nerys makes the cheese, and Oskar writes the app. Activity and `useEffectEvent` came with React 19.2 in October 2025. The code here was run with React 19.3.1, `babel-plugin-react-compiler` 1.0.0 and `eslint-plugin-react-hooks` 7.1.1 in Node 24.24.0 with jsdom. **No real browser was used**, so there are counts here, but no times.'],
    steps: [
      {
        title: 'Activity: hide without forgetting',
        body: [
          { stepper: 'tab' },
          'Before, there were two ways. `{tab === \'note\' && <Note />}` removes the component, and the typed text is gone. `display: none` keeps it, but its effects go on: the sensor stays connected, the timer ticks. In the test, a panel that asks for data every few milliseconds asked 0 times while its Activity was hidden.',
          'Use it for parts that people come back to: tabs, a side panel, the last step of a form. You can also use it for a part that comes next. An Activity that is hidden from the start is rendered in advance without effects.',
          'It is not free. Every hidden part keeps its elements and its state in memory. For a list of 50 opened documents, keep the last few and remove the rest.'
        ]
      },
      {
        title: 'know the surprises of a hidden part',
        body: [
          'The elements are still in the page. That has consequences. Fields in a hidden Activity inside a `<form>` were part of the form data in the test, and an empty required field in the hidden part made the whole form invalid, with nothing to see. So put the form inside the Activity, not around it.',
          'An effect without a clean-up shows itself now. A song that is started in an effect and never stopped goes on playing when the tab is hidden, and is started a second time when it is shown again. A `<video>` that the visitor has started goes on, too. Stop it in a clean-up. `StrictMode` helps to find such effects early, because it runs every effect twice during development.',
          'And a hidden Activity that contains only text shows nothing in the page at all, because there is no element that could be made invisible.'
        ]
      },
      {
        title: 'useEffectEvent: read the newest value without starting again',
        body: [
          { figure: 'mute' },
          'The effect connects the sensor of a cellar. When an alarm comes, it looks whether the sound is muted. Which of the two values should restart the effect? Another cellar, yes. Another mute setting, no. But the rule of the linter says that everything the effect reads belongs in the list.',
          'With `muted` in the list, pressing "mute" closed the connection and opened a new one. Without it, the alarm beeped although it was muted, because the function still held the value of the first render. With `useEffectEvent`, the function that handles the alarm always sees the newest values and is not a dependency.',
          'You may call an Effect Event only from an effect, or from another Effect Event. Calling it while rendering gave the error "A function wrapped in useEffectEvent can\'t be called during rendering". It must not be passed to other components, and it does not belong in the list. The linter reports both.'
        ]
      },
      {
        title: 'do not use it to silence the linter',
        body: [
          'The question is always the same: **if this value changes, should the connection start again?** If yes, it is a dependency, even if that is inconvenient. If you move `cellar` into an Effect Event, the warning disappears, and the page goes on showing the temperature of the old cellar.',
          'A good test is the name. `onAlarm`, `onConnected`, `onVisit`: something happens, and you react to it. If the best name you can find is `connectNow`, it is probably not an event.',
          'Before you reach for it, ask whether you need the effect at all. If something happens because the visitor pressed a button, the code belongs in the handler of the button. There, all values are up to date anyway.'
        ]
      },
      {
        title: 'the compiler: what it really does',
        body: [
          { figure: 'cache' },
          'The compiler rewrites each component during the build. It finds out which value depends on which, and adds a small cache: if the inputs of a piece are the same as in the last render, take the old result. It does this for computed values, for functions and for elements, more finely than anybody would do it by hand.',
          { figure: 'list' },
          'In the test with 200 cheeses, typing one letter into a note at the top ran 200 cards without the compiler and **none** with it, because the finished list was reused. Picking one cheese was different. The list had to be built again, and all 200 card functions ran. But the pictures inside the cards were not rendered again. The compiler does not wrap your components in `memo`. For long lists in which one entry changes, `memo` around the entry, with a stable function as a prop, was still worth it.',
          'So "never write `memo` again" is too strong. "Do not write it before you have measured" is right.'
        ]
      },
      {
        title: 'the compiler: what it refuses, and what it breaks',
        body: [
          'When the compiler sees a broken rule, it leaves the component as it is and goes on. That is safe, but silent. In the test it skipped components that read a ref while rendering, assign to a prop, call a hook in a condition, contain `try` with `finally`, or switch off a rule of the hooks linter. So turn on the lint rules: they report most of it in the editor.',
          { figure: 'mutable' },
          'The dangerous cases are the ones it does **not** see. A `shelf` object with a method `rows()` changed its contents without becoming a new object. Without the compiler, each render asked again and got the right answer. With the compiler, the page went on saying "1 cheese". Class instances from libraries often work like this.',
          'The other case is rendering that is not pure. A small component without props that shows `Date.now()` used to be up to date whenever its parent rendered. With the compiler, it kept its first value. In both cases the old code was wrong and lucky. The repair is a new object for each change, `useSyncExternalStore`, or time as state.',
          { callout: { kind: 'version', paras: ['The compiler is a separate package, stable since version 1.0 in October 2025. It works with React 19, and with 17 and 18 if you add `react-compiler-runtime` and set `target`. It is not switched on by installing React 19.2.'] } }
        ]
      },
      {
        title: 'introduce it step by step',
        body: [
          'First the linter: `eslint-plugin-react-hooks` in its recommended version contains the rules of the compiler. Repair what it reports, because that code is fragile in any case. Then the compiler for one folder, with the `overrides` of Babel. Look at the pages, measure, and take the next folder.',
          { table: { title: 'Which tool for which complaint', head: ['Complaint', 'Tool', 'Condition'], rows: [
            ['"My text is gone when I come back"', '`Activity`', 'every effect has a clean-up'],
            ['"It reconnects all the time"', '`useEffectEvent`', 'the value is only read, it need not restart anything'],
            ['"Typing is slow, everything renders"', 'compiler, then `memo` for long lists', 'pure rendering, no hidden changes'],
            ['"The first load is slow"', 'none of these', 'look at the network and the size of the code']
          ], note: '`\'use no memo\'` at the start of a component switches the compiler off for it. Use it to find a problem, and write down why it is there.' } },
          'Leave existing `useMemo` and `useCallback` alone at first. They may be there for a second reason, for example to keep an effect from restarting. Remove them later, one at a time, with a look at the page.'
        ]
      }
    ],
    stepsAfter: ['Oskar put the note into an Activity on Monday and the alarm into an Effect Event on Tuesday. The compiler took two weeks. Most of the time went into the shelf object, which had been written in 2019 and now returns a new list for each change.'],
    staffIntro: 'A staff-level answer adds four points: how to make a silent skip visible, how to test for the new kind of bug, what Activity means for data and money, and what else is worth knowing about recent versions.',
    staffPoints: [
      { title: 'Know which components were compiled', body: [
        'A component that is skipped does not fail, it is just not faster. The compiler can report every success and every skip through its `logger` option. Count them during the build, and print the skipped names with the reason.',
        'React DevTools marks compiled components with a small badge. That is good for one page. For a whole app, you need the list.'
      ] },
      { title: 'Test what the cache can hide', body: [
        'The new kind of bug is a page that does not change. Tests that render once will not find it. So write tests that change something and look again, above all for data from class instances, for tables and for form libraries.',
        { callout: { kind: 'staff', paras: ['Run the whole test suite once with the compiler and once without. A difference means that some component breaks a rule. You have found it before a visitor does, and it was there all along.'] } }
      ] },
      { title: 'Activity and requests', body: [
        'A part that is hidden from the start is rendered, but its effects do not run. So data that is loaded in an effect is not loaded in advance. Data that is read with `use` or through a Suspense-ready library is, because that happens while rendering.',
        'That can be what you want, or it can double your requests for pages that nobody opens. Decide it for each case, and look at the server\'s numbers.'
      ] },
      { title: 'Versions move on', body: [
        '19.2 also brought `cacheSignal` and tracks in the browser\'s performance panel. 19.3 came in September 2026 with `ViewTransition` and refs on fragments. Its list of changes contains several repairs for Activity, for example for stores that changed while a part was hidden.',
        'So if something looks odd with Activity and an external store, look at the exact version first. And in an interview, say which version you speak about.'
      ] }
    ],
    walks: [
      { label: 'three ways to hide the note, and what was left', lang: 'jsx',
        code: `import { Activity, useEffect, useState } from 'react';

function Note({ cellar }) {
  useEffect(() => {
    const stop = connectSensor(cellar);
    return stop;                                       // the clean-up decides whether hiding really stops it
  }, [cellar]);
  return <section><textarea aria-label="Tasting note" /></section>;
}

{tab === 'note' ? <Note cellar={7} /> : null}
//   hide: sensor off           show: new state, sensor on       note: empty

<div style={{ display: tab === 'note' ? undefined : 'none' }}><Note cellar={7} /></div>
//   hide: nothing, the sensor stays on                          note: still there

<Activity mode={tab === 'note' ? 'visible' : 'hidden'}><Note cellar={7} /></Activity>
//   hide: sensor off           show: sensor on                  note: still there
//   while hidden, the page holds  <section style="display: none !important;">

// a hidden Activity inside a form, in the test:
//   its fields were in the FormData, and an empty required field made checkValidity() false`,
        notes: [
          'The text in the textarea was never in React state. It survives because the element itself survives.',
          'State that was set while the part was hidden was there afterwards. Only the rendering has a lower priority.'
        ] },
      { label: 'the alarm: three versions of one effect', lang: 'jsx',
        code: `function Sensor({ cellar, muted }) {
  const onAlarm = useEffectEvent(degrees => {
    show(\`\${degrees} degrees in cellar \${cellar}\`);
    if (!muted) beep();                                // the newest value of muted
  });

  useEffect(() => {
    const stop = connectSensor(cellar, degrees => onAlarm(degrees));
    return stop;
  }, [cellar]);                                        // onAlarm does not belong here

  return null;
}

// what happened: open cellar 7, press mute, alarm, change to cellar 8
// muted in the list     connect 7, close 7, connect 7, silent, close 7, connect 8
// muted left out        connect 7, BEEP, close 7, connect 8
// with useEffectEvent   connect 7, silent, close 7, connect 8

// const f = useEffectEvent(...); f();  while rendering:
//   A function wrapped in useEffectEvent can't be called during rendering.`,
        notes: [
          'The function is a new one in each render, on purpose. If you put it into the list by mistake, the effect restarts each time, and you notice it.',
          'The older way was a ref that is updated after each render: `ref.current = muted`. It works, but everybody writes it a little differently, and it is easy to update it at the wrong moment.'
        ] },
      { label: 'what the compiler makes of a component', lang: 'jsx',
        code: `function CheeseCard({ cheese, picked }) {
  const label = cheese.name + (picked ? ', picked' : '');
  return <li>{label}</li>;
}

// the output of babel-plugin-react-compiler 1.0.0
import { c as _c } from "react/compiler-runtime";
function CheeseCard(t0) {
  const $ = _c(2);                                     // two slots for this component
  const { cheese, picked } = t0;
  const label = cheese.name + (picked ? ", picked" : "");
  let t1;
  if ($[0] !== label) {
    t1 = _jsx("li", { children: label });
    $[0] = label;
    $[1] = t1;
  } else {
    t1 = $[1];                                         // the very same element as last time
  }
  return t1;
}

// 200 cards                         one letter in a note above     one cheese picked
//                                   cards   pictures               cards   pictures
// without the compiler               200     -                      200     200
// with the compiler                    0     -                      200       0
// with the compiler and memo           -     -                        1       0      onPick={setPicked}
// memo, onPick={id => setPicked(id)}   -     -                      200     200      a new function each time`,
        notes: [
          'It did not store the label, because joining two texts is cheaper than remembering them. The compiler decides such things itself.',
          'Even with the compiler, an arrow function inside `map` was a new one for each card, so `memo` had no effect there. With `setPicked` passed directly, one card ran.'
        ] },
      { label: 'two pages that stopped updating', lang: 'jsx',
        code: `// 1. an object that changes from the inside
function Shelf({ shelf }) {
  const [, again] = useState(0);
  useEffect(() => shelf.listen(() => again(c => c + 1)), [shelf]);
  const rows = shelf.rows();
  return <p>{rows.length} cheeses</p>;
}
// after shelf.add('Old Underhill')    without the compiler: 2 cheeses    with it: 1 cheeses

// repair: the shelf keeps a list that is replaced, and React is told about it
const rows = useSyncExternalStore(shelf.listen, shelf.getRows);      // getRows returns a new array after a change


// 2. rendering that is not pure
function Time() { return <p>{Date.now()}</p>; }
// its parent renders again            without the compiler: new time     with it: the first time, for ever
// repair: time is state, set by an interval in an effect
// eslint-plugin-react-hooks 7.1.1:    Cannot call impure function during render      (react-hooks/purity)


// skipped by the compiler, and so not faster:
//   ref.current while rendering       Cannot access refs during render
//   cheese.seen = true on a prop      This value cannot be modified
//   a hook inside if                  Hooks must always be called in a consistent order ...
//   try { } finally { }               not supported yet
//   // eslint-disable for a hooks rule in the component`,
        notes: [
          'The linter did not report the shelf, and it cannot: nothing in this component shows that `rows()` depends on something else than `shelf`.',
          '`list.sort()` on a prop was also compiled without a complaint, although it changes the data of the parent. Use `toSorted()`.'
        ] }
    ],
    demos: [
      {
        title: 'Hide the tasting note',
        intro: 'Type a note, switch to the camera, let some time pass, and come back. The demo builds the three behaviours with plain elements.',
        markup: `<div class="demo-controls"><label>Hide with <select class="ac-how"><option value="unmount">not rendering</option><option value="css">display: none</option><option value="activity" selected>Activity</option></select></label><button type="button" class="ac-tab">Go to the camera</button><button type="button" class="ac-time">A minute passes</button></div>
          <div class="demo-stage ac-stage"></div><p>Sensor: <strong class="ac-sensor"></strong>. Readings received: <strong class="ac-count"></strong>, of these while hidden: <strong class="ac-waste"></strong></p><p class="demo-readout ac-read" aria-live="polite"></p>`,
        css: '.ac-stage{min-height:5.5em}.ac-stage label{display:grid;gap:.3em}.ac-stage textarea{width:100%;box-sizing:border-box;font:inherit}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let panel, visible, on, count, waste;
          const camera = G.el('p', {}, 'Camera: 200 wheels of cheese, all quiet.');
          const makePanel = () => G.el('label', {}, 'Tasting note', G.el('textarea', { rows: '2', maxlength: '200' }));
          function draw(text) {
            G.put($('.ac-stage'), [panel, visible ? null : camera].filter(Boolean));
            if (panel) panel.style.display = visible ? '' : 'none';
            G.put($('.ac-tab'), visible ? 'Go to the camera' : 'Back to the note');
            G.put($('.ac-sensor'), on ? 'connected' : 'not connected'); G.put($('.ac-count'), String(count)); G.put($('.ac-waste'), String(waste));
            G.put($('.ac-read'), text);
          }
          function start() { panel = makePanel(); panel.querySelector('textarea').value = 'nutty, a little sharp'; visible = true; on = true; count = 0; waste = 0; draw('The note tab is open, and its effect has connected the sensor.'); }
          $('.ac-tab').addEventListener('click', () => {
            const how = $('.ac-how').value, text = panel?.querySelector('textarea').value;
            visible = !visible;
            if (!visible) {
              if (how === 'unmount') panel = null;
              on = how === 'css';
              return draw(how === 'unmount' ? 'The panel was removed, with everything in it.' : how === 'css' ? 'The panel is invisible, and its effect does not know that.' : 'The panel is asleep: elements and text stay, the effect was cleaned up.');
            }
            if (!panel) panel = makePanel();
            on = true;
            draw(how === 'unmount' ? 'A new, empty panel. The note is lost.' : `The note is still there${text ? '' : ' (you left it empty)'}.${how === 'activity' ? ' The effect has connected the sensor again.' : ''}`);
          });
          $('.ac-time').addEventListener('click', () => { if (on) { count++; if (!visible) waste++; } draw(on ? visible ? 'One reading, and somebody sees it.' : 'One reading arrived for a panel that nobody sees.' : 'No reading, because the sensor is not connected.'); });
          $('.ac-how').addEventListener('change', start);
          start();
        },
        read: 'Compare the last number for "display: none" and "Activity" after some minutes at the camera.'
      },
      {
        title: 'Mute, change the cellar, wait for the alarm',
        intro: 'The same effect in three versions. Watch the connection and the sound.',
        markup: `<div class="demo-controls"><label>Version <select class="ev-how"><option value="dep">muted is in the list</option><option value="out">muted is left out</option><option value="event">useEffectEvent</option></select></label><button type="button" class="ev-mute">Mute</button><button type="button" class="ev-cellar">Other cellar</button><button type="button" class="ev-alarm">Too warm!</button></div>
          <p>Cellar <strong class="ev-c"></strong>, sound is <strong class="ev-m"></strong>, connections opened: <strong class="ev-n"></strong></p><ol class="ev-log"></ol><p class="demo-readout ev-read" aria-live="polite"></p>`,
        css: '.ev-log{font-size:.9rem;padding-left:1.6em;min-height:6em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let props, last, handler, opened, log;
          function render(text) {
            const how = $('.ev-how').value, { cellar, muted } = props, now = props;
            const deps = how === 'dep' ? [cellar, muted] : [cellar];
            if (!last || deps.some((d, i) => d !== last.deps[i])) {
              if (last) log.push(`close ${last.cellar}`);
              log.push(`connect ${cellar}`); opened++;
              handler = () => (how === 'event' ? props : now).muted;
              last = { deps, cellar };
            }
            G.put($('.ev-c'), String(cellar)); G.put($('.ev-m'), muted ? 'off' : 'on'); G.put($('.ev-n'), String(opened));
            G.put($('.ev-mute'), muted ? 'Sound on' : 'Mute');
            G.put($('.ev-log'), log.slice(-6).map(l => G.el('li', {}, l)));
            G.put($('.ev-read'), text);
          }
          function start() { props = { cellar: 7, muted: false }; last = null; opened = 0; log = []; render('Connected to cellar 7.'); }
          $('.ev-mute').addEventListener('click', () => { const before = opened; props = { ...props, muted: !props.muted }; const how = $('.ev-how').value; render(how === 'dep' ? 'The setting is in the list, so the effect started again. For a moment, no sensor was connected.' : 'The effect did not restart.'); });
          $('.ev-cellar').addEventListener('click', () => { props = { ...props, cellar: props.cellar === 7 ? 8 : 7 }; render('Another cellar needs another connection. This restart is right.'); });
          $('.ev-alarm').addEventListener('click', () => {
            const muted = handler(); log.push(muted ? 'alarm: silent' : 'alarm: BEEP');
            render(muted === props.muted ? 'The alarm respected the setting.' : `Wrong: the sound is ${props.muted ? 'off' : 'on'}, but the handler still holds the old value.`);
          });
          $('.ev-how').addEventListener('change', start);
          start();
        },
        read: 'In the second version, press "Mute" and then "Too warm!". After a change of the cellar it is right again for a while, and that makes this bug so hard to reproduce.'
      }
    ],
    mistakes: [
      { wrong: 'Activity is a nicer way to write `display: none`.', right: 'It also stops the effects, and renders the hidden part with low priority.' },
      { wrong: 'Hidden means it is not in the page.', right: 'The elements are there. Hidden form fields are sent, and hidden required fields block the form.' },
      { wrong: 'An Effect Event gets rid of the warning about dependencies.', right: 'Only for values that are read when something happens. If a change should restart the effect, it is a dependency.' },
      { wrong: 'The compiler puts `memo` around every component.', right: 'It caches values inside components. In a list, all 200 cards still ran when one was picked.' },
      { wrong: 'If the compiler does not complain, my code follows the rules.', right: 'It cannot see an object that changes from the inside. The page just stops updating.' },
      { wrong: 'React 19.2 has the compiler built in.', right: 'It is a separate build step that you switch on, and it can also be used with React 17 and 18.' },
      { wrong: 'With the compiler on, delete all `useMemo` and `useCallback`.', right: 'Some keep an effect from restarting. Remove them one at a time, and look.' }
    ],
    say: [
      'Activity hides a part of the page and keeps its state and its elements. Unlike display none, it cleans up the effects, so a sensor or a timer stops. And unlike not rendering, a half-written note is still there. I use it for tabs, and for one likely next page that should be ready.',
      'useEffectEvent is for an effect that reads a value but should not restart because of it. The sensor reconnects when the cellar changes, not when somebody presses mute. The event function always sees the newest value. I would not use it to hide a real dependency, and I may call it only from effects.',
      'The React Compiler is a build step that adds caching inside components. When nothing relevant changed, whole parts are reused. It is not the same as memo around each component: in a list with one changed entry, I measured that all entries still ran, but their contents were not rendered again.',
      'It relies on the Rules of React. If it sees a broken rule, it skips the component without failing, so I want the lint rules and a list of skipped components. What it cannot see are objects that change from the inside. I would introduce it folder by folder and run the tests with and without it.'
    ],
    follow: [
      ['When would you not use Activity for tabs?', 'When there are many of them, or when each holds something heavy, such as a large table or a map. All of that stays in memory. Then I keep the last one or two and store the typed text of the others. I would also not use it if people expect a fresh start, for example a new form after sending.'],
      ['Why is an Effect Event not simply a function in a ref?', 'It does the same job, with rules around it. React updates it at the right moment, the linter knows it, and calling it at the wrong time is an error. With a ref, all this is up to the author. For older React versions, the ref is still the way.'],
      ['How do you find out why a component was skipped?', 'I look at the output of the lint rules first, because they name the line. If that is not enough, I log the events of the compiler in the build. It gives a reason for each skipped function. For a quick look, the playground on the React site shows the output.'],
      ['Does the compiler help with the first load?', 'Hardly. It speeds up updates, because it reuses earlier results, and on the first render there are none. The code even becomes a little larger. For the first load I look at the size of the JavaScript, at images and at the server.'],
      ['What would you check before you update a table library with the compiler on?', 'Whether its main object stays the same while its contents change. Many table libraries were built like that. I would search its notes for the compiler, and otherwise mark the component that uses it with `\'use no memo\'`, with a comment and a ticket, so that it does not stay for ever.']
    ],
    quiz: [
      ['A tab with a running timer is hidden with `display: none`. What happens to the timer?', 'It keeps running. With Activity, its clean-up would run and stop it.'],
      ['A hidden Activity inside a form contains an empty required field. What happens on sending?', 'The form is not valid, and the visitor sees no reason.'],
      ['Which value belongs in the dependency list: the cellar or the mute setting?', 'The cellar. A change of the mute setting should not restart the connection.'],
      ['May you pass an Effect Event as `onClick` to a button?', 'No. It may be called only from effects and other Effect Events. The linter reports it.'],
      ['One of 200 cards is picked, with the compiler and without `memo`. How many card functions run?', 'All 200. The contents of the unchanged ones are reused.'],
      ['After switching on the compiler, a table does not update any more. What do you suspect?', 'An object that changes from the inside while its identity stays the same.'],
      ['The compiler finds `ref.current` in the rendering code. What does it do?', 'It skips this component. The code still works as before, only without the caching.']
    ],
    takeaways: [
      'Activity keeps state and elements, stops effects, and renders hidden parts later.',
      'Hidden parts are still in the page: watch forms, videos and effects without a clean-up.',
      '`useEffectEvent` is for values that an effect reads when something happens.',
      'Ask of every value: should a change restart this effect?',
      'The compiler caches inside components; it does not wrap them in `memo`.',
      'It skips code that breaks a rule, silently, so use the lint rules and a list.',
      'It cannot see objects that change from the inside, and then the page stops updating.',
      'Introduce it folder by folder, and run the tests with and without it.'
    ],
    related: ['choosing-state-management', 'use-transition-deferred', 'react19-forms-actions', 'react-context-rerenders', 'use-hook-suspense'],
    staff: [
      'Print the skipped components in the build, with the reason, and let the number only go down.',
      'Run the tests with and without the compiler: a difference is a broken rule.',
      'Decide for each hidden part whether it may load data in advance.',
      'Say which version you speak about, and read the list of changes for Activity before you update.'
    ],
    sources: [
      ['React 19.2 release notes', 'https://react.dev/blog/2025/10/01/react-19-2'],
      ['React: Activity', 'https://react.dev/reference/react/Activity'],
      ['React: useEffectEvent', 'https://react.dev/reference/react/useEffectEvent'],
      ['React Compiler 1.0', 'https://react.dev/blog/2025/10/07/react-compiler-1'],
      ['React Compiler: Introduction', 'https://react.dev/learn/react-compiler/introduction'],
      ['React Compiler: Incremental adoption', 'https://react.dev/learn/react-compiler/incremental-adoption'],
      ['React: Rules of React', 'https://react.dev/reference/rules'],
      ['React changelog', 'https://github.com/facebook/react/blob/main/CHANGELOG.md']
    ],
    portal: {
      good: [
        '`<Activity mode="hidden">` keeps state and DOM, cleans up effects and updates with low priority. `useEffectEvent` reads the newest props in an effect without being a dependency; call it only from effects.',
        'The compiler caches values inside components, not `memo` around them: in a list, every card still runs. It silently skips rule breakers and cannot see mutated objects, so lint, list skips, roll out by folder.'
      ],
      code: { lang: 'jsx', tags: ['react', 'activity', 'useEffectEvent', 'react compiler'], src: "const onAlarm = useEffectEvent(d => { if (!muted) beep(d); });   // newest muted\nuseEffect(() => connectSensor(cellar, d => onAlarm(d)), [cellar]);\n\n<Activity mode={tab === 'note' ? 'visible' : 'hidden'}>\n  <Note />                                                       {/* text stays, effects stop */}\n</Activity>" }
    }
  });
})();
