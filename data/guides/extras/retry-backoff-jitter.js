(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: a time line in ms (0 to 4000) with tries, pauses and the present moment.
  const X = ms => 60 + ms * 0.16;
  const fr = (what, tries, waits, now, note) => `${T(12, 22, what, 'd-warn')}${L('M60 96 H700')}${[0, 1000, 2000, 3000, 4000].map(t => T(X(t), 118, t / 1000 + ' s', S + ' d-mid')).join('')}
    ${waits.map(([a, b, f, s]) => `<rect class="${f}" x="${X(a)}" y="66" width="${(b - a) * 0.16}" height="26" rx="4"/>${T((X(a) + X(b)) / 2, 84, s, 'd-small d-mid')}`).join('')}
    ${tries.map(([t, ok, n]) => `<circle class="${ok === 1 ? 'f-green' : ok === 0 ? 'f-red' : 'f-yellow'}" cx="${X(t)}" cy="96" r="9"/>${T(X(t), 54, n, 'd-small d-mid')}`).join('')}${T(12, 148, note, 'd-dim')}`;

  registerGuide('retry-backoff-jitter', {
    schema: 2,
    id: 'retry-backoff-jitter', track: 'extras', order: 6, level: 'Medium',
    title: 'retry with exponential backoff, jitter and abort',
    concepts: ['async', 'reliability', 'networking', 'algorithms'],
    verified: '2026-12-25',
    goal: 'After a storm, 600 boats on a canal want to book a time at the lock. The server of the lock office has just started again, and all boats ask in the same second. It breaks down, all boats wait exactly one second, and ask again together. By the end of this guide you will be able to write a `retry` that waits longer each time and never in step with the others, that stops at once when somebody presses Cancel, that knows which errors are worth a second try, and that never books the same boat twice.',
    question: ['retry with exponential backoff, jitter and abort.'],
    ask: [
      'Write `retry(task, options)` with a limited number of tries and growing pauses.',
      'Why is it not enough to **double** the pause? What does **jitter** do?',
      'How does **Cancel** end a pause at once, without a timer or a listener that stays?',
      'Which errors do you **try again**, and what about a **booking**?'
    ],
    plain: 'If something does not work, wait a moment and try again. Wait longer each time, not exactly as long as all the others, and give up after a few tries.',
    expects: [
      'That you count **tries** and wait only **between** them, not after the last one.',
      'That the pause is random, and that you can explain why with many clients and one server.',
      'That a stop works in the **pause**, too, and leaves nothing behind.',
      'That you can tell errors that pass from errors that stay.',
      'That you say the word **idempotent** when it comes to a booking or a payment.'
    ],
    words: [
      ['Retry', 'Another try after a failure.'],
      ['Backoff', 'Waiting before the next try.'],
      ['Exponential', 'Doubling each time: 500, 1,000, 2,000 and so on.'],
      ['Jitter', 'A random part in the waiting time.'],
      ['Thundering herd', 'Many clients that come at the same moment.'],
      ['`AbortSignal`', 'An object that tells running work: somebody has stopped you.'],
      ['Status code', 'The number in the answer of a server, such as 200, 404 or 503.'],
      ['`Retry-After`', 'A header in which the server says when to come back.'],
      ['Idempotent', 'Doing it twice has the same effect as doing it once.'],
      ['Idempotency key', 'A random name for one booking. The server recognises a repeated request by it.'],
      ['Timeout', 'The longest time that one try may take.'],
      ['Transient error', 'An error that goes away by itself, such as an overloaded server.'],
      ['`cause`', 'A field of an error that holds the original error.'],
      ['Fake timers', 'A false clock in a test. A minute passes in no time.']
    ],
    prereqs: [
      ['async-js', 'await, try and catch with promises'],
      ['cancellation-abort-backpressure', 'AbortController and AbortSignal'],
      ['promise-all-allsettled-polyfills', 'how a promise succeeds or fails']
    ],
    analogy: {
      title: 'the radio of the lock keeper',
      paras: [
        'In the morning after the storm, the radio of the lock keeper works again. All 600 boats have heard it and speak at once. Nobody is understood. If they all count to sixty and speak again, nobody is understood again. It does not help to count to a hundred and twenty: they are still **together**.',
        'Good skippers do three things. They wait longer after each failure, because the keeper is busy. They **roll a die** for the time, so that they come one after the other. And if the keeper says "not before three o\'clock", they do not call at half past two. Some things need no second call at all. "Your boat is too wide for this lock" is still true in five minutes.'
      ]
    },
    figures: [
      {
        id: 'herd', viewBox: '0 0 720 230', title: '600 boats and a server with room for 20 at a time',
        desc: 'Results of a simulation. Every 500 milliseconds: 9,300 requests, done after 14.5 seconds. Doubling without jitter: also 9,300 requests, done after 491 seconds. Doubling with full jitter: 2,180 requests, done after about 9 seconds.',
        caption: 'Doubling **alone** makes nothing better here: the boats still come together, only later.',
        svg: `${T(230, 24, 'requests to the server', 'd-dim')}${T(560, 24, 'last boat served', 'd-dim')}${[['every 500 ms', 9300, '14.5 s', 'f-yellow'], ['doubling, no jitter', 9300, '491 s', 'f-red'], ['doubling, full jitter', 2180, '9 s', 'f-green']].map(([n, r, s, f], i) => `${T(12, 66 + i * 60, n, 'd-bold')}<rect class="${f}" x="230" y="${44 + i * 60}" width="${r * 0.026}" height="34" rx="5"/>${T(r > 5000 ? 351 : 298, 66 + i * 60, r.toLocaleString('en-GB'), r > 5000 ? 'd-mid' : 'd-text')}${T(560, 66 + i * 60, s, i === 1 ? 'd-bad d-bold' : i === 2 ? 'd-good d-bold' : 'd-text')}`).join('')}${T(12, 218, 'Each boat asks until it is served. The server takes 20 requests in 100 ms and refuses the rest.', S)}`
      },
      {
        id: 'window', viewBox: '0 0 720 206', title: 'Full jitter: a random point in a growing window',
        desc: 'Three windows. Before the second try the pause is a random point between 0 and 500 milliseconds. Before the third try between 0 and 1,000. Before the fourth between 0 and 2,000. In each window some dots show different boats at random places.',
        caption: 'The window doubles, the **point in it** is random. So the boats spread over the whole time.',
        svg: `${[[500, [0.12, 0.35, 0.5, 0.8, 0.93]], [1000, [0.07, 0.3, 0.44, 0.71, 0.96]], [2000, [0.1, 0.22, 0.55, 0.68, 0.9]]].map(([w, p], i) => `${T(12, 46 + i * 58, 'before try ' + (i + 2), 'd-bold')}${B(150, 24 + i * 58, w * 0.27, 36, 'f-blue')}${p.map(q => `<circle class="f-yellow" cx="${150 + q * w * 0.27}" cy="${42 + i * 58}" r="6"/>`).join('')}${T(160 + w * 0.27, 47 + i * 58, w >= 2000 ? '' : '0 to ' + w + ' ms', 'd-dim')}`).join('')}${T(690, 196, '0 to 2,000 ms', 'd-dim d-end')}${T(150, 196, 'dots: five boats', S)}`
      },
      {
        id: 'which', viewBox: '0 0 720 224', title: 'Does it make sense to ask again?',
        desc: 'Two columns. Try again: no connection, took too long, 408, 429, 502, 503 and 504. Do not try again: 400 and 422 wrong data, 401 and 403 not allowed, 404 not there, broken JSON or a bug in our code, and a stop by the person.',
        caption: 'Ask: could the **same** request succeed in five seconds? If not, tell the person now.',
        svg: `${B(12, 12, 340, 200, 'f-green')}${T(30, 40, 'passes by itself: try again', 'd-bold')}${['no connection, took too long', '429: too many requests', '502, 503, 504: server busy', '408: request took too long'].map((s, i) => T(30, 74 + i * 32, s)).join('')}
          ${B(368, 12, 340, 200, 'f-red')}${T(386, 40, 'stays: say it now', 'd-bold')}${['400, 422: something is wrong in it', '401, 403: not allowed', '404: not there', 'broken JSON: a bug', 'Cancel: the person has decided'].map((s, i) => T(386, 72 + i * 30, s)).join('')}`
      },
      {
        id: 'lost', viewBox: '0 0 720 216', title: 'A lost answer looks like a lost request',
        desc: 'Two time lines between the page and the server. In the first the request is lost on the way and nothing was booked. In the second the server has booked, but the answer is lost. The page sees the same in both cases: no connection. With the same key for each try, the server can recognise the second request.',
        caption: 'The page sees "no connection" both times. Only the **server** knows the difference, and the key tells it.',
        svg: `${[0, 1].map(i => `${B(12 + i * 362, 8, 100, 32, 'f-blue', 'page')}${B(246 + i * 362, 8, 100, 32, 'f-blue', 'server')}${L(`M${62 + i * 362} 40 V178`)}${L(`M${296 + i * 362} 40 V178`)}`).join('')}
          ${A('M64 70 H176', '-bad')}${T(184, 75, 'lost', 'd-bad')}${T(64, 200, 'nothing is booked', 'd-text')}
          ${A('M426 70 H656')}${T(541, 62, 'book, key 81c2', S + ' d-mid')}${T(650, 96, 'booked', 'd-good d-end')}${A('M656 110 H546', '-bad')}${T(538, 115, 'lost', 'd-bad d-end')}${A('M426 150 H656')}${T(541, 142, 'book, key 81c2', S + ' d-mid')}${T(650, 170, 'known: same booking', 'd-good d-end')}${T(426, 200, 'booked once', 'd-text')}`
      },
      {
        id: 'layers', viewBox: '0 0 720 168', title: 'Three layers that all try four times',
        desc: 'The page tries four times, the gateway behind it tries four times for each of these, and the service behind that four times again. The database gets 64 requests for one press on a button.',
        caption: 'Tries **multiply**. Let one layer do it, and let the others pass the error on.',
        svg: `${[['page', '4 tries', '1 press', 'f-blue'], ['gateway', '4 tries each', '4', 'f-blue'], ['service', '4 tries each', '16', 'f-yellow'], ['database', '', '64 requests', 'f-red']].map(([n, t, c, f], i) => `${B(12 + i * 182, 44, 138, 64, f, [n, 'd-bold'], ...(t ? [[t, S]] : []))}${i < 3 ? A(`M${152 + i * 182} 76 H${190 + i * 182}`) : ''}${T(81 + i * 182, 136, c, 'd-mono d-mid')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'juno', viewBox: '0 0 720 158', title: 'Juno books a time for the boat Heron',
      desc: 'Seven frames with a time line from 0 to 4 seconds. The first try fails with 503. A random pause follows, the second try finds no connection, a longer random pause follows, the server answers 429 with Retry-After, the pause is at least this long, and the fourth try succeeds.',
      svg: `<g class="step-frame" data-caption="Step 1: Juno presses Book. A key is made for this booking, and the first try goes out.">${fr('try 1', [[0, 2, 'try 1']], [], 0, 'key 81c2, for all tries of this booking')}</g>
        <g class="step-frame" data-caption="Step 2: the server answers 503. That passes by itself. The window is 0 to 500 ms, and the dice says 310.">${fr('503, wait 310 ms', [[0, 0, '503']], [[40, 350, 'f-blue', '310']], 0, 'random number in the window 0 to 500 ms')}</g>
        <g class="step-frame" data-caption="Step 3: the second try gets no answer at all. The boat is under a bridge.">${fr('try 2: no connection', [[0, 0, '503'], [350, 0, 'none']], [[40, 350, 'f-grey', '']], 0, 'no connection: nobody knows whether the server has seen it')}</g>
        <g class="step-frame" data-caption="Step 4: the window has doubled. This time the dice says 640 of 1,000. If Juno pressed Cancel now, the pause would end at once.">${fr('wait 640 ms', [[0, 0, '503'], [350, 0, 'none']], [[40, 350, 'f-grey', ''], [390, 1030, 'f-blue', '640']], 0, 'random number in the window 0 to 1,000 ms')}</g>
        <g class="step-frame" data-caption="Step 5: the server is very busy. It answers 429 and says: Retry-After 1, so not before one second.">${fr('try 3: 429, Retry-After: 1', [[0, 0, '503'], [350, 0, 'none'], [1030, 0, '429']], [[40, 350, 'f-grey', ''], [390, 1030, 'f-grey', '']], 0, 'the server has said when')}</g>
        <g class="step-frame" data-caption="Step 6: one second as the server wants, plus a random part of 900 in the window up to 2,000. Otherwise all boats would come back after exactly one second.">${fr('wait 1,000 + 900 ms', [[0, 0, '503'], [350, 0, 'none'], [1030, 0, '429']], [[40, 350, 'f-grey', ''], [390, 1030, 'f-grey', ''], [1070, 2070, 'f-yellow', 'Retry-After'], [2070, 2970, 'f-blue', '900']], 0, 'never earlier than the server says, and not all together')}</g>
        <g class="step-frame" data-caption="Step 7: the fourth try works. If the second one had arrived after all, the server would have recognised the key and booked nothing new.">${fr('try 4: booked', [[0, 0, '503'], [350, 0, 'none'], [1030, 0, '429'], [2970, 1, '200']], [[40, 350, 'f-grey', ''], [390, 1030, 'f-grey', ''], [1070, 2970, 'f-grey', '']], 0, 'one booking, 10:40 at the lock')}</g>`
    }],
    bigPicture: [
      'Networks lose things, and servers are restarted. Many errors are gone a second later. A program that gives up at once is annoying, and a program that asks again without a pause makes things worse for everybody.',
      { figure: 'herd' },
      'These numbers come from a small simulation, `boats.mjs` in the walkthrough. The middle row is the surprise. Everybody learns "exponential backoff", and here it needs eight minutes, because all boats **double in step**. They come together after 0.5, 1.5 and 3.5 seconds, and later every 20 seconds, and each time only 20 of them get through.',
      'So there are two different ideas. The **growing** pause protects a server that needs time. The **random** pause takes the crowd apart. You need both.',
      'The rest of the task is care: which errors, which requests, how long, and how it ends.'
    ],
    stepsIntro: [
      'We build it in three files. `retry.js` knows nothing about the network. `http.js` turns what can happen into clear errors. `locks.js` puts both together.'
    ],
    steps: [
      {
        title: 'write the loop, and count tries',
        body: [
          'Say clearly what the number means. "3 retries" are four tries, and half of all mistakes begin here. We count **tries**: `tries = 4` means at most four calls.',
          'The loop has one `try`. If the task succeeds, return. If it fails, there are two questions: was this the last try, and does another one make sense? If not, throw **the error that has come**. Do not replace it with "Failed after 4 tries": whoever reads it needs the real reason.',
          'Notice that there is no pause after the last try. In many versions the program waits eight seconds and then says that it has given up.',
          'And there is `return await task(…)`. Without `await`, the promise leaves the `try` before it fails, and `catch` never sees the error.'
        ]
      },
      {
        title: 'let the window grow, and roll a die in it',
        body: [
          { figure: 'window' },
          'The window is `base * 2 ** (attempt - 1)`, but never more than `max`. The pause is a random point in this window: `random() * window`. This is called **full jitter**. The name comes from an article by Amazon that compared several ways.',
          'It feels wrong that the pause can be nearly zero. For one boat it is a little unlucky. For the server it is perfect: the requests of all boats are spread over the whole window.',
          'Without a `max`, the tenth pause would be over four minutes. And there is a trap in the timer: `setTimeout` can count to about 24.8 days. A larger number is not a longer pause, it fires **at once**.',
          'We pass `random` in as an option. In a test it is a function that returns 1, and all pauses are exactly known.'
        ]
      },
      {
        title: 'make the pause stoppable',
        body: [
          'Juno presses Cancel while the program waits. If only `fetch` knows the signal, nothing happens for up to 20 seconds, and then a new try begins. So `sleep` listens to the signal as well.',
          'There are three things to tidy up. If the signal was stopped **before** the pause, reject at once: the event will not come again. If it is stopped **in** the pause, clear the timer. And if the pause ends normally, remove the listener. One signal can live as long as the page. Without this line, each pause leaves one listener on it.',
          'In the loop, look at the signal after each error, too. When `fetch` is stopped, it throws an error like any other. It must not be counted as a failed try.',
          'Throw `signal.reason`, and not an error of your own. Then the caller gets exactly what was given to `abort()`, normally an `AbortError`.'
        ]
      },
      {
        title: 'decide which errors pass',
        body: [
          { figure: 'which' },
          'A 404 is still a 404 in five seconds. A 422 means that Juno has written something wrong, and four tries only make the answer come later.',
          'What about 500? It can be a short problem or a bug that this request causes each time. For reading, a second try does no harm. We leave it out, and say so.',
          'Now a trap with `fetch`. If there is no connection, it throws a **`TypeError`**. A bug such as `undefined.name` is a `TypeError` as well. If you try again on every `TypeError`, you repeat your own bugs four times. So `request` catches errors only around the network part and turns them into a `NetworkError`. The original one stays in `cause`.',
          'Each try also needs a **time limit**. A request that hangs for ever never fails, so it is never tried again. `AbortSignal.any` joins the limit with the stop of the person. It works in all current browsers since March 2024, and `AbortSignal.timeout` since April 2024.'
        ]
      },
      {
        title: 'listen when the server says when',
        body: [
          'With 429 or 503, a server may send `Retry-After`: a number of seconds, or a date. It knows best, so never come **earlier**.',
          'But do not come exactly then, either. If the server tells 600 boats "in 10 seconds", you have the same crowd again, ten seconds later. So we add our random pause on top.',
          'And if it says "in one hour"? Many versions cut it down to their maximum and come after 20 seconds, although the server has asked them not to. We give up and throw the error. The page can then say: "The lock office opens again at three o\'clock."',
          'One detail for the browser: when the server is on another domain, JavaScript sees this header only if the server names it in `Access-Control-Expose-Headers`.'
        ]
      },
      {
        title: 'never book twice',
        body: [
          { figure: 'lost' },
          'Reading the free times twice does no harm. Booking twice does. And the page **cannot know** whether a request without an answer has arrived.',
          'The standard for HTTP says it clearly: a client should not repeat a request by itself if the method is not idempotent, unless it knows that this request is. GET, PUT and DELETE are idempotent. POST is not.',
          'An **idempotency key** makes it so. Make a random name for the booking, **before** the first try, and send it with each one. The server stores it together with the result, and answers a known key with the old result. If you make the key inside of the task, each try has a new one, and it protects nothing.',
          'It works only if the server knows about it. If it does not, do not repeat a booking by yourself. Say "We do not know whether it has worked", and show the list of bookings.'
        ]
      },
      {
        title: 'tell the person what is going on',
        body: [
          { stepper: 'juno' },
          'Four tries with these numbers wait 1.75 seconds on average and at most 3.5. That is fine for a page. For somebody who looks at the screen, more than about ten seconds is too long. Then stop and show a button "Try again", which begins with a new loop but **the same key**.',
          'A job in the background, such as sending measurements, may try for hours. There the pauses grow up to some minutes.',
          'If the browser says that it is offline, do not count tries at all. Wait for the event `online`, and then add a small random pause. The Wi-Fi of a whole harbour comes back for everybody at once.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The numbers, and what they mean' },
      { table: { title: 'With base = 500 and max = 20,000', head: ['After try', 'Window', 'Pause on average'], rows: [['1', '0 to 500 ms', '250 ms'], ['2', '0 to 1,000 ms', '500 ms'], ['3', '0 to 2,000 ms', '1 s'], ['4', '0 to 4,000 ms', '2 s'], ['5', '0 to 8,000 ms', '4 s'], ['6', '0 to 16,000 ms', '8 s'], ['7 and more', '0 to 20,000 ms', '10 s']], note: 'With full jitter the average pause is half of the window. If you need a certain least time, use half of the window as fixed and only the other half as random. This is called equal jitter.' } }
    ],
    staffIntro: 'A senior answer adds four things: one layer only, a budget, a switch that stops all tries, and numbers to see it.',
    staffPoints: [
      { title: 'One layer tries again, the others do not', body: [
        { figure: 'layers' },
        'Each layer means well. Together they turn one press into 64 requests, and they do it exactly when the database is weak. Decide on **one** place, usually the outermost one that knows what the person wants. Look for hidden ones, too: libraries for server data often try again by themselves (TanStack Query up to three times, so four tries in all), and so do some gateways.'
      ] },
      { title: 'A budget for tries', body: [
        'If one request in a thousand fails, a second try costs nothing. If all fail, four tries mean four times the load. A budget handles both: count normal requests and repeated ones, and allow at most, say, one repeated request for each ten normal ones. In a broken hour nearly all errors then come out at once, and the server can breathe.',
        { callout: { kind: 'staff', paras: ['This is the best sentence for this question: "Retries hide small problems and make large ones larger." A budget keeps the first half and removes the second.'] } }
      ] },
      { title: 'Stop asking for a while', body: [
        'If the last ten requests to the lock office have all failed, the eleventh will probably fail as well. A **circuit breaker** remembers this. For 30 seconds it fails at once, without the network, and then lets one request through as a test. The page can show the old times with the remark "from 9:40" in the meantime.'
      ] },
      { title: 'Make it visible', body: [
        'A successful fourth try looks like a success in every chart, only slow. So report the number of tries with each request. If the share of second tries grows from 0.1 to 3 percent, something is breaking, days before anybody calls. And send the key and the number of the try to the server, so that its logs tell the same story.'
      ] }
    ],
    walks: [
      { label: 'retry.js: the loop, the pause, the stop', lang: 'js',
        code: `// retry.js: try again, a limited number of times, with growing random pauses
export function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(signal.reason); return; }
    const stop = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', stop);         // or the signal collects listeners
      resolve();
    }, ms);
    signal?.addEventListener('abort', stop, { once: true });
  });
}

// Before the 2nd try up to \`base\`, before the 3rd up to twice as much, and so on
export const pause = (attempt, { base, max, random }) =>
  random() * Math.min(max, base * 2 ** (attempt - 1));

export async function retry(task, options = {}) {
  const { tries = 4, base = 500, max = 20_000, shouldRetry, signal, random = Math.random } = options;
  if (!(tries >= 1)) throw new RangeError('tries must be at least 1');

  for (let attempt = 1; ; attempt++) {
    signal?.throwIfAborted();
    try {
      return await task({ attempt, signal });
    } catch (error) {
      signal?.throwIfAborted();                           // stopped by the person: no more tries
      if (attempt >= tries || !shouldRetry(error)) throw error;
      let wait = pause(attempt, { base, max, random });
      if (error.retryAfter !== undefined) {               // the server has said when
        if (error.retryAfter > max) throw error;          // too long: tell the person instead
        wait += error.retryAfter;                         // never earlier, and not all at once
      }
      await sleep(wait, signal);
    }
  }
}`,
        notes: [
          '`shouldRetry` has no default. If the caller forgets it, there is an error on the first failure, and nobody repeats bugs without knowing it.',
          'In `sleep`, `stop` uses `timer` before its line has run. That is fine, because it is only called later.',
          'The task gets `attempt` and `signal`. So it can pass the signal to `fetch` and report which try it was.'
        ] },
      { label: 'http.js: errors that say what they are', lang: 'js',
        code: `// http.js: one request, with errors that say whether a second try makes sense
export class HttpError extends Error {
  constructor(response) {
    super(\`The server answered \${response.status}\`);
    this.name = 'HttpError';
    this.status = response.status;
    this.retryAfter = readRetryAfter(response.headers.get('Retry-After'));
  }
}
export class NetworkError extends Error {
  name = 'NetworkError';
}

// '120' (seconds) or 'Fri, 25 Dec 2026 10:00:00 GMT', as milliseconds from now
export function readRetryAfter(text, now = Date.now()) {
  if (!text) return undefined;
  const ms = /^\\d+$/.test(text) ? Number(text) * 1000 : Date.parse(text) - now;
  return Number.isNaN(ms) ? undefined : Math.max(0, ms);
}

export const isTemporary = error =>
  error instanceof NetworkError || [408, 429, 502, 503, 504].includes(error.status);

export async function request(url, { signal, timeout = 8000, ...options } = {}) {
  const limit = AbortSignal.timeout(timeout);             // a new one for each try
  let response, text;
  try {
    response = await fetch(url, { ...options, signal: signal ? AbortSignal.any([signal, limit]) : limit });
    text = await response.text();                         // the connection can also break here
  } catch (cause) {
    if (signal?.aborted) throw signal.reason;
    throw new NetworkError(limit.aborted ? 'The server took too long' : 'No connection', { cause });
  }
  if (!response.ok) throw new HttpError(response);
  return JSON.parse(text);                                // broken JSON is a bug: no second try
}`,
        notes: [
          'The body is read inside of the `try`. A connection can break in the middle of an answer, after the 200 has arrived.',
          'If the person has stopped it, their reason goes out unchanged. Only then do we ask whether it was the time limit.',
          'A date in the past gives 0, and nonsense gives `undefined`, so then our own pause counts.'
        ] },
      { label: 'locks.js: reading and booking', lang: 'js',
        code: `// locks.js: what the boat page calls
import { isTemporary, request } from './http.js';
import { retry } from './retry.js';

export const freeTimes = (base, { signal, ...options } = {}) =>
  retry(({ signal }) => request(\`\${base}/times\`, { signal }), { shouldRetry: isTemporary, signal, ...options });

export function bookLock(base, booking, { signal, ...options } = {}) {
  const key = crypto.randomUUID();                        // once for this booking, before the first try
  return retry(({ signal }) => request(\`\${base}/bookings\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify(booking),
    signal
  }), { shouldRetry: isTemporary, signal, ...options });
}`,
        notes: [
          'The only difference between the two that matters is the line with `key`, and its place **outside** of the task.',
          'If a "Try again" button should use the same key, let the page make it and pass it in.'
        ] },
      { label: 'retry.test.js: a false clock and a real server', lang: 'js',
        code: `// @vitest-environment node
// retry.test.js: a false clock for the pauses, a real server for the rest
import { createServer } from 'node:http';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { isTemporary, readRetryAfter } from './http.js';
import { bookLock, freeTimes } from './locks.js';
import { pause, retry, sleep } from './retry.js';

const failing = (times, error = new Error('no')) => {
  let calls = 0;
  return vi.fn(async () => { if (++calls <= times) throw error; return \`ok after \${calls}\`; });
};
const always = { shouldRetry: () => true, random: () => 1 };

describe('with a false clock', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test('the pauses double, up to the limit', () => {
    const waits = [1, 2, 3, 4, 5, 6].map(n => pause(n, { base: 500, max: 5000, random: () => 1 }));
    expect(waits).toEqual([500, 1000, 2000, 4000, 5000, 5000]);
    expect(pause(3, { base: 500, max: 5000, random: () => 0.25 })).toBe(500);
  });

  test('it waits, tries again and gives the answer', async () => {
    const task = failing(2);
    const result = retry(task, always);
    await vi.advanceTimersByTimeAsync(499);
    expect(task).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(task).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1000);
    expect(await result).toBe('ok after 3');
  });

  test('after the last try the last error comes out, without a pause', async () => {
    const task = failing(9, new Error('still no'));
    const result = retry(task, { ...always, tries: 3 }).catch(error => error.message);
    await vi.runAllTimersAsync();
    expect(await result).toBe('still no');
    expect(task).toHaveBeenCalledTimes(3);
    expect(vi.getTimerCount()).toBe(0);
  });

  test('an error that will not go away is not tried again', async () => {
    const task = failing(9, Object.assign(new Error('wrong boat'), { status: 422 }));
    await expect(retry(task, { shouldRetry: isTemporary })).rejects.toThrow('wrong boat');
    expect(task).toHaveBeenCalledTimes(1);
  });

  test('Retry-After: never earlier, a little later, and not for ever', async () => {
    const task = failing(1, Object.assign(new Error('full'), { retryAfter: 3000 }));
    const result = retry(task, always);
    await vi.advanceTimersByTimeAsync(3499);
    expect(task).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(await result).toBe('ok after 2');
    const hour = failing(1, Object.assign(new Error('closed'), { retryAfter: 3_600_000 }));
    await expect(retry(hour, always)).rejects.toThrow('closed');
  });

  test('a stop in the middle of a pause ends it at once', async () => {
    const stop = new AbortController();
    const task = failing(9);
    const result = retry(task, { ...always, signal: stop.signal }).catch(error => error);
    await vi.advanceTimersByTimeAsync(200);
    stop.abort();
    expect((await result).name).toBe('AbortError');
    expect(vi.getTimerCount()).toBe(0);
    await expect(retry(task, { ...always, signal: stop.signal })).rejects.toThrow();
    expect(task).toHaveBeenCalledTimes(1);
  });

  test('a finished sleep leaves no listener on the signal', async () => {
    const { signal } = new AbortController();
    const remove = vi.spyOn(signal, 'removeEventListener');
    const slept = sleep(10, signal);
    await vi.advanceTimersByTimeAsync(10);
    await slept;
    expect(remove).toHaveBeenCalledTimes(1);
  });
});

test('Retry-After as seconds, as a date, and as nonsense', () => {
  const now = Date.parse('2026-12-25T09:59:00Z');
  expect(readRetryAfter('120')).toBe(120_000);
  expect(readRetryAfter('Fri, 25 Dec 2026 10:00:00 GMT', now)).toBe(60_000);
  expect(readRetryAfter('Fri, 25 Dec 2026 09:00:00 GMT', now)).toBe(0);
  expect([readRetryAfter(null), readRetryAfter('soon')]).toEqual([undefined, undefined]);
});

describe('with a real server', () => {
  let server, url, seen, answers;
  beforeEach(async () => {
    seen = [];
    server = createServer((req, res) => {
      seen.push(req.headers['idempotency-key']);
      const answer = answers.shift();
      if (answer === 'cut') { req.socket.destroy(); return; }
      if (answer === 'silent') return;
      res.writeHead(answer, { 'Content-Type': 'application/json' }).end('{"time":"10:40"}');
    });
    await new Promise(done => server.listen(0, done));
    url = \`http://localhost:\${server.address().port}\`;
  });
  afterEach(() => { server.closeAllConnections(); server.close(); });
  const quick = { base: 1 };

  test('503, a cut connection, then an answer', async () => {
    answers = [503, 'cut', 200];
    expect(await freeTimes(url, quick)).toEqual({ time: '10:40' });
    expect(seen.length).toBe(3);
  });

  test('404 and 422 are final', async () => {
    answers = [404, 200];
    await expect(freeTimes(url, quick)).rejects.toMatchObject({ name: 'HttpError', status: 404 });
    expect(seen.length).toBe(1);
  });

  test('every try of a booking has the same key, the next booking another one', async () => {
    answers = ['cut', 503, 200, 200];
    await bookLock(url, { boat: 'Heron' }, quick);
    await bookLock(url, { boat: 'Heron' }, quick);
    expect(seen.length).toBe(4);
    expect(new Set(seen.slice(0, 3)).size).toBe(1);
    expect(seen[3]).not.toBe(seen[0]);
  });
});`,
        notes: [
          'These 11 tests passed with Vitest 5.1.2 on Node 24, with the real `fetch` of Node.',
          '`advanceTimersByTimeAsync(499)` and then one more millisecond: this proves the pause exactly.',
          '`getTimerCount()` must be 0 at the end. So no timer has been forgotten.',
          'The server in the test cuts the connection on purpose. With a made-up `fetch` you would only test what you believe about its errors.'
        ] },
      { label: 'boats.mjs: the numbers of the first picture', lang: 'js',
        code: `// boats.mjs: 600 boats ask again after a storm. The server manages 20 requests in each 100 ms.
const BOATS = 600, ROOM = 20, STEP = 100;

function storm(wait) {
  const due = Array.from({ length: BOATS }, () => ({ at: 0, attempt: 1 }));   // all at the same moment
  let requests = 0, peak = 0, end = 0, open = due;
  for (let time = 0; open.length && time < 600_000; time += STEP) {
    const now = open.filter(boat => boat.at < time + STEP);
    requests += now.length;
    peak = Math.max(peak, time > 0 ? now.length : 0);                         // the first rush is the same for all
    const served = new Set(now.slice(0, ROOM));
    for (const boat of now) if (!served.has(boat)) boat.at = time + wait(boat.attempt++);
    open = open.filter(boat => !served.has(boat));
    end = time;
  }
  return { requests, peak, seconds: end / 1000 };
}

const cap = attempt => Math.min(20_000, 500 * 2 ** (attempt - 1));
const rules = {
  'every 500 ms': () => 500,
  'doubling, no jitter': attempt => cap(attempt),
  'doubling, full jitter': attempt => Math.random() * cap(attempt)
};
for (const [name, wait] of Object.entries(rules)) {
  const runs = Array.from({ length: 101 }, () => storm(wait));
  const middle = key => runs.map(run => run[key]).sort((a, b) => a - b)[50];
  console.log(\`\${name}: \${middle('requests')} requests, at most \${middle('peak')} in 100 ms, done after \${middle('seconds')} s\`);
}`,
        notes: [
          'It printed: `every 500 ms: 9300 requests, at most 580 in 100 ms, done after 14.5 s`, then `doubling, no jitter: 9300 requests, at most 580 in 100 ms, done after 491.5 s`, then `doubling, full jitter: 2182 requests, at most 235 in 100 ms, done after 9.2 s`. The last line changes a little with each run.',
          'It is a model and not a measurement. Real servers do not refuse politely, and real boats give up. But the shape is the same: together or apart.'
        ] }
    ],
    demos: [
      {
        title: 'The morning after the storm',
        intro: 'Boats ask a server that takes a few requests in each tenth of a second. Choose the rule and press Start. Each bar is one tenth of a second.',
        markup: `<div class="demo-controls"><label>Rule <select class="st-rule"><option value="same">every 500 ms</option><option value="double">doubling, no jitter</option><option value="full" selected>doubling, full jitter</option></select></label><label>Boats <input type="range" class="st-boats" min="50" max="600" step="50" value="300"></label><label>Room in 0.1 s <input type="range" class="st-room" min="5" max="50" step="5" value="20"></label><button type="button" class="st-go">Start</button></div>
          <div class="demo-stage"><div class="st-chart" aria-hidden="true"></div><p class="st-axis">the first 12 seconds, green: served, red: refused</p></div><p class="demo-readout st-read" aria-live="polite"></p>`,
        css: '.st-chart svg{display:block;width:100%;height:auto}.st-ok{fill:#4ade80}.st-no{fill:#f87171}.st-axis{margin:6px 0 0;font-size:.875rem}:root[data-theme="light"] .st-ok{fill:#15803d}:root[data-theme="light"] .st-no{fill:#dc2626}',
        js(root, G) {
          const $ = s => root.querySelector(s), shape = (tag, at) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
          function run() {
            const n = +$('.st-boats').value, room = +$('.st-room').value, rule = $('.st-rule').value, win = a => Math.min(20000, 500 * 2 ** (a - 1)), wait = a => rule === 'same' ? 500 : rule === 'double' ? win(a) : Math.random() * win(a);
            let open = Array.from({ length: n }, () => ({ at: 0, a: 1 })), total = 0, end = 0; const bars = [];
            for (let t = 0; open.length && t < 900000; t += 100) { const now = open.filter(b => b.at < t + 100), ok = new Set(now.slice(0, room)); total += now.length; now.forEach(b => { if (!ok.has(b)) b.at = t + wait(b.a++); }); open = open.filter(b => !ok.has(b)); end = t; if (t < 12000) bars.push([ok.size, now.length - ok.size]); }
            const svg = shape('svg', { viewBox: '0 0 720 160', 'aria-hidden': 'true' }); bars.forEach(([a, b], i) => { const k = 150 / n; if (a) svg.append(shape('rect', { class: 'st-ok', x: i * 6, y: 155 - a * k, width: 5, height: Math.max(1.5, a * k) })); if (b) svg.append(shape('rect', { class: 'st-no', x: i * 6, y: 155 - (a + b) * k, width: 5, height: b * k })); });
            G.put($('.st-chart'), svg); G.put($('.st-read'), n + ' boats, ' + total + ' requests. The last boat was served after ' + (end / 1000).toFixed(1) + ' seconds.');
          }
          $('.st-go').addEventListener('click', run); ['.st-rule', '.st-boats', '.st-room'].forEach(s => $(s).addEventListener('input', run)); run();
        },
        read: 'Without jitter you see walls: everybody at once, and most are refused. With jitter the crowd falls apart after the first second. Give the server more room than there are boats at once, and the rule does not matter any more.'
      },
      {
        title: 'Book, lose the connection, cancel',
        intro: 'Choose what the server does with each try, and press Book. In a pause, press Cancel. The clock runs three times slower, so that you can follow.',
        markup: `<div class="demo-controls bk-plan"></div><div class="demo-controls"><label class="bk-check"><input type="checkbox" class="bk-key" checked> same key for each try</label><button type="button" class="bk-go">Book</button><button type="button" class="bk-stop" aria-disabled="true">Cancel</button></div>
          <div class="demo-stage"><ol class="bk-log" aria-label="What happened"></ol></div><p class="demo-readout bk-read" aria-live="polite">No booking yet.</p>`,
        css: '.bk-check{flex-direction:row!important;align-items:center;gap:6px!important}.bk-log{margin:0;padding-inline-start:22px;min-height:120px;font:14px/1.7 ui-monospace,Menlo,Consolas,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s), kinds = { 200: 'books and answers', lost: 'books, the answer is lost', 503: '503, busy', 422: '422, boat too wide' }, start = ['lost', '503', '200', '200']; let ctrl = null; const booked = new Set();
          const picks = start.map((v, i) => { const s = G.el('select', {}, Object.entries(kinds).map(([k, t]) => G.el('option', { value: k, selected: k === v }, t))); $('.bk-plan').append(G.el('label', {}, 'Try ' + (i + 1) + ' ', s)); return s; });
          const sleep = (ms, signal) => new Promise((ok, no) => { if (signal.aborted) { no(signal.reason); return; } const stop = () => { clearTimeout(t); no(signal.reason); }, t = setTimeout(() => { signal.removeEventListener('abort', stop); ok(); }, ms); signal.addEventListener('abort', stop, { once: true }); });
          const log = t => $('.bk-log').append(G.el('li', {}, t)), newKey = () => Math.random().toString(16).slice(2, 6);
          async function server(i, key, signal) { await sleep(500, signal); const what = picks[i].value; if (what === '200' || what === 'lost') booked.add(key); if (what === '200') return 'booked'; throw Object.assign(new Error(what === 'lost' ? 'no connection' : what), { again: what !== '422' }); }
          async function book() {
            if (ctrl) return; ctrl = new AbortController(); const { signal } = ctrl; $('.bk-stop').setAttribute('aria-disabled', 'false'); $('.bk-go').setAttribute('aria-disabled', 'true'); G.clear($('.bk-log')); booked.clear(); let key = newKey(), end = '';
            try {
              for (let a = 1; ; a++) {
                if (!$('.bk-key').checked && a > 1) key = newKey();
                try { await server(a - 1, key, signal); log('try ' + a + ', key ' + key + ': booked'); end = 'The page says: booked.'; break; }
                catch (e) { if (signal.aborted) throw e; log('try ' + a + ', key ' + key + ': ' + e.message); if (a >= 4 || !e.again) { end = 'The page gives up: ' + e.message + '.'; break; } const ms = Math.round(Math.random() * 500 * 2 ** (a - 1)); log('wait ' + ms + ' ms'); await sleep(ms * 3 + 150, signal); }
              }
            } catch { log('stopped'); end = 'Stopped at once.'; }
            if (!root.isConnected) return; ctrl = null; $('.bk-stop').setAttribute('aria-disabled', 'true'); $('.bk-go').setAttribute('aria-disabled', 'false');
            G.put($('.bk-read'), end + ' Bookings on the server: ' + booked.size + '.');
          }
          $('.bk-go').addEventListener('click', book); $('.bk-stop').addEventListener('click', () => ctrl && ctrl.abort());
        },
        read: 'With the settings at the beginning, the first try books, but the answer is lost. With one key the server ends with one booking. Take the tick away: two bookings for one boat. And after a Cancel there may be a booking as well, so the page should look and not guess.'
      }
    ],
    mistakes: [
      { wrong: '`setTimeout(again, 1000)`, and all is well.', right: 'All clients come back after exactly one second. Make the pause random.' },
      { wrong: 'The pause doubles, plus or minus 10 percent.', right: 'Then the crowd is only a little wider. Choose from the whole window.' },
      { wrong: 'Every error gets another try.', right: 'A 422 or a bug fails four times. Ask whether the same request could succeed later.' },
      { wrong: 'I check the signal before each try.', right: 'Then Cancel waits for the end of the pause. The pause must listen, too.' },
      { wrong: 'The key is made in the function that sends.', right: 'Then each try has another key. Make it once, before the first try.' },
      { wrong: '`Retry-After: 3600`, but my maximum is 20 seconds, so I take 20.', right: 'The server has asked you not to. Give up and tell the person when.' },
      { wrong: 'The test uses real pauses of a few milliseconds.', right: 'It is slow, and some days it fails. Use a false clock and pass the random function in.' }
    ],
    say: [
      'I write a loop that counts tries. On success it returns. On an error it throws it on if it was the last try or if the error will not pass. Otherwise it waits and goes on.',
      'The window doubles up to a maximum, and the pause is a random point in it. Doubling alone keeps all clients in step. In a small simulation with 600 clients it took 491 seconds without jitter and 9 with it.',
      'The pause listens to the AbortSignal: on a stop it clears the timer and rejects, and at the normal end it removes its listener. Each try has its own time limit.',
      'I repeat network errors, 408, 429, 502, 503 and 504, and I respect Retry-After. Reading is safe. For a booking I make one idempotency key before the first try. And only one layer of the system should do this.'
    ],
    follow: [
      ['Where would you put it in a React app?', 'Not into the components. I put it into the function that talks to the server, or I use the option of the library for server data. TanStack Query, for example, repeats a failed read up to three times by default, which makes four tries, and a failed change not at all. Then I must not wrap my own loop around it, or the tries multiply.'],
      ['How do you test the random part?', 'I pass the random function in. With one that returns 1, I check the largest pauses, and with 0.25 one point in between. That the real `Math.random` is used by default, I read in the code. A test that looks at a hundred random pauses and hopes would fail one day without a reason.'],
      ['What if the task is not a request but a long upload?', 'Then starting again from the beginning is the wrong unit. I cut the file into parts, repeat only the part that has failed, and ask the server after a break which parts it already has. The same `retry` works for a part.'],
      ['Why not a fixed list of pauses, such as 1, 3 and 10 seconds?', 'It is easy to read, and I like it for a small tool. I would still multiply each number by a random factor. The formula is only one way to make such a list.'],
      ['Should the page show that it is trying again?', 'After about two seconds, yes, in quiet words: "Still trying". It should not flash an error and take it back. If it gives up, I show what has failed, what is safe, such as "Your entries are still here", and a button.']
    ],
    quiz: [
      ['`tries` is 4. How many pauses are there at most?', 'Three. There is no pause after the last try.'],
      ['`base` is 500 and `random` returns 0.5. How long is the pause after the third try?', 'One second. The window is 2,000 ms, and half of it is 1,000 ms.'],
      ['All clients double their pause, without jitter. What is still wrong?', 'They were refused at the same moment, so they come back at the same moment, again and again.'],
      ['The server answers 404. How many requests are sent?', 'One. A missing page is still missing in five seconds.'],
      ['Juno presses Cancel in the middle of a pause of eight seconds. When does the promise end?', 'At once. The pause listens to the signal, clears its timer and rejects.'],
      ['A booking gets no answer. Was it booked?', 'Nobody on the page can know. Send it again with the same key, or look at the list of bookings.'],
      ['The server says `Retry-After: 10`. When do we come back?', 'After ten seconds plus a random part. Never earlier, and not together with all the others.']
    ],
    takeaways: [
      'Count tries, and do not wait after the last one.',
      'A growing window helps the server; a random point in it takes the crowd apart.',
      'The pause must hear the stop, and clean up its timer and its listener.',
      'Repeat only what can pass: no connection, too slow, 408, 429, 502, 503, 504.',
      'Give each try its own time limit.',
      'Never come before `Retry-After`; if it is too long, give up and say so.',
      'One idempotency key for all tries of one booking.',
      'One layer tries again. More layers multiply.'
    ],
    related: ['cancellation-abort-backpressure', 'async-js', 'promise-all-allsettled-polyfills', 'realtime-polling-sse-ws', 'concurrency-promise-pool'],
    staff: [
      'Give tries a budget, for example one repeated request for ten normal ones.',
      'Report the number of tries: a growing share is an early warning.',
      'A circuit breaker saves everybody the waiting when a service is really down.',
      'Say what is safe: after a lost answer the page does not know what happened.'
    ],
    sources: [
      ['AWS Architecture Blog: Exponential Backoff And Jitter', 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/'],
      ['RFC 9110: Idempotent methods', 'https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods'],
      ['RFC 9110: Retry-After', 'https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after'],
      ['MDN: AbortSignal.any()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static'],
      ['MDN: Window.setTimeout(), maximum delay', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout#maximum_delay_value'],
      ['IETF draft: The Idempotency-Key HTTP Header Field', 'https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/'],
      ['Google SRE Book: Handling Overload', 'https://sre.google/sre-book/handling-overload/']
    ],
    portal: {
      good: [
        'Loop counts tries; pause is `random() * min(max, base * 2 ** (attempt - 1))` (full jitter); doubling without jitter keeps clients in step (491 s against 9 s in a 600-client simulation).',
        'Abortable `sleep` that clears timer and listener; per-try timeout with `AbortSignal.any`; only network errors, 408, 429, 502, 503, 504; `Retry-After` plus jitter; one idempotency key per booking.'
      ],
      code: { lang: 'js', tags: ['async', 'reliability', 'networking'], src: "async function retry(task, { tries = 4, base = 500, max = 20_000, shouldRetry, signal }) {\n  for (let attempt = 1; ; attempt++) {\n    signal?.throwIfAborted();\n    try {\n      return await task({ attempt, signal });\n    } catch (error) {\n      signal?.throwIfAborted();\n      if (attempt >= tries || !shouldRetry(error)) throw error;\n      await sleep(Math.random() * Math.min(max, base * 2 ** (attempt - 1)), signal);\n    }\n  }\n}\n\nconst sleep = (ms, signal) => new Promise((resolve, reject) => {\n  const stop = () => { clearTimeout(timer); reject(signal.reason); };\n  const timer = setTimeout(() => { signal?.removeEventListener('abort', stop); resolve(); }, ms);\n  signal?.addEventListener('abort', stop, { once: true });\n});" }
    }
  });
})();
