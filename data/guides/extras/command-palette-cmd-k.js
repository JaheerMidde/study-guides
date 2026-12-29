(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('command-palette-cmd-k', {
    schema: 3,
    id: 'command-palette-cmd-k',
    track: 'extras',
    order: 12,
    level: 'Hard',
    title: 'Command palette (Cmd+K): fuzzy search and keyboard control',
    concepts: ['ui', 'accessibility', 'algorithms', 'keyboard'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a search window for commands that opens with Cmd + K, forgives sloppy typing, and is used with the keyboard alone.',
    ask: ['Only commands, or also pages and people?', 'How many entries?', 'Should typing errors be forgiven?', 'Which shortcut, and does the page already use it?'],
    plain: 'In many programs one presses Cmd + K, a field appears, you type "newf" and gets "New file". Quickly built: a field, a filter, a list. But why does "newf" find anything at all, although these four letters stand nowhere together? Which hit is on top? Where is the focus, if you type **and** walks through a list at the same time?',
    start: {
      know: 'You know `<dialog>` and how a list is controlled with the arrow keys.',
      need: 'There are three separate parts: a **shortcut** for the whole page, a **search** that gives points, and a **list** that is controlled from the text field. The search is a pure function and can be built first.'
    },
    words: [
      ['Command palette', 'A window with a search field for everything that the app can do.'], ['Fuzzy search', 'The letters only have to come in this order.'], ['Score', 'Points for how well something fits.'], ['Greedy', 'Always take the first that fits.'], ['Dynamic programming', 'Solve small parts once and build the best whole from them.'], ['Combobox', 'A text field with a list.'], ['aria-activedescendant', '"This row is active", without moving the focus.'], ['metaKey', 'The Cmd key on a Mac.'], ['repeat', 'The key is being held down.']
    ],
    big: [
      { figure: 'parts' },
      { ordered: ['Letters in the right order.', 'Give points.', 'Find the best way.', 'The list, controlled from the field.', 'The shortcut.', 'Close, then run.'] }
    ],
    lesson: [
      {
        title: 'Letters in the right order',
        body: [
          { word: ['Command palette', 'Its commands are a simple list: `{ id, name, run }`. With `includes` you would find "New file" only by typing exactly a piece of it.'] },
          { word: ['Fuzzy search', 'People type abbreviations. So ask only: do the letters occur in **this order**? What lies in between does not matter.'] },
          { play: { id: 'order', title: 'Try it: does it fit?', js: "function fits(query, name) {\n  let from = 0;\n  for (const letter of query.toLowerCase()) {\n    const at = name.toLowerCase().indexOf(letter, from);\n    if (at < 0) return false;\n    from = at + 1;                       // go on looking behind it\n  }\n  return true;\n}\nconst names = ['New file', 'New window', 'Open file', 'Save all'];\nfor (const q of ['newf', 'nw', 'of', 'fo']) console.log(q.padEnd(5), names.filter(n => fits(q, n)));", task: 'Why does "fo" find nothing, although "Open file" contains both letters?' } },
          { think: { q: 'With short inputs a great deal fits. What is missing?', a: 'An order. The best has to be on top, because most people press Enter at once.' } }
        ]
      },
      {
        title: 'Where do the commands come from?',
        body: [
          'A palette is only as good as its list. In a large app, commands come from many places: the menu, the present page, a plugin. How do they get into the list without one file knowing everything?',
          'The idea: a small **registry**. Anyone who has a command registers it, and takes it back when it disappears.',
          { play: { id: 'registry', title: 'Try it: register and take back', task: 'Let two pages register the same id. Which one should win? Decide, and write it.', js: "function createRegistry() {\n  const commands = new Map();\n  return {\n    register(list) {\n      for (const c of list) commands.set(c.id, c);\n      return () => { for (const c of list) if (commands.get(c.id) === c) commands.delete(c.id); };   // only your own ones\n    },\n    visible: context => [...commands.values()].filter(c => c.when?.(context) ?? true),\n  };\n}\nconst registry = createRegistry();\nregistry.register([\n  { id: 'home', name: 'Go to the start page', run() {} },\n  { id: 'logout', name: 'Log out', when: c => c.loggedIn, run() {} },\n]);\nconst leaveOrders = registry.register([{ id: 'export', name: 'Export the orders', run() {} }]);\n\nconst names = c => registry.visible(c).map(x => x.id).join(', ');\nconsole.log('logged in, on the page \"orders\":', names({ loggedIn: true }));\nleaveOrders();                                                    // the page is left\nconsole.log('logged in, on another page:     ', names({ loggedIn: true }));\nconsole.log('logged out:                     ', names({ loggedIn: false }));" } },
          'In React this is an effect: register when the page appears, and the returned function is the cleanup.',
          { lines: { title: 'in a page', lang: 'jsx', rows: [
            ['useEffect(() => registry.register([', 'The effect returns what `register` returns: the function for taking back.'],
            ["  { id: 'export', name: 'Export the orders', run: exportOrders },", 'A name, and what should happen.'],
            [']), [exportOrders]);', 'Register again if the function changes.']
          ] } },
          'A good command has more than a name:',
          { table: { title: 'What belongs to a command?', head: ['Field', 'Example', 'For what?'], rows: [
            ['`name`', '"Export the orders"', 'is shown and searched. Begins with a verb.'],
            ['`words`', '"download", "csv"', 'other words for the same thing. Searched, but not shown.'],
            ['`group`', '"Orders"', 'heading in the list'],
            ['`keys`', '`⌘E`', 'shown at the right, so that people learn the shortcut'],
            ['`when`', 'logged in?', 'hide what is not possible at the moment']
          ] } },
          'The field `words` is underestimated. People do not know what **you** have called the thing. Anyone who searches "dark" should find "Change the theme".',
          { think: { q: 'Hide commands that are not possible, or show them in grey?', a: 'Hide them in a palette. A grey line in a list for quick typing is only in the way. In a menu it is different: there a grey entry shows that the thing exists.' } }
        ]
      },
      {
        title: 'Give points',
        body: [
          { word: ['Score', 'What would a person consider a good hit? Two things: letters at the **beginnings of words**, and letters that **stand together**. Give points for these, and take some away for gaps.'] },
          { lines: { title: 'A simple rule', lang: 'text', rows: [
            ['+ 1', 'for each letter that was found'],
            ['+ 8', 'if it stands at the beginning of a word'],
            ['+ 6', 'if it stands directly behind the previous one'],
            ['- 1 to - 3', 'for a gap, depending on its size']
          ] } },
          { play: { id: 'score', title: 'Try it: count points for a way', js: "function points(name, places) {\n  let sum = 0;\n  places.forEach((at, i) => {\n    sum += at === 0 || name[at - 1] === ' ' ? 9 : 1;\n    if (i > 0) sum += at === places[i - 1] + 1 ? 6 : -Math.min(3, at - places[i - 1] - 1);\n  });\n  return sum;\n}\nconsole.log('nf in [N]ew [f]ile: ', points('New file', [0, 4]));\nconsole.log('ne in [Ne]w file:   ', points('New file', [0, 1]));\nconsole.log('ne in Ope[n] th[e]: ', points('Open the', [3, 7]));", task: 'Calculate by hand: 9 + 9 - 3. For which line is it right?' } },
          'The numbers are not a law. Try them with real inputs of your app, and write down which hit should be on top.',
          { think: { q: 'Someone uses "New file" a hundred times a day. Should this count?', a: 'Yes, a few extra points for recently used ones. But fewer than for a word beginning, so that a clearly better hit still wins.' } }
        ]
      },
      {
        title: 'Find the best way',
        body: [
          { word: ['Greedy', 'Step 1 took the **first** letter that fits. That answers "does it fit?" correctly. But for the points it often is the wrong way:'] },
          { stepper: 'ring' },
          { word: ['Dynamic programming', 'So try all ways, but cleverly. For each letter, remember for each place only the **best** way so far that ends there. The next letter builds on that.'] },
          { play: { id: 'best', title: 'Try it: first or best way', js: "const start = (t, i) => i === 0 || t[i - 1] === ' ' ? 9 : 1;\nconst gap = (a, b) => b === a + 1 ? 6 : -Math.min(3, b - a - 1);\n\nfunction match(query, name) {\n  const text = name.toLowerCase();\n  let ways = null;                                             // best way for each end\n  for (const letter of query.toLowerCase()) {\n    const next = [];\n    for (let i = 0; i < text.length; i++) {\n      if (text[i] !== letter) continue;\n      if (!ways) { next.push({ score: start(text, i), at: [i] }); continue; }\n      let best = null;\n      for (const w of ways) {\n        const last = w.at.at(-1);\n        if (last < i && (!best || w.score + gap(last, i) > best.score)) best = { score: w.score + gap(last, i), at: w.at };\n      }\n      if (best) next.push({ score: best.score + start(text, i), at: [...best.at, i] });\n    }\n    ways = next;\n  }\n  return (ways ?? []).reduce((a, b) => a && a.score >= b.score ? a : b, null);\n}\nconst show = (n, m) => [...n].map((c, i) => m.at.includes(i) ? '[' + c + ']' : c).join('').replaceAll('][', '');\nfor (const n of ['Bring the ring', 'Print images']) console.log(n, '->', show(n, match('ring', n)), match('ring', n).score);", task: 'Take `sky` and the names `Show the key to the sky` and `Reset sky`.' } },
          'The places `at` are also what you mark in bold. Build `<mark>` elements from them, never HTML as text, since names come from people.',
          { think: { q: 'Is that not too slow?', a: 'With 1,000 short names it takes a few milliseconds. First filter with the quick test from step 1, and calculate the best way only for what fits.' } }
        ]
      },
      {
        title: 'What is shown before anybody types?',
        body: [
          'The palette opens, and the field is empty. All 200 commands in alphabetical order help nobody. Show what is probably wanted: the last used ones, and what fits the present page.',
          'How do you put "often" and "recently" together in one number? A simple way: each use gives a point, and points become less with time. After a week, a use counts only half:',
          { play: { id: 'recent', title: 'Try it: often and recently', task: 'Was "Export" used too long ago? Set the half-life to 30 days.', js: "const now = 100;                                                     // today is day 100\nconst uses = { export: [40, 41, 42, 43, 44], invite: [99], theme: [92, 95, 98] };   // on which days?\nconst halfLife = 7;                                                  // days\n\nconst weight = days => days.reduce((sum, day) => sum + 0.5 ** ((now - day) / halfLife), 0);\nconst order = Object.entries(uses)\n  .map(([id, days]) => ({ id, uses: days.length, weight: Number(weight(days).toFixed(2)) }))\n  .toSorted((a, b) => b.weight - a.weight);\norder.forEach(x => console.log(x));" } },
          '"Export" was used most often, but 56 days ago. So it comes last. "Theme" was used three times this week.',
          'Use the same number when searching too, but only as a **small** addition to the score. Otherwise a favourite that fits badly pushes away the exact hit. And limit it: the hundredth use must not count a hundred times.',
          { think: { q: 'Someone types "ex" and presses Enter without looking, every day. What must not happen?', a: 'The first hit must not change from one day to the next. So let the habit help the entry that was chosen for **this input** before.' } }
        ]
      },
      {
        title: 'Controlled from the field',
        body: [
          { word: ['Combobox', 'While walking with the arrows, people want to go on typing. So the focus stays in the text field **the whole time**.'] },
          { word: ['aria-activedescendant', 'The active row is only marked. With this attribute the field tells a screen reader which one it is:'] },
          { lines: { title: 'The field', lang: 'jsx', rows: [
            ['role="combobox"', 'A field with a list.'],
            ['aria-expanded="true" aria-controls={listId}', 'Which list.'],
            ['aria-activedescendant={rowId}', 'The id of the active row.']
          ] } },
          { table: { title: 'Keys', head: ['Key', 'Effect'], rows: [
            ['up, down', 'other row, and at the end around to the start'],
            ['Enter', 'run the active one'],
            ['Escape', 'close, done by `<dialog>`'],
            ['left, right, Home, End', 'belong to the text field']
          ] } },
          'Each new letter sets the active row to the first one. And remember it by its **id**, not by its number.',
          { demo: 0 },
          { think: { q: 'The active row is far down. Why do you not see it?', a: 'Without focus, the browser does not scroll by itself. So call `row.scrollIntoView({ block: "nearest" })`.' } }
        ]
      },
      {
        title: 'The shortcut',
        body: [
          { word: ['metaKey', 'On a Mac, shortcuts use Cmd (`metaKey`), elsewhere Ctrl (`ctrlKey`). Do not simply accept both: on a Mac, Ctrl + K deletes to the end of the line in text fields.'] },
          { word: ['repeat', 'Anyone who holds the keys down sends the event 30 times a second. Without a check, the window flickers.'] },
          { play: { id: 'key', title: 'Try it: whose key is it?', js: "function isOurs(e, mac) {\n  if (e.repeat || e.defaultPrevented) return false;      // held down, or taken by an editor\n  if (e.shiftKey || e.altKey || e.key.toLowerCase() !== 'k') return false;\n  return !!(mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey);\n}\nconst press = extra => ({ key: 'k', ...extra });\nconsole.log('Mac, Cmd+K:    ', isOurs(press({ metaKey: true }), true));\nconsole.log('Mac, Ctrl+K:   ', isOurs(press({ ctrlKey: true }), true));\nconsole.log('Windows, Ctrl+K:', isOurs(press({ ctrlKey: true }), false));\nconsole.log('held down:     ', isOurs(press({ metaKey: true, repeat: true }), true));\nconsole.log('in the editor: ', isOurs(press({ metaKey: true, defaultPrevented: true }), true));", task: 'Why is `defaultPrevented` the right question for a text editor on the page that uses Cmd + K for links?' } },
          'And always a visible button as well, with the shortcut on it. Otherwise only those find it who know it, and on a phone nobody.',
          { think: { q: 'Why `preventDefault()` when it is ours?', a: 'Some browsers use Ctrl + K for their search bar. Both would open.' } }
        ]
      },
      {
        title: 'Close, then run',
        body: [
          'For the window take `<dialog>` with `showModal()`. This gives you Escape, the locked background, and when closing, the focus returns to where it was.',
          'Just this is a trap with Enter. Suppose the command is "Go to the search field":',
          { play: { id: 'run', title: 'Try it: the order', js: "let focus = 'article';\nconst dialog = { back: 'article', close() { focus = this.back; } };\nconst command = { run() { focus = 'search field'; } };\n\ncommand.run(); dialog.close();\nconsole.log('run, then close:', focus);\n\ndialog.close(); command.run();\nconsole.log('close, then run:', focus);", task: 'With which commands would nobody notice the mistake?' } },
          'So first close, then run.',
          { demo: 1 },
          { think: { q: 'Should the text still be in the field when opening again?', a: 'Mostly it is better empty, with the last used commands below. If the text stays, mark it, so that the next letter replaces it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Results from the server', body: [
        'Show the commands at once, and fetch people or pages with a pause of about 200 ms. Put them into a group of their own below. If they arrive late, they must not push the active row away.'
      ] },
      { title: 'Accents and other scripts', body: [
        '`café` should be found with `cafe`. `normalize("NFD")` separates the letter from its accent, then the accents can be removed. Do this letter by letter, so that the places for marking stay right.'
      ] },
      { title: 'Very many entries', body: [
        'With 50,000, search in a web worker, show only the best 50, and use the previous result: whatever does not fit "ne" does not fit "new" either.'
      ] },
      { title: 'Pages in the palette', body: [
        '"Change theme …" opens a second list in the same window. Backspace in the empty field goes back. Announce the new list with its name.'
      ] }
    ],
    walk: [
      'The search as a pure function, with places for marking:',
      { code: { label: 'search.js', lang: 'jsx', src: "const fold = c => c.normalize('NFD')[0].toLowerCase();                 // é -> e\nconst start = (t, i) => i === 0 || /[\\s\\-_/]/.test(t[i - 1]) ? 9 : 1;\nconst gap = (a, b) => b === a + 1 ? 6 : -Math.min(3, b - a - 1);\n\nexport function match(query, name) {\n  const text = [...name].map(fold);\n  let ways = null;\n  for (const letter of [...query].filter(c => c.trim()).map(fold)) {\n    const next = [];\n    for (let i = 0; i < text.length; i++) {\n      if (text[i] !== letter) continue;\n      if (!ways) { next.push({ score: start(text, i), at: [i] }); continue; }\n      let best = null;\n      for (const w of ways) {\n        const last = w.at.at(-1), score = w.score + gap(last, i);\n        if (last < i && (!best || score > best.score)) best = { score, at: w.at };\n      }\n      if (best) next.push({ score: best.score + start(text, i), at: [...best.at, i] });\n    }\n    if (next.length === 0) return null;\n    ways = next;\n  }\n  return ways ? ways.reduce((a, b) => a.score >= b.score ? a : b) : { score: 0, at: [] };\n}\n\nexport function search(commands, query, recent = []) {\n  return commands\n    .map(command => ({ command, hit: match(query, command.name), used: recent.indexOf(command.id) }))\n    .filter(r => r.hit)\n    .map(r => ({ ...r, score: r.hit.score + (r.used < 0 ? 0 : Math.max(0, 4 - r.used)) }))\n    .sort((a, b) => b.score - a.score || a.command.name.length - b.command.name.length)\n    .slice(0, 50);\n}\n\nexport function isOurs(e, mac = /Mac|iP/.test(navigator.platform)) {\n  if (e.repeat || e.defaultPrevented || e.shiftKey || e.altKey || e.key.toLowerCase() !== 'k') return false;\n  return mac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey;\n}" } },
      'And the window:',
      { code: { label: 'CommandPalette.jsx', lang: 'jsx', src: "import { useEffect, useId, useRef, useState } from 'react';\n\nfunction Marked({ name, at }) {\n  return [...name].map((c, i) => at.includes(i) ? <mark key={i}>{c}</mark> : c);\n}\n\nexport function CommandPalette({ commands }) {\n  const dialog = useRef(null), id = useId();\n  const [query, setQuery] = useState('');\n  const [chosen, setActive] = useState(null);\n  const [recent, setRecent] = useState([]);\n  const results = search(commands, query, recent);\n  const at = Math.max(0, results.findIndex(r => r.command.id === chosen));     // gone? then the first\n  const active = results[at]?.command;\n\n  useEffect(() => {\n    const onKey = e => {\n      if (!isOurs(e)) return;\n      e.preventDefault();\n      dialog.current.open ? dialog.current.close() : dialog.current.showModal();\n    };\n    window.addEventListener('keydown', onKey);\n    return () => window.removeEventListener('keydown', onKey);\n  }, []);\n  useEffect(() => {\n    if (active) document.getElementById(id + active.id)?.scrollIntoView?.({ block: 'nearest' });\n  }, [active, id]);\n\n  function run(command) {\n    dialog.current.close();                                // first close: the focus goes back\n    setRecent([command.id, ...recent.filter(r => r !== command.id)].slice(0, 4));\n    command.run();                                         // now it may move the focus\n  }\n  function onKeyDown(e) {\n    if (e.nativeEvent.isComposing || results.length === 0) return;\n    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {\n      e.preventDefault();                                  // the caret must not jump\n      const next = (at + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;\n      setActive(results[next].command.id);\n    }\n    if (e.key === 'Enter') { e.preventDefault(); run(active); }\n  }\n  return (\n    <>\n      <button onClick={() => dialog.current.showModal()}>Search commands <kbd>⌘ K</kbd></button>\n      <dialog ref={dialog} aria-label=\"Commands\" onClose={() => { setQuery(''); setActive(null); }}>\n        <input autoFocus role=\"combobox\" aria-label=\"Search commands\" aria-expanded=\"true\" aria-autocomplete=\"list\"\n          aria-controls={id} aria-activedescendant={active ? id + active.id : undefined}\n          value={query} onChange={e => { setQuery(e.target.value); setActive(null); }} onKeyDown={onKeyDown} />\n        <ul id={id} role=\"listbox\" aria-label=\"Commands\">\n          {results.map(({ command, hit }) => (\n            <li key={command.id} id={id + command.id} role=\"option\" aria-selected={command === active}\n              onPointerDown={e => e.preventDefault()} onClick={() => run(command)}>\n              <Marked name={command.name} at={hit.at} />\n            </li>\n          ))}\n        </ul>\n        <p role=\"status\">{results.length === 0 ? `Nothing found for “${query}”.` : `${results.length} commands`}</p>\n      </dialog>\n    </>\n  );\n}" } },
      { lines: { title: 'What to notice', lang: 'jsx', rows: [
        ['setActive(null)', 'With each new letter the first row is active again.'],
        ['onPointerDown … preventDefault()', 'A click on a row does not take the focus from the field.'],
        ['dialog.close(); … command.run();', 'In this order.'],
        ['isComposing', 'Enter that finishes a character is not our Enter.']
      ] } }
    ],
    mistakes: [
      { wrong: '`name.includes(query)`', right: 'Letters in the right order, with points.' },
      { wrong: 'Always taking the first fitting letter.', right: 'The best way, otherwise order and marking are wrong.' },
      { wrong: 'The focus jumps into the list.', right: 'It stays in the field. `aria-activedescendant` shows the row.' },
      { wrong: '`metaKey || ctrlKey`', right: 'Depending on the system.' },
      { wrong: 'Run first, then close.', right: 'Close first. Closing puts the focus back.' }
    ],
    say: [
      'I separate three parts: a shortcut for the page, a search with points, and a list that is controlled from the text field. The window is a `<dialog>`.',
      'For the search, the letters only have to come in the right order. Beginnings of words and neighbouring letters give points, gaps cost some. I look for the best way with dynamic programming, since the first one often marks the wrong letters.',
      'The focus stays in the field. The arrows only change `aria-activedescendant`, and each new letter begins with the first row.',
      'For the shortcut I look at the system, at `repeat` and at `defaultPrevented`. On Enter I close first and then run. And there is always a button.'
    ],
    follow: [
      ['How would you forgive typing errors?', 'Allow one wrong or missing letter for a few points less, but only from about four letters on. Otherwise everything fits. For large amounts I would take a finished library.'],
      ['How do you test it?', 'The search with a table: input, and what must be on top. The palette with Testing Library: open, type, arrow, Enter, and check what ran and where the focus is.'],
      ['How do you group results?', 'With `role="group"` and a heading in the listbox. The arrows skip headings. The group with the best hit goes on top.'],
      ['Why not only a finished library?', 'cmdk does the list and the keys well, and I would use it. The points, the shortcut and closing before running still have to be understood.'],
      ['How do commands of a single page get into the palette?', 'Through a registry. The page registers its commands in an effect and takes them back in the cleanup. A `when` hides what is not possible at the moment.'],
      ['What do you show with an empty field?', 'Recently and often used commands. Each use is a point that loses half of its value per week.']
    ],
    quiz: [
      ['What does fuzzy search demand?', 'The letters in this order, with anything in between.'],
      ['What gives extra points?', 'Word beginnings and letters standing together.'],
      ['Why is greedy not enough?', 'The first way is often not the best one.'],
      ['Where is the focus while walking through the list?', 'In the text field.'],
      ['Why ask for `e.repeat`?', 'A key held down would open and close all the time.'],
      ['What comes first on Enter?', 'Closing.'],
      ['Why does a command need extra search words?', 'People use other words than you. "dark" should find "Change the theme".']
    ],
    takeaways: [
      'Order of letters, then points.',
      'Best way instead of first way.',
      'The focus stays in the field.',
      'Take no shortcut from others.',
      'Close, then run.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 180', title: 'Three parts',
        desc: 'Shortcut opens dialog; field text goes to search; list; Enter runs command.',
        caption: 'The search in the middle knows nothing of the window. So it can be tested alone.',
        svg: `${B(6, 14, 100, 44, 'f-yellow', '⌘ K', 'opens')}${A('M108 36 H128')}<rect class="f-grey" x="134" y="8" width="220" height="164" rx="8"/>${B(146, 20, 196, 36, 'f-blue', 'nf')}${['[N]ew [f]ile', 'Ope[n] [f]ile'].map((t, i) => B(146, 68 + i * 42, 196, 36, i ? 'f-grey' : 'f-green', t)).join('')}${T(244, 164, 'focus stays above', 'd-dim d-small d-mid')}${B(6, 112, 100, 48, 'f-yellow', 'search', 'gives points')}${A('M144 38 L104 106')}${A('M108 136 H140')}`
      }
    ],
    steppers: [
      {
        id: 'ring', viewBox: '0 0 360 120', title: '"ring" in "Bring the ring"',
        desc: 'First way takes ring in Bring; best way takes the word ring.',
        svg: frames([[[1, 2, 3, 4], 'f-red', '1 + 7 + 7 + 7 = 22', 'The first way: r, i, n, g in "Bring". All together, but in the middle of a word.'], [[10, 11, 12, 13], 'f-green', '9 + 7 + 7 + 7 = 30', 'The best way: the word "ring". Its beginning gives 8 points more.']].map(([at, c, s, t]) => [t, `${[...'Bring the ring'].map((l, i) => l === ' ' ? '' : B(5 + i * 25, 24, 23, 34, at.includes(i) ? c : 'f-grey', l)).join('')}${T(180, 94, s, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Search with points',
        intro: 'Type an abbreviation. Arrow keys and Enter work as well.',
        markup: `<div class="demo-stage"><label>Command <input type="text" class="cp-i" role="combobox" aria-expanded="true" aria-controls="cp-list-1" autocomplete="off" spellcheck="false" value="of"></label><div class="cp-l" role="listbox" id="cp-list-1" aria-label="Commands"></div></div><p class="demo-readout cp-r" aria-live="polite"></p>`,
        css: `.cp-l{min-height:190px;margin-top:8px}.cp-l div{padding:4px 8px;border-radius:4px;display:flex;justify-content:space-between}.cp-l [aria-selected=true]{outline:2px solid var(--accent)}.cp-l b{color:var(--accent)}`,
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['New file', 'New window', 'Open file', 'Open folder', 'Save all', 'Show key bindings', 'Go to line', 'Toggle full screen', 'Reopen closed file', 'Print images']; let act = 0, R = [];
          const st = (t, i) => i === 0 || t[i - 1] === ' ' ? 9 : 1, gp = (a, b) => b === a + 1 ? 6 : -Math.min(3, b - a - 1);
          function m(q, n) { const t = n.toLowerCase(); let w = null; for (const c of q.toLowerCase().replaceAll(' ', '')) { const x = []; for (let i = 0; i < t.length; i++) { if (t[i] !== c) continue; if (!w) { x.push({ s: st(t, i), at: [i] }); continue; } let b = null; for (const y of w) { const l = y.at.at(-1); if (l < i && (!b || y.s + gp(l, i) > b.s)) b = { s: y.s + gp(l, i), at: y.at }; } if (b) x.push({ s: b.s + st(t, i), at: [...b.at, i] }); } w = x; } return w ? w.reduce((a, b) => a && a.s >= b.s ? a : b, null) : { s: 0, at: [] }; }
          function draw(t) { R = N.map(n => ({ n, h: m($('.cp-i').value, n) })).filter(r => r.h).sort((a, b) => b.h.s - a.h.s).slice(0, 6); $('.cp-l').replaceChildren(...R.map((r, i) => { const d = document.createElement('div'), a = document.createElement('span'), p = document.createElement('span'); d.id = 'cp-o-' + i; d.setAttribute('role', 'option'); d.setAttribute('aria-selected', i === act); [...r.n].forEach((c, k) => { if (r.h.at.includes(k)) { const b = document.createElement('b'); b.textContent = c; a.append(b); } else a.append(c); }); p.textContent = r.h.s + ' points'; d.append(a, p); d.addEventListener('pointerdown', e => { e.preventDefault(); act = i; draw(r.n + ' was run.'); }); return d; })); if (R.length) $('.cp-i').setAttribute('aria-activedescendant', 'cp-o-' + act); else $('.cp-i').removeAttribute('aria-activedescendant'); G.put($('.cp-r'), t ?? (R.length ? 'Active: ' + R[act].n : 'Nothing found.')); }
          $('.cp-i').addEventListener('input', () => { act = 0; draw(); }); $('.cp-i').addEventListener('keydown', e => { if (!R.length) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : R.length - 1)) % R.length; draw(); } if (e.key === 'Enter') draw(R[act].n + ' was run.'); }); draw();
        },
        read: 'Try "nf", "key" and "full". The bold letters show which way was counted.'
      },
      {
        title: 'Press a key',
        intro: 'Choose what happens. Should the palette open?',
        markup: `<div class="demo-controls"><label>System <select class="pk-s"><option value="1">Mac</option><option value="0">Windows or Linux</option></select></label><label>Keys <select class="pk-k"><option value="m">Cmd / Windows key + K</option><option value="c">Ctrl + K</option><option value="cs">Ctrl + Shift + K</option></select></label><label><input type="checkbox" class="pk-r"> held down</label><label><input type="checkbox" class="pk-d"> an editor has used it</label></div><p class="demo-readout pk-o" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const mac = $('.pk-s').value === '1', k = $('.pk-k').value; let t = 'It opens.'; if ($('.pk-d').checked) t = 'It stays closed: defaultPrevented is true, the key belongs to the editor.'; else if ($('.pk-r').checked) t = 'It stays closed: repeat is true, this is not a new press.'; else if (k === 'cs') t = 'It stays closed: with Shift it is another shortcut.'; else if (mac && k === 'c') t = 'It stays closed: on a Mac this deletes to the end of the line.'; else if (!mac && k === 'm') t = 'It stays closed: this key belongs to the system.'; G.put($('.pk-o'), t); }
          root.addEventListener('change', draw); draw();
        },
        read: 'For each system there is exactly one combination that opens it.'
      }
    ],
    prereqs: [['accessible-modal-dialog-element', 'what `<dialog>` does by itself'], ['keyboard-navigation-focus', 'focus and active row'], ['autocomplete-build', 'a field with a list']],
    related: ['accessible-modal-dialog-element', 'keyboard-navigation-focus', 'memoize', 'file-explorer-tree', 'kanban-board'],
    staff: [
      'Each area registers its own commands.',
      'Local at once, server results below, late answers thrown away.',
      'Pages as a pile for commands that ask something.',
      'Measure how often the first row is taken.'
    ],
    sources: [
      ['W3C APG: Combobox Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/'],
      ['MDN: aria-activedescendant', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant'],
      ['MDN: showModal()', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal'],
      ['MDN: KeyboardEvent.repeat', 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/repeat'],
      ['MDN: String.normalize()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize'],
      ['Apple: Mac keyboard shortcuts', 'https://support.apple.com/en-us/102650'],
      ['cmdk: a finished command menu for React', 'https://github.com/dip/cmdk']
    ],
    portal: {
      good: ['Fuzzy search: the letters in this order, with points for word beginnings and neighbours, minus gaps. Look for the best way with dynamic programming. Greedy marks "B[ring]" for "ring" and puts the wrong command on top.', 'The focus stays in the field, `aria-activedescendant` shows the active row, remembered by id. `metaKey` on a Mac, `ctrlKey` elsewhere, and ignore `repeat` and `defaultPrevented`. `<dialog>.close()` first, then run the command.'],
      code: { lang: 'js', tags: ['fuzzy search', 'dynamic programming', 'keyboard', 'machine coding'], src: "function match(query, text) {                 // both already in small letters\n  let ways = null;                              // the best way for each end\n  for (const letter of query) {\n    const next = [];\n    for (let i = 0; i < text.length; i++) {\n      if (text[i] !== letter) continue;\n      if (!ways) { next.push({ score: start(text, i), at: [i] }); continue; }\n      let best = null;\n      for (const w of ways) {\n        const last = w.at.at(-1), score = w.score + gap(last, i);   // +6 together, -3 at most\n        if (last < i && (!best || score > best.score)) best = { score, at: w.at };\n      }\n      if (best) next.push({ score: best.score + start(text, i), at: [...best.at, i] });\n    }\n    ways = next;\n  }\n  return ways?.reduce((a, b) => a && a.score >= b.score ? a : b, null);\n}" }
    }
  });
})();
