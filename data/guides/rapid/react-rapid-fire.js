registerGuide("react-rapid-fire", {
  id: "react-rapid-fire",
  track: "rapid",
  order: 5,
  level: "Medium",
  title: "React rapid-fire: 15 quick questions (keys, batching, refs, effects, Context and more)",
  concepts: ["react", "hooks", "revision"],
  goal: "You will be able to answer fifteen common React questions briefly and correctly, all from one simple idea: the screen is calculated from state, and React compares the new result with the old one.",
  expects: "Precise words in short answers. Interviewers listen for old or copied answers, such as 'the virtual DOM makes React fast' or 'useEffect is componentDidMount'. One practical example per answer is enough.",
  ask: [
    "Why does a list need keys?",
    "What is batching?",
    "What is the difference between state and a ref?",
    "When do you not need an effect?"
  ],
  words: [
    ["Render", "React calls your component to find out what the screen should look like."],
    ["Commit", "React changes the real page to match the result."],
    ["Reconciliation", "Comparing the new result with the previous one to find what changed."],
    ["State", "Data that a component remembers. Changing it causes a new render."],
    ["Ref", "A box that keeps a value without causing a render, or that points to a DOM element."],
    ["Effect", "Code that connects a component to something outside React, such as a timer or a socket."],
    ["Cleanup", "The function an effect returns to undo its work."],
    ["Batching", "React collects several state updates and renders once."],
    ["Key", "An identity for an item in a list."],
    ["Context", "Passing a value to a whole subtree without props on every level."],
    ["Pure component", "Same props and state, same result, and no changes to anything outside while rendering."],
    ["Stale closure", "A function that still sees values from an older render."]
  ],
  like: [
    "A photographer taking a new photo after each change",
    "Every time something changes, the photographer takes a complete new photo of the plan. An assistant compares it with the last photo and moves only the furniture that is different. The photo is quick to take. Moving furniture is the slow part.",
    [
      ["Taking a photo", "Render."],
      ["Comparing two photos", "Reconciliation."],
      ["Moving the furniture", "Commit."],
      ["Name tags on chairs", "Keys, so the assistant knows which chair moved."],
      ["Waiting until all changes are known", "Batching."]
    ]
  ],
  flow: [
    "Something calls a state setter",
    "React batches the updates and renders the component and its children",
    "It compares the new result with the old one",
    "It commits only the differences to the page",
    "Effects run after that"
  ],
  who: ["set state", "render", "compare", "commit", "effects"],
  read: "Place each question on this line. Keys belong to comparing, batching to step 2, refs skip the whole line, and effects come at the end.",
  explain: [
    "All fifteen answers come from one idea. A component is a function that turns props and state into a description of the screen. When state changes, React calls the function again, compares the two descriptions, and changes only what is different on the real page.",
    "Each render is a snapshot. Props, state and functions inside it belong to that moment. This explains a lot: why `count` does not change right after `setCount`, why a timer can show an old value, and why you use `setCount(c => c + 1)` when the new value depends on the last one.",
    "The second idea is that React is for calculating the screen, and effects are for everything outside it. If you can calculate something while rendering, do that. If something happens because of a click, put it in the click handler. Only connections to the outside world, such as a socket, a timer or a library that changes the DOM, need an effect. Many React bugs are simply effects that should not exist."
  ],
  steps: [
    ["Rendering (questions 1–4)", "What causes a render, reconciliation, keys and batching.", "They are the base for every performance question."],
    ["State (questions 5–7)", "Snapshots and updater functions, state or ref, and where state should live.", "Most beginner bugs are here."],
    ["Effects (questions 8–10)", "What they are for, dependencies and cleanup, and Strict Mode running them twice.", "Interviewers use these to find outdated knowledge."],
    ["Sharing (questions 11–12)", "Context and its cost, and custom hooks.", "They show how you organise larger apps."],
    ["Performance and safety (questions 13–15)", "`memo`, `useMemo` and `useCallback`, error boundaries, and controlled inputs.", "Say when you would not use them, too."],
    ["Connect each answer to the line", "Say whether it is about render, compare, commit or effects.", "One mental picture is easier to remember than fifteen facts."]
  ],
  detail: {
    gives: "Fifteen answers built on one picture, so you can also handle variations.",
    not: "It is for revision. The full React guides explain the reasons and the deeper cases."
  },
  tables: [
    {
      at: 2,
      title: "State or ref?",
      head: ["", "State", "Ref"],
      rows: [
        ["Causes a render?", "Yes", "No"],
        ["Can change during render?", "No", "Don't read or write it there"],
        ["New value available", "In the next render", "At once"],
        ["Good for", "Anything the user sees", "Timer ids, DOM elements, previous values"]
      ],
      note: "Ask one question: should the screen change? If yes, use state."
    },
    {
      at: 3,
      title: "Do I need an effect?",
      head: ["Situation", "Better place"],
      rows: [
        ["Full name from first and last name", "Calculate it while rendering"],
        ["Send the form when the user clicks", "The event handler"],
        ["Reset a form when the user id changes", "Give the form `key={userId}`"],
        ["Load data for a page", "The framework or a query library"],
        ["Connect to a chat server", "Yes, an effect with cleanup"]
      ],
      note: "Only the last row is really about something outside React."
    }
  ],
  more: {
    2: {
      how: "Why three plain updates add one, and three updater functions add three:",
      lang: "js",
      code: "const apply = (start, updates) => updates.reduce((state, u) => (typeof u === 'function' ? u(state) : u), start);\nconst count = 0; // the snapshot of this render\nconsole.log('count + 1, three times:', apply(count, [count + 1, count + 1, count + 1]));\nconst add = (c) => c + 1;\nconsole.log('c => c + 1, three times:', apply(count, [add, add, add]));",
      out: "count + 1, three times: 1\nc => c + 1, three times: 3",
      see: "In the first case every line says 'set it to 1'. The function version works with the latest value."
    }
  },
  staff: [
    "Once you're comfortable with the basics, mention what is changing: the React Compiler can add memoisation automatically, so manual `useMemo` becomes less important where it is used.",
    "Measure before optimising. The Profiler shows which component is slow and why it rendered.",
    "With Server Components, ask first where the code runs. State, effects and event handlers work only in Client Components.",
    "In reviews, question every new effect. Removing one is often the best change."
  ],
  deeper: {
    titles: ["What the compiler changes", "Measure first", "Server or client?", "Questioning effects"],
    next: ["state", "controlled-vs-uncontrolled", "js-output-prediction"]
  },
  practice: {
    title: "Answer from the picture",
    after: 3,
    points: [
      ["Draw the line", "Set state, render, compare, commit, effects."],
      ["Point to it", "For each question, show the place on the line."],
      ["Then answer", "Two sentences and one example."]
    ]
  },
  senior: {
    layers: {
      title: "Old answers and better ones",
      head: ["Often heard", "Problem", "Better"],
      rows: [
        ["'The virtual DOM makes React fast'", "Comparing is extra work", "'It lets me describe the screen, with good enough speed'"],
        ["'A component renders when props change'", "It renders when its parent does", "'State change, parent render or Context change'"],
        ["'useEffect is componentDidMount'", "Wrong way to think", "'It keeps something outside in sync'"],
        ["'Keys remove a warning'", "It ignores identity", "'Keys keep state with the right item'"],
        ["'Always use useCallback'", "It has a cost, and often no effect", "'When a memoised child or a dependency needs it'"]
      ],
      note: "The middle column is the follow-up question."
    },
    groups: [["Bugs behind the questions", [
      ["Index as key", "Delete the first row, and its typed text appears in the next one."],
      ["Missing cleanup", "Two chat connections after changing rooms."],
      ["New object in Context", "Every consumer renders each time."]
    ]]],
    measure: ["Renders for each interaction in the Profiler.", "Number of effects in a feature, and how many are necessary."],
    code: {
      lang: "js",
      src: "const before = ['a', 'b', 'c'], after = ['b', 'c'];\nconst text = { 0: 'typed in a', 1: '', 2: '' };\nconsole.log('index key: row', after[0], 'shows \"' + text[0] + '\"');",
      see: "`index key: row b shows \"typed in a\"`. With the index as key, row b inherits the state of the deleted row a."
    },
    add: "A strong candidate connects each answer to render, compare, commit or effects, corrects the popular half-truths, and says when not to use a feature."
  },
  sources: [
    ["React: Render and Commit", "https://react.dev/learn/render-and-commit"],
    ["React: You Might Not Need an Effect", "https://react.dev/learn/you-might-not-need-an-effect"],
    ["React: Rendering Lists", "https://react.dev/learn/rendering-lists"]
  ],
  code: `import { memo, useEffect, useRef, useState } from 'react';

function Chat({ roomId, messages }) {
  const [draft, setDraft] = useState('');          // the user sees it: state
  const [sent, setSent] = useState(0);
  const inputRef = useRef(null);                   // a DOM element: ref

  const unread = messages.filter((m) => !m.read).length;  // calculated, no effect needed

  useEffect(() => {                                // outside React: an effect
    const connection = connect(roomId);
    return () => connection.close();               // cleanup before the next room
  }, [roomId]);                                    // runs again when the room changes

  function handleSubmit(event) {                   // caused by the user: a handler
    event.preventDefault();
    sendMessage(roomId, draft);
    setDraft('');                                  // these two updates are batched:
    setSent((n) => n + 1);                         // one render
    inputRef.current.focus();
  }

  return (
    <form onSubmit={handleSubmit}>
      <p>{unread} unread, {sent} sent</p>
      <ul>
        {messages.map((m) => <Message key={m.id} text={m.text} />)}
      </ul>
      <label>
        Message
        <input ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} />
      </label>
      <button>Send</button>
    </form>
  );
}

const Message = memo(function Message({ text }) {  // skips renders when text is the same
  return <li>{text}</li>;
});

// A new room starts with an empty draft: <Chat key={roomId} roomId={roomId} … />`,
  walk: [
    "`draft` is state, because the user sees it. The input element is in a ref, because focusing it does not change the output.",
    "`unread` is calculated during the render. An effect and extra state would only add a second render.",
    "The connection is something outside React, so it is an effect. Its cleanup closes the old room first.",
    "The two setters in the handler are batched into one render. The updater function uses the latest number.",
    "The list uses a real id as its key. `memo` helps here, because typing renders `Chat` often and the messages stay the same."
  ],
  blocks: {
    main: ["jsx", "One chat component that answers most of the questions"],
    intro: "The stale value problem in plain JavaScript:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Each render has its own values",
        src: "function render(count) {\n  return { showLater: () => 'timer sees ' + count };   // remembers this render's count\n}\nconst first = render(0);\nconst second = render(1);\nconsole.log(first.showLater());\nconsole.log(second.showLater());",
        out: "timer sees 0\ntimer sees 1",
        notes: ["A timer started in the first render keeps the first value. Use the right dependencies or an updater function."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "visible", label: "Should the screen change? (0 = no, 1 = yes)", min: 0, max: 1, value: 1 },
      { id: "derived", label: "Can it be calculated from other state? (0 = no, 1 = yes)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      if (v.derived) return "<b style='color:#4ade80'>Neither.</b> Calculate it while rendering, so it can never be out of date.";
      return v.visible ? "<b>useState.</b> Changing it renders the component again." : "<b>useRef.</b> It keeps the value without a render.";
    }
  },
  exercises: [
    ["Remove the effect", "`useEffect(() => setTotal(price * qty), [price, qty])`. How do you improve it?", "Is anything outside React involved?", "`const total = price * qty;`. No state and no effect, and it is always correct."],
    ["Why twice?", "In development, your effect connects, disconnects and connects again. Is this a bug?", "Which mode is on?", "No. Strict Mode does this in development to check that cleanup works. Production runs it once."],
    ["Fix the key", "A list with text inputs uses `key={index}`, and items can be deleted. What goes wrong?", "What does React use to match rows?", "The text stays at its position and appears next to the wrong item. Use a stable id from the data."]
  ],
  myths: [
    ["State changes immediately after the setter.", "The current render keeps its value. The new one appears in the next render."],
    ["Every render changes the page.", "React changes the DOM only where the result is different."],
    ["An empty dependency array means 'run once'.", "It means 'uses no changing values'. Strict Mode runs it twice in development."],
    ["Context replaces state management.", "It passes a value down. Something else still has to hold and change it."],
    ["Error boundaries catch every error.", "Not those in event handlers, async code or server rendering."]
  ],
  mistakes: [
    "Using the index or a random number as the key in a list that changes.",
    "Copying props into state.",
    "Leaving dependencies out to silence a problem.",
    "Adding `useMemo` everywhere without measuring."
  ],
  say: "I answer from one picture: set state, render, compare, commit, effects. A component renders when its state changes, its parent renders, or a Context it reads changes. React then compares the result with the last one and changes only the differences in the DOM. Keys give list items an identity in that comparison, so state stays with the right row. That's why the index is risky when the list changes. Batching means several updates cause one render. Each render is a snapshot, so the value doesn't change right after the setter, and I use an updater function when I need the latest one. If the screen should change, I use state, and otherwise a ref. Effects are for connecting to something outside React, with cleanup. If I can calculate a value while rendering, or do the work in an event handler, I don't need one. And I add memo only after the Profiler shows a problem.",
  follow: [
    "Correct the half-truth yourself: 'people often say X, but…'. It shows depth in one sentence.",
    ["How can you reset a component's state?", "Give it a different `key`. React then treats it as a new component."],
    ["How do you reduce renders caused by Context?", "Split it into smaller contexts, keep the value stable, or use a store with selectors."],
    ["Is `useLayoutEffect` different?", "It runs before the browser paints. Use it to measure something and correct it without a flicker."],
    ["What does `memo` compare?", "Each prop with `Object.is`. A new object or function each time makes it useless."]
  ],
  check: [
    ["What can cause a component to render?", "Its own state, its parent rendering, or a Context it reads."],
    ["What is an effect for?", "Keeping something outside React in sync, such as a connection or a timer."]
  ],
  quiz: [
    ["1. What makes a component render?", "A state change, a render of its parent, or a change in a Context it uses."],
    ["2. What is reconciliation?", "Comparing the new result with the previous one, so that only differences reach the DOM."],
    ["3. Why do lists need keys?", "They give items an identity, so state and DOM elements stay with the right item. Use a stable id, not the index."],
    ["4. What is batching?", "React groups several state updates into one render. Since React 18 this also works in timers and promises."],
    ["5. Why is state 'old' right after I set it?", "Each render is a snapshot. The new value appears in the next render. Use `setX(prev => …)` if you need the latest."],
    ["6. State or ref?", "State if the screen should change. A ref for values that should not cause a render, and for DOM elements."],
    ["7. Where should state live?", "In the closest common parent of the components that need it, and no higher."],
    ["8. What is `useEffect` for?", "Keeping something outside React in sync. Not for calculating values, and not for reacting to clicks."],
    ["9. What do dependencies and cleanup do?", "The effect runs again when a dependency changes. Cleanup runs before that, and when the component is removed."],
    ["10. Why do effects run twice in development?", "Strict Mode mounts twice to find missing cleanup. It does not happen in production."],
    ["11. What does Context cost?", "Every component that reads it renders when the value changes, so keep values stable and contexts small."],
    ["12. What is a custom hook?", "A function starting with `use` that shares logic. Each component that calls it has its own state."],
    ["13. `memo`, `useMemo` and `useCallback`?", "Skip a component's render, remember a result, and remember a function. Use them after measuring."],
    ["14. What is an error boundary?", "A component that shows a fallback when its children fail while rendering. It does not catch errors in event handlers."],
    ["15. Controlled or uncontrolled input?", "Controlled: React state holds the value. Uncontrolled: the DOM holds it, and you read it when needed."]
  ],
  runner: [
    {
      q: "What can make a component render?",
      options: ["Its state, its parent, or a context it reads", "Only a change of its props", "Any change in the DOM"],
      why: "When a parent renders, its children do too, even with the same props, unless they are memoised."
    },
    {
      q: "Why is the index a risky key?",
      options: ["After a delete, state and inputs stick to the wrong row", "It is slower than an id", "React ignores it"],
      why: "React matches rows by key. If the index moves to another item, so does the typed text."
    },
    {
      q: "The count is 0. What is it after this click?",
      code: "// onClick\nsetCount(count + 1);\nsetCount(count + 1);\nsetCount(count + 1);",
      words: true,
      options: ["1", "3", "0"],
      why: "Every line says \"set it to 0 + 1\", because `count` belongs to this render. Use `c => c + 1` to add three times."
    },
    {
      q: "What is batching?",
      options: ["Several state updates lead to one render", "Several components render in parallel", "Requests are sent together"],
      why: "Since React 18 this also works inside timers and promises."
    },
    {
      q: "A value must survive renders but never shows on screen. Where does it go?",
      options: ["`useRef`", "`useState`", "A normal variable in the component"],
      why: "Changing a ref causes no render. A normal variable is created again each time."
    },
    {
      q: "How do you show a full name from two state fields?",
      options: ["Calculate it while rendering", "Store it in state with an effect", "Use `useMemo` with an effect"],
      why: "A calculated value can never be out of date. The effect adds a second render and a chance for mistakes."
    },
    {
      q: "What is `useEffect` for?",
      options: ["Keeping something outside React in sync", "Reacting to clicks", "Calculating values from props"],
      why: "Connections, timers and other libraries. Clicks belong in event handlers."
    },
    {
      q: "Why does your effect run twice in development?",
      options: ["Strict Mode checks that your cleanup works", "The dependency list is wrong", "React is broken"],
      why: "It connects, disconnects and connects again. Production runs it once."
    },
    {
      q: "When does the cleanup function run?",
      options: ["Before the next run of the effect, and on removal", "Only when the component is removed", "After every render"],
      why: "So an old chat room is left before the new one is joined."
    },
    {
      q: "A context value is `{ user, theme }`, created inline. What happens?",
      options: ["Every reader renders each time the provider renders", "Only readers of the changed field render", "Nothing, context is free"],
      why: "The object is new each time. Keep it stable with `useMemo`, or split the context."
    },
    {
      q: "When does `memo` help?",
      options: ["When the parent renders often and the props stay the same", "Always, use it everywhere", "When the component has a lot of state"],
      why: "A new object or function as a prop makes it useless. Measure first."
    },
    {
      q: "What does an error boundary not catch?",
      options: ["Errors in event handlers", "Errors while a child renders", "Errors in a child's effect"],
      why: "Handlers and async code need their own `try/catch`."
    },
    {
      q: "Who holds the value in a controlled input?",
      options: ["React state", "The DOM", "The browser's form data"],
      why: "You pass `value` and `onChange`. In an uncontrolled input the DOM holds it."
    },
    {
      q: "How do you reset a form when the user id changes?",
      options: ["Give it `key={userId}`", "Clear every field in an effect", "Reload the page"],
      why: "A new key means a new component, with fresh state."
    },
    {
      q: "Where should state live that two siblings need?",
      options: ["In their closest common parent", "In both of them", "Always in a global store"],
      why: "Lift it as far as needed and no further, so fewer components render."
    }
  ],
  keys: [
    "Set state, render, compare, commit, effects.",
    "Each render is a snapshot.",
    "Keys are identity, not decoration.",
    "Effects are for things outside React."
  ],
  moreKeys: ["Calculate instead of storing.", "Measure before using `memo`."],
  rule: "Describe the screen from state, and use effects only for the world outside.",
  portal: {
    good: [
      "A render comes from state, the parent or Context. React compares and commits only the differences. Keys give items an identity.",
      "Each render is a snapshot, updates are batched, and `setX(prev => …)` uses the latest value.",
      "State if the screen should change, otherwise a ref. Effects only for things outside React, with cleanup."
    ],
    code: { lang: "jsx", tags: ["react", "hooks"], src: "useEffect(() => {\n  const c = connect(roomId);\n  return () => c.close();   // cleanup\n}, [roomId]);" }
  }
});
