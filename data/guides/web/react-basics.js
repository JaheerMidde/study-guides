(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('react-basics', {
    schema: 3,
    id: 'react-basics',
    track: 'web',
    order: 15,
    level: 'Easy',
    title: 'React basics: components, JSX, props, state and effects',
    concepts: ['react', 'state', 'props', 'effects'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a small page with React: components, props, state, lists and a form.',
    ask: ['What is the difference between **props** and **state**?', 'What causes a React component to **render again**?', 'Why do lists need a **`key`**, and why is the array index risky?', 'When do you really need **`useEffect`**, and when not?'],
    plain: 'What is React, and how do I build a page with it?',
    start: {
      know: 'You know functions, objects, arrays with `map`, and what a click event is.',
      need: 'If you want to try the code, open `react.new` in the browser or create a project with `npm create vite@latest`. The live boxes in this guide show the behaviour without React. This is a long guide, so read it in two parts: first up to the forms, then the rest.'
    },
    words: [
      ['React', 'A library for building user interfaces.'], ['Component', 'A function that returns a part of the page.'], ['JSX', 'HTML-like code inside JavaScript.'], ['Props', 'Values that a component gets from its parent.'], ['State', 'Values that a component remembers and can change.'], ['Hook', 'A React function whose name begins with `use`.'], ['Render', 'React calls your component to find out what should be on the page.'], ['Key', 'A fixed name for one item in a list.'], ['Effect', 'Code for something outside of React.'],
      ['Element', 'A small description of one part of the page. JSX creates it.'],
      ['Commit', 'React writes the differences into the real page.'],
      ['children', 'What stands between the opening and the closing tag of a component.'],
      ['Ref', 'A place that keeps a value without causing a render.'],
      ['Context', 'A way to give a value to many components without passing it through each level.'],
      ['Error boundary', 'A component that shows a replacement when something inside it crashes.']
    ],
    big: [
      'With plain JavaScript you change the page yourself: find the element, change the text, add a row, remove a class. When a page gets large, it is easy to forget one of these places.',
      'React turns this around. You describe how the page should look **for the current data**. When the data changes, React changes the page for you.',
      { figure: 'loop' },
      'In short: **the page is a result of the state.** You never change the page directly. You change the state.'
    ],
    lesson: [
      {
        title: 'Your first component',
        body: [
          { word: ['React', 'It is a normal package from npm. Your code imports it.'] },
          { word: ['Component', 'A function whose name begins with a capital letter. It returns what should be on the page.'] },
          { word: ['JSX', 'It looks like HTML, but it is JavaScript. The build tool translates it.'] },
          '**What does the build tool make of it?** `<h1>Hello</h1>` becomes a function call. The result is a small, plain object: the type is `h1`, and the content is `Hello`.',
          { word: ['Element', 'Such a plain object. It describes what should be on the page. It is not a part of the DOM.'] },
          'So a component does not draw anything. It gives React a description. This is why React can compare two descriptions quickly, before it touches the page.',
          { lines: { lang: 'jsx', rows: [
            ['function Welcome() {', 'A component with the name `Welcome`.'],
            ["  const name = 'Asha';", 'Normal JavaScript.'],
            ['  return <h1>Hello {name}</h1>;', 'JSX. In curly brackets you can put any JavaScript value.'],
            ['}', 'The end.'],
            ['<Welcome />', 'This is how another component uses it, like your own HTML tag.']
          ] } },
          'There are three differences to HTML. You write `className` and not `class`. Every tag must be closed, also `<br />`. And a component returns **one** element. If you need several, put them into `<>…</>`.',
          'A page is made of many components inside each other. There is one at the top, usually called `App`.',
          { think: { q: 'Why must the name begin with a capital letter?', a: 'So that React can tell the difference. `<welcome />` would be an HTML element, and `<Welcome />` is your component.' } }
        ]
      },
      {
        title: 'Props',
        body: [
          { word: ['Props', 'You write them like attributes. The component gets them as one object.'] },
          { lines: { lang: 'jsx', rows: [
            ['function Product({ name, price }) {', 'Takes `name` and `price` out of the props, with destructuring.'],
            ['  return <p>{name}: {price}</p>;', 'Shows both.'],
            ['}', 'The end.'],
            ['<Product name="Pen" price={20} />', 'A text goes in quotes. Everything else goes in curly brackets.'],
            ['<Product name="Bag" price={900} />', 'The same component with other data.']
          ] } },
          'Data goes only in one direction: from the parent to the child. The child may read its props, but it must **not change** them.',
          { figure: 'down' },
          { think: { q: 'A child needs to tell its parent that a button was clicked. How, if data only goes down?', a: 'The parent passes a function as a prop, for example `onDelete`. The child calls it. So the message goes up.' } },
          'There is one prop with a special name. Everything that you write **between** the tags of a component arrives as `children`:',
          { word: ['children', 'The prop that holds what stands between the opening and the closing tag.'] },
          { lines: { lang: 'jsx', rows: [
            ['function Card({ title, children }) {', 'Takes a title, and whatever stands between the tags.'],
            ['  return <section><h2>{title}</h2>{children}</section>;', 'Puts the content in its place.'],
            ['}', 'The card does not know what is inside.'],
            ['<Card title="Profile">', 'The opening tag, with a normal prop.'],
            ['  <p>Asha, Pune</p>', 'This is `children`.'],
            ['</Card>', 'The closing tag.']
          ] } },
          'That is how you build frames that fit everything: cards, dialogs, page layouts. The parent decides about the content, and the component decides about the frame.'
        ]
      },
      {
        title: 'State',
        body: [
          { word: ['State', 'The memory of a component. When the state changes, React shows the component again with the new value.'] },
          { word: ['Hook', '`useState` is the one that you need most. You call hooks at the top of the component, never inside an `if` or a loop.'] },
          { lines: { lang: 'jsx', rows: [
            ['const [count, setCount] = useState(0);', '`count` is the current value. `setCount` changes it. The value at the start is 0.'],
            ['return (', 'What should be on the page:'],
            ['  <button onClick={() => setCount(count + 1)}>', 'At a click, set the new value.'],
            ['    Clicks: {count}', 'Shows the current value.'],
            ['  </button>', 'The end of the button.'],
            [');', 'The end.']
          ] } },
          { word: ['Render', 'After `setCount`, React calls your function again. This time `useState` gives you 1. React compares the new result with the old one and changes only the difference on the page.'] },
          { stepper: 'render' },
          'Why not a normal variable? `let count = 0` would start at 0 again at every render. And React would not notice that you changed it.',
          { think: { q: 'After `setCount(count + 1)`, you write `console.log(count)` in the next line. You see the old value. Why?', a: '`count` keeps its value for the whole render. The new value exists only in the next render.' } }
        ]
      },
      {
        title: 'What React does after a change',
        body: [
          'You call `setCount(1)`. What happens until the user sees the 1? React works in clear phases. If you know them, most surprises disappear.',
          { ordered: ['**Trigger:** `setCount` tells React that something has changed. React notes it and does not start at once.', '**Render:** React calls your component function. It gets a new description of the page.', '**Compare:** React compares the new description with the one before. This is called **reconciliation**.', '**Commit:** React writes only the differences into the DOM. After that, the browser paints them.'] },
          { word: ['Commit', 'The phase in which React changes the real DOM. Everything before it was only calculation.'] },
          '**Rendering is not the same as changing the page.** If the new description is equal to the old one, nothing is written into the DOM. The function ran, but the page stays as it is.',
          '**Why does React wait before it starts?** Often one click changes several states. React collects them until your click function is finished, and then renders once. This is called **batching**. Without it, the user could see half-finished pages.',
          'From this follows an important rule. A component must be **pure**. With the same props and state, it returns the same result, and it changes nothing outside. No request, no timer and no `document.title` during the render. React may call your function more often than you think.',
          { think: { q: 'In one click you call `setName(\'Asha\')`, `setAge(25)` and `setCity(\'Pune\')`. How often does React render the component?', a: 'Once. React collects all changes from the same event and then renders a single time.' } }
        ]
      },
      {
        title: 'Objects and lists in the state',
        body: [
          'React checks whether you gave it a **new** value. If you change an array and pass the same one again, React sees no difference and does nothing.',
          { lines: { title: 'Always a new array or object', lang: 'jsx', rows: [
            ['items.push(item); setItems(items);', '**Wrong.** It is the same array as before.'],
            ['setItems([...items, item]);', 'Add: a new array with one more item.'],
            ['setItems(items.filter(i => i.id !== id));', 'Remove: a new array without this item.'],
            ['setItems(items.map(i => i.id === id ? { ...i, done: true } : i));', 'Change: a new object for one item, and the others stay.']
          ] } },
          { demo: 0 },
          'If the new value depends on the old one, give the setter a function: `setCount(c => c + 1)`. Then you always get the newest value, even when you call it several times in a row.',
          { think: { q: 'You call `setCount(count + 1)` three times in one click. `count` was 0. What is it after that?', a: '1. In all three lines, `count` is 0. With `setCount(c => c + 1)` it would be 3.' } }
        ]
      },
      {
        title: 'Lists and conditions',
        body: [
          { lines: { lang: 'jsx', rows: [
            ['<ul>', 'A normal list.'],
            ['  {items.map(item => (', 'Make one `<li>` out of each item.'],
            ['    <li key={item.id}>{item.name}</li>', 'Every item needs a `key`.'],
            ['  ))}', 'The end of `map`.'],
            ['</ul>', 'The end of the list.'],
            ['{items.length === 0 && <p>No items yet.</p>}', 'Shown only when the list is empty.'],
            ["{done ? 'Finished' : 'Open'}", 'One or the other.']
          ] } },
          { word: ['Key', 'With it, React recognises an item again when the list changes. Use an id from your data.'] },
          'Do not use the position in the array. If you delete the first item, all the others move up and get a different key. Then React mixes them up, for example the text in an input field stays with the wrong row.',
          { demo: 1 },
          { think: { q: 'When is the position in the array fine as a key?', a: 'When the list never changes: no sorting, no deleting, no adding in the middle.' } }
        ]
      },
      {
        title: 'Forms',
        body: [
          'In React, the text of an input field is usually kept in the state too:',
          { lines: { lang: 'jsx', rows: [
            ["const [name, setName] = useState('');", 'An empty text at the start.'],
            ['function handleSubmit(event) {', 'Runs when the form is sent.'],
            ['  event.preventDefault();', 'The browser should not load a new page.'],
            ['  onAdd(name);', 'Give the name to the parent.'],
            ["  setName('');", 'Empty the field.'],
            ['}', 'The end.'],
            ['<input value={name} onChange={e => setName(e.target.value)} />', 'The field shows the state, and every key changes the state.']
          ] } },
          'So the state always knows what is in the field. This is called a **controlled** input.',
          { think: { q: 'What happens if you write `value={name}` but forget `onChange`?', a: 'You cannot type anything. The field always shows the state, and the state never changes. React also shows a warning in the console.' } }
        ]
      },
      {
        title: 'Effects',
        body: [
          { word: ['Effect', 'For example the title of the browser window, a timer, or a connection to a server. React does not manage these things.'] },
          { lines: { lang: 'jsx', rows: [
            ['useEffect(() => {', 'Runs after React has changed the page.'],
            ['  const id = setInterval(tick, 1000);', 'Starts something outside of React.'],
            ['  return () => clearInterval(id);', 'The **cleanup**: stops it again when the component disappears.'],
            ['}, []);', 'The list of values that the effect uses. When one of them changes, it runs again. Empty means: only once at the start.']
          ] } },
          'Beginners use effects too often. **You do not need one** in these two cases:',
          { list: ['You can calculate something from the state. Then calculate it directly in the component: `const total = items.length`.', 'Something should happen after a click. Then do it in the function for the click.'] },
          { think: { q: 'You have a list of products and want to show the sum. Do you need a second state and an effect?', a: 'No. Calculate the sum while rendering. Then it can never be different from the list.' } }
        ]
      },
      {
        title: 'Refs: values and elements without a render',
        body: [
          'Sometimes you want to keep a value, but the page does not depend on it. For example the id of a timer. A state would cause a render for nothing. A normal variable would be gone after the next render.',
          { word: ['Ref', 'An object with one property, `current`. React keeps it between the renders. When you change it, React does not render.'] },
          { table: { title: 'State or ref?', head: ['', '`useState`', '`useRef`'], rows: [['Does it survive a render?', 'Yes', 'Yes'], ['Does a change cause a render?', '**Yes**', '**No**'], ['How do you change it?', 'With the setter', '`ref.current = value`'], ['Use it for', 'Everything that you see on the page', 'Timers, elements, helper values']] } },
          'The most common use is to reach a real element of the page. React normally does everything for you, but it cannot guess where the cursor should be:',
          { lines: { lang: 'jsx', rows: [
            ['const inputRef = useRef(null);', 'An empty ref at the start.'],
            ['<input ref={inputRef} />', 'After the commit, React puts the real `<input>` into `inputRef.current`.'],
            ['<button onClick={() => inputRef.current.focus()}>', 'Now you can call a method of the element, as in the guide on the DOM.'],
            ['  Search', 'A click puts the cursor into the field.'],
            ['</button>', 'The button ends.']
          ] } },
          'Do not read or write `ref.current` during the render. The element is not there yet at the first time. Use it in click functions and in effects.',
          { think: { q: 'You keep the number of clicks in a ref and show it on the page. What does the user see?', a: 'Always the old number. The ref changes, but React does not render. What is on the page belongs in the state.' } }
        ]
      },
      {
        title: 'Context: one value for many components',
        body: [
          'The name of the signed-in user is needed at the top of the page and also ten levels deeper. You could pass it as a prop through all ten levels. Nine of these components do not need it. This is called **prop drilling**.',
          { word: ['Context', 'A value that a component offers to everything inside it, no matter how deep.'] },
          { lines: { lang: 'jsx', rows: [
            ["const UserContext = createContext(null);", 'Creates the context, once, outside of the components. `null` is used when nobody offers a value.'],
            ['<UserContext value={user}>', 'Offers the value to everything between the tags. In older code you see `<UserContext.Provider value={user}>`.'],
            ['  <Page />', 'Knows nothing about it.'],
            ['</UserContext>', 'Here the offer ends.'],
            ['const user = useContext(UserContext);', 'Somewhere deep inside: takes the value of the nearest offer above.']
          ] } },
          'When the value changes, **every** component that reads it renders again. So a context is good for things that change rarely: the user, the language, light or dark. For a text field that changes with every key, it is a bad place.',
          'And first ask yourself whether you need it. Often it is enough to use `children`, or to pass the prop two levels down.',
          { think: { q: 'A component uses `useContext(UserContext)`, but nobody above offers a value. What does it get?', a: 'The value from `createContext(…)`, here `null`. So `user.name` would be an error. Check for it.' } }
        ]
      },
      {
        title: 'When a component crashes',
        body: [
          'If an error happens during a render, React does not know what should be on the page. So it removes **everything**. The user sees a white page because of one broken detail.',
          { word: ['Error boundary', 'A component that catches errors during the render of everything inside it, and shows a replacement.'] },
          'React has no hook for this. You need a class component, or the small package `react-error-boundary`, which most teams use:',
          { lines: { lang: 'jsx', rows: [
            ["import { ErrorBoundary } from 'react-error-boundary';", 'The ready-made component.'],
            ['<ErrorBoundary fallback={<p>The news could not be shown.</p>}>', '`fallback` is the replacement.'],
            ['  <News />', 'If something in here crashes, only this part is replaced.'],
            ['</ErrorBoundary>', 'The rest of the page stays alive.']
          ] } },
          'Put one around the whole page, and one around each part that can stand alone.',
          'It does **not** catch errors in click functions, in timers or after an `await`. They do not happen during a render, so the page stays. Handle them with `try` and `catch`, as you learned in the guide on asynchronous JavaScript.',
          { think: { q: 'A click on "Save" throws an error in the click function. Does the error boundary show its replacement?', a: 'No. The error happened in an event and not during the render. Catch it there, and show a message with a state.' } }
        ]
      }
    ],
    deeper: [
      { title: 'When does a component render again?', body: [
        { list: ['Its state has changed.', 'Its parent rendered.', 'A context that it reads has changed.'] },
        'Changed props are not a reason of their own. They only change when the parent renders. And a render does not mean that the page changes. React changes only what is different.'
      ] },
      { title: 'Where does the state belong?', body: [
        'In the lowest component that contains everybody who needs it. If two components need the same value, move it up to their common parent and pass it down. This is called **lifting state up**.'
      ] },
      { title: 'Why does my effect run twice?', body: [
        'During development, `StrictMode` starts every effect, stops it and starts it again. So you notice when a cleanup is missing. It does not happen on the finished website.'
      ] },
      { title: 'Resetting a component', body: [
        'If you give a component a different `key`, React treats it as a new one with fresh state. That is a simple way to empty a form when another user is selected: `<Profile key={user.id} />`.'
      ] }
    ],
    walk: [
      'A small shopping list with everything from this guide:',
      { code: { label: 'App.jsx', lang: 'jsx', src: "import { useState } from 'react';\n\nfunction Item({ item, onDelete }) {\n  return (\n    <li>\n      {item.name}{' '}\n      <button onClick={() => onDelete(item.id)}>Delete</button>\n    </li>\n  );\n}\n\nexport default function App() {\n  const [items, setItems] = useState([]);\n  const [name, setName] = useState('');\n\n  function handleSubmit(event) {\n    event.preventDefault();\n    if (!name.trim()) return;\n    setItems([...items, { id: crypto.randomUUID(), name }]);\n    setName('');\n  }\n\n  return (\n    <>\n      <h1>Shopping list ({items.length})</h1>\n      <form onSubmit={handleSubmit}>\n        <label>\n          Item <input value={name} onChange={e => setName(e.target.value)} />\n        </label>\n        <button>Add</button>\n      </form>\n      {items.length === 0 && <p>Nothing yet.</p>}\n      <ul>\n        {items.map(item => (\n          <Item\n            key={item.id}\n            item={item}\n            onDelete={id => setItems(items.filter(i => i.id !== id))}\n          />\n        ))}\n      </ul>\n    </>\n  );\n}", notes: [
        '**`App`** owns the state: the list and the text in the field.',
        '**`Item`** only shows one item. It does not delete anything itself. It calls `onDelete`, and `App` changes the state.',
        '**`items.length`** in the heading is calculated and has no state of its own.',
        '**`crypto.randomUUID()`** creates a unique id, which is then used as the `key`.'
      ] } },
      'Read the code once more and follow one click on **Delete**: from the button, to `onDelete`, to `setItems`, to the next render.'
    ],
    mistakes: [
      { wrong: '`items.push(x); setItems(items)`', right: 'React sees the same array and does nothing. Use `setItems([...items, x])`.' },
      { wrong: 'Reading the new value directly after the setter.', right: 'The value changes only in the next render.' },
      { wrong: 'Using the index as the key.', right: 'Use an id from the data. Otherwise React mixes up the rows.' },
      { wrong: 'Keeping calculated values in a state of their own.', right: 'Calculate them while rendering.' },
      { wrong: '`onClick={save()}`', right: 'This calls the function during the render. Write `onClick={save}` or `onClick={() => save(id)}`.' },
      { wrong: 'A render always changes the page.', right: 'It only calculates a description. React changes the DOM in the commit, and only where something is different.' },
      { wrong: 'Keeping something in a ref that should be on the page.', right: 'A changed ref causes no render. Use a state.' },
      { wrong: 'Sending a request in the middle of the component function.', right: 'Rendering must be pure. Do it after a click, or in an effect.' }
    ],
    say: [
      'In React I describe how the page looks for the current state, and React updates the page. Props come from the parent and are read only. State belongs to the component, and I change it with its setter.',
      'A component renders again when its state changes, when its parent renders, or when a context changes. I never change objects or arrays in the state. I always create new ones.',
      'Lists need a stable key from the data, not the index. I use effects only for things outside React, such as timers or connections, and always with a cleanup. What I can calculate, I calculate while rendering.'
    ],
    follow: [
      ['Does a child render when its props have not changed?', 'Yes, by default, when its parent renders. `memo` or the React Compiler can avoid that. The code must also be correct without them.'],
      ['Can you load data in an effect?', 'Yes, but then you have to handle loading, errors and late answers yourself. A framework or a data library does it better.'],
      ['What is the difference between a render and a change of the page?', 'A render calls the component. After that, React compares the results and changes only the elements that are different.'],
      ['Why must hooks not be inside an `if`?', 'React recognises them by their order. The order must be the same in every render.'],
      ['What is the difference between render and commit?', 'In the render phase, React calls the components and compares the new description with the old one. In the commit phase it writes the differences into the DOM. So a render does not always change the page.'],
      ['When do you use `useRef` and when `useState`?', '`useState` for everything that is visible, because a change must cause a render. `useRef` for things such as a timer id or a DOM element, where no render is needed.'],
      ['What problem does context solve?', 'It gives a value to many components without passing it through every level. All readers render when it changes, so I use it for values that change rarely.'],
      ['What does an error boundary catch, and what not?', 'It catches errors during the render of its children and shows a replacement. It does not catch errors in event handlers, in timers or in asynchronous code.']
    ],
    quiz: [
      ['May a component change its props?', 'No. They belong to the parent. It can call a function that the parent has passed.'],
      ['What are the two things that `useState` returns?', 'The current value and the function that changes it.'],
      ['How do you add an item to an array in the state?', '`setItems([...items, item])`.'],
      ['What is a good key?', 'An id from the data that never changes.'],
      ['You want to show the number of open tasks. Do you need an effect?', 'No. Calculate it from the list while rendering.'],
      ['What does the function do that you return from an effect?', 'It cleans up, for example it stops a timer.'],
      ['How often does React render after three setters in one click?', 'Once. This is batching.'],
      ['What is in `ref.current` of an element after the commit?', 'The real DOM element, so you can call for example `focus()`.'],
      ['How does a component get what stands between its tags?', 'In the prop `children`.']
    ],
    takeaways: [
      'A component is a function that returns JSX.',
      'Props come from the parent, and state belongs to the component.',
      'Changing the state starts a new render.',
      'Never change objects and arrays in the state. Create new ones.',
      'Give each list item a key from the data.',
      'Use effects only for things outside React.',
      'Render calculates, commit changes the DOM.',
      '`children` is what stands between the tags of a component.',
      'A ref keeps a value without a render. A context gives a value to all levels below.',
      'An error boundary keeps one broken part from removing the whole page.'
    ],
    figures: [
      {
        id: 'loop', viewBox: '0 0 360 200', title: 'How React works',
        desc: 'State leads to a render, the render leads to the page, a click on the page changes the state.',
        caption: 'You only change the state. React does the rest.',
        svg: `${B(16, 14, 130, 60, 'f-yellow', 'state', 'count = 1')}${A('M150 44 H210')}${B(214, 14, 130, 60, 'f-blue', 'render', 'your function')}${A('M279 78 V124')}${B(214, 128, 130, 60, 'f-green', 'page', 'Clicks: 1')}${A('M210 158 H150')}${B(16, 128, 130, 60, 'f-purple', 'click', 'setCount(2)')}${A('M81 124 V78')}`
      },
      {
        id: 'down', viewBox: '0 0 360 180', title: 'Props go down, events go up',
        desc: 'The component App at the top. Props go down to two Product components. A function call goes back up.',
        caption: 'The parent passes data down. The child calls a function of the parent.',
        svg: `${B(110, 8, 140, 48, 'f-yellow', 'App')}${B(16, 120, 140, 48, 'f-blue', 'Product')}${B(204, 120, 140, 48, 'f-blue', 'Product')}${A('M140 58 L92 116')}${A('M268 116 L222 60')}${T(70, 88, 'props')}${T(300, 88, 'onDelete(id)')}`
      }
    ],
    steppers: [{
      id: 'render', viewBox: '0 0 360 170', title: 'One click, step by step',
      desc: 'Five pictures: the first render with 0, the click, the setter, the second render with 1, and the change on the page.',
      svg: frames([
        ['First render: React calls the component. useState gives 0. The page shows 0.', B(10, 20, 160, 56, 'f-blue', 'render 1', 'count is 0') + B(190, 20, 160, 56, 'f-green', 'Clicks: 0')],
        ['The user clicks. The function in onClick runs. In it, count is still 0.', B(10, 20, 160, 56, 'f-purple', 'click', 'count is 0') + B(190, 20, 160, 56, 'f-green', 'Clicks: 0')],
        ['setCount(0 + 1) tells React: the next value is 1. Nothing is on the page yet.', B(10, 20, 160, 56, 'f-yellow', 'next value', '1') + B(190, 20, 160, 56, 'f-green', 'Clicks: 0')],
        ['Second render: React calls the component again. This time useState gives 1.', B(10, 20, 160, 56, 'f-blue', 'render 2', 'count is 1') + B(190, 20, 160, 56, 'f-green', 'Clicks: 0')],
        ['React compares both results. Only the number is different, so it changes only this text.', B(10, 20, 160, 56, 'f-grey', 'compare', '0 became 1') + B(190, 20, 160, 56, 'f-green', 'Clicks: 1')]
      ].map(([c, s], i) => [c, s + T(180, 130, 'step ' + (i + 1) + ' of 5', 'd-dim d-small d-mid')]))
    }],
    demos: [
      {
        title: 'Same array or new array?',
        intro: 'This box behaves like React: it shows the list again only when the setter gets a **new** array.',
        markup: `<div class="demo-controls"><button type="button" class="sa-p">items.push('new'); setItems(items)</button><button type="button" class="sa-n">setItems([...items, 'new'])</button></div><div class="demo-stage"><p>On the page: <b class="sa-v"></b> items</p><p>In the array: <b class="sa-a"></b> items</p></div><p class="demo-readout sa-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let items = ['a', 'b'], shown = 2;
          function set(next, t, f) { const same = Object.is(next, items); items = next; if (!same) shown = items.length; draw(same ? t : f); }
          function draw(t) { G.put($('.sa-v'), shown); G.put($('.sa-a'), items.length); G.put($('.sa-r'), t); }
          $('.sa-p').addEventListener('click', () => { items.push('new'); set(items, 'It is the same array as before. React does not render, and the page is out of date.', ''); });
          $('.sa-n').addEventListener('click', () => set([...items, 'new'], '', 'A new array. React renders, and the page shows all items.'));
          draw('Try the first button, then the second.');
        },
        read: 'With `push`, the data has changed, but nobody sees it. This is one of the most common mistakes in React.'
      },
      {
        title: 'What a wrong key does',
        intro: 'Type something into the first field. Then delete the first row.',
        markup: `<div class="demo-controls"><label>Key <select class="ke-s"><option value="index">index (position)</option><option value="id">item.id</option></select></label><button type="button" class="ke-d">Delete the first row</button><button type="button" class="ke-r">Start again</button></div><div class="demo-stage"><div class="ke-l"></div></div><p class="demo-readout ke-t" aria-live="polite"></p>`,
        css: '.ke-l label{display:flex;gap:10px;margin:6px 0;align-items:center}.ke-l input{min-width:0;flex:1}',
        js(root, G) {
          const $ = s => root.querySelector(s); let names;
          function row(name) { const l = document.createElement('label'), s = document.createElement('span'); s.textContent = name; l.append(s, document.createElement('input')); return l; }
          function reset() { names = ['Asha', 'Ravi', 'Meena']; $('.ke-l').replaceChildren(...names.map(row)); $('.ke-l input').value = 'note for Asha'; $('.ke-d').disabled = false; G.put($('.ke-t'), 'The note belongs to Asha.'); }
          $('.ke-d').addEventListener('click', () => {
            names.shift(); const rows = [...$('.ke-l').children];
            if ($('.ke-s').value === 'id') { rows[0].remove(); G.put($('.ke-t'), 'React found the row with the id of Asha and removed exactly this one. The note is gone with it.'); }
            else { rows.at(-1).remove(); names.forEach((n, i) => { rows[i].firstChild.textContent = n; }); G.put($('.ke-t'), 'Position 0 still exists, so React kept the first field and only changed the name. Now the note is next to Ravi!'); }
            if (names.length < 2) $('.ke-d').disabled = true;
          });
          $('.ke-r').addEventListener('click', reset); $('.ke-s').addEventListener('change', reset); reset();
        },
        read: 'The text in an input field belongs to the element on the page. With the index as the key, the element stays, and only the name next to it changes.'
      }
    ],
    prereqs: [['js-basics', 'functions, variables and conditions'], ['js-objects-arrays', '`map`, spread and destructuring'], ['dom-events', 'clicks and forms'], ['npm-bundlers', 'how to start a project']],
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
      ['react.dev: Creating a React app', 'https://react.dev/learn/creating-a-react-app'],
      ['React: Render and commit', 'https://react.dev/learn/render-and-commit'],
      ['React: useRef', 'https://react.dev/reference/react/useRef'],
      ['React: useContext', 'https://react.dev/reference/react/useContext'],
      ['React: Catching rendering errors', 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary']
    ],
    portal: {
      good: ['The screen is described from the state. Props are handed down and read only, state is owned and changed with a setter, without editing objects in place.', 'A component renders when its state changes, its parent renders or a context it reads changes. Keys come from the data. Effects are only for things outside React.'],
      code: { lang: 'jsx', tags: ['react', 'state', 'props', 'effects'], src: "function List({ start }) {\n  const [items, setItems] = useState(start);\n  const open = items.filter(i => !i.done).length; // calculated, no state\n\n  const finish = id =>\n    setItems(now => now.map(i => (i.id === id ? { ...i, done: true } : i)));\n\n  return items.map(i => <Item key={i.id} item={i} onFinish={finish} />);\n}" }
    }
  });
})();
