registerGuide("ts-typing-react", {
  id: "ts-typing-react",
  track: "ts",
  order: 4,
  level: "Hard",
  title: "Typing React: props, generic components, polymorphic components and hooks",
  replacesTitle: "How do you type React props and events?",
  concepts: ["typescript", "react", "props", "generics", "polymorphic components", "hooks"],
  goal: "You will be able to type React components with confidence: props (including children and native HTML attributes), event handlers, generic components that work with any item type, polymorphic components with an `as` prop, and hooks such as `useState`, `useRef`, `useReducer` and context, explaining each choice simply.",
  expects: "The interviewer wants to see practical, idiomatic TypeScript in React, not type gymnastics. Show clean prop types, reuse of built-in HTML attribute types, a generic list that keeps item types, a polymorphic component done carefully, and hooks typed so that mistakes are caught.",
  ask: [
    "How do you type a component's props, including children and event handlers?",
    "How do you let a Button accept every normal `<button>` attribute?",
    "How do you write a List component that works for products, users or anything else, with full type safety?",
    "How do you type useState, useRef, useReducer and a context that might be missing?"
  ],
  words: [
    ["Props type", "A type describing what a component accepts, such as `type CardProps = { title: string; onClose?: () => void }`."],
    ["React.ReactNode", "The type for anything React can render: elements, strings, numbers, arrays, null. Use it for `children`."],
    ["ComponentProps", "`React.ComponentProps<'button'>` gives every prop a native `<button>` accepts, so your component can pass them through."],
    ["Event types", "Types such as `React.ChangeEvent<HTMLInputElement>` and `React.MouseEvent<HTMLButtonElement>` for handler parameters."],
    ["Generic component", "A component with a type parameter, such as `function List<T>(props: ListProps<T>)`, so it works for any item type and keeps that type."],
    ["Type parameter", "A placeholder type, usually called `T`, filled in automatically from how the component is used."],
    ["Polymorphic component", "A component that can render as different elements via an `as` prop, such as `<Text as=\"h1\">`, with the right props for that element."],
    ["React.ElementType", "A type covering any HTML tag name or component that can be rendered, used for `as` props."],
    ["Discriminated action", "A reducer action union where each action has a literal `type`, such as `{ type: 'add'; item: Item } | { type: 'clear' }`."],
    ["Non-null context pattern", "Create context with `undefined` as default, then a custom hook that throws if used outside the provider, so callers get a non-undefined value."],
    ["ref as a prop", "In React 19, function components receive `ref` as a normal prop, so `forwardRef` is no longer needed."],
    ["as const tuple", "Returning `[value, setValue] as const` from a custom hook so TypeScript keeps each position's type."]
  ],
  like: [
    "Labels on electrical sockets",
    "Prop types are the shape of the socket: only the right plug fits. A generic component is a universal adapter that remembers which country's plug you plugged in. A polymorphic component is a lamp that can be fitted as a desk lamp, a ceiling light or a wall light, with the correct fittings for each.",
    [
      ["Props type", "The socket shape: only fitting plugs go in."],
      ["ComponentProps<'button'>", "Supporting every standard plug for that socket."],
      ["Generic List<T>", "An adapter that remembers exactly which plug you used."],
      ["Polymorphic as prop", "One lamp, mounted different ways, with the right fittings each time."]
    ]
  ],
  flow: [
    "1. Write a props type; use ReactNode for children",
    "2. Extend native elements with ComponentProps<'button'> and Omit",
    "3. Use generics for components that work with any item type",
    "4. Use ElementType for polymorphic `as` props, and keep them simple",
    "5. Type hooks: useState with unions, useRef with element types, reducers with action unions, context with a safe hook"
  ],
  who: ["props types", "native attributes", "generic components", "polymorphic as", "typed hooks"],
  read: "Type props with a plain type and ReactNode for children, reuse native attributes with ComponentProps, keep item types with generic components, use ElementType for polymorphic components, and type hooks so missing values and wrong actions are caught.",
  explain: [
    "Start with props. Write a type for what the component accepts and destructure it: `function Card({ title, children }: CardProps)`. Use `React.ReactNode` for children because it covers everything React can render. For event handlers, inline handlers are inferred automatically; when you write them separately, use types like `React.ChangeEvent<HTMLInputElement>`. To make your own `Button` accept every normal button attribute (`disabled`, `type`, `aria-label`, `onClick`), extend `React.ComponentProps<'button'>` and add your own props, using `Omit` to replace any you redefine.",
    "Generic components keep type information flowing. A `List` that receives `items`, a `getKey` function and a `renderItem` function can be written as `function List<T>({ items, getKey, renderItem }: ListProps<T>)`. When you pass products, TypeScript fills in `T` as `Product`, so `renderItem` receives a `Product` with autocompletion, and passing a wrong function is an error. Polymorphic components go one step further: `<Text as=\"label\" htmlFor=\"email\">` should accept label attributes, while `<Text as=\"a\" href=\"/\">` accepts link attributes. You type `as` as a generic `E extends React.ElementType` and combine it with `React.ComponentPropsWithoutRef<E>`. These types are powerful but can be hard to read, so use them only for real design-system primitives.",
    "Hooks need a little help in a few places. `useState(null)` would be stuck as `null`, so write `useState<User | null>(null)`. `useRef<HTMLInputElement>(null)` gives a ref for an input, and you check `ref.current` before using it. A reducer's actions are best typed as a discriminated union, so `dispatch({ type: 'add' })` without the required item is an error. For context, create it with `undefined` as the default and export a `useCart()` hook that throws a clear error outside the provider; consumers then get a value that is never undefined. In React 19, function components can take `ref` as an ordinary prop, so you rarely need `forwardRef`."
  ],
  steps: [
    [
      "Type props plainly",
      "`type CardProps = { title: string; subtitle?: string; children: React.ReactNode; onClose?: () => void };` and `export function Card({ title, subtitle, children, onClose }: CardProps) { ... }`.",
      "Plain functions with typed props are clearer than `React.FC` and do not add implicit children."
    ],
    [
      "Extend native elements",
      "`type ButtonProps = React.ComponentProps<'button'> & { variant?: 'primary' | 'ghost' };` then spread the rest: `function Button({ variant = 'primary', ...rest }: ButtonProps) { return <button className={variant} {...rest} />; }`.",
      "Users of your Button can pass `disabled`, `type`, `aria-*` and handlers without you listing them."
    ],
    [
      "Write a generic component",
      "`type ListProps<T> = { items: T[]; getKey: (item: T) => string; renderItem: (item: T) => React.ReactNode };` and `function List<T>(props: ListProps<T>) { ... }`.",
      "In a .tsx file, write `<T,>` in arrow functions so it is not mistaken for JSX."
    ],
    [
      "Add a polymorphic as prop only where it pays off",
      "`type TextProps<E extends React.ElementType> = { as?: E; children: React.ReactNode } & Omit<React.ComponentPropsWithoutRef<E>, 'as' | 'children'>;` and `function Text<E extends React.ElementType = 'span'>({ as, ...rest }: TextProps<E>) { const Tag = as ?? 'span'; return <Tag {...rest} />; }`.",
      "Use it for design-system primitives such as Text, Box or Button; for ordinary components, separate components are easier to understand."
    ],
    [
      "Type state, refs and reducers",
      "`const [user, setUser] = useState<User | null>(null);`, `const inputRef = useRef<HTMLInputElement>(null);`, and `type Action = { type: 'add'; item: Item } | { type: 'remove'; id: string } | { type: 'clear' };` for `useReducer`.",
      "The action union means a missing `item` or misspelled `type` is a compile error."
    ],
    [
      "Make context safe to use",
      "`const CartContext = createContext<CartValue | undefined>(undefined);` and `export function useCart() { const ctx = useContext(CartContext); if (!ctx) throw new Error('useCart must be used inside CartProvider'); return ctx; }`.",
      "Consumers get `CartValue`, never `undefined`, and a clear error if they forget the provider."
    ]
  ],
  detail: {
    gives: "Components that are easy to use correctly: autocompletion for props, native attributes supported, item types preserved through generic components, and hooks that catch missing values and wrong actions.",
    not: "Clever types are not the goal. If a type takes longer to understand than the component, simplify it; readable types are part of a good API."
  },
  tables: [
    {
      at: 1,
      title: "Common React types",
      head: ["Need", "Type"],
      rows: [
        ["children", "`React.ReactNode`"],
        ["Input change handler", "`(e: React.ChangeEvent<HTMLInputElement>) => void`"],
        ["Button click handler", "`(e: React.MouseEvent<HTMLButtonElement>) => void`"],
        ["Form submit handler", "`(e: React.FormEvent<HTMLFormElement>) => void`"],
        ["All native button props", "`React.ComponentProps<'button'>`"],
        ["Inline style", "`React.CSSProperties`"]
      ],
      note: "For inline handlers like `onChange={(e) => ...}`, TypeScript infers the event type for you."
    },
    {
      at: 5,
      title: "Typing hooks",
      head: ["Hook", "Typed as", "Why"],
      rows: [
        ["useState for nullable data", "`useState<User | null>(null)`", "Otherwise inferred as only null"],
        ["useRef for a DOM element", "`useRef<HTMLInputElement>(null)`", "Gives the right element methods; check current"],
        ["useReducer", "State type plus action union", "Wrong or incomplete actions fail to compile"],
        ["Context", "`createContext<T | undefined>(undefined)` + safe hook", "Consumers never see undefined"],
        ["Custom hook returning a pair", "`return [value, set] as const`", "Keeps each position's type"]
      ],
      note: "Most hook types are inferred; add them when the initial value does not show the full type."
    }
  ],
  more: {
    3: {
      how: "The runtime behaviour of a generic list: it only uses the functions it is given, which is why it works for any item type:",
      lang: "js",
      code: "function renderList(items, getKey, renderItem) {\n  return items.map((item) => getKey(item) + ': ' + renderItem(item));\n}\nconst products = [{ id: 'p1', name: 'MacBook Air' }, { id: 'p2', name: 'iPad' }];\nconst users = [{ email: 'ana@example.com', name: 'Ana' }];\nconsole.log(renderList(products, (p) => p.id, (p) => p.name).join(' | '));\nconsole.log(renderList(users, (u) => u.email, (u) => u.name).join(' | '));",
      out: "p1: MacBook Air | p2: iPad\nana@example.com: Ana",
      see: "In TypeScript, List<T> captures Product or User as T, so renderItem gets full autocompletion and type checks."
    }
  },
  staff: [
    "Once you're comfortable with these patterns, set design-system conventions: primitives may be polymorphic, but product components use plain, explicit props.",
    "Prefer passing through native attributes with ComponentProps instead of re-declaring them, so accessibility attributes like aria-label always work.",
    "Use discriminated unions for props that change shape, such as `{ variant: 'link'; href: string } | { variant: 'button'; onClick: () => void }`, so invalid combinations cannot be written.",
    "Check type performance: very complex polymorphic types slow down editors in large codebases; measure with `tsc --extendedDiagnostics` and simplify where needed."
  ],
  deeper: {
    titles: [
      "Polymorphic primitives, plain product components",
      "Passing through native attributes",
      "Discriminated unions for props that change shape",
      "Keeping complex types fast to check"
    ],
    next: ["ts-narrowing-unions", "ts-types-from-values", "tabs-compound-components"]
  },
  practice: {
    title: "Type three components",
    after: 2,
    points: [
      ["Card", "title: string, children: ReactNode, optional onClose."],
      ["Button", "ComponentProps<'button'> plus a variant union."],
      ["List<T>", "items, getKey and renderItem using T."]
    ]
  },
  senior: {
    layers: {
      title: "Typing problems in React code",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["aria-label not accepted on Button", "Props re-declared by hand", "Extend ComponentProps<'button'>"],
        ["renderItem receives any", "List not generic", "List<T> with ListProps<T>"],
        ["useState(null) cannot be set to a user", "Inferred as null", "useState<User | null>(null)"],
        ["Context value possibly undefined everywhere", "Default undefined without a guard hook", "useCart() that throws outside the provider"],
        ["dispatch accepts wrong actions", "Action typed loosely", "Discriminated action union"]
      ],
      note: "Most fixes are about letting the right type flow, not adding more types."
    },
    groups: [
      [
        "React 19 change",
        [
          ["ref as a prop", "Function components receive ref directly; type it as `React.Ref<HTMLButtonElement>` or via ComponentProps."],
          ["forwardRef", "Still works, but rarely needed in new code."]
        ]
      ]
    ],
    measure: [
      "Count of `any` in component props (aim to zero).",
      "Editor responsiveness on design-system files."
    ],
    code: {
      lang: "js",
      src: "const action = { type: 'add' };\nconsole.log(action.item === undefined ? 'missing item: TypeScript would reject this dispatch' : 'ok');",
      see: "`missing item: TypeScript would reject this dispatch`. A discriminated action union catches it at compile time."
    },
    add: "A strong answer types props plainly with ReactNode children, extends native attributes with ComponentProps, uses generics to keep item types, applies polymorphic types only to primitives, and types hooks and context so missing values and invalid actions are caught."
  },
  sources: [
    ["React Docs: Using TypeScript", "https://react.dev/learn/typescript"],
    ["React TypeScript Cheatsheet", "https://react-typescript-cheatsheet.netlify.app/"],
    ["TypeScript Handbook: Generics", "https://www.typescriptlang.org/docs/handbook/2/generics.html"]
  ],
  code: `import { createContext, useContext, useReducer, useRef, useState } from 'react';
import type { ComponentProps, ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';

// 1. Plain props with children
type CardProps = { title: string; children: ReactNode; onClose?: () => void };
export function Card({ title, children, onClose }: CardProps) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
      {onClose && <button onClick={onClose}>Close</button>}
    </section>
  );
}

// 2. Extend a native element
type ButtonProps = ComponentProps<'button'> & { variant?: 'primary' | 'ghost' };
export function Button({ variant = 'primary', ...rest }: ButtonProps) {
  return <button className={\`btn btn-\${variant}\`} {...rest} />;
}

// 3. Generic component: T is inferred from items
type ListProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
};
export function List<T>({ items, getKey, renderItem }: ListProps<T>) {
  return <ul>{items.map((item) => <li key={getKey(item)}>{renderItem(item)}</li>)}</ul>;
}
// <List items={products} getKey={(p) => p.id} renderItem={(p) => p.name} />  // p is Product

// 4. Polymorphic primitive
type TextProps<E extends ElementType> = { as?: E; children: ReactNode } &
  Omit<ComponentPropsWithoutRef<E>, 'as' | 'children'>;
export function Text<E extends ElementType = 'span'>({ as, children, ...rest }: TextProps<E>) {
  const Tag = as ?? 'span';
  return <Tag {...rest}>{children}</Tag>;
}
// <Text as="label" htmlFor="email">Email</Text>   // label props allowed
// <Text as="a" href="/help">Help</Text>             // anchor props allowed

// 5. Hooks and a safe context
type Item = { id: string; name: string };
type Action = { type: 'add'; item: Item } | { type: 'remove'; id: string } | { type: 'clear' };

function cartReducer(state: Item[], action: Action): Item[] {
  switch (action.type) {
    case 'add': return [...state, action.item];
    case 'remove': return state.filter((i) => i.id !== action.id);
    case 'clear': return [];
  }
}

type CartValue = { items: Item[]; dispatch: React.Dispatch<Action> };
const CartContext = createContext<CartValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  return <CartContext.Provider value={{ items, dispatch }}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}

export function SearchBox() {
  const [query, setQuery] = useState('');                 // inferred string
  const [user, setUser] = useState<Item | null>(null);    // nullable needs a type
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <input
      ref={inputRef}
      value={query}
      onChange={(e) => setQuery(e.target.value)}          // event type inferred
      onFocus={() => inputRef.current?.select()}
    />
  );
}`,
  walk: [
    "`Card` uses a plain props type with `ReactNode` children and an optional handler.",
    "`Button` extends `ComponentProps<'button'>`, so every native button attribute is accepted and passed through with `...rest`.",
    "`List<T>` is generic: when given products, `T` becomes Product, so `getKey` and `renderItem` receive Products.",
    "`Text` is polymorphic: `as` decides the element, and the allowed props follow it (htmlFor for label, href for a).",
    "The cart reducer uses a discriminated action union, so each action must have the right fields.",
    "`useCart` throws outside the provider and returns `CartValue`, never undefined.",
    "`useState<Item | null>(null)` and `useRef<HTMLInputElement>(null)` give the hooks their full types."
  ],
  blocks: {
    main: ["tsx", "Props, native attributes, a generic list, a polymorphic Text, a typed reducer and a safe context"],
    intro: "Why a generic List works for any item type, shown with plain JavaScript:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "A list that only uses the functions it is given",
        src: "function renderList(items, getKey, renderItem) {\n  return items.map((item) => getKey(item) + ': ' + renderItem(item));\n}\nconst products = [{ id: 'p1', name: 'MacBook Air' }, { id: 'p2', name: 'iPad' }];\nconst users = [{ email: 'ana@example.com', name: 'Ana' }];\nconsole.log(renderList(products, (p) => p.id, (p) => p.name).join(' | '));\nconsole.log(renderList(users, (u) => u.email, (u) => u.name).join(' | '));",
        out: "p1: MacBook Air | p2: iPad\nana@example.com: Ana",
        notes: [
          "The TypeScript version adds T so each callback knows exactly which item type it receives."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "pattern", label: "Pattern (0 plain props, 1 extend native, 2 generic, 3 polymorphic, 4 safe context)", min: 0, max: 4, value: 2 }
    ],
    run: v => [
      "<b style='color:#4ade80'>Plain props:</b> <code>type CardProps = { title: string; children: ReactNode }</code>. Use for most components.",
      "<b style='color:#4ade80'>Extend native:</b> <code>ComponentProps&lt;'button'&gt; &amp; { variant?: ... }</code>. All button attributes pass through.",
      "<b style='color:#4ade80'>Generic:</b> <code>List&lt;T&gt;</code> keeps the item type through getKey and renderItem.",
      "<b style='color:#facc15'>Polymorphic:</b> powerful for design-system primitives; harder to read, so use sparingly.",
      "<b style='color:#4ade80'>Safe context:</b> default undefined plus a hook that throws, so consumers never handle undefined."
    ][v.pattern]
  },
  exercises: [
    [
      "Accept native attributes",
      "Your `IconButton` should accept `aria-label`, `disabled` and `onClick` like a normal button, plus an `icon` prop. How do you type it?",
      "Reuse what React already defines.",
      "`type IconButtonProps = React.ComponentProps<'button'> & { icon: React.ReactNode }`, and spread the rest onto the button."
    ],
    [
      "Fix the null state",
      "`const [user, setUser] = useState(null); setUser({ id: '1' });` fails to compile. Why, and what is the fix?",
      "What type was inferred?",
      "The state was inferred as null. Write `useState<User | null>(null)`."
    ],
    [
      "Make a Select generic",
      "A Select takes `options`, `getLabel` and `onChange(option)`. How do you make onChange receive the exact option type?",
      "Use a type parameter.",
      "`function Select<T>({ options, getLabel, onChange }: { options: T[]; getLabel: (o: T) => string; onChange: (o: T) => void })`."
    ]
  ],
  myths: [
    ["You must use React.FC for components.", "Plain functions with typed props are simpler and do not add implicit children."],
    ["You must type every event handler manually.", "Inline handlers are inferred; types are needed only for separately defined handlers."],
    ["Polymorphic components are always a good idea.", "They are powerful but complex; use them for primitives, not everyday components."],
    ["forwardRef is required to pass refs.", "In React 19, function components receive ref as a normal prop."],
    ["useRef<HTMLInputElement>(null).current is always set.", "It is null until mounted; check it before use."]
  ],
  mistakes: [
    "Re-declaring native props instead of extending ComponentProps.",
    "Using any for list items instead of generics.",
    "useState(null) without a type parameter.",
    "Context created with a fake default object that hides missing providers.",
    "Loose action types for reducers."
  ],
  say: "I type props with a plain type and destructure them, using React.ReactNode for children; inline handlers are inferred, and separate ones use types like React.ChangeEvent<HTMLInputElement>. To wrap native elements I extend React.ComponentProps<'button'> and spread the rest, so attributes like disabled and aria-label just work. For reusable components like List or Select I use generics: List<T> with items: T[] and renderItem: (item: T) => ReactNode, so T is inferred and callbacks get the real item type. For design-system primitives I sometimes add a polymorphic as prop typed with E extends ElementType and ComponentPropsWithoutRef<E>, but I keep that to primitives because the types are complex. For hooks I give useState a type when the initial value is incomplete, like User | null, type refs with the element, type reducer actions as a discriminated union, and create context with undefined plus a useX hook that throws outside the provider. In React 19, ref is a normal prop, so forwardRef is rarely needed.",
  follow: [
    "Close with: let types flow from usage, and keep clever types for primitives only.",
    ["How do you write a generic arrow component in a .tsx file?", "Use `<T,>(props: Props<T>) => ...` so the parser does not treat <T> as JSX."],
    ["What is ComponentPropsWithoutRef for?", "Getting an element's props without the ref, useful when ref is handled separately."],
    ["How do you type a component that accepts either href or onClick?", "A discriminated union of props, such as variant: 'link' with href or variant: 'button' with onClick."],
    ["Why throw in the context hook instead of returning undefined?", "It gives a clear error at the mistake and lets every consumer use a non-undefined type."]
  ],
  check: [
    ["Which type should children have?", "React.ReactNode."],
    ["How do you accept all native button attributes?", "Extend React.ComponentProps<'button'>."]
  ],
  quiz: [
    ["Why does useState(null) need a type parameter?", "Otherwise the state type is inferred as only null."],
    ["What does List<T> achieve?", "Keeps the item type so callbacks receive the exact type."],
    ["Which type describes an element or component for an as prop?", "React.ElementType."],
    ["Do function components need forwardRef in React 19?", "Rarely; ref is passed as a normal prop."]
  ],
  keys: [
    "Plain props types; ReactNode for children; inferred inline handlers.",
    "Extend native elements with ComponentProps.",
    "Generics keep item types; polymorphic types only for primitives.",
    "Type hooks where inference falls short; safe context hook that throws."
  ],
  moreKeys: [
    "Discriminated unions for reducer actions and shape-changing props.",
    "React 19: ref is a prop."
  ],
  rule: "Type the props, reuse the platform's types, and let generics carry the rest.",
  portal: {
    good: [
      "Plain props type with ReactNode children; extend natives with ComponentProps<'button'>; generic List<T> keeps item types.",
      "Polymorphic as via ElementType for primitives only; useState<User | null>, useRef<HTMLInputElement>, action unions, context + throwing hook."
    ],
    code: {
      lang: "tsx",
      tags: ["typescript", "react", "generics"],
      src: "type ListProps<T> = { items: T[]; getKey: (i: T) => string; renderItem: (i: T) => ReactNode };\nfunction List<T>({ items, getKey, renderItem }: ListProps<T>) { /* ... */ }"
    }
  }
});
