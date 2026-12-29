(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('rtl-jest-vitest-behaviour', {
    schema: 3,
    id: 'rtl-jest-vitest-behaviour',
    track: 'testing',
    order: 3,
    level: 'Medium',
    title: 'React Testing Library and Jest or Vitest: test behaviour the way a user sees it',
    concepts: ['testing', 'react', 'accessibility', 'js'],
    verified: '2026-12-29',
    goal: 'After this guide you can test a React component the way a person uses it, and avoid tests that hang or break for no reason.',
    ask: ['Which **query** do you use first, and why?', 'What is the difference between **`getBy`**, **`queryBy`** and **`findBy`**?', 'Why **`userEvent`** and not `fireEvent`?', 'A test with **fake timers** hangs for ever. What is wrong?'],
    plain: 'You have written a form in React. A test should check whether it works, without you having to click through it by hand. How do you find the button in the test, how do you press it, and how do you check the result?',
    start: {
      know: 'You know React with state and events, and what `expect` does.',
      need: 'We use two tools. **Vitest** (or Jest) runs the tests. **React Testing Library** shows the component and helps to find things. The most important rule: test what a person **sees**, not how it is built inside.'
    },
    words: [
      ['Vitest, Jest', 'Programs that run tests. They are used almost in the same way.'], ['React Testing Library', 'Shows components in a test and finds elements.'], ['jsdom', 'A pretend browser without a picture. In it the tests run.'], ['Query', 'A function that looks for an element, for example `getByRole`.'], ['Role', 'What an element is: `button`, `textbox`, `heading`.'], ['Accessible name', 'How it is called: the text of the button, the label of the field.'], ['userEvent', 'Types and clicks like a person.'], ['waitFor', 'Repeats a check until it is right.'], ['Mock function', 'A pretend function that remembers its calls: `vi.fn()`.'], ['Fake timers', 'A clock that you move forward yourself.'],
      ['within', 'Search only inside of one element.'],
      ['Wrapper', 'Components around the one that is tested, for example providers.']
    ],
    big: [
      { figure: 'three' },
      'Almost every test consists of these three parts. In between there is often a short wait, because the page needs a moment.'
    ],
    lesson: [
      {
        title: 'The first test',
        body: [
          { word: ['Vitest, Jest', 'You write files that end in `.test.jsx`. With `npx vitest` they run, and again with every change.'] },
          { word: ['React Testing Library', '`render` shows the component, `screen` looks around on it.'] },
          { lines: { title: 'Counter.test.jsx', lang: 'jsx', rows: [
            ['import { render, screen } from \'@testing-library/react\';', '`render` shows a component, and `screen` finds things on the page.'],
            ['import userEvent from \'@testing-library/user-event\';', 'A helper that clicks and types like a person.'],
            ['import { expect, test } from \'vitest\';', 'The test function and the check.'],
            ['import { Counter } from \'./Counter\';', 'The component that we test.'],
            ['test(\'counts up\', async () => {', 'The name says what the user can expect.'],
            ['  render(<Counter />);', 'First step: show it.'],
            ['  await userEvent.click(screen.getByRole(\'button\', { name: \'More\' }));', 'Second step: click on the button that is called "More".'],
            ['  expect(screen.getByRole(\'status\')).toHaveTextContent(\'1\');', 'Third step: the display must show 1.'],
            ['});', '']
          ] } },
          { word: ['jsdom', 'No real browser opens. jsdom copies the DOM, but has **no layout**: it does not know where something is, or whether it is covered.'] },
          { think: { q: 'Why does the test not say `expect(state).toBe(1)`?', a: 'A person does not see the state. If you later use `useReducer` instead of `useState`, the test should stay green.' } }
        ]
      },
      {
        title: 'Find things by role and name',
        body: [
          { word: ['Query', 'There are several ways to look for an element. Take the first one that fits:'] },
          { table: { title: 'The order', head: ['Query', 'For what'], rows: [['`getByRole(\'button\', { name: \'Save\' })`', 'almost everything'], ['`getByLabelText(\'Email\')`', 'fields in forms'], ['`getByText(\'No results\')`', 'texts without a role'], ['`getByTestId(\'chart\')`', 'only if nothing else works']] } },
          { word: ['Role', '`<button>` has the role button, `<h1>` heading, `<input>` textbox.'] },
          { word: ['Accessible name', 'And the name is what a screen reader reads out. So the test at the same time proves that people without a mouse can find the button.'] },
          { demo: 0 },
          { think: { q: 'Why not look for the class `.btn-save`?', a: 'If the class is renamed, the test is red although everything works. And if the button has no text, it stays green although nobody can use it.' } }
        ]
      },
      {
        title: 'get, query or find?',
        body: [
          { table: { title: 'Three beginnings', head: ['', 'nothing found', 'use'], rows: [['`getBy…`', 'error at once', 'it **is** there now'], ['`queryBy…`', '`null`', 'it is **not** there'], ['`findBy…`', 'waits up to 1 second, then an error', 'it **will come**']] } },
          { stepper: 'find' },
          { code: { label: 'all three', lang: 'jsx', src: "expect(screen.getByRole('heading', { name: 'Orders' })).toBeVisible();\nexpect(screen.queryByRole('alert')).not.toBeInTheDocument();\nexpect(await screen.findByText('Pen')).toBeVisible();          // after loading" } },
          'If `getByRole` finds nothing, the error message shows you everything that **is** there, with role and name. That is very helpful.',
          { think: { q: 'Why is `expect(screen.queryByRole(\'alert\')).toBeInTheDocument()` not good?', a: 'It works, but if it fails you only see "null". `getByRole` tells you what is there instead.' } }
        ]
      },
      {
        title: 'Ten rows, ten "Delete" buttons',
        body: [
          "In a table, each row has a button \"Delete\". `getByRole('button', { name: 'Delete' })` now stops with an error: \"Found multiple elements\". How do you get the one of order 8?",
          { word: ['within', '`within(element)` gives you the same queries, but they search only **inside** of this element.'] },
          { lines: { title: 'first the row, then the button', lang: 'js', rows: [
            ["const row = screen.getByRole('row', { name: /order 8/i });", 'The row whose text contains "order 8". The `i` means: ignore capital letters.'],
            ["await user.click(within(row).getByRole('button', { name: 'Delete' }));", 'Search only in this row.'],
            ["expect(screen.queryByRole('row', { name: /order 8/i })).not.toBeInTheDocument();", 'The row is gone.'],
            ["expect(screen.getAllByRole('row')).toHaveLength(3);", '`getAll` gives a list. Here: the heading and two orders.']
          ] } },
          'This is how a person does it too: first find the line, then the button in it.',
          "What you should **not** do: `getAllByRole('button')[7]`. If someone adds a column with another button, the test presses the wrong one, and nobody sees why.",
          'And think about it for a moment: if ten buttons are all called "Delete", a blind person hears "Delete, Delete, Delete …". With `aria-label="Delete order 8"` both are solved, and you do not even need `within`.',
          { table: { title: 'Which one, if there are several?', head: ['You want', 'Use'], rows: [
            ['exactly one in a part of the page', '`within(part).getByRole(…)`'],
            ['to count them', '`getAllByRole(…)` with `toHaveLength`'],
            ['the names of all', "`getAllByRole('listitem').map(x => x.textContent)`"]
          ] } },
          { think: { q: "When is `getByRole('dialog')` with `within` useful?", a: "When \"Save\" exists on the page and in the dialog. `within(screen.getByRole('dialog'))` finds the one in the dialog." } }
        ]
      },
      {
        title: 'Operate like a person',
        body: [
          { word: ['userEvent', 'A real click consists of many events: move, press, focus, release, click. `userEvent` produces all of them. `fireEvent.click` produces only the last one.'] },
          { table: { title: 'What makes the difference?', head: ['Case', '`fireEvent`', '`userEvent`'], rows: [['field is `disabled`', 'changes it anyway', 'does nothing, like a person'], ['typing "Asha"', 'everything at once', 'letter by letter'], ['focus after a click', 'does not move', 'moves']] } },
          { code: { label: 'the most common ones', lang: 'jsx', src: "const user = userEvent.setup();\nawait user.type(screen.getByLabelText('Name'), 'Asha');\nawait user.click(screen.getByRole('checkbox', { name: 'Newsletter' }));\nawait user.selectOptions(screen.getByLabelText('City'), 'Pune');\nawait user.keyboard('{Escape}');" } },
          'Never forget the `await`. Otherwise the test checks before anything has happened.',
          { think: { q: 'The warning "not wrapped in act(…)" appears. What does it usually mean?', a: 'Something still changed after your last wait. Usually an `await` or a `findBy…` is missing.' } }
        ]
      },
      {
        title: 'Wait, but for things',
        body: [
          'Never write "wait 500 milliseconds". It is too long or too short. Wait for what you want to see: `findBy…`.',
          { word: ['waitFor', 'For other checks: it repeats the check until it succeeds.'] },
          { word: ['Mock function', '`vi.fn()` is a pretend function. Afterwards you can ask it how it was called:'] },
          { play: { id: 'waitfor', title: 'Try it: vi.fn and waitFor, home-made', wait: 400, js: "function fn(work = () => {}) {                         // like vi.fn()\n  const f = (...args) => { f.calls.push(args); return work(...args); };\n  f.calls = [];\n  return f;\n}\n\nasync function waitFor(check, limit = 1000) {\n  const end = Date.now() + limit;\n  for (;;) {\n    try { return check(); }                             // did it succeed?\n    catch (error) {\n      if (Date.now() > end) throw error;                // give up, with the last error\n      await new Promise(resolve => setTimeout(resolve, 50));\n    }\n  }\n}\n\nasync function main() {\n  const save = fn();\n  setTimeout(() => save({ name: 'Asha' }), 120);\n\n  let attempts = 0;\n  await waitFor(() => { attempts++; if (save.calls.length === 0) throw new Error('not yet'); });\n  console.log('called with', save.calls[0], 'more than one attempt:', attempts > 1);\n}\nmain();", task: 'You see: the check runs several times. So what happens if there is a click inside `waitFor`?' } },
          'So inside `waitFor` there are **only checks**, never clicks.',
          { demo: 1 },
          { think: { q: 'After a click you check: "there is no error message". Is this a good test?', a: 'Not by itself. At this moment nothing could be there yet. First wait for the success, then check that there is no error.' } }
        ]
      },
      {
        title: 'The component needs its surroundings',
        body: [
          'You render `<OrderList />`, and the test stops: "No QueryClient set". Of course: in the app there are providers around it, for the data, the language, the route. In the test nothing is there.',
          { word: ['Wrapper', 'A component that `render` puts around yours. In it stand the providers.'] },
          'Do not write it into each test. Make your own `render` once, and use it everywhere:',
          { lines: { title: 'test-utils.jsx', lang: 'jsx', rows: [
            ["import { render } from '@testing-library/react';", 'The original.'],
            ["export function renderApp(ui, { route = '/', user = null } = {}) {", 'What a test may choose: the address and who is logged in.'],
            ['  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });', '**A new one for each test.** Otherwise the second test sees the data of the first. And no repeating, so that errors come at once.'],
            ['  return render(ui, { wrapper: ({ children }) => (', 'This is put around the component.'],
            ['    <QueryClientProvider client={client}>', 'For the data.'],
            ['      <UserContext value={user}>', 'Who is logged in?'],
            ['        <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>', 'A router that keeps its address in memory, not in the browser.'],
            ['      </UserContext>', 'The end.'],
            ['    </QueryClientProvider>', 'The end.'],
            ['  ) });', 'The end of `render`.'],
            ['}', 'The end.']
          ] } },
          "A test is now short and says only what is special about it: `renderApp(<OrderList />, { route: '/orders', user: asha })`.",
          { play: { id: 'leak', title: 'Try it: why a new one each time?', task: 'Create the client inside of `runTest`. What does the second line say then?', js: "const createClient = () => ({ cache: new Map() });\nconst client = createClient();                                  // ONE for all tests\n\nfunction runTest(name, serverAnswer) {\n  if (!client.cache.has('orders')) client.cache.set('orders', serverAnswer);   // like a query: ask only once\n  console.log(name.padEnd(22), 'sees', client.cache.get('orders'));\n}\nrunTest('test 1: two orders', ['Pen', 'Bag']);\nrunTest('test 2: empty list', []);" } },
          'Test 2 sees the orders of test 1. Alone it would be green, together with the other it is red. Such mistakes cost hours, and the reason is always the same: something is shared that should be new.',
          { think: { q: 'Should the providers be real or pretended?', a: 'Real, if they are quick and need no network. Only what lies outside is replaced: the network with MSW, the clock, chance.' } }
        ]
      },
      {
        title: 'Move the clock',
        body: [
          { word: ['Fake timers', 'Nobody wants to wait 30 seconds in a test. With `vi.useFakeTimers()` you move the time yourself.'] },
          'But `userEvent` and `findBy…` also use timers inside. If the time stands still, they wait for ever: **the test hangs**. The solution: let the pretend clock run along.',
          { lines: { title: 'fake timers without hanging', lang: 'jsx', rows: [
            ['beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: true }); });', 'Before each test, use a clock that we can turn. With `shouldAdvanceTime` it also runs on slowly by itself, so waiting functions do not hang.'],
            ['afterEach(() => { vi.useRealTimers(); });', 'Afterwards the real clock comes back.'],
            ['test(\'the message disappears after 5 seconds\', async () => {', 'The name of the test.'],
            ['  render(<SaveForm />);', 'Show the form.'],
            ['  await userEvent.click(screen.getByRole(\'button\', { name: \'Save\' }));', 'Click on "Save".'],
            ['  expect(await screen.findByText(\'Saved\')).toBeVisible();', 'The message appears.'],
            ['  await act(() => vi.advanceTimersByTimeAsync(5000));', 'Turn the clock forward by 5 seconds. `act` waits until React has finished drawing.'],
            ['  expect(screen.queryByText(\'Saved\')).not.toBeInTheDocument();', 'The message must be gone. `queryBy…` gives `null` if there is nothing, while `getBy…` would throw an error.'],
            ['});', '']
          ] } },
          { think: { q: 'Why `useRealTimers` afterwards?', a: 'Otherwise the next test runs with the pretend clock. Tests must not influence each other.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Snapshots', body: [
        '`toMatchSnapshot()` stores the entire HTML and compares it. With every small change it is red, and people then accept it without looking. Better write down what must be true.'
      ] },
      { title: 'Vitest or Jest?', body: [
        'With Vite: Vitest, it uses the same settings and is quick. In existing projects Jest is often there, and that is fine. `vi.fn()` is called `jest.fn()` there, the rest is nearly the same.'
      ] },
      { title: 'Loading data', body: [
        'Do not replace your own functions, but pretend the network, for example with MSW. Then your real code runs, up to `fetch`.'
      ] },
      { title: 'What jsdom cannot do', body: [
        'Layout, scrolling, whether something is covered, real focus order with some elements. For this you need a real browser, for example with Playwright or the browser mode of Vitest.'
      ] }
    ],
    walk: [
      'A small form and its complete tests. First the component:',
      { code: { label: 'NameForm.jsx', lang: 'jsx', src: "import { useState } from 'react';\n\nexport function NameForm({ save }) {\n  const [name, setName] = useState('');\n  const [state, setState] = useState('ready');\n\n  async function submit(event) {\n    event.preventDefault();\n    if (!name.trim()) return setState('empty');\n    setState('saving');\n    try { await save(name.trim()); setState('saved'); }\n    catch { setState('failed'); }\n  }\n\n  return (\n    <form onSubmit={submit}>\n      <label>Name <input value={name} onChange={e => setName(e.target.value)} /></label>\n      <button disabled={state === 'saving'}>Save</button>\n      {state === 'saved' && <p role=\"status\">Saved</p>}\n      {state === 'empty' && <p role=\"alert\">Please enter a name</p>}\n      {state === 'failed' && <p role=\"alert\">That did not work</p>}\n    </form>\n  );\n}" } },
      { code: { label: 'NameForm.test.jsx', lang: 'jsx', src: "import '@testing-library/jest-dom/vitest';\nimport { afterEach, expect, test, vi } from 'vitest';\nimport { cleanup, render, screen } from '@testing-library/react';\nimport userEvent from '@testing-library/user-event';\nimport { NameForm } from './NameForm.jsx';\n\nafterEach(cleanup);\n\ntest('saves the name', async () => {\n  const save = vi.fn().mockResolvedValue();\n  render(<NameForm save={save} />);\n\n  await userEvent.type(screen.getByLabelText('Name'), ' Asha ');\n  await userEvent.click(screen.getByRole('button', { name: 'Save' }));\n\n  expect(await screen.findByRole('status')).toHaveTextContent('Saved');\n  expect(save).toHaveBeenCalledWith('Asha');\n});\n\ntest('asks for a name', async () => {\n  const save = vi.fn();\n  render(<NameForm save={save} />);\n\n  await userEvent.click(screen.getByRole('button', { name: 'Save' }));\n\n  expect(await screen.findByRole('alert')).toHaveTextContent('Please enter a name');\n  expect(save).not.toHaveBeenCalled();\n});\n\ntest('keeps the text when saving fails', async () => {\n  const save = vi.fn().mockRejectedValue(new Error('offline'));\n  render(<NameForm save={save} />);\n\n  await userEvent.type(screen.getByLabelText('Name'), 'Ravi');\n  await userEvent.click(screen.getByRole('button', { name: 'Save' }));\n\n  expect(await screen.findByRole('alert')).toHaveTextContent('did not work');\n  expect(screen.getByLabelText('Name')).toHaveValue('Ravi');\n});" } },
      { lines: { title: 'What do the tests check?', lang: 'jsx', rows: [
        ["findByRole('status')", 'What the person sees.'],
        ["toHaveBeenCalledWith('Asha')", 'What goes out: without spaces.'],
        ["not.toHaveBeenCalled()", 'Nothing is sent without a name.'],
        ["toHaveValue('Ravi')", 'The typed text is not lost.']
      ] } },
      'None of the tests knows that there is a `useState`. You could rebuild the whole component, and they would still say whether it works.'
    ],
    mistakes: [
      { wrong: 'Looking for `.btn-save`.', right: '`getByRole(\'button\', { name: \'Save\' })`' },
      { wrong: 'A click inside `waitFor`.', right: 'It is repeated. Only checks belong in there.' },
      { wrong: '`await new Promise(r => setTimeout(r, 500))`', right: '`await screen.findBy…`: wait for the thing, not for time.' },
      { wrong: 'After the click only: "there is no error".', right: 'First wait for the success.' },
      { wrong: 'Fake timers without letting them run along.', right: '`vi.useFakeTimers({ shouldAdvanceTime: true })`' },
      { wrong: "Pressing `getAllByRole('button')[7]`.", right: 'Find the row first, then search in it with `within(row)`. Or give each button its own name.' },
      { wrong: 'One `QueryClient` for all tests.', right: 'Make a new one per test. Otherwise the cache of the first test appears in the second.' }
    ],
    say: [
      'I test a component as a person uses it. I look for things by role and name. So the test at the same time proves that keyboard and screen reader can find them.',
      'getBy means: it is there. queryBy is only for saying that it is not there. findBy waits. I operate with userEvent and await, and I never wait for a fixed time.',
      'I check what is visible, and at the border what was sent. So the tests stay green when I refactor, and become red when a person has a problem. For layout I need a real browser.'
    ],
    follow: [
      ['How do you test a hook of your own?', 'Best through a component that uses it. For a general hook there is `renderHook`.'],
      ['The text of the button often changes. Do the tests break?', 'Yes, and that is right: someone has changed what people read. Put frequent names in one place, so there is little to change.'],
      ['How do you find out why a test fails?', '`screen.debug()` prints the HTML. And the error message of `getByRole` lists all roles with their names.'],
      ['A test only fails on the server. Why?', 'Often time or time zone, a slow computer with a fixed waiting time, or tests that depend on each other.'],
      ['How do you press the button of a certain row?', "I find the row by its text and search in it: `within(row).getByRole('button', { name: 'Delete' })`."],
      ['How do you test components that need providers?', 'With my own `render` function that puts the real providers around it, with a new `QueryClient` each time and a router in memory.']
    ],
    quiz: [
      ['Which query do you try first?', '`getByRole` with a name.'],
      ['Which one if something should not be there?', '`queryBy…`'],
      ['Which one if something comes later?', '`findBy…` with `await`.'],
      ['What belongs in `waitFor`?', 'Only checks.'],
      ['Why `userEvent`?', 'It behaves like a person, with all events.'],
      ['What does jsdom not have?', 'A layout.'],
      ['Two tests are green alone, and red together. What do you look for?', 'Something shared: a cache, `localStorage`, a pretended clock, or handlers that were not reset.']
    ],
    takeaways: [
      'Test what a person sees.',
      'Role and name first.',
      'get: there. query: not there. find: will come.',
      '`await` before every action.',
      'Wait for things, not for time.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 150', title: 'Three parts of a test',
        desc: 'Show with render, operate with userEvent, check with expect.',
        caption: 'Show, operate, check.',
        svg: `${B(6, 36, 104, 60, 'f-blue', 'Show', 'render')}${A('M110 66 H126')}${B(128, 36, 104, 60, 'f-yellow', 'Operate', 'userEvent')}${A('M232 66 H248')}${B(250, 36, 104, 60, 'f-green', 'Check', 'expect')}${T(180, 130, 'like a person who tries it out', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'find', viewBox: '0 0 360 170', title: 'The same page, three questions',
        desc: 'While loading: getBy fails, queryBy returns null, findBy waits. After loading: all find the element.',
        svg: frames([['Loading…', [['getBy', 'error', 'f-red'], ['queryBy', 'null', 'f-grey'], ['findBy', 'waits …', 'f-yellow']], 'The page is still loading. We look for "Pen", which is not there yet.'], ['Pen, Bag', [['getBy', 'found', 'f-green'], ['queryBy', 'found', 'f-green'], ['findBy', 'found', 'f-green']], 'Now "Pen" is there. findBy has waited and continues at this moment.']].map(([p, l, t]) => [t, `${B(90, 10, 180, 50, 'f-blue', p)}${l.map((x, i) => B(8 + i * 118, 96, 108, 54, x[2], x[0], x[1])).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'Which query survives?',
        intro: 'You change the button. Which tests stay green?',
        markup: `<div class="demo-controls"><label>Change <select class="qs-c"><option value="0">nothing</option><option value="1">class renamed</option><option value="2">button is now a clickable div</option><option value="3">text removed, only an icon</option></select></label></div><div class="demo-stage"><ul class="qs-u"></ul></div><p class="demo-readout qs-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['Everything works.', 1, 1, 1], ['For people everything works. The class test is red for nothing.', 0, 1, 1], ['The keyboard no longer reaches it! Only the role notices it.', 1, 1, 0], ['A screen reader only says "button". The role with a name notices it.', 1, 0, 0]];
          function draw() { const [r, ...g] = R[+$('.qs-c').value]; $('.qs-u').replaceChildren(...['class .btn-save', "getByText('Save')", "getByRole('button', { name: 'Save' })"].map((n, i) => { const e = document.createElement('li'); e.textContent = n + ': ' + (g[i] ? 'green' : 'red'); return e; })); G.put($('.qs-r'), r); }
          $('.qs-c').addEventListener('change', draw); draw();
        },
        read: 'A good test is red exactly when a person has a problem.'
      },
      {
        title: 'Waiting for time or for the thing',
        intro: 'The page needs a different amount of time each run.',
        markup: `<div class="demo-controls"><label>The page needs (ms) <input type="range" min="50" max="950" step="50" value="300" class="wt-p"></label></div><div class="demo-stage"><p>Fixed wait of 500 ms: <b class="wt-a"></b></p><p>findBy (up to 1000 ms): <b class="wt-b"></b></p></div><p class="demo-readout wt-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const p = +$('.wt-p').value; $('.wt-a').textContent = p <= 500 ? 'green after 500 ms' : 'red'; $('.wt-b').textContent = 'green after about ' + Math.ceil(p / 50) * 50 + ' ms'; G.put($('.wt-r'), p + ' ms: ' + (p > 500 ? 'On a slow computer the first test is red, although nothing is broken.' : 'The first test wastes ' + (500 - p) + ' ms.')); }
          $('.wt-p').addEventListener('input', draw); draw();
        },
        read: 'findBy is quicker and more reliable at the same time.'
      }
    ],
    prereqs: [['test-what', 'which things are worth a test'], ['react-basics', 'components, state and events'], ['frontend-testing-strategy', 'where component tests stand among the others']],
    related: ['frontend-testing-strategy', 'mock-network-msw', 'test-what', 'accessibility-testing-ci-axe', 'react-basics', 'take-home-project'],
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
      good: ['Test what a person sees: `getByRole` with a name first, then label, text, test id last. `getBy` = there now, `queryBy` = only for absence, `findBy` = will come. `await userEvent`; check visible results, never class names or state.', 'Traps: only checks in `waitFor` (it repeats); an act warning usually means a missing await; Vitest fake timers hang without `vi.useFakeTimers({ shouldAdvanceTime: true })`; jsdom has no layout.'],
      code: { lang: 'jsx', tags: ['testing', 'react'], src: "import '@testing-library/jest-dom/vitest';\nimport { afterEach, expect, test, vi } from 'vitest';\nimport { cleanup, render, screen } from '@testing-library/react';\nimport userEvent from '@testing-library/user-event';\nimport { NameForm } from './NameForm.jsx';\n\nafterEach(cleanup);\n\ntest('keeps the text when saving fails', async () => {\n  const save = vi.fn().mockRejectedValue(new Error('offline'));\n  render(<NameForm save={save} />);\n\n  await userEvent.type(screen.getByLabelText('Name'), 'Ravi');\n  await userEvent.click(screen.getByRole('button', { name: 'Save' }));\n\n  expect(await screen.findByRole('alert')).toHaveTextContent('did not work');   // wait for what comes\n  expect(screen.getByLabelText('Name')).toHaveValue('Ravi');\n});" }
    }
  });
})();
