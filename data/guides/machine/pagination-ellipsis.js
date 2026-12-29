(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('pagination-ellipsis', {
    schema: 3,
    id: 'pagination-ellipsis',
    track: 'machine',
    order: 14,
    level: 'Medium',
    title: 'Pagination with Ellipsis',
    concepts: ['react', 'algorithms', 'accessibility', 'navigation', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '30 min', needs: ['First, last and neighbouring pages', 'Dots only where pages are missing', 'Works for very few and very many pages', 'Current page is announced'], hints: ['Forget React for now. Write a function that takes the page and the total, and returns a list such as `[1, "…", 5, 6, 7, "…", 20]`.', 'There are four shapes: few pages, near the start, in the middle, near the end.', 'Render the list inside `<nav>`, and mark the current page with `aria-current="page"`.'] },
    goal: 'After this guide you can calculate which page numbers to show, and build the navigation out of real links.',
    ask: ['Build a pagination with the **first**, the **last**, the current page and its **neighbours**, and dots for the rest.', 'What does it show on page 1, in the middle, at the end, and with only 5 pages?', 'Are the numbers **links or buttons**?', 'Where is the **current page** stored?'],
    plain: 'You know it from search results: 1 … 4 5 6 … 20. How do you calculate which numbers appear?',
    start: {
      know: 'You know arrays, functions and `map` in React.',
      need: 'The hard part is not React. It is one small function that takes numbers and returns a list. We write it first, and check it before we draw anything.'
    },
    words: [
      ['Pagination', 'A long list is divided into pages.'], ['Neighbour', 'The page directly before or after the current one.'], ['Ellipsis', 'The three dots: pages are missing here.'], ['Edge case', 'A special case at the border: first page, last page, very few pages.'], ['aria-current', 'Marks the current page for screen readers.'], ['nav', 'The HTML element for navigation.'], ['Query parameter', 'The part of the address after `?`, for example `?page=5`.']
    ],
    big: [
      { figure: 'shapes' },
      'There are only **four shapes**. If you write them down first, the function is almost finished.'
    ],
    lesson: [
      {
        title: 'Write down the rows',
        body: [
          { word: ['Pagination', 'With 20 pages we do not show 20 numbers. We want: first page, last page, the current one and its neighbours.'] },
          { word: ['Neighbour', 'One on each side is usually enough.'] },
          { word: ['Ellipsis', 'Dots wherever something is missing.'] },
          { table: { title: 'The four shapes with 20 pages', head: ['Where?', 'Row'], rows: [['few pages (7 or less)', '1 2 3 4 5'], ['near the beginning', '1 2 3 4 5 … 20'], ['in the middle', '1 … 9 10 11 … 20'], ['near the end', '1 … 16 17 18 19 20']] } },
          'Count the places: with many pages there are always **seven**. So the row is always equally wide, and the "Next" button does not jump away under your mouse.',
          { stepper: 'walk' },
          { think: { q: 'Why not `1 … 3 4 5 … 20` on page 4?', a: 'The first dots would stand for only one page, the 2. Then you can show the 2 itself. It needs the same space.' } }
        ]
      },
      {
        title: 'The function',
        body: [
          'Each shape becomes one `return`. No complicated loop is needed:',
          { play: { id: 'rows', title: 'Try it: pageItems', js: "const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);\n\nfunction pageItems(page, total) {\n  if (total <= 7) return range(1, total);\n  if (page <= 4) return [...range(1, 5), '…', total];\n  if (page >= total - 3) return [1, '…', ...range(total - 4, total)];\n  return [1, '…', page - 1, page, page + 1, '…', total];\n}\n\nfor (const [page, total] of [[1, 5], [1, 20], [4, 20], [5, 20], [16, 20], [17, 20], [20, 20]]) {\n  console.log(page + ' of ' + total + ':', pageItems(page, total).join(' '));\n}", task: 'Compare page 4 and page 5. Where does the row change?' } },
          { lines: { title: 'Read the conditions', lang: 'js', rows: [
            ['total <= 7', 'Everything fits, no dots.'],
            ['page <= 4', 'Near the beginning.'],
            ['page >= total - 3', 'Near the end.'],
            ['otherwise', 'In the middle, dots on both sides.']
          ] } },
          { think: { q: 'How does `range(3, 6)` work?', a: 'The length is 6 - 3 + 1 = 4. Then 3 is added to each index 0, 1, 2, 3: that gives 3, 4, 5, 6.' } }
        ]
      },
      {
        title: 'On a narrow phone',
        body: [
          'Seven places of 44 pixels each, plus "Back" and "Next", need about 440 pixels. A small phone has 320 to 360. So the row breaks into two lines, or the buttons become too small for a thumb.',
          'There are three common answers:',
          { table: { title: 'What to show on a phone?', head: ['Way', 'Looks like', 'Good for'], rows: [
            ['only a text', '`‹  Page 5 of 20  ›`', 'nearly everything'],
            ['fewer places', '`1 … 5 … 20`', 'when people jump to a page often'],
            ['a list to choose from', '`‹  [Page 5 ▾]  ›`', 'very many pages']
          ] } },
          'The simplest answer is often the best: "Page 5 of 20" with two large arrows. Nobody presses "13" on a phone.',
          'Can CSS alone do it? Yes. You draw all places, and hide the middle ones if the room is narrow. Give every link a class that says how important it is:',
          { lines: { title: 'narrow means: less', lang: 'css', rows: [
            ['.pages { container-type: inline-size; }', 'Ask for the width of **this box**, not of the whole window. So it is right in a narrow column too.'],
            ['.short { display: none; }', 'The text "Page 5 of 20". Normally hidden.'],
            ['@container (width < 440px) {', 'If the box is narrower than seven places need:'],
            ['  .number { display: none; }', 'No numbers and no dots.'],
            ['  .short { display: inline; }', 'The text instead.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'narrow', title: 'Try it: make the box narrow', task: 'Pull the corner of the box. At which width does it change? Then show the first and the last number also in the narrow version.', html: "<style>\n  .box { container-type: inline-size; resize: horizontal; overflow: hidden; border: 1px solid #888; padding: 8px; width: 420px; max-width: 95%; }\n  a { display: inline-block; min-width: 32px; text-align: center; line-height: 32px; }\n  .short { display: none; }\n  @container (width < 340px) { .number { display: none; } .short { display: inline; } }\n</style>\n<nav class=\"box\" aria-label=\"Pages\">\n  <a href=\"#4\" aria-label=\"Previous page\">‹</a>\n  <a class=\"number\" href=\"#1\">1</a><span class=\"number\">…</span>\n  <a class=\"number\" href=\"#4\">4</a><a class=\"number\" href=\"#5\" aria-current=\"page\"><b>5</b></a><a class=\"number\" href=\"#6\">6</a>\n  <span class=\"number\">…</span><a class=\"number\" href=\"#20\">20</a>\n  <span class=\"short\">Page 5 of 20</span>\n  <a href=\"#6\" aria-label=\"Next page\">›</a>\n</nav>" } },
          '`display: none` also removes things for screen readers. That is right here: what nobody sees should not be read either.',
          'Why not ask for the width in JavaScript and draw something else? On the server there is no screen. The server would guess, and the row would change after loading. CSS knows the width from the first picture on.',
          { think: { q: 'How large should a place be for a finger?', a: 'At least 24 by 24 pixels, this is the rule WCAG 2.5.8. Better 44, as Apple recommends. Distances between the places help as well.' } }
        ]
      },
      {
        title: 'Check all cases',
        body: [
          { word: ['Edge case', 'The mistakes are always at the borders. You do not have to guess: a loop can check **every** page of **every** length.'] },
          { play: { id: 'test', title: 'All cases from 1 to 60', js: "const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);\nfunction pageItems(page, total) {\n  if (total <= 7) return range(1, total);\n  if (page <= 4) return [...range(1, 5), '…', total];\n  if (page >= total - 3) return [1, '…', ...range(total - 4, total)];\n  return [1, '…', page - 1, page, page + 1, '…', total];\n}\n\nlet checked = 0, wrong = 0;\nfor (let total = 1; total <= 60; total++) {\n  for (let page = 1; page <= total; page++) {\n    const items = pageItems(page, total);\n    checked++;\n    if (!items.includes(page)) wrong++;                          // current page is there\n    if (items.length !== Math.min(total, 7)) wrong++;            // always 7 places\n    items.forEach((item, i) => {\n      if (item === '…' && items[i + 1] - items[i - 1] < 3) wrong++;   // dots for at least 2 pages\n    });\n  }\n}\nconsole.log(checked, 'cases checked,', wrong, 'wrong');", task: 'Change `page <= 4` to `page <= 3` and see what happens.' } },
          { demo: 0 },
          { think: { q: 'Which three rules does this test check?', a: 'The current page is in the row. There are always seven places (or fewer pages). Dots replace at least two pages.' } }
        ]
      },
      {
        title: 'Links, not buttons',
        body: [
          'Each page has its own **address**. So it is a link. Then opening in a new tab, copying the address and the middle mouse button work without your help.',
          { word: ['nav', 'Tells screen readers: here is navigation. With a name, because there may be several.'] },
          { word: ['aria-current', '`aria-current="page"` on the current number. A screen reader then says "current page".'] },
          { code: { label: 'the structure', lang: 'html', src: "<nav aria-label=\"Pages\">\n  <ul>\n    <li><a href=\"?page=4\" aria-label=\"Page 4\">4</a></li>\n    <li><a href=\"?page=5\" aria-label=\"Page 5\" aria-current=\"page\">5</a></li>\n    <li><span aria-hidden=\"true\">…</span></li>\n  </ul>\n</nav>" } },
          { think: { q: 'Why `aria-hidden` on the dots?', a: 'Reading out "three dots" helps nobody. The jump from 5 to 20 can be heard anyway.' } }
        ]
      },
      {
        title: 'What happens when a page number is clicked?',
        body: [
          'Follow one click on "6", so that you can explain the parts together:',
          { ordered: ['The link has the address `?page=6`. In a plain page the browser loads the new address, and the server sends page 6.', 'In a React app the router catches the click. It changes the address without a new page (`history.pushState`).', 'The component reads the address again and gets `page = 6`.', 'It asks the server: `/api/products?page=6`. In the meantime, show the old list a little paler. Do not empty it, otherwise the page jumps.', 'The new list is there. Scroll to its beginning and set the focus to its heading.'] },
          'How does the server find page 6? With two numbers: how many to skip, and how many to take:',
          { play: { id: 'offset', title: 'Try it: from the page to the rows', task: 'What does page 0 give? And page -3? Protect the function.', js: "const rows = Array.from({ length: 47 }, (_, i) => 'product ' + (i + 1));\nfunction getPage(page, size) {\n  const skip = (page - 1) * size;                       // page 1 skips nothing\n  return {\n    items: rows.slice(skip, skip + size),\n    pages: Math.ceil(rows.length / size),               // 47 / 10 = 4.7, so 5 pages\n  };\n}\nfor (const page of [1, 5, 6]) {\n  const { items, pages } = getPage(page, 10);\n  console.log('page', page, 'of', pages, '->', items.length, 'items', items[0] ?? '(nothing)');\n}" } },
          { think: { q: 'Why does the search for page 5,000 take long in many databases?', a: 'The database must go through all skipped rows before it can give the next ten. For very long lists one uses a cursor: "the next ten after this entry".' } }
        ]
      },
      {
        title: 'The address remembers the page',
        body: [
          { word: ['Query parameter', '`/products?page=5`. If the page is in the address, reloading, "Back" and sending the link work.'] },
          'With `useState` alone, all of this is lost. After a reload you are back on page 1.',
          'But somebody can type anything into an address. So check the number:',
          { play: { id: 'read', title: 'Try it: read the page', js: "function readPage(search, total) {\n  const page = Number(new URLSearchParams(search).get('page') ?? 1);\n  if (!Number.isInteger(page)) return 1;\n  return Math.min(Math.max(page, 1), total);\n}\n\nfor (const search of ['', '?page=5', '?page=999', '?page=-2', '?page=abc', '?page=2.5']) {\n  console.log(search || '(nothing)', '->', readPage(search, 20));\n}", task: 'What should happen if `total` is 0, because nothing was found?' } },
          { demo: 1 },
          { think: { q: 'The user is on page 9 and types a new search. What must happen?', a: 'Back to page 1. The new list may have only two pages.' } }
        ]
      }
    ],
    deeper: [
      { title: 'More neighbours', body: [
        'If the number of neighbours should be adjustable, all limits depend on it: with `n` neighbours there are `2n + 5` places. Offer this only if somebody really needs it.'
      ] },
      { title: 'When are there no page numbers?', body: [
        'With cursor pagination the server only knows "the next ones after this entry". Then there is only "Next" and "Back", no "page 17".'
      ] },
      { title: 'Loading more or pages?', body: [
        'Pages are good for searching and finding again. "Load more" fits for browsing. Endless scrolling hides the end of the page.'
      ] },
      { title: 'Where does the focus go?', body: [
        'If only the list changes without reloading, move the focus to its heading, for example "Products, page 5 of 20". Then everybody knows that something has happened.'
      ] }
    ],
    walk: [
      'The complete component. It has no state at all: everything comes from the props.',
      { code: { label: 'Pagination.jsx', lang: 'jsx', src: "const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);\n\nfunction pageItems(page, total) {\n  if (total <= 7) return range(1, total);\n  if (page <= 4) return [...range(1, 5), '…', total];\n  if (page >= total - 3) return [1, '…', ...range(total - 4, total)];\n  return [1, '…', page - 1, page, page + 1, '…', total];\n}\n\nfunction Arrow({ to, disabled, hrefFor, children }) {\n  if (disabled) return <a role=\"link\" aria-disabled=\"true\">{children}</a>;\n  return <a href={hrefFor(to)}>{children}</a>;\n}\n\nfunction Pagination({ page, total, hrefFor }) {\n  if (total <= 1) return null;\n\n  return (\n    <nav aria-label=\"Pages\">\n      <ul className=\"pages\">\n        <li><Arrow to={page - 1} disabled={page === 1} hrefFor={hrefFor}>Back</Arrow></li>\n        {pageItems(page, total).map((item, index) => (\n          <li key={item === '…' ? 'dots' + index : item}>\n            {item === '…'\n              ? <span aria-hidden=\"true\">…</span>\n              : (\n                <a\n                  href={hrefFor(item)}\n                  aria-label={'Page ' + item}\n                  aria-current={item === page ? 'page' : undefined}\n                >\n                  {item}\n                </a>\n              )}\n          </li>\n        ))}\n        <li><Arrow to={page + 1} disabled={page === total} hrefFor={hrefFor}>Next</Arrow></li>\n      </ul>\n    </nav>\n  );\n}", notes: [
        '**`hrefFor`** is handed over by the page. The component does not need to know how addresses look.',
        '**The key of the dots:** there can be two of them, so the index is added.',
        '**A link without `href`** cannot be clicked, but stays at its place. So nothing jumps on the first and the last page.',
        '**`total <= 1`:** with only one page, no navigation is needed.'
      ] } },
      { code: { label: 'App.jsx', lang: 'jsx', src: "function App({ search, total }) {\n  const page = Math.min(Math.max(Number(new URLSearchParams(search).get('page')) || 1, 1), total);\n\n  function hrefFor(next) {\n    const params = new URLSearchParams(search);     // keep the other filters\n    params.set('page', next);\n    return '?' + params;\n  }\n\n  return (\n    <>\n      <h2>Products, page {page} of {total}</h2>\n      <Pagination page={page} total={total} hrefFor={hrefFor} />\n    </>\n  );\n}", notes: ['**`new URLSearchParams(search)`** takes over the existing address. So `?q=pen` is not lost when you turn the page.'] } }
    ],
    mistakes: [
      { wrong: 'Showing all 200 numbers.', right: 'Seven places are enough.' },
      { wrong: 'Dots for one single missing page.', right: 'Show this page. It needs the same space.' },
      { wrong: 'Numbers as `<div onClick>`.', right: 'They have an address, so they are links.' },
      { wrong: 'The page only in `useState`.', right: 'In the address, so that reloading and "Back" work.' },
      { wrong: 'Keeping the page number after a new search.', right: 'Go back to page 1.' },
      { wrong: 'Seven small numbers on a phone.', right: 'Below a certain width show "Page 5 of 20" with two large arrows. A container query does this without JavaScript.' }
    ],
    say: [
      'First I write down the rows: few pages, beginning, middle, end. With one neighbour on each side there are always seven places, so nothing jumps. I show dots only if at least two pages are missing.',
      'This is a pure function with four returns. I check it with a loop over all pages of all lengths up to 60.',
      'I render a nav with a list of real links, and the current one has aria-current page. The page is in the address. I check the number, and a new search begins at page 1.'
    ],
    follow: [
      ['What does "Results 41 to 50 of 193" look like as a formula?', '`from = (page - 1) * size + 1`, `to = Math.min(page * size, count)`.'],
      ['How do you calculate the number of pages?', '`Math.ceil(count / size)`. 193 entries with 10 each are 20 pages.'],
      ['How do you load only the list anew in React?', 'Use the `Link` of your router. It remains a real link, but without reloading the page.'],
      ['Should "Back" be hidden on page 1?', 'Better let it stand there without effect. Otherwise all the numbers move to the left.'],
      ['What do you show on a phone?', 'Only back, "Page 5 of 20" and next. A container query hides the numbers, so it also works in a narrow column and with server rendering.']
    ],
    quiz: [
      ['What does the row show on page 10 of 20?', '1 … 9 10 11 … 20'],
      ['And on page 2 of 20?', '1 2 3 4 5 … 20'],
      ['When are there no dots?', 'With seven pages or fewer.'],
      ['Why always seven places?', 'So that the buttons do not jump.'],
      ['How do you mark the current page for screen readers?', '`aria-current="page"`'],
      ['Where is the page stored?', 'In the address.'],
      ['Why `Math.ceil` for the number of pages?', '47 entries with 10 per page are 4.7 pages. The last 7 need a page too, so round up to 5.']
    ],
    takeaways: [
      'Write down the four shapes first.',
      'A pure function, tested with all cases.',
      'Always the same width.',
      'Real links in a `<nav>`.',
      'The page belongs in the address.'
    ],
    figures: [
      {
        id: 'shapes', viewBox: '0 0 360 200', title: 'The four shapes',
        desc: 'Few: 1 2 3 4 5. Beginning: 1 2 3 4 5 dots 20. Middle: 1 dots 9 10 11 dots 20. End: 1 dots 16 17 18 19 20. The current page is yellow.',
        caption: 'Yellow is the current page. The lower three rows are equally wide.',
        svg: [['few', ['1', '2', '3', '4', '5'], '2'], ['beginning', ['1', '2', '3', '4', '5', '…', '20'], '3'], ['middle', ['1', '…', '9', '10', '11', '…', '20'], '10'], ['end', ['1', '…', '16', '17', '18', '19', '20'], '18']].map(([n, r, c], y) => `${T(8, 32 + y * 48, n, 'd-dim d-small')}${r.map((x, i) => x === '…' ? T(106 + i * 38, 32 + y * 48, '…', 'd-text d-mid') : B(90 + i * 38, 10 + y * 48, 32, 34, x === c ? 'f-yellow' : 'f-blue', x)).join('')}`).join('')
      }
    ],
    steppers: [
      {
        id: 'walk', viewBox: '0 0 360 120', title: 'From page to page',
        desc: 'Page 4: beginning shape. Page 5: middle shape. Page 16: middle. Page 17: end shape.',
        svg: frames([[4, ['1', '2', '3', '4', '5', '…', '20'], 'Page 4 of 20: still the beginning. 2 and 3 are shown, because dots for one page would not pay off.'], [5, ['1', '…', '4', '5', '6', '…', '20'], 'Page 5: now 2 and 3 are missing. Dots on both sides.'], [16, ['1', '…', '15', '16', '17', '…', '20'], 'Page 16: still the middle. 18 and 19 are missing.'], [17, ['1', '…', '16', '17', '18', '19', '20'], 'Page 17: the end. Only the dots on the left remain.']].map(([p, r, t]) => [t, `${T(180, 28, 'page ' + p, 'd-bold d-mid')}${r.map((x, i) => x === '…' ? T(33 + i * 49, 78, '…', 'd-text d-mid') : B(12 + i * 49, 54, 42, 40, x === String(p) ? 'f-yellow' : 'f-blue', x)).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'All shapes',
        intro: 'Move both sliders and watch the row.',
        markup: `<div class="demo-controls"><label>Pages in total <input type="range" class="pg-t" min="1" max="30" value="20"></label><label>Current page <input type="range" class="pg-p" min="1" max="20" value="1"></label></div><div class="demo-stage"><p class="pg-o"></p></div><p class="demo-readout pg-r" aria-live="polite"></p>`,
        css: `.pg-o{display:flex;gap:4px;flex-wrap:wrap}.pg-o span{min-width:28px;text-align:center;padding:4px 0;border:1px solid var(--line);border-radius:6px}.pg-o .on{background:var(--accent);color:var(--card)}`,
        js(root, G) {
          const $ = s => root.querySelector(s); const R = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
          function draw() { const t = +$('.pg-t').value; $('.pg-p').max = t; const p = Math.min(+$('.pg-p').value, t); const few = t <= 7, a = p <= 4, z = p >= t - 3; const row = few ? R(1, t) : a ? [...R(1, 5), '…', t] : z ? [1, '…', ...R(t - 4, t)] : [1, '…', p - 1, p, p + 1, '…', t]; $('.pg-o').replaceChildren(...row.map(x => { const s = document.createElement('span'); s.textContent = x; if (x === p) s.className = 'on'; return s; })); G.put($('.pg-r'), 'Page ' + p + ' of ' + t + '. Shape: ' + (few ? 'few pages' : a ? 'beginning' : z ? 'end' : 'middle') + ', ' + row.length + ' places.'); }
          root.addEventListener('input', draw); draw();
        },
        read: 'From 8 pages on, there are always seven places.'
      },
      {
        title: 'State or address?',
        intro: 'You are on page 5. What happens?',
        markup: `<div class="demo-controls"><label>The page is stored in <select class="sa-w"><option value="s">useState</option><option value="a">the address</option></select></label><label>Then you <select class="sa-d"><option value="0">reload the page</option><option value="1">press Back</option><option value="2">send the link to somebody</option></select></label></div><div class="demo-stage"><b class="sa-o"></b></div><p class="demo-readout sa-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const a = $('.sa-w').value === 'a', d = +$('.sa-d').value; G.put($('.sa-o'), a ? ['page 5', 'page 4', 'they see page 5'][d] : ['page 1', 'you leave the list', 'they see page 1'][d]); G.put($('.sa-r'), a ? 'The address contains ?page=5. The browser does the rest.' : 'The state exists only in the memory of this one visit.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'What somebody wants to share or find again belongs in the address.'
      }
    ],
    prereqs: [['offset-vs-cursor-pagination', 'how the server divides a list'], ['accessibility-basics', 'landmarks and names'], ['js-basics', 'arrays and functions']],
    related: ['offset-vs-cursor-pagination', 'tabs-widget', 'counter-quantity-stepper', 'semantic-html-landmarks', 'routing-and-proxy'],
    staff: [
      'Ask what the total costs on the server before you promise a last page.',
      'Keep the old rows on the screen while the next page loads, and show only the answer for the present address.',
      'Say aloud that page numbers can skip or repeat rows when the list changes.',
      'Replace the row by "12 of 49" on narrow screens.'
    ],
    sources: [
      ['MDN: aria-current', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current'],
      ['W3C ARIA APG: Landmark regions, navigation', 'https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/'],
      ['MDN: History.pushState()', 'https://developer.mozilla.org/en-US/docs/Web/API/History/pushState'],
      ['MDN: popstate', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/popstate_event'],
      ['React Docs: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['MUI: usePagination, used for the comparison', 'https://mui.com/material-ui/react-pagination/#usepagination'],
      ['Web platform status: Navigation API', 'https://webstatus.dev/features/navigation']
    ],
    portal: {
      good: ['Four shapes (few, start, middle, end), always seven slots, dots only for two or more missing pages: a pure function, tested for every page of every total.', '`nav` with a list of real links, `aria-current="page"`, arrows that stay in place; the page lives in the address, is clamped, and goes back to 1 after a new search.'],
      code: { lang: 'js', tags: ['algorithms', 'react', 'navigation'], src: "const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);\n\nfunction pageItems(page, total) {\n  if (total <= 7) return range(1, total);\n  if (page <= 4) return [...range(1, 5), '…', total];\n  if (page >= total - 3) return [1, '…', ...range(total - 4, total)];\n  return [1, '…', page - 1, page, page + 1, '…', total];\n}" }
    }
  });
})();
