(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('debugging-unknown-code-round', {
    schema: 3,
    id: 'debugging-unknown-code-round',
    track: 'extras',
    order: 40,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'The debugging round: find mistakes in code you have never seen',
    concepts: ['debugging', 'javascript', 'react', 'interview rounds'],
    build: { time: '45 min', needs: ['Repeat the problem and describe it in one sentence', 'Say an assumption and test it, before you change code', 'Find the cause, not only the place', 'Repair it with the smallest change, and check it'], hints: ['Read the error message completely, and start at the first line of the stack trace that belongs to the project.', 'Halve the way: is the value still right in the middle? Then the mistake lies behind it.', 'Look at the borders first: response of the server, state after an update, order of async answers.'] },
    goal: 'After this guide you have a fixed way through unknown code: repeat, narrow down, find the cause, repair, protect. And you know the ten mistakes that are most often hidden in such tasks.',
    ask: ['Where do you **begin** in a project with fifty files?', 'How do you find the place **without** reading everything?', 'How do you know that you found the **cause** and not a symptom?', 'What do you **say** while you search?'],
    plain: 'You get a small app that somebody else has written, and a list of complaints: "The search shows old results." "The total is wrong." You have 45 minutes. How do you proceed, instead of reading around at random?',
    start: {
      know: 'You know the DevTools, React, and asynchronous code.',
      need: 'This round is not about knowing the mistake by heart. The interviewer watches your **method**. A calm search that finds three of five mistakes counts more than five lucky hits that you cannot explain.'
    },
    words: [
      ['Reproduce', 'Make the mistake appear again on purpose, with fixed steps.'], ['Stack trace', 'The list of calls that led to an error. The newest one stands at the top.'], ['Breakpoint', 'A mark at which the browser pauses the code, so that you can look at all variables.'], ['Hypothesis', 'A guess that you can test: "If this is right, then I should see that."'], ['Bisecting', 'Halving the area in which the mistake can be, again and again.'], ['Root cause', 'The first wrong thing in the chain. Everything else follows from it.'], ['Regression test', 'A test that fails with the mistake and passes with the repair, so that it cannot come back.']
    ],
    big: [
      { stepper: 'way' },
      { table: { title: 'The ten usual suspects', head: ['Complaint', 'Look first at'], rows: [['"The page does not update"', 'state changed in place, same reference'], ['"It shows an old value"', 'closure with an old state, missing dependency'], ['"Old results after quick typing"', 'answers in the wrong order, no abort'], ['"It loads for ever"', 'effect that sets its own dependency'], ['"The wrong row is ticked"', '`key={index}` in a list that changes'], ['"The total is wrong"', 'text plus number, `reduce` without a start value'], ['"Works, but slower and slower"', 'listener or timer without a cleanup'], ['"0 stands on the page"', '`list.length && …` in JSX'], ['"An error is never shown"', 'missing `await`, `fetch` without a check of `ok`'], ['"The sorting is strange"', '`sort()` without a function, or on the state itself']] } }
    ],
    lesson: [
      { title: 'The first five minutes', body: [
        { ordered: ['Start the app, and use it like a customer. What is it for?', 'Read `package.json` and the folder names. Which framework, which libraries, is there a test?', 'Find the entry and the component of the page with the complaint. Read only this way, not all files.', 'Repeat the first complaint yourself.'] },
        { word: ['Reproduce', '"Type `pen`, delete it quickly, type `bag`: the list shows pens." Without fixed steps, you cannot know later whether your repair helped.'] },
        { think: { q: 'You cannot repeat the complaint. What do you do?', a: 'Ask for the conditions: browser, data, speed of the network, first visit or not. Then make them worse on purpose: slow network in the DevTools, empty list, very quick clicks. Many mistakes appear only with bad timing.' } }
      ] },
      { title: 'Read the error message', body: [
        { word: ['Stack trace', 'Read it from the top. Skip lines of libraries until you meet the first file of the project.'] },
        { lines: { title: 'A typical message', lang: 'text', rows: [
          ["TypeError: Cannot read properties of undefined (reading 'name')", 'Something **before** `.name` is `undefined`. Not `name` itself.'],
          ['    at Row (Row.jsx:12:24)', 'Here it was noticed: line 12, column 24.'],
          ['    at renderWithHooks (react-dom.js:…)', 'React. Skip it.'],
          ['    at App (App.jsx:30)', 'Here `Row` was created. Perhaps the wrong value comes from there.']
        ] } },
        { word: ['Root cause', 'The place of the error is often not the place of the mistake. `item?.name` would silence the message, and the question would remain why `item` is `undefined`.'] },
        { play: { id: 'trace', title: 'Try it: the error and its cause', task: 'The error is thrown in `label`. Where is the mistake? Repair it there.', js: 'const users = [{ id: 1, name: \'Asha\' }, { id: 2, name: \'Ravi\' }];\nfunction find(id) { users.find(u => u.id === id); }\nfunction label(user) { return user.name.toUpperCase(); }\ntry {\n  console.log(label(find(2)));\n} catch (error) {\n  console.log(error.message);\n}', solution: 'const users = [{ id: 1, name: \'Asha\' }, { id: 2, name: \'Ravi\' }];\nfunction find(id) { return users.find(u => u.id === id); }   // the return was missing\nfunction label(user) { return user.name.toUpperCase(); }\ntry {\n  console.log(label(find(2)));\n} catch (error) {\n  console.log(error.message);\n}' } },
        { think: { q: 'Which question leads from the symptom to the cause?', a: '"Where does this value come from?" Ask it again at each step: `user` comes from `find(2)`, and `find` returns nothing. When you reach a place that is wrong **by itself**, although all its inputs are right, you have found the cause.' } }
      ] },
      { title: 'Halve the area', body: [
        { word: ['Bisecting', 'Data flow through a chain: server, state, calculation, page. Check a value in the middle. Is it right? Then look behind it. Is it wrong? Then look before it.'] },
        { figure: 'halve' },
        { word: ['Breakpoint', 'Set it in the middle, in the Sources panel. You see all variables at once, and need not guess which one to log. A conditional breakpoint stops only for `id === 7`.'] },
        { word: ['Hypothesis', 'Say it aloud before you look: "I think that the response already contains the wrong price. Then I should see it in the Network panel." Whatever comes out, you know more.'] },
        { think: { q: 'Is `console.log` forbidden?', a: 'No. It is good when timing matters, since a breakpoint changes the timing. Log with a name: `console.log({ price })`. Remove it at the end. But show at least once that you can use a breakpoint.' } }
      ] },
      { title: 'Five mistakes to practise', body: [
        'Each of the following programs contains one mistake from the table. Predict first, then run, then repair.',
        { play: { id: 'bugs1', title: 'Bug 1: old answers win', wait: 500, task: 'The person typed "pen" and then "bag". Repair `search`, so that only the newest answer counts.', js: 'let shown = \'\';\nconst server = q => new Promise(r => setTimeout(r, q === \'pen\' ? 80 : 20, \'results for \' + q));\nasync function search(q) {\n  shown = await server(q);\n}\nsearch(\'pen\');\nsearch(\'bag\');\nsetTimeout(() => console.log(shown), 150);', solution: 'let shown = \'\', newest = 0;\nconst server = q => new Promise(r => setTimeout(r, q === \'pen\' ? 80 : 20, \'results for \' + q));\nasync function search(q) {\n  const mine = ++newest;\n  const answer = await server(q);\n  if (mine === newest) shown = answer;\n}\nsearch(\'pen\');\nsearch(\'bag\');\nsetTimeout(() => console.log(shown), 150);' } },
        { play: { id: 'bugs2', title: 'Bugs 2 to 4: a small cart', task: 'Expected: total 30, sorted by price 5, 25, and the original order unchanged. Find three mistakes.', js: 'const items = [{ name: \'Bag\', price: \'25\' }, { name: \'Pen\', price: \'5\' }];\nconst total = items.reduce((sum, item) => sum + item.price, 0);\nconst sorted = items.sort((a, b) => a.price > b.price);\nconsole.log(\'total\', total);\nconsole.log(\'sorted\', sorted.map(i => i.name));\nconsole.log(\'original\', items.map(i => i.name));', solution: 'const items = [{ name: \'Bag\', price: \'25\' }, { name: \'Pen\', price: \'5\' }]\n  .map(i => ({ ...i, price: Number(i.price) }));                 // 1. prices are texts\nconst total = items.reduce((sum, item) => sum + item.price, 0);\nconst sorted = items.toSorted((a, b) => a.price - b.price);      // 2. a number, not a boolean  3. a copy\nconsole.log(\'total\', total);\nconsole.log(\'sorted\', sorted.map(i => i.name));\nconsole.log(\'original\', items.map(i => i.name));' } },
        { play: { id: 'bugs3', title: 'Bug 5: an error that nobody sees', wait: 400, task: 'The server answers with status 500. Why does the page say "saved"? There are two mistakes.', js: 'const fetchOrder = async () => ({ ok: false, status: 500 });\nasync function save() {\n  try {\n    const response = fetchOrder();\n    console.log(\'saved\');\n  } catch (error) {\n    console.log(\'failed\', error.message);\n  }\n}\nsave();', solution: 'const fetchOrder = async () => ({ ok: false, status: 500 });\nasync function save() {\n  try {\n    const response = await fetchOrder();                                   // 1. await\n    if (!response.ok) throw new Error(\'status \' + response.status);        // 2. fetch does not reject for 500\n    console.log(\'saved\');\n  } catch (error) {\n    console.log(\'failed\', error.message);\n  }\n}\nsave();' } },
        { think: { q: 'In the cart, the wrong total is "0255". What does this text tell you at once?', a: 'It is a text and not a number: 0, "25" and "5" were joined. So somewhere a price is a string. The type of a wrong result often leads directly to the cause: `NaN` means a failed conversion, "[object Object]" an object in a text, "undefined" a missing value.' } }
      ] },
      { title: 'Repair and protect', body: [
        { ordered: ['Make the **smallest** change that removes the cause. Do not tidy up everything on the way.', 'Repeat the steps from the beginning. Is the mistake gone?', 'Look for the same mistake elsewhere: `sort(` in the whole project.', 'Say which test would have found it, and write it if there is time.'] },
        { word: ['Regression test', 'Write it **before** the repair, and see it fail. A test that was never red proves nothing.'] },
        { think: { q: 'While searching, you find another mistake that nobody asked about. What do you do?', a: 'Write it down, say it aloud and go on with the first one. At the end, the interviewer decides what you do with the remaining time. Changing two things at once makes it impossible to say which change helped.' } }
      ] },
      { title: 'What you say', body: [
        { lines: { title: 'Sentences that help', lang: 'text', rows: [
          ['"I can repeat it: …"', 'You work with facts.'],
          ['"My guess is …, and I check it by …"', 'You have a method.'],
          ['"This rules out the server."', 'You narrow down.'],
          ['"The cause is …, the message was only the symptom."', 'You have understood it.'],
          ['"In a real project, I would also …"', 'You think beyond the repair: a test, a note in the log, a type.']
        ] } },
        { think: { q: 'You have been stuck for five minutes. What do you say?', a: 'What you know, what you have ruled out, and the two possibilities that are left. Then ask: "I would look at the store next. Or is there something about the data that I should know?" Silence is the worst choice, because nobody can help you or see your thinking.' } }
      ] }
    ],
    deeper: [
      { title: 'git bisect', body: [
        'If something worked last week, Git can find the commit: `git bisect start`, mark one good and one bad commit, and test what Git offers. With 1,000 commits, that takes about 10 steps, because each one halves the rest. With a script, `git bisect run npm test` does it alone.'
      ] },
      { title: 'React tools', body: [
        'The Components panel shows props, state and hooks of the selected component, and lets you change them. The Profiler answers "Why did this render?". For a wrong value, go up in the tree until the value is right: the mistake lies between these two components.'
      ] },
      { title: 'Mistakes that disappear when you look', body: [
        'If it works with a breakpoint and fails without one, timing is the cause: a race, an animation, a debounce. Slow down the network instead of the code. Log with times: `performance.now()`. The order of the lines then shows who was first.'
      ] },
      { title: 'The code review round', body: [
        'A related task: you get a pull request and comment on it. Sort what you find: wrong or dangerous first, then hard to understand, then matters of taste. For each point, say the consequence: "With two quick clicks, this sends twice." Also name something that is good.'
      ] }
    ],
    walk: [
      'A React component with four hidden mistakes. Take five minutes before you read the notes:',
      { code: { label: 'Orders.jsx, with mistakes', lang: 'jsx', src: 'function Orders({ userId }) {\n  const [orders, setOrders] = useState([]);\n  const [query, setQuery] = useState(\'\');\n\n  useEffect(() => {\n    fetch(\'/api/orders?user=\' + userId)\n      .then(res => res.json())\n      .then(setOrders);\n  }, []);\n\n  const visible = orders.filter(o => o.title.includes(query));\n\n  return (\n    <div>\n      <input value={query} onChange={e => setQuery(e.target.value)} />\n      {visible.length && <p>{visible.length} orders</p>}\n      {visible.map((order, i) => <Row key={i} order={order} />)}\n    </div>\n  );\n}', notes: ['**1. `[]`** although the effect uses `userId`: after changing the user, the old orders stay. Also, there is no abort, so a late answer can win.', '**2. No check of `res.ok`** and no `catch`: with a status of 500, `orders` becomes an error object, and `filter` throws.', '**3. `visible.length && …`** shows a 0 on the page when nothing is found.', '**4. `key={i}`**: while filtering, rows change their position, and a `Row` with a state of its own shows the state of its neighbour.', '**Not wrong, but worth a remark:** the input has no label, and the search distinguishes capital letters.'] } },
      { code: { label: 'Orders.jsx, repaired', lang: 'jsx', src: 'function Orders({ userId }) {\n  const [orders, setOrders] = useState([]);\n  const [failed, setFailed] = useState(false);\n  const [query, setQuery] = useState(\'\');\n\n  useEffect(() => {\n    const controller = new AbortController();\n    setFailed(false);\n    fetch(\'/api/orders?user=\' + userId, { signal: controller.signal })\n      .then(res => { if (!res.ok) throw new Error(\'Status \' + res.status); return res.json(); })\n      .then(setOrders)\n      .catch(() => { if (!controller.signal.aborted) setFailed(true); });\n    return () => controller.abort();\n  }, [userId]);\n\n  const visible = orders.filter(o => o.title.toLowerCase().includes(query.toLowerCase()));\n\n  return (\n    <div>\n      <label>Search <input value={query} onChange={e => setQuery(e.target.value)} /></label>\n      {failed && <p role="alert">The orders could not be loaded.</p>}\n      {visible.length > 0 && <p>{visible.length} orders</p>}\n      {visible.map(order => <Row key={order.id} order={order} />)}\n    </div>\n  );\n}', notes: ['**Each change answers one finding.** In the interview, make them one after the other and check each one.'] } }
    ],
    mistakes: [
      { wrong: 'Changing code before you can repeat the mistake.', right: 'First fixed steps, then a guess, then the change.' },
      { wrong: 'Adding `?.` until the message disappears.', right: 'Ask why the value is missing.' },
      { wrong: 'Reading all files from top to bottom.', right: 'Follow the way of one wrong value.' },
      { wrong: 'Rewriting the component because the style is not yours.', right: 'The smallest repair. Suggest the rest.' },
      { wrong: 'Searching in silence.', right: 'Say guess, check and result.' }
    ],
    say: [
      'First I reproduce the problem and describe it in one sentence with exact steps. Then I narrow it down: is the data already wrong in the network response, in the state, or only in the rendering?',
      'I form a hypothesis and test it with a breakpoint or a log, before I change anything. I look for the root cause, the first place where correct input becomes wrong output.',
      'Then I make the smallest fix, repeat the steps, and add a regression test. I also search for the same pattern elsewhere.',
      'If I get stuck, I say what I have ruled out and which two options remain.'
    ],
    follow: [
      ['How do you debug something that only happens in production?', 'I start with the error report: message, stack trace through source maps, browser, version, and the last steps of the user. Then I try the same data and conditions locally. If that fails, I add targeted logging behind a flag.'],
      ['How do you find a slow place?', 'With the Performance panel: record, look for the longest task, and read which function takes the time. I do not guess, because the slow place is rarely where one expects it.'],
      ['What do you do if a test fails only sometimes?', 'I run it a hundred times and look for what is not fixed: time, order, random values, a missing wait. Then I control this thing. Repeating a failed test automatically only hides the mistake.'],
      ['How do you explain a mistake to people who do not program?', 'What they saw, who was affected, since when, and that it is repaired. Then one sentence on how we prevent it. No blame, and no technical words that they did not ask for.']
    ],
    quiz: [
      ['What is the first step for every complaint?', 'Repeat it with fixed steps.'],
      ['"Cannot read properties of undefined (reading \'name\')". What is `undefined`?', 'The value before `.name`.'],
      ['How many steps does halving need for 1,000 commits?', 'About 10.'],
      ['What does the total "0255" suggest?', 'A price is a string.'],
      ['Why must the regression test fail first?', 'Otherwise it does not prove that it finds the mistake.'],
      ['What do you do with a second mistake that you notice?', 'Write it down and finish the first one.']
    ],
    takeaways: [
      'Repeat, guess, check, repair, protect.',
      'Follow one wrong value.',
      'Cause, not symptom.',
      'Smallest change, one at a time.',
      'Think aloud.'
    ],
    figures: [
      { id: 'halve', viewBox: '0 0 360 150', title: 'Halve the way of the value', desc: 'Server, state, calculation, page. Check in the middle: right, so look to the right; then check the calculation.', caption: 'Two looks are enough for four stations. With sixteen, it would be four.',
        svg: `${['server', 'state', 'sum', 'page'].map((s, i) => B(4 + i * 91, 50, 78, 46, ['f-green', 'f-green', 'f-red', 'f-yellow'][i], s) + (i < 3 ? A(`M${84 + i * 91} 73 H${93 + i * 91}`) : '')).join('')}${T(134, 30, '1st look: right', 'd-dim d-small d-mid')}${A('M134 34 V46')}${T(232, 124, '2nd look: wrong', 'd-dim d-small d-mid')}${A('M225 112 V100')}` }
    ],
    steppers: [
      { id: 'way', viewBox: '0 0 360 120', title: 'The way through every bug', desc: 'Repeat, narrow down, cause, repair, protect.',
        svg: frames([['Repeat', 'Find steps with which the mistake appears each time.'], ['Narrow', 'Halve the area: server, state, calculation, page.'], ['Cause', 'Find the first place at which something right becomes something wrong.'], ['Repair', 'Make the smallest change, and repeat the steps.'], ['Protect', 'Write a test, and look for the same mistake elsewhere.']].map(([s, t], n) => [n + 1 + '. ' + t, `${['Repeat', 'Narrow', 'Cause', 'Repair', 'Protect'].map((x, i) => B(4 + i * 71, 36, 66, 46, i === n ? 'f-yellow' : i < n ? 'f-green' : 'f-grey', x)).join('')}`])) }
    ],
    demos: [],
    prereqs: [['devtools', 'the panels of the DevTools'], ['fix-fetch-race', 'answers in the wrong order'], ['output-react', 'state, effects and keys'], ['output-types-equality', 'text and number']],
    related: ['devtools', 'fix-fetch-race', 'find-memory-leak', 'stale-closure-countdown', 'ai-assisted-coding-round'],
    staff: ['Say how you would prevent the whole class of mistakes: a type, a lint rule, a shared hook.', 'Weigh the repair: now a small one, later the clean one, and write down why.', 'Lead the search if several people are in the room: divide the possibilities.'],
    sources: [
      ['Chrome for Developers: Debug JavaScript', 'https://developer.chrome.com/docs/devtools/javascript'],
      ['React: You might not need an effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['Git: git-bisect', 'https://git-scm.com/docs/git-bisect']
    ],
    portal: { good: ['Reproduce with fixed steps, narrow the area by halving the path of one wrong value, test a hypothesis before changing code, find the root cause, make the smallest fix, add a regression test.', 'Check the usual suspects: mutated state, stale closures, race conditions, `key={index}`, missing `await` or `ok` check, strings instead of numbers. Think aloud.'], code: { lang: 'js', tags: ['debugging', 'interview'], src: '// symptom: "old results after quick typing"\n// 1. repeat: slow network, type "pen", then "bag"\n// 2. hypothesis: the answer for "pen" arrives last\n// 3. check: log the query together with each answer\n// 4. fix the cause, not the symptom:\nuseEffect(() => {\n  const controller = new AbortController();\n  search(query, controller.signal).then(setResults, () => {});\n  return () => controller.abort();\n}, [query]);\n// 5. protect: a test with two answers in the wrong order' } }
  });
})();
