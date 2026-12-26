(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: five visible rows [text, colour], then distance and the counter.
  const fr = (rows, dist, fresh, note, k = 'd-dim') => `${rows.map(([t, c = 'f-grey'], i) => B(14, 12 + i * 33, 330, 28, c, [t, R])).join('')}${T(458, 26, 'pixels to the end', S + ' d-mid')}${B(384, 36, 148, 40, dist === '0' ? 'f-green' : 'f-orange', [dist, 'd-mono d-bold'])}${T(630, 26, 'button', S + ' d-mid')}${B(556, 36, 148, 40, fresh ? 'f-yellow' : 'f-none', [fresh || 'none', fresh ? 'd-bold d-small' : S])}${T(544, 128, note, k + ' d-small d-mid')}`;

  registerGuide('chat-ui-autoscroll-optimistic', {
    schema: 2,
    id: 'chat-ui-autoscroll-optimistic', track: 'extras', order: 13, level: 'Hard',
    title: 'Chat UI: message list, auto-scroll and optimistic send',
    concepts: ['react', 'ui', 'async', 'ux'],
    verified: '2026-12-25',
    goal: 'In Fernwick, forty people are looking for a comet, and they write to each other in a chat. Elowen is reading a message from an hour ago. Every time somebody writes, the page tears her down to the end. When she loads older ones, she loses her place. And her own "Look up!" stands there twice. By the end of this guide you will be able to build a message list that scrolls only when it should, that keeps the place exactly when something is added on top, and that shows each message once, no matter which way it came.',
    question: ['Build a chat: a list of messages that goes along at the end, loads older ones at the top, and shows one\'s own messages at once, before the server has answered.'],
    ask: [
      'When may the list **scroll by itself**, and how do you find out?',
      'Thirty older messages are added on top. How does the place stay **exactly** the same?',
      'One\'s own message comes back in **two ways**. How do you prevent it from standing there twice?',
      'What does the page show if a message could **not** be sent?'
    ],
    plain: 'New messages come in at the bottom, old ones are loaded at the top, and somebody is reading in the middle. How do you leave this person in peace?',
    expects: [
      'That you know whether somebody was at the end **before** the new message was drawn.',
      'That you hold on to one **message** when loading older ones, not to a height.',
      'That each message has a **key** from the device that wrote it.',
      'That the order comes from the **server**, and what is unsent stands at the end.',
      'That loading old messages does not make a screen reader read them all out.'
    ],
    words: [
      ['`scrollTop`', 'How many pixels have been scrolled away at the top.'],
      ['`scrollHeight`', 'The height of the whole content.'],
      ['`clientHeight`', 'The height of the visible part.'],
      ['Distance to the end', '`scrollHeight - scrollTop - clientHeight`.'],
      ['At the end', 'This distance is small, for instance less than 80 pixels.'],
      ['Scroll anchoring', 'The browser itself keeps the place if something above changes.'],
      ['Key', 'A random id that the sender\'s device gives to a message.'],
      ['Sequence number', 'A number from the server, one more for each message. It gives the order.'],
      ['Live connection', 'A WebSocket or something like it. Messages come without being asked for.'],
      ['Echo', 'One\'s own message comes back through the live connection.'],
      ['Optimistic', 'Show it at once, confirm it later.'],
      ['`flushSync`', 'Makes React draw now and not in a moment.'],
      ['`ResizeObserver`', 'Reports when an element gets another size.'],
      ['Live region', 'Text that a screen reader reads out by itself.']
    ],
    prereqs: [['infinite-scroll-feed', 'loading more while scrolling'], ['optimistic-add-to-cart-server-actions', 'show first, confirm later'], ['nested-comments', 'our own id as the key']],
    analogy: {
      title: 'the roll of paper on the hill',
      paras: [
        'On the hill above Fernwick lies a long roll of paper on a table. Everybody who sees something writes a line at the bottom. Elowen stands at the bottom and reads along, and the paper is pulled on for her with each new line. Then she walks up, because she wants to read something from before. Now **nobody** may pull the paper. A small flag at the bottom says "3 new lines", and she comes back when she wants to.',
        'Then Tobias glues a piece with older lines on at the top. The paper gets longer upwards. If one looked only at the length, one would have to calculate. It is simpler to put a finger on the line that one is reading, and to push the paper until the line is under the finger again.'
      ]
    },
    figures: [
      {
        id: 'before', viewBox: '0 0 720 212', title: 'Was she at the end? Ask before, not after',
        desc: 'Elowen is at the end, distance 0. A message of 300 pixels arrives. If the distance is measured before it is drawn, it is 0, and the list goes along. If it is measured afterwards, it is 300, and the list believes that she is reading further up.',
        caption: 'Measured **too late**, a long message looks as if she had scrolled up. The list stops following.',
        svg: `${T(14, 52, 'before', 'd-bold d-small')}${B(90, 30, 130, 36, 'f-green', ['distance 0', R])}${A('M220 48 H292')}${B(296, 24, 180, 48, 'f-grey', ['a message of 300 px', R], ['is drawn', S])}${A('M476 48 H536', '-good')}${B(540, 30, 166, 36, 'f-green', ['goes to the end', 'd-bold d-small'])}
          ${T(14, 142, 'after', 'd-bold d-small')}${B(90, 114, 180, 48, 'f-grey', ['a message of 300 px', R], ['is drawn', S])}${A('M270 138 H342')}${B(346, 120, 130, 36, 'f-red', ['distance 300', R])}${A('M476 138 H536', '-bad')}${B(540, 120, 166, 36, 'f-red', ['stays where it is', 'd-bold d-small'])}${T(360, 196, 'the same person, the same message, two answers', S + ' d-mid')}`
      },
      {
        id: 'finger', viewBox: '0 0 720 226', title: '30 older ones on top, and 1 new one below at the same time',
        desc: 'Before: 20 messages of 40 pixels, scrolled by 80. Afterwards there are 51. Right would be 80 plus 30 times 40, so 1,280. The formula with the height adds everything, also the new one below: 1,320, so 40 too much. With the finger on message 103, it is 1,280.',
        caption: 'The height grows at **both** ends. Only one of them pushes the place away.',
        svg: `${T(360, 22, 'scrollTop was 80', S + ' d-mid')}${B(14, 40, 330, 62, 'f-grey', ['scrollTop + new height - old height', M], ['80 + 2,040 - 800', S])}${A('M344 71 H416')}${B(420, 46, 130, 50, 'f-red', ['1,320', 'd-mono d-bold'])}${T(566, 76, '40 px too far', 'd-bad d-small')}${B(14, 122, 330, 62, 'f-grey', ['push message 103 back to its place', R], ['80 + 30 * 40', S])}${A('M344 153 H416', '-good')}${B(420, 128, 130, 50, 'f-green', ['1,280', 'd-mono d-bold'])}${T(566, 158, 'exactly there', 'd-good d-small')}${T(360, 214, 'every message is 40 px high here', S + ' d-mid')}`
      },
      {
        id: 'key', viewBox: '0 0 720 210', title: 'Three ways in, one message',
        desc: 'Look up! is entered by the device itself with key a7 and the state sending. The answer to the request brings a7 and number 122. The live connection also brings a7 and number 122. All three go into the same place in the map, a7. The order in which they arrive does not matter.',
        caption: 'The live connection is often **quicker** than the answer. With the key, nobody has to care.',
        svg: `${[['typed here', "a7, 'Look up!'", 14], ['answer to the request', 'a7, number 122', 74], ['live connection', 'a7, number 122', 134]].map(([t, d, yy]) => `${B(14, yy, 250, 48, 'f-blue', [t, 'd-bold d-small'], [d, M])}${A(`M264 ${yy + 24} L376 ${yy === 14 ? 86 : yy === 74 ? 98 : 110}`)}`).join('')}${B(380, 68, 150, 60, 'f-yellow', ['Map', 'd-bold d-small'], ["place 'a7'", M])}${A('M530 98 H572', '-good')}${B(576, 68, 130, 60, 'f-green', ['one row', 'd-bold d-small'], ['always the same', S])}${T(455, 160, 'there is only one place', S + ' d-mid')}`
      },
      {
        id: 'order', viewBox: '0 0 720 196', title: 'Who gives the order?',
        desc: 'Elowen writes Look up! at 21:04, but her clock is two minutes slow and says 21:02. Tobias had written before that, but his message arrives later. With the clocks of the devices, the order is wrong. With the number from the server: 121 Tobias, 122 Elowen. Without a number yet: at the end.',
        caption: 'Clocks of devices are wrong. The **server** counts, and everybody sees the same order.',
        svg: `${T(180, 24, 'by the clocks of the devices', 'd-bold d-small d-mid')}${B(14, 38, 330, 38, 'f-red', ['21:02  Elowen: Look up!', R])}${B(14, 82, 330, 38, 'f-red', ['21:03  Tobias: any news?', R])}${T(180, 146, 'her clock is two minutes slow', 'd-bad d-small d-mid')}${T(540, 24, 'by the number from the server', 'd-bold d-small d-mid')}${B(376, 38, 330, 38, 'f-green', ['121  Tobias: any news?', R])}${B(376, 82, 330, 38, 'f-green', ['122  Elowen: Look up!', R])}${B(376, 126, 330, 38, 'f-none', ['no number yet: sending', S])}${T(540, 188, 'unsent ones stand at the end', S + ' d-mid')}`
      },
      {
        id: 'voice', viewBox: '0 0 720 170', title: 'What a screen reader reads out',
        desc: 'With role log and aria-live on the list, loading older messages reads out 30 old ones. With aria-live off on the list and a small status text of its own, only the newest message by somebody else is read out.',
        caption: '`role="log"` is a live region **by itself**. It does not know that the thirty are old.',
        svg: `${T(14, 50, 'the list is live', 'd-bold d-small')}${B(180, 24, 170, 44, 'f-grey', ['30 older ones', R])}${A('M350 46 H412', '-bad')}${B(416, 24, 290, 44, 'f-red', ['reads out 30 old messages', 'd-bold d-small'])}${T(14, 124, 'a text of its own', 'd-bold d-small')}${B(180, 98, 170, 44, 'f-grey', ['30 older, 1 new', R])}${A('M350 120 H412', '-good')}${B(416, 98, 290, 44, 'f-green', ['"Tobias: any news?"', 'd-bold d-small'])}`
      }
    ],
    steppers: [{
      id: 'night', viewBox: '0 0 720 178', title: 'A quarter of an hour with Elowen',
      desc: 'Seven frames with the five visible messages, the distance to the end and the button. 1: at the end, 116 to 120. 2: 121 arrives, the list goes along. 3: she scrolls up to 105 to 109, distance 480. 4: two new ones arrive, nothing moves, button 2 new below. 5: older ones are loaded, nothing moves. 6: she writes Look up!, the list goes to the end. 7: it has number 124.',
      svg: `<g class="step-frame" data-caption="Step 1: Elowen is at the end. The distance is 0, so she wants to read along.">${fr([['116'], ['117'], ['118'], ['119'], ['120  Tobias: cloudy here']], '0', '', 'she reads along')}</g>
        <g class="step-frame" data-caption="Step 2: message 121 arrives. She was at the end before, so the list goes on by one.">${fr([['117'], ['118'], ['119'], ['120  Tobias: cloudy here'], ['121  Tobias: any news?', 'f-green']], '0', '', 'goes along', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: she scrolls up to read something from before. 12 messages lie below, 480 pixels. From now on, the list leaves her in peace.">${fr([['105'], ['106'], ['107  the map with the best places', 'f-blue'], ['108'], ['109']], '480', '', 'she is reading')}</g>
        <g class="step-frame" data-caption="Step 4: two new messages arrive. Nothing moves. Only the button appears and counts.">${fr([['105'], ['106'], ['107  the map with the best places', 'f-blue'], ['108'], ['109']], '560', '2 new below', 'nothing moves', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: she loads older ones. 30 messages are added on top. The one with the map is still in exactly the same place.">${fr([['105'], ['106'], ['107  the map with the best places', 'f-blue'], ['108'], ['109']], '560', '2 new below', 'the finger is on 107', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: she sees the comet and writes: Look up! Whoever writes wants to see it, so the list goes to the end. The message is there at once, still without a number.">${fr([['120  Tobias: cloudy here'], ['121  Tobias: any news?'], ['122'], ['123'], ['You: Look up!  sending', 'f-yellow']], '0', '', 'one\'s own: always to the end')}</g>
        <g class="step-frame" data-caption="Step 7: the live connection brings the message back with number 124, and shortly after that comes the answer. It is one row, and always the same one.">${fr([['120  Tobias: cloudy here'], ['121  Tobias: any news?'], ['122'], ['123'], ['124  You: Look up!', 'f-green']], '0', '', 'once, not twice', 'd-good')}</g>`
    }],
    bigPicture: [
      'A chat is a list that grows at both ends while somebody is reading in it. All the difficulties come from this. The rule is short: **the page moves only if the person wants it to**. They want it if they are at the end, or if they have just written something. In all other cases, what they are looking at stays where it is.',
      'Behind it is a second list, that of the messages. Each one can arrive in three ways: typed here, as the answer of the server, and through the live connection. And it can fail. So that this does not become a tangle, everything goes through **one** door, sorted by the key.',
      { figure: 'key' }
    ],
    stepsIntro: ['The chat of the comet watchers in Fernwick. Elowen is at the computer, Tobias writes from the hill. In the examples each message is 40 pixels high and the box shows 200. The six tests ran in jsdom with React 19.3.1. There is no layout there, so the heights were calculated by a small stand-in. Smoothness and real fingers have to be tried on a device.'],
    steps: [
      {
        title: 'remember whether somebody is at the end',
        body: [
          { figure: 'before' },
          'With each scrolling, we write down whether the distance to the end is small. That is a ref, not state, since nobody has to draw because of it. When a message comes, this note is asked. It says how it was **before** the new message.',
          'Many calculate the distance only after drawing. This goes well with short messages. With a long one or with a picture, the distance is suddenly 300, and the list believes that somebody is reading further up. In the test, exactly this happened.',
          'Why 80 pixels and not 0? Fingers and zoomed pages rarely hit the end exactly. Often half a pixel is missing.'
        ]
      },
      {
        title: 'go along, but only then',
        body: [
          'A `useLayoutEffect` sets `scrollTop` to the end after new messages, if the note says yes. It runs before the picture is shown, so nothing flickers. If the note says no, only a button appears: "2 new below".',
          'If one writes something oneself, the note is set to yes. Whoever sends a message wants to see it.',
          'Do not use `behavior: \'smooth\'` here. While it is gliding, the browser reports intermediate places. The note is then set to no, and with the next message, the list stops following.'
        ]
      },
      {
        title: 'think of what grows later',
        body: [
          'A picture has no height until it is loaded. The list goes to the end, then the picture appears and pushes everything down by 300 pixels. A `ResizeObserver` on the list notices this and goes to the end again, if the note says yes.',
          'The same observer on the box helps if the keyboard of a phone appears, or if the field for writing gets higher. Even better is to know the size of pictures beforehand: send width and height along and reserve the space.'
        ]
      },
      {
        title: 'older ones on top: put a finger on it',
        body: [
          { figure: 'finger' },
          'The well-known formula adds the difference of the heights. It is right as long as something changes only on top. If a new message arrives below in the same moment, or if the line "Loading ..." disappears, it is wrong by just that amount.',
          'It is safer to remember a **message**: where is its upper edge now? Then draw, look again, and make up the difference. `flushSync` makes sure that drawing really happens in between.',
          { callout: { kind: 'version', paras: ['Browsers have learned to hold the place themselves: scroll anchoring. Since September 2026 all the large ones can do it. But not if somebody is at the very top, at `scrollTop` 0, and this is exactly where people press "Older messages". The formula with the heights then corrects a second time in all other cases. The finger does not, because according to the specification, the browser makes up its part before `getBoundingClientRect` answers.'] } }
        ]
      },
      {
        title: 'show one\'s own at once, with a key',
        body: [
          'When writing, the device makes a random key. With it, the message goes into the map, and with it, it goes to the server. The server sends the key along to **everybody**. So it is the same in the answer, in the live connection and in the history, and no comparison with "id or temporary id" is needed.',
          'The key is also the `key` in React. The row stays the same from "sending" up to "sent".',
          { stepper: 'night' }
        ]
      },
      {
        title: 'let the server decide the order',
        body: [
          { figure: 'order' },
          'The server gives each message a number, one more each time. By this we sort. What has no number yet stands at the end. If Tobias was a little quicker, one\'s own message slips down by one when the number arrives. That is right, for this is how all others see it.',
          'The number helps in a second case as well. If the connection was gone, one asks for "everything after 122". And if after 122 comes 125, one knows that two are missing.'
        ]
      },
      {
        title: 'if it does not arrive',
        body: [
          'The text stays, with "not sent" and two buttons: try again, discard. With the second attempt the **same** key goes along. Perhaps the message had arrived and only the answer got lost.',
          'This case is worth a test: the live connection has already brought the message, and then the request fails after all. Then it has to stay "sent". So the state "failed" may never overwrite "sent".'
        ]
      }
    ],
    stepsAfter: [
      { figure: 'voice' },
      'So the list gets `aria-live="off"`, and a hidden line next to it says only what is really new. If very much is being written, collect it: "5 new messages" is better than five texts one after the other.',
      'And the field for writing? It is a component of its own, with its own state. Otherwise all messages are looked at with each letter. Enter sends, Shift and Enter makes a new line, and as long as `isComposing` is true, Enter belongs to the input method. If this is missing, people in Japan send half words. On a phone, Enter should make a new line, since there is a button for sending.',
      'If the time gets short: the note, the finger, the key. These are the three things an interviewer looks for. The rest can be said in a sentence each.'
    ],
    staffIntro: 'A staff-level answer adds four points: very long chats, sending when offline, what "read" means, and the reversed list.',
    staffPoints: [
      { title: 'Ten thousand messages', body: [
        'If somebody scrolls up for an hour, thousands of rows are in the page. A virtual list helps, but in a chat it is especially hard: the heights are unknown, it grows at the top, and it should stick to the end. Try the simple things first. `content-visibility: auto` on groups of 50 messages takes most of the work off the browser.',
        'Another way is to throw away what is far below while somebody is at the top, and to load it again when they come back. The button "to the end" then does not scroll through everything, it loads the end anew.'
      ] },
      { title: 'Sending without a connection', body: [
        'If somebody writes three messages in a tunnel, they should go out later, **in this order**. So a queue that sends one after the other and stops at the first failure. So that it survives closing the page, it is kept in IndexedDB. The keys make sure that nothing arrives twice.',
        { callout: { kind: 'staff', paras: ['Do not wait for ever. A message "I\'ll be there in 5 minutes" that arrives the next day does harm. After some time, ask whether it should still be sent.'] } }
      ] },
      { title: 'What does "read" mean?', body: [
        'We count as seen what was there when somebody was at the end. A stricter rule also asks whether the window is visible, `document.visibilityState`. Otherwise everything is read while the tab lies in the background all night.',
        'Send only the highest number to the server, "read up to 122", and not each message. Then it does not matter if one of these reports gets lost. And the number may only go up.'
      ] },
      { title: 'The reversed list', body: [
        '`flex-direction: column-reverse` puts the beginning at the bottom. The browser then stays at the end by itself, without a line of JavaScript. This is tempting and works well for simple chats.',
        'The price: the order in the document is the wrong way round. A screen reader reads the newest first, and Tab goes from the bottom to the top. And selecting text over several messages feels strange. For a support window with twenty messages, one can discuss it. For a real chat, I would not.'
      ] }
    ],
    walks: [
      { label: 'store.js: one door for all messages', lang: 'js',
        code: `// store.js: every message has a key from the device that wrote it. By this key, everybody recognises it
export function createChat({ me, send }) {
  const byKey = new Map();
  let messages = [];
  const listeners = new Set();
  const late = Infinity;                                       // without a number from the server: at the end

  function publish() {
    messages = [...byKey.values()].sort((a, b) => (a.seq ?? late) - (b.seq ?? late) || a.made - b.made);
    listeners.forEach(tell => tell());
  }
  // from the answer, from the live connection, from the history: always the same way in
  function add(incoming) {
    for (const m of incoming) byKey.set(m.key, { ...byKey.get(m.key), ...m, state: 'sent' });
    publish();
  }
  function mark(key, state) {
    if (byKey.get(key)?.state === 'sent') return;              // the live connection was quicker than the answer
    byKey.set(key, { ...byKey.get(key), state });
    publish();
  }
  async function deliver(key) {
    mark(key, 'sending');
    const { text } = byKey.get(key);
    try { add([await send({ key, text })]); } catch { mark(key, 'failed'); }
  }

  return {
    me, add,
    write(text) {
      const key = crypto.randomUUID();
      byKey.set(key, { key, by: me, text, made: performance.now() });
      deliver(key);
    },
    again: deliver,
    drop(key) { byKey.delete(key); publish(); },
    get: () => messages,
    last: () => messages.findLast(m => m.seq !== undefined)?.seq ?? 0,       // after a break: everything after this
    subscribe(tell) { listeners.add(tell); return () => listeners.delete(tell); }
  };
}`,
        notes: [
          '`add` does not ask where a message comes from. Loading the same page of the history twice does no harm either.',
          'Without a number, `seq` counts as infinite. If two have none, the time of writing on this device decides. That is safe, because both are from the same clock.'
        ] },
      { label: 'Chat.jsx: the note, the finger, the field', lang: 'jsx',
        code: `import { memo, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

const near = 80;                                               // pixels: this is still "at the end"

export function Chat({ chat, loadOlder }) {
  const messages = useSyncExternalStore(chat.subscribe, chat.get, chat.get);
  const box = useRef(null);
  const list = useRef(null);
  const atEnd = useRef(true);                                  // as it was BEFORE anything new came
  const [seen, setSeen] = useState(() => chat.last());
  const [loading, setLoading] = useState(false);

  const toEnd = () => { box.current.scrollTop = box.current.scrollHeight; };
  const fresh = messages.filter(m => m.by !== chat.me && m.seq > seen);

  function onScroll() {
    const { scrollHeight, scrollTop, clientHeight } = box.current;
    atEnd.current = scrollHeight - scrollTop - clientHeight < near;
    if (atEnd.current) setSeen(chat.last());
  }
  useLayoutEffect(() => {
    if (!atEnd.current) return;                                // somebody is reading further up: leave them alone
    toEnd();
    setSeen(chat.last());
  }, [messages]);
  useEffect(() => {                                            // a picture has loaded, the window got lower
    const watch = new ResizeObserver(() => { if (atEnd.current) toEnd(); });
    watch.observe(list.current);
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  async function older() {
    setLoading(true);
    const page = await loadOlder(messages[0].seq);
    const first = list.current.querySelector('li');            // stays in the same place on the screen
    const before = first.getBoundingClientRect().top;
    flushSync(() => { chat.add(page); setLoading(false); });
    box.current.scrollTop += first.getBoundingClientRect().top - before;
  }

  return (
    <section aria-label="Chat">
      <div ref={box} className="box" tabIndex={0} role="log" aria-label="Messages" aria-live="off" onScroll={onScroll}>
        <button type="button" disabled={loading || messages.length === 0} onClick={older}>Older messages</button>
        <ul ref={list}>
          {messages.map(m => <Message key={m.key} m={m} mine={m.by === chat.me} chat={chat} />)}
        </ul>
      </div>
      <p role="status" className="visually-hidden">{messages.at(-1)?.by !== chat.me && messages.at(-1) ? \`\${messages.at(-1).by}: \${messages.at(-1).text}\` : ''}</p>
      {fresh.length > 0 && <button type="button" onClick={toEnd}>{fresh.length} new below</button>}
      <Composer onSend={text => { atEnd.current = true; chat.write(text); }} />
    </section>
  );
}

const Message = memo(function Message({ m, mine, chat }) {
  return (
    <li className={mine ? 'mine' : ''} aria-busy={m.state === 'sending'}>
      <b>{mine ? 'You' : m.by}</b> <span>{m.text}</span>
      {m.state === 'sending' && <small> sending…</small>}
      {m.state === 'failed' && (
        <small> not sent <button type="button" onClick={() => chat.again(m.key)}>Try again</button>
          <button type="button" onClick={() => chat.drop(m.key)}>Discard</button></small>
      )}
    </li>
  );
});

function Composer({ onSend }) {
  const [text, setText] = useState('');                        // here, so that typing does not draw the messages
  function submit() { if (text.trim()) { onSend(text.trim()); setText(''); } }
  return (
    <form onSubmit={e => { e.preventDefault(); submit(); }}>
      <textarea aria-label="Message" rows={1} value={text} onChange={e => setText(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }} />
      <button>Send</button>
    </form>
  );
}`,
        notes: [
          '`atEnd` is a ref. As state it would arrive one drawing too late, and be drawn with each scrolling.',
          '`useSyncExternalStore` draws at once when the store changes. `flushSync` is there because of `setLoading`, so that both happen in one go.',
          '`Message` is `memo`. With a new message, only that one is drawn, since all the others are the same objects.'
        ] },
      { label: 'Chat.test.jsx: six tests', lang: 'jsx',
        code: `import { render, screen, cleanup, act, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createChat } from './store';
import { Chat } from './Chat';

afterEach(cleanup);
let grown;
beforeEach(() => { grown = []; globalThis.ResizeObserver = class { constructor(f) { grown.push(f); } observe() {} disconnect() {} }; });

const said = (seq, by = 'Tobias', text = \`message \${seq}\`) => ({ key: \`k\${seq}\`, seq, by, text });
const from = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => said(a + i));
const settle = () => act(() => new Promise(r => setTimeout(r)));

// a server that answers when we say so
function hand() {
  const calls = [];
  return { calls, send: m => new Promise((ok, no) => calls.push({ ...m, ok, no })) };
}
// jsdom has no layout: each message is 40 px high (or \`tall\`), the box shows 200
function setup({ count = 20, loadOlder } = {}) {
  const server = hand();
  const chat = createChat({ me: 'Elowen', send: server.send });
  chat.add(from(101, 100 + count));
  const tall = new Map();
  const height = li => tall.get(li.querySelector('span').textContent) ?? 40;
  const proto = Object.getOwnPropertyDescriptors(HTMLElement.prototype);
  let top = 0;
  const box = () => screen.getByRole('log');
  const total = () => [...box().querySelectorAll('li')].reduce((n, li) => n + height(li), 0);
  Object.defineProperties(HTMLElement.prototype, {
    scrollHeight: { configurable: true, get: total },
    clientHeight: { configurable: true, get: () => 200 },
    scrollTop: { configurable: true, get: () => top, set(v) { top = Math.max(0, Math.min(v, total() - 200)); } }
  });
  const rect = HTMLLIElement.prototype.getBoundingClientRect;
  HTMLLIElement.prototype.getBoundingClientRect = function () { let y = -top; for (const li of this.parentElement.children) { if (li === this) break; y += height(li); } return { top: y }; };
  render(<Chat chat={chat} loadOlder={loadOlder} />);
  const undo = () => { for (const k of ['scrollHeight', 'clientHeight', 'scrollTop']) { if (proto[k]) Object.defineProperty(HTMLElement.prototype, k, proto[k]); else delete HTMLElement.prototype[k]; } HTMLLIElement.prototype.getBoundingClientRect = rect; };
  return {
    chat, server, tall, undo, user: userEvent.setup(), top: () => top, end: () => total() - 200,
    scroll(v) { act(() => { box().scrollTop = v; fireEvent.scroll(box()); }); },
    receive: (...m) => act(() => chat.add(m))
  };
}

test('at the end it goes along, also with a very tall message', () => {
  const t = setup();
  expect(t.top()).toBe(600);
  t.tall.set('a long story', 300);
  t.receive(said(121, 'Tobias', 'a long story'));
  expect(t.top()).toBe(t.end());                                    // measured afterwards, 300 px would be "too far up"
  act(() => { t.tall.set('a long story', 500); grown.forEach(f => f()); });   // its picture has loaded
  expect(t.top()).toBe(t.end());
  t.undo();
});

test('reading further up: nothing moves, and the button counts', async () => {
  const t = setup();
  t.scroll(200);
  t.receive(said(121), said(122));
  t.receive(said(123, 'Elowen'));                                   // written on her phone: nothing new for her
  expect(t.top()).toBe(200);
  await t.user.click(screen.getByRole('button', { name: '2 new below' }));
  t.scroll(t.top());
  expect(t.top()).toBe(t.end());
  expect(screen.queryByRole('button', { name: /new below/ })).toBeNull();
  t.undo();
});

test('older ones on top: the same message stays in the same place, even if something arrives below', async () => {
  let t;
  const loadOlder = vi.fn(async () => { t.chat.add([said(121)]); return from(71, 100); });
  t = setup({ loadOlder });
  t.scroll(80);
  const li = screen.getByText('message 103').closest('li');
  const before = li.getBoundingClientRect().top;
  await t.user.click(screen.getByRole('button', { name: 'Older messages' }));
  await settle();
  expect(loadOlder).toHaveBeenCalledWith(101);
  expect(screen.getAllByRole('listitem')).toHaveLength(51);
  expect(li.getBoundingClientRect().top).toBe(before);
  t.undo();
});

test('one\\'s own message: visible at once, goes to the end, and is there only once', async () => {
  const t = setup();
  t.scroll(0);
  await t.user.type(screen.getByLabelText('Message'), 'Look up!{Enter}');
  expect(t.top()).toBe(t.end());
  const row = screen.getByText('Look up!').closest('li');
  expect(row.textContent).toMatch('sending');
  const { key } = t.server.calls[0];
  t.receive({ key, seq: 122, by: 'Elowen', text: 'Look up!' });     // the live connection is quicker
  t.receive(said(121));                                             // and this one was before it
  act(() => t.server.calls[0].ok({ key, seq: 122, by: 'Elowen', text: 'Look up!' }));
  await settle();
  expect(screen.getAllByText('Look up!')).toHaveLength(1);
  expect(screen.getByText('Look up!').closest('li')).toBe(row);     // the same row all the time
  expect(screen.getAllByRole('listitem').slice(-2).map(li => li.querySelector('span').textContent)).toEqual(['message 121', 'Look up!']);
  t.undo();
});

test('not sent: the text stays, and the second attempt has the same key', async () => {
  const t = setup();
  await t.user.type(screen.getByLabelText('Message'), 'Look up!{Enter}');
  act(() => t.server.calls[0].no(new Error('offline')));
  await settle();
  const row = screen.getByText('Look up!').closest('li');
  expect(row.textContent).toMatch('not sent');
  await t.user.click(within(row).getByRole('button', { name: 'Try again' }));
  expect(t.server.calls[1].key).toBe(t.server.calls[0].key);
  t.receive({ key: t.server.calls[1].key, seq: 121, by: 'Elowen', text: 'Look up!' });
  act(() => t.server.calls[1].no(new Error('timeout')));            // the answer got lost, but it had arrived
  await settle();
  expect(row.textContent).toBe('You Look up!');
  t.undo();
});

test('Enter sends, Shift + Enter and an input method do not', async () => {
  const t = setup();
  const field = screen.getByLabelText('Message');
  await t.user.type(field, 'hello');
  fireEvent.keyDown(field, { key: 'Enter', isComposing: true });
  fireEvent.keyDown(field, { key: 'Enter', shiftKey: true });
  expect(t.server.calls).toHaveLength(0);
  fireEvent.keyDown(field, { key: 'Enter' });
  expect(t.server.calls).toHaveLength(1);
  expect(field.value).toBe('');
  fireEvent.keyDown(field, { key: 'Enter' });
  expect(t.server.calls).toHaveLength(1);                           // empty
  t.undo();
});`,
        notes: [
          'The small layout in `setup` is enough: each message has a height, `scrollTop` has its limits, and an edge is a sum. With it, one can check places to the pixel.',
          'Eleven parts were broken on purpose, among them measuring too late, the formula with the heights and the missing key. One, counting one\'s own messages, went unnoticed at first, and the test got another line. Vitest and Testing Library were replaced by a small stand-in.'
        ] },
      { label: 'three versions that nearly work', lang: 'js',
        code: `// 1. always to the end
useEffect(() => { end.current.scrollIntoView(); }, [messages]);
//    tears everybody away who is reading further up

// 2. measured after drawing
useLayoutEffect(() => {
  const far = box.scrollHeight - box.scrollTop - box.clientHeight;
  if (far < 80) toEnd();
}, [messages]);
//    a message of 300 px: far is 300, and the list stops following

// 3. difference of the heights
const old = box.scrollHeight;
flushSync(() => add(older));
box.scrollTop += box.scrollHeight - old;
//    one new message of 40 px below in the same moment: 1,320 instead of 1,280`,
        notes: [
          'Each of the three passes a short try. They fail with a long text, with a picture, or if two things happen at once.'
        ] }
    ],
    demos: [
      {
        title: 'The comet watchers of Fernwick',
        intro: 'Scroll up a little and let Tobias write. Load older ones. Write something yourself, also without a connection.',
        markup: `<div class="demo-controls"><button type="button" class="ch-tobias">Tobias writes</button><button type="button" class="ch-long">Tobias tells a long story</button><label><input type="checkbox" class="ch-off"> no connection</label><label><input type="checkbox" class="ch-always"> always jump to the end</label></div>
          <div class="demo-stage"><div class="ch-box" role="log" aria-label="Messages" aria-live="off" tabindex="0"><button type="button" class="ch-older">Older messages</button><ul class="ch-list"></ul></div><button type="button" class="ch-new" hidden></button><form class="ch-form"><input type="text" class="ch-text" aria-label="Message" value="Look up!" autocomplete="off"><button>Send</button></form></div><p class="demo-readout ch-read" aria-live="polite"></p>`,
        css: '.ch-box{height:230px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:8px}.ch-list{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}.ch-list li{padding:7px 10px;border-radius:12px;background:rgba(127,140,170,.16);max-width:82%;justify-self:start}.ch-list li.ch-mine{justify-self:end;background:rgba(70,140,220,.26)}.ch-list li.ch-wait{opacity:.7}.ch-list small{display:block;margin-top:3px}.ch-list .ch-no{color:#ff9d9d}.ch-form{display:flex;gap:8px;margin-top:8px}.ch-form input{flex:1;font:inherit;min-width:0}.ch-new{margin-top:8px}:root[data-theme="light"] .ch-list .ch-no{color:#a11d1d}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.ch-box'), list = $('.ch-list'), byKey = new Map(), rows = new Map(), say = t => G.put($('.ch-read'), t); let next = 121, first = 101, mine = 0, atEnd = true, seen = 120, made = 0;
          const words = ['Cloudy here.', 'Any news?', 'I can hear an owl.', 'Who has the map?', 'It is getting colder.', 'Two shooting stars!', 'The clouds are moving on.'], toEnd = () => { box.scrollTop = box.scrollHeight; }, order = () => [...byKey.values()].sort((a, b) => (a.seq === undefined) - (b.seq === undefined) || (a.seq || 0) - (b.seq || 0) || a.made - b.made), last = () => Math.max(...[...byKey.values()].map(m => m.seq || 0));
          function draw() {
            const now = order(); for (const [k, li] of rows) if (!byKey.has(k)) { li.remove(); rows.delete(k); }
            now.forEach((m, i) => { let li = rows.get(m.key); if (!li) { li = G.el('li', { class: m.by ? '' : 'ch-mine' }); rows.set(m.key, li); } if (li.shown !== m) { li.shown = m; const b = (t, f) => { const x = G.el('button', { type: 'button' }, t); x.addEventListener('click', f); return x; }; G.put(li, [G.el('strong', {}, m.by || 'You'), ' ', m.text, m.state === 'sending' ? G.el('small', {}, 'sending...') : m.state === 'failed' ? G.el('small', { class: 'ch-no' }, 'not sent ', b('Try again', () => { box.focus(); deliver(m.key); }), ' ', b('Discard', () => { byKey.delete(m.key); draw(); box.focus(); })) : '']); li.classList.toggle('ch-wait', m.state === 'sending'); } if (list.children[i] !== li) list.insertBefore(li, list.children[i] || null); });
            if (atEnd || $('.ch-always').checked) { toEnd(); seen = last(); } const n = now.filter(m => m.by && m.seq > seen).length; $('.ch-new').hidden = !n; G.put($('.ch-new'), `${n} new below`);
          }
          const add = (...l) => { for (const m of l) byKey.set(m.key, { ...byKey.get(m.key), ...m, state: 'sent' }); draw(); };
          function deliver(key) { byKey.set(key, { ...byKey.get(key), state: 'sending' }); draw(); setTimeout(() => { if (!byKey.has(key)) return; if ($('.ch-off').checked) { byKey.set(key, { ...byKey.get(key), state: 'failed' }); draw(); return say('Not sent. The text is still there.'); } const m = { key, seq: next++ }; add(m); setTimeout(() => { add(m); say(`Number ${m.seq}. The message came back in two ways, and it is there once.`); }, 250); }, 700); }
          box.addEventListener('scroll', () => { atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 60; if (atEnd) { seen = last(); $('.ch-new').hidden = true; } });
          const tobias = text => { const was = atEnd; add({ key: 't' + next, seq: next++, by: 'Tobias', text }); say(was ? 'You were at the end, so the list went along.' : $('.ch-always').checked ? 'Torn away to the end.' : 'You are reading further up, so nothing moved.'); };
          $('.ch-tobias').addEventListener('click', () => tobias(words[next % words.length])); $('.ch-long').addEventListener('click', () => tobias('So there I stood on the hill, without a torch, and something rustled behind me. I thought it was a badger. I called out, and it called back. It was Mrs Pell from the bakery, and she had brought soup for all of us, but no spoons. So we drank it from the lids of our flasks, and just then the clouds opened for a moment.'));
          $('.ch-older').addEventListener('click', () => { const el = list.querySelector('li'), before = el.getBoundingClientRect().top, l = []; for (let i = 1; i <= 10; i++) { const s = first - i; l.push({ key: 'o' + s, seq: s, by: 'Tobias', text: `${words[(s + 700) % words.length]} (${s})` }); } first -= 10; add(...l); if (!$('.ch-always').checked) box.scrollTop += el.getBoundingClientRect().top - before; say('Ten older ones on top. What you were reading is in the same place.'); });
          $('.ch-new').addEventListener('click', () => { toEnd(); atEnd = true; draw(); }); $('.ch-form').addEventListener('submit', e => { e.preventDefault(); const text = $('.ch-text').value.trim(); if (!text) return; $('.ch-text').value = ''; atEnd = true; const key = 'me' + ++mine; byKey.set(key, { key, text, made: ++made }); deliver(key); });
          for (let s = 101; s <= 120; s++) byKey.set('s' + s, { key: 's' + s, seq: s, by: 'Tobias', text: `${words[s % words.length]} (${s})`, state: 'sent' }); draw(); say('Twenty messages. You are at the end.');
        },
        read: 'Tick "always jump to the end", scroll up and let Tobias write: this is how it feels in many chats. Then send something and let Tobias write before it has arrived.'
      },
      {
        title: 'Height or finger?',
        intro: 'You have scrolled by 80 pixels. Set what is added on top and what arrives below in the same moment. Each message is 40 pixels high.',
        markup: `<div class="demo-controls"><label>Added on top <input type="range" class="hf-top" min="0" max="50" value="30"></label><label>New below <input type="range" class="hf-low" min="0" max="5" value="1"></label><label><input type="checkbox" class="hf-line"> a line "Loading..." of 24 px disappears on top</label></div>
          <div class="demo-stage"><dl class="hf-out"></dl></div><p class="demo-readout hf-read" aria-live="polite"></p>`,
        css: '.hf-out{display:grid;grid-template-columns:auto 1fr;gap:8px 18px;margin:0}.hf-out dd{margin:0;font-family:ui-monospace,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const a = +$('.hf-top').value, b = +$('.hf-low').value, line = $('.hf-line').checked ? 24 : 0, right = 80 + a * 40 - line, height = 80 + (a + b) * 40 - line; G.put($('.hf-out'), [['difference of the heights', height], ['finger on a message', right]].flatMap(([t, v]) => [G.el('dt', {}, t), G.el('dd', {}, 'scrollTop ' + v.toLocaleString('en-GB'))])); G.put($('.hf-read'), height === right ? 'Nothing arrives below, so both are the same.' : `The formula with the heights is ${height - right} pixels too far. That is ${b} ${b === 1 ? 'message' : 'messages'}.`); }
          for (const c of ['.hf-top', '.hf-low']) $(c).addEventListener('input', show); $('.hf-line').addEventListener('change', show); show();
        },
        read: 'How much is added on top does not matter. Only what happens below makes the formula wrong. In a lively chat this happens all the time.'
      }
    ],
    mistakes: [
      { wrong: 'To the end with each new message.', right: 'Only if the person was at the end, or has written it themselves.' },
      { wrong: 'Measuring the distance after drawing.', right: 'A long message then looks like scrolling up. Remember it before.' },
      { wrong: 'Older ones on top: add the difference of the heights.', right: 'It also counts what arrives below. Hold on to a message.' },
      { wrong: 'A temporary id is replaced by the real one.', right: 'The row is created anew, and with two ways in, it is there twice. One key for ever.' },
      { wrong: 'Sorting by the clock of the device.', right: 'Clocks are wrong. Use the number from the server.' },
      { wrong: 'A failed message disappears.', right: 'It stays, with "not sent", try again and discard.' },
      { wrong: 'The whole list is a live region.', right: 'When loading older ones, all of them are read out. Give new ones a line of their own.' }
    ],
    say: [
      'The page moves only if the person wants it to. With each scrolling I remember in a ref whether they are close to the end. When a message arrives, I ask this note and do not measure afterwards, since a long message would then look as if they had scrolled up. If they are reading further up, only a button with a number appears.',
      'When older messages are added on top, I remember the upper edge of a message, draw with `flushSync`, and make up the difference. The formula with the heights is wrong as soon as something arrives below in the same moment. In my example it was 40 pixels.',
      'Each message gets a key from the device that writes it, and the server passes it on to everybody. It does not matter whether the answer or the live connection comes first: both hit the same entry. The order comes from the number of the server, and what has none yet stands at the end.',
      'If sending fails, the text stays, with "try again" and the same key. "Failed" never overwrites "sent". The field for writing is a component of its own, and Enter is ignored while an input method is working. New messages are read out through a line of their own and not through the list.'
    ],
    follow: [
      ['How do you show "Tobias is writing"?', 'Tobias\'s device reports it at most every three seconds while he is typing, and not for each letter. With the others it disappears after about five seconds if nothing more comes, so nobody has to report the end. The line has a fixed place below the list. If it appeared inside the list, it would push the messages back and forth. A screen reader does not need to read it out.'],
      ['What if a message is edited or deleted?', 'It has the same key, so it goes through the same door and replaces the entry. If it gets longer and lies above what I am reading, the place moves. The browser\'s scroll anchoring helps there, or the finger again. A deleted one leaves a line "This message was deleted", so that answers to it can still be understood. For the order against late reports, each version needs a number.'],
      ['How do you load what was missed after a break?', 'I know the highest number without a gap and ask for everything after it. During this time, new ones may already arrive through the live connection. That does no harm, because all of them go into the map by their key. If more than about two hundred are missing, I load only the last page and mark the gap, with a button to fill it.'],
      ['How would you put a line "New since your last visit" into it?', 'When opening, I take the number up to which something was read, and keep it for as long as the chat is open. The line stands before the first message with a higher number. It must not move along when I read on, otherwise it disappears under my eyes. And the first position is not the end but this line, a little below the upper edge.'],
      ['Is there something ready-made for the scrolling?', 'Yes, some libraries for virtual lists have a mode for chats, with "stick to the end" and "add on top". For long histories I would take one, and test the cases from this guide with it: a long message, a picture that loads late, something below while loading above. For a short chat, the thirty lines here are easier to understand than a library.']
    ],
    quiz: [
      ['Elowen was at the end, and a message of 300 pixels arrives. Does the list go along?', 'Yes. What counts is where she was before.'],
      ['Elowen is reading further up and sends a message. What happens?', 'The list goes to the end. Whoever writes wants to see it.'],
      ['30 on top, 1 below, each 40 pixels, `scrollTop` was 80. What is right?', '1,280. Only what is added on top counts.'],
      ['The live connection is quicker than the answer. Why is the message not there twice?', 'Both have the same key and hit the same entry.'],
      ['Where does a message stand that has no number yet?', 'At the end.'],
      ['The message has arrived, but the request runs into a timeout. What does one see?', '"Sent". Failed never overwrites it.'],
      ['Why is the list not a live region?', 'Because loading older ones would be read out as well.']
    ],
    takeaways: [
      'Only move if the person wants it.',
      'Remember before drawing whether somebody is at the end.',
      'Hold on to a message, not to a height.',
      'One key for each message, from the first letter on.',
      'The server gives the order.',
      'A failed message keeps its text.',
      'Failed never overwrites sent.',
      'Only new messages are read out.'
    ],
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
      good: [
        'Keep "was at the end" in a ref from the scroll event, i.e. before the new message is drawn; measuring afterwards breaks on tall messages. Own messages always scroll. For older messages: remember the top edge of one message, `flushSync`, correct by its movement; the height formula also counts what arrives below.',
        'One client-made key per message, echoed by the server: optimistic entry, HTTP answer and live connection hit the same map entry in any order. Sort by server sequence number, unsent last; "failed" never overwrites "sent".'
      ],
      code: { lang: 'jsx', tags: ['scroll', 'optimistic', 'chat', 'react'], src: "const atEnd = useRef(true);                    // as it was BEFORE the new message\nconst onScroll = () => { atEnd.current = box.scrollHeight - box.scrollTop - box.clientHeight < 80; };\nuseLayoutEffect(() => { if (atEnd.current) box.scrollTop = box.scrollHeight; }, [messages]);\n\nasync function older() {\n  const page = await loadOlder(messages[0].seq);\n  const first = list.querySelector('li'), before = first.getBoundingClientRect().top;\n  flushSync(() => add(page));\n  box.scrollTop += first.getBoundingClientRect().top - before;   // the finger, not the height\n}\n// one door: byKey.set(m.key, { ...byKey.get(m.key), ...m, state: 'sent' })" }
    }
  });
})();
