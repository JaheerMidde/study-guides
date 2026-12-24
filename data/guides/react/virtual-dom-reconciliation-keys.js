(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One row of the packing list: key, label, and the note kept in the DOM.
  const row = (x, y, key, label, note, c = 'f-grey', nc = 'd-mono') => `<rect class="${c}" x="${x}" y="${y}" width="300" height="44" rx="8"/>${T(x + 14, y + 27, `key ${key}`, 'd-dim d-mono')}${T(x + 84, y + 27, label, 'd-bold')}${T(x + 178, y + 27, note, nc)}`;

  registerGuide('virtual-dom-reconciliation-keys', {
    schema: 2,
    id: 'virtual-dom-reconciliation-keys', track: 'react', order: 2, level: 'Easy',
    title: 'Virtual DOM, reconciliation and why list keys matter',
    concepts: ['react', 'reconciliation', 'keys', 'performance'],
    verified: '2026-12-24',
    goal: 'You delete the first item of a packing list, and the note you typed beside it is still there, now attached to the wrong item. The data is right and the screen is wrong. By the end of this guide you will know what the virtual DOM is, how React decides which old element matches which new one, why an array index is a poor key, what a random key does, and when changing a key is exactly the right move.',
    question: ['Virtual DOM, reconciliation and why list keys matter.'],
    ask: [
      'What is the virtual DOM, and how does React\'s reconciliation algorithm work?',
      'Why shouldn\'t you use the array `index` as a `key` in a dynamic list?',
      'What happens if you use `key={Math.random()}`?',
      'When is changing a component\'s `key` intentionally useful?'
    ],
    plain: 'React draws a plan of the page, then draws a new plan and changes only what differs. How does it know that a row in the new plan is the same row as before, and what goes wrong when it guesses badly?',
    expects: [
      'That you describe the virtual DOM as **a description of the page in plain objects**, not as a faster DOM.',
      'That you know the matching rule: **same place, same type, same key** means "the same thing".',
      'That you can explain the index bug through **state that stays with the wrong row**, not only through speed.',
      'That you can say what a match decides: whether React **keeps or destroys** the component and its state.',
      'That you know a key can be changed **on purpose** to start a component again.'
    ],
    words: [
      ['DOM', 'The browser\'s live tree of page elements. Changing it changes what the user sees.'],
      ['React element', 'A small plain object that describes one piece of the page, such as `{ type: "li", key: "a1", props: {…} }`. JSX creates these. It is a description, not a real element.'],
      ['Virtual DOM', 'The whole tree of those descriptions. React keeps the last one and compares it with the next one.'],
      ['Render', 'React calling your components to get a new tree of descriptions. Nothing on the page has changed yet.'],
      ['Reconciliation', 'Comparing the new tree with the previous one to decide what to keep, change, add and remove.'],
      ['Commit', 'The step where React applies those decisions to the real DOM.'],
      ['Type', 'What an element is: a tag such as `"li"`, or a component function such as `PackingRow`.'],
      ['Sibling', 'Elements that sit side by side under the same parent, such as the rows of one list.'],
      ['Key', 'A name you give to one element among its siblings, as in `key={item.id}`. It tells React which item this row stands for.'],
      ['Mount', 'React creating a component for the first time, with fresh state and new DOM elements.'],
      ['Unmount', 'React removing a component. Its state and its DOM elements are gone.'],
      ['DOM state', 'Things the browser remembers in an element that React does not manage: typed text in an uncontrolled input, focus, scroll position, a playing video.'],
      ['Fragment', 'A wrapper that groups elements without adding a tag to the page. The long form, `<Fragment key={id}>`, can take a key.'],
      ['Stable id', 'An identifier that is created once with the data and never changes, such as a database id.']
    ],
    prereqs: [['react-basics', 'components, JSX and state'], ['props-vs-state', 'who owns a value']],
    analogy: {
      title: 'the cloakroom',
      paras: [
        'A theatre cloakroom hangs coats in a row. If each coat has a numbered ticket, the attendant can move coats around, remove one or add ten, and everybody still gets the right coat back. The ticket belongs to the coat, not to the hook.',
        'Now imagine the attendant works without tickets and says, "You were third in the queue, so take the coat on hook three." That is fine until the first guest leaves and every coat moves along by one. From then on each person receives a neighbour\'s coat. The attendant did nothing wrong by the rule they had. An index key is the hook number and an id is the ticket. The fix is not to move coats less often. It is to label the coat.'
      ]
    },
    figures: [
      {
        id: 'diff', viewBox: '0 0 720 320', title: 'Two descriptions, one small change',
        desc: 'Three panels. The previous description has a list with Passport and Socks 2 pairs. The new description has the same list, but Socks now says 3 pairs. React compares them and finds one difference. Only one text in the real DOM is changed, shown in green, and the other elements are left alone.',
        caption: 'React may build a whole new description, but it touches **only the DOM nodes that differ**.',
        svg: `${T(120, 24, 'previous description', 'd-dim d-mid')}${T(360, 24, 'new description', 'd-dim d-mid')}${T(604, 24, 'the real DOM', 'd-dim d-mid')}
          ${[[30, 'f-grey', '2 pairs'], [270, 'f-blue', '3 pairs']].map(([x, c, n]) => `${B(x + 50, 40, 80, 38, c, ['ul', M])}${L(`M${x + 90} 78 V96 M${x + 40} 114 V96 H${x + 140} V114`)}${B(x - 6, 114, 92, 38, c, ['li', M])}${B(x + 94, 114, 92, 38, c, ['li', M])}${L(`M${x + 40} 152 V178 M${x + 140} 152 V178`)}${B(x - 6, 178, 92, 40, c, 'Passport')}${B(x + 94, 178, 92, 40, n === '3 pairs' ? 'f-yellow' : c, n)}`).join('')}
          ${B(524, 114, 160, 40, 'f-grey', 'Passport')}${B(524, 178, 160, 40, 'f-green', ['2 pairs becomes 3', 'd-good'])}
          ${T(604, 100, 'left alone', S + ' d-mid')}${T(604, 240, 'one text changed', 'd-good d-small d-mid')}
          ${A('M456 198 H518', '-good')}${T(360, 280, 'compare: 4 of 5 parts are the same', 'd-dim d-mid')}${A('M120 232 V262 H230')}${A('M360 232 V262')}`
      },
      {
        id: 'rules', viewBox: '0 0 720 330', title: 'How React decides that two elements are the same thing',
        desc: 'A decision path. For each new element React looks for an old one among the same siblings, by key if there is one and by position if not. If none is found, it creates a new component. If one is found but the type differs, it destroys the old subtree and creates a new one. If the type is the same, it keeps the component, its state and its DOM element, and updates only the changed props.',
        caption: 'Only one path keeps state: **a match with the same type**. Every other path starts from nothing.',
        svg: `${B(20, 20, 330, 62, 'f-blue', 'Is there an old sibling with this key?', ['no key given: use the position instead', S])}
          ${A('M350 51 H434', '-bad')}${T(392, 42, 'no', 'd-bad d-small d-mid')}${B(440, 20, 260, 62, 'f-orange', ['Create it', 'd-bold'], ['fresh state, new DOM', S])}
          ${A('M185 82 V122', '-good')}${T(198, 108, 'yes', 'd-good d-small')}
          ${B(20, 128, 330, 62, 'f-blue', 'Is it the same type?', ['li and li, or PackingRow and PackingRow', S])}
          ${A('M350 159 H434', '-bad')}${T(392, 150, 'no', 'd-bad d-small d-mid')}${B(440, 128, 260, 62, 'f-red', ['Destroy and create', 'd-bold'], ['everything below it is lost', S])}
          ${A('M185 190 V230', '-good')}${T(198, 216, 'yes', 'd-good d-small')}
          ${B(20, 236, 680, 66, 'f-green', ['Keep it', 'd-bold'], ['same component, same state, same DOM element, and only the changed props are updated', S])}`
      },
      {
        id: 'indexid', viewBox: '0 0 720 360', title: 'Remove Passport: index keys against id keys',
        desc: 'Two columns show the list after Passport is removed. Before, Passport had the note drawer, Socks had blue and Charger had desk. With index keys, Socks takes key 0 and shows the note drawer, and Charger takes key 1 and shows blue, both red. With id keys, Socks keeps key s2 and the note blue, and Charger keeps key c3 and the note desk, both green.',
        caption: 'With index keys the **labels moved and the notes stayed**. With ids each row travels as one piece.',
        svg: `${T(170, 22, 'key = index', 'd-bold d-mid')}${T(550, 22, 'key = item.id', 'd-bold d-mid')}${L('M360 10 V350')}
          ${T(20, 50, 'before', S)}${T(400, 50, 'before', S)}
          ${row(20, 58, '0', 'Passport', '"drawer"')}${row(20, 106, '1', 'Socks', '"blue"')}${row(20, 154, '2', 'Charger', '"desk"')}
          ${row(400, 58, 'p1', 'Passport', '"drawer"')}${row(400, 106, 's2', 'Socks', '"blue"')}${row(400, 154, 'c3', 'Charger', '"desk"')}
          ${T(20, 226, 'after removing Passport', S)}${T(400, 226, 'after removing Passport', S)}
          ${row(20, 236, '0', 'Socks', '"drawer"', 'f-red', 'd-mono d-bad')}${row(20, 284, '1', 'Charger', '"blue"', 'f-red', 'd-mono d-bad')}
          ${row(400, 236, 's2', 'Socks', '"blue"', 'f-green', 'd-mono d-good')}${row(400, 284, 'c3', 'Charger', '"desk"', 'f-green', 'd-mono d-good')}`
      },
      {
        id: 'type', viewBox: '0 0 720 290', title: 'A new type at the same place replaces the whole branch',
        desc: 'On the left a section contains a Notes component with the draft text half written, and inside it a textarea. After the wrapper changes from section to div, React sees a different type. The section, the Notes component and the textarea are all removed, shown in red. A new div, a new Notes with an empty draft and a new textarea are created, shown in orange.',
        caption: 'The inner component did not change at all. It lost its state because **something above it changed type**.',
        svg: `${T(150, 24, 'before', 'd-dim d-mid')}${T(570, 24, 'after', 'd-dim d-mid')}
          ${B(50, 38, 200, 50, 'f-red', ['&lt;section&gt;', M])}${B(50, 118, 200, 60, 'f-red', ['Notes', 'd-bold'], ['draft: "Call the ho…"', M])}${B(50, 208, 200, 50, 'f-red', ['&lt;textarea&gt;', M])}${L('M150 88 V118 M150 178 V208')}
          ${A('M256 63 H464', '-bad')}${T(360, 52, 'different type', 'd-bad d-small d-mid')}${T(360, 148, 'so the branch below', S + ' d-mid')}${T(360, 166, 'is not even compared', S + ' d-mid')}
          ${B(470, 38, 200, 50, 'f-orange', ['&lt;div&gt;', M])}${B(470, 118, 200, 60, 'f-orange', ['Notes', 'd-bold'], ['draft: ""', 'd-mono d-bad'])}${B(470, 208, 200, 50, 'f-orange', ['&lt;textarea&gt;', M])}${L('M570 88 V118 M570 178 V208')}`
      },
      {
        id: 'work', viewBox: '0 0 720 270', title: 'Adding one row to the top of 1,000',
        desc: 'Three bars compare the DOM work. With id keys, React creates 1 row and changes nothing else. With index keys, it creates 1 row at the end and rewrites the text of all 1,000 existing rows. With random keys, it removes 1,000 rows and creates 1,001.',
        caption: 'Index keys waste some work and random keys waste **all** of it. Even so, the lost state is the bigger problem in both.',
        svg: `${[['item.id', 4, 'f-green', '1 row created'], ['index', 220, 'f-yellow', '1 created, 1,000 texts rewritten'], ['Math.random()', 440, 'f-red', '1,000 removed, 1,001 created']].map(([n, w, c, t], i) => { const y = 24 + i * 80; return T(12, y + 28, n, M) + `<rect class="${c}" x="140" y="${y}" width="${w}" height="44" rx="6"/>` + (i < 2 ? T(152 + w, y + 28, t) : T(360, y + 28, t, 'd-text d-mid')); }).join('')}`
      }
    ],
    steppers: [{
      id: 'delete', viewBox: '0 0 720 260', title: 'Watch an index key hand a note to the wrong row',
      desc: 'Six frames follow a delete with index keys. Three rows have notes in their inputs. Passport is removed from the array. The new description has keys 0 and 1. React matches key 0 with the old key 0, changes its label to Socks but keeps the input with the note drawer. The same happens to key 1. Key 2 has no match, so the last row is removed, along with the note desk.',
      svg: `<g data-steps="1-5">${T(20, 24, 'DOM rows React already has', S)}</g><g data-steps="6">${T(20, 24, 'DOM rows after the commit', S)}</g>
        <g data-steps="1-3">${row(20, 36, '0', 'Passport', '"drawer"')}</g><g data-steps="1-4">${row(20, 96, '1', 'Socks', '"blue"')}</g><g data-steps="1-4">${row(20, 156, '2', 'Charger', '"desk"')}</g>
        <g data-steps="3-">${T(440, 24, 'new description', S)}${B(440, 36, 200, 44, 'f-blue', ['key 0: Socks', M])}${B(440, 96, 200, 44, 'f-blue', ['key 1: Charger', M])}</g>
        <g class="step-frame" data-caption="Step 1: three rows are on the page. Each has an input with a note. The notes live in the DOM, because these inputs are not controlled by React.">${T(20, 240, 'items = [Passport, Socks, Charger]', M)}</g>
        <g class="step-frame" data-caption="Step 2: the user deletes Passport. The array now has two items, and Socks is at index 0. The data is correct.">${T(20, 240, 'items = [Socks, Charger]', M)}</g>
        <g class="step-frame" data-caption="Step 3: React renders the list. Because the key is the index, the new description says key 0 is Socks and key 1 is Charger.">${T(20, 240, 'key 0 used to mean Passport', 'd-bold')}</g>
        <g class="step-frame" data-caption="Step 4: React looks for an old row with key 0 and finds one. The type is the same, so it keeps the row and only changes the label. The input is left alone, with Passport's note still in it.">${row(20, 36, '0', 'Socks', '"drawer"', 'f-red', 'd-mono d-bad')}${A('M434 58 H326')}${T(20, 240, 'label changed, input kept', 'd-bold d-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the same happens with key 1. There is no new key 2, so React removes the last row. That row held Charger's own note.">${row(20, 36, '0', 'Socks', '"drawer"', 'f-red', 'd-mono d-bad')}${row(20, 96, '1', 'Charger', '"blue"', 'f-red', 'd-mono d-bad')}<rect class="f-none" x="20" y="156" width="300" height="44" rx="8"/>${T(170, 183, 'key 2 removed, with "desk"', 'd-bad d-mid')}${A('M434 118 H326')}</g>
        <g class="step-frame" data-caption="Step 6: React removed the last row instead of the first. Every label is right and every note is wrong. With item ids as keys, React would have removed the first row and touched nothing else.">${row(20, 36, '0', 'Socks', '"drawer"', 'f-red', 'd-mono d-bad')}${row(20, 96, '1', 'Charger', '"blue"', 'f-red', 'd-mono d-bad')}${T(20, 240, 'lost: "desk". Misplaced: "drawer" and "blue"', 'd-bold d-bad')}</g>`
    }],
    bigPicture: [
      'Your components do not change the page. They return a description of how the page should look now. React compares that description with the previous one and works out the smallest set of changes it needs. The descriptions are often called the **virtual DOM**, and the comparison is called **reconciliation**.',
      { figure: 'diff' },
      'Comparing two trees perfectly would be very slow, so React uses simple rules. It compares level by level. It assumes that an element with a different type is a different thing. And within a list it relies on you to say which item is which, by giving each one a key.',
      { figure: 'rules' }
    ],
    stepsIntro: ['We will use a packing list on `trips.example`. Each row shows an item and has a small input for a note, such as "in the drawer". The inputs are uncontrolled, which means the browser holds the text. That makes the bug easy to see.'],
    steps: [
      {
        title: 'a render produces a description, not a page',
        body: [
          'When you write `<li>Socks</li>`, JSX turns it into a small object with a type, a key and some props. Creating that object is cheap. It does not make an element in the browser, and you could create it and throw it away without anyone noticing.',
          'A component returns a tree of such objects. When state changes, React calls the component again and receives another tree. Now it has two: what the page looks like, and what it should look like.',
          'It is common to hear that the virtual DOM is "faster than the DOM". Take care with that claim in an interview. Code that knows exactly which text to change will always beat code that has to find out. What the virtual DOM gives you is a simpler way to write: describe the result, and let React find the changes at a reasonable cost.'
        ]
      },
      {
        title: 'the first rule is that a different type means a different thing',
        body: [
          'React walks through both trees from the top and compares elements in the same place. If the types are the same, such as `li` and `li`, React keeps the existing DOM element, updates any changed attributes and continues with the children.',
          'If the types differ, React does not look any further. It removes the old element and everything below it, and builds the new one from nothing. It could have searched for similar parts deeper down, but that rarely pays off in real pages and would make every comparison slower.',
          { figure: 'type' },
          'This matters because state goes with the component. Suppose a layout switches from `<section>` to `<div>` on narrow screens. Everything inside is recreated, and a half-written note disappears although the note component itself did not change.',
          'Component functions are types too. If you define a component inside another component, each render creates a new function, and to React a new function is a new type. The inner part is destroyed and rebuilt on every render, which people usually notice as an input that loses focus after each letter.'
        ]
      },
      {
        title: 'position is the default identity',
        body: [
          'How does React know that the third child now is the third child from before? If you say nothing, it uses the position. For a fixed layout that is exactly right: the header is always first and the footer is always last.',
          'React keeps the state of a component for as long as the same type stays at the same place in the tree. This explains something that surprises beginners. If you replace `<Profile user={asha} />` with `<Profile user={ben} />` in the same spot, React sees the same component with a new prop. Whatever was typed into Asha\'s profile is still there under Ben\'s name.',
          'For lists, position is a weak identity, because items come and go. When you render an array without keys, React falls back to the position and prints a warning in development. The warning is not about speed. It says: I am guessing which row is which.'
        ]
      },
      {
        title: 'an index key is the same guess, without the warning',
        body: [
          'Writing `key={index}` makes the warning disappear and changes nothing else. The index *is* the position. You have told React, with confidence, that the row in first place is always the same item.',
          { stepper: 'delete' },
          'Look at what React did from its own point of view. It was told that key 0 still exists, so it kept that row and corrected the label. It was told that key 2 is gone, so it removed the last row. Both decisions follow from the keys, and both are wrong for the user.',
          { figure: 'indexid' },
          'The same thing happens with anything that lives in the row and not in your array: component state such as an open menu, a ticked checkbox, focus, or a video that is playing. If the rows are plain text, you will see no bug at all. That is why index keys pass code review and fail later, when somebody adds an input.',
          { callout: { kind: 'warn', paras: ['A key must answer the question "which item is this?", never "where is this item now?".'] } }
        ]
      },
      {
        title: 'choose a key that was born with the data',
        body: [
          'The best key is an id that already exists: a database id, a product code, a username. It is unique among the siblings, and it stays the same when the list is sorted or filtered.',
          'For items created in the browser, make the id **once, when you create the item**, and store it with the item. A counter or `crypto.randomUUID()` both work. The important word is once. If you create the id while rendering, it is new every time.',
          'Keys only need to be unique among siblings. Two different lists can both contain a key of 1. Moving an item from one list to another, however, always creates it again, because React matches only within one parent.',
          { table: { title: 'Which key should I use?', head: ['Key', 'Safe?', 'Why'], rows: [['`item.id`', 'Yes', 'It belongs to the item and never changes'], ['`item.name`', 'Only if it is unique and fixed', 'Two items called "Socks" would clash, and renaming one recreates its row'], ['`index`', 'Only for a list that never changes order', 'It names the place, not the item'], ['`Math.random()`', 'Never', 'No row ever matches the previous render']], note: 'An index is acceptable when three things are true together: items are never reordered, never inserted or removed except at the end, and never filtered.' } }
        ]
      },
      {
        title: 'a random key destroys every row on every render',
        body: [
          '`key={Math.random()}` also silences the warning, and it is worse than an index. On each render every key is new, so nothing matches. React removes every row and creates every row, even when the data has not changed.',
          { figure: 'work' },
          'The user sees inputs that lose their text and focus whenever anything on the page updates. Animations restart, images may flicker and open menus close. On a long list the page also becomes slow, since creating elements costs far more than comparing descriptions.',
          'People sometimes reach for a random key because it "fixes" stale content in a row. It does so by destroying the row. If you want a fresh start in one particular situation, the next step shows how to ask for it precisely.'
        ]
      },
      {
        title: 'change the key on purpose to start again',
        body: [
          'A key is not only for lists. You can put one on any component, and changing it tells React: this is a different thing now. React then unmounts the old one and mounts a new one with fresh state.',
          'That solves the profile problem from Step 3. `<Profile key={user.id} user={user} />` gives each person their own profile, with their own draft. You do not need an effect that watches the user and clears five fields one after another.',
          'Use it with some care. Everything below the key is recreated, including its DOM elements and any data it loads when it mounts. For a form that is cheap and correct. For a whole dashboard it may cause a visible pause and a burst of requests, so place the key as low as possible.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When a row shows the wrong content' },
      { ordered: ['Check the array first. If the data is wrong, keys are not the cause.', 'If the data is right and the row is wrong, look at the key. Is it an index, or missing?', 'If text or focus disappears on every update, look for a key made during the render, or a component defined inside another.', 'If state survives when it should not, give the component a key based on the record it shows.', 'Inspect with React DevTools: the Components panel shows the key beside each component.'] },
      { callout: { kind: 'version', paras: ['The matching rules have been the same for many versions of React. The wording of the missing-key warning has changed, and the React Compiler does not remove the need for keys (verify details on your React version).'] } }
    ],
    staffIntro: 'A staff-level answer adds four points: identity is about state more than speed, a component defined inside another is a hidden key bug, grouped rows need a keyed Fragment, and a deliberate reset has a price.',
    staffPoints: [
      { title: 'Talk about identity first and speed second', body: [
        'Many candidates say that keys "help React update efficiently". That is true, and it hides the important part. A slow list annoys people. A list that puts Asha\'s refund note on Ben\'s order costs money. Lead with correctness and mention the saved work afterwards.',
        { callout: { kind: 'staff', paras: ['In a review, do not argue about whether this particular list is static. Ask whether an id is available. If it is, using it costs nothing and removes the question for every later change.'] } }
      ] },
      { title: 'Never define a component inside another one', body: [
        'It looks tidy, because the inner component can use the outer variables. But the inner function is created again on every render, so its type is new every time. React unmounts the old one and mounts the new one, exactly as with a random key.',
        'Move the inner component to the top level of the file and pass what it needs as props. The React lint rules can catch this pattern, so the check does not have to depend on a reviewer noticing it.'
      ] },
      { title: 'Give grouped rows a keyed Fragment', body: [
        'Sometimes one item produces two siblings, such as a `dt` and a `dd`, or a table row with a details row below it. You cannot wrap them in a `div`, because that would be invalid inside the list or table. The short form `<>` cannot carry a key either.',
        'Use `<Fragment key={item.id}>`. The key belongs on the outermost element that `map` returns. A key placed deeper inside has no effect on how the items are matched.'
      ] },
      { title: 'Weigh the cost of a deliberate reset', body: [
        'Changing a key is the cleanest way to discard state, because you cannot forget a field. The trade-off is that you discard everything. Focus, scroll position, loaded data and nested components all start again.',
        { callout: { kind: 'staff', paras: ['Decide who should own the draft before you choose. If users expect to return to Asha\'s half-written note after looking at Ben, a key would delete it. Keep drafts in the parent, stored by user id, and pass the right one down.'] } }
      ] }
    ],
    walks: [
      { label: 'PackingList.jsx: the bug, with an index key', lang: 'jsx',
        code: `// PackingList.jsx: deleting a row moves the notes
function PackingList({ items, onRemove }) {
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>
          {item.name}
          <input placeholder="Note" />
          <button onClick={() => onRemove(item.id)}>Remove</button>
        </li>
      ))}
    </ul>
  );
}`,
        notes: [
          'The remove button is correct. It passes the item\'s id, and the parent removes the right item from the array.',
          'The input has no `value`, so its text lives in the DOM element. React never reads or writes that text. It only decides whether the element is kept, and `key={index}` makes it keep the wrong ones.'
        ] },
      { label: 'PackingList.jsx: one word fixes it', lang: 'jsx',
        code: `// PackingList.jsx: each row belongs to its item
{items.map(item => (
  <li key={item.id}>
    {item.name}
    <input placeholder="Note" />
    <button onClick={() => onRemove(item.id)}>Remove</button>
  </li>
))}

// Where items are created: make the id once and keep it
const addItem = name =>
  setItems(list => [...list, { id: crypto.randomUUID(), name }]);`,
        notes: [
          'When Passport is removed, its key is missing from the new description. React removes exactly that row. The other keys match their old rows, so their inputs are not touched.',
          'The second part shows where a generated id belongs: in the code that creates the item. It runs once per item, not once per render. (`crypto.randomUUID` needs a page served over HTTPS or from localhost. A counter is fine too.)'
        ] },
      { label: 'Glossary.jsx: two elements for each item', lang: 'jsx',
        code: `// Glossary.jsx: a keyed Fragment groups dt and dd
import { Fragment } from 'react';

function Glossary({ terms }) {
  return (
    <dl>
      {terms.map(term => (
        <Fragment key={term.id}>
          <dt>{term.word}</dt>
          <dd>{term.meaning}</dd>
        </Fragment>
      ))}
    </dl>
  );
}`,
        notes: [
          'Each term returns two elements that must stay together. The Fragment groups them for React and adds nothing to the page.',
          'The key is on the Fragment, because that is what `map` returns. Putting keys on the `dt` and `dd` instead would leave the warning in place.',
          'Inside a component, `props.key` is not available. React uses the key itself and does not pass it on. If the child needs the id, pass it a second time under another name, such as `termId`.'
        ] },
      { label: 'TripPage.jsx: a reset on purpose', lang: 'jsx',
        code: `// TripPage.jsx: each trip gets its own notes form
function TripPage({ trips }) {
  const [tripId, setTripId] = useState(trips[0].id);
  const trip = trips.find(t => t.id === tripId);

  return (
    <>
      <TripPicker trips={trips} value={tripId} onChange={setTripId} />
      <TripNotes key={trip.id} trip={trip} />
    </>
  );
}

function TripNotes({ trip }) {
  const [draft, setDraft] = useState('');
  return <textarea value={draft} onChange={e => setDraft(e.target.value)} />;
}`,
        notes: [
          'Without the key, choosing another trip only changes a prop. `TripNotes` stays mounted, and the draft for the first trip appears under the second.',
          'With `key={trip.id}`, a different trip is a different component. The draft starts empty. Notice that `TripNotes` contains no reset code, so there is nothing to forget when a new field is added.'
        ] }
    ],
    demos: [
      {
        title: 'Packing list lab',
        intro: 'These rows are real inputs, matched by key in the way React does it. Choose a key, change the list, and see where the notes end up. You can type your own notes first.',
        markup: `<div class="demo-controls"><label>Key for each row <select class="vk-mode"><option value="index">index</option><option value="id">item.id</option><option value="random">Math.random()</option></select></label>
          <button type="button" class="vk-remove">Remove first</button><button type="button" class="vk-add">Add to top</button><button type="button" class="vk-reverse">Reverse</button><button type="button" class="vk-same">Render again, no change</button><button type="button" class="vk-reset">Reset</button></div>
          <div class="demo-stage"><ul class="vk-list"></ul><p class="vk-work"></p></div><p class="demo-readout vk-read" aria-live="polite"></p>`,
        css: '.vk-list{list-style:none;margin:0;padding:0}.vk-list li{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-left:4px solid var(--line);padding:4px 10px;margin:6px 0}.vk-list li.is-bad{border-left-color:#f87171}.vk-list li.is-good{border-left-color:#4ade80}.vk-list b{min-width:90px}.vk-list input{width:190px;max-width:100%}.vk-tag{font-size:.85rem;color:var(--muted)}.vk-work{margin:8px 0 0}',
        js(root, G) {
          const $ = s => root.querySelector(s), mode = $('.vk-mode'), list = $('.vk-list');
          const spare = ['Tickets', 'Camera', 'Hat', 'Book', 'Snacks'];
          let items, nodes, serial, added;
          const keyOf = (item, i) => mode.value === 'index' ? i : mode.value === 'id' ? item.id : 'r' + serial++;
          function render(first) {
            const next = new Map(), work = { made: 0, kept: 0, text: 0, gone: 0 };
            items.forEach((item, i) => {
              const key = keyOf(item, i);
              let n = nodes.get(key);
              if (n) { work.kept++; if (n.item !== item) work.text++; }
              else {
                n = { li: G.el('li'), name: G.el('b'), input: G.el('input', { type: 'text', autocomplete: 'off' }), tag: G.el('span', { class: 'vk-tag' }), from: null };
                n.li.append(n.name, n.input, n.tag); work.made++;
                if (first) { n.input.value = item.note; n.from = item.id; }
              }
              n.item = item; G.put(n.name, item.name); n.input.setAttribute('aria-label', 'Note for ' + item.name);
              const bad = n.from !== (item.note ? item.id : null);
              n.li.className = bad ? 'is-bad' : 'is-good';
              G.put(n.tag, 'key ' + (mode.value === 'random' ? 'new' : key) + (bad ? (n.from === null ? ', note lost' : ', wrong note') : ''));
              next.set(key, n);
            });
            nodes.forEach((n, k) => { if (next.get(k) !== n) { n.li.remove(); work.gone++; } });
            next.forEach(n => list.append(n.li));
            nodes = next;
            const wrong = list.querySelectorAll('.is-bad').length;
            G.put($('.vk-work'), 'Rows created: ' + work.made + '. Kept: ' + work.kept + ' (' + work.text + ' with a new label). Removed: ' + work.gone + '.');
            G.put($('.vk-read'), first ? 'Every note is beside its own item. Now change the list.' : wrong ? wrong + ' of ' + items.length + ' rows have the wrong note or have lost it.' : 'Every note is still beside its own item.');
          }
          function reset() {
            nodes = nodes || new Map(); nodes.forEach(n => n.li.remove()); nodes = new Map(); serial = 0; added = 0;
            items = [{ id: 'p1', name: 'Passport', note: 'in the drawer' }, { id: 's2', name: 'Socks', note: 'the blue ones' }, { id: 'c3', name: 'Charger', note: 'on the desk' }];
            render(true);
          }
          $('.vk-remove').addEventListener('click', () => { items = items.slice(1); render(); });
          $('.vk-add').addEventListener('click', () => { items = [{ id: 'n' + added, name: spare[added++ % spare.length], note: '' }, ...items]; render(); });
          $('.vk-reverse').addEventListener('click', () => { items = [...items].reverse(); render(); });
          $('.vk-same').addEventListener('click', () => render());
          $('.vk-reset').addEventListener('click', reset);
          mode.addEventListener('change', reset);
          reset();
        },
        read: 'Try "Render again, no change" with each key. Only the random key does any damage, although nothing about the list has changed.'
      },
      {
        title: 'Does the state survive?',
        intro: 'A counter has been clicked three times. Pick what the parent returns in its next render, then press Render and see whether the 3 is still there.',
        markup: `<div class="demo-controls"><label>The next render returns <select class="vs-case"><option value="prop">the same component with a new prop</option><option value="type">a different wrapper tag</option><option value="key">the same component with a new key</option><option value="inner">a component defined inside the parent</option></select></label><button type="button" class="vs-add">Add one</button><button type="button" class="vs-go">Render</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Checked</th><th scope="col">Before</th><th scope="col">After</th></tr></thead><tbody class="vs-rows"></tbody></table><p>Counter state: <b class="vs-count"></b></p></div><p class="demo-readout vs-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s), pick = $('.vs-case');
          const cases = {
            prop: { rows: [['Wrapper type', 'section', 'section'], ['Component type', 'Counter', 'Counter'], ['Key', 'none', 'none'], ['Prop: label', 'Asha', 'Ben']], keep: true, why: 'Same place, same type, no key: React keeps the component and passes it the new prop.' },
            type: { rows: [['Wrapper type', 'section', 'div'], ['Component type', 'Counter', 'not compared'], ['Key', 'none', 'not compared']], keep: false, why: 'The wrapper changed type, so React rebuilt everything inside it.' },
            key: { rows: [['Wrapper type', 'section', 'section'], ['Component type', 'Counter', 'Counter'], ['Key', 'asha', 'ben']], keep: false, why: 'The key changed, so to React this is a different counter.' },
            inner: { rows: [['Wrapper type', 'section', 'section'], ['Component type', 'Counter (function made in render 1)', 'Counter (function made in render 2)'], ['Key', 'none', 'none']], keep: false, why: 'The two functions have the same name but are different objects, so React sees a different type. This happens on every render.' }
          };
          let count;
          function show(done) {
            const c = cases[pick.value];
            G.put($('.vs-rows'), c.rows.map(r => G.el('tr', {}, G.el('th', { scope: 'row' }, r[0]), G.el('td', {}, r[1]), G.el('td', {}, done ? r[2] : '?'))));
            G.put($('.vs-count'), count);
            G.put($('.vs-read'), !done ? 'Guess first: will the counter keep its ' + count + '?' : (c.keep ? 'State kept. ' : 'State lost. ') + c.why);
          }
          function reset() { count = 3; show(false); }
          $('.vs-add').addEventListener('click', () => { count++; show(false); });
          $('.vs-go').addEventListener('click', () => { if (!cases[pick.value].keep) count = 0; show(true); });
          pick.addEventListener('change', reset);
          reset();
        },
        read: 'The first and third cases differ only in the key. That one difference is the whole idea of a deliberate reset.'
      }
    ],
    mistakes: [
      { wrong: 'The virtual DOM is faster than the real DOM, and that is why React uses it.', right: 'It is extra work that finds out which DOM changes are needed. The benefit is that you can describe the result and still get few DOM changes.' },
      { wrong: 'I added `key={index}` and the warning has gone, so the list is fine.', right: 'React already used the position before you added it. You have hidden the warning and kept the guess. Use an id from the data.' },
      { wrong: 'Index keys are only a performance problem.', right: 'They attach state, typed text and focus to the wrong row. Plain text rows hide the bug until somebody adds an input.' },
      { wrong: '`key={Math.random()}` is safe because it is always unique.', right: 'Unique is only half of the rule. A key must also stay the same between renders, or every row is destroyed and created again.' },
      { wrong: 'Keys must be unique in the whole application.', right: 'They must be unique among siblings. Two lists on the same page can use the same keys.' },
      { wrong: 'My child component can read its id from `props.key`.', right: 'React keeps the key for itself. Pass the id again under another name, such as `itemId`.' },
      { wrong: 'I sorted the list once and it looked right, so the key fix is done.', right: 'Type into two rows, then delete, sort and filter, and check that the text follows its item. Keep that as an automated test, and turn on the lint rule against index keys.' }
    ],
    say: [
      'The virtual DOM is a tree of plain objects that describes the page. When state changes, React calls my components, gets a new tree and compares it with the last one. That comparison is reconciliation. Then it applies only the differences to the real DOM.',
      'To stay fast it uses simple rules. A different type in the same place means a different thing, so React replaces that whole branch. With the same type, it keeps the element and its state and updates the props. In a list it matches children by key, and without a key it uses the position.',
      'That is why an index is a poor key for a list that changes. If I delete the first row, the second row takes key 0, so React keeps the first row\'s DOM and state and only changes the label. Typed text or an open menu ends up on the wrong item. A random key is worse, because nothing ever matches and every row is rebuilt.',
      'So I use an id that belongs to the data. I also change a key on purpose when I want a fresh start, such as `key={user.id}` on a profile form, so that one user\'s draft never appears under another user.'
    ],
    follow: [
      ['When is an index key acceptable?', 'When the list never changes order and items are never inserted, removed or filtered, except perhaps by adding to the end. The parts of a fixed page heading are an example. It is even safer if the rows have no state or inputs. The trade-off is that nobody will revisit the decision when the list later becomes sortable, so I use an id whenever one exists.'],
      ['Why does an input lose focus after every letter?', 'Usually because its component is being mounted again on each render. The two common causes are a key created during the render and a component defined inside another component. Moving the component to the top level of the file, or using a stable key, fixes it. Lifting the text into a parent also hides the lost text, but focus would still be lost, so it treats the symptom only.'],
      ['Does React compare the whole tree on every update?', 'No. It starts from the components whose state changed and works downwards. It can skip a branch when it receives the very same element as before, or when `memo` finds equal props. Skipping saves work but adds rules to follow, such as keeping props stable. I measure with the Profiler before I add any.'],
      ['What if the data has no id?', 'If the data comes from an API, I first ask for one, because other features will need it as well. If that is not possible, I add ids when the data arrives, once, before it goes into state. Combining fields, such as name and date, can work if the combination is unique and never edited. The risk is a silent clash later, so I prefer a real id.'],
      ['Would you ever put a key on something that is not in a list?', 'Yes, to reset it. A form for a different customer, a video player for a different film, or a wizard that should start again are good examples. The key says "this is a different thing now". It costs a full remount, so I put it on the smallest component that needs the reset, and I check that users do not expect to find their draft again.']
    ],
    quiz: [
      ['A list has keys 0, 1, 2 from the index. You add an item to the **top**. Which DOM row does React create?', 'The last one. Keys 0, 1 and 2 still exist, so those rows are kept and get new labels. Key 3 is new, so a row is created at the end.'],
      ['Rows use `key={item.id}` and you reverse a list of 5 items. How many rows are created?', 'None. Every key matches an old row, so React only moves the existing ones. Their text, focus and state stay with them.'],
      ['`{isAdmin ? <Panel role="admin" /> : <Panel role="user" />}` switches from false to true. Does the state of `Panel` survive?', 'Yes. It is the same type in the same place, so React only sees a new `role` prop. Give the two different keys if they should not share state.'],
      ['A parent renders 10 times, and its rows use `key={Math.random()}`. The list has 20 rows and never changes. How many rows are created?', '200. Nothing matches between renders, so all 20 rows are rebuilt each time.'],
      ['Two lists on one page both contain a row with key 7. Is there a conflict?', 'No. React compares keys only among siblings. The two rows have different parents.'],
      ['`map` returns `<><dt key={t.id}/><dd key={t.id}/></>` and the warning is still there. Why?', 'The key is in the wrong place. The outermost element that `map` returns needs it, and `<>` cannot have one. Use `<Fragment key={t.id}>`.'],
      ['A chat window uses `key={message.count}` so that it "refreshes". What will users complain about?', 'Lost text and a jumping scroll position. Each new message changes the key, and the whole window is mounted again. The key should be the conversation id.']
    ],
    takeaways: [
      'The virtual DOM is a tree of plain objects that describes what the page should look like.',
      'Reconciliation compares the new description with the last one and changes only the DOM nodes that differ.',
      'React keeps a component and its state when the same type appears in the same place, or with the same key, as before.',
      'A key names the item, so it must be unique among siblings and must stay the same between renders.',
      'An index key names the position, so after a delete or a sort, state and typed text can stay with the wrong row.',
      'A random key, or a component defined inside another, makes React rebuild everything on each render.',
      'Changing a key on purpose, such as `key={user.id}`, is a clean way to give a component a fresh start.'
    ],
    related: ['what-causes-rerender', 'controlled-vs-uncontrolled', 'react-context-rerenders', 'uselayouteffect-tooltip-flicker', 'react-profiler-slow-device-list'],
    staff: [
      'Lead with identity, not speed: a wrong key attaches state and typed text to the wrong item.',
      'Never define a component inside another. Its type is new on every render, so React mounts it again each time.',
      'When one item renders two siblings, use `<Fragment key={item.id}>`, because `<>` cannot take a key.',
      'A deliberate key change resets everything below it, so place it low and check that users do not expect their draft back.'
    ],
    sources: [
      ['React Docs: Rendering Lists', 'https://react.dev/learn/rendering-lists'],
      ['React Docs: Preserving and Resetting State', 'https://react.dev/learn/preserving-and-resetting-state'],
      ['React Docs: Render and Commit', 'https://react.dev/learn/render-and-commit']
    ],
    portal: {
      good: [
        'React compares two descriptions of the page. The same type in the same place or with the same key is kept, with its state. Anything else is rebuilt.',
        'Use ids that belong to the data as keys. An index moves state to the wrong row, and a random key rebuilds every row.'
      ],
      code: { lang: 'jsx', tags: ['react', 'reconciliation', 'keys'], src: "{items.map(item => <Row key={item.id} item={item} />)} // the id names the item\n<Profile key={user.id} user={user} /> // a fresh form for each user" }
    }
  });
})();
