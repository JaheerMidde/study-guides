(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: how many finds, the state, how many pages may still come by themselves.
  const fr = (n, state, k, auto, note, nk = 'd-dim') => `${T(12, 24, 'finds on the page', S)}<rect class="f-none" x="12" y="34" width="300" height="40" rx="6"/>${n ? `<rect class="f-blue" x="12" y="34" width="${300 * n / 95}" height="40" rx="6"/>` : ''}${T(12, 100, n + ' of 95', 'd-bold d-small')}${T(410, 24, 'state', S + ' d-mid')}${B(340, 34, 140, 40, k, [state, 'd-mono d-small d-bold'])}${T(590, 24, 'by itself', S + ' d-mid')}${[0, 1, 2].map(i => B(522 + i * 48, 34, 40, 40, i < auto ? 'f-green' : 'f-none', [i < auto ? 'yes' : '-', S])).join('')}${T(510, 118, note, nk + ' d-small d-mid')}`;

  registerGuide('infinite-scroll-feed', {
    schema: 2,
    id: 'infinite-scroll-feed', track: 'machine', order: 25, level: 'Hard',
    title: 'Infinite Scroll Feed with IntersectionObserver',
    concepts: ['react', 'IntersectionObserver', 'pagination', 'performance', 'accessibility', 'machine coding'],
    build: {
      time: '50 min',
      needs: [
        'Loads more near the end',
        'No double requests and no duplicates',
        'Error with retry, and a clear end',
        'Scroll position survives going back'
      ]
    },
    verified: '2026-12-25',
    goal: 'People who walk on the beach report what they have found: a glass float, a wooden shoe, a bottle with a letter. The page shows the newest finds and loads more when one scrolls down. With twenty finds for each page, it works at once. With five it stops after the first page. If the server is down, the page sends twenty requests a second. And whoever opens a find and comes back stands at the top again. By the end of this guide you will be able to build a feed that does none of this, and explain why the usual version does.',
    question: ['Build a feed that loads the next 20 entries when the end comes near, never loads anything twice, can be tried again after an error, has a clear end, and is still there when one comes back.'],
    ask: [
      'How do you notice that the **end** is near, without listening to every scroll event?',
      'Why does the usual version **stop** if the first page is too short?',
      'How do you ask the server for "**the next ones**", if new entries arrive at the top all the time?',
      'What does infinite scrolling take away from people, and how do you give it **back**?'
    ],
    plain: 'A list that never seems to end. How do you load exactly the right piece at the right moment, only once, and what do you do when something fails or somebody leaves and comes back?',
    expects: [
      'That you use an `IntersectionObserver` on an element at the end and know **when it reports**.',
      'That you draw the **states**: idle, loading, error, end.',
      'That an error is **not** repeated by itself.',
      'That you ask with a **cursor** and not with a page number.',
      'That you offer a **button**, keep the footer reachable, and think of the way back.'
    ],
    words: [
      ['Feed', 'A list that gets longer while one is reading.'],
      ['`IntersectionObserver`', 'The browser reports when an element comes into view or leaves it.'],
      ['Sentinel', 'An empty element at the end of the list that is watched.'],
      ['`rootMargin`', 'Makes the window bigger for the observer, so that it reports earlier.'],
      ['Page', 'A piece of the list, for example 20 entries. Not a page of the website.'],
      ['Offset', '"Skip 20 and give me 20." Counts from the top.'],
      ['Cursor', '"Give me 20 after this entry." Holds on to an entry.'],
      ['State', 'What the feed is doing at the moment. Always exactly one thing.'],
      ['Stale answer', 'An answer to a question that nobody is asking any more.'],
      ['Duplicate', 'The same entry twice in the list.'],
      ['Scroll restoration', 'The browser remembers how far one had scrolled and goes back there.'],
      ['Live region', 'A place whose changes are read out.'],
      ['Virtual list', 'Only the visible entries are in the document, no matter how long the list is.'],
      ['Backoff', 'Waiting longer after each failure.']
    ],
    prereqs: [['intersection', 'what the observer reports, and when'], ['offset-vs-cursor-pagination', 'the question to the server'], ['fix-fetch-race', 'answers in the wrong order']],
    analogy: {
      title: 'the box of finds at Sennet Cove',
      paras: [
        'Loveday sits at a table and reads cards about finds. Piran has the big box and brings her new cards, always twenty. He does not stand next to her and watch every movement of her eyes. He looks at one thing only: is the pile getting low? If yes, he fetches the next cards, a little before she needs them.',
        'He says: "The next twenty after the wooden shoe", and not "cards 21 to 40". While he is walking, others are putting new cards into the box at the front, and then the numbers are no longer right. If the box is locked, he does not rattle at it all day. He says so and waits until Loveday tells him to try again. And when she comes back from lunch, the pile is still on the table.'
      ]
    },
    figures: [
      {
        id: 'sentinel', viewBox: '0 0 720 246', title: 'What the observer looks at',
        desc: 'The list is a long column. The window shows 800 pixels of it. Below the window, a margin of 600 pixels is added. The empty element at the end of the list is compared with window plus margin. As soon as it is inside, the observer reports.',
        caption: 'With `rootMargin: \'600px 0px\'`, the next page is requested **600 pixels before** the end is visible.',
        svg: `${B(60, 10, 200, 222, 'f-none', ['', R])}${[0, 1, 2, 3, 4, 5, 6].map(i => B(74, 18 + i * 29, 172, 23, 'f-grey', ['find', S])).join('')}<rect class="f-green" x="74" y="222" width="172" height="6" rx="3"/><rect class="f-none" x="30" y="44" width="260" height="87" rx="6"/>${T(306, 92, 'window, 800 px', 'd-bold d-small')}${L('M30 218 H290', 'd-line d-dash')}${L('M30 131 V218', 'd-line d-dash')}${L('M290 131 V218', 'd-line d-dash')}${T(306, 180, 'margin, 600 px', S)}${A('M470 225 H256', '-good')}${T(478, 230, 'the watched element', 'd-good d-small')}${B(500, 60, 206, 96, 'f-blue', ['inside? then report', 'd-bold d-small'], ['no event for each', S], ['scrolled pixel', S])}`
      },
      {
        id: 'silence', viewBox: '0 0 720 228', title: 'It reports changes, not states',
        desc: 'With pages of five finds of 100 pixels. The observer reports once: the end is visible. After the first page, the end is still visible. Nothing has changed, so nothing is reported, and the feed stops at 5. If a new observer is created after each page, it reports again: at 5, at 10 and at 15, where the end is out of sight.',
        caption: 'In the test, the version with **one** observer stopped at 5 finds with 1 request. The other one filled the window: 15.',
        svg: `${T(14, 26, 'one observer', 'd-bold d-small')}${B(14, 40, 150, 46, 'f-green', ['report: visible', 'd-bold d-small'])}${A('M164 63 H206')}${B(210, 40, 120, 46, 'f-blue', ['5 finds', 'd-bold d-small'])}${A('M330 63 H372', '-bad')}${B(376, 40, 330, 46, 'f-red', ['still visible: no change, no report', 'd-bold d-small'])}
          ${T(14, 126, 'a new one after each page', 'd-bold d-small')}${[5, 10, 15].map((n, i) => `${B(14 + i * 184, 140, 78, 46, 'f-green', ['visible', R])}${A(`M${92 + i * 184} 163 H${110 + i * 184}`)}${B(114 + i * 184, 140, 66, 46, 'f-blue', [n + ' finds', 'd-bold d-small'])}${i < 2 ? A(`M${180 + i * 184} 163 H${194 + i * 184}`) : ''}`).join('')}${A('M548 163 H572')}${B(576, 140, 130, 46, 'f-grey', ['not visible', 'd-bold d-small'], ['finished', S])}${T(360, 216, 'pages of five, 100 pixels each, 800 + 600 pixels to fill', S + ' d-mid')}`
      },
      {
        id: 'states', viewBox: '0 0 720 244', title: 'Four states, and who may start',
        desc: 'idle goes to loading, by the observer or by the button. Loading goes back to idle, to end when there is no next page, or to error. From error, only the button leads back to loading. From end, nothing leads away.',
        caption: 'There is **no** arrow from the observer to the state `error`. If there were one, a broken server would get 20 requests a second.',
        svg: `${B(30, 84, 130, 52, 'f-grey', ['idle', 'd-mono d-bold'])}${A('M160 98 H290')}${T(225, 88, 'observer or button', S + ' d-mid')}${A('M290 124 H164')}${T(225, 146, 'page has come', S + ' d-mid')}${B(294, 84, 140, 52, 'f-blue', ['loading', 'd-mono d-bold'])}${A('M434 96 L556 44', '-good')}${B(560, 18, 140, 52, 'f-green', ['end', 'd-mono d-bold'])}${T(470, 50, 'no next page', S + ' d-mid')}${A('M434 124 L556 176', '-bad')}${B(560, 156, 140, 52, 'f-red', ['error', 'd-mono d-bold'])}${T(462, 172, 'failed', S + ' d-mid')}${A('M556 196 H364 V140')}${T(462, 214, 'only the button', 'd-warn d-small d-mid')}`
      },
      {
        id: 'offset', viewBox: '0 0 720 228', title: 'Three new finds between two requests',
        desc: 'The first request got the finds 60 to 41. Then 63, 62 and 61 are added at the top. With an offset of 20, the second request begins at 43: the finds 43, 42 and 41 come again. With a cursor after 41, it begins at 40.',
        caption: 'Calculated: 40 rows with an offset held **37** different finds. With three deletions, three finds were never shown.',
        svg: `${T(14, 26, 'on the page', 'd-bold d-small')}${B(150, 10, 250, 26, 'f-blue', ['60 ... 44', M])}${B(404, 10, 100, 26, 'f-blue', ['43 42 41', M])}
          ${T(14, 78, 'now at the server', 'd-bold d-small')}${B(150, 62, 100, 26, 'f-yellow', ['63 62 61', M])}${B(254, 62, 146, 26, 'f-grey', ['60 ... 44', M])}${B(404, 62, 100, 26, 'f-grey', ['43 42 41', M])}${B(508, 62, 198, 26, 'f-grey', ['40 39 38 ...', M])}
          ${T(14, 134, 'offset=20', M)}${A('M404 100 V116')}${B(404, 120, 100, 28, 'f-red', ['43 42 41', M])}${B(508, 120, 198, 28, 'f-green', ['40 ... 24', M])}${T(276, 139, 'counts from the top', S + ' d-mid')}
          ${T(14, 192, 'after=41', M)}${A('M508 158 V174', '-good')}${B(508, 178, 198, 28, 'f-green', ['40 ... 21', M])}${T(330, 197, 'holds on to an entry', S + ' d-mid')}`
      },
      {
        id: 'back', viewBox: '0 0 720 212', title: 'Away and back again',
        desc: 'Above: the list lives in the component. When one opens a find, it is thrown away. On the way back there are only 20 finds, the page is too short, and the browser cannot scroll to 5,000 pixels. Below: the feed lives outside, in a map. On the way back, all 80 finds are there in the first picture, and the browser finds its place.',
        caption: 'The browser wants to go back to the old place. It only needs a page that is **high enough** at that moment.',
        svg: `${[['in the component', 'thrown away', '20 finds', '5,000 px does not exist', 'f-red', 20], ['in a map outside', 'stays', '80 finds', '5,000 px is there', 'f-green', 118]].map(([t, a, b, c, k, y]) => `${T(14, y - 4, t, 'd-bold d-small')}${B(14, y + 6, 130, 50, 'f-blue', ['80 finds', 'd-bold d-small'], ['at 5,000 px', S])}${A(`M144 ${y + 31} H186`)}${B(190, y + 6, 130, 50, 'f-grey', ['one find', 'd-bold d-small'], ['list: ' + a, S])}${A(`M320 ${y + 31} H392`)}${T(356, y + 22, 'back', S + ' d-mid')}${B(396, y + 6, 310, 50, k, [b, 'd-bold d-small'], [c, S])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'journey', viewBox: '0 0 720 140', title: 'From the first find to the last',
      desc: 'Seven frames: number of finds, state, and how many pages may still be loaded without a press. 1: loading the first page. 2: 20, idle. 3: end near, loading. 4: 80, no automatic pages left. 5: button, error. 6: try again. 7: 95, end.',
      svg: `<g class="step-frame" data-caption="Step 1: the page opens. The feed is empty and asks for the first page, without a cursor. In StrictMode the effect runs twice, but there is only one request: the state is already loading.">${fr(0, 'loading', 'f-blue', 3, 'request 1, no cursor')}</g>
        <g class="step-frame" data-caption="Step 2: 20 finds are there. The answer also held the cursor for the next request. The window is full, the end is far away, and nothing happens.">${fr(20, 'idle', 'f-grey', 3, 'the end is far away')}</g>
        <g class="step-frame" data-caption="Step 3: Loveday scrolls. 600 pixels before the end, the observer reports. The feed asks for the finds after the last one. One of the three automatic pages is used.">${fr(20, 'loading', 'f-blue', 2, 'after the last find, please')}</g>
        <g class="step-frame" data-caption="Step 4: after three automatic pages there are 80 finds, and it stops. The end of the page is visible: the button Show more, and below it the footer with contact and imprint.">${fr(80, 'idle', 'f-grey', 0, 'now a person decides, and the footer can be reached', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: she presses the button, but the server is down. The state is error. A sentence says so, and the button now reads Try again. The observer reports as well, but nobody listens.">${fr(80, 'error', 'f-red', 3, 'no request without a person', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: Try again. The same cursor as before is sent, because it only changes when a page has really come.">${fr(80, 'loading', 'f-blue', 3, 'the same question once more')}</g>
        <g class="step-frame" data-caption="Step 7: the last 15 finds are there, and the server says that there is no next page. The state is end, the button is gone, and a sentence says: That was everything, 95 in all.">${fr(95, 'end', 'f-green', 0, 'a clear end', 'd-good')}</g>`
    }],
    bigPicture: [
      'The interesting question is not how to load more. That is one `fetch`. The question is **when**, and who is allowed to decide it. The observer says "the end is near". The button says "a person wants more". The feed itself knows whether it may load now: it is loading already, it has reached the end, or something has gone wrong.',
      { figure: 'states' },
      'So we separate two things. The **feed** is an object with a state and a few methods. It does not know what a window is. The **component** draws the feed and reports to it what the observer and the button say. This makes both easy to test, and as a present we get the way back.'
    ],
    stepsIntro: ['"The Driftwood Log" collects finds from the beach at Sennet Cove. At the moment there are 95. Loveday reads, Piran builds. A plan for 50 minutes: the feed with its states (15), list and button (10), the observer (5), error and end (5), the way back (5), tests (10). All tests ran in jsdom with an observer that was rebuilt for this: it reports once at the beginning and then only on a change, like the real one.'],
    steps: [
      {
        title: 'write down the states first',
        body: [
          'Four words: `idle`, `loading`, `error`, `end`. Not three true-or-false values, which allow nonsense such as "loading and finished and failed".',
          'All guards then become one line. Is it loading, or is it at the end? Then do nothing. This also protects against two presses in the same moment, because the state is changed **at once** and not only when React draws again. In the test, two calls directly after each other gave one request. With a `useState` alone, both calls would still have seen the old value.'
        ]
      },
      {
        title: 'watch the end instead of scrolling',
        body: [
          { figure: 'sentinel' },
          'A listener for `scroll` is called again and again while one is scrolling, and if it reads positions, the browser has to calculate the layout. The observer is called only when something changes, and the browser does the work outside of your code.',
          'The watched element is empty and stands after the list. With `rootMargin`, it reports 600 pixels early. How much is right? About as much as people scroll while a request is under way. On a slow connection, more.',
          'If the list scrolls in a box of its own, this box must be given as `root`. Otherwise the margin has no effect.'
        ]
      },
      {
        title: 'ask again after each page',
        body: [
          { figure: 'silence' },
          'This is the trap in most solutions. The observer reports that the end **has become** visible. If the page is short or the screen is big, it stays visible after loading. Nothing changes, so nothing is reported, and the feed stands still.',
          'The remedy: a new observer after each page. It always reports once at the beginning. For this, the cursor stands in the list of dependencies of the effect. When it changes, a page has come.',
          'It is not enough to remember "the end is near" and to load on after each answer. At that moment, the new entries are not in the page yet, and the old report is out of date. Then one page too many is loaded each time.'
        ]
      },
      {
        title: 'ask with a cursor',
        body: [
          { figure: 'offset' },
          'New finds arrive at the top all the time. Whoever counts from the top gets some finds twice, or, if something is deleted, some not at all. Removing duplicates in the browser hides the first mistake, but **not** the second. A find that was never sent cannot be noticed by anybody.',
          'So the answer contains the entries and the cursor for the next question. `null` means: that was everything. The browser does not calculate it and does not look into it. It sends it back as it came.',
          'We still filter by `id`, as a second safety net. In React, two elements with the same `key` would be a mistake.'
        ]
      },
      {
        title: 'do not hammer on a closed door',
        body: [
          'If a request fails, the end of the list is still visible. A version that asks again after each change of the state then goes round in a circle: error, observer, request, error. In the test, with a server that answered after 50 milliseconds, there were **20 requests in one second**, from one browser. With ten thousand visitors, this keeps a server down that was just about to get up.',
          'So in the state `error`, only the button works. The sentence says what happened, and the finds that are already there stay. If you want to try again by itself, do it a few times, with a longer pause each time and a little chance in it.'
        ]
      },
      {
        title: 'give back the footer and the keyboard',
        body: [
          { stepper: 'journey' },
          'Infinite scrolling takes something away. The footer runs off whenever one gets close to it. The scroll bar lies. With the keyboard, one needs hundreds of steps to leave the list. So it stops after three pages, and a button appears. After pressing it, three more come by themselves.',
          'The button stays in its place while it is loading. If it disappeared, the focus would be gone. It gets `aria-disabled` and another text. Afterwards, the focus goes to the **first new** find. The new ones stand above the button, and without this step one would have to go back past all of them.',
          'A live region says "20 more, 60 in all". There is also a pattern with `role="feed"`. It demands that Page Down and Page Up move from entry to entry. Whoever takes the role without these keys promises something that is not there. A normal list is more honest.'
        ]
      },
      {
        title: 'keep the feed for the way back',
        body: [
          { figure: 'back' },
          'The feed does not live in the component, but in a `Map`, with the filter as the key. When somebody comes back, the component gets the same object, and all finds are there in the first picture. Then the browser can find the old place by itself.',
          'The key solves a second problem. If somebody changes the filter while an answer is under way, it belongs to the **old** feed and is written there. In the new list, it never turns up. You do not even need to cancel anything.',
          { callout: { kind: 'warn', paras: ['The map grows. Keep the last five feeds, for example, and throw one away when it is older than a few minutes. On the server, this map must not be used at all, because it would be shared by all visitors.'] } }
        ]
      }
    ],
    stepsAfter: [
      'Do you need all this by hand? With TanStack Query, `useInfiniteQuery` gives you the pages, the cursor, the states, the way back and the protection against stale answers. What remains for you are the observer that asks again, the limit with the button, the focus and the sentence for the ears. In an interview, name the library and still build it, because the questions are about what it does inside.',
      'And ask whether endless scrolling is right at all. It fits when people are browsing without an aim. If they are looking for something, comparing or working through a list, pages with numbers are better: one can say "it was on page 3", come back, and one knows how much is left.'
    ],
    staffIntro: 'A staff-level answer adds four points: very long lists, new entries at the top, what search engines see, and what one measures.',
    staffPoints: [
      { title: 'After a thousand entries', body: [
        'Every page makes the document longer. A thousand entries with pictures cost memory and make each change of the layout slower. First comes `content-visibility: auto` on the entries, one line of CSS. Only if this is not enough, a virtual list. It keeps only the visible entries in the document, but then the search of the browser no longer finds the others, and each height has to be known or measured.',
        'With the button after three pages, most people never get that far.'
      ] },
      { title: 'New ones at the top', body: [
        'If new finds arrive while somebody is reading, do not push them in at the top. Everything would jump. Show "3 new finds" at the upper edge, and put them in when it is pressed. The cursor downwards is not affected by this. For the way up there is a second one: everything that is newer than the first entry.',
        { callout: { kind: 'staff', paras: ['Decide with the people of the server what a cursor means: which order, what happens with two entries of the same second, how long it is valid. A cursor that only holds the date loses entries as soon as two have the same date. Date and id together are unique.'] } }
      ] },
      { title: 'Without JavaScript', body: [
        'A search engine does not scroll. Give the button a real address: a link to `?after=41`, which works without JavaScript and which your script takes over. Then every find can be reached, and somebody with a broken script can go on reading, too. The first page comes finished from the server.'
      ] },
      { title: 'Measure the right thing', body: [
        'Infinite scrolling increases the number of entries seen. This does not have to mean that people find what they want. Look at how far they scroll, how often they reach the button, how many press it, and how often they come back to the same place.',
        'For the technology: how often does somebody see the end before the next page is there? If often, make `rootMargin` bigger. How many loaded pages are never seen? If many, make it smaller. This is data that somebody has to pay for.'
      ] }
    ],
    walks: [
      { label: 'feedStore.js: states, cursor, way back', lang: 'js',
        code: `// feedStore.js: one feed for one list. No React, no observer.
export function createFeed(load, { auto = 3 } = {}) {
  let state = { items: [], cursor: null, status: 'idle', added: 0 };   // idle, loading, error, end
  let autoLeft = auto;
  const listeners = new Set();

  function set(part) {
    state = { ...state, ...part };
    listeners.forEach(tell => tell());
  }

  async function fetchNext() {
    if (state.status === 'loading' || state.status === 'end') return;
    set({ status: 'loading' });
    try {
      const page = await load(state.cursor);
      const known = new Set(state.items.map(item => item.id));
      const fresh = page.items.filter(item => !known.has(item.id));
      set({
        items: [...state.items, ...fresh],
        added: fresh.length,
        cursor: page.next,
        status: page.next === null ? 'end' : 'idle'
      });
    } catch {
      set({ status: 'error' });
    }
  }

  return {
    // the first page
    start() { if (state.items.length === 0 && state.status === 'idle') fetchNext(); },
    // the end of the list is near
    near() { if (state.items.length && state.status === 'idle' && autoLeft > 0) { autoLeft--; fetchNext(); } },
    // somebody pressed the button
    more() { autoLeft = auto; return fetchNext(); },
    subscribe(tell) { listeners.add(tell); return () => listeners.delete(tell); },
    getState: () => state
  };
}

// the same feed again when somebody comes back
const feeds = new Map();
export function feedFor(key, load) {
  if (!feeds.has(key)) feeds.set(key, createFeed(cursor => load(key, cursor)));
  return feeds.get(key);
}`,
        notes: [
          '`near` is for the observer and does nothing after an error. `more` is for people and works then, too.',
          'The cursor is only changed together with the entries. So after an error, the same question is asked once more.'
        ] },
      { label: 'Feed.jsx: draws and reports', lang: 'jsx',
        code: `import { useEffect, useRef, useSyncExternalStore } from 'react';

export function Feed({ feed, title, renderItem }) {
  const { items, cursor, status, added } = useSyncExternalStore(feed.subscribe, feed.getState, feed.getState);
  const end = useRef(null);
  const list = useRef(null);

  useEffect(() => { feed.start(); }, [feed]);

  // ask again after each page: is the end still near?
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) feed.near(); },
      { rootMargin: '600px 0px' }
    );
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [feed, cursor]);

  async function showMore() {
    const from = items.length;
    await feed.more();
    list.current?.children[from]?.focus();        // go on reading at the first new one
  }

  const busy = status === 'loading';
  return (
    <section aria-label={title}>
      <ul ref={list} className="feed" aria-busy={busy}>
        {items.map(item => <li key={item.id} tabIndex={-1}>{renderItem(item)}</li>)}
      </ul>
      <div ref={end} />

      <p role="status" className={status === 'end' ? '' : 'sr-only'}>
        {status === 'end' ? \`That was everything, \${items.length} in all.\` : added ? \`\${added} more, \${items.length} in all\` : ''}
      </p>
      {status === 'error' && <p role="alert">The next ones could not be loaded.</p>}
      {status !== 'end' && (
        <button type="button" aria-disabled={busy} onClick={() => { if (!busy) showMore(); }}>
          {busy ? 'Loading…' : status === 'error' ? 'Try again' : 'Show more'}
        </button>
      )}
    </section>
  );
}`,
        notes: [
          'The effect with the observer depends on `cursor`. This one word is the difference between a feed that fills the window and one that stops.',
          'Each entry has `tabIndex={-1}`: it can get the focus from a script, but it is no additional stop for the Tab key.'
        ] },
      { label: 'Feed.test.jsx: with an observer that follows the rules', lang: 'jsx',
        code: `import { StrictMode } from 'react';
import { render, screen, cleanup, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createFeed, feedFor } from './feedStore';
import { Feed } from './Feed';

// A window of 800 px, cards of 100 px, and an observer that keeps to the real rules:
// one report at the beginning, and then only when the answer changes.
let scrollY = 0;
const observers = new Set();
class Observer {
  constructor(tell, { rootMargin }) { this.tell = tell; this.margin = parseInt(rootMargin); }
  look() {
    const top = document.querySelectorAll('li').length * 100 - scrollY;
    const seen = top <= 800 + this.margin;
    if (seen !== this.last) { this.last = seen; this.tell([{ isIntersecting: seen }]); }
  }
  observe() { observers.add(this); setTimeout(() => observers.has(this) && this.look()); }
  disconnect() { observers.delete(this); }
}
const rest = (ms = 30) => act(() => new Promise(r => setTimeout(r, ms)));
const scrollTo = async y => { scrollY = y; await act(async () => observers.forEach(o => o.look())); await rest(); };

// a server with 95 finds from the beach
const cards = Array.from({ length: 95 }, (_, i) => ({ id: 95 - i, text: \`Find \${95 - i}\` }));
const server = (size = 20) => vi.fn(async cursor => {
  const from = cursor === null ? 0 : cards.findIndex(c => c.id === cursor) + 1;
  const items = cards.slice(from, from + size);
  return { items, next: from + size < cards.length ? items.at(-1).id : null };
});
const show = feed => render(<StrictMode><Feed feed={feed} title="Finds" renderItem={c => c.text} /></StrictMode>);
const count = () => screen.queryAllByRole('listitem').length;

beforeEach(() => { scrollY = 0; globalThis.IntersectionObserver = Observer; });
afterEach(() => { cleanup(); observers.clear(); });

test('the first page, once, also in StrictMode', async () => {
  const load = server();
  show(createFeed(load));
  await rest();
  expect(count()).toBe(20);
  expect(load.mock.calls).toEqual([[null]]);
});

test('small pages: it goes on until the window is full', async () => {
  const load = server(5);
  show(createFeed(load));
  await rest(60);
  expect(count()).toBe(15);                               // 1,500 px, more than 800 + 600
});

test('scrolling loads three times, then the button is asked for', async () => {
  const user = userEvent.setup();
  const load = server();
  show(createFeed(load));
  await rest();
  for (const y of [1000, 3000, 5000, 7000]) await scrollTo(y);
  expect(count()).toBe(80);
  await user.click(screen.getByRole('button', { name: 'Show more' }));
  await rest();
  expect(count()).toBe(95);
  expect(document.activeElement.textContent).toBe('Find 15');   // the first new one
  expect(screen.queryByRole('button')).toBeNull();
});

test('an error waits for a person', async () => {
  const user = userEvent.setup();
  const good = server();
  let broken = false;
  const load = vi.fn(cursor => (broken ? Promise.reject(new Error('503')) : good(cursor)));
  show(createFeed(load));
  await rest();
  broken = true;
  await scrollTo(1000);
  await scrollTo(0); await scrollTo(1000);
  expect(load).toHaveBeenCalledTimes(2);                  // not again and again
  broken = false;
  await user.click(screen.getByRole('button', { name: 'Try again' }));
  await rest();
  expect(count()).toBe(40);
  expect(load.mock.calls).toEqual([[null], [76], [76]]);  // the same page once more
});

test('back again: everything is there in the first picture', async () => {
  const load = vi.fn((key, cursor) => server()(cursor));
  const first = show(feedFor('all', load));
  await rest();
  await scrollTo(1000);
  expect(count()).toBe(40);
  first.unmount();
  show(feedFor('all', load));
  expect(count()).toBe(40);                               // no waiting
});

test('another filter: the late answer does not get mixed in', async () => {
  let late;
  const load = vi.fn((key, cursor) => key === 'glass'
    ? new Promise(r => { late = () => r({ items: [{ id: 'g1', text: 'Glass' }], next: null }); })
    : server()(cursor));
  const { rerender } = show(feedFor('glass', load));
  rerender(<Feed feed={feedFor('wood', load)} title="Finds" renderItem={c => c.text} />);
  await rest();
  await act(async () => late());
  expect(count()).toBe(20);
  expect(screen.queryByText('Glass')).toBeNull();
});

test('two presses in the same moment: one request', async () => {
  const load = server(), feed = createFeed(load);
  feed.start();
  await rest();
  feed.more(); feed.more();
  await rest();
  expect(load.mock.calls).toEqual([[null], [76]]);
});`,
        notes: [
          'The usual mock calls the function whenever the test wants. It would never have found the feed that stops. A mock must also copy the **silence**.',
          'Vitest and Testing Library were replaced by a small stand-in. In a real browser, one more test is worth it: scroll, open a find, go back, compare the position.'
        ] },
      { label: 'three mistakes, measured', lang: 'jsx',
        code: `// 1. one observer for the whole life of the component
useEffect(() => {
  const observer = new IntersectionObserver(([e]) => { if (e.isIntersecting) loadMore(); });
  observer.observe(end.current);
  return () => observer.disconnect();
}, []);
//    pages of 5: stops at 5 finds, 1 request

// 2. a new observer whenever the state changes, and no guard for errors
useEffect(() => { /* the same */ }, [status]);
//    server answers with an error after 50 ms: 20 requests in one second

// 3. page numbers
fetch(\`/api/finds?offset=\${items.length}&limit=20\`);
//    3 new finds in between:       40 rows, 37 different ones, 3 of them twice
//    3 finds deleted in between:   3 finds are never shown, and nobody notices
//    with a cursor:                40 different ones in both cases`,
        notes: [
          'Number 1 looks right as long as the test data has 20 entries for each page and the screen is small. It breaks on a big monitor.'
        ] }
    ],
    demos: [
      {
        title: 'The beach in a small window',
        intro: 'Scroll in the box. The list has 95 finds. The observer here is the real one of your browser.',
        markup: `<div class="demo-controls"><label>Finds for each page <select class="fd-size"><option value="20">20</option><option value="3">3</option></select></label><label>Observer <select class="fd-obs"><option value="again">a new one after each page</option><option value="once">only one</option></select></label><label><input type="checkbox" class="fd-broken"> the server is down</label><button type="button" class="fd-reset">Start again</button></div>
          <div class="demo-stage"><div class="fd-box" tabindex="0" role="region" aria-label="Finds"><ul class="fd-list"></ul><div class="fd-end"></div><p class="fd-msg"></p><button type="button" class="fd-more">Show more</button></div><p>State: <strong class="fd-state"></strong>, requests: <strong class="fd-req"></strong>, by itself: <strong class="fd-auto"></strong></p></div><p class="demo-readout fd-read" aria-live="polite"></p>`,
        css: '.fd-box{height:220px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:8px 12px}.fd-list{list-style:none;margin:0;padding:0}.fd-list li{padding:9px 4px;border-bottom:1px solid var(--line)}.fd-list li:focus{outline:3px solid #7cc4ff}.fd-end{height:1px}:root[data-theme="light"] .fd-list li:focus{outline-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), things = ['glass float', 'wooden shoe', 'bottle with a letter', 'piece of rope', 'blue shard', 'crab pot'], list = $('.fd-list'); let shown, state, requests, auto, observer, run = 0;
          const paint = () => { G.put($('.fd-state'), state); G.put($('.fd-req'), String(requests)); G.put($('.fd-auto'), auto + ' more'); const b = $('.fd-more'); b.hidden = state === 'end'; b.setAttribute('aria-disabled', String(state === 'loading')); G.put(b, state === 'loading' ? 'Loading...' : state === 'error' ? 'Try again' : 'Show more'); G.put($('.fd-msg'), state === 'error' ? 'The next ones could not be loaded.' : state === 'end' ? 'That was everything, 95 in all.' : ''); };
          function watch() { if (observer) observer.disconnect(); if (typeof IntersectionObserver !== 'function') return; observer = new IntersectionObserver(([e]) => { if (e.isIntersecting && state === 'idle' && shown && auto > 0) { auto--; load(false); } }, { root: $('.fd-box'), rootMargin: '80px 0px' }); observer.observe($('.fd-end')); }
          function load(byHand) {
            if (state === 'loading' || state === 'end') return; const mine = run, from = shown; state = 'loading'; requests++; paint();
            setTimeout(() => {
              if (mine !== run) return;
              if ($('.fd-broken').checked) { state = 'error'; paint(); G.put($('.fd-read'), 'Error. The observer is ignored now, only the button works.'); return; }
              const n = Math.min(95, shown + +$('.fd-size').value); for (let i = shown; i < n; i++) list.append(G.el('li', { tabindex: '-1' }, `Find ${95 - i}: ${things[(95 - i) % 6]}`)); shown = n; state = n === 95 ? 'end' : 'idle'; paint(); G.put($('.fd-read'), `${n - from} more, ${n} in all.`);
              if (byHand && list.children[from]) list.children[from].focus(); if ($('.fd-obs').value === 'again') watch();
            }, 400);
          }
          function start() { run++; shown = 0; state = 'idle'; requests = 0; auto = 3; G.put(list, ''); $('.fd-box').scrollTop = 0; watch(); load(false); }
          $('.fd-more').addEventListener('click', () => { auto = 3; load(true); }); $('.fd-reset').addEventListener('click', start); $('.fd-size').addEventListener('change', start); $('.fd-obs').addEventListener('change', start); start();
        },
        read: 'First scroll down until the button appears. Then choose 3 finds for each page and only one observer: the feed stops, although there is room. With a new observer after each page, it goes on.'
      },
      {
        title: 'Counting or holding on?',
        intro: 'The first page shows the finds 60 to 41. Then something happens at the server, and the second page is loaded.',
        markup: `<div class="demo-controls"><label>New at the top <input type="range" class="oc-new" min="0" max="12" value="3"> <output class="oc-nv"></output></label><label>Deleted from the first page <input type="range" class="oc-del" min="0" max="12" value="0"> <output class="oc-dv"></output></label></div>
          <div class="demo-stage"><p>With an offset: <strong class="oc-off"></strong></p><p>With a cursor: <strong class="oc-cur"></strong></p></div><p class="demo-readout oc-read" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const a = +$('.oc-new').value, b = +$('.oc-del').value, first = Array.from({ length: 20 }, (_, i) => 60 - i), rows = [...Array.from({ length: a }, (_, i) => 60 + a - i), ...Array.from({ length: 60 }, (_, i) => 60 - i).filter(x => !(x <= 60 && x > 60 - b))];
            const off = rows.slice(20, 40), cur = rows.filter(x => x < 41).slice(0, 20), twice = off.filter(x => first.includes(x)), low = Math.min(...off), lost = rows.filter(x => x <= 60 && x >= low && !first.includes(x) && !off.includes(x));
            G.put($('.oc-nv'), String(a)); G.put($('.oc-dv'), String(b)); G.put($('.oc-off'), `${off[0]} to ${off.at(-1)}`); G.put($('.oc-cur'), `${cur[0]} to ${cur.at(-1)}`);
            G.put($('.oc-read'), 'With an offset: ' + (twice.length ? `${twice.length} twice (${twice.join(', ')}). The browser can filter them out.` : lost.length ? `${lost.length} never shown (${lost.join(', ')}). Nobody notices.` : a && b ? 'by chance everything is right, because as many were added as deleted.' : 'everything is right, because nothing has changed.') + ' With a cursor: always the next 20.');
          }
          for (const s of ['.oc-new', '.oc-del']) $(s).addEventListener('input', run);
          run();
        },
        read: 'Pull the first slider to 0 and the second to 3. Twice is annoying. Never shown is worse, because no error message appears.'
      }
    ],
    mistakes: [
      { wrong: 'One observer, created once.', right: 'If the end stays visible, it says nothing more. Create a new one after each page.' },
      { wrong: 'After an error, the observer tries again.', right: 'That gave 20 requests a second. After an error, only the button works.' },
      { wrong: 'The guard is a `useState`.', right: 'Two calls in the same moment both see the old value. Keep the state in the feed or in a ref.' },
      { wrong: '`offset=40`, and duplicates are filtered out.', right: 'The filter does not see what is missing. Ask with a cursor.' },
      { wrong: 'The list lives in the component.', right: 'Then it is gone on the way back, and the browser does not find its place.' },
      { wrong: 'The button is removed while it is loading.', right: 'The focus is gone. Leave it with `aria-disabled` and set the focus to the first new entry afterwards.' },
      { wrong: '`role="feed"`, because it sounds right.', right: 'It demands keys such as Page Down between the entries. Without them, take a normal list.' }
    ],
    say: [
      'I separate the feed from the picture. The feed has four states: idle, loading, error and end. It keeps the entries and the cursor and makes sure that only one request is under way. The component draws it and tells it when the end is near or when somebody has pressed the button.',
      'For the end, I watch an empty element with an IntersectionObserver and a margin of about 600 pixels. The observer only reports changes. If the first page does not fill the window, it would stay silent, so I create a new one after each page.',
      'I ask the server with a cursor, not with a page number, because new entries arrive at the top. After an error I do not try again by myself, because the end is still visible and it would go round in a circle. There is a sentence and a button.',
      'After three automatic pages it stops, so that one can reach the footer. After pressing the button, the focus goes to the first new entry. And the feed lives in a map outside of the component, with the filter as the key. So everything is still there on the way back, and late answers cannot get into the wrong list.'
    ],
    follow: [
      ['How do you restore the scroll position exactly?', 'With normal navigation, the browser does it, as long as the page is high enough in the first picture. In an app with a router, I look at what the router offers, for example `ScrollRestoration` in React Router. For pictures, `width` and `height` must be given, or everything shifts afterwards. If entries were thrown out of the memory, I remember the id of the uppermost visible entry, load around it and scroll to it.'],
      ['What if two requests are answered in the wrong order?', 'Within one feed, this cannot happen, because only one is under way. With a filter, it is the usual trap, and it is solved by the key: each filter has its own feed, and an answer always goes to the feed that asked. If I had only one, I would cancel the old request with `AbortController` and ignore its answer in addition.'],
      ['How do you test the observer?', 'In jsdom it does not exist, so I write one with a simple rule for the height: entries times 100 pixels. It is important that it only reports on a change. A mock that one triggers by hand would have hidden the mistake with the short page. In addition, one test in a real browser with a big window and small pages.'],
      ['When would you use a virtual list?', 'When there are really thousands of entries in the document and measuring shows that layout or memory are the problem. It has a price: search in the page, printing, jumping with a screen reader and different heights all become difficult. With 80 entries and a button, I do not need it. Before that, I try `content-visibility: auto`.'],
      ['Is polling needed for new entries?', 'Not for scrolling down. For new ones at the top, a request every 30 seconds or so with "how many are newer than 95?" is enough, or Server-Sent Events if it has to be fast. The result is only a number at the edge: "3 new finds". They are put in when somebody presses it. Nothing moves while one is reading.']
    ],
    quiz: [
      ['When does an `IntersectionObserver` report?', 'Once at the beginning and then only when the answer changes.'],
      ['Pages of 5 on a big screen, one observer. What happens?', 'It loads one page and stops, because the end stays visible.'],
      ['Which state has no way out except the button?', '`error`. Otherwise a broken server gets request after request.'],
      ['Three entries are deleted between two pages. What does an offset do?', 'It skips three entries. They are never shown.'],
      ['Why does the cursor not change after an error?', 'It is only set together with a page that has come. So the same question is asked again.'],
      ['Why does it stop after three pages?', 'So that one can reach the footer and leave the list.'],
      ['Where does the focus go after "Show more"?', 'To the first new entry.']
    ],
    takeaways: [
      'Four states, and one place that decides.',
      'Watch the end, with a margin, not the scrolling.',
      'A new observer after each page, or it falls silent.',
      'Cursor instead of offset. Missing entries are worse than double ones.',
      'After an error, only a person may ask again.',
      'Three pages by themselves, then a button.',
      'The feed lives outside, with the filter as its key.',
      'Set the focus to the first new entry, and say how many there are.'
    ],
    related: ['intersection', 'offset-vs-cursor-pagination', 'virtualisation', 'instant-back-forward', 'pagination-ellipsis'],
    staff: [
      'Try `content-visibility` before a virtual list.',
      'Never push new entries in at the top while somebody is reading.',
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
      good: [
        'Feed object with states idle, loading, error, end, one request at a time, and a cursor from the server. Watch an empty end element with `rootMargin: 600px`. The observer reports changes only, so recreate it after each page or a short page stops the feed.',
        'After an error only the button retries (a naive loop sent 20 requests a second). Stop after 3 automatic pages so the footer is reachable, focus the first new entry, and keep the feed in a Map keyed by filter so back navigation works.'
      ],
      code: { lang: 'jsx', tags: ['react', 'intersection observer', 'pagination', 'machine coding'], src: "useEffect(() => {\n  const observer = new IntersectionObserver(\n    ([entry]) => { if (entry.isIntersecting) feed.near(); },\n    { rootMargin: '600px 0px' }\n  );\n  observer.observe(end.current);\n  return () => observer.disconnect();\n}, [feed, cursor]);            // a new one after each page\n\n// near(): only if idle and automatic pages are left\n// more(): the button, also after an error" }
    }
  });
})();
