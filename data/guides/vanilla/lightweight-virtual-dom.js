(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the old children, the new children with their "from" number, the page.
  const row = (y, names, x = 150) => names.map((n, i) => { const [t, c, sub] = n; return B(x + i * 140, y, 128, 44, c, [t || '', t ? 'd-bold d-small' : S], ...(sub ? [[sub, S]] : [])); }).join('');
  const fr = (old, now, page, note) => `${T(14, 42, 'old children', S)}${row(14, old)}${T(14, 112, 'new children', S)}${row(84, now)}${T(14, 182, 'on the page', S)}${row(154, page)}${T(360, 226, note, 'd-dim d-mid')}`;
  const g = 'f-grey', o = 'f-none', b = 'f-blue', gr = 'f-green', re = 'f-red', y = 'f-yellow', or = 'f-orange';
  const OLD = [['Waffle', g, 'old 0'], ['Pickle', g, 'old 1'], ['Biscuit', g, 'old 2'], ['Mop', g, 'old 3']];

  registerGuide('lightweight-virtual-dom', {
    schema: 2,
    id: 'lightweight-virtual-dom', track: 'vanilla', order: 10, level: 'Hard',
    title: 'Lightweight Virtual DOM with Keyed Diffing',
    concepts: ['react', 'dom', 'algorithms', 'performance'],
    verified: '2026-12-25',
    goal: 'At a dog show, the judge types a note next to the first dog. A new dog arrives at the top of the list, and the note is suddenly next to the wrong one. A later version gets the notes right, but the cursor jumps out of the field while the judge is typing. By the end of this guide you will be able to write `h`, `mount` and a keyed `patch` in about 90 lines, explain which rows have to move and which do not, and say what moving a row does to the focus, which many explanations get wrong.',
    question: ['Lightweight Virtual DOM with Keyed Diffing.'],
    ask: [
      'Write `h()`, `mount()` and `patch()`. What does a **vnode** have to remember?',
      'How do you match old and new children, and what goes wrong with the **index** as a key?',
      'The last row goes to the top. How many rows do you really have to **move**?',
      'Is a virtual DOM **faster** than changing the page directly?'
    ],
    plain: 'You describe how the page should look now, as simple objects. Write the small engine that compares this with the last description and changes only what is different on the real page, without throwing away what the user has typed.',
    expects: [
      'That a vnode keeps a link to its **real element**, and that the patch hands this link on.',
      'That children are matched by **key**, and you can show what happens to typed text without one.',
      'That you separate three jobs: match, update, and **put in order**.',
      'That you know an element loses its **focus** when it is moved with `insertBefore`.',
      'That you are honest about speed: the comparison costs time, and the gain is simpler code.'
    ],
    words: [
      ['DOM', 'The tree of real elements in the browser. Changing it changes the page.'],
      ['Virtual DOM', 'A second tree of plain objects that describes how the page should look.'],
      ['Vnode', 'One object in this tree: a type, properties, children, perhaps a key.'],
      ['`h`', 'The usual short name for the function that makes a vnode. JSX is turned into calls of such a function.'],
      ['Mount', 'To create the real elements for a vnode for the first time.'],
      ['Patch', 'To compare two vnodes and change the real element so that it fits the new one.'],
      ['Diffing, reconciliation', 'Other words for this comparison.'],
      ['Key', 'A name for a child that stays the same when its position changes.'],
      ['State of an element', 'What lives only in the page: typed text, focus, scroll position, a running video.'],
      ['Property and attribute', '`input.value` is a property: what is in the field now. The attribute `value` in the HTML is only the first value.'],
      ['`insertBefore`', 'Puts a node in front of another one. If it is in the page already, it is taken out first.'],
      ['`moveBefore`', 'A newer method that moves a node without taking it out.'],
      ['Longest increasing run', 'The longest selection of rows that are already in the right order among themselves. They can stay where they are.'],
      ['Fuzz test', 'A test with thousands of random inputs and a rule that must always hold.']
    ],
    prereqs: [['virtual-dom-reconciliation-keys', 'keys, seen from React'], ['deep-equal', 'walking through two trees'], ['event-delegation-helper', 'elements and listeners']],
    analogy: {
      title: 'the benches at the ring',
      paras: [
        'At the Penhallow Dog Show, the dogs wait on benches in the order in which they are called. Theo, the steward, gets a new list from the office every few minutes. He could send everybody home and invite them again in the new order. The list would be right, but the bowls, the blankets and the calm would be gone.',
        'So he compares. Who is on both lists stays. Who is missing goes home. For new names he brings a chair. Then he looks for the largest group that already sits in the right order and leaves these dogs alone. Only the others have to stand up. He recognises a dog by its **name** and not by the bench it sits on. If he went by benches, the bowl on the first bench would belong to a different dog after every new list.'
      ]
    },
    figures: [
      {
        id: 'two', viewBox: '0 0 720 246', title: 'Two trees, and the link between them',
        desc: 'On the left the vnodes: ul with two li, each with a key. On the right the real elements: ul with two li, each with an input. Every vnode has an arrow named el to its real element. The input of the first li holds typed text that no vnode knows about.',
        caption: 'The link `el` is what makes a patch possible. The typed note exists **only on the right**, so nobody can put it back once the element is gone.',
        svg: `${T(160, 22, 'plain objects', 'd-dim d-small d-mid')}${T(556, 22, 'the page', 'd-dim d-small d-mid')}
          ${B(90, 36, 140, 44, 'f-blue', ['ul', M])}${B(14, 128, 140, 56, 'f-blue', ['li', M], ['key: waffle', S])}${B(170, 128, 140, 56, 'f-blue', ['li', M], ['key: pickle', S])}${L('M140 80 L92 128')}${L('M180 80 L232 128')}
          ${B(486, 36, 140, 44, 'f-green', ['&lt;ul&gt;', M])}${B(400, 128, 146, 56, 'f-yellow', ['&lt;li&gt; Waffle', M], ['good paws', 'd-bold d-small'])}${B(562, 128, 146, 56, 'f-green', ['&lt;li&gt; Pickle', M], ['no note', S])}${L('M536 80 L482 128')}${L('M576 80 L630 128')}
          ${A('M230 58 H482')}${T(356, 50, 'el', 'd-mono d-small d-mid')}${A('M84 184 C120 250 440 250 466 188')}${A('M240 184 C300 220 560 226 626 188')}
          ${T(438, 112, 'typed here', 'd-warn d-small d-mid')}`
      },
      {
        id: 'index', viewBox: '0 0 720 250', title: 'Biscuit arrives at the top',
        desc: 'Before: row 0 Waffle with the note good paws, row 1 Pickle without a note. With the index as key: row 0 is reused for Biscuit and keeps the note, row 1 for Waffle, row 2 is new for Pickle. With the name as key: a new row for Biscuit without a note, the rows of Waffle with its note and of Pickle are reused.',
        caption: 'With the index, the names are right and the note is **next to the wrong dog**. Nothing in the data shows it, because the note was never in the data.',
        svg: `${T(110, 24, 'before', 'd-bold d-small d-mid')}${B(14, 38, 192, 40, 'f-grey', ['Waffle: good paws', R])}${B(14, 86, 192, 40, 'f-grey', ['Pickle: -', R])}
          ${T(360, 24, 'key = index', 'd-bold d-small d-mid')}${B(264, 38, 192, 40, 'f-red', ['Biscuit: good paws', 'd-bold d-small'])}${B(264, 86, 192, 40, 'f-orange', ['Waffle: -', R])}${B(264, 134, 192, 40, 'f-green', ['Pickle: -', R])}${A('M206 58 H260')}${A('M206 106 H260')}
          ${T(612, 24, 'key = name', 'd-bold d-small d-mid')}${B(516, 38, 192, 40, 'f-green', ['Biscuit: -', R])}${B(516, 86, 192, 40, 'f-blue', ['Waffle: good paws', 'd-bold d-small'])}${B(516, 134, 192, 40, 'f-blue', ['Pickle: -', R])}
          ${T(360, 200, 'two texts changed, one row added', 'd-bad d-small d-mid')}${T(612, 200, 'one row added', 'd-good d-small d-mid')}${T(360, 236, 'arrows: which old element is used again; green: a new element', 'd-dim d-small d-mid')}`
      },
      {
        id: 'moves', viewBox: '0 0 720 262', title: 'How many rows have to move?',
        desc: 'Number of moved rows. Last to first of five: the simple ways move 4, the longest run moves 1. First to last: 1 and 1. Swap both ends: 4 and 2. Average of all 5,040 orders of seven rows: 4.41 and 3.53.',
        caption: 'Both simple ways do well in one direction only. The longest run finds the **smallest possible** number each time.',
        svg: `${T(14, 24, 'new order', 'd-bold d-small')}${T(250, 24, 'moves: simple ways (orange), longest run (green)', 'd-bold d-small')}
          ${[['last to first, 5 rows', 4, 1], ['first to last, 5 rows', 1, 1], ['swap both ends, 5 rows', 4, 2], ['average, 7 rows, all orders', 4.41, 3.53]].map(([n, a, c], i) => `${T(14, 62 + i * 52, n, R)}<rect class="f-orange" x="250" y="${40 + i * 52}" width="${a * 80}" height="18" rx="3"/>${T(258 + a * 80, 54 + i * 52, a, R)}<rect class="f-green" x="250" y="${61 + i * 52}" width="${c * 80}" height="18" rx="3"/>${T(258 + c * 80, 75 + i * 52, c, R)}`).join('')}`
      },
      {
        id: 'focus', viewBox: '0 0 720 226', title: 'What a move does to the row in which you type',
        desc: 'Top: insertBefore takes the row out of the page, the focus goes to the body, and the row is put back. The typed text is still there, the cursor is not. Bottom: moveBefore moves the row without taking it out, and the focus stays.',
        caption: 'An element that is taken out for a moment keeps its **text** but loses its **focus**. Many explanations say that it keeps both.',
        svg: `${T(14, 24, 'insertBefore', 'd-mono d-small')}${B(14, 36, 160, 50, 'f-blue', ['row with focus', 'd-bold d-small'], ['good paw|', S])}${A('M174 61 H206', '-bad')}${B(210, 36, 160, 50, 'f-red', ['taken out', 'd-bold d-small'], ['focus: body', S])}${A('M370 61 H402', '-bad')}${B(406, 36, 302, 50, 'f-orange', ['back in the page', 'd-bold d-small'], ['text kept, focus lost', S])}
          ${T(14, 130, 'moveBefore', 'd-mono d-small')}${B(14, 142, 160, 50, 'f-blue', ['row with focus', 'd-bold d-small'], ['good paw|', S])}${A('M174 167 H402', '-good')}${B(406, 142, 302, 50, 'f-green', ['at the new place', 'd-bold d-small'], ['text kept, focus kept', S])}
          ${T(360, 216, 'moveBefore: Chrome and Edge 133, Firefox 144, not in Safari (December 2026)', 'd-dim d-small d-mid')}`
      },
      {
        id: 'value', viewBox: '0 0 720 210', title: 'Why the value is compared with the page',
        desc: 'The old vnode says value is empty. The user types abc, the page has abc. The new vnode says value is empty again, to clear the field. Comparing the two vnodes: equal, nothing to do, abc stays. Comparing the new vnode with the page: different, the field is cleared.',
        caption: 'The user changes the page without asking the vnodes. For `value` and `checked`, the old vnode is therefore **not a reliable witness**.',
        svg: `${B(14, 24, 150, 56, 'f-blue', ['old vnode', 'd-bold d-small'], ['value: empty', S])}${B(285, 24, 150, 56, 'f-yellow', ['the page', 'd-bold d-small'], ['value: abc', S])}${B(556, 24, 150, 56, 'f-blue', ['new vnode', 'd-bold d-small'], ['value: empty', S])}${T(225, 46, 'user types', 'd-dim d-small d-mid')}${A('M168 58 H281')}
          ${A('M600 84 C560 130 160 130 110 84', '-bad')}${T(250, 144, 'equal: nothing is done', 'd-bad d-small d-mid')}${A('M640 84 C600 176 400 176 372 84', '-good')}${T(520, 176, 'different: clear the field', 'd-good d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'list', viewBox: '0 0 720 240', title: 'From the old list to the new one',
      desc: 'Seven frames. The old children are Waffle, Pickle, Biscuit and Mop. The new ones are Mop, Waffle, Truffle and Pickle. Each new child looks up its old position: 3, 0, none, 1. Biscuit is removed. The longest run is Waffle and Pickle, they stay. From the end to the start: Pickle stays, Truffle is inserted before it, Waffle stays, Mop is moved before Waffle.',
      svg: `<g class="step-frame" data-caption="Step 1: the page shows four dogs. The office sends a new list: Mop is called first, Truffle is new, and Biscuit has gone home. The engine has the old vnodes, with their links to the page, and the new ones.">${fr(OLD, [['Mop', b], ['Waffle', b], ['Truffle', b], ['Pickle', b]], [['Waffle', g], ['Pickle', g], ['Biscuit', g], ['Mop', g]], 'two lists, one page')}</g>
        <g class="step-frame" data-caption="Step 2: match. Each new child asks a Map for its key. Mop was at position 3, Waffle at 0, Pickle at 1. Truffle is not there. These numbers are all that the next steps need: 3, 0, none, 1.">${fr(OLD, [['Mop', b, 'from 3'], ['Waffle', b, 'from 0'], ['Truffle', b, 'new'], ['Pickle', b, 'from 1']], [['Waffle', g], ['Pickle', g], ['Biscuit', g], ['Mop', g]], 'match by key')}</g>
        <g class="step-frame" data-caption="Step 3: remove. Nobody asked for old position 2. Biscuit has no place in the new list, so its element is taken out of the page.">${fr([OLD[0], OLD[1], ['Biscuit', re, 'not used'], OLD[3]], [['Mop', b, 'from 3'], ['Waffle', b, 'from 0'], ['Truffle', b, 'new'], ['Pickle', b, 'from 1']], [['Waffle', g], ['Pickle', g], ['Mop', g], ['', o]], 'remove what nobody took')}</g>
        <g class="step-frame" data-caption="Step 4: update. The three known dogs are patched: their elements stay, and only changed texts or properties are written. For Truffle a new element is created. It is not in the page yet.">${fr(OLD, [['Mop', b, 'updated'], ['Waffle', b, 'updated'], ['Truffle', gr, 'created'], ['Pickle', b, 'updated']], [['Waffle', g], ['Pickle', g], ['Mop', g], ['', o]], 'same elements, new contents')}</g>
        <g class="step-frame" data-caption="Step 5: who can stay? Look for the longest run of growing numbers in 3, 0, none, 1. It is 0 and 1. So Waffle and Pickle are in the right order among themselves and will not be touched.">${fr(OLD, [['Mop', or, 'from 3: moves'], ['Waffle', y, 'from 0: stays'], ['Truffle', gr, 'new'], ['Pickle', y, 'from 1: stays']], [['Waffle', y], ['Pickle', y], ['Mop', g], ['', o]], 'the longest run in order')}</g>
        <g class="step-frame" data-caption="Step 6: put in order, from the end to the start. Pickle stays. Truffle belongs before Pickle and is inserted there. Going backwards has a simple reason: the neighbour on the right is always in its final place already.">${fr(OLD, [['Mop', or, 'next'], ['Waffle', y, 'stays'], ['Truffle', gr, 'before Pickle'], ['Pickle', y, 'stays']], [['Waffle', y], ['Truffle', gr], ['Pickle', y], ['Mop', g]], 'insert Truffle before Pickle')}</g>
        <g class="step-frame" data-caption="Step 7: Waffle stays, and Mop is moved before Waffle. The page is ready: one element removed, one created, one moved, two not touched. If somebody was typing next to Waffle or Pickle, they did not notice anything.">${fr(OLD, [['Mop', gr, 'moved'], ['Waffle', y, 'stays'], ['Truffle', gr, 'new'], ['Pickle', y, 'stays']], [['Mop', gr], ['Waffle', y], ['Truffle', gr], ['Pickle', y]], 'one move, one insert')}</g>`
    }],
    bigPicture: [
      'The simplest way to show new data is to throw the page away and build it again. The result is always right, and the code is one line. What gets lost is everything that lives only in the page: typed text, the cursor, the scroll position. A virtual DOM keeps the simple way of **writing** ("this is how it should look now") and replaces the simple way of **doing** with a careful one.',
      { figure: 'two' },
      'So the goal is not to touch the page as little as possible for its own sake. The goal is that **an element that means the same thing stays the same element**. All decisions in this guide follow from that: the link to the real element, the key, the order of the steps, and the question which rows have to move.'
    ],
    stepsIntro: ['The Penhallow Dog Show runs a page for the judges on `dogshow.example`. Marit judges ring 2 and types a short note next to each dog. The list comes from the office and changes all the time. Theo wrote the engine. The code was run in Node 24.24.0 with jsdom 31.3.0, which is a page without a screen. For 20,000 random pairs of trees, the patched page was the same as a page built from nothing. **No real browser was used**, so all times are only a hint.'],
    steps: [
      {
        title: 'describe the page with plain objects',
        body: [
          '`h(\'li\', { key: \'waffle\' }, \'Waffle\')` returns an object with a type, a key, properties and children. That is all. JSX is only a nicer way to write such calls.',
          'One detail causes many bugs: which children to leave out. `{isWinner && \'Winner\'}` gives `false`, and `false` should show nothing. But the number 0 should be shown. `filter(Boolean)` throws both away, and "0 points" becomes " points". So leave out exactly `null`, `undefined` and booleans.',
          'The key is taken out of the properties and kept separately. It is a message to the engine and not something for the page.'
        ]
      },
      {
        title: 'create the elements once',
        body: [
          '`mount` turns a vnode into a real element, does the same with the children, and stores the result in `vnode.el`. Text becomes a text node. This also protects you: a dog whose name is `<img src=x onerror=...>` appears as exactly this text, because nobody reads it as HTML.',
          'It does not protect you from everything. A link with `href: \'javascript:...\'` was written into the page as it was. Addresses that come from users have to be checked before.',
          'Because of `el`, a vnode belongs to **one** place. If you store a vnode in a variable and use it twice, both places share one object, and `el` points only to the last one. The next patch then changes the wrong element. Call `h` twice instead.'
        ]
      },
      {
        title: 'patch a node: same type, same element',
        body: [
          'If type and key are the same, the element stays. The new vnode takes over `el`, and only the differences are written. If the type is different, there is nothing to save: build the new one and replace the old one.',
          'For most properties it is enough to compare the old vnode with the new one. `value` and `checked` are different, because the user can change them.',
          { figure: 'value' },
          'Listeners need care as well. If the render function creates a new arrow function each time, the old listener must be removed before the new one is added. Otherwise one click runs three handlers after three renders. Vue and React avoid most of this work: they register one listener and only change the function behind it.'
        ]
      },
      {
        title: 'match children by key',
        body: [
          { figure: 'index' },
          'Without keys, the first new child is compared with the first old child, the second with the second, and so on. When a dog arrives at the top, every row gets a new name, and the note stays where it was: in the test, "good paws" stood next to Biscuit. Using the index as a key does exactly the same.',
          'With a key from the data, each new child looks up its old partner in a `Map`. A key must be **stable** (the same dog, the same key) and **unique** among its siblings. If two children have the same key, the second one overwrites the first in the `Map`. A development version should warn about that.',
          'Children without a key are matched in order, with the next free one of the same type. That is fine for a fixed layout, such as a heading and a paragraph.'
        ]
      },
      {
        title: 'put them in order with few moves',
        body: [
          { stepper: 'list' },
          'The simple way goes through the list and moves each row that is not where it should be. That gives the right result. But if the last row goes to the top, the simple rules move **all the others** by one place, and leave this one alone.',
          { figure: 'moves' },
          'The better question is: which rows can stay? The rows of the longest growing run of old positions are already in the right order. All others have to move, and there is no way with fewer moves. Vue and Inferno work like this. React uses a simple rule: a row moves if a row before it has a higher old position. In the test, React 19.3.1 moved two rows of three where one would have been enough.',
          'Is it worth the extra code? For the speed, seldom. For the row in which somebody is typing, it can matter, as the next step shows.'
        ]
      },
      {
        title: 'know what a move does to the page',
        body: [
          { figure: 'focus' },
          'You often read that `insertBefore` moves an element "without losing its state". That is only half true. The method takes the element out and puts it in again. The typed text survives, because it belongs to the element. The **focus** does not. In the test, the active element was the body after the row had been moved. An iframe loads again, and CSS animations start from the beginning.',
          'There are three answers. Move as few rows as possible, and the chance is smaller. Remember the focused element and focus it again afterwards: React does this after each update, and in the test the field had its focus back. Or use `moveBefore`, which was made for this purpose. The code in the walk uses it when it exists. Preact 11.3 does the same.',
          { callout: { kind: 'version', paras: ['`moveBefore` is available in Chrome and Edge since version 133 and in Firefox since 144. Safari did not have it in December 2026, according to MDN\'s compatibility data. It throws an error for an element that is not in the page yet, so new elements still need `insertBefore`.'] } }
        ]
      },
      {
        title: 'be honest about speed',
        body: [
          'A virtual DOM is not faster than the page itself. It does **more** work: it creates objects, compares them, and then changes the same elements that a direct change would change. In jsdom, with 2,000 rows and one changed class, the whole round took between 15 and 29 ms. Setting this one class directly took 0.3 ms at most.',
          { table: { title: 'What you get, and what you pay', head: ['', 'Build everything again', 'Virtual DOM', 'Change by hand'], rows: [
            ['code to write', 'very little', 'very little', 'one update for each case'],
            ['typed text, focus', 'lost', 'kept, with good keys', 'kept'],
            ['work for one small change', 'the whole page', 'compare everything, change a little', 'only the change'],
            ['typical mistake', 'jumping page', 'wrong or missing key', 'a forgotten case']
          ], note: 'Frameworks reduce the comparison: they skip parts that did not change. That is what memo and compilers are for.' } },
          'So the right sentence is: it is fast enough, and it lets you write the page as a function of the data. Libraries such as Svelte or Solid reach the same goal without a second tree. Their compiler finds out in advance which change touches which element.'
        ]
      }
    ],
    stepsAfter: ['Theo\'s first version used the index as a key, and Marit wrote her notes on paper for a day. The second version used the name of the dog, until two dogs called Bella were entered. Now the key is the start number.'],
    staffIntro: 'A staff-level answer adds four points: how to test an engine like this, what a real framework adds, what a key can be used for on purpose, and when to write your own.',
    staffPoints: [
      { title: 'One rule tests everything', body: [
        'The rule is short: after `patch(old, new)`, the page must be the same as after `mount(new)`. Create two random trees, patch, compare, and repeat this 20,000 times. Add a second rule for the thing that you cannot see in the result: a child whose key was there before must still be the **same** element.',
        'Compare with `isEqualNode` and not by text. In the first run here, 177 pairs seemed to be different, and only the order of the attributes was.'
      ] },
      { title: 'What a framework adds', body: [
        'Components with their own state, effects, context, and clean-up when something leaves the page. SVG elements, which need `createElementNS`. Rendering on the server. And above all time: React can interrupt its work, so that typing stays smooth during a large update.',
        'The part in this guide is the small core. Say so in the interview. It shows that you know where the difficult parts of the real thing are.'
      ] },
      { title: 'Change the key on purpose', body: [
        'A new key means: this is something else, start again. If Marit switches to another ring, the form for notes should be empty. With `key: ringId` on the form, the engine throws the old element away, and nobody has to clear ten fields by hand.',
        { callout: { kind: 'staff', paras: ['The same thing by accident is a serious bug. A random key, or one made from the index and a counter, gives a new element for every row on every render. The page looks right, all typed text disappears, and it is slow. If a list "forgets" something, look at the keys first.'] } }
      ] },
      { title: 'When to write your own', body: [
        'Almost never for a product. Preact is a few kilobytes, it is tested by many people, and it handles the edge cases that you have not met yet. A good reason would be a widget on other people\'s pages where every kilobyte counts, and even then, look at `<template>` and a few direct updates first.',
        'It is a very good exercise, though. Whoever has written `patchChildren` once reads warnings about keys differently.'
      ] }
    ],
    walks: [
      { label: 'vdom.mjs: h, mount, patch and the order of children', lang: 'js',
        code: `// vdom.mjs
const TEXT = '#text';

export function h(type, props, ...children) {
  const { key = null, ...rest } = props ?? {};
  return { type, key, props: rest, children: normal(children), el: null };
}

const normal = list => list.flat(Infinity)
  .filter(c => c !== null && c !== undefined && typeof c !== 'boolean')        // keeps 0 and ''
  .map(c => typeof c === 'object' ? c : { type: TEXT, key: null, props: { text: String(c) }, children: [], el: null });

export function mount(vnode) {
  const el = vnode.el = vnode.type === TEXT ? document.createTextNode(vnode.props.text) : document.createElement(vnode.type);
  if (vnode.type !== TEXT) {
    el.append(...vnode.children.map(mount));                                   // before the props: a select needs its options
    for (const name in vnode.props) setProp(el, name, undefined, vnode.props[name]);
  }
  return el;
}

function setProp(el, name, before, now) {
  if (/^on[A-Z]/.test(name)) {
    const type = name.slice(2).toLowerCase();
    if (before) el.removeEventListener(type, before);
    if (now) el.addEventListener(type, now);
  } else if (name === 'value' || name === 'checked') {
    if (el[name] !== now) el[name] = now ?? (name === 'value' ? '' : false);   // what the user sees, not the attribute
  } else if (now === undefined || now === null || now === false) el.removeAttribute(name);
  else el.setAttribute(name, now === true ? '' : now);
}

const same = (a, b) => a.type === b.type && a.key === b.key;

export function patch(before, now) {
  if (before === now) return now.el;
  if (!same(before, now)) { before.el.replaceWith(mount(now)); return now.el; }
  const el = now.el = before.el;                                               // the same node goes on living
  if (now.type === TEXT) { if (before.props.text !== now.props.text) el.data = now.props.text; return el; }
  patchChildren(el, before.children, now.children);
  for (const name in before.props) if (!(name in now.props)) setProp(el, name, before.props[name], undefined);
  for (const name in now.props)
    if (before.props[name] !== now.props[name] || name === 'value' || name === 'checked') setProp(el, name, before.props[name], now.props[name]);
  return el;
}

function patchChildren(parent, before, now) {
  // 1. find the old node for each new child: by key, or the next free one of the same type
  const byKey = new Map(), free = [];
  before.forEach((old, i) => old.key === null ? free.push(i) : byKey.set(old.key, i));
  const from = now.map(child => {
    let i = -1;
    if (child.key !== null) { i = byKey.get(child.key) ?? -1; if (i >= 0 && before[i].type !== child.type) i = -1; else byKey.delete(child.key); }
    else { const at = free.findIndex(j => before[j].type === child.type); if (at >= 0) i = free.splice(at, 1)[0]; }
    return i;
  });

  // 2. remove what nobody took, then update what stays
  const used = new Set(from);
  before.forEach((old, i) => { if (!used.has(i)) old.el.remove(); });
  now.forEach((child, i) => from[i] < 0 ? mount(child) : patch(before[from[i]], child));

  // 3. put everything in place, from the end to the start; the longest run in order does not move
  const still = longestRun(from);
  for (let i = now.length - 1; i >= 0; i--)
    if (!still.has(i)) place(parent, now[i].el, now[i + 1]?.el ?? null);
}

// moveBefore keeps focus, video and animations; it works only for a node that is in the page already
function place(parent, el, next) {
  if (parent.moveBefore && parent.isConnected && el.isConnected) parent.moveBefore(el, next);
  else parent.insertBefore(el, next);
}

// positions of the longest sequence of growing numbers; -1 (new) is skipped
export function longestRun(from) {
  const ends = [], previous = [];                                              // ends[k]: where the best run of length k + 1 ends
  from.forEach((value, i) => {
    if (value < 0) return;
    let k = ends.findIndex(j => from[j] >= value);
    if (k < 0) k = ends.length;
    previous[i] = ends[k - 1];
    ends[k] = i;
  });
  const run = new Set();
  for (let i = ends.at(-1); i !== undefined; i = previous[i]) run.add(i);
  return run;
}`,
        notes: [
          'Three loops in `patchChildren`, three jobs: match, update, order. Many short versions mix them, and then a fix for one breaks another.',
          'Removed children go first. So the elements that are left stand in their old order, and the numbers in `from` describe exactly this order.',
          '`longestRun` looks through `ends` from the start, so it needs n times n steps in the worst case. A binary search makes it faster. For a list of 100 rows you would not notice.',
          'The children are created before the properties are set, because `value` on a `<select>` works only when its options exist.'
        ] },
      { label: 'the notes of the judge, with three kinds of keys', lang: 'js',
        code: `const row = (dog, key) => h('li', { key }, dog, h('input', { 'aria-label': 'note for ' + dog }));

let now = h('ul', null, ['Waffle', 'Pickle'].map((dog, i) => row(dog, i)));
document.querySelector('main').append(mount(now));
document.querySelector('input').value = 'good paws';              // Marit types next to Waffle

const next = h('ul', null, ['Biscuit', 'Waffle', 'Pickle'].map((dog, i) => row(dog, i)));
patch(now, next);

// key = index      Biscuit: good paws, Waffle: -, Pickle: -       wrong
// no key           Biscuit: good paws, Waffle: -, Pickle: -       wrong, in the same way
// key = dog        Biscuit: -, Waffle: good paws, Pickle: -       right`,
        notes: [
          'The names are right in all three cases, so a test that looks only at the text of the list is green.',
          'If the note were part of the data and set through `value`, the index would do less harm. The focus would still be in the wrong row.'
        ] },
      { label: 'the focus: insertBefore, moveBefore and React', lang: 'js',
        code: `// the rows A, B, C; somebody types in A; the new order is B, D, C, A

document.activeElement;      // before:                     the input of A
patch(now, next);
document.activeElement;      // with insertBefore:          <body>       A was moved, its text is still there
                             // with a stand-in moveBefore: the input of A

// the rows A, B, C; somebody types in A; the new order is C, A, B
patch(now, next);
document.activeElement;      // the input of A: only C was moved

// the same change in React 19.3.1 with react-dom, in jsdom
// insertBefore was called for 2 rows (A and B), and afterwards the input of A had the focus again`,
        notes: [
          'jsdom has no `moveBefore`. For the test it was replaced by a function that moves the row and restores the focus, only to see when it is called. It was called once, for A, and not for the new row D.',
          'React remembers the focused element before it changes the page and calls `focus()` on it afterwards, if it is still there. That restores the focus, but not an iframe or an animation.'
        ] },
      { label: 'the test that finds almost everything', lang: 'js',
        code: `for (let i = 0; i < 20_000; i++) {
  const before = randomTree(), now = randomTree();           // with and without keys, texts, 0, null, booleans
  main.replaceChildren(mount(before));
  patch(before, now);

  const fresh = mount(copyWithoutElements(now));
  if (!main.firstChild.isEqualNode(fresh)) report(before, now);
}
// 0 reports

// moves, for all 5,040 orders of seven rows, on average
//   backwards, move if the next sibling is wrong    4.41
//   React's rule, move if a higher one came before  4.41
//   longest run stays                               3.53`,
        notes: [
          '`randomTree` and `copyWithoutElements` are small helpers of the test. The copy is needed because `mount` writes into the vnodes.',
          'The two simple rules have the same average, but they are good at different things. For one single row, the direction decides: first to last is one move, last to first is four.'
        ] }
    ],
    demos: [
      {
        title: 'Type a note, then let a dog arrive',
        intro: 'A real list with real inputs. Its rows are matched by index or by name. Change the notes, then change the list.',
        markup: `<div class="demo-controls"><label>Key <select class="dg-key"><option value="index">the index</option><option value="name">the name of the dog</option></select></label><button type="button" class="dg-new">A dog arrives at the top</button><button type="button" class="dg-gone">The first dog leaves</button><button type="button" class="dg-last">The last dog goes first</button><button type="button" class="dg-reset">Start again</button></div>
          <ul class="dg-list"></ul><p class="demo-readout dg-read" aria-live="polite"></p>`,
        css: '.dg-list{list-style:none;padding:0;display:grid;gap:.4em}.dg-list li{display:flex;gap:.6em;align-items:center}.dg-list label{display:flex;gap:.6em;align-items:center}.dg-list .dg-name{min-width:5em;font-weight:600}',
        js(root, G) {
          const $ = s => root.querySelector(s), more = ['Biscuit', 'Truffle', 'Domino', 'Pepper', 'Juno', 'Olive'];
          let dogs, rows, next;
          function make() {
            const name = G.el('span', { class: 'dg-name' }), input = G.el('input', { type: 'text', maxlength: '40' });
            return { li: G.el('li', {}, G.el('label', {}, name, input)), name, input };
          }
          function render(text) {
            const old = rows, made = [];
            rows = new Map();
            dogs.forEach((dog, i) => {
              const key = $('.dg-key').value === 'index' ? i : dog;
              let r = old.get(key);
              if (!r) { r = make(); made.push(dog); }
              if (r.name.textContent !== dog) G.put(r.name, dog);
              rows.set(key, r);
            });
            for (const [key, r] of old) if (rows.get(key) !== r) r.li.remove();
            const list = $('.dg-list');
            let after = null;
            for (const r of [...rows.values()].reverse()) { if (r.li.parentNode !== list || r.li.nextSibling !== after) list.insertBefore(r.li, after); after = r.li; }
            G.put($('.dg-read'), text + (made.length ? ` New element${made.length > 1 ? 's' : ''} for: ${made.join(', ')}.` : ' No new element.') + ($('.dg-key').value === 'index' && old.size ? ' Look at the notes: they stayed at their position.' : ''));
          }
          function reset() {
            for (const r of rows?.values() ?? []) r.li.remove();
            dogs = ['Waffle', 'Pickle', 'Mop']; rows = new Map(); next = 0;
            render('Three dogs are waiting.');
            const [a, , c] = [...rows.values()];
            a.input.value = 'good paws'; c.input.value = 'very fluffy';
          }
          $('.dg-new').addEventListener('click', () => { dogs = [more[next % more.length] + (next >= more.length ? ' ' + (Math.floor(next / more.length) + 1) : ''), ...dogs]; next++; render(dogs[0] + ' has arrived.'); });
          $('.dg-gone').addEventListener('click', () => { if (dogs.length < 2) return; const gone = dogs[0]; dogs = dogs.slice(1); render(gone + ' has left.'); });
          $('.dg-last').addEventListener('click', () => { dogs = [dogs.at(-1), ...dogs.slice(0, -1)]; render(dogs[0] + ' is called first.'); });
          $('.dg-key').addEventListener('change', reset);
          $('.dg-reset').addEventListener('click', reset);
          reset();
        },
        read: '"good paws" belongs to Waffle and "very fluffy" to Mop. With the index as key, the notes belong to positions and not to dogs.'
      },
      {
        title: 'Which rows have to move?',
        intro: 'The old order is A B C D E F G. Type a new order and compare the three rules.',
        markup: `<div class="demo-controls"><label>New order <input type="text" class="mv-in" value="G A B C D E F" maxlength="40" spellcheck="false" autocomplete="off"></label><button type="button" class="mv-mix">Mix</button></div>
          <ul class="mv-list"></ul><p class="demo-readout mv-read" aria-live="polite"></p>`,
        css: '.mv-list{padding-left:1.1em}.mv-list li{margin:.35em 0}',
        js(root, G) {
          const $ = s => root.querySelector(s), OLD = [...'ABCDEFG'];
          function run() {
            const order = [...new Set($('.mv-in').value.toUpperCase().replace(/[^A-G]/g, ''))], from = order.map(x => OLD.indexOf(x));
            const page = OLD.filter(x => order.includes(x)), back = [];
            for (let i = order.length - 1; i >= 0; i--) {
              const at = page.indexOf(order[i]);
              if (page[at + 1] === order[i + 1]) continue;
              back.push(order[i]); page.splice(at, 1);
              page.splice(order[i + 1] === undefined ? page.length : page.indexOf(order[i + 1]), 0, order[i]);
            }
            let last = -1;
            const react = order.filter((x, i) => { if (from[i] < last) return true; last = from[i]; return false; });
            const best = from.map(() => 1), prev = from.map(() => -1);
            from.forEach((v, i) => { for (let j = 0; j < i; j++) if (from[j] < v && best[j] + 1 > best[i]) { best[i] = best[j] + 1; prev[i] = j; } });
            const stay = new Set();
            for (let i = best.indexOf(Math.max(...best)); i >= 0; i = prev[i]) stay.add(order[i]);
            const few = order.filter(x => !stay.has(x)), say = l => `${l.length} move${l.length === 1 ? '' : 's'}${l.length ? ': ' + l.join(' ') : ''}`;
            G.put($('.mv-list'), [['Backwards, by the next neighbour', back], ["React's rule", react], ['Longest run stays', few]].map(([n, l]) => G.el('li', {}, n + ': ', G.el('strong', {}, say(l)))));
            G.put($('.mv-read'), order.length ? `These can stay: ${order.filter(x => stay.has(x)).join(' ')}. If somebody types in one of them, nothing happens to the focus.` : 'Type some of the letters A to G.');
          }
          $('.mv-in').addEventListener('input', run);
          $('.mv-mix').addEventListener('click', () => { const l = [...OLD]; for (let i = l.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } $('.mv-in').value = l.join(' '); run(); });
          run();
        },
        read: 'Try B C D E F G A as well. In this direction, the simple rules need only one move, too.'
      }
    ],
    mistakes: [
      { wrong: 'The index is a good key if I have no id.', right: 'It is the same as no key. As soon as the order changes, typed text and focus belong to the wrong row.' },
      { wrong: '`insertBefore` moves an element without losing its state.', right: 'The text survives, the focus does not. Iframes and animations start again.' },
      { wrong: 'Compare `value` with the old vnode.', right: 'The user has changed the page in the meantime. Compare with the element itself.' },
      { wrong: '`children.filter(Boolean)` removes empty children.', right: 'It also removes the number 0. Leave out only `null`, `undefined` and booleans.' },
      { wrong: 'A virtual DOM is faster than the real DOM.', right: 'It does more work than a direct change. It makes a simple way of writing fast enough.' },
      { wrong: 'A random key avoids warnings.', right: 'It creates every element again on every render. All typed text is lost.' },
      { wrong: 'I can store a vnode and use it in two places.', right: 'It holds one link to one element. Call `h` for each place.' }
    ],
    say: [
      'A vnode is a plain object with a type, properties, children and a key, and after mounting it also has a link to its real element. Patch compares two vnodes. If type and key are the same, the element stays, and I write only the differences. Otherwise I replace it.',
      'For children I separate three jobs. First I match the new ones with the old ones by key, using a Map. Then I remove what nobody took and patch the rest. At the end I put them in order, from the last to the first, so that the right neighbour is always in place.',
      'For the order I keep the longest run of rows that are already sorted and move only the others. That is the smallest number of moves. React uses a simpler rule, which moves four rows when the last of five goes to the top. This matters because moving a row with insertBefore takes away its focus.',
      'I would not say that a virtual DOM is faster. It compares everything and then does the same change. What I get is that I can describe the page as a function of the data. The new moveBefore keeps the focus during a move, but Safari does not have it yet, so I check for it.'
    ],
    follow: [
      ['How would you add components?', 'A type can be a function. Mount calls it with the properties and mounts what it returns, and the vnode remembers this result for the next patch. State needs a place that survives, so I would keep it next to the vnode and hand it on like the element. Hooks are then a list on that place, which explains why their order must not change.'],
      ['How can you skip work for parts that did not change?', 'If the old and the new vnode are the same object, patch returns at once. So a component that remembers its last result gives this for free, and that is the idea of memo. It pays off only when the input can be compared cheaply. A compiler can go further and mark what is static.'],
      ['Why go backwards when you put rows in order?', 'Because `insertBefore` needs the element that comes after. Going backwards, this one is already in its final place. Going forwards works too, with the element before and its next sibling, but new rows and moved rows make it easy to pick a wrong neighbour.'],
      ['What happens if two rows have the same key?', 'In this version, the second one overwrites the first in the Map. On the next patch, one old row finds no partner and is created again, so its state is lost. Nothing breaks visibly, which is the problem. I would warn during development and name the key.'],
      ['Would you store the notes in the state and not in the input?', 'In a real app, yes, at least when they are to be saved. Then the text is safe even with bad keys. But focus, selection, scroll position and a half-typed word in an input method are never in the state. So the keys must be right in any case.']
    ],
    quiz: [
      ['What does the link `el` in a vnode do?', 'It leads to the real element. The new vnode takes it over, so the same element is used again.'],
      ['A dog arrives at the top, and the key is the index. Where is the note afterwards?', 'At the first position, so next to the new dog.'],
      ['The old positions of the new children are 3, 0, new, 1. Which rows stay?', 'The ones with 0 and 1. They are the longest growing run.'],
      ['A focused input is moved with `insertBefore`. What is left?', 'Its text. The focus is on the body.'],
      ['The old vnode and the new vnode both say `value: \'\'`, and the user has typed abc. What must patch do?', 'Compare with the element, see the difference, and clear the field.'],
      ['Why remove old children before putting the rest in order?', 'Then the remaining elements stand in their old order, and the numbers in `from` describe it exactly.'],
      ['When is a changing key a good idea?', 'When you want to start again, for example an empty form for another ring.']
    ],
    takeaways: [
      'The goal is that an element that means the same thing stays the same element.',
      'A vnode is a plain object with a link to its real element.',
      'Keys must come from the data, and be stable and unique among siblings.',
      'Match, update, put in order: three jobs, three loops.',
      'The longest growing run of old positions can stay; only the others move.',
      '`insertBefore` keeps the text and loses the focus; `moveBefore` keeps both where it exists.',
      'Compare `value` and `checked` with the page, not with the old vnode.',
      'A virtual DOM is not faster than direct changes; it makes simple code fast enough.'
    ],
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
      ['Preact source code', 'https://github.com/preactjs/preact']
    ],
    portal: {
      good: [
        'Match children by a stable key, remove and patch, then order them from last to first; keep the **longest increasing run** of old positions still. The index as key moves typed text and focus to the wrong row.',
        '`insertBefore` keeps text but loses focus; `moveBefore` keeps both (not in Safari yet). A virtual DOM is not faster than direct changes, it makes declarative code fast enough.'
      ],
      code: { lang: 'js', tags: ['react', 'dom', 'algorithms', 'performance'], src: "const from = now.map(c => byKey.get(c.key) ?? -1);\nbefore.forEach((old, i) => { if (!from.includes(i)) old.el.remove(); });\nnow.forEach((c, i) => from[i] < 0 ? mount(c) : patch(before[from[i]], c));\nconst still = longestRun(from);\nfor (let i = now.length - 1; i >= 0; i--)\n  if (!still.has(i)) parent.insertBefore(now[i].el, now[i + 1]?.el ?? null);" }
    }
  });
})();
