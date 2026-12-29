(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mock-machine-coding-round', {
    schema: 3,
    id: 'mock-machine-coding-round',
    track: 'rapid',
    order: 20,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Mock round: machine coding, build a seat picker in 60 minutes',
    concepts: ['mock interview', 'machine coding', 'react', 'state'],
    build: { time: '60 min', needs: ['A hall with 6 rows of 8 seats, some already taken', 'Choose up to 4 seats, and take a choice back', 'Two price groups, and the total', 'Reserve: the server may say that a seat has just been taken', 'Usable with the keyboard'], hints: ['A seat is only its id, for example "C4". Store the chosen ids and the taken ids, nothing else.', 'Everything else is derived: is it free, what does it cost, is the limit reached?', 'If the server refuses, it says which seats are taken. Move these from chosen to taken, and tell the person.'] },
    goal: 'After this round you have built a small product under time pressure, and you know in which minutes you lose the most.',
    ask: ['What do you **ask** before the first line?', 'Which **state** does a seat plan need?', 'What must work after **20**, 40 and 55 minutes?', 'What do you **show** at the end?'],
    plain: '"Build a seat plan for a cinema. You have an hour, please share your screen." No library, an empty project, and someone watching. This is the round in which most frontend decisions are made.',
    start: {
      know: 'You have built several of the machine coding guides without looking.',
      need: 'Prepare an empty React project before you start the clock. Do not read the steps below until the time is over. The list of requirements above is all you would get in the interview.'
    },
    words: [
      ['Requirement', 'Something that must be there at the end.'], ['Milestone', 'A state of the program that works and could be shown.'], ['Derived value', 'Calculated from state, not stored.'], ['Conflict', 'Two people want the same thing. The server decides who gets it.'], ['aria-pressed', 'Says whether a switch button is on.']
    ],
    big: [
      { figure: 'clock' },
      { table: { title: 'Milestones', head: ['After', 'This must work', 'If not'], rows: [['8 min', 'questions, state, list of components', 'start with fixed data'], ['20 min', 'seats are shown and can be chosen', 'leave the styling alone'], ['35 min', 'limit, prices, total', 'one price group is enough'], ['50 min', 'reserving with loading and conflict', 'say how you would do it'], ['60 min', 'keyboard, tidy up, show it', 'show it anyway']] } }
    ],
    lesson: [
      { title: 'Minutes 0 to 8: ask and plan', body: [
        { word: ['Requirement', 'Repeat them in your own words, and write them as a comment into the file.'] },
        { ordered: ['May I assume that the plan is always a rectangle? *Yes.*', 'What happens at the fifth seat? *It is not chosen, and a message says why.*', 'What does the server answer if a seat has gone? *Status 409 with the ids of the seats.*', 'Is a timer for the reservation needed? *No.*'] },
        { think: { q: 'Which question would have changed the most?', a: 'The third one. If the server said only "failed", you could not say which seat is gone, and you would have to load the whole plan again. Asking for the shape of an answer nearly always pays off.' } }
      ] },
      { title: 'Minutes 8 to 20: state and seats', body: [
        { word: ['Derived value', '`free = !taken.has(id)`, `total = sum of prices`, `full = chosen.length === 4`.'] },
        { lines: { title: 'All state there is', lang: 'jsx', rows: [
          ["const [taken, setTaken] = useState(() => new Set(['A3', 'C4']));", 'Comes from the server.'],
          ['const [chosen, setChosen] = useState([]);', 'Ids, in the order in which they were chosen.'],
          ["const [status, setStatus] = useState('idle');", 'idle, sending or done.'],
          ["const [message, setMessage] = useState('');", 'One place for all messages.']
        ] } },
        { play: { id: 'plan', title: 'The rules without a page', task: 'Choose a fifth seat. Then change the price groups: rows E and F cost 300.', js: 'const priceOf = id => id[0] < \'D\' ? 200 : 350;\nfunction toggle(chosen, taken, id, max = 4) {\n  if (taken.has(id)) return { chosen, message: id + \' is taken.\' };\n  if (chosen.includes(id)) return { chosen: chosen.filter(x => x !== id), message: \'\' };\n  if (chosen.length === max) return { chosen, message: \'You can choose up to \' + max + \' seats.\' };\n  return { chosen: [...chosen, id], message: \'\' };\n}\nconst taken = new Set([\'A3\']);\nlet s = { chosen: [] };\nfor (const id of [\'A1\', \'E2\', \'A3\', \'A1\', \'B5\']) {\n  s = toggle(s.chosen, taken, id);\n  console.log(id, s.chosen, s.chosen.reduce((sum, x) => sum + priceOf(x), 0), s.message || \'-\');\n}' } },
        { think: { q: 'Why not an array of 48 objects `{ id, taken, chosen, price }`?', a: 'Then each question goes through all 48, and "chosen" and "taken" can contradict each other. With two collections of ids, the plan is only a loop over rows and numbers. For real halls with gaps, the shape would come from the server as a third, unchanging part.' } }
      ] },
      { title: 'Minutes 20 to 35: limit and total', body: [
        { word: ['Milestone', 'Say aloud when you reach one: "Choosing works. Now the limit and the total."'] },
        { stepper: 'build' },
        { think: { q: 'At the fifth seat: `disabled` for all other seats, or a message?', a: 'A message. With `disabled`, forty seats turn grey, and nobody knows why. Also, someone with a keyboard could lose the focus. The seat stays a button, the click changes nothing, and a line with `role="status"` explains it.' } }
      ] },
      { title: 'Minutes 35 to 50: reserving', body: [
        { word: ['Conflict', 'Between loading the plan and pressing the button, minutes pass. Seats go away in the meantime.'] },
        { play: { id: 'conflict', title: 'The answer of the server', wait: 300, task: 'Let the server also refuse B5. What should the person see then?', js: 'const server = async ids => {\n  const gone = ids.filter(id => [\'E2\'].includes(id));\n  return gone.length ? { ok: false, status: 409, gone } : { ok: true };\n};\nasync function reserve(state) {\n  const answer = await server(state.chosen);\n  if (answer.ok) return { ...state, status: \'done\' };\n  return {\n    status: \'idle\',\n    taken: [...state.taken, ...answer.gone],\n    chosen: state.chosen.filter(id => !answer.gone.includes(id)),\n    message: answer.gone.join(\', \') + \' has just been taken. Please choose again.\'\n  };\n}\nreserve({ chosen: [\'E2\', \'B5\'], taken: [\'A3\'], status: \'sending\' }).then(console.log);' } },
        { think: { q: 'The request fails without an answer. What do you do?', a: 'Nobody knows whether the seats are reserved. Keep the choice, say "We could not reach the server", and let the person try again with the same idempotency key. In the interview, one sentence about it is enough if time is short.' } }
      ] },
      { title: 'Minutes 50 to 60: keyboard, tidy up, show', body: [
        { word: ['aria-pressed', 'Together with a name such as "Row C, seat 4, 200 rupees", each seat can be understood without seeing it.'] },
        { ordered: ['Go through it once with Tab and Space.', 'Remove `console.log` and unused code.', 'Show the main path, then the limit, then the conflict.', 'Say what is missing: moving with arrow keys, loading the plan, tests.'] },
        { think: { q: '48 seats mean 48 presses of Tab. How would you improve this?', a: 'With roving tabindex: only one seat can be reached with Tab, and the arrow keys move in both directions. With `role="grid"` a screen reader also announces row and column. If there is no time for it, name it as the next step.' } }
      ] },
      { title: 'After the clock', body: [
        { table: { title: 'Where did the time go?', head: ['You lost time with', 'Train this'], rows: [['setting up', 'an empty project that starts in 30 seconds'], ['CSS', 'the six lines for a grid by heart'], ['searching for a mistake', 'smaller steps, look at the page after each one'], ['a change of plan', 'more questions at the beginning'], ['the last ten minutes', 'stop building at minute 50']] } },
        { think: { q: 'How do you score yourself fairly?', a: 'Use the score sheet above, right after the end, before you read the solution. Then read it, and correct your points. Write down only one thing for next time. Anyone who wants to improve five things at once improves none.' } }
      ] }
    ],
    deeper: [
      { title: 'Five other tasks for this round', body: [
        { ordered: ['A cart with quantities, a voucher and shipping from a certain sum.', 'A list of expenses among friends: who owes whom how much?', 'A habit tracker with the last seven days.', 'A quiz with one question at a time, a clock and a result.', 'A small file list with sorting, selecting and deleting with undo.'] },
        'Choose one, write three requirements yourself, and start the clock. Nobody has a solution for these here, just like in a real round.'
      ] },
      { title: 'Vanilla JavaScript', body: [
        'Some companies forbid frameworks. Then the same structure helps: one state object, one `render()` function that draws everything, and event delegation on the plan. Practise this seat plan once without React. It takes about 80 lines.'
      ] },
      { title: 'Holding seats', body: [
        'Real shops hold a seat as soon as it is chosen, for example for eight minutes. That needs a request for each click, a clock and releasing when leaving. It prevents most conflicts, but costs effort on the server and can be abused. Mention it as a decision with a price.'
      ] },
      { title: 'If you are watched while typing', body: [
        'Everybody makes more typing mistakes then. Read the error message aloud and repair it calmly. It is expected that things go wrong. What counts is whether you find them with a method.'
      ] }
    ],
    walk: [
      'A solution that fits into 60 minutes. Yours may look different:',
      { code: { label: 'SeatPicker.jsx', lang: 'jsx', src: 'const ROWS = [\'A\', \'B\', \'C\', \'D\', \'E\', \'F\'], NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8], MAX = 4;\nconst priceOf = id => id[0] < \'D\' ? 200 : 350;\n\nfunction SeatPicker({ initialTaken, reserve }) {\n  const [taken, setTaken] = useState(() => new Set(initialTaken));\n  const [chosen, setChosen] = useState([]);\n  const [status, setStatus] = useState(\'idle\');\n  const [message, setMessage] = useState(\'\');\n  const total = chosen.reduce((sum, id) => sum + priceOf(id), 0);\n\n  function toggle(id) {\n    if (status !== \'idle\' || taken.has(id)) return;\n    if (chosen.includes(id)) { setChosen(chosen.filter(x => x !== id)); setMessage(\'\'); }\n    else if (chosen.length === MAX) setMessage(\'You can choose up to \' + MAX + \' seats.\');\n    else { setChosen([...chosen, id]); setMessage(\'\'); }\n  }\n\n  async function send() {\n    if (status !== \'idle\' || chosen.length === 0) return;\n    setStatus(\'sending\');\n    setMessage(\'Reserving…\');\n    try {\n      const answer = await reserve(chosen);\n      if (answer.ok) { setStatus(\'done\'); setMessage(\'Reserved: \' + chosen.join(\', \')); return; }\n      setTaken(new Set([...taken, ...answer.gone]));\n      setChosen(chosen.filter(id => !answer.gone.includes(id)));\n      setMessage(answer.gone.join(\', \') + \' has just been taken. Please choose again.\');\n    } catch {\n      setMessage(\'We could not reach the server. Your choice is still here.\');\n    }\n    setStatus(\'idle\');\n  }\n\n  return (\n    <section aria-label="Seats">\n      <p>Screen</p>\n      {ROWS.map(row => (\n        <div key={row} role="group" aria-label={\'Row \' + row} style={{ display: \'grid\', gridTemplateColumns: \'repeat(8, 2.5rem)\', gap: \'.25rem\' }}>\n          {NUMBERS.map(n => {\n            const id = row + n, isTaken = taken.has(id);\n            return (\n              <button key={id} type="button" aria-pressed={chosen.includes(id)} aria-disabled={isTaken}\n                aria-label={\'Seat \' + id + \', \' + (isTaken ? \'taken\' : \'₹\' + priceOf(id))}\n                onClick={() => toggle(id)}>{id}</button>\n            );\n          })}\n        </div>\n      ))}\n      <p>{chosen.length ? chosen.join(\', \') + \': ₹\' + total : \'Choose up to \' + MAX + \' seats.\'}</p>\n      <p role="status">{message}</p>\n      {status !== \'done\' && <button type="button" aria-disabled={status === \'sending\' || chosen.length === 0} onClick={send}>Reserve</button>}\n    </section>\n  );\n}', notes: ['**Four states**, and everything else is calculated.', '**`reserve` comes from outside.** So the component can be shown and tested without a server.', '**`aria-disabled`** instead of `disabled`: the focus stays where it was.', '**The conflict** changes `taken` and `chosen` together, and says which seat it was.'] } }
    ],
    mistakes: [
      { wrong: 'Starting with colours and round corners.', right: 'First everything that works, then ten minutes of CSS.' },
      { wrong: 'Forty-eight objects with four fields each.', right: 'Two collections of ids.' },
      { wrong: 'Building until minute 60.', right: 'Stop at 50, test, and show.' },
      { wrong: 'Hiding what is missing.', right: 'Say it, with the way you would do it.' }
    ],
    say: [
      'Before I start, I would like to confirm the limit, what the server returns on a conflict, and whether the plan is always a rectangle.',
      'I only store the taken ids, the chosen ids, the request status and a message. Price, total and availability are derived.',
      'Selecting works. Next I add the limit and the total, then the reservation with the conflict case, and I keep the last ten minutes for keyboard and cleanup.',
      'What is missing is arrow-key navigation and tests. I would start with a test for the conflict, because that is where money and trust are at stake.'
    ],
    follow: [
      ['How would you test the conflict?', 'With a pretended `reserve` that returns `{ ok: false, gone: ["E2"] }`. Then I check that E2 is taken, that the other seat is still chosen, and that the message names E2.'],
      ['What if the plan had 20,000 seats, like a stadium?', 'First show blocks, then the seats of one block. If all must be visible, draw on a canvas and keep a list for keyboard and screen readers.'],
      ['How would you show live changes of other people?', 'The server sends changed ids over SSE, and I add them to `taken`. If one of my chosen seats is among them, it is the same case as the conflict, with the same message.'],
      ['Why did you not use `useReducer`?', 'With four states and two functions it is a close call. If the timer and live changes came, I would switch, because then more things change together.']
    ],
    quiz: [
      ['Which state does the seat plan need?', 'Taken ids, chosen ids, status, message.'],
      ['What must work after 20 minutes?', 'Seats are shown and can be chosen.'],
      ['Which status code fits a taken seat?', '409, Conflict.'],
      ['What happens to the other chosen seats after a conflict?', 'They stay chosen.'],
      ['When do you stop building?', 'About ten minutes before the end.']
    ],
    takeaways: [
      'Ask, then state, then page.',
      'Milestones: always something to show.',
      'Store ids, derive the rest.',
      'The server can say no.',
      'The last ten minutes are not for building.'
    ],
    figures: [
      { id: 'clock', viewBox: '0 0 360 110', title: 'Sixty minutes', desc: 'Plan 8, choose 12, limit and total 15, reserve 15, finish 10.', caption: 'The first and the last block are the shortest, and are most often left out.',
        svg: `${[[4, 48, 'f-yellow', 'plan'], [54, 70, 'f-green', 'choose'], [126, 86, 'f-green', 'total'], [214, 86, 'f-blue', 'reserve'], [302, 54, 'f-purple', 'show']].map(([x, w, c, s]) => B(x, 26, w, 46, c, s)).join('')}${[[6, '0'], [54, '8'], [126, '20'], [214, '35'], [302, '50'], [350, '60']].map(([x, s]) => T(x, 94, s, 'd-dim d-small d-mid')).join('')}` }
    ],
    steppers: [
      { id: 'build', viewBox: '0 0 360 160', title: 'What stands on the screen', desc: 'Seats, selection, total, message, conflict.',
        svg: frames([[{}, '', 'Minute 14: the seats are there. Taken ones are red.'], [{ 1: 1, 6: 1 }, '', 'Minute 20: choosing and taking back works.'], [{ 1: 1, 6: 1 }, 'B2, E1: ₹550', 'Minute 35: the total and the limit are there.'], [{ 1: 1, 6: 2 }, 'E1 is taken, choose again', 'Minute 50: the server refuses one seat. It turns red, and the other one stays chosen.']].map(([on, m, t]) => [t, `${Array.from({ length: 10 }, (_, i) => `<rect class="${i === 3 || on[i] === 2 ? 'f-red' : on[i] ? 'f-green' : 'f-grey'}" x="${40 + (i % 5) * 58}" y="${14 + Math.floor(i / 5) * 48}" width="50" height="40" rx="8"/>`).join('')}${m ? T(180, 140, m) : ''}`])) }
    ],
    demos: [],
    prereqs: [['poll-widget', 'choosing and sending'], ['transfer-list', 'sets of ids'], ['data-table', 'a larger component'], ['contact-form', 'the phases of a request'], ['nested-checkbox-tree', 'derived state']],
    related: ['transfer-list', 'poll-widget', 'debugging-unknown-code-round', 'mock-react-round', 'mock-full-loop'],
    staff: ['Speak about holds, conflicts and fairness, not only about the component.', 'Offer a cut yourself when time gets short.', 'Say how several teams would share this plan: interface, themes, versions.'],
    sources: [
      ['React: Thinking in React', 'https://react.dev/learn/thinking-in-react'],
      ['W3C ARIA APG: Button pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/button/'],
      ['MDN: 409 Conflict', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409']
    ],
    portal: { good: ['Sixty minutes: 8 for questions and state, 12 for showing and choosing, 15 for limit and total, 15 for reserving with a conflict, 10 for keyboard, tidying up and showing.', 'Seat picker: store taken ids, chosen ids, status and message. Everything else is derived. On 409 move the gone seats from chosen to taken, keep the others, and name them.'], code: { lang: 'jsx', tags: ['mock interview', 'machine coding'], src: 'async function send() {\n  if (status !== \'idle\' || chosen.length === 0) return;\n  setStatus(\'sending\');\n  try {\n    const answer = await reserve(chosen);\n    if (answer.ok) return setStatus(\'done\');\n    setTaken(new Set([...taken, ...answer.gone]));\n    setChosen(chosen.filter(id => !answer.gone.includes(id)));\n    setMessage(answer.gone.join(\', \') + \' has just been taken. Please choose again.\');\n  } catch {\n    setMessage(\'We could not reach the server. Your choice is still here.\');\n  }\n  setStatus(\'idle\');\n}' } }
  });
})();
