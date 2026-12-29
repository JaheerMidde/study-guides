(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mock-system-design-round', {
    schema: 3,
    id: 'mock-system-design-round',
    track: 'rapid',
    order: 21,
    verified: '2026-12-29',
    level: 'Hard',
    title: 'Mock round: system design, an online exam in 45 minutes',
    concepts: ['mock interview', 'system design', 'offline', 'state'],
    build: { kind: 'talk', time: '45 min', needs: ['Ask questions and set the limits', 'Draw page, data and requests', 'Two deep dives: no answer gets lost, and the clock is right', 'Accessibility, cheating, failure', 'A summary with the prices of your decisions'], hints: ['Ask first: what is the worst thing that can happen here? The design follows from the answer.', 'No answer may get lost: store it in the browser first, then send it, and repeat until the server confirms.', 'The clock: the server knows the end. The browser only shows the difference to it.'] },
    goal: 'After this round you can lead a design conversation for 45 minutes yourself, and you have practised it with a task that has no famous model solution.',
    ask: ['How do you **lead** the conversation instead of being questioned?', 'How do you find the **hardest part** of a task?', 'How do you make sure that **no answer** is lost?', 'What do interviewers **write down** in this round?'],
    plain: '"Design a website on which 50,000 students take an exam at the same time. Ninety minutes, sixty questions." There is no known app that you could copy. That is the point: you must work with the method.',
    start: {
      know: 'You know the design method and have worked through at least four of the design guides.',
      need: 'Take a large piece of paper or a drawing tool. Start the clock, and speak for 45 minutes. It feels strange alone, and it is the best training there is. Open the answers below only after each section.'
    },
    words: [
      ['Outbox', 'A list of messages that still have to be sent. It is stored, so that it survives a crash.'], ['Autosave', 'Saving without a button, after each change.'], ['Clock drift', 'The clock of a device runs wrong or is set wrongly.'], ['Deadline', 'The point in time at which the exam ends.'], ['Thundering herd', 'Very many clients do the same thing in the same moment.'], ['Last write wins', 'If two versions meet, the newer one is kept.'], ['Accommodation', 'An adjustment for one person, such as 25 per cent more time.']
    ],
    big: [
      { figure: 'plan' },
      { ordered: ['**0 to 6:** questions and limits.', '**6 to 14:** page, components, data.', '**14 to 34:** two deep dives.', '**34 to 41:** accessibility, cheating, failure, measuring.', '**41 to 45:** summary and your questions.'] }
    ],
    lesson: [
      { title: 'Questions and limits (6 minutes)', body: [
        { ordered: ['What kinds of questions? *Choice, short text, one long text.*', 'Can one go back and change answers? *Yes, until the end.*', 'Which devices? *Laptops at home, some with bad connections.*', 'Must it work without a connection? *A failure of 20 minutes must not end the exam.*', 'Who checks for cheating? *Another team, but the page must not make it easy.*'] },
        { think: { q: 'What is the worst thing that can happen, and what follows from it?', a: 'An answer is lost, or somebody gets less time than they should. Both destroy trust and cannot be repaired later. So these are my two deep dives. Speed and beautiful transitions are secondary here, and I say that openly.' } },
        { word: ['Accommodation', 'Ask about it yourself: some people get more time, a larger font, or breaks. The end is therefore a value per person and not per exam.'] }
      ] },
      { title: 'Page and data (8 minutes)', body: [
        'The page is an app behind a login: no search engine, one long visit. So it is rendered in the browser, and **everything is loaded before the start**: code, questions, pictures. Then a lost connection cannot stop anybody.',
        { lines: { title: 'The data', lang: 'text', rows: [
          ['exam', 'id, title, questions with id, kind, text, options'],
          ['attempt', 'id, person, startedAt, endsAt, submittedAt'],
          ['answer', 'attempt, question, value, version, savedAt'],
          ['in the browser', 'answers, outbox, current question, marked questions']
        ] } },
        { word: ['Autosave', 'After each choice at once, with texts after one second without typing.'] },
        { think: { q: 'The questions are loaded before the start. How do you prevent somebody from reading them early?', a: 'They are sent encrypted, and the key comes at the start of the exam. The key is tiny, so 50,000 requests at the same second can be handled. Without this trick, 50,000 people would load all questions and pictures in one second.' } }
      ] },
      { title: 'Deep dive 1: no answer gets lost (10 minutes)', body: [
        { word: ['Outbox', 'Each change first goes into IndexedDB, and then to the server. It is removed only after the server has confirmed it.'] },
        { stepper: 'outbox' },
        { word: ['Last write wins', 'Each answer has a version number that grows with each change. The server ignores older ones.'] },
        { play: { id: 'outbox', title: 'Try it: an exam with a broken connection', wait: 500, task: 'Remove the line that compares versions on the server, and send version 1 last. What is stored then?', js: 'const server = { store: {}, online: true, async save(items) {\n  if (!this.online) throw new Error(\'offline\');\n  for (const a of items) if (!(this.store[a.q]?.v >= a.v)) this.store[a.q] = a;\n  return items;\n} };\nconst outbox = new Map();                                   // question -> newest answer\nconst versions = {};\nfunction answer(q, value) {\n  const v = versions[q] = (versions[q] ?? 0) + 1;\n  outbox.set(q, { q, value, v });\n}\nasync function flush() {\n  const batch = [...outbox.values()];\n  if (!batch.length) return;\n  try {\n    for (const a of await server.save(batch)) if (outbox.get(a.q)?.v === a.v) outbox.delete(a.q);\n    console.log(\'saved, waiting:\', outbox.size);\n  } catch (error) { console.log(error.message + \', waiting:\', outbox.size); }\n}\n(async () => {\n  answer(\'1\', \'B\'); await flush();\n  server.online = false;\n  answer(\'1\', \'C\'); answer(\'2\', \'A\'); await flush();\n  server.online = true; await flush();\n  console.log(server.store[\'1\'].value, server.store[\'2\'].value);\n})();' } },
        { think: { q: 'What does the person see during all this?', a: 'Always one honest line: "All answers saved", "Saving…", or "No connection. Your answers are safe on this device, keep going." No window that covers the question. When handing in without a connection, the page says that it still has to send, and must not be closed.' } }
      ] },
      { title: 'Deep dive 2: the clock (10 minutes)', body: [
        { word: ['Clock drift', 'The clock on a laptop may be five minutes wrong, or be changed on purpose.'] },
        { word: ['Deadline', 'The server sends `endsAt` and its own present time. The browser calculates the difference once, and then counts with a clock that cannot be set.'] },
        { play: { id: 'clock', title: 'Try it: a clock that nobody can turn back', task: 'The person sets the clock of the laptop back by an hour. Which of the two values changes?', js: 'let wall = 1000000, steady = 5000;                 // Date.now() and performance.now()\nfunction start(serverNow, endsAt) {\n  const at = steady;\n  return () => endsAt - (serverNow + (steady - at));\n}\nconst wrongEnd = wall + 5400000;                   // calculated with the clock of the laptop\nconst left = start(8000000, 8000000 + 5400000);    // calculated with the server\nconst min = ms => Math.round(ms / 60000);\n\nwall += 600000; steady += 600000;                  // ten minutes pass\nconsole.log(min(wrongEnd - wall), min(left()));\nwall -= 3600000;                                   // somebody turns the clock back\nconsole.log(min(wrongEnd - wall), min(left()));' } },
        { word: ['Thundering herd', 'At the end, 50,000 pages would send at the same second. Since everything has already been saved, handing in is only a small "finished", and it may be spread over 30 seconds.'] },
        { think: { q: 'The time is over while somebody has no connection. What applies?', a: 'This is a rule of the exam, so I ask. My suggestion: input is blocked at the end, and the answers are sent later with the time of each change. The server accepts what was written before the end. It decides, not the browser.' } }
      ] },
      { title: 'Quality and failure (7 minutes)', body: [
        { ordered: ['**Accessibility:** real radio buttons in a `fieldset`, a clear focus after changing the question, everything with the keyboard. The clock is not read out every second, only at 30, 10 and 5 minutes, and it can be hidden.', '**Cheating:** never send the right answers. Leaving the tab can be recorded, but not judged automatically: it can also be a screen reader or a phone call.', '**Crash:** after a reload, the same question is open, with all answers from IndexedDB.', '**Second device:** the newest one becomes active, the old one says so and stops.', '**Release:** no new version during an exam. The version is fixed at the start.', '**Measuring:** size of the outbox, time until confirmation, number of reloads.'] },
        { think: { q: 'How would you test this before 50,000 people rely on it?', a: 'A load test for start, saving and end with simulated clients. Tests in the browser that switch off the network, kill the tab and change the clock. Then a voluntary practice exam with real students a week before, which also shows them the page without pressure.' } }
      ] },
      { title: 'Summary and score (4 minutes)', body: [
        { table: { title: 'What the interviewer writes down', head: ['', 'Weak', 'Strong'], rows: [['questions', 'none, or a list without use', 'each changes the design'], ['leading', 'waits for questions', 'says what comes next'], ['depth', 'everything a little', 'two parts down to the detail'], ['price', '"best practice"', 'names what it costs'], ['failure', 'only the good case', 'connection, crash, end']] } },
        { think: { q: 'How do you summarise such a design in thirty seconds?', a: '"Everything is loaded before the start, so the connection may fail. Each answer goes into a local outbox and is sent with a version until it is confirmed. The end comes from the server, and the browser counts with a steady clock. The price is a more complicated client."' } }
      ] }
    ],
    deeper: [
      { title: 'Five other tasks for this round', body: [
        { ordered: ['A calendar for a team with 200 people.', 'A survey tool with branches and live results.', 'A kitchen screen for restaurants with new orders.', 'An admin page for translations in 20 languages.', 'A widget for comments that other websites embed.'] },
        'Ask for each one first: what is the worst thing that can happen? It is a different answer each time, and it shows you the deep dive.'
      ] },
      { title: 'If the interviewer stays silent', body: [
        'Some say nothing on purpose. Then lead: "I would now go into saving, because I see the largest risk there. Or would you prefer something else?" A decision with an offer is better than asking what to do next each time.'
      ] },
      { title: 'If they interrupt', body: [
        'An interruption is mostly a hint: this is what they want to hear about. Follow it, even if your plan was different. Note where you were, and come back in one sentence later.'
      ] },
      { title: 'Why IndexedDB and not localStorage', body: [
        '`localStorage` works synchronously, holds only about 5 megabytes, and rewrites a whole text for each change. IndexedDB stores objects one by one, is asynchronous and has more room. For sixty short answers both would be enough. With a long text that is saved every second, IndexedDB is the better choice.'
      ] }
    ],
    walk: [
      'What your sheet of paper could look like after 34 minutes:',
      { code: { label: 'on the board', lang: 'text', src: 'worst case: lost answer, wrong time          (→ deep dives)\n\nbefore    GET /exam/7      encrypted questions, pictures, code; all cached\nstart     GET /exam/7/key  { key, serverNow, endsAt }         50,000 at once, tiny\nduring    PUT /attempts/9/answers   [{ q, value, version }]   confirmed versions back\nend       POST /attempts/9/submit   { versions }              spread over 30 s\n\nExamPage\n├─ Clock            steady clock, announces 30 / 10 / 5\n├─ QuestionNav      60 buttons: answered, marked, open\n├─ Question         radio | short text | long text\n└─ SaveStatus       role="status": saved / saving / offline\n\nIndexedDB: answers, outbox, position', notes: ['**The first line** is the reason for everything else. Leave it standing during the whole conversation.', '**PUT with a version** can be repeated without harm.', '**`submit` contains the versions**, so the server notices if an answer is still missing.'] } }
    ],
    mistakes: [
      { wrong: 'Beginning with React, Redux and folders.', right: 'Beginning with people, numbers and the worst case.' },
      { wrong: 'A button "Save".', right: 'Saving by itself, with an honest line.' },
      { wrong: '`Date.now()` for the end of the exam.', right: 'Server time plus a steady clock.' },
      { wrong: 'Going into five parts for two minutes each.', right: 'Two parts for ten minutes each.' }
    ],
    say: [
      'Before I design anything, I want to know what must never happen here. Losing an answer and giving someone the wrong time are the two risks, so I will go deep on those.',
      'I load everything before the start, so a lost connection does not stop the exam. Answers go to a local outbox first and are sent with a version until the server confirms them.',
      'The server owns the deadline. The client computes the offset once and counts with a monotonic clock, so changing the system time has no effect.',
      'The cost is a more complex client. If the network were reliable, I would remove the outbox. I would test this with a load test and a practice exam.'
    ],
    follow: [
      ['How would you support a room with one shared, slow connection?', 'Loading before the start becomes more important, perhaps on the day before. Pictures are kept small. If necessary, a small server in the room keeps the content.'],
      ['What if somebody opens the exam in two tabs?', 'A `BroadcastChannel` or a Web Lock finds this within the browser: only one tab may write. Across devices, the server decides by the newest session.'],
      ['How do you show progress without causing stress?', 'A number of answered questions, and a clock that can be hidden. No red blinking. Announce the last five minutes once, calmly.'],
      ['Which part would you build first?', 'One kind of question, the outbox and the clock, and a practice exam for twenty people. This is the risky part. Long texts, marks and a nice result page come afterwards.']
    ],
    quiz: [
      ['What do you ask first in this task?', 'What the worst thing is that can happen.'],
      ['When is an answer removed from the outbox?', 'When the server has confirmed exactly this version.'],
      ['Who decides when the exam ends?', 'The server.'],
      ['Which clock cannot be turned back by the person?', '`performance.now()`'],
      ['How many deep dives fit into 45 minutes?', 'Two, about ten minutes each.']
    ],
    takeaways: [
      'The worst case leads the design.',
      'Say what comes next, and offer a choice.',
      'Store first, then send, then confirm.',
      'Time comes from the server.',
      'End with the price of your decisions.'
    ],
    figures: [
      { id: 'plan', viewBox: '0 0 360 110', title: 'The 45 minutes', desc: 'Questions 6, page and data 8, two deep dives 20, quality 7, summary 4.', caption: 'Nearly half of the time belongs to two parts. This is where depth becomes visible.',
        svg: `${[[4, 46, 'f-yellow', 'ask'], [52, 62, 'f-blue', 'data'], [116, 76, 'f-green', 'saving'], [194, 76, 'f-green', 'clock'], [272, 52, 'f-purple', 'quality'], [326, 30, 'f-grey', 'end']].map(([x, w, c, s]) => B(x, 26, w, 46, c, s)).join('')}${[[6, '0'], [52, '6'], [116, '14'], [272, '34'], [326, '41'], [354, '45']].map(([x, s]) => T(x, 94, s, 'd-dim d-small d-mid')).join('')}` }
    ],
    steppers: [
      { id: 'outbox', viewBox: '0 0 360 130', title: 'The way of one answer', desc: 'Choose, store locally, send, confirmed, offline case.',
        svg: frames([[['B', '', ''], 'The person chooses B. The page shows it at once.'], [['B', 'B v1', ''], 'It is written into IndexedDB. From now on, a crash does no harm.'], [['C', 'C v2', 'offline'], 'The choice is changed to C while the connection is gone. The outbox keeps only the newest version.'], [['C', 'C v2', 'C v2'], 'The connection is back. The server stores version 2.'], [['C', '', 'C v2'], 'It confirms version 2, and only now does the entry leave the outbox.']].map(([[a, b, c], t]) => [t, `${B(4, 40, 90, 54, 'f-yellow', 'page', a)}${A('M96 67 H128')}${B(132, 40, 96, 54, b ? 'f-blue' : 'f-grey', 'outbox', b || 'empty')}${A('M230 67 H262')}${B(266, 40, 90, 54, c === 'offline' ? 'f-red' : c ? 'f-green' : 'f-grey', 'server', c || 'waiting')}`])) }
    ],
    demos: [],
    prereqs: [['design-method', 'the order of a design round'], ['system-design-rapid-fire', 'quick decisions'], ['form-autosave-drafts-conflicts', 'saving without a button'], ['design-offline-first-app', 'working without a connection'], ['countdown-timer', 'a clock that is right']],
    related: ['design-method', 'design-offline-first-app', 'form-autosave-drafts-conflicts', 'mock-full-loop', 'design-payment-dashboard', 'system-design-rapid-fire'],
    staff: ['Name the rules that others must decide: late answers, second device, more time.', 'Speak about the day itself: who watches, what is the plan if the server fails?', 'Say what you would deliberately not build.'],
    sources: [
      ['MDN: Performance.now()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now'],
      ['MDN: Using IndexedDB', 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB'],
      ['MDN: Web Locks API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API']
    ],
    portal: { good: ['Lead the 45 minutes: ask for the worst case, draw page and data, go deep twice for ten minutes, then quality, then a summary with prices.', 'Online exam: load everything before the start, store each answer in an outbox and send it with a version until it is confirmed; the server owns the deadline, and the browser counts with `performance.now()`.'], code: { lang: 'js', tags: ['mock interview', 'system design'], src: 'function answer(q, value) {\n  const v = versions[q] = (versions[q] ?? 0) + 1;\n  outbox.set(q, { q, value, v });                     // also written to IndexedDB\n}\nasync function flush() {\n  const batch = [...outbox.values()];\n  if (!batch.length) return;\n  const saved = await putAnswers(batch);              // throws when offline: nothing is lost\n  for (const a of saved) if (outbox.get(a.q)?.v === a.v) outbox.delete(a.q);\n}\nconst startedAt = performance.now();\nconst timeLeft = () => endsAt - (serverNow + (performance.now() - startedAt));' } }
  });
})();
