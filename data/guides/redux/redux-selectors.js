(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the action, the three inputs (same or new), calculated or not, what the component does.
  const fr = (act, fresh, calc, out, note) => `${B(12, 12, 200, 40, ye, [act, M])}${T(236, 38, 'inputs:', S)}${['order', 'byId', 'min'].map((s, i) => B(300 + i * 138, 12, 130, 40, fresh.includes(i) ? bl : gr, [s + (fresh.includes(i) ? ': new' : ': same'), 'd-small'])).join('')}${A('M360 58 V80')}${B(180, 86, 360, 44, calc ? bl : gr, [calc ? 'calculate, and remember' : 'nothing to calculate', 'd-bold'])}${A('M360 136 V158')}${B(180, 164, 360, 40, out === 'drawn' ? ye : ok, [out === 'drawn' ? 'a new array: the list is drawn' : 'the same array: nothing is drawn', 'd-small'])}${T(12, 234, note)}`;

  registerGuide('redux-selectors', {
    schema: 2,
    id: 'redux-selectors', track: 'redux', order: 3, level: 'Medium',
    title: 'Selectors and reselect: memoisation and avoiding needless re-renders',
    concepts: ['redux', 'selectors', 'memoisation', 'performance'],
    verified: '2026-12-26',
    goal: 'Enora and Youen grow oysters in 400 baskets. Their page shows which baskets are ready, and at the top the water level, which changes every second. Since then, the whole list is drawn anew every second, although no oyster has moved. By the end of this guide you will be able to say why this happens, stop it with `createSelector`, write such a function yourself in ten lines, and explain what becomes difficult as soon as a selector takes an argument.',
    question: ['What is a selector, and what does createSelector do for you?'],
    ask: [
      'Why does this component render after **every** action in the app?',
      'By what does createSelector decide whether it calculates **anew**?',
      'What happens if many rows share **one** selector, each with its own id?',
      'Can you **write** createSelector yourself?',
      'When is it **not** worth it?'
    ],
    plain: 'A selector is a question to the state. After each action, all the questions are asked again. If the answer is the same object as before, nobody has to draw anything. createSelector sees to it that it is the same object.',
    expects: [
      'The core: `useSelector` compares with `===`, so it asks "the same **object**?" and not "the same contents?".',
      'That `filter`, `map` and `{ … }` create something new each time.',
      'That the input selectors only read, and the last function calculates.',
      'How big the memory is, and what happens with arguments.',
      'That what can be calculated does not belong in the state.',
      'That memory is not needed everywhere.'
    ],
    words: [
      ['Selector', 'A function: state in, the wanted part out.'],
      ['Derived data', 'What can be calculated out of the state, such as a sum.'],
      ['Reference', 'Which object it is. Two equal lists are still two.'],
      ['===', 'For objects it asks: is it the same one?'],
      ['useSelector', 'Asks after each action, and draws if something else comes back.'],
      ['Memoisation', 'Remembering the last inputs and the last answer.'],
      ['Input selector', 'Only reads, and supplies the values for the calculation.'],
      ['Result function', 'The one that calculates. It only gets the values.'],
      ['Reselect', 'The library with createSelector. Redux Toolkit includes it.'],
      ['weakMapMemoize', 'The usual memory in Reselect 5: one answer for each combination.'],
      ['lruMemoize', 'A memory for only a few answers. The oldest one flies out.'],
      ['shallowEqual', 'Compares the contents one level deep.'],
      ['resultEqualityCheck', 'Keeps the old answer if the new one has the same contents.'],
      ['recomputations()', 'Counts how often it was really calculated.']
    ],
    prereqs: [
      ['redux-flow', 'action, reducer and store'],
      ['shallow-deep-copy', 'the same object or only the same contents'],
      ['redux-toolkit', 'why unchanged parts stay the same objects']
    ],
    analogy: {
      title: 'the slip of paper at the inn',
      paras: [
        'Every few minutes you call into the kitchen: "What is there today that has no fish in it?" The forgetful helper goes through the whole menu each time, writes a **new** slip and brings it to you. You read it from top to bottom, because it could say something else. It never does.',
        'The good helper looks first: is it still the same menu, and still the same question? Then you simply get the **same slip** back, the one with the coffee stain. You see the stain and know: I need not read on. If the menu has been changed, the helper writes a new one. And if ten tables ask ten different questions, the good helper needs more than one pocket in the apron.'
      ]
    },
    figures: [
      {
        id: 'same', viewBox: '0 0 720 208', title: 'Same contents, another object',
        desc: 'Above: filter runs twice and gives two arrays with the same contents b4, b7, b9. Compared with three equals signs: not the same, so draw. Below: createSelector gives the same array twice. The same, so do nothing.',
        caption: '`useSelector` does not look **into** the array. That would be too slow for big ones.',
        svg: `${T(12, 22, 'filter each time', 'd-bold')}${B(12, 34, 190, 44, gr, ['[b4, b7, b9]', M])}${T(222, 62, '===', 'd-mono')}${B(270, 34, 190, 44, gr, ['[b4, b7, b9]', M])}${A('M466 56 H498')}${B(504, 34, 204, 44, bad, ['no: draw', 'd-bold'])}
          <path class="d-line d-dash" d="M12 98 H708"/>${T(12, 126, 'createSelector', 'd-bold')}${B(12, 138, 190, 44, ok, ['[b4, b7, b9]', M])}${A('M208 160 H264')}${B(270, 138, 190, 44, ok, ['this very one again', 'd-small'])}${A('M466 160 H498')}${B(504, 138, 204, 44, ok, ['yes: do nothing', 'd-bold'])}${T(12, 202, 'an action that has nothing to do with it', S)}`
      },
      {
        id: 'parts', viewBox: '0 0 720 212', title: 'How createSelector is put together',
        desc: 'Three input selectors read order, byId and min from the state. Their values go to a comparison with the last time. If all are the same, the remembered answer comes out. If one is different, the result function calculates and the answer is remembered.',
        caption: 'The left part runs after **each** action. So it must be cheap. The right part rarely runs.',
        svg: `${[['s =&gt; s.baskets.order'], ['s =&gt; s.baskets.byId'], ['s =&gt; s.filter.minGrams']].map(([t], i) => B(12, 30 + i * 50, 210, 40, gr, [t, M]) + A(`M228 ${50 + i * 50} L262 ${88 + i * 12}`)).join('')}${T(12, 20, 'input selectors: only read', S)}${B(268, 68, 150, 64, ye, ['all the same', 'd-small'], ['as last time?', 'd-small'])}${A('M424 84 L470 56')}${A('M424 118 L470 146')}${T(432, 60, 'yes', S)}${T(432, 148, 'no', S)}${B(476, 30, 232, 50, ok, ['the remembered answer', 'd-bold'])}${B(476, 122, 232, 58, bl, ['result function', 'd-bold'], ['calculates, and it is noted', 'd-small'])}${T(12, 204, 'on the left always, on the right only if necessary', S)}`
      },
      {
        id: 'count', viewBox: '0 0 720 192', title: '200 times the water level: who is drawn?',
        desc: 'Bars of the measured draws after 200 changes of the water level. The water level itself 200, as it should. The list with filter 200, all for nothing. The list with createSelector 0, with shallowEqual 0, single baskets 0.',
        caption: 'Measured with React 19.3.1 and React-Redux 9.3.3 in jsdom. The upper bar is wanted. The **second** one is the mistake.',
        svg: `${[['water level', 200, ok], ['ready, with filter', 200, bad], ['ready, with createSelector', 0, ok], ['ready, with shallowEqual', 0, ok], ['single baskets', 0, ok]].map(([t, n, f], i) => T(12, 30 + i * 36, t, 'd-small') + B(210, 12 + i * 36, Math.max(n * 2.2, 4), 26, f) + T(222 + n * 2.2, 31 + i * 36, String(n), 'd-bold')).join('')}`
      },
      {
        id: 'args', viewBox: '0 0 720 204', title: 'Three beds, one selector',
        desc: 'Two memories. Above, a memory with one place: North, South, Deep, North each push out the last one, so it is calculated each time, 300 calculations in 100 rounds. Below, one place for each question: 3 calculations in 100 rounds.',
        caption: 'The upper picture was the rule until Reselect 4. Since version **5**, the lower one applies by itself.',
        svg: `${T(12, 22, 'one place', 'd-bold')}${['North', 'South', 'Deep', 'North', 'South'].map((s, i) => B(120 + i * 96, 34, 88, 36, bad, [s, 'd-small']) + (i ? T(120 + i * 96 - 6, 26, 'out', S + ' d-mid') : '')).join('')}${B(608, 34, 100, 36, bad, ['300', 'd-bold'])}<path class="d-line d-dash" d="M12 92 H708"/>
          ${T(12, 118, 'one place each', 'd-bold')}${['North', 'South', 'Deep'].map((s, i) => B(120 + i * 160, 130, 148, 36, ok, [s + ': remembered', 'd-small'])).join('')}${B(608, 130, 100, 36, ok, ['3', 'd-bold'])}${T(12, 194, 'calculations in 100 rounds with 3 beds', S)}`
      },
      {
        id: 'chain', viewBox: '0 0 720 178', title: 'Selectors out of selectors',
        desc: 'From left to right: state, then selectReady with the filter, then selectReadyInBed with the argument bed, then the number for the screen. If only the water changes, it stops at the first one. If a basket is weighed, it goes through.',
        caption: 'Each one stops the wave **for itself**. The last step makes a number out of it, and numbers compare by their value.',
        svg: `${B(12, 40, 110, 56, gr, ['state', 'd-bold'])}${A('M128 68 H156')}${B(162, 40, 160, 56, bl, ['selectReady', M], ['which ones?', S])}${A('M328 68 H356')}${B(362, 40, 180, 56, bl, ['selectReadyInBed', M], ['in this bed?', S])}${A('M548 68 H576')}${B(582, 40, 126, 56, ok, ['.length', M], ['only a number', S])}${T(12, 26, 'one builds on the other', S)}${T(12, 130, 'water level: stops at selectReady', 'd-text')}${T(12, 156, 'a basket is weighed: goes through, but often the number stays the same', 'd-text')}`
      }
    ],
    steppers: [{
      id: 'actions', viewBox: '0 0 720 248', title: 'Seven actions go by at one selector',
      desc: 'Seven frames. Each shows the action, whether the inputs order, byId and min are the same or new, whether it calculates, and whether the list is drawn. The first question calculates, the water level does not, a weighing changes byId and gives a new array, the filter calculates, a second question in the same moment does not.',
      svg: `<g class="step-frame" data-caption="Step 1: the very first question. There is nothing to remember yet, so it calculates.">${fr('start', [0, 1, 2], true, 'drawn', 'Three values are read, one array comes into being, and both are kept.')}</g>
        <g class="step-frame" data-caption="Step 2: the water rises. All selectors are asked, also those that have nothing to do with it.">${fr('tide/rose', [], false, 'same', 'Three readings and three comparisons. That is all this action costs here.')}</g>
        <g class="step-frame" data-caption="Step 3: a second component asks the same thing. It gets the same array.">${fr('(no action)', [], false, 'same', 'The memory belongs to the selector, and not to the component.')}</g>
        <g class="step-frame" data-caption="Step 4: basket b0 is weighed: 41 grams, still too small. byId is a new object.">${fr('baskets/weighed', [1], true, 'drawn', 'A new array with the same contents. Correct, but drawn for nothing.')}</g>
        <g class="step-frame" data-caption="Step 5: the same with resultEqualityCheck. It calculates, but keeps the old array.">${fr('baskets/weighed', [1], true, 'same', 'Worth it if calculating is cheap and drawing is expensive.')}</g>
        <g class="step-frame" data-caption="Step 6: Enora wants to see only big ones. min is another number.">${fr('filter/minSet', [2], true, 'drawn', 'This is exactly what one wants: something has changed, so draw.')}</g>
        <g class="step-frame" data-caption="Step 7: the same number is set once more. The reducer changes nothing, and so nothing happens.">${fr('filter/minSet', [], false, 'same', 'Because of Immer the state is even the same object as before.')}</g>`
    }],
    bigPicture: [
      'The state should be small. It holds what has **happened**, and not what can be calculated from it: 400 baskets and a filter, but no list of the ready ones. Otherwise there are two truths, and one day somebody forgets the second. So the calculating has to happen somewhere else, and that is the selector.',
      'It has a second use. Components do not have to know how the state is built. If the baskets move somewhere else, you change one line and not thirty files.',
      { figure: 'same' },
      'And then comes the trap. After **each** action, `useSelector` runs your function again and compares the answer with the last one by `===`. With a number this is harmless. With a fresh array the answer is always "something else", and it is drawn.'
    ],
    stepsIntro: [
      'First we find the mistake, then we repair it. Then we build the tool ourselves, and at the end come the arguments.'
    ],
    steps: [
      {
        title: 'give each question a name',
        body: [
          'Begin with the simplest ones: `selectOrder`, `selectById`, `selectMin`. They only read one place, and they return what lies there. These need **no** memory, because they return the same object as long as nobody replaces it.',
          'Put them beside the slice. In a component it then says `useSelector(selectMin)`, and one can read it aloud.',
          'And take the smallest thing that you need. Who only shows how many there are should fetch the number and not the list. A number is the best protection against needless drawing.'
        ]
      },
      {
        title: 'recognise the forgetful one',
        body: [
          'Look for `filter`, `map`, `sort`, `Object.values`, `[…]` and `{ … }` in what a selector **returns**. Each of these makes something new. We changed the water level 1,000 times, and `readyForgetful` gave 1,000 new arrays, all with the same contents.',
          { figure: 'count' },
          'You do not have to search alone. In development, React-Redux asks each selector twice at the start and warns if two different objects come back. So take warnings in the console seriously, and do not switch them off.'
        ]
      },
      {
        title: 'give it a memory',
        body: [
          { figure: 'parts' },
          '`createSelector` takes a list of input selectors and a result function. The inputs run each time. If they give the same values as the last time, the remembered answer comes back, and it is the **same** array.',
          { stepper: 'actions' },
          'In our count: 1,000 times the water level, one calculation, not a single new array. And the most important sentence for an interview: it saves you less by not calculating than by **not drawing**.'
        ]
      },
      {
        title: 'keep the inputs simple',
        body: [
          'A memory helps only if the inputs stay the same. If one of them already contains a `map`, it gives something new each time, and everything is calculated each time. Then you have the same mistake as before, plus the work of remembering.',
          'Reselect notices this in development: "An input selector returned a different result when passed same arguments." Our run printed exactly this sentence.',
          'The opposite mistake is found too: a result function that only passes on its input, such as `order => order`. There is nothing to calculate there, so you do not need `createSelector`.'
        ]
      },
      {
        title: 'build it once yourself',
        body: [
          'Interviewers like to have it written, and it is short. An inner variable for the last inputs, one for the last answer, and a comparison value by value. That is all, and you find it below in `mini.js`.',
          'We tested it against Reselect with 500 random actions, and the answers were the same each time.',
          'Say aloud what your version **cannot** do: it remembers only one answer. This is the bridge to the next question, and it will come.'
        ]
      },
      {
        title: 'think of the arguments',
        body: [
          'Now each bed should show its number: `selectReadyInBed(state, "North")`. If three beds share one memory with a single place, each pushes out the one before it. In 100 rounds it calculated 300 times. That is worse than without a memory.',
          { figure: 'args' },
          'In Reselect 4 one had to build a separate selector for each component, with a factory and `useMemo`. Since version 5, each combination of arguments has its own place, and it was 3 calculations. Say which version you mean.',
          'But a memory without a limit has a price. We asked with 100,000 different words, as in a search box, and 26 MB stayed in the memory. Reselect 5.4 warns about this. `maxSize: 50` in **both** options limits it, and then there was nothing measurable left.'
        ]
      },
      {
        title: 'connect them, and stop in time',
        body: [
          { figure: 'chain' },
          'Selectors may be inputs of other selectors. `selectReadyInBed` builds on `selectReady`, and so the filter is calculated only once for all beds.',
          'And in the component you make it as small as possible at the end: `useSelector(s => selectReadyInBed(s, bed).length)`. If a basket is weighed and nothing changes in the number, nothing is drawn.',
          'Do not give everything a memory. Reading a name is already as quick as it can be. It is worth it when something **new** is created, or when it really takes time to calculate.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which remedy for which illness?' },
      { table: { title: 'It is drawn too often', head: ['What you see', 'What helps'], rows: [['the selector returns a fresh array', '`createSelector`'], ['it returns `{ a, b }` with two simple values', 'two calls of `useSelector`, or `shallowEqual`'], ['only the number is needed', 'return `.length`'], ['the list is new, but the contents are the same', '`resultEqualityCheck`'], ['the list has changed, and all rows are drawn', '`memo` for the row, and give it only the id'], ['the input contains a `map`', 'move the `map` into the result function']], note: 'The fifth one has nothing to do with selectors. A drawn parent draws its children too.' } },
      '`shallowEqual` also gave 0 draws in our test. But it goes through all entries after each action, and it saves no calculation. For 400 ids nobody notices. It is a good choice for small objects.',
      { callout: { kind: 'staff', paras: ['Interviewers like to ask: "Why not simply `useMemo`?" It can work: fetch the parts with `useSelector` and calculate in `useMemo`. But then each component has its own memory, and three components calculate three times. The selector belongs to all of them, can be tested without React, and can be used in a thunk. If only **one** component needs it, useMemo is honest and enough.'] } }
    ],
    staffIntro: 'With thirty people on one state, selectors become a border. What lies behind it may be rebuilt. What is not behind it becomes concrete.',
    staffPoints: [
      { title: 'Make selectors the only way in', body: [
        'If each component reaches into `state.baskets.byId`, the shape of the state is a public interface, only nobody has decided on it. So agree: from outside, a slice is read only through its exported selectors. A lint rule can check it, because reading `state.` in a component is easy to recognise. The day on which you move an area to RTK Query, you change the inside of ten selectors, and no component notices anything.'
      ] },
      { title: 'Measure the draws, and not the calculations', body: [
        'Many teams wrap everything in `createSelector` and feel quick. Look instead at which components were drawn after an action that had nothing to do with them. React Developer Tools can highlight them. Take the action that occurs most often, here the water level, and count. If something is drawn that does not show the water, there is your list for the week. Everything else may stay as simple as it is.'
      ] },
      { title: 'Ask whether the frequent thing belongs in there at all', body: [
        'The water level comes every second, and every second it makes **all** selectors run. With 40 this is nothing. With 4,000 rows on the page it is 4,000 calls, even if none of them draws. Then the better question is not how to make the selectors quicker, but why the water level is in Redux. A small store of its own, or a ref in the one component that shows it, solves the problem at its root. Mouse positions, scrolling and typing never belong in there.'
      ] },
      { title: 'Keep an eye on what is remembered for ever', body: [
        'Since version 5, forgetting happens by itself, as long as the arguments are objects. With words and numbers it does not: these answers stay until the page is closed. On a phone nobody notices it in a day. On a screen in a harbour hall that runs for weeks, or on a server that handles all people with the same selector, it is a leak. So set `maxSize` wherever the argument comes from a person.'
      ] }
    ],
    walks: [
      { label: 'selectors.js: four stages', lang: 'js',
        code: `import { createSelector } from 'reselect';

// 1. Input selectors: they only read. These may run a million times.
export const selectOrder = state => state.baskets.order;
export const selectById = state => state.baskets.byId;
export const selectMin = state => state.filter.minGrams;
export const selectBasket = (state, id) => state.baskets.byId[id];

// 2. Without memory: a new array each time, also when nothing has changed.
export const readyForgetful = state => selectOrder(state).filter(id => selectById(state)[id].grams >= selectMin(state));

// 3. With memory: calculates only when one of the three inputs is another one.
export const selectReady = createSelector(
  [selectOrder, selectById, selectMin],
  (order, byId, min) => order.filter(id => byId[id].grams >= min),
);

// 4. Built on the third: the number for one bed. The bed is an argument.
export const selectReadyInBed = createSelector(
  [selectReady, selectById, (_, bed) => bed],
  (ready, byId, bed) => ready.filter(id => byId[id].bed === bed),
);`,
        notes: [
          'The second one is the mistake. It looks harmless, and it calculates correctly.',
          'In the fourth, `(_, bed) => bed` hands the argument through as an input. So it takes part in the comparison.'
        ] },
      { label: 'mini.js: createSelector written by ourselves', lang: 'js',
        code: `// createSelector in small: remembers the last inputs and the last answer.
export function createMini(inputs, calculate) {
  let last = null, answer, runs = 0;
  const selector = (...args) => {
    const now = inputs.map(input => input(...args));
    if (!last || now.some((v, i) => v !== last[i])) { answer = calculate(...now); last = now; runs++; }
    return answer;
  };
  selector.runs = () => runs;
  return selector;
}`,
        notes: [
          'It compares the values of the inputs, and not the state. The state is a new object after nearly each action.',
          '`!last` is important: at the first call there is nothing to compare with.'
        ] },
      { label: 'Oysters.jsx: five components, and a count for each', lang: 'jsx',
        code: `import { memo } from 'react';
import { useSelector, shallowEqual } from 'react-redux';
import { readyForgetful, selectReady, selectReadyInBed, selectBasket } from './selectors.js';

export const drawn = { forgetful: 0, remembered: 0, shallow: 0, tide: 0, bed: 0, basket: 0 };

export function Tide() { const cm = useSelector(s => s.tide.cm); drawn.tide++; return <p>Water: {cm} cm</p>; }
export function Forgetful() { const ids = useSelector(readyForgetful); drawn.forgetful++; return <p>ready A: {ids.length}</p>; }
export function Shallow() { const ids = useSelector(readyForgetful, shallowEqual); drawn.shallow++; return <p>ready B: {ids.length}</p>; }
export function Ready() { const ids = useSelector(selectReady); drawn.remembered++; return <ul>{ids.map(id => <Basket key={id} id={id} />)}</ul>; }
export function Bed({ bed }) { const n = useSelector(s => selectReadyInBed(s, bed).length); drawn.bed++; return <p>{bed}: {n}</p>; }
export const Basket = memo(function Basket({ id }) { const b = useSelector(s => selectBasket(s, id)); drawn.basket++; return <li>{b.id}, {b.grams} g</li>; });`,
        notes: [
          '`Ready` hands on only ids. Each row fetches its own basket.',
          'With this, a weighing draws one row. In the test it was one, plus the list once.'
        ] },
      { label: 'count.js, printed: arrays and calculations', lang: 'text',
        code: `1,000 times the tide, new arrays without memory: 1000
                          new arrays with memory   : 0 | calculated 1 time
10 times weighed, same baskets still ready         : 10 new arrays
3 beds, 100 rounds, memory for one answer          : 300 calculations
3 beds, 100 rounds, Reselect 5 as it comes         : 3 calculations
10 times weighed, with resultEqualityCheck         : 0 new arrays`,
        notes: [
          'The third line surprises many: the memory works, and there is still a new array, because byId is another object.',
          'Reselect 5.4.0, Redux Toolkit 2.17.0, Node 24. 400 invented baskets.'
        ] },
      { label: 'memory.js: what stays after 100,000 words?', lang: 'js',
        code: `import { createSelector } from 'reselect';
const warned = []; console.warn = w => warned.push(String(w).split('\\n')[0]);
const mb = () => { gc(); return process.memoryUsage().heapUsed / 1e6; };
const state = { baskets: ['a'] }, inputs = [s => s.baskets, (_, word) => word], calc = (list, word) => ({ list, word });
for (const [name, options] of [['as it comes', {}], ['maxSize 50', { memoizeOptions: { maxSize: 50 }, argsMemoizeOptions: { maxSize: 50 } }]]) {
  const search = createSelector(inputs, calc, options), before = mb();
  for (let i = 0; i < 100000; i++) search(state, 'word ' + i);
  console.log(name.padEnd(12), (mb() - before).toFixed(1), 'MB kept after 100,000 different words'); search(state, 'x');
}
console.log(warned[0]);`,
        notes: [
          'Printed: 25.8 MB as it comes, and 0.0 MB with maxSize 50.',
          'And the warning: "A function memoized with weakMapMemoize has seen over 1001 distinct values for the same primitive argument position."',
          '`maxSize` has to stand in both options, because there are two memories: one for the arguments, one for the inputs.'
        ] },
      { label: 'sel.test.jsx: the draws as a test', lang: 'jsx',
        code: `// @vitest-environment jsdom
import { test, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createSelector } from 'reselect';
import { createMini } from './mini.js';
import { makeStore, rose, weighed, minSet } from './store.js';
import { selectReady, selectReadyInBed, readyForgetful, selectOrder, selectById, selectMin } from './selectors.js';
import { drawn, Tide, Forgetful, Shallow, Ready, Bed } from './Oysters.jsx';

afterEach(cleanup);

test('something else changes: the same array again', () => {
  const s = makeStore(30), a = selectReady(s.getState()); s.dispatch(rose(5)); expect(selectReady(s.getState())).toBe(a);
  expect(readyForgetful(s.getState())).not.toBe(readyForgetful(s.getState())); expect(readyForgetful(s.getState())).toEqual(a);
});
test('an input changes: a new and correct array', () => {
  const s = makeStore(30), a = selectReady(s.getState()); s.dispatch(minSet(60)); const b = selectReady(s.getState());
  expect(b).not.toBe(a); expect(b.length).toBeGreaterThan(a.length); expect(b).toEqual(readyForgetful(s.getState()));
});
test('three beds do not push each other out', () => {
  const s = makeStore(30), before = selectReadyInBed.recomputations();
  for (let i = 0; i < 10; i++) for (const bed of ['North', 'South', 'Deep']) selectReadyInBed(s.getState(), bed);
  expect(selectReadyInBed.recomputations() - before).toBe(3);
});
test('the small version by hand behaves like Reselect, with memory for one', () => {
  const s = makeStore(60), mini = createMini([selectOrder, selectById, selectMin], (o, b, m) => o.filter(id => b[id].grams >= m));
  let seed = 3; const rnd = n => (seed = (seed * 16807) % 2147483647) % n;
  for (let i = 0; i < 500; i++) {
    s.dispatch([rose(i), weighed({ id: 'b' + rnd(60), grams: rnd(100) }), minSet(50 + rnd(3))][rnd(3)]);
    expect(mini(s.getState())).toEqual(selectReady(s.getState())); expect(mini(s.getState())).toBe(mini(s.getState()));
  }
  expect(mini.runs()).toBeLessThan(500);
});
test('200 tides: who is drawn again?', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {}), s = makeStore(30);
  render(<Provider store={s}><Tide /><Forgetful /><Shallow /><Ready /><Bed bed="North" /></Provider>);
  for (const k in drawn) drawn[k] = 0;
  for (let i = 1; i <= 200; i++) act(() => { s.dispatch(rose(i)); });
  expect(warn.mock.calls.map(String).join()).toContain('returned a different result when called with the same parameters');
  expect(drawn).toEqual({ forgetful: 200, remembered: 0, shallow: 0, tide: 200, bed: 0, basket: 0 }); warn.mockRestore();
});
test('one basket weighed: its row, and the list only if it has to', () => {
  const s = makeStore(30); render(<Provider store={s}><Ready /></Provider>); const id = selectReady(s.getState())[0]; for (const k in drawn) drawn[k] = 0;
  act(() => { s.dispatch(weighed({ id, grams: 99 })); });
  expect(drawn).toMatchObject({ basket: 1, remembered: 1 }); expect(screen.getByText(\`\${id}, 99 g\`)).toBeTruthy();
});`,
        notes: [
          'All 6 passed with Vitest 5.1.2, React 19.3.1 and jsdom.',
          'The fifth one is worth copying: if somebody builds in a `filter` next year, it turns red.'
        ] }
    ],
    demos: [
      {
        title: 'The water rises, and the list twitches',
        intro: 'Let the water rise, weigh a basket or change the filter, and count how often the list is drawn.',
        markup: `<div class="demo-controls"><button type="button" class="se-tide">Water rises 10 times</button><button type="button" class="se-weigh">Weigh b2</button><button type="button" class="se-min">Other filter</button><label><input type="checkbox" class="se-mem"> with memory</label></div>
          <div class="demo-stage"><p>Water: <b class="se-cm">0</b> cm. Ready: <span class="se-list"></span></p><p>List drawn: <b class="se-drawn">0</b>, calculated: <b class="se-calc">0</b>, of these drawn for nothing: <b class="se-waste">0</b></p></div><p class="demo-readout se-read" aria-live="polite"></p>`,
        css: '.se-list{font-family:monospace;border-bottom:2px solid #34d399}:root[data-theme="light"] .se-list{border-color:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s); let state, seen, n, last;
          const select = s => { const now = [s.byId, s.min]; if ($('.se-mem').checked && last && now.every((v, i) => v === last.now[i])) return last.out; n.calc++; const out = Object.keys(s.byId).filter(id => s.byId[id] >= s.min); last = { now, out }; return out; };
          function ask() { const out = select(state); if (out !== seen) { n.drawn++; if (seen && out.join() === seen.join()) n.waste++; seen = out; G.put($('.se-list'), out.join(', ') || 'none'); } G.put($('.se-cm'), String(state.cm)); for (const k of ['drawn', 'calc', 'waste']) G.put($('.se-' + k), String(n[k])); }
          function start() { state = { cm: 0, min: 80, byId: { b1: 85, b2: 60, b3: 92, b4: 71 } }; seen = null; last = null; n = { drawn: 0, calc: 0, waste: 0 }; ask(); G.put($('.se-read'), ($('.se-mem').checked ? 'With memory.' : 'Without memory.') + ' The list was drawn once, as it has to be.'); }
          const after = (words, f) => { const b = { ...n }; f(); G.put($('.se-read'), words + ' The list was drawn ' + (n.drawn - b.drawn) + (n.drawn - b.drawn === 1 ? ' time, ' : ' times, ') + (n.waste - b.waste) + ' of them for nothing.'); };
          $('.se-tide').addEventListener('click', () => after('Ten actions that have nothing to do with it.', () => { for (let i = 0; i < 10; i++) { state = { ...state, cm: state.cm + 3 }; ask(); } }));
          $('.se-weigh').addEventListener('click', () => { const g = state.byId.b2 + 5; after('b2 now weighs ' + g + ' grams.', () => { state = { ...state, byId: { ...state.byId, b2: g } }; ask(); }); });
          $('.se-min').addEventListener('click', () => { const m = state.min === 80 ? 70 : 80; after('From ' + m + ' grams on.', () => { state = { ...state, min: m }; ask(); }); });
          $('.se-mem').addEventListener('change', start); start();
        },
        read: 'Switch the memory on and let the water rise again. Then weigh b2 once: it is still drawn for nothing, because the baskets are a new object.'
      },
      {
        title: 'How many pockets does the apron have?',
        intro: 'Ask for the beds in turn. Change how many answers the memory can keep.',
        markup: `<div class="demo-controls"><label>Places in the memory <select class="po-size"><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="99">one for each</option></select></label><button type="button" data-bed="North">North</button><button type="button" data-bed="South">South</button><button type="button" data-bed="Deep">Deep</button><button type="button" class="po-rounds">20 rounds</button></div>
          <div class="demo-stage"><p>In the memory: <b class="po-mem"></b></p><p>Asked: <b class="po-asked">0</b>, calculated: <b class="po-calc">0</b></p></div><p class="demo-readout po-read" aria-live="polite"></p>`,
        css: '.po-mem{font-family:monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s); let mem, asked, calc;
          function ask(bed) { asked++; const had = mem.includes(bed); mem = [bed, ...mem.filter(b => b !== bed)]; let gone = null; if (!had) { calc++; if (mem.length > +$('.po-size').value) gone = mem.pop(); } return { had, gone }; }
          const show = t => { G.put($('.po-mem'), mem.length ? mem.join(', ') : 'nothing yet'); G.put($('.po-asked'), String(asked)); G.put($('.po-calc'), String(calc)); G.put($('.po-read'), t); };
          const start = () => { mem = []; asked = 0; calc = 0; show('The memory is empty.'); };
          root.querySelectorAll('[data-bed]').forEach(b => b.addEventListener('click', () => { const r = ask(b.dataset.bed); show(b.dataset.bed + (r.had ? ': remembered, the same object as before.' : ': calculated.' + (r.gone ? ' For this, ' + r.gone + ' flew out.' : ''))); }));
          $('.po-rounds').addEventListener('click', () => { const b = calc; for (let i = 0; i < 20; i++) for (const x of ['North', 'South', 'Deep']) ask(x); const c = calc - b; show('60 questions, ' + c + (c === 1 ? ' calculation. ' : ' calculations. ') + (c === 60 ? 'The memory never helped.' : 'The memory did its work.')); });
          $('.po-size').addEventListener('change', start); start();
        },
        read: 'With 2 places and 3 beds in turn, it helps just as little as with 1. The one that would be needed next has always just flown out.'
      }
    ],
    mistakes: [
      { wrong: 'useSelector(s => s.items.filter(…))', right: 'createSelector, or fetch something smaller.' },
      { wrong: '"useSelector compares the contents."', right: 'It compares with ===. Only shallowEqual looks inside.' },
      { wrong: 'A map in the input selector.', right: 'Inputs only read. Calculate in the result function.' },
      { wrong: 'createSelector inside the component.', right: 'Outside, otherwise the memory is new on each draw.' },
      { wrong: 'Sum and number in the state.', right: 'Calculate them, so there is only one truth.' },
      { wrong: 'A memory for state => state.user.name.', right: 'Reading alone needs none.' },
      { wrong: 'A search word as an argument, without a limit.', right: 'maxSize, or lruMemoize.' }
    ],
    say: [
      'A selector is a function that reads or calculates something from the state. So components do not know its shape, and what can be calculated does not have to be stored.',
      'useSelector runs after each action and compares by ===. If my selector returns a fresh array, it is drawn each time, also with actions that have nothing to do with it.',
      'createSelector remembers the inputs and the answer. If the inputs are the same objects, it returns the same answer. The inputs only read, the last function calculates.',
      'With arguments, the size of the memory matters. Since Reselect 5 there is one place for each combination, and for words that somebody types I set a limit.'
    ],
    follow: [
      ['What if two components need different filters?', 'Then the filter is an argument: selectReadyInBed(state, bed). Since Reselect 5 each value has its own place, and both can use the same selector. In an older version I would write a function that builds a new selector, and hold it with useMemo in each component. If one asks why this is necessary: because otherwise the two push each other out of the one place, and each of them calculates at each action.'],
      ['Does the React Compiler make this superfluous?', 'Not this part. The compiler remembers what is calculated **inside** a component, and saves you useMemo and memo there. But the selector runs in useSelector, outside of the drawing, and its answer decides whether it is drawn at all. If it returns a new array, the component is already drawing when the compiler gets its turn. So derived lists still belong in createSelector.'],
      ['How do you test a selector?', 'As an ordinary function: build a state, call it, compare the contents. In addition two lines for the memory: change something else, and expect toBe, the same object. For really important lists I count the draws in a test with a real store, as in our example with the water level. This test finds the mistake that nobody sees in a review, because the page works correctly and is only slow.'],
      ['When would you store derived data after all?', 'When it can no longer be calculated: a price at the moment of buying must not change with the price list. Or when calculating takes so long that even once is too much; then I would rather do it in a worker or on the server, and store the result with a note of what it was calculated from. In both cases it is a decision with a reason, and I write the reason beside it.'],
      ['How do you find out which selector is to blame?', 'I open the Profiler of React Developer Tools, trigger the frequent action, and look at what was drawn and why. For a component with several useSelector calls I look at the warnings of React-Redux in the console, because they name the selector. And each selector from Reselect has recomputations(). If this number grows along with the water level, one of its inputs is not stable, and I check them one by one.']
    ],
    quiz: [
      ['After which actions does useSelector run your selector?', 'After every one, also after those that have nothing to do with it.'],
      ['Why does a filter in the selector lead to needless drawing?', 'It creates a new array each time, and === sees another object, although the contents are the same.'],
      ['What does createSelector compare?', 'The values of the input selectors with those of the last time, by ===.'],
      ['A basket is weighed, and the same ones are ready. Is there a new array?', 'Yes, because byId is new. With resultEqualityCheck, the old one stays.'],
      ['Three beds, a memory with one place, 100 rounds. How many calculations?', '300. Each one pushes out the one before.'],
      ['What stays in the memory for ever with weakMapMemoize?', 'Answers for words and numbers as arguments, until clearCache() or a limit with maxSize.'],
      ['When do you not need createSelector?', 'When only something is read, or when a number or a short text comes out quickly.']
    ],
    takeaways: [
      'A selector is a question with a name.',
      'All of them are asked after each action.',
      '=== asks for the object, not the contents.',
      'filter and map always make something new.',
      'Inputs read, the end calculates.',
      'Not drawing saves more than not calculating.',
      'Arguments need places in the memory.',
      'Fetch the smallest thing you need.'
    ],
    related: ['redux-toolkit', 'redux-flow', 'react-context-rerenders', 'zustand-rerender-storm', 'choosing-state-management'],
    staff: [
      'Let nobody read a slice except through its selectors.',
      'Count draws after the most frequent action.',
      'Keep what changes every second out of the store.',
      'Limit memories that people fill with words.'
    ],
    sources: [
      ['Redux: Deriving data with selectors', 'https://redux.js.org/usage/deriving-data-selectors'],
      ['Reselect: createSelector', 'https://redux.js.org/reselect/api/createSelector'],
      ['Reselect: weakMapMemoize', 'https://redux.js.org/reselect/api/weakMapMemoize'],
      ['Reselect: Development-only checks', 'https://redux.js.org/reselect/api/development-only-checks'],
      ['React Redux: Hooks, useSelector', 'https://react-redux.js.org/api/hooks'],
      ['React: memo', 'https://react.dev/reference/react/memo']
    ],
    portal: {
      good: [
        'useSelector runs after EVERY action and compares with ===. filter/map/{…} return a new reference → a render each time. createSelector([inputs], calc): same input references → same result object. Inputs only read; the result function calculates. Saves renders more than calculations.',
        'Arguments: lruMemoize with 1 place → 3 beds push each other out (300 calculations in 100 rounds); Reselect 5 weakMapMemoize → 3. Primitive arguments are kept for ever: set maxSize in memoizeOptions AND argsMemoizeOptions. Same contents but new array → resultEqualityCheck.'
      ],
      code: { lang: 'js', tags: ['redux', 'selectors', 'performance'], src: "// By hand: remembers the last inputs and the last answer\nfunction createMini(inputs, calculate) {\n  let last = null, answer;\n  return (...args) => {\n    const now = inputs.map(input => input(...args));\n    if (!last || now.some((v, i) => v !== last[i])) { answer = calculate(...now); last = now; }\n    return answer;                                  // the same object while the inputs are the same\n  };\n}\n\n// With Reselect (included in Redux Toolkit)\nconst selectReady = createSelector([selectOrder, selectById, selectMin],\n  (order, byId, min) => order.filter(id => byId[id].grams >= min));\nconst selectReadyInBed = createSelector([selectReady, selectById, (_, bed) => bed],\n  (ready, byId, bed) => ready.filter(id => byId[id].bed === bed));\n// const n = useSelector(s => selectReadyInBed(s, bed).length);\n\n// An argument that a person types: limit both memories\nconst search = createSelector([selectAll, (_, word) => word], find,\n  { memoizeOptions: { maxSize: 50 }, argsMemoizeOptions: { maxSize: 50 } });" }
    }
  });
})();
