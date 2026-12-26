(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: the address, the box, the history with the current entry, the list.
  const fr = (what, address, box, hist, at, list, note, k = 'f-green') => `${T(12, 20, what, 'd-warn')}${T(12, 54, 'address', 'd-dim')}${B(110, 34, 440, 32, 'f-blue', [address, M])}
    ${T(12, 98, 'text field', 'd-dim')}${B(110, 78, 200, 32, 'f-grey', [box || 'empty', box ? 'd-mono d-small' : S])}${T(340, 98, 'list', 'd-dim')}${B(390, 78, 318, 32, k, [list, 'd-small'])}
    ${T(12, 142, 'history', 'd-dim')}${hist.map((h, i) => B(110 + i * 150, 122, 142, 32, i === at ? 'f-yellow' : 'f-none d-line', [h, 'd-small'])).join('')}${T(12, 190, note)}`;

  registerGuide('url-driven-search-filters', {
    schema: 2,
    id: 'url-driven-search-filters', track: 'design', order: 14, level: 'Medium',
    title: 'Design a search results page whose filters live in the URL',
    concepts: ['routing', 'state', 'performance', 'accessibility'],
    verified: '2026-12-25',
    goal: 'Kofi looks for used jazz records under 20 euros in the web shop "Groove Street". The list is perfect, and Kofi sends the address to Lin. Lin opens it and sees all 9,000 records. By the end of this guide you will be able to design a results page in which the address holds everything: one function that reads it and one that writes it, a Back button that does what people expect, also while they type, a list that always belongs to the question, and an answer for search engines.',
    question: ['Design a search results page whose filters live in the URL.'],
    ask: [
      'The page has a text field, filters, an order and pages. Which of these live in the **address**, and which do not?',
      'Somebody edits the address by hand, or opens a link from last year. What happens?',
      'Which changes get a step in the **history** of the browser? What about typing?',
      'Two filters are pressed quickly, and the first answer is slower. What does the page show?'
    ],
    plain: 'Whatever you have chosen is in the address. You can send it to somebody, reload the page or go back, and you see the same list. And Back takes you to the step before, not to the letter before.',
    expects: [
      'That the address is the **only** place for the filters, and not a copy of a state.',
      'That you treat it as **input from strangers**: read, check, repair.',
      'That the same choice always gives the same address.',
      'That you have thought about Back: a new step or the same one, and why.',
      'That old answers cannot appear, and that you speak about search engines and screen readers.'
    ],
    words: [
      ['Query string', 'The part of the address after the `?`.'],
      ['`URLSearchParams`', 'A built-in tool that reads and writes the query string.'],
      ['Source of truth', 'The one place that decides. Everything else is calculated from it.'],
      ['Canonical', 'The one agreed form among several that mean the same.'],
      ['`pushState`', 'Changes the address and adds a step to the history.'],
      ['`replaceState`', 'Changes the address, but keeps the step.'],
      ['`popstate`', 'The event after Back or Forward.'],
      ['Draft', 'What stands in the text field and has not been searched yet.'],
      ['Debounce', 'To wait until somebody has stopped for a moment.'],
      ['`AbortController`', 'Tells a running request that nobody wants its answer any more.'],
      ['Facet', 'A group of filters with numbers, such as "jazz (112)".'],
      ['`rel="canonical"`', 'A line in the page that tells search engines which address is the main one.'],
      ['`noindex`', 'Tells search engines not to list a page.'],
      ['Live region', 'A place whose changes a screen reader reads aloud, such as `role="status"`.']
    ],
    prereqs: [
      ['pagination-ellipsis', 'one number in the address, and why links are links'],
      ['fix-fetch-race', 'why a slow old answer can win'],
      ['debounce', 'waiting until the typing stops']
    ],
    analogy: {
      title: 'the slip on the counter',
      paras: [
        'In the real shop, Kofi writes the wish on a **slip**: jazz, under 20, cheapest first. The person behind the counter reads only the slip. They do not remember what Kofi said earlier, and they do not ask. So Lin can come tomorrow with the same slip and gets the same box of records. If somebody has written "polca" or "page minus two" on it, the person shrugs, ignores this line and works with the rest.',
        'When the wish changes, Kofi takes a **new** slip and puts it on top of the old one. To go back, the top one is taken away. But while Kofi is still writing a name, nobody takes a new slip for each letter. And if the old order is still being fetched from the cellar when a new slip arrives, the person calls down: "Leave it, there is a new one."'
      ]
    },
    figures: [
      {
        id: 'circle', viewBox: '0 0 720 226', title: 'One direction, all the way round',
        desc: 'A circle: the address is read by parse, which gives clean filters. From the filters come the boxes, the request and the list. A click goes through change and write and makes a new address. Back, a link and a reload come in at the address as well.',
        caption: 'A click does not change the boxes. It changes the **address**, and the boxes follow.',
        svg: `${B(12, 66, 180, 56, 'f-blue', ['address', 'd-bold'], ['?genre=jazz&amp;max=20', M])}${A('M194 94 H256')}${T(225, 84, 'parse', 'd-mono d-small d-mid')}${B(260, 66, 160, 56, 'f-green', ['clean filters', 'd-bold'], ['checked, complete', S])}${A('M422 84 L486 42')}${A('M422 94 H486')}${A('M422 104 L486 146')}
          ${B(490, 20, 218, 40, 'f-grey', 'boxes and text field')}${B(490, 74, 218, 40, 'f-grey', 'request with a key')}${B(490, 128, 218, 40, 'f-grey', 'list, numbers, pages')}${A('M700 172 C700 218 102 218 102 126')}${T(350, 180, 'a click: change, then write', 'd-dim d-mid')}
          ${T(12, 24, 'Back, a link, a reload', 'd-warn')}${A('M96 32 V62')}`
      },
      {
        id: 'clean', viewBox: '0 0 720 232', title: 'Read, check, repair',
        desc: 'Left the address as it arrives: genre soul, genre jazz, genre polka, min 30, max 5, page minus 2, sort DROP, utm_source x. Right what becomes of each: jazz and soul in our order, polka is dropped, prices are swapped to 5 and 30, page becomes 1, sort becomes the default, unknown names are ignored. Below the clean address.',
        caption: 'Nothing is an error. The page shows the best reading of the address, and **one state has one address**.',
        svg: `${[['genre=soul&amp;genre=jazz', 'jazz, soul', 'in our order', 'f-green'], ['genre=polka', 'dropped', 'we do not know it', 'f-yellow'], ['min=30&amp;max=5', '5 to 30', 'turned round', 'f-yellow'], ['page=-2&amp;sort=DROP', 'page 1, new', 'the defaults', 'f-yellow']].map(([a, b, c, f], i) => `${B(12, 10 + i * 40, 250, 32, 'f-grey', [a, M])}${A(`M264 ${26 + i * 40} H306`)}${B(310, 10 + i * 40, 160, 32, f, [b, 'd-small'])}${T(486, 31 + i * 40, c, 'd-dim')}`).join('')}${T(12, 206, 'written again:', 'd-dim')}${B(130, 184, 440, 34, 'f-blue', ['?genre=jazz&amp;genre=soul&amp;min=5&amp;max=30', M])}`
      },
      {
        id: 'history', viewBox: '0 0 720 236', title: 'What is one step back?',
        desc: 'Three rows for somebody who types monk live. If each letter makes a step, Back must be pressed nine times. If typing never makes a step, Back leaves the list of jazz completely, because the step was overwritten. If the first pause makes a step and the rest of the typing stays in it, one Back returns to the jazz list.',
        caption: 'The usual advice, "always replace while typing", loses the place **before** the search.',
        svg: `${[['a step for each letter', ['start', 'jazz', 'm', 'mo', 'mon', '…'], 'nine times Back', 'd-bad'], ['never a step', ['start', 'monk live'], 'Back: jazz is lost', 'd-bad'], ['one for each search', ['start', 'jazz', 'monk live'], 'Back: jazz again', 'd-good']].map(([t, b, r, c], i) => `${T(12, 36 + i * 76, t, 'd-bold')}${b.map((s, k) => B((s === 'monk live' ? 0 : 0) + 200 + k * 58, 12 + i * 76, s === 'monk live' ? 90 : 52, 38, k === b.length - 1 ? 'f-yellow' : 'f-none d-line', [s, 'd-small'])).join('')}${T(708, 36 + i * 76, r, c + ' d-end')}`).join('')}`
      },
      {
        id: 'facet', viewBox: '0 0 720 208', title: 'Which records does "soul (31)" count?',
        desc: 'The filters are genre jazz and price up to 20. For the number beside soul, the filter of the own group is left out and all others count: records up to 20 euros, in soul, are 31. If the own group were counted as well, soul would show 0, because no record is jazz and soul at once.',
        caption: 'Leave out the **own group**, keep all others. Otherwise all numbers beside "jazz" would be 0.',
        svg: `${B(12, 14, 210, 40, 'f-blue', 'genre: jazz')}${B(12, 66, 210, 40, 'f-blue', 'price: up to 20')}${A('M224 34 L286 34', '-bad')}${T(296, 40, 'left out for the genres', 'd-bad')}${A('M224 86 L286 86', '-good')}${T(296, 92, 'counts', 'd-good')}
          ${T(12, 142, 'Genre', 'd-bold')}${[['jazz (112)', 'f-green'], ['soul (31)', 'f-grey'], ['funk (18)', 'f-grey'], ['latin (0)', 'f-none d-dash']].map(([s, f], i) => B(12 + i * 150, 154, 140, 38, f, s)).join('')}`
      },
      {
        id: 'search', viewBox: '0 0 720 214', title: 'What may a search engine see?',
        desc: 'Two groups. Pages for search engines: all records, one page for each genre, with a title and a text of their own, about seven. For people only: everything with a text search, several genres, price, order: over 180,000 addresses. These get noindex or a canonical line, and are not linked for robots.',
        caption: 'Six genres, three grades, eleven prices each way and three orders are **185,856** addresses, before anybody types a word.',
        svg: `${B(12, 14, 336, 128, 'f-green')}${T(180, 42, 'made to be found', 'd-good d-mid')}${T(180, 74, '/records', 'd-mono d-mid')}${T(180, 100, '/records?genre=jazz', 'd-mono d-mid')}${T(180, 126, 'own title, own text: 7 pages', S + ' d-mid')}
          ${B(372, 14, 336, 128, 'f-yellow')}${T(540, 42, 'only for people', 'd-warn d-mid')}${T(540, 74, '?q=monk&amp;max=20', 'd-mono d-mid')}${T(540, 100, '?genre=jazz&amp;genre=soul&amp;sort=cheap', M + ' d-mid')}${T(540, 126, 'noindex, 185,856 and more', S + ' d-mid')}${T(360, 184, 'Both work the same for people. The difference is one line in the head of the page.', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'evening', viewBox: '0 0 720 204', title: 'Kofi looks for a record',
      desc: 'Seven frames with address, text field, list and history. Jazz is chosen, the text monk is typed and searched, more is typed in the same step, soul is added, two answers overtake each other, Back removes soul, and Back again goes to the time before the search.',
      svg: `<g class="step-frame" data-caption="Step 1: Kofi has chosen jazz. The address has changed, and the box and the list have followed.">${fr('chooses jazz', '/records?genre=jazz', '', ['all', 'jazz'], 1, '112 records, jazz', 'A click is a decision: a new step in the history.')}</g>
        <g class="step-frame" data-caption="Step 2: Kofi types. The letters are only in the text field. The address does not know anything about them yet.">${fr('types "monk"', '/records?genre=jazz', 'monk', ['all', 'jazz'], 1, '112 records, jazz', 'A draft. We wait for a short pause.')}</g>
        <g class="step-frame" data-caption="Step 3: a pause of 300 milliseconds. The search goes into the address, and it gets a step of its own.">${fr('a short pause', '/records?q=monk&amp;genre=jazz', 'monk', ['all', 'jazz', 'monk'], 2, '9 records', 'The first search of this typing: push.')}</g>
        <g class="step-frame" data-caption="Step 4: Kofi types on: live. The address changes again, but the step is the same one.">${fr('types on: "monk live"', '/records?q=monk+live&amp;genre=jazz', 'monk live', ['all', 'jazz', 'monk live'], 2, '2 records', 'Still the same piece of typing: replace.')}</g>
        <g class="step-frame" data-caption="Step 5: soul is added. The new answer is not there yet, so the old list stays, paler. The status says: Searching.">${fr('adds soul', '/records?q=monk+live&amp;genre=jazz&amp;genre=soul', 'monk live', ['all', 'jazz', 'monk live', '+ soul'], 3, '2 records, paler, "Searching"', 'The key has changed, so this list is old.', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 6: Back, before the answer for soul has arrived. The request is stopped. Its answer would have the wrong key.">${fr('Back', '/records?q=monk+live&amp;genre=jazz', 'monk live', ['all', 'jazz', 'monk live', '+ soul'], 2, '2 records', 'The request for soul was told to stop.')}</g>
        <g class="step-frame" data-caption="Step 7: Back once more. The whole search is gone, and the text field is empty, because it follows the address.">${fr('Back again', '/records?genre=jazz', '', ['all', 'jazz', 'monk live', '+ soul'], 1, '112 records, jazz', 'One Back for one search.')}</g>`
    }],
    bigPicture: [
      'Why was Lin\'s list different? The filters were in the memory of Kofi\'s browser, and the address said only `/records`. The same mistake also breaks the reload, the bookmark, a new tab and the Back button. One decision repairs all five.',
      { figure: 'circle' },
      'The sentence to say in the interview: "The address is not a **copy** of the state. It **is** the state." Many designs keep the filters in React and write them into the address with an effect, and read them back with another one. Then two places can disagree, and one evening they chase each other in a circle.',
      'The guide "Pagination" did this for one number. Here there are seven values, one of them is typed, and strangers can write into all of them.'
    ],
    stepsIntro: [
      'We design the page `/records` with a text field, genres, the state of the record (its grade), two prices, an order and pages.'
    ],
    steps: [
      {
        title: 'decide what belongs into the address',
        body: [
          'A simple test: **if I send this address to a friend, should they see it too?** The text, the filters, the order and the page: yes. The open menu, the text that is not finished, the selected rows: no. "List or tiles" is a wish of this person and not of this search, so it goes into a setting.',
          'What about secrets? Addresses are stored in the history, in logs, and are sent to friends. So never put a mail address, a name of a customer or a token there. If staff search for customers, that search needs another design.',
          'Take short, plain names and the words that people see: `genre=jazz` and not `f[0][id]=17`. An address is part of the **public interface**. People save it. If `genre` is called `style` next year, the old name must still be understood.'
        ]
      },
      {
        title: 'read it like a letter from a stranger',
        body: [
          { figure: 'clean' },
          'Whatever comes in may be wrong: by hand, from an old link, cut off by a mail program. One function, `parse`, takes the text and **always** gives back complete, clean filters. It never throws, and it never says "invalid address". Nobody is helped by an error page because of `page=abc`.',
          'Three small decisions are inside. A list with known values is checked against our own list, so `polka` falls out and the order is always ours. Numbers must consist of digits only, because `Number("")` is 0 and `Number("1e3")` is 1,000. And a wrong pair of prices is turned round, because it is clear what was meant.',
          'These checks are for the page. The server must do its own, because it can be called without our page.'
        ]
      },
      {
        title: 'one choice, one address',
        body: [
          '`?genre=soul&genre=jazz`, `?genre=jazz&genre=soul&page=1` and `?sort=new&genre=jazz&genre=soul` mean the same. If they stay different, they are three entries in the cache, three lines in the statistics and three pages for a search engine.',
          'So the second function, `write`, has a fixed order of names and values and **leaves out the defaults**. Its result is short enough to read, and it is the key for the request.',
          'Together the two functions have a property that a machine can check: read, write and read again gives the same. We tried it with 20,000 strange addresses made of random pieces. A test like this finds more than ten examples that you think of yourself.',
          'And the third function, `change`: a new filter always goes to **page 1**. Page 8 of all jazz records does not exist for "jazz, mint, under 20".'
        ]
      },
      {
        title: 'give Back a meaning',
        body: [
          { figure: 'history' },
          'Back should undo **one decision**. A pressed filter, another order and another page are decisions: `pushState`. A repaired address is not: `replaceState`.',
          'Typing is the difficult case. A step for each letter is terrible. The usual advice is to use `replaceState` always while typing. But then the search takes the place of the step before it. Kofi was on the jazz list, typed "monk", presses Back, and is on the start page. The jazz list was overwritten.',
          'Better: the **first** search of a piece of typing makes a new step, and everything that follows changes this step. The piece ends with Enter or when the person leaves the field. Then one Back means: "as it was before I searched".',
          { stepper: 'evening' }
        ]
      },
      {
        title: 'let the text field have a draft',
        body: [
          'If the text field is drawn directly from the address, it fights with the person. Kofi types "monk" and a space, the address says "monk" without the space, and the space disappears under the finger. So the field has a state of its own, the **draft**. It is the only one on this page.',
          'After a pause of 300 milliseconds, the draft goes into the address. And when the address changes **from outside**, through Back or a link, the draft must follow. How do we know the difference? If the new text in the address is the same as the draft without spaces at its ends, it came from us. If not, it came from outside, and the draft is replaced.',
          'There is one more trap in the waiting time. A search that is still waiting may hold **old filters**. Kofi types, presses Back, and 200 milliseconds later the old filters return. So the search reads the address at the moment when it writes, and not at the moment when the key was pressed.'
        ]
      },
      {
        title: 'show only the answer to this question',
        body: [
          'Each answer is kept together with its **key**, the written address. The page compares it with the key of now. If they are different, the list on the screen is old: it stays, paler, with "Searching" above it. This is calmer than an empty page after each click, and it is honest.',
          'When the key changes, the running request is stopped with an `AbortController`, and an answer that comes anyway is not taken. In our test the slow answer to the first filter arrives last and is not shown.',
          'Three more results need a design. **An error** keeps the old list and offers "Try again". **Nothing found** says so and offers a way out: "Clear all filters", or better, the one filter that is to blame. **A page after the end**, page 9 of 3, comes from old links; it offers the last page.',
          { figure: 'facet' },
          'The numbers beside the filters come with the same answer. The rule sounds odd at first: for the numbers of a group, the choice in **this** group is left out.'
        ]
      },
      {
        title: 'make it work for robots and for ears',
        body: [
          { figure: 'search' },
          'A shop wants "used jazz records" to be found. It does not want a robot to walk through 185,856 lists. So choose a few addresses that are worth it, give them a title and a text of their own, and let the server send their first list as HTML. All others get `noindex`. A canonical line helps for small differences such as the order. It is a hint, not an order. And do not block these pages in `robots.txt` at the same time, because then the robot never sees the `noindex`.',
          'For a screen reader, a filter that changes a list far below is silent. A `role="status"` says "9 records" when the answer is there, and not at each letter. The **focus stays** on the filter, because Kofi may want to press a second one. Only after "Next page" does it go to the heading of the list.',
          'The filters are a real `<form method="get">` with real names. That is more than tidy: before the JavaScript is there, or without it, Enter sends the form, and the browser itself builds the address `?q=monk&genre=jazz`. It is the same format, because we have taken the format from there.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'With a router' },
      'In a real project, the router reads and writes the address. The three functions stay the same. With React Router you call `setSearchParams(…, { replace: true })`, in Next.js `router.push` and `router.replace`, and a server component gets the values as `searchParams`. TanStack Router checks them for you with a schema. Libraries such as nuqs give you one hook for each value. Ask of each one: who checks the values, and who decides between push and replace?',
      { table: { title: 'Push or replace?', head: ['What happens', 'History', 'Page', 'Focus'], rows: [['a filter or another order', 'new step', 'back to 1', 'stays'], ['first pause in the typing', 'new step', 'back to 1', 'stays'], ['typing goes on', 'same step', 'back to 1', 'stays'], ['another page', 'new step', 'the new one', 'heading of the list'], ['a price that is dragged', 'one step when it is let go', 'back to 1', 'stays'], ['an untidy address is repaired', 'same step', 'as it was', 'stays']] } }
    ],
    staffIntro: 'A senior answer adds four things: addresses that live for years, the cost of free combinations, what the numbers can teach the shop, and very long filters.',
    staffPoints: [
      { title: 'Addresses are a promise', body: [
        'A link in a mail from two years ago is still opened. Keep old names in `parse` as a second spelling, write only the new one, and count how often the old one comes. If a value disappears, for example a genre that was split into two, decide what it means now. A list of twenty real old addresses in the tests keeps this promise when somebody new changes the file.'
      ] },
      { title: 'Free combinations cost money', body: [
        'Each combination is a question to the search service, and most of them come once. A cache helps for the first ones: all records, each genre, page 1. For the rest, protect the service: the waiting time in the text field, a limit for the page number, and a time limit after which the list comes **without** the numbers.',
        { callout: { kind: 'staff', paras: ['The numbers beside the filters are often more expensive than the list. Ask whether "more than 100" is enough. Nobody decides differently at 112.'] } }
      ] },
      { title: 'Read the questions', body: [
        'With filters in the address, the statistics of the shop can already tell what people want, without any new code. Which filters are used together? Which searches find nothing? Which filter is never pressed and takes space on a phone? Clean addresses make this possible: with three spellings for one question, the answer is hidden. Look at what people type before you store it, because some type things that you should not keep.'
      ] },
      { title: 'When the address becomes too long', body: [
        'Seven values are fine. A tool for analysts with sixty is not: some programs cut addresses at about 2,000 characters. Then the filters are saved on the server, and the address holds a short name, `?view=k7f2`. It is still something that you can send, but now there is something to store, to protect and to delete. Do it when you need it and not earlier.'
      ] }
    ],
    walks: [
      { label: 'filters.js: read, write, change', lang: 'js',
        code: `// filters.js: the only file that knows what the address may contain
export const GENRES = ['blues', 'folk', 'funk', 'jazz', 'latin', 'soul'];
export const GRADES = ['mint', 'good', 'worn'];
export const SORTS = ['new', 'cheap', 'dear'];          // the first one is the default
export const START = { q: '', genre: [], grade: [], min: null, max: null, sort: 'new', page: 1 };

const whole = (text, low, high) => {                    // '007' and '7' are 7, everything else is nothing
  const number = /^\\d{1,9}$/.test(text ?? '') ? Number(text) : null;
  return number !== null && number >= low && number <= high ? number : null;
};
const known = (all, given) => all.filter(one => given.includes(one));     // known, each once, in our order

export function parse(search) {
  const from = new URLSearchParams(search);
  const prices = ['min', 'max'].map(name => whole(from.get(name), 0, 10_000));
  if (prices[0] !== null && prices[1] !== null) prices.sort((a, b) => a - b);
  return {
    q: (from.get('q') ?? '').trim().replace(/\\s+/g, ' ').slice(0, 80).trim(),
    genre: known(GENRES, from.getAll('genre')),
    grade: known(GRADES, from.getAll('grade')),
    min: prices[0], max: prices[1],
    sort: SORTS.includes(from.get('sort')) ? from.get('sort') : SORTS[0],
    page: whole(from.get('page'), 1, 1000) ?? 1,
  };
}

export function write(filters) {                        // one state, one address
  const to = new URLSearchParams();
  for (const [name, start] of Object.entries(START)) {
    const value = filters[name];
    if (Array.isArray(value)) value.forEach(one => to.append(name, one));
    else if (value !== null && value !== start) to.set(name, value);      // the default is not written
  }
  return to.toString();
}

export const change = (filters, patch) => parse(write({ ...filters, page: 1, ...patch }));`,
        notes: [
          '`START` does two jobs: it holds the defaults, and the order of its names is the order in the address.',
          '`change` writes and reads once, so a wrong value from our own code is cleaned as well.',
          'The default is left out of the address. If the shop changes the default order one day, old links follow the new one. If you do not want this, write it always.'
        ] },
      { label: 'address.js: read and write the address', lang: 'js',
        code: `// address.js: read and write the address (a router gives you the same)
import { useSyncExternalStore } from 'react';

const listeners = new Set();
const tell = () => listeners.forEach(run => run());

export function go(search, how) {
  const url = search ? \`?\${search}\` : location.pathname;
  if (search === location.search.slice(1)) return;                 // no second entry for the same place
  history[how === 'replace' ? 'replaceState' : 'pushState'](null, '', url);
  tell();
}
function subscribe(run) {
  listeners.add(run);
  if (listeners.size === 1) addEventListener('popstate', tell);    // Back and Forward
  return () => { listeners.delete(run); if (!listeners.size) removeEventListener('popstate', tell); };
}
export const useSearch = () => useSyncExternalStore(subscribe, () => location.search, () => '');`,
        notes: [
          '`pushState` and `replaceState` send no event. So `go` tells the listeners itself. `popstate` comes only for Back and Forward.',
          'With a router, you do not need this file. It is here to show that there is no secret behind it.'
        ] },
      { label: 'SearchBox.jsx: the only place with a state of its own', lang: 'jsx',
        code: `// SearchBox.jsx: the only place with a state of its own
import { useEffect, useRef, useState } from 'react';

export function SearchBox({ q, onSearch, wait = 300 }) {
  const [draft, setDraft] = useState(q);
  const [seen, setSeen] = useState(q);
  const timer = useRef(), typing = useRef(false);        // is this still the same piece of typing?

  if (q !== seen) {                                      // the address has changed
    setSeen(q);
    if (q !== draft.trim()) setDraft(q);                 // not by us: Back, or a link
  }
  useEffect(() => () => clearTimeout(timer.current), [q]);     // a waiting search is out of date then

  function search(text, last) {
    clearTimeout(timer.current);
    onSearch(text, typing.current ? 'replace' : 'push'); // the first time a new entry, then the same one
    typing.current = !last;
  }
  function type(event) {
    const text = event.target.value;
    setDraft(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => search(text, false), wait);
  }
  return (
    <label>Artist or title
      <input type="search" name="q" value={draft} onChange={type}
        onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); search(draft, true); } }}
        onBlur={() => { if (draft.trim() !== q) search(draft, true); typing.current = false; }} />
    </label>
  );
}`,
        notes: [
          'The lines with `seen` set the state while drawing. React allows this for a component\'s own state, and draws again at once, so nobody sees the old text.',
          'Some languages are written with a helper that builds a word from several keys. The pause of 300 ms covers most of it. For search at each letter, look at `isComposing`.'
        ] },
      { label: 'useRecords.js: the answer that belongs to this address', lang: 'js',
        code: `// useRecords.js: the answer that belongs to this address, and no other
import { useEffect, useState } from 'react';

export function useRecords(key, load) {
  const [answer, setAnswer] = useState({ key: null, data: null, error: null });
  const [round, setRound] = useState(0);

  useEffect(() => {
    const stop = new AbortController();
    load(key, stop.signal).then(
      data => { if (!stop.signal.aborted) setAnswer({ key, data, error: null }); },
      error => { if (!stop.signal.aborted) setAnswer(old => ({ ...old, key, error })); });    // keep the old list
    return () => stop.abort();
  }, [key, load, round]);

  return { ...answer, waiting: answer.key !== key, again: () => setRound(round + 1) };
}`,
        notes: [
          '`waiting` is not a state. It is a comparison: does the answer belong to the key of now? So it can never be forgotten.',
          'There is no cache: Back asks the server again. TanStack Query, with the same key and `placeholderData: keepPreviousData`, gives you a cache as well.'
        ] },
      { label: 'Records.jsx: everything is read from the address', lang: 'jsx',
        code: `// Records.jsx: everything on the page is read from the address
import { go, useSearch } from './address.js';
import { GENRES, SORTS, START, change, parse, write } from './filters.js';
import { SearchBox } from './SearchBox.jsx';
import { useRecords } from './useRecords.js';

export function Records({ load }) {
  const filters = parse(useSearch());
  const key = write(filters);                            // also when the address was untidy
  const { data, error, waiting, again } = useRecords(key, load);
  const set = (patch, how) => go(write(change(parse(location.search), patch)), how);   // the address of now
  const toggle = one => set({ genre: filters.genre.includes(one) ? filters.genre.filter(x => x !== one) : [...filters.genre, one] });
  const pages = data ? Math.max(1, Math.ceil(data.total / 20)) : 1;

  return (
    <>
      <form method="get" role="search" aria-label="Records" onSubmit={event => event.preventDefault()}>
        <SearchBox q={filters.q} onSearch={(q, how) => set({ q }, how)} />
        <fieldset><legend>Genre</legend>
          {GENRES.map(one => (
            <label key={one}><input type="checkbox" name="genre" value={one} checked={filters.genre.includes(one)} onChange={() => toggle(one)} />
              {one} ({data?.counts[one] ?? 0})</label>
          ))}
        </fieldset>
        <label>Order <select name="sort" value={filters.sort} onChange={event => set({ sort: event.target.value })}>
          {SORTS.map(one => <option key={one}>{one}</option>)}
        </select></label>
      </form>

      <p role="status">{waiting ? 'Searching' : error ? '' : \`\${data.total} records\`}</p>
      {error && !waiting && <p role="alert">The records did not load. <button type="button" onClick={again}>Try again</button></p>}
      {data?.total === 0 && !waiting && <p>Nothing fits. <button type="button" onClick={() => go(write(START), 'push')}>Clear all filters</button></p>}

      <ul aria-busy={waiting} className={waiting ? 'old' : undefined}>
        {data?.items.map(item => <li key={item.id}>{item.title}</li>)}
      </ul>
      {filters.page > pages && !waiting && <a href={\`?\${write({ ...filters, page: pages })}\`}>Go to the last page</a>}
      {filters.page < pages && (
        <a href={\`?\${write({ ...filters, page: filters.page + 1 })}\`} onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;      // a new tab is a new tab
          event.preventDefault(); set({ page: filters.page + 1 });
        }}>Next page</a>
      )}
    </>
  );
}`,
        notes: [
          '`set` reads `location.search` again. The filters from the last drawing may be old when a waiting search arrives.',
          'The pages are links with an address, so a middle click, "copy link" and a new tab work.',
          'Moving the focus to the heading after "Next page" is left out here, to keep the file short.'
        ] },
      { label: 'counts.js: the numbers beside the genres', lang: 'js',
        code: `// counts.js: the numbers beside the filters (on the server)
const fits = {
  genre: (record, list) => !list.length || list.includes(record.genre),
  grade: (record, list) => !list.length || list.includes(record.grade),
  min: (record, low) => low === null || record.price >= low,
  max: (record, high) => high === null || record.price <= high,
  q: (record, q) => record.title.toLowerCase().includes(q.toLowerCase()),
};
export const matching = (records, filters, without) => records.filter(record =>
  Object.entries(fits).every(([name, test]) => name === without || test(record, filters[name])));

// For genre: how many would I see with this one alone, all other groups as they are?
export function counts(records, filters, group) {
  const numbers = {};
  for (const record of matching(records, filters, group)) numbers[record[group]] = (numbers[record[group]] ?? 0) + 1;
  return numbers;
}`,
        notes: [
          '`without` leaves out the rule of the group itself. So beside soul stands how many records soul would bring, even if only jazz is ticked at the moment.',
          'This runs on the server, in a real shop as a query in the database. Here it is 20 lines, so that the test has something to compare with.'
        ] },
      { label: 'filters.test.jsx: strange addresses, Back and races', lang: 'jsx',
        code: `// filters.test.jsx
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, test } from 'vitest';
import { counts, matching } from './counts.js';
import { GENRES, START, change, parse, write } from './filters.js';
import { Records } from './Records.jsx';

describe('the address', () => {
  test('reads what is good and ignores the rest', () => {
    expect(parse('?q=+Nina++Simone+&genre=soul&genre=jazz&genre=soul&genre=polka&min=30&max=5&page=-2&sort=DROP&utm_source=x'))
      .toEqual({ ...START, q: 'Nina Simone', genre: ['jazz', 'soul'], min: 5, max: 30 });
    for (const page of ['0', '-1', '1.5', '1e3', 'NaN', '', ' 7', '99999']) expect(parse(\`page=\${page}\`).page).toBe(1);
    expect(parse('q=%E0%A4%A&genre')).toMatchObject({ genre: [] });       // broken signs do not throw
  });

  test('writes one address for one state', () => {
    expect(write(START)).toBe('');
    expect(write(parse('page=1&sort=new&genre=soul&genre=jazz&q=a%26b'))).toBe('q=a%26b&genre=jazz&genre=soul');
  });

  test('there and back again, for 20,000 strange addresses', () => {
    const bits = ['q=', 'genre=', 'grade=', 'min=', 'max=', 'sort=', 'page=', 'jazz', 'soul', 'mint', 'cheap', '7', '0', '-', '%', '+', ' ', '&', '=', '#', 'é', '%20', '12345'];
    for (let i = 0; i < 20_000; i++) {
      const strange = Array.from({ length: 12 }, () => bits[Math.floor(Math.random() * bits.length)]).join(Math.random() < 0.5 ? '&' : '');
      const filters = parse(strange);
      expect(parse(write(filters))).toEqual(filters);
      expect(write(parse(write(filters)))).toBe(write(filters));
    }
  });

  test('a new filter goes to page 1, a new page keeps the filters', () => {
    const now = parse('genre=jazz&page=8');
    expect(write(change(now, { sort: 'cheap' }))).toBe('genre=jazz&sort=cheap');
    expect(write(change(now, { page: 9 }))).toBe('genre=jazz&page=9');
  });
});

describe('the page', () => {
  let calls;
  const load = (key, signal) => new Promise((yes, no) => calls.push({ key, signal, yes, no }));
  const answer = (i, title, total = 60) => act(async () => calls[i].yes({ total, items: [{ id: title, title }], counts: {} }));
  const back = () => act(async () => { const gone = new Promise(done => addEventListener('popstate', done, { once: true })); history.back(); await gone; });
  const pause = ms => act(() => new Promise(done => setTimeout(done, ms)));
  const list = () => screen.queryAllByRole('listitem').map(item => item.textContent);
  beforeEach(() => { calls = []; history.pushState(null, '', '/records?genre=jazz'); });

  test('Back and Forward change the boxes and the list', async () => {
    render(<Records load={load} />);
    await answer(0, 'Blue Train');
    await userEvent.click(screen.getByRole('checkbox', { name: /soul/ }));
    expect(location.search).toBe('?genre=jazz&genre=soul');
    await back();
    expect(screen.getByRole('checkbox', { name: /soul/ }).checked).toBe(false);
    expect(calls.map(call => call.key)).toEqual(['genre=jazz', 'genre=jazz&genre=soul', 'genre=jazz']);
  });

  test('the slow answer to an old question is not shown', async () => {
    render(<Records load={load} />);
    await answer(0, 'Blue Train');
    await userEvent.click(screen.getByRole('checkbox', { name: /soul/ }));
    await userEvent.click(screen.getByRole('checkbox', { name: /funk/ }));
    expect(calls[1].signal.aborted).toBe(true);
    await answer(2, 'Maggot Brain');
    await answer(1, 'Old answer');
    expect(list()).toEqual(['Maggot Brain']);
  });

  test('typing makes one entry: Back goes to the time before the search', async () => {
    render(<Records load={load} />);
    const box = screen.getByRole('searchbox'), before = history.length;
    for (const text of ['mo', 'monk', 'monk live']) { fireEvent.change(box, { target: { value: text } }); await pause(320); }
    expect(location.search).toBe('?q=monk+live&genre=jazz');
    expect(history.length).toBe(before + 1);
    expect(calls.map(call => call.key)).toEqual(['genre=jazz', 'q=mo&genre=jazz', 'q=monk&genre=jazz', 'q=monk+live&genre=jazz']);
    await back();
    expect([location.search, box.value]).toEqual(['?genre=jazz', '']);
  });

  test('a search that is still waiting does not bring back an old filter', async () => {
    render(<Records load={load} />);
    await userEvent.click(screen.getByRole('checkbox', { name: /soul/ }));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'monk' } });
    await back(); await pause(320);
    expect(location.search).toBe('?q=monk&genre=jazz');
  });

  test('a space at the end is not taken away while typing', async () => {
    render(<Records load={load} />);
    const box = screen.getByRole('searchbox');
    fireEvent.change(box, { target: { value: 'monk ' } }); await pause(320);
    expect([box.value, location.search]).toEqual(['monk ', '?q=monk&genre=jazz']);
  });

  test('an error keeps the old list and can be tried again', async () => {
    render(<Records load={load} />);
    await answer(0, 'Blue Train');
    await userEvent.selectOptions(screen.getByRole('combobox'), 'cheap');
    await act(async () => calls[1].no(new Error('no')));
    expect(list()).toEqual(['Blue Train']);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await answer(2, 'Kind of Blue');
    expect([list(), screen.queryByRole('alert')]).toEqual([['Kind of Blue'], null]);
  });

  test('a page that does not exist offers the last one, and links are real', async () => {
    history.replaceState(null, '', '/records?genre=jazz&page=9');
    render(<Records load={load} />);
    await act(async () => calls[0].yes({ total: 45, items: [], counts: {} }));
    expect(screen.getByRole('link', { name: 'Go to the last page' }).getAttribute('href')).toBe('?genre=jazz&page=3');
  });
});

test('the number beside a genre is what you see if you choose it alone', () => {
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const records = Array.from({ length: 300 }, (_, id) => ({ id, title: pick(['Blue Train', 'Live', 'Roots']), genre: pick(GENRES), grade: pick(['mint', 'good', 'worn']), price: Math.floor(Math.random() * 60) }));
  for (const search of ['', 'genre=jazz', 'genre=jazz&genre=soul&grade=mint', 'q=live&max=20&genre=folk']) {
    const filters = parse(search), numbers = counts(records, filters, 'genre');
    for (const one of GENRES) expect(numbers[one] ?? 0).toBe(matching(records, { ...filters, genre: [one] }).length);
  }
});`,
        notes: [
          'These 12 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0. jsdom has a real history, so Back is really tested.',
          'The last test compares each number beside a genre with the length of the list that you would get. The file `counts.js` stands just above. It is the figure "Which records does soul (31) count?" as code.'
        ] }
    ],
    demos: [
      {
        title: 'The address decides',
        intro: 'Use the filters, or write into the address yourself, also nonsense. The history below shows each step. (The real address of this page is not touched.)',
        markup: `<div class="demo-controls"><label>Text <input type="search" class="uf-q" maxlength="40"></label><label>Genre <span class="uf-genres"></span></label><label>Up to, euros <select class="uf-max"><option value="">any price</option><option>10</option><option>20</option><option>40</option></select></label><button type="button" class="uf-back">Back</button></div>
          <div class="demo-stage"><label class="uf-line">Address <input type="text" class="uf-url" spellcheck="false" autocomplete="off"></label><p class="uf-clean"></p><ul class="uf-list"></ul><h4>History</h4><ol class="uf-hist"></ol></div><p class="demo-readout uf-read" aria-live="polite"></p>`,
        css: '.uf-genres{display:flex;flex-wrap:wrap;gap:6px}.uf-genres [aria-pressed="true"]{background:#4f46e5;color:#fff;border-color:#4f46e5}.uf-line{display:grid;gap:4px}.uf-url{font-family:ui-monospace,monospace;width:100%;box-sizing:border-box}.uf-clean{font-family:ui-monospace,monospace;font-size:.9em;overflow-wrap:anywhere}.uf-list{min-height:120px;margin:0;padding-inline-start:20px}.uf-hist{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0;padding:0;font-family:ui-monospace,monospace;font-size:.85em}.uf-hist li{border:1px solid #64748b;border-radius:8px;padding:4px 8px}.uf-hist [aria-current]{border-color:#fbbf24;border-width:2px}',
        js(root, G) {
          const $ = s => root.querySelector(s), genres = ['folk', 'funk', 'jazz', 'soul'], records = [['Monk Live in Town', 'jazz', 18], ['Blue Harbour', 'jazz', 9], ['Late Night Trio', 'jazz', 35], ['Monk and Strings', 'jazz', 24], ['Sunday Soul', 'soul', 8], ['Heart on the Line', 'soul', 15], ['Deep Pocket', 'funk', 12], ['Low Rider Nights', 'funk', 38], ['The Mill Song', 'folk', 7], ['Live at the Barn', 'folk', 19]];
          let steps = [''], typing = false, timer = 0;
          const parse = s => { const p = new URLSearchParams(s), m = /^\d{1,4}$/.test(p.get('max') || '') ? +p.get('max') : null; return { q: (p.get('q') || '').trim().slice(0, 40), genre: genres.filter(g => p.getAll('genre').includes(g)), max: m }; };
          const write = f => { const p = new URLSearchParams(); if (f.q) p.set('q', f.q); f.genre.forEach(g => p.append('genre', g)); if (f.max !== null) p.set('max', f.max); return p.toString(); };
          const now = () => parse(steps[steps.length - 1]);
          function go(s, how) { if (s !== steps[steps.length - 1]) { if (how === 'replace') steps[steps.length - 1] = s; else steps.push(s); } if (steps.length > 12) steps.shift(); draw(how === 'replace' ? 'The same step has changed.' : 'A new step.'); }
          function draw(say, keep) {
            const f = now(), clean = write(f), fit = (r, g) => r[0].toLowerCase().includes(f.q.toLowerCase()) && (f.max === null || r[2] <= f.max) && (g ? r[1] === g : !f.genre.length || f.genre.includes(r[1])), found = records.filter(r => fit(r));
            if (!$('.uf-genres').children.length) G.put($('.uf-genres'), genres.map(g => G.el('button', { type: 'button', onclick: () => { const h = now(); typing = false; go(write({ ...h, genre: h.genre.includes(g) ? h.genre.filter(x => x !== g) : [...h.genre, g] })); } })));
            [...$('.uf-genres').children].forEach((b, i) => { b.textContent = genres[i] + ' (' + records.filter(r => fit(r, genres[i])).length + ')'; b.setAttribute('aria-pressed', f.genre.includes(genres[i])); });
            if ($('.uf-q').value.trim() !== f.q) $('.uf-q').value = f.q;
            $('.uf-max').value = ['10', '20', '40'].includes(String(f.max)) ? f.max : ''; if (!keep) $('.uf-url').value = '?' + clean;
            G.put($('.uf-clean'), 'read as: ' + JSON.stringify(f)); G.put($('.uf-list'), found.length ? found.map(r => G.el('li', {}, r[0] + ', ' + r[1] + ', ' + r[2] + ' euros')) : [G.el('li', {}, 'Nothing fits.')]);
            G.put($('.uf-hist'), steps.map((s, i) => G.el('li', i === steps.length - 1 ? { 'aria-current': 'step' } : {}, s ? '?' + s : 'all'))); $('.uf-back').disabled = steps.length < 2;
            G.put($('.uf-read'), say + ' ' + found.length + (found.length === 1 ? ' record.' : ' records.'));
          }
          $('.uf-q').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { go(write({ ...now(), q: $('.uf-q').value.trim() }), typing ? 'replace' : 'push'); typing = true; }, 300); });
          $('.uf-q').addEventListener('blur', () => { typing = false; });
          $('.uf-max').addEventListener('change', () => { typing = false; go(write({ ...now(), max: $('.uf-max').value ? +$('.uf-max').value : null })); });
          $('.uf-url').addEventListener('input', () => { typing = false; const s = write(parse($('.uf-url').value)); steps[steps.length - 1] = s; draw('Read from your address.', true); }); $('.uf-url').addEventListener('blur', () => draw('Written again, clean.'));
          $('.uf-back').addEventListener('click', () => { clearTimeout(timer); typing = false; steps.pop(); draw('One step back.'); });
          draw('All records.');
        },
        read: 'Write `?genre=soul&genre=jazz&genre=polka&max=2x` into the address and leave the field: it comes back clean. Then choose jazz, type "monk", wait, type " live", wait, and press Back once.'
      },
      {
        title: 'Two filters, one slow answer',
        intro: 'Press "jazz" and then "soul" quickly. The answer for jazz needs 1.5 seconds, the one for soul 0.5.',
        markup: `<div class="demo-controls"><button type="button" class="ur-jazz">jazz</button><button type="button" class="ur-soul">soul</button><label class="ur-check"><input type="checkbox" class="ur-key" checked> an answer is shown only if its key is right</label></div>
          <div class="demo-stage"><p><b>Address:</b> <code class="ur-url">?</code></p><div class="ur-list"></div></div><p class="demo-readout ur-read" aria-live="polite"></p>`,
        css: '.ur-check{flex-direction:row!important;align-items:center;gap:6px!important}.ur-list{border:1px solid #64748b;border-radius:10px;padding:14px;font-weight:600}.ur-old{opacity:.55}.ur-wrong{border:2px solid #f87171}:root[data-theme="light"] .ur-wrong{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s); let key = '', shown = '', text = 'All records';
          function draw(say) { G.put($('.ur-url'), '?' + (key && 'genre=' + key)); G.put($('.ur-list'), text); const old = shown !== key; $('.ur-list').classList.toggle('ur-old', old && $('.ur-key').checked); $('.ur-list').classList.toggle('ur-wrong', old && !$('.ur-key').checked && say.startsWith('Wrong')); G.put($('.ur-read'), say); }
          function ask(name, ms) { key = name; draw('Searching ' + name + '. The old list stays.'); setTimeout(() => { if ($('.ur-key').checked && name !== key) return draw('The answer for ' + name + ' came late. Its key is wrong, so it was not taken.'); shown = name; text = 'Records in ' + name; draw(name === key ? 'The answer for ' + name + ' is there.' : 'Wrong: the address says ' + key + ', the list shows ' + name + '.'); }, ms); }
          $('.ur-jazz').addEventListener('click', () => ask('jazz', 1500)); $('.ur-soul').addEventListener('click', () => ask('soul', 500));
          draw('Press jazz, then soul.');
        },
        read: 'Take away the tick and do it again. After one and a half seconds the address says soul, and the list shows jazz. Nothing looks broken, and that is what makes this mistake so bad.'
      }
    ],
    mistakes: [
      { wrong: 'I keep the filters in `useState` and write them into the URL in an effect.', right: 'Then there are two truths. Read the filters from the address when you draw.' },
      { wrong: 'While typing I always use `replaceState`.', right: 'Then the place before the search is lost. The first pause makes a step, the rest changes it.' },
      { wrong: 'An invalid value shows an error page.', right: 'Take what is good and use defaults for the rest. An old link should still help.' },
      { wrong: '`Number(params.get("max"))` is enough.', right: 'Without `max` this is 0, and the page shows no records. Check for digits first.' },
      { wrong: 'The page number stays when a filter changes.', right: 'Page 8 may not exist any more. A new filter starts at page 1.' },
      { wrong: 'The text field shows the text from the address.', right: 'It would swallow spaces and fight with fast typing. It has a draft, and follows only changes from outside.' },
      { wrong: 'All filter pages get a canonical line to `/records`, and search engines obey.', right: 'It is a hint for pages that are nearly the same. For the rest, use `noindex`, and choose a few pages that are worth finding.' }
    ],
    say: [
      'What a friend should see when I send the link goes into the address: text, filters, order, page. The address is the state, not a copy of it.',
      '`parse` reads it like a letter from a stranger and always gives clean filters. `write` makes one address for one choice, without the defaults, and this is also the key for the request. A new filter goes to page 1.',
      'Back undoes one decision. A filter makes a step. In the text field, the first pause makes a step and further typing changes it, so one Back returns to the list before the search. The field has a draft of its own.',
      'An answer is shown as current only if its key is the key of now, and old requests are stopped. The old list stays while we wait. A status tells the number, the form works without JavaScript, and only a few pages are made for search engines.'
    ],
    follow: [
      ['How would you build a price slider?', 'While it is dragged, the value is a draft, like the text. The number beside it moves at once, and the address changes when it is let go, with one new step. I would put two number fields beside it, because a slider is hard to set exactly with a shaking hand or a keyboard. The fields and the slider write the same two values.'],
      ['On the phone, the filters are in a panel with an "Apply" button. What changes?', 'The panel has a draft of all filters. Nothing goes into the address until "Apply", and then it is one step. The button can say how many records there will be, "Show 31 records". Closing the panel without "Apply" throws the draft away. The functions `parse`, `write` and `change` do not change at all.'],
      ['Somebody opens a record and comes back. How do you keep the place in the list?', 'The address gives the right list, but not the height. If the list is in a cache under its key, it can be drawn at once, and then the browser can restore the scroll position. If it has to load first, the page is too short at that moment. So the cache is what makes Back feel right. I would test exactly this journey.'],
      ['Where do you check the values with TypeScript?', '`parse` has the type `(search: string) => Filters`, and `Filters` has unions such as `"new" | "cheap" | "dear"`. Types alone check nothing at run time, so the checks stay. A schema library can make both from one description, with a default for each field when the value is wrong. I would look at whether it repairs or refuses, because here I want to repair.'],
      ['The shop wants to open in two languages. What happens to `genre=soul`?', 'The values in the address are names for the machine and stay the same in all languages. The words on the page are translated. The language itself goes into the path, `/de/records?genre=soul`, so that search engines and people have an address for each. A shared link then opens in the language of the sender, with a visible way to change it.']
    ],
    quiz: [
      ['The address says `?genre=polka&page=0`. What do the filters look like?', 'No genre, page 1, everything else at its default. Nothing is an error.'],
      ['`?genre=soul&genre=jazz` and `?genre=jazz&genre=soul&page=1`: how many keys?', 'One. Both are read and written as `genre=jazz&genre=soul`.'],
      ['Somebody is on page 5 and changes the order. Which page comes?', 'Page 1. The records on page 5 of the old order mean nothing in the new one.'],
      ['Kofi types "monk", waits, types " live", waits. How many new steps are in the history?', 'One. The first pause makes it, the second one changes it.'],
      ['Which event do you get after `pushState`?', 'None. `popstate` comes only after Back and Forward, so your own code has to tell the page.'],
      ['Genre jazz is chosen. Which filters count for the number beside "soul"?', 'All except the genre: text, grade and price.'],
      ['The list on the screen has the key `genre=jazz`, and the address says `genre=soul`. What does the page show?', 'The old list, paler, with "Searching", until the answer with the right key is there.']
    ],
    takeaways: [
      'If a friend should see it, it belongs into the address.',
      'The address is the state. No copy, no two effects.',
      'Read it like a letter from a stranger, and repair it.',
      'One choice, one address, one key. Defaults are left out.',
      'Back undoes one decision. One search is one step.',
      'Only the text field has a draft, and it follows changes from outside.',
      'An answer without the right key is an old answer.',
      'A real form, a spoken number, and a few pages for search engines.'
    ],
    related: ['pagination-ellipsis', 'fix-fetch-race', 'debounce', 'custom-hooks-debounce-fetch', 'inp-5000-filter-optimization'],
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
      good: [
        'The address IS the state: `parse` (never throws, repairs, known values only) and `write` (fixed order, no defaults) give one address and one key per choice; a new filter goes to page 1.',
        'Back undoes one decision: filter = push; typing = first pause push, then replace; the text field has a draft. Answers count only with the current key, old list stays paler, status says the number, few pages indexable.'
      ],
      code: { lang: 'js', tags: ['routing', 'state', 'accessibility'], src: "const GENRES = ['blues', 'folk', 'jazz', 'soul'];\nconst START = { q: '', genre: [], max: null, page: 1 };\nconst whole = text => (/^\\d{1,6}$/.test(text ?? '') ? Number(text) : null);\n\nfunction parse(search) {                     // never throws, always complete\n  const from = new URLSearchParams(search);\n  return {\n    q: (from.get('q') ?? '').trim().slice(0, 80).trim(),\n    genre: GENRES.filter(one => from.getAll('genre').includes(one)),   // known, once, our order\n    max: whole(from.get('max')),\n    page: whole(from.get('page')) || 1,\n  };\n}\nfunction write(filters) {                    // one choice, one address, no defaults\n  const to = new URLSearchParams();\n  for (const [name, start] of Object.entries(START)) {\n    const value = filters[name];\n    if (Array.isArray(value)) value.forEach(one => to.append(name, one));\n    else if (value !== null && value !== start) to.set(name, value);\n  }\n  return to.toString();\n}\nconst change = (filters, patch) => parse(write({ ...filters, page: 1, ...patch }));" }
    }
  });
})();
