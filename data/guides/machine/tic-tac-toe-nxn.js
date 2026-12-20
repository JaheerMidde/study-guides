registerGuide("tic-tac-toe-nxn", {
  id: "tic-tac-toe-nxn",
  track: "machine",
  order: 21,
  level: "Medium",
  title: "Tic-Tac-Toe (N x N, history, keyboard)",
  concepts: ["react", "algorithms", "state", "accessibility", "machine coding"],
  build: {
    time: "45 min",
    needs: [
      "Any board size",
      "Finds winner and draw efficiently",
      "Go back to an earlier move",
      "Playable with the keyboard"
    ]
  },
  goal: "You will be able to build tic-tac-toe for any board size N, detect a winner efficiently (checking only the row, column and diagonals of the last move), detect a draw, keep a move history with time travel, and make the board playable with the keyboard and understandable to screen readers.",
  expects: "Interviewers look for a minimal state (the history of boards and the current move), derived values (current player, winner), a general win check instead of hard-coded lines, an O(N) check per move, immutable updates for history, and an accessible grid.",
  ask: [
    "Build tic-tac-toe for a 3x3 board, then make it work for N x N.",
    "How do you detect a winner efficiently?",
    "How would you add undo or jump to any previous move?",
    "How can a keyboard or screen reader user play?"
  ],
  words: [
    ["Board", "An array of N×N cells, each null, 'X' or 'O'. A flat array with index = row × N + col is simplest."],
    ["Current player", "Derived from the move number: X on even moves, O on odd moves."],
    ["Winner check", "Looking for N identical marks in a row, column or diagonal."],
    ["Last-move check", "Only the row, column and (if on them) diagonals through the latest move can create a new win, so check just those: O(N)."],
    ["Draw", "All cells filled with no winner."],
    ["History", "An array of board snapshots, one per move, enabling undo and time travel."],
    ["Time travel", "Jumping to an earlier move; new moves from there discard the later history."],
    ["Immutable update", "Copying the board before changing a cell, so old snapshots stay intact."],
    ["Derived state", "Winner, current player and status computed from history and the current move."],
    ["Grid semantics", "Cells as buttons in a grid, labelled like 'Row 1, column 2, empty'."],
    ["Roving focus", "Arrow keys move focus between cells; only one cell is in the Tab order."],
    ["Live region", "Announces 'X wins' or 'O to move' politely."]
  ],
  like: [
    "A chess notation sheet",
    "Instead of only remembering the current position, players write down every move. That lets you go back and replay from any point. And to know whether the last move won, you only look along the lines that move touched, not the whole board.",
    [
      ["History", "The notation sheet of every position."],
      ["Time travel", "Replaying from an earlier move."],
      ["Last-move check", "Looking only along the lines the new piece is on."],
      ["Derived player", "Knowing whose turn it is from the move number."]
    ]
  ],
  flow: [
    "State: history of boards and current move index",
    "Derive board, player and winner",
    "Click/Enter: ignore if filled or game over; copy board, place mark, push to history",
    "Check only lines through the last move; detect draw",
    "Keyboard grid navigation, labels and announcements"
  ],
  who: ["history + move index", "derive player and winner", "check last move only", "immutable boards", "accessible grid"],
  read: "Store the history of boards and the current move; derive the board, whose turn it is and the winner. On a move, copy the board, place the mark and append it (cutting off any 'future' history). Check only the row, column and diagonals through the last move for a win in O(N), detect draws, and make cells labelled buttons with arrow-key navigation.",
  explain: [
    "Start with minimal state. Instead of storing board, player and winner separately, store `history` (an array of boards, starting with an empty board) and `move` (which entry is shown). Everything else is derived: `board = history[move]`, `player = move % 2 === 0 ? 'X' : 'O'`, and the winner computed from the board. This avoids state that disagrees, and history makes undo and time travel nearly free.",
    "Use a flat array of N×N cells with index `row * N + col`. When a cell is played, ignore the click if the cell is taken or the game is over; otherwise copy the board (`board.slice()`), set the cell, and set history to `[...history.slice(0, move + 1), next]`, which discards any future boards if the user had travelled back. Then check for a win. For 3x3 you could list the 8 lines, but for N×N a general approach is better, and the efficient trick is that only the row, the column and possibly the two diagonals through the last move can have become winning lines. Checking those is O(N) instead of scanning the whole board. A draw is when there is no winner and every cell is filled (or `move === N * N`).",
    "Make it accessible. Render cells as buttons inside a container with `role=\"grid\"` (rows with role=\"row\" and cells with role=\"gridcell\"), each labelled like 'Row 2, column 3, X' or 'empty'. Use roving tabindex: one cell is focusable and arrow keys move focus around the board; Enter or Space plays. Announce status changes ('O to move', 'X wins', 'Draw') in a polite live region, and highlight winning cells with more than colour (for example a thicker border plus text)."
  ],
  steps: [
    [
      "State",
      "`const [history, setHistory] = useState([Array(N * N).fill(null)]); const [move, setMove] = useState(0);`",
      "Two pieces of state; the rest is derived."
    ],
    [
      "Derive",
      "`const board = history[move]; const player = move % 2 === 0 ? 'X' : 'O'; const winner = lastMove !== null ? winnerAt(board, lastMove, N) : null;`",
      "Store the last played index alongside history, or recompute by comparing boards."
    ],
    [
      "Play a move",
      "`if (board[i] || winner) return; const next = board.slice(); next[i] = player; setHistory([...history.slice(0, move + 1), next]); setMove(move + 1);`",
      "Copying keeps earlier snapshots valid for time travel."
    ],
    [
      "Efficient win check",
      "From the last move (r, c), check the row r, column c, and the diagonals if r === c or r + c === N − 1; a line wins when all N cells equal the player's mark.",
      "O(N) per move rather than O(N²)."
    ],
    [
      "History controls",
      "Render a list of 'Go to move k' buttons calling setMove(k); a new move after travelling back cuts the future.",
      "Undo is just setMove(move − 1)."
    ],
    [
      "Accessibility",
      "Grid roles, labelled cell buttons, roving tabindex with arrow keys, Enter/Space to play, a polite live region for status, winning cells marked with text and style.",
      "The whole game is playable without a mouse."
    ]
  ],
  detail: {
    gives: "A correct, general N×N game with instant win detection, free undo and time travel, and keyboard and screen reader support.",
    not: "Some variants need K in a row on a bigger board (like five in a row on 15×15); the last-move idea still works by counting consecutive marks outward."
  },
  tables: [
    {
      at: 4,
      title: "Win check approaches",
      head: ["Approach", "Cost per move", "Works for N×N?"],
      rows: [
        ["Hard-coded 8 lines", "Constant", "Only 3×3"],
        ["Scan all rows, columns, diagonals", "O(N²)", "Yes"],
        ["Check lines through last move", "O(N)", "Yes"],
        ["Keep counters per row/col/diagonal", "O(1)", "Yes, with extra state"]
      ],
      note: "The counter approach adds +1 for X and −1 for O per line; a line hits ±N on a win."
    }
  ],
  more: {
    4: {
      how: "Check only the lines through the last move:",
      lang: "js",
      code: "function winnerAt(board, i, n) {\n  const p = board[i];\n  if (!p) return null;\n  const r = Math.floor(i / n), c = i % n;\n  const lines = [\n    Array.from({ length: n }, (_, k) => r * n + k),\n    Array.from({ length: n }, (_, k) => k * n + c),\n  ];\n  if (r === c) lines.push(Array.from({ length: n }, (_, k) => k * n + k));\n  if (r + c === n - 1) lines.push(Array.from({ length: n }, (_, k) => k * n + (n - 1 - k)));\n  return lines.some((line) => line.every((j) => board[j] === p)) ? p : null;\n}\nconst b = ['X', 'O', null, null, 'X', 'O', null, null, 'X'];\nconsole.log(winnerAt(b, 8, 3), winnerAt(b, 5, 3));",
      out: "X null",
      see: "The X on the bottom-right completes the main diagonal; O's last move did not win."
    }
  },
  staff: [
    "Once you're comfortable with the game, generalise to K-in-a-row by counting consecutive marks in four directions from the last move.",
    "Add an AI opponent with minimax and alpha-beta pruning for 3×3, or heuristics for larger boards.",
    "Persist the game in the URL (moves as a string) so games can be shared and replayed.",
    "Test the win checker with generated boards for several N, including edge cells and both diagonals."
  ],
  deeper: {
    titles: [
      "K-in-a-row generalisation",
      "Minimax opponent",
      "Shareable games in the URL",
      "Property-style tests for the checker"
    ],
    next: ["todo-list", "tabs-widget", "state"]
  },
  practice: {
    title: "Game checklist",
    after: 3,
    points: [
      ["Rules", "Taken cells and finished games ignore clicks."],
      ["Results", "Win via row, column, both diagonals; draw when full."],
      ["History", "Time travel and cutting the future."]
    ]
  },
  senior: {
    layers: {
      title: "Tic-tac-toe bugs",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Player and board disagree", "Storing player separately", "Derive player from move number"],
        ["Time travel shows wrong boards", "Mutating the board in place", "Copy before changing"],
        ["Old 'future' moves reappear", "Not slicing history on new move", "history.slice(0, move + 1)"],
        ["Only works for 3×3", "Hard-coded winning lines", "General check through last move"],
        ["Cannot play with keyboard", "Divs with onClick", "Buttons, grid roles, arrow keys"]
      ],
      note: "Minimal state, derived values, immutable history."
    },
    groups: [
      [
        "Derived values",
        [
          ["Player", "move % 2 === 0 ? 'X' : 'O'."],
          ["Draw", "No winner and move === N × N."]
        ]
      ]
    ],
    measure: [
      "Unit tests for winnerAt across sizes; keyboard walkthrough."
    ],
    code: {
      lang: "js",
      src: "const n = 4;\nconst index = (r, c) => r * n + c;\nconsole.log('row 2, col 3 ->', index(2, 3), '| cells:', n * n);",
      see: "`row 2, col 3 -> 11 | cells: 16`. A flat array with row × N + col."
    },
    add: "A strong answer stores history and the current move, derives board, player, winner and draw, makes immutable moves that cut future history, checks only the lines through the last move in O(N), and builds an accessible keyboard grid with announcements."
  },
  sources: [
    ["React Docs: Tutorial, Tic-Tac-Toe", "https://react.dev/learn/tutorial-tic-tac-toe"],
    ["W3C WAI: Grid Pattern", "https://www.w3.org/WAI/ARIA/apg/patterns/grid/"],
    ["React Docs: Choosing the State Structure", "https://react.dev/learn/choosing-the-state-structure"]
  ],
  code: `import { useState } from 'react';

function winnerAt(board, i, n) {
  const p = board[i];
  if (i == null || !p) return null;
  const r = Math.floor(i / n), c = i % n;
  const lines = [
    Array.from({ length: n }, (_, k) => r * n + k),         // row
    Array.from({ length: n }, (_, k) => k * n + c),         // column
  ];
  if (r === c) lines.push(Array.from({ length: n }, (_, k) => k * n + k));
  if (r + c === n - 1) lines.push(Array.from({ length: n }, (_, k) => k * n + (n - 1 - k)));
  const win = lines.find((line) => line.every((j) => board[j] === p));
  return win ? { player: p, line: win } : null;
}

export function TicTacToe({ n = 3 }) {
  const [history, setHistory] = useState([{ board: Array(n * n).fill(null), last: null }]);
  const [move, setMove] = useState(0);
  const [focus, setFocus] = useState(0);

  const { board, last } = history[move];
  const player = move % 2 === 0 ? 'X' : 'O';
  const win = winnerAt(board, last, n);
  const draw = !win && move === n * n;
  const status = win ? \`\${win.player} wins\` : draw ? 'Draw' : \`\${player} to move\`;

  function play(i) {
    if (board[i] || win) return;
    const next = board.slice();                         // never mutate a snapshot
    next[i] = player;
    setHistory([...history.slice(0, move + 1), { board: next, last: i }]);
    setMove(move + 1);
  }

  function onKeyDown(e) {
    const r = Math.floor(focus / n), c = focus % n;
    const moves = { ArrowUp: [r - 1, c], ArrowDown: [r + 1, c], ArrowLeft: [r, c - 1], ArrowRight: [r, c + 1] };
    if (moves[e.key]) {
      e.preventDefault();
      const [nr, nc] = moves[e.key];
      if (nr >= 0 && nr < n && nc >= 0 && nc < n) {
        setFocus(nr * n + nc);
        document.getElementById(\`cell-\${nr * n + nc}\`)?.focus();
      }
    }
  }

  return (
    <div>
      <p aria-live="polite">{status}</p>
      <div role="grid" aria-label="Tic-tac-toe board" onKeyDown={onKeyDown}
        style={{ display: 'grid', gridTemplateColumns: \`repeat(\${n}, 56px)\` }}>
        {board.map((cell, i) => (
          <button
            key={i}
            id={\`cell-\${i}\`}
            role="gridcell"
            tabIndex={i === focus ? 0 : -1}
            aria-label={\`Row \${Math.floor(i / n) + 1}, column \${(i % n) + 1}, \${cell ?? 'empty'}\`}
            className={win?.line.includes(i) ? 'cell winning' : 'cell'}
            onClick={() => play(i)}
            onFocus={() => setFocus(i)}
          >
            {cell}
          </button>
        ))}
      </div>
      <ol>
        {history.map((_, k) => (
          <li key={k}><button type="button" aria-current={k === move ? 'step' : undefined} onClick={() => setMove(k)}>
            {k === 0 ? 'Go to start' : \`Go to move \${k}\`}
          </button></li>
        ))}
      </ol>
    </div>
  );
}`,
  walk: [
    "History stores each board plus the index of the move that produced it; `move` selects the shown snapshot.",
    "Player, winner and draw are derived from the current snapshot and move number.",
    "`play` ignores taken cells or finished games, copies the board, places the mark, and cuts any future history.",
    "`winnerAt` checks only the row, column and relevant diagonals through the last move, returning the winning line for highlighting.",
    "Cells are labelled buttons in a grid with roving tabindex; arrow keys move focus and Enter/Space play.",
    "A polite live region announces status; the history list lets users jump to any move."
  ],
  blocks: {
    main: ["jsx", "N×N tic-tac-toe with history, efficient win check and keyboard grid"],
    intro: "The O(N) winner check through the last move:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Lines through the last move",
        src: "function winnerAt(board, i, n) {\n  const p = board[i];\n  if (!p) return null;\n  const r = Math.floor(i / n), c = i % n;\n  const lines = [\n    Array.from({ length: n }, (_, k) => r * n + k),\n    Array.from({ length: n }, (_, k) => k * n + c),\n  ];\n  if (r === c) lines.push(Array.from({ length: n }, (_, k) => k * n + k));\n  if (r + c === n - 1) lines.push(Array.from({ length: n }, (_, k) => k * n + (n - 1 - k)));\n  return lines.some((line) => line.every((j) => board[j] === p)) ? p : null;\n}\nconst b = ['X', 'O', null, null, 'X', 'O', null, null, 'X'];\nconsole.log(winnerAt(b, 8, 3), winnerAt(b, 5, 3));",
        out: "X null",
        notes: [
          "For N×N it checks at most four lines of N cells each."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "n", label: "Board size N", min: 3, max: 10, value: 3 }
    ],
    run: v => `${v.n}×${v.n} board: <b>${v.n * v.n}</b> cells. Full scan checks about <b>${v.n * v.n * 2 + 2 * v.n}</b> cells; last-move check at most <b>${4 * v.n}</b>.`
  },
  exercises: [
    [
      "Minimal state",
      "Which values should be stored and which derived?",
      "What can be computed?",
      "Store history and the current move; derive the board, current player, winner and draw."
    ],
    [
      "Time travel bug",
      "After jumping back to move 2 and playing, old moves 3–5 still appear. Fix?",
      "What happens to the future?",
      "When playing, set history to history.slice(0, move + 1) plus the new board."
    ],
    [
      "Faster win check",
      "How can you check for a win in O(N) on an N×N board?",
      "Which lines can the last move affect?",
      "Check only its row, its column, and the diagonals it lies on."
    ]
  ],
  myths: [
    ["Store the current player in state.", "Derive it from the move number."],
    ["Hard-coding lines is fine for any size.", "It only works for 3×3; generalise."],
    ["Scanning the whole board is required.", "Only lines through the last move can change."],
    ["Mutating the board array is harmless.", "It corrupts history snapshots."],
    ["A game grid is too visual for screen readers.", "Labelled cells, grid navigation and status announcements make it playable."]
  ],
  mistakes: [
    "Redundant state (player, winner).",
    "Mutating history snapshots.",
    "Not cutting future history.",
    "Hard-coded 3×3 lines.",
    "Inaccessible div cells."
  ],
  say: "I store the history of boards, each with the index of the move that produced it, and the current move number; the board, whose turn it is, the winner and a draw are all derived. Playing a cell is ignored if it's taken or the game is over; otherwise I copy the board, place the mark and set history to the slice up to the current move plus the new board, which also discards any future after time travel. The board is a flat array indexed row times N plus column, and the win check only looks at the row, the column and any diagonal through the last move, so it's O(N) for any size. A draw is no winner with all N squared moves made. For accessibility the cells are labelled buttons in a grid with roving tabindex and arrow keys, Enter or Space plays, a polite live region announces status, and winning cells are marked beyond colour.",
  follow: [
    "Close with: minimal state, derived results, last-move check, accessible grid.",
    ["How would you do O(1) win checks?", "Keep counters per row, column and diagonal (+1 for X, −1 for O); a counter reaching ±N means a win."],
    ["How do you support K in a row?", "From the last move, count consecutive matching marks in both directions along four axes."],
    ["How would you add an AI?", "Minimax with alpha-beta pruning for small boards; heuristics for larger ones."],
    ["How do you persist a game?", "Encode moves as a string of indices in the URL or storage and replay them."]
  ],
  check: [
    ["How do you derive the current player?", "X when the move number is even, O when odd."],
    ["Which lines can the last move complete?", "Its row, its column and the diagonals it lies on."]
  ],
  quiz: [
    ["What index does row r, column c have in a flat array?", "r × N + c."],
    ["How is a draw detected?", "No winner and all cells filled (move === N × N)."],
    ["Why copy the board before placing a mark?", "To keep earlier history snapshots unchanged."],
    ["What ARIA pattern suits the board?", "Grid (role=grid, gridcell) with arrow-key navigation."]
  ],
  keys: [
    "Store history and move; derive everything else.",
    "Immutable moves; cut future history on a new move.",
    "Check lines through the last move: O(N).",
    "Accessible grid: labelled cells, arrows, live status."
  ],
  moreKeys: [
    "Counters give O(1) checks.",
    "Generalise to K in a row."
  ],
  rule: "Remember the moves, derive the rest, check only where the last move landed.",
  portal: {
    good: [
      "State: history of boards + move; derive board, player (move % 2), winner, draw; copy board, slice future history on new move.",
      "Win check only row/col/diagonals through last move (O(N)); grid roles, labelled buttons, arrow keys, polite status."
    ],
    code: {
      lang: "js",
      tags: ["react", "algorithms", "machine coding"],
      src: "setHistory([...history.slice(0, move + 1), next]);\nconst player = move % 2 === 0 ? 'X' : 'O';"
    }
  }
});
