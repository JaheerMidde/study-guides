(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: what is still in the big store, and the homes that have been found.
  const ALL = ['boards from the API', 'filter: size M', 'name and phone', 'menu is open', 'bag of the visitor', 'booking is running'];
  const HOMES = [['server cache', 0], ['address', 1], ['form', 2], ['component', 3], ['small store', 4], ['state machine', 5]];
  const fr = (n, note, k = 'd-dim') => `${T(116, 20, 'the big store', 'd-dim d-small d-mid')}${ALL.map((t, i) => B(12, 30 + i * 34, 208, 29, i < n ? 'f-none' : i === n ? 'f-orange' : 'f-grey', [i < n ? '' : t, R])).join('')}
    ${T(500, 20, 'a better home', 'd-dim d-small d-mid')}${HOMES.map(([h, i]) => `${B(300, 30 + i * 34, 130, 29, i < n ? 'f-green' : 'f-none', [i < n ? h : '', 'd-bold d-small'])}${i < n ? T(444, 49 + i * 34, ALL[i], R) : ''}${i < n ? A(`M224 ${44 + i * 34} H296`, i === n - 1 ? '-good' : '') : ''}`).join('')}${T(360, 262, note, k + ' d-mid')}`;

  registerGuide('choosing-state-management', {
    schema: 2,
    id: 'choosing-state-management', track: 'modern-react', order: 6, level: 'Hard',
    title: 'Choosing state management: local state, Context, Redux Toolkit, Zustand, signals and state machines',
    concepts: ['react', 'state management', 'redux', 'zustand', 'context', 'state machines'],
    verified: '2026-12-25',
    goal: 'A surf hire shop shows "1 board left" to somebody who has just booked the last one. The data went into a global store in the morning and nobody told it about the booking. The team argues whether Zustand would have been better than Redux. By the end of this guide you will be able to ask the better question, sort every piece of state into one of six homes, measure what a tool does to rendering, and give a reason for your choice that has nothing to do with taste.',
    question: ['Choosing state management: local state, Context, Redux Toolkit, Zustand, signals and state machines.'],
    ask: [
      'How do you decide **where** a piece of state belongs?',
      'Why is data from a server a **different problem** from an open menu?',
      'When is Context enough, and what happens when its value changes **often**?',
      'When do you use Zustand, Redux Toolkit, signals or a **state machine**?'
    ],
    plain: 'An app has to remember many things: what is on the shelves, what the visitor typed, whether a menu is open. Where do you keep each of them, so that everybody who needs it sees the right value, and nothing is redrawn without a reason?',
    expects: [
      'That you **sort first** and choose a tool afterwards.',
      'That you call server data a **copy** which gets old, and give it to something that knows this.',
      'That you can say who renders again, with a number and not with a feeling.',
      'That you compute what can be computed, and do not store it a second time.',
      'That you name what your choice **costs**: size, new words to learn, one more place to look.'
    ],
    words: [
      ['State', 'Everything the app remembers and that can change.'],
      ['Local state', 'State that belongs to one component: `useState` or `useReducer`.'],
      ['Lifting up', 'Moving state to the nearest parent of all components that need it.'],
      ['Server state', 'Data whose original is on a server. The browser only has a copy.'],
      ['Server cache', 'A library that looks after such copies: loading, sharing, checking again. TanStack Query, SWR and RTK Query are examples.'],
      ['URL state', 'State in the address, such as `?size=M`. It survives a reload and can be sent to a friend.'],
      ['Client state', 'State that exists only in the browser, and whose original is there.'],
      ['Context', 'A way in React to hand a value to all components below, without passing it through props.'],
      ['Store', 'An object outside the components that holds state and tells subscribers about changes.'],
      ['Selector', 'A function that picks one part of a store. The component renders again only if this part changed.'],
      ['Signal', 'A value that knows who has read it, and tells only these readers about a change.'],
      ['State machine', 'A list of named states and of the events that lead from one to another.'],
      ['Derived value', 'Something that can be computed from other state, such as a total.'],
      ['Render', 'React calls your component function to find out how it should look now.']
    ],
    prereqs: [['state', 'useState and how updates work'], ['react-context-rerenders', 'why Context renders its readers'], ['zustand-rerender-storm', 'selectors in Zustand']],
    analogy: {
      title: 'where things are kept in the shop',
      paras: [
        'Tamsin runs Saltmarsh Surf Hire. She does not keep everything in one drawer. The number of boards is written on the wall at the harbour, and she has only a note with this morning\'s number. The size a customer asked for stands on the slip that the customer carries around. What somebody is just filling in stays on their form. And the pencil behind her ear is nobody else\'s business.',
        'When the note says "1 board" and the wall says "0", the question is not which drawer the note was in. The question is **who checks the wall again, and when**. A nicer drawer does not help. That is the mistake behind most arguments about state libraries.'
      ]
    },
    figures: [
      {
        id: 'homes', viewBox: '0 0 720 322', title: 'Six questions, in this order',
        desc: 'A list of six questions, each with a home. Can it be computed? Do not store it. Is the original on a server? Server cache. Should a link or the Back button bring it back? Address. Is it being typed into a form? The form. Do only one component and its children need it? useState. The rest is shared client state: Context if it seldom changes, a store with selectors if it changes often.',
        caption: 'Stop at the **first yes**. At the surf shop, only the bag came through to the last line.',
        svg: `${[['Can it be computed from something else?', 'do not store it', 'f-grey'], ['Is the original on a server?', 'server cache', 'f-purple'], ['Should a link or Back bring it back?', 'the address', 'f-blue'], ['Is it being typed into a form?', 'the form', 'f-blue'], ['Is it used in one part of the page only?', 'useState there', 'f-blue'], ['What is left is shared', 'Context, or a store', 'f-green']].map(([q, h, c], i) => `${B(12, 12 + i * 52, 400, 40, 'f-none', [q, R])}${A(`M412 ${32 + i * 52} H476`)}${T(444, 26 + i * 52, i < 5 ? 'yes' : '', 'd-dim d-small d-mid')}${B(480, 12 + i * 52, 228, 40, c, [h, 'd-bold d-small'])}${i < 5 ? A(`M212 ${52 + i * 52} V${61 + i * 52}`) : ''}`).join('')}`
      },
      {
        id: 'renders', viewBox: '0 0 720 316', title: 'One board goes into the bag: how many of 200 cards render?',
        desc: 'Bars. useState at the top with props: 200. The same with memo cards: 1. Context: 200. Zustand reading the whole store: 200. Zustand with a selector: 1. Redux Toolkit with a selector: 1. Preact signals: 1.',
        caption: 'The line does not run between libraries. It runs between "**tell everybody**" and "**tell those whose part changed**".',
        svg: `${[['useState, props', 200], ['useState, memo cards', 1], ['Context', 200], ['Zustand, whole store', 200], ['Zustand, selector', 1], ['Redux Toolkit, selector', 1], ['Preact signals', 1]].map(([n, v], i) => `${T(14, 34 + i * 38, n, R)}<rect class="${v > 1 ? 'f-red' : 'f-green'}" x="230" y="${16 + i * 38}" width="${Math.max(3, v * 2)}" height="26" rx="4"/>${T(240 + Math.max(3, v * 2), 34 + i * 38, v, R)}`).join('')}
          ${T(360, 302, 'React 19.3.1 in jsdom, without the React Compiler', 'd-dim d-small d-mid')}`
      },
      {
        id: 'copy', viewBox: '0 0 720 256', title: 'The last board is booked',
        desc: 'Left: list and badge each loaded the data into the store, two requests. After the booking the store still says 1 and the server says 0. Right: a server cache made one request for both. After the booking the entry is marked as old, a second request brings 0, and both show 0.',
        caption: 'The store did nothing wrong. Nobody had told it that its number is only a **copy**.',
        svg: `${T(170, 22, 'copied into a store', 'd-bold d-small d-mid')}${B(14, 36, 140, 50, 'f-red', ['list: 1 left', 'd-bold d-small'])}${B(186, 36, 140, 50, 'f-red', ['badge: 1 left', 'd-bold d-small'])}${B(60, 116, 220, 44, 'f-grey', ['store: 1', M])}${B(60, 180, 220, 44, 'f-orange', ['server: 0', M])}${A('M130 116 L100 90')}${A('M210 116 L240 90')}${T(170, 246, '2 requests, then silence', 'd-bad d-small d-mid')}
          <path class="d-line d-dash" d="M360 14 V228"/>
          ${T(550, 22, 'server cache', 'd-bold d-small d-mid')}${B(394, 36, 140, 50, 'f-green', ['list: 0 left', 'd-bold d-small'])}${B(566, 36, 140, 50, 'f-green', ['badge: 0 left', 'd-bold d-small'])}${B(440, 116, 220, 44, 'f-purple', ['cache: 0', M])}${B(440, 180, 220, 44, 'f-orange', ['server: 0', M])}${A('M510 116 L480 90')}${A('M590 116 L620 90')}${A('M640 180 V164', '-good')}${T(550, 246, '1 request for both, 1 after the booking', 'd-good d-small d-mid')}`
      },
      {
        id: 'machine', viewBox: '0 0 720 224', title: 'Four booleans, or one name',
        desc: 'Left: four booleans, isEditing, isSending, isError, isDone, give 16 combinations, of which 4 make sense. Right: four states. Choosing goes to sending with BOOK, sending goes to booked with DONE or to failed with FAIL, failed goes back to sending with BOOK or to choosing with CHANGE.',
        caption: 'In "sending" there is **no arrow for BOOK**. So a second click cannot do anything, and nobody has to remember to check for it.',
        svg: `${T(110, 22, '4 booleans', 'd-bold d-small d-mid')}${Array.from({ length: 16 }, (_, i) => { const ok = [1, 2, 4, 8].includes(i); return `<rect class="${ok ? 'f-green' : 'f-red'}" x="${30 + (i % 4) * 42}" y="${36 + Math.floor(i / 4) * 34}" width="36" height="28" rx="5"/>`; }).join('')}${T(110, 196, '16 combinations, 4 make sense', 'd-dim d-small d-mid')}
          ${B(270, 40, 120, 44, 'f-blue', ['choosing', 'd-bold d-small'])}${B(450, 40, 110, 44, 'f-orange', ['sending', 'd-bold d-small'])}${B(612, 40, 96, 44, 'f-green', ['booked', 'd-bold d-small'])}${B(450, 146, 110, 44, 'f-red', ['failed', 'd-bold d-small'])}
          ${A('M390 62 H446')}${T(418, 54, 'BOOK', 'd-dim d-small d-mid')}${A('M560 62 H608')}${T(585, 54, 'DONE', 'd-dim d-small d-mid')}${A('M490 84 V142')}${T(468, 118, 'FAIL', 'd-dim d-small d-mid')}${A('M524 146 V88')}${T(552, 118, 'BOOK', 'd-dim d-small d-mid')}${A('M450 170 C370 170 334 140 332 88')}${T(372, 194, 'CHANGE', 'd-dim d-small d-mid')}`
      },
      {
        id: 'size', viewBox: '0 0 720 262', title: 'What each tool adds to the download',
        desc: 'Compressed size without React. Zustand 0.4 kilobytes, Jotai 3.3, Preact signals for React 3.3, Redux Toolkit with react-redux 10.3, TanStack Query 10.5, XState with its React package 14.4.',
        caption: 'Size is one argument, and seldom the deciding one. A tool that nobody on the team understands costs **more than ten kilobytes**.',
        svg: `${[['Zustand', 0.4], ['Jotai', 3.3], ['Preact signals for React', 3.3], ['Redux Toolkit + react-redux', 10.3], ['TanStack Query', 10.5], ['XState + @xstate/react', 14.4]].map(([n, v], i) => `${T(14, 34 + i * 36, n, R)}<rect class="f-blue" x="250" y="${16 + i * 36}" width="${v * 27}" height="26" rx="4"/>${T(260 + v * 27, 34 + i * 36, v + ' kB', R)}`).join('')}
          ${T(360, 250, 'only the functions of a small app, bundled with esbuild, gzip, December 2026', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'sort', viewBox: '0 0 720 276', title: 'Emptying the big store',
      desc: 'Seven frames. A big store holds six things: boards from the API, the filter size M, name and phone, whether the menu is open, the bag of the visitor and whether a booking is running. One after the other gets a better home: server cache, address, form, component, small store, state machine.',
      svg: `<g class="step-frame" data-caption="Step 1: this is where the surf shop started. Everything is in one global store: six things with very different needs. Each of them has an action, a reducer and a selector, and a change to one of them may render parts that have nothing to do with it.">${fr(0, 'one place for everything')}</g>
        <g class="step-frame" data-caption="Step 2: the boards come from the API. The original is on the server and changes there, also when this page does nothing. They go to a server cache, which knows how old its copy is and when to ask again.">${fr(1, 'the original is on the server')}</g>
        <g class="step-frame" data-caption="Step 3: the filter. A visitor wants to send the list for size M to a friend, and expects that the Back button brings it back. The address can do both, without any code for saving.">${fr(2, 'a link should bring it back')}</g>
        <g class="step-frame" data-caption="Step 4: name and phone. While somebody is typing, nobody else needs these letters. The form holds them, and gives them away when it is sent.">${fr(3, 'only the form needs it')}</g>
        <g class="step-frame" data-caption="Step 5: is the menu open? One component asks and the same component answers. useState in the menu. If the menu is deleted one day, its state goes with it, and nobody has to clean up a store.">${fr(4, 'one component asks and answers')}</g>
        <g class="step-frame" data-caption="Step 6: the bag. The list, the badge in the header and the booking page all need it, and it changes with every click. There is no server that knows it yet. This is real shared client state, so it stays in a store, but now a small one.">${fr(5, 'really shared, and changes often')}</g>
        <g class="step-frame" data-caption="Step 7: the booking. It has steps, it can fail, and a second click must not book twice. A small table of states and events says what is allowed. The big store is empty, and nobody misses it.">${fr(6, 'six things, six homes', 'd-good')}</g>`
    }],
    bigPicture: [
      '"Which state library should we use?" sounds like one question. It is really six questions with six answers, because the word state covers things that have little in common. A copy of the stock gets old by itself. An open menu does not. A filter should survive a reload. A half-typed phone number should not appear anywhere else.',
      { figure: 'homes' },
      'When everything has found its home, very little is left over for a global store. In many apps it is a theme, the signed-in user and one or two things like the bag. For those, almost every tool is good enough, and you can choose by your team and not by a benchmark.'
    ],
    stepsIntro: ['Saltmarsh Surf Hire shows 200 boards and wetsuits on `surfhire.example`. Rohan builds the page with React. Everything that is counted here was measured with React 19.3.1, Zustand 5.1.1, Redux Toolkit 2.17.0, react-redux 9.3.3, Preact signals for React 3.13.0, TanStack Query 5.108.9 and XState 5.33.5 in Node 24.24.0 with jsdom. The React Compiler was off. **No real browser was used**, so there are counts and sizes here, but no times.'],
    steps: [
      {
        title: 'sort before you choose',
        body: [
          { stepper: 'sort' },
          'Take one page and write down everything it remembers. Then go through the questions of the figure for each item, and stop at the first yes. The order matters. Whether something can be **computed** comes first, because the best state is the one that does not exist. The number in the badge is `bag.length`. If you store it as well, one day the two will be different.',
          'Do this together with the team, on a real page. After half an hour, the question about the library usually looks much smaller.'
        ]
      },
      {
        title: 'give server data to something that knows it is a copy',
        body: [
          { figure: 'copy' },
          'In the experiment, a list and a badge loaded the stock into a Zustand store. That took two requests, because neither knew about the other. Then the last board was booked. The store still said 1. It would have been the same with Redux, with Context or with a signal.',
          'With TanStack Query, both components asked for `[\'items\']`, and one request was sent. After the booking, the code said "this is old now", and the cache asked again. Both showed 0. In a framework with loaders or Server Components, the framework can do this job.',
          'You can write all this yourself in a store: loading and error for each request, sharing, asking again when the tab becomes visible, cancelling. Then you have written a server cache. It is better to take one that is tested, and to put only client state into your store.'
        ]
      },
      {
        title: 'use the address and the form',
        body: [
          'A filter, a page number, a sort order, an open tab: if somebody copies the address, what should the friend see? If the answer is "the same", it belongs in the address. The Back button then works, a reload works, and support can ask for the link. In the walk, a hook of about 20 lines does this without a library. A router gives you the same, tested.',
          'Be careful with things that change with every key. Write them into the address when the typing stops, or with `replaceState`. Otherwise Back goes through every letter. And do not put anything private there, because addresses end up in logs.',
          'Form fields can stay in the form. React 19 gives you the values in the action when the form is sent. You need state for a field only if something else on the page has to react while the visitor is typing.'
        ]
      },
      {
        title: 'keep it local, and lift it only as far as needed',
        body: [
          '`useState` in the component is the default. If a brother needs the value as well, move it to the parent of both, and not to the top of the app. The higher it lives, the more is rendered when it changes.',
          { figure: 'renders' },
          'Look at the first two lines. With the bag at the top and plain props, 200 cards rendered for one click. With `memo` around the card and simple props, it was one. No library was needed. So before you install a store because of slow rendering, try this first.',
          'A store solves a different problem: that the value has to travel through many components which do not care about it. That is a good reason. "Our app is getting big" is not.'
        ]
      },
      {
        title: 'Context for what seldom changes',
        body: [
          'Context hands a value to everybody below. It has no selector. When the value changes, every component that reads it renders, also those that use only another part of the object, and also those in a `memo`. In the test, all 200 cards rendered when one board went into the bag.',
          'So it fits well for values that change once in a while: the theme, the language, the signed-in user, or a function that never changes. It does not fit the bag, and even less the position of the mouse. If two things change at different times, use two contexts. If one component changes the value and others read it, separate the value from the function that changes it.',
          'Context is also not a store. It does not hold anything. It only carries a value that somebody else holds, usually a `useState`. That is why the combination "Context for access, a store for the content" is common and sensible, for example to give each request on the server its own store.'
        ]
      },
      {
        title: 'a store with selectors for what changes often',
        body: [
          'Zustand, Redux Toolkit and signals all rendered one card of 200. In the first two, each card asked for its part, "is my id in the bag?", and React compared the answer with the last one. The selector ran about 200 times, which is cheap. The rendering is what costs.',
          { figure: 'size' },
          'All of this is lost with one careless line. `const { bag } = useStore()` reads the whole store, and then 200 cards rendered even when only the **theme** changed. A selector that builds a new object each time is worse: with Zustand 5 it ended in "Maximum update depth exceeded".',
          { table: { title: 'How to choose among them', head: ['Tool', 'Good for', 'Price'], rows: [
            ['Zustand', 'a few shared things, small teams, little ceremony', 'no fixed structure; agree on one'],
            ['Redux Toolkit', 'many people, many changes, a log of every action', 'more words to learn, more files'],
            ['signals', 'very many small updates, for example a live table', 'an extra layer in React, fewer people know it'],
            ['Jotai', 'many small values that depend on each other', 'it is easy to lose the overview']
          ], note: 'If RTK Query already loads your server data, Redux Toolkit is there anyway. Then use it for the small rest, too.' } }
        ]
      },
      {
        title: 'a state machine for things with steps',
        body: [
          { figure: 'machine' },
          'The booking can be in four states: choosing, sending, failed, booked. Written as four booleans, there are 16 combinations, and 12 of them make no sense, such as "sending and failed". Every one of the 12 is a bug that is waiting for its chance, usually a spinner that never stops.',
          'One field with a name fixes that. A table says which event leads where, and everything that is not in the table is ignored. In the test, the events BOOK, BOOK, FAIL, BOOK, DONE led through sending, sending, failed, sending, booked. The second BOOK changed nothing. A `useReducer` with such a table is enough for most cases.',
          'XState makes sense when there is more: states inside states, timers, several things at the same time, or a diagram that you want to show to people who do not read code. For a menu that is open or closed, a boolean is perfect.'
        ]
      }
    ],
    stepsAfter: ['At the surf shop, 40 actions became 6. The bag is in a Zustand store with 12 lines, the booking in a reducer. Nobody asked about Redux or Zustand again. The answer had become uninteresting, and that is a good sign.'],
    staffIntro: 'A staff-level answer adds four points: how to move an existing app, what a store means on the server, how stores and transitions get along, and how to keep a decision alive.',
    staffPoints: [
      { title: 'Move out of a big store, do not rewrite it', body: [
        'Take one kind of state after the other, and begin with server data, because it usually makes up most of the store and causes most of the bugs. Put it behind a hook such as `useBoards()`. Then you can change what is inside the hook without touching the pages.',
        'Leave the old store for the rest and set a rule: nothing new goes in. A store that only gets smaller disappears by itself. A rewrite that stops half way leaves you with two systems for ever.'
      ] },
      { title: 'On the server, a store can belong to everybody', body: [
        'A store that is created when a file is loaded exists once in the browser. On the server it also exists once, but for **all** visitors at the same time. The bag of one visitor can end up in the page of another.',
        'So create the store for each request, and hand it down through Context. Test it with two requests at the same time, because one visitor alone never shows this bug.'
      ] },
      { title: 'Stores and transitions', body: [
        'State inside React can be updated with low priority: `startTransition` keeps typing smooth while a long list renders. An external store is read with `useSyncExternalStore`, and the React documentation says that a change to such a store during a transition falls back to a blocking update.',
        { callout: { kind: 'staff', paras: ['For most things, such as a bag, this does not matter. For a value that makes a very large part of the page render, it is an argument for keeping it in React state, close to where it is used.'] } }
      ] },
      { title: 'Write the decision down', body: [
        'One page is enough: the six questions, one example from your app for each, and the tools you agreed on. Link it in the template for merge requests. The most frequent mistake in reviews is then easy to name: "this is server data".',
        'Also write when you would decide differently, for example "if more than two teams change the same store". A decision without a condition gets defended long after its reason has gone.'
      ] }
    ],
    walks: [
      { label: 'server data: in a store, and in a server cache', lang: 'jsx',
        code: `// before: each component makes sure that the data is there
const useShop = create(() => ({ items: null }));
const load = async () => useShop.setState({ items: await api.list() });

function Badge() {
  const items = useShop(s => s.items);
  useEffect(() => { load(); }, []);
  return <p>{items ? items.board : '...'} left</p>;
}
// list and badge on the page:   list 1, badge 1   (2 requests)
// after booking the last one:   list 1, badge 1   the server says 0


// after: both ask for the same key
const useItems = () => useQuery({ queryKey: ['items'], queryFn: api.list });

function Badge() {
  const { data } = useItems();
  return <p>{data ? data.board : '...'} left</p>;
}

function useBook() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: api.book,
    onSettled: () => client.invalidateQueries({ queryKey: ['items'] })     // also after an error: we do not know
  });
}
// list and badge on the page:   list 1, badge 1   (1 request)
// after booking the last one:   list 0, badge 0   (2 requests in all)`,
        notes: [
          'You could call `load()` after the booking in the first version, too. But every place that changes something has to remember it, and it does not help when somebody else books the board.',
          'Another visitor can always be faster. So the server must refuse the booking of a board that is gone, whatever the page shows.'
        ] },
      { label: 'a filter in the address, without a library', lang: 'js',
        code: `const listeners = new Set();
const tell = () => listeners.forEach(f => f());
window.addEventListener('popstate', tell);                          // Back and Forward

const subscribe = f => { listeners.add(f); return () => listeners.delete(f); };

export function useParam(name, fallback) {
  const value = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name) ?? fallback,
    () => fallback                                                  // on the server
  );
  const set = next => {
    const url = new URL(window.location.href);
    if (next === fallback) url.searchParams.delete(name);
    else url.searchParams.set(name, next);
    window.history.pushState(null, '', url);
    tell();                                                         // pushState itself tells nobody
  };
  return [value, set];
}

// const [size, setSize] = useParam('size', 'all');
// 'all'  ->  setSize('M'): 'M', address ?size=M  ->  setSize('L'): 'L'  ->  Back: 'M'`,
        notes: [
          'If your app has a router, use its hook, for example `useSearchParams`. The router needs to know about every change of the address.',
          'What comes from the address was written by anybody. Check it against a list of sizes before you use it.'
        ] },
      { label: 'the bag: who renders?', lang: 'jsx',
        code: `const useBag = create(set => ({
  bag: [],
  theme: 'light',
  add: id => set(s => ({ bag: [...s.bag, id] }))
}));

const Card = memo(function Card({ id }) {
  const { bag } = useBag();                                // whole store
  return <li>{bag.includes(id) ? 'in the bag' : 'free'}</li>;
});
// one board added: 200 cards render       the theme changes: 200 cards render

const Card = memo(function Card({ id }) {
  const inBag = useBag(s => s.bag.includes(id));           // only the answer that this card needs
  return <li>{inBag ? 'in the bag' : 'free'}</li>;
});
// one board added: 1 card renders         the selector ran 203 times

// a selector that builds a new object, in Zustand 5:
const { count } = useBag(s => ({ count: s.bag.length }));
//   The result of getSnapshot should be cached to avoid an infinite loop
//   Maximum update depth exceeded.

const count = useBag(s => s.bag.length);                   // one value, no problem`,
        notes: [
          'The best selector returns a simple value: a boolean, a number, a text. Then the comparison is exact and costs nothing.',
          'If you need several values, call the hook several times, or use `useShallow`, which compares the fields of the object.',
          'The numbers for Redux Toolkit with `useSelector` were the same: one card, and 201 calls of the selector.'
        ] },
      { label: 'the booking as a small table', lang: 'jsx',
        code: `const steps = {
  choosing: { BOOK: 'sending' },
  sending:  { DONE: 'booked', FAIL: 'failed' },
  failed:   { BOOK: 'sending', CHANGE: 'choosing' },
  booked:   {}
};
const next = (state, event) => steps[state][event] ?? state;       // not in the table: nothing happens

function Booking({ bag }) {
  const [state, send] = useReducer(next, 'choosing');

  async function book() {
    send('BOOK');
    try { await api.book(bag); send('DONE'); } catch { send('FAIL'); }
  }

  if (state === 'booked') return <p>See you on the beach!</p>;
  return <>
    {state === 'failed' && <p role="alert">That did not work. Please try again.</p>}
    <button onClick={book} disabled={state === 'sending'}>{state === 'sending' ? 'Booking' : 'Book'}</button>
  </>;
}

// BOOK, BOOK, FAIL, BOOK, DONE, BOOK
// choosing > sending > sending > failed > sending > booked > booked
// the same table in XState 5 went through the same states`,
        notes: [
          'The table protects the **state**. The request itself is protected by the disabled button. Against a lost answer and a second try, only the server can help, with a key that it recognises for the same booking.',
          '`steps` can be tested without React, in one line for each case.'
        ] }
    ],
    demos: [
      {
        title: 'Find a home for a piece of state',
        intro: 'Pick an example from the surf shop, or answer the questions for something from your own app.',
        markup: `<div class="demo-controls"><label>Example <select class="hm-ex"><option value="own">my own</option><option value="stock">number of boards left</option><option value="size">filter: size M</option><option value="phone">the phone number in the form</option><option value="menu">menu is open</option><option value="bag">the bag</option><option value="theme">light or dark</option><option value="total">price of the bag</option></select></label></div>
          <div class="demo-controls hm-q"><label><input type="checkbox" value="calc"> it can be computed</label><label><input type="checkbox" value="server"> the original is on a server</label><label><input type="checkbox" value="link"> a link or Back should bring it back</label><label><input type="checkbox" value="form"> it is being typed into a form</label><label><input type="checkbox" value="shared"> distant parts of the page need it</label><label><input type="checkbox" value="often"> it changes often</label></div>
          <p>Home: <strong class="hm-out"></strong></p><p class="demo-readout hm-read" aria-live="polite"></p>`,
        css: '.hm-q{display:grid;grid-template-columns:repeat(auto-fit,minmax(15em,1fr));gap:.3em .8em}',
        js(root, G) {
          const $ = s => root.querySelector(s), boxes = [...root.querySelectorAll('.hm-q input')];
          const ex = { stock: ['server', 'shared', 'often'], size: ['link', 'shared'], phone: ['form', 'often'], menu: [], bag: ['shared', 'often'], theme: ['shared'], total: ['calc', 'shared', 'often'] };
          function run() {
            const has = v => boxes.find(b => b.value === v).checked;
            const [home, why] = has('calc') ? ['nowhere, compute it', 'A stored copy can disagree with its source. Compute it while rendering, and use useMemo only if that is slow.']
              : has('server') ? ['a server cache', 'The browser has only a copy. TanStack Query, SWR, RTK Query or your framework knows when to ask again.']
              : has('link') ? ['the address', 'Reload, Back and sharing work without extra code.']
              : has('form') ? ['the form', 'Nobody else needs it until the form is sent.']
              : !has('shared') ? ['useState in the component', 'Lift it to the nearest common parent if a neighbour needs it one day.']
              : has('often') ? ['a store with selectors', 'Zustand or Redux Toolkit. Every reader asks for its own part, so only a few render.']
              : ['Context', 'All readers render on a change, and that is fine if it seldom happens.'];
            G.put($('.hm-out'), home); G.put($('.hm-read'), why);
          }
          $('.hm-ex').addEventListener('change', () => { const list = ex[$('.hm-ex').value]; if (list) for (const b of boxes) b.checked = list.includes(b.value); run(); });
          for (const b of boxes) b.addEventListener('change', () => { $('.hm-ex').value = 'own'; run(); });
          run();
        },
        read: 'Several boxes can be ticked. The first question with a yes decides, in the order of the first figure. The price of the bag is shared and changes often, and still it is not stored.'
      },
      {
        title: 'Who has to render?',
        intro: 'Forty cards read a small store. Choose how they read it, then change something. Cards that were told to render light up. The model follows the rules of the tools; the counts in the text come from the real libraries.',
        markup: `<div class="demo-controls"><label>Each card reads <select class="rn-how"><option value="all">the whole store, or Context</option><option value="bag">s => s.bag</option><option value="mine">s => s.bag.includes(id)</option></select></label><button type="button" class="rn-add">Put a board into the bag</button><button type="button" class="rn-theme">Change the theme</button><button type="button" class="rn-same">Put the same board in again</button></div>
          <div class="rn-grid"></div><p class="demo-readout rn-read" aria-live="polite"></p>`,
        css: '.rn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(3.1em,1fr));gap:.3em}.rn-card{border:1px solid #64748b;border-radius:6px;text-align:center;padding:.25em 0;font-size:.85rem}.rn-card.is-lit{background:#7c2d12;border-color:#fb923c;color:#fff}:root[data-theme="light"] .rn-card.is-lit{background:#ffedd5;border-color:#c2410c;color:#431407}.rn-card.is-in{font-weight:700;text-decoration:underline}',
        js(root, G) {
          const $ = s => root.querySelector(s), ids = Array.from({ length: 40 }, (_, i) => i + 1);
          let store = { bag: [], theme: 'light' }, step = 0;
          const read = { all: () => s => s, bag: () => s => s.bag, mine: id => s => s.bag.includes(id) };
          const cards = new Map(ids.map(id => [id, G.el('span', { class: 'rn-card' }, String(id))]));
          G.put($('.rn-grid'), [...cards.values()]);
          function change(next, text) {
            const before = store, how = read[$('.rn-how').value];
            store = next;
            let n = 0;
            for (const [id, el] of cards) {
              const pick = how(id), told = !Object.is(pick(before), pick(store));
              if (told) n++;
              el.classList.toggle('is-lit', told);
              el.classList.toggle('is-in', store.bag.includes(id));
            }
            G.put($('.rn-read'), `${text} ${n} of 40 cards render${n === 1 ? 's' : ''}.`);
          }
          $('.rn-add').addEventListener('click', () => { const id = ids[(step++ * 7) % 40]; change({ ...store, bag: store.bag.includes(id) ? [] : [...store.bag, id] }, `Board ${id}.`); });
          $('.rn-theme').addEventListener('click', () => { const theme = store.theme === 'light' ? 'dark' : 'light'; change({ ...store, theme }, `The theme is now ${theme}.`); });
          $('.rn-same').addEventListener('click', () => change({ ...store, bag: [...store.bag] }, 'The bag has the same contents, but it is a new array.'));
          $('.rn-how').addEventListener('change', () => { for (const el of cards.values()) el.classList.remove('is-lit'); G.put($('.rn-read'), 'Now change something.'); });
          G.put($('.rn-read'), 'Change something and count the cards that light up.');
        },
        read: 'Try all three buttons with s => s.bag. A new array with the same contents counts as a change, because the comparison looks at the object and not into it.'
      }
    ],
    mistakes: [
      { wrong: 'We need a global store, because the app is getting big.', right: 'Size is no reason. Sort the state first. Most of it is server data, the address, forms and local state.' },
      { wrong: 'The stock is in the store, so all components show the same.', right: 'They all show the same old number. A copy needs somebody who checks the original again.' },
      { wrong: 'Context is a state library.', right: 'It carries a value and holds nothing. It has no selector, so all readers render on each change.' },
      { wrong: 'Zustand is fast.', right: 'Only with selectors. Reading the whole store rendered 200 cards for a change of the theme.' },
      { wrong: 'Store the total as well, then it need not be computed.', right: 'Then there are two truths. Compute it from the bag.' },
      { wrong: '`isLoading`, `isError` and `isSuccess` are clear.', right: 'They allow combinations that make no sense. One field with a name does not.' },
      { wrong: 'XState for the dropdown, to be consistent.', right: 'A boolean is perfect for two states. Use a machine when there are steps and forbidden paths.' }
    ],
    say: [
      'I would not start with a library. I would list what the page remembers and sort it. Can it be computed? Is the original on a server? Should a link bring it back? Is it part of a form? Does only one component need it? What is left is shared client state, and that is usually small.',
      'Server data is the most important group. It is a copy, and it gets old without any action in the browser. A store cannot know that. So I use a server cache such as TanStack Query, or the loaders of the framework. That usually removes most of what people had in Redux.',
      'For shared client state I look at how often it changes. Context is fine for a theme, because all readers render on every change. For a bag I take a store with selectors. In a test with 200 cards, one click rendered 200 of them with Context and one with a selector.',
      'Between Zustand and Redux Toolkit I decide by the team: little ceremony, or a fixed structure with a log of every action. For flows with steps, such as a booking, I use a reducer with a table of states, so that a second click has no effect. And I write down when we would decide differently.'
    ],
    follow: [
      ['Your team already has everything in Redux. What do you do on Monday?', 'I would not remove Redux. I would take the slice with the most server data, move it to RTK Query behind the same hook, and compare the amount of code and the bugs. RTK Query fits because the team knows the tools around it. Then nothing new goes into the old slices. After a few months, it is clear what is left.'],
      ['Is Context slow?', 'Reading it is not slow. The point is that every reader renders when the value changes. With ten readers and a change once a minute, nobody notices. With 200 readers and a change on every key, everybody does. I would measure with the profiler before I change anything.'],
      ['Does the React Compiler make selectors unnecessary?', 'No. It reuses results whose inputs did not change. A component that reads the whole store has a changed input each time. And in a list, the compiler still called every card when I measured it, but it did not render their contents again. So it makes such renders cheaper, and the selector avoids them.'],
      ['Would you put the signed-in user into a store?', 'The user is server data: the name and the rights can change there. So the copy belongs in the server cache, and many components can ask for it with the same key. If only an id is needed everywhere, Context is fine. I would never trust the rights in the browser, wherever they are kept.'],
      ['What about signals?', 'They are good at many small updates, because the value knows its readers. In React they need an extra package, since React has no signals of its own, and they work differently from everything else in the code. I would use them for one part with a proven need, and not as the standard for the whole app.']
    ],
    quiz: [
      ['The price of the bag is needed in three places and changes often. Where do you store it?', 'Nowhere. It can be computed from the bag.'],
      ['Why does moving the stock from Redux to Zustand not solve the "1 board left" problem?', 'Both hold a copy and do not know when the original changes. A server cache does.'],
      ['200 memo cards read a Context, and one entry of its array changes. How many render?', 'All 200. Context has no selector, and `memo` does not stop it.'],
      ['`const { bag } = useStore()`, and the theme changes. What happens?', 'The component renders, although it does not use the theme. It reads the whole store.'],
      ['Four booleans describe one booking. How many combinations are there, and how many make sense?', '16, and 4 of them.'],
      ['A filter should survive a reload and be sent as a link. Which home?', 'The address.'],
      ['What did `memo` with simple props achieve without a library?', 'One of 200 cards rendered, the same as with a selector.']
    ],
    takeaways: [
      'Sort the state first, and choose a tool for the rest.',
      'Compute what can be computed, and store the rest once.',
      'Server data is a copy that gets old. Give it to a server cache.',
      'Filters and pages belong in the address, half-typed values in the form.',
      'Keep state local and lift it only to the nearest common parent.',
      'Context is for values that seldom change, because all its readers render.',
      'With a store, the selector does the work: return the smallest answer.',
      'One name for the state of a flow is better than several booleans.'
    ],
    related: ['state', 'react-context-rerenders', 'redux-toolkit', 'zustand-rerender-storm', 'zustand-cross-user-ssr-leak'],
    staff: [
      'Move server data out of a big store first, behind a hook, and let nothing new in.',
      'Create stores for each request on the server, and test with two visitors at once.',
      'Write the six questions on one page with examples from your own app.',
      'Choose between similar tools by what the team can maintain, and note when you would choose again.'
    ],
    sources: [
      ['React: Choosing the state structure', 'https://react.dev/learn/choosing-the-state-structure'],
      ['React: Passing data deeply with context', 'https://react.dev/learn/passing-data-deeply-with-context'],
      ['React: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['TanStack Query: Does this replace client state managers?', 'https://tanstack.com/query/latest/docs/framework/react/guides/does-this-replace-client-state'],
      ['Redux: When should I use Redux?', 'https://redux.js.org/faq/general#when-should-i-use-redux'],
      ['Zustand documentation', 'https://zustand.docs.pmnd.rs/'],
      ['Stately: XState documentation', 'https://stately.ai/docs/xstate']
    ],
    portal: {
      good: [
        'Sort first: computed, server copy, address, form, local, shared. Server data goes to a cache that knows it gets old. Only the small rest needs Context (seldom changes) or a store with selectors (changes often).',
        'One change, 200 cards: Context or whole store renders 200, a selector (Zustand, Redux Toolkit) or `memo` with simple props renders 1. Use one named state and a table for flows with steps.'
      ],
      code: { lang: 'jsx', tags: ['react', 'state management', 'zustand', 'context'], src: "const { data } = useQuery({ queryKey: ['items'], queryFn: api.list });  // server copy\nconst [size, setSize] = useParam('size', 'all');                         // address\nconst [open, setOpen] = useState(false);                                // local\nconst inBag = useBag(s => s.bag.includes(id));                          // shared, smallest answer\nconst total = bag.reduce((sum, i) => sum + i.price, 0);                 // computed" }
    }
  });
})();
