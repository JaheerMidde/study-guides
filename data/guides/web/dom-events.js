(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the six places the click visits on the left, what happens on the right.
  const NODES = ['window', 'document', 'ul#seeds', 'li (tomato row)', 'button', 'span "+"'];
  const fr = (lit, color, head, lines, extra = '') => `${NODES.map((n, i) => B(40, 12 + i * 42, 200, 32, lit.includes(i) ? color : 'f-grey', [n, M])).join('')}
    ${B(290, 12, 418, 242, 'f-none', [head, 'd-bold'], ...lines)}${extra}`;

  registerGuide('dom-events', {
    schema: 2,
    id: 'dom-events', track: 'web', order: 9, level: 'Easy',
    title: 'The DOM and events',
    concepts: ['dom', 'events', 'delegation', 'security'],
    verified: '2026-12-24',
    goal: 'The neighbours of Maple Street swap seeds on a small web page. You take a packet, the number goes down. You offer your own, a new line appears. The first version of this page had four faults, and every one of them is about the DOM or about events. By the end of this guide you will be able to change a page from JavaScript safely, follow one click through the page, and use one listener for a whole list.',
    question: ['The DOM and events.'],
    ask: [
      'How do you **find, change, create and remove** elements on a page?',
      'What are the **capture, target and bubble** phases of an event?',
      'What is **event delegation**, and when is it useful?',
      'What is the difference between **`preventDefault()`** and **`stopPropagation()`**?'
    ],
    plain: 'A web page is not only something you look at. JavaScript can change it while you watch, and the page tells your code when somebody clicks or types. How do both of these work, and what can go wrong?',
    expects: [
      'That you can say how the **HTML file** differs from the **DOM** that the browser builds from it.',
      'That you put text from other people into the page with **`textContent`**, and can say why `innerHTML` is dangerous for it.',
      'That you can describe the **three phases** of an event and tell `target` from `currentTarget`.',
      'That you can write a **delegated** listener with `closest`, and know which events do not bubble.',
      'That you **remove** listeners you no longer need.'
    ],
    words: [
      ['DOM', 'Document Object Model. The tree of objects that the browser builds from your HTML. Your code reads and changes this tree.'],
      ['Node', 'One item in that tree. It may be an element, a piece of text or a comment.'],
      ['Element', 'A node that comes from a tag, such as `<li>` or `<button>`.'],
      ['Selector', 'A CSS pattern that picks elements, such as `#seeds` or `.note`.'],
      ['Parse', 'To read text and understand its structure.'],
      ['Event', 'A signal that something has happened, such as `click`, `submit` or `keydown`.'],
      ['Listener', 'A function that you give to an element, to be called when an event reaches it.'],
      ['Event object', 'The object that the listener receives. It says what happened and where.'],
      ['Target', 'The element where the event started.'],
      ['Capture phase', 'The first part of the journey: the event goes down from `window` towards the target.'],
      ['Bubble phase', 'The last part of the journey: the event goes back up from the target.'],
      ['Delegation', 'One listener on a parent does the work for all its children.'],
      ['Default action', 'What the browser does by itself for an event, such as sending a form or following a link.'],
      ['XSS', 'Cross-site scripting. An attacker gets their own script to run in your page.']
    ],
    prereqs: [['html-basics', 'elements, attributes and how they nest'], ['html-forms', 'forms, inputs and the submit button'], ['js-basics', 'functions, objects and `const`']],
    analogy: {
      title: 'a message in a block of flats',
      paras: [
        'Think of a block of flats with one front door, several floors, and many flats. A parcel arrives for one flat. The courier walks **down** the path into the building: front door, stairs, floor, flat. That is the capture phase. At the flat itself the parcel arrives. That is the target. Then the news "a parcel has come" travels **back** out, past the floor and the stairs to the front door. That is the bubble phase.',
        'Now suppose you manage the building. You could put a person at every flat door to note each parcel. With 40 flats you need 40 people, and a new flat has nobody. Or you put **one** person at the front door, who reads the name on each parcel as it passes. New flats are covered at once. This one person is **event delegation**, and reading the name on the parcel is what `event.target` is for.'
      ]
    },
    figures: [
      {
        id: 'tree', viewBox: '0 0 720 290', title: 'The HTML is text, the DOM is a tree',
        desc: 'On the left, a few lines of HTML: a list with the id seeds, one list item, a span with the seed and the name Priya, a b element with the number 4, and a button holding a span with a plus sign and the words Take one. On the right, the tree the browser builds: the ul contains the li, the li contains the span, the b and the button, and the button contains a span with the plus sign and a text node with the words Take one.',
        caption: 'The browser **parses** the text once and builds a tree. JavaScript changes the tree, never the file on the server. The sketch is shortened: the text " left" between the number and the button is not drawn.',
        svg: `${T(130, 22, 'HTML: text', 'd-dim d-mid')}${T(500, 22, 'DOM: a tree', 'd-dim d-mid')}
          <rect class="f-grey" x="8" y="36" width="260" height="210" rx="8"/>${['&lt;ul id="seeds"&gt;', ' &lt;li&gt;', '  &lt;span&gt;…Priya&lt;/span&gt;', '  &lt;b&gt;4&lt;/b&gt; left', '  &lt;button&gt;', '   &lt;span&gt;+&lt;/span&gt; Take one', '  &lt;/button&gt;', ' &lt;/li&gt;', '&lt;/ul&gt;'].map((s, i) => `<text class="d-mono d-small" xml:space="preserve" x="22" y="${62 + i * 21}">${s}</text>`).join('')}
          ${B(445, 36, 110, 34, 'f-blue', ['ul#seeds', M])}${L('M500 70 V92')}${B(445, 92, 110, 34, 'f-blue', ['li', M])}
          ${L('M470 126 L365 160')}${L('M500 126 V160')}${L('M530 126 L640 160')}
          ${B(290, 160, 150, 40, 'f-green', ['span', M], ['…from Priya', S])}${B(455, 160, 90, 40, 'f-green', ['b', M], ['"4"', S])}${B(580, 160, 120, 40, 'f-orange', ['button', M])}
          ${L('M615 200 L555 226')}${L('M665 200 L660 226')}${B(505, 226, 90, 40, 'f-orange', ['span', M], ['"+"', S])}${B(608, 226, 104, 40, 'f-none', ['text', S], ['"Take one"', S])}`
      },
      {
        id: 'sinks', viewBox: '0 0 720 250', title: 'The same words, put in two ways',
        desc: 'A stranger types as the seed name an img tag with an onerror attribute that calls alert. On the left the text is set with textContent: the page shows the characters and no element is made. On the right it is set with innerHTML: the browser builds an image element, loading the image fails, and the code in onerror runs.',
        caption: '`textContent` treats the words as **words**. `innerHTML` treats them as **instructions**.',
        svg: `${T(360, 20, 'the seed name a stranger typed', 'd-dim d-mid')}${B(150, 30, 420, 44, 'f-yellow', ['&lt;img src=x onerror=alert(1)&gt;', M])}
          ${A('M250 74 L180 112', '-good')}${A('M470 74 L540 112', '-bad')}
          ${B(12, 114, 336, 44, 'f-green', ['what.textContent = name', M])}${B(372, 114, 336, 44, 'f-red', ['what.innerHTML = name', M])}
          ${A('M180 158 V178', '-good')}${A('M540 158 V178', '-bad')}
          ${B(12, 180, 336, 56, 'f-grey', ['the characters are shown', 'd-bold'], ['no element is made, nothing runs', S])}${B(372, 180, 336, 56, 'f-red', ['an img element is made', 'd-bold'], ['it fails to load, so alert(1) runs', 'd-bad d-small'])}`
      },
      {
        id: 'path', viewBox: '0 0 720 320', title: 'The journey of one click',
        desc: 'Six places stacked from top to bottom: window, document, the list with id seeds, the list item, the button, and the span with the plus sign, which was clicked. An arrow on the left goes down and is labelled capture. The span is the target. An arrow on the right goes up and is labelled bubble.',
        caption: 'The click goes **down** first, then **up**. A normal listener hears it on the way up.',
        svg: `${['window', 'document', 'ul#seeds', 'li', 'button', 'span "+"'].map((n, i) => B(260, 10 + i * 50, 200, 36, i === 5 ? 'f-yellow' : 'f-blue', [n, M])).join('')}
          ${A('M225 20 V288', '-good')}${T(205, 140, '1. capture', 'd-bold d-end')}${T(205, 160, 'going down', 'd-dim d-end')}
          ${A('M495 288 V20', '-good')}${T(515, 140, '3. bubble', 'd-bold')}${T(515, 160, 'going up', 'd-dim')}
          ${T(515, 278, '2. target', 'd-warn')}${T(515, 298, 'where it began', 'd-dim')}`
      },
      {
        id: 'delegation', viewBox: '0 0 720 270', title: 'Many listeners, or one',
        desc: 'On the left, each of the three buttons present when the page loaded has its own listener. A fourth row, Sweet pea, was added later and its button has no listener, so it does nothing. On the right, one listener sits on the list. All four rows work, because every click bubbles up to the list.',
        caption: 'The listener on the **list** does not care when a row was born.',
        svg: `${T(172, 22, 'one listener for each button', 'd-bold d-mid')}${T(546, 22, 'one listener on the list', 'd-bold d-mid')}${L('M360 10 V262')}
          ${['Black Cherry tomato', 'Runner bean', 'Pot marigold', 'Sweet pea (new)'].map((n, i) => { const y = 40 + i * 50; return `${B(12, y, 200, 38, 'f-grey', [n, 'd-small d-text'])}${B(224, y, 120, 38, i < 3 ? 'f-green' : 'f-red', [i < 3 ? 'listener' : 'none', 'd-small d-text'])}`; }).join('')}
          ${B(380, 36, 332, 42, 'f-green', ['ul#seeds: one listener', 'd-bold'])}${['Black Cherry tomato', 'Runner bean', 'Pot marigold', 'Sweet pea (new)'].map((n, i) => `${B(410, 90 + i * 42, 272, 32, 'f-grey', [n, 'd-small d-text'])}`).join('')}${A('M395 224 V80', '-good')}${T(172, 258, 'the new row is dead', 'd-bad d-mid')}${T(546, 262, 'every row works', 'd-good d-mid')}`
      },
      {
        id: 'abort', viewBox: '0 0 720 250', title: 'One switch for four listeners',
        desc: 'An AbortController on the left. Its signal is given to four listeners: click on the list, submit on the form, keydown on the document and touchstart on the list. One call of controller.abort removes all four.',
        caption: 'Give every listener the same **signal**. Then one `abort()` removes all of them.',
        svg: `${B(12, 92, 230, 66, 'f-purple', ['AbortController', 'd-bold'], ['controller.abort()', M])}
          ${[['list', 'click'], ['form', 'submit'], ['document', 'keydown'], ['list', 'touchstart']].map(([a, b], i) => `${A(`M242 125 L416 ${36 + i * 58}`, '-bad')}${B(422, 14 + i * 58, 286, 44, 'f-grey', [a + ': ' + b, M])}`).join('')}
          ${T(127, 190, 'all four are removed', 'd-bad d-mid')}`
      }
    ],
    steppers: [{
      id: 'click', viewBox: '0 0 720 266', title: 'One click on the plus sign of the tomato row',
      desc: 'Seven frames. On the left are window, document, the list, the tomato row, the button and the span with the plus sign. The click starts at the span, goes down in the capture phase, where a listener on document counts it, reaches the span, then goes up. At the list, the delegated listener finds the button and takes one packet: the row goes from 4 to 3 and the total from 11 to 10.',
      svg: `<g class="step-frame" data-caption="Step 1: you press the small plus sign on the button of the Black Cherry tomato. The page shows 4 left in this row and 11 packets in total.">${fr([5], 'f-yellow', 'a click on span "+"', [['target = the span', M], ['row: 4 left', 'd-dim'], ['total: 11 packets', 'd-dim']])}</g>
        <g class="step-frame" data-caption="Step 2: the capture phase starts at the top. The click passes window and then document. A click counter listens on document with capture switched on, so it runs now.">${fr([0, 1], 'f-blue', 'capture: going down', [['document listener runs', 'd-text'], ['clicks counted: 1', 'd-good'], ['no packet taken yet', 'd-dim']])}</g>
        <g class="step-frame" data-caption="Step 3: the click goes on down through the list, the row and the button. None of them has a capture listener, so nothing happens.">${fr([2, 3, 4], 'f-blue', 'still going down', [['no capture listener here', 'd-dim'], ['nothing runs', 'd-dim']])}</g>
        <g class="step-frame" data-caption="Step 4: the click reaches the span itself. This is the target. The span has no listener.">${fr([5], 'f-yellow', 'target', [['event.target = span', M], ['no listener on the span', 'd-dim']])}</g>
        <g class="step-frame" data-caption="Step 5: the bubble phase starts. The click goes up through the button and the row. They have no listener either.">${fr([3, 4], 'f-green', 'bubble: going up', [['button: no listener', 'd-dim'], ['row: no listener', 'd-dim']])}</g>
        <g class="step-frame" data-caption="Step 6: the click reaches the list, where the one delegated listener waits. closest finds the button above the span. One packet is taken: 3 left in the row, 10 packets in total.">${fr([2], 'f-green', 'the listener on the list runs', [['target.closest(', M], ['\'button[data-action="take"]\')', M], ['row: 4 to 3 left', 'd-good'], ['total: 11 to 10 packets', 'd-good']])}</g>
        <g class="step-frame" data-caption="Step 7: the click goes on up to document and window. A button of type button has no default action, so the browser itself does nothing more.">${fr([0, 1], 'f-green', 'the end of the journey', [['event.currentTarget changes', 'd-text'], ['at every stop', 'd-text'], ['event.target stays the span', 'd-good']])}</g>`
    }],
    bigPicture: [
      'When the browser gets your HTML, it does not keep it as text. It builds a tree of objects, the **DOM**, and draws the screen from that tree. Your JavaScript talks to the tree. Change the tree, and the screen changes.',
      { figure: 'tree' },
      'The traffic also goes the other way. When somebody clicks, types or sends a form, the browser makes an **event** and lets it travel through the tree. Your listeners wait at places along the way.',
      'So there are two skills: **changing** the tree and **hearing** the events. The seed swap page needs both.'
    ],
    stepsIntro: ['The page shows three offers: Priya has **4** packets of Black Cherry tomato, Owen has **2** of runner bean and Lena has **5** of pot marigold. That is **11** packets. Each row has a button "Take one" and a button "Note". The first version had four faults: the form reloaded the page, the button of a new row did nothing, a click on the plus sign did nothing, and a strange seed name could run code. We repair them in seven steps.'],
    steps: [
      {
        title: 'find the elements',
        body: [
          'Before you can change something, you need to hold it. `document.querySelector(selector)` gives back the **first** element that matches, or `null` if nothing matches. `document.querySelectorAll(selector)` gives back **all** of them.',
          'The selectors are the same ones you know from CSS. `#seeds` picks the element with this id, `.note` picks by class, and `li button` picks buttons inside list items. You can also search inside one element only: `row.querySelector(\'.left\')` finds the number of **this** row and no other.',
          'The list from `querySelectorAll` is a snapshot. It has a `forEach`, and `for…of` works on it, but rows that are added later do not appear in it. Ask again when you need the current rows.',
          { callout: { kind: 'warn', paras: ['A script in the `<head>` can run before the list exists. Then `querySelector` gives back `null`, and the next line fails. Put `defer` on the script tag, or use `type="module"`, so that the script waits until the HTML has been parsed.'] } }
        ]
      },
      {
        title: 'change them',
        body: [
          'An element is an object, and you change it through its properties. The tomato row needs a new number after a packet is taken.',
          { table: { title: 'Common changes', head: ['You want to', 'Write', 'Note'], rows: [['change the text', '`el.textContent = \'3\'`', 'replaces everything inside'], ['add or remove a class', '`el.classList.toggle(\'low\')`', 'also `add` and `remove`'], ['hide or show', '`el.hidden = true`', 'the element stays in the tree'], ['store a value of your own', '`el.dataset.left = 3`', 'becomes the attribute `data-left="3"`'], ['change an attribute', '`el.setAttribute(\'aria-label\', text)`', 'for attributes without a property']] } },
          'Values in `dataset` are always **strings**. Use `Number(row.dataset.left)` before you calculate. Without it, `"4" + 1` gives `"41"`.',
          'One thing surprises many people. An attribute in the HTML and a property in the DOM are not always the same. For a text field, the `value` attribute is only the **starting** value. The `value` property is what is in the field **now**, after somebody has typed.'
        ]
      },
      {
        title: 'keep other people\'s words as words',
        body: [
          'The first version built each row by gluing strings together and giving them to `innerHTML`. The property reads the string as HTML and builds real elements from it. This is fine for text you wrote yourself. It is dangerous for text that somebody else typed.',
          { figure: 'sinks' },
          'A `<script>` tag that arrives through `innerHTML` does **not** run, and this fools many people into thinking that they are safe. An image with an `onerror` attribute does run, as the picture shows. The attacker does not need a script tag.',
          'The code would run on the page of **every** neighbour who opens the list, with their login and their data. That is XSS. The repair is short: use `textContent`. It never reads HTML, so the angle brackets appear on the screen as plain characters.'
        ]
      },
      {
        title: 'make and remove rows',
        body: [
          'When Hana offers **3** packets of sweet pea, the page needs a new row. Make it with `document.createElement`, fill it, and add it with `append`. After that there are four rows and **14** packets.',
          '`append` accepts several things at once, both elements and strings. A string is added as a text node, so it is as safe as `textContent`. If you append an element that is already in the page, it is **moved** and not copied.',
          'To remove a row, call `row.remove()`. Owen has 2 packets of runner bean: after the second click on "Take one", his row is removed from the tree.',
          'A button made this way has no `type` yet. Set `button.type = \'button\'`. Inside a form, a button without a type **sends the form**.'
        ]
      },
      {
        title: 'listen with addEventListener',
        body: [
          'To react to a click, give the element a function: `button.addEventListener(\'click\', take)`. Write `take` without brackets. You hand over the function, and the browser calls it later.',
          'The older way, `button.onclick = take`, holds only **one** function. A second assignment silently replaces the first. `addEventListener` keeps all of them and calls them in the order in which you added them.',
          'The function receives the **event object**. It knows the type of the event, the element where it started (`event.target`), and the element whose listener is running now (`event.currentTarget`). For a click on the plus sign, the target is the little `<span>`, not the button.',
          'A third argument changes how you listen. `{ once: true }` removes the listener after one call. `{ capture: true }` hears the event on the way down.',
          { stepper: 'click' },
          { figure: 'path' },
          'Most of the time you listen in the bubble phase, which is the default. If two listeners sit on the **target** itself, the capture one runs first. The DOM standard and current browsers agree on this.'
        ]
      },
      {
        title: 'put one listener on the list',
        body: [
          'The first version added a listener to each button that existed when the page loaded. Sweet pea came later, so its button had none.',
          { figure: 'delegation' },
          'Because a click bubbles, you can put **one** listener on the list. It hears clicks from every row, including rows that do not exist yet. This is **event delegation**.',
          'Now you must find out **which** button was pressed. Testing `event.target.matches(\'button\')` is the trap: for the plus sign the target is the `<span>`, so the test fails. Use `event.target.closest(\'button\')`. It looks at the element itself and then at each parent, and gives back the first match, or `null`.',
          'Give the buttons a `data-action` attribute, such as `take` or `note`. The listener reads it and does the right thing. The attribute belongs to the behaviour, so a designer can rename a CSS class without breaking your code.',
          'Some events do **not** bubble, so delegation does not work with them directly.',
          { table: { title: 'Events that do not bubble, and what to use instead', head: ['Event', 'Use instead'], rows: [['`focus` and `blur`', '`focusin` and `focusout`, which bubble'], ['`mouseenter` and `mouseleave`', '`mouseover` and `mouseout`'], ['`scroll` on a box', 'listen on the box itself, or with `capture: true`'], ['`load` and `error` on an image', 'listen on the image, or with `capture: true`']] } }
        ]
      },
      {
        title: 'control the browser, and clean up',
        body: [
          'A form has a **default action**: the browser sends the data and loads a new page. The seed page wants to add the row without reloading. So the listener for `submit` calls `event.preventDefault()`. Listen to `submit` on the form, not to `click` on the button. The click comes **before** the browser checks the fields, so your code would add a row even when the name is missing.',
          '`preventDefault()` cancels what the **browser** would do. `stopPropagation()` stops the **journey** of the event, so that listeners further on do not hear it. One does not do the work of the other. You rarely need the second: when a click on a button should not count as a click on the whole card, check in the card\'s listener where the click came from.',
          'Listeners cost memory, and a forgotten one can keep old things alive. To remove one with `removeEventListener`, you must pass the **same function** and the same capture setting, so a function written directly inside `addEventListener` cannot be removed this way.',
          'The easier way is an `AbortController`. Pass its `signal` to each listener, and call `abort()` once when the board is closed.',
          { figure: 'abort' },
          'One last option helps phones scroll smoothly. A `touchstart` or `wheel` listener **might** call `preventDefault()` to stop the scrolling, so the browser may have to wait for it. `{ passive: true }` promises that you will not, and the browser can scroll at once. If you call `preventDefault()` anyway, nothing is cancelled and the console shows a warning.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What happened to the four faults' },
      { table: { title: 'Fault and repair', head: ['Fault', 'Repair'], rows: [['The form reloads the page', '`event.preventDefault()` in a `submit` listener'], ['A new row does nothing', 'one delegated listener on `ul#seeds`'], ['A click on the plus sign does nothing', '`closest` instead of `matches`'], ['A seed name runs code', '`textContent` and `append`, never `innerHTML`']] } },
      { h3: 'How to see it for yourself' },
      { ordered: ['Open the Elements panel of the browser tools. It shows the **DOM** as it is now. "View source" shows the file as it arrived.', 'Press Take one and watch the number change in the panel.', 'In the console, type `document.querySelector(\'#seeds\').children.length`.', 'Offer a seed with the name `<b>bold</b>`. If you see the angle brackets, the page is using text. If you see bold letters, it is reading HTML.'] }
    ],
    staffIntro: 'A stronger answer adds four points about what happens on a real page with real users.',
    staffPoints: [
      { title: 'Block the dangerous doors for the whole team', body: [
        'A rule in a document is forgotten after a while. A lint rule that rejects `innerHTML` with a variable is not. A Content Security Policy can go further and use **Trusted Types**, which make the browser refuse a plain string at such places. Where it is supported, this turns a silent hole into a loud error.',
        { callout: { kind: 'version', paras: ['When you really must show HTML from users, clean it with a tested library such as DOMPurify. A built-in method, `setHTML()`, cleans while it inserts, but on 24 December 2026 it was in Chrome, Edge and Firefox and not yet in Safari.'] } }
      ] },
      { title: 'Delegation has limits', body: [
        'A listener far up hears every click below it, so it must check carefully what it got. A listener for one kind of thing should end at once when `closest` gives back `null`.',
        'And a child that calls `stopPropagation()` makes your parent listener deaf. This is why menus that close on an outside click sometimes stay open. When you see this, look for the word in the code.'
      ] },
      { title: 'Keep the keyboard in mind', body: [
        'A real `<button>` fires `click` for Enter and Space too, so one click listener serves mouse and keyboard. A `<div>` does not do this.',
        { callout: { kind: 'staff', paras: ['When your code removes the row that holds the focus, the focus is lost and a keyboard user starts again at the top. Move it on purpose, for example to the next row\'s button, and announce the change in an element with `role="status"`.'] } }
      ] },
      { title: 'Do not read and write layout in turns', body: [
        'After you change a style, the browser must work out the positions again before it can answer a question such as `offsetHeight`. In a long loop that reads, writes, reads and writes, this happens many times.',
        'Read all sizes first, then make all changes. Measure before you say it is a problem.'
      ] }
    ],
    walks: [
      { label: 'seeds.html: the page as it arrives', lang: 'html',
        code: `<!-- seeds.html -->
<form id="offer">
  <label>Seed <input name="seed" required></label>
  <label>Your name <input name="who" required></label>
  <label>Packets <input name="packets" type="number" min="1" value="1" required></label>
  <button>Offer</button>
</form>

<ul id="seeds"></ul>
<p id="total" role="status"></p>

<script src="rows.js" defer></script>
<script src="board.js" defer></script>`,
        notes: [
          'Every field has a `<label>`, so each one has a name for people and for tools.',
          'The button in the form has no `type`, so it sends the form. That is what "Offer" should do.',
          '`role="status"` makes a screen reader announce a new total.',
          '`defer` runs the scripts after the HTML has been parsed, in the order in which they are written.'
        ] },
      { label: 'rows.js: build one row, safely', lang: 'js',
        code: `// rows.js: one offer becomes one <li>
function makeButton(action, ...content) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.action = action;
  button.append(...content);
  return button;
}

function makeRow({ name, who, left, note = 'No note yet.' }) {
  const row = document.createElement('li');
  row.dataset.left = left;

  const what = document.createElement('span');
  what.textContent = \`\${name}, from \${who}:\`;

  const count = document.createElement('b');
  count.className = 'left';
  count.textContent = left;

  const plus = document.createElement('span');
  plus.setAttribute('aria-hidden', 'true');
  plus.textContent = '+';

  const tip = document.createElement('p');
  tip.className = 'note';
  tip.hidden = true;
  tip.textContent = note;

  row.append(what, ' ', count, ' left ',
    makeButton('take', plus, ' Take one'), makeButton('note', 'Note'), tip);
  return row;
}`,
        notes: [
          '`name`, `who` and `note` come from neighbours. All three go in through `textContent`, so nothing in them is read as HTML.',
          'The `${…}` in the string builds text. It is safe here because the result goes to `textContent`.',
          'The plus sign has `aria-hidden`, so a screen reader says "Take one" and not "plus Take one".',
          '`data-action` tells the listener what a button does.'
        ] },
      { label: 'board.js: one listener for the whole list', lang: 'js',
        code: `// board.js: first part, the clicks
const list = document.querySelector('#seeds');
const total = document.querySelector('#total');

list.append(
  makeRow({ name: 'Black Cherry tomato', who: 'Priya', left: 4, note: 'Sow indoors.' }),
  makeRow({ name: 'Runner bean', who: 'Owen', left: 2 }),
  makeRow({ name: 'Pot marigold', who: 'Lena', left: 5 })
);

function showTotal() {
  let sum = 0;
  for (const row of list.querySelectorAll('li')) sum += Number(row.dataset.left);
  total.textContent = \`\${sum} packets on the board\`;
}

function onListClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const row = button.closest('li');

  if (button.dataset.action === 'note') {
    const note = row.querySelector('.note');
    note.hidden = !note.hidden;
    return;
  }
  const left = Number(row.dataset.left) - 1;
  if (left === 0) row.remove();
  else {
    row.dataset.left = left;
    row.querySelector('.left').textContent = left;
  }
  showTotal();
}
showTotal();`,
        notes: [
          'At the start the total is 4 + 2 + 5 = **11**.',
          '`closest` starts at the target and climbs. A click on the plus sign, on the words or on the edge of the button all end at the same button.',
          '`if (!button) return` leaves clicks on the text of a row alone.',
          'The number in `data-left` is the truth, and the screen is written from it.'
        ] },
      { label: 'board.js: the form, and switching everything off', lang: 'js',
        code: `// board.js: second part, the form and the clean-up
const form = document.querySelector('#offer');

function onOffer(event) {
  event.preventDefault();
  const data = new FormData(form);
  list.append(makeRow({
    name: data.get('seed'),
    who: data.get('who'),
    left: Number(data.get('packets'))
  }));
  showTotal();
  form.reset();
}

function onKey(event) {
  if (event.key !== 'Escape') return;
  for (const note of list.querySelectorAll('.note')) note.hidden = true;
}

const controller = new AbortController();
const { signal } = controller;

list.addEventListener('click', onListClick, { signal });
form.addEventListener('submit', onOffer, { signal });
document.addEventListener('keydown', onKey, { signal });
list.addEventListener('touchstart', () => list.classList.add('touched'),
  { passive: true, signal });

function closeBoard() {
  controller.abort();
}`,
        notes: [
          '`preventDefault` stops the reload. The `required` and `min` checks of the form have already run, because `submit` fires only for a form that passes them.',
          '`FormData` reads the fields by their `name`. The values are strings, so the number is converted.',
          'All four listeners share one `signal`. After `closeBoard()`, a click on "Take one" does nothing.',
          'The `touchstart` listener only adds a class, so it can promise to be passive.'
        ] }
    ],
    demos: [
      {
        title: 'Follow one click',
        intro: 'Real listeners sit on the list, the row and the button, two on each: one for capture and one for bubble. Click the plus sign, then click the words "Take one", and compare the lines.',
        markup: `<div class="demo-controls"><label>Stop the journey <select class="ph-stop"><option value="none">nowhere</option><option value="list">in the capture listener of the list</option><option value="row">in the bubble listener of the row</option></select></label></div>
          <div class="demo-stage"><ul class="ph-list"><li class="ph-row"><span>Black Cherry tomato </span><button type="button" class="ph-btn"><span class="ph-ico" aria-hidden="true">+</span> Take one</button></li></ul><ol class="ph-log"></ol></div><p class="demo-readout ph-read" aria-live="polite"></p>`,
        css: '.ph-list{list-style:none;margin:0;padding:10px;border:1px dashed #8791a7;border-radius:8px}.ph-row{padding:8px;border:1px dashed #8791a7;border-radius:8px}.ph-btn{padding:8px 14px}.ph-ico{display:inline-block;padding:2px 12px;border:2px solid currentColor;border-radius:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), log = $('.ph-log');
          const names = { 1: 'capture phase (1)', 2: 'at the target (2)', 3: 'bubble phase (3)' };
          const clear = () => { G.clear(log); G.put($('.ph-read'), 'No click yet.'); };
          // Runs first, before the list: empty the log, and report when the click is over.
          $('.demo-stage').addEventListener('click', e => {
            G.clear(log);
            const button = e.target.closest('.ph-btn');
            if (!button) return;
            const where = e.target === button ? 'button' : 'span with the plus sign';
            setTimeout(() => G.put($('.ph-read'), 'The target was the ' + where + '. Listeners that ran: ' + log.children.length + ' of 6.' + ($('.ph-stop').value === 'none' ? '' : ' The journey was stopped.')), 0);
          }, true);
          [['.ph-list', 'list'], ['.ph-row', 'row'], ['.ph-btn', 'button']].forEach(([sel, key]) => {
            [true, false].forEach(capture => $(sel).addEventListener('click', e => {
              log.appendChild(G.el('li', {}, key + ', ' + (capture ? 'capture' : 'bubble') + ' listener: ' + names[e.eventPhase]));
              const stop = $('.ph-stop').value;
              if ((stop === 'list' && key === 'list' && capture) || (stop === 'row' && key === 'row' && !capture)) e.stopPropagation();
            }, capture));
          });
          $('.ph-stop').addEventListener('change', clear);
          clear();
        },
        read: 'A click on the plus sign gives six lines: three in the capture phase, then three in the bubble phase, because the target is the span inside the button. A click on the words makes the button the target, so its two lines say phase 2. Stopping in the capture listener of the list leaves one line. Stopping in the bubble listener of the row leaves five, and the list never hears the bubble. With the keyboard the target is always the button.'
      },
      {
        title: 'The board, wired three ways',
        intro: 'Choose how the buttons are wired. Then add the offer from Hana and press "Take one" on the words and on the plus sign.',
        markup: `<div class="demo-controls"><label>Wiring <select class="bd-kind"><option value="each">a listener on each button at the start</option><option value="matches">one on the list, using matches</option><option value="closest">one on the list, using closest</option></select></label><button type="button" class="bd-add">Hana offers 3 sweet pea</button><button type="button" class="bd-again">Start again</button></div>
          <div class="demo-stage"><div class="bd-board"></div><p class="bd-total"></p></div><p class="demo-readout bd-read" aria-live="polite"></p>`,
        css: '.bd-board ul{margin:0;padding-left:1.2em}.bd-board li{margin:6px 0}.bd-board button{padding:6px 12px;margin-left:8px}.bd-ico{display:inline-block;padding:1px 10px;border:2px solid currentColor;border-radius:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), board = $('.bd-board');
          let handled = false;
          const say = t => G.put($('.bd-read'), t);
          const total = () => { let n = 0; board.querySelectorAll('li').forEach(li => { n += Number(li.dataset.left); }); G.put($('.bd-total'), n + ' packets on the board'); };
          const row = (name, left) => G.el('li', { 'data-left': left }, G.el('span', { class: 'bd-name' }, name + ': '), G.el('b', {}, left), ' left',
            G.el('button', { type: 'button', 'aria-label': 'Take one ' + name }, G.el('span', { class: 'bd-ico', 'aria-hidden': 'true' }, '+'), ' Take one'));
          function take(button) {
            const li = button.closest('li'), name = li.querySelector('.bd-name').textContent.slice(0, -2), left = Number(li.dataset.left) - 1;
            if (left === 0) li.remove(); else { li.dataset.left = left; G.put(li.querySelector('b'), left); }
            handled = true; total();
            say('Taken: ' + name + (left === 0 ? '. None left, so the row is removed.' : '. ' + left + ' left.'));
          }
          function start() {
            const kind = $('.bd-kind').value, ul = G.el('ul', {}, row('Black Cherry tomato', 4), row('Runner bean', 2), row('Pot marigold', 5));
            if (kind === 'each') ul.querySelectorAll('button').forEach(b => b.addEventListener('click', () => take(b)));
            else ul.addEventListener('click', e => { const b = kind === 'matches' ? (e.target.matches('button') ? e.target : null) : e.target.closest('button'); if (b) take(b); });
            G.put(board, ul); $('.bd-add').disabled = false; total(); say('Three offers, 11 packets.');
          }
          board.addEventListener('click', e => {
            if (!handled && e.target.closest('button')) say('Nothing happened. ' + ($('.bd-kind').value === 'each' ? 'This button has no listener.' : 'The target was the plus sign, and it is not a button.'));
            handled = false;
          });
          $('.bd-add').addEventListener('click', () => { board.querySelector('ul').appendChild(row('Sweet pea', 3)); $('.bd-add').disabled = true; total(); say('Hana has added a row.'); });
          $('.bd-kind').addEventListener('change', start);
          $('.bd-again').addEventListener('click', start);
          start();
        },
        read: 'With a listener on each button, the first three rows work and sweet pea does nothing. With matches, sweet pea works too, but a click on the plus sign does nothing on any row. A press with the keyboard still works there, because the target is then the button itself, which is why this fault hides. With closest every row works, wherever you press.'
      }
    ],
    mistakes: [
      { wrong: 'I use `innerHTML` because it is shorter, and there is no `<script>` tag in it anyway.', right: 'Attributes such as `onerror` run code without any script tag. Use `textContent` for text from other people.' },
      { wrong: '`addEventListener(\'click\', take())`', right: 'This calls `take` at once and hands over its result. Write `take` without brackets.' },
      { wrong: 'I add a listener to every button, also after adding rows.', right: 'One listener on the list serves all rows, old and new.' },
      { wrong: 'I test `event.target.matches(\'button\')` in the delegated listener.', right: 'The target may be an element inside the button. Use `event.target.closest(\'button\')`.' },
      { wrong: '`preventDefault()` stops the event from reaching parents.', right: 'It only cancels the browser\'s own action. `stopPropagation()` is what stops the journey.' },
      { wrong: 'I delegate `focus` to the form, like `click`.', right: '`focus` does not bubble. Use `focusin`, or listen in the capture phase.' },
      { wrong: 'The elements are gone, so their listeners are no problem.', right: 'Listeners on `window` or `document` stay until you remove them, and they can keep old data alive. Use a `signal`.' }
    ],
    say: [
      'The browser parses HTML into the DOM, a tree of objects. I find elements with querySelector, change them through properties such as textContent and classList, and create them with createElement and append. For text from users I never use innerHTML, because it parses HTML and can run code through attributes.',
      'An event travels in three phases. It goes down from window towards the target, which is the capture phase, reaches the target, and bubbles back up. addEventListener listens in the bubble phase unless I pass capture true. target is where it started and currentTarget is where my listener sits.',
      'For lists I use delegation: one listener on the parent, and event.target.closest to find the button that was meant. It covers rows added later. Some events such as focus do not bubble, so there I use focusin or capture.',
      'preventDefault cancels the default action, such as a form reload. stopPropagation stops the travel, and I use it rarely. To clean up, I give all listeners one AbortController signal and call abort.'
    ],
    follow: [
      ['What is the difference between the DOM and the HTML source?', 'The source is the text that the server sent. The DOM is the live tree that the browser built from it. The browser may add missing elements, such as a `tbody` in a table, and scripts change the tree afterwards. The Elements panel shows the DOM, and "view source" shows the text.'],
      ['When would you not use delegation?', 'When there is one element and no list, a listener on it is simpler. I also avoid it for events that do not bubble, and for very frequent ones such as `pointermove`, where a listener high up would run for every movement over everything below it.'],
      ['Why prefer `addEventListener` to `onclick`?', 'It allows many listeners for the same event, and it takes options such as `once`, `capture`, `passive` and `signal`. The property holds only one function, and another script can overwrite it without any error.'],
      ['How can a listener cause a memory leak?', 'A listener holds its function, and the function holds the variables it uses. If it sits on `window` or `document`, it lives as long as the page. In a page that builds and destroys views many times, each visit adds another one. The signal of an `AbortController` removes them together.'],
      ['What does `stopImmediatePropagation()` add?', 'It stops the journey like `stopPropagation()`, and it also stops the **other** listeners on the same element from running. I would look for a way without it, because it makes the order of registration matter.']
    ],
    quiz: [
      ['The script runs in the `<head>` without `defer`, and `document.querySelector(\'#seeds\')` gives `null`. Why?', 'The HTML below the script has not been parsed yet, so the list does not exist. Add `defer` or use `type="module"`.'],
      ['A neighbour offers a seed called `<b>Huge</b> pumpkin`. What does the page show with `textContent`?', 'The exact characters, angle brackets included. Nothing is bold, because no element is made.'],
      ['You click the plus sign. In the listener on the list, what are `event.target` and `event.currentTarget`?', 'The target is the span with the plus sign. The current target is the list, because its listener is running.'],
      ['Which runs first: a capture listener on `document`, or a normal listener on the list?', 'The one on `document`. The capture phase goes down before the bubble phase comes up.'],
      ['Owen has 2 packets and Lena 5. Somebody presses "Take one" on Owen\'s row twice, starting from 11. What is the total?', '**9** packets. Owen\'s row is removed after the second press.'],
      ['Somebody moves the code that adds a row from the `submit` listener to a `click` listener on the "Offer" button. Now rows without a seed name appear, although the field is `required`. Why?', 'The click comes before the browser checks the fields. `submit` fires only when all checks have passed, so that is the right place.'],
      ['After `controller.abort()`, what happens to a click on "Take one"?', 'Nothing, because the listener on the list was added with that signal and has been removed. The button is still on the page.']
    ],
    takeaways: [
      'The DOM is a live tree built from the HTML, and the screen is drawn from the tree.',
      'Text from other people goes in with `textContent` or `append`, never with `innerHTML`.',
      'An event goes down (capture), arrives (target) and goes up (bubble).',
      '`target` is where it started; `currentTarget` is where your listener sits.',
      'One listener on the parent plus `closest` handles old and new rows.',
      '`focus`, `blur` and `mouseenter` do not bubble.',
      '`preventDefault` stops the browser\'s action; `stopPropagation` stops the journey.',
      'Remove listeners with a shared `AbortController` signal.'
    ],
    related: ['accessibility-basics', 'async-js', 'devtools', 'js-dom-events', 'xss'],
    staff: [
      'Forbid `innerHTML` with variables through a lint rule, and consider Trusted Types.',
      'Put delegated listeners on the nearest stable parent, not on `document` by habit.',
      'Move the focus on purpose when your code removes the element that had it.',
      'Read all sizes before you write styles, and measure before you optimise.'
    ],
    sources: [
      ['MDN: Introduction to the DOM', 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction'],
      ['MDN: EventTarget: addEventListener()', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['MDN: Event bubbling', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling'],
      ['MDN: Element: innerHTML', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML'],
      ['MDN: Element: closest()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/closest']
    ],
    portal: {
      good: [
        'An event travels down to the target (capture) and back up (bubble). `target` is where it started, `currentTarget` is where the listener sits.',
        'Use one delegated listener with `closest`, put user text in with `textContent`, and remove listeners with an `AbortController` signal.'
      ],
      code: { lang: 'js', tags: ['dom', 'events', 'delegation', 'security'], src: "list.addEventListener('click', event => {\n  const button = event.target.closest('button[data-action]');\n  if (!button) return;\n  button.closest('li').remove();\n}, { signal: controller.signal });" }
    }
  });
})();
