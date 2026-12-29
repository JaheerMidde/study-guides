(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('chat-ui-autoscroll-optimistic', {
    schema: 3,
    id: 'chat-ui-autoscroll-optimistic',
    track: 'extras',
    order: 13,
    level: 'Hard',
    title: 'Chat UI: message list, auto-scroll and optimistic send',
    concepts: ['react', 'ui', 'async', 'ux'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a chat window that scrolls along when it should, stays still when it must, and never shows a message twice.',
    ask: ['Does the page scroll if somebody is reading further up?', 'How do older messages arrive?', 'Does one\'s own message appear at once?', 'What does one see if it was not sent?'],
    plain: 'A list of messages, a field, a button. New ones come in at the bottom. "Then simply scroll to the bottom": but somebody is just reading something from yesterday and is torn away. Older ones are loaded on top, and everything jumps. One\'s own message is suddenly there twice. A chat is a small list with four difficult moments.',
    start: {
      know: 'You know refs, `useLayoutEffect`, and what "optimistic" means: show it before the server has answered.',
      need: 'Two rules carry everything. For scrolling: decide by where the person **was** before the new message came. For messages: each one has **one** key, given by the device that writes it, and it keeps this for ever.'
    },
    words: [
      ['scrollTop', 'How far the box has been scrolled.'], ['scrollHeight', 'The height of the whole contents.'], ['clientHeight', 'The height of the visible part.'], ['At the end', 'The distance to the bottom is small.'], ['Scroll anchoring', 'The browser keeps the visible place by itself. Not everywhere.'], ['flushSync', 'React draws at once and not a little later.'], ['Key', 'The id of the message, made by the writing device.'], ['Echo', 'One\'s own message comes back over the live connection.'], ['Sequence number', 'The place in the order, given by the server.']
    ],
    big: [
      { figure: 'moments' },
      { ordered: ['Are we at the end?', 'Go along, but only then.', 'Older ones on top.', 'One key, one message.', 'The server decides the order.', 'Not sent.'] }
    ],
    lesson: [
      {
        title: 'Are we at the end?',
        body: [
          { figure: 'heights' },
          { word: ['scrollHeight', 'The whole contents, for example 2,000 pixels.'] },
          { word: ['clientHeight', 'What one sees of it, for example 400.'] },
          { word: ['scrollTop', 'What is hidden above, for example 1,590.'] },
          'The rest is hidden below: 2,000 - 1,590 - 400 = 10 pixels.',
          { word: ['At the end', 'If it is less than about 80, we count that as "at the end". Exactly 0 is hardly ever the case, because of rounding and a wheel that stops a little too early.'] },
          { play: { id: 'end', title: 'Try it: at the end?', js: "const box = { scrollHeight: 2000, clientHeight: 400, scrollTop: 1590 };\nconst rest = () => box.scrollHeight - box.scrollTop - box.clientHeight;\nconst atEnd = () => rest() < 80;\n\nconsole.log('rest', rest(), '-> at the end:', atEnd());\nbox.scrollHeight += 150;                       // a long message has arrived\nconsole.log('rest', rest(), '-> at the end:', atEnd());", task: 'The person has not moved at all. Why does the second line say something else?' } },
          { think: { q: 'When must you ask, before or after the new message?', a: 'Before. Afterwards the message itself is the distance.' } }
        ]
      },
      {
        title: 'Go along, but only then',
        body: [
          'So keep a **note**: with each scrolling, write down whether we are at the end. When a message comes, look at the note and do not measure.',
          { lines: { title: 'The note', lang: 'jsx', rows: [
            ['const atEnd = useRef(true);', 'A ref, because nobody has to see it.'],
            ['onScroll={() => { atEnd.current = rest() < 80; }}', 'Only when somebody scrolls.'],
            ['useLayoutEffect(() => {', 'After changing, before showing.'],
            ['  if (atEnd.current) box.scrollTop = box.scrollHeight;', 'Go along.'],
            ['}, [messages]);', 'Run it after each change of the messages, before anybody sees the picture.']
          ] } },
          'If the person was further up, nothing moves. Only a button "3 new messages" appears.',
          'Two exceptions: after your **own** message always go to the end. And a picture that loads later makes the contents taller without a new message. A `ResizeObserver` on the list notices it and asks the same note.',
          { demo: 0 },
          { think: { q: 'Why `useLayoutEffect` and not `useEffect`?', a: 'With `useEffect` one sees the list with the new message below the edge for a moment, and then the jump.' } }
        ]
      },
      {
        title: '"3 new messages" and "read"',
        body: [
          'The person is further up, and three messages arrive. The button says "3 new messages". Where does the 3 come from, and when does it become 0?',
          'Do not count with `count + 1`. An edited message or a duplicate would be counted as well. Remember **the last seen number**, and calculate:',
          { play: { id: 'unread', title: 'Try it: calculated from one number', task: 'Let one of the new messages be your own. Should it count?', js: "let messages = [{ no: 41, from: 'Ravi' }, { no: 42, from: 'Ravi' }];\nlet lastSeen = 42;                                               // somebody was at the end up to here\nconst unread = () => messages.filter(m => m.no > lastSeen && m.from !== 'me').length;\n\nmessages.push({ no: 43, from: 'Ravi' }, { no: 44, from: 'Asha' }, { no: 45, from: 'me' });\nconsole.log('unread:', unread());\nmessages = messages.map(m => m.no === 43 ? { ...m, text: 'edited' } : m);\nconsole.log('after an edit:', unread());                         // still the same\nlastSeen = 44;                                                   // scrolled down to number 44\nconsole.log('after scrolling:', unread());" } },
          'This number is also what one tells the server: "read up to 44". One single number for the whole chat, and no mark on each message. On another device it is then right too.',
          "When does a message count as read? If it was really **visible**, and the tab was in the foreground (`document.visibilityState === 'visible'`). An `IntersectionObserver` on the messages reports the highest visible number. Send it at most every second or so.",
          { table: { title: 'Where does the line "New" stand?', head: ['Situation', 'Place'], rows: [
            ['the chat is opened with unread ones', 'above the first unread one. It **stays** there while reading.'],
            ['messages come while one is at the end', 'no line, they are read at once'],
            ['messages come while one is further up', 'above the first of them, and the button at the bottom counts']
          ] } },
          { think: { q: 'Somebody has the chat open but goes to get coffee. Are the messages read?', a: 'The program thinks so, since they were visible. One cannot know better. That is why "read" in a chat never means more than "was shown".' } }
        ]
      },
      {
        title: 'Older ones on top',
        body: [
          'If somebody scrolls up, 30 older messages are loaded and put **on top**. Then everything below slides down, and the line that was being read is gone.',
          { word: ['Scroll anchoring', 'Some browsers correct this by themselves, but not when one is at the very top, and not all browsers. So do it yourself.'] },
          'Put a finger on a message, so to speak: remember where it is, draw, look where it is now, and make up the difference.',
          { word: ['flushSync', 'Usually React draws a little later. But here we have to measure directly afterwards. `flushSync` draws at once.'] },
          { play: { id: 'finger', title: 'Try it: finger or height', js: "// heights of the messages; the person sees 'c' at the top edge\nlet list = [['c', 50], ['d', 50], ['e', 50]], scrollTop = 0;\nconst topOf = id => { let y = -scrollTop; for (const [k, h] of list) { if (k === id) return y; y += h; } };\nconst height = () => list.reduce((s, [, h]) => s + h, 0);\n\nconst before = topOf('c'), oldHeight = height();\nlist = [['a', 70], ['b', 60], ...list, ['f', 40]];       // two on top, and one below at the same moment\n\nconsole.log('difference of heights:', height() - oldHeight);\nconsole.log('finger on c:          ', topOf('c') - before);\nscrollTop += topOf('c') - before;\nconsole.log('c is again at', topOf('c'));", task: 'By how many pixels is the first way wrong, and why?' } },
          { think: { q: 'Why does the note "at the end" not help here?', a: 'It only answers whether to go to the bottom. Here the person is further up and should stay exactly where they are.' } }
        ]
      },
      {
        title: 'One key, one message',
        body: [
          'One\'s own message is shown at once. After that it comes back in **two** ways: as the answer to sending, and as …',
          { word: ['Echo', '… a report over the live connection that everybody in the chat gets. Nobody knows which comes first.'] },
          { word: ['Key', 'Therefore the device gives the message a key of its own **before** sending. The server passes it on to everybody. All ways lead to the same entry:'] },
          { stepper: 'ways' },
          { play: { id: 'once', title: 'Try it: in any order', js: "function run(order) {\n  const messages = new Map();\n  const put = m => messages.set(m.key, { ...messages.get(m.key), ...m });      // the only door\n  put({ key: 'k1', text: 'Hello', state: 'sending' });\n  const ways = {\n    answer: () => put({ key: 'k1', state: 'sent', seq: 42 }),\n    echo: () => put({ key: 'k1', text: 'Hello', state: 'sent', seq: 42 }),\n  };\n  for (const w of order) ways[w]();\n  return messages.size + ' message, ' + JSON.stringify([...messages.values()]);\n}\nconsole.log(run(['answer', 'echo']));\nconsole.log(run(['echo', 'answer']));\nconsole.log(run(['echo']));                    // the answer was lost on the way", task: 'Let the echo have a new key from the server instead. How many messages are there?' } },
          'The key is also the `key` in React. Since it never changes, the row is not created anew, and nothing flashes.',
          { think: { q: 'Does this key also help when sending twice?', a: 'Yes. If the server gets the same key a second time, it answers with the message that already exists. So "Try again" is safe.' } }
        ]
      },
      {
        title: 'The server decides the order',
        body: [
          'Clocks on devices are wrong, some by minutes. If you sort by their time, an answer may stand before its question.',
          { word: ['Sequence number', 'The server numbers the messages as they come in: 41, 42, 43. By this everybody sorts, and everybody sees the same order.'] },
          'What has no number yet is still on its way and stands at the end:',
          { play: { id: 'sort', title: 'Try it: sort', js: "const messages = [\n  { text: 'my new one', seq: undefined }, { text: 'question', seq: 41 },\n  { text: 'answer', seq: 43 }, { text: 'remark', seq: 42 },\n];\nconst sorted = messages.toSorted((a, b) => (a.seq ?? Infinity) - (b.seq ?? Infinity) || 0);\nconsole.log(sorted.map(m => (m.seq ?? '-') + ' ' + m.text));\n\nlet last = 40;\nfor (const seq of [41, 43]) {\n  if (seq > last + 1) console.log('gap before', seq, ': fetch everything after', last);\n  last = seq;\n}", task: 'What use are the numbers after half a minute without network?' } },
          { think: { q: 'Would one\'s own message then jump if somebody else was quicker?', a: 'Yes, by one place, if theirs has the lower number. This is right, since all then see the same. It rarely happens and is hardly noticed.' } }
        ]
      },
      {
        title: 'Not sent',
        body: [
          'Without network, the message must not disappear. It stays, marked "Not sent", with two buttons: "Try again" (the same key) and "Discard".',
          'One trap: the answer failed, but the echo has arrived. So the message **is** sent. Therefore "failed" must never overwrite "sent":',
          { code: { label: 'The one rule', lang: 'js', src: "catch {\n  if (messages.get(key).state !== 'sent') put({ key, state: 'failed' });\n}" } },
          'For screen readers: the message list gets `role="log"`? That sounds right, but when older ones are loaded, some read all thirty. Better a small separate line with `aria-live` that only receives new messages of others.',
          { demo: 1 },
          { think: { q: 'Where should the text that is being typed live?', a: 'In the input component itself. Otherwise the whole list is drawn with each letter.' } }
        ]
      },
      {
        title: 'Survive a reload',
        body: [
          'The message has the state "Not sent", and somebody reloads the page. Now it is gone, although it was typed. What do large apps do? They keep an **outbox** on the device.',
          { lines: { title: 'an outbox', lang: 'js', rows: [
            ["const box = JSON.parse(localStorage.getItem('outbox') ?? '[]');", 'At the start: what was not sent last time?'],
            ['function send(message) {', 'With the key that never changes.'],
            ['  save([...box, message]);', 'First write it down, then send. In this order nothing is lost.'],
            ['  return api.post(message).then(() => save(box.filter(m => m.key !== message.key)));', 'Arrived: take it out.'],
            ['}', 'If it fails, it simply stays in the box.'],
            ["window.addEventListener('online', sendAll);", 'The network is back: try all of them again, one after the other.']
          ] } },
          'Here you see what the key from the beginning is good for. Perhaps the message did arrive last time and only the answer was lost. When it is sent again with the **same key**, the server recognises it and does not store it twice.',
          { play: { id: 'outbox', title: 'Try it: break at the worst moment', task: 'Let the server ignore the key. How many messages are stored?', js: "const server = new Map();\nlet outbox = [];\nfunction post(message, { answerLost = false } = {}) {\n  if (!server.has(message.key)) server.set(message.key, message.text);   // the same key: only once\n  if (answerLost) throw new Error('no answer');                          // stored, but we do not learn it\n}\nfunction send(message, options) {\n  if (!outbox.some(m => m.key === message.key)) outbox = [...outbox, message];\n  try { post(message, options); outbox = outbox.filter(m => m.key !== message.key); }\n  catch { /* it stays in the outbox */ }\n  console.log('outbox:', outbox.length, '| on the server:', server.size);\n}\nsend({ key: 'k1', text: 'Hello' });\nsend({ key: 'k2', text: 'Are you there?' }, { answerLost: true });\noutbox.forEach(m => send(m));                                             // after the reload" } },
          'In order, one after the other: otherwise "Are you there?" could arrive before "Hello". And with a limit: if the server refuses a message for good, for example because it is too long, do not repeat it for ever. Show it as "Not sent".',
          '`localStorage` is good for a few short texts. For pictures take IndexedDB. And when somebody logs out, empty the box. It contains private messages.',
          { think: { q: 'The event `online` came, but sending still fails. Why?', a: "It only says that there is **some** network, for example the hotel's, whose login page blocks everything. So every attempt can fail, and one needs the outbox nevertheless." } }
        ]
      }
    ],
    deeper: [
      { title: 'After an interruption', body: [
        'When the connection is back, tell the server the last number, and get everything after it. These messages go through the same door, so none is there twice.'
      ] },
      { title: '"… is writing"', body: [
        'Send it at most every few seconds, and let it disappear by itself after about five. Reserve room for it, so that the list does not jump.'
      ] },
      { title: 'Enter and other languages', body: [
        'Enter sends, Shift + Enter makes a new line. But while a character is being put together (Hindi, Japanese), Enter belongs to that. Ask for `event.nativeEvent.isComposing`.'
      ] },
      { title: 'Long histories', body: [
        'With many thousands of messages, draw only the visible ones. A virtual list with "stick to the end" is difficult, so take a library, and test it with the moments of this guide.'
      ] }
    ],
    walk: [
      'The messages, without a page:',
      { code: { label: 'chat-store.js', lang: 'jsx', src: "export function createChat(send, start = []) {\n  const byKey = new Map(start.map(m => [m.key, { state: 'sent', ...m }]));\n  let list = [];\n  const listeners = new Set();\n  function show() {\n    list = [...byKey.values()].sort((a, b) => (a.seq ?? Infinity) - (b.seq ?? Infinity) || 0);\n    for (const tell of listeners) tell();\n  }\n  function put(messages) {                                  // the only door\n    for (const m of messages) byKey.set(m.key, { ...byKey.get(m.key), ...m });\n    show();\n  }\n  async function deliver(key) {\n    put([{ key, state: 'sending' }]);\n    try {\n      const { seq } = await send({ key, text: byKey.get(key).text });\n      put([{ key, seq, state: 'sent' }]);\n    } catch {\n      if (byKey.get(key)?.state === 'sending') put([{ key, state: 'failed' }]);      // never over 'sent'\n    }\n  }\n  show();\n  return {\n    say(text) { const key = crypto.randomUUID(); put([{ key, text, mine: true }]); deliver(key); },\n    retry: deliver,\n    discard(key) { byKey.delete(key); show(); },\n    receive: messages => put(messages.map(m => ({ ...m, state: 'sent' }))),          // live or older\n    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },\n    get: () => list,\n  };\n}" } },
      'And the window:',
      { code: { label: 'Chat.jsx', lang: 'jsx', src: "import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';\nimport { flushSync } from 'react-dom';\n\nfunction Writer({ onSay }) {                                 // typing draws only this\n  const [text, setText] = useState('');\n  function say(e) {\n    e.preventDefault();\n    if (text.trim()) { onSay(text.trim()); setText(''); }\n  }\n  return (\n    <form onSubmit={say}>\n      <label>Message <textarea value={text} onChange={e => setText(e.target.value)}\n        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) say(e); }} /></label>\n      <button>Send</button>\n    </form>\n  );\n}\n\nexport function Chat({ chat, loadOlder }) {\n  const messages = useSyncExternalStore(chat.subscribe, chat.get);\n  const box = useRef(null), list = useRef(null), atEnd = useRef(true), loading = useRef(false);\n  const [seen, setSeen] = useState(messages.at(-1)?.key);\n  const last = messages.at(-1);\n  const fresh = messages.slice(messages.findIndex(m => m.key === seen) + 1).filter(m => !m.mine);\n\n  const toEnd = () => { box.current.scrollTop = box.current.scrollHeight; };\n  useLayoutEffect(() => {                                    // the note is from BEFORE the message\n    if (!atEnd.current) return;\n    toEnd();\n    setSeen(last?.key);\n  }, [last?.key]);\n  useLayoutEffect(() => {                                    // a picture has loaded late\n    const watch = new ResizeObserver(() => { if (atEnd.current) toEnd(); });\n    watch.observe(list.current);\n    return () => watch.disconnect();\n  }, []);\n\n  async function onScroll() {\n    const { scrollTop, scrollHeight, clientHeight } = box.current;\n    atEnd.current = scrollHeight - scrollTop - clientHeight < 80;\n    if (atEnd.current && seen !== last?.key) setSeen(last?.key);\n    if (scrollTop > 100 || loading.current) return;\n    loading.current = true;\n    try {\n      const older = await loadOlder(messages[0]?.seq);\n      if (older.length === 0) return;\n      const finger = list.current.firstElementChild;\n      const before = finger.getBoundingClientRect().top;\n      flushSync(() => chat.receive(older));                  // draw now, so that we can measure\n      box.current.scrollTop += finger.getBoundingClientRect().top - before;\n    } finally {\n      loading.current = false;\n    }\n  }\n  return (\n    <section aria-label=\"Chat\">\n      <div ref={box} onScroll={onScroll} tabIndex={0} role=\"region\" aria-label=\"Messages\"\n        style={{ height: 300, overflowY: 'auto', overflowAnchor: 'none' }}>\n        <ul ref={list}>\n          {messages.map(m => (\n            <li key={m.key} data-state={m.state}>\n              {m.text}\n              {m.state === 'sending' && <small> Sending …</small>}\n              {m.state === 'failed' && (\n                <span role=\"alert\"> Not sent.{' '}\n                  <button onClick={() => chat.retry(m.key)}>Try again</button>\n                  <button onClick={() => chat.discard(m.key)}>Discard</button>\n                </span>\n              )}\n            </li>\n          ))}\n        </ul>\n      </div>\n      {fresh.length > 0 && <button onClick={() => { toEnd(); setSeen(last.key); }}>{fresh.length} new</button>}\n      <p role=\"status\" className=\"sr-only\">{!last?.mine && last?.text}</p>\n      <Writer onSay={text => { atEnd.current = true; chat.say(text); }} />\n    </section>\n  );\n}" } },
      { lines: { title: 'What to notice', lang: 'jsx', rows: [
        ['atEnd.current = true; chat.say(text)', 'After one\'s own message always go to the end.'],
        ["overflowAnchor: 'none'", 'Switches off the correction of the browser. Otherwise two correct.'],
        ['put([...])', 'Answer, live, older ones: all through one door.'],
        ["state === 'sending'", 'Only then may it become "failed".']
      ] } }
    ],
    mistakes: [
      { wrong: 'To the bottom with every message.', right: 'Only if the person was at the end, or wrote it themselves.' },
      { wrong: 'Measuring after the message has been drawn.', right: 'Keep a note while scrolling, before it.' },
      { wrong: 'Older ones: add the difference of the heights.', right: 'Hold on to one message. Below, something may have come too.' },
      { wrong: 'The server gives the message a new key.', right: 'The device gives it, and it stays.' },
      { wrong: 'Sorting by the clock of the device.', right: 'By the number from the server.' },
      { wrong: 'Counting unread messages with `count + 1`.', right: 'Remember the last seen number, and calculate how many are above it. Edits and duplicates then change nothing.' }
    ],
    say: [
      'With each scrolling I note in a ref whether the person is near the end. When a message arrives, I ask this note. If they are reading further up, only a button with a number appears.',
      'For older ones on top I remember the place of one message, draw with `flushSync`, and make up the difference. This is also right if something arrives below at the same moment.',
      'The device gives each message a key before sending. The answer and the live report hit the same entry, no matter which is first. The order comes from the number of the server.',
      'If sending fails, the text stays, with "Try again" and the same key. "Failed" never overwrites "sent".'
    ],
    follow: [
      ['How do you handle an edited or deleted message?', 'It comes through the same door with the same key and a version number. An older version is ignored. Deleted ones leave a short note, so that answers to it can still be understood.'],
      ['How do you test the scrolling?', 'In a real browser with Playwright, since jsdom has no heights: a long message at the end, the same further up, a picture that loads late, older ones on top.'],
      ['What with a streamed answer that grows word by word?', 'The same note. If somebody scrolls up while it is growing, it no longer goes along. The `ResizeObserver` does this without extra code.'],
      ['How would you show "New since your last visit"?', 'Remember the number of the last one read, and draw a line behind it. It is calculated once when opening and does not move while reading.'],
      ['How do you count unread messages?', 'I store only the number of the last seen message. Unread is everything above it that is not from me. The same number goes to the server.'],
      ['What happens to an unsent message when the page is reloaded?', 'It is in an outbox on the device, written before sending. After loading it is sent again with the same key, so the server does not store it twice.']
    ],
    quiz: [
      ['How is the distance to the end calculated?', '`scrollHeight - scrollTop - clientHeight`'],
      ['When is it noted?', 'While scrolling, before a new message.'],
      ['What does `flushSync` do here?', 'It draws at once, so that one can measure.'],
      ['Who gives the key?', 'The device that writes, before sending.'],
      ['What is sorted by?', 'The number from the server, unsent ones last.'],
      ['What if the answer fails, but the echo has arrived?', 'It is sent. "Failed" must not overwrite it.'],
      ['Why is a message written into the outbox before it is sent?', 'If the page is closed in between, it is not lost. The other way round it would be.']
    ],
    takeaways: [
      'Ask before drawing.',
      'Do not move somebody who is reading.',
      'One finger, one difference.',
      'One key through one door.',
      'The text always stays.'
    ],
    figures: [
      {
        id: 'moments', viewBox: '0 0 360 190', title: 'Four difficult moments',
        desc: 'New below, reading above, older on top, own message.',
        caption: 'Each moment has its own rule. The list itself is simple.',
        svg: `${[['new, at the end', 'go along', 'f-green'], ['new, reading above', 'stay, show a button', 'f-yellow'], ['older ones on top', 'keep the place', 'f-blue'], ['own message', 'show once, at once', 'f-grey']].map(([a, b, c], i) => B(4 + (i % 2) * 182, 8 + Math.floor(i / 2) * 92, 172, 80, c, a, b)).join('')}`
      },
      {
        id: 'heights', viewBox: '0 0 360 190', title: 'Three heights',
        desc: 'scrollTop above, clientHeight window, rest below; scrollHeight whole.',
        caption: 'What is left below is the distance to the end.',
        svg: `<rect class="f-grey" x="20" y="6" width="150" height="178" rx="8"/><rect class="f-blue" x="14" y="92" width="162" height="66" rx="6"/>${T(95, 52, 'hidden above', 'd-dim d-small d-mid')}${T(95, 130, 'visible', 'd-bold d-mid')}${T(95, 176, 'rest', 'd-dim d-small d-mid')}${T(196, 52, 'scrollTop: 1590', 'd-text')}${T(196, 130, 'clientHeight: 400', 'd-text')}${T(196, 176, 'rest: 10', 'd-bold')}${T(196, 18, 'scrollHeight: 2000', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'ways', viewBox: '0 0 360 160', title: 'Two ways back',
        desc: 'k1 sending; echo first; answer later; same entry.',
        svg: frames([[0, 'sending …', 'f-grey d-dash', 'At once in the list. The key k1 comes from the device.'], [1, 'sent, no. 42', 'f-green', 'The echo comes over the live connection, before the answer. The key is k1: the same entry.'], [2, 'sent, no. 42', 'f-green', 'The answer comes afterwards. Again k1. Nothing changes, and nothing is there twice.']].map(([n, s, c, t]) => [t, `${B(8, 14, 118, 44, n === 1 ? 'f-yellow' : 'f-grey', 'echo', 'k1')}${B(8, 98, 118, 44, n === 2 ? 'f-yellow' : 'f-grey', 'answer', 'k1')}${n === 1 ? A('M130 40 L192 66') : ''}${n === 2 ? A('M130 116 L192 92') : ''}${B(198, 50, 152, 58, c, 'k1: Hello', s)}`]))
      }
    ],
    demos: [
      {
        title: 'Scroll along or not?',
        intro: 'Let messages come in. Then scroll up and do it again.',
        markup: `<div class="demo-stage"><div class="cs-b" tabindex="0" role="region" aria-label="Messages"></div></div><div class="demo-controls"><button type="button" class="cs-n">New message</button><button type="button" class="cs-l">Long message</button><button type="button" class="cs-o">Load older ones on top</button><label>Rule <select class="cs-m"><option value="note">note from before</option><option value="after">measure afterwards</option><option value="always">always to the end</option></select></label></div><p class="demo-readout cs-r" aria-live="polite"></p>`,
        css: `.cs-b{height:160px;overflow-y:auto;overflow-anchor:none;border:1px solid var(--line);border-radius:6px;padding:6px}.cs-b p{margin:0 0 6px;padding:6px 10px;border-radius:8px;background:var(--card);border:1px solid var(--line)}`,
        js(root, G) {
          const $ = s => root.querySelector(s), b = $('.cs-b'); let hi = 6, lo = 1, end = true; const rest = () => b.scrollHeight - b.scrollTop - b.clientHeight;
          const mk = (n, long) => { const p = document.createElement('p'); p.textContent = 'Message ' + n + (long ? '. This one is long. '.repeat(16) : ''); return p; };
          for (let i = 1; i <= 6; i++) b.append(mk(i)); b.scrollTop = b.scrollHeight; b.addEventListener('scroll', () => { end = rest() < 40; });
          function add(long) { const was = end; b.append(mk(++hi, long)); const m = $('.cs-m').value, go = m === 'always' || (m === 'note' ? was : rest() < 40 + 45); if (go) b.scrollTop = b.scrollHeight; end = rest() < 40; G.put($('.cs-r'), 'Message ' + hi + ': ' + (go ? 'went along.' : 'stayed.') + ' Before it, you were ' + (was ? 'at the end' : 'further up') + '.' + (was && !go ? ' That was wrong!' : !was && go ? ' You were torn away!' : '')); }
          $('.cs-n').addEventListener('click', () => add(false)); $('.cs-l').addEventListener('click', () => add(true));
          $('.cs-o').addEventListener('click', () => { const f = b.firstElementChild, y = f.getBoundingClientRect().top; for (let i = 0; i < 5; i++) b.prepend(mk(--lo)); b.scrollTop += f.getBoundingClientRect().top - y; G.put($('.cs-r'), 'Five older ones on top. What you saw has not moved.'); }); G.put($('.cs-r'), 'You are at the end.');
        },
        read: 'With "measure afterwards": go to the end and send a long message. The rule believes that you had scrolled up.'
      },
      {
        title: 'One message, two ways',
        intro: 'Press the events in any order. How often is the message there?',
        markup: `<div class="demo-controls"><button type="button" data-e="answer">Answer arrives</button><button type="button" data-e="echo">Echo arrives</button><button type="button" data-e="fail">Answer fails</button><button type="button" class="ow-x">Begin again</button><label>Key <select class="ow-k"><option value="1">from the device</option><option value="0">from the server</option></select></label></div><div class="demo-stage"><ul class="ow-l"></ul></div><p class="demo-readout ow-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let L;
          function draw(t) { $('.ow-l').replaceChildren(...[...L].map(([k, s]) => { const li = document.createElement('li'); li.textContent = 'Hello (' + s + ', key ' + k + ')'; return li; })); G.put($('.ow-r'), t + ' ' + (L.size > 1 ? 'It is there twice!' : 'It is there once.')); }
          function reset() { L = new Map([['k1', 'sending …']]); draw('Shown at once.'); }
          for (const b of root.querySelectorAll('[data-e]')) b.addEventListener('click', () => { const e = b.dataset.e, dev = $('.ow-k').value === '1'; if (e === 'answer') { if (!dev && L.has('k1')) L.delete('k1'); L.set(dev ? 'k1' : '501', 'sent'); draw('The answer.'); } else if (e === 'echo') { L.set(dev ? 'k1' : '501', 'sent'); draw('The echo.'); } else if (L.get('k1') === 'sending …') { L.set('k1', 'not sent, try again'); draw('No answer.'); } else draw('No answer, but it is already known to be sent. Nothing changes.'); });
          $('.ow-x').addEventListener('click', reset); $('.ow-k').addEventListener('change', reset); reset();
        },
        read: 'With a key from the server: let the echo come first. For a while the message is there twice, and if the answer fails, for ever.'
      }
    ],
    prereqs: [['infinite-scroll-feed', 'loading more while scrolling'], ['optimistic-add-to-cart-server-actions', 'show first, confirm later'], ['nested-comments', 'your own id as the key']],
    related: ['infinite-scroll-feed', 'design-chat-app', 'ai-chat-ui-state-scroll', 'optimistic-add-to-cart-server-actions', 'virtualized-list-dynamic-heights'],
    staff: [
      '`content-visibility` before a virtual list.',
      'A queue for sending that keeps the order.',
      'Report only the highest number as read.',
      'The reversed list costs the order of reading.'
    ],
    sources: [
      ['MDN: overflow-anchor', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-anchor'],
      ['W3C: CSS Scroll Anchoring', 'https://drafts.csswg.org/css-scroll-anchoring/'],
      ['React: flushSync', 'https://react.dev/reference/react-dom/flushSync'],
      ['React: useLayoutEffect', 'https://react.dev/reference/react/useLayoutEffect'],
      ['MDN: ResizeObserver', 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver'],
      ['MDN: log role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/log_role'],
      ['MDN: isComposing', 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing']
    ],
    portal: {
      good: ['Note in a ref while scrolling whether the person is at the end, so **before** the new message is drawn. Measuring afterwards fails with long messages. One\'s own messages always scroll. For older ones on top: remember the place of one message, `flushSync`, and make up the difference.', 'The writing device gives each message one key, and the server passes it on. The optimistic entry, the answer and the live report hit the same entry in any order. Sort by the number of the server, unsent ones last. "Failed" never overwrites "sent".'],
      code: { lang: 'jsx', tags: ['scroll', 'optimistic', 'chat', 'machine coding'], src: "const atEnd = useRef(true);                    // from BEFORE the new message\nconst onScroll = () => { atEnd.current = box.scrollHeight - box.scrollTop - box.clientHeight < 80; };\nuseLayoutEffect(() => { if (atEnd.current) box.scrollTop = box.scrollHeight; }, [last.key]);\n\nasync function older() {\n  const page = await loadOlder(messages[0].seq);\n  const finger = list.firstElementChild, before = finger.getBoundingClientRect().top;\n  flushSync(() => chat.receive(page));\n  box.scrollTop += finger.getBoundingClientRect().top - before;\n}\n// the only door: byKey.set(m.key, { ...byKey.get(m.key), ...m })" }
    }
  });
})();
