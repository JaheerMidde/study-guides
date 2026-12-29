(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('lightweight-virtual-dom', {
    schema: 3,
    id: 'lightweight-virtual-dom',
    track: 'vanilla',
    order: 10,
    level: 'Hard',
    title: 'Lightweight Virtual DOM with Keyed Diffing',
    concepts: ['react', 'dom', 'algorithms', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a small virtual DOM with `h`, `mount` and `patch`, and explain why lists need a key.',
    ask: ['Only elements and text, or components as well?', 'Can the order of a list change?', 'Shall the smallest possible number of moves be found, or is a simple rule enough?', 'What must be kept while updating: typed text, focus?'],
    plain: 'Write a tiny React: `h(\'li\', { key: 1 }, \'Pen\')` describes an element, `mount` puts it on the page, and `patch` changes only what is different the next time. How do you find out what is different?',
    start: {
      know: 'You know `document.createElement`, and you have seen React complain about a missing `key`.',
      need: 'The trick is a **description** of the page made of plain objects. One compares the old with the new description, and carries only the differences over to the real page.'
    },
    words: [
      ['DOM', 'The real elements of the page.'], ['Virtual DOM', 'A description of the page made of plain objects.'], ['Vnode', 'One object in this description.'], ['h', 'The function that makes a vnode.'], ['Mount', 'Make real elements out of the description.'], ['Patch', 'Carry over only the differences.'], ['Key', 'The name by which one recognises a row again.'], ['insertBefore', 'Puts an element in front of another one, also as a move.'], ['Increasing run', 'Rows that are already in the right order.'],
      ['Fiber', 'A small work order for one element. React can stop between two of them.'],
      ['Commit', 'The moment at which all changes go onto the page, in one go.']
    ],
    big: [
      { figure: 'idea' },
      { ordered: ['`h`: describe.', '`mount`: build it once.', '`patch`: compare one element.', 'Match children by their key.', 'Put them in order with few moves.', 'Work in pieces, so that the page still answers.', 'Is this quick?'] }
    ],
    lesson: [
      {
        title: 'Describe with objects',
        body: [
          { word: ['DOM', 'The elements on the page. Reading and changing them is laborious: you have to say **how** one gets from the old state to the new one.'] },
          { word: ['Virtual DOM', 'Instead you say only **what** it should look like. The description is made of plain objects.'] },
          { word: ['Vnode', 'Each one has a type, properties, children and perhaps a key:'] },
          { word: ['h', 'So that one does not have to write the objects by hand. JSX is nothing else: `<li>Pen</li>` becomes a call like this.'] },
          { play: { id: 'h', title: 'Try it: a description', js: "const h = (type, props, ...children) => ({\n  type,\n  props: props ?? {},\n  key: props?.key,\n  children: children.flat().filter(c => c !== null && c !== undefined && typeof c !== 'boolean'),\n});\n\nconsole.log(h('ul', { class: 'cart' },\n  h('li', { key: 'pen' }, 'Pen'),\n  false,\n  0,\n));", task: 'Why not simply `.filter(Boolean)`? Look at the last child.' } },
          { think: { q: 'So why not?', a: '`filter(Boolean)` would also remove the number 0. "0 items" would then become " items".' } },
          { lines: { title: 'h, line by line', lang: 'js', rows: [
            ['(type, props, ...children) =>', 'Name of the element, its properties, and any number of children.'],
            ['props: props ?? {},', 'JSX passes `null` if there are no properties. An empty object saves checks later.'],
            ['key: props?.key,', 'The key gets a place of its own. It is only for us and never goes onto the page.'],
            ['children.flat()', '`rows.map(…)` inside JSX gives a list in the list. This brings everything to one level.'],
            ['.filter(…)', 'Takes out `null`, `undefined`, `true` and `false`. So `isNew && <b>new</b>` works.']
          ] } }
        ]
      },
      {
        title: 'Build it once',
        body: [
          { word: ['Mount', 'Goes through the description and makes a real element for each vnode. Important: the vnode **remembers its element** in `el`. We need it later for changing.'] },
          { lines: { title: 'mount', lang: 'js', rows: [
            ['function mount(v) {', 'Takes a vnode and returns a real element.'],
            ["  if (typeof v !== 'object') …", 'Text: `document.createTextNode`.'],
            ['  v.el = document.createElement(v.type);', 'Make and remember.'],
            ['  for (const name in v.props) setProp(v.el, name, v.props[name]);', 'Properties.'],
            ['  v.children.forEach(c => v.el.append(mount(c)));', 'The same for the children.'],
            ['  return v.el;', 'So that the parent can append it.'],
            ['}', 'The end.']
          ] } },
          'With properties one distinguishes: `onClick` becomes a listener, `value` and `checked` are set directly on the element, everything else with `setAttribute`.',
          { think: { q: 'Why must one not use the same vnode in two places?', a: 'It remembers only **one** element. The second `mount` overwrites the first, and the first place can no longer be changed.' } }
        ]
      },
      {
        title: 'Compare one element',
        body: [
          { word: ['Patch', 'It receives the old and the new vnode. First the question: is it still the same thing?'] },
          { stepper: 'patch' },
          { ordered: ['Another type or another key: build it anew and replace it.', 'The same: **keep the element**, take over `el`, and change only the properties that are different.', 'Then the children, in the same way.'] },
          'Because the element is kept, everything that is not in the description also remains: the focus, the scroll position, what somebody has typed.',
          { think: { q: 'With `value` one should not compare with the old vnode but with the element itself. Why?', a: 'The user has typed something in the meantime. The old vnode knows nothing about it, the element does.' } }
        ]
      },
      {
        title: 'Children, and why they need a key',
        body: [
          'Now the difficult part. Old: Pen, Bag, Book. New: Book, Pen, Bag. Which old one belongs to which new one?',
          { word: ['Key', 'Without a key one can only compare **by place**: the first with the first. Then all three are "changed". With a key one recognises each row again, wherever it now stands.'] },
          { play: { id: 'keys', title: 'Try it: place or key?', js: "const before = [{ key: 'pen', el: 'row 1 (note: urgent)' }, { key: 'bag', el: 'row 2' }, { key: 'book', el: 'row 3' }];\nconst after = ['book', 'pen', 'bag'];\n\nconsole.log('by place:');\nafter.forEach((key, i) => console.log('  ', key, 'receives', before[i].el));\n\nconst byKey = new Map(before.map(row => [row.key, row]));\nconsole.log('by key:');\nafter.forEach(key => console.log('  ', key, 'keeps   ', byKey.get(key).el));", task: 'Somebody had written "urgent" in the field of the pen. Which product has the note afterwards, by place?' } },
          'So it is not only about speed but about **mistakes**: typed text ends up with the wrong row. That is why the index is not a good key either. It **is** the place.',
          { demo: 0 },
          { think: { q: 'When is the index all right as a key?', a: 'If the list never changes its order and nothing is inserted or removed in the middle.' } }
        ]
      },
      {
        title: 'In order, with few moves',
        body: [
          'After matching, one does three things: **remove** what nobody took, **patch** the matching ones and **build** new ones. What is missing is the order.',
          { word: ['insertBefore', '`parent.insertBefore(a, b)` puts `a` in front of `b`. If `a` is already on the page, it is **moved**.'] },
          'Go from the **back to the front**. Then the right-hand neighbour is always already in the right place, and one puts each row in front of it.',
          { word: ['Increasing run', 'But who has to move at all? Write down for each new row where it was before. The longest run of rising numbers may stay, the others are moved:'] },
          { play: { id: 'run', title: 'Try it: who may stay?', js: "function longestRun(list) {                    // positions of the rows that may stay\n  const best = list.map(() => 1), from = list.map(() => -1);\n  let end = -1;\n  for (let i = 0; i < list.length; i++) {\n    if (list[i] < 0) continue;                 // new, was not there before\n    for (let j = 0; j < i; j++) {\n      if (list[j] >= 0 && list[j] < list[i] && best[j] + 1 > best[i]) { best[i] = best[j] + 1; from[i] = j; }\n    }\n    if (end < 0 || best[i] > best[end]) end = i;\n  }\n  const stay = new Set();\n  for (let i = end; i >= 0; i = from[i]) stay.add(i);\n  return stay;\n}\n\nfor (const list of [[4, 0, 1, 2, 3], [0, 1, 2, 3], [3, 2, 1, 0]]) {\n  console.log(list, '-> moved:', list.length - longestRun(list).size);\n}", task: 'The first list means: the last row came to the top. How many moves are needed?' } },
          'React does it more simply and in this case moves four instead of one. This is also right, only more work. Good to know, but no reason to worry.',
          { think: { q: 'What does moving do to the page?', a: 'Typed text remains, but the **focus** is lost, and videos in iframes begin again. That is one more reason for few moves. A newer method, `moveBefore`, avoids this, but not in all browsers yet.' } }
        ]
      },
      {
        title: 'Work in pieces: Fiber',
        body: [
          'Our `patch` has a weakness that you do not see with ten rows. It calls itself for the children, and for their children. Once it has started, it runs **to the end**. With a very large tree this can take 200 ms, and in this time no click and no key gets an answer.',
          'One cannot stop a recursion in the middle and go on later: the place where we are lies on the call stack. So React has rebuilt this part. Since version 16 it is called **Fiber**.',
          { word: ['Fiber', 'One object per element or component, with three pointers: first **child**, next **sibling**, and **parent**. With them, a simple loop can walk through the tree. Where it stands is one variable, and so it can stop at any time.'] },
          { play: { id: 'fiber', title: 'Try it: a walk that can pause', wait: 300, task: 'When does the click get its turn? Then set the number of steps per piece to 100.', js: "const tree = { name: 'app', children: [\n  { name: 'header' },\n  { name: 'list', children: [{ name: 'pen' }, { name: 'bag' }, { name: 'book' }] },\n  { name: 'footer' },\n] };\n\nfunction toFiber(node, parent = null) {              // set the three pointers\n  const fiber = { name: node.name, parent, child: null, sibling: null };\n  let last = null;\n  for (const c of node.children ?? []) {\n    const f = toFiber(c, fiber);\n    if (last) last.sibling = f; else fiber.child = f;\n    last = f;\n  }\n  return fiber;\n}\n\nfunction next(fiber) {                               // where does it go on?\n  if (fiber.child) return fiber.child;               // first down\n  while (fiber && !fiber.sibling) fiber = fiber.parent;   // otherwise up …\n  return fiber?.sibling ?? null;                     // … and to the neighbour\n}\n\nconst STEPS = 3;\nlet current = toFiber(tree);\nfunction work() {\n  const done = [];\n  for (let i = 0; i < STEPS && current; i++) { done.push(current.name); current = next(current); }\n  console.log('piece:', done.join(', '));\n  if (current) setTimeout(work);                     // let others in, then go on\n  else console.log('commit: now everything goes onto the page');\n}\n\nsetTimeout(() => console.log('   (a click gets its turn)'));\nwork();" } },
          'React does not count steps but looks at the clock. After about 5 milliseconds it gives the browser a turn and then goes on.',
          { word: ['Commit', 'While React is calculating, it changes **nothing** on the page. It only notes what is to be done. At the end, all changes are carried out in one go, and this part cannot be interrupted.'] },
          { table: { title: 'Two phases', head: ['', 'Render', 'Commit'], rows: [
            ['What happens?', 'call components, compare', 'change the page'],
            ['Can it pause?', 'yes, for updates that are not urgent', 'no'],
            ['Can it start over?', 'yes, if something more urgent comes', 'no'],
            ['What does that mean for you?', 'a component may be called several times: no side effects in it', 'effects and refs belong here']
          ] } },
          'Pausing only happens for updates that you have marked as not urgent, for example with `startTransition`. A normal click is still worked off in one go.',
          { think: { q: 'Why does React not put half of the changes onto the page already, if it pauses anyway?', a: 'The visitor would see a mixture: the header is new, the list is still old. That is why there is one commit at the end.' } }
        ]
      },
      {
        title: 'Is this quick?',
        body: [
          '"The virtual DOM is faster than the real one." You read this often, and it is wrong. It does **more**: first describe, then compare, and then the same change that you could have made directly.',
          'What one gets is something else: you only write **what** the page should look like, and it is quick enough. One pays a little computing time for a lot of simplicity. This way of writing is called **declarative**: you describe the result. The opposite is **imperative**: you give every single step.',
          { demo: 1 },
          'Others do without the comparison. Svelte and Solid find out which place depends on which value, and change exactly that one.',
          { think: { q: 'How do you save work in a large tree?', a: 'If the old and the new vnode are the **same object**, nothing can be different: skip the whole branch. This is what `memo` and the React Compiler use.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Components', body: [
        'If `type` is a function, call it with the properties and go on with what it returns. For state one then needs a place where the values lie: that would be the beginning of hooks.'
      ] },
      { title: 'Swapping listeners', body: [
        'With each drawing new functions arise. Instead of removing and adding the listener each time, one attaches a single one that calls the current function.'
      ] },
      { title: 'Two rows with the same key', body: [
        'Then the `Map` knows only the last one. One row is lost or appears twice. A warning is worth it here, as React gives it.'
      ] },
      { title: 'How does one test this?', body: [
        'With chance: make many random old and new lists, patch, and compare the result with a freshly built page. In addition check that elements with the same key are really the same ones.'
      ] }
    ],
    walk: [
      'The whole thing, in about sixty lines:',
      { play: { id: 'full', title: 'A tiny React', height: 230, run: true, html: "<button id=\"mix\">Last one to the top</button> <button id=\"add\">Add</button>\n<div id=\"app\"></div>\n\n<script>\nconst h = (type, props, ...children) => ({ type, props: props ?? {}, key: props?.key,\n  children: children.flat().filter(c => c != null && typeof c !== 'boolean').map(c => typeof c === 'object' ? c : { type: '#text', text: String(c), children: [] }) });\n\nfunction setProp(el, name, value) {\n  if (name === 'key') return;\n  if (name.startsWith('on')) el[name.toLowerCase()] = value ?? null;\n  else if (name === 'value') { if (el.value !== value) el.value = value ?? ''; }\n  else if (value == null || value === false) el.removeAttribute(name);\n  else el.setAttribute(name, value);\n}\n\nfunction mount(v) {\n  if (v.type === '#text') return v.el = document.createTextNode(v.text);\n  v.el = document.createElement(v.type);\n  for (const name in v.props) setProp(v.el, name, v.props[name]);\n  v.children.forEach(c => v.el.append(mount(c)));\n  return v.el;\n}\n\nfunction patch(old, v) {\n  if (old === v) return;\n  if (old.type !== v.type || old.key !== v.key) return old.el.replaceWith(mount(v));\n  const el = v.el = old.el;\n  if (v.type === '#text') { if (old.text !== v.text) el.data = v.text; return; }\n  for (const name in { ...old.props, ...v.props }) {\n    if (name === 'value' || old.props[name] !== v.props[name]) setProp(el, name, v.props[name]);\n  }\n  patchChildren(el, old.children, v.children);\n}\n\nfunction patchChildren(parent, before, now) {\n  const place = new Map(before.map((c, i) => [c.key ?? '#' + i, i]));\n  const from = now.map((c, i) => place.get(c.key ?? '#' + i) ?? -1);\n  before.forEach((c, i) => { if (!from.includes(i)) c.el.remove(); });\n  now.forEach((c, i) => from[i] < 0 ? mount(c) : patch(before[from[i]], c));\n\n  let right = null;                                   // from the back to the front\n  for (let i = now.length - 1; i >= 0; i--) {\n    const el = now[i].el;\n    if (el.parentNode !== parent || el.nextSibling !== right) parent.insertBefore(el, right);\n    right = el;\n  }\n}\n\nlet rows = ['Pen', 'Bag', 'Book'], tree;\nfunction draw() {\n  const next = h('ul', null, rows.map(name => h('li', { key: name }, name + ' ', h('input', { placeholder: 'note', 'aria-label': 'Note for ' + name }))));\n  if (tree) patch(tree, next); else app.append(mount(next));\n  tree = next;\n}\nmix.onclick = () => { rows = [rows.at(-1), ...rows.slice(0, -1)]; draw(); };\nadd.onclick = () => { rows = [...rows, 'Item ' + (rows.length + 1)]; draw(); };\ndraw();\n</script>", task: 'Write a note beside "Book" and move it to the top. Then replace `key: name` by nothing and do the same again.' } },
      { lines: { title: 'The four parts', lang: 'js', rows: [
        ['h', 'Describes. Turns texts and numbers into vnodes as well.'],
        ['mount', 'Builds, and remembers the element.'],
        ['patch', 'Keeps the element, changes what is different.'],
        ['patchChildren', 'Matches, removes, builds, puts in order.']
      ] } },
      'The order here uses the simple rule: move whoever does not stand in front of the right neighbour. In the interview say that `longestRun` would find the smallest number of moves.'
    ],
    mistakes: [
      { wrong: 'The index as a key.', right: 'Something that belongs to the row, for example its id.' },
      { wrong: 'A random number as a key.', right: 'It is a new one each time, so everything is built anew.' },
      { wrong: '`children.filter(Boolean)`', right: 'It also removes the 0.' },
      { wrong: 'Comparing `value` with the old description.', right: 'With the element itself.' },
      { wrong: '"The virtual DOM is faster than the DOM."', right: 'It is quick enough, and much simpler to write.' },
      { wrong: 'Fiber makes calculating faster.', right: 'The work is the same, even a little more. But it can be interrupted, so the page answers in between.' }
    ],
    say: [
      'A vnode is a plain object with type, properties, children and key. After mounting it also remembers its element.',
      '`patch` compares two of them. The same type and the same key: the element stays, and I change only the differences. Otherwise I replace it.',
      'I match children by their key. Then I remove, build, and put them in order from the back to the front.',
      'It is not faster than changing the DOM directly. The gain is declarative code: I describe the result, and `patch` finds the steps.'
    ],
    follow: [
      ['Why from the back to the front?', '`insertBefore` needs the right-hand neighbour. From the back it is already in its place.'],
      ['How large is the effort?', 'With keys in proportion to the number of rows. A complete comparison of two arbitrary trees would be far more expensive, that is why one compares only level by level.'],
      ['What happens if an element moves to another parent?', 'It is removed there and built anew here. React does the same. Its state is lost.'],
      ['How does this fit with server rendering?', 'Then the elements are already there. Instead of `mount` one goes through them and connects them with the vnodes: that is hydration.'],
      ['What is Fiber, and what problem does it solve?', 'A recursion cannot be paused. With Fiber the tree has pointers to child, sibling and parent, so a loop can stop and go on later. React calculates in pieces and puts everything onto the page in one commit.']
    ],
    quiz: [
      ['What is a vnode?', 'A plain object that describes an element.'],
      ['When does `patch` replace the element?', 'With another type or another key.'],
      ['Why is the index a bad key?', 'It describes the place and not the row.'],
      ['Which way does one go when putting in order?', 'From the back to the front.'],
      ['Which rows may stay?', 'The longest run that is already in the right order.'],
      ['What is lost with `insertBefore`?', 'The focus, for example.'],
      ['Which three pointers does a fiber have?', 'First child, next sibling, and parent.'],
      ['Which phase can be interrupted?', 'Render, the calculating. Commit runs in one go.']
    ],
    takeaways: [
      'Describe, compare, carry over.',
      'Same type and key: keep the element.',
      'The key belongs to the row, not to the place.',
      'Order from the back to the front.',
      'Not faster, but simpler.',
      'Fiber: calculate in pieces, change the page in one go.'
    ],
    figures: [
      {
        id: 'idea', viewBox: '0 0 360 180', title: 'Two descriptions, one page',
        desc: 'Old description: Pen, Bag. New: Pen, Bag, Book. Difference: add Book. Only this goes to the page.',
        caption: 'The page is only touched at the place that is different.',
        svg: `${B(6, 12, 100, 54, 'f-grey', 'old', 'Pen, Bag')}${B(6, 104, 100, 54, 'f-blue', 'new', '+ Book')}${A('M106 40 L140 72')}${A('M106 130 L140 98')}${B(144, 58, 84, 54, 'f-yellow', 'compare')}${A('M228 85 H252')}${B(256, 52, 98, 66, 'f-green', 'page', 'add 1 row')}`
      }
    ],
    steppers: [
      {
        id: 'patch', viewBox: '0 0 360 170', title: 'Is it still the same?',
        desc: 'li pen to li pen with class: keep. li to div: replace. key pen to key bag: replace.',
        svg: frames([['li, key pen', 'li, key pen', 'keep', 'Same type, same key. The element stays, and only what is different is changed.'], ['li, key pen', 'div, key pen', 'replace', 'Another type. A list item cannot become a div: build it anew.'], ['li, key pen', 'li, key bag', 'replace', 'Another key. This is another row, even if it looks similar.']].map(([a, b, r, t]) => [t, `${B(8, 26, 136, 54, 'f-grey', 'old', a)}${B(216, 26, 136, 54, 'f-blue', 'new', b)}${T(180, 58, '?', 'd-bold d-mid')}${B(110, 108, 140, 44, r === 'keep' ? 'f-green' : 'f-red', r)}`]))
      }
    ],
    demos: [
      {
        title: 'Where does the note go?',
        intro: 'Somebody has written a note beside "Pen". Then a new row comes to the top.',
        markup: `<div class="demo-controls"><label>Key <select class="wn-k"><option value="0">index</option><option value="1">id of the product</option><option value="2">random number</option></select></label><button type="button" class="wn-a">Insert "New" at the top</button><button type="button" class="wn-z">From the beginning</button></div><div class="demo-stage"><p class="wn-o"></p></div><p class="demo-readout wn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let done = false;
          function draw() { const k = +$('.wn-k').value; const rows = done ? ['New', 'Pen', 'Bag'] : ['Pen', 'Bag']; const at = !done ? 0 : k === 0 ? 0 : k === 1 ? 1 : -1; G.put($('.wn-o'), rows.map((r, i) => r + (i === at ? ' (note: urgent)' : '')).join(', ')); G.put($('.wn-r'), !done ? 'The note is beside Pen.' : k === 0 ? 'Wrong: the first row stays the first element, and the note now stands beside New.' : k === 1 ? 'Right: the element of Pen has moved along with its note.' : 'All rows were built anew. The note is lost.'); }
          $('.wn-k').addEventListener('change', () => { done = false; draw(); }); $('.wn-a').addEventListener('click', () => { done = true; draw(); }); $('.wn-z').addEventListener('click', () => { done = false; draw(); }); draw();
        },
        read: 'The first case is the worst: nothing looks broken, but the data are wrong.'
      },
      {
        title: 'How much work is it?',
        intro: 'A list, and some rows in it change.',
        markup: `<div class="demo-controls"><label>Rows <input type="range" class="hw-n" min="10" max="2000" step="10" value="500"></label><label>Changed <input type="range" class="hw-c" min="0" max="10" value="1"></label></div><div class="demo-stage"><p>by hand: <b class="hw-1"></b></p><p>virtual DOM: <b class="hw-2"></b></p><p>everything anew with innerHTML: <b class="hw-3"></b></p></div><p class="demo-readout hw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.hw-n').value, c = +$('.hw-c').value; G.put($('.hw-1'), '0 compared, ' + c + ' changes to the page'); G.put($('.hw-2'), n + ' compared, ' + c + ' changes to the page'); G.put($('.hw-3'), '0 compared, ' + n + ' changes to the page'); G.put($('.hw-r'), 'Comparing objects is cheap, changing the page is expensive. So the virtual DOM lies much nearer to "by hand" than to "everything anew".'); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'So the honest sentence is: faster than everything anew, slower than by hand.'
      }
    ],
    prereqs: [['virtual-dom-reconciliation-keys', 'keys, seen from React'], ['deep-equal', 'walking through two trees'], ['event-delegation-helper', 'elements and listeners']],
    related: ['virtual-dom-reconciliation-keys', 'virtualisation', 'event-delegation-helper', 'deep-clone-full', 'find-memory-leak'],
    staff: [
      'Test with one rule and random trees: patched page equals fresh page, and known keys keep their elements.',
      'When a list loses text or focus, look at the keys before you look at anything else.',
      'Use a new key on purpose to reset a form, and never a random one.',
      'Know the core, and use a tested library in the product.'
    ],
    sources: [
      ['React: Rendering lists, keeping items in order with key', 'https://react.dev/learn/rendering-lists'],
      ['React: Preserving and resetting state', 'https://react.dev/learn/preserving-and-resetting-state'],
      ['Vue: Rendering mechanism', 'https://vuejs.org/guide/extras/rendering-mechanism.html'],
      ['MDN: Node.insertBefore()', 'https://developer.mozilla.org/en-US/docs/Web/API/Node/insertBefore'],
      ['MDN: Element.moveBefore()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore'],
      ['MDN browser compatibility data', 'https://github.com/mdn/browser-compat-data'],
      ['Preact source code', 'https://github.com/preactjs/preact'],
      ['React source: ReactFiberWorkLoop.js', 'https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiberWorkLoop.js']
    ],
    portal: {
      good: ['Same type and key: keep the element and write only the differences. Otherwise replace it. Match children by a stable key, remove, patch or mount, then order them from last to first. The longest increasing run of old positions may stay.', 'The index as a key moves typed text to the wrong row. `insertBefore` keeps text but loses the focus, `moveBefore` keeps both (not everywhere yet). A virtual DOM is not faster than direct changes, it makes describing fast enough.'],
      code: { lang: 'js', tags: ['react', 'dom', 'algorithms', 'performance'], src: "function patchChildren(parent, before, now) {\n  const place = new Map(before.map((c, i) => [c.key, i]));\n  const from = now.map(c => place.get(c.key) ?? -1);\n  before.forEach((c, i) => { if (!from.includes(i)) c.el.remove(); });\n  now.forEach((c, i) => from[i] < 0 ? mount(c) : patch(before[from[i]], c));\n  let right = null;                                  // from the back to the front\n  for (let i = now.length - 1; i >= 0; i--) {\n    const el = now[i].el;\n    if (el.parentNode !== parent || el.nextSibling !== right) parent.insertBefore(el, right);\n    right = el;\n  }\n}" }
    }
  });
})();
