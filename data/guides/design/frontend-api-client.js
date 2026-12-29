(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('frontend-api-client', {
    schema: 3,
    id: 'frontend-api-client',
    track: 'design',
    order: 15,
    level: 'Medium',
    title: 'Design a frontend API client: timeouts, retries, errors and idempotency',
    concepts: ['api', 'architecture', 'reliability', 'security'],
    verified: '2026-12-29',
    goal: 'After this guide you can design one common function for all requests, which limits the time, unifies errors, repeats safely, and renews the login only once.',
    ask: ['Every team calls **`fetch`** in its own way. Design **one client** for all. What does it do?', 'Which failed requests may be sent **again**?', 'An order was sent, but the **answer was lost**. What do you do?', 'Ten requests get **401** at the same moment. What happens?'],
    plain: 'In your project, `fetch` is called in 80 places. Each handles errors differently, and some not at all. How do you bring order into this?',
    start: {
      know: 'You know `fetch`, `async`, and the guide on retry with pauses.',
      need: '`fetch` is a good basis, but it leaves four things to you: a time limit, clear errors, repeating, and the login. We build a thin layer around it, piece by piece.'
    },
    words: [
      ['API client', 'One common function for all requests to the server.'], ['Timeout', 'The longest time you wait.'], ['ApiError', 'Our own error with a clear kind.'], ['Idempotent', 'Doing it twice has the same effect as once.'], ['Idempotency key', 'A number that shows: this is the same attempt.'], ['401', 'Not logged in, or the login has expired.'], ['Refresh', 'Renew the login without a password.'], ['Single flight', 'Many ask, but only one request runs.'], ['Request id', 'A number for finding a request in the logs.'],
      ['Transient error', 'An error that passes by itself, such as a lost connection or a 503.'],
      ['Exponential backoff', 'Each waiting time is twice as long as the one before.'],
      ['Interceptor', 'A function through which every request or every answer passes.']
    ],
    big: [
      { figure: 'layers' },
      'Each layer has **one** task. A page only says what it wants: `api.get(\'/products\')`. It gets the data, or an error that it can understand.'
    ],
    lesson: [
      {
        title: 'What fetch does not do',
        body: [
          { word: ['API client', 'First you should know what is missing:'] },
          { table: { title: 'Surprises with fetch', head: ['Case', 'What happens'], rows: [['status 404 or 500', '**no** error, only `response.ok === false`'], ['the server never answers', 'you wait, sometimes for minutes'], ['the network is gone', 'an error "Failed to fetch", without details'], ['the answer is no JSON', 'an error only at `response.json()`']] } },
          'Anyone who forgets `response.ok` in only one of 80 places shows an error page as if it were data. That is the main reason for a common client.',
          { think: { q: 'Would a ready library not be enough?', a: 'Often yes, `ky` or `axios` bring much of it. But which errors there are and how the login works is special to your project. You still need your own thin layer.' } }
        ]
      },
      {
        title: 'One attempt with a time limit',
        body: [
          { word: ['Timeout', '`AbortSignal.timeout(8000)` cancels after 8 seconds. `AbortSignal.any` combines it with the signal of the page, for example if someone leaves it.'] },
          { lines: { title: 'one attempt', lang: 'js', rows: [
            ['async function attempt(url, options, stop) {', 'One single attempt. `stop` is the signal with which the user can cancel everything.'],
            ['  const signal = AbortSignal.any([stop, AbortSignal.timeout(8000)]);', '`AbortSignal.any` combines two signals: the user cancels, **or** 8 seconds are over. Whichever comes first wins.'],
            ['  const response = await fetch(url, { ...options, signal });', 'Send the request with the combined signal.'],
            ['  const text = await response.text();', 'Read the answer as text. The time limit also covers this part.'],
            ['  const body = text === \'\' ? null : JSON.parse(text);', 'A 204 answer has no content, and `JSON.parse(\'\')` would throw an error. So an empty text becomes `null`.'],
            ['  if (!response.ok) throw new ApiError(kindOf(response.status), response.status, body);', '`fetch` does not throw for a status like 404 or 500. So we do it ourselves, with the kind, the number and the details.'],
            ['  return body;', 'Everything went well: give back the data.'],
            ['}', '']
          ] } },
          'Read the body **within** the limit. A server can send the headers and then hang.',
          { think: { q: 'What does the empty text mean?', a: 'A 204 answer has no content. `response.json()` would throw an error there.' } }
        ]
      },
      {
        title: 'Who has cancelled?',
        body: [
          'Two very different things end a request early, and the page must react differently:',
          { table: { title: 'Three names of errors', head: ['Cause', '`error.name`', 'What should the page do?'], rows: [
            ['`AbortSignal.timeout` has run out', '`TimeoutError`', 'show "Try again"'],
            ['The user has left the page: `controller.abort()`', '`AbortError`', '**nothing at all**'],
            ['No network, or CORS', '`TypeError`', '"Check your connection"']
          ] } },
          'The middle row is often wrong in real apps: the user goes on clicking, and a red message appears "Request failed". But nothing has failed. They only no longer wanted it.',
          { play: { id: 'who', title: 'Try it: name the cause', task: "Pass a reason to `abort('left the page')`. What does `error` look like now?", js: "const never = signal => new Promise((_, fail) => {\n  if (signal.aborted) fail(signal.reason);\n  signal.addEventListener('abort', () => fail(signal.reason));\n});\n\nfunction explain(error) {\n  if (error.name === 'AbortError') return 'say nothing';\n  if (error.name === 'TimeoutError') return 'too slow, try again';\n  return 'connection?';\n}\n\nconst page = new AbortController();\nnever(AbortSignal.any([page.signal, AbortSignal.timeout(30)])).catch(e => console.log(e.name, '->', explain(e)));\n\nconst left = new AbortController();\nnever(AbortSignal.any([left.signal, AbortSignal.timeout(500)])).catch(e => console.log(e.name, '->', explain(e)));\nleft.abort();" } },
          '`AbortSignal.any` takes over the reason of the signal that came **first**. So you still know afterwards which one it was.',
          { think: { q: 'A request was cancelled because the user left. Should the client repeat it?', a: 'No. Nobody waits for the answer. Only pass the error on, and let the page be silent about it.' } }
        ]
      },
      {
        title: 'One shape for all errors',
        body: [
          { word: ['ApiError', 'A page does not want to know 40 status codes. It wants to know: **what can the user do?** So we divide into a few kinds:'] },
          { table: { title: 'Kinds of errors', head: ['Kind', 'When', 'What the page shows'], rows: [['`offline`', 'no connection', '"Check your connection"'], ['`timeout`', 'too slow', '"Try again"'], ['`login`', '401', 'to the login'], ['`refused`', '400, 403, 404, 409, 422', 'the message at the field or page'], ['`busy`', '429, 502, 503, 504', '"Try again in a moment"'], ['`broken`', '500 and the rest', '"Our mistake"']] } },
          { play: { id: 'kinds', title: 'Try it: from the status to the kind', js: "function kindOf(status) {\n  if (status === 401) return 'login';\n  if ([429, 502, 503, 504].includes(status)) return 'busy';\n  if (status >= 400 && status < 500) return 'refused';\n  return 'broken';\n}\n\nclass ApiError extends Error {\n  constructor(kind, status, body) {\n    super(kind + (status ? ' (' + status + ')' : ''));\n    this.kind = kind; this.status = status; this.body = body;\n  }\n}\n\nfor (const status of [401, 404, 422, 429, 500, 503]) {\n  console.log(new ApiError(kindOf(status), status).message);\n}", task: 'Where would you put 408 (the server has waited too long)?' } },
          'The client shows **no** messages itself. It does not know whether a large form or a tiny counter has failed.',
          { think: { q: 'Why does the error carry the `body`?', a: 'With 422 the server says which field is wrong. The form needs this.' } }
        ]
      },
      {
        title: 'Repeat, but safely',
        body: [
          { word: ['Idempotent', 'Reading (`GET`), replacing (`PUT`) and deleting (`DELETE`) may be sent twice. `POST` not simply so: it would create two orders.'] },
          { play: { id: 'repeat', title: 'Try it: may we repeat?', js: "const safe = new Set(['GET', 'HEAD', 'PUT', 'DELETE']);\n\nfunction mayRepeat(method, hasKey, kind) {\n  const passes = ['offline', 'timeout', 'busy'].includes(kind);\n  return passes && (safe.has(method) || hasKey);\n}\n\nconsole.log('GET,  busy   ', mayRepeat('GET', false, 'busy'));\nconsole.log('GET,  refused', mayRepeat('GET', false, 'refused'));\nconsole.log('POST, timeout', mayRepeat('POST', false, 'timeout'));\nconsole.log('POST, timeout, with key', mayRepeat('POST', true, 'timeout'));", task: 'Why is a timeout with `POST` especially dangerous?' } },
          { word: ['Idempotency key', 'The **form** creates it once and hands it over. Each attempt, and also a second press of the button, uses the same key. The server then creates only one order.'] },
          { demo: 0 },
          { think: { q: 'After a timeout with an order, the page says "Your order failed". What is wrong with this?', a: 'You do not know that. Perhaps it exists. Say: "We have no answer yet. You can safely press again."' } }
        ]
      },
      {
        title: 'How long to wait before the next attempt?',
        body: [
          'If a server is overloaded, repeating at once makes it worse. All pages would knock again in the same moment.',
          { word: ['Exponential backoff', 'Attempt 1 waits up to 0.5 seconds, then 1, 2, 4 … The time doubles each time and ends at a limit.'] },
          'In addition, take a **random** time between 0 and this limit (jitter). Otherwise 5,000 pages that failed together also come back together.',
          'Sometimes the server tells you itself how long you should wait. With 429 (too many requests) and 503 it can send the header `Retry-After`:',
          { lines: { title: 'Two spellings', lang: 'http', rows: [
            ['Retry-After: 30', 'Wait 30 seconds.'],
            ['Retry-After: Wed, 30 Dec 2026 10:00:00 GMT', 'Or: wait until this moment.']
          ] } },
          { play: { id: 'wait', title: 'Try it: calculate the waiting time', task: 'What happens if the server asks for one hour? Add a rule for that.', js: "function waitTime(attempt, retryAfter, now, random = Math.random()) {\n  if (retryAfter) {\n    const seconds = Number(retryAfter);\n    const ms = Number.isNaN(seconds) ? Date.parse(retryAfter) - now : seconds * 1000;\n    return Math.max(0, ms);                            // the server knows best\n  }\n  const limit = Math.min(8000, 500 * 2 ** attempt);    // 500, 1000, 2000, 4000, 8000, 8000 …\n  return Math.round(random * limit);\n}\n\nconst now = Date.parse('2026-12-30T09:59:50Z');\nfor (let i = 0; i < 5; i++) console.log('attempt', i + 1, 'up to', waitTime(i, null, now, 1), 'ms');\nconsole.log('30 ->', waitTime(0, '30', now));\nconsole.log('date ->', waitTime(0, 'Wed, 30 Dec 2026 10:00:00 GMT', now));" } },
          'If the time from the server is longer than about ten seconds, do not wait silently. Give the error to the page: "Too many requests, please try again in one minute."',
          'Many APIs also tell you the state beforehand, in headers such as `RateLimit-Remaining`. The spelling differs from API to API. A script in the browser can only read them if the server allows it with `Access-Control-Expose-Headers`.',
          { think: { q: 'How many attempts are sensible?', a: 'Two or three. With four attempts and long pauses, the user waits more than ten seconds and has given up long before.' } }
        ]
      },
      {
        title: 'Renew the login only once',
        body: [
          { word: ['401', 'The access is only valid for a few minutes. Then the server answers 401.'] },
          { word: ['Refresh', 'The client renews it in the background and sends the request again. The user notices nothing.'] },
          { word: ['Single flight', 'But a page loads ten things at once: ten times 401. Ten renewals would disturb each other. So all of them wait for **one** promise:'] },
          { stepper: 'flight' },
          { play: { id: 'flight', title: 'Try it: one renewal for all', wait: 200, js: "let valid = false, renewals = 0, renewing = null;\nconst wait = ms => new Promise(resolve => setTimeout(resolve, ms));\n\nasync function renew() { renewals++; await wait(20); valid = true; }\n\nasync function request(name) {\n  await wait(5);\n  if (!valid) {\n    renewing ??= renew().finally(() => { renewing = null; });   // start it, or wait along\n    await renewing;\n    return request(name);                                      // once more\n  }\n  return name + ' ok';\n}\n\nPromise.all(['a', 'b', 'c', 'd'].map(request)).then(results => {\n  console.log(results.join(', '), '| renewals:', renewals);\n});", task: 'Replace the line with `??=` by `await renew()`. How many renewals are there now?' } },
          { think: { q: 'What happens if the renewal itself answers 401?', a: 'Then the login has really ended. Do not try again, otherwise it goes round for ever. Lead to the login page.' } }
        ]
      },
      {
        title: 'Interceptors: one place for everything',
        body: [
          'Each request needs the same things: the login header, a number, the language. Nobody wants to write that 80 times. Ready libraries have a name for it:',
          { word: ['Interceptor', 'You register a function. The library sends each request through it before it goes out, and each answer before you get it.'] },
          { code: { label: 'with axios', lang: 'js', src: "api.interceptors.request.use(config => {\n  config.headers['X-Request-Id'] = crypto.randomUUID();\n  return config;\n});\napi.interceptors.response.use(\n  response => response.data,\n  error => Promise.reject(toApiError(error))\n);", notes: ['The first function changes the way out. The two others change the way back: one for success, one for errors.'] } },
          'You can build the same out of plain functions. Each layer gets the next one and wraps it. This pattern is also called **middleware**, and you know it from Redux and Express:',
          { play: { id: 'chain', title: 'Try it: layers like an onion', task: 'Exchange `timing` and `withId` in the list. What changes in the output?', js: "const withId = next => async request => next({ ...request, id: 'a7f3' });\n\nconst timing = next => async request => {\n  console.log('out ', request.path, 'id:', request.id ?? 'none yet');\n  const answer = await next(request);\n  console.log('back', request.path);\n  return answer;\n};\n\nconst send = async request => { console.log('     network, id:', request.id); return { status: 200 }; };\n\nconst client = [timing, withId].reduceRight((next, layer) => layer(next), send);\nclient({ path: '/products' }).then(a => console.log('status', a.status));" } },
          'The order is important. The time limit belongs **inside** the repeating, so that each attempt gets its own limit. If it stands outside, it applies to all attempts together. Both can be right, but you have to know which one you have.',
          'The danger of interceptors: they act invisibly. If the fifth one quietly changes an answer, nobody finds the reason. So keep them few, and in one file.',
          { think: { q: 'The interceptor for 401 renews the login and sends the request again. What must you prevent?', a: 'That the renewal itself goes through the same interceptor. Otherwise a 401 there starts the next renewal, and so on for ever.' } }
        ]
      },
      {
        title: 'Look inside, and stay thin',
        body: [
          { word: ['Request id', 'Give each request a number in a header, and write it into the logs of browser and server. If someone reports "error, number a7f3", you find it at once.'] },
          { table: { title: 'Belongs in the client?', head: ['Task', 'Client?'], rows: [['time limit, errors, repeating, login', 'yes'], ['storing answers', 'no, TanStack Query does that'], ['showing messages', 'no, the page knows its context'], ['changing data for one page', 'no, it belongs to the page']] } },
          { demo: 1 },
          { think: { q: 'The client repeats three times, and TanStack Query three times as well. What happens?', a: 'Nine requests for one click. Repeat in **one** place only.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Transient error', 'An error that passes by itself, such as a lost connection or a 503.'] }
    ],
    deeper: [
      { title: 'Check the answer', body: [
        'The type `Product` in TypeScript is only a promise. With a schema (for example Zod) the client can check at the border whether the answer really looks like this.'
      ] },
      { title: 'Uploading files', body: [
        '8 seconds are too short for a video. Allow another limit per call, and better: "no progress for 20 seconds".'
      ] },
      { title: 'Types from the server', body: [
        'If the server has an OpenAPI description, you can create the types and functions from it. Then a typing mistake in an address is an error in the editor.'
      ] },
      { title: 'On the server too?', body: [
        'With Next.js the same client also runs on the server. There the cookie must be handed over per request. Never keep it in a common variable: otherwise visitors would see each other\'s data.'
      ] }
    ],
    walk: [
      'The complete client in small, with a pretend server for trying out:',
      { play: { id: 'client', title: 'The client', wait: 400, js: "class ApiError extends Error {\n  constructor(kind, status, body) { super(kind); this.kind = kind; this.status = status; this.body = body; }\n}\nfunction kindOf(status) {\n  if (status === 401) return 'login';\n  if ([429, 502, 503, 504].includes(status)) return 'busy';\n  return status < 500 ? 'refused' : 'broken';\n}\n\nfunction createClient({ send, renew, pause }) {\n  let renewing = null;\n\n  async function attempt(method, path, options) {\n    let response;\n    try { response = await send(method, path, options); }\n    catch { throw new ApiError('offline'); }\n    if (response.status >= 400) throw new ApiError(kindOf(response.status), response.status, response.body);\n    return response.body;\n  }\n\n  async function withLogin(...args) {\n    try { return await attempt(...args); }\n    catch (error) {\n      if (error.kind !== 'login') throw error;\n      renewing ??= renew().finally(() => { renewing = null; });\n      await renewing;\n      return attempt(...args);                    // once more, not for ever\n    }\n  }\n\n  async function request(method, path, options = {}) {\n    const safe = method !== 'POST' || Boolean(options.key);\n    for (let n = 1; ; n++) {\n      try { return await withLogin(method, path, options); }\n      catch (error) {\n        const passes = ['offline', 'busy'].includes(error.kind);\n        if (n === 3 || !passes || !safe) throw error;\n        await pause(n);\n      }\n    }\n  }\n  return { get: (path, o) => request('GET', path, o), post: (path, o) => request('POST', path, o) };\n}\n\n// a pretend server\nconst answers = { '/list': [503, 401, 200], '/gone': [404], '/order': ['offline', 200], '/careless': ['offline', 200] };\nconst log = [];\nconst api = createClient({\n  async send(method, path) { const s = answers[path].shift(); log.push(method + ' ' + path + ' ' + s); if (s === 'offline') throw new Error(); return { status: s, body: 'data' }; },\n  async renew() { log.push('renew'); },\n  async pause() {},\n});\n\nasync function main() {\n  console.log(await api.get('/list'));\n  await api.get('/gone').catch(e => console.log('gone:', e.kind));\n  console.log(await api.post('/order', { key: 'k1' }));\n  await api.post('/careless').catch(e => console.log('without a key:', e.kind));\n  console.log(log.join(' | '));\n}\nmain();", task: 'Follow the log line by line. Why does `/careless` have only one attempt?' } },
      { lines: { title: 'The layers', lang: 'js', rows: [
        ['request', 'Repeats, but only what passes and is safe.'],
        ['withLogin', 'Renews once, then exactly one more attempt.'],
        ['attempt', 'One request, one clear result or an ApiError.']
      ] } },
      'And this is how a page uses it:',
      { code: { label: 'in the page', lang: 'js', src: "try {\n  await api.post('/orders', { key, body: order });\n} catch (error) {\n  if (error.kind === 'refused') showErrors(error.body.fields);\n  else if (error.kind === 'broken') show('Our mistake. Please try later.');\n  else show('No answer yet. You can safely press again.');\n}" } }
    ],
    mistakes: [
      { wrong: '`try { await fetch() } catch` finds all errors.', right: 'A 404 or 500 throws nothing. Check `response.ok`, once in the client.' },
      { wrong: 'The client creates a new key for each `post`.', right: 'The form creates it. Pressing again must have the same one.' },
      { wrong: 'Each 401 starts its own renewal.', right: 'One promise for all.' },
      { wrong: 'After a timeout: "Your order failed".', right: 'You do not know. Say so, and make pressing again safe.' },
      { wrong: 'The client shows red messages.', right: 'It throws an error with a kind, and the page decides.' },
      { wrong: 'Showing an error message at an `AbortError`.', right: 'The user has left. Say nothing. Only a `TimeoutError` deserves a message.' },
      { wrong: 'Repeating at once after a 429.', right: 'Read `Retry-After`. If it is missing, wait longer each time, with a random part.' }
    ],
    say: [
      'fetch has no time limit, throws no error for a 500, and never repeats. So I build one thin client with three layers: retries, authentication, and one attempt.',
      'Every error becomes an ApiError with a kind that says what the user can do. I retry only transient errors, and only idempotent requests: a GET, or a POST with an idempotency key from the form.',
      'With a 401 all requests wait for one common renewal, then there is exactly one more attempt. The client stores nothing and shows nothing. For that there are TanStack Query and the page.'
    ],
    follow: [
      ['How do you introduce it in an old project?', 'First the client with the same behaviour as today, then change page by page. A lint rule forbids new direct `fetch` calls.'],
      ['How do you test it?', 'With a pretend server (MSW): slow answers, 503 and then 200, ten 401 at once, and a lost answer.'],
      ['Where are the tokens stored?', 'Best in an `HttpOnly` cookie. Then JavaScript cannot read them, and the client only has to send `credentials: \'include\'`.'],
      ['When do you cancel requests?', 'If the page is left, or if a newer request replaces them. The page hands over its signal.'],
      ['How do you calculate the waiting time between attempts?', 'Twice as long each time, up to a limit, and a random value below it. If the server sends `Retry-After`, that value wins.'],
      ['How do you tell a timeout from a cancellation?', 'By the name of the error: `TimeoutError` or `AbortError`. In the second case the page shows nothing.']
    ],
    quiz: [
      ['Does `fetch` throw an error for status 500?', 'No. `response.ok` is `false`.'],
      ['Why does the time limit also cover the body?', 'The server can send headers and then hang.'],
      ['May a `POST` be repeated?', 'Only with an idempotency key.'],
      ['Who creates this key?', 'The form, once.'],
      ['Ten times 401: how many renewals?', 'One. All wait for the same promise.'],
      ['Should the client show messages?', 'No, the page does.'],
      ['What does `Retry-After: 30` mean?', 'Do not ask again for 30 seconds.']
    ],
    takeaways: [
      'One place for all requests.',
      'Errors by kind: what can the user do?',
      'Repeat only what is safe.',
      'One renewal for all.',
      'Keep the client thin.'
    ],
    figures: [
      {
        id: 'layers', viewBox: '0 0 360 210', title: 'Three layers around fetch',
        desc: 'The page calls the client. Outer layer repeat, then login, then one attempt with a time limit, inside fetch.',
        caption: 'Each layer solves one problem and hands the rest on.',
        svg: `${B(8, 80, 76, 48, 'f-blue', 'Page')}${A('M84 104 H104')}${B(108, 8, 244, 194, 'f-grey', '')}${T(120, 30, 'repeat', 'd-bold')}${B(124, 42, 212, 148, 'f-yellow', '')}${T(136, 64, 'login (401)', 'd-bold')}${B(140, 76, 180, 102, 'f-green', '')}${T(152, 98, 'one attempt', 'd-bold')}${T(152, 118, 'time limit, errors', 'd-dim d-small')}${B(156, 130, 148, 36, 'f-grey', 'fetch')}`
      }
    ],
    steppers: [
      {
        id: 'flight', viewBox: '0 0 360 180', title: 'Four times 401, one renewal',
        desc: 'Four requests get 401. The first starts the renewal, the others wait for the same promise. Then all four go again.',
        svg: frames([['f-red', '401', 'f-grey', 'renewal', 'Four requests at the same moment. All of them get 401.', ''], ['f-yellow', 'waits', 'f-yellow', 'renewal', 'The first one starts the renewal. The other three wait for the same promise.', 'runs once'], ['f-green', '200', 'f-green', 'renewal', 'The renewal is finished. All four are sent once more, and this time it works.', 'done']].map(([c, s, rc, rt, t, rs], k) => [t, `${['a', 'b', 'c', 'd'].map((n, i) => `${B(12 + i * 86, 10, 74, 48, c, n, s)}${k === 1 ? A('M' + (49 + i * 86) + ' 58 L' + (150 + i * 20) + ' 104') : ''}`).join('')}${B(110, 108, 140, 50, rc, rt, rs)}`]))
      }
    ],
    demos: [
      {
        title: 'May it be repeated?',
        intro: 'Choose request and error.',
        markup: `<div class="demo-controls"><label>Request <select class="mr-m"><option value="g">GET /products</option><option value="d">DELETE /cart/7</option><option value="p">POST /orders</option><option value="k">POST /orders with a key</option></select></label><label>Result <select class="mr-e"><option value="t">no answer (timeout)</option><option value="b">503</option><option value="r">422</option></select></label></div><div class="demo-stage"><b class="mr-o"></b></div><p class="demo-readout mr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const m = $('.mr-m').value, e = $('.mr-e').value; const ok = e !== 'r' && m !== 'p'; G.put($('.mr-o'), ok ? 'Yes, after a pause' : 'No'); G.put($('.mr-r'), e === 'r' ? 'The same data will be refused again.' : m === 'g' ? 'Reading twice does no harm.' : m === 'd' ? 'Deleted twice is still deleted.' : m === 'k' ? 'The server recognises the key and creates only one order.' : e === 't' ? 'Perhaps the order already exists! Without a key there could be two.' : 'Without a key we cannot be sure that nothing was created.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Two conditions: it can pass, and twice does no harm.'
      },
      {
        title: 'What does the page show?',
        intro: 'The same kind of error, but the page decides about the words.',
        markup: `<div class="demo-controls"><label>Kind <select class="wp-k"><option>offline</option><option>timeout</option><option>login</option><option>refused</option><option>busy</option><option>broken</option></select></label><label>Place <select class="wp-p"><option value="0">order form</option><option value="1">small counter in the header</option></select></label></div><div class="demo-stage"><b class="wp-o"></b></div><p class="demo-readout wp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const A = { offline: 'No connection. Your entries are still here.', timeout: 'No answer yet. You can safely press again.', login: 'Please log in again. Your entries are kept.', refused: 'Please check the marked fields.', busy: 'A lot is going on. We try again in a moment.', broken: 'Our mistake. Error number a7f3.' };
          function draw() { const s = $('.wp-p').value === '1', k = $('.wp-k').value; G.put($('.wp-o'), s ? (k === 'login' ? '(the counter disappears)' : '(nothing, the old number stays)') : A[k]); G.put($('.wp-r'), s ? 'Nobody wants a red message because of a counter.' : 'The message says what happened and what you can do.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'That is why the client only throws, and never shows anything itself.'
      }
    ],
    prereqs: [['retry-backoff-jitter', 'the loop with pauses'], ['fix-fetch-race', 'cancelling requests'], ['async-js', '`async`, `try` and `catch`']],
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
      ['MDN: Web Locks API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API'],
      ['MDN: Retry-After', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After'],
      ['MDN: AbortSignal', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal']
    ],
    portal: {
      good: ['Three layers: repeat, login (one shared renewal for all 401s, then one more attempt), one attempt with a time limit that covers the body. Every failure is an `ApiError` with a kind that says what the user can do.', 'No answer to a `POST` means unknown. The form makes the idempotency key, the same for every attempt and every press; without a key a `POST` is never repeated. Repeat in one place; no cache and no messages in the client.'],
      code: { lang: 'js', tags: ['api', 'reliability', 'architecture'], src: "async function attempt(url, options, stop) {\n  const signal = AbortSignal.any([stop, AbortSignal.timeout(8000)]);\n  const response = await fetch(url, { ...options, signal });\n  const text = await response.text();                    // the limit also covers the body\n  const body = text === '' ? null : JSON.parse(text);\n  if (!response.ok) throw new ApiError(kindOf(response.status), response.status, body);\n  return body;\n}\n\nlet renewing = null;\nasync function withLogin(run, renew) {\n  try { return await run(); }\n  catch (error) {\n    if (error.kind !== 'login') throw error;\n    renewing ??= renew().finally(() => { renewing = null; });   // one for all\n    await renewing;\n    return run();                                        // once more, not for ever\n  }\n}" }
    }
  });
})();
