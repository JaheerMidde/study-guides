(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the stations as nested bars, one is active; below, what is sent to the server.
  const RING = ['diary', 'cache', 'retry', 'signIn', 'server'];
  const fr = (on, sent, what, line, k = 'd-dim', c = 'f-blue') => `${RING.map((n, i) => B(14 + i * 140, 16, 128, 40, i === on ? c : 'f-grey', [n, 'd-bold d-small'])).join('')}${[0, 1, 2, 3].map(i => A(`M${142 + i * 140} 36 H${152 + i * 140}`)).join('')}${B(14, 78, 430, 42, 'f-none', [what, R])}${T(462, 96, 'sent to the server', S)}${T(462, 114, sent, M)}${T(360, 150, line, k + ' d-small d-mid')}`;

  registerGuide('plugin-pipeline', {
    schema: 2,
    id: 'plugin-pipeline', track: 'lld', order: 6, level: 'Hard',
    title: 'Design a plugin or middleware pipeline',
    concepts: ['low-level design', 'extensibility', 'middleware', 'async'],
    verified: '2026-12-26',
    goal: 'The harbour of Greyfen shows wind and waves from forty measuring stations. Every request to the server needs a key, should be repeated if there is a fault, is written down, and may come from the cache. In the beginning all of that was in one function with 90 lines. Rupert has made it into a chain of small stations. Since then something odd has been happening: exactly once an hour everybody is thrown out. No station is broken. They are only standing in the **wrong order**. By the end of this guide you will be able to build such a chain, calculate its order instead of guessing it, and run other people’s plugins so that one bad one does not bring everything down.',
    question: ['Design a pipeline for requests that supports logging, sign-in and retries, and into which other teams can plug their own steps.'],
    ask: [
      'Who writes the plugins: your team, others, or strangers?',
      'What does `next` do, and what if it is called twice?',
      'How does the **order** come about?',
      'What happens when a plugin throws, hangs or is to be removed?'
    ],
    plain: 'You have a job with many small steps, and others should be able to add steps without touching your code. How do you build this so that it stays in order and nobody can break it for all?',
    expects: [
      'That you write `compose` with `next`, so that a step can act before **and** after.',
      'That you say what a second call of `next` means.',
      'That the order is **calculated** from wishes, and circles are reported.',
      'That errors carry the name of the plugin.',
      'That there is a way to start, to stop and to switch off.'
    ],
    words: [
      ['Pipeline, chain', 'Steps one after another, each of which can stand around all the later ones.'],
      ['Station, middleware', 'One step in the chain. Gets the request and `next`.'],
      ['next', 'Runs everything that comes after me, and gives back the answer.'],
      ['Plugin', 'A named package: how it starts, what it does, how it is closed.'],
      ['Host', 'The program that starts the plugins and watches over them.'],
      ['Hook', 'A fixed point at which the host asks everybody: does somebody want to do something here?'],
      ['compose', 'Making one function out of many.'],
      ['Short circuit', 'A station answers by itself and does not call `next`. The cache does this.'],
      ['Teardown, closing', 'Undoing everything a plugin has set up: timers, listeners, connections.'],
      ['Topological sorting', 'Lining things up so that each one comes after those it needs.'],
      ['401, 503', 'Answers of a server: "your key is not valid", "I cannot at the moment".']
    ],
    prereqs: [['event-emitter', 'the simplest form of "others can join in"'], ['redux-middleware', 'the same form with next, without waiting'], ['async-errors-boundaries', 'what await does with an error']],
    analogy: {
      title: 'the kitchen brigade',
      paras: [
        'In a large kitchen a plate passes several people. One writes down when the order came. One looks whether the dish is already finished. One sends it back if it is burnt. One adds the sauce. Each has only one job, and a new person can be put in between without the others having to learn anything.',
        'But the order counts. If the sauce is put on before the "send back if burnt" person, a burnt dish comes back **with the old sauce**, three times in a row. Everybody has done their job properly. That is what happened at Greyfen. And if one cook falls asleep, the head of the kitchen must be able to say who it is, and to go on without this person.'
      ]
    },
    figures: [
      {
        id: 'order', viewBox: '0 0 720 226', title: 'The same two stations, two orders',
        desc: 'Wrong: signIn outside, retry inside. The old key is sent three times, then error. Right: retry outside, signIn inside. First the old key, then a fresh one, done.',
        caption: 'Measured with a real small server: at the top three times "key2" and an error, at the bottom the old key once and the new one once.',
        svg: `${T(14, 24, 'wrong', 'd-bold d-small')}${B(14, 32, 300, 66, 'f-yellow')}${T(28, 52, 'signIn: takes the key once', S)}${B(40, 60, 250, 30, 'f-blue', ['retry: 3 times', S])}${A('M314 65 H350')}${['key2', 'key2', 'key2'].map((k, i) => B(354 + i * 84, 46, 76, 38, 'f-red', [k, M])).join('')}${T(616, 70, 'thrown out', 'd-bad d-small')}${T(14, 134, 'right', 'd-bold d-small')}${B(14, 142, 300, 66, 'f-blue')}${T(28, 162, 'retry: up to 3 times', S)}${B(40, 170, 250, 30, 'f-yellow', ['signIn: asks for a key each time', S])}${A('M314 175 H350')}${B(354, 156, 76, 38, 'f-red', ['key2', M])}${B(438, 156, 76, 38, 'f-green', ['key3', M])}${T(532, 180, 'nobody notices anything', 'd-good d-small')}`
      },
      {
        id: 'around', viewBox: '0 0 720 196', title: 'What a station can do with next',
        desc: 'Four examples: act before and after (diary), do not call next (cache), call it several times one after another (retry), catch the error (signIn).',
        caption: 'All four stations have the same form. Only what they do with next is different.',
        svg: `${[['diary', 'before and after', 'f-blue', '1 x'], ['cache', 'answers by itself', 'f-green', '0 x'], ['retry', 'again, if it went wrong', 'f-yellow', '1 to 3 x'], ['signIn', 'looks at the error', 'f-orange', '1 x']].map(([n, w, c, x], i) => `${B(14 + i * 177, 24, 162, 74, c, [n, 'd-bold'], [w, S])}${A(`M${95 + i * 177} 98 V132`, i === 1 ? ' d-dash' : '')}${T(95 + i * 177, 154, 'next: ' + x, M + ' d-mid')}`).join('')}${T(360, 184, 'not allowed: two at the same time, or not waiting for it', 'd-bad d-small d-mid')}`
      },
      {
        id: 'sort', viewBox: '0 0 720 202', title: 'Calculating the order from wishes',
        desc: 'Registered: diary, cache, signIn, retry. signIn wishes after retry. Result: diary, cache, retry, signIn. Error cases: a needs b, which is missing; a circle a > b > c > a.',
        caption: 'Only who has a wish is moved. For the two error cases there is a clear sentence when starting, and not a puzzle on Friday evening.',
        svg: `${T(14, 28, 'registered', S)}${['diary', 'cache', 'signIn', 'retry'].map((n, i) => B(130 + i * 142, 10, 130, 34, n === 'signIn' ? 'f-yellow' : 'f-grey', [n, R])).join('')}${T(484, 64, "after: ['retry']", M + ' d-mid')}${T(14, 104, 'calculated', S)}${['diary', 'cache', 'retry', 'signIn'].map((n, i) => B(130 + i * 142, 86, 130, 34, n === 'signIn' ? 'f-green' : 'f-grey', [n, R])).join('')}${A('M484 70 L608 82', '-good')}${B(14, 148, 340, 38, 'f-red', ['"signIn" needs "retry", which is missing', S])}${B(366, 148, 340, 38, 'f-red', ['a circle: a > b > c > a', S])}`
      },
      {
        id: 'life', viewBox: '0 0 720 200', title: 'The life of a plugin',
        desc: 'Registered, started with a time limit, running, closed. If starting fails: left out and reported; if required, everything is closed backwards.',
        caption: 'The way back is the part that is forgotten. Whoever is started has to be closed, in the reverse order, even if starting took too long.',
        svg: `${[['registered', 'name, after', 'f-grey'], ['starting', 'setup(api), 1 s', 'f-yellow'], ['running', 'run(trip, next)', 'f-green'], ['closed', 'close()', 'f-grey']].map(([a, b, c], i) => `${B(14 + i * 180, 24, 152, 56, c, [a, 'd-bold d-small'], [b, M])}${i < 3 ? A(`M${166 + i * 180} 52 H${190 + i * 180}`) : ''}`).join('')}${A('M270 80 V122', '-bad')}${B(170, 126, 200, 52, 'f-red', ['left out, reported', 'd-bold d-small'], ['throws or is too slow', S])}${A('M374 152 H424', '-bad')}${B(428, 126, 264, 52, 'f-red', ['required? then stop', 'd-bold d-small'], ['close the others, backwards', S])}`
      },
      {
        id: 'which', viewBox: '0 0 720 186', title: 'Chain, hooks or events?',
        desc: 'Chain: one thing goes through all, each can change or stop it. Hooks: several fixed points, the host asks. Events: only tell, nobody answers.',
        caption: 'Ask what the plugin is to be allowed to do: stop it, change it, or only hear about it. Give the least that is enough.',
        svg: `${[['events', 'only hears about it', 'the host does not wait', 'emit("loaded")', 'f-grey'], ['hooks', 'may change one point', 'several fixed points', 'transform(code)', 'f-blue'], ['chain', 'may stop, repeat, replace', 'stands around everything', 'run(trip, next)', 'f-yellow']].map(([n, a, b, m, c], i) => `${B(14 + i * 236, 18, 220, 112, c, [n, 'd-bold'], [a, S], [b, S], [m, M])}`).join('')}${A('M60 158 H660')}${T(360, 178, 'more power, more risk', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'trip', viewBox: '0 0 720 164', title: 'A request for the wind, just after the key has expired',
      desc: 'Seven frames with the stations diary, cache, retry, signIn and the server. First attempt with the old key, 401, forget, second attempt with the new key, 200, into the cache.',
      svg: `<g class="step-frame" data-caption="Step 1: the request comes in at the front. The diary looks at the clock and calls next. It will write its line only when everything has come back.">${fr(0, '-', 'the diary notes the time', 'before next')}</g>
        <g class="step-frame" data-caption="Step 2: the cache looks for the person AND the address. Nothing there, so next. If there were something, the request would end here, and the server would never hear of it.">${fr(1, '-', 'eudora /wind: nothing there', 'a hit would be finished here')}</g>
        <g class="step-frame" data-caption="Step 3: retry begins attempt 1. Everything to the right of it belongs to this attempt and can be run again.">${fr(2, '-', 'attempt 1', 'everything inside can be repeated')}</g>
        <g class="step-frame" data-caption="Step 4: signIn adds the key it has. It expired a minute ago. Nobody can know that before the server says so.">${fr(3, 'key2', 'takes the key from its memory', 'the key is too old', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the server says 401. The error runs back through the chain. signIn sees it first, throws away its key and passes the error on. It does not repeat anything itself.">${fr(3, 'key2', '401: forgets the key, passes the error on', 'each one does only its own job', 'd-bad', 'f-red')}</g>
        <g class="step-frame" data-caption="Step 6: retry catches the error and calls next again. So signIn runs again too, finds no key and gets a fresh one. That is only possible because it stands INSIDE.">${fr(2, 'key2, key3', 'attempt 2: signIn gets a fresh key', 'this is why the order matters', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: 200. On the way back the cache keeps the answer, the diary writes: /wind, 2 attempts, 143 ms. Eudora sees the wind and has noticed nothing.">${fr(0, 'key2, key3', '/wind   2 attempts   143 ms', 'the way back, from the inside out', 'd-good', 'f-green')}</g>`
    }],
    bigPicture: [
      'Without a chain, everything sits in one function: sign-in, repeating, writing down, cache. Every new wish makes it longer, and nobody dares to touch it any more. With a chain, each wish is a small station with the same form. The basic part stays small and does not have to know what is plugged in.',
      { figure: 'around' },
      'The price: the behaviour is now also in the **order**, and this is not written in any single station. At Greyfen every station had good tests, and all of them passed. What was missing was a test for all together, and a sentence in the program that says who stands inside whom.'
    ],
    stepsIntro: ['Greyfen and its people are invented. The five small files are real and have 15 tests, some with a real server on the same computer that lets keys expire and answers 503 once. The numbers of attempts come from there. Koa, Vite and webpack are only described from their documentation.'],
    steps: [
      {
        title: 'ask who plugs in',
        body: [
          { figure: 'which' },
          'Before you write code: who writes the plugins? If it is only **your team**, a list of functions is enough. If it is **other teams**, you need names, a fixed interface and good error messages. If it is **strangers**, their code does not belong in your page at all, but in an iframe or a worker, and you only talk to it through messages.',
          'And what should they be allowed to do? Only hear about something: an event. Change something at one point: a hook. Stop, repeat or replace: a chain with `next`. Take the weakest form that is enough. What you have once allowed you will never be able to take away again.'
        ]
      },
      {
        title: 'write compose',
        body: [
          { stepper: 'trip' },
          'The core is a function `go(i)`: it calls station number i and gives it a `next` that calls `go(i + 1)`. At the end stands `last`, the real request. Because each station **waits** for its `next`, it comes back into play afterwards, as with Koa: first down, then back up again.',
          'The state belongs in the call. The same chain runs for twenty requests at the same time. If a counter stood outside, they would get in each other’s way. A test sends two of different length through at once.'
        ]
      },
      {
        title: 'decide what a second next means',
        body: [
          'In many published versions a second `next()` in the same station throws an error. This is a sensible protection: whoever calls it twice by mistake sends an order twice. But then one cannot build `retry` as a station, since repeating **is** calling `next` again.',
          'So here there is a finer rule: **one after another** is allowed, **at the same time** is not. As long as the first one is running, `running` is true, and a second one gets an error with the name of the station.',
          'The same variable finds a second mistake, for free. If a station is finished while its `next` is still running, it has forgotten `await`. Then errors get lost, and the diary writes 0 milliseconds. `compose` reports: "hasty: did not wait for next()".'
        ]
      },
      {
        title: 'find the right order',
        body: [
          { figure: 'order' },
          'Rupert had written: sign-in, then retry. Reads well. But outside means: runs **once**. So the key was fetched once and sent three times. After an hour it expired, the server said 401 three times, and the program threw everybody out.',
          'A question helps with every pair: "If the outer one repeats, should the inner one happen again?" Should a fresh key be fetched for each attempt? Yes, so sign-in inside. Should each attempt be a line of its own in the diary? If yes, diary inside, if no, outside.',
          'The cache stands in front of retry and sign-in, so that a hit costs nothing. This makes something else dangerous.',
          { callout: { kind: 'warn', paras: ['A cache that stands **outside** the sign-in does not know who is asking. With only the address as the key, Rupert gets what Eudora saw. So the person belongs in the key of the cache. There is a test of its own for this, and in an interview it is a good point to bring up yourself.'] } }
        ]
      },
      {
        title: 'calculate the order',
        body: [
          { figure: 'sort' },
          'A comment "Please leave retry in front of signIn!" lasts until the next person sorts the list by the alphabet. So the station itself says what it needs: `after: [\'retry\']`. `order` lines everybody up in such a way that all the wishes are fulfilled. Whoever has no wishes stays where they were registered.',
          'Three mistakes are reported on starting: a name is there twice, a name is missing, or there is a circle. With a circle the message shows the whole way, `a > b > c > a`. Without this, one searches for a long time.',
          'Avoid numbers such as `priority: 50`. Soon somebody writes 49, then 48.5, and nobody knows why any more. Vite has only two coarse groups for this, `pre` and `post`, and that is enough for astonishingly many plugins.'
        ]
      },
      {
        title: 'a bad plugin must not bring down the others',
        body: [
          { figure: 'life' },
          '`setup` gets a small `api` and not the entire host. What is not in there nobody can use, and you may change it later.',
          'If starting throws an error, the plugin is left out and reported **by name**. If it takes longer than a second, as well. Only if it is marked as `required` does everything stop, for example without a sign-in. Then the host closes those already started, backwards, since the later ones may need the earlier ones.',
          'One corner is easily overlooked, and I had missed it at first too: a plugin is given up after a second, but **finishes starting** after three. Now it has a timer and a connection, and nobody closes them. So the host waits for the latecomer in the background and closes it immediately.',
          'While running, each error carries `error.station`. `??=` makes sure that the innermost name stays. Otherwise every message would say "diary", since that is the outermost one.'
        ]
      },
      {
        title: 'switch off, measure, keep small',
        body: [
          '`off("map")` closes one plugin while everything goes on. This is your best tool on a bad evening: switch off, then look for the reason.',
          'Requests which are already on their way still use the old list, since `compose` was called with it. That is mostly what one wants. But the plugin is closed at that moment. If that is a problem, count the requests under way and close when the last one has come back.',
          { table: { title: 'Which design for whom?', head: ['Who writes plugins', 'Form', 'You also need'], rows: [
            ['Only your team', 'a list of functions, compose', 'a test for all together'],
            ['Other teams', 'names, after, api, setup and close', 'time limit, switching off, measuring by name'],
            ['Strangers, reviewed', 'the same, plus rights', 'versions of the api, a shop with checks'],
            ['Strangers, not reviewed', 'iframe or worker, messages', 'checking each message, limits for everything']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview: first the question about who writes the plugins, then `compose`, then the example with retry and sign-in. This example shows in one minute that you have understood what a chain is.',
      'If there is time left, talk about closing. Nearly everybody shows how plugins are added. Hardly anybody shows how they go away again.'
    ],
    staffIntro: 'A staff-level answer sees the interface as a contract with people one does not know: it stays small, it has versions, it is measured by name, and trust has levels.',
    staffPoints: [
      { title: 'The api is a promise for years', body: [
        'Forty plugins from other teams mean: each function in `api` is used, in ways you had not thought of. So offer little. Three functions that you understand are better than access to the entire store. Give it a version, `api.version`, and let plugins say which one they need. Before you take something away, first report its use for a quarter with the name of the plugin. Then you know whom to write to. And write down what is **not** promised, for example the order in which two plugins without wishes run. Somebody will otherwise rely on it.',
        { callout: { kind: 'staff', paras: ['Build your own features with the same interface. If the team itself needs a back door, something is missing for the others too. webpack writes about itself that it is built on the same plugin system as its plugins.'] } }
      ] },
      { title: 'Measure by name', body: [
        'When the page becomes slow, your team gets the complaint, not the plugin. Measure for each station its **own** time: the total minus the time it spent waiting for `next`. Without this subtraction the outermost one always looks like the slowest. Put time, errors and size for each plugin on one page that everybody can see. Mostly that is enough. Nobody likes being at the top of this list. And agree on a limit beforehand: whoever costs more than 50 milliseconds on starting is loaded later.'
      ] },
      { title: 'Levels of trust', body: [
        'A plugin in your page can do anything that you can: read the sign-in, change the page, listen to typing. An `api` object does not protect you from that, it is only a polite agreement. For reviewed plugins from your own company that is fine. For unknown ones you need a real wall: an iframe with `sandbox` on another domain, or a worker, and messages whose form you check. That is slower and more work, and some things are not possible at all then. So decide this on the first day. Moving 40 plugins behind a wall later is a year of work.'
      ] },
      { title: 'Give them something to test with', body: [
        'Most of the errors in plugins come from the author having to guess how the host behaves. So deliver a small false host: `testHost(plugin).run(trip)`, with the same `compose`, a clock that can be put forward, and checks. Is there an error if `next` is forgotten? Is everything closed after stopping? Can it be started twice? A plugin has to pass these tests before it is accepted. Your team then writes less in reviews, and the authors find out in a minute what would otherwise take a week.'
      ] }
    ],
    walks: [
      { label: 'compose.js: many become one', lang: 'js',
        code: `// Many stations become one function. Each one gets the shared \`trip\`
// and a \`next\` that runs everything after it.
export function compose(stations) {
  return (trip, last) => {
    const go = async i => {
      if (i === stations.length) return last(trip);
      const { name, run } = stations[i];
      let running = false;
      const next = async () => {
        if (running) throw new Error(\`\${name}: next() twice at the same time\`);
        running = true;
        try { return await go(i + 1); } finally { running = false; }
      };
      try {
        const answer = await run(trip, next);
        if (running) throw new Error(\`\${name}: did not wait for next()\`);
        return answer;
      } catch (error) {
        error.station ??= name;               // the innermost one, once
        throw error;
      }
    };
    return go(0);
  };
}`,
        notes: [
          'All the variables are inside the call. So the same chain can be used by many requests at once.',
          '`last(trip)` is the real request. It is passed in, so that the chain does not know anything about fetch.'
        ] },
      { label: 'parts.js: four stations', lang: 'js',
        code: `export const diary = write => ({
  name: 'diary',
  async run(trip, next) {
    const began = Date.now();
    try { return await next(); }
    finally { write(trip.url, trip.tries ?? 1, Date.now() - began); }
  },
});

export const cache = (store, who) => ({
  name: 'cache',
  async run(trip, next) {
    if (trip.method !== 'GET') return next();
    const key = who() + ' ' + trip.url;       // never only the address!
    if (store.has(key)) return store.get(key); // next is not called
    const answer = await next();
    store.set(key, answer);
    return answer;
  },
});

export const retry = (times = 3, pause = 100) => ({
  name: 'retry',
  async run(trip, next) {
    for (trip.tries = 1; ; trip.tries++) {
      try { return await next(); } catch (error) {
        const again = trip.method === 'GET' && (error.status === 401 || error.status >= 500);
        if (!again || trip.tries === times) throw error;
        await new Promise(r => setTimeout(r, pause * trip.tries));
      }
    }
  },
});

export const signIn = keys => ({
  name: 'signIn',
  after: ['retry'],                            // or else the old key is sent again
  async run(trip, next) {
    trip.headers.authorization = 'Bearer ' + (await keys.get());
    try { return await next(); } catch (error) {
      if (error.status === 401) keys.forget();
      throw error;
    }
  },
});`,
        notes: [
          '`signIn` does not repeat anything. It forgets the key and passes the error on. Repeating is the job of `retry`.',
          'Only GET is repeated. With POST, nobody knows whether the first one had not arrived after all.'
        ] },
      { label: 'order.js: from wishes to an order', lang: 'js',
        code: `// \`after: ['retry']\` means: I stand further inside than retry.
// Whoever has no wishes keeps the order in which they were registered.
export function order(stations) {
  const byName = new Map();
  for (const s of stations) {
    if (byName.has(s.name)) throw new Error(\`"\${s.name}" is there twice\`);
    byName.set(s.name, s);
  }
  const done = new Set(), out = [];
  const visit = (s, way) => {
    if (done.has(s)) return;
    if (way.includes(s.name)) {
      throw new Error('a circle: ' + [...way.slice(way.indexOf(s.name)), s.name].join(' > '));
    }
    for (const name of s.after ?? []) {
      if (!byName.has(name)) throw new Error(\`"\${s.name}" needs "\${name}", which is missing\`);
      visit(byName.get(name), [...way, s.name]);
    }
    done.add(s);
    out.push(s);
  };
  for (const s of stations) visit(s, []);
  return out;
}`,
        notes: [
          'Depth first: first everybody I need, then me. `way` is the path up to here and finds the circles.',
          'The registered order remains for all those without wishes. So one can predict the result.'
        ] },
      { label: 'host.js: start, watch, stop', lang: 'js',
        code: `import { compose } from './compose.js';
import { order } from './order.js';

// Starts the plugins, watches over them, and can switch each one off.
export function createHost(plugins, { api, limit = 1000, report }) {
  const active = [];
  const stop = async p => {
    try { await p.close?.(); } catch (e) { report(p.name, 'stopping', e); }
  };
  const inTime = (p, work) => {
    let t;
    const late = new Promise((_, no) => {
      t = setTimeout(() => {
        no(new Error(\`not ready after \${limit} ms\`));
        work.then(made => stop({ ...p, ...made }), () => {});   // comes too late: close
      }, limit);
    });
    return Promise.race([work, late]).finally(() => clearTimeout(t));
  };
  return {
    async start() {
      for (const p of order(plugins)) {
        try {
          const made = (await inTime(p, Promise.resolve().then(() => p.setup?.(api)))) ?? {};
          active.push({ ...p, ...made });
        } catch (error) {
          report(p.name, 'starting', error);
          if (p.required) { await this.stop(); throw error; }
        }
      }
      return active.map(p => p.name);
    },
    run: (trip, last) => compose(active.filter(p => p.run))(trip, last),
    async off(name) {
      const i = active.findIndex(p => p.name === name);
      if (i >= 0) await stop(active.splice(i, 1)[0]);
    },
    async stop() { while (active.length) await stop(active.pop()); },   // backwards
  };
}`,
        notes: [
          'The line "comes too late: close" was missing in the first version. A test for it is worthwhile.',
          '`active.pop()` closes backwards. If closing fails, it is reported and the next one has its turn.'
        ] }
    ],
    demos: [
      {
        title: 'Put the stations in order',
        intro: 'The key expired a minute ago. The server only accepts the new one. Which order lets Eudora see the wind?',
        markup: `<div class="demo-controls"><label>Order, from outside to inside <select class="or-o"><option value="sr">signIn, retry</option><option value="rs">retry, signIn</option><option value="s">only signIn</option></select></label><label><input type="checkbox" class="or-b"> the server is also busy once (503)</label></div>
          <div class="demo-stage"><p class="or-out"></p></div><p class="demo-readout or-read" aria-live="polite"></p>`,
        css: '.or-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s); let turn = 0;
          const compose = list => (t, last) => { const go = async i => i === list.length ? last(t) : list[i](t, () => go(i + 1)); return go(0); };
          async function show() { const mine = ++turn, log = []; let memory = 'old key', busy = $('.or-b').checked; const signIn = async (t, next) => { if (!memory) { memory = 'new key'; log.push('signIn   fetches a new key'); } t.key = memory; try { return await next(); } catch (e) { if (e.message === '401') { memory = null; log.push('signIn   forgets the key'); } throw e; } }; const retry = async (t, next) => { for (let i = 1; ; i++) { try { return await next(); } catch (e) { if (i === 3) throw e; log.push(`retry    attempt ${i + 1}`); } } }; const server = async t => { const a = t.key !== 'new key' ? '401' : busy ? (busy = false, '503') : '200'; log.push(`server   ${t.key}: ${a}`); if (a !== '200') throw new Error(a); return 'wind 7'; }; const list = { sr: [signIn, retry], rs: [retry, signIn], s: [signIn] }[$('.or-o').value]; let end; try { end = `Eudora sees: ${await compose(list)({}, server)}.`; } catch (e) { end = `Error ${e.message}. Eudora is thrown out.`; } if (mine !== turn) return; G.put($('.or-out'), log.join('\n')); G.put($('.or-read'), `${log.filter(l => l.startsWith('server')).length} requests. ${end}`); }
          for (const s of ['.or-o', '.or-b']) $(s).addEventListener('input', show); show();
        },
        read: 'In the first order "forgets the key" comes only after the third attempt. Too late. In the second one retry runs around signIn. Then switch on the 503: the same three attempts are just enough.'
      },
      {
        title: 'Let the order be calculated',
        intro: 'Write one station per line. After a colon come the ones after which it wants to stand.',
        markup: `<div class="demo-controls"><label>Stations <textarea class="so-t" rows="5">diary
cache
signIn: retry
retry</textarea></label></div>
          <p class="demo-readout so-read" aria-live="polite"></p>`,
        css: '.so-t{font:14px ui-monospace,monospace;width:min(100%,20rem)}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function order(list) { const by = new Map(); for (const s of list) { if (by.has(s.name)) throw new Error(`"${s.name}" is there twice`); by.set(s.name, s); } const done = new Set(), out = []; const visit = (s, way) => { if (done.has(s)) return; if (way.includes(s.name)) throw new Error('a circle: ' + [...way.slice(way.indexOf(s.name)), s.name].join(' > ')); for (const n of s.after) { if (!by.has(n)) throw new Error(`"${s.name}" needs "${n}", which is missing`); visit(by.get(n), [...way, s.name]); } done.add(s); out.push(s.name); }; for (const s of list) visit(s, []); return out; }
          function show() { const list = $('.so-t').value.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const [name, rest = ''] = l.split(':'); return { name: name.trim(), after: rest.split(',').map(x => x.trim()).filter(Boolean) }; }); try { const o = order(list); G.put($('.so-read'), o.length ? `From outside to inside: ${o.join(', ')}.` : 'No stations.'); } catch (e) { G.put($('.so-read'), `Does not start: ${e.message}.`); } }
          $('.so-t').addEventListener('input', show); show();
        },
        read: 'Write "retry: signIn" and make a circle. Then delete the line with retry. Both are found when starting and not on Friday evening.'
      }
    ],
    mistakes: [
      { wrong: 'Sign-in outside, retry inside.', right: 'What is to happen anew at each attempt stands further inside.' },
      { wrong: 'Forgetting `await` before `next()`.', right: 'Always `return await next()`. `compose` reports it.' },
      { wrong: 'A cache with only the address as the key.', right: 'Person and address. Otherwise one sees what belongs to another.' },
      { wrong: 'Order through numbers or a comment.', right: 'Wishes by name, and calculate.' },
      { wrong: 'Handing over the entire host to plugins.', right: 'A small `api`. What is in it stays for years.' },
      { wrong: 'Only thinking of adding.', right: '`close`, backwards, also for those that come too late.' },
      { wrong: 'Repeating everything that goes wrong.', right: 'Only reading, only 401 and 5xx, only a few times.' }
    ],
    say: [
      'First I ask who writes the plugins. For my own team a list of functions is enough, for other teams I need names, a small interface and time limits, for strangers a wall such as an iframe.',
      'The core is `compose`: each station gets the request and `next`, which runs everything after it. So it can act before and after, answer by itself like a cache, or repeat like a retry. I allow `next` again one after another but not at the same time, and I notice if somebody does not wait for it.',
      'The order is part of the behaviour. If the sign-in stands outside the retry, the same expired key is sent three times. So each station names the ones after which it wants to stand, and I sort. Missing names and circles are reported on starting.',
      'The host starts plugins with a time limit, leaves out bad ones and names them, stops if a required one is missing, and closes in the reverse order. And I can switch off each one while everything is running.'
    ],
    follow: [
      ['How would you add a time limit for each request?', 'As a station of its own, with an `AbortController`: it puts `trip.signal` in, starts a clock, and cancels when it runs out. Where it stands decides what it means. **Outside** retry it is the limit for everything together, for example ten seconds until the user sees an answer. **Inside** it is the limit for each attempt. Often one wants both, and then they need two names. It is important that `send` really gives the signal to `fetch`. A race between a promise and a clock gives an answer earlier, but the request goes on in the background and uses up the connection.'],
      ['Two plugins want to change the same value. Who wins?', 'With a chain, the inner one on the way there and the outer one on the way back. That is hard to explain to anybody. So I avoid it: each plugin gets its own place, `trip.extra[name]`, and nobody writes in that of another. If they really have to change the same thing, such as the headers, I offer a function that **reports** a second change of the same field, with both names. With hooks one often lets them run one after another, and each gets the result of the one before. Vite calls such hooks sequential. That is at least predictable.'],
      ['How do you load plugins only when they are needed?', 'The description is small and always there: name, wishes, and when it is needed, for example "when a map opens". The code behind it comes with `import()`. The host calculates the order from the descriptions, so before anything is loaded. When the moment comes, it loads and starts, with the same time limit. For a chain that is delicate: a station that is still loading either has to hold up requests or be left out, and only the author knows which is right. So the plugin says so itself. For a sign-in: hold up. For the diary: leave out.'],
      ['How does this differ from Redux middleware?', 'The form with `next` is the same. Redux is made for immediate results: when `next` comes back, the state is new. My chain waits at each station, so there can be a server at the end. In Redux the order is a list in one file, with a team that knows it. Here several teams plug in, hence names, wishes, starting and closing. And in Redux `dispatch` can send something through from the front again. I have deliberately left that out here, since with requests one quickly builds a circle.'],
      ['How do you test that the order is right, and stays right?', 'With one test for all together, against a small server that behaves badly: it lets the key expire, answers 503 once, and writes down what it gets. The check is what **arrived**: the old key once, the new one once. This test would have found the fault at Greyfen, all the individual ones did not. In addition a test that the calculated order is precisely this list. If somebody adds a station, it fails, and the person has to think about it for a moment and change it deliberately. I find this kind of small stumbling block useful.']
    ],
    quiz: [
      ['What does next do?', 'It runs everything that comes after this station and returns the answer.'],
      ['Why does signIn have to stand inside retry?', 'So that it fetches a fresh key at each attempt. Outside, it runs only once.'],
      ['Which station does not call next, and when?', 'The cache, if it finds the answer.'],
      ['When is a second next() all right, when not?', 'After the first one has finished: yes. At the same time: no.'],
      ['How does the program notice a forgotten await?', 'The station is finished while its next is still running.'],
      ['Which three things does the sorting report?', 'A name twice, a name missing, a circle.'],
      ['In which order are plugins closed?', 'Backwards. The later ones may still need the earlier ones.']
    ],
    takeaways: [
      'First: who writes the plugins?',
      'Before, after, not at all, several times: everything through next.',
      'Outside happens once, inside at each attempt.',
      'Wishes by name, not numbers.',
      'Errors carry the name of the station.',
      'Left out and reported is better than everything down.',
      'Whoever is started has to be closed, latecomers too.',
      'Test all of them together, against a bad server.'
    ],
    related: ['redux-middleware', 'event-emitter', 'dependency-injection', 'frontend-api-client', 'solid-patterns'],
    staff: [
      'Keep the api small and give it a version. It stays for years.',
      'Measure the own time of each plugin, without the time in next.',
      'An api object is not a wall. Strangers go into an iframe or a worker.',
      'Give authors a false host for testing.'
    ],
    sources: [
      ['Koa: cascading middleware', 'https://koajs.com/'],
      ['Vite: Plugin API', 'https://vite.dev/guide/api-plugin'],
      ['webpack: Plugins', 'https://webpack.js.org/concepts/plugins/'],
      ['MDN: Promise.race()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race'],
      ['MDN: 401 Unauthorized', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/401'],
      ['MDN: 503 Service Unavailable', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503'],
      ['MDN: the iframe element and sandbox', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe']
    ],
    portal: {
      good: [
        '`compose`: each station is `run(trip, next)`; `next` runs everything after it. Before and after (diary), not at all (cache), again (retry), look at the error (sign-in). `next` again **one after another** yes, **at the same time** no; finished without waiting for `next` is an error. The order is behaviour: **outside runs once, inside at each attempt**, so sign-in stands inside retry.',
        'Order from wishes (`after: ["retry"]`), topologically sorted, circles and missing names reported on starting. Host: small `api`, time limit when starting, leave out bad ones by name, `required` stops everything, **close backwards** (latecomers too), switch off one at a time. Cache key = person + address. Strangers’ code goes into an iframe or worker.'
      ],
      code: { lang: 'js', tags: ['lld', 'middleware', 'plugin', 'compose', 'pipeline'], src: "export const compose = stations => (trip, last) => {\n  const go = async i => {\n    if (i === stations.length) return last(trip);\n    const { name, run } = stations[i];\n    let running = false;\n    const next = async () => {\n      if (running) throw new Error(name + ': next() twice at the same time');\n      running = true;\n      try { return await go(i + 1); } finally { running = false; }\n    };\n    try {\n      const answer = await run(trip, next);\n      if (running) throw new Error(name + ': did not wait for next()');\n      return answer;\n    } catch (e) { e.station ??= name; throw e; }\n  };\n  return go(0);\n};\n\nexport function order(list) {                 // after: ['retry'] = further inside\n  const by = new Map(list.map(s => [s.name, s])), done = new Set(), out = [];\n  const visit = (s, way) => {\n    if (done.has(s)) return;\n    if (way.includes(s.name)) throw new Error('circle: ' + [...way, s.name].join(' > '));\n    for (const n of s.after ?? []) {\n      if (!by.has(n)) throw new Error(s.name + ' needs ' + n);\n      visit(by.get(n), [...way, s.name]);\n    }\n    done.add(s); out.push(s);\n  };\n  list.forEach(s => visit(s, []));\n  return out;\n}" }
    }
  });
})();
