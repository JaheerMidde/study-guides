(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: three columns of cards, then what is said and a note. A card is [name, colour].
  const fr = (cols, said, note, k = 'd-dim') => `${cols.map((c, i) => `${T(14 + i * 144 + 64, 22, ['Waiting', 'On the bench', 'Ready'][i], 'd-bold d-small d-mid')}${B(14 + i * 144, 32, 128, 128, 'f-none')}${c.map(([n, f], j) => B(22 + i * 144, 40 + j * 38, 112, 30, f, [n, R])).join('')}`).join('')}${T(580, 50, 'what is heard', S + ' d-mid')}${B(456, 60, 250, 40, 'f-grey', [said, R])}${T(580, 136, note, k + ' d-small d-mid')}`;
  const g = 'f-grey', y = 'f-yellow', b = 'f-blue', n = 'f-green';

  registerGuide('kanban-board', {
    schema: 2,
    id: 'kanban-board', track: 'machine', order: 30, level: 'Hard',
    title: 'Custom Drag-and-Drop Kanban Board (pointer + keyboard)',
    concepts: ['react', 'drag and drop', 'pointer events', 'accessibility', 'state', 'machine coding'],
    build: {
      time: '90 min',
      needs: [
        'Move cards with pointer and keyboard',
        'Clear place marker while dragging',
        'Moves are saved, and undone on error',
        'Screen readers hear each move'
      ]
    },
    verified: '2026-12-25',
    goal: 'Fintan repairs musical instruments and keeps his jobs on a board: waiting, on the bench, ready. He drags the tuba to "Ready", then the harp to the bench. The first move could not be saved. The page puts back the old picture, and the harp jumps back as well, although nothing was wrong with it. By the end of this guide you will be able to build a board without a library, with mouse, finger and keyboard, where each move is saved by itself and only the failed one is taken back.',
    question: ['Build a Kanban board without a library for dragging. Cards move within a column and between columns, with the pointer and with the keyboard. Each move is saved and is undone if saving fails.'],
    ask: [
      'How do you **describe** a move so that it is still right when others work on the board as well?',
      'Why pointer events and not the drag and drop of HTML?',
      'How does somebody move a card **without** dragging?',
      'Two quick moves, and the first cannot be saved. What does the board show?'
    ],
    plain: 'Cards in columns are pushed around, by hand or by keyboard. How do you find the right place, tell everybody about it, and keep order when saving fails?',
    expects: [
      'That columns are lists of ids, and one **pure** function makes each move.',
      'That a move names the **neighbour**, not a number.',
      'That you measure once when the drag begins, and draw only when the place changes.',
      'That there is a way **without dragging**, and that the focus travels with the card.',
      'That a failed move is taken out alone, without the ones after it.'
    ],
    words: [
      ['Board', 'Columns with cards in a fixed order.'],
      ['Move', 'Three facts: which card, which column, behind which other card.'],
      ['Pure function', 'The same input gives the same output, and nothing else is changed.'],
      ['Pointer events', 'One kind of event for mouse, finger and pen.'],
      ['`setPointerCapture`', 'From now on, all events of this pointer go to this element.'],
      ['Threshold', 'A few pixels that have to be crossed before a click becomes a drag.'],
      ['Layout', 'Where the columns and cards are on the screen.'],
      ['Place marker', 'The line that shows where the card would land.'],
      ['Lifted', 'A card that was picked up with the keyboard and is not put down yet.'],
      ['Live region', 'Text that a screen reader reads out when it changes.'],
      ['Optimistic', 'Show the move at once, save it afterwards.'],
      ['Open move', 'Shown already, but not confirmed by the server.'],
      ['`touch-action`', 'CSS that says which gestures the browser may keep for itself.'],
      ['`<optgroup>`', 'A heading inside a list of options.']
    ],
    prereqs: [['js-dom-events', 'pointer events and how they travel'], ['choosing-state-management', 'a store outside of React'], ['keyboard-navigation-focus', 'where the focus goes and why']],
    analogy: {
      title: 'the hooks in the workshop',
      paras: [
        'In Fintan\'s workshop, the job cards hang on hooks. When he tells Seren where a card belongs, he does not say "on hook 4". While he is speaking, somebody may have hung up another one, and then hook 4 is another place. He says "**behind the fiddle**". That is right, however many cards have been added at the front.',
        'If one card falls down because its hook was loose, he picks up that one. He does not take down all cards and hang them up as they were an hour ago. Otherwise everything that was done in the meantime would be lost.'
      ]
    },
    figures: [
      {
        id: 'after', viewBox: '0 0 720 222', title: 'A number, or a neighbour',
        desc: 'Fintan sees fiddle and banjo and wants the harp between them. Meanwhile Seren has put the zither at the top. With place 1, the harp lands between zither and fiddle. With "behind the fiddle", it lands between fiddle and banjo, as meant.',
        caption: 'Both messages were right when they were sent. Only one is **still** right when it arrives.',
        svg: `${T(90, 24, 'Fintan sees', 'd-bold d-small d-mid')}${B(14, 36, 152, 32, g, ['fiddle', R])}${B(14, 74, 152, 32, 'f-none', ['harp here', S])}${B(14, 112, 152, 32, g, ['banjo', R])}
          ${T(270, 24, 'on the server', 'd-bold d-small d-mid')}${B(194, 36, 152, 32, 'f-orange', ['zither, new', R])}${B(194, 74, 152, 32, g, ['fiddle', R])}${B(194, 112, 152, 32, g, ['banjo', R])}
          ${T(450, 24, 'at place 1', 'd-bold d-small d-mid')}${['zither', 'harp', 'fiddle', 'banjo'].map((t, i) => B(374, 36 + i * 38, 152, 32, t === 'harp' ? 'f-red' : g, [t, R])).join('')}
          ${T(630, 24, 'behind the fiddle', 'd-bold d-small d-mid')}${['zither', 'fiddle', 'harp', 'banjo'].map((t, i) => B(554, 36 + i * 38, 152, 32, t === 'harp' ? n : g, [t, R])).join('')}${T(450, 208, 'one too early', 'd-bad d-small d-mid')}${T(630, 208, 'as he meant it', 'd-good d-small d-mid')}`
      },
      {
        id: 'ways', viewBox: '0 0 720 192', title: 'Three ways in, one move',
        desc: 'Pointer, keyboard and the list of places all end in the same object: card, to, after. This goes to board.move, which shows it at once and saves it.',
        caption: 'Whoever writes the moving **three times** has three slightly different boards.',
        svg: `${[['drag with the pointer', 14], ['lift with Space, then arrows', 70], ['choose from a list', 126]].map(([t, yy]) => `${B(14, yy, 218, 44, b, [t, R])}${A(`M232 ${yy + 22} L290 ${yy === 14 ? 78 : yy === 70 ? 92 : 106}`)}`).join('')}${B(294, 58, 178, 68, y, ['one move', 'd-bold d-small'], ['{ card, to, after }', M])}${A('M472 92 H514')}${B(518, 58, 188, 68, n, ['board.move()', 'd-mono d-small d-bold'], ['show at once, then save', S])}`
      },
      {
        id: 'hit', viewBox: '0 0 720 210', title: 'Which place belongs to the pointer?',
        desc: 'First the column whose left and right edge enclose the pointer. Then all cards whose middle lies above the pointer. The last of them is the neighbour. The pointer lies below the middle of fiddle and above the middle of banjo, so: behind the fiddle.',
        caption: 'Two questions: **which column**, and which is the last card whose middle lies above the pointer?',
        svg: `${B(14, 34, 200, 160, 'f-none')}${B(254, 34, 200, 160, 'f-none')}${T(114, 24, 'Waiting', 'd-bold d-small d-mid')}${T(354, 24, 'On the bench', 'd-bold d-small d-mid')}${B(24, 46, 180, 44, g, ['harp', R])}${B(264, 46, 180, 44, g, ['fiddle', R])}${B(264, 112, 180, 44, g, ['banjo', R])}<rect class="f-yellow" x="258" y="98" width="192" height="6" rx="3"/>${L('M464 68 H496', 'd-line d-dash')}${L('M464 134 H496', 'd-line d-dash')}${T(502, 72, 'middle of fiddle: above', S)}${T(502, 138, 'middle of banjo: below', S)}<circle class="f-yellow" cx="400" cy="101" r="8"/>${T(502, 105, 'pointer: behind the fiddle', 'd-bold d-small')}`
      },
      {
        id: 'draws', viewBox: '0 0 720 164', title: 'What happens in one hundred movements',
        desc: 'The naive way: for each movement measure all cards and draw the board: 100 times. Ours: measure once at the beginning, change the transform of one card 100 times, and draw the board 3 times, whenever the place changed.',
        caption: 'Counted in the test: 100 movements across two columns, **3** drawings of the board.',
        svg: `${['', 'measure', 'move the card', 'draw the board'].map((t, i) => T([0, 300, 460, 624][i], 24, t, 'd-bold d-small d-mid')).join('')}${[['state for each movement', ['100', '100', '100'], 'f-red'], ['ours', ['1', '100', '3'], n]].map(([t, v, f], i) => `${T(14, 66 + i * 54, t, R)}${v.map((c, j) => B([230, 390, 554][j], 42 + i * 54, 140, 40, c === '100' && j !== 1 ? f : i ? n : g, [c, 'd-bold'])).join('')}`).join('')}${T(460, 152, 'the middle one is cheap: only transform', S + ' d-mid')}`
      },
      {
        id: 'open', viewBox: '0 0 720 224', title: 'The first move fails, the second one stays',
        desc: 'Saved is the state of the server. On top lie two open moves: tuba to Ready, harp to the bench. The board shows saved plus both. When the first fails, it is taken out of the list. The board shows saved plus the second one. The usual way, putting back a copy of the old board, loses both.',
        caption: 'What one sees is calculated: **saved, plus the open moves**. A failure takes one line out of the list.',
        svg: `${B(14, 34, 190, 44, g, ['saved', 'd-bold d-small'])}${T(109, 100, '+', 'd-bold d-mid')}${B(14, 112, 190, 38, 'f-red', ['tuba to Ready', R])}${B(14, 158, 190, 38, 'f-yellow', ['harp to the bench', R])}${A('M204 115 H262')}${T(233, 104, '500', 'd-bad d-small d-mid')}${B(266, 34, 190, 44, g, ['saved', 'd-bold d-small'])}${T(361, 100, '+', 'd-bold d-mid')}${B(266, 158, 190, 38, 'f-yellow', ['harp to the bench', R])}${B(266, 112, 190, 38, 'f-none', ['taken out', S])}${A('M456 56 H514', '-good')}${B(518, 34, 188, 62, n, ['our board', 'd-bold d-small'], ['tuba back, harp stays', S])}${B(518, 134, 188, 62, 'f-red', ['a copy put back', 'd-bold d-small'], ['harp lost as well', S])}${T(612, 124, 'the usual way', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'journey', viewBox: '0 0 720 174', title: 'The harp goes to the bench, by keyboard',
      desc: 'Seven frames with three columns. 1: tuba, harp, zither waiting, fiddle on the bench. 2: Space lifts the harp. 3: Arrow right, it is on the bench, place 2. 4: Arrow up, place 1. 5: Space, it is put down and shown at once. 6: the server refuses. 7: the harp is back, the focus too.',
      svg: `<g class="step-frame" data-caption="Step 1: three jobs are waiting, the fiddle lies on the bench. The focus is on the harp.">${fr([[['tuba', g], ['harp', b], ['zither', g]], [['fiddle', g]], []], 'Harp, button, not pressed', 'blue: the focus')}</g>
        <g class="step-frame" data-caption="Step 2: Space. The harp is lifted. The person hears where it is and which keys apply now.">${fr([[['tuba', g], ['harp', y], ['zither', g]], [['fiddle', g]], []], 'Lifted. Waiting, place 2 of 3', 'yellow: lifted, nothing saved')}</g>
        <g class="step-frame" data-caption="Step 3: Arrow right. The harp appears in the other column. For the browser it is a new element, so we have to put the focus on it again. Otherwise the next key goes nowhere.">${fr([[['tuba', g], ['zither', g]], [['fiddle', g], ['harp', y]], []], 'On the bench, place 2 of 2', 'the focus comes along', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: Arrow up. It is before the fiddle now. Still nothing has been sent.">${fr([[['tuba', g], ['zither', g]], [['harp', y], ['fiddle', g]], []], 'On the bench, place 1 of 2', 'Escape would take it all back')}</g>
        <g class="step-frame" data-caption="Step 5: Space again. Now, and only now, one single move goes to the server: harp, bench, at the top. The board shows it already.">${fr([[['tuba', g], ['zither', g]], [['harp', n], ['fiddle', g]], []], 'Harp is now On the bench ...', 'one move, not three')}</g>
        <g class="step-frame" data-caption="Step 6: the server answers with 500. The open move is taken out of the list, and the board is calculated anew.">${fr([[['tuba', g], ['harp', 'f-red'], ['zither', g]], [['fiddle', g]], []], 'Harp could not be moved.', 'it says so, and where it is', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: the harp is behind the tuba again, the focus is on it. Space, and she can try once more.">${fr([[['tuba', g], ['harp', b], ['zither', g]], [['fiddle', g]], []], 'Waiting, place 2 of 3', 'all others are untouched', 'd-good')}</g>`
    }],
    bigPicture: [
      'One sees the dragging, and so one begins with it. That is the wrong end. A board is first of all **data**: columns, which are lists of ids. A move is a small object with three facts, and one function calculates the new board from the old one. With that, the hardest questions are answered, and it can be tested without a browser.',
      { figure: 'ways' },
      'Then come the ways in. Mouse and finger drag, the keyboard lifts, and a simple list works for everybody else. All three end in the same object. And at the very end stands the saving, which never says "put back the old picture", but always "take out this one move".'
    ],
    stepsIntro: ['Fintan has a workshop for musical instruments with three columns: Waiting, On the bench, Ready. Seren helps out and works on the same board. A plan for 90 minutes: data and moves with tests (15), drawing (10), keyboard (20), pointer (25), list of places (10), saving and failures (10). All tests ran in jsdom with React 19.3.1. There is no layout there, so the positions in the pointer test were given by hand.'],
    steps: [
      {
        title: 'describe the move, not the result',
        body: [
          { figure: 'after' },
          '`{ card: \'harp\', to: \'bench\', after: \'fiddle\' }`. If `after` is `null`, the card goes to the top. This solves a typical mistake at the same time: when a card moves **down** within its own column, all numbers behind it shift by one. With a neighbour, this cannot happen.',
          'If the neighbour itself was moved away in the meantime, the card goes to the end of the column. This is not perfect, but it is a rule one can say out loud.',
          'Columns that are not affected remain the same list. This lets React, or you with `memo`, skip them.'
        ]
      },
      {
        title: 'lift with the keyboard',
        body: [
          'Space lifts, the arrows move, Space puts down, Escape takes back. During this, `held` contains a move that has not been carried out, and the board shows `move(columns, held)`. So nothing has to be undone for Escape. One simply forgets `held`.',
          'Now the detail nearly everybody misses. If a card changes its column, it gets another parent. React then creates a **new** element, and the old one takes the focus to its grave. In the test with a simple version, the focus was on `<body>` after the first arrow to the right. The next arrow scrolls the page.',
          'So after drawing, a `useLayoutEffect` puts the focus on the card again, if it was us who moved it.',
          { stepper: 'journey' }
        ]
      },
      {
        title: 'say what is happening',
        body: [
          'Whoever cannot see the board needs a sentence for each step: "On the bench, place 2 of 2". Column, place, number of places, in this order. No more, because the next key is already on its way.',
          'The help stands at the card only as "Press Space to lift it". The rest is said when it has been lifted. If the whole instruction stood at each card, one would have to hear it forty times.'
        ]
      },
      {
        title: 'drag with pointer events',
        body: [
          'HTML has drag and drop of its own, with `draggable`. It is good for files and for dragging between windows. For a board, it is awkward: on phones it works only partly or after a long press, the picture under the pointer can hardly be styled, and for the keyboard there is nothing.',
          'Pointer events are the same for mouse, finger and pen. On `pointerdown`, we remember the place. Only after **five pixels** does it become a drag, otherwise each click with an unsteady hand moves something. `setPointerCapture` makes sure that the events keep coming when the pointer leaves the card, or even the window.',
          { callout: { kind: 'warn', paras: ['On a phone, the handle needs `touch-action: none`. Without it, the browser takes the finger for scrolling after a few pixels and sends `pointercancel`. Put it only on the handle. If it stood on the whole card, one could no longer scroll the column.'] } }
        ]
      },
      {
        title: 'measure once, draw rarely',
        body: [
          { figure: 'hit' },
          'When the drag begins, all columns and cards are measured once. After that, finding the place is plain arithmetic, in a function `placeAt` that needs no browser. If the column is scrolled during the drag, one has to measure again.',
          { figure: 'draws' },
          'The card follows the pointer through `style.transform`, directly and without React. The board is only drawn when the place changes. The marker is a line on the neighbour, not a new element in the list. Otherwise everything would move below the pointer, and the measured places would be wrong.'
        ]
      },
      {
        title: 'offer a way without dragging',
        body: [
          'The keyboard is not enough. Somebody with a tremor uses a mouse or a finger and cannot hold and pull at the same time. The rule 2.5.7 of WCAG 2.2, level AA, demands a way with **single** clicks or taps, and says expressly that a keyboard alone does not count.',
          'So each card has a small button "Move Harp to...". It opens a dialog with one `<select>` that contains every place on the board, with the columns as headings: "at the top", "below Fiddle". This is only thirty lines. It works with a finger, with a keyboard and with voice control, and it is often the fastest way if the board is wide.'
        ]
      },
      {
        title: 'save, and take back only what failed',
        body: [
          { figure: 'open' },
          'The usual solution remembers the board before the move and puts it back in case of an error. With two quick moves, this destroys the second one. We tried it out: the tuba failed, and the harp was back in "Waiting" too, although the server had saved it.',
          'So we keep two things: what the server has **confirmed**, and a list of open moves. What is shown is `open.reduce(move, saved)`. If a move is confirmed, it goes into `saved`. If it fails, it is taken out, and everything after it is calculated again on top of it.',
          'The moves are sent one after the other. If they went out at the same time, the second could arrive first, and then "behind the harp" would mean something else.'
        ]
      }
    ],
    stepsAfter: [
      'What do you leave out if the time gets short? Build in the order of the steps: data, keyboard, list of places, then the pointer. After forty minutes you have a board that everybody can use and that is saved properly, only without dragging. Whoever begins with dragging often has a card after forty minutes that follows the mouse, and nothing else.',
      'And say when you would take a library. For real products nearly always: scrolling at the edge, several cards at once, nested lists. Libraries such as dnd-kit or Pragmatic drag and drop bring that along. The data, the moves with a neighbour and the saving remain yours in any case.'
    ],
    staffIntro: 'A staff-level answer adds four points: the order on the server, several people, large boards, and scrolling at the edge.',
    staffPoints: [
      { title: 'How the server stores the order', body: [
        'A column `position` with 1, 2, 3 means that each move rewrites all the following rows. Better is a value that leaves room: the new card gets one **between** its two neighbours. With decimal numbers this ends after about fifty halvings at the same spot. So one uses texts that sort alphabetically, "a", "aM", "b", known as fractional indexing. Between two of them there is always another one.',
        'The server calculates this value from `after`, not the browser. Otherwise two browsers choose the same one.'
      ] },
      { title: 'Two people, one board', body: [
        'Changes by Seren arrive through a live connection as moves and go into `saved`. The open moves of Fintan lie on top, as always. So nothing jumps back and forth.',
        { callout: { kind: 'staff', paras: ['Somebody else moves the very card that I am dragging. What now? Do not take it out of my hand. When I put it down, my move is the last one and wins. Show briefly that Seren had moved it as well. For a board, "the last one wins" is right. For the text of a card, it is not.'] } }
      ] },
      { title: 'Large boards', body: [
        'With 2,000 cards, one draws only the visible ones. But then the measured layout knows only these. During a drag to the edge, the column scrolls, new cards appear, and one has to measure again. Do this at most once per picture, in `requestAnimationFrame`.',
        'Ask first whether 300 cards in "Ready" are of any use to anybody. Mostly the last twenty and a link to the rest are better for everybody.'
      ] },
      { title: 'Scrolling at the edge', body: [
        'If the pointer is less than about 40 pixels from the edge, the column scrolls, faster the closer it is. It has to go on while the pointer rests, so a loop in `requestAnimationFrame` and not in `pointermove`. A dragged card inside a scrolling column gets cut off at its border. So a copy of it is needed that lies above everything, for example as a `popover`.'
      ] }
    ],
    walks: [
      { label: 'moves.js: the board as data', lang: 'js',
        code: `// moves.js: columns are lists of ids, and a move says "behind which card"
export const where = (columns, card) => {
  for (const [to, ids] of Object.entries(columns)) if (ids.includes(card)) return { to, at: ids.indexOf(card) };
};

export function move(columns, { card, to, after }) {
  const next = {};
  for (const [name, ids] of Object.entries(columns)) next[name] = ids.includes(card) ? ids.filter(id => id !== card) : ids;
  const at = after === null ? 0 : next[to].indexOf(after) + 1 || next[to].length;     // neighbour gone? To the end
  next[to] = next[to].toSpliced(at, 0, card);
  return next;
}

// the place "number \`at\` in column \`to\`", said in terms of the neighbour above
export const place = (columns, card, to, at) => ({ card, to, after: columns[to].filter(id => id !== card)[at - 1] ?? null });

// what the server has confirmed, and on top the moves that are on their way
export function createBoard(columns, save) {
  let saved = columns;
  let open = [];
  let busy = false;
  let state = { columns, failed: null };
  const listeners = new Set();
  const publish = failed => { state = { columns: open.reduce(move, saved), failed }; listeners.forEach(tell => tell()); };

  async function send() {
    if (busy) return;
    busy = true;                                            // one after the other, in the order of the person
    while (open.length) {
      const [first] = open;
      let failed = null;
      try { await save(first); saved = move(saved, first); } catch { failed = first; }
      open = open.slice(1);                                 // failed: only this one move is taken out
      publish(failed);
    }
    busy = false;
  }

  return {
    move(step) {
      const next = move(state.columns, step);
      if (next[step.to].indexOf(step.card) === state.columns[step.to].indexOf(step.card)) return;    // nothing changes
      open = [...open, step];
      publish(null);
      send();
    },
    get: () => state,
    subscribe(tell) { listeners.add(tell); return () => listeners.delete(tell); }
  };
}

// which place belongs to the pointer? \`layout\` was measured once, when the drag began
export function placeAt(layout, card, x, y) {
  const column = layout.find(c => x >= c.left && x <= c.right);
  if (!column) return null;
  const above = column.cards.filter(c => c.id !== card && c.middle < y);
  return { card, to: column.name, after: above.at(-1)?.id ?? null };
}`,
        notes: [
          '`indexOf(after) + 1 || length`: if the neighbour is not there, `indexOf` gives -1, plus 1 is 0, and 0 counts as false. Then the end applies.',
          'In `placeAt`, the card itself has to be left out. Otherwise it could land behind itself, and that would be the end of the column. A test notices it.'
        ] },
      { label: 'Board.jsx: three ways in', lang: 'jsx',
        code: `import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { move, place, placeAt, where } from './moves';

const same = (a, b) => a?.to === b?.to && a?.after === b?.after;

export function Board({ board, names, titles }) {
  const { columns, failed } = useSyncExternalStore(board.subscribe, board.get, board.get);
  const [held, setHeld] = useState(null);                 // lifted with the keyboard, and where it would go
  const [target, setTarget] = useState(null);             // where the pointer would drop it
  const [asking, setAsking] = useState(null);             // the card in the dialog
  const [said, say] = useState('');
  const root = useRef(null);
  const drag = useRef(null);
  const focusOn = useRef(null);
  const shown = held ? move(columns, held) : columns;
  const tell = (list, card) => { const { to, at } = where(list, card); return \`\${titles[to]}, place \${at + 1} of \${list[to].length}\`; };

  // a card in another column is a new element, and the old one took the focus with it
  useLayoutEffect(() => {
    if (focusOn.current) root.current.querySelector(\`[data-card="\${focusOn.current}"] button\`).focus();
    focusOn.current = null;
  });
  useEffect(() => {
    if (failed && document.activeElement === document.body) root.current.querySelector(\`[data-card="\${failed.card}"] button\`).focus();
  }, [failed]);

  function put(step) {
    focusOn.current = step.card;
    board.move(step);
    say(\`\${names[step.card]} is now in \${tell(move(columns, step), step.card)}.\`);
  }

  function onKeyDown(e, card) {
    if (!held) {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      const { to, at } = where(columns, card);
      setHeld(place(columns, card, to, at));
      return say(\`\${names[card]} is lifted. \${tell(columns, card)}. Arrow keys move it, Space puts it down, Escape takes it back.\`);
    }
    focusOn.current = card;
    if (e.key === 'Escape' || e.key === 'Tab') { setHeld(null); return say(\`Taken back. \${names[card]} is in \${tell(columns, card)}.\`); }
    e.preventDefault();
    if (e.key === ' ' || e.key === 'Enter') { setHeld(null); return put(held); }

    const all = Object.keys(columns);
    const now = where(shown, card);
    const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key] ?? 0;
    const to = all[all.indexOf(now.to) + side] ?? now.to;
    const at = Math.max(0, now.at + ({ ArrowUp: -1, ArrowDown: 1 }[e.key] ?? 0));
    const next = place(shown, card, to, Math.min(at, shown[to].filter(id => id !== card).length));
    setHeld(next);
    say(\`\${tell(move(columns, next), card)}.\`);
  }

  function onPointerDown(e, card) {
    if (e.button !== 0 || held) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { card, x: e.clientX, y: e.clientY, el: e.currentTarget.closest('li'), layout: null, step: null };
  }
  function onPointerMove(e) {
    const d = drag.current;
    if (!d) return;
    const [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
    if (!d.layout) {
      if (Math.hypot(dx, dy) < 5) return;                 // still a click
      d.layout = [...root.current.querySelectorAll('[data-column]')].map(c => {
        const { left, right } = c.getBoundingClientRect();
        const cards = [...c.querySelectorAll('[data-card]')].map(el => { const r = el.getBoundingClientRect(); return { id: el.dataset.card, middle: r.top + r.height / 2 }; });
        return { name: c.dataset.column, left, right, cards };
      });
    }
    d.el.style.transform = \`translate(\${dx}px, \${dy}px)\`;  // every move: only this
    const step = placeAt(d.layout, d.card, e.clientX, e.clientY);
    if (!same(step, d.step)) setTarget(step);              // draw only when the place changes
    d.step = step;
  }
  function endDrag(drop) {
    const d = drag.current;
    if (!d) return;
    d.el.style.transform = '';
    drag.current = null;
    setTarget(null);
    if (drop && d.step) put(d.step);
  }
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') endDrag(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div ref={root} className="board" onPointerMove={onPointerMove} onPointerUp={() => endDrag(true)} onPointerCancel={() => endDrag(false)}>
      {Object.entries(shown).map(([to, ids]) => (
        <section key={to} data-column={to} aria-label={titles[to]} className={target?.to === to && target.after === null ? 'line-top' : ''}>
          <h2>{titles[to]} ({ids.length})</h2>
          <ul>
            {ids.map(id => (
              <li key={id} data-card={id} className={\`card \${held?.card === id ? 'held' : ''} \${target?.to === to && target.after === id ? 'line-below' : ''}\`}>
                <button type="button" className="handle" aria-describedby="how" aria-pressed={held?.card === id}
                  onPointerDown={e => onPointerDown(e, id)} onKeyDown={e => onKeyDown(e, id)}>{names[id]}</button>
                <button type="button" aria-label={\`Move \${names[id]} to…\`} onClick={() => setAsking(id)}>…</button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p id="how" hidden>Press Space to lift it.</p>
      <p role="status" className="visually-hidden">{said}</p>
      <p role="alert">{failed && \`\${names[failed.card]} could not be moved. It is in \${tell(columns, failed.card)}.\`}</p>
      {asking && <MoveDialog key={asking} card={asking} columns={columns} names={names} titles={titles}
        onClose={() => setAsking(null)} onMove={put} />}
    </div>
  );
}

// every place on the board in one list: works with one finger, with the keyboard and with a voice
function MoveDialog({ card, columns, names, titles, onMove, onClose }) {
  const dialog = useRef(null);
  const [value, setValue] = useState('');
  useEffect(() => { dialog.current.showModal(); }, []);
  return (
    <dialog ref={dialog} aria-label={\`Move \${names[card]}\`} onClose={onClose}>
      <form method="dialog" onSubmit={() => { if (value) onMove(JSON.parse(value)); }}>
        <label>To <select value={value} onChange={e => setValue(e.target.value)}>
          <option value="">Choose a place</option>
          {Object.entries(columns).map(([to, ids]) => (
            <optgroup key={to} label={titles[to]}>
              {[null, ...ids.filter(id => id !== card)].map(after => (
                <option key={after} value={JSON.stringify({ card, to, after })}>{after === null ? \`\${titles[to]}: at the top\` : \`below \${names[after]}\`}</option>
              ))}
            </optgroup>
          ))}
        </select></label>
        <button>Move</button>
        <button type="button" onClick={() => dialog.current.close()}>Never mind</button>
      </form>
    </dialog>
  );
}`,
        notes: [
          '`drag` is a ref: it changes with each movement, and nobody has to draw because of it. `target` is state: when it changes, the line moves.',
          'Tab while something is lifted takes it back. Otherwise the focus would go away and the card would hang in the air.',
          'After a failure, the focus is only set if nobody has it. If Fintan is typing somewhere else in the meantime, nothing may take it away from him.'
        ] },
      { label: 'Board.test.jsx: seven tests', lang: 'jsx',
        code: `import { render, screen, cleanup, act, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { createBoard, move, placeAt } from './moves';
import { Board } from './Board';

afterEach(cleanup);

const start = { waiting: ['tuba', 'harp', 'zither'], bench: ['fiddle'], ready: [] };
const names = { tuba: 'Tuba', harp: 'Harp', zither: 'Zither', fiddle: 'Fiddle' };
const titles = { waiting: 'Waiting', bench: 'On the bench', ready: 'Ready' };
const settle = () => act(() => new Promise(r => setTimeout(r)));
function setup(save = vi.fn(async () => {})) {
  const board = createBoard(start, save);
  render(<Board board={board} names={names} titles={titles} />);
  return { board, save, user: userEvent.setup() };
}
const card = name => screen.getByRole('button', { name });
const list = title => within(screen.getByRole('region', { name: title })).queryAllByRole('listitem').map(li => li.dataset.card);

test('move: down in the same column, to an empty one, and behind a card that has gone', () => {
  expect(move(start, { card: 'tuba', to: 'waiting', after: 'harp' }).waiting).toEqual(['harp', 'tuba', 'zither']);
  expect(move(start, { card: 'tuba', to: 'ready', after: null }).ready).toEqual(['tuba']);
  expect(move(start, { card: 'tuba', to: 'bench', after: 'harp' }).bench).toEqual(['fiddle', 'tuba']);
  expect(move(start, { card: 'tuba', to: 'ready', after: null }).bench).toBe(start.bench);     // untouched: the same list
  expect(start.waiting).toEqual(['tuba', 'harp', 'zither']);
});

test('one move fails, the later one stays, and nothing overtakes anything', async () => {
  const save = vi.fn(async step => { if (step.card === 'tuba') throw new Error('500'); });
  const board = createBoard(start, save);
  board.move({ card: 'tuba', to: 'waiting', after: null });                       // it is there already
  expect(save).not.toHaveBeenCalled();
  board.move({ card: 'tuba', to: 'ready', after: null });
  board.move({ card: 'harp', to: 'bench', after: 'fiddle' });
  expect(board.get().columns).toEqual({ waiting: ['zither'], bench: ['fiddle', 'harp'], ready: ['tuba'] });    // at once
  expect(save).toHaveBeenCalledTimes(1);                                          // the second one waits
  await settle();
  expect(board.get().columns).toEqual({ waiting: ['tuba', 'zither'], bench: ['fiddle', 'harp'], ready: [] });
});

test('keyboard: lift, across two columns, put down, and the focus comes along', async () => {
  const { user, save } = setup();
  act(() => card('Harp').focus());
  await user.keyboard(' ');
  expect(screen.getByRole('status').textContent).toMatch('Harp is lifted. Waiting, place 2 of 3.');
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('status').textContent).toBe('On the bench, place 2 of 2.');
  expect(document.activeElement).toBe(card('Harp'));
  expect(save).not.toHaveBeenCalled();
  await user.keyboard('{ArrowUp}');
  await user.keyboard(' ');
  expect(list('On the bench')).toEqual(['harp', 'fiddle']);
  expect(save.mock.calls).toEqual([[{ card: 'harp', to: 'bench', after: null }]]);
  await settle();
  expect(document.activeElement).toBe(card('Harp'));
});

test('Escape takes it back, with the focus', async () => {
  const { user, save } = setup();
  act(() => card('Harp').focus());
  await user.keyboard(' ');
  await user.keyboard('{ArrowRight}');
  await user.keyboard('{Escape}');
  expect(list('Waiting')).toEqual(['tuba', 'harp', 'zither']);
  expect(document.activeElement).toBe(card('Harp'));
  expect(save).not.toHaveBeenCalled();
});

// three columns of 100 px, cards of 50 px
function measure() {
  screen.getAllByRole('region').forEach((c, i) => {
    c.getBoundingClientRect = () => ({ left: i * 110, right: i * 110 + 100, top: 0, height: 400 });
    c.querySelectorAll('li').forEach((li, k) => { li.getBoundingClientRect = () => ({ top: k * 50, height: 50 }); });
  });
}

test('pointer: a click is not a drag, a drag moves, and Escape breaks it off', async () => {
  const { save } = setup();
  measure();
  card('Tuba').setPointerCapture = () => {};
  const go = (x, y) => fireEvent.pointerMove(card('Tuba'), { clientX: x, clientY: y, pointerId: 1 });
  const down = () => fireEvent.pointerDown(card('Tuba'), { clientX: 50, clientY: 20, button: 0, pointerId: 1 });
  down(); go(52, 22);
  expect(card('Tuba').closest('li').style.transform).toBe('');
  fireEvent.pointerUp(card('Tuba'), { pointerId: 1 });
  expect(save).not.toHaveBeenCalled();

  down(); go(150, 40);
  expect(card('Tuba').closest('li').style.transform).toBe('translate(100px, 20px)');
  expect(card('Fiddle').closest('li').className).toMatch('line-below');
  fireEvent.keyDown(window, { key: 'Escape' });
  fireEvent.pointerUp(card('Tuba'), { pointerId: 1 });
  expect(save).not.toHaveBeenCalled();
  expect(card('Tuba').closest('li').style.transform).toBe('');

  down(); go(150, 40);
  fireEvent.pointerUp(card('Tuba'), { pointerId: 1 });
  await settle();
  expect(list('On the bench')).toEqual(['fiddle', 'tuba']);
  expect(document.activeElement).toBe(card('Tuba'));
});

test('which place belongs to the pointer', () => {
  const layout = [{ name: 'waiting', left: 0, right: 100, cards: [{ id: 'tuba', middle: 25 }, { id: 'harp', middle: 75 }] }];
  expect(placeAt(layout, 'tuba', 50, 40)).toEqual({ card: 'tuba', to: 'waiting', after: null });    // never behind itself
  expect(placeAt(layout, 'tuba', 50, 80)).toEqual({ card: 'tuba', to: 'waiting', after: 'harp' });
  expect(placeAt(layout, 'tuba', 500, 40)).toBe(null);
});

test('without dragging: choose the place in a list. It fails, and everybody is told', async () => {
  const { user } = setup(vi.fn(async () => { throw new Error('500'); }));
  await user.click(card('Move Zither to…'));
  const dialog = screen.getByRole('dialog', { name: 'Move Zither' });
  await user.selectOptions(within(dialog).getByLabelText('To'), JSON.stringify({ card: 'zither', to: 'bench', after: 'fiddle' }));
  await user.click(within(dialog).getByRole('button', { name: 'Move' }));
  await settle();
  expect(screen.getByRole('alert').textContent).toBe('Zither could not be moved. It is in Waiting, place 3 of 3.');
  expect(list('Waiting')).toEqual(['tuba', 'harp', 'zither']);
  expect(document.activeElement).toBe(card('Zither'));
});`,
        notes: [
          'jsdom does not know where anything is. So `measure()` gives each column and each card a position. Whether it feels good under a finger can only be shown by a real device.',
          'Eleven parts were broken on purpose, among them the threshold, the order of sending, both places for the focus and Escape. In the first round, five of them went unnoticed, and so the tests were sharpened. Vitest and Testing Library were replaced by a small stand-in.'
        ] },
      { label: 'the few lines of CSS that matter', lang: 'css',
        code: `.board { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(16rem, 1fr); overflow-x: auto; }

.handle { touch-action: none; cursor: grab; min-height: 44px; }      /* only the handle, not the card */
.handle:active { cursor: grabbing; }

/* the marker takes no space, so nothing moves below the pointer */
.card { position: relative; }
.line-below::after, .line-top::before {
  content: ''; position: absolute; inset-inline: 0; height: 3px; background: Highlight;
}
.line-below::after { bottom: -5px; }

.held { outline: 3px solid; }                                        /* not only another colour */`,
        notes: [
          '`Highlight` is a colour of the system. In the high contrast mode of Windows it stays visible, a background of your own would disappear.'
        ] }
    ],
    demos: [
      {
        title: 'Fintan\'s board',
        intro: 'Drag a card by mouse or finger. Or tap it once: then it is lifted, and the arrows move it, on the keyboard or as buttons here.',
        markup: `<div class="demo-controls"><button type="button" class="kb-go" data-k="ArrowLeft">Left</button><button type="button" class="kb-go" data-k="ArrowUp">Up</button><button type="button" class="kb-go" data-k="ArrowDown">Down</button><button type="button" class="kb-go" data-k="ArrowRight">Right</button><button type="button" class="kb-go" data-k=" ">Put down</button><button type="button" class="kb-go" data-k="Escape">Take back</button><label><input type="checkbox" class="kb-bad"> the server refuses</label></div>
          <div class="demo-stage"><div class="kb-board"></div></div><p class="demo-readout kb-read" aria-live="polite"></p>`,
        css: '.kb-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.kb-col{border:1px solid var(--line);border-radius:10px;padding:8px;min-height:210px;position:relative}.kb-col h4{margin:0 0 8px}.kb-col ul{list-style:none;margin:0;padding:0}.kb-card{position:relative;margin-bottom:8px}.kb-card button{width:100%;min-height:40px;touch-action:none;cursor:grab}.kb-card.kb-held button{outline:3px solid #ffd479}.kb-card.kb-fly{z-index:3;opacity:.85}.kb-below::after,.kb-first ul::before{content:"";display:block;position:absolute;left:0;right:0;height:3px;background:#7cc4ff}.kb-below::after{bottom:-6px}.kb-first ul::before{left:8px;right:8px;margin-top:-5px}:root[data-theme="light"] .kb-card.kb-held button{outline-color:#8a5a00}:root[data-theme="light"] .kb-below::after,:root[data-theme="light"] .kb-first ul::before{background:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), titles = { waiting: 'Waiting', bench: 'On the bench', ready: 'Ready' }, names = { tuba: 'Tuba', harp: 'Harp', zither: 'Zither', fiddle: 'Fiddle', banjo: 'Banjo' };
          let saved = { waiting: ['tuba', 'harp', 'zither'], bench: ['fiddle', 'banjo'], ready: [] }, open = [], busy = false, held = null, drag = null, quiet = false; const el = {}, ul = {}, col = {};
          const move = (c, { card, to, after }) => { const n = {}; for (const [k, v] of Object.entries(c)) n[k] = v.filter(i => i !== card); n[to].splice(after === null ? 0 : n[to].indexOf(after) + 1 || n[to].length, 0, card); return n; };
          const where = (c, card) => { for (const [to, ids] of Object.entries(c)) if (ids.includes(card)) return { to, at: ids.indexOf(card), of: ids.length }; };
          const now = () => open.reduce(move, saved), say = t => G.put($('.kb-read'), t), tell = (c, card) => { const w = where(c, card); return `${titles[w.to]}, place ${w.at + 1} of ${w.of}`; };
          for (const to of Object.keys(titles)) { ul[to] = G.el('ul', {}); col[to] = G.el('section', { class: 'kb-col', 'aria-label': titles[to] }, G.el('h4', {}, titles[to]), ul[to]); $('.kb-board').append(col[to]); }
          function paint(focus) { const c = held ? move(now(), held) : now(); for (const [to, ids] of Object.entries(c)) ids.forEach((id, i) => { if (ul[to].children[i] !== el[id]) ul[to].insertBefore(el[id], ul[to].children[i] || null); }); for (const id in el) { el[id].classList.toggle('kb-held', !!held && held.card === id); el[id].firstChild.setAttribute('aria-pressed', String(!!held && held.card === id)); } if (focus) el[focus].firstChild.focus(); }
          function mark(step) { for (const id in el) el[id].classList.toggle('kb-below', !!step && step.after === id); for (const to in col) col[to].classList.toggle('kb-first', !!step && step.to === to && step.after === null); }
          function put(step) { const a = where(now(), step.card), b = where(move(now(), step), step.card); if (a.to === b.to && a.at === b.at) { paint(step.card); return say(`${names[step.card]} stays where it was.`); } open.push(step); paint(step.card); say(`${names[step.card]} is now in ${tell(now(), step.card)}. Saving...`); send(); }
          function send() { if (busy || !open.length) return; busy = true; setTimeout(() => { const s = open.shift(), bad = $('.kb-bad').checked, had = el[s.card].contains(document.activeElement); if (!bad) saved = move(saved, s); busy = false; paint(had ? s.card : null); say(bad ? `${names[s.card]} could not be moved. It is in ${tell(now(), s.card)}.` : `${names[s.card]} is saved: ${tell(now(), s.card)}.`); send(); }, 900); }
          function lift(card) { const c = now(), w = where(c, card); held = { card, to: w.to, after: c[w.to][w.at - 1] || null }; paint(card); say(`${names[card]} is lifted. ${tell(c, card)}. Arrows move it.`); }
          function key(k) {
            if (!held) return say('Tap a card first, then it is lifted.'); const { card } = held;
            if (k === 'Escape') { held = null; paint(card); return say(`Taken back. ${names[card]} is in ${tell(now(), card)}.`); }
            if (k === ' ' || k === 'Enter') { const s = held; held = null; return put(s); }
            const c = move(now(), held), all = Object.keys(c), w = where(c, card), to = all[all.indexOf(w.to) + ({ ArrowLeft: -1, ArrowRight: 1 }[k] || 0)] || w.to, rest = c[to].filter(i => i !== card), at = Math.min(rest.length, Math.max(0, w.at + ({ ArrowUp: -1, ArrowDown: 1 }[k] || 0))); held = { card, to, after: rest[at - 1] || null }; paint(card); say(`${tell(move(now(), held), card)}.`);
          }
          function stop(drop) { if (!drag) return; const d = drag; drag = null; el[d.card].style.transform = ''; el[d.card].classList.remove('kb-fly'); mark(null); if (d.layout) { quiet = true; setTimeout(() => { quiet = false; }); if (drop && d.step) put(d.step); else say('Nothing was moved.'); } }
          for (const id in names) {
            const b = G.el('button', { type: 'button', 'aria-pressed': 'false' }, names[id]); el[id] = G.el('li', { class: 'kb-card' }, b);
            b.addEventListener('click', () => { if (quiet) return; if (held && held.card === id) key(' '); else { held = null; lift(id); } });
            b.addEventListener('keydown', e => { if (drag && e.key === 'Escape') return stop(false); if (!held) return; if (/^Arrow|^Escape$/.test(e.key)) { e.preventDefault(); key(e.key); } });
            b.addEventListener('pointerdown', e => { if (e.button || held) return; if (b.setPointerCapture) b.setPointerCapture(e.pointerId); drag = { card: id, x: e.clientX, y: e.clientY, layout: null, step: null }; });
            b.addEventListener('pointermove', e => {
              if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.layout) { if (Math.hypot(dx, dy) < 5) return; el[id].classList.add('kb-fly'); drag.layout = Object.keys(col).map(to => ({ to, r: col[to].getBoundingClientRect(), cards: now()[to].map(i => { const r = el[i].getBoundingClientRect(); return { i, m: r.top + r.height / 2 }; }) })); }
              el[id].style.transform = `translate(${dx}px,${dy}px)`; const c = drag.layout.find(l => e.clientX >= l.r.left && e.clientX <= l.r.right), up = c && c.cards.filter(k => k.i !== id && k.m < e.clientY).pop(); drag.step = c ? { card: id, to: c.to, after: up ? up.i : null } : null; mark(drag.step);
            });
            b.addEventListener('pointerup', () => stop(true)); b.addEventListener('pointercancel', () => stop(false));
          }
          root.querySelectorAll('.kb-go').forEach(b => b.addEventListener('click', () => key(b.dataset.k))); paint(); say('Five jobs. Drag one, or tap it.');
        },
        read: 'Tick "the server refuses" and move two cards quickly. Untick it after the first one has jumped back: the second one stays where you put it.'
      },
      {
        title: 'Old picture back, or one move out',
        intro: 'The tuba goes to Ready, and the server will refuse this. Right after it, the harp goes to the bench, and this works. Choose how the page undoes a mistake.',
        markup: `<div class="demo-controls"><label>After a failure <select class="ub-how"><option value="old">put the old picture back</option><option value="one">take out this one move</option></select></label><button type="button" class="ub-go">Make both moves</button></div>
          <div class="demo-stage"><dl class="ub-out"></dl></div><p class="demo-readout ub-read" aria-live="polite"></p>`,
        css: '.ub-out{display:grid;grid-template-columns:8em 1fr;gap:8px 14px;margin:0}.ub-out dd{margin:0;font-family:ui-monospace,monospace;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s), start = { Waiting: ['tuba', 'harp', 'zither'], Bench: ['fiddle'], Ready: [] }; let run = 0;
          const move = (c, card, to) => { const n = {}; for (const [k, v] of Object.entries(c)) n[k] = v.filter(i => i !== card); n[to].push(card); return n; };
          const paint = c => G.put($('.ub-out'), Object.entries(c).flatMap(([k, v]) => [G.el('dt', {}, k), G.el('dd', {}, v.join(', ') || '(empty)')])), say = t => G.put($('.ub-read'), t);
          $('.ub-go').addEventListener('click', () => { const mine = ++run, later = (t, f) => setTimeout(() => { if (mine === run) f(); }, t), one = $('.ub-how').value === 'one'; let c = start; paint(c); c = move(c, 'tuba', 'Ready'); paint(c); say('The tuba is in Ready. The request is on its way.'); later(500, () => { c = move(c, 'harp', 'Bench'); paint(c); say('The harp is on the bench, too.'); }); later(1400, () => { c = one ? move(start, 'harp', 'Bench') : start; paint(c); say(one ? 'The tuba is back. The harp stays on the bench.' : 'The tuba is back, and the harp as well. But the server has saved the harp on the bench. The page and the server no longer agree.'); }); });
          paint(start); say('Press the button.');
        },
        read: 'The mistake never shows when trying it out with one move. It needs two, close together, and one bad answer.'
      }
    ],
    mistakes: [
      { wrong: 'Sending the place as a number.', right: 'When it arrives, the list may be another one. Name the neighbour.' },
      { wrong: 'Calling `setState` for each `pointermove`.', right: 'Move the card with `transform`. Draw only when the place changes.' },
      { wrong: 'The keyboard as the only way without dragging.', right: 'It also has to work with single taps: a list of places or arrow buttons.' },
      { wrong: 'After an arrow to the right, the focus is gone.', right: 'The card is a new element there. Set the focus again after drawing.' },
      { wrong: 'In case of an error, the old board is put back.', right: 'This also throws away later moves. Take out only the one that failed.' },
      { wrong: 'Forgetting `touch-action`.', right: 'After a few pixels, the browser scrolls and sends `pointercancel`.' },
      { wrong: 'A marker that takes up space in the list.', right: 'Everything shifts, and the measured places are wrong. Draw a line.' }
    ],
    say: [
      'I begin with the data: columns are lists of ids, and a move has three facts, the card, the column and the card behind which it goes. I name the neighbour and not a number, because a number is out of date if somebody else changes the list. One pure function calculates the new board.',
      'There are three ways in. With the keyboard, Space lifts, the arrows move, Space puts down and Escape takes back. For each step I say the column and the place. If the card changes its column, I set the focus again, because there it is a new element. And there is a list with all places, for everybody who cannot drag.',
      'For the pointer I use pointer events with capture, because they work the same for mouse and finger. After five pixels I measure all cards once. Then the card follows with a transform, and React only draws when the place changes. In my test these were 3 drawings for 100 movements.',
      'Moves are shown at once and sent one after the other. I keep the confirmed board and a list of open moves on top. If one fails, I take out only that one. With a copy of the old board, I would also lose the moves that came after it.'
    ],
    follow: [
      ['How do you drag several cards at once?', 'The move gets a list of cards instead of one. They are taken out together and put in behind the neighbour in their old order. While dragging, one sees the first card and a number, "3 cards". The selection itself works as in a list of files: click, Ctrl and click, Shift and click, and with the keyboard a key of its own. The announcement becomes "3 cards, On the bench, places 2 to 4".'],
      ['How do you animate the other cards making room?', 'With the trick called FLIP: measure before and after the change, put each card back to its old place with a transform, and let it slide to zero. Newer browsers can do this with view transitions as well. I would keep it to about 150 ms, only move `transform`, and leave it out when `prefers-reduced-motion` is set.'],
      ['Is there a way not to lose the focus when changing the column?', 'The browser has a new method for it, `moveBefore`. It moves an element and keeps its state, also the focus. But it is not available everywhere yet, and React does not use it for a change of parent. Until then, I set the focus myself. It is one line, and it has to be tested.'],
      ['What if a column may hold only three cards?', 'Then the rule belongs in the function that checks a move, and on the server. While dragging, the column shows that it is full, and the marker does not appear. For the keyboard I would say it: "On the bench is full, 3 of 3". It is better not to forbid it silently. In real Kanban, one may break the limit, but it is shown.'],
      ['How do you test this in a real browser?', 'With Playwright: press the mouse, move it in several steps, let go. It is important to make several steps, since a jump of the pointer in one step does not show the mistakes. Also once with a touch device and once only with the keyboard. And at least once with a real screen reader, because many of them use the arrow keys for themselves, so one has to see whether they arrive.']
    ],
    quiz: [
      ['Which three facts make up a move?', 'The card, the column, and the card behind which it goes.'],
      ['The neighbour is no longer in the column. Where does the card go?', 'To the end of the column.'],
      ['Why is the focus gone after the arrow to the right?', 'In the other column, React creates a new element. The old one had the focus.'],
      ['When is something sent while lifting with the keyboard?', 'Only when putting it down. One single move.'],
      ['Why is the keyboard not enough as an alternative to dragging?', 'WCAG 2.5.7 demands a way with a pointer, without dragging: with single clicks or taps.'],
      ['What does the board show while two moves are open?', 'The confirmed state plus both moves.'],
      ['Why does the marker take up no space?', 'Otherwise the cards shift, and the places measured at the beginning are wrong.']
    ],
    takeaways: [
      'Data first: lists of ids and one pure function.',
      'Name the neighbour, not the number.',
      'Three ways in, one move.',
      'The focus and a sentence go along with the card.',
      'Measure once, draw only when the place changes.',
      'There is always a way without dragging.',
      'Confirmed board plus open moves.',
      'One failure takes back one move.'
    ],
    related: ['js-dom-events', 'keyboard-navigation-focus', 'choosing-state-management', 'optimistic-add-to-cart-server-actions', 'nested-comments'],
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
      good: [
        'Columns are lists of ids; a move is `{ card, to, after }` with a neighbour instead of an index, applied by one pure function. Pointer, keyboard and a "Move to" list all create the same move. WCAG 2.5.7 needs a way with single taps, a keyboard alone does not count.',
        'Shown board = confirmed state plus open moves, sent in order; a failure removes one move, never restores a snapshot. Measure once at drag start, move the card with `transform`, render only when the target changes, refocus the card after it changes column.'
      ],
      code: { lang: 'js', tags: ['drag and drop', 'pure function', 'optimistic', 'machine coding'], src: "function move(columns, { card, to, after }) {\n  const next = {};\n  for (const [name, ids] of Object.entries(columns))\n    next[name] = ids.includes(card) ? ids.filter(id => id !== card) : ids;\n  const at = after === null ? 0 : next[to].indexOf(after) + 1 || next[to].length;\n  next[to] = next[to].toSpliced(at, 0, card);\n  return next;\n}\n// what one sees: confirmed, plus the moves on their way\nconst shown = open.reduce(move, saved);\n// one failed: open = open.filter(m => m !== failed)" }
    }
  });
})();
