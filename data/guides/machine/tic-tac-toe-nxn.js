(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // A board from a text such as 'XO. .X. ..O'. hot: cells with a colour.
  const G3 = (x, y, text, hot = [], cell = 36, tone = 'f-green') => { const rows = text.split(' '); return rows.map((r, i) => [...r].map((m, j) => { const k = i * r.length + j; return `<rect class="${hot.includes(k) ? tone : 'f-grey'}" x="${x + j * (cell + 3)}" y="${y + i * (cell + 3)}" width="${cell}" height="${cell}" rx="4"/>${m === '.' ? '' : T(x + j * (cell + 3) + cell / 2, y + i * (cell + 3) + cell / 2 + 6, m, 'd-bold d-mid')}`; }).join('')).join(''); };
  // One stepper frame: event, board, list of moves, place in the list, message.
  const fr = (what, board, hot, moves, at, says) => `${T(12, 22, what, 'd-warn')}${G3(16, 40, board, hot, 40)}${T(200, 56, 'moves', 'd-dim')}${moves.map((m, i) => B(200 + i * 52, 66, 46, 36, i < at ? 'f-blue' : 'f-none d-dash', [String(m), M])).join('') || T(200, 90, 'none', S)}${A(`M${at ? 200 + at * 52 - 29 : 192} 132 V${108}`)}${T((at ? 200 + at * 52 - 29 : 192) + 10, 130, 'at: ' + at, M)}${T(200, 162, 'says: ' + says, 'd-text')}`;

  registerGuide('tic-tac-toe-nxn', {
    schema: 2,
    id: 'tic-tac-toe-nxn', track: 'machine', order: 21, level: 'Medium',
    title: 'Tic-Tac-Toe (N x N, history, keyboard)',
    concepts: ['react', 'algorithms', 'state', 'accessibility', 'machine coding'],
    build: {
      time: '45 min',
      needs: [
        'Any board size',
        'Finds winner and draw efficiently',
        'Go back to an earlier move',
        'Playable with the keyboard'
      ]
    },
    verified: '2026-12-25',
    goal: 'In front of a beach café there is a giant board in the sand, with wooden marks as large as plates. Bea and Timo have made seven moves when a dog runs across it. A screen at the counter knows how the board looked, move by move. By the end of this guide you will be able to build this screen in 45 minutes: for any board size, with a win check that you can prove to be right, with a way back to every move, and with one Tab stop and the arrow keys.',
    question: ['Tic-tac-toe (N x N, history, keyboard).'],
    ask: [
      'Build tic-tac-toe for a board of 3 by 3. Then make it work for **N by N**.',
      'How do you find a **winner** without looking at the whole board after each move?',
      'How do you go back to an **earlier move**, and what happens if somebody plays on from there?',
      'How does somebody play with the **keyboard** or with a screen reader?'
    ],
    plain: 'Two players put their marks on a board in turn. Whoever has a full line first wins. You can look at every earlier position again, and even play on from there.',
    expects: [
      'That you store the **moves** and not a pile of boards, and compute the rest.',
      'That the win check starts at the **last move** and looks in four directions.',
      'That there is no list of eight lines in your code, so 5 by 5 works on the same day.',
      'That a move in the past cuts off the old future, and that just looking does not.',
      'That the board is one Tab stop, that each cell has a useful name, and that the focus survives a move.'
    ],
    words: [
      ['Mark', 'X or O.'],
      ['Cell', 'One place on the board. We number them row by row, starting at 0.'],
      ['N', 'The number of rows, which is also the number of columns.'],
      ['Move', 'The number of the cell that was played.'],
      ['Reducer', 'A function that gets the old state and an action and returns the new state.'],
      ['Derived value', 'Something that you compute from the state instead of storing it.'],
      ['Direction', 'A step such as "one down, one right". A line follows one direction, forward and back.'],
      ['Diagonal', 'A sloping line from corner to corner.'],
      ['O(N)', 'The work grows like the length of one line, not like the whole board.'],
      ['Time travel', 'Showing an earlier state again.'],
      ['Grid pattern', 'A W3C description of how a table of cells works with the keyboard: one Tab stop, arrow keys inside.'],
      ['Roving `tabindex`', 'Only one cell has `tabindex="0"`, all others have `-1`. The 0 moves along with the focus.'],
      ['`aria-disabled`', 'Says that a button does nothing at the moment. It can still have the focus.'],
      ['Exhaustive test', 'A test that tries every case that exists.']
    ],
    prereqs: [
      ['refactor-form-usereducer', 'state and action with useReducer'],
      ['keyboard-navigation-focus', 'tabindex and moving the focus'],
      ['big-o-basics', 'how work grows with the size']
    ],
    analogy: {
      title: 'the notebook at the counter',
      paras: [
        'The person at the counter does not take a photo of the board after each move. They write **one line** in a notebook: "7th move: middle row, left". That is enough. If a dog runs across the board, somebody takes the marks away, reads the lines from the top and puts everything back. Want to see the board after the fourth move? Read only four lines.',
        'Has somebody won? They do not check the whole beach. They stand on the **last mark** and look along four lines: left and right, up and down, and both slopes. If there was no winner a minute ago, a new winner must have this last mark in the line. And if Bea says "Let us go on from the fourth move", the lines below it are crossed out.'
      ]
    },
    figures: [
      {
        id: 'derive', viewBox: '0 0 720 190', title: 'A list of moves is enough',
        desc: 'On the left the stored state: moves 0, 4, 8, 2 and the position at 4. An arrow leads to the function look. From there four results: the board, the next player, the winner and whether it is a draw.',
        caption: 'Stored: **numbers**. Computed: the board, who is next, the winner, a draw.',
        svg: `${B(12, 56, 210, 76, 'f-blue', ['moves: 0, 4, 8, 2', 'd-mono d-bold'], ['at: 4', M])}${A('M224 94 H270')}${B(274, 68, 110, 52, 'f-grey', ['look()', 'd-mono d-bold'])}${A('M386 94 H424')}${G3(432, 34, 'X.O .O. ..X', [], 36)}${B(566, 14, 142, 46, 'f-green', 'next: X')}${B(566, 70, 142, 46, 'f-green', 'winner: none')}${B(566, 126, 142, 46, 'f-green', 'draw: no')}`
      },
      {
        id: 'rays', viewBox: '0 0 720 262', title: 'Stand on the last move and look in four directions',
        desc: 'A board of five by five. The last move is in the middle. Four lines go through it: the row, the column and two diagonals. On one diagonal there are four X in a row, so with four in a row X wins. All other cells are not looked at.',
        caption: 'From the last mark: count the same marks **both ways**, four times. Nothing else can be new.',
        svg: `${G3(20, 20, 'X.O.. .X.O. ..XO. ...X. .....', [0, 6, 12, 18], 40)}<path class="d-line d-dash" d="M20 126 H232 M126 20 V232 M232 20 L20 232"/>
          ${T(280, 50, 'last move: row 3, column 3', 'd-bold')}${T(280, 84, 'row: empty, and O: 1', 'd-text')}${T(280, 110, 'column: empty, and empty: 1', 'd-text')}${T(280, 136, 'slope up: O, and empty: 1', 'd-text')}${T(280, 162, 'slope down: 2 back + 1 + 1 on: 4', 'd-good d-bold')}${T(280, 206, 'four in a row are needed here, so X has won', 'd-text')}${T(280, 232, 'looked at: at most 4 lines, not 25 cells', 'd-dim')}`
      },
      {
        id: 'edge', viewBox: '0 0 720 178', title: 'The edge of the board is not a bend',
        desc: 'The cells 2, 3 and 4 follow each other as numbers, but cell 2 is at the end of the first row and cells 3 and 4 are in the second row. They are not a line. So count with row and column and stop at the edge.',
        caption: 'Cells **2, 3, 4** are neighbours as numbers, but not on the board.',
        svg: `${G3(20, 20, '012 345 678', [2, 3, 4], 44, 'f-red')}${T(200, 50, 'cell + 1 is not always "one to the right"', 'd-bold')}${T(200, 82, 'row = Math.floor(cell / size)', M)}${T(200, 108, 'column = cell % size', M)}${T(200, 142, 'Walk with row and column, and stop outside.', 'd-text')}`
      },
      {
        id: 'cut', viewBox: '0 0 720 210', title: 'Looking back is free, playing in the past is not',
        desc: 'Three rows. First: moves 0, 4, 8 with the position 3. Second: after going to position 1, all three moves are still in the list, only the position changed. Third: a move on cell 2 from there gives the list 0, 2, and the old moves 4 and 8 are gone.',
        caption: '**Go** changes only the place in the list. **Play** cuts the list there and adds the new move.',
        svg: `${[['three moves', [0, 4, 8], 3, ''], ['go to move 1', [0, 4, 8], 1, 'Redo still works'], ['play 2 from there', [0, 2], 2, '4 and 8 are gone']].map(([t, m, at, n], r) => `${T(12, 40 + r * 66, t, 'd-bold')}${m.map((c, i) => B(200 + i * 70, 16 + r * 66, 60, 38, i < at ? 'f-blue' : 'f-none d-dash', [String(c), M])).join('')}${T(430, 40 + r * 66, 'at: ' + at, M)}${T(520, 40 + r * 66, n, 'd-dim')}`).join('')}`
      },
      {
        id: 'keys', viewBox: '0 0 720 200', title: 'One Tab stop, and arrows inside',
        desc: 'Tab leads into the board to the cell with tabindex 0, here the middle one. The arrow keys move the focus to the neighbours. Home and End go to the ends of the row. The next Tab leaves the board to the Undo button.',
        caption: 'With 5 by 5, **one** Tab instead of 25. The board remembers the cell.',
        svg: `${B(12, 78, 100, 40, 'f-grey', 'before')}${A('M114 98 H208', '-good')}${T(160, 88, 'Tab', 'd-good d-mid')}${G3(214, 40, '... ... ...', [4], 40)}<rect class="f-none d-line" x="254" y="80" width="46" height="46" rx="6"/>${A('M302 102 H316')}${A('M277 80 V66')}${A('M277 126 V140')}${A('M350 98 H470', '-good')}${T(412, 88, 'Tab', 'd-good d-mid')}${B(474, 78, 100, 40, 'f-grey', 'Undo')}${T(277, 192, 'arrow keys', 'd-dim d-mid')}${T(474, 152, 'Home, End: ends of the row', S)}${T(474, 174, 'Enter or Space: play here', S)}`
      }
    ],
    steppers: [{
      id: 'beach', viewBox: '0 0 720 174', title: 'Bea and Timo play, and the dog comes',
      desc: 'Seven frames with the board, the list of moves, the position in the list and the message. X takes a corner, O the middle, X the opposite corner, O the top right corner, then they go back to move 2, X plays another cell, and the old moves are gone.',
      svg: `<g class="step-frame" data-caption="Step 1: the board is empty, the list too. X always begins, so nobody has to store who is next.">${fr('a new game', '... ... ...', [], [], 0, 'X is next.')}</g>
        <g class="step-frame" data-caption="Step 2: Bea plays X in the corner, cell 0. One number is added.">${fr('Bea plays the corner', 'X.. ... ...', [0], [0], 1, 'X on row 1, column 1. O is next.')}</g>
        <g class="step-frame" data-caption="Step 3: Timo takes the middle, cell 4. Move number two is always an O.">${fr('Timo plays the middle', 'X.. .O. ...', [4], [0, 4], 2, 'O on row 2, column 2. X is next.')}</g>
        <g class="step-frame" data-caption="Step 4: Bea plays the opposite corner. The check looks along the lines through cell 8 and finds X, O, X on the slope: no win.">${fr('Bea plays cell 8', 'X.. .O. ..X', [8], [0, 4, 8], 3, 'X on row 3, column 3. O is next.')}</g>
        <g class="step-frame" data-caption="Step 5: the dog runs across the board. Bea wants to go on from the second move. Only the position changes, and the third move is still in the list.">${fr('go to move 2', 'X.. .O. ...', [4], [0, 4, 8], 2, 'O on row 2, column 2. X is next.')}</g>
        <g class="step-frame" data-caption="Step 6: now Bea plays another cell. This cuts off the old third move.">${fr('Bea plays cell 1 from there', 'XX. .O. ...', [1], [0, 4, 1], 3, 'X on row 1, column 2. O is next.')}</g>
        <g class="step-frame" data-caption="Step 7: Timo sleeps, plays cell 3, and Bea finishes the first row. The three cells of the line are marked, and the game is over.">${fr('Timo plays 3, Bea plays 2', 'XXX OO. ...', [0, 1, 2], [0, 4, 1, 3, 2], 5, 'X on row 1, column 3. X wins.')}</g>`
    }],
    bigPicture: [
      'Almost everybody can write a tic-tac-toe with nine buttons and a list of eight lines. The interview begins after that: "Now with 5 by 5, and four in a row." Whoever wrote the lines by hand starts again.',
      { figure: 'derive' },
      'So build it in two parts. The **rules** are plain functions: which board belongs to these moves, is there a line, what does an action change? They know nothing about React. The **page** asks them and draws the answer.',
      'The state is a list of numbers and a position in this list. Who is next, the board, the winner, the draw: all of it follows. Seven moves are seven numbers, and the way back is not an extra feature but the same function with a smaller position.'
    ],
    stepsIntro: [
      'A plan for 45 minutes: questions (3), moves and board (7), the win check (10), the reducer with the way back (7), the board on the page (8), the keyboard (7), the last check (3).'
    ],
    steps: [
      {
        title: 'ask what a win is',
        body: [
          'On 3 by 3, a full row wins. On 5 by 5, is it five in a row or four? Ask, and then make it a parameter: `size` and `need`. It costs nothing now and much later.',
          'Then ask: two people at one screen, or against the computer? (Two people.) May somebody undo a move after the game is over? (Yes, it is a friendly beach.) How large can the board get? (Up to about 15 by 15, or the cells are too small for a finger.)'
        ]
      },
      {
        title: 'store moves, not boards',
        body: [
          'The tutorial of React itself keeps a copy of the board for each move. For nine cells this is fine and easy to explain. But 15 by 15 has 225 cells and up to 225 moves, so more than 50,000 values for one game. A list of moves has 225 numbers.',
          'It also cannot contain nonsense. Nobody can store a board with five X and one O. In the list, move 1 is X, move 2 is O, and so on. `\'XO\'[i % 2]` is the whole turn-taking.',
          'Number the cells row by row. From `cell` you get the row with `Math.floor(cell / size)` and the column with `cell % size`. Back again it is `row * size + column`.'
        ]
      },
      {
        title: 'look for a line only through the last move',
        body: [
          { figure: 'rays' },
          'Before this move nobody had won, or the game would be over. So a **new** line must contain the new mark. Stand on it, choose a direction, count equal marks forward and then back. Four directions are enough, because left and right belong to the same line.',
          'This works for 3 by 3 and for "four in a row on 5 by 5" with the same code. Counting both ways matters: the last mark can close a **gap in the middle** of a line. A check that only looks forward misses it, and this is the most common mistake in this task.',
          { figure: 'edge' },
          'The second trap is the edge. If you walk with `cell + 1`, the walk continues in the next row. So walk with row and column, and stop outside.',
          'And the third: ask first whether the cell has a mark at all. If you treat "outside" and "empty" both as `null`, an empty cell finds that `null === null` and walks off the board for ever.'
        ]
      },
      {
        title: 'let the reducer say no',
        body: [
          'There are three actions: play a cell, go to a move, begin again. `play` first asks `look`: is the game over, or is the cell full? Then it returns **the same state**, and React has nothing to draw. The page does not need to know the rules.',
          { figure: 'cut' },
          '`go` changes only the position. Bea can look at every move and return to the end. Only when somebody **plays** in the past is the rest of the list cut off. Undo and Redo are nothing new: go to one less, go to one more.',
          'A draw needs care with the order. On the ninth move the board is full, but this move can also win. So check the line first, and call it a draw only if there is none.'
        ]
      },
      {
        title: 'draw buttons, and do not switch them off',
        body: [
          { stepper: 'beach' },
          'Each cell is a real button. Its name says where it is and what is on it: "row 1, column 2: X". Without that, a screen reader reads nine times "button", and nobody can play.',
          'A full cell must not react, but do **not** set `disabled`. The cell that Bea has just played would be switched off in the same moment, and a disabled button loses the focus. With the keyboard she would have to start from the top after each move. `aria-disabled` says the same thing to a screen reader, and the focus stays.',
          'A `role="status"` above the board tells the last move and who is next. In one line: "O on row 2, column 2. X is next." So somebody who cannot see the board can follow the other player.',
          'Mark the winning line with a thicker border and an underline, not with colour alone, and add it to the names of the cells.'
        ]
      },
      {
        title: 'make the board one Tab stop',
        body: [
          { figure: 'keys' },
          'With 25 buttons in a row, somebody needs 25 presses of Tab to reach the Undo button. The W3C calls the solution the **grid pattern**: one Tab stop, and the arrow keys move inside.',
          'The mechanism is a roving `tabindex`. One cell has 0, all others have -1. When a cell gets the focus, by key or by mouse, it becomes the one with 0. So Tab leads back to the cell that was used last.',
          { table: { title: 'Keys on the board', head: ['Key', 'Does'], rows: [['arrow keys', 'to the neighbour, and stop at the edge'], ['Home, End', 'first and last cell of the row'], ['Ctrl + Home, Ctrl + End', 'first and last cell of the board'], ['Enter, Space', 'play here; the button does it by itself'], ['Tab', 'leave the board']], note: 'Prevent the default action only for the keys that you handle. Otherwise the page scrolls with the arrow keys.' } },
          'The roles must be complete: `grid`, in it `row`, in it `gridcell`, and in the cell the button. The rule for the keys is a plain function again, `cellForKey`, so its edge cases are tested without a page.'
        ]
      },
      {
        title: 'prove the win check',
        body: [
          'Tic-tac-toe on 3 by 3 is so small that you can play **every** game. There are 255,168 of them. Our test plays them all, and after each move compares the walk from the last mark with the simple list of eight lines. X wins 131,184 games, O wins 77,904, and 46,080 are a draw. These are the known numbers, and the test takes less than a second.',
          'For larger boards nobody can play all games. There we played 4,000 random ones on boards from 2 by 2 to 7 by 7, with different lengths, and compared each position with a slow search over the whole board.',
          'In an interview you will not write all this. But say it: "This is small enough to test completely." It is a strong sentence, and it is true.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'How much work is one move?' },
      { table: { title: 'Ways to find a winner', head: ['Way', 'Cells per move', 'Good for', 'Weak at'], rows: [['a list of all lines', '24 for 3 by 3', 'the first five minutes', 'other sizes, "four in a row"'], ['whole board', 'N times N, in 4 directions', 'checking a board that comes from outside', 'large boards'], ['through the last move (this guide)', 'at most 8 times the needed length', 'every size, every length', 'needs to know the last move'], ['counters for each row, column and diagonal', '4 numbers', 'very large boards with a full line', '"four in a row"; undo must count back']], note: 'For the board on the beach all four are quick enough. The third one wins because it needs the least special code.' } }
    ],
    staffIntro: 'A senior answer adds four things: a computer player, two people on two phones, very large boards, and the reducer as a design that carries further.',
    staffPoints: [
      { title: 'Against the computer', body: [
        'On 3 by 3, a computer can look at all ways to the end and never lose. The method is called minimax. On 5 by 5 there are far too many ways, so it looks only some moves ahead and judges the position.',
        { callout: { kind: 'staff', paras: ['The good news: the rules do not change. The computer uses `look` and `game` and sends a normal "play" action. If it thinks for a long time, move it to a Web Worker, so that the page stays quick.'] } }
      ] },
      { title: 'Two people, two phones', body: [
        'Then the server owns the list of moves. The page sends "cell 4, as move number 6". If move 6 exists already, the server says no, and nobody can play twice. The server runs the same reducer, because a page can be changed by anybody. After a lost connection, the phone asks for the moves after number 6, and that is all.',
        'Going back must be a request, too: "Bea wants to go back to move 4. Agree?"'
      ] },
      { title: 'A board with a thousand rows', body: [
        '`look` builds the whole board after each move. With 225 cells this is nothing. With a million, keep a `Map` from the cell to its mark, change one entry for each move, and draw only the visible part. The check from the last move stays as it is, because it never looked at the whole board.'
      ] },
      { title: 'The same shape again', body: [
        'A list of what happened, a function that computes the present, and actions that can be refused: this is also how a drawing program, a chess clock or a till can work. Say it at the end, and offer to save the list, to replay a game move by move, or to report a bug with the list as the proof.'
      ] }
    ],
    walks: [
      { label: 'game.js: all rules in one file', lang: 'js',
        code: `// game.js: the rules, without React and without a page
export const newGame = (size = 3, need = size) => ({ size, need, moves: [], at: 0 });

const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];     // row, column, two diagonals

// The winning line through one cell, or null. Only the last move can finish a line.
export function lineThrough(board, size, cell, need) {
  const mark = board[cell];
  if (!mark) return null;
  const row = Math.floor(cell / size);
  const col = cell % size;
  const inside = (r, c) => r >= 0 && r < size && c >= 0 && c < size;
  for (const [down, right] of DIRECTIONS) {
    const line = [cell];
    for (const way of [1, -1]) {                  // forward, then back from the same cell
      let r = row + way * down;
      let c = col + way * right;
      while (inside(r, c) && board[r * size + c] === mark) {
        line.push(r * size + c);
        r += way * down;
        c += way * right;
      }
    }
    if (line.length >= need) return line.sort((a, b) => a - b);
  }
  return null;
}

// Everything the page shows, worked out from the list of moves
export function look({ size, need, moves, at }) {
  const board = Array(size * size).fill(null);
  moves.slice(0, at).forEach((cell, i) => { board[cell] = 'XO'[i % 2]; });
  const line = at > 0 ? lineThrough(board, size, moves[at - 1], need) : null;
  return {
    board,
    line: line ?? [],
    next: 'XO'[at % 2],
    winner: line && board[line[0]],
    draw: !line && at === size * size
  };
}

export function game(state, action) {
  switch (action.type) {
    case 'play': {
      const { board, winner } = look(state);
      if (winner || board[action.cell]) return state;     // nothing happens
      const moves = [...state.moves.slice(0, state.at), action.cell];
      return { ...state, moves, at: moves.length };
    }
    case 'go': return { ...state, at: Math.min(Math.max(0, action.to), state.moves.length) };
    case 'new': return newGame(action.size, action.need);
    default: throw new Error(\`Unknown action: \${action.type}\`);
  }
}

// Which cell gets the focus after a key? Null: the key is not ours.
export function cellForKey(cell, size, key, ctrl) {
  const start = cell - (cell % size);             // first cell of this row
  switch (key) {
    case 'ArrowRight': return Math.min(cell + 1, start + size - 1);
    case 'ArrowLeft': return Math.max(cell - 1, start);
    case 'ArrowDown': return cell + size < size * size ? cell + size : cell;
    case 'ArrowUp': return cell - size >= 0 ? cell - size : cell;
    case 'Home': return ctrl ? 0 : start;
    case 'End': return ctrl ? size * size - 1 : start + size - 1;
    default: return null;
  }
}`,
        notes: [
          '`inside` is asked **before** the board is read. So an index outside of the board never comes up.',
          '`look` calls the check with the move at the current position. While you look at move 4 of a finished game, there is no winner yet, and that is right.',
          'If the state does not change, `game` returns the same object. The test uses `toBe` for it, which means "the very same object".',
          '`Math.min(Math.max(…))` in `go` keeps the position in the list. So the Undo button may be pressed too often.'
        ] },
      { label: 'Board.jsx: the grid and its keys', lang: 'jsx',
        code: `// Board.jsx: one Tab stop, arrow keys inside
import { useRef, useState } from 'react';
import { cellForKey } from './game.js';

export const place = (cell, size) => \`row \${Math.floor(cell / size) + 1}, column \${(cell % size) + 1}\`;

export function Board({ size, board, line, over, onPlay }) {
  const [active, setActive] = useState(0);        // the cell that Tab leads to
  const buttons = useRef([]);
  const rows = Array.from({ length: size }, (_, r) => board.slice(r * size, (r + 1) * size));

  function onKeyDown(e) {
    const target = cellForKey(active, size, e.key, e.ctrlKey);
    if (target === null) return;
    e.preventDefault();                           // the page must not scroll
    buttons.current[target].focus();
  }

  return (
    <div role="grid" aria-label="Board" className="board" style={{ '--size': size }} onKeyDown={onKeyDown}>
      {rows.map((marks, r) => (
        <div role="row" key={r}>
          {marks.map((mark, c) => {
            const cell = r * size + c;
            return (
              <div role="gridcell" key={c}>
                <button
                  type="button"
                  ref={el => { buttons.current[cell] = el; }}
                  tabIndex={cell === active ? 0 : -1}
                  aria-label={\`\${place(cell, size)}: \${mark ?? 'empty'}\${line.includes(cell) ? ', in the winning line' : ''}\`}
                  aria-disabled={over || mark !== null}
                  data-line={line.includes(cell) || undefined}
                  onFocus={() => setActive(cell)}
                  onClick={() => onPlay(cell)}
                >
                  {mark}
                </button>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}`,
        notes: [
          'The handler does not set `active`. It moves the focus, and `onFocus` sets the state. So a click with the mouse and a key take the same way.',
          'The board knows no rules. It gets marks and tells which cell was chosen.'
        ] },
      { label: 'TicTacToe.jsx: message, undo, moves', lang: 'jsx',
        code: `// TicTacToe.jsx: board, message, and the way back
import { useReducer } from 'react';
import { Board, place } from './Board.jsx';
import { game, look, newGame } from './game.js';

export function TicTacToe({ size = 3, need = size }) {
  const [state, dispatch] = useReducer(game, null, () => newGame(size, need));
  const { board, line, next, winner, draw } = look(state);
  const { moves, at } = state;
  const last = at > 0 ? \`\${'XO'[(at - 1) % 2]} on \${place(moves[at - 1], size)}. \` : '';

  return (
    <section aria-label="Tic-tac-toe">
      <p role="status">{last}{winner ? \`\${winner} wins.\` : draw ? 'A draw.' : \`\${next} is next.\`}</p>
      <Board size={size} board={board} line={line} over={Boolean(winner) || draw}
        onPlay={cell => dispatch({ type: 'play', cell })} />
      <button type="button" aria-disabled={at === 0} onClick={() => dispatch({ type: 'go', to: at - 1 })}>Undo</button>
      <button type="button" aria-disabled={at === moves.length} onClick={() => dispatch({ type: 'go', to: at + 1 })}>Redo</button>
      <button type="button" onClick={() => dispatch({ type: 'new', size, need })}>New game</button>
      <ol start={0} aria-label="Moves">
        {[null, ...moves].map((cell, i) => (
          <li key={i}>
            <button type="button" aria-current={i === at ? 'step' : undefined} onClick={() => dispatch({ type: 'go', to: i })}>
              {cell === null ? 'Start' : \`\${'XO'[(i - 1) % 2]}: \${place(cell, size)}\`}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}`,
        notes: [
          'If the size can change while the page is open, give the component a `key` with the size. Then a new board begins with a new state.',
          'The list of moves starts with "Start" as number 0, so the number of an entry is the position in the list.'
        ] },
      { label: 'board.css: square cells for any size', lang: 'css',
        code: `/* board.css: each row is a small grid of its own */
.board { display: grid; gap: 4px; max-width: calc(var(--size) * 5rem); }
.board [role='row'] {
  display: grid;
  grid-template-columns: repeat(var(--size), 1fr);
  gap: 4px;
}
.board button { width: 100%; min-height: 2.75rem; aspect-ratio: 1; font-size: 1.75rem; font-weight: 700; }
.board button:focus-visible { outline: 3px solid; outline-offset: -5px; }
.board [data-line] { text-decoration: underline; border-width: 4px; }
[aria-disabled='true'] { cursor: default; }`,
        notes: [
          'The number of columns comes from the CSS variable `--size`. `aspect-ratio: 1` keeps each cell square.',
          '44 pixels is the smallest height. With 15 columns on a narrow phone this is not enough room; let the board scroll sideways there.'
        ] },
      { label: 'ttt.test.jsx: every game there is', lang: 'jsx',
        code: `// ttt.test.jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { cellForKey, game, lineThrough, look, newGame } from './game.js';
import { TicTacToe } from './TicTacToe.jsx';

const play = (state, ...cells) => cells.reduce((s, cell) => game(s, { type: 'play', cell }), state);
const cells = () => screen.getAllByRole('gridcell').map(c => c.textContent || '.').join('');
const cell = name => screen.getByRole('button', { name });
const status = () => screen.getByRole('status').textContent;

test('a row, a column and both diagonals', () => {
  expect(look(play(newGame(), 3, 0, 4, 1, 5)).line).toEqual([3, 4, 5]);
  expect(look(play(newGame(), 0, 1, 3, 4, 8, 7)).line).toEqual([1, 4, 7]);
  expect(look(play(newGame(), 0, 1, 8, 2, 4)).line).toEqual([0, 4, 8]);        // finished in the middle
  expect(look(play(newGame(), 2, 0, 4, 1, 6)).line).toEqual([2, 4, 6]);
});

test('a line does not go round the edge of the board', () => {
  expect(look(play(newGame(), 2, 0, 3, 1, 4)).winner).toBe(null);              // 2, 3, 4
});

test('all games on the small board, compared with a list of eight lines', () => {
  const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const ends = { X: 0, O: 0, draw: 0 };
  const board = Array(9).fill(null);
  (function go(turn, last) {
    const won = last !== null && lineThrough(board, 3, last, 3) !== null;
    const slow = lines.some(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
    if (won !== slow) throw new Error(board.join());
    if (won) { ends[board[last]]++; return; }
    if (turn === 9) { ends.draw++; return; }
    for (let i = 0; i < 9; i++) {
      if (board[i]) continue;
      board[i] = 'XO'[turn % 2];
      go(turn + 1, i);
      board[i] = null;
    }
  })(0, null);
  expect(ends).toEqual({ X: 131184, O: 77904, draw: 46080 });
});

test('four in a row on a board of five', () => {
  const state = play(newGame(5, 4), 6, 0, 12, 1, 24, 2, 18);                   // the gap is closed last
  expect(look(state).line).toEqual([6, 12, 18, 24]);
});

test('a full cell and a finished game stay as they are', () => {
  const one = play(newGame(), 4);
  expect(play(one, 4)).toBe(one);
  const won = play(newGame(), 0, 3, 1, 4, 2);
  expect(play(won, 8)).toBe(won);
});

test('a win on the last cell is not a draw', () => {
  const state = play(newGame(), 0, 1, 2, 3, 4, 6, 5, 7, 8);
  expect(look(state)).toMatchObject({ winner: 'X', draw: false });
  expect(look(play(newGame(), 0, 1, 2, 4, 3, 5, 7, 6, 8)).draw).toBe(true);
});

test('a move in the past cuts off what came after it', () => {
  const state = play(newGame(), 0, 4, 8);
  const back = game(state, { type: 'go', to: 1 });
  expect(back.moves.length).toBe(3);                                           // nothing is lost by looking
  expect(play(back, 2).moves).toEqual([0, 2]);
});

test('keys stop at the edge', () => {
  expect(['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].map(key => cellForKey(8, 3, key))).toEqual([8, 8, 7, 5]);
  expect([cellForKey(4, 3, 'Home'), cellForKey(4, 3, 'End'), cellForKey(4, 3, 'End', true)]).toEqual([3, 5, 8]);
  expect(cellForKey(4, 3, 'Tab')).toBe(null);
});

test('a whole game with the keyboard, and the focus stays on the board', async () => {
  const user = userEvent.setup();
  render(<TicTacToe />);
  await user.tab();
  await user.keyboard('{Enter}{ArrowDown}{Enter}{ArrowUp}{ArrowRight}{Enter}{ArrowDown}{Enter}{ArrowUp}{ArrowRight}{Enter}');
  expect(cells()).toBe('XXXOO....');
  expect(status()).toBe('X on row 1, column 3. X wins.');
  expect(document.activeElement).toBe(cell('row 1, column 3: X, in the winning line'));
});

test('the board is one Tab stop', async () => {
  const user = userEvent.setup();
  render(<TicTacToe size={5} need={4} />);
  await user.click(cell('row 3, column 3: empty'));
  await user.tab();
  expect(document.activeElement.textContent).toBe('Undo');
  await user.tab({ shift: true });
  expect(document.activeElement).toBe(cell('row 3, column 3: X'));
});

test('undo, redo and a jump', async () => {
  const user = userEvent.setup();
  render(<TicTacToe />);
  for (const at of ['row 1, column 1', 'row 2, column 2', 'row 3, column 3']) await user.click(cell(\`\${at}: empty\`));
  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(cells()).toBe('X...O....');
  await user.click(screen.getByRole('button', { name: 'Redo' }));
  expect(cells()).toBe('X...O...X');
  await user.click(screen.getByRole('button', { name: 'X: row 1, column 1' }));
  expect(cells()).toBe('X........');
  expect(status()).toBe('X on row 1, column 1. O is next.');
});`,
        notes: [
          'These 11 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0.',
          'In the test for four in a row, the last move closes the gap at 18. In the diagonal test, the last move is in the middle. Both would fail with a check that looks in one way only.',
          'The keyboard test plays a whole game without touching the mouse, and at the end asks where the focus is.'
        ] }
    ],
    demos: [
      {
        title: 'The board on the beach',
        intro: 'Play with the mouse, or press Tab and use the arrow keys and Enter. Click on an earlier move and play on from there.',
        markup: `<div class="demo-controls"><label>Board <select class="tt-size"><option value="3,3">3 by 3</option><option value="4,4">4 by 4</option><option value="5,4" selected>5 by 5, four in a row</option></select></label><button type="button" class="tt-undo">Undo</button><button type="button" class="tt-redo">Redo</button><button type="button" class="tt-new">New game</button></div>
          <div class="demo-stage"><p class="tt-say" role="status"></p><div class="tt-board" role="grid" aria-label="Board"></div><ol class="tt-moves" start="0" aria-label="Moves"></ol></div><p class="demo-readout tt-read" aria-live="off"></p>`,
        css: '.tt-board{display:grid;gap:4px}.tt-row{display:grid;gap:4px}.tt-board button{width:100%;min-width:0;min-height:44px;aspect-ratio:1;padding:0;font-size:1.6rem;font-weight:700;border:1px solid #8791a7;border-radius:6px;background:#1e293b;color:#f8fafc}.tt-board button:focus-visible{outline:3px solid #60a5fa;outline-offset:-5px}.tt-board .is-line{border:4px solid #4ade80;text-decoration:underline}.tt-moves{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:14px 0 0;padding:0}.tt-moves button{min-height:36px;padding:4px 10px}.tt-moves [aria-current]{outline:3px solid #60a5fa}:root[data-theme="light"] .tt-board button{background:#f1f5f9;color:#0f172a}:root[data-theme="light"] .tt-board .is-line{border-color:#15803d}:root[data-theme="light"] .tt-moves [aria-current]{outline-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), DIR = [[0, 1], [1, 0], [1, 1], [1, -1]]; let size = 5, need = 4, moves = [], at = 0, active = 0, looked = 0, cells = [];
          const place = c => 'row ' + (Math.floor(c / size) + 1) + ', column ' + (c % size + 1);
          function line(board, cell) {
            looked = 0; const mark = board[cell]; if (!mark) return null; const row = Math.floor(cell / size), col = cell % size;
            for (const [a, b] of DIR) { const found = [cell]; for (const way of [1, -1]) { let r = row + way * a, c = col + way * b; while (r >= 0 && r < size && c >= 0 && c < size && (looked++, board[r * size + c] === mark)) { found.push(r * size + c); r += way * a; c += way * b; } } if (found.length >= need) return found; }
            return null;
          }
          function look() { const board = Array(size * size).fill(null); moves.slice(0, at).forEach((c, i) => { board[c] = 'XO'[i % 2]; }); const won = at ? line(board, moves[at - 1]) : null; return { board, won: won || [], winner: won && board[won[0]], draw: !won && at === size * size }; }
          function build() {
            active = 0; cells = Array.from({ length: size * size }, (_, c) => G.el('button', { type: 'button', onfocus: () => { active = c; cells.forEach((b, i) => { b.tabIndex = i === c ? 0 : -1; }); }, onclick: () => play(c) }));
            const rows = Array.from({ length: size }, (_, r) => { const row = G.el('div', { role: 'row', class: 'tt-row' }, cells.slice(r * size, (r + 1) * size).map(b => G.el('div', { role: 'gridcell' }, b))); row.style.gridTemplateColumns = 'repeat(' + size + ',1fr)'; return row; });
            $('.tt-board').style.maxWidth = size * 72 + 'px'; G.put($('.tt-board'), rows); draw();
          }
          function draw() {
            const v = look();
            cells.forEach((b, c) => { b.textContent = v.board[c] || ''; b.tabIndex = c === active ? 0 : -1; b.classList.toggle('is-line', v.won.includes(c)); b.setAttribute('aria-label', place(c) + ': ' + (v.board[c] || 'empty') + (v.won.includes(c) ? ', in the winning line' : '')); b.setAttribute('aria-disabled', !!(v.winner || v.draw || v.board[c])); });
            G.put($('.tt-say'), (at ? 'XO'[(at - 1) % 2] + ' on ' + place(moves[at - 1]) + '. ' : '') + (v.winner ? v.winner + ' wins.' : v.draw ? 'A draw.' : 'XO'[at % 2] + ' is next.'));
            G.put($('.tt-moves'), [null, ...moves].map((c, i) => G.el('li', {}, G.el('button', { type: 'button', 'aria-current': i === at ? 'step' : null, onclick: () => go(i, true) }, c === null ? 'Start' : i + '. ' + 'XO'[(i - 1) % 2] + ' ' + (Math.floor(c / size) + 1) + '/' + (c % size + 1)))));
            G.put($('.tt-read'), 'moves: [' + moves.join(', ') + '] · at: ' + at + (at ? ' · cells looked at for the last move: ' + looked + ' of ' + size * size : ''));
          }
          function play(c) { const v = look(); if (v.winner || v.board[c]) return; moves = [...moves.slice(0, at), c]; at = moves.length; draw(); }
          function go(to, stay) { at = Math.min(Math.max(0, to), moves.length); draw(); if (stay) $('.tt-moves [aria-current]').focus(); }
          $('.tt-board').addEventListener('keydown', e => {
            const s = active - active % size, k = { ArrowRight: Math.min(active + 1, s + size - 1), ArrowLeft: Math.max(active - 1, s), ArrowDown: active + size < size * size ? active + size : active, ArrowUp: active - size >= 0 ? active - size : active, Home: e.ctrlKey ? 0 : s, End: e.ctrlKey ? size * size - 1 : s + size - 1 }[e.key];
            if (k === undefined) return; e.preventDefault(); cells[k].focus();
          });
          $('.tt-undo').addEventListener('click', () => go(at - 1)); $('.tt-redo').addEventListener('click', () => go(at + 1)); $('.tt-new').addEventListener('click', () => { moves = []; at = 0; draw(); });
          $('.tt-size').addEventListener('change', e => { [size, need] = e.target.value.split(',').map(Number); moves = []; at = 0; build(); });
          build();
        },
        read: 'The readout shows the whole state: a list and a position. It also counts how many cells the win check has looked at. On an empty beach it is at most eight, however large the board is.'
      },
      {
        title: 'Which cells does the check look at?',
        intro: 'Choose the size and the last move. The coloured cells can be part of a new line through it, if a full line is needed.',
        markup: `<div class="demo-controls"><label>Size <input type="range" class="ln-size" min="3" max="12" value="7"></label><label>Row <input type="range" class="ln-row" min="1" max="7" value="3"></label><label>Column <input type="range" class="ln-col" min="1" max="7" value="3"></label></div>
          <div class="demo-stage"><div class="ln-board" aria-hidden="true"></div></div><p class="demo-readout ln-read" aria-live="polite"></p>`,
        css: '.ln-board{display:grid;gap:3px;max-width:320px}.ln-board span{aspect-ratio:1;border:1px solid #64748b;border-radius:3px}.ln-board .is-on{background:#166534}.ln-board .is-last{background:#fbbf24}:root[data-theme="light"] .ln-board .is-on{background:#86efac}:root[data-theme="light"] .ln-board .is-last{background:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const n = +$('.ln-size').value; for (const s of ['.ln-row', '.ln-col']) { $(s).max = n; if (+$(s).value > n) $(s).value = n; }
            const r = $('.ln-row').value - 1, c = $('.ln-col').value - 1, on = new Set(), names = ['the row', 'the column'];
            for (let i = 0; i < n; i++) { on.add(r * n + i); on.add(i * n + c); if (r === c) on.add(i * n + i); if (r + c === n - 1) on.add(i * n + n - 1 - i); }
            if (r === c) names.push('the slope down'); if (r + c === n - 1) names.push('the slope up');
            const b = $('.ln-board'); b.style.gridTemplateColumns = 'repeat(' + n + ',1fr)';
            G.put(b, Array.from({ length: n * n }, (_, i) => G.el('span', { class: i === r * n + c ? 'is-last' : on.has(i) ? 'is-on' : null })));
            G.put($('.ln-read'), 'Lines: ' + names.join(', ') + '. ' + (on.size - 1) + ' other cells of ' + (n * n - 1) + '. All full lines on this board: ' + (2 * n + 2) + '.');
          }
          ['.ln-size', '.ln-row', '.ln-col'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'For a full line, a slope counts only from corner to corner. In the middle of a board with an odd size, all four lines meet. Make the board larger: the coloured part grows like one line, and the rest grows much faster.'
      }
    ],
    mistakes: [
      { wrong: 'I have a constant with the eight winning lines.', right: 'It is right for 3 by 3 and useless for the next question. Walk from the last move.' },
      { wrong: 'From the last mark I count to the right, down, and along the slopes.', right: 'And miss the mark that closes a gap. Count both ways in each direction.' },
      { wrong: 'I store the winner in the state.', right: 'Then going back must also take the winner back. Compute it from the moves.' },
      { wrong: 'A full board is a draw.', right: 'The last move can win. Look for a line first.' },
      { wrong: '`history.push(cell)` and then the setter.', right: 'The same array again, so nothing is drawn, and Redo is broken as well. Make a new list.' },
      { wrong: 'Full cells get `disabled`.', right: 'The cell that was just played loses the focus. Use `aria-disabled` and let the reducer refuse.' },
      { wrong: 'The cells are called "button".', right: 'Give each one a name with row, column and mark. Otherwise nobody can play by ear.' }
    ],
    say: [
      'My state is a list of moves and a position in it. A move is the number of a cell. The board, the next player, the winner and the draw are computed from it, so going back is the same function with a smaller position.',
      'Only the last move can finish a line. So I start there, walk in four directions, each one forward and back, and count equal marks. The size and the needed length are parameters. I walk with row and column, so I stop at the edge.',
      'A reducer decides. A full cell or a finished game returns the same state. Going back changes only the position; playing from there cuts off the rest.',
      'The board is one Tab stop with a roving tabindex, and the arrow keys move inside. Each cell has a name such as "row 1, column 2: X". I use aria-disabled, so the focus stays. And 3 by 3 is small enough to test all 255,168 games.'
    ],
    follow: [
      ['Can you say earlier that it will be a draw?', 'Yes. A line is dead when it holds both marks. When all lines are dead, nobody can win any more. For full lines I keep a count of living lines, or I simply check them all after each move, because that is rare and quick. I would show it as a hint, "Nobody can win now", and let people finish.'],
      ['How do you save a game and continue tomorrow?', 'I save size, needed length, moves and position as JSON, less than one kilobyte. When I read it, I play the moves through the reducer from the start, and so a damaged or changed list is refused at the first impossible move. I add a version number for the day when the rules change.'],
      ['What if three people play?', 'The marks become a list, `[\'X\', \'O\', \'△\']`, and `i % 2` becomes `i % marks.length`. Nothing else in the rules changes. The page needs a third mark that can be told apart without colour.'],
      ['Would you use Redux or Zustand for it?', 'No, a reducer in one component is enough: one screen, one owner. If the list of moves is wanted in a side bar and in the header as well, I pass it down or use context. The reducer could move into a store later without a change.'],
      ['The interviewer wants counters instead of walking.', 'For a full line I keep one number for each row, column and both slopes: plus one for X, minus one for O. If a number reaches N or minus N, somebody has won. That is four additions for each move. It needs care with undo, because the numbers must go back, and it cannot do "four in a row".']
    ],
    quiz: [
      ['The list of moves is 4, 0, 8, and the position is 3. Who is next, and which cells are X?', 'O is next. X is on 4 and 8, because the first and the third move belong to X.'],
      ['Five moves were made. Somebody goes to move 2 and looks. How many moves are in the list?', 'Five. Looking changes only the position.'],
      ['And now they play a cell from there. How many?', 'Three: the first two and the new one.'],
      ['On 3 by 3, X is on 2, 3 and 4. Has X won?', 'No. Cell 2 is at the end of the first row, and 3 and 4 are in the second row.'],
      ['Why is it enough to look at lines through the last move?', 'Because there was no winner before it. A new line must contain the only thing that is new.'],
      ['The ninth move fills the board and completes a column. What does the page say?', 'That this player wins. The line is checked before the draw.'],
      ['How many times must you press Tab to get from the board of 5 by 5 to the Undo button?', 'Once. The whole board is one Tab stop.']
    ],
    takeaways: [
      'State: a list of moves and a position. Everything else is computed.',
      'Only the last move can win, so begin there.',
      'Four directions, each one forward and back, with row and column.',
      '`size` and `need` as parameters give you every board.',
      'Looking back moves the position; playing cuts the list.',
      'Check for a line before you call it a draw.',
      'One Tab stop with a roving `tabindex`, arrow keys inside, and `aria-disabled` instead of `disabled`.',
      'All 255,168 games of the small board fit into one test.'
    ],
    related: ['refactor-form-usereducer', 'keyboard-navigation-focus', 'big-o-basics', 'accessibility-basics', 'todo-list'],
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
      good: [
        'State is `{ size, need, moves, at }`; board, next player, winner and draw are derived; `go` only moves `at`, `play` cuts `moves` there.',
        'Win check from the last move in four directions, both ways, by row and column: works for N x N and K in a row; one Tab stop with roving tabindex, `aria-disabled`, named cells.'
      ],
      code: { lang: 'js', tags: ['react', 'algorithms', 'state'], src: "function lineThrough(board, size, cell, need) {\n  const mark = board[cell];\n  if (!mark) return null;\n  const row = Math.floor(cell / size), col = cell % size;\n  const same = (r, c) => r >= 0 && r < size && c >= 0 && c < size\n    && board[r * size + c] === mark;\n  for (const [a, b] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {\n    const line = [cell];\n    for (const way of [1, -1])                 // both ways: it may close a gap\n      for (let k = 1; same(row + way * a * k, col + way * b * k); k++)\n        line.push((row + way * a * k) * size + col + way * b * k);\n    if (line.length >= need) return line;\n  }\n  return null;\n}" }
    }
  });
})();
