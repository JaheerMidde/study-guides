(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-travel-booking', {
    schema: 3,
    id: 'design-travel-booking',
    track: 'method',
    order: 12,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Design a travel booking site: search, compare, book',
    concepts: ['system design', 'search', 'url state', 'forms', 'caching'],
    goal: 'After this guide you can design the way from a search form through a list of results to a paid booking, with prices that change on the way.',
    ask: ['What belongs into the **URL**, and what does not?', 'How do you show results that arrive **bit by bit** from many providers?', 'How do you **filter** 800 results without waiting?', 'What if the price changes **during the booking**?'],
    plain: 'Somebody looks for a room in Goa for four nights. They enter dates, compare thirty hotels, open five of them in new tabs, sleep on it and book the next day. In between, prices and free rooms change. How do you design a site for this?',
    start: {
      know: 'You know the plan for a design interview, filters in the URL, and forms in several steps.',
      need: 'The difficulty is **time**: a search is a snapshot. The design must say at each point how old the snapshot is, and at which moment a price becomes binding.'
    },
    words: [
      ['Search criteria', 'What must be known before the search: place, dates, guests.'], ['Filter', 'What narrows down results that are already there: price, stars, breakfast.'], ['Facet', 'A filter with the number of matches beside each value: "Breakfast (124)".'], ['Partial results', 'Results that are shown although other providers have not answered yet.'], ['Hold', 'A reservation for a few minutes, during which the price and the room are fixed.'], ['Combobox', 'A text field with a list of suggestions.'], ['Calendar date', 'A day without a time and without a time zone, such as 2027-01-14.'], ['Deep link', 'An address that leads directly to a certain view.']
    ],
    big: [
      { figure: 'way' },
      { table: { title: 'How binding is a price?', head: ['Step', 'Age allowed', 'Words on the page'], rows: [['list', 'some minutes', '"from ₹4,200 per night"'], ['hotel page', 'about a minute', '"₹4,200 per night, ₹16,800 in total"'], ['booking', 'hold for 10 minutes', '"fixed for 9:41"'], ['paid', 'binding', 'confirmation with a number']] } }
    ],
    lesson: [
      { title: 'Ask, and set the limits', body: [
        { ordered: ['What is booked? **Hotels.** Flights would have other rules, for example several legs.', 'Where do the results come from? **From our own data and ten providers.** They answer within 0.3 to 8 seconds.', 'Must search engines find pages? **Yes: places and hotels. No: a search with dates.**', 'Not part of it: **reviews, cancellation, app.**'] },
        { think: { q: 'Which pages would you render on the server, and which not?', a: '"Hotels in Goa" and the page of a hotel are the same for everybody and important for search engines: generate them in advance. A list with dates and filters exists in millions of combinations. The frame comes from the server, and the results are loaded. This page gets `noindex`.' } }
      ] },
      { title: 'The search form', body: [
        { word: ['Combobox', 'The place is a combobox: from two letters on, debounced by 200 milliseconds, old answers are cancelled. The chosen place is an id and not the text, because there are several "Springfield".'] },
        { word: ['Calendar date', 'Arrival on 14 January means the 14th **at the hotel**. Keep it as the text "2027-01-14". A `Date` object is a moment in time and would become the 13th in another time zone.'] },
        { play: { id: 'nights', title: 'Try it: count the nights', task: 'Try the change of the month and 28 February. Then check a departure before the arrival.', js: 'console.log(new Date(\'2027-01-14\').toISOString());                   // this is a moment, midnight UTC\nfunction nights(from, to) {\n  const day = text => { const [y, m, d] = text.split(\'-\').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };\n  return day(to) - day(from);\n}\nconsole.log(nights(\'2027-01-14\', \'2027-01-18\'));\nconsole.log(nights(\'2027-02-27\', \'2027-03-01\'));\nconsole.log(nights(\'2027-01-18\', \'2027-01-14\'));' } },
        { think: { q: 'Why does the calculation go through `Date.UTC` and not through local dates?', a: 'In zones with summer time, one day of the year has 23 hours and one has 25. The difference between two local midnights divided by 24 hours is then 0.958 or 1.042. In UTC, each day has exactly 24 hours, so the division is always whole.' } }
      ] },
      { title: 'State: what stands where', body: [
        { word: ['Search criteria', 'They stand in the URL. A change starts a new search on the server.'] },
        { word: ['Filter', 'Also in the URL, but a change only calculates in the browser.'] },
        { word: ['Deep link', '`/hotels/goa?from=2027-01-14&to=2027-01-18&guests=2&max=6000&sort=price` can be sent to a friend, and opens in a second tab.'] },
        { lines: { title: 'Which place for which state?', lang: 'text', rows: [
          ['URL', 'place, dates, guests, filters, sorting, position of the map'],
          ['cache of requests', 'results per search, for 5 minutes; hotel pages; suggestions'],
          ['component', 'open menus, text while typing, hovered hotel'],
          ['server', 'booking, hold, payment'],
          ['device', 'the last five searches, marked hotels without an account']
        ] } },
        { think: { q: 'The browser gets an address with a date that is already over. What does the page do?', a: 'Never trust a URL: check it like a form. A date in the past, 40 guests, or an unknown sorting is replaced by a sensible value, and the page says so: "Your dates are over. Please choose new ones." A white page after opening an old link would be the worst answer.' } }
      ] },
      { title: 'Deep dive: results that trickle in', body: [
        { word: ['Partial results', 'The fastest provider answers after 0.3 seconds, the slowest after 8. Waiting for all is out of the question.'] },
        { stepper: 'trickle' },
        'The server asks all providers at once and passes on each answer, as a stream or on repeated questions. The same hotel comes from several providers. It must appear once, with the cheapest offer.',
        { play: { id: 'merge', title: 'Try it: merge without duplicates', task: 'A third answer brings the hotel `sea` for 3900. What changes, and what must not change?', js: 'const hotels = new Map();\nfunction merge(answer) {\n  for (const offer of answer) {\n    const known = hotels.get(offer.hotel);\n    if (!known || offer.price < known.price) hotels.set(offer.hotel, offer);\n  }\n}\nmerge([{ hotel: \'sea\', price: 4200, by: \'A\' }, { hotel: \'palm\', price: 3100, by: \'A\' }]);\nmerge([{ hotel: \'sea\', price: 4000, by: \'B\' }, { hotel: \'palm\', price: 3300, by: \'B\' }]);\nfor (const o of hotels.values()) console.log(o.hotel, o.price, o.by);' } },
        'And the order? If new results pushed themselves into the list while somebody is reading, they would click on the wrong hotel.',
        { think: { q: 'How do you handle better results that arrive late?', a: 'As long as nobody has scrolled or clicked, sort them in directly. After that, keep the order, and show a line at the top: "14 more hotels, 3 of them cheaper". A click sorts them in. The same idea works for each list that changes while somebody is using it.' } }
      ] },
      { title: 'Filter and sort', body: [
        { word: ['Facet', 'The number beside a value counts as if this filter were the only one still to be chosen. So nobody clicks on something that leads to zero hotels.'] },
        { play: { id: 'facet', title: 'Try it: filters with numbers', task: 'Tick "breakfast". Which numbers change, and why not the one for breakfast itself?', js: 'const hotels = [\n  { name: \'Sea\', price: 4000, has: [\'breakfast\', \'pool\'] },\n  { name: \'Palm\', price: 3100, has: [\'pool\'] },\n  { name: \'City\', price: 5200, has: [\'breakfast\'] }\n];\nconst filter = { max: 5000, has: [\'pool\'] };\nconst fits = (h, f) => h.price <= f.max && f.has.every(x => h.has.includes(x));\nconsole.log(hotels.filter(h => fits(h, filter)).map(h => h.name));\nfor (const x of [\'breakfast\', \'pool\']) {\n  const others = { ...filter, has: [...new Set([...filter.has, x])] };\n  console.log(x, hotels.filter(h => fits(h, others)).length);\n}' } },
        '800 hotels with about 300 bytes each are 240 kilobytes, compressed perhaps 40. So all are loaded once, and filtering runs in the browser in a few milliseconds. With 50,000 results, the server would have to filter.',
        { think: { q: 'Which technique keeps the slider for the price smooth?', a: 'The slider gets its value at once, and the list follows with `useDeferredValue`: React may interrupt the calculation of the list if the slider moves on. Write into the URL only when the slider is released, with `replaceState`, so that the back button does not stop at every rupee.' } }
      ] },
      { title: 'The booking', body: [
        { word: ['Hold', 'When somebody presses "Book", the server fixes room and price for 10 minutes. The answer contains the end as a point in time.'] },
        { ordered: ['**Check the offer again.** If the price has changed, show old and new, and ask.', '**Guests, contact, payment** as steps, each with an address of its own and stored on the server.', '**Pay** with an idempotency key and only once.', '**The answer is uncertain?** Ask for the state of the booking, and never simply book again.', '**Confirmation** has its own address, survives a reload, and also comes by mail.'] },
        'Say clearly what applies: total price with all taxes, until when cancelling is free, and in which time zone. Invented pressure such as "17 people are looking at this room" costs trust and is forbidden in many countries.',
        { think: { q: 'The ten minutes end while somebody is typing the card number. What happens?', a: 'Warn at two minutes. At the end, ask in the background for a new hold. If it succeeds at the same price, nobody notices anything. If not, say what is different and keep everything that was typed. Never throw somebody back to the beginning.' } }
      ] }
    ],
    deeper: [
      { title: 'List and map together', body: [
        'Both show the same filtered results, so the state stands above both: hovered hotel, chosen hotel, section of the map. If the map is moved, "Search in this area" starts a new search with a rectangle in the URL. Group markers from about 100 on, or the map becomes slow.'
      ] },
      { title: 'Caching a search', body: [
        'Thousands search for "Goa, next weekend, 2 guests". A cache on the server with this combination as the key answers them for five minutes without asking the providers. Put the parameters into a fixed order before making the key, or the same search has several keys.'
      ] },
      { title: 'Currency and language', body: [
        'The price on the list is converted, the payment is made in the currency of the hotel. Show both before paying. Language and currency are separate choices: somebody can read English and pay in rupees. `Intl.NumberFormat` and `Intl.DateTimeFormat` format both.'
      ] },
      { title: 'Several tabs', body: [
        'People open five hotels in tabs. So opening must work with a real link, and each tab must know dates and guests from its URL. If they lived only in a global store or in `localStorage`, a new search in one tab would change the others.'
      ] }
    ],
    walk: [
      'One hook reads the URL, checks it and writes it. It is the only place that knows how a search looks as an address:',
      { code: { label: 'search-url.js', lang: 'js', src: 'const isDay = text => /^\\d{4}-\\d{2}-\\d{2}$/.test(text ?? \'\') && !Number.isNaN(Date.parse(text));\nconst clamp = (n, low, high, other) => Number.isInteger(n) && n >= low && n <= high ? n : other;\n\nexport function parseSearch(query, today) {\n  const p = new URLSearchParams(query);\n  let from = p.get(\'from\'), to = p.get(\'to\');\n  if (!isDay(from) || from < today) from = null;         // texts in this form sort like dates\n  if (!isDay(to) || !from || to <= from) to = null;\n  return {\n    from, to,\n    guests: clamp(Number(p.get(\'guests\')), 1, 8, 2),\n    max: clamp(Number(p.get(\'max\') || NaN), 0, 1000000, null),\n    has: p.getAll(\'has\').filter(x => [\'breakfast\', \'pool\', \'wifi\'].includes(x)),\n    sort: [\'best\', \'price\', \'stars\'].includes(p.get(\'sort\')) ? p.get(\'sort\') : \'best\'\n  };\n}\n\nexport function toQuery(s) {\n  const p = new URLSearchParams();\n  if (s.from) p.set(\'from\', s.from);\n  if (s.to) p.set(\'to\', s.to);\n  if (s.guests !== 2) p.set(\'guests\', s.guests);         // leave out what is normal\n  if (s.max !== null) p.set(\'max\', s.max);\n  for (const x of [...s.has].sort()) p.append(\'has\', x); // fixed order, one address per search\n  if (s.sort !== \'best\') p.set(\'sort\', s.sort);\n  return p.toString();\n}', notes: ['**`from < today`** works with texts, because year, month and day stand from large to small.', '**Everything unknown is replaced**, not passed on.', '**A pure function in both directions** is easy to test: `parseSearch(toQuery(s))` must give `s` again.'] } },
      { play: { id: 'url', title: 'Try it: a strange address', task: 'Change the query. Can you make the function return something impossible?', js: 'const isDay = text => /^\\d{4}-\\d{2}-\\d{2}$/.test(text ?? \'\') && !Number.isNaN(Date.parse(text));\nconst clamp = (n, low, high, other) => Number.isInteger(n) && n >= low && n <= high ? n : other;\nfunction parse(query, today) {\n  const p = new URLSearchParams(query);\n  let from = p.get(\'from\'), to = p.get(\'to\');\n  if (!isDay(from) || from < today) from = null;\n  if (!isDay(to) || !from || to <= from) to = null;\n  return { from, to, guests: clamp(Number(p.get(\'guests\')), 1, 8, 2) };\n}\nconsole.log(parse(\'from=2027-01-14&to=2027-01-18&guests=3\', \'2026-12-29\'));\nconsole.log(parse(\'from=2020-01-14&to=hello&guests=400\', \'2026-12-29\'));' } }
    ],
    mistakes: [
      { wrong: 'Dates as `Date` objects with a time zone.', right: 'Calendar days as texts, "2027-01-14".' },
      { wrong: 'Waiting until all providers have answered.', right: 'Show partial results and say that more are coming.' },
      { wrong: 'New results move the list while somebody reads.', right: 'Collect them behind a line that can be clicked.' },
      { wrong: 'A new request for every tick of a filter.', right: 'Load once, filter in the browser.' },
      { wrong: 'Silently booking at a changed price.', right: 'Show old and new, and ask.' }
    ],
    say: [
      'I separate search criteria from filters. Criteria trigger a server search. Filters run in the browser on the loaded results. Both live in the URL, so links, tabs and the back button work.',
      'Providers answer at different speeds, so I stream partial results, dedupe by hotel and keep the cheapest offer. Once the user interacts, the order stays stable and new results wait behind a banner.',
      'A price is a snapshot until booking. Then the server creates a hold with an expiry, checks the offer again, and tells the user about any change.',
      'Stay dates are calendar dates without a time zone. The payment uses an idempotency key, and an unclear result leads to a status check, never to a second booking.'
    ],
    follow: [
      ['How would you do this for flights?', 'The offer becomes a list of legs with times in two zones, and there are far more combinations. The hold is shorter, and names must match the passport. The structure stays: criteria, partial results, filters, hold, payment.'],
      ['How do you make the first results appear sooner?', 'I send the frame and the criteria from the server at once, start the search there while the HTML is on its way, and show our own cached hotels first, with "checking the price" until the provider has answered.'],
      ['How do you test the filters?', 'As pure functions with a fixed list of hotels, including the numbers beside each value. In addition, a property: no combination that the page offers may lead to zero results.'],
      ['What would you measure?', 'Time to the first and to the last result, the share of searches with a click, how often a price changes between list and booking, and where people leave the form.']
    ],
    quiz: [
      ['Where do the filters stand?', 'In the URL, and they are applied in the browser.'],
      ['Why no `Date` object for the arrival?', 'It is a moment and can become another day in another time zone.'],
      ['What happens with the same hotel from two providers?', 'It appears once, with the cheaper offer.'],
      ['What is a hold?', 'Room and price are fixed for some minutes.'],
      ['When may late results be sorted in directly?', 'As long as nobody has scrolled or clicked.'],
      ['When does one filter on the server?', 'When there are too many results to load them all.']
    ],
    takeaways: [
      'A search is a snapshot. Say how old it is.',
      'Criteria ask the server, filters calculate.',
      'Show early, keep the order still.',
      'Calendar days are texts.',
      'Hold, check, pay once.'
    ],
    figures: [
      { id: 'way', viewBox: '0 0 360 130', title: 'Four steps, and the price gets firmer', desc: 'Search, results, hotel, booking. The price goes from rough to binding.', caption: 'The further to the right, the fewer people and the more exact the price.',
        svg: `${['search', 'results', 'hotel', 'booking'].map((s, i) => B(4 + i * 90, 30, 78, 48, ['f-blue', 'f-yellow', 'f-yellow', 'f-green'][i], s) + (i < 3 ? A(`M${84 + i * 90} 54 H${91 + i * 90}`) : '')).join('')}${['', 'minutes old', 'checked', 'fixed 10 min'].map((s, i) => T(43 + i * 90, 102, s, 'd-dim d-small d-mid')).join('')}` }
    ],
    steppers: [
      { id: 'trickle', viewBox: '0 0 360 170', title: 'Ten providers answer', desc: 'First two hotels after 0.3 s, then four after 1 s, then a banner for late ones.',
        svg: frames([[1, 'After 0.3 seconds: our own data. The first hotels can be read at once, and a line says "searching for more".'], [2, 'After 1 second: three providers. Nobody has scrolled yet, so the list is sorted anew.'], [3, 'After 3 seconds the person scrolls. The order is now fixed.'], [4, 'After 5 seconds more hotels arrive. They wait behind a line at the top and move nothing.']].map(([n, t]) => [t, `${n === 4 ? B(20, 6, 320, 26, 'f-yellow', '14 more, 3 cheaper') : B(20, 6, 320, 26, 'f-grey', n === 3 ? 'searching…' : 'searching for more…')}${['Palm 3,100', 'Sea 4,000', 'City 5,200'].map((s, i) => (n > 1 || i < 2) ? B(20, 40 + i * 42, 320, 36, n >= 3 ? 'f-green' : 'f-blue', n === 1 ? ['Palm 3,300', 'Sea 4,200'][i] : s) : '').join('')}`])) }
    ],
    demos: [],
    prereqs: [['design-method', 'the order of a design interview'], ['url-driven-search-filters', 'filters in the URL'], ['design-autocomplete-e2e', 'suggestions for the place'], ['multi-step-form-wizard', 'a form in steps'], ['calendar-date-picker', 'choosing dates']],
    related: ['url-driven-search-filters', 'design-autocomplete-e2e', 'dates-time-zones', 'design-product-page', 'design-payment-dashboard'],
    staff: ['Speak about the contract with the providers: timeouts, wrong prices, who is responsible.', 'Give the search a time budget: after 6 seconds, the page says it is finished.', 'Refuse dark patterns, and give a reason from the point of view of the business.'],
    sources: [
      ['MDN: URLSearchParams', 'https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams'],
      ['W3C ARIA APG: Combobox pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/'],
      ['React: useDeferredValue', 'https://react.dev/reference/react/useDeferredValue']
    ],
    portal: { good: ['Search criteria and filters live in the URL: criteria start a server search, filters run in the browser on loaded results. Stream partial results, dedupe by hotel, and freeze the order once the user interacts.', 'Prices are snapshots until a hold fixes room and price for some minutes; recheck, show changes, pay with an idempotency key. Stay dates are calendar strings without a time zone.'], code: { lang: 'js', tags: ['system design', 'url state'], src: '// offers trickle in; each hotel once, cheapest offer wins\nfunction merge(hotels, answer) {\n  const next = new Map(hotels);\n  for (const offer of answer) {\n    const known = next.get(offer.hotel);\n    if (!known || offer.price < known.price) next.set(offer.hotel, offer);\n  }\n  return next;\n}\n// touched ? keep order and show "14 more" : sort in directly\nsetState(s => s.touched ? { ...s, waiting: merge(s.waiting, answer) } : { ...s, shown: merge(s.shown, answer) });' } }
  });
})();
