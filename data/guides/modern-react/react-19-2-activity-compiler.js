registerGuide("react-19-2-activity-compiler", {
  id: "react-19-2-activity-compiler",
  track: "modern-react",
  order: 7,
  level: "Hard",
  title: "Activity, useEffectEvent and the React Compiler: what changed in React 19.2",
  replacesTitle: "What changed in React 19.2?",
  concepts: ["react", "react 19.2", "activity", "useEffectEvent", "react compiler", "performance"],
  goal: "You will be able to explain three recent additions in plain words: `<Activity>` for hiding part of the UI while keeping its state, `useEffectEvent` for reading the latest props inside an effect without restarting it, and the React Compiler, which adds memoisation for you at build time. You will also know what problem each one removes.",
  expects: "The interviewer wants to see that you follow React's direction and understand the problems behind new APIs, not just their names. For each feature, describe the old workaround, what the new API does instead, and one rule or limitation.",
  ask: [
    "What does `<Activity mode=\"hidden\">` do differently from not rendering a component?",
    "What problem does `useEffectEvent` solve, and where may you call the function it returns?",
    "What does the React Compiler do, and does it mean you never write `useMemo` again?",
    "What must your code follow for the compiler to work safely?"
  ],
  words: [
    ["Activity", "A React component, `<Activity mode=\"visible\" | \"hidden\">`, that can hide its children while keeping their state, instead of unmounting them."],
    ["Unmount", "Removing a component completely. Its state is lost and its effects are cleaned up."],
    ["Hidden mode", "In `<Activity mode=\"hidden\">` the children are hidden from the page, their effects are cleaned up, and their updates are done at low priority. State is kept."],
    ["Pre-rendering", "Rendering a hidden part of the UI in the background, such as the next tab, so it appears instantly when shown."],
    ["Effect", "Code in `useEffect` that keeps a component in sync with something outside React, such as a chat connection."],
    ["Dependency array", "The list after an effect, such as `[roomId]`. When any value changes, the effect cleans up and runs again."],
    ["Effect Event", "A function from `useEffectEvent(fn)` that always sees the latest props and state but is not a dependency, so changing those values does not restart the effect."],
    ["React Compiler", "A build-time tool (for example `babel-plugin-react-compiler`) that analyses components and adds memoisation automatically."],
    ["Memoisation", "Remembering a result so it is reused when inputs have not changed, like `useMemo`, `useCallback` and `React.memo` do by hand."],
    ["Rules of React", "The rules components must follow: render must be pure, props and state must not be mutated, and hooks are called at the top level."],
    ["Pure render", "Rendering that only calculates JSX from props and state, without changing outside variables or causing side effects."],
    ["eslint-plugin-react-hooks", "The official lint plugin. Its newer rules flag code that breaks the Rules of React and would stop the compiler from optimising it."]
  ],
  like: [
    "Three helpers in a busy kitchen",
    "Activity is putting a pan on the back burner instead of throwing it away: it stays warm, ready to bring forward. An Effect Event is a note on the fridge you can update any time without restarting the oven. The Compiler is an assistant who quietly remembers which dishes have not changed so you do not cook them twice.",
    [
      ["Activity hidden", "Back burner: kept, not thrown away, not in front of you."],
      ["Unmounting", "Throwing the dish away and starting from scratch later."],
      ["useEffectEvent", "Reading the latest note on the fridge without restarting the oven."],
      ["React Compiler", "An assistant who remembers what you already prepared."]
    ]
  ],
  flow: [
    "1. Activity: hide parts of the UI but keep their state, and pre-render likely next views",
    "2. useEffectEvent: split 'what should restart the effect' from 'what the effect merely reads'",
    "3. React Compiler: add the build plugin and let it memoise components and values",
    "4. Fix lint warnings so code follows the Rules of React",
    "5. Remove manual memoisation only where measurements show it is no longer needed"
  ],
  who: ["Activity keeps state", "useEffectEvent", "no stale deps hacks", "Compiler memoises", "Rules of React"],
  read: "`<Activity>` hides UI without losing its state and can pre-render it in the background. `useEffectEvent` lets an effect read the latest values without restarting. The React Compiler adds memoisation automatically at build time, as long as components follow the Rules of React.",
  explain: [
    "Start with Activity. Before React 19.2, hiding a tab usually meant `{tab === 'a' && <TabA />}`, which unmounts TabA when you switch away, losing its scroll position, form input and loaded data. The alternative, hiding it with CSS, keeps it mounted but its effects keep running and it keeps re-rendering. `<Activity mode={tab === 'a' ? 'visible' : 'hidden'}>` gives you the best of both: the hidden content keeps its state, but React cleans up its effects and renders its updates at low priority. You can also render the next likely view hidden in advance, so switching to it is instant.",
    "Next, useEffectEvent. Imagine a chat effect that connects to `roomId` and shows a notification using the current `theme`. If `theme` is in the dependency array, changing the theme disconnects and reconnects the chat, which is wrong. Leaving it out triggers a lint warning and a stale value. `useEffectEvent` solves this: wrap the notification code in `const onConnected = useEffectEvent(() => showNotification('Connected', theme))`. It always reads the latest `theme`, but it is not a dependency, so only `roomId` restarts the effect. You may call an Effect Event only from inside effects, never during render or pass it to other components.",
    "Finally, the React Compiler, which reached its stable 1.0 release in late 2025. It runs at build time, analyses your components and adds memoisation automatically, so most `useMemo`, `useCallback` and `React.memo` calls written purely for performance become unnecessary. It can only do this safely when your code follows the Rules of React: pure render, no mutation of props or state, hooks at the top level. Where code breaks these rules, the compiler skips that component. So enabling it goes together with the updated `eslint-plugin-react-hooks` rules, and you should keep measuring rather than assume everything got faster."
  ],
  steps: [
    [
      "Use Activity for tabs and panels that should keep state",
      "Replace `{tab === 'reviews' && <Reviews />}` with `<Activity mode={tab === 'reviews' ? 'visible' : 'hidden'}><Reviews /></Activity>` for panels where users expect to come back to the same place.",
      "Why: scroll position, typed text and loaded data survive switching, and hidden panels stop running effects."
    ],
    [
      "Pre-render the next likely view",
      "Render the view users usually go to next inside `<Activity mode=\"hidden\">`. React prepares it in the background at low priority, and switching to it is instant.",
      "Do this only for one or two likely views; pre-rendering everything wastes memory and CPU."
    ],
    [
      "Find effects that restart for the wrong reasons",
      "Look for effects with values in their dependency array that are only read, not reacted to, such as theme, analytics settings or the latest cart count used in a log message.",
      "A sign: you were tempted to silence the exhaustive-deps lint warning."
    ],
    [
      "Move those reads into an Effect Event",
      "`const onConnected = useEffectEvent(() => showNotification('Connected!', theme));` then call `onConnected()` inside the effect. Keep only `roomId` in the dependency array.",
      "Call Effect Events only from effects. Do not put them in dependency arrays and do not pass them to children."
    ],
    [
      "Enable the React Compiler and the lint rules",
      "Install `babel-plugin-react-compiler` (or use your framework's option, such as `reactCompiler: true` in Next.js) and the latest `eslint-plugin-react-hooks`. Fix the reported rule breaks, such as mutating props or reading refs during render.",
      "Roll it out gradually on large apps, for example one folder at a time, and compare performance."
    ],
    [
      "Simplify manual memoisation carefully",
      "Once the compiler is on and verified, stop adding new `useMemo` and `useCallback` for performance. Keep existing ones where they control effect dependencies or where removing them changes behaviour.",
      "Measure with the React Profiler; the compiler shows a 'Memo' badge on components it optimised."
    ]
  ],
  detail: {
    gives: "Tabs that keep their place, effects that restart only when they should, and fast components without hand-written memoisation everywhere.",
    not: "None of these fix slow code by themselves. Activity still renders hidden content, Effect Events do not replace correct dependencies, and the compiler cannot optimise code that breaks the Rules of React."
  },
  tables: [
    {
      at: 1,
      title: "Ways to hide a panel",
      head: ["Approach", "State kept?", "Effects while hidden", "Updates while hidden"],
      rows: [
        ["`{show && <Panel />}`", "No (unmounted)", "Cleaned up", "None"],
        ["CSS `display: none`", "Yes", "Keep running", "Normal priority"],
        ["`<Activity mode=\"hidden\">`", "Yes", "Cleaned up", "Low priority"]
      ],
      note: "Activity combines keeping state with stopping effects, which neither older approach did."
    },
    {
      at: 5,
      title: "Old workaround and new API",
      head: ["Problem", "Old workaround", "React 19.2 or Compiler"],
      rows: [
        ["Keep tab state when hidden", "Lift state up or hide with CSS", "`<Activity>`"],
        ["Read latest value in an effect without restarting", "A ref updated on every render, or disabling the lint rule", "`useEffectEvent`"],
        ["Avoid unnecessary re-renders", "Manual `useMemo`, `useCallback`, `React.memo`", "React Compiler"]
      ],
      note: "Each new API replaces a pattern that was easy to get wrong."
    }
  ],
  more: {
    4: {
      how: "This models the difference between a dependency and an Effect Event read:",
      lang: "js",
      code: "let connections = 0;\nconst deps = { roomId: 'general' };\nconst latest = { theme: 'light' };\nfunction runEffectIfDepsChanged(prev, next) {\n  if (prev.roomId !== next.roomId) connections++;\n}\nrunEffectIfDepsChanged({}, deps);\nlatest.theme = 'dark'; // read by the Effect Event, not a dependency\nrunEffectIfDepsChanged(deps, deps);\nconsole.log('connections:', connections, '| theme used:', latest.theme);",
      out: "connections: 1 | theme used: dark",
      see: "Changing the theme did not reconnect, yet the next notification still uses the latest theme."
    }
  },
  staff: [
    "Once you're comfortable with the APIs, plan the compiler rollout like a migration: enable the lint rules first, fix violations, then enable the compiler folder by folder with performance checks.",
    "Use Activity deliberately for memory: each hidden subtree stays in memory, so on low-end devices limit how many panels you keep alive and unmount rarely used ones.",
    "Teach Effect Events as a tool for a specific split, not a way to silence lint warnings. If a value should restart the effect, it belongs in the dependency array.",
    "Keep an eye on what the compiler cannot do: it does not virtualise long lists, fix slow algorithms or reduce network requests. Profiling still decides the next optimisation."
  ],
  deeper: {
    titles: [
      "Rolling out the compiler: lint first, then folder by folder",
      "Activity and memory on low-end devices",
      "Effect Events are not a lint silencer",
      "What the compiler cannot fix"
    ],
    next: ["useeffect-deps-cleanup", "memo-usememo-usecallback", "use-transition-deferred"]
  },
  practice: {
    title: "Spot the right tool",
    after: 3,
    points: [
      ["Tab loses its scroll when hidden", "Activity."],
      ["Chat reconnects when the theme changes", "useEffectEvent for the theme read."],
      ["Many useCallback calls just for performance", "React Compiler, after fixing lint rules."]
    ]
  },
  senior: {
    layers: {
      title: "Using the 19.2 features well",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Hidden tab loses input", "Conditional rendering unmounts it", "`<Activity mode=\"hidden\">`"],
        ["Hidden tab still polls the server", "Hidden with CSS, effects keep running", "Activity cleans up effects when hidden"],
        ["Effect reconnects on unrelated changes", "Read-only value in dependencies", "Move the read into useEffectEvent"],
        ["Compiler skipped a component", "Breaks the Rules of React (mutation, impure render)", "Fix the code flagged by the lint plugin"],
        ["Memory grows with many hidden panels", "Too many Activity boundaries kept alive", "Keep only likely panels hidden; unmount the rest"]
      ],
      note: "Each feature has one job; using it for something else causes new bugs."
    },
    groups: [
      [
        "Effect Event rules",
        [
          ["Allowed", "Call it inside useEffect, useLayoutEffect or useInsertionEffect."],
          ["Not allowed", "Call it during render, pass it as a prop, or list it in dependencies."]
        ]
      ]
    ],
    measure: [
      "React Profiler: render counts before and after enabling the compiler.",
      "Memory usage when several panels are hidden with Activity."
    ],
    code: {
      lang: "js",
      src: "const before = { renders: 48 };\nconst after = { renders: 9 };\nconsole.log('renders per interaction:', before.renders, '->', after.renders);",
      see: "`renders per interaction: 48 -> 9`. The kind of change you verify in the Profiler after enabling the compiler."
    },
    add: "A strong answer explains the problem each feature removes, how Activity differs from unmounting and CSS hiding, the strict rules for Effect Events, and that the compiler depends on the Rules of React and still needs measuring."
  },
  sources: [
    ["React Blog: React 19.2", "https://react.dev/blog/2025/10/01/react-19-2"],
    ["React Docs: useEffectEvent", "https://react.dev/reference/react/useEffectEvent"],
    ["React Docs: React Compiler", "https://react.dev/learn/react-compiler"]
  ],
  code: `import { Activity, useEffect, useEffectEvent, useState } from 'react';

// 1. Activity: switch tabs without losing each tab's state
export function ProductTabs() {
  const [tab, setTab] = useState('details');
  return (
    <>
      <button onClick={() => setTab('details')}>Details</button>
      <button onClick={() => setTab('reviews')}>Reviews</button>

      <Activity mode={tab === 'details' ? 'visible' : 'hidden'}>
        <Details />
      </Activity>
      <Activity mode={tab === 'reviews' ? 'visible' : 'hidden'}>
        <Reviews />   {/* keeps scroll and typed review text when hidden */}
      </Activity>
    </>
  );
}

// 2. useEffectEvent: reconnect only when the room changes
export function ChatRoom({ roomId, theme }) {
  const onConnected = useEffectEvent(() => {
    showNotification('Connected!', theme);   // always the latest theme
  });

  useEffect(() => {
    const connection = createConnection(roomId);
    connection.on('connected', () => onConnected());
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);                               // theme is NOT a dependency

  return <h2>Welcome to {roomId}</h2>;
}

// 3. React Compiler: no manual memo needed for this component
// next.config.js  ->  { reactCompiler: true }
// or babel.config.js ->  plugins: ['babel-plugin-react-compiler']
export function PriceList({ items, currency }) {
  // The compiler memoises this calculation and the JSX for you
  const visible = items.filter((i) => i.inStock);
  return <ul>{visible.map((i) => <li key={i.id}>{i.price} {currency}</li>)}</ul>;
}`,
  walk: [
    "Each tab is wrapped in Activity, so switching hides the other tab instead of unmounting it. Its state stays, and its effects are cleaned up while hidden.",
    "`onConnected` is an Effect Event. It reads the latest `theme` whenever it is called.",
    "The effect depends only on `roomId`, so changing the theme does not disconnect and reconnect the chat.",
    "`PriceList` has no useMemo or memo. With the compiler enabled, React memoises the filtered list and JSX automatically, because the component follows the Rules of React."
  ],
  blocks: {
    main: ["jsx", "Activity for tabs, useEffectEvent for chat, compiler-friendly component"],
    intro: "The workaround useEffectEvent replaces, and the dependency idea as a small model:",
    blocks: [
      "main",
      {
        lang: "jsx",
        title: "The old ref workaround",
        src: "// Before useEffectEvent: keep the latest theme in a ref by hand\nconst themeRef = useRef(theme);\nthemeRef.current = theme;            // updated every render (also breaks compiler rules)\nuseEffect(() => {\n  const c = createConnection(roomId);\n  c.on('connected', () => showNotification('Connected!', themeRef.current));\n  c.connect();\n  return () => c.disconnect();\n}, [roomId]);",
        notes: [
          "useEffectEvent does the same job safely and readably."
        ]
      },
      {
        lang: "js",
        title: "Only dependencies restart the effect",
        src: "let connections = 0;\nconst deps = { roomId: 'general' };\nconst latest = { theme: 'light' };\nfunction runEffectIfDepsChanged(prev, next) {\n  if (prev.roomId !== next.roomId) connections++;\n}\nrunEffectIfDepsChanged({}, deps);       // first render: connect\nlatest.theme = 'dark';                  // read by the Effect Event only\nrunEffectIfDepsChanged(deps, deps);     // roomId unchanged: no reconnect\nconsole.log('connections:', connections, '| theme used:', latest.theme);",
        out: "connections: 1 | theme used: dark",
        notes: [
          "One connection, and the latest theme is still used."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "approach", label: "Hide tab with (0 = conditional render, 1 = CSS, 2 = Activity)", min: 0, max: 2, value: 0 }
    ],
    run: v => [
      "<b style='color:#f87171'>State lost.</b> Switching back resets scroll, typed text and reloads data.",
      "<b style='color:#facc15'>State kept, but effects keep running</b> (polling, subscriptions) and updates use normal priority.",
      "<b style='color:#4ade80'>State kept, effects cleaned up,</b> hidden updates run at low priority. Switching back is instant."
    ][v.approach]
  },
  exercises: [
    [
      "Pick the API",
      "A search page has a filters panel users open and close often. Closing it loses their selections. Which feature helps?",
      "Do you want to keep state while hidden?",
      "Wrap the panel in `<Activity mode={open ? 'visible' : 'hidden'}>` so selections survive closing."
    ],
    [
      "Fix the reconnecting chat",
      "An effect depends on `[roomId, theme]` and reconnects whenever the theme changes. How do you fix it properly?",
      "Is theme something to react to, or just to read?",
      "Move the code that reads `theme` into `useEffectEvent` and call it from the effect. Keep only `roomId` as a dependency."
    ],
    [
      "Compiler skipped my component",
      "The compiler did not optimise a component that does `props.items.sort()` during render. Why?",
      "What does sort do to the array?",
      "`sort()` mutates the props array, which breaks the Rules of React. Use `[...props.items].sort()` or `toSorted()`."
    ]
  ],
  myths: [
    ["Activity hidden is the same as display: none.", "Activity also cleans up effects and lowers update priority; CSS hiding does neither."],
    ["useEffectEvent lets you ignore dependencies.", "It is only for values the effect reads but should not react to; real dependencies stay in the array."],
    ["You can call an Effect Event anywhere.", "Only from inside effects."],
    ["The compiler makes every app fast.", "It removes unnecessary re-renders but does not fix slow algorithms, huge lists or network waits."],
    ["With the compiler you must delete all useMemo calls.", "Existing ones can stay; stop adding new ones for performance and remove old ones only after measuring."]
  ],
  mistakes: [
    "Using Activity for every panel and keeping too much in memory.",
    "Using useEffectEvent to hide a genuine dependency.",
    "Passing an Effect Event to a child component.",
    "Enabling the compiler without fixing lint violations.",
    "Mutating props or state during render."
  ],
  say: "React 19.2 added Activity and useEffectEvent, and the React Compiler became stable around the same time. Activity lets me hide part of the UI with mode hidden while keeping its state, unlike conditional rendering, and unlike CSS hiding it cleans up effects and renders hidden updates at low priority; I can also pre-render a likely next view. useEffectEvent separates what an effect reacts to from what it only reads: code inside an Effect Event always sees the latest props and state but is not a dependency, so a chat effect depending on roomId does not reconnect when the theme changes. Effect Events may only be called from effects. The React Compiler adds memoisation at build time, so I no longer write useMemo and useCallback purely for performance, but it only optimises code that follows the Rules of React, so I enable the updated hooks lint rules, fix violations, roll it out gradually and keep measuring with the Profiler.",
  follow: [
    "Close with: each API replaces an error-prone workaround, but none replaces measuring.",
    ["What other things came in React 19.2?", "Among others, Performance Tracks in Chrome DevTools, cacheSignal for server caching, and partial pre-rendering APIs in react-dom."],
    ["Does Activity still render hidden content?", "Yes, at low priority, so it is ready when shown; that is why it uses memory and some CPU."],
    ["Why did the old ref workaround clash with the compiler?", "Writing to a ref during render breaks the Rules of React, so the compiler may skip that component."],
    ["How do you see whether the compiler optimised a component?", "React DevTools shows a Memo badge on compiled components."]
  ],
  check: [
    ["How does Activity hidden differ from conditional rendering?", "It keeps the component's state instead of unmounting it, while cleaning up its effects."],
    ["Where may you call a function returned by useEffectEvent?", "Only inside effects."]
  ],
  quiz: [
    ["What does the React Compiler do?", "Adds memoisation automatically at build time."],
    ["What must code follow for the compiler to optimise it?", "The Rules of React: pure render, no mutation of props or state, hooks at the top level."],
    ["Which lint plugin helps prepare code for the compiler?", "eslint-plugin-react-hooks (latest version)."],
    ["Should an Effect Event be listed in the dependency array?", "No."]
  ],
  keys: [
    "Activity hides UI while keeping state, cleaning up effects and lowering priority.",
    "useEffectEvent: read latest values in an effect without restarting it; call only from effects.",
    "The React Compiler memoises automatically when code follows the Rules of React.",
    "Roll out with lint rules first and keep measuring."
  ],
  moreKeys: [
    "Pre-render only one or two likely next views with Activity.",
    "Do not use Effect Events to hide real dependencies."
  ],
  rule: "Hide without losing, read without restarting, memoise without writing it.",
  portal: {
    good: [
      "Activity mode hidden keeps state, cleans up effects, lowers priority; useEffectEvent reads latest values without being a dependency (call only from effects).",
      "React Compiler auto-memoises at build time if code follows the Rules of React; enable lint rules first and measure."
    ],
    code: {
      lang: "jsx",
      tags: ["react", "react 19.2", "activity"],
      src: "<Activity mode={tab === 'reviews' ? 'visible' : 'hidden'}>\n  <Reviews />\n</Activity>"
    }
  }
});
