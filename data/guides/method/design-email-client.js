(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-email-client', {
    schema: 3,
    id: 'design-email-client',
    track: 'method',
    order: 15,
    level: 'Hard',
    title: 'Design an email client like a web inbox',
    concepts: ['system-design', 'lists', 'caching', 'security', 'offline'],
    verified: '2026-12-29',
    goal: 'After this guide you can design the frontend of a web email client: the inbox list, threads, reading untrusted HTML safely, fast actions with undo, search and new mail arriving.',
    ask: ['How many messages can a mailbox have, and how fast must the inbox open?', 'Do we show **threads** or single messages?', 'How do we show **HTML email** from strangers safely?', 'What should work **offline**, and how does new mail arrive?'],
    plain: 'Someone opens their inbox with 80,000 messages. The first page must appear at once, archiving should feel instant, a stranger\'s newsletter must not run code, and a new message should show up without a reload. Where do you start?',
    start: {
      know: 'You know list virtualization, client caches and the basics of XSS.',
      need: 'Think of three separate problems: a **huge list** you can only ever show part of, **untrusted content** you must render, and **actions** that should feel instant even though the server is slow.'
    },
    words: [
      ['Thread', 'Messages grouped into one conversation, shown as one row in the inbox.'],
      ['Label', 'A tag such as Inbox, Starred or Work. A message can have many, and folders are often labels underneath.'],
      ['Cursor pagination', 'Asking for "the next 50 after this position" instead of page numbers, so new mail does not shift pages.'],
      ['Sandboxed iframe', 'An iframe with the `sandbox` attribute, where scripts and forms are off unless you allow them.'],
      ['Optimistic update', 'Changing the screen first and sending the request after, with a way to roll back.'],
      ['Sync token', 'A marker from the server that means "you have everything up to here". The client asks for changes since it.']
    ],
    big: [
      { figure: 'parts' },
      { ordered: ['Requirements and numbers.', 'The data model: threads, messages, labels.', 'The inbox list: pages and virtualization.', 'Reading a message safely.', 'Actions that feel instant.', 'New mail, search and offline.'] }
    ],
    lesson: [
      {
        title: 'Requirements and the data model',
        body: [
          { table: { title: 'Numbers that shape the design', head: ['Fact', 'Effect'], rows: [['mailboxes with 100,000+ messages', 'never load the whole list'], ['messages up to several MB with attachments', 'load bodies only when opened'], ['HTML from anyone', 'treat every body as hostile'], ['users triage dozens of mails a minute', 'actions must not wait for the server']] } },
          { word: ['Thread', 'The list shows threads: subject, people, snippet, newest date, unread count. The full messages load only when you open one.'] },
          { word: ['Label', 'Store labels as ids on each message. "Archive" then means removing the Inbox label, not moving data.'] },
          { code: { label: 'normalized client store', lang: 'ts', src: "type ThreadSummary = { id: string; subject: string; snippet: string;\n  from: string[]; lastAt: number; unread: number; labelIds: string[] };\ntype Message = { id: string; threadId: string; from: string; to: string[];\n  sentAt: number; html?: string; text?: string; attachments: Attachment[] };\n\nstore = {\n  threads: Map<string, ThreadSummary>,        // by id\n  lists: Map<string, { ids: string[]; cursor?: string }>,   // per label or search\n  messages: Map<string, Message>,             // filled when a thread opens\n}", notes: ['**Lists hold ids only.** A thread that is in Inbox and Starred is one object, so marking it read updates both lists.', '**Summaries and bodies are separate.** The list never waits for a body.'] } },
          { think: { q: 'Why does "mark as read" in the list need to update the Starred view too?', a: 'It is the same thread. With a normalized store, both views read one object, so there is nothing extra to update.' } }
        ]
      },
      {
        title: 'The inbox list',
        body: [
          { word: ['Cursor pagination', 'Ask for `GET /threads?label=inbox&limit=50&after=<cursor>`. When new mail arrives on top, the next page is still correct, because it starts after the last thread you have.'] },
          'Render only the rows on screen plus a few more. Rows have a fixed height in most inboxes, which makes the maths simple.',
          { play: { id: 'window', title: 'Try it: which rows to render', task: 'Scroll to 2,000,000 px. Then change the row height to 72.', js: "const ROW = 56, VIEW = 800, OVERSCAN = 5, TOTAL = 80000;\n\nfunction visible(scrollTop) {\n  const first = Math.max(0, Math.floor(scrollTop / ROW) - OVERSCAN);\n  const last = Math.min(TOTAL - 1, Math.ceil((scrollTop + VIEW) / ROW) + OVERSCAN);\n  return { first, last, rendered: last - first + 1, spacerHeight: TOTAL * ROW };\n}\n\nfor (const top of [0, 5600, 400000]) console.log(top, JSON.stringify(visible(top)));" } },
          { list: ['**Prefetch** the next page when the user is a few screens from the end.', '**Keyboard:** j and k move, e archives, Enter opens. Move focus with `aria-activedescendant` or roving tabindex.', '**Selection** of many rows is a set of ids, not flags on each row, so it survives virtualization.'] },
          { think: { q: 'A browser limits how tall one element can be. What happens with 2 million rows of 56 px?', a: 'The spacer would be over 100 million pixels, beyond what browsers allow. Cap the height and scale the scroll position, or rely on paging, since nobody scrolls 2 million rows.' } }
        ]
      },
      {
        title: 'Reading a message safely',
        body: [
          { word: ['Sandboxed iframe', 'Render the HTML body in `<iframe sandbox srcdoc="...">`. Without `allow-scripts`, scripts do not run. Without `allow-same-origin`, the frame cannot read your cookies or your app.'] },
          { ordered: ['**Sanitise on the server** with an allow list: drop scripts, event handlers, forms and `javascript:` links.', '**Sandbox in the client** as a second wall, in case the sanitiser misses something.', '**Block remote images by default** or load them through an image proxy, because a tracking pixel tells the sender when and where you opened the mail.', '**Rewrite links** to open in a new tab with `rel="noopener noreferrer"`, and warn for look-alike links.'] },
          { code: { label: 'MessageBody.jsx', lang: 'jsx', src: "<iframe\n  title={`Message from ${message.from}`}\n  sandbox=\"allow-popups allow-popups-to-escape-sandbox\"\n  srcDoc={safeHtml}\n  referrerPolicy=\"no-referrer\"\n  style={{ width: '100%', border: 0, height }}\n/>", notes: ['**`allow-popups`** lets links open a new tab, and nothing else.', 'Measure the content height with a small trusted script outside the frame, or by `postMessage` from a script you add yourself on a separate origin.', 'A **Content Security Policy** on the frame adds a third wall, for example blocking all remote loads.'] } },
          { think: { q: 'Why not just run DOMPurify in the browser and insert the HTML into your page?', a: 'Email CSS can still restyle your whole app, and one sanitiser bug runs code with access to the mailbox. The iframe keeps both the styles and any mistake inside.' } }
        ]
      },
      {
        title: 'Actions that feel instant',
        body: [
          { word: ['Optimistic update', 'Archive removes the row from the list at once, shows "Archived. Undo", and sends the request. If it fails, put the row back and say so.'] },
          { stepper: 'archive' },
          { play: { id: 'queue', title: 'Try it: an outbox of actions', task: 'Make the second request fail. What does the list look like at the end?', js: "let inbox = ['t1', 't2', 't3', 't4'];\nconst outbox = [];\n\nfunction archive(id) {\n  const before = inbox;\n  inbox = inbox.filter(t => t !== id);           // optimistic\n  outbox.push({ id, undo: () => { inbox = before.filter(t => inbox.includes(t) || t === id); } });\n}\n\nasync function flush(failIds = []) {\n  while (outbox.length) {\n    const job = outbox.shift();\n    if (failIds.includes(job.id)) { job.undo(); console.log('failed, restored', job.id); }\n    else console.log('saved', job.id);\n  }\n}\n\narchive('t2'); archive('t4');\nflush([]).then(() => console.log('inbox:', inbox.join(' ')));" } },
          { list: ['**Undo** often just delays sending: hold the request for 5 seconds, and cancel it if the user clicks Undo.', '**Send** works the same way: "Undo send" means the mail waits in the client or server for a few seconds before going out.', '**Batch** actions on many selected threads into one request.'] },
          { think: { q: 'The user archives a thread, then a second tab marks it unread. Which wins?', a: 'Send intentions such as "remove label Inbox", not full new states. Then both changes apply, and the server is the judge if they really clash.' } }
        ]
      },
      {
        title: 'New mail, search and offline',
        body: [
          { word: ['Sync token', 'After the first load, the client keeps a token. A push event over WebSocket or Server-Sent Events says "something changed", and the client asks for changes since its token.'] },
          'The push only says that there is news. The client then fetches the changes, so a missed push is fixed by the next fetch, and the data has one path.',
          { table: { title: 'Search', head: ['Part', 'Choice'], rows: [['where it runs', 'on the server, which has the full index'], ['typing', 'debounce, cancel old requests, and show recent searches at once'], ['filters', 'chips such as from:, has:attachment, kept in the URL so search can be shared and reloaded'], ['results', 'a list like any label, with its own cursor']] } },
          'For offline, store recent thread summaries and opened messages in IndexedDB, and show them at once on start. Keep an outbox of actions and drafts that sends when the network returns.',
          { think: { q: 'Should the client keep the whole mailbox offline?', a: 'No. Keep the last few hundred threads and anything starred or opened recently, with a size limit. A full mailbox can be gigabytes.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Drafts and the compose window', body: [
        'Save drafts every few seconds and on blur, with a version number, so two tabs do not overwrite each other. Upload attachments as soon as they are added, in parts, and show progress per file.'
      ] },
      { title: 'Performance budget', body: [
        'Ship the inbox shell first, render the first page from IndexedDB, then refresh from the network. Split the compose editor and the settings into their own chunks, loaded on demand.'
      ] }
    ],
    walk: [
      'How to run the interview, in time order:',
      { lines: { title: 'A 45-minute plan', lang: 'text', rows: [
        ['5 min: requirements', 'Mailbox size, threads or not, offline, devices.'],
        ['5 min: data model', 'Thread summaries, messages, labels, normalized store.'],
        ['10 min: inbox list', 'Cursor pages, virtualization, keyboard, selection.'],
        ['10 min: reading safely', 'Server sanitiser, sandboxed iframe, image proxy.'],
        ['10 min: actions and sync', 'Optimistic updates, undo, outbox, sync token and push.'],
        ['5 min: search, offline, trade-offs', 'Server search, IndexedDB cache, size limits.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Loading the whole mailbox, or bodies with the list.', right: 'Cursor pages of thread summaries, bodies on open.' },
      { wrong: 'Inserting email HTML into the page.', right: 'Sanitise on the server and render in a sandboxed iframe.' },
      { wrong: 'Loading remote images automatically.', right: 'Block them or use an image proxy.' },
      { wrong: 'Waiting for the server before removing an archived row.', right: 'Optimistic update with undo and rollback.' },
      { wrong: 'Pushing full mailbox data over the socket.', right: 'Push a "changed" signal, then fetch changes since the sync token.' }
    ],
    say: [
      'I model thread summaries, messages and labels in a normalized store, with lists that hold only ids per label or search. The inbox uses cursor pagination and a virtualized list with fixed row heights, keyboard shortcuts and selection kept as a set of ids.',
      'Message HTML is untrusted: the server sanitises it with an allow list, and the client renders it in a sandboxed iframe without scripts or same origin, with remote images blocked or proxied.',
      'Actions are optimistic with undo, queued in an outbox that also works offline. New mail comes from a push signal followed by a fetch of changes since a sync token, search runs on the server, and IndexedDB caches recent threads with a size limit.'
    ],
    follow: [
      ['How do you show the unread count in the tab title?', 'Derive it from the inbox label\'s count, which the server sends with sync changes.'],
      ['How do you handle a message that is 5 MB of HTML?', 'Load it on open, show a "message clipped" notice and load the rest on request.'],
      ['How do keyboard shortcuts avoid clashing with typing?', 'Listen at the document, and ignore keys while focus is in an input, textarea or editable element.'],
      ['How do you test the sanitiser?', 'With a corpus of known attack mails, run in CI against every sanitiser change.']
    ],
    quiz: [
      ['Why cursor pagination for an inbox?', 'New mail on top does not shift the next page.'],
      ['Where does the email HTML render?', 'In a sandboxed iframe, after server-side sanitising.'],
      ['Why block remote images?', 'They can track when and where the mail was opened.'],
      ['How does archive feel instant?', 'An optimistic update with undo and rollback.'],
      ['What does a push event carry?', 'Only a signal. The client fetches changes since its sync token.'],
      ['What does the list in the store hold?', 'Thread ids only.']
    ],
    takeaways: [
      'Thread summaries in pages, bodies on open.',
      'Normalized store, lists of ids.',
      'Untrusted HTML: sanitise, then sandbox.',
      'Optimistic actions with undo and an outbox.',
      'Push a signal, fetch changes since a token.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 170', title: 'The main parts',
        desc: 'The inbox list reads thread summaries from a client store. The reader shows a sanitised body in a sandboxed iframe. An outbox sends actions. A sync channel brings changes in.',
        caption: 'Three problems: a huge list, untrusted content, and instant actions.',
        svg: `${B(10, 10, 160, 60, 'f-blue', 'inbox list', 'pages, virtualized')}${B(190, 10, 160, 60, 'f-yellow', 'reader', 'sandboxed iframe')}${B(100, 90, 160, 34, 'f-green', 'client store')}${A('M90 74 L140 88')}${A('M270 74 L220 88')}${B(10, 132, 160, 32, 'f-grey', 'outbox: actions')}${B(190, 132, 160, 32, 'f-grey', 'sync: changes in')}`
      }
    ],
    steppers: [
      {
        id: 'archive', viewBox: '0 0 360 120', title: 'Archive with undo',
        desc: 'The row disappears at once and a toast offers undo. After five seconds the request is sent. If it fails, the row comes back with a message.',
        svg: frames([
          ['The user presses e. The row leaves the list at once, and a toast says "Archived. Undo".', `${B(20, 30, 140, 60, 'f-green', 'list', 'row removed')}${B(200, 30, 140, 60, 'f-yellow', 'toast', 'Undo, 5 s')}`],
          ['Five seconds pass without undo. The client sends "remove label Inbox".', `${B(20, 30, 140, 60, 'f-grey', 'outbox')}${A('M164 60 H196')}${B(200, 30, 140, 60, 'f-blue', 'server')}`],
          ['If the server refuses, the row comes back in place, and a message says the archive failed.', `${B(20, 30, 140, 60, 'f-red', 'server', 'error')}${A('M164 60 H196')}${B(200, 30, 140, 60, 'f-green', 'list', 'row restored')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['design-method', 'the steps of a frontend design interview'], ['virtualized-list-dynamic-heights', 'rendering only what is on screen']],
    related: ['design-chat-app', 'design-offline-first-app', 'xss', 'security-headers-csp'],
    staff: [
      'Own the sanitiser as a security component, with its own tests and reviews.',
      'Set a budget for the first inbox paint and track it per release.',
      'Decide the offline cache size with privacy in mind, and clear it on sign-out.'
    ],
    sources: [
      ['MDN: iframe sandbox attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#sandbox'],
      ['OWASP: XSS Prevention Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html'],
      ['Gmail API: Synchronizing clients', 'https://developers.google.com/workspace/gmail/api/guides/sync'],
      ['MDN: IndexedDB API', 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API']
    ],
    portal: {
      good: ['Normalized store of thread summaries, messages and labels; lists of ids per label; cursor pagination; virtualized fixed-height rows; keyboard and id-set selection.', 'Sanitise HTML on the server and render in a sandboxed iframe, block or proxy images; optimistic actions with undo and an outbox; push a signal then fetch changes since a sync token; server search; IndexedDB cache with limits.'],
      code: { lang: 'jsx', tags: ['system design', 'security'], src: '<iframe sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={safeHtml} referrerPolicy="no-referrer" />' }
    }
  });
})();
