(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('infinite-scroll-feed', {
    schema: 3,
    id: 'infinite-scroll-feed',
    track: 'machine',
    order: 25,
    level: 'Hard',
    title: 'Infinite Scroll Feed with IntersectionObserver',
    concepts: ['react', 'IntersectionObserver', 'pagination', 'performance', 'accessibility', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '50 min', needs: ['Loads more near the end', 'No double requests and no duplicates', 'Error with retry, and a clear end', 'Scroll position survives going back'], hints: ['Write down the states of the feed: idle, loading, error, end. Load only when it is idle.', 'Watch an empty element at the end of the list with an `IntersectionObserver` and a `rootMargin`.', 'Create the observer again after each page. It reports only changes, so a short first page would stop the feed.'] },
    goal: 'After this guide you can build a list that loads more by itself, never twice the same, and that still lets people reach the footer and go back.',
    ask: ['How does the server give pages: with a number or with a cursor?', 'Do new entries come in at the top while someone is reading?', 'Is there something important in the footer?', 'Should the position be the same after going back?'],
    plain: 'You scroll down, and shortly before the end more entries appear by themselves. The first version has ten lines and works. Then the reports come: "Some entries are there twice." "After an error it sends requests like mad." "I can never reach the footer." "After Back I am at the top again." What did the ten lines forget?',
    start: {
      know: 'You know lists in React, requests, and that a list can be loaded in pages.',
      need: 'Keep two things apart. The **feed** knows what it has, whether it is loading, and how to go on. The **picture** shows this and only reports: "The end is near." So all difficult cases are in one small piece of code that you can test without a page.'
    },
    words: [
      ['Feed', 'A list that has no fixed end.'], ['IntersectionObserver', 'Reports when an element comes into view.'], ['Sentinel', 'An empty element at the end that is being watched.'], ['rootMargin', 'Report earlier, for example 600 pixels before.'], ['Cursor', 'A bookmark of the server: "go on after this".'], ['Offset', '"Skip 40": shifts if something is added.'], ['State', 'idle, loading, error or end.'], ['Duplicate', 'The same entry twice.'], ['Scroll restoration', 'The browser puts the position back.'], ['aria-disabled', 'Says "not now" without taking the focus away.']
    ],
    big: [
      { figure: 'loop' },
      { ordered: ['Four states.', 'Watch the end.', 'The trap of the short first page.', 'Go on with a cursor.', 'After an error do not hammer.', 'Give back the footer, the focus and the position.'] }
    ],
    lesson: [
      {
        title: 'Four states',
        body: [
          { word: ['Feed', 'Before you think of scrolling: what can the feed be doing?'] },
          { word: ['State', 'Exactly one of four:'] },
          { play: { id: 'states', title: 'Try it: only one request at a time', js: "const pages = { start: { items: ['A', 'B'], next: 'c1' }, c1: { items: ['C'], next: null } };\nlet requests = 0;\nconst load = async cursor => { requests++; return pages[cursor ?? 'start']; };\n\nlet state = 'idle', items = [], cursor = null;\nasync function more() {\n  if (state === 'loading' || state === 'end') return;        // the guard\n  state = 'loading';\n  const page = await load(cursor);\n  items = [...items, ...page.items];\n  cursor = page.next;\n  state = cursor ? 'idle' : 'end';\n}\nasync function main() {\n  await Promise.all([more(), more(), more()]);               // three calls at once\n  console.log(items, state, '| requests:', requests);\n  await more(); await more();\n  console.log(items, state, '| requests:', requests);\n}\nmain();", task: 'Remove the guard. How many requests are there, and what is in the list twice?' } },
          'The guard is a plain variable and not a `useState`. Two calls in the same moment would both still see the old value of a state.',
          { think: { q: 'Why does "end" need a state of its own?', a: 'Otherwise it would go on asking for ever. And people should see: "That was everything."' } }
        ]
      },
      {
        title: 'The whole way of one page',
        body: [
          'Before the details, follow one loading once from the beginning to the end. Then you know where each later problem belongs:',
          { ordered: ['You scroll. The end of the list comes within 600 pixels of the window.', 'The browser tells the observer. It calls `feed.near()`.', 'The feed asks itself: am I `idle`? If it is loading, or at the end, or in an error, it does nothing.', 'It sets the state to `loading` and asks the server: "20 entries after the entry with the cursor `c40`".', 'The answer comes: 20 entries and a new cursor. The entries are added at the bottom, and the state is `idle` again.', 'The end of the list has moved down. It is out of view again. Now everything begins again.'] },
          { table: { title: 'What can go wrong at which step?', head: ['Step', 'Problem', 'Repair in this guide'], rows: [
            ['2', 'the end stays in view, and no report comes', 'create the watcher again after each page'],
            ['3', 'two requests at the same time', 'a plain variable as a guard'],
            ['4', 'entries twice or missing', 'cursor and not offset'],
            ['5', 'an old answer for another filter', 'one feed per filter'],
            ['5', 'an error, and then again and again', 'wait for a press on the button'],
            ['6', 'the footer is never reached', 'stop after three automatic pages']
          ] } },
          'An interviewer sees with this table that you know the traps **before** you write code. Draw it on the board, and then build step by step.',
          { think: { q: 'In which step would the problem lie that the page becomes slower and slower?', a: 'In step 5. Each page adds 20 entries to the DOM, and they stay there. After 50 pages there are 1,000. Then `content-visibility` or a virtual list helps.' } }
        ]
      },
      {
        title: 'Watch the end',
        body: [
          'Formerly one listened to every scroll event and calculated. That is a lot of work for nothing.',
          { word: ['IntersectionObserver', 'The browser reports by itself when an element comes into view.'] },
          { word: ['Sentinel', 'Put an empty `<div>` below the list and watch it.'] },
          { word: ['rootMargin', 'So that nobody has to wait, let it report **before** the end is visible:'] },
          { lines: { title: 'the watcher', lang: 'jsx', rows: [
            ['useEffect(() => {', 'The observer lives outside React, so it belongs in an effect.'],
            ['  const observer = new IntersectionObserver(', 'An `IntersectionObserver` reports when an element comes into view.'],
            ['    ([entry]) => { if (entry.isIntersecting) feed.near(); },', 'The callback gets a list. We watch only one element, so we take the first entry. If it is in view, load more.'],
            ['    { rootMargin: \'600px 0px\' },', 'Enlarge the visible area by 600 pixels above and below. So it reports before the user reaches the end.'],
            ['  );', ''],
            ['  observer.observe(end.current);', 'Watch the empty element at the end of the list.'],
            ['  return () => observer.disconnect();', 'Stop watching when the component disappears.'],
            ['}, [feed]);', 'Start again if the feed is a different one.']
          ] } },
          { think: { q: 'How do you choose the 600 pixels?', a: 'The faster one scrolls and the slower the server, the more. About one screen height is a good beginning. Measure how often people see the loading display.' } }
        ]
      },
      {
        title: 'The short first page',
        body: [
          'Now a mistake that is in very many tutorials. The observer reports only **changes**: in view, out of view. If the first page is short, the end is in view from the beginning, and **stays** there after loading. No change, no report. The feed stands still, although there is more.',
          { stepper: 'short' },
          'On your large screen you notice it, on the phone not, or the other way round. The repair: create the watcher again after each page. A new one always reports the present state first.',
          { lines: { title: 'One word more', lang: 'jsx', rows: [
            ['}, [feed, cursor]);', 'With each new cursor the effect runs again: old watcher away, new one there, it reports at once.']
          ] } },
          { think: { q: 'Why do you notice this mistake so seldom while developing?', a: 'The test data mostly have 20 entries, enough for every screen. Test it with a page of 2.' } }
        ]
      },
      {
        title: 'Go on with a cursor',
        body: [
          { word: ['Offset', '"Give me 2, skip 2." If in the meantime something new comes in at the **top**, everything shifts by one.'] },
          { word: ['Duplicate', 'Then the last one of the first page appears again at the beginning of the second:'] },
          { word: ['Cursor', 'Instead of a number, a bookmark: "Go on after entry 8." New ones at the top do not disturb this.'] },
          { play: { id: 'cursor', title: 'Try it: something new at the top', js: "let entries = [10, 9, 8, 7, 6, 5];\nconst byOffset = (skip, n) => entries.slice(skip, skip + n);\nconst byCursor = (after, n) => entries.filter(e => after === null || e < after).slice(0, n);\n\nconst first = byOffset(0, 3);\nentries = [11, ...entries];                      // someone writes something\nconsole.log('offset:', [...first, ...byOffset(3, 3)]);\nconsole.log('cursor:', [...first, ...byCursor(first.at(-1), 3)]);", task: 'Now let entry 10 be deleted in between instead of 11 coming in. What is missing with the offset?' } },
          'Duplicates one can filter out. But if something is **missing**, nobody notices it. Therefore always the cursor.',
          { think: { q: 'How do people learn of the new entries at the top?', a: 'With a button "3 new". It inserts them only when someone presses it. Otherwise the text would jump away while reading.' } }
        ]
      },
      {
        title: 'What does the server do with the cursor?',
        body: [
          'Frontend people often say "cursor" without knowing what happens behind it. Look at both questions to the database:',
          { lines: { title: 'two ways to ask', lang: 'sql', rows: [
            ['SELECT * FROM posts ORDER BY created DESC, id DESC LIMIT 20 OFFSET 4000;', 'Offset: sort, go through 4,020 rows, throw 4,000 away, give 20. Page 200 is slow.'],
            ["SELECT * FROM posts WHERE (created, id) < ('2026-12-01', 812) ORDER BY created DESC, id DESC LIMIT 20;", 'Cursor: jump to the entry in the index and read 20 from there. Page 200 is as quick as page 1.']
          ] } },
          'Why two columns, time **and** id? Two posts can have the same second. With the time alone, one of them could be lost exactly at the border between two pages. The id makes the order clear.',
          'The cursor that you get is often such a pair, packed into unreadable text: `eyJjIjoiMjAyNi0xMi0wMSJ9`. This is not a secret. It should only tell you: "Do not build this yourself, just send it back." Then the server can change its inside later.',
          { play: { id: 'opaque', title: 'Try it: pack and unpack a cursor', task: 'Two posts have the same time. Leave out the id in `after` and count what is missing.', js: "const posts = [[9, 'c'], [8, 'b'], [8, 'a'], [7, 'z'], [6, 'k']].map(([time, id]) => ({ time, id }));\nconst pack = p => btoa(JSON.stringify([p.time, p.id]));\nconst unpack = text => JSON.parse(atob(text));\n\nfunction page(cursor, size = 2) {\n  const [time, id] = cursor ? unpack(cursor) : [Infinity, ''];\n  const after = posts.filter(p => p.time < time || (p.time === time && p.id < id));\n  const items = after.slice(0, size);\n  return { items: items.map(p => p.time + p.id), next: after.length > size ? pack(items.at(-1)) : null };\n}\nlet cursor = null;\ndo {\n  const result = page(cursor);\n  console.log(result.items, 'next:', result.next);\n  cursor = result.next;\n} while (cursor);" } },
          '`next: null` means: that was everything. So the server says when the end is reached. Do not conclude it from "fewer than 20 entries came". A server can remove hidden entries from a page, and then 17 come although there are more.',
          { think: { q: 'Can you jump to page 57 with a cursor?', a: 'No. You only know "the next ones after this entry". For a feed this is fine. For a table with page numbers you need the offset or another idea.' } }
        ]
      },
      {
        title: 'Do not hammer',
        body: [
          'The request fails. The end is still in view. If the watcher simply tries again, a circle comes about: fail, try, fail, try, many times per second. A server that has just come back is knocked down again.',
          'So after an error **nothing** happens by itself. There is a sentence and a button:',
          { code: { label: 'below the list', lang: 'jsx', src: "{state === 'error' && <p role=\"alert\">Loading did not work.</p>}\n{state === 'end' ? <p>That was everything.</p> : (\n  <button aria-disabled={state === 'loading'} onClick={() => feed.more()}>\n    {state === 'loading' ? 'Loading …' : state === 'error' ? 'Try again' : 'Load more'}\n  </button>\n)}" } },
          { demo: 0 },
          { word: ['aria-disabled', 'Why not `disabled`? A disabled button loses the focus. Someone with a keyboard would be at the top of the page. With `aria-disabled` it keeps it, and the guard in the feed prevents double requests.'] },
          { think: { q: 'So `near()` (from the watcher) and `more()` (from the button) differ. How?', a: '`near` only works in the state "idle". `more` also after an error. A person may try again, the machine not.' } }
        ]
      },
      {
        title: 'Give back what was taken',
        body: [
          'Infinite scrolling takes three things away from people:',
          { ordered: ['**The footer.** Each time it comes into view, new entries push it away. So stop after about three automatic pages, and then only the button loads.', '**The focus.** After pressing the button, set the focus to the first new entry. Otherwise you have to go through everything again.', '**The way back.** Anyone who opens an entry and goes back wants to be where they were.'] },
          { word: ['Scroll restoration', 'The browser remembers the position. But when coming back, the list has only 20 entries again, so this place does not exist. So keep the feed **outside** of the component:'] },
          { code: { label: 'feeds.js', lang: 'js', src: "const feeds = new Map();\n\nexport function getFeed(filter, load) {\n  if (!feeds.has(filter)) feeds.set(filter, createFeed(cursor => load(filter, cursor)));\n  return feeds.get(filter);\n}" } },
          'With the filter as the key there is one feed per filter. So a late answer for "pens" cannot get into the list of "bags" either.',
          { demo: 1 },
          { think: { q: 'When is a "Load more" button without automatic loading the better choice?', a: 'If people are looking for something particular or want to get to the footer: search results, shops. Automatic loading suits browsing without an aim.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A thousand entries', body: [
        'After many pages there is a lot in the DOM. First `content-visibility: auto` on the entries. If this is not enough, a virtual list that draws only the visible ones.'
      ] },
      { title: '`role="feed"`?', body: [
        'It promises certain keys (Page Down from entry to entry). If you do not build them, take an ordinary list `<ul>`.'
      ] },
      { title: 'With TanStack Query', body: [
        '`useInfiniteQuery` gives pages, cursor, cache and states. The watcher, the stop after three pages and the focus you still write yourself.'
      ] },
      { title: 'Search engines', body: [
        'They do not scroll. Give the pages real addresses in addition (`?after=…` or `?page=2`), and make the button a link to it.'
      ] }
    ],
    walk: [
      'The feed, without React:',
      { code: { label: 'feed.js', lang: 'jsx', src: "export function createFeed(load, { automatic = 3 } = {}) {\n  let snapshot = { items: [], state: 'idle', cursor: null, firstNew: null };\n  let left = automatic;\n  const listeners = new Set();\n  const set = change => { snapshot = { ...snapshot, ...change }; for (const tell of listeners) tell(); };\n\n  async function fetchPage(byHand) {\n    set({ state: 'loading' });\n    try {\n      const page = await load(snapshot.cursor);\n      const known = new Set(snapshot.items.map(i => i.id));\n      const fresh = page.items.filter(i => !known.has(i.id));\n      set({\n        items: [...snapshot.items, ...fresh],\n        cursor: page.next,\n        state: page.next === null ? 'end' : 'idle',\n        firstNew: byHand ? fresh[0]?.id ?? null : null,\n      });\n    } catch {\n      set({ state: 'error' });\n    }\n  }\n\n  return {\n    near() {                                           // from the watcher\n      if (snapshot.state !== 'idle' || left === 0) return;\n      left--;\n      return fetchPage(false);\n    },\n    more() {                                           // from the button\n      if (snapshot.state === 'loading' || snapshot.state === 'end') return;\n      left = automatic;\n      return fetchPage(true);\n    },\n    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },\n    get: () => snapshot,\n  };\n}" } },
      'And the picture:',
      { code: { label: 'Feed.jsx', lang: 'jsx', src: "import { useEffect, useRef, useSyncExternalStore } from 'react';\n\nexport function Feed({ feed, label }) {\n  const { items, state, cursor, firstNew } = useSyncExternalStore(feed.subscribe, feed.get);\n  const end = useRef(null);\n  const list = useRef(null);\n\n  useEffect(() => {\n    const observer = new IntersectionObserver(\n      ([entry]) => { if (entry.isIntersecting) feed.near(); },\n      { rootMargin: '600px 0px' },\n    );\n    observer.observe(end.current);\n    return () => observer.disconnect();\n  }, [feed, cursor]);                                 // again after each page\n\n  useEffect(() => {\n    if (firstNew !== null) list.current.querySelector(`[data-id=\"${firstNew}\"]`)?.focus();\n  }, [firstNew]);\n\n  return (\n    <section aria-label={label}>\n      <ul ref={list}>\n        {items.map(i => <li key={i.id} data-id={i.id} tabIndex={-1}>{i.text}</li>)}\n      </ul>\n      <div ref={end} />\n      <p role=\"status\">{state === 'end' ? 'That was everything.' : items.length + ' entries'}</p>\n      {state === 'error' && <p role=\"alert\">Loading did not work.</p>}\n      {state !== 'end' && (\n        <button aria-disabled={state === 'loading'} onClick={() => feed.more()}>\n          {state === 'loading' ? 'Loading …' : state === 'error' ? 'Try again' : 'Load more'}\n        </button>\n      )}\n    </section>\n  );\n}" } },
      { lines: { title: 'Where is which duty?', lang: 'text', rows: [
        ['near: only in "idle"', 'No double requests, no hammering.'],
        ['left', 'After three automatic ones the footer can be reached.'],
        ['known', 'A second net against duplicates.'],
        ['[feed, cursor]', 'The trap of the short page.'],
        ['firstNew', 'The focus after pressing the button.']
      ] } }
    ],
    mistakes: [
      { wrong: 'One observer, created once.', right: 'Reports nothing if the end stays in view. Create it again after each page.' },
      { wrong: 'Trying again automatically after an error.', right: 'Many requests per second. Only the button.' },
      { wrong: 'The guard as `useState`.', right: 'Two calls see the old value. A variable in the feed.' },
      { wrong: '`offset`, and filtering duplicates.', right: 'What is missing you do not see. Use a cursor.' },
      { wrong: 'The list lives in the component.', right: 'Then it is gone after Back.' }
    ],
    say: [
      'I separate the feed from the picture. The feed has four states, idle, loading, error and end, holds the cursor, and allows only one request at a time.',
      'I watch a sentinel, an empty element at the end, with an IntersectionObserver and 600 pixels in advance. It reports only changes, so I create it again after each page. Otherwise a short first page stops everything.',
      'I ask with a cursor, because new entries come in at the top. After an error only the button tries again.',
      'After three automatic pages I stop, so that the footer can be reached. After the button the focus goes to the first new entry. And the feed lives outside of the component, so Back works.'
    ],
    follow: [
      ['How do you test the observer?', 'I replace `IntersectionObserver` in the test with a small class whose callback I call myself. The difficult cases I test directly in the feed, without a page. And one real test with Playwright.'],
      ['How do you restore the position exactly?', 'The browser does it if the page has its full height at once. The feed from the `Map` provides this. Pictures need a fixed size, otherwise it shifts.'],
      ['When do you throw old feeds away?', 'After some minutes without use, or on signing out. Otherwise the memory grows, and the data get old.'],
      ['What if someone jumps to the end with the End key?', 'Then a page is loaded, and they are somewhere in the middle again. One more reason for the button after three pages.'],
      ['Why is a cursor also faster on the server?', 'With an offset the database goes through all skipped rows. With a cursor it jumps to the entry in the index and reads only the next 20.']
    ],
    quiz: [
      ['Which four states does a feed have?', 'idle, loading, error, end.'],
      ['What does the observer report?', 'Only changes, and the state at the beginning.'],
      ['Why create it again after each page?', 'If the end stays in view, it would otherwise say nothing.'],
      ['What is the advantage of a cursor?', 'New entries at the top do not shift anything.'],
      ['Who may try again after an error?', 'Only a person, with the button.'],
      ['How do you reach the footer?', 'After three automatic pages only the button loads.'],
      ['17 of 20 entries came. Is this the end?', 'Not necessarily. Only `next: null`, or whatever the server says, means the end.']
    ],
    takeaways: [
      'First the states, then the scrolling.',
      'A new watcher after each page.',
      'Cursor instead of offset.',
      'After an error only the button.',
      'Give back footer, focus and position.'
    ],
    figures: [
      {
        id: 'loop', viewBox: '0 0 360 190', title: 'The four states',
        desc: 'idle to loading by near or button; loading to idle, end, error; error to loading only by button.',
        caption: 'From "error" only a person leads back to "loading".',
        svg: `${B(10, 66, 90, 48, 'f-grey', 'idle')}${A('M100 80 H138')}${T(119, 60, 'end is near', 'd-dim d-small d-mid')}${B(142, 66, 90, 48, 'f-blue', 'loading')}${A('M142 102 H104')}${A('M232 80 L262 44')}${B(266, 16, 88, 48, 'f-green', 'end')}${A('M224 114 L262 150')}${B(266, 130, 88, 48, 'f-red', 'error')}${A('M266 168 H187 V118')}${T(150, 160, 'button', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'short', viewBox: '0 0 360 190', title: 'Why it stands still',
        desc: 'Short page in tall window. End visible. Reports, loads 2. End still visible: no report. New watcher: reports.',
        svg: frames([[2, 'reports: in view', 'f-green', 'Two entries, a tall window. The end is in view, and the watcher reports it.'], [4, 'says nothing', 'f-red', 'Two more. The end is still in view. Nothing has changed, so no report. Standstill.'], [4, 'new: reports', 'f-green', 'A new watcher always reports first how it is now. It goes on.'], [6, 'out of view', 'f-grey', 'Now the window is full. The next report comes only when scrolling.']].map(([n, s, c, t]) => [t, `<rect class="f-grey" x="20" y="8" width="150" height="150" rx="8"/>${Array.from({ length: n }, (_, i) => `<rect class="f-blue" x="32" y="${18 + i * 24}" width="126" height="18" rx="4"/>`).join('')}<rect class="f-yellow" x="32" y="${20 + n * 24}" width="126" height="6" rx="3"/>${B(210, 56, 136, 50, c, s)}`]))
      }
    ],
    demos: [
      {
        title: 'A server that is down',
        intro: 'The end of the list is in view. What happens in three seconds?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="hm-a" checked> tries again automatically</label><button type="button" class="hm-s">Let it run for 3 seconds</button></div><div class="demo-stage"><p>Requests: <b class="hm-o">0</b></p></div><p class="demo-readout hm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let run = 0;
          const reset = () => { run++; G.put($('.hm-o'), 0); G.put($('.hm-r'), 'Each answer takes 50 ms and says: error.'); };
          $('.hm-s').addEventListener('click', () => { const me = ++run, auto = $('.hm-a').checked; let n = 0; const t0 = Date.now(); G.put($('.hm-r'), 'running …'); (function next() { if (me !== run || !root.isConnected) return; n++; G.put($('.hm-o'), n); if (auto && Date.now() - t0 < 3000) setTimeout(next, 50); else G.put($('.hm-r'), auto ? 'And this for every visitor. With 1,000 visitors about ' + (Math.round(n / 3) * 1000).toLocaleString('en') + ' per second.' : 'One. Now there is a sentence and a button.'); })(); });
          $('.hm-a').addEventListener('change', reset); reset();
        },
        read: 'This is how your own page knocks down the server that was just getting up.'
      },
      {
        title: 'Can you reach the footer?',
        intro: 'Scroll to the very bottom.',
        markup: `<div class="demo-controls"><label>Automatic pages <select class="ff-m"><option value="99">without end</option><option value="2">2, then the button</option></select></label></div><div class="demo-stage"><div class="ff-b" tabindex="0" role="region" aria-label="Feed"><ul class="ff-l"></ul><button type="button" class="ff-n" hidden>Load more</button><p class="ff-f">Footer: imprint, help</p></div></div><p class="demo-readout ff-r" aria-live="polite"></p>`,
        css: `.ff-b{height:170px;overflow:auto;border:1px solid var(--line);padding:0 12px}.ff-l{padding-left:18px;margin:6px 0}.ff-f{border-top:2px solid var(--accent);padding:10px 0;margin:8px 0 0}`,
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.ff-b'); let n = 0, left = 0, busy = false;
          function add() { for (let i = 0; i < 8; i++) { const li = document.createElement('li'); li.textContent = 'Entry ' + ++n; $('.ff-l').append(li); } }
          function draw(t) { $('.ff-n').hidden = left > 0; G.put($('.ff-r'), n + ' entries. ' + t); }
          function reset() { n = 0; left = +$('.ff-m').value; $('.ff-l').replaceChildren(); add(); box.scrollTop = 0; draw('Scroll down.'); }
          box.addEventListener('scroll', () => { if (busy || left <= 0 || box.scrollHeight - box.scrollTop - box.clientHeight > 60) return; busy = true; setTimeout(() => { left--; add(); busy = false; draw(left > 0 ? 'The footer was pushed away.' : 'Now the footer can be reached.'); }, 250); });
          $('.ff-n').addEventListener('click', () => { left = +$('.ff-m').value; add(); draw('Loaded by hand.'); }); $('.ff-m').addEventListener('change', reset); reset();
        },
        read: 'In the first setting you see the footer for a moment, and then it is gone again.'
      }
    ],
    prereqs: [['intersection', 'what the observer reports, and when'], ['offset-vs-cursor-pagination', 'the question to the server'], ['fix-fetch-race', 'answers in the wrong order']],
    related: ['intersection', 'offset-vs-cursor-pagination', 'virtualisation', 'instant-back-forward', 'pagination-ellipsis', 'feed', 'design-photo-sharing', 'job-board'],
    staff: [
      'Try `content-visibility` before a virtual list.',
      'Never push new entries in at the top while someone is reading.',
      'Make the button a real link, `?after=41`.',
      'Measure pages that were loaded and never seen.'
    ],
    sources: [
      ['MDN: Intersection Observer API', 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API'],
      ['W3C: Intersection Observer', 'https://www.w3.org/TR/intersection-observer/'],
      ['WAI: Feed Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/feed/'],
      ['React: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['TanStack Query: Infinite Queries', 'https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries'],
      ['MDN: History.scrollRestoration', 'https://developer.mozilla.org/en-US/docs/Web/API/History/scrollRestoration'],
      ['MDN: content-visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility']
    ],
    portal: {
      good: ['A feed object with the states idle, loading, error and end, one request at a time, and a cursor. Watch an empty element at the end with `rootMargin: 600px`. The observer reports only changes, so create it again after each page, otherwise a short first page stops the feed.', 'After an error only the button tries again. After three automatic pages only the button loads, so that the footer can be reached. The focus goes to the first new entry, and the feed lives in a `Map` outside of the component, so that Back works.'],
      code: { lang: 'jsx', tags: ['react', 'intersection observer', 'pagination', 'machine coding'], src: "useEffect(() => {\n  const observer = new IntersectionObserver(\n    ([entry]) => { if (entry.isIntersecting) feed.near(); },\n    { rootMargin: '600px 0px' },\n  );\n  observer.observe(end.current);\n  return () => observer.disconnect();\n}, [feed, cursor]);              // a new one after each page\n\n// near(): the watcher, only if idle and automatic pages are left\n// more(): the button, also after an error" }
    }
  });
})();
