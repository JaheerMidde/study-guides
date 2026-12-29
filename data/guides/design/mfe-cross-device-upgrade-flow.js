(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-cross-device-upgrade-flow', {
    schema: 3,
    id: 'mfe-cross-device-upgrade-flow',
    track: 'design',
    order: 36,
    level: 'Hard',
    title: 'Preserve a device-upgrade flow across phone, laptop, and in-store tablet',
    concepts: ['architecture', 'state', 'security', 'ux'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a purchase that begins on the phone, continues on the laptop, and ends on a tablet in the shop, without anything being lost or ordered twice.',
    ask: ['On which devices does the purchase continue?', 'Is one of them used by many people?', 'How long does a quoted price hold?', 'May one order twice?'],
    plain: 'Asha chooses a new phone on the bus, looks at the plans at home on the laptop, and wants to finish it in the shop, on the tablet there. If the page keeps the choice in the browser, Asha begins from the beginning each time. And on the tablet, other questions arise: how does the purchase get there without Asha typing the password into a foreign device? And what does the next customer see?',
    start: {
      know: 'You know that a server can store something, and that each browser has its own storage.',
      need: 'One sentence turns the whole problem around: the purchase does not live **on a device**, but on the server. Each device is only a **window** onto it. Then "going on elsewhere" is nothing special. What remains is order: two windows that change at the same time, and a window that belongs to nobody.'
    },
    words: [
      ['Record', 'The stored purchase on the server, with all answers.'], ['Version', 'A number that rises with each change.'], ['Conflict', 'Two devices have changed the same thing.'], ['409', 'The answer "somebody was faster".'], ['Handover', 'Open the purchase on another device.'], ['Guest', 'A device that may do only this one purchase.'], ['Shared device', 'A device used by many people one after the other.'], ['Quote', 'A price that is promised until a certain time.'], ['Idempotency key', 'With the same key there is only one order.']
    ],
    big: [
      { figure: 'windows' },
      { ordered: ['The purchase lives on the server.', 'Each change says what it has seen.', 'Handover with a code.', 'The tablet is a guest.', 'The promised price.', 'Order exactly once.'] }
    ],
    lesson: [
      {
        title: 'The purchase lives on the server',
        body: [
          { word: ['Record', 'Each answer goes to the server at once: `{ phone: "p1", plan: "m", … }`. A device that opens the purchase gets the record and shows it.'] },
          'In which step is one? Do **not** store this as a number. Calculate it: the first question without an answer.',
          { play: { id: 'step', title: 'Try it: calculate the step', js: "const questions = ['phone', 'storage', 'plan', 'tradeIn'];\nconst step = answers => questions.find(q => answers[q] === undefined) ?? 'confirm';\nconsole.log(step({}));\nconsole.log(step({ phone: 'p1', storage: 256 }));\nconsole.log(step({ phone: 'p1', storage: 256, plan: 'm', tradeIn: null }));\nconsole.log('phone changed, storage is asked again:', step({ phone: 'p2', plan: 'm', tradeIn: null }));", task: 'What could go wrong if a field `step: 3` stood next to the answers?' } },
          'If the phone is changed, the storage is deleted along with it, since it depends on it. The step results by itself.',
          { think: { q: 'What may nevertheless be kept on the device?', a: 'What concerns only this window: which drop-down is open, how far one has scrolled. And perhaps the last known state for showing it quickly.' } }
        ]
      },
      {
        title: 'Say what you have seen',
        body: [
          'The laptop at home is still open, with an old state. In the shop the plan was changed to L. Now somebody at home clicks on the old page: M. What applies?',
          { word: ['Version', 'The record has a number that rises with each change. Whoever changes something sends along which one they **saw**.'] },
          { word: ['409', 'If it is no longer the current one, the server writes nothing and answers 409, together with the newest state.'] },
          { stepper: 'two' },
          { play: { id: 'versions', title: 'Try it: two windows', js: "const db = { version: 4, answers: { phone: 'p1', plan: 'm' } };\nfunction change(sawVersion, patch) {\n  if (sawVersion !== db.version) return { status: 409, now: structuredClone(db) };\n  Object.assign(db.answers, patch); db.version++;\n  return { status: 200, version: db.version };\n}\nconsole.log('shop:  ', change(4, { plan: 'l' }));\nconst r = change(4, { plan: 'm' });\nconsole.log('laptop:', r.status, 'now it says plan', r.now.answers.plan);", task: 'What should the laptop show now? "Error" is not enough.' } },
          { word: ['Conflict', 'The page shows: "The plan was changed to L on another device." With a button to take that over or to change it again. Now with the new version.'] },
          { think: { q: 'Asha changes the plan and Ravi the colour. Both saw version 4. Does this have to be a conflict?', a: 'Strictly speaking yes, in terms of the number. But the page can check: if different questions were changed, it sends the change again with the new version, without asking.' } }
        ]
      },
      {
        title: 'How does the other device find out?',
        body: [
          'Asha changes the plan on the phone. The tablet shows the old one. When she looks up, it should be right. How does the change get there?',
          { table: { title: 'Four ways', head: ['Way', 'How quickly?', 'Fits when'], rows: [
            ['ask when coming back (`visibilitychange`, `focus`)', 'as soon as one looks', 'always. The first thing you build.'],
            ['ask every few seconds', 'some seconds', 'for a short time, for example while the code is on the screen'],
            ['**SSE**: the server sends lines over an open connection', 'at once', 'one watches, the other changes. Exactly our case.'],
            ['WebSocket', 'at once, in both directions', 'typing together, games. Too much here.']
          ] } },
          { play: { id: 'push', title: 'Try it: only a number is sent', task: 'Let message 7 get lost. Is the tablet still right at the end?', js: "const server = { version: 5, plan: 'M' };\nconst tablet = { version: 5, plan: 'M' };\nlet fetches = 0;\nconst fetchState = () => { fetches++; return { ...server }; };\nfunction onMessage({ version }) {                     // the message contains ONLY the number\n  if (version <= tablet.version) return console.log('message', version, '-> already known');\n  Object.assign(tablet, fetchState());\n  console.log('message', version, '-> fetched, plan', tablet.plan);\n}\nserver.version = 6; server.plan = 'L'; onMessage({ version: 6 });\nserver.version = 7; server.plan = 'S'; server.version = 8; server.plan = 'XL';\nonMessage({ version: 8 }); onMessage({ version: 7 });\nconsole.log('fetched', fetches, 'times, tablet shows', tablet.plan);" } },
          'Do you see why the message contains only the number? If one gets lost or overtakes another, nothing happens. The next one brings everything up to date. If each message contained the change itself, a lost one would be gone for good.',
          'And what does the person see? If something changes on their screen without their doing it, they get a fright. So say what has happened: "Changed on your phone: plan L." And do not take away a button that somebody is just about to press.',
          { think: { q: 'The connection of the tablet breaks for a minute. What do you do when it is there again?', a: 'Ask once for the whole state. Then it does not matter what was missed. `EventSource` reconnects by itself, but it does not know what has happened in between.' } }
        ]
      },
      {
        title: 'Handover with a code',
        body: [
          { word: ['Handover', 'In the shop, the tablet shows a QR code. Or the other way round: the phone shows one, and the tablet reads it. What is in it?'] },
          '**Not** the sign-in. Whoever photographs that would be signed in as Asha. But a random code that can do little:',
          { play: { id: 'code', title: 'Try it: a code that can do little', js: "const codes = new Map();\nfunction create(purchase, now) { const code = Math.random().toString(36).slice(2, 10); codes.set(code, { purchase, until: now + 300 }); return code; }\nfunction redeem(code, now) {\n  const c = codes.get(code);\n  codes.delete(code);                                        // once, no matter how it ends\n  if (!c) return 'unknown or already used';\n  return now > c.until ? 'expired' : 'open purchase ' + c.purchase + ', nothing else';\n}\nconst a = create('u-7', 0), b = create('u-7', 0);\nconsole.log('tablet:            ', redeem(a, 20));\nconsole.log('photographed, later:', redeem(a, 60));\nconsole.log('after ten minutes: ', redeem(b, 600));", task: 'Which three limits does the code have? And what happens if a stranger is faster than the tablet?' } },
          'That is why the phone asks afterwards: "The tablet in the shop in Pune wants to continue your purchase. Is that you?" Only after a yes does it open.',
          { think: { q: 'The phone is the device that is already signed in. Why does the question appear there, and not on the tablet?', a: 'Because Asha trusts the phone, and it knows who Asha is. On the tablet anybody could press "Yes".' } }
        ]
      },
      {
        title: 'The tablet is a guest',
        body: [
          { word: ['Shared device', 'In ten minutes somebody else stands in front of the tablet. Everything that remains on it, that person sees.'] },
          { word: ['Guest', 'So the tablet is **not** signed in as Asha. It gets a session that can do only one thing: work on this one purchase. No other orders, no address book, no change of the password.'] },
          { play: { id: 'guest', title: 'Try it: what may the guest do?', js: "const session = { kind: 'guest', purchase: 'u-7', lastSeen: 0 };\nfunction may(session, action, purchase, now) {\n  if (now - session.lastSeen > 120) return 'signed out: two minutes without a request';\n  session.lastSeen = now;\n  const list = { guest: ['read', 'change'], owner: ['read', 'change', 'confirm', 'orders'] };\n  if (!list[session.kind].includes(action)) return 'no: ' + action;\n  return session.kind === 'guest' && session.purchase !== purchase ? 'no: another purchase' : 'yes: ' + action;\n}\nconsole.log(may(session, 'change', 'u-7', 60));\nconsole.log(may(session, 'orders', 'u-7', 70));\nconsole.log(may(session, 'read', 'u-3', 80));\nconsole.log(may(session, 'read', 'u-7', 300));", task: 'Who ends the session after two minutes: the page on the tablet or the server? Why does this matter?' } },
          'The **server** ends it. If only the page did, it would be enough to pull out the network cable. In addition: `Cache-Control: no-store`, nothing in `localStorage`, and clear the page when leaving.',
          'The final confirmation takes place on the phone, with fingerprint or passkey. So the most sensitive step never happens on a foreign device.',
          { demo: 0 },
          { think: { q: 'Asha has no phone along. What then?', a: 'Then begin the purchase on the tablet as a guest. An employee finishes it at the counter and checks an identity card. A password on the tablet is not the way out.' } }
        ]
      },
      {
        title: 'The promised price',
        body: [
          { word: ['Quote', 'On the bus the phone cost ₹52,000. In the shop, two days later, ₹54,000. What applies? One has to **decide** this and store it:'] },
          { play: { id: 'quote', title: 'Try it: does the price still apply?', js: "const DAY = 1;\nfunction check(quote, priceNow, today, seenTotal) {\n  const total = today <= quote.until ? quote.total : priceNow;\n  if (total !== seenTotal) return { ok: false, show: 'It is now ' + total + ', you saw ' + seenTotal + '. All right?' };\n  return { ok: true, total };\n}\nconst quote = { total: 52000, until: 3 * DAY };\nconsole.log('day 2:', check(quote, 54000, 2, 52000));\nconsole.log('day 5:', check(quote, 54000, 5, 52000));\nconsole.log('day 5, after yes:', check(quote, 54000, 5, 54000));", task: 'Why does the device send along the total that was on the screen?' } },
          'What counts is what the person **saw** when pressing. If this is no longer right, ask again. Never quietly take another amount.',
          { think: { q: 'Should the phone also be put aside in the stock for three days?', a: 'Rather not, or half the shop is reserved. Only put it aside when confirming, for ten minutes. Until then: "3 left".' } }
        ]
      },
      {
        title: 'The purchase takes three days',
        body: [
          'Asha begins on Monday and buys on Thursday. In between a lot can happen. Go through it with a list, so that nothing surprises you:',
          { table: { title: 'What can change?', head: ['What', 'What the page says', 'What you do'], rows: [
            ['price', '"Your price is valid until Wednesday 6 PM"', 'after that calculate anew and show **both** prices'],
            ['phone sold out', '"The blue one is sold out. In black it is available."', 'keep the other answers'],
            ['value of the old phone', '"The value was estimated on Monday"', 'after 14 days ask again'],
            ['app has a new version, with one more question', 'nothing', 'the step is calculated. So the new question simply appears.'],
            ['she forgets it', 'one friendly mail after two days, with a link', 'never five']
          ] } },
          { play: { id: 'resume', title: 'Try it: come back after days', task: 'Let the colour be sold out. Which answers stay?', js: "const QUESTIONS = ['phone', 'storage', 'colour', 'plan'];\nconst DEPENDS = { phone: ['storage', 'colour'], storage: [], colour: [], plan: [] };\nfunction comeBack(answers, stock) {\n  const kept = { ...answers }, notes = [];\n  if (!stock.phones.includes(kept.phone)) { notes.push(`${kept.phone} is no longer available`); for (const q of ['phone', ...DEPENDS.phone]) delete kept[q]; }\n  else if (!stock.colours[kept.phone].includes(kept.colour)) { notes.push(`${kept.colour} is sold out`); delete kept.colour; }\n  return { kept, notes, next: QUESTIONS.find(q => !(q in kept)) ?? 'summary' };\n}\nconst answers = { phone: 'P9', storage: 256, colour: 'blue', plan: 'M' };\nconsole.log(comeBack(answers, { phones: ['P9'], colours: { P9: ['blue', 'black'] } }));\nconsole.log(comeBack(answers, { phones: ['P9'], colours: { P9: ['black'] } }));\nconsole.log(comeBack(answers, { phones: ['P10'], colours: {} }));" } },
          'The principle behind it: throw away as **little** as possible, and always say why. Somebody who has to begin again from the front does not come back a third time.',
          'And at some time the purchase itself has to go. After 30 days without a change delete it, together with everything personal in it. Write this down beforehand, because nobody thinks of it later.',
          { think: { q: 'The link in the mail: does it sign Asha in?', a: 'No. Mails are passed on. The link leads to the purchase, and before it is shown she signs in.' } }
        ]
      },
      {
        title: 'Order exactly once',
        body: [
          'Phone and tablet both show "Confirm". Asha presses on both. Or presses twice. Or the network breaks off after pressing, and one presses again. In all cases there should be **one** phone.',
          { word: ['Idempotency key', 'The order gets a key that is made from the purchase: `purchase-u-7`. If a second one with the same key arrives, the first order is returned.'] },
          { play: { id: 'once', title: 'Try it: press four times', js: "const orders = new Map(); let n = 0;\nfunction place(key) { if (!orders.has(key)) orders.set(key, 'o-' + ++n); return orders.get(key); }\nconst purchase = { id: 'u-7', version: 9, orderId: null, closing: false };\nfunction confirm(device) {\n  if (purchase.orderId) return device + ': already ordered, ' + purchase.orderId;\n  purchase.closing = true;                                    // from here on no more changes\n  purchase.orderId = place('purchase-' + purchase.id);\n  return device + ': ' + purchase.orderId;\n}\nfor (const d of ['phone', 'tablet', 'phone', 'laptop']) console.log(confirm(d));\nconsole.log('orders:', orders.size);", task: 'Why is a random key made when pressing not enough here? Think of two devices.' } },
          'And the order: first **close** the purchase, then order. Otherwise somebody changes the plan while the order is already on its way.',
          'Afterwards the other windows are told: "Done, order o-1". And the tablet goes back to its start page.',
          { demo: 1 },
          { think: { q: 'The server breaks down between closing and ordering. What does somebody see who looks again?', a: 'The purchase is "closing" without an order. Whoever presses again continues it, with the same key. So either the first order comes back, or it is made now. In both cases it is one.' } }
        ]
      }
    ],
    deeper: [
      { title: 'How do the others find out?', body: [
        'As long as a window is visible: ask every few seconds, or an SSE connection. And always when it becomes visible again (`visibilitychange`). More is not necessary.'
      ] },
      { title: 'An old purchase, new questions', body: [
        'After four days there is one more question. Since the step is calculated, it simply appears. But stored answers must be checked: does this plan still exist?'
      ] },
      { title: 'If there is no network', body: [
        'Reading the last state is possible. Changing: keep it and send it later, with the version that was seen. Confirming never without a network.'
      ] },
      { title: 'Several teams', body: [
        'The record belongs to **one** team. The others change it only through its interface. If each team stores its step itself, no one knows whether the purchase is complete.'
      ] }
    ],
    walk: [
      'The server side, without a framework:',
      { code: { label: 'purchase.js', lang: 'js', src: "const QUESTIONS = ['phone', 'storage', 'plan', 'tradeIn'];\nconst DEPENDS = { phone: ['storage'] };                                  // changed phone: ask for storage again\n\nexport const stepOf = p => QUESTIONS.find(q => p.answers[q] === undefined) ?? 'confirm';\n\n// db.put(record, expected) writes only if the stored version is still `expected`\nexport async function answer(db, id, seen, question, value) {\n  const now = await db.get(id);\n  if (now.version !== seen) return { status: 409, now };\n  if (now.closing || now.orderId) return { status: 409, now };\n  if (!QUESTIONS.includes(question) || QUESTIONS.indexOf(question) > QUESTIONS.indexOf(stepOf(now)) && stepOf(now) !== 'confirm')\n    return { status: 400 };                                               // no jumping ahead\n  const answers = { ...now.answers, [question]: value };\n  for (const other of DEPENDS[question] ?? []) delete answers[other];\n  const next = { ...now, answers, version: now.version + 1 };\n  return await db.put(next, now.version) ? { status: 200, now: next } : { status: 409, now: await db.get(id) };\n}\n\nexport async function confirm({ db, price, hold, place }, id, seenTotal) {\n  let p = await db.get(id);\n  if (p.orderId) return { status: 200, orderId: p.orderId };\n  if (!p.closing) {\n    if (stepOf(p) !== 'confirm') return { status: 400 };\n    const total = await price(p);\n    if (total !== seenTotal) return { status: 409, total };                // show it and ask again\n    const closed = { ...p, closing: true, total, version: p.version + 1 };\n    if (!await db.put(closed, p.version)) return confirm({ db, price, hold, place }, id, seenTotal);   // somebody was faster\n    p = closed;\n  }\n  if (!await hold(p.answers.phone, id)) {\n    await db.put({ ...p, closing: false, version: p.version + 1 }, p.version);\n    return { status: 409, why: 'sold out' };\n  }\n  const orderId = await place(p, `purchase-${id}`);                        // the same key, the same order\n  await db.put({ ...p, orderId, version: p.version + 1 }, p.version);\n  return { status: 200, orderId };\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['db.put(next, now.version)', 'Comparing and writing in one step. In between nobody can come.'],
        ['closing: true', 'First close, then order.'],
        ['`purchase-${id}`', 'The key belongs to the purchase, not to the click.'],
        ['if (p.orderId) return …', 'A second press is not an error.']
      ] } }
    ],
    mistakes: [
      { wrong: 'The purchase in `localStorage`.', right: 'On the server, answer by answer.' },
      { wrong: 'A field `step: 3`.', right: 'Calculate the step from the answers.' },
      { wrong: 'The sign-in in the QR code.', right: 'A code for one purchase, once, five minutes, plus a yes on the phone.' },
      { wrong: 'Asha signs in on the tablet.', right: 'The tablet is a guest with one task.' },
      { wrong: 'A new key for each press.', right: 'A key from the purchase.' },
      { wrong: 'Sending the change itself in the message.', right: 'If one gets lost, the state is wrong for ever. Send only the new version number, and the device fetches the state.' }
    ],
    say: [
      'The purchase is a record on the server, and each device only shows it. The step is the first question without an answer, so it cannot contradict the answers.',
      'Each change says which version it saw. If it is no longer the current one, there is a 409 with the new state, and the page shows what has changed.',
      'It gets to the tablet by a code that is valid for one purchase, once and for five minutes, and the phone confirms it. The tablet is a guest: only this purchase, nothing stored, and the server ends the session after two minutes of silence.',
      'When confirming, the total that was seen is sent along. Then the purchase is closed, and the order is placed with a key made from the purchase. So several devices and double presses result in one order.'
    ],
    follow: [
      ['Would a WebSocket not be better for this?', 'For the display it is nice, but not needed. The correctness comes from the version and the key. If the connection breaks, everything still has to be right.'],
      ['How long do you keep an unfinished purchase?', 'For example 30 days, and then delete it. Say so on the page. Longer costs data that nobody needs.'],
      ['What if somebody began twice, on the phone and on the laptop?', 'When starting, ask: "You have an open purchase from Thursday. Continue it?" Never merge two automatically.'],
      ['How do you test it?', 'Two browser windows in the same test (Playwright: two contexts), with the same purchase. Change on both, confirm on both, and count the orders.'],
      ['How does the tablet learn of a change on the phone?', 'The server sends the new version number over SSE. The tablet compares it and fetches the state if it is newer. In addition it asks each time one comes back to the page.'],
      ['What do you do if something is sold out in between?', 'I throw away only this answer and those that depend on it, say why, and go to exactly this question.']
    ],
    quiz: [
      ['Where does the purchase live?', 'On the server. A device is a window.'],
      ['How does one know the current step?', 'The first question without an answer.'],
      ['What does 409 mean here?', 'Somebody has changed it since you looked.'],
      ['What can the code in the QR code do?', 'Open one purchase, once, for five minutes.'],
      ['Who ends the session of the tablet?', 'The server.'],
      ['Why is the key made from the purchase?', 'So that two devices have the same one.'],
      ['Why is a lost message harmless here?', 'It contains only a number. The next message or the next look fetches the whole state.']
    ],
    takeaways: [
      'Devices are windows.',
      'Say what you have seen.',
      'A code that can do little.',
      'A foreign device stays a guest.',
      'One purchase, one key, one order.'
    ],
    figures: [
      {
        id: 'windows', viewBox: '0 0 360 180', title: 'Three windows, one purchase',
        desc: 'Phone, laptop, tablet around record on server.',
        caption: 'Nothing has to be carried from one device to the other. All look at the same record.',
        svg: `${B(130, 10, 100, 62, 'f-green', 'purchase', 'version 9')}${B(4, 118, 100, 52, 'f-blue', 'phone', 'Asha')}${B(130, 118, 100, 52, 'f-blue', 'laptop', 'Asha')}${B(256, 118, 100, 52, 'f-yellow', 'tablet', 'guest')}${A('M66 114 L132 76')}${A('M180 114 V76')}${A('M294 114 L228 76')}`
      }
    ],
    steppers: [
      {
        id: 'two', viewBox: '0 0 360 150', title: 'Two windows, one version',
        desc: 'Both saw 4; shop writes 5; laptop with 4 refused; laptop takes 5.',
        svg: frames([['v4, plan M', 'saw v4', 'saw v4', 'f-grey', 'Both windows have seen version 4.'], ['v5, plan L', 'saw v4', 'changed', 'f-green', 'In the shop the plan is changed. The record is now at version 5.'], ['v5, plan L', '409', 'saw v5', 'f-red', 'The laptop wants to change something and says "I saw 4". Refused, nothing is overwritten.'], ['v5, plan L', 'saw v5', 'saw v5', 'f-grey', 'The laptop shows the new state. Now the person decides.']].map(([r, l, s, c, t]) => [t, `${B(125, 6, 110, 50, 'f-blue', r)}${B(10, 92, 120, 50, c === 'f-red' ? c : 'f-grey', 'laptop', l)}${B(230, 92, 120, 50, c === 'f-green' ? c : 'f-grey', 'shop', s)}${c === 'f-red' ? A('M80 90 L128 60') : c === 'f-green' ? A('M280 90 L232 60') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'What remains on the tablet?',
        intro: 'Asha is gone. The next customer stands in front of it. Switch the measures on.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="tb" value="g"> guest instead of a sign-in</label><label><input type="checkbox" class="tb" value="s"> store nothing (no-store, no localStorage)</label><label><input type="checkbox" class="tb" value="t"> server ends it after 2 minutes</label></div><div class="demo-stage"><ul class="tb-l"></ul></div><p class="demo-readout tb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const h = new Set([...root.querySelectorAll('.tb:checked')].map(x => x.value)); const p = [!h.has('g') && 'opens all orders and the address of Asha', !h.has('t') && 'continues the purchase of Asha', !h.has('s') && 'presses "Back" and sees the last page'].filter(Boolean); $('.tb-l').replaceChildren(...(p.length ? p : ['sees the start page']).map(x => { const li = document.createElement('li'); li.textContent = 'The next customer ' + x + '.'; return li; })); G.put($('.tb-r'), p.length ? p.length + ' problems left.' : 'Good. The tablet knows nothing any more.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Each measure closes another gap. None replaces the others.'
      },
      {
        title: 'Two devices press "Confirm"',
        intro: 'Press on both, several times. Then change the way of making the key.',
        markup: `<div class="demo-controls"><label>Key <select class="cf-k"><option value="0">random, for each press</option><option value="1">from the purchase</option></select></label><button type="button" class="cf-b" data-d="Phone">Confirm on the phone</button><button type="button" class="cf-b" data-d="Tablet">Confirm on the tablet</button><button type="button" class="cf-n">Again</button></div><div class="demo-stage"><ul class="cf-l"></ul></div><p class="demo-readout cf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let orders, log, r;
          const draw = () => { $('.cf-l').replaceChildren(...log.map(x => { const li = document.createElement('li'); li.textContent = x; return li; })); G.put($('.cf-r'), orders.size + (orders.size === 1 ? ' phone' : ' phones') + ' ordered.' + (orders.size > 1 ? ' That gets expensive.' : '')); };
          const clear = () => { orders = new Map(); log = []; r = 0; draw(); };
          for (const b of root.querySelectorAll('.cf-b')) b.addEventListener('click', () => { const k = $('.cf-k').value === '1' ? 'purchase-u7' : 'random-' + ++r, old = orders.has(k); if (!old) orders.set(k, 'o-' + (orders.size + 1)); log.push(b.dataset.d + ', key ' + k + ': ' + (old ? 'known, still ' : 'new order ') + orders.get(k)); draw(); });
          $('.cf-n').addEventListener('click', clear); $('.cf-k').addEventListener('change', clear); clear();
        },
        read: 'A random key only protects against repeats of the same press. Not against a second device.'
      }
    ],
    prereqs: [['mfe-auth-bff-step-up', 'signing in and asking again'], ['mfe-independent-deploys-canaries', 'stored data and versions'], ['mfe-cross-communication', 'who owns which state']],
    related: ['mfe-auth-bff-step-up', 'mfe-cross-communication', 'mfe-independent-deploys-canaries', 'mfe-partner-remote-checkout-sandbox', 'mfe-fault-isolation-degradation'],
    staff: [
      'Step-up on the person\'s own phone, never on the tablet.',
      'A list of who changed what, only ever added to.',
      'One team owns the record, the others their answer.',
      'A second way for people whose phone is broken.'
    ],
    sources: [
      ['MDN: 409 Conflict', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409'],
      ['MDN: If-Match', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match'],
      ['MDN: Using server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events'],
      ['RFC 8628: OAuth 2.0 Device Authorization Grant', 'https://www.rfc-editor.org/rfc/rfc8628'],
      ['Stripe: Idempotent requests', 'https://docs.stripe.com/api/idempotent_requests'],
      ['Node.js: crypto.randomInt', 'https://nodejs.org/api/crypto.html#cryptorandomintmin-max-callback'],
      ['OWASP: Session Management', 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html']
    ],
    portal: {
      good: ['The purchase is a **record with a version** on the server, and devices are windows. The step is the first question without an answer. Each change says which version it saw, otherwise 409 with the new state. The shop tablet gets it by a **code** (one purchase, once, 5 minutes) plus a yes on the phone, and is a guest: nothing stored, ended by the server after 2 minutes of silence.', 'Confirming: already ordered? Return the same order. Another total than the one **seen**? Ask again. Then **close** the record (compare and write in one step), hold the stock, and order with a key made from the purchase. Two devices, a double press or a breakdown: one order.'],
      code: { lang: 'js', tags: ['state', '409', 'idempotency', 'handover'], src: "// db.put(record, expected) writes only if the stored version is still `expected`\nasync function confirm({ db, price, place }, id, seenTotal) {\n  let p = await db.get(id);\n  if (p.orderId) return { status: 200, orderId: p.orderId };      // a second press is no error\n  if (!p.closing) {\n    const total = await price(p);\n    if (total !== seenTotal) return { status: 409, total };       // show it and ask again\n    const closed = { ...p, closing: true, total, version: p.version + 1 };\n    if (!await db.put(closed, p.version)) return confirm({ db, price, place }, id, seenTotal);\n    p = closed;                                                   // from here on no more changes\n  }\n  const orderId = await place(p, `purchase-${id}`);               // same key, same order\n  await db.put({ ...p, orderId, version: p.version + 1 }, p.version);\n  return { status: 200, orderId };\n}" }
    }
  });
})();
