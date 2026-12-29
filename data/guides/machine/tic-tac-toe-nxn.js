(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('tic-tac-toe-nxn', {
    schema: 3,
    id: 'tic-tac-toe-nxn',
    track: 'machine',
    order: 21,
    level: 'Medium',
    title: 'Tic-Tac-Toe (N x N, history, keyboard)',
    concepts: ['react', 'algorithms', 'state', 'accessibility', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '45 min', needs: ['Any board size', 'Finds winner and draw efficiently', 'Go back to an earlier move', 'Playable with the keyboard'], hints: ['Store the list of moves. Calculate the board, the next player and the winner from it.', 'Only the last move can finish a line. Look in four directions from this cell, each both ways.', 'Going back in time is one number: how many moves of the list count.'] },
    goal: 'After this guide you can build tic-tac-toe for any board size, find the winner quickly, and go back to earlier moves.',
    ask: ['Build tic-tac-toe for **3 by 3**. Then make it work for **N by N**.', 'How do you find a **winner** without checking the whole board after each move?', 'How do you go **back to an earlier move**?', 'How does somebody play with the **keyboard**?'],
    plain: 'Two players, X and O. Whoever has a full row first wins. This is a popular interview task, because it can be extended step by step.',
    start: {
      know: 'You know arrays, `useState` and simple loops.',
      need: 'The decisive question: **what** do you store? If you store the moves and not the board, going back is almost free.'
    },
    words: [
      ['Cell', 'One field of the board.'], ['Index', 'The number of a cell, from 0 to N × N - 1.'], ['Move', 'Somebody puts a mark into a cell.'], ['Derived value', 'Calculated from the state, not stored.'], ['Direction', 'A step as row and column, for example down: 1, 0.'], ['Diagonal', 'A slanting line.'], ['Draw', 'The board is full, and nobody has won.'], ['Time travel', 'Go back to an earlier position.']
    ],
    big: [
      { figure: 'numbers' },
      { lines: { title: 'The whole state', lang: 'js', rows: [
        ['moves = [4, 0, 8]', 'Cell 4, then cell 0, then cell 8.'],
        ['at = 3', 'How many of them are played on the board?']
      ] } },
      'Everything else follows from it: who is next, what is where, who has won.'
    ],
    lesson: [
      {
        title: 'Number the cells',
        body: [
          { word: ['Cell', 'A 3 by 3 board has 9 cells.'] },
          { word: ['Index', 'We number them from the top left. So one simple array is enough. From the number you can calculate row and column:'] },
          { play: { id: 'index', title: 'Try it: index, row, column', js: "const n = 3;\nconst rowOf = index => Math.floor(index / n);\nconst colOf = index => index % n;\nconst indexOf = (row, col) => row * n + col;\n\nfor (const index of [0, 4, 5, 8]) {\n  console.log('cell', index, '-> row', rowOf(index), 'column', colOf(index));\n}\nconsole.log('row 1, column 2 -> cell', indexOf(1, 2));", task: 'Set `n = 5`. Where is cell 8 now?' } },
          { think: { q: 'What is the last index on a 5 by 5 board?', a: '24, because there are 25 cells and we count from 0.' } }
        ]
      },
      {
        title: 'Store the moves, not the board',
        body: [
          { word: ['Move', 'Only the number of the cell. Who made it? The moves alternate: number 0, 2, 4 are X, number 1, 3, 5 are O.'] },
          { word: ['Derived value', 'The board is calculated from the moves:'] },
          { play: { id: 'board', title: 'Try it: from moves to the board', js: "function boardFrom(moves, n) {\n  const board = Array(n * n).fill('');\n  moves.forEach((cell, i) => { board[cell] = i % 2 === 0 ? 'X' : 'O'; });\n  return board;\n}\n\nfunction draw(board, n) {\n  for (let r = 0; r < n; r++) {\n    console.log(board.slice(r * n, r * n + n).map(c => c || '.').join(' '));\n  }\n}\n\nconst moves = [4, 0, 8];\ndraw(boardFrom(moves, 3), 3);\nconsole.log('next:', moves.length % 2 === 0 ? 'X' : 'O');", task: 'Draw the board after only two moves: `moves.slice(0, 2)`.' } },
          { think: { q: 'What does going back one move mean with this?', a: 'Use one move fewer. `moves.slice(0, at)` with a smaller `at`. Nothing else has to be changed.' } }
        ]
      },
      {
        title: 'Find the winner: only around the last move',
        body: [
          'The beginner solution is a list with the eight winning lines. It works for 3 by 3, and only there.',
          'The better idea: only the **last move** can finish a line. So look only there, in four directions:',
          { word: ['Direction', 'As a step of row and column: `[0, 1]` right, `[1, 0]` down.'] },
          { word: ['Diagonal', '`[1, 1]` down right, `[1, -1]` down left.'] },
          { stepper: 'scan' },
          'In each direction we go **both ways**, because the last move can also close a gap in the middle.',
          { think: { q: 'Why four directions and not eight?', a: 'Right and left are the same line. By going both ways, four are enough.' } }
        ]
      },
      {
        title: 'The function for the winner',
        body: [
          { play: { id: 'win', title: 'Try it: for any size', js: "function winningLine(board, n, last) {\n  const mark = board[last];\n  const row = Math.floor(last / n), col = last % n;\n\n  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {\n    const line = [last];\n    for (const way of [1, -1]) {\n      let r = row + dr * way, c = col + dc * way;\n      while (r >= 0 && r < n && c >= 0 && c < n && board[r * n + c] === mark) {\n        line.push(r * n + c);\n        r += dr * way; c += dc * way;\n      }\n    }\n    if (line.length >= n) return line;\n  }\n  return null;\n}\n\nconst b = ['X', 'O', '',  'O', 'X', '',  '', '', 'X'];\nconsole.log('last move 4:', winningLine(b, 3, 4));      // closes the gap in the diagonal\nconsole.log('last move 3:', winningLine(b, 3, 3));\n\nconst big = Array(25).fill('');\nfor (const i of [10, 11, 12, 13, 14]) big[i] = 'X';\nconsole.log('5 by 5:', winningLine(big, 5, 12));", task: 'Add a parameter `need`: on a 5 by 5 board, four in a row should be enough.' } },
          { lines: { title: 'What does the while loop do?', lang: 'js', rows: [
            ['r >= 0 && r < n && c >= 0 && c < n', 'As long as we are on the board …'],
            ['board[r * n + c] === mark', '… and the same mark is there …'],
            ['line.push(…)', '… count it and go one further.']
          ] } },
          { think: { q: 'Why do we go with row and column, and not simply with `index + 1`?', a: 'Because `index + 1` jumps from the end of a row to the beginning of the next one. That would be wrong lines.' } }
        ]
      },
      {
        title: 'Quicker: count and do not search',
        body: [
          'Our function looks at the lines around the last move. For an N × N board this is at most 4 × N cells. Interviewers sometimes ask: "Can you do it in **one** step per move?"',
          'Yes, with counting. For each row, each column and both diagonals keep one number. X adds 1, O takes away 1. If a number reaches N or -N, the line belongs to one player completely.',
          { play: { id: 'count', title: 'Try it: one step per move', task: 'Set `n = 4` and play a full diagonal.', js: "function createCounter(n) {\n  const rows = Array(n).fill(0), cols = Array(n).fill(0);\n  let down = 0, up = 0;                                  // the two diagonals\n  return function play(r, c, mark) {\n    const v = mark === 'X' ? 1 : -1;\n    rows[r] += v; cols[c] += v;\n    if (r === c) down += v;                              // on the diagonal from top left\n    if (r + c === n - 1) up += v;                        // on the diagonal from top right\n    const full = [rows[r], cols[c], down, up].some(x => Math.abs(x) === n);\n    return full ? mark : null;\n  };\n}\nconst play = createCounter(3);\nfor (const [r, c, m] of [[0, 0, 'X'], [0, 1, 'O'], [1, 1, 'X'], [0, 2, 'O'], [2, 2, 'X']])\n  console.log(m, 'at', r, c, '->', play(r, c, m) ?? 'nobody yet');" } },
          'Why does it work? In a row with N cells the sum can be N only if **all** are X. One single O makes it smaller, and it can never reach N again.',
          { table: { title: 'Search or count?', head: ['', 'Search around the last move', 'Count'], rows: [
            ['steps per move', 'up to 4 × N', 'always the same few'],
            ['"four in a row on 10 × 10"', '**works**', 'does not work, because it only knows full lines'],
            ['which cells have won?', 'known, one can colour them', 'one knows only the line'],
            ['going back a move', 'calculate anew from the list', 'subtract the last move']
          ] } },
          'For the interview: build the search, because it is more flexible. Then mention counting as an answer to "faster".',
          { think: { q: 'Why is `r + c === n - 1` the other diagonal?', a: 'On a 3 × 3 board its cells are (0,2), (1,1), (2,0). The sum is always 2, so `n - 1`.' } }
        ]
      },
      {
        title: 'Play a move, go back',
        body: [
          'A move is allowed only if the cell is empty and nobody has won. If somebody has gone back and then plays, the later moves are cut off:',
          { code: { label: 'play', lang: 'jsx', src: "function play(cell) {\n  if (winner || board[cell] !== '') return;\n  const next = [...moves.slice(0, at), cell];   // cut off what comes later\n  setMoves(next);\n  setAt(next.length);\n}" } },
          { word: ['Time travel', '"Undo" is `setAt(at - 1)`, "Redo" is `setAt(at + 1)`. The moves stay in the list.'] },
          { word: ['Draw', 'If the board is full and there is no winner. Check for the winner **first**: the last move can win.'] },
          { demo: 0 },
          { think: { q: 'Would you store the winner in the state?', a: 'No. After going back it would have to be removed again. Calculated, it is always right.' } }
        ]
      },
      {
        title: 'Playable for everybody',
        body: [
          'Each cell is a `<button>` with a name: "Row 1, column 2, empty". Without a name, a screen reader says only "button".',
          'Do not use `disabled` for full cells. The cell on which you have just played would lose the focus. Better `aria-disabled`, and the function `play` refuses.',
          'With 9 cells Tab is fine. With a large board, arrow keys are better: a "roving tabindex", as in the guide on the keyboard.',
          { think: { q: 'How does somebody learn whose turn it is?', a: 'With a line in `role="status"`: "Next: O" or "X has won".' } }
        ]
      },
      {
        title: 'The arrow keys on a large board',
        body: [
          'A board of 10 × 10 has 100 buttons. With Tab you would have to press 100 times to get past it. So the whole board becomes **one** stop for Tab, and inside one moves with the arrow keys.',
          'This is the "roving tabindex": exactly one cell has `tabIndex={0}`, and all others have `-1`. The one with 0 wanders along with the focus.',
          { play: { id: 'arrows', title: 'Try it: from cell to cell', task: 'At the edge we stay. How would you jump to the next row instead?', js: "function nextCell(index, key, n) {\n  let r = Math.floor(index / n), c = index % n;          // from the number to row and column\n  if (key === 'ArrowUp') r--;\n  if (key === 'ArrowDown') r++;\n  if (key === 'ArrowLeft') c--;\n  if (key === 'ArrowRight') c++;\n  if (key === 'Home') c = 0;\n  if (key === 'End') c = n - 1;\n  if (r < 0 || r >= n || c < 0 || c >= n) return index;  // outside: stay\n  return r * n + c;                                      // back to the number\n}\nlet at = 0;\nfor (const key of ['ArrowRight', 'ArrowDown', 'End', 'ArrowRight', 'ArrowUp', 'Home']) {\n  at = nextCell(at, key, 3);\n  console.log(key.padEnd(11), '-> cell', at);\n}" } },
          { lines: { title: 'in the component', lang: 'jsx', rows: [
            ['<button', 'One cell.'],
            ['  ref={el => { cells.current[i] = el; }}', 'Remember the element, so that we can give it the focus.'],
            ['  tabIndex={i === focused ? 0 : -1}', 'Only one is reachable with Tab.'],
            ['  onKeyDown={e => {', 'A key was pressed in this cell.'],
            ['    const to = nextCell(i, e.key, n);', 'Where would it go?'],
            ['    if (to !== i) { e.preventDefault(); setFocused(to); cells.current[to].focus(); }', 'Do not scroll the page, remember the new one, and go there.'],
            ['  }}', 'Other keys are left alone. So Enter and Space still play a move.'],
            ['>', 'The mark X or O follows.']
          ] } },
          { think: { q: 'Why do we call `focus()` directly and not in an effect?', a: 'The cell already exists, so we can do it at once. An effect that runs whenever `focused` changes would also steal the focus at the beginning.' } }
        ]
      }
    ],
    deeper: [
      { title: 'How much work is it?', body: [
        'Checking the whole board takes N × N steps. Around the last move it is at most four lines, so about 4 × N. On a 100 by 100 board, 400 instead of 10,000.'
      ] },
      { title: 'Even faster: count', body: [
        'Keep a number for each row, column and diagonal: +1 for X, -1 for O. If one reaches N or -N, somebody has won. This is one step per move. But it only works if a whole line is needed, and going back must count backwards.'
      ] },
      { title: 'Play against the computer', body: [
        'For 3 by 3 the computer can try all possibilities (minimax). For large boards there are far too many.'
      ] },
      { title: 'Save the game', body: [
        'The list of moves is enough: `JSON.stringify({ n, moves })`. After loading, everything is calculated anew.'
      ] }
    ],
    walk: [
      'The complete game:',
      { code: { label: 'Game.jsx', lang: 'jsx', src: "function boardFrom(moves, n) {\n  const board = Array(n * n).fill('');\n  moves.forEach((cell, i) => { board[cell] = i % 2 === 0 ? 'X' : 'O'; });\n  return board;\n}\n\nfunction winningLine(board, n, last) {\n  if (last === undefined) return null;\n  const mark = board[last];\n  const row = Math.floor(last / n), col = last % n;\n  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {\n    const line = [last];\n    for (const way of [1, -1]) {\n      let r = row + dr * way, c = col + dc * way;\n      while (r >= 0 && r < n && c >= 0 && c < n && board[r * n + c] === mark) {\n        line.push(r * n + c);\n        r += dr * way; c += dc * way;\n      }\n    }\n    if (line.length >= n) return line;\n  }\n  return null;\n}\n\nfunction Game({ n = 3 }) {\n  const [moves, setMoves] = useState([]);\n  const [at, setAt] = useState(0);\n\n  const played = moves.slice(0, at);\n  const board = boardFrom(played, n);\n  const line = winningLine(board, n, played.at(-1));\n  const next = at % 2 === 0 ? 'X' : 'O';\n  const isDraw = !line && at === n * n;\n\n  function play(cell) {\n    if (line || board[cell] !== '') return;\n    const list = [...played, cell];\n    setMoves(list);\n    setAt(list.length);\n  }\n\n  let status = 'Next: ' + next;\n  if (line) status = board[line[0]] + ' has won';\n  else if (isDraw) status = 'Draw';\n\n  return (\n    <div>\n      <p role=\"status\">{status}</p>\n      <div\n        role=\"group\"\n        aria-label={`Board, ${n} by ${n}`}\n        style={{ display: 'grid', gridTemplateColumns: `repeat(${n}, 3rem)`, gap: 4 }}\n      >\n        {board.map((mark, cell) => (\n          <button\n            key={cell}\n            className={line?.includes(cell) ? 'win' : undefined}\n            aria-label={`Row ${Math.floor(cell / n) + 1}, column ${(cell % n) + 1}, ${mark || 'empty'}`}\n            aria-disabled={mark !== '' || line !== null}\n            onClick={() => play(cell)}\n            style={{ height: '3rem' }}\n          >\n            {mark}\n          </button>\n        ))}\n      </div>\n      <button disabled={at === 0} onClick={() => setAt(at - 1)}>Undo</button>\n      <button disabled={at === moves.length} onClick={() => setAt(at + 1)}>Redo</button>\n      <button onClick={() => { setMoves([]); setAt(0); }}>New game</button>\n    </div>\n  );\n}", notes: [
        '**Only two states:** `moves` and `at`. Board, winner, draw and next player are calculated.',
        '**`played.at(-1)`** is the last move, or `undefined` at the beginning.',
        '**`line`** contains the cells, so that we can highlight them.',
        '**Undo and Redo** only change a number.'
      ] } }
    ],
    mistakes: [
      { wrong: 'A constant with the eight winning lines.', right: 'It only works for 3 by 3. Search around the last move.' },
      { wrong: 'From the last move only to the right and down.', right: 'Go both ways. The last move can be in the middle.' },
      { wrong: 'Storing the winner and the board.', right: 'Calculate both from the moves.' },
      { wrong: 'A full board is a draw.', right: 'First check for a winner.' },
      { wrong: '`moves.push(cell)`', right: 'Make a new array, otherwise React draws nothing.' }
    ],
    say: [
      'I store only the list of moves and how many of them are played. Board, next player, winner and draw are calculated. So going back is only a smaller number.',
      'Only the last move can finish a line. From there I go in four directions, each both ways, and count equal marks. This works for every size.',
      'Playing cuts off later moves, and is refused if the cell is full or the game is over. Each cell is a button with row, column and content as its name, and a status line says who is next.'
    ],
    follow: [
      ['How much faster is it than checking everything?', 'About 4 × N steps instead of N × N. For 3 by 3 nobody notices it, for large boards one does.'],
      ['How would you test the winner function?', 'All rows, columns and both diagonals for sizes 3 to 5, each with every cell as the last move. And boards without a winner.'],
      ['What if three people play?', 'The mark is `players[i % players.length]`. Nothing else changes.'],
      ['Would you use `useReducer`?', 'Yes, gladly, as soon as there are more actions. The rules then stand in one function without React.'],
      ['Can you find the winner in one step per move?', 'With one counter per row, column and diagonal: X plus one, O minus one. If a number is N or minus N, somebody has won. But this works only for full lines.']
    ],
    quiz: [
      ['Which row and column does cell 5 have on a 3 by 3 board?', 'Row 1, column 2 (counted from 0).'],
      ['What do we store?', 'The list of moves and the current position in it.'],
      ['Who made move number 3 (counted from 0)?', 'O, because 3 is odd.'],
      ['Where do we look for a winner?', 'Only in the lines through the last move.'],
      ['Why both ways?', 'Because the last move can close a gap in the middle.'],
      ['What happens if you go back and then play?', 'The later moves are cut off.'],
      ['How many cells of a board have `tabIndex={0}` with a roving tabindex?', 'Exactly one. With Tab one enters the board, and with the arrow keys one moves in it.']
    ],
    takeaways: [
      'Store moves, calculate the board.',
      'Four directions, both ways, from the last move.',
      'Winner first, then draw.',
      'Going back is only a number.',
      'Each cell needs a name.'
    ],
    figures: [
      {
        id: 'numbers', viewBox: '0 0 360 180', title: 'The numbers of the cells',
        desc: 'A 3 by 3 board with the numbers 0 to 8. Row is the number divided by 3, column the remainder.',
        caption: 'Cell 5: 5 divided by 3 is 1, remainder 2. So row 1, column 2.',
        svg: `${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => B(40 + (i % 3) * 50, 16 + Math.floor(i / 3) * 50, 44, 44, i === 5 ? 'f-yellow' : 'f-blue', String(i))).join('')}${T(28, 42, '0', 'd-dim d-small d-mid')}${T(28, 92, '1', 'd-dim d-small d-mid')}${T(28, 142, '2', 'd-dim d-small d-mid')}${T(212, 60, 'cell 5', 'd-bold')}${T(212, 86, 'row: 5 / 3 = 1', 'd-text')}${T(212, 110, 'column: 5 % 3 = 2', 'd-text')}`
      }
    ],
    steppers: [
      {
        id: 'scan', viewBox: '0 0 360 180', title: 'From the last move',
        desc: 'Last move is the middle. Right and left: no X. Down and up: no. Diagonal down right: X, up left: X. Three in a row.',
        svg: frames([
          ['The last X was played in the middle. Only lines through this cell are interesting.', [], 'last move: 4'],
          ['Direction right, and back to the left: no further X. Count: 1.', [3, 5], 'right and left: 1'],
          ['Direction down and up: count 1.', [1, 7], 'down and up: 1'],
          ['Down right: an X. Up left: another one. Count: 3. X has won.', [0, 8], 'diagonal: 3']
        ].map(([t, hi, label], k) => [t, `${['X', 'O', '', 'O', 'X', '', '', '', 'X'].map((m, i) => B(20 + (i % 3) * 52, 12 + Math.floor(i / 3) * 52, 46, 46, i === 4 ? 'f-yellow' : hi.includes(i) ? (k === 3 ? 'f-green' : 'f-blue') : 'f-grey', m)).join('')}${T(200, 90, label, 'd-bold')}`]))
      }
    ],
    demos: [
      {
        title: 'Play and go back',
        intro: 'Choose the size, play, and use Undo and Redo.',
        markup: `<div class="demo-controls"><label>Size <select class="tt-n"><option>3</option><option>4</option><option>5</option></select></label><button type="button" class="tt-u">Undo</button><button type="button" class="tt-r">Redo</button></div><div class="demo-stage"><div class="tt-b" role="group" aria-label="Board"></div><p>moves: <b class="tt-m"></b></p></div><p class="demo-readout tt-s" aria-live="polite"></p>`,
        css: `.tt-b{display:grid;gap:4px;justify-content:start}.tt-b button{width:44px;height:44px;font-size:20px;font-weight:bold;padding:0;border:1px solid var(--line);background:var(--card);color:var(--text)}.tt-b .win{background:var(--accent);color:var(--card)}`,
        js(root, G) {
          const $ = s => root.querySelector(s); let n = 3, moves = [], at = 0;
          function win(b, last) { if (last === undefined) return null; const R = Math.floor(last / n), C = last % n; for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const l = [last]; for (const w of [1, -1]) { let r = R + dr * w, c = C + dc * w; while (r >= 0 && r < n && c >= 0 && c < n && b[r * n + c] === b[last]) { l.push(r * n + c); r += dr * w; c += dc * w; } } if (l.length >= n) return l; } return null; }
          function draw() { const p = moves.slice(0, at), b = Array(n * n).fill(''); p.forEach((c, i) => { b[c] = i % 2 ? 'O' : 'X'; }); const l = win(b, p.at(-1)), box = $('.tt-b'), f = [...box.children].indexOf(document.activeElement); box.style.gridTemplateColumns = 'repeat(' + n + ', 44px)'; box.replaceChildren(...b.map((m, i) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = m; x.setAttribute('aria-label', 'Row ' + (Math.floor(i / n) + 1) + ', column ' + (i % n + 1) + ', ' + (m || 'empty')); if (l?.includes(i)) x.className = 'win'; x.addEventListener('click', () => { if (l || m) return; moves = [...p, i]; at = moves.length; draw(); }); return x; })); if (f >= 0) box.children[f]?.focus(); $('.tt-m').textContent = '[' + moves.join(', ') + '], at = ' + at; $('.tt-u').disabled = !at; $('.tt-r').disabled = at === moves.length; G.put($('.tt-s'), l ? b[l[0]] + ' has won.' : at === n * n ? 'Draw.' : 'Next: ' + (at % 2 ? 'O' : 'X')); }
          $('.tt-u').addEventListener('click', () => { at--; draw(); }); $('.tt-r').addEventListener('click', () => { at++; draw(); }); $('.tt-n').addEventListener('change', e => { n = +e.target.value; moves = []; at = 0; draw(); }); draw();
        },
        read: 'Go back two moves and play something else: the list becomes shorter.'
      }
    ],
    prereqs: [['js-objects-arrays', 'arrays and copies'], ['keyboard-navigation-focus', 'keyboard and focus'], ['big-o-basics', 'how work grows']],
    related: ['refactor-form-usereducer', 'keyboard-navigation-focus', 'big-o-basics', 'accessibility-basics', 'todo-list', 'memory-game'],
    staff: [
      'A computer player is only another sender of the same action.',
      'For two phones, the server owns the list and runs the same reducer.',
      'Counters are quicker than walking, but they cannot do "four in a row" and must follow each undo.',
      'A list of events with a computed present is a design for much more than games.'
    ],
    sources: [
      ['React Docs: Tutorial, Tic-Tac-Toe', 'https://react.dev/learn/tutorial-tic-tac-toe'],
      ['React Docs: useReducer', 'https://react.dev/reference/react/useReducer'],
      ['W3C APG: Grid pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/grid/'],
      ['W3C APG: Developing a keyboard interface, roving tabindex', 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/'],
      ['MDN: aria-disabled', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-disabled'],
      ['Wikipedia: Tic-tac-toe, number of possible games', 'https://en.wikipedia.org/wiki/Tic-tac-toe']
    ],
    portal: {
      good: ['Store the list of moves and a position in it; board, next player, winner and draw are computed, so going back is a smaller number and playing from there cuts off the rest.', 'Only the last move can finish a line: walk in four directions, each both ways, with row and column. Works for N by N.'],
      code: { lang: 'js', tags: ['react', 'algorithms', 'state'], src: "function winningLine(board, n, last) {\n  const row = Math.floor(last / n), col = last % n;\n  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {\n    const line = [last];\n    for (const way of [1, -1]) {                       // both ways\n      let r = row + dr * way, c = col + dc * way;\n      while (r >= 0 && r < n && c >= 0 && c < n && board[r * n + c] === board[last]) {\n        line.push(r * n + c);\n        r += dr * way; c += dc * way;\n      }\n    }\n    if (line.length >= n) return line;\n  }\n  return null;\n}" }
    }
  });
})();
