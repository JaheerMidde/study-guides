(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the search, the box in the head of the table, and what an action would hit.
  const fr = (text, box, here, hidden, note, k = 'd-dim') => `${T(80, 26, 'search', S + ' d-mid')}${B(12, 36, 136, 40, text ? 'f-yellow' : 'f-none', [text || 'empty', text ? 'd-mono d-small d-bold' : S])}${T(214, 26, 'box in the head', S + ' d-mid')}<rect class="${box === 'none' ? 'f-grey' : 'f-blue'}" x="198" y="40" width="32" height="32" rx="5"/>${box === 'all' ? L('M205 56 L212 64 L224 48') : box === 'some' ? L('M205 56 H223') : ''}${T(370, 26, 'chosen, and visible in the search', S + ' d-mid')}${B(290, 36, 160, 40, here ? 'f-green' : 'f-grey', [String(here), 'd-bold'])}${T(590, 26, 'chosen, but hidden', S + ' d-mid')}${B(510, 36, 160, 40, hidden ? 'f-orange' : 'f-grey', [String(hidden), 'd-bold'])}${T(360, 116, note, k + ' d-small d-mid')}`;

  registerGuide('data-table', {
    schema: 2,
    id: 'data-table', track: 'machine', order: 27, level: 'Hard',
    title: 'Data Table (sort, filter, paginate, select with indeterminate)',
    concepts: ['react', 'tables', 'derived state', 'accessibility', 'performance', 'machine coding'],
    build: {
      time: '75 min',
      needs: [
        'Sort, filter and pages in the right order',
        'Selection survives paging',
        'Header checkbox with a partial state',
        'Loading, empty and error rows'
      ]
    },
    verified: '2026-12-25',
    goal: 'A foundry has 43 bells on order. The table should be sorted, searched, turned page by page, and rows should be ticked and cancelled together. Each part is easy. The mistakes lie between them: a search that shows an empty page 4 for a moment, a price list that begins with the bells that have no price, and a click on "Cancel the chosen ones" that also hits 32 bells nobody can see at the moment. By the end of this guide you will be able to build the table from one small state and one function, and say what "all" means.',
    question: ['Build a table of orders with sorting, a search, pages and checkboxes, a "choose all" that also shows a half state, and proper rows for loading, error and nothing found.'],
    ask: [
      'What is **state** here, and what is only **calculated** from it?',
      'In which **order** do you search, sort and cut into pages?',
      'What exactly does "choose **all**" choose?',
      'Where are the limits of the browser, and when does the **server** have to do the work?'
    ],
    plain: 'Many rows, and people want to see, order and tick them in their own way. How do you keep all of this in agreement, so that nobody deletes something they do not see?',
    expects: [
      'That there are only **four** pieces of state: search, sorting, page, chosen ids.',
      'That everything else comes out of **one** function that can be tested without React.',
      'That you sort by **type**, put empty values last and do not change the data from outside.',
      'That you ask what "all" means **before** you write it.',
      'That you use a real `<table>`, with buttons in the headers and `aria-sort`.'
    ],
    words: [
      ['Row', 'One order, with an `id` that never changes.'],
      ['State', 'What the person has chosen. It cannot be calculated.'],
      ['Derived', 'Follows from the rows and the state. Is calculated and not stored.'],
      ['Reducer', 'A function: old state and an event in, new state out.'],
      ['Comparator', 'Says which of two values comes first: negative, zero or positive.'],
      ['Collator', '`Intl.Collator`: compares names as people do, with accents and numbers.'],
      ['Stable', 'Rows with the same value keep their old order.'],
      ['Half state', 'The box in the head when some, but not all, rows are chosen. In the DOM: `indeterminate`.'],
      ['`aria-sort`', 'Tells a screen reader by which column the table is sorted, and in which direction.'],
      ['`scope`', 'Says whether a header belongs to its column or to its row.'],
      ['Caption', 'The title of a table, read out first.'],
      ['Matching', 'All rows that fit the search, on all pages.'],
      ['Bulk action', 'One action for many rows, for example "cancel".'],
      ['Debounce', 'Waiting until somebody has stopped typing.']
    ],
    prereqs: [['pagination-ellipsis', 'the buttons for the pages'], ['nested-checkbox-tree', 'boxes with a half state'], ['memo-usememo-usecallback', 'when calculating again is worth avoiding']],
    analogy: {
      title: 'the order cards of the bell foundry',
      paras: [
        'Perpetua has a box with 43 cards, one for each bell. If somebody asks for the church bells, she first takes out the cards that fit, then puts them in order, and then lays ten of them on the table. The box itself stays as it is. If she did it the other way round, ten cards first and then looking for churches among them, she would find two or three and overlook the rest.',
        'She marks cards with red clips. The clips stay on when she puts the cards back. And here she is careful: if Cosmo says "cancel everything with a clip" while only the church bells are on the table, she asks: "These eleven? Or also the 32 in the box?"'
      ]
    },
    figures: [
      {
        id: 'pipe', viewBox: '0 0 720 216', title: 'One direction, three steps',
        desc: '43 rows go through the search church: 11 match. Then they are sorted by price: still 11. Then page 1 with 10 for each page: 10 rows are visible. Above the steps: the piece of state that each step uses. The chosen ids are compared at the end.',
        caption: 'Cutting into pages comes **last**. If it comes first, one searches and sorts only ten rows.',
        svg: `${[['search', "'church'"], ['sort', 'price, up'], ['page', '1']].map(([t, v], i) => `${B(166 + i * 180, 14, 116, 48, 'f-yellow', [t, 'd-bold d-small'], [v, M])}${A(`M${224 + i * 180} 62 V94`)}`).join('')}${B(14, 98, 110, 56, 'f-grey', ['43 rows', 'd-bold d-small'], ['untouched', S])}${A('M124 126 H166')}${[['11 match', 'any page'], ['11 in order', 'a copy'], ['10 visible', 'page 1 of 2']].map(([a, b], i) => `${B(170 + i * 180, 98, 108, 56, i === 2 ? 'f-green' : 'f-blue', [a, 'd-bold d-small'], [b, S])}${i < 2 ? A(`M${278 + i * 180} 126 H${346 + i * 180}`) : ''}`).join('')}${A('M638 126 H662')}${T(690, 131, 'draw', S + ' d-mid')}${T(360, 194, 'yellow is state. Everything else is calculated, each time anew', S + ' d-mid')}`
      },
      {
        id: 'cost', viewBox: '0 0 720 250', title: 'Sorting 10,000 rows',
        desc: 'Measured in Node.js: localeCompare with options 524 milliseconds, two new Date in each comparison 66, a Collator made once 21, dates as text 3, numbers 2.',
        caption: 'The same result, **25 times** as fast: the options are read once and not at each of the more than 100,000 comparisons.',
        svg: `${[['a.localeCompare(b, ..., options)', 524, 'f-red'], ['new Date(a) - new Date(b)', 66, 'f-orange'], ['collator.compare(a, b)', 21, 'f-green'], ["'2026-03-09' as text", 3, 'f-green'], ['a - b', 2, 'f-green']].map(([n, v, k], i) => `${T(14, 42 + i * 42, n, M)}<rect class="${k}" x="290" y="${22 + i * 42}" width="${Math.max(3, v * .68)}" height="30" rx="5"/>${T(300 + Math.max(3, v * .68), 42 + i * 42, v + ' ms', 'd-bold d-small')}`).join('')}${T(360, 240, 'the time for one click on a header', S + ' d-mid')}`
      },
      {
        id: 'wrong', viewBox: '0 0 720 226', title: 'Four ways to sort wrongly',
        desc: 'Default sort of 5, 40, 120, 9 gives 120, 40, 5, 9. Subtracting with an empty price puts the empty one first. Names compared by code: Bo, Zoe, anna, Emile with an accent last. Order 10 before order 9.',
        caption: 'All four were run. None of them throws an error, so **nobody notices** until a customer does.',
        svg: `${T(150, 22, 'what happens', 'd-bold d-small d-mid')}${T(390, 22, 'result', 'd-bold d-small d-mid')}${T(612, 22, 'right', 'd-bold d-small d-mid')}${[['numbers with sort()', '120, 40, 5, 9', '5, 9, 40, 120'], ['no price, a - b', 'none, 1, 3', '1, 3, none'], ['names with &lt;', 'Bo, Zoe, anna, Émile', 'anna, Bo, Émile, Zoe'], ['numbers in names', 'order 10, order 9', 'order 9, order 10']].map(([a, b, c], i) => `${T(14, 58 + i * 46, a, R)}${B(270, 36 + i * 46, 236, 36, 'f-red', [b, M])}${B(520, 36 + i * 46, 186, 36, 'f-green', [c, M])}`).join('')}`
      },
      {
        id: 'all', viewBox: '0 0 720 224', title: 'What does "all" mean?',
        desc: 'Three nested areas: the page with 10 rows, all 11 rows that match the search, all 43 rows. The box in the head chooses the page. A second button offers all that match. The rest is only counted and named.',
        caption: 'The box in the head means the **page**. For more, there is a button that says the number.',
        svg: `${B(14, 14, 420, 196, 'f-grey', ['', R])}${T(30, 38, 'all orders: 43', S)}${B(40, 56, 300, 138, 'f-orange', ['', R])}${T(56, 80, 'match the search: 11', R)}${B(66, 98, 190, 80, 'f-blue', ['on this page', 'd-bold d-small'], ['10', 'd-bold'])}${A('M256 138 H466')}${T(476, 143, 'the box in the head', 'd-bold d-small')}${A('M340 92 H466')}${T(476, 97, 'button "Choose all 11"', 'd-bold d-small')}${A('M434 40 H466')}${T(476, 45, 'only counted: "and 32 hidden"', S)}`
      },
      {
        id: 'effect', viewBox: '0 0 720 200', title: 'Back to page 1, in one step or in two',
        desc: 'Somebody is on page 4 and types a letter. Version with an effect: first the page is drawn with the new search and the old page 4, that is 0 rows, then the effect sets page 1, and it is drawn again with 10 rows. Version with a reducer: search and page change together, one drawing with 10 rows.',
        caption: 'Measured: `useEffect(() => setPage(1), [text])` first draws **an empty table**.',
        svg: `${T(14, 26, 'with an effect', 'd-bold d-small')}${B(14, 38, 120, 46, 'f-grey', ['page 4', R])}${A('M134 61 H190')}${T(162, 52, 'typed', S + ' d-mid')}${B(194, 38, 200, 46, 'f-red', ['page 4, 0 rows', 'd-bold d-small'], ['"Nothing found"', S])}${A('M394 61 H450')}${T(422, 52, 'effect', S + ' d-mid')}${B(454, 38, 200, 46, 'f-green', ['page 1, 10 rows', 'd-bold d-small'])}${T(14, 122, 'in one step', 'd-bold d-small')}${B(14, 134, 120, 46, 'f-grey', ['page 4', R])}${A('M134 157 H450', '-good')}${T(292, 148, "{ type: 'search', text }", M + ' d-mid')}${B(454, 134, 200, 46, 'f-green', ['page 1, 10 rows', 'd-bold d-small'])}`
      }
    ],
    steppers: [{
      id: 'choose', viewBox: '0 0 720 136', title: 'Choosing, searching, cancelling',
      desc: 'Seven frames with the search, the box in the head, and two numbers: chosen and visible, chosen but hidden. 1: nothing. 2: one row, half state. 3: whole page, 10. 4: all 43. 5: search church, 11 and 32 hidden. 6: action hits 11. 7: search cleared, 32 are left.',
      svg: `<g class="step-frame" data-caption="Step 1: 43 orders, page 1 of 5. Nothing is chosen. The bar with the actions is not there at all.">${fr('', 'none', 0, 0, 'no action, no bar')}</g>
        <g class="step-frame" data-caption="Step 2: Perpetua ticks one bell. In the head of the table, the box shows a line: some on this page, but not all.">${fr('', 'some', 1, 0, 'a line, not a tick')}</g>
        <g class="step-frame" data-caption="Step 3: she clicks the box in the head. Now all 10 on this page are chosen, and it shows a tick. Next to it, an offer appears: Choose all 43.">${fr('', 'all', 10, 0, 'Choose all 43?')}</g>
        <g class="step-frame" data-caption="Step 4: she takes the offer. All 43 are chosen, on all five pages. This took a second click on purpose, and the button said the number.">${fr('', 'all', 43, 0, 'all pages')}</g>
        <g class="step-frame" data-caption="Step 5: then she searches for church. 11 fit. All 43 are still chosen, and 32 of them cannot be seen now. The bar says so: 11 chosen, and 32 that the search hides.">${fr('church', 'all', 11, 32, 'say it, do not keep it to yourself', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: she presses Cancel the chosen ones. The action gets the 11 that fit the search, and not the 43. Whoever does not see something has not agreed to it.">${fr('church', 'all', 11, 32, 'the action hits 11', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: she clears the search. The church bells are gone, the other 32 are still chosen. Now she sees them again and can decide.">${fr('', 'all', 32, 0, 'nothing happened behind her back', 'd-good')}</g>`
    }],
    bigPicture: [
      'In many tables, there is a state for the rows, one for the filtered rows, one for the sorted ones, one for the number of pages and one for "all are chosen". Then effects keep them in agreement, and somewhere they never quite do. But only four things come from the person: the text of the search, the sorting, the page, and which ids are chosen. Everything else **follows**.',
      { figure: 'pipe' },
      'So the heart is one function, `makeView(rows, columns, state)`. In go the rows and the state, out comes everything that has to be drawn. It knows nothing of React. In an interview, write it first and say so. You can check it in a few lines, and the component around it becomes boring, which is good.'
    ],
    stepsIntro: ['The Tollgate Bell Foundry has 43 bells on order: ship bells, church bells, school bells and tram bells. Four of them have no price yet. Perpetua works with the table, Cosmo builds it. A plan for 75 minutes: `makeView` (20), the table (15), sorting in the header (5), choosing (15), the other sentences (5), tests (15). All tests ran, and the times were measured with Node.js 24 on this machine. Yours will be different, but not the order.'],
    steps: [
      {
        title: 'write the view as one function',
        body: [
          'Search, then sort, then cut. `matching` are all rows that fit. `sorted` is a copy of them. `visible` are the ten for this page.',
          'Two small things prevent big trouble. `toSorted` makes a copy, while `sort` changes the array. With `sort`, the rows that the parent has passed in would be in a new order as well, and "no sorting" could never be shown again. In the test, three others failed because of this.',
          'And the page is limited: `Math.min(page, pages)`. If somebody deletes the last row of page 5, there is no page 5 any more. Without the limit, one would look at an empty table.'
        ]
      },
      {
        title: 'sort by type',
        body: [
          { figure: 'wrong' },
          'Each column says what it is: text, number or date. For dates as `2026-03-09`, comparing the text is right and fast. Do not make a `Date` out of them.',
          'Rows without a price are a question for the person who ordered the table. Most want them **last**, in both directions. So this rule must stand before the direction is applied. Otherwise they jump to the top when somebody sorts downwards.',
          { figure: 'cost' },
          'For names, `Intl.Collator` is made **once**, outside of the function. `localeCompare` with options creates one inside, again and again.'
        ]
      },
      {
        title: 'change several things at once',
        body: [
          { figure: 'effect' },
          'If the search changes, page 4 makes no sense any more. An effect that sets the page back comes too late: React has already drawn once with the new search and the old page. In the test, this was an empty table. With a screen reader one even hears "nothing found".',
          'A reducer changes both in one step. This is the actual reason for it here, not the number of lines: the event is called "search", and what follows from it is written in **one** place.'
        ]
      },
      {
        title: 'keep choices by id',
        body: [
          'A `Set` of ids. Not positions, because they change with every sorting. Not a mark in the row, because the rows belong to the parent and come fresh from the server.',
          'So the choice survives turning the page, sorting and searching. This is what people expect. But it has a consequence that has to be thought through, and this is the next step.'
        ]
      },
      {
        title: 'decide what "all" means',
        body: [
          { figure: 'all' },
          'Three answers are possible, and two of them are dangerous if nobody says which one it is. We take the way that many mail programs go: the box in the head chooses **this page**. When it is full, a button offers "Choose all 43".',
          { stepper: 'choose' },
          'The action only gets what fits the search. The bar names the rest: "11 chosen, and 32 that the search hides". The test checks the array that the action receives, and not only the sentence.'
        ]
      },
      {
        title: 'show the half state correctly',
        body: [
          '`indeterminate` is not an attribute, only a property of the element. So React has no `indeterminate={...}` for it. It needs a `ref` and an effect. The state itself comes from the view: `none`, `some` or `all`.',
          'What does a click on the half box do? It chooses the rest. Only a full box is emptied. And mind the page without rows: "none of 0" must not count as "all".',
          'In a test, `checked` alone says nothing here. Compare both, `checked` and `indeterminate`.'
        ]
      },
      {
        title: 'use the elements of a table',
        body: [
          'A real `<table>` gives a screen reader rows, columns and the way between them. With `scope="col"` on the headers, it says "Price, 42" and not only "42". With `<div>` elements, all of this has to be built by hand.',
          'Sorting is a **button in** the header. The direction stands as `aria-sort` on the `<th>`, and only on the column that is really sorted. The arrow is `aria-hidden`.',
          { table: { title: 'Four reasons for an empty table', head: ['Situation', 'Sentence', 'What helps'], rows: [
            ['still loading', '"Loading…"', 'keep the old rows, if there are any'],
            ['error', '"The rows could not be loaded."', 'a button to try again'],
            ['there are no orders', '"There is nothing here yet."', 'a way to create the first one'],
            ['nothing fits', '"Nothing found for cow."', 'a button to clear the search']
          ] } },
          'On a narrow screen, the table scrolls in a box of its own. This box needs `tabIndex={0}` and a name, or nobody can scroll it with the keyboard.'
        ]
      }
    ],
    stepsAfter: [
      'And with a million rows? Then the server does what `makeView` does, and the state goes along as part of the request: `?text=church&sort=price&page=2`. The component hardly changes. It draws what comes. The choice, however, does: the browser does not know the ids of all matching rows. So "all 80,000 that match" is sent as a **description**, `{ all: true, text: \'church\', except: [\'b7\'] }`, and the server finds the rows itself.',
      'The same state belongs into the address of the page. Then one can send somebody a link to "church bells, dearest first", and the back button works. The chosen ids do not belong there.',
      'What should be ready first if the time gets short? The function, with search, sorting and pages, and a plain table without any styling. Then sorting in the headers, because it is quick and visible. Then choosing. Leave out the address, the narrow screen and the third click that switches sorting off, but name them. And ask at the beginning whether "choose all" means the page or everything. This question takes ten seconds. It shows that you think about what happens to the orders, and it saves you from building the wrong one.',
      'One more thing that is easily overlooked: the numbers. Put them on the right and give them digits of the same width, `font-variant-numeric: tabular-nums`. Then hundreds stand under hundreds, and one sees at a glance which price is out of line. A column of numbers that is aligned to the left has to be read. One that is aligned to the right can be seen.'
    ],
    staffIntro: 'A staff-level answer adds four points: where the limit lies, tables that somebody edits, the way to a library, and the trust in bulk actions.',
    staffPoints: [
      { title: 'When does it have to go to the server?', body: [
        'Not at a certain number of rows. Three questions decide: how long does it take to load everything, may this person see all rows, and how old may the numbers be? 5,000 rows with six columns are perhaps one megabyte and quickly searched. Searching 10,000 rows took 0.3 milliseconds here. Drawing them all would be the problem, and the pages take care of that.',
        'If you do it on the server, do **all** of it there. Sorting in the browser what the server has cut into pages gives a wrong result, and it looks right.'
      ] },
      { title: 'Typing must stay fast', body: [
        'If rows are expensive to draw, `useDeferredValue` for the text helps: the field reacts at once, the table follows a little later. A delay by hand is needed only if each letter sends a request. Measure first. With ten rows on the page, there is mostly nothing to save.'
      ] },
      { title: 'A grid is something else', body: [
        'As soon as people want to edit cells, move with the arrow keys, change the width of columns or copy ranges, it is no longer a table but a grid, `role="grid"`. This is a product of its own, with months of work. Take a library then.',
        { callout: { kind: 'staff', paras: ['TanStack Table, for example, does exactly what `makeView` does, for many more cases, and leaves the drawing to you. If your team has three tables, your own function is enough. If it has thirty, the sum of all special wishes is bigger than the library.'] } }
      ] },
      { title: 'Trust in the big button', body: [
        'Before an action on many rows, the number stands on the button: "Cancel 11 orders". Afterwards, there is a message with Undo. And think of the case that some fail: "9 cancelled, 2 have already been cast". These two stay chosen, so that one can deal with them.',
        'Also: what happens if the list is loaded again in the meantime and an order no longer exists? The view only counts rows that are there, but the id stays in the set. Remove unknown ids when new rows arrive.'
      ] }
    ],
    walks: [
      { label: 'view.js: everything that can be calculated', lang: 'js',
        code: `// view.js: from all rows to the rows of one page. No React.
const names = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });   // made once

const compare = {
  text: names.compare,
  number: (a, b) => a - b,
  date: (a, b) => (a < b ? -1 : a > b ? 1 : 0)                                    // '2026-03-09' sorts as text
};

export function makeView(rows, columns, { text, sort, page, size, chosen }) {
  const words = text.trim().toLowerCase();
  const matching = words
    ? rows.filter(row => columns.some(c => String(row[c.key] ?? '').toLowerCase().includes(words)))
    : rows;

  let sorted = matching;
  if (sort) {
    const { type } = columns.find(c => c.key === sort.key);
    const sign = sort.down ? -1 : 1;
    sorted = matching.toSorted((a, b) => {
      const x = a[sort.key] ?? null;
      const y = b[sort.key] ?? null;
      if (x === null || y === null) return (x === null) - (y === null);           // empty ones last, always
      return sign * compare[type](x, y);
    });
  }

  const pages = Math.max(1, Math.ceil(sorted.length / size));
  const at = Math.min(page, pages);                                              // never behind the last page
  const visible = sorted.slice((at - 1) * size, at * size);
  const chosenHere = visible.filter(row => chosen.has(row.id)).length;
  const chosenMatching = matching.filter(row => chosen.has(row.id)).length;

  return {
    matching, visible, pages, page: at,
    head: chosenHere === 0 ? 'none' : chosenHere === visible.length ? 'all' : 'some',
    chosenMatching,
    chosenHidden: chosen.size - chosenMatching
  };
}

export const start = { text: '', sort: null, page: 1, size: 10, chosen: new Set() };

export function change(state, action) {
  switch (action.type) {
    case 'search': return { ...state, text: action.text, page: 1 };
    case 'sort': {                                                                // up, down, off
      const { sort } = state;
      const next = sort?.key !== action.key ? { key: action.key, down: false }
        : sort.down ? null : { key: action.key, down: true };
      return { ...state, sort: next, page: 1 };
    }
    case 'page': return { ...state, page: action.page };
    case 'choose': {
      const chosen = new Set(state.chosen);
      for (const id of action.ids) action.on ? chosen.add(id) : chosen.delete(id);
      return { ...state, chosen };
    }
    default: throw new Error(\`unknown: \${action.type}\`);
  }
}`,
        notes: [
          '`(x === null) - (y === null)` calculates with true and false: 1 means "x comes later". If both are empty, it is 0, and they keep their order.',
          'Each marked place was broken on purpose: `sort` instead of `toSorted`, no limit for the page, no rule for empty prices, a simple collator. A test failed each time.'
        ] },
      { label: 'DataTable.jsx: draws and reports', lang: 'jsx',
        code: `import { useEffect, useMemo, useReducer, useRef } from 'react';
import { change, makeView, start } from './view';

function HeadBox({ state, onChange, label }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.indeterminate = state === 'some'; }, [state]);    // not an attribute
  return <input ref={ref} type="checkbox" checked={state === 'all'} onChange={onChange} aria-label={label} />;
}

export function DataTable({ rows, columns, title, nameOf, status = 'ready', actions }) {
  const [state, send] = useReducer(change, start);
  const view = useMemo(() => makeView(rows, columns, state), [rows, columns, state]);
  const { matching, visible, head, page, pages, chosenMatching, chosenHidden } = view;
  const choose = (list, on) => send({ type: 'choose', ids: list.map(row => row.id), on });

  const note = status === 'loading' ? 'Loading…'
    : status === 'error' ? 'The rows could not be loaded.'
    : rows.length === 0 ? 'There is nothing here yet.'
    : matching.length === 0 ? \`Nothing found for "\${state.text}".\` : null;

  return (
    <section aria-label={title}>
      <label>Search <input type="search" value={state.text} onChange={e => send({ type: 'search', text: e.target.value })} /></label>
      <p role="status">{note ?? \`\${matching.length} of \${rows.length}, page \${page} of \${pages}\`}</p>

      <div className="table-scroll" tabIndex={0} role="group" aria-label={\`\${title}, scrollable\`}>
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">
                <HeadBox state={head} label="Choose all on this page" onChange={() => choose(visible, head !== 'all')} />
              </th>
              {columns.map(c => {
                const sorted = state.sort?.key === c.key ? (state.sort.down ? 'descending' : 'ascending') : undefined;
                return (
                  <th key={c.key} scope="col" aria-sort={sorted} className={c.type}>
                    <button type="button" onClick={() => send({ type: 'sort', key: c.key })}>
                      {c.label} <span aria-hidden="true">{sorted === 'ascending' ? '▲' : sorted ? '▼' : '↕'}</span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody aria-busy={status === 'loading'}>
            {note
              ? <tr><td colSpan={columns.length + 1}>{note}</td></tr>
              : visible.map(row => (
                <tr key={row.id}>
                  <td>
                    <input type="checkbox" checked={state.chosen.has(row.id)} aria-label={\`Choose \${nameOf(row)}\`}
                      onChange={e => choose([row], e.target.checked)} />
                  </td>
                  {columns.map(c => <td key={c.key} className={c.type}>{c.show ? c.show(row[c.key]) : row[c.key] ?? '–'}</td>)}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {state.chosen.size > 0 && (
        <div role="group" aria-label="Chosen rows">
          <span>{chosenMatching} chosen{chosenHidden > 0 && \`, and \${chosenHidden} that the search hides\`}</span>
          {head === 'all' && chosenMatching < matching.length && (
            <button type="button" onClick={() => choose(matching, true)}>Choose all {matching.length}</button>
          )}
          <button type="button" onClick={() => choose([...state.chosen].map(id => ({ id })), false)}>Choose none</button>
          {actions(matching.filter(row => state.chosen.has(row.id)))}
        </div>
      )}

      <nav aria-label={\`Pages of \${title}\`}>
        <button type="button" disabled={page === 1} onClick={() => send({ type: 'page', page: page - 1 })}>Back</button>
        <button type="button" disabled={page === pages} onClick={() => send({ type: 'page', page: page + 1 })}>Next</button>
      </nav>
    </section>
  );
}`,
        notes: [
          'If the last chosen row is unticked, the bar disappears. If the focus was in it, it would be lost. "Choose none" is such a case: in a real product, set the focus to the box in the head.',
          'The bar stands below the table here. If it appeared above it, all rows would jump down at the first tick.'
        ] },
      { label: 'DataTable.test.jsx: seven tests', lang: 'jsx',
        code: `import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { change, makeView, start } from './view';
import { DataTable } from './DataTable';

afterEach(cleanup);

const columns = [
  { key: 'bell', label: 'Bell', type: 'text' },
  { key: 'price', label: 'Price', type: 'number' },
  { key: 'cast', label: 'Cast on', type: 'date' }
];
const kinds = ['Ship', 'Church', 'School', 'Tram'];
const bells = Array.from({ length: 43 }, (_, i) => ({
  id: \`b\${i + 1}\`,
  bell: \`\${kinds[i % 4]} bell \${i + 1}\`,
  price: i % 10 === 3 ? null : 5 + (i * 37) % 200,                 // four without a price
  cast: \`2026-\${String(1 + (i % 12)).padStart(2, '0')}-14\`
}));
const look = part => makeView(bells, columns, { ...start, ...part });
const show = props => render(<DataTable rows={bells} columns={columns} title="Orders" nameOf={r => r.bell} actions={() => null} {...props} />);
const names = () => screen.getAllByRole('row').slice(1).map(r => r.querySelectorAll('td')[1]?.textContent ?? r.textContent);
const button = name => screen.getByRole('button', { name });

test('numbers as numbers, names like people do it, empty ones last', () => {
  const up = look({ sort: { key: 'price', down: false }, size: 99 }).visible.map(r => r.price);
  const down = look({ sort: { key: 'price', down: true }, size: 99 }).visible.map(r => r.price);
  expect(up.slice(0, 3)).toEqual([5, 11, 12]);
  expect(up.slice(-4)).toEqual([null, null, null, null]);
  expect(down[0]).toBe(204);
  expect(down.slice(-4)).toEqual([null, null, null, null]);
  const named = look({ sort: { key: 'bell', down: false }, text: 'ship', size: 99 }).visible.map(r => r.bell);
  expect(named.slice(0, 4)).toEqual(['Ship bell 1', 'Ship bell 5', 'Ship bell 9', 'Ship bell 13']);
});

test('the rows from outside are not changed', () => {
  const before = bells.map(b => b.id);
  look({ sort: { key: 'price', down: true } });
  expect(bells.map(b => b.id)).toEqual(before);
});

test('searching goes back to page 1 in the same step', () => {
  const state = change({ ...start, page: 4 }, { type: 'search', text: 'tram' });
  expect(state.page).toBe(1);
  expect(look({ page: 5, text: 'tram' }).page).toBe(1);             // and it never points behind the end
});

test('choosing: page, all, and what the search hides', async () => {
  const user = userEvent.setup();
  const actions = vi.fn(() => null);
  show({ actions });
  const box = () => screen.getByRole('checkbox', { name: 'Choose all on this page' });
  await user.click(screen.getByRole('checkbox', { name: 'Choose Ship bell 1' }));
  expect([box().checked, box().indeterminate]).toEqual([false, true]);
  await user.click(box());
  expect([box().checked, box().indeterminate]).toEqual([true, false]);
  expect(screen.queryByText('10 chosen')).toBeTruthy();
  await user.click(button('Choose all 43'));
  expect(screen.queryByText('43 chosen')).toBeTruthy();
  await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'church');
  expect(screen.queryByText('11 chosen, and 32 that the search hides')).toBeTruthy();
  expect(actions.mock.calls.at(-1)[0]).toHaveLength(11);            // the action gets only what can be seen
});

test('sorting with the keyboard: up, down, off', async () => {
  const user = userEvent.setup();
  show();
  const head = () => screen.getByRole('columnheader', { name: /Price/ }).getAttribute('aria-sort');
  button('Price').focus();
  await user.keyboard('{Enter}'); expect(head()).toBe('ascending');
  await user.keyboard('{Enter}'); expect(head()).toBe('descending');
  await user.keyboard('{Enter}'); expect(head()).toBeNull();
  expect(names()[0]).toBe('Ship bell 1');
  expect(document.activeElement).toBe(button('Price'));
});

test('choices stay when one turns the page', async () => {
  const user = userEvent.setup();
  show();
  await user.click(screen.getByRole('checkbox', { name: 'Choose Church bell 2' }));
  await user.click(button('Next'));
  expect(names()[0]).toBe('School bell 11');
  await user.click(button('Back'));
  expect(screen.getByRole('checkbox', { name: 'Choose Church bell 2' }).checked).toBe(true);
});

test('nothing found, still loading, nothing there: three different sentences', async () => {
  const user = userEvent.setup();
  show();
  await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'cow');
  expect(names()).toEqual(['Nothing found for "cow".']);
  cleanup(); show({ rows: [], status: 'loading' }); expect(names()).toEqual(['Loading…']);
  cleanup(); show({ rows: [] }); expect(names()).toEqual(['There is nothing here yet.']);
});`,
        notes: [
          'The first three do not need React and take less than three milliseconds together.',
          'Vitest and Testing Library were replaced by a small stand-in, because they were not installed. Everything ran in jsdom.'
        ] },
      { label: 'the state in the address', lang: 'js',
        code: `// from the address to the state, and back
export function read(search) {
  const p = new URLSearchParams(search);
  const [key, direction] = (p.get('sort') ?? '').split('.');
  return {
    text: p.get('text') ?? '',
    sort: key ? { key, down: direction === 'down' } : null,
    page: Math.max(1, Number.parseInt(p.get('page'), 10) || 1)
  };
}

export function write({ text, sort, page }) {
  const p = new URLSearchParams();
  if (text) p.set('text', text);
  if (sort) p.set('sort', sort.key + (sort.down ? '.down' : '.up'));
  if (page > 1) p.set('page', page);
  return p.toString();
}

write({ text: 'church', sort: { key: 'price', down: true }, page: 2 });
//   text=church&sort=price.down&page=2
read('text=church&sort=price.down&page=2');
//   { text: 'church', sort: { key: 'price', down: true }, page: 2 }
read('page=-3&sort=');
//   { text: '', sort: null, page: 1 }`,
        notes: [
          'What stands in the address can be written by anybody. So `sort.key` has to be compared with the known columns before it is used, in the browser and above all on the server.',
          'Use `replaceState` while somebody is typing, and `pushState` for pages. Otherwise, going back takes ten steps for one word.'
        ] }
    ],
    demos: [
      {
        title: 'The orders of the foundry',
        intro: 'The whole table, without a library. Choose all, then search for "church" and look at the bar.',
        markup: `<div class="demo-controls"><label>Search <input type="search" class="dt-q"></label><button type="button" class="dt-back">Back</button><button type="button" class="dt-next">Next</button><button type="button" class="dt-again">Start again</button></div>
          <div class="dt-scroll" tabindex="0" role="group" aria-label="Orders, scrollable"><table class="dt-table"><caption>Orders</caption><thead><tr class="dt-head"></tr></thead><tbody class="dt-body"></tbody></table></div>
          <div class="dt-bar" hidden><span class="dt-count"></span> <button type="button" class="dt-all">Choose all</button> <button type="button" class="dt-none">Choose none</button> <button type="button" class="dt-cancel">Cancel them</button></div><p class="demo-readout dt-read" aria-live="polite"></p>`,
        css: '.dt-scroll{overflow-x:auto}.dt-table{width:100%;border-collapse:collapse}.dt-table caption{text-align:left;font-weight:700;padding:4px 0}.dt-table th,.dt-table td{padding:6px 10px;border-bottom:1px solid var(--line);text-align:left}.dt-table .dt-num{text-align:right;font-variant-numeric:tabular-nums}.dt-table tbody tr.dt-on{background:rgb(124 196 255/.16)}.dt-bar{margin:10px 0;padding:8px 12px;border:1px solid var(--line);border-radius:10px}',
        js(root, G) {
          const $ = s => root.querySelector(s), SIZE = 6, kinds = ['Ship', 'Church', 'School', 'Tram'], cols = [['bell', 'Bell'], ['price', 'Price'], ['cast', 'Cast on']], names = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }); let rows, text, sort, page, chosen;
          const make = () => Array.from({ length: 43 }, (_, i) => ({ id: 'b' + (i + 1), bell: `${kinds[i % 4]} bell ${i + 1}`, price: i % 10 === 3 ? null : 5 + (i * 37) % 200, cast: `2026-${String(1 + (i % 12)).padStart(2, '0')}-14` }));
          const heads = {}; const headBox = G.el('input', { type: 'checkbox', 'aria-label': 'Choose all on this page' }); $('.dt-head').append(G.el('th', { scope: 'col' }, headBox));
          for (const [key, label] of cols) { const mark = G.el('span', { 'aria-hidden': 'true' }), b = G.el('button', { type: 'button' }, label + ' ', mark), th = G.el('th', { scope: 'col', class: key === 'price' ? 'dt-num' : '' }, b); heads[key] = { th, mark }; b.addEventListener('click', () => { sort = sort?.key !== key ? { key, down: false } : sort.down ? null : { key, down: true }; page = 1; draw(sort ? `Sorted by ${label.toLowerCase()}, ${sort.down ? 'downwards' : 'upwards'}. Rows without a price stand at the end.` : 'Not sorted.'); }); $('.dt-head').append(th); }
          function view() {
            const w = text.trim().toLowerCase(), matching = w ? rows.filter(r => cols.some(([k]) => String(r[k] ?? '').toLowerCase().includes(w))) : rows;
            const sorted = sort ? [...matching].sort((a, b) => { const x = a[sort.key], y = b[sort.key]; if (x === null || y === null) return (x === null) - (y === null); return (sort.down ? -1 : 1) * (sort.key === 'price' ? x - y : names.compare(x, y)); }) : matching;
            const pages = Math.max(1, Math.ceil(sorted.length / SIZE)); page = Math.min(page, pages); return { matching, pages, visible: sorted.slice((page - 1) * SIZE, page * SIZE) };
          }
          function draw(message) {
            const v = view(), here = v.visible.filter(r => chosen.has(r.id)).length, match = v.matching.filter(r => chosen.has(r.id)).length;
            headBox.checked = here > 0 && here === v.visible.length; headBox.indeterminate = here > 0 && here < v.visible.length;
            for (const [k] of cols) { const h = heads[k], on = sort?.key === k; if (on) h.th.setAttribute('aria-sort', sort.down ? 'descending' : 'ascending'); else h.th.removeAttribute('aria-sort'); G.put(h.mark, on ? (sort.down ? '▼' : '▲') : '↕'); }
            G.put($('.dt-body'), v.visible.length ? v.visible.map(r => { const c = G.el('input', { type: 'checkbox', 'aria-label': 'Choose ' + r.bell }); c.checked = chosen.has(r.id); c.dataset.id = r.id; c.addEventListener('change', () => { if (c.checked) chosen.add(r.id); else chosen.delete(r.id); draw(); const again = root.querySelector(`[data-id="${r.id}"]`); if (again) again.focus(); }); return G.el('tr', { class: c.checked ? 'dt-on' : '' }, G.el('td', {}, c), G.el('td', {}, r.bell), G.el('td', { class: 'dt-num' }, r.price === null ? '–' : String(r.price)), G.el('td', {}, r.cast)); }) : G.el('tr', {}, G.el('td', { colspan: '4' }, rows.length ? `Nothing found for "${text}".` : 'There is nothing here.')));
            $('.dt-back').disabled = page === 1; $('.dt-next').disabled = page === v.pages; $('.dt-bar').hidden = chosen.size === 0; G.put($('.dt-count'), `${match} chosen${chosen.size > match ? `, and ${chosen.size - match} that the search hides` : ''}.`);
            $('.dt-all').hidden = !(headBox.checked && match < v.matching.length); G.put($('.dt-all'), 'Choose all ' + v.matching.length); $('.dt-cancel').disabled = match === 0; G.put($('.dt-cancel'), `Cancel ${match}`);
            G.put($('.dt-read'), message || `${v.matching.length} of ${rows.length}, page ${page} of ${v.pages}. ${chosen.size ? $('.dt-count').textContent : ''}`);
          }
          headBox.addEventListener('change', () => { const on = headBox.checked; for (const r of view().visible) if (on) chosen.add(r.id); else chosen.delete(r.id); draw(); });
          $('.dt-q').addEventListener('input', () => { text = $('.dt-q').value; page = 1; draw(); }); $('.dt-back').addEventListener('click', () => { page--; draw(); }); $('.dt-next').addEventListener('click', () => { page++; draw(); });
          $('.dt-all').addEventListener('click', () => { for (const r of view().matching) chosen.add(r.id); draw(); headBox.focus(); }); $('.dt-none').addEventListener('click', () => { chosen = new Set(); draw(); headBox.focus(); });
          $('.dt-cancel').addEventListener('click', () => { const hit = new Set(view().matching.filter(r => chosen.has(r.id)).map(r => r.id)); rows = rows.filter(r => !hit.has(r.id)); for (const id of hit) chosen.delete(id); draw(`${hit.size} orders cancelled. ${chosen.size ? chosen.size + ' others are still chosen.' : ''}`); headBox.focus(); });
          function start() { rows = make(); text = ''; $('.dt-q').value = ''; sort = null; page = 1; chosen = new Set(); draw(); } $('.dt-again').addEventListener('click', start); start();
        },
        read: 'Box in the head, then "Choose all 43", then search for church and cancel. How many orders are left? Clear the search and look.'
      },
      {
        title: 'Which comparison is right, and what does it cost?',
        intro: 'Six values, sorted in different ways. The button sorts 10,000 names in your browser.',
        markup: `<div class="demo-controls"><label>Values <select class="cp-set"><option value="price">prices, one is missing</option><option value="name">names</option><option value="order">order numbers</option></select></label><button type="button" class="cp-go">Measure 10,000 names</button></div>
          <div class="demo-stage"><ul class="cp-list"></ul><p>Measured: <strong class="cp-time">not yet</strong></p></div><p class="demo-readout cp-read" aria-live="polite"></p>`,
        css: '.cp-list{list-style:none;margin:0;padding:0}.cp-list li{padding:4px 0}.cp-ok{color:#7fe0a8;font-weight:700}.cp-no{color:#ff9d9d;font-weight:700}:root[data-theme="light"] .cp-ok{color:#11683a}:root[data-theme="light"] .cp-no{color:#a11d1d}',
        js(root, G) {
          const $ = s => root.querySelector(s), c = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }), sets = { price: [40, null, 5, 120, 9, 33], name: ['Zoe', 'anna', 'Émile', 'Bo', 'carl', 'Ada'], order: ['order 10', 'order 9', 'order 100', 'order 1', 'order 21', 'order 3'] };
          const ways = { price: [['sort() without a comparison', a => a.sort()], ['a - b', a => a.sort((x, y) => x - y)], ['a - b, empty ones last', a => a.sort((x, y) => x === null || y === null ? (x === null) - (y === null) : x - y)]], text: [['sort() without a comparison', a => a.sort()], ['localeCompare', a => a.sort((x, y) => x.localeCompare(y, 'en'))], ['Collator with numeric', a => a.sort(c.compare)]] };
          function run() { const k = $('.cp-set').value, list = ways[k === 'price' ? 'price' : 'text'], right = String(list[2][1]([...sets[k]])); G.put($('.cp-list'), list.map(([n, f]) => { const r = f([...sets[k]]), ok = String(r) === right; return G.el('li', {}, G.el('span', { class: ok ? 'cp-ok' : 'cp-no' }, ok ? 'right: ' : 'wrong: '), n, ': ', G.el('code', {}, r.map(x => x === null ? 'none' : x).join(', '))); })); G.put($('.cp-read'), 'Values: ' + sets[k].map(x => x === null ? 'none' : x).join(', ') + '.'); }
          $('.cp-go').addEventListener('click', () => { const l = 'ÅäeéOzTkmRbs'; let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, names = Array.from({ length: 10000 }, () => Array.from({ length: 9 }, () => l[Math.floor(rnd() * l.length)]).join('')), time = f => { const a = [...names], t = performance.now(); a.sort(f); return performance.now() - t; }, fast = time(c.compare), slow = time((x, y) => x.localeCompare(y, undefined, { numeric: true, sensitivity: 'base' })); G.put($('.cp-time'), `localeCompare with options ${slow.toFixed(0)} ms, Collator ${fast.toFixed(0)} ms`); G.put($('.cp-read'), slow > fast * 2 ? `On this device, the Collator is ${(slow / fast).toFixed(0)} times as fast.` : 'This browser remembers the options by itself. Others do not.'); });
          $('.cp-set').addEventListener('change', run); run();
        },
        read: 'For the order numbers, the simple comparison puts 100 before 21. Then measure: the difference depends on the browser.'
      }
    ],
    mistakes: [
      { wrong: 'A state for the filtered rows, one for the sorted rows, one for "all chosen".', right: 'Calculate them. Only search, sorting, page and chosen ids are state.' },
      { wrong: 'First cut into pages, then sort.', right: 'Then only ten rows are sorted. Cut last.' },
      { wrong: '`rows.sort(...)`', right: 'It changes the array of the parent. `toSorted`, or a copy first.' },
      { wrong: 'An effect that sets the page to 1 after a search.', right: 'It draws an empty table first. Change both in one step.' },
      { wrong: 'The action gets all chosen ids.', right: 'Also those that the search hides. Pass only what can be seen, and name the rest.' },
      { wrong: '`<th onClick>`', right: 'No focus and no Enter. A button in the header, and `aria-sort` on the `<th>`.' },
      { wrong: 'The server cuts into pages, and the browser sorts.', right: 'Then page 1 is sorted, but it is the wrong page 1. One side does everything.' }
    ],
    say: [
      'I begin with the state. Only four things come from the person: the search, the sorting, the page and the chosen ids. Everything else I calculate in one function: search, then sort, then cut into pages. This function has no React in it, so I can test it quickly.',
      'I sort by the type of the column. For names I use one Intl.Collator that is made once, because localeCompare with options was 25 times slower for 10,000 rows. Rows without a value always go to the end. And I sort a copy.',
      'When somebody searches, the page has to go back to 1 in the same step. I use a reducer for this, because an effect would first draw an empty page.',
      'Before I build choose all, I ask what it means. I would let the box in the head choose this page and then offer all matching rows with their number. If a search hides chosen rows, I say so, and an action only gets the ones that match. The table is a real table, with buttons in the headers and aria-sort.'
    ],
    follow: [
      ['How would you do it with 100,000 rows on the server?', 'The state stays the same and goes to the server as parameters. I keep the old rows visible while new ones are loading, a little paler, so that nothing jumps. I cancel old requests, or an answer for "chur" may arrive after the one for "church". For choosing all, I send the description of the search and the exceptions, not the ids. And the server needs an index for each column that can be sorted.'],
      ['How do you fix the header while scrolling?', '`position: sticky` with `top: 0` on the `<th>` elements, inside the box that scrolls. It needs a background of its own, or the rows shine through. If an ancestor has `overflow: hidden`, it does not work, and one searches for a long time. For the first column, the same with `left: 0`.'],
      ['How can several columns be sorted?', 'The sorting becomes a list, and the comparison goes through it until one of them is not 0. Because `sort` is stable, one can also sort by the less important column first. `aria-sort` should then stand only on the first one. I would ask whether it is really needed. A click with Shift is found by hardly anybody.'],
      ['What about a phone?', 'Three ways: scroll sideways with the first column fixed, hide less important columns, or show each row as a card. Turning a table into cards with CSS alone, `display: block`, can take its meaning away for screen readers. If I need cards, I render a list instead. Mostly scrolling sideways is enough, and one can still compare.'],
      ['How do you announce that something has changed?', 'With one `role="status"` that contains "11 of 43, page 1 of 2". It changes with the search, the sorting and the page. I do not make the table itself a live region, because then every cell would be read out. For sorting, `aria-sort` is enough, because the focus is on the button of the header.']
    ],
    quiz: [
      ['Which four things are state?', 'The search, the sorting, the page and the chosen ids.'],
      ['Why is cutting into pages the last step?', 'Because search and sorting must see all rows.'],
      ['Where do rows without a price go when sorting downwards?', 'To the end, as with sorting upwards.'],
      ['Why not reset the page in an effect?', 'React draws once with the new search and the old page: an empty table.'],
      ['43 are chosen, the search shows 11. How many does the action get?', '11. The other 32 are named and stay chosen.'],
      ['How is `indeterminate` set in React?', 'With a `ref` in an effect, because it is a property and not an attribute.'],
      ['Where does `aria-sort` stand?', 'On the `<th>` of the sorted column, not on the button.']
    ],
    takeaways: [
      'Four pieces of state. The rest is calculated.',
      'Search, sort, cut. In this order.',
      'Compare by type, empty ones last, on a copy.',
      'One `Intl.Collator`, made once.',
      'Search and page change in one step.',
      'Choose by id. "All" says its number.',
      'An action never hits what cannot be seen.',
      'A real table, buttons in the headers, four different empty sentences.'
    ],
    related: ['pagination-ellipsis', 'virtualized-list-dynamic-heights', 'nested-checkbox-tree', 'offset-vs-cursor-pagination', 'refactor-form-usereducer'],
    staff: [
      'All work on one side: browser or server.',
      'A grid that can be edited is another product.',
      'Put the number on the button of a bulk action.',
      'Remove unknown ids when new rows arrive.'
    ],
    sources: [
      ['WAI: Tables Tutorial', 'https://www.w3.org/WAI/tutorials/tables/'],
      ['WAI: Sortable Table Example', 'https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/'],
      ['MDN: Intl.Collator', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator'],
      ['MDN: Array.prototype.toSorted', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted'],
      ['MDN: indeterminate', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/indeterminate'],
      ['React: You Might Not Need an Effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['TanStack Table', 'https://tanstack.com/table/latest']
    ],
    portal: {
      good: [
        'State is only search text, sort, page and a `Set` of chosen ids; one pure function does filter, sort (on a copy, empty values last), paginate. A reducer changes search and page together, because an effect first draws an empty page.',
        'One `Intl.Collator` made once (21 ms vs 524 ms for `localeCompare` with options, 10,000 rows). Header box means this page, then offer "Choose all 43". Bulk actions only get rows that match the search. `aria-sort` on `<th>`, button inside.'
      ],
      code: { lang: 'js', tags: ['react', 'tables', 'accessibility', 'machine coding'], src: "const names = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });\n\nconst matching = rows.filter(fits(text));\nconst sorted = matching.toSorted((a, b) => {\n  const x = a[key] ?? null, y = b[key] ?? null;\n  if (x === null || y === null) return (x === null) - (y === null);  // empty last\n  return (down ? -1 : 1) * compare[type](x, y);\n});\nconst pages = Math.max(1, Math.ceil(sorted.length / size));\nconst at = Math.min(page, pages);\nconst visible = sorted.slice((at - 1) * size, at * size);" }
    }
  });
})();
