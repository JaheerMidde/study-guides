(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';

  registerGuide('props-vs-state', {
    schema: 2,
    id: 'props-vs-state', track: 'react', order: 1, level: 'Easy',
    title: 'Props vs state, lifting state up, and keeping state where it belongs',
    concepts: ['react', 'state', 'architecture'],
    verified: '2026-12-24',
    goal: 'A shop page has a search box, a line that says "6 products" and a grid. You type "mug", the grid shrinks to one product, and the line still says 6. Nothing crashed: one fact was stored in two places. By the end of this guide you will know what props and state are, how to choose the component that owns a piece of state, when to move state up or down the tree, and why copying a prop into state goes wrong.',
    question: ['Props vs state, lifting state up, and keeping state where it belongs.'],
    ask: [
      'What is the difference between props and state in React?',
      'When should you lift state up, and when should you *not*?',
      'Why is copying a prop into `useState(props.value)` usually a bug?',
      'How do you decide the lowest correct component to own a piece of state?'
    ],
    plain: 'Some values are handed to a component and some it remembers for itself. How do you tell which is which, and who should do the remembering when two parts of the page care about the same value?',
    expects: [
      'That you can say **who owns a value**, not only recite "props are read-only".',
      'That you **compute before you store**: a total or a filtered list is not state.',
      'That you lift state to the **closest shared parent**, and stop there.',
      'That you know `useState(props.value)` reads the prop **once**, and what a user sees when that surprises someone.',
      'That you can move state **down** as well as up, and explain what the page gains from it.'
    ],
    words: [
      ['Component', 'A function that returns a piece of the page. `ProductGrid` is a function that returns a list of products.'],
      ['Render', 'React calling your component function to find out what should be on screen. One component can render many times.'],
      ['Props', 'The inputs a parent hands to a component, like arguments to a function. In `<ResultCount count={6} />`, `count` is a prop. The component may read its props but never change them.'],
      ['State', 'A value a component remembers between renders. You create it with `useState`, and changing it through its setter asks React to render again.'],
      ['Setter', 'The second thing `useState` gives you. In `const [query, setQuery] = useState("")`, calling `setQuery("mug")` stores the new value and requests a render.'],
      ['Parent and child', 'If `CatalogPage` returns `<SearchBox />`, then `CatalogPage` is the parent and `SearchBox` is the child. Components form a tree this way.'],
      ['Callback prop', 'A function passed down as a prop so that a child can report something. The child calls `onQueryChange("mug")`, and the parent decides what to do about it.'],
      ['One-way data flow', 'Values travel down the tree as props. Requests to change them travel up through callback props. There is no other direction.'],
      ['Source of truth', 'The one place where a fact is really kept. Everything else on the page reads it or works something out from it.'],
      ['Derived value', 'Something you can calculate from values you already have, such as `items.length`. It needs a plain variable, not state.'],
      ['Lifting state up', 'Moving a piece of state from a child into a parent, so that several children can share it.'],
      ['Colocation', 'Keeping state next to the code that uses it, as low in the tree as it can go. It is the opposite pull to lifting.'],
      ['Mirrored prop', 'A copy of a prop kept in state, as in `useState(props.email)`. The copy does not follow the original.'],
      ['Key', 'A label you put on an element, as in `key={customer.id}`. When the key changes, React throws the old component away, with its state, and starts a new one.']
    ],
    analogy: {
      title: 'the whiteboard and the sticky notes',
      paras: [
        'Picture a small bakery. The number of cakes left is written on a whiteboard behind the counter. Each cashier can look at the board, but only the manager writes on it. When a cashier sells a cake they call out "one sold", and the manager changes the number. The board is state, the number each cashier reads is a prop, and the shout is a callback.',
        'Now suppose a cashier copies the number onto a sticky note at nine o\'clock to save turning round. By noon the board says 2 and the note says 11, and somebody sells a cake that does not exist. Nobody was careless: the bakery simply had two records of one fact. The fix is not to update the sticky note more often. It is to throw the note away and read the board.'
      ]
    },
    figures: [
      {
        id: 'flow', viewBox: '0 0 720 300', title: 'Values go down, requests go up',
        desc: 'CatalogPage sits at the top and holds the state query with the value mug. Grey arrows lead down from it to three children. SearchBox receives value, ResultCount receives count, and ProductGrid receives items. A green arrow leads back up from SearchBox to CatalogPage, labelled onQueryChange. No arrow runs sideways between the children.',
        caption: '**One owner, three readers.** The children never talk to each other. They agree because they are all fed from the same place.',
        svg: `${B(210, 20, 300, 78, 'f-blue', ['CatalogPage', 'd-bold'], ['state: query = "mug"', M])}
          ${B(20, 200, 200, 74, 'f-grey', ['SearchBox', 'd-bold'], ['prop: value', M])}
          ${B(260, 200, 200, 74, 'f-grey', ['ResultCount', 'd-bold'], ['prop: count', M])}
          ${B(500, 200, 200, 74, 'f-grey', ['ProductGrid', 'd-bold'], ['prop: items', M])}
          ${A('M290 98 L160 196')}${A('M360 98 V196')}${A('M430 98 L590 196')}
          ${A('M70 200 C70 110 130 60 206 58', '-good')}
          ${T(16, 26, 'onQueryChange("mug")', 'd-mono d-good')}${T(16, 44, 'a request goes up', S)}
          ${T(372, 152, 'values go down', S)}`
      },
      {
        id: 'choose', viewBox: '0 0 720 390', title: 'Where should this value live?',
        desc: 'A decision path with three questions, read from top to bottom. First: can I calculate it from what I have? If yes, use a plain variable. If no, ask: does only one component use it? If yes, keep useState inside that component. If no, ask: is there a close shared parent? If yes, lift the state to that parent. If no, because the users are far apart, consider composition, the URL or context.',
        caption: 'Ask the questions **in this order**. The first "yes" is the answer, and most values never get past the first two.',
        svg: `${[['Can I calculate it from', 'props or state I already have?', 'Plain variable', 'no useState at all', 'f-green'], ['Does only one', 'component use it?', 'useState right there', 'colocated', 'f-green'], ['Do its users share', 'a nearby parent?', 'useState in that parent', 'lifted, but only this far', 'f-yellow']].map(([a, b, c, d, k], i) =>
          `${B(30, 16 + i * 106, 290, 64, 'f-blue', a, b)}${A(`M320 ${48 + i * 106} H424`, '-good')}${T(360, 40 + i * 106, 'yes', 'd-good d-small')}${B(430, 16 + i * 106, 260, 64, k, [c, 'd-bold'], [d, S])}${i < 2 ? A(`M175 ${80 + i * 106} V${118 + i * 106}`) + T(186, 104 + i * 106, 'no', S) : ''}`).join('')}
          ${A('M175 292 V328')}${T(186, 314, 'no', S)}${B(30, 332, 660, 46, 'f-orange', 'Users are far apart: try composition, then the URL, then context')}`
      },
      {
        id: 'drift', viewBox: '0 0 720 270', title: 'A stored copy drifts, a calculated value cannot',
        desc: 'Two rows compare three moments. In the top row the count is stored in its own state. At first there are 6 items and the stored count is 6. After typing mug there is 1 item but the stored count is still 6, shown in red. In the bottom row the count is calculated from the list. It reads 6 for 6 items and 1 for 1 item, shown in green.',
        caption: 'Two stored facts need somebody to keep them in step. **One stored fact and one calculation need nobody.**',
        svg: `${T(230, 24, 'page opens', 'd-dim d-mid')}${T(520, 24, 'user types "mug"', 'd-dim d-mid')}
          ${T(16, 82, 'count', 'd-bold')}${T(16, 100, 'is stored', 'd-bold')}
          ${B(130, 46, 200, 74, 'f-grey', ['items: 6 products', M], ['count: 6', M])}${B(420, 46, 200, 74, 'f-red', ['items: 1 product', M], ['count: 6', 'd-mono d-bad'])}
          ${A('M330 83 H414', '-bad')}${T(634, 80, 'they', 'd-bad d-small')}${T(634, 96, 'disagree', 'd-bad d-small')}
          ${L('M16 142 H704')}
          ${T(16, 200, 'count is', 'd-bold')}${T(16, 218, 'calculated', 'd-bold')}
          ${B(130, 166, 200, 74, 'f-grey', ['items: 6 products', M], ['items.length = 6', M])}${B(420, 166, 200, 74, 'f-green', ['items: 1 product', M], ['items.length = 1', 'd-mono d-good'])}
          ${A('M330 203 H414', '-good')}${T(634, 208, 'always right', 'd-good d-small')}`
      },
      {
        id: 'mirror', viewBox: '0 0 720 320', title: 'useState reads its argument once',
        desc: 'Two columns show an email form while the selected customer changes from Asha to Ben. On the left, without a key, the first render copies the email asha@ into state. On the second render the prop is ben@, but the state is still asha@ because the argument is ignored. On the right, with a key, the change from key 1 to key 2 discards the first form and starts a new one, whose first render copies ben@.',
        caption: 'On the left the form is the **same component with an old memory**. On the right the key makes it a new component, so its first render is the one that counts.',
        svg: `${T(180, 24, 'EmailForm email={…}', 'd-mono d-mid')}${T(540, 24, 'EmailForm key={id} email={…}', 'd-mono d-mid')}${L('M360 10 V310')}
          ${B(40, 44, 280, 84, 'f-grey', ['Render 1, prop: asha@', M], ['useState copies it', S], ['state: asha@', M])}
          ${A('M180 128 V182', '-bad')}${T(192, 160, 'customer changes', S)}
          ${B(40, 188, 280, 84, 'f-red', ['Render 2, prop: ben@', M], ['argument ignored', 'd-bad d-small'], ['state: asha@', 'd-mono d-bad'])}
          ${T(180, 298, 'Ben\'s form shows Asha\'s email', 'd-bad d-mid d-small')}
          ${B(400, 44, 280, 84, 'f-grey', ['key 1, prop: asha@', M], ['first render copies it', S], ['state: asha@', M])}
          ${A('M540 128 V182', '-good')}${T(552, 152, 'key changes: old form', S)}${T(552, 168, 'and its state are removed', S)}
          ${B(400, 188, 280, 84, 'f-green', ['key 2, prop: ben@', M], ['first render again', 'd-good d-small'], ['state: ben@', 'd-mono d-good'])}
          ${T(540, 298, 'Ben\'s form shows Ben\'s email', 'd-good d-mid d-small')}`
      },
      {
        id: 'blast', viewBox: '0 0 720 330', title: 'What one keystroke renders again',
        desc: 'The same component tree is drawn twice. On the left the newsletter email is stored in App, so one keystroke renders App, Header, Dashboard, its 2,000 rows and NewsletterForm again, all marked orange. On the right the state sits inside NewsletterForm, so only that one box is orange and the rest are grey.',
        caption: 'Setting state renders **the owner and everything below it**. Move the owner down and the work shrinks with it.',
        svg: `${[0, 370].map((x, i) => { const c = i ? 'f-grey' : 'f-orange'; return `${T(x + 170, 24, i ? 'state lives in NewsletterForm' : 'state lives in App', 'd-bold d-mid')}
          ${B(x + 100, 42, 140, 50, c, i ? 'App' : 'App', ...(i ? [] : [['email state', S]]))}
          ${L(`M${x + 170} 92 V116 M${x + 55} 140 V116 H${x + 285} V140 M${x + 170} 116 V140`)}
          ${B(x + 5, 140, 100, 50, c, 'Header')}${B(x + 118, 140, 104, 50, c, 'Dashboard')}${B(x + 234, 140, 106, 50, 'f-orange', 'Newsletter', 'Form')}
          ${L(`M${x + 170} 190 V222`)}${B(x + 100, 222, 140, 46, c, '2,000 rows')}
          ${T(x + 170, 304, i ? '1 component renders per keystroke' : 'over 2,000 render per keystroke', `d-mid ${i ? 'd-good' : 'd-bad'}`)}`; }).join('')}${L('M355 10 V320')}`
      }
    ],
    steppers: [{
      id: 'keystroke', viewBox: '0 0 720 320', title: 'Follow one keystroke through lifted state',
      desc: 'Six frames follow one keystroke. The state query starts empty in CatalogPage, above SearchBox, ResultCount and ProductGrid. The user types m, SearchBox calls its callback, CatalogPage stores the letter, renders again, calculates a new list of 4 products, and passes the results down so that all three children agree.',
      svg: `${B(20, 210, 200, 86, 'f-grey', ['SearchBox', 'd-bold'], '')}${B(260, 210, 200, 86, 'f-grey', ['ResultCount', 'd-bold'], '')}${B(500, 210, 200, 86, 'f-grey', ['ProductGrid', 'd-bold'], '')}
        <g data-steps="1-3">${B(210, 20, 300, 86, 'f-blue', ['CatalogPage', 'd-bold'], ['query = ""', M])}${T(360, 270, '6 products', 'd-mono d-mid')}${T(600, 270, 'shows 6', 'd-mono d-mid')}</g>
        <g data-steps="4-6">${B(210, 20, 300, 86, 'f-green', ['CatalogPage', 'd-bold'], ['query = "m"', M])}</g>
        <g data-steps="4-5">${T(360, 270, '6 products', 'd-mono d-mid')}${T(600, 270, 'shows 6', 'd-mono d-mid')}</g>
        <g class="step-frame" data-caption="Step 1: the page is open. CatalogPage owns an empty query, so all 6 products match and every child shows that.">${T(120, 270, 'value: ""', 'd-mono d-mid')}${A('M290 106 L150 206')}${A('M360 106 V206')}${A('M430 106 L570 206')}</g>
        <g class="step-frame" data-caption="Step 2: the user presses m. SearchBox has no memory of its own for the text, so it cannot simply keep the letter.">${T(120, 270, 'user presses m', 'd-mono d-mid')}<rect class="f-none" x="14" y="204" width="212" height="98" rx="10"/></g>
        <g class="step-frame" data-caption="Step 3: SearchBox calls the function it was given, onQueryChange, with the text m. It asks for a change. It does not make one.">${T(120, 270, 'calls the callback', 'd-mono d-mid')}${A('M120 210 C120 130 150 80 206 66', '-good')}${T(20, 40, 'onQueryChange("m")', 'd-mono d-good')}</g>
        <g class="step-frame" data-caption="Step 4: CatalogPage runs setQuery with the letter m. React stores it and plans a new render of CatalogPage and the components below it.">${T(120, 270, 'waiting', 'd-mono d-mid')}${T(526, 58, 'setQuery("m")', 'd-mono d-good')}${T(526, 78, 'render requested', S)}</g>
        <g class="step-frame" data-caption="Step 5: CatalogPage runs again from the top. It filters the products with the new query and gets 4. This list is a plain variable, made fresh in this render.">${T(120, 270, 'waiting', 'd-mono d-mid')}${B(526, 26, 180, 74, 'f-yellow', ['visible =', M], ['4 products', M])}${T(616, 122, 'calculated, not stored', 'd-dim d-small d-mid')}</g>
        <g class="step-frame" data-caption="Step 6: the results travel down as props. The box shows m, the line says 4 and the grid shows 4. They agree because they came from one render of one owner.">${T(120, 270, 'value: "m"', 'd-mono d-mid d-good')}${T(360, 270, '4 products', 'd-mono d-mid d-good')}${T(600, 270, 'shows 4', 'd-mono d-mid d-good')}${A('M290 106 L150 206', '-good')}${A('M360 106 V206', '-good')}${A('M430 106 L570 206', '-good')}</g>`
    }],
    bigPicture: [
      'React has the same two ideas as the bakery. A component keeps a fact in **state**, and hands it to the components below it as **props**. When a component further down wants the fact to change, it calls a function that it was given. The owner makes the change, and the new value flows down again.',
      { figure: 'flow' },
      'So the interesting question is rarely "is this props or state?". The same value is often both: `query` is state in `CatalogPage` and a prop in `SearchBox`. The useful question is "which component should own it?", and it has a short, repeatable answer.',
      { figure: 'choose' }
    ],
    stepsIntro: ['The steps below follow one page, `shop.example/catalog`. It sells six kitchen products and has a search box, a count and a grid. We start with the two definitions, then place each value on the page.'],
    steps: [
      {
        title: 'props are inputs, state is memory',
        body: [
          'A component is a function, and props are its arguments. When `CatalogPage` returns `<ResultCount count={6} />`, React calls `ResultCount` with an object that contains `count: 6`. The component can read that object and use it to decide what to return. It should never write to it, for the same reason that a function should not change the caller\'s variables: the owner would not know.',
          'Ordinary variables inside a function disappear when the function returns. That is a problem for anything the user has done, such as typing three letters, because the next render starts from nothing. State is React\'s answer. `useState` asks React to keep a value beside the component and hand it back on every later render.',
          'The two also differ in who can change them. State changes when the component that owns it calls the setter. A prop changes only when the parent renders again and passes something different. From the child\'s point of view, a prop is simply news from above.',
          { table: { title: 'The three kinds of value on a page', head: ['Kind', 'Who owns it', 'How it changes', 'Example on the catalogue page'], rows: [['Prop', 'The parent', 'The parent passes a new value', '`count` inside `ResultCount`'], ['State', 'This component', 'This component calls the setter', '`query` inside `CatalogPage`'], ['Derived value', 'Nobody: it is calculated', 'It is worked out again on each render', 'The list of matching products']], note: 'The third row is the one people forget in interviews, and it is the one that removes the most code.' } }
        ]
      },
      {
        title: 'calculate before you store',
        body: [
          'Before you write `useState`, ask whether you could work the value out from something you already have. The catalogue page has the full product list and the query. The matching products follow from those two, and the count follows from the matching products. Only `query` is new information, because only the user knows it.',
          'Suppose you store the count anyway. Now two facts must change together on every keystroke, in every place that touches either one. Somebody will add a "clear search" button next month, reset the query and forget the count. That is the bug from the top of this page: one product on screen under a line that says 6.',
          { figure: 'drift' },
          'A common half-fix is an effect that watches the query and updates the count. It usually ends up right, but React first renders the page with the old count and then renders it again with the new one. You have written more code to get a slower page. A plain variable is correct in the first render.',
          { callout: { kind: 'warn', title: 'The one rule', paras: ['If you can calculate it during the render, do not put it in state. Calculating is almost always cheap: filtering a few hundred products takes far less time than drawing them.'] } }
        ]
      },
      {
        title: 'keep new state beside the code that uses it',
        body: [
          'When a value really is new information, start it as low as you can. Each product card on the page can show a small "quick look" panel. Whether that panel is open matters to one card and to nobody else, so `isOpen` belongs inside the card.',
          'Low state is easier to read, because the variable, the button that changes it and the panel that uses it sit within a few lines. It is easy to delete, because removing the card removes everything. It is also fast. Setting state renders the owner and the components below it, so a low owner means a small amount of work.',
          { figure: 'blast' },
          'The picture shows a real trap. A newsletter box in the page footer keeps its text in `App`, perhaps because that was the file open at the time. Each letter now renders a dashboard with 2,000 rows. The user feels the typing lag, and the team reaches for `React.memo`. Moving two lines into `NewsletterForm` removes the problem instead of hiding it.',
          { callout: { kind: 'version', paras: ['The React Compiler can skip many of these repeated renders for you by remembering results automatically. Whether it is switched on depends on your project (verify in your build setup). Good placement still helps without it, and it keeps the code readable either way.'] } }
        ]
      },
      {
        title: 'lift state when two components must agree',
        body: [
          'The query is different. The search box shows it, the count depends on it and the grid depends on it. If `SearchBox` kept the text privately, its siblings would have no way to see it, because data does not travel sideways in React.',
          'So you lift it. Delete the state from `SearchBox`, create it in the closest component that contains everyone who needs it, and pass two props back down: the current value and a function to change it. Here the closest shared parent is `CatalogPage`.',
          '"Closest" is the word that matters. `App` also contains all three components, and so would a global store. Both would work, and both would make unrelated parts of the site render or read code that has nothing to do with them. Climb until every user of the value is below you, then stop.',
          { stepper: 'keystroke' }
        ]
      },
      {
        title: 'the child asks and the owner decides',
        body: [
          'After lifting, `SearchBox` is a **controlled** component: what it displays is decided entirely by a prop. That can feel like a loss, but it gives the owner a useful power. `CatalogPage` can trim the text, limit it to 50 characters or clear it when the user changes category, and the box will simply follow.',
          'Name callback props after what happened, not after what the parent will do. `onQueryChange` describes an event that a search box can honestly report. A name such as `setFilteredProducts` tells the child about the parent\'s insides, so the box can no longer be used on another page.',
          'What if a child changes a prop directly, for example by calling `items.sort()` on an array it was given? No error appears. The parent\'s own array has been reordered behind its back, React was never told, and some other component shows a strange order at its next render. Copy first, with `[...items].sort()` or `items.toSorted()`.'
        ]
      },
      {
        title: 'do not mirror a prop in state',
        body: [
          'Here is the trap from the third part of the question. The support team has a page that lists customers. Selecting one opens a form with that customer\'s email. The form is written as `const [draft, setDraft] = useState(email)`, and it looks reasonable.',
          'The argument to `useState` is an **initial** value. React uses it on the first render of that form and ignores it from then on. When the support agent selects Ben after Asha, the parent passes a new `email`, the form renders again, and `draft` is still Asha\'s address. If the agent presses Save, Ben\'s record now has Asha\'s email in it.',
          { figure: 'mirror' },
          'There are two good fixes, and the choice depends on whether the form needs a private draft. If it does not, remove the state and show the prop directly. If it does, give the form a key: `<EmailForm key={customer.id} email={customer.email} />`. A different customer is then a different form, and React starts it with fresh memory.',
          'Sometimes you do want the prop as a starting point only. Say so in the name. React\'s own documentation suggests beginning such a prop with `initial` or `default`, so `initialEmail` tells the next reader that later changes are ignored on purpose.'
        ]
      },
      {
        title: 'when the users are far apart, compose before you broadcast',
        body: [
          'Lifting has a cost. If the owner is five levels above the reader, four components in between must accept a prop they do not use and pass it on. This is called prop drilling. Two levels of it is ordinary and easy to follow. At five it becomes tiresome, and every rename touches five files.',
          'Try composition first. Let the component that has the data create the element that needs it, and pass that element through as `children` or as a named prop. A layout that receives `header={<UserMenu user={user} />}` never learns what a user is. It only knows that it has a header.',
          'Some state has a better home outside the tree altogether. Search text, filters, sort order and page number describe **what the user is looking at**, so they often belong in the URL. The page then survives a refresh, the Back button works, and a colleague can open the same view from a link. Context fits values that many distant components read and that change rarely, such as the theme or the signed-in user.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order to follow when you are unsure' },
      { ordered: ['Can I calculate it? Use a variable.', 'Does one component use it? Keep it there.', 'Do several nearby components use it? Lift it to their closest shared parent.', 'Is it a description of the view, such as a filter? Consider the URL.', 'Are the readers far apart? Compose with `children`, and use context when that stops helping.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: place state for speed as well as for clarity, reset with a key instead of an effect, make impossible combinations impossible, and move up the ladder one rung at a time.',
    staffPoints: [
      { title: 'Placement is the cheapest performance fix you have', body: [
        'When a page feels slow while typing, the first question is not "what should we memoise?". It is "who owns the text?". Open the React DevTools Profiler, record a few keystrokes and look at which components rendered. If the header and footer appear for a letter typed in one box, the state is too high.',
        'Moving state down has no ongoing cost. Memoisation does: someone has to keep every prop stable, and one new inline object quietly turns it off again.',
        { callout: { kind: 'staff', paras: ['Sometimes the state has to stay high because a wrapper really needs it. Pass the expensive part in as `children`. The parent above created that element, so when only the wrapper\'s state changes, React sees the same element as before and skips it.'] } }
      ] },
      { title: 'Reset with a key, not with an effect', body: [
        'Teams that meet the mirrored-prop bug often patch it with an effect that copies the prop into state whenever it changes. The agent then sees Asha\'s email for a moment under Ben\'s name before the second render corrects it. Every new field in the form needs its own line in the effect, and the forgotten one becomes the next bug.',
        'A key resets everything inside the form at once, including the state of nested components. The trade-off is that React also rebuilds the DOM for that form, so keyboard focus and scroll position inside it are lost. When a person has switched to another record that is normally what you want. It would be wrong on a key that changes while they type.'
      ] },
      { title: 'Shape state so that nonsense cannot be stored', body: [
        'Owning state in the right place does not help if its shape allows contradictions. Three booleans called `isLoading`, `isError` and `isSuccess` have eight combinations, and only four mean anything. Sooner or later the page shows a spinner and an error together.',
        'Store one value instead: `status` is `"idle"`, `"loading"`, `"error"` or `"success"`. The same thinking applies to selections. Keep `selectedId` rather than a copy of the selected product, so that a price update in the list reaches the detail panel without extra work.',
        { callout: { kind: 'staff', paras: ['This is the same rule as "calculate before you store", applied to shape. Each redundant field is a promise that somebody will keep two things in step for ever.'] } }
      ] },
      { title: 'Climb one rung at a time', body: [
        'State that begins in a global store is hard to bring back down, because any file may depend on it. State that begins in one component is easy to lift, because the change is small and mechanical. So start low and move up when a second reader actually appears, not when you imagine one.',
        'In a review, ask the author who reads each new piece of state. If the answer is "only this component", it should not be in the store. If the answer is "the URL should", it saves a feature request later.'
      ] }
    ],
    walks: [
      { label: 'CatalogPage.jsx: one owner and two calculated values', lang: 'jsx',
        code: `// CatalogPage.jsx: owns the query, works out everything else
import { useState } from 'react';

export function CatalogPage({ products }) {
  const [query, setQuery] = useState('');

  const wanted = query.trim().toLowerCase();
  const visible = products.filter(p => p.name.toLowerCase().includes(wanted));

  return (
    <section>
      <SearchBox value={query} onQueryChange={setQuery} />
      <ResultCount count={visible.length} />
      <ProductGrid items={visible} />
    </section>
  );
}`,
        notes: [
          'There is one `useState` call for the whole page. `products` arrives as a prop because something above this component loaded it.',
          '`visible` is a plain variable. It is built again in every render, so it always matches the current query and the current products. If the product list changes because of a price update, this code needs no edit.',
          'The last lines show both directions. `value`, `count` and `items` go down. `onQueryChange` goes down too, but it is a function, and calling it is how a message comes back up.'
        ] },
      { label: 'SearchBox.jsx: a component with nothing to remember', lang: 'jsx',
        code: `// SearchBox.jsx: shows a value and reports changes
export function SearchBox({ value, onQueryChange }) {
  return (
    <label>
      Search products
      <input
        value={value}
        onChange={event => onQueryChange(event.target.value)}
      />
    </label>
  );
}`,
        notes: [
          'The input shows whatever `value` says. When the user types, the browser fires a change event, and the component passes the new text upwards without storing it.',
          'Because it has no state, this box works anywhere a parent can supply a value and a function. It is also simple to test: render it with some text, type a letter and check that the function was called.'
        ] },
      { label: 'CustomerPanel.jsx: the mirrored prop, broken and then fixed', lang: 'jsx',
        code: `// CustomerPanel.jsx: editing one customer's email
function EmailForm({ initialEmail, onSave }) {
  const [draft, setDraft] = useState(initialEmail); // read on the first render only
  return (
    <form onSubmit={event => { event.preventDefault(); onSave(draft); }}>
      <label>Email <input value={draft} onChange={e => setDraft(e.target.value)} /></label>
      <button>Save</button>
    </form>
  );
}

// Broken: the same form is reused for the next customer, old draft included.
<EmailForm initialEmail={customer.email} onSave={save} />

// Fixed: another customer means another form.
<EmailForm key={customer.id} initialEmail={customer.email} onSave={save} />`,
        notes: [
          'The form itself is fine. A draft is real state: it holds text that the agent has typed and not yet saved, which nobody else knows. The name `initialEmail` admits that later values are ignored.',
          'The bug is in how the form is used. Without a key, React sees an `EmailForm` in the same position as before and keeps its memory. With `key={customer.id}`, a new id tells React to drop the old form and create another.',
          'Notice what the key does not do. If Asha\'s own email changes on the server while her form is open, the id is the same, so her draft stays. That protects what the agent is typing. If you also want to warn them, compare the two values and show a message.'
        ] },
      { label: 'App.jsx: moving state down so that typing stays fast', lang: 'jsx',
        code: `// App.jsx: before, each letter renders the whole dashboard
function App() {
  const [email, setEmail] = useState('');
  return (
    <>
      <Dashboard rows={rows} />
      <input value={email} onChange={e => setEmail(e.target.value)} />
    </>
  );
}

// After: the text lives with the only component that uses it
function App() {
  return (
    <>
      <Dashboard rows={rows} />
      <NewsletterForm />
    </>
  );
}`,
        notes: [
          'In the first version, `setEmail` belongs to `App`. Each letter renders `App`, and then `Dashboard` because it is below `App`, even though its rows have not changed.',
          'In the second version, the `useState` line and the input have moved into `NewsletterForm`. Typing renders that small form and nothing else. No memoisation is needed, and `App` is shorter.'
        ] }
    ],
    demos: [
      {
        title: 'State placement lab',
        intro: 'Choose which component owns the search text, then type in the box. Watch two things: whether the shop agrees with itself, and how many components render for each letter.',
        markup: `<div class="demo-controls"><label>Where the query state lives
          <select class="pv-place"><option value="box">Inside SearchBox</option><option value="page" selected>In CatalogPage</option><option value="app">In App</option></select></label>
          <label>Search products <input class="pv-query" type="text" autocomplete="off"></label><button type="button" class="pv-reset">Reset counters</button></div>
          <div class="demo-stage"><div class="pv-cols"><div class="pv-tree"></div><div class="pv-shop"></div></div></div><p class="demo-readout pv-read" aria-live="polite"></p>`,
        css: '.pv-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px}.pv-tree ul{list-style:none;margin:0;padding-left:16px}.pv-tree>ul{padding-left:0}.pv-node{display:inline-block;border:1px solid var(--line);border-radius:6px;padding:1px 8px;margin:3px 0;font-size:.88rem}.pv-node.is-hit{border-color:#fb923c;border-width:2px}.pv-own{color:var(--accent);font-weight:700}.pv-shop p{margin:0 0 6px}.pv-shop ul{margin:0;padding-left:18px}',
        js(root, G) {
          const products = ['Mug', 'Milk jug', 'Teapot', 'Mixing bowl', 'Plate', 'Tumbler'];
          const tree = { name: 'App', kids: [{ name: 'Header' }, { name: 'CatalogPage', kids: [{ name: 'SearchBox' }, { name: 'ResultCount' }, { name: 'ProductGrid' }] }, { name: 'Footer' }] };
          const renders = { box: ['SearchBox'], page: ['CatalogPage', 'SearchBox', 'ResultCount', 'ProductGrid'], app: ['App', 'Header', 'CatalogPage', 'SearchBox', 'ResultCount', 'ProductGrid', 'Footer'] };
          const owner = { box: 'SearchBox', page: 'CatalogPage', app: 'App' };
          const place = root.querySelector('.pv-place'), query = root.querySelector('.pv-query');
          let counts = {}, hit = [];
          const branch = n => G.el('li', {}, G.el('span', { class: 'pv-node' + (hit.includes(n.name) ? ' is-hit' : '') }, n.name + ': ' + (counts[n.name] || 0) + (hit.includes(n.name) ? ' (just rendered)' : ''), n.name === owner[place.value] ? G.el('span', { class: 'pv-own' }, ' owns query') : null), n.kids ? G.el('ul', {}, n.kids.map(branch)) : null);
          function draw() {
            const shared = place.value !== 'box', text = query.value.trim().toLowerCase();
            const seen = shared ? products.filter(p => p.toLowerCase().includes(text)) : products;
            G.put(root.querySelector('.pv-tree'), G.el('p', {}, 'Extra renders since reset'), G.el('ul', {}, branch(tree)));
            G.put(root.querySelector('.pv-shop'), G.el('p', {}, 'Search box: "' + query.value + '"'), G.el('p', {}, 'Showing ' + seen.length + (seen.length === 1 ? ' product' : ' products')), G.el('ul', {}, seen.map(p => G.el('li', {}, p))));
            const cost = renders[place.value].length;
            G.put(root.querySelector('.pv-read'), !shared ? (text ? 'Out of step: the box says "' + query.value + '", but the grid cannot see it and still shows 6.' : 'Only SearchBox can see this text. Type "mu" and watch the grid.')
              : cost + ' of 7 components render per letter, and the page agrees with itself.' + (cost === 7 ? ' Header and Footer did not need to.' : ''));
          }
          function reset() { counts = {}; hit = []; draw(); }
          query.addEventListener('input', () => { hit = renders[place.value]; hit.forEach(n => { counts[n] = (counts[n] || 0) + 1; }); draw(); });
          place.addEventListener('change', reset);
          root.querySelector('.pv-reset').addEventListener('click', reset);
          draw();
        },
        read: 'The counts are a model of React without memoisation or the React Compiler. Notice that the first option is the cheapest and still wrong: being correct comes before being fast.'
      },
      {
        title: 'The email form that remembers the wrong customer',
        intro: 'Pick how the form gets its starting text, switch from Asha to Ben, and read what Save would do.',
        markup: `<div class="demo-controls"><label>How the form is written
          <select class="pm-mode"><option value="mirror">useState(email), no key</option><option value="effect">useState(email) and an effect</option><option value="key">key={customer.id}</option></select></label>
          <button type="button" class="pm-a" aria-pressed="true">Asha</button><button type="button" class="pm-b" aria-pressed="false">Ben</button></div>
          <div class="demo-stage"><p class="pm-title"></p><label>Email draft <input class="pm-draft" type="text" autocomplete="off"></label><ol class="pm-log"></ol></div><p class="demo-readout pm-read" aria-live="polite"></p>`,
        js(root, G) {
          const people = { a: { name: 'Asha', email: 'asha@shop.example' }, b: { name: 'Ben', email: 'ben@shop.example' } };
          const mode = root.querySelector('.pm-mode'), input = root.querySelector('.pm-draft');
          let who = 'a', draft = people.a.email, log = [];
          function draw() {
            const p = people[who], other = people[who === 'a' ? 'b' : 'a'];
            G.put(root.querySelector('.pm-title'), 'Editing customer: ' + p.name + ' (prop email = ' + p.email + ')');
            if (input.value !== draft) input.value = draft;
            root.querySelector('.pm-a').setAttribute('aria-pressed', who === 'a');
            root.querySelector('.pm-b').setAttribute('aria-pressed', who === 'b');
            G.put(root.querySelector('.pm-log'), log.map(l => G.el('li', {}, l)));
            G.put(root.querySelector('.pm-read'), 'Save would write "' + draft + '" to ' + p.name + '. ' + (draft === other.email ? 'That is the wrong customer\'s address.' : 'That matches the customer on screen.'));
          }
          function start() { who = 'a'; draft = people.a.email; log = ['First render: useState copies asha@shop.example into draft.']; draw(); }
          function pick(next) {
            if (next === who) return;
            const old = draft, p = people[next];
            who = next;
            if (mode.value === 'mirror') log = ['The form renders again with email = ' + p.email + '.', 'useState ignores its argument, so draft is still ' + old + '.'];
            if (mode.value === 'effect') { draft = p.email; log = ['The form renders with ' + p.name + '\'s name and the old draft, ' + old + '.', 'The effect runs and calls setDraft.', 'The form renders a second time with ' + p.email + '.']; }
            if (mode.value === 'key') { draft = p.email; log = ['The key changed, so React removes the old form and its draft.', 'A new form renders once. useState copies ' + p.email + '.']; }
            draw();
          }
          input.addEventListener('input', () => { draft = input.value; draw(); });
          mode.addEventListener('change', start);
          root.querySelector('.pm-a').addEventListener('click', () => pick('a'));
          root.querySelector('.pm-b').addEventListener('click', () => pick('b'));
          start();
        },
        read: 'The effect version ends with the right text, but look at its first line: for one render the form pairs Ben with Asha\'s address.'
      }
    ],
    mistakes: [
      { wrong: 'Put everything in the global store from the start, then nobody has to move state later.', right: 'Global state is the hard kind to move, because any file may use it. Start in one component and lift when a second reader appears.' },
      { wrong: '`useState(props.email)` keeps the field in sync with the parent.', right: 'It copies the email once, on the first render. Show the prop directly, or add `key={customer.id}` if the form needs its own draft.' },
      { wrong: 'The filtered list is shown on screen and it changes, so it must be state.', right: 'It changes because the query changes. Store the query and calculate the list from it in the same render.' },
      { wrong: 'I sorted `props.items` in the child and it worked, so changing props is fine.', right: 'You reordered the parent\'s own array without telling React. Another component will show the odd order later. Sort a copy.' },
      { wrong: 'We are passing `user` through two components, so it is time for context.', right: 'Two levels is normal and easy to trace. Try passing an element as `children` next, and use context when many distant components read the value.' },
      { wrong: 'Typing is slow, so wrap the dashboard in `React.memo`.', right: 'Check who owns the text first. If it is `App`, move it into the small form. The dashboard is then left alone without any memoisation.' },
      { wrong: 'The count is right after I added an effect, so the bug is closed.', right: 'Check the first render as well as the last one, by recording a keystroke in the Profiler. Then add a test that types, clears the search, and expects the count and the grid to agree each time.' }
    ],
    say: [
      'Props are inputs a parent passes to a component, and the component treats them as read-only. State is memory the component owns, and changing it through the setter causes a render. The same value can be both: a search query is state in the page component and a prop in the search box.',
      'To place a value I ask three questions in order. Can I calculate it from what I already have? Then it is a variable, like a filtered list or a total. Does only one component use it? Then the state stays there. Do several components need to agree? Then I lift it to their closest shared parent, pass the value down and pass a callback for changes. I stop at the closest parent, because setting state renders everything below the owner.',
      'The bug I look for is a prop copied into state. The initial value is read once, so an edit form can show the previous customer\'s email. If the form needs its own draft I give it a key with the customer id, so a new customer gets a new form. I would rather do that than sync with an effect, which shows the old value for one render first.'
    ],
    follow: [
      ['Is it ever right to initialise state from a prop?', 'Yes, when you want a starting value and nothing more. An edit form is the usual example, because the draft should not change under the person typing. Name the prop `initialEmail` so that the intent is visible, and add a key so that a different record starts again. The trade-off is that a later server update to the same record will not appear in the open form, so decide whether to show a notice.'],
      ['Doesn\'t lifting state make the page slower?', 'It can, because the new owner is higher and everything below it renders. For a list of 50 products nobody will notice. For thousands of rows, first check that you stopped at the closest shared parent, then pass expensive parts as `children` or memoise them. Being correct is worth more than a few saved renders, so lift first and measure after.'],
      ['When would you keep state in the URL instead?', 'When it describes the view and somebody might want to return to it: search text, filters, tabs, sorting and page numbers. You get refresh, Back and shareable links without extra work. In exchange, every value becomes text that you must parse and check, and changing it too often fills the history, so replace the entry while the user types.'],
      ['How do you fix prop drilling without context?', 'Let the component that has the data build the element that needs it, then pass that element through as `children` or a named slot. The layouts in between stop knowing about the data. The cost is that the top component lists more of the page\'s structure, which is usually clearer but can grow long. Context is better when many scattered components read the same value.'],
      ['Two sibling components each fetch the same user. Is that a state placement problem?', 'Often, yes: there are two copies of one fact and they can disagree. You could lift the request to their parent. With a data library such as TanStack Query, both can ask for the same key and share one cached result, so each stays independent. That adds a dependency and cache rules to learn, which is worth it when many screens load server data.']
    ],
    quiz: [
      ['A cart holds `items` with prices 10 and 25. A colleague adds `const [total, setTotal] = useState(35)`. Should you approve it?', 'No. The total follows from `items`, so calculate it with `reduce` during the render. As state it can stay at 35 after an item is removed.'],
      ['An accordion must allow only one open panel out of five. Each panel has its own `isOpen` state. What do you change?', 'Lift the state. The parent keeps one `openId`, and each panel receives `isOpen={openId === id}`. Five separate booleans cannot stop two panels from being open.'],
      ['`<EmailForm email={customer.email} />` uses `useState(email)`. The agent goes from customer 7 to customer 8. What is in the box?', 'Customer 7\'s email. The form stayed in place, so React kept its state and ignored the new argument. Adding `key={customer.id}` fixes it.'],
      ['A tooltip\'s `isHovered` value is stored in `App`, and the page stutters as the mouse moves. What is the smallest fix?', 'Move `isHovered` into the tooltip component. Nothing else reads it, so `App` should not render when it changes.'],
      ['A search box and a result count are both inside `SearchPanel`, which is inside `CatalogPage`, which is inside `App`. Where does the query go?', '`SearchPanel`, as long as nothing outside it needs the query. It is the closest component that contains both. If the grid in `CatalogPage` also filters by the query, move it up one level.'],
      ['A child receives `filters` and runs `filters.brand = "Acme"`. The page does not update. Why?', 'React was never told. The child changed the parent\'s object in place, and no setter ran. Call a callback such as `onFilterChange({ ...filters, brand: "Acme" })` so that the owner stores a new object.'],
      ['A screen has `isLoading` true and `isError` true together. Is that a rendering bug?', 'No, it is a state shape bug. Two booleans allow a combination that makes no sense. One `status` value with four allowed words cannot hold it.']
    ],
    takeaways: [
      'Props are read-only inputs from a parent, and state is memory that a component owns and changes through a setter.',
      'If a value can be calculated from props or state during the render, use a plain variable instead of `useState`.',
      'Give each piece of state one owner: the closest component that contains everyone who uses it.',
      'Values travel down as props, and requests to change them travel up through callback props.',
      'The argument to `useState` is read on the first render only, so a prop copied into state does not follow the prop.',
      'Use a key based on the record\'s id to give each record a fresh form, rather than an effect that copies values.',
      'Setting state renders the owner and the components below it, so moving state down is often the simplest speed fix.'
    ],
    prereqs: [['react-basics', 'components, JSX and your first `useState`']],
    related: ['what-causes-rerender', 'controlled-vs-uncontrolled', 'virtual-dom-reconciliation-keys', 'react-context-rerenders', 'url-driven-search-filters'],
    staff: [
      'Place state for speed as well as clarity: state that is too high makes unrelated components render, and moving it down needs no memoisation.',
      'Reset a form with `key={record.id}` instead of an effect that copies props, which renders the old value first.',
      'Shape state so that contradictions cannot be stored: one `status` value instead of three booleans, an id instead of a copy.',
      'Climb one rung at a time: local, lifted, composed with `children`, URL, then context or a store.'
    ],
    sources: [
      ['React Docs: Sharing State Between Components', 'https://react.dev/learn/sharing-state-between-components'],
      ['React Docs: Choosing the State Structure', 'https://react.dev/learn/choosing-the-state-structure'],
      ['React Docs: You Might Not Need an Effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['React Docs: useState', 'https://react.dev/reference/react/useState']
    ],
    portal: {
      good: [
        'Props flow down and are read-only; callbacks flow up. Keep state low and lift it only to the closest shared parent.',
        'Calculate what you can during the render, and use `key={id}` rather than an effect to reset a form seeded from props.'
      ],
      code: { lang: 'jsx', tags: ['react', 'state', 'architecture'], src: "const visible = products.filter(p => p.name.includes(query)); // calculated, not stored\n<EmailForm key={customer.id} initialEmail={customer.email} /> // a fresh form per customer" }
    }
  });
})();
