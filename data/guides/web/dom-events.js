(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('dom-events', {
    schema: 3,
    id: 'dom-events',
    track: 'web',
    order: 9,
    level: 'Easy',
    title: 'The DOM and events',
    concepts: ['dom', 'events', 'delegation', 'security'],
    verified: '2026-12-29',
    goal: 'After this guide you can find and change elements with JavaScript, react to clicks and typing, and handle a whole list with one listener.',
    ask: ['How do you **find, change, create and remove** elements on a page?', 'What are the **capture, target and bubble** phases of an event?', 'What is **event delegation**, and when is it useful?', 'What is the difference between **`preventDefault()`** and **`stopPropagation()`**?'],
    plain: 'How does JavaScript change a page, and how does it know that somebody clicked?',
    start: {
      know: 'You know HTML elements, and you can write a function in JavaScript.',
      need: 'The boxes in this guide hold HTML **and** JavaScript. Press **Run**, then use the small page below the code.'
    },
    words: [
      ['DOM', 'The page as a tree of objects that JavaScript can read and change.'], ['Element', 'One HTML element as an object in this tree.'], ['Event', 'Something that happens on the page, such as a click.'], ['Listener', 'A function that runs when an event happens.'], ['Event object', 'The details about an event.'], ['Bubbling', 'The event goes up from the clicked element to its parents.'], ['Delegation', 'One listener on the parent handles all children.'], ['Default action', 'What the browser does by itself, such as sending a form.'], ['XSS', 'An attack: foreign code runs on your page.'],
      ['Node', 'Any part of the tree: an element, a text or a comment.'],
      ['Propagation', 'The way of an event through the tree.'],
      ['data attribute', 'Your own attribute in the HTML. Its name starts with `data-`.']
    ],
    big: [
      'The browser reads your HTML and builds objects from it, one for each element. These objects form a tree. JavaScript does not change the HTML file. It changes these objects, and the browser shows the change at once.',
      { figure: 'tree' },
      'Nearly everything you do with JavaScript on a page has three parts: **find** an element, **listen** for an event, **change** something.'
    ],
    lesson: [
      {
        title: 'Finding elements',
        body: [
          { word: ['DOM', 'The letters stand for Document Object Model. You reach it through the variable `document`.'] },
          { word: ['Element', 'An object for one tag of the page, for example for an `<h1>`.'] },
          { word: ['Node', 'Any part of the tree. Each element is a node, and so is each piece of text inside it.'] },
          { lines: { lang: 'js', rows: [
            ["document.querySelector('h1')", 'The first `<h1>` on the page.'],
            ["document.querySelector('.note')", 'The first element with the class `note`. You write the same selectors as in CSS.'],
            ["document.querySelectorAll('li')", '**All** `<li>` elements, as a list.'],
            ["list.querySelector('li')", 'Searches only inside the element `list`.']
          ] } },
          { play: { id: 'find', title: 'Try it', run: true, height: 170, task: 'Run it. Then search for `.price` instead of `h2` and show its text.', html: "<h2>Notebook</h2>\n<p class=\"price\">3.50</p>\n\n<script>\nconst title = document.querySelector('h2');\nconsole.log(title.textContent);\nconsole.log(document.querySelector('h3'));\n</script>", solution: "<h2>Notebook</h2>\n<p class=\"price\">3.50</p>\n\n<script>\nconst price = document.querySelector('.price');\nconsole.log(price.textContent);\n</script>" } },
          { think: { q: 'There is no `<h3>` on the page. What does `querySelector` give you?', a: '`null`. If you then write `.textContent` after it, you get the error "Cannot read properties of null". It is one of the most common errors, and it means: the element was not found.' } },
          'The list from `querySelectorAll` is a **NodeList**. It looks like an array, and `for…of`, `forEach` and `length` work. But `map` and `filter` do not. Turn it into a real array first: `[...document.querySelectorAll(\'li\')]`.',
          '**Is the element there yet?** From the first guide you know that the browser reads the HTML from top to bottom. A script that runs too early finds nothing. There are three ways to be on the safe side:',
          { lines: { lang: 'html', rows: [
            ['<script src="app.js" defer></script>', 'The script runs when all the HTML has been read. This is the normal way.'],
            ['<script type="module" src="app.js"></script>', 'A module does the same by itself.'],
            ["document.addEventListener('DOMContentLoaded', start);", 'In the JavaScript itself: the browser reports `DOMContentLoaded` when the tree is complete. Then it runs your function `start`.']
          ] } },
          'With `defer` you do not need the third way. You will meet it in older code.'
        ]
      },
      {
        title: 'Changing elements',
        body: [
          'An element has properties and methods. You use them to change what the user sees:',
          { lines: { lang: 'js', rows: [
            ["title.textContent = 'New title';", 'Replaces the text.'],
            ["title.classList.add('big');", 'Adds a class. The style for it stands in the CSS.'],
            ["title.classList.toggle('open');", 'Adds the class if it is missing, and removes it if it is there.'],
            ["link.setAttribute('href', '/about');", 'Sets an attribute.'],
            ['button.disabled = true;', 'The button can no longer be pressed.'],
            ['input.value', 'The text that the user typed into a field.']
          ] } },
          'There is also `innerHTML`. It reads the text as **HTML**. This is dangerous when the text comes from a user:',
          { word: ['XSS', 'Somebody types HTML with code into a form. Your page shows it with `innerHTML`, and the code runs for every visitor.'] },
          { play: { id: 'inner', title: 'Try it', run: true, height: 190, task: 'The text comes from a user. Compare the two results, then look at the code.', html: "<p id=\"a\"></p>\n<p id=\"b\"></p>\n\n<script>\nconst text = 'Hello <img src=\"x\" onerror=\"console.log(\\'My code runs!\\')\">';\n\ndocument.querySelector('#a').textContent = text;\ndocument.querySelector('#b').innerHTML = text;\n</script>" } },
          '`textContent` shows exactly the characters. `innerHTML` made a real image out of them, and its `onerror` code ran. **So use `textContent` for text.**',
          { think: { q: 'Is it enough to remove all `<script>` tags from the text?', a: 'No. The example has no `<script>` tag at all. Code can hide in many attributes, such as `onerror`. `textContent` is the safe way.' } },
          '**Your own data in the HTML.** Often JavaScript has to know which product a row belongs to. For this you may invent your own attributes, if the name starts with `data-`:',
          { word: ['data attribute', 'Your own attribute, such as `data-id="42"`. The browser ignores it, and your code can read it.'] },
          { lines: { lang: 'html', rows: [
            ['<li data-id="42" data-in-stock="true">Pen</li>', 'Two values of your own.'],
            ['li.dataset.id', 'In JavaScript: `\'42\'`. It is always a text, so use `Number(…)` if you need a number.'],
            ['li.dataset.inStock', 'The hyphen disappears, and the next letter becomes a capital: `in-stock` turns into `inStock`.'],
            ["document.querySelector('[data-id=\"42\"]')", 'You can also search for it, with the attribute selector from the CSS guide.']
          ] } },
          'Everybody can read and change these attributes in the developer tools. So never put a secret or a price that counts there.'
        ]
      },
      {
        title: 'Creating and removing elements',
        body: [
          { lines: { lang: 'js', rows: [
            ["const li = document.createElement('li');", 'Creates a new `<li>`. It is not on the page yet.'],
            ["li.textContent = 'Milk';", 'Gives it a text.'],
            ['list.append(li);', 'Puts it into the list, at the end. Now you can see it.'],
            ['li.remove();', 'Removes it from the page.']
          ] } },
          { play: { id: 'create', title: 'Try it', run: true, height: 170, task: 'The code adds two items. Add a third colour to the array and run it again.', html: "<ul></ul>\n\n<script>\nconst list = document.querySelector('ul');\n\nfor (const colour of ['red', 'green']) {\n  const li = document.createElement('li');\n  li.textContent = colour;\n  list.append(li);\n}\n</script>", solution: "<ul></ul>\n\n<script>\nconst list = document.querySelector('ul');\n\nfor (const colour of ['red', 'green', 'blue']) {\n  const li = document.createElement('li');\n  li.textContent = colour;\n  list.append(li);\n}\n</script>" } },
          { think: { q: 'You create an element, but it does not appear. What did you probably forget?', a: '`append`. After `createElement`, the element exists only in memory.' } },
          'Some more ways to put an element in its place:',
          { table: { head: ['Method', 'Where the new element goes'], rows: [['`list.append(li)`', 'Inside, at the end'], ['`list.prepend(li)`', 'Inside, at the start'], ['`old.before(li)`', 'In front of `old`, next to it'], ['`old.after(li)`', 'Behind `old`, next to it'], ['`old.replaceWith(li)`', 'In the place of `old`']] } },
          'An element can be only in **one** place. If you append an element that is already on the page, it moves. It is not copied.',
          '**Adding many elements.** After changes, the browser has to calculate the layout again. So collect the new elements first and add them in one go. A **DocumentFragment** is a container for exactly this purpose:',
          { lines: { lang: 'js', rows: [
            ['const box = document.createDocumentFragment();', 'An empty container. It is not on the page.'],
            ['for (const name of names) {', 'For each name:'],
            ["  const li = document.createElement('li');", 'create an element,'],
            ['  li.textContent = name;', 'give it its text,'],
            ['  box.append(li);', 'and put it into the container. The page does not change yet.'],
            ['}', 'All elements are ready.'],
            ['list.append(box);', 'Now all of them move to the page at once. The container itself disappears.']
          ] } },
          'You get the same result with an array: `list.append(...items)`. Both are fine.'
        ]
      },
      {
        title: 'Reacting to events',
        body: [
          { word: ['Event', 'The browser reports what happens: `click`, `input` (typing), `submit` (a form is sent), `keydown` (a key).'] },
          { word: ['Listener', 'Your function for an event. You connect it with `addEventListener`.'] },
          { lines: { lang: 'js', rows: [
            ["button.addEventListener('click', () => {", 'For this button: when a click happens, run the function.'],
            ['  count = count + 1;', 'Runs at each click, and not before.'],
            ['  output.textContent = count;', 'Shows the new number.'],
            ['});', 'The end of the function and of the call.']
          ] } },
          { play: { id: 'click', title: 'Try it', run: true, height: 130, task: 'Press Run, then press the button. After that, change the code so that each click adds 5.', html: "<button>Add</button>\n<p>0</p>\n\n<script>\nconst button = document.querySelector('button');\nconst output = document.querySelector('p');\nlet count = 0;\n\nbutton.addEventListener('click', () => {\n  count = count + 1;\n  output.textContent = count;\n});\n</script>", solution: "<button>Add</button>\n<p>0</p>\n\n<script>\nconst button = document.querySelector('button');\nconst output = document.querySelector('p');\nlet count = 0;\n\nbutton.addEventListener('click', () => {\n  count = count + 5;\n  output.textContent = count;\n});\n</script>" } },
          { think: { q: 'What is wrong with `button.addEventListener(\'click\', save())`?', a: 'The brackets call `save` at once, when the page loads. You have to pass the function itself: `save`, without brackets.' } }
        ]
      },
      {
        title: 'The event object',
        body: [
          { word: ['Event object', 'The browser gives it to your function. By convention, the parameter is called `event`.'] },
          { lines: { lang: 'js', rows: [
            ["input.addEventListener('input', event => {", 'Runs after each change in the text field.'],
            ['  console.log(event.target.value);', '`event.target` is the element where the event happened. Here it is the field.'],
            ['});', 'The end.']
          ] } },
          { word: ['Default action', 'Some elements do something by themselves. A link opens a page, and a form is sent and loads a new page.'] },
          'If you want to handle a form with JavaScript, stop this with `event.preventDefault()`:',
          { play: { id: 'form', title: 'Try it', run: true, height: 170, task: 'Type a name and press the button. The page does not load again, because of `preventDefault()`.', html: "<form>\n  <label>Name <input name=\"name\"></label>\n  <button>Save</button>\n</form>\n<p></p>\n\n<script>\nconst form = document.querySelector('form');\n\nform.addEventListener('submit', event => {\n  event.preventDefault();\n  const name = form.elements.name.value;\n  document.querySelector('p').textContent = 'Saved: ' + name;\n});\n</script>" } },
          { think: { q: 'Why do you listen for `submit` on the form, and not for `click` on the button?', a: 'You can also send a form with the Enter key. `submit` covers both ways.' } },
          '`form.elements` in the example holds all fields of the form. You reach each field by its `name`. So `form.elements.name` is the field with `name="name"`, and `.value` is its text.',
          'What else is in the event object depends on the event:',
          { table: { title: 'Useful properties', head: ['Event', 'Property', 'What it says'], rows: [['`keydown`', '`event.key`', 'The key, such as `\'Enter\'` or `\'a\'`'], ['`click`', '`event.clientX`, `event.clientY`', 'The position in the window'], ['all', '`event.type`', 'The name of the event, such as `\'click\'`'], ['all', '`event.target`', 'Where it happened']] } }
        ]
      },
      {
        title: 'The way of an event',
        body: [
          'You click on a button that is inside a list. The click also counts for the list and for the page. The event visits all of them, in three phases:',
          { ordered: ['**Capture:** down from the page to the clicked element.', '**Target:** at the clicked element.', '**Bubble:** up again through all parents.'] },
          { figure: 'phases' },
          { word: ['Bubbling', 'The way up. Listeners normally run in this phase: first at the button, then at its parent, and so on.'] },
          { word: ['Propagation', 'The whole way of an event through the tree: down, target and up again.'] },
          '**Why does the browser do this?** Because a click on a part is also a click on the whole. If you click on a word inside a button, you mean the button. Without bubbling, the button would not notice.',
          { demo: 0 },
          'In a listener, two properties are easy to confuse. `event.target` is where the event **started**. `event.currentTarget` is the element where **this listener** is registered.',
          { think: { q: 'What is the difference between `preventDefault()` and `stopPropagation()`?', a: '`preventDefault()` stops what the **browser** would do, for example open a link. `stopPropagation()` stops the event on its **way**, so the parents do not hear about it.' } },
          'There are three methods that are easy to mix up:',
          { table: { title: 'What exactly is stopped?', head: ['Method', 'The browser\'s own action', 'Parents', 'Other listeners on the same element'], rows: [['`preventDefault()`', 'stopped', 'still hear it', 'still run'], ['`stopPropagation()`', 'still happens', 'do not hear it', 'still run'], ['`stopImmediatePropagation()`', 'still happens', 'do not hear it', 'do **not** run']] } },
          'Use the two `stop…` methods rarely. Other parts of the page may rely on hearing the event, for example a menu that closes when you click outside it.',
          'And if you want a listener to run on the way **down**, add a third argument: `parent.addEventListener(\'click\', check, { capture: true })`. Then the parent comes first, before the child.'
        ]
      },
      {
        title: 'One listener for the whole list',
        body: [
          'A list has 100 rows with a delete button each. You could register 100 listeners. But new rows would have none. Because events bubble, one listener on the list is enough.',
          { word: ['Delegation', 'The parent listens, and `event.target` tells you which child was clicked.'] },
          { lines: { lang: 'js', rows: [
            ["list.addEventListener('click', event => {", 'One listener, on the `<ul>`.'],
            ["  const button = event.target.closest('button');", '`closest` goes up from the clicked element and gives the first match. It also works when an icon inside the button was clicked.'],
            ['  if (!button) return;', 'The click was somewhere else in the list. Do nothing.'],
            ["  button.closest('li').remove();", 'Remove the row of this button.'],
            ['});', 'The end.']
          ] } },
          { play: { id: 'deleg', title: 'Try it', run: true, height: 190, task: 'Add rows, and delete old and new ones. There is only one listener for all delete buttons.', html: "<button id=\"add\">Add row</button>\n<ul>\n  <li>Row 1 <button>Delete</button></li>\n</ul>\n\n<script>\nconst list = document.querySelector('ul');\nlet n = 1;\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  n = n + 1;\n  const li = document.createElement('li');\n  const del = document.createElement('button');\n  del.textContent = 'Delete';\n  li.append('Row ' + n + ' ', del);\n  list.append(li);\n});\n\nlist.addEventListener('click', event => {\n  const button = event.target.closest('button');\n  if (!button) return;\n  button.closest('li').remove();\n});\n</script>" } },
          { think: { q: 'Why do new rows work without a new listener?', a: 'The listener is on the list, and the list was there from the beginning. A click on a new row bubbles up to it like every other click.' } },
          'With several buttons in each row, you also need to know which one it was. That is a job for a data attribute: `<button data-action="delete">`. In the listener you then ask `if (button.dataset.action === \'delete\')`.'
        ]
      }
    ],
    deeper: [
      { title: 'Removing listeners', body: [
        'A listener keeps its function in memory, and everything that this function uses. If your code opens and closes a window many times, old listeners pile up. Each click then runs the same code several times.',
        'The simplest way to remove several at once is an `AbortController`. This is an object with two parts: a **signal** that you hand out, and the method `abort()`, which tells everybody with this signal to stop.',
        { code: { label: 'cleanup', lang: 'js', src: "const stop = new AbortController();\n\nwindow.addEventListener('resize', draw, { signal: stop.signal });\nwindow.addEventListener('keydown', close, { signal: stop.signal });\n\nstop.abort(); // removes both", notes: ['`abort()` removes all listeners that got this signal. With `removeEventListener` you would need the same function again, so an arrow function without a name cannot be removed that way.'] } }
      ] },
      { title: 'Events that do not bubble', body: [
        '`focus` (an element gets the focus), `blur` (it loses it), `mouseenter` and `mouseleave` do not bubble, so delegation does not work with them. Use `focusin` and `focusout`, or `mouseover` and `mouseout`. These do bubble.'
      ] },
      { title: 'passive', body: [
        'With `{ passive: true }` you promise that your listener does not call `preventDefault()`. Then the browser can scroll at once and does not have to wait for your function. This is useful for `touchmove` and `wheel`.'
      ] },
      { title: 'Reading and writing in turns is slow', body: [
        'When you read a size such as `offsetHeight` after changing a style, the browser must calculate the layout at once. In a loop, that gets slow. Read all sizes first, then write all changes.'
      ] },
      { title: 'DOMContentLoaded and load', body: [
        'The browser reports two moments while it loads a page. `DOMContentLoaded` means: the HTML has been read, the tree is complete, and the scripts with `defer` have run. `load` means: images, styles and everything else have arrived too.',
        'For your code, the first one is nearly always the right one. If you wait for `load`, a slow image keeps your buttons dead for seconds, although they are already visible.'
      ] }
    ],
    walk: [
      'Now all parts together: a small list. You type a text, add it, and delete it again.',
      { code: { label: 'list.js', lang: 'js', src: "const form = document.querySelector('form');\nconst list = document.querySelector('ul');\n\nform.addEventListener('submit', event => {\n  event.preventDefault();\n  const input = form.elements.text;\n  const text = input.value.trim();\n  if (!text) return;\n\n  const li = document.createElement('li');\n  const del = document.createElement('button');\n  del.textContent = 'Delete ' + text;\n  li.append(text, ' ', del);\n  list.append(li);\n\n  input.value = '';\n  input.focus();\n});\n\nlist.addEventListener('click', event => {\n  event.target.closest('button')?.closest('li').remove();\n});", notes: [
        '**`preventDefault()`** stops the browser from loading a new page.',
        '**`trim()`** removes spaces at both ends. An empty text is not added.',
        '**`append`** takes elements and texts. A text always stays a text, so user input is safe here.',
        '**`input.focus()`** puts the cursor back into the field, so that the user can type the next entry.',
        '**The second listener** is the delegation from step 7. The `?.` means: do nothing if there was no button.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', run: true, height: 190, task: 'Show below the field how many characters the user has typed. Listen for `input`, and read `input.value.length`.', html: "<label>Message <input></label>\n<p>0 characters</p>\n\n<script>\nconst input = document.querySelector('input');\nconst output = document.querySelector('p');\n\n// your code\n</script>", solution: "<label>Message <input></label>\n<p>0 characters</p>\n\n<script>\nconst input = document.querySelector('input');\nconst output = document.querySelector('p');\n\ninput.addEventListener('input', () => {\n  output.textContent = input.value.length + ' characters';\n});\n</script>" } }
    ],
    mistakes: [
      { wrong: "`addEventListener('click', save())`", right: 'This calls `save` at once. Pass the function: `save`.' },
      { wrong: 'Using `innerHTML` to show what a user typed.', right: 'It can run foreign code. Use `textContent` or `append`.' },
      { wrong: 'Registering a listener on each row, also for new rows.', right: 'Use one listener on the list, with `closest`.' },
      { wrong: 'The script runs before the element exists.', right: '`querySelector` gives `null`. Load the script with `defer`, or with `type="module"`.' },
      { wrong: 'Calling `stopPropagation()` to stop a link.', right: 'For that you need `preventDefault()`. The first one only stops the way of the event.' },
      { wrong: '`document.querySelectorAll(\'li\').map(…)`', right: 'A NodeList has no `map`. Write `[...document.querySelectorAll(\'li\')].map(…)`.' },
      { wrong: 'Calculating with `li.dataset.price` directly.', right: 'It is a text, so `+` puts texts together. Use `Number(li.dataset.price)`.' }
    ],
    say: [
      'The browser turns the HTML into the DOM, a tree of objects. I find elements with querySelector, change them with textContent and classList, and create new ones with createElement and append. For text from users I never use innerHTML, because it can run code.',
      'An event goes down to the target in the capture phase and up again in the bubble phase. Listeners normally run on the way up. target is where the event started, and currentTarget is where my listener is.',
      'Because events bubble, one listener on the parent can handle all children, also the ones that are added later. This is called event delegation. preventDefault stops the action of the browser, and stopPropagation stops the way of the event.'
    ],
    follow: [
      ['What is the difference between the DOM and the HTML source?', 'The source is the text from the server. The DOM is what the browser built from it, and scripts change it later. The Elements panel in the DevTools shows the DOM.'],
      ['When is delegation not a good idea?', 'With a single button it is not needed. It also does not work with events that do not bubble, such as `focus`. And I put the listener on the nearest parent, not on `document`.'],
      ['How do you add 1000 rows quickly?', 'I create them all first and add them with one `append(...rows)`. If there are many more, I show only the visible rows.'],
      ['What does `{ once: true }` do?', 'The listener runs one time and is then removed by itself.'],
      ['What is the difference between `stopPropagation` and `stopImmediatePropagation`?', 'Both keep the event from travelling on to the parents. `stopImmediatePropagation` also stops the other listeners on the same element.'],
      ['What are data attributes for?', 'They connect an element with my data, for example the id of a product. I write `data-id` in the HTML and read it with `element.dataset.id`. The value is always a text.'],
      ['When does `DOMContentLoaded` fire?', 'When the HTML has been read completely and the deferred scripts have run. It does not wait for images. With `defer` I normally do not need it.']
    ],
    quiz: [
      ['How do you find all elements with the class `item`?', "`document.querySelectorAll('.item')`."],
      ['What does `querySelector` give you when nothing matches?', '`null`.'],
      ['Which is safe for user input, `textContent` or `innerHTML`?', '`textContent`.'],
      ['A listener is on the `<ul>`, and you click a `<button>` inside. What are `target` and `currentTarget`?', '`target` is the button, `currentTarget` is the `<ul>`.'],
      ['Which method stops a form from loading a new page?', '`event.preventDefault()` in a `submit` listener.'],
      ['In which order do the phases come?', 'Capture (down), target, bubble (up).'],
      ['How do you read `data-user-id="7"` in JavaScript?', '`element.dataset.userId`. It gives the text `\'7\'`.'],
      ['You call `list.append(li)` with an `li` that is already at another place on the page. What happens?', 'It moves to the new place. An element can be only in one place.'],
      ['Which method also stops the other listeners on the same element?', '`stopImmediatePropagation()`.']
    ],
    takeaways: [
      'The DOM is a tree of objects. Change the objects, and the page changes.',
      'Find with `querySelector`, change with `textContent` and `classList`, create with `createElement` and `append`.',
      'Never put text from users into `innerHTML`.',
      '`addEventListener` connects a function to an event.',
      'Events go down, arrive, and bubble up.',
      'One listener on the parent plus `closest` handles old and new children.',
      '`preventDefault` stops the browser, `stopPropagation` stops the event on its way.',
      'Put your own data into `data-` attributes and read it with `dataset`.',
      'Create many elements first, then add them in one step.'
    ],
    figures: [
      {
        id: 'tree', viewBox: '0 0 360 210', title: 'A page as a tree',
        desc: 'At the top document, below it body, below that h1 and ul, and below ul two li elements.',
        caption: 'Every element has one parent, and it can have children.',
        svg: `${B(120, 6, 120, 36, 'f-grey', 'document')}${L('M180 42 V58')}${B(130, 58, 100, 36, 'f-blue', 'body')}${L('M170 94 L90 112')}${L('M190 94 L250 112')}${B(40, 112, 90, 36, 'f-green', 'h1')}${B(206, 112, 90, 36, 'f-green', 'ul')}${L('M240 148 L206 166')}${L('M262 148 L304 166')}${B(160, 166, 86, 36, 'f-yellow', 'li')}${B(262, 166, 86, 36, 'f-yellow', 'li')}`
      },
      {
        id: 'phases', viewBox: '0 0 360 230', title: 'Down, target, up',
        desc: 'Four boxes one below the other: document, ul, li, button. On the left an arrow goes down with the label capture, on the right an arrow goes up with the label bubble. The button is the target.',
        caption: 'Most listeners run on the way up.',
        svg: `${B(110, 8, 140, 40, 'f-grey', 'document')}${B(110, 62, 140, 40, 'f-blue', 'ul')}${B(110, 116, 140, 40, 'f-blue', 'li')}${B(110, 170, 140, 44, 'f-yellow', 'button')}${A('M88 14 V200')}${A('M272 200 V14')}${T(44, 100, '1. capture')}${T(318, 100, '3. bubble')}${T(318, 197, '2. target', 'd-dim d-small d-mid')}`
      }
    ],
    demos: [
      {
        title: 'Follow a click',
        intro: 'Three boxes stand inside each other, and each has a listener. Click the button and read the order.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="bu-c"> Use the capture phase</label><label><input type="checkbox" class="bu-s"> li calls stopPropagation()</label></div><div class="demo-stage"><div class="bu-box" data-n="ul">ul<div class="bu-box" data-n="li">li<br><button type="button" data-n="button">button</button></div></div></div><p class="demo-readout bu-r" aria-live="polite"></p>`,
        css: '.bu-box{border:2px solid var(--line);border-radius:8px;padding:12px;margin:6px 0}',
        js(root, G) {
          const $ = s => root.querySelector(s); let log = [], stop = new AbortController();
          function wire() {
            stop.abort(); stop = new AbortController();
            for (const el of root.querySelectorAll('[data-n]')) el.addEventListener('click', e => {
              log.push(el.dataset.n); const halt = el.dataset.n === 'li' && $('.bu-s').checked; if (halt) e.stopPropagation();
              G.put($('.bu-r'), 'Order: ' + log.join(', then ') + '.' + (halt ? ' The li stopped the event here.' : ''));
            }, { capture: $('.bu-c').checked, signal: stop.signal });
          }
          root.querySelector('.bu-box').addEventListener('click', () => { log = []; }, true);
          for (const s of ['.bu-c', '.bu-s']) $(s).addEventListener('change', () => { G.put($('.bu-r'), 'Now click the button.'); wire(); });
          G.put($('.bu-r'), 'Click the button.'); wire();
        },
        read: 'Normally the order is button, li, ul: from the inside to the outside. With the capture phase it is the other way round.'
      }
    ],
    prereqs: [['html-basics', 'elements and attributes'], ['js-basics', 'functions and variables'], ['js-objects-arrays', 'objects, methods and callbacks']],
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
      ['MDN: Element: closest()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/closest'],
      ['MDN: Event.stopImmediatePropagation()', 'https://developer.mozilla.org/en-US/docs/Web/API/Event/stopImmediatePropagation'],
      ['MDN: Using data attributes', 'https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/Use_data_attributes'],
      ['MDN: DOMContentLoaded', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event']
    ],
    portal: {
      good: ['An event travels down to the target (capture) and back up (bubble). `target` is where it started, `currentTarget` is where the listener sits.', 'Use one delegated listener with `closest`, put user text in with `textContent`, and remove listeners with an `AbortController` signal.'],
      code: { lang: 'js', tags: ['dom', 'events', 'delegation', 'security'], src: "list.addEventListener('click', event => {\n  const button = event.target.closest('button');\n  if (!button) return;\n  button.closest('li').remove();\n});" }
    }
  });
})();
