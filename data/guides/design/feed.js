(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: a phone with cards, the list of ids, what waits, a remark.
  const fr = (what, cards, ids, wait, note, pill) => `${T(12, 20, what, 'd-warn')}<rect class="f-none d-line" x="16" y="32" width="170" height="166" rx="14"/>${cards.map(([n, y, h, f]) => B(26, y, 150, h, f || 'f-grey', [n, 'd-small'])).join('')}${pill ? B(46, 38, 110, 24, 'f-yellow', [pill, 'd-small']) : ''}
    ${T(220, 52, 'ids', 'd-dim')}${B(220, 60, 488, 34, 'f-blue', [ids, 'd-mono d-small'])}${T(220, 122, 'waiting', 'd-dim')}${B(220, 130, 200, 34, wait ? 'f-yellow' : 'f-none d-dash', [wait || 'nothing', 'd-mono d-small'])}${T(220, 194, note, 'd-text')}`;

  registerGuide('feed', {
    schema: 2,
    id: 'feed', track: 'design', order: 11, level: 'Medium',
    title: 'Design an infinite news feed',
    concepts: ['architecture', 'performance', 'caching', 'accessibility'],
    verified: '2026-12-25',
    goal: '"Walls" is an app for murals: people photograph painted walls in their town, and members follow the painters. The start page is a feed without an end. Ilka scrolls through it on the tram, opens a picture, goes back, and stands at the top again, forty pictures away. By the end of this guide you will be able to lead a design interview about such a feed: with questions and numbers first, a contract with the server, an order that does not change under the reader, pictures that do not push the page around, and a plan for the way back and for the day when something breaks.',
    question: ['Design an infinite news feed.'],
    ask: [
      'Design a **news feed** that people can scroll for a long time. Where do you begin?',
      'What does **one request** to the server look like, and what does the answer contain?',
      'How does the feed stay **smooth** after 500 posts, and what happens when **new posts** arrive?',
      'Somebody opens a post and presses **Back**. What do they see?'
    ],
    plain: 'A page shows posts, one below the other. When you come near the end, more are there already. New ones do not push away what you are reading, and when you come back, you are where you were.',
    expects: [
      'That you ask for **numbers** and for what matters, before you draw boxes.',
      'That you design the **answer of the server**: it must hold everything that a card needs, also the size of the picture.',
      'That you see the problem of a **ranked** feed: its order changes while somebody reads.',
      'That you choose between simple and complicated ways of drawing, with a reason.',
      'That you speak about Back, failures, screen readers and measuring without being asked.'
    ],
    words: [
      ['Feed', 'A list of posts without a visible end, made for one person.'],
      ['Ranked feed', 'Ordered by a score and not only by time.'],
      ['Contract', 'What client and server have agreed on: questions, answers, errors.'],
      ['Cursor', 'A note from the server that says where the next page begins.'],
      ['Snapshot', 'A state that is kept as it was at one moment.'],
      ['Prefetch', 'To load something before it is needed.'],
      ['Windowing', 'Only the cards near the visible part exist in the page. Also called virtualisation.'],
      ['`content-visibility`', 'CSS that lets the browser skip the work for parts outside of the screen.'],
      ['LCP', 'Largest Contentful Paint: when the largest thing on the first screen is there.'],
      ['CLS', 'Cumulative Layout Shift: how much things jump while the page loads.'],
      ['INP', 'Interaction to Next Paint: how long the page needs to answer a tap.'],
      ['Placeholder', 'A coloured box in the right size, until the picture is there.'],
      ['Back/forward cache', 'The browser keeps a whole page in memory and shows it again at once.'],
      ['Anchor', 'A card at which you hold on when everything around it changes.']
    ],
    prereqs: [
      ['infinite-scroll-feed', 'the component: watching the end, states, footer'],
      ['offset-vs-cursor-pagination', 'why a page number is wrong here'],
      ['performance-basics', 'LCP, CLS and INP']
    ],
    analogy: {
      title: 'a walk with a guide',
      paras: [
        'Ilka once booked a walk to the murals of the town. The guide had a **plan in the pocket**: thirty walls, in a good order for this group. If a new wall was painted during the walk, the guide did not turn the group around. They said at a corner: "There are three new ones near the station. Who wants to see them?" The plan stayed the same for this group. The next group got a new one.',
        'The guide also walked a little ahead and opened the gate of the next yard, so nobody had to wait. And when somebody went into a side street to look at one wall more closely, they found the group again at the **same corner**. A bad guide makes a new plan at each corner. Then the group sees one wall twice, never sees another one, and does not know why.'
      ]
    },
    figures: [
      {
        id: 'map', viewBox: '0 0 720 224', title: 'The whole design on one page',
        desc: 'From left to right: the reader with the screen, the page with store, list and cards, the feed service with ranking and kept order, and the post service. Pictures come from a CDN directly to the cards.',
        caption: 'Draw this first, with **few** boxes. Then ask which one the interviewer wants to open.',
        svg: `${B(12, 60, 110, 70, 'f-grey', ['screen', 'd-bold'], ['cards, pill', S])}${A('M124 95 H156')}${A('M156 108 H124')}${B(160, 40, 190, 110, 'f-blue', ['the page', 'd-bold'], ['store: ids, posts, waiting', S], ['asks early, keeps the place', S])}${A('M352 84 H396')}${A('M396 104 H352')}${B(400, 40, 150, 110, 'f-green', ['feed service', 'd-bold'], ['ranks', S], ['keeps the order', S])}${A('M552 95 H586')}${B(590, 60, 118, 70, 'f-grey', ['posts, likes', 'd-bold'], ['database', S])}
          ${B(160, 180, 190, 38, 'f-yellow', ['pictures from a CDN', 'd-text'])}${A('M158 199 C90 199 67 180 67 134')}${T(374, 24, 'first page: HTML from the server', S + ' d-mid')}`
      },
      {
        id: 'card', viewBox: '0 0 720 232', title: 'One card, and what the answer must hold for it',
        desc: 'On the left a card with the name of the painter, a picture box, a text and a like button. On the right the fields of the answer: author with name and avatar, picture with width, height, colour and several sizes, alternative text, whether I like it and the number of likes, kind, and why it is shown.',
        caption: 'If a card has to ask again, the feed flickers. **Width and height** belong into the answer.',
        svg: `${B(12, 12, 210, 208, 'f-grey')}${T(28, 38, 'Painter: Oda', 'd-bold')}${B(24, 50, 186, 98, 'f-yellow', ['picture box', 'd-small'])}${T(28, 172, 'Whale, Harbour Street')}${T(28, 204, 'Like, 214', 'd-good')}
          ${[["kind: 'mural'", 'which card draws it?', 30], ["author: { id, name, avatar }", 'no second request', 66], ["image: { width: 1600, height: 1200,", 'the box has its size at once', 102], ["  color: '…', sizes: [400, 800, 1600] }", 'placeholder and choice', 126], ["alt: 'A blue whale on a …'", 'written by a person', 162], ['liked: true, likes: 214', 'my heart is known', 198]].map(([a, b, y]) => `${T(250, y, a, 'd-mono d-small')}${T(708, y, b, S + ' d-end')}`).join('')}`
      },
      {
        id: 'order', viewBox: '0 0 720 236', title: 'The order changes while you read',
        desc: 'First row: the order when Ilka opens the app: A, B, C, D, E, F. She has seen page one with A, B, C. Second row: a minute later the order is A, E, B, C, F, D, because E got many likes. Page two of the new order is C, F, D: C comes twice, and E is never shown. Third row: with the kept order page two is D, E, F.',
        caption: 'A new ranking for each page: **C twice, E never**. A kept order: every post once.',
        svg: `${[['at 8:00', 'ABCDEF', 0], ['a minute later', 'AEBCFD', 1], ['kept order', 'ABCDEF', 2]].map(([t, s, r]) => `${T(12, 48 + r * 80, t, 'd-bold')}${[...s].map((c, i) => B(150 + i * 62 + (i > 2 ? 26 : 0), 24 + r * 80, 54, 40, r === 1 && c === 'C' ? 'f-red' : r === 1 && c === 'E' ? 'f-yellow' : i < 3 ? 'f-green' : 'f-blue', [c, 'd-bold'])).join('')}`).join('')}${T(238, 84, 'page 1, already read', S + ' d-mid')}${T(560, 48, 'page 2 to come', 'd-dim')}${T(560, 118, 'C again,', 'd-bad')}${T(560, 138, 'E never seen', 'd-warn')}${T(560, 208, 'D, E, F: all once', 'd-good')}`
      },
      {
        id: 'ahead', viewBox: '0 0 720 200', title: 'How early must the next page be ordered?',
        desc: 'A thumb scrolls 2.5 pixels per millisecond. The answer takes 900 milliseconds. In this time the page moves 2,250 pixels. With a reserve of half, the next page must be ordered 3,375 pixels before the end, about four screens.',
        caption: 'Distance = speed times waiting time, with a reserve. **600 pixels** is a guess, this is a sum.',
        svg: `${B(12, 70, 110, 60, 'f-grey', ['screen', 'd-bold'], ['800 px', S])}${B(126, 70, 380, 60, 'f-blue', ['cards that are there already', 'd-text'], ['3,375 px', S])}${B(510, 70, 198, 60, 'f-none d-dash', ['next page', 'd-bold'], ['arrives in 900 ms', S])}${A('M130 48 H500')}${T(315, 38, '2.5 px per ms x 900 ms x 1.5', 'd-mono d-mid')}${T(12, 166, 'order here', 'd-good')}${A('M60 150 V134', '-good')}${T(708, 166, 'the end comes just in time', 'd-dim d-end')}`
      },
      {
        id: 'draw', viewBox: '0 0 720 214', title: 'Three ways to draw a long list',
        desc: 'Three columns. All cards in the page: simple, good for about 100 to 200 cards. content-visibility auto: one line of CSS, all cards exist, the browser skips the work outside of the screen, search in the page and Back still work. Windowing: only about 15 cards exist, needed for thousands, costs measuring, search, focus and Back.',
        caption: 'Go one step further to the right only when a **measurement** says so.',
        svg: `${[['all cards', 'f-green', ['nothing to build', 'fine for 100 to 200', 'search and Back work']], ['content-visibility', 'f-blue', ['one rule of CSS', 'fine for many hundred', 'search and Back work']], ['windowing', 'f-yellow', ['a library, much care', 'for thousands', 'heights, focus, search,', 'Back: all your work']]].map(([t, f, l], i) => `${B(12 + i * 236, 12, 224, 44, f, [t, i === 1 ? 'd-mono d-bold' : 'd-bold'])}${l.map((s, k) => T(24 + i * 236, 88 + k * 30, s)).join('')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'tram', viewBox: '0 0 720 210', title: 'Ilka on the tram',
      desc: 'Seven frames with the phone, the list of ids, the waiting posts and a remark. The first page comes as HTML, the next page is ordered early, new posts wait behind a button, a post is opened, Back returns to the same card, the button brings the new posts, and a failure leaves everything in place.',
      svg: `<g class="step-frame" data-caption="Step 1: the first page comes as finished HTML. Each picture has a coloured box in the right size, and only the first one is loaded with high priority.">${fr('8:02, the app opens', [['mural 1', 44, 80], ['mural 2', 130, 60]], '1, 2, … 20', '', 'next: "visit a7, from 20"')}</g>
        <g class="step-frame" data-caption="Step 2: Ilka scrolls quickly. Four screens before the end, the next page is ordered. It arrives before the end does.">${fr('scrolls, card 13 at the top', [['mural 13', 44, 50], ['mural 14', 100, 90]], '1, 2, … 20, 21, … 40', '', 'The order is the one from 8:02.')}</g>
        <g class="step-frame" data-caption="Step 3: two new murals arrive. They do not move anything. A button says that they are there.">${fr('two new posts arrive', [['mural 13', 66, 44], ['mural 14', 116, 74]], '1, 2, … 40', '51, 50', 'Nothing jumps under the thumb.', '2 new')}</g>
        <g class="step-frame" data-caption="Step 4: Ilka opens mural 14. The page remembers the card at the top edge and how far it was cut off.">${fr('opens mural 14', [['mural 14, large', 44, 140, 'f-green']], '1, 2, … 40', '51, 50', 'remembered: card 13, 12 px above the edge')}</g>
        <g class="step-frame" data-caption="Step 5: Back. The list is still in the store, card 13 is measured and moved to the same place. No request was needed.">${fr('presses Back', [['mural 13', 66, 44], ['mural 14', 116, 74]], '1, 2, … 40', '51, 50', 'The same card at the same place.', '2 new')}</g>
        <g class="step-frame" data-caption="Step 6: now Ilka wants the new ones. The waiting posts go to the front, and the page goes to the top, because that was the wish.">${fr('presses "2 new"', [['mural 51', 44, 70, 'f-green'], ['mural 50', 120, 70, 'f-green']], '51, 50, 1, 2, … 40', '', 'Only now the order changes.')}</g>
        <g class="step-frame" data-caption="Step 7: a tunnel. The next page fails. Everything that is there stays, and a line with a button stands at the end.">${fr('no signal in the tunnel', [['mural 40', 44, 80], ['Try again', 134, 40, 'f-red']], '51, 50, 1, 2, … 40', '', 'state: failed, and 42 posts to look at')}</g>`
    }],
    bigPicture: [
      'The guide "Infinite Scroll Feed" builds the component: watching the end, the states, the footer. Here we stand one step further back. The task is a **conversation of 45 minutes**, and nobody expects code. They want to see how you decide.',
      { figure: 'map' },
      'A good order is: questions and numbers (8 minutes), the picture above (5), the contract with the server (8), then the two or three deep parts that this product really needs (15), and at the end failures, measuring and what you would leave out (9).',
      'We go through it with the app "Walls". The small pieces of code at the end are only there to show that the ideas hold.'
    ],
    stepsIntro: [
      'Each step begins with a question that you can say aloud.'
    ],
    steps: [
      {
        title: 'ask what kind of feed it is',
        body: [
          '"Is the feed ordered by **time** or by a **score**?" This is the most important question, because a score changes while somebody reads. (A score: new murals of painters that you follow, and popular ones near you.)',
          '"What is in a post?" (One picture, a short text, likes. Sometimes an event.) "On which devices?" (Nine of ten on a phone, often on the tram.) "How new must it be?" (A minute old is fine.) "Can it be read without an account?" (Yes, a public version, and it should be found by search engines.)',
          'Then the numbers, roughly:',
          { table: { title: 'A sum on the edge of the whiteboard', head: ['Question', 'Sum', 'Result'], rows: [['pages per day', '50,000 people × 3 visits × 4 pages', '600,000'], ['requests per second', '600,000 / 86,400, and five times that at the peak', '7, peak 35'], ['one page of 20 posts', '20 pictures × 80 KB + 15 KB of data', '1.6 MB'], ['kept orders at the peak', '15,600 visits in half an hour × 500 ids × 8 bytes', '62 MB']], note: 'The numbers are assumptions, and you say so. They show where the weight is: not in the data, but in the pictures.' } },
          'So this is not a problem of the server. It is a problem of pictures, of order and of the feeling under the thumb. Say that sentence. It tells the interviewer that the rest of your time goes to the right place.'
        ]
      },
      {
        title: 'write the contract with the server',
        body: [
          { figure: 'card' },
          'Two questions are enough: `GET /feed` opens a visit and gives the first page, `GET /feed?after=…` gives the next one. The answer has a list of posts and `next`, which is `null` at the end.',
          'One answer must hold **everything that a card needs**. If the card has to ask for the name of the painter, 20 cards make 20 requests, and the names appear one after the other.',
          'Three fields are forgotten most often. `width` and `height` of the picture, because without them nobody can keep the place free. `liked`, because otherwise all hearts are empty for a second. And `kind`. In a year there will be posts that today\'s app does not know, and people do not update apps on the tram. So agree on it now: a client **leaves out** kinds that it does not know, and does not crash.'
        ]
      },
      {
        title: 'keep the order for the visit',
        body: [
          { figure: 'order' },
          'A cursor by time and id is exact if the order is by time. With a score, there is nothing to hold on to: the likes change, the age changes, and post 21 of a minute ago may be post 3 now.',
          'We simulated it: 400 posts, five pages, half a minute for each page, a few new likes. With a new ranking for each page, readers saw 1.9 of 100 posts twice and missed 4.4. The client can throw out the double ones. Nobody can throw in the **missed** ones, because nobody knows about them.',
          'So the server ranks **once**, at the beginning of the visit, and keeps the ids. `next` is the name of the visit and a place in it. From our sum this costs 4 KB for each visit. After half an hour it is thrown away, and then the answer is a clear "expired", and the client begins a new visit.',
          'What may change is the content. The ids are kept, but the posts are read fresh: the number of likes is right, and a deleted mural is simply skipped. The page is filled up with the next one, so that it has no hole.'
        ]
      },
      {
        title: 'draw the first screen as early as possible',
        body: [
          'The first page comes as **HTML from the server**. On a phone in a tram, waiting for JavaScript, then for data, and then for the first picture means three waits in a row.',
          'The largest thing on the first screen is a picture. It gets `fetchpriority="high"`, and the browser finds it in the HTML at once. All pictures further down get `loading="lazy"`. Never put `lazy` on the first one.',
          'Each picture has a box with the right shape before it arrives, from `width` and `height`, filled with one colour that the server has calculated. This is why nothing jumps. In a feed, a jump is worse than on other pages, because somebody is just about to tap.',
          'With `srcset` a phone takes the version with 800 pixels and not the one with 1,600. For our sum this is the difference between 1.6 and about 5 MB for each page.'
        ]
      },
      {
        title: 'be ready before the end, and stay light',
        body: [
          { figure: 'ahead' },
          'How early should the next page be ordered? "600 pixels" stands in many answers, and nobody knows where it comes from. Make it a sum: how fast do people scroll, and how long does the answer take? With a fast thumb and a slow network, 600 pixels are gone in a quarter of a second. Measure the time of the last answers and use it.',
          'After ten minutes there are 300 cards in the page. Is that a problem?',
          { figure: 'draw' },
          'Begin with all cards. Then add `content-visibility: auto` with `contain-intrinsic-size`. It works in all current browsers since September 2025. The cards exist, but the browser does not lay out or paint those that are far away. Searching in the page, the keyboard and Back continue to work, because nothing is removed.',
          'Windowing is the strongest means and the most expensive one. The guide "Virtualized List" shows why. A feed like ours, in which hardly anybody passes 300 cards, does not need it. If you say this **with a number**, it is worth more than any library.',
          'There is one more thing that grows: decoded pictures in memory. Phones close tabs that take too much. If a measurement shows it, take the `src` away from pictures that are ten screens away; their boxes stay.'
        ]
      },
      {
        title: 'do not move what somebody is reading',
        body: [
          { stepper: 'tram' },
          'New posts go into a second list, `waiting`, and a button says "2 new". They come to the front when Ilka wants it. How do we learn about them? A question once in a minute, "is there anything after post 49?", is enough for this product. An open connection for each reader would cost a lot and bring little.',
          'Likes are the most frequent action. The heart fills at once, and the request says what is **wanted**, `PUT … { liked: true }`, and not "turn it over". A second request then does no harm. What happens when it fails, and how a like reaches the other places in the app, is the subject of the guide on the data layer.',
          'And Back. Ilka has opened mural 14 and comes back. If the detail page is a layer above the feed, or the store lives longer than the page, the list is still there. But the **height** may be different, because pictures have been loaded or the phone was turned. So do not remember pixels. Remember the card at the top edge, and how far it was cut off, and scroll until this card is there again.'
        ]
      },
      {
        title: 'plan for everybody, and for the bad day',
        body: [
          'For a screen reader, the W3C describes a `feed` role: each post is an `article` with a name, and Page Down goes to the next one. Whatever you take, three things must be true. New posts are not read aloud without being asked for. The end of the list can be reached. And there is a **way past** the feed, because the footer of an endless page is a joke.',
          'Now the failures. No signal: everything stays, one line with "Try again" at the end. The visit has expired: load a new first page, and say "Your feed has been updated", instead of quietly mixing two orders. A post was deleted while Ilka was looking at it: the detail page says so, and the card is gone when she goes back. One broken post in the answer must not take the other 19 with it, so each card has its own error boundary.',
          'At last, what do you look at on the day after the release? LCP and CLS of the first screen, INP of the like button, the share of page requests that arrived **too late**, so that somebody saw the end. And one number of the product: how many murals are really seen in a visit. "Loaded" is not "seen".'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What you leave out, and say so' },
      { list: [
        '**Windowing**, until a measurement of real phones asks for it.',
        '**Live connections.** A question once in a minute is enough for murals. For a feed of a football match it would not be.',
        '**Offline reading.** The last page could be kept in a service worker. It is a good second version.',
        '**Comments in the feed.** They have a page of their own, and a design of their own.'
      ] },
      'A list like this is not a weakness. It shows that you have seen these things and have decided. Interviewers often choose one of them as the next question, so have one sentence ready for each.'
    ],
    staffIntro: 'A senior answer adds four things: the feed as a product with many teams, fairness of the numbers, an end on purpose, and money.',
    staffPoints: [
      { title: 'Many teams, one feed', body: [
        'In a year, the events team, the shop team and the team for advertising all want to be in the feed. Decide now who owns what. The feed owns the order, the loading and the frame of a card: size, error boundary, measuring. A team owns the inside of its **kind** and gets a budget: so many kilobytes, so many milliseconds. A card that breaks it is not shown.'
      ] },
      { title: 'Count honestly', body: [
        'If "seen" means "was in the answer", every early order makes the numbers better, and the ranking learns nonsense from it. Count a mural as seen when at least half of it was on the screen for one second, once for each visit. Send these events in small packets with `sendBeacon`, not one by one. The ranking is only as good as this sentence.',
        { callout: { kind: 'staff', paras: ['Write the definition of "seen" into the contract, next to the fields of a post. Two teams with two definitions will argue about numbers for a year.'] } }
      ] },
      { title: 'An end can be good', body: [
        'An endless feed is a decision, not a law of nature. "You have seen everything from your painters since yesterday" is a kind sentence, and for an app about real walls in a real town it is even the better product. Say that you would test it. It is also the best answer for the footer and for people who are tired.'
      ] },
      { title: 'What does a scroll cost?', body: [
        'From our sum, 600,000 pages with 1.6 MB are nearly one terabyte in a day. Pictures in AVIF are often much smaller than JPEG and work in all current browsers since January 2024. Halving the pictures saves more money than any change to the servers, and it is also what makes the feed quick on the tram. When cost and speed point to the same place, begin there.'
      ] }
    ],
    walks: [
      { label: 'feed-server.js: rank once, keep the order', lang: 'js',
        code: `// feed-server.js: a ranked feed that keeps its order while somebody reads
export function createFeedServer({ posts, rank, size = 20, keep = 500, life = 30 * 60_000, now = Date.now }) {
  const visits = new Map();                       // visit id -> { ids, until }

  function open(member) {
    const ids = [...posts.values()]
      .map(post => [rank(post, member), post.id])
      .sort((a, b) => b[0] - a[0] || a[1] - b[1]) // equal score: the id decides
      .slice(0, keep)
      .map(([, id]) => id);
    const visit = crypto.randomUUID();
    visits.set(visit, { ids, until: now() + life });
    return read(visit, 0);
  }

  function read(visit, from) {
    const { ids } = visits.get(visit);
    const items = [];
    let at = from;
    while (at < ids.length && items.length < size) {
      const post = posts.get(ids[at++]);
      if (post) items.push(post);                 // deleted in the meantime: take the next one
    }
    return { items, next: at < ids.length ? \`\${visit}:\${at}\` : null };
  }

  function more(token) {
    const [visit, from] = token.split(':');
    const found = visits.get(visit);
    if (!found || found.until < now()) return { error: 'expired' };   // the page starts a new visit
    return read(visit, Number(from));
  }

  return { open, more };
}`,
        notes: [
          'The posts are looked up in `read`, at the time of the page. So likes are fresh, and only the order is old.',
          'The `while` loop fills the page up when posts have been deleted. `at` counts places in the list, not posts that were sent.',
          'In a real system the visits live in a store such as Redis with a time to live. The token must be signed, so that nobody can read the visit of somebody else.'
        ] },
      { label: 'feed.js: the rules of the page', lang: 'js',
        code: `// feed.js: what the page keeps, and what may change it
export const EMPTY = { ids: [], posts: {}, waiting: [], next: null, state: 'idle' };
const CARDS = new Set(['mural', 'event']);        // the kinds that this version can draw

const known = items => items.filter(post => CARDS.has(post.kind));
const byId = items => Object.fromEntries(items.map(post => [post.id, post]));

export function feed(old, action) {
  switch (action.type) {
    case 'loading': return { ...old, state: 'loading' };
    case 'failed': return { ...old, state: 'failed' };            // what is there stays there
    case 'page': {
      const items = known(action.items);
      const fresh = items.filter(post => !old.posts[post.id]).map(post => post.id);
      return { ...old, state: 'idle', next: action.next, ids: [...old.ids, ...fresh], posts: { ...old.posts, ...byId(items) } };
    }
    case 'arrived': {                                              // new posts wait behind a button
      const items = known(action.items).filter(post => !old.posts[post.id]);
      return { ...old, waiting: [...items.map(post => post.id), ...old.waiting], posts: { ...old.posts, ...byId(items) } };
    }
    case 'showNew': return { ...old, ids: [...old.waiting, ...old.ids], waiting: [] };
    case 'gone': {                                                 // deleted, or hidden by the person
      const without = list => list.filter(id => id !== action.id);
      return { ...old, ids: without(old.ids), waiting: without(old.waiting) };
    }
    default: throw new Error(\`Unknown action: \${action.type}\`);
  }
}`,
        notes: [
          '`failed` changes one word and nothing else. Many feeds throw away 40 posts because the 41st did not come.',
          'A post that is gone stays in `posts`. If a later page contains it once more, it is known already and does not come back into the list.',
          'The list of known kinds is in the client. The server does not have to know which version somebody uses.'
        ] },
      { label: 'view.js: early enough, and back to the same card', lang: 'js',
        code: `// view.js: three small sums that decide how the feed feels
// How far before the end must the next page be ordered? (pixels, pixels per ms, ms)
export const orderAhead = ({ screen, speed, wait }) => Math.max(screen, Math.ceil(speed * wait * 1.5));

// Which card is at the top edge, and how far is it cut off?
export function placeOf(cards) {                  // [{ id, top, bottom }] measured from the top of the window
  const card = cards.find(({ bottom }) => bottom > 0);
  return card ? { id: card.id, top: card.top } : null;
}

// How far must we scroll so that this card is where it was?
export const wayBack = (place, cards) => {
  const card = cards.find(({ id }) => id === place?.id);
  return card ? card.top - place.top : 0;
};`,
        notes: [
          '`placeOf` gets the results of `getBoundingClientRect`. The first card whose lower edge is below the top of the window is the one that is being read.',
          'After going back, call `scrollBy(0, wayBack(place, cards))` before the browser paints, so nobody sees the jump.'
        ] },
      { label: 'rerank.mjs: how bad is a new order for each page?', lang: 'js',
        code: `// rerank.mjs: what readers get when the order is made anew for each page
const POSTS = 400, SIZE = 20, PAGES = 5, RUNS = 500;

function visit(frozen) {
  const posts = Array.from({ length: POSTS }, (_, id) => ({ id, likes: Math.random() ** 3 * 200, age: Math.random() * 48 }));
  const order = () => [...posts].sort((a, b) => score(b) - score(a)).map(post => post.id);
  const score = post => post.likes / (post.age + 2);
  const first = order();
  const seen = [];
  for (let page = 0; page < PAGES; page++) {
    const list = frozen ? first : order();
    seen.push(...list.slice(page * SIZE, (page + 1) * SIZE));
    for (const post of posts) {                   // half a minute goes by
      post.age += 0.01;
      if (Math.random() < 0.1) post.likes += Math.random() * 12;
    }
  }
  const twice = seen.length - new Set(seen).size;
  const missed = first.slice(0, PAGES * SIZE).filter(id => !seen.includes(id)).length;
  return { twice, missed };
}
for (const frozen of [false, true]) {
  const runs = Array.from({ length: RUNS }, () => visit(frozen));
  const mean = key => (runs.reduce((sum, run) => sum + run[key], 0) / RUNS).toFixed(1);
  console.log(\`\${frozen ? 'kept order' : 'new order for each page'}: \${mean('twice')} posts twice, \${mean('missed')} missed, of \${PAGES * SIZE}\`);
}`,
        notes: [
          'One run printed `new order for each page: 1.9 posts twice, 4.4 missed, of 100`, and for the kept order 0.0 and 0.0. The last digit changes from run to run.',
          'The rules for likes are invented. Change them, and the numbers change. What stays is that they are not zero.'
        ] },
      { label: 'feed.test.js: order, kinds, waiting and the way back', lang: 'js',
        code: `// @vitest-environment node
// feed.test.js
import { describe, expect, test } from 'vitest';
import { createFeedServer } from './feed-server.js';
import { EMPTY, feed } from './feed.js';
import { orderAhead, placeOf, wayBack } from './view.js';

const mural = (id, likes = 0) => ({ id, kind: 'mural', likes });
function server(count, options) {
  const posts = new Map(Array.from({ length: count }, (_, i) => [i + 1, mural(i + 1, 100 - i)]));
  return { posts, api: createFeedServer({ posts, rank: post => post.likes, size: 3, ...options }) };
}
const ids = page => page.items.map(post => post.id);
const run = (...actions) => actions.reduce(feed, EMPTY);
const page = (items, next = null) => ({ type: 'page', items, next });

describe('the server', () => {
  test('pages follow each other, although the likes change', () => {
    const { posts, api } = server(8);
    const one = api.open();
    posts.get(8).likes = 999;                     // would jump to the top
    posts.get(1).likes = 0;                       // would fall into the next page
    const two = api.more(one.next);
    const three = api.more(two.next);
    expect([ids(one), ids(two), ids(three), three.next]).toEqual([[1, 2, 3], [4, 5, 6], [7, 8], null]);
    expect(ids(api.open())).toEqual([8, 2, 3]);   // a new visit gets the new order
  });

  test('a deleted post leaves no hole', () => {
    const { posts, api } = server(8);
    const one = api.open();
    posts.delete(5);
    expect(ids(api.more(one.next))).toEqual([4, 6, 7]);
  });

  test('an old or unknown visit says so', () => {
    let time = 0;
    const { api } = server(8, { now: () => time, life: 1000 });
    const { next } = api.open();
    time = 1001;
    expect(api.more(next)).toEqual({ error: 'expired' });
    expect(api.more('nonsense:3')).toEqual({ error: 'expired' });
  });

  test('equal scores have a fixed order, and the end is the end', () => {
    const { api } = server(6, { rank: () => 1 });
    const one = api.open();
    expect([ids(one), ids(api.more(one.next)), api.more(one.next).next]).toEqual([[1, 2, 3], [4, 5, 6], null]);
  });
});

describe('the page', () => {
  test('nothing appears twice, and newer data wins', () => {
    const state = run(page([mural(1, 5), mural(2)], 'a'), page([mural(2, 9), mural(3)], 'b'));
    expect(state.ids).toEqual([1, 2, 3]);
    expect(state.posts[2].likes).toBe(9);
  });

  test('a kind that this version does not know is left out', () => {
    const state = run(page([mural(1), { id: 2, kind: 'poll-3d' }, mural(3)]));
    expect(state.ids).toEqual([1, 3]);
  });

  test('new posts wait until somebody asks for them', () => {
    const waiting = run(page([mural(1)]), { type: 'arrived', items: [mural(9), mural(8)] }, { type: 'arrived', items: [mural(10), mural(9)] });
    expect([waiting.ids, waiting.waiting]).toEqual([[1], [10, 9, 8]]);
    expect(feed(waiting, { type: 'showNew' })).toMatchObject({ ids: [10, 9, 8, 1], waiting: [] });
  });

  test('a waiting post that also comes in a page is not shown twice', () => {
    const state = run(page([mural(1)]), { type: 'arrived', items: [mural(9)] }, page([mural(9), mural(2)]), { type: 'showNew' });
    expect(state.ids).toEqual([9, 1, 2]);
  });

  test('a failure keeps what is there', () => {
    expect(run(page([mural(1)], 'a'), { type: 'loading' }, { type: 'failed' })).toMatchObject({ ids: [1], next: 'a', state: 'failed' });
  });

  test('a post that is gone leaves the list', () => {
    expect(run(page([mural(1), mural(2)]), { type: 'gone', id: 1 }).ids).toEqual([2]);
  });
});

test('order the next page early enough', () => {
  expect(orderAhead({ screen: 800, speed: 0.4, wait: 300 })).toBe(800);       // slow reader, quick network
  expect(orderAhead({ screen: 800, speed: 2.5, wait: 900 })).toBe(3375);      // fast thumb, slow network
});

test('back to the same card, although pictures above have another height', () => {
  const before = [{ id: 'a', top: -900, bottom: -300 }, { id: 'b', top: -300, bottom: 200 }, { id: 'c', top: 200, bottom: 700 }];
  const place = placeOf(before);
  expect(place).toEqual({ id: 'b', top: -300 });
  const after = [{ id: 'a', top: 0, bottom: 480 }, { id: 'b', top: 480, bottom: 980 }, { id: 'c', top: 980, bottom: 1480 }];
  expect(wayBack(place, after)).toBe(780);        // then b stands at -300 again
  expect(wayBack({ id: 'gone', top: 0 }, after)).toBe(0);
});`,
        notes: [
          'These 12 tests passed with Vitest 5.1.2 on Node 24.',
          'In the first test, one post jumps to the top and one falls down between two pages. The visit does not notice it, and a new visit does.'
        ] }
    ],
    demos: [
      {
        title: 'A minute of murals',
        intro: 'Scroll in the window. New murals arrive from time to time. Open one, come back, and try both rules for new posts and for Back.',
        markup: `<div class="demo-controls"><label class="fe-check"><input type="checkbox" class="fe-wait" checked> new posts wait behind a button</label><label class="fe-check"><input type="checkbox" class="fe-place" checked> Back remembers the card</label><button type="button" class="fe-new">Two new murals</button></div>
          <div class="demo-stage"><div class="fe-phone"><button type="button" class="fe-pill" hidden>new</button><div class="fe-scroll" tabindex="0" role="region" aria-label="Feed"></div><div class="fe-detail" hidden></div></div></div><p class="demo-readout fe-read" aria-live="polite"></p>`,
        css: '.fe-check{flex-direction:row!important;align-items:center;gap:6px!important}.fe-phone{position:relative;max-width:360px;height:420px;border:2px solid #8791a7;border-radius:16px;overflow:hidden}.fe-scroll{height:100%;overflow-y:auto;overflow-anchor:none;padding:10px;box-sizing:border-box}.fe-card{margin:0 0 12px;border:1px solid #64748b;border-radius:10px;overflow:hidden}.fe-card button{display:block;width:100%;border:0;padding:0;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer}.fe-pic{display:block;width:100%}.fe-name{display:block;padding:8px 12px;font-weight:600}.fe-pill{position:absolute;z-index:2;top:10px;left:50%;transform:translateX(-50%);border-radius:999px;background:#fbbf24;color:#111;border:0;padding:8px 16px;font-weight:700}.fe-detail{position:absolute;inset:0;z-index:3;background:#0f172a;color:#f8fafc;padding:16px;overflow:auto}:root[data-theme="light"] .fe-detail{background:#fff;color:#0f172a}',
        js(root, G) {
          const $ = s => root.querySelector(s), scroll = $('.fe-scroll'), hues = [205, 25, 140, 280, 350, 60], names = ['Whale', 'Two foxes', 'The baker', 'Night train', 'Lemon tree', 'Old radio', 'Swifts', 'The diver'];
          let ids = Array.from({ length: 12 }, (_, i) => i + 1), waiting = [], next = 100, place = null, loads = 0;
          const pic = (id, h) => { const d = G.el('span', { class: 'fe-pic' }); d.style.height = h + 'px'; d.style.background = 'linear-gradient(135deg,hsl(' + hues[id % 6] + ' 60% 45%),hsl(' + (hues[id % 6] + 40) + ' 60% 30%))'; return d; }, name = id => names[id % 8] + ', mural ' + id;
          const card = id => G.el('article', { class: 'fe-card', 'data-id': id, 'aria-label': name(id) }, G.el('button', { type: 'button', onclick: () => open(id) }, pic(id, 110 + (id * 37) % 90), G.el('span', { class: 'fe-name' }, name(id))));
          const cards = () => [...scroll.children].map(c => ({ id: +c.dataset.id, top: c.offsetTop - scroll.scrollTop, bottom: c.offsetTop - scroll.scrollTop + c.offsetHeight }));
          const placeOf = () => { const c = cards().find(x => x.bottom > 0); return c ? { id: c.id, top: c.top } : null; };
          const pill = () => { $('.fe-pill').hidden = !waiting.length; G.put($('.fe-pill'), waiting.length + ' new'); };
          const say = t => G.put($('.fe-read'), t + ' In the list: ' + ids.length + ', waiting: ' + waiting.length + '.');
          function draw() { G.put(scroll, ids.map(card)); pill(); }
          function add() { const two = [next + 1, next]; next += 2; if ($('.fe-wait').checked) { waiting = [...two, ...waiting]; pill(); say('Nothing has moved.'); } else { ids = [...two, ...ids]; scroll.prepend(...two.map(card)); say('Everything has moved down, also what you were reading.'); } }
          function open(id) { place = placeOf(); const back = G.el('button', { type: 'button', onclick: close }, 'Back'); G.put($('.fe-detail'), back, G.el('h4', {}, name(id)), pic(id, 240)); $('.fe-detail').hidden = false; back.focus(); say('Remembered: card ' + (place ? place.id : 'none') + '.'); }
          function close() { $('.fe-detail').hidden = true; draw(); if ($('.fe-place').checked) { const c = cards().find(x => place && x.id === place.id); scroll.scrollTop += c ? c.top - place.top : 0; say('Back at card ' + (place ? place.id : 'none') + '.'); } else { scroll.scrollTop = 0; say('Back at the top. Scroll again, please.'); } scroll.focus(); }
          scroll.addEventListener('scroll', () => { if (scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 700 && ids.length < 60 && scroll.clientHeight) { const from = 12 + loads++ * 8, more = Array.from({ length: 8 }, (_, i) => from + i + 1); ids = [...ids, ...more]; scroll.append(...more.map(card)); say('The next page was ordered before the end.'); } });
          $('.fe-new').addEventListener('click', add); $('.fe-pill').addEventListener('click', () => { const n = waiting.length; ids = [...waiting, ...ids]; waiting = []; draw(); scroll.scrollTop = 0; scroll.focus(); say(n + ' new murals are at the top.'); });
          draw(); say('Scroll, and then press "Two new murals".');
        },
        read: 'Without the first tick, new murals push the cards down while you look at them. Without the second one, Back throws you to the top. Browsers can hold on to a card by themselves with scroll anchoring; it is switched off here, so that you see the problem.'
      },
      {
        title: 'How early, how heavy?',
        intro: 'Change the numbers of the sum. They are the same as in the text.',
        markup: `<div class="demo-controls"><label>Scroll speed, px per ms <input type="range" class="fn-speed" min="0.2" max="4" step="0.1" value="2.5"></label><label>Waiting time, ms <input type="range" class="fn-wait" min="50" max="2000" step="50" value="900"></label><label>Size of a picture, KB <input type="range" class="fn-kb" min="20" max="400" step="10" value="80"></label></div>
          <div class="demo-stage"><ul class="fn-list"></ul></div><p class="demo-readout fn-read" aria-live="polite"></p>`,
        css: '.fn-list{margin:0;padding-inline-start:20px;line-height:1.8}',
        js(root, G) {
          const $ = s => root.querySelector(s), f = n => n.toLocaleString('en-GB', { maximumFractionDigits: 1 });
          function draw() {
            const speed = +$('.fn-speed').value, wait = +$('.fn-wait').value, kb = +$('.fn-kb').value, need = Math.max(800, Math.ceil(speed * wait * 1.5)), page = (20 * kb + 15) / 1000;
            G.put($('.fn-list'), [f(speed) + ' px per ms and ' + f(wait) + ' ms of waiting: the page moves ' + f(speed * wait) + ' px in this time', 'order the next page ' + f(need) + ' px before the end, ' + f(need / 800) + ' screens of 800 px', 'one page weighs ' + f(page) + ' MB, all pages of a day ' + f(page * 0.6) + ' TB'].map(t => G.el('li', {}, t)));
            G.put($('.fn-read'), speed * wait > 600 ? 'With a fixed distance of 600 px this reader would see the end and wait ' + f(wait - 600 / speed) + ' ms.' : 'Here a fixed distance of 600 px would be enough.');
          }
          ['.fn-speed', '.fn-wait', '.fn-kb'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'At a slow speed the smallest distance, one screen, is always enough. Then make the pictures 400 KB: the weight of a day grows five times, and no trick with scrolling will repair that.'
      }
    ],
    mistakes: [
      { wrong: 'I begin with "I use React and virtualisation".', right: 'Begin with questions. You do not know yet whether anybody will see 300 posts.' },
      { wrong: 'The cursor is time plus id, so the order is safe.', right: 'Only if the feed is ordered by time. A score changes; keep the order for the visit.' },
      { wrong: 'The client throws out double posts, so all is well.', right: 'The missed ones are the larger half of the problem, and no client can see them.' },
      { wrong: 'New posts are put at the top as soon as they come.', right: 'Then the page jumps under the thumb. Let them wait behind a button.' },
      { wrong: 'For Back I store `scrollY`.', right: 'After loading, the heights are different. Store the card and its distance to the edge.' },
      { wrong: 'All pictures get `loading="lazy"`.', right: 'The first one is the largest thing on the screen and must come first.' },
      { wrong: 'An unknown kind of post shows an error.', right: 'Old versions stay in use for months. Leave it out, and count how often it happens.' }
    ],
    say: [
      'First I ask: by time or by score, which devices, how many posts in a visit, how new. Then I make a rough sum. Here the weight is in the pictures, and the difficulty is in the order.',
      'The server ranks once for each visit and keeps the ids. The next page is a place in this list. So nothing comes twice and nothing is missed. The answer holds everything for a card, with the width and height of the picture.',
      'The first page is HTML, the first picture has high priority, all others are lazy, and every box has its size. The next page is ordered as early as speed and network demand. I draw all cards with `content-visibility`, and take windowing only if a measurement asks for it.',
      'New posts wait behind a button. For Back I remember a card and not a number of pixels. A failure keeps what is there. And I would measure LCP, CLS, INP, late pages, and how many murals are really seen.'
    ],
    follow: [
      ['How would you mix in advertising?', 'As its own kind of post, at fixed places that the server decides, for example after every eighth mural. It is marked with a word and not only with a colour. The place has its size before the content comes, so nothing jumps. If the advertisement is late, the place is given to the next mural, and nobody waits for it.'],
      ['What changes for a feed by time, such as a chat or a logbook?', 'It becomes easier. Time and id are a cursor that never moves, so the server keeps nothing. New posts have a clear place at the top. For a chat, the direction turns round: the newest is at the bottom, and older ones are loaded above. Then holding on to a card is not a comfort but a must.'],
      ['The feed must work on a tablet with two columns. What now?', 'A grid with two columns of the same width and cards of different heights raises one question: in which order does the keyboard go through it? It must follow the order of the feed. I would give each row two cards of the same height and accept some empty space. A layout with free heights looks nice and confuses everybody who does not use a mouse.'],
      ['How do you test it?', 'The rules in the store and on the server with quick unit tests, as in the walkthrough. In a real browser I test three journeys: scroll to page four, open and go back, and lose the network in between. For smoothness I take a cheap phone, scroll through 300 real posts and read INP and dropped frames. A fast laptop proves nothing.'],
      ['Somebody hides a painter. What happens to the posts that are loaded already?', 'All cards of this painter leave the list at once, also the waiting ones, and the server leaves them out from the next page on, because it reads the posts fresh. An undo stands where the card was. If more than half of the screen disappears, I hold on to the next card, so the page does not jump.']
    ],
    quiz: [
      ['A post gets 1,000 likes while you are on page 2. Where does it appear in your visit?', 'Where it was. The order was made at the beginning of the visit. In the next visit it may be first.'],
      ['Three posts of page 3 were deleted before you ask for it. How many posts does the page have?', '20. The server goes on in its list until the page is full.'],
      ['The thumb moves 2 pixels per millisecond, and the answer takes 500 milliseconds. How early do you order, with a reserve of half?', '1,500 pixels before the end: 2 times 500 times 1.5.'],
      ['Your app gets a post with `kind: \'poll-3d\'`. What does it do?', 'It leaves this post out and shows all others. It may count it, so somebody notices.'],
      ['Which picture must not have `loading="lazy"`?', 'The first one on the screen. It is probably the largest thing there, and it decides the LCP.'],
      ['Two new posts are waiting, and the reader never presses the button. Does anything happen?', 'No. They stay in `waiting`, and in the next visit they have their normal place.'],
      ['Why remember a card and not `scrollY` for the way back?', 'Because the cards above it may have another height now. The same number of pixels would be another place.']
    ],
    takeaways: [
      'Questions and a rough sum first. Here the weight is in the pictures.',
      'One answer holds everything for a card, with the size of the picture.',
      'A ranked feed needs an order that is kept for the visit.',
      'The first page is HTML, and its first picture has priority.',
      'Order the next page by speed times waiting time.',
      'All cards, then `content-visibility`, then windowing: with a measurement for each step.',
      'New posts wait, failures keep what is there, and Back goes to a card.',
      'Leave out unknown kinds, and count "seen" honestly.'
    ],
    related: ['infinite-scroll-feed', 'virtualized-list-dynamic-heights', 'offset-vs-cursor-pagination', 'news-feed-client-data-layer', 'performance-basics'],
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
      good: [
        'Ask: time or score, devices, posts per visit, freshness; do the sum. Ranked feed: rank once per visit, keep the ids, page by place, read posts fresh, answer "expired" clearly.',
        'Complete cards with image width/height, first page as HTML, prefetch distance = speed x wait x 1.5, `content-visibility` before windowing, new posts behind a pill, Back by anchor card, unknown kinds left out.'
      ],
      code: { lang: 'js', tags: ['architecture', 'performance', 'caching'], src: "// Server: one order per visit, posts read fresh\nfunction read({ ids, id }, from, size = 20) {\n  const items = [];\n  let at = from;\n  while (at < ids.length && items.length < size) {\n    const post = posts.get(ids[at++]);\n    if (post) items.push(post);          // deleted: take the next one\n  }\n  return { items, next: at < ids.length ? `${id}:${at}` : null };\n}\n\n// Page: how early to order, and the way back to a card\nconst orderAhead = ({ screen, speed, wait }) => Math.max(screen, speed * wait * 1.5);\nconst wayBack = (place, cards) => cards.find(c => c.id === place.id).top - place.top;" }
    }
  });
})();
