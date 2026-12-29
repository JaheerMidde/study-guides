(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('fiber-concurrent-rendering', {
    schema: 3,
    id: 'fiber-concurrent-rendering',
    track: 'react',
    order: 41,
    verified: '2026-12-29',
    level: 'Hard',
    title: 'How React works inside: Fiber, lanes and concurrent rendering',
    concepts: ['react', 'fiber', 'concurrent rendering', 'internals'],
    goal: 'After this guide you can explain what a fiber is, how React can pause a render, and why this leads to the rule that components must be pure.',
    ask: ['What is a **fiber**, and what does it store?', 'What is the difference between the **render phase** and the **commit phase**?', 'How can React **pause** and go on later?', 'How does it know what is **urgent**?'],
    plain: 'You type into a search field, and a list with ten thousand rows has to be calculated. In old versions of React the letters appeared late. Today they appear at once, although the list takes just as long. How does React do this, if JavaScript can only do one thing at a time?',
    start: {
      know: 'You know render and commit, reconciliation, the event loop, and `useTransition`.',
      need: 'You do not need this to build pages. But it explains many rules that otherwise look arbitrary, and it is a popular question for senior roles. We build a tiny version of it, so that the words become concrete.'
    },
    words: [
      ['Reconciliation', 'React compares the new elements with the last ones and finds out what has to change.'], ['Fiber', 'An object that stands for one component or element, with its state, its effects and links to its neighbours.'], ['Unit of work', 'One fiber: the smallest piece that React works on without a break.'], ['Render phase', 'React calls components and builds the new tree of fibers. Nothing on the page changes. It can be interrupted.'], ['Commit phase', 'React changes the DOM and runs effects. It cannot be interrupted.'], ['Work-in-progress tree', 'The new tree that React is building, next to the current one.'], ['Yielding', 'Giving control back to the browser for a moment, so that it can handle input and paint.'], ['Lane', 'The priority of an update, stored as one bit in a number.'], ['Tearing', 'Two parts of the page show different versions of the same value.']
    ],
    big: [
      'Until React 15, a render was one long recursion. Once started, it had to run to the end, because the call stack cannot be put aside. React 16 replaced the recursion by a loop over objects. That is Fiber.',
      { figure: 'tree' },
      { table: { title: 'Two phases', head: ['', 'Render phase', 'Commit phase'], rows: [['What happens', 'components are called, trees are compared', 'DOM changes, refs, layout effects'], ['Can it be interrupted?', 'yes', 'no'], ['Can it be repeated or thrown away?', 'yes', 'no'], ['What is allowed?', 'only calculating', 'side effects']] } }
    ],
    lesson: [
      { title: 'The problem with recursion', body: [
        { word: ['Reconciliation', 'For a large tree, comparing everything can take 100 ms or more.'] },
        'While JavaScript runs, the browser can neither react to a key nor paint. At 60 pictures per second there are about 16 ms for each one. A recursion of 100 ms therefore swallows six pictures.',
        { play: { id: 'rec', title: 'Try it: a render as a recursion', task: 'Where in this code could you stop after 5 ms and go on later at the same place?', js: 'const tree = { name: \'App\', children: [\n  { name: \'Search\', children: [] },\n  { name: \'List\', children: [{ name: \'Row 1\', children: [] }, { name: \'Row 2\', children: [] }] }\n] };\nfunction render(node, depth = 0) {\n  console.log(\'  \'.repeat(depth) + node.name);\n  node.children.forEach(child => render(child, depth + 1));\n}\nrender(tree);' } },
        { think: { q: 'Your answer?', a: 'Nowhere. The information "where am I, and what comes next?" lies on the call stack of the engine. If the function returns, this information is gone. To pause, React has to keep it in its own objects.' } }
      ] },
      { title: 'A fiber', body: [
        { word: ['Fiber', 'One JavaScript object per component and per element. It has three links instead of a list of children.'] },
        { lines: { title: 'The most important fields', lang: 'js', rows: [
          ['type', 'The component function, or a tag such as "div".'],
          ['stateNode', 'The DOM node, or the instance of a class.'],
          ['child', 'The **first** child.'],
          ['sibling', 'The next one on the same level.'],
          ['return', 'The parent. To this one React **returns** when a branch is finished.'],
          ['memoizedState', 'The hooks of this component, as a linked list in the order of their calls.'],
          ['alternate', 'The same fiber in the other tree.'],
          ['lanes, flags', 'What is waiting to be done, and what has to be changed in the DOM.']
        ] } },
        { think: { q: 'The hooks are a linked list without names. Which rule follows from this?', a: 'Hooks must be called in the same order in every render. React only knows "the first hook, the second hook". If one stands in an `if` and is skipped, all following ones get the state of their neighbour.' } }
      ] },
      { title: 'The walk as a loop', body: [
        { word: ['Unit of work', 'React handles one fiber, and then asks for the next one: first the child, otherwise the sibling, otherwise go up until there is a sibling.'] },
        { play: { id: 'loop', title: 'Try it: a loop instead of a recursion', task: 'Let the loop stop after three fibers, and call it again. Does it go on at the right place?', js: 'const fiber = (name, ...children) => {\n  const f = { name, child: children[0] ?? null, sibling: null, return: null };\n  children.forEach((c, i) => { c.return = f; c.sibling = children[i + 1] ?? null; });\n  return f;\n};\nconst root = fiber(\'App\', fiber(\'Search\'), fiber(\'List\', fiber(\'Row 1\'), fiber(\'Row 2\')));\n\nfunction next(f) {\n  if (f.child) return f.child;               // down\n  while (f) {\n    if (f.sibling) return f.sibling;         // to the side\n    f = f.return;                            // up\n  }\n  return null;                               // finished\n}\nlet work = root;\nwhile (work) {\n  console.log(work.name);\n  work = next(work);\n}' } },
        { stepper: 'walk' },
        { think: { q: 'What is the decisive difference to the recursion?', a: 'The whole progress is in **one variable**: `work`. React can leave the loop at any time, let the browser do something, and call the loop again later. It goes on with exactly this fiber.' } }
      ] },
      { title: 'Pausing', body: [
        { word: ['Yielding', 'React works for about 5 ms, then it looks at the clock. If the time is over, it queues a new task and gives control back.'] },
        { play: { id: 'yield', title: 'Try it: a render with breaks', wait: 900, task: 'Set `SLICE` to 1000. When does the key press get its turn?', js: 'const SLICE = 20;\nlet work = 12;                                  // twelve fibers, 10 ms each\nconst busy = ms => { const end = performance.now() + ms; while (performance.now() < end); };\n\nfunction loop() {\n  const start = performance.now();\n  while (work > 0 && performance.now() - start < SLICE) { busy(10); work--; }\n  if (work > 0) setTimeout(loop);               // a new task: the browser gets its turn\n  else console.log(\'list is finished\');\n}\nloop();\nsetTimeout(() => console.log(\'key press handled, fibers left:\', work > 0 ? \'some\' : \'none\'));' } },
        { think: { q: 'Does the list appear earlier because of the breaks?', a: 'No, even a little later. The total work stays the same. What improves is the time until the page reacts to the person. Concurrent rendering makes nothing faster. It decides what has to wait.' } }
      ] },
      { title: 'Two trees', body: [
        { word: ['Work-in-progress tree', 'React never changes the tree that belongs to the page. It builds a second one, and links each pair of fibers with `alternate`.'] },
        { word: ['Render phase', 'So a half-finished render harms nobody. React can drop it and begin again with newer state.'] },
        { word: ['Commit phase', 'When the new tree is complete, React changes the DOM in one go and makes the new tree the current one. This is one assignment: `root.current = finishedWork`.'] },
        { think: { q: 'Which rule for components follows from "a render can be thrown away and repeated"?', a: 'Components must be **pure**: the same props and state give the same result, and nothing outside is changed while rendering. A request or a counter in the function body could run twice, or for a render that never appears. Side effects belong in handlers and effects.' } }
      ] },
      { title: 'Lanes: what is urgent?', body: [
        { word: ['Lane', 'Each update gets a priority. React keeps them as bits in one number, so many updates can be compared with a single `&`.'] },
        { table: { title: 'From urgent to patient', head: ['Lane', 'Comes from'], rows: [['Sync', 'click, key press, `flushSync`'], ['Continuous input', 'scrolling, moving the mouse'], ['Default', 'timers, network answers'], ['Transition', '`startTransition`, `useDeferredValue`'], ['Idle', 'preparing hidden content']] } },
        { play: { id: 'lanes', title: 'Try it: priorities as bits', task: 'Add a lane `Idle = 0b10000`. Does the choice still work?', js: 'const Sync = 0b0001, Default = 0b0100, Transition = 0b1000;\nlet waiting = 0;\nconst schedule = lane => { waiting |= lane; };\nconst mostUrgent = () => waiting & -waiting;           // the lowest bit that is set\n\nschedule(Transition);\nschedule(Sync);\nwhile (waiting) {\n  const lane = mostUrgent();\n  console.log(lane === Sync ? \'render the input\' : \'render the list\');\n  waiting &= ~lane;\n}' } },
        { word: ['Tearing', 'During a pause, a store outside of React can change. Components rendered before the pause show the old value, later ones the new one.'] },
        { think: { q: 'React is rendering the list as a transition, and the person types another letter. What happens?', a: 'The letter is a sync update. React stops working on the list, renders and commits the input, and then starts the list again with the newest text. The half-finished list was never shown.' } }
      ] }
    ],
    after: [{ demo: 0 }],
    deeper: [
      { title: 'Tearing and external stores', body: [
        'An example: the header shows 3 items from the store, a pause follows, someone adds an item, and the list below shows 4.',
        'State inside React is safe, because each render works with a fixed version. For stores outside there is `useSyncExternalStore`. If the value changes during a render, React repeats this render without breaks. Redux and Zustand use it.'
      ] },
      { title: 'Why the commit is not interrupted', body: [
        'If React paused in the middle of changing the DOM, the browser could paint a page that is half old and half new. So the commit runs to its end. It is usually short, because only real changes are carried out. A commit that inserts thousands of rows is still slow, and only rendering fewer rows helps.'
      ] },
      { title: 'What Suspense has to do with it', body: [
        'If a component is not ready, it throws a promise, or calls `use(promise)`. React stops at this fiber, goes up to the next `Suspense` boundary and renders its fallback. When the promise is fulfilled, React schedules a new render of this part. Without separate fibers, it would have to begin at the top.'
      ] },
      { title: 'The React Compiler', body: [
        'The compiler does not change Fiber. It adds caches to your components at build time, so that unchanged parts return the same elements. For React, the same element means: nothing to do here. So it skips whole branches. The compiler relies on pure components even more than concurrent rendering does.'
      ] }
    ],
    walk: [
      'The heart of a small React: one loop that can be interrupted, and a commit at the end.',
      { code: { label: 'mini-scheduler.js', lang: 'js', src: 'let nextUnit = null;\nlet root = null;\nlet changes = [];\n\nexport function scheduleRender(fiberRoot) {\n  root = fiberRoot;\n  nextUnit = fiberRoot;                 // drops an unfinished render\n  changes = [];\n  queueTask();\n}\n\nfunction workLoop() {\n  const deadline = performance.now() + 5;\n  while (nextUnit && performance.now() < deadline) {\n    nextUnit = performUnit(nextUnit);\n  }\n  if (nextUnit) queueTask();            // not finished: go on in a new task\n  else commit();\n}\n\nfunction performUnit(fiber) {\n  const change = fiber.render();        // must be pure: it may run again\n  if (change) changes.push(change);\n  if (fiber.child) return fiber.child;\n  for (let f = fiber; f; f = f.return) if (f.sibling) return f.sibling;\n  return null;\n}\n\nfunction commit() {\n  changes.forEach(apply => apply());    // all DOM changes without a break\n  root.onCommit?.();\n}\n\nconst channel = new MessageChannel();\nchannel.port1.onmessage = workLoop;\nconst queueTask = () => channel.port2.postMessage(null);', notes: ['**`scheduleRender`** simply overwrites `nextUnit`. That is how an unfinished render is dropped.', '**`changes`** collects the DOM changes. During the render phase, nothing touches the page.', '**`MessageChannel`** and not `setTimeout`: browsers slow down nested timers to 4 ms, but not messages. React uses the same trick.', '**The real React** keeps the priorities, two trees and much more. But the loop looks like this.'] } }
    ],
    mistakes: [
      { wrong: '"The virtual DOM makes React faster than the DOM."', right: 'It lets you describe the page and changes only what differs. Direct changes to the DOM are never slower.' },
      { wrong: '"Concurrent rendering uses several threads."', right: 'It is one thread that takes breaks and changes the order of the work.' },
      { wrong: '"With `startTransition` the calculation is quicker."', right: 'It takes as long as before. The input is just not blocked.' },
      { wrong: 'A side effect in the function body of a component.', right: 'A render may run several times or be dropped. Use a handler or an effect.' }
    ],
    say: [
      'A fiber is an object per component instance. It holds the type, the hooks as a linked list, and pointers to its first child, its sibling and its parent. With these pointers, React walks the tree in a loop instead of a recursion, so it can stop after any fiber.',
      'Work has two phases. The render phase calls components and builds a work-in-progress tree. It can be interrupted, repeated or discarded. The commit phase applies all DOM changes synchronously.',
      'Every update has a lane, that is its priority. A key press interrupts a transition, is rendered and committed first, and the transition starts again with the latest state.',
      'The consequence for my code is that rendering must be pure. And the trade-off is that the total work does not get smaller, only the page stays responsive.'
    ],
    follow: [
      ['What is the difference between Fiber and the virtual DOM?', 'The virtual DOM is the tree of elements that my components return: a description, created again in each render. Fibers are React’s own working objects. They live as long as the component and hold its state.'],
      ['How does reconciliation decide whether to keep a component?', 'By type and position, or by `key` in a list. If the type is the same, the fiber is reused with its state. If not, the whole branch is removed and created again.'],
      ['When is a normal `setState` rendered with breaks?', 'Only if it is a transition or belongs to `useDeferredValue`. All other updates, from a click, a timer or a network answer, are rendered without a break. So I have to mark the slow part myself with `startTransition`.'],
      ['How would you find out what blocks the page?', 'With the Performance panel I look for long tasks, and with the React Profiler for the components that take the time. Then I render less: smaller lists, state further down, memoised parts. A transition is the last step, not the first.']
    ],
    quiz: [
      ['Which three links does a fiber have?', '`child`, `sibling` and `return`.'],
      ['Which phase can be interrupted?', 'The render phase.'],
      ['Why must hooks be called in the same order?', 'They are stored as a list without names.'],
      ['What does a lane express?', 'The priority of an update.'],
      ['What happens to a transition when a key is pressed?', 'It is interrupted, and later started again with the newest state.'],
      ['Which hook protects against tearing?', '`useSyncExternalStore`.']
    ],
    takeaways: [
      'Fiber: a loop over objects instead of a recursion.',
      'Render can be dropped, commit cannot.',
      'Two trees: one on the page, one in progress.',
      'Lanes decide the order.',
      'Therefore: components are pure.'
    ],
    figures: [
      { id: 'tree', viewBox: '0 0 360 190', title: 'Fibers are linked like this', desc: 'App has child Search. Search has sibling List. List has child Row 1, sibling Row 2. Return arrows go up.', caption: 'Each fiber knows only its first child, its next sibling and its parent. That is enough to visit all.',
        svg: `${B(20, 6, 90, 38, 'f-blue', 'App')}${A('M65 46 V72')}${T(92, 64, 'child', 'd-dim d-small d-mid')}${B(20, 76, 90, 38, 'f-green', 'Search')}${A('M112 95 H176')}${T(144, 88, 'sibling', 'd-dim d-small d-mid')}${B(180, 76, 90, 38, 'f-green', 'List')}${A('M196 74 L112 34')}${T(178, 44, 'return', 'd-dim d-small d-mid')}${A('M225 116 V142')}${T(252, 134, 'child', 'd-dim d-small d-mid')}${B(150, 146, 90, 38, 'f-yellow', 'Row 1')}${A('M242 165 H262')}${B(266, 146, 90, 38, 'f-yellow', 'Row 2')}` }
    ],
    steppers: [
      { id: 'walk', viewBox: '0 0 360 130', title: 'Work, pause, go on', desc: 'App, Search, List are done; pause for a key press; Row 1, Row 2; commit.',
        svg: frames([[1, '', 'React begins with App.'], [3, '', 'It goes to the child Search, then to its sibling List.'], [3, 'key press', 'The 5 ms are over. The variable work points to Row 1. The browser handles a key press and paints.'], [5, '', 'In the next task, the loop goes on with Row 1 and Row 2.'], [5, 'commit', 'All fibers are finished. Now React changes the DOM in one go.']].map(([n, x, t]) => [t, `${['App', 'Search', 'List', 'Row 1', 'Row 2'].map((s, i) => B(4 + i * 71, 20, 66, 40, i < n ? 'f-green' : 'f-grey', s)).join('')}${x ? B(110, 80, 140, 40, x === 'commit' ? 'f-yellow' : 'f-purple', x) : ''}`])) }
    ],
    demos: [
      {
        title: 'Urgent and patient work',
        intro: 'The list needs 1 second of work in total. Press the letter button while it is being calculated.',
        markup: `<div class="demo-controls"><label>Mode <select class="fb-m"><option value="0">one long render</option><option value="1">with breaks</option></select></label><button type="button" class="fb-g">Calculate the list</button><button type="button" class="fb-k">Type a letter</button></div><div class="demo-stage"><p>Text: <b class="fb-t"></b></p><progress class="fb-p" max="100" value="0" aria-label="List"></progress></div><p class="demo-readout fb-r" aria-live="polite">Press "Calculate the list", and then type at once.</p>`,
        css: '.fb-p{width:100%}',
        js(root, G) {
          const $ = s => root.querySelector(s); let left = 0, letters = 0;
          const busy = ms => { const end = performance.now() + ms; while (performance.now() < end); };
          function step() { if (!left || !root.isConnected) return; busy(10); left--; $('.fb-p').value = 100 - left; if (left) setTimeout(step); else G.put($('.fb-r'), 'The list is finished.'); }
          $('.fb-g').addEventListener('click', () => { left = 100; $('.fb-p').value = 0; if ($('.fb-m').value === '1') return step(); setTimeout(() => { busy(1000); left = 0; $('.fb-p').value = 100; G.put($('.fb-r'), 'The list is finished. Did your letters appear late?'); }, 30); });
          $('.fb-k').addEventListener('click', e => { letters++; $('.fb-t').textContent += 'abcdefghij'[letters % 10]; const late = Math.round(performance.now() - e.timeStamp); G.put($('.fb-r'), 'The letter waited ' + late + ' ms.'); });
        },
        read: 'With breaks, the list needs at least as long. But each letter waits only some milliseconds.'
      }
    ],
    prereqs: [['virtual-dom-reconciliation-keys', 'how React compares'], ['use-transition-deferred', 'urgent and less urgent updates'], ['rules-of-hooks', 'the order of hooks'], ['event-loop', 'tasks and rendering'], ['output-react', 'render, commit and effects in order']],
    related: ['lightweight-virtual-dom', 'use-transition-deferred', 'virtual-dom-reconciliation-keys', 'inp-5000-filter-optimization', 'react-19-2-activity-compiler', 'output-react'],
    staff: ['Say what you know from the documentation and what is an internal detail that may change.', 'Always finish with the consequence for the code of the team.', 'Name the limit: a transition does not help if one single component takes 200 ms.'],
    sources: [
      ['React Fiber architecture, by Andrew Clark', 'https://github.com/acdlite/react-fiber-architecture'],
      ['React: Render and commit', 'https://react.dev/learn/render-and-commit'],
      ['React: Keeping components pure', 'https://react.dev/learn/keeping-components-pure'],
      ['React 18: What is concurrent React?', 'https://react.dev/blog/2022/03/29/react-v18'],
      ['React: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore']
    ],
    portal: { good: ['A fiber is an object per component with its hooks and links to child, sibling and parent. React walks these in a loop, so it can yield after each unit of work.', 'The render phase builds a work-in-progress tree and can be interrupted or discarded; the commit phase is synchronous. Lanes give priorities. Therefore components must be pure.'], code: { lang: 'js', tags: ['react', 'fiber', 'internals'], src: 'function workLoop() {\n  const deadline = performance.now() + 5;\n  while (work && performance.now() < deadline) work = performUnit(work);\n  if (work) queueTask(workLoop);     // yield, go on later\n  else commit();                     // all DOM changes in one go\n}\nconst next = f => {\n  if (f.child) return f.child;\n  for (; f; f = f.return) if (f.sibling) return f.sibling;\n  return null;\n};' } }
  });
})();
