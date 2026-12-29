(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('ts-typing-react', {
    schema: 3,
    id: 'ts-typing-react',
    track: 'ts',
    order: 4,
    level: 'Hard',
    title: 'Typing React: props, generic components, polymorphic components and hooks',
    concepts: ['typescript', 'react', 'props', 'generics', 'polymorphic components', 'hooks'],
    verified: '2026-12-29',
    goal: 'After this guide you can type props, a list for any kind of item, and hooks, so that TypeScript finds mistakes before you see the page.',
    ask: ['Is this a component for one app, or for a library that many use?', 'Which native element lies underneath?', 'Are there props that must not come together?', 'Where do the data come from, and who has checked them?'],
    plain: 'You write a component for a button. Someone uses it with `onclick` instead of `onClick`, another one forgets the text, a third one wants to pass `disabled`. How do you tell TypeScript what is allowed, without listing a hundred properties by hand?',
    start: {
      know: 'You know React components and simple types such as `string`, `number` and `{ name: string }`.',
      need: 'A component is a **function** with one argument: the props. So you only have to type this argument. TypeScript works out almost everything else by itself. The art lies in writing as **little** as possible.'
    },
    words: [
      ['Props', 'The argument of a component.'], ['Infer', 'TypeScript works out the type by itself.'], ['ReactNode', 'Everything React can display.'], ['ComponentProps', 'All props of a native element or a component.'], ['Union', 'One of several types: `A | B`.'], ['Generic', 'A type with a gap that is filled when it is used.'], ['Omit', 'A type without certain fields.'], ['never', 'A type that no value has.'], ['Polymorphic', 'The element can be chosen with a prop.'], ['Assertion', '`as X`: a claim that nobody checks.'],
      ['CSSProperties', 'The type for the prop `style`.']
    ],
    big: [
      { figure: 'where' },
      { ordered: ['Type the props, and only them.', 'Build on the native element.', 'Make wrong combinations impossible.', 'A list for any item.', 'Hooks that need help.', 'Where types end.'] }
    ],
    lesson: [
      {
        title: 'Only the props',
        body: [
          { word: ['Props', 'An ordinary object type at the argument is enough:'] },
          { lines: { title: 'Card.tsx', lang: 'tsx', rows: [
            ['type CardProps = {', 'The list of all props with their types.'],
            ['  title: string;', 'This one is required.'],
            ['  count?: number;', 'The question mark means that it may be missing.'],
            ['  children: React.ReactNode;', 'Everything that React can draw.'],
            ['  onOpen: (id: string) => void;', 'A function that gets an id and gives nothing back.'],
            ['};', ''],
            ['export function Card({ title, count = 0, children, onOpen }: CardProps) {', 'Take the props apart. `count` is 0 if it is missing.'],
            ['  return (', ''],
            ['    <section>', ''],
            ['      <h2>{title} ({count})</h2>', 'The title and the number.'],
            ['      {children}', 'The content from outside.'],
            ['      <button onClick={event => onOpen(event.currentTarget.id)}>Open</button>', 'TypeScript knows that `event` belongs to a button. `currentTarget` is this button.'],
            ['    </section>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          { word: ['ReactNode', 'The type for `children`: text, numbers, elements, lists, nothing. Not `ReactElement`, because that would forbid simple text.'] },
          { word: ['Infer', 'You need no type for the return value and none for `event`. TypeScript knows it from the place where it stands.'] },
          { lines: { title: 'When do you need the event type?', lang: 'tsx', rows: [
            ['onClick={e => …}', 'Not here. It is inferred.'],
            ['function save(e: React.FormEvent<HTMLFormElement>) { … }', 'Here, because the function stands alone.']
          ] } },
          { think: { q: 'Why does nobody write `React.FC<CardProps>` any more?', a: 'It brings nothing that the plain argument does not have, and it makes generic components impossible. The shorter form is the better one.' } }
        ]
      },
      {
        title: 'Build on the native element',
        body: [
          'Your button should be able to do everything that `<button>` can: `disabled`, `type`, `aria-label`. Nobody lists that by hand:',
          { word: ['ComponentProps', '`React.ComponentProps<\'button\'>` is the finished list of all props of `<button>`. Add only what is **yours**:'] },
          { code: { label: 'Button.tsx', lang: 'tsx', src: "type ButtonProps = React.ComponentProps<'button'> & {\n  look?: 'plain' | 'strong';\n};\n\nexport function Button({ look = 'plain', className = '', ...rest }: ButtonProps) {\n  return <button type=\"button\" className={'btn btn-' + look + ' ' + className} {...rest} />;\n}\n\n<Button look=\"strong\" disabled aria-label=\"Close\">x</Button>;     // everything works" } },
          { word: ['Omit', 'If you give a native name another meaning, take the old one out first. Otherwise both apply at the same time:'] },
          { code: { label: 'another onChange', lang: 'tsx', src: "type NumberFieldProps = Omit<React.ComponentProps<'input'>, 'onChange' | 'value' | 'type'> & {\n  value: number;\n  onChange: (value: number) => void;        // a number instead of an event\n};" } },
          { think: { q: 'What does `...rest` do, and what happens if you forget it?', a: 'It hands all other props on to the real button. Without it, TypeScript allows `disabled`, but nothing happens on the page.' } }
        ]
      },
      {
        title: 'Styles, and variables in them',
        body: [
          'The prop `style` has a type of its own. It knows all CSS properties and helps against typing mistakes:',
          { word: ['CSSProperties', '`React.CSSProperties` is an object with all CSS names in camelCase: `backgroundColor`, `marginTop`. Most values are texts, and a plain number means pixels.'] },
          { lines: { title: 'Three cases', lang: 'tsx', rows: [
            ["const box: React.CSSProperties = { padding: 16, display: 'grid' };", "`16` becomes `16px`. `display: 'gird'` would be an error."],
            ["const loose = { display: 'grid', textAlign: 'center' };", 'Without a type: `textAlign` is only a `string` here …'],
            ['<div style={loose} />', '… and this gives an error: "string is not assignable to TextAlign".'],
            ["const exact = { textAlign: 'center' } satisfies React.CSSProperties;", '`satisfies` checks and keeps the exact text. Now it fits.']
          ] } },
          'The third line confuses many people. The value is right, but TypeScript has already widened it to `string`. You know this effect from the guide about types from values.',
          "And **CSS variables**? `style={{ '--level': 3 }}` is an error, because the type only knows the built-in names. You extend it for your component:",
          { code: { label: 'Bar.tsx', lang: 'tsx', src: "type BarStyle = React.CSSProperties & { '--level': number };\n\nexport function Bar({ level }: { level: number }) {\n  const style: BarStyle = { '--level': level };\n  return <div className=\"bar\" style={style} />;\n}", notes: ['In the CSS you then write `width: calc(var(--level) * 10%)`. Unlike `padding: 16`, a number in a variable stays a **plain number**, without `px`.'] } },
          "If your own component takes `style`, you need no work at all: `React.ComponentProps<'div'>` already contains it. Only join both: `style={{ ...own, ...style }}`, and the caller has the last word.",
          { think: { q: 'When `style`, and when a class?', a: 'A class for everything fixed: it can have `:hover` and media queries. `style` only for values that are calculated while running, such as a position or a percentage.' } }
        ]
      },
      {
        title: 'Impossible combinations',
        body: [
          'A message can be closable or not. If it is, a function is needed. With two optional props you can do it wrongly:',
          { lines: { title: 'Allowed, but nonsense', lang: 'tsx', rows: [
            ['type Props = { closable?: boolean; onClose?: () => void }', 'Two fields that know nothing about each other.'],
            ['<Message closable />', 'A cross that does nothing. No error.']
          ] } },
          { word: ['Union', 'Write down the **cases** instead: either this or that.'] },
          { word: ['never', 'A field of this type can never be given. So it means "forbidden here":'] },
          { lines: { title: 'Message.tsx', lang: 'tsx', rows: [
            ['type MessageProps = { text: string } & (', 'A text is always needed. The rest is one of two shapes.'],
            ['  | { closable: true; onClose: () => void }', 'The first shape: closable, and then `onClose` is **required**.'],
            ['  | { closable?: false; onClose?: never }', 'The second shape: not closable, and then `onClose` is **forbidden**.'],
            [');', ''],
            ['export function Message(props: MessageProps) {', 'We take all props together, because taking them apart would lose the connection between the two.'],
            ['  return (', ''],
            ['    <p role="status">', '`role="status"` lets screen readers read out the message.'],
            ['      {props.text}', 'The text.'],
            ['      {props.closable && <button aria-label="Close" onClick={props.onClose}>x</button>}', 'If it is closable, TypeScript knows that there is an `onClose`.'],
            ['    </p>', ''],
            ['  );', ''],
            ['}', ''],
            ['// <Message text="Saved" closable />        error: onClose is missing', 'This use is an error while writing.']
          ] } },
          { stepper: 'cases' },
          { demo: 0 },
          { think: { q: 'A comment "onClose is needed if closable" would be shorter. Why not?', a: 'Nobody has to read a comment. The type reports at once, in the editor of everybody who uses it.' } }
        ]
      },
      {
        title: 'A list for any item',
        body: [
          'You want one list for products **and** for people. With `any[]` everything would be allowed, including mistakes.',
          { word: ['Generic', 'Leave a **gap** and give it a name, usually `T`. It is filled when someone uses the list:'] },
          { code: { label: 'List.tsx', lang: 'tsx', src: "type ListProps<T> = {\n  items: readonly T[];\n  getKey: (item: T) => React.Key;\n  children: (item: T) => React.ReactNode;\n};\n\nexport function List<T>({ items, getKey, children }: ListProps<T>) {\n  return <ul>{items.map(item => <li key={getKey(item)}>{children(item)}</li>)}</ul>;\n}" } },
          { lines: { title: 'When it is used', lang: 'tsx', rows: [
            ['<List items={products} getKey={p => p.id}>', '`T` becomes `Product`. Nobody writes that down.'],
            ['  {p => p.name}', '`p` is a product. The editor suggests its fields.'],
            ['  {p => p.nmae}', 'Error, at once.'],
            ['</List>', 'The end.']
          ] } },
          'So `T` **connects**: what goes in at `items` comes out again at `children`.',
          { think: { q: 'After `memo(List)`, `p` is suddenly `unknown`. Why?', a: '`memo` returns a component without the gap. Help with `const FastList = memo(List) as typeof List`.' } }
        ]
      },
      {
        title: 'Hooks that need help',
        body: [
          'Hooks infer the type from the **first value**. If that says too little, you must help:',
          { table: { title: 'With or without a type?', head: ['Hook', 'Write'], rows: [
            ['`useState(0)`', 'nothing: it is a number'],
            ['first `null`, later a user', '`useState<User | null>(null)`'],
            ['empty list', '`useState<Product[]>([])`'],
            ['ref to an element', '`useRef<HTMLInputElement>(null)`'],
            ['reducer', 'the actions as a union']
          ] } },
          'For Context there is a pattern that saves everybody the question "is it null?":',
          { code: { label: 'cart-context.tsx', lang: 'tsx', src: "type Cart = { count: number; add: (id: string) => void };\nconst CartContext = createContext<Cart | null>(null);\n\nexport function useCart(): Cart {\n  const cart = useContext(CartContext);\n  if (!cart) throw new Error('useCart needs a <CartProvider> above it');\n  return cart;                                   // from here on certainly not null\n}" } },
          { play: { id: 'narrow', title: 'Try it: what `if (!cart) throw` does', js: "// types are gone when the program runs, but the check remains\nfunction useCart(context) {\n  if (!context) throw new Error('useCart needs a <CartProvider> above it');\n  return context;\n}\nconsole.log(useCart({ count: 2 }).count);\ntry { useCart(null); } catch (error) { console.log(error.message); }\ntry { console.log(null.count); } catch (error) { console.log('without the check:', error.message); }", task: 'Which of the two messages helps a colleague more?' } },
          { think: { q: 'Why does `useState([])` without a type cause trouble?', a: 'TypeScript only sees an empty list and assumes `never[]`: nothing may go in. The error then appears at the first `set`, not here.' } }
        ]
      },
      {
        title: 'Where types end',
        body: [
          'Types exist only **while writing**. The running program does not have them any more. So they cannot check what comes from outside:',
          { word: ['Assertion', '`as Product` is a claim. TypeScript believes you, even if it is wrong:'] },
          { play: { id: 'as', title: 'Try it: believed, not checked', js: "// const product = (await response.json()) as Product     <- TypeScript is satisfied\nconst product = JSON.parse('{ \"name\": \"Pen\", \"price\": \"20\" }');     // the price is a text!\n\nconsole.log('price + shipping:', product.price + 5);\nconsole.log('and correct would be:', Number(product.price) + 5);", task: 'Write a check that throws if `price` is not a number. Where does it belong?' } },
          'At the border (network, storage, address) one therefore really checks, for example with Zod. Inside, the types can then be trusted.',
          { word: ['Polymorphic', 'And one last thing you may meet in libraries: `<Text as="h2">`. The element itself is a prop, and the allowed props depend on it. That is possible but gives long error messages. In an app, two simple components are mostly better.'] },
          { demo: 1 },
          { think: { q: 'So when is `as` all right?', a: 'If you know something TypeScript cannot know, and it is certain: `as const`, or a `memo` that loses the gap. Not to silence an error.' } }
        ]
      }
    ],
    deeper: [
      { title: '`type` or `interface`?', body: [
        'For props it does not matter. `type` can also do unions, so many teams always use it. The main thing is to stay with one.'
      ] },
      { title: '`forwardRef`?', body: [
        'No longer necessary since React 19: `ref` is an ordinary prop, and `ComponentProps<\'button\'>` contains it.'
      ] },
      { title: 'Only certain children allowed?', body: [
        'TypeScript cannot check this: every element in JSX has the same type. Use a prop such as `items` instead.'
      ] },
      { title: 'A polymorphic component', body: [
        { code: { label: 'Text.tsx', lang: 'tsx', src: "type TextProps<E extends React.ElementType> = { as?: E } & Omit<React.ComponentPropsWithoutRef<E>, 'as'>;\n\nexport function Text<E extends React.ElementType = 'p'>({ as, ...rest }: TextProps<E>) {\n  const Element: React.ElementType = as ?? 'p';\n  return <Element {...rest} />;\n}\n// <Text as=\"a\" href=\"/\">Home</Text>        allowed\n// <Text as=\"p\" href=\"/\">Home</Text>        error: a paragraph has no href" } }
      ] }
    ],
    walk: [
      'A choice list that uses all of it:',
      { code: { label: 'PickList.tsx', lang: 'tsx', src: "import { useState } from 'react';\n\ntype PickListProps<T> = Omit<React.ComponentProps<'ul'>, 'children' | 'onSelect'> & {\n  items: readonly T[];\n  getKey: (item: T) => string;\n  children: (item: T, picked: boolean) => React.ReactNode;\n} & (\n  | { many: true; onSelect: (items: T[]) => void }\n  | { many?: false; onSelect: (item: T) => void }\n);\n\nexport function PickList<T>(props: PickListProps<T>) {\n  const { items, getKey, children, many, onSelect, ...rest } = props;\n  const [keys, setKeys] = useState<string[]>([]);\n\n  function pick(item: T) {\n    const key = getKey(item);\n    if (props.many) {\n      const next = keys.includes(key) ? keys.filter(k => k !== key) : [...keys, key];\n      setKeys(next);\n      props.onSelect(items.filter(i => next.includes(getKey(i))));      // a list\n    } else {\n      setKeys([key]);\n      props.onSelect(item);                                             // one item\n    }\n  }\n\n  return (\n    <ul {...rest}>\n      {items.map(item => {\n        const picked = keys.includes(getKey(item));\n        return (\n          <li key={getKey(item)}>\n            <button type=\"button\" aria-pressed={picked} onClick={() => pick(item)}>{children(item, picked)}</button>\n          </li>\n        );\n      })}\n    </ul>\n  );\n}" } },
      { lines: { title: 'What TypeScript now knows', lang: 'tsx', rows: [
        ['<PickList items={products} onSelect={p => p.price} …>', '`p` is **one** product.'],
        ['<PickList many items={products} onSelect={p => p.length} …>', '`p` is a **list** of products.'],
        ['if (props.many)', 'Inside, `props.onSelect` takes a list. That is why `props` is used and not the separate variable.']
      ] } },
      { play: { id: 'plain', title: 'The logic without types', js: "function createPicker(items, getKey, many, onSelect) {\n  let keys = [];\n  return item => {\n    const key = getKey(item);\n    if (many) {\n      keys = keys.includes(key) ? keys.filter(k => k !== key) : [...keys, key];\n      onSelect(items.filter(i => keys.includes(getKey(i))));\n    } else {\n      keys = [key];\n      onSelect(item);\n    }\n  };\n}\nconst products = [{ id: 'p', name: 'Pen' }, { id: 'b', name: 'Bag' }];\nconst one = createPicker(products, p => p.id, false, p => console.log('one: ', p.name));\nconst several = createPicker(products, p => p.id, true, list => console.log('many:', list.map(p => p.name)));\none(products[1]);\nseveral(products[1]); several(products[0]); several(products[1]);", task: 'In which order does `many` give the products, and why not in the order of clicking?' } }
    ],
    mistakes: [
      { wrong: 'Listing `disabled`, `onClick` and `aria-label` by hand.', right: '`ComponentProps<\'button\'>` and only your own in addition.' },
      { wrong: '`items: any[]`, "so that it works for everything".', right: 'A generic: `items: T[]`.' },
      { wrong: '`useState(null)` and later a user.', right: '`useState<User | null>(null)`.' },
      { wrong: 'Two optional props and a comment "never both".', right: 'A union.' },
      { wrong: '`as Product` after `response.json()`.', right: 'A claim. Check at the border.' },
      { wrong: 'A style object outside of the JSX without a type, and then an error at `textAlign`.', right: '`satisfies React.CSSProperties` behind the object, or the type at the variable.' }
    ],
    say: [
      'I type only the props, and let TypeScript infer the rest. Children are `ReactNode`.',
      'For wrappers around native elements I take `ComponentProps` and add only my own. If I change the meaning of a name, I take the old one out with `Omit`.',
      'Props that belong together or exclude each other I write as a union. A list for any item becomes generic, so that the type is carried through.',
      'With hooks I help where the first value says too little. And I remember that types end at the border: what comes from outside must be checked.'
    ],
    follow: [
      ['How do you bring TypeScript into an old React project?', 'File by file, from the bottom: helpers, small components, pages. Switch on `strict` for new files at once, and count the remaining errors.'],
      ['When do you use `satisfies`?', 'If an object should fit a type but keep its exact values, for example a table of routes.'],
      ['Do you test types?', 'In a library yes: with `// @ts-expect-error` above a line that must be wrong. If it suddenly is not, the check fails.'],
      ['What about `any`?', '`unknown` instead, if I really do not know. Then I have to check before I use it.'],
      ['How do you type a CSS variable in `style`?', "I combine `React.CSSProperties` with an object type that contains the variable, for example `{ '--level': number }`."]
    ],
    quiz: [
      ['Which type do children have?', '`React.ReactNode`.'],
      ['How do you get all props of a button?', '`React.ComponentProps<\'button\'>`.'],
      ['What is `never` good for here?', 'To forbid a prop in one case.'],
      ['What does `T` do in a list?', 'It connects the items with key and display.'],
      ['When does `useState` need a type?', 'With `null` and with empty lists.'],
      ['Does `as` check anything?', 'No.'],
      ['What does `style={{ padding: 16 }}` give in the page?', '`padding: 16px`.']
    ],
    takeaways: [
      'Type the props, infer the rest.',
      'Build on native elements.',
      'Unions make mistakes impossible.',
      'Generics carry the type through.',
      'Types end where data come from outside.'
    ],
    figures: [
      {
        id: 'where', viewBox: '0 0 360 180', title: 'Where do you write types?',
        desc: 'Props: you write. Inside: inferred. Return: inferred. Border from outside: check.',
        caption: 'You write only the yellow one. Blue is worked out, and red must be checked while running.',
        svg: `${B(6, 60, 92, 52, 'f-yellow', 'props', 'you write')}${A('M98 86 H122')}${B(126, 40, 112, 92, 'f-blue', 'component', 'inferred')}${A('M238 86 H262')}${B(266, 60, 90, 52, 'f-blue', 'JSX', 'inferred')}${B(108, 146, 148, 32, 'f-red', 'data from outside')}${T(182, 20, 'in between TypeScript works by itself', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'cases', viewBox: '0 0 360 150', title: 'Two cases instead of four',
        desc: 'Optional props: four combinations, two nonsense. Union: two cases.',
        svg: frames([[0, 'With two optional props four combinations are possible. Two of them make no sense.'], [1, 'With a union only the two right cases remain. The others are errors.']].map(([u, t]) => [t, `${[['not closable', 'no function', 1], ['closable', 'function', 1], ['closable', 'no function', 0], ['not closable', 'function', 0]].map(([a, b, ok], i) => u && !ok ? '' : B(10 + (i % 2) * 175, 12 + (i >> 1) * 66, 165, 54, ok ? 'f-green' : 'f-red', a, b)).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'Does TypeScript report it?',
        intro: 'The component is typed as in this guide.',
        markup: `<div class="demo-stage"><code class="tr-q"></code></div><div class="demo-controls"><button type="button" data-a="0">No error</button><button type="button" data-a="1">Error</button><button type="button" class="tr-n">Next</button></div><p class="demo-readout tr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['<Button look="strong" disabled>', 0, 'disabled comes from ComponentProps.'], ['<Button look="big">', 1, 'Only plain and strong are allowed.'], ['<Message text="Saved" closable />', 1, 'With closable, onClose is required.'], ['<Message text="Saved" onClose={close} />', 1, 'Without closable, onClose is forbidden (never).'], ['<List items={products} getKey={p => p.id}>{p => p.nmae}</List>', 1, 'T is Product, and there is no nmae.'], ['const p = data as Product  // data is wrong', 0, 'A claim is believed. That is the danger.']]; let at = 0;
          function draw() { G.put($('.tr-q'), Q[at][0]); G.put($('.tr-r'), 'Line ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.tr-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Error. ' : 'No error. ')) + w); });
          $('.tr-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The last line is the only one on which you must take care yourself.'
      },
      {
        title: 'What do I write at useState?',
        intro: 'Choose what the state should hold.',
        markup: `<div class="demo-controls"><label>State <select class="us-s"><option value="0">a counter, first 0</option><option value="1">a user, first nobody</option><option value="2">a list of products, first empty</option><option value="3">one of "red" or "blue", first "red"</option><option value="4">open or closed, first closed</option></select></label></div><div class="demo-stage"><code class="us-o"></code></div><p class="demo-readout us-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const A = [['useState(0)', 'The first value says everything: number.'], ['useState<User | null>(null)', 'Without the type, only null would ever be allowed.'], ['useState<Product[]>([])', 'Otherwise the list is never[], and nothing may go in.'], ["useState<'red' | 'blue'>('red')", 'Otherwise it becomes string, and "green" would be allowed.'], ['useState(false)', 'boolean, that fits.']];
          function draw() { const [c, w] = A[+$('.us-s').value]; G.put($('.us-o'), c); G.put($('.us-r'), w); }
          $('.us-s').addEventListener('change', draw); draw();
        },
        read: 'Rule: write a type only if the first value says less than you mean.'
      }
    ],
    prereqs: [['ts-generics-utility', 'generics and types such as Omit'], ['ts-narrowing-unions', 'discriminated unions'], ['react-context-rerenders', 'what a context is for']],
    related: ['ts-generics-utility', 'ts-narrowing-unions', 'unknown', 'react-context-rerenders', 'ts-branded-zod', 'ts-rapid-fire'],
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
      good: ['Type only the props and infer the rest. Build on `ComponentProps<"button">`, use `Omit` before giving a name a new meaning, and write props that exclude each other as a union with `never`. A generic `T` carries the item type through a list.', 'Hooks need help with `null`, empty lists and refs. Context: default `null` plus a hook that throws. `memo` loses the generic. `as` and `response.json()` are claims, so check at the border.'],
      code: { lang: 'tsx', tags: ['typescript', 'react', 'generics', 'props'], src: "type ListProps<T> = {\n  items: readonly T[];\n  getKey: (item: T) => React.Key;\n  children: (item: T) => React.ReactNode;\n};\nfunction List<T>({ items, getKey, children }: ListProps<T>) {\n  return <ul>{items.map(item => <li key={getKey(item)}>{children(item)}</li>)}</ul>;\n}\n// <List items={products} getKey={p => p.id}>{p => p.name}</List>     p is a Product, without writing it" }
    }
  });
})();
