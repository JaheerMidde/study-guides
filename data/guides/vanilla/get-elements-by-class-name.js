(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('get-elements-by-class-name', {
    schema: 3,
    id: 'get-elements-by-class-name',
    track: 'vanilla',
    order: 17,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Walk the DOM: write getElementsByClassName and a small text search',
    concepts: ['javascript', 'dom', 'recursion', 'tree', 'coding round'],
    build: { time: '30 min', needs: ['Finds all elements with a class below a root', 'Several classes at once: `"card active"`', 'Results in document order, without the root itself', 'A version without recursion'], hints: ['The DOM is a tree. Visit an element, check it, then do the same for each of its children.', 'Check the class with `element.classList.contains(name)`, not with `className.includes`.', 'Without recursion: keep a stack of elements that you still have to visit. Push the children in reverse order.'] },
    goal: 'After this guide you can visit every element of a page in the right order, with and without recursion, and rebuild `getElementsByClassName`.',
    ask: ['How do you **visit** every element below a root?', 'In which **order** must the results come?', 'What is the difference between `children` and **`childNodes`**?', 'Is the result **live**, or a copy?'],
    plain: 'The browser has a function that finds all elements with a certain class. How would I write it myself, only with `children`? This question tests whether you can walk through a tree.',
    start: {
      know: 'You know the DOM, `children`, `classList`, and recursion.',
      need: 'Each element is in the same situation: it can match, and it has children. So one function is enough, which does two things: check this element, then call itself for each child.'
    },
    words: [
      ['DOM tree', 'The page as objects in memory. Each element has one parent and any number of children.'], ['Node', 'Everything in the tree: elements, texts and comments.'], ['Traversal', 'Visiting all nodes of a tree in a fixed order.'], ['Depth-first', 'Go down to the first child, and finish its whole branch before you go to the next sibling.'], ['Breadth-first', 'Visit level by level: first all children, then all grandchildren.'], ['Document order', 'The order in which the opening tags stand in the HTML. It is the same as depth-first.'], ['Stack', 'A list in which you take the entry that was added last.'], ['Live collection', 'A list that changes by itself when the page changes.'],
      ['Lowest common ancestor', 'The deepest element that contains both given elements.']
    ],
    big: [
      { figure: 'tree' },
      { word: ['DOM tree', 'We need only three things of an element: `element.children`, `element.classList` and `element.parentElement`.'] },
      'Most DOM questions in interviews are the same walk with another check: find by class, find by text, count the tags, find the deepest element, find the common parent of two elements.'
    ],
    lesson: [
      {
        title: 'Visit every element',
        body: [
        { word: ['Traversal', 'The order in which we visit is decided by the place of the check: before or after the calls for the children.'] },
        { word: ['Depth-first', 'Recursion gives this order by itself: the call for the first child must be finished before the second one begins.'] },
        { lines: { title: 'The walk', lang: 'js', rows: [
          ['function walk(element, visit) {', '`visit` is a function that we call for each element.'],
          ['  visit(element);', 'First the element itself.'],
          ['  for (const child of element.children) {', 'Then each child element, from first to last.'],
          ['    walk(child, visit);', 'The same again. If there are no children, the loop does nothing, and the recursion ends.']
        ] } },
        { play: { id: 'walk', title: 'Try it: the order of the visits', run: true, height: 260, task: 'Predict the order first. Then move `visit(element)` below the loop. Which order is it now?', html: '<main id="a">\n  <section id="b"><p id="c">one</p><p id="d">two</p></section>\n  <footer id="e"><a id="f" href="#x">link</a></footer>\n</main>\n<script>\nfunction walk(element, visit) {\n  visit(element);\n  for (const child of element.children) walk(child, visit);\n}\nconst order = [];\nwalk(document.querySelector(\'#a\'), el => order.push(el.id));\nconsole.log(order.join(\' \'));\n</script>' } },
        { think: { q: 'How often is each element visited, and what does this mean for the time?', a: 'Exactly once. So the time grows linearly with the number of elements, O(n). The memory for the recursion depends on the depth of the tree, because each open call needs a frame on the call stack.' } }
        ]
      },
      {
        title: 'Check the class',
        body: [
        { word: ['Document order', 'The browser promises this order for its results. With our walk we get it for free.'] },
        { lines: { title: 'The first version', lang: 'js', rows: [
          ['function byClass(root, name) {', 'We search **below** `root`, as `root.getElementsByClassName` does.'],
          ['  const found = [];', 'One list for the whole search.'],
          ['  (function search(element) {', 'An inner function, so that the caller sees neither the list nor the recursion.'],
          ['    for (const child of element.children) {', 'We begin with the children, so the root itself is never in the result.'],
          ['      if (child.classList.contains(name)) found.push(child);', '`contains` compares whole class names.'],
          ['      search(child);', 'Go on below, also if the element has matched. Matches can lie inside each other.'],
          ['  })(root);', 'Start the search.']
        ] } },
        { think: { q: 'Why not `child.className.includes(name)`?', a: '`className` is one long string. `includes("btn")` is also true for "btn-group" and "nobtn". For SVG elements, `className` is not even a string but an object, and `includes` throws an error. `classList` works for both.' } }
        ]
      },
      {
        title: 'The same walk, other questions',
        body: [
          'As said at the beginning, most DOM questions use the same walk. Here are three that come up often. To run them anywhere, we use small objects in place of real elements:',
          { play: { id: 'variations', title: 'Try it: three questions, one walk', task: 'Write `count(root)`: the number of elements for each tag name.', js: "const el = (tag, ...children) => { const e = { tag, children, parent: null }; children.forEach(c => (c.parent = e)); return e; };\nconst img = el('img'), b = el('b'), p = el('p', b), li = el('li', p, img);\nconst root = el('main', el('h1'), el('ul', li, el('li')));\n\nconst depth = e => 1 + Math.max(0, ...e.children.map(depth));                       // 1. how deep is the tree?\nfunction deepest(e, level = 0) {                                                    // 2. which element lies deepest?\n  let best = { e, level };\n  for (const child of e.children) { const d = deepest(child, level + 1); if (d.level > best.level) best = d; }\n  return best;\n}\nfunction common(x, y) {                                                             // 3. the closest element that contains both\n  const above = new Set();\n  for (let e = x; e; e = e.parent) above.add(e);\n  for (let e = y; e; e = e.parent) if (above.has(e)) return e;\n}\nconsole.log('depth:', depth(root), '| deepest:', deepest(root).e.tag, '| b and img meet in:', common(b, img).tag);" } },
          { word: ['Lowest common ancestor', 'Go up from the first element and remember all its parents. Then go up from the second one. The first element that you already know is the answer.'] },
          'Look at the difference. Questions 1 and 2 walk **down** and visit everything. Question 3 walks **up** and only visits the parents. In a page with 5,000 elements and a depth of 15 that is 30 steps instead of 5,000.',
          'With real elements, `parent` is called `parentElement`, and for "does x contain y?" there is `x.contains(y)`.',
          { think: { q: 'How would you use `contains` to find the common ancestor?', a: 'Go up from the first element until `e.contains(second)` is true. It is shorter, though `contains` does some work of its own at each step.' } }
        ]
      },
      {
        title: 'Several classes',
        body: [
        'The real function accepts "card active", and then an element needs **both** classes. The order does not matter.',
        { play: { id: 'many', title: 'Try it: all classes', run: true, height: 260, task: 'Search for "active card". Is the result the same? What happens with an empty text?', html: '<div id="root">\n  <div class="card active" id="one"><span class="card" id="two"></span></div>\n  <div class="card-list active" id="three"></div>\n  <div class="active big card" id="four"></div>\n</div>\n<script>\nfunction byClass(root, names) {\n  const wanted = names.trim().split(/\\s+/).filter(Boolean);\n  const found = [];\n  if (wanted.length === 0) return found;\n  (function search(element) {\n    for (const child of element.children) {\n      if (wanted.every(name => child.classList.contains(name))) found.push(child);\n      search(child);\n    }\n  })(root);\n  return found;\n}\nconst root = document.querySelector(\'#root\');\nconsole.log(byClass(root, \'card active\').map(e => e.id));\nconsole.log(byClass(root, \'card\').map(e => e.id));\nconsole.log(byClass(root, \'  \').length);\n</script>' } },
        { think: { q: 'Why is the empty text handled separately?', a: '`[].every(…)` is true for an empty list, because no element contradicts it. So without the check, an empty text would match **every** element. The real function returns an empty result.' } }
        ]
      },
      {
        title: 'Without recursion',
        body: [
        { word: ['Stack', 'The recursion uses the call stack to remember where it has to go on. We can also keep this list ourselves.'] },
        { stepper: 'stack' },
        { lines: { title: 'The loop', lang: 'js', rows: [
          ['const stack = [...root.children].reverse();', 'The elements still to visit. The first child must lie on top, so reverse the order.'],
          ['while (stack.length > 0) {', 'As long as something is left.'],
          ['  const element = stack.pop();', 'Take the one on top.'],
          ['  if (matches(element)) found.push(element);', 'Check it.'],
          ['  stack.push(...[...element.children].reverse());', 'Its children come on top, so they are visited before its siblings.']
        ] } },
        { word: ['Breadth-first', 'Take the elements from the **front** instead (`shift`), and add children at the end. Then you visit level by level. The order of the results is no longer the document order.'] },
        { think: { q: 'When would you choose the loop?', a: 'If the tree can be extremely deep, since the call stack has a limit of some ten thousand frames. Real pages are 10 to 40 levels deep, so the recursion is fine. In an interview, write the recursion first and offer the loop.' } }
        ]
      },
      {
        title: 'Let the browser do the search',
        body: [
          "In real code you do not write this walk. `querySelectorAll('.card.active')` is shorter and much faster. So why ask it at all? The interviewer wants to see whether you understand trees. But you should be able to say what you would use:",
          { table: { title: 'What do you use when?', head: ['Task', 'Tool'], rows: [
            ['all elements with a class', "`root.querySelectorAll('.card')`"],
            ['the next parent that fits', "`element.closest('.card')`"],
            ['does this element fit?', "`element.matches('.card')`"],
            ['text nodes, very many nodes, stopping in the middle', '`TreeWalker`']
          ] } },
          '`closest` is the one that beginners know least, and it is the most useful. With a click anywhere inside a card, it finds the card:',
          { play: { id: 'closest', title: 'Try it: from the click to the card', task: 'Click on the bold word, then beside a card. What does `closest` return in the second case?', html: "<ul id=\"list\">\n  <li data-id=\"7\">Pen <b>new</b></li>\n  <li data-id=\"8\">Bag</li>\n</ul>\n<p id=\"out\">Click somewhere.</p>\n<script>\n  document.addEventListener('click', event => {\n    const card = event.target.closest('[data-id]');\n    document.querySelector('#out').textContent = `clicked: ${event.target.tagName}, card: ${card ? card.dataset.id : 'none'}`;\n  });\n</script>" } },
          'One listener is enough for the whole list, even for entries that are added later. This is called event delegation, and `closest` is its best friend.',
          "A small trap: `querySelectorAll('#a .b')` called on an element checks the **whole** selector against the page. The `#a` may lie outside your root. If you mean \"below this element\", write `root.querySelectorAll(':scope .b')`.",
          { think: { q: "A class name comes from a user, for example \"5-stars\". Why does `querySelector('.' + name)` throw an error?", a: 'In a selector, a class must not begin with a digit. Use `CSS.escape(name)`. Our own version with `classList.contains` does not have this problem.' } }
        ]
      },
      {
        title: 'Search for text',
        body: [
        { word: ['Node', '`childNodes` contains all nodes, also texts and comments. `children` contains only elements. For a text search you need `childNodes`.'] },
        { play: { id: 'text', title: 'Try it: which elements contain this text directly?', run: true, height: 260, task: 'Why is `div` not in the result, although the word stands inside it?', html: '<div id="root"><p id="p1">Hello <b id="b1">world</b></p><p id="p2">world map</p></div>\n<script>\nfunction byText(root, text) {\n  const found = [];\n  (function search(element) {\n    for (const node of element.childNodes) {\n      if (node.nodeType === Node.TEXT_NODE && node.data.includes(text) && !found.includes(element)) found.push(element);\n      if (node.nodeType === Node.ELEMENT_NODE) search(node);\n    }\n  })(root);\n  return found;\n}\nconsole.log(byText(document.querySelector(\'#root\'), \'world\').map(e => e.id));\n</script>' } },
        { think: { q: 'What would `element.textContent.includes(text)` find?', a: 'Also all parents: `div` and `p1`, because `textContent` contains the texts of all descendants. It also builds the whole text again for each element, so the time grows with the square of the depth. Looking at the text nodes is exact and visits each node once.' } }
        ]
      },
      {
        title: 'Live or not live',
        body: [
        { word: ['Live collection', 'The real `getElementsByClassName` returns an `HTMLCollection` that follows the page. `querySelectorAll` returns a `NodeList` that does not change. Our array does not change either.'] },
        { play: { id: 'live', title: 'Try it: a loop that skips elements', run: true, height: 200, task: 'Why does one element keep its class? Use `[...list]` in the loop.', html: '<i class="old"></i><i class="old"></i><i class="old"></i>\n<script>\nconst list = document.getElementsByClassName(\'old\');\nfor (let i = 0; i < list.length; i++) list[i].classList.remove(\'old\');\nconsole.log(\'left:\', document.querySelectorAll(\'.old\').length);\n</script>' } },
        { think: { q: 'What happens in this loop, round by round?', a: 'In round 0, the first element loses its class and leaves the list at once. The second one moves to position 0. Round 1 looks at position 1, which is now the third element. So the second one is never visited.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Shadow DOM and iframes', body: [
        'A walk over `children` does not go into a shadow root or an iframe. The built-in functions do not either. If you need the content of an open shadow root, visit `element.shadowRoot` as well. For an iframe of another origin, the browser forbids any access.'
      ] },
      { title: 'TreeWalker', body: [
        'The browser has a ready-made walk: `document.createTreeWalker(root, NodeFilter.SHOW_TEXT)`. `nextNode()` gives one node after the other, without recursion and without an array. For text nodes in a large page, it is the fastest way. Search and highlight extensions work with it.'
      ] },
      { title: 'Find the same element in a second tree', body: [
        'A well-known variation: two identical trees, and an element of the first one. Find the partner in the second one. Walk upwards from the element and note its position among its siblings at each step. Then follow these positions down in the second tree. No search is needed, so the time depends only on the depth.'
      ] },
      { title: 'How the browser does it', body: [
        'For the real function, the browser keeps a cache for each class name and clears it when the DOM changes. That is why it is much faster than our walk if it is called often. In product code, always use the built-in one.'
      ] }
    ],
    walk: [
      'Both versions side by side:',
      { code: { label: 'byClass.js', lang: 'js', src: 'const matcher = names => {\n  const wanted = names.trim().split(/\\s+/).filter(Boolean);\n  return el => wanted.length > 0 && wanted.every(name => el.classList.contains(name));\n};\n\nexport function byClass(root, names) {\n  const matches = matcher(names);\n  const found = [];\n  (function search(element) {\n    for (const child of element.children) {\n      if (matches(child)) found.push(child);\n      search(child);\n    }\n  })(root);\n  return found;\n}\n\nexport function byClassLoop(root, names) {\n  const matches = matcher(names);\n  const found = [];\n  const stack = [...root.children].reverse();\n  while (stack.length > 0) {\n    const element = stack.pop();\n    if (matches(element)) found.push(element);\n    stack.push(...[...element.children].reverse());\n  }\n  return found;\n}', notes: ['**`matcher`** splits the names once, and not for every element. It returns the check as a function.', '**`root` can be `document`**, because it also has `children`.', '**Both give document order.** A good test compares them with `[...root.getElementsByClassName(names)]`.'] } },
      { play: { id: 'own', title: 'Write it yourself', run: true, height: 260, task: 'Write `byTag(root, tag)`: all elements with this tag name, below the root. `tagName` is in capital letters for HTML.', html: '<div id="root"><p>1</p><section><p>2</p><p>3 <b>x</b></p></section></div>\n<script>\nfunction byTag(root, tag) {\n  return [];\n}\nconst root = document.querySelector(\'#root\');\nfor (const tag of [\'p\', \'b\', \'div\', \'section\']) {\n  const same = byTag(root, tag).length === root.getElementsByTagName(tag).length;\n  console.log(tag, same ? \'ok\' : \'not yet\');\n}\n</script>', solution: '<div id="root"><p>1</p><section><p>2</p><p>3 <b>x</b></p></section></div>\n<script>\nfunction byTag(root, tag) {\n  const found = [];\n  for (const child of root.children) {\n    if (child.tagName === tag.toUpperCase()) found.push(child);\n    found.push(...byTag(child, tag));\n  }\n  return found;\n}\nconst root = document.querySelector(\'#root\');\nfor (const tag of [\'p\', \'b\', \'div\', \'section\']) {\n  const same = byTag(root, tag).length === root.getElementsByTagName(tag).length;\n  console.log(tag, same ? \'ok\' : \'not yet\');\n}\n</script>' } }
    ],
    mistakes: [
      { wrong: 'Stopping at an element that has matched.', right: 'Go on with its children. Matches can lie inside each other.' },
      { wrong: '`className.includes(name)`', right: '`classList.contains(name)`, which compares whole names.' },
      { wrong: '`childNodes` for a search by class.', right: '`children`. A text node has no `classList`, and the code throws.' },
      { wrong: 'Changing classes while looping over a live collection.', right: 'Copy it first: `[...collection]`.' },
      { wrong: 'Building a selector from foreign text without `CSS.escape`.', right: 'Names that begin with a digit or contain a colon throw an error.' }
    ],
    say: [
      'The DOM is a tree, so I do a depth-first traversal: check the element, then recurse into each child. Checking before the recursion gives document order.',
      'I use children and classList.contains, because className is a plain string and would match parts of names. For several classes, every one of them must be present.',
      'The time is linear in the number of elements, and the recursion depth equals the depth of the tree. If this could be large, I would use an explicit stack.',
      'One difference to the native method: it returns a live HTMLCollection, mine returns a static array.'
    ],
    follow: [
      ['How do you find the closest common parent of two elements?', 'I collect all parents of the first one in a `Set`, then I walk up from the second one until I meet an element of the set. The time depends only on the depth.'],
      ['How do you find the first match only?', 'I return as soon as a call has found something, and pass the result up: `const hit = search(child); if (hit) return hit;`. That is `querySelector`.'],
      ['How would you support a selector such as `.card p`?', 'I walk through the tree and check each `p`. Then I go up its parents and look for `.card`. Browsers also check selectors from right to left, because this rejects most elements after one step.'],
      ['How large may a DOM be?', 'Lighthouse warns from about 800 elements in the body and marks more than about 1,400 as too many. Large trees make style calculation and layout slow. For long lists I render only the visible rows.'],
      ['How do you find the closest common parent of two elements?', 'I collect all parents of the first in a Set, then go up from the second until I meet one of them. That costs only as many steps as the tree is deep.'],
      ['What would you use in real code?', '`querySelectorAll` to search downwards, `closest` upwards, `matches` for a check.']
    ],
    quiz: [
      ['What does `children` leave out that `childNodes` contains?', 'Texts and comments.'],
      ['Which traversal gives document order?', 'Depth-first, with the check before the children.'],
      ['Why reverse the children for the stack?', 'The last one pushed is taken first, and that must be the first child.'],
      ['What does `[].every(f)` return?', 'true.'],
      ['Is the result of `querySelectorAll` live?', 'No. It is a static `NodeList`.'],
      ['What decides the memory use of the recursion?', 'The depth of the tree.'],
      ['Which method finds the nearest matching parent, starting with the element itself?', '`closest`.']
    ],
    takeaways: [
      'Check, then go down: document order.',
      '`children` for elements, `childNodes` for texts.',
      'Whole class names with `classList`.',
      'Recursion or your own stack: the same walk.',
      'Copy a live collection before you change something.'
    ],
    figures: [
      { id: 'tree', viewBox: '0 0 360 180', title: 'Visit in document order', desc: 'main 1, section 2, p 3, p 4, footer 5, a 6.', caption: 'The numbers show the order of the visits. A branch is finished before the next one begins.',
        svg: `${B(130, 4, 100, 36, 'f-blue', '1 main')}${A('M156 42 L108 64')}${A('M204 42 L252 64')}${B(50, 68, 110, 36, 'f-green', '2 section')}${B(206, 68, 100, 36, 'f-green', '5 footer')}${A('M84 106 L52 128')}${A('M126 106 L148 128')}${A('M256 106 V128')}${B(10, 132, 80, 36, 'f-yellow', '3 p')}${B(112, 132, 80, 36, 'f-yellow', '4 p')}${B(216, 132, 80, 36, 'f-yellow', '6 a')}` }
    ],
    steppers: [
      { id: 'stack', viewBox: '0 0 360 160', title: 'The same walk with a stack', desc: 'Stack holds footer, section. section is taken, its children p, p are pushed. Then p, p, footer, a.',
        svg: frames([[['footer', 'section'], '', 'At the start, the children of main lie on the stack. The first child is on top.'], [['footer', 'p 2', 'p 1'], 'section', 'section is taken and checked. Its children come on top.'], [['footer', 'p 2'], 'section, p 1', 'p 1 is taken. It has no children.'], [['footer'], 'section, p 1, p 2', 'p 2 is taken.'], [['a'], '…, p 2, footer', 'footer is taken, and its child comes on the stack.'], [[], '…, footer, a', 'The stack is empty. All elements were visited in document order.']].map(([s, v, t]) => [t, `${s.map((x, i) => B(20, 100 - i * 38, 110, 32, i === s.length - 1 ? 'f-yellow' : 'f-blue', x)).join('')}${T(75, 152, 'stack', 'd-dim d-small d-mid')}${B(160, 62, 194, 46, 'f-green', v || 'nothing yet')}${T(257, 152, 'visited', 'd-dim d-small d-mid')}`])) }
    ],
    demos: [],
    prereqs: [['dom-events', 'the DOM and `classList`'], ['event-delegation-helper', 'walking up with `closest`'], ['classnames-helper', 'recursion over lists']],
    related: ['event-delegation-helper', 'js-dom-events', 'lightweight-virtual-dom', 'file-explorer-tree', 'z-index-stacking-contexts'],
    staff: ['Ask about the size of the tree, and whether the function runs once or on every key press.', 'Say that product code uses the built-in function.', 'Mention `TreeWalker` for text.'],
    sources: [
      ['MDN: Element.getElementsByClassName()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getElementsByClassName'],
      ['MDN: Element.children', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/children'],
      ['MDN: TreeWalker', 'https://developer.mozilla.org/en-US/docs/Web/API/TreeWalker'],
      ['Chrome for Developers: Avoid an excessive DOM size', 'https://developer.chrome.com/docs/lighthouse/performance/dom-size']
    ],
    portal: { good: ['Depth-first traversal over `children`: check, then recurse. This gives document order in O(n) time and O(depth) memory.', 'Compare whole names with `classList.contains`, require every wanted class, and return a static array (the native result is live).'], code: { lang: 'js', tags: ['dom', 'tree', 'recursion'], src: 'function byClass(root, names) {\n  const wanted = names.split(/\\s+/).filter(Boolean), found = [];\n  if (!wanted.length) return found;\n  (function search(el) {\n    for (const child of el.children) {\n      if (wanted.every(n => child.classList.contains(n))) found.push(child);\n      search(child);\n    }\n  })(root);\n  return found;\n}' } }
  });
})();
