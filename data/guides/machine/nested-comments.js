(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('nested-comments', {
    schema: 3,
    id: 'nested-comments',
    track: 'machine',
    order: 28,
    level: 'Hard',
    title: 'Multi-level Nested Comments (reply, edit, delete, collapse)',
    concepts: ['react', 'recursion', 'normalized state', 'trees', 'accessibility', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '60 min', needs: ['Reply, edit, delete and collapse', 'Flat storage for a deep tree', 'Deleted parents keep their replies', 'Focus and drafts are not lost'], hints: ['Store the comments flat: a map from id to comment, and each comment knows the id of its parent.', 'Define the `Comment` component at the top level of the file. Inside another component it would be a new type in every render, and React would unmount it.', 'If a deleted comment has replies, keep a placeholder in its place.'] },
    goal: 'After this guide you can build comments with replies to replies, in which no half-written text is lost and no hole appears when something is deleted.',
    ask: ['How deep may replies be nested?', 'What happens to the replies if a comment is deleted?', 'Does a reply appear at once, or only after the answer of the server?', 'How many comments are there?'],
    plain: 'Under an article there are comments, below them replies, and replies to these. Drawing that is quickly done with a component that calls itself. But then you change a comment five levels down, and have to copy half the tree. You type a reply, someone else sends one, and your text is **gone**. What went wrong?',
    start: {
      know: 'You know components, `key`, and that a tree consists of nodes with children.',
      need: 'The data should lie **flat**, in one table: each comment knows its parent. The **picture** is nested, the data are not. And each reply form keeps its own text, so that nothing around it can destroy it.'
    },
    words: [
      ['Tree', 'Things that have children, which have children in turn.'], ['Flat map', 'All entries side by side, found by their id.'], ['Parent', 'The comment that is being replied to.'], ['Recursion', 'A component that draws itself inside itself.'], ['Draft', 'A text that has not been sent yet.'], ['Remount', 'React throws a component away and creates it again.'], ['Optimistic', 'Show it before the server has answered.'], ['Placeholder', '"This comment was deleted."'], ['Idempotent', 'Sending it twice has the same effect as once.'],
      ['Mention', 'A name with @ that refers to a person.'],
      ['Token', 'One piece of a text with a kind, for example "bold" or "mention".']
    ],
    big: [
      { figure: 'flat' },
      { ordered: ['Store it flat.', 'A component that calls itself.', 'Protect the drafts.', 'Show it at once.', 'Delete without holes.', 'Focus, collapse and depth.'] }
    ],
    lesson: [
      {
        title: 'Store it flat',
        body: [
          { word: ['Tree', 'The obvious shape: each comment has a list `replies` in it. Drawing is easy with this, **changing** is not: for one letter on level 5 all levels above must be copied.'] },
          { word: ['Flat map', 'So keep all comments side by side, and next to them a second table: which replies belong to whom?'] },
          { word: ['Parent', 'Each one only remembers whom it answers:'] },
          { play: { id: 'flat', title: 'Try it: from the list to both tables', js: "const fromServer = [\n  { id: 'a', parent: null, text: 'Good article' },\n  { id: 'b', parent: 'a', text: 'I think so too' },\n  { id: 'c', parent: 'b', text: 'Me too' },\n  { id: 'd', parent: null, text: 'Too long' },\n];\nconst comments = new Map(fromServer.map(c => [c.id, c]));\nconst replies = Map.groupBy(fromServer, c => c.parent);          // parent -> list\n\nconst print = (parent, depth) => (replies.get(parent) ?? []).forEach(c => {\n  console.log('  '.repeat(depth) + comments.get(c.id).text);\n  print(c.id, depth + 1);\n});\ncomments.set('c', { ...comments.get('c'), text: 'Me too!' });    // one entry, no matter how deep\nprint(null, 0);", task: 'Add a reply to "c". How many lines do you need?' } },
          { think: { q: 'Why does the server also like to send a flat list?', a: 'In a database the comments lie flat anyway, with a column `parent_id`. And one can send them in pages.' } }
        ]
      },
      {
        title: 'Follow one change',
        body: [
          'Why is it so important that the data is flat? Compare one change of the text of comment `x`, which is five levels deep:',
          { table: { title: 'Change one text five levels deep', head: ['', 'Stored as a tree', 'Stored flat'], rows: [
            ['finding it', 'search through all branches', "`comments.get('x')`, one step"],
            ['changing it', 'copy it and **all five parents**, because nothing may be changed in place', 'copy one entry'],
            ['what is drawn again', 'everything on the way down, if one is not careful', 'only this comment']
          ] } },
          { play: { id: 'depth', title: 'Try it: the change in the tree', task: 'How many lines would the flat version need? Write it.', js: "const tree = { id: 'a', replies: [{ id: 'b', replies: [{ id: 'c', replies: [{ id: 'x', text: 'old', replies: [] }] }] }] };\nlet copied = 0;\nfunction setText(node, id, text) {\n  if (node.id === id) { copied++; return { ...node, text }; }\n  const replies = node.replies.map(r => setText(r, id, text));\n  if (replies.every((r, i) => r === node.replies[i])) return node;      // nothing changed below: the same object\n  copied++;\n  return { ...node, replies };                                          // the parent must become new as well\n}\nconst next = setText(tree, 'x', 'new');\nconsole.log('copied objects:', copied);\nconsole.log('the old one is unharmed:', JSON.stringify(tree).includes('old'));\nconsole.log('the new text:', JSON.stringify(next).match(/\"text\":\"(\\w+)\"/)[1]);" } },
          'The tree still exists, but only **on the page**. In the memory there are two tables: the comments by their id, and for each id the list of its replies. The component puts them together while drawing.',
          'Databases do it in the same way. Each row has an `id` and a `parent_id`. So what the server sends already fits.',
          { think: { q: 'What do you need if someone opens a link to comment `x`?', a: 'All its parents. In the flat table one goes upwards: `x`, its parent, the parent of that, until there is none.' } }
        ]
      },
      {
        title: 'It calls itself',
        body: [
          { word: ['Recursion', 'A comment draws itself, and below it a `<Comment>` for each reply. That is all:'] },
          { lines: { title: 'Comment.jsx, first version', lang: 'jsx', rows: [
            ['function Comment({ id }) {', 'It must be at the top level of the file. Defined inside another component, it would be a new type at each render.'],
            ['  const comment = useComment(id);', 'Fetch only this one comment from the store.'],
            ['  const replies = useReplies(id);', 'And the ids of its replies.'],
            ['  return (', ''],
            ['    <li>', 'One list item per comment.'],
            ['      <article>{comment.text}</article>', 'The text of the comment.'],
            ['      {replies.length > 0 && <ul>{replies.map(r => <Comment key={r} id={r} />)}</ul>}', 'If there are replies, draw a list inside, with one `Comment` for each id. The component uses itself.'],
            ['    </li>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          'It ends by itself: a comment without replies draws no further one.',
          'And now the most expensive mistake: if you write `function Comment` **inside** another component, a new function arises with each drawing. For React this is another component.',
          { word: ['Remount', 'So it throws everything away and creates it from scratch: all input fields, texts, the focus.'] },
          { play: { id: 'inside', title: 'Try it: is it the same component?', js: "let last;\nfunction Outside() {}\nfunction render(which) {\n  function Inside() {}                    // new with each call\n  const type = which === 'inside' ? Inside : Outside;\n  const same = type === last; last = type;\n  return same ? 'keep, the text stays' : 'create again, the text is gone';\n}\nfor (const which of ['outside', 'inside']) {\n  last = undefined; render(which);\n  console.log('defined ' + which + ':', render(which));\n}", task: 'Think of other places where people define a component inside: tables, tabs, lists.' } },
          { think: { q: 'Why do you not notice this at once?', a: 'Everything looks right. Only while typing, when something else changes, does the text disappear.' } }
        ]
      },
      {
        title: 'Protect the drafts',
        body: [
          { word: ['Draft', 'What someone is typing right now. It belongs in the small form itself, not in a common state:'] },
          { lines: { title: 'ReplyForm.jsx', lang: 'jsx', rows: [
            ['function ReplyForm({ onSend, onCancel }) {', 'A form of its own, with one function for sending and one for cancelling.'],
            ['  const [text, setText] = useState(\'\');', 'The draft lives here and not in the big list.'],
            ['  return (', ''],
            ['    <form onSubmit={e => { e.preventDefault(); if (text.trim()) onSend(text.trim()); }}>', '`preventDefault` stops the browser from loading the page again. An empty reply is not sent.'],
            ['      <label>Your reply <textarea autoFocus value={text} onChange={e => setText(e.target.value)} /></label>', '`autoFocus` puts the cursor into the field as soon as the form appears.'],
            ['      <button>Send</button> <button type="button" onClick={onCancel}>Cancel</button>', '`type="button"` is important. Without it, "Cancel" would also send the form.'],
            ['    </form>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          'This has two advantages: each key press draws only this form again and not the whole tree. And two replies can be begun at the same time.',
          { think: { q: 'Someone writes a long reply and presses "Collapse" further up by mistake. What happens to the text?', a: 'The form is removed, the text is gone. Either warn, or hide with `hidden` instead of removing, or keep the draft in the store.' } }
        ]
      },
      {
        title: 'Show it at once',
        body: [
          { word: ['Optimistic', 'After "Send" the reply should be there immediately, pale, with "Sending …". For this it needs an id, before the server has given one. So make **your own**:'] },
          { stepper: 'send' },
          { play: { id: 'ids', title: 'Try it: which id is the key?', js: "const comments = new Map();\nconst add = (id, text) => comments.set(id, { id, text, state: 'sending' });\nconst saved = (id, serverId) => comments.set(id, { ...comments.get(id), state: 'saved', serverId });\nconst failed = id => comments.set(id, { ...comments.get(id), state: 'failed' });\n\nadd('local-1', 'Thanks!');\nadd('local-2', 'Why?');\nsaved('local-1', 501);\nfailed('local-2');\nfor (const c of comments.values()) console.log('key', c.id, '|', c.text, '|', c.state, c.serverId ?? '');", task: 'Replace the id by 501 instead. What would React do with the row if its `key` changes?' } },
          'If sending fails, the text **stays**, with "Not sent" and a button "Try again".',
          { word: ['Idempotent', 'Send your own id along. If the first attempt arrived after all, the server recognises it and does not save it twice.'] },
          { think: { q: 'Why not simply remove the failed reply again?', a: 'Someone has written three paragraphs. A program must never throw away the text of a person.' } }
        ]
      },
      {
        title: 'Delete without holes',
        body: [
          'A comment with replies is deleted. If you delete everything below it, texts of **other** people disappear. If you only delete the one, the replies hang in the air.',
          { word: ['Placeholder', 'So: with replies the text goes, the place stays. "This comment was deleted." Without replies it disappears altogether.'] },
          'And if the last reply below a placeholder goes, the placeholder goes as well, and perhaps the one above it:',
          { play: { id: 'remove', title: 'Try it: tidy up upwards', js: "const comments = new Map([['a', { parent: null, text: 'A' }], ['b', { parent: 'a', text: 'B' }], ['c', { parent: 'b', text: 'C' }]]);\nconst hasReplies = id => [...comments.values()].some(c => c.parent === id);\n\nfunction remove(id) {\n  if (hasReplies(id)) { comments.get(id).text = null; return; }     // the place stays\n  const { parent } = comments.get(id);\n  comments.delete(id);\n  if (parent !== null && comments.get(parent).text === null && !hasReplies(parent)) remove(parent);\n}\nconst show = () => [...comments].map(([id, c]) => id + ':' + (c.text ?? 'deleted')).join('  ') || '(empty)';\n\nremove('a'); console.log('a deleted:', show());\nremove('b'); console.log('b deleted:', show());\nremove('c'); console.log('c deleted:', show());", task: 'Why did `a` and `b` disappear in the last step as well?' } },
          { demo: 0 },
          { think: { q: 'Instead of asking each time "Really delete?", what is friendlier?', a: 'Delete at once and offer "Undo" for some seconds. That is quicker for everybody and protects better, because you see the result.' } }
        ]
      },
      {
        title: 'Focus, collapse, depth',
        body: [
          'After each action the focus needs a place, because the pressed button often disappears:',
          { table: { title: 'Where to?', head: ['After', 'Focus on'], rows: [
            ['sending a reply', 'the new reply'],
            ['cancelling', 'the button "Reply"'],
            ['deleting', 'the comment before it, or the parent']
          ] } },
          '**Collapse:** a button with `aria-expanded` that says how many are hidden: "Show 12 replies".',
          '**Depth:** each level is indented. On a phone nothing is left after six. So stop the indent after four levels, and write "in reply to Asha" instead. The data may be deeper.',
          { demo: 1 },
          { think: { q: 'Why `<ul>` in `<li>` and not only `padding-left`?', a: 'So the nesting is also in the HTML. A screen reader says "list with 3 entries, level 2".' } }
        ]
      },
      {
        title: 'Names with @ and bold text',
        body: [
          '"Can you write `@Asha` and **bold** words?" Now the text is more than text. The most important decision comes first: **what is stored?**',
          { table: { title: 'What do we store?', head: ['Way', 'Example', 'Judgement'], rows: [
            ['finished HTML', '`<b>great</b>`', 'dangerous. Someone could store a `<script>` in it.'],
            ['the typed text with signs', '`**great**, @[u7]`', '**good.** Short, readable, harmless.'],
            ['a tree of data', "`[{ kind: 'bold', … }]`", 'good for large editors']
          ] } },
          { word: ['Mention', 'Store the **id** of the person and not the name: `@[u7]`. People change their names, and two can have the same one.'] },
          'From the stored text you make pieces, and from the pieces you make elements. No HTML text comes into being on the way, so nothing can be smuggled in.',
          { word: ['Token', 'One piece with its kind: normal text, bold, or a mention.'] },
          { play: { id: 'tokens', title: 'Try it: from the text to the pieces', task: 'Add italics with `_word_`. Which part of the pattern do you need?', js: "function tokens(text) {\n  const pattern = /\\*\\*(.+?)\\*\\*|@\\[(\\w+)\\]/g;                 // **bold**  or  @[id]\n  const out = [];\n  let from = 0;\n  for (const hit of text.matchAll(pattern)) {\n    if (hit.index > from) out.push({ kind: 'text', value: text.slice(from, hit.index) });   // what stood before it\n    out.push(hit[1] ? { kind: 'bold', value: hit[1] } : { kind: 'mention', value: hit[2] });\n    from = hit.index + hit[0].length;\n  }\n  if (from < text.length) out.push({ kind: 'text', value: text.slice(from) });              // the rest\n  return out;\n}\nfor (const t of tokens('Thanks @[u7], that was **very** good <script>alert(1)</script>')) console.log(t.kind.padEnd(8), t.value);" } },
          'Look at the last piece: the `<script>` is ordinary text. React writes it on the page as letters, and nothing is run.',
          { lines: { title: 'drawing the pieces', lang: 'jsx', rows: [
            ['{tokens(comment.text).map((t, i) => {', 'Go through all pieces. Here the index as the key is fine, because pieces never move.'],
            ["  if (t.kind === 'bold') return <strong key={i}>{t.value}</strong>;", 'A real element for "important".'],
            ["  if (t.kind === 'mention') return <a key={i} href={`/people/${t.value}`}>@{people.get(t.value)?.name ?? 'unknown'}</a>;", 'The name of today. If the account is gone, "unknown".'],
            ['  return t.value;', 'Ordinary text.'],
            ['})}', 'The end.']
          ] } },
          '**The list of names while typing.** Someone types `@as`, and names appear. This is the autocomplete box again, with the same keys. New is only: when does it open, and what do you search for?',
          { play: { id: 'at', title: 'Try it: is a name being typed?', task: 'Try an email address: `asha@exa`. Should the list open?', js: "function mentionAt(text, cursor) {\n  const before = text.slice(0, cursor);\n  const hit = before.match(/(^|\\s)@(\\w*)$/);          // an @ at the beginning or after a space, and we are still in the word\n  return hit ? hit[2] : null;\n}\nconsole.log(mentionAt('Hello @as', 9));               // search for \"as\"\nconsole.log(mentionAt('Hello @as how', 13));          // the word is finished\nconsole.log(mentionAt('@', 1) === '');                // just typed: show the most frequent names\nconsole.log(mentionAt('mail asha@exa', 13));" } },
          'A textarea can only show plain text. So while writing one sees `@Asha`, and only when sending does it become `@[u7]`. Remember for this which name belongs to which id. If names should be coloured **while** writing, you need an editor such as Lexical or TipTap. Do not build that in an interview.',
          { callout: { kind: 'warn', title: 'The server decides', paras: ['It checks again who is mentioned, and sends the notices. Nobody may mention a person who is not allowed to see the discussion, otherwise the notice reveals its content.'] } },
          { think: { q: 'Why not store `@Asha` as text?', a: 'If Asha marries and changes the name, or if there are two Ashas, nobody knows any more who was meant. The id stays the same.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Thousands of comments', body: [
        'Load only the first level with the number of replies, and the replies when opening. The flat map fits this well: new entries are simply added.'
      ] },
      { title: 'Sorting by "best first"', body: [
        'Sort each level for itself. But not while someone is reading: new ratings must not move the texts. Sort when loading or on request.'
      ] },
      { title: 'A link to one comment', body: [
        '`#comment-b` needs the comment and all its parents. The server must be able to deliver "this one with everything above it", and collapsed branches must open.'
      ] },
      { title: 'Untrusted text', body: [
        'Comments come from strangers. Show them as text. React does this by itself, as long as you do not use `dangerouslySetInnerHTML`. Give links `rel="ugc nofollow"`.'
      ] }
    ],
    walk: [
      'The store with all rules, without React:',
      { code: { label: 'comment-store.js', lang: 'jsx', src: "export function createComments(initial, send) {\n  let comments = new Map(initial.map(c => [c.id, { state: 'saved', ...c }]));\n  let replies = new Map(), next = 1;\n  const listeners = new Set(), none = [];\n\n  function change(edit) {\n    comments = new Map(comments);\n    edit(comments);\n    const old = replies;\n    replies = new Map();\n    for (const c of comments.values()) replies.set(c.parent, [...(replies.get(c.parent) ?? []), c.id]);\n    for (const [parent, ids] of replies) {                            // equal content: keep the old list\n      const before = old.get(parent);\n      if (before?.length === ids.length && ids.every((id, i) => id === before[i])) replies.set(parent, before);\n    }\n    for (const tell of listeners) tell();\n  }\n  const patch = (id, values) => change(m => m.has(id) && m.set(id, { ...m.get(id), ...values }));\n\n  async function deliver(id) {\n    patch(id, { state: 'sending' });\n    try {\n      const { parent, text } = comments.get(id);\n      const serverId = await send({ key: id, parent, text });         // the key: safe to repeat\n      patch(id, { state: 'saved', serverId });\n    } catch {\n      patch(id, { state: 'failed' });\n    }\n  }\n  function removeFrom(m, id) {\n    const { parent } = m.get(id);\n    if ([...m.values()].some(c => c.parent === id)) { m.set(id, { ...m.get(id), text: null }); return; }\n    m.delete(id);\n    if (parent !== null && m.get(parent)?.text === null && ![...m.values()].some(c => c.parent === parent)) removeFrom(m, parent);\n  }\n\n  change(() => {});\n  return {\n    get: id => comments.get(id),\n    repliesOf: id => replies.get(id) ?? none,\n    reply(parent, text) { const id = 'local-' + next++; change(m => m.set(id, { id, parent, text })); deliver(id); return id; },\n    retry: deliver,\n    remove: id => change(m => removeFrom(m, id)),\n    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },\n  };\n}" } },
      'And the picture:',
      { code: { label: 'Comments.jsx', lang: 'jsx', src: "import { memo, useEffect, useRef, useState, useSyncExternalStore } from 'react';\n\nfunction ReplyForm({ onSend, onCancel }) {\n  const [text, setText] = useState('');\n  const field = useRef(null);\n  useEffect(() => field.current.focus(), []);\n  return (\n    <form onSubmit={e => { e.preventDefault(); if (text.trim()) onSend(text.trim()); }}>\n      <label>Your reply <textarea ref={field} value={text} onChange={e => setText(e.target.value)} /></label>\n      <button>Send</button> <button type=\"button\" onClick={onCancel}>Cancel</button>\n    </form>\n  );\n}\n\nconst focusOn = id => requestAnimationFrame(() => document.getElementById('comment-' + id)?.focus());\n\nconst Comment = memo(function Comment({ store, id, depth }) {\n  const c = useSyncExternalStore(store.subscribe, () => store.get(id));\n  const replies = useSyncExternalStore(store.subscribe, () => store.repliesOf(id));\n  const [answering, setAnswering] = useState(false);\n  const [closed, setClosed] = useState(false);\n  if (!c) return null;                                     // is just being removed\n\n  function remove() {\n    const row = store.repliesOf(c.parent), before = row[row.indexOf(id) - 1] ?? c.parent;\n    store.remove(id);\n    focusOn(store.get(id) ? id : before);\n  }\n  return (\n    <li>\n      <article id={'comment-' + id} tabIndex={-1} data-state={c.state}>\n        <p>{c.text ?? 'This comment was deleted.'}</p>\n        {c.state === 'sending' && <small>Sending …</small>}\n        {c.state === 'failed' && <p role=\"alert\">Not sent. <button onClick={() => store.retry(id)}>Try again</button></p>}\n        {c.text !== null && <button onClick={() => setAnswering(true)}>Reply</button>}\n        {c.text !== null && <button onClick={remove}>Delete</button>}\n        {replies.length > 0 && (\n          <button aria-expanded={!closed} onClick={() => setClosed(!closed)}>\n            {closed ? 'Show' : 'Hide'} {replies.length} {replies.length === 1 ? 'reply' : 'replies'}\n          </button>\n        )}\n      </article>\n      {answering && (\n        <ReplyForm\n          onSend={text => { setAnswering(false); setClosed(false); focusOn(store.reply(id, text)); }}\n          onCancel={() => { setAnswering(false); focusOn(id); }}\n        />\n      )}\n      {replies.length > 0 && !closed && (\n        <ul className={depth < 4 ? 'indent' : ''}>\n          {replies.map(r => <Comment key={r} store={store} id={r} depth={depth + 1} />)}\n        </ul>\n      )}\n    </li>\n  );\n});\n\nexport function Comments({ store }) {\n  const top = useSyncExternalStore(store.subscribe, () => store.repliesOf(null));\n  return <ul>{top.map(id => <Comment key={id} store={store} id={id} depth={1} />)}</ul>;\n}" } },
      { lines: { title: 'Three things to look at', lang: 'jsx', rows: [
        ['memo(function Comment …)', 'At the top level of the file, and it calls itself.'],
        ['store.get(id)', 'Each comment listens only to its own entry. A change draws only this one.'],
        ['keep the old list', '`repliesOf` must return the same list as long as nothing has changed, otherwise React draws endlessly.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Replies as a list in each comment.', right: 'Flat, with `parent`. One change, one entry.' },
      { wrong: '`function Comment` inside another component.', right: 'At the top level. Otherwise all texts are lost.' },
      { wrong: 'The id of the server replaces your own.', right: 'Keep both. The `key` must not change.' },
      { wrong: 'Removing a failed reply.', right: 'It stays, with "Try again".' },
      { wrong: 'Deleting everything below as well.', right: 'A placeholder, as long as there are replies.' },
      { wrong: 'Storing comments as HTML.', right: 'Store the typed text with signs, and build elements from pieces. Then nothing from other sites can run.' }
    ],
    say: [
      'I normalise the data: a map from id to comment, and for each parent the list of its replies. A change touches one entry, no matter how deep.',
      'For drawing, `Comment` calls itself. It is at the top level of the file, otherwise React would create everything again and half-written texts would be lost. Drafts live in the form.',
      'A new reply appears at once with an id of our own, which stays the key. If sending fails, the text stays, with "Try again".',
      'If a comment with replies is deleted, a placeholder remains, and it goes with its last reply. After each action I put the focus somewhere sensible.'
    ],
    follow: [
      ['How do you count all replies, not only the direct ones?', 'With a small recursive function over the second table, or the server delivers the number. With many comments I would store it.'],
      ['What about two tabs in which someone edits the same comment?', 'Send a version number along. If it is no longer the current one, the server refuses, and the person sees both versions.'],
      ['Is this a `role="tree"`?', 'No. That role is for things like a folder tree and demands arrow keys. Nested lists are right for comments.'],
      ['How would you show new comments live?', 'Not insert them at once, that would move the text. A button "2 new replies" at the right place.'],
      ['How do you store "@Asha"?', 'As the id of the person, `@[u7]`. The name is looked up when drawing. So a new name is shown everywhere at once.'],
      ['How do you show bold text without `dangerouslySetInnerHTML`?', 'I split the text into pieces with a kind, and each piece becomes an element. Untrusted HTML stays plain text.']
    ],
    quiz: [
      ['How are the comments stored?', 'Flat, each with the id of its parent.'],
      ['Why must `Comment` be at the top level?', 'Inside another one it is a new component with each drawing.'],
      ['Where does the draft live?', 'In the reply form itself.'],
      ['Which id is the `key` of a new reply?', 'Your own, permanently.'],
      ['What happens when deleting with replies?', 'The text goes, the place stays.'],
      ['When does the placeholder go?', 'With its last reply.'],
      ['Changing a text five levels deep in a tree: how many objects become new?', 'Six: the comment and its five parents. Stored flat it is only one.']
    ],
    takeaways: [
      'Data flat, picture nested.',
      'A component is at the top level.',
      'Never lose the text of a person.',
      'Your own id remains the key.',
      'Placeholder instead of a hole.'
    ],
    figures: [
      {
        id: 'flat', viewBox: '0 0 360 180', title: 'Picture nested, data flat',
        desc: 'Left the tree A, B, C, D. Right a table id and parent.',
        caption: 'If C changes, on the right it is one single row.',
        svg: `${T(80, 14, 'picture', 'd-dim d-small d-mid')}${B(8, 22, 120, 32, 'f-blue', 'A')}${B(30, 60, 120, 32, 'f-blue', 'B')}${B(52, 98, 120, 32, 'f-yellow', 'C')}${B(8, 136, 120, 32, 'f-blue', 'D')}${T(280, 14, 'data', 'd-dim d-small d-mid')}${[['A', 'none'], ['B', 'A'], ['C', 'B'], ['D', 'none']].map(([a, p], i) => B(210, 22 + i * 38, 60, 32, i === 2 ? 'f-yellow' : 'f-grey', a) + `<rect class="${i === 2 ? 'f-yellow' : 'f-grey'}" x="276" y="${22 + i * 38}" width="78" height="32" rx="8"/>` + T(315, 43 + i * 38, 'parent ' + p, 'd-dim d-small d-mid')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'send', viewBox: '0 0 360 140', title: 'A reply on its way',
        desc: 'local-1 sending; server answers 501; key remains local-1. Or failed: text stays.',
        svg: frames([['sending …', 'f-grey d-dash', 'key: local-1', 'At once in the list, with an id of our own.'], ['saved', 'f-green', 'key: local-1, server: 501', 'The answer is there. The number of the server is noted in addition, the key stays.'], ['not sent', 'f-red', 'key: local-1', 'Or it went wrong. The text stays, with a button. The second attempt has the same key.']].map(([s, c, k, t]) => [t, `${B(70, 20, 220, 60, c, 'Thanks!', s)}${T(180, 112, k, 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Delete in the thread',
        intro: 'Asha, Ravi and Meena write to each other. Delete in any order.',
        markup: `<div class="demo-stage"><ul class="nc-l"></ul></div><div class="demo-controls"><button type="button" class="nc-r">Begin again</button></div><p class="demo-readout nc-t" aria-live="polite"></p>`,
        css: `.nc-l,.nc-l ul{list-style:none;margin:0;padding-left:18px}.nc-l li>span{margin-right:8px}.nc-l .gone{color:var(--muted);font-style:italic}`,
        js(root, G) {
          const $ = s => root.querySelector(s); let m;
          const kids = id => [...m].filter(([, c]) => c.p === id).map(([k]) => k);
          function del(id) { const c = m.get(id); if (kids(id).length) { c.t = null; return 'The text is gone, the place stays: there are replies below it.'; } const p = c.p; m.delete(id); if (p !== null && m.get(p).t === null && !kids(p).length) { del(p); return 'Removed. The empty place above it went as well.'; } return 'Removed. Nobody had replied to it.'; }
          function list(p) { const ul = document.createElement('ul'); for (const id of kids(p)) { const c = m.get(id), li = document.createElement('li'), s = document.createElement('span'); s.textContent = c.t ?? 'This comment was deleted.'; if (c.t === null) s.className = 'gone'; li.append(s); if (c.t !== null) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Delete'; b.setAttribute('aria-label', 'Delete: ' + c.t); b.addEventListener('click', () => { const x = del(id); draw(x); }); li.append(b); } if (kids(id).length) li.append(list(id)); ul.append(li); } return ul; }
          function draw(t) { $('.nc-l').replaceChildren(...list(null).childNodes); G.put($('.nc-t'), m.size ? t : t + ' Now the thread is empty.'); }
          function reset() { m = new Map([['a', { p: null, t: 'Asha: Good article' }], ['b', { p: 'a', t: 'Ravi: I think so too' }], ['c', { p: 'b', t: 'Meena: Me too' }], ['d', { p: 'a', t: 'Tom: Too long' }]]); draw('Four comments.'); }
          $('.nc-r').addEventListener('click', reset); reset();
        },
        read: 'First Asha, then Ravi, then Tom, and Meena last. Watch the empty places.'
      },
      {
        title: 'Is the draft lost?',
        intro: 'Someone has typed half a reply. Then this happens.',
        markup: `<div class="demo-stage"><b class="dl-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Text stays</button><button type="button" data-a="1">Text is lost</button><button type="button" class="dl-n">Next</button></div><p class="demo-readout dl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['Another comment arrives further up. The key is the id.', 0, 'React recognises the form by its key and leaves it alone.'], ['The same, but the key is the position in the list', 1, 'All positions shift. The form belongs to another comment now.'], ['Comment is defined inside of Comments, and something changes', 1, 'A new component each time: everything is created again.'], ['The branch is collapsed with "closed ? null : …"', 1, 'What is not drawn has no state.'], ['The branch is collapsed with the attribute hidden', 0, 'It is still there, only invisible.']]; let at = 0;
          function draw() { G.put($('.dl-q'), Q[at][0]); G.put($('.dl-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.dl-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'It is lost. ' : 'It stays. ')) + w); });
          $('.dl-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'State lives as long as the component at this place with this key.'
      }
    ],
    prereqs: [['choosing-state-management', 'where state lives, and who is drawn again'], ['virtual-dom-reconciliation-keys', 'what a key does'], ['nested-checkbox-tree', 'another tree in React']],
    related: ['choosing-state-management', 'virtual-dom-reconciliation-keys', 'nested-checkbox-tree', 'optimistic-add-to-cart-server-actions', 'infinite-scroll-feed'],
    staff: [
      'Load the first replies and the number of the rest.',
      'Freeze the order while someone is reading.',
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
      good: ['Flat `Map` from id to comment with `parent`, and for each parent the list of its replies. `Comment` calls itself and is defined at the top level of the file: defined inside another component it is created again with each change, and drafts and focus are lost.', 'A new reply appears at once with your own id, which stays the `key`. Note the id of the server beside it. Failed text stays, with "Try again". Deleting with replies leaves a placeholder, which goes with its last reply. The focus always gets a place.'],
      code: { lang: 'jsx', tags: ['react', 'recursion', 'normalized state', 'machine coding'], src: "const Comment = memo(function Comment({ store, id, depth }) {        // top level of the file!\n  const c = useSyncExternalStore(store.subscribe, () => store.get(id));\n  const replies = useSyncExternalStore(store.subscribe, () => store.repliesOf(id));\n  return (\n    <li>\n      <article tabIndex={-1}>{c.text ?? 'This comment was deleted.'}</article>\n      <ul className={depth < 4 ? 'indent' : ''}>\n        {replies.map(r => <Comment key={r} store={store} id={r} depth={depth + 1} />)}\n      </ul>\n    </li>\n  );\n});" }
    }
  });
})();
