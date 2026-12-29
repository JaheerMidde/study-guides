(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('js-dom-events', {
    schema: 3,
    id: 'js-dom-events',
    track: 'js',
    order: 7,
    level: 'Easy',
    title: 'DOM events: capture, target and bubble phases, and event delegation',
    concepts: ['dom', 'events', 'delegation', 'propagation'],
    verified: '2026-12-29',
    goal: 'After this guide you can name the exact order in which listeners run, write safe event delegation, and use the methods that stop an event.',
    ask: ['In which **exact order** do capture and bubble listeners run on nested elements, also on the element you clicked?', 'What is the difference between **`event.target`** and **`event.currentTarget`**?', 'How do you write safe **delegation**, and which events does it miss?', 'What do **`preventDefault`**, **`stopPropagation`** and **`stopImmediatePropagation`** each do?'],
    plain: 'You click on a button inside a list. Who hears about it, and in which order?',
    start: {
      know: 'You have read The DOM and events, so you know `addEventListener` and what bubbling is.',
      need: 'This guide goes deeper into the same topic. It is about the details that interviewers ask for.'
    },
    words: [
      ['Propagation', 'The way of an event through the page.'], ['Capture phase', 'The way down, from the window to the target.'], ['Bubble phase', 'The way back up.'], ['Target', 'The element where the event started.'], ['currentTarget', 'The element whose listener is running now.'], ['Delegation', 'One listener on a parent for many children.'], ['Default action', 'What the browser does by itself, for example follow a link.'], ['Passive', 'A promise that the listener will not stop the default action.'],
      ['eventPhase', 'A number that says where the event is at the moment: 1 capture, 2 target, 3 bubble.'],
      ['Path', 'The list of all elements that the event visits. It is fixed before the first listener runs.']
    ],
    big: [
      'A click does not belong to one element alone. The browser first works out the **path**: from the window, through all parents, to the clicked element. Then the event travels along this path, once down and once up.',
      { figure: 'path' },
      'Each listener stands somewhere on this path. If you know the path and the phase, you know the order. And if you know the order, you understand delegation and every "why does my menu not close?" problem.'
    ],
    lesson: [
      {
        title: 'The exact order',
        body: [
          { word: ['Path', 'Before the first listener runs, the browser writes down all elements from the window to the target. This list does not change any more.'] },
          'This is important: if a listener moves or removes an element, the event still visits all stations of the old list.',
          { word: ['Propagation', 'It has three parts: capture, target, bubble.'] },
          { word: ['Capture phase', 'Your listener takes part when you write `{ capture: true }`.'] },
          { word: ['Bubble phase', 'This is the normal case, without any option.'] },
          { play: { id: 'order', title: 'Try it', run: true, height: 210, task: 'Write down the order first. Then press Run and click the button.', html: "<div id=\"box\" style=\"padding:12px;border:2px solid gray\">\n  <button>Click</button>\n</div>\n\n<script>\nconst box = document.querySelector('#box');\nconst button = document.querySelector('button');\n\nbox.addEventListener('click', () => console.log('box, bubble'));\nbox.addEventListener('click', () => console.log('box, capture'), { capture: true });\nbutton.addEventListener('click', () => console.log('button, bubble'));\nbutton.addEventListener('click', () => console.log('button, capture'), { capture: true });\n</script>" } },
          'The rule: all capture listeners from the outside to the inside, then all bubble listeners from the inside to the outside. On one element and in one phase, the order in which you added them counts.',
          'On the clicked element itself, capture also comes before bubble. This was different in old browsers. That is why you find wrong answers on the internet.',
          { think: { q: 'The window, a list and a button each have one capture and one bubble listener. Name the order at a click on the button.', a: 'Capture: window, list, button. Then bubble: button, list, window.' } },
          '**Where is the event at the moment?** The event object can tell you:',
          { word: ['eventPhase', '`event.eventPhase` is 1 on the way down, 2 on the target and 3 on the way up. After the end it is 0.'] },
          { table: { title: 'The values of eventPhase', head: ['Number', 'Name', 'Where'], rows: [['0', '`Event.NONE`', 'Not on the way, for example after an `await`'], ['1', '`Event.CAPTURING_PHASE`', 'Above the target, on the way down'], ['2', '`Event.AT_TARGET`', 'On the target, for capture **and** bubble listeners'], ['3', '`Event.BUBBLING_PHASE`', 'Above the target, on the way up']] } },
          { play: { id: 'phase', title: 'Try it', run: true, height: 170, task: 'Click the button and compare the numbers. Then click on the box beside the button. Why does the box now show 2?', html: "<div id=\"box\" style=\"padding:20px;border:2px solid gray\">\n  <button>Click</button>\n</div>\n\n<script>\nconst box = document.querySelector('#box');\nconst button = document.querySelector('button');\n\nfunction show(event) {\n  console.log(event.currentTarget.tagName, 'phase', event.eventPhase);\n}\n\nbox.addEventListener('click', show, { capture: true });\nbutton.addEventListener('click', show);\nbox.addEventListener('click', show);\n</script>" } },
          'A practical use: `if (event.eventPhase === Event.AT_TARGET)` is true only when the element itself was hit and not one of its children. Most people write `event.target === event.currentTarget`, which means the same. You need this to close a dialog only at a click on its dark background.'
        ]
      },
      {
        title: 'target and currentTarget',
        body: [
          { word: ['Target', '`event.target`. The innermost element that was clicked. It stays the same on the whole way.'] },
          { word: ['currentTarget', '`event.currentTarget`. The element at which the event is at the moment. It changes from station to station.'] },
          { play: { id: 'target', title: 'Try it', run: true, height: 190, task: 'Click on the word "Save", and then beside it on the button. What is different?', html: "<button style=\"padding:16px 40px\"><b>Save</b></button>\n\n<script>\nconst button = document.querySelector('button');\n\nbutton.addEventListener('click', event => {\n  console.log('target:', event.target.tagName, ' currentTarget:', event.currentTarget.tagName);\n});\n</script>" } },
          'A click on the word has the `<b>` as its target, although you wanted to know about the button. This is why `event.target` alone is often wrong.',
          { think: { q: 'You use `event.currentTarget` after an `await`, and it is `null`. Why?', a: 'It is valid only while the listener is running. After the `await`, the event has finished its way. Store it in a variable first.' } }
        ]
      },
      {
        title: 'Safe delegation',
        body: [
          { word: ['Delegation', 'The list listens, and you find out which row was meant.'] },
          { lines: { lang: 'js', rows: [
            ["list.addEventListener('click', event => {", 'One listener for all rows.'],
            ["  const row = event.target.closest('[data-id]');", 'From the clicked element upwards: the first one with `data-id`.'],
            ['  if (!row || !list.contains(row)) return;', 'Nothing found, or found outside of the list? Then stop.'],
            ['  open(row.dataset.id);', '`dataset.id` reads the attribute `data-id`.'],
            ['});', 'The end.']
          ] } },
          { figure: 'closest' },
          'Why the check with `contains`? `closest` does not stop at the list. If the list itself stands in an element with `data-id`, `closest` would find this one, and you would open the wrong thing.',
          { play: { id: 'deleg', title: 'Try it', run: true, height: 220, task: 'Click on all three rows. Then delete the part with `contains` and click on the last one again.', html: "<div data-id=\"OUTSIDE\">\n  <ul style=\"padding:10px;border:2px solid gray\">\n    <li data-id=\"1\">First <b>row</b></li>\n    <li data-id=\"2\">Second row</li>\n    <li>A row without an id</li>\n  </ul>\n</div>\n\n<script>\nconst list = document.querySelector('ul');\n\nlist.addEventListener('click', event => {\n  const row = event.target.closest('[data-id]');\n  if (!row || !list.contains(row)) return;\n  console.log('open', row.dataset.id);\n});\n</script>" } },
          { think: { q: 'What are the advantages of delegation?', a: 'New rows work at once. You need only one listener and not a thousand. And when you remove the list, you have only one to clean up.' } }
        ]
      },
      {
        title: 'Events that do not bubble',
        body: [
          'A few events reach only their target. A listener on the parent does not hear them:',
          { table: { title: 'Use this one for delegation', head: ['Does not bubble', 'Bubbles'], rows: [['`focus`', '`focusin`'], ['`blur`', '`focusout`'], ['`mouseenter`', '`mouseover`'], ['`mouseleave`', '`mouseout`'], ['`load`, `error` of an image', 'Nothing. Use a capture listener.']] } },
          'There is a trick: **every** event has a capture phase, also those that do not bubble. So `form.addEventListener(\'focus\', show, { capture: true })` works.',
          { think: { q: 'A form has 20 fields. You want to show a help text for the active field, with one listener. How?', a: 'Listen for `focusin` on the form, and look at `event.target`.' } }
        ]
      },
      {
        title: 'Three ways to stop',
        body: [
          { table: { title: 'They do different things', head: ['Method', 'What it stops'], rows: [['`preventDefault()`', 'What the **browser** would do. The event goes on.'], ['`stopPropagation()`', 'The way to **other elements**. The other listeners on this element still run.'], ['`stopImmediatePropagation()`', 'Everything that comes after, also on **this** element.']] } },
          { word: ['Default action', 'A link opens a page, a checkbox changes, a form is sent. `event.defaultPrevented` tells you whether somebody has stopped it.'] },
          { demo: 0 },
          '`stopPropagation()` is needed less often than you think, and it causes hidden mistakes. Example: a menu closes when you click anywhere on the page. If one button stops the event, `document` never hears about this click. So the menu stays open.',
          { think: { q: 'A card is a large link. In it there is a button "Like". A click on the button should not follow the link. What do you do?', a: 'Best: do not put the button inside the link. A link must not contain a button. Place it next to the link with CSS.' } }
        ]
      },
      {
        title: 'Options for a listener',
        body: [
          'The third argument of `addEventListener` is an object with options:',
          { lines: { lang: 'js', rows: [
            ['{ capture: true }', 'Listen on the way down.'],
            ['{ once: true }', 'Run one time, and then remove the listener.'],
            ['{ passive: true }', 'I will not call `preventDefault()`.'],
            ['{ signal: controller.signal }', 'Remove the listener when `controller.abort()` is called.']
          ] } },
          { word: ['Passive', 'With `touchmove` and `wheel`, the browser would otherwise have to wait: maybe your code stops the scrolling. With `passive`, it can scroll at once.'] },
          'To remove a listener, you need the **same** function and the same `capture` value. So an arrow function written directly in the call cannot be removed. With a signal you do not have this problem.',
          { think: { q: 'Why does `el.removeEventListener(\'click\', () => save())` remove nothing?', a: 'This arrow function is a new one. It only looks the same as the one that you added.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The order of different events', body: [
        'A click with the mouse gives several events: `pointerdown`, `mousedown`, `pointerup`, `mouseup`, `click`. When another field had the focus, `blur` comes directly after `mousedown`. So a list of suggestions can close **before** the click arrives. Use `mousedown` with `preventDefault()` there.'
      ] },
      { title: 'click works with the keyboard too', body: [
        'On a real `<button>`, Enter and Space give a `click`. On a `<div>` they do not. This is one more reason to use a button.'
      ] },
      { title: 'Shadow DOM', body: [
        'Web components can hide their inside. Outside of the component, `event.target` is then the component itself. `event.composedPath()` shows the whole path, if the component allows it.'
      ] },
      { title: 'Events that you create yourself', body: [
        '`el.dispatchEvent(new CustomEvent(\'saved\', { bubbles: true, detail: { id: 7 } }))` sends your own event. It does not bubble by itself. You must say so with `bubbles: true`.'
      ] }
    ],
    walk: [
      'A menu that opens with a button and closes at a click outside or with Escape. Everything from this guide comes together here:',
      { code: { label: 'menu.js', lang: 'js', src: "const button = document.querySelector('#open');\nconst menu = document.querySelector('#menu');\nlet controller;\n\nbutton.addEventListener('click', () => (menu.hidden ? open() : close()));\n\nfunction open() {\n  menu.hidden = false;\n  controller = new AbortController();\n  const { signal } = controller;\n\n  document.addEventListener('click', event => {\n    if (menu.contains(event.target) || button.contains(event.target)) return;\n    close();\n  }, { signal });\n\n  document.addEventListener('keydown', event => {\n    if (event.key === 'Escape') { close(); button.focus(); }\n  }, { signal });\n}\n\nfunction close() {\n  menu.hidden = true;\n  controller.abort();\n}", notes: [
        '**The listener on `document`** hears every click, because it bubbles up.',
        '**The check with `contains`** ignores clicks in the menu and on the button. So nobody needs `stopPropagation`.',
        '**One signal** removes both listeners when the menu closes.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', run: true, height: 200, task: 'Each cell has a `data-colour`. With **one** listener on the table, show the colour of the clicked cell in the paragraph.', html: "<table border=\"1\" cellpadding=\"12\">\n  <tr><td data-colour=\"red\">1</td><td data-colour=\"green\">2</td></tr>\n  <tr><td data-colour=\"blue\">3</td><td>none</td></tr>\n</table>\n<p>Click a cell.</p>\n\n<script>\nconst table = document.querySelector('table');\nconst output = document.querySelector('p');\n\n// your code\n</script>", solution: "<table border=\"1\" cellpadding=\"12\">\n  <tr><td data-colour=\"red\">1</td><td data-colour=\"green\">2</td></tr>\n  <tr><td data-colour=\"blue\">3</td><td>none</td></tr>\n</table>\n<p>Click a cell.</p>\n\n<script>\nconst table = document.querySelector('table');\nconst output = document.querySelector('p');\n\ntable.addEventListener('click', event => {\n  const cell = event.target.closest('[data-colour]');\n  if (!cell || !table.contains(cell)) return;\n  output.textContent = cell.dataset.colour;\n});\n</script>" } }
    ],
    mistakes: [
      { wrong: 'On the target, the listeners run in the order in which they were added.', right: 'In current browsers, capture runs before bubble there too.' },
      { wrong: 'Using `event.target` directly for delegation.', right: 'It can be an icon in the button. Use `closest`.' },
      { wrong: 'Delegation with `focus` or `mouseenter`.', right: 'They do not bubble. Use `focusin` or `mouseover`.' },
      { wrong: '`stopPropagation()` so that the link does not open.', right: 'For that you need `preventDefault()`.' },
      { wrong: 'Removing a listener with a new arrow function.', right: 'Keep the function in a variable, or use a signal.' }
    ],
    say: [
      'An event first goes down from the window to the target. That is the capture phase. Then it goes up again. Listeners run in the bubble phase by default, and with capture true on the way down. On the target too, capture comes before bubble.',
      'target is where the event started, and currentTarget is where the running listener is. For delegation I use closest from the target and check with contains that the element found is inside my list.',
      'preventDefault stops the browser, stopPropagation stops the way to other elements, and stopImmediatePropagation also stops the remaining listeners on the same element. I avoid stopping events, because it breaks code elsewhere, for example menus that close at an outside click.'
    ],
    follow: [
      ['Why does my menu not close when I click a certain button?', 'Probably this button calls `stopPropagation`, so `document` does not hear the click. I remove it and check with `contains` in the listener of the menu.'],
      ['When do you not use delegation?', 'With a single element, with events that do not bubble, and with very frequent events such as `pointermove`.'],
      ['What does a listener that returns `false` do?', 'With `addEventListener`, nothing. Only in the old form `onclick="return false"` does it stop the default action.'],
      ['How does React handle events?', 'It registers its listeners at the root of the app and uses delegation itself. `onClick` runs in the bubble phase, and there is also `onClickCapture`.'],
      ['What does `event.eventPhase` tell you?', 'Where the event is: 1 on the way down, 2 on the target, 3 on the way up. On the target it is 2 for both kinds of listeners.'],
      ['A capture listener removes the clicked button from the page. Do the bubble listeners of its old parents still run?', 'Yes. The path is fixed before the first listener runs.']
    ],
    quiz: [
      ['Window, list and button each have a capture listener. In which order do they run?', 'Window, list, button.'],
      ['Which property is the element with the listener?', '`event.currentTarget`.'],
      ['Why `closest` and not `event.target`?', 'The click can be on an icon or a text inside the element that you want.'],
      ['Which event do you use in place of `focus` for delegation?', '`focusin`.'],
      ['Which method also stops the other listeners on the same element?', '`stopImmediatePropagation()`.'],
      ['How do you remove several listeners at once?', 'With the `signal` of an `AbortController`.'],
      ['Which number has `event.eventPhase` on the clicked element?', '2, `Event.AT_TARGET`.'],
      ['How do you find out whether the background itself was clicked and not something in it?', '`event.target === event.currentTarget`.']
    ],
    takeaways: [
      'Down (capture), target, up (bubble). On the target, capture comes first too.',
      '`target` is where it started, `currentTarget` is where the listener is.',
      'Delegation: `closest`, and then the check with `contains`.',
      '`focus`, `blur`, `mouseenter` and `mouseleave` do not bubble.',
      '`preventDefault` stops the browser, `stopPropagation` the way.',
      'Remove listeners with a signal.',
      'The path is fixed before the first listener runs. `eventPhase` says where the event is now.'
    ],
    figures: [
      {
        id: 'path', viewBox: '0 0 360 250', title: 'The order at a click on the button',
        desc: 'Three boxes: window, list, button. On the left the numbers 1, 2 and 3 on the way down. On the right the numbers 4, 5 and 6 on the way up.',
        caption: '1 to 3 are the capture listeners, 4 to 6 the bubble listeners.',
        svg: `${B(100, 14, 160, 50, 'f-grey', 'window')}${B(100, 94, 160, 50, 'f-blue', 'list')}${B(100, 174, 160, 50, 'f-yellow', 'button')}${[1, 2, 3].map(n => T(72, 45 + (n - 1) * 80, String(n), 'd-bold d-mid')).join('')}${[6, 5, 4].map((n, i) => T(288, 45 + i * 80, String(n), 'd-bold d-mid')).join('')}${A('M46 24 V214')}${A('M314 214 V24')}${T(46, 240, 'capture', 'd-dim d-small d-mid')}${T(314, 240, 'bubble', 'd-dim d-small d-mid')}`
      },
      {
        id: 'closest', viewBox: '0 0 360 170', title: 'closest goes up, contains checks',
        desc: 'The click is on a b element. closest goes up to the li with data-id 1. This element is inside the list, so it is accepted.',
        caption: 'From the clicked element up to the row. The row must be inside the list.',
        svg: `<rect class="f-grey" x="8" y="8" width="344" height="154" rx="10"/>${T(28, 34, 'ul', 'd-bold')}<rect class="f-green" x="28" y="48" width="304" height="98" rx="10"/>${T(48, 76, 'li data-id="1"', 'd-bold')}${B(210, 84, 100, 48, 'f-yellow', 'b', 'click')}${A('M206 108 H160 V84')}${T(120, 122, 'closest', 'd-text d-mid')}`
      }
    ],
    demos: [
      {
        title: 'Which listeners still run?',
        intro: 'A link is in a list. The link has two listeners, A and B, and the list has one. Choose what A calls.',
        markup: `<div class="demo-controls"><label>A calls <select class="st-s"><option value="0">nothing</option><option value="1">preventDefault()</option><option value="2">stopPropagation()</option><option value="3">stopImmediatePropagation()</option></select></label></div><div class="demo-stage"><p>A on the link: <b>runs</b></p><p>B on the link: <b class="st-b"></b></p><p>Listener on the list: <b class="st-l"></b></p><p>The browser opens the page: <b class="st-p"></b></p></div><p class="demo-readout st-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const R = [['runs', 'runs', 'yes', 'Nothing is stopped.'], ['runs', 'runs', 'no', 'Only the browser is stopped. All listeners run.'], ['runs', 'does not run', 'yes', 'The event does not go up to the list. But the page still opens!'], ['does not run', 'does not run', 'yes', 'B is stopped too, although it is on the same element. The page still opens.']];
          function draw() { const r = R[$('.st-s').value]; G.put($('.st-b'), r[0]); G.put($('.st-l'), r[1]); G.put($('.st-p'), r[2]); G.put($('.st-r'), r[3]); }
          $('.st-s').addEventListener('change', draw); draw();
        },
        read: 'Only `preventDefault()` stops the browser. The other two only change who hears about the event.'
      }
    ],
    prereqs: [['dom-events', 'listeners, bubbling and a first delegation'], ['js-basics', 'functions'], ['js-objects-arrays', 'reading properties']],
    related: ['dom-events', 'event-delegation-helper', 'this-rules', 'event-loop', 'accessibility-basics'],
    staff: [
      'Treat every `stopPropagation` as a page-wide change and search for listeners that depend on bubbling.',
      'Fix the listener that acts wrongly rather than silencing the event.',
      'Check the framework\'s own delegation before mixing it with raw listeners.',
      'Remove listeners when a feature goes away, with a signal.'
    ],
    sources: [
      ['DOM Standard: dispatching events', 'https://dom.spec.whatwg.org/#dispatching-events'],
      ['MDN: EventTarget: addEventListener()', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['MDN: Event bubbling', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling'],
      ['MDN: Event: composedPath()', 'https://developer.mozilla.org/en-US/docs/Web/API/Event/composedPath'],
      ['MDN: Element: button, clicking and focus', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button'],
      ['MDN: Event: eventPhase', 'https://developer.mozilla.org/en-US/docs/Web/API/Event/eventPhase']
    ],
    portal: {
      good: ['Capture listeners run from `window` down, bubble listeners from the target up. On the target, capture runs first. `target` is where it began, `currentTarget` is where your listener is.', 'Delegate with `closest` plus `contains`, use `focusin` or capture for events that do not bubble, and avoid `stopPropagation` because it breaks listeners elsewhere.'],
      code: { lang: 'js', tags: ['dom', 'events', 'delegation', 'propagation'], src: "list.addEventListener('click', event => {\n  const row = event.target.closest('[data-id]');\n  if (!row || !list.contains(row)) return;\n  open(row.dataset.id);\n});" }
    }
  });
})();
