(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const ring = (x, y, w, h) => `<rect class="f-none d-line d-dash" x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="10"/>`;
  // One stepper frame: the row of the life jackets. mode is 'row' or 'field'; focus is 'edit', 'field' or 'next'.
  const fr = (key, mode, text, focus, note, k = 'd-dim') => `${T(12, 22, 'key: ' + key, 'd-warn')}
    ${mode === 'row'
      ? `${B(12, 44, 430, 48, 'f-grey', [text, 'd-text'])}${B(456, 44, 100, 48, 'f-blue', ['Edit', 'd-bold'])}${B(568, 44, 100, 48, 'f-grey', ['Delete', 'd-text'])}${focus === 'edit' ? ring(456, 44, 100, 48) : ''}`
      : `${B(12, 44, 656, 48, 'f-yellow', [text + ' |', M])}${ring(12, 44, 656, 48)}`}
    ${B(12, 112, 430, 40, 'f-grey', ['Buy a gas bottle', 'd-dim'])}${focus === 'next' ? ring(12, 112, 430, 40) : ''}${T(360, 184, note, k + ' d-mid')}`;

  registerGuide('todo-list', {
    schema: 2,
    id: 'todo-list', track: 'machine', order: 9, level: 'Easy',
    title: 'Todo List (add, toggle, edit, delete, filter)',
    concepts: ['react', 'useReducer', 'state', 'forms', 'accessibility', 'machine coding'],
    build: {
      time: '35 min',
      needs: [
        'Add, edit, tick off and delete',
        'Filter all, active and done',
        'Focus goes to a sensible place after delete',
        'Stable ids as keys'
      ]
    },
    verified: '2026-12-24',
    goal: 'Before the narrowboat Kingfisher leaves on a trip, the crew keep one list of things to pack and repair. By the end of this guide you will be able to build that list in React in 35 minutes: add, tick off, edit, delete and filter, with ids that stay, a keyboard that never gets lost, a count that is spoken politely, a list that survives a reload, and tests that check where the focus is.',
    question: ['Todo List (add, toggle, edit, delete, filter).'],
    ask: [
      'Build a list where the crew can **add, tick off, edit and delete** jobs, and filter them.',
      'What is in the **state**, and what do you work out? Why a reducer?',
      'What happens to the **keyboard focus** when a row disappears?',
      'How do you **keep** the list after a reload, and what can go wrong?'
    ],
    plain: 'A list of jobs that you can change. Keep as little data as you can, and make sure that somebody who uses only the keyboard always knows where they are.',
    expects: [
      'That the state is **the items and the filter**, and everything else is worked out.',
      'That you never change an array or an object **in place**.',
      'That keys are **stable ids**, and that you can say what goes wrong with positions.',
      'That Enter, Escape and leaving the field behave **on purpose**.',
      'That the **focus** goes somewhere useful after delete and after editing.'
    ],
    words: [
      ['State', 'Data that a component remembers. A change makes React draw again.'],
      ['Derived value', 'Something you can work out from the state, such as the number of jobs left.'],
      ['Immutable update', 'You make a new array or object. You do not change the old one.'],
      ['Reducer', 'A function that takes the old state and an action and returns the new state.'],
      ['Action', 'A small object that says what happened, such as `{ type: \'toggled\', id: \'pump\' }`.'],
      ['Key', 'The value that tells React which row is which from one render to the next.'],
      ['Stable id', 'A name for one item that never changes and is never reused.'],
      ['Controlled input', 'An input whose value comes from state.'],
      ['Blur', 'The event that fires when an element loses the focus.'],
      ['Input method editor (IME)', 'The tool that builds characters from several key presses, used for example for Japanese and Chinese.'],
      ['Live region', 'A part of the page whose changes a screen reader reads out without moving the focus.'],
      ['`localStorage`', 'A small store of text in the browser that stays after a reload.'],
      ['Secure context', 'A page that the browser trusts more: loaded over HTTPS, or from your own computer.'],
      ['Hydration', 'React in the browser takes over HTML that a server has drawn.']
    ],
    prereqs: [['react-basics', 'how state, events and lists work'], ['state', 'why the value in your code is still the old one after a setter'], ['accessibility-basics', 'what labels, names and focus are for']],
    analogy: {
      title: 'the chalkboard by the galley',
      paras: [
        'On the Kingfisher a chalkboard hangs by the galley. It has one line per job. The crew do not keep a second board with "only the open jobs", and no separate slate with the number of jobs left. Anybody who wants to know **counts the lines**. A second board would be wrong within a day, because somebody would forget to change it.',
        'That is **state and derived values**. The board is the array of items. Looking only at the open lines is the filter. Now picture somebody who reads the board by touch, with one finger on a line. A crew mate wipes that line. A good crew mate then **guides the finger** to the next line. A bad one wipes it and walks away, and the reader has to start from the top. That second case is what happens when a focused button is removed and you do nothing.'
      ]
    },
    figures: [
      {
        id: 'shape', viewBox: '0 0 720 240', title: 'Two pieces of state, the rest worked out',
        desc: 'On the left the state: an array of four items and the filter value all. Arrows lead to three derived values on the right: the visible rows, the count 3 jobs left, and the text for an empty list.',
        caption: 'Only the left side is **remembered**. The right side is calculated at each render.',
        svg: `${T(160, 22, 'state', 'd-title d-mid')}${T(560, 22, 'worked out during render', 'd-title d-mid')}
          ${B(12, 36, 296, 140, 'f-yellow', ['items', 'd-bold'], ['pump     not done', M], ['jackets  not done', M], ['gas      done', M], ['gland    not done', M])}${B(12, 188, 296, 40, 'f-yellow', ["filter = 'all'", M])}
          ${B(412, 36, 296, 52, 'f-green', ['visible rows', 'd-bold'], ['items that pass the filter', 'd-text'])}${B(412, 106, 296, 52, 'f-green', ['3 jobs left', 'd-bold'], ['items that are not done', 'd-text'])}${B(412, 176, 296, 52, 'f-green', ['empty text', 'd-bold'], ['depends on the filter', 'd-text'])}
          ${A('M308 90 C360 90 360 62 408 62', '-good')}${A('M308 112 C360 112 360 132 408 132', '-good')}${A('M308 208 C360 208 360 202 408 202', '-good')}`
      },
      {
        id: 'reducer', viewBox: '0 0 720 230', title: 'Every change goes through one function',
        desc: 'Four actions on the left: added, toggled, edited and deleted. Arrows lead into one box, itemsReducer. An arrow leads out to a new array, while the old array stays unchanged.',
        caption: 'The reducer **returns a new array**. It never edits the one it got.',
        svg: `${['added', 'toggled', 'edited', 'deleted'].map((a, i) => `${B(12, 16 + i * 54, 170, 40, 'f-blue', [a, M])}${A(`M182 ${36 + i * 54} C232 ${36 + i * 54} 232 116 274 116`)}`).join('')}
          ${B(278, 80, 190, 72, 'f-purple', ['itemsReducer', 'd-mono d-bold'], ['old + action', 'd-text'])}${A('M468 116 H526', '-good')}${B(530, 80, 178, 72, 'f-green', ['new array', 'd-bold'], ['React draws it', 'd-text'])}${T(373, 190, 'the old array is not touched', 'd-dim d-mid')}`
      },
      {
        id: 'keys', viewBox: '0 0 720 240', title: 'What a position as key does',
        desc: 'Two columns. Each row has a text and a note field that the row itself remembers. The first row, pump, is deleted. With positions as keys, the note "ask Sam" typed for pump now stands next to jackets. With ids as keys, the note goes away with pump and jackets keeps its own note.',
        caption: 'React matches rows by **key**. A position as key hands the memory of one row to another.',
        svg: `${T(178, 22, 'key = position', 'd-title d-mid')}${T(542, 22, 'key = id', 'd-title d-mid')}${L('M360 8 V232')}
          ${[0, 1].map(col => { const x = 12 + col * 364, good = col === 1; return `${T(x, 46, 'before', S)}${B(x, 54, 332, 34, 'f-grey', ['pump · note: ask Sam', 'd-text'])}${B(x, 94, 332, 34, 'f-grey', ['jackets · note: size L', 'd-text'])}${T(x, 156, 'after deleting pump', S)}${B(x, 164, 332, 40, good ? 'f-green' : 'f-red', [good ? 'jackets · note: size L' : 'jackets · note: ask Sam', 'd-text'])}${T(x + 166, 226, good ? 'right' : 'wrong note', (good ? 'd-good' : 'd-bad') + ' d-mid')}`; }).join('')}`
      },
      {
        id: 'focus', viewBox: '0 0 720 200', title: 'Where the focus goes when a row leaves',
        desc: 'Three cases. A row in the middle is deleted: the focus goes to the checkbox of the next row. The last row is deleted: the focus goes to the checkbox of the row before it. The only row is deleted: the focus goes to the New job field.',
        caption: 'Next, else previous, else the **field**. Never nowhere.',
        svg: `${[['a row in the middle', 'next row', 'its checkbox'], ['the last row', 'previous row', 'its checkbox'], ['the only row', 'New job field', 'ready to type']].map(([a, b, c], i) => { const x = 12 + i * 236; return `${B(x, 16, 224, 48, 'f-red', ['delete ' + a, 'd-text'])}${A(`M${x + 112} 64 V108`, '-good')}${B(x, 112, 224, 68, 'f-green', [b, 'd-bold'], [c, 'd-text'])}`; }).join('')}`
      },
      {
        id: 'storage', viewBox: '0 0 720 214', title: 'When to read the stored list',
        desc: 'Two rows. In a browser only app, the list is read in the start function of the reducer, before the first render. With server rendering, the server draws the starting list, the browser takes over with the same list, then an effect reads the store and the list changes, and only then is saving allowed.',
        caption: 'With a server, the first render must be **the same** on both sides.',
        svg: `${T(12, 24, 'only in the browser', 'd-title')}${B(12, 36, 230, 46, 'f-green', ['read in the start function', 'd-text'])}${A('M242 59 H270', '-good')}${B(274, 36, 230, 46, 'f-grey', ['first render: stored list', 'd-text'])}
          ${T(12, 126, 'server renders first', 'd-title')}${[['starting list', 'server + browser', 'f-grey'], ['effect reads', 'the store', 'f-yellow'], ['render again', 'stored list', 'f-green'], ['now saving', 'is allowed', 'f-blue']].map(([a, b, k], i) => `${B(12 + i * 180, 138, 156, 58, k, [a, 'd-bold'], [b, 'd-text'])}${i < 3 ? A(`M${168 + i * 180} 167 H${188 + i * 180}`, '-good') : ''}`).join('')}`
      }
    ],
    steppers: [{
      id: 'edit', viewBox: '0 0 720 200', title: 'Editing one job',
      desc: 'Seven frames that follow the row Pack life jackets. Enter on the Edit button shows a text field with the focus. Typing and Enter saves the new text and returns the focus to Edit. A second edit ended with Escape keeps the text. A third edit ended with Tab saves, and the focus moves on to the next row.',
      svg: `<g class="step-frame" data-caption="Step 1: the focus is on the Edit button of the life jackets.">${fr('none', 'row', 'Pack life jackets', 'edit', 'the name of the button: Edit Pack life jackets')}</g>
        <g class="step-frame" data-caption="Step 2: Enter is pressed. The row becomes a text field with the old text, and the focus is in it.">${fr('Enter', 'field', 'Pack life jackets', 'field', 'editingId = jackets')}</g>
        <g class="step-frame" data-caption="Step 3: typing starts. Only the field's own draft changes. The list is as before.">${fr('typing', 'field', 'Pack life jackets x 4', 'field', 'the draft lives in the field')}</g>
        <g class="step-frame" data-caption="Step 4: Enter saves. The reducer gets an edited action, and the focus goes back to the Edit button.">${fr('Enter', 'row', 'Pack life jackets x 4', 'edit', 'saved, focus returned', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: a second edit, and this time the text is wrong.">${fr('Enter, typing', 'field', 'Pack life jackets x 4 no', 'field', 'not saved yet')}</g>
        <g class="step-frame" data-caption="Step 6: Escape throws the draft away. The old text is shown, and the focus is on Edit again.">${fr('Escape', 'row', 'Pack life jackets x 4', 'edit', 'nothing dispatched', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: a third edit adds an exclamation mark, and then Tab is pressed. Leaving the field saves, and the focus goes on to the next row instead of being pulled back.">${fr('Tab', 'row', 'Pack life jackets x 4!', 'next', 'saved on blur, focus not moved back', 'd-warn')}</g>`
    }],
    bigPicture: [
      'The crew of the **Kingfisher** start with four jobs: "Fit the new bilge pump", "Pack life jackets", "Buy a gas bottle" and "Grease the stern gland". The gas is bought, so the list says **3 jobs left**. Filters show All, Active or Done.',
      { figure: 'shape' },
      'This task looks like homework, and interviewers use it for that reason. Everybody can make a row appear. What they watch is the rest: the shape of the data, the keys, the form, the edit mode and the focus. Those are the places where real applications break, and each of them takes only a few lines when you plan for it. So say early which of them you will build and in what order, and ask which matters most to the person in front of you.'
    ],
    stepsIntro: [
      'Build in this order and keep it working: the data and the list (5 minutes), add (5), tick and delete (5), filters (5), edit (8), focus and count (5). Keep the last 2 minutes to say what you left out. If time runs short, a working list with a correct focus is worth more than an edit mode that is half done.'
    ],
    steps: [
      {
        title: 'draw the data first',
        body: [
          'One item is `{ id, text, done }`. The state is an array of items and the value of the filter. The draft of the new job and the id of the row in edit mode are also state, because nothing else can tell you them.',
          'Do **not** store the visible list or the count. They follow from the items and the filter. A stored copy must be updated in every place that changes the items, and one day one place is forgotten.',
          { table: { title: 'Store it or work it out?', head: ['Value', 'Where', 'Why'], rows: [['items', 'state', 'the crew typed them'], ['filter', 'state', 'a choice of the user'], ['visible rows', 'worked out', 'items and filter'], ['jobs left', 'worked out', 'items'], ['draft of the new job', 'state', 'what is in the field'], ['row in edit mode', 'state, an id', 'a choice of the user']] } }
        ]
      },
      {
        title: 'change the data in one place',
        body: [
          'There are four changes: added, toggled, edited and deleted. With `useState` you would write four updates spread over the component. A **reducer** puts them together in one function without React in it, which you can test alone and read at a glance. For one or two changes `useState` is just as good; say that too.',
          { figure: 'reducer' },
          'Each case returns a new value. `[...items, item]` adds, `map` changes one item and copies it with `{ ...item, done: !item.done }`, `filter` removes. `push` or `item.done = true` would change the object React already has, and React may see no difference and draw nothing.',
          'A reducer must be **pure**: the same input gives the same output, and nothing outside changes. So the id is made in the event handler and sent in the action. In Strict Mode, React calls reducers twice in development to find impure ones, and a random id made inside would differ between the two calls.'
        ]
      },
      {
        title: 'give each item an id that stays',
        body: [
          'React uses the `key` to decide which row is which. An id stays with the job for its whole life. The position does not: delete the first row and every other row moves up one.',
          { figure: 'keys' },
          'With positions as keys, React thinks that the first row changed its text and that the **last** row disappeared. Whatever a row remembers by itself stays at the position: a note in an uncontrolled field, the draft of an open editor, the focus, a running animation. A checkbox whose `checked` comes from the data still shows the right value, and that is why this fault can hide for a long time.',
          '`crypto.randomUUID()` makes a good id, but it exists only in a **secure context**. It works on `https` and on `localhost`. If you test on your phone by opening `http://192.168…` from your computer, it is `undefined` and Add throws an error. Our helper falls back to the time and a random number, which is good enough for a list in one browser.'
        ]
      },
      {
        title: 'add with a real form',
        body: [
          'Put the field and the Add button in a `<form>` and handle `onSubmit`. Enter in the field and a click on the button then do the same thing, without a key handler. Call `preventDefault`, or the browser loads the page again.',
          'Trim the text first. `"   "` is not a job, so nothing happens and nothing is cleared. After adding, empty the field. The focus stays in it, and the crew can type the next job at once.',
          'Give the field a **label** that is visible: "New job". A placeholder is not a label, because it disappears as soon as you type.'
        ]
      },
      {
        title: 'make edit mode behave',
        body: [
          'Only one row is edited at a time, so one state value holds its id. The field keeps its own draft, so that typing does not touch the list until you save.',
          { stepper: 'edit' },
          '**Enter** saves. **Escape** cancels. **Leaving** the field saves too, because users expect typed text not to vanish. An empty text keeps the old one: deleting by emptying a field is a surprise, and there is a Delete button.',
          'With an input method editor, Enter often **confirms a character** and does not mean "save". During that time the event has `isComposing` set to `true`. Some browsers report it late, so MDN advises to check the old `keyCode === 229` as well. Ignore those key presses.',
          'Does leaving the field fire again when Enter removes it? In plain JavaScript, Chrome does fire `blur` on a focused input that is removed, so you need a flag. In a test with React 19.3.1, `onBlur` was **not** called for the removed field, so the component needs none. Test this in your version before you rely on it.'
        ]
      },
      {
        title: 'look after the focus',
        body: [
          'When the focused element is removed, the focus falls back to the page body. A keyboard user may have to start again from the top, and a screen reader user may hear nothing at all. So decide where it goes.',
          { figure: 'focus' },
          'We move to the **checkbox** of the neighbour and not to its Delete button. If the focus sat on Delete, a second press of Enter, or a key that repeats, would delete the next job too.',
          'The same problem comes without Delete. Under **Active**, ticking a job makes its row leave the screen. So one function handles both: it remembers the neighbour, applies the change with `flushSync`, and if the row is gone it moves the focus. `flushSync` makes React update the page at once, so that the next line can use the new page. It is an exception to the normal way and should be rare.',
          'After editing with Enter or Escape, the focus returns to the Edit button of that row. After leaving with Tab or a click, leave the focus where the user put it.'
        ]
      },
      {
        title: 'name, count, empty and remember',
        body: [
          'Each checkbox is named by the job, with a `<label>`. Each row has buttons with the same words, Edit and Delete, so give them the job in their name: `aria-label="Delete Pack life jackets"`. The name begins with the word on the button, so a voice control user can still say "Delete". The filters are buttons with `aria-pressed`.',
          'The count, "3 jobs left", sits in an element with `role="status"`. It is always on the page and only its text changes. A screen reader reads it after an add, a tick or a delete. Keep it short, and do not make the whole list a live region, or every change reads everything.',
          'Each filter needs its own **empty text**. "Nothing left to do" is good news under Active and wrong under All.',
          { figure: 'storage' },
          'For a reload, save the items to `localStorage` in an effect, and read them once when the reducer starts. Both can fail: storage may be blocked, full, or hold broken text. Wrap both in `try`, check the shape of what you read, and go on with the starting list. Text from storage is like text from a stranger: an older version of your app, or a person with the developer tools, may have written it. A server has no `localStorage`; the fourth code example shows the order to use then.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to say when time is over' },
      'Name what you would do next, in one breath: undo after delete, a "clear done" button, order by dragging with a keyboard way, saving to a server with an id from the client, and keeping two open windows equal by listening for the `storage` event. Naming them shows that you know the limits without spending minutes on them.'
    ],
    staffIntro: 'A senior answer adds four things: a plan for the server, undo in place of a question, care for long lists, and tests that follow the user.',
    staffPoints: [
      { title: 'A server changes the picture', body: [
        'Once the list is saved on a server, each action needs a pending and a failed state. Show the change at once, and take it back with a message if the server says no. Creating the id on the client helps, because a repeated request can be recognised.',
        { callout: { kind: 'staff', paras: ['Two people editing one list is a different problem. Say which change wins, or that you need versions on each item, before anyone writes code for it.'] } }
      ] },
      { title: 'Undo is better than "Are you sure?"', body: [
        'A question before every delete trains people to click yes. An Undo button after the delete costs a little more: keep the removed item and its position, and put it back. The reducer makes this small, since it is one more action.'
      ] },
      { title: 'Long lists', body: [
        'With some hundred rows, a simple list is fine. Measure before you add `memo` to the rows. Typing in the new job field renders the whole component, and moving that field into its own component is a cheap first step. With many thousands of rows, look at virtualisation, and remember that focus and search then need new care.'
      ] },
      { title: 'Test the focus', body: [
        'A test that only counts rows would pass with a broken keyboard. Check `document.activeElement` after delete and after editing. Test composition with a synthetic event that has `isComposing`, and try a real input method by hand, because a test cannot do that for you.',
        'Test storage with a broken value in place. That line of code runs on the day something has already gone wrong.'
      ] }
    ],
    walks: [
      { label: 'TodoList.jsx: the complete component', lang: 'jsx',
        code: `// TodoList.jsx: add, tick, edit, delete and filter, with the focus looked after
import { useEffect, useId, useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export function itemsReducer(items, action) {
  const change = fields => items.map(i => (i.id === action.id ? { ...i, ...fields(i) } : i));
  switch (action.type) {
    case 'added': return [...items, { id: action.id, text: action.text, done: false }];
    case 'toggled': return change(i => ({ done: !i.done }));
    case 'edited': return change(() => ({ text: action.text }));
    case 'deleted': return items.filter(i => i.id !== action.id);
    case 'loaded': return action.items;
    default: throw new Error(\`Unknown action: \${action.type}\`);
  }
}

const FILTERS = {
  all: { label: 'All', test: () => true, empty: 'The list is empty. Add the first job.' },
  active: { label: 'Active', test: i => !i.done, empty: 'Nothing left to do.' },
  done: { label: 'Done', test: i => i.done, empty: 'Nothing is done yet.' }
};

// randomUUID exists only on https and localhost
const newId = () => crypto.randomUUID?.() ?? \`\${Date.now()}-\${Math.random()}\`;

const KEY = 'kingfisher-list';

export function load(fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    const ok = i => typeof i?.id === 'string' && typeof i.text === 'string';
    if (Array.isArray(saved) && saved.every(ok)) return saved;
  } catch {
    // storage is blocked or missing, or the text is damaged
  }
  return fallback;
}

export function save(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // full or blocked: the list still works until the page closes
  }
}

export function TodoList({ initialItems = [] }) {
  const [items, dispatch] = useReducer(itemsReducer, initialItems, load);
  const [filter, setFilter] = useState('all');
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState(null);
  const field = useRef(null);
  const base = useId();

  useEffect(() => save(items), [items]);

  const visible = items.filter(FILTERS[filter].test);
  const left = items.filter(i => !i.done).length;
  const el = (part, id) => document.getElementById(\`\${base}-\${part}-\${id}\`);

  function add(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    dispatch({ type: 'added', id: newId(), text });
    setDraft('');
  }

  // toggle and delete can make a row leave the screen, with the focus in it
  function change(id, type) {
    const at = visible.findIndex(i => i.id === id);
    const neighbour = visible[at + 1] ?? visible[at - 1];
    flushSync(() => dispatch({ type, id }));
    if (el('box', id)) return;
    (neighbour ? el('box', neighbour.id) : field.current).focus();
  }

  function finishEdit(item, text, byKey) {
    const clean = text?.trim();
    if (clean) dispatch({ type: 'edited', id: item.id, text: clean });
    if (!byKey) return setEditingId(null);   // the user has moved on
    flushSync(() => setEditingId(null));
    el('edit', item.id)?.focus();
  }

  return (
    <section aria-labelledby={\`\${base}-title\`}>
      <h2 id={\`\${base}-title\`}>Before we cast off</h2>
      <form onSubmit={add}>
        <label htmlFor={\`\${base}-new\`}>New job</label>
        <input id={\`\${base}-new\`} ref={field} value={draft} onChange={e => setDraft(e.target.value)} />
        <button type="submit">Add</button>
      </form>

      <div role="group" aria-label="Show">
        {Object.entries(FILTERS).map(([name, f]) => (
          <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>
            {f.label}
          </button>
        ))}
      </div>

      <ul>
        {visible.map(item => (
          <li key={item.id}>
            {editingId === item.id ? (
              <EditField item={item} onDone={(text, byKey) => finishEdit(item, text, byKey)} />
            ) : (
              <>
                <input
                  type="checkbox"
                  id={\`\${base}-box-\${item.id}\`}
                  checked={item.done}
                  onChange={() => change(item.id, 'toggled')}
                />
                <label htmlFor={\`\${base}-box-\${item.id}\`}>{item.text}</label>
                <button
                  type="button"
                  id={\`\${base}-edit-\${item.id}\`}
                  aria-label={\`Edit \${item.text}\`}
                  onClick={() => setEditingId(item.id)}
                >
                  Edit
                </button>
                <button type="button" aria-label={\`Delete \${item.text}\`} onClick={() => change(item.id, 'deleted')}>
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p>{FILTERS[filter].empty}</p>}

      <p role="status">{left} {left === 1 ? 'job' : 'jobs'} left</p>
    </section>
  );
}

function EditField({ item, onDone }) {
  const [text, setText] = useState(item.text);

  function onKeyDown(e) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      onDone(text, true);
    }
    if (e.key === 'Escape') onDone(null, true);   // null: keep the old text
  }

  return (
    <input
      autoFocus
      aria-label={\`New text for \${item.text}\`}
      value={text}
      onChange={e => setText(e.target.value)}
      onKeyDown={onKeyDown}
      onBlur={() => onDone(text, false)}
    />
  );
}`,
        notes: [
          '`change` in the reducer is a small helper: it copies the one item that matches and leaves the others as the same objects.',
          '`useReducer(itemsReducer, initialItems, load)` calls `load(initialItems)` only for the first render. Writing `load(initialItems)` as the second argument would read the store on every render.',
          '`finishEdit` covers all three endings. `null` from Escape saves nothing, and an empty text saves nothing either.',
          '`autoFocus` puts the focus in the field when it appears. That is right here, because the user has just asked to edit.'
        ] },
      { label: 'App.jsx and todo.css: the parent and the look', lang: 'jsx',
        code: `// App.jsx: the list of the narrowboat Kingfisher
import { TodoList } from './TodoList';
import './todo.css';

const jobs = [
  { id: 'pump', text: 'Fit the new bilge pump', done: false },
  { id: 'jackets', text: 'Pack life jackets', done: false },
  { id: 'gas', text: 'Buy a gas bottle', done: true },
  { id: 'gland', text: 'Grease the stern gland', done: false }
];

export default function App() {
  return <TodoList initialItems={jobs} />;
}

/* todo.css
li { display: flex; align-items: center; gap: 8px; min-height: 44px; }
li label { flex: 1; overflow-wrap: anywhere; }
li input[type='checkbox']:checked + label { text-decoration: line-through; }
li input:not([type='checkbox']) { flex: 1; font: inherit; }
button { min-height: 36px; font: inherit; }
[aria-pressed='true'] { font-weight: 700; text-decoration: underline; }
:focus-visible { outline: 3px solid #2b6cb0; outline-offset: 2px; }
*/`,
        notes: [
          'The starting jobs stand outside the component, so the array is the same on every render.',
          '`overflow-wrap: anywhere` lets a very long word break instead of pushing the buttons off the screen.',
          'A done job is struck through **and** its box is ticked, and a pressed filter is bold and underlined, so colour is never the only sign. The CSS is shown in a comment; put it in its own file.'
        ] },
      { label: 'TodoList.test.jsx: the screen and the focus', lang: 'jsx',
        code: `// TodoList.test.jsx: what is on the screen, and where the focus is
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test } from 'vitest';
import App from './App';

afterEach(() => { cleanup(); localStorage.clear(); });

const box = name => screen.getByRole('checkbox', { name });
const button = name => screen.getByRole('button', { name });
const count = () => screen.getByRole('status').textContent;
const start = () => { render(<App />); return userEvent.setup(); };

test('Enter adds a trimmed job and ignores an empty one', async () => {
  const user = start();
  await user.type(screen.getByLabelText('New job'), '  Fill the water tank  {Enter}   {Enter}');
  expect(box('Fill the water tank')).toBeTruthy();
  expect(screen.getAllByRole('checkbox')).toHaveLength(5);
  expect(count()).toBe('4 jobs left');
});

test('delete moves the focus to the next, the previous, then the field', async () => {
  const user = start();
  await user.click(button('Delete Buy a gas bottle'));
  expect(document.activeElement).toBe(box('Grease the stern gland'));
  await user.click(button('Delete Grease the stern gland'));
  expect(document.activeElement).toBe(box('Pack life jackets'));
  await user.click(button('Delete Pack life jackets'));
  await user.click(button('Delete Fit the new bilge pump'));
  expect(document.activeElement).toBe(screen.getByLabelText('New job'));
  expect(screen.getByText('The list is empty. Add the first job.')).toBeTruthy();
});

test('ticking under Active keeps the focus in the list', async () => {
  const user = start();
  await user.click(button('Active'));
  await user.click(box('Fit the new bilge pump'));
  expect(screen.queryByRole('checkbox', { name: 'Fit the new bilge pump' })).toBeNull();
  expect(document.activeElement).toBe(box('Pack life jackets'));
  expect(count()).toBe('2 jobs left');
});

test('Enter saves, Escape restores, and the focus returns to Edit', async () => {
  const user = start();
  await user.click(button('Edit Pack life jackets'));
  await user.keyboard(' x 4{Enter}');
  expect(document.activeElement).toBe(button('Edit Pack life jackets x 4'));
  await user.keyboard('{Enter}');
  await user.keyboard(' wrong{Escape}');
  expect(document.activeElement).toBe(button('Edit Pack life jackets x 4'));
});

test('leaving the field saves; Enter during composition does not', async () => {
  const user = start();
  await user.click(button('Edit Pack life jackets'));
  const input = screen.getByLabelText('New text for Pack life jackets');
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
  expect(input.isConnected).toBe(true);
  await user.keyboard('!');
  await user.click(screen.getByLabelText('New job'));
  expect(box('Pack life jackets!')).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByLabelText('New job'));
});

test('the list comes back, and damaged storage does no harm', async () => {
  const user = start();
  await user.click(box('Pack life jackets'));
  cleanup();
  render(<App />);
  expect(box('Pack life jackets').checked).toBe(true);
  cleanup();
  localStorage.setItem('kingfisher-list', '{oops');
  render(<App />);
  expect(count()).toBe('3 jobs left');
});`,
        notes: [
          'All six tests passed with Vitest 5 and React 19.3.1 in jsdom, also with Strict Mode switched on. Adding, editing and deleting were also tried with real key presses in Chrome.',
          'The Escape test would not notice that the text was saved by mistake if it only looked at the focus. It finds the button by its whole name, which contains the text.',
          'The composition test sends a made-up event. It proves the check in the code, not the behaviour of a real input method.'
        ] },
      { label: 'useStoredItems.js: when a server renders first', lang: 'js',
        code: `// useStoredItems.js: the same list when a server renders the page first
import { useEffect, useReducer, useState } from 'react';
import { itemsReducer, load, save } from './TodoList';

export function useStoredItems(initialItems) {
  const [items, dispatch] = useReducer(itemsReducer, initialItems);
  const [ready, setReady] = useState(false);

  // effects run only in the browser, after the first render
  useEffect(() => {
    dispatch({ type: 'loaded', items: load(initialItems) });
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) save(items);     // never write before we have read
  }, [items, ready]);

  return [items, dispatch, ready];
}`,
        notes: [
          'In the component above, the start function reads the store. On a server there is no store, so the server would draw the starting list and the browser the stored one. React reports that as a hydration error.',
          'Here both sides draw the starting list first. The effect then reads, and the list changes once.',
          'The `ready` flag is the usual missing piece. Without it, the first save would write the starting list over the stored one. Use `ready` to hide the list or to show "loading" if the jump disturbs.',
          'It was tried by rendering to a string and then hydrating in jsdom: the stored list appeared, with no hydration error.'
        ] }
    ],
    demos: [
      {
        title: 'The list of the Kingfisher',
        intro: 'The same rules in plain JavaScript. Use only the keyboard if you like: Tab, Space on a checkbox, Enter on a button. The line under the list says where the focus went. Nothing is stored.',
        markup: `<div class="demo-controls"><label class="td-field">New job <input type="text" class="td-new"></label><button type="button" class="td-add">Add</button></div>
          <div class="demo-stage"><div class="td-filters" role="group" aria-label="Show"></div><ul class="td-list"></ul><p class="td-empty"></p><p class="td-count" role="status"></p></div><p class="demo-readout td-read" aria-live="polite"></p>`,
        css: '.td-filters button{margin:0 6px 0 0}.td-filters [aria-pressed="true"]{font-weight:700;text-decoration:underline}.td-list{list-style:none;padding:0}.td-list li{display:flex;align-items:center;gap:8px;min-height:44px}.td-list label{flex:1;overflow-wrap:anywhere}.td-list input:checked+label{text-decoration:line-through}.td-list input[type="text"]{flex:1;min-width:0}',
        js(root, G) {
          const $ = s => root.querySelector(s), uid = 'td' + Math.random().toString(36).slice(2, 7);
          let items = [['pump', 'Fit the new bilge pump', false], ['jackets', 'Pack life jackets', false], ['gas', 'Buy a gas bottle', true], ['gland', 'Grease the stern gland', false]].map(([id, text, done]) => ({ id, text, done }));
          let filter = 'all', editing = null, n = 0;
          const FILTERS = { all: ['All', () => true, 'The list is empty. Add the first job.'], active: ['Active', i => !i.done, 'Nothing left to do.'], done: ['Done', i => i.done, 'Nothing is done yet.'] };
          const visible = () => items.filter(FILTERS[filter][1]);
          const el = (part, id) => document.getElementById(uid + part + id);
          const say = t => G.put($('.td-read'), t);
          function draw() {
            G.put($('.td-list'), visible().map(item => {
              if (editing === item.id) return G.el('li', {}, editor(item));
              return G.el('li', {},
                G.el('input', { type: 'checkbox', id: uid + 'box' + item.id, checked: item.done, onchange: () => change(item.id, 'toggle') }),
                G.el('label', { for: uid + 'box' + item.id }, item.text),
                G.el('button', { type: 'button', id: uid + 'edit' + item.id, 'aria-label': 'Edit ' + item.text, onclick: () => { editing = item.id; draw(); const f = el('field', item.id); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } say('Editing. Enter saves, Escape cancels.'); } }, 'Edit'),
                G.el('button', { type: 'button', 'aria-label': 'Delete ' + item.text, onclick: () => change(item.id, 'delete') }, 'Delete'));
            }));
            G.put($('.td-empty'), visible().length ? '' : FILTERS[filter][2]);
            const left = items.filter(i => !i.done).length, text = left + (left === 1 ? ' job left' : ' jobs left');
            if ($('.td-count').textContent !== text) G.put($('.td-count'), text);
            [...$('.td-filters').children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === filter)));
          }
          function change(id, type) {
            const list = visible(), at = list.findIndex(i => i.id === id), next = list[at + 1] || list[at - 1];
            const after = list[at + 1] ? 'the next row' : 'the previous row';
            items = type === 'delete' ? items.filter(i => i.id !== id) : items.map(i => (i.id === id ? { ...i, done: !i.done } : i));
            draw();
            if (el('box', id)) { el('box', id).focus(); return say('The row stayed. Focus is on its checkbox.'); }
            if (next) { el('box', next.id).focus(); return say('The row left. Focus moved to ' + after + ': ' + next.text + '.'); }
            $('.td-new').focus(); say('The last visible row left. Focus moved to the New job field.');
          }
          function editor(item) {
            const field = G.el('input', { type: 'text', id: uid + 'field' + item.id, 'aria-label': 'New text for ' + item.text, value: item.text });
            let finished = false;
            function finish(value, byKey) {
              if (finished) return;
              finished = true;
              const clean = value === null ? '' : value.trim();
              if (clean) item.text = clean;
              editing = null;
              const msg = value === null ? 'Cancelled.' : clean ? 'Saved.' : 'Empty text: the old one is kept.';
              if (byKey) { draw(); if (el('edit', item.id)) el('edit', item.id).focus(); say(msg + ' Focus returned to Edit.'); }
              else setTimeout(() => { const a = document.activeElement, id = a && a.id, label = a && a.getAttribute('aria-label'); draw(); const back = (id && document.getElementById(id)) || (label && root.querySelector('[aria-label="' + CSS.escape(label) + '"]')); if (back) back.focus(); say(msg + ' Saved on leaving the field.'); }, 150);
            }
            field.addEventListener('keydown', e => {
              if (e.isComposing || e.keyCode === 229) return;
              if (e.key === 'Enter') { e.preventDefault(); finish(field.value, true); }
              if (e.key === 'Escape') finish(null, true);
            });
            field.addEventListener('blur', () => finish(field.value, false));
            return field;
          }
          function add() {
            const text = $('.td-new').value.trim();
            if (!text) return say('Nothing added: the field is empty.');
            items = [...items, { id: 'n' + (++n), text, done: false }];
            $('.td-new').value = ''; draw(); $('.td-new').focus(); say('Added ' + text + '.');
          }
          Object.entries(FILTERS).forEach(([name, f]) => $('.td-filters').appendChild(G.el('button', { type: 'button', 'data-f': name, onclick: () => { filter = name; draw(); say('Showing ' + f[0] + '.'); } }, f[0])));
          $('.td-add').addEventListener('click', add);
          $('.td-new').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); add(); } });
          draw(); say('Four jobs, one done.');
        },
        read: 'Choose Active and tick a job: the row leaves and the focus moves to a neighbour. Edit a job and press Escape: the text stays as it was. This demo builds its rows by hand, so it needs a flag against the second "blur" call, and after leaving a field it waits a moment before it draws, so that your click still lands.'
      },
      {
        title: 'Position as key, or id as key',
        intro: 'Each row keeps a note that only the row itself knows, like an uncontrolled input. Type notes, delete the first row, and compare. The demo imitates the way React matches rows by key.',
        markup: `<div class="demo-controls"><label>Key <select class="ky-mode"><option value="index">the position</option><option value="id">the id</option></select></label><button type="button" class="ky-del">Delete the first row</button><button type="button" class="ky-reset">Restore</button></div>
          <div class="demo-stage"><ul class="ky-list"></ul></div><p class="demo-readout ky-read" aria-live="polite"></p>`,
        css: '.ky-list{list-style:none;padding:0;margin:0}.ky-list li{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-height:44px}.ky-list span{min-width:12em}',
        js(root, G) {
          const $ = s => root.querySelector(s), ALL = [['pump', 'Fit the new bilge pump', 'ask Sam'], ['jackets', 'Pack life jackets', 'size L'], ['gas', 'Buy a gas bottle', 'full one']];
          let items, rows;
          const keyOf = (item, i) => ($('.ky-mode').value === 'index' ? String(i) : item[0]);
          function render() {
            const next = new Map();
            items.forEach((item, i) => {
              const key = keyOf(item, i);
              let row = rows.get(key);
              if (!row) {
                const title = G.el('span', {}), input = G.el('input', { type: 'text', value: item[2] });
                row = { li: G.el('li', {}, title, G.el('label', {}, 'note ', input)), title, input };
              }
              G.put(row.title, item[1]);
              next.set(key, row);
            });
            rows = next;
            G.put($('.ky-list'), [...rows.values()].map(r => r.li));
          }
          function reset() { items = ALL.slice(); rows = new Map(); G.clear($('.ky-list')); $('.ky-del').disabled = false; render(); G.put($('.ky-read'), 'Three rows, each with its own note.'); }
          $('.ky-del').addEventListener('click', () => {
            const gone = items.shift(); render(); $('.ky-del').disabled = !items.length;
            const first = items[0];
            if (!first) return G.put($('.ky-read'), 'No rows left.');
            const note = rows.values().next().value.input.value;
            G.put($('.ky-read'), 'Deleted "' + gone[1] + '". Next to "' + first[1] + '" the note now says "' + note + '".' + ($('.ky-mode').value === 'index' ? ' The note belongs to the position.' : ' The note stayed with its job.'));
          });
          $('.ky-mode').addEventListener('change', reset);
          $('.ky-reset').addEventListener('click', reset);
          reset();
        },
        read: 'With the position as key, "Pack life jackets" gets the note "ask Sam", which was written for the pump. With the id as key it keeps "size L". The job titles are right in both cases, and that is why this fault is easy to miss.'
      }
    ],
    mistakes: [
      { wrong: 'I keep the filtered list in its own state.', right: 'Work it out from the items and the filter during the render.' },
      { wrong: 'I `push` the new item and set the same array.', right: 'React may see no change. Return `[...items, item]`.' },
      { wrong: 'The position is fine as a key.', right: 'After a delete, the memory of one row moves to another. Use the id.' },
      { wrong: 'I listen for Enter on the new job field.', right: 'A form with `onSubmit` handles Enter and the button in one place.' },
      { wrong: 'Any Enter in the edit field saves.', right: 'Not while an input method is composing. Check `isComposing`.' },
      { wrong: 'After delete, the browser puts the focus somewhere sensible.', right: 'It goes to the body. Move it to a neighbour or to the field.' },
      { wrong: '`localStorage` always works.', right: 'It can be blocked, full or damaged, and a server has none. Guard the read and the write.' }
    ],
    say: [
      'The state is the array of items, each with an id, text and done, plus the filter. The visible rows and the count are worked out during the render. Changes go through a small reducer, so they are in one place and easy to test.',
      'Adding is a form, so Enter works; I trim and ignore empty text. Keys are ids made in the handler, with a fallback because randomUUID needs a secure context.',
      'In edit mode Enter and leaving the field save, Escape cancels, and I ignore Enter during composition. After Enter or Escape the focus returns to Edit.',
      'When a row leaves the screen I move the focus to the next checkbox, else the previous one, else the new job field. The count is a status region, each button names its job, and I save to localStorage with guards.'
    ],
    follow: [
      ['Why a reducer and not several `useState` calls?', 'The four changes all work on one array, so one function keeps them together. It has no React in it, and I can test it with plain objects. With only add and remove, `useState` with functional updates would be enough, and I would not add the ceremony.'],
      ['Why is the id made outside the reducer?', 'A reducer should give the same result for the same input. React may call it twice in development to find side effects. An id made inside would differ between the calls. So the handler makes it and puts it in the action.'],
      ['How would you keep two browser windows equal?', 'The `storage` event fires in the **other** windows of the same site when the store changes. I would listen, read again and replace the list. Two edits at the same moment can still overwrite each other, so for real shared work I need a server.'],
      ['Why move the focus to a checkbox and not to the next Delete button?', 'A held or repeated Enter on Delete would remove job after job. The checkbox is safe: the worst that Space can do there is a tick that is easy to undo. It also reads out the name of the job, so the user knows where they are.'],
      ['Where would you put optimistic updates?', 'Around the dispatch. I would show the change at once, send it, and on failure dispatch the reverse action and say what happened. React also has `useOptimistic` for work done in Actions. The reducer itself stays unchanged.']
    ],
    quiz: [
      ['The four starting jobs are shown and the crew tick "Pack life jackets". What does the count say?', '"2 jobs left". Three were open, one of them is now done.'],
      ['Filter Done, with only "Buy a gas bottle" done. The crew untick it. Where does the focus go?', 'To the New job field, because no visible row is left. The list shows "Nothing is done yet."'],
      ['All jobs are shown and the last row, "Grease the stern gland", is deleted. Where is the focus?', 'On the checkbox of "Buy a gas bottle", the row before it.'],
      ['A colleague empties the edit field and presses Enter. What happens?', 'The old text stays, edit mode ends and the focus returns to Edit.'],
      ['On a phone, over `http://192.168.1.20`, the app uses only `crypto.randomUUID()`. What happens on Add?', 'It throws, because the function is missing outside a secure context. A fallback or HTTPS is needed.'],
      ['Why can a checkbox list with index keys still look right after a delete?', 'Because `checked` comes from the data on each render. State inside the row, such as a note or a draft, is what moves to the wrong item.'],
      ['With server rendering, what goes wrong without the `ready` flag?', 'The first save writes the starting list into the store before the stored list has been used, so it can be lost.']
    ],
    takeaways: [
      'Store the items and the filter; work out the rest.',
      'Change data only by returning new arrays and objects.',
      'Use an id that stays as the key; make it in the handler.',
      'A form gives you Enter for free; trim before you add.',
      'Enter and blur save, Escape cancels, composition is ignored.',
      'When a row leaves, move the focus: next, previous, field.',
      'Name each button with its job and announce the count only.',
      'Storage can fail, and a server has none.'
    ],
    related: ['refactor-form-usereducer', 'virtual-dom-reconciliation-keys', 'accordion', 'tabs-widget', 'accessibility-basics'],
    staff: [
      'Keep the reducer free of React and of random values.',
      'Offer undo in place of a confirm question.',
      'Treat stored text as input: check its shape before you use it.',
      'Write tests that assert where the focus is.'
    ],
    sources: [
      ['React Docs: extracting state logic into a reducer', 'https://react.dev/learn/extracting-state-logic-into-a-reducer'],
      ['React Docs: rendering lists and keys', 'https://react.dev/learn/rendering-lists'],
      ['React Docs: flushSync', 'https://react.dev/reference/react-dom/flushSync'],
      ['MDN: crypto.randomUUID()', 'https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID'],
      ['MDN: keydown events with an input method editor', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event'],
      ['MDN: localStorage and its exceptions', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage'],
      ['MDN: the storage event', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event'],
      ['HTML Standard: implicit submission', 'https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission']
    ],
    portal: {
      good: [
        'State: items and filter; derive visible rows and the count. A reducer with immutable updates; ids made in the handler and used as keys.',
        'Form for adding; Enter and blur save, Escape cancels, composition ignored; move the focus when a row leaves; guard `localStorage`.'
      ],
      code: { lang: 'jsx', tags: ['react', 'useReducer', 'machine coding'], src: "const neighbour = visible[at + 1] ?? visible[at - 1];\nflushSync(() => dispatch({ type: 'deleted', id }));\n(neighbour ? el('box', neighbour.id) : field.current).focus();" }
    }
  });
})();
