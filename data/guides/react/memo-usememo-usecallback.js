(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the page, the two props and the list.
  const fr = (page, pc, rows, rc, pick, kc, list, lc) => `${T(105, 26, 'BudgetPage', 'd-dim d-mid')}${T(360, 26, 'props for the list', 'd-dim d-mid')}${T(615, 26, 'TransactionList', 'd-dim d-mid')}${B(15, 42, 180, 116, pc, ...page)}${B(245, 42, 230, 52, rc, ['rows', M], [rows, S])}${B(245, 106, 230, 52, kc, ['onPick', M], [pick, S])}${B(525, 42, 180, 116, lc, ...list)}${A('M195 100 H239')}${A('M475 100 H519')}`;

  registerGuide('memo-usememo-usecallback', {
    schema: 2,
    id: 'memo-usememo-usecallback', track: 'react', order: 8, level: 'Easy',
    title: 'React.memo, useMemo and useCallback: what each one does and when it helps',
    concepts: ['react', 'performance', 'hooks', 'memoization'],
    verified: '2026-12-24',
    goal: 'A budget page shows 5,000 transactions and a small box for notes. Each letter in the box takes a noticeable moment to appear. Someone adds `useCallback` in four places, and nothing gets faster. By the end of this guide you will know what each of the three tools keeps, why one of them alone often does nothing, how a single inline object can undo all the work, when the tools cost more than they save, and what the React Compiler changes.',
    question: ['React.memo, useMemo and useCallback: what each one does and when it helps.'],
    ask: [
      'What is the exact difference between `React.memo`, `useMemo`, and `useCallback`?',
      'Why is wrapping a function in `useCallback` pointless when passed to a **plain un-memoized** child?',
      'When can memoization actually make an app **slower**?',
      'How does the React Compiler change how often you write these manually?'
    ],
    plain: 'React has three tools for reusing something from last time instead of making it again. What does each one reuse, and how do you know whether reusing it is worth the trouble?',
    expects: [
      'That you name what each tool keeps: a **component\'s output**, a **value**, or a **function**.',
      'That you explain why `useCallback` needs a **partner** that compares functions, such as `memo`.',
      'That you know the comparison is **shallow** and uses `Object.is`.',
      'That you **measure first**, and try moving state before you memoise.',
      'That you can say what the **React Compiler** takes over and what it does not.'
    ],
    words: [
      ['Memoise', 'To keep a result and give it back when the same question is asked again.'],
      ['`memo`', 'A wrapper around a component. It lets React skip the component when its props are the same as last time.'],
      ['`useMemo`', 'A hook that keeps the **result** of a calculation between renders.'],
      ['`useCallback`', 'A hook that keeps a **function** between renders, so that it stays the same function.'],
      ['Dependencies', 'The values in the array at the end. The stored result is reused only while all of them are the same.'],
      ['Reference', 'What a variable holds when its value is an object, an array or a function: a pointer to one particular thing in memory.'],
      ['Stable', 'Said of a function or object that stays the very same one from render to render.'],
      ['`Object.is`', 'The comparison React uses. For objects and functions it asks whether both are the same one, not whether they look alike.'],
      ['Shallow comparison', 'Comparing each prop once, without looking inside objects.'],
      ['Inline', 'Written directly inside the JSX, as in `style={{ height: 40 }}`. It creates something new in each render.'],
      ['Cache', 'A place for results that may be needed again. Each of these hooks has room for one.'],
      ['Profiler', 'The React DevTools tab that shows which components rendered and how long they took.'],
      ['React Compiler', 'A build tool that adds memoisation to your components automatically.'],
      ['Millisecond', 'A thousandth of a second. A screen that updates 60 times a second leaves about 16 of them for each picture.']
    ],
    prereqs: [['what-causes-rerender', 'why the list renders at all'], ['props-vs-state', 'props and their owner'], ['react-basics', 'components and hooks']],
    analogy: {
      title: 'the accountant with a sticky note',
      paras: [
        'You ask an accountant for the total of 5,000 receipts. They add them up and write the answer on a sticky note, together with the name of the folder. Ask again about the same folder, and they read out the note. Ask about another folder, and they calculate again and **replace** the note. There is only one note. If you then return to the first folder, they have to start over.',
        'The note is useful for 5,000 receipts. For two receipts it is silly, because finding and checking the note takes longer than adding two numbers. It also depends on the folder being recognised. If somebody hands over the same receipts in a new folder every time, the accountant sees an unknown folder and calculates again. That is the inline object, and it is the most common reason why memoisation does nothing.'
      ]
    },
    figures: [
      {
        id: 'three', viewBox: '0 0 720 300', title: 'Three tools, three things to keep',
        desc: 'Three columns. The memo column says it wraps a component, keeps its last output, and compares all props. The useMemo column says it wraps a calculation, keeps the result, and compares the dependencies. The useCallback column says it wraps a function, keeps the function itself without calling it, and compares the dependencies.',
        caption: 'The first question is always **what is kept**. Only `useMemo` calls your function. `useCallback` hands it back uncalled.',
        svg: `${[['memo(List)', 'a component', 'its last output', 'all props'], ['useMemo(fn, deps)', 'a calculation', 'the result', 'the dependencies'], ['useCallback(fn, deps)', 'a function', 'the function itself', 'the dependencies']].map(([a, b, c, d], i) => { const x = 110 + i * 205; return B(x, 16, 195, 50, 'f-blue', [a, 'd-mono d-bold']) + B(x, 84, 195, 50, 'f-grey', b) + B(x, 152, 195, 50, 'f-green', [c, 'd-bold']) + B(x, 220, 195, 50, 'f-yellow', d); }).join('')}
          ${T(12, 114, 'you wrap', 'd-dim')}${T(12, 182, 'React keeps', 'd-dim')}${T(12, 250, 'it compares', 'd-dim')}`
      },
      {
        id: 'slot', viewBox: '0 0 720 250', title: 'One slot, not a library',
        desc: 'Four renders from left to right with the category Food, Food, Travel, Food. In the first the result is calculated. In the second it is reused, shown in green. In the third the category differs, so it is calculated and the slot is replaced. In the fourth, back at Food, it is calculated again, because the slot holds Travel.',
        caption: 'The hook remembers **the last result only**. Going back to Food means calculating Food again.',
        svg: `${[['Food', 'calculate', 'Food', 'f-orange', ''], ['Food', 'reuse', 'Food', 'f-green', '-good'], ['Travel', 'calculate', 'Travel', 'f-orange', ''], ['Food', 'calculate', 'Food', 'f-orange', '']].map(([q, a, s, k], i) => { const x = 110 + i * 153; return T(x + 70, 26, 'render ' + (i + 1), S + ' d-mid') + B(x, 38, 140, 48, 'f-blue', [q, 'd-bold']) + A(`M${x + 70} 86 V104`) + B(x, 110, 140, 48, k, a) + A(`M${x + 70} 158 V176`) + B(x, 182, 140, 48, 'f-grey', [s, M]); }).join('')}${T(12, 67, 'category', 'd-dim')}${T(12, 139, 'useMemo', M)}${T(12, 211, 'the slot', 'd-dim')}`
      },
      {
        id: 'partner', viewBox: '0 0 720 300', title: 'useCallback needs a partner',
        desc: 'A two by two table. The columns are a new function in each render and a stable function from useCallback. The rows are a plain child and a child wrapped in memo. A plain child renders in both columns. A memo child with a new function also renders. Only a memo child with a stable function is skipped, shown in green.',
        caption: 'Three of the four combinations render the child. **Both halves** are needed for the skip.',
        svg: `${T(310, 28, 'a new function each time', 'd-dim d-mid')}${T(570, 28, 'useCallback', 'd-mono d-mid')}${T(12, 98, 'plain child', 'd-dim')}${T(12, 216, 'memo(Child)', M)}
          ${B(190, 46, 240, 96, 'f-red', ['renders', 'd-bold'], ['it never compares', S])}${B(450, 46, 240, 96, 'f-red', ['renders', 'd-bold'], ['it never compares, so the', S], ['stable function is unused', S])}
          ${B(190, 164, 240, 96, 'f-red', ['renders', 'd-bold'], ['it compares, and the', S], ['function is different', S])}${B(450, 164, 240, 96, 'f-green', ['skipped', 'd-bold'], ['it compares, and all', S], ['props are the same', S])}`
      },
      {
        id: 'chain', viewBox: '0 0 720 260', title: 'One new prop is enough',
        desc: 'Three props go into memo. Rows is the same array, in green. onPick is the same function, in green. Style is a new object written inline, in red. Because one of the three differs, memo renders the whole list of 5,000 rows, shown in red.',
        caption: 'The check is **all or nothing**. Two careful props do not make up for one careless one.',
        svg: `${[['rows', 'from useMemo', 'same', 'f-green', '-good'], ['onPick', 'from useCallback', 'same', 'f-green', '-good'], ['style={{ height: 400 }}', 'written inline', 'new', 'f-red', '-bad']].map(([a, b, c, k, w], i) => `${B(12, 16 + i * 78, 230, 62, k, [a, M], [b, S])}${A(`M242 ${47 + i * 78} L320 ${i === 0 ? 100 : i === 1 ? 125 : 150}`, w)}${T(272, 36 + i * 78 + (i === 2 ? 34 : 0), c, (i === 2 ? 'd-bad' : 'd-good') + ' d-small')}`).join('')}
          ${B(326, 82, 150, 86, 'f-yellow', ['memo', 'd-mono d-bold'], ['are all the same?', S])}${A('M476 125 H524', '-bad')}${T(500, 113, 'no', 'd-bad d-small d-mid')}${B(530, 82, 178, 86, 'f-red', ['list renders', 'd-bold'], ['5,000 rows', 'd-bad d-small'])}`
      },
      {
        id: 'order', viewBox: '0 0 720 230', title: 'What to try, and in which order',
        desc: 'Four boxes from left to right. First measure with the Profiler. Then move the state closer to where it is used. Then pass the expensive part as children. Last, use memo with stable props. A note below says that the compiler can do the fourth step, but not the first three.',
        caption: 'The steps on the left have **no dependency arrays** that a later change could break.',
        svg: `${[['1. Measure', 'is it slow, and where?', 'f-blue'], ['2. Move state', 'closer to its use', 'f-green'], ['3. Use children', 'created by the parent', 'f-green'], ['4. Memoise', 'with stable props', 'f-yellow']].map(([a, b, k], i) => `${B(12 + i * 178, 40, 162, 82, k, [a, 'd-bold'], [b, S])}${i < 3 ? A(`M${174 + i * 178} 81 H${186 + i * 178}`) : ''}`).join('')}${L('M12 152 H526')}${T(269, 178, 'your decisions, with or without a compiler', 'd-dim d-mid')}${L('M546 152 H708')}${T(627, 178, 'the compiler', 'd-dim d-mid')}${T(627, 196, 'can do this', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'letter', viewBox: '0 0 720 180', title: 'One letter in the notes box',
      desc: 'Seven frames. The page renders for the first time and all rows are drawn. A letter is typed and the page renders. useMemo returns the old rows, useCallback returns the old function, memo compares and skips the list. Then the category changes, rows is a new array, and the list renders.',
      svg: `<g class="step-frame" data-caption="Step 1: the first render. useMemo filters 5,000 transactions, useCallback stores the function, and the list draws all rows. Nothing is saved yet, because there is nothing to reuse.">${fr([['first render', 'd-bold']], 'f-blue', 'calculated, stored', 'f-orange', 'stored', 'f-orange', [['renders', 'd-bold'], ['5,000 rows', S]], 'f-orange')}</g>
        <g class="step-frame" data-caption="Step 2: the user types a letter in the notes box. The text is state in BudgetPage, so BudgetPage renders. By default everything below would render too.">${fr([['note = "R"', M], ['renders', 'd-bold']], 'f-orange', '?', 'f-grey', '?', 'f-grey', [['waiting', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 3: useMemo compares its dependencies. The transactions and the category are the same as before, so it returns the array from the first render without filtering.">${fr([['note = "R"', M], ['renders', 'd-bold']], 'f-orange', 'same array', 'f-green', '?', 'f-grey', [['waiting', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 4: JavaScript creates a new arrow function, as it always does. useCallback sees that the dependencies are the same, drops the new function and returns the stored one.">${fr([['note = "R"', M], ['renders', 'd-bold']], 'f-orange', 'same array', 'f-green', 'same function', 'f-green', [['waiting', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 5: memo compares the two props with the last ones. Both are the same. React skips TransactionList and all 5,000 rows, and the letter appears at once.">${fr([['note = "R"', M], ['renders', 'd-bold']], 'f-orange', 'same array', 'f-green', 'same function', 'f-green', [['skipped', 'd-bold'], ['0 rows', 'd-good d-small']], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 6: now the user picks the category Travel. This is a dependency of useMemo, so it filters again and returns a new array. The function is still the same.">${fr([['category = Travel', 'd-mono d-small'], ['renders', 'd-bold']], 'f-orange', 'new array', 'f-orange', 'same function', 'f-green', [['waiting', 'd-dim']], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 7: memo finds a different rows prop and renders the list. That is right, because the list must change. Memoisation removes useless work, and this work is useful.">${fr([['category = Travel', 'd-mono d-small'], ['renders', 'd-bold']], 'f-orange', 'new array', 'f-orange', 'same function', 'f-green', [['renders', 'd-bold'], ['the new rows', S]], 'f-orange')}</g>`
    }],
    bigPicture: [
      'When a component renders, everything in its body happens again. Calculations are repeated, and objects and functions are created anew. Everything below it renders as well. Usually this is so cheap that you will never notice.',
      'Sometimes it is not cheap. Then you can ask React to keep something from the last render. There are three things you may want to keep, and there is one tool for each.',
      { figure: 'three' }
    ],
    stepsIntro: ['Our example is `budget.example`. `BudgetPage` holds the notes text and the chosen category, and it shows a `TransactionList` with up to 5,000 rows. Typing a note feels slow.'],
    steps: [
      {
        title: 'memo keeps a component from rendering with its parent',
        body: [
          'A component normally renders whenever its parent does. `const TransactionList = memo(TransactionListView)` changes that for one component. When the parent renders, React compares each prop with its last value. If all are the same, it skips the component and everything inside.',
          'The comparison is shallow. For `rows`, React asks "is it the same array?" and not "does it contain the same transactions?". Looking through 5,000 transactions would cost time as well.',
          '`memo` only guards against the parent. If the list has state of its own, or reads a context that changes, it renders as usual.'
        ]
      },
      {
        title: 'useMemo keeps the result of a calculation',
        body: [
          'The page filters the transactions with `transactions.filter(t => t.category === category)`. This has two costs. It goes through 5,000 items in each render, and it creates a **new array** each time, so `memo` would always see a different `rows`.',
          '`useMemo(() => transactions.filter(…), [transactions, category])` solves both. React runs the function in the first render and keeps the array. In later renders it compares the dependencies and hands back the same array if they have not changed.',
          { figure: 'slot' },
          'So `useMemo` has two different uses. One is to avoid slow work. The other is to keep an object stable, because something else compares it. Know which one you want, because only the first one can be measured directly.'
        ]
      },
      {
        title: 'useCallback keeps a function, and that is all it does',
        body: [
          'The list gets a function for choosing a row: `onPick={id => select(id)}`. An arrow function in the component body is a new function in each render, even though the text is the same. For `memo`, that is a different prop.',
          '`useCallback(id => select(id), [select])` returns the stored function while the dependencies are the same. It does not call it, and it does not make it faster. It does not even save creating a function: JavaScript creates the new one, and React then ignores it.',
          'You can write the same with `useMemo(() => id => select(id), [select])`. `useCallback` is only a shorter way to say "keep this function".'
        ]
      },
      {
        title: 'the three work as a team',
        body: [
          'Now we can explain why four `useCallback` calls changed nothing. The list was a plain component. It renders with its parent whatever its props are, so nobody ever looked at the stable functions.',
          { figure: 'partner' },
          'The same goes for a normal `<button onClick={save}>`. A button is not a component that could be skipped, so a stable `save` brings nothing.',
          'With all three parts in place, one letter in the notes box looks like this.',
          { stepper: 'letter' }
        ]
      },
      {
        title: 'one inline object breaks the whole chain',
        body: [
          'A month later, a colleague adds `style={{ height: 400 }}` to the list. It looks harmless, and the review passes. Typing is slow again.',
          { figure: 'chain' },
          'React finds one prop that differs and renders. There is no warning, and no test fails. The careful `useMemo` and `useCallback` are still there, and now they only cost.',
          'The usual offenders are inline objects, inline arrays such as `columns={["date", "amount"]}`, inline functions, and JSX passed as a prop. A fixed value can move outside the component. A value that depends on props goes through `useMemo`. Often the best solution is to pass a simple value, such as `height={400}`, because numbers and strings are compared by value.'
        ]
      },
      {
        title: 'memoising has a price',
        body: [
          'Each hook stores a value and a list of dependencies, and compares that list in every render. That is quick, but it is not free, and the code becomes longer. If the saved work is smaller than the check, you lose.',
          '`useMemo(() => price * quantity, [price, quantity])` is the classic case. A multiplication is far cheaper than creating an array and comparing two values.',
          { table: { title: 'Is it worth memoising?', head: ['Code', 'Worth it?', 'Why'], rows: [['`price * quantity`', 'No', 'The check costs more than the work'], ['Filtering 20 items', 'No', 'It takes a few thousandths of a millisecond'], ['Sorting 20,000 items', 'Often', 'It can take several milliseconds per render'], ['An array passed to a `memo` child', 'Yes', 'The child compares it'], ['A function passed to a `<button>`', 'No', 'Nobody compares it'], ['An object in an effect\'s dependencies', 'Yes', 'A new one would run the effect again']], note: 'The React docs suggest 1 millisecond or more as a sign that a calculation may be worth keeping. Measure on a slow device.' } },
          'A wrong dependency list is worse than a slow page. If you leave out `category`, the list keeps showing the old category. The lint rule `exhaustive-deps` checks these arrays too, so leave it on.'
        ]
      },
      {
        title: 'try the simpler repairs first',
        body: [
          { figure: 'order' },
          'Look at our page once more. Why does the list render when somebody types a note? Because the text is state in `BudgetPage`, above the list. If the box becomes its own `NotesBox` component with its own state, typing renders only `NotesBox`. The problem is gone without `memo`, `useMemo` or `useCallback`.',
          'If the state has to wrap the list, let the parent create the list and pass it as `children`. Reach for `memo` when neither is possible, or when the props really do change often and the component is expensive.',
          { callout: { kind: 'version', paras: ['The React Compiler adds the equivalent of these three tools when you build. With it, most hand-written calls are unnecessary, also for inline objects and functions. You have to add it to your build, and it skips components that break the rules of React (verify in your project).'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Checking an existing memo' },
      { ordered: ['Record the slow action in the Profiler, with "Record why each component rendered" switched on.', 'Is the memoised component in the recording? Then some prop, state or context changed. Read which one.', 'If it is a prop, find where it is created. Look for `{`, `[` and `=>` in the JSX of the parent.', 'Fix that one prop, and record again.', 'If the component never appears and the page was fast before, remove the `memo` and compare. Keep it only if you can see the difference.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: memoisation is a hint and never a guarantee, structure is easier to protect, custom comparisons are risky, and the compiler needs a rollout plan.',
    staffPoints: [
      { title: 'The page must be correct without it', body: [
        'React describes all three as performance tools. It may throw a stored value away, for example when you edit the file during development, or when a component is suspended during its first mount. Then the function simply runs again.',
        { callout: { kind: 'staff', paras: ['Test yourself with one question: if I delete this `useMemo`, does the page still behave correctly? If not, you are using it to hold state, or to stop an effect from running. Use state or a ref for that, and correct the effect.'] } }
      ] },
      { title: 'Prefer repairs that cannot be undone by accident', body: [
        'A `memo` boundary is a promise that every future caller must keep. In a large team, somebody will break it, and nobody will notice for weeks. State in the right place needs no promise.',
        'Where a boundary is really needed, make it robust. Let the component accept simple values and an id, not objects. Leave a comment with the measured numbers. And protect the interaction itself with a performance check in CI, rather than trusting every review to spot an inline object.'
      ] },
      { title: 'Be careful with your own comparison function', body: [
        '`memo` accepts a second argument that decides whether two sets of props are equal. It is tempting to compare only the id and ignore a changing callback. The component then keeps an **old** callback, with old values inside it, and the bug looks like a random wrong click.',
        'A deep comparison of large data has the opposite problem. It can take longer than the render that it is meant to avoid, and it blocks the page while it runs. If you need such a function, compare every prop, including functions, and measure it.'
      ] },
      { title: 'Introduce the compiler like any other build change', body: [
        'The compiler relies on components being pure. Code that changes props or reads refs while rendering may be skipped, or it may start to behave differently, because fewer renders happen. Switch on the lint rules for React first and fix what they report.',
        'Then enable it for one part of the app, and compare interaction times from real users before and after. Leave existing `useMemo` and `useCallback` calls alone at first, since removing them can change when effects run. Clean up later, in small steps.',
        { callout: { kind: 'staff', paras: ['The compiler does not move state for you, does not shorten a list of 5,000 rows, and does not speed up a slow calculation that really has to run. Those remain design decisions.'] } }
      ] }
    ],
    walks: [
      { label: 'BudgetPage.jsx: the team of three', lang: 'jsx',
        code: `// BudgetPage.jsx: typing a note no longer renders 5,000 rows
import { memo, useCallback, useMemo, useState } from 'react';

const TransactionList = memo(function TransactionList({ rows, onPick }) {
  return rows.map(t => <Row key={t.id} item={t} onPick={onPick} />);
});

export function BudgetPage({ transactions, category }) {
  const [note, setNote] = useState('');
  const [picked, setPicked] = useState([]);

  const rows = useMemo(
    () => transactions.filter(t => t.category === category),
    [transactions, category]
  );
  const onPick = useCallback(id => {
    setPicked(list => list.includes(id) ? list : [...list, id]);
  }, []);

  return (
    <>
      <textarea value={note} onChange={e => setNote(e.target.value)} />
      <p>{picked.length} picked</p>
      <TransactionList rows={rows} onPick={onPick} />
    </>
  );
}`,
        notes: [
          '`rows` is the same array until the transactions or the category change. A letter in the notes box changes neither.',
          '`onPick` uses the function form of the setter, so it does not read `picked`. That is why its list of dependencies can be empty and still be honest.',
          'Take away any one of the three and the list renders again on each letter. Try to explain for each one why.'
        ] },
      { label: 'NotesBox.jsx: the same result without memo', lang: 'jsx',
        code: `// NotesBox.jsx: the state moves to the only place that uses it
function NotesBox() {
  const [note, setNote] = useState('');
  return <textarea value={note} onChange={e => setNote(e.target.value)} />;
}

export function BudgetPage({ transactions, category }) {
  const rows = transactions.filter(t => t.category === category);
  return (
    <>
      <NotesBox />
      <TransactionList rows={rows} />
    </>
  );
}`,
        notes: [
          'A letter changes the state of `NotesBox`. Only `NotesBox` renders, because renders travel down and not up.',
          '`BudgetPage` does not run, so the filter does not run either. No array has to be stored or compared.',
          'This version is shorter than the first one, and an inline object on `TransactionList` can no longer make typing slow. Try this first.'
        ] },
      { label: 'ChartPanel.jsx: finding the prop that breaks memo', lang: 'jsx',
        code: `// ChartPanel.jsx: before, memo compares and always loses
<Chart
  data={rows}
  size={{ width: 600, height: 240 }}
  columns={['date', 'amount']}
  onHover={point => setPoint(point)}
/>

// ChartPanel.jsx: after, every prop can stay the same
const COLUMNS = ['date', 'amount'];

<Chart
  data={rows}
  width={600}
  height={240}
  columns={COLUMNS}
  onHover={setPoint}
/>`,
        notes: [
          'Three of the four props are new in each render: an object, an array and a function.',
          'The size becomes two numbers, which are compared by value. The columns never change, so they live outside the component and exist once.',
          '`setPoint` is already stable, because React keeps setters the same. Wrapping it in an arrow function threw that advantage away.',
          'The repaired version needs neither `useMemo` nor `useCallback`. Only `data` still has to be stable.'
        ] },
      { label: 'measure.js: is the calculation slow at all?', lang: 'js',
        code: `// measure.js: put this around the calculation for a minute
console.time('filter');
const rows = transactions.filter(t => t.category === category);
console.timeEnd('filter');

// Typical output on a laptop:        filter: 0.2 ms
// The same with a CPU slowed 6 times: filter: 1.3 ms`,
        notes: [
          'The numbers are an example. Yours depend on your data and your device, and that is why you measure.',
          'A single filter over 5,000 items is quick. The slow part of our page was rendering 5,000 rows, and `useMemo` helps there only by keeping `rows` stable for `memo`.',
          'Slow the CPU down in DevTools before you decide. A developer laptop is several times faster than the phone of many users.'
        ] }
    ],
    demos: [
      {
        title: 'Make the list stop rendering',
        intro: 'Each letter you type renders BudgetPage. Use the four switches so that the list of 5,000 rows is skipped. The props are really compared with Object.is.',
        markup: `<div class="demo-controls"><label><span><input class="mm-memo" type="checkbox"> memo(TransactionList)</span></label><label><span><input class="mm-rows" type="checkbox"> useMemo for rows</span></label><label><span><input class="mm-pick" type="checkbox"> useCallback for onPick</span></label><label><span><input class="mm-style" type="checkbox" checked> style={{ height: 400 }} inline</span></label></div>
          <div class="demo-stage"><label>Note <input class="mm-note" type="text" autocomplete="off" placeholder="Type here"></label><p class="mm-gap">BudgetPage renders: <strong class="mm-page"></strong>. Rows rendered: <strong class="mm-total"></strong>.</p><ul class="mm-props"></ul></div><p class="demo-readout mm-read" aria-live="polite"></p>`,
        css: '.mm-gap{margin-top:12px}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = c => $(c).checked;
          const keptRows = [], keptPick = () => {}, keptStyle = { height: 400 };
          let last, page, total;
          const props = () => Object.assign({ rows: on('.mm-rows') ? keptRows : [], onPick: on('.mm-pick') ? keptPick : () => {} }, { style: on('.mm-style') ? { height: 400 } : keptStyle });
          function show(note, changed) {
            G.put($('.mm-page'), page); G.put($('.mm-total'), total.toLocaleString('en-GB'));
            G.put($('.mm-props'), ['rows', 'onPick', 'style'].map(k => G.el('li', {}, G.el('code', {}, k), !changed ? ': not compared yet' : !on('.mm-memo') ? ': nobody compares it' : changed.includes(k) ? ': new' : ': same')));
            G.put($('.mm-read'), note);
          }
          function render() {
            const next = props(), changed = Object.keys(next).filter(k => !Object.is(next[k], last[k]));
            last = next; page++;
            if (on('.mm-memo') && !changed.length) { show('Skipped. The letter cost one small render.', changed); return; }
            total += 5000;
            show(on('.mm-memo') ? 'The list rendered, because of: ' + changed.join(', ') + '.' : 'The list rendered. Without memo it follows its parent, whatever its props are.', changed);
          }
          function reset() { page = 1; total = 5000; last = props(); $('.mm-note').value = ''; show('The first render has drawn every row. Now type.'); }
          $('.mm-note').addEventListener('input', render);
          ['.mm-memo', '.mm-rows', '.mm-pick', '.mm-style'].forEach(s => $(s).addEventListener('change', reset));
          reset();
        },
        read: 'Only one of the sixteen combinations helps. That is why adding one hook at a time and hoping for the best is so frustrating.'
      },
      {
        title: 'Is it worth keeping?',
        intro: 'This measures real work in your browser: calculating again, compared with checking two dependencies as useMemo does. Your numbers will differ from other people\'s.',
        markup: `<div class="demo-controls"><label>Calculation <select class="mw-kind"><option value="tiny">price * quantity</option><option value="small">filter 20 items</option><option value="big">sort 20,000 items</option></select></label><button type="button" class="mw-go">Measure</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Each render</th><th scope="col">Time</th></tr></thead><tbody><tr><th scope="row">Calculate again</th><td class="mw-calc"></td></tr><tr><th scope="row">Check two dependencies</th><td class="mw-check"></td></tr></tbody></table></div><p class="demo-readout mw-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          const items = n => Array.from({ length: n }, (_, i) => (i * 7919) % 10007);
          const few = items(20), many = items(20000);
          let sink = 0;
          const jobs = { tiny: i => { sink += i * 3; }, small: i => { sink += few.filter(x => x > i % 9000).length; }, big: () => { sink += [...many].sort((a, b) => a - b)[0]; } };
          // Repeat until about 40 ms have passed, then report the average in milliseconds.
          function time(job, batch) { let n = 0; const start = performance.now(); let t; do { for (let i = 0; i < batch; i++) job(n + i); n += batch; t = performance.now() - start; } while (t < 40); return t / n; }
          const text = ms => ms >= 0.01 ? ms.toFixed(2) + ' ms' : ms >= 0.00001 ? (ms * 1000).toFixed(3) + ' millionths of a second' : 'too short to measure';
          let kept = [1, 2];
          const check = i => { const deps = [1, 2]; if (Object.is(deps[0], kept[0]) && Object.is(deps[1], kept[1])) sink += i & 1; kept = deps; };
          function clear() { G.put($('.mw-calc'), '?'); G.put($('.mw-check'), '?'); G.put($('.mw-read'), 'Guess first: is it worth keeping this result?'); }
          $('.mw-go').addEventListener('click', () => {
            const kind = $('.mw-kind').value, calc = time(jobs[kind], kind === 'big' ? 1 : 2000), cost = time(check, 2000);
            G.put($('.mw-calc'), text(calc)); G.put($('.mw-check'), text(cost));
            G.put($('.mw-read'), kind === 'big' ? 'Keeping this one saves about ' + calc.toFixed(1) + ' ms on this device in every render that does not need it.' : 'Both times are far below one millisecond, so nobody could notice a difference. Leave the code simple.');
          });
          $('.mw-kind').addEventListener('change', clear); clear();
        },
        read: 'A real useMemo does a little more than this check, so the first row looks slightly worse here than it would be. For the sort, that makes no difference.'
      }
    ],
    mistakes: [
      { wrong: '`useCallback` stops the child from rendering.', right: 'It only keeps the function the same. The child is skipped only if it is wrapped in `memo` and all its other props are the same too.' },
      { wrong: '`useCallback` saves the cost of creating a function.', right: 'JavaScript creates the function in every render anyway. React then returns the stored one, and creating a function costs almost nothing.' },
      { wrong: '`memo` compares the contents of objects.', right: 'It compares each prop with `Object.is`. Two objects with the same contents are different objects, so the component renders.' },
      { wrong: '`useMemo` remembers the results for all inputs.', right: 'It keeps one result. If the user switches between two categories, it calculates each time.' },
      { wrong: 'More memoisation is always faster.', right: 'Each use costs a comparison, some memory and some clarity. For small work the check costs more than the calculation.' },
      { wrong: 'With the React Compiler I no longer need to understand this.', right: 'It adds memoisation for you. You still decide where state lives, and you still have to read the Profiler when a page is slow.' },
      { wrong: 'I wrapped the list in `memo`, so the problem is solved.', right: 'Record the same action again and check that the list is missing from the recording. Then watch interaction times from real users, because the next inline prop can undo the fix silently.' }
    ],
    say: [
      'All three keep something from the last render. `memo` wraps a component and skips it when its props are the same. `useMemo` keeps the result of a calculation. `useCallback` keeps the function itself, without calling it.',
      'They compare with Object.is, which means that objects and functions count as the same only if they are the very same one. So a function from `useCallback` is useful when somebody compares it, for example a child in `memo` or the dependencies of an effect. A plain child renders with its parent anyway, so the stable function brings nothing.',
      'Memoising can make things slower, or at least harder to read, because each use stores and compares values. For a small calculation the check costs more than the work. And one inline object among the props defeats `memo` completely.',
      'So I measure first. Then I try to move the state down or to pass the expensive part as children. I use memo after that, where the Profiler shows a real cost. The React Compiler can add memoisation automatically, but it does not replace good state placement.'
    ],
    follow: [
      ['When is `useCallback` useful without `memo`?', 'When the function is a dependency of an effect, or when a custom hook returns it. In a hook I cannot know what the caller does with the function, so a stable one is a courtesy. For an effect, I first check whether the function can move inside it, which removes the dependency altogether. That is usually simpler.'],
      ['Would you pass a custom comparison to `memo`?', 'Rarely. If the comparison ignores a prop, the component goes on using an old value, and old callbacks are especially hard to debug. I might use it for a chart whose data object is new but has a version number. Changing the props to simple values is safer, although it means touching the callers.'],
      ['How do you decide between `useMemo` and calculating on the server?', 'I look at how often the inputs change and how much data travels. Filtering that reacts to each letter belongs in the browser. Sorting a million rows does not, and memoising only hides that in the second render, since the first one is still slow. Moving it to the server costs a request and a loading state.'],
      ['The list must render on each letter, because it is being filtered. What now?', 'Memoisation alone cannot help, because the props really change. I would show fewer rows with virtualisation, and use `useDeferredValue` together with a `memo` list, so that the text field stays quick while the list follows a moment later. Virtualisation makes searching within the page and accessibility harder, so I use it only for long lists.'],
      ['Does `memo` make sense for a component with `children`?', 'Often not. JSX creates new elements in each render of the parent, so `children` is a new prop each time and the comparison fails. It works if the children themselves are stable, for example passed down from further up. When I see `memo` on a layout component, I check that first.']
    ],
    quiz: [
      ['`<Row onClick={useCallback(handle, [])} />` is used, and `Row` is a plain component. The parent renders. Does `Row`?', 'Yes. `Row` does not compare its props. (Calling the hook inside JSX is allowed only if it runs in each render, and it reads badly, so put it above.)'],
      ['`memo(Avatar)` gets `user={{ name, photo }}`. Name and photo have not changed. Is `Avatar` skipped?', 'No. The object is new. Pass `name` and `photo` as two props, and it will be skipped.'],
      ['A user switches between the categories Food and Travel ten times. How often does the filter in `useMemo` run?', 'Once per switch. The hook keeps only the last result, so going back does not find the earlier one.'],
      ['`useMemo(() => items.sort(byDate), [items])` contains two problems. Which?', '`sort` changes the original array, which belongs to someone else. And it returns that same array, so a `memo` child sees no difference after sorting. Use `[...items].sort(byDate)`.'],
      ['`const onSave = useCallback(() => save(draft), []);` always saves an empty draft. Why?', 'The empty list tells React to keep the first function for ever, and in that render `draft` was empty. Add `draft` to the dependencies.'],
      ['A page has 60 `useMemo` calls and is slow. What do you do first?', 'Record it in the Profiler. The calls say nothing about where the time goes. Often one component renders because of one new prop, or the time is spent outside React.'],
      ['A memoised `Clock` reads the time from a context that changes every second. Its props never change. How often does it render?', 'Every second. `memo` does not block a context that the component reads.']
    ],
    takeaways: [
      '`memo` skips a component when all its props are the same, `useMemo` keeps a result, and `useCallback` keeps a function.',
      'All three compare with `Object.is`, so an object or function made during a render counts as new.',
      '`useCallback` helps only when something compares the function, such as a `memo` child or an effect.',
      'A single inline object, array or function among the props makes `memo` useless.',
      '`useMemo` and `useCallback` each keep only the last result.',
      'For small calculations the check costs more than the work, so measure before you memoise.',
      'Move state down or pass `children` first, because those repairs need no dependency arrays.',
      'The React Compiler can add memoisation for you, but it does not decide where state should live.'
    ],
    related: ['what-causes-rerender', 'react-context-rerenders', 'react-profiler-slow-device-list', 'react-19-2-activity-compiler', 'inp-5000-filter-optimization'],
    staff: [
      'Memoisation is a hint: the page must stay correct if every `memo`, `useMemo` and `useCallback` is deleted.',
      'Prefer moving state, and where a `memo` boundary is needed, accept simple values and protect the interaction in CI.',
      'A custom comparison that ignores a callback keeps old values alive, so compare every prop or do not write one.',
      'Bring in the React Compiler after the lint rules pass, one area at a time, and compare real interaction times.'
    ],
    sources: [
      ['React Docs: memo', 'https://react.dev/reference/react/memo'],
      ['React Docs: useMemo', 'https://react.dev/reference/react/useMemo'],
      ['React Docs: useCallback', 'https://react.dev/reference/react/useCallback']
    ],
    portal: {
      good: [
        '`memo` skips a component, `useMemo` keeps a value, `useCallback` keeps a function. A stable function needs someone who compares it.',
        'One inline `{}` or `() => {}` breaks `memo`. Measure, then move state or use `children` before memoising.'
      ],
      code: { lang: 'jsx', tags: ['react', 'performance', 'hooks'], src: "const rows = useMemo(() => transactions.filter(t => t.category === category), [transactions, category]);\nconst onPick = useCallback(id => setPicked(list => [...list, id]), []);\n<MemoList rows={rows} onPick={onPick} />" }
    }
  });
})();
