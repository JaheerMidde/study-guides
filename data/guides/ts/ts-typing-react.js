(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the four props of the list. done = how many are filled in, t = what T is by then.
  const props = ['items', 'getKey', 'children', 'onSelect'];
  const fr = (vals, t, note, k = 'd-dim') => `${B(12, 30, 170, 96, t === '?' ? 'f-grey' : 'f-green', ['T', 'd-dim d-small'], [t, 'd-bold'])}${A('M182 78 H224')}${props.map((p, i) => { const v = vals[i]; return `${B(228, 10 + i * 36, 480, 30, !v ? 'f-grey' : v[1] === 'bad' ? 'f-red' : 'f-green')}${T(240, 30 + i * 36, p, 'd-mono d-small d-bold')}${T(332, 30 + i * 36, v ? v[0] : '', M)}`; }).join('')}${T(360, 178, note, k + ' d-mid')}`;

  registerGuide('ts-typing-react', {
    schema: 2,
    id: 'ts-typing-react', track: 'ts', order: 4, level: 'Hard',
    title: 'Typing React: props, generic components, polymorphic components and hooks',
    concepts: ['typescript', 'react', 'props', 'generics', 'polymorphic components', 'hooks'],
    verified: '2026-12-25',
    goal: 'An archery club has one list component for archers and one for bows. They are the same, except for the types. Then somebody makes one list for both with `any`, and a week later a page shows an empty button in place of every name. By the end of this guide you will be able to type props so that a component is easy to use correctly, write one list that knows what is in it, let a text be a label or a link with the right attributes, type the hooks that need help, and say which mistakes TypeScript will not find.',
    question: ['Typing React: props, generic components, polymorphic components and hooks.'],
    ask: [
      'How do you type **props**, with children and event handlers, and how does your `Button` accept everything that a normal `<button>` accepts?',
      'How do you write a **list** that works for any kind of item and still knows its type?',
      'How do you type a component whose **element** can be chosen with `as`?',
      'Which **hooks** need a type from you, and how do you type a context that may be missing?'
    ],
    plain: 'A component is a function, and its props are the arguments. How do you describe them so that the editor helps the next person, and a wrong use turns red before anybody opens the page?',
    expects: [
      'That you write little: TypeScript **infers** most of it, and you know where it cannot.',
      'That you build on the types of the **native elements** instead of copying them.',
      'That a generic component connects its props: the type of the items decides the rest.',
      'That you use **unions** so that a wrong combination of props cannot be written.',
      'That you know the **limits**: types are gone when the program runs.'
    ],
    words: [
      ['Props', 'The arguments of a component, as one object.'],
      ['Infer', 'TypeScript finds out a type by itself, from the values that it sees.'],
      ['`ReactNode`', 'Everything that React can show: text, numbers, elements, lists of them, and nothing.'],
      ['`ReactElement`', 'Only the result of JSX. A plain text is not one.'],
      ['`ComponentProps<\'button\'>`', 'The type of all props of a native button. It also works for your own components.'],
      ['Generic', 'A function or component with a type as a parameter, usually called `T`.'],
      ['Union', 'One of several types: `\'plain\' | \'strong\'`.'],
      ['Discriminated union', 'A union of objects in which one field tells you which one it is.'],
      ['Polymorphic component', 'A component that can appear as different elements, chosen with a prop such as `as`.'],
      ['`ElementType`', 'Everything that can stand after `<`: a name such as `\'a\'`, or a component.'],
      ['`Omit<A, B>`', 'The type A without the fields B.'],
      ['`never`', 'The type without any value. A field with it cannot be filled in.'],
      ['Ref', 'An object, or a function, that gives you the real element of the page.'],
      ['Assertion, `as`', 'You tell TypeScript what a type is, and it believes you without a check. This is another `as` than the prop.']
    ],
    prereqs: [['ts-generics-utility', 'generics and types such as Omit'], ['ts-narrowing-unions', 'discriminated unions'], ['react-context-rerenders', 'what a context is for']],
    analogy: {
      title: 'the order form for a bow',
      paras: [
        'At the Greenwood club, Ilse orders bows with a form. On a bad form there is one large box, "your wishes". Everything can be written there, and the workshop rings back three times. On a good form there are fields. The length is a number. The hand is left or right, to tick. If you tick "left", the field for right-handed grips is grey.',
        'Types for props are such a form. The best ones do not say "wrong!" very often. They make it hard to write something wrong in the first place. But a form does not check whether the parcel that arrives contains a bow. For that, somebody has to open it.'
      ]
    },
    figures: [
      {
        id: 'button', viewBox: '0 0 720 238', title: 'Your button is a native button plus one field',
        desc: 'ComponentProps of button gives disabled, type, onClick, aria-label, ref and hundreds more. You add tone with plain or strong. Together they are the ButtonProps. In the component, tone and className are taken out, and the rest is passed to the native button.',
        caption: 'You write **one** field. Everything else comes from the types of React and stays up to date by itself.',
        svg: `${B(12, 22, 268, 92, 'f-blue', ["ComponentProps&lt;'button'&gt;", M], ['disabled, type, onClick, ref,', R], ['all aria attributes, and more', R])}${T(146, 138, '+', 'd-bold d-mid')}${B(12, 154, 268, 60, 'f-green', ["tone?: 'plain' | 'strong'", M])}
          ${A('M280 68 C330 68 330 110 372 112')}${A('M280 184 C330 184 330 134 372 130')}${B(376, 86, 150, 70, 'f-purple', ['ButtonProps', 'd-bold d-small'])}
          ${A('M526 104 C552 92 556 66 578 62')}${A('M526 138 C552 150 556 176 578 180')}${B(582, 30, 126, 62, 'f-green', ['tone', 'd-mono d-small'], ['for you', S])}${B(582, 150, 126, 62, 'f-blue', ['...rest', 'd-mono d-small'], ['for button', S])}`
      },
      {
        id: 'nodes', viewBox: '0 0 720 200', title: 'What may stand between the tags?',
        desc: 'ReactNode contains text, numbers, elements, arrays, null, undefined and booleans. ReactElement is a small part of it, only the result of JSX. If children is typed as ReactElement, a plain text gives an error.',
        caption: 'For `children`, `ReactNode` is nearly always right. With `ReactElement`, even a simple word between the tags is an error.',
        svg: `${B(12, 14, 696, 172, 'f-blue', ['', R])}${T(30, 42, 'ReactNode', 'd-bold')}${B(30, 60, 150, 50, 'f-none', ["'some text'", M])}${B(196, 60, 100, 50, 'f-none', ['42', M])}${B(30, 122, 266, 50, 'f-none', ['null, undefined, false', M])}${B(312, 60, 124, 112, 'f-none', ['[a, b, c]', M])}
          ${B(454, 32, 238, 140, 'f-green', ['ReactElement', 'd-bold'], ['&lt;b&gt;text&lt;/b&gt;', M], ['&lt;Panel /&gt;', M])}`
      },
      {
        id: 'any', viewBox: '0 0 720 226', title: 'One list, three ways to type it',
        desc: 'Two lists, one per type: safe, but everything twice. One list with any: one component, but a dot sku for an archer is not reported and the rows on the page are empty. One generic list: one component, and a dot sku for an archer is an error in the editor.',
        caption: 'The generic list is as short as the one with `any`. The only difference is the letter `T`, which **connects** the props.',
        svg: `${[['two lists', 'ArcherList, BowList', 'safe, but all twice', 'f-yellow', 'a.sku: reported'], ['one list with any', 'items: any[]', 'short, and blind', 'f-red', 'a.sku: empty rows on the page'], ['one generic list', 'items: T[]', 'short, and safe', 'f-green', 'a.sku: reported']].map(([a, b, c, k, d], i) => `${B(12, 14 + i * 70, 190, 56, 'f-grey', [a, 'd-bold d-small'], [b, M])}${A(`M202 ${42 + i * 70} H246`)}${B(250, 14 + i * 70, 178, 56, k, [c, 'd-bold d-small'])}${T(446, 47 + i * 70, d, i === 1 ? 'd-bad d-small' : R)}`).join('')}`
      },
      {
        id: 'as', viewBox: '0 0 720 232', title: 'The element decides the attributes',
        desc: 'Text with as label allows htmlFor and refuses href. Text with as a allows href and refuses htmlFor. Text with as and the component Link requires its prop to. The type E stands for the chosen element, and ComponentPropsWithoutRef of E gives its attributes.',
        caption: 'Choose the element, and the editor offers exactly **its** attributes. This works for your own components, too.',
        svg: `${T(120, 22, 'as', 'd-dim d-small d-mid')}${T(345, 22, 'allowed', 'd-dim d-small d-mid')}${T(585, 22, 'refused', 'd-dim d-small d-mid')}${[['"label"', 'htmlFor="name"', 'href="/"'], ['"a"', 'href="/rules"', 'htmlFor="name"'], ['{Link}', 'to="/rules"', 'nothing at all: to is missing']].map(([a, b, c], i) => `${B(12, 34 + i * 64, 216, 50, 'f-purple', [`&lt;Text as=${a}`, M])}${A(`M228 ${59 + i * 64} H244`)}${B(248, 34 + i * 64, 196, 50, 'f-green', [b, M])}${B(460, 34 + i * 64, 248, 50, 'f-red', [c, i === 2 ? R : M])}`).join('')}`
      },
      {
        id: 'edge', viewBox: '0 0 720 222', title: 'Where the help ends',
        desc: 'Inside the program, from props to state and events, TypeScript checks. At the border, data from the server arrives as any and is believed. Attributes with a hyphen, such as aria-lable with a typing error, are not checked. Objects that are spread may contain unknown fields.',
        caption: 'TypeScript checks what **you** wrote. What comes in from outside, it can only believe.',
        svg: `${B(250, 20, 220, 182, 'f-green', ['checked', 'd-bold'], ['props, state, events,', R], ['the union of actions,', R], ['refs, the items of a list', R])}
          ${B(12, 20, 178, 52, 'f-red', ['await res.json()', 'd-mono d-small'], ['is any', S])}${B(12, 85, 178, 52, 'f-red', ['aria-lable="Next"', 'd-mono d-small'], ['hyphen: not checked', S])}${B(12, 150, 178, 52, 'f-red', ['{...extra}', 'd-mono d-small'], ['unknown fields pass', S])}
          ${A('M190 46 H246', '-bad')}${A('M190 111 H246', '-bad')}${A('M190 176 H246', '-bad')}${A('M470 111 H526', '-good')}${B(530, 70, 178, 82, 'f-grey', ['the browser', 'd-bold d-small'], ['has no types at all', S])}`
      }
    ],
    steppers: [{
      id: 'infer', viewBox: '0 0 720 194', title: 'How the list finds out what is in it',
      desc: 'Seven frames. On the left the type T, on the right the four props items, getKey, children and onSelect. 1: nothing is known. 2: items is an array of Archer, so T becomes Archer. 3: getKey receives an Archer, a.id is fine. 4: children receives an Archer, a.name is fine. 5: onSelect receives an Archer. 6: a.sku in getKey is an error. 7: with items bows, T becomes Bow, and b.sku is right.',
      svg: `<g class="step-frame" data-caption="Step 1: somebody writes the tag PickList. The type T is still open. In the component, all four props use it: an array of T, a function that gets a T, one that shows a T, and one that is called with a T.">${fr([], '?', 'all four props share one unknown')}</g>
        <g class="step-frame" data-caption="Step 2: the prop items gets the array of archers. TypeScript compares it with an array of T and concludes: T is Archer. Nobody has to write that down.">${fr([['archers']], 'Archer', 'found out from the array')}</g>
        <g class="step-frame" data-caption="Step 3: now the function getKey is read. Its parameter a needs no type, because it must be an Archer. The editor offers id, name and bow after the dot.">${fr([['archers'], ['a => a.id']], 'Archer', 'a is an Archer, without writing it')}</g>
        <g class="step-frame" data-caption="Step 4: the same for the function between the tags. It gets an Archer and returns something that React can show.">${fr([['archers'], ['a => a.id'], ['a => a.name']], 'Archer', 'what is shown for each item')}</g>
        <g class="step-frame" data-caption="Step 5: also the click hands out an Archer, with all its fields. Nobody has to search the array by id again, and no assertion is needed.">${fr([['archers'], ['a => a.id'], ['a => a.name'], ['a => shoot(a.bow)']], 'Archer', 'the type goes in and comes out again', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: a mistake. Somebody copied the line from the list of bows and uses a.sku. The compiler reports: Property sku does not exist on type Archer. With any, the key would have been undefined on every row.">${fr([['archers'], ['a => a.sku', 'bad'], ['a => a.name'], ['a => shoot(a.bow)']], 'Archer', "Property 'sku' does not exist on type 'Archer'", 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: the same component with bows. T is now Bow, and everything else follows. Here sku is right, and it may be a number, because getKey returns what React accepts as a key.">${fr([['bows'], ['b => b.sku'], ['b => b.label'], ['b => order(b.price)']], 'Bow', 'one component, another T', 'd-good')}</g>`
    }],
    bigPicture: [
      'Think of the person who will use your component next year. They write `<Button `, and the editor makes suggestions. If the types are good, they never open your file. That is the real purpose of all this. Finding errors is the second one.',
      { figure: 'button' },
      'So the work goes in one direction: write down as little as possible, and let the types flow. From the native element to your props. From the array to the function that shows one item. From the initial value to the state. You only have to help at the places where the flow stops, and there are fewer of them than most people think.'
    ],
    stepsIntro: ['Greenwood Archery keeps its scores in a small app. Ilse, the coach, enters the arrows, and Kofi writes the components. All code here was compiled with TypeScript 7.1.2 in strict mode, with React 19.3.1 and `@types/react` 19.3.4. The messages are copied from the compiler and in a few places shortened. The correct version was also rendered to HTML on the server. It was not tried in a browser.'],
    steps: [
      {
        title: 'type the props, and only them',
        body: [
          'A component is a function, so type its argument. `function Panel({ title, note, children, onClose }: PanelProps)`. The question mark means "may be missing". Do not write a return type: TypeScript sees it.',
          { figure: 'nodes' },
          'For children, take `ReactNode`. The older `React.FC` is not needed. It types the function instead of the props, and it does not allow a generic component.',
          'Event handlers inside the JSX need no type. In `onClick={e => ...}`, `e` is known. Only if you write the function separately, it needs one: `e => e.target.value` alone gives "Parameter \'e\' implicitly has an \'any\' type". For a form, this is `React.SubmitEvent<HTMLFormElement>`.',
          'Use `e.currentTarget`. That is the element with the handler, and its type is known. `e.target` is what was clicked, perhaps an icon in the button, and in `onClick` it has no `value`.'
        ]
      },
      {
        title: 'build on the native elements',
        body: [
          'The `Button` of the club has one prop of its own, `tone`. The rest comes from `ComponentProps<\'button\'>`, and the component passes it on with `{...rest}`. So `disabled`, `aria-label` and `onClick` work at once, and `disable` gives "Did you mean \'disabled\'?".',
          'Since React 19, `ref` is an ordinary prop. It is part of `ComponentProps` and travels in the rest. `forwardRef` is no longer needed for this.',
          'Sometimes you want another meaning for a name. The field for points should call `onChange` with a number. Then the old field must go first: `Omit<ComponentProps<\'input\'>, \'value\' | \'onChange\' | \'type\'> & { ... }`. Without `Omit`, both meanings would apply at the same time, and no function fits both.'
        ]
      },
      {
        title: 'make wrong combinations impossible',
        body: [
          'A component `Action` is a link or a button. With two optional props, `href?` and `onPress?`, four combinations are allowed, and two of them are nonsense. A union allows exactly two: `{ href: string; onPress?: never } | { href?: never; onPress: () => void }`.',
          'Now both together are an error, and so is none at all: "Property \'onPress\' is missing". In the component, one check is enough. After `href !== undefined`, TypeScript knows which of the two it is.',
          'The same idea replaces groups of booleans. Instead of `isLoading`, `isError` and `data?`, write one prop with a `status`. If you find a comment such as "only together with", there is a union waiting.'
        ]
      },
      {
        title: 'write the generic list',
        body: [
          { figure: 'any' },
          '`function PickList<T>({ items, getKey, children, selected, onSelect }: PickListProps<T>)`. The `T` appears in all props, and that is the point: they talk about the same thing. If a type parameter appears only once, you do not need it.',
          { stepper: 'infer' },
          'Two things to know. In a `.tsx` file, an arrow function needs a comma, `<T,>(props) => ...`, or the compiler takes it for a tag. And `memo` loses the `T`: with `memo(PickList)`, the error was "\'a\' is of type \'unknown\'". The usual repair is an assertion, `memo(PickList) as typeof PickList`.',
          'If two props could both decide what `T` is, say which one. In a choice of two bows, `value="longbow"` was accepted, because TypeScript simply added it to the list. With `value: NoInfer<T>`, only the options decide, and the mistake was reported.'
        ]
      },
      {
        title: 'choose the element with a prop',
        body: [
          { figure: 'as' },
          'A design system has a few components such as `Text`, whose look is always the same, but which should sometimes be a label, a heading or a link. The type parameter is then the element: `E extends ElementType`. The attributes come from `ComponentPropsWithoutRef<E>`, and your own props replace those with the same name.',
          'This has a price. The error messages become long, the editor becomes slower with many such types, and inside the component a small assertion is needed, because TypeScript cannot follow the general case. Here it is the line `const Tag: ElementType = as ?? \'span\'`.',
          'So write it for two or three basic components, and nowhere else. In an app, a `LinkButton` beside the `Button` is easier to read.'
        ]
      },
      {
        title: 'help the hooks where they need it',
        body: [
          '`useState(false)` needs nothing. `useState(null)` does: it would be `null` forever. And `useState([])` is an array of nothing, "Type \'number\' is not assignable to type \'never\'". So say what may come later.',
          { table: { title: 'Hooks and their types', head: ['Hook', 'Write', 'Why'], rows: [
            ['state that is empty at first', '`useState<Archer | null>(null)`', 'the first value does not show the type'],
            ['ref for an element', '`useRef<HTMLInputElement>(null)`', 'an argument is required since React 19'],
            ['reducer', 'types for state and action at the function', '`useReducer` infers the rest'],
            ['context', '`createContext<Value | null>(null)` and a hook of your own', 'the check for null stands in one place'],
            ['your own hook with a pair', '`return [on, toggle] as const`', 'or both positions have a mixed type']
          ] } },
          'The actions of a reducer are a discriminated union. Then `dispatch({ type: \'shoot\' })` without points is an error, and "shot" gives "Did you mean \'shoot\'?". If a new action is added and the reducer returns a type, the compiler also reports the forgotten case.'
        ]
      },
      {
        title: 'know where the types end',
        body: [
          { figure: 'edge' },
          'Three mistakes came through the compiler without a word. `aria-lable` with a typing error: names with a hyphen are not checked in JSX. An object with a wrong field, passed with `{...extra}`. And data from the server: `res.json()` is `any`, and it can be returned as `Archer` without any proof.',
          'The first one is found by a lint rule for accessibility. The last one is the dangerous one. Check data at the border, with a library such as Zod, and then the type inside is a fact and not a hope.',
          { callout: { kind: 'version', paras: ['Some older advice no longer fits. The global `JSX.Element` is gone ("Cannot find namespace \'JSX\'"), it is now `React.JSX.Element`. A callback for `ref` must not return a value by accident, because React 19 takes a returned function as the clean-up. `el => map.set(\'a\', el)` is therefore an error, and with braces it is fine.'] } }
        ]
      }
    ],
    stepsAfter: ['The two old lists are gone. The new one has ten lines, and in its first week it reported a wrong field that had been in the list of bows since spring.'],
    staffIntro: 'A staff-level answer adds four points: types as an interface for a team, tests for types, speed, and when to stop.',
    staffPoints: [
      { title: 'The types are the interface of your library', body: [
        'If other teams use your components, a change of a type can break them, even if the component does the same. A new required prop is such a change, and so is a union with one value less. Write it into the change log, and offer a version in between.',
        'Export the props of each component, or let people get them with `ComponentProps<typeof Button>`. And keep internal types private, or somebody will build on them.'
      ] },
      { title: 'Test the types, not only the code', body: [
        'A generic component can lose its types after a small change, and no test turns red. So write a file with uses that **must** be errors, and mark each with `// @ts-expect-error`. If the error disappears, the compiler complains.',
        { callout: { kind: 'staff', paras: ['Four such lines protect the list of this guide: a wrong field in `getKey`, a wrong field in `children`, a missing `onSelect`, and an item of another type for `selected`.'] } }
      ] },
      { title: 'Watch the cost of clever types', body: [
        'The compiler checked this small project in about half a second. In a big one, a few polymorphic components used in thousands of places can cost more than all the rest. `tsc --extendedDiagnostics` shows the time and the number of types. Look at it when the editor becomes slow, and before that not.'
      ] },
      { title: 'Know when to stop', body: [
        'A type has to be read by people. If the props of a component need twenty lines of conditional types, the component probably does two jobs. Two simple components beat one clever type.',
        'And an assertion is not a sin if it stands in one place, has a reason beside it, and the outside of the component stays exact. `any` in the props is another matter: it spreads to everybody who uses the component.'
      ] }
    ],
    walks: [
      { label: 'props, the button, the field for points', lang: 'tsx',
        code: `type PanelProps = { title: string; note?: string; children: ReactNode; onClose?: () => void };

export function Panel({ title, note, children, onClose }: PanelProps) {
  return <section>
    <h2>{title}</h2>
    {note && <p>{note}</p>}
    {children}
    {onClose && <button type="button" onClick={onClose}>Close</button>}
  </section>;
}

type ButtonProps = ComponentProps<'button'> & { tone?: 'plain' | 'strong' };

export function Button({ tone = 'plain', className = '', ...rest }: ButtonProps) {
  return <button type="button" className={\`btn-\${tone} \${className}\`} {...rest} />;
}

type PointsProps = Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type'>
  & { value: number; onChange: (points: number) => void };

export function PointsInput({ value, onChange, ...rest }: PointsProps) {
  return <input {...rest} type="number" value={value}
    onChange={e => onChange(e.currentTarget.valueAsNumber)} />;
}

// <Panel>x</Panel>               Property 'title' is missing
// <Button tone="loud">           Type '"loud"' is not assignable to type '"plain" | "strong" | undefined'
// <Button disable>               Property 'disable' does not exist ... Did you mean 'disabled'?
// <PointsInput value="8" ...>    Type 'string' is not assignable to type 'number'`,
        notes: [
          'The order decides who wins. In `Button`, `type="button"` stands before the rest, so a caller can make it a submit button. In `PointsInput`, `type` stands after it and is fixed.',
          'If the field for points is empty, `valueAsNumber` is `NaN`. That is a number for TypeScript. The type is right, and the value still needs a check.'
        ] },
      { label: 'the generic list and the union', lang: 'tsx',
        code: `type PickListProps<T> = {
  label: string;
  items: readonly T[];
  getKey: (item: T) => Key;
  children: (item: T) => ReactNode;
  selected: T | null;
  onSelect: (item: T) => void;
};

export function PickList<T>({ label, items, getKey, children, selected, onSelect }: PickListProps<T>) {
  return <ul aria-label={label}>
    {items.map(item => <li key={getKey(item)}>
      <button type="button" aria-pressed={item === selected} onClick={() => onSelect(item)}>
        {children(item)}
      </button>
    </li>)}
  </ul>;
}

<PickList label="Archers" items={archers} getKey={a => a.id} selected={who} onSelect={setWho}>
  {a => a.name}
</PickList>
// getKey={a => a.sku}      Property 'sku' does not exist on type 'Archer'

type ActionProps = { children: ReactNode } & (
  | { href: string; onPress?: never }
  | { href?: never; onPress: () => void }
);
export function Action({ children, href, onPress }: ActionProps) {
  return href !== undefined
    ? <a href={href}>{children}</a>
    : <button type="button" onClick={onPress}>{children}</button>;
}
// <Action href="/rules" onPress={f}>    Type '() => void' is not assignable to type 'undefined'
// <Action>x</Action>                    Property 'onPress' is missing`,
        notes: [
          '`readonly T[]` promises that the list does not change the array. It accepts normal arrays and also those that are `as const`.',
          '`item === selected` compares objects. If the data is fetched again, there are new objects. Then compare with `getKey`.'
        ] },
      { label: 'the element as a prop', lang: 'tsx',
        code: `type TextProps<E extends ElementType> =
  { as?: E; muted?: boolean } & Omit<ComponentPropsWithoutRef<E>, 'as' | 'muted'>;

export function Text<E extends ElementType = 'span'>({ as, muted, ...rest }: TextProps<E>) {
  const Tag: ElementType = as ?? 'span';             // from here on, TypeScript trusts us
  return <Tag data-muted={muted || undefined} {...rest} />;
}

<Text>62 points</Text>                               // <span>62 points</span>
<Text as="label" htmlFor="name" muted>Name</Text>    // <label data-muted="true" for="name">Name</label>
<Text as="a" href="/rules">Rules</Text>              // <a href="/rules">Rules</a>
<Text as={Link} to="/rules">Rules</Text>             // your own component

// <Text as="label" href="/">      Property 'href' does not exist on type 'IntrinsicAttributes & { as?: "label" ...
// <Text as={Link}>Rules</Text>    Property 'to' is missing in type ...`,
        notes: [
          'The full message for `href` had more than 250 characters. This is part of the price, because everybody who makes a mistake has to read it.',
          'The user decides the element, but not everything is sensible. A `Text as="button"` without a type is a submit button in a form.'
        ] },
      { label: 'hooks: reducer, context, ref', lang: 'tsx',
        code: `type State = { arrows: number[]; done: boolean };
type Action = { type: 'shoot'; points: number } | { type: 'undo' } | { type: 'finish' };

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'shoot':  return { ...state, arrows: [...state.arrows, action.points] };
    case 'undo':   return { ...state, arrows: state.arrows.slice(0, -1) };
    case 'finish': return { ...state, done: true };
  }                                                  // a forgotten case: Function lacks ending return statement
}

const Sheet = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

export function SheetProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { arrows: [], done: false });
  return <Sheet value={{ state, dispatch }}>{children}</Sheet>;
}

export function useSheet() {
  const value = use(Sheet);
  if (!value) throw new Error('useSheet needs a <SheetProvider> above it');
  return value;                                      // never null from here on
}

const box = useRef<HTMLInputElement>(null);
box.current?.focus();                                // without the question mark: 'box.current' is possibly 'null'

// dispatch({ type: 'shoot' })             Property 'points' is missing
// dispatch({ type: 'shot', points: 1 })   ... Did you mean '"shoot"'?
// useRef<HTMLInputElement>()              Expected 1 arguments, but got 0.`,
        notes: [
          'Do not give the context a made-up default value just to please the compiler. Then a forgotten provider is not noticed, and the buttons do nothing.',
          'The value of the provider is a new object at each render. For a large tree, split state and dispatch into two contexts.'
        ] }
    ],
    demos: [
      {
        title: 'What does T become?',
        intro: 'Fill in the props of the list, as you would in the editor. The model answers with the messages of the compiler.',
        markup: `<div class="demo-controls"><label>items <select class="tr-items"><option value="Archer">archers</option><option value="Bow">bows</option></select></label><label>getKey <select class="tr-key"></select></label><label>children <select class="tr-child"></select></label><label><input type="checkbox" class="tr-any"> the list uses any instead of T</label></div>
          <div class="demo-stage"><p>T is <strong class="tr-t"></strong></p><p class="tr-msg"></p><p>On the page: <span class="tr-page"></span></p></div><p class="demo-readout tr-read" aria-live="polite"></p>`,
        css: '.tr-msg{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9rem;min-height:2.6em}.tr-bad{color:#ff9d9d}.tr-good{color:#7fe0a8}:root[data-theme="light"] .tr-bad{color:#a11}:root[data-theme="light"] .tr-good{color:#0a6b3d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const data = { Archer: { id: 'a1', name: 'Wren', bow: 'recurve' }, Bow: { sku: 7, label: 'Ash 62', price: 180 } }, fields = ['id', 'name', 'bow', 'sku', 'label', 'price'];
          for (const [s, first] of [['.tr-key', 'id'], ['.tr-child', 'name']]) { for (const f of fields) $(s).append(G.el('option', { value: f }, 'item.' + f)); $(s).value = first; }
          function run() {
            const t = $('.tr-items').value, any = $('.tr-any').checked, k = $('.tr-key').value, c = $('.tr-child').value, row = data[t];
            const wrong = [k, c].filter(f => !(f in row)), msg = $('.tr-msg');
            G.put($('.tr-t'), any ? 'any' : t);
            G.put(msg, any || !wrong.length ? 'No errors.' : `Property '${wrong[0]}' does not exist on type '${t}'.`);
            msg.className = 'tr-msg ' + (!any && wrong.length ? 'tr-bad' : 'tr-good');
            G.put($('.tr-page'), !any && wrong.length ? 'nothing yet, the build has stopped' : c in row ? String(row[c]) : 'undefined, so the button is empty');
            G.put($('.tr-read'), any && wrong.length ? 'The compiler is silent, and the mistake is on the page.' : wrong.length ? 'Found before anybody opened the page.' : any ? 'It is right, but only by luck. Now choose a field that does not exist.' : 'You wrote no type at all, and everything is checked.');
          }
          for (const s of ['.tr-items', '.tr-key', '.tr-child', '.tr-any']) $(s).addEventListener('change', run);
          run();
        },
        read: 'Change the items to bows and leave the rest. Then tick any and look at the same mistake again.'
      },
      {
        title: 'Which combinations can be written?',
        intro: 'The component Action should be a link or a button. Compare two loose props with the union.',
        markup: `<div class="demo-controls"><label>Type of the props <select class="ac-type"><option value="loose">href? and onPress?, both optional</option><option value="union">the union of two shapes</option></select></label><label><input type="checkbox" class="ac-href" checked> href="/rules"</label><label><input type="checkbox" class="ac-press"> onPress={open}</label></div>
          <div class="demo-stage"><p class="ac-code"></p><p>The compiler: <strong class="ac-out"></strong></p><p>Allowed combinations: <strong class="ac-n"></strong> of 4</p></div><p class="demo-readout ac-read" aria-live="polite"></p>`,
        css: '.ac-code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9rem}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const union = $('.ac-type').value === 'union', h = $('.ac-href').checked, p = $('.ac-press').checked, sense = h !== p;
            G.put($('.ac-code'), `<Action${h ? ' href="/rules"' : ''}${p ? ' onPress={open}' : ''}>Rules</Action>`);
            G.put($('.ac-out'), !union || sense ? 'accepts it' : h ? "Type '() => void' is not assignable to type 'undefined'" : "Property 'onPress' is missing");
            G.put($('.ac-n'), union ? '2' : '4');
            G.put($('.ac-read'), sense ? 'This one makes sense: ' + (h ? 'a link.' : 'a button.') : union ? 'It cannot be written, so nobody has to think about what it would mean.' : h ? 'Accepted. Is it a link that also does something? Nobody knows.' : 'Accepted. It looks like a button and does nothing.');
          }
          for (const s of ['.ac-type', '.ac-href', '.ac-press']) $(s).addEventListener('change', run);
          run();
        },
        read: 'With loose props, try all four. Two of them make no sense and are still accepted. Then change to the union.'
      }
    ],
    mistakes: [
      { wrong: 'I list `disabled`, `onClick` and `aria-label` in my own props.', right: 'Take `ComponentProps<\'button\'>` and add only what is yours.' },
      { wrong: '`items: any[]`, because the list should work for everything.', right: 'That switches the checks off for everybody who uses it. Write `PickList<T>` with `items: T[]`.' },
      { wrong: '`useState(null)` and later `setArcher(a)`.', right: 'The state can then only be null. Write `useState<Archer | null>(null)`.' },
      { wrong: '`children: ReactElement`.', right: 'Then a simple text is an error. Use `ReactNode`.' },
      { wrong: 'Two optional props with a comment "never both".', right: 'Write a union. The compiler reads types and no comments.' },
      { wrong: '`const a = (await res.json()) as Archer`, so it is safe.', right: 'It is only believed. Check the data when it arrives.' },
      { wrong: 'After `memo(PickList)`, the types are the same.', right: 'The `T` is gone, and the items are `unknown`. Use `as typeof PickList`, and test it.' }
    ],
    say: [
      'I type the props as an object and let TypeScript infer the rest. Children are ReactNode. Handlers inside the JSX need no type. For my Button I take ComponentProps of button and add only my own field, so all native attributes work. If I give a name a new meaning, I remove the old one with Omit first.',
      'For a list of anything, I write a generic component. The T connects the items, the key, the function that shows one item, and the click. TypeScript finds T from the items, so the caller writes no types and still gets errors for a wrong field. With any, the same mistake only shows on the page.',
      'For a component with an as prop, the type parameter is the element, and the attributes come from ComponentPropsWithoutRef. It is useful for two or three basic components of a design system. The messages get long, so in an app I prefer two simple components.',
      'With hooks I help where the first value does not show the type: null, an empty array, a ref. Actions of a reducer are a discriminated union. A context gets null as the default and a hook of its own that throws a clear error. And I remember that types end at the border: what comes from the server has to be checked when it arrives.'
    ],
    follow: [
      ['`type` or `interface` for props?', 'Both work. I use `type`, because unions and combinations with `&` are common in props, and an interface cannot be a union. An interface gives slightly clearer messages when it extends something. The important thing is that the team uses one of them.'],
      ['How do you type a component that accepts only certain children?', 'Mostly not at all. The result of JSX has a general type, so TypeScript cannot see that a child is an `Option`. I pass data instead, an array of options as a prop. If the children must know their parent, I use a context that throws an error outside of it.'],
      ['When do you use `as const`?', 'For fixed values and for tuples. `[\'plain\', \'strong\'] as const` lets me derive the union from the list, so there is only one place to change. And a hook that returns a pair needs it, or each position could be the value or the function.'],
      ['Do you still need `forwardRef`?', 'Not for new code with React 19. There, `ref` is a normal prop of a function component, and `ComponentProps` contains it. If a library must also support React 18, I keep it there. Together with generics, `forwardRef` was always troublesome, so I am glad to be rid of it.'],
      ['How do you bring types into an old React project?', 'File by file. I begin with the components that are used most, because their types help everywhere. I switch on strict mode as early as possible, and I mark what is not done with `// @ts-expect-error` and a reason instead of `any`, so that it can be counted and disappears again.']
    ],
    quiz: [
      ['Which type do you take for `children`?', '`ReactNode`. It covers text, elements, arrays and nothing.'],
      ['A `Button` should accept all native attributes. How?', '`ComponentProps<\'button\'>` plus your own props, and `{...rest}` on the native button.'],
      ['Where does TypeScript find the `T` of the list?', 'In the array that is passed as `items`.'],
      ['What does `onPress?: never` do in the union?', 'It forbids this prop in the shape with `href`.'],
      ['Why does `useState([])` cause trouble?', 'It is an array of `never`, so nothing can be put in. Give it the type of the items.'],
      ['`aria-lable="Next"`: what does the compiler say?', 'Nothing. Names with a hyphen are not checked in JSX. A lint rule finds it.'],
      ['Data from `res.json()` is returned as `Archer`. Is it one?', 'Nobody has checked. The type is only believed until you test the data.']
    ],
    takeaways: [
      'Write few types, and let them flow from elements, arrays and initial values.',
      '`ComponentProps` for native props, `Omit` before you change the meaning of a name.',
      'A generic component connects its props through `T`.',
      'A union makes wrong combinations impossible.',
      'A prop `as` is for a few basic components.',
      'Help hooks with null, empty arrays and refs.',
      'Context: null as default, and a hook that throws.',
      'Check data at the border. There are no types in the browser.'
    ],
    related: ['ts-generics-utility', 'ts-narrowing-unions', 'unknown', 'react-context-rerenders', 'ts-branded-zod'],
    staff: [
      'Treat a change of the props as a change of the interface.',
      'Protect generic components with a few `@ts-expect-error` lines.',
      'Measure the compiler before you blame it, and avoid clever types in app code.',
      'Allow an assertion inside a component, never `any` in its props.'
    ],
    sources: [
      ['React: Using TypeScript', 'https://react.dev/learn/typescript'],
      ['React 19 Upgrade Guide: TypeScript changes', 'https://react.dev/blog/2024/04/25/react-19-upgrade-guide#typescript-changes'],
      ['TypeScript Handbook: Generics', 'https://www.typescriptlang.org/docs/handbook/2/generics.html'],
      ['TypeScript Handbook: Narrowing', 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html'],
      ['TypeScript: NoInfer', 'https://www.typescriptlang.org/docs/handbook/utility-types.html#noinfertype'],
      ['TypeScript Handbook: JSX', 'https://www.typescriptlang.org/docs/handbook/jsx.html'],
      ['DefinitelyTyped: the types of React', 'https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/react']
    ],
    portal: {
      good: [
        'Extend `ComponentProps<\'button\'>` and spread the rest; `Omit` a name before you redefine it. Generic list: `T` links items, key, render and click, and is inferred from the array. A union with `never` forbids wrong prop pairs.',
        'Hooks need help for null, empty arrays and refs. Context: `null` default plus a hook that throws. `memo()` drops the generic. Not checked: hyphenated attributes, spread extras, `res.json()`.'
      ],
      code: { lang: 'tsx', tags: ['typescript', 'react', 'generics', 'props'], src: "type ListProps<T> = {\n  items: readonly T[];\n  getKey: (item: T) => React.Key;\n  children: (item: T) => React.ReactNode;\n};\nfunction List<T>({ items, getKey, children }: ListProps<T>) {\n  return <ul>{items.map(i => <li key={getKey(i)}>{children(i)}</li>)}</ul>;\n}\n// <List items={archers} getKey={a => a.id}>{a => a.name}</List>" }
    }
  });
})();
