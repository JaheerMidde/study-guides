registerGuide("redux-selectors", {
  id: "redux-selectors",
  track: "redux",
  order: 3,
  level: "Medium",
  title: "Selectors and reselect: memoisation and avoiding needless re-renders",
  concepts: ["redux", "selectors", "memoisation", "performance"],
  goal: "You will be able to explain what a selector is, why a selector that returns a new array makes a component render after every action, and how `createSelector` fixes it by remembering its last answer.",
  expects: "The interviewer looks for one key idea: `useSelector` compares results by reference. From that you should explain the problem with `filter` in a selector, how memoisation helps, and the trap of sharing one memoised selector between components with different arguments.",
  ask: [
    "What is a selector, and why use one?",
    "Why does this component render after every action in the app?",
    "How does createSelector decide whether to recalculate?",
    "What goes wrong when ten list rows share one memoised selector?"
  ],
  words: [
    ["Selector", "A function that takes the state and returns the part you need, such as `state => state.cart.items`."],
    ["Derived data", "Something you can calculate from the state, such as a total price. Do not store it."],
    ["Reference", "The identity of an object. Two arrays with the same contents are still two different references."],
    ["Strict equality (===)", "For objects, it checks whether they are the same object in memory, not whether they look alike."],
    ["useSelector", "The React-Redux hook that runs a selector after each action and renders if the result is a different reference."],
    ["Memoisation", "Remembering the last inputs and answer, and returning the same answer if the inputs are the same."],
    ["Input selector", "A small function that only reads values for a memoised selector."],
    ["Output function", "The function that does the real calculation, run only when an input changed."],
    ["createSelector", "The function from Reselect, included in Redux Toolkit, that builds a memoised selector."],
    ["Cache size", "How many past answers are remembered."],
    ["Selector factory", "A function that creates a new selector, so each component can have its own memory."],
    ["shallowEqual", "A comparison that checks each property one level deep."]
  ],
  like: [
    "A waiter who remembers your total",
    "If you ask 'how much is my bill?' every minute, a forgetful waiter adds everything up again and gives you a new piece of paper each time. A good waiter checks if you ordered anything new. If not, they point to the same piece of paper.",
    [
      ["Your order", "The input values."],
      ["Adding it all up", "The output function."],
      ["The same piece of paper", "The same reference, so React does nothing."],
      ["A new paper every time", "A selector that creates a new array on each call."]
    ]
  ],
  flow: [
    "1. Any action is dispatched, and the store changes",
    "2. Every `useSelector` runs its selector again",
    "3. The input selectors read their values",
    "4. Same inputs: return the remembered result",
    "5. Different inputs: calculate, remember, and render"
  ],
  who: ["selector runs", "compare references", "inputs same?", "reuse or recalculate", "render or skip"],
  read: "After every action, `useSelector` asks 'is this the same object as last time?'. A memoised selector can say yes, because it returns the same object until its inputs change.",
  explain: [
    "A selector is simply a function that reads from the state. Using them everywhere means components do not know how the state is arranged. If you move `state.items` to `state.cart.items`, you change one function instead of thirty components. Selectors are also the right place for derived data. Store the cart lines, and calculate the total when you need it, so the two can never disagree.",
    "The performance problem comes from how `useSelector` works. After every action, even unrelated ones, it runs your selector and compares the new result with the last one using `===`. Numbers and strings compare by value, so they are safe. But `state.items.filter(i => i.done)` creates a new array each time. It has the same contents, but it is a different object, so the component renders after every action in the whole app.",
    "`createSelector` fixes this with memory. You give it input selectors, which only read values, and an output function, which calculates. It runs the inputs each time, which is cheap. If they are the same references as before, it skips the calculation and returns the remembered result, the same object. A trap appears with arguments: if ten rows call one selector with ten different ids, a selector that remembers one answer keeps forgetting. Reselect 5, used by current Redux Toolkit versions, remembers results by argument by default. With older versions, give each component its own copy through a factory and `useMemo`."
  ],
  steps: [
    ["Write simple selectors", "`const selectItems = (state) => state.cart.items;` Keep it next to the slice.", "Components no longer depend on the shape of the state."],
    ["Select the smallest value", "`useSelector(state => selectItems(state).length)` instead of the whole array, if you only show a number.", "A number compares by value, so it causes fewer renders."],
    ["Spot selectors that create objects", "Look for `filter`, `map`, `{ ... }` or `[...]` inside `useSelector`.", "Each of these returns a new reference every time."],
    ["Memoise the calculation", "`createSelector([selectItems, selectFilter], (items, filter) => items.filter(...))`.", "The result stays the same object until an input changes."],
    ["Keep input selectors simple", "They should only read. Do not filter or create arrays in them.", "If an input is new each time, the memory never helps."],
    ["Handle arguments", "Pass the id as a second argument, and check which version of Reselect you use.", "Otherwise several rows can keep clearing each other's memory."]
  ],
  detail: {
    gives: "Fewer renders, calculations that run only when needed, and components that do not depend on the shape of the state.",
    not: "Memoising `state => state.user.name` is pointless. Reading a value is already fast, and it returns the same reference."
  },
  tables: [
    {
      at: 3,
      title: "Does this selector cause extra renders?",
      head: ["Selector", "Result after an unrelated action", "Renders?"],
      rows: [
        ["`s => s.cart.items`", "Same array", "No"],
        ["`s => s.cart.items.length`", "Same number", "No"],
        ["`s => s.cart.items.filter(isDone)`", "New array", "Yes, every time"],
        ["`s => ({ a: s.a, b: s.b })`", "New object", "Yes, every time"],
        ["`createSelector(...)` with the same inputs", "Remembered array", "No"]
      ],
      note: "For the object case you can also call `useSelector` twice, or pass `shallowEqual`."
    }
  ],
  more: {
    4: {
      how: "A small createSelector shows the whole idea:",
      lang: "js",
      code: "function createSelector(inputs, calculate) {\n  let lastInputs = null, lastResult;\n  return (state) => {\n    const values = inputs.map((read) => read(state));\n    const same = lastInputs && values.every((v, i) => v === lastInputs[i]);\n    if (!same) { lastResult = calculate(...values); lastInputs = values; }\n    return lastResult;\n  };\n}\nlet runs = 0;\nconst selectDone = createSelector([(s) => s.todos], (todos) => { runs++; return todos.filter((t) => t.done); });\nconst s1 = { todos: [{ done: true }, { done: false }], theme: 'light' };\nconst s2 = { ...s1, theme: 'dark' };   // an unrelated change\nconsole.log('same array:', selectDone(s1) === selectDone(s2), '| calculated', runs, 'time');",
      out: "same array: true | calculated 1 time",
      see: "The theme changed, but `todos` did not, so the remembered array was returned."
    }
  },
  staff: [
    "Once you're comfortable with createSelector, measure before memoising. A cheap calculation that returns a number does not need it.",
    "Export selectors as the public interface of a feature, so other teams never read its state shape directly.",
    "Reselect runs extra checks in development and warns when an input selector returns a new reference each time. Treat those warnings as bugs.",
    "For lists, pass ids to rows and let each row select its own item. One changed item then renders one row."
  ],
  deeper: {
    titles: ["When memoising is not worth it", "Selectors as a feature's interface", "Development checks in Reselect", "Rows that select their own item"],
    next: ["redux-flow", "memoize", "memo-usememo-usecallback"]
  },
  practice: {
    title: "Find the extra renders",
    after: 3,
    points: [
      ["Search", "Look for `filter`, `map`, `{` and `[` inside `useSelector`."],
      ["Check", "Open the Profiler, dispatch an unrelated action, and see what renders."],
      ["Fix", "Select a smaller value, or use `createSelector`."]
    ]
  },
  senior: {
    layers: {
      title: "Selector problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Component renders after every action", "The selector returns a new array or object", "`createSelector`, or select a primitive"],
        ["The memoised selector recalculates every time", "An input selector creates a new value", "Move the work to the output function"],
        ["Works for one row, slow for many", "Several arguments share a single-entry memory", "Reselect 5 defaults, or one selector per component"],
        ["The total is wrong after an edit", "Derived data was stored in state", "Calculate it in a selector"]
      ],
      note: "Check references first. Most problems are there."
    },
    groups: [["useSelector facts", [
      ["Runs often", "After every action, and also when the component renders."],
      ["Compares by reference", "Unless you pass another comparison such as `shallowEqual`."]
    ]]],
    measure: ["`selector.recomputations()` tells you how often the calculation ran.", "React Profiler shows which components rendered and why."],
    code: {
      lang: "js",
      src: "const items = [{ done: true }, { done: false }];\nconst pick = () => items.filter((i) => i.done);\nconsole.log('same contents, same array?', pick() === pick());",
      see: "`same contents, same array? false`. This is the whole reason the component renders again."
    },
    add: "A strong answer explains reference comparison in `useSelector`, derived data, input and output functions in `createSelector`, and the problem of sharing one selector across different arguments."
  },
  sources: [
    ["Redux: Deriving Data with Selectors", "https://redux.js.org/usage/deriving-data-selectors"],
    ["Reselect documentation", "https://reselect.js.org/"],
    ["React Redux: useSelector", "https://react-redux.js.org/api/hooks#useselector"]
  ],
  code: `import { createSelector } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';

// 1. Input selectors: they only read
const selectItems = (state) => state.cart.items;
const selectCoupon = (state) => state.cart.coupon;

// 2. Memoised selector: derived data, calculated only when an input changes
export const selectTotal = createSelector(
  [selectItems, selectCoupon],
  (items, coupon) => {
    const sum = items.reduce((n, i) => n + i.price * i.qty, 0);
    return coupon ? sum * (1 - coupon.percent / 100) : sum;
  }
);

// 3. With an argument: the category is read by its own input selector
export const selectByCategory = createSelector(
  [selectItems, (state, category) => category],
  (items, category) => items.filter((i) => i.category === category)
);

function Summary() {
  const total = useSelector(selectTotal);
  return <p>Total: {total.toFixed(2)}</p>;
}

function CategoryList({ category }) {
  const items = useSelector((state) => selectByCategory(state, category));
  return <ul>{items.map((i) => <li key={i.id}>{i.name}</li>)}</ul>;
}

// Avoid: a new array after every action in the app
// const items = useSelector((s) => s.cart.items.filter((i) => i.qty > 0));`,
  walk: [
    "The two input selectors only read values. They are cheap and return the same reference when nothing changed.",
    "`selectTotal` calculates derived data, so the total can never disagree with the items.",
    "`selectByCategory` takes an argument by adding an input selector that returns it.",
    "Components call the selectors and know nothing about the state shape.",
    "The commented line shows the mistake: `filter` creates a new array on each run."
  ],
  blocks: {
    main: ["jsx", "Memoised selectors with and without an argument"],
    intro: "Why one shared memory is not enough for many rows:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Two rows that keep clearing each other",
        src: "function rememberOne(fn) {\n  let key, result, runs = 0;\n  const f = (k) => { if (k !== key) { result = fn(k); key = k; runs++; } return result; };\n  f.runs = () => runs;\n  return f;\n}\nconst shared = rememberOne((id) => ({ id }));\nfor (let render = 0; render < 3; render++) { shared('a'); shared('b'); }\nconsole.log('shared by two rows:', shared.runs(), 'calculations');\nconst own = { a: rememberOne((id) => ({ id })), b: rememberOne((id) => ({ id })) };\nfor (let render = 0; render < 3; render++) { own.a('a'); own.b('b'); }\nconsole.log('one selector each:', own.a.runs() + own.b.runs(), 'calculations');",
        out: "shared by two rows: 6 calculations\none selector each: 2 calculations",
        notes: ["Reselect 5 avoids this by remembering results per argument. Older versions needed one selector per component."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "memo", label: "Selector (0 = plain filter, 1 = createSelector)", min: 0, max: 1, value: 0 },
      { id: "other", label: "Unrelated actions", min: 0, max: 50, value: 20 },
      { id: "related", label: "Actions that change the items", min: 0, max: 10, value: 2 }
    ],
    run: v => {
      const renders = 1 + v.related + (v.memo ? 0 : v.other);
      return `The component renders <b style='color:${v.memo ? "#4ade80" : "#f87171"}'>${renders} times</b>. ${v.memo ? "Unrelated actions are ignored." : `${v.other} of them were for nothing.`}`;
    }
  },
  exercises: [
    ["Fix the render", "`useSelector(s => ({ name: s.user.name, count: s.cart.items.length }))` renders too often. Give two fixes.", "Why is it new each time?", "Call `useSelector` twice, once per value, or pass `shallowEqual` as the second argument."],
    ["Broken memory", "`createSelector([s => s.items.filter(Boolean)], items => items.length)` recalculates every time. Why?", "Look at the input.", "The input selector creates a new array each time. Read `s.items` in the input and filter in the output function."],
    ["Store or derive?", "Should `cartTotal` be in the state?", "What happens when an item changes?", "No. Calculate it in a selector, so it can never be out of date."]
  ],
  myths: [
    ["useSelector runs only when its data changes.", "It runs after every action. It renders only if the result is a different reference."],
    ["Every selector should use createSelector.", "Only those that calculate or create new objects."],
    ["Two arrays with the same items are equal.", "With `===` they are different objects."],
    ["Memoising always makes code faster.", "It costs memory and checks. Use it when the calculation or the reference matters."],
    ["Derived values should be saved in the store.", "Calculate them, so they cannot become out of date."]
  ],
  mistakes: [
    "Creating arrays or objects directly in `useSelector`.",
    "Doing work in the input selectors.",
    "Storing totals and counts in the state.",
    "Creating a new `createSelector` on every render."
  ],
  say: "A selector is a function that reads or calculates something from the state, so components don't depend on its shape. The important detail is that useSelector runs after every action and compares the result with the last one by reference. If my selector uses filter or returns a new object, it's a different reference each time, so the component renders after every action in the app, even unrelated ones. I fix that by selecting a smaller value, such as a number, or with createSelector. It takes input selectors that only read, and an output function that calculates. If the inputs are the same references as before, it returns the remembered result, the same object, so nothing renders. I keep derived data like totals in selectors rather than in the store. With arguments, I make sure many rows don't share a single-entry memory. Reselect 5 handles that by default, and in older versions I create one selector per component.",
  follow: [
    "If asked for proof, mention the React Profiler and `recomputations()`.",
    ["What is shallowEqual for?", "It compares each property one level deep, which helps when you return a small object."],
    ["Why not use useMemo instead?", "`useMemo` works for one component. A selector can be shared and tested without React."],
    ["How do you test a selector?", "Call it with a plain state object and check the result. No store or component is needed."],
    ["What if the calculation is heavy and the inputs change often?", "Change the data shape, calculate less, or move the work to the server or a worker."]
  ],
  check: [
    ["How does useSelector decide whether to render?", "It compares the new result with the last one by reference."],
    ["What does createSelector return when its inputs are the same?", "The remembered result, the same object as before."]
  ],
  quiz: [
    ["Why is `s => s.items.filter(...)` a problem in useSelector?", "It returns a new array on every run."],
    ["What should input selectors do?", "Only read values."],
    ["Where should a cart total live?", "In a selector, calculated from the items."],
    ["How can you check how often a selector calculated?", "`selector.recomputations()`."]
  ],
  keys: [
    "Selectors hide the state shape and calculate derived data.",
    "useSelector compares by reference after every action.",
    "createSelector returns the same object until an input changes.",
    "Watch out for shared selectors with different arguments."
  ],
  moreKeys: ["Select the smallest value you need.", "Do not memoise simple reads."],
  rule: "Same inputs, same object, no render.",
  portal: {
    good: [
      "`useSelector` runs after every action and renders if the result is a new reference, so `filter` or `{}` in a selector causes extra renders.",
      "`createSelector([inputs], output)` recalculates only when an input reference changes.",
      "Keep totals and filtered lists in selectors, not in the store."
    ],
    code: { lang: "js", tags: ["redux", "selectors", "performance"], src: "const selectDone = createSelector(\n  [(s) => s.todos],\n  (todos) => todos.filter((t) => t.done)\n);" }
  }
});
