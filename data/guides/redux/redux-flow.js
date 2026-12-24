(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame of the click "Call next". on: the box at work. after: the store already holds the new state.
  const fr = (on, after, note, k = 'd-dim') => {
    const c = (name, base) => on === name ? 'f-yellow' : base;
    return `${B(10, 30, 150, 74, c('desk', 'f-grey'), ['desk button', 'd-bold'], ['Call next', S])}
      ${B(190, 30, 150, 74, c('action', 'f-grey'), ['action', 'd-bold'], ['vetCalledNext', M])}
      ${B(370, 30, 150, 74, c('reducer', 'f-grey'), ['reducer', 'd-bold'], ['queue', M])}
      ${B(550, 30, 160, 74, c('store', after ? 'f-green' : 'f-blue'), ['store', 'd-bold'], [after ? 'inRoom: a1' : 'inRoom: null', M], [after ? 'order: a2 a3' : 'order: a1 a2 a3', M])}
      ${A('M162 67 H186')}${A('M342 67 H366')}${A('M522 67 H546')}
      ${B(90, 150, 250, 56, on === 'screen' ? 'f-green' : c('now', 'f-grey'), ['Now seeing', 'd-bold'], [on === 'screen' ? 'Biscuit' : 'nobody', S])}
      ${B(380, 150, 250, 56, on === 'screen' ? 'f-green' : c('now', 'f-grey'), ['Waiting', 'd-bold'], [on === 'screen' ? '2' : '3', S])}
      ${L('M630 108 V126 H215 V148')}${L('M505 126 V148')}
      ${T(360, 240, note, k + ' d-mid')}`;
  };

  registerGuide('redux-flow', {
    schema: 2,
    id: 'redux-flow', track: 'redux', order: 1, level: 'Easy',
    title: 'How does data flow in Redux?',
    concepts: ['redux', 'state management', 'reducers', 'immutability'],
    verified: '2026-12-25',
    goal: 'A vet clinic has a screen in its waiting room. It shows who is being seen now, and who is still waiting. Animals arrive, the vet calls one in, a visit ends, and sometimes an emergency goes to the front. By the end you will follow one click through Redux, write a store by hand and with Redux Toolkit, explain why a changed object can freeze the screen, and say when you do not need Redux.',
    question: ['How does data flow in Redux?'],
    ask: [
      'What happens, in order, between a **click** and the new screen?',
      'What is a **reducer**, and why must it be **pure**?',
      'Why can a component not simply **change** the state?',
      'When would you **not** use Redux?'
    ],
    plain: 'A program remembers some things that many parts of the screen need. Redux keeps them in one place and allows only one way to change them. What is that way, step by step, and why is it so strict?',
    expects: [
      'That you give the **loop in the right order**: action, reducer, store, selector, screen.',
      'That you can say why the reducer must be **pure** and where the impure work goes.',
      'That you know that React notices a change by **reference**, so that editing an object is a bug.',
      'That you use **Redux Toolkit** and can explain why its "changing" code is safe.',
      'That you can name cases where `useState`, context, Zustand or a server cache is **enough**.'
    ],
    words: [
      ['State', 'The data the app remembers, such as the list of waiting animals.'],
      ['Store', 'The one object that holds the Redux state and lets you read it, change it and listen to it.'],
      ['Action', 'A plain object that says what happened, such as `{ type: \'queue/vetCalledNext\' }`.'],
      ['Payload', 'The extra data inside an action, such as the name of the animal that arrived.'],
      ['Dispatch', 'Handing an action to the store.'],
      ['Reducer', 'A function that takes the current state and an action and returns the next state.'],
      ['Pure function', 'A function whose result depends only on what you pass in, and which changes nothing outside itself.'],
      ['Mutation', 'Editing an existing object or array, such as `order.push(id)`.'],
      ['Immutable update', 'Making a new object with the change and leaving the old one as it was.'],
      ['Reference', 'What a variable holds for an object: which object it is, not what is inside. `===` compares references.'],
      ['Selector', 'A function that reads one piece out of the state, such as `state => state.queue.order.length`.'],
      ['Subscribe', 'Asking the store to call your function after each dispatch.'],
      ['Slice', 'One feature\'s part of the state together with its reducer and its actions.'],
      ['Thunk', 'A function you dispatch instead of an action, so that you can do waiting work such as a request.']
    ],
    prereqs: [['react-basics', 'components, props and events'], ['js-objects-arrays', 'how to copy arrays and objects'], ['state', 'why a changed object does not redraw a React screen']],
    analogy: {
      title: 'the board behind the reception desk',
      paras: [
        'A whiteboard behind the desk says who is with the vet and who is waiting. If anybody could pick up the pen, at noon nobody could say how the board got like that. So the clinic makes a rule: nobody writes on the board. You hand the receptionist a **slip** that says what happened, such as "Pepper arrived".',
        'The receptionist has a fixed rule book. It says exactly how each kind of slip changes the board. The receptionist writes the **new** board and keeps every slip. The waiting room screen copies what it needs. In Redux the slip is an **action**, the rule book is the **reducer**, the board is the **store**, and the copying is a **selector**. Because the rules are fixed and the slips are kept, you can replay the pile and see how the board came to be.'
      ]
    },
    figures: [
      {
        id: 'loop', viewBox: '0 0 720 250', title: 'The one-way loop',
        desc: 'Four boxes joined in a circle. The screen dispatches an action when the user clicks. The action goes to the reducer. The reducer returns the next state to the store. The screen reads the store through selectors. The arrows go one way round only.',
        caption: 'Data goes **one way round**. The screen never writes into the store itself.',
        svg: `${B(20, 160, 200, 64, 'f-blue', ['screen', 'd-bold'], ['what the user sees', S])}${B(20, 24, 200, 64, 'f-yellow', ['action', 'd-bold'], ['what happened', S])}${B(500, 24, 200, 64, 'f-purple', ['reducer', 'd-bold'], ['works out next state', S])}${B(500, 160, 200, 64, 'f-green', ['store', 'd-bold'], ['keeps the state', S])}
          ${A('M120 156 V94')}${A('M224 56 H494')}${A('M600 92 V154')}${A('M496 192 H226')}
          ${T(132, 130, '1. dispatch', 'd-dim')}${T(360, 46, '2. old state + action', 'd-dim d-mid')}${T(588, 130, '3. next state', 'd-dim d-end')}${T(360, 182, '4. selectors read', 'd-dim d-mid')}`
      },
      {
        id: 'shape', viewBox: '0 0 720 240', title: 'The shape of the queue state',
        desc: 'The state has three parts. byId is a lookup with three animals: a1 is Biscuit the dog, a2 is Pepper the cat, a3 is Mango the rabbit. order is the list of ids still waiting, a2 then a3. inRoom is a1, the animal that is with the vet. Each animal is stored once, and the other two parts only point to it by id.',
        caption: 'Each animal is stored **once** in `byId`. The order and the room hold only **ids**.',
        svg: `${T(360, 24, 'byId', 'd-title d-mid')}${[['a1', 'Biscuit, dog'], ['a2', 'Pepper, cat'], ['a3', 'Mango, rabbit']].map(([id, n], i) => B(250, 40 + i * 70, 220, 48, 'f-blue', [id + ': ' + n, M])).join('')}
          ${T(615, 90, 'order (still waiting)', 'd-title d-mid')}${B(560, 110, 110, 48, 'f-yellow', ['a2', M])}${B(560, 180, 110, 48, 'f-yellow', ['a3', M])}
          ${T(90, 24, 'inRoom (vet)', 'd-title d-mid')}${B(35, 40, 110, 48, 'f-green', ['a1', M])}
          ${A('M149 64 H244', '-good')}${A('M556 134 H476')}${A('M556 204 H476')}`
      },
      {
        id: 'mutate', viewBox: '0 0 720 280', title: 'Why a mutation leaves the screen behind',
        desc: 'Left: the reducer edits the old object and returns it. Before and after, the store holds the same object number 1. The comparison old === new is true, so the screen is not redrawn. Right: the reducer returns a copy. Before, the store holds object number 1, after it holds object number 2. The comparison is false, so the screen is redrawn.',
        caption: 'React Redux asks "is it the **same object**?" and does not look inside.',
        svg: `${T(180, 24, 'edit the old object', 'd-bad d-mid d-bold')}${T(540, 24, 'return a copy', 'd-good d-mid d-bold')}${L('M360 8 V272')}
          ${B(60, 40, 240, 56, 'f-grey', ['object #1', 'd-bold'], ['inRoom: null', M])}${A('M180 100 V130', '-bad')}${B(60, 134, 240, 56, 'f-red', ['still object #1', 'd-bold'], ['inRoom: a1', M])}${T(180, 220, 'old === new is true', 'd-mono d-mid')}${T(180, 250, 'screen not redrawn', 'd-bad d-mid')}
          ${B(420, 40, 240, 56, 'f-grey', ['object #1', 'd-bold'], ['inRoom: null', M])}${A('M540 100 V130', '-good')}${B(420, 134, 240, 56, 'f-green', ['object #2', 'd-bold'], ['inRoom: a1', M])}${T(540, 220, 'old === new is false', 'd-mono d-mid')}${T(540, 250, 'screen redrawn', 'd-good d-mid')}`
      },
      {
        id: 'pure', viewBox: '0 0 720 226', title: 'Where the clock and the random id belong',
        desc: 'A prepare callback, which runs when the action is created, reads the clock and makes a random id. It puts both into the action. A thunk does requests and then dispatches actions. The reducer receives only the old state and the action, and returns the next state. It reads no clock, makes no random number and calls no server.',
        caption: 'Anything that can differ between two runs is put **into the action** before the reducer sees it.',
        svg: `${B(10, 30, 210, 70, 'f-orange', ['prepare callback', 'd-bold'], ['time, random id', S])}${B(10, 130, 210, 70, 'f-orange', ['thunk', 'd-bold'], ['requests, waiting', S])}
          ${B(280, 80, 160, 70, 'f-yellow', ['action', 'd-bold'], ['plain data', S])}${A('M224 66 L276 100')}${A('M224 164 L276 132')}
          ${B(500, 80, 200, 70, 'f-purple', ['reducer', 'd-bold'], ['state + action only', S])}${A('M444 115 H496')}
          ${T(600, 184, 'same input, same output', 'd-good d-mid')}`
      },
      {
        id: 'thunk', viewBox: '0 0 720 210', title: 'The three states of a request',
        desc: 'Loading the bookings starts in status idle. When the thunk starts it dispatches pending and the status is loading. If the request succeeds it dispatches fulfilled and the status is ready. If it fails it dispatches rejected and the status is failed, with an error message.',
        caption: 'One thunk, **two actions** per run: `pending`, then `fulfilled` or `rejected`.',
        svg: `${B(10, 74, 130, 56, 'f-grey', ['idle', M])}${B(280, 74, 130, 56, 'f-yellow', ['loading', M])}${B(570, 20, 130, 56, 'f-green', ['ready', M])}${B(570, 130, 130, 56, 'f-red', ['failed', M])}
          ${A('M144 102 H276')}${A('M414 92 L566 52', '-good')}${A('M414 112 L566 156', '-bad')}
          ${T(210, 90, 'pending', 'd-mono d-mid')}${T(470, 50, 'fulfilled', 'd-mono d-mid d-good')}${T(470, 172, 'rejected', 'd-mono d-mid d-bad')}`
      }
    ],
    steppers: [{
      id: 'click', viewBox: '0 0 720 260', title: 'One click on "Call next", step by step',
      desc: 'Seven frames. Along the top: the desk button, the action, the reducer and the store. Below: two parts of the screen, Now seeing and Waiting. At the start three animals wait and nobody is seen. The click creates an action, the reducer works out a new state, the store keeps it and tells its subscribers, the selectors read it, and the two parts of the screen show Biscuit and 2.',
      svg: `<g class="step-frame" data-caption="Step 1: before the click, three animals are waiting. The store holds order a1 a2 a3, and nobody is in the room.">${fr('', false, 'Biscuit, Pepper and Mango are waiting')}</g>
        <g class="step-frame" data-caption="Step 2: the receptionist clicks Call next. The event handler runs. It does not touch the state, and it does not decide who is next.">${fr('desk', false, 'onClick runs', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: the handler dispatches an action. It is a plain object whose type is queue/vetCalledNext. It says what happened.">${fr('action', false, "dispatch({ type: 'queue/vetCalledNext' })", 'd-mono d-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the store calls the reducer with the current state and the action. The reducer works out the next state: a1 goes into the room, a2 and a3 keep waiting.">${fr('reducer', false, 'reducer(oldState, action) returns newState', 'd-mono d-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the store replaces its old state with the new one and then calls every subscriber. A subscriber is told only that something was dispatched.">${fr('store', true, 'state = newState, then call the listeners', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: each selector runs again on the new state. Now seeing gets a new animal, Biscuit. Waiting gets 2 instead of 3. Both values differ from before.">${fr('now', true, 'selectors compare new value with old value', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: React redraws the components whose selected value changed. The waiting room screen shows Biscuit as the patient, and 2 waiting.">${fr('screen', true, 'the screen shows Biscuit and 2', 'd-good')}</g>`
    }],
    bigPicture: [
      'Redux is a small library for **shared state**: data that several parts of an app need. It keeps that data in one object, the **store**, and it allows only one way to change it. You describe what happened in an **action**, and a function called the **reducer** works out what the state should be next. The screen then reads the new state. ',
      { figure: 'loop' },
      'Our story: the clinic has three animals in the morning, Biscuit (a dog), Pepper (a cat) and Mango (a rabbit). Later a hamster called Nacho comes in as an emergency. The reception desk has four buttons: Arrived, Emergency, Call next and Visit ended. The waiting room screen shows who is being seen, how many are waiting and their names.'
    ],
    stepsIntro: ['We build it from the inside out: first the data, then what can happen, then the rules, then the store, and only then React. The code was run with Redux 5.0.1, Redux Toolkit 2.17.0, React Redux 9.3.2 and React 19.3.1.'],
    steps: [
      {
        title: 'decide the shape of the state',
        body: [
          'State is what the app has to **remember**. Before you write any Redux, write down that data as one plain object. For the clinic we need the animals, their order in the queue, and who is with the vet.',
          'A first idea is a list of animal objects, each with a flag such as "with the vet". Then you must search the list, and two animals could both have the flag. A better shape stores each animal once, under its **id**, and keeps the order as a separate list of ids.',
          { figure: 'shape' },
          'So the state of the queue is `{ byId: {}, order: [], inRoom: null }`. To find an animal you look it up directly with `byId[id]`. Moving an animal in the queue moves one short string, not an object. The Redux style guide calls this **normalised** data.',
          'Notice what is **not** in the object: the number of waiting animals. It can be worked out from `order.length`. A stored count could disagree with the list. Keep in the state only what cannot be worked out from the rest.'
        ]
      },
      {
        title: 'describe what happened, not what to set',
        body: [
          'An **action** is a plain object with a `type`. Extra information goes into a field usually called `payload`. For example, `{ type: \'queue/animalArrived\', payload: { id: \'a1\', name: \'Biscuit\', kind: \'dog\' } }` says that Biscuit walked in.',
          'The `type` has two parts by convention, `area/event`. Name the second part as an **event in the past**: `animalArrived`, `vetCalledNext`, `visitEnded`. Avoid names such as `setOrder` or `setInRoom`. With setters, the component works out the new state and Redux only stores it. With events, the component just reports, and the rules stay in one place.',
          'A log of `animalArrived` and `vetCalledNext` also tells the story of the morning, and a billing slice could react to `visitEnded` without the desk knowing.',
          '**Dispatch** is the act of handing the action to the store. It is the only way in. Nothing else may change the state.'
        ]
      },
      {
        title: 'write the rules in a reducer, and keep it pure',
        body: [
          'A **reducer** is a function with the shape `(state, action) => nextState`. It looks at the action\'s type, and it returns a new state for the actions it knows. For every other action it returns the state it was given, unchanged.',
          'It must be **pure**: the same state and the same action always give the same result, and it changes nothing outside itself. So inside a reducer there is no `Date.now()`, no `Math.random()`, no request to a server, no timer and no write to `localStorage`. The reason is practical. Tests can check the answer, and the developer tools can replay actions. Neither works if the answer depends on the time of day.',
          'Where does the arrival time go, then? It is read **before** the action exists, and travels inside it. Redux Toolkit has a place for this, a **prepare callback**, which builds the payload when you create the action. Requests to a server go in a thunk, which step 7 explains.',
          { figure: 'pure' },
          'The second rule is **immutable updates**. The reducer must never edit the old state. It copies what it changes and keeps everything else. The reason is how the screen finds out about changes: it compares references, not contents.',
          { code: { label: 'mutating-reducer.js: what not to write', lang: 'js', src: "// mutating-reducer.js: edits the old state and returns the same object\nfunction queue(state = { inRoom: null, order: ['Biscuit', 'Pepper', 'Mango'] }, action) {\n  if (action.type === 'queue/vetCalledNext') {\n    state.inRoom = state.order.shift();\n  }\n  return state;\n}", notes: ['`shift()` removes the first item from the existing array, and the assignment writes into the existing object.', 'The function returns the object it received, so the store cannot tell that anything happened.', 'This was run in a React test with plain Redux: after the click the store held `inRoom: "Biscuit"`, and the screen still said nobody.'] } },
          { figure: 'mutate' },
          'The data is right and only the picture is old, until something else redraws it. In development, the Redux Toolkit store threw "A state mutation was detected inside a dispatch" for this very reducer.'
        ]
      },
      {
        title: 'follow one click through the store',
        body: [
          'Now put the pieces together. The store is an object that holds the state and offers three things: `getState` to read it, `dispatch` to send an action, and `subscribe` to be told when something was dispatched. Follow the click on **Call next** with three animals waiting.',
          { stepper: 'click' },
          'The button only reports, the reducer alone decides, and the screen only reads. So a wrong screen can be traced: actions, reducer, selector.',
          'The store is not magic: the first code block writes one in about 20 lines. Real Redux adds checks and extensions.',
          'A subscriber is not told what changed. It asks `getState()` and compares, and React Redux does that for you.'
        ]
      },
      {
        title: 'write it with Redux Toolkit',
        body: [
          '**Redux Toolkit** (RTK) is the official, recommended way to write Redux. Two functions do most of the work: `configureStore` makes the store with sensible checks and the developer tools switched on, and `createSlice` builds the reducer and the action creators from one object.',
          'In a slice you write one function for each event. RTK gives it a **draft** of the state and you "change" it with ordinary code: `state.order.push(id)`. This looks like the bug from step 3, but it is not. RTK uses a library called **Immer**. The draft is a stand-in that records your changes. When your function returns, Immer builds a new state with copies of just the parts you touched.',
          'This is allowed **only there**: in the reducers of `createSlice` and `createReducer`, and functions that they call with the draft. In a component, a thunk or a selector there is no draft, so a mutation is a real mutation. Immer also **freezes** the state it produces. In a test, `order.push(\'x\')` on the state read from the store threw `TypeError: Cannot add property 1, object is not extensible`.',
          'In one case function, either change the draft or return a new value, never both. A bare `return` with no change keeps the old state.',
          'The action creators come from the slice: `vetCalledNext()` returns `{ type: \'queue/vetCalledNext\' }`. For the arrival you need a time and a random id, so those reducers have a `prepare` function.'
        ]
      },
      {
        title: 'read the state in React, and read it cheaply',
        body: [
          'In React you wrap the app once in `<Provider store={store}>`. Components then use two hooks. `useSelector(selector)` reads a value and subscribes. `useDispatch()` returns the store\'s `dispatch`. If you use TypeScript, create typed versions once with `useSelector.withTypes<RootState>()` and use those everywhere.',
          'After a dispatch that changes the state, `useSelector` runs the selector again and compares the new result with the old one using `===`. The component is redrawn only if they differ. So choose values that stay the same when nothing relevant happened. A number such as `order.length` is ideal.',
          'The trap is a selector that **builds something new** every time, such as `state => state.queue.order.map(id => state.queue.byId[id])`. `map` always returns a new array, so `===` is false even if the animals are the same. In a test with a second slice, two actions that had nothing to do with the queue redrew this component twice more. In development React Redux warns: "Selector unknown returned a different result when called with the same parameters. This can lead to unnecessary rerenders."',
          'The cure is **`createSelector`**, which comes with RTK. It runs your combining function again only when an input selector returns something new. In the same test the memoised version redrew nothing.',
          { table: { title: 'Where should a value come from?', head: ['Value on the screen', 'Kept in state?', 'How to get it'], rows: [['Who is in the room', 'Yes, as `inRoom`', 'Look up `byId[inRoom]`'], ['Number waiting', 'No', '`order.length`'], ['Names in order', 'No', '`createSelector` over `order` and `byId`'], ['Is anyone waiting?', 'No', '`order.length > 0`']] } },
          'What about several updates at once? React 18 and later collect the updates from one tick and redraw once. In a test, two dispatches inside a `setTimeout` notified the subscribers twice and redrew the component once. Older advice to wrap them in `batch()` is no longer needed. Still, one event is clearer than two that always go together.'
        ]
      },
      {
        title: 'wait for a server with a thunk',
        body: [
          'A reducer cannot wait for a server. The answer is **middleware**: a layer that sees each action on its way to the reducer and may delay it, log it or do something else. RTK\'s store already includes the **thunk** middleware. It lets you dispatch a function, which receives `dispatch` and `getState` and can do the waiting.',
          '`createAsyncThunk` writes the usual shape for you. It dispatches `pending` when it starts, then `fulfilled` with the result, or `rejected` with the error. Your slice listens to these three in `extraReducers` and stores a status, so the screen can say "loading", show the list or show the error.',
          { figure: 'thunk' },
          'For data that lives on a server, many teams do not write thunks at all. **RTK Query**, part of Redux Toolkit, lets you describe your endpoints once with `createApi`. It then generates hooks such as `useGetBookingsQuery` that fetch, cache, share the result between components and report loading and error states. For an app that mostly shows server data, start there or with TanStack Query.',
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When is Redux worth it?' },
      'Redux adds steps, and for one open menu they are pure cost. The Redux FAQ says it is most useful when a large amount of state is needed in many places, is updated often by logic that may be complex, and is worked on by many people who need to see how it changed.',
      { table: { title: 'Choose the smallest home that works', head: ['State', 'Good home', 'Guide to read'], rows: [['Is the desk form open?', '`useState`', '"Why did my state not update immediately?"'], ['A form with many connected fields', '`useReducer`', '"Refactor a form with 9 useState calls into a useReducer"'], ['A theme or the signed-in user', 'context', '"React Context: what it is for, and why every consumer re-renders"'], ['A small shared state, little ceremony', 'Zustand', '"Stop a Zustand re-render storm in a live device configurator"'], ['Bookings that live on a server', 'RTK Query or TanStack Query', '"Share TanStack Query state across micro-frontends"'], ['A queue with many events used all over the app', 'Redux', 'this one']] } },
      'A screen with four buttons does not strictly need Redux. Say so in an interview.'
    ],
    staffIntro: 'A strong answer adds debugging, testing, servers and team rules.',
    staffPoints: [
      { title: 'Debug with the action log', body: [
        'The Redux DevTools browser extension lists every action, the state after it, and the difference. You can jump back to an earlier action and watch the screen follow, which is called **time travel**. `configureStore` switches support on by default.',
        'It restores the store, not the world: a sent request stays sent.'
      ] },
      { title: 'Test the rules without a screen', body: [
        'A reducer is a plain function, so a test needs no browser. For thunks, make a real store with a fake API, which `makeStore` allows.',
        { callout: { kind: 'staff', paras: ['The Redux documentation prefers integration tests with a real store. Do not mock the hooks, or you test your mock.'] } }
      ] },
      { title: 'One store per request on a server', body: [
        'A server process answers many people, so a store at the top of a file would be shared. Create one for every request. The Zustand cart guide in the React track shows what happens otherwise.'
      ] },
      { title: 'Rules a team should agree on', body: [
        'Write down what goes into the store and what does not. Keep form text and open menus in components, filters that people share in the URL, and server data in a cache. Put each feature in its own folder with its slice and selectors, and let components read state only through named selectors such as `selectWaitingCount`. Then a change of shape stays in one file.',
        'Keep the state **serialisable**: plain objects, arrays, numbers and strings. A `Date` or a class instance in the store confuses the developer tools. That is why the arrival time is stored as an ISO string. RTK warns about this in development.'
      ] }
    ],
    walks: [
      { label: 'tiny-store.js: a store in about 20 lines', lang: 'js',
        code: `// tiny-store.js: a whole store, written by hand
function createStore(reducer, state) {
  const listeners = new Set();
  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispatch(action) {
      state = reducer(state, action);
      listeners.forEach(listener => listener());
      return action;
    }
  };
}

function queue(state, action) {
  switch (action.type) {
    case 'queue/animalArrived':
      return { ...state, order: [...state.order, action.payload] };
    case 'queue/vetCalledNext': {
      if (state.inRoom || state.order.length === 0) return state;
      const [next, ...rest] = state.order;
      return { inRoom: next, order: rest };
    }
    default:
      return state;
  }
}

const store = createStore(queue, { inRoom: null, order: [] });
const stop = store.subscribe(() => console.log(store.getState()));

store.dispatch({ type: 'queue/animalArrived', payload: 'Biscuit' });
store.dispatch({ type: 'queue/animalArrived', payload: 'Pepper' });
store.dispatch({ type: 'queue/vetCalledNext' });
stop();`,
        notes: [
          'Code outside can reach `state` only through the three methods.',
          '`dispatch` asks the reducer and then tells the listeners.',
          'The reducer copies with `...` and never uses `push`. For `vetCalledNext` it takes the first name and keeps the rest.',
          '`subscribe` returns a function that stops listening. React needs this to clean up.',
          'Run with Node, it prints the state three times: `[ \'Biscuit\' ]` waiting, then Biscuit and Pepper waiting, then Biscuit in the room and Pepper waiting.'
        ] },
      { label: 'queueSlice.js and store.js: the same with Redux Toolkit', lang: 'js',
        code: `// queueSlice.js: the state, the events and the reducer of the waiting room
import { createSlice, createAsyncThunk, createSelector, nanoid } from '@reduxjs/toolkit';

export const loadBookings = createAsyncThunk('queue/loadBookings', async (_, { extra }) => {
  return extra.api.todaysBookings();
});

const queueSlice = createSlice({
  name: 'queue',
  initialState: { byId: {}, order: [], inRoom: null, status: 'idle', error: null },
  reducers: {
    animalArrived: {
      prepare: (name, kind) => ({
        payload: { id: nanoid(), name, kind, arrivedAt: new Date().toISOString() }
      }),
      reducer(state, action) {
        state.byId[action.payload.id] = action.payload;
        state.order.push(action.payload.id);
      }
    },
    emergencyArrived: {
      prepare: (name, kind) => ({
        payload: { id: nanoid(), name, kind, arrivedAt: new Date().toISOString() }
      }),
      reducer(state, action) {
        state.byId[action.payload.id] = action.payload;
        state.order.unshift(action.payload.id);
      }
    },
    vetCalledNext(state) {
      if (state.inRoom !== null || state.order.length === 0) return;
      state.inRoom = state.order.shift();
    },
    visitEnded(state) {
      if (state.inRoom === null) return;
      delete state.byId[state.inRoom];
      state.inRoom = null;
    }
  },
  extraReducers: builder => {
    builder
      .addCase(loadBookings.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadBookings.fulfilled, (state, action) => {
        state.status = 'ready';
        for (const animal of action.payload) {
          if (!state.byId[animal.id]) state.order.push(animal.id);
          state.byId[animal.id] = animal;
        }
      })
      .addCase(loadBookings.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  }
});

export const { animalArrived, emergencyArrived, vetCalledNext, visitEnded } = queueSlice.actions;
export default queueSlice.reducer;

export const selectInRoom = state => state.queue.byId[state.queue.inRoom] ?? null;
export const selectWaitingCount = state => state.queue.order.length;
export const selectWaiting = createSelector(
  [state => state.queue.order, state => state.queue.byId],
  (order, byId) => order.map(id => byId[id])
);

// store.js: one store for the whole app
import { configureStore } from '@reduxjs/toolkit';
import queue from './queueSlice.js';

export const makeStore = (api, preloadedState) =>
  configureStore({
    reducer: { queue },
    preloadedState,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({ thunk: { extraArgument: { api } } })
  });`,
        notes: [
          'The two arrival events have a `prepare` function. It runs when the action is created, so the random id and the clock are read **outside** the reducer.',
          '`state.order.push` and `unshift` work on the Immer draft. `unshift` puts the emergency at the front. A second emergency would go ahead of the first.',
          '`extraReducers` listens to the three actions of the thunk. The `error.message` comes from the thrown error. A booking that is already in the queue is not added twice.',
          '`selectWaiting` is memoised, so it returns the same array until `order` or `byId` changes.',
          '`makeStore` takes the API as an argument, so a test can hand in a fake one.'
        ] },
      { label: 'App.jsx and main.jsx: the screen and the desk', lang: 'jsx',
        code: `// App.jsx: the waiting room screen
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  animalArrived, emergencyArrived, vetCalledNext, visitEnded,
  selectInRoom, selectWaiting, selectWaitingCount
} from './queueSlice.js';

function NowSeeing() {
  const animal = useSelector(selectInRoom);
  return <h2>Now seeing: {animal ? animal.name : 'nobody'}</h2>;
}

function WaitingCount() {
  const count = useSelector(selectWaitingCount);
  return <p>Waiting: {count}</p>;
}

function WaitingList() {
  const waiting = useSelector(selectWaiting);
  return <ol>{waiting.map(a => <li key={a.id}>{a.name} ({a.kind})</li>)}</ol>;
}

function Desk() {
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  return (
    <form onSubmit={e => e.preventDefault()}>
      <label>Name <input value={name} onChange={e => setName(e.target.value)} /></label>
      <button type="button" disabled={!name.trim()} onClick={() => dispatch(animalArrived(name, 'pet'))}>Arrived</button>
      <button type="button" disabled={!name.trim()} onClick={() => dispatch(emergencyArrived(name, 'pet'))}>Emergency</button>
      <button type="button" onClick={() => dispatch(vetCalledNext())}>Call next</button>
      <button type="button" onClick={() => dispatch(visitEnded())}>Visit ended</button>
    </form>
  );
}

export default function App() {
  return (<><NowSeeing /><WaitingCount /><WaitingList /><Desk /></>);
}

// main.jsx: the store is made once and handed to the tree
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App.jsx';
import { makeStore } from './store.js';

const store = makeStore({ todaysBookings: async () => [] });

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);`,
        notes: [
          'The typed name is local state, because no other part needs it.',
          'Each part of the screen selects only what it shows. The desk selects nothing, so no change to the queue redraws it.',
          'Under `StrictMode` this flow was run in a test with no errors and no warnings.'
        ] },
      { label: 'hooks.ts: typed hooks for TypeScript', lang: 'ts',
        code: `// hooks.ts: typed once, used everywhere
import { useDispatch, useSelector } from 'react-redux';
import type { makeStore } from './store';

type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();`,
        notes: [
          'The types are read from what `makeStore` returns, so they never fall out of step with the reducers.',
          '`AppDispatch` knows that the store accepts thunks, which the plain `useDispatch` type does not.',
          'The `.withTypes` functions need React Redux 9.1 or later. It assumes that `store.js` has become `store.ts`. In plain JavaScript you simply use `useSelector` and `useDispatch`.'
        ] },
      { label: 'queue.test.js: the rules, tested without a screen', lang: 'js',
        code: `// queue.test.js: the rules of the waiting room, without any screen
import { test, expect } from 'vitest';
import reducer, { vetCalledNext, visitEnded, emergencyArrived, loadBookings } from '../src/queueSlice.js';
import { makeStore } from '../src/store.js';

const start = {
  byId: { a1: { id: 'a1', name: 'Biscuit', kind: 'dog' }, a2: { id: 'a2', name: 'Pepper', kind: 'cat' } },
  order: ['a1', 'a2'], inRoom: null, status: 'idle', error: null
};

test('the first one in the queue is called in', () => {
  const next = reducer(start, vetCalledNext());
  expect(next.inRoom).toBe('a1');
  expect(next.order).toEqual(['a2']);
  expect(start.order).toEqual(['a1', 'a2']); // the old state is untouched
});

test('calling while the room is taken changes nothing', () => {
  const busy = reducer(start, vetCalledNext());
  expect(reducer(busy, vetCalledNext())).toBe(busy);
});

test('an emergency goes to the front', () => {
  const next = reducer(start, emergencyArrived('Nacho', 'hamster'));
  expect(next.byId[next.order[0]].name).toBe('Nacho');
});

test('the end of a visit removes the animal', () => {
  const next = reducer(reducer(start, vetCalledNext()), visitEnded());
  expect(next.inRoom).toBeNull();
  expect(next.byId.a1).toBeUndefined();
});

test('a failed load is recorded', async () => {
  const store = makeStore({ todaysBookings: async () => { throw new Error('server down'); } });
  await store.dispatch(loadBookings());
  expect(store.getState().queue).toMatchObject({ status: 'failed', error: 'server down' });
});

test('a good load fills the queue', async () => {
  const store = makeStore({ todaysBookings: async () => [{ id: 'b1', name: 'Mango', kind: 'rabbit' }] });
  const promise = store.dispatch(loadBookings());
  expect(store.getState().queue.status).toBe('loading');
  await promise;
  expect(store.getState().queue.order).toEqual(['b1']);
});`,
        notes: [
          'The first test also checks that the old state was not edited. That is the immutability rule written as a test.',
          '`toBe` checks that it is the very same object.',
          'The thunk tests use a real store with a fake API, so no server is needed. All six pass with Vitest 5.1.2.'
        ] }
    ],
    demos: [
      {
        title: 'The waiting room with its action log',
        intro: 'Three animals have arrived. Use the desk buttons, then drag the slider back to see any earlier moment of the day.',
        markup: `<div class="demo-controls"><button type="button" class="rf-arrive">Arrived</button><button type="button" class="rf-urgent">Emergency</button><button type="button" class="rf-call">Call next</button><button type="button" class="rf-end">Visit ended</button><button type="button" class="rf-reset">Start again</button></div>
          <div class="demo-controls"><label>Show the state after action <input type="range" class="rf-time" min="0" max="3" value="3"></label></div>
          <div class="demo-stage"><p>Now seeing: <strong class="rf-now"></strong></p><p>Waiting: <strong class="rf-count"></strong> <span class="rf-names"></span></p><ol class="rf-log"></ol></div><p class="demo-readout rf-read" aria-live="polite"></p>`,
        css: '.rf-log{margin:0;padding-left:1.6em;font-family:ui-monospace,Menlo,monospace;font-size:.85em}.rf-log li.is-future{opacity:.4}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const pets = [['Biscuit', 'dog'], ['Pepper', 'cat'], ['Mango', 'rabbit'], ['Juniper', 'parrot'], ['Olive', 'tortoise'], ['Clover', 'guinea pig']];
          const urgent = [['Nacho', 'hamster'], ['Waffle', 'puppy'], ['Basil', 'ferret']];
          let log = [], nP = 0, nU = 0;
          const reducer = (s, a) => {
            if (a.type === 'animalArrived') return { ...s, byId: { ...s.byId, [a.id]: a }, order: [...s.order, a.id] };
            if (a.type === 'emergencyArrived') return { ...s, byId: { ...s.byId, [a.id]: a }, order: [a.id, ...s.order] };
            if (a.type === 'vetCalledNext') { if (s.inRoom || !s.order.length) return s; const [first, ...rest] = s.order; return { ...s, inRoom: first, order: rest }; }
            if (a.type === 'visitEnded') { if (!s.inRoom) return s; const byId = { ...s.byId }; delete byId[s.inRoom]; return { ...s, byId, inRoom: null }; }
            return s;
          };
          const stateAt = n => log.slice(0, n).reduce(reducer, { byId: {}, order: [], inRoom: null });
          const label = a => a.name ? a.type + ' (' + a.name + ')' : a.type;
          function show(n, note) {
            const s = stateAt(n), slider = $('.rf-time');
            slider.max = String(log.length); slider.value = String(n);
            G.put($('.rf-now'), s.inRoom ? s.byId[s.inRoom].name : 'nobody');
            G.put($('.rf-count'), String(s.order.length));
            G.put($('.rf-names'), s.order.length ? '(' + s.order.map(id => s.byId[id].name).join(', ') + ')' : '');
            G.put($('.rf-log'), log.map((a, i) => G.el('li', { class: i >= n ? 'is-future' : null }, label(a))));
            G.put($('.rf-read'), note);
          }
          function dispatch(action) {
            const before = stateAt(log.length), after = reducer(before, action); log.push(action);
            show(log.length, after === before ? action.type + ' was logged, but the reducer returned the same state.' : action.type + ' gave a new state.');
          }
          function arrive(list, i, type) { if (i >= list.length) { G.put($('.rf-read'), 'No more animals in this demo. Press Start again.'); return false; } dispatch({ type, id: type + i, name: list[i][0] }); return true; }
          $('.rf-arrive').addEventListener('click', () => { if (arrive(pets, nP, 'animalArrived')) nP++; });
          $('.rf-urgent').addEventListener('click', () => { if (arrive(urgent, nU, 'emergencyArrived')) nU++; });
          $('.rf-call').addEventListener('click', () => dispatch({ type: 'vetCalledNext' }));
          $('.rf-end').addEventListener('click', () => dispatch({ type: 'visitEnded' }));
          $('.rf-time').addEventListener('input', e => { const n = Number(e.target.value); show(n, n === log.length ? 'This is the present.' : 'This is the state after ' + n + ' of ' + log.length + ' actions, worked out again by the reducer.'); });
          function reset() { log = []; nP = 0; nU = 0; for (let i = 0; i < 3; i++) { log.push({ type: 'animalArrived', id: 'animalArrived' + i, name: pets[i][0] }); nP++; } show(3, 'Three animals are waiting. Press Call next.'); }
          $('.rf-reset').addEventListener('click', reset);
          reset();
        },
        read: 'No state is saved for the slider. The screen is rebuilt by running the reducer over the first actions of the log. Pressing Call next while the room is taken adds a line to the log and changes nothing.'
      },
      {
        title: 'Copy or edit: which screen notices?',
        intro: 'The same button, two reducers. Choose one, press Call next, and compare what is in the store with what is on the screen.',
        markup: `<div class="demo-controls"><label>Reducer <select class="rm-kind"><option value="copy">returns a copy</option><option value="edit">edits the old object</option></select></label><button type="button" class="rm-call">Call next</button><button type="button" class="rm-redraw">Redraw for another reason</button></div>
          <div class="demo-stage"><p>In the store: <strong class="rm-store"></strong></p><p>On the screen: <strong class="rm-screen"></strong></p></div><p class="demo-readout rm-read" aria-live="polite"></p>`,
        css: '.rm-screen.is-stale{color:#f87171}:root[data-theme="light"] .rm-screen.is-stale{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let state, seen;
          const text = s => 'room: ' + (s.inRoom || 'nobody') + ', waiting: ' + s.order.join(', ');
          const reducers = {
            copy(s) { if (s.inRoom || !s.order.length) return s; const [first, ...rest] = s.order; return { inRoom: first, order: rest }; },
            edit(s) { if (s.inRoom || !s.order.length) return s; s.inRoom = s.order.shift(); return s; }
          };
          let shown = '';
          function draw() { seen = state; shown = text(state); }
          function paint(note) {
            const now = text(state), stale = now !== shown, el = $('.rm-screen');
            G.put($('.rm-store'), now); G.put(el, shown); el.className = 'rm-screen' + (stale ? ' is-stale' : '');
            G.put($('.rm-read'), note);
          }
          function reset() { state = { inRoom: null, order: ['Biscuit', 'Pepper', 'Mango'] }; draw(); paint('Press Call next.'); }
          $('.rm-call').addEventListener('click', () => {
            const before = state; state = reducers[$('.rm-kind').value](state);
            const same = before === state;
            if (state !== seen) draw();
            paint(before === state && before.inRoom && shown === text(state) ? 'The room is taken, so nothing changed.' : 'old === new is ' + same + (same ? ', so the screen was not redrawn.' : ', so the screen was redrawn.'));
          });
          $('.rm-redraw').addEventListener('click', () => { draw(); paint('Something else redrew the screen. It now reads the store as it is.'); });
          $('.rm-kind').addEventListener('change', reset);
          reset();
        },
        read: 'With the editing reducer the store moves on and the screen stays behind, shown in red. A redraw for another reason suddenly brings it up to date, which is why this bug seems to come and go.'
      }
    ],
    mistakes: [
      { wrong: 'Dispatch changes the state.', right: 'Dispatch only hands the action over. The reducer works out the next state, and the store keeps it.' },
      { wrong: 'I changed the object, so the screen will update.', right: 'React Redux compares references. Return a new object, or change the Immer draft inside `createSlice`.' },
      { wrong: 'RTK lets me write `push`, so mutation is fine now.', right: 'Only inside the slice reducers, where you have a draft. In a component or a thunk it is a real mutation, and the frozen state throws.' },
      { wrong: 'A reducer can call `Date.now()`, it is only a timestamp.', right: 'Then the same actions give different states. Read the clock in the prepare callback and put it in the action.' },
      { wrong: 'My selector returns a new object each time, but it works.', right: 'It redraws the component after every change anywhere in the store. Select single values or use `createSelector`.' },
      { wrong: 'All state in the app belongs in Redux.', right: 'Keep form text local and server data in a cache.' },
      { wrong: 'Redux needs a great deal of boilerplate.', right: 'That was hand-written Redux. `createSlice` makes the action types and creators for you.' }
    ],
    say: [
      'Redux keeps shared state in one store, and data moves in one direction. When a user clicks, say "Call next" at a clinic desk, the component dispatches an action, a plain object that says what happened.',
      'The store passes the current state and the action to the reducer, a pure function that returns the next state without editing the old one. The store saves it and notifies its subscribers.',
      'Components read with `useSelector`. After a dispatch the selector runs again, and the component is redrawn only if the value it returns is a different reference or a different number or string. That is why updates must be immutable. Today I write this with Redux Toolkit, where Immer lets me write changes on a draft inside the slice.',
      'I would use Redux when many distant parts of an app share state that changes in many ways and I want a clear log of why. For a menu I use local state, and for server data RTK Query or TanStack Query.'
    ],
    follow: [
      ['Why must reducers be pure?', 'So the same state and action always give the same result, which tests and replay rely on. The price is that time, ids and requests are handled outside.'],
      ['How does React know when to redraw?', '`useSelector` subscribes to the store. After a change it runs your selector and compares old and new with `===`. If they differ, the component is redrawn. This costs a selector call per component for each change, which is normally cheap.'],
      ['How is Redux different from context?', 'Each context reader is redrawn when the value changes. Redux adds selectors, middleware and developer tools. For a rarely changing value, context is enough.'],
      ['Where do side effects go?', 'In thunks, listener middleware or RTK Query, never in a reducer. Listeners suit reacting to an action from elsewhere.'],
      ['Can two reducers react to one action?', 'Yes. Each slice may listen to the same action, with `extraReducers`. The cost is that one reducer no longer shows everything an action does.']
    ],
    quiz: [
      ['The reducer receives `vetCalledNext` while the room is taken. What should it return?', 'The same state. Nothing changed, so no component needs to be redrawn.'],
      ['A selector is `state => state.queue.order.length`. Pepper is renamed. Is the component redrawn?', 'No. The number is the same, and `===` on two equal numbers is true.'],
      ['`const list = useSelector(s => s.queue.order.filter(id => s.queue.byId[id].kind === \'cat\'))`. What is wrong?', '`filter` returns a new array each time, so the component redraws after unrelated changes. Use `createSelector`.'],
      ['A colleague writes `state.order.push(id)` in a `useEffect`. Does Immer make it safe?', 'No. There is no draft outside the slice reducers. The state is frozen, so the call throws a `TypeError`.'],
      ['Two dispatches happen in one `setTimeout`. How often are subscribers told, and how often does React redraw?', 'Subscribers are told twice. With React 18 or later the component redraws once.'],
      ['Three animals wait and the room is free. Nacho arrives as an emergency, then the vet calls. Who goes in?', 'Nacho, because `unshift` put the emergency at the front. Three animals still wait.'],
      ['The clinic wants the list of animals from a server, with loading and caching. What would you reach for?', 'RTK Query or TanStack Query, which handle caching and loading states.']
    ],
    takeaways: [
      'Data goes one way: action, reducer, store, selector, screen.',
      'The store is the only place for the shared state, and dispatch is the only way to change it.',
      'A reducer is pure: no clock, no random numbers, no requests, no edits.',
      'React Redux notices a change by reference, so always return new objects.',
      'With Redux Toolkit you may "change" the draft, but only inside slice reducers.',
      'Select small values, and use `createSelector` for anything you build.',
      'Do not store what you can work out, and do not put every value in the store.',
      'Name actions after events that happened.'
    ],
    related: ['redux-toolkit', 'redux-selectors', 'redux-middleware', 'rtk-query-vs-tanstack-query', 'react-context-rerenders'],
    staff: [
      'Model actions as events, so several slices can react to one.',
      'Keep server data out of hand-written reducers and use a cache.',
      'Make a new store for each request when rendering on a server.',
      'Test reducers directly, and components with a real store.'
    ],
    sources: [
      ['Redux Docs: Overview and concepts', 'https://redux.js.org/tutorials/essentials/part-1-overview-concepts'],
      ['Redux Docs: Style guide', 'https://redux.js.org/style-guide/'],
      ['Redux Docs: When should I use Redux?', 'https://redux.js.org/faq/general'],
      ['Redux Docs: Writing tests', 'https://redux.js.org/usage/writing-tests'],
      ['Redux Toolkit Docs: Writing reducers with Immer', 'https://redux-toolkit.js.org/usage/immer-reducers'],
      ['Redux Toolkit Docs: createSlice', 'https://redux-toolkit.js.org/api/createSlice'],
      ['Redux Toolkit Docs: createAsyncThunk', 'https://redux-toolkit.js.org/api/createAsyncThunk'],
      ['Redux Toolkit Docs: RTK Query overview', 'https://redux-toolkit.js.org/rtk-query/overview'],
      ['React Redux Docs: Hooks', 'https://react-redux.js.org/api/hooks']
    ],
    portal: {
      good: [
        'A click dispatches an action, the reducer returns a new state, the store notifies, and selectors decide which components redraw.',
        'Reducers are pure and never edit the old state; with Redux Toolkit you write on an Immer draft inside slices only.'
      ],
      code: { lang: 'js', tags: ['redux', 'state management'], src: "dispatch(vetCalledNext());\n// store: state = reducer(state, action)\nconst count = useSelector(state => state.queue.order.length);" }
    }
  });
})();
