(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the board on the left, the components React calls and the state on the right.
  // o: tab, total, soup, field, msg (screen), lit (screen parts that changed), run (components called), mem (3 lines), note (2 lines)
  const fr = o => { const c = n => (o.lit || []).includes(n) ? 'f-yellow' : 'f-grey', r = n => (o.run || []).includes(n) ? 'f-green' : 'f-none';
    return `${T(172, 20, 'the board on Amara\'s screen', 'd-dim d-mid')}${T(532, 20, 'components React calls now', 'd-dim d-mid')}${B(12, 30, 320, 260, 'f-none')}
    ${B(24, 40, 296, 28, c('tab'), ['tab: ' + o.tab, S])}${B(24, 74, 296, 28, c('total'), [o.total, 'd-bold d-small'])}
    ${B(24, 108, 296, 30, c('soup'), ['Soup and bread: ' + o.soup, s0])}${B(24, 144, 296, 30, 'f-grey', ['Dumplings: full', s0])}${B(24, 180, 296, 30, 'f-grey', ['Marmalade: 7 of 10 free', s0])}
    ${B(24, 216, 200, 30, c('field'), ['name: ' + o.field, s0])}${B(232, 216, 88, 30, 'f-blue', ['Sign up', s0])}${B(24, 252, 296, 28, c('msg'), [o.msg, S])}
    ${B(352, 32, 112, 32, r('app'), ['App', s0])}${B(474, 32, 144, 32, r('form'), ['SignUpForm', s0])}
    ${['soup', 'dumplings', 'marmalade'].map((n, i) => B(352 + i * 120, 72, 116, 32, r(n), [n + ' card', s0])).join('')}
    ${T(532, 128, 'state in React\'s memory', 'd-dim d-mid')}${B(352, 138, 356, 82, 'f-purple', ...o.mem.map(m => [m, s0]))}
    ${B(352, 230, 356, 60, 'f-blue', [o.note[0], 'd-text'], [o.note[1], S])}`; };

  registerGuide('react-basics', {
    schema: 2,
    id: 'react-basics', track: 'web', order: 15, level: 'Easy',
    title: 'React basics: components, JSX, props, state and effects',
    concepts: ['react', 'state', 'props', 'effects'],
    verified: '2026-12-24',
    goal: 'A community garden kitchen has a sign-up board where people choose a cooking evening. Each sign-up changes several things on the screen at once. By the end of this guide you will be able to build that board with React: split it into components, hand data down as props, keep what changes in state, answer a click, draw a list with good keys, control a form field, and say when you need `useEffect` and when you do not.',
    question: ['React basics: components, JSX, props, state and effects.'],
    ask: [
      'What is the difference between **props** and **state**?',
      'What causes a React component to **render again**?',
      'Why do lists need a **`key`**, and why is the array index risky?',
      'When do you really need **`useEffect`**, and when not?'
    ],
    plain: 'My page shows data, and the data changes. How do I write the page so that the screen always matches the data, without updating every piece of text by hand?',
    expects: [
      'That you can explain that the screen is **described from the state**, and that React makes the changes in the page.',
      'That you know who **owns** a value: state belongs to a component, and props are handed to it.',
      'That you **never change** an object or an array in state, but make a new one.',
      'That you choose keys that stay with the **item**, and not with its position.',
      'That you use `useEffect` only to stay in step with something **outside React**.'
    ],
    words: [
      ['React', 'A JavaScript library for building user interfaces out of components.'],
      ['Component', 'A function that returns a description of a part of the screen. Its name starts with a capital letter.'],
      ['JSX', 'A way to write that description inside JavaScript. It looks like HTML, for example `<p>Full</p>`.'],
      ['DOM', 'The tree of objects that the browser draws on the screen.'],
      ['Props', 'The values that a parent component hands to a child. The child only reads them.'],
      ['State', 'Values that a component remembers from one render to the next, and that may change.'],
      ['Render', 'React calls your component function to ask what the screen should look like now.'],
      ['Commit', 'React changes the real DOM so that it matches the new description.'],
      ['Event handler', 'A function that runs when the user does something, such as a click.'],
      ['Hook', 'A function whose name starts with `use`, which gives a component a React feature.'],
      ['Setter', 'The second thing `useState` gives you. Calling it asks for a new value and a new render.'],
      ['Key', 'A name for one item in a list, so that React knows it again in the next render.'],
      ['Controlled field', 'A form field whose text comes from state and is changed through state.'],
      ['Effect', 'Code that React runs after it has updated the page, to keep something outside React in step.']
    ],
    prereqs: [['js-basics', 'functions, variables and conditions in JavaScript'], ['js-objects-arrays', 'objects, arrays, `map` and spread'], ['dom-events', 'what a click or a submit is in the browser']],
    analogy: {
      title: 'the chalkboard at the kitchen door',
      paras: [
        'At the door of the kitchen hangs a chalkboard: the evenings, the free places, the total at the bottom. When somebody signs up, the helper wipes one number and writes a new one, then another, then the total. If she forgets one, the board and the list of names disagree.',
        'Now imagine another rule. Nobody corrects the board. There is one notebook with the names, and after each change somebody reads the notebook and says what the board should show. A careful assistant compares this with the board and rewrites only what is different. In React, the notebook is the **state**, your components are the person who reads it aloud, and React is the assistant. You never wipe a number yourself. You **change the notebook**.'
      ]
    },
    figures: [
      {
        id: 'describe', viewBox: '0 0 720 264', title: 'Two ways to keep a screen up to date',
        desc: 'On the left, by hand: after one sign-up, four separate instructions change the total, change the free places for the soup, empty the name field and add a message. Each can be forgotten. On the right, with React: the code changes the state, React calls the components, which describe the screen, and React changes what differs in the page.',
        caption: 'By hand you write **every change**. With React you write **what the screen looks like**, once.',
        svg: `${T(172, 22, 'by hand, after one sign-up', 'd-title d-mid')}${T(540, 22, 'with React', 'd-title d-mid')}${L('M352 10 V254')}
          ${['total: write "9 places free"', 'soup: write "2 of 8 places free"', 'field: set it to empty', 'message: add "Amara is signed up"'].map((s, i) => B(12, 38 + i * 50, 320, 40, 'f-orange', [s, s0])).join('')}${T(172, 252, 'forget one, and the screen lies', 'd-bad d-mid')}
          ${B(392, 38, 296, 44, 'f-purple', ['you change the state', 'd-bold'])}${A('M540 82 V102')}${B(392, 106, 296, 44, 'f-blue', ['your components describe the screen', s0])}${A('M540 150 V170')}${B(392, 174, 296, 44, 'f-green', ['React changes what differs', s0])}${T(540, 252, 'one description, always the same', 'd-good d-mid')}`
      },
      {
        id: 'tree', viewBox: '0 0 720 306', title: 'The board as a tree of components',
        desc: 'At the top the component App, which holds the state evenings, chosenId and message. Below it four children: three EveningCard components, for soup, dumplings and marmalade, and one SignUpForm, which holds the state name. Solid arrows lead down and carry props. Dashed arrows lead up: a card calls onChoose, and the form calls onSignUp.',
        caption: 'Data goes **down** as props. A child asks for a change by **calling a function** that came down with them.',
        svg: `${B(180, 12, 360, 72, 'f-purple', ['App', 'd-bold'], ['state: evenings, chosenId, message', s0])}
          ${[['soup', 12], ['dumplings', 188], ['marmalade', 364]].map(([n, x]) => B(x, 194, 164, 62, 'f-blue', ['EveningCard', 'd-bold d-small'], [n, S])).join('')}${B(540, 194, 168, 62, 'f-green', ['SignUpForm', 'd-bold d-small'], ['state: name', s0])}
          ${[[220, 80], [308, 256], [396, 432], [500, 610]].map(([a, b]) => A(`M${a} 84 L${b} 190`)).join('')}
          ${[[104, 196], [280, 284], [456, 372], [648, 524]].map(([a, b]) => `<path class="d-arrow d-dash" d="M${a} 194 L${b} 86"/>`).join('')}
          ${T(12, 284, 'solid, down: props (evening, isChosen, onChoose, onSignUp)', S)}${T(12, 302, 'dashed, up: the child calls onChoose or onSignUp', S)}`
      },
      {
        id: 'snap', viewBox: '0 0 720 262', title: 'Adding two people with one click',
        desc: 'The soup evening starts with five names, drawn as five grey squares. Above: both setters are given a list built from the names of this render. The first result is five plus Amara, the second is five plus Bo, and the second replaces the first, so six names are left and Amara is lost. Below: both setters are given a function. The first turns five names into six, the second turns those six into seven.',
        caption: 'A value from this render is **old news** for the second call. A function receives the **latest** list.',
        svg: `${[[['setNames([...names, "Amara"])', ['A'], 'f-grey'], ['setNames([...names, "Bo"])', ['B'], 'f-red'], 8, 'result: 6 names, Amara is gone', 'd-bad'], [['setNames(n =&gt; [...n, "Amara"])', ['A'], 'f-green'], ['setNames(n =&gt; [...n, "Bo"])', ['A', 'B'], 'f-green'], 138, 'result: 7 names, both are on the list', 'd-good']].map(([a, b, y, res, k]) => `${[a, b].map(([code, add], j) => { const yy = y + j * 40; return T(12, yy + 22, code, M) + [0, 1, 2, 3, 4].map(i => B(330 + i * 34, yy + 4, 28, 28, 'f-grey')).join('') + add.map((ch, i) => B(500 + i * 34, yy + 4, 28, 28, 'f-yellow', [ch, s0])).join(''); }).join('')}${T(330, y + 106, res, k)}`).join('')}${L('M12 126 H708')}`
      },
      {
        id: 'keys', viewBox: '0 0 720 268', title: 'What stays with a card when the first one goes',
        desc: 'Three columns. Before: the soup card has the note I bring bread, the dumplings card no pork for me, the marmalade card jars. Tuesday is removed. With the position as key: the dumplings card now shows I bring bread and the marmalade card shows no pork for me. With the id as key: dumplings keeps no pork for me and marmalade keeps jars.',
        caption: 'State stays with the **key**. If the key is the position, the note stays in place while the evening moves.',
        svg: `${[['before', [['soup', 'I bring bread', 'f-blue'], ['dumplings', 'no pork for me', 'f-blue'], ['marmalade', 'jars', 'f-blue']]], ['after, key = position', [['dumplings', 'I bring bread', 'f-red'], ['marmalade', 'no pork for me', 'f-red']]], ['after, key = evening id', [['dumplings', 'no pork for me', 'f-green'], ['marmalade', 'jars', 'f-green']]]].map(([h, cards], c) => { const x = 12 + c * 238; return T(x + 110, 22, h, 'd-title d-mid') + cards.map(([n, note, k], i) => B(x, 36 + i * 62 + (c ? 62 : 0), 220, 52, k, [n, 'd-bold d-small'], [note, s0])).join(''); }).join('')}
          ${T(360, 250, 'Tuesday is over: the soup card is removed', 'd-dim d-mid')}`
      },
      {
        id: 'need', viewBox: '0 0 720 280', title: 'Do I need useEffect?',
        desc: 'Three questions from top to bottom. First: can it be calculated from props or state? Then calculate it while rendering, like the number of free places. Otherwise: does it happen because the user did something? Then put it in the event handler, like signing up. Otherwise: must something outside React stay in step while the component is on the screen? Then use an effect, like the title of the tab or a timer.',
        caption: 'The effect is the **last** answer, not the first.',
        svg: `${[['Can it be calculated from props or state?', 'calculate while rendering', 'free places', 'f-green'], ['Did the user just do something?', 'event handler', 'sign up', 'f-blue'], ['Must something outside React stay in step?', 'useEffect', 'tab title, timer', 'f-orange']].map(([q, a, e, k], i) => { const y = 14 + i * 92; return `${B(12, y, 372, 62, 'f-grey', [q, s0])}${A(`M384 ${y + 31} H456`, '-good')}${T(420, y + 22, 'yes', 'd-good d-mid')}${B(462, y, 246, 62, k, [a, 'd-bold'], [e, S])}${i < 2 ? A(`M198 ${y + 62} V${y + 88}`) + T(212, y + 80, 'no', S) : ''}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'signup', viewBox: '0 0 720 302', title: 'Amara signs up for the soup evening',
      desc: 'Seven frames. On the left the board with the title of the tab, the total, the three evenings, the name field and the message. On the right the components that React calls and the state. Amara types her name, clicks Sign up, the handler calls the setters, React calls all five components again, changes four things in the page, and then the effect changes the title of the tab from 10 to 9 places free.',
      svg: `<g class="step-frame" data-caption="Step 1: the board at the start. The soup evening has 8 places and 5 names, so 3 places are free. In total 10 places are free. Nothing is running: React waits.">${fr({ tab: '10 places free', total: '10 places free in total', soup: '3 of 8 free', field: '', msg: '', mem: ['App: soup has 5 names', 'App: message is empty', 'SignUpForm: name is empty'], note: ['React waits', 'nothing is being called'] })}</g>
        <g class="step-frame" data-caption="Step 2: Amara types her name. Each of the 5 letters calls setName, and each call leads to a new render. The name is state of the form, so only SignUpForm is called, and not the rest of the board.">${fr({ tab: '10 places free', total: '10 places free in total', soup: '3 of 8 free', field: 'Amara', msg: '', lit: ['field'], run: ['form'], mem: ['App: soup has 5 names', 'App: message is empty', 'SignUpForm: name is "Amara"'], note: ['5 letters, 5 renders', 'of SignUpForm only'] })}</g>
        <g class="step-frame" data-caption="Step 3: she clicks Sign up. The browser fires a submit event, and React runs handleSubmit. It stops the page from reloading and calls onSignUp with the name. That function is signUp, which lives in App.">${fr({ tab: '10 places free', total: '10 places free in total', soup: '3 of 8 free', field: 'Amara', msg: '', mem: ['App: soup has 5 names', 'App: message is empty', 'SignUpForm: name is "Amara"'], note: ['handleSubmit runs', 'it calls onSignUp("Amara")'] })}</g>
        <g class="step-frame" data-caption="Step 4: the handlers call three setters: for the evenings, for the message and for the name. React notes them down and waits until the handler has finished. Inside this run of the code, the old values are still there.">${fr({ tab: '10 places free', total: '10 places free in total', soup: '3 of 8 free', field: 'Amara', msg: '', mem: ['waiting: add "Amara" to soup', 'waiting: set the message', 'waiting: empty the name'], note: ['three setters called', 'the screen has not changed yet'] })}</g>
        <g class="step-frame" data-caption="Step 5: render. React applies the three changes together and calls the components again: App, the three cards and the form. They calculate 2 free places for the soup and 9 in total. The page itself is still untouched.">${fr({ tab: '10 places free', total: '10 places free in total', soup: '3 of 8 free', field: 'Amara', msg: '', run: ['app', 'form', 'soup', 'dumplings', 'marmalade'], mem: ['App: soup has 6 names', 'App: message "Amara is signed up..."', 'SignUpForm: name is empty'], note: ['one render, five components', 'they only describe the screen'] })}</g>
        <g class="step-frame" data-caption="Step 6: commit. React compares the new description with the one before and changes only what differs: the number in the total, the number for the soup, the text in the field, and the message. The dumpling and marmalade cards are not touched.">${fr({ tab: '10 places free', total: '9 places free in total', soup: '2 of 8 free', field: '', msg: 'Amara is signed up for Soup and bread.', lit: ['total', 'soup', 'field', 'msg'], mem: ['App: soup has 6 names', 'App: message "Amara is signed up..."', 'SignUpForm: name is empty'], note: ['four things change in the DOM', 'everything else stays as it was'] })}</g>
        <g class="step-frame" data-caption="Step 7: the effect. The total has changed from 10 to 9, so React runs the effect that depends on it, and the title of the tab follows. The effect with the timer does not run again, because its list of dependencies is empty.">${fr({ tab: '9 places free', total: '9 places free in total', soup: '2 of 8 free', field: '', msg: 'Amara is signed up for Soup and bread.', lit: ['tab'], mem: ['App: soup has 6 names', 'App: message "Amara is signed up..."', 'SignUpForm: name is empty'], note: ['the title effect runs', 'because free changed: 10 to 9'] })}</g>`
    }],
    bigPicture: [
      'Without React, you tell the browser each change: find this element, write that text, remove this line. One sign-up already touches several places, and each feature adds more. The mistake that follows is always of the same kind: two places on the screen **disagree**.',
      { figure: 'describe' },
      'React turns the task round. You keep the data in one place, the state, and you write functions that say what the screen looks like for that data. When the data changes, React calls your functions again and works out which parts of the page to change. In short: **the screen is a result of the state**.',
      'Follow one sign-up from the first letter to the title of the tab.',
      { stepper: 'signup' }
    ],
    stepsIntro: [
      'The board belongs to the Nettle Yard community kitchen. It shows three cooking evenings in January 2027. **Soup and bread** on Tuesday 12 January has 8 places and 5 names. **Dumplings** on Thursday 14 January has 6 places and 6 names, so it is full. **Marmalade** on Saturday 16 January has 10 places and 3 names. That makes 10 free places in total.',
      'The code was run with React 19.3.1.'
    ],
    steps: [
      {
        title: 'split the board into components',
        body: [
          'A **component** is a JavaScript function that returns a description of a piece of the screen. You use it like a tag of your own: `<EveningCard />` means "call the function `EveningCard` and put its result here".',
          'Draw boxes around the parts of the board that belong together: the whole board, three cards that look alike, and the form. Each box becomes a component. The three cards are **one** component used three times.',
          { figure: 'tree' },
          'The description is written in **JSX**. It looks like HTML, but it is JavaScript: a build tool turns each tag into a function call, and the result is a plain object. No element on the page is made at that moment.',
          { table: { title: 'Where JSX differs from HTML', head: ['In JSX', 'Meaning', 'On the board'], rows: [['`{ }`', 'put a JavaScript value here', '`<h2>{evening.dish}</h2>`'], ['`className`', 'the HTML attribute `class`', '`className="card"`'], ['`htmlFor`', 'the HTML attribute `for`', 'a label beside a field'], ['`<input />`', 'every tag must be closed', 'the name field'], ['`<> </>`', 'group elements without an extra box', 'a component returns one result']] } },
          'Between the braces you may write an **expression**, that is, anything that has a value: a name, a sum, a call of `map`. An `if` statement has no value, so it cannot stand there.',
          'Names of components must start with a capital letter. `<eveningCard />` would be read as an unknown HTML tag, and your function would never be called.'
        ]
      },
      {
        title: 'hand data down as props',
        body: [
          'A card does not know by itself which evening it shows. The parent tells it. What you write as attributes on the tag arrives in the component as one object, the **props**: `<EveningCard evening={soup} isChosen={true} />`.',
          'Props work like the arguments of a function. They may be text, numbers, objects, or functions. And the child only **reads** them. A card must not write `evening.places = 9`. The object is not its own, and React would not notice.',
          'So how does a card react to a click if it may not change anything? The parent hands down a function, here `onChoose`. The card calls it with the id of its evening, and the parent, who owns the data, makes the change.',
          { table: { title: 'Props and state', head: ['', 'Props', 'State'], rows: [['Who owns it?', 'the parent', 'the component itself'], ['Can this component change it?', 'no', 'yes, with the setter'], ['On the board', '`evening`, `isChosen`, `onChoose`', '`evenings`, `chosenId`, the typed `name`'], ['When does it change?', 'when the parent hands down something else', 'when the setter gets a new value']] } },
          'Whatever stands between an opening and a closing tag arrives as a prop called `children`.'
        ]
      },
      {
        title: 'keep what changes in state, and change it on events',
        body: [
          'An ordinary variable cannot do the job. A component function runs from the top at every render, so a `let` inside it starts again each time. And changing it tells React nothing. **State** solves both: React keeps the value between renders, and the setter asks for a new render.',
          'You create it with a hook: `const [chosenId, setChosenId] = useState(\'soup\')`. The first name is the value for **this** render. The second is the setter. `\'soup\'` is only the start value. In later renders React ignores it and hands you the value it has kept.',
          'Hooks must be called at the top of the component, and not inside an `if` or a loop. React recognises each one by the order of the calls.',
          'State usually changes because of an **event**. You give the element a function: `onClick={() => onChoose(evening.id)}`. Notice the arrow. `onClick={onChoose(evening.id)}` would call the function at once, during the render, and not on the click.',
          'Keep as little state as you can. Free places are places minus names, so calculate them. A stored copy would one day differ.'
        ]
      },
      {
        title: 'update state safely: a new value, never an edit',
        body: [
          'Calling a setter does not change the variable in your hand. `names` stays what it was until React calls the component again. Each render sees its own **snapshot** of the state.',
          'That matters when two changes build on each other. Suppose Amara signs up and brings her friend Bo, and the code calls the setter twice.',
          { figure: 'snap' },
          'Both calls on the upper half were built from the same five names, so the second one simply replaced the first. When the new value depends on the old one, give the setter a **function**. React calls it with the latest value, one after the other.',
          'The second rule: **never change an object or an array that is in state**. React compares the old and the new value with `Object.is`, which asks whether it is the very same object. If you `push` into the array and set it again, it is the same one, so React sees no change and does not redraw.',
          { table: { title: 'Change by making a copy', head: ['Task', 'Do not', 'Do'], rows: [['add a name', '`names.push(name)`', '`[...names, name]`'], ['remove a name', '`names.splice(i, 1)`', '`names.filter(n => n !== name)`'], ['change one evening', '`evening.places = 9`', '`{ ...evening, places: 9 }`'], ['change one item in a list', '`list[0] = changed`', '`list.map(...)`'], ['sort', '`names.sort()`', '`names.toSorted()`']] } },
          'The copy must reach all the way down. To add a name to the soup evening, you need a new list of evenings, a new object for the soup, and a new list of names. The other two evenings stay the same objects.'
        ]
      },
      {
        title: 'know what causes a new render',
        body: [
          'React draws the screen once at the start. After that, a component is called again for one of these reasons.',
          { table: { title: 'Why was my component called?', head: ['Reason', 'What happens', 'On the board'], rows: [['its own state got a new value', 'it renders, and so do its children', 'a letter in the name field renders `SignUpForm`'], ['its parent rendered', 'by default it renders too', 'a sign-up renders all three cards'], ['a context it reads got a new value', 'it renders', 'the board uses no context']], note: 'Changing a ref (`useRef`) or an ordinary variable causes no render.' } },
          'Look at the second row. The dumpling card got the same data as before, and it was still called. "My props did not change" does not stop a render. That is usually cheap.',
          '**Render** is not the same as changing the page. Render means that React asks your functions for a new description. Then comes the **commit**, where React compares the description with the one before and touches only what differs. On Amara\'s sign-up, five components are called and four things change in the page.',
          'Several setters in one event lead to **one** render, not to three. React collects them until your handler is done.',
          { callout: { kind: 'version', paras: ['This was tried with React 19.3.1. A tool called the React Compiler can skip children whose inputs have not changed, so in a project that uses it you may count fewer calls.'] } }
        ]
      },
      {
        title: 'show lists, choices and form fields',
        body: [
          'To draw a list, turn an array into an array of elements with `map`: one card for each evening. Each of these elements needs a **key**.',
          'The key tells React which card is which from one render to the next. The state of a card, the text typed in its fields and the focus all stay with the key. If you give the **position** as key, then removing the first evening makes the second one take over position 0, and everything that was remembered there.',
          { figure: 'keys' },
          'So take an id that belongs to the data, such as `evening.id`. It must be different among the items of the same list, and it must not change between renders. Never make one up while rendering. The position is only safe for a list that is never reordered, never filtered and never loses or gains an item in the middle.',
          'For **choices**, use ordinary JavaScript. `{free > 0 ? <p>...</p> : <p>Full</p>}` picks one of two. `{isFull && <p>Full</p>}` shows something or nothing. Be careful with numbers on the left: `{free && <p>...</p>}` prints a lonely `0` for the dumplings, because React draws the number zero.',
          'A **controlled field** gets its text from state and reports each change back: `value={name}` together with `onChange`. So you can empty the box after a sign-up with `setName(\'\')`.'
        ]
      },
      {
        title: 'use an effect only for the world outside React',
        body: [
          'Rendering only describes. It changes nothing. What is left, after the click handlers, is work that must happen **because the component is on the screen**: keeping something outside React in step with it.',
          { figure: 'need' },
          'On the board there are two such things. The title of the browser tab should show the free places. And other people sign up too, so every 30 seconds the board asks the server for the newest list.',
          'An effect is written as `useEffect(setup, dependencies)`. React runs `setup` after it has updated the page. The dependencies are the props, state and values from the component that the setup reads. `[free]` means: run again when `free` has changed. `[]` means: run only when the component appears. With no list at all, it runs after every render.',
          'If the effect starts something, such as a timer or a connection, return a **cleanup** function that stops it. React calls it before the effect runs again and when the component leaves the screen.',
          { callout: { kind: 'warn', paras: ['In development, `<StrictMode>` runs setup, then cleanup, then setup again when a component appears. This is a test of your cleanup, and it does not happen in the production build. Make the cleanup undo what the setup did.'] } },
          'The most common misuse is an effect that copies one state into another: an effect that watches `evenings` and calls `setFree`. It draws the screen with the old number first and then again with the new one. Calculate the number while rendering instead.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Where to go next' },
      'The React track has a whole guide for each topic, with harder cases.',
      { table: { title: 'Guides in the React track', head: ['Guide', 'What it goes into'], rows: [['`react/props-vs-state`', 'who should own a value'], ['`react/what-causes-rerender`', 'the reasons for a render, in detail'], ['`react/virtual-dom-reconciliation-keys`', 'how React compares, and what keys do there'], ['`react/controlled-vs-uncontrolled`', 'two kinds of form fields'], ['`react/useeffect-deps-cleanup`', 'dependencies and cleanup'], ['`react/stale-closure-countdown`', 'a timer that reads an old value'], ['`react/fix-fetch-race`', 'answers that arrive in the wrong order'], ['`react/usestate-vs-useref`', 'values that should not cause a render']] } },
      'For a project of your own, react.dev recommends a framework such as Next.js. To learn the basics you can also start with a build tool such as Vite. The old tool Create React App is deprecated.'
    ],
    staffIntro: 'A staff-level answer adds four points: the server has the last word, state should live as low as it can, speed is measured before it is improved, and data from the server needs more care than a timer gives.',
    staffPoints: [
      { title: 'The browser shows, the server decides', body: [
        'The card disables its button when an evening is full. That is a help for honest people, and nothing more. Two people can both see one free place and both click. Somebody can also send the request without your page.',
        'So the server must count the places again when it saves a name, in one step that cannot be split. The board then has to handle the answer "full".',
        { callout: { kind: 'staff', paras: ['In a review I ask: "What happens if this check is skipped?"'] } }
      ] },
      { title: 'Put state where it is needed, and no higher', body: [
        'The typed name lives in `SignUpForm`, so typing renders only the form. If it lived in `App`, each letter would call the whole board.',
        'When two parts need the same value, move it up to their closest common parent. That is called **lifting state up**. The cards set the chosen evening and the form reads it, so it lives in `App`. Do not move everything to the top "in case".'
      ] },
      { title: 'Measure before you speed up', body: [
        '`memo`, `useMemo` and `useCallback` let React skip work, and the React Compiler can add such skipping for you. On a board with three cards there is nothing to gain.',
        'If a screen feels slow, record it with the Profiler of the React Developer Tools and look for the component that costs time. Often moving state down solves it. The guide `react/memo-usememo-usecallback` covers the rest.'
      ] },
      { title: 'Data from the server is a copy', body: [
        'The list on Amara\'s screen is a copy, and it grows old. A timer every 30 seconds is a simple answer, and it has holes: it shows no error, two slow answers can cross, and it keeps asking while nobody looks.',
        'In a real project I would let the framework load the data, or use a library such as TanStack Query.'
      ] }
    ],
    walks: [
      { label: 'EveningCard.jsx: one component for every evening', lang: 'jsx',
        code: `// EveningCard.jsx: one cooking evening on the board
export function EveningCard({ evening, isChosen, onChoose }) {
  const free = evening.places - evening.names.length;

  return (
    <article className={isChosen ? 'card chosen' : 'card'}>
      <h2>{evening.dish}</h2>
      <p>{evening.day}</p>
      {free > 0
        ? <p>{free} of {evening.places} places free</p>
        : <p>Full</p>}
      <button type="button" disabled={free === 0} aria-pressed={isChosen}
              onClick={() => onChoose(evening.id)}>
        Choose {evening.dish}
      </button>
    </article>
  );
}`,
        notes: [
          'The function takes its props apart in the brackets: `evening`, `isChosen` and `onChoose`.',
          '`free` is calculated at every render, so it cannot be out of date.',
          'The card only says which evening was clicked, by calling `onChoose` with its id.',
          '`aria-pressed` tells a screen reader which button is the chosen one. A colour alone would not.'
        ] },
      { label: 'App.jsx: the board owns the state', lang: 'jsx',
        code: `// App.jsx: the board owns the list of evenings
import { useState } from 'react';
import { EveningCard } from './EveningCard.jsx';
import { SignUpForm } from './SignUpForm.jsx';
import { startEvenings } from './evenings.js';

export default function App() {
  const [evenings, setEvenings] = useState(startEvenings);
  const [chosenId, setChosenId] = useState('soup');
  const [message, setMessage] = useState('');

  const chosen = evenings.find(e => e.id === chosenId);
  const free = evenings.reduce((sum, e) => sum + e.places - e.names.length, 0);

  function signUp(name) {
    setEvenings(current => current.map(e =>
      e.id === chosenId && e.names.length < e.places
        ? { ...e, names: [...e.names, name] }
        : e
    ));
    setMessage(\`\${name} is signed up for \${chosen.dish}.\`);
  }

  return (
    <main>
      <h1>Nettle Yard cooking evenings</h1>
      <p>{free} places free in total</p>
      {evenings.map(e => (
        <EveningCard key={e.id} evening={e}
                     isChosen={e.id === chosenId} onChoose={setChosenId} />
      ))}
      <SignUpForm evening={chosen} onSignUp={signUp} />
      <p role="status">{message}</p>
    </main>
  );
}`,
        notes: [
          '`startEvenings` is an array of three objects with `id`, `day`, `dish`, `places` and `names`.',
          'There are three pieces of state. The chosen evening and the total are **calculated** from them.',
          '`signUp` gives the setter a function. It returns a new list, with a new object only for the chosen evening, and only if a place is left.',
          '`key={e.id}` gives each card a name that stays with its evening.',
          'The paragraph with `role="status"` is always there, and only its text changes, so that screen readers can announce it.'
        ] },
      { label: 'SignUpForm.jsx: a controlled field', lang: 'jsx',
        code: `// SignUpForm.jsx: the name field and the button
import { useState } from 'react';

export function SignUpForm({ evening, onSignUp }) {
  const [name, setName] = useState('');
  const isFull = evening.names.length >= evening.places;

  function handleSubmit(event) {
    event.preventDefault();
    const clean = name.trim();
    if (clean === '') return;
    onSignUp(clean);
    setName('');
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Your name for {evening.dish}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <button disabled={isFull}>Sign up</button>
    </form>
  );
}`,
        notes: [
          '`value` and `onChange` belong together. A `value` alone gives a field in which nobody can type.',
          'The handler is on the form, so both a click on the button and the Enter key work.',
          '`event.preventDefault()` stops the browser from loading the page again, which it does by default for a form.',
          'Amara caused this work, so it is in a handler and not in an effect.'
        ] },
      { label: 'App.jsx: the two effects', lang: 'jsx',
        code: `// App.jsx: add these inside App, above the return.
// Also import useEffect from 'react' and loadEvenings from './evenings.js'.
useEffect(() => {
  document.title = \`\${free} places free\`;
}, [free]);

useEffect(() => {
  const timer = setInterval(() => {
    loadEvenings().then(setEvenings);
  }, 30_000);
  return () => clearInterval(timer);
}, []);`,
        notes: [
          'The title of the tab is outside React, so an effect keeps it in step. It runs again only when `free` changes: 10 at the start, 9 after Amara.',
          '`loadEvenings` stands for a function that asks the server and returns a promise with the list.',
          'The cleanup stops the timer. Without it, the timer would keep running after the board has left the screen.',
          'The sign-up in this small example is not sent anywhere. In a real app `signUp` must also save it on the server, or the next answer would remove Amara\'s name again.',
          'This effect reads nothing that changes between renders (`setEvenings` is always the same function), so its list is empty.'
        ] }
    ],
    demos: [
      {
        title: 'Add two people with one click',
        intro: 'One click should add Amara and Bo to five names. Try the three ways to write it.',
        markup: `<div class="demo-controls"><label>The click handler <select class="rb-way"><option value="snap">passes a list built from names</option><option value="fn">passes a function to the setter</option><option value="push">uses push and sets the same array</option></select></label><button type="button" class="rb-run">Run the click</button><button type="button" class="rb-other">Render for another reason</button></div>
          <div class="rb-code d-mono"></div><div class="demo-stage"><p>On the screen: <strong class="rb-screen"></strong></p><p>In memory: <strong class="rb-mem"></strong></p></div><p class="demo-readout rb-read" aria-live="polite"></p>`,
        css: '.rb-code{margin:0 0 8px;white-space:pre-wrap;font-family:ui-monospace,monospace;font-size:.9rem;border:1px solid #64748b;border-radius:8px;padding:8px 12px}',
        js(root, G) {
          const $ = s => root.querySelector(s), start = () => ['Ben', 'Chloe', 'Dev', 'Elif', 'Farid']; let mem = start(), screen = mem.slice();
          const code = { snap: 'setNames([...names, "Amara"]);\nsetNames([...names, "Bo"]);', fn: 'setNames(n => [...n, "Amara"]);\nsetNames(n => [...n, "Bo"]);', push: 'names.push("Amara");\nnames.push("Bo");\nsetNames(names);' };
          const show = list => list.length + ' names (' + list.join(', ') + ')';
          function draw(text) { G.put($('.rb-screen'), show(screen)); G.put($('.rb-mem'), show(mem)); G.put($('.rb-read'), text); }
          function reset() { mem = start(); screen = mem.slice(); G.put($('.rb-code'), code[$('.rb-way').value]); draw('Press "Run the click".'); }
          $('.rb-run').addEventListener('click', () => {
            reset(); const way = $('.rb-way').value, names = mem;
            if (way === 'snap') { mem = [...names, 'Amara']; mem = [...names, 'Bo']; }
            if (way === 'fn') { [n => [...n, 'Amara'], n => [...n, 'Bo']].forEach(f => { mem = f(mem); }); }
            if (way === 'push') { names.push('Amara'); names.push('Bo'); }
            if (mem !== names) screen = mem.slice();
            draw(way === 'snap' ? 'Amara is lost: the second call replaced the first.' : way === 'fn' ? 'Both are on the list: each function got the latest one.' : 'Same array as before, so there is no new render. The screen is out of date.');
          });
          $('.rb-other').addEventListener('click', () => { screen = mem.slice(); draw('The board was drawn again, so the screen now shows what is in memory.'); });
          $('.rb-way').addEventListener('change', reset); reset();
        },
        read: 'This is a small model in plain JavaScript, not React itself. Each run starts with the five names. With React 19.3.1 the three handlers also end with 6, 7 and 5 names on the screen.'
      },
      {
        title: 'Remove a card and watch the notes',
        intro: 'Remove the first card, once with each kind of key. You can change the notes first.',
        markup: `<div class="demo-controls"><label>The key is <select class="rk-kind"><option value="index">the position in the list</option><option value="id">the id of the evening</option></select></label><button type="button" class="rk-remove">Remove the first card</button><button type="button" class="rk-reset">Put the board back</button></div>
          <div class="demo-stage rk-list"></div><p class="demo-readout rk-read" aria-live="polite"></p>`,
        css: '.rk-list .rk-card{border:1px solid #64748b;border-radius:8px;padding:8px 12px;margin:0 0 8px}.rk-list input{margin-left:8px;max-width:100%}',
        js(root, G) {
          const $ = s => root.querySelector(s), evenings = [['soup', 'Soup and bread', 'I bring bread'], ['dumplings', 'Dumplings', 'no pork for me'], ['marmalade', 'Marmalade', 'jars']];
          let list, cards;
          function make(note) { const title = G.el('span'), input = G.el('input', { type: 'text' }); input.value = note; return { title, input, node: G.el('div', { class: 'rk-card' }, G.el('label', {}, title, input)) }; }
          function render() {
            const next = new Map();
            list.forEach(([id, dish, note], i) => { const key = $('.rk-kind').value === 'index' ? i : id, card = cards.get(key) || make(note); G.put(card.title, dish + ', note:'); card.of = id; next.set(key, card); });
            cards = next; G.put($('.rk-list'), [...cards.values()].map(c => c.node)); $('.rk-remove').disabled = !list.length;
          }
          function reset() { list = evenings.slice(); cards = new Map(); render(); G.put($('.rk-read'), 'Three evenings, each with its own note.'); }
          $('.rk-remove').addEventListener('click', () => { list = list.slice(1); render(); const c = [...cards.values()][0]; G.put($('.rk-read'), !c ? 'The board is empty.' : 'The first card is now ' + list[0][1] + ', with the note "' + c.input.value + '".'); });
          $('.rk-reset').addEventListener('click', reset); $('.rk-kind').addEventListener('change', reset); reset();
        },
        read: 'This is a model with plain elements. It keeps the card that had the same key, with everything typed in it, and changes only its title. A card whose key has gone is thrown away. With positions as keys, that is the last card.'
      }
    ],
    mistakes: [
      { wrong: 'A render means that React rebuilds the page.', right: 'A render calls your functions. The page is changed only where the new description differs from the old one.' },
      { wrong: 'I call the setter and read the new value on the next line.', right: 'This run of the code keeps its snapshot. Work with the value you are about to set, or give the setter a function.' },
      { wrong: 'I push the name into the array and call the setter.', right: 'It is the same array, so React sees no change. Make a new one with `[...names, name]`.' },
      { wrong: 'I store the number of free places in its own state.', right: 'Calculate it from places and names while rendering. Then it cannot disagree with them.' },
      { wrong: 'The index is a fine key, the warning has gone.', right: 'The warning has gone, the problem has not. Use an id from the data.' },
      { wrong: 'A click sets a flag, and an effect does the work.', right: 'Do the work in the click handler. There you know why it happens.' },
      { wrong: 'The effect runs twice in development, so I block the second run.', right: 'Add the cleanup that is missing. The second run is there to show you that it is missing.' }
    ],
    say: [
      'In React I describe the screen as a function of the state. When the state changes, React calls my components again, compares the result with the last one and changes only what differs in the page.',
      'Props are values a parent hands to a child, and the child only reads them. State is what a component remembers itself and changes with a setter. I never edit state in place, and when the new value depends on the old one I pass a function.',
      'A component renders again when its state changes, when its parent renders or when a context it reads changes. In lists I give each item a key from its data, because state follows the key.',
      'I use useEffect only to keep something outside React in step, such as a timer or a connection, with a cleanup. What I can calculate I calculate during render, and what a user action causes goes into the event handler.'
    ],
    follow: [
      ['Where should a piece of state live?', 'In the lowest component that contains everybody who needs it. If only the form needs the typed name, it stays in the form. If the cards and the form both need the chosen evening, it moves up to their common parent.'],
      ['Does a child render again if its props are the same?', 'By default yes, when its parent renders. `memo` or the React Compiler can skip it, but the code must be correct without that.'],
      ['Can I load data in an effect?', 'Yes, but you then handle late answers, errors and loading yourself. A framework or a data library does this better.'],
      ['How do you reset the state of a component?', 'Give it a different `key`. React then treats it as a new component with fresh state. No effect is needed.']
    ],
    quiz: [
      ['Amara types the fifth letter of her name. Which of the five components are called?', 'Only `SignUpForm`, because `name` is its own state. A parent does not render because of a change in a child.'],
      ['A handler calls `setSeats(seats + 1)` twice, and `seats` is 3. What is shown next?', '4. Both calls use the same snapshot, so both say "4". With `setSeats(s => s + 1)` twice it would be 5.'],
      ['`evening.names.push(\'Bo\'); setEvenings(evenings);` What does the screen do?', 'Nothing. It is the same array as before, so React does not render. The name is in memory and shows up whenever something else causes a render.'],
      ['The dumplings are full. What does `{free && <p>{free} free</p>}` show?', 'A lone `0`. React draws numbers, and `0 && anything` is `0`. Write `free > 0 &&` instead.'],
      ['The list of evenings is sorted by date and never edited. Is the index a safe key?', 'It works as long as that stays true. But the first evening will pass and be removed, so use the id.'],
      ['The board should show the number of names for the chosen evening. State, effect or neither?', 'Neither. It is `chosen.names.length`, calculated while rendering.'],
      ['A chat box connects to a server when it appears. What belongs in the effect?', 'The connection, and a cleanup that disconnects. The room id it uses goes into the dependencies, so that a change of room disconnects and connects again.']
    ],
    takeaways: [
      'The screen is described from the state, and React makes the changes in the page.',
      'A component is a function with a capital letter that returns JSX.',
      'Props come from the parent and are read only. State is the component\'s own memory.',
      'Never edit state in place. Make a new value, and use a function when it depends on the old one.',
      'A component renders when its state changes, its parent renders or a context it reads changes.',
      'Keys name the items of a list. Take an id from the data, not the position.',
      'What can be calculated is calculated during render, and what the user causes goes into a handler.',
      'An effect keeps something outside React in step, and its cleanup undoes it.'
    ],
    related: ['props-vs-state', 'what-causes-rerender', 'virtual-dom-reconciliation-keys', 'useeffect-deps-cleanup', 'controlled-vs-uncontrolled'],
    staff: [
      'Check every important rule on the server too, because the interface can only help.',
      'Keep state in the lowest component that needs it, and calculate everything else.',
      'Profile before you add memoisation, and try moving state down first.',
      'Treat server data as a copy that grows old, and let a framework or a data library look after it.'
    ],
    sources: [
      ['react.dev: Describing the UI', 'https://react.dev/learn/describing-the-ui'],
      ['react.dev: Render and commit', 'https://react.dev/learn/render-and-commit'],
      ['react.dev: Queueing a series of state updates', 'https://react.dev/learn/queueing-a-series-of-state-updates'],
      ['react.dev: Updating arrays in state', 'https://react.dev/learn/updating-arrays-in-state'],
      ['react.dev: Rendering lists', 'https://react.dev/learn/rendering-lists'],
      ['react.dev: You might not need an effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['react.dev: Synchronizing with effects', 'https://react.dev/learn/synchronizing-with-effects'],
      ['react.dev: Creating a React app', 'https://react.dev/learn/creating-a-react-app']
    ],
    portal: {
      good: [
        'The screen is described from the state. Props are handed down and read only, state is owned and changed with a setter, without editing objects in place.',
        'A component renders when its state changes, its parent renders or a context it reads changes. Keys come from the data. Effects are only for things outside React.'
      ],
      code: { lang: 'jsx', tags: ['react', 'state', 'props', 'effects'], src: 'function Board({ evenings }) {\n  const [list, setList] = useState(evenings);\n  const free = list.reduce((s, e) => s + e.places - e.names.length, 0); // calculated\n\n  useEffect(() => { document.title = `${free} places free`; }, [free]); // outside React\n\n  const signUp = (id, name) =>\n    setList(now => now.map(e => e.id === id ? { ...e, names: [...e.names, name] } : e));\n\n  return list.map(e => <Card key={e.id} evening={e} onSignUp={signUp} />);\n}' }
    }
  });
})();
