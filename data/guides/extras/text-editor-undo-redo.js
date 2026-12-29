(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('text-editor-undo-redo', {
    schema: 3,
    id: 'text-editor-undo-redo',
    track: 'extras',
    order: 9,
    level: 'Hard',
    title: 'Text editor with undo and redo: the command pattern',
    concepts: ['patterns', 'data-structures', 'ui', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can add undo and redo to a text field, so that one press takes back a whole word and the caret goes back where it was.',
    ask: ['Is the undo of the browser not enough?', 'How long can the text become?', 'What should count as one step?', 'Do several people write at the same time?'],
    plain: 'Every text field already has Ctrl + Z. But as soon as **your code** changes the text, for example with "Replace all" or a button "Bold", that no longer works properly. So you keep your own history. The first idea: copy the text after each letter. With a long text, that quickly becomes hundreds of megabytes. And then the questions come: what is **one** step? Where does the caret go?',
    start: {
      know: 'You know what a stack is: whatever is put on top last is taken away first.',
      need: 'Do not store what the text **looked like**, but what **happened**: "at place 6, `sky` went and `sea` came". Such a step can be turned round. Then undo is nothing but carrying out the turned step.'
    },
    words: [
      ['Step', 'One change: where, what went, what came.'], ['Stack', 'A pile. The last one is the first to go.'], ['Undo', 'Take back the last change.'], ['Redo', 'Carry out what was taken back once more.'], ['Snapshot', 'A copy of the whole text.'], ['Group', 'Several steps that belong together.'], ['Caret', 'The blinking line in the text.'], ['Composition', 'While someone puts a character together, for example in Hindi or Japanese.'], ['Command', 'An action as an object that can be carried out and taken back.']
    ],
    big: [
      { figure: 'piles' },
      { ordered: ['Describe a change.', 'Turn it round.', 'Two stacks.', 'Find out what happened.', 'Letters become words.', 'Put the caret back.'] }
    ],
    lesson: [
      {
        title: 'Describe a change',
        body: [
          { word: ['Snapshot', 'The simplest history: after each change, put a copy of the text on a list. For short forms this is quite all right. With 500 KB of text and 1,000 letters it is 500 MB.'] },
          { word: ['Step', 'So store only the change. Three facts are enough for every change of a text:'] },
          { lines: { title: 'One step', lang: 'js', rows: [
            ['{ at: 6,', 'The place where it happened.'],
            ["  removed: 'sky',", 'What went. Empty when typing.'],
            ["  added: 'sea' }", 'What came. Empty when deleting.']
          ] } },
          { play: { id: 'apply', title: 'Try it: carry out a step', js: "const apply = (text, s) => text.slice(0, s.at) + s.added + text.slice(s.at + s.removed.length);\n\nconsole.log(apply('Hello sky', { at: 6, removed: 'sky', added: 'sea' }));\nconsole.log(apply('Hello', { at: 5, removed: '', added: '!' }));\nconsole.log(apply('Hello', { at: 0, removed: 'Hel', added: '' }));", task: 'Write a step that turns "Pen" into "Open".' } },
          { think: { q: 'Why store what was **removed**? The text knows that already.', a: 'Only now. Afterwards it is gone. Without it nobody could bring it back.' } }
        ]
      },
      {
        title: 'Turn it round',
        body: [
          { word: ['Undo', 'If "`sky` went, `sea` came" is the step, then taking it back is: "`sea` goes, `sky` comes". The same place, both texts swapped:'] },
          { play: { id: 'turn', title: 'Try it: there and back', js: "const apply = (text, s) => text.slice(0, s.at) + s.added + text.slice(s.at + s.removed.length);\nconst turn = s => ({ at: s.at, removed: s.added, added: s.removed });\n\nconst step = { at: 6, removed: 'sky', added: 'sea' };\nconst there = apply('Hello sky', step);\nconsole.log(there);\nconsole.log(apply(there, turn(step)));\nconsole.log(turn(turn(step)));                 // turned twice: the same again", task: 'Turn a step that only deletes. What does it become?' } },
          { word: ['Command', 'This pattern has a name, the **command pattern**: an action is an object that can be carried out and taken back. For a drawing program it would be "move shape 7 by 20 to the right".'] },
          { think: { q: 'Two steps are to be taken back: first "a" at place 0, then "b" at place 1. In which order?', a: 'From behind: first b, then a. The places of a step are only right for the text directly after it.' } }
        ]
      },
      {
        title: 'Steps or copies?',
        body: [
          'There are two schools for undo. Both are right, and in the interview you should be able to compare them:',
          { table: { title: 'Two ways', head: ['', 'Copies of the state (snapshots)', 'Steps (commands)'], rows: [
            ['what is stored?', 'the whole text after each change', 'only what has changed'],
            ['undo', 'put the last copy back', 'turn the step round'],
            ['code', 'very little', 'more: each kind of step needs its opposite'],
            ['memory with a text of 100,000 letters', '100,000 per change', 'a few letters per change'],
            ['several people at the same time', 'hardly possible', 'possible, steps can be moved'],
            ['show "Undo: typing"', 'not known', 'the step knows its name']
          ] } },
          { play: { id: 'memory', title: 'Try it: how much is it?', task: 'From which text length on would you take steps?', js: "const text = 'x'.repeat(100_000);\nconst changes = 500;\n\nlet copies = 0, steps = 0;\nfor (let i = 0; i < changes; i++) {\n  copies += text.length + i;                                   // the whole text once more\n  steps += JSON.stringify({ at: 500 + i, removed: '', added: 'x' }).length;\n}\nconst mb = n => (n * 2 / 1_000_000).toFixed(2) + ' MB';        // two bytes per letter\nconsole.log('500 copies:', mb(copies));\nconsole.log('500 steps: ', mb(steps));" } },
          'For a drawing, a form or a to-do list, copies are usually the better choice: the state consists of many small objects, and unchanged ones are shared. For long texts, a changed text is always a completely new one, so take steps.',
          { think: { q: 'In an interview you have 30 minutes for undo in a to-do list. What do you take?', a: 'Copies. `past`, `present`, `future`, and three short functions. Then say when you would change to steps.' } }
        ]
      },
      {
        title: 'Two stacks',
        body: [
          { word: ['Stack', 'All steps go onto the pile `past`. Undo takes the top one.'] },
          { word: ['Redo', 'What was taken back goes onto a second pile `future`. Redo fetches it from there.'] },
          { stepper: 'two' },
          'The most important rule: a **new** change empties `future`. The steps in it were meant for a text that no longer exists.',
          { play: { id: 'stacks', title: 'Try it: both piles', js: "const apply = (t, s) => t.slice(0, s.at) + s.added + t.slice(s.at + s.removed.length);\nconst turn = s => ({ at: s.at, removed: s.added, added: s.removed });\nlet text = '', past = [], future = [];\n\nfunction change(s) { past.push(s); future = []; text = apply(text, s); }\nfunction undo() { const s = past.pop(); if (s) { future.push(s); text = apply(text, turn(s)); } }\nfunction redo() { const s = future.pop(); if (s) { past.push(s); text = apply(text, s); } }\n\nchange({ at: 0, removed: '', added: 'Pen ' });\nchange({ at: 4, removed: '', added: 'Bag' });\nundo(); console.log('undo:  ', text);\nredo(); console.log('redo:  ', text);\nundo(); change({ at: 0, removed: '', added: 'A ' });\nredo(); console.log('redo after a new change:', text);", task: 'Remove `future = []` and run it. Where does "Bag" land?' } },
          { demo: 0 },
          { think: { q: 'Do these stacks belong in React state?', a: 'The text yes, since it is drawn. The stacks are only needed for "may you undo?". A small store or a reducer that holds everything together is clearest.' } }
        ]
      },
      {
        title: 'One click, followed through all parts',
        body: [
          'Let someone type "Hi", make a pause, type " you", press undo, and then type "!". What is where?',
          { table: { title: 'Both piles', head: ['What happens', 'Text', 'past', 'future'], rows: [
            ['types "Hi"', '`Hi`', '[Hi]', 'empty'],
            ['pause, types " you"', '`Hi you`', '[Hi] [ you]', 'empty'],
            ['undo', '`Hi`', '[Hi]', '[ you]'],
            ['types "!"', '`Hi!`', '[Hi] [!]', '**empty**'],
            ['undo', '`Hi`', '[Hi]', '[!]']
          ] } },
          'In the fourth line " you" is lost forever. Some people do not like this. But it must be so: " you" was a step for the place 2 in the text "Hi". After "Hi!" this place means something else.',
          'There are editors that keep the lost branch, as a **tree** of all states. Vim does this. For most people this is too complicated, and hardly anybody misses it.',
          'What about "saved"? If the file is saved, remember the length of `past`. As long as it is the same, nothing has changed. After undo and typing something else the length may be equal again, so better remember the last **step** itself and not only the number.',
          { think: { q: 'Which button is grey when?', a: 'Undo is grey if `past` is empty, redo if `future` is empty. Both are calculated and not stored.' } }
        ]
      },
      {
        title: 'Find out what happened',
        body: [
          'The field only says: "the text is now this". Working out the change from the pressed key is hopeless: there is pasting, autocorrect, and keyboards on phones.',
          'So **compare** old and new. Skip what is equal at the beginning, then what is equal at the end. What remains is the change:',
          { figure: 'diff' },
          { play: { id: 'diff', title: 'Try it: compare', js: "function stepBetween(a, b) {\n  let start = 0;\n  while (start < a.length && start < b.length && a[start] === b[start]) start++;\n  let end = 0;\n  while (end < a.length - start && end < b.length - start\n         && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;\n  return { at: start, removed: a.slice(start, a.length - end), added: b.slice(start, b.length - end) };\n}\nconsole.log(stepBetween('Hello sky', 'Hello sea'));\nconsole.log(stepBetween('Pen Book', 'Pen Bag Book'));\nconsole.log(stepBetween('aaa', 'aaaa'));", task: 'In the first line `s` is not in the step. Is it still right?' } },
          'The second line shows `ag B` and not `Bag `, because the `B` of `Book` also fits in front. The result is the same text.',
          { think: { q: 'With "aaa" to "aaaa", nobody knows which "a" is new. Does it matter?', a: 'Not for the text. For the caret a little. Therefore store the caret separately, and do not work it out from the step.' } }
        ]
      },
      {
        title: 'Letters become words',
        body: [
          'If each letter is a step, you have to press 40 times for one sentence.',
          { word: ['Group', 'So collect steps in groups. One undo takes back the whole group. A new one begins …'] },
          { list: ['with a new word, so after a space,', 'after a pause of about one second,', 'when typing changes to deleting, or the other way round,', 'when the caret has jumped somewhere else.'] },
          { play: { id: 'groups', title: 'Try it: form groups', js: "const groups = [];\nlet last = null;\nfunction type(letter, at, time) {\n  const fresh = !last || time - last.time > 1000 || at !== last.at + 1\n    || (last.letter === ' ' && letter !== ' ');\n  fresh ? groups.push([letter]) : groups.at(-1).push(letter);\n  last = { letter, at, time };\n}\n[...'the pen is'].forEach((c, i) => type(c, i, i * 100));\ntype('!', 10, 5000);                       // after a pause\nconsole.log(groups.map(g => g.join('')));", task: 'Let someone click to place 0 after "pen" and type on. What must happen?' } },
          '"Replace all" is also **one** group, even if it changes 50 places.',
          { word: ['Composition', 'In some languages several key presses make one character. In between, the browser sends `compositionstart` and `compositionend`. Everything between them is one group.'] },
          { think: { q: 'Why does a pause begin a new group?', a: 'A pause usually means: a thought is finished. People then expect that undo goes back to that point.' } }
        ]
      },
      {
        title: 'Put the caret back',
        body: [
          { word: ['Caret', 'If your code changes the text, the browser puts the caret at the very end. In the middle of a long text this is annoying.'] },
          'So each group also remembers the selection **before** and **after**. Undo sets "before", redo sets "after". As two numbers, `selectionStart` and `selectionEnd`:',
          { code: { label: 'After drawing', lang: 'jsx', src: "useLayoutEffect(() => {\n  if (state.select) field.current.setSelectionRange(...state.select);\n}, [state]);" } },
          '`useLayoutEffect` runs before anybody sees the picture. With `useEffect`, the caret would flash at the end briefly.',
          { demo: 1 },
          { think: { q: 'Someone marks "sky", types "sea" and presses undo. What do they expect?', a: '"sky" is there again **and marked**, as before. This is why a selection is stored and not only a place.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Several people', body: [
        'Undo should only take back **your own** changes. Since others have changed the text in the meantime, the places of your steps must move along. Libraries such as Yjs do this.'
      ] },
      { title: 'How much to keep', body: [
        'A limit on the memory is better than a limit on the number: one pasted book weighs more than 1,000 letters. Throw away from the bottom of the stack.'
      ] },
      { title: 'Snapshots are not bad', body: [
        'If the state is made of immutable parts, unchanged parts are shared. Then a "copy" costs almost nothing, and it is much simpler. For a drawing with shapes this is often the better choice.'
      ] },
      { title: 'The menu of the browser', body: [
        'Undo is also in the right-click menu, and on an iPhone it comes by shaking. The event `beforeinput` with `inputType` `historyUndo` reports this. Listen on the element itself, not with the event of React that has the same name.'
      ] }
    ],
    walk: [
      'The history, without React:',
      { code: { label: 'history.js', lang: 'jsx', src: "const apply = (text, s) => text.slice(0, s.at) + s.added + text.slice(s.at + s.removed.length);\nconst turn = s => ({ at: s.at, removed: s.added, added: s.removed });\n\nexport function stepBetween(a, b) {\n  let start = 0, end = 0;\n  while (start < a.length && start < b.length && a[start] === b[start]) start++;\n  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;\n  return { at: start, removed: a.slice(start, a.length - end), added: b.slice(start, b.length - end) };\n}\n\nexport function createHistory(text = '', now = Date.now) {\n  let past = [], future = [], last = null;            // last: only while the group is open\n  let state = { text, canUndo: false, canRedo: false, select: null };\n  const listeners = new Set();\n  function show(text, select) {\n    state = { text, select, canUndo: past.length > 0, canRedo: future.length > 0 };\n    for (const tell of listeners) tell();\n  }\n  const belongs = (s, before) => {\n    if (!last || now() - last.time > 1000 || before[0] !== last.after[0]) return false;\n    const kind = s.added ? 'type' : 'erase';\n    return kind === last.kind && s.added.length <= 1 && !(last.space && s.added.trim());\n  };\n\n  return {\n    change(next, before, after) {\n      const s = stepBetween(state.text, next);\n      if (!s.removed && !s.added) return;\n      if (belongs(s, before)) {\n        const group = past.at(-1);\n        group.steps.push(s); group.after = after;\n      } else past.push({ steps: [s], before, after });\n      last = { time: now(), after, kind: s.added ? 'type' : 'erase', space: s.added === ' ' };\n      future = [];                                    // these steps were for another text\n      show(next, null);\n    },\n    close() { last = null; },                         // the next change begins a new group\n    undo() {\n      const g = past.pop();\n      if (!g) return;\n      future.push(g); last = null;\n      show(g.steps.toReversed().map(turn).reduce(apply, state.text), g.before);      // from behind\n    },\n    redo() {\n      const g = future.pop();\n      if (!g) return;\n      past.push(g); last = null;\n      show(g.steps.reduce(apply, state.text), g.after);\n    },\n    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },\n    get: () => state,\n  };\n}" } },
      'And the field:',
      { code: { label: 'Editor.jsx', lang: 'jsx', src: "import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';\n\nexport function Editor({ history }) {\n  const state = useSyncExternalStore(history.subscribe, history.get);\n  const field = useRef(null), before = useRef([0, 0]);\n  const selection = () => [field.current.selectionStart, field.current.selectionEnd];\n\n  useLayoutEffect(() => {\n    if (state.select) field.current.setSelectionRange(...state.select);\n    before.current = selection();\n  }, [state]);\n\n  function onKeyDown(e) {\n    if (!(e.metaKey || e.ctrlKey) || e.altKey) return;\n    const key = e.key.toLowerCase();\n    const redo = key === 'y' || (key === 'z' && e.shiftKey);\n    if (key !== 'z' && !redo) return;\n    e.preventDefault();                               // not the undo of the browser as well\n    redo ? history.redo() : history.undo();\n  }\n  function replaceAll(from, to) {\n    history.close();\n    history.change(state.text.replaceAll(from, to), selection(), selection());\n    history.close();\n  }\n  return (\n    <section>\n      <label htmlFor=\"text\">Text</label>\n      <textarea id=\"text\" ref={field} value={state.text} onKeyDown={onKeyDown}\n        onSelect={() => { before.current = selection(); }}\n        onChange={e => history.change(e.target.value, before.current, selection())} />\n      <button onClick={history.undo} disabled={!state.canUndo}>Undo</button>\n      <button onClick={history.redo} disabled={!state.canRedo}>Redo</button>\n      <button onClick={() => replaceAll('sky', 'sea')}>Replace all “sky” by “sea”</button>\n    </section>\n  );\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['steps.toReversed().map(turn)', 'Within a group, take back from behind.'],
        ['future = []', 'A new change: redo is empty.'],
        ['onSelect', 'Remembers where the caret was **before** the change.'],
        ['stepBetween(…replaceAll…)', 'Many places become one large step. Simple, and right.']
      ] } }
    ],
    mistakes: [
      { wrong: 'A copy of the whole text for each letter.', right: 'Store the change, or share unchanged parts.' },
      { wrong: 'Redo remains after a new change.', right: 'Empty it. The steps fit another text.' },
      { wrong: 'Each letter is a step.', right: 'Groups: word, pause, change of direction, jump.' },
      { wrong: 'Taking back a group from the front.', right: 'From behind, otherwise the places are wrong.' },
      { wrong: 'After undo the caret is at the end.', right: 'Store the selection, set it in `useLayoutEffect`.' }
    ],
    say: [
      'I store changes and not copies: place, what went, what came. If I swap both texts, I have the step that takes it back.',
      'There are two stacks. Undo takes a group from the first one, carries it out turned round, and puts it on the second. A new change empties the second.',
      'I find the change by comparing old and new text from both sides. This also works for pasting and autocorrect.',
      'So that one press takes back a word, I collect steps in groups. Each group remembers the selection before and after, so that the caret ends up in the right place again.'
    ],
    follow: [
      ['How would you do it for a slider that sends 60 values a second?', 'One group from pressing to letting go. Only the value before and the value after count.'],
      ['What happens on undo if the change was already saved on the server?', 'Undo is a new change for the server. It is sent like any other. If it is refused, I show that.'],
      ['How do you test this?', 'With random changes: carry out 200, take all of them back, and the text must be the first one again. Then forward again. This finds almost every mistake in the places.'],
      ['Why not `document.execCommand("undo")`?', 'It is outdated and only knows the changes that the browser made itself.'],
      ['Snapshots or commands?', 'Snapshots are simple and good for states made of small objects. Commands store only the change, need the opposite for each step, and are needed for long texts and for several people.']
    ],
    quiz: [
      ['What does a step consist of?', 'Place, removed text, added text.'],
      ['How is a step taken back?', 'Swap removed and added, and carry it out.'],
      ['When is the redo stack emptied?', 'With each new change.'],
      ['In which order is a group taken back?', 'From behind.'],
      ['When does a new group begin?', 'New word, pause, change between typing and deleting, jump of the caret.'],
      ['What else does a group store?', 'The selection before and after.'],
      ['Undo, and then a new letter. What happens to redo?', 'It is emptied. The steps in it belonged to another text.']
    ],
    takeaways: [
      'Store what happened.',
      'Undo is a step turned round.',
      'A new change empties redo.',
      'One press, one word.',
      'The caret belongs to it.'
    ],
    figures: [
      {
        id: 'piles', viewBox: '0 0 360 170', title: 'Two piles',
        desc: 'Past and future stacks, undo moves to right turned, redo back, new change empties future.',
        caption: 'Undo and redo push groups back and forth. A new change goes to the left and empties the right.',
        svg: `${T(76, 14, 'past', 'd-dim d-small d-mid')}${T(284, 14, 'future', 'd-dim d-small d-mid')}${['+ word 3', '+ word 2', '+ word 1'].map((t, i) => B(16, 24 + i * 40, 120, 34, 'f-blue', t)).join('')}${B(224, 104, 120, 34, 'f-yellow', '+ word 4')}${A('M142 44 H218')}${T(180, 36, 'undo', 'd-dim d-small d-mid')}${A('M218 122 H142')}${T(180, 114, 'redo', 'd-dim d-small d-mid')}${T(180, 162, 'new change: future is emptied', 'd-dim d-small d-mid')}`
      },
      {
        id: 'diff', viewBox: '0 0 360 130', title: 'Compare from both sides',
        desc: 'Pen Book versus Pen Bag Book: same start Pen B, same end.',
        caption: 'What is equal in front and behind falls away. The middle is the change.',
        svg: `${T(8, 36, 'old', 'd-dim d-small')}${B(50, 14, 96, 36, 'f-grey', 'Pen')}${B(242, 14, 110, 36, 'f-grey', 'Book')}${L('M196 14 V50')}${T(8, 96, 'new', 'd-dim d-small')}${B(50, 74, 96, 36, 'f-grey', 'Pen')}${B(152, 74, 84, 36, 'f-green', 'Bag')}${B(242, 74, 110, 36, 'f-grey', 'Book')}${T(98, 126, 'equal', 'd-dim d-small d-mid')}${T(297, 126, 'equal', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'two', viewBox: '0 0 360 160', title: 'Undo, then something new',
        desc: 'A B C; undo C; undo B; type D: future emptied.',
        svg: frames([[['A', 'B', 'C'], [], 'A B C', 'Three changes, one after the other.'], [['A', 'B'], ['C'], 'A B', 'Undo: C moves to the right.'], [['A'], ['C', 'B'], 'A', 'Undo once more: B is on top. Redo would fetch B first, which is right.'], [['A', 'D'], [], 'A D', 'Now something new: D. The right pile is emptied, B and C are gone.']].map(([p, f, t, c]) => [c, `${T(70, 14, 'past', 'd-dim d-small d-mid')}${T(290, 14, 'future', 'd-dim d-small d-mid')}${p.map((x, i) => B(20, 114 - i * 40, 100, 34, x === 'D' ? 'f-green' : 'f-blue', x)).join('')}${f.map((x, i) => B(240, 114 - i * 40, 100, 34, 'f-yellow', x)).join('')}${T(180, 70, 'text', 'd-dim d-small d-mid')}${T(180, 92, t, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'See the stacks',
        intro: 'Type, take back, and type something new. The piles are shown below.',
        markup: `<div class="demo-stage"><label>Text <input type="text" class="us-i" autocomplete="off" spellcheck="false"></label><p>past: <b class="us-p"></b></p><p>future: <b class="us-f"></b></p></div><div class="demo-controls"><button type="button" class="us-u">Undo</button><button type="button" class="us-d">Redo</button><label><input type="checkbox" class="us-g" checked> group letters into words</label></div><p class="demo-readout us-r" aria-live="polite"></p>`,
        css: `.us-i{width:min(300px,90%)}`,
        js(root, G) {
          const $ = s => root.querySelector(s); let t = '', past = [], fut = [], last = null;
          const ap = (x, s) => x.slice(0, s.at) + s.add + x.slice(s.at + s.rem.length), tu = s => ({ at: s.at, rem: s.add, add: s.rem });
          const nm = g => '[' + g.map(s => s.add || '-' + s.rem).join('').replaceAll(' ', '␣') + ']';
          function show(m) { $('.us-i').value = t; G.put($('.us-p'), past.map(nm).join(' ') || 'empty'); G.put($('.us-f'), fut.map(nm).join(' ') || 'empty'); $('.us-u').disabled = !past.length; $('.us-d').disabled = !fut.length; G.put($('.us-r'), m); }
          $('.us-i').addEventListener('input', () => { const b = $('.us-i').value, a = t; let s = 0, e = 0; while (s < a.length && s < b.length && a[s] === b[s]) s++; while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++; const st = { at: s, rem: a.slice(s, a.length - e), add: b.slice(s, b.length - e) }; const j = $('.us-g').checked && last && Date.now() - last.t < 1000 && !!st.add === last.k && !(last.sp && st.add !== ' ') && past.length; j ? past.at(-1).push(st) : past.push([st]); last = { t: Date.now(), k: !!st.add, sp: st.add === ' ' }; const had = fut.length; fut = []; t = b; show(had ? 'A new change: future was emptied.' : 'at ' + st.at + ', went "' + st.rem + '", came "' + st.add + '"'); });
          const go = u => { const g = (u ? past : fut).pop(); if (!g) return; (u ? fut : past).push(g); last = null; t = (u ? g.toReversed().map(tu) : g).reduce(ap, t); show(u ? 'Undo: carried out turned round, from behind.' : 'Redo: carried out once more.'); };
          $('.us-u').addEventListener('click', () => go(true)); $('.us-d').addEventListener('click', () => go(false));
          $('.us-i').addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); go(!e.shiftKey); } }); show('Type something.');
        },
        read: 'Untick the grouping, type a word, and count how often you have to press Undo.'
      },
      {
        title: 'How much memory?',
        intro: 'A history of letters typed one after the other.',
        markup: `<div class="demo-controls"><label>Text <select class="um-t"><option value="2">2 KB (a letter)</option><option value="50">50 KB (a long article)</option><option value="500" selected>500 KB (a book)</option></select></label><label>Changes <input type="range" class="um-n" min="100" max="2000" step="100" value="1000"></label></div><div class="demo-stage"><p>Copies: <b class="um-a"></b></p><p>Steps: <b class="um-b"></b></p></div><p class="demo-readout um-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), f = kb => kb >= 1000 ? (kb / 1000).toFixed(kb < 10000 ? 1 : 0) + ' MB' : Math.round(kb) + ' KB';
          function draw() { const k = +$('.um-t').value, n = +$('.um-n').value; G.put($('.um-a'), f(k * n)); G.put($('.um-b'), f(n * .15)); G.put($('.um-r'), n + ' changes. ' + (k * n < 10000 ? 'Here copies are simple and harmless.' : k * n < 80000 ? 'Copies become noticeable.' : 'With copies the tab may crash.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Steps do not depend on the length of the text. About 150 bytes each were assumed here.'
      }
    ],
    prereqs: [['controlled-vs-uncontrolled', 'who owns the text: React or the field'], ['js-dom-events', 'events and how to stop them'], ['choosing-state-management', 'a store outside of React']],
    related: ['design-collaborative-editor', 'controlled-vs-uncontrolled', 'choosing-state-management', 'js-dom-events', 'kanban-board', 'design-spreadsheet'],
    staff: [
      'With several people: own piles, positions that move along.',
      'Undo what is in the document, not what is on the screen.',
      'Store the piles only together with the version of the text.',
      'For rich text, take a finished editor.'
    ],
    sources: [
      ['W3C: Input Events, the list of inputType values', 'https://www.w3.org/TR/input-events-1/'],
      ['MDN: beforeinput', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/beforeinput_event'],
      ['MDN: setSelectionRange', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/setSelectionRange'],
      ['MDN: isComposing', 'https://developer.mozilla.org/en-US/docs/Web/API/InputEvent/isComposing'],
      ['React: useLayoutEffect', 'https://react.dev/reference/react/useLayoutEffect'],
      ['Refactoring Guru: Command', 'https://refactoring.guru/design-patterns/command'],
      ['Yjs: Y.UndoManager', 'https://docs.yjs.dev/api/undo-manager']
    ],
    portal: {
      good: ['A step is `{ at, removed, added }`. Swap both texts and it is the step that takes it back. Undo moves a group from `past` to `future` and carries it out turned round and from behind. Every new change empties `future`.', 'Find the change by comparing old and new text from both ends, not from the key. Group by word, pause, typing or deleting, and jump of the caret. Store the selection before and after, and set it in `useLayoutEffect`.'],
      code: { lang: 'js', tags: ['command pattern', 'undo', 'stack', 'machine coding'], src: "const apply = (text, s) => text.slice(0, s.at) + s.added + text.slice(s.at + s.removed.length);\nconst turn = s => ({ at: s.at, removed: s.added, added: s.removed });\nlet text = '', past = [], future = [];              // each entry: a group of steps\n\nfunction change(steps) { past.push(steps); future = []; text = steps.reduce(apply, text); }\nfunction undo() {\n  const g = past.pop();\n  if (g) { future.push(g); text = g.toReversed().map(turn).reduce(apply, text); }\n}\nfunction redo() {\n  const g = future.pop();\n  if (g) { past.push(g); text = g.reduce(apply, text); }\n}" }
    }
  });
})();
