(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('feed', {
    schema: 3,
    id: 'feed',
    track: 'design',
    order: 11,
    level: 'Medium',
    title: 'Design an infinite news feed',
    concepts: ['architecture', 'performance', 'caching', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can plan an endless news feed: what you ask first, what the server returns, and how the page stays fast and calm.',
    ask: ['Design a **news feed** that you can scroll for a long time. Where do you begin?', 'What does **one request** look like, and what is in the answer?', 'How does the page stay **smooth** after 500 posts?', 'What happens when **new posts** arrive, or when someone goes **back**?'],
    plain: 'A list of posts that never ends, as in every social network. How would you plan it before you write code?',
    start: {
      know: 'You know lists in React, `fetch`, and pages with a cursor. You have built the scrolling itself. New here is the design around it: data, pictures, new posts and going back.',
      need: 'In a design question nobody expects finished code. They want to see that you **ask**, decide and give reasons. We follow the same order as in an interview.'
    },
    words: [
      ['Feed', 'A long list of posts, newest or best first.'], ['Cursor', 'A sign for "continue after this post".'], ['Contract', 'What the client sends and what the server returns.'], ['Prefetch', 'Load before it is needed.'], ['Virtualisation', 'Only the visible posts are in the DOM.'], ['LCP', 'When is the largest thing visible?'], ['CLS', 'How much does the page jump?'], ['INP', 'How fast does it react to a click?'], ['Optimistic update', 'Show the change before the server has answered.']
    ],
    big: [
      { figure: 'overview' },
      { ordered: ['Ask: what kind of feed?', 'Agree on the answer of the server.', 'Draw the first posts quickly.', 'Load the next page in time.', 'Stay light with many posts.', 'New posts, going back, errors.'] }
    ],
    lesson: [
      {
        title: 'Ask before you draw',
        body: [
          { word: ['Feed', 'There are two kinds, and they lead to different solutions.'] },
          { table: { title: 'Good questions', head: ['Question', 'Why it matters'], rows: [['Sorted by time or by score?', 'decides how the pages are cut'], ['What is in a post? Text, pictures, video?', 'decides the weight of the page'], ['How many posts does someone see per visit?', '20 or 500 is a great difference'], ['Phone or computer? Slow networks?', 'decides the budget'], ['Can you like and comment?', 'then you need changes, too']] } },
          'Say your assumptions aloud: "I assume a phone, pictures, sorted by score, about 100 posts per visit."',
          { think: { q: 'Why not start with "I take React with virtualisation"?', a: 'You do not know yet whether anybody sees so many posts. First the problem, then the tool.' } }
        ]
      },
      {
        title: 'The contract with the server',
        body: [
          { word: ['Contract', 'Write down one request and one answer. Everybody understands this at once.'] },
          { lines: { title: 'request and answer', lang: 'json', rows: [
            ['GET /api/feed?after=c_81&limit=20', 'The request: "Give me 20 posts that come after `c_81`".'],
            ['{', ''],
            ['  "posts": [', 'The answer contains a list of posts.'],
            ['    {', ''],
            ['      "id": "p_82",', 'The id of the post. It serves as the `key` and for avoiding duplicates.'],
            ['      "author": { "id": "u_7", "name": "Asha" },', 'The author comes along, so the page needs no second request per post.'],
            ['      "text": "A new book.",', 'The text of the post.'],
            ['      "image": { "src": "/img/82.webp", "width": 800, "height": 600, "alt": "A blue book" },', 'Width and height are included. So the browser can reserve the space before the image is loaded. `alt` is for screen readers.'],
            ['      "likes": 12,', 'The number of likes.'],
            ['      "liked": false', 'Whether **you** have liked it. The heart needs this for its colour.'],
            ['    }', ''],
            ['  ],', ''],
            ['  "next": "c_101"', 'Send this cursor with the next request.'],
            ['}', '']
          ] } },
          { word: ['Cursor', '`next` says where it goes on. Not `page=2`: if a new post appears at the top in the meantime, everything moves by one, and you see a post twice.'] },
          'Everything for one card is in **one** answer. The size of the picture is included, so that the space can be reserved.',
          { think: { q: 'How does the client know that the feed has ended?', a: '`next` is `null`.' } }
        ]
      },
      {
        title: 'The first posts, quickly',
        body: [
          { word: ['LCP', 'The largest thing on the screen, usually the first picture, should be there within 2.5 seconds.'] },
          { ordered: ['The first page comes as finished HTML from the server.', 'The first picture gets `fetchpriority="high"`.', 'All pictures further down get `loading="lazy"`.', 'Before that: grey boxes in the right size.'] },
          { word: ['CLS', 'Nothing must jump. So width and height of every picture are known in advance.'] },
          { think: { q: 'What is wrong with `loading="lazy"` for all pictures?', a: 'The first one is visible at once. With `lazy` it is loaded later than necessary.' } }
        ]
      },
      {
        title: 'Load the next page in time',
        body: [
          { word: ['Prefetch', 'If you only load at the end of the list, people see a spinner every 20 posts. So load earlier.'] },
          { code: { label: 'watch an element before the end', lang: 'js', src: "const observer = new IntersectionObserver(\n  entries => { if (entries[0].isIntersecting) loadMore(); },\n  { rootMargin: '1000px' },        // 1000 pixels before it is visible\n);\nobserver.observe(sentinel);         // a small empty element at the end of the list" } },
          'How early? People scroll perhaps 1000 pixels per second, and the answer takes 0.5 seconds. So at least 500 pixels, better twice as much.',
          'While a request is running, start **no** second one. Otherwise the same page arrives twice.',
          { demo: 0 },
          { think: { q: 'What do you show if the next page fails?', a: 'The posts that are there remain. At the end you see: "Could not load more" with a button "Try again".' } }
        ]
      },
      {
        title: 'Stay light with many posts',
        body: [
          { word: ['INP', 'With 500 posts with pictures and buttons, the page has perhaps 20,000 elements. Every click becomes slower.'] },
          'There are two tools, from simple to laborious:',
          { lines: { title: 'First the simple one', lang: 'css', rows: [
            ['.post { content-visibility: auto; }', 'The browser does not calculate posts outside the window.'],
            ['contain-intrinsic-size: auto 500px;', 'An estimated height, so that the scroll bar does not jump.']
          ] } },
          { word: ['Virtualisation', 'If this is not enough: only the visible posts are in the DOM. This saves more, but it costs: search in the page (Ctrl+F) no longer finds everything, and heights must be measured.'] },
          { think: { q: 'How do you decide which one you need?', a: 'Measure: go to 500 posts on a cheap phone, and look at the reaction to a click.' } }
        ]
      },
      {
        title: 'For keyboard and screen reader',
        body: [
          'An endless list is difficult for people who do not see it. How many posts are there? Where am I? How do I get past it, to the footer? For this there is a role of its own:',
          { lines: { title: 'a feed that explains itself', lang: 'html', rows: [
            ['<h2 id="news">News</h2>', 'A heading. You can jump to it.'],
            ['<div role="feed" aria-labelledby="news" aria-busy="false">', '"This is a list that grows." While loading, `aria-busy="true"`: please wait, it is being changed.'],
            ['  <article aria-posinset="1" aria-setsize="-1" aria-labelledby="p82-t" tabindex="0">', 'Post 1 of … **-1 means: nobody knows the total.** `tabindex="0"`, so that you can jump from post to post.'],
            ['    <h3 id="p82-t">Asha: a new book</h3>', 'The name of the post. This is what is read first.'],
            ['    <p>…</p>', 'The content.'],
            ['  </article>', 'The end of the post.'],
            ['</div>', 'The end of the feed.']
          ] } },
          'With the role `feed` you promise certain keys. If you do not build them, leave the role out and take a normal list:',
          { table: { title: 'Keys in a feed', head: ['Key', 'Goes to'], rows: [
            ['Page Down', 'next post'],
            ['Page Up', 'previous post'],
            ['Ctrl + End', 'the first thing **after** the feed, for example the footer'],
            ['Ctrl + Home', 'the first thing before it']
          ] } },
          { play: { id: 'keys', title: 'Try it: from post to post', task: 'Post 3 is the last loaded one. What should happen with Page Down there?', js: "function feedKey(key, at, loaded) {                     // at: index of the post with the focus\n  if (key === 'PageDown') {\n    const next = Math.min(at + 1, loaded - 1);\n    return { focus: next, loadMore: next >= loaded - 2 };      // near the end: fetch the next page in time\n  }\n  if (key === 'PageUp') return { focus: Math.max(at - 1, 0), loadMore: false };\n  return null;                                          // not our key: leave it to the browser\n}\nconsole.log(feedKey('PageDown', 0, 4));\nconsole.log(feedKey('PageDown', 2, 4));\nconsole.log(feedKey('PageUp', 0, 4));\nconsole.log(feedKey('Tab', 0, 4));" } },
          'And three things that help everybody:',
          { ordered: ['A link before the feed: "Skip the news". Then with the keyboard one reaches the rest of the page.', 'After three automatic pages, a button "Load more". So there is an end, and the footer can be reached.', 'When posts are added, do **not** read them all out. A short "20 more posts loaded" in a line with `role="status"` is enough.'] },
          'With virtualisation posts disappear from the page. The one with the focus must stay, otherwise the person is suddenly at the beginning of the page.',
          { think: { q: 'Why `aria-setsize="-1"` and not simply 20, the number of loaded posts?', a: '"3 of 20" would be a lie, because more are coming. -1 is the official value for "unknown".' } }
        ]
      },
      {
        title: 'New posts, likes and going back',
        body: [
          '**New posts** must not appear at the top by themselves. The page would jump away under the finger. Show a button: "3 new posts".',
          { word: ['Optimistic update', 'A **like** should be visible at once. We change the number immediately, send the request, and take it back if it fails.'] },
          { stepper: 'like' },
          '**Going back** from a post: the person wants to see the same place. So keep the loaded posts in a cache, and remember **which post** was at the top. Not the pixels: heights can be different afterwards.',
          { demo: 1 },
          { think: { q: 'The server sends a kind of post that your version does not know, for example a poll. What do you do?', a: 'Leave it out and count it. Never crash the whole feed. Old versions of an app live for months.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Sorted by score', body: [
        'A score changes all the time, so a cursor "after score 81" does not work. The server calculates the order once per visit and stores the list of ids. The cursor is then a position in this list.'
      ] },
      { title: 'Accessibility', body: [
        'Each post is an `<article>` with a heading. The number of posts is not known, so nobody can reach the footer. Offer a "Load more" button after a few pages, or put the footer links somewhere else.'
      ] },
      { title: 'Endless is not always good', body: [
        'For searching, page numbers are better. And after a while it is fair to say "You have seen everything new".'
      ] },
      { title: 'What do you measure?', body: [
        'LCP, CLS and INP of real visitors, how often the next page came too late, and the share of failed requests.'
      ] }
    ],
    walk: [
      'The heart of the client: a small state with clear rules. It works without React, so you can test it:',
      { play: { id: 'state', title: 'The state of the feed', js: "const start = { posts: [], next: '', status: 'idle' };    // idle, loading, failed, end\n\nfunction feed(state, action) {\n  switch (action.type) {\n    case 'load':\n      if (state.status === 'loading' || state.status === 'end') return state;\n      return { ...state, status: 'loading' };\n    case 'loaded': {\n      const known = new Set(state.posts.map(post => post.id));\n      const fresh = action.posts.filter(post => !known.has(post.id));      // never twice\n      return {\n        posts: [...state.posts, ...fresh],\n        next: action.next,\n        status: action.next === null ? 'end' : 'idle',\n      };\n    }\n    case 'failed':\n      return { ...state, status: 'failed' };          // the posts remain\n  }\n}\n\nlet s = feed(start, { type: 'load' });\nconsole.log('second load ignored:', feed(s, { type: 'load' }) === s);\ns = feed(s, { type: 'loaded', posts: [{ id: 1 }, { id: 2 }], next: 'c2' });\ns = feed(feed(s, { type: 'load' }), { type: 'loaded', posts: [{ id: 2 }, { id: 3 }], next: null });\nconsole.log(s.posts.map(p => p.id).join(' '), '|', s.status);\nconsole.log(feed(s, { type: 'load' }).status);", task: 'Add an action `refresh` that puts new posts at the top, but only after a click on "3 new posts".' } },
      { lines: { title: 'The rules', lang: 'js', rows: [
        ["status === 'loading'", 'Never two requests for the same page.'],
        ['known.has(post.id)', 'No post appears twice, even if the server repeats one.'],
        ["'failed' keeps posts", 'An error at the end does not destroy what is there.']
      ] } },
      'In a real project, TanStack Query does this part (`useInfiniteQuery`). In the interview you say so, and still explain the rules.'
    ],
    mistakes: [
      { wrong: 'Beginning with the tools.', right: 'First questions and assumptions, then the contract.' },
      { wrong: '`page=2` for a feed.', right: 'A cursor. Otherwise posts appear twice or are missing.' },
      { wrong: 'New posts jump to the top by themselves.', right: 'A button: "3 new posts".' },
      { wrong: 'Remembering the pixels for going back.', right: 'Remember the post that was at the top.' },
      { wrong: 'All pictures `lazy`.', right: 'The first one with high priority.' },
      { wrong: '`role="feed"` without the keys Page Up and Page Down.', right: 'Build the keys, or take a normal list with headings.' }
    ],
    say: [
      'First I ask: by time or by score, what is in a post, how many per visit, and which devices. Then I write down one request and one answer, with a cursor and with the size of the pictures.',
      'The first page comes as HTML, the first picture has priority. An IntersectionObserver loads the next page about 1000 pixels before the end, never two at the same time.',
      'For many posts I begin with content-visibility, and take virtualisation only if a measurement demands it. New posts wait behind a button, likes are optimistic, and for going back I remember the post.'
    ],
    follow: [
      ['How do you prevent posts from appearing twice?', 'With a cursor on the server, and in the client by comparing the ids.'],
      ['How do you make likes safe against fast tapping?', 'Send the wish ("liked: true"), not "one more". And only one request per post at a time.'],
      ['What happens without a network?', 'Show the posts from the cache with a hint, and load again as soon as the network is back.'],
      ['How would you add advertising?', 'The server puts it into the list as a kind of post of its own, with a fixed height, so that nothing jumps.'],
      ['How do you make an endless feed accessible?', '`role="feed"` with articles, Page Up and Page Down from post to post, `aria-busy` while loading, a way past it, and after some pages a button.']
    ],
    quiz: [
      ['What do you do first in a design question?', 'Ask, and say your assumptions.'],
      ['Why a cursor and no page number?', 'New posts at the top would move everything.'],
      ['Why does the answer contain width and height of the picture?', 'So that the space can be reserved, and nothing jumps.'],
      ['When does the next page load?', 'Before the end is visible, for example 1000 pixels earlier.'],
      ['What happens with new posts?', 'They wait behind a button.'],
      ['What do you remember for going back?', 'The loaded posts, and which one was at the top.'],
      ['What does `aria-setsize="-1"` say?', 'The total number is not known.']
    ],
    takeaways: [
      'Questions, contract, then code.',
      'Cursor and size of the pictures.',
      'Load early, but only once.',
      'Nothing jumps under the finger.',
      'Measure before you virtualise.'
    ],
    figures: [
      {
        id: 'overview', viewBox: '0 0 360 180', title: 'The parts',
        desc: 'Server returns posts and next. The cache in the browser stores them. The page shows them. The observer at the end asks for the next page.',
        caption: 'A circle: the end of the list becomes visible, and the next page is requested.',
        svg: `${B(8, 60, 90, 56, 'f-grey', 'Server', 'posts, next')}${A('M98 88 H130')}${B(134, 60, 92, 56, 'f-yellow', 'State', 'all posts')}${A('M226 88 H258')}${B(262, 12, 92, 110, 'f-blue', 'Page', 'cards')}${B(262, 134, 92, 36, 'f-green', 'end')}${L('M262 152 H53')}${A('M53 152 V120')}${T(160, 146, 'soon visible: load more', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'like', viewBox: '0 0 360 150', title: 'An optimistic like',
        desc: 'Before 12. Click: 13 at once, request runs. Success: 13 remains. Error: back to 12 with a message.',
        svg: frames([
          ['The post has 12 likes. The user presses the heart.', `${B(20, 20, 140, 60, 'f-blue', '12 likes', 'page')}${B(200, 20, 140, 60, 'f-grey', '12 likes', 'server')}`],
          ['The page shows 13 at once. The request is only just on its way.', `${B(20, 20, 140, 60, 'f-yellow', '13 likes', 'not confirmed yet')}${A('M160 50 H196')}${B(200, 20, 140, 60, 'f-grey', '12 likes', 'server')}`],
          ['The server has stored it. Nothing changes any more for the user.', `${B(20, 20, 140, 60, 'f-green', '13 likes', 'confirmed')}${A('M200 50 H164')}${B(200, 20, 140, 60, 'f-green', '13 likes', 'server')}`],
          ['Or it fails: then back to 12, with a short message.', `${B(20, 20, 140, 60, 'f-red', '12 likes', 'taken back')}${B(200, 20, 140, 60, 'f-grey', '12 likes', 'server')}${T(180, 118, 'Your like was not saved.', 'd-text d-mid')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'How early must you load?',
        intro: 'Set the scrolling speed and the waiting time for the server.',
        markup: `<div class="demo-controls"><label>Speed <input type="range" class="fe-v" min="200" max="3000" step="100" value="1000"></label><label>Answer takes <input type="range" class="fe-w" min="100" max="3000" step="100" value="500"></label><label>Load before the end <input type="range" class="fe-m" min="0" max="4000" step="100" value="300"></label></div><div class="demo-stage"><p>Needed: <b class="fe-n"></b> px</p><p>Result: <b class="fe-o"></b></p></div><p class="demo-readout fe-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const v = +$('.fe-v').value, w = +$('.fe-w').value, m = +$('.fe-m').value, n = Math.round(v * w / 1000), late = Math.max(0, w - m / v * 1000); $('.fe-n').textContent = n; G.put($('.fe-o'), late ? 'spinner for ' + Math.round(late) + ' ms' : 'nobody notices it'); G.put($('.fe-r'), v + ' px per second, ' + w + ' ms waiting, loading begins ' + m + ' px before the end.'); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Speed times waiting time gives the distance. On a slow network you need more.'
      },
      {
        title: 'New posts arrive',
        intro: 'You are in the middle of the list. Then two new posts arrive.',
        markup: `<div class="demo-controls"><label>Way <select class="np-w"><option value="j">put them at the top at once</option><option value="b">show a button</option></select></label><button type="button" class="np-n">Two new posts arrive</button><button type="button" class="np-x">From the beginning</button></div><div class="demo-stage"><button type="button" class="np-p" hidden></button><p class="np-l"></p></div><p class="demo-readout np-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let top = 1, wait = 0, total = 5;
          function draw(t) { $('.np-l').textContent = 'On the screen: ' + [0, 1, 2].map(i => 'post ' + (total - top - i)).join(', '); $('.np-p').hidden = !wait; $('.np-p').textContent = wait + ' new posts'; G.put($('.np-r'), t); }
          const reset = () => { top = 1; wait = 0; total = 5; draw('You are reading posts 4, 3 and 2.'); };
          $('.np-n').addEventListener('click', () => { if ($('.np-w').value === 'j') { total += 2; draw('Everything has moved by two places. You have lost your line.'); } else { wait += 2; draw('Nothing moves. You decide when you want to see them.'); } });
          $('.np-p').addEventListener('click', () => { total += wait; top = 0; wait = 0; draw('Now the page goes to the top, because you wanted it.'); }); $('.np-x').addEventListener('click', reset); $('.np-w').addEventListener('change', reset); reset();
        },
        read: 'Anyone who is reading must never lose their place.'
      }
    ],
    prereqs: [['offset-vs-cursor-pagination', 'why a page number is wrong here'], ['virtualisation', 'only the visible rows'], ['performance-basics', 'LCP, CLS and INP']],
    related: ['infinite-scroll-feed', 'virtualized-list-dynamic-heights', 'offset-vs-cursor-pagination', 'news-feed-client-data-layer', 'performance-basics', 'design-photo-sharing'],
    staff: [
      'Give each kind of card an owner and a budget, and the feed owns the frame.',
      'Define "seen" once: half of the card, one second, once in a visit.',
      'Test an end on purpose: "You have seen everything since yesterday".',
      'Halve the pictures before you touch the servers.'
    ],
    sources: [
      ['web.dev: Optimise Largest Contentful Paint', 'https://web.dev/articles/optimize-lcp'],
      ['MDN: content-visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility'],
      ['W3C APG: Feed pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/feed/'],
      ['MDN: overflow-anchor, scroll anchoring', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-anchor'],
      ['web.dev: Back/forward cache', 'https://web.dev/articles/bfcache'],
      ['MDN: Navigator.sendBeacon()', 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon'],
      ['MDN: fetchpriority on img', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img#fetchpriority']
    ],
    portal: {
      good: ['Ask first (time or score, content, posts per visit, devices), then the contract: posts with image sizes and a cursor. For a ranked feed the server fixes the order once per visit.', 'First page as HTML, next page loaded before the end, `content-visibility` before virtualisation, new posts behind a button, optimistic likes, going back to the post and not to a pixel.'],
      code: { lang: 'js', tags: ['architecture', 'performance', 'caching'], src: "function feed(state, action) {\n  switch (action.type) {\n    case 'load':                                    // never two at once\n      return state.status === 'loading' || state.status === 'end' ? state : { ...state, status: 'loading' };\n    case 'loaded': {\n      const known = new Set(state.posts.map(p => p.id));\n      const fresh = action.posts.filter(p => !known.has(p.id));      // never twice\n      return { posts: [...state.posts, ...fresh], next: action.next, status: action.next === null ? 'end' : 'idle' };\n    }\n    case 'failed': return { ...state, status: 'failed' };            // the posts stay\n  }\n}" }
    }
  });
})();
