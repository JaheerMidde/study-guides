(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  const line = ['trigger', 'draw', 'compare', 'commit', 'effect'];
  // One stepper frame: which station is active, what happens there, what the person sees, a note.
  const fr = (at, what, see, note) => `${line.map((s, i) => B(12 + i * 141, 14, 120, 40, at === i ? ye : i < at ? ok : gr, [s, 'd-bold'])).join('')}${[0, 1, 2, 3].map(i => A(`M${134 + i * 141} 34 H${149 + i * 141}`)).join('')}${T(12, 84, 'what happens', S)}${B(12, 92, 420, 44, gr, [what, M])}${T(452, 84, 'on the page', S)}${B(452, 92, 256, 44, see === '3 boats' ? gr : ok, [see, 'd-bold'])}${T(12, 168, note)}`;

  registerGuide('react-rapid-fire', {
    schema: 2,
    id: 'react-rapid-fire', track: 'rapid', order: 5, level: 'Medium',
    title: 'React rapid-fire: 15 quick questions (keys, batching, refs, effects, Context and more)',
    concepts: ['react', 'hooks', 'revision'],
    verified: '2026-12-26',
    goal: 'Fifteen questions about React, about twenty seconds for each. By the end of this guide you will be able to answer all of them, and more than that: you will know at which point of one single line each of them belongs. For every question there is a small experiment in a kayak hire on a lake. We ran it with React 19.3.1, and what stands here was really printed.',
    question: ['React rapid-fire: fifteen quick questions.'],
    ask: [
      '**Drawing:** What makes a component render? What is a key for? What is batching?',
      '**State:** Why does the value not change at once? State or ref? How do I reset?',
      '**Effects:** When do I need one, when not? What is the cleanup? Why does it run twice?',
      '**Sharing:** What does Context cost? What do two components share through a hook?',
      '**Care:** When does `memo` help? What does an error boundary not catch? Controlled or not?'
    ],
    plain: 'They want to hear whether you have a picture of React in your head, or only a collection of rules. The picture is a line with five stations: something triggers it, React draws, compares, changes the page, and then the effects run.',
    expects: [
      'The core first, then a reason, then a stop.',
      'The word **render** used correctly: it is not the change of the page.',
      'The React of **today**: batching everywhere, StrictMode, the compiler.',
      'For each tool also when you would leave it out.',
      'Half-truths put right by yourself: "People often say …, but …".',
      'Calm if you do not know something.'
    ],
    words: [
      ['Render', 'React calls your component and asks what should be there.'],
      ['Commit', 'React changes the page where something is different.'],
      ['Reconciliation', 'Comparing the new result with the last one.'],
      ['Key', 'The name by which React recognises an item in a list.'],
      ['Batching', 'Several updates, one render.'],
      ['Updater', '`setN(x => x + 1)`: a function instead of a value.'],
      ['Ref', 'A box that remembers something without a render.'],
      ['Effect', 'Connects a component with something outside React.'],
      ['Cleanup', 'What the effect returns, to undo its work.'],
      ['StrictMode', 'A rehearsal in development that shows hidden mistakes.'],
      ['Context', 'A value for a whole subtree, without props on each level.'],
      ['memo', 'Skips a render if all props are the same.'],
      ['Error boundary', 'A net that catches errors while drawing.'],
      ['Controlled', 'React holds the value of the field.']
    ],
    prereqs: [
      ['react-basics', 'components, props and state'],
      ['state', 'useState'],
      ['useeffect-deps-cleanup', 'effects']
    ],
    analogy: {
      title: 'a guided tour through a house with five rooms',
      paras: [
        'If you learn a house by heart as a list of forty objects, you forget half of it. A good guide goes through it **room by room**. In the kitchen, they remember the pots by themselves, because they are standing there.',
        'React has five rooms in a row: trigger, draw, compare, commit, effect. "What is a key for?" That is in the room where things are compared. "Why does my effect run twice?" In the last one. As soon as you know the **room**, half of the answer is there. And if somebody asks a question that you have never heard, you still know where to look.'
      ]
    },
    figures: [
      {
        id: 'line', viewBox: '0 0 720 256', title: 'Fifteen questions on one line',
        desc: 'Five stations. Trigger: 1 what renders, 4 batching, 5 the photo, 11 Context. Draw: 6 state or ref, 8 no effect needed, 12 own hooks, 13 memo, 14 error boundary. Compare: 3 key, 7 start again. Commit: 2 render and page, 15 controlled. Effect: 9 cleanup, 10 twice.',
        caption: 'Begin the answer with the station: "That is about the **compare**."',
        svg: `${[['trigger', ['1 what renders', '4 batching', '5 the photo', '11 Context'], bl], ['draw', ['6 state or ref', '8 work it out', '12 own hooks', '13 memo', '14 error net'], ok], ['compare', ['3 key', '7 start again'], ye], ['commit', ['2 the page', '15 fields'], gr], ['effect', ['9 cleanup', '10 twice'], bl]].map(([a, l, f], i) => B(12 + i * 141, 12, 120, 40, f, [a, 'd-bold']) + (i < 4 ? A(`M${134 + i * 141} 32 H${149 + i * 141}`) : '') + l.map((s, k) => B(12 + i * 141, 62 + k * 38, 120, 32, gr, [s, 'd-small'])).join('')).join('')}`
      },
      {
        id: 'key', viewBox: '0 0 720 214', title: 'A green kayak is put at the front',
        desc: 'Before: red with the note leaks, and blue. Then green comes to the front. With the place as key, the note leaks is now at green. With the name as key, it stays with red.',
        caption: 'This was really printed. The note was in an input field that React knows nothing about.',
        svg: `${T(12, 24, 'before', S)}${B(12, 34, 150, 40, bad, ['red: leaks'])}${B(12, 80, 150, 40, gr, ['blue'])}${A('M172 78 H222')}${[['key = place', ['green: leaks', 'red', 'blue'], [bad, gr, gr], 'the wrong one is taken to be mended'], ['key = name', ['green', 'red: leaks', 'blue'], [gr, ok, gr], 'the note has moved along']].map(([t, l, f, n], j) => T(236 + j * 246, 24, t, M) + l.map((s, i) => B(236 + j * 246, 34 + i * 46, 214, 40, f[i], [s])).join('') + T(236 + j * 246, 194, n, S)).join('')}`
      },
      {
        id: 'photo', viewBox: '0 0 720 200', title: 'Three times plus one',
        desc: 'Above: n + 1 three times in one render where n is 0. Three times the same order: make it 1. Result 1. Below: x arrow x + 1 three times. Three steps one after the other: 1, 2, 3. Result plus 3.',
        caption: 'Above there are three equal **values**, below three **steps**.',
        svg: `${[['setN(n + 1)', ['make it 1', 'make it 1', 'make it 1'], '1', bad], ['setN(x =&gt; x + 1)', ['one more', 'one more', 'one more'], '3', ok]].map(([c, l, r, f], j) => T(12, 26 + j * 96, c + ', three times, n is 0', M) + l.map((s, i) => B(12 + i * 170, 38 + j * 96, 140, 40, gr, [s, 'd-small']) + (i < 2 ? A(`M${156 + i * 170} ${58 + j * 96} H${176 + i * 170}`) : '')).join('') + A(`M498 ${58 + j * 96} H546`) + B(556, 38 + j * 96, 150, 40, f, [r, 'd-bold'])).join('')}`
      },
      {
        id: 'which', viewBox: '0 0 720 222', title: 'Where does this value go?',
        desc: 'Three questions. Can I work it out from what I have? Then a plain variable. Does the eye see it? Then state. Otherwise a ref. An effect only if something outside React is to be connected.',
        caption: 'Three questions replace nearly all the arguments about hooks.',
        svg: `${[['Can I work it out from props and state?', 'a plain variable', ok], ['Must the screen change when it changes?', 'useState', bl], ['Do I only have to remember it?', 'useRef', gr], ['Is something outside React to be connected?', 'useEffect, with a cleanup', ye]].map(([q, a, f], i) => B(12, 12 + i * 52, 400, 42, gr, [q, 'd-small']) + A(`M416 ${33 + i * 52} H448`) + T(432, 26 + i * 52, 'yes', S + ' d-mid') + B(456, 12 + i * 52, 252, 42, f, [a, 'd-bold']) + (i < 3 ? '' : '')).join('')}`
      },
      {
        id: 'net', viewBox: '0 0 720 178', title: 'What falls into the net, and what beside it',
        desc: 'Caught by an error boundary: errors while drawing, in effects, and in lazy loaded parts. Not caught: in click handlers, in timers and promises, on the server, in the boundary itself.',
        caption: 'For the right side you need `try/catch` and an ordinary error state.',
        svg: `${T(12, 24, 'caught', 'd-bold')}${['while drawing', 'in an effect', 'in a lazy component'].map((s, i) => B(12, 36 + i * 44, 330, 36, ok, [s, 'd-small'])).join('')}${T(376, 24, 'not caught', 'd-bold')}${['in a click handler', 'in a timer or a promise', 'in the boundary itself'].map((s, i) => B(376, 36 + i * 44, 332, 36, bad, [s, 'd-small'])).join('')}`
      }
    ],
    steppers: [{
      id: 'run', viewBox: '0 0 720 184', title: 'One click, five stations',
      desc: 'Seven frames. The page shows 3 boats. A click calls setBoats 4. React draws the component, the result says 4. It compares, only the text is different. It changes this text. The effect tidies up the old and runs with the new value. Then it is quiet again.',
      svg: `<g class="step-frame" data-caption="Step 1: it is quiet. The page shows what the last render said.">${fr(-1, 'nothing', '3 boats', 'React does nothing by itself. It waits for a trigger.')}</g>
        <g class="step-frame" data-caption="Step 2: a click calls setBoats. This changes nothing yet. It only puts in an order.">${fr(0, 'setBoats(4)', '3 boats', 'Questions 1, 4, 5: who triggers, how many together, and the old photo.')}</g>
        <g class="step-frame" data-caption="Step 3: React calls the component again. Now boats is 4.">${fr(1, 'Hut() returns &lt;b&gt;4&lt;/b&gt;', '3 boats', 'Questions 6, 8, 13: here one works things out. The page is still the old one.')}</g>
        <g class="step-frame" data-caption="Step 4: React lays the two results on top of each other.">${fr(2, '&lt;b&gt;3&lt;/b&gt; or &lt;b&gt;4&lt;/b&gt;: only the text', '3 boats', 'Questions 3 and 7: by key and type, it recognises what is the same.')}</g>
        <g class="step-frame" data-caption="Step 5: only what is different is changed on the page.">${fr(3, 'one text in &lt;b&gt;', '4 boats', 'Question 2: many renders end here without any change.')}</g>
        <g class="step-frame" data-caption="Step 6: at the end, the effects. First the old one is tidied up, then the new one runs.">${fr(4, 'cleanup(3), then effect(4)', '4 boats', 'Questions 9 and 10. They run after the page has been changed.')}</g>
        <g class="step-frame" data-caption="Step 7: quiet again, until the next trigger.">${fr(5, 'nothing', '4 boats', 'If the effect itself had called setBoats, everything would start again.')}</g>`
    }],
    bigPicture: [
      'With React questions, there is a danger that JavaScript questions do not have: much of what stands on the web is **old**. "Batching only works in event handlers" was true until React 17. "You have to wrap everything in useCallback" was never quite true. Interviewers like to ask exactly here, because one can hear from which year an answer is.',
      { figure: 'line' },
      'So we take each question back to the line, and to an experiment. If you are unsure in the round, say what you would try out: "I would put a counter into the component and click." This is an honest and a good answer.'
    ],
    stepsIntro: [
      'First say your own answer aloud, then compare. The numbers belong to the printed lines in the walkthrough.'
    ],
    steps: [
      {
        title: 'draw the line first',
        body: [
          'Before the first question, get the picture ready: **trigger, draw, compare, commit, effect**. You do not have to say it. You only have to have it.',
          { stepper: 'run' },
          'Most wrong answers mix up two stations. "It renders, so the page is slow" mixes draw and commit. "The state is wrong after setting" mixes trigger and draw.'
        ]
      },
      {
        title: 'drawing, questions 1 to 4',
        body: [
          '**1. What makes a component render?** "Its own state, its parent, or a context that it reads. Changed **props** are not a reason of their own: the child is drawn along because the parent is." In the experiment, a bell without any props was drawn three times.',
          '**2. Does every render change the page?** "No. React compares, and changes only what is different." Of the whole hut, one text was changed.',
          { figure: 'key' },
          '**3. What is a key for?** "It says who is who when the list changes. So it has to come from the data, and not from the place." The place as a key is only all right if nothing is ever moved, added in front or removed.',
          '**4. What is batching?** "Several updates, one render. Since React 18 everywhere, in timers and after an `await` too." In both cases, we counted one.'
        ]
      },
      {
        title: 'state, questions 5 to 7',
        body: [
          '**5. Why does the value not change at once?** "Each render sees a photo of the state. `setN` orders a new photo, it does not repaint the old one."',
          { figure: 'photo' },
          'And the second half: "If the new value depends on the old one, I hand over a function."',
          '**6. State or ref?** "Does the eye see it? Then state. Otherwise a ref, for example for a timer number or a DOM element." In the experiment, two paddle strokes were counted in the ref, but the page went on showing 0 until something else caused a render.',
          '**7. How do I start again from the beginning?** "With another `key`. Then it is another component for React, and everything in it is new." This is mostly nicer than an effect that empties five fields.'
        ]
      },
      {
        title: 'effects, questions 8 to 10',
        body: [
          '**8. When do I not need one?** "If I can work it out while drawing, or if a click is the reason. Then it belongs in the component or in the handler." The sum with an effect needed two renders, and in between the wrong number stood there for a moment. Worked out directly, one.',
          { figure: 'which' },
          '**9. Dependencies and cleanup?** "In the list stands everything from the component that the effect reads. If something in it changes, the old one is tidied up first, and then the new one starts." Printed: `on lake, off lake, on weather, off weather`.',
          '**10. Why does it run twice?** "StrictMode, only in development. It rehearses the way out and back in. If that breaks something, a cleanup is missing." So do not switch it off, and do not add a "hasRun" ref.'
        ]
      },
      {
        title: 'sharing, questions 11 and 12',
        body: [
          '**11. What does Context cost?** "Whoever reads it is drawn again as soon as the value is another one, even through `memo`, and even if they only need a part of it." In the experiment only `open` had changed, and the component that reads only the name was drawn all the same.',
          'So Context is good for what **rarely** changes: language, theme, who is signed in. For things that change often, split it up, or take a store with selectors.',
          'And do say: "Context is not state management. It only passes something down. Somebody else has to hold it."',
          '**12. What do two components share through the same hook?** "The way, not the value. Each has its own state." Two shelves with `useCount`: one stood at 2, the other still at 0.'
        ]
      },
      {
        title: 'care, questions 13 to 15',
        body: [
          '**13. When does `memo` help?** "If a component is drawn often, is slow, and gets the same props. One new arrow function in the props is enough, and it is useless." Measured: three renders with a new arrow, one with `useCallback`.',
          'Then today\'s sentence: "The React Compiler does this by itself. If the project has it, I write it by hand only as an exception. And I measure first."',
          '**14. What does an error boundary catch?** "Errors while drawing and in effects. Not in handlers, not in promises."',
          { figure: 'net' },
          '**15. Controlled or uncontrolled?** "Controlled: React has the last word, so I can check or change at every letter. Uncontrolled: the field has it, and I read when sending." In the controlled field, `ab 12` became `AB 12`. Do not change from one to the other midway; React then warns you.'
        ]
      },
      {
        title: 'practise it against the clock',
        body: [
          'Take the drill below. For each question first name the **station**, and only then the answer. After two rounds you do this without thinking.',
          'Then practise the question behind it: "And when would you not do that?" For memo, Context, effects and refs it comes nearly always.',
          'And one evening, write the experiments again **yourself**, from memory. If you have once seen how the note jumps to the wrong boat, you never have to learn question 3 again.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'All fifteen in one breath each' },
      { table: { title: 'Cover the right side', head: ['Question', 'The core', 'Often heard, but wrong'], rows: [['1 who renders', 'state, parent, context', '"when the props change"'], ['2 page', 'only what is different', '"each render changes the page"'], ['3 key', 'who is who', '"so that the warning goes away"'], ['4 batching', 'one render, everywhere', '"only in handlers"'], ['5 at once', 'one render, one photo', '"setState is async"'], ['6 ref', 'remembered, not seen', '"a ref is faster state"'], ['7 start again', 'another key', '"an effect that empties it"'], ['8 no effect', 'work it out', '"an effect watches a value"'], ['9 cleanup', 'before each new run', '"only at the end"'], ['10 twice', 'a rehearsal', '"a bug in React"'], ['11 Context', 'all readers are drawn', '"replaces a store"'], ['12 own hook', 'the way, not the value', '"shares the state"'], ['13 memo', 'only with the same props', '"always helps"'], ['14 boundary', 'drawing, not clicking', '"catches everything"'], ['15 controlled', 'who has the last word', '"uncontrolled is wrong"']] } },
      { callout: { kind: 'staff', paras: ['"setState is asynchronous" is the half-truth heard most. Put it right kindly: "People often say that. But one cannot await it. The variable in this render simply never changes, because it is a constant from this call." Whoever says this has shown more in ten seconds than with three definitions.'] } }
    ],
    staffIntro: 'With more experience, the same fifteen questions are asked with "why" behind them, and then it is about a team and not about a component.',
    staffPoints: [
      { title: 'Know the year of an answer', body: [
        'React 17, 18 and 19 answer some of these questions differently: batching, `forwardRef` (in 19, `ref` is an ordinary prop), `<Context>` instead of `<Context.Provider>`, forms with actions, the compiler. So say the version: "Since 18 …". And when a rule turns up in a review, ask from when it is. Many a team convention is the answer to a problem that has not existed for years.'
      ] },
      { title: 'Measure before you memo', body: [
        'I have seen a code base with four hundred `useCallback`, of which hardly any had an effect, because the child was not in `memo`. It cost reading time every day. My order: open the Profiler, find the one slow interaction, first move the state down or hand children through, and only then memo. And if the compiler is an option, try it on one folder and count the renders before and after.'
      ] },
      { title: 'Let the linter ask the questions', body: [
        'Missing dependencies, hooks in an `if`, a component defined inside a component, setting state directly in an effect: the official ESLint plugin finds these. Each `eslint-disable` for it needs a reason beside it. Once a month I search for them. The strangest bugs I know, old values and endless loops, mostly sat right behind such a line.'
      ] },
      { title: 'Use the line for searching bugs too', body: [
        'If something on the page is wrong, ask along the stations. Does the click arrive? Is the component drawn? With the right value? Is the page changed? Does an effect run afterwards and undo it? One `console.log` for each station finds the place in two minutes. If you explain it to juniors like this, they learn React and the search for bugs in one go.'
      ] }
    ],
    walks: [
      { label: 'rendering.jsx: questions 1 to 4', lang: 'jsx',
        code: `import { useState } from 'react';
import { stage, wait, say } from './stage.jsx';

// 1. What makes a component render? Its own state, or its parent.
let drawn = 0;
const Bell = () => { drawn++; return <i>ding</i>; };                      // no props, no state
function Hut() { const [boats, setBoats] = useState(3); return <><b>{boats}</b><Bell /><button onClick={() => setBoats(boats + 1)}>boat in</button></>; }
const one = stage(<Hut />); one.press('boat in'); one.press('boat in');
say(1, 'Bell drawn', drawn, 'times');

// 2. Does every render change the page? Only where the result is different.
const two = stage(<Hut />), seen = new MutationObserver(() => {}); seen.observe(two.box, { subtree: true, childList: true, characterData: true });
two.press('boat in');
say(2, 'changes in the page:', seen.takeRecords().map(r => \`\${r.type} in <\${r.target.parentElement.localName}>\`).join());

// 3. What is a key for? It says who is who when the list changes.
const Notes = ({ list, by }) => list.map((boat, i) => <p key={by === 'place' ? i : boat}>{boat}: <input /></p>);
for (const by of ['place', 'name']) {
  const s = stage(<Notes by={by} list={['red', 'blue']} />); s.box.querySelector('input').value = 'leaks';   // written for red
  s.draw(<Notes by={by} list={['green', 'red', 'blue']} />);
  say(3, \`key = \${by.padEnd(5)}\`, [...s.box.querySelectorAll('p')].map(p => p.textContent + (p.lastChild.value || '-')).join(' | '));
}

// 4. What is batching? Several updates, one render, also after a pause.
let renders = 0;
function Counter() { const [a, setA] = useState(0), [b, setB] = useState(0); renders++; const both = () => { setA(1); setB(1); }; return <><button onClick={both}>now</button><button onClick={() => setTimeout(() => { setA(2); setB(2); }, 5)}>later</button></>; }
const four = stage(<Counter />); four.press('now'); const now = renders; four.press('later'); await wait(20);
say(4, 'renders for two updates, in the click:', now - 1, ' in a timer:', renders - now);`,
        notes: [
          '1 prints `Bell drawn 3 times`, 2 prints `characterData in <b>`: one text.',
          '3 prints with the place `green: leaks | red: - | blue: -`, and with the name `green: - | red: leaks | blue: -`',
          '4 prints one render in the click and one in the timer.'
        ] },
      { label: 'state.jsx: questions 5 to 8', lang: 'jsx',
        code: `import { useEffect, useRef, useState } from 'react';
import { stage, say } from './stage.jsx';

// 5. Why does the value not change at once? One render sees one photo.
function Boats() {
  const [n, setN] = useState(0);
  return <><b>{n}</b><button onClick={() => { setN(n + 1); setN(n + 1); setN(n + 1); say(5, 'in the handler, n is still', n); }}>photo</button><button onClick={() => { for (let i = 0; i < 3; i++) setN(x => x + 1); }}>updater</button></>;
}
const five = stage(<Boats />); five.press('photo'); const a = five.box.querySelector('b').textContent; five.press('updater');
say(5, 'three times n + 1:', a, ' then three times x => x + 1:', five.box.querySelector('b').textContent);

// 6. State or ref? What the eye sees is state.
let drawn = 0;
function Trip() { const strokes = useRef(0), [km, setKm] = useState(0); drawn++; return <><i>{strokes.current} strokes, {km} km</i><button onClick={() => { strokes.current++; }}>stroke</button><button onClick={() => setKm(km + 1)}>read</button></>; }
const six = stage(<Trip />); six.press('stroke'); six.press('stroke'); const text = () => six.box.querySelector('i').textContent, before = \`\${text()} (\${drawn} render)\`;
six.press('read'); say(6, before, '->', \`\${text()} (\${drawn} renders)\`);

// 7. How does one start again from the beginning? With another key.
const Note = () => <input defaultValue="" />;
for (const keyed of [false, true]) {
  const s = stage(<Note key={keyed ? 'red' : undefined} />); s.box.querySelector('input').value = 'leaks';
  s.draw(<Note key={keyed ? 'blue' : undefined} />); say(7, keyed ? 'with a key:   ' : 'without a key:', JSON.stringify(s.box.querySelector('input').value));
}

// 8. When do I not need an effect? If I can work it out while drawing.
const count = { effect: 0, plain: 0 }, prices = [12, 30];
function WithEffect({ list }) { const [sum, setSum] = useState(0); count.effect++; useEffect(() => setSum(list.reduce((x, y) => x + y, 0)), [list]); return <b>{sum}</b>; }
function Plain({ list }) { count.plain++; return <b>{list.reduce((x, y) => x + y, 0)}</b>; }
say(8, stage(<WithEffect list={prices} />).box.textContent, stage(<Plain list={prices} />).box.textContent, 'renders:', JSON.stringify(count));`,
        notes: [
          '5 prints that n in the handler is still 0. Then 1, and after three updaters 4.',
          '6 prints `0 strokes, 0 km (1 render) -> 2 strokes, 1 km (2 renders)`',
          '7 prints `"leaks"` without a key and `""` with one.',
          '8 prints twice the same sum, with 2 renders and with 1.'
        ] },
      { label: 'effects.jsx: questions 9 to 12', lang: 'jsx',
        code: `import { createContext, memo, StrictMode, useContext, useEffect, useState } from 'react';
import { stage, say } from './stage.jsx';

// 9. Dependencies and tidying up: first the old one off, then the new one on.
const log = [];
function Radio({ station }) { useEffect(() => { log.push(\`on \${station}\`); return () => log.push(\`off \${station}\`); }, [station]); return null; }
const nine = stage(<Radio station="lake" />); nine.draw(<Radio station="lake" />); nine.draw(<Radio station="weather" />); nine.end();
say(9, log.splice(0).join(', '));

// 10. Why does it run twice? StrictMode rehearses the tidying up, only in development.
stage(<StrictMode><Radio station="lake" /></StrictMode>);
say(10, log.splice(0).join(', '));

// 11. What does Context cost? Whoever reads it is drawn again, even through memo.
const Shop = createContext(), drawn = { reads: 0, readsNot: 0 };
const Reads = memo(function Reads() { drawn.reads++; return useContext(Shop).name; }), ReadsNot = memo(function ReadsNot() { drawn.readsNot++; return '!'; });
const all = open => <Shop value={{ name: 'Pike Bay', open }}><Reads /><ReadsNot /></Shop>;
const eleven = stage(all(true)); eleven.draw(all(false));
say(11, 'the name stayed the same, drawn:', JSON.stringify(drawn));

// 12. What do two components share when they use the same hook? The way, not the value.
function useCount() { const [n, setN] = useState(0); return [n, () => setN(x => x + 1)]; }
const Shelf = ({ name }) => { const [n, more] = useCount(); return <button onClick={more}>{name + n}</button>; };
const twelve = stage(<><Shelf name="vests" /><Shelf name="paddles" /></>); twelve.press('vests0'); twelve.press('vests1');
say(12, [...twelve.box.children].map(b => b.textContent).join());`,
        notes: [
          '9 prints `on lake, off lake, on weather, off weather`. The second drawing with the same channel did nothing.',
          '10 prints `on lake, off lake, on lake`',
          '11 prints `{"reads":2,"readsNot":1}`',
          '12 prints `vests2,paddles0`'
        ] },
      { label: 'care.jsx: questions 13 to 15', lang: 'jsx',
        code: `import { act, Component, memo, useCallback, useState } from 'react';
import { stage, say } from './stage.jsx';

// 13. When does memo help? Only if every prop stays the same one.
let drawn = 0;
const Row = memo(function Row({ onTake }) { drawn++; return <u onClick={onTake}>row</u>; });
function List({ steady }) { const [, tick] = useState(0), kept = useCallback(() => {}, []); return <><Row onTake={steady ? kept : () => {}} /><button onClick={() => tick(x => x + 1)}>tick</button></>; }
for (const steady of [false, true]) { drawn = 0; const s = stage(<List steady={steady} />); s.press('tick'); s.press('tick'); say(13, steady ? 'with useCallback:' : 'new arrow:       ', drawn, 'renders of Row'); }

// 14. What does an error boundary catch? Drawing, not clicking.
class Net extends Component { state = {}; static getDerivedStateFromError(error) { return { error }; } render() { return this.state.error ? <p>caught: {this.state.error.message}</p> : this.props.children; } }
const Broken = () => { throw new Error('hole in the hull'); };
const Click = () => <button onClick={() => { throw new Error('slipped'); }}>slip</button>;
const quiet = console.error; console.error = () => {}; let loose; window.addEventListener('error', e => { loose = e.error.message; e.preventDefault(); });
say(14, stage(<Net><Broken /></Net>).box.textContent); const s = stage(<Net><Click /></Net>); try { s.press('slip'); } catch (error) { loose ??= error.message; } console.error = quiet;
say(14, 'after the click the button is', s.box.textContent === 'slip' ? 'still there,' : 'gone,', 'and the window heard:', loose);

// 15. Controlled or not? Who has the last word: React or the field.
const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
const type = (stageOf, text) => { const field = stageOf.box.querySelector('input'); act(() => { setter.call(field, text); field.dispatchEvent(new Event('input', { bubbles: true })); }); return field.value; };
const Plate = () => { const [v, setV] = useState(''); return <input value={v} onChange={e => setV(e.target.value.toUpperCase())} />; };
say(15, 'controlled:', type(stage(<Plate />), 'ab 12'), ' uncontrolled:', type(stage(<input defaultValue="" />), 'ab 12'), ' value without onChange:', JSON.stringify(type(stage(<input value="fixed" readOnly />), 'ab 12')));`,
        notes: [
          '13 prints 3 renders with a new arrow and 1 with useCallback.',
          '14 prints `caught: hole in the hull`. After the click the button is still there, and the window heard `slipped`.',
          '15 prints `AB 12`, `ab 12` and `"fixed"`: with a value and no real onChange, nothing can be typed.'
        ] },
      { label: 'stage.jsx: the helper for all of them', lang: 'jsx',
        code: `// A tiny stage: draw something, press something, and read what happened.
import { act } from 'react';
import { createRoot } from 'react-dom/client';
export function stage(app) {
  const box = document.body.appendChild(document.createElement('div')), root = createRoot(box);
  act(() => root.render(app));
  return { box, press: text => act(() => [...box.querySelectorAll('button')].find(b => b.textContent === text).click()), draw: next => act(() => root.render(next)), end: () => act(() => root.unmount()) };
}
export const wait = ms => act(() => new Promise(done => setTimeout(done, ms)));
export const say = (n, ...words) => console.log(String(n).padStart(2), ...words);`,
        notes: [
          '`act` waits until React has finished with everything. Without it, one would read too early.',
          'We ran it in jsdom, a rebuilt page without a screen. What a real browser paints in between was not tested.'
        ] }
    ],
    demos: [
      {
        title: 'The drill: first the station, then the answer',
        intro: 'Choose the station the question belongs to, say your answer aloud, then compare.',
        markup: `<div class="demo-controls rr-stations"></div><div class="demo-stage"><p><b class="rr-q"></b></p><p class="rr-a"></p></div><div class="demo-controls"><button type="button" class="rr-next">Next question</button><button type="button" class="rr-again">Start again</button></div><p class="demo-readout rr-read" aria-live="polite"></p>`,
        css: '.rr-q{font-size:1.1em}.rr-a{min-height:4.5em;border-left:4px solid #60a5fa;padding-left:12px}:root[data-theme="light"] .rr-a{border-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['trigger', 'draw', 'compare', 'commit', 'effect'];
          const Q = [['What makes a component render?', 0, 'Its own state, its parent, or a context that it reads.'], ['Does every render change the page?', 3, 'No, only where the result is different.'], ['What is a key for?', 2, 'It says who is who when the list changes. It comes from the data.'], ['What is batching?', 0, 'Several updates, one render. Since React 18 everywhere.'], ['Why does the value not change at once?', 0, 'One render, one photo. If it depends on the old one: an updater.'], ['State or ref?', 1, 'What the eye sees is state. What I only remember is a ref.'], ['How do I start a component again?', 2, 'With another key.'], ['When do I not need an effect?', 1, 'If I can work it out while drawing, or a click is the reason.'], ['When does the cleanup run?', 4, 'Before each new run and at the very end.'], ['Why does it run twice?', 4, 'StrictMode rehearses in development. It shows a missing cleanup.'], ['What does Context cost?', 0, 'Whoever reads it is drawn again, even through memo.'], ['What do two components share through one hook?', 1, 'The way, not the value.'], ['When does memo help?', 1, 'Drawn often, slow, and really the same props. Measure first.'], ['What does an error boundary catch?', 1, 'Errors while drawing and in effects, not in handlers or promises.'], ['Controlled or not?', 3, 'Who has the last word: React or the field.']];
          let i, right, done;
          const buttons = names.map((n, k) => { const b = G.el('button', { type: 'button' }, n); b.addEventListener('click', () => { if (done || i >= Q.length) return; done = true; const ok = Q[i][1] === k; if (ok) right++; G.put($('.rr-a'), Q[i][2]); G.put($('.rr-read'), (ok ? 'Yes, ' + n + '. ' : 'It belongs to ' + names[Q[i][1]] + '. ') + right + ' of ' + (i + 1) + ' stations right.'); }); return b; });
          const show = () => { done = false; if (i >= Q.length) { G.put($('.rr-q'), 'Finished.'); G.put($('.rr-a'), 'You had the right station for ' + right + ' of 15.'); G.put($('.rr-read'), right > 11 ? 'You have the picture in your head.' : 'Go through the line once more, then again.'); return; } G.put($('.rr-q'), (i + 1) + '. ' + Q[i][0]); G.put($('.rr-a'), 'Which station? Then say the answer aloud.'); G.put($('.rr-read'), 'Choose a station.'); };
          G.put($('.rr-stations'), ...buttons);
          $('.rr-next').addEventListener('click', () => { if (i >= Q.length) return; if (!done) { G.put($('.rr-read'), 'First choose a station. A guess is allowed.'); return; } i++; show(); });
          const reset = () => { i = 0; right = 0; show(); }; $('.rr-again').addEventListener('click', reset); reset();
        },
        read: 'Some questions touch two stations. We chose the one where the answer starts.'
      },
      {
        title: 'Who is drawn again?',
        intro: 'The hut contains a sign and a list, and the list contains two rows. The blue row reads the weather from a context. Choose who changes, and look at who is drawn.',
        markup: `<div class="demo-controls"><label>Something changes in <select class="rd-who"><option>Hut</option><option>List</option><option>Row red</option><option>Weather</option></select></label><label><input type="checkbox" class="rd-memo"> all children in memo</label><label><input type="checkbox" class="rd-arrow"> Hut hands down a new arrow each time</label></div><div class="demo-stage"><ul class="rd-tree"></ul></div><p class="demo-readout rd-read" aria-live="polite"></p>`,
        css: '.rd-tree{list-style:none;margin:0;padding:0;display:grid;gap:6px}.rd-tree li{border:2px solid #64748b;border-radius:8px;padding:6px 12px;max-width:22em}.rd-tree li.rd-on{border-color:#fbbf24;font-weight:700}:root[data-theme="light"] .rd-tree li.rd-on{border-color:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s), tree = [['Hut', 0], ['Sign', 1], ['List', 1], ['Row red', 2], ['Row blue', 2]];
          function draw() {
            const who = $('.rd-who').value, memo = $('.rd-memo').checked, arrow = $('.rd-arrow').checked;
            const d = new Set([who === 'Weather' ? 'Row blue' : who]);
            if (who === 'Hut') { if (!memo) d.add('Sign'); if (!memo || arrow) d.add('List'); }
            if (d.has('List')) for (const r of ['Row red', 'Row blue']) if (!memo || (who === 'Hut' && arrow)) d.add(r);
            G.put($('.rd-tree'), ...tree.map(([n, deep]) => G.el('li', { class: d.has(n) ? 'rd-on' : '', style: 'margin-left:' + deep * 28 + 'px' }, n + (d.has(n) ? ': drawn' : ': left alone'))));
            G.put($('.rd-read'), d.size + ' of 5 drawn. ' + (who === 'Weather' ? 'Context goes past everybody in between, and straight to the reader.' : who === 'Row red' ? 'State that sits low only reaches what is below it.' : !memo ? 'Without memo, everything below is drawn along.' : who === 'Hut' && arrow ? 'The new arrow makes memo useless for the list and its rows. Only the sign has no props.' : 'Same props, so memo stops here.'));
          }
          for (const s of ['.rd-who', '.rd-memo', '.rd-arrow']) $(s).addEventListener('change', draw); draw();
        },
        read: 'We compared these sixteen cases with real React 19.3.1. All of them agreed.'
      }
    ],
    mistakes: [
      { wrong: '"A component renders when its props change."', right: 'When its state changes, its parent is drawn or a context that it reads changes.' },
      { wrong: 'key={index} in a list that moves.', right: 'key={boat.id}.' },
      { wrong: 'setN(n + 1) three times.', right: 'setN(x => x + 1) three times.' },
      { wrong: 'An effect that works out a sum.', right: 'A line in the component.' },
      { wrong: 'A "hasRun" ref against StrictMode.', right: 'Write the missing cleanup.' },
      { wrong: 'useCallback everywhere, to be safe.', right: 'Measure, move the state down, and only then memo.' },
      { wrong: '"The boundary catches all errors."', right: 'Handlers and promises need try/catch.' }
    ],
    say: [
      'A component renders because of its own state, its parent or a context. The page changes only where the result is different.',
      'Each render sees a photo of the state. If I build on the old value, I hand over a function.',
      'An effect connects something outside React. If I can work it out while drawing, I do not need one.',
      'memo helps only if the props really stay the same. So I measure first, and often it is enough to move the state down.'
    ],
    follow: [
      ['How do you avoid that Context draws too much?', 'First I ask how often the value changes. For a theme, I do nothing. Otherwise three steps. I keep the value steady, so that a new object is not made with each render of the provider. I split it: one context for what is read, one for the functions that change it, because these never change. And if many components need a small part of something large that moves often, I take a store with selectors, because there each component is only drawn if its own part is different.'],
      ['When useLayoutEffect and not useEffect?', 'If I have to measure something and then correct it before anybody sees it, for example a tooltip that would hang over the edge. useLayoutEffect runs after the change of the page, but before the browser paints. With useEffect, one would see it jump. The price is that painting waits for me. So only short things, and nothing that loads. For everything else, useEffect.'],
      ['Is an index as a key always wrong?', 'No. If the list is never sorted, nothing is added in front or removed, and the rows have no state of their own, it does no harm. An example is the columns of a fixed table. But lists rarely stay like that, and the bug comes only later and silently: an entry in the wrong row. So I give the data a number as soon as it is made. What is always wrong is a random key while drawing. Then every row is new each time, and the input loses the focus.'],
      ['What changes with the React Compiler?', 'It does what one otherwise does with memo, useMemo and useCallback, and it does it more finely, in every component that keeps to the rules. So writing by hand mostly falls away. It does not replace the understanding: state that sits too high, a slow calculation at the first drawing, a context that changes all the time, all of this stays. And a component that breaks the rules it leaves out. So I switch on the lint rules first.'],
      ['How would you explain to a junior why the effect runs endlessly?', 'I would let them walk along the line. The effect sets state, that is a trigger. It is drawn again. Is something in the list of dependencies new now? If an object or an array is made while drawing, it is a new one each time, so yes. Then the effect runs again. There are three ways out: work it out while drawing, put the object into the effect, or depend on a simple value from it, such as the id.']
    ],
    quiz: [
      ['A child has no props and no state. The parent is drawn. And the child?', 'It is drawn too, unless it is in memo.'],
      ['n is 5. setN(n + 1) twice in one handler. What stands there then?', '6.'],
      ['A ref changes. When does the page show it?', 'At the next render, whatever causes it.'],
      ['The channel changes from lake to weather. In which order?', 'First off lake, then on weather.'],
      ['Why does memo not help here: <Row onTake={() => …} />?', 'The arrow is a new one at each render.'],
      ['A fetch in a click handler fails. Does the boundary show it?', 'No. One needs try/catch and an error state.'],
      ['How do you empty a whole form when another boat is chosen?', 'key={boat.id} on the form.']
    ],
    takeaways: [
      'Trigger, draw, compare, commit, effect.',
      'Rendering is not painting.',
      'Keys come from the data.',
      'One render, one photo.',
      'What I can work out is not state.',
      'Cleanup before each new run.',
      'Context draws all its readers.',
      'Measure before memo.'
    ],
    related: ['virtual-dom-reconciliation-keys', 'useeffect-deps-cleanup', 'memo-usememo-usecallback', 'react-context-rerenders', 'js-rapid-fire'],
    staff: [
      'Say since which version it holds.',
      'Profiler first, then move state, then memo.',
      'Each eslint-disable needs a reason.',
      'Search for bugs along the five stations.'
    ],
    sources: [
      ['React: Render and Commit', 'https://react.dev/learn/render-and-commit'],
      ['React: State as a Snapshot', 'https://react.dev/learn/state-as-a-snapshot'],
      ['React: Queueing a Series of State Updates', 'https://react.dev/learn/queueing-a-series-of-state-updates'],
      ['React: You Might Not Need an Effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['React: Preserving and Resetting State', 'https://react.dev/learn/preserving-and-resetting-state'],
      ['React: memo', 'https://react.dev/reference/react/memo'],
      ['React: StrictMode', 'https://react.dev/reference/react/StrictMode']
    ],
    portal: {
      good: [
        'One line for everything: trigger (state, parent, context), draw, compare (key + type), commit (only the differences), effect (cleanup first). Batching everywhere since 18; one render = one snapshot, updater for x + 1; keys from the data; a new key resets.',
        'Seen = state, remembered = ref, can be worked out = variable, outside React = effect + cleanup. Context draws every reader, even through memo; memo needs the same props; boundary: drawing and effects, not handlers or promises; StrictMode twice = rehearsal of the cleanup.'
      ],
      code: { lang: 'jsx', tags: ['react', 'hooks'], src: "const open = boats.filter(b => b.free).length;          // work it out, no effect\n\nsetN(n + 1); setN(n + 1);                               // +1: the same photo twice\nsetN(x => x + 1); setN(x => x + 1);                     // +2: two steps, one render\n\n{boats.map(b => <Boat key={b.id} boat={b} />)}          // who is who\n<BoatForm key={boat.id} boat={boat} />                  // another boat: start again\n\nconst timer = useRef(null);                             // remembered, not seen\n\nuseEffect(() => {\n  const radio = connect(channel);\n  return () => radio.close();                           // before each new run and at the end\n}, [channel]);\n\nconst onTake = useCallback(id => take(id), []);         // only useful together with memo\nconst Row = memo(function Row({ boat, onTake }) { return <li onClick={() => onTake(boat.id)}>{boat.name}</li>; });\n\nasync function rent() {                                 // a boundary does not catch this\n  try { await api.rent(boat.id); } catch (error) { setError(error); }\n}\n\n<input value={plate} onChange={e => setPlate(e.target.value.toUpperCase())} />   // React has the last word" }
    }
  });
})();
