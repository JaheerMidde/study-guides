(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the thread on the left, state and focus on the right.
  const fr = (rows, state, focus, note, k = 'd-dim') => `${rows.map(([d, t, c, small], i) => B(12 + d * 28, 14 + i * 36, 330 - d * 28, 30, c, [t, small ? S : R])).join('')}${T(446, 30, 'state of the new one', S + ' d-mid')}${B(372, 40, 148, 38, state[1], [state[0], 'd-mono d-small d-bold'])}${T(622, 30, 'focus', S + ' d-mid')}${B(540, 40, 164, 38, 'f-grey', [focus, 'd-bold d-small'])}${T(538, 124, note, k + ' d-small d-mid')}`;

  registerGuide('nested-comments', {
    schema: 2,
    id: 'nested-comments', track: 'machine', order: 28, level: 'Hard',
    title: 'Multi-level Nested Comments (reply, edit, delete, collapse)',
    concepts: ['react', 'recursion', 'normalized state', 'trees', 'accessibility', 'machine coding'],
    build: {
      time: '60 min',
      needs: [
        'Reply, edit, delete and collapse',
        'Flat storage for a deep tree',
        'Deleted parents keep their replies',
        'Focus and drafts are not lost'
      ]
    },
    verified: '2026-12-25',
    goal: 'The village of Little Marrow discusses online where the new bench should stand. Hettie is writing a long reply about ducks when somebody else posts a comment, and her text is gone. Another version of the page deletes a comment and, with it, eleven answers from other people. By the end of this guide you will be able to store a tree of comments flat, draw it with a component that calls itself, keep every draft and the focus in place, and say exactly what happens when something in the middle is removed.',
    question: ['Build comments with replies to any depth: reply, edit, remove, hide a branch. A text that is being written must not get lost, and an answer appears at once.'],
    ask: [
      'How do you **store** a tree so that a change deep inside it is easy?',
      'Why does a half-written text **disappear** in many solutions, and how do you prevent it?',
      'What happens to the **replies** when a comment is removed?',
      'What does the page show while a reply is **on its way**, and what if it does not arrive?'
    ],
    plain: 'People answer each other, and answers have answers. How do you keep order, show all of it, and never take away what somebody has written?',
    expects: [
      'That you store a **flat** map with a parent id, not objects inside objects.',
      'That the component calls **itself** and is defined at the top of the file.',
      'That you know which `key` a new comment has before and **after** the answer of the server.',
      'That a removed comment **with** replies leaves an empty place.',
      'That a text that was not sent is still there, and that the focus always has a place.'
    ],
    words: [
      ['Thread', 'A comment with everything below it.'],
      ['Flat map', 'All comments side by side, found by their id.'],
      ['Parent', 'The comment that is being answered. At the very top there is none.'],
      ['Leaf', 'A comment without replies.'],
      ['Recursion', 'Something uses itself: a comment draws its replies, which are comments.'],
      ['Draft', 'A text that has not been sent yet.'],
      ['Mount', 'React creates the elements anew. Everything that was typed in them is gone.'],
      ['`key`', 'By this, React recognises a row. Another key means another row.'],
      ['Optimistic', 'Show it at once and ask the server afterwards.'],
      ['Placeholder', '"This comment was removed." The text is gone, the place stays.'],
      ['Orphan', 'A comment whose parent is not in the list.'],
      ['Cycle', 'A is a reply to B, and B to A. It must not exist, but data can be wrong.'],
      ['Idempotent', 'Sending it twice has the same effect as sending it once.'],
      ['Selector', 'A function that reads only a piece of the store.']
    ],
    prereqs: [['choosing-state-management', 'where state lives, and who is drawn again'], ['virtual-dom-reconciliation-keys', 'what a key does'], ['nested-checkbox-tree', 'another tree in React']],
    analogy: {
      title: 'the notice board in Little Marrow',
      paras: [
        'On the board at the village hall hang cards. Each card has a number and says "answers card 2". They hang anywhere. If somebody wants to read a discussion, they follow the numbers. When a card is corrected, one card is corrected. If the answers were glued **onto** the cards instead, one would have to loosen half the board to change a single word.',
        'Dov wants to take down his card. Three people have answered it. If he tears it off, nobody understands the answers any more. So a blank card goes there: "Dov has removed this". And while Hettie is standing at the board and writing, nobody may take the pencil out of her hand because somebody else has just pinned up a card.'
      ]
    },
    figures: [
      {
        id: 'flat', viewBox: '0 0 720 232', title: 'The same discussion, stored in two ways',
        desc: 'On the left, objects inside objects: comment 1 contains 2, 2 contains 3. To change 3, copies of 3, 2 and 1 and of the list are needed. On the right, a flat map with four entries, each with its parent. To change 3, one entry is replaced. A second map holds the replies for each parent.',
        caption: 'Inside each other, a change goes **through the whole path**. Flat, it hits one entry, no matter how deep.',
        svg: `${T(160, 22, 'inside each other', 'd-bold d-small d-mid')}${B(14, 34, 300, 150, 'f-orange', ['', R])}${T(28, 56, '1', M)}${B(44, 64, 256, 108, 'f-orange', ['', R])}${T(58, 86, '2', M)}${B(74, 94, 212, 64, 'f-red', ['3: change here', 'd-bold d-small'])}${T(164, 214, '3 copies for one word', 'd-bad d-small d-mid')}
          ${T(550, 22, 'flat', 'd-bold d-small d-mid')}${[['1', 'none', 'f-grey'], ['2', '1', 'f-grey'], ['3', '2', 'f-green'], ['4', 'none', 'f-grey']].map(([a, b, k], i) => B(370, 34 + i * 38, 160, 32, k, [`${a}, parent: ${b}`, M])).join('')}${[['top: 1, 4', 0], ['1: 2', 1], ['2: 3', 2]].map(([t, i]) => B(560, 34 + i * 38, 146, 32, 'f-blue', [t, M])).join('')}${T(450, 214, '1 copy', 'd-good d-small d-mid')}${T(633, 170, 'who answers whom', S + ' d-mid')}`
      },
      {
        id: 'inside', viewBox: '0 0 720 216', title: 'Why the text disappears',
        desc: 'Version 1: the function Comment is defined inside the function Comments. When anything changes, Comments runs again and creates a new function Comment. React sees another component, throws the old elements away and creates new ones. Before: hello, focus in the field. After: empty, focus on body. Version 2: Comment at the top of the file, the same function, the field stays.',
        caption: 'Measured: a stranger\'s comment came in, and the field with "hello" was **empty**, with the focus on nothing.',
        svg: `${[['Comment inside Comments', 'a new function', 'thrown away, a new one', "'' and no focus", 'f-red', 20], ['Comment at the top', 'the same function', 'stays', "'hello', focus inside", 'f-green', 122]].map(([t, a, b, c, k, y]) => `${T(14, y, t, 'd-bold d-small')}${B(14, y + 12, 130, 54, 'f-blue', ["'hello'", M], ['being typed', S])}${A(`M144 ${y + 39} H176`)}${B(180, y + 12, 160, 54, 'f-grey', ['somebody writes', R], [a, S])}${A(`M340 ${y + 39} H372`)}${B(376, y + 12, 160, 54, 'f-grey', ['the field', R], [b, S])}${A(`M536 ${y + 39} H562`, k === 'f-red' ? '-bad' : '-good')}${B(566, y + 12, 146, 54, k, [c, 'd-bold d-small'])}`).join('')}`
      },
      {
        id: 'states', viewBox: '0 0 720 200', title: 'A reply on its way',
        desc: 'sending goes to saved when the server answers, or to failed. From failed, Try again leads back to sending. In all states the text is visible and the id is the same.',
        caption: 'The text is **never** taken back. Whoever has written three paragraphs does not want to read "Something went wrong" instead.',
        svg: `${B(14, 60, 110, 50, 'f-grey', ['Send', 'd-bold d-small'])}${A('M124 85 H196')}${B(200, 60, 140, 50, 'f-yellow', ['sending', 'd-mono d-bold'])}${A('M340 74 L476 44', '-good')}${B(480, 18, 140, 50, 'f-green', ['saved', 'd-mono d-bold'])}${A('M340 96 L476 134', '-bad')}${B(480, 112, 140, 50, 'f-red', ['failed', 'd-mono d-bold'])}${A('M480 148 H270 V114')}${T(376, 166, 'Try again, with the same key', S + ' d-mid')}${T(670, 48, 'same row', S + ' d-mid')}${T(670, 142, 'text stays', S + ' d-mid')}`
      },
      {
        id: 'remove', viewBox: '0 0 720 216', title: 'Three cases of removing',
        desc: 'Case 1: a leaf disappears. Case 2: a comment with replies becomes a placeholder, the replies stay. Case 3: the last reply below a placeholder is removed, then the placeholder disappears as well.',
        caption: 'Case 3 is often forgotten. Then "removed" stands in the list for ever, and nobody knows **what for**.',
        svg: `${[['1. without replies', [['1', 'f-grey', 0], ['2', 'f-red', 1]], [['1', 'f-grey', 0]]], ['2. with replies', [['1', 'f-grey', 0], ['2', 'f-red', 1], ['3', 'f-grey', 2]], [['1', 'f-grey', 0], ['removed', 'f-none', 1], ['3', 'f-grey', 2]]], ['3. the last reply', [['1', 'f-grey', 0], ['removed', 'f-none', 1], ['3', 'f-red', 2]], [['1', 'f-grey', 0]]]].map(([t, a, b], c) => { const x = 14 + c * 240; return `${T(x + 100, 24, t, 'd-bold d-small d-mid')}${[a, b].map((l, s) => l.map(([n, k, d], i) => B(x + d * 14 + s * 122, 40 + i * 40, 96 - d * 14, 32, k, [n, n === 'removed' ? S : R])).join('')).join('')}${A(`M${x + 98} 56 H${x + 118}`)}`; }).join('')}${T(360, 194, 'red is removed', S + ' d-mid')}`
      },
      {
        id: 'draws', viewBox: '0 0 720 160', title: '500 comments, one is edited',
        desc: 'With one state at the top, all 500 rows are drawn again. With a store in which each comment reads only its own entry, 1 row. For a new reply 3 drawings.',
        caption: 'Measured in the number of calls of the component. The rest of the thread does not **hear** of the change.',
        svg: `${[['one state at the top', 500, 'f-red'], ['each row reads its own entry', 1, 'f-green']].map(([n, v, k], i) => `${T(14, 48 + i * 58, n, R)}<rect class="${k}" x="230" y="${26 + i * 58}" width="${Math.max(4, v * .8)}" height="36" rx="6"/>${T(242 + Math.max(4, v * .8), 49 + i * 58, v + (v === 1 ? ' row' : ' rows'), 'd-bold d-small')}`).join('')}${T(360, 148, 'rows drawn again for one changed word', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'talk', viewBox: '0 0 720 166', title: 'One reply, with obstacles',
      desc: 'Seven frames with the thread, the state of the new reply and the focus. 1: Dov, Hettie, Dov. 2: Hettie writes. 3: somebody else posts, her text stays. 4: sent, sending. 5: failed, the text is still there. 6: try again, saved, same row. 7: Dov removes his comment, the place stays.',
      svg: `<g class="step-frame" data-caption="Step 1: Dov wants the bench at the pond, Hettie fears the ducks, and Dov answers that this is the point.">${fr([[0, 'Dov: at the pond', 'f-grey'], [1, 'Hettie: too many ducks', 'f-grey'], [2, 'Dov: that is the point', 'f-grey']], ['-', 'f-grey'], 'Reply to Dov', 'three comments, two levels')}</g>
        <g class="step-frame" data-caption="Step 2: Hettie presses Reply. A field appears directly below, and the focus is in it. She begins to write.">${fr([[0, 'Dov: at the pond', 'f-grey'], [1, 'Hettie: too many ducks', 'f-grey'], [2, 'Dov: that is the point', 'f-grey'], [3, 'And the noise ...', 'f-blue']], ['draft', 'f-blue'], 'the field', 'the draft lives in the field')}</g>
        <g class="step-frame" data-caption="Step 3: in the meantime, somebody else has posted a comment at the top level. Only this row is new. Hettie notices nothing, her text and the focus are untouched.">${fr([[0, 'Dov: at the pond', 'f-grey'], [2, 'Dov: that is the point', 'f-grey'], [3, 'And the noise at night ...', 'f-blue'], [0, 'new: under the lime tree!', 'f-green']], ['draft', 'f-blue'], 'the field', 'nobody takes the pencil away', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: she sends it. The reply appears at once, a little paler, with Sending. The field closes, and the focus goes to the comment that she has answered.">${fr([[0, 'Dov: at the pond', 'f-grey'], [2, 'Dov: that is the point', 'f-grey'], [3, 'Hettie: and the noise at night', 'f-yellow']], ['sending', 'f-yellow'], 'Dov: that is ...', 'visible at once')}</g>
        <g class="step-frame" data-caption="Step 5: the server does not answer. The reply stays, with the whole text and the words Not sent. Next to it is a button.">${fr([[0, 'Dov: at the pond', 'f-grey'], [2, 'Dov: that is the point', 'f-grey'], [3, 'Hettie: and the noise at night', 'f-red']], ['failed', 'f-red'], 'Try again', 'not a word is lost', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: Try again, and it works. The server gives the reply a number of its own. We keep it next to our id, but the row keeps its key. So it is the same element as before, and the focus is on it, because the button is gone.">${fr([[0, 'Dov: at the pond', 'f-grey'], [2, 'Dov: that is the point', 'f-grey'], [3, 'Hettie: and the noise at night', 'f-green']], ['saved', 'f-green'], 'Hettie: and ...', 'the same row', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: Dov removes his last comment. It has a reply now, so its place stays: This comment was removed. Hettie's reply is still in its context.">${fr([[0, 'Dov: at the pond', 'f-grey'], [2, 'This comment was removed.', 'f-none', true], [3, 'Hettie: and the noise at night', 'f-green']], ['saved', 'f-green'], 'the comment above', 'the answer keeps its place')}</g>`
    }],
    bigPicture: [
      'One sees a tree, and so one thinks of objects inside objects. Drawing this is easy. But then somebody wants to change a comment on the fourth level, and one has to find the way there and copy everything on it. Databases solved this long ago: each row knows its **parent**, and nothing else.',
      { figure: 'flat' },
      'So we store flat and draw as a tree. The component `Comment` gets an id, reads its entry, draws itself and then draws a `Comment` for each reply. There are only a few lines of recursion. The real work of this task is what nobody asks for aloud: that no text, no focus and no answer of somebody else gets lost.'
    ],
    stepsIntro: ['On the page of Little Marrow, Dov and Hettie argue about the bench. You are Hettie: you may edit and remove your own comments. A plan for 60 minutes: the store with flat maps (15), drawing and hiding (10), replying and editing (10), removing (10), sending and failing (5), focus and tests (10). All tests ran in jsdom with React 19.3.1.'],
    steps: [
      {
        title: 'store it flat, with a second list for the children',
        body: [
          'Two maps: `byId` for the comments, `kids` for the replies of each one, in the order of time. Both are built once from the list of the server. If you searched all comments for the replies of each comment, 500 comments would become 250,000 looks.',
          'What if the parent of a comment is missing, because it was not loaded? In our version it stands at the top, so nobody disappears. In a first version, it was simply not shown, and nobody would have noticed.',
          'And if A answers B and B answers A? Many warn of an endless loop. But if one begins at the top, one never gets to these two at all. In the test, they were not drawn, and nothing crashed. The mistake is a silent one, so report it in the log.'
        ]
      },
      {
        title: 'let the component call itself, at the top of the file',
        body: [
          { figure: 'inside' },
          'This is the most expensive mistake in this task, and it looks elegant: `function Comment` stands inside `function Comments`, so that it can use all the variables there. But with every drawing, a **new** function is created. For React, it is another component. It throws away all rows with their fields and creates new ones.',
          'So `Comment` stands at the top of the file and gets what it needs through a context. It is only `memo`, and each row reads its own entry.'
        ]
      },
      {
        title: 'keep the draft in the field',
        body: [
          'The text that is being typed belongs to the form, in a `useState` of its own. It does not have to go into the store. Then no other row is drawn while typing, and several drafts can be open at the same time.',
          'It is only important that the row is not created anew. This depends on two things: the component stays the same function, and the `key` stays the same. In the test, the field is even the **same element** after somebody else has posted and an older comment was edited.',
          'If drafts should also survive a reload, write them to `sessionStorage`, with the id of the comment as the key.'
        ]
      },
      {
        title: 'show it at once, and keep our own id',
        body: [
          { figure: 'states' },
          'A new reply gets an id from us, `new-` and a random part. When the server answers, it gives a number of its own. The obvious step would be to replace the one by the other. But then the `key` changes, React creates the row anew, and whoever has just pressed "Reply" on it loses the field.',
          'So our id stays for as long as the page is open, and the number of the server stands next to it. If somebody answers this reply, the number of the server is sent as the parent.',
          'Our id goes along with the request. If the answer gets lost on the way and the person presses "Try again", the server recognises that it already has this one. Otherwise the reply stands there twice.'
        ]
      },
      {
        title: 'remove without tearing holes',
        body: [
          { figure: 'remove' },
          'Without replies: gone. With replies: the text and the name are deleted, the place stays. The **server** has to delete the text as well. Hiding it only in the browser means that everybody can still read it in the answer of the server.',
          'If the last reply below a placeholder is removed, the placeholder has no purpose any more. So the loop goes up as long as it finds empty places without replies.',
          { stepper: 'talk' }
        ]
      },
      {
        title: 'give the focus a place after each action',
        body: [
          'After sending, saving or cancelling, the form disappears, and with it the element that has the focus. After "Try again", the button does. In this version, the focus goes to the comment itself, an `<article>` with `tabIndex={-1}`. The next Tab then leads to its buttons.',
          'After removing, it goes to the next comment **above** that still exists, or to the whole section. The list of candidates has to be made before removing. And with `flushSync`, React draws at once, so that one can check which of them are still there.',
          'Each button needs a name of its own. "Reply" fifty times in a list of buttons helps nobody. "Reply to Dov" does.'
        ]
      },
      {
        title: 'hide branches and stop the indent',
        body: [
          'Hiding is a `useState` in the row, with `hidden` on the list and `aria-expanded` on the button. The rows stay in the page, so that drafts in them survive. The button says how much is behind it: "Show replies (2)".',
          'To count, one goes through all replies below. The short recursive function broke off in the test at 20,000 comments below each other: "Maximum call stack size exceeded". A loop with a list of open entries counts them without trouble. No discussion is that deep, but an attacker can create one.',
          'On a phone, each level costs width. So the indent ends after four levels. From there on, the replies stand below each other, and the name of the person being answered goes into the text: "to Dov".'
        ]
      }
    ],
    stepsAfter: [
      { figure: 'draws' },
      'Why a store and not simply `useState` at the top? With a state at the top, a change of one word draws all rows again: 500 of 500 in the test. With the store, each row asks only for its own entry, and one row is drawn. With 40 comments, nobody feels the difference. So in an interview, `useReducer` and a context are a good first version. Say when you would change it: when typing in the field above or loading new comments becomes slow.',
      'If the time gets short, leave out in this order: hiding, editing, the indent. Never leave out the placeholder, because the interviewer will remove a comment with replies. It is the first thing everybody tries.'
    ],
    staffIntro: 'A staff-level answer adds four points: what is loaded, new comments while one is reading, what the server has to guarantee, and the limits of a tree.',
    staffPoints: [
      { title: 'Do not load everything', body: [
        'A discussion with 4,000 comments is not loaded at once. The first 20 at the top, with the first three replies each and the **number** of all others: "Show 37 more". For this, the server stores how many replies there are below each comment. Counting it anew each time is expensive.',
        'In the database there is a choice: only the parent, then a whole branch needs a recursive query. Or the path in addition, such as `1/2/3`, then a branch is found with one comparison, and the order is already right.'
      ] },
      { title: 'New ones while somebody is reading', body: [
        'If comments arrive live, do not put them in at once. The text would slip under the eyes of the reader. Show "2 new replies" at the branch and put them in when somebody presses it. One\'s own replies appear at once, of course.',
        { callout: { kind: 'staff', paras: ['Decide the order together: by time, or the best first? If it can change while somebody is reading, freeze it until the page is loaded again. Nothing is more confusing than a discussion that sorts itself anew.'] } }
      ] },
      { title: 'What only the server can do', body: [
        'The browser hides the button "Remove" on comments of other people. That is politeness, not protection. The server checks each time who is asking. It also limits the length, the depth and the number per minute.',
        'The text comes from strangers. React writes it as text and not as HTML, and it should stay that way. If links or bold text are wanted, take a small set of rules and a library that cleans the result. `dangerouslySetInnerHTML` with a comment from outside is how a stranger\'s script gets into your page.'
      ] },
      { title: 'Is a tree right at all?', body: [
        'Deep trees split a conversation. After five levels, two people are talking to each other, and nobody else reads along. Many products therefore allow two levels: a comment and its replies. Whoever answers a reply is put at the end of the list, with "to Dov" in front.',
        'This saves half of the work in this guide. Ask before you build it. If the answer is "any depth, please", you now know how.'
      ] }
    ],
    walks: [
      { label: 'store.js: flat maps and what happens to them', lang: 'js',
        code: `// store.js: a flat map of comments, and for each one the list of its replies
export function createComments(list, { send, me }) {
  let byId = new Map(list.map(c => [c.id, { state: 'saved', ...c }]));
  let kids = new Map();                              // parent id (or 'root') -> ids, oldest first
  const listeners = new Set();
  const none = [];

  for (const c of [...list].sort((a, b) => a.at - b.at)) {
    const parent = byId.has(c.parent) ? c.parent : 'root';       // the parent is missing: show it at the top
    kids.set(parent, [...(kids.get(parent) ?? none), c.id]);
  }

  // change some entries, leave all others as the same objects
  function set(id, part) {
    byId = new Map(byId).set(id, { ...byId.get(id), ...part });
    listeners.forEach(tell => tell());
  }

  async function deliver(id) {
    set(id, { state: 'sending' });
    const { parent, text } = byId.get(id);
    try {
      const saved = await send({ parent: byId.get(parent)?.serverId ?? parent, text, key: id });
      set(id, { state: 'saved', serverId: saved.id });            // our own id stays, so the row stays
    } catch {
      set(id, { state: 'failed' });                               // and so does the text
    }
  }

  function reply(parent, text) {
    const id = \`new-\${crypto.randomUUID()}\`;
    byId = new Map(byId).set(id, { id, parent, text, by: me, at: Date.now(), state: 'sending' });
    kids = new Map(kids).set(parent ?? 'root', [...(kids.get(parent ?? 'root') ?? none), id]);
    deliver(id);
    return id;
  }

  function remove(id) {
    if (kids.get(id)?.length) return set(id, { gone: true, text: '', by: null });   // others have answered
    byId = new Map(byId);
    kids = new Map(kids);
    for (let at = id; at; ) {                                     // and empty places above it go, too
      const parent = byId.has(byId.get(at).parent) ? byId.get(at).parent : null;
      byId.delete(at);
      kids.delete(at);
      const rest = kids.get(parent ?? 'root').filter(k => k !== at);
      kids.set(parent ?? 'root', rest);
      at = parent && byId.get(parent).gone && rest.length === 0 ? parent : null;
    }
    listeners.forEach(tell => tell());
  }

  function count(id) {                                            // all replies below, without recursion
    let n = 0;
    const open = [...(kids.get(id) ?? none)];
    while (open.length) { n++; open.push(...(kids.get(open.pop()) ?? none)); }
    return n;
  }

  return {
    me, reply, remove, count,
    edit: (id, text) => set(id, { text, edited: true }),
    again: deliver,
    get: id => byId.get(id),
    repliesOf: id => kids.get(id) ?? none,
    subscribe(tell) { listeners.add(tell); return () => listeners.delete(tell); }
  };
}`,
        notes: [
          '`none` is one empty list for everybody. If `repliesOf` returned a new `[]` each time, React would see a change each time and draw without end.',
          'If a parent has not been saved yet when a reply to it is sent, the server does not know it. In a real product, the reply waits until the parent has its number.'
        ] },
      { label: 'Comments.jsx: a component that calls itself', lang: 'jsx',
        code: `import { createContext, memo, useContext, useId, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

const Store = createContext(null);
const useStore = read => {
  const store = useContext(Store);
  return useSyncExternalStore(store.subscribe, () => read(store), () => read(store));
};

function TextForm({ label, start = '', send, onSend, onCancel }) {
  const [text, setText] = useState(start);
  const id = useId();
  return (
    <form onSubmit={e => { e.preventDefault(); if (text.trim()) onSend(text.trim()); }}>
      <label htmlFor={id}>{label}</label>
      <textarea id={id} value={text} autoFocus={Boolean(onCancel)} onChange={e => setText(e.target.value)} />
      <button>{send}</button>
      {onCancel && <button type="button" onClick={onCancel}>Never mind</button>}
    </form>
  );
}

const Comment = memo(function Comment({ id, depth }) {
  const store = useContext(Store);
  const c = useStore(s => s.get(id));
  const replies = useStore(s => s.repliesOf(id));
  const [form, setForm] = useState(null);                 // null, 'reply', 'edit'
  const [open, setOpen] = useState(true);
  const row = useRef(null);
  const name = c.gone ? 'removed comment' : c.by;

  function close(after) { setForm(null); after?.(); row.current.focus(); }
  function remove() {
    const above = [];                                     // the comments around it, and the whole section
    for (let li = row.current.closest('li'); li; li = li.parentElement.closest('li')) above.push(li.querySelector('article'));
    above.push(row.current.closest('section'));
    flushSync(() => store.remove(id));
    above.find(el => el.isConnected).focus();
  }

  return (
    <li>
      <article ref={row} tabIndex={-1} aria-label={\`Comment, \${name}\`} aria-busy={c.state === 'sending'}>
        {c.gone ? <p><em>This comment was removed.</em></p> : <><p><b>{c.by}</b>{c.edited && ' (edited)'}</p><p>{c.text}</p></>}
        {c.state === 'sending' && <p>Sending…</p>}
        {c.state === 'failed' && <p role="alert">Not sent. <button type="button" onClick={() => { row.current.focus(); store.again(id); }}>Try again</button></p>}

        {form === 'edit'
          ? <TextForm label="Your comment" start={c.text} send="Save" onSend={t => close(() => store.edit(id, t))} onCancel={() => close()} />
          : !c.gone && (
            <div>
              <button type="button" aria-label={\`Reply to \${name}\`} onClick={() => setForm('reply')}>Reply</button>
              {c.by === store.me && <button type="button" onClick={() => setForm('edit')}>Edit</button>}
              {c.by === store.me && <button type="button" onClick={remove}>Remove</button>}
            </div>
          )}
        {form === 'reply' && <TextForm label={\`Your reply to \${name}\`} send="Send" onCancel={() => close()}
          onSend={t => { setOpen(true); close(() => store.reply(id, t)); }} />}
        {replies.length > 0 && (
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Hide replies' : \`Show replies (\${store.count(id)})\`}
          </button>
        )}
      </article>
      {replies.length > 0 && (
        <ul hidden={!open} className={depth < 4 ? 'inset' : ''}>
          {replies.map(r => <Comment key={r} id={r} depth={depth + 1} />)}
        </ul>
      )}
    </li>
  );
});

function Top({ title }) {
  const store = useContext(Store);
  const top = useStore(s => s.repliesOf('root'));
  const [round, setRound] = useState(0);
  return (
    <section aria-label={title} tabIndex={-1}>
      <TextForm key={round} label="Write a comment" send="Send" onSend={t => { store.reply(null, t); setRound(round + 1); }} />
      <ul>{top.map(id => <Comment key={id} id={id} depth={0} />)}</ul>
    </section>
  );
}

export const Comments = ({ store, title }) => <Store.Provider value={store}><Top title={title} /></Store.Provider>;`,
        notes: [
          '`memo` has only two things to compare, the id and the depth. Both never change for a row. So a row is drawn again only when its own entry or its own list of replies changes.',
          'The name of the form is "Your reply to Dov", the button is "Reply to Dov". With the same name, somebody using voice control would not know which one is meant.'
        ] },
      { label: 'Comments.test.jsx: six tests', lang: 'jsx',
        code: `import { render, screen, cleanup, act, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { createComments } from './store';
import { Comments } from './Comments';

afterEach(cleanup);

const bench = [
  { id: 1, parent: null, by: 'Dov', at: 1, text: 'The bench should stand at the pond.' },
  { id: 2, parent: 1, by: 'Hettie', at: 2, text: 'There are too many ducks.' },
  { id: 3, parent: 2, by: 'Dov', at: 3, text: 'That is the point.' },
  { id: 4, parent: null, by: 'Hettie', at: 4, text: 'Or under the lime tree.' }
];
const make = (list = bench, send = vi.fn(async ({ text }) => ({ id: \`s-\${text}\` }))) => ({ send, store: createComments(list, { send, me: 'Hettie' }) });
const rest = (ms = 5) => act(() => new Promise(r => setTimeout(r, ms)));
const show = store => render(<Comments store={store} title="Where should the bench stand?" />);
const comment = text => screen.getByText(text).closest('article');
const press = (user, text, name) => user.click(within(comment(text)).getByRole('button', { name }));

test('a flat list becomes a tree, and a missing parent does not hide anybody', () => {
  const { store } = make([...bench, { id: 9, parent: 777, by: 'Dov', at: 9, text: 'Lost' }]);
  expect(store.repliesOf('root')).toEqual([1, 4, 9]);
  expect(store.count(1)).toBe(2);
});

test('a text that is being written survives everything around it', async () => {
  const user = userEvent.setup();
  const { store } = make();
  show(store);
  await press(user, 'That is the point.', 'Reply to Dov');
  const field = screen.getByLabelText('Your reply to Dov');
  await user.type(field, 'And the noise');
  act(() => { store.reply(null, 'Somebody else writes'); store.edit(2, 'There are far too many ducks.'); });
  await rest();
  expect(screen.getByLabelText('Your reply to Dov')).toBe(field);        // the same element
  expect(field.value).toBe('And the noise');
  expect(document.activeElement).toBe(field);
});

test('sent, answered by the server, and still the same row', async () => {
  const user = userEvent.setup();
  const { store, send } = make();
  show(store);
  await press(user, 'That is the point.', 'Reply to Dov');
  await user.keyboard('Quack');
  await press(user, 'That is the point.', 'Send');
  const row = comment('Quack');
  await rest();
  expect(comment('Quack')).toBe(row);
  expect(send.mock.calls[0][0]).toEqual({ parent: 3, text: 'Quack', key: expect.any(String) });
  expect(document.activeElement).toBe(comment('That is the point.'));
});

test('not sent: the text is still there and can be sent again', async () => {
  const user = userEvent.setup();
  let broken = true;
  const send = vi.fn(async () => { if (broken) throw new Error('503'); return { id: 77 }; });
  const { store } = make(bench, send);
  show(store);
  await act(async () => { store.reply(4, 'Shade is good'); });
  await rest();
  expect(within(comment('Shade is good')).getByRole('alert').textContent).toBe('Not sent. Try again');
  broken = false;
  await press(user, 'Shade is good', 'Try again');
  await rest();
  expect(within(comment('Shade is good')).queryByRole('alert')).toBeNull();
  expect(document.activeElement).toBe(comment('Shade is good'));
  expect(send.mock.calls[0][0].key).toBe(send.mock.calls[1][0].key);   // the server can recognise it
});

test('removed with replies: the place stays. The last reply goes: the empty place goes, too', () => {
  const { store } = make();
  store.remove(2);
  expect(store.get(2).gone).toBe(true);
  expect(store.get(2).text).toBe('');
  expect(store.repliesOf(1)).toEqual([2]);
  store.remove(3);
  expect(store.get(2)).toBe(undefined);
  expect(store.repliesOf(1)).toEqual([]);
  expect(store.get(1).text).toBe('The bench should stand at the pond.');
});

test('hiding keeps count, and removing does not lose the focus', async () => {
  const user = userEvent.setup();
  const { store } = make();
  show(store);
  await press(user, 'The bench should stand at the pond.', 'Hide replies');
  expect(within(comment('The bench should stand at the pond.')).getByRole('button', { name: 'Show replies (2)' }).getAttribute('aria-expanded')).toBe('false');
  await press(user, 'Or under the lime tree.', 'Remove');
  expect(screen.queryByText('Or under the lime tree.')).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Where should the bench stand?' }));

  await press(user, 'The bench should stand at the pond.', 'Show replies (2)');
  act(() => store.remove(1));                                       // Dov removes the first one, 2 and 3 stay
  act(() => store.remove(3));
  await press(user, 'There are too many ducks.', 'Remove');         // the last one, and the empty place above it
  expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Where should the bench stand?' }));
});`,
        notes: [
          '`toBe(field)` compares the element itself. If React had created it anew with the same text, this test would fail, and rightly so.',
          'Taken out on purpose, one after the other: the special case for orphans, the focus after removing, the loop for empty places, the state `failed`, a steady `key`. A test failed each time. Vitest and Testing Library were replaced by a small stand-in.'
        ] },
      { label: 'four mistakes from real solutions', lang: 'jsx',
        code: `// 1. a component inside a component
function Comments({ list }) {
  const [byId, setById] = useState(list);
  function Comment({ id }) { /* uses byId directly */ }
  return byId.map(c => <Comment key={c.id} id={c.id} />);
}
//    before:  field 'hello', focus inside
//    after a comment by somebody else:  field '', focus on body

// 2. the id of the server replaces our own
setById(m => { const { [tempId]: _, ...rest } = m; return { ...rest, [saved.id]: saved }; });
//    the key changes, the row is created anew, an open reply form in it is gone

// 3. a failed reply is taken back
catch { setById(m => without(m, tempId)); }
//    three paragraphs are gone, and the field was emptied already

// 4. counting with recursion
const count = id => kids(id).reduce((n, k) => n + 1 + count(k), 0);
//    20,000 comments below each other: Maximum call stack size exceeded`,
        notes: [
          'Number 1 only becomes visible when something changes while one is typing. When trying it out alone, one never notices it.'
        ] }
    ],
    demos: [
      {
        title: 'Where should the bench stand?',
        intro: 'You are Hettie. Reply, remove, hide. With the first box, the server fails. The button lets a stranger write something while you are typing.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="nc-fail"> the server does not answer</label><button type="button" class="nc-other">Somebody else writes</button><button type="button" class="nc-again">Start again</button></div>
          <div class="demo-stage"><ul class="nc-top"></ul></div><p class="demo-readout nc-read" aria-live="polite"></p>`,
        css: '.nc-top,.nc-top ul{list-style:none;margin:0;padding:0}.nc-top ul.nc-in{padding-left:18px;border-left:2px solid var(--line);margin-left:4px}.nc-art{padding:8px 10px;margin:6px 0;border:1px solid var(--line);border-radius:10px}.nc-art:focus{outline:3px solid #7cc4ff}.nc-art p{margin:0 0 6px}.nc-art textarea{display:block;width:100%;box-sizing:border-box;margin:4px 0 6px;font:inherit}.nc-wait{opacity:.7}.nc-bad{color:#ff9d9d}:root[data-theme="light"] .nc-art:focus{outline-color:#1d4ed8}:root[data-theme="light"] .nc-bad{color:#a11d1d}',
        js(root, G) {
          const $ = s => root.querySelector(s), say = t => G.put($('.nc-read'), t); let byId, kids, next, rows, run = 0;
          const list = id => kids.get(id) || [];
          function row(id, depth) {
            const c = byId.get(id), head = G.el('p', {}), text = G.el('p', {}), state = G.el('p', { class: 'nc-state' }), bar = G.el('div', {}), art = G.el('article', { class: 'nc-art', tabindex: '-1' }, head, text, state, bar), ul = G.el('ul', { class: depth < 4 ? 'nc-in' : '' }), li = G.el('li', {}, art, ul); let form = null, open = true;
            const button = (t, f, name) => { const b = G.el('button', { type: 'button' }, t); if (name) b.setAttribute('aria-label', name); b.addEventListener('click', f); return b; };
            const reply = button('Reply', () => { if (form) { form.querySelector('textarea').focus(); return; } const area = G.el('textarea', { rows: '2', 'aria-label': 'Your reply to ' + c.by }); const shut = () => { form.remove(); form = null; art.focus(); }; form = G.el('div', {}, area, button('Send', () => { if (!area.value.trim()) return; const t = area.value.trim(); shut(); show(true); add(id, 'Hettie', t, depth + 1); }), ' ', button('Never mind', shut)); art.append(form); area.focus(); }, 'Reply to ' + c.by), del = button('Remove', () => remove(id)), hide = button('', () => { show(!open); });
            const show = v => { open = v; ul.hidden = !open; paint(); };
            function paint() { G.put(head, c.gone ? '' : G.el('strong', {}, c.by)); G.put(text, c.gone ? 'This comment was removed.' : c.text); G.put(state, c.state === 'sending' ? 'Sending...' : c.state === 'failed' ? [G.el('span', { class: 'nc-bad' }, 'Not sent. '), button('Try again', () => { art.focus(); deliver(id); })] : ''); art.className = 'nc-art' + (c.state === 'sending' ? ' nc-wait' : ''); art.setAttribute('aria-label', 'Comment, ' + (c.gone ? 'removed' : c.by)); const n = count(id); G.put(hide, open ? 'Hide replies' : `Show replies (${n})`); hide.setAttribute('aria-expanded', String(open)); G.put(bar, [c.gone ? '' : reply, ' ', !c.gone && c.by === 'Hettie' ? del : '', ' ', n ? hide : '']); }
            rows.set(id, { li, ul, art, paint, depth }); return li;
          }
          function count(id) { let n = 0; const open = [...list(id)]; while (open.length) { n++; open.push(...list(open.pop())); } return n; }
          function add(parent, by, text, depth, ready) { const id = next++; byId.set(id, { id, parent, by, text, state: ready ? 'saved' : 'sending' }); kids.set(parent, [...list(parent), id]); (parent ? rows.get(parent).ul : $('.nc-top')).append(row(id, depth)); rows.get(id).paint(); for (let p = parent; p; p = byId.get(p).parent) rows.get(p).paint(); if (!ready) deliver(id); return id; }
          function deliver(id) { const c = byId.get(id), mine = run; c.state = 'sending'; rows.get(id).paint(); say('Sending...'); setTimeout(() => { if (mine !== run || !byId.has(id)) return; c.state = $('.nc-fail').checked ? 'failed' : 'saved'; rows.get(id).paint(); say(c.state === 'failed' ? 'Not sent. The text is still there.' : 'Saved. It is the same row as before.'); }, 700); }
          function remove(id) {
            const above = []; for (let p = byId.get(id).parent; p; p = byId.get(p).parent) above.push(p);
            if (list(id).length) { Object.assign(byId.get(id), { gone: true, text: '' }); rows.get(id).paint(); rows.get(id).art.focus(); say('It has replies, so the place stays.'); return; }
            let n = 0; for (let at = id; at;) { const p = byId.get(at).parent, li = rows.get(at).li; kids.set(p, list(p).filter(k => k !== at)); byId.delete(at); rows.delete(at); li.remove(); n++; at = p && byId.get(p).gone && !list(p).length ? p : null; }
            for (const p of above) if (rows.has(p)) rows.get(p).paint(); const to = above.find(p => rows.has(p)); (to ? rows.get(to).art : $('.nc-again')).focus(); say(n > 1 ? `Removed, and with it ${n - 1} empty ${n === 2 ? 'place' : 'places'} above.` : 'Removed.');
          }
          function start() { run++; byId = new Map(); kids = new Map(); rows = new Map(); next = 1; G.put($('.nc-top'), ''); const a = add(null, 'Dov', 'The bench should stand at the pond.', 0, true), b = add(a, 'Hettie', 'There are too many ducks.', 1, true); add(b, 'Dov', 'That is the point.', 2, true); add(null, 'Hettie', 'Or under the lime tree.', 0, true); say('Four comments.'); }
          $('.nc-other').addEventListener('click', () => { add(null, 'A stranger', 'Why not two benches?', 0, true); say('A new comment stands at the end. Is your text still there?'); }); $('.nc-again').addEventListener('click', start); start();
        },
        read: 'Begin a reply, then press "Somebody else writes". Remove your comment about the ducks: the place stays. Then answer and remove in different orders.'
      },
      {
        title: 'The field that forgets',
        intro: 'Type something in the field. Then let a stranger write a comment. Choose where the component is defined.',
        markup: `<div class="demo-controls"><label>Component <select class="ff-how"><option value="inside">defined inside the other one</option><option value="top">defined at the top of the file</option></select></label><button type="button" class="ff-new">A stranger writes</button></div>
          <div class="demo-stage"><div class="ff-place"></div><p>Comments: <strong class="ff-n"></strong>, times the field was created: <strong class="ff-made"></strong></p></div><p class="demo-readout ff-read" aria-live="polite"></p>`,
        css: '.ff-place textarea{display:block;width:100%;box-sizing:border-box;font:inherit;margin-top:4px}',
        js(root, G) {
          const $ = s => root.querySelector(s); let n = 4, made = 0;
          const create = () => { made++; return G.el('label', {}, 'Your reply', G.el('textarea', { rows: '2' })); };
          const paint = () => { G.put($('.ff-n'), String(n)); G.put($('.ff-made'), String(made)); };
          $('.ff-new').addEventListener('click', () => {
            const old = $('.ff-place textarea').value; n++;
            if ($('.ff-how').value === 'inside') G.put($('.ff-place'), create()); paint(); const now = $('.ff-place textarea').value;
            G.put($('.ff-read'), !old ? 'Type something first.' : now === old ? 'The text is still there. The field was not touched.' : `The text is gone: "${old.slice(0, 40)}". The field was created anew.`);
          });
          $('.ff-how').addEventListener('change', () => G.put($('.ff-read'), 'Type something and let the stranger write.')); G.put($('.ff-place'), create()); paint(); G.put($('.ff-read'), 'Type something in the field.');
        },
        read: 'This is a model of what React does. The number at the bottom shows it: one field, or a new one for each change.'
      }
    ],
    mistakes: [
      { wrong: 'Replies as a list inside each comment.', right: 'Each change copies the whole path. Store flat, with the parent.' },
      { wrong: '`function Comment` inside `function Comments`.', right: 'It is a new component each time. All fields are created anew. Put it at the top of the file.' },
      { wrong: 'The number of the server replaces our id.', right: 'Then the `key` changes, and the row is created anew. Keep both.' },
      { wrong: 'A failed reply is taken away again.', right: 'The text is lost. Leave it, with "Not sent" and a button.' },
      { wrong: 'Removing a comment removes everything below it.', right: 'These are texts of other people. Leave an empty place.' },
      { wrong: 'The placeholder stays for ever.', right: 'If its last reply goes, it goes as well.' },
      { wrong: '`prompt()` for editing.', right: 'It blocks the page, is one line high and cannot be styled. Open a field in its place.' }
    ],
    say: [
      'I store the comments flat: a map from id to comment, and for each parent the list of its replies. Then a change deep in the tree touches one entry. For drawing, the component Comment reads its entry and draws a Comment for each reply.',
      'It is important that this component stands at the top of the file. If it is defined inside another one, React creates everything anew with each change, and a half-written text is gone. Drafts live in the form itself, in a state of its own.',
      'A new reply appears at once with an id from us. When the server answers, I keep our id as the key and store the number of the server next to it. If sending fails, the text stays, with a button to try again. Our id goes along, so that the server recognises a second attempt.',
      'If a comment with replies is removed, its text goes and its place stays. If the last reply below it goes, the place goes too. After each action I put the focus somewhere useful: on the comment, or on the next one above. And the indent ends after four levels.'
    ],
    follow: [
      ['How do you handle editing at the same time in two tabs?', 'The server stores a version for each comment. When saving, I send the version I had. If it is no longer the newest, the server refuses with 409. Then I show both texts and let the person decide. For comments, mostly only the author edits, so this is rare. It is more important that a comment that was removed in the meantime is reported kindly.'],
      ['How would you sort by "best first"?', 'Only within the replies of one parent, never across the tree. The server delivers a value for each comment, and the list of replies is sorted by it. I would not sort again while somebody is reading. My own new reply goes to the top for me, whatever its value is, so that I can see that it has arrived.'],
      ['Is this a tree for screen readers, `role="tree"`?', 'No. That role is for things like a list of folders, where one selects an entry with the arrow keys. In it, buttons and fields would no longer be reachable in the usual way. Nested lists with articles are right: a screen reader says how many entries there are and on which level one is.'],
      ['How do you link to a single comment?', 'Each gets an `id` in the document, `#comment-42`. If it lies in a hidden branch or was not loaded, the page has to load the path to it first, open it, scroll there and set the focus. So the server needs a request "this comment with everything above it". It is more work than it looks, and it is wanted in every product sooner or later.'],
      ['What about thousands of comments?', 'Load parts, as described above. In the page, `content-visibility: auto` on the top-level comments helps, because hidden branches then cost no layout. A virtual list is hard here: the heights differ, and open drafts would have to survive being thrown out. I would try everything else first.']
    ],
    quiz: [
      ['What does an entry in the flat map know?', 'Its id, its parent, the text and the author. Not its replies.'],
      ['Why is the text in the field lost if `Comment` is defined inside `Comments`?', 'Each drawing creates a new function. For React it is another component, so it creates everything anew.'],
      ['Which `key` does a reply have after the server has answered?', 'The same as before: our own id.'],
      ['A comment with two replies is removed. What is left?', 'A placeholder without text and name, with both replies.'],
      ['When does a placeholder disappear?', 'When its last reply is removed.'],
      ['Why is our id sent to the server?', 'So that it recognises a second attempt and does not save the reply twice.'],
      ['Where does the focus go after removing?', 'To the next comment above that still exists, or to the section.']
    ],
    takeaways: [
      'Store flat, draw as a tree.',
      'The recursive component stands at the top of the file.',
      'Drafts belong to the form, and rows keep their key.',
      'Show at once, keep the text if it fails.',
      'Removed with replies: the place stays, until it is empty.',
      'After each action, the focus has a place.',
      'Each row reads only its own entry.',
      'Ask whether two levels are enough.'
    ],
    related: ['choosing-state-management', 'virtual-dom-reconciliation-keys', 'nested-checkbox-tree', 'optimistic-add-to-cart-server-actions', 'infinite-scroll-feed'],
    staff: [
      'Load the first replies and the number of the rest.',
      'Freeze the order while somebody is reading.',
      'Rights, length and depth are checked by the server.',
      'Never put comments into the page as HTML.'
    ],
    sources: [
      ['React: Choosing the State Structure', 'https://react.dev/learn/choosing-the-state-structure'],
      ['React: Preserving and Resetting State', 'https://react.dev/learn/preserving-and-resetting-state'],
      ['React: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['React: flushSync', 'https://react.dev/reference/react-dom/flushSync'],
      ['MDN: article', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/article'],
      ['MDN: aria-expanded', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded'],
      ['OWASP: Cross Site Scripting Prevention', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html']
    ],
    portal: {
      good: [
        'Flat `Map` id to comment with `parent`, plus parent to reply ids. `Comment` calls itself and is defined at module level: a component defined inside another one remounts on every change and wipes drafts and focus.',
        'Optimistic reply with your own id that stays the `key`; store the server id beside it, keep failed text with "Try again". Removing with replies leaves a placeholder, which goes when its last reply goes. Always give focus a place.'
      ],
      code: { lang: 'jsx', tags: ['react', 'recursion', 'normalized state', 'machine coding'], src: "const Comment = memo(function Comment({ id, depth }) {   // top of the file!\n  const c = useStore(s => s.get(id));\n  const replies = useStore(s => s.repliesOf(id));\n  return (\n    <li>\n      <article tabIndex={-1}>{c.gone ? 'This comment was removed.' : c.text}</article>\n      <ul className={depth < 4 ? 'inset' : ''}>\n        {replies.map(r => <Comment key={r} id={r} depth={depth + 1} />)}\n      </ul>\n    </li>\n  );\n});" }
    }
  });
})();
