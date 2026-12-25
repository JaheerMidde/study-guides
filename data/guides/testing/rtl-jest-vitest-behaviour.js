(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  const no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the line of the test, the page as the test sees it, a note.
  const fr = (line, field, fk, message, mk, list, lk, note) => `${B(12, 12, 696, 34, bl, [line, M])}
    ${T(12, 78, 'field', 'd-dim')}${B(66, 60, 190, 30, fk, [field, 'd-small'])}${T(276, 78, 'message', 'd-dim')}${B(352, 60, 160, 30, mk, [message, 'd-small'])}${T(532, 78, 'list', 'd-dim')}${B(568, 60, 140, 30, lk, [list, 'd-small'])}${T(12, 128, note)}`;

  registerGuide('rtl-jest-vitest-behaviour', {
    schema: 2,
    id: 'rtl-jest-vitest-behaviour', track: 'testing', order: 3, level: 'Medium',
    title: 'React Testing Library and Jest or Vitest: test behaviour the way a user sees it',
    concepts: ['testing', 'react', 'accessibility', 'js'],
    verified: '2026-12-25',
    goal: '"Ribbon & Key" repairs old typewriters. Hedda gave the page for the workshop new class names, and nothing else. 31 tests turned red. A week later, a real fault went live: the button "Add repair" could not be pressed with the keyboard any more. All tests were green. By the end of this guide you will be able to write tests that behave the other way round: you will find things as a person finds them, act as a person acts, wait without guessing, and know the four traps that make such tests hang or lie.',
    question: ['How do you test a React component with React Testing Library, and why in this way?'],
    ask: [
      'Which **query** do you use first, and why?',
      'What is the difference between **`getBy`**, **`queryBy`** and **`findBy`**?',
      'Why **`userEvent`** and not `fireEvent`?',
      'A test with **fake timers** hangs for ever. What is wrong?'
    ],
    plain: 'If a test says "the repair can be added", then a person can really add it: there is a field with a name, a button that works, and a message that can be seen. And if only the inside has been tidied up, no test complains.',
    expects: [
      'That a test looks for **roles and names**, and so checks a part of the accessibility on the way.',
      'That you know the three kinds of queries: it is there, it is not there, it will come.',
      'That the test does what a hand does, with `await`, and does not call functions of the component.',
      'That you wait for something **visible**, and never for a number of milliseconds.',
      'That you can say what such a test cannot see: layout, colours, a real browser.'
    ],
    words: [
      ['React Testing Library', 'Tools that show a component in a test and find things in it as a user would.'],
      ['Vitest, Jest', 'Programs that run tests. Their commands are nearly the same.'],
      ['jsdom', 'A pretended browser in Node. It has a DOM, but no layout and no picture.'],
      ['Query', 'A search in the page: `getByRole`, `getByLabelText`, …'],
      ['Role', 'What a thing is for a person or a screen reader: button, heading, list, alert.'],
      ['Accessible name', 'How it is called: the text on the button, or the label of the field.'],
      ['`userEvent`', 'A library that makes all events of a real click or a real key.'],
      ['`fireEvent`', 'It makes one single event, and nothing else.'],
      ['`waitFor`', 'It tries a check again and again until it is right or time is up.'],
      ['`act`', 'It tells React: do all updates now, before we look.'],
      ['Fake timers', 'A clock that you move by hand.'],
      ['Mock function', '`vi.fn()`: it remembers how it was called.'],
      ['Snapshot', 'A stored copy of the HTML, compared at each run.'],
      ['Refactor', 'To tidy up the inside without changing the behaviour.']
    ],
    prereqs: [
      ['test-what', 'which things are worth a test'],
      ['react-basics', 'components, state and events'],
      ['frontend-testing-strategy', 'where component tests stand among the others']
    ],
    analogy: {
      title: 'trying a typewriter in the shop',
      paras: [
        'A customer comes to collect a typewriter. Nobody opens the case to count the screws. The customer puts in a sheet of paper, **finds the key with the E on it**, presses it, and **looks at the paper**. There is an E. Good. Whether the lever inside is new, or made of another metal, is not the question. And if the key has no letter on it, the customer notices at once.',
        'A bad check is made by a person with the plan of the machine: "Lever 14 has moved by three millimetres, so it writes." The next repair puts in a better lever with number 15, and the check fails, although everything works. And on the day when the ribbon is missing, lever 14 still moves by three millimetres, and the check is happy with an empty sheet. React Testing Library makes you the customer.'
      ]
    },
    figures: [
      {
        id: 'compare', viewBox: '0 0 720 400', title: 'Nine changes, two ways to test',
        desc: 'The measured table of changes.mjs. Harmless changes: other class names, a frame around the message, an ordered list, an icon in the button. Like a user: all green. From the inside: the first three red, the last green. Faults: a div in place of the button, a button switched off, a label without a field, a hidden message, the wrong repair removed. Like a user: all red. From the inside: all green.',
        caption: 'Measured with `changes.mjs`. The tests on the right were red for tidying up, and **green for every fault**.',
        svg: `${T(430, 22, 'like a user', 'd-dim d-mid')}${T(610, 22, 'from the inside', 'd-dim d-mid')}${[['h', 'other names of classes', 1, 0], ['h', 'a frame around the message', 1, 0], ['h', 'the list is an &lt;ol&gt; now', 1, 0], ['h', 'an icon in the button', 1, 1], ['f', 'the button is only a &lt;div&gt;', 0, 1], ['f', 'the button is always switched off', 0, 1], ['f', 'the label belongs to no field', 0, 1], ['f', '"Saved." is hidden', 0, 1], ['f', '"Done" takes away the others', 0, 1]].map(([k, t, a, b], r) => { const y = 38 + r * 37 + (k === 'f' ? 16 : 0); return `${T(12, y + 20, k === 'h' ? 'harmless' : 'fault', k === 'h' ? 'd-dim' : 'd-warn')}${T(92, y + 20, t)}${[a, b].map((v, i) => B(360 + i * 180, y, 140, 30, (k === 'h') === (v === 1) ? ok : bad, [v ? 'green' : 'red', 'd-small'])).join('')}`; }).join('')}`
      },
      {
        id: 'order', viewBox: '0 0 720 234', title: 'Which query first?',
        desc: 'A staircase from top to bottom. getByRole with a name, for nearly everything. getByLabelText for fields. getByText for plain text. getByAltText and getByTitle, rarely. getByTestId, only if nothing else is possible. Not on the staircase: querySelector with a class.',
        caption: 'The higher you are, the more a green test tells you about a **real person**.',
        svg: `${[['getByRole("button", { name: "Add repair" })', 'nearly everything', ok], ['getByLabelText("What is broken?")', 'fields in a form', ok], ['getByText("Loading…")', 'plain text', bl], ['getByAltText, getByTitle', 'rarely', gr], ['getByTestId("chart")', 'nobody can see or hear it', ye]].map(([q, w, f], i) => `${B(12 + i * 24, 12 + i * 38, 400, 30, f, [q, M])}${T(428 + i * 24, 32 + i * 38, w, 'd-small')}`).join('')}${T(12, 224, 'Not on the list: container.querySelector(".repairs-add")', 'd-dim')}`
      },
      {
        id: 'three', viewBox: '0 0 720 236', title: 'getBy, queryBy, findBy',
        desc: 'Three rows. getBy: must be there now; if missing, an error with a list of what is there. queryBy: may be missing; gives null, only to say that something is not there. findBy: will come; waits up to one second, then an error. A time line shows an answer that arrives after 300 milliseconds.',
        caption: 'Three words for three sentences: **it is there. It is not there. It will be there.**',
        svg: `${[['getBy…', 'is there now', 'error at once', bl], ['queryBy…', 'is NOT there', 'null', ye], ['findBy…', 'will be there soon', 'waits up to 1 second, then error', ok]].map(([q, m, e, f], i) => `${B(12, 34 + i * 50, 130, 38, f, [q, M])}${T(162, 58 + i * 50, m, 'd-bold')}${T(400, 58 + i * 50, e)}`).join('')}${T(12, 20, 'query', S)}${T(162, 20, 'your sentence', S)}${T(400, 20, 'if it is missing', S)}${T(12, 214, 'findBy looks again every 50 ms and after each change of the page. So it is as quick as the page.', 'd-dim')}`
      },
      {
        id: 'events', viewBox: '0 0 720 190', title: 'Typing one letter',
        desc: 'fireEvent makes one event: input. userEvent makes nine: pointerdown, mousedown, focus, pointerup, click, keydown, beforeinput, input, keyup.',
        caption: 'Printed by `traps.test.jsx`. If your field reacts to `focus` or `keydown`, only the **lower** row notices.',
        svg: `${T(12, 26, 'fireEvent.input', 'd-mono')}${B(560, 8, 62, 30, ye, ['input', M])}${T(12, 84, 'user.type', 'd-mono')}${[['pointerdown', 96], ['mousedown', 82], ['focus', 52], ['pointerup', 82], ['click', 50]].reduce(([o, x], [t, w]) => [o + B(x, 100, w, 30, gr, [t, M]), x + w + 6], ['', 12])[0]}${[['keydown', 68], ['beforeinput', 94], ['input', 54], ['keyup', 54]].reduce(([o, x], [t, w]) => [o + B(x, 100, w, 30, t === 'input' ? ye : ok, [t, M]), x + w + 6], ['', 412])[0]}${T(12, 158, 'the click into the field', S)}${T(412, 158, 'the key', S)}${T(12, 182, 'It also respects maxLength, readOnly and disabled, as a browser does.', 'd-dim')}`
      },
      {
        id: 'clock', viewBox: '0 0 720 256', title: 'Fake timers with Vitest: what works?',
        desc: 'Four settings. Nothing: click hangs, findBy hangs. userEvent with advanceTimers: both hang. useFakeTimers with shouldAdvanceTime: both work. advanceTimers and globalThis.jest set to vi: both work.',
        caption: 'Measured with Vitest 5.1.2 and React Testing Library 16.3.3. The advice that you find most often, line two, **was not enough**.',
        svg: `${T(500, 22, 'click', 'd-dim d-mid')}${T(630, 22, 'findBy', 'd-dim d-mid')}${[['vi.useFakeTimers()', '', 0], ['userEvent.setup({ advanceTimers: …ByTime })', 'only this', 0], ['vi.useFakeTimers({ shouldAdvanceTime: true })', '', 1], ['advanceTimers, and globalThis.jest = vi', '', 1]].map(([t, n, v], i) => `${T(12, 60 + i * 46, t, M)}${[0, 1].map(k => B(445 + k * 130, 38 + i * 46, 110, 34, v ? ok : bad, [v ? 'works' : 'hangs', 'd-small'])).join('')}`).join('')}${T(12, 238, 'The library itself waits a moment after each step, and only knows how to move the clock of Jest.', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'run', viewBox: '0 0 720 144', title: 'One test, line by line',
      desc: 'Seven frames. Each shows a line of the test, and the field, the message and the list on the page. The list loads, the field is found, text is typed, the button is pressed, the new repair is awaited, the message is checked, the field is empty again.',
      svg: `<g class="step-frame" data-caption="Step 1: the component is shown. It is still loading its list, so there is no field yet.">${fr('render(&lt;Repairs load={load} save={save} /&gt;)', 'not there yet', no, 'Loading…', gr, 'not there yet', no, 'getByLabelText would throw an error here.')}</g>
        <g class="step-frame" data-caption="Step 2: findBy waits until the field is there. It is found by the words that stand beside it.">${fr('await screen.findByLabelText("What is broken?")', 'empty', bl, '', no, '2 repairs', gr, 'If the label belonged to no field, the test would end here, and rightly so.')}</g>
        <g class="step-frame" data-caption="Step 3: the user types. Each letter makes keydown, input and keyup, and the component draws itself again each time.">${fr('await user.type(field, "Ribbon is torn")', 'Ribbon is torn', bl, '', no, '2 repairs', gr, 'Without await, the test would go on before the last letter is there.')}</g>
        <g class="step-frame" data-caption="Step 4: the button is found by its role and its name, and pressed. A div with a click handler would not be found.">${fr('await user.click(getByRole("button", { name: "Add repair" }))', 'Ribbon is torn', bl, '', no, '2 repairs', gr, 'The request is on its way. The page has not changed yet.')}</g>
        <g class="step-frame" data-caption="Step 5: the new repair will come, so findBy again. It looks until the heading is there.">${fr('await screen.findByRole("heading", { name: "Ribbon is torn" })', 'empty', gr, 'Saved.', ok, '3 repairs', ok, 'No waiting time was guessed. It took as long as it took.')}</g>
        <g class="step-frame" data-caption="Step 6: now everything is there, so getBy is enough for the message.">${fr('expect(getByRole("status")).toHaveTextContent("Saved.")', 'empty', gr, 'Saved.', ok, '3 repairs', ok, 'The role status also says that a screen reader speaks it.')}</g>
        <g class="step-frame" data-caption="Step 7: the last check is what the user wants next: an empty field for the next repair.">${fr('expect(field).toHaveValue("")', 'empty', ok, 'Saved.', ok, '3 repairs', ok, 'Nothing in this test knows how the component is built.')}</g>`
    }],
    bigPicture: [
      'A test has two jobs. It must turn **red** when a person would have a problem. And it must stay **green** when nobody would notice anything. Most bad tests fail at the second job, and then at the first one too. This sounds like a matter of taste, so we measured it.',
      { figure: 'compare' },
      'We tested one small component twice. One set of tests finds things by role and name. The other one looks from the inside: class names, the third `ul`, one event in the form. Then we made nine changes. The second set was wrong in **eight of nine cases**. It is written on purpose in the way that you find in many old projects.',
      'React Testing Library has one rule, and everything follows from it: the more a test resembles the way the software is used, the more it is worth. So it gives you no access to state, and no easy way to call a function of the component. This is not missing. It is the idea.'
    ],
    stepsIntro: [
      'The first five steps are about one test. The last two are about traps, and about choosing tools.'
    ],
    steps: [
      {
        title: 'find things by role and name',
        body: [
          { figure: 'order' },
          '`getByRole("button", { name: "Add repair" })` asks two things at once. Is there something that **is** a button, for the keyboard and for a screen reader? And is it **called** so? If somebody makes a `<div onClick>` out of it, the test is red. This is the fault from the beginning of this guide.',
          'For fields, take `getByLabelText`. It proves that the label really belongs to the field. For lists with the same button in each row, look **inside** first: `within(list).getByRole(…)`. Better still: give each button its own name, "Done: Key E sticks". Then the test is easier, and so is life with a screen reader.',
          'If the only way to find something is `getByTestId`, first ask: how does a person find it? Often the answer is that they cannot, and the page needs a name there. For a map or a chart, a test id is fine.'
        ]
      },
      {
        title: 'say what you mean: is, is not, will be',
        body: [
          { figure: 'three' },
          '`getBy` finds exactly one thing or throws. The error is useful: it lists the roles and names that **are** there. So never write `expect(queryByRole(…)).toBeInTheDocument()`. If the thing is missing, you only learn "null", and not what is there in its place.',
          '`queryBy` has one use: to say that something is **not** there. But take care: right after a click, a thing may not be there **yet**. "There is no error" is always true at the beginning. So first wait for what should come, and then check what must not be there. If something has to go away, take `await waitForElementToBeRemoved(…)`.'
        ]
      },
      {
        title: 'act like a hand, and wait for it',
        body: [
          { figure: 'events' },
          'Call `userEvent.setup()` once in each test, and put `await` before each step. A real click is a small story: the pointer goes down, the focus moves, the pointer goes up, then comes the click. `fireEvent` makes only the last event.',
          'The difference is not only beauty. In our trap file, `fireEvent` wrote six letters into a field with `maxLength={3}`, and it changed a field with `readOnly`. No person can do this. `userEvent` stopped at three letters. And it refuses to click on something with `pointer-events: none`, with a clear message.',
          'One thing that you often read is not true, by the way: that `fireEvent` can press a disabled button. We tried it, and React did not call the handler. The test was green for another reason: it never touched the button at all, but sent `submit` directly to the form.'
        ]
      },
      {
        title: 'check what a person gets',
        body: [
          'What is the result for the user? A new line in the list, a message, an empty field. Check these. Do not check that `setList` was called, or how often the component was drawn.',
          'For the border of the component, a mock function is right: `expect(save).not.toHaveBeenCalled()` says that nothing was sent. That is behaviour too, only on the other side.',
          'Take `toBeVisible` and not `toBeInTheDocument` for things that a person must see. In our experiment, a message with `display: none` was in the document. The user would never have seen it. The library `jest-dom` gives you these checks, and it works with Vitest as well.',
          '**Snapshots** of the whole HTML are the opposite of all this. They turn red at every change, nobody reads 300 lines, and everybody presses the key for "update".'
        ]
      },
      {
        title: 'wait for things, never for time',
        body: [
          '`await sleep(500)` is wrong in both directions. On a slow machine it is too short, and on a quick one it is wasted. `findBy` looks every 50 milliseconds and after each change of the page, for up to a second. So it is as quick as the page allows.',
          'For something that is not an element, there is `waitFor(() => expect(save).toHaveBeenCalled())`. The function inside runs **many times**. So only checks belong there, and never an action. We put a click into it, and it was pressed **six times** before the test was satisfied.',
          'And the warning "not wrapped in act(…)"? React says: something has changed after the test had stopped looking. Do not silence it by wrapping things in `act`. Usually an `await` is missing, or the last line does not wait for the end of a request. Wait for what appears at the end, and the warning is gone.'
        ]
      },
      {
        title: 'move the clock without hanging',
        body: [
          { figure: 'clock' },
          'The hints below the field come after a pause of 300 milliseconds. The test should not really wait, so it takes a **fake clock**. And then the click hangs until the test gives up. This has cost many people an evening.',
          'The reason: after each step, `userEvent` and React Testing Library wait for a very short moment, with a timer. The clock stands still, so this moment never ends. Most advice says: give `advanceTimers` to `userEvent.setup`. For **Jest**, this is the way in the documentation. With **Vitest** it was not enough, because React Testing Library moves the clock only if it finds something called `jest`.',
          'The simple answer for Vitest is `vi.useFakeTimers({ shouldAdvanceTime: true })`. The clock goes on by itself in real time, and you can also jump: `await vi.advanceTimersByTimeAsync(300)`. And in `afterEach`, always `vi.useRealTimers()`, or the next test gets the clock that stands still.'
        ]
      },
      {
        title: 'keep tests apart, and choose the runner',
        body: [
          { stepper: 'run' },
          'Each test shows its own component, with its own data. A small function `open()` at the top does this and returns `user`. If your app needs a router, a language and a store for data, build them **new** in this function each time. A shared cache is the most frequent reason why a test is green alone and red among others.',
          '**Vitest or Jest?** The commands are nearly the same: `vi.fn()` and `jest.fn()`. If your project is built with Vite, take Vitest: it uses the same settings and understands modules and TypeScript without help. If you have a large project with Jest 30 that works, leave it. For React Native, Jest is still the usual way.',
          'Both use jsdom here, and jsdom has no layout. Vitest can also run the same tests in a **real browser**, with its browser mode. It is slower, but it sees whether something is covered. A mix is sensible: most in jsdom, and the parts that depend on size and scrolling in a browser.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to write when' },
      { table: { title: 'From a sentence to a line', head: ['You want to say', 'Write'], rows: [['the button is there', '`getByRole("button", { name: "Add repair" })`'], ['the error is not there', '`expect(queryByRole("alert")).not.toBeInTheDocument()`'], ['the message will come', '`await findByText("Saved.")`'], ['the third row has a button', '`within(row).getByRole("button")`'], ['the hint disappears', '`await waitForElementToBeRemoved(() => queryByText("…"))`'], ['the function was called', '`await waitFor(() => expect(save).toHaveBeenCalledOnce())`'], ['the user goes on with the keyboard', '`await user.tab()`, `await user.keyboard("{Enter}")`']] } },
      { callout: { kind: 'staff', paras: ['If you do not know which role something has, write `screen.getByRole("")` for a moment. The error shows all roles and names on the page. It is the quickest way to see your page as a screen reader does.'] } }
    ],
    staffIntro: 'A senior answer adds four things: how to move an old collection of tests, one door for all tests, speed, and when it is right to test from the inside.',
    staffPoints: [
      { title: 'Moving 900 old tests', body: [
        'Many projects still have tests that look at state and at names of classes. Rewriting them all in one go helps nobody. Choose by **trouble**: which ones were red in the last months although nothing was broken? Those first. For a new test there is a rule in the linter, `eslint-plugin-testing-library`, that forbids `querySelector` and a forgotten `await`. And whoever changes a component writes its tests new, in the same change. After half a year, the rest is small enough for two days of work.'
      ] },
      { title: 'One door for all tests', body: [
        'If each file imports `render` from the library and builds its own providers, a new provider means changing 200 files. So there is **one** file of your own, `test/app.jsx`, that exports `open()`, `screen` and `user`. It contains the router, the language, the data store without repeated tries, and a check that fails the test if something was written to `console.error`. This last line finds forgotten waits and wrong keys on the first day.'
      ] },
      { title: 'When it gets slow', body: [
        '`getByRole` is more expensive than other queries, because it works out for each element whether it is visible and how it is called. On our machine, it took 28 milliseconds with 1,000 buttons on the page, and `getByText` 14. With 20 rows this does not matter. So show 20 rows in the test and not 1,000. If a query is still slow, look inside of one part with `within`. The option `{ hidden: true }` leaves out the check for visibility, and with it a part of what makes the query valuable.'
      ] },
      { title: 'When the inside is right', body: [
        'A hook that is used in many places, or a rule such as "which key moves where", may be tested alone, with `renderHook` or as a plain function. Its users are other **programmers**, and for them the function is the surface. But do not do this because a component is hard to test from the outside. This difficulty tells you something: usually, the component does too much, or the page has no names.'
      ] }
    ],
    walks: [
      { label: 'Repairs.jsx: the component', lang: 'jsx',
        code: `import { useEffect, useState } from 'react';

const noHints = async () => [];                 // outside: a new function in each render would start the effect again

export function Repairs({ load, save, wait = 300, suggest = noHints }) {
  const [list, setList] = useState(null);
  const [text, setText] = useState('');
  const [hints, setHints] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => { load().then(setList, () => setMessage('The list could not be loaded.')); }, [load]);
  useEffect(() => {
    if (text.length < 3) { setHints([]); return; }
    const timer = setTimeout(() => suggest(text).then(setHints), wait);
    return () => clearTimeout(timer);
  }, [text, wait, suggest]);

  async function add(event) {
    event.preventDefault();
    if (!text.trim()) { setMessage('Please say what is broken.'); return; }
    try {
      const repair = await save({ fault: text.trim() });
      setList(old => [...old, repair]); setText(''); setMessage('Saved.');
    } catch { setMessage('Not saved. Your text is still there.'); }
  }

  if (!list && !message) return <p>Loading…</p>;
  return (
    <section className="repairs">
      <h2>Repairs</h2>
      <form className="repairs-form" onSubmit={add}>
        <label htmlFor="fault">What is broken?</label>
        <input id="fault" className="repairs-input" value={text} list="hints" onChange={e => setText(e.target.value)} />
        <button className="repairs-add">Add repair</button>
      </form>
      {hints.length > 0 && <ul aria-label="Known faults">{hints.map(h => <li key={h}>{h}</li>)}</ul>}
      <p role={message.startsWith('Saved') ? 'status' : 'alert'}>{message}</p>
      <ul aria-label="Open repairs">
        {list?.map(r => (
          <li key={r.id}>
            <h3>{r.fault}</h3>
            <button aria-label={\`Done: \${r.fault}\`} onClick={() => setList(old => old.filter(x => x.id !== r.id))}>Done</button>
          </li>
        ))}
      </ul>
    </section>
  );
}`,
        notes: [
          '`noHints` stands outside for a reason. In the first version it was written as a default value in the brackets. That made a new function at each render, the effect started again each time, and the test ran for ever. The test found it before anybody saw the page.',
          'Each "Done" button has a name of its own. For a screen reader, five buttons called "Done" are a riddle.'
        ] },
      { label: 'repairs.test.jsx: like a user', lang: 'jsx',
        code: `import '@testing-library/jest-dom/vitest';
import { afterEach, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Repairs } from './Repairs.jsx';

afterEach(() => { cleanup(); vi.useRealTimers(); });

function open({ save = async r => ({ id: 9, ...r }), ...rest } = {}) {
  const load = async () => [{ id: 1, fault: 'Key E sticks' }, { id: 2, fault: 'Bell is silent' }];
  render(<Repairs load={load} save={save} {...rest} />);
  return { user: userEvent.setup() };
}

test('a new repair appears in the list', async () => {
  const { user } = open();
  await user.type(await screen.findByLabelText('What is broken?'), 'Ribbon is torn');
  await user.click(screen.getByRole('button', { name: 'Add repair' }));
  expect(await screen.findByRole('heading', { name: 'Ribbon is torn' })).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('Saved.');
  expect(screen.getByLabelText('What is broken?')).toHaveValue('');
});

test('with an empty field nothing is saved', async () => {
  const save = vi.fn(), { user } = open({ save });
  await user.click(await screen.findByRole('button', { name: 'Add repair' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Please say what is broken.');
  expect(save).not.toHaveBeenCalled();
});

test('when saving fails, the text stays', async () => {
  const { user } = open({ save: async () => { throw new Error('offline'); } });
  await user.type(await screen.findByLabelText('What is broken?'), 'Ribbon is torn{Enter}');
  expect(await screen.findByRole('alert')).toHaveTextContent('Not saved');
  expect(screen.getByLabelText('What is broken?')).toHaveValue('Ribbon is torn');
});

test('done takes away the right one', async () => {
  const { user } = open(), list = await screen.findByRole('list', { name: 'Open repairs' });
  await user.click(within(list).getByRole('button', { name: 'Done: Key E sticks' }));
  expect(screen.queryByRole('heading', { name: 'Key E sticks' })).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Bell is silent' })).toBeVisible();
});

test('hints come once, after a pause in typing', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });                    // without this word, every click would hang
  const suggest = vi.fn(async () => ['Ribbon is worn', 'Ribbon is torn']), { user } = open({ suggest });
  await user.type(await screen.findByLabelText('What is broken?'), 'Ribbon');
  expect(suggest).not.toHaveBeenCalled();
  await act(() => vi.advanceTimersByTimeAsync(300));
  expect(suggest).toHaveBeenCalledExactlyOnceWith('Ribbon');
  expect(within(screen.getByRole('list', { name: 'Known faults' })).getAllByRole('listitem')).toHaveLength(2);
});`,
        notes: [
          '`open()` is the only place that knows how the component is started.',
          'In the third test, Enter sends the form. So the keyboard is tested as well.',
          'The last test needs the fake clock, and `shouldAdvanceTime` so that nothing hangs.'
        ] },
      { label: 'inside.test.jsx: how not to do it', lang: 'jsx',
        code: `// The same four things, tested from the inside. This is how NOT to do it.
import { afterEach, expect, test } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Repairs } from './Repairs.jsx';

afterEach(cleanup);
const load = async () => [{ id: 1, fault: 'Key E sticks' }, { id: 2, fault: 'Bell is silent' }];
const open = async (save = async r => ({ id: 9, ...r })) => { let view; await act(async () => { view = render(<Repairs load={load} save={save} />); }); return view.container; };

test('adds', async () => {
  const c = await open();
  fireEvent.change(c.querySelector('.repairs-input'), { target: { value: 'Ribbon is torn' } });
  await act(async () => { fireEvent.submit(c.querySelector('.repairs-form')); });
  expect(c.querySelectorAll('ul:last-child li')).toHaveLength(3);
});
test('empty', async () => {
  const c = await open();
  await act(async () => { fireEvent.submit(c.querySelector('form.repairs-form')); });
  expect(c.querySelector('section.repairs > p').textContent).toBe('Please say what is broken.');
});
test('fails', async () => {
  const c = await open(async () => { throw new Error('offline'); });
  fireEvent.change(c.querySelector('.repairs-input'), { target: { value: 'Ribbon is torn' } });
  await act(async () => { fireEvent.submit(c.querySelector('.repairs-form')); });
  expect(c.querySelector('.repairs-input').value).toBe('Ribbon is torn');
});
test('done', async () => {
  const c = await open();
  fireEvent.click(c.querySelector('ul:last-child li:first-child button'));
  expect(c.querySelectorAll('ul:last-child li')).toHaveLength(1);
});`,
        notes: ['All four tests are green. Look what they never touch: the button, the label, and whether anything can be seen.'] },
      { label: 'changes.mjs: who turns red, and when?', lang: 'js',
        code: `// Four harmless changes and five real faults. Which tests turn red?
import { copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { join } from 'node:path';

const lab = new URL('..', import.meta.url).pathname, here = join(lab, 'repair');
const CHANGES = [
  ['harmless', 'other names of classes', s => s.replaceAll('"repairs-', '"rp-')],
  ['harmless', 'a frame around the message', s => s.replace('<p role={', '<div><p role={').replace('{message}</p>', '{message}</p></div>')],
  ['harmless', 'the list is an <ol> now', s => s.replace('<ul aria-label="Open repairs">', '<ol aria-label="Open repairs">').replace('))}\\n      </ul>', '))}\\n      </ol>')],
  ['harmless', 'an icon in the button', s => s.replace('>Add repair<', '><svg aria-hidden="true" /> <span>Add repair</span><')],
  ['fault', 'the button is only a <div>', s => s.replace('<button className="repairs-add">Add repair</button>', '<div className="repairs-add">Add repair</div>')],
  ['fault', 'the button is always switched off', s => s.replace('<button className="repairs-add"', '<button disabled className="repairs-add"')],
  ['fault', 'the label belongs to no field', s => s.replace(' htmlFor="fault"', '')],
  ['fault', '"Saved." is hidden', s => s.replace('<p role={', "<p style={{ display: message === 'Saved.' ? 'none' : undefined }} role={")],
  ['fault', '"Done" takes away the others', s => s.replace('x.id !== r.id', 'x.id === r.id')],
];
const run = (dir, file) => new Promise(done => execFile(join(lab, 'node_modules/.bin/vitest'), ['run', '--root', dir, '--config', join(lab, 'vitest.config.mjs'), file], { cwd: lab }, error => done(error ? 'red' : 'green')));

const original = await readFile(join(here, 'Repairs.jsx'), 'utf8');
async function check([kind, name, change]) {
  const text = change(original); if (text === original) throw new Error('nothing changed: ' + name);
  const dir = await mkdtemp(join(lab, 'try-'));
  try {
    for (const f of ['repairs.test.jsx', 'inside.test.jsx']) await copyFile(join(here, f), join(dir, f));
    await writeFile(join(dir, 'Repairs.jsx'), text);
    return [kind, name, await run(dir, 'repairs'), await run(dir, 'inside')];
  } finally { await rm(dir, { recursive: true }); }
}
console.log('kind      change                               like a user   from the inside');
for (let i = 0; i < CHANGES.length; i += 3)
  for (const [k, n, a, b] of await Promise.all(CHANGES.slice(i, i + 3).map(check))) console.log(k.padEnd(10) + n.padEnd(37) + a.padEnd(14) + b);`,
        notes: [
          'It makes nine copies, changes one thing in each, and runs both files. The figure at the top is its output.',
          'Try it with a component of your own. It is the best way to end a discussion about style.'
        ] },
      { label: 'traps.test.jsx: small experiments', lang: 'jsx',
        code: `// Small experiments. Each one shows a trap, with the numbers that really came out.
import '@testing-library/jest-dom/vitest';
import { useState } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, configure, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

afterEach(() => { cleanup(); vi.useRealTimers(); });
const log = (...a) => console.log('>>', ...a);          // run with --reporter=verbose to see it

test('events of one letter', async () => {
  const seen = []; const note = e => seen.push(e.type);
  const watch = input => ['pointerdown', 'mousedown', 'focus', 'pointerup', 'click', 'keydown', 'beforeinput', 'input', 'keyup', 'change'].forEach(t => input.addEventListener(t, note));
  render(<input aria-label="a" />); watch(screen.getByLabelText('a'));
  fireEvent.input(screen.getByLabelText('a'), { target: { value: 'E' } });
  log('fireEvent:', seen.join(' ')); seen.length = 0;
  await userEvent.type(screen.getByLabelText('a'), 'E');
  log('userEvent:', seen.join(' '));
});

test('disabled, and covered by pointer-events', async () => {
  const hit = vi.fn(); const user = userEvent.setup();
  render(<><button disabled onClick={hit}>a</button><button style={{ pointerEvents: 'none' }} onClick={hit}>b</button><input aria-label="x" readOnly maxLength={3} defaultValue="" /><input aria-label="y" maxLength={3} /></>);
  fireEvent.click(screen.getByText('a')); log('fireEvent on disabled:', hit.mock.calls.length);
  await user.click(screen.getByText('a')); log('userEvent on disabled:', hit.mock.calls.length);
  fireEvent.click(screen.getByText('b')); log('fireEvent, pointer-events none:', hit.mock.calls.length);
  await user.click(screen.getByText('b')).catch(e => log('userEvent, pointer-events none:', e.message.split('\\n')[0]));
  fireEvent.change(screen.getByLabelText('y'), { target: { value: 'abcdef' } }); log('fireEvent, maxLength 3:', screen.getByLabelText('y').value);
  await user.clear(screen.getByLabelText('y')); await user.type(screen.getByLabelText('y'), 'abcdef'); log('userEvent, maxLength 3:', screen.getByLabelText('y').value);
  fireEvent.change(screen.getByLabelText('x'), { target: { value: 'abc' } }); log('fireEvent, readOnly:', screen.getByLabelText('x').value);
});

test('a click inside waitFor', async () => {
  let clicks = 0;
  function Late() { const [on, set] = useState(false); return <><button onClick={() => { clicks++; setTimeout(() => set(true), 220); }}>go</button>{on && <p>there</p>}</>; }
  render(<Late />);
  await waitFor(() => { fireEvent.click(screen.getByText('go')); screen.getByText('there'); });
  log('clicks inside waitFor:', clicks);
});

test('in the document is not the same as visible', () => {
  render(<p style={{ display: 'none' }}>Saved</p>);
  expect(screen.getByText('Saved')).toBeInTheDocument();
  expect(screen.getByText('Saved')).not.toBeVisible();
  expect(screen.queryByRole('paragraph')).toBe(null);          // hidden things have no role
});

// Fake time: which setting lets a click and a findBy come to an end?
const realTimeout = globalThis.setTimeout;
const ended = work => Promise.race([work.then(() => 'works', e => 'fails: ' + e.message.split('\\n')[0]), new Promise(r => realTimeout(() => r('hangs'), 700))]);
function Late() { const [on, set] = useState(false); return <><button onClick={() => setTimeout(() => set(true), 300)}>go</button>{on && <p>there</p>}</>; }

describe.each([
  ['nothing', {}, () => ({}), false],
  ['advanceTimers', {}, () => ({ advanceTimers: vi.advanceTimersByTime }), false],
  ['shouldAdvanceTime', { shouldAdvanceTime: true }, () => ({}), false],
  ['both', { shouldAdvanceTime: true }, () => ({ advanceTimers: vi.advanceTimersByTime }), false],
  ['advanceTimers and globalThis.jest = vi', {}, () => ({ advanceTimers: vi.advanceTimersByTime }), true],
])('fake timers with %s', (name, timers, options, jestName) => {
  test('click, then findBy', async () => {
    if (jestName) globalThis.jest = vi;
    vi.useFakeTimers(timers);
    render(<Late />);
    const user = userEvent.setup(options());
    log(name, '| click:', await ended(user.click(screen.getByText('go'))));
    log(name, '| findBy:', await ended(screen.findByText('there')));
    delete globalThis.jest;
  });
});`,
        notes: [
          'It printed: `clicks inside waitFor: 6`, `fireEvent, maxLength 3: abcdef`, `userEvent, maxLength 3: abc`, `fireEvent on disabled: 0`.',
          'All files ran with Vitest 5.1.2, React 19.3.1, React Testing Library 16.3.3, user-event 14.6.15 and jest-dom 8.0.0 on Node 24. The behaviour of Jest itself was not tried here.'
        ] }
    ],
    demos: [
      {
        title: 'Three ways to find the button',
        intro: 'Change the page. The three searches run again after each change, on the small page below.',
        markup: `<div class="demo-controls"><label class="rq-check"><input type="checkbox" class="rq-class"> new names of classes</label><label class="rq-check"><input type="checkbox" class="rq-div"> a div in place of the button</label><label class="rq-check"><input type="checkbox" class="rq-icon"> only an icon, no name</label><label class="rq-check"><input type="checkbox" class="rq-hide"> hidden with CSS</label></div>
          <div class="demo-stage"><div class="rq-page"></div><ul class="rq-list"></ul></div><p class="demo-readout rq-read" aria-live="polite"></p>`,
        css: '.rq-check{flex-direction:row!important;align-items:center;gap:6px!important}.rq-page{border:1px dashed #8791a7;border-radius:8px;padding:14px;min-height:36px;margin-bottom:12px}.rq-page div{display:inline-block;border:1px solid #8791a7;border-radius:6px;padding:7px 12px;cursor:pointer}.rq-page .rq-gone{display:none}.rq-list{list-style:none;margin:0;padding:0;display:grid;gap:7px}.rq-list li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;border:2px solid #f87171;border-radius:8px;padding:6px 11px}.rq-list li.rq-ok{border-color:#4ade80}:root[data-theme="light"] .rq-list li{border-color:#b91c1c}:root[data-theme="light"] .rq-list li.rq-ok{border-color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = c => $('.rq-' + c).checked;
          function draw() {
            const thing = G.el(on('div') ? 'div' : 'button', { class: (on('class') ? 'rp-add' : 'repairs-add') + (on('hide') ? ' rq-gone' : '') }, on('icon') ? '+' : 'Add repair'); if (!on('div')) thing.type = 'button';
            G.put($('.rq-page'), thing);
            const page = $('.rq-page'), visible = e => getComputedStyle(e).display !== 'none', named = e => e.textContent === 'Add repair';
            const found = [['querySelector(".repairs-add")', !!page.querySelector('.repairs-add')], ['getByText("Add repair")', [...page.children].some(named)], ['getByRole("button", { name: "Add repair" })', [...page.querySelectorAll('button')].some(e => visible(e) && named(e))]];
            G.put($('.rq-list'), ...found.map(([t, y]) => G.el('li', { class: y ? 'rq-ok' : '' }, G.el('code', {}, t), G.el('strong', {}, y ? 'finds it' : 'red'))));
            const person = !on('div') && !on('icon') && !on('hide'), wrong = found.filter(([, y]) => y !== person).length;
            G.put($('.rq-read'), (person ? 'A person with a keyboard can use the button. ' : 'A person with a keyboard or a screen reader has a problem. ') + (wrong ? wrong + ' of 3 searches say the opposite.' : 'All three searches are right.'));
          }
          ['.rq-class', '.rq-div', '.rq-icon', '.rq-hide'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Only the last search is right each time. The demo has its own small version of the three searches, for exactly this page.'
      },
      {
        title: 'Now, never, or soon?',
        intro: 'After a click, a message comes from the server. Choose how long it takes and how the test asks for it.',
        markup: `<div class="demo-controls"><label>The message comes after <input type="range" class="rw-ms" min="0" max="1400" step="50" value="300"></label><label>The test writes <select class="rw-how"><option value="get">getByText("Saved.")</option><option value="query">expect(queryByText("Error")).toBe(null)</option><option value="sleep">await sleep(500), then getByText</option><option value="find">await findByText("Saved.")</option></select></label></div>
          <div class="demo-stage"><div class="rw-line"><span class="rw-mark"></span><span class="rw-look"></span></div><div class="rw-scale"><span>0 ms</span><span>500</span><span>1,000</span><span>1,500</span></div></div><p class="demo-readout rw-read" aria-live="polite"></p>`,
        css: '.rw-line{position:relative;height:44px;border-bottom:2px solid #8791a7;margin:0 10px}.rw-mark{position:absolute;bottom:0;width:4px;height:36px;background:#4ade80}.rw-look{position:absolute;bottom:0;height:16px;min-width:6px;background:repeating-linear-gradient(90deg,#60a5fa 0 4px,transparent 4px 9px);border-right:4px solid #60a5fa;box-sizing:border-box}:root[data-theme="light"] .rw-mark{background:#15803d}:root[data-theme="light"] .rw-look{background:repeating-linear-gradient(90deg,#1d4ed8 0 4px,transparent 4px 9px);border-color:#1d4ed8}.rw-scale{display:flex;justify-content:space-between;font-size:.8em;margin-top:4px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const ms = +$('.rw-ms').value, how = $('.rw-how').value, seen = Math.max(0, Math.ceil(ms / 50) * 50);
            const end = how === 'get' || how === 'query' ? 0 : how === 'sleep' ? 500 : Math.min(1000, seen), ok = how === 'query' ? true : how === 'find' ? ms <= 1000 : ms <= end;
            $('.rw-mark').style.left = ms / 15 + '%'; $('.rw-look').style.width = end / 15 + '%';
            const text = { get: ok ? 'Green, but only because the message was there at once.' : 'Red. The message comes later, and the test does not wait.', query: 'Green, always. It asks at 0 ms, when nothing could have gone wrong yet. This check says nothing.', sleep: ok ? 'Green after 500 ms. ' + (500 - ms) + ' ms of it were wasted.' : 'Red. The machine was slower today.', find: ok ? 'Green after about ' + end + ' ms, as soon as the message is there.' : 'Red after 1,000 ms. Now it is a real question why this takes so long.' }[how];
            G.put($('.rw-read'), 'The message comes after ' + ms + ' ms. ' + text);
          }
          $('.rw-ms').addEventListener('input', draw); $('.rw-how').addEventListener('change', draw); draw();
        },
        read: 'The green line is the message, the blue one shows how long the test looks. Only `findBy` ends where the message is.'
      }
    ],
    mistakes: [
      { wrong: 'I look for `.repairs-add`, because it is short.', right: 'Tidying up breaks it, and a dead button does not. Look for role and name.' },
      { wrong: '`expect(queryByRole("alert")).toBeInTheDocument()`', right: 'Take `getByRole`. Its error tells you what is on the page.' },
      { wrong: 'After the click: "there is no error", and the test ends.', right: 'At this moment, nothing could be there. First wait for the success.' },
      { wrong: 'A click stands inside of `waitFor`.', right: 'It is repeated. In our experiment, six times. Only checks belong there.' },
      { wrong: 'The warning about `act` is silenced with `act`.', right: 'An `await` is missing. Wait for what appears at the end.' },
      { wrong: 'With fake timers in Vitest, `advanceTimers` is enough.', right: 'It hung in our test. Use `shouldAdvanceTime: true`.' },
      { wrong: 'A snapshot of the page checks everything.', right: 'It checks everything and says nothing. Write down what must be true.' }
    ],
    say: [
      'I test a component as its user would use it. I find things by role and name, so the test also proves that the keyboard and a screen reader can find them.',
      '`getBy` means it is there, `queryBy` is only for saying that it is not there, and `findBy` waits for it. I never wait for a fixed time.',
      'I act with `userEvent` and `await`, because it makes all events of a real click and respects things like `readOnly`. I check what the user sees, and at the border, what was sent.',
      'Such tests stay green when I tidy up and turn red when a person has a problem. They run in jsdom, so for layout and covered buttons I need a real browser.'
    ],
    follow: [
      ['How do you test a component that loads data itself?', 'I do not replace the function that loads, and I do not pretend `fetch`. I let the real code run and answer at the network, with MSW. The next guide shows this. If the component gets its data as a property, as in our example, a small function is enough. For the store of data, such as TanStack Query, I make a new client for each test and switch off repeated tries, so that an error appears at once.'],
      ['How do you test that a dialog keeps the focus inside?', 'With the keyboard: `await user.tab()` several times, and then `expect(closeButton).toHaveFocus()`. After Escape, the focus must be back on the button that opened it. jsdom does this well for simple cases. For the native `<dialog>` it is too weak, so one test in a real browser belongs to it.'],
      ['Would you test every state of a component from a library again?', 'No. If I use a date picker from a library, I trust that its arrow keys work. I test **my** side: that the chosen date reaches my form, and that a wrong date shows my message. If it is our own library, the full tests live there, once, and not in each app.'],
      ['The text of the button changes often, and it exists in seven languages. Do your tests break?', 'The test runs in one fixed language, with the real sentences. If "Add repair" becomes "New repair", some tests are red, and I think this is right: somebody has changed what people read. To keep it small, names that appear in many tests stand in one place. I would not use the ids of the translations in the test, because then nobody notices when a sentence is missing.'],
      ['How do you find out why a test fails only on the server?', 'First I let it run alone, then all of them in another order. If it is only red among others, something is shared: a cache, a clock, a mock that was not reset. If it is red under load, it waits for time and not for a thing, or a query is slow, and the limit of one second is too short for that machine. `screen.debug()` at the place of the error shows the page. I raise the limit only when I know what is slow.']
    ],
    quiz: [
      ['Which query do you use for a text field with a label?', '`getByLabelText`, or `getByRole("textbox", { name: … })`. Both prove that the label belongs to it.'],
      ['When do you use `queryBy`?', 'Only to check that something is not there.'],
      ['A message appears after a request. What do you write?', '`await screen.findByText(…)`. It waits until the message is there.'],
      ['Somebody replaces the button by a `<div>` with a click handler. Which test notices?', 'One that looks for the role `button`. A test with a class name or only with the text does not.'],
      ['Why must a click not stand inside of `waitFor`?', 'The function is run again and again until the check is right, so the click is repeated.'],
      ['With Vitest and a fake clock, `user.click` hangs. What helps?', '`vi.useFakeTimers({ shouldAdvanceTime: true })`.'],
      ['`toBeInTheDocument` is green, but the user sees nothing. How can that be?', 'The element is hidden with CSS. `toBeVisible` would have noticed it.']
    ],
    takeaways: [
      'Red when a person has a problem, green when nobody would notice.',
      'Role and name first. A test id only at the end.',
      '`getBy` is there, `queryBy` is not there, `findBy` will come.',
      '`userEvent`, with `await`, once per test.',
      'Wait for things, not for time. Only checks in `waitFor`.',
      'Vitest with a fake clock: `shouldAdvanceTime`.',
      'Check what is visible, not what is in the state.',
      'jsdom sees no layout. Keep a few tests for a real browser.'
    ],
    related: ['frontend-testing-strategy', 'mock-network-msw', 'test-what', 'accessibility-testing-ci-axe', 'react-basics'],
    staff: [
      'Move the most annoying old tests first, and let the linter guard the new ones.',
      'Have one file through which all tests start the app.',
      'Let a test fail when something is written to `console.error`.',
      'If a component is hard to test from outside, look at the component.'
    ],
    sources: [
      ['Testing Library: Guiding principles', 'https://testing-library.com/docs/guiding-principles'],
      ['Testing Library: About queries, and their priority', 'https://testing-library.com/docs/queries/about'],
      ['Testing Library: user-event', 'https://testing-library.com/docs/user-event/intro'],
      ['Testing Library: Using fake timers', 'https://testing-library.com/docs/using-fake-timers'],
      ['Testing Library: Async methods', 'https://testing-library.com/docs/dom-testing-library/api-async'],
      ['Kent C. Dodds: Common mistakes with React Testing Library', 'https://kentcdodds.com/blog/common-mistakes-with-react-testing-library'],
      ['Vitest: vi.useFakeTimers', 'https://vitest.dev/api/vi.html'],
      ['Vitest: Browser mode', 'https://vitest.dev/guide/browser/']
    ],
    portal: {
      good: [
        'Test what a user sees: `getByRole` with name first, then label, text, test id last. `getBy` = there now, `queryBy` = only for absence, `findBy` = will come. `await userEvent`, assert visible results, never class names, state or full snapshots.',
        'Traps: only assertions in `waitFor` (a click there ran 6 times); act warning = missing await; Vitest fake timers hang with `advanceTimers` alone, use `vi.useFakeTimers({ shouldAdvanceTime: true })`; `toBeVisible` over `toBeInTheDocument`; jsdom has no layout.'
      ],
      code: { lang: 'jsx', tags: ['testing', 'react'], src: "import '@testing-library/jest-dom/vitest';\nimport { afterEach, expect, test, vi } from 'vitest';\nimport { cleanup, render, screen } from '@testing-library/react';\nimport userEvent from '@testing-library/user-event';\nimport { Repairs } from './Repairs.jsx';\n\nafterEach(() => { cleanup(); vi.useRealTimers(); });\n\nfunction open({ save = async r => ({ id: 9, ...r }) } = {}) {      // the only place that knows how it starts\n  render(<Repairs load={async () => []} save={save} />);\n  return { user: userEvent.setup() };\n}\n\ntest('when saving fails, the text stays', async () => {\n  const { user } = open({ save: async () => { throw new Error('offline'); } });\n  await user.type(await screen.findByLabelText('What is broken?'), 'Ribbon is torn{Enter}');\n  expect(await screen.findByRole('alert')).toHaveTextContent('Not saved');   // wait for what comes\n  expect(screen.getByLabelText('What is broken?')).toHaveValue('Ribbon is torn');\n  expect(screen.queryByRole('status')).not.toBeInTheDocument();              // only now: what must not be there\n});\n\n// Vitest and a fake clock: without this option, every click hangs\n// vi.useFakeTimers({ shouldAdvanceTime: true });  await vi.advanceTimersByTimeAsync(300);" }
    }
  });
})();
