(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('memory-game', {
    schema: 3,
    id: 'memory-game',
    track: 'machine',
    order: 35,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Build a memory game: turn two cards, find the pairs',
    concepts: ['react', 'useReducer', 'timers', 'game state', 'machine coding'],
    build: { time: '45 min', needs: ['Shuffled cards, each picture twice', 'Two cards open: a pair stays, others turn back after a second', 'Quick clicking breaks nothing', 'Number of moves, end of the game, new game'], hints: ['Write down the state first: the cards, the open ones (at most two), the found ones, the number of moves.', 'Let a reducer decide everything. A click on a third, an open or a found card changes nothing there.', 'The timer for turning back belongs into an effect that depends on the open cards, with a cleanup.'] },
    goal: 'After this guide you can build a small game whose rules stand in one function, and that stays right even when someone clicks very fast.',
    ask: ['Which **state** describes the game completely?', 'What happens at a click on a **third** card while two are open?', 'Where does the **timer** belong?', 'How do you **shuffle** fairly?'],
    plain: 'Sixteen cards lie face down. You turn two of them. If they are equal, they stay. If not, they turn back. The game is simple. The mistakes come from the second in between, in which two cards are open and someone goes on clicking.',
    start: {
      know: 'You know `useReducer`, `useEffect` with a cleanup, and arrays.',
      need: 'Write the rules without React first: a function that gets the state and an action, and returns the next state. If the rules are right, the page is quickly done.'
    },
    words: [
      ['Reducer', 'A pure function `(state, action) => nextState`.'], ['Fisher-Yates shuffle', 'A way to shuffle in which every order is equally likely.'], ['Guard', 'A check at the beginning that ends a function if an action is not allowed.'], ['Race condition', 'The result depends on which of two things happens first, for example a click or a timer.'], ['Derived value', 'Calculated and not stored, for example "has the game been won?".'], ['aria-label', 'A name for an element that has no readable text of its own.'],
      ['Action', 'An object with a `type`. The reducer sees from it what has happened.']
    ],
    big: [
      { stepper: 'turn' },
      { table: { title: 'What do we store?', head: ['State', 'Example', 'Why'], rows: [['`cards`', '`[{ id: 0, face: "🍎" }, …]`', 'the shuffled order, once per game'], ['`open`', '`[3, 7]`', 'at most two positions'], ['`found`', '`["🍎"]`', 'faces that were found'], ['`moves`', '`5`', 'counted with every second card']] } },
      'Not stored: whether a card is visible, whether two are equal, whether the game is over. All this can be calculated.'
    ],
    lesson: [
      {
        title: 'Shuffling',
        body: [
        { word: ['Fisher-Yates shuffle', 'Go from the last card to the first, and exchange each one with a random card before it or with itself.'] },
        { play: { id: 'shuffle', title: 'Try it: fair and unfair', task: 'Both columns should show about 16.7 everywhere. Which method fails, and at which positions?', js: 'function shuffle(list) {\n  const a = [...list];\n  for (let i = a.length - 1; i > 0; i--) {\n    const j = Math.floor(Math.random() * (i + 1));\n    [a[i], a[j]] = [a[j], a[i]];\n  }\n  return a;\n}\nconst wrong = list => [...list].sort(() => Math.random() - 0.5);\n\nfor (const [name, f] of [[\'shuffle\', shuffle], [\'sort\', wrong]]) {\n  const count = {};\n  for (let n = 0; n < 60000; n++) { const key = f([\'a\', \'b\', \'c\']).join(\'\'); count[key] = (count[key] || 0) + 1; }\n  console.log(name, Object.keys(count).sort().map(k => k + \' \' + (count[k] / 600).toFixed(0)).join(\', \'));\n}' } },
        { think: { q: 'Why is `sort` with a random function wrong?', a: 'A sorting algorithm expects consistent answers: if a stands before b today, then also in the next comparison. With random answers, the result depends on the algorithm, and some orders appear much more often than others. The specification does not even guarantee that all elements survive.' } }
        ]
      },
      {
        title: 'Why each card has its own number',
        body: [
          'For six pairs you need twelve cards. Two of them have the same face 🍎. How does the program tell them apart? And what does React take as the key?',
          { play: { id: 'deck', title: 'Try it: from six faces to twelve cards', task: 'Take the face as the key. How many different keys are left?', js: "const faces = ['🍎', '🍋', '🍇'];\nconst deck = [...faces, ...faces].map((face, id) => ({ id, face }));      // first double them, then number them\nfor (let i = deck.length - 1; i > 0; i--) {                               // then shuffle\n  const j = Math.floor(Math.random() * (i + 1));\n  [deck[i], deck[j]] = [deck[j], deck[i]];\n}\nconsole.log(deck.map(c => c.id + c.face).join('  '));\nconsole.log('different ids:', new Set(deck.map(c => c.id)).size, '| different faces:', new Set(deck.map(c => c.face)).size);" } },
          'Two questions, two answers. **Which card is it?** The `id`, unique for the whole game. **Does it belong to another?** The `face`, the same for two.',
          'If you gave the face as the key, React would have two elements with the same key and mix them up. A warning appears, and sometimes the wrong card turns.',
          'Where do you call this function? Not during the render, otherwise the cards would be shuffled again at each click. It belongs into the start value, as a **function**: `useReducer(reducer, faces, newGame)`. React calls `newGame` only once.',
          { think: { q: 'Why is `useState(shuffle(deck))` not good, although the cards stay the same?', a: '`shuffle` runs at each render, and React throws the result away. This is wasted work. `useState(() => shuffle(deck))` runs once.' } }
        ]
      },
      {
        title: 'The rules as a reducer',
        body: [
        { word: ['Reducer', 'All rules stand in one place, and each one can be tested without a page.'] },
        { word: ['Guard', 'The first lines sort out every click that is not allowed.'] },
        { play: { id: 'reduce', title: 'Try it: play without a page', task: 'Click 0, 1 and at once 2, without "close". What happens with the third click?', js: 'const start = cards => ({ cards, open: [], found: [], moves: 0 });\nfunction reducer(state, action) {\n  const { cards, open, found } = state;\n  switch (action.type) {\n    case \'turn\': {\n      const i = action.index;\n      if (open.length === 2 || open.includes(i) || found.includes(cards[i])) return state;\n      if (open.length === 0) return { ...state, open: [i] };\n      const next = { ...state, open: [open[0], i], moves: state.moves + 1 };\n      return cards[open[0]] === cards[i] ? { ...next, open: [], found: [...found, cards[i]] } : next;\n    }\n    case \'close\': return { ...state, open: [] };\n    default: return state;\n  }\n}\nlet s = start([\'A\', \'B\', \'A\', \'B\']);\nfor (const a of [0, 1, 2, \'close\', 0, 0, 2]) {\n  s = reducer(s, a === \'close\' ? { type: \'close\' } : { type: \'turn\', index: a });\n  console.log(a, \'open\', s.open, \'found\', s.found, \'moves\', s.moves);\n}' } },
        { think: { q: 'The second click on card 0 does nothing. What would happen without this guard?', a: 'The card would be compared with itself and found as a "pair". This is the best-known mistake in this task. Interviewers test it with a quick double click on one card.' } }
        ]
      },
      {
        title: 'Turning back',
        body: [
        { word: ['Race condition', 'With `setTimeout` in the click handler, a "new game" within this second would be followed by an old timer that closes the new cards.'] },
        { lines: { title: 'The timer as an effect', lang: 'jsx', rows: [
          ['useEffect(() => {', 'After each change of `open`:'],
          ['  if (open.length < 2) return;', 'There is nothing to turn back.'],
          ["  const id = setTimeout(() => dispatch({ type: 'close' }), 900);", 'Two different cards are open. Show them for almost a second.'],
          ['  return () => clearTimeout(id);', 'A new game or the end of the component stops the timer.'],
          ['}, [open]);', 'A pair is never in `open`, because the reducer empties it at once.']
        ] } },
        { think: { q: 'Many people do not want to wait 0.9 seconds. How could a click help them?', a: 'If two different cards are open, let the next click close them and open the new card in the same step: `open: [i]`. The effect cleans up its timer by itself, because `open` has changed. Only one line in the reducer is different.' } }
        ]
      },
      {
        title: 'The whole game as states',
        body: [
          '"Click, click, wait, close": with rules such as "if two are open and the timer runs and …" one gets lost quickly. Write down which **states** the game can be in and what may happen in each of them:',
          { table: { title: 'Four states', head: ['State', 'What do you see?', 'A click on a closed card'], rows: [
            ['`idle`: 0 open', 'all closed or found', 'opens it, on to `one`'],
            ['`one`: 1 open', 'one card', 'opens it. Equal: on to `idle`. Different: on to `two`'],
            ['`two`: 2 different open', 'both, for 0.9 seconds', 'closes both and opens this one (for people who do not want to wait)'],
            ['`done`: all found', 'a message', 'nothing']
          ] } },
          { word: ['Action', "`{ type: 'click', index: 3 }`. The field `type` says what has happened, the other fields give the details. The reducer looks at `type` and at the present state, and nothing else."] },
          { play: { id: 'states', title: 'Try it: play a whole game', task: 'Click `[0, 0, 1]` at the beginning. In which state are you afterwards?', js: "const cards = ['🍎', '🍋', '🍎', '🍋'];\nconst stateOf = g => g.found.length * 2 === cards.length ? 'done' : ['idle', 'one', 'two'][g.open.length];\nfunction reduce(g, action) {\n  if (action.type === 'close') return { ...g, open: [] };\n  const { index } = action, face = cards[index];\n  if (g.open.includes(index) || g.found.includes(face)) return g;          // the guards\n  const open = g.open.length === 2 ? [index] : [...g.open, index];         // a third click closes the two\n  if (open.length < 2) return { ...g, open };\n  const equal = cards[open[0]] === cards[open[1]];\n  return { open: equal ? [] : open, found: equal ? [...g.found, face] : g.found, moves: g.moves + 1 };\n}\nlet g = { open: [], found: [], moves: 0 };\nfor (const index of [0, 1, 2, 0, 1, 3]) {\n  g = reduce(g, { type: 'click', index });\n  console.log('click', index, cards[index], '->', stateOf(g).padEnd(4), 'open', JSON.stringify(g.open), 'found', g.found.join(''), 'moves', g.moves);\n}" } },
          'This table shows at once whether you have thought of everything: four states times the possible events. An empty field is a question that you ask the interviewer.',
          'And the state itself is **not stored**. It follows from `open` and `found`. So it can never contradict them.',
          { think: { q: 'Equal cards go straight back to `idle`. Should you not see the second card first?', a: 'You do: found cards stay open. For a small celebration use a CSS animation on found cards. The game does not have to wait for it.' } }
        ]
      },
      {
        title: 'The page',
        body: [
        { word: ['Derived value', 'A card is visible if its position is in `open` or its face is in `found`. The game is won when `found.length * 2 === cards.length`.'] },
        { word: ['aria-label', 'A closed card has no text. "Card 5, closed" helps someone who cannot see it. An open one says "Card 5, apple".'] },
        'Each card is a `<button>` in a grid. Do not write the face into the HTML of a closed card, not even invisibly. Otherwise the DevTools and a screen reader give the solution away.',
        { think: { q: 'Should found cards be `disabled`?', a: 'Then they lose the focus, and someone with a keyboard starts from the top again after each pair. Use `aria-disabled` and let the reducer ignore the click. It does so already.' } }
        ]
      },
      {
        title: 'Time, record and playing again',
        body: [
          'The usual extensions: a clock, the best result, a button "New game". Each one has a small trap.',
          '**The clock.** Do not count up a number every second. A timer in a tab in the background is slowed down, and then the clock is wrong. Store the **start time** and calculate the difference:',
          { play: { id: 'clock', title: 'Try it: count or calculate?', task: 'The tab was in the background for 30 seconds. Which one is right?', js: "const ticks = [1000, 2000, 3000, 33_000, 34_000];           // when the timer really ran, in ms\nlet counted = 0;\nconst startedAt = 0;\nfor (const now of ticks) {\n  counted += 1;\n  console.log('counted:', counted, 's | calculated:', Math.round((now - startedAt) / 1000), 's');\n}" } },
          '**The record.** `localStorage` can contain nonsense, or be forbidden. So read it carefully and compare with the rule that counts: fewer moves win, and with equal moves the shorter time.',
          '**New game.** You have to reset cards, open ones, found ones, moves, time. Someone always forgets one of them. The simplest way is to throw everything away and build it from scratch, with one line:',
          { lines: { title: 'Reset without forgetting anything', lang: 'jsx', rows: [
            ['const [round, setRound] = useState(0);', 'Lives one level **above** the game.'],
            ['<Game key={round} />', 'Another key is another component for React. The old one goes with all its state and timers.'],
            ['<button onClick={() => setRound(r => r + 1)}>New game</button>', 'So it is enough to count up.']
          ] } },
          { think: { q: 'During the 0.9 seconds someone presses "New game". What could go wrong?', a: 'The old timer would close cards in the new game. With a new `key` the old component is removed, its effect tidies up, and the timer is cleared.' } }
        ]
      },
      {
        title: 'Turning in 3D',
        body: [
        'The turning effect is only CSS. The class decides the state, a transition does the movement.',
        { play: { id: 'flip', title: 'Try it: a card that turns', height: 190, task: 'Hover over the card or focus it. Remove `backface-visibility`. What do you see?', html: '<style>\n  button { width: 90px; height: 120px; border: 0; background: none; padding: 0; perspective: 600px; font-size: 40px; }\n  .inner { display: block; position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform .4s; }\n  button:hover .inner, button:focus .inner { transform: rotateY(180deg); }\n  .side { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 10px; backface-visibility: hidden; }\n  .back { background: #1d4ed8; } .front { background: #fde68a; transform: rotateY(180deg); }\n</style>\n<button><span class="inner"><span class="side back"></span><span class="side front">🍎</span></span></button>' } },
        { think: { q: 'The face must not be in the HTML of a closed card, but the turning needs both sides. What now?', a: 'Insert the face when the card is opened, and remove it after the transition. Or accept that the DevTools show it, but give the closed side a correct `aria-label` and hide the inner part with `aria-hidden`. For an interview, the second way is fine if you mention it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Repeatable games', body: [
        'With a random generator that has a start value (a "seed"), the same number always gives the same order. This helps with tests, with a "puzzle of the day" and with a mistake that someone reports. Hand the function in as a parameter: `shuffle(list, random = Math.random)`.'
      ] },
      { title: 'Several faces that are equal', body: [
        'We compare faces. If a game has four equal cards of each kind, `found` must store positions and not faces. Think briefly about which data identify a card: usually the position, or an id of its own.'
      ] },
      { title: 'Undo and replay', body: [
        'Since the reducer is pure, the list of actions describes the whole game. Store it, and you can play the game back like a film. This is also how game servers check a result: they run the actions again themselves.'
      ] },
      { title: 'Less motion', body: [
        'In `@media (prefers-reduced-motion: reduce)`, set the transition to `none` or fade instead of turning. A 3D rotation can cause dizziness.'
      ] }
    ],
    walk: [
      'The whole game:',
      { code: { label: 'Memory.jsx', lang: 'jsx', src: 'const FACES = [\'🍎\', \'🍋\', \'🍇\', \'🍒\', \'🥝\', \'🍑\'];\nconst NAMES = { \'🍎\': \'apple\', \'🍋\': \'lemon\', \'🍇\': \'grapes\', \'🍒\': \'cherries\', \'🥝\': \'kiwi\', \'🍑\': \'peach\' };\n\nfunction shuffle(list, random = Math.random) {\n  const a = [...list];\n  for (let i = a.length - 1; i > 0; i--) {\n    const j = Math.floor(random() * (i + 1));\n    [a[i], a[j]] = [a[j], a[i]];\n  }\n  return a;\n}\n\nconst newGame = () => ({ cards: shuffle([...FACES, ...FACES]), open: [], found: [], moves: 0 });\n\nfunction reducer(state, action) {\n  const { cards, open, found } = state;\n  switch (action.type) {\n    case \'turn\': {\n      const i = action.index;\n      if (open.length === 2 || open.includes(i) || found.includes(cards[i])) return state;\n      if (open.length === 0) return { ...state, open: [i] };\n      const next = { ...state, open: [open[0], i], moves: state.moves + 1 };\n      return cards[open[0]] === cards[i] ? { ...next, open: [], found: [...found, cards[i]] } : next;\n    }\n    case \'close\': return { ...state, open: [] };\n    case \'new\': return newGame();\n    default: return state;\n  }\n}\n\nfunction Memory() {\n  const [state, dispatch] = useReducer(reducer, null, newGame);\n  const { cards, open, found, moves } = state;\n  const won = found.length * 2 === cards.length;\n\n  useEffect(() => {\n    if (open.length < 2) return;\n    const id = setTimeout(() => dispatch({ type: \'close\' }), 900);\n    return () => clearTimeout(id);\n  }, [open]);\n\n  return (\n    <section>\n      <div className="board">\n        {cards.map((face, i) => {\n          const visible = open.includes(i) || found.includes(face);\n          return (\n            <button key={i} type="button" onClick={() => dispatch({ type: \'turn\', index: i })}\n              aria-label={\'Card \' + (i + 1) + \', \' + (visible ? NAMES[face] : \'closed\')}>\n              {visible ? face : \'\'}\n            </button>\n          );\n        })}\n      </div>\n      <p role="status">{won ? \'Finished in \' + moves + \' moves.\' : moves + \' moves\'}</p>\n      <button type="button" onClick={() => dispatch({ type: \'new\' })}>New game</button>\n    </section>\n  );\n}', notes: ['**`useReducer(reducer, null, newGame)`**: the third argument is called once to create the first state.', '**`key={i}`** is right here: the positions never change during a game.', '**`newGame` uses chance**, so strictly speaking the reducer is not pure for "new". Cleaner: shuffle in the click handler and hand the cards over in the action.', '**`won`** is calculated. So it can never contradict the cards.'] } }
    ],
    mistakes: [
      { wrong: 'A `setTimeout` in the click handler without a cleanup.', right: 'An effect that depends on the open cards.' },
      { wrong: 'No check for the same card.', right: '`open.includes(i)` as a guard.' },
      { wrong: '`sort(() => Math.random() - 0.5)`', right: 'Fisher-Yates.' },
      { wrong: 'A field `isVisible` on each card.', right: 'Calculate it from `open` and `found`.' },
      { wrong: 'Counting seconds with `count + 1` in an interval.', right: 'Store the start time and calculate the difference. Timers in the background are slowed down.' }
    ],
    say: [
      'I describe the game with four values: the shuffled cards, at most two open positions, the found faces and the number of moves. Everything else is derived.',
      'The rules live in a reducer. Its guards ignore a third card, an already open card and a found one, so fast clicking cannot break the state.',
      'Closing the cards is an effect on the open positions, with a cleanup. That avoids the race between an old timer and a new game.',
      'I shuffle with Fisher-Yates, because sorting with a random comparator is biased.'
    ],
    follow: [
      ['How do you test it?', 'The reducer with a fixed list of cards: a table of actions and expected states. For the component I pass in a fixed order and use fake timers for the 0.9 seconds.'],
      ['How would you add two players?', 'Two more values: whose turn it is, and the points per player. In the reducer, a pair gives a point and keeps the turn, and "close" changes the player. The page only shows the new values.'],
      ['How do you save the game?', 'I write the state to `localStorage` after each change and read it in the function that creates the first state. While loading, I check the form of the data, since anybody can change it.'],
      ['Where would you keep the best result?', 'Outside the game state, because it survives a new game. When `won` becomes true, I compare and store it in the same place as the click that ended the game, or in an effect on `won`.'],
      ['How do you make sure that you have thought of all cases?', 'I write down the states (none open, one open, two different ones open, finished) and what a click does in each of them. The state is calculated from the data.'],
      ['How do you start a new game?', 'A new `key` on the game component. React throws away the old one with all its state and timers.']
    ],
    quiz: [
      ['How many positions can `open` hold?', 'At most two.'],
      ['When does the number of moves grow?', 'With each second card.'],
      ['Which three clicks does the reducer ignore?', 'One on a third card, on an open card and on a found card.'],
      ['Why does the timer stand in an effect?', 'So that the cleanup stops it when the open cards change.'],
      ['Is `won` stored?', 'No, it is calculated.'],
      ['Why does a card need an id if it already has a face?', 'Each face occurs twice. The id says which of the two it is, and is the key for React.']
    ],
    takeaways: [
      'Rules first, page second.',
      'Four values describe the game.',
      'Guards at the beginning of the reducer.',
      'Timer as an effect with cleanup.',
      'Fisher-Yates.'
    ],
    figures: [
      { id: 'parts', viewBox: '0 0 360 130', title: 'Who does what?', desc: 'Click dispatches turn, reducer returns the state, the effect dispatches close after 900 ms.', caption: 'Only the reducer changes the state. The click and the timer just send messages.',
        svg: `${B(4, 10, 90, 42, 'f-blue', 'click')}${A('M96 31 H132')}${T(114, 24, 'turn', 'd-dim d-small d-mid')}${B(136, 10, 96, 42, 'f-yellow', 'reducer')}${A('M234 31 H262')}${B(266, 10, 90, 42, 'f-green', 'state')}${A('M311 54 V78')}${B(210, 82, 146, 42, 'f-purple', 'effect, 900 ms')}${A('M208 103 H184 V56')}${T(160, 84, 'close', 'd-dim d-small d-mid')}` }
    ],
    after: [{ figure: 'parts' }],
    steppers: [
      { id: 'turn', viewBox: '0 0 360 120', title: 'Two different cards', desc: 'All closed, one open, two open, third click ignored, both closed.',
        svg: frames([[['?', '?', '?', '?'], 'All cards are closed. open is empty.'], [['A', '?', '?', '?'], 'The first click: open is [0].'], [['A', 'B', '?', '?'], 'The second click: open is [0, 1], and the number of moves grows. The cards differ, so the timer starts.'], [['A', 'B', '?', '?'], 'A click on the third card within this second: the guard ignores it.'], [['?', '?', '?', '?'], 'After 900 ms, "close" empties open. Both cards are closed again.']].map(([l, t]) => [t, l.map((s, i) => B(16 + i * 84, 24, 74, 70, s === '?' ? 'f-blue' : 'f-yellow', s)).join('')])) }
    ],
    demos: [],
    prereqs: [['tic-tac-toe-nxn', 'the state of a game'], ['refactor-form-usereducer', 'a reducer'], ['countdown-timer', 'timers with a cleanup']],
    related: ['tic-tac-toe-nxn', 'refactor-form-usereducer', 'countdown-timer', 'traffic-light', 'css-animation'],
    staff: ['Write the state on the board and let the interviewer nod before you code.', 'Show the test of the reducer: it takes two minutes and convinces.', 'Say what you leave out: sound, 3D, levels.'],
    sources: [
      ['React: useReducer', 'https://react.dev/reference/react/useReducer'],
      ['MDN: backface-visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backface-visibility'],
      ['Wikipedia: Fisher-Yates shuffle', 'https://en.wikipedia.org/wiki/Fisher%E2%80%93Yates_shuffle']
    ],
    portal: { good: ['State: shuffled `cards`, `open` (at most two), `found`, `moves`. A reducer with guards ignores a third, an open or a found card; visibility and "won" are derived.', 'Turn back in an effect on `open` with `clearTimeout` in the cleanup, so that no old timer hits a new game. Shuffle with Fisher-Yates.'], code: { lang: 'jsx', tags: ['react', 'reducer', 'machine coding'], src: 'case \'turn\': {\n  const i = action.index;\n  if (open.length === 2 || open.includes(i) || found.includes(cards[i])) return state;\n  if (open.length === 0) return { ...state, open: [i] };\n  const next = { ...state, open: [open[0], i], moves: state.moves + 1 };\n  return cards[open[0]] === cards[i] ? { ...next, open: [], found: [...found, cards[i]] } : next;\n}' } }
  });
})();
