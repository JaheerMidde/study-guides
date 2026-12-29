(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-cross-communication', {
    schema: 3,
    id: 'mfe-cross-communication',
    track: 'design',
    order: 25,
    level: 'Hard',
    title: 'Design cross-micro-frontend communication that survives independent deploys',
    concepts: ['microfrontends', 'architecture', 'state', 'reliability'],
    verified: '2026-12-29',
    goal: 'After this guide you can let the parts of a page tell each other something, without tying their teams together again.',
    ask: ['What does the other part really have to know?', 'Must it know at once, or only after the next page?', 'Do both parts load at the same time?', 'Does it have to work in several tabs?'],
    plain: 'The product part has a button "Add to basket". The header, from another team, shows the number of items. How does the header learn of it? "We take a shared store." It works. A month later one team changes the form of this store, and three other teams have to release on the same day. That was exactly what one wanted to get rid of.',
    start: {
      know: 'You know events in the browser, and what a micro-frontend is: a part of the page with its own release.',
      need: 'First ask whether a message is needed at all. Much can stand in the address or on the server. For what is left, send a small event that says **what is** and not what someone should do: "the basket has 3 items". Anyone who misses one is put right by the next one.'
    },
    words: [
      ['Coupling', 'How strongly two parts depend on each other.'], ['CustomEvent', 'An event with data of its own, sent over `window`.'], ['State', 'What is true now: "3 items".'], ['Revision', 'A number that grows with each change on the server.'], ['Owner', 'The part that alone may send a message.'], ['Late listener', 'A part that is loaded after the message was sent.'], ['structuredClone', 'Makes a real copy of data.'], ['BroadcastChannel', 'Messages between the tabs of a site.'], ['Snapshot', 'The last known state, kept for later.']
    ],
    big: [
      { figure: 'ways' },
      { ordered: ['Is a message needed at all?', 'Say what is.', 'A number against confusion.', 'For anyone who comes late.', 'New forms, old listeners.', 'Other tabs, and what does not belong in it.'] }
    ],
    lesson: [
      {
        title: 'Is a message needed?',
        body: [
          { word: ['Coupling', 'Each message is a promise between two teams. The fewer, the better. So go through the ways in this order, and take the first that fits:'] },
          { table: { title: 'Which way?', head: ['What', 'Where'], rows: [
            ['filter, search word, chosen tab', 'in the **address**'],
            ['basket, settings, everything that remains', 'on the **server**'],
            ['another part should show it **at once**', 'an **event**'],
            ['language, signed-in person', 'as props from the **shell**']
          ] } },
          'A shared store is not in the list. Its form would be a promise about **everything** in it. Each part may have a store, but for itself alone.',
          { think: { q: 'The search part sets a filter, the list shows the hits. Which way?', a: 'The address. Then it also works after a reload, with the back button, and as a link to a friend.' } }
        ]
      },
      {
        title: 'Say what is',
        body: [
          { word: ['CustomEvent', 'The browser brings the tool with it. Every part can reach `window`:'] },
          { lines: { title: 'Send and listen', lang: 'js', rows: [
            ["window.dispatchEvent(new CustomEvent('basket', {", 'A name that both know.'],
            ['  detail: { count: 3 }', 'The data.'],
            ['}));', 'The end. The message has already arrived: `dispatchEvent` calls all listeners at once, before the next line.'],
            ["window.addEventListener('basket', e => show(e.detail.count));", 'In the header.']
          ] } },
          { word: ['State', 'What do you write into it? Not "one more", but the **whole** state: "3 items". Otherwise anyone who misses one message is wrong for ever:'] },
          { play: { id: 'state', title: 'Try it: one message is missed', js: "const more = [], state = [];\nlet a = 0, b = 0;\nfor (const count of [1, 2, 3]) { more.push({ add: 1 }); state.push({ count }); }\nconst heard = i => i !== 1;                          // the header was just busy with the second one\nmore.forEach((m, i) => { if (heard(i)) a += m.add; });\nstate.forEach((m, i) => { if (heard(i)) b = m.count; });\nconsole.log('\"one more\":', a, '| \"it is 3\":', b);", task: 'And if the **last** message is missed? What helps then?' } },
          'Nor should a message give orders ("open the header"). It says what happened. What others make of it is their business.',
          { think: { q: 'Who may send the message "basket"?', a: 'Only its **owner**, the basket team. The product part tells the server, or calls a function of the basket. If two send, nobody knows who is right.' } }
        ]
      },
      {
        title: 'A message has a form: describe and check it',
        body: [
          '"The basket sends `count`." Where is that written? If only in the head of the basket team, the first misunderstanding is a matter of time. Write each message down, like an API:',
          { table: { title: 'A message on one page', head: ['Field', 'Example'], rows: [
            ['name', '`basket:state`, team first, then the subject'],
            ['sender', 'only the basket team'],
            ['content', '`{ rev: number, count: number }`'],
            ['when?', 'after each change, and once when starting'],
            ['not in it', 'prices, names, email']
          ] } },
          'Then let a small function check what comes. In development it is loud, on the live page it counts quietly:',
          { play: { id: 'schema', title: 'Try it: check before believing', task: "Send `count: '3'` as text. Would the header have noticed it by itself?", js: "const messages = { 'basket:state': { rev: 'number', count: 'number' } };\nconst bus = new EventTarget();\nconst problems = [];\nfunction check(name, detail) {\n  const form = messages[name];\n  if (!form) return [`unknown message ${name}`];\n  return Object.entries(form).filter(([k, type]) => typeof detail?.[k] !== type).map(([k, type]) => `${name}.${k} should be ${type}, is ${typeof detail?.[k]}`);\n}\nfunction send(name, detail) {\n  const wrong = check(name, detail);\n  if (wrong.length) { problems.push(...wrong); return false; }      // do not pass on nonsense\n  bus.dispatchEvent(Object.assign(new Event(name), { detail }));\n  return true;\n}\nbus.addEventListener('basket:state', e => console.log('header shows', e.detail.count));\nsend('basket:state', { rev: 1, count: 3 });\nsend('basket:state', { rev: 2, items: [] });\nsend('Basket', { count: 1 });\nconsole.log(problems);" } },
          'With TypeScript you get part of this for free: one package with the types of all messages. But types only protect while building. Two parts that are released separately can have **different** versions of this package. So check while running as well.',
          'And beware of one property of events: a listener that throws an error does not stop the others. The browser reports the error and goes on. This is good for the page. But it means that the sender never learns whether anybody was able to do something with the message.',
          { think: { q: 'Should the name be `basket:state` or `basket:changed`?', a: 'Rather `state`, with the whole state in it. "Changed" says only that something has happened, and anyone who has missed one message then calculates wrongly.' } }
        ]
      },
      {
        title: 'A number against confusion',
        body: [
          { word: ['Owner', 'The owner asks the server and then sends the state. But answers can overtake each other. Someone presses twice quickly, and the first answer arrives last:'] },
          { word: ['Revision', 'So the server counts each change. The message carries this number, and older ones are ignored:'] },
          { play: { id: 'rev', title: 'Try it: answers overtake', js: "const arrive = [{ rev: 8, count: 2 }, { rev: 7, count: 1 }, { rev: 9, count: 3 }, { rev: 9, count: 3 }];\nlet last = { rev: -1 }, plain;\nfor (const m of arrive) {\n  plain = m.count;\n  const news = m.rev > last.rev;\n  if (news) last = m;\n  console.log('rev', m.rev, '| without number:', plain, '| with number:', last.count, news ? '' : '(ignored)');\n}", task: 'Why may the number not come from the browser?' } },
          { think: { q: 'Could one take the time instead of a number?', a: 'The time of the server perhaps, but two changes can have the same millisecond. A counter is simpler and always clear.' } }
        ]
      },
      {
        title: 'For anyone who comes late',
        body: [
          { word: ['Late listener', 'Parts load one after the other. If the header arrives two seconds after the message, it hears nothing. An event is not kept.'] },
          { word: ['Snapshot', 'So keep the newest message of each name on the page. Anyone who begins to listen gets it at once:'] },
          { stepper: 'late' },
          { play: { id: 'late', title: 'Try it: listen late', js: "const kept = new Map(), ears = new Map();\nfunction tell(name, rev, data) {\n  if (rev <= (kept.get(name)?.rev ?? -1)) return;\n  const note = { rev, ...data };\n  kept.set(name, note);\n  ears.get(name)?.forEach(f => f(note));\n}\nfunction hear(name, f) {\n  if (!ears.has(name)) ears.set(name, new Set());\n  ears.get(name).add(f);\n  if (kept.has(name)) f(kept.get(name));                 // came late: here is the newest one\n  return () => ears.get(name).delete(f);\n}\ntell('basket', 1, { count: 1 });\ntell('basket', 2, { count: 2 });\nconst stop = hear('basket', n => console.log('header shows', n.count));     // only now\ntell('basket', 3, { count: 3 });\nstop();\ntell('basket', 4, { count: 4 });", task: 'What must a part do when it is taken off the page?' } },
          { think: { q: 'And if there has been no message at all yet?', a: 'Then the header asks the server once. For this the owner offers a tiny package with `readBasket()`, so that nobody has to know its address.' } }
        ]
      },
      {
        title: 'New forms, old listeners',
        body: [
          'The basket team wants to send `items` instead of `count`. But four teams listen, and each releases when it wants.',
          'As with every contract: first both, then change over, then remove. Put both forms into **one** message:',
          { play: { id: 'forms', title: 'Try it: two forms', js: "const note = { rev: 12, v1: { count: 3 }, v2: { items: 2, pieces: 3 } };\nconst oldHeader = n => 'old header: ' + n.v1.count;\nconst newHeader = n => 'new header: ' + n.v2.pieces + ' pieces';\nconsole.log(oldHeader(note));\nconsole.log(newHeader(note));\n\n// as two messages instead\nlet both = 0;\nfor (const m of [{ kind: 'basket.v1' }, { kind: 'basket.v2' }]) both++;\nconsole.log('anyone who knows both would react', both, 'times');", task: 'How does the basket team find out that nobody reads `v1` any more?' } },
          { word: ['structuredClone', 'And send a **copy**. If you send your own object, a foreign part can change it, and with this your state. `structuredClone` copies, and it refuses functions. That is good, since functions do not belong in a message.'] },
          { demo: 0 },
          { think: { q: 'May the basket team simply add a field?', a: 'Yes, anyone who does not know it ignores it. Only removing, renaming or giving a new meaning breaks something.' } }
        ]
      },
      {
        title: 'Other tabs, and limits',
        body: [
          { word: ['BroadcastChannel', 'Many people have a shop open in three tabs. With this channel, messages go to all tabs of the same site:'] },
          { lines: { title: 'To the other tabs', lang: 'js', rows: [
            ["const tabs = new BroadcastChannel('notes');", 'The same name in each tab.'],
            ['tabs.postMessage(note);', 'To all **others**, not to yourself.'],
            ['tabs.onmessage = e => tell(e.data, { fromTab: true });', 'Do not send it on again! Otherwise it goes round for ever.']
          ] } },
          'And what does **not** belong in a message:',
          { list: ['Tokens, email addresses, names. **Every** script on the page can listen, also the one from the advertising.', 'Anything on which something important depends. Every script can also **send**. The price is calculated by the server.', 'Functions and React components.'] },
          { demo: 1 },
          { think: { q: 'The header wants to say "saved" and the number at once, before the server answers. Good?', a: 'In the part itself, yes. As a message to others, rather not: then all would have to know what a guess is and how it is taken back.' } }
        ]
      },
      {
        title: 'Where did it get lost? Finding mistakes',
        body: [
          '"The number at the top is wrong." Four teams, and nobody was it. If all messages go through **one** place, you can keep a list of the last fifty:',
          { play: { id: 'trace', title: 'Try it: the last messages', task: 'Which message was thrown away, and why was that right?', js: "const last = [];\nconst seen = {};\nfunction deliver(name, detail, from) {\n  const old = detail.rev <= (seen[name] ?? -1);\n  last.push({ name, rev: detail.rev, count: detail.count, from, fate: old ? 'thrown away: older than ' + seen[name] : 'delivered' });\n  if (last.length > 50) last.shift();\n  if (!old) seen[name] = detail.rev;\n}\ndeliver('basket:state', { rev: 7, count: 2 }, 'basket 41');\ndeliver('basket:state', { rev: 9, count: 3 }, 'basket 41');\ndeliver('basket:state', { rev: 8, count: 2 }, 'basket 41');\nconsole.table ? console.table(last) : console.log(last);" } },
          'Attach this list to each error report. Then you see at one glance whether it was never sent, was thrown away, or was received and shown wrongly. These are three different teams.',
          'In development a switch in the address, `?bus=log`, prints every message to the console. It costs ten lines and saves days.',
          { think: { q: 'The list says "delivered", and the header still shows the old number. Whose turn is it?', a: "The header team's. The message has arrived. Perhaps their listener hangs on an old element, or the state is not set." } }
        ]
      }
    ],
    deeper: [
      { title: 'A part in an iframe', body: [
        'It has a `window` of its own. There you need `postMessage` with a check of the sender (`event.origin`). The form of the messages can stay the same.'
      ] },
      { title: 'Testing', body: [
        'Each owner publishes example messages. The listeners test against these. So nobody has to start all six parts.'
      ] },
      { title: 'Finding mistakes', body: [
        'A small switch in development writes each message with name, number and sender into the console. This saves hours, because events are otherwise invisible.'
      ] },
      { title: 'Too many messages', body: [
        'If two parts send each other dozens of messages, the cut is wrong. Then they are **one** part and should belong to one team.'
      ] }
    ],
    walk: [
      'The whole notice board in one small file. The shell provides it once:',
      { code: { label: 'notes.js', lang: 'jsx', src: "const KEY = Symbol.for('example.notes.v1');                   // the same for all bundles on the page\n\nfunction board() {\n  if (!window[KEY]) {\n    window[KEY] = { kept: new Map(), tabs: 'BroadcastChannel' in window ? new BroadcastChannel('example.notes') : null };\n    window[KEY].tabs?.addEventListener('message', e => put(e.data));            // not sent on again\n  }\n  return window[KEY];\n}\nfunction put(note) {\n  const { kept } = board();\n  if (note.rev <= (kept.get(note.name)?.rev ?? -1)) return false;               // old news\n  kept.set(note.name, note);\n  window.dispatchEvent(new CustomEvent('note:' + note.name, { detail: note }));\n  return true;\n}\n\nexport function tell(name, rev, data) {                       // only the owner calls this\n  const note = Object.freeze(structuredClone({ name, rev, data }));             // a copy, no functions\n  if (put(note)) board().tabs?.postMessage(note);\n}\n\nexport function hear(name, take, { signal } = {}) {\n  const { kept } = board();\n  window.addEventListener('note:' + name, e => take(e.detail), { signal });\n  if (kept.has(name)) take(kept.get(name));                   // came late\n}" } },
      'And the header, which belongs to another team:',
      { code: { label: 'BasketCount.jsx', lang: 'jsx', src: "import { useEffect, useState } from 'react';\n\nexport function BasketCount({ readBasket }) {\n  const [note, setNote] = useState(null);\n  useEffect(() => {\n    const stop = new AbortController();\n    const take = next => setNote(old => (old && old.rev >= next.rev ? old : next));\n    hear('basket', take, { signal: stop.signal });\n    readBasket().then(n => { if (!stop.signal.aborted) take(n); }, () => {});    // no message yet: ask once\n    return () => stop.abort();                                // taken off the page: stop listening\n  }, [readBasket]);\n  const count = note?.data.v1.count;\n  return <a href=\"/basket\">Basket{count !== undefined && ` (${count})`}</a>;\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ["Symbol.for('…')", 'Even if two parts each bring this file, they use the same board.'],
        ['note.rev <= …', 'From another tab, from the server, late: the greater number counts.'],
        ['stop.abort()', 'Takes away all listeners at once.']
      ] } }
    ],
    mistakes: [
      { wrong: 'One store for all parts.', right: 'Each part keeps its state to itself.' },
      { wrong: 'The message "one more".', right: 'The whole state, with a number.' },
      { wrong: 'Only listening.', right: 'Anyone who comes late needs the newest message, or asks the server.' },
      { wrong: 'Two messages for the old and new form.', right: 'One message with both.' },
      { wrong: 'A token or an email address in a message.', right: 'Every script on the page can listen.' },
      { wrong: 'Trusting that a message has the right form.', right: 'Check it when sending and count the problems. Other parts may have an older version.' }
    ],
    say: [
      'I first ask whether a message is needed. Filters stand in the address, lasting things on the server. Only what another part should show at once becomes an event. I do not take a shared store, because its form ties all releases together.',
      'An event says what is: name, state, and a revision from the server. The greater number counts. So late answers lose, and a missed event is put right by the next.',
      'Parts load late, so the newest message per name is kept on the page. If there is none, the part asks the server.',
      'I send new forms beside the old ones in the same message until nobody reads the old one. Nothing secret is in it, since each script on the page can listen.'
    ],
    follow: [
      ['Why not take a small event library?', 'Then all parts would need the same version of it. `CustomEvent` is in every browser and never needs an update. The thirty lines around it can come from the shell.'],
      ['What if two tabs change the basket at the same time?', 'The server puts both in an order and counts. Both tabs get both messages, and the greater number counts everywhere.'],
      ['How do you describe the messages for the teams?', 'As a small list in the repository of the platform: name, owner, form, example. The TypeScript types come from it, and a check compares changes.'],
      ['Does this fit React Server Components?', 'The message only exists in the browser. After a change you can call `router.refresh()`, so that parts from the server are drawn again.'],
      ['How do you prevent misunderstandings between sender and listener?', 'Each message is described: name, sender, fields, when. A small function checks it while running, and the types are in a common package.'],
      ['How do you search for a lost message?', 'All of them go through one place that remembers the last fifty, with version and fate. This list hangs on each error report.']
    ],
    quiz: [
      ['In which order do you go through the ways?', 'Address, server, event, props from the shell.'],
      ['What stands in a message?', 'The whole state and a revision, no order and no difference.'],
      ['Who may send it?', 'Only its owner.'],
      ['What does a late listener need?', 'The newest message, kept on the page.'],
      ['How is a form changed?', 'Old and new in one message until nobody reads the old one.'],
      ['Why nothing secret?', 'Every script on the page can listen.'],
      ['A listener throws an error. Do the other listeners get the event?', 'Yes. The browser reports the error and calls the others.']
    ],
    takeaways: [
      'The best message is none.',
      'Say what is.',
      'The greater number counts.',
      'Keep the newest one.',
      'Many messages mean a wrong cut.'
    ],
    figures: [
      {
        id: 'ways', viewBox: '0 0 360 190', title: 'Ways from part to part',
        desc: 'Product and header; address, server, event; store crossed.',
        caption: 'Take the first way that fits. The last one ties everybody together again.',
        svg: `${B(4, 66, 80, 60, 'f-blue', 'product')}${B(276, 66, 80, 60, 'f-blue', 'header')}${[['1 address', 'f-green'], ['2 server', 'f-green'], ['3 event', 'f-yellow'], ['shared store', 'f-red d-dash']].map(([t, c], i) => B(112, 6 + i * 46, 136, 38, c, t)).join('')}${A('M86 86 L108 30')}${A('M86 92 L108 74')}${A('M86 100 L108 116')}${A('M250 26 L272 82')}${A('M250 72 L272 92')}${A('M250 116 L272 102')}`
      }
    ],
    steppers: [
      {
        id: 'late', viewBox: '0 0 360 130', title: 'The header comes late',
        desc: 'Message sent and kept; header appears, gets kept; next message direct.',
        svg: frames([['basket: 2', false, 0, 'The message is sent. The header is not there yet. But the message stays on the board.'], ['basket: 2', true, 1, 'Two seconds later the header begins to listen. It gets the kept message at once.'], ['basket: 3', true, 2, 'From now on it hears each new one directly.']].map(([n, h, k, t]) => [t, `${B(4, 40, 92, 50, k === 2 || k === 0 ? 'f-blue' : 'f-grey', 'basket')}${B(134, 34, 100, 62, 'f-yellow', 'board', n)}${B(272, 40, 84, 50, h ? 'f-green' : 'f-grey d-dash', h ? 'header' : '')}${k !== 1 ? A('M98 65 H130') : ''}${k ? A('M236 65 H268') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Miss a message',
        intro: 'Add items. Let the header sleep in between, so that it hears nothing.',
        markup: `<div class="demo-controls"><button type="button" class="mm-a">Add an item</button><label><input type="checkbox" class="mm-s"> the header is asleep</label></div><div class="demo-stage"><p>Really in the basket: <b class="mm-r"></b></p><p>Header with “one more”: <b class="mm-1"></b></p><p>Header with “it is …”: <b class="mm-2"></b></p></div><p class="demo-readout mm-o" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let r = 0, a = 0, b = 0;
          const draw = t => { $('.mm-r').textContent = r; $('.mm-1').textContent = a; $('.mm-2').textContent = b; G.put($('.mm-o'), t); };
          $('.mm-a').addEventListener('click', () => { r++; if ($('.mm-s').checked) return draw('Nobody heard this message.'); a++; b = r; draw(a === r ? 'Both are right.' : 'The next message has put the second one right. The first one stays wrong for ever.'); }); draw('Everything is empty.');
        },
        read: 'Two items asleep, then one awake. Only one of the headers recovers.'
      },
      {
        title: 'Which way?',
        intro: 'Something has to get from one part to another.',
        markup: `<div class="demo-stage"><b class="ww-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Address</button><button type="button" data-a="1">Server</button><button type="button" data-a="2">Event</button><button type="button" class="ww-n">Next</button></div><p class="demo-readout ww-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['The address.', 'The server.', 'An event.']; const Q = [['The chosen colour in the filter', 0, 'It should survive a reload and be sent as a link.'], ['The number in the header after "Add"', 2, 'It should jump at once. The truth itself lies on the server.'], ['The delivery address for the next order', 1, 'It is needed tomorrow and on other devices.'], ['The page of the results, 1 to 20', 0, 'So the back button works.'], ['"The language was changed", all parts should follow', 2, 'And the choice itself is stored on the server or in a cookie.'], ['A coupon that was entered', 1, 'The price is calculated there. No part may simply claim it.']]; let at = 0;
          const draw = () => { G.put($('.ww-q'), Q[at][0]); G.put($('.ww-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ww-r'), (+b.dataset.a === a ? 'Right. ' : 'Better: ' + N[a] + ' ') + w); });
          $('.ww-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'In only two of six cases is an event the answer.'
      }
    ],
    prereqs: [['mfe-remote-entry-contracts', 'what parts promise each other'], ['mfe-federated-nextjs-routing', 'who owns the address'], ['event-emitter', 'send, listen, stop listening']],
    related: ['mfe-remote-entry-contracts', 'mfe-federated-nextjs-routing', 'mfe-fault-isolation-degradation', 'mfe-react-version-skew', 'event-emitter'],
    staff: [
      'A list of all notes, with owner, forms and an end date.',
      'Real examples that each listener has to be able to read.',
      'Count what was not understood.',
      'Many notes across one border: the cut is in the wrong place.'
    ],
    sources: [
      ['MDN: CustomEvent', 'https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent'],
      ['MDN: dispatchEvent, runs at once', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/dispatchEvent'],
      ['MDN: structuredClone', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone'],
      ['MDN: Symbol.for', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/for'],
      ['MDN: Broadcast Channel API', 'https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API'],
      ['MDN: addEventListener and its signal', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['DOM Standard: dispatching events', 'https://dom.spec.whatwg.org/#concept-event-dispatch']
    ],
    portal: {
      good: ['Order of the ways: address, server, event, props from the shell. Never a shared store, since its form ties all releases together. An event says what **is**: the whole state and a revision from the server. The greater number counts, so late answers and missed events do no harm.', 'Keep the newest message per name on the page (`Symbol.for`) for parts that load late. Old and new form in **one** message. `BroadcastChannel` for other tabs, without sending on. No tokens or personal data: any script can listen and send.'],
      code: { lang: 'js', tags: ['microfrontends', 'customevent', 'versioning', 'broadcastchannel'], src: "const kept = window[Symbol.for('example.notes.v1')] ??= new Map();\n\nfunction tell(name, rev, data) {                    // only the owner; data: { v1, v2 }\n  if (rev <= (kept.get(name)?.rev ?? -1)) return;   // old news\n  const note = Object.freeze(structuredClone({ name, rev, data }));\n  kept.set(name, note);\n  window.dispatchEvent(new CustomEvent('note:' + name, { detail: note }));\n}\nfunction hear(name, take, { signal } = {}) {\n  window.addEventListener('note:' + name, e => take(e.detail), { signal });\n  if (kept.has(name)) take(kept.get(name));         // came late\n}" }
    }
  });
})();
