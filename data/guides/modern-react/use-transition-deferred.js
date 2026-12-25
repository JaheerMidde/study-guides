(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the field, the album on the screen, and the render in progress. done is a number from 0 to 12000.
  const fr = (field, album, word, done, state, k, note, nk = 'd-dim') => `${T(90, 24, 'the field', 'd-dim d-mid')}${B(12, 36, 156, 52, 'f-blue', [field, 'd-mono d-bold'])}
    ${T(280, 24, 'the album on the screen', 'd-dim d-mid')}${B(192, 36, 176, 52, 'f-green', [album, 'd-text'])}
    ${T(550, 24, 'the render in the background', 'd-dim d-mid')}${B(392, 36, 316, 52, 'f-none d-dash')}${done ? R(396, 40, Math.round(done / 12000 * 308), 44, k) : ''}${done && done < 12000 ? T(696, 67, word, 'd-end d-text') : T(550, 67, word, 'd-mid d-text')}
    ${T(550, 108, state, S + ' d-mid')}${T(360, 146, note, nk + ' d-mid')}`;

  registerGuide('use-transition-deferred', {
    schema: 2,
    id: 'use-transition-deferred', track: 'modern-react', order: 2, level: 'Medium',
    title: 'useTransition and useDeferredValue: keeping typing responsive',
    concepts: ['react', 'concurrent rendering', 'useTransition', 'useDeferredValue', 'performance'],
    verified: '2026-12-25',
    goal: 'A club of stamp collectors has put its whole collection online, 12,000 stamps in one big album. Agata types "ship" into the search field, and for a second nothing appears. By the end of this guide you will be able to explain what an **urgent** and a **non-urgent** render are, how React throws away a half-finished render, how to use `useTransition` and `useDeferredValue` without the mistakes that cancel their effect, what happens after an `await`, and what neither of the two hooks can do for you.',
    question: ['useTransition and useDeferredValue: how do you keep typing responsive while a slow part of the page renders?'],
    ask: [
      'What is the difference between an **urgent** update and a **transition**?',
      'What happens to a render that is **half finished** when the next letter arrives?',
      'When do you take **`useTransition`**, and when **`useDeferredValue`**? Why do both need `memo`?',
      'How is this different from a **debounce**, and what do these hooks **not** do?'
    ],
    plain: 'Each letter in a search field makes a big part of the page draw itself again. How do you tell React that the letter must appear now, and that the big part may come a little later?',
    expects: [
      'That you separate **two states**: what the field shows, and what the slow part uses.',
      'That you can describe an **interruptible** render: pieces, a restart, and work thrown away.',
      'That you know why **`memo`** (or the compiler) is needed around the slow part.',
      'That you choose between the hooks by asking **who owns the setter**.',
      'That you name the **limits**: no less work, no fewer requests, no pause inside one component.'
    ],
    words: [
      ['Render', 'React calls your components and works out what the page should look like. Nothing changes on the screen yet.'],
      ['Commit', 'React writes the finished result into the page, in one go.'],
      ['Urgent update', 'A state change that must be visible at once, such as a typed letter.'],
      ['Transition', 'A state change that is marked as "may wait". React renders it in the background.'],
      ['`startTransition`', 'The function that marks. Every state set while it runs belongs to the transition.'],
      ['`isPending`', 'A value from `useTransition`. It is `true` from the start of the transition until its result is on the screen.'],
      ['`useDeferredValue`', 'A hook that gives you a copy of a value. The copy may lag behind the original.'],
      ['Interruptible', 'React can stop between two components, do something else, and go on or begin again.'],
      ['Main thread', 'The one thread in which the browser runs JavaScript and handles key presses.'],
      ['`memo`', 'A wrapper that lets React skip a component when its props are the same as before.'],
      ['React Compiler', 'A build tool that adds such skipping by itself.'],
      ['Action', 'The function that you pass to `startTransition`. Since React 19 it may be `async`.'],
      ['Suspend', 'A component tells React that its data are not here yet. The nearest `Suspense` boundary shows its fallback.'],
      ['Debounce', 'Wait until nothing has happened for a fixed time, and only then begin.']
    ],
    prereqs: [['state', 'what a state update and a render are'], ['memo-usememo-usecallback', 'when `memo` skips a component'], ['event-loop', 'why a key press has to wait for running code']],
    analogy: {
      title: 'the secretary and the long table',
      paras: [
        'In the club room a visitor calls out what they are looking for, letter by letter. The secretary writes each letter on the board and then lays out stamps on a long table. In the old days there was a strict rule: a layout that has begun must be finished. So the visitor called "s", then "h", and saw no "h" on the board until the whole table for "s" was ready.',
        'Now there is a new rule. **The board comes first.** The secretary looks up after every few stamps. If a new letter was called, it goes on the board at once, the half-laid table is swept clean, and the layout begins again with the longer word. Some work is wasted, but the visitor always sees their own word. The hooks in this guide are that new rule.'
      ]
    },
    figures: [
      {
        id: 'two', viewBox: '0 0 720 226', title: 'One letter, one render or two',
        desc: 'Two rows. Above, plain state: the key press leads to one render that contains the field and the album. The letter appears only after it. Below, with a transition: a first small render contains only the field, and the letter appears. Then a second render works on the album in the background, in small pieces, and the album appears at its end.',
        caption: 'The album needs about the same work in both rows. What changes is **when the letter appears**.',
        svg: `${T(12, 24, 'plain state', 'd-bold')}${B(12, 36, 60, 44, 'f-blue', ['key', M])}${B(80, 36, 380, 44, 'f-red', 'field and album in one render')}${A('M464 58 H494', '-bad')}${T(502, 63, 'letter and album appear', 'd-bad')}
          ${L('M12 104 H708')}
          ${T(12, 130, 'with a transition', 'd-bold')}${B(12, 142, 60, 44, 'f-blue', ['key', M])}${B(80, 142, 64, 44, 'f-green', 'field')}${Array.from({ length: 9 }, (_, i) => R(180 + i * 42, 142, 36, 44, 'f-yellow')).join('')}${A('M560 164 H582', '-good')}${T(590, 169, 'album appears', 'd-good')}
          ${A('M162 142 V126', '-good')}${T(174, 126, 'the letter appears here', 'd-good')}${T(366, 212, 'the album, in pieces: the next key can come in between', 'd-dim d-mid')}`
      },
      {
        id: 'wait', viewBox: '0 0 720 262', title: 'Measured: four letters, one every 150 ms',
        desc: 'Bars to scale. For five versions, the longest wait for a letter: plain state 1,000 milliseconds, useDeferredValue without memo 800, useTransition 64, useDeferredValue 64, debounce of 300 milliseconds 72. Beside each bar, the time from the last letter to the finished album: plain 246, without memo 611, useTransition 419, useDeferredValue 363, debounce 583.',
        caption: 'Both hooks make the longest wait about **fifteen times shorter**. The album itself does not come sooner: it comes later than with plain state.',
        svg: `${T(12, 22, 'longest wait for a letter', 'd-dim')}${T(708, 22, 'last letter to right album', 'd-dim d-end')}
          ${[['plain state', 1000, '246 ms', 'f-red'], ['deferred, no memo', 800, '611 ms', 'f-red'], ['useTransition', 64, '419 ms', 'f-green'], ['useDeferredValue', 64, '363 ms', 'f-green'], ['debounce 300 ms', 72, '583 ms', 'f-yellow']].map(([n, v, a, k], i) => { const y = 38 + i * 44, w = v * .38; return `${T(12, y + 21, n)}${R(158, y, w, 32, k)}${T(166 + w, y + 21, v.toLocaleString('en') + ' ms', 'd-bold')}${T(708, y + 21, a, 'd-end')}`; }).join('')}`
      },
      {
        id: 'thrown', viewBox: '0 0 720 222', title: 'Where the work went',
        desc: 'Four bars to scale, one for each attempt to render the album of 12,000 stamps. The attempt for s stopped after 4,258 stamps, for sh after 6,254, for shi after 6,827. The attempt for ship reached all 12,000. The first three results were thrown away.',
        caption: 'Of 29,339 rendered stamps, **17,339 were for nothing**. That is the price, and Agata does not notice it.',
        svg: `${[['s', 4258, 'the h arrives'], ['sh', 6254, 'the i arrives'], ['shi', 6827, 'the p arrives'], ['ship', 12000, '']].map(([q, n, t], i) => { const y = 14 + i * 50, w = n / 12000 * 480, end = n === 12000; return `${T(12, y + 25, '"' + q + '"', 'd-mono d-bold')}<rect class="f-none d-dash" x="80" y="${y}" width="480" height="38" rx="4"/>${R(80, y, w, 38, end ? 'f-green' : 'f-red')}${T(90, y + 24, n.toLocaleString('en'), 'd-text')}${T(end ? 572 : 88 + w, y + 24, end ? 'on the screen' : t, end ? 'd-good' : 'd-bad')}`; }).join('')}`
      },
      {
        id: 'which', viewBox: '0 0 720 250', title: 'Which hook?',
        desc: 'A decision in three questions. Is the slow part a render? If not, for example a request, use a debounce or cancel old requests. If yes: do you set the state yourself? Then useTransition. Do you only receive the value, as a prop or from another hook? Then useDeferredValue. In both cases, the slow part is wrapped in memo.',
        caption: 'Ask **what** is slow first, and **who sets the state** second.',
        svg: `${B(12, 20, 200, 60, 'f-blue', ['Is a render slow?', 'd-bold'])}${A('M212 50 H292')}${T(250, 40, 'no', 'd-mid d-dim')}${B(300, 20, 408, 60, 'f-grey', 'a request: debounce it, cancel old ones', ['a long calculation: a web worker', S])}
          ${A('M112 80 V112')}${T(124, 102, 'yes', 'd-dim')}${B(12, 120, 200, 60, 'f-blue', ['Do you call the setter?', 'd-bold'])}
          ${A('M212 140 H292', '-good')}${T(250, 130, 'yes', 'd-mid d-dim')}${B(300, 106, 408, 44, 'f-green', ['startTransition(() =&gt; setQuery(next))', M])}
          ${A('M212 162 L292 178', '-good')}${T(240, 194, 'no, I get a value', 'd-mid d-dim')}${B(300, 160, 408, 44, 'f-green', ['useDeferredValue(query)', M])}${T(504, 232, 'in both cases: memo around the slow part', 'd-warn d-mid')}`
      },
      {
        id: 'await', viewBox: '0 0 720 200', title: 'The mark ends at the first await',
        desc: 'A time line of an async action. The first part, up to the await, runs inside startTransition, and state set there belongs to the transition. While the server works, isPending is true. After the await, the mark is gone: a bare setWishes is an ordinary update. Wrapped in a second startTransition it belongs to the transition again. isPending ends when the result is on the screen.',
        caption: '`isPending` **covers the waiting**, but the mark on state updates does not survive the `await`.',
        svg: `${B(12, 62, 150, 56, 'f-green', ['before the await', 'd-text'], ['marked', S])}${B(170, 62, 250, 56, 'f-grey', ['await saveWish(17)', M], ['the server works', S])}${B(428, 62, 280, 56, 'f-red', ['setWishes(saved)', M], ['after the await: not marked', S])}
          ${L('M12 40 H708')}${L('M12 34 V46')}${L('M708 34 V46')}${T(360, 28, 'isPending is true', 'd-mid d-warn')}
          ${A('M556 118 V142', '-good')}${T(556, 164, 'startTransition(() =&gt; setWishes(saved))', 'd-mono d-good d-mid')}${T(556, 186, 'mark it again', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'type', viewBox: '0 0 720 160', title: 'Agata types s, h, i, p',
      desc: 'Seven frames. Each shows the field, the album on the screen, and the render in the background. The letter s appears at once, and a render for s begins. The h arrives when 4,258 stamps are done. The render stops, the h appears, and the render for sh begins from zero. The same happens for i and p. The render for ship reaches 12,000 and is committed.',
      svg: `<g class="step-frame" data-caption="Step 1: before typing. The field is empty and the album shows all 12,000 stamps. Nothing is being rendered.">${fr('(empty)', 'all stamps', 'nothing to do', 0, '', '', 'the page is quiet')}</g>
        <g class="step-frame" data-caption="Step 2: Agata presses s. React first does a small urgent render, only for the field. The letter is on the screen. The album still shows all stamps.">${fr('s', 'all stamps', 'waiting', 0, 'has not begun', '', 'urgent render: field and hint only', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: now React works on the album for s, stamp by stamp. About every 5 milliseconds it gives the thread back, so that the browser can handle a key.">${fr('s', 'all stamps', 'album for s', 4258, '4,258 of 12,000 stamps', 'f-yellow', 'pieces of about 5 ms')}</g>
        <g class="step-frame" data-caption="Step 4: the h arrives. React drops the half-finished album for s. It was never on the screen, so nothing has to be undone. The h appears at once.">${fr('sh', 'all stamps', 'thrown away', 0, '4,258 stamps for nothing', '', 'the letter goes first', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: React begins again from zero, this time for sh. The old results belong to another word.">${fr('sh', 'all stamps', 'album for sh', 6254, '6,254 of 12,000 stamps', 'f-yellow', 'a new start with the newest state')}</g>
        <g class="step-frame" data-caption="Step 6: the same happens with i and with p. After the p no more letters come, and the render for ship runs to the end.">${fr('ship', 'all stamps', 'album for ship', 12000, '12,000 of 12,000 stamps', 'f-green', 'the first render that nobody interrupts')}</g>
        <g class="step-frame" data-caption="Step 7: React commits. The album changes in one step from all stamps to the 3,000 hits for ship. Albums for s, sh and shi were never shown.">${fr('ship', '3,000 hits', 'finished', 0, '', '', 'one commit instead of four', 'd-good')}</g>`
    }],
    bigPicture: [
      'Without these hooks, React treats all changes that come from one key press as equally important. It renders them together and commits them together. The letter waits for the album.',
      { figure: 'two' },
      'Since version 18, React can prepare a render **in the background** while the old page stays visible and alive. `useTransition` and `useDeferredValue` are two ways of saying which part may go there. Neither makes the album cheaper. They only change the order.'
    ],
    stepsIntro: ['The album shows all 12,000 stamps as small tiles. Hits are white, all others are grey, so that members see in which corner of the collection the hits lie. That is why a list of the first forty hits is no solution here. All times were measured with React 19.3.1 (production build) in headless Chrome 159, with the processor slowed down six times. Each number is the middle one of several runs.'],
    steps: [
      {
        title: 'separate what is urgent from what is not',
        body: [
          'With plain state, one render of the album took about 250 to 300 ms in this setting. Agata types one letter every 150 ms. So the renders queue up, and the slowest letter became visible after a full second.',
          'Now ask for each part of the page: what does Agata expect **at this moment**? The letter in the field, yes. The album, no: everybody accepts that a search takes a moment. Typing and clicking need an urgent answer. Moving from one view to another can wait, and that is a *transition*.',
          'One state cannot be both. So you need two values: `text` for the field, and `query` for the album.'
        ]
      },
      {
        title: 'mark the slow update with startTransition',
        body: [
          'In the change handler, set `text` normally, and set `query` inside `startTransition`. Two misunderstandings are common here.',
          '**Your function is not delayed.** React calls it immediately. It only notes that every state set during the call may wait. That is why a `setTimeout` inside it does not work: when the timer fires, the call is long over, and the update is an ordinary one.',
          '**The state of the field must stay outside.** A controlled field shows the value from the state. If that state may wait, React puts the old value back after each key. In the test, "ship" was typed at normal speed with `setText` inside the transition. At the end the field contained only "p".',
          'Outside of components, for example in a data library, there is no hook. There you import `startTransition` directly from `react`. It marks in the same way, but gives you no `isPending`.'
        ]
      },
      {
        title: 'understand what happens to a half-finished render',
        body: [
          { stepper: 'type' },
          'React renders a transition in small pieces. After about 5 ms it looks whether it should give the thread back. If an urgent update is waiting, it goes first. Then the transition starts **from the beginning** with the newest state.',
          { figure: 'thrown' },
          'This is safe only because rendering has no side effects. A component that is thrown away has called your function, but its effects never ran, and nothing was written into the page. If a component sends a request while rendering, it now happens more often than you expect.',
          'One detail from the source of React 19.3.1, which the documentation does not mention: a transition that has waited for five seconds is no longer interrupted. When letters came every 100 ms without a break, the first album appeared after 5.4 s, and from then on single keys waited up to 460 ms. People pause, so you rarely meet this.'
        ]
      },
      {
        title: 'let React skip the album in the urgent render',
        body: [
          'The urgent render calls your `Catalogue` component again, because `text` has changed. By default, React then renders **all its children** too, and the album is one of them.',
          'With `memo`, React sees that the album still gets the old `query`, and skips it. Without `memo`, it renders 12,000 stamps with the old word before the letter may appear, and then all of them again with the new word.',
          { figure: 'wait' },
          'Many articles say this only about `useDeferredValue`. It is just as true for `useTransition`: without `memo` the longest wait was 776 ms there, and 800 ms with the deferred value.',
          'The React Compiler can take over this job. The same page without `memo`, built with version 1.0.0 of the compiler, rendered each stamp once per letter instead of twice.'
        ]
      },
      {
        title: 'use useDeferredValue when the value comes from outside',
        body: [
          'Perhaps the search field belongs to another team. You receive `query` as a prop and never see the setter. Then write `const deferredQuery = useDeferredValue(query)` and give the copy to the slow part.',
          'After a change React renders twice. In the first, urgent render the copy still has the **old** value. Then React tries a render with the new value in the background, and this one can be interrupted like a transition. In the test, both hooks gave the same 64 ms.',
          'At the very first render there is no old value, so nothing is deferred. Since React 19 you can pass a second argument: `useDeferredValue(query, \'\')`. The page then appears first with the empty word, and the render with the real one follows.',
          'Give the hook strings, numbers, or objects that were created outside of the render. If you write `useDeferredValue({ query })`, the object is new each time, and React does an additional background render after each normal one.',
          { figure: 'which' }
        ]
      },
      {
        title: 'show that something is on its way, cheaply',
        body: [
          'For a moment the field and the album do not match. Tell people. With `useTransition` you have `isPending`, with the other hook you compare: `query !== text`.',
          'Be careful with the usual advice to make the old content paler. The hint is part of the **urgent** render, so its cost counts for the letter. When the test page put `opacity: 0.6` on the box around all 12,000 stamps, the longest wait rose from 64 to 176 ms. A short line of text beside the field costs nothing.',
          { table: { title: 'Transition or debounce?', head: ['Question', 'Transition or deferred value', 'Debounce of 300 ms'], rows: [['When does the slow render begin?', 'At once', 'After 300 quiet milliseconds'], ['Fast laptop: last letter to album', '63 ms', '364 ms'], ['Can the render be interrupted?', 'Yes', 'No, a key that arrives then has to wait'], ['Requests to a server', 'As many as before', 'Fewer']], note: 'The laptop row was measured on the same computer without slowing it down, with `useDeferredValue`.' } },
          'A debounce is for **requests**, a transition is for **rendering**. A search that asks a server and then draws a big result can use both.'
        ]
      },
      {
        title: 'use transitions for waiting, too',
        body: [
          'Since React 19 the function may be `async`. It is then called an *Action*, and `isPending` stays `true` until the last `await` is over and the result is on the screen. The button "Wish for the blue heron" uses this while the server saves.',
          { figure: 'await' },
          'After an `await`, React no longer knows that your code belongs to a transition. The documentation calls this a known limitation of JavaScript. Until it is closed, wrap each state update after an `await` in `startTransition` again.',
          'Transitions also know **Suspense**. If an ordinary update leads to a component whose data are missing, the visible content is hidden and the fallback appears. In a transition, React keeps the old content until the new one is ready. This holds only for boundaries that are already on the screen: a **new** boundary, for example one with a new `key`, shows its fallback even in a transition. A deferred value behaves in the same way as a transition here.',
          { callout: { kind: 'warn', paras: ['Several Actions at once can finish in any order. In a test, the first one took 80 ms and the second 20 ms, and at the end the page showed the result of the **first** one. Block the second click while `isPending`, or use a tool that puts them in a queue, such as `useActionState`.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order of work' },
      { ordered: ['Measure which render is slow. If none is, you need no hook.', 'Make it cheaper: fewer elements, prepared data. See "Bring INP on a 5,000-product filter from 620 ms to under 200 ms".', 'Split the state into an urgent and a slow part.', 'Mark the slow part with one of the two hooks.', 'Put `memo` around it, and prove that it is skipped.', 'Add a cheap hint, and measure again on a slow device.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: what can never be interrupted, what the development mode does to your numbers, how to test an order of events, and what a team should agree on.',
    staffPoints: [
      { title: 'Know what cannot be interrupted', body: [
        'React can stop **between** components, never inside one. The album was replaced by a single component with a loop of 300 ms, and the longest wait rose from 64 to 168 ms, although a deferred value was in use. A key arrived in the middle of the loop and had to wait for its end. Split such a component, or use a web worker.',
        'The **commit** is one piece as well. Writing the new album into the page and the first painting of it took one task of about 120 ms here. So these hooks are the last step after making things smaller, and not a replacement for it.'
      ] },
      { title: 'Do not trust the numbers of development mode', body: [
        'In development, `StrictMode` calls each component twice, in the urgent and in the background render. For one letter, the page component ran four times with a deferred value. The Action itself ran once.',
        { callout: { kind: 'staff', paras: ['Count renders in development, but measure time in a production build. Otherwise you repair a problem that nobody has, or you miss how close to the limit you are.'] } }
      ] },
      { title: 'Test the order, and not the milliseconds', body: [
        'Tests with Testing Library run inside `act`, and that waits until all renders are done, background ones too. So a test that only looks at the result cannot fail when somebody removes `memo`.',
        'Instead, let the slow part record what is on the screen **while it renders**. If the hint "Updating the album…" is already there, the urgent commit came first. And count the calls: three stamps must be rendered three times for one letter, not six. Both checks were tried against a broken version and failed as they should.'
      ] },
      { title: 'Agree on what is urgent', body: [
        'If everything is a transition, nothing is. A price that lags behind the chosen amount is dangerous: people act on what they see. So a stale value needs either a visible hint or a blocked button.',
        { callout: { kind: 'version', paras: ['If your router or data library already uses transitions, a click on a link may be one without your doing. Look this up before you wrap it a second time.'] } }
      ] }
    ],
    walks: [
      { label: 'Catalogue.jsx: two states and one transition', lang: 'jsx',
        code: `// Catalogue.jsx: the field is urgent, the album may wait
import { useState, useTransition } from 'react';
import { Album } from './Album.jsx';

export function Catalogue() {
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleChange(event) {
    const next = event.target.value;
    setText(next);
    startTransition(() => setQuery(next));
  }

  return (
    <>
      <label>
        Search <input value={text} onChange={handleChange} />
      </label>
      <p>{isPending ? 'Updating the album…' : \`Album for "\${query}"\`}</p>
      <Album query={query} />
    </>
  );
}`,
        notes: [
          '`text` belongs to the field and is set outside. `query` belongs to the album and is set inside.',
          'One key press leads to two renders. In the first, `text` is new, `isPending` is `true` and `query` is still old. In the second, `query` is new and `isPending` is `false`.',
          'The hint shows the word of the **album**, not of the field. So the two lines on the page never contradict each other.',
          'No code cancels the old render. React does this when `setQuery` is called again.'
        ] },
      { label: 'CatalogueDeferred.jsx and Album.jsx: one state and a copy', lang: 'jsx',
        code: `// CatalogueDeferred.jsx: one state, and a copy that lags behind
import { useDeferredValue, useState } from 'react';
import { Album } from './Album.jsx';

export function CatalogueDeferred() {
  const [text, setText] = useState('');
  const query = useDeferredValue(text);

  return (
    <>
      <label>
        Search <input value={text} onChange={e => setText(e.target.value)} />
      </label>
      <p>{query !== text ? 'Updating the album…' : \`Album for "\${query}"\`}</p>
      <Album query={query} />
    </>
  );
}

// Album.jsx: memo, so that React can skip it while the letter is drawn
import { memo } from 'react';
import { stamps } from './stamps.js';
import { Stamp } from './Stamp.jsx';

export const Album = memo(function Album({ query }) {
  return (
    <ul className="album">
      {stamps.map(stamp => (
        <Stamp key={stamp.id} stamp={stamp} query={query} />
      ))}
    </ul>
  );
});`,
        notes: [
          'The same page with less code. If `text` came as a prop, only this version would be possible.',
          'There is no `isPending`. The comparison of `query` and `text` says the same thing.',
          '`memo` belongs to **both** versions. Its only prop is a string, so the comparison is reliable. An object or a function created in the parent would be new each time and would spoil it.',
          'The work is spread over 12,000 small `Stamp` components. That gives React 12,000 places where it can stop.'
        ] },
      { label: 'WishButton.jsx: a transition that waits for the server', lang: 'jsx',
        code: `// WishButton.jsx: a transition that waits for the server
import { startTransition, useState, useTransition } from 'react';

export function WishButton({ stamp, saveWish }) {
  const [wishes, setWishes] = useState([]);
  const [isPending, startSaving] = useTransition();

  function handleClick() {
    if (isPending) return;
    startSaving(async () => {
      const saved = await saveWish(stamp.id);
      startTransition(() => setWishes(saved));
    });
  }

  return (
    <>
      <button aria-disabled={isPending} onClick={handleClick}>
        {isPending ? 'Saving…' : \`Wish for the \${stamp.name}\`}
      </button>
      <p>{wishes.length} on your wish list</p>
    </>
  );
}`,
        notes: [
          '`isPending` becomes `true` with the click and stays so while the server works. You need no `loading` state and no `finally`.',
          'The inner `startTransition` marks the update after the `await` again. It is the one imported from `react`, because no second `isPending` is needed.',
          '`if (isPending) return` avoids two Actions that overtake each other. In the test, two quick clicks sent one request.',
          'If `saveWish` fails, the error goes to the nearest **error boundary**, because the transition comes from the hook. With the imported `startTransition` as the outer one, it became an uncaught error of the window, and the boundary showed nothing.'
        ] },
      { label: 'Catalogue.test.jsx: the album must come second', lang: 'jsx',
        code: `// Catalogue.test.jsx: three stamps are enough
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Catalogue } from './Catalogue.jsx';
import { CatalogueDeferred } from './CatalogueDeferred.jsx';

const seen = [];
vi.mock('./stamps.js', () => ({
  stamps: [{ id: 1, name: 'red steamship' }, { id: 2, name: 'blue heron' }, { id: 3, name: 'red queen' }]
}));
vi.mock('./Stamp.jsx', () => ({
  Stamp: ({ stamp, query }) => {
    seen.push(document.querySelector('p')?.textContent);
    return <li>{stamp.name.includes(query) ? stamp.name : ''}</li>;
  }
}));
afterEach(cleanup);

test.each([Catalogue, CatalogueDeferred])('%o', async Page => {
  render(<Page />);
  const field = screen.getByLabelText('Search');
  seen.length = 0;

  await userEvent.type(field, 'h');
  expect(seen).toEqual(Array(3).fill('Updating the album…'));

  await userEvent.type(field, 'ip');
  expect(field.value).toBe('hip');
  expect(screen.getByText('red steamship')).toBeDefined();
  expect(screen.queryByText('blue heron')).toBeNull();
  expect(screen.getByText('Album for "hip"')).toBeDefined();
});`,
        notes: [
          'The false `Stamp` writes down what the page says at the moment when it is rendered. That makes the order visible.',
          '`Array(3)` checks two things at once. The hint was on the screen first, and each stamp was rendered once. Without `memo` there are six entries. Without the transition there are three with another text.',
          'The second half checks the result.',
          'Run with Vitest 5.1.2 and jsdom: both versions pass. It says nothing about speed.'
        ] }
    ],
    demos: [
      {
        title: 'Watch the thrown-away work',
        intro: 'A small imitation of the album. Each letter needs 320 ms of real work in this page. Choose how the work is done, and let a robot type "ship", one letter every 150 ms. You can also type yourself.',
        markup: `<div class="demo-controls"><label>The album is rendered <select class="tw-how"><option value="block">in one go (plain state)</option><option value="pieces">in pieces (transition)</option></select></label><button type="button" class="tw-run">Robot types ship</button><label>Search <input class="tw-field" type="text" autocomplete="off" size="12"></label></div>
          <div class="demo-stage"><ol class="tw-bars"></ol></div><p class="demo-readout tw-read" aria-live="polite"></p>`,
        css: '.tw-bars{list-style:none;margin:0;padding:0;min-height:9.5em}.tw-bars li{display:grid;grid-template-columns:6em 1fr 9em;gap:.6em;align-items:center;margin:.3em 0}.tw-track{height:1.1em;border:1px solid #64748b;border-radius:3px;overflow:hidden}.tw-fill{display:block;height:100%;background:#f87171}.is-done .tw-fill{background:#4ade80}:root[data-theme="light"] .tw-fill{background:#dc2626}:root[data-theme="light"] .is-done .tw-fill{background:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), COST = 320, now = () => performance.now();
          let tries = [], waits = [], current = null, timers = [];
          const channel = new MessageChannel();
          const work = ms => { const end = now() + ms; while (now() < end); };
          function draw() {
            G.put($('.tw-bars'), tries.slice(-5).map(t => { const part = Math.round(t.done / COST * 100), bar = G.el('span', { class: 'tw-fill' }); bar.style.width = part + '%'; return G.el('li', { class: part === 100 ? 'is-done' : null }, G.el('code', {}, t.word || '(empty)'), G.el('span', { class: 'tw-track' }, bar), G.el('span', {}, part === 100 ? 'on the screen' : t.dropped ? 'dropped at ' + part + '%' : 'working')); }));
          }
          function report() {
            const finished = tries.filter(t => t.done >= COST).length, dropped = tries.filter(t => t.dropped).length;
            G.put($('.tw-read'), 'Longest wait for a letter: ' + Math.round(Math.max(...waits)) + ' ms. Albums finished: ' + finished + '. Albums dropped half finished: ' + dropped + '.');
          }
          channel.port1.onmessage = () => {
            const t = current; if (!t) return;
            const start = now(); work(Math.min(5, COST - t.done)); t.done = Math.min(COST, t.done + now() - start);
            if (t.done >= COST) { current = null; draw(); report(); } else channel.port2.postMessage(0);
          };
          function letter(word, asked) {
            const t = { word, done: 0, dropped: false }; tries.push(t);
            if ($('.tw-how').value === 'block') { work(COST); t.done = COST; waits.push(now() - asked); draw(); report(); return; }
            if (current) current.dropped = true;
            const running = !!current; current = t; waits.push(now() - asked); draw();
            if (!running) channel.port2.postMessage(0);
          }
          function reset(text) { timers.forEach(clearTimeout); timers = []; tries = []; waits = []; current = null; $('.tw-field').value = ''; draw(); G.put($('.tw-read'), text); }
          $('.tw-run').addEventListener('click', () => {
            reset('The robot is typing.'); const start = now() + 50;
            ['s', 'sh', 'shi', 'ship'].forEach((w, i) => timers.push(setTimeout(() => { $('.tw-field').value = w; letter(w, start + i * 150); }, 50 + i * 150)));
          });
          $('.tw-field').addEventListener('input', e => letter(e.target.value, e.timeStamp));
          $('.tw-how').addEventListener('change', () => reset('Another way of working. Start the robot.'));
          reset('Start the robot.');
        },
        read: 'In one go, all four albums are finished, and the last letters wait longest, because each one stands behind the work of those before it. In pieces, the letters hardly wait, the first three albums are dropped, and only "ship" is finished. The work here is a timed loop and not React, but the rule is the same: short pieces, look up, begin again.'
      },
      {
        title: 'What does each render see?',
        intro: 'Agata types one letter, "s". Choose how the code is written, and read what React renders, one row for each render.',
        markup: `<div class="demo-controls"><label>Code <select class="rd-code"><option value="plain">one state for both</option><option value="transition">setQuery in startTransition</option><option value="deferred">useDeferredValue(text)</option><option value="inside">setText in startTransition</option></select></label><label class="rd-check"><input type="checkbox" class="rd-memo" checked> album in <code>memo</code></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Render</th><th scope="col">The field shows</th><th scope="col">Word for the album</th><th scope="col">Album</th></tr></thead><tbody class="rd-rows"></tbody></table></div><p class="demo-readout rd-read" aria-live="polite"></p>`,
        css: '.demo-controls .rd-check{display:flex;flex-direction:row;align-items:center;gap:.4em}.rd-rows .is-slow{color:#f87171;font-weight:700}.rd-rows .is-skip{color:#4ade80}:root[data-theme="light"] .rd-rows .is-slow{color:#b91c1c}:root[data-theme="light"] .rd-rows .is-skip{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() {
            const code = $('.rd-code').value, memo = $('.rd-memo').checked, two = code !== 'plain';
            const rows = two ? [['1, urgent', code === 'inside' ? '' : 's', '', !memo], ['2, in the background', 's', 's', true]] : [['1, urgent', 's', 's', true]];
            G.put($('.rd-rows'), rows.map(([n, field, word, album]) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', {}, field || '(empty)'), G.el('td', {}, word || '(empty)'), G.el('td', { class: album ? 'is-slow' : 'is-skip' }, album ? '12,000 stamps rendered' : 'skipped'))));
            G.put($('.rd-read'), code === 'plain' ? 'The letter waits for 12,000 stamps. memo cannot help, because the word has really changed.'
              : code === 'inside' ? 'The field is put back to the old text first. Fast typing loses letters.' + (memo ? '' : ' And the album is rendered twice.')
              : memo ? 'The letter appears after the first render, and that one is cheap.' : 'The first render draws 12,000 stamps with the old word. The letter waits, and the work has doubled.');
          }
          $('.rd-code').addEventListener('change', show); $('.rd-memo').addEventListener('change', show); show();
        },
        read: 'Take the tick away and compare the two hooks: both lose their effect in the same way. The table is a model, but its eight cases were compared with the renders of React 19.3.1, and they are the same.'
      }
    ],
    mistakes: [
      { wrong: 'A transition makes the album render faster.', right: 'It makes the render interruptible. The work is the same, and with restarts it is more: 29,339 rendered stamps instead of 12,000 for the last word.' },
      { wrong: 'I put everything into `startTransition`, the field as well.', right: 'A controlled field needs an urgent state. In the test, "ship" became "p", because React kept putting the old text back.' },
      { wrong: '`memo` is needed only with `useDeferredValue`.', right: 'It is needed with both. The urgent render calls the parent again, and without `memo` or the compiler the slow child is rendered with it.' },
      { wrong: '`useDeferredValue` is a debounce without a number.', right: 'A debounce waits and then blocks. The hook begins at once, and its render can be interrupted. On a fast device you do not notice it.' },
      { wrong: 'Now we send fewer requests.', right: 'No. These hooks change the order of rendering. For fewer requests, use a debounce, cancel old ones, or use a cache.' },
      { wrong: 'After `await saveWish()`, my update is still part of the transition.', right: 'The mark is lost at the first `await`. Wrap the update in `startTransition` again.' },
      { wrong: 'The field reacts in 64 ms, so the page is fast.', right: 'The album came 419 ms after the last letter, later than before. Measure the time to the right result as well, and make the album cheaper.' }
    ],
    say: [
      'When one key press changes the field and a slow list, React renders both together, and the letter waits. I first split the state: the text of the field stays urgent, and the word for the list becomes non-urgent.',
      'If the setter is mine, I set the second state in startTransition. If I only receive the value, I use useDeferredValue. React then does two renders. The first one is urgent and shows the letter. The second one runs in the background in small pieces. If a new letter comes, React throws the half-finished render away and begins again.',
      'This works only if the slow part is skipped in the urgent render, so it has to be wrapped in memo, or the compiler has to do it. That is true for both hooks. And the state of a controlled input never goes into a transition.',
      'The hooks do not reduce work, and they do not reduce requests. One slow component and the commit cannot be interrupted. So I make the render smaller first, use a debounce for requests, and measure in a production build with a slowed-down processor.'
    ],
    follow: [
      ['How is a transition different from a debounce of 300 ms?', 'A debounce waits a fixed time on every device, and then does its work in one piece. In our measurement on a fast computer the album came 364 ms after the last letter, and 63 ms with the deferred value. The price of the hook is work that is thrown away. For requests I prefer the debounce, because an unneeded request costs the server something. For rendering I take the transition.'],
      ['Can you use both hooks for the same value?', 'You can, but it gains nothing. If the update already comes from a transition, `useDeferredValue` returns the new value at once and starts no second render, because the work is in the background anyway. It does make sense in a component that does not know its parents: some pass urgent values, others do not.'],
      ['Why does the page show the old content instead of a spinner?', 'Because replacing visible content by a spinner feels like a step back. In a transition React keeps the old content when a component suspends, and `isPending` lets me show a small hint. If the content belongs to something quite different, for example another stamp, old content would be misleading. Then I give the boundary a `key`, and the fallback appears.'],
      ['Which React versions do you need?', 'Both hooks exist since React 18, and they need `createRoot`. Async functions in a transition and the second argument of `useDeferredValue` came with React 19. On 18, an async function gives you `isPending` only for the part before the `await`.'],
      ['The typing still stutters with a transition. Where do you look?', 'First I check whether the slow part is rendered in the urgent render, in the React Profiler. That is a missing `memo`, or a prop that is new each time. Then I look for a single component with a long loop, and for a commit with thousands of changed elements. After that I look at the hint itself, and at scripts that are not React, such as analytics on each key press.']
    ],
    quiz: [
      ['`startTransition(() => { setTimeout(() => setQuery(next), 0) })`. Is the update a transition?', 'No. The timer fires after the call has ended, so nothing marks the update. Turn it round: call `startTransition` inside the timer.'],
      ['The album is not in `memo`. How many stamps does React render for one letter with `useDeferredValue`?', '24,000. First 12,000 with the old word in the urgent render, then 12,000 with the new word.'],
      ['Agata types "ship" quickly. Does the album for "sh" ever appear?', 'Only after a pause in the typing. Otherwise the render for "sh" is dropped when the "i" arrives.'],
      ['A chart component gets `filters` from a parent that you cannot change. Which hook?', '`useDeferredValue`. You have no setter that you could wrap. The slow chart goes into a `memo` child that receives the deferred copy.'],
      ['An effect in the album sends a message to analytics. How often does it run, if three renders are dropped and one is finished?', 'Once. Effects run after a commit, and dropped renders are never committed.'],
      ['`const filter = useDeferredValue({ query, land })`. What is wrong?', 'The object is new on each render, so React does an unneeded background render every time. Defer the single values, or create the object outside of the render.'],
      ['One component needs 300 ms for a loop. Does a transition help?', 'Only partly. The letter that starts it appears first. But the next key has to wait for the end of the loop, because React cannot stop inside a component.']
    ],
    takeaways: [
      'An urgent update answers a key or a click, and a transition may come later.',
      'Two values make it possible: one for the field, one for the slow part.',
      'React renders a transition in pieces, and starts again from zero when something urgent comes.',
      'Both hooks need `memo` or the React Compiler around the slow part.',
      'Take `useTransition` if you call the setter, and `useDeferredValue` if you receive the value.',
      'After an `await`, wrap state updates in `startTransition` again.',
      'The hooks do not reduce work or requests, and cannot interrupt one component or the commit.',
      'Measure the wait for the letter and the time to the right result, in a production build.'
    ],
    related: ['inp-5000-filter-optimization', 'memo-usememo-usecallback', 'use-hook-suspense', 'debounce-throttle-full', 'virtualisation'],
    staff: [
      'Make the slow part smaller first. Interrupting is for what remains.',
      'Count renders in development, measure time in production.',
      'Test the order of the commits, because the final result looks right even without `memo`.',
      'Decide as a team what is urgent, and never let people act on a stale value without a hint.'
    ],
    sources: [
      ['React Docs: useTransition', 'https://react.dev/reference/react/useTransition'],
      ['React Docs: useDeferredValue', 'https://react.dev/reference/react/useDeferredValue'],
      ['React Docs: startTransition', 'https://react.dev/reference/react/startTransition'],
      ['React Docs: Suspense', 'https://react.dev/reference/react/Suspense'],
      ['web.dev: Interaction to Next Paint (INP)', 'https://web.dev/articles/inp']
    ],
    portal: {
      good: [
        'Keep the text of the field urgent and set the word for the slow part in `startTransition`, or defer a received value with `useDeferredValue`. React renders it in pieces and restarts when a new letter comes.',
        'Both hooks need `memo` around the slow part. They change the order, not the amount of work or the number of requests.'
      ],
      code: { lang: 'jsx', tags: ['react', 'useTransition', 'performance'], src: "function handleChange(event) {\n  const next = event.target.value;\n  setText(next);                          // urgent: the field\n  startTransition(() => setQuery(next));  // may wait: the album\n}" }
    }
  });
})();
