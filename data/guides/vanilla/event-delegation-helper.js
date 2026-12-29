(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('event-delegation-helper', {
    schema: 3,
    id: 'event-delegation-helper',
    track: 'vanilla',
    order: 4,
    level: 'Easy',
    title: 'Event Delegation Helper',
    concepts: ['dom', 'events', 'performance', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a small helper that handles events for a whole list, and explain every check in it.',
    ask: ['Write `delegate(root, type, selector, handler)` that returns a function to **remove** it.', 'Why is `event.target.matches(selector)` not enough?', 'Why must the match be checked to be **inside** `root`?', 'Which events **do not bubble**, and what other limits does delegation have?'],
    plain: 'How do I write a function with which one listener handles all buttons in a list, also the ones that come later?',
    start: {
      know: 'You know `addEventListener`, and you know that a click bubbles up from the button to its parents.',
      need: 'We begin with a version that has mistakes, and repair one after the other. That is also a good way to work in an interview.'
    },
    words: [
      ['Delegation', 'One listener on the parent does the work for all children.'], ['Root', 'The parent on which the listener is registered.'], ['Selector', 'A CSS text that says which children are meant.'], ['matches', 'Does this element fit the selector?'], ['closest', 'The nearest element upwards that fits the selector.'], ['contains', 'Is this element inside the other one?'], ['Handler', 'Your function that runs at the event.'], ['Unsubscribe', 'Removing the listener again.'],
      ['Bubbling', 'After the element itself, the event visits all its parents, up to the page.']
    ],
    big: [
      'You want to use it like this: "in this list, at a click on a delete button, run this function".',
      { code: { label: 'how it should be used', lang: 'js', src: "const stop = delegate(list, 'click', '.delete', (event, button) => {\n  button.closest('li').remove();\n});\n\nstop(); // removes the listener again" } },
      'The helper registers **one** listener on the list. At each click it has to answer a question: was one of the wanted elements clicked, and which one?',
      { figure: 'question' }
    ],
    lesson: [
      {
        title: 'The first version',
        body: [
          'Look at what happens at a click on a button in a list. The browser first works out the **path**: button, `li`, `ul`, `body`, `html`, document, window. This path is fixed before the first listener runs.',
          { word: ['Bubbling', 'The event starts at the button and then goes up this path. At each stop, the listeners that are registered there run. So the `ul` hears about every click below it.'] },
          'Two properties of the event tell you where you are. `event.target` is where it **began**, and stays the same. `event.currentTarget` is where it is **now**, the element with the listener. The whole helper lives on this difference.',
          { word: ['Delegation', 'It works because most events bubble up.'] },
          { word: ['Root', 'In our example the `<ul>`. It must exist when you call the helper. The children may come later.'] },
          { word: ['Handler', 'It gets the event.'] },
          { lines: { lang: 'js', rows: [
            ['function delegate(root, type, selector, handler) {', 'Four values: where, which event, which children, what to do.'],
            ['  root.addEventListener(type, event => {', 'One listener on the root.'],
            ['    if (event.target.matches(selector)) {', 'Does the clicked element fit?'],
            ['      handler(event);', 'Then run your function.'],
            ['    }', 'The end of the check.'],
            ['  });', 'The end of the listener.'],
            ['}', 'The end.']
          ] } },
          { word: ['matches', '`el.matches(\'.delete\')` gives true or false.'] },
          { word: ['Selector', 'The same texts as in CSS: `.delete`, `button`, `[data-id]`.'] },
          { play: { id: 'v1', title: 'Try it', run: true, height: 170, task: 'Click on the word "Delete", and then on the cross next to it. Only one of them works.', html: "<ul>\n  <li>Row 1 <button class=\"delete\">Delete <b>✕</b></button></li>\n</ul>\n\n<script>\nfunction delegate(root, type, selector, handler) {\n  root.addEventListener(type, event => {\n    if (event.target.matches(selector)) {\n      handler(event);\n    }\n  });\n}\n\ndelegate(document.querySelector('ul'), 'click', '.delete', event => {\n  console.log('clicked', event.target.tagName);\n});\n</script>" } },
          { think: { q: 'Why does the click on the cross do nothing?', a: '`event.target` is the `<b>` there, and `<b>` does not have the class `delete`. The button is only its parent.' } }
        ]
      },
      {
        title: 'Going up with closest',
        body: [
          { word: ['closest', 'It checks the element itself first, then its parent, and so on. If nothing fits, it gives `null`.'] },
          { lines: { lang: 'js', rows: [
            ['const match = event.target.closest(selector);', 'The clicked element, or the nearest parent that fits.'],
            ['if (!match) return;', 'Nothing found: the click was somewhere else.'],
            ['handler(event, match);', 'Give the found element to your function. You need it nearly always.']
          ] } },
          { play: { id: 'v2', title: 'Try it', run: true, height: 170, task: 'Now both places work. Click on "Row 1" too. Why does nothing happen there?', html: "<ul>\n  <li>Row 1 <button class=\"delete\">Delete <b>✕</b></button></li>\n</ul>\n\n<script>\nfunction delegate(root, type, selector, handler) {\n  root.addEventListener(type, event => {\n    const match = event.target.closest(selector);\n    if (!match) return;\n    handler(event, match);\n  });\n}\n\ndelegate(document.querySelector('ul'), 'click', '.delete', (event, button) => {\n  console.log('clicked', button.tagName);\n});\n</script>" } },
          { think: { q: 'Why does the handler get `match` as a second value? It could look for it itself.', a: 'It could. But then everybody would have to write `closest` again, and that is exactly the work that the helper should do.' } },
          'How does `closest` work inside? It is a short loop. If you can write it, you have understood it:',
          { lines: { title: 'closest, written by hand', lang: 'js', rows: [
            ['function closest(el, selector) {', 'Where to begin, and what to look for.'],
            ['  while (el) {', 'As long as there is still an element.'],
            ['    if (el.matches(selector)) return el;', 'Does it fit? Then finished. The first one checked is the element **itself**.'],
            ['    el = el.parentElement;', 'Otherwise one step up. Above `html` this is `null`, and the loop ends.'],
            ['  }', 'The end of the loop.'],
            ['  return null;', 'Nothing on the whole way up.'],
            ['}', 'The end.']
          ] } },
          'You also see why it does not stop at our list: nothing in this loop knows about it.'
        ]
      },
      {
        title: 'Staying inside the root',
        body: [
          '`closest` does not stop at the root. It goes up to the top of the page. This can find the wrong element:',
          { figure: 'outside' },
          { word: ['contains', '`root.contains(match)` is true when `match` is inside the root, or is the root itself.'] },
          { lines: { lang: 'js', rows: [
            ['if (!match || !root.contains(match)) return;', 'Nothing found, or found outside: stop.']
          ] } },
          { play: { id: 'v3', title: 'Try it', run: true, height: 200, task: 'Click on "No card here". It finds the outer card. Then add the check with `contains`.', html: "<div class=\"card\" data-name=\"OUTER\">\n  <section id=\"root\" style=\"padding:10px;border:2px solid gray\">\n    <p class=\"card\" data-name=\"inner\">A card</p>\n    <p>No card here</p>\n  </section>\n</div>\n\n<script>\nfunction delegate(root, type, selector, handler) {\n  root.addEventListener(type, event => {\n    const match = event.target.closest(selector);\n    if (!match) return;\n    handler(event, match);\n  });\n}\n\ndelegate(document.querySelector('#root'), 'click', '.card', (event, card) => {\n  console.log(card.dataset.name);\n});\n</script>", solution: "<div class=\"card\" data-name=\"OUTER\">\n  <section id=\"root\" style=\"padding:10px;border:2px solid gray\">\n    <p class=\"card\" data-name=\"inner\">A card</p>\n    <p>No card here</p>\n  </section>\n</div>\n\n<script>\nfunction delegate(root, type, selector, handler) {\n  root.addEventListener(type, event => {\n    const match = event.target.closest(selector);\n    if (!match || !root.contains(match)) return;\n    handler(event, match);\n  });\n}\n\ndelegate(document.querySelector('#root'), 'click', '.card', (event, card) => {\n  console.log(card.dataset.name);\n});\n</script>" } },
          { think: { q: 'What if the root itself fits the selector?', a: '`root.contains(root)` is true, so it counts as a match. If you do not want that, also check `match !== root`.' } }
        ]
      },
      {
        title: 'Removing it again',
        body: [
          { word: ['Unsubscribe', 'The helper returns a function. When you call it, the listener is gone.'] },
          { lines: { lang: 'js', rows: [
            ['const listener = event => { … };', 'Give the function a name. You need the **same** one for removing.'],
            ['root.addEventListener(type, listener, options);', 'Pass on the options too, for example `{ passive: true }`.'],
            ['return () => root.removeEventListener(type, listener, options);', 'A function that removes it. It remembers everything in a closure.']
          ] } },
          'With the options, the helper also understands a signal: `delegate(list, \'click\', \'.delete\', fn, { signal })`. You get this without writing anything for it.',
          { think: { q: 'Why does the helper return a function and not the listener itself?', a: 'Then the caller does not have to know the root, the type and the options again. One call is enough: `stop()`.' } }
        ]
      },
      {
        title: 'What delegation cannot do',
        body: [
          { table: { title: 'The limits', head: ['Situation', 'What happens', 'What helps'], rows: [['`focus`, `blur`', 'They do not bubble', '`focusin`, `focusout`'], ['`mouseenter`, `mouseleave`', 'They do not bubble', '`mouseover`, `mouseout`'], ['A child calls `stopPropagation()`', 'The root hears nothing', 'Remove the stop'], ['A disabled button', 'There is no click', 'Nothing. This is right.'], ['`pointermove`', 'Very many calls', 'A listener directly on the element']] } },
          { demo: 0 },
          { think: { q: 'You want to delegate `mouseenter` for all rows. What do you do?', a: 'Use `mouseover`. But it also fires when the mouse moves inside the row. Check with `event.relatedTarget` whether the mouse came from outside.' } },
          'The answer to this question deserves some code, because it is asked often. `event.relatedTarget` is the element that the mouse **came from**:',
          { play: { id: 'enter', title: 'Try it: mouseenter for all rows', run: true, height: 170, task: 'Move the mouse into a row and then onto the bold word in it. It is reported only once per row. Then remove the second check.', html: "<ul>\n  <li>Row 1 <b>bold</b></li>\n  <li>Row 2 <b>bold</b></li>\n</ul>\n\n<script>\ndocument.querySelector('ul').addEventListener('mouseover', event => {\n  const row = event.target.closest('li');\n  if (!row) return;\n  if (row.contains(event.relatedTarget)) return;   // was already inside this row\n  console.log('entered', row.firstChild.textContent);\n});\n</script>" } },
          'On a phone there is no mouse. So nothing important may depend on it, whatever listener you use.'
        ]
      },
      {
        title: 'Why not one listener per button?',
        body: [
          'This question nearly always comes. A good answer names both sides:',
          { table: { title: 'Comparing', head: ['', 'One per button', 'Delegation'], rows: [['New rows', 'Need a new listener', 'Work at once'], ['1000 rows', '1000 listeners', 'One'], ['Cleaning up', 'Each one', 'One'], ['Easy to read', 'Very', 'You must look at the parent']] } },
          'With three fixed buttons, normal listeners are simpler. With a list that changes, delegation is better.',
          { think: { q: 'Do you need this helper in React?', a: 'Hardly ever. You write `onClick` on each button, and React uses delegation internally. The helper is for plain DOM code.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The target can be a text', body: [
        'In rare cases `event.target` is not an element, for example the `document` itself. It has no `closest`, and you get an error. With `event.target.closest?.(selector)` you are safe.'
      ] },
      { title: 'Nested matches', body: [
        'If two elements that fit are inside each other, the helper calls your function only for the inner one. If you want both, continue in a loop with `match.parentElement?.closest(selector)`.'
      ] },
      { title: 'Shadow DOM', body: [
        'For a listener outside a web component, `event.target` is the component and not the button inside it. So `closest` does not find the button. The component should send an event of its own.'
      ] },
      { title: 'this in the handler', body: [
        'With a normal listener, `this` is the element. If your helper should work the same way, call the function with `handler.call(match, event, match)`. Then it works for people who use `this` and for those who use the parameter.'
      ] }
    ],
    walk: [
      'The finished helper. Every line has a reason that you can name now:',
      { code: { label: 'delegate.js', lang: 'js', src: "function delegate(root, type, selector, handler, options) {\n  const listener = event => {\n    const match = event.target.closest?.(selector);\n    if (!match || !root.contains(match)) return;\n    handler.call(match, event, match);\n  };\n  root.addEventListener(type, listener, options);\n  return () => root.removeEventListener(type, listener, options);\n}", notes: [
        '**`closest`** finds the button also when an icon inside it was clicked.',
        '**`contains`** makes sure that the element belongs to our list.',
        '**`handler.call`** sets `this`, and passes the found element.',
        '**The returned function** cleans up.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', run: true, height: 200, task: 'Write `delegate`. Then "Delete" should work for old and new rows, and after "Stop" nothing should happen any more.', html: "<button id=\"add\">Add row</button> <button id=\"stop\">Stop</button>\n<ul><li>Row 1 <button class=\"delete\">Delete</button></li></ul>\n\n<script>\nfunction delegate(root, type, selector, handler, options) {\n  // your code\n  return () => {};\n}\n\nconst list = document.querySelector('ul');\nconst stop = delegate(list, 'click', '.delete', (event, button) => button.closest('li').remove());\nlet n = 1;\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  n++;\n  const li = list.lastElementChild?.cloneNode(true);\n  if (!li) return;\n  li.firstChild.textContent = 'Row ' + n + ' ';\n  list.append(li);\n});\ndocument.querySelector('#stop').addEventListener('click', stop);\n</script>", solution: "<button id=\"add\">Add row</button> <button id=\"stop\">Stop</button>\n<ul><li>Row 1 <button class=\"delete\">Delete</button></li></ul>\n\n<script>\nfunction delegate(root, type, selector, handler, options) {\n  const listener = event => {\n    const match = event.target.closest?.(selector);\n    if (!match || !root.contains(match)) return;\n    handler.call(match, event, match);\n  };\n  root.addEventListener(type, listener, options);\n  return () => root.removeEventListener(type, listener, options);\n}\n\nconst list = document.querySelector('ul');\nconst stop = delegate(list, 'click', '.delete', (event, button) => button.closest('li').remove());\nlet n = 1;\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  n++;\n  const li = list.lastElementChild?.cloneNode(true);\n  if (!li) return;\n  li.firstChild.textContent = 'Row ' + n + ' ';\n  list.append(li);\n});\ndocument.querySelector('#stop').addEventListener('click', stop);\n</script>" } }
    ],
    mistakes: [
      { wrong: 'Checking with `event.target.matches(selector)`.', right: 'A click on an icon in the button is missed. Use `closest`.' },
      { wrong: 'Forgetting `contains`.', right: '`closest` can find an element outside of the root.' },
      { wrong: 'Giving the handler only the event.', right: 'Pass the found element too. `event.target` can be the icon.' },
      { wrong: 'Offering no way to remove the listener.', right: 'Return a function that removes it, and accept a signal.' },
      { wrong: 'Using it for `focus`.', right: 'It does not bubble. Use `focusin`.' }
    ],
    say: [
      'I register one listener on the parent. At an event I go up from the target with closest and look for the first element that fits the selector. matches alone is not enough, because the click can be on an icon inside the button.',
      'Then I check with contains that the element found is inside my root, because closest goes up to the top of the page. I pass the event and the element to the handler.',
      'The helper returns a function that removes the listener, and passes on options such as a signal. Its limits are events that do not bubble, and code that stops the event on its way.'
    ],
    follow: [
      ['What if two delegated listeners fit the same click?', 'Both run, in the order in which they were added, when they are on the same root.'],
      ['How would you test this function?', 'I create a small list, click on a child, on an icon in it, beside it, and on an element outside. Then I remove the listener and click again.'],
      ['Is delegation really faster?', 'It needs less time for setting up and less memory with many rows. A single click takes about the same time. The greater benefit is simpler code for new rows.'],
      ['How would you handle several selectors?', 'I call the helper several times, or use a list in the selector: `.edit, .delete`.'],
      ['What is the difference between `target` and `currentTarget`?', '`target` is where the event began, for example an icon. `currentTarget` is the element whose listener is running, here the root.'],
      ['Can you write `closest` yourself?', 'A loop: check with `matches`, otherwise go to `parentElement`, until something fits or nothing is left. Then `null`.']
    ],
    quiz: [
      ['What does `closest` check first?', 'The element itself. Then it goes up.'],
      ['Why does the helper need `contains`?', 'Because `closest` can go beyond the root.'],
      ['What should the helper return?', 'A function that removes the listener.'],
      ['Do new rows work without a new call?', 'Yes. The listener is on the parent.'],
      ['Which event do you use in place of `blur`?', '`focusout`.'],
      ['Why does the listener need a name of its own?', '`removeEventListener` needs exactly the same function.'],
      ['What does `event.currentTarget` give in our helper?', 'The root, because the listener is registered there.']
    ],
    takeaways: [
      'One listener on the parent, for all children.',
      '`closest` finds the element, `contains` checks the border.',
      'Give the found element to the handler.',
      'Return a function for removing.',
      'Know the limits: events that do not bubble, and `stopPropagation`.'
    ],
    figures: [
      {
        id: 'question', viewBox: '0 0 360 200', title: 'What the helper does at a click',
        desc: 'The click arrives at the list. The helper asks: is there a fitting element? If no, nothing happens. If yes, the handler gets the event and the element.',
        caption: 'One listener, one question, and then your function.',
        svg: `${B(110, 8, 140, 40, 'f-blue', 'click')}${A('M180 50 V72')}${B(60, 76, 240, 44, 'f-yellow', 'a fitting element?')}${A('M120 122 L90 148')}${A('M240 122 L270 148')}${B(20, 152, 140, 42, 'f-grey', 'no', 'do nothing')}${B(200, 152, 140, 42, 'f-green', 'yes', 'run the handler')}`
      },
      {
        id: 'outside', viewBox: '0 0 360 190', title: 'closest goes too far',
        desc: 'Outside a card, in it the root, in it a text without a card. From the text, closest goes up over the border of the root and finds the outer card.',
        caption: 'The outer card fits the selector, but it does not belong to our list.',
        svg: `<rect class="f-red" x="6" y="6" width="348" height="178" rx="10"/>${T(24, 32, '.card (outside)', 'd-bold')}<rect class="f-grey" x="40" y="54" width="280" height="116" rx="10"/>${T(58, 80, 'root', 'd-bold')}${B(70, 104, 130, 46, 'f-blue', 'clicked')}${A('M204 127 H260 V38')}${T(290, 118, 'closest', 'd-text d-mid')}`
      }
    ],
    demos: [
      {
        title: 'Does delegation work here?',
        intro: 'Choose an event and see whether a listener on the parent hears it.',
        markup: `<div class="demo-controls"><label>Event <select class="ev-s"></select></label></div><div class="demo-stage"><p>Bubbles: <b class="ev-b"></b></p></div><p class="demo-readout ev-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const E = [['click', 'yes', 'Works. On a disabled button there is no click at all.'], ['input', 'yes', 'Works, for example for all fields of a form.'], ['submit', 'yes', 'Works. The target is the form.'], ['focus', 'no', 'Use focusin.'], ['blur', 'no', 'Use focusout.'], ['mouseenter', 'no', 'Use mouseover, and check relatedTarget.'], ['scroll', 'no', 'Register it directly on the element that scrolls. Only on the document does it reach the window.'], ['keydown', 'yes', 'Works. The target is the element with the focus.']];
          E.forEach(([n], i) => { const o = document.createElement('option'); o.value = i; o.textContent = n; $('.ev-s').append(o); });
          function draw() { const e = E[$('.ev-s').value]; G.put($('.ev-b'), e[1]); G.put($('.ev-r'), e[2]); }
          $('.ev-s').addEventListener('change', draw); $('.ev-s').value = '0'; draw();
        },
        read: 'You do not have to know this list by heart. In the console, `event.bubbles` tells you for every event.'
      }
    ],
    prereqs: [['dom-events', 'listeners and a first delegation'], ['js-dom-events', '`target`, `closest` and the phases'], ['closures', 'why the returned function remembers everything']],
    related: ['dom-events', 'js-dom-events', 'debounce', 'custom-modal-overlay', 'shadow-dom-slots-a11y', 'get-elements-by-class-name'],
    staff: [
      'Delegate at the nearest common parent, not at the document.',
      'Define `this`, the arguments and the behaviour on errors, and write it down.',
      'Test clicks on the icon, the gap and a new row, and try disabled and keyboard in a real browser.',
      'Keep real interactive elements, whatever listener you use.'
    ],
    sources: [
      ['DOM Standard: events', 'https://dom.spec.whatwg.org/#events'],
      ['MDN: Element.closest', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/closest'],
      ['MDN: EventTarget.addEventListener', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['MDN: Element mouseenter event', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/mouseenter_event'],
      ['MDN: Element focusin event', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/focusin_event']
    ],
    portal: { good: ['One listener on a parent; `closest` from the target; check `root.contains`; return a remove function; accept a signal.', 'Know the limits: events that do not bubble, `stopPropagation`, disabled buttons and shadow DOM.'], code: { lang: 'js', tags: ['dom', 'events'], src: 'function delegate(root, type, selector, handler, options) {\n  const listener = event => {\n    const match = event.target.closest?.(selector);\n    if (match && root.contains(match)) handler.call(match, event, match);\n  };\n  root.addEventListener(type, listener, options);\n  return () => root.removeEventListener(type, listener, options);\n}' } },
  });
})();
