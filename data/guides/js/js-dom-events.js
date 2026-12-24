(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the six places of the path on the left, the listeners that have run on the right.
  const NODES = ['window', 'document', 'div#map', 'section.hall', 'button.tank', 'span.fish'];
  const fr = (lit, color, head, ran) => `${NODES.map((n, i) => B(30, 12 + i * 42, 190, 32, lit.includes(i) ? color : 'f-grey', [n, M])).join('')}
    ${B(262, 12, 446, 242, 'f-none')}${T(485, 40, head, 'd-bold d-mid')}${T(284, 72, 'listeners that have run:', 'd-dim')}${ran.map((r, i) => T(284, 100 + i * 28, r, 'd-mono')).join('')}`;

  registerGuide('js-dom-events', {
    schema: 2,
    id: 'js-dom-events', track: 'js', order: 7, level: 'Easy',
    title: 'DOM events: capture, target and bubble phases, and event delegation',
    concepts: ['dom', 'events', 'delegation', 'propagation'],
    verified: '2026-12-24',
    goal: 'An aquarium has a floor map on its website. You click a tank and a card opens. You click a hall and it grows larger. Then somebody adds one line so that the two do not happen together, and the visit counter and the menu stop working. You will learn to say in which exact order listeners run, to use one listener for the whole map, and to stop an event only when you know what that breaks.',
    question: ['DOM events: capture, target and bubble phases, and event delegation.'],
    ask: [
      'In which **exact order** do capture and bubble listeners run on nested elements, also on the element you clicked?',
      'What is the difference between **`event.target`** and **`event.currentTarget`**?',
      'How do you write safe **delegation**, and which events does it miss?',
      'What do **`preventDefault`**, **`stopPropagation`** and **`stopImmediatePropagation`** each do?'
    ],
    plain: 'You click something that sits inside something else, which sits inside something else again. Several pieces of code are waiting for that click. Who is called first, who is called last, and how can one of them stop the others?',
    expects: [
      'That you can give the order for a mix of **capture** and **bubble** listeners without guessing, including on the target.',
      'That you use **`closest`** and **`contains`** in a delegated listener and can say why both are there.',
      'That you know **`focus`** and **`mouseenter`** do not bubble, and what to do about it.',
      'That you do not use **`stopPropagation`** as a quick repair, and can say what it silently breaks.',
      'That you can **remove** listeners, including capture listeners, and clean up a whole feature at once.'
    ],
    words: [
      ['DOM', 'Document Object Model. The tree of objects that the browser builds from the HTML of a page.'],
      ['Node', 'One item in that tree, such as an element or a piece of text.'],
      ['Listener', 'A function that you give to a node, to be called when an event reaches it.'],
      ['Dispatch', 'To send an event on its journey through the tree.'],
      ['Event path', 'The list of places an event visits, from `window` down to the target.'],
      ['Capture phase', 'The first part of the journey, going down. It has the number 1.'],
      ['Target', 'The deepest node where the event began. A phase number of 2 means "at the target".'],
      ['Bubble phase', 'The last part of the journey, going back up. It has the number 3.'],
      ['Current target', 'The node whose listener is running at this moment.'],
      ['Delegation', 'One listener on a parent does the work for all its children.'],
      ['Default action', 'What the browser does by itself for an event, such as following a link.'],
      ['Passive listener', 'A listener that promises not to cancel the default action.'],
      ['Shadow DOM', 'A private tree inside an element, hidden from the outside page.'],
      ['Custom event', 'An event that your own code creates, with a name you choose.']
    ],
    prereqs: [['dom-events', 'finding elements, `addEventListener` and a first delegated listener'], ['js-basics', 'functions, objects and `const`'], ['js-objects-arrays', 'arrays and reading properties of objects']],
    analogy: {
      title: 'the guided tour of the aquarium',
      paras: [
        'A school group walks **in** from the front desk, through the hall, to tank 7 where the octopus lives, and then **out** the same way. At each door a member of staff may have a job to do on the way in or on the way out.',
        'The way in is **capture**, the tank is the **target**, and the way out is **bubble**. If a keeper at the tank says "the tour ends here", nobody further out hears about it. The person at the exit who counts finished tours now reports one too few. That is what `stopPropagation` does to code you did not write.'
      ]
    },
    figures: [
      {
        id: 'path', viewBox: '0 0 720 330', title: 'Down, arrive, up',
        desc: 'Six places stacked from top to bottom: window, document, the div with id map, the hall section, the tank button and the fish span that was clicked. An arrow on the left goes down and is labelled capture, phase 1. The span is the target, phase 2. An arrow on the right goes up and is labelled bubble, phase 3.',
        caption: 'The click on the fish goes **down** (1), **arrives** (2), and goes back **up** (3). The `html` and `body` elements are on the path too, but are left out here.',
        svg: `${['window', 'document', 'div#map', 'section.hall', 'button.tank', 'span.fish'].map((n, i) => B(260, 12 + i * 52, 200, 38, i === 5 ? 'f-yellow' : 'f-blue', [n, M])).join('')}
          ${A('M220 20 V300', '-good')}${T(200, 140, '1. capture', 'd-bold d-end')}${T(200, 162, 'going down', 'd-dim d-end')}
          ${A('M500 300 V20', '-good')}${T(522, 140, '3. bubble', 'd-bold')}${T(522, 162, 'going up', 'd-dim')}
          ${T(522, 290, '2. target', 'd-warn')}${T(522, 310, 'where it began', 'd-dim')}`
      },
      {
        id: 'attarget', viewBox: '0 0 720 280', title: 'At the target, capture still goes first',
        desc: 'On the left, four listeners were added to the tank button in this order: bubble one, capture one, bubble two, capture two. On the right is the order in which they run when the tank itself is clicked: capture one, capture two, bubble one, bubble two. All four report phase 2.',
        caption: 'On the target itself, **all capture listeners run first**, then all bubble listeners. Inside each group, the order of adding counts.',
        svg: `${T(180, 26, 'order in which they were added', 'd-bold d-mid')}${T(540, 26, 'order in which they run', 'd-bold d-mid')}
          ${[['1. bubble A', 'f-green'], ['2. capture B', 'f-blue'], ['3. bubble C', 'f-green'], ['4. capture D', 'f-blue']].map(([n, k], i) => B(70, 44 + i * 54, 220, 40, k, [n, M])).join('')}
          ${[['1st: capture B', 'f-blue'], ['2nd: capture D', 'f-blue'], ['3rd: bubble A', 'f-green'], ['4th: bubble C', 'f-green']].map(([n, k], i) => B(430, 44 + i * 54, 220, 40, k, [n, M])).join('')}
          ${A('M290 118 L428 66')}${A('M290 226 L428 120')}${A('M290 64 L428 168')}${A('M290 172 L428 224')}
          ${T(360, 272, 'eventPhase is 2 for all four', 'd-dim d-mid')}`
      },
      {
        id: 'guard', viewBox: '0 0 720 300', title: 'Why closest needs a second check',
        desc: 'A box for the whole page wrapper with data-tank set to lobby. Inside it is the div with id map, and inside that a hall with a label. The click is on the hall label, which has no tank above it inside the map. closest keeps climbing past the map and finds the wrapper outside it. map.contains of the wrapper is false, so the listener stops.',
        caption: '`closest` does not stop at your listener. **`contains`** throws away a match that lies outside it.',
        svg: `<rect class="f-none d-dash" x="30" y="20" width="660" height="260" rx="10"/>${T(360, 46, 'div.page  data-tank="lobby"  (outside the map)', 'd-mono d-mid d-bad')}
          <rect class="f-grey" x="70" y="66" width="580" height="190" rx="10"/>${T(360, 92, 'div#map  (the listener is here)', 'd-mono d-mid')}
          <rect class="f-blue" x="220" y="110" width="400" height="130" rx="8"/>${T(420, 138, 'section.hall', 'd-mono d-mid')}${B(320, 170, 200, 46, 'f-yellow', ['click on the hall name', 'd-small d-text'])}
          ${A('M320 193 H100 V42 H128', '-bad')}${T(112, 140, 'closest', 'd-bad d-small')}${T(112, 158, 'climbs', 'd-bad d-small')}
          ${T(360, 272, 'map.contains(wrapper) is false: return', 'd-good d-mid')}`
      },
      {
        id: 'stops', viewBox: '0 0 720 320', title: 'Three ways to say stop',
        desc: 'Three columns. preventDefault cancels the browser action, and the event still travels to every listener. stopPropagation stops the event from going to further places, but the other listeners on the same node still run. stopImmediatePropagation also stops the remaining listeners on the same node.',
        caption: 'The first one talks to the **browser**. The other two talk to **other listeners**.',
        svg: `${[['preventDefault()', 'cancels the browser action', 'other listeners: all run', 'the journey goes on', 'f-blue'], ['stopPropagation()', 'no further places', 'same node: still run', 'other nodes: not reached', 'f-orange'], ['stopImmediate…', 'no further places', 'same node: skipped', 'other nodes: not reached', 'f-red']].map(([h, a, b, c, k], i) => { const x = 12 + i * 236; return `${B(x, 20, 224, 50, k, [h, M])}${B(x, 90, 224, 54, 'f-grey', [a, 'd-small d-text'])}${B(x, 160, 224, 54, 'f-grey', [b, 'd-small d-text'])}${B(x, 230, 224, 54, 'f-grey', [c, 'd-small d-text'])}`; }).join('')}
          `
      },
      {
        id: 'order', viewBox: '0 0 720 250', title: 'One tap or press makes many events',
        desc: 'Three rows measured in Chrome. A mouse click makes pointerdown, mousedown, focus, pointerup, mouseup and click. A tap on a touch screen makes pointerdown, touchstart, pointerup, touchend, mousedown, focus, mouseup and click. Enter on a button makes keydown, click and keyup, and Space makes keydown, keyup and click.',
        caption: '`click` comes **last**, except for Enter, where `keyup` still follows. Events for moving the pointer onto the element are left out here.',
        svg: `${[['mouse', ['pointerdown', 'mousedown', 'focus', 'pointerup', 'mouseup', 'click']], ['touch', ['pointerdown', 'touchstart', 'pointerup', 'touchend', 'mousedown', 'focus', 'mouseup', 'click']], ['Enter', ['keydown', 'click', 'keyup']], ['Space', ['keydown', 'keyup', 'click']]].map(([name, list], r) => { const y = 14 + r * 58, w = Math.min(108, Math.floor(636 / list.length) - 4); return `${T(8, y + 25, name, 'd-bold')}${list.map((n, i) => B(78 + i * (w + 4), y, w, 40, n === 'click' ? 'f-green' : 'f-blue', [n, 'd-small d-text'])).join('')}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'click', viewBox: '0 0 720 266', title: 'One click on the fish in tank 7',
      desc: 'Seven frames. On the left are window, document, the map, the hall, the tank and the fish. On the right is the list of listeners that have run. A listener on the map notes the time in the capture phase. The tank has a capture and a bubble listener, and the hall and the map each have a bubble listener. The click runs them as map note, tank sound, tank glow, hall zoom, map card.',
      svg: `<g class="step-frame" data-caption="Step 1: a visitor clicks the small fish icon on tank 7. Nothing has run yet. The path is fixed now, before the first listener.">${fr([5], 'f-yellow', 'target = span.fish', ['(none yet)'])}</g>
        <g class="step-frame" data-caption="Step 2: the capture phase. The map has a capture listener that notes the time of the click. It is the first of all to run.">${fr([2], 'f-blue', 'capture: going down', ['1. map: note time (capture)'])}</g>
        <g class="step-frame" data-caption="Step 3: still going down. The tank button has a capture listener that plays a bubble sound. It runs before anything on the fish.">${fr([4], 'f-blue', 'capture: going down', ['1. map: note time (capture)', '2. tank: sound (capture)'])}</g>
        <g class="step-frame" data-caption="Step 4: the click arrives at the fish span, the target. The span has no listener, so the list does not change.">${fr([5], 'f-yellow', 'target: nothing here', ['1. map: note time (capture)', '2. tank: sound (capture)'])}</g>
        <g class="step-frame" data-caption="Step 5: the bubble phase starts. The tank has a second listener, without capture, which makes the tank glow.">${fr([4], 'f-green', 'bubble: going up', ['1. map: note time (capture)', '2. tank: sound (capture)', '3. tank: glow'])}</g>
        <g class="step-frame" data-caption="Step 6: the hall's listener runs and zooms the whole hall. The visitor did not ask for that: the click was on a tank.">${fr([3], 'f-red', 'the hall zooms too', ['1. map: note time (capture)', '2. tank: sound (capture)', '3. tank: glow', '4. hall: zoom'])}</g>
        <g class="step-frame" data-caption="Step 7: the map's second listener is last and opens the card for tank 7. The order is down first, then up.">${fr([2], 'f-green', 'the card for tank 7 opens', ['1. map: note time (capture)', '2. tank: sound (capture)', '3. tank: glow', '4. hall: zoom', '5. map: card 7'])}</g>`
    }],
    bigPicture: [
      'Your page is a tree. An element sits in a parent, which sits in another parent, up to the document and the `window`. When something happens to an element, the browser does not only tell that element. It makes a **path** from the top down to it and walks it.',
      { figure: 'path' },
      'Listeners wait at places on that path. Each one says whether it wants to act on the way **down** or on the way **up**. If you say nothing, it acts on the way up.',
    ],
    stepsIntro: ['The aquarium map is one `div` with the id `map`. Inside it are three halls: the Reef hall with tanks 1 to 4, the Kelp hall with tanks 5 to 7 and the Deep hall with tanks 8 and 9. Each tank is a button with a small fish icon in a `span` and the name. Tank 7 holds the octopus. Clicking a tank should open its card, and clicking the rest of a hall should zoom that hall. All orders in this guide were run in headless Chrome.'],
    steps: [
      {
        title: 'walk the whole path in order',
        body: [
          'First, the path is worked out when the event is **dispatched**, before any listener runs. If a listener moves or removes the tank in the middle of the journey, the event still visits the places that were on the list at the start.',
          'Then the browser goes down the list and calls the **capture** listeners. It reaches the target. Then it goes back up and calls the **bubble** listeners. You ask for capture with `{ capture: true }`, or with a bare `true` as the third argument of `addEventListener`.',
          { stepper: 'click' },
          { h3: 'What happens on the target itself' },
          'Some older guides say that on the target, listeners run in the order you added them. The current DOM standard and Chrome call all **capture** listeners of the target first, then all **bubble** listeners.',
          { figure: 'attarget' },
          'Inside one group, the order of adding does count. So if two bubble listeners sit on the map, the one added first runs first. If you add the **same function** with the same type and the same capture setting twice, the second time is ignored and the function runs once. The same function with `capture: true` counts as a second listener.',
          'An error thrown in one listener does not stop the others: the browser reports it and goes on.'
        ]
      },
      {
        title: 'know where it began and where you are',
        body: [
          '`event.target` is the node where the event **started**. It stays the same for the whole journey (shadow DOM changes this, as you will see below). `event.currentTarget` is the node whose listener is **running now**. It changes at every place on the path.',
          { table: { title: 'Click on the fish icon of tank 7, listener on the map', head: ['Expression', 'Value', 'Changes on the way?'], rows: [['`event.target`', 'the `span.fish`', 'no'], ['`event.currentTarget`', 'the `div#map`', 'yes, at every place'], ['`this` in a normal function', 'the same as `currentTarget`', 'yes'], ['`this` in an arrow function', 'whatever `this` was outside', 'no, it is not about events']] } },
          'Both values are true **only while the event is being dispatched**. If your listener is `async` and you read them after an `await`, the journey is over. In Chrome, `currentTarget` was then `null`, `eventPhase` was 0 and `composedPath()` was an empty list. The `target` was still there. So read what you need **before** the first `await`.',
          'One more surprise: when a **user** clicks, a promise callback queued by one listener runs **before** the next listener. With `button.click()` it runs after all of them, so tests can see another order than users.'
        ]
      },
      {
        title: 'use one listener for the whole map',
        body: [
          'One listener on the map can serve all nine tanks, and a tenth when it arrives. This is **delegation**, which the web guide on the DOM and events introduces. Here we make it safe.',
          'The listener must find which tank was meant. `event.target` is often a child, here the fish `span`, so asking whether the target **is** a tank fails. `closest` looks at the element itself and then at each parent, until it finds a match or reaches the top. It returns the match or `null`.',
          'It does **not** stop at the map. If some wrapper **outside** the map happens to match your selector, `closest` returns that wrapper.',
          { figure: 'guard' },
          'So the second line asks `map.contains(match)`. It is `true` for the map itself and anything inside it. A match outside it fails, and the listener returns.',
          { table: { title: 'Three cases for a delegated listener on the map', head: ['Click on', '`closest(\'[data-tank]\')`', '`map.contains`', 'Result'], rows: [['the fish icon of tank 7', 'the button for tank 7', '`true`', 'open card 7'], ['the floor of a hall, inside a wrapper with `data-tank`', 'the wrapper outside', '`false`', 'not a tank'], ['the floor, with no such wrapper', '`null`', 'not asked', 'not a tank']] } },
          'A script can also dispatch an event on a **text node**, which has no `closest`, so check `event.target instanceof Element` first. And a listener on `document` runs for every click, so return early.'
        ]
      },
      {
        title: 'know which events do not bubble',
        body: [
          'Delegation only works if the event comes back up. Not every event does. `focus` and `blur` do not. `mouseenter` and `mouseleave` do not. In the browser console, `event.bubbles` tells you which kind you have.',
          { table: { title: 'Events that do not bubble', head: ['Event', 'What to use instead'], rows: [['`focus`, `blur`', '`focusin`, `focusout` (they bubble)'], ['`mouseenter`, `mouseleave`', '`mouseover`, `mouseout`, or `pointerover`, `pointerout`'], ['`scroll` on a box', 'listen on the box, or with `capture: true`'], ['`load`, `error` on an image', 'listen on the image, or with `capture: true`']] } },
          'Do not swap `mouseenter` for `mouseover` without thought: `mouseover` fires again each time the pointer moves from the button onto the fish inside it. Compare the tank found from `target` with the one from `event.relatedTarget`, the element the pointer came from.'
        ]
      },
      {
        title: 'stop only what you mean to stop',
        body: [
          'The tank click also zoomed the hall. The quick repair is one line in the tank listener: `event.stopPropagation()`. The zoom stops, and so does **everything** further up.',
          { figure: 'stops' },
          '`preventDefault()` tells the **browser** not to do its own action, for example not to follow a link or submit a form. It does nothing to other listeners, which can see `event.defaultPrevented`. It only works if the event is **cancelable**.',
          '`stopPropagation()` stops the journey to **other places**. Listeners on the same node still run. But mind the two passes on the target: if a **capture** listener on the tank stops the event when the tank itself is clicked, the tank\'s own **bubble** listeners are not called either, because they belong to a later pass.',
          '`stopImmediatePropagation()` does the same and also skips the **remaining listeners on this node**. Which listeners are "remaining" depends on the order they were added, so code that relies on it is fragile.',
          'Now the damage on the map. The page has a counter on `document` that counts visits, and a menu that closes when you click outside it, also on `document`. Both use the bubble phase. After the one-line repair, a click on a tank reaches neither. The counter shows fewer visits, and the menu stays open. Nothing in the console tells you.',
          { callout: { kind: 'warn', paras: ['A counter that listens on `document` with `capture: true` still hears the click, because capture runs first. That is why analytics code often uses capture. It does not mean that stopping is safe: it only means that this one listener escaped.'] } },
          'The better repair is in the **hall** listener, the one that was wrong: it should do nothing for a click on a tank.'
        ]
      },
      {
        title: 'choose the options of a listener',
        body: [
          'The third argument of `addEventListener` can be an object with four useful settings.',
          { table: { title: 'Listener options', head: ['Option', 'What it does', 'Use it for'], rows: [['`capture`', 'runs on the way down', 'seeing an event first, or an event that does not bubble'], ['`once`', 'removes the listener before its first call', 'one welcome message'], ['`passive`', 'promises not to call `preventDefault`', 'scroll and touch'], ['`signal`', 'removes the listener when the signal aborts', 'switching off a whole feature']] } },
          'With `once`, the listener is removed **before** it is called, so dispatching the same event again from inside it does not run it a second time.',
          'A **passive** listener lets the browser scroll without waiting for your code. A `preventDefault` inside one is ignored, and `defaultPrevented` stays `false`. For `touchstart`, `touchmove`, `wheel` and `mousewheel` on `window`, `document`, the `html` element and `body`, the default is already `passive: true` in the DOM standard and in Chrome. So if you truly need to stop scrolling there, you must write `{ passive: false }`.',
          'To remove a listener with `removeEventListener`, give the **same function** and the **same capture** value. If you added it with `capture: true` and remove it without, nothing happens and no error appears. An inline function cannot be named again.',
          'The easiest way is an `AbortController`. Pass its `signal` to every listener of one feature, and call `abort()` once.'
        ]
      },
      {
        title: 'know the order of the events themselves',
        body: [
          'One press of a finger or mouse makes several events, each with its own journey. The order matters when you react to the earliest one.',
          { figure: 'order' },
          'If you call `preventDefault()` on **`pointerdown`**, Chrome does not send the later `mousedown` and `mouseup`, but `click` still fires, and the button does not take focus. If you call it on **`mousedown`**, the button also does not take focus, but `mouseup` and `click` still come.',
          '`click` is the right event for doing something, because it fires for a mouse, a finger and the keyboard on a real button. A click on a **disabled** button fires no click listeners, not even on its parents.',
          'Focus has one difference between browsers. MDN says that Safari does not give focus to a button when it is clicked. So do not rely on focus alone.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Shadow DOM: the target changes' },
      'A component can keep its parts in a private tree called **shadow DOM**. Suppose the tank card is a custom element `tank-card` whose shadow tree holds a button and the fish icon. A listener inside sees the real target. A listener on the map sees the **host**, `tank-card`, as `event.target`. This is called **retargeting**: the inside stays private.',
      '`event.composedPath()` gives the whole path as a list, while the event is dispatched. For an **open** shadow tree it starts inside the tree; for a **closed** one an outside listener does not see the inner nodes. Native events such as `click` can leave a shadow tree. Your own events can only if they are **composed**.',
      { h3: 'Custom events' },
      'You can make your own events with `new CustomEvent(\'tank-saved\', { detail: { tank: 7 }, bubbles: true })` and send them with `element.dispatchEvent(event)`. Extra data goes in `detail`. `bubbles`, `composed` and `cancelable` are all **off** by default.',
      '`dispatchEvent` runs all listeners **at once**, before your next line. It returns `false` if a listener cancelled a cancelable event, so a component can ask its page "may I?" before it acts.'
    ],
    staffIntro: 'A stronger answer says what this means on a real page with several teams.',
    staffPoints: [
      { title: 'Treat stopPropagation as a change to the whole page', body: [
        'Analytics, outside-click menus, keyboard shortcuts and error reporting far away may rely on the event arriving. One line breaks them all without a message.',
        { callout: { kind: 'staff', paras: ['If your team must stop events, write down which listeners depend on bubbling. In a shared library, never stop an event you did not create. A search for `stopPropagation` is a cheap first step when a menu will not close.'] } }
      ] },
      { title: 'Frameworks have their own delegation', body: [
        'React attaches its listeners to the root container (since React 17 not to `document`). So a raw listener on a parent element and a React handler may not run in the order you would read from the code.',
        { callout: { kind: 'version', paras: ['This is from the React documentation and release notes, not run here. In a React app, try the order with both kinds of listener before you depend on it.'] } }
      ] },
      { title: 'Delegation is a tool, not a law', body: [
        'Delegation saves memory and covers new elements, but one `pointermove` listener on `document` runs for every movement. Use the closest stable parent.',
        'Listeners on `window` and `document` live as long as the page, so remove them with their feature.'
      ] },
      { title: 'Keep the keyboard and screen readers', body: [
        'A real `button` gives you `click` for Enter and Space, focus and a name for screen readers. A `div` with a click listener gives you none of this.',
        'A card that opens on focus must also open on a press.'
      ] }
    ],
    walks: [
      { label: 'order.js: write down every listener in order', lang: 'js',
        code: `// order.js: who runs, and in which order?
const map = document.querySelector('#map');
const places = [
  ['window', window],
  ['map', map],
  ['tank', map.querySelector('[data-tank="7"]')],
  ['fish', map.querySelector('[data-tank="7"] .fish')]
];
for (const [name, node] of places) {
  node.addEventListener('click', e => console.log(name, 'bubble', e.eventPhase));
  node.addEventListener('click', e => console.log(name, 'capture', e.eventPhase), true);
}

// Click on the fish icon of tank 7:
//   window capture 1
//   map capture 1
//   tank capture 1
//   fish capture 2
//   fish bubble 2
//   tank bubble 3
//   map bubble 3
//   window bubble 3`,
        notes: [
          'Each place gets two listeners. The bubble one is added **first**, on purpose.',
          'On the fish, the capture listener still runs before the bubble one, although it was added second.',
          'The third argument `true` is the short form of `{ capture: true }`.',
          'Click beside the icon and the tank is the target: the fish lines vanish.'
        ] },
      { label: 'map.js: one listener, two jobs, no stopping', lang: 'js',
        code: `// map.js: one listener for tanks and halls
const map = document.querySelector('#map');

function openCard(number) {
  map.querySelector('#card').textContent = \`Card for tank \${number}\`;
}

map.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;

  const tank = event.target.closest('[data-tank]');
  if (tank && map.contains(tank)) {
    openCard(tank.dataset.tank);
    return;                       // a tank is not the floor of its hall
  }

  const hall = event.target.closest('.hall');
  if (hall && map.contains(hall)) hall.classList.toggle('zoomed');
});`,
        notes: [
          'The listener asks first for a tank and only then for a hall. The order of these questions decides the behaviour, not the order of listeners.',
          '`return` ends this function only. It does not stop the event, so the counter on `document` still counts.',
          '`contains` keeps a matching wrapper outside the map from being taken for a tank.'
        ] },
      { label: 'preview.js: keyboard, options and switching off', lang: 'js',
        code: `// preview.js: show a tank name on focus, and clean up later
const map = document.querySelector('#map');
const preview = document.querySelector('#preview');
const controller = new AbortController();
const { signal } = controller;

map.addEventListener('focusin', event => {
  const tank = event.target.closest('[data-tank]');
  if (tank) preview.textContent = 'Tank ' + tank.dataset.tank;
}, { signal });

map.addEventListener('pointerdown', () => console.log('welcome'),
  { once: true, signal });

// touchstart here only marks the map, so it may promise to be passive
map.addEventListener('touchstart', () => map.classList.add('touched'),
  { passive: true, signal });

function closeMap() {
  controller.abort();   // all three are removed
}`,
        notes: [
          '`focusin` bubbles, so one listener on the map hears every tank.',
          'The `welcome` line prints only for the first press, then the listener is gone.',
          'After `closeMap()`, moving through the tanks changes nothing. One call removed every listener of this feature.'
        ] },
      { label: 'tank-card.js: a private tree and an event of our own', lang: 'js',
        code: `// tank-card.js: a card that keeps its parts private
class TankCard extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    const button = document.createElement('button');
    button.textContent = 'Save tank 7';
    button.addEventListener('click', () => {
      const event = new CustomEvent('tank-saved', {
        detail: { tank: 7 }, bubbles: true, composed: true, cancelable: true
      });
      const allowed = this.dispatchEvent(event);
      button.textContent = allowed ? 'Saved' : 'Not saved';
    });
    root.append(button);
  }
}
customElements.define('tank-card', TankCard);

const map = document.querySelector('#map');
map.addEventListener('click', e => console.log('click from', e.target.localName));
map.addEventListener('tank-saved', e => console.log('saved tank', e.detail.tank));

// Pressing the button prints:
//   saved tank 7
//   click from tank-card`,
        notes: [
          'The button lives in the shadow tree. The map sees `tank-card` as the target, not the button.',
          'The custom event is sent from the host. `bubbles: true` lets the map hear it, and `composed: true` would matter if it were sent from inside the shadow tree.',
          '`saved tank 7` comes first: `dispatchEvent` runs its listeners at once, while the button\'s own click is still on its way up.',
          'If a listener on the map calls `preventDefault()`, `dispatchEvent` returns `false` and the button reads "Not saved".'
        ] }
    ],
    demos: [
      {
        title: 'Who runs, and in which order?',
        intro: 'Real listeners sit on the map, the hall, the tank and the fish, a capture one and a bubble one on each, and the hall zooms. Click the fish icon or the word Octopus, and choose where an event gets stopped.',
        markup: `<div class="demo-controls"><label>Stop the event <select class="jo-stop"><option value="none">nowhere</option><option value="mapcap">stopPropagation, map capture</option><option value="tankcap">stopPropagation, tank capture</option><option value="tankbub">stopPropagation, tank bubble</option><option value="imm">stopImmediatePropagation, tank capture</option></select></label></div>
          <div class="demo-stage"><div class="jo-map"><div class="jo-hall">Kelp hall <button type="button" class="jo-tank"><span class="jo-fish" aria-hidden="true">&gt;&lt;(&gt;</span> Octopus, tank 7</button></div></div><ol class="jo-log"></ol></div><p class="demo-readout jo-read" aria-live="polite"></p>`,
        css: '.jo-map,.jo-hall{border:1px dashed #8791a7;border-radius:8px;padding:10px}.jo-tank{padding:8px 14px;margin-left:8px}.jo-fish{display:inline-block;padding:2px 10px;border:2px solid currentColor;border-radius:6px}.jo-hall.jo-zoom{border-color:#fbbf24;border-width:3px}:root[data-theme="light"] .jo-hall.jo-zoom{border-color:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s), log = $('.jo-log'), stage = $('.demo-stage');
          let stopped = false, zoomed = false;
          const add = t => log.appendChild(G.el('li', {}, t));
          const phase = { 1: 'capture phase (1)', 2: 'at the target (2)', 3: 'bubble phase (3)' };
          stage.addEventListener('click', e => {
            G.clear(log); stopped = false; zoomed = false; $('.jo-hall').classList.remove('jo-zoom');
            if (!e.target.closest('.jo-tank')) { G.put($('.jo-read'), 'Click the tank to see the listeners.'); return; }
            setTimeout(() => G.put($('.jo-read'), 'Listeners that ran: ' + log.children.length + '. The hall ' + (zoomed ? 'zoomed.' : 'did not zoom.') + (stopped ? ' The event was stopped.' : '')), 0);
          }, true);
          [['.jo-map', 'map'], ['.jo-hall', 'hall'], ['.jo-tank', 'tank'], ['.jo-fish', 'fish']].forEach(([sel, key]) => {
            [false, true].forEach(capture => $(sel).addEventListener('click', e => {
              add(key + ' ' + (capture ? 'capture' : 'bubble') + ': ' + phase[e.eventPhase]);
              if (key === 'hall' && !capture) { zoomed = true; $('.jo-hall').classList.add('jo-zoom'); }
              const s = $('.jo-stop').value;
              if ((s === 'mapcap' && key === 'map' && capture) || (s === 'tankcap' && key === 'tank' && capture) || (s === 'tankbub' && key === 'tank' && !capture)) { stopped = true; e.stopPropagation(); }
              if (s === 'imm' && key === 'tank' && capture) { stopped = true; e.stopImmediatePropagation(); }
            }, capture));
          });
          $('.jo-stop').addEventListener('change', () => { G.clear(log); $('.jo-hall').classList.remove('jo-zoom'); G.put($('.jo-read'), 'No click yet.'); });
          G.put($('.jo-read'), 'No click yet.');
        },
        read: 'With no stop, the fish gives eight lines and the words give six, because the tank is then the target and its two lines say phase 2. The hall zooms. Stop in the tank capture listener and three lines remain; stop in the tank bubble listener and six remain from the fish, four from the words. The hall no longer zooms. Immediate stop looks the same as plain stop here, because the tank has only one capture listener.'
      },
      {
        title: 'One listener on the map',
        intro: 'The map sits inside a page wrapper that also carries data-tank. Choose the event the map listens for, its phase and the guard. Then click the tanks, the floor of the hall, or press Tab to move onto a tank.',
        markup: `<div class="demo-controls"><label>Listen for <select class="jd-type"><option value="click">click</option><option value="focus">focus</option><option value="focusin">focusin</option></select></label><label>Phase <select class="jd-phase"><option value="bubble">bubble</option><option value="capture">capture</option></select></label><label>Guard <select class="jd-guard"><option value="yes">closest and contains</option><option value="no">closest only</option></select></label></div>
          <div class="demo-stage"><div class="jd-page" data-tank="lobby"><div class="jd-map"><div class="jd-hall">Reef hall floor <button type="button" class="jd-t" data-tank="1">Tank 1</button> <button type="button" class="jd-t" data-tank="2">Tank 2</button></div></div></div></div><p class="demo-readout jd-read" aria-live="polite"></p>`,
        css: '.jd-page{border:1px dashed #8791a7;border-radius:8px;padding:8px}.jd-hall{border:1px solid #8791a7;border-radius:8px;padding:14px}.jd-t{padding:8px 14px;margin-left:8px}',
        js(root, G) {
          const $ = s => root.querySelector(s), map = $('.jd-map');
          let controller, heard = 0;
          const say = t => G.put($('.jd-read'), t);
          function wire() {
            if (controller) controller.abort();
            controller = new AbortController();
            const type = $('.jd-type').value, capture = $('.jd-phase').value === 'capture';
            map.addEventListener(type, e => {
              heard++;
              const hit = e.target.closest('[data-tank]');
              if (hit && ($('.jd-guard').value === 'no' || map.contains(hit))) say('Heard ' + type + '. Card for tank ' + hit.getAttribute('data-tank') + '.');
              else say('Heard ' + type + '. Not a tank, so nothing opens.');
            }, { capture, signal: controller.signal });
            say('Listening for ' + type + ' in the ' + $('.jd-phase').value + ' phase.');
          }
          ['.jd-type', '.jd-phase', '.jd-guard'].forEach(s => $(s).addEventListener('change', wire));
          wire();
        },
        read: 'With click, every tank opens its card, and a click on the floor says "Not a tank". Switch the guard to closest only and click the floor: a card for "lobby" opens, from the wrapper outside the map. With focus in the bubble phase, moving to a tank says nothing at all, because focus does not bubble. Focus in the capture phase, or focusin in either phase, hears it.'
      }
    ],
    mistakes: [
      { wrong: 'On the target, listeners run in the order I added them, whatever the option.', right: 'Capture listeners run first, then bubble listeners. The order of adding only counts inside each group.' },
      { wrong: '`closest` will only find elements inside my listener\'s element.', right: 'It climbs to the top of the page. Add `if (!match || !root.contains(match)) return;`.' },
      { wrong: 'I add a `focus` listener to the form, and it covers all inputs.', right: '`focus` does not bubble. Use `focusin`, or listen with `capture: true`.' },
      { wrong: 'I fix a double action with `stopPropagation()` in the child.', right: 'That hides the event from everything above. Fix the listener that acts wrongly by checking the target.' },
      { wrong: '`preventDefault()` will stop the parent listeners.', right: 'It only cancels the browser\'s action. The event still travels.' },
      { wrong: 'I remove my capture listener with `removeEventListener(\'click\', handler)`.', right: 'The capture value must match: add `true` or `{ capture: true }`, or use a signal.' },
      { wrong: 'After `await` I can still use `event.currentTarget`.', right: 'It is `null` then. Keep it in a variable before the first `await`.' }
    ],
    say: [
      'On dispatch the browser builds the path from window down to the target. It calls capture listeners from the top down, and bubble listeners from the target back up. On the target itself, capture listeners run before bubble listeners, and within each group the order of adding counts.',
      'target is where the event started and currentTarget is the node whose listener is running. For delegation I put one listener on a parent, find the element with closest and then check root.contains, because closest climbs past the root. focus, blur and mouseenter do not bubble, so there I use focusin or capture.',
      'preventDefault cancels the browser action. stopPropagation stops the event from reaching other nodes, and stopImmediatePropagation also skips the other listeners on the same node. I avoid stopping, because it silently breaks analytics, outside-click menus and keyboard shortcuts, and fix the listener that acts wrongly instead.',
      'For clean-up I pass one AbortController signal to all the listeners of a feature. In shadow DOM the target is retargeted to the host.'
    ],
    follow: [
      ['Give the order for capture and bubble listeners on window, parent and child, when the child is clicked.', 'window capture, parent capture, child capture, child bubble, parent bubble, window bubble. On the child, capture runs before bubble even if the bubble one was added first.'],
      ['Why both `closest` and `contains`?', '`closest` handles clicks on icons and text inside a button. It also climbs past the listener\'s element, so a matching wrapper outside could be taken for an item. `contains` removes that case.'],
      ['Why does my menu not close when I click a certain button?', 'Probably the button calls `stopPropagation`, so the listener on `document` never hears the click. The fix is to remove the stop.'],
      ['How does an event cross a shadow tree?', 'If it is composed, it goes on to the host and beyond, but outside the tree the target becomes the host. `composedPath()` shows the whole path for an open tree. A custom event must be created with `composed: true` to leave the tree.'],
      ['When would you not use delegation?', 'When there is a single element, when the event does not bubble and capture would be awkward, or for very frequent events such as `pointermove`, where a high listener runs for every movement below it.']
    ],
    quiz: [
      ['Bubble listener A, capture listener B and bubble listener C are added to tank 7 in that order. You click the tank itself. In which order do they run?', 'B, A, C. Capture listeners first, then bubble listeners in the order in which they were added.'],
      ['You click the fish. In a listener on the hall, what are `target` and `currentTarget`?', 'The target is the fish `span`. The current target is the hall section.'],
      ['A delegated listener on the map finds `closest(\'[data-tank]\')` as a wrapper outside the map. What should happen?', 'Nothing. `map.contains(wrapper)` is `false`, so the listener returns.'],
      ['A `focus` listener on the map never runs when you Tab to a tank. Give two repairs.', 'Listen for `focusin`, or keep `focus` and add `{ capture: true }`.'],
      ['A capture listener on the tank calls `stopPropagation`. You click the tank itself. Does the tank\'s bubble listener run?', 'No. It belongs to the later bubble pass. Other capture listeners on the tank still run.'],
      ['You add a listener with `{ capture: true }` and remove it with `removeEventListener(type, fn)`. What happens?', 'Nothing is removed. The capture value does not match, and there is no error.'],
      ['Your custom event from inside a shadow tree is not heard on the map. Name two settings to check.', '`bubbles: true` and `composed: true`. Both are `false` by default.']
    ],
    takeaways: [
      'The path is fixed at dispatch: capture goes down, bubble comes up.',
      'On the target, capture listeners run before bubble listeners.',
      '`target` is where it began; `currentTarget` is where your listener is.',
      'Delegate with `closest`, then check `root.contains`.',
      '`focus`, `blur` and `mouseenter` do not bubble; use `focusin` or capture.',
      '`preventDefault` is for the browser; `stopPropagation` hides the event from others.',
      'Remove listeners with a shared `AbortController` signal.',
      'Custom events do not bubble or leave shadow trees unless you say so.'
    ],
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
      ['MDN: Element: button, clicking and focus', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button']
    ],
    portal: {
      good: [
        'Capture listeners run from `window` down, bubble listeners from the target up. On the target, capture runs first. `target` is where it began, `currentTarget` is where your listener is.',
        'Delegate with `closest` plus `contains`, use `focusin` or capture for events that do not bubble, and avoid `stopPropagation` because it breaks listeners elsewhere.'
      ],
      code: { lang: 'js', tags: ['dom', 'events', 'delegation', 'propagation'], src: "map.addEventListener('click', event => {\n  const tank = event.target.closest('[data-tank]');\n  if (!tank || !map.contains(tank)) return;\n  openCard(tank.dataset.tank);\n});" }
    }
  });
})();
