(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('offset-vs-cursor-pagination', {
    schema: 3,
    id: 'offset-vs-cursor-pagination',
    track: 'design',
    order: 8,
    level: 'Easy',
    title: 'Offset vs cursor pagination, and which one a feed needs',
    concepts: ['api', 'architecture', 'performance', 'database'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain why page numbers go wrong in a feed, and how a cursor solves it.',
    ask: ['How do **offset** and **cursor** pagination work?', 'Why does a changing list show **duplicates** and **gaps** with page numbers?', 'Why does a cursor need a **unique second value**?', 'What can a cursor **not** do, and what then?'],
    plain: 'There are 100,000 posts. You load 20 at a time. How do you tell the server where to go on?',
    start: {
      know: 'You know arrays, `slice`, and how to load data with `fetch`.',
      need: 'There are only two ways to say where you are: "I have seen **20 entries**", or "the last one I saw was **this one**". The whole guide is about this difference.'
    },
    words: [
      ['Pagination', 'Loading a long list in pieces.'], ['Limit', 'How many entries one piece has.'], ['Offset', 'How many entries should be skipped.'], ['Cursor', 'A mark: go on after this entry.'], ['Tie', 'Two entries with the same value, for example the same time.'], ['Tie-breaker', 'A second value that decides then, usually the id.'], ['Index', 'A sorted directory in the database.'], ['Infinite scroll', 'More is loaded when you come to the end.']
    ],
    big: [
      { figure: 'two' },
      { table: { title: 'Compared', head: ['', 'Offset', 'Cursor'], rows: [['You say', '"Skip 20"', '"After post 81"'], ['New posts arrive', 'Duplicates and gaps', 'No problem'], ['Page 5,000', 'Slow', 'As fast as page 1'], ['Jump to page 7', 'Yes', 'No'], ['Good for', 'Tables with page numbers', 'Feeds, chats, long lists']] } }
    ],
    lesson: [
      {
        title: 'Offset: skip some',
        body: [
          { word: ['Pagination', 'Nobody loads 100,000 entries at once.'] },
          { word: ['Limit', 'Often 20 or 50.'] },
          { word: ['Offset', 'Page 1 skips 0, page 2 skips 20, page 3 skips 40.'] },
          { play: { id: 'off', title: 'Try it: offset with slice', wait: 100, js: "const posts = ['P9', 'P8', 'P7', 'P6', 'P5', 'P4', 'P3', 'P2', 'P1'];   // newest first\nconst limit = 3;\n\nfunction page(n) {\n  const offset = (n - 1) * limit;\n  return posts.slice(offset, offset + limit);\n}\n\nconsole.log(page(1).join(' '));\nconsole.log(page(2).join(' '));\nconsole.log(page(3).join(' '));", task: 'Set `limit` to 4. What is on the last page?' } },
          'It is simple and has a great advantage: you can jump directly to page 7. In the database it says: `ORDER BY created DESC LIMIT 20 OFFSET 40`.',
          { think: { q: 'How do you calculate the offset for page 6 with 20 entries per page?', a: '(6 − 1) × 20 = 100.' } }
        ]
      },
      {
        title: 'Why it goes wrong in a feed',
        body: [
          'While you are reading page 1, somebody writes a new post. It comes to the **top**, and everything moves down by one.',
          { stepper: 'dup' },
          'So you see post P7 **twice**. If a post is deleted, the opposite happens: everything moves up, and you **miss** one.',
          { demo: 0 },
          'The reason: an offset counts **positions**. But positions change.',
          { think: { q: 'Which one is worse: the duplicate or the gap?', a: 'The gap. The user notices a duplicate. They never learn about a missing post.' } }
        ]
      },
      {
        title: 'Cursor: go on after this one',
        body: [
          { word: ['Cursor', 'The server sends it with each piece. You send it back for the next one.'] },
          { play: { id: 'cur', title: 'Try it: the same feed with a cursor', wait: 100, js: "let posts = [9, 8, 7, 6, 5, 4, 3, 2, 1];   // ids, newest first\nconst limit = 3;\n\nfunction next(after) {\n  const rest = after === null ? posts : posts.filter(id => id < after);\n  const items = rest.slice(0, limit);\n  return { items, cursor: items.at(-1) };\n}\n\nconst first = next(null);\nconsole.log('piece 1:', first.items.join(' '), '| cursor', first.cursor);\n\nposts = [11, 10, ...posts];   // two new posts\n\nconst second = next(first.cursor);\nconsole.log('piece 2:', second.items.join(' '), '| cursor', second.cursor);", task: 'Delete post 7 before the second piece with `posts = posts.filter(id => id !== 7)`. Does it still work?' } },
          'The new posts change nothing: "smaller than 7" remains "smaller than 7". It even works if post 7 itself is deleted, because only the **value** is compared.',
          { think: { q: 'How does the user see the two new posts?', a: 'Not in the middle of the list. You show a button at the top: "2 new posts". A click loads from the beginning again.' } }
        ]
      },
      {
        title: 'Why time alone is not enough',
        body: [
          'Feeds are sorted by time. So is the time a good cursor? Not quite.',
          { word: ['Tie', 'Two posts can have the same time, for example 10:00:00.'] },
          { figure: 'tie' },
          'If the piece ends exactly between the two, "earlier than 10:00" skips the second one. It never appears.',
          { word: ['Tie-breaker', 'So you sort by time **and** id, and the cursor contains both.'] },
          { lines: { title: 'The question to the database', lang: 'sql', rows: [
            ['SELECT * FROM posts', 'Take the posts.'],
            ['WHERE (created, id) < (?, ?)', 'Earlier, or at the same time with a smaller id.'],
            ['ORDER BY created DESC, id DESC', 'Newest first. In the same order as the comparison.'],
            ['LIMIT 21', 'One more than we show. Why comes in a moment.']
          ] } },
          { think: { q: 'Why does the id suit as the second value?', a: 'It exists only once. So the order is always clear, and nothing can lie "between".' } }
        ]
      },
      {
        title: 'Build the cursor yourself',
        body: [
          'The server makes one text out of time and id, so that the page does not have to know what is inside. Making and reading takes only a few lines:',
          { play: { id: 'token', title: 'Try it: cursor there and back', task: 'Change one letter in the text. What should the server do then?', js: "function pack(post) {\n  return btoa(JSON.stringify({ t: post.created, id: post.id }));      // text out of the two values\n}\nfunction unpack(text) {\n  try {\n    const c = JSON.parse(atob(text));\n    if (typeof c.t !== 'number' || !Number.isInteger(c.id)) throw new Error();\n    return c;\n  } catch {\n    return null;                                                     // broken or changed: answer 400\n  }\n}\n\nconst cursor = pack({ created: 1830000000, id: 81 });\nconsole.log(cursor);\nconsole.log(JSON.stringify(unpack(cursor)));\nconsole.log(unpack('abc'));" } },
          'Why the effort? Because nobody should build on the inside. If the page sent `?after=81`, somebody would soon calculate `81 - 20` themselves. Then you could never change the sorting. With an unreadable text you stay free.',
          '`btoa` is **not encryption**. Everybody can read it. So nothing secret may be in it, and the server must check the values before it uses them.',
          'The filter also belongs to the cursor. If somebody searches for "red" and then sends the same cursor with "blue", the place no longer fits. Good servers put the filter in and refuse a cursor that does not match.',
          { think: { q: 'A cursor comes from a post that has been deleted meanwhile. What does the server answer?', a: 'Simply the next entries. It only compares values, `(created, id) < (…)`. The post itself is not needed.' } }
        ]
      },
      {
        title: 'Is there more? And how fast?',
        body: [
          'How do you know whether you need the button "Load more"? Counting all rows is slow. The trick: **ask for one more than you need.**',
          { play: { id: 'one', title: 'Try it: one more', wait: 100, js: "function piece(rows, limit) {\n  // rows: the database was asked for limit + 1\n  const hasMore = rows.length > limit;\n  return { items: rows.slice(0, limit), hasMore };\n}\n\nconsole.log(JSON.stringify(piece([5, 4, 3, 2], 3)));\nconsole.log(JSON.stringify(piece([1, 0], 3)));", task: 'What happens with exactly three rows?' } },
          { word: ['Index', 'With it, the database jumps directly to the right place, as you do in a dictionary.'] },
          'With a cursor, page 5,000 is therefore as fast as page 1. With an offset, the database must first run through 100,000 rows and throw them away.',
          { demo: 1 },
          { think: { q: 'The user asks for `?page=999999`. What does this mean for the server with an offset?', a: 'A lot of work for nothing. So limit the largest page.' } }
        ]
      },
      {
        title: 'See the difference in the database',
        body: [
          '"The offset is slow" is easy to say. Let us count which rows the database has to touch. An index is a sorted list, as in a book:',
          { play: { id: 'rows', title: 'Try it: how many rows are touched?', task: 'From which page on does it become painful for you?', js: "const total = 1_000_000, limit = 20;\n\nfunction withOffset(page) {\n  const offset = (page - 1) * limit;\n  return offset + limit;                    // walk over all skipped rows, then read 20\n}\nfunction withCursor() {\n  const steps = Math.ceil(Math.log2(total)); // halve the sorted list until we are there\n  return steps + limit;                     // then read 20\n}\n\nfor (const page of [1, 100, 5000, 50000]) {\n  console.log('page', String(page).padEnd(6), 'offset:', String(withOffset(page)).padEnd(8), 'cursor:', withCursor());\n}" } },
          'With an offset, the database walks through the sorted list and counts: 1, 2, 3 … It cannot jump to number 100,000, because the index is sorted by time and not numbered. With a cursor it knows the **value** and finds the place in about 20 steps.',
          'This only works if the index fits the sorting exactly: `CREATE INDEX ON posts (created DESC, id DESC)`. Without it, the database sorts a million rows for each request, and the cursor does not help at all.',
          'The same applies to the number of pages. "Page 3 of 50,000" needs a `COUNT(*)` over everything. For large tables, show "more than 10,000" or leave the number out.',
          { think: { q: 'You filter by category as well. What must the index look like?', a: '`(category, created DESC, id DESC)`. First the column with "equal", then the ones for sorting. Then all rows of a category lie next to each other, already sorted.' } }
        ]
      },
      {
        title: 'In the browser, and choosing',
        body: [
          'The answer of the server looks like this:',
          { code: { label: 'a piece with a cursor', lang: 'json', src: '{\n  "items": [{ "id": 81, "text": "…" }],\n  "nextCursor": "eyJ0IjoxNzM…",\n  "hasMore": true\n}', notes: ['**`nextCursor`** is usually a text that nobody should understand. Send it back unchanged.', 'It is **not secret**. The server must check it like any other input.'] } },
          'In your code, take care of these points:',
          { list: ['Attach the new entries to the end.', 'If an id is already there, leave it out.', 'If the filter changes, begin again **without** a cursor.', 'Do not load twice at the same time.'] },
          { word: ['Infinite scroll', 'Comfortable, but nobody reaches the footer any more. A button "Load more" is often better.'] },
          'And when is an offset right? For tables in an admin area: a few hundred rows, few changes, and people want to jump to page 7.',
          { think: { q: 'Your boss wants page numbers for 10 million rows. What do you suggest?', a: 'Ask what they are needed for. Nobody looks at page 400,000. Usually a search or a filter by date helps more.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Sorting by likes', body: [
        'Likes change all the time, so an entry can jump past the cursor. Then the server makes a fixed list of ids for a visit, and you page through this list.'
      ] },
      { title: 'Going back', body: [
        'For "Previous", the server turns around the comparison and the order, and turns the result round again at the end. In an endless list you do not need it, because everything stays in the page.'
      ] },
      { title: 'The way back to the list', body: [
        'The user opens a post and presses Back. They want to be at the same place. So keep the loaded entries, for example in TanStack Query, and the position.'
      ] },
      { title: 'Other names', body: [
        'The technique with "smaller than the last value" is also called **keyset pagination** or **seek method**.'
      ] }
    ],
    walk: [
      'The whole thing in React, with `useInfiniteQuery` from TanStack Query:',
      { code: { label: 'Feed.jsx', lang: 'jsx', src: "function Feed() {\n  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, error } = useInfiniteQuery({\n    queryKey: ['posts'],\n    initialPageParam: null,\n    queryFn: async ({ pageParam }) => {\n      const query = pageParam ? '?after=' + encodeURIComponent(pageParam) : '';\n      const res = await fetch('/api/posts' + query);\n      if (!res.ok) throw new Error('Status ' + res.status);\n      return res.json();\n    },\n    getNextPageParam: last => (last.hasMore ? last.nextCursor : undefined)\n  });\n\n  if (error) return <p role=\"alert\">Could not be loaded.</p>;\n  const posts = data?.pages.flatMap(p => p.items) ?? [];\n\n  return (\n    <>\n      <ul>{posts.map(p => <li key={p.id}>{p.text}</li>)}</ul>\n      {hasNextPage && (\n        <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>\n          {isFetchingNextPage ? 'Loading…' : 'Load more'}\n        </button>\n      )}\n    </>\n  );\n}", notes: [
        '**`initialPageParam: null`**: the first piece has no cursor.',
        '**`getNextPageParam`** takes the cursor out of the last answer. `undefined` means: there is nothing more.',
        '**`encodeURIComponent`**, because the cursor can contain special characters.',
        '**`flatMap`** makes one list out of the pieces.',
        '**`disabled`** prevents loading twice.'
      ] } }
    ],
    mistakes: [
      { wrong: 'Page numbers for a feed.', right: 'New posts move everything. Take a cursor.' },
      { wrong: 'Only the time as a cursor.', right: 'Time and id, because times can be equal.' },
      { wrong: 'Counting all rows to know whether there is more.', right: 'Ask for one entry more than you need.' },
      { wrong: 'Keeping the cursor when the filter changes.', right: 'It belongs to one filter. Begin again.' },
      { wrong: 'Putting new posts at the top while somebody is reading.', right: 'Show a button "2 new posts".' },
      { wrong: 'A cursor without a matching index.', right: 'Create an index on exactly the columns of the sorting, for example `(created, id)`.' }
    ],
    say: [
      'With an offset I say how many entries to skip. That is simple, and I can jump to a page. But if new entries arrive in between, positions move, and the user sees duplicates or misses something.',
      'With a cursor I say after which entry to go on. Inserting and deleting do no harm, and with a matching index a deep piece is as fast as the first one.',
      'The cursor contains the time and the id, because times can be equal. I ask for one entry more to see whether there is more. For feeds I take cursors, for small tables with page numbers an offset.'
    ],
    follow: [
      ['The post in the cursor was deleted. Does it break?', 'No, as long as the cursor contains the values and not only the id. Only a comparison is made.'],
      ['Why is the cursor often an unreadable text?', 'So that clients do not rely on its content. Then the server can change it later.'],
      ['How do you show "page 3 of 500" with a cursor?', 'Not at all. That is the price. I could estimate the total and offer a search or a date.'],
      ['How do you load automatically when scrolling?', 'With an `IntersectionObserver` on an element at the end of the list. In addition I keep a button for the keyboard.']
    ],
    quiz: [
      ['Page 4, 25 per page. What is the offset?', '75.'],
      ['A new post arrives between page 1 and 2. What do you see with an offset?', 'One entry twice.'],
      ['One is deleted. What happens?', 'You miss one.'],
      ['Why is the id in the cursor as well?', 'Because two entries can have the same time.'],
      ['How do you find out cheaply whether there is more?', 'Ask for one entry more.'],
      ['What can a cursor not do?', 'Jump to a certain page.'],
      ['Is a Base64 cursor secret?', 'No. Everybody can read it. The server checks it like any input.']
    ],
    takeaways: [
      'Offset counts positions. Cursor remembers an entry.',
      'If the list changes, an offset gives duplicates and gaps.',
      'Cursor = time + id, with the same sorting.',
      'One more than needed tells you whether there is more.',
      'Feed: cursor. Small table with page numbers: offset.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 170', title: 'Position or entry',
        desc: 'Offset: skip 3, then take the next 3. Cursor: go to P7, then take the next 3.',
        caption: 'Above we count. Below we look for one certain entry.',
        svg: `${T(8, 20, 'offset 3', 'd-bold')}${['P9', 'P8', 'P7', 'P6', 'P5', 'P4'].map((t, i) => B(8 + i * 58, 30, 52, 38, i < 3 ? 'f-grey' : 'f-green', t)).join('')}${T(8, 104, 'after P7', 'd-bold')}${['P9', 'P8', 'P7', 'P6', 'P5', 'P4'].map((t, i) => B(8 + i * 58, 114, 52, 38, i < 2 ? 'f-grey' : i === 2 ? 'f-yellow' : 'f-green', t)).join('')}`
      },
      {
        id: 'tie', viewBox: '0 0 360 180', title: 'Two posts at the same time',
        desc: 'Posts 52 and 51 are both from 10:00. The piece ends after 52. "Earlier than 10:00" skips 51.',
        caption: 'With time and id, 51 is found.',
        svg: `${[['10:05', '53'], ['10:00', '52'], ['10:00', '51'], ['09:58', '50']].map(([t, id], i) => B(8, 8 + i * 42, 150, 34, i === 1 ? 'f-yellow' : i === 2 ? 'f-red' : 'f-grey', t + '  id ' + id)).join('')}${T(172, 72, 'last one seen', 'd-dim d-small')}${T(172, 114, 'lost with time alone', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'dup', viewBox: '0 0 360 120', title: 'How the duplicate arises',
        desc: 'Page 1 shows P9, P8, P7. A new post P10 moves everything. Page 2 begins at position 4, which is now P7.',
        svg: frames([
          ['Page 1: skip 0, take 3. You see P9, P8, P7.', `${['P9', 'P8', 'P7', 'P6', 'P5', 'P4'].map((t, i) => B(6 + i * 50, 40, 46, 44, i < 3 ? 'f-green' : 'f-grey', t)).join('')}`],
          ['A new post, P10, comes to the front. Everything moves one place to the right.', `${['P10', 'P9', 'P8', 'P7', 'P6', 'P5', 'P4'].map((t, i) => B(6 + i * 50, 40, 46, 44, i === 0 ? 'f-yellow' : 'f-grey', t)).join('')}`],
          ['Page 2: skip 3, take 3. But at place 4 there is now P7, which you have already seen.', `${['P10', 'P9', 'P8', 'P7', 'P6', 'P5', 'P4'].map((t, i) => B(6 + i * 50, 40, 46, 44, i === 3 ? 'f-red' : i > 3 && i < 6 ? 'f-green' : 'f-grey', t)).join('')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Read a feed that changes',
        intro: 'Load piece after piece. In between, add or delete posts. Then change to the cursor.',
        markup: `<div class="demo-controls"><label>Kind <select class="oc-k"><option value="o">offset</option><option value="c">cursor</option></select></label><button type="button" class="oc-l">Load 3 more</button><button type="button" class="oc-a">New post</button><button type="button" class="oc-d">Delete the newest</button><button type="button" class="oc-z">Start again</button></div><div class="demo-stage"><p>On the server: <span class="oc-s"></span></p><p>You have read: <b class="oc-v"></b></p></div><p class="demo-readout oc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let posts, seen, newest;
          function draw(t) { $('.oc-s').textContent = posts.map(p => 'P' + p).join(' '); $('.oc-v').textContent = seen.map(p => 'P' + p).join(' ') || 'nothing yet'; G.put($('.oc-r'), t); }
          function reset() { posts = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]; seen = []; newest = 12; draw('Load the first piece.'); }
          $('.oc-l').addEventListener('click', () => {
            const last = seen.at(-1), part = $('.oc-k').value === 'o' ? posts.slice(seen.length, seen.length + 3) : (last === undefined ? posts : posts.filter(p => p < last)).slice(0, 3);
            if (!part.length) return draw('That was the end.');
            const dup = part.filter(p => seen.includes(p)), from = last, gap = from === undefined ? [] : posts.filter(p => p < from && p > part[0]);
            seen.push(...part);
            draw(dup.length ? 'Duplicate: ' + dup.map(p => 'P' + p).join(' ') + ' again.' : gap.length ? 'Gap: ' + gap.map(p => 'P' + p).join(' ') + ' was skipped.' : 'Everything right: ' + part.map(p => 'P' + p).join(' ') + '.');
          });
          $('.oc-a').addEventListener('click', () => { posts.unshift(++newest); draw('P' + newest + ' is new at the front.'); });
          $('.oc-d').addEventListener('click', () => { if (posts.length) draw('P' + posts.shift() + ' was deleted.'); });
          $('.oc-z').addEventListener('click', reset); $('.oc-k').addEventListener('change', reset); reset();
        },
        read: 'With offset: load, add a post, load again. Then: start again, load, delete the newest, load again.'
      },
      {
        title: 'How many rows must the database look at?',
        intro: '20 entries per page.',
        markup: `<div class="demo-controls"><label>Page <input type="range" class="oi-p" min="1" max="5000" value="1"> <span class="oi-v"></span></label></div><div class="demo-stage"><p>Offset: <b class="oi-o"></b> rows</p><p>Cursor: <b class="oi-c"></b> rows</p></div><p class="demo-readout oi-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const p = +$('.oi-p').value; $('.oi-v').textContent = p; G.put($('.oi-o'), (p * 20).toLocaleString('en')); G.put($('.oi-c'), '21'); G.put($('.oi-r'), p < 10 ? 'At the beginning there is no difference that anybody would notice.' : 'The offset throws away ' + ((p - 1) * 20).toLocaleString('en') + ' rows, only to show 20.'); }
          $('.oi-p').addEventListener('input', draw); draw();
        },
        read: '21, because we ask for one more. This holds with a matching index on time and id.'
      }
    ],
    prereqs: [['js-objects-arrays', 'arrays and `slice`'], ['async-js', 'loading with `fetch`'], ['react-basics', 'lists and state']],
    related: ['rest-vs-graphql-frontend', 'news-feed-client-data-layer', 'url-driven-search-filters', 'realtime-polling-sse-ws', 'big-o-basics', 'design-payment-dashboard'],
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
      good: ['Offset counts rows, so live inserts and deletes cause duplicates and gaps, and deep offsets get slower.', 'Use an opaque cursor over `(created_at, id)` with a matching index and `limit + 1`; in the client deduplicate by id.'],
      code: { lang: 'sql', tags: ['api', 'database', 'performance'], src: 'SELECT * FROM posts\nWHERE (created_at, id) < (?, ?)\nORDER BY created_at DESC, id DESC\nLIMIT 21;' }
    }
  });
})();
