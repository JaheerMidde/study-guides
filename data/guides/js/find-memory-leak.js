(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame. on: which of the four owners still hold the view, data: does answers hold its entry.
  const owners = ['the page itself', 'window: resize listener', 'timer, every 10 s', 'the array shown'];
  const fr = (on, data, state, kind, kb, note, k = 'd-dim') => `${owners.map((o, i) => { const y = 14 + i * 46, y2 = 58 + i * 24; return `${B(12, y, 214, 34, on[i] ? (i ? 'f-red' : 'f-blue') : 'f-grey', [o, on[i] ? 'd-text' : 'd-faint'])}${on[i] ? A(`M226 ${y + 17} L322 ${y2}`, i ? '-bad' : '') : ''}`; }).join('')}
    ${B(330, 44, 160, 100, kind, ['view of one tank', 'd-bold'], ['174 nodes', S], [state, S])}
    ${B(12, 206, 214, 34, data ? 'f-red' : 'f-grey', ['the map answers', data ? 'd-text' : 'd-faint'])}${data ? A('M226 223 H322', '-bad') : ''}${B(330, 206, 160, 34, data ? 'f-orange' : 'f-none d-dash', [data ? 'JSON of this visit' : 'nothing extra', S])}
    ${T(608, 74, 'stays per change', 'd-dim d-mid')}${T(608, 108, kb, 'd-title d-mid')}${T(360, 270, note, k + ' d-mid')}`;
  const px = n => 70 + n / 1440 * 590, py = mb => 226 - mb * 3.8;
  const curve = [[12, 1.3], [240, 9], [480, 16.9], [720, 24.7], [960, 32.5], [1200, 40.3], [1440, 48.1]].map(([n, m], i) => `${i ? 'L' : 'M'}${px(n).toFixed(0)} ${py(m).toFixed(0)}`).join(' ');

  registerGuide('find-memory-leak', {
    schema: 2,
    id: 'find-memory-leak', track: 'js', order: 19, level: 'Medium',
    title: 'Find and fix a memory leak: listeners, detached DOM nodes and caches',
    concepts: ['performance', 'memory', 'devtools', 'debugging'],
    verified: '2026-12-25',
    goal: 'The visitor screen of a small aquarium shows one tank after the other, all day long. In the morning it is quick. By the afternoon the next tank comes seconds late, and in the evening some do not come at all. Switching it off and on helps until the next day. By the end of this guide you will be able to say what keeps an object in memory, prove a leak with numbers, find all owners in a heap snapshot, cut them, and leave a test behind that fails when the leak returns.',
    question: ['Find and fix a memory leak: listeners, detached DOM nodes and caches.'],
    ask: [
      'What are the **usual causes** of memory leaks in frontend apps?',
      'How do you **prove** a leak in Chrome DevTools, and how do you find the line that causes it?',
      'What is a **detached DOM node**, and why does it stay in memory?',
      'When do `WeakMap`, `WeakRef` or a cache **with a limit** help, and when do they not?'
    ],
    plain: 'A page that runs all day gets slower and slower, because it keeps things that it no longer needs. How do you find out what it keeps, and who does not let go?',
    expects: [
      'That you know that JavaScript frees what is **unreachable**, and not what is unused.',
      'That you separate a **growing** heap from one that is large but steady.',
      'That you work with a **repeatable action** and compare memory after a collection.',
      'That you follow the **retainers**, and expect more than one owner.',
      'That you finish with a **test** that has numbers in it.'
    ],
    words: [
      ['Memory leak', 'Memory that the program no longer needs, but that it can still reach, so nothing frees it.'],
      ['Heap', 'The memory for objects. V8 has one for JavaScript, and the page has another one for DOM nodes.'],
      ['Garbage collection', 'The automatic clearing of everything that cannot be reached any more.'],
      ['Root', 'A place where the search begins, for example `window` or a running timer.'],
      ['Reference', 'A connection to an object: a property, a variable, an entry in a list.'],
      ['Retainer', 'An object that holds a reference to the one you are looking at.'],
      ['Detached node', 'A DOM node that is no longer in the page, but that something still holds.'],
      ['Heap snapshot', 'A list of all reachable objects at one moment, with their sizes and their owners.'],
      ['Shallow size', 'The memory of the object alone.'],
      ['Retained size', 'The memory that would be freed if this one object disappeared.'],
      ['Closure', 'A function together with the variables around it that it uses.'],
      ['Observer', 'An object such as `ResizeObserver` that calls your function when something happens to an element.'],
      ['Weak reference', 'A reference that does not keep its target alive.'],
      ['`AbortController`', 'An object with a method `abort()`. Everything that received its `signal` stops.']
    ],
    prereqs: [['closures', 'why a function keeps the variables around it'], ['js-dom-events', 'what a listener on `window` or on an element is'], ['devtools', 'how to open the panels of the browser']],
    analogy: {
      title: 'the lending book of the aquarium',
      paras: [
        'The aquarium lends rubber boots to school classes. In the evening a helper throws away every pair that nobody has asked for. The helper cannot know which boots are still **wanted**. So the rule is: keep each pair that is written down in any lending book. What stands in no book goes.',
        'One class has left at noon. The front desk has crossed out its line. But the workshop keeps a book too, and so does the kitchen, and nobody told them. The boots stay, and tomorrow there is another pair. Crossing out the line in **one** of the two books changes nothing. The boots go on the evening on which the **last** line is crossed out. Finding a leak means finding all the books.'
      ]
    },
    figures: [
      {
        id: 'grow', viewBox: '0 0 720 262', title: 'Memory after a collection, over one day of tank changes',
        desc: 'A chart with the number of tank changes from 0 to 1,440 on the horizontal axis and megabytes from 0 to 50 on the vertical axis. The red line of the leaking screen climbs in a straight line from 1.3 to 48.1 megabytes. A second line, for a screen that loads a large guidebook once, stays at about 16 megabytes. The green line of the repaired screen stays at 1.3 megabytes.',
        caption: 'A leak is a **slope**, not a height. The middle line is ten times higher than the green one, and it is healthy.',
        svg: `${[0, 10, 20, 30, 40, 50].map(m => `${L(`M70 ${py(m)} H660`, m ? ' d-dash' : '')}${T(60, py(m) + 5, m, 'd-dim d-end d-small')}`).join('')}${T(14, 20, 'MB', 'd-dim d-small')}
          ${[['10:00', 0], ['12:00', 360], ['14:00', 720], ['16:00', 1080], ['18:00', 1440]].map(([h, n]) => `${T(px(n), 244, n.toLocaleString('en'), 'd-text d-mid d-small')}${T(px(n), 258, h, 'd-faint d-mid d-small')}`).join('')}
          ${A(curve, '-bad')}${A(`M${px(12)} ${py(15.8)} H${px(1440)}`)}${A(`M${px(12)} ${py(1.3)} H${px(1440)}`, '-good')}
          ${T(420, 60, 'leaking: 48.1 MB', 'd-bad d-end')}${T(640, 182, 'large but steady: about 16 MB', 'd-dim d-end')}${T(640, 214, 'repaired: 1.3 MB', 'd-good d-end')}`
      },
      {
        id: 'wait', viewBox: '0 0 720 262', title: 'What the visitors notice: the wait for the next tank',
        desc: 'Five rows for five times of day. At 10:00 one tank has been shown, its timer asks 0.1 times a second, and the next tank comes after 0.05 seconds. At 12:00, 360 tanks, 36 requests a second, 0.05 seconds. At 14:00, 720 tanks, 72 requests, 2.0 seconds. At 16:00, 1,080 tanks, 108 requests, 7.3 seconds. At 18:00, 1,440 tanks, 144 requests, 8.9 seconds. The bars are drawn to scale.',
        caption: 'Until noon nobody notices anything. Then the forgotten timers fill the line to the server, and the **next tank stands in the queue**.',
        svg: `${T(12, 22, 'time', S)}${T(90, 22, 'tanks shown', S)}${T(196, 22, 'requests wanted per second', S)}${T(396, 22, 'wait for the next tank (median)', S)}
          ${[['10:00', '1', '0.1', 0.05], ['12:00', '360', '36', 0.05], ['14:00', '720', '72', 2], ['16:00', '1,080', '108', 7.3], ['18:00', '1,440', '144', 8.9]].map(([h, n, r, w], i) => { const y = 36 + i * 44; return `${T(12, y + 21, h, 'd-bold')}${T(150, y + 21, n, 'd-text d-end')}${T(280, y + 21, r, 'd-text d-end')}<rect class="${w > 1 ? 'f-red' : 'f-green'}" x="396" y="${y}" width="${Math.max(3, w * 28)}" height="32" rx="4"/>${T(396 + Math.max(3, w * 28) + 8, y + 21, w.toFixed(w < 1 ? 2 : 1) + ' s', w > 1 ? 'd-bad' : 'd-good')}`; }).join('')}`
      },
      {
        id: 'owners', viewBox: '0 0 720 250', title: 'Three ways from a root to one old tank',
        desc: 'Three chains lead to the same view, which is no longer in the page. First: window, its resize listener, the scope of showTank, the view. Second: a running timer, its function, the same scope, the view. Third: the module, the array shown, the view. The scope also holds the clock, a child of the view, and a child leads back to its parent.',
        caption: 'Each chain alone is enough. The view is freed when the **last** of them is cut.',
        svg: `${B(12, 20, 120, 44, 'f-blue', ['window', M])}${B(12, 96, 120, 44, 'f-blue', ['running timer'])}${B(12, 184, 120, 44, 'f-blue', ['the module'])}
          ${B(176, 20, 130, 44, 'f-orange', ['resize listener'])}${B(176, 96, 130, 44, 'f-orange', ['timer function'])}${B(176, 184, 130, 44, 'f-orange', ['shown [ ]', M])}
          ${A('M132 42 H168', '-bad')}${A('M132 118 H168', '-bad')}${A('M132 206 H168', '-bad')}
          ${B(350, 46, 140, 68, 'f-yellow', ['scope of showTank'], ['view, clock, id', 'd-mono d-small'])}${A('M306 42 L342 64', '-bad')}${A('M306 118 L342 96', '-bad')}
          ${B(548, 70, 160, 60, 'f-red', ['old view', 'd-bold'], ['detached, 174 nodes', S])}${A('M490 74 L540 90', '-bad')}${A('M306 206 H590 V138', '-bad')}
          ${B(632, 184, 76, 40, 'f-grey', ['clock', M])}${A('M670 184 V138')}${T(678, 162, 'parent', 'd-dim d-small')}`
      },
      {
        id: 'sizes', viewBox: '0 0 720 236', title: 'Why the retained size of the view can be tiny',
        desc: 'Left: only the array shown holds the view. If the view disappeared, all 174 nodes would go with it, so its retained size is 27,016 bytes. Right: the scope of a listener holds the view and also the clock inside it. If the view disappeared, the clock would still lead to all the other nodes. So the retained size of the view is only 416 bytes, and the scope has the 25,680 bytes.',
        caption: 'Retained size counts only what **this object alone** keeps alive. With two ways in, the size moves up to the owner that both ways share.',
        svg: `${T(170, 22, 'one way in', 'd-title d-mid')}${T(540, 22, 'two ways in', 'd-title d-mid')}${L('M356 10 V226')}
          ${B(20, 40, 130, 44, 'f-orange', ['shown [ ]', M])}${A('M85 84 V104', '-bad')}${B(20, 112, 130, 52, 'f-red', ['view'], ['104 bytes', S])}${A('M150 138 H182')}${B(190, 112, 146, 52, 'f-grey', ['173 other nodes', 'd-small'])}${T(20, 196, 'retained size of the view', 'd-dim')}${T(20, 218, '27,016 bytes', 'd-bad d-bold')}
          ${B(470, 40, 140, 44, 'f-orange', ['scope'], )}${A('M500 84 L450 106', '-bad')}${A('M580 84 L622 106', '-bad')}${B(380, 112, 130, 52, 'f-red', ['view'], ['104 bytes', S])}${B(562, 112, 146, 52, 'f-grey', ['clock and the', 'd-small'], ['other nodes', 'd-small'])}${A('M510 132 H554')}${A('M562 150 H518')}${T(380, 196, 'retained size of the view', 'd-dim')}${T(380, 218, '416 bytes', 'd-good d-bold')}${T(470, 218, '(scope: 25,680 bytes)', 'd-bad')}`
      },
      {
        id: 'weak', viewBox: '0 0 720 226', title: 'Three containers for something extra',
        desc: 'First: a Map with an element as key. The map holds the element, so the old view stays. Second: a WeakMap with an element as key. The reference is weak, and when the view goes, the entry goes as well. Third: a Map with a text as key and a WeakRef as value. The data may go at any collection, but the key and the empty WeakRef stay, about 75 bytes each.',
        caption: 'Weak containers answer the question "how long does this **object** live?". They do not answer "how **many** entries may there be?".',
        svg: `${[['Map', 'element', 'f-red', 'holds the element', 'd-bad', 'old views stay'], ['WeakMap', 'element', 'f-green', 'entry goes with the key', 'd-good', 'nothing stays'], ['Map + WeakRef', 'address', 'f-yellow', 'data may vanish any time', 'd-warn', '75 bytes stay per entry']].map(([n, key, c, a, k, b], i) => { const x = 12 + i * 238; return `${T(x + 110, 24, n, 'd-title d-mid')}${B(x, 40, 220, 100, 'f-grey')}${B(x + 12, 66, 92, 48, 'f-blue', ['key', S], [key])}${B(x + 116, 66, 92, 48, i === 2 ? 'f-none d-dash' : 'f-orange', ['value', S], [i === 2 ? 'data?' : 'numbers'])}<rect class="${c}" x="${x}" y="152" width="220" height="62" rx="8"/>${T(x + 110, 178, a, 'd-text d-mid')}${T(x + 110, 200, b, k + ' d-mid')}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'cuts', viewBox: '0 0 720 284', title: 'One view, four owners, and what each repair changes',
      desc: 'Seven frames. On the left four owners of a view: the page itself, a resize listener on window, a timer, and the array shown. Below them the map answers, which holds the JSON of each visit. In the middle the view, on the right the memory that stays for each tank change. The page lets go, the three others do not: 33 kilobytes. Repairing the listener changes nothing, repairing the timer changes nothing, repairing the array frees the view, and 6 kilobytes of JSON remain. A limit for the map brings it to 0.',
      svg: `<g class="step-frame" data-caption="Step 1: the tank is on the screen. The page holds the view, and that is right. Three other owners hold it too, and nobody has noticed them yet.">${fr([1, 1, 1, 1], 1, 'on the screen', 'f-green', 'nothing yet', 'the first tank of the day')}</g>
        <g class="step-frame" data-caption="Step 2: after 20 seconds the next tank comes. replaceChildren takes the old view out of the page, so this owner lets go. The three others still hold it. From now on the view is detached.">${fr([0, 1, 1, 1], 1, 'detached', 'f-red', '33 KB', 'out of the page, but not out of memory', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3: after 60 more changes the snapshot shows 60 more detached views. Every retainers list names the same owners: a scope that belongs to two functions, and an array.">${fr([0, 1, 1, 1], 1, 'detached, 60 times', 'f-red', '33 KB', '60 changes, 60 views: this number is no accident', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: the listener now gets a signal and is removed. The number of listeners stays at 2. But the memory grows exactly as before, because two owners are left.">${fr([0, 0, 1, 1], 1, 'detached', 'f-red', '33 KB', 'the repair is right, and the memory does not show it', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the timer is cleared. The requests to the server stop, so the screen is quick again. The memory still grows by 33 KB, because the array holds each view.">${fr([0, 0, 0, 1], 1, 'detached', 'f-red', '33 KB', 'no more waiting, but still a leak', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the array now stores the number of the tank instead of the element. This was the last owner. All old views are freed at the next collection. 6 KB stay: the answers of the server.">${fr([0, 0, 0, 0], 1, 'freed', 'f-none d-dash', '6 KB', 'the last line in the last book is crossed out', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the map gets one entry for each tank instead of one for each visit, and a limit. Now nothing is left over from a change. After 1,440 changes the heap is as large as after 12.">${fr([0, 0, 0, 0], 0, 'freed', 'f-none d-dash', '0 KB', 'flat: 1,440 changes, no growth', 'd-good')}</g>`
    }],
    bigPicture: [
      'JavaScript has no command for freeing memory. The browser does it, and its rule is simple: everything that can still be **reached** stays. So a leak is always the same story: you are finished with something, but something else still points to it.',
      { figure: 'grow' },
      'The screen of this guide belongs to the invented Pebble Bay Aquarium. It is open from 10:00 to 18:00 and changes the tank every 20 seconds: 1,440 changes a day, with six tanks in turn. A view has 174 nodes: a title, the feeding time and 24 animals.'
    ],
    stepsIntro: ['The leaking page and the repaired one were both built, and 1,440 tank changes were run in headless Chrome 159, without the 20 seconds in between. All numbers come from such runs. In the waiting test the local server needed 50 ms for each answer.'],
    steps: [
      {
        title: 'ask what the leak costs, because it is often not the memory',
        body: [
          'At the end of the day the leaking screen uses 48 MB instead of 1.3 MB. No computer crashes because of that. And still the screen is useless by the evening. Why?',
          { figure: 'wait' },
          'Each view has a timer that asks the server every ten seconds for the feeding time. Nobody stops it when the tank changes. After 720 tanks, **one** screen wants 72 answers per second. Over HTTP/1.1 Chrome opens only six connections to a server. The forgotten timers fire almost together, so the request for the next tank waits behind hundreds of others. At 18:00 Chrome even refused some requests with `ERR_INSUFFICIENT_RESOURCES`.',
          'So a leak has three prices: **memory**, **work** that old objects go on doing, and **wrong behaviour**, when an old listener answers as well.'
        ]
      },
      {
        title: 'know what counts as reachable',
        body: [
          'The garbage collector starts at the roots: `window`, the functions that are running, and things the browser itself holds, such as active timers. It follows every reference and marks what it finds. The rest is freed, even if two objects in it point to each other.',
          'For this table, 100 elements were added and taken out again. After a collection the living ones were counted.',
          { table: { title: 'What keeps an element that has left the page? (Chrome 159)', head: ['What was done with each element', 'Still alive of 100'], rows: [
            ['A listener on the element itself', '0'],
            ['A listener on `window`, `document` or a `matchMedia` object that uses the element', '100'],
            ['The same with a `signal` that was aborted, or `once` after the event', '0'],
            ['`setInterval`, or an endless `requestAnimationFrame` loop', '100'],
            ['A variable that holds only **one child** of the element', '100'],
            ['An observer that watches the element itself', '0'],
            ['An observer that watches `body`, with a function that uses the element', '100'],
            ['`console.log(element)`', '100']], note: 'The rule: ask how long the thing lives **to which** you attach something. `window` lives as long as the page.' } },
          'A single child is enough to keep the whole old tree, because every node knows its parent and its neighbours. An observer of the element itself did not leak in Chrome. But the specification says that a `ResizeObserver` lives as long as it observes something, so call `unobserve` or `disconnect` anyway.'
        ]
      },
      {
        title: 'find an action that you can repeat, and count',
        body: [
          'Nobody waits eight hours for a bug. Look for the smallest action that ends where it began, and repeat it with a script. Here it is one tank change.',
          'The **Performance monitor** (Command menu, then "Show Performance monitor") draws `JS heap size`, `DOM nodes` and `JS event listeners`. The browser collects when it wants to, so press "Collect garbage" (the mop in the Performance panel) before you compare.',
          'After 1,440 changes the counts were 250,571 nodes and 1,440 listeners. In the repaired page they were 209 and 2. The **heap** line shows only 10 of the 48 MB, because the DOM nodes live in another heap, next to the one of V8. So always watch the nodes as well.',
          { callout: { kind: 'warn', paras: ['A high number is not a leak. In another run the repaired page loaded a guidebook with 300,000 entries at the start. It used 15.7 MB after 12 changes and 15.8 MB after 1,440. If that is too much for a device, the repair is to load less.'] } }
        ]
      },
      {
        title: 'take three snapshots and let them subtract each other',
        body: [
          'Open the **Memory** panel and choose "Heap snapshot". Each snapshot starts with a garbage collection by itself.',
          { ordered: [
            'Change the tank 12 times to warm up. Take snapshot 1.',
            'Change it 60 times. Take snapshot 2.',
            'Again 60 times. Take snapshot 3, and choose the filter "Objects allocated between Snapshot 1 and Snapshot 2" in it.'] },
          'The three snapshots had 1.6, 3.7 and 5.8 MB. The filter shows what was created in the first round and is still there after the second. In the leaking page these were about 20,800 objects, among them exactly **60** `<section class="tank">` and 1,440 list rows, which is 60 times 24. When a count equals the number of your actions, you have found it. In the repaired page there was no element among them.',
          'The view "Comparison" sets two snapshots against each other (`# New`, `# Deleted`, `# Delta`). Typing "Detached" into the class filter lists the nodes that are out of the page, and the profile "Detached elements" shows only these.',
          'If you do not know which action is guilty, record with "Allocations on timeline". Bars that are still blue at the end are memory that is still alive, grey means freed. So you see **when** the lost memory was created.'
        ]
      },
      {
        title: 'read the retainers, and count the owners',
        body: [
          'Click on one of the 60 views. The section "Retainers" shows who holds it. Two entries came from our own code: `view` in a `system / Context`, and an element of the array `shown`. A `system / Context` is the scope of a function, so a closure uses the variable `view`.',
          { figure: 'owners' },
          'Open the entry of the scope, and you find **two** functions that share it: the resize listener and the function of the timer. Give such functions a name, and the list becomes readable. Because they share the scope, each one also keeps what only the other uses. The guide "Closures in loops, per-iteration bindings, and the leak a sibling closure causes" is about this case.',
          'Now the two sizes. The view alone is 104 bytes, its **shallow size**. Its **retained size** is what would be freed if it disappeared. With all three owners this was only 416 bytes.',
          { figure: 'sizes' },
          'So sorting by retained size leads you to the **owners**: the listener function had a shallow size of 28 bytes and retained about 26 KB. For the lost elements, the count is the better sign. A right click and "Ignore this retainer" shows whether anybody else is left.'
        ]
      },
      {
        title: 'cut every owner, and measure after each cut',
        body: [
          { stepper: 'cuts' },
          'Steps 4 and 5 are the place at which people give up. The repair was correct, and the memory still grew by 33 KB. This only proves that there is one more owner.',
          { table: { title: 'The usual causes and what ends them', head: ['Cause', 'The end that belongs to it'], rows: [
            ['Listener on something that lives longer', '`{ signal }` in `addEventListener`, then `abort()`; or `removeEventListener` with the same function'],
            ['Timer or animation loop', '`clearInterval`, `clearTimeout`, `cancelAnimationFrame`'],
            ['Observer', '`unobserve(element)` or `disconnect()`'],
            ['Array or variable with elements', 'Store an id, or remove the entry when the element goes'],
            ['Cache', 'A key that comes back, and a limit'],
            ['Subscription with a closure', 'Unsubscribe; use only the values that are needed']], note: 'If you cannot say when something ends, you have found the next leak.' } },
          'One `AbortController` for each view is the shortest form. Listeners and `fetch` take its `signal` directly. For timer and observer, one `abort` listener does the clearing.'
        ]
      },
      {
        title: 'choose weak or limited containers for the right reason',
        body: [
          'The cache was a different kind of leak. Its key contained the time, so no entry was ever found again.',
          { figure: 'weak' },
          'A **`WeakMap`** is right when the extra data belong to an object, for example the height of an element. When the element goes, the entry goes too. But the key must be an object or a symbol that is not registered with `Symbol.for`. For an address, Chrome 159 throws `Invalid value used as weak map key`.',
          'A **`WeakRef`** holds a target without keeping it alive. As a cache it is a poor choice: the browser may clear an entry long before you ask again, or never. And the map around it still grows. With 100,000 dead entries, about 75 bytes each were left. MDN advises to avoid it where possible.',
          'For texts as keys you want a **limit**: at most 20 answers, and the oldest goes first. More about this is in "memoize: cache keys, limits and when memoising backfires".'
        ]
      }
    ],
    stepsAfter: [
      'In React the usual places are effects without a cleanup. The guide "Hunt down a memory leak that crashes an 8-hour retail-store session" follows such a case with a till in a shop.'
    ],
    staffIntro: 'A staff-level answer adds four points: a test with a justified limit, a signal from real screens, the tools that hold objects themselves, and rules against the next leak.',
    staffPoints: [
      { title: 'Set the limit of the test between the noise and the leak', body: [
        'The test in the walkthrough changes the tank 200 times. The leaking page grew by 7,105 KB. The repaired page usually grew by less than 200 KB, but in about one of twelve runs by around 1,200 KB, although nothing leaked. A limit of 1,000 KB therefore failed at random.',
        { callout: { kind: 'staff', paras: ['So the limit is 3,000 KB, far above the noise and far below the leak. With it, 60 runs out of 60 passed. If the two numbers are too close, repeat the action more often: the leak grows with each repetition, the noise does not. The count of living views is even better, since it is exact: 213 instead of 1.'] } }
      ] },
      { title: 'Let the real screens report, and know the conditions', body: [
        '`performance.measureUserAgentSpecificMemory()` estimates the memory of the whole page, with DOM, frames and workers. It exists only in browsers based on Chromium. The page must be cross-origin isolated, with the headers `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy`; without them the function did not exist in Chrome 159. And the answer waits for a garbage collection: 13 seconds in one test.',
        { callout: { kind: 'version', paras: ['The older `performance.memory` gives only the JavaScript heap, is not a standard, and may count other pages that share the same heap. One value means little. What you want is memory **against** the number of tank changes, from many screens with the same browser.'] } },
        'Isolation is not free: embedded content from other sites has to agree to it. If that is impossible, report what you can count yourself, such as nodes and entries in the cache.'
      ] },
      { title: 'The console and the DevTools hold objects too', body: [
        'Many guides say that `console.log(element)` leaks only while DevTools are open. That was not so in Chrome 159. With no DevTools connected, 2,500 elements were logged and removed, and 1,000 stayed alive. Chrome keeps the last 1,000 messages together with their objects. A logged text such as `element.className` kept nothing.',
        { callout: { kind: 'warn', paras: ['So log ids and short texts, never elements. Before a snapshot, clear the console, and leave no breakpoint active.'] } }
      ] },
      { title: 'Make the end visible in review', body: [
        'A leak is hard to see in review because the mistake is a line that is **missing**. So agree on a pattern: whoever writes `addEventListener` on something that lives longer, `setInterval`, `observe` or `subscribe` has to show the matching end in the same function.',
        'In React, `StrictMode` helps in development. It runs each effect, its cleanup, and the effect again when a component appears. Without a cleanup, a listener then exists twice, and you notice. It says nothing about a growing map or an array of elements.'
      ] }
    ],
    walks: [
      { label: 'screen.js: before, nothing ever ends', lang: 'js',
        code: `// screen.js: before, every tank that was ever shown stays in memory
import { stage, render, feedingText, fitTitle, fitList } from './render.js';

const answers = new Map();
const shown = [];

const fresh = path => \`/api/tanks/\${path}?t=\${Date.now()}\`;

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`HTTP \${res.status} for \${url}\`);
  return res.json();
}

async function loadTank(id) {
  const url = fresh(id);
  if (!answers.has(url)) answers.set(url, await getJson(url));
  return answers.get(url);
}

const sizes = new ResizeObserver(entries => {
  for (const entry of entries) fitList(entry.target);
});

export async function showTank(id) {
  const tank = await loadTank(id);
  const view = render(tank);
  const clock = view.querySelector('.clock');

  window.addEventListener('resize', () => fitTitle(view));
  setInterval(async () => {
    clock.textContent = feedingText(await getJson(fresh(\`\${id}/feeding\`)));
  }, 10_000);
  sizes.observe(view);

  shown.push(view);
  stage.replaceChildren(view);
}`,
        notes: [
          'Five things are filled or started for each tank: `answers`, `shown`, the listener, the timer and the observer. None of them has an end. (Only the observer held nothing in Chrome 159.)',
          'The function `fresh` puts the time into the address so that no old answer is used. As a key in `answers`, such an address never comes back.',
          '`shown` was made for a small strip "seen before". It needs the numbers of the last tanks, but stores whole elements.',
          'The timer uses only `clock`. But `clock` is a child of `view`, and the listener next to it uses `view` in the same scope. So both hold the whole tank.'
        ] },
      { label: 'screen.js: after, one button ends a tank', lang: 'js',
        code: `// screen.js: after, everything of a tank ends when the next one appears
import { stage, render, feedingText, fitTitle, fitList } from './render.js';

const LIMIT = 20;
const answers = new Map();
const shown = [];
let current;

async function getJson(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(\`HTTP \${res.status} for \${url}\`);
  return res.json();
}

async function loadTank(id) {
  try {
    const tank = await getJson(\`/api/tanks/\${id}\`, { cache: 'no-cache' });
    answers.delete(id);
    answers.set(id, tank);
    if (answers.size > LIMIT) answers.delete(answers.keys().next().value);
    return tank;
  } catch (error) {
    if (!answers.has(id)) throw error;
    return answers.get(id);
  }
}

const sizes = new ResizeObserver(entries => {
  for (const entry of entries) fitList(entry.target);
});

export async function showTank(id) {
  const tank = await loadTank(id);
  current?.abort();
  current = new AbortController();
  const { signal } = current;

  const view = render(tank);
  const clock = view.querySelector('.clock');

  window.addEventListener('resize', () => fitTitle(view), { signal });
  const timer = setInterval(async () => {
    try {
      clock.textContent = feedingText(await getJson(\`/api/tanks/\${id}/feeding\`, { signal }));
    } catch (error) {
      if (!signal.aborted) console.warn('The old feeding time stays:', error.message);
    }
  }, 10_000);
  sizes.observe(view);
  signal.addEventListener('abort', () => {
    clearInterval(timer);
    sizes.unobserve(view);
  });

  shown.push(id);
  if (shown.length > LIMIT) shown.shift();
  stage.replaceChildren(view);
}`,
        notes: [
          'The new tank is loaded **first**. Only then the old one is ended. If the server is down, an answer from the map is used, and if there is none, the old tank stays on the screen with a running timer.',
          '`cache: \'no-cache\'` asks the server each time whether the copy is still right. So nobody needs a time in the address, and the key is simply the number of the tank.',
          'One `signal` goes to the listener, to the running `fetch`, and to the function that clears the timer and the observer. `current.abort()` is the only call that you must not forget.',
          'If two changes overlap, the one that finishes last wins, and it ends the other. No view is left behind.'
        ] },
      { label: 'leak.test.mjs: the leak becomes a red test', lang: 'js',
        code: `// leak.test.mjs: 200 tank changes in a real Chrome, run with "node --test"
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

let browser;
before(async () => { browser = await puppeteer.launch({ channel: 'chrome' }); });
after(() => browser?.close());

test('old tanks do not stay in memory', async () => {
  const page = await browser.newPage();
  const cdp = await page.createCDPSession();
  await page.goto(process.env.SCREEN_URL);

  const change = times => page.evaluate(async n => {
    const { showTank } = await import('/screen.js');
    for (let i = 0; i < n; i++) await showTank(1 + i % 6);
  }, times);

  async function measure() {
    await cdp.send('HeapProfiler.collectGarbage');
    await cdp.send('HeapProfiler.collectGarbage');
    const heap = await cdp.send('Runtime.getHeapUsage');
    const proto = await page.evaluateHandle(() => HTMLElement.prototype);
    const elements = await page.queryObjects(proto);
    const views = await page.evaluate(list => list.filter(el =>
      el !== el.constructor.prototype && el.className === 'tank').length, elements);
    await elements.dispose();
    await proto.dispose();
    return { views, kb: Math.round((heap.usedSize + heap.embedderHeapUsedSize) / 1000) };
  }

  await change(12);
  const start = await measure();
  await change(200);
  const end = await measure();

  assert.equal(end.views, 1, \`\${end.views} tank views are alive, expected 1\`);
  assert.ok(end.kb - start.kb < 3000, \`\${end.kb - start.kb} KB more after 200 changes\`);
});`,
        notes: [
          '`HeapProfiler.collectGarbage` and `Runtime.getHeapUsage` belong to the DevTools protocol. `usedSize` is the JavaScript heap, and `embedderHeapUsedSize` is the heap with the DOM nodes. Without the second one the test would overlook most of this leak.',
          '`queryObjects` finds all living objects with a certain prototype. The list also contains the prototypes of the element types, and reading `className` from one of them throws. The comparison with `constructor.prototype` leaves them out.',
          'With the old page, Node 26 printed: `213 tank views are alive, expected 1`. That is the first tank, 12 changes and 200 changes. The new page passes.'
        ] },
      { label: 'memory-report.js: what real screens use', lang: 'js',
        code: `// memory-report.js: real screens tell how much memory they use
const EVERY = 30 * 60_000;

async function report(started, changes) {
  const { bytes } = await performance.measureUserAgentSpecificMemory();
  navigator.sendBeacon('/memory', JSON.stringify({
    mb: Math.round(bytes / 1e5) / 10,
    hours: Math.round((Date.now() - started) / 360_000) / 10,
    changes: changes()
  }));
}

export function watchMemory(changes, every = EVERY) {
  if (!window.crossOriginIsolated || !performance.measureUserAgentSpecificMemory) return false;
  const started = Date.now();

  const next = () => setTimeout(async () => {
    try {
      await report(started, changes);
    } catch (error) {
      console.warn('No memory report:', error.message);
    }
    next();
  }, -Math.log(1 - Math.random()) * every);

  next();
  return true;
}`,
        notes: [
          'The function returns `false` where the browser or the headers do not allow it.',
          'The waiting time is random, as MDN and web.dev recommend. Here it is 30 minutes on average.',
          'The number of changes is sent along. Memory that climbs with `changes` is a leak. Memory that is high from the start is not.',
          'This timer has no end on purpose. There is only one, for the whole life of the page.'
        ] }
    ],
    demos: [
      {
        title: 'Be the garbage collector',
        intro: 'One old tank has left the page. Remove references and press the button. The demo starts at the roots, follows each reference, and frees what it has not reached.',
        markup: `<fieldset class="gc-refs"><legend>References that still exist</legend>
          <label><input type="checkbox" class="gc-listener" checked> window has the resize listener</label><label><input type="checkbox" class="gc-timer" checked> the timer is running</label><label><input type="checkbox" class="gc-shown" checked> the array shown holds the element</label><label><input type="checkbox" class="gc-answers" checked> the map answers holds the JSON</label><label><input type="checkbox" class="gc-log"> the element was logged with console.log</label></fieldset>
          <div class="demo-controls"><button type="button" class="gc-run">Collect garbage</button><button type="button" class="gc-reset">Start again</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Object</th><th scope="col">Size</th><th scope="col">Result</th></tr></thead><tbody class="gc-rows"></tbody></table></div><p class="demo-readout gc-read" aria-live="polite"></p>`,
        css: '.gc-refs{border:1px solid var(--border);border-radius:8px;padding:.6em 1em;margin:0 0 .8em}.gc-refs label{display:block;margin:.25em 0}.gc-rows .is-kept td:last-child{color:#f87171}.gc-rows .is-freed td:last-child{color:#4ade80}:root[data-theme="light"] .gc-rows .is-kept td:last-child{color:#b91c1c}:root[data-theme="light"] .gc-rows .is-freed td:last-child{color:#166534}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = s => $(s).checked;
          const objects = [['view', 'the old view with its 174 nodes', 26.5], ['functions', 'two functions and their scope', 0.5], ['json', 'the JSON of this visit', 6.1]];
          function references() {
            const refs = { window: [], timers: [], module: ['shown', 'answers'], console: [], functions: ['view'], shown: [], answers: [], view: [], json: [] };
            if (on('.gc-listener')) refs.window.push('functions');
            if (on('.gc-timer')) refs.timers.push('functions');
            if (on('.gc-shown')) refs.shown.push('view');
            if (on('.gc-answers')) refs.answers.push('json');
            if (on('.gc-log')) refs.console.push('view');
            return refs;
          }
          function mark(refs) {
            const from = new Map([['window', null], ['timers', null], ['module', null], ['console', null]]), queue = [...from.keys()];
            for (const name of queue) for (const next of refs[name]) if (!from.has(next)) { from.set(next, name); queue.push(next); }
            return from;
          }
          function path(from, name) { const way = []; for (let n = name; n; n = from.get(n)) way.unshift(n); return way.join(' → '); }
          function show(from) {
            let kept = 0;
            G.put($('.gc-rows'), objects.map(([id, text, kb]) => { const alive = !from || from.has(id); if (alive) kept += kb; return G.el('tr', { class: !from ? null : alive ? 'is-kept' : 'is-freed' }, G.el('td', {}, text), G.el('td', {}, kb + ' KB'), G.el('td', {}, !from ? 'not checked yet' : alive ? 'kept: ' + path(from, id) : 'freed')); }));
            return kept;
          }
          function run() {
            const from = mark(references()), kept = Math.round(show(from));
            G.put($('.gc-read'), (kept ? kept + ' KB stay for each tank change. ' : 'Nothing stays. The leak is closed. ') + (from.has('view') ? 'The view is still held.' : kept ? 'The view is gone, but the JSON is not.' : ''));
          }
          const wait = text => { show(null); G.put($('.gc-read'), text); };
          $('.gc-run').addEventListener('click', run);
          $('.gc-refs').addEventListener('change', () => wait('The references have changed. Press "Collect garbage".'));
          $('.gc-reset').addEventListener('click', () => { ['listener', 'timer', 'shown', 'answers'].forEach(n => { $('.gc-' + n).checked = true; }); $('.gc-log').checked = false; wait('One old tank, four references.'); });
          wait('One old tank, four references.');
        },
        read: 'Remove only the listener and collect: 33 KB stay, as in the real page. Remove the timer too: still 33 KB. The view goes when the array lets go as well. Then tick the console line and see how one careless log keeps it. For each kept object the table shows one way from a root, the first that the search finds.'
      },
      {
        title: 'Three snapshots of a page of your choice',
        intro: 'Choose what a page does at each action. The demo creates numbered objects and applies the filter "allocated between 1 and 2" to snapshot 3.',
        markup: `<div class="demo-controls"><label>The page <select class="sn-page"><option value="leak">keeps each old view (33 KB)</option><option value="once">loads a library at the first action (800 KB)</option><option value="lru20">has a cache with a limit of 20 answers (6 KB)</option><option value="lru100">has a cache with a limit of 100 answers (6 KB)</option></select></label><label>Warm up <select class="sn-warm"><option value="0">not at all</option><option value="12" selected>12 actions</option></select></label><label>Actions per round <select class="sn-round"><option>10</option><option selected>60</option><option>200</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Snapshot</th><th scope="col">Size</th><th scope="col">Objects of the page</th></tr></thead><tbody class="sn-rows"></tbody></table><p>Created between 1 and 2, and still in 3: <strong class="sn-count"></strong></p></div><p class="demo-readout sn-read" aria-live="polite"></p>`,
        css: '.sn-count{font-size:1.2em}',
        js(root, G) {
          const $ = s => root.querySelector(s), BASE = 1200;
          function draw() {
            const page = $('.sn-page').value, warm = Number($('.sn-warm').value), round = Number($('.sn-round').value), limit = page === 'lru20' ? 20 : 100;
            let id = 0, heap = [], loaded = false;
            const act = () => {
              if (page === 'leak') heap.push({ id: ++id, kb: 33 });
              else if (page === 'once') { if (!loaded) { loaded = true; heap.push({ id: ++id, kb: 800 }); } }
              else { heap.push({ id: ++id, kb: 6 }); if (heap.length > limit) heap.shift(); }
            };
            const snapshot = () => ({ last: id, objects: heap.slice() });
            for (let i = 0; i < warm; i++) act(); const one = snapshot();
            for (let i = 0; i < round; i++) act(); const two = snapshot();
            for (let i = 0; i < round; i++) act(); const three = snapshot();
            const size = s => BASE + s.objects.reduce((sum, o) => sum + o.kb, 0), n = three.objects.filter(o => o.id > one.last && o.id <= two.last).length;
            G.put($('.sn-rows'), [one, two, three].map((s, i) => G.el('tr', {}, G.el('th', { scope: 'row' }, String(i + 1)), G.el('td', {}, size(s).toLocaleString('en') + ' KB'), G.el('td', {}, String(s.objects.length)))));
            G.put($('.sn-count'), String(n));
            G.put($('.sn-read'), n === round ? 'As many objects as actions: every action leaves something behind. This is a leak.' : n === 1 ? 'One object after ' + round + ' actions. It was loaded once. Warm up, and it disappears from the list.' : n === 0 ? 'Nothing from the first round has survived the second.' + (size(two) > size(one) ? ' Snapshot 2 is larger than snapshot 1, but that was no leak.' : '') : n + ' objects after ' + round + ' actions: not a clear answer. The cache is not in balance yet. Repeat with more actions.');
          }
          ['.sn-page', '.sn-warm', '.sn-round'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Choose the library and no warm-up: one object appears, and it is harmless. Then compare the two caches with 60 actions per round. The small one gives 0. The large one gives 40, because it has not yet thrown away everything from the first round. With 200 actions it gives 0 as well. With only 10 actions, both caches look like a leak: a short test can accuse an innocent page.'
      }
    ],
    mistakes: [
      { wrong: 'JavaScript has a garbage collector, so there can be no leaks.', right: 'It frees what nobody can reach. A listener on `window`, a timer or a map can reach old objects as long as the page lives.' },
      { wrong: 'The JS heap is only 10 MB, so there is no leak.', right: 'DOM nodes are in another heap. In the example they made up 38 of 48 MB. Watch the number of DOM nodes as well.' },
      { wrong: 'I removed the listener and the memory still grows, so the listener was not the problem.', right: 'It was one of several owners. Look at the retainers again until the last one lets go.' },
      { wrong: 'I only keep the small clock element, not the whole view.', right: 'Each node knows its parent. One child keeps the complete detached tree alive.' },
      { wrong: 'With a `WeakMap` as a cache for addresses, old answers disappear by themselves.', right: 'A text cannot be a key in a `WeakMap`. Use a `Map` with a limit.' },
      { wrong: 'The detached view has a retained size of 416 bytes, so it does not matter.', right: 'Its children are held by a second path and are not counted for it. Look at the count and at the owners.' },
      { wrong: 'The curve is flat on my laptop after the repair, so we are finished.', right: 'Keep the script as a test with a limit, and let real screens report memory together with the number of actions.' }
    ],
    say: [
      'A leak in JavaScript is memory that nobody needs any more but that is still reachable. The usual owners are listeners on something that lives longer, timers, observers, arrays or variables with detached elements, and caches without a limit.',
      'I look for an action that ends where it began, and repeat it with a script. After a collection I compare DOM nodes, listeners and heap. Large but steady is not a leak. Climbing with each action is.',
      'Then I take three heap snapshots: after a warm-up and after two equal rounds. In the third I filter for objects that were created between the first two. If I acted 60 times and find 60 detached views, I open the retainers of one and list all owners, because the last one has to let go.',
      'For the repair I give each view an AbortController. Its signal ends the listener, the fetch, the timer and the observer. Arrays store ids instead of elements, and caches get a stable key and a limit. The script stays as a test in a real Chrome, with a limit between the noise and the leak.'
    ],
    follow: [
      ['Why three snapshots, if two already show the growth?', 'Two show that something is new, but some new things are normal: a library that was loaded late, a cache that is filling up. The third adds a condition: the object survived a whole second round. It is not perfect. A cache with a limit of 100 still looks suspicious after 60 actions. So I compare the count with the number of actions and repeat with more if it does not fit.'],
      ['Would you use `FinalizationRegistry` to clean up?', 'Not for anything that matters. Its function runs at some time after a collection, or never. A timer that is stopped "at some time" goes on asking the server until then. It can be useful inside a library, to remove an empty entry after its `WeakRef` has died. My own views I end myself, because I know when they end.'],
      ['How do you find a leak in minified production code?', 'I reproduce it with a build that keeps names, because the retainers list is made of names. If that is not possible, the elements, their texts and the chain up to `window` or a timer lead me to the source. A snapshot contains texts from memory, also personal data, so I treat the file with the same care as a database export.'],
      ['The number of nodes is flat, the heap is flat, and the tab still grows. What now?', 'Then the memory is outside both heaps. The task manager of Chrome shows the whole tab as "Memory footprint". Candidates are decoded pictures, canvas, video, workers, and object URLs that were never revoked. I would switch parts of the page off, one after the other, and watch the footprint.'],
      ['Is it not simpler to reload the screen every hour?', 'As a safety net I like it, at a quiet moment. As the only answer it hides the cause. The time until the screen gets slow depends on how often it changes. If somebody halves the time per tank, an hour is suddenly too long.']
    ],
    quiz: [
      ['An element has a click listener that uses the element. You call `remove()` on it and keep no variable. Does it leak?', 'No. The two hold each other, but nobody from outside reaches them. Both are freed.'],
      ['After 40 openings of a dialog, the third snapshot shows 40 detached dialogs from the first round. You remove the `keydown` listener on `document`, and there are still 40. What next?', 'Look for the next owner in the retainers of one dialog. An array, a timer or an observer of a longer-lived element may still hold it.'],
      ['The heap has 180 MB after one hour and 181 MB after eight hours. Is this a leak?', 'No. It is large but steady. It may be too much for weak devices, but there is no missing end to look for.'],
      ['`const sizes = new Map()` stores the measured height for each element, with the element as key. What do you change?', 'Make it a `WeakMap`. The entry then goes together with the element. The price: a `WeakMap` has no `size`, and you cannot loop over it.'],
      ['Why does the test call `collectGarbage` before it reads the heap?', 'Without it, the value also contains objects that are free to go but not collected yet. The result would depend on when the browser last cleaned up.'],
      ['You logged every new view with `console.log(view)` during the search. What is wrong with this measurement?', 'The console holds the logged elements, up to 1,000 of them in Chrome 159, even with DevTools closed. You see a leak that you have built yourself.'],
      ['One screen, 900 forgotten timers, each asks every ten seconds. How many requests per second is this, and what does the visitor notice?', '90 per second. The requests of the visible page wait behind those of the invisible ones, so the next tank comes late.']
    ],
    takeaways: [
      'Memory is freed when nothing can **reach** it any more, not when you stop needing it.',
      'A leak is a value that climbs with each repetition. A large, steady value is something else.',
      'Compare after a collection, and count DOM nodes too, because the JS heap does not contain them.',
      'Three snapshots: look for objects from round one that survived round two, in a number that equals your actions.',
      'One object can have several owners. It is freed when the last one lets go.',
      'Give each view an `AbortController` that ends listeners, requests, timers and observers together.',
      '`WeakMap` is for data that belong to an object. Texts as keys need a `Map` with a limit.',
      'Keep the script as a test, with a limit between the noise and the leak.'
    ],
    related: ['memory-leak-8hr-retail-session', 'closures-loops-sibling-leak', 'catalog-5000-dom-gpu-heap', 'memoize', 'cancellation-abort-backpressure'],
    staff: [
      'Put the limit of a memory test between the measured noise and the measured leak.',
      'Report memory together with the number of actions.',
      'Never log elements: Chrome keeps the last 1,000 messages with their objects.',
      'In review, ask for the end next to every beginning.'
    ],
    sources: [
      ['Chrome DevTools: Fix memory problems', 'https://developer.chrome.com/docs/devtools/memory-problems'],
      ['Chrome DevTools: Record heap snapshots', 'https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots'],
      ['Chrome DevTools: Performance monitor panel', 'https://developer.chrome.com/docs/devtools/performance-monitor'],
      ['V8: Trash talk, the Orinoco garbage collector', 'https://v8.dev/blog/trash-talk'],
      ['MDN: WeakRef, and why to avoid it where possible', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakRef'],
      ['web.dev: Monitor your web page\'s total memory usage', 'https://web.dev/articles/monitor-total-page-memory-usage'],
      ['Puppeteer: Page.queryObjects', 'https://pptr.dev/api/puppeteer.page.queryobjects']
    ],
    portal: {
      good: [
        'A leak is memory that is unused but still reachable: listeners on `window`, timers, observers, arrays of detached nodes, caches without a limit.',
        'Repeat one action, compare after a collection, take three snapshots, read **all** retainers, cut each one with an `AbortController` or a limit, and keep the script as a test.'
      ],
      code: { lang: 'js', tags: ['performance', 'memory', 'devtools', 'debugging'], src: "const { signal } = current = new AbortController();\nwindow.addEventListener('resize', onResize, { signal });\nconst timer = setInterval(refresh, 10_000);\nsignal.addEventListener('abort', () => clearInterval(timer));\n// next tank: current.abort();" }
    }
  });
})();
