(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const X = i => 12 + i * 177, C = i => X(i) + 82;
  // One stepper frame: the calls of this render above, the row of slots below.
  // calls: [label, colour, slot it reads or null, kind of arrow]; slots: [value, colour] or null.
  const fr = (time, calls, slots, note, k = 'd-dim') => `${T(12, 22, time, 'd-bold')}
    ${calls.map((c, i) => c ? `${B(X(i), 36, 165, 44, c[1], [c[0], M])}${c[2] == null ? '' : A(c[2] === i ? `M${C(i)} 80 V122` : `M${C(i)} 80 L${C(c[2]) + 14} 122`, c[3] || '')}` : '').join('')}
    ${slots.map((s, i) => s ? B(X(i), 130, 165, 56, s[1], ['slot ' + (i + 1), S], [s[0], M]) : `<rect class="f-none d-dash" x="${X(i)}" y="130" width="165" height="56" rx="8"/>`).join('')}
    ${T(360, 216, note, k + ' d-mid')}`;
  const G = 'f-green', N = 'f-grey', R = 'f-red', O = 'f-orange', U = 'f-blue';

  registerGuide('rules-of-hooks', {
    schema: 2,
    id: 'rules-of-hooks', track: 'react', order: 11, level: 'Medium',
    title: 'What are the rules of hooks, and why?',
    concepts: ['react', 'hooks', 'internals', 'fiber'],
    verified: '2026-12-24',
    goal: 'On the sign-up page of a karaoke night, a guest unticks the box "Duet", and the whole page turns white. One `useState` stands inside an `if`. By the end of this guide you will know both rules of hooks, you will be able to draw why React needs them, read the messages React gives when they are broken, repair a hook in a condition, in a loop, after an early return and in an event handler, and say why `use` is allowed where all the others are not.',
    question: ['What are the rules of hooks, and why?'],
    ask: [
      'What are the **two rules** of hooks?',
      '**Why** may a hook not stand inside an `if`, in a loop or after an early `return`?',
      'What exactly happens when somebody does it anyway, and how do you **repair** each case?',
      'Why may **`use`** be called in conditions, and what does the name `use…` of a custom hook have to do with all this?'
    ],
    plain: 'Some functions of React may only be called in certain places. Which places are these, what goes wrong elsewhere, and what do you write instead?',
    expects: [
      'That you state both rules in **one sentence each**.',
      'That you explain the reason: React finds the state of a hook by its **position** in the order of calls.',
      'That you know that a broken rule does **not always** give an error.',
      'That you have a repair for every case, above all **a component of its own**.',
      'That you let the **ESLint plugin** watch over it, and know why it depends on names.'
    ],
    words: [
      ['Hook', 'A function of React whose name starts with `use`, such as `useState`. It connects a component to something that React keeps.'],
      ['Render', 'React calls your component function to find out what the page should look like.'],
      ['Top level', 'The outermost lines of a function: not inside an `if`, a loop, or another function.'],
      ['Slot', 'In this guide: one place in the list in which React keeps what a hook has stored.'],
      ['Call order', 'Which hook is called first, second, third in one render.'],
      ['Fiber', 'The object that React keeps for each component on the page. The list of slots hangs on it.'],
      ['Early return', 'A `return` in the middle of a function, for example while something is loading.'],
      ['Event handler', 'A function that runs when somebody clicks or types. It runs after the render, not during it.'],
      ['Custom hook', 'A function of your own whose name starts with `use` and that calls other hooks.'],
      ['Context', 'A value that a component further up provides for everything inside it.'],
      ['Promise', 'An object for a result that will come later.'],
      ['Error boundary', 'A component that shows something else when a component inside it throws an error.'],
      ['Linter', 'A program that reads the code and reports mistakes without running it. ESLint is the usual one.'],
      ['React Compiler', 'A tool that rewrites components during the build, so that they remember results by themselves.']
    ],
    prereqs: [['usestate-vs-useref', 'what a hook keeps between two renders'], ['useeffect-deps-cleanup', 'when an effect runs'], ['custom-hooks-debounce-fetch', 'how to write a hook of your own']],
    analogy: {
      title: 'the cloakroom without numbers',
      paras: [
        'In the karaoke bar there is a cloakroom: a row of coat hooks on the wall, without numbers and without names. Four friends always come together: Mira, Dan, Jo and Lea. They hang up their coats in this order, and later they fetch them in the **same order**: the first person takes the first coat, the second person the second. Nobody needs a ticket.',
        'One evening Jo stays in the bar when the others fetch their coats. Lea is now the third in the queue, so she gets the third coat. It is Jo\'s. Her own coat is left hanging on the fourth hook. So Jo should join the queue even when Jo **needs nothing**. This is the first rule of hooks: call all of them, always, and decide afterwards what you need.'
      ]
    },
    figures: [
      {
        id: 'shift', viewBox: '0 0 720 290', title: 'One call is missing, and the next one takes its place',
        desc: 'In the middle a row of four slots: Mira, true, Jo, Night Bus. Above it the first render with four calls: name, duet, partner, song. Each points straight down to its slot. Below it a later render, in which the call for partner is skipped. Name and duet point to their slots, but song is now the third call and points to slot 3, where Jo is stored. Slot 4 is not read by anybody.',
        caption: 'React does not know that the third call is called `song`. It only knows that it is the **third**.',
        svg: `${T(12, 22, 'first render, duet ticked', 'd-dim')}${['name', 'duet', 'partner', 'song'].map((n, i) => B(X(i), 32, 165, 40, U, [n, M]) + A(`M${C(i)} 72 V108`, '-good')).join('')}
          ${["'Mira'", 'true', "'Jo'", "'Night Bus'"].map((v, i) => B(X(i), 116, 165, 54, [N, N, R, O][i], ['slot ' + (i + 1), S], [v, M])).join('')}
          ${B(X(0), 214, 165, 40, U, ['name', M])}${A(`M${C(0)} 214 V178`, '-good')}${B(X(1), 214, 165, 40, U, ['duet', M])}${A(`M${C(1)} 214 V178`, '-good')}<rect class="f-none d-dash" x="${X(2)}" y="214" width="165" height="40" rx="8"/>${T(C(2), 239, 'skipped', 'd-faint d-mid')}${B(X(3), 214, 165, 40, R, ['song', M])}${A(`M${C(3)} 214 L${C(2) + 20} 178`, '-bad')}
          ${T(12, 280, 'a later render, duet unticked', 'd-dim')}${T(708, 280, "song is now 'Jo'", 'd-bad d-end')}`
      },
      {
        id: 'places', viewBox: '0 0 720 300', title: 'Five lines in the same component',
        desc: 'Five rows. A useState at the top level is green: every render passes here. The other four are red. A useState in an if runs only in some renders. A useState in a loop runs a different number of times. Everything after an early return may be missing. A useContext in the handler send runs after the render and not during it.',
        caption: 'Ask of each line: does **every render** pass here, **exactly once**?',
        svg: `${[["const [name] = useState(saved.name)", 'every render passes here, once', G], ["if (duet) { useState(saved.partner) }", 'only in some renders', R], ['for (…) { useState(false) }', 'a different number of times', R], ['if (!evening) return …', 'hooks below it are missing at first', R], ['send() { useContext(NotifyContext) }', 'runs after the render, not in it', R]].map(([a, b, k], i) => `${B(12, 10 + i * 57, 340, 44, k, [a, M])}${A(`M352 ${32 + i * 57} H394`, i ? '-bad' : '-good')}${T(410, 37 + i * 57, b, i ? 'd-bad' : 'd-good')}`).join('')}`
      },
      {
        id: 'row', viewBox: '0 0 720 250', title: 'What React sees, and what only you see',
        desc: 'Above, four lines of code with the variables name, duet, partner and song. They are marked as names that only your code knows. An arrow leads from each to one slot below. The four slots are connected from left to right, and the first one hangs on the fiber of SignUp. A slot has a value and a pointer to the next slot, but no name.',
        caption: 'A slot has a **value** and a pointer to the **next** slot. A name is not among them.',
        svg: `${T(360, 20, 'your code: the names exist only here', 'd-dim d-mid')}${['name', 'duet', 'partner', 'song'].map((n, i) => B(X(i), 32, 165, 40, U, [`const [${n}]`, M]) + A(`M${C(i)} 72 V112`)).join('')}
          ${["'Mira'", 'true', "'Jo'", "'Night Bus'"].map((v, i) => B(X(i) + 8, 120, 138, 56, G, ['slot ' + (i + 1), S], [v, M]) + (i < 3 ? A(`M${X(i) + 146} 148 H${X(i + 1) + 1}`) : '')).join('')}
          ${B(12, 208, 200, 36, 'f-purple', ['fiber of SignUp', 'd-text'])}${A('M94 208 V184')}${T(232, 231, 'React holds the first slot and follows the pointers', 'd-dim')}`
      },
      {
        id: 'repairs', viewBox: '0 0 720 292', title: 'Four mistakes, four repairs',
        desc: 'Four rows, each with a mistake on the left and the repair on the right. In a condition: call the hook always, and put the condition behind it or inside it. In a loop: a component of its own for each row. After an early return: move the hook up, or put the rest into a component of its own. In an event handler: call the hook at the top and use its result in the handler.',
        caption: 'Two ideas are enough: **always call it**, or give it a **component of its own**.',
        svg: `${[['in a condition', 'call it always', 'the condition comes afterwards, or stands inside'], ['in a loop', 'one component for each row', 'GuestRow has its own state'], ['after an early return', 'move it up, or split the component', 'SignUp waits, SignUpForm has the hooks'], ['in an event handler', 'call it at the top', 'the handler uses the result']].map(([q, a, b], i) => `${B(12, 12 + i * 70, 220, 54, R, q)}${A(`M232 ${39 + i * 70} H292`, '-good')}${B(300, 12 + i * 70, 408, 54, G, [a, 'd-bold'], [b, S])}`).join('')}`
      },
      {
        id: 'flat', viewBox: '0 0 720 276', title: 'A custom hook has no list of its own',
        desc: 'On the left the component SignUpForm with four useState calls and a call of the custom hook useDraft, which contains one useEffect. On the right the list of this component with five slots in a row: name, duet, partner, song, and the effect from useDraft. Below, two components GuestRow, each with a list of its own with one slot.',
        caption: 'React does not notice `useDraft` at all. Its hooks simply stand in the list of the component that **calls** it.',
        svg: `${B(12, 30, 250, 150, N)}${T(28, 54, 'SignUpForm', 'd-bold')}${B(28, 66, 218, 36, U, ['4 × useState', M])}${B(28, 112, 218, 56, 'f-purple')}${T(40, 134, 'useDraft(…)', M)}${T(40, 156, 'useEffect', 'd-mono d-dim')}
          ${T(486, 22, 'one list, five slots', 'd-dim d-mid')}${A('M262 84 H296', '-good')}${['name', 'duet', 'partner', 'song', 'effect'].map((n, i) => B(304 + i * 82, 58, 74, 54, i === 4 ? 'f-purple' : G, [String(i + 1), S], [n, 'd-mono d-small'])).join('')}${T(669, 136, 'from useDraft', 'd-dim d-small d-mid')}
          ${[0, 1].map(i => `${B(12 + i * 354, 208, 160, 46, N, ['GuestRow ' + (i + 1), 'd-bold'])}${A(`M${172 + i * 354} 231 H${206 + i * 354}`, '-good')}${B(214 + i * 354, 208, 126, 46, G, ['1', S], ['open', 'd-mono d-small'])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 230', title: 'Mira unticks the box "Duet"',
      desc: 'Seven frames. Above are the calls of the present render, below the row of slots. In the first render four calls create four slots. In the next one, four calls read them in the same order. Then the box is unticked, and the call for partner is skipped. The call for song reads slot 3 and gets Jo. At the end slot 4 has not been read, and React throws an error. In the repaired version all four calls are made, although partner is not needed.',
      svg: `<g class="step-frame" data-caption="Step 1: Mira opens her sign-up from yesterday, a duet with Jo. The first render begins. The first hook is called, there is no slot yet, so React creates slot 1.">${fr('first render', [['name', U, 0, '-good'], null, null, null], [["'Mira'", G], null, null, null], 'first time: each call creates a slot')}</g>
        <g class="step-frame" data-caption="Step 2: duet is true, so the hook inside the if is called as well. Four calls, four slots.">${fr('first render', [['name', U, 0, '-good'], ['duet', U, 1, '-good'], ['partner', U, 2, '-good'], ['song', U, 3, '-good']], [["'Mira'", G], ['true', G], ["'Jo'", G], ["'Night Bus'", G]], 'four calls, four slots')}</g>
        <g class="step-frame" data-caption="Step 3: the page renders again, for example because Mira corrects a letter. React starts at slot 1 and goes one slot further with each call. Everything fits, so a quick test finds nothing.">${fr('second render, duet still ticked', [['name', U, 0, '-good'], ['duet', U, 1, '-good'], ['partner', U, 2, '-good'], ['song', U, 3, '-good']], [["'Mira'", N], ['true', N], ["'Jo'", N], ["'Night Bus'", N]], 'same calls, same order: nothing can go wrong', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: Mira unticks the box. Slot 2 now holds false, and React renders again. The first two calls read the right slots.">${fr('third render, duet unticked', [['name', U, 0, '-good'], ['duet', U, 1, '-good'], null, null], [["'Mira'", N], ['false', 'f-yellow'], ["'Jo'", N], ["'Night Bus'", N]], 'so far, so good')}</g>
        <g class="step-frame" data-caption="Step 5: the if is not entered, so the call for partner is missing. The next call is the one for song. For React it is the third call, and so it gets the content of slot 3.">${fr('third render, duet unticked', [['name', U, 0, '-good'], ['duet', U, 1, '-good'], ['skipped', 'f-none', null], ['song', R, 2, '-bad']], [["'Mira'", N], ['false', N], ["'Jo'", R], ["'Night Bus'", N]], "song = 'Jo'", 'd-mono d-bad')}</g>
        <g class="step-frame" data-caption="Step 6: the function ends, and slot 4 has not been read. React notices this and throws an error: Rendered fewer hooks than expected. Without an error boundary the whole page is removed.">${fr('third render, at the end', [['name', U, null], ['duet', U, null], ['skipped', 'f-none', null], ['song', R, null]], [["'Mira'", N], ['false', N], ["'Jo'", N], ['left over', R]], 'Rendered fewer hooks than expected.', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: the repaired version. All four hooks are always called. The value of partner is not used while the box is unticked. If Mira ticks it again, Jo is still there.">${fr('repaired, duet unticked', [['name', U, 0, '-good'], ['duet', U, 1, '-good'], ['partner', U, 2, '-good'], ['song', U, 3, '-good']], [["'Mira'", G], ['false', G], ["'Jo'", G], ["'Night Bus'", G]], 'the condition only decides what is shown', 'd-good')}</g>`
    }],
    bigPicture: [
      'A component is a normal function. When it has finished, its variables are gone. And yet `useState` still knows the song that Mira typed. So React must keep it somewhere, and find it again.',
      { figure: 'shift' },
      'React has decided on the simplest way: it counts. The first hook call of a render belongs to the first slot, the second call to the second. This works only if the calls are **the same in every render**, and both rules protect this one assumption.'
    ],
    stepsIntro: ['The page is `karaoke.example/friday`. It has a form with a name, a box "Duet", a partner and a song, and a list of the 12 guests who have already signed up. All messages in this guide were produced with React 19.3.1.'],
    steps: [
      {
        title: 'say the two rules',
        body: [
          'Rule one: **call hooks only at the top level**. Not in conditions, not in loops, not after an early return, not in nested functions, and not in `try`, `catch` or `finally`.',
          'Rule two: **call hooks only from React functions**. This means a component or a custom hook.',
          { figure: 'places' },
          'There are hidden forms too. `duet && useState(\'\')` is a condition, and so is `duet ? useSong() : null`. A callback for `map` is a nested function. So is a function that you give to `useMemo` or `useEffect`.'
        ]
      },
      {
        title: 'understand how React finds the state',
        body: [
          { figure: 'row' },
          'For each component on the page, React keeps an object, the fiber. The list of slots hangs on it. In the first render every hook call adds a slot at the end. In every later render React starts again at the front.',
          '`useState`, `useReducer`, `useRef`, `useMemo` and `useEffect` all have a slot in this list. `useContext` has none, because it stores nothing. It only reads a value from above.',
          'Your variable names never reach React. In `const [song, setSong] = useState(\'\')`, the name `song` is given to the result **after** the call has come back.'
        ]
      },
      {
        title: 'watch a condition break it',
        body: [
          { stepper: 'walk' },
          'Note where the damage appears. The mistake is in the line for `partner`, but the wrong value arrives in `song`. All hooks **behind** the missing one are affected.',
          'The other way round is just as bad. If the box is unticked at first and Mira ticks it, there is one call too many, and React has no slot for the last one.'
        ]
      },
      {
        title: 'read what React tells you',
        body: [
          'In development you get readable messages. In production there are only numbers, and these are what stands in your error log.',
          { table: { title: 'What React 19.3.1 does', head: ['What happens', 'Message', 'In production'], rows: [['A call is missing at the end', 'Rendered fewer hooks than expected. This may be caused by an accidental early return statement.', 'error 300'], ['There is one call too many', 'Rendered more hooks than during the previous render.', 'error 310'], ['`useState` finds the slot of a `useRef`', 'Should have a queue. You are likely calling Hooks conditionally, which is not allowed.', 'error 311'], ['A hook in a handler or in an effect', 'Invalid hook call. Hooks can only be called inside of the body of a function component.', 'error 321'], ['A `useState` in the `if` and another one in the `else`', 'none', 'none']], note: 'In development there is also a warning "React has detected a change in the order of Hooks called by SignUp", with a table of both renders. It appears when another kind of hook stands in a place, or when one is added. If the last calls are simply missing, only the error comes.' } },
          'The last row is the dangerous one. Suppose there is a `useState` for the partner in the `if` and one for a note to the host in the `else`. Number and kind of the calls stay the same, so React sees nothing wrong. After the click, the note to the host says "Jo".',
          'There is a second quiet case. If the early return stands above the **first** hook, a render without any hooks is possible. Then there is no error, but React starts with a new list afterwards. Whenever the guests are loaded again, everything that was typed is gone.'
        ]
      },
      {
        title: 'repair each case',
        body: [
          { figure: 'repairs' },
          { h3: 'In a condition' },
          'Call the hook always, and use the condition later. For an effect, write the condition as its first line: `if (!enabled) return;`.',
          { h3: 'In a loop' },
          'Each of the 12 guests should have a button that shows the song. If `useState(false)` stands in the loop, there are 12 calls. Then a 13th guest signs up, and the page of everybody who is looking at the list breaks. So render a component `GuestRow` for each guest. Every `GuestRow` has a list of its own, and the number of rows no longer matters.',
          { h3: 'After an early return' },
          'Either move all hooks above the `return`, or split: `SignUp` waits for the data, and `SignUpForm` has the hooks. I like the second way better, because inside the form the data always exist.',
          { h3: 'In an event handler' },
          'The handler wants to show a message through a context. Then call `useContext` at the top and use the **result** in the handler.'
        ]
      },
      {
        title: 'know the exception: use',
        body: [
          'React 19 has `use`. You give it a promise or a context, and it returns the value. The documentation says that, despite its name, it is **not** a hook. It may stand in conditions and loops, and also after an early return.',
          { table: { title: '`useContext` and `use` side by side', head: ['Place', '`useContext(Stage)`', '`use(Stage)`'], rows: [['Top level', 'Yes', 'Yes'], ['In `if`, in a loop, after a return', 'No', 'Yes'], ['In `try` and `catch`', 'No', 'No'], ['In an event handler', 'No', 'No'], ['Outside of a component or hook', 'No', 'No']], note: 'With a promise, `use` lets the component wait, and the nearest `Suspense` shows its fallback.' } },
          'Why does this work? `use` has no slot in our list. For a context it needs none, because the value comes from above. For a promise, React remembers the result with the promise itself.',
          'The `try` is forbidden because `use` interrupts the component by **throwing** something. A `catch` around it would catch exactly that. The caught text even says so: "Suspense Exception: This is not a real error!" Use an error boundary instead.'
        ]
      },
      {
        title: 'give the right names, and let the plugin watch',
        body: [
          { figure: 'flat' },
          'The hooks inside a custom hook land in the list of the component that calls it. So everybody who calls it has to follow the same rules. That is what the name is for: `use` at the front means "somebody in here needs a fixed place in the order".',
          'React itself does not check the name. The **linter** does. `eslint-plugin-react-hooks` cannot look into every file, so it goes by names. If a function is called `getDraft` and contains a `useState`, the plugin complains there. But a call of `getDraft` in a condition somewhere else is not reported. The other way round, do not call a function `useFormat` if it contains no hook.',
          { callout: { kind: 'version', paras: ['The plugin is now at version 7.1.1, from April 2026. Its preset `recommended` switches on 16 rules. Two are the classic ones, `rules-of-hooks` and `exhaustive-deps`. The other 14 come from React Compiler, among them `purity`, `refs`, `immutability` and `set-state-in-effect`. They work without the compiler too.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'For a review' },
      { ordered: ['Go to the first `return` of the component. Does a hook stand below it?', 'Look for `use` behind `if`, `&&`, `?`, `for` and `map`.', 'Look into the handlers and into the functions passed to `useMemo` and `useEffect`.', 'Does every function that calls hooks start with `use` or with a capital letter?', 'Is there a comment that switches off `rules-of-hooks`? Ask why.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: why React chose the order of calls, why a green page proves nothing, how to bring the new rules into an old app, and how to design hooks so that nobody wants to break the rule.',
    staffPoints: [
      { title: 'Order was chosen so that hooks can be combined', body: [
        'The obvious alternative is a name for each piece of state, such as `useState(\'text\', \'\')`. But then you install two custom hooks from two authors, and both use the name `text`. They would overwrite each other, and you could not see why.',
        { callout: { kind: 'staff', paras: ['With the order there is no such collision. You can call the same custom hook twice in one component, and each call gets its own slots. The price is a rule that a linter can check, and I think that is a good bargain.'] } }
      ] },
      { title: 'A page that runs proves nothing', body: [
        'A hook in a condition works as long as the condition does not change while the component is on the page. A test that opens the page once is green.',
        'And two of the cases in step 4 do not even give an error. The linter sees the mistake in the text, whatever the data are. That is why `rules-of-hooks` belongs in the CI as an **error**, and not as a warning that scrolls past.'
      ] },
      { title: 'Bring the new rules in without a big stop', body: [
        'If an old app moves to version 7 of the plugin, the 14 rules of the compiler may report hundreds of places. Switching the plugin off would also lose the two classic rules.',
        { callout: { kind: 'staff', paras: ['ESLint can write down the present violations with `--suppress-all`, so that only **new** ones fail. Then you work off the list bit by bit. The compiler gives you the order: it skips components that break a rule, so a slow page that is being skipped comes first.'] } }
      ] },
      { title: 'Design hooks that can be switched off', body: [
        'People write `duet && usePartner(id)` because they want to say "not now". So give a hook that loads or listens a parameter for it: `useDraft(draft, enabled)`. Well-known libraries do the same. TanStack Query has the option `enabled`, and SWR does not load if the key is `null`. The condition is then only data.'
      ] }
    ],
    walks: [
      { label: 'sign-up.jsx: before, four broken places', lang: 'jsx',
        code: `// sign-up.jsx: before, a rule is broken in four places
import { useContext, useState } from 'react';
import { NotifyContext } from './notify.js';

export function SignUp({ evening, saved }) {
  const [name, setName] = useState(saved.name);
  if (!evening) return <p>Loading the list…</p>;

  const [duet, setDuet] = useState(saved.duet);
  let partner = '';
  if (duet) {
    [partner] = useState(saved.partner);
  }
  const [song, setSong] = useState(saved.song);

  const rows = [];
  for (const guest of evening.guests) {
    const [open, setOpen] = useState(false);
    rows.push(<li key={guest.id}>{guest.name} {open && guest.song}</li>);
  }

  function send() {
    const notify = useContext(NotifyContext);
    notify(name + ' will sing ' + song);
  }
  return <form onSubmit={send}>{/* the fields */}<ul>{rows}</ul></form>;
}`,
        notes: [
          'The first problem shows at once. While the list is loading, there is one hook call, and afterwards there are many: "Rendered more hooks than during the previous render."',
          'The `if (duet)` is the case from the stepper. It fails when somebody clicks the box.',
          'The loop makes one call for each guest. It fails when the 13th guest signs up.',
          'The handler `send` runs after the render. `useContext` then throws "Invalid hook call". The plugin reports **five** lines here, because the early return affects the `useState` for `duet` and the one for `song` as well.'
        ] },
      { label: 'sign-up.jsx: after, three components', lang: 'jsx',
        code: `// sign-up.jsx: after, every hook at the top of its component
import { useContext, useState } from 'react';
import { NotifyContext } from './notify.js';

export function SignUp({ evening, saved }) {
  if (!evening) return <p>Loading the list…</p>;
  return <SignUpForm evening={evening} saved={saved} />;
}

function SignUpForm({ evening, saved }) {
  const notify = useContext(NotifyContext);
  const [name, setName] = useState(saved.name);
  const [duet, setDuet] = useState(saved.duet);
  const [partner, setPartner] = useState(saved.partner);
  const [song, setSong] = useState(saved.song);

  function send(event) {
    event.preventDefault();
    notify(\`\${duet ? \`\${name} and \${partner}\` : name} will sing \${song}\`);
  }

  return (
    <form onSubmit={send}>
      <label>Name <input value={name} onChange={e => setName(e.target.value)} /></label>
      <label><input type="checkbox" checked={duet} onChange={e => setDuet(e.target.checked)} /> Duet</label>
      {duet && <label>Partner <input value={partner} onChange={e => setPartner(e.target.value)} /></label>}
      <label>Song <input value={song} onChange={e => setSong(e.target.value)} /></label>
      <button>Sign up</button>
      <ul>{evening.guests.map(guest => <GuestRow key={guest.id} guest={guest} />)}</ul>
    </form>
  );
}

function GuestRow({ guest }) {
  const [open, setOpen] = useState(false);
  return <li><button type="button" onClick={() => setOpen(!open)}>{guest.name}</button> {open && guest.song}</li>;
}`,
        notes: [
          '`SignUp` has no hooks at all, so its early return is harmless. It only decides **which component** is shown.',
          'In `SignUpForm` all five hooks stand in one block. The condition is further down, in the JSX: it hides the field, and not the hook.',
          '`GuestRow` is rendered in a loop. That is fine, because the loop contains a **component** and not a hook.',
          '`notify` was fetched during the render. The handler only uses the finished function.'
        ] },
      { label: 'tiny-react.js: the mechanism in a few lines, to run with Node', lang: 'js',
        code: `// tiny-react.js: how React finds the right state
let slots = [];
let next = 0;
let firstRender = true;

function useState(start) {
  if (firstRender) slots.push(start);
  else if (next >= slots.length) throw new Error('more hooks than last time');
  const mine = next++;
  return [slots[mine], value => { slots[mine] = value; }];
}

function render(Component) {
  next = 0;
  const result = Component();
  if (next < slots.length) throw new Error('fewer hooks than expected');
  firstRender = false;
  return result;
}

function SignUp() {
  const [name] = useState('Mira');
  const [duet, setDuet] = useState(true);
  let partner = 'nobody';
  if (duet) [partner] = useState('Jo');
  const [song] = useState('Night Bus');
  console.log({ name, duet, partner, song });
  return { setDuet };
}

render(SignUp).setDuet(false);
render(SignUp);`,
        notes: [
          'The heart is `next++`. It is the only thing that connects a call with its slot. `render` puts it back to 0 each time.',
          'The second render prints `duet: false, partner: \'nobody\', song: \'Jo\'`, and then the error comes. So for a moment the wrong value really exists.',
          'React does the same with a chain of objects instead of an array, one chain for each component.',
          'In an interview, write these lines. They are the best answer to "why?".'
        ] },
      { label: 'use-draft.js and eslint.config.js: a hook with a switch, and the watchman', lang: 'js',
        code: `// use-draft.js: the condition stands inside the hook
import { useEffect } from 'react';

export function useDraft(draft, enabled) {
  const text = JSON.stringify(draft);
  useEffect(() => {
    if (!enabled) return;
    localStorage.setItem('karaoke-draft', text);
  }, [text, enabled]);
}

// eslint.config.js: the plugin checks every file
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } }
  },
  reactHooks.configs.flat.recommended
]);`,
        notes: [
          '`useEffect` is called in every render. Whether it **does** anything is decided inside. So `useDraft(draft, wantsDraft)` can stand at the top without any `if` around it.',
          'The name begins with `use`. Only because of this does the plugin report `if (wantsDraft) useDraft(…)`.',
          '`text` is a string. An object would be new in each render, and the effect would run every time.',
          'The second file is all you need for ESLint 9 or 10. The "before" version gets its five errors, and the "after" version none.'
        ] }
    ],
    demos: [
      {
        title: 'The row of slots at the karaoke night',
        intro: 'A tiny version of `useState` works here, with a real counter. Untick "Duet" and watch which call reads which slot.',
        markup: `<div class="demo-controls"><label>Code <select class="hk-kind"><option value="if">useState for the partner inside if</option><option value="twin">one useState in if, one in else</option><option value="top">all useState calls at the top</option></select></label><label><input type="checkbox" class="hk-duet" checked> Duet</label><button type="button" class="hk-reload">Reload the page</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Slot</th><th scope="col">Stored</th><th scope="col">Read in this render by</th></tr></thead><tbody class="hk-rows"></tbody></table><p>The page: <strong class="hk-page"></strong></p></div><p class="demo-readout hk-read" aria-live="polite"></p>`,
        css: '.hk-rows .is-wrong{color:#f87171;font-weight:700}:root[data-theme="light"] .hk-rows .is-wrong{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s); let slots, next, first, readers, renders;
          function useState(start, label) {
            if (first) slots.push({ value: start, owner: label }); else if (next >= slots.length) throw new Error('Rendered more hooks than during the previous render.');
            const mine = next++; readers[mine] = label; return [slots[mine].value, v => { slots[mine].value = v; }];
          }
          function SignUp(kind) {
            const [name] = useState('Mira', 'name'), [duet, setDuet] = useState(true, 'duet'); let partner, note;
            if (kind === 'top') [partner] = useState('Jo', 'partner');
            else if (duet) [partner] = useState('Jo', 'partner');
            else if (kind === 'twin') [note] = useState('', 'note to the host');
            const [song] = useState('Night Bus', 'song');
            return { setDuet, text: name + (duet ? ' and ' + partner : '') + ', song "' + song + '"' + (note === undefined ? '' : ', note to the host "' + note + '"'), note };
          }
          let out;
          function render() {
            next = 0; readers = []; renders++; let error = '';
            try { out = SignUp($('.hk-kind').value); if (next < slots.length) throw new Error('Rendered fewer hooks than expected.'); } catch (e) { error = e.message; }
            first = false; const wrong = slots.findIndex((s, i) => readers[i] && readers[i] !== s.owner);
            G.put($('.hk-rows'), slots.map((s, i) => G.el('tr', {}, G.el('th', { scope: 'row' }, String(i + 1)), G.el('td', {}, String(s.value) + ' (created by ' + s.owner + ')'), G.el('td', { class: !readers[i] || i === wrong ? 'is-wrong' : null }, readers[i] || 'nobody'))));
            G.put($('.hk-page'), error ? '(empty)' : out.text); $('.hk-duet').disabled = !!error;
            G.put($('.hk-read'), error ? error + ' Before that, ' + readers[wrong] + ' had already received "' + slots[wrong].value + '".' : wrong >= 0 ? 'No error at all. But the note to the host now says "' + out.note + '".' : renders === 1 ? 'First render: ' + slots.length + ' calls, ' + slots.length + ' slots.' : 'Every call has found its own slot.');
          }
          function reload() { slots = []; first = true; renders = 0; $('.hk-duet').checked = true; render(); }
          $('.hk-duet').addEventListener('change', e => { out.setDuet(e.target.checked); render(); }); $('.hk-reload').addEventListener('click', reload); $('.hk-kind').addEventListener('change', reload);
          reload();
        },
        read: 'The first version fails loudly, and the second one quietly. In the second there are always four calls of the same kind, so React cannot notice the mix-up.'
      },
      {
        title: 'What would React say?',
        intro: 'A component has three lines. Choose what each line calls in two renders. You see the message of the development version, and where each value comes from.',
        markup: `<div class="demo-controls"><label>Example <select class="cp-case"><option value="0">the last call is missing</option><option value="1">one call too many</option><option value="2">two kinds change places</option><option value="3">useContext in a condition</option><option value="4">use in a condition</option><option value="5">return above the first hook</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Line</th><th scope="col">First render</th><th scope="col">Second render</th><th scope="col">Value in the second render</th></tr></thead><tbody class="cp-rows"></tbody></table><p>In the console: <strong class="cp-warn"></strong></p><p>Error: <strong class="cp-error"></strong></p></div><p class="demo-readout cp-read" aria-live="polite"></p>`,
        css: '.cp-rows .is-wrong{color:#f87171;font-weight:700}:root[data-theme="light"] .cp-rows .is-wrong{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), KINDS = [['useState', 'useState'], ['useRef', 'useRef'], ['useContext', 'useContext'], ['use', 'use(context)'], ['none', 'no call']];
          const CASES = ['useState,useState,useState>useState,useState,none', 'useState,useState,none>useState,useState,useState', 'useState,useRef,none>useRef,useState,none', 'useState,useContext,useState>useState,none,useState', 'useState,use,useState>useState,none,useState', 'none,none,none>useState,useState,none'];
          const TEXT = { fewer: 'Rendered fewer hooks than expected.', more: 'Rendered more hooks than during the previous render.', queue: 'Should have a queue. You are likely calling Hooks conditionally, which is not allowed.' };
          function sim(a, b) {
            const list = a.map((k, i) => [k, i]).filter(([k]) => k === 'useState' || k === 'useRef'), noted = k => k !== 'none' && k !== 'use', A = a.filter(noted), fresh = list.length === 0;
            let warn = false, error = null, at = 0, n = 0; const out = [];
            for (let i = 0; i < b.length; i++) {
              const k = b[i]; if (k === 'none') { out.push('-'); continue; } if (k === 'use') { out.push('stage'); continue; }
              if (A.length && A[n] !== k) warn = true; n++;
              if (k === 'useContext') { out.push('stage'); continue; } if (fresh) { out.push('new ' + i); continue; }
              if (at >= list.length) { error = 'more'; break; }
              const [kind, from] = list[at++]; if (k === 'useState' && kind !== 'useState') { error = 'queue'; break; }
              out.push('old ' + from);
            }
            if (!error && !fresh && at > 0 && at < list.length) error = 'fewer';
            return { warn, error, out: error ? null : out };
          }
          const pick = (render, line) => G.el('select', { 'aria-label': 'Line ' + (line + 1) + ', ' + render + ' render', onchange: show }, KINDS.map(([v, t]) => G.el('option', { value: v }, t)));
          const cells = [0, 1, 2].map(i => ({ a: pick('first', i), b: pick('second', i), v: G.el('td') }));
          G.put($('.cp-rows'), cells.map((c, i) => G.el('tr', {}, G.el('th', { scope: 'row' }, String(i + 1)), G.el('td', {}, c.a), G.el('td', {}, c.b), c.v)));
          function show() {
            const a = cells.map(c => c.a.value), b = cells.map(c => c.b.value), r = sim(a, b); let mixed = false, lost = !r.error && a.some(k => k === 'useState' || k === 'useRef') && !b.some(k => k === 'useState' || k === 'useRef');
            cells.forEach((c, i) => {
              const o = r.out && r.out[i], from = o && o.startsWith('old') ? Number(o.slice(4)) : -1, wrong = from >= 0 && from !== i; if (wrong) mixed = true;
              G.put(c.v, !r.out ? 'none, the page is gone' : o === '-' ? 'none' : o === 'stage' ? 'from the context' : from < 0 ? 'a new one' : 'the one of line ' + (from + 1)); c.v.className = wrong || !r.out ? 'is-wrong' : '';
            });
            G.put($('.cp-warn'), r.warn ? 'React has detected a change in the order of Hooks called by SignUp.' : 'nothing'); G.put($('.cp-error'), r.error ? TEXT[r.error] : 'none');
            G.put($('.cp-read'), r.error ? 'React stops, and the nearest error boundary takes over.' : mixed ? 'A value has gone to the wrong line, and there is no error.' : lost ? 'No error, but all the stored values are thrown away.' : r.warn ? 'The values are right this time, but the rule is broken, and React warns.' : r.out.some(o => o.startsWith('new')) ? 'There was no list yet, so React starts a new one and says nothing.' : 'Everything has found its place, and React is content.');
          }
          function load() { const [a, b] = CASES[Number($('.cp-case').value)].split('>').map(s => s.split(',')); cells.forEach((c, i) => { c.a.value = a[i]; c.b.value = b[i]; }); show(); }
          $('.cp-case').addEventListener('change', load); load();
        },
        read: 'Compare the examples with `useContext` and with `use`. In both the values are right, since neither has a slot. But only `use` is allowed there, and React warns about the other one. The rules of this table were compared with the real React 19.3.1 for all 15,625 combinations.'
      }
    ],
    mistakes: [
      { wrong: 'The condition is almost always true, so the hook may stand in the `if`.', right: 'One single change while the component is on the page is enough. Call it always, or put it into a component of its own.' },
      { wrong: 'If the rule were broken, React would show an error.', right: 'Not if the number and the kind of the calls stay the same. Then values change places quietly. Only the linter finds this reliably.' },
      { wrong: 'React finds my state by the name of the variable.', right: 'It never sees the name. It counts the calls, and the third call gets the third slot.' },
      { wrong: 'I call the hook in the click handler, because I need the value only there.', right: 'Call the hook at the top and use its result in the handler. A handler runs after the render, when there is no list to count in.' },
      { wrong: 'Two components that use the same custom hook share the state.', right: 'They share the code. Each component has its own list, so each has its own state. To share it, use props, a context or a store.' },
      { wrong: '`use` is a hook like all the others, only newer.', right: 'It has no slot, so it may stand in conditions and loops. It may not stand in `try` and `catch`, in handlers, or outside of components.' },
      { wrong: 'The error is gone, so the page is all right now.', right: 'Tick the box on and off, let the list load again, and add a guest. And make sure that `rules-of-hooks` is an error in the CI, so that it does not come back.' }
    ],
    say: [
      'There are two rules. Call hooks only at the top level, so not in conditions, loops, nested functions or after an early return. And call them only from components or from custom hooks.',
      'The reason is how React finds the state. It keeps a list of slots for each component and goes through it by counting. The first call gets the first slot. It never sees variable names. If a call is skipped, all later hooks read the wrong slot. Mostly React then throws "Rendered fewer hooks than expected", but if the number and kind happen to match, the values are swapped without any message.',
      'I have two repairs. Either I call the hook always and put the condition after it or inside it, or I make a component of its own. For a loop it is always the second: one row component for each item, because every component has its own list.',
      'The exception is `use` in React 19. It reads a promise or a context, has no slot in the list, and may stand in conditions and loops, but not in try and catch. And I let eslint-plugin-react-hooks check all this in the CI. It goes by the name, so every custom hook has to start with use.'
    ],
    follow: [
      ['Why did React not simply use names or keys for state?', 'Because of custom hooks. Two hooks from two authors could choose the same name, and they would overwrite each other without a message. With the order, every call has its own place automatically. The price is the rule about the top level, and that can be checked by a tool.'],
      ['The condition is a setting that never changes while the page is open. Is the hook in the `if` all right then?', 'It would run, since the order is the same in every render. I still would not do it. The linter cannot know that the value is fixed, React Compiler skips such a component, and one day somebody will make the setting changeable. Two components, one for each setting, are always right.'],
      ['Why is it allowed to render a component in a condition, but not to call a hook there?', 'Because React knows a component by its place in the tree and by its key, and not by counting calls. If it is missing, React removes it together with its own list. The lists of the others do not change. That is why "make it a component" solves almost every case. The trade-off is that the state is lost when the component goes.'],
      ['What happens if I call a component like a function, `GuestRow({ guest })`, instead of `<GuestRow />`?', 'Then it is no component for React. Its hooks land in the list of the component that calls it. In a loop over the guests this is the same as `useState` in the loop: when the number changes, I get "Rendered more hooks than during the previous render". In JSX, React itself makes the call and creates a list for each row.'],
      ['Somebody reports "Invalid hook call", but the code looks correct. What do you check?', 'The message itself names three reasons: versions of React and React DOM that do not match, a broken rule, or two copies of React in the app. If the rule is kept, I run `npm ls react`. Two copies often come from a library that has React as its own dependency. The repair is a peer dependency in the library.']
    ],
    quiz: [
      ['`const text = duet && useState(\'\');` Is this a broken rule, although there is no `if`?', 'Yes. The part behind `&&` is only executed if `duet` is true, so it is a condition. The same is true for `? :`, `||` and `??`.'],
      ['A component has the hooks A, B, C, D. B is skipped in one render. Which hooks get a wrong slot?', 'C and D would. C reads the slot of B, and D the one of C. A is in front of the gap and stays right. One slot is left over, and React throws the error.'],
      ['The list shows 12 guests, and `useState` stands in the loop. The 13th guest signs up. What does the page of the other visitors do?', 'It breaks with "Rendered more hooks than during the previous render". Nobody has clicked anything, only the data have changed. A component `GuestRow` prevents it.'],
      ['`if (!evening) return null;` stands above all hooks of the component. No error appears. Is all well?', 'No. While nothing is loaded, no hook is called, and React starts a new list afterwards. If `evening` is empty once more later, everything that was typed is lost. And the linter reports it.'],
      ['`if (evening) { const stage = use(StageContext); }` Is this allowed?', 'Yes. `use` has no slot, so nothing is moved. With `useContext` the same line would be a broken rule.'],
      ['The linter reports a `useState` in the function `loadSongs`. What are the two possible repairs?', 'If the function really needs state, rename it to `useSongs` and call it only at the top level. If it should also be called from a handler, take the hook out and pass the value in as a parameter.'],
      ['Three `GuestRow` components call `useState(false)`. One is opened. Do the others open too?', 'No. Each one has its own fiber and its own list with one slot.']
    ],
    takeaways: [
      'Call hooks only at the top level, and only from components and custom hooks.',
      'React finds the state of a hook by counting the calls, not by a name.',
      'A skipped call moves all hooks behind it to the wrong slot.',
      'React often throws an error then, but not if the number and the kind of calls stay the same.',
      'Put the condition behind the hook or inside it, and never around it.',
      'In a loop, render one component for each row, since every component has a list of its own.',
      '`use` has no slot, so it may stand in conditions and loops, but not in `try` and `catch`.',
      'The name `use…` is what the linter goes by, and the linter belongs in the CI.'
    ],
    related: ['custom-hooks-debounce-fetch', 'usestate-vs-useref', 'virtual-dom-reconciliation-keys', 'error-boundaries-suspense', 'stale-closure-countdown'],
    staff: [
      'Explain the choice: order lets custom hooks be combined without collisions of names, and the price can be checked by a tool.',
      'Make `rules-of-hooks` an error in the CI, because two of the cases give no message at runtime.',
      'Bring in the 14 compiler rules of plugin version 7 with a list of present violations, so that only new ones fail.',
      'Give hooks that load or listen a switch such as `enabled`, so that nobody has to put them in a condition.'
    ],
    sources: [
      ['React Docs: Rules of Hooks', 'https://react.dev/reference/rules/rules-of-hooks'],
      ['React Docs: use', 'https://react.dev/reference/react/use'],
      ['React Docs: eslint-plugin-react-hooks', 'https://react.dev/reference/eslint-plugin-react-hooks'],
      ['React Docs: Invalid hook call warning', 'https://react.dev/warnings/invalid-hook-call-warning'],
      ['Changelog of eslint-plugin-react-hooks', 'https://github.com/react/react/blob/main/packages/eslint-plugin-react-hooks/CHANGELOG.md'],
      ['ESLint: Bulk suppressions', 'https://eslint.org/docs/latest/use/suppressions']
    ],
    portal: {
      good: [
        'Call hooks at the top level of components and custom hooks only. React finds their state by the order of calls, so a skipped call moves all later hooks to the wrong slot.',
        'Put the condition inside the hook, or make a component of its own. `use` is the exception, because it has no slot. Let `eslint-plugin-react-hooks` check it in the CI.'
      ],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'internals'], src: "// the condition stands inside the hook\nuseEffect(() => {\n  if (!enabled) return;\n  localStorage.setItem('karaoke-draft', text);\n}, [text, enabled]);\n\n// a loop renders components, and each has its own hooks\n{guests.map(guest => <GuestRow key={guest.id} guest={guest} />)}" }
    }
  });
})();
