(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 17, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  const AT = { 101: '14:02', 102: '14:05', 103: '14:07', 104: '14:11', 105: '14:13', 106: '14:16', 107: '14:20', 108: '14:20', 109: '14:24', 110: '14:27', 111: '14:31', 112: '14:34', 113: '14:36', 114: '14:37' };
  // A row of contact tiles, newest on the left. colour(id) gives the fill of each.
  const tiles = (y, list, colour) => list.map((id, i) => B(11 + i * 50, y, 46, 46, colour(id), ['#' + id, M], [AT[id], S])).join('');
  const range = (a, b) => Array.from({ length: a - b + 1 }, (_, i) => a - i);
  // One stepper frame: what the server holds, and what the last request returned.
  const fr = (head, server, colour, ask, got, gotColour, note, k = 'd-dim') => `${T(12, 18, head, 'd-bold')}${tiles(30, server, colour)}
    ${T(12, 106, ask, 'd-mono')}${tiles(118, got, gotColour)}${T(360, 192, note, k + ' d-mid')}`;
  const page1 = id => id >= 108 && id <= 112 ? 'f-blue' : 'f-grey';

  registerGuide('offset-vs-cursor-pagination', {
    schema: 2,
    id: 'offset-vs-cursor-pagination', track: 'design', order: 8, level: 'Easy',
    title: 'Offset vs cursor pagination, and which one a feed needs',
    concepts: ['api', 'architecture', 'performance', 'database'],
    verified: '2026-12-24',
    goal: 'Wanjiru, a radio amateur, scrolls through the club logbook, newest contact first, while other members are still adding contacts. Some contacts appear twice and one never appears. By the end of this guide you will be able to show why that happens, write a request that says "continue after this row", index it, handle it in the browser, and say when plain page numbers are still the better choice.',
    question: ['Offset vs cursor pagination, and which one a feed needs.'],
    ask: [
      'How do **offset** and **cursor** pagination work?',
      'Why does a live list show **duplicates** and **gaps** with page numbers?',
      'Why does a cursor need a **unique tie-breaker**?',
      'What can a cursor **not** do, and what then?'
    ],
    plain: 'A long list is fetched in pieces. You can ask for "piece number three", or for "the piece after the last one I have". The list changes while you read it, so these are not the same question.',
    expects: [
      'That you show the **duplicate** and the **skipped row** with a concrete example.',
      'That you explain why a **deep offset** costs more.',
      'That you use a **unique** sort key such as time plus id.',
      'That you name what cursors **cannot** do.',
      'That you also handle the **client side**: append, dedupe, errors, end.'
    ],
    words: [
      ['Pagination', 'Sending a long list in pieces instead of all at once.'],
      ['Page size (limit)', 'How many rows one request returns.'],
      ['Offset', 'How many rows to skip before the first one returned.'],
      ['Cursor', 'A bookmark that says which row the next piece should start after.'],
      ['Keyset pagination', 'The database technique behind a cursor: filter by the sort values of the last row.'],
      ['Sort key', 'The column or columns that decide the order.'],
      ['Tie', 'Two rows with the same value in the sort column.'],
      ['Tie-breaker', 'A second, unique column that puts tied rows in a fixed order.'],
      ['Index', 'A sorted structure the database keeps so that it can find rows without reading them all.'],
      ['Opaque', 'Meant to be passed back unread. The client must not depend on what is inside.'],
      ['Signature', 'A code computed with a secret key, so that the server can tell that it made the text.'],
      ['`hasMore`', 'A yes or no answer: is there another piece after this one?'],
      ['Deduplicate', 'Keep only one copy of each item, recognised by its id.'],
      ['Infinite scroll', 'Loading the next piece automatically when the reader reaches the end.']
    ],
    prereqs: [['js-objects-arrays', 'arrays and objects'], ['async-js', '`fetch`, promises and `await`'], ['frontend-api-client', 'how a frontend asks a server for data']],
    analogy: {
      title: 'the paper logbook',
      paras: [
        'The club keeps its contacts in a binder, newest on top. You ask a friend to read them out, five at a time. The first way: "skip five sheets, then read five." The friend counts from the top each time. If somebody lays two new sheets on top meanwhile, "skip five" now lands two sheets higher, and you hear two contacts again. If a wrong sheet is pulled out, everything moves up and one contact slides past you unread.',
        'The second way: you put a **paper clip** on the last sheet you heard and say "go on after the clip". New sheets on top do not move the clip. That is a cursor. The clip does have a weakness: it cannot tell you where page seven begins without turning through the sheets.'
      ]
    },
    figures: [
      {
        id: 'two', viewBox: '0 0 720 230', title: 'Counting from the top, or continuing after a row',
        desc: 'Twelve contacts from number 112 down to 101, newest on the left, each with its time. Above, offset 5 counts five contacts from the left and returns the next five, 107 down to 103. Below, the cursor marks contact 108 and returns the contacts after it, the same 107 down to 103. While nothing changes, both give the same result.',
        caption: 'On a **still** list both give the same rows. They differ in what they **remember**: a count, or a row.',
        svg: `${T(12, 20, 'offset 5: "skip five"', 'd-title')}${tiles(32, range(112, 101), id => id >= 108 ? 'f-grey' : id >= 103 ? 'f-green' : 'f-none d-line')}${L('M11 86 H257', ' d-dash')}${T(134, 102, 'skipped: 5', S + ' d-mid')}
          ${T(12, 138, 'cursor: "after (14:20, #108)"', 'd-title')}${tiles(150, range(112, 101), id => id === 108 ? 'f-yellow' : id <= 107 && id >= 103 ? 'f-green' : 'f-grey')}${A('M234 222 V202', '-good')}${T(246, 218, 'the clip is on #108', S)}`
      },
      {
        id: 'speed', viewBox: '0 0 720 262', title: 'Time for one page of 20, a million contacts',
        desc: 'Bars drawn to scale for the offset query at five depths: offset 0 takes 0.013 milliseconds, offset 10,000 takes 0.095, offset 100,000 takes 1.2, offset 500,000 takes 6.0, and offset 999,980 takes 11.9. The keyset query takes about 0.013 milliseconds at every depth.',
        caption: 'Drawn to scale. Offset grows with the **depth**; the cursor query stays flat at about **0.013 ms**.',
        svg: `${[['offset 0', 0.013], ['offset 10,000', 0.095], ['offset 100,000', 1.2], ['offset 500,000', 6.0], ['offset 999,980', 11.9]].map(([n, v], i) => { const y = 16 + i * 32, w = +Math.max(1, v * 40).toFixed(1); return `${T(12, y + 15, n, s0)}${R(140, y, w, 20, 'f-red')}${T(148 + w, y + 15, v + ' ms', s0)}`; }).join('')}
          ${T(12, 203, 'cursor, any depth', s0)}${R(140, 188, 1, 20, 'f-green')}${T(149, 203, '0.013 ms', s0)}${T(360, 246, 'SQLite 3.55.0 in Node 26, Apple M5, with an index, database in the file cache', S + ' d-mid')}`
      },
      {
        id: 'index', viewBox: '0 0 720 224', title: 'Walking the index, or jumping into it',
        desc: 'An index drawn as a long row of entries sorted by time and id, newest first. The offset query starts at the newest entry and steps over every entry until it has skipped 999,980, then reads 20. The cursor query searches the sorted structure for the time and id of the cursor, jumps straight there, and reads the next 20.',
        caption: 'An offset has to **count** its way in. A key can be **looked up**.',
        svg: `${T(12, 24, 'index (at DESC, id DESC): newest at the left', 'd-title')}${R(12, 40, 636, 34, 'f-red')}${R(652, 40, 56, 34, 'f-blue')}${T(330, 62, 'offset: step over 999,980 entries', s0 + ' d-mid')}${T(680, 62, 'read 20', M + ' d-mid')}${A('M16 90 H646', '-bad')}
          ${R(12, 132, 636, 34, 'f-grey')}${R(652, 132, 56, 34, 'f-green')}${T(330, 154, 'cursor: these are never touched', S + ' d-mid')}${T(680, 154, 'read 20', M + ' d-mid')}${A('M560 112 Q680 100 680 126', '-good')}${T(548, 116, 'search for (at, id)', 'd-small d-good d-end')}
          ${T(360, 204, 'reaching a key takes a handful of steps, even in a huge index', S + ' d-mid')}`
      },
      {
        id: 'tie', viewBox: '0 0 720 236', title: 'Two contacts in the same minute',
        desc: 'Contacts 108 and 107 both have the time 14:20, and page one ends with 108. With the condition time earlier than 14:20, contact 107 is skipped. With time earlier than or equal to 14:20, contact 108 is returned again. With the pair time and id smaller than 14:20 and 108, the next contact is exactly 107.',
        caption: 'Time alone cannot say **which** of the two you have seen. Time **plus id** can.',
        svg: `${tiles(16, range(110, 105), id => id === 108 ? 'f-yellow' : id === 107 ? 'f-orange' : 'f-grey')}${T(330, 36, 'page 1 ended with #108', s0)}${T(330, 56, '#107 has the same time', 'd-small d-warn')}
          ${[['at &lt; 14:20', 'starts at #106: #107 is lost', 'f-red'], ['at &lt;= 14:20', 'starts at #108: shown twice', 'f-red'], ['(at, id) &lt; (14:20, 108)', 'starts at #107: right', 'f-green']].map(([a, b, c], i) => `${B(12, 86 + i * 48, 250, 38, c, [a, 'd-mono'])}${T(282, 110 + i * 48, b, i === 2 ? 'd-good' : 'd-bad')}`).join('')}`
      },
      {
        id: 'token', viewBox: '0 0 720 232', title: 'Inside the cursor, and one row extra',
        desc: 'At the top, the cursor is a text in two parts: an encoded JSON with version 1, the time, the id 108 and the filter, and a signature of that part. At the bottom, the server asks the database for six rows when the page size is five. It returns five and uses the sixth only to set hasMore to true.',
        caption: 'The client only **passes it back**. The sixth row is never sent: it only answers **is there more?**',
        svg: `${B(12, 16, 460, 54, 'f-purple', ['{"v":1,"at":"…14:20:00Z","id":108,"band":null}', M], ['base64url', S])}${T(486, 48, '.', 'd-bold')}${B(500, 16, 208, 54, 'f-cyan', ['nv6pZRXq0u_f…', M], ['signature', S])}
          ${T(12, 108, 'LIMIT 6 for a page of 5', 'd-title')}${[107, 106, 105, 104, 103].map((id, i) => B(12 + i * 88, 122, 80, 46, 'f-green', ['#' + id, M], [AT[id], S])).join('')}${B(492, 122, 80, 46, 'f-yellow', ['#102', M], ['extra', S])}${A('M532 170 V190', '-good')}${T(532, 208, 'hasMore: true', 'd-small d-good d-mid')}${T(228, 190, 'sent to the browser', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'shift', viewBox: '0 0 720 204', title: 'The list moves while Wanjiru reads',
      desc: 'Seven frames with the contacts on the server above and the rows returned by the last request below. The first page is contacts 112 to 108. Two new contacts, 113 and 114, arrive, and offset 5 returns 109 and 108 again. In a second run contact 111 is deleted, and offset 5 skips 107. The cursor returns 107 to 103 in both cases.',
      svg: `<g class="step-frame" data-caption="Step 1: Wanjiru opens the logbook. The request asks for five contacts and gets numbers 112 to 108, the newest.">${fr('server, newest first', range(112, 101), page1, 'LIMIT 5 OFFSET 0', range(112, 108), () => 'f-blue', 'page 1 is on the screen')}</g>
        <g class="step-frame" data-caption="Step 2: while Wanjiru reads, the club station adds contacts 113 and 114. They go to the top and push every older contact two places down.">${fr('two new contacts arrive', range(114, 101), id => id > 112 ? 'f-yellow' : page1(id), 'nothing requested yet', [], () => 'f-grey', 'everything has moved two places')}</g>
        <g class="step-frame" data-caption="Step 3: page 2 by offset. Skipping five now passes 114, 113, 112, 111 and 110, so 109 and 108 come again.">${fr('server, newest first', range(114, 101), id => id <= 109 && id >= 105 ? 'f-green' : 'f-grey', 'LIMIT 5 OFFSET 5', range(109, 105), id => id >= 108 ? 'f-red' : 'f-green', '#109 and #108 are shown twice', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: a fresh start, again with page 1 on the screen. Then somebody deletes contact 111, a wrong entry. The older ones move one place up.">${fr('#111 is deleted', [112, 110, 109, 108, 107, 106, 105, 104, 103, 102, 101], id => id >= 108 ? 'f-blue' : 'f-grey', 'the screen still shows 112 to 108', range(112, 108), id => id === 111 ? 'f-grey d-dash' : 'f-blue', 'everything below the gap has moved up')}</g>
        <g class="step-frame" data-caption="Step 5: page 2 by offset skips five: 112, 110, 109, 108 and 107. So 107 is never returned, and no message says so.">${fr('server, newest first', [112, 110, 109, 108, 107, 106, 105, 104, 103, 102, 101], id => id === 107 ? 'f-red' : id <= 106 && id >= 102 ? 'f-green' : 'f-grey', 'LIMIT 5 OFFSET 5', range(106, 102), () => 'f-green', '#107 is never seen', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: the same new contacts, but page 2 by cursor: after time 14:20 and id 108. It returns 107 to 103, whatever arrived on top.">${fr('after two arrivals', range(114, 101), id => id > 112 ? 'f-yellow' : id <= 107 && id >= 103 ? 'f-green' : 'f-grey', 'after (14:20, #108)', range(107, 103), () => 'f-green', 'no repeat, no gap', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: and after the deletion, the same request returns the same five. The cursor holds values, not a position. The two new contacts are fetched separately.">${fr('after the deletion', [112, 110, 109, 108, 107, 106, 105, 104, 103, 102, 101], id => id <= 107 && id >= 103 ? 'f-green' : 'f-grey', 'after (14:20, #108)', range(107, 103), () => 'f-green', 'still 107 to 103', 'd-good')}</g>`
    }],
    bigPicture: [
      'Both techniques return a piece of a sorted list. They differ in how the request says **where to start**. Offset gives a **position**: "skip 5". A cursor gives a **row**: "after this one".',
      { figure: 'two' },
      'A position is only meaningful while the list stays as it is. A feed, a logbook or a notification list grows at the top all the time, so positions shift under the reader.'
    ],
    stepsIntro: ['The logbook holds one row per contact: an `id`, the time in UTC, the other station\'s callsign and the band. The callsigns here are invented. A page has **5** contacts in the small example and **20** in the measurements. The examples use contacts #101 to #112 of one contest afternoon.'],
    steps: [
      {
        title: 'know the two requests',
        body: [
          'With offset, the client asks `GET /contacts?page=2&size=5`, and the server turns that into SQL with `OFFSET (2 - 1) * 5`. It is easy to write and easy to explain, and page numbers can go straight into the address.',
          'With a cursor, the first request is `GET /contacts?limit=5`. The answer carries the rows, `hasMore` and an `endCursor`. The next request is `GET /contacts?limit=5&after=…`, and the server turns the cursor back into the time and id of the last row.',
          { table: { title: 'The same second page', head: ['', 'Offset', 'Cursor'], rows: [['Request', '`?page=2&size=5`', '`?limit=5&after=…`'], ['SQL condition', '`LIMIT 5 OFFSET 5`', '`WHERE (at, id) < (?, ?) LIMIT 5`'], ['Remembers', 'a count', 'a row'], ['Can open page 7', 'yes', 'no']], note: 'Both need `ORDER BY at DESC, id DESC`. Without a fixed order a database may return any rows.' } },
          'Always give an order. The documentation of PostgreSQL says that with `LIMIT` and no `ORDER BY` you get an unpredictable subset.'
        ]
      },
      {
        title: 'watch the duplicate and the gap',
        body: [
          'This is the heart of the question. Step through it.',
          { stepper: 'shift' },
          'An **insert** above your position repeats rows. A **delete** above it skips rows. Duplicates are visible and annoying. A skipped row is worse, because nobody notices. In a logbook it might be the contact that you were looking for.'
        ]
      },
      {
        title: 'see why deep offsets get slow',
        body: [
          'A database cannot jump to "row 999,981". It must produce and throw away the rows before it. The SQLite documentation says `OFFSET` takes time in proportion to the offset, and PostgreSQL says the skipped rows still have to be computed inside the server.',
          'This was measured with a table of **1,000,000** contacts and an index on `(at DESC, id DESC)`, in SQLite 3.55.0 (part of Node 26.15.1) on an Apple M5 with macOS 27.3. Each time is the middle value of 21 runs.',
          { figure: 'speed' },
          'The last page took 11.9 ms against 0.013 ms, about 900 times as long. These are warm numbers for short rows on one computer. Wider rows, a filter or a slow disk will change them; that was not measured. Without the index even the first page took about **125 ms**, because the whole table had to be sorted.',
          { figure: 'index' }
        ]
      },
      {
        title: 'say "after this row" exactly',
        body: [
          'The obvious cursor is the time of the last row: `WHERE at < ?`. It fails when two rows share a time. A logger that stores whole minutes or seconds, or an import of old paper logs, produces ties easily.',
          { figure: 'tie' },
          'So sort by **time, then id**, and compare both. SQL can compare pairs: `(at, id) < (\'2026-12-19T14:20:00Z\', 108)` means "earlier, or the same time and a smaller id". This is called a **row value**, and SQLite and PostgreSQL support it. Where it is missing, write it out: `at < ? OR (at = ? AND id < ?)`.',
          'Two rules follow. The tie-breaker must be **unique**, or ties remain. And the index, the `ORDER BY` and the comparison must use the **same columns in the same order**. The times here are text in one fixed format, `2026-12-19T14:20:00Z`, so that text order equals time order.'
        ]
      },
      {
        title: 'make the cursor opaque, and check it',
        body: [
          'A client could send `?afterTime=…&afterId=108`. It works, but clients then build and change these values, and you can never change your sort without breaking them. So wrap them in one text that the client only passes back.',
          { figure: 'token' },
          '**Encoding is not secrecy.** Base64url only turns bytes into characters that are safe in an address; anyone can decode it. **Do not trust it.** Check every value, keep the page size within a limit, and use parameters in the SQL. If it matters that nobody invents a cursor, **sign** it, as the walk below does. A cursor is not permission: the server must still check what the user may see.',
          'Put a **version** inside, so that a new format can refuse or convert an old cursor. Put the **filter and sort** inside too. A cursor made for all bands is meaningless after switching to 40 m, so the server answers with an error such as `400` and the client starts again from the top.'
        ]
      },
      {
        title: 'ask for one extra, and go back',
        body: [
          'How does the client know that there is more? Counting all rows each time is wasted work. Ask for `limit + 1` rows instead. If the extra one arrives, `hasMore` is true, and you do not send it.',
          'Going **back**, or fetching what is new, is the same idea turned round: `WHERE (at, id) > (?, ?) ORDER BY at ASC, id ASC`, then reverse the rows before sending them. The ascending order matters: it returns the rows **nearest** to the cursor, not the newest ones of all.',
          'Suppose eight contacts have arrived since #112 and the page size is 5. The first request returns the five just above #112, shown newest first, with `hasMore` true. A second request, after the new `startCursor`, returns the other three. Had the query sorted newest first, it would have returned the top five and left a hole of three that no later request would fill.',
          { callout: { kind: 'staff', paras: ['Rows that are **deleted** do no harm, even the row inside the cursor, because the query compares values. An **edited sort key** does: if somebody corrects the time of a contact from 14:05 to 14:30 while you read, it moves past your clip and you may see it twice or not at all. Prefer sort keys that never change, such as the time the row was created.'] } }
        ]
      },
      {
        title: 'know what a cursor cannot do',
        body: [
          'A cursor cannot **jump to page 7**, because page 7 begins after a row that nobody has read yet. It also gives no **total** and no "page 3 of 40".',
          'You have choices. Let people jump by a **value**: "show contacts before 1 December" is a cursor made from a date. Show "more than 1,000" instead of an exact total. Keep a counter that is updated on writes, or use the database\'s estimate. An exact `COUNT(*)` of the million rows took about 3.6 ms here, and the cost grows with the table and the filter.',
          { table: { title: 'Which one?', head: ['Need', 'Better choice'], rows: [['Feed or log that grows while read', 'Cursor'], ['Very long list, "load more"', 'Cursor'], ['Admin table with page numbers', 'Offset, if the data is small or still'], ['Export or sync job reading everything', 'Cursor'], ['Ranking that changes all the time', 'Neither alone: freeze a snapshot of ids'], ['A few hundred rows that rarely change', 'Offset, or send them all']] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The browser side' },
      '**Append, do not replace**, and remember which ids are on the screen. A retry, or an edited time, can deliver a row twice.',
      '**New contacts** should not push the text while somebody reads. Fetch those newer than the first row, hold them, and show a button: "3 new contacts". The reader decides when the list moves.',
      '**Races.** When the filter changes, stop the old request with an `AbortController`, and ignore an answer that belongs to an old list. **States:** loading, error with a "Try again" button, and an end message such as "No older contacts". An empty result is its own case.',
      { h3: 'The address and the Back button' },
      'With page numbers, `?page=3` is a link that can be shared, though its content shifts. With cursors, you can put the cursor or a date in the address, such as `?after=…`, using `history.pushState`. A reader who opens one contact and presses Back expects the same list at the same place. The browser may restore the page whole from its back/forward cache. If it does not, you need the loaded items and the scroll position saved, or the reader lands at the top of a short list.',
      { h3: 'Infinite scroll and access' },
      'Endless loading moves the footer away and can trap keyboard users. A **Load more** button is simple and predictable: keep the focus on it, and announce "5 more contacts loaded" in a `role="status"` region. If you do load automatically, the WAI-ARIA **feed** pattern describes it: each item is an `article`, `Page Down` and `Page Up` move between them, and the feed is marked `aria-busy` while it changes.'
    ],
    staffIntro: 'A senior answer goes on to the contract, to lists that are not sorted by time, and to the operation of the thing.',
    staffPoints: [
      { title: 'Promise little in the contract', body: [
        'Say that the cursor is opaque, may expire, and belongs to one filter and sort. Then you can change the storage behind it. The GraphQL connection specification uses the same shape: `first`, `after`, `edges` with a `cursor`, and `pageInfo` with `hasNextPage`.',
        'For a public API, the address of the next page can be given in a `Link` header with `rel="next"`, so that clients do not build it.'
      ] },
      { title: 'Ranked and searched lists', body: [
        'If the order depends on a score that changes, a cursor on the score is shaky: items jump across the clip. Common answers are to store the ranked ids for a short time and page through that snapshot, or to accept some repeats and remove them in the client.',
        { callout: { kind: 'staff', paras: ['State the choice and its price: a snapshot costs memory and goes stale, live ranking repeats and skips.'] } }
      ] },
      { title: 'Protect the database', body: [
        'Cap the page size on the server. Refuse or cap very deep offsets if you offer them at all. Watch the slowest queries with the plan command of your database: `EXPLAIN QUERY PLAN` in SQLite showed `SCAN` for offset and `SEARCH` for the cursor.',
        'Every filter that you offer needs an index that starts with the filtered column and ends with the sort columns.'
      ] },
      { title: 'Choose for the product', body: [
        'A feed that nobody can finish does not need page 400. A list that people work through, such as open orders, may need numbers, totals and a stable position. Ask what the reader does with the list before choosing the technique.'
      ] }
    ],
    walks: [
      { label: 'queries.sql: both ways, and the index', lang: 'sql',
        code: `-- queries.sql: the index serves both directions of the cursor
CREATE INDEX contact_newest ON contact (at DESC, id DESC);

-- page 2 by position
SELECT id, at, callsign, band FROM contact
ORDER BY at DESC, id DESC LIMIT 5 OFFSET 5;

-- page 2 by row: the values come from the last row of page 1
SELECT id, at, callsign, band FROM contact
WHERE (at, id) < ('2026-12-19T14:20:00Z', 108)
ORDER BY at DESC, id DESC LIMIT 5;`,
        notes: [
          'The index keeps entries in the order of the list, so the database can read rows in that order without sorting.',
          'The second query walks from the top of the index and throws five rows away. The third **searches** for the pair and reads from there.',
          'In the lab the plan said `SEARCH contact USING INDEX contact_newest (at<?)` for the third query and `SCAN` for the second.'
        ] },
      { label: 'cursor.js: opaque, versioned and signed', lang: 'js',
        code: `// cursor.js: an opaque, versioned and signed "after this row"
import { createHmac, timingSafeEqual } from 'node:crypto';

const sign = (text, key) => createHmac('sha256', key).update(text).digest('base64url');

export function encodeCursor(row, band, key) {
  const body = Buffer.from(JSON.stringify({ v: 1, at: row.at, id: row.id, band })).toString('base64url');
  return body + '.' + sign(body, key);
}

export function decodeCursor(token, band, key) {
  const [body, mac, more] = String(token).split('.');
  const good = Buffer.from(sign(body ?? '', key));
  const given = Buffer.from(mac ?? '');
  if (more !== undefined || given.length !== good.length || !timingSafeEqual(given, good)) throw new Error('bad cursor');
  const c = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (c.v !== 1) throw new Error('old cursor');
  if (c.band !== band) throw new Error('cursor belongs to another filter');
  return { at: c.at, id: c.id };
}`,
        notes: [
          'The body holds the version, the sort values and the filter. The signature is an HMAC: only somebody with the key can make one.',
          'The signature is checked **before** the body is read. `timingSafeEqual` compares without giving away how many characters matched.',
          'The server turns each thrown error into a `400` answer. The client then reloads from the top.',
          'The cursor for contact 108 came out 119 characters long.'
        ] },
      { label: 'page.js: one page, forwards or backwards', lang: 'js',
        code: `// page.js: one page of the logbook, newest first
import { encodeCursor, decodeCursor } from './cursor.js';

export function getPage(db, { after, before, band = null, limit = 5 }, key) {
  const size = Math.min(Math.max(Math.trunc(limit) || 5, 1), 100);
  const from = before ?? after; // if both are sent, before wins
  const where = [], values = [];
  if (band) { where.push('band = ?'); values.push(band); }
  if (from) {
    const c = decodeCursor(from, band, key);
    where.push(before ? '(at, id) > (?, ?)' : '(at, id) < (?, ?)');
    values.push(c.at, c.id);
  }
  const order = before ? 'at ASC, id ASC' : 'at DESC, id DESC';
  const sql = 'SELECT id, at, callsign, band FROM contact' +
    (where.length ? ' WHERE ' + where.join(' AND ') : '') +
    ' ORDER BY ' + order + ' LIMIT ?';
  const rows = db.prepare(sql).all(...values, size + 1);
  const hasMore = rows.length > size;
  const items = rows.slice(0, size);
  if (before) items.reverse();
  const cursorOf = row => row && encodeCursor(row, band, key);
  return {
    items,
    hasMore,
    startCursor: cursorOf(items[0]) ?? null,
    endCursor: cursorOf(items.at(-1)) ?? null
  };
}`,
        notes: [
          'Only fixed pieces of text are joined into the SQL. Every value travels as a `?` parameter.',
          'The page size is forced between 1 and 100, whatever the caller asks.',
          'For `before` the order is turned round and the rows are reversed, so the answer is always newest first. `hasMore` then means "there are even newer ones".',
          'A real band filter would want its own index on `(band, at, id)`.'
        ] },
      { label: 'feed.js: the list in the browser', lang: 'js',
        code: `// feed.js: the client side of the list, without any framework
export function createFeed(fetchPage, render) {
  const state = { items: [], endCursor: null, startCursor: null, hasMore: true, status: 'idle', waiting: [] };
  const seen = new Set();
  let controller = null;
  const fresh = list => list.filter(c => !seen.has(c.id) && seen.add(c.id));
  const set = patch => { Object.assign(state, patch); render(state); };

  async function loadMore() {
    if (state.status === 'loading' || !state.hasMore) return;
    const mine = controller = new AbortController();
    set({ status: 'loading' });
    try {
      const page = await fetchPage({ after: state.endCursor, signal: mine.signal });
      if (mine !== controller) return;
      set({
        items: [...state.items, ...fresh(page.items)],
        startCursor: state.startCursor ?? page.startCursor,
        endCursor: page.endCursor ?? state.endCursor,
        hasMore: page.hasMore,
        status: 'idle'
      });
    } catch (error) {
      if (mine === controller && error.name !== 'AbortError') set({ status: 'error' });
    }
  }

  async function checkNew() {
    if (!state.startCursor) return;
    const mine = controller;
    const page = await fetchPage({ before: state.startCursor, signal: mine.signal });
    if (mine !== controller || !page.items.length) return;
    set({ startCursor: page.startCursor, waiting: [...fresh(page.items), ...state.waiting] });
  }

  const showNew = () => set({ items: [...state.waiting, ...state.items], waiting: [] });

  function reset() {
    controller?.abort();
    controller = null;
    seen.clear();
    set({ items: [], endCursor: null, startCursor: null, hasMore: true, status: 'idle', waiting: [] });
    return loadMore();
  }

  return { state, loadMore, checkNew, showNew, reset };
}`,
        notes: [
          '`fetchPage` is given from outside, so the logic can be tested without a network. It would call `fetch` with the `signal` and throw for a failed status.',
          '`mine !== controller` catches an answer that arrives after `reset`, for example after a change of band.',
          '`fresh` drops ids that are already known. `checkNew` returns at most one page; if more arrived, the next call gets the rest.'
        ] },
      { label: 'page.test.js: the cases as tests', lang: 'js',
        code: `// page.test.js: run with node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { getPage } from './page.js';

const times = ['14:02', '14:05', '14:07', '14:11', '14:13', '14:16',
  '14:20', '14:20', '14:24', '14:27', '14:31', '14:34'];
const add = (db, id, t) => db.prepare('INSERT INTO contact VALUES (?,?,?,?)')
  .run(id, '2026-12-19T' + t + ':00Z', 'Q' + id, '40m');
function logbook() {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE contact (id INTEGER PRIMARY KEY, at TEXT, callsign TEXT, band TEXT)');
  times.forEach((t, i) => add(db, 101 + i, t));
  return db;
}

test('the cursor continues after the same row', () => {
  const db = logbook();
  const first = getPage(db, {}, 'k');
  add(db, 113, '14:36');
  add(db, 114, '14:37');
  db.exec('DELETE FROM contact WHERE id = 108'); // the row in the cursor
  const ids = q => getPage(db, q, 'k').items.map(c => c.id);
  assert.deepEqual(ids({ after: first.endCursor }), [107, 106, 105, 104, 103]);
  assert.deepEqual(ids({ before: first.startCursor }), [114, 113]);
});`,
        notes: [
          'An in-memory database makes the test quick and independent.',
          'The test inserts, deletes the very row the cursor was made from, and still expects 107 to 103.',
          'Five tests like this were run for the guide, also for the gaps of offset, the refused cursors and the late answer. All passed on Node 26.15.1.'
        ] }
    ],
    demos: [
      {
        title: 'A live logbook',
        intro: 'Load a page, let contacts arrive or delete one, then load the next page. Switch between offset and cursor and compare.',
        markup: `<div class="demo-controls"><label>Way <select class="lb-way"><option value="offset">offset</option><option value="cursor">cursor</option></select></label><button type="button" class="lb-next">Load next 5</button><button type="button" class="lb-new">2 new contacts</button><button type="button" class="lb-del">Delete #111</button><button type="button" class="lb-reset">Start again</button></div>
          <div class="demo-stage"><ol class="lb-list" aria-label="Contacts on the screen"></ol></div><p class="demo-readout lb-read" aria-live="polite"></p>`,
        css: '.lb-list{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:0;padding:0}.lb-list li{border:1px solid currentColor;border-radius:6px;padding:2px 8px;font-family:ui-monospace,Menlo,monospace}.lb-list li.is-twice{color:#f87171;font-weight:700}:root[data-theme="light"] .lb-list li.is-twice{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let server, shown, last, newest;
          function load() {
            const way = $('.lb-way').value;
            let rows;
            if (way === 'offset') rows = server.slice(shown.length, shown.length + 5);
            else rows = server.filter(id => last === null || id < last).slice(0, 5);
            if (newest === null && rows.length) newest = rows[0];
            if (rows.length) last = rows[rows.length - 1];
            shown = shown.concat(rows);
            draw(rows.length ? 'Loaded ' + rows.length + '.' : 'No older contacts.');
          }
          function draw(text) {
            const seen = new Set(), twice = [];
            G.put($('.lb-list'), shown.map(id => {
              const again = seen.has(id);
              if (again) twice.push('#' + id);
              seen.add(id);
              return G.el('li', { class: again ? 'is-twice' : null }, '#' + id + (again ? ' again' : ''));
            }));
            const low = Math.min(...shown);
            const missed = server.filter(id => id > low && id < newest && !seen.has(id)).map(id => '#' + id);
            G.put($('.lb-read'), text + ' Shown twice: ' + (twice.join(', ') || 'none') + '. Missed: ' + (missed.join(', ') || 'none') + '.');
          }
          function reset() {
            server = [112, 111, 110, 109, 108, 107, 106, 105, 104, 103, 102, 101];
            shown = []; last = null; newest = null;
            load();
          }
          $('.lb-next').addEventListener('click', load);
          $('.lb-new').addEventListener('click', () => {
            const top = Math.max(...server);
            server = [top + 2, top + 1].concat(server);
            draw('Arrived: #' + (top + 1) + ' and #' + (top + 2) + '.');
          });
          $('.lb-del').addEventListener('click', () => {
            const there = server.includes(111);
            server = server.filter(id => id !== 111);
            draw(there ? 'Deleted #111 on the server.' : '#111 is already deleted.');
          });
          $('.lb-reset').addEventListener('click', reset);
          $('.lb-way').addEventListener('change', reset);
          reset();
        },
        read: 'The ids rise with time here, so the cursor is modelled by the id alone. Try offset with 2 new contacts, then Load next: #109 and #108 come again. Start again, delete #111 and load: #107 is missed. A deleted contact that was already loaded stays on the screen.'
      },
      {
        title: 'Break the tie',
        intro: '#107 and #108 were both logged at 14:20. Choose the condition for "the next page" and read the whole log in pages of five.',
        markup: `<div class="demo-controls"><label>Next page where <select class="tb-how"><option value="lt">time is earlier</option><option value="le">time is earlier or equal</option><option value="pair">(time, id) is smaller</option></select></label></div>
          <div class="demo-stage"><ol class="tb-pages"></ol></div><p class="demo-readout tb-read" aria-live="polite"></p>`,
        css: '.tb-pages{margin:0;padding-left:1.4em;font-family:ui-monospace,Menlo,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const at = ['14:02', '14:05', '14:07', '14:11', '14:13', '14:16', '14:20', '14:20', '14:24', '14:27', '14:31', '14:34'];
          const rows = at.map((t, i) => ({ id: 101 + i, t })).reverse();
          function draw() {
            const how = $('.tb-how').value, pages = [];
            let last = null;
            while (pages.length < 6) {
              const page = rows.filter(r => last === null || (how === 'lt' ? r.t < last.t : how === 'le' ? r.t <= last.t : r.t < last.t || (r.t === last.t && r.id < last.id))).slice(0, 5);
              if (!page.length) break;
              pages.push(page);
              last = page[page.length - 1];
              if (page.length < 5) break;
            }
            G.put($('.tb-pages'), pages.map(p => G.el('li', {}, p.map(r => '#' + r.id + ' ' + r.t).join(', '))));
            const all = pages.flat().map(r => r.id), once = new Set(all);
            const missed = rows.filter(r => !once.has(r.id)).map(r => '#' + r.id);
            G.put($('.tb-read'), pages.length + ' pages. Missed: ' + (missed.join(', ') || 'none') + '. Shown more than once: ' + (all.length - once.size) + '.');
          }
          $('.tb-how').addEventListener('change', draw);
          draw();
        },
        read: '"Earlier" loses #107, which shares its minute with the last row of page 1. "Earlier or equal" repeats the last row of every page. Only the pair gives each of the 12 contacts exactly once.'
      }
    ],
    mistakes: [
      { wrong: 'Page numbers are fine, the list only changes a little.', right: 'One insert above the position already repeats a row, and one delete hides a row.' },
      { wrong: 'The timestamp is enough as a cursor.', right: 'Ties lose or repeat rows. Add a unique id and compare the pair.' },
      { wrong: 'The cursor is encoded, so users cannot read or change it.', right: 'Base64url is not secrecy. Validate the values, and sign if forging matters.' },
      { wrong: 'Keyset queries are fast, no index needed.', right: 'Without a matching index the database reads and sorts everything.' },
      { wrong: 'I compute `hasMore` with `COUNT(*)` on each request.', right: 'Ask for one row more than the page size.' },
      { wrong: 'Keep the old cursor when the filter changes.', right: 'A cursor belongs to one filter and sort. Start again from the top.' },
      { wrong: 'New items should appear at the top immediately.', right: 'Hold them and offer a button, so the text does not move under the reader.' }
    ],
    say: [
      'For a feed I would use cursor pagination. With offset the client asks for a position, and positions move when rows are inserted or deleted, so the reader sees duplicates or silently misses rows. A deep offset also costs time, because the skipped rows still have to be produced.',
      'I would sort by created time and id, send the last pair back as an opaque cursor, and query for rows smaller than that pair, with an index on the same two columns. I would ask for one extra row to know whether there is more.',
      'In the client I append, deduplicate by id, abort on filter changes, and hold new items behind a button. I would offer Load more, which is easier to use than pure infinite scroll.',
      'If the product needs page numbers or jumping, for example an admin table of modest size, offset is reasonable, and I would say so.'
    ],
    follow: [
      ['The row in the cursor was deleted. Does paging break?', 'Not if the cursor holds the sort values, because the query only compares them. It does break if the server first looks up the row by its id to find the values, so I would put the values in the cursor.'],
      ['The product wants "page 3 of 500" on a huge table. What do you say?', 'I would ask what people do with page 500. Usually they want search or a date filter. If numbers are essential, I offer offset for the first pages, cap the depth, and show an estimated total.'],
      ['How do you paginate by likes, which change constantly?', 'A live sort by a changing value repeats and skips however it is paged. I would take a snapshot of the ranked ids for the session and page through it, and accept that it is a little old.'],
      ['How do you keep the position when the reader presses Back?', 'I keep the loaded items and scroll position in memory or `sessionStorage`, keyed by the address, and restore them. If the browser restores the page from its back/forward cache, nothing needs doing. I test both paths.'],
      ['Should new items be pushed by a WebSocket instead?', 'Pushing is about how you learn of new items, not how you page old ones. A push or a poll can add to the waiting list, and the cursor still pages backwards. Deduplicate by id where the two meet.']
    ],
    quiz: [
      ['Page size 5. Page 1 is on screen, then 2 new rows arrive. What does `OFFSET 5` return?', 'Two rows again: the last two of page 1, followed by three new ones for you.'],
      ['Page size 5, page 1 is 112 to 108, then #111 is deleted. Which contact does offset page 2 miss?', '#107. It moved into the first five places, which are skipped.'],
      ['Contacts 107 and 108 share a time, and the cursor is that time with `<`. What happens?', '#107 is skipped, because it is not earlier than 14:20.'],
      ['You ask for 6 rows for a page of 5 and get 4. What is `hasMore`?', 'False. There is no extra row, so this is the last page, with 4 items.'],
      ['Why does the cursor hold the band filter?', 'So that the server can refuse it when the filter has changed, instead of returning a wrong piece of another list.'],
      ['The last page of a million rows: why is offset so much slower than a cursor?', 'Offset steps over 999,980 entries first. The cursor searches the index for its values and starts there.'],
      ['Which needs offset more: a chat history or a small admin table with page links?', 'The admin table. Numbered jumping is its purpose, and it is small enough for offset to be cheap.']
    ],
    takeaways: [
      'Offset remembers a count; a cursor remembers a row.',
      'Inserts above the position repeat rows, and deletes above it hide rows.',
      'The cost of an offset grows with its depth.',
      'Sort by time plus a unique id and compare both, with an index to match.',
      'Treat the cursor as opaque, versioned and untrusted input.',
      'Ask for one row extra to learn whether there is more.',
      'In the client, deduplicate, abort old requests and hold new items behind a button.',
      'Page numbers, jumping and totals are the price of cursors; choose by what readers do.'
    ],
    related: ['rest-vs-graphql-frontend', 'news-feed-client-data-layer', 'url-driven-search-filters', 'realtime-polling-sse-ws', 'big-o-basics'],
    staff: [
      'Keep the cursor contract small so that storage can change.',
      'Cap page size and offset depth on the server.',
      'Index every offered filter together with the sort columns.',
      'For ranked lists, decide between snapshot and live order and name the price.'
    ],
    sources: [
      ['SQLite: Row values, scrolling window queries', 'https://www.sqlite.org/rowvalue.html'],
      ['SQLite: EXPLAIN QUERY PLAN', 'https://www.sqlite.org/eqp.html'],
      ['PostgreSQL: LIMIT and OFFSET', 'https://www.postgresql.org/docs/current/queries-limit.html'],
      ['PostgreSQL: Row constructor comparison', 'https://www.postgresql.org/docs/current/functions-comparisons.html'],
      ['PostgreSQL: Indexes and ORDER BY', 'https://www.postgresql.org/docs/current/indexes-ordering.html'],
      ['Node.js: node:sqlite', 'https://nodejs.org/api/sqlite.html'],
      ['RFC 4648: base64url', 'https://www.rfc-editor.org/rfc/rfc4648'],
      ['RFC 8288: Web Linking', 'https://www.rfc-editor.org/rfc/rfc8288'],
      ['GraphQL Cursor Connections Specification', 'https://relay.dev/graphql/connections.htm'],
      ['WAI-ARIA APG: Feed pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/feed/'],
      ['MDN: AbortController', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController'],
      ['MDN: History pushState', 'https://developer.mozilla.org/en-US/docs/Web/API/History/pushState'],
      ['web.dev: Back/forward cache', 'https://web.dev/articles/bfcache']
    ],
    portal: {
      good: [
        'Offset counts rows, so live inserts and deletes cause duplicates and gaps, and deep offsets get slower.',
        'Use an opaque cursor over `(created_at, id)` with a matching index and `limit + 1`; in the client deduplicate by id.'
      ],
      code: { lang: 'sql', tags: ['api', 'database', 'performance'], src: "SELECT * FROM contact\nWHERE (at, id) < (?, ?)\nORDER BY at DESC, id DESC\nLIMIT 21;" }
    }
  });
})();
