(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('news-feed-client-data-layer', {
    schema: 3,
    id: 'news-feed-client-data-layer',
    track: 'design',
    order: 12,
    level: 'Medium',
    title: 'Design the client data layer for a news feed with likes and comments',
    concepts: ['architecture', 'caching', 'state', 'react'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain where the data of a feed is stored in the browser, how a like appears at once, and how old answers are kept out.',
    ask: ['The same post is on the home page, in the search and on its own page. Where is it **stored**?', 'What does the page show **before the server has answered**?', 'Somebody presses the heart **five times quickly**. What happens?', 'One like in a list of 50 posts: how many cards are **drawn again**?'],
    plain: 'You like a post on the home page. Then you open its own page, and there the heart is still empty. How do you prevent such a thing?',
    start: {
      know: 'You know the state in React, and what an optimistic update is. The guide before drew the feed. New here is only the data: one store, likes and comments.',
      need: 'Between your components and the server there is a layer that loads, stores and changes data: the **data layer**. We build its four most important rules in small pieces.'
    },
    words: [
      ['Data layer', 'The part of the app that loads, stores and changes data.'], ['Normalised', 'Each thing is stored exactly once, by its id.'], ['Entity', 'One such thing: a post, a person, a comment.'], ['Optimistic', 'Shown before the server has confirmed it.'], ['Rollback', 'Taking back an optimistic change.'], ['Subscribe', 'A component is told when "its" data changes.'], ['Client id', 'An id that the browser gives to a new entry.'], ['Invalidate', 'Mark as outdated, so that it is loaded again.']
    ],
    big: [
      { figure: 'once' },
      { ordered: ['Store each thing once.', 'Show changes at once, but keep them separate.', 'Send one request after the other.', 'Draw only what has changed.'] }
    ],
    lesson: [
      {
        title: 'Store each thing once',
        body: [
          { word: ['Data layer', 'Without a plan, every page loads its own copy: the home page has post 7, the search has post 7, the detail page too. Three copies, and a like changes only one.'] },
          { word: ['Normalised', 'So each thing is stored once under its id. Lists only contain **ids**.'] },
          { word: ['Entity', 'Posts and people are entities: they appear in several places and can change.'] },
          { play: { id: 'norm', title: 'Try it: take an answer apart', js: "const answer = [\n  { id: 'p1', text: 'A new book', likes: 12, author: { id: 'u7', name: 'Asha' } },\n  { id: 'p2', text: 'A blue pen', likes: 3, author: { id: 'u7', name: 'Asha' } },\n];\n\nconst store = { posts: {}, people: {}, home: [] };\nfor (const { author, ...post } of answer) {\n  store.people[author.id] = author;                      // Asha only once\n  store.posts[post.id] = { ...post, authorId: author.id };\n  store.home.push(post.id);                              // the list: only ids\n}\nconsole.log(store.home);\nconsole.log(store.posts.p1);\nconsole.log(store.people);", task: 'Change the name of Asha in `store.people`. In how many posts does the new name appear?' } },
          { think: { q: 'Must everything be normalised?', a: 'No. Only what appears in several places and can be changed there. For the rest, one copy per page is simpler.' } }
        ]
      },
      {
        title: 'Show the change at once',
        body: [
          { word: ['Optimistic', 'The heart fills immediately. Waiting 300 milliseconds feels broken.'] },
          { word: ['Rollback', 'If the request fails, the change must disappear again. The usual way: copy the old state before and put it back.'] },
          'This has a trap. In the meantime something else may have changed: a new comment has arrived. The old copy does not know about it, and would delete it again.',
          { stepper: 'notes' },
          'The better way: keep the data of the server and **your own changes** separate. What you see is calculated from both. If something fails, you only remove this one change.',
          { play: { id: 'view', title: 'Try it: data plus changes', js: "const server = { id: 'p1', likes: 12, liked: false, comments: 4 };\nlet changes = [{ id: 1, type: 'like', to: true }];\n\nfunction view(post, changes) {\n  return changes.reduce((p, change) => {\n    if (change.type === 'like' && p.liked !== change.to) {\n      return { ...p, liked: change.to, likes: p.likes + (change.to ? 1 : -1) };\n    }\n    return p;\n  }, post);\n}\n\nconsole.log('you see', view(server, changes));\n\nserver.comments = 5;                 // meanwhile a comment arrives\nchanges = [];                        // and the like fails: only remove it\nconsole.log('then   ', view(server, changes));", task: 'What happens if the server already has the like, so `liked: true, likes: 13`, and the change is still in the list?' } },
          { think: { q: 'Why does the change say `to: true`, and not "plus one"?', a: 'If the server already counted the like, nothing would be counted twice.' } }
        ]
      },
      {
        title: 'Five quick clicks',
        body: [
          'On, off, on, off, on. If each click sends a request, five are on their way. On a bad network they arrive in any order, and the **last to arrive** wins, not the last click.',
          { ordered: ['For each post, only **one** request runs at a time.', 'Whatever is clicked meanwhile only changes the wish.', 'When the answer is there: is the wish different from what the server has? Then send the newest wish. Otherwise finished.'] },
          { play: { id: 'queue', title: 'Try it: only the newest wish', wait: 300, js: "let onServer = false, wish = false, running = false;\nconst sent = [];\n\nasync function send() {\n  if (running || wish === onServer) return;\n  running = true;\n  const value = wish;\n  sent.push(value ? 'on' : 'off');\n  await new Promise(resolve => setTimeout(resolve, 20));    // the network\n  onServer = value;\n  running = false;\n  send();                                                   // has the wish changed?\n}\nfunction click() { wish = !wish; send(); }\n\nfor (let i = 0; i < 5; i++) click();\nsetTimeout(() => console.log('sent:', sent.join(', '), '| server:', onServer), 100);", task: 'Click four times instead of five. How many requests are sent now, and why?' } },
          { think: { q: 'Five clicks, but only one request. Why is this right?', a: 'The first one sends "on". At the end the wish is also "on". The server already has it, so nothing more is needed.' } }
        ]
      },
      {
        title: 'New comments need an id at once',
        body: [
          'A new comment should also appear immediately. But the id is given by the server. And React needs a key!',
          { word: ['Client id', 'So the browser gives an id itself: `crypto.randomUUID()`. It has three advantages:'] },
          { ordered: ['It is the `key` in React, from the beginning, and never changes.', 'If the answer is lost and we send again, the server recognises it: no second comment.', 'If the comment also arrives by another way (live update), we recognise it.'] },
          'And if sending fails? **Never** delete the text. Somebody has written it. Show it with "Not sent. Try again".',
          { think: { q: 'What goes wrong with the index as key until the real id is there?', a: 'When the id arrives, the key changes. React throws the element away and creates a new one: focus and animations are lost.' } }
        ]
      },
      {
        title: 'Two tabs, one truth',
        body: [
          'Somebody has the feed open in two tabs. In the first they like a post. In the second, the heart is still empty. If they click there, they perhaps take their own like away again, without wanting to.',
          'Each tab has its own memory. So the tabs must talk to each other. You know the tool from the notification bell: a `BroadcastChannel`.',
          'What is sent? Not the whole store, but the **event**: "for post 7 the wish is now: liked". The other tab carries out the same function as for its own click, only without sending it to the server.',
          { play: { id: 'tabs', title: 'Try it: the same event in both tabs', task: 'Let tab B send the event on as well. What happens then?', js: "function createTab(name, channel) {\n  const posts = new Map([[7, { liked: false, likes: 12 }]]);\n  const apply = ({ post, to }) => {\n    const p = posts.get(post);\n    if (p.liked === to) return;                                  // already so: change nothing\n    posts.set(post, { liked: to, likes: p.likes + (to ? 1 : -1) });\n  };\n  channel.push(event => { if (event.from !== name) apply(event); });   // from another tab: only apply\n  return {\n    like(post, to) {\n      apply({ post, to });\n      channel.forEach(listener => listener({ from: name, post, to }));  // tell the others\n    },\n    show: () => name + ': ' + JSON.stringify(posts.get(7)),\n  };\n}\nconst channel = [];                                              // stands for a BroadcastChannel\nconst a = createTab('A', channel), b = createTab('B', channel);\na.like(7, true);\nconsole.log(a.show()); console.log(b.show());\na.like(7, true);                                                 // once more the same: nothing changes\nconsole.log(b.show());" } },
          'Again you see why "`to: true`" is better than "plus one". The same event twice does no harm.',
          'What if a tab was asleep, or the message was lost? Then it shows something old. So ask the server again when the tab becomes visible, the event is `visibilitychange`. The channel is only for speed, and the server for correctness.',
          { table: { title: 'What do you send between tabs?', head: ['Thing', 'Send it?'], rows: [
            ['my likes, my comments', 'yes, as an event'],
            ['"I have logged out"', '**yes, always.** All tabs must throw their data away.'],
            ['a loaded page of the feed', 'rarely. Each tab scrolls for itself.'],
            ['position, open menus', 'no']
          ] } },
          'TanStack Query has an extra package for this, `broadcastQueryClient`. It sends changes of the cache to all tabs of the same website.',
          { think: { q: 'Both tabs send the like to the server. Is this a problem?', a: 'They should not: only the tab with the click sends. But if it happens, "liked: true" is the same twice, so nothing breaks.' } }
        ]
      },
      {
        title: 'Draw only one card',
        body: [
          { word: ['Subscribe', 'If all data is in one context, every like draws all 50 cards again. Better: each card listens only to **its** post.'] },
          { code: { label: 'a card listens to its post', lang: 'jsx', src: "function usePost(id) {\n  return useSyncExternalStore(store.subscribe, () => store.getPost(id));\n}\n\nconst PostCard = memo(function PostCard({ id }) {\n  const post = usePost(id);\n  return <article>{post.text} {post.likes}</article>;\n});" } },
          'React compares the result of `getPost(id)`. Is it the same object as before? Then this card is not drawn. So `getPost` must return the same object as long as nothing has changed.',
          { demo: 0 },
          { think: { q: 'The list hands over only `id`, not the whole post. Why?', a: 'The id never changes. So `memo` can skip the card, and only its own data draws it again.' } }
        ]
      },
      {
        title: 'Do you build it yourself?',
        body: [
          'In a real project hardly ever. **TanStack Query** loads, stores, and asks again. **RTK Query** and **Apollo** are similar.',
          { word: ['Invalidate', 'TanStack Query stores **one copy per query**, not normalised. After a like you say: "Everything with posts is outdated", and it loads again. Simple, but more requests.'] },
          { table: { title: 'Two ways', head: ['', 'One copy per query', 'Normalised'], rows: [['Simple?', 'yes', 'more work'], ['After a change', 'load again', 'changed everywhere at once'], ['Good for', 'most apps', 'feeds, chats, many changes'], ['Example', 'TanStack Query', 'Apollo, Relay, Redux']] } },
          { demo: 1 },
          { think: { q: 'What do you say in the interview?', a: '"I would begin with TanStack Query. If the same post is changed in many places, I normalise. The rules for likes and comments are the same in both cases."' } }
        ]
      }
    ],
    deeper: [
      { title: 'Old answers', body: [
        'You like a post, and at the same moment an old request of the list returns, still without the like. A version number or a time in each post helps: only take over what is newer.'
      ] },
      { title: 'Without a network', body: [
        'Keep the changes in IndexedDB. When the network is back, send them one after the other. Because each has an id, nothing happens twice.'
      ] },
      { title: 'Clean up', body: [
        'After a long session, thousands of posts are stored. Delete what no list contains any more, after some minutes.'
      ] },
      { title: 'Logging out', body: [
        'Throw away the **whole** store, not single parts. Otherwise the next person sees something of the previous one.'
      ] }
    ],
    walk: [
      'A small store that follows all rules. It can be used in React with `useSyncExternalStore`:',
      { play: { id: 'store', title: 'The store', wait: 300, js: "function createStore(api) {\n  const posts = new Map();        // data of the server\n  const wishes = new Map();       // my changes: id -> liked\n  const seen = new Map();         // the last calculated result\n  const listeners = new Set();\n  const running = new Set();\n\n  function changed(id) { seen.delete(id); for (const f of listeners) f(id); }\n\n  function getPost(id) {\n    if (!seen.has(id)) {\n      const post = posts.get(id), wish = wishes.get(id);\n      seen.set(id, wish === undefined || wish === post.liked ? post\n        : { ...post, liked: wish, likes: post.likes + (wish ? 1 : -1) });\n    }\n    return seen.get(id);\n  }\n\n  async function send(id) {\n    if (running.has(id) || !wishes.has(id)) return;\n    const value = wishes.get(id);\n    if (value === posts.get(id).liked) { wishes.delete(id); return changed(id); }\n    running.add(id);\n    try {\n      const answer = await api.like(id, value);\n      posts.set(id, answer);\n    } catch {\n      wishes.delete(id);                     // only this change goes\n    }\n    running.delete(id);\n    changed(id);\n    send(id);                                // is there a newer wish?\n  }\n\n  return {\n    getPost,\n    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },\n    add(list) { for (const p of list) { posts.set(p.id, p); changed(p.id); } },\n    like(id) { wishes.set(id, !getPost(id).liked); changed(id); send(id); },\n  };\n}\n\n// a server for trying out\nlet broken = false;\nconst server = { p1: { id: 'p1', likes: 12, liked: false } };\nconst api = { async like(id, liked) {\n  await new Promise(resolve => setTimeout(resolve, 20));\n  if (broken) throw new Error('offline');\n  const p = server[id];\n  return server[id] = { ...p, liked, likes: p.likes + (liked === p.liked ? 0 : liked ? 1 : -1) };\n} };\n\nconst wait = ms => new Promise(resolve => setTimeout(resolve, ms));\nasync function main() {\n  const store = createStore(api);\n  store.add([server.p1]);\n  store.like('p1');\n  console.log('at once ', store.getPost('p1').likes, '| server', server.p1.likes);\n  await wait(60);\n  console.log('later   ', store.getPost('p1').likes, '| server', server.p1.likes);\n  console.log('same object?', store.getPost('p1') === store.getPost('p1'));\n  broken = true;\n  store.like('p1');\n  console.log('at once ', store.getPost('p1').likes);\n  await wait(60);\n  console.log('failed  ', store.getPost('p1').likes);\n}\nmain();", task: 'Tell the user that the like failed. Where would you add this?' } },
      { lines: { title: 'The four rules again', lang: 'js', rows: [
        ['posts and wishes', 'Data of the server and my changes, separate.'],
        ['running', 'Only one request per post.'],
        ['seen', 'The same object as long as nothing changes. So React can skip.'],
        ['send(id) at the end', 'Perhaps the wish has changed in the meantime.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Each page stores its own copy of the post.', right: 'Once by id, and lists with ids.' },
      { wrong: 'A copy of the whole state for the rollback.', right: 'It deletes what has arrived in the meantime. Remove only the one change.' },
      { wrong: 'A like is `likes + 1`.', right: 'Say the wish: `liked: true`. Then nothing is counted twice.' },
      { wrong: 'Every click sends a request.', right: 'One after the other, and only the newest wish.' },
      { wrong: 'A failed comment disappears.', right: 'Keep the text, with "Try again".' }
    ],
    say: [
      'I use a normalised store: posts and people stand once by id, and lists contain only ids. So a change is visible everywhere at once.',
      'My own changes are kept separately from the data of the server. What you see is calculated from both. If a like fails, only this optimistic change is rolled back.',
      'Per post only one request runs, and it takes the newest wish. New comments get an id from the browser. Each card listens to its own post, so a like draws one card. In a project I begin with TanStack Query.'
    ],
    follow: [
      ['How do you test the quick clicks?', 'With a pretend server that answers slowly and in the wrong order. At the end, page and server must agree.'],
      ['How does an optimistic update look in TanStack Query?', 'In `onMutate` change the cache and remember the old state, in `onError` put it back, in `onSettled` load again.'],
      ['Where does the state of an open menu belong?', 'Not in this layer. This is state of the interface and stays in the component.'],
      ['What does React 19 offer?', '`useOptimistic` keeps a change separate from the real data, exactly as here, but only within one component.'],
      ['How do you keep two tabs in step?', 'Events over a `BroadcastChannel`, for example "post 7: liked". The other tab applies them without sending. When a tab becomes visible, it asks the server again.']
    ],
    quiz: [
      ['What does "normalised" mean?', 'Each thing is stored exactly once, by its id.'],
      ['What does a list contain then?', 'Only ids.'],
      ['Why is a copy of the whole state dangerous for the rollback?', 'It deletes what has changed in the meantime.'],
      ['How many requests may run per post?', 'One.'],
      ['What is the client id of a comment for?', 'Key in React, and recognising it when sending again.'],
      ['How do you prevent all cards from being drawn?', 'Each card listens only to its own post.'],
      ['Which event must every tab hear without fail?', 'Logging out. Otherwise private data stays visible in another tab.']
    ],
    takeaways: [
      'Each thing once, lists of ids.',
      'Server data and own changes separate.',
      'One request after the other, newest wish.',
      'Never throw away what somebody has written.',
      'Start with a library, know the rules.'
    ],
    figures: [
      {
        id: 'once', viewBox: '0 0 360 190', title: 'One post, three pages',
        desc: 'Home, search and detail page each contain only the id p7. The post itself is stored once.',
        caption: 'One change to p7 is visible on all three pages.',
        svg: `${['Home', 'Search', 'Post page'].map((t, i) => `${B(8 + i * 122, 8, 100, 48, 'f-blue', t, 'id p7')}${A('M' + (58 + i * 122) + ' 56 L' + (130 + i * 50) + ' 112')}`).join('')}${B(90, 116, 180, 60, 'f-green', 'p7', 'text, likes: 12')}`
      }
    ],
    steppers: [
      {
        id: 'notes', viewBox: '0 0 360 180', title: 'What does the failed like take away?',
        desc: 'Server data 12 likes 4 comments, change like. You see 13 and 4. Comment arrives, 5. Like fails: only the change goes: 12 and 5.',
        svg: frames([['12 likes, 4 comments', 'like: on', '13 likes, 4 comments', 'You press the heart. The change stands beside the data. You see both together.', 'f-yellow'], ['12 likes, 5 comments', 'like: on', '13 likes, 5 comments', 'Meanwhile a comment arrives from the server.', 'f-yellow'], ['12 likes, 5 comments', 'failed', '12 likes, 5 comments', 'The like fails. Only the change is removed. The new comment stays.', 'f-red']].map(([a, b, c, t, k]) => [t, `${B(8, 10, 200, 50, 'f-blue', 'server', a)}${B(236, 10, 116, 50, k, 'my change', b)}${A('M108 60 L150 96')}${A('M294 60 L220 96')}${B(80, 100, 200, 50, 'f-green', 'you see', c)}`]))
      }
    ],
    demos: [
      {
        title: 'How many cards are drawn?',
        intro: 'Six posts. Press a heart and look at the counters.',
        markup: `<div class="demo-controls"><label>Data <select class="dr-w"><option value="a">all posts in one context</option><option value="s">each card listens to its post</option></select></label></div><div class="demo-stage"><div class="dr-l"></div></div><p class="demo-readout dr-r" aria-live="polite"></p>`,
        css: `.dr-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px}.dr-l button{padding:8px}`,
        js(root, G) {
          const $ = s => root.querySelector(s), n = Array(6).fill(1), on = Array(6).fill(false);
          const b = n.map((_, i) => { const x = document.createElement('button'); x.type = 'button'; x.addEventListener('click', () => { on[i] = !on[i]; const all = $('.dr-w').value === 'a'; for (let k = 0; k < 6; k++) if (all || k === i) n[k]++; draw(); G.put($('.dr-r'), (all ? 6 : 1) + ' card' + (all ? 's were' : ' was') + ' drawn for one like.'); }); $('.dr-l').append(x); return x; });
          function draw() { b.forEach((x, i) => { x.textContent = (on[i] ? '♥' : '♡') + ' post ' + (i + 1) + ', drawn ' + n[i] + 'x'; x.setAttribute('aria-pressed', on[i]); }); }
          draw(); G.put($('.dr-r'), 'Press a heart.');
        },
        read: 'With 50 heavy cards, the difference can be felt.'
      },
      {
        title: 'One copy or many?',
        intro: 'The post is on two pages. Like it on the first one.',
        markup: `<div class="demo-controls"><label>Storage <select class="nc-w"><option value="c">one copy per page</option><option value="n">normalised</option></select></label><button type="button" class="nc-b">Like on the home page</button></div><div class="demo-stage"><p>Home page: <b class="nc-a"></b></p><p>Search: <b class="nc-c"></b></p></div><p class="demo-readout nc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let on = false;
          function draw() { const n = $('.nc-w').value === 'n'; G.put($('.nc-a'), on ? '13 likes, ♥' : '12 likes'); G.put($('.nc-c'), on && n ? '13 likes, ♥' : '12 likes'); G.put($('.nc-r'), !on ? 'Press the button.' : n ? 'Both read the same post.' : 'The search has an old copy. It must be loaded again (invalidate).'); }
          $('.nc-b').addEventListener('click', () => { on = !on; draw(); }); $('.nc-w').addEventListener('change', () => { on = false; draw(); }); draw();
        },
        read: 'Loading again is a good answer, too. It only costs a request.'
      }
    ],
    prereqs: [['feed', 'the page around this layer'], ['react-basics', 'state and components'], ['fix-fetch-race', 'why old answers can win']],
    related: ['feed', 'state-store-design', 'design-offline-first-app', 'nested-comments', 'concurrency-promise-pool', 'design-photo-sharing'],
    staff: [
      'Say aloud that the number of comments can be one too high for a moment, and why.',
      'Share answers between tabs, never notes. Send the logout first.',
      'Keep unsent comments over a reload, and do not send them without asking.',
      'Ask the server for versions, wishes instead of toggles, `clientId`, and changed things as answers.'
    ],
    sources: [
      ['TanStack Query: Optimistic Updates', 'https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates'],
      ['TanStack Query: Mutations and their scopes', 'https://tanstack.com/query/latest/docs/framework/react/guides/mutations'],
      ['React: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['Apollo Client: Optimistic mutation results', 'https://www.apollographql.com/docs/react/performance/optimistic-ui'],
      ['Redux Toolkit: createEntityAdapter', 'https://redux-toolkit.js.org/api/createEntityAdapter'],
      ['MDN: BroadcastChannel', 'https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel']
    ],
    portal: {
      good: ['Store posts and people once by id; lists are ids. Keep server data and my unconfirmed changes apart; the page shows both together, so a failure removes one change and nothing else.', 'One request per post with the newest wish, a client id for new comments, failed comments stay with "Try again", each card listens to its own post.'],
      code: { lang: 'js', tags: ['architecture', 'state', 'caching'], src: "// What you see is calculated: server data + my changes\nfunction view(post, changes) {\n  return changes.reduce((p, change) => {\n    if (change.type === 'like' && p.liked !== change.to) {     // known already: nothing twice\n      return { ...p, liked: change.to, likes: p.likes + (change.to ? 1 : -1) };\n    }\n    return p;\n  }, post);\n}\n\n// One request per post; when it returns, look for a newer wish\nasync function send(id) {\n  if (running.has(id) || wishes.get(id) === posts.get(id).liked) return;\n  running.add(id);\n  try { posts.set(id, await api.like(id, wishes.get(id))); }\n  catch { wishes.delete(id); }                                 // only this change goes\n  running.delete(id);\n  if (wishes.has(id)) send(id);\n}" }
    }
  });
})();
