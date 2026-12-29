(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('kanban-board', {
    schema: 3,
    id: 'kanban-board',
    track: 'machine',
    order: 30,
    level: 'Hard',
    title: 'Custom Drag-and-Drop Kanban Board (pointer + keyboard)',
    concepts: ['react', 'drag and drop', 'pointer events', 'accessibility', 'state', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '90 min', needs: ['Move cards with pointer and keyboard', 'Clear place marker while dragging', 'Moves are saved, and undone on error', 'Screen readers hear each move'], hints: ['Describe a move as a small object: which card, to which column, after which card.', 'Write one pure function that takes the board and a move and returns a new board. Test it before you draw anything.', 'Let the keyboard and the pointer create the same object. Show the move at once, and take only this move back if saving fails.'] },
    goal: 'After this guide you can build a board on which cards are moved with mouse, finger and keyboard, and on which nothing gets lost if saving fails.',
    ask: ['Only between columns, or also within one?', 'Do several people work on the board at the same time?', 'Is it saved at once?', 'Must it work without dragging? (Yes.)'],
    plain: 'Three columns: "To do", "Doing", "Done". One drags a card from one to the other. It looks like a task about the mouse. But the difficult questions are others: how do you **describe** a move so that it is still right when a colleague has just moved something, too? How does somebody do it who cannot drag? And what happens if the second of three moves fails?',
    start: {
      know: 'You know lists in React, pointer events, and pure functions.',
      need: 'Begin with the data and not with the mouse. A **move** is a small object: which card, to where, behind which other one. Mouse, finger, keyboard and a menu all produce the same object. **One** function carries it out.'
    },
    words: [
      ['Move', 'Card, column, and the card it goes behind.'], ['Pure function', 'The same input, the same result, nothing else changes.'], ['Pointer events', 'One kind of event for mouse, finger and pen.'], ['setPointerCapture', 'All further events of this finger go to this element.'], ['Threshold', 'Only from 5 pixels on is it dragging and not a click.'], ['Place marker', 'A line that shows where it will land.'], ['Live region', 'Is read out when it changes.'], ['Optimistic', 'Show it before the server has answered.'], ['touch-action', 'Tells the browser whether a finger may scroll here.']
    ],
    big: [
      { figure: 'one' },
      { ordered: ['Describe the move.', 'With the keyboard.', 'Say what is happening.', 'With mouse and finger.', 'Without dragging.', 'Save, and take back only the failed one.'] }
    ],
    lesson: [
      {
        title: 'Describe the move',
        body: [
          'Columns are lists of ids. The cards themselves lie flat beside them.',
          { word: ['Move', 'How do you say where the card goes? "Position 2" sounds good. But if a colleague has inserted something further up in the meantime, position 2 is another place. So name the **neighbour**: "behind card B".'] },
          { word: ['Pure function', 'One function calculates the new board from the old one:'] },
          { play: { id: 'move', title: 'Try it: position or neighbour', js: "function move(columns, { card, to, after }) {\n  const next = {};\n  for (const [name, ids] of Object.entries(columns)) next[name] = ids.filter(id => id !== card);\n  const at = after === null ? 0 : next[to].indexOf(after) + 1 || next[to].length;     // gone? then at the end\n  next[to] = next[to].toSpliced(at, 0, card);\n  return next;\n}\nconst board = { todo: ['A', 'B', 'C'], doing: ['D', 'E'] };\nconsole.log(move(board, { card: 'A', to: 'doing', after: 'D' }));\n\n// a colleague has inserted X at the top in the meantime\nconst now = { ...board, doing: ['X', 'D', 'E'] };\nconsole.log('neighbour: ', move(now, { card: 'A', to: 'doing', after: 'D' }).doing);\nconsole.log('position 1:', now.doing.toSpliced(1, 0, 'A'));", task: 'Move B within `todo` to the very top. What does `after` have to be?' } },
          { think: { q: 'Why does the function first remove the card everywhere?', a: 'It can stand in any column. So one need not know where it was, and it can never be there twice.' } }
        ]
      },
      {
        title: 'Why "after card B" and not "place 2"?',
        body: [
          "In our move stands `after: 'B'`. Many would write `index: 2`. With one person it makes no difference. With two it does:",
          { play: { id: 'places', title: 'Try it: place or neighbour', task: 'Which result did Asha want? Now let Ravi delete B in place of adding X.', js: "const start = ['A', 'B', 'C', 'D'];\nconst insertAt = (list, card, index) => list.filter(c => c !== card).toSpliced(index, 0, card);\nconst insertAfter = (list, card, after) => {\n  const rest = list.filter(c => c !== card);\n  return rest.toSpliced(after === null ? 0 : rest.indexOf(after) + 1, 0, card);\n};\n// Asha pulls D behind B. She sees A B D C.\nconsole.log('Asha sees:          ', insertAfter(start, 'D', 'B').join(' '));\n// But a moment earlier Ravi has put X at the top. The server has X A B C D.\nconst server = ['X', ...start];\nconsole.log('with the place 2:   ', insertAt(server, 'D', 2).join(' '));\nconsole.log('with the neighbour: ', insertAfter(server, 'D', 'B').join(' '));" } },
          '"Behind B" is what the person meant. "Place 2" is only how it looked at that moment.',
          'How does a database store the order? If each card has a number 1, 2, 3, one must change all numbers behind it at each move. Better are keys with room between them:',
          { table: { title: 'Order in the database', head: ['Way', 'Moving one card between two others', 'Drawback'], rows: [
            ['whole numbers 1, 2, 3', 'change all cards behind it', 'many changes'],
            ['numbers in the middle: between 1 and 2 comes 1.5', 'change **one** card', 'after about 50 moves in the same place the digits run out'],
            ['texts in the middle: between `a` and `b` comes `an`', 'change **one** card', 'the texts slowly become longer']
          ] } },
          'The third way is called "fractional indexing". Figma and many board programs use it. In the interview it is enough to know the name and the idea.',
          { think: { q: 'What does the server do if the neighbour B does not exist any more?', a: 'It must have a rule, for example "at the end of the column". Then it sends the confirmed board, and everybody sees the same.' } }
        ]
      },
      {
        title: 'With the keyboard',
        body: [
          'Build this first. It is simpler than the mouse, and afterwards the difficult part is finished.',
          { table: { title: 'Keys on a card', head: ['Key', 'Effect'], rows: [
            ['Space', 'lift, and again: put down'],
            ['up, down', 'one place further within the column'],
            ['left, right', 'into the neighbouring column'],
            ['Escape', 'put back where it was']
          ] } },
          'While it is lifted, each arrow key already moves it for the eyes. It is saved only when it is put down.',
          { stepper: 'keys' },
          'One trap: if the card changes its column, React creates it there **anew**, because it has another parent. With this the focus is gone. So set it again after drawing.',
          { think: { q: 'What must happen if somebody lifts a card and then leaves with Tab?', a: 'Put it back, as with Escape. Otherwise a card remains "lifted" without anybody holding it.' } }
        ]
      },
      {
        title: 'Say what is happening',
        body: [
          { word: ['Live region', 'Who does not see the board must hear it. After each step one sentence:'] },
          { play: { id: 'say', title: 'Try it: the sentences', js: "const NAMES = { todo: 'To do', doing: 'Doing' };\nconst columns = { todo: ['B', 'C'], doing: ['D', 'A', 'E'] };\nfunction say(what, card) {\n  const [name, ids] = Object.entries(columns).find(([, ids]) => ids.includes(card));\n  const where = NAMES[name] + ', place ' + (ids.indexOf(card) + 1) + ' of ' + ids.length;\n  return { lift: 'Card ' + card + ' lifted. ' + where + '. Move with the arrow keys, Escape cancels.',\n    move: where + '.', drop: 'Card ' + card + ' put down. ' + where + '.' }[what];\n}\nfor (const what of ['lift', 'move', 'drop']) console.log(say(what, 'A'));", task: 'Why is the sentence for `move` so short?' } },
          'The help with the keys is given only when lifting. With every step it would be a nuisance.',
          { think: { q: 'Why "place 2 of 3" and not only "place 2"?', a: 'With this one knows whether there is something further down. The eyes see it at once, the ears do not.' } }
        ]
      },
      {
        title: 'With mouse and finger',
        body: [
          { word: ['Pointer events', 'HTML has drag and drop of its own (`draggable`), but it does not work with fingers. Pointer events are the same for all: `pointerdown`, `pointermove`, `pointerup`.'] },
          { word: ['setPointerCapture', 'So that no movement is lost if the mouse is quicker than the card.'] },
          { word: ['Threshold', 'A click always wobbles a little. Only from 5 pixels on does the dragging begin.'] },
          { word: ['Place marker', 'Then calculate where it would land: measure all cards **once** at the beginning, and compare with their middles:'] },
          { play: { id: 'target', title: 'Try it: where would it land?', js: "// measured once when lifting: middle of each card (without the dragged one)\nconst middles = [{ id: 'D', y: 60 }, { id: 'E', y: 120 }, { id: 'F', y: 180 }];\n\nfunction after(y) {\n  let behind = null;                                   // null: at the very top\n  for (const card of middles) if (y > card.y) behind = card.id;\n  return behind;\n}\nlet last, drawn = 0;\nfor (let y = 20; y <= 200; y += 2) {\n  const now = after(y);\n  if (now !== last) { drawn++; console.log('y =', y, '-> behind', now); last = now; }\n}\nconsole.log('90 movements,', drawn, 'drawings');", task: 'Why does one not measure anew with each movement?' } },
          'The card itself follows with `transform`, past React. React only draws when the marker jumps to another place.',
          { word: ['touch-action', 'On a phone, a finger normally scrolls. `touch-action: none` on a small **handle** of the card says: here one drags. The rest of the card still scrolls.'] },
          { think: { q: 'Why is the marker only a line and not a gap?', a: 'A gap would shift all the cards below, and the measured middles would be wrong.' } }
        ]
      },
      {
        title: 'From the finger to the place, step by step',
        body: [
          'Dragging consists of four short moments. Each has its own task:',
          { table: { title: 'Four moments', head: ['Moment', 'What happens', 'What not'], rows: [
            ['`pointerdown`', 'remember the card and the point', 'do not lift it yet: perhaps it is only a click'],
            ['first 5 to 10 pixels', 'now it is dragging: catch the pointer, measure **all** cards once', 'do not draw everything at each pixel'],
            ['`pointermove`', 'card follows with `transform`, look for the place among the measured numbers', 'do not measure again: this forces the browser to calculate the layout each time'],
            ['`pointerup`', 'make a `move` out of card, column and neighbour', 'do not change the page by hand']
          ] } },
          'Measure only once, because nothing moves while dragging. That is why the marker is a line and no gap. If the cards made room, all measured numbers would be wrong after each step.',
          'On a phone there is a problem: does the finger want to **scroll** or to **drag**? Both begin in the same way. The usual answer is a long press:',
          { play: { id: 'press', title: 'Try it: scroll or drag?', task: 'Make it 150 ms. Which mistake happens more often then?', js: "function decide(events, holdMs = 250, tolerance = 8) {\n  const down = events[0];\n  for (const e of events.slice(1)) {\n    const moved = Math.hypot(e.x - down.x, e.y - down.y);\n    const waited = e.t - down.t;\n    if (waited < holdMs && moved > tolerance) return 'scroll (moved too early)';\n    if (waited >= holdMs) return 'drag (held long enough)';\n  }\n  return 'tap';\n}\nconsole.log(decide([{ t: 0, x: 0, y: 0 }, { t: 60, x: 2, y: 30 }]));\nconsole.log(decide([{ t: 0, x: 0, y: 0 }, { t: 120, x: 1, y: 2 }, { t: 260, x: 2, y: 3 }]));\nconsole.log(decide([{ t: 0, x: 0, y: 0 }, { t: 90, x: 1, y: 1 }]));" } },
          'The other way is a small handle at each card, with `touch-action: none` only on this handle. Then there is no question: whoever pulls the handle wants to drag. The rest of the card scrolls.',
          'And if you pull a card to the lower edge, the column must scroll by itself. For this, a function runs with `requestAnimationFrame` as long as the pointer is near the edge. Afterwards the measured places must be moved by the scrolled pixels.',
          { think: { q: 'Why is there a threshold of some pixels also with the mouse?', a: 'A hand is never quite still. Without a threshold, each click would be a tiny dragging, and one could no longer open the card.' } }
        ]
      },
      {
        title: 'Without dragging',
        body: [
          'Some people can use a mouse or finger, but not hold and drag. The rules for accessibility (WCAG 2.5.7) demand: everything must also work with **single taps**. The keyboard does not count here, since a phone has none.',
          'The simplest solution: a list in each card, with all columns.',
          { code: { label: 'MoveTo.jsx', lang: 'jsx', src: "<label>\n  Move to{' '}\n  <select value={column} onChange={e => onMove({ card: id, to: e.target.value, after: null })}>\n    {Object.entries(NAMES).map(([key, name]) => <option key={key} value={key}>{name}</option>)}\n  </select>\n</label>" } },
          'It produces the same `move` object. So it is five lines and no new logic.',
          { demo: 0 },
          { think: { q: 'Many people will use the list although they could drag. Why?', a: 'On a phone with ten columns, or if the target is far down, choosing is simply quicker.' } }
        ]
      },
      {
        title: 'Save and take back',
        body: [
          { word: ['Optimistic', 'The board shows the move at once. The server hears of it afterwards. What if it refuses?'] },
          'Many remember the old board and put it back. With several quick moves this also takes back the later ones that had nothing to do with it.',
          'Better: keep the **confirmed** board, and next to it a list of moves that are on their way. What one sees is calculated:',
          { play: { id: 'open', title: 'Try it: only the failed one goes', js: "const move = (b, { card, to }) => Object.fromEntries(Object.entries(b)\n  .map(([k, ids]) => [k, k === to ? [...ids.filter(i => i !== card), card] : ids.filter(i => i !== card)]));\n\nlet confirmed = { todo: ['A', 'B', 'C'], done: [] };\nlet open = [{ card: 'A', to: 'done' }, { card: 'B', to: 'done' }, { card: 'C', to: 'done' }];\nconst shown = () => JSON.stringify(open.reduce(move, confirmed));\n\nconsole.log('at once:  ', shown());\nconfirmed = move(confirmed, open[0]); open = open.slice(1);        // A: saved\nconsole.log('A saved:  ', shown());\nopen = open.slice(1);                                                 // B: refused\nconsole.log('B refused:', shown());", task: 'With "put back the old board": what would happen to C, which was moved after B?' } },
          'Send the moves **one after the other**, in the order in which they were made. Otherwise the second one can overtake the first.',
          { demo: 1 },
          { think: { q: 'What does the person see if a move is refused?', a: 'The card goes back, and a sentence says why: "B could not be moved: no connection. Try again?" Going back silently is confusing.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A limit per column', body: [
        '"Doing: at most 3" belongs to Kanban. Show it ("4 of 3") rather than forbidding it silently. The announcement should say it as well.'
      ] },
      { title: 'Several people', body: [
        'If a colleague moves something, the server sends the new confirmed board. The own open moves are laid over it anew. This works because they name neighbours and not positions.'
      ] },
      { title: 'Making room softly', body: [
        'Remember the old places, let React draw, and move each card from the old place to the new one with a transform (FLIP). Switched off with `prefers-reduced-motion`.'
      ] },
      { title: 'A library?', body: [
        'dnd-kit or Pragmatic drag and drop do much of the mouse work. The move object, the announcements and the saving remain yours.'
      ] }
    ],
    walk: [
      'The store: confirmed board, open moves, one after the other:',
      { code: { label: 'board-store.js', lang: 'jsx', src: "export function move(columns, { card, to, after }) {\n  const next = {};\n  for (const [name, ids] of Object.entries(columns)) next[name] = ids.filter(id => id !== card);\n  const at = after === null ? 0 : next[to].indexOf(after) + 1 || next[to].length;\n  next[to] = next[to].toSpliced(at, 0, card);\n  return next;\n}\n\nexport function createBoard(columns, save) {\n  let confirmed = columns, open = [], snapshot = { columns, error: null }, sending = false;\n  const listeners = new Set();\n  function show(error = snapshot.error) {\n    snapshot = { columns: open.reduce(move, confirmed), error };\n    for (const tell of listeners) tell();\n  }\n  async function work() {\n    if (sending) return;\n    sending = true;\n    while (open.length > 0) {                          // one after the other\n      const first = open[0];\n      let error = snapshot.error;\n      try {\n        await save(first);\n        confirmed = move(confirmed, first);\n      } catch {\n        error = `Card ${first.card} could not be moved.`;\n      }\n      open = open.filter(m => m !== first);            // finished or refused: only this one goes\n      show(error);\n    }\n    sending = false;\n  }\n  return {\n    move(m) { open = [...open, m]; show(null); work(); },\n    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },\n    get: () => snapshot,\n  };\n}" } },
      'And the board. Keyboard, pointer and list all end in `store.move`:',
      { code: { label: 'Board.jsx', lang: 'jsx', src: "import { useEffect, useRef, useState, useSyncExternalStore } from 'react';\n\nconst find = (columns, card) => Object.keys(columns).find(name => columns[name].includes(card));\n\nexport function Board({ store, names, cards }) {\n  const { columns, error } = useSyncExternalStore(store.subscribe, store.get);\n  const [lifted, setLifted] = useState(null);             // keyboard: { card, to, after }\n  const [target, setTarget] = useState(null);             // pointer: the place marker\n  const [message, setMessage] = useState('');\n  const refocus = useRef(null), drag = useRef(null);\n  const shown = lifted ? move(columns, lifted) : columns;\n\n  useEffect(() => {                                        // in another column it is a new element\n    if (refocus.current) document.querySelector(`[data-card=\"${refocus.current}\"]`)?.focus();\n    refocus.current = null;\n  });\n  const where = (board, card) => {\n    const name = find(board, card);\n    return `${names[name]}, place ${board[name].indexOf(card) + 1} of ${board[name].length}.`;\n  };\n\n  function onKeyDown(event, card) {\n    if (event.target !== event.currentTarget) return;      // not in the list inside the card\n    const name = find(shown, card), ids = shown[name], i = ids.indexOf(card), order = Object.keys(shown);\n    if (event.key === ' ') {\n      event.preventDefault();\n      if (!lifted) {\n        setLifted({ card, to: name, after: ids[i - 1] ?? null });\n        setMessage(`${cards[card]} lifted. ${where(shown, card)} Move with the arrow keys, Escape cancels.`);\n      } else {\n        store.move(lifted); setLifted(null);\n        setMessage(`${cards[card]} put down. ${where(shown, card)}`);\n      }\n      refocus.current = card;\n      return;\n    }\n    if (!lifted) return;\n    if (event.key === 'Escape') { setLifted(null); setMessage('Cancelled.'); refocus.current = card; return; }\n    const step = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key];\n    if (!step) return;\n    event.preventDefault();\n    const to = order[order.indexOf(name) + step[0]];\n    if (!to) return;\n    const others = shown[to].filter(id => id !== card);\n    const at = Math.max(0, Math.min(others.length, i + step[1]));\n    const next = { card, to, after: others[at - 1] ?? null };\n    setLifted(next); setMessage(where(move(columns, next), card)); refocus.current = card;\n  }\n\n  function onPointerDown(event, card) {\n    event.currentTarget.setPointerCapture(event.pointerId);\n    const element = event.currentTarget.closest('[data-card]');\n    const places = [...document.querySelectorAll('[data-column]')].map(c => ({        // measure once\n      name: c.dataset.column, box: c.getBoundingClientRect(),\n      middles: [...c.querySelectorAll('[data-card]')].filter(e => e !== element)\n        .map(e => { const r = e.getBoundingClientRect(); return { id: e.dataset.card, y: r.top + r.height / 2 }; }),\n    }));\n    drag.current = { card, element, places, x: event.clientX, y: event.clientY, on: false, to: null };\n  }\n  function onPointerMove(event) {\n    const d = drag.current;\n    if (!d) return;\n    const dx = event.clientX - d.x, dy = event.clientY - d.y;\n    if (!d.on && Math.hypot(dx, dy) < 5) return;           // still a click\n    d.on = true;\n    d.element.style.transform = `translate(${dx}px, ${dy}px)`;                      // past React\n    const column = d.places.find(p => event.clientX >= p.box.left && event.clientX <= p.box.right);\n    const to = column && { card: d.card, to: column.name, after: column.middles.findLast(m => event.clientY > m.y)?.id ?? null };\n    if (to?.to !== d.to?.to || to?.after !== d.to?.after) { d.to = to; setTarget(to); }  // only if it changes\n  }\n  function endDrag(save) {\n    const d = drag.current;\n    if (!d) return;\n    drag.current = null;\n    d.element.style.transform = '';\n    setTarget(null);\n    if (save && d.on && d.to) store.move(d.to);\n  }\n\n  return (\n    <div className=\"board\">\n      <p role=\"status\" className=\"sr-only\">{message}</p>\n      {error && <p role=\"alert\">{error}</p>}\n      {Object.entries(shown).map(([name, ids]) => (\n        <section key={name} data-column={name} aria-label={names[name]}>\n          <h2>{names[name]} ({ids.length})</h2>\n          <ul>\n            {target?.to === name && target.after === null && <li className=\"line\" aria-hidden=\"true\" />}\n            {ids.map(id => (\n              <li key={id}>\n                <div data-card={id} tabIndex={0} role=\"group\" aria-roledescription=\"movable card\" aria-label={cards[id]}\n                  className={lifted?.card === id ? 'card lifted' : 'card'}\n                  onKeyDown={e => onKeyDown(e, id)} onBlur={() => { if (!refocus.current) setLifted(null); }}>\n                  <span className=\"handle\" aria-hidden=\"true\" style={{ touchAction: 'none' }}\n                    onPointerDown={e => onPointerDown(e, id)} onPointerMove={onPointerMove}\n                    onPointerUp={() => endDrag(true)} onPointerCancel={() => endDrag(false)}>⠿</span>\n                  {cards[id]}\n                  <select aria-label={`Move ${cards[id]} to`} value={name}\n                    onChange={e => store.move({ card: id, to: e.target.value, after: null })}>\n                    {Object.entries(names).map(([key, text]) => <option key={key} value={key}>{text}</option>)}\n                  </select>\n                </div>\n                {target?.to === name && target.after === id && <div className=\"line\" aria-hidden=\"true\" />}\n              </li>\n            ))}\n          </ul>\n        </section>\n      ))}\n    </div>\n  );\n}" } },
      { lines: { title: 'What to notice', lang: 'jsx', rows: [
        ['lifted ? move(columns, lifted) : columns', 'While lifted, one only sees the move. It is not in the store yet.'],
        ['refocus.current', 'After changing the column, the focus is set again.'],
        ['onPointerCancel', 'If the browser takes over the finger, nothing is saved.'],
        ['.line { position: absolute; … }', 'In the CSS: the marker takes up no room.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Sending the place as a number.', right: 'Name the neighbour.' },
      { wrong: 'Drawing with each `pointermove`.', right: 'Move the card with `transform`. Draw only if the place changes.' },
      { wrong: '"There is the keyboard, so nobody has to drag."', right: 'It must also work with single taps: a list.' },
      { wrong: 'Putting back the old board after an error.', right: 'Take out only the failed move.' },
      { wrong: 'Forgetting `touch-action`.', right: 'The browser scrolls and sends `pointercancel`.' }
    ],
    say: [
      'I begin with the data: columns are lists of ids, and a move has three facts, card, column, and the card behind which it goes. A neighbour and not a number, because numbers get out of date. One pure function calculates the new board.',
      'There are three ways in, and all give the same move: keyboard, pointer, and a list for everybody who cannot drag. For each step I announce column and place.',
      'With the pointer I measure once, move the card with `transform`, and draw only when the marker jumps.',
      'The moves are optimistic, and I send them one after the other. What one sees is the confirmed board plus the open moves. If one fails, only that one goes.'
    ],
    follow: [
      ['How do you test it?', '`move` and the store without a page, with invented saving that fails on purpose. The keyboard with Testing Library. The dragging in a real browser with Playwright, with mouse and touch.'],
      ['How do you drag several cards at once?', 'The move gets a list of cards. The marker shows "3 cards". The function removes all and inserts them together.'],
      ['Why not the drag and drop of HTML?', 'It does not work with fingers, the preview can hardly be designed, and one has little influence on it. For files from the desktop it is the right one.'],
      ['What if the board is wider than the window?', 'Scroll the area slowly when the pointer is near the edge, with `requestAnimationFrame`. Then the measured places have to be corrected by the scrolled distance.'],
      ['Why do you send the neighbour and not the place?', 'The place is only right for the board that I see. If somebody has changed it in the meantime, "after B" still says what was meant.'],
      ['How does the phone know whether I scroll or drag?', 'By a long press of about 250 milliseconds, or by a handle with `touch-action: none`.']
    ],
    quiz: [
      ['What does a move consist of?', 'Card, column, and the card behind which it goes.'],
      ['Why not a position number?', 'It is wrong as soon as somebody else changes the list.'],
      ['Why is the focus gone after changing the column?', 'React creates the card anew there.'],
      ['When does React draw while dragging?', 'Only when the target place changes.'],
      ['Why a list "Move to"?', 'So it works with single taps, without dragging.'],
      ['What does one see on the board?', 'The confirmed board plus the open moves.'],
      ['How often are the cards measured during one dragging?', 'Once, at the beginning. While dragging nothing moves, so the numbers stay right.']
    ],
    takeaways: [
      'First the move, then the mouse.',
      'Neighbour instead of number.',
      'Three ways in, one function.',
      'Measure once, draw seldom.',
      'Take back only what failed.'
    ],
    figures: [
      {
        id: 'one', viewBox: '0 0 360 180', title: 'Three ways in, one move',
        desc: 'Keyboard, pointer, list produce move object; pure function; board; server.',
        caption: 'Whoever adds a fourth way only has to produce the same object.',
        svg: `${B(4, 10, 90, 38, 'f-blue', 'keyboard')}${B(4, 66, 90, 38, 'f-blue', 'pointer')}${B(4, 122, 90, 38, 'f-blue', 'list')}${A('M94 29 L122 68')}${A('M94 85 H120')}${A('M94 141 L122 102')}${B(126, 56, 110, 58, 'f-yellow', 'move', 'card, to, after')}${A('M236 74 L262 46')}${A('M236 96 L262 126')}${B(266, 16, 88, 46, 'f-green', 'board', 'at once')}${B(266, 110, 88, 46, 'f-grey', 'server', 'in order')}`
      }
    ],
    steppers: [
      {
        id: 'keys', viewBox: '0 0 360 170', title: 'Space, right, down, Space',
        desc: 'A in todo; lifted; right into doing on top; down behind D; put down.',
        svg: frames([[['A', 'B'], ['D', 'E'], 0, 'Card A has the focus.'], [['A', 'B'], ['D', 'E'], 1, 'Space: lifted. "To do, place 1 of 2."'], [['B'], ['A', 'D', 'E'], 1, 'Right: into the next column. "Doing, place 1 of 3."'], [['B'], ['D', 'A', 'E'], 1, 'Down: one place further. "Doing, place 2 of 3."'], [['B'], ['D', 'A', 'E'], 0, 'Space: put down. Only now is it saved.']].map(([l, r, up, t]) => [t, `<rect class="f-grey" x="10" y="6" width="160" height="158" rx="8"/><rect class="f-grey" x="190" y="6" width="160" height="158" rx="8"/>${[[l, 22], [r, 202]].map(([c, x]) => c.map((n, i) => B(x, 18 + i * 48, 136, 40, n === 'A' ? (up ? 'f-yellow d-dash' : 'f-blue') : 'f-grey', n)).join('')).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'A small board',
        intro: 'Choose a card, then a place. No dragging necessary.',
        markup: `<div class="demo-stage"><div class="kb-b"></div></div><p class="demo-readout kb-r" aria-live="polite"></p>`,
        css: `.kb-b{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.kb-b section{border:1px solid var(--line);border-radius:6px;padding:6px;min-height:150px;display:grid;gap:6px;align-content:start}.kb-b h4{margin:0}.kb-b .on{outline:3px solid var(--accent)}`,
        js(root, G) {
          const $ = s => root.querySelector(s), N = { todo: 'To do', doing: 'Doing', done: 'Done' }; let c = { todo: ['Pen', 'Bag', 'Book'], doing: ['Lamp'], done: [] }, on = null;
          const move = (to, after) => { const n = {}; for (const k in c) n[k] = c[k].filter(x => x !== on); const at = after === null ? 0 : n[to].indexOf(after) + 1; n[to].splice(at, 0, on); c = n; const t = on + ': ' + N[to] + ', place ' + (at + 1) + ' of ' + n[to].length + '. Sent: { card: ' + on + ', to: ' + to + ', after: ' + (after ?? 'null') + ' }'; on = null; draw(t); };
          function btn(t, f, l) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (l) b.setAttribute('aria-label', l); b.addEventListener('click', f); return b; }
          function draw(t) { $('.kb-b').replaceChildren(...Object.keys(c).map(k => { const s = document.createElement('section'), h = document.createElement('h4'); h.textContent = N[k]; s.append(h); if (on) s.append(btn('↳ here', () => move(k, null), 'Put at the top of ' + N[k])); for (const x of c[k]) { const b = btn(x, () => { on = on === x ? null : x; draw(on ? x + ' chosen. Where to?' : 'Put back.'); }); if (x === on) b.className = 'on'; b.setAttribute('aria-pressed', x === on); s.append(b); if (on && x !== on) s.append(btn('↳ here', () => move(k, x), 'Put behind ' + x)); } return s; })); G.put($('.kb-r'), t); }
          draw('Choose a card.');
        },
        read: 'Below you see the move as it is sent: with a neighbour, not with a number.'
      },
      {
        title: 'The second move fails',
        intro: 'A, B and C are moved to "Done" quickly one after the other. The server refuses B.',
        markup: `<div class="demo-controls"><label>After the error <select class="sf-m"><option value="0">put back the old board</option><option value="1">take out only the failed move</option></select></label><button type="button" class="sf-g">Play</button></div><div class="demo-stage"><p>To do: <b class="sf-a"></b></p><p>Done: <b class="sf-b"></b></p></div><p class="demo-readout sf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let run = 0; const show = (d, t) => { const L = ['A', 'B', 'C']; G.put($('.sf-a'), L.filter(x => !d.includes(x)).join(', ') || 'empty'); G.put($('.sf-b'), d.join(', ') || 'empty'); G.put($('.sf-r'), t); };
          $('.sf-g').addEventListener('click', () => { const me = ++run, only = $('.sf-m').value === '1'; const S = [[['A', 'B', 'C'], 'All three are shown as done at once.'], [['A', 'B', 'C'], 'Server: A is saved.'], only ? [['A', 'C'], 'Server: B refused. Only B goes back.'] : [['A'], 'Server: B refused. The board from before B is put back, and C has gone as well!'], only ? [['A', 'C'], 'Server: C is saved. Screen and server agree.'] : [['A'], 'Server: C is saved. But the screen says otherwise.']]; S.forEach((s, i) => setTimeout(() => { if (me === run && root.isConnected) show(...s); }, i * 1200)); });
          const r = () => { run++; show([], 'Press Play.'); }; $('.sf-m').addEventListener('change', r); r();
        },
        read: 'In the first way, screen and server say different things at the end. Nobody notices until the next reload.'
      }
    ],
    prereqs: [['js-dom-events', 'pointer events and how they travel'], ['choosing-state-management', 'a store outside of React'], ['keyboard-navigation-focus', 'where the focus goes and why']],
    related: ['js-dom-events', 'keyboard-navigation-focus', 'choosing-state-management', 'optimistic-add-to-cart-server-actions', 'nested-comments', 'form-builder'],
    staff: [
      'Order as text values between two neighbours, set by the server.',
      'Moves by others go into the confirmed state.',
      'Scroll at the edge in `requestAnimationFrame`.',
      'Name the point from which you would take a library.'
    ],
    sources: [
      ['MDN: Pointer events', 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events'],
      ['MDN: setPointerCapture', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture'],
      ['MDN: touch-action', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action'],
      ['W3C: Understanding 2.5.7 Dragging Movements', 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html'],
      ['MDN: moveBefore', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore'],
      ['React: useOptimistic', 'https://react.dev/reference/react/useOptimistic'],
      ['Figma: Realtime Editing of Ordered Sequences', 'https://www.figma.com/blog/realtime-editing-of-ordered-sequences/']
    ],
    portal: {
      good: ['Columns are lists of ids. A move is `{ card, to, after }` with a neighbour instead of a number, carried out by one pure function. Keyboard, pointer and a "Move to" list all produce the same move. WCAG 2.5.7 demands a way with single taps, the keyboard alone is not enough.', 'What one sees is the confirmed board plus the open moves, sent in order. An error removes one move and never puts back an old board. Measure once, move the card with `transform`, draw only if the target changes, and set the focus again after changing the column.'],
      code: { lang: 'js', tags: ['drag and drop', 'pure function', 'optimistic', 'machine coding'], src: "function move(columns, { card, to, after }) {\n  const next = {};\n  for (const [name, ids] of Object.entries(columns)) next[name] = ids.filter(id => id !== card);\n  const at = after === null ? 0 : next[to].indexOf(after) + 1 || next[to].length;\n  next[to] = next[to].toSpliced(at, 0, card);\n  return next;\n}\nconst shown = open.reduce(move, confirmed);          // confirmed, plus the moves on their way\n// one is refused: open = open.filter(m => m !== failed)" }
    }
  });
})();
