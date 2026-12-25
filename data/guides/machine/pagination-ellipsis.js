(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // A row of page boxes. '…' is drawn without a box, the current page in green.
  const row = (x, y, list, page, w = 50) => list.map((n, i) => n === '…' ? T(x + i * (w + 6) + w / 2, y + 23, '…', 'd-warn d-bold d-mid') : B(x + i * (w + 6), y, w, 36, n === page ? 'f-green' : 'f-grey', [String(n), n === page ? 'd-bold' : 'd-text'])).join('');
  // One stepper frame: the row for a page, the shape it has, and the numbers that the dots hide.
  const fr = (page, list, shape, left, right) => `${T(12, 22, 'page ' + page + ' of 49', 'd-warn')}${B(12, 40, 44, 36, page === 1 ? 'f-none d-dash' : 'f-blue', '‹')}${row(64, 40, list, page)}${B(456, 40, 44, 36, page === 49 ? 'f-none d-dash' : 'f-blue', '›')}
    ${T(530, 63, shape, 'd-dim')}${T(12, 114, 'first dots hide: ' + left, 'd-text')}${T(12, 140, 'last dots hide: ' + right, 'd-text')}${T(12, 166, 'items in the row: 7', 'd-good')}`;

  registerGuide('pagination-ellipsis', {
    schema: 2,
    id: 'pagination-ellipsis', track: 'machine', order: 14, level: 'Medium',
    title: 'Pagination with Ellipsis',
    concepts: ['react', 'algorithms', 'accessibility', 'navigation', 'machine coding'],
    build: {
      time: '30 min',
      needs: [
        'First, last and neighbouring pages',
        'Dots only where pages are missing',
        'Works for very few and very many pages',
        'Current page is announced'
      ]
    },
    verified: '2026-12-25',
    goal: 'Ondine sells old postcards on the web, 487 of them, on 49 pages. The row of numbers under the cards jumps to the left and right with each click, shows three dots where only one page is missing, and after a search the shop says "nothing found" although it has 61 harbours. By the end of this guide you will be able to build this row in 30 minutes: a small function that always gives the right numbers, links that behave like links, and an address that is never wrong.',
    question: ['Pagination with ellipsis.'],
    ask: [
      'Build a row with the **first**, the **last**, the present page and its **neighbours**, and dots for the rest.',
      'What does it show on page 1, on page 4, on page 49, and when there are only 5 pages?',
      'Are the numbers **links or buttons**?',
      'Where does the present page **live**, and what happens to it after a new search?'
    ],
    plain: 'There are too many pages to show a button for each one. Show the useful ones and three dots for the gaps, keep the row calm while somebody clicks through it, and let every page have its own address.',
    expects: [
      'That you write the choice of the numbers as a **pure function** and test it before you draw anything.',
      'That you find the **edges**: page 1, the last page, few pages, and a gap of one single page.',
      'That you use **links**, and know what a click with Ctrl must do.',
      'That the page lives in the **address**, and that you distrust what stands there.',
      'That the present page and the change of the list are **announced**.'
    ],
    words: [
      ['Pagination', 'To cut a long list into pages, with a way to move between them.'],
      ['Ellipsis', 'The three dots. Here they stand for page numbers that are left out.'],
      ['Siblings', 'The neighbours that you show on each side of the present page. Here one.'],
      ['Slot', 'One place in the row: a number or the dots.'],
      ['Pure function', 'A function whose result depends only on its arguments. It is easy to test.'],
      ['Landmark', 'A part of the page that a screen reader can jump to, for example `nav`.'],
      ['`aria-current="page"`', 'Marks the one link in a group that stands for the present page.'],
      ['Query string', 'The part of an address after the `?`, for example `?q=harbour&page=3`.'],
      ['To clamp', 'To force a number into a range: too small becomes the minimum, too large the maximum.'],
      ['Off-by-one', 'A mistake by exactly one, typical at the edges of a range.'],
      ['`pushState`', 'Changes the address and adds a step for the Back button, without loading a page.'],
      ['`popstate`', 'The event that tells you that somebody has used Back or Forward.'],
      ['Cursor', 'A mark that says "go on after this row". With it there are no page numbers.'],
      ['Tabular figures', 'Digits that all have the same width, so that numbers do not jump.']
    ],
    prereqs: [
      ['offset-vs-cursor-pagination', 'how the server cuts the list, and when page numbers are not possible'],
      ['accessibility-basics', 'landmarks, names and lists'],
      ['tabs-widget', 'the difference between tabs and links']
    ],
    analogy: {
      title: 'the drawer cabinet with seven labels',
      paras: [
        'Ondine keeps the postcards in a long cabinet with 49 drawers. Customers cannot see all the drawers from where they stand. So there is a rail with exactly **seven labels**. The first label always says 1, the last one always 49. The labels between them show the drawer in front of you and the ones next to it. Where drawers are left out, a label says "…".',
        'If you walk along the cabinet, the rail does not get longer or shorter. Only the writing on the labels changes, so the arrow at its end stays under your hand. Near one end of the cabinet, there is nothing to leave out on that side, and the free label is used for one more drawer. And Ondine never writes "…" for one single drawer, because the number itself would fit on the same label. This rail is the function we are going to write.'
      ]
    },
    figures: [
      {
        id: 'shapes', viewBox: '0 0 720 222', title: 'Four shapes, and nothing else',
        desc: 'Four rows. Few pages, 7 or less: 1 2 3 4 5 6 7, no dots. Near the start, pages 1 to 4: 1 2 3 4 5, dots, 49. In the middle, pages 5 to 45: 1, dots, page minus one, page, page plus one, dots, 49, shown for page 12. Near the end, pages 46 to 49: 1, dots, 45 46 47 48 49.',
        caption: 'The function only has to decide **which of four rows** it is. Each has seven slots at most.',
        svg: `${[['7 pages or fewer', [1, 2, 3, 4, 5, 6, 7], 3], ['pages 1 to 4', [1, 2, 3, 4, 5, '…', 49], 2], ['pages 5 to 45', [1, '…', 11, 12, 13, '…', 49], 12], ['pages 46 to 49', [1, '…', 45, 46, 47, 48, 49], 48]].map(([t, l, p], i) => `${T(12, 37 + i * 54, t, 'd-text')}${row(180, 14 + i * 54, l, p)}`).join('')}${T(590, 37, 'no dots', 'd-dim')}${T(590, 91, 'dots right', 'd-dim')}${T(590, 145, 'dots twice', 'd-dim')}${T(590, 199, 'dots left', 'd-dim')}`
      },
      {
        id: 'width', viewBox: '0 0 720 262', title: 'The arrow that runs away',
        desc: 'Left: the simple method on the pages 1 to 4 of 49. The rows have 4, 5, 6 and 7 slots, so the Next arrow moves to the right with each click. Right: the method with seven slots. All four rows are equally wide, and the Next arrow stands still.',
        caption: 'Somebody who clicks "next" three times should not have to **chase** it.',
        svg: `${T(12, 22, 'neighbours only', 'd-bad')}${T(372, 22, 'always seven slots', 'd-good')}${[[1, [1, 2, '…', 49]], [2, [1, 2, 3, '…', 49]], [3, [1, 2, 3, 4, '…', 49]], [4, [1, 2, 3, 4, 5, '…', 49]]].map(([p, l], i) => `${row(12, 36 + i * 52, l, p, 34)}${B(12 + l.length * 40, 36 + i * 52, 34, 36, 'f-red', '›')}${row(372, 36 + i * 52, [1, 2, 3, 4, 5, '…', 49], p, 34)}${B(652, 36 + i * 52, 34, 36, 'f-green', '›')}`).join('')}`
      },
      {
        id: 'gap', viewBox: '0 0 720 172', title: 'Dots for one page are a waste',
        desc: 'Two rows for page 4 of 49. In the first one the dots between 1 and 3 hide only page 2, marked as bad. In the second one the number 2 stands in the same slot, marked as good. The dots before 49 hide the pages 6 to 48 in the second row, which is 43 pages.',
        caption: 'The dots need a slot of their own. If they hide **one** page, show the page instead.',
        svg: `${row(12, 34, [1, '…', 3, 4, 5, '…', 49], 4)}${T(430, 57, 'the first dots hide only page 2', 'd-bad')}${row(12, 114, [1, 2, 3, 4, 5, '…', 49], 4)}${T(430, 137, 'same width, one page more', 'd-good')}${T(93, 20, 'hides 2', 'd-bad d-small d-mid')}${T(317, 104, 'hides 6 to 48', 'd-dim d-small d-mid')}`
      },
      {
        id: 'address', viewBox: '0 0 720 214', title: 'One source, everything else follows',
        desc: 'On the left the address with page 12. Three things change it: a click on a link, the Back button, and somebody who types. From the address an arrow leads to readPage, which makes it a page that exists. From there three arrows lead to the rows 111 to 120, the heading, and the row of numbers.',
        caption: 'No state called `page` in React. The address **is** the state, and it is checked on the way in.',
        svg: `${['a click on a link', 'Back and Forward', 'somebody types'].map((s, i) => `${B(12, 18 + i * 64, 150, 44, 'f-grey', s)}${A(`M164 ${40 + i * 64} L212 ${i === 1 ? 104 : i ? 118 : 90}`)}`).join('')}${B(216, 74, 120, 60, 'f-blue', ['address', 'd-bold'], ['?page=12', M])}${A('M338 104 H382')}${B(386, 74, 120, 60, 'f-yellow', ['readPage', M], ['12, or fixed', S])}
          ${['cards 111 to 120', 'the heading', 'the row of numbers'].map((s, i) => `${B(556, 18 + i * 64, 152, 44, 'f-green', s)}${A(`M508 ${i === 1 ? 104 : i ? 118 : 90} L552 ${40 + i * 64}`)}`).join('')}`
      },
      {
        id: 'filter', viewBox: '0 0 720 196', title: 'Page 12 of 7',
        desc: 'Before the search there are 49 pages and the customer is on page 12. The search for harbour finds 61 cards on 7 pages. If the old page number is kept, page 12 is beyond the end and shows nothing. If the new address has no page number, the shop shows the first ten of 61 harbours.',
        caption: 'A new question begins at **page 1**. Leave the old number out of the new address.',
        svg: `${B(12, 66, 176, 60, 'f-grey', ['?page=12', M], ['487 cards, 49 pages', S])}${A('M190 84 L268 50')}${A('M190 108 L268 142')}${B(272, 20, 210, 60, 'f-red', ['?q=harbour&amp;page=12', M], ['61 cards, 7 pages', S])}${B(272, 112, 210, 60, 'f-green', ['?q=harbour', M], ['61 cards, 7 pages', S])}${A('M484 50 H526', '-bad')}${A('M484 142 H526', '-good')}${T(534, 46, 'page 12 is empty:', 'd-bad')}${T(534, 66, '"No cards found"', 'd-bad')}${T(534, 138, 'cards 1 to 10', 'd-good')}${T(534, 158, 'of 61', 'd-good')}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 184', title: 'A walk from the first page to the last',
      desc: 'Seven frames for the pages 1, 4, 5, 25, 45, 46 and 49 of 49. Each frame shows the row with seven items, the shape, and the pages that each group of dots hides. The shape changes between 4 and 5 and between 45 and 46.',
      svg: `<g class="step-frame" data-caption="Step 1: page 1. The row starts with five numbers. The back arrow is switched off.">${fr(1, [1, 2, 3, 4, 5, '…', 49], 'near the start', 'nothing', '6 to 48')}</g>
        <g class="step-frame" data-caption="Step 2: page 4 has the same row. Only the mark has moved. The neighbours 3 and 5 are there already.">${fr(4, [1, 2, 3, 4, 5, '…', 49], 'near the start', 'nothing', '6 to 48')}</g>
        <g class="step-frame" data-caption="Step 3: page 5 is the first one in the middle. Now 2 and 3 are left out. That is two pages, so the dots are allowed.">${fr(5, [1, '…', 4, 5, 6, '…', 49], 'in the middle', '2 and 3', '7 to 48')}</g>
        <g class="step-frame" data-caption="Step 4: from page 5 to page 45, only the three numbers in the middle change.">${fr(25, [1, '…', 24, 25, 26, '…', 49], 'in the middle', '2 to 23', '27 to 48')}</g>
        <g class="step-frame" data-caption="Step 5: page 45 is the last one in the middle. The second dots hide 47 and 48, again two pages.">${fr(45, [1, '…', 44, 45, 46, '…', 49], 'in the middle', '2 to 43', '47 and 48')}</g>
        <g class="step-frame" data-caption="Step 6: on page 46 the row ends with five numbers, the mirror image of the start.">${fr(46, [1, '…', 45, 46, 47, 48, 49], 'near the end', '2 to 44', 'nothing')}</g>
        <g class="step-frame" data-caption="Step 7: page 49. The same row, the mark is at the end, and the next arrow is switched off.">${fr(49, [1, '…', 45, 46, 47, 48, 49], 'near the end', '2 to 44', 'nothing')}</g>`
    }],
    bigPicture: [
      'The shop shows ten cards on a page. 487 cards make 48 full pages and one page with seven cards, so **49 pages**. The task has two halves that hardly touch each other: **which numbers** stand in the row, and **what happens** when somebody uses them.',
      { figure: 'shapes' },
      'The first half is a small puzzle, and it is the reason why this task is popular in interviews. Many people write code for the middle first and then repair the edges, one after the other. It is easier to look at the finished rows and notice that there are only **four shapes**.',
      'Two neighbours in this site deal with other parts. `offset-vs-cursor-pagination` explains how the server finds page 12. And if nobody needs numbers, as in a news feed, a button "Show more" is the better control.'
    ],
    stepsIntro: [
      'A plan for 30 minutes: write down the rows you want (4), the function and its test (9), the list of links (6), the address (7), what a screen reader hears (4).'
    ],
    steps: [
      {
        title: 'write down the rows before you write code',
        body: [
          'Take one minute and write the answers for some pages by hand: 1, 2, 4, 5, 25, 45, 46 and 49 of 49, then 3 of 7, and 1 of 1. Show them to the interviewer and ask: "Is this what you want?" You now have your test, and you have both agreed on the edges.',
          'Two decisions are hidden in these rows. How many **neighbours** should be visible? We say one on each side. And may the row change its **width**? Here many solutions go wrong.',
          { figure: 'width' },
          'The common method collects a set of numbers: the first, the last, the present page and its neighbours. Then it puts dots into the gaps. On page 1 this gives four slots, on page 4 it gives seven. So the row grows, and the Next arrow moves away under the mouse of somebody who clicks it three times. We ask for a row that is **always equally wide**.'
        ]
      },
      {
        title: 'turn the four shapes into a function',
        body: [
          'With one neighbour on each side, the longest row has seven slots: first, dots, neighbour, page, neighbour, dots, last. In general that is `2 * siblings + 5`.',
          'Now the four questions, in this order. Are there **seven pages or fewer**? Then show them all. Is the page **near the start**? Then show five numbers, dots, last. **Near the end**? The mirror image. Otherwise the **middle** shape.',
          { stepper: 'walk' },
          'Where does "near the start" end? The middle shape has dots after the 1. They are only worth it if they hide **at least two** pages. On page 5 they hide 2 and 3, and that is fine. On page 4 they would hide only page 2. So pages 1 to 4 belong to the start, and with `siblings` in the formula this is `page <= siblings + 3`. The end is the same, counted from the other side.',
          { figure: 'gap' },
          'The function returns numbers and two words, `\'dots-start\'` and `\'dots-end\'`. Two different words are handy: React needs a different key for each item, and the dots can appear twice.'
        ]
      },
      {
        title: 'check the function against every page',
        body: [
          'A function that takes two small numbers can be tested **completely**. Take all totals from 1 to 60 and all pages in them, 1,830 pairs. For each one check three rules: the row has `min(total, 7)` items, it contains the present page, and no dots hide a single page.',
          'These rules are worth more than a long table of examples, because they also catch an edge that you did not think of. Keep a few examples as well, for people who want to see what the function does.',
          'We also compared the function with a known one, `usePagination` from the library MUI, for all totals up to 40 and for 0 to 3 neighbours. All 3,280 rows were the same.'
        ]
      },
      {
        title: 'render links, in a list, in a nav',
        body: [
          'Each page of the shop has an address, so each number is a **link**. A link can be opened in a new tab, copied, and saved, and a search engine can follow it. A button can do nothing of this. Use buttons only when a page has no address, for example inside a small dialog.',
          'Around the links stand a `nav` with a name and a list. A screen reader then says something like "Pages of the catalogue, navigation, list with 9 items", so people know how long it is before they start. If there is a second row above the cards, it needs a **different name**.',
          'The link "12" is short for the eye, but alone it says little to the ear. So `aria-label="Page 12"`. The present page has `aria-current="page"`, and a frame as well, because colour alone is not enough. The dots are hidden from screen readers with `aria-hidden`: the jump from 1 to 11 already tells the story.',
          'At the ends one arrow has no target. Do not link it to page 0. An `a` **without** `href` is no link any more; `role="link"` and `aria-disabled="true"` say "a link that is switched off". It keeps its place, so nothing moves.'
        ]
      },
      {
        title: 'let the address decide',
        body: [
          'It is tempting to write `useState(1)`. Then reload throws the customer back to page 1, Back leaves the shop, and nobody can send page 12 to a friend. All three problems have one solution: the present page is read from the **address**, and the links change the address.',
          { figure: 'address' },
          'An address is input from outside. It can say `?page=abc`, `?page=-3`, `?page=3.7` or `?page=9999`. So `readPage` makes a page that exists out of everything: it cuts off the decimals, turns nonsense into 1 and forces the rest into the range.',
          'The first page gets **no** number in its address. Otherwise `/cards` and `/cards?page=1` show the same thing under two addresses, and a cache or a search engine counts them as two.',
          'A click on a link normally loads a whole new page, and that is a perfectly good solution. If the shop is a single-page app, take over the click: `preventDefault()`, `pushState()`, and tell React. But first check for **Ctrl, Command, Shift and Alt**. Somebody who holds one of them wants a new tab or window, and you must keep your hands off. A router such as React Router does all of this in its `Link`.'
        ]
      },
      {
        title: 'reset the page with a new question',
        body: [
          'Now the bug from the beginning. A customer is on page 12 and searches for "harbour". There are 61 harbours, so 7 pages. The code changes `q` and keeps `page`. Page 12 of 7 has no cards, and the shop says "No cards found".',
          { figure: 'filter' },
          'Whenever the question changes (search, filter, sort order, cards per page), build the new address **without** the page. `readPage` is a second safety net: it would turn 12 into 7. But the last page is not what somebody wants to see after a new search.',
          'If the server does the paging, there is one more case. Somebody deletes the last card of the last page, and the page number is suddenly too large. The server should answer with the total, and the client should go to the last page that exists.'
        ]
      },
      {
        title: 'tell everybody that the list has changed',
        body: [
          'After a click on "next", the cards at the top change while the eyes and the focus are still at the bottom. A person who listens hears nothing at all.',
          'So move the **focus to the heading** above the cards, and let the heading say what is shown: "Cards 111 to 120 of 487". The heading has `tabIndex={-1}`, so it can be focused by a script and is not in the Tab order. `focus()` scrolls it into view, the screen reader reads it, and the next Tab goes to the first card.',
          'Some teams prefer to leave the focus on the link and to announce the change with `role="status"`. This is better for people who click "next" many times to look for something. Then the scroll position stays at the bottom, too. Ask what your customers do, and choose one of the two.',
          { callout: { kind: 'warn', title: 'One small trap', paras: ['On the last page the Next arrow loses its `href`. If it had the focus, the focus is lost. Moving the focus to the heading avoids this as well.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Numbers, "Show more" or endless scrolling?' },
      { table: { title: 'Which control fits which list?', head: ['Control', 'Good for', 'Weak point'], rows: [['Page numbers', 'shops, search results, tables: people want to come back to a place', 'needs the total, so the server must count'], ['Previous and next only', 'lists with a cursor, where the total is unknown', 'no jump to page 30'], ['"Show more" button', 'short visits, phones', 'the footer moves away; Back must restore the list'], ['Endless scrolling', 'feeds without an aim', 'no end, hard for keyboard users']], note: 'You can mix them: a "Show more" button that also changes the address.' } }
    ],
    staffIntro: 'A senior answer adds four things: what the total costs, how a page is fetched without a flicker, what happens while the list changes, and how the row fits on a phone.',
    staffPoints: [
      { title: 'The number 49 is not free', body: [
        'To show the last page, the server must count all matching rows. On a big table with a filter this count can take longer than the page itself. Ways out: count only up to a limit and show "more than 1,000", keep the count for a minute, or give up the numbers.',
        { callout: { kind: 'staff', paras: ['I ask the product owner how often people click on the last page. If the logs say "hardly ever", then "previous, 1, 2, 3, next" and no total is an honest design.'] } }
      ] },
      { title: 'Load the next page without a flash', body: [
        'If each click empties the list and shows a spinner, the page jumps twice. Keep the old cards visible, dim them, and exchange them when the new ones arrive. In TanStack Query this is `placeholderData: keepPreviousData`; with React alone, `useDeferredValue` or a transition does the same.',
        'The next page is easy to guess. Fetch it when the mouse rests on the arrow, or when the present page has been on the screen for a second.',
        'And do not forget the race: somebody clicks 12, 13, 14 quickly. Only the answer for the page in the address may be shown.'
      ] },
      { title: 'Lists that move while you read', body: [
        'Ondine sells a card while a customer reads page 1. All later cards move up by one place, and the first card of page 2 is now the last one of page 1: the customer never sees it. When a new card arrives, a card appears twice.',
        'For a shop this is harmless. For a list in which nothing may be missed, page numbers are the wrong tool, and a cursor is right.'
      ] },
      { title: 'Seven slots on a small phone', body: [
        'Nine places of 44 pixels and their gaps need 428 pixels. A narrow phone has 360. Our CSS lets the row wrap, which is safe but not pretty. Better: on a narrow screen show only the arrows and "12 of 49". Use a container query, so that the row reacts to its own space.',
        'For a jump to a far page, a small field "Go to page" is quicker than any row of numbers. It needs a label and the same `readPage`.'
      ] }
    ],
    walks: [
      { label: 'page-items.js: the whole puzzle in one function', lang: 'js',
        code: `// page-items.js: which numbers stand in the row, and where are the dots?
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export function pageItems(page, total, siblings = 1) {
  const slots = 2 * siblings + 5;                 // first, dots, neighbours, page, dots, last
  if (total <= slots) return range(1, total);

  const run = slots - 2;                          // numbers in a row at an end
  if (page <= siblings + 3) return [...range(1, run), 'dots-end', total];
  if (page >= total - siblings - 2) return [1, 'dots-start', ...range(total - run + 1, total)];
  return [1, 'dots-start', ...range(page - siblings, page + siblings), 'dots-end', total];
}

// Whatever stands in the address becomes a page that exists.
export function readPage(text, total) {
  const n = Math.trunc(Number(text));
  return Math.min(Math.max(n || 1, 1), Math.max(total, 1));
}`,
        notes: [
          'Each of the four shapes is one `return`. You can read the function from top to bottom, like the drawing with the four rows.',
          '`Array.from({ length: n }, (_, i) => from + i)` makes a row of numbers. The `+ 1` in the length is the classic place for an off-by-one mistake: from 1 to 5 are five numbers, not four.',
          'In `readPage`, `n || 1` catches both 0 and `NaN`. `Infinity` is a number too, and the `Math.min` makes the last page of it.'
        ] },
      { label: 'Pagination.jsx: a list of links', lang: 'jsx',
        code: `// Pagination.jsx: a list of links, nothing more
import { pageItems } from './page-items';

export function Pagination({ label, page, total, hrefFor, onFollow }) {
  if (total < 2) return null;

  const link = (to, text, name) => (
    <a
      href={hrefFor(to)}
      aria-label={name}
      aria-current={to === page ? 'page' : undefined}
      onClick={e => onFollow?.(e, hrefFor(to))}
    >
      {text}
    </a>
  );
  const step = (to, text, name) =>
    to >= 1 && to <= total
      ? link(to, text, name)
      : <a role="link" aria-disabled="true" aria-label={name}>{text}</a>;

  return (
    <nav aria-label={label} className="pages">
      <ul>
        <li>{step(page - 1, '‹', 'Previous page')}</li>
        {pageItems(page, total).map(item =>
          typeof item === 'string'
            ? <li key={item} aria-hidden="true">…</li>
            : <li key={item}>{link(item, item, \`Page \${item}\`)}</li>
        )}
        <li>{step(page + 1, '›', 'Next page')}</li>
      </ul>
    </nav>
  );
}`,
        notes: [
          'The component has no state and no effect. It gets the page and a function that makes addresses, and it draws.',
          'With one page or none it returns `null`. A row with a single "1" is noise.',
          '`onFollow` is optional. Without it these are ordinary links, and the component also works on a server-rendered page without any script.'
        ] },
      { label: 'Catalogue.jsx: the address decides', lang: 'jsx',
        code: `// Catalogue.jsx: the address decides, the page follows
import { useRef, useSyncExternalStore } from 'react';
import { readPage } from './page-items';
import { Pagination } from './Pagination';
import './pages.css';

const SIZE = 10;
const listeners = new Set();
const tell = () => listeners.forEach(fn => fn());

function subscribe(fn) {
  listeners.add(fn);
  window.addEventListener('popstate', fn);        // Back and Forward
  return () => {
    listeners.delete(fn);
    window.removeEventListener('popstate', fn);
  };
}

export function Catalogue({ cards }) {
  const search = useSyncExternalStore(subscribe, () => location.search, () => '');
  const heading = useRef(null);
  const params = new URLSearchParams(search);

  const word = params.get('q') ?? '';
  const found = cards.filter(card => card.title.toLowerCase().includes(word.toLowerCase()));
  const total = Math.ceil(found.length / SIZE);
  const page = readPage(params.get('page'), total);
  const first = (page - 1) * SIZE;
  const rows = found.slice(first, first + SIZE);

  function hrefFor(to) {
    const next = new URLSearchParams(search);
    if (to === 1) next.delete('page');            // one address for the first page
    else next.set('page', to);
    return \`?\${next}\`;
  }

  function onFollow(e, href) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // new tab, new window
    e.preventDefault();
    history.pushState(null, '', href);
    tell();
    heading.current.focus();                      // the browser scrolls it into view
  }

  function onSearch(e) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q');
    history.pushState(null, '', q ? \`?\${new URLSearchParams({ q })}\` : location.pathname);   // no page: start at 1
    tell();
  }

  return (
    <section>
      <form role="search" onSubmit={onSearch}>
        <label>Search the cards <input name="q" defaultValue={word} key={word} /></label>
        <button>Search</button>
      </form>
      <h2 ref={heading} tabIndex={-1}>
        {found.length ? \`Cards \${first + 1} to \${first + rows.length} of \${found.length}\` : 'No cards found'}
      </h2>
      <ul>{rows.map(card => <li key={card.id}>{card.title}</li>)}</ul>
      <Pagination label="Pages of the catalogue" page={page} total={total} hrefFor={hrefFor} onFollow={onFollow} />
    </section>
  );
}`,
        notes: [
          '`useSyncExternalStore` is the React hook for a value that lives outside of React. Here it is `location.search`. `pushState` fires no event, so `tell()` does it.',
          '`hrefFor` copies the present parameters. So "next" keeps the search word, and only the page changes.',
          '`onSearch` builds the address from nothing but `q`. That one missing parameter is the cure for "page 12 of 7".',
          'In a real app a router replaces `subscribe`, `tell` and most of `onFollow`. The rest stays as it is.'
        ] },
      { label: 'pages.css: calm numbers', lang: 'css',
        code: `/* pages.css */
.pages ul { display: flex; flex-wrap: wrap; gap: 4px; margin: 0; padding: 0; list-style: none; }
.pages li { min-width: 44px; line-height: 44px; text-align: center; font-variant-numeric: tabular-nums; }
.pages a { display: block; border-radius: 6px; }
.pages [aria-current] { font-weight: 700; outline: 2px solid; outline-offset: -2px; }
.pages [aria-disabled] { color: GrayText; }`,
        notes: [
          '`tabular-nums` gives all digits the same width, and `min-width` gives all slots the same width. Together they keep the arrow in its place, also between 9 and 10.',
          '44 pixels are a comfortable size for a finger.'
        ] },
      { label: 'pages.test.jsx: every page, every address', lang: 'jsx',
        code: `// pages.test.jsx: the row, the address, and the way back
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { Catalogue } from './Catalogue';
import { pageItems, readPage } from './page-items';

const row = (page, total) => pageItems(page, total).map(x => (typeof x === 'string' ? '…' : x)).join(' ');

test.each([
  [1, 49, '1 2 3 4 5 … 49'],
  [4, 49, '1 2 3 4 5 … 49'],
  [5, 49, '1 … 4 5 6 … 49'],
  [45, 49, '1 … 44 45 46 … 49'],
  [46, 49, '1 … 45 46 47 48 49'],
  [3, 7, '1 2 3 4 5 6 7'],
  [4, 8, '1 2 3 4 5 … 8'],
  [1, 1, '1']
])('page %i of %i', (page, total, expected) => expect(row(page, total)).toBe(expected));

test('for every page: as wide as all others, and no dots for a single page', () => {
  for (let total = 1; total <= 60; total++) {
    for (let page = 1; page <= total; page++) {
      const items = pageItems(page, total);
      expect(items).toHaveLength(Math.min(total, 7));
      expect(items).toContain(page);
      items.forEach((item, i) => {
        if (typeof item === 'string') expect(items[i + 1] - items[i - 1]).toBeGreaterThan(2);
      });
    }
  }
});

test('the address can hold anything', () => {
  const texts = [null, '', 'abc', '0', '-3', '12', '3.7', '9999', 'Infinity'];
  expect(texts.map(t => readPage(t, 49))).toEqual([1, 1, 1, 1, 1, 12, 3, 49, 49]);
  expect(readPage('5', 0)).toBe(1);
});

const cards = Array.from({ length: 487 }, (_, i) => ({
  id: i + 1,
  title: i % 8 === 0 ? \`Harbour \${i + 1}\` : \`Village \${i + 1}\`
}));
const link = name => screen.getByRole('link', { name });

beforeEach(() => history.replaceState(null, '', '/'));

test('a click changes the address, the list and the focus, and Back returns', async () => {
  const user = userEvent.setup();
  render(<Catalogue cards={cards} />);
  await user.click(link('Page 49'));
  expect(location.search).toBe('?page=49');
  expect(document.activeElement.textContent).toBe('Cards 481 to 487 of 487');
  expect(link('Page 49').getAttribute('aria-current')).toBe('page');
  expect(link('Next page').getAttribute('aria-disabled')).toBe('true');
  history.back();
  expect(await screen.findByText('Cards 1 to 10 of 487')).toBeTruthy();
});

test('a search begins on page 1', async () => {
  history.replaceState(null, '', '/?page=12');
  const user = userEvent.setup();
  render(<Catalogue cards={cards} />);
  expect(screen.getByText('Cards 111 to 120 of 487')).toBeTruthy();
  await user.type(screen.getByRole('textbox'), 'harbour{Enter}');
  expect(screen.getByText('Cards 1 to 10 of 61')).toBeTruthy();
  expect(within(screen.getByRole('navigation')).getAllByRole('listitem')).toHaveLength(9);
});

test('Ctrl and a click are left to the browser', async () => {
  const user = userEvent.setup();
  render(<Catalogue cards={cards} />);
  let prevented;                                  // the window hears the click last
  window.addEventListener('click', e => { prevented = e.defaultPrevented; e.preventDefault(); }, { once: true });
  await user.keyboard('{Control>}');
  await user.click(link('Page 2'));
  expect(prevented).toBe(false);
  expect(location.search).toBe('');
});`,
        notes: [
          'These 13 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0.',
          'The second test runs through 1,830 pairs in a moment. It says what must **always** be true, and not only what is true for eight examples.',
          'In the last test the listener on `window` hears the click after React has. It checks that nobody has stopped it, and then stops it itself, because jsdom cannot open a tab.'
        ] }
    ],
    demos: [
      {
        title: 'Chase the arrow',
        intro: 'Press "next" several times without moving the mouse, first with one method and then with the other. Change the number of pages and of neighbours, too.',
        markup: `<div class="demo-controls"><label>Method <select class="pg-how"><option value="seven">always the same width</option><option value="set">neighbours only</option></select></label><label>Pages <input type="number" class="pg-total" min="1" max="200" value="49"></label><label>Neighbours <select class="pg-sib"><option value="0">0</option><option value="1" selected>1</option><option value="2">2</option></select></label></div>
          <div class="demo-stage"><nav class="pg-nav" aria-label="Pages of the demo"><ul></ul></nav></div><p class="demo-readout pg-read" aria-live="polite"></p>`,
        css: '.pg-nav ul{display:flex;gap:4px;margin:0;padding:0;list-style:none}.pg-nav li{margin:0;min-width:42px;text-align:center;line-height:42px;font-variant-numeric:tabular-nums}.pg-nav button{width:42px;height:42px;padding:0;font:inherit;font-variant-numeric:tabular-nums}.pg-nav [aria-current]{font-weight:800;outline:3px solid #7c9cff;outline-offset:-3px}:root[data-theme="light"] .pg-nav [aria-current]{outline-color:#2b4fc7}',
        js(root, G) {
          const $ = s => root.querySelector(s); let page = 1;
          const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
          function seven(p, total, s) { const slots = 2 * s + 5, run = slots - 2; if (total <= slots) return range(1, total); if (p <= s + 3) return range(1, run).concat('…', total); if (p >= total - s - 2) return [1, '…'].concat(range(total - run + 1, total)); return [1, '…'].concat(range(p - s, p + s), '…', total); }
          function set(p, total, s) { const all = [...new Set([1, total].concat(range(p - s, p + s).filter(n => n >= 1 && n <= total)))].sort((a, b) => a - b), out = []; all.forEach((n, i) => { const gap = i ? n - all[i - 1] : 1; if (gap === 2) out.push(n - 1); else if (gap > 2) out.push('…'); out.push(n); }); return out; }
          function draw(focus) {
            const total = Math.min(200, Math.max(1, Math.trunc(Number($('.pg-total').value)) || 1)), s = Number($('.pg-sib').value); page = Math.min(page, total);
            const items = ($('.pg-how').value === 'seven' ? seven : set)(page, total, s);
            const go = (to, text, name, cls) => G.el('button', { type: 'button', class: cls, 'aria-label': name, 'aria-current': to === page ? 'page' : null, 'aria-disabled': to < 1 || to > total ? 'true' : null, onclick: () => { if (to < 1 || to > total) return; page = to; draw(cls || 'n' + to); } }, text);
            G.put($('.pg-nav ul'), G.el('li', {}, go(page - 1, '‹', 'Previous page', 'pg-prev')), items.map(n => n === '…' ? G.el('li', { 'aria-hidden': 'true' }, '…') : G.el('li', {}, go(n, n, 'Page ' + n, 'n' + n))), G.el('li', {}, go(page + 1, '›', 'Next page', 'pg-next')));
            const again = focus && $('.' + focus); if (again) again.focus();
            G.put($('.pg-read'), 'Page ' + page + ' of ' + total + ': ' + items.join(' ') + '. The row has ' + items.length + (items.length === 1 ? ' slot.' : ' slots.'));
          }
          ['.pg-how', '.pg-total', '.pg-sib'].forEach(s => $(s).addEventListener('input', () => draw()));
          draw();
        },
        read: 'With "neighbours only" the arrow moves to the right on the first three clicks, from four slots to seven. With "always the same width" it does not move, as long as the number of pages stays the same. These are buttons, because a page of this demo has no address.'
      },
      {
        title: 'The shop and its address',
        intro: 'Type anything into the address after "page=", or search for a word. Untick the box and search again from page 12.',
        markup: `<div class="demo-controls"><label>?page= <input type="text" class="ad-page" value="12" size="8"></label><label>Search <select class="ad-q"><option value="">all cards</option><option value="Harbour">Harbour</option><option value="Castle">Castle</option></select></label><label class="ad-check"><input type="checkbox" class="ad-reset" checked> a new search drops the page</label><label class="ad-check"><input type="checkbox" class="ad-fix" checked> repair the page number</label></div>
          <div class="demo-stage"><p><code class="ad-url"></code></p><h4 class="ad-head"></h4><p class="ad-cards"></p></div><p class="demo-readout ad-read" aria-live="polite"></p>`,
        css: '.ad-check{flex-direction:row!important;align-items:center;gap:6px!important}.ad-head{margin:8px 0}.ad-cards{min-height:4.5rem}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const cards = Array.from({ length: 487 }, (_, i) => (i % 8 === 0 ? 'Harbour ' : i % 61 === 3 ? 'Castle ' : 'Village ') + (i + 1));
          function draw() {
            const q = $('.ad-q').value, text = $('.ad-page').value, found = cards.filter(c => c.startsWith(q)), total = Math.ceil(found.length / 10), n = Math.trunc(Number(text));
            const page = $('.ad-fix').checked ? Math.min(Math.max(n || 1, 1), Math.max(total, 1)) : Number(text), first = (page - 1) * 10;
            const rows = page >= 1 ? found.slice(first, first + 10) : [];
            const params = [q && 'q=' + q.toLowerCase(), text && 'page=' + text].filter(Boolean).join('&');
            G.put($('.ad-url'), 'cards.example/' + (params ? '?' + params : ''));
            G.put($('.ad-head'), rows.length ? 'Cards ' + (first + 1) + ' to ' + (first + rows.length) + ' of ' + found.length : 'No cards found');
            G.put($('.ad-cards'), rows.join(', '));
            G.put($('.ad-read'), 'The address says “' + text + '”, the shop shows page ' + (Number.isNaN(page) ? 'NaN' : page) + ' of ' + total + '.' + (rows.length ? '' : ' Yet there are ' + found.length + ' cards.'));
          }
          $('.ad-q').addEventListener('change', () => { if ($('.ad-reset').checked) $('.ad-page').value = ''; draw(); });
          $('.ad-page').addEventListener('input', draw); $('.ad-fix').addEventListener('change', draw);
          draw();
        },
        read: 'Untick both boxes, write 12 and search for Harbour: the shop finds 61 cards and shows none of them. With only the repair switched on it shows the last page, which is better, but not what the customer asked for. Then try "abc", "-3" and "3.7".'
      }
    ],
    mistakes: [
      { wrong: 'I show all 49 numbers and let the row scroll.', right: 'Nobody finds page 30 in it, and a keyboard user has 49 stops. Show seven slots.' },
      { wrong: 'Dots stand wherever numbers are missing.', right: 'For a single missing page show the number. It needs the same space.' },
      { wrong: 'Each number is a `div` with a click handler.', right: 'A page with an address is a link. Then new tabs, copying and the keyboard work without your help.' },
      { wrong: 'My click handler always calls `preventDefault()`.', right: 'Ctrl and a click must open a new tab. Check the modifier keys first.' },
      { wrong: 'The page is in `useState`.', right: 'Then reload, Back and sending a link are broken. Read it from the address.' },
      { wrong: 'After a search I keep the page number.', right: 'The new list may be shorter. Start at page 1.' },
      { wrong: 'It works on page 12, so I am done.', right: 'The edges are the task. Test every page of every total up to 60; it takes a moment.' }
    ],
    say: [
      'I start with the rows. With one neighbour on each side there are only four shapes: all pages if there are seven or fewer, near the start, near the end, and the middle. I want the row to be equally wide on every page, so that the arrow does not move, and I never show dots for a single page.',
      'That is a pure function with four returns. I test it for every page of every total up to 60: the length, the present page, and the gaps.',
      'Then I render a nav with a name, a list and real links. The present one has aria-current page. The arrows at the ends stay in place but lose their link.',
      'The page lives in the address. I read it, clamp it, and leave the number out for page 1. A new search drops the page. And after a change I move the focus to the heading, which says "Cards 111 to 120 of 487".'
    ],
    follow: [
      ['How do you change it to two neighbours?', 'I pass `siblings = 2`. The row then has nine slots, and the limits move with the formula: near the start now means page 5 or less. My test for all pages takes the number of neighbours as a parameter, so I would run it for 0, 1, 2 and 3. The trade-off is space: nine slots and two arrows do not fit on a phone.'],
      ['The server only gives a cursor. What do you show?', 'Previous and next, without numbers. I put the cursor into the address instead of the page, so that reload works. "Previous" needs either a cursor for the other direction or the history of the browser. I would tell the product owner that a jump to page 30 is no longer possible.'],
      ['Should I use the Navigation API instead of `pushState`?', 'It is made for this: one `navigate` event covers links, Back and scripts, and it already leaves clicks with Ctrl alone. It is in all current browsers since January 2026. In a new project without a router I would try it. In a project with a router the router decides.'],
      ['How do you test the look of the row?', 'I test the numbers with numbers. For the look I would keep one picture for each of the four shapes, on a wide and on a narrow screen. More pictures than that cost time at each change of the design and find nothing new.'],
      ['What if the list is only 9 pages long today and 10 tomorrow?', 'Nothing special happens in the function. In the layout the last number gets one digit more, and that is why the slots have a fixed minimum width and the digits have equal widths.']
    ],
    quiz: [
      ['49 pages, one neighbour on each side. Write the row for page 4.', '1 2 3 4 5 … 49. Page 4 is still near the start, because dots after the 1 would hide only page 2.'],
      ['And for page 5?', '1 … 4 5 6 … 49. Now the first dots hide two pages, 2 and 3.'],
      ['There are 8 pages and you are on page 4. Which numbers are hidden?', '6 and 7. The row is 1 2 3 4 5 … 8, seven slots.'],
      ['Which cards are on page 49 of the shop?', 'The cards 481 to 487. The last page is not full.'],
      ['The address says `?page=3.7`. What does `readPage` give, and what for `?page=0`?', '3 and 1. The decimals are cut off, and 0 is treated like a missing number.'],
      ['A customer holds Command and clicks on "Page 13". What must your handler do?', 'Nothing. The browser opens page 13 in a new tab, and the present page stays as it is.'],
      ['Why does a customer on page 12 see "No cards found" after a search that has 61 results?', 'The page number was kept. 61 cards make 7 pages, and page 12 lies behind the end.']
    ],
    takeaways: [
      'There are only four shapes: few pages, start, middle, end. Write one `return` for each.',
      'Keep the row equally wide, so that the arrow stays under the mouse.',
      'Never hide a single page behind dots.',
      'Test every page of every small total: it takes a moment and covers all edges.',
      'Pages with an address are links; leave clicks with Ctrl or Command to the browser.',
      'The address holds the page. Check it on the way in, and leave the 1 out.',
      'A new search, filter or sort order starts at page 1.',
      'Announce the change: `aria-current` in the row, and the focus or a message for the list.'
    ],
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
      good: [
        'Pure function with four shapes and a constant width (`2 * siblings + 5` slots); dots only for two or more hidden pages; tested for every page of every small total.',
        '`nav` with a name, list, links with `aria-current="page"`; page in the address, clamped; new search drops the page; focus to the heading "Cards 111 to 120 of 487".'
      ],
      code: { lang: 'js', tags: ['algorithms', 'react', 'accessibility'], src: "const slots = 2 * siblings + 5, run = slots - 2;\nif (total <= slots) return range(1, total);\nif (page <= siblings + 3) return [...range(1, run), 'dots-end', total];\nif (page >= total - siblings - 2) return [1, 'dots-start', ...range(total - run + 1, total)];\nreturn [1, 'dots-start', ...range(page - siblings, page + siblings), 'dots-end', total];" }
    }
  });
})();
