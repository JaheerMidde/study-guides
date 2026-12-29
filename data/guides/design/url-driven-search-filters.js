(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('url-driven-search-filters', {
    schema: 3,
    id: 'url-driven-search-filters',
    track: 'design',
    order: 14,
    level: 'Medium',
    title: 'Design a search results page whose filters live in the URL',
    concepts: ['routing', 'state', 'performance', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a search page whose filters are in the address, so that reloading, sharing and the Back button work.',
    ask: ['A page has a text field, filters, sorting and pages. What belongs in the **address**?', 'Someone **edits the address** by hand. What happens?', 'Which changes get a step in the **history**?', 'Two filters are pressed quickly, and the first answer is slower. What is shown?'],
    plain: 'You filter for "blue, under 500", and send the link to a friend. The friend sees all products. Why? And how do you do it better?',
    start: {
      know: 'You know `useState`, `useEffect` and debounce.',
      need: 'The usual way is to keep filters in the state. Here we turn it around: the **address is the state**. The page reads from it, and a filter only changes the address.'
    },
    words: [
      ['Query string', 'The part after the `?`: `?q=pen&max=500`.'], ['URLSearchParams', 'A tool of the browser for reading and writing it.'], ['Source of truth', 'The one place where a value is really stored.'], ['pushState', 'New address with a new step in the history.'], ['replaceState', 'New address, without a new step.'], ['popstate', 'The event for Back and Forward.'], ['Draft', 'The text that is being typed, before it counts.'], ['Debounce', 'Wait for a pause while typing.'], ['Live region', 'Text that is read out when it changes.'],
      ['Canonical', 'The one official address of a page that can be reached under many.']
    ],
    big: [
      { figure: 'circle' },
      { ordered: ['Decide what belongs in the address.', 'Read it carefully: `parse`.', 'Write it uniformly: `write`.', 'Give Back a meaning.', 'Give the text field a draft.', 'Show only the matching answer.'] }
    ],
    lesson: [
      {
        title: 'What belongs in the address?',
        body: [
          'One question decides: **Should a friend see the same when I send the link?**',
          { table: { title: 'In the address or not?', head: ['Thing', 'Address?'], rows: [['search text, filters, sorting, page', 'yes'], ['is the filter menu open?', 'no'], ['the text that is being typed', 'no, only when it is finished'], ['the results', 'no, they are loaded']] } },
          { word: ['Query string', 'The address `/products?q=pen&colour=blue&max=500&page=2` says everything.'] },
          { word: ['Source of truth', 'So do **not** store the filters a second time in `useState`. Two copies drift apart: after Back, the address shows something different from the page.'] },
          { think: { q: 'What do you gain by it, besides sharing?', a: 'Reloading, Back and Forward, bookmarks, opening in a new tab. All of it without extra code.' } }
        ]
      },
      {
        title: 'Read carefully: parse',
        body: [
          { word: ['URLSearchParams', 'Takes the text apart. But an address can come from anywhere: an old link, a typing mistake, someone who plays around. So check every value, and take a default if it is wrong. **Never** crash.'] },
          { play: { id: 'parse', title: 'Try it: parse', js: "const COLOURS = ['blue', 'green', 'red'];\nconst START = { q: '', colour: [], max: null, page: 1 };\n\nconst number = text => (/^\\d{1,6}$/.test(text ?? '') ? Number(text) : null);\n\nfunction parse(search) {\n  const from = new URLSearchParams(search);\n  return {\n    q: (from.get('q') ?? '').trim().slice(0, 80),\n    colour: COLOURS.filter(c => from.getAll('colour').includes(c)),   // only known ones\n    max: number(from.get('max')),\n    page: number(from.get('page')) || 1,\n  };\n}\n\nconsole.log(parse('?q=pen&colour=blue&colour=red&max=500'));\nconsole.log(parse(''));\nconsole.log(parse('?colour=purple&max=cheap&page=-3'));", task: 'What does `Number(null)` return? Why would `Number(from.get(\'max\'))` therefore be a mistake?' } },
          { think: { q: 'Why does `parse` always return all fields?', a: 'Then the rest of the program never has to ask whether something is missing.' } }
        ]
      },
      {
        title: 'Write uniformly: write',
        body: [
          'The way back: from the filters to an address. Two rules: always the **same order**, and **leave out** what has its default value.',
          { play: { id: 'write', title: 'Try it: write', js: "const START = { q: '', colour: [], max: null, page: 1 };\n\nfunction write(filters) {\n  const to = new URLSearchParams();\n  for (const name of Object.keys(START)) {\n    const value = filters[name];\n    if (Array.isArray(value)) value.forEach(v => to.append(name, v));\n    else if (value !== START[name]) to.set(name, value);\n  }\n  return to.toString();\n}\n\nconsole.log(write({ q: 'blue pen', colour: ['blue', 'red'], max: 500, page: 1 }));\nconsole.log('empty: \"' + write(START) + '\"');\n\n// changing a filter always goes back to page 1\nconst change = (filters, patch) => ({ ...filters, page: 1, ...patch });\nconsole.log(write(change({ ...START, page: 7 }, { max: 100 })));\nconsole.log(write(change({ ...START, page: 7 }, { page: 8 })));", task: 'What happens to the space in "blue pen"? And to `&` in "pen & paper"?' } },
          'So the same choice always has the same address. This is practical: the address is also the key for the cache.',
          { think: { q: 'Why does every new filter go back to page 1?', a: 'With the new filter there may be only two pages. Page 7 would be empty.' } }
        ]
      },
      {
        title: 'What does Back do?',
        body: [
          { word: ['pushState', 'A new step. Back undoes it.'] },
          { word: ['replaceState', 'Changes the current step. Back jumps over it.'] },
          { stepper: 'history' },
          { table: { title: 'Which one when?', head: ['Change', 'History'], rows: [['a filter, sorting, another page', 'push: Back undoes it'], ['typing in the search field', 'one step per search, not per letter']] } },
          { word: ['popstate', 'When someone goes back, the browser changes the address and sends this event. The page then reads the address again.'] },
          'With Next.js or React Router you do not call these functions yourself: `router.push(…)`, `router.replace(…)` and `useSearchParams()` do the same.',
          { demo: 0 },
          { think: { q: 'What happens if each letter is a push?', a: 'After "pencil" you have to press Back six times to leave the page.' } }
        ]
      },
      {
        title: 'Many addresses, one page: canonical',
        body: [
          '`/shoes?colour=red&size=42`, `/shoes?size=42&colour=red` and `/shoes?colour=red&size=42&from=mail`. For you this is the same page. For a search engine these are three. With ten filters there are millions of combinations.',
          'Why is this bad? A search engine visits only a limited number of pages per day. If it spends them on filter combinations, it finds your new products weeks later. And the "good reputation" of a page is spread over many addresses.',
          { word: ['Canonical', 'A line in the head that says: "The official address of this page is …". The search engine then puts all variants together under this one.'] },
          { lines: { title: 'in the head of the page', lang: 'html', rows: [
            ['<link rel="canonical" href="https://shop.example/shoes?colour=red">', 'Always complete, with `https://`. It stands on **all** variants and shows the same one.'],
            ['<meta name="robots" content="noindex, follow">', 'For combinations that nobody searches for: do not list them, but follow the links on them.']
          ] } },
          'Take **one** of the two per page. "This is the official one" and "do not list me" at the same time contradict each other.',
          { play: { id: 'canonical', title: 'Try it: which address is the official one?', task: 'Let the page number stay in. Why does page 2 need an address of its own?', js: "const ALLOWED = ['colour', 'page'];                          // only these make a page of their own\nfunction canonical(address) {\n  const url = new URL(address);\n  const out = new URLSearchParams();\n  for (const name of ALLOWED) {                              // fixed order, everything else falls away\n    const value = url.searchParams.get(name);\n    if (value && !(name === 'page' && value === '1')) out.set(name, value.toLowerCase());\n  }\n  const text = out.toString();\n  return url.origin + url.pathname + (text ? '?' + text : '');\n}\nfor (const a of ['?size=42&colour=Red', '?colour=red&from=mail', '?colour=red&page=1', '?sort=price&page=3'])\n  console.log(a.padEnd(24), '->', canonical('https://shop.example/shoes' + a));" } },
          { table: { title: 'What do you do with which filter?', head: ['Address', 'Does someone search for it?', 'Decision'], rows: [
            ['`/shoes?colour=red`', '"red shoes": yes', 'list it, with a heading and text of its own'],
            ['`?colour=red&size=42&max=60`', 'no', 'canonical to `?colour=red`, or `noindex`'],
            ['`?sort=price`', 'no', 'canonical without `sort`'],
            ['`?from=mail`', 'no', 'canonical without it']
          ] } },
          'Sorting shows the same products in another order. So it is the same page. Page 3, on the other hand, shows **other** products and needs its own canonical, not the one of page 1.',
          { think: { q: 'Is `canonical` an order that search engines must obey?', a: 'No, a strong hint. If the pages are very different, they ignore it.' } }
        ]
      },
      {
        title: 'The text field needs a draft',
        body: [
          { word: ['Draft', 'If the field showed the text from the address directly, it would be slow, and `trim` would swallow every space while typing. So it has its own state.'] },
          { word: ['Debounce', 'After a pause of 300 milliseconds, the draft goes into the address.'] },
          { lines: { title: 'SearchField.jsx', lang: 'jsx', rows: [
            ['function SearchField({ q, onSearch }) {', '`q` is the search text from the address. `onSearch` writes a new one into it.'],
            ['  const [draft, setDraft] = useState(q);', 'The draft is what stands in the field at this moment.'],
            ['  useEffect(() => { setDraft(q); }, [q]);', 'If the address changes from outside, for example with Back, the field follows.'],
            ['  useEffect(() => {', 'The second effect waits until the user pauses.'],
            ['    if (draft.trim() === q) return;', 'Nothing new to search for, so do nothing.'],
            ['    const timer = setTimeout(() => onSearch(draft.trim()), 300);', 'Search 300 milliseconds after the last key press. `trim()` removes spaces at both ends.'],
            ['    return () => clearTimeout(timer);', 'At the next key press, the old timer is cancelled. So only the last one gets through.'],
            ['  }, [draft]);', 'Run again whenever the draft changes.'],
            ['  return <label>Search <input type="search" value={draft} onChange={e => setDraft(e.target.value)} /></label>;', 'The field shows the draft, and each key press changes only the draft.'],
            ['}', '']
          ] } },
          { think: { q: 'Why does the field have to follow when `q` changes?', a: 'After Back, the address contains the old search. The field must show it as well.' } }
        ]
      },
      {
        title: 'Show only the matching answer',
        body: [
          'Two filters quickly one after the other: two requests. The first can arrive last. So store the answer together with its address, and show it as current only if both match.',
          { ordered: ['Cancel the old request with an `AbortController`.', 'Compare: does the answer belong to the present address?', 'While loading, leave the **old list** there, a little paler. An empty page flickers.'] },
          { word: ['Live region', 'A line with `role="status"`: "31 products". So everybody hears that something has happened.'] },
          { demo: 1 },
          { think: { q: 'Nothing was found. What do you show?', a: '"No products for blue, under 20", and a button that removes the filters. Never only an empty page.' } }
        ]
      },
      {
        title: 'Save a search',
        body: [
          '"Red shoes, size 42, under 60" should be kept: "Tell me when something new comes." Because everything is in the address, this is nearly for free. A saved search is **a name and an address**.',
          { lines: { title: 'what is stored', lang: 'json', rows: [
            ['{ "name": "Red shoes, 42",', 'Chosen by the person, with a suggestion made from the filters.'],
            ['  "query": "colour=red&size=42&max=60",', 'Exactly what `write(filters)` gives. Without page and sorting.'],
            ['  "seenUpTo": 8812,', 'The highest product number that was already seen.'],
            ['  "notify": "daily" }', 'Never, daily, or at once.']
          ] } },
          'Opening it means: go to this address. No second way of filtering has to be built.',
          'Two things people forget:',
          { ordered: ['**Old searches after a change.** In a year the filter `colour` is perhaps called `color`. `parse` must still understand the old names, for searches as well as for links in old mails.', '**How many are new?** The server counts hits with a number above `seenUpTo`. When the search is opened, the number moves up.'] },
          'And **sharing**: a button "Copy link" helps on phones, where the address is hidden. `navigator.share({ url })` opens the menu of the phone. Without this function, copy it with `navigator.clipboard.writeText`.',
          { lines: { title: 'share', lang: 'js', rows: [
            ['async function share() {', 'Only allowed directly after a click.'],
            ["  const url = location.origin + location.pathname + '?' + write(filters);", 'The clean address, without `from=mail`.'],
            ['  if (navigator.share) await navigator.share({ title: document.title, url }).catch(() => {});', 'The menu of the phone. If someone closes it, this counts as an error. Ignore it.'],
            ["  else { await navigator.clipboard.writeText(url); say('Link copied'); }", 'Otherwise copy it, and say so.'],
            ['}', 'The end.']
          ] } },
          { think: { q: 'Should a shared link contain the sorting?', a: 'Yes. The friend should see the same. But for a **saved** search leave it out, because the sorting does not change which products belong to it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'It also works without JavaScript', body: [
        'A `<form method="get">` with fields `q`, `colour` and `max` produces exactly such an address by itself. If the server reads it, the page works at once, and JavaScript only makes it more comfortable.'
      ] },
      { title: 'Search engines', body: [
        'With filters there are thousands of addresses with almost the same content. Set `noindex` for combinations, and allow only a few important ones, such as `/pens/blue`.'
      ] },
      { title: 'A panel with "Apply"', body: [
        'On a phone, filters are often in a panel with a button. Then the panel has a draft for **all** filters, and "Apply" makes one single step out of it.'
      ] },
      { title: 'Numbers beside the filters', body: [
        '"Blue (12)" tells people in advance what they will get. These numbers must come from the server and belong to the current choice.'
      ] }
    ],
    walk: [
      'The complete page with the tools of the browser:',
      { code: { label: 'ProductSearch.jsx', lang: 'jsx', src: "const COLOURS = ['blue', 'green', 'red'];\nconst START = { q: '', colour: [], page: 1 };\n\nfunction parse(search) {\n  const from = new URLSearchParams(search);\n  const page = from.get('page') ?? '';\n  return {\n    q: (from.get('q') ?? '').trim().slice(0, 80),\n    colour: COLOURS.filter(c => from.getAll('colour').includes(c)),\n    page: /^\\d{1,4}$/.test(page) ? Number(page) || 1 : 1,\n  };\n}\n\nfunction write(filters) {\n  const to = new URLSearchParams();\n  for (const name of Object.keys(START)) {\n    const value = filters[name];\n    if (Array.isArray(value)) value.forEach(v => to.append(name, v));\n    else if (value !== START[name]) to.set(name, value);\n  }\n  return to.toString();\n}\n\nfunction useAddress() {\n  const search = useSyncExternalStore(\n    onChange => {\n      window.addEventListener('popstate', onChange);\n      return () => window.removeEventListener('popstate', onChange);\n    },\n    () => window.location.search,\n  );\n  const filters = parse(search);\n  function change(patch) {\n    history.pushState(null, '', '?' + write({ ...filters, page: 1, ...patch }));\n    window.dispatchEvent(new PopStateEvent('popstate'));      // tell our own page\n  }\n  return [filters, change];\n}\n\nfunction ProductSearch({ load }) {\n  const [filters, change] = useAddress();\n  const key = write(filters);\n  const [answer, setAnswer] = useState({ key: null, products: [], count: 0 });\n\n  useEffect(() => {\n    const controller = new AbortController();\n    load(key, controller.signal)\n      .then(result => { if (!controller.signal.aborted) setAnswer({ key, ...result }); })\n      .catch(() => { if (!controller.signal.aborted) setAnswer({ key, products: [], count: 0, failed: true }); });\n    return () => controller.abort();\n  }, [key, load]);\n\n  const isLoading = answer.key !== key;\n\n  return (\n    <main>\n      <fieldset>\n        <legend>Colour</legend>\n        {COLOURS.map(c => (\n          <label key={c}>\n            <input\n              type=\"checkbox\"\n              checked={filters.colour.includes(c)}\n              onChange={e => change({\n                colour: e.target.checked ? [...filters.colour, c] : filters.colour.filter(x => x !== c),\n              })}\n            />\n            {c}\n          </label>\n        ))}\n      </fieldset>\n\n      <p role=\"status\">\n        {isLoading ? 'Loading…' : answer.failed ? 'That did not work.' : 'Products found: ' + answer.count}\n      </p>\n      <ul style={{ opacity: isLoading ? 0.5 : 1 }}>\n        {answer.products.map(p => <li key={p.id}>{p.name}</li>)}\n      </ul>\n    </main>\n  );\n}", notes: [
        '**No `useState` for the filters.** They are read from the address at each rendering.',
        '**`key`** is the address itself: it decides when to load, and to which question an answer belongs.',
        '**`pushState` sends no event**, so we send one ourselves. A router does this for you.',
        '**The old list stays** and becomes paler while the new one is loading.'
      ] } }
    ],
    mistakes: [
      { wrong: 'Filters in `useState`, and an effect writes them into the address.', right: 'Two copies drift apart. Read from the address.' },
      { wrong: '`Number(params.get(\'max\'))`', right: 'Without `max` this is 0. First check whether there are digits.' },
      { wrong: 'A wrong value shows an error page.', right: 'Take the default, and show something useful.' },
      { wrong: 'A history step for each letter.', right: 'One step per search, after a pause.' },
      { wrong: 'The page number stays with a new filter.', right: 'Go back to page 1.' },
      { wrong: '`canonical` on page 3 that points to page 1.', right: 'Page 3 shows other products. It points to itself.' }
    ],
    say: [
      'Whatever a friend should see when I send the link belongs in the address: text, filters, sorting, page. The address is the only truth, I do not keep a second copy in the state.',
      'parse reads it carefully: only known values, defaults for the rest, never an error. write creates one address for one choice, always in the same order and without defaults. A new filter goes to page 1.',
      'Filters are push, so Back undoes them. The text field has a draft and searches after a pause. An answer counts only if it belongs to the present address, and the old list stays while loading.'
    ],
    follow: [
      ['How do you do it in Next.js?', '`searchParams` in the page on the server for loading, `useSearchParams` and `router.push` in the client components for changing.'],
      ['How do you build a price slider?', 'Move it with a draft, and write into the address only when it is released.'],
      ['How do you test `parse` and `write`?', 'They are pure functions: `parse(write(filters))` must give the same filters again. And a list of nonsense addresses must never crash.'],
      ['How do you keep the place in the list after Back from a product?', 'The browser does it by itself if the list is there at once. So keep the answers in a cache, for example with TanStack Query.'],
      ['What do you do against thousands of filter addresses in the search engine?', 'A fixed order in the address, `canonical` to the variant that people search for, and `noindex` for the rest. Never both on one page.'],
      ['How do you save a search?', 'As a name and the query string. Opening it is only a link. `parse` must understand old names later as well.']
    ],
    quiz: [
      ['How do you decide whether something belongs in the address?', 'Should a friend see the same with the link?'],
      ['What does `parse` do with `?max=cheap`?', 'It takes the default value.'],
      ['Why does `write` leave out default values?', 'So that the same choice always has the same, short address.'],
      ['Push or replace for a filter?', 'Push. Then Back undoes it.'],
      ['What is the draft in the text field for?', 'So that typing remains quick, and not every letter counts.'],
      ['How do you recognise an old answer?', 'Its address is not the present one.'],
      ['Does another sorting need its own canonical address?', 'No. It shows the same products, so it points to the address without sorting.']
    ],
    takeaways: [
      'The address is the state.',
      'Read carefully, write uniformly.',
      'Back undoes one decision.',
      'The text field has a draft.',
      'Answer and address must match.'
    ],
    figures: [
      {
        id: 'circle', viewBox: '0 0 360 190', title: 'The address in the middle',
        desc: 'The address is read with parse, that gives the filters. The page shows them. A click changes the filters, write makes a new address.',
        caption: 'A click never changes the page directly, but the address.',
        svg: `${B(80, 8, 200, 44, 'f-yellow', '?q=pen&amp;colour=blue')}${A('M240 52 L280 88')}${T(286, 70, 'parse', 'd-dim d-small')}${B(210, 92, 142, 44, 'f-green', 'filters', "q: 'pen' …")}${A('M210 114 H154')}${B(8, 92, 142, 44, 'f-blue', 'page', 'shows and loads')}${A('M80 92 L120 56')}${T(10, 72, 'click, write', 'd-dim d-small')}${T(180, 172, 'reload and Back also start at the address', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'history', viewBox: '0 0 360 160', title: 'push and replace',
        desc: 'Start, then push of a filter: two steps. Typing with replace: still two steps, but changed. Back: the first step.',
        svg: frames([[['/products'], 0, 'You open the page. One step in the history.'], [['/products', '?colour=blue'], 1, 'A filter with push: a second step.'], [['/products', '?colour=red'], 1, 'With replace, the second step would only be changed. "blue" is then forgotten.'], [['/products', '?colour=red'], 0, 'Back: always one step to the left. The page reads the address again.']].map(([l, at, t]) => [t, `${l.map((x, i) => B(8 + i * 178, 40, 166, 50, i === at ? 'f-yellow' : 'f-grey', x, i === at ? 'you are here' : '')).join('')}${T(180, 126, l.length + (l.length === 1 ? ' step' : ' steps'), 'd-text d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'A small browser',
        intro: 'Choose filters, go back and forward. The address decides about everything.',
        markup: `<div class="demo-controls"><button type="button" class="ub-b">Back</button><button type="button" class="ub-f">Forward</button></div><div class="demo-stage"><p><b class="ub-u"></b></p><p><label><input type="checkbox" data-c="blue"> blue</label> <label><input type="checkbox" data-c="green"> green</label> <label>Page <select class="ub-p"><option>1</option><option>2</option><option>3</option></select></label></p></div><p class="demo-readout ub-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let h = [''], at = 0;
          const parse = s => { const p = new URLSearchParams(s); return { c: ['blue', 'green'].filter(x => p.getAll('colour').includes(x)), page: Number(p.get('page')) || 1 }; };
          function draw(t) { const f = parse(h[at]); for (const b of root.querySelectorAll('[data-c]')) b.checked = f.c.includes(b.dataset.c); $('.ub-p').value = f.page; $('.ub-u').textContent = '/products' + (h[at] ? '?' + h[at] : ''); $('.ub-b').disabled = !at; $('.ub-f').disabled = at === h.length - 1; G.put($('.ub-r'), t + ' Step ' + (at + 1) + ' of ' + h.length + '.'); }
          function push(c, page) { const p = new URLSearchParams(); c.forEach(x => p.append('colour', x)); if (page > 1) p.set('page', page); h = [...h.slice(0, at + 1), p.toString()]; at++; draw('New address.'); }
          for (const b of root.querySelectorAll('[data-c]')) b.addEventListener('change', () => push(['blue', 'green'].filter(x => $('[data-c=' + x + ']').checked), 1));
          $('.ub-p').addEventListener('change', e => push(parse(h[at]).c, +e.target.value)); $('.ub-b').addEventListener('click', () => { at--; draw('Back: the address is read again.'); }); $('.ub-f').addEventListener('click', () => { at++; draw('Forward.'); }); draw('Start.');
        },
        read: 'Go to page 3 and then choose a colour: the page goes back to 1.'
      },
      {
        title: 'The slow first answer',
        intro: 'You choose blue (answer takes 900 ms), and at once green (300 ms).',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sa-c"> compare answer and address</label><button type="button" class="sa-b">Start</button></div><div class="demo-stage"><p>Address: <b class="sa-u">?</b></p><p>List: <b class="sa-l">-</b></p></div><p class="demo-readout sa-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let run = 0;
          $('.sa-b').addEventListener('click', () => { const me = ++run, ok = $('.sa-c').checked; $('.sa-u').textContent = '?colour=green'; $('.sa-l').textContent = '(old list, pale)'; G.put($('.sa-r'), 'Two requests are on their way.'); setTimeout(() => { if (me !== run) return; $('.sa-l').textContent = 'green products'; G.put($('.sa-r'), 'The answer for green is there.'); }, 300); setTimeout(() => { if (me !== run) return; if (ok) G.put($('.sa-r'), 'The answer for blue arrives late. It does not match the address and is ignored.'); else { $('.sa-l').textContent = 'blue products'; G.put($('.sa-r'), 'The late answer for blue has replaced the right list!'); } }, 900); });
          G.put($('.sa-r'), 'Press Start, once without and once with the comparison.');
        },
        read: 'The address says green, the list shows blue: this is the mistake that nobody can explain later.'
      }
    ],
    prereqs: [['pagination-ellipsis', 'the page number in the address'], ['fix-fetch-race', 'why an old answer can win'], ['debounce', 'waiting for a pause']],
    related: ['pagination-ellipsis', 'fix-fetch-race', 'debounce', 'custom-hooks-debounce-fetch', 'inp-5000-filter-optimization', 'design-travel-booking'],
    staff: [
      'Keep old names readable, write only new ones, and test twenty real old addresses.',
      'Let the numbers beside the filters be late, rough or absent before the list is slow.',
      'Use the clean addresses to learn which filters people need.',
      'With dozens of filters, save them and put a short name into the address.'
    ],
    sources: [
      ['MDN: URLSearchParams', 'https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams'],
      ['MDN: Working with the History API', 'https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API'],
      ['React: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['React Router: useSearchParams', 'https://reactrouter.com/api/hooks/useSearchParams'],
      ['Google Search Central: faceted navigation URLs', 'https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation'],
      ['Google Search Central: block indexing with noindex', 'https://developers.google.com/search/docs/crawling-indexing/block-indexing'],
      ['W3C: ARIA22, role=status for status messages', 'https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22']
    ],
    portal: {
      good: ['The address is the state: `parse` never throws, takes only known values and fills in defaults; `write` gives one address per choice (fixed order, no defaults), which is also the cache key; a new filter goes to page 1.', 'Back undoes one decision: filters push, typing makes one step after a pause; the text field has a draft. An answer counts only with the present address; the old list stays while loading.'],
      code: { lang: 'js', tags: ['routing', 'state', 'accessibility'], src: "const COLOURS = ['blue', 'green', 'red'];\nconst number = text => (/^\\d{1,6}$/.test(text ?? '') ? Number(text) : null);\n\nfunction parse(search) {                       // never throws, always complete\n  const from = new URLSearchParams(search);\n  return {\n    q: (from.get('q') ?? '').trim().slice(0, 80),\n    colour: COLOURS.filter(c => from.getAll('colour').includes(c)),   // only known ones\n    max: number(from.get('max')),\n    page: number(from.get('page')) || 1\n  };\n}\nconst change = (filters, patch) => ({ ...filters, page: 1, ...patch });" }
    }
  });
})();
