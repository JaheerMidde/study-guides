(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: provider on top, the summary and three Add buttons below. c gives the fill of each.
  const fr = (prov, c, sum, btn, note, k = 'd-dim') => `${B(190, 12, 340, 56, c[0], ['OrderProvider', 'd-bold'], [prov, 'd-mono d-small'])}${L('M360 68 V92 M100 118 V92 H620 V118 M273 92 V118 M447 92 V118')}${B(20, 118, 160, 60, c[1], ['OrderSummary', 'd-bold'], [sum, S])}${[0, 1, 2].map(i => B(193 + i * 174, 118, 160, 60, c[2], ['AddButton', 'd-bold'], [btn, S])).join('')}${T(360, 210, note, k + ' d-mid')}`;

  registerGuide('split-state-dispatch-context', {
    schema: 2,
    id: 'split-state-dispatch-context', track: 'react', order: 16, level: 'Medium',
    title: 'Split state and dispatch contexts so action-only components stop re-rendering',
    concepts: ['react', 'context', 'performance', 'state'],
    verified: '2026-12-24',
    goal: 'The waiters in a bistro take orders on a tablet. The menu has sixty dishes, each with an Add button. Every tap on one button makes all sixty render, and on the old tablets the tap feels sticky. The buttons show nothing about the order. They only send something. By the end of this guide you will know why they are woken anyway, how two contexts instead of one let them sleep, which three small mistakes undo the repair, and at what point this pattern is no longer enough.',
    question: ['Split state and dispatch contexts so action-only components stop re-rendering.'],
    ask: [
      'Why does `<AddToCartButton />` re-render on every cart change when using a single `CartContext = { state, dispatch }`?',
      'How does splitting `CartStateContext` and `CartDispatchContext` stop action-only components from re-rendering?',
      'Why do you still need `{children}` (or `React.memo`) on the button component if the Provider itself re-renders?',
      'When should you move past split contexts to Zustand or Redux Toolkit?'
    ],
    plain: 'Some parts of a page only talk, and others only listen. Why should those who only talk be woken each time there is news, and how do you give the two groups separate lines?',
    expects: [
      'That you explain the cause: the readers listen to the **wrapper object**, and the wrapper is new each time.',
      'That you know `dispatch` is **stable**, which is why it deserves a context of its own.',
      'That you see the **second road** to a render: the parent.',
      'That you can spot code which quietly destroys the stability, such as an **inline object of helpers**.',
      'That you know the **limit**: parts of the state are still not separated from each other.'
    ],
    words: [
      ['Context', 'A direct line from a provider to all components below that read it.'],
      ['Provider', 'The component that puts a value on the line.'],
      ['Reader', 'A component that calls `useContext` for that line. It is also called a consumer.'],
      ['`dispatch`', 'The function from `useReducer` that hands an action to the reducer.'],
      ['Stable', 'The very same object or function in every render.'],
      ['Wrapper object', 'An object made only to carry several things at once, such as `{ state, dispatch }`.'],
      ['Action-only component', 'A component that changes the state but does not show any of it, such as an Add button.'],
      ['Cascade', 'When a component renders, its children render too, unless something stops it.'],
      ['`children`', 'What is written between the tags of a component. Those elements are made by the component further up.'],
      ['Bail out', 'React sees that nothing has changed and skips a component.'],
      ['Action creator', 'A helper such as `addDish(id)` that builds an action and dispatches it.'],
      ['Guard hook', 'Your own hook that reads a context and throws an error if the provider is missing.'],
      ['Selector', 'A function that picks one part of a store, so that a component listens only to that part.'],
      ['Profiler', 'The tab in React DevTools that shows which components rendered, and why.']
    ],
    prereqs: [['react-context-rerenders', 'why every reader of a context renders'], ['refactor-form-usereducer', 'state, actions and `dispatch`'], ['what-causes-rerender', 'the parent as a cause of renders']],
    analogy: {
      title: 'the hatch and the order board',
      paras: [
        'In a small restaurant, the waiters shout orders through a hatch, and above the hatch hangs a board with all open orders. When the two are one piece of furniture, a new order means that the whole thing is taken down and hung up again. Every waiter has to stop and look for the hatch, although it is where it always was. Most of them never read the board. They only wanted to shout.',
        'The cure is a carpenter. The hatch is built into the wall and never moves again. The board hangs next to it and is changed as often as necessary. The cooks look at the board, and the waiters use the hatch without looking up. `dispatch` is the hatch, and the state is the board. **Wrapping them in one object is what nailed them together.**'
      ]
    },
    figures: [
      {
        id: 'wrap', viewBox: '0 0 720 280', title: 'A stable function in an unstable wrapper',
        desc: 'Two renders side by side. In both, the wrapper object contains state and dispatch. The state differs, 2 dishes and 3 dishes. The dispatch box is the same and green in both, joined by a line labelled the same function. The two wrappers are red, because the object in render 2 is a new one. Below, the text says that React compares the wrappers.',
        caption: '`dispatch` never changes. But React compares the **wrapper**, and that is new each time.',
        svg: `${[['render 1', '2 dishes', 14], ['render 2', '3 dishes', 420]].map(([r, n, x]) => `${B(x, 36, 286, 150, 'f-red')}${T(x + 143, 24, r, 'd-dim d-mid')}${T(x + 16, 62, 'value = {', M)}${B(x + 24, 76, 238, 40, 'f-yellow', ['state: ' + n, M])}${B(x + 24, 126, 238, 40, 'f-green', ['dispatch', M])}`).join('')}
          ${L('M276 146 H444')}${T(360, 136, 'the same', 'd-good d-mid d-small')}${T(360, 100, 'different', 'd-warn d-mid d-small')}${L('M157 186 V226 H280 M563 186 V226 H440')}${B(280, 206, 160, 44, 'f-grey', ['Object.is: false', 'd-mono d-bad'])}${T(360, 270, 'so every reader renders', S + ' d-mid')}`
      },
      {
        id: 'split', viewBox: '0 0 720 262', title: 'One line for news, one for orders',
        desc: 'Left: useReducer in OrderProvider. Two contexts come out of it. OrderStateContext is orange, changes with each tap, and leads to the summary and the table total. OrderDispatchContext is green, never changes, and leads to sixty Add buttons and the Clear button.',
        caption: 'The buttons are connected only to the line on which **nothing ever changes**.',
        svg: `${B(12, 92, 150, 78, 'f-blue', ['OrderProvider', 'd-bold'], ['useReducer', M])}${A('M162 116 L214 70')}${A('M162 146 L214 192', '-good')}
          ${B(220, 30, 210, 74, 'f-orange', ['OrderStateContext', 'd-bold'], ['new with every tap', S])}${B(220, 158, 210, 74, 'f-green', ['OrderDispatchContext', 'd-bold'], ['always the same', S])}
          ${A('M430 56 H512')}${A('M430 82 L512 104')}${A('M430 184 H512', '-good')}${A('M430 206 L512 228', '-good')}
          ${B(518, 30, 190, 44, 'f-orange', 'OrderSummary')}${B(518, 84, 190, 44, 'f-orange', 'TableTotal')}${B(518, 162, 190, 44, 'f-grey', '60 × AddButton')}${B(518, 212, 190, 38, 'f-grey', 'ClearButton')}`
      },
      {
        id: 'roads', viewBox: '0 0 720 276', title: 'Two roads lead to a render',
        desc: 'Two halves. Left: OrderProvider renders MenuPage in its own body, so its render cascades through MenuPage to AddButton, shown with red arrows, even though the dispatch context has not changed. Right: MenuPage is passed as children. The provider renders, but the children are the same elements as before, so React skips MenuPage and AddButton, shown in green.',
        caption: 'Splitting closes the road through the context. The road through the **parent** is closed by `children`.',
        svg: `${T(175, 24, 'page written in the provider', 'd-bold d-mid')}${T(545, 24, 'page passed as children', 'd-bold d-mid')}${L('M360 10 V266')}
          ${B(70, 40, 210, 50, 'f-orange', ['OrderProvider', 'd-text'], ['renders', S])}${A('M175 90 V122', '-bad')}${B(70, 128, 210, 50, 'f-red', ['MenuPage', 'd-text'], ['new element, renders', S])}${A('M175 178 V210', '-bad')}${B(70, 216, 210, 50, 'f-red', ['60 × AddButton', 'd-text'], ['render', S])}
          ${B(440, 40, 210, 50, 'f-orange', ['OrderProvider', 'd-text'], ['renders', S])}${L('M545 90 V128')}${B(440, 128, 210, 50, 'f-green', ['MenuPage', 'd-text'], ['same element, skipped', S])}${L('M545 178 V216')}${B(440, 216, 210, 50, 'f-green', ['60 × AddButton', 'd-text'], ['not touched', S])}`
      },
      {
        id: 'undo', viewBox: '0 0 720 300', title: 'Three ways to lose what you have won',
        desc: 'Three rows, each with code on the left and its effect on the right. An inline object of helpers as the value is new in each render. A button that also reads the state context to disable itself listens to all the news. A parent that reads the state renders its buttons with it.',
        caption: 'The pattern works only if **all** the ways to the button are quiet.',
        svg: `${[['value={{ add, clear }}', 'an inline object of helpers', 'new in each render', 'useMemo(…, [])'], ['useOrder() in AddButton', '"just" to disable it when full', 'listens to all the news', 'ask higher up, pass a boolean'], ['useOrder() in MenuPage', 'for the badge in the title', 'its children render with it', 'give the badge its own component']].map(([a, b, c, d], i) => `${B(12, 12 + i * 94, 262, 76, 'f-red', [a, M], [b, S])}${A(`M274 ${50 + i * 94} H306`, '-bad')}${B(312, 12 + i * 94, 176, 76, 'f-grey', [c, 'd-text d-small'])}${A(`M488 ${50 + i * 94} H520`, '-good')}${B(526, 12 + i * 94, 182, 76, 'f-green', [d.split(', ').length > 1 && i === 1 ? 'ask higher up,' : i === 2 ? 'give the badge' : d, 'd-text d-small'], ...(i === 1 ? [['pass a boolean', 'd-text d-small']] : i === 2 ? [['its own component', 'd-text d-small']] : []))}`).join('')}`
      },
      {
        id: 'limit', viewBox: '0 0 720 250', title: 'What the split does not separate',
        desc: 'The state context holds dishes, note and table number. When only the note changes, three readers render: the note field in green, and the dish list and the table number in red. Next to it, a store with selectors: only the note field renders.',
        caption: 'Splitting separates **talking from listening**. It does not separate one piece of news from another.',
        svg: `${T(170, 24, 'state context', 'd-title d-mid')}${T(550, 24, 'store with selectors', 'd-title d-mid')}${L('M360 10 V240')}
          ${B(14, 78, 130, 96, 'f-orange', ['dishes', M], ['note: changed', 'd-mono d-warn'], ['table', M])}${A('M144 96 L194 62', '-bad')}${A('M144 126 H194', '-good')}${A('M144 156 L194 190', '-bad')}${B(200, 40, 140, 44, 'f-red', 'DishList')}${B(200, 104, 140, 44, 'f-green', 'NoteField')}${B(200, 168, 140, 44, 'f-red', 'TableNumber')}
          ${B(384, 78, 130, 96, 'f-orange', ['dishes', M], ['note: changed', 'd-mono d-warn'], ['table', M])}${A('M514 126 H562', '-good')}${B(568, 40, 140, 44, 'f-grey', 'DishList')}${B(568, 104, 140, 44, 'f-green', 'NoteField')}${B(568, 168, 140, 44, 'f-grey', 'TableNumber')}`
      }
    ],
    steppers: [{
      id: 'tap', viewBox: '0 0 720 224', title: 'One tap on Add soup',
      desc: 'Seven frames. With one context, a tap changes the state, the provider makes a new wrapper, and the summary and all buttons render. Then the contexts are split and the page is passed as children. The same tap changes the state value, the dispatch value stays the same, and only the summary renders.',
      svg: `<g class="step-frame" data-caption="Step 1: the old version with one context. The wrapper holds the state and dispatch. The summary reads the state, and each button reads dispatch out of the same wrapper.">${fr('{ state, dispatch }', ['f-blue', 'f-grey', 'f-grey'], '2 dishes', 'reads the wrapper', 'before the tap')}</g>
        <g class="step-frame" data-caption="Step 2: a waiter taps Add soup. The reducer returns a new state with three dishes, and the provider renders. The braces in its value create a new wrapper.">${fr('a new { state, dispatch }', ['f-orange', 'f-grey', 'f-grey'], '2 dishes', 'reads the wrapper', 'the wrapper is a new object', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: React finds that the value has changed and renders all its readers. The summary needed that. The sixty buttons did not, and each of them returns exactly what it returned before.">${fr('a new { state, dispatch }', ['f-orange', 'f-green', 'f-red'], '3 dishes', 'rendered for nothing', '62 renders for one new line', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: now the split version. The provider supplies two values, each on its own line. The buttons read only the dispatch line. The page comes in as children.">${fr('state | dispatch', ['f-blue', 'f-grey', 'f-grey'], '2 dishes', 'reads dispatch', 'the same page with two contexts')}</g>
        <g class="step-frame" data-caption="Step 5: the same tap. The provider renders again, because its state has changed. The value on the state line is new. The value on the dispatch line is the same function as before.">${fr('new state | same dispatch', ['f-orange', 'f-grey', 'f-grey'], '2 dishes', 'reads dispatch', 'only one of the two lines has news', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: React renders the readers of the state line, and that is the summary. For the dispatch line there is nothing to do. The page between them is the same element as before and is skipped.">${fr('new state | same dispatch', ['f-orange', 'f-green', 'f-grey'], '3 dishes', 'not rendered', '2 renders for one new line', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: this stays true however large the menu becomes. With six hundred dishes it is still two renders per tap. The number of buttons no longer matters.">${fr('new state | same dispatch', ['f-grey', 'f-grey', 'f-grey'], '3 dishes', 'not rendered', '60 dishes or 600: still 2 renders', 'd-good')}</g>`
    }],
    bigPicture: [
      'The state of the order lives in a reducer. The reducer gives us two things: the **state**, which changes with each tap, and **dispatch**, which never changes. They could not be more different in character, and most code puts them into the same context.',
      { figure: 'wrap' },
      'A reader of a context listens to the whole value. It makes no difference that the button takes only `dispatch` out of it. Because the wrapper is a new object, the button is told that there is news. It wakes up, finds the same function as before, and goes back to sleep. Sixty times per tap.'
    ],
    stepsIntro: ['The app is the order pad of `bistro.example`. The reducer keeps the dishes of one table. `OrderSummary` shows them, and each of the sixty menu cards has an `AddButton`.'],
    steps: [
      {
        title: 'recognise the two kinds of readers',
        body: [
          'Go through the components that use the context, and ask each one: do you **show** something from the state, or do you only **send** something?',
          'The summary, the total and the badge show something. When the order changes, they must render, and nobody should try to prevent it. The Add buttons, the Clear button and a keyboard shortcut only send. For them each render is wasted.',
          'If the second group is small, you can stop reading here. Three buttons that render once too often do no harm. The pattern is worth it when there are many senders, or when a sender sits inside something expensive.'
        ]
      },
      {
        title: 'follow a tap through both versions',
        body: [
          { stepper: 'tap' },
          'The count in frame 3 is 62: the provider, the summary and sixty buttons. In frame 6 it is 2. The work no longer grows with the menu.',
          'On a fast laptop you will not feel the difference. On a cheap tablet, sixty cards with pictures, prices and labels can easily cost more than one frame of the screen. Then the tap feels sticky.'
        ]
      },
      {
        title: 'make two contexts',
        body: [
          'The change is small. Create `OrderStateContext` and `OrderDispatchContext`. The provider calls `useReducer` once and nests the two providers: the state on one, `dispatch` on the other.',
          { figure: 'split' },
          'Why does this work without any `useMemo`? Because React promises that `dispatch` keeps its identity. The value of the second context is the same function in every render, `Object.is` says "same", and no reader is woken.',
          'The order of nesting has no meaning. Both providers are in the same component, and each reader finds its own line.'
        ]
      },
      {
        title: 'close the road through the parent',
        body: [
          'Many people split the contexts, look at the Profiler, and see all the buttons rendering as before. The context is innocent this time. A component also renders when its **parent** renders.',
          { figure: 'roads' },
          'If the provider writes `<MenuPage />` in its own body, each render of the provider creates a new element, and the whole page follows. If the provider accepts `children`, the elements were created further up, by a component that did not render. React sees the very same element and skips it.',
          'So put the provider into a component of its own, and hand the page through. `memo` around `AddButton` would also work, but it treats the symptom at sixty places instead of the cause at one.'
        ]
      },
      {
        title: 'offer helpers without losing the stability',
        body: [
          'Writing `dispatch({ type: "dish_added", id })` in every button is tedious, and a team soon wants `addDish(id)`. So somebody writes `<OrderDispatchContext value={{ addDish, clear }}>`, and the pattern is broken: the braces create a new object in each render.',
          'Wrap the helpers in `useMemo` with an empty list. That is honest here, because the helpers use only `dispatch`, which never changes, and the linter knows this too.',
          { figure: 'undo' },
          'The other two rows of the picture are more subtle. A button that reads the state "only" to switch itself off is a listener again. And a page that shows the number of dishes in its title renders with all its cards. In both cases, move the reading into a small component that contains nothing else.'
        ]
      },
      {
        title: 'hide both contexts behind hooks',
        body: [
          'Export `useOrder()` and `useOrderActions()`, and keep the contexts private to the file. Each hook reads its context and throws a clear error if the provider is missing.',
          'Why throw? With `createContext({})` as the default, a button outside the provider would call `undefined`, or worse, do nothing at all. A tap that silently does nothing is the most expensive kind of bug, because it is noticed by the guest who does not get any soup.',
          'The names of the hooks are also a piece of documentation. Whoever reads `useOrderActions()` in a button sees that this component does not listen.'
        ]
      },
      {
        title: 'know where the pattern ends',
        body: [
          'The split separates sending from listening. It does nothing for listeners among themselves.',
          { figure: 'limit' },
          'If a waiter types a note, the state changes with each letter, and the list of dishes renders although it does not show the note. You could make a third context for the note, or keep the note as local state until the field is left. The second is often the better idea.',
          { table: { title: 'Which way out fits?', head: ['Situation', 'Good choice', 'Why'], rows: [['Many senders, few listeners', 'Split state and dispatch', 'No library, about ten more lines'], ['Two or three groups of values', 'One more context, or local state', 'Still easy to follow'], ['Many listeners for small parts', 'A store with selectors', 'Each hears only its own part'], ['Orders come from a server', 'A query library', 'Loading, refreshing and retries are included']] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When a button still renders' },
      { ordered: ['Switch on "Record why each component rendered while profiling" in the Profiler and tap once.', '"The parent component rendered": pass the page as `children`, or find the parent that reads the state.', '"Context changed": is the value an inline object? Does the button read the state context as well?', '"Hook changed": the button has state of its own, and that is a different matter.', 'If the button is quiet and the tap is still slow, the time is lost elsewhere. Look at the longest bar.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: measure before you split, keep the interface of the hooks, use the same idea in other tools, and be careful about promises that depend on versions.',
    staffPoints: [
      { title: 'Show the number, not the principle', body: [
        'Avoiding needless renders sounds good in a review and may bring nothing. Record one tap on the slowest supported device before and after the change. If the time goes from 90 ms to 12 ms, write it into the pull request. If it goes from 3 to 2, choose the simpler code.',
        { callout: { kind: 'staff', paras: ['A useful sentence for an interview: "I split contexts when many components only send actions, and I check it with the Profiler." It shows that you know a pattern and its reason, and that you do not apply it everywhere.'] } }
      ] },
      { title: 'The hooks are the interface, the contexts are a detail', body: [
        'Components call `useOrder()` and `useOrderActions()`. Whether two contexts, five contexts or a store are behind them is known only to one file. That makes the early decision cheap: start with one context, split it when needed, and replace it with a store when that is no longer enough.',
        'It also gives other teams a boundary. They may use the hooks, but they cannot put another value into your context.'
      ] },
      { title: 'The same idea in a store', body: [
        'In Zustand, `useOrderStore(s => s.addDish)` selects a function that was created once with the store, so a button that uses only this never renders because of the store. In Redux, `useDispatch()` returns the same function all the time, and `useSelector` does the listening.',
        'Those libraries separate sending and listening from the start. If you can explain the split by hand, you can also explain why their hooks look as they do.'
      ] },
      { title: 'What the React Compiler changes', body: [
        'The React Compiler can keep objects and elements stable automatically, including the wrapper `{ state, dispatch }` as long as the state is the same. That removes some accidents, such as the inline helpers.',
        { callout: { kind: 'version', paras: ['It does not remove the reason for the split. When the state **has** changed, the wrapper must be a new object, and every reader of it renders. Two values that change at different times still belong in two contexts.'] } }
      ] }
    ],
    walks: [
      { label: 'order-context.jsx: before, both in one value', lang: 'jsx',
        code: `// order-context.jsx: before, each tap wakes all readers
const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const [state, dispatch] = useReducer(orderReducer, { dishes: [], note: '' });
  return (
    <OrderContext value={{ state, dispatch }}>
      {children}
    </OrderContext>
  );
}

function AddButton({ dishId, name }) {
  const { dispatch } = useContext(OrderContext);
  return (
    <button type="button" onClick={() => dispatch({ type: 'dish_added', id: dishId })}>
      Add {name}
    </button>
  );
}`,
        notes: [
          'The page already comes in as `children`, so the road through the parent is closed. What remains is the wrapper `{ state, dispatch }`.',
          '`useMemo(() => ({ state, dispatch }), [state])` would not help with a tap. The state is new each time, so the memoised object is new as well.',
          '`memo(AddButton)` does not help either. A change of the context goes past the comparison of props.'
        ] },
      { label: 'order-context.jsx: after, two lines and two hooks', lang: 'jsx',
        code: `// order-context.jsx: after, news and orders are separated
import { createContext, useContext, useMemo, useReducer } from 'react';

const OrderStateContext = createContext(null);
const OrderActionsContext = createContext(null);

export function OrderProvider({ children }) {
  const [state, dispatch] = useReducer(orderReducer, { dishes: [], note: '' });

  const actions = useMemo(() => ({
    addDish: id => dispatch({ type: 'dish_added', id }),
    removeDish: id => dispatch({ type: 'dish_removed', id }),
    clear: () => dispatch({ type: 'order_cleared' })
  }), []);

  return (
    <OrderActionsContext value={actions}>
      <OrderStateContext value={state}>{children}</OrderStateContext>
    </OrderActionsContext>
  );
}

function useGuarded(context, hook) {
  const value = useContext(context);
  if (value === null) throw new Error(hook + ' needs an <OrderProvider> above it');
  return value;
}
export const useOrder = () => useGuarded(OrderStateContext, 'useOrder');
export const useOrderActions = () => useGuarded(OrderActionsContext, 'useOrderActions');`,
        notes: [
          'The state goes into its context without a wrapper. It is new exactly when the reducer returned something new.',
          'The helpers are created once. Their list is empty because they use only `dispatch`. If a helper needed the current state, the right place for that logic would be the **reducer**, which always has it.',
          'If you prefer to pass `dispatch` itself, you do not need `useMemo` at all. Helpers are more pleasant to use, and plain `dispatch` is harder to break. Choose one for the whole project.',
          'In React 18, write `<OrderStateContext.Provider value={state}>`.'
        ] },
      { label: 'Menu.jsx: cards that send, a badge that listens', lang: 'jsx',
        code: `// Menu.jsx: only the smallest parts read the state
function AddButton({ dishId, name }) {
  const { addDish } = useOrderActions();
  return <button type="button" onClick={() => addDish(dishId)}>Add {name}</button>;
}

function DishBadge() {
  const { dishes } = useOrder();
  return <span aria-live="polite">{dishes.length} ordered</span>;
}

function MenuPage({ dishes }) {
  return (
    <main>
      <h1>Menu <DishBadge /></h1>
      {dishes.map(d => (
        <article key={d.id}>
          <h2>{d.name}</h2><p>{d.price}</p>
          <AddButton dishId={d.id} name={d.name} />
        </article>
      ))}
    </main>
  );
}`,
        notes: [
          '`MenuPage` itself reads neither context. If it called `useOrder()` for the number in the title, all sixty cards would render with it.',
          'So the number has moved into `DishBadge`. The listening part is now one `<span>`.',
          'The inline arrow function in `AddButton` is new on each render of the button. That is fine, because a plain `<button>` does not mind, and the button renders only once.'
        ] },
      { label: 'order-context.test.jsx: count the renders', lang: 'jsx',
        code: `// order-context.test.jsx: guards the pattern against later changes
test('a tap does not render the add buttons', async () => {
  let renders = 0;
  const Probe = () => { useOrderActions(); renders++; return null; };

  render(
    <OrderProvider>
      <Probe />
      <AddButton dishId="soup" name="Soup" />
      <DishBadge />
    </OrderProvider>
  );
  await userEvent.click(screen.getByRole('button', { name: 'Add Soup' }));

  expect(screen.getByText('1 ordered')).toBeInTheDocument();
  expect(renders).toBe(1);
});

test('a missing provider gives a clear message', () => {
  expect(() => render(<AddButton dishId="soup" name="Soup" />))
    .toThrow('useOrderActions needs an <OrderProvider>');
});`,
        notes: [
          '`Probe` is a stand-in for every component that only sends. If someone later replaces the memoised helpers with an inline object, the number becomes 2 and the test fails.',
          'The test also checks that the tap **works**. A test that only counts renders would be satisfied by an app that does nothing.',
          'Tests of this kind are fragile, so write one per provider and not one per component. If your test setup uses StrictMode, the numbers are doubled.'
        ] }
    ],
    demos: [
      {
        title: 'Sixty buttons, one tap',
        intro: 'Each small square is an Add button and flashes when it renders. Choose how the provider is written, and tap a dish.',
        markup: `<div class="demo-controls"><label>Contexts <select class="ss-ctx"><option value="one">one: { state, dispatch }</option><option value="split">split: state and dispatch</option><option value="inline">split, with inline helpers</option><option value="memo">split, helpers in useMemo</option></select></label><label>The page is <select class="ss-page"><option value="children">passed as children</option><option value="body">written in the provider</option></select></label></div>
          <div class="demo-controls"><button type="button" class="ss-add">Tap "Add soup"</button><button type="button" class="ss-reset">Reset</button></div>
          <div class="demo-stage"><p>Order summary: <strong class="ss-sum"></strong></p><div class="ss-grid" aria-hidden="true"></div></div><p class="demo-readout ss-read" aria-live="polite"></p>`,
        css: '.ss-grid{display:grid;grid-template-columns:repeat(20,1fr);gap:4px;max-width:420px}.ss-grid i{display:block;aspect-ratio:1;border-radius:3px;border:1px solid var(--line)}.ss-grid i.is-hit{background:#f87171;border-color:#f87171}',
        js(root, G) {
          const $ = s => root.querySelector(s), cells = Array.from({ length: 60 }, () => G.el('i'));
          G.put($('.ss-grid'), cells);
          const dispatch = () => {}, memoed = { add: () => dispatch() };
          let state, value, total, taps;
          const lineFor = mode => mode === 'one' ? { state, dispatch } : mode === 'split' ? dispatch : mode === 'inline' ? { add: () => dispatch() } : memoed;
          function reset() { state = { dishes: 2 }; value = lineFor($('.ss-ctx').value); total = taps = 0; cells.forEach(c => c.classList.remove('is-hit')); G.put($('.ss-sum'), '2 dishes'); G.put($('.ss-read'), 'Tap to see who renders.'); }
          $('.ss-add').addEventListener('click', () => {
            state = { dishes: state.dishes + 1 }; taps++;
            const next = lineFor($('.ss-ctx').value), byContext = !Object.is(next, value), byParent = $('.ss-page').value === 'body';
            value = next; const hit = byContext || byParent, n = hit ? 60 : 0; total += n;
            cells.forEach(c => c.classList.toggle('is-hit', hit)); G.put($('.ss-sum'), state.dishes + ' dishes');
            G.put($('.ss-read'), n + ' of 60 buttons rendered' + (byContext && byParent ? ', through the context and through the parent.' : byContext ? ', because the context value is a new object.' : byParent ? ', because their parent rendered. The context is quiet.' : '. Only the provider and the summary did.') + ' Total after ' + taps + (taps === 1 ? ' tap: ' : ' taps: ') + total + '.');
          });
          $('.ss-reset').addEventListener('click', reset); ['.ss-ctx', '.ss-page'].forEach(s => $(s).addEventListener('change', reset)); reset();
        },
        read: 'Only two of the eight combinations are quiet. Both need the page as children, and a value that is really the same object.'
      },
      {
        title: 'Which hook does this component need?',
        intro: 'Say what a component does. The demo names the smallest thing it should read, and counts how many of its renders a waiter causes with 10 taps and a note of 20 letters.',
        markup: `<div class="demo-controls"><label><span>Adds or removes dishes</span><input type="checkbox" class="sh-send" checked></label><label><span>Shows the dishes</span><input type="checkbox" class="sh-list"></label><label><span>Shows the note</span><input type="checkbox" class="sh-note"></label></div>
          <div class="demo-stage"><p>Reads: <strong class="sh-hook"></strong></p><table><thead><tr><th scope="col">Built with</th><th scope="col">Renders after the first</th><th scope="col">Needed</th></tr></thead><tbody class="sh-rows"></tbody></table></div><p class="demo-readout sh-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s), taps = 10, letters = 20;
          function draw() {
            const send = $('.sh-send').checked, list = $('.sh-list').checked, note = $('.sh-note').checked, needed = (list ? taps : 0) + (note ? letters : 0), listens = list || note;
            const any = send || listens, hooks = [listens ? 'useOrder()' : null, send ? 'useOrderActions()' : null].filter(Boolean);
            G.put($('.sh-hook'), hooks.length ? hooks.join(' and ') : 'nothing');
            const rows = [['one context', any ? taps + letters : 0], ['state and actions split', listens ? taps + letters : 0], ['a store with selectors', needed]];
            G.put($('.sh-rows'), rows.map(([n, r]) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', {}, r), G.el('td', {}, needed))));
            G.put($('.sh-read'), !any ? 'It needs no context at all.' : !listens ? 'A pure sender: the split brings it down to 0.' : list && note ? 'It needs everything, so no pattern can save a render.' : 'A listener for one part: the split does not help. A store, or a separate context, would save ' + (taps + letters - needed) + ' renders.');
          }
          ['.sh-send', '.sh-list', '.sh-note'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'The three rows are the same if a component shows everything. That is why the first question is always who sends and who listens.'
      }
    ],
    mistakes: [
      { wrong: '`dispatch` is stable, so `{ state, dispatch }` is harmless for the buttons.', right: 'React compares the wrapper and not what is inside. The wrapper is new whenever the state is new.' },
      { wrong: 'With `useMemo` around `{ state, dispatch }` I do not need two contexts.', right: 'It helps only when the provider renders for other reasons. A tap changes the state, and then the memoised object is new too.' },
      { wrong: 'Since the split, a button can never render again.', right: 'It can still render because its parent does. Pass the page as `children`, and keep the state out of the parents of the buttons.' },
      { wrong: 'I put `{ addDish, clear }` into the actions context, that is just as stable as `dispatch`.', right: 'Written inline, it is a new object each time. Create it once with `useMemo` and an empty list, or pass `dispatch` itself.' },
      { wrong: 'The button reads the state only to disable itself, that does not count.', right: 'It counts fully. It is now a listener and renders with each change. Let a parent of a small group decide, and pass a boolean.' },
      { wrong: 'Split contexts replace a store.', right: 'They separate sending from listening. A component that shows only the note still renders when a dish is added.' },
      { wrong: 'The Profiler shows fewer renders, so the tablets are fast now.', right: 'Fewer renders are a means. Measure the time from the tap to the new picture on the old tablet, and keep an eye on INP in the field afterwards.' }
    ],
    say: [
      'With one context the value is an object with state and dispatch. Every action makes a new state, so the object is new too, and React renders every component that reads it. The Add buttons read only dispatch, but they listen to the whole object. So sixty buttons render for each tap.',
      'I split it into a state context and a dispatch context. React guarantees that dispatch is always the same function, so the second value never changes, and components that only send actions are not woken by it.',
      'Two things can still spoil this. If the provider renders the page in its own body, the buttons render because of their parent, so I pass the page as children. And if I offer helpers instead of dispatch, I create them once with useMemo, because an inline object would be new each time.',
      'I check it in the Profiler. The pattern has a limit: it does not separate different parts of the state. If many components show small parts that change often, I use a store with selectors. Because components only use my two hooks, that change stays in one file.'
    ],
    follow: [
      ['Why not simply wrap `AddButton` in `memo`?', '`memo` compares props when the parent renders. It has no influence on a context that the button reads, so with one context it changes nothing. After the split it can close the road through the parent, and then it is useful if I cannot restructure the page. I prefer `children`, because that solves it at one place.'],
      ['Can an action need the current state, for example "add only if fewer than ten"?', 'That rule belongs in the reducer. It receives the current state and can return it unchanged. Then the action stays simple and the helpers stay stable. If the component must know the result, to show a message, it has to read the state. The price is that it becomes a listener, so I would put the message into a small component of its own.'],
      ['Why not pass `dispatch` as a prop?', 'For one or two levels I would do exactly that, because a prop is easy to follow and does not cause renders either. The context pays off when there are several layers in between that do not care. The cost is that a component depends on a provider, which makes it a little harder to reuse and to test.'],
      ['How many contexts are too many?', 'I have no fixed number. When I have to add a new provider for each new field, or when readers need three hooks to show one line, the state wants a store. Splitting by role, sending and listening, gives two per topic and stays readable. Splitting by field does not scale.'],
      ['What happens with several tables open at once?', 'Each table gets its own `OrderProvider` with its own reducer, and the buttons find the nearest one. That is a real strength of context compared with one global store. A store could do it with an id in every action, or with one store per table that is handed down by a context. The question decides more about the design than the number of renders.']
    ],
    quiz: [
      ['A component calls `const { dispatch } = useContext(OrderContext)` and shows nothing from the state. The value is `{ state, dispatch }`. Does it render when a dish is added?', 'Yes. It listens to the whole object, and that object is new.'],
      ['The contexts are split. `OrderProvider` returns `<OrderStateContext value={state}><MenuPage /></OrderStateContext>`. Do the buttons render on a tap?', 'Yes, because of the parent. `<MenuPage />` is a new element in each render of the provider. Use `children`.'],
      ['The actions are created with `useMemo(() => ({ add: id => dispatch({ type: "added", id, table: state.table }) }), [state.table])`. When do the buttons render?', 'Only when the table changes. That may be acceptable. It would be better to let the reducer read the table from its state, and then the list is empty.'],
      ['60 buttons, 1 summary, 1 provider. How many renders does one tap cause with one context, and how many with the split and `children`?', '62 and 2.'],
      ['A new field in the state holds the text of a search box. After that, the summary feels slow while typing. Is the split broken?', 'No, the summary is a listener, and the state changes with each letter. Keep the search text as local state, or in a context of its own.'],
      ['A button is used outside the provider, and a tap does nothing. There is no error. What was the default value of the context?', 'Probably something like `{ addDish: () => {} }`. Use `null` and a hook that throws, and the mistake is visible at once.'],
      ['A colleague wants to split a context whose value changes once a day. Your answer?', 'It is not necessary. The gain would be a few renders per day, and the price is a second provider and a second hook.']
    ],
    takeaways: [
      'A reader of `{ state, dispatch }` renders on every action, even if it uses only `dispatch`.',
      '`dispatch` keeps its identity, so a context that holds only `dispatch` never wakes anyone.',
      'Split a context by role: those who send and those who listen.',
      'Pass the page as `children`, or the buttons render because of their parent.',
      'Create helper functions once with `useMemo` and an empty list, never inline in the value.',
      'Put the reading of state into the smallest possible component.',
      'Hide both contexts behind hooks that throw when the provider is missing.',
      'For many listeners with small parts, use a store with selectors.'
    ],
    related: ['react-context-rerenders', 'refactor-form-usereducer', 'zustand-rerender-storm', 'memo-usememo-usecallback', 'choosing-state-management'],
    staff: [
      'Measure one tap on the slowest supported device before and after, and keep the simpler code if the difference is small.',
      'Treat the two hooks as the interface, so that contexts can be replaced by a store in one file.',
      'Let rules that need the current state live in the reducer, which keeps the action helpers stable.',
      'Guard the pattern with one test that counts the renders of a component which only sends.'
    ],
    sources: [
      ['React Docs: Scaling Up with Reducer and Context', 'https://react.dev/learn/scaling-up-with-reducer-and-context'],
      ['React Docs: useReducer', 'https://react.dev/reference/react/useReducer'],
      ['React Docs: useContext, passing objects and functions', 'https://react.dev/reference/react/useContext#optimizing-re-renders-when-passing-objects-and-functions']
    ],
    portal: {
      good: [
        'Put state and `dispatch` into two contexts. `dispatch` never changes, so components that only send actions are not woken.',
        'Pass the page as `children`, create helpers once with `useMemo`, and move to a store when many parts are read separately.'
      ],
      code: { lang: 'jsx', tags: ['react', 'context', 'performance'], src: "<OrderDispatchContext value={dispatch}>\n  <OrderStateContext value={state}>{children}</OrderStateContext>\n</OrderDispatchContext>" }
    }
  });
})();
