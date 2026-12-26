(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: page, client, quarry, the message between them, the book of the quarry.
  const fr = (what, page, client, arrow, msg, book, note, pk = 'f-grey', bk = 'f-green') => `${T(12, 20, what, 'd-warn')}${B(12, 40, 150, 70, pk, ['page', 'd-bold'], [page, S])}${A('M164 75 H196')}${B(200, 40, 170, 70, 'f-blue', ['client', 'd-bold'], [client, S])}
    ${arrow === 'to' ? A('M372 75 H536') : arrow === 'back' ? A('M536 75 H374', '-good') : arrow === 'lost' ? A('M536 75 H456', '-bad') + T(440, 81, 'x', 'd-bad d-mid') : L('M372 75 H536')}${T(454, 60, msg, M + ' d-mid')}
    ${B(540, 40, 168, 70, bk, ['quarry', 'd-bold'], [book, S])}${T(12, 150, note)}`;

  registerGuide('frontend-api-client', {
    schema: 2,
    id: 'frontend-api-client', track: 'design', order: 15, level: 'Medium',
    title: 'Design a frontend API client: timeouts, retries, errors and idempotency',
    concepts: ['api', 'architecture', 'reliability', 'security'],
    verified: '2026-12-25',
    goal: 'Marit is a sculptor and orders marble from a quarry, on a phone, in a valley with a weak signal. The page said "Something went wrong", so Marit pressed "Order" again. On Thursday, a lorry brought two blocks of two tonnes each. By the end of this guide you will be able to design the one place through which all requests of a frontend go: with a limit for the time, one shape for all failures, a second try only where it is safe, and an order that is never there twice.',
    question: ['Design a frontend API client.'],
    ask: [
      'Every team calls **`fetch`** in its own way. You build one client for all. What does it do, and what does it leave alone?',
      'Which failed requests may be sent **again**, and which must not?',
      'An order was sent, and the answer was **lost**. What do you do?',
      'Ten requests get **401** at the same moment. What happens?'
    ],
    plain: 'The page never waits for ever. If something fails, you read what you can do now. A short break in the network is not even noticed. And if you press "Order" twice because nothing happened, you still get one block of marble.',
    expects: [
      'That you know what `fetch` does **not** do: no limit of its own for your patience, and a 500 is not an error for it.',
      'That you put the parts into **layers**, and can say why this order.',
      'That you separate "it did not happen" from "**we do not know**".',
      'That the key against double orders belongs to the **wish** of the person and not to the request.',
      'That pages see kinds of failures, and not numbers and foreign JSON.'
    ],
    words: [
      ['Client', 'Here: the piece of our own code through which all requests go.'],
      ['Timeout', 'A limit after which we stop waiting.'],
      ['Budget', 'The time for a request with all its attempts together.'],
      ['`AbortSignal`', 'An object that tells a request to stop. Several can be joined with `AbortSignal.any`.'],
      ['Idempotent', 'Doing it twice has the same effect as doing it once.'],
      ['Idempotency key', 'A name for one wish. The server does the same name only once.'],
      ['Backoff', 'To wait longer before each new attempt.'],
      ['`Retry-After`', 'A header in which the server says how long to wait.'],
      ['401', 'The server does not know who you are, for example because the visit has run out.'],
      ['Single flight', 'Many ask for the same thing, one request goes out, and all get its answer.'],
      ['`ApiError`', 'Our own kind of error, with the same fields for every failure.'],
      ['Request id', 'A name for one request that is in the logs on both sides.'],
      ['Layer', 'A function around another one that adds one ability.'],
      ['Gateway', 'A server between browser and services that passes requests on.']
    ],
    prereqs: [
      ['retry-backoff-jitter', 'the loop of attempts itself, waits and chance'],
      ['fix-fetch-race', 'why requests are stopped at all'],
      ['async-errors-boundaries', 'where errors go in async code']
    ],
    analogy: {
      title: 'the messenger to the quarry',
      paras: [
        'Before there were phones, Marit sent a **messenger** up to the quarry. A good messenger had clear orders. "Be back before dark, with or without an answer." "If the bridge is closed, wait an hour and try again, but not more than three times." "If they say that they have no white marble, do not ask again. Come back and tell me exactly that."',
        'One evening the messenger came back without an answer. Did the quarry get the letter? **Nobody knew.** So Marit wrote a number on each letter: order 114. Next morning, the messenger carried the same letter with the same number. The clerk looked into the book, found 114, and said: "That one is cut already. Here is your receipt." Without the number, there would have been two blocks. With a **new** number too.'
      ]
    },
    figures: [
      {
        id: 'layers', viewBox: '0 0 720 226', title: 'Three layers, from the outside to the inside',
        desc: 'Three frames inside each other. Outside: repeat, with the total time of 20 seconds, up to three attempts. In the middle: access, renews the visit after a 401, once for all. Inside: one attempt with its own limit of 8 seconds, fetch, read the whole body, make an ApiError.',
        caption: 'The order matters. A 401 is not a failed attempt, so **access lies inside of repeat**. The short limit counts for one attempt only.',
        svg: `${B(12, 12, 696, 202, 'f-none d-line')}${T(28, 36, '1. repeat', 'd-bold')}${T(692, 36, 'at most 3 attempts, 20 s together', S + ' d-end')}${B(40, 50, 640, 148, 'f-yellow')}${T(56, 74, '2. access', 'd-bold')}${T(664, 74, '401: renew the visit, once for all', S + ' d-end')}${B(68, 88, 584, 94, 'f-blue')}${T(84, 112, '3. one attempt', 'd-bold')}${T(636, 112, 'at most 8 s, with the body', S + ' d-end')}
          ${B(84, 124, 170, 44, 'f-grey', ['fetch', M])}${A('M256 146 H284')}${B(288, 124, 170, 44, 'f-grey', 'read the body')}${A('M460 146 H488')}${B(492, 124, 144, 44, 'f-green', 'data or ApiError')}`
      },
      {
        id: 'lost', viewBox: '0 0 720 220', title: 'Three things that look the same',
        desc: 'Three rows. First: the request never arrived, the quarry has no order. Second: the order was saved and the answer was lost. Third: the answer takes longer than our limit, the order may be saved at any moment. In all three cases the page sees no answer.',
        caption: 'The page cannot tell these apart. So "failed" is the wrong word for an order without an answer: it is **unknown**.',
        svg: `${[['lost on the way there', 200, 'no order', 'f-grey', 'to'], ['lost on the way back', 460, 'one order', 'f-green', 'back'], ['too slow', 460, 'perhaps, or soon', 'f-yellow', 'slow']].map(([t, , b, f, k], i) => `${T(12, 40 + i * 62, t, 'd-bold')}${B(190, 16 + i * 62, 90, 40, 'f-blue', 'client')}${B(590, 16 + i * 62, 118, 40, f, [b, 'd-small'])}${k === 'to' ? A(`M284 ${36 + i * 62} H420`, '-bad') + T(436, 41 + i * 62, 'x', 'd-bad d-mid') : `${A(`M284 ${29 + i * 62} H586`)}${k === 'back' ? A(`M586 ${45 + i * 62} H450`, '-bad') + T(436, 50 + i * 62, 'x', 'd-bad d-mid') : T(436, 50 + i * 62, '… still working …', S + ' d-mid')}`}`).join('')}${T(12, 208, 'What the client sees each time: nothing.', 'd-warn')}`
      },
      {
        id: 'kinds', viewBox: '0 0 720 232', title: 'Six kinds are enough for a page',
        desc: 'A table of boxes. stopped: we did not want it any more, show nothing. offline: no answer at all, say check the connection, keep the input. timeout: too slow, unknown for orders. refused: 4xx, show the reason beside the field. busy: 429 and 5xx, please try again later. broken: an answer that is not JSON, report it.',
        caption: 'A kind answers the question of the page: **what can the person do now?** The number of the status only helps the developer.',
        svg: `${[['stopped', 'not wanted any more', 'show nothing', 'f-grey'], ['offline', 'no answer at all', 'keep the input, offer again', 'f-yellow'], ['timeout', 'too slow', 'the same; for an order: unknown', 'f-yellow'], ['refused', '4xx', 'say why, beside the field', 'f-red'], ['busy', '429 and 5xx', '"Please try again in a moment"', 'f-yellow'], ['broken', 'not our JSON', 'a general sentence, and report it', 'f-red']].map(([k, m, d, f], i) => `${B(12, 8 + i * 37, 120, 30, f, [k, 'd-mono d-bold'])}${T(150, 28 + i * 37, m)}${T(370, 28 + i * 37, d, 'd-dim')}`).join('')}`
      },
      {
        id: 'renew', viewBox: '0 0 720 226', title: 'Ten requests, one renewal',
        desc: 'A time line. Requests 1 to 9 get 401 at the same time. One renewal starts, all nine wait for it, then turn goes from 0 to 1 and they ask again. Request 10 was sent in turn 0 as well, but its 401 comes later, when the renewal is finished. Because its turn is old, it asks again at once, without a second renewal.',
        caption: 'Sharing the running renewal is not enough. The **late** 401 needs the number of the turn.',
        svg: `${T(12, 36, 'requests 1 to 9', 'd-bold')}${B(170, 16, 110, 30, 'f-blue', ['sent', 'd-small'])}${B(286, 16, 60, 30, 'f-red', ['401', M])}${B(352, 16, 118, 30, 'f-grey', ['wait together', 'd-small'])}${B(476, 16, 110, 30, 'f-green', ['again: 200', M])}
          ${T(12, 92, 'renewal', 'd-bold')}${B(352, 72, 118, 30, 'f-yellow', ['one, for all', 'd-small'])}${L('M473 10 V200')}${T(466, 216, 'turn 0', S + ' d-end')}${T(482, 216, 'turn 1', S)}
          ${T(12, 148, 'request 10', 'd-bold')}${B(170, 128, 330, 30, 'f-blue', ['sent in turn 0, slow', 'd-small'])}${B(506, 128, 50, 30, 'f-red', ['401', M])}${B(562, 128, 146, 30, 'f-green', ['again, no renewal', 'd-small'])}`
      },
      {
        id: 'storm', viewBox: '0 0 720 194', title: 'If everybody tries three times',
        desc: 'One click. The browser tries 3 times, for each of these the gateway tries 3 times, that makes 9, and for each of these the service asks the database 3 times: 27 questions for one click.',
        caption: 'Attempts multiply. Agree on **one** place that repeats, and let the others pass the failure on.',
        svg: `${[['one click', '1', 'f-grey', 12], ['browser, x 3', '3', 'f-blue', 192], ['gateway, x 3', '9', 'f-yellow', 372], ['service, x 3', '27', 'f-red', 552]].map(([t, n, f, x], i) => `${B(x, 40, 156, 80, f, [n, 'd-bold'], [t, S])}${i < 3 ? A(`M${x + 158} 80 H${x + 178}`) : ''}`).join('')}${T(360, 160, 'And this happens exactly when the database is in trouble already.', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'order', viewBox: '0 0 720 166', title: 'One order on a bad day',
      desc: 'Seven frames with the page, the client, the quarry and the message between them. Marit orders with key 114, the quarry saves the order, the answer is lost, the client waits, sends the same key again, the quarry finds the key and sends the first answer again, and the page shows the order.',
      svg: `<g class="step-frame" data-caption="Step 1: the form gets a key when it is opened, long before anybody presses a button. The key stands for this one wish.">${fr('Marit opens the form', 'key 114', 'nothing to do', '', 'no request yet', 'book: empty', 'The key is made by the form, not by the client.')}</g>
        <g class="step-frame" data-caption="Step 2: Marit presses Order. The first attempt goes out, with the key in a header and a limit of 8 seconds.">${fr('presses "Order"', 'Sending', 'attempt 1, 8 s', 'to', '1 block, key 114', 'book: empty', 'The button is locked, and the text says "Sending".')}</g>
        <g class="step-frame" data-caption="Step 3: the quarry writes the order into its book, together with the key. Then the signal is gone, and the answer is lost.">${fr('the answer is lost', 'Sending', 'attempt 1', 'lost', '201', 'book: 114, 1 block', 'The order exists. Nobody in the valley knows it.', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 4: the client gets no answer. It may try again, because there is a key. It waits a moment first.">${fr('no answer', 'Sending', 'offline, waits 0.4 s', '', 'silence', 'book: 114, 1 block', 'With a key: safe to repeat. Without one: stop here.', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 5: the second attempt carries the same key and the same order.">${fr('attempt 2', 'Sending', 'attempt 2, 8 s', 'to', '1 block, key 114', 'book: 114, 1 block', 'Not a new wish. The same one, asked again.')}</g>
        <g class="step-frame" data-caption="Step 6: the quarry finds 114 in the book. It does not cut a second block. It sends the first answer again.">${fr('the key is known', 'Sending', 'attempt 2', 'back', '201, order 1', 'book: 114, 1 block', 'One entry in the book, two times the same answer.')}</g>
        <g class="step-frame" data-caption="Step 7: the page shows the order. Marit has noticed nothing but a short wait. The next order gets a new key.">${fr('done', 'Order 1 is placed', 'ready', '', 'nothing on the way', 'book: 114, 1 block', 'One block on the lorry on Thursday.', 'f-green')}</g>`
    }],
    bigPicture: [
      '`fetch` is a good tool, but it leaves four things to you. It has no limit that fits your page; browsers wait for minutes. It is content with a 500 and says only `ok: false`. It never tries again. And it does not know what your errors look like. If each team solves this alone, an app soon has nine half solutions.',
      { figure: 'layers' },
      'So we build one place, about 70 lines of it. In the interview, draw the three layers and say one sentence about each. The best questions come from their **order**.',
      'The guide "Retry with Backoff and Jitter" builds the loop of attempts in detail. Here the loop is one part of a larger design, and the difficult question is another one: what do we **know** when no answer comes?'
    ],
    stepsIntro: [
      'We follow Marit\'s order from the inside to the outside: first one attempt, then its failures, then the second attempt, the visit, and at last the page.'
    ],
    steps: [
      {
        title: 'give one attempt a limit',
        body: [
          'How long would a person wait? For a list perhaps 8 seconds. `AbortSignal.timeout(8000)` makes a signal that stops the request by itself. The page may want to stop it too, because somebody has left. `AbortSignal.any([…])` joins both. All current browsers have both since spring 2024.',
          'A detail that many clients get wrong: `fetch` is finished when the **headers** are there. The body may still be on its way, and it can get stuck. If you clear your timer after `await fetch(…)`, the limit is gone just when it is needed. With one signal for everything, reading the body is covered as well. In our test, the server sends half a list and then nothing, and after the limit the client reports `timeout`.',
          'There are two clocks: one for an attempt, and one for **everything together**, 20 seconds here. Three attempts of 8 seconds with waits in between would otherwise be half a minute. Nobody looks at a spinner for that long.'
        ]
      },
      {
        title: 'give all failures one shape',
        body: [
          { figure: 'kinds' },
          'A failure can be a `TypeError` without a network, a `TimeoutError`, a 422 with a list of fields, or a page of HTML from the network of a hotel, with status 200. Pages should not know any of this. The client turns all of them into an `ApiError` with a **kind**.',
          'We found six kinds by asking what the page would do. `stopped` is no failure: show nothing. `refused` has a reason that belongs beside a field. `busy` will probably pass. And so on. If two kinds lead to the same screen, they are one kind.',
          'Do not lose anything on the way: status, code, fields and the request id stay on the error, and the first error is its `cause`. And do not show the text of the server to people. It was written for developers, and it is in one language.'
        ]
      },
      {
        title: 'ask what we know',
        body: [
          { figure: 'lost' },
          'Now the heart of the matter. No answer came. For a list this is easy: ask again. For an order, three different things may have happened, and from outside they look the same.',
          'So sort requests by one question: **does a second time do any harm?** Reading does not. `PUT /address` sets an address, and setting it twice gives the same address. `DELETE` twice leaves it deleted. All of these may be repeated after `offline`, `timeout` and `busy`. A `POST` that makes something new may not.',
          'And `refused` is never repeated. The quarry will not have white marble because we ask three times.'
        ]
      },
      {
        title: 'give the wish a name',
        body: [
          { stepper: 'order' },
          'With a key, a `POST` may be repeated as well. The server keeps the key together with its first answer, in the **same transaction** as the order. If the key comes again, the first answer goes out again. The browser can only send the key. The protection happens on the server, so this is something that you agree on with the backend team.',
          'Who makes the key? Many clients make one inside of `post()`. That protects against the client\'s own second attempt, but not against Marit, who presses the button again after an error. Then a **new** key goes out, and a second block. So the key belongs to the **form**: it is made when the form opens, and a new one comes after a success.',
          'And if the client gives up in the end? Then the page must not say "failed". It says: "We do not know yet whether your order has arrived. You can safely press again." With a key, this sentence is true.'
        ]
      },
      {
        title: 'renew the visit once',
        body: [
          { figure: 'renew' },
          'After some time, the visit runs out, and all requests get 401. The page should not notice it. The second layer asks for a new visit and then repeats the request.',
          'Ten requests at once must not start ten renewals. With many systems, a renewal makes the one before it invalid, so the ten would throw each other out, and Marit would have to sign in. So the first one starts, and the others wait for the same promise.',
          'There is a gap that is easy to miss. The tenth 401 may arrive when the renewal is **already finished**. No promise is running, so a simple client starts a second renewal. We count turns: each request remembers in which turn it was sent. If the turn has changed since then, a new visit is there already, and the request just goes again.',
          'After the repeat, a second 401 is passed on. Otherwise the client goes in circles, for ever.'
        ]
      },
      {
        title: 'listen to the server, and do not make it worse',
        body: [
          'When a server says `Retry-After: 30`, it knows more than we do. We obey. But if the wait is longer than our total time, we do not sit there with a spinner. We stop at once and tell the page `busy`, together with the time, so that it can say something useful.',
          { figure: 'storm' },
          'Each layer that repeats multiplies the load. Ask in the interview: "Does the gateway repeat as well?" If yes, one of the two should stop. Many teams let the browser repeat, because only the browser notices a lost signal, and forbid it further inside.',
          'And show restraint for things that nobody waits for. A counter that is loaded in the background does not need three attempts.'
        ]
      },
      {
        title: 'keep the pages simple, and look inside',
        body: [
          'Pages do not see addresses. They see functions with names: `quarry.order(order, key)`. If an address changes, one file changes. This is also the place for types and, for the important answers, a check of the shape with a library such as Zod. A wrong shape is then a `broken` answer at the border, and not a white page three components later.',
          'What the client should **not** do is just as important. No cache; TanStack Query or your framework does this better, and it takes our functions as they are. No messages on the screen; only the page knows whether a failure is worth one. And no retry in both places: turn it off in the library or here.',
          'For each request, one line goes out: method, path, kind, number of attempts, time, request id. The id is in the log of the server too. When Marit writes "it did not work at four o\'clock", you find both sides in a minute. Leave out the body and everything after the `?`. Names and addresses do not belong into logs.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What may be sent again?' },
      { table: { title: 'Method and kind decide together', head: ['Request', 'offline, timeout', 'busy', 'refused', '401'], rows: [['`GET`', 'yes', 'yes', 'no', 'renew, once more'], ['`PUT`, `DELETE`', 'yes', 'yes', 'no', 'renew, once more'], ['`POST` with key', 'yes, same key', 'yes, same key', 'no', 'renew, once more'], ['`POST` without key', 'no: unknown', 'no: unknown', 'no', 'renew, once more']], note: 'After a 401 the server has not done anything yet, so even a `POST` without a key may go again.' } },
      'One rule for `PUT` and `DELETE`: check that they are really built like this. A `DELETE /orders/last` deletes another order the second time.'
    ],
    staffIntro: 'A senior answer adds four things: the change of an order that is unknown, several tabs, a switch for bad days, and how such a client comes into an old app.',
    staffPoints: [
      { title: 'The wish changes after "unknown"', body: [
        'Marit gets no answer, changes one block to two, and presses again. Same key or new key? With the same key, a good server says: "This key belongs to another order", because it compares the content. With a new key, there may be three blocks. Neither is right. The page must **ask first**: load the list of orders, look for the key, and then offer to change the order that is there. So let the server return the key in the list.'
      ] },
      { title: 'More than one tab', body: [
        'Turns and the shared promise live in one tab. Three tabs that wake up in the morning make three renewals. If each renewal makes the last one invalid, put the renewal into `navigator.locks.request("renew", …)`: one tab after the other, and each one looks first whether the visit is fresh again. Better still, ask the backend to accept the old one for some seconds.',
        { callout: { kind: 'staff', paras: ['If you can choose, keep the visit in a cookie that JavaScript cannot read, as here. The client then holds no secret at all, only a number of the turn.'] } }
      ] },
      { title: 'A switch for bad days', body: [
        'When half of all requests fail, new attempts only add load. Count the last results for each service. If too many are bad, stop repeating for some time and let each failure through at once. People get an honest answer faster, and the server gets air. This is a small counter, and it should be visible in your charts, or somebody will search for a day.'
      ] },
      { title: 'Into an old app, step by step', body: [
        'Nobody can change 200 calls in one week. First put the client in as a replacement for `fetch` with limits and logs only, without new attempts. This already shows which addresses are slow and which answers are not JSON. Then turn on repeating for `GET`. Then the keys, one form after the other, beginning with the one where money moves. A lint rule forbids new calls of `fetch` outside of the client.'
      ] }
    ],
    walks: [
      { label: 'errors.js: one shape for every failure', lang: 'js',
        code: `// errors.js: every failure has the same shape
export class ApiError extends Error {
  constructor(kind, { status = null, code = null, fields = null, id = null, after = null, cause } = {}) {
    super(\`\${kind}\${status ? \` \${status}\` : ''}\${code ? \` \${code}\` : ''}\`, { cause });
    Object.assign(this, { name: 'ApiError', kind, status, code, fields, id, after });
  }
}
// stopped: we did not want it any more     timeout: too slow      offline: no answer at all
// refused: 4xx, asking again is useless    busy: 429, 5xx         broken: an answer that we cannot read

export async function readAnswer(response) {
  const id = response.headers.get('x-request-id');
  const text = await response.text();                       // this waits for the whole body
  let data = null;
  try { data = text ? JSON.parse(text) : null; }
  catch { throw new ApiError('broken', { status: response.status, id }); }   // HTML from a proxy, half a body
  if (response.ok) return data;
  const wait = response.headers.get('retry-after');
  throw new ApiError(response.status === 429 || response.status >= 500 ? 'busy' : 'refused', {
    status: response.status, id, code: data?.code, fields: data?.fields,
    after: wait === null ? null : /^\\d+$/.test(wait) ? wait * 1000 : Math.max(0, new Date(wait) - Date.now()) || null,
  });
}`,
        notes: [
          'The body is read as text first. With `response.json()`, an empty answer and a page of HTML would give the same strange `SyntaxError`.',
          '`Retry-After` can be a number of seconds or a date. Both become milliseconds here. In a request to another origin, the server must allow you to read this header.'
        ] },
      { label: 'client.js: repeat, access, attempt', lang: 'js',
        code: `// client.js: one request passes three layers: repeat, access, attempt
import { ApiError, readAnswer } from './errors.js';

const REPEATABLE = new Set(['GET', 'HEAD', 'PUT', 'DELETE']);
const pause = (ms, signal) => new Promise((yes, no) => {
  const timer = setTimeout(yes, ms);
  signal.addEventListener('abort', () => { clearTimeout(timer); no(signal.reason); }, { once: true });
});

export function createClient({ base, renew, once = 8000, total = 20_000, tries = 3, tell = () => {}, fetch = globalThis.fetch }) {
  let turn = 0, renewing = null;

  // Layer 3: one attempt, with a limit that also covers the body
  async function attempt(method, path, { body, key, signal, id }) {
    const limit = AbortSignal.timeout(once);
    try {
      return await readAnswer(await fetch(base + path, {
        method, signal: AbortSignal.any([signal, limit]), credentials: 'include',
        headers: { accept: 'application/json', 'x-request-id': id, ...(body !== undefined && { 'content-type': 'application/json' }), ...(key && { 'idempotency-key': key }) },
        body: body === undefined ? undefined : JSON.stringify(body),
      }));
    } catch (error) {
      if (error instanceof ApiError || signal.aborted) throw error;
      throw new ApiError(limit.aborted ? 'timeout' : 'offline', { id, cause: error });
    }
  }

  // Layer 2: if the visit has run out, renew it once for all, then ask again
  async function withAccess(run) {
    const mine = turn;
    try { return await run(); }
    catch (error) {
      if (error.status !== 401 || !renew) throw error;
      if (mine === turn) await (renewing ??= renew().then(() => { turn++; }).finally(() => { renewing = null; }));
      return run();                                       // a second 401 goes to the caller
    }
  }

  // Layer 1: repeat what may be repeated, within the total time
  async function request(method, path, { body, key, signal } = {}) {
    const end = AbortSignal.timeout(total), started = Date.now(), id = crypto.randomUUID();
    const all = AbortSignal.any(signal ? [signal, end] : [end]);
    for (let n = 1; ; n++) {
      try {
        const data = await withAccess(() => attempt(method, path, { body, key, signal: all, id }));
        tell({ method, path, id, n, ms: Date.now() - started, result: 'ok' });
        return data;
      } catch (error) {
        const wait = error.after ?? Math.random() * 300 * 2 ** n;
        const again = n < tries && (REPEATABLE.has(method) || key) && ['timeout', 'offline', 'busy'].includes(error.kind)
          && Date.now() - started + wait < total;
        if (again) { try { await pause(wait, all); continue; } catch { /* stopped while waiting */ } }
        const last = signal?.aborted ? new ApiError('stopped', { id }) : end.aborted ? new ApiError('timeout', { id }) : error;
        tell({ method, path, id, n, ms: Date.now() - started, result: last.kind, status: last.status });
        throw last;
      }
    }
  }
  return {
    get: (path, options) => request('GET', path, options),
    put: (path, body, options) => request('PUT', path, { ...options, body }),
    post: (path, body, options) => request('POST', path, { ...options, body }),
    delete: (path, options) => request('DELETE', path, options),
  };
}`,
        notes: [
          '`attempt` looks at `signal.aborted` first. If the total time is over or the page has stopped, the outer layer gives it the right name.',
          'All attempts of one request have the same request id. So you see in the log of the server that three lines belong together.',
          '`fetch` can be handed in. This is for tests and for servers; in the app nobody needs it.'
        ] },
      { label: 'quarry.js: names instead of addresses', lang: 'js',
        code: `// quarry.js: the rest of the app sees functions with names, not addresses
export const createQuarry = api => ({
  orders: signal => api.get('/orders', { signal }),
  order: (order, key) => api.post('/orders', order, { key }),      // the key belongs to this order form
  setAddress: address => api.put('/address', address),
});`,
        notes: [
          'In the form: `const [key, setKey] = useState(() => crypto.randomUUID())`, and after a success `setKey(crypto.randomUUID())`.',
          '`order` asks for the key as a second value, so nobody can forget it. With TypeScript, the program does not even compile without it.'
        ] },
      { label: 'server.js: a real server with bad days', lang: 'js',
        code: `// server.js: a small real server for the tests, with bad days on order
import { createServer } from 'node:http';

export async function startQuarry() {
  const orders = [], keys = new Map(), seen = [], plan = [];
  let visit = 1, valid = 1;
  const server = createServer(async (req, res) => {
    let text = ''; for await (const part of req) text += part;
    seen.push({ method: req.method, url: req.url, id: req.headers['x-request-id'], key: req.headers['idempotency-key'] });
    const send = (status, data, headers = {}) => { res.writeHead(status, { 'content-type': 'application/json', ...headers }).end(data === undefined ? undefined : JSON.stringify(data)); };
    if (req.url === '/renew') { await new Promise(done => setTimeout(done, 30)); visit = valid; return send(204); }
    const bad = plan.shift();
    if (bad && bad !== 'save, then hang up') return bad(req, res, send);
    if (visit !== valid) return send(401, { code: 'visit_over' });
    if (req.method === 'POST') {
      const key = req.headers['idempotency-key'];
      if (key && keys.has(key)) return send(201, keys.get(key));      // seen before: the first answer again
      const order = { id: orders.length + 1, ...JSON.parse(text) };
      if (!order.blocks) return send(422, { code: 'invalid', fields: { blocks: 'How many blocks?' } });
      orders.push(order); if (key) keys.set(key, order);
      return bad ? req.socket.destroy() : send(201, order);
    }
    send(200, orders);
  });
  await new Promise(done => server.listen(0, done));
  return { base: \`http://localhost:\${server.address().port}\`, orders, seen, plan, endVisit: () => { valid++; }, close: () => { server.closeAllConnections(); server.close(); } };
}`,
        notes: [
          'Each entry in `plan` is one bad answer for the next request. After that, the server works normally.',
          'Here the keys are in a `Map`. A real server saves order and key in one transaction and forgets keys after a day or so. It also refuses a known key with another content.'
        ] },
      { label: 'api.test.js: lost answers, stuck bodies, late 401', lang: 'js',
        code: `// @vitest-environment node
// api.test.js
import { afterEach, beforeEach, expect, test } from 'vitest';
import { createClient } from './client.js';
import { startQuarry } from './server.js';

let quarry, api, told;
beforeEach(async () => {
  quarry = await startQuarry(); told = [];
  api = createClient({ base: quarry.base, once: 200, total: 2000, tell: event => told.push(event), renew: () => fetch(\`\${quarry.base}/renew\`) });
});
afterEach(() => quarry.close());
const fails = promise => promise.then(() => { throw new Error('should have failed'); }, error => error);
const kinds = () => told.map(({ n, result }) => \`\${n} \${result}\`);

test('the answer is lost, the order is not doubled', async () => {
  quarry.plan.push('save, then hang up');
  const order = await api.post('/orders', { blocks: 20 }, { key: 'form-1' });
  expect(order).toEqual({ id: 1, blocks: 20 });
  expect(quarry.orders).toHaveLength(1);
  expect(quarry.seen.map(({ key }) => key)).toEqual(['form-1', 'form-1']);
});

test('without a key, a POST is sent once and the caller hears about it', async () => {
  quarry.plan.push('save, then hang up');
  expect((await fails(api.post('/orders', { blocks: 20 }))).kind).toBe('offline');
  expect([quarry.seen.length, quarry.orders.length]).toEqual([1, 1]);      // saved, but we do not know it
});

test('503 is tried again, 422 is not and carries the fields', async () => {
  quarry.plan.push((req, res, send) => send(503));
  expect(await api.get('/orders')).toEqual([]);
  expect(kinds()).toEqual(['2 ok']);
  const error = await fails(api.post('/orders', {}, { key: 'form-2' }));
  expect(error).toMatchObject({ kind: 'refused', status: 422, code: 'invalid', fields: { blocks: 'How many blocks?' } });
  expect(quarry.seen).toHaveLength(3);
});

test('the limit also covers a body that never ends', async () => {
  const stuck = (req, res) => { res.writeHead(200, { 'content-type': 'application/json' }); res.write('[{"id":'); };
  quarry.plan.push(stuck, stuck, stuck);
  const error = await fails(api.get('/orders'));
  expect(error.kind).toBe('timeout');
  expect(quarry.seen).toHaveLength(3);
});

test('ten requests, one renewal, also for a 401 that comes late', async () => {
  quarry.endVisit();
  quarry.plan.push((req, res, send) => setTimeout(() => send(401), 120));   // comes after the renewal is done
  const lists = await Promise.all(Array.from({ length: 10 }, () => api.get('/orders')));
  expect(lists).toHaveLength(10);
  expect(quarry.seen.filter(({ url }) => url === '/renew')).toHaveLength(1);
  expect(quarry.seen.filter(({ url }) => url === '/orders')).toHaveLength(20);
});

test('a page instead of JSON is "broken", an empty answer is null', async () => {
  quarry.plan.push((req, res) => res.writeHead(200, { 'content-type': 'text/html' }).end('<h1>Please sign in to the hotel network</h1>'));
  expect(await fails(api.get('/orders'))).toMatchObject({ kind: 'broken', status: 200 });
  quarry.plan.push((req, res) => res.writeHead(204).end());
  expect(await api.delete('/orders/1')).toBe(null);
});

test('Retry-After is obeyed, and a wait that is too long ends at once', async () => {
  quarry.plan.push((req, res, send) => send(429, undefined, { 'retry-after': '1' }));
  await api.get('/orders');
  expect(told[0].ms).toBeGreaterThanOrEqual(990);
  quarry.plan.push((req, res, send) => send(503, undefined, { 'retry-after': '60' }));
  expect(await fails(api.get('/orders'))).toMatchObject({ kind: 'busy', after: 60_000 });
  expect(told[1].ms).toBeLessThan(200);
});

test('stopping works at each point, also while waiting', async () => {
  const stop = new AbortController();
  quarry.plan.push((req, res, send) => send(429, undefined, { 'retry-after': '1' }));
  const waiting = fails(api.get('/orders', { signal: stop.signal }));
  setTimeout(() => stop.abort(), 80);
  expect((await waiting).kind).toBe('stopped');
  expect(quarry.seen).toHaveLength(1);
});

test('one id for all attempts of one request', async () => {
  quarry.plan.push((req, res, send) => send(503));
  await api.get('/orders');
  expect(new Set(quarry.seen.map(({ id }) => id))).toEqual(new Set([told[0].id]));
});`,
        notes: [
          'These 9 tests passed with Vitest 5.1.2 on Node 24, against a real HTTP server on the same computer. A browser adds cookies and rules for other origins, which were not tested here.',
          'In the test with ten requests there are 20 questions for the list and exactly one renewal, although one 401 arrives after it is finished.'
        ] }
    ],
    demos: [
      {
        title: 'Order marble in the valley',
        intro: 'Decide what happens to the next attempt, and what the page does with the key. Then look into the book of the quarry.',
        markup: `<div class="demo-controls"><label>The next attempt <select class="ap-day"><option value="back">the answer is lost</option><option value="there">lost on the way there</option><option value="busy">503, busy</option><option value="fine">works</option></select></label><label>The key is made <select class="ap-key"><option value="form">by the form</option><option value="call">new for each press</option><option value="none">never</option></select></label><button type="button" class="ap-order">Order 1 block</button><button type="button" class="ap-new">New form</button></div>
          <div class="demo-stage"><div class="ap-cols"><div><h4>What happens</h4><ol class="ap-log"></ol></div><div><h4>Book of the quarry</h4><ul class="ap-book"></ul></div></div></div><p class="demo-readout ap-read" aria-live="polite"></p>`,
        css: '.ap-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.ap-log,.ap-book{margin:0;padding-inline-start:22px;line-height:1.7}.ap-book li{font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s); let book, log, form, presses, made;
          const name = () => 'key ' + (100 + ++made);
          function reset() { book = []; log = []; presses = 0; made = 13; form = name(); draw('The form is open. Press "Order", as Marit did.'); }
          function draw(say) { G.put($('.ap-log'), log.length ? log.map(t => G.el('li', {}, t)) : [G.el('li', {}, 'nothing yet')]); G.put($('.ap-book'), book.length ? book.map((k, i) => G.el('li', {}, 'block ' + (i + 1) + (k ? ', ' + k : ', no key'))) : [G.el('li', {}, 'empty')]); G.put($('.ap-read'), say); }
          function reach(day, key) { if (day === 'there') return 'no answer'; if (day === 'busy') return '503'; const known = key && book.includes(key); if (!known) book.push(key); return day === 'back' ? 'no answer' : known ? '201, the first answer again' : '201'; }
          $('.ap-order').addEventListener('click', () => {
            presses++; const mode = $('.ap-key').value, key = mode === 'form' ? form : mode === 'call' ? name() : null; let got = reach($('.ap-day').value, key); log.push('press ' + presses + (key ? ', ' + key : '') + ': ' + got);
            if (!got.startsWith('201') && key) { got = reach('fine', key); log.push('the client tries again, ' + key + ': ' + got); }
            const n = book.length + (book.length === 1 ? ' block' : ' blocks'); draw(got.startsWith('201') ? 'The page says: your order is placed. In the book: ' + n + '.' : 'The page says: we do not know. In the book: ' + n + '. Would you press again?');
          });
          $('.ap-new').addEventListener('click', () => { form = name(); log.push('a new form, ' + form); draw('A new wish has a new key.'); }); $('.ap-key').addEventListener('change', reset);
          reset();
        },
        read: 'With "never" and a lost answer, press twice: two blocks. With "new for each press", the client\'s own second attempt is safe, but a second press is a second block. Only the key of the form protects both.'
      },
      {
        title: 'How long does Marit wait?',
        intro: 'The server does not answer at all. Set the limits and see the worst case.',
        markup: `<div class="demo-controls"><label>Limit for one attempt, s <input type="range" class="aw-once" min="1" max="30" value="8"></label><label>Attempts <input type="range" class="aw-tries" min="1" max="6" value="3"></label><label>Limit for everything, s <input type="range" class="aw-total" min="5" max="120" value="20"></label></div>
          <div class="demo-stage"><div class="aw-line"></div><div class="aw-scale"></div></div><p class="demo-readout aw-read" aria-live="polite"></p>`,
        css: '.aw-line{display:flex;height:48px;border:1px solid #64748b;border-radius:8px;overflow:hidden}.aw-line div{display:grid;place-items:center;font-size:.8em;overflow:hidden;white-space:nowrap;box-sizing:border-box}.aw-try{background:#4f46e5;color:#fff;border-inline-end:2px solid #c7d2fe}.aw-pause{background:repeating-linear-gradient(45deg,#8791a7 0 4px,transparent 4px 8px)}.aw-scale{margin-block-start:6px;font-size:.85em}',
        js(root, G) {
          const $ = s => root.querySelector(s), f = n => n.toFixed(1).replace('.0', '');
          function draw() {
            const once = +$('.aw-once').value, tries = +$('.aw-tries').value, total = +$('.aw-total').value, parts = []; let at = 0, free = 0;
            for (let n = 1; n <= tries; n++) { free += once; const len = Math.min(once, total - at); if (len > 0) { parts.push(['aw-try', len, n]); at += len; } const wait = 0.3 * 2 ** n / 2; if (n < tries) { free += wait; if (at + wait >= total) break; parts.push(['aw-pause', wait, '']); at += wait; } }
            const scale = 60; G.put($('.aw-line'), parts.map(p => { const d = G.el('div', { class: p[0] }, p[2] ? String(p[2]) : ''); d.style.width = Math.min(100, p[1] / Math.max(scale, at) * 100) + '%'; return d; }));
            G.put($('.aw-scale'), 'The bar is ' + f(Math.max(scale, at)) + ' seconds long. Hatched: waits.');
            G.put($('.aw-read'), 'The page gives up after ' + f(at) + ' s, with ' + parts.filter(p => p[0] === 'aw-try').length + ' attempts begun. Without the total limit it would be ' + f(free) + ' s.' + (at > 25 ? ' Most people have left by then.' : ''));
          }
          ['.aw-once', '.aw-tries', '.aw-total'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'Set 30 seconds for one attempt, a value that is in many configurations, and open the total: three attempts are a minute and a half. A short limit with more attempts helps more than a long one, when the signal is only gone for a moment.'
      }
    ],
    mistakes: [
      { wrong: 'I check errors with `try { await fetch() } catch`.', right: 'A 404 and a 500 do not throw. Look at `response.ok`, and do it in one place.' },
      { wrong: 'After the headers are there, I clear the timer.', right: 'The body can still get stuck. The limit must cover reading it.' },
      { wrong: 'The client makes a new idempotency key in each `post()`.', right: 'Then a second press of the button is a second order. The key belongs to the form.' },
      { wrong: 'After a timeout the page says "Your order failed".', right: 'You do not know that. Say so, and make pressing again safe.' },
      { wrong: 'For the 401 I share the running promise, so there is one renewal.', right: 'A 401 that comes after it starts a second one. Remember the turn in which a request was sent.' },
      { wrong: 'More attempts make it more reliable.', right: 'With three places that try three times, one click is 27 questions. Repeat in one place.' },
      { wrong: 'The client shows a red message when something fails.', right: 'It does not know the page. A counter in the corner may fail without a word.' }
    ],
    say: [
      '`fetch` has no useful limit, does not throw at a 500, never repeats, and does not know our errors. I build one client with three layers: repeat, access, and one attempt.',
      'One attempt has 8 seconds, with the body, and all together have 20. Every failure becomes an `ApiError` with one of six kinds, chosen by what the person can do.',
      'Reading, `PUT` and `DELETE` may be repeated after lost answers. For a `POST` without an answer, we do not know what happened. So the form makes a key, the server does each key once, and pressing again is safe.',
      'A 401 starts one renewal for all, and a request from an older turn just goes again. The client does not cache and shows no messages. It writes one line for each request, with an id that the server has too.'
    ],
    follow: [
      ['How do you upload a photo of 30 MB with this client?', 'Not through the same function. A limit of 8 seconds is wrong there, and `fetch` does not report the progress of an upload in a way that works everywhere. I would make a second function with `XMLHttpRequest` for the progress, a limit for "no progress for 20 seconds" instead of a total one, and small parts that can be continued. It can share the shape of the errors.'],
      ['Should the client stop two equal `GET` requests that run at the same time?', 'It can, by sharing the promise by its address, and it is only a few lines. But then one page must not stop the request for the other one, so you need to count who is still interested. TanStack Query does this already. If the project has it, I leave it there. If not, I would add it for reading only.'],
      ['The backend cannot store keys before next quarter. What now?', 'Then a `POST` is not repeated, and the page says honestly that the result is unknown. After that, it loads the list of orders and looks for one with the same content from the last minutes. If it is there, it shows it. This is not exact, but much better than nothing. And I would ask for a unique number of the order in the database, which is often a smaller change.'],
      ['How do you protect against somebody who sends requests from another site with the cookie of Marit?', 'With `SameSite` cookies and, for requests that change something, a header that a foreign form cannot set. Our client always sends JSON with its own content type, so a simple form cannot copy it. The server must check this, of course. The guide on cookies and CSRF goes through it.'],
      ['Does this client also work on the server, for example in Next.js?', 'The layers do, but the state does not. `turn` and `renewing` belong to one person, and a server has many at the same time. So I make a new client for each request there, hand in the cookie of this person, and choose shorter limits, because a server that waits holds up a whole page.']
    ],
    quiz: [
      ['The server answers 500. Does `await fetch(…)` throw?', 'No. It gives a response with `ok: false`. Our client turns it into an `ApiError` of the kind `busy`.'],
      ['A `PUT /address` runs into the timeout. May it be sent again?', 'Yes. Setting the same address twice gives the same result.'],
      ['A `POST /orders` without a key gets no answer. What does the client do?', 'It does not repeat it. It reports `offline` or `timeout`, and the page says that the result is unknown.'],
      ['Marit presses "Order", gets an error, and presses again. How many keys were sent?', 'One, if the form made it. Both presses are the same wish.'],
      ['A request was sent in turn 3. Its 401 arrives in turn 4. What happens?', 'It is sent again at once. The visit was renewed in the meantime.'],
      ['`Retry-After: 60`, and the total time is 20 seconds. How long does the client wait?', 'Not at all. It reports `busy` at once, together with the 60 seconds.'],
      ['The browser, the gateway and a service each try twice. How many questions reach the database for one click, at most?', 'Eight: 2 times 2 times 2.']
    ],
    takeaways: [
      'One place for all requests, in layers: repeat, access, one attempt.',
      'A limit for each attempt, with the body, and one for everything.',
      'Six kinds of failures, chosen by what a person can do.',
      'No answer to an order means "unknown", not "failed".',
      'The key belongs to the wish: made by the form, the same for each attempt.',
      'One renewal for all, and turns for the late ones.',
      'Repeat in one place only, and obey `Retry-After`.',
      'No cache and no messages in the client, but one line in the log.'
    ],
    related: ['retry-backoff-jitter', 'fix-fetch-race', 'async-errors-boundaries', 'cookies-samesite-csrf', 'news-feed-client-data-layer'],
    staff: [
      'If the content changes after "unknown", look for the first order before you send another.',
      'Several tabs renew one after the other, with a lock.',
      'Stop repeating when half of all answers are bad.',
      'Bring it into an old app in steps: limits and logs first, keys where money moves.'
    ],
    sources: [
      ['MDN: Using the Fetch API', 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch'],
      ['MDN: AbortSignal.timeout()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static'],
      ['MDN: AbortSignal.any()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static'],
      ['RFC 9110: idempotent methods', 'https://www.rfc-editor.org/rfc/rfc9110#name-idempotent-methods'],
      ['MDN: Retry-After', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After'],
      ['Stripe: Idempotent requests', 'https://docs.stripe.com/api/idempotent_requests'],
      ['MDN: Web Locks API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API']
    ],
    portal: {
      good: [
        'Three layers: repeat (max 3, 20 s total) > access (one shared 401 renewal, turn number for late ones) > one attempt (8 s incl. body). Every failure = `ApiError` with a kind: stopped, offline, timeout, refused, busy, broken.',
        'No answer to a `POST` = unknown. The FORM makes the idempotency key, same key for each attempt and each press; without a key a `POST` is never repeated. Repeat in one place, obey `Retry-After`, no cache or toasts in the client.'
      ],
      code: { lang: 'js', tags: ['api', 'reliability', 'architecture'], src: "const REPEATABLE = new Set(['GET', 'HEAD', 'PUT', 'DELETE']);\nconst mayRepeat = (method, key, kind) =>\n  (REPEATABLE.has(method) || Boolean(key)) && ['timeout', 'offline', 'busy'].includes(kind);\n\n// One attempt: the limit also covers the body\nasync function attempt(url, options, stop, once = 8000) {\n  const limit = AbortSignal.timeout(once);\n  const response = await fetch(url, { ...options, signal: AbortSignal.any([stop, limit]) });\n  return readAnswer(response);                 // reads the body, throws ApiError if not ok\n}\n\n// 401: one renewal for all, and none for a 401 from an older turn\nlet turn = 0, renewing = null;\nasync function withAccess(run, renew) {\n  const mine = turn;\n  try { return await run(); }\n  catch (error) {\n    if (error.status !== 401) throw error;\n    if (mine === turn) await (renewing ??= renew().then(() => { turn++; }).finally(() => { renewing = null; }));\n    return run();\n  }\n}" }
    }
  });
})();
