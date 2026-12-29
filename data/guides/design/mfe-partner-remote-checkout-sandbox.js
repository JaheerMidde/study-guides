(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-partner-remote-checkout-sandbox', {
    schema: 3,
    id: 'mfe-partner-remote-checkout-sandbox',
    track: 'design',
    order: 33,
    level: 'Hard',
    title: 'Load a partner-built remote into checkout without handing over your origin',
    concepts: ['microfrontends', 'security', 'iframe', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can put something of another company into your checkout without its code being able to read card numbers or order in the name of your customers.',
    ask: ['What exactly does the partner need to know?', 'Which data may never go there?', 'Can people still buy if the partner is down?', 'How do we learn what the customer has chosen?'],
    plain: 'A partner offers insurance for expensive goods, and it should be chosen directly in the checkout. The partner says: "Just include our script, one line." It is quick. But a script on your page may do **everything** that your own code may do: read the card field, change the address, send orders. And anyone who breaks into the partner tomorrow is also in with you.',
    start: {
      know: 'You know what an origin is (protocol, domain, port), and what an `<iframe>` does.',
      need: 'There is only one real wall in the browser: **another origin**. So the partner gets a window of its own, an `<iframe>` from another domain. Both talk through a narrow hatch, with few words, and each one is checked. And what really counts is told by its **server** to yours.'
    },
    words: [
      ['Origin', 'Protocol, domain and port together.'], ['iframe', 'A page within the page.'], ['sandbox', 'Takes rights away from an iframe.'], ['postMessage', 'Send a message to another window.'], ['MessageChannel', 'A private line between two windows.'], ['Ticket', 'A signed note with only the necessary data.'], ['Signature', 'Proves who wrote something and that nobody has changed it.'], ['Webhook', 'The server of the partner calls yours.'], ['CSP', 'A list of what the page may load at all.'], ['Supply chain', 'Everything from outside that your page rests on.'],
      ['Clickjacking', 'Someone puts your page invisibly over their own, so that people click on it without knowing.'],
      ['Partitioned cookie', 'A cookie that has a drawer of its own for each page that shows the window.']
    ],
    big: [
      { figure: 'wall' },
      { ordered: ['No third-party script.', 'A window on another domain.', 'Talk through a hatch.', 'Give as little as possible.', 'Believe the server, not the window.', 'It must work without it.'] }
    ],
    lesson: [
      {
        title: 'No third-party script',
        body: [
          { word: ['Supply chain', 'A script has no home of its own. It gets **all** the rights of the page that loads it. It does not matter from which address it comes, or whether it comes through Module Federation.'] },
          { play: { id: 'rights', title: 'Try it: what a script may do', js: "const page = { cardField: '4111 …', cookies: 'lang=en', order: a => 'order sent to ' + a };\nfunction partnerScript(page) {                              // one line was included\n  return ['reads the card: ' + page.cardField, page.order('another address')];\n}\nconsole.log('as a script:', partnerScript(page));\n\nconst frame = { own: 'its own page' };                      // an iframe on another domain\nfunction partnerFrame(page) { return page.cardField ? 'reads the card' : 'sees nothing of the page'; }\nconsole.log('as an iframe:', partnerFrame(frame));", task: 'The partner is honest. Why is it still a risk?' } },
          'In a checkout there are also rules: for card payments (PCI DSS) you must be able to justify every script on the page.',
          { think: { q: 'But one includes a script from Stripe as well?', a: 'Yes, deliberately, since one trusts a payment company more than yourself with card numbers. And this script itself puts the card field into an `<iframe>`. The same wall.' } }
        ]
      },
      {
        title: 'A window on another domain',
        body: [
          { word: ['Origin', 'Two pages with different origins cannot see into each other. The browser guarantees this. That is the wall we need.'] },
          { word: ['iframe', 'So the partner does not get a script but a window of its own, a page within the page, on **its** domain.'] },
          { word: ['sandbox', 'This attribute takes away **everything** at first. Then one gives back single rights:'] },
          { lines: { title: 'The window', lang: 'html', rows: [
            ['<iframe src="https://box.partner.example/v1"', 'Another domain. Not `partner.example.com` of yours!'],
            ['  sandbox="allow-scripts allow-forms allow-same-origin"', 'It may run scripts and have its own storage.'],
            ['  allow=""', 'No camera, no location, no payment.'],
            ['  title="Insurance"', 'A name for screen readers.'],
            ['></iframe>', 'The end. Without a closing tag the rest of the page would disappear into the window.']
          ] } },
          { word: ['CSP', 'And in the header of your page: `frame-src https://box.partner.example`. So only this window can be opened, no other.'] },
          'What is **not** in the list: `allow-top-navigation`. Otherwise the window could send your whole page to a false one.',
          { think: { q: '`allow-scripts` and `allow-same-origin` together: when is this dangerous?', a: 'If the page in the window has the **same** origin as yours. Then it could reach out and remove the sandbox. With another domain it only means: it may use its own storage.' } }
        ]
      },
      {
        title: 'Talk through a hatch',
        body: [
          { word: ['postMessage', 'Both windows can send each other messages. But **any** window can send you some. So look at the sender:'] },
          { play: { id: 'sender', title: 'Try it: who is speaking?', js: "const PARTNER = 'https://box.partner.example';\nconst senders = [PARTNER, 'https://box.partner.example.evil.example', 'http://box.partner.example', 'https://evil.example'];\nfor (const o of senders) console.log(\n  o.padEnd(42), 'startsWith:', String(o.startsWith(PARTNER)).padEnd(5), '| exactly:', o === PARTNER);", task: 'Who can register the second address? What does it cost?' } },
          { word: ['MessageChannel', 'After the first checked message, hand over one end of a private line. After that, nobody else can get in between:'] },
          { stepper: 'hello' },
          'And there are only a **few words**, each with a checked value. No "do this", and never pass on anything unchecked:',
          { play: { id: 'words', title: 'Try it: a small vocabulary', js: "const allowed = {\n  height: v => Number.isFinite(v) ? Math.min(600, Math.max(100, v)) : undefined,\n  chosen: v => ['none', 'basic', 'full'].includes(v) ? v : undefined,\n};\nfunction receive(data) {\n  const check = Object.hasOwn(allowed, data?.type) && allowed[data.type];\n  const value = check ? check(data.value) : undefined;\n  return value === undefined ? 'ignored' : data.type + ' = ' + value;\n}\nconsole.log(receive({ type: 'height', value: 99999 }));\nconsole.log(receive({ type: 'chosen', value: 'full' }));\nconsole.log(receive({ type: 'chosen', value: '<img onerror=…>' }));\nconsole.log(receive({ type: 'constructor', value: 1 }));", task: 'Why is the height limited, although it is only a number?' } },
          { think: { q: 'When sending, you also have to give an address: `postMessage(data, target)`. Why never `"*"`?', a: 'Then it gets anyone who is in the window right now. If the window was redirected, this is someone else.' } }
        ]
      },
      {
        title: 'As little as possible',
        body: [
          'What does the insurance need? The number of the order, the value and the kind of the goods. Not the name, not the address, not the email.',
          { word: ['Ticket', 'Your server writes this onto a small note.'] },
          { word: ['Signature', 'And signs it, so that nobody can change the value on the way. The partner checks this with a common secret:'] },
          { play: { id: 'ticket', title: 'Try it: a signed ticket', js: "// a toy for looking at. The real calculation is called HMAC, see section 6\nfunction seal(text, secret) {\n  let h = 7;\n  for (const c of secret + text + secret) h = Math.imul(h ^ c.charCodeAt(0), 16777619) ^ (h >>> 13);\n  return (h >>> 0).toString(16);\n}\nconst text = JSON.stringify({ order: 'o-17', amount: 48000, until: 1000 });\nconst s = seal(text, 'common secret');\nconst cheap = text.replace('48000', '100');\nconsole.log('ticket:', text, s);\nconsole.log('unchanged:            ', seal(text, 'common secret') === s);\nconsole.log('amount changed:       ', seal(cheap, 'common secret') === s);\nconsole.log('new seal, secret guessed:', seal(cheap, 'my secret') === seal(cheap, 'common secret'));", task: 'What is `until` for? Think of a copied ticket.' } },
          'The ticket is valid for ten minutes and for this one order. If it gets lost, little happens.',
          { think: { q: 'Can the customer read what is on the ticket?', a: 'Yes, signed does not mean encrypted. So nothing belongs on it that the customer must not see.' } }
        ]
      },
      {
        title: 'Can the window remember anything?',
        body: [
          'The partner wants to sign someone in or remember a choice. For the browser it is a **third party**: its cookies are in a window on your page. Many browsers block such cookies, because they were used to follow people across the whole web.',
          { word: ['Partitioned cookie', '`Set-Cookie: __Host-box=8f3; Secure; Path=/; SameSite=None; Partitioned`. The browser puts it into a drawer with **two** labels: the partner and the page around it. In all current browsers since December 2025.'] },
          { play: { id: 'jars', title: 'Try it: two labels', task: 'Take `Partitioned` away. What could the partner then find out?', js: "const jar = new Map();\nconst key = (host, top, partitioned) => partitioned ? `${host} in ${top}` : host;\nfunction visit(top, partitioned) {\n  const k = key('box.partner.example', top, partitioned);\n  if (!jar.has(k)) jar.set(k, 'visitor-' + (jar.size + 1));\n  return jar.get(k);\n}\nfor (const partitioned of [true, false]) {\n  jar.clear();\n  console.log(partitioned ? 'partitioned:  ' : 'old way:      ', visit('shop-a.example', partitioned), visit('shop-b.example', partitioned), visit('shop-a.example', partitioned));\n}" } },
          'In your shop the window recognises someone again. In another shop it is a stranger once more. This is exactly what you want: the partner can work, but not follow anybody.',
          '`SameSite=None` must be there, otherwise the cookie is not sent in a window at all. `localStorage` in windows is divided in the same way today.',
          'For the insurance you do not need any of this. The signed ticket says everything. So the best answer is: "It works completely without cookies, then no browser can break it."',
          { think: { q: 'The partner says that signing in works in their own test, but not in your checkout. What do you suspect?', a: 'In the test the page was open directly, in the checkout it is in a window on another site. Its cookie has no `SameSite=None` and `Partitioned`, or the browser blocks it.' } },
          '# The other way round: who puts you into a window?',
          'So far we have put someone else into a window. Now turn it round. Another site puts **your** checkout into an `<iframe>` and makes it invisible. It places it exactly over its own button "Win a prize".',
          { word: ['Clickjacking', 'The person believes that they are clicking on the prize. In reality they click on "Pay" in your page, in which they are signed in.'] },
          { play: { id: 'clickjack', title: 'Try it: made visible', task: 'Set the opacity to 0. What does the person see then, and what do they click?', html: "<style>\n  .stage { position: relative; width: 240px; height: 70px; }\n  .stage > * { position: absolute; inset: 10px; font-size: 1rem; }\n  .victim { opacity: 0.4; background: #e63946; color: white; }\n</style>\n<div class=\"stage\">\n  <button class=\"bait\">Win a prize!</button>\n  <button class=\"victim\" onclick=\"this.closest('.stage').nextElementSibling.textContent = 'You have just pressed PAY.'\">Pay ₹9,000</button>\n</div>\n<p>Press the button.</p>" } },
          'Your page has to say who may put it into a window. One header is enough:',
          { lines: { title: 'Who may frame me?', lang: 'http', rows: [
            ["Content-Security-Policy: frame-ancestors 'none'", 'Nobody. Right for the checkout and for everything behind a sign-in.'],
            ['Content-Security-Policy: frame-ancestors https://shop.example', 'Or only certain pages. The partner needs this one: only its customers may embed the box.'],
            ['X-Frame-Options: DENY', 'The old form, for old browsers. It only knows "nobody" and "only myself".']
          ] } },
          'Do not confuse the two directives: `frame-src` says whom **I** may put into a window. `frame-ancestors` says who may put **me** into one. The second one does not work in a `<meta>` tag, only as a header.',
          { think: { q: 'And does `SameSite` on the session cookie help too?', a: 'Yes, as a second wall. With `Lax` or `Strict` the cookie does not go along in a window on another site, so nobody is signed in there. Use both.' } }
        ]
      },
      {
        title: 'Believe the server',
        body: [
          'The window reports: "chosen: full". May the order now be marked as insured? **No.** Everything that happens in the browser can be falsified by anyone who sits in front of it.',
          { word: ['Webhook', 'What counts is only when the server of the partner calls your server, signed, with the number of the order. And your server compares the amount with **its own**:'] },
          { play: { id: 'hook', title: 'Try it: what counts?', js: "const orders = new Map([['o-17', { amount: 48000, insured: false }]]);\nconst seen = new Set();\nfunction webhook({ id, order, amount, at, sealOk }, now) {\n  if (!sealOk) return 'refused: seal';\n  if (Math.abs(now - at) > 300) return 'refused: too old';\n  if (seen.has(id)) return 'known already';                    // it may come twice\n  const o = orders.get(order);\n  if (!o || o.amount !== amount) return 'refused: amount does not fit, a person has a look';\n  seen.add(id); o.insured = true;\n  return 'insured';\n}\nconst m = { id: 'e1', order: 'o-17', amount: 48000, at: 1000, sealOk: true };\nconsole.log(webhook({ ...m, sealOk: false }, 1010));\nconsole.log(webhook({ ...m, amount: 100 }, 1010));\nconsole.log(webhook(m, 1010));\nconsole.log(webhook(m, 1020));\nconsole.log(webhook({ ...m, id: 'e2' }, 9999));", task: 'Why does a partner send the same message twice? Think of lost answers.' } },
          'The report of the window is only for the display: "Insurance chosen, being confirmed …".',
          { demo: 0 },
          { think: { q: 'The customer pays before the webhook arrives. What do you do?', a: 'Accept the order, insurance "is being confirmed". If the message does not come within some minutes, ask the partner yourself. Do not let the payment wait for it.' } }
        ]
      },
      {
        title: 'It must work without it',
        body: [
          'The partner is down on the busiest day of the year. Does your checkout come to a halt?',
          'The window gets a time limit of about four seconds. If no greeting comes until then, take it away, and the checkout goes on without insurance. "Pay" must **never** wait for it.',
          { play: { id: 'late', title: 'Try it: wait, but not forever', wait: 500, js: "function openBox(answersAfter, limit = 100) {\n  return new Promise(done => {\n    const t = setTimeout(() => done('no greeting: window closed, the checkout goes on'), limit);\n    setTimeout(() => { clearTimeout(t); done('window is ready'); }, answersAfter);\n  });\n}\nopenBox(30).then(console.log);\nopenBox(5000).then(console.log);\nconsole.log('the Pay button works from the beginning');", task: 'The window opens after 4.5 seconds after all. What should happen?' } },
          'Reserve room for it, so that nothing jumps. And have a switch that turns off the partner in seconds.',
          { demo: 1 },
          { think: { q: 'How do you test all this without the partner?', a: 'With a pretended window of your own on a second test domain: one that is good, one that is silent, one that sends nonsense. Your side must survive all three.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The look', body: [
        'The window cannot use your CSS. Send a few values in the first message: colours, font size, corners. No CSS text.'
      ] },
      { title: 'Can it slow the page down?', body: [
        'A window from another site usually runs in a process of its own. But it uses the network and the battery. So open it with `loading="lazy"`, or only after a click on "Add insurance".'
      ] },
      { title: 'A window from the window', body: [
        'If the partner needs the page of a bank, it needs `allow-popups`. Then agree on what it is for. Otherwise leave it out.'
      ] },
      { title: 'Cookies in the window', body: [
        'Many browsers block cookies of windows from other sites. So the partner must not rely on them. Everything needed is in the ticket.'
      ] }
    ],
    walk: [
      'Your side: the window, the hatch, the vocabulary, the time limit.',
      { code: { label: 'partner-box.js', lang: 'js', src: "const words = {\n  height: v => (Number.isFinite(v) ? Math.min(600, Math.max(100, v)) : undefined),\n  chosen: v => (['none', 'basic', 'full'].includes(v) ? v : undefined),\n};\n\nexport function openBox({ place, origin, path, ticket, onChosen, onGone, limit = 4000 }) {\n  const frame = document.createElement('iframe');\n  frame.title = 'Insurance';\n  frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-same-origin');   // fine: another origin\n  frame.setAttribute('allow', '');\n  frame.src = origin + path;\n  const line = new MessageChannel();\n  let state = 'waiting';\n\n  function close() {\n    if (state === 'closed') return;\n    state = 'closed';\n    clearTimeout(timer);\n    window.removeEventListener('message', hello);\n    line.port1.close();\n    frame.remove();\n  }\n  function hello(event) {\n    if (event.origin !== origin) return;                       // exactly, no startsWith\n    if (event.source !== frame.contentWindow) return;          // exactly our window\n    if (event.data?.type !== 'hello') return;\n    state = 'open';\n    clearTimeout(timer);\n    window.removeEventListener('message', hello);\n    line.port1.onmessage = ({ data }) => {\n      const check = Object.hasOwn(words, data?.type) ? words[data.type] : undefined;\n      const value = check?.(data.value);\n      if (value === undefined) return;                         // unknown word or wrong value\n      if (data.type === 'height') frame.style.height = value + 'px';\n      if (data.type === 'chosen') onChosen(value);             // only for the display!\n    };\n    frame.contentWindow.postMessage({ type: 'welcome', ticket }, origin, [line.port2]);     // never '*'\n  }\n  const timer = setTimeout(() => { close(); onGone(); }, limit);\n  window.addEventListener('message', hello);\n  place.replaceChildren(frame);\n  return { close };\n}" } },
      'And the server: write a ticket, and accept the confirmation.',
      { code: { label: 'partner-server.js', lang: 'js', src: "import { createHmac, timingSafeEqual } from 'node:crypto';\n\nconst seal = (text, secret) => createHmac('sha256', secret).update(text).digest('hex');\n\nexport function createTicket(order, secret, now = Date.now()) {\n  const text = Buffer.from(JSON.stringify({\n    order: order.id, amount: order.amount, kind: order.kind, until: now + 600_000,       // no name, no address\n  })).toString('base64url');\n  return `${text}.${seal(text, secret)}`;\n}\n\nexport async function onConfirmation({ raw, time, sign }, { secret, orders, seen, now = Date.now() }) {\n  const right = Buffer.from(seal(`${time}.${raw}`, secret)), given = Buffer.from(String(sign));\n  if (right.length !== given.length || !timingSafeEqual(right, given)) return { status: 401 };\n  if (Math.abs(now - Number(time)) > 300_000) return { status: 401 };                     // an old one, repeated\n  const { id, order, amount, plan } = JSON.parse(raw);\n  if (await seen.has(id)) return { status: 200 };                                          // came twice\n  const ours = await orders.get(order);\n  if (!ours || ours.amount !== amount) return { status: 409 };                             // our amount counts\n  await orders.set(order, { ...ours, insured: plan });\n  await seen.add(id);\n  return { status: 200 };\n}" } },
      { lines: { title: 'The four most important places', lang: 'js', rows: [
        ['event.origin !== origin', 'Compare exactly.'],
        ["postMessage(…, origin, …)", 'Name the receiver.'],
        ['// only for the display!', 'The window decides nothing.'],
        ['ours.amount !== amount', 'Your own number counts.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Including the partner as a script or by Module Federation.', right: 'An iframe on another domain.' },
      { wrong: 'The window lives on a subdomain of yours.', right: 'A separate domain. Otherwise cookies for the whole domain go along.' },
      { wrong: '`event.origin.startsWith(…)`', right: 'Compare exactly.' },
      { wrong: '`postMessage(ticket, "*")`', right: 'Name the exact receiver.' },
      { wrong: 'Marking the order as insured because the window says so.', right: 'Only the signed message between the servers counts.' },
      { wrong: 'A checkout without `frame-ancestors`.', right: "Anybody can put it invisibly over their own page. Send `frame-ancestors 'none'`." }
    ],
    say: [
      'Code of another company does not run in our checkout, not as a script and not as a federated part. It would have all the rights of the page. So it gets an iframe on another domain, with a short `sandbox` list and an exact `frame-src` in the CSP.',
      'We talk by `postMessage`. With the first message I check `event.origin` and `event.source` exactly, and then hand over a private line. There are a few words with checked values, and I never send to `*`.',
      'The partner gets a signed ticket with order and amount, and nothing personal. What the window reports is only for the display. What counts is the signed message from its server to ours, with our amount.',
      'If the window does not answer within four seconds, the checkout goes on without it. "Pay" never waits.'
    ],
    follow: [
      ['The partner insists on a script. What do you say?', 'I explain what it could do, and that our card rules forbid it. Then I offer the iframe with a ready-made example. Most have both.'],
      ['How do you change the vocabulary later?', 'A version in the address of the window (`/v1`) and in the greeting. New words are ignored by old sides. For breaks a `/v2`, with both side by side for a while.'],
      ['Is a sandbox without `allow-same-origin` not safer?', 'It is stricter: the window then has no storage and its origin is `null`. Many partners do not work like this, and then you can no longer check `event.origin`. With another domain the gain is small.'],
      ['Who pays if the partner reports a wrong amount?', 'This belongs in the contract and not only in the code. Technically: note every deviation, and a person has a look.'],
      ['What is clickjacking, and what helps?', 'Your page sits invisibly over another site\'s page, and people click on it unknowingly. The header `frame-ancestors` forbids embedding, and `SameSite` cookies make sure nobody is signed in there.'],
      ['Why does the sign-in of a partner fail inside an iframe?', 'Its cookie is a third-party cookie there. It needs `SameSite=None; Secure; Partitioned`, or better a design without cookies, with a signed ticket.']
    ],
    quiz: [
      ['Which rights does a third-party script have?', 'All those of the page that loads it.'],
      ['What is the only real wall in the browser?', 'Another origin.'],
      ['How do you compare the origin?', 'Exactly, with `===`.'],
      ['What is on the ticket?', 'Order, amount, kind, end. Nothing personal.'],
      ['When is the order insured?', 'When the signed message of the server fits our amount.'],
      ['What if the partner does not answer?', 'The checkout goes on without it.'],
      ['`frame-src` or `frame-ancestors`: which one protects **your** page from being embedded?', '`frame-ancestors`.'],
      ['What does `Partitioned` change?', 'The cookie has a drawer of its own for each surrounding page. So nobody can be followed across several pages.']
    ],
    takeaways: [
      'A script is never a guest.',
      'Another domain is the wall.',
      'Few words, each one checked.',
      'The window shows, the server decides.',
      'Paying never waits.'
    ],
    figures: [
      {
        id: 'wall', viewBox: '0 0 360 200', title: 'Two ways between two companies',
        desc: 'Our page with box, hatch; servers connected with signed message.',
        caption: 'Above, in the browser, only things to look at pass through. What counts passes below.',
        svg: `<rect class="f-grey" x="6" y="8" width="348" height="98" rx="10"/>${T(60, 28, 'our page', 'd-dim d-small d-mid')}${B(18, 36, 110, 56, 'f-blue', 'card, Pay')}${B(212, 26, 130, 66, 'f-yellow', 'window', 'other domain')}${A('M208 52 H134')}${A('M132 76 H206')}${T(170, 44, 'chosen', 'd-dim d-small d-mid')}${T(170, 96, 'ticket', 'd-dim d-small d-mid')}${B(18, 142, 110, 50, 'f-blue', 'our server')}${B(212, 142, 130, 50, 'f-yellow', 'its server')}${A('M208 167 H134')}${T(170, 158, 'signed', 'd-dim d-small d-mid')}${T(170, 186, 'counts', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'hello', viewBox: '0 0 360 120', title: 'The greeting',
        desc: 'Box hello; check; welcome with ticket and port; private line.',
        svg: frames([['hello', 'left', 'f-grey', 'The window says hello by `postMessage`. Everybody could do that.'], ['origin? window?', 'none', 'f-yellow', 'Your page checks: exactly this origin, and exactly this window?'], ['ticket + line', 'right', 'f-grey', 'Only then does it answer, with the ticket and one end of a private line.'], ['private line', 'both', 'f-green', 'From now on they only speak over this. Windows from other sites no longer get in.']].map(([m, d, c, t]) => [t.replaceAll('`', ''), `${B(4, 34, 82, 50, c === 'f-yellow' ? 'f-yellow' : 'f-blue', 'page')}${B(274, 34, 82, 50, 'f-grey', 'window')}${T(180, 44, m, 'd-bold d-mid')}${d === 'left' ? A('M270 62 H92') : d === 'right' ? A('M90 62 H268') : d === 'both' ? A('M180 62 H268') + A('M180 62 H92') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Whom do you believe?',
        intro: 'Messages arrive. What do you do with them?',
        markup: `<div class="demo-stage"><b class="wb-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Ignore it</button><button type="button" data-a="1">Only show it</button><button type="button" data-a="2">Mark the order as insured</button><button type="button" class="wb-n">Next</button></div><p class="demo-readout wb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['Ignore it.', 'Only show it.', 'Mark it.']; const Q = [['From the window, right origin: "chosen: full"', 1, 'The customer sees "being confirmed". Nothing more.'], ['From partner.example.evil.example: "chosen: full"', 0, 'Another origin.'], ['From the server of the partner, signed, amount fits', 2, 'This is the proof.'], ['From the server, signed, but with another amount', 0, 'And a person has a look. Our amount counts.'], ['From the window: "run: deleteOrder()"', 0, 'This word does not exist.'], ['From the server, signed, but from yesterday', 0, 'Perhaps someone has recorded it and is playing it again.']]; let at = 0;
          const draw = () => { G.put($('.wb-q'), Q[at][0]); G.put($('.wb-r'), 'Message ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wb-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + ' ') + w); });
          $('.wb-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Only one of six messages changes the order.'
      },
      {
        title: 'What may the window do?',
        intro: 'Switch the rights on and off.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sb" value="s" checked> allow-scripts</label><label><input type="checkbox" class="sb" value="o" checked> allow-same-origin</label><label><input type="checkbox" class="sb" value="t"> allow-top-navigation</label><label>Address <select class="sb-d"><option value="1">another domain</option><option value="0">our own domain</option></select></label></div><p class="demo-readout sb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const h = new Set([...root.querySelectorAll('.sb:checked')].map(x => x.value)), other = $('.sb-d').value === '1'; G.put($('.sb-r'), h.has('t') ? 'Dangerous: the window can send your whole page to a false sign-in.' : !h.has('s') ? 'No script runs. Safe, but the partner can only show text and pictures.' : h.has('o') && !other ? 'Useless: with the same origin, the window can take its own sandbox off.' : h.has('o') ? 'Good: it works, has its own storage, and sees nothing of your page.' : 'Very strict: it runs, but without storage, and its origin is "null". Many partners do not work like this.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'The same two rights are fine on another domain and useless on your own.'
      }
    ],
    prereqs: [['mfe-auth-bff-step-up', 'what a script in the page can do'], ['mfe-fault-isolation-degradation', 'when a part is missing'], ['supply-chain-third-party-sri', 'third-party scripts']],
    related: ['mfe-auth-bff-step-up', 'mfe-fault-isolation-degradation', 'supply-chain-third-party-sri', 'security-headers-csp', 'tame-third-party-scripts'],
    staff: [
      'One hatch as a component, partners as entries.',
      'The right to switch off at any time, in writing.',
      'If it must be a script: on a separate domain, as a box.',
      'A robot looks at the box each night.'
    ],
    sources: [
      ['MDN: iframe, sandbox and allow', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe'],
      ['MDN: Window.postMessage, security concerns', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage'],
      ['MDN: MessageChannel', 'https://developer.mozilla.org/en-US/docs/Web/API/MessageChannel'],
      ['MDN: CSP frame-src', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-src'],
      ['PCI Security Standards Council: SAQ A criteria for e-commerce', 'https://blog.pcisecuritystandards.org/faq-clarifies-new-saq-a-eligibility-criteria-for-e-commerce-merchants'],
      ['Node.js: timingSafeEqual', 'https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b'],
      ['OWASP: Third Party JavaScript Management', 'https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Javascript_Management_Cheat_Sheet.html']
    ],
    portal: {
      good: ['Code of a partner in the checkout never runs as a script or federated part, since it would have all the rights of the page. It gets an iframe on **another domain** with `sandbox="allow-scripts allow-forms allow-same-origin"` (only fine because the origin differs), without top navigation, and an exact `frame-src`.', 'First message: compare `event.origin` exactly and `event.source`, then hand over a `MessageChannel` port. Few words with checked values, never `*`. A signed ticket without personal data. "Chosen" is only for the display: the signed message from server to server with **our** amount counts. No answer in 4 s: the checkout goes on.'],
      code: { lang: 'js', tags: ['iframe', 'postmessage', 'sandbox', 'security'], src: "addEventListener('message', function hello(event) {\n  if (event.origin !== PARTNER) return;                    // exactly, no startsWith\n  if (event.source !== frame.contentWindow) return;        // exactly our window\n  if (event.data?.type !== 'hello') return;\n  removeEventListener('message', hello);\n\n  const line = new MessageChannel();                       // private from here on\n  line.port1.onmessage = ({ data }) => {\n    if (data?.type === 'chosen' && PLANS.includes(data.value)) show(data.value);   // only for the display\n  };\n  frame.contentWindow.postMessage({ type: 'welcome', ticket }, PARTNER, [line.port2]);   // never '*'\n});" }
    }
  });
})();
