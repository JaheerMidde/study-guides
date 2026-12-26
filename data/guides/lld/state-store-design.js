(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the call, the state in the middle, four parts with their selector results and whether they are drawn, a note.
  const fr = (call, state, sk, parts, note) => `${B(12, 12, 200, 44, ye, [call, M])}${A('M218 34 H246')}${B(252, 12, 456, 44, sk, [state, M])}${['last number', 'card 7, 22', 'music', 'sign'].map((n, i) => { const [v, d] = parts[i]; return `<path class="d-line d-dash" d="M${96 + i * 176} 60 V84"/>` + B(12 + i * 176, 86, 168, 66, d ? ok : gr, [n, 'd-bold'], [v + (d ? ', drawn' : ', silent'), 'd-small']); }).join('')}${T(12, 184, note)}`;

  registerGuide('state-store-design', {
    schema: 2,
    id: 'state-store-design', track: 'lld', order: 5, level: 'Medium',
    title: 'Design a small state store: observer, singleton and testability',
    concepts: ['low-level design', 'state management', 'observer pattern', 'testing'],
    verified: '2026-12-26',
    goal: 'It is bingo evening. Ignatius calls out numbers, the screen shows the last one, and on forty cards crosses appear. Beside it runs the music, and somebody turns it up. If everything is drawn anew each time, the page stutters. If two halls share the same store, one of them hears the numbers of the other. By the end of this guide you will be able to design a store in 17 lines, connect it to React so that only those are drawn whom it concerns, and explain why you should not export a finished store.',
    question: ['Design a small state store, like Zustand, and connect it to React.'],
    ask: [
      'Which **functions** does it need at the very least?',
      'How is only that component drawn whose part has **changed**?',
      'What is `useSyncExternalStore` there for?',
      'Why is a **finished** global store dangerous, in tests and on the server?',
      'How would you add **undo**?'
    ],
    plain: 'A store is a value with a list of names. If the value changes, everybody on the list is told. Each of them looks at their own part, and if this has stayed the same, they go on sleeping.',
    expects: [
      'Three functions: read, change, sign on. And an explanation why no more.',
      'That it changes by building something new, and stays silent if nothing is new.',
      'Selectors, and the trap with freshly built objects.',
      '`useSyncExternalStore` by name, and what went wrong before it.',
      'A factory in place of a finished store, with the server as the reason.',
      'That what comes from the server belongs somewhere else.'
    ],
    words: [
      ['Store', 'A place outside of React that holds a value.'],
      ['Observer pattern', 'Whoever wants to know puts themselves on a list.'],
      ['Selector', 'A function that takes one part out of the state.'],
      ['Snapshot', 'The state at one moment. It never changes afterwards.'],
      ['Immutable', 'Not changed, but built anew.'],
      ['useSyncExternalStore', 'The hook with which React reads from outside of itself.'],
      ['Tearing', 'Two parts of the same page show two different moments.'],
      ['Singleton', 'There is only one of it, and everybody shares it.'],
      ['Factory', 'A function that makes a new one each time.'],
      ['Object.is', 'The comparison that React uses. Nearly like `===`.'],
      ['Shallow comparison', 'Looks at the fields one by one, but not deeper.'],
      ['Middleware', 'Something put around the store that adds an ability.'],
      ['Hydration', 'React takes over the page that the server has drawn.'],
      ['Leak between requests', 'One person sees the data of another.']
    ],
    prereqs: [
      ['event-emitter', 'signing on, emitting and signing off'],
      ['redux-selectors', 'why a new array makes everything draw'],
      ['choosing-state-management', 'what belongs in a store at all']
    ],
    analogy: {
      title: 'the board in the hall and the megaphone',
      paras: [
        'In the hall hangs a board with the numbers, and beside it stands somebody with a megaphone. When something changes on the board, the megaphone calls only: "Something is new!" It does not say what. Everybody looks up, compares with their card and, in most cases, looks down again. Only whoever has the number picks up the pencil.',
        'Two rules make this work. Nobody writes over an old number. A **new** sheet is hung up, so that whoever is just reading is not confused. And each hall has its **own** board. It would be cheaper to hang one between two halls. This goes well until both play on the same evening.'
      ]
    },
    figures: [
      {
        id: 'three', viewBox: '0 0 720 216', title: 'Three functions, and nothing else',
        desc: 'In the middle the store with a state and a list of listeners. On the left setState comes in, on the right getState goes out, and below subscribe puts somebody on the list. After a change the list is called.',
        caption: 'An emitter only calls. A store also **remembers**, so whoever comes late can read what applies.',
        svg: `${B(230, 14, 260, 130, bl)}${T(360, 38, 'store', 'd-bold d-mid')}${B(246, 50, 228, 36, gr, ['{ called: [7], music: 3 }', M])}${B(246, 96, 228, 36, gr, ['listeners: 4', M])}${B(12, 50, 150, 44, ye, ['setState(…)', M])}${A('M166 72 H224')}${B(560, 50, 148, 44, ok, ['getState()', M])}${A('M494 72 H554')}${B(12, 160, 150, 44, ok, ['subscribe(f)', M])}${A('M166 182 C230 182 270 170 290 150')}${T(330, 182, 'after each change all listeners are called: f(now, before)', 'd-small')}`
      },
      {
        id: 'who', viewBox: '0 0 720 208', title: 'Three numbers, and one turn of the music',
        desc: 'Table with four components and the draws: last number 3 after three numbers and still 3 after the music; card 1 and 1; music 0 and 1; sign 0 and 1.',
        caption: 'Counted in a test. The card has 7 and 22, and among the numbers 5, 7 and 60 **one** concerns it.',
        svg: `${T(330, 24, 'after 5, 7, 60', 'd-bold d-mid')}${T(560, 24, 'and "Louder"', 'd-bold d-mid')}${[['last number', 's.called.at(-1)', 3, 3], ['card', 'how many hits?', 1, 1], ['music', 's.music', 0, 1], ['sign', '{ hall, music }', 0, 1]].map(([n, s, a, b], i) => T(12, 58 + i * 42, n, 'd-bold') + T(120, 58 + i * 42, s, M) + B(270, 38 + i * 42, 120, 32, a ? ok : gr, [String(a), 'd-bold']) + B(500, 38 + i * 42, 120, 32, b > a ? ok : gr, [String(b), 'd-bold'])).join('')}`
      },
      {
        id: 'gap', viewBox: '0 0 720 214', title: 'What the old hook does not hear',
        desc: 'Two time lines: drawing, then a gap, then signing on. In the gap the number 7 is called. The old hook with useState and useEffect signs on too late and shows none. useSyncExternalStore looks once more after signing on, sees the difference and draws again: 7.',
        caption: 'The gap is short. That is why it is so hard to find.',
        svg: `${[['useState + useEffect', 'shows "none"', bad, 0], ['useSyncExternalStore', 'shows 7', ok, 1]].map(([t, r, f, k], j) => T(12, 26 + j * 104, t, 'd-bold') + B(12, 38 + j * 104, 130, 44, gr, ['draws', 'd-bold'], ['reads: none', S]) + B(150, 38 + j * 104, 130, 44, ye, ['7 is called', 'd-small']) + B(288, 38 + j * 104, 130, 44, gr, ['signs on', 'd-bold']) + (k ? B(426, 38 + j * 104, 130, 44, bl, ['looks again', 'd-small'], ['7 is new!', S]) : '') + B(576, 38 + j * 104, 132, 44, f, [r, 'd-bold'])).join('')}<path class="d-line d-dash" d="M12 100 H708"/>${T(12, 206, 'time runs from left to right', S)}`
      },
      {
        id: 'single', viewBox: '0 0 720 224', title: 'One store for everybody, or one for each evening',
        desc: 'On the left a module with one finished store on the server; the request from the village hall writes 13, the request from the boathouse reads 13. On the right a factory; each request gets its own store, the boathouse sees nothing.',
        caption: 'In the browser one hardly notices it, because each tab has its own. On the **server** all people share the same memory.',
        svg: `${T(12, 22, 'export const store = …', M)}${B(12, 34, 140, 44, gr, ['Village hall', 'd-small'])}${B(12, 130, 140, 44, gr, ['Boathouse', 'd-small'])}${B(206, 80, 120, 50, bad, ['one store', 'd-bold'], ['[13]', M])}${A('M156 56 L202 88')}${A('M202 120 L156 146')}${T(12, 208, 'the boathouse sees 13', 'd-bold')}<path class="d-line d-dash" d="M356 14 V216"/>
          ${T(376, 22, 'export const createStore = () =&gt; …', M)}${B(376, 34, 140, 44, gr, ['Village hall', 'd-small'])}${B(376, 130, 140, 44, gr, ['Boathouse', 'd-small'])}${A('M520 56 H556')}${A('M520 152 H556')}${B(562, 32, 140, 48, ok, ['its own', 'd-bold'], ['[13]', M])}${B(562, 128, 140, 48, ok, ['its own', 'd-bold'], ['[ ]', M])}${T(376, 208, 'the boathouse sees nothing', 'd-bold')}`
      },
      {
        id: 'around', viewBox: '0 0 720 178', title: 'Abilities are put around it',
        desc: 'In the middle the small store with 17 lines. Around it, as shells: undo, saving, a log for development. Each shell has the same three functions outside.',
        caption: 'The core stays small, because whoever adds something looks the **same** from outside.',
        svg: `<rect class="f-none d-line" x="12" y="14" width="500" height="150" rx="12"/>${T(28, 38, 'log for development', 'd-small')}<rect class="f-none d-line" x="110" y="46" width="386" height="106" rx="12"/>${T(126, 68, 'withUndo', M)}${B(210, 74, 270, 62, bl, ['createStore', 'd-bold'], ['getState, setState, subscribe', M])}${T(534, 60, 'from outside, each', 'd-small')}${T(534, 80, 'shell is a store:', 'd-small')}${T(534, 108, 'getState', M)}${T(534, 126, 'setState', M)}${T(534, 144, 'subscribe', M)}`
      }
    ],
    steppers: [{
      id: 'evening', viewBox: '0 0 720 196', title: 'Seven moments of a bingo evening',
      desc: 'Seven frames. On top the call and the state, below four parts with what their selector returns and whether they are drawn. At the start all are drawn. Number 5: only the last number. Number 7: the last number and the card. Louder: music and sign. The same volume again: nobody, not even a call. Number 22: bingo. Undo takes it back.',
      svg: `<g class="step-frame" data-caption="Step 1: the page opens. Everybody reads their part and puts themselves on the list.">${fr('createBingo()', '{ called: [], music: 3 }', gr, [['none', 1], ['0 of 2', 1], ['3', 1], ['hall, 3', 1]], 'Four listeners, each with a selector of its own.')}</g>
        <g class="step-frame" data-caption="Step 2: the 5 is called. All four are asked, and only one answer is different.">${fr('call(5)', '{ called: [5], music: 3 }', ok, [['5', 1], ['0 of 2', 0], ['3', 0], ['hall, 3', 0]], 'Asking costs hardly anything. Drawing is what costs.')}</g>
        <g class="step-frame" data-caption="Step 3: the 7. Now the number of hits on the card has changed too.">${fr('call(7)', '{ called: [5, 7], music: 3 }', ok, [['7', 1], ['1 of 2', 1], ['3', 0], ['hall, 3', 0]], 'The card selects the number of hits, and not the whole list.')}</g>
        <g class="step-frame" data-caption="Step 4: louder. The numbers do not care about it.">${fr('louder()', '{ called: [5, 7], music: 4 }', ok, [['7', 0], ['1 of 2', 0], ['4', 1], ['hall, 4', 1]], 'called is the same array as before. Only the outer object is new.')}</g>
        <g class="step-frame" data-caption="Step 5: the same value once more. The store stays silent, and nobody is asked.">${fr('setState({ music: 4 })', '{ called: [5, 7], music: 4 }', gr, [['7', 0], ['1 of 2', 0], ['4', 0], ['hall, 4', 0]], 'Not all stores do this. Zustand calls its listeners here.')}</g>
        <g class="step-frame" data-caption="Step 6: the 22. Bingo!">${fr('call(22)', '{ called: [5, 7, 22], music: 4 }', ok, [['22', 1], ['2 of 2: BINGO!', 1], ['4', 0], ['hall, 4', 0]], 'The word BINGO is stored nowhere. It is calculated.')}</g>
        <g class="step-frame" data-caption="Step 7: a slip of the tongue, it was the 23. Undo puts the old array back.">${fr('undo()', '{ called: [5, 7], music: 4 }', ye, [['7', 1], ['1 of 2', 1], ['4', 0], ['hall, 4', 0]], 'This is so simple because nobody ever changed the old one.')}</g>`
    }],
    bigPicture: [
      'This task is popular because it is small and leads deep. After ten minutes there is something that works. Then come the questions: who is drawn? What happens on the server? What about two tests one after the other? So keep the core tiny, and save your time for these.',
      { figure: 'three' },
      'And say at the beginning what does **not** belong in it. Data from the server belongs in a query library, because it gets old. What only one component needs belongs in `useState`. What is left, for example the volume or the numbers called, is rarely much. For that, a store like this is just right.'
    ],
    stepsIntro: [
      'We build the core, then connect it to React, then look for the three traps: the fresh object, the shared store and the gap when signing on.'
    ],
    steps: [
      {
        title: 'write the core',
        body: [
          'The state lies in a closure. Nobody gets at it except through the three functions. `setState` takes a part or a function that gets the old state. It builds a **new** object and never writes into the old one.',
          'Decide aloud: what if nothing is different? We stay silent. Zustand, whose core is otherwise nearly the same, calls its listeners in this case. We tried it side by side. Both are allowed, only one should know it.',
          'And the listeners get two things: the new state and the old one. So somebody can find out for themselves what has changed, which we will need for undo.'
        ]
      },
      {
        title: 'put the actions beside the data',
        body: [
          '`createStore((set, get) => ({ … }))` returns data and functions in one object. `call(n)` checks whether the number is between 1 and 90 and not yet there. Nobody outside has to know this rule.',
          'The functions stay the same for the whole evening. So `useBingo(s => s.louder)` never leads to a new drawing.',
          'And do not store what can be calculated. The word "BINGO!" stands nowhere in the state. It is calculated from the numbers, and so it can never contradict them.'
        ]
      },
      {
        title: 'connect it to React',
        body: [
          '`useSyncExternalStore` wants three things: how to sign on, how to read, and how to read on the server. With the selector inside, our hook has one line.',
          { figure: 'gap' },
          'Why not `useState` and `useEffect`? Because between drawing and signing on there is a gap. We called a number exactly there: the old hook showed "none", the new one 7. Besides, React 18 and later can pause while drawing. Then a part at the top could show the old number and one at the bottom the new one. This is called **tearing**, and the hook prevents it.'
        ]
      },
      {
        title: 'let only those draw whom it concerns',
        body: [
          { stepper: 'evening' },
          'After each change **all** selectors run, and `Object.is` compares. So let everybody ask for the smallest thing: the card for the number of its hits, and not for the whole list.',
          { figure: 'who' },
          'If you want to use this with forty cards: 40 short functions for each number. Nobody notices it. With 10,000 rows it would be time to think of something else.'
        ]
      },
      {
        title: 'beware of the freshly built object',
        body: [
          '`useBingo(s => ({ hall: s.hall }))` looks harmless. But each call gives a new object, so React believes that something has changed, draws, asks again, gets another new one. In our test, React first wrote "The result of getSnapshot should be cached", and then stopped with "Maximum update depth exceeded".',
          'Three ways out, in this order. Ask twice, once for each value. Or select something simple, such as a number. Or put `useShallow` around it: it keeps the old object as long as the contents are the same.',
          'With the ordinary comparison, this is the bug that everybody has exactly once.'
        ]
      },
      {
        title: 'export a factory, and not a store',
        body: [
          { figure: 'single' },
          '`export const store = createStore(…)` is a **singleton**: there is one, and everybody shares it. In a test, the numbers of the test before are still in it. On a server it is a leak: we let the village hall write a 13, and the page of the boathouse showed it.',
          'So export `createBingo()`. In React, a component creates it **once** with `useState(() => createBingo(start))` and hands it down through a context. It does not matter that a context is involved: its value, the store, never changes, so nobody is drawn because of it.',
          'If your app only ever runs in the browser, a finished store is convenient and all right. Say that too. But then clear it in the tests before each one.'
        ]
      },
      {
        title: 'put the extras around it',
        body: [
          { figure: 'around' },
          '`withUndo(store, ["called"])` signs on, collects the old values and has one more function. It does not have to be built into the core. It takes only the numbers and leaves the music alone. Whoever takes back a number does not want it to become quiet as well.',
          'In the same way: saving in `localStorage`, best with a version number and a check when reading. Or a log for development.',
          'Our core with the hook weighs 337 bytes with gzip. Zustand weighs 403. So the reason for building it yourself is not the size. It is that afterwards you know what is inside.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to test on a store' },
      { table: { title: 'Without React first, and then with it', head: ['Question', 'Why'], rows: [['Is the old state unchanged after setState?', 'undo and React rely on it'], ['Do the other parts stay the same object?', 'otherwise everybody is drawn'], ['Is it silent if nothing is new?', 'or not, but then on purpose'], ['Who is drawn after a frequent change?', 'count it, do not guess'], ['Are two stores independent?', 'the test for the leak'], ['Does it work on the server?', '`renderToString` with a start value']] } },
      { callout: { kind: 'staff', paras: ['Interviewers like to ask: "And how is this different from React context?" A context hands something **down**. It has no selectors: if its value changes, everybody who reads it is drawn. A store lies **beside** the tree and tells only those whose part is different. That is why the two go together so well: the context hands down the store, and the store does the rest.'] } }
    ],
    staffIntro: 'The store is quickly written. What costs money is what the others put into it over the years.',
    staffPoints: [
      { title: 'Guard the door, and not the shelf', body: [
        'A store grows by itself, because it is convenient: "I will just put it in there." After a year, half of the server lies in it, together with the state of every dialog. So let there be one question before each new field: who else needs this, and why is it not in the address, in a query or in the component? If nobody has an answer, it stays outside. This question costs a minute in the review and saves the great clean-up later.'
      ] },
      { title: 'Several small ones, cut by life span', body: [
        'What lives as long as the app, such as the theme, is a different thing from what lives for one evening or as long as a dialog is open. If all three are in one store, somebody has to tidy up by hand, and one day it is forgotten: the next evening begins with old numbers. If each one has a store of its own, created by the part of the page to which it belongs, it disappears together with it. Nothing has to be reset.'
      ] },
      { title: 'With several bundles, clarify who creates it', body: [
        'If pages are put together from separately built parts, each part may bring its own copy of the store. Then the volume is changed on the left, and nobody hears it on the right. So either the shell creates the store and hands it in, or the parts only talk through events with an agreed shape. In both cases the shape is a contract, with a version. The code of the store itself should not be shared, only its three functions.'
      ] },
      { title: 'Do not write it yourself, if you can help it', body: [
        'In the interview yes, in the product mostly not. Not because of the 17 lines, but because of what comes afterwards: DevTools, saving, types, documentation, and the question of the new colleague why it works in this way. Zustand and others have answered all this. There are exceptions, for example a library that wants to bring no dependencies along. Then keep it as small as here and write the decisions beside it.'
      ] }
    ],
    walks: [
      { label: 'store.js: the core, 17 lines', lang: 'js',
        code: `// A value, a way to change it, and a list of those who want to know.
export function createStore(init) {
  let state; const listeners = new Set();
  const getState = () => state;
  function setState(change) {
    const part = typeof change === 'function' ? change(state) : change;
    if (part == null || Object.keys(part).every(k => Object.is(part[k], state[k]))) return;   // nothing new, so be quiet
    const before = state;
    state = { ...state, ...part };
    for (const listener of [...listeners]) listener(state, before);
  }
  function subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); }
  const api = { getState, setState, subscribe };
  state = init(setState, getState);
  const first = state;
  return { ...api, getInitialState: () => first };
}`,
        notes: [
          'The line with `every` is the silence. Whoever wants every call to be heard leaves it out.',
          '`getInitialState` is needed by React for the page that comes from the server.'
        ] },
      { label: 'useStore.js: the bridge to React', lang: 'js',
        code: `import { useRef, useSyncExternalStore } from 'react';

export function useStore(store, select = s => s) {
  return useSyncExternalStore(store.subscribe, () => select(store.getState()), () => select(store.getInitialState()));
}

// For selectors that build something: keeps the old object as long as the contents are the same.
export function useShallow(select) {
  const kept = useRef();
  return state => { const next = select(state); return same(kept.current, next) ? kept.current : (kept.current = next); };
}
const same = (a, b) => a && b && typeof a === 'object' && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => Object.is(a[k], b[k]));`,
        notes: [
          'The third function applies on the server and during hydration. If it is missing, React throws an error there.',
          '`useShallow` keeps an object in a ref. This works because the selector is only a memory aid, and never decides what is right.'
        ] },
      { label: 'bingo.js: the factory, and undo around it', lang: 'js',
        code: `import { createStore } from './store.js';

// A factory: each evening, each test and each request gets a store of its own.
export const createBingo = ({ hall = 'Village hall', called = [] } = {}) => createStore((set, get) => ({
  hall, called, music: 3,
  call: n => { if (Number.isInteger(n) && n >= 1 && n <= 90 && !get().called.includes(n)) set({ called: [...get().called, n] }); },
  louder: () => set(s => ({ music: Math.min(10, s.music + 1) })),
}));

// Can be put around any store: remembers what was there before.
export function withUndo(store, keys, limit = 50) {
  const past = []; let going = false;
  store.subscribe((now, before) => { if (!going && keys.some(k => now[k] !== before[k])) { past.push(Object.fromEntries(keys.map(k => [k, before[k]]))); if (past.length > limit) past.shift(); } });
  return { ...store, undo() { const last = past.pop(); if (!last) return false; going = true; try { store.setState(last); } finally { going = false; } return true; } };
}`,
        notes: [
          '`going` prevents undo from noting itself.',
          'Only the old **values** are kept, and not copies. Unchanged arrays take no additional space.'
        ] },
      { label: 'Hall.jsx: the evening in React', lang: 'jsx',
        code: `import { createContext, use, useEffect, useState } from 'react';
import { createBingo } from './bingo.js';
import { useStore, useShallow } from './useStore.js';

const Bingo = createContext(null);
export function BingoEvening({ start, children }) {
  const [store] = useState(() => createBingo(start));       // once for each evening, and not in a module
  return <Bingo value={store}>{children}</Bingo>;
}
export function useBingo(select) {
  const store = use(Bingo);
  if (!store) throw new Error('useBingo needs a <BingoEvening> around it');
  return useStore(store, select);
}
export const drawn = { last: 0, card: 0, music: 0, both: 0 };
export function Last() { drawn.last++; return <h2>{useBingo(s => s.called.at(-1)) ?? 'Get ready'}</h2>; }
export function Card({ numbers }) { drawn.card++; const hits = useBingo(s => numbers.filter(n => s.called.includes(n)).length); return <p>{hits} of {numbers.length}{hits === numbers.length && ': BINGO!'}</p>; }
export function Music() { drawn.music++; return <button onClick={useBingo(s => s.louder)}>Louder, now {useBingo(s => s.music)}</button>; }
export function Sign() { drawn.both++; const { hall, music } = useBingo(useShallow(s => ({ hall: s.hall, music: s.music }))); return <p>{hall}, {music}</p>; }

// The hook as it was often written before React 18. It overhears what happens before it signs on.
export function useOld(store, select) {
  const [value, set] = useState(() => select(store.getState()));
  useEffect(() => store.subscribe(s => set(select(s))), [store]);
  return value;
}`,
        notes: [
          'The function in `useState` runs only once. `useState(createBingo(start))` would build a new store with each draw and throw it away.',
          'Right at the bottom, for comparison, the hook with the gap.'
        ] },
      { label: 'store.test.jsx: beside Zustand, and with two halls', lang: 'jsx',
        code: `// @vitest-environment jsdom
import { test, expect, vi, afterEach, describe } from 'vitest';
import { useLayoutEffect } from 'react';
import { render, screen, cleanup, act } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { createStore as zustand } from 'zustand/vanilla';
import { createStore } from './store.js';
import { createBingo, withUndo } from './bingo.js';
import { useStore } from './useStore.js';
import { BingoEvening, Last, Card, Music, Sign, useBingo, useOld, drawn } from './Hall.jsx';
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe.each([['ours', createStore], ['Zustand', zustand]])('%s', (_, make) => {
  test('change a part, keep the rest, hear old and new, sign off', () => {
    const s = make(set => ({ a: 1, b: { x: 1 }, more: () => set(o => ({ a: o.a + 1 })) })), hear = vi.fn(), b = s.getState().b, off = s.subscribe(hear);
    s.getState().more(); expect(s.getState().a).toBe(2); expect(s.getState().b).toBe(b); expect([hear.mock.calls[0][0].a, hear.mock.calls[0][1].a]).toEqual([2, 1]);
    off(); s.setState({ a: 9 }); expect(hear).toHaveBeenCalledTimes(1); expect(s.getInitialState().a).toBe(1);
  });
});
test('the same value again: ours is quiet, Zustand announces it', () => {
  const n = [createStore, zustand].map(make => { const s = make(() => ({ a: 1 })), f = vi.fn(); s.subscribe(f); s.setState({ a: 1 }); return f.mock.calls.length; }); expect(n).toEqual([0, 1]);
});
test('undo takes back a number, but leaves the music alone', () => {
  const s = withUndo(createBingo(), ['called']); s.getState().call(7); s.getState().call(22); s.getState().louder(); expect(s.undo()).toBe(true); expect(s.getState()).toMatchObject({ called: [7], music: 4 }); s.undo(); expect(s.undo()).toBe(false);
});
const Evening = ({ children }) => <BingoEvening>{children}<Remote /></BingoEvening>;
let hall; const Remote = () => { hall = useBingo(s => s); return null; };
test('who is drawn? Three numbers and one turn of the music', () => {
  render(<Evening><Last /><Card numbers={[7, 22]} /><Music /><Sign /></Evening>); for (const k in drawn) drawn[k] = 0;
  for (const n of [5, 7, 60]) act(() => hall.call(n)); expect(drawn).toEqual({ last: 3, card: 1, music: 0, both: 0 });
  act(() => hall.louder()); expect(drawn).toEqual({ last: 3, card: 1, music: 1, both: 1 }); act(() => hall.call(22)); expect(screen.getByText('2 of 2: BINGO!')).toBeTruthy();
});
test('a selector that builds an object each time: React complains and breaks off', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {}), Bad = () => { useBingo(s => ({ hall: s.hall })); return null; };
  expect(() => render(<BingoEvening><Bad /></BingoEvening>)).toThrow(/Maximum update depth/); expect(String(error.mock.calls[0][0])).toContain('getSnapshot should be cached');
});
test('the old hook misses what happens before it signs on', () => {
  for (const [use, want] of [[useOld, 'none'], [useStore, '7']]) {
    const s = createBingo(), Early = () => { useLayoutEffect(() => { s.getState().call(7); }, []); return null; }, Show = () => <i>{use(s, x => x.called.at(-1)) ?? 'none'}</i>;
    const { container } = render(<><Show /><Early /></>); expect(container.textContent).toBe(want); cleanup();
  }
});
test('one store for the whole server: the second hall sees the numbers of the first', () => {
  const shared = createBingo(), Page = ({ store }) => <p>{store.getState().called.join()}</p>; shared.getState().call(13);
  expect(renderToString(<Page store={shared} />)).toBe('<p>13</p>'); expect(renderToString(<Page store={createBingo()} />)).toBe('<p></p>');
  expect(renderToString(<BingoEvening start={{ hall: 'Boathouse', called: [4] }}><Last /></BingoEvening>)).toBe('<h2>4</h2>');
});`,
        notes: [
          'All 8 passed with Vitest 5.1.2, React 19.3.1 and Zustand 5.1.1. The first scene runs against both stores.',
          'The last one draws on the server with `renderToString`. One line is enough to see the leak.'
        ] }
    ],
    demos: [
      {
        title: 'Who is drawn?',
        intro: 'Call numbers and turn up the music. Choose what the components ask for.',
        markup: `<div class="demo-controls"><button type="button" class="bg-call">Call a number</button><button type="button" class="bg-loud">Louder</button><button type="button" class="bg-same">Set the same volume</button><button type="button" class="bg-undo">Undo the number</button><label>They ask for <select class="bg-how"><option value="part">their part</option><option value="all">the whole state</option></select></label></div>
          <div class="demo-stage"><div class="bg-parts"></div></div><p class="demo-readout bg-read" aria-live="polite"></p>`,
        css: '.bg-parts{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}.bg-part{border:2px solid #8791a7;border-radius:8px;padding:6px 10px}.bg-part.bg-hot{border-color:#34d399}.bg-part p{margin:2px 0}:root[data-theme="light"] .bg-part.bg-hot{border-color:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), ORDER = [5, 7, 60, 22, 41, 13, 88, 2];
          function createStore(state) { const ls = new Set(); return { get: () => state, set(p) { if (Object.keys(p).every(k => Object.is(p[k], state[k]))) return false; state = { ...state, ...p }; ls.forEach(l => l()); return true; }, on: l => ls.add(l) }; }
          let store, parts, past;
          const card = ns => s => ns.filter(n => s.called.includes(n)).length;
          const P = [['Last number', s => s.called.at(-1) ?? 'none', v => String(v)], ['Card 7, 22', card([7, 22]), v => v + ' of 2' + (v === 2 ? ': BINGO!' : '')], ['Card 13, 60', card([13, 60]), v => v + ' of 2' + (v === 2 ? ': BINGO!' : '')], ['Music', s => s.music, v => 'volume ' + v]];
          function start() {
            store = createStore({ called: [], music: 3 }); past = []; const all = $('.bg-how').value === 'all';
            parts = P.map(([name, sel, show]) => { const p = { name, n: 1, hot: false, last: all ? store.get() : sel(store.get()) }; p.text = () => show(sel(store.get())); store.on(() => { const now = all ? store.get() : sel(store.get()); p.hot = !Object.is(now, p.last); if (p.hot) { p.last = now; p.n++; } }); return p; });
            draw('Everybody was drawn once.');
          }
          function draw(t) { G.put($('.bg-parts'), ...parts.map(p => G.el('div', { class: 'bg-part' + (p.hot ? ' bg-hot' : '') }, G.el('b', {}, p.name), G.el('p', {}, p.text()), G.el('p', {}, 'drawn: ' + p.n)))); G.put($('.bg-read'), t); }
          function act(words, change) { parts.forEach(p => { p.hot = false; }); const heard = store.set(change); const n = parts.filter(p => p.hot).length; draw(words + (heard ? ': ' + n + ' of 4 drawn.' : ': nothing new, so nobody was even asked.')); }
          $('.bg-call').addEventListener('click', () => { const c = store.get().called, n = ORDER.find(x => !c.includes(x)); if (!n) { draw('All eight numbers have been called.'); return; } past.push(c); act('Number ' + n, { called: [...c, n] }); });
          $('.bg-loud').addEventListener('click', () => act('Volume ' + Math.min(10, store.get().music + 1), { music: Math.min(10, store.get().music + 1) }));
          $('.bg-same').addEventListener('click', () => act('Volume ' + store.get().music + ' once more', { music: store.get().music }));
          $('.bg-undo').addEventListener('click', () => { const c = past.pop(); if (!c) { draw('There is nothing to undo.'); return; } act('Undo', { called: c }); });
          $('.bg-how').addEventListener('change', start); start();
        },
        read: 'Choose "the whole state" and turn up the music: all four are drawn, although three do not care about it.'
      },
      {
        title: 'Two halls on one server',
        intro: 'Both halls ask the same server for their page. Choose how the store is created.',
        markup: `<div class="demo-controls"><label>In the module it says <select class="sv-how"><option value="one">export const store</option><option value="many">export const createStore</option></select></label><button type="button" class="sv-a">Village hall calls a number</button><button type="button" class="sv-b">Boathouse calls a number</button></div>
          <div class="demo-stage sv-two"></div><p class="demo-readout sv-read" aria-live="polite"></p>`,
        css: '.sv-two{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.sv-two>div{border:1px solid #8791a7;border-radius:8px;padding:8px 12px}',
        js(root, G) {
          const $ = s => root.querySelector(s); let a, b, n, mine;
          const make = () => ({ called: [] });
          function start() { a = make(); b = $('.sv-how').value === 'one' ? a : make(); n = 12; mine = { a: [], b: [] }; draw(a === b ? 'One store, made when the server started.' : 'Each hall gets a store of its own.'); }
          function draw(t) { const box = (name, s) => G.el('div', {}, G.el('b', {}, name), G.el('p', {}, 'Page shows: ' + (s.called.join(', ') || 'no numbers yet'))); G.put($('.sv-two'), box('Village hall', a), box('Boathouse', b)); G.put($('.sv-read'), t); }
          const call = (who, s, name, other) => { n++; mine[who].push(n); s.called = [...s.called, n]; draw(name + ' called ' + n + '. ' + (a === b ? other + ' sees it too, although it plays on its own.' : other + ' notices nothing of it.')); };
          $('.sv-a').addEventListener('click', () => call('a', a, 'The village hall', 'The boathouse')); $('.sv-b').addEventListener('click', () => call('b', b, 'The boathouse', 'The village hall'));
          $('.sv-how').addEventListener('change', start); start();
        },
        read: 'With bingo it is annoying. With shopping baskets, names and addresses it is a breach of data protection.'
      }
    ],
    mistakes: [
      { wrong: 'state.called.push(n)', right: '{ called: [...called, n] }, otherwise nobody notices it, and undo breaks.' },
      { wrong: 'useStore(s => ({ a: s.a }))', right: 'Ask for single values, or put useShallow around it.' },
      { wrong: 'export const store = createStore(…) with server rendering.', right: 'A factory, and one for each request.' },
      { wrong: 'useState(createBingo())', right: 'useState(() => createBingo())' },
      { wrong: 'useEffect and useState as a bridge.', right: 'useSyncExternalStore closes the gap.' },
      { wrong: 'Storing "BINGO!" in the state.', right: 'Calculate it in the selector.' },
      { wrong: 'Data of the server in the store.', right: 'That belongs in a query library, because it gets old.' }
    ],
    say: [
      'A store needs three functions: getState, setState and subscribe. It holds the state in a closure, builds a new object with each change and tells all listeners.',
      'In React I connect it with useSyncExternalStore and a selector. After each change all selectors run, but only those are drawn whose result is different.',
      'A selector must not build a new object each time, otherwise React goes round in circles. Then I select single values or compare shallowly.',
      'I export a factory. A finished store would be shared by all requests on the server and by all tests.'
    ],
    follow: [
      ['How would you save the state in the browser?', 'I put a shell around the store that signs on and writes the chosen fields into localStorage after a short pause. When reading, I check a version number and the shape, because yesterday\'s version of my app wrote it. On the server there is no localStorage, so the first picture must not contain it, otherwise the hydration does not match. I therefore load it after the start and show the default until then, or take a cookie if it would flicker.'],
      ['What happens with several setState calls in a row?', 'Each of them tells the listeners. React bundles the drawing by itself, as long as they happen in the same task. So the page is drawn once. Other listeners, for example the one for saving, hear each of them. If this is a nuisance, or if in between a state would arise that must not exist, I put both fields into one setState. That is better anyway: one event, one change.'],
      ['How do asynchronous actions work in it?', 'They need nothing special: a function in the store waits and then calls set. Important is to read the state **after** waiting with get(), and not to use a value from before. And think of late answers: note a number, and ignore what does not belong to the newest question. But if it is about loading data, I stop at this point and take a query library, because otherwise I would write its abilities one after the other myself.'],
      ['How do you notice that a component is drawn too often?', 'I count. In a test with a counter in the component, as here, or in the Profiler of the React tools. Then I look at what the selector returns, and call it twice with the same state: is it the same thing? If not, that is the cause. If yes, and it is still drawn, the parent is the reason, and it is not about the store at all. I would not wrap everything in memo as a precaution.'],
      ['When would you take signals or another model?', 'If very many small things change very often, such as the cells of a big table or a drawing programme. There it matters that not all selectors run with each change. Signals or atoms know who has read what, and tell only those. The price is a different way of thinking and a little more magic. For numbers, a theme and an open menu, a store like this is easier to understand, and nobody will be able to measure a difference.']
    ],
    quiz: [
      ['Which three functions does a store need?', 'getState, setState and subscribe.'],
      ['What distinguishes a store from an event emitter?', 'It remembers the present value, so latecomers can read it.'],
      ['Music is turned up. Which selectors run, and who is drawn?', 'All selectors run. Only those are drawn whose result has changed.'],
      ['What does useSyncExternalStore do after signing on?', 'It reads once more, and draws again if something has changed in the meantime.'],
      ['Why does React stop with "Maximum update depth exceeded"?', 'The selector builds a new object each time, so there is always something "new".'],
      ['What did the boathouse see with the shared store?', 'The 13 that the village hall had called.'],
      ['Why is undo so easy here?', 'Old states are never changed, so it is enough to keep them.']
    ],
    takeaways: [
      'Read, change, sign on.',
      'Build anew, never write over.',
      'All are asked, few are drawn.',
      'Ask for the smallest thing.',
      'Never build an object in the selector.',
      'Export the factory.',
      'Abilities go around it.',
      'Do not store what you can calculate.'
    ],
    related: ['event-emitter', 'redux-selectors', 'choosing-state-management', 'zustand-cross-user-ssr-leak', 'zustand-rerender-storm'],
    staff: [
      'One question before each new field.',
      'A store lives as long as its part of the page.',
      'The shell creates it, the parts are given it.',
      'Know how it works, and then take a finished one.'
    ],
    sources: [
      ['React: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['React: You might not need an effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['Zustand: Introduction', 'https://zustand.docs.pmnd.rs/learn/getting-started/introduction'],
      ['Zustand: The source code of vanilla.ts', 'https://github.com/pmndrs/zustand/blob/main/src/vanilla.ts'],
      ['React working group: What is tearing?', 'https://github.com/reactwg/react-18/discussions/69'],
      ['Zustand: Setup with Next.js', 'https://zustand.docs.pmnd.rs/learn/guides/nextjs']
    ],
    portal: {
      good: [
        'Store = getState + setState + subscribe around a closure. setState builds a new object, stays silent if nothing is new, passes (now, before). React: useSyncExternalStore(subscribe, () => select(getState()), () => select(getInitialState())): closes the gap between drawing and signing on, no tearing.',
        'All selectors run, only changed results draw; a selector that builds an object → "Maximum update depth" → select single values or useShallow. Export a factory, create once with useState(() => create()), hand down by context; a module singleton leaks between requests and tests. Extras (undo, saving) go around the store.'
      ],
      code: { lang: 'js', tags: ['state management', 'observer pattern', 'react'], src: "export function createStore(init) {\n  let state; const listeners = new Set();\n  const getState = () => state;\n  function setState(change) {\n    const part = typeof change === 'function' ? change(state) : change;\n    if (part == null || Object.keys(part).every(k => Object.is(part[k], state[k]))) return;\n    const before = state;\n    state = { ...state, ...part };                         // a new sheet, never overwrite\n    for (const l of [...listeners]) l(state, before);\n  }\n  const subscribe = l => { listeners.add(l); return () => listeners.delete(l); };\n  state = init(setState, getState);\n  const first = state;\n  return { getState, setState, subscribe, getInitialState: () => first };\n}\n\nexport const useStore = (store, select = s => s) =>\n  useSyncExternalStore(store.subscribe, () => select(store.getState()), () => select(store.getInitialState()));\n\n// One for each evening, test or request\nconst createBingo = () => createStore((set, get) => ({\n  called: [], music: 3,\n  call: n => { if (!get().called.includes(n)) set({ called: [...get().called, n] }); },\n}));\nconst Bingo = createContext(null);\nfunction Evening({ children }) { const [store] = useState(createBingo); return <Bingo value={store}>{children}</Bingo>; }\n// const last = useStore(use(Bingo), s => s.called.at(-1));" }
    }
  });
})();
