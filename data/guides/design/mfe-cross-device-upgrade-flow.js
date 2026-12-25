(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: three devices on top, the one record on the server below, an arrow from the active device.
  const fr = (who, says, ver, rec, line, k = 'd-dim') => `${[['phone', 14], ['laptop', 255], ['tablet at counter 3', 496]].map(([n, x], i) => B(x, 14, 210, 58, i === who ? 'f-blue' : 'f-grey', [n, 'd-bold d-small'], [says[i], S])).join('')}${who >= 0 ? A(`M${119 + who * 241} 72 V108`) : ''}${B(14, 112, 692, 50, 'f-green', [`on the server, version ${ver}`, 'd-bold d-small'], [rec, M])}${T(360, 190, line, k + ' d-small d-mid')}`;

  registerGuide('mfe-cross-device-upgrade-flow', {
    schema: 2,
    id: 'mfe-cross-device-upgrade-flow', track: 'design', order: 36, level: 'Hard',
    title: 'Preserve a device-upgrade flow across phone, laptop, and in-store tablet',
    concepts: ['architecture', 'state', 'security', 'ux'],
    verified: '2026-12-25',
    goal: 'Foxglove sells phones. On the bus, Ambrosia chooses a new one and offers the old one in part exchange. In the evening, on the laptop, comes the plan. On Saturday, Ambrosia is standing in the shop in Bath, and Cuthbert at counter 3 has to ask everything again from the start, since the purchase only exists on Ambrosia\'s phone. By the end of this guide you will be able to build a purchase that begins on one device and ends on another. It is safe on a tablet that belongs to everybody, it goes through only once even if two people press the button, and the price is the one that was promised.',
    question: ['Somebody starts to exchange their phone for a new one on the way home, goes on at the laptop and finishes in the shop, on a tablet that is used by all customers. How do you build this? What if the price has changed in the meantime, or two devices are open at once?'],
    ask: [
      'Where does the purchase **live**?',
      'How does it get onto the tablet **without a password**?',
      'Phone and tablet press "Confirm" **at the same time**. What happens?',
      'What does the **next customer** see on the tablet?'
    ],
    plain: 'A longer process with several steps is to be continued on different devices, one of which is public. Nothing may get lost, nothing may happen twice, and nobody may see something that is not theirs.',
    expects: [
      'That the purchase lives on the **server** and devices only show it.',
      'That each change says **which state** it saw.',
      'That the handover uses a **code that is valid once and briefly**, plus a yes on the phone.',
      'That price and stock are **checked again** at the end.',
      'That confirming works **exactly once**, whoever presses.'
    ],
    words: [
      ['Purchase', 'In this guide: the record on the server with all the answers so far.'],
      ['Version', 'A number that goes up by one with each change.'],
      ['409', 'The answer "conflict": what you want to change has changed in the meantime.'],
      ['Handover', 'The phone lets another device into this one purchase.'],
      ['Code', 'Eight letters and digits, also as a QR picture. Valid once, for five minutes.'],
      ['Guest', 'In this guide: the tablet, which may see and change one purchase only.'],
      ['Quote', 'The total, and until when it is promised.'],
      ['Hold', 'Putting something aside for a limited time so that nobody else can buy it.'],
      ['Key', 'A text sent along with an order. The same key a second time gives the same order and no new one.'],
      ['Step-up', 'Proving once more who you are before something important.'],
      ['Shared device', 'A device used by many people one after the other.']
    ],
    prereqs: [['mfe-auth-bff-step-up', 'signing in and step-up'], ['mfe-independent-deploys-canaries', 'saved data and versions'], ['mfe-cross-communication', 'who owns which state']],
    analogy: {
      title: 'the folder at the notary',
      paras: [
        'You are buying a house. The folder with all the papers is not in your bag, it is at the notary\'s office. You can telephone, come by, or send somebody. Everybody always looks into the same folder. Whoever changes something writes the date on it, and if somebody comes with an old copy, the notary says: "This page was replaced yesterday, have a look."',
        'If you want your sister to look into the folder, you do not give her your passport. You telephone: "Somebody will be coming in a moment with the word Heron. It is all right." The word counts for one visit. And when the contract is signed, it is signed. If your sister calls five minutes later and wants to sign as well, she hears: "That is already done", and does not buy a second house.'
      ]
    },
    figures: [
      {
        id: 'where', viewBox: '0 0 720 186', title: 'Three devices, one record',
        desc: 'Phone, laptop and tablet are at the top. Each shows the same record from the server below. The record: phone fern-7, part exchange old-5, plan big, collect in Bath, total 510 pounds, promised until Tuesday, version 5.',
        caption: 'If a device breaks, is replaced or loses its connection, nothing is lost. Only the picture is gone.',
        svg: `${[['phone', 14], ['laptop', 255], ['tablet in the shop', 496]].map(([n, x]) => `${B(x, 14, 210, 40, 'f-blue', [n, R])}${A(`M${x + 105} 92 V58`)}`).join('')}${B(14, 96, 692, 76, 'f-green', ['purchase f1, version 5', 'd-bold d-small'], ['phone: fern-7   tradeIn: old-5   plan: big   collect: Bath', M], ['£510, promised until tomorrow evening', S])}`
      },
      {
        id: 'handover', viewBox: '0 0 720 192', title: 'The handover, with two locks',
        desc: 'First: the phone shows the code. The tablet sends it. The code is now used up. The tablet still sees nothing. Second: the phone asks: is that counter 3 in Bath? After the yes the tablet sees this one purchase.',
        caption: 'If somebody photographs the code over your shoulder and is faster, the phone asks about a strange device. Then you say no.',
        svg: `${B(14, 20, 200, 60, 'f-blue', ['the phone shows', R], ['K7MW-3PXA', M])}${A('M214 50 H276')}${B(280, 20, 180, 60, 'f-yellow', ['tablet types it in', R], ['code is used up', S])}${A('M460 50 H522')}${B(526, 20, 180, 60, 'f-grey', ['sees nothing yet', R])}${A('M616 80 V106 H214')}${B(14, 108, 200, 66, 'f-blue', ['the phone asks', R], ['Counter 3, Bath?', M])}${T(236, 134, 'yes', 'd-good d-small')}${A('M214 146 H522', '-good')}${B(526, 112, 180, 60, 'f-green', ['sees purchase f1', R], ['and nothing else', S])}`
      },
      {
        id: 'conflict', viewBox: '0 0 720 196', title: 'Two devices, one of them out of date',
        desc: 'The laptop has had version 5 open since Thursday. The tablet changes the plan: version 6. Now the laptop sends a change with version 5. Answer 409 with the current record. The laptop shows what is new.',
        caption: 'Without the version, the laptop would silently overwrite what was agreed on in the shop.',
        svg: `${B(14, 20, 190, 50, 'f-grey', ['laptop, since Thursday', R], ['shows version 5', S])}${B(516, 20, 190, 50, 'f-blue', ['tablet, today', R], ['saw 5: plan small', S])}${A('M516 45 H452', '-good')}${B(270, 14, 180, 62, 'f-green', ['server', 'd-bold d-small'], ['now version 6', R])}${B(14, 116, 190, 60, 'f-grey', ['"saw 5:', R], ['collect in York"', R])}${A('M204 146 H266', '-bad')}${B(270, 116, 180, 60, 'f-red', ['409, conflict', 'd-bold d-small'], ['here is version 6', S])}${A('M450 146 H512')}${B(516, 116, 190, 60, 'f-yellow', ['laptop shows:', R], ['"plan changed in Bath"', S])}`
      },
      {
        id: 'last', viewBox: '0 0 720 206', title: 'The last button, step by step',
        desc: 'Five boxes in a row: already ordered? Then the same answer. Is the total still the one that was seen? If not ask. Close: nobody changes anything any more. Hold the phone in stock. Order with key purchase-f1. Below the ways out.',
        caption: 'The order matters. First close, then order. In my first version it was missing, and a plan could be changed while the order was already on its way.',
        svg: `${[['already done?', 'f-grey'], ['same total?', 'f-yellow'], ['close', 'f-blue'], ['hold stock', 'f-yellow'], ['order, once', 'f-green']].map(([t, c], i) => `${B(14 + i * 141, 30, 122, 50, c, [t, 'd-bold d-small'])}${i < 4 ? A(`M${136 + i * 141} 55 H${151 + i * 141}`, '-good') : ''}`).join('')}${A('M75 80 V118')}${A('M216 80 V118', '-bad')}${A('M498 80 V118', '-bad')}${A('M639 80 V118', '-good')}${B(14, 122, 122, 56, 'f-grey', ['the same', S], ['order again', S])}${B(155, 122, 122, 56, 'f-grey', ['show the new', S], ['one, ask again', S])}${B(437, 122, 122, 56, 'f-grey', ['open again,', S], ['another phone?', S])}${B(578, 122, 122, 56, 'f-grey', ['key:', S], ['purchase-f1', M])}`
      },
      {
        id: 'tablet', viewBox: '0 0 720 178', title: 'What the shared tablet may do',
        desc: 'Left, allowed: this one purchase, change answers, confirm with the customer. Right, never: the account, address book, other purchases, saved cards. Below: ends by finished, by disconnect on the phone, or after two minutes without use.',
        caption: 'The tablet is not "signed in as Ambrosia". It is a guest with one door.',
        svg: `${B(14, 14, 338, 92, 'f-green', ['may', 'd-bold d-small'], ['see purchase f1', R], ['change answers in it', R])}${B(368, 14, 338, 92, 'f-red', ['never gets', 'd-bold d-small'], ['the account, old orders', R], ['saved cards, address book', R])}${['"Finished"', '"Disconnect" on the phone', '2 minutes without a touch'].map((t, i) => B(14 + i * 235, 122, 222, 42, 'f-grey', [t, R])).join('')}`
      }
    ],
    steppers: [{
      id: 'days', viewBox: '0 0 720 204', title: 'From Thursday to Saturday',
      desc: 'Seven frames with three devices and the record. 1: Thursday phone, chooses fern-7. 2: phone, part exchange. 3: evening laptop, plan. 4: Saturday, code to tablet. 5: tablet changes plan. 6: both confirm. 7: tablet empty.',
      svg: `<g class="step-frame" data-caption="Step 1: Thursday, on the bus. Ambrosia chooses a phone. The answer goes to the server straight away, not only at the end.">${fr(0, ['chooses fern-7', 'off', 'someone else'], 2, 'phone: fern-7', 'each answer is saved at once')}</g>
        <g class="step-frame" data-caption="Step 2: the old phone is described for the part exchange. Then the bus enters a tunnel. The last answer has not been confirmed, the page says so and tries again.">${fr(0, ['offers old-5', 'off', 'someone else'], 3, 'phone: fern-7   tradeIn: old-5', 'only what the server has confirmed gets a tick')}</g>
        <g class="step-frame" data-caption="Step 3: in the evening, on the laptop. Ambrosia signs in as usual. The page asks the server, and shows the third question, because the first two have answers.">${fr(1, ['in the bag', 'plan big, collect in Bath', 'someone else'], 5, 'fern-7   old-5   plan: big   collect: Bath', 'the next step follows from the answers')}</g>
        <g class="step-frame" data-caption="Step 4: Saturday, in the shop. The phone shows a code. Cuthbert types it into the tablet. On the phone it asks: counter 3 in Bath? Ambrosia taps yes.">${fr(2, ['"Counter 3?" yes', 'open since Thursday', 'may see f1'], 5, 'fern-7   old-5   plan: big   collect: Bath', 'no password on a foreign device', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: Cuthbert advises the small plan. The tablet sends the change with version 5, and it becomes 6. The phone shows it a moment later. The laptop at home knows nothing yet, but it cannot overwrite anything either.">${fr(2, ['shows: plan small', 'still shows version 5', 'plan small'], 6, 'fern-7   old-5   plan: small   collect: Bath', 'whoever has seen an old version gets a 409')}</g>
        <g class="step-frame" data-caption="Step 6: Ambrosia taps Confirm on the phone, Cuthbert at the same time on the tablet. Both get the same order number. Nothing was ordered twice.">${fr(0, ['confirms', 'at home', 'confirms as well'], 8, 'orderId: order-1', 'two presses, one order', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the tablet shows Finished and forgets everything after that. Even if nobody taps, it is empty two minutes later. The next customer sees the start page.">${fr(-1, ['shows the order', 'shows the order', 'start page'], 8, 'orderId: order-1', 'the purchase stays, the guest goes', 'd-good')}</g>`
    }],
    bigPicture: [
      'Most forms live in the browser until somebody taps "Send". That is good for a form of two minutes. A purchase of three days with four devices is something else. Here the sentence that decides everything is: **the purchase is a record on the server, and each device is only a window onto it.** If you have this, "going on at the laptop" is nothing special. It simply is opening the same page again.',
      { figure: 'where' },
      'What is left are the interesting questions: how does a foreign device get in, what happens if two change something, and how does it come to a clean end?'
    ],
    stepsIntro: ['Millicent builds the purchase for Foxglove. The code of this guide has nine tests, with a small imitated database that answers late and refuses writes with an old version. In my first version the tests did not check one race, and I found it only when reading it again. This is described in step 6. It was not tried on real devices.'],
    steps: [
      {
        title: 'put the purchase on the server',
        body: [
          'Each answer is sent at once, and not all at the end. The record contains the answers, a version and the quote. What does **not** need to be in there is a field "current step". The step follows from the answers: it is the first question without one. So the two can never contradict each other.',
          'The server also decides what is allowed. Nobody can choose a plan without a phone, even if a browser sends that. And if somebody chooses a different phone, then the plan and the shop are asked again, since the old ones may not fit. The part exchange stays.',
          'For visitors who are not signed in, a random number in a cookie is the owner for now. When they sign in, the purchase is transferred to the account. Only from then on can it change devices.'
        ]
      },
      {
        title: 'let each change say what it saw',
        body: [
          { figure: 'conflict' },
          'The laptop has been open since Thursday. If it now sends "collect in York", it does so on the basis of an old picture. So each change contains the version that was on the screen. If it no longer fits, the server answers 409 and sends the current record along.',
          'It is important that the **database** checks this as well: "write version 6, but only if it is 5 now". If one only checks beforehand in the code, two changes can slip through at the same moment. In the test, both arrive at once, and exactly one gets through.',
          'What does the person see? Not "Error 409", but: "The plan was changed in the shop in Bath. Do you still want to collect in York?" With one tap it goes on.'
        ]
      },
      {
        title: 'hand it over to the tablet',
        body: [
          { figure: 'handover' },
          'The simplest solution would be: Ambrosia signs in on the tablet. Then the password is typed in on a foreign device in public, and the tablet can get at the whole account. That is the worst of all solutions.',
          'Instead the phone, which is already signed in, asks for a code. Eight characters, without those that look alike, as I and 1 do. It is valid for five minutes and once. It is not a sign-in and opens only this one purchase. And only a tablet that is itself known as a device of the shop may use it.',
          'Then comes the second lock: the phone shows **who** used the code, and asks. Without this question, whoever is quickest to photograph the code would be in.',
          { stepper: 'days' }
        ]
      },
      {
        title: 'treat the tablet as a stranger',
        body: [
          { figure: 'tablet' },
          'The tablet stores nothing: no `localStorage`, no suggestions in form fields. It keeps the guest number in memory only. After "Finished" the page is loaded completely anew, so that nothing is left in memory or behind the Back button.',
          'What counts is the clock on the **server**. After two minutes without a request, the guest is gone, even if the tablet has crashed and can clean nothing up. In the test, the tablet still gets in after 119 seconds, and no longer 121 seconds after that.',
          { callout: { kind: 'warn', paras: ['Two minutes are not long if somebody is reading the terms of a contract. So the tablet warns after 90 seconds: "Are you still there?" A tap is a request, and the clock starts again. And for people who need more time, the shop can extend it.'] } }
        ]
      },
      {
        title: 'keep the promise about the price',
        body: [
          'On Thursday it said £510. On Saturday the phone has become £50 more expensive. Which price counts? This is not decided by the code but by the business. But the code has to know the answer. At Foxglove: a quote is valid for one day. In the test it is still the old price after an hour, even though the price list has changed.',
          'After that it is calculated anew. And now the main thing: the confirmation contains the total **that was on the screen**. If the server gets a different one, it does not order. It says: "It was £510, now it is £560. Is that all right?" So nobody can ever be charged for a sum that they have not seen.',
          'In the same way with the stock: only a hold for a limited time is a promise. If you say "still 1 in stock" on Thursday, do not say it is reserved.'
        ]
      },
      {
        title: 'confirm exactly once',
        body: [
          { figure: 'last' },
          'Two devices, a double tap, a lost answer and a second attempt: all of this ends in "confirm" being called several times. The order gets a key made from the purchase, `purchase-f1`. The same key gives the same order. All three calls in the test receive `order-1`.',
          'What I missed at first: between "total checked" and "order placed" a few hundred milliseconds go by. During this time, the other device could change the plan. Then the big one would be ordered and the small one shown. So the purchase is **closed** first, with a write that only succeeds if nothing has changed. From then on, changes are refused. Only after that is the order placed.',
          'If the server crashes in the middle, the purchase remains closed. The next attempt sees this, and goes on with the same key. For this there is a test, too: it goes on nine days later, at the old price.'
        ]
      },
      {
        title: 'tell the others, and tidy up',
        body: [
          'After each change the server sends a short message to the other open devices: "f1 is now version 6". They fetch the record. Server-sent events are sufficient, since it goes in one direction only. If the connection is missing, the page asks again when somebody returns to it. The message is a convenience. What makes it safe is the version.',
          { table: { title: 'What can go wrong on a Saturday', head: ['What happens', 'What people see'], rows: [
            ['The shop\'s network is gone', '"Saved up to: plan." It goes on at the phone'],
            ['Laptop at home still open', 'It shows the finished order'],
            ['Code was typed too late', '"Expired", a new one with one tap'],
            ['Strange device used the code', 'The phone asks, answer no'],
            ['Price has changed', 'Old and new next to each other, and a question'],
            ['Last phone just sold', '"Sold out", the answers stay'],
            ['Customer simply leaves', 'Tablet empty after two minutes']
          ] } },
          'And purchases that nobody finishes? After 30 days they are deleted, together with everything in them. This is also said on the first page.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview, this question sounds like a hundred details. Begin with the one sentence: the purchase lives on the server, and devices are windows. Then go along the story: bus, laptop, shop. At each change of place there is exactly one problem to be solved: going on, the version, the handover, the end.',
      'And ask for the rules that only the business knows. How long is a price valid? May a member of staff change something without the customer? What has to be signed? A good answer shows where these rules live in the system, and does not make them up.'
    ],
    staffIntro: 'A staff-level answer adds four things: when one has to prove again who one is, how members of staff act, how several teams share the purchase, and how one changes it while people are in the middle of it.',
    staffPoints: [
      { title: 'Prove it again before it gets serious', body: [
        'With the code, the tablet may see and prepare. But a contract, a credit check or a new SIM for an existing number is something that thieves are very interested in. Whoever gets the number gets the codes for the bank. So for these steps there is a step-up, and on the **phone** and not on the tablet: "Counter 3 wants to transfer your number. Confirm with your face." This way the secret stays on the device that belongs to the person.',
        { callout: { kind: 'staff', paras: ['Think of the case in which the phone is broken. That is precisely why many people come to the shop. For them there is a second way, with an identity card and two members of staff. It is slower and is logged. If you only build the elegant way, the staff will invent the other one themselves.'] } }
      ] },
      { title: 'Who did it?', body: [
        'Each change is written down: when, which version, which device, and who. Ambrosia herself or Cuthbert for Ambrosia. It is a list to which one only adds. If somebody says in March "I never wanted the big plan", one looks it up. This protects both sides. And one can see how often changes are made at the counter, which says something about the questions on the website.'
      ] },
      { title: 'Several teams, one purchase', body: [
        'The part exchange is done by one team, the plans by another, the shops by a third. Each brings its page as a remote. If each had its own storage, the purchase would be in three places. So one team owns the record, its version and its end. The others own **their answer** in it: they say how it looks, check it and calculate its price. The rule "a new phone deletes the plan" lives with the owner of the record, since it concerns several.'
      ] },
      { title: 'Changing it while people are in the middle of it', body: [
        'If you add a question, there are thousands of half-finished purchases without it. As the step follows from the answers, this almost solves itself: the first question without an answer is simply the new one. People are led back to it, with a sentence as to why. If you remove a question, the answer stays in the record and is ignored. What is dangerous is a changed **meaning**, such as "big" now being a different plan. Then take a new name for it.'
      ] }
    ],
    walks: [
      { label: 'flow.js: the record and its rules', lang: 'js',
        code: `// The purchase lives on the server. Every device only shows it and suggests changes.
const order = ['phone', 'tradeIn', 'plan', 'collect'];
const dependsOn = { phone: ['plan', 'collect'], collect: [] };       // a new phone: choose these again

export const stepOf = flow => flow.orderId ? 'done' : order.find(k => !(k in flow.answers)) ?? 'confirm';

export function makeFlows({ db, prices, newId, now = Date.now }) {
  return {
    async start(customer) {
      const flow = { id: newId(), customer, version: 1, answers: {}, orderId: null };
      await db.put(flow, 0);
      return flow;
    },

    // \`seen\` is the version that this device had on its screen.
    async answer(id, seen, question, value) {
      const flow = await db.get(id);
      const at = order.indexOf(question);
      if (flow.version !== seen) return { status: 409, flow };        // another device was faster
      if (flow.orderId || flow.closing || at < 0) return { status: 422, flow };
      if (order.slice(0, at).some(k => !(k in flow.answers))) return { status: 422, flow };   // no jumping

      const answers = { ...flow.answers, [question]: value };
      if (flow.answers[question] !== value) for (const k of dependsOn[question] ?? []) delete answers[k];
      const next = { ...flow, answers, version: seen + 1, quote: prices(answers, now()) };
      return await db.put(next, seen) ? { status: 200, flow: next } : { status: 409, flow: await db.get(id) };
    },
  };
}`,
        notes: [
          '`db.put(row, expected)` writes only if the stored version is `expected`. In SQL: `UPDATE ... WHERE id = ? AND version = ?`, and then look at the number of changed rows.',
          'The answer 409 already contains the current record. This saves the device a second request.',
          'Beforehand somebody has to check that this purchase belongs to this customer or guest. This is not shown here.'
        ] },
      { label: 'handover.js: the code and the guest', lang: 'js',
        code: `// From the customer's phone to the tablet at the counter. The code opens one purchase, nothing else.
import { randomInt, randomUUID } from 'node:crypto';

const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';                     // no I, L, O, 0, 1
const makeCode = () => Array.from({ length: 8 }, () => letters[randomInt(letters.length)]).join('');

export function makeHandover({ now = Date.now, minutes = 5, idle = 2 } = {}) {
  const codes = new Map(), guests = new Map();

  return {
    offer(flowId) {                                     // the signed-in phone asks for a code
      const code = makeCode();
      codes.set(code, { flowId, until: now() + minutes * 60_000 });
      return code;
    },
    redeem(code, tablet) {                              // the tablet, signed in as a shop device
      const found = codes.get(code);
      codes.delete(code);                               // used once, whatever comes next
      if (!found || found.until <= now()) return null;
      const guest = { id: randomUUID(), flowId: found.flowId, tablet, allowed: false, last: now() };
      guests.set(guest.id, guest);
      return guest.id;                                  // sees nothing yet
    },
    allow(guestId, flowId) {                            // the phone: "Yes, counter 3"
      const guest = guests.get(guestId);
      if (guest?.flowId === flowId) guest.allowed = true;
    },
    use(guestId) {                                      // before each request from the tablet
      const guest = guests.get(guestId);
      if (!guest?.allowed || now() - guest.last > idle * 60_000) { guests.delete(guestId); return null; }
      guest.last = now();
      return guest.flowId;
    },
    end: guestId => guests.delete(guestId),             // "Finished" on the tablet, "Disconnect" on the phone
  };
}`,
        notes: [
          '`randomInt` from `node:crypto` cannot be predicted, unlike `Math.random`.',
          'Eight characters out of 31 give about 850 billion codes. In addition, limit the attempts per tablet.',
          'For real, codes and guests are in a shared store that forgets them by itself after the time.'
        ] },
      { label: 'confirm.js: the last button', lang: 'js',
        code: `// The last button. Two devices, two days later, a double tap: one order, at the price that was seen.
import { stepOf } from './flow.js';

export async function confirm(deps, id, seenTotal) {
  const { db, prices, stock, place, now = Date.now } = deps;
  let flow = await db.get(id);
  if (flow.orderId) return { status: 200, orderId: flow.orderId };     // somebody has already done it
  if (stepOf(flow) !== 'confirm') return { status: 422 };

  const save = async change => {
    const next = { ...flow, ...change, version: flow.version + 1 };
    return await db.put(next, flow.version) ? (flow = next) : null;
  };

  const valid = flow.closing || flow.quote.until > now();
  const quote = valid ? flow.quote : prices(flow.answers, now());
  if (quote.total !== seenTotal) {                                     // show it, let them decide again
    if (!valid) await save({ quote });
    return { status: 409, why: 'price', was: seenTotal, is: quote.total };
  }
  // From here on nobody can change an answer. If somebody was faster: look again.
  if (!flow.closing && !await save({ quote, closing: true })) return confirm(deps, id, seenTotal);

  if (!await stock.hold(flow.answers.phone, id)) {
    await save({ closing: false });
    return { status: 409, why: 'sold out' };
  }
  const orderId = await place(flow, \`purchase-\${id}\`);                 // same key, same order
  await save({ orderId, closing: false });                             // or the other device did it
  return { status: 200, orderId };
}`,
        notes: [
          '`place` is the ordering system. It has to know the key and give back the same order for the same key.',
          'If the purchase remains closed because of a crash, a small job picks it up and calls `confirm` again.'
        ] }
    ],
    demos: [
      {
        title: 'Two devices, one purchase',
        intro: 'The tablet and the laptop show the same purchase. Change something on one of them, and then on the other without reloading.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="dv-on" checked> changes carry the version</label></div>
          <div class="demo-stage dv-grid"><section><strong>Laptop</strong><p class="dv-l"></p><button type="button" class="demo-btn dv-ly">Collect in York</button> <button type="button" class="demo-btn dv-lr">Reload</button></section><section><strong>Tablet</strong><p class="dv-t"></p><button type="button" class="demo-btn dv-ts">Small plan</button> <button type="button" class="demo-btn dv-tr">Reload</button></section><section><strong>Server</strong><p class="dv-s"></p><button type="button" class="demo-btn dv-0">Start again</button></section></div><p class="demo-readout dv-read" aria-live="polite"></p>`,
        css: '.dv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;font-size:14px}.dv-grid section{border:1px solid var(--line,#8884);border-radius:8px;padding:10px}.dv-grid p{margin:8px 0}',
        js(root, G) {
          const $ = s => root.querySelector(s), first = { v: 5, plan: 'big', shop: 'Bath' }; let server, l, t;
          const say = x => `version ${x.v}: plan ${x.plan}, ${x.shop}`; const draw = msg => { G.put($('.dv-l'), say(l)); G.put($('.dv-t'), say(t)); G.put($('.dv-s'), say(server)); if (msg) G.put($('.dv-read'), msg); };
          const send = (seen, change, who) => { if ($('.dv-on').checked) { if (seen.v !== server.v) { draw(`409 for the ${who}: it saw version ${seen.v}, the server has ${server.v}. Reload, look, decide again.`); return seen; } server = { ...server, ...change, v: server.v + 1 }; draw(); return { ...server }; } const lost = seen.plan !== server.plan ? 'the small plan' : seen.shop !== server.shop ? 'York' : ''; server = { ...seen, ...change, v: server.v + 1 }; draw(); G.put($('.dv-read'), lost ? `Saved, and ${lost} is gone. Nobody has noticed.` : 'Saved.'); return { ...server }; };
          const start = () => { server = { ...first }; l = { ...first }; t = { ...first }; draw('Both show version 5.'); };
          $('.dv-ly').addEventListener('click', () => { const n = l; l = send(l, { shop: 'York' }, 'laptop'); if (l !== n) { draw($('.dv-on').checked ? `Saved as version ${l.v}. The tablet does not know it yet.` : ''); } }); $('.dv-ts').addEventListener('click', () => { const n = t; t = send(t, { plan: 'small' }, 'tablet'); if (t !== n) { draw($('.dv-on').checked ? `Saved as version ${t.v}. The laptop does not know it yet.` : ''); } });
          $('.dv-lr').addEventListener('click', () => { l = { ...server }; draw('The laptop is up to date.'); }); $('.dv-tr').addEventListener('click', () => { t = { ...server }; draw('The tablet is up to date.'); }); $('.dv-0').addEventListener('click', start); $('.dv-on').addEventListener('change', start); start();
        },
        read: 'First "Small plan", then "Collect in York" on the laptop. Then the same again without the tick: the small plan silently disappears.'
      },
      {
        title: 'The code at the counter',
        intro: 'Ambrosia\'s phone shows a code. Who uses it, when, and what does Ambrosia answer?',
        markup: `<div class="demo-controls"><label>Who types it in <select class="hc-w"><option value="shop">counter 3 in Bath</option><option value="thief">somebody who photographed it</option></select></label><label>After <input type="range" class="hc-m" min="0" max="10" value="1"> <span class="hc-min"></span></label><label>Answer on the phone <select class="hc-a"><option value="yes">yes, if it is counter 3</option><option value="none">no answer</option></select></label><label>Then idle for <select class="hc-i"><option value="1">1 minute</option><option value="3">3 minutes</option></select></label></div>
          <div class="demo-stage"><ol class="hc-list"></ol></div><p class="demo-readout hc-read" aria-live="polite"></p>`,
        css: '.hc-list{margin:0;padding-left:22px;font-size:14px;display:grid;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const m = +$('.hc-m').value, shop = $('.hc-w').value === 'shop', yes = $('.hc-a').value === 'yes', idle = +$('.hc-i').value, rows = ['The phone gets a code, valid for 5 minutes.']; G.put($('.hc-min'), `${m} min`); let end;
            if (m >= 5) { rows.push(`After ${m} minutes the code has expired.`); end = 'Nobody gets in. A new code takes one tap.'; } else { rows.push(shop ? 'Counter 3 uses it. The code is now used up.' : 'A strange device uses it. The code is now used up.'); if (!shop) { rows.push('This device is not one of the shop\'s devices, and is refused.', 'At counter 3 it says: code invalid.'); end = 'The photo was worth nothing. Ambrosia takes a new code.'; } else if (!yes) { rows.push('The phone asks: "Counter 3 in Bath?" Nobody answers.'); end = 'The tablet goes on seeing nothing.'; } else { rows.push('The phone asks: "Counter 3 in Bath?" Yes.', 'The tablet sees this one purchase.'); if (idle > 2) { rows.push('Nobody touches the tablet for 3 minutes.'); end = 'The server has thrown the guest out. The next customer sees the start page.'; } else end = 'The tablet is still in. Each request starts the 2 minutes again.'; } }
            G.put($('.hc-list'), rows.map(t => G.el('li', {}, t))); G.put($('.hc-read'), end); }
          for (const c of ['.hc-w', '.hc-a', '.hc-i']) $(c).addEventListener('change', show); $('.hc-m').addEventListener('input', show); show();
        },
        read: 'Look for all five endings. In only one of them can the tablet still see something.'
      }
    ],
    mistakes: [
      { wrong: 'The purchase is in `localStorage` or in the memory of the page.', right: 'On the server, answer by answer. A device is only a window.' },
      { wrong: 'A field "step: 3" next to the answers.', right: 'Derive the step from the answers. Then they cannot contradict each other.' },
      { wrong: 'Changes without a version.', right: 'An old tab silently overwrites what was agreed on in the shop.' },
      { wrong: 'A sign-in token in the QR code.', right: 'A code for one purchase, valid once, five minutes, plus a yes on the phone.' },
      { wrong: 'The customer signs in on the tablet.', right: 'The tablet is a guest with one door and gets no password.' },
      { wrong: 'Confirming without the total that was seen.', right: 'If the price is different, show both and ask again.' },
      { wrong: 'First order, then close.', right: 'Close first. Otherwise somebody changes the plan while the order is on its way.' }
    ],
    say: [
      'The purchase is a record on the server, with answers and a version. Each device only shows it, so going on at another one is nothing special. The current step is the first question without an answer, and the server refuses jumps.',
      'Each change says which version it saw, and the database writes only if this is still the current one. Otherwise there is a 409 with the new record, and the page shows what has changed. An open laptop can therefore not overwrite anything.',
      'Onto the shop\'s tablet it goes with a code from the signed-in phone: for one purchase, valid once, for five minutes. After that the phone asks which device it was. The tablet is only a guest, stores nothing, and the server throws it out after two minutes without a request.',
      'When confirming, the total that was on the screen comes along. If it is no longer right, we ask again. Then the purchase is closed, the stock held, and the order placed with a key that belongs to the purchase. Two devices, a double tap or a crash all result in one order.'
    ],
    follow: [
      ['Why not simply let the customer sign in on the tablet with a passkey?', 'With a passkey on the phone, this would be safe from the password being read, and that is a big step. But the tablet would then be signed in as the customer, with the whole account: old orders, addresses, saved cards. If the member of staff forgets to sign out, the next customer sees everything. The code gives only what is needed for this one purchase. For the important step at the end one can still ask for the passkey, on the customer\'s own phone.'],
      ['What if there is no network in the shop?', 'Then the tablet cannot confirm anything, and it says so clearly. What was already saved is on the server, and the customer\'s phone often has a network of its own. So the purchase can be finished there. I would not let the tablet work offline: it would have to store personal data for this, which we do not want on a shared device, and price and stock could not be checked. For the shop as a whole, a second connection over mobile is cheaper than any program for this.'],
      ['How do you recognise that somebody goes on with the wrong purchase?', 'There may be several: one for themselves, one for the daughter. So the first page shows a short list when there is more than one, with the phone and the date: "Fern 7, begun on Thursday". The code for the tablet is always for exactly one of them. When somebody starts a new one although there is an open one, we ask once: "Go on, or begin anew?" Never merge two purchases automatically. That nearly always goes wrong, and nobody understands it.'],
      ['Should one take a ready-made workflow engine for this?', 'If the process consists of five questions and an ending, a table and three functions are easier to understand and to test. It is different once things happen **between** the steps that take days: wait for the old phone to arrive, check it, reduce the price, send a reminder. Then an engine that keeps waiting processes and repeats failed steps is worth it. The idea remains the same: the state is on the server, each step can be repeated, and devices only look at it.'],
      ['What do you measure to see whether it works?', 'How many purchases are continued on a second device, and how many of these are finished, in comparison with those on one device. How often there is a 409, and whether people go on after it or give up. How long the handover at the counter takes, from the tap to the first picture on the tablet. More than 20 seconds, and the staff will ask everything again themselves. And ask Cuthbert. One hour at the counter shows you more than each of these numbers.']
    ],
    quiz: [
      ['Where is the state of the purchase stored?', 'On the server, after each answer. Devices only show it.'],
      ['Why is there no field for the current step?', 'It follows from the answers: the first question without one. So nothing can contradict it.'],
      ['The laptop sends a change with version 4, but it is 5 already. What happens?', '409, together with the current record. The page shows what changed and asks again.'],
      ['Which two locks does the handover have?', 'The code, valid once and for five minutes, and the question on the phone about which device it was.'],
      ['Who ends the visit on the tablet if it has crashed?', 'The server, after two minutes without a request.'],
      ['Why does the confirmation contain the total?', 'So that nobody orders at a price that they have not seen.'],
      ['Why is the purchase closed before the order is placed?', 'Otherwise somebody could change an answer while the order is already on its way.']
    ],
    takeaways: [
      'The purchase lives on the server.',
      'The step follows from the answers.',
      'Each change says which version it saw.',
      'A code: one purchase, once, five minutes.',
      'And then a yes on the phone.',
      'The tablet is a guest and forgets everything.',
      'Confirm the total that was seen.',
      'Close, hold, order: exactly once.'
    ],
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
      good: [
        'The flow is a **versioned record on the server**; devices are windows. Step = first question without an answer. Each change says which version it saw, the database writes only if it is still current, else 409 plus the new record. Shared tablet: a **code** from the signed-in phone (one purchase, once, 5 min) and a yes on the phone; a guest with one door, thrown out by the server after 2 idle minutes.',
        'Confirm: already done? same order. Total different from what was **seen**? ask again. Then **close** the record (compare and set) before holding stock and ordering with an idempotency key made from the purchase. Two devices, a double tap or a crash: one order.'
      ],
      code: { lang: 'js', tags: ['state', '409', 'idempotency', 'handover'], src: "// db.put(row, expected) writes only if the stored version is `expected`\nexport async function confirm(deps, id, seenTotal) {\n  const { db, stock, place } = deps;\n  const flow = await db.get(id);\n  if (flow.orderId) return { status: 200, orderId: flow.orderId };\n  if (flow.quote.total !== seenTotal) return { status: 409, is: flow.quote.total };\n\n  const closed = { ...flow, closing: true, version: flow.version + 1 };\n  if (!flow.closing && !await db.put(closed, flow.version))\n    return confirm(deps, id, seenTotal);                   // somebody was faster: look again\n\n  if (!await stock.hold(flow.answers.phone, id)) return { status: 409, why: 'sold out' };\n  const orderId = await place(flow, `purchase-${id}`);     // same key, same order\n  const last = flow.closing ? flow : closed;\n  await db.put({ ...last, orderId, version: last.version + 1 }, last.version);\n  return { status: 200, orderId };\n}" }
    }
  });
})();
