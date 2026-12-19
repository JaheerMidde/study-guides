registerGuide("component-api-design", {
  id: "component-api-design",
  track: "lld",
  order: 4,
  level: "Medium",
  title: "Design a reusable component API: controlled and uncontrolled, compound and headless",
  concepts: ["low-level design", "component api", "react", "design systems", "accessibility"],
  goal: "You will be able to design a component that many teams can use without asking for a new option every week: decide who owns the state, let people arrange the parts, separate behaviour from appearance, and keep it accessible.",
  expects: "The interviewer gives you something like a Select or a Dialog and watches your questions. They want controlled and uncontrolled use, composition instead of twenty options, keyboard and screen reader support by default, and a plan for changes over time.",
  ask: [
    "Design the API of a reusable Select (or Tabs, or Dialog).",
    "What is the difference between controlled and uncontrolled?",
    "What are compound components and headless components?",
    "How do you stop the number of props from growing?"
  ],
  words: [
    ["Component API", "The props, children and events people use. It is a promise to other developers."],
    ["Controlled", "The parent owns the value and passes `value` and `onChange`."],
    ["Uncontrolled", "The component keeps its own value. The parent can set a `defaultValue`."],
    ["Composition", "Building something by combining small parts, such as `<Card><CardTitle /></Card>`."],
    ["Compound components", "A family of parts that share hidden state, such as `<Tabs>`, `<Tabs.List>` and `<Tabs.Panel>`."],
    ["Headless component", "It gives you behaviour and accessibility but no styles."],
    ["Boolean trap", "Many true/false props that can be combined in ways that make no sense."],
    ["Slot", "A named place where the user can put their own content."],
    ["Prop getter", "A function that returns the props an element needs, such as `getButtonProps()`."],
    ["Ref", "A direct connection to the DOM element, needed for focus and measuring."],
    ["Breaking change", "A change that stops existing code from working."],
    ["Escape hatch", "A safe way to do something unusual without changing the component."]
  ],
  like: [
    "Building blocks and a ready-made toy",
    "A ready-made toy castle is quick, but if you want a second tower, you must ask the factory. Building blocks let each child make their own castle, and the blocks always fit together because their connectors are the same.",
    [
      ["Ready-made castle", "One component with many options."],
      ["Asking the factory", "Requesting another prop."],
      ["Blocks", "Compound components."],
      ["The connectors", "Shared state through Context."],
      ["Blocks without colour", "Headless: you decide the look."]
    ]
  ],
  flow: [
    "1. Collect real uses, then write the code people would like to type",
    "2. Decide who owns the state: support both ways",
    "3. Prefer composition to more options",
    "4. Build in keyboard, focus and labels",
    "5. Pass on native props and refs, and plan for change"
  ],
  who: ["usage first", "who owns state", "compose", "accessible by default", "easy to extend"],
  read: "Write the usage before the implementation. If the usage reads well for the simple case and the unusual case, the API is good.",
  explain: [
    "A reusable component is a product, and developers are its users. Start with three real uses and write the code you wish you could type. The simple case should be one line. The unusual case should be possible without changing the component.",
    "First decide who owns the state. In an uncontrolled component, the component remembers its own value: `<Tabs defaultValue='a'>`. This is perfect for simple pages. In a controlled one, the parent owns it: `<Tabs value={tab} onValueChange={setTab}>`. This is needed when something else depends on the value, such as the URL. Good libraries support both with a small hook: if `value` is passed, use it, otherwise use internal state, and call the change handler in both cases.",
    "Next, avoid growing options. `showIcon`, `iconRight`, `iconColor` and `hideTitle` are signs that people want to arrange parts. Let them: give them `<Dialog.Title>` and `<Dialog.Footer>` and allow any content inside. These are compound components. The parts share state through Context, so users do not have to connect them. If teams need very different looks, go one step further and offer a headless version that handles keyboard, focus and ARIA, and leaves all styles to them. Finally, behave like the platform: pass native props on, support `ref` and `className`, and never remove accessibility because a design looks nicer without it."
  ],
  steps: [
    ["Write the usage first", "Type the simple, the controlled and the unusual case before any implementation.", "Bad names and missing features show up in minutes."],
    ["Support both kinds of state", "Accept `value`, `defaultValue` and `onValueChange`.", "Simple pages stay simple, and complex ones stay possible."],
    ["Turn options into parts", "Replace groups of props with `children` or sub-components.", "Users can arrange things you did not think of."],
    ["Share state with Context", "The parent provides it, and the parts read it. Give a clear error if a part is used alone.", "Users never connect ids and handlers by hand."],
    ["Build in accessibility", "Roles, labels, keyboard and focus belong inside the component.", "Hundreds of uses become accessible at once."],
    ["Behave like the platform", "Spread the remaining props, forward `ref`, merge `className`, and call the user's handler as well as your own.", "This removes most requests for new props."]
  ],
  detail: {
    gives: "A component that fits uses you did not plan for, with fewer options and fewer breaking changes.",
    not: "Not everything needs to be flexible. A component used once should stay simple and specific."
  },
  tables: [
    {
      at: 3,
      title: "Four ways to offer flexibility",
      head: ["Style", "Example", "Best when"],
      rows: [
        ["Simple props", "`<Button variant='primary'>`", "There are a few clear choices"],
        ["Children or slots", "`<Card footer={<Pay />}>`", "Content differs, the layout stays"],
        ["Compound parts", "`<Tabs.List>`, `<Tabs.Panel>`", "Users arrange parts that share state"],
        ["Headless", "`useSelect()` or unstyled parts", "Same behaviour, very different looks"]
      ],
      note: "Each row gives more freedom and asks more from the user. Use the first one that is enough."
    }
  ],
  more: {
    2: {
      how: "The rule behind 'controlled or uncontrolled', without React:",
      lang: "js",
      code: "function createValue({ value, defaultValue, onChange }) {\n  let inner = defaultValue;\n  const isControlled = value !== undefined;\n  return {\n    get: () => (isControlled ? value : inner),\n    set: (next) => { if (!isControlled) inner = next; onChange?.(next); },\n  };\n}\nconst free = createValue({ defaultValue: 'a' });\nfree.set('b');\nconst owned = createValue({ value: 'a', onChange: (v) => console.log('parent is asked for', v) });\nowned.set('b');\nconsole.log('uncontrolled:', free.get(), '| controlled:', owned.get());",
      out: "parent is asked for b\nuncontrolled: b | controlled: a",
      see: "The controlled one stays on 'a' until the parent agrees and passes a new value."
    }
  },
  staff: [
    "Once you're comfortable with the patterns, treat the API as a contract: version it, announce changes early, and offer automatic code changes (codemods) for large renames.",
    "Collect how the component is really used, for example by searching the codebase for props, before you remove or change anything.",
    "Consider building on a tested headless library. Focus management in menus and dialogs takes much longer than it seems.",
    "Use types to forbid combinations that make no sense, such as a link button with `type='submit'`."
  ],
  deeper: {
    titles: ["Changing an API safely", "Looking at real usage", "Building on a headless library", "Types that prevent mistakes"],
    next: ["tabs-compound-components", "controlled-vs-uncontrolled", "dropdown-menu-button"]
  },
  practice: {
    title: "Design a Select on paper",
    after: 1,
    points: [
      ["Simple", "`<Select options={sizes} defaultValue='M' />`"],
      ["Controlled", "`value` and `onValueChange`, connected to the URL."],
      ["Unusual", "Options with pictures, and a 'create new' button at the end."]
    ]
  },
  senior: {
    layers: {
      title: "API problems you will see in reviews",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["`isPrimary isDanger isLarge` together", "Boolean trap", "One `variant` and one `size`"],
        ["A new prop every sprint", "Layout controlled by options", "Offer parts and children"],
        ["Teams copy the component", "They cannot add a class, ref or attribute", "Pass on native props"],
        ["React warns about changing controlled to uncontrolled", "`value` was undefined at first", "Use `null` or an empty string for 'nothing'"],
        ["The user's onClick is ignored", "Your handler replaced it", "Call both"]
      ],
      note: "A copied component is feedback about its API."
    },
    groups: [["Names that work well", [
      ["Values", "`value`, `defaultValue`, `onValueChange`. Also `open`, `defaultOpen`, `onOpenChange`."],
      ["Choices", "`variant` and `size` with words, not several booleans."]
    ]]],
    measure: ["Number of props and how many are actually used.", "How many teams copied the component instead of using it."],
    code: {
      lang: "js",
      src: "const booleans = ['primary', 'danger', 'ghost', 'link'];\nconsole.log(2 ** booleans.length + ' combinations with booleans, ' + booleans.length + ' with one variant prop');",
      see: "`16 combinations with booleans, 4 with one variant prop`. Most of the 16 make no sense, but you would have to handle them."
    },
    add: "A strong answer starts from usage, supports controlled and uncontrolled state, uses composition for layout, shares state with Context, builds in accessibility, behaves like native elements, and plans for change."
  },
  sources: [
    ["React: Sharing State Between Components (controlled and uncontrolled)", "https://react.dev/learn/sharing-state-between-components"],
    ["React: Passing Data Deeply with Context", "https://react.dev/learn/passing-data-deeply-with-context"],
    ["Radix Primitives: Introduction", "https://www.radix-ui.com/primitives/docs/overview/introduction"]
  ],
  code: `import { createContext, useContext, useId, useState } from 'react';

// Works with the parent's state or with its own
function useControllable({ value, defaultValue, onChange }) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = (next) => {
    if (next === current) return;
    if (!controlled) setInner(next);
    onChange?.(next);
  };
  return [current, set];
}

const Ctx = createContext(null);
const useDisclosure = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('Disclosure parts must be inside <Disclosure>');
  return ctx;
};

export function Disclosure({ open, defaultOpen = false, onOpenChange, children }) {
  const [isOpen, setOpen] = useControllable({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const panelId = useId();
  return <Ctx.Provider value={{ isOpen, setOpen, panelId }}>{children}</Ctx.Provider>;
}

Disclosure.Button = function DisclosureButton({ onClick, ...props }) {
  const { isOpen, setOpen, panelId } = useDisclosure();
  return (
    <button
      type="button"
      {...props}                                     // className, ref, data-*, aria-label…
      aria-expanded={isOpen}
      aria-controls={panelId}
      onClick={(e) => {
        onClick?.(e);                                // the user's handler runs first
        if (!e.defaultPrevented) setOpen(!isOpen);   // and it can cancel ours
      }}
    />
  );
};

Disclosure.Panel = function DisclosurePanel(props) {
  const { isOpen, panelId } = useDisclosure();
  return <div {...props} id={panelId} hidden={!isOpen} />;
};

/* Simple:      <Disclosure><Disclosure.Button>Details</Disclosure.Button>
                  <Disclosure.Panel>…</Disclosure.Panel></Disclosure>
   Controlled:  <Disclosure open={open} onOpenChange={setOpen}>…</Disclosure>
   Custom look: pass className to any part. No styles are built in. */`,
  walk: [
    "`useControllable` uses the parent's value if there is one, and its own state otherwise. The change handler runs in both cases.",
    "Context connects the parts, and `useId` creates matching ids, so users do not wire anything.",
    "Using a part outside its parent gives a helpful error.",
    "The button passes on all native props and calls the user's `onClick` before its own. `preventDefault` can cancel the toggle.",
    "The three examples at the end are the usage that the design started from."
  ],
  blocks: {
    main: ["jsx", "A headless, compound Disclosure that works controlled and uncontrolled"],
    intro: "The same card, designed with options and then with parts:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "Options compared with composition",
        src: "// Every new wish needs another prop\n<Card title=\"Plan\" showIcon iconRight badge=\"New\" footerText=\"Cancel any time\" hideDivider />\n\n// Users arrange the parts themselves\n<Card>\n  <Card.Header>Plan <Badge>New</Badge></Card.Header>\n  <p>Everything in Basic, plus reports.</p>\n  <Card.Footer>Cancel any time</Card.Footer>\n</Card>",
        notes: ["The second version needs no change when someone wants two badges."]
      },
      {
        lang: "js",
        title: "Call the user's handler and your own",
        src: "const callBoth = (theirs, ours) => (event) => { theirs?.(event); if (!event.defaultPrevented) ours(event); };\nconst log = [];\nconst click = (theirs) => { const e = { defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } }; callBoth(theirs, () => log.push('toggle'))(e); };\nclick(undefined);\nclick(() => log.push('track'));\nclick((e) => { log.push('blocked'); e.preventDefault(); });\nconsole.log(log);",
        out: "[ 'toggle', 'track', 'toggle', 'blocked' ]",
        notes: ["In the last click the user cancelled the toggle. This is a good escape hatch."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "looks", label: "How different are the looks? (0 = same, 1 = a few variants, 2 = completely different)", min: 0, max: 2, value: 1 },
      { id: "arrange", label: "Do users rearrange the inside? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.looks === 2) return "<b>Headless.</b> Share the behaviour and accessibility, and let each team style it.";
      if (v.arrange) return "<b>Compound parts</b> with shared Context.";
      return v.looks ? "<b>Simple props</b> such as <code>variant</code> and <code>size</code>." : "<b>Keep it very simple.</b> Children and native props are enough.";
    }
  },
  exercises: [
    ["Fix the props", "`<Button primary large loading outline />` What would you change?", "Which ones exclude each other?", "`<Button variant='outline' size='large' loading />`. Use words for choices, and keep a boolean only for a real yes/no state."],
    ["Controlled or not?", "The open tab must be in the URL so people can share it. Which mode?", "Who owns the value?", "Controlled. The URL is the owner, so pass `value` and update the URL in `onValueChange`."],
    ["Compound or headless?", "Two brands need the same menu behaviour with completely different designs.", "What do they share?", "Headless. They share keyboard, focus and ARIA, and each brand adds its own styles."]
  ],
  myths: [
    ["More props make a component more reusable.", "They often make it harder to use. Composition gives more freedom with less."],
    ["You must choose controlled or uncontrolled.", "A good shared component supports both."],
    ["Headless means no accessibility.", "The opposite: behaviour and accessibility are what it provides."],
    ["Compound components need `React.Children` tricks.", "Context is simpler and works at any depth."],
    ["Every component should be reusable.", "Start with a specific one, and extract it when a second real use appears."]
  ],
  mistakes: [
    "Designing the implementation before the usage.",
    "Boolean props that exclude each other.",
    "Not passing on `ref`, `className` and other native props.",
    "Leaving accessibility to the people who use it."
  ],
  say: "I'd begin with the usage: the simple case, a controlled case and an unusual one, written as I'd like to type them. Then I decide who owns the state. I'd support both: defaultValue for simple pages, and value with onValueChange when the parent needs control, such as keeping a tab in the URL. Next I avoid a growing list of options. When props start to describe layout, I offer parts instead, such as Tabs.List and Tabs.Panel, which share state through Context, so users arrange them freely and never connect ids by hand. If teams need very different looks, I'd separate behaviour from style and offer it headless. Accessibility is inside the component: roles, keyboard, focus and labels. It should also behave like a native element, so I pass on remaining props and the ref, merge class names, and call the user's handler as well as mine. Finally, I treat the API as a promise, so I version it and make changes gradually.",
  follow: [
    "Write the example usage on the board first. It guides the whole conversation.",
    ["How do you handle a breaking change?", "Support both for a while, warn in development, provide a codemod, and remove the old one in the next major version."],
    ["How do you test it?", "Test behaviour with the keyboard and by role, in both controlled and uncontrolled mode."],
    ["When would you not build it yourself?", "For menus, dialogs and comboboxes, I'd start with a tested headless library."],
    ["How do you document it?", "Live examples for the three uses, a table of props, and keyboard behaviour."]
  ],
  check: [
    ["Who owns the value in a controlled component?", "The parent."],
    ["What do compound components share, and how?", "State and ids, usually through Context."]
  ],
  quiz: [
    ["What does headless mean?", "Behaviour and accessibility without styles."],
    ["What is the boolean trap?", "Several true/false props that can be combined in meaningless ways."],
    ["Why spread the remaining props on the native element?", "So users can add classes, refs, labels and test ids without new props."],
    ["What should you write before the implementation?", "The usage examples."]
  ],
  keys: [
    "Usage first: simple, controlled, unusual.",
    "Support both `value` and `defaultValue`.",
    "Composition instead of more options.",
    "Accessible inside, and native-like outside."
  ],
  moreKeys: ["`variant` and `size`, not many booleans.", "The API is a promise to other teams."],
  rule: "Make the simple case one line and the strange case possible.",
  portal: {
    good: [
      "Write the usage first. Support uncontrolled (`defaultValue`) and controlled (`value` + `onValueChange`).",
      "Use compound parts with Context instead of layout props, and headless behaviour when the looks differ a lot.",
      "Build in accessibility, pass on native props and `ref`, and call the user's handlers too."
    ],
    code: { lang: "jsx", tags: ["component api", "react"], src: "<Tabs value={tab} onValueChange={setTab}>\n  <Tabs.List><Tabs.Tab value=\"a\">A</Tabs.Tab></Tabs.List>\n  <Tabs.Panel value=\"a\">…</Tabs.Panel>\n</Tabs>" }
  }
});
