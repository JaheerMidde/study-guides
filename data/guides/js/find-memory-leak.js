(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('find-memory-leak', {
    schema: 3,
    id: 'find-memory-leak',
    track: 'js',
    order: 19,
    level: 'Medium',
    title: 'Find and fix a memory leak: listeners, detached DOM nodes and caches',
    concepts: ['performance', 'memory', 'devtools', 'debugging'],
    verified: '2026-12-29',
    goal: 'After this guide you know the usual causes of memory leaks, can prove one in Chrome, and know how to repair it.',
    ask: ['What are the **usual causes** of memory leaks in frontend apps?', 'How do you **prove** a leak in Chrome DevTools, and how do you find the line that causes it?', 'What is a **detached DOM node**, and why does it stay in memory?', 'When do `WeakMap` or a cache **with a limit** help?'],
    plain: 'JavaScript tidies up the memory by itself. So how can a page still get bigger and slower the longer it stays open?',
    start: {
      know: 'You know that a closure remembers variables, and you have opened the DevTools before.',
      need: 'JavaScript throws away everything that nobody can **reach** any more. A leak arises if you no longer need something, but there is still a path to it.'
    },
    words: [
      ['Memory leak', 'Memory that is no longer needed but is never freed.'], ['Heap', 'The part of the memory in which objects lie.'], ['Garbage collector', 'The part of the browser that frees memory.'], ['Reference', 'A path to an object, for example a variable.'], ['Root', 'A place from which the search begins, for example `window`.'], ['Detached node', 'An element that is no longer in the page, but still in the memory.'], ['Heap snapshot', 'A picture of all objects at one moment.'], ['Retainer', 'Anyone who holds an object.'], ['WeakMap', 'A map that does not hold its keys.'],
      ['Sawtooth', 'The normal curve of the memory: up slowly, down suddenly, again and again.'],
      ['Allocation timeline', 'A recording that shows when new objects were created and whether they are still there.']
    ],
    big: [
      { figure: 'reach' },
      'The rule in one sentence: what can be reached from a root stays. Everything else goes.',
      { table: { title: 'The five usual causes', head: ['Cause', 'Why does it hold on?'], rows: [['A listener on `window` or `document`', '`window` lives as long as the page'], ['`setInterval` without an end', 'the timer holds its function'], ['An observer or a subscription', 'the source holds your function'], ['An element in a variable or a list', 'the list holds the element'], ['A cache without a limit', 'it only ever grows']] } }
    ],
    lesson: [
      {
        title: 'What does "reachable" mean?',
        body: [
          { word: ['Heap', 'Each `{}`, each list, each function and each element needs space here.'] },
          { word: ['Reference', '`const user = { … }`: the variable is a path to the object.'] },
          { word: ['Root', 'The search begins at `window`, at running functions and at active timers.'] },
          { word: ['Garbage collector', 'From time to time it follows all paths from the roots. What it does not find is freed.'] },
          { stepper: 'gc' },
          'You do not decide **when** it runs. You only decide **what** is still reachable.',
          { think: { q: 'Two objects point to each other, but nobody else points to them. Do they stay?', a: 'No. From the roots there is no path to them, so both go. Circles alone are not a problem.' } }
        ]
      },
      {
        title: 'The most frequent leak: a listener',
        body: [
          { word: ['Memory leak', 'Here is one. Each time the user opens a page of the app, `openView` runs:'] },
          { code: { label: 'leaks', lang: 'js', src: "function openView() {\n  const view = document.createElement('section');\n  const rows = loadManyRows();\n\n  window.addEventListener('resize', () => draw(view, rows));\n  document.body.append(view);\n\n  return () => view.remove();   // closes the view\n}" } },
          { lines: { title: 'The path that remains', lang: 'text', rows: [
            ['window', 'lives as long as the page'],
            ['→ resize listener', 'was never removed'],
            ['→ closure', 'remembers `view` and `rows`'],
            ['→ view, rows', 'cannot be freed']
          ] } },
          'After ten openings there are ten listeners, ten views and ten lists in the memory. And at each resize, all ten are drawn. So the page also becomes **slower**.',
          { demo: 0 },
          { think: { q: 'Would the leak also exist if the listener were on `view` instead of `window`?', a: 'No. When `view` is no longer reachable, its listeners go with it. A listener is dangerous only on something that lives **longer**.' } }
        ]
      },
      {
        title: 'Detached elements',
        body: [
          { word: ['Detached node', '`view.remove()` takes the element out of the page. If a variable still points to it, it stays in the memory.'] },
          { play: { id: 'detached', title: 'Try it: gone, but not away', html: '<ul id="list"><li>Pen</li><li>Bag</li></ul>\n<button id="b">Remove the list</button>\n<p id="out" aria-live="polite"></p>\n<script>\nconst list = document.querySelector(\'#list\');\nconst first = list.querySelector(\'li\');\n\ndocument.querySelector(\'#b\').addEventListener(\'click\', () => {\n  list.remove();\n  document.querySelector(\'#out\').textContent =\n    \'In the page: \' + list.isConnected +\n    \', first entry: \' + first.textContent +\n    \', its parent has \' + first.parentNode.children.length + \' children\';\n});\n<\/script>', run: true, task: 'You hold only `first`. Why is the **whole** list still there?' } },
          'A child knows its parent, and the parent knows all its children. So a single small element is enough to hold a whole view.',
          { think: { q: 'You want to remember which row was selected. What do you store instead of the element?', a: 'Its `id`. An id is a small text and holds nothing.' } }
        ]
      },
      {
        title: 'Prove it: does the number climb?',
        body: [
          'A lot of memory alone is not a leak. A leak is memory that climbs **with each repetition**. So look for an action that ends where it began, such as opening and closing a window.',
          { ordered: ['Open the DevTools, then "Performance monitor" (in the menu under "More tools").', 'Watch three values: **JS heap size**, **DOM Nodes**, **JS event listeners**.', 'Carry out the action ten times.', 'Press the button **Collect garbage** in the Memory panel. It is a small mop, in older versions a dustbin.', 'Compare. Has something risen by ten, or by a multiple of ten?'] },
          { figure: 'curve' },
          { think: { q: 'The heap rises during the action, and falls back to the old value after collecting. Is that a leak?', a: 'No. That is ordinary rubbish, which was simply not collected yet. Only what remains **afterwards** counts.' } },
          '**How does the curve of a healthy page look?** Not flat. It looks like the teeth of a saw:',
          { word: ['Sawtooth', 'Your code creates objects, so the line goes up. Then the garbage collector runs, and the line falls suddenly. This repeats all the time.'] },
          { table: { title: 'Reading the curve', head: ['What you see', 'What it means'], rows: [['Teeth, and the **low points** stay at the same height', 'Healthy'], ['Teeth, and the low points climb', 'A leak'], ['Very many small teeth close together', 'No leak, but much rubbish. The collector runs too often and costs time.'], ['One jump, then flat', 'Something was loaded once, for example a library']] } },
          'So always compare the **low** points. The high points only say how long ago the collector ran. You see the curve in the Performance panel when you tick **Memory** before the recording.'
        ]
      },
      {
        title: 'Find the culprit',
        body: [
          { word: ['Heap snapshot', 'Panel "Memory" → "Heap snapshot" → "Take snapshot".'] },
          { ordered: ['Take a first snapshot.', 'Carry out the action ten times, and take a second one.', 'Choose "Comparison" at the top. It shows only what is new.', 'Look for a number that fits: ten new objects after ten actions.', 'Type `detached` into the filter: these are the elements outside the page.'] },
          { word: ['Retainer', 'Click on an object. At the bottom, "Retainers" shows who holds it. Follow the path up to `window` or a timer.'] },
          { lines: { title: 'How to read a retainer path', lang: 'text', rows: [
            ['section (detached)', 'This element should be gone.'],
            ['view in Context', 'A closure has it in the variable `view`.'],
            ['listener for resize', 'The closure is a listener.'],
            ['Window', 'And it is attached to `window`. Found.']
          ] } },
          { think: { q: 'You repair the listener, but the memory still climbs. Was the listener innocent?', a: 'Not necessarily. An object can have **several** owners. Only when the last one lets go is it freed. So look at the retainers again.' } }
        ]
      },
      {
        title: 'When did it arise? The allocation timeline',
        body: [
          'Two snapshots tell you **what** is new. They do not tell you **when** it was created. If a page does many things at once, you need the time too.',
          { word: ['Allocation timeline', 'Panel "Memory" → "Allocations on timeline" → "Record". Then use the page, and stop the recording.'] },
          { ordered: ['Start the recording and wait for two seconds.', 'Carry out the action once. Wait a little, and carry it out again.', 'Stop. At the top you see blue bars. Each bar stands for new memory at this moment.', 'Look at the bars of your actions. What was freed in the meantime becomes grey.', 'A bar that stays **blue** is still in the memory. Select only this piece of the time with the mouse.', 'Below, you now see only the objects from this moment. Click on one and read its retainers, as before.'] },
          'After opening and closing a window, nearly everything should be grey. If one blue bar remains for **each** opening, you have found the leak, and you also know which action causes it.',
          { table: { title: 'Which tool for which question?', head: ['Question', 'Tool'], rows: [['Is there a leak at all?', 'Performance monitor, or the curve in Performance'], ['What is left over?', 'Two heap snapshots and "Comparison"'], ['Which action creates it?', 'Allocations on timeline'], ['Which function creates the most?', 'Allocation sampling. It costs little, so it is good for long recordings.']] } },
          { think: { q: 'In the timeline, a blue bar remains only after the **first** opening, and not after the others. Is it a leak?', a: 'Probably not. Something was loaded once and is kept on purpose, for example a library or a cache. A leak would add something each time.' } }
        ]
      },
      {
        title: 'Repair it',
        body: [
          'The rule: every beginning needs an end, in the same place in the code. An `AbortController` can end many things at once:',
          { play: { id: 'fix', title: 'Try it: one signal ends everything', wait: 300, js: "function openView(name) {\n  const controller = new AbortController();\n  const { signal } = controller;\n\n  window.addEventListener('resize', () => console.log(name, 'draws'), { signal });\n\n  const timer = setInterval(() => console.log(name, 'loads'), 60);\n  signal.addEventListener('abort', () => clearInterval(timer));\n\n  return () => controller.abort();\n}\n\nconst close = openView('view 1');\nwindow.dispatchEvent(new Event('resize'));\n\nsetTimeout(() => {\n  close();\n  window.dispatchEvent(new Event('resize'));\n  console.log('closed, now it is quiet');\n}, 150);", task: 'Remove `clearInterval`. What goes on running after closing?' } },
          { word: ['WeakMap', 'If you want to store something **about an object**: when the object goes, the entry goes too.'] },
          { table: { title: 'Which container?', head: ['Task', 'Take'], rows: [['Extra data about an element or object', '`WeakMap`'], ['Cache with text keys, such as addresses', '`Map` with a **limit**'], ['Remember a selection', 'the `id`, not the element']] } },
          { think: { q: 'Why does a `WeakMap` not help for a cache with addresses as keys?', a: 'Its keys must be objects. A text cannot be a key. So take a normal `Map` and throw out the oldest entry when there are too many.' } }
        ]
      }
    ],
    deeper: [
      { title: 'In React', body: [
        'Everything that begins in `useEffect` needs a cleanup: listeners, timers, subscriptions, observers. StrictMode runs effects twice in development. This makes forgotten cleanups visible early.'
      ] },
      { title: 'console.log also holds', body: [
        'As long as an object stands in the console, it is not freed, because you could still open it there. So clear the console before measuring, and do not log large objects in the finished app.'
      ] },
      { title: 'Not only the JS heap', body: [
        'Pictures, canvas and DOM nodes are partly stored elsewhere. The task manager of Chrome shows the memory of the whole tab. For addresses from `URL.createObjectURL` you must call `revokeObjectURL`.'
      ] },
      { title: 'As a test', body: [
        'A script (Playwright or Puppeteer) opens and closes the view 50 times and compares the number of elements. In this way the leak does not come back unnoticed.'
      ] }
    ],
    walk: [
      'Before and after. The left version leaks at three places. Find them before you read on:',
      { code: { label: 'before', lang: 'js', src: "const views = [];\nconst cache = new Map();\n\nfunction openProduct(id) {\n  const view = createView(id);\n  views.push(view);\n  window.addEventListener('resize', () => draw(view));\n  setInterval(() => refresh(view, cache), 10_000);\n  return () => view.remove();\n}", notes: ['**`views`** holds all elements.', '**The listener** and the timer have no end.', '**`cache`** is never emptied.'] } },
      { code: { label: 'after', lang: 'js', src: "const cache = new Map();\n\nfunction remember(key, value) {\n  cache.set(key, value);\n  if (cache.size > 50) cache.delete(cache.keys().next().value);\n}\n\nfunction openProduct(id) {\n  const view = createView(id);\n  const controller = new AbortController();\n  const { signal } = controller;\n\n  window.addEventListener('resize', () => draw(view), { signal });\n  const timer = setInterval(() => refresh(view, remember), 10_000);\n  signal.addEventListener('abort', () => clearInterval(timer));\n\n  return () => {\n    controller.abort();\n    view.remove();\n  };\n}", notes: ['**The list is gone.** Nobody needed it.', '**The cache** holds at most 50 entries. `keys().next().value` is the oldest one.', '**One function** ends everything that `openProduct` has started.'] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'JavaScript has a garbage collector, so there are no leaks.', right: 'It frees only what nobody can reach any more.' },
      { wrong: 'A lot of memory is a leak.', right: 'Only if it climbs with each repetition and stays after collecting.' },
      { wrong: '`element.remove()` frees the element.', right: 'Only if no variable, list or closure points to it.' },
      { wrong: 'One cause found, finished.', right: 'There can be several owners. Measure after each repair.' },
      { wrong: '`WeakMap` as a cache for texts.', right: 'Keys must be objects. Take a `Map` with a limit.' }
    ],
    say: [
      'A leak is memory that I no longer need but that is still reachable. The usual owners are listeners on window, timers, observers, lists with elements, and caches without a limit.',
      'I look for an action that ends where it began and repeat it. After collecting I compare heap, DOM nodes and listeners. If something climbs with each repetition, it is a leak.',
      'Then I compare two heap snapshots, look for detached elements, and follow the retainers up to window or a timer. For the repair, every beginning gets an end, often with one AbortController per view.'
    ],
    follow: [
      ['How do you notice a leak at the users?', 'The app becomes slower the longer it is open. You can measure the memory and send it along, together with the time since opening.'],
      ['What is the difference between shallow and retained size?', 'Shallow: the object itself. Retained: everything that would be freed together with it.'],
      ['What is `WeakRef`?', 'A weak path to an object. It can be gone at any time. You hardly ever need it in apps.'],
      ['Is a single-page app more at risk?', 'Yes. It is never loaded again, so everything that was forgotten adds up. A normal page change empties everything.'],
      ['What does a healthy memory curve look like?', 'Like a saw: up slowly, and down when the garbage collector runs. The low points stay at the same height. If they climb, there is a leak.'],
      ['When do you use the allocation timeline and not two snapshots?', 'When I want to know which action creates the objects. Blue bars that never become grey are still in the memory.']
    ],
    quiz: [
      ['When is an object freed?', 'When it can no longer be reached from a root.'],
      ['Which is dangerous: a listener on `window` or on the element itself?', 'On `window`, because it lives longer.'],
      ['What is a detached node?', 'An element that is no longer in the page but still in the memory.'],
      ['What do you press before comparing?', '**Collect garbage** in the Memory panel, so that ordinary rubbish is gone.'],
      ['Where do you see who holds an object?', 'In the snapshot under "Retainers".'],
      ['What may be a key in a `WeakMap`?', 'Objects, not texts.'],
      ['Which points of the curve do you compare?', 'The low points, directly after the garbage collector ran.'],
      ['What does a bar mean that stays blue in the allocation timeline?', 'Objects from this moment are still in the memory.']
    ],
    takeaways: [
      'What is reachable stays.',
      'Every beginning needs an end: listener, timer, observer.',
      'A leak climbs with each repetition.',
      'Compare snapshots, filter for `detached`, follow the retainers.',
      'Caches need a limit.',
      'A healthy curve is a sawtooth with low points at the same height.',
      'Snapshots show what is left. The allocation timeline shows when it was created.'
    ],
    figures: [
      {
        id: 'reach', viewBox: '0 0 360 210', title: 'Reachable or not?',
        desc: 'From window there is a path to the listener and on to the old view. The other object has no path and is freed.',
        caption: 'The old view is closed, but a path still leads to it.',
        svg: `${B(8, 20, 90, 44, 'f-blue', 'window', 'root')}${A('M98 42 H128')}${B(132, 20, 90, 44, 'f-yellow', 'listener')}${A('M222 42 H252')}${B(256, 20, 96, 44, 'f-red', 'old view', 'stays')}${T(180, 92, 'a path exists, so it stays', 'd-dim d-small d-mid')}${B(8, 130, 90, 44, 'f-blue', 'window', 'root')}${B(256, 130, 96, 44, 'f-green', 'old view', 'is freed')}${T(178, 156, 'no path', 'd-dim d-small d-mid')}${T(180, 202, 'nobody can reach it, so it goes', 'd-dim d-small d-mid')}`
      },
      {
        id: 'curve', viewBox: '0 0 360 190', title: 'Healthy and leaking',
        desc: 'The healthy curve rises and falls back to the same level each time. The leaking one ends a bit higher each time.',
        caption: 'Look at the lowest points, not at the peaks.',
        svg: `${T(8, 20, 'healthy', 'd-bold')}<path class="d-line" fill="none" d="M10 80 L50 36 L52 80 L92 36 L94 80 L134 36 L136 80 L160 54"/><path class="d-line d-dash" fill="none" d="M10 82 H160"/>${T(200, 20, 'leaking', 'd-bold')}<path class="d-line" fill="none" d="M200 160 L236 110 L238 134 L274 84 L276 108 L312 58 L314 82 L346 38"/><path class="d-line d-dash" fill="none" d="M200 162 L346 58"/>${T(85, 112, 'back to the', 'd-dim d-small d-mid')}${T(85, 128, 'same level', 'd-dim d-small d-mid')}${T(296, 182, 'higher each time', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'gc', viewBox: '0 0 360 200', title: 'How the garbage collector searches',
        desc: 'Start at window. Mark A, then B. C and D point to each other but are not marked, so they are freed.',
        svg: frames([
          ['Four objects. C and D point only to each other.', `${B(8, 78, 80, 44, 'f-blue', 'window')}${A('M88 92 L126 50')}${B(130, 20, 60, 44, 'f-grey', 'A')}${A('M190 42 H226')}${B(230, 20, 60, 44, 'f-grey', 'B')}${B(130, 140, 60, 44, 'f-grey', 'C')}${L('M190 162 H230')}${B(230, 140, 60, 44, 'f-grey', 'D')}`],
          ['The search begins at window and finds A. A is marked.', `${B(8, 78, 80, 44, 'f-blue', 'window')}${A('M88 92 L126 50')}${B(130, 20, 60, 44, 'f-green', 'A', 'stays')}${A('M190 42 H226')}${B(230, 20, 60, 44, 'f-grey', 'B')}${B(130, 140, 60, 44, 'f-grey', 'C')}${L('M190 162 H230')}${B(230, 140, 60, 44, 'f-grey', 'D')}`],
          ['From A it goes on to B. B is marked too.', `${B(8, 78, 80, 44, 'f-blue', 'window')}${A('M88 92 L126 50')}${B(130, 20, 60, 44, 'f-green', 'A', 'stays')}${A('M190 42 H226')}${B(230, 20, 60, 44, 'f-green', 'B', 'stays')}${B(130, 140, 60, 44, 'f-grey', 'C')}${L('M190 162 H230')}${B(230, 140, 60, 44, 'f-grey', 'D')}`],
          ['No path leads to C and D. They are freed, although they know each other.', `${B(8, 78, 80, 44, 'f-blue', 'window')}${A('M88 92 L126 50')}${B(130, 20, 60, 44, 'f-green', 'A', 'stays')}${A('M190 42 H226')}${B(230, 20, 60, 44, 'f-green', 'B', 'stays')}${B(130, 140, 60, 44, 'f-red', 'C', 'goes')}${L('M190 162 H230')}${B(230, 140, 60, 44, 'f-red', 'D', 'goes')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Open and close, again and again',
        intro: 'Each view holds 200 rows. Watch what remains after closing.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ml-c"> Remove the listener when closing</label><button type="button" class="ml-o">Open and close once</button><button type="button" class="ml-t">Ten times</button><button type="button" class="ml-x">Reset</button></div><div class="demo-stage"><p>Opened: <b class="ml-a">0</b></p><p>Listeners left: <b class="ml-l">0</b></p><p>Rows left in the memory: <b class="ml-r">0</b></p></div><p class="demo-readout ml-s" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let opened = 0, left = 0;
          function draw() { $('.ml-a').textContent = opened; $('.ml-l').textContent = left; $('.ml-r').textContent = (left * 200).toLocaleString('en'); G.put($('.ml-s'), !opened ? 'Nothing opened yet.' : left ? 'Not one view is open, but ' + left + (left === 1 ? ' is' : ' are') + ' still in the memory.' : 'Everything was freed.'); }
          const go = n => { opened += n; if (!$('.ml-c').checked) left += n; draw(); };
          $('.ml-o').addEventListener('click', () => go(1)); $('.ml-t').addEventListener('click', () => go(10));
          $('.ml-x').addEventListener('click', () => { opened = left = 0; draw(); }); draw();
        },
        read: 'Try ten times without, then reset, then with the tick.'
      },
      {
        title: 'Leak or not?',
        intro: 'Is something held longer than needed?',
        markup: `<div class="demo-stage"><b class="lq-q"></b></div><div class="demo-controls"><button type="button" data-a="leak">Leak</button><button type="button" data-a="fine">Fine</button><button type="button" class="lq-n">Next</button></div><p class="demo-readout lq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['A click listener on a button that is later removed', 'fine', 'It goes together with the button, if nobody else holds the button.'], ['setInterval in a component, without clearInterval', 'leak', 'The timer runs on and holds everything the function knows.'], ['The heap is 200 MB, but has been steady for an hour', 'fine', 'A lot, but not a leak. It does not climb.'], ['A Map that stores each search result for ever', 'leak', 'It only ever grows. It needs a limit.'], ['Extra data about elements in a WeakMap', 'fine', 'The entry goes with the element.'], ['A list of all rows that were ever selected, as elements', 'leak', 'Each element holds its whole table. Store ids.']]; let at = 0;
          function draw() { G.put($('.lq-q'), Q[at][0]); G.put($('.lq-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.lq-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.lq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Always ask: who holds it, and how long does that one live?'
      }
    ],
    prereqs: [['closures', 'why a function holds variables'], ['js-dom-events', 'listeners on elements and on window'], ['devtools', 'where the panels are']],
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
      good: ['A leak is memory that is unused but still reachable: listeners on `window`, timers, observers, arrays of detached nodes, caches without a limit.', 'Repeat one action, compare after a collection, compare heap snapshots, read **all** retainers, and give every beginning an end, for example with one `AbortController` per view.'],
      code: { lang: 'js', tags: ['performance', 'memory', 'devtools', 'debugging'], src: "const controller = new AbortController();\nconst { signal } = controller;\nwindow.addEventListener('resize', onResize, { signal });\nconst timer = setInterval(refresh, 10_000);\nsignal.addEventListener('abort', () => clearInterval(timer));\n// when the view closes: controller.abort();" }
    }
  });
})();
