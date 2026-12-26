(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: the truth, the notes on top, the view, and what is on the way.
  const fr = (what, truth, notes, view, way, note, k = 'f-green') => `${T(12, 20, what, 'd-warn')}
    ${T(12, 60, 'notes', 'd-dim')}${notes.length ? notes.map((n, i) => B(110 + i * 180, 38, 170, 34, 'f-yellow', [n, M])).join('') : B(110, 38, 170, 34, 'f-none d-dash', ['none', S])}
    ${T(12, 110, 'truth', 'd-dim')}${B(110, 88, 350, 34, 'f-blue', [truth, M])}
    ${T(12, 160, 'on the page', 'd-dim')}${B(110, 138, 350, 34, k, [view, M])}
    ${T(490, 60, 'on the way', 'd-dim')}${B(490, 88, 218, 34, way ? 'f-grey' : 'f-none d-dash', [way || 'nothing', M])}${T(12, 204, note)}`;

  registerGuide('news-feed-client-data-layer', {
    schema: 2,
    id: 'news-feed-client-data-layer', track: 'design', order: 12, level: 'Medium',
    title: 'Design the client data layer for a news feed with likes and comments',
    concepts: ['architecture', 'caching', 'state', 'react'],
    verified: '2026-12-25',
    goal: '"Patches" is an app in which quilters show their quilts. Ines likes a quilt and writes "Lovely colours" below it, on a train with a bad network. The like fails, and the comment disappears with it. By the end of this guide you will be able to design the layer between the server and the page: each thing stored once, my own changes kept apart from the answers of the server, one request after the other, and a page that draws only what has changed. The difficult part is about 60 lines, and you will see why.',
    question: ['Design the client data layer for a news feed with likes and comments.'],
    ask: [
      'The same post is on the home page, in the search and on its own page. Where is it **stored**?',
      'What does the page show **before the server has answered**, for a like and for a comment?',
      'Somebody taps the heart five times on a bad network. Which **requests** go out, and what is the end result?',
      'One like in a list of 50 posts: how many cards are **drawn again**?'
    ],
    plain: 'Your changes appear at once, and nothing that you did disappears because something else went wrong. If a comment could not be sent, it is still there with a button. And a like on one page is there on all pages.',
    expects: [
      'That each thing is stored **once**, and lists hold only ids.',
      'That you keep **what the server said** apart from **what I have changed**.',
      'That requests about one thing go **one after the other**, and old answers cannot win.',
      'That a new comment has an **id of its own** from the beginning, also for the second try.',
      'That you know what a library such as TanStack Query does for you, and what is left for you.'
    ],
    words: [
      ['Data layer', 'The part of the app that loads, keeps and changes data. Components only ask it.'],
      ['Normalised', 'Each thing is stored once under its id. Others point to it.'],
      ['Truth', 'Our word for the newest thing that the server has said.'],
      ['Note', 'Our word for a change of mine that the server has not confirmed yet.'],
      ['View', 'What the page shows: the truth with my notes on top.'],
      ['Optimistic', 'The page shows the result before the server has agreed.'],
      ['Rollback', 'To take a change back because the server refused it.'],
      ['`clientId`', 'An id that the browser gives to a new comment.'],
      ['Idempotent', 'Doing it twice has the same result as doing it once.'],
      ['Version', 'A number that grows with each change, so you can see which answer is newer.'],
      ['Subscribe', 'To ask to be told when one certain thing changes.'],
      ['`useSyncExternalStore`', 'The React hook that connects a component to a store outside of React.'],
      ['Garbage collection', 'Here: to throw away things that no list needs any more.'],
      ['TanStack Query', 'A well-known library that loads and keeps server data. It keeps one copy for each query.']
    ],
    prereqs: [
      ['feed', 'the page around this layer: order, pictures, new posts, Back'],
      ['state-store-design', 'how a store tells its listeners'],
      ['concurrency-promise-pool', 'waiting for a turn with promises']
    ],
    analogy: {
      title: 'the tracing paper on the pattern',
      paras: [
        'Ines draws quilts together with friends. The **pattern** hangs on the wall and belongs to all of them. Ines never draws on it. For each idea they take a sheet of **tracing paper**, draw one change on it and lay it on top: a red border on one sheet, a star on another. Whoever looks at the wall sees the finished picture, pattern and sheets together.',
        'If the friends say yes to the star, it goes into the pattern, and the sheet comes off. If they say no to the border, that **one sheet** comes off, and the star stays. And when somebody brings a newer pattern, it is hung **under** the sheets, and nothing is lost. The other way would be to draw everything directly on the pattern and to take a photo before each change. Then "no" to the border means: put back the old photo. And the star that came later is gone.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 236', title: 'Three layers instead of one',
        desc: 'At the bottom the truth: post 7, not liked, 10 likes, 0 comments. On top two notes: like it, and a comment with the text Lovely colours. The view above is calculated: liked, 11 likes, 1 comment. Answers of the server write only into the truth. Taps write only notes.',
        caption: 'The page is **calculated**. Nobody writes into the view, so nobody has to repair it.',
        svg: `${B(200, 12, 320, 46, 'f-green', ['view: liked, 11 likes, 1 comment', M])}${A('M360 90 V62')}${B(200, 94, 154, 46, 'f-yellow', ['like: true', M])}${B(366, 94, 154, 46, 'f-yellow', ['"Lovely colours"', M])}${B(200, 176, 320, 46, 'f-blue', ['post 7: not liked, 10 likes, 0 comments', M])}${A('M360 172 V144')}
          ${T(12, 122, 'a tap writes a note', 'd-warn')}${A('M150 128 H196')}${T(12, 194, 'the server writes')}${T(12, 212, 'the truth')}${A('M140 199 H196')}${T(536, 40, 'the page only reads', 'd-good')}${T(536, 122, 'notes', 'd-dim')}${T(536, 204, 'truth', 'd-dim')}`
      },
      {
        id: 'once', viewBox: '0 0 720 224', title: 'Each thing once, lists hold ids',
        desc: 'Three lists on the left: home with 7, 8, 9, search with 8, 12, and the comments of post 7 with c2, c5. In the middle the posts 7, 8 and 12. On the right the person Ines. Home and search both point to post 8. All posts point to the same person.',
        caption: 'A new name for Ines is **one** change, although it is on fifty cards.',
        svg: `${T(12, 24, 'lists', 'd-dim')}${B(12, 36, 190, 42, 'f-grey', ['home: 7, 8, 9', M])}${B(12, 96, 190, 42, 'f-grey', ['search: 8, 12', M])}${B(12, 156, 190, 42, 'f-grey', ['comments:7: c2, c5', M])}
          ${T(290, 24, 'things', 'd-dim')}${[7, 8, 12].map((n, i) => B(290, 36 + i * 60, 170, 42, n === 8 ? 'f-blue' : 'f-none d-line', ['post ' + n, 'd-bold'])).join('')}${A('M204 52 H286')}${A('M204 62 L286 110')}${A('M204 112 L286 120')}${A('M204 124 L286 172')}${B(560, 96, 148, 42, 'f-green', ['person ines', 'd-bold'])}${A('M462 58 L556 106')}${A('M462 117 H556')}${A('M462 176 L556 128')}`
      },
      {
        id: 'photo', viewBox: '0 0 720 214', title: 'The photo takes too much back',
        desc: 'A time line from 0 to 220 milliseconds. At 0 the like is made with a photo of the state with no comments. At 10 the comment is written. At 50 the like fails and the photo is put back: the comment is gone from the page. At 220 the server answers and the comment is there again.',
        caption: 'Measured with TanStack Query 5.108.9 and the recipe with a snapshot: the comment was **away for 170 ms**. On a train it is seconds.',
        svg: `${L('M60 110 H690')}${[[60, '0 ms', 'like, photo taken', 'd-text'], [150, '10', 'comment written', 'd-text'], [290, '50', 'like fails, photo back', 'd-bad'], [650, '220', 'loaded again', 'd-good']].map(([x, t, s, c], i) => `${L(`M${x} 102 V118`)}${T(x, 138, t, S + ' d-mid')}${T(x + (i === 3 ? 58 : i ? 0 : -40), i % 2 ? 166 : 90, s, c + ' d-small' + (i === 3 ? ' d-end' : i ? ' d-mid' : ''))}`).join('')}
          ${T(12, 32, 'comments', 'd-dim')}${B(150, 14, 136, 28, 'f-green', ['1', 'd-bold'])}${B(290, 14, 356, 28, 'f-red', ['0, the comment is gone', 'd-small'])}${B(650, 14, 56, 28, 'f-green', ['1', 'd-bold'])}`
      },
      {
        id: 'taps', viewBox: '0 0 720 220', title: 'Five taps, two requests',
        desc: 'Five taps on the heart: like, unlike, like, unlike, like. The note always holds the newest wish. The first request is on the way with like. When it has come back, the newest wish is compared with the truth. If it is the same, no request follows. If not, one more goes out.',
        caption: 'There is only one note for each heart, and it holds the **newest wish**. At most one more request follows.',
        svg: `${['on', 'off', 'on', 'off', 'on'].map((t, i) => B(110 + i * 70, 16, 60, 36, i === 4 ? 'f-green' : 'f-grey', [t, 'd-bold'])).join('')}${T(12, 39, 'taps', 'd-dim')}${T(12, 95, 'note', 'd-dim')}${B(110, 72, 340, 36, 'f-yellow', ['always the newest wish: on', 'd-text'])}${T(12, 155, 'line', 'd-dim')}${B(110, 132, 200, 36, 'f-blue', ['request 1: on', 'd-text'])}${B(330, 132, 180, 36, 'f-none d-dash', ['does it fit already?', 'd-text'])}${A('M312 150 H328')}
          ${A('M512 144 L556 124', '-good')}${B(560, 104, 148, 34, 'f-green', ['yes: ready', 'd-text'])}${A('M512 158 L556 180')}${B(560, 166, 148, 34, 'f-blue', ['no: request 2', 'd-text'])}`
      },
      {
        id: 'row', viewBox: '0 0 720 196', title: 'The life of a comment',
        desc: 'A comment gets a client id when it is written, state sending. From there it is either confirmed with the real id c2, or failed. From failed, sending again uses the same client id, and discarding removes it. The key of the row is the client id all the time.',
        caption: 'The row on the page keeps its `key`. Only the state changes, so nothing flickers.',
        svg: `${B(12, 70, 180, 56, 'f-yellow', ['sending', 'd-bold'], ['clientId 5f2…', M])}${A('M194 86 L286 46', '-good')}${B(290, 16, 200, 56, 'f-green', ['confirmed', 'd-bold'], ['id c2, clientId 5f2…', M])}${A('M194 110 L286 150', '-bad')}${B(290, 126, 200, 56, 'f-red', ['failed', 'd-bold'], ['the text is still there', S])}${A('M290 168 C180 190 100 170 100 130')}${T(24, 178, 'send again', 'd-dim')}${A('M492 154 H556')}${B(560, 134, 148, 40, 'f-none d-dash', ['discarded', 'd-text'])}${T(510, 48, 'key stays 5f2…', 'd-mono d-small')}`
      }
    ],
    steppers: [{
      id: 'train', viewBox: '0 0 720 216', title: 'A like and a comment on the train',
      desc: 'Seven frames with notes, truth, page and requests on the way. A like becomes a note, a comment becomes a second note, a refresh brings a newer truth under the notes, the like fails and only its note goes, the comment is confirmed, and an old answer is ignored.',
      svg: `<g class="step-frame" data-caption="Step 1: the quilt as the server has sent it. No notes, so the page shows the truth.">${fr('Ines opens the app', 'v1: not liked, 10 likes, 0 comments', [], 'not liked, 10 likes, 0 comments', '', 'The page is calculated from the two rows above it.')}</g>
        <g class="step-frame" data-caption="Step 2: a tap on the heart. Only a note is written, and the page is calculated again. The request goes out.">${fr('a tap on the heart', 'v1: not liked, 10 likes, 0 comments', ['like: true'], 'liked, 11 likes, 0 comments', 'like 7: true', 'The truth has not been touched.')}</g>
        <g class="step-frame" data-caption="Step 3: a comment is a second note. It has an id of its own from the first moment.">${fr('writes "Lovely colours"', 'v1: not liked, 10 likes, 0 comments', ['like: true', 'comment 5f2…'], 'liked, 11 likes, 1 comment', 'like 7, comment 5f2…', 'Two notes, two lines of requests.')}</g>
        <g class="step-frame" data-caption="Step 4: somebody else has liked the quilt, and a refresh brings version 2. It goes under the notes, and nothing of Ines is lost.">${fr('a refresh arrives', 'v2: not liked, 11 likes, 0 comments', ['like: true', 'comment 5f2…'], 'liked, 12 likes, 1 comment', 'like 7, comment 5f2…', '11 from the server, plus the one of Ines.')}</g>
        <g class="step-frame" data-caption="Step 5: the like fails. Its note is taken away, and nothing else. The comment is still there.">${fr('the like fails', 'v2: not liked, 11 likes, 0 comments', ['comment 5f2…'], 'not liked, 11 likes, 1 comment', 'comment 5f2…', 'No photo is put back. One sheet comes off.', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 6: the comment is saved. In one step the note goes and the answer comes, so the number does not jump from 1 to 2 or to 0.">${fr('the comment is saved', 'v3: not liked, 11 likes, 1 comment', [], 'not liked, 11 likes, 1 comment', '', 'The same number, now from the server.')}</g>
        <g class="step-frame" data-caption="Step 7: an old answer that was slow arrives at last. Its version is smaller than the one that we have. It is ignored.">${fr('an old answer comes late', 'v3: not liked, 11 likes, 1 comment', [], 'not liked, 11 likes, 1 comment', '', 'v2 is older than v3: nothing changes.')}</g>`
    }],
    bigPicture: [
      'The usual answer to this question is: "I store everything by id, I change it at once, and I roll back if it fails." This is right until **two things** happen at the same time. On a phone, that is all the time.',
      { figure: 'photo' },
      'So the heart of this design is not the storing. It is one decision: never write my changes into the data of the server.',
      { figure: 'layers' },
      'With this decision, most of the hard cases disappear. There is no rollback, because nothing was overwritten. A refresh cannot delete my comment, because it writes somewhere else. The rest of the guide builds this up, first as an idea and then as four small files.'
    ],
    stepsIntro: [
      'The example is the app "Patches": posts with quilts, people, likes and comments. The posts are on the home page, in the search, on the page of a person and on a page of their own.'
    ],
    steps: [
      {
        title: 'store each thing once',
        body: [
          'The server sends nested data: a list of posts, in each post the author, in each post the first comments. If we keep it like this, the name of Ines is there fifty times, and quilt 8 is there twice, once in the home list and once in the search. A like in the search is then missing on the home page.',
          { figure: 'once' },
          'So take the answer apart when it arrives. People, posts and comments each get a drawer, with the id as the key. A **list** is only a name, some ids and the cursor for the next page.',
          'This is work, and not each app needs it. The question that decides: **is the same thing on several pages, and can it be changed there?** For a feed with likes, yes. For a page of settings, no; there one copy for each query is simpler, and simpler is better.'
        ]
      },
      {
        title: 'keep my changes apart',
        body: [
          { stepper: 'train' },
          'A tap writes a **note**: "post 7, liked, true". The page shows the truth with all notes on top. For a like this means `liked: true` and one more. For a comment, one more row and one more in the number.',
          'Look at one detail in the note for a like. It is not "plus one". It says what I **want**. If a refresh brings a truth in which `liked` is true already, because my request was quicker than its answer, the note changes nothing. With "plus one", the page would show 12 for a moment.',
          'When the answer comes, two things happen in **one step**: the note goes, and the answer goes into the truth. If you do them one after the other and draw in between, the heart flickers. This is the most frequent small bug in such layers.'
        ]
      },
      {
        title: 'one request after the other',
        body: [
          'Ines taps the heart quickly: on, off, on, off, on. If each tap sends a request, five are on the way together, and nobody knows in which order they arrive. The page says "liked", and the server may say "not liked" for ever.',
          { figure: 'taps' },
          'Two rules solve it. **One line for each thing**: the next request about the heart of post 7 starts when the last one is back. And **only the newest wish counts**: when its turn comes, the job looks at the note as it is now, not as it was at the tap. In our test, five taps led to two requests when the first one failed. When the first one works and the last wish is the same, no second one is needed.',
          'Lines are per thing, and not one for the whole app. A slow comment on quilt 7 must not hold back a like on quilt 8.'
        ]
      },
      {
        title: 'give a comment its own id',
        body: [
          { figure: 'row' },
          'A like changes something that exists. A comment is **new**, and it has no id until the server has saved it. So the browser makes one with `crypto.randomUUID()`, and it does three jobs.',
          'It is the `key` of the row, from the first moment to the end, so React keeps the row when the real id arrives. It goes to the server, which stores it and can say at a second try: "I have this one already". And it recognises my own comment if it comes back by another way, with a refresh or a live message, so it is not shown twice.',
          'If it fails, the behaviour is different from a like. A failed like may quietly go back. A failed comment is a **text that somebody has written**. It stays where it is, with "Send again" and "Discard".'
        ]
      },
      {
        title: 'do not let old answers win',
        body: [
          'A list was asked for at 9:00:00 and is slow. At 9:00:01 the like is saved. At 9:00:02 the list arrives, with the state from before the like. Whoever writes last wins, and the heart goes out again.',
          'You cannot see from an answer when it was made, unless the server tells you. So ask for a **version** in the contract: a number for each post that grows with each change. An answer with a smaller number is ignored. `updatedAt` does almost the same, as long as one clock writes it.',
          'And answers may hold **fewer fields**. The list has the title and the picture, the page of the post also has the long text. So new fields are laid over the old ones, and the long text does not disappear because the list was loaded again. This asks for one agreement: "empty" is sent as an empty value and not left out.'
        ]
      },
      {
        title: 'draw only what has changed',
        body: [
          'If the whole feed is one object in a context, one like draws all 50 cards. The better way: each card **listens to its own post**, by its id. The list component listens to the list of ids, which does not change with a like.',
          'We counted it with the React Profiler: a like on one of 50 cards drew **1** card. A new name for Ines drew 50, and that is right, because it stands on all of them.',
          'There is one trap with `useSyncExternalStore`. The view is calculated, and a new object each time would mean "something has changed" each time, without an end. So the store keeps the finished view and gives the **same object** until something about this post changes.'
        ]
      },
      {
        title: 'forget, and leave nothing behind',
        body: [
          'After an hour of scrolling, the drawers are full of quilts that nobody will see again. When a page is closed, its list is closed. From time to time a small function goes through all lists that are left and marks what they need: posts, comments and their authors. Everything without a mark goes. Notes count as well, or a comment would lose its post while it is on the way.',
          'The other end is the **logout**. Do not empty the drawers one by one; somebody will add a new one and forget it here. Throw away the whole store and make a new one. Requests that are still on the way then write into the old store, which nobody looks at.',
          'What about the drafts, the open menu, the scroll position? They are not data of the server. They live in the components, or in a store of their own. If you mix them, each refresh is a danger for them.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Library or your own?' },
      { table: { title: 'What you get, and what is left', head: ['Way', 'Good for', 'Left for you'], rows: [['TanStack Query, one copy per query', 'most apps: loading, ages, retries, focus', 'the same post in several queries; several changes at once'], ['TanStack Query, and notes in the UI', 'few places with changes', 'calculate the view with `useMutationState`'], ['A store like the one below', 'feeds, chats, boards: same things on many pages', 'loading, ages, retries, developer tools'], ['Apollo, Relay', 'GraphQL: they store by id and have layers for optimistic changes', 'the schema, and a larger library']], note: 'The documentation of TanStack Query shows both: a recipe with a snapshot, and one that leaves the cache alone and draws the waiting change in the UI.' } },
      'In an interview, say first that you would take a library, and which one. Then say which part of this problem it does **not** solve. With TanStack Query, `scope: { id }` on a mutation gives you the line of requests. The notes on top are your part.'
    ],
    staffIntro: 'A senior answer adds four things: the exact place where this design is not perfect, several tabs, the bad day on the train, and the contract.',
    staffPoints: [
      { title: 'Say where it is not exact', body: [
        'For a like, the note can be compared with the truth. For the **number of comments** it cannot. If a refresh of the post arrives after the server has saved my comment and before I have its answer, the number is one too high for a moment, because the refresh has counted it and the note counts it again. When the answer comes, it is right. You can live with it, or show "1 more is being sent" beside the number. But know it before the interviewer finds it.'
      ] },
      { title: 'Two tabs', body: [
        'A like in one tab should be in the other one. A `BroadcastChannel` can send the **answers of the server** to the other tabs, and they put them into their truth. The version makes this safe, because an old one is ignored. Do not send notes. They belong to the tab that has the request on the way, and only this tab knows how it ends.',
        { callout: { kind: 'staff', paras: ['Send the logout through the same channel, and first. Two tabs with two different people are a worse problem than an old like.'] } }
      ] },
      { title: 'What survives a reload?', body: [
        'Notes in memory are gone when the browser closes the tab. For a like that is fine. For a long comment it is not. Keep comment notes in IndexedDB and load them at the start, as failed ones, with the button. Do not send them by themselves after two days; the talk has gone on. The `clientId` is stored too, so a comment that did arrive is recognised.'
      ] },
      { title: 'The contract is half of the design', body: [
        'This layer needs four things from the server: a version on each thing, `PUT liked: true` instead of "toggle", a `clientId` that is stored and sent back, and changed things as the answer of a change, so no second request is needed. Ask for them at the first meeting. Each of them is a small job for the server, and each one that is missing is a page of clever code in all clients.'
      ] }
    ],
    walks: [
      { label: 'store.js: truth, notes and views', lang: 'js',
        code: `// store.js: what the server said, and my notes on top of it
const later = {
  like: (post, note) => post.liked === note.to ? post          // the server knows it already
    : { ...post, liked: note.to, likes: post.likes + (note.to ? 1 : -1) },
  comment: post => ({ ...post, comments: post.comments + 1 }),
};

export function createStore() {
  const truth = { person: new Map(), post: new Map(), comment: new Map() };   // only answers of the server
  const lists = new Map();                                     // 'home' or 'comments:7' -> { ids, next }
  const notes = new Map();                                     // my changes that are not confirmed
  const views = new Map(), listeners = new Map();

  function changed(keys) {                                     // first forget all old views, then tell
    for (const key of keys) views.delete(key);
    for (const key of new Set(keys)) listeners.get(key)?.forEach(tell => tell());
  }
  function view(key, make) {                                   // the same object until something changes
    if (!views.has(key)) views.set(key, make());
    return views.get(key);
  }
  function write({ list, ids, next = null, ...kinds }) {
    const keys = [];
    for (const [kind, items] of Object.entries(kinds)) for (const item of items) {
      const old = truth[kind].get(item.id);
      if (old && item.version < old.version) continue;         // an answer that was overtaken
      truth[kind].set(item.id, { ...old, ...item });
      keys.push(\`\${kind}:\${item.id}\`);
      if (kind === 'comment') keys.push(\`comments:\${item.post}\`);
    }
    if (list) { lists.set(list, { ids, next }); keys.push(list); }
    return keys;
  }
  const touches = note => [\`post:\${note.post}\`, \`comments:\${note.post}\`];
  const ofPost = id => [...notes.values()].filter(note => note.post === id);

  return {
    put: answer => changed(write(answer)),
    note(note) { notes.set(note.key, note); changed(touches(note)); },
    noted: key => notes.get(key),
    settle(note, answer = {}) {                                // the note goes and the answer comes, in one step
      const keys = write(answer);
      if (notes.get(note.key) === note) notes.delete(note.key);   // a newer note with this key stays
      changed([...keys, ...touches(note)]);
    },
    truth: (kind, id) => truth[kind].get(id),
    person: id => truth.person.get(id),
    list: key => lists.get(key) ?? null,
    post: id => view(\`post:\${id}\`, () => {
      const base = truth.post.get(id);
      return base && ofPost(id).reduce((post, note) => later[note.type](post, note), base);
    }),
    comments: id => view(\`comments:\${id}\`, () => {
      const known = (lists.get(\`comments:\${id}\`)?.ids ?? []).map(one => truth.comment.get(one));
      const arrived = new Set(known.map(one => one.clientId));
      return [...known, ...ofPost(id).filter(note => note.type === 'comment' && !arrived.has(note.clientId))];
    }),
    subscribe(key, tell) {
      if (!listeners.has(key)) listeners.set(key, new Set());
      listeners.get(key).add(tell);
      return () => listeners.get(key).delete(tell);
    },
    close(list) { lists.delete(list); },
    sweep() {                                                  // throw away what no list and no note needs
      const used = new Set([...lists].flatMap(([key, { ids }]) => ids.map(id => (key.startsWith('comments:') ? 'comment:' : 'post:') + id)));
      for (const note of notes.values()) used.add(\`post:\${note.post}\`);
      for (const kind of ['post', 'comment']) for (const [id, item] of truth[kind]) {
        if (used.has(\`\${kind}:\${id}\`)) used.add(\`person:\${item.author}\`);
      }
      for (const kind in truth) for (const id of truth[kind].keys()) {
        if (!used.has(\`\${kind}:\${id}\`)) { truth[kind].delete(id); views.delete(\`\${kind}:\${id}\`); }
      }
    },
  };
}`,
        notes: [
          '`later` holds the whole knowledge about optimistic changes. A new kind of change, such as "save for later", is one more line there.',
          '`changed` first forgets all old views and only then tells the listeners. The other way round, a listener could read an old view of something else.',
          '`settle` compares the note itself, not only its key. If a newer wish has been written in the meantime, that one stays.',
          'A comment without its clientId, from other people, never matches a note, because `undefined` is not the id of any note.'
        ] },
      { label: 'actions.js: note it, show it, send it', lang: 'js',
        code: `// actions.js: note it, show it, send it, one after the other
export function createActions(store, api, me) {
  const lines = new Map();
  function inLine(name, job) {                    // jobs with the same name never run side by side
    const next = (lines.get(name) ?? Promise.resolve()).then(job);
    lines.set(name, next);
    return next;
  }

  function like(post, to) {
    const key = \`like:\${post}\`;
    store.note({ key, type: 'like', post, to });  // the same key: a new wish replaces the old one
    return inLine(key, async () => {
      const wish = store.noted(key);              // the newest wish, not the one from this tap
      if (!wish) return;                          // an earlier request has done it already
      if (store.truth('post', post).liked === wish.to) return store.settle(wish);   // there and back again
      try { store.settle(wish, { post: [await api.like(post, wish.to)] }); }
      catch { store.settle(wish); }               // only this note goes, everything else stays
    });
  }

  function send(note) {
    return inLine(\`comments:\${note.post}\`, async () => {
      if (store.noted(note.key) !== note) return; // discarded while it was waiting
      try {
        const { post, comment } = await api.comment(note.post, { clientId: note.clientId, text: note.text });
        const list = \`comments:\${note.post}\`, { ids = [], next } = store.list(list) ?? {};
        store.settle(note, { post: [post], comment: [comment], list, ids: [...new Set([...ids, comment.id])], next });
      } catch { store.note({ ...note, state: 'failed' }); }     // the text of the person stays
    });
  }

  function comment(post, text) {
    const clientId = crypto.randomUUID();
    const note = { key: clientId, clientId, type: 'comment', post, text, author: me, state: 'sending' };
    store.note(note);
    return send(note);
  }
  function retry(key) {
    const note = { ...store.noted(key), state: 'sending' };
    store.note(note);
    return send(note);                            // the same clientId, so the server can recognise it
  }
  const discard = key => store.settle(store.noted(key));

  return { like, comment, retry, discard };
}`,
        notes: [
          'A line is a chain of promises: each job waits for the one before. Both jobs catch their own errors, so a line never breaks.',
          'If a like fails, the note goes without a word. In a real app, tell the person in a short message, and keep the difference between "no network" and "not allowed".',
          'Retry uses the same `clientId`. The server must look at it, or a comment that was saved, but whose answer was lost, is there twice.'
        ] },
      { label: 'hooks.jsx: each card listens to its own post', lang: 'jsx',
        code: `// hooks.jsx: each card listens only to its own post
import { createContext, use, useSyncExternalStore } from 'react';

export const Feed = createContext(null);          // { store, actions }

function useView(key, read) {
  const { store } = use(Feed);
  return useSyncExternalStore(tell => store.subscribe(key, tell), () => read(store));
}
export const useList = name => useView(name, store => store.list(name));
export const usePost = id => useView(\`post:\${id}\`, store => store.post(id));
export const usePerson = id => useView(\`person:\${id}\`, store => store.person(id));
export const useComments = post => useView(\`comments:\${post}\`, store => store.comments(post));

export function Card({ id }) {
  const post = usePost(id), author = usePerson(post.author), { actions } = use(Feed);
  return (
    <article aria-label={post.title}>
      <h3>{post.title}</h3><p>{author.name}, {post.comments} comments</p>
      <button type="button" aria-pressed={post.liked} onClick={() => actions.like(id, !post.liked)}>Like, {post.likes}</button>
    </article>
  );
}

export function Comments({ post }) {
  const { actions } = use(Feed);
  return (
    <ul>
      {useComments(post).map(one => (
        <li key={one.clientId ?? one.id}>{one.text}{one.state === 'sending' && ' (sending)'}
          {one.state === 'failed' && <button type="button" onClick={() => actions.retry(one.key)}>Send again</button>}
        </li>
      ))}
    </ul>
  );
}`,
        notes: [
          'The context holds only the store and the actions. They never change, so the context never draws anything again.',
          'For a server-rendered page, `useSyncExternalStore` needs a third argument, which reads the first state there.'
        ] },
      { label: 'snapshot.mjs: the photo that takes too much back', lang: 'js',
        code: `// snapshot.mjs: a failed like takes a comment with it (TanStack Query, the recipe with a snapshot)
import { MutationObserver, QueryClient, QueryObserver } from '@tanstack/query-core';

const wait = ms => new Promise(done => setTimeout(done, ms));
const client = new QueryClient();
const key = ['post', 7];
const server = { liked: false, likes: 10, comments: [] };
const load = async () => { await wait(60); return structuredClone(server); };
await client.prefetchQuery({ queryKey: key, queryFn: load });
new QueryObserver(client, { queryKey: key, queryFn: load, staleTime: Infinity }).subscribe(() => {});

const change = (send, edit) => new MutationObserver(client, {
  mutationFn: send,
  onMutate: async value => {
    await client.cancelQueries({ queryKey: key });
    const before = client.getQueryData(key);                     // a picture of everything
    client.setQueryData(key, old => edit(old, value));
    return { before };
  },
  onError: (_error, _value, { before }) => client.setQueryData(key, before),
  onSettled: () => client.invalidateQueries({ queryKey: key }),
});
const like = change(async () => { await wait(40); throw new Error('no'); }, old => ({ ...old, liked: true, likes: old.likes + 1 }));
const comment = change(async text => { await wait(150); server.comments.push(text); }, (old, text) => ({ ...old, comments: [...old.comments, text] }));

const start = Date.now();
let last = '';
const stop = client.getQueryCache().subscribe(() => {
  const { liked, comments } = client.getQueryData(key);
  const line = \`liked \${liked}, comments \${comments.length}\`;
  if (line !== last) console.log(\`\${String(Math.round((Date.now() - start) / 10) * 10).padStart(3)} ms: \${line}\`);
  last = line;
});
like.mutate().catch(() => {});
await wait(10);
comment.mutate('Lovely colours');
await wait(400);
stop();
client.clear();`,
        notes: [
          'Printed with TanStack Query 5.108.9: `0 ms: liked true, comments 0`, `10 ms: liked true, comments 1`, `50 ms: liked false, comments 0`, `220 ms: liked false, comments 1`.',
          'This is not a bug of the library. The recipe is fine for one change at a time. It is the photo that cannot know what came later.'
        ] },
      { label: 'layer.test.jsx: the bad network as a test', lang: 'jsx',
        code: `// layer.test.jsx
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Profiler } from 'react';
import { beforeEach, describe, expect, test } from 'vitest';
import { createActions } from './actions.js';
import { Card, Comments, Feed } from './hooks.jsx';
import { createStore } from './store.js';

let store, actions, calls;
const quilt = (id, more) => ({ id, version: 1, title: \`Quilt \${id}\`, author: 'ines', liked: false, likes: 10, comments: 0, ...more });
const answer = async (call, value) => { call.yes(value); await tick(); };
const refuse = async call => { call.no(new Error('no network')); await tick(); };
const tick = () => act(() => new Promise(done => setTimeout(done)));

beforeEach(() => {
  calls = [];
  const call = (...what) => new Promise((yes, no) => calls.push({ what, yes, no }));
  store = createStore();
  actions = createActions(store, { like: (id, to) => call('like', id, to), comment: (id, body) => call('comment', id, body) }, 'me');
  store.put({ person: [{ id: 'ines', name: 'Ines' }], post: [quilt(7), quilt(8)], list: 'home', ids: [7, 8] });
});

describe('likes', () => {
  test('the like shows at once and is confirmed later', async () => {
    actions.like(7, true); await tick();
    expect(store.post(7)).toMatchObject({ liked: true, likes: 11 });
    expect(store.truth('post', 7).likes).toBe(10);
    await answer(calls[0], quilt(7, { version: 2, liked: true, likes: 14 }));
    expect(store.post(7)).toMatchObject({ liked: true, likes: 14 });
  });

  test('a fresh answer that knows the like already does not count it twice', async () => {
    actions.like(7, true); await tick();
    store.put({ post: [quilt(7, { version: 2, liked: true, likes: 11 })] });
    expect(store.post(7).likes).toBe(11);
  });

  test('five quick taps: two requests, and the last wish wins', async () => {
    for (const to of [true, false, true, false, true]) { actions.like(7, to); await tick(); }
    expect(calls).toHaveLength(1);
    await refuse(calls[0]);                       // the first one fails, a newer wish is waiting
    expect(store.post(7).liked).toBe(true);
    expect(calls.map(call => call.what)).toEqual([['like', 7, true], ['like', 7, true]]);
    await answer(calls[1], quilt(7, { version: 2, liked: true, likes: 11 }));
    expect([store.post(7).likes, calls.length]).toEqual([11, 2]);
  });

  test('there and back again needs no second request', async () => {
    actions.like(7, true); await tick();
    actions.like(7, false); actions.like(7, true);
    await answer(calls[0], quilt(7, { version: 2, liked: true, likes: 11 }));
    expect(calls).toHaveLength(1);
    expect(store.post(7)).toMatchObject({ liked: true, likes: 11 });
  });

  test('a failed like takes nothing else with it', async () => {
    actions.like(7, true); actions.comment(7, 'Lovely colours'); await tick();
    store.put({ post: [quilt(7, { version: 2, likes: 12 })] });
    await refuse(calls[0]);
    expect(store.post(7)).toMatchObject({ liked: false, likes: 12, comments: 1 });
    expect(store.comments(7)).toMatchObject([{ text: 'Lovely colours', state: 'sending' }]);
  });

  test('an answer that was overtaken changes nothing', async () => {
    store.put({ post: [quilt(7, { version: 5, likes: 20 })] });
    store.put({ post: [quilt(7, { version: 4, likes: 3 })] });
    expect(store.post(7).likes).toBe(20);
  });
});

describe('comments', () => {
  const saved = (call, id) => ({ post: quilt(7, { version: id, comments: 1 }), comment: { id: \`c\${id}\`, version: 1, post: 7, author: 'me', ...call.what[2] } });

  test('keeps the row when the real id comes', async () => {
    render(<Feed value={{ store, actions }}><Comments post={7} /></Feed>);
    act(() => { actions.comment(7, 'Lovely colours'); }); await tick();
    const row = screen.getByRole('listitem');
    expect(row.textContent).toBe('Lovely colours (sending)');
    await answer(calls[0], saved(calls[0], 2));
    expect(screen.getByRole('listitem')).toBe(row);
    expect(row.textContent).toBe('Lovely colours');
    expect(store.post(7).comments).toBe(1);
  });

  test('a failed comment stays, and is sent again with the same id', async () => {
    render(<Feed value={{ store, actions }}><Comments post={7} /></Feed>);
    act(() => { actions.comment(7, 'Lovely colours'); }); await tick();
    await refuse(calls[0]);
    await userEvent.click(screen.getByRole('button', { name: 'Send again' })); await tick();
    expect(calls[1].what).toEqual(calls[0].what);
    await answer(calls[1], saved(calls[1], 2));
    expect(screen.getAllByRole('listitem').map(row => row.textContent)).toEqual(['Lovely colours']);
  });

  test('comments go out one after the other, and a discarded one never goes', async () => {
    actions.comment(7, 'one'); actions.comment(7, 'two'); actions.comment(7, 'three'); await tick();
    actions.discard(store.comments(7)[1].key);
    await answer(calls[0], saved(calls[0], 2));
    expect(calls.map(call => call.what[2].text)).toEqual(['one', 'three']);
  });

  test('a comment that arrives by another way is not shown twice', async () => {
    actions.comment(7, 'one'); await tick();
    const { comment } = saved(calls[0], 2);
    store.put({ comment: [comment], list: 'comments:7', ids: ['c2'] });
    expect(store.comments(7)).toHaveLength(1);
  });
});

test('one like draws one card again, not fifty', async () => {
  store.put({ post: Array.from({ length: 50 }, (_, i) => quilt(i)), list: 'home', ids: Array.from({ length: 50 }, (_, i) => i) });
  const drawn = [];
  render(<Feed value={{ store, actions }}>{store.list('home').ids.map(id => <Profiler key={id} id={\`\${id}\`} onRender={name => drawn.push(name)}><Card id={id} /></Profiler>)}</Feed>);
  drawn.length = 0;
  await userEvent.click(screen.getAllByRole('button')[7]);
  expect(drawn).toEqual(['7']);
  drawn.length = 0;
  act(() => store.put({ person: [{ id: 'ines', name: 'Ines M.' }] }));
  expect(drawn).toHaveLength(50);
  expect(screen.getAllByText(/Ines M\\./)).toHaveLength(50);
});

test('sweep keeps what a list or a note still needs', () => {
  store.put({ person: [{ id: 'olu', name: 'Olu' }], post: [quilt(9, { author: 'olu' })], list: 'search', ids: [8, 9] });
  store.close('search'); store.sweep();
  expect([store.truth('post', 9), store.person('olu')]).toEqual([undefined, undefined]);
  expect(store.truth('post', 8)).toBeDefined();
  store.close('home'); actions.like(8, true); store.sweep();
  expect([store.truth('post', 7), store.truth('post', 8)?.id, store.person('ines')?.name]).toEqual([undefined, 8, 'Ines']);
});`,
        notes: [
          'These 12 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0.',
          'The test decides when each request ends, so all orders can be played. Without this, races are tested by luck.'
        ] }
    ],
    demos: [
      {
        title: 'Truth, notes, page',
        intro: 'Like and comment as you wish. The requests wait until you decide how they end. Bring a refresh in between.',
        markup: `<div class="demo-controls"><button type="button" class="dl-like">Heart</button><button type="button" class="dl-comment">Comment</button><button type="button" class="dl-other">Somebody else likes it</button></div>
          <div class="demo-stage"><div class="dl-rows"></div><h4>On the way</h4><ul class="dl-way"></ul></div><p class="demo-readout dl-read" aria-live="polite"></p>`,
        css: '.dl-row{display:grid;grid-template-columns:100px 1fr;gap:12px;align-items:center;padding:10px 12px;border:1px solid #64748b;border-radius:10px;margin-block-end:8px}.dl-row b{color:inherit}.dl-page{border:2px solid #4ade80}.dl-way{list-style:none;margin:0;padding:0}.dl-way li{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-block-end:8px}:root[data-theme="light"] .dl-page{border-color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), words = ['Lovely colours', 'What a star!', 'How big is it?'], total = { likes: 10, comments: 0, liked: false, v: 1 };
          let truth = { ...total }, notes = [], way = [], n = 0;
          const view = () => notes.reduce((p, x) => x.type === 'like' ? (p.liked === x.to ? p : { ...p, liked: x.to, likes: p.likes + (x.to ? 1 : -1) }) : { ...p, comments: p.comments + 1 }, truth);
          const text = p => (p.liked ? 'liked' : 'not liked') + ', ' + p.likes + ' likes, ' + p.comments + (p.comments === 1 ? ' comment' : ' comments');
          const label = x => x.type === 'like' ? 'like: ' + x.to : 'comment "' + x.text + '"';
          const row = (name, value, c) => G.el('div', { class: 'dl-row ' + (c || '') }, G.el('b', {}, name), G.el('span', {}, value));
          function draw(say) {
            const button = (t, go) => G.el('button', { type: 'button', onclick: go }, t);
            G.put($('.dl-rows'), row('Notes', notes.length ? notes.map(label).join(' + ') : 'none'), row('Truth', 'version ' + truth.v + ': ' + text(truth)), row('On the page', text(view()), 'dl-page'));
            G.put($('.dl-way'), way.length ? way.map(x => G.el('li', {}, label(x), button('works', () => end(x, true)), button('fails', () => end(x, false)))) : [G.el('li', {}, 'nothing')]);
            G.put($('.dl-read'), say);
          }
          function send() { const wish = notes.find(x => x.type === 'like'); if (!wish || way.some(x => x.type === 'like')) return; if (wish.to === truth.liked) { notes = notes.filter(x => x !== wish); return; } way.push(wish); }
          function end(x, good) {
            way = way.filter(y => y !== x);
            if (good) { total.v++; if (x.type === 'like') { total.likes += x.to === total.liked ? 0 : x.to ? 1 : -1; total.liked = x.to; } else total.comments++; truth = { ...total }; }
            notes = notes.filter(y => y !== x); send();
            draw(good ? 'Saved: ' + label(x) + '. The note went and version ' + total.v + ' came, in one step.' : 'Failed: ' + label(x) + '. Only this note is gone.');
          }
          $('.dl-like').addEventListener('click', () => { const note = { type: 'like', to: !view().liked }; notes = [note, ...notes.filter(x => x.type !== 'like')]; send(); draw('The newest wish is noted: ' + label(note) + '. Requests about the heart on the way: ' + way.filter(x => x.type === 'like').length + '.'); });
          $('.dl-comment').addEventListener('click', () => { const note = { type: 'comment', text: words[n++ % 3] }; notes.push(note); way.push(note); draw('A second kind of note. The truth has not been touched.'); });
          $('.dl-other').addEventListener('click', () => { total.likes++; total.v++; truth = { ...total }; draw('A refresh: version ' + total.v + ' went under your notes.'); });
          draw('Press the heart, then write a comment, then let the like fail.');
        },
        read: 'Tap the heart several times while the first request is on the way: there is never a second one beside it. For a comment that fails, this small demo removes the note; the real layer keeps it with a "Send again" button.'
      },
      {
        title: 'Five taps, all at once or in a line',
        intro: 'The same five taps on the heart are played with random waiting times. Compare what the page shows with what the server has at the end.',
        markup: `<div class="demo-controls"><button type="button" class="dt-one">Play once</button><button type="button" class="dt-many">Play 1,000 times</button></div>
          <div class="demo-stage"><div class="dt-out"></div></div><p class="demo-readout dt-read" aria-live="polite"></p>`,
        css: '.dt-out{display:grid;gap:10px}.dt-box{border:1px solid #64748b;border-radius:10px;padding:10px 12px}.dt-box p{margin:4px 0}.dt-bad{color:#f87171}.dt-good{color:#4ade80}:root[data-theme="light"] .dt-bad{color:#b91c1c}:root[data-theme="light"] .dt-good{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), taps = [true, false, true, false, true];
          function together() { const sent = taps.map((to, i) => ({ to, tap: i + 1, at: i * 150 + 50 + Math.random() * 900 })).sort((a, b) => a.at - b.at); return { requests: 5, order: sent.map(x => x.tap), server: sent[4].to }; }
          function line() { let server = false, free = 0, requests = 0, i = 0; const order = []; while (i < 5) { const start = Math.max(free, i * 150); while (i + 1 < 5 && (i + 1) * 150 <= start) i++; if (taps[i] !== server) { requests++; order.push(i + 1); server = taps[i]; free = start + 50 + Math.random() * 900; } i++; } return { requests, order, server }; }
          const box = (name, r) => G.el('div', { class: 'dt-box' }, G.el('strong', {}, name), G.el('p', {}, r.requests + (r.requests === 1 ? ' request' : ' requests') + ', arrived in this order: tap ' + r.order.join(', ')), G.el('p', { class: r.server ? 'dt-good' : 'dt-bad' }, 'Page: liked. Server: ' + (r.server ? 'liked.' : 'not liked.')));
          function once() { const a = together(), b = line(); G.put($('.dt-out'), box('All at once', a), box('In a line, newest wish', b)); G.put($('.dt-read'), a.server ? 'This time both are right. Play it again.' : 'All at once: the page and the server disagree, until somebody loads the page again.'); }
          function many() { let a = 0, b = 0, ra = 0, rb = 0; for (let i = 0; i < 1000; i++) { const x = together(), y = line(); a += !x.server; b += !y.server; ra += x.requests; rb += y.requests; } G.put($('.dt-read'), 'Of 1,000 times, the server was wrong at the end ' + a + ' times when all went at once, and ' + b + ' times in a line. Requests: ' + ra + ' and ' + rb + '.'); }
          $('.dt-one').addEventListener('click', once); $('.dt-many').addEventListener('click', many); once();
        },
        read: 'The waiting times are invented, between 50 and 950 ms, with a tap every 150 ms. In a line, the server is never wrong at the end, and it gets fewer requests.'
      }
    ],
    mistakes: [
      { wrong: 'I change the post in the cache and keep a copy for the rollback.', right: 'The copy does not know what came later. Keep your change as a note, and take only the note away.' },
      { wrong: 'A like is `likes + 1`.', right: 'Say what you want: `liked: true`. If the truth has it already, nothing is counted twice.' },
      { wrong: 'Each tap sends a request, the last one wins.', right: 'The last one to **arrive** wins. Send one after the other, and only the newest wish.' },
      { wrong: 'The new comment gets the index as its key until the real id comes.', right: 'Then the row is made again when the id comes. Use the `clientId` all the time.' },
      { wrong: 'If a comment fails, I remove it and show an error.', right: 'Somebody has written it. Keep the text, with "Send again".' },
      { wrong: 'Everything must be normalised.', right: 'Only things that are on several pages and can be changed there. For the rest, one copy per query is simpler.' },
      { wrong: 'At logout I clear posts and people.', right: 'Throw away the whole store. The drawer that is added next month will be forgotten otherwise.' }
    ],
    say: [
      'I take the answers apart: people, posts and comments are stored once by id, and lists are only ids with a cursor. I do this because the same post is on several pages and can be changed on each of them.',
      'My own changes are never written into this data. They are notes, and the page shows the data with the notes on top. If a like fails, only its note goes. A refresh goes under the notes. So I need no rollback.',
      'Requests about one thing go one after the other, and a job takes the newest wish. A version on each thing keeps old answers out. A comment has a `clientId` from the beginning, for the key, for the second try and against doubles.',
      'Each card listens to its own post, so one like draws one card. In a real project I would take TanStack Query for loading, and add the notes where people change things. At logout the whole store goes.'
    ],
    follow: [
      ['How do edits of a comment fit in?', 'As a third kind of note: `edit`, with the id of the comment and the new text. The view shows the new text at once. If somebody else has changed the comment in the meantime, the server refuses it because of the version, and I show both texts and ask. An edit is a text of a person, so it is never thrown away quietly.'],
      ['And deleting?', 'Deleting is a note as well: the comment is hidden, and the number is one lower. After the answer, the truth gets the comment with `deleted: true` and a higher version, instead of losing it. Otherwise an old answer that comes late would bring it back, because there would be no version to compare with. If it fails, it is visible again, with a message.'],
      ['The network is away for ten minutes. What happens to all the notes?', 'They stay, and the page goes on showing them. I would not let each one run into its own error. A small gate in front of the lines waits until the browser is online and a first request has worked. Then the lines go on in order. Likes that went there and back again disappear without a request.'],
      ['How do you make sure that nobody writes into the truth by accident?', 'The store gives out only finished views and three ways to write: `put`, `note` and `settle`. During development I freeze the views with `Object.freeze`, so an accidental change throws at once. In TypeScript, the views are `Readonly`. The most useful guard is that there is no function called `setPost`.'],
      ['Why not Redux?', 'It works well with it: `createEntityAdapter` makes the drawers, and the notes are one more slice. The view is then a memoised selector. The design is the same, and a team that knows Redux should use it. What I would not do is keep the changed posts in the drawers and the old ones in a second place, in any library.']
    ],
    quiz: [
      ['The truth says 10 likes and not liked. There is a note "liked: true". A refresh brings 11 likes and liked. What does the page show?', '11 likes. The note finds that the wish is true already and changes nothing.'],
      ['Quilt 8 is on the home page and in the search. How many copies are there?', 'One. Both lists hold only the id 8.'],
      ['The like is on the way, and the person taps two more times: off, on. How many requests go out in the end, if the first one works?', 'One. When it comes back, the newest wish is "on", and that is the truth already.'],
      ['Post 7 has version 5. An answer with version 4 arrives. What happens?', 'Nothing. It was overtaken and is ignored.'],
      ['Why must a like not be a note with "plus one"?', 'If a refresh already contains the like, it would be counted twice until the answer comes.'],
      ['A comment was saved, but its answer was lost. The person presses "Send again". Why is it not there twice?', 'The second try has the same `clientId`. The server finds it and sends back the comment that exists.'],
      ['One like in 50 cards: which components are drawn again?', 'Only the card of this post, because only it listens to `post:7`. The list of ids has not changed.']
    ],
    takeaways: [
      'Each thing once, lists hold ids, if a thing is on several pages.',
      'Truth from the server, notes from me, and the page is calculated.',
      'No rollback: take away the one note that failed.',
      'A note says what is wanted, not how much to add.',
      'One line for each thing, and only the newest wish goes out.',
      'A version keeps old answers out.',
      'A `clientId` is the key, the proof for a second try, and the guard against doubles.',
      'A card listens to its own post. At logout, throw away the store.'
    ],
    related: ['feed', 'state-store-design', 'design-offline-first-app', 'nested-comments', 'concurrency-promise-pool'],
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
      good: [
        'Store people, posts, comments once by id; lists = ids + cursor. Keep server truth and my unconfirmed notes apart; page = truth + notes, so a failure removes one note and a refresh loses nothing.',
        'One request line per thing with the newest wish, version numbers against old answers, `clientId` for key / retry / doubles, failed comments stay with "Send again", one card listens to one post.'
      ],
      code: { lang: 'js', tags: ['architecture', 'state', 'caching'], src: "// The page is calculated: truth of the server + my notes\nconst later = {\n  like: (post, note) => post.liked === note.to ? post      // known already: nothing twice\n    : { ...post, liked: note.to, likes: post.likes + (note.to ? 1 : -1) },\n  comment: post => ({ ...post, comments: post.comments + 1 }),\n};\nconst view = (truth, notes) => notes.reduce((post, note) => later[note.type](post, note), truth);\n\n// One line per heart; each job sends the newest wish\nasync function sendLike(id) {\n  const wish = notes.get(id);\n  if (!wish || truth(id).liked === wish.to) return drop(wish);\n  try { settle(wish, await api.like(id, wish.to)); }       // note goes, answer comes: one step\n  catch { drop(wish); }                                    // only this note goes\n}" }
    }
  });
})();
