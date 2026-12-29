(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-payment-dashboard', {
    schema: 3,
    id: 'design-payment-dashboard',
    track: 'method',
    order: 10,
    verified: '2026-12-29',
    level: 'Hard',
    title: 'Design a payments dashboard: millions of rows, money and roles',
    concepts: ['system design', 'tables', 'money', 'security', 'data fetching'],
    goal: 'After this guide you can design a dashboard for a shop owner: overview, a table with millions of payments, refunds, exports and roles, without a wrong number and without a double refund.',
    ask: ['How do you show **millions** of payments in a table?', 'How do you **represent money** so that no paisa gets lost?', 'How do you prevent a **double refund**?', 'What may each **role** see, and who checks it?'],
    plain: 'A shop takes 50,000 payments a day. In the dashboard, the owner wants to see: how much came in today? Where is the payment of customer X? Please refund this one. How do you design a page in which a mistake costs real money?',
    start: {
      know: 'You know the plan for a design interview, tables with pages, and requests with a cache.',
      need: 'Three things are more important here than in other designs: **numbers must be right**, **actions must not happen twice**, and **not everybody may see or do everything**. Say this at the beginning.'
    },
    words: [
      ['Cursor', 'A mark in the list from which the next page begins, for example the time and id of the last row.'], ['Minor unit', 'The smallest unit of a currency: paise, cents. For yen it is the yen itself.'], ['Idempotency key', 'A random id that the browser sends along, so that a repeated request has an effect only once.'], ['State machine', 'A list of the states of a thing and of the changes that are allowed between them.'], ['RBAC', 'Role-based access control: rights belong to roles, and people get roles.'], ['Audit log', 'A list of who did what and when. Nobody can change it afterwards.'], ['Reconciliation', 'Comparing two sources of numbers, such as the dashboard and the bank account.'], ['PCI DSS', 'The security standard for everybody who handles card data.']
    ],
    big: [
      { figure: 'layout' },
      { table: { title: 'The most important decisions', head: ['Question', 'Decision', 'Why'], rows: [['Who counts and sorts?', 'the server', 'the browser never has all rows'], ['Pages', 'cursor, 50 rows', 'new payments do not shift the pages'], ['Money', 'whole number in the minor unit plus currency', 'no rounding mistakes'], ['Refund', 'not optimistic, idempotency key, confirmation', 'it costs money'], ['Rights', 'checked on the server, reflected in the page', 'the browser can be changed']] } }
    ],
    lesson: [
      { title: 'Ask, and set the limits', body: [
        { ordered: ['Who uses it? **Owners, support staff, accountants.** About five people per shop, on a laptop.', 'How much? **50,000 payments a day, up to 100 million in total.**', 'How fresh? **A new payment appears within about ten seconds.**', 'Not today: **setting up a shop, disputes, a mobile app.**'] },
        'Search engines are not important, and the page stands behind a login. So a page that is rendered in the browser is fine. The first load may cost a little more, because people work with it all day.',
        { think: { q: 'Which rule would you write in large letters above this design?', a: '"Better no number than a wrong one." If a value cannot be loaded, the tile shows a dash and "could not be loaded", never a 0. An old value gets its time: "as of 14:02". A person makes decisions with these numbers.' } }
      ] },
      { title: 'Money as data', body: [
        { word: ['Minor unit', '1,299.50 rupees are `{ amount: 129950, currency: "INR" }`. Whole numbers can be added exactly.'] },
        { play: { id: 'money', title: 'Try it: add and show', task: 'Add a payment in JPY with the amount 500. How does it look, and why is it not 5.00?', js: 'console.log(0.1 + 0.2);\nfunction format({ amount, currency }, locale = \'en-IN\') {\n  const f = new Intl.NumberFormat(locale, { style: \'currency\', currency });\n  const digits = f.resolvedOptions().maximumFractionDigits;\n  return f.format(amount / 10 ** digits);\n}\nconst payments = [{ amount: 129950, currency: \'INR\' }, { amount: 10, currency: \'INR\' }, { amount: 20, currency: \'INR\' }];\nconsole.log(format({ amount: payments.reduce((sum, p) => sum + p.amount, 0), currency: \'INR\' }));\nconsole.log(format({ amount: 1999, currency: \'USD\' }, \'en-US\'));' } },
        'Different currencies are never added. The overview shows one sum per currency, or a converted value with the rate and its date.',
        { think: { q: 'Who calculates "Income today": the browser or the server?', a: 'The server. The browser has loaded only 50 of 50,000 payments, so its sum would be wrong. The same goes for the time zone: "today" begins at midnight in the zone of the shop, not in that of the laptop. The server gets the zone and says in the answer which period it has used.' } }
      ] },
      { title: 'The table with 100 million rows', body: [
        { word: ['Cursor', 'With `?page=3`, each new payment would push everything down, and rows would appear twice. "50 rows older than payment X" always stays right, and is fast in the database too.'] },
        { play: { id: 'cursor', title: 'Try it: a new payment while paging', task: 'Compare the second page of both ways. Which row appears twice?', js: 'let rows = [9, 8, 7, 6, 5, 4, 3, 2, 1].map(id => ({ id }));      // newest first\nconst byPage = (page, size) => rows.slice((page - 1) * size, page * size).map(r => r.id);\nconst byCursor = (before, size) => rows.filter(r => before === null || r.id < before).slice(0, size).map(r => r.id);\n\nconst p1 = byPage(1, 3), c1 = byCursor(null, 3);\nrows = [{ id: 10 }, ...rows];                                     // a payment arrives\nconsole.log(\'page  \', p1, byPage(2, 3));\nconsole.log(\'cursor\', c1, byCursor(c1.at(-1), 3));' } },
        { ordered: ['**Filter, search, sorting** go to the server, and into the URL. Then a colleague gets the same view through a link.', '**Exact id:** if somebody pastes a payment id, open this payment directly.', '**The total number** is expensive to count. "More than 10,000" is enough.', '**New payments** do not move the table. A line says "12 new payments", and a click loads them.', '**The table** is a real `<table>` with headers, so that a screen reader can say to which column a value belongs.'] },
        { think: { q: 'Do you need virtualisation here?', a: 'No. With pages of 50 rows, the DOM stays small. Virtualisation makes searching with Ctrl+F, printing and screen readers more difficult. Leave it out, and give the reason. That is a better answer than using it out of habit.' } }
      ] },
      { title: 'Payments as a state machine', body: [
        { word: ['State machine', 'A payment is `pending`, `succeeded`, `failed`, `partly refunded` or `refunded`. Not each change is possible.'] },
        { stepper: 'states' },
        'The server sends the state and the actions that are allowed: `actions: ["refund"]`. The page shows a button for each. So the rules stand in one place, and an old page does not offer something impossible.',
        { think: { q: 'How do you show the states?', a: 'With a word and a colour, never with the colour alone. "Failed" also needs the reason in plain words: "The bank refused the card." The technical code belongs into the details for support. An unknown state, which a newer server might send, appears as its text and does not crash the page.' } }
      ] },
      { title: 'Deep dive: a refund', body: [
        { word: ['Idempotency key', 'Created when the dialog opens, and sent with every try. The server stores the answer for each key.'] },
        { play: { id: 'refund', title: 'Try it: the connection breaks', wait: 700, task: 'Create a new key for every try. How much is refunded then?', js: 'let refunded = 0; const seen = new Map();\nlet lost = true;                                                  // the first answer gets lost\nasync function server(key, amount) {\n  if (!seen.has(key)) { refunded += amount; seen.set(key, { ok: true, amount }); }\n  if (lost) { lost = false; throw new Error(\'connection lost\'); }\n  return seen.get(key);\n}\nasync function refund(amount) {\n  const key = \'refund-\' + \'a81f\';                                 // once per intention\n  for (let attempt = 1; attempt <= 3; attempt++) {\n    try { return await server(key, amount); }\n    catch (error) { console.log(\'try\', attempt, error.message); }\n  }\n}\nrefund(500).then(answer => console.log(answer, \'refunded in total:\', refunded));' } },
        { ordered: ['The dialog shows amount, customer and card, and the button says "Refund ₹500".', 'During the request, the button is busy. The page does **not** pretend that it has worked.', 'After success, the payment is loaded again, and the table shows the new state.', 'If the answer is uncertain, the page says so: "We do not know yet whether the refund was made", and asks for the state.'] },
        { think: { q: 'Why no optimistic update here, although it feels faster?', a: 'Because a false "refunded" does harm: support tells the customer that the money is on its way. A second of waiting costs little compared to that. Optimistic updates suit actions that are cheap, frequent and easy to take back, such as a star or a mark.' } }
      ] },
      { title: 'Roles and security', body: [
        { word: ['RBAC', 'Support may read and refund up to 5,000 rupees. Accounting may read and export. Only the owner changes the bank account.'] },
        { word: ['Audit log', 'Each refund and each export is recorded with person, time and address. The page shows this history at the payment.'] },
        { word: ['PCI DSS', 'The page only ever gets "Visa ending in 4242" and never the full number. What the browser does not have, it cannot lose.'] },
        { ordered: ['Hide what a role may not do, and still check **every** request on the server.', 'For dangerous steps, ask for the second factor again.', 'Log out after a time without activity, but do not lose what was typed.', 'A strict Content Security Policy, and no external scripts on these pages.'] },
        { think: { q: 'Support clicks a link to a payment that belongs to another shop. What should the server answer?', a: '404, not 403. With 403, the answer would confirm that this payment exists. The rule on the server is always "find payment X **of this shop**", never "find payment X and then look whose it is".' } }
      ] },
      { title: 'Export and comparison', body: [
        { word: ['Reconciliation', 'At the end of the month, accounting compares the dashboard with the bank. For this, they need a file with exactly the filter that they see.'] },
        'A file with a million rows takes minutes. So the click starts a job on the server. The page shows the progress, and a message comes when the file is ready. The link to it is valid for a short time.',
        { think: { q: 'Why not build the CSV file in the browser out of the table?', a: 'The browser knows only 50 rows. Loading all pages would mean 20,000 requests. The server can write the file directly from the database, continue after an interruption, and record the export in the audit log.' } }
      ] }
    ],
    deeper: [
      { title: 'Loading the overview', body: [
        'The overview has five tiles. Load each with its own request, so that a slow one does not stop the others. All get the same period from one place, the URL. Otherwise, the income shows "today" and the chart "yesterday". Each tile has its own loading, empty and error state.'
      ] },
      { title: 'Keeping things fresh', body: [
        'Ask for new payments every ten seconds with the cursor of the newest known one. When the tab is hidden, stop. This is simple and enough for "within ten seconds". A stream with SSE is worth it only if the shop has a screen on the wall on which each payment should appear at once.'
      ] },
      { title: 'Test mode', body: [
        'Payment systems have a test mode with invented money. A permanent, clearly visible bar must show it. The mode belongs into the address and into every cache key, so that a test payment can never appear among real ones.'
      ] },
      { title: 'Numbers that differ', body: [
        'The tile says 120 payments, the list 119. This happens if the tile is calculated from a copy that lags behind. Show the time of the calculation beside the number. A person who sees "as of 14:02" understands it, and one who sees two different numbers without a word loses trust in both.'
      ] }
    ],
    walk: [
      'The interfaces, as you would write them on the board:',
      { code: { label: 'interfaces', lang: 'text', src: 'GET /api/payments?status=failed&from=2026-12-01&limit=50&before=pay_9f2\n{\n  "rows": [{\n    "id": "pay_9f1", "createdAt": "2026-12-28T08:31:07Z",\n    "money": { "amount": 129950, "currency": "INR" },\n    "status": "succeeded", "refunded": 0,\n    "customer": "Asha K.", "card": "Visa 4242",\n    "actions": ["refund"]\n  }],\n  "nextBefore": "pay_8c0", "hasMore": true\n}\n\nPOST /api/payments/pay_9f1/refunds\nIdempotency-Key: a81f…\n{ "amount": 50000, "reason": "damaged" }\n201 the refund      409 already refunded      403 above your limit', notes: ['**Times are in UTC**, and the page shows them in the zone of the shop.', '**`actions`** comes from the server, so the page need not know the rules.', '**The cursor is an id** for the page. How the server finds the place is its own business.'] } },
      { code: { label: 'state on the page', lang: 'text', src: 'URL             period, filters, search, sorting, open payment\nquery cache     pages of payments, one payment, overview (stale after 10 s)\ncomponent       which rows are ticked, open menus\nnowhere         full card numbers, passwords', notes: ['**No global store is needed.** Nearly everything is server data, and the rest is in the URL.'] } }
    ],
    mistakes: [
      { wrong: 'Amounts as decimal numbers.', right: 'Whole numbers in the minor unit, with the currency.' },
      { wrong: 'Sums calculated from the loaded rows.', right: 'The server calculates them over all rows.' },
      { wrong: 'A refund without an idempotency key.', right: 'One key per intention, the same for every try.' },
      { wrong: 'Hiding a button and calling it security.', right: 'The server checks each request.' },
      { wrong: 'Showing 0 when loading has failed.', right: 'A dash and the reason.' }
    ],
    say: [
      'Correctness beats speed here: a wrong number or a double refund costs real money. So money is an integer in minor units with a currency, and all totals are computed on the server.',
      'The table uses cursor pagination with server-side filters, all kept in the URL. New payments do not shift the rows, we announce them and load them on click.',
      'A refund is not optimistic. It has a confirmation, an idempotency key per intent, and the state is refetched afterwards. The allowed actions come from the server.',
      'Permissions are role based and enforced on the server for every request. The UI only reflects them, and every sensitive action goes into an audit log.'
    ],
    follow: [
      ['How would you search by customer name?', 'On the server with a search index, at least two letters, debounced, and with the filter "this shop". The result is again a page with a cursor. I would not promise that a payment can be found in the first second after it was made.'],
      ['How do you test the refund?', 'Unit tests for formatting and states, component tests with an interrupted answer, and one end-to-end test in the test mode. I also test that the same key sent twice makes one refund.'],
      ['How do you prevent two support people from refunding the same payment?', 'The server locks the payment or checks a version number. The second one gets 409, and the page loads the new state and says who made the refund.'],
      ['What would you measure?', 'Time until the first row is visible, error rate per interface, how often "state uncertain" appears, and how many searches end without a result.']
    ],
    quiz: [
      ['How do you store 1,299.50 rupees?', 'As 129950 with the currency INR.'],
      ['Why a cursor and not a page number?', 'New rows would shift the pages.'],
      ['When is the idempotency key created?', 'Once per intention, when the dialog opens.'],
      ['Which status for a payment of another shop?', '404.'],
      ['What does a tile show if loading failed?', 'A dash and the reason, never 0.'],
      ['Where are filters stored?', 'In the URL.']
    ],
    takeaways: [
      'Better no number than a wrong one.',
      'Whole numbers for money.',
      'The server counts, sorts and checks.',
      'Actions with money: confirm, once, then load again.',
      'The page shows rights, the server enforces them.'
    ],
    figures: [
      { id: 'layout', viewBox: '0 0 360 200', title: 'The page', desc: 'Period and filters on top, tiles, table, and details at the side.', caption: 'The period and the filters stand above everything, because everything depends on them.',
        svg: `${B(4, 4, 352, 30, 'f-yellow', 'period, filter, search (URL)')}${B(4, 42, 112, 42, 'f-blue', 'income')}${B(124, 42, 112, 42, 'f-blue', 'number')}${B(244, 42, 112, 42, 'f-blue', 'failed')}${B(4, 92, 232, 104, 'f-green', 'payments', '50 rows, cursor')}${B(244, 92, 112, 104, 'f-purple', 'one payment', 'refund')}` }
    ],
    steppers: [
      { id: 'states', viewBox: '0 0 360 150', title: 'The way of a payment', desc: 'Pending to succeeded or failed; succeeded to partly refunded to refunded.',
        svg: frames([['pending', 'The payment has been started. The bank has not answered yet.'], ['succeeded', 'The money has arrived. From now on, a refund is possible.'], ['partly', 'A part was refunded. The rest can still be refunded, but not more than the rest.'], ['refunded', 'Everything was refunded. No further action is possible.'], ['failed', 'The other way: the bank refused it. This payment never comes back to life. A new try is a new payment.']].map(([s, t]) => [t, `${[['pending', 4, 20], ['succeeded', 128, 20], ['partly', 266, 20], ['failed', 128, 94], ['refunded', 266, 94]].map(([n, x, y]) => B(x, y, 90, 42, n === s ? 'f-yellow' : 'f-grey', n)).join('')}${A('M96 41 H124')}${A('M220 41 H262')}${A('M60 64 L124 108')}${A('M311 64 V90')}${A('M210 64 L262 104')}`])) }
    ],
    demos: [],
    prereqs: [['design-method', 'the order of a design interview'], ['offset-vs-cursor-pagination', 'pages with a cursor'], ['data-table', 'a table with sorting and pages'], ['url-driven-search-filters', 'filters in the URL'], ['frontend-api-client', 'requests, tries and errors']],
    related: ['design-realtime-dashboard', 'offset-vs-cursor-pagination', 'data-table', 'frontend-api-client', 'intl-apis'],
    staff: ['Bring up the audit log yourself, and who is allowed to read it.', 'Discuss how an error in the numbers is found: reconciliation, alarms, a history of corrections.', 'Say which parts other teams must provide: rights, export jobs, the search index.'],
    sources: [
      ['MDN: Intl.NumberFormat', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat'],
      ['Stripe: Idempotent requests', 'https://docs.stripe.com/api/idempotent_requests'],
      ['OWASP: Authorization Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html']
    ],
    portal: { good: ['Correctness first: integers in minor units with a currency, totals and filters on the server, cursor pages of 50, filters and period in the URL, a dash instead of 0 when loading fails.', 'Refunds are confirmed, not optimistic, carry one idempotency key per intent, and refetch afterwards. Allowed actions come from the server, which also enforces roles; sensitive steps go to an audit log.'], code: { lang: 'js', tags: ['system design', 'money'], src: 'const key = crypto.randomUUID();                       // once, when the dialog opens\nasync function refund(id, amount) {\n  const response = await fetch(\'/api/payments/\' + id + \'/refunds\', {\n    method: \'POST\',\n    headers: { \'Content-Type\': \'application/json\', \'Idempotency-Key\': key },\n    body: JSON.stringify({ amount })                   // 50000 = 500.00\n  });\n  if (response.status === 409) return reload(id);      // somebody was faster\n  if (!response.ok) throw new Error(\'Refund failed: \' + response.status);\n  return reload(id);                                   // show what the server says\n}' } }
  });
})();
