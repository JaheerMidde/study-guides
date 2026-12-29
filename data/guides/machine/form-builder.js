(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('form-builder', {
    schema: 3,
    id: 'form-builder',
    track: 'machine',
    order: 37,
    verified: '2026-12-29',
    level: 'Hard',
    title: 'Build a form builder: edit, sort and preview fields',
    concepts: ['react', 'useReducer', 'schema', 'dynamic forms', 'machine coding'],
    build: { time: '75 min', needs: ['Add, edit, move and delete fields: text, choice, checkbox', 'A live preview that is a real form', 'Rules such as "required" work in the preview', 'Save and load the form as JSON'], hints: ['Describe a form as data: an array of objects such as `{ id, type, label, required, options }`.', 'Write a table from type to component. Preview and editor both look up the type there.', 'Put add, change, move and remove into one reducer. Every action names a field by its `id`.'] },
    goal: 'After this guide you can build an editor whose result is data, and a second component that makes a working form out of these data.',
    ask: ['How do you describe a **form as data**?', 'How do you add a **new type** without touching ten places?', 'How do you **move** a field with the keyboard?', 'What happens to **answers** when a field is changed or removed?'],
    plain: 'Tools such as Google Forms let you put together a form: add a question, make it required, move it up. The hard part is not the page. It is the decision how a form is described, so that editor, preview, saving and checking all use the same description.',
    start: {
      know: 'You know `useReducer`, controlled inputs, lists with keys, and forms with `FormData`.',
      need: 'Divide the task into three parts from the beginning: the **description** (data), the **editor** that changes it, and the **renderer** that makes a form out of it. In 75 minutes you can finish all three, if you begin with the first.'
    },
    words: [
      ['Schema', 'A description of data by data: which fields exist, which type they have, which rules apply.'], ['Schema-driven form', 'The form is generated from the schema and not written by hand.'], ['Registry', 'A table from a type to its component and its default values.'], ['Renderer', 'The component that turns the schema into real fields.'], ['Discriminated union', 'Several shapes of an object that differ in one field, here `type`.'], ['Migration', 'Converting stored data from an old form into the new one.'], ['Stable id', 'An id that a field keeps for its whole life, whatever happens to its label or position.']
    ],
    big: [
      { figure: 'parts' },
      { lines: { title: 'A form as data', lang: 'js', rows: [
        ['{', 'One field:'],
        ["  id: 'f1',", 'Stays the same for ever. The answers are stored under it.'],
        ["  type: 'choice',", 'Decides which component is used.'],
        ["  label: 'Size',", 'May be changed at any time.'],
        ['  required: true,', 'A rule.'],
        ["  options: ['S', 'M', 'L']", 'Only for this type.'],
        ['}', 'A form is an array of these. The order in the array is the order on the page.']
      ] } }
    ],
    lesson: [
      { title: 'The schema', body: [
        { word: ['Schema', 'It must survive JSON: no functions, no components, no `Date`. Then you can save it, send it and compare two versions.'] },
        { word: ['Stable id', 'If the answers were stored under the label, every correction of a typing mistake would lose them.'] },
        { word: ['Discriminated union', 'In TypeScript: `type Field = TextField | ChoiceField | CheckField`. After `if (field.type === "choice")`, the compiler knows that `options` exists.'] },
        { think: { q: 'Why not give the options ids as well?', a: 'For a real product you should: if "Large" becomes "L", old answers still say "Large". In the interview, plain texts save time. Say that you know the problem, and go on.' } }
      ] },
      { title: 'The registry', body: [
        { word: ['Registry', 'One object, `TYPES`. Whoever wants to add a type "date" adds one entry, and changes nothing else.'] },
        { lines: { title: 'One entry', lang: 'jsx', rows: [
          ['choice: {', 'The key is the `type` of the schema.'],
          ["  name: 'Choice',", 'For the button "Add choice".'],
          ["  create: () => ({ options: ['Option 1', 'Option 2'] }),", 'Default values for this type.'],
          ['  Input: ({ field, ...props }) => (', 'The real field in the preview.'],
          ['    <select {...props}>…</select>', 'It gets `id`, `name` and `required` like every other one.']
        ] } },
        { think: { q: 'What would the code look like without the table?', a: 'A `switch (field.type)` in the preview, another one in the editor, a third one for the default values and a fourth one for the check. With each new type you have to find all four. If you forget one, you notice it only on the page.' } }
      ] },
      { title: 'The reducer', body: [
        'All changes of the schema are pure functions of an array.',
        { play: { id: 'reduce', title: 'Try it: move', task: 'Move `b` down twice. What happens at the end of the list? Then add an action `duplicate`.', js: 'function reducer(fields, action) {\n  const i = fields.findIndex(f => f.id === action.id);\n  switch (action.type) {\n    case \'add\': return [...fields, action.field];\n    case \'change\': return fields.map(f => f.id === action.id ? { ...f, ...action.patch } : f);\n    case \'remove\': return fields.filter(f => f.id !== action.id);\n    case \'move\': {\n      const to = i + action.by;\n      if (i < 0 || to < 0 || to >= fields.length) return fields;\n      const next = [...fields];\n      next.splice(to, 0, ...next.splice(i, 1));\n      return next;\n    }\n    default: return fields;\n  }\n}\nlet f = [\'a\', \'b\', \'c\'].map(id => ({ id, label: id.toUpperCase() }));\nf = reducer(f, { type: \'move\', id: \'c\', by: -1 });\nconsole.log(f.map(x => x.id));\nf = reducer(f, { type: \'move\', id: \'a\', by: -1 });\nconsole.log(f.map(x => x.id));\nf = reducer(f, { type: \'change\', id: \'b\', patch: { label: \'New\' } });\nconsole.log(f.map(x => x.label));' } },
        { think: { q: 'How does the line with two `splice` calls work?', a: 'The inner one removes one element at `i` and returns it in an array. The outer one inserts it at `to`. JavaScript evaluates the arguments first, so the removal happens before the insertion. `next` is a copy, so the state is not changed.' } }
      ] },
      { title: 'The editor', body: [
        'One card per field: label, a checkbox "Required", for choices the options as a text with one option per line, and the buttons "Up", "Down" and "Delete".',
        { ordered: ['**`key={field.id}`**, never the index. Otherwise the cursor jumps into another field after moving.', '**Names for the buttons:** "Move Size up", because there are ten buttons with an arrow.', '**After moving**, the focus stays on the button, since React moves the DOM node with the same key.', '**After deleting**, set the focus on the next card or on the heading.'] },
        { think: { q: 'The options are edited in a textarea, one per line. When do you turn the text into an array?', a: 'If you remove empty lines with each key press, nobody can begin a new line: the line break disappears at once. So store the text split at line breaks as it is, and remove empty options only when rendering the preview and when saving.' } }
      ] },
      { title: 'The preview', body: [
        { word: ['Renderer', 'It gets only the schema. It does not know the editor, so the published form can use the same component.'] },
        { word: ['Schema-driven form', 'For each field it looks up `TYPES[field.type].Input`, and wraps it with a label and an error.'] },
        { play: { id: 'validate', title: 'Try it: check answers with the schema', task: 'Add a rule `maxLength` for texts to the schema and to the check.', js: 'const schema = [\n  { id: \'f1\', type: \'text\', label: \'Name\', required: true },\n  { id: \'f2\', type: \'choice\', label: \'Size\', required: true, options: [\'S\', \'M\'] },\n  { id: \'f3\', type: \'check\', label: \'News\', required: false }\n];\nfunction validate(schema, answers) {\n  const errors = {};\n  for (const field of schema) {\n    const value = answers[field.id];\n    if (field.required && (value === undefined || value.trim() === \'\')) errors[field.id] = \'Fill in "\' + field.label + \'".\';\n    else if (field.type === \'choice\' && value && !field.options.includes(value)) errors[field.id] = \'Choose one of the options.\';\n  }\n  return errors;\n}\nconsole.log(validate(schema, { f1: \' \', f2: \'XL\' }));\nconsole.log(validate(schema, { f1: \'Asha\', f2: \'M\' }));' } },
        { think: { q: 'Which part of the program should also run this check?', a: 'The server. It has the same schema and can run the same function. This is a great advantage of describing the rules as data: browser and server cannot disagree.' } }
      ] },
      { title: 'Saving, and old versions', body: [
        { word: ['Migration', 'Next year, `required` becomes `rules: { required }`. Forms that were saved before must still open.'] },
        { stepper: 'version' },
        'So store the version together with the fields: `{ version: 1, fields: […] }`. When loading, run one function per step until the newest version is reached.',
        { think: { q: 'Somebody deletes a field that already has 200 answers. What do you do?', a: 'Never delete the answers silently. Mark the field as archived: it disappears from the form, but not from the results. Changing the type is the same case: treat it as a new field with a new id, because old answers do not fit the new type.' } }
      ] }
    ],
    deeper: [
      { title: 'Undo', body: [
        'Because every change goes through a reducer and creates a new array, undo is cheap: keep a list of the last states. Unchanged fields are shared between them, so fifty steps need little memory. Combine the letters of one word into one step, or people have to press undo thirty times.'
      ] },
      { title: 'Conditions between fields', body: [
        '"Show the address only if delivery is chosen" can also be data: `visibleIf: { field: "f2", equals: "delivery" }`. The renderer evaluates it with the current answers. Resist the wish for a small programming language. Two or three kinds of conditions cover nearly everything.'
      ] },
      { title: 'Large forms', body: [
        'With a hundred fields, each key press in a label would render everything. Wrap the cards in `memo`. The reducer returns the same object for unchanged fields, so only one card renders. The preview can use `useDeferredValue(fields)`.'
      ] },
      { title: 'Foreign schemas are input', body: [
        'If a schema comes from outside, check it before rendering: known types, a sensible number of fields, texts as texts. Never render a label as HTML, or somebody writes a script into it. React protects you here, as long as you do not use `dangerouslySetInnerHTML`.'
      ] }
    ],
    walk: [
      'The three parts in one file:',
      { code: { label: 'FormBuilder.jsx', lang: 'jsx', src: 'const TYPES = {\n  text: { name: \'text\', create: () => ({}), Input: ({ field, ...props }) => <input {...props} /> },\n  choice: {\n    name: \'choice\', create: () => ({ options: [\'Option 1\', \'Option 2\'] }),\n    Input: ({ field, ...props }) => (\n      <select {...props}>\n        <option value="">Please choose</option>\n        {field.options.filter(o => o.trim()).map(o => <option key={o}>{o}</option>)}\n      </select>\n    )\n  },\n  check: { name: \'checkbox\', create: () => ({}), Input: ({ field, ...props }) => <input type="checkbox" value="yes" {...props} /> }\n};\n\nfunction reducer(fields, action) {\n  const i = fields.findIndex(f => f.id === action.id);\n  switch (action.type) {\n    case \'add\': return [...fields, action.field];\n    case \'change\': return fields.map(f => f.id === action.id ? { ...f, ...action.patch } : f);\n    case \'remove\': return fields.filter(f => f.id !== action.id);\n    case \'move\': {\n      const to = i + action.by;\n      if (i < 0 || to < 0 || to >= fields.length) return fields;\n      const next = [...fields];\n      next.splice(to, 0, ...next.splice(i, 1));\n      return next;\n    }\n    default: return fields;\n  }\n}\n\nconst Card = memo(function Card({ field, dispatch }) {\n  const id = useId();\n  const change = patch => dispatch({ type: \'change\', id: field.id, patch });\n  return (\n    <fieldset>\n      <legend>{field.label || \'Without a label\'} ({TYPES[field.type].name})</legend>\n      <label htmlFor={id}>Label</label>\n      <input id={id} value={field.label} onChange={e => change({ label: e.target.value })} />\n      <label><input type="checkbox" checked={field.required} onChange={e => change({ required: e.target.checked })} /> Required</label>\n      {field.options && (\n        <label>Options, one per line\n          <textarea value={field.options.join(\'\\n\')} onChange={e => change({ options: e.target.value.split(\'\\n\') })} />\n        </label>\n      )}\n      <button type="button" aria-label={\'Move \' + field.label + \' up\'} onClick={() => dispatch({ type: \'move\', id: field.id, by: -1 })}>↑</button>\n      <button type="button" aria-label={\'Move \' + field.label + \' down\'} onClick={() => dispatch({ type: \'move\', id: field.id, by: 1 })}>↓</button>\n      <button type="button" aria-label={\'Delete \' + field.label} onClick={() => dispatch({ type: \'remove\', id: field.id })}>Delete</button>\n    </fieldset>\n  );\n});\n\nfunction Preview({ fields, onSubmit }) {\n  const prefix = useId();\n  const [errors, setErrors] = useState({});\n  function submit(event) {\n    event.preventDefault();\n    const answers = Object.fromEntries(new FormData(event.currentTarget));\n    const found = {};\n    for (const f of fields) if (f.required && !answers[f.id]?.trim()) found[f.id] = \'Fill in "\' + f.label + \'".\';\n    setErrors(found);\n    if (Object.keys(found).length === 0) onSubmit(answers);\n  }\n  return (\n    <form onSubmit={submit} noValidate>\n      {fields.map(field => {\n        const { Input } = TYPES[field.type];\n        const id = prefix + field.id, error = errors[field.id];\n        return (\n          <p key={field.id}>\n            <label htmlFor={id}>{field.label}{field.required && \' (required)\'}</label>{\' \'}\n            <Input field={field} id={id} name={field.id} aria-invalid={error ? true : undefined} aria-describedby={error ? id + \'-e\' : undefined} />\n            {error && <span id={id + \'-e\'}>{error}</span>}\n          </p>\n        );\n      })}\n      <button>Send</button>\n    </form>\n  );\n}\n\nfunction FormBuilder({ initial = [], onSubmit = () => {} }) {\n  const [fields, dispatch] = useReducer(reducer, initial);\n  const add = type => dispatch({\n    type: \'add\',\n    field: { id: crypto.randomUUID(), type, label: \'New question\', required: false, ...TYPES[type].create() }\n  });\n  return (\n    <div className="builder">\n      <section aria-label="Editor">\n        {fields.map(field => <Card key={field.id} field={field} dispatch={dispatch} />)}\n        {Object.keys(TYPES).map(type => <button key={type} type="button" onClick={() => add(type)}>Add {TYPES[type].name}</button>)}\n      </section>\n      <section aria-label="Preview"><Preview fields={fields} onSubmit={onSubmit} /></section>\n      <details><summary>JSON</summary><pre>{JSON.stringify({ version: 1, fields }, null, 2)}</pre></details>\n    </div>\n  );\n}', notes: ['**`TYPES`** is the only place that knows the types.', '**`dispatch` is stable**, so `memo` on `Card` works: only the changed card renders.', '**The answers belong to the preview**, uncontrolled and separate from the schema.', '**`answers[f.id]?.trim()`**: an unticked checkbox is missing in `FormData`, so it is `undefined`.', '**The JSON at the end** shows at once what is saved. In an interview this is also the best way to find mistakes.'] } }
    ],
    mistakes: [
      { wrong: 'JSX or functions in the schema.', right: 'Only data that survive JSON.' },
      { wrong: 'The label or the index as the key for answers.', right: 'A stable id.' },
      { wrong: 'A `switch` over the type in every component.', right: 'One registry.' },
      { wrong: 'Only dragging for sorting.', right: 'Buttons up and down first, dragging in addition.' },
      { wrong: 'Beginning with drag and drop.', right: 'Schema, reducer, preview, editor. Dragging last, if there is time.' }
    ],
    say: [
      'I split it into three parts: a schema that is plain JSON, an editor that changes it, and a renderer that turns it into a real form.',
      'Each field has a stable id, a type, a label and rules. Types live in a registry with their component and defaults, so a new type is one entry.',
      'All edits go through a reducer: add, change, move and remove by id. That gives me undo and simple tests for free.',
      'I would first build moving with buttons, then add drag and drop. For real use, the schema needs a version and migrations, and the server validates with the same schema.'
    ],
    follow: [
      ['How do you save?', 'Automatically, about a second after the last change, with the version number that I loaded. If the server has a newer one, it answers 409, and I show both versions instead of overwriting.'],
      ['How would several people edit at the same time?', 'Then a move by index is dangerous. I would describe changes as "field a after field b", and send single operations. A library such as Yjs does the merging.'],
      ['How do you test the renderer?', 'With one schema that contains every type. I fill in the fields by their labels, send, and compare the answers. A second test uses an unknown type: it must show a notice and not crash.'],
      ['Would you use JSON Schema?', 'If other systems have to read the description, yes, because it is a standard with ready-made validators. It describes data and not the look, so I would still need a second part for order and labels.']
    ],
    quiz: [
      ['Which three parts does the program have?', 'Schema, editor and renderer.'],
      ['Under which key are answers stored?', 'Under the stable id of the field.'],
      ['What does a new type need?', 'One entry in the registry.'],
      ['Why are empty options kept while typing?', 'Otherwise nobody could begin a new line.'],
      ['Why does the saved form carry a version?', 'So that old forms can be converted later.'],
      ['Which component holds the answers?', 'The preview, not the editor.']
    ],
    takeaways: [
      'First the data, then the page.',
      'Stable ids for everything that has answers.',
      'One registry for the types.',
      'One reducer for all changes.',
      'Version what you save.'
    ],
    figures: [
      { id: 'parts', viewBox: '0 0 360 170', title: 'The schema stands in the middle', desc: 'Editor changes the schema; preview, check, storage and server read it.', caption: 'Only the editor writes. All others read the same description.',
        svg: `${B(4, 60, 90, 46, 'f-yellow', 'editor')}${A('M96 83 H130')}${B(134, 52, 92, 62, 'f-green', 'schema', 'JSON')}${A('M228 70 L254 32')}${A('M228 83 H254')}${A('M228 96 L254 134')}${B(258, 8, 98, 42, 'f-blue', 'preview')}${B(258, 62, 98, 42, 'f-blue', 'check')}${B(258, 116, 98, 42, 'f-blue', 'storage')}` }
    ],
    steppers: [
      { id: 'version', viewBox: '0 0 360 120', title: 'Opening an old form', desc: 'Stored version 1, step 1 to 2, step 2 to 3, then the editor opens.',
        svg: frames([[0, 'The stored form has version 1. The program knows version 3.'], [1, 'The first step makes version 2 out of version 1.'], [2, 'The second step makes version 3 out of version 2. Each step is a small pure function.'], [3, 'Now the editor can open it. When it is saved, it is stored as version 3.']].map(([n, t]) => [t, `${['v1', 'v2', 'v3', 'editor'].map((s, i) => B(6 + i * 90, 36, 74, 46, i === n ? 'f-yellow' : i < n ? 'f-green' : 'f-grey', s) + (i < 3 ? A(`M${82 + i * 90} 59 H${94 + i * 90}`) : '')).join('')}`])) }
    ],
    demos: [],
    prereqs: [['multi-step-form-wizard', 'a form with several parts'], ['refactor-form-usereducer', 'a reducer for a form'], ['kanban-board', 'moving things in a list'], ['contact-form', 'labels, errors and sending']],
    related: ['multi-step-form-wizard', 'kanban-board', 'contact-form', 'component-api-design', 'plugin-pipeline'],
    staff: ['Spend the first ten minutes on the schema, aloud.', 'Discuss what happens to existing answers. Few candidates think of it.', 'Offer a cut: three types, no conditions, no dragging.'],
    sources: [
      ['React: useReducer', 'https://react.dev/reference/react/useReducer'],
      ['JSON Schema: Getting started', 'https://json-schema.org/learn/getting-started-step-by-step'],
      ['TypeScript: Discriminated unions', 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions']
    ],
    portal: { good: ['A form is plain JSON: an array of `{ id, type, label, required, … }` with stable ids. A registry maps each type to its component and defaults; one reducer adds, changes, moves and removes by id.', 'The renderer gets only the schema, so preview and published form are the same, and browser and server validate with it. Store a version, and move with buttons before adding drag and drop.'], code: { lang: 'jsx', tags: ['react', 'schema', 'machine coding'], src: 'const TYPES = { text: { Input: TextInput, create: () => ({}) }, choice: { Input: Choice, create: () => ({ options: [] }) } };\nfunction Preview({ fields }) {\n  return fields.map(field => {\n    const { Input } = TYPES[field.type];\n    return <p key={field.id}><label htmlFor={field.id}>{field.label}</label><Input id={field.id} name={field.id} field={field} /></p>;\n  });\n}\n// reducer: change by id, share everything else\ncase \'change\': return fields.map(f => f.id === action.id ? { ...f, ...action.patch } : f);' } }
  });
})();
