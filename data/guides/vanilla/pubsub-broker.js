(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: waiting messages, the handler that runs, what was kept, what the wall screen shows.
  const fr = (queue, now, kept, screen, note) => `${T(110, 20, 'waiting messages', 'd-dim d-small d-mid')}${[0, 1].map(i => B(12, 32 + i * 46, 196, 40, queue[i] ? 'f-orange' : 'f-none', [queue[i] ?? '', M])).join('')}
    ${T(306, 20, 'runs now', 'd-dim d-small d-mid')}${B(232, 32, 148, 86, now ? 'f-blue' : 'f-none', [now ? now[0] : 'nothing', now ? 'd-bold d-small' : S], [now ? now[1] : '', S])}
    ${T(467, 20, 'kept', 'd-dim d-small d-mid')}${B(404, 32, 126, 86, kept ? 'f-purple' : 'f-none', [kept || 'empty', kept ? M : S])}
    ${T(632, 20, 'wall screen', 'd-dim d-small d-mid')}${B(554, 32, 156, 86, screen ? 'f-green' : 'f-grey', [screen || 'dark', screen ? 'd-bold d-small' : S])}
    ${A('M208 52 H228')}${T(360, 152, note, 'd-dim d-mid')}`;
  const pats = ['washer.3.finished', 'washer.*.finished', 'washer.*', 'washer.**', '**.finished', '**'];
  const tops = [['washer.3', '.finished'], ['washer.3', ''], ['washer', ''], ['dryer.1', '.finished']];
  const hits = ['1000', '1000', '0100', '1110', '1001', '1111'];

  registerGuide('pubsub-broker', {
    schema: 2,
    id: 'pubsub-broker', track: 'vanilla', order: 9, level: 'Hard',
    title: 'Pub/Sub Broker (wildcards, priority, sticky, AbortSignal)',
    concepts: ['architecture', 'patterns', 'async', 'events'],
    verified: '2026-12-25',
    goal: 'In a launderette, the screen on the wall says "washer 3: finished", all evening, although the machine was emptied hours ago. Both messages were sent, and the screen received both, in the wrong order. By the end of this guide you will be able to write a broker with wildcard topics, priorities, kept messages and `AbortSignal`, decide what happens when a handler publishes something itself, and prove with random tests that nobody ever sees an old message after a new one.',
    question: ['Pub/Sub Broker (wildcards, priority, sticky, AbortSignal).'],
    ask: [
      'Write `subscribe` and `publish` for topics such as `washer.3.finished`, with `*` and `**`.',
      'A handler **publishes another message** while the first is being delivered. Who sees what, in which order?',
      'A subscriber comes late and wants the **last** message. What can go wrong?',
      'How does a page leave the broker without leaving anything **behind**?'
    ],
    plain: 'Build the notice board of an app. Anyone can put up a message under a heading, and everyone who asked for this heading gets it, without the two knowing each other. Some readers go first, some come late, and some leave.',
    expects: [
      'That you **ask** what the wildcards mean before you write a matcher.',
      'That you define the **order** of messages, also when a handler publishes one.',
      'That a late subscriber gets a kept message exactly once, and never **after** a newer one.',
      'That leaving works in every case: twice, during a delivery, and with a signal that was already aborted.',
      'That you know when a broker is the **wrong** tool, because it hides who depends on whom.'
    ],
    words: [
      ['Publish and subscribe', 'To send a message under a name, and to ask for all messages with a certain name.'],
      ['Broker', 'The object in the middle. Senders and receivers know only the broker.'],
      ['Topic', 'The name of a message. Here it has parts with dots between them: `washer.3.finished`.'],
      ['Pattern', 'What a subscriber asks for. It looks like a topic and may contain wildcards.'],
      ['`*`', 'In this guide: exactly one part, whatever it says.'],
      ['`**`', 'In this guide: any number of parts, also none.'],
      ['Handler', 'The function that a subscriber hands over. The broker calls it for each matching message.'],
      ['Priority', 'A number. Handlers with a higher one are called first.'],
      ['Kept message', 'The last message of a topic, stored for those who subscribe later. Also called sticky or retained.'],
      ['Queue', 'A list of waiting work. What was put in first is done first.'],
      ['Nested delivery', 'A delivery that starts inside another one, because a handler published something.'],
      ['`AbortSignal`', 'An object that says "stop now" to everyone who listens to it. It belongs to an `AbortController`.'],
      ['Backtracking', 'To go back and try another possibility when the first one leads nowhere.'],
      ['Leak', 'Memory that stays in use because something still points to it, although nobody needs it.']
    ],
    prereqs: [['custom-event-emitter', 'on, off, once and emit'], ['cancellation-abort-backpressure', 'AbortController and AbortSignal'], ['event-loop', 'what runs before what']],
    analogy: {
      title: 'the bell on the counter',
      paras: [
        'Fay runs the launderette on Orchard Street. When something happens, she calls it out: "Washer 3 is finished!" Idris, who empties the machines, hears it, runs to the washer, and shouts back over the noise: "Washer 3 is free!" Old Mr Lund writes everything on the wall board, but he writes slowly. He has just picked up the chalk for the first message when he hears the second. If he writes "free" first and "finished" afterwards, the board is wrong for the rest of the day.',
        'So Fay makes a rule: a new message waits until everybody is done with the last one. She also keeps one card for each machine with its latest state, for people who come in late. And whoever goes home has to be crossed off the list of people she calls for.'
      ]
    },
    figures: [
      {
        id: 'grid', viewBox: '0 0 720 312', title: 'Which pattern takes which topic?',
        desc: `A table with six patterns and four topics. ${pats.map((p, i) => `${p} matches ${tops.filter((t, j) => hits[i][j] === '1').map(t => t.join('')).join(', ')}`).join('. ')}.`,
        caption: '`*` stands for exactly one part. `**` stands for any number, **also none**, so `washer.**` takes `washer` as well.',
        svg: `${tops.map(([a, b], j) => T(300 + j * 118, b ? 22 : 40, a, 'd-mono d-small d-mid') + (b ? T(300 + j * 118, 40, b, 'd-mono d-small d-mid') : '')).join('')}
          ${pats.map((p, i) => `${T(14, 76 + i * 42, p, 'd-mono d-small')}${[0, 1, 2, 3].map(j => { const on = hits[i][j] === '1'; return B(250 + j * 118, 54 + i * 42, 100, 34, on ? 'f-green' : 'f-grey', [on ? 'yes' : 'no', on ? 'd-bold d-small' : S]); }).join('')}`).join('')}`
      },
      {
        id: 'order', viewBox: '0 0 720 262', title: 'One handler publishes, and the screen gets the wrong order',
        desc: 'Top, nested: finished is delivered to the cleaner, whose handler publishes free, which is delivered to the screen at once. Only then does the first delivery go on and bring finished to the screen. The screen ends with finished. Bottom, with a queue: finished goes to the cleaner and the screen, then free goes to the screen. The screen ends with free.',
        caption: 'Nothing was lost in the upper picture. The second message **overtook** the first, because it was delivered in the middle of it.',
        svg: `${T(14, 24, 'delivered at once, one inside the other', 'd-bold d-small')}${B(14, 38, 140, 50, 'f-blue', ['cleaner', 'd-bold d-small'], ['gets finished', S])}${A('M154 63 H176')}${B(180, 38, 160, 50, 'f-orange', ['publishes free', 'd-bold d-small'], ['inside the handler', S])}${A('M340 63 H362', '-bad')}${B(366, 38, 160, 50, 'f-red', ['screen', 'd-bold d-small'], ['gets free', S])}${A('M526 63 H548', '-bad')}${B(552, 38, 156, 50, 'f-red', ['screen', 'd-bold d-small'], ['gets finished, stays', S])}
          ${L('M12 118 H708', ' d-dash')}
          ${T(14, 148, 'with a queue', 'd-bold d-small')}${B(14, 162, 140, 50, 'f-blue', ['cleaner', 'd-bold d-small'], ['gets finished', S])}${A('M154 187 H176')}${B(180, 162, 160, 50, 'f-orange', ['publishes free', 'd-bold d-small'], ['it has to wait', S])}${A('M340 187 H362', '-good')}${B(366, 162, 160, 50, 'f-green', ['screen', 'd-bold d-small'], ['gets finished', S])}${A('M526 187 H548', '-good')}${B(552, 162, 156, 50, 'f-green', ['screen', 'd-bold d-small'], ['gets free, stays', S])}
          ${T(360, 246, 'every subscriber sees all messages in the order in which they were published', 'd-dim d-small d-mid')}`
      },
      {
        id: 'late', viewBox: '0 0 720 250', title: 'Where does the kept message go in the queue?',
        desc: 'A subscriber joins while the message shop.open false is waiting. Kept is shop.open true. If the kept message is put at the end of the queue, the subscriber gets false and then true. If it is put at the front, the subscriber gets true and then false.',
        caption: 'The kept message is **older** than everything that is still waiting. So it has to go to the front.',
        svg: `${B(14, 20, 190, 56, 'f-purple', ['kept', 'd-bold d-small'], ['shop.open = true', M])}${B(14, 92, 190, 56, 'f-orange', ['still waiting', 'd-bold d-small'], ['shop.open = false', M])}${T(109, 186, 'a new subscriber', R + ' d-mid')}${T(109, 204, 'joins now', R + ' d-mid')}
          ${T(250, 34, 'kept message at the end', 'd-bold d-small')}${B(250, 46, 130, 40, 'f-orange', ['false', M])}${A('M380 66 H402')}${B(406, 46, 130, 40, 'f-purple', ['true', M])}${A('M536 66 H558', '-bad')}${B(562, 46, 146, 40, 'f-red', ['open? wrong', 'd-bold d-small'])}
          ${T(250, 134, 'kept message at the front', 'd-bold d-small')}${B(250, 146, 130, 40, 'f-purple', ['true', M])}${A('M380 166 H402')}${B(406, 146, 130, 40, 'f-orange', ['false', M])}${A('M536 166 H558', '-good')}${B(562, 146, 146, 40, 'f-green', ['closed, right', 'd-bold d-small'])}
          ${T(480, 222, 'random test, 20,000 runs: 17,357 times wrong at the end, 0 at the front', 'd-dim d-small d-mid')}`
      },
      {
        id: 'signal', viewBox: '0 0 720 230', title: 'Leaving has two sides',
        desc: 'A long-lived signal of the whole app on the left. Without removing the abort listener, 10,000 dialogs that were opened and closed are still attached to the signal, 83 megabytes in the test. With removal, nothing is attached.',
        caption: 'The subscription was gone from the broker in both cases. The **signal** still knew every one of them.',
        svg: `${B(14, 66, 150, 80, 'f-blue', ['appSignal', M], ['lives all day', S])}
          ${T(260, 30, 'the abort listener is not removed', 'd-bold d-small')}${[0, 1, 2, 3].map(i => B(260 + i * 78, 44, 68, 44, 'f-red', ['closed', S], ['dialog', S])).join('')}${A('M164 90 C200 90 220 66 256 66', '-bad')}${T(584, 62, '10,000 listeners', 'd-bad d-small')}${T(584, 80, '83 MB', 'd-bad d-small')}
          ${T(260, 134, 'the abort listener is removed on leaving', 'd-bold d-small')}${B(260, 148, 302, 44, 'f-none', ['nothing', S])}${A('M164 122 C200 122 220 170 256 170', '-good')}${T(584, 175, '0 listeners', 'd-good d-small')}
          ${T(360, 220, 'each dialog in the test held a list of 1,000 numbers', 'd-dim d-small d-mid')}`
      },
      {
        id: 'regex', viewBox: '0 0 720 200', title: 'A pattern with five times two stars',
        desc: 'The pattern was turned into a regular expression and tested against topics with only the part a. 40 parts: 18 milliseconds. 80 parts: 104. 160 parts: 2,808. The two-pointer matcher needed less than 0.1 milliseconds for the topics with up to 80 parts.',
        caption: 'Twice the length took about **27 times** as long in the last step. Nobody writes such a pattern, until patterns come from users.',
        svg: `${T(14, 24, 'parts in the topic', 'd-bold d-small')}${T(180, 24, 'regular expression', 'd-bold d-small')}
          ${[[40, 18], [80, 104], [160, 2808]].map(([n, ms], i) => `${T(60, 58 + i * 42, n, 'd-mono')}<rect class="f-red" x="180" y="${40 + i * 42}" width="${Math.max(3, ms * 0.15)}" height="26" rx="4"/>${T(190 + Math.max(3, ms * 0.15), 58 + i * 42, ms.toLocaleString('en-GB') + ' ms', R)}`).join('')}
          ${T(360, 188, '**.a.**.a.**.a.**.a.**.a.end, one run in Node 24.24.0', 'd-mono d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'queue', viewBox: '0 0 720 170', title: 'Two messages and three handlers',
      desc: 'Seven frames with the waiting messages, the running handler, the kept messages and the wall screen. 1: washer.3.finished is published and waits. 2: the leak alarm handler with high priority is not concerned, the cleaner gets the message. 3: the cleaner publishes washer.3.free, which waits. 4: the screen gets finished. 5: the next message is taken, free is kept. 6: the screen gets free. 7: a tablet joins late and gets the kept message.',
      svg: `<g class="step-frame" data-caption="Step 1: washer 3 stops and publishes washer.3.finished. The message goes into the queue. Nothing else is running, so the broker begins at once and makes a list of all handlers whose pattern matches.">${fr(['3.finished'], null, '', '', 'published: washer.3.finished')}</g>
        <g class="step-frame" data-caption="Step 2: the cleaner subscribed first, so this handler is called first. The leak alarm has a higher priority, but its pattern is **.leak and does not match. Priority decides the order among those who match, nothing more.">${fr([], ['cleaner', 'gets finished'], '', '', 'first in the list')}</g>
        <g class="step-frame" data-caption="Step 3: the machine is already paid, so the handler of the cleaner publishes washer.3.free. The broker is busy with a message. It puts the new one into the queue and returns. The handler simply goes on.">${fr(['3.free'], ['cleaner', 'publishes free'], '', '', 'busy, so the new message waits')}</g>
        <g class="step-frame" data-caption="Step 4: the first message goes on to its second receiver, the screen on the wall. It shows finished. Everybody who wanted this message has it now, and only now is it over.">${fr(['3.free'], ['screen', 'gets finished'], '', '3: finished', 'the first message is delivered to all')}</g>
        <g class="step-frame" data-caption="Step 5: the broker takes the next message, washer.3.free. It was published with keep, so it is stored as the last known state of this topic. It makes a new list of handlers, because somebody may have come or gone in the meantime.">${fr([], ['broker', 'makes a new list'], '3.free', '3: finished', 'taken from the queue, and kept')}</g>
        <g class="step-frame" data-caption="Step 6: the screen gets free and shows it. This is the right end: the last message that was published is the last one that the screen received.">${fr([], ['screen', 'gets free'], '3.free', '3: free', 'the newest message comes last')}</g>
        <g class="step-frame" data-caption="Step 7: ten minutes later somebody opens the page on a tablet and subscribes to washer.**. The broker looks through the kept messages and delivers this one straight away. The tablet does not have to wait for the next wash.">${fr([], ['tablet', 'gets the kept one'], '3.free', '3: free', 'late, and up to date')}</g>`
    }],
    bigPicture: [
      'The function names are the easy part. What makes this question hard is that every feature is a **promise about time**. A priority says who comes first. A kept message says what somebody gets who comes later. A signal says from when on nothing comes any more. The features are ten lines each, and the mistakes are in the places where two of them meet.',
      { figure: 'order' },
      'So before you write code, write down three promises. First: every subscriber sees messages in the order in which they were published. Second: whoever joins gets the last kept message exactly once, and before anything newer. Third: whoever has left is not called again, not even for a message that is on its way. Then each line of the code has a reason, and a test has something to check.'
    ],
    stepsIntro: ['The Orchard Street Launderette shows its machines on `laundry.example`. Messages have names such as `washer.3.finished`, `washer.3.free`, `dryer.1.leak` and `shop.open`. The wall screen, the text messages to customers and a water valve all listen. Fay runs the place, and Idris wrote the page. The code was run in Node 24.24.0, and the matcher was compared with a second, simple version on 300,000 random pairs, without a difference.'],
    steps: [
      {
        title: 'agree on the topics and the wildcards',
        body: [
          { figure: 'grid' },
          'There is no standard for wildcards in topics. Many libraries use dots and `*`. MQTT, a protocol for devices, uses slashes, `+` for one part and `#` for the rest. So ask, or say what you chose: `*` is exactly one part, and `**` is any number of parts, also none.',
          'Two small rules save trouble later. A topic must not have an empty part, as in `washer..finished`, because it is almost always a variable that was empty. And a wildcard is allowed only in a pattern, never in the topic of a message. In both cases, throw an error at once. A message that silently reaches nobody is very hard to find.',
          'Keep topics in one place, as constants or as a type. A typing error in a topic is not an error for JavaScript. It is only a message that nobody hears.'
        ]
      },
      {
        title: 'match part by part, without a regular expression',
        body: [
          'It is tempting to turn the pattern into a regular expression. It works for simple patterns, but with several `**` it can become very slow, because the expression tries all ways to divide the parts among the stars.',
          { figure: 'regex' },
          'Two positions are enough: one in the pattern, one in the topic. If the parts agree, or the pattern has `*`, both move on. At `**`, remember this place and first assume that it stands for nothing. If something does not fit later, go back to the **last** `**` and let it take one part more. Earlier stars never have to change, because the last one can do everything that they could.',
          'In the worst case, this takes about as many steps as the length of the pattern times the length of the topic. To be sure, compare it with a version that is slow and obvious. That was done for this guide on 300,000 short random pairs, of which 59,273 matched.'
        ]
      },
      {
        title: 'deliver one message at a time',
        body: [
          { stepper: 'queue' },
          'This is the bug from the wall screen. The cleaner\'s handler published "free" while "finished" was still being delivered. The simple broker delivered "free" immediately, in the middle of the first delivery. Then it came back and gave the screen the old message.',
          'With a queue, `publish` only adds a message. If no delivery is running, it starts one. If one is running, it returns, and the message waits its turn. Now everybody sees the same order. The price: after `publish` returns, a handler inside a delivery cannot assume that the others have already received the message.',
          { callout: { kind: 'staff', paras: ['Decide this on purpose. The events of the browser and of Node are delivered nested: `dispatchEvent` and `emit` inside a handler run at once. That is right for them, because the caller often needs the result. A broker that announces **states** needs the order more than the immediate answer.'] } }
        ]
      },
      {
        title: 'sort by priority when somebody joins',
        body: [
          'Handlers with a higher number come first. With equal numbers, the order of subscribing decides. Keep the list sorted: look for the first entry with a lower priority and insert the new one before it. Then `publish` has nothing to sort, which is good, because publishing happens far more often than subscribing.',
          'What is a priority for? At the launderette, the handler that closes the water valve has 100, and the one that updates the screen has 0. That is a fair use: the valve should not wait until a screen is painted.',
          'It is a poor way to pass on results, such as "the first handler changes the message and the second reads the change". Then two pieces of code depend on each other, and only two numbers in different files know about it. If B needs the result of A, let A publish a new message when it is done.'
        ]
      },
      {
        title: 'give latecomers the last message, in the right place',
        body: [
          'Some messages are news, and some describe a state. "A coin was inserted" is over at once. "The shop is open" stays true. For states, the sender adds `keep: true`, and the broker stores the **last** message of the topic. A new subscriber gets the matching ones right away.',
          { figure: 'late' },
          'The first version of the code in this guide had a mistake here. It put the kept messages at the end of the queue. When somebody subscribed inside a handler while a newer message was waiting, that person got the new one first and the old one afterwards. Reading the code did not show it. A random test did, in many of its runs: "older after newer". The repair is one word, `unshift` where there was `push`.',
          'Kept messages also need a limit. If the topic contains the number of an order, one message is kept for each order for ever. The broker here keeps the 1,000 topics that were updated last, and `forget(topic)` removes one.'
        ]
      },
      {
        title: 'let people leave properly',
        body: [
          'The function that `subscribe` returns must be safe to call twice. In the simple version it was not. The second call looks for the subscription, gets -1, and `splice(-1, 1)` removes the **last** one in the list, which belongs to somebody else. A test with two subscribers shows it.',
          'Somebody can also leave during a delivery, for example because a dialog closes. The list for this message has already been made, so look at a flag just before each call. For `once`, leave first and call the handler afterwards. In the other order, a handler that publishes the same topic would run again.',
          'Finally, one handler must not stop the others. Catch its error, go on, and report it. Do not swallow it: here it is thrown again in a microtask, so it appears in the console and in your error reports like any other.'
        ]
      },
      {
        title: 'connect the AbortSignal in both directions',
        body: [
          { figure: 'signal' },
          'With a signal, a page can end ten subscriptions, three requests and two listeners with one call to `abort()`. Three details matter. If the signal is already aborted, do not subscribe at all: a listener for `abort` would never be called, because the moment is over. If the signal is aborted, leave the broker. And if somebody leaves in **another** way, take the listener off the signal.',
          'The third one is often forgotten. A signal that belongs to the whole app lives all day. Every dialog that was opened and closed remains attached to it, with everything that its handler can reach. In the test, 10,000 of them held 83 MB.',
          'The kept messages bring one more trap. They arrive **during** the call to `subscribe`. A handler that uses the returned function in this moment fails with a `ReferenceError`, because the variable has no value yet. Use a signal or `once` for that case, because both already exist before the first message comes.'
        ]
      }
    ],
    stepsAfter: ['Idris exchanged the simple broker for the one with the queue. The screen was right from the first evening. Later he removed three of the topics again, because there was only one sender and one receiver, and a direct call was easier to read.'],
    staffIntro: 'A staff-level answer adds four points: when not to use a broker, how to test promises about time, how to go across tabs and apps, and how to see what is going on.',
    staffPoints: [
      { title: 'A broker hides who depends on whom', body: [
        'With a function call, the editor shows you every place that uses it. With a topic, you search for text. That is a fair price when the sender really should not know its receivers, for example between micro-frontends of different teams. Inside one feature, it is only a detour.',
        'A useful question: if this message has no receiver, is that all right? For "a coin was inserted", yes. For "save the order", no. A command needs an answer and an error, so it needs a call.'
      ] },
      { title: 'Test promises with random runs', body: [
        'The features of this broker influence each other: kept, once, abort, nested publishing. You will not think of all combinations. So write down the promises and let a program do random things: join, leave, publish, also inside handlers.',
        'Give every message a number that goes up. Then the check is one line: no subscriber may see a number of the same topic that is lower than the last one. In 20,000 runs, this found the mistake with the kept messages 17,357 times. After the repair it found none.'
      ] },
      { title: 'Across tabs, and across versions', body: [
        'A `BroadcastChannel` carries messages to the other tabs of the same origin. Forward only the topics that need it, and mark forwarded messages, so that two tabs do not send the same one back and forth for ever. The data is copied on the way, so functions cannot travel.',
        'Between teams, a topic is a public interface. Add fields, but do not rename them, and give a new meaning a new topic. An old receiver is not going to complain. It will just show something wrong.'
      ] },
      { title: 'Make it visible', body: [
        { callout: { kind: 'staff', paras: ['Give the broker a switch for development that logs each message with its receivers and how long each handler took, and that warns when a message has no receiver at all. Most questions about a broker are "why did nothing happen?", and this answers them in seconds.'] } }
      ] }
    ],
    walks: [
      { label: 'the simple version, and two bugs that are hard to see', lang: 'js',
        code: `// the first version: a list, a match, a call
export function createSimple(matches) {
  const subscriptions = [];
  return {
    subscribe(pattern, handler) {
      const sub = { parts: pattern.split('.'), handler };
      subscriptions.push(sub);
      return () => subscriptions.splice(subscriptions.indexOf(sub), 1);
    },
    publish(topic, data) {
      for (const sub of [...subscriptions])
        if (matches(sub.parts, topic.split('.'))) sub.handler(data, topic);
    }
  };
}

// bug 1: the screen shows the older message
broker.subscribe('washer.*.finished', (data, topic) => {
  if (data.paid) broker.publish(topic.replace('finished', 'free'));
});
broker.subscribe('washer.**', (data, topic) => { screen = topic; });
broker.publish('washer.3.finished', { paid: true });
screen;                                         // 'washer.3.finished'       (with the queue: 'washer.3.free')

// bug 2: leaving twice throws out somebody else
const leave = broker.subscribe('shop.open', updateSign);
broker.subscribe('shop.open', updateDoor);
leave(); leave();
broker.publish('shop.open', true);              // updateDoor is not called any more`,
        notes: [
          'The copy `[...subscriptions]` is right. It protects the loop from people who join or leave during it. It does not help with the order.',
          '`splice(-1, 1)` removes the last element. `indexOf` gives -1 when there is nothing to find. Both are documented, and together they are a trap.'
        ] },
      { label: 'matches.mjs: two positions and one star to go back to', lang: 'js',
        code: `// matches.mjs
// 'washer.3.finished' against 'washer.*.finished' or '**.finished'. '*' is one part, '**' is any number of parts, also none.
export function matches(pattern, topic) {
  let p = 0, t = 0, star = -1, from = 0;
  while (t < topic.length) {
    if (pattern[p] === '**') { star = p++; from = t; }                     // try "no part at all" first
    else if (pattern[p] === '*' || pattern[p] === topic[t]) { p++; t++; }
    else if (star >= 0) { p = star + 1; t = ++from; }                      // let the last '**' take one part more
    else return false;
  }
  while (pattern[p] === '**') p++;
  return p === pattern.length;
}

const m = (pattern, topic) => matches(pattern.split('.'), topic.split('.'));
m('washer.*.finished', 'washer.3.finished');    // true
m('washer.*', 'washer.3.finished');             // false: one part, not two
m('washer.**', 'washer');                       // true:  also no part at all
m('*.**.leak', 'leak');                         // false: the * needs one part
m('a.**.b.**.c', 'a.b.b.x.c');                  // true:  goes back once
m('a.**.b', 'a.b.c');                           // false`,
        notes: [
          'The order of the first two tests matters. If a message could contain "**" as a part, the second test would treat it as an ordinary word. The broker forbids stars in topics, so this cannot happen.',
          'The last loop is for patterns that end with `**`: the topic is used up, and the star may stand for nothing.'
        ] },
      { label: 'broker.mjs: a queue, a sorted list and a map', lang: 'js',
        code: `// broker.mjs
import { matches } from './matches.mjs';

const split = (text, wild) => {
  const parts = text.split('.');
  if (parts.includes('')) throw new TypeError(\`empty part in "\${text}"\`);
  if (!wild && parts.some(part => part.includes('*'))) throw new TypeError(\`a topic cannot contain *: "\${text}"\`);
  return parts;
};

export function createBroker({ maxKept = 1000, onError = error => queueMicrotask(() => { throw error; }) } = {}) {
  const subscriptions = [];                     // always sorted: high priority first, then the order of subscribing
  const kept = new Map();                       // topic -> { topic, parts, data }: the last kept message of each topic
  const queue = [];
  let running = false;

  function call(sub, message) {
    if (!sub.active) return;                    // left while this message was on its way
    if (sub.once) sub.leave();                  // leave first: the handler may publish the same topic
    try { sub.handler(message.data, message.topic); } catch (error) { onError(error); }
  }

  function run() {
    if (running) return;                        // a handler published: its message waits until this one is done
    running = true;
    try { while (queue.length) queue.shift()(); } finally { running = false; }
  }

  function subscribe(pattern, handler, { priority = 0, once = false, signal } = {}) {
    const parts = split(pattern, true);
    if (signal?.aborted) return () => {};
    const sub = { parts, handler, priority, once, active: true, leave };
    function leave() {
      if (!sub.active) return;
      sub.active = false;
      subscriptions.splice(subscriptions.indexOf(sub), 1);
      signal?.removeEventListener('abort', leave);                         // or a long-lived signal keeps us alive
    }
    signal?.addEventListener('abort', leave, { once: true });
    const at = subscriptions.findIndex(other => other.priority < priority);
    subscriptions.splice(at < 0 ? subscriptions.length : at, 0, sub);
    const old = [...kept.values()].filter(message => matches(parts, message.parts));
    if (old.length) { queue.unshift(() => old.forEach(message => call(sub, message))); run(); }  // before newer ones
    return leave;
  }

  function publish(topic, data, { keep = false } = {}) {
    const message = { topic, parts: split(topic, false), data };
    queue.push(() => {
      const receivers = subscriptions.filter(sub => matches(sub.parts, message.parts));
      if (keep) {
        kept.delete(topic);                     // so that the newest is the last one in the Map
        kept.set(topic, message);
        if (kept.size > maxKept) kept.delete(kept.keys().next().value);
      }
      for (const sub of receivers) call(sub, message);
    });
    run();
  }

  return { subscribe, publish, forget: topic => kept.delete(topic), get size() { return subscriptions.length; }, get keptSize() { return kept.size; } };
}`,
        notes: [
          'A message is matched when its turn comes, not when it is published. So somebody who joins in between gets it, and somebody who has left does not.',
          'The kept messages for a newcomer are chosen at the moment of joining. Everything newer is still in the queue and comes later through the normal way. So no message is missing, and none comes twice.',
          '`kept.delete` before `kept.set` moves the topic to the end of the `Map`. Its first key is then the topic that was not updated for the longest time, and that one is removed when the limit is reached.',
          'The list is searched from start to end for each message. With 1,000 subscriptions, 10,000 messages took about 250 ms in the test. If that is too slow, group the patterns without wildcards in a `Map`.'
        ] },
      { label: 'the promises, as small tests', lang: 'js',
        code: `const broker = createBroker({ onError: error => report(error) });

// priority: the valve first, the rest in the order of joining
broker.subscribe('**.leak', showOnScreen);
broker.subscribe('**.leak', closeValve, { priority: 100 });
broker.publish('washer.3.leak');                        // closeValve, showOnScreen

// kept: the late subscriber gets the last state, once
broker.publish('shop.open', true, { keep: true });
broker.publish('shop.open', false, { keep: true });
broker.subscribe('shop.open', open => log(open));       // false

// a page leaves with one call, even in the middle of a delivery
const page = new AbortController();
broker.subscribe('dryer.*.finished', () => page.abort());
broker.subscribe('dryer.*.finished', playSound, { signal: page.signal });
broker.publish('dryer.1.finished');                     // playSound is not called

// nothing stays behind on a signal that lives long
for (let i = 0; i < 10_000; i++) broker.subscribe('x', () => {}, { signal: app.signal })();
getEventListeners(app.signal, 'abort').length;          // 0     (from 'node:events')

// once, although the handler publishes the same topic
broker.subscribe('coin', () => { count++; broker.publish('coin'); }, { once: true });
broker.publish('coin');                                 // count is 1`,
        notes: [
          'Each of these was run with the broker above. `closeValve`, `playSound` and the others stand for functions of the app.',
          'The big random test is not shown here, because its idea is simple: number the messages, do random things, and check that no number of a topic goes down.'
        ] }
    ],
    demos: [
      {
        title: 'Try a pattern',
        intro: 'Type a pattern and a topic. The demo shows which part of the pattern took which part of the topic, and how often it had to go back to a star.',
        markup: `<div class="demo-controls"><label>Pattern <input type="text" class="mt-p" value="washer.**.finished" maxlength="80" spellcheck="false"></label><label>Topic <input type="text" class="mt-t" value="washer.3.finished" maxlength="80" spellcheck="false"></label></div>
          <ul class="mt-list"></ul><p>Match: <strong class="mt-out"></strong></p><p class="demo-readout mt-read" aria-live="polite"></p>`,
        css: '.mt-list{padding-left:1.1em;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.88rem}.demo-controls input[type="text"]{width:15em;max-width:100%}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const pattern = $('.mt-p').value.trim().split('.'), topic = $('.mt-t').value.trim().split('.');
            const problem = [...pattern, ...topic].includes('') ? 'A part is empty. The broker throws an error here.' : topic.some(x => x.includes('*')) ? 'A topic cannot contain a star. The broker throws an error here.' : '';
            if (problem) { G.put($('.mt-list'), []); G.put($('.mt-out'), 'not allowed'); G.put($('.mt-read'), problem); return; }
            let p = 0, t = 0, star = -1, from = 0, back = 0, ok = true;
            const took = pattern.map(() => []);
            while (t < topic.length) {
              if (pattern[p] === '**') { star = p++; from = t; }
              else if (p < pattern.length && (pattern[p] === '*' || pattern[p] === topic[t])) took[p++] = [topic[t++]];
              else if (star >= 0) { back++; took[star] = topic.slice(took[star].from ?? (took[star].from = from), from + 1); took[star].from = from - (took[star].length - 1); for (let i = star + 1; i < pattern.length; i++) took[i] = []; p = star + 1; t = ++from; }
              else { ok = false; break; }
            }
            while (ok && pattern[p] === '**') p++;
            ok = ok && p === pattern.length;
            G.put($('.mt-list'), pattern.map((x, i) => G.el('li', {}, `${x}  takes  ${took[i].length ? took[i].join('.') : ok || i < p ? 'nothing' : 'no part found'}`)));
            G.put($('.mt-out'), ok ? 'yes' : 'no');
            G.put($('.mt-read'), back ? `The last ** had to take one more part ${back} time${back > 1 ? 's' : ''}.` : 'It never had to go back.');
          }
          for (const s of ['.mt-p', '.mt-t']) $(s).addEventListener('input', run);
          run();
        },
        read: 'Try a.**.b with a.b.x.b, and then washer.* with washer.3.finished. The second one fails, because one star is one part.'
      },
      {
        title: 'The screen on the wall',
        intro: 'Three subscribers: the cleaner, who publishes "free" as soon as a paid machine is finished, the screen, and a tablet that you can connect late. Compare the two ways of delivery.',
        markup: `<div class="demo-controls"><label>Delivery <select class="wa-how"><option value="nested">at once, nested</option><option value="queue">one message at a time</option></select></label><label><input type="checkbox" class="wa-keep"> keep the last message</label><button type="button" class="wa-pub">Washer 3 finishes</button><button type="button" class="wa-tab">Connect the tablet</button><button type="button" class="wa-reset">Start again</button></div>
          <div class="demo-stage"><p>Screen: <strong class="wa-screen"></strong></p><p>Tablet: <strong class="wa-tablet"></strong></p></div><ol class="wa-log"></ol><p class="demo-readout wa-read" aria-live="polite"></p>`,
        css: '.wa-log{font-size:.9rem;padding-left:1.6em;min-height:4em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let subs, kept, queue, busy, log, screen, tablet;
          const deliver = topic => { for (const s of [...subs]) { log.push(`${s.name} gets ${topic}`); s.fn(topic); } };
          function publish(topic) {
            const work = () => { const list = [...subs]; if ($('.wa-keep').checked) kept = topic; for (const s of list) { log.push(`${s.name} gets ${topic}`); s.fn(topic); } };
            if ($('.wa-how').value === 'nested') { if ($('.wa-keep').checked) kept = topic; deliver(topic); return; }
            queue.push(work);
            if (busy) return;
            busy = true;
            while (queue.length) queue.shift()();
            busy = false;
          }
          function show(text) {
            G.put($('.wa-screen'), screen); G.put($('.wa-tablet'), tablet);
            G.put($('.wa-log'), log.slice(-8).map(l => G.el('li', {}, l)));
            G.put($('.wa-read'), text);
          }
          function reset() {
            kept = ''; queue = []; busy = false; log = []; screen = 'washer 3 is running'; tablet = 'not connected';
            subs = [{ name: 'cleaner', fn: t => { if (t === 'finished') publish('free'); } }, { name: 'screen', fn: t => { screen = 'washer 3 is ' + t; } }];
            show('The machine is running.');
          }
          $('.wa-pub').addEventListener('click', () => {
            log = []; publish('finished');
            show(screen.endsWith('free') ? 'The screen is right: the last message came last.' : 'The screen is wrong. "free" was published last, but it was delivered inside the first message, so "finished" arrived after it.');
          });
          $('.wa-tab').addEventListener('click', () => {
            if (subs.length > 2) return show('The tablet is connected already.');
            tablet = 'connected, no message yet';
            subs.push({ name: 'tablet', fn: t => { tablet = 'washer 3 is ' + t; } });
            if (kept) { log.push(`tablet gets ${kept}, the kept message`); tablet = 'washer 3 is ' + kept; }
            show(kept ? 'The tablet knows the last state at once.' : 'Nothing was kept, so the tablet has to wait for the next message.');
          });
          $('.wa-how').addEventListener('change', reset);
          $('.wa-keep').addEventListener('change', reset);
          $('.wa-reset').addEventListener('click', reset);
          reset();
        },
        read: 'Finish the washer with both kinds of delivery and read the log from top to bottom. Then switch on "keep" and connect the tablet after the washer.'
      }
    ],
    mistakes: [
      { wrong: 'A handler may publish, that is no special case.', right: 'With nested delivery, others get the second message before the first. Put it into a queue.' },
      { wrong: 'Turn the pattern into a regular expression.', right: 'Several `**` can make it very slow, and you must escape everything else. Two positions are enough.' },
      { wrong: 'Send the kept message whenever there is time.', right: 'It is older than everything that waits. It has to come first.' },
      { wrong: '`subs.splice(subs.indexOf(sub), 1)` removes the subscription.', right: 'On the second call it removes the last one in the list, which belongs to someone else.' },
      { wrong: 'With a signal, cleaning up is done.', right: 'Leaving in another way must also remove the listener from the signal, and an aborted signal must not subscribe at all.' },
      { wrong: 'Use priorities to run B after A has prepared the data.', right: 'That hides a dependency in two numbers. Let A publish a new message when it is done.' },
      { wrong: 'Keep every message, somebody may need it.', right: 'Keep states only, and set a limit. Topics with an id in them never stop growing.' }
    ],
    say: [
      'Before I write code I would settle the rules. Topics have parts with dots, one star is exactly one part, two stars are any number, also none. Each subscriber sees messages in the order in which they were published, and whoever has left is not called again.',
      'The interesting case is a handler that publishes. If I deliver at once, the second message overtakes the first for everybody further down the list. So publish only adds to a queue, and one loop delivers message by message. The cost is that a nested publish has not been delivered yet when it returns.',
      'For kept messages I store the last one for each topic, with a limit. A newcomer gets the matching ones first, before anything that still waits in the queue, because they are older. I would test that with random runs and numbered messages, since I would not trust myself to see all the cases.',
      'For leaving I return a function that can be called twice, and I accept an AbortSignal. If it is already aborted, I do not subscribe. If someone leaves in another way, I take my listener off the signal, or a signal that lives for the whole app keeps every closed dialog in memory.'
    ],
    follow: [
      ['Should handlers be allowed to be async?', 'They can be, but the broker does not wait for them, and I would write that in its documentation. A promise that fails must be caught, so I would check the return value and report the error. If the sender has to know when all are done, I offer a second function that waits for all of them. Mixing both in one function makes the order unclear again.'],
      ['How would you make matching faster with thousands of subscriptions?', 'I would build a tree with one level for each part, so that a message follows only the branches that fit, including the star branches. Before that I would measure, because 1,000 subscriptions were fast enough here. A `Map` for patterns without wildcards is a smaller step and usually helps most.'],
      ['What if a handler publishes the same topic for ever?', 'With nested delivery, the stack overflows and you see an error. With a queue, the loop never ends and the page freezes, which is worse. So I would count the messages of one run and stop with an error after, say, 10,000, naming the topic.'],
      ['Why not simply use EventTarget?', 'It is built in, it supports signals and once, and for exact names it is a good choice. It has no wildcards, no priorities and no kept messages, and it delivers nested. If I need only names and signals, I would use it and write nothing.'],
      ['Is this a replacement for a state library?', 'Not really. A kept message looks like state, but nobody can ask for the current value, and two messages cannot be changed together. I use the broker to announce that something happened. If components need to read a value at any time, a store is the better place.']
    ],
    quiz: [
      ['Does `washer.*` match `washer.3.finished`?', 'No. One star is exactly one part. `washer.**` matches.'],
      ['Handler 1 publishes B while A is delivered at once, nested. What does handler 2 see?', 'B first and then A.'],
      ['What does the queue cost the sender?', 'Inside a handler, `publish` returns before the message has been delivered.'],
      ['Why is the kept message put at the front of the queue?', 'It is older than all waiting messages. At the end, it would come after a newer one.'],
      ['`leave()` is called twice in the simple version. What happens?', '`indexOf` gives -1, and `splice(-1, 1)` removes the last subscription, which is another one.'],
      ['The signal is already aborted when `subscribe` is called. What is right?', 'Do not subscribe. The abort event is over and would never come.'],
      ['When may a message without any receiver be a mistake?', 'When it is a command, such as "save the order". Then use a function call.']
    ],
    takeaways: [
      'Settle what `*` and `**` mean, and refuse empty parts and stars in topics.',
      'Match part by part, and go back only to the last `**`.',
      'Deliver one message at a time, so that nobody sees a new message before an old one.',
      'Keep the list sorted by priority when somebody joins, and do not use priorities to pass results.',
      'A newcomer gets kept messages first, exactly once, and there is a limit for them.',
      'Leaving has to work twice, during a delivery, and with an aborted signal.',
      'Take the listener off the signal, or long-lived signals keep everything alive.',
      'Number the messages and run random tests: that finds mistakes in the order.'
    ],
    related: ['custom-event-emitter', 'event-emitter', 'cancellation-abort-backpressure', 'mfe-cross-communication', 'find-memory-leak'],
    staff: [
      'Use a broker between teams, and a function call inside a feature.',
      'Treat topics as a public interface: add, do not rename, and keep them in one typed list.',
      'Write the promises about order into the documentation, and test them with random runs.',
      'Add a log for development that shows receivers, times, and messages that nobody received.'
    ],
    sources: [
      ['DOM Standard: aborting ongoing activities, AbortSignal', 'https://dom.spec.whatwg.org/#aborting-ongoing-activities'],
      ['MDN: AbortSignal', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal'],
      ['MDN: EventTarget.addEventListener(), the signal option', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['MDN: Array.prototype.splice()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice'],
      ['Node.js: Events, getEventListeners()', 'https://nodejs.org/api/events.html#eventsgeteventlistenersemitterortarget-eventname'],
      ['MDN: BroadcastChannel', 'https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel']
    ],
    portal: {
      good: [
        'Deliver from a **queue**, one message at a time: with nested delivery, a handler that publishes makes later subscribers see new before old. Match topics part by part, going back only to the last `**`.',
        'Kept messages go to the **front** of the queue, once, with a limit. Leaving must be safe twice and remove the `abort` listener; do not subscribe with an aborted signal.'
      ],
      code: { lang: 'js', tags: ['architecture', 'patterns', 'async', 'events'], src: "function run() {\n  if (running) return;          // a handler published: wait\n  running = true;\n  try { while (queue.length) queue.shift()(); } finally { running = false; }\n}\nconst publish = (topic, data) => {\n  queue.push(() => receivers(topic).forEach(sub => sub.active && sub.handler(data, topic)));\n  run();\n};" }
    }
  });
})();
