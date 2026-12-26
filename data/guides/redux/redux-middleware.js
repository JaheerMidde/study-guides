(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: four stations in a row, one is active; an arrow shows the direction.
  const ST = ['thunk', 'reporter', 'diary', 'reducer'];
  const fr = (on, back, what, state, line, k = 'd-dim', bad) => `${ST.map((n, i) => B(20 + i * 178, 16, 146, 44, i === on ? (bad ? 'f-red' : 'f-blue') : 'f-grey', [n, 'd-bold d-small'])).join('')}${[0, 1, 2].map(i => back ? A(`M${194 + i * 178} 38 H${170 + i * 178}`, '-good') : A(`M${168 + i * 178} 38 H${192 + i * 178}`)).join('')}${B(20, 82, 520, 42, 'f-none', [what, M])}${B(556, 82, 144, 42, 'f-green', ['maps: ' + state, 'd-bold d-small'])}${T(360, 154, line, k + ' d-small d-mid')}`;

  registerGuide('redux-middleware', {
    schema: 2,
    id: 'redux-middleware', track: 'redux', order: 6, level: 'Hard',
    title: 'Middleware internals: write one, and thunks versus sagas',
    concepts: ['redux', 'middleware', 'async', 'functions'],
    verified: '2026-12-26',
    goal: 'The map archive of Hartlow has a small Redux app. Lionel builds in a diary that writes down every action. It is six lines long and works at once. Two days later Theodora complains: whoever presses "Save and close" loses the change. The reason is one missing word in the diary. By the end of this guide you will be able to write a middleware without this trap, explain why it consists of **three** arrows, rebuild `applyMiddleware` yourself, and say for a search field whether you would take a thunk, a listener or a saga.',
    question: ['Write a logging middleware for Redux. How does the chain work inside, and when would you take a saga instead of a thunk?'],
    ask: [
      'Why three arrows and not one function with three parameters?',
      'What is the difference between `next(action)` and `store.dispatch(action)`?',
      'What happens if you forget `return`?',
      'A search field, four letters typed quickly: thunk, listener or saga?'
    ],
    plain: 'On its way to the store, each message passes several stations. How do you build such a station so that it sees everything, holds nothing up and hands on the answer?',
    expects: [
      'That you write the form `store => next => action` without hesitating.',
      'That you call `next` and **return** its result.',
      'That you know the difference between going on and beginning again.',
      'That you know why the **order** matters.',
      'That for data you first name RTK Query, and sagas only for a reason.'
    ],
    words: [
      ['Action', 'An object that says what has happened, for example { type: "map/saved" }.'],
      ['Reducer', 'The function that makes the new state out of the old one and an action.'],
      ['Middleware', 'A station between dispatch and the reducer. Sees each action on the way there and on the way back.'],
      ['next', 'The next station. At the end of the chain it is the reducer.'],
      ['dispatch', 'The entrance. Everything that is put in here goes through the whole chain.'],
      ['Thunk', 'A function that you dispatch instead of an action. It may wait and dispatch several times.'],
      ['Listener', 'A piece of code that starts when a certain action has come through. Comes with Redux Toolkit.'],
      ['Saga', 'A generator that says step by step what it wants. A middleware carries it out.'],
      ['Generator', 'A function (function*) that can pause at each yield and be continued.'],
      ['Debounce', 'Waiting until nobody has typed for a moment.'],
      ['takeLatest', 'If a newer one comes, the older one is given up.']
    ],
    prereqs: [['redux-flow', 'how an action becomes a new state'], ['redux-toolkit', 'configureStore, slices and createAsyncThunk'], ['closures', 'why an inner arrow can still see store and next']],
    analogy: {
      title: 'the post room of an old archive',
      paras: [
        'A letter comes in at the front and goes from desk to desk. The first one stamps it, the second one looks whether it is dangerous, the third one enters it in a book. At the very back somebody files it. Then the receipt goes back the same way, from the back to the front, and the person at the counter hands it to the messenger who is waiting.',
        'If a clerk does not pass a letter on, it never reaches the file, and nobody notices. If a clerk passes it on but keeps the **receipt** in a pocket, the letter is filed properly. Only the messenger stands there with empty hands and goes away too early. This second mistake is what this guide begins with.'
      ]
    },
    figures: [
      {
        id: 'onion', viewBox: '0 0 720 210', title: 'In from the front, back from the end',
        desc: 'Two layers around the reducer. An action goes into A, then B, then the reducer. The result goes back through B, then A. Before next the state is old, after it the state is new.',
        caption: 'The log of the test: A in 0, B in 0, B out 1, A out 1. What stands before next sees the old state, what stands after it the new one.',
        svg: `${B(120, 14, 480, 164, 'f-blue')}${T(136, 36, 'A', 'd-bold')}${B(190, 44, 340, 104, 'f-yellow')}${T(206, 66, 'B', 'd-bold')}${B(280, 70, 160, 52, 'f-green', ['reducer', 'd-bold d-small'], ['0 becomes 1', S])}${A('M20 84 H276')}${A('M440 108 H700', '-good')}${T(24, 74, 'action', S)}${T(696, 98, 'result', S + ' d-end')}${T(128, 106, 'state 0', S)}${T(208, 106, 'state 0', S)}${T(466, 90, 'state 1', S)}${T(542, 90, 'state 1', S)}${T(360, 200, 'before next: old state        after next: new state', 'd-dim d-small d-mid')}`
      },
      {
        id: 'arrows', viewBox: '0 0 720 200', title: 'Why three arrows',
        desc: 'First arrow with store: once when building. Second with next: once when linking. Third with action: for each action, thousands of times.',
        caption: 'Three moments, not three parameters. Each arrow gets what is known at its moment and remembers it for the ones inside.',
        svg: `${B(14, 24, 200, 62, 'f-blue', ['store =>', M], ['once: when building', S])}${A('M214 55 H252')}${B(256, 24, 200, 62, 'f-yellow', ['next =>', M], ['once: when linking', S])}${A('M456 55 H494')}${B(498, 24, 208, 62, 'f-green', ['action => { … }', M], ['for every single action', S])}${T(114, 112, 'getState, dispatch', S + ' d-mid')}${T(356, 112, 'who comes after me', S + ' d-mid')}${T(602, 112, 'what has happened', S + ' d-mid')}${B(14, 134, 692, 40, 'f-none', ['a place for something to remember: between the first arrow and the third', S])}`
      },
      {
        id: 'nextdispatch', viewBox: '0 0 720 212', title: 'next or dispatch',
        desc: 'Four stations. From station two next leads to station three. dispatch leads back to station one. Dispatching the same action again without a condition goes in a circle.',
        caption: 'next: pass this one on. dispatch: put in a new one at the front. The same action again at the front, without a condition, never ends: Maximum call stack size exceeded.',
        svg: `${['one', 'two', 'three', 'reducer'].map((n, i) => B(30 + i * 176, 80, 130, 46, i === 1 ? 'f-blue' : 'f-grey', [n, 'd-bold d-small'])).join('')}${A('M336 103 H378', '-good')}${T(357, 150, 'next(action)', M + ' d-mid')}${A('M512 103 H554')}${A('M160 103 H202')}${A('M271 80 V36 H95 V76', '-bad')}${T(183, 26, 'store.dispatch(action)', M + ' d-mid')}${T(360, 190, 'going on is not the same as beginning again', 'd-dim d-small d-mid')}`
      },
      {
        id: 'receipt', viewBox: '0 0 720 198', title: 'The missing return',
        desc: 'With return: dispatch gives a promise, the window waits until it is saved, then closes. Without: dispatch gives undefined, await is finished at once, the window closes, the change is lost.',
        caption: 'await undefined is not an error. That is why it took two days until somebody noticed.',
        svg: `${T(14, 26, 'with return', 'd-bold d-small')}${B(14, 36, 210, 42, 'f-green', ['await dispatch(save())', M])}${A('M224 57 H262', '-good')}${B(266, 36, 200, 42, 'f-green', ['waits for the server', R])}${A('M466 57 H504', '-good')}${B(508, 36, 198, 42, 'f-green', ['closes, saved', R])}${T(14, 116, 'without return', 'd-bold d-small')}${B(14, 126, 210, 42, 'f-red', ['await dispatch(save())', M])}${A('M224 147 H262', '-bad')}${B(266, 126, 200, 42, 'f-red', ['await undefined', M])}${A('M466 147 H504', '-bad')}${B(508, 126, 198, 42, 'f-red', ['closes, too early', R])}`
      },
      {
        id: 'three', viewBox: '0 0 720 216', title: 'Who looks after the old search?',
        desc: 'Thunk: started by the caller, keeps an AbortController itself. Listener: started by the action, cancelActiveListeners. Saga: started by the action, describes steps, takeLatest.',
        caption: 'All three passed the same two tests: four letters give one search, and an old, slow answer never wins.',
        svg: `${[['thunk', 'f-blue', 'the component calls it', 'you hold the switch', 'AbortController', '11 lines'], ['listener', 'f-green', 'an action wakes it', 'one call is enough', 'cancelActiveListeners', '17 lines'], ['saga', 'f-yellow', 'an action wakes it', 'it only says what it wants', 'takeLatest', 'plus a library']].map(([n, c, a, b, m, l], i) => `${B(14 + i * 236, 18, 220, 150, c, [n, 'd-bold'], [a, S], [b, S], [m, M], [l, S])}`).join('')}${T(360, 198, 'for loading data, none of the three: RTK Query', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 170', title: 'A thunk and two actions on their way through the chain',
      desc: 'Seven frames. Thunk, reporter, diary, reducer. A function is caught at the first station. Later an action goes through all the stations. Then one in which the reducer breaks.',
      svg: `<g class="step-frame" data-caption="Step 1: Theodora presses Save. A function goes in, not an action. The first station recognises it by typeof and calls it. next is not called at all.">${fr(0, false, 'dispatch(save(map))', '4', 'a function: is called here, goes no further')}</g>
        <g class="step-frame" data-caption="Step 2: the thunk sends the map to the server and waits. Meanwhile the chain is free. dispatch has already given back the promise, and the window is waiting for it.">${fr(0, false, 'await server.save(map)', '4', 'dispatch has handed back a promise', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: the server has answered. The thunk dispatches a real action. It begins at the very front again: dispatch always means the entire chain.">${fr(0, false, '{ type: &quot;map/saved&quot; }', '4', 'an object: next(action)')}</g>
        <g class="step-frame" data-caption="Step 4: the diary notes the old state before next. Everything to the right of it has not seen the action yet.">${fr(2, false, 'before = getState()', '4', 'before next: the old state')}</g>
        <g class="step-frame" data-caption="Step 5: the reducer makes the new state. That happens at once, without any waiting. When next comes back, everything is finished.">${fr(3, false, 'state 4 becomes 5', '5', 'next has come to the end', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: on the way back the diary sees the new state, writes its line and returns the result. Each station has to do this, or else the messenger stands there with empty hands.">${fr(2, true, 'return result', '5', 'after next: the new state, and hand back the result', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: another action, and the reducer throws an error. It goes back like a result. The reporter catches it, reports it and throws it on. The state stays at 5.">${fr(1, true, 'catch: report, throw on', '5', 'only for errors that come at once, not after an await', 'd-bad', true)}</g>`
    }],
    bigPicture: [
      'Redux itself does very little: action in, reducer, new state. Everything that concerns **all** actions, such as writing down, reporting errors or waiting for a server, does not fit anywhere. That is what middleware is for. The Redux documentation calls it an extension point between dispatching an action and the moment it reaches the reducer.',
      { figure: 'onion' },
      'The nice thing: it is only a chain of functions, each one of which holds the next one in its hand. The same form is found in Koa and in many servers. If you have rebuilt `applyMiddleware` once, you have understood it for good. In this guide that takes 17 lines.'
    ],
    stepsIntro: ['Hartlow and its people are invented. The code is real and has 23 tests: the chain I built and the real one from Redux 5.0.1 run through the same five tests, the listener runs in Redux Toolkit 2.17.0. The library redux-saga itself was not installed. Instead there is a very small copy of its idea.'],
    steps: [
      {
        title: 'write the diary',
        body: [
          { stepper: 'way' },
          '`store => next => action => { … }`. Learn this form by heart. In it are always the same three parts: something before, `const result = next(action)`, something after, and `return result`.',
          'Everything before `next` sees the old state, everything after it sees the new one. That works because `next` runs through immediately: when it comes back, the reducer has finished. So for "before and after", two calls of `getState()` are enough.',
          'Note that `store` is not the whole store. A middleware gets only `getState` and `dispatch`. It cannot subscribe and cannot replace the reducer.'
        ]
      },
      {
        title: 'understand the three arrows',
        body: [
          { figure: 'arrows' },
          'Why not simply `(store, next, action) =>`? Because the three things are known at three **different moments**. The first arrow runs once, when the store is built. The second one runs once, when the stations are linked. The third one runs for every action.',
          'This gives you a good place for a memory. In the little saga there is a counter between the first and the third arrow: `let newest = 0`. It belongs to this store alone. If it stood outside at the top of the file, two stores on a server would share it.'
        ]
      },
      {
        title: 'hand on, and hand back',
        body: [
          { figure: 'receipt' },
          'Two words can be forgotten. If `next` is missing, the action disappears without an error. You notice that quickly, since nothing works. If `return` is missing, almost everything works. The reducer gets the action, the screen is right. Only `dispatch(…)` gives back `undefined`.',
          'That was Lionel’s diary. In the window it said `await dispatch(save(map)); close();`. Waiting for `undefined` takes no time, so the window closed before the server had answered, and the request was cancelled with it. The test needs four lines: a thunk that returns "saved", and a check whether it also arrives outside.',
          { callout: { kind: 'warn', paras: ['The reporter has a similar trap. Its `try` and `catch` only catch errors that come **immediately**, such as in a reducer. If a thunk breaks after an `await`, that is a rejected promise. The test shows it: the reporter hears nothing. Such errors have to be handled in the thunk, or with a middleware for the actions ending in `/rejected`.'] } }
        ]
      },
      {
        title: 'keep next and dispatch apart',
        body: [
          { figure: 'nextdispatch' },
          '`next(action)` means: I am finished, go on. `dispatch(action)` means: put this one in at the front, please, so that **all** the stations see it, including me. You need the second one when something new arises, for example when a timer has run out.',
          'So a middleware that dispatches the action it has just received, without a condition, goes in a circle. In the test this ends with `Maximum call stack size exceeded`. Always ask first: is this a different action? Do I stop at some point?'
        ]
      },
      {
        title: 'rebuild the chain',
        body: [
          '`applyMiddleware` has one trick. `api.dispatch` has to call the finished chain, but at the time at which the stations are created it does not exist yet. The solution: a variable `dispatch` that is filled last, and a small function around it which only looks into it **when called**.',
          'If somebody dispatches while building, the real Redux throws an error too: "Dispatching while constructing your middleware is not allowed." Otherwise the action would go past the other stations.',
          '`reduceRight` links from the back to the front. The last station gets the original `dispatch` as `next`, that is the reducer. The one before it gets the last station, and so on. If you take `reduce` instead, everything still works, only in the reverse order. The test with "A in, B in, B out, A out" notices it.',
          { callout: { kind: 'version', paras: ['Checked with Redux 5.0.1 and Redux Toolkit 2.17.0 in December 2026. `configureStore` puts in four middlewares during development (thunk and three checks) and only thunk in production. With `getDefaultMiddleware().concat(…)` you add to them. If you return a list of your own, they are gone.'] } }
        ]
      },
      {
        title: 'choose the order',
        body: [
          'Who stands in front of thunk also sees **functions**. In the test the diary before the thunk writes `undefined` as the type. Behind it, it sees only real actions. So the diary goes to the back, as the last one.',
          'The reporter catches everything that breaks to the **right** of it. If it is to see errors from other stations, it belongs far to the front.',
          'The listener from Redux Toolkit goes to the very front, with `prepend`. The reason: one can add listeners with an action, and such an action contains functions. The check for serialisable values does not like this. I tried it out: with `concat` there is a warning, "A non-serializable value was detected", with `prepend` there is none.'
        ]
      },
      {
        title: 'thunk, listener or saga?',
        body: [
          { figure: 'three' },
          'The test for all three: somebody types "h", "ha", "har", "harbour" quickly. There should be **one** search. And if a slow answer for "h" is still on its way, it must not overwrite the answer for "harbour".',
          'The **thunk** can do it, but it has to look after the old search itself, with an `AbortController` in a variable outside. It also cannot react to an action that somebody else has dispatched. For "press the button, save, done" it is the best choice.',
          'The **listener** starts when an action has come through. `cancelActiveListeners()` and `delay` are the entire debounce. The Redux documentation recommends it as the standard for reacting to actions, and says it covers 90 per cent of what one used to take sagas for.',
          'The **saga** does not do anything itself. `yield call(find, "harbour")` only hands over a wish. That is why it can be tested without a server and without a clock, and why many sagas can run at the same time, wait for each other and be given up. In return, everybody in the team has to learn generators and its own vocabulary. Take it if you have real background processes with several branches, or if it is already there.',
          { table: { title: 'What do I take for what?', head: ['Task', 'First choice', 'Why'], rows: [
            ['Loading and keeping data', 'RTK Query', 'loading, errors, cache and repeating are finished'],
            ['Pressing a button, saving something', 'Thunk', 'one course of events, the caller may wait'],
            ['When X has happened, do Y', 'Listener', 'reacts to actions, can be given up'],
            ['Writing down or reporting everything', 'Own middleware', 'has to see each action'],
            ['Long processes with branches', 'Listener, otherwise saga', 'only if the listener is not enough']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview write the diary first, complete with `return`, and say the sentence with "Save and close" about it. Then offer to write `applyMiddleware`. Few people do that, and it is only one page.',
      'If you are asked about sagas, do not begin with generators. Begin with the question: who gives up the old search? From there the three solutions explain themselves.'
    ],
    staffIntro: 'A staff-level answer adds four things: what does not belong in middleware, how fast it has to be, how one gets rid of sagas, and how one tests all this.',
    staffPoints: [
      { title: 'Middleware is for everything, not for one thing', body: [
        'A middleware sees each action of every team. So it is the right place for what concerns all: reporting errors, a diary, measuring. It is the wrong place for "when a map is saved, also update the list". If somebody looks for this rule in two years, they will look in the folder for maps, not in `store.js`. Put it into a listener next to the slice. A simple test: can one explain the middleware without naming a single feature?',
        { callout: { kind: 'staff', paras: ['Watch out for middleware that changes actions on the way, for example by adding a time or a user. Then what arrives in the reducer is not what was dispatched, and everybody searches for it for an afternoon. If need be, do so with `prepare` in the slice, where one can see it.'] } }
      ] },
      { title: 'It runs for each action, so it has to be quick', body: [
        'If each of five stations takes a millisecond and dragging sends 60 actions a second, 300 of 1,000 milliseconds are gone. So: look at `action.type` first and pass on everything else immediately. Do not copy the whole state, just hold on to the reference, since Redux never changes it. Send the diary in packets, when the browser has time. And in production leave out what is only for developing. The two checks in Redux Toolkit for mutated and non-serialisable values do exactly this: they are only there during development.'
      ] },
      { title: 'Moving away from sagas', body: [
        'Many applications have 80 sagas from the year 2018, and nobody dares to touch them. Do not replace all of them at once. Sagas, thunks and listeners can live side by side in the same store. First everything that only loads data goes to RTK Query. Mostly that is by far the largest part, and whole files disappear. Then "when X, then Y" goes to listeners. What is left at the end is often three or four real processes. It is all right to leave these as sagas. Agree that no new ones are added, and check it in the build.'
      ] },
      { title: 'How to test it', body: [
        'Test a middleware of your own with a real, tiny store and not with a false `next`. With a false one you would find that `next` was called. With a real one you find that the state is right and that `dispatch` gives something back, and it was exactly the second that was missing at Hartlow. For searching and waiting: give the server as a parameter, use short times, and always write the test with the slow old answer. The Redux documentation says something similar about sagas: tests that go through the individual steps often have to be rewritten each time somebody touches the saga.'
      ] }
    ],
    walks: [
      { label: 'three.js: diary, reporter, thunk', lang: 'js',
        code: `// 1. The diary: what came in, and what was different afterwards?
export const diary = write => store => next => action => {
  const before = store.getState();
  const result = next(action);              // on to the next one, up to the reducer
  write(action.type, before, store.getState());
  return result;                            // or else nobody can wait for a thunk
};

// 2. Report errors, and pass them on.
export const reporter = report => () => next => action => {
  try {
    return next(action);
  } catch (error) {
    report(error, action.type);
    throw error;
  }
};

// 3. The entire thunk middleware.
export const thunk = ({ dispatch, getState }) => next => action =>
  typeof action === 'function' ? action(dispatch, getState) : next(action);`,
        notes: [
          'The diary has a fourth arrow in front: it hands in `write`. This is how one makes it testable.',
          'The thunk is really that short. The published one has an additional third parameter for `withExtraArgument`.'
        ] },
      { label: 'apply.js: the chain', lang: 'js',
        code: `// What Redux does with your middleware. The real one is hardly longer.
export function applyMiddleware(...middleware) {
  return createStore => (...args) => {
    const store = createStore(...args);
    let dispatch = () => {
      throw new Error('Not yet: the chain is still being built');
    };
    const api = {
      getState: store.getState,
      dispatch: (...a) => dispatch(...a),     // always the WHOLE chain
    };
    const chain = middleware.map(m => m(api));                // 1st arrow
    dispatch = chain.reduceRight(                             // 2nd arrow
      (next, m) => m(next), store.dispatch);                  // 3rd: each action
    return { ...store, dispatch };
  };
}`,
        notes: [
          '`dispatch: (...a) => dispatch(...a)` looks superfluous. It is not: it only looks at the moment of the call which dispatch is in the variable.',
          'All the five tests for it also run with the real `applyMiddleware`.'
        ] },
      { label: 'thunk-search.js and listener.js: search in two ways', lang: 'js',
        code: `// The same as a thunk. Whoever calls it has to look after the old one.
let current;
export const search = (words, find, wait = 300) => async dispatch => {
  current?.abort();
  const mine = (current = new AbortController());
  dispatch({ type: 'search/typed', payload: words });
  await new Promise(r => setTimeout(r, wait));
  if (mine.signal.aborted) return;
  const maps = await find(words, mine.signal);
  if (!mine.signal.aborted) dispatch({ type: 'search/found', payload: maps });
};

import { createListenerMiddleware } from '@reduxjs/toolkit';

// Search only when nobody has typed for 300 ms, and forget old searches.
export function searching(find, wait = 300) {
  const listener = createListenerMiddleware();
  listener.startListening({
    type: 'search/typed',
    effect: async (action, api) => {
      api.cancelActiveListeners();            // the one before is over
      await api.delay(wait);                  // stops here if a newer one comes
      const maps = await find(action.payload, api.signal);
      api.throwIfCancelled();
      api.dispatch({ type: 'search/found', payload: maps });
    },
  });
  return listener.middleware;
}`,
        notes: [
          'In the thunk, `current` belongs to the whole file. With two search fields they would cancel each other.',
          'Without `throwIfCancelled` the slow old answer would win, if `find` does not observe the signal. The test found that.'
        ] },
      { label: 'saga.js: the idea of a saga, very small', lang: 'js',
        code: `// The idea of redux-saga, very small. A generator does not DO anything:
// it only says what it wants. The middleware does it and hands back the answer.
export const delay = ms => ({ want: 'delay', ms });
export const call = (fn, ...args) => ({ want: 'call', fn, args });
export const put = action => ({ want: 'put', action });

export const takeLatest = (type, worker) => ({ dispatch }) => {
  let newest = 0;
  async function run(steps, mine) {
    let answer;
    while (mine === newest) {                 // a newer one has begun? stop
      const { value: wish, done } = steps.next(answer);
      if (done) return;
      if (wish.want === 'delay') answer = await new Promise(r => setTimeout(r, wish.ms));
      if (wish.want === 'call') answer = await wish.fn(...wish.args);
      if (wish.want === 'put') answer = dispatch(wish.action);
    }
  }
  return next => action => {
    const result = next(action);
    if (action.type === type) run(worker(action), ++newest);
    return result;
  };
};

export const searchSaga = (find, wait = 300) => function* (action) {
  yield delay(wait);
  const maps = yield call(find, action.payload);
  yield put({ type: 'search/found', payload: maps });
};`,
        notes: [
          'This is not redux-saga but only the principle: `steps.next(answer)` fetches the next wish and hands in the answer to the last one.',
          'The real library can do much more: several at the same time, cleaning up when giving up, passing on errors.'
        ] }
    ],
    demos: [
      {
        title: 'Build a chain',
        intro: 'Choose the order and one mistake, then send something through. The stations are real functions, the chain is the one from this guide.',
        markup: `<div class="demo-controls"><label>Order <select class="ch-o"><option value="td">thunk, diary</option><option value="dt">diary, thunk</option></select></label><label>Diary <select class="ch-m"><option value="ok">complete</option><option value="ret">without return</option><option value="next">without next</option></select></label><button type="button" class="ch-a">Add a map</button><button type="button" class="ch-s">Save and close</button></div>
          <div class="demo-stage"><p class="ch-out"></p></div><p class="demo-readout ch-read" aria-live="polite"></p>`,
        css: '.ch-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s); let store, log;
          const reducer = (s, a) => a.type === 'map/added' || a.type === 'map/saved' ? s + 1 : s;
          function build() { log = []; let state = 4, dispatch; const api = { getState: () => state, dispatch: a => dispatch(a) }, mode = $('.ch-m').value; const thunk = s => next => a => typeof a === 'function' ? a(s.dispatch, s.getState) : next(a); const diary = s => next => a => { const before = s.getState(); if (mode === 'next') { log.push(`diary   ${a.type}`); return a; } const r = next(a); log.push(`diary   ${a.type}   ${before} -> ${s.getState()}`); if (mode !== 'ret') return r; }; dispatch = ($('.ch-o').value === 'td' ? [thunk, diary] : [diary, thunk]).map(m => m(api)).reduceRight((n, m) => m(n), a => { state = reducer(state, a); return a; }); store = api; }
          function show(t) { G.put($('.ch-out'), `maps in the store: ${store.getState()}\n${log.join('\n')}`); G.put($('.ch-read'), t); }
          $('.ch-a').addEventListener('click', () => { build(); store.dispatch({ type: 'map/added' }); show(store.getState() === 5 ? 'The reducer has got it.' : 'No error, no change: the action never reached the reducer.'); });
          $('.ch-s').addEventListener('click', async () => { build(); const mine = store; let closed = false, saved = false; const save = () => async d => { await new Promise(r => setTimeout(r, 60)); if (closed) return; d({ type: 'map/saved' }); saved = true; }; show('Saving …'); await store.dispatch(save()); closed = true; log.push('window  closes'); if (mine !== store) return; const f = log.some(l => l.includes('undefined')) ? ' The diary has written "undefined": it saw a function.' : ''; show((saved ? store.getState() === 5 ? 'Saved, then closed.' : 'The server has it, but the store does not.' : 'Closed before it was saved. The change is lost.') + f); });
          for (const s of ['.ch-o', '.ch-m']) $(s).addEventListener('input', () => { build(); show('A new store with 4 maps.'); }); build(); show('A new store with 4 maps.');
        },
        read: 'Lionel’s mistake: "diary, thunk" and "without return", then "Save and close". With "thunk, diary" the same mistake does no harm. That is why it is so hard to find.'
      },
      {
        title: 'Four letters, how many searches?',
        intro: 'The time is calculated and not waited for. How quickly does somebody type, how long does the pause have to be, and how slow is the first answer?',
        markup: `<div class="demo-controls"><label>Between two letters, ms <input type="range" class="se-g" min="50" max="600" step="50" value="150"></label><label>Wait before searching, ms <input type="range" class="se-w" min="0" max="500" step="50" value="0"></label><label>Answer for "h", ms <input type="range" class="se-s" min="100" max="2000" step="100" value="1500"></label><label><input type="checkbox" class="se-c"> give up older ones</label></div>
          <div class="demo-stage"><p class="se-out"></p></div><p class="demo-readout se-read" aria-live="polite"></p>`,
        css: '.se-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s), words = ['h', 'ha', 'har', 'harbour'];
          function show() { const g = +$('.se-g').value, w = +$('.se-w').value, s = +$('.se-s').value, c = $('.se-c').checked, rows = [], ans = []; words.forEach((x, i) => { const start = i * g + w, newer = i < 3 && (i + 1) * g; if (w && newer !== false && newer <= start) { rows.push(`${x.padEnd(8)} typed at ${String(i * g).padStart(4)}   no search`); return; } const end = start + (i ? 200 : s), dead = c && newer !== false && newer < end; rows.push(`${x.padEnd(8)} typed at ${String(i * g).padStart(4)}   search at ${String(start).padStart(4)}   answer at ${String(end).padStart(4)}${dead ? '   given up' : ''}`); if (!dead) ans.push([end, x]); }); ans.sort((a, b) => a[0] - b[0]); const last = ans[ans.length - 1][1], n = rows.filter(r => r.includes('search at')).length; G.put($('.se-out'), rows.join('\n')); G.put($('.se-read'), `${n} ${n === 1 ? 'search' : 'searches'}. At the end the maps for "${last}" are shown. ${last === 'harbour' ? n === 1 ? 'That is how it should be.' : 'Correct, but with needless searches.' : 'Wrong: in the field it says "harbour".'}`); }
          for (const x of ['.se-g', '.se-w', '.se-s', '.se-c']) $(x).addEventListener('input', show); show();
        },
        read: 'First only the pause: 300 ms. Then type slowly, 400 ms: it is wrong again. Only giving up older ones makes it safe. You need both.'
      }
    ],
    mistakes: [
      { wrong: 'Leaving out `return`.', right: '`return next(action)`, always. Otherwise nobody can wait.' },
      { wrong: 'Dispatching the same action again without a condition.', right: '`next` goes on, `dispatch` begins again. Only for something new.' },
      { wrong: 'A diary in front of thunk.', right: 'As the last one. Otherwise it sees functions.' },
      { wrong: 'Thinking that try and catch sees everything.', right: 'Only what breaks immediately. After an await it is a promise.' },
      { wrong: 'A list of your own instead of the default one.', right: '`getDefaultMiddleware().concat(…)`, or else thunk is gone.' },
      { wrong: 'Only waiting for the pause when searching.', right: 'Waiting **and** giving up the older one.' },
      { wrong: 'Taking a saga for loading data.', right: 'RTK Query. The Redux documentation says so clearly.' }
    ],
    say: [
      'A middleware has the form store, arrow, next, arrow, action. The first one runs when the store is built, the second when the chain is linked, the third for each action. In it I do something before, call `next(action)`, do something after, and return the result.',
      'The `return` is easy to forget, and then almost everything works. Only `await dispatch(save())` no longer waits. `next` hands the action on to the right, `store.dispatch` puts it in at the front again.',
      '`applyMiddleware` first gives each station `getState` and `dispatch` and then links them from the back to the front. The trick is that `dispatch` is a variable that is filled at the very end.',
      'I take RTK Query for data, a thunk for a single course of events such as saving, a listener if I want to react to an action. I choose sagas only for long processes with branches, or if they are already there. For a search the question is always the same: who gives up the old one?'
    ],
    follow: [
      ['How would you write a middleware that holds back actions until the user has signed in?', 'With a memory between the first and the third arrow: `const waiting = []`. If an action needs the sign-in and there is none yet, I put it in and return without `next`. When "signed in" comes through, I first call `next` for it, and then `dispatch` for each of the waiting ones, so that they go through the entire chain. Three questions I would ask: what does the caller get back, best of all a promise? How many may wait at most? And what happens on signing out, are they thrown away? If I hear that, I would rather consider doing it in the place that sends requests.'],
      ['Can a middleware be asynchronous, that is `async action =>`?', 'You can write it, but then `dispatch` always returns a promise, for simple actions as well, and `next` runs later if there is an `await` before it. Then the state is no longer new after `dispatch({ type: "x" })`. Many things rely on that. Better: call `next` immediately, return its result, and start the waiting work beside it, with its own error handling. That is what the listener middleware does too: first the action goes through, then the effect runs.'],
      ['What is the difference between a middleware and an enhancer?', 'A middleware sits around `dispatch`. An enhancer wraps the whole creation of the store and can change everything: `getState`, `subscribe`, the reducer. `applyMiddleware` is an enhancer itself. In everyday life one hardly ever writes one. The Redux DevTools are a well-known example, since they have to go back in time, and with `dispatch` alone that is not possible. In `configureStore` there is a field of its own for them.'],
      ['How do you stop a listener or a saga when the page is left?', 'The listener returns a function for unsubscribing when it is started. It then does not begin again, but a running one goes on, unless one calls it with `cancelActive: true`. In React I start it in an effect and clean up there. More often, though, another way is better: the listener runs all the time and itself waits for the end, for example with `condition` until "page left" comes. In a saga one uses `race` between the work and such an action. In all cases: what is waiting has to know the signal. A `fetch` without a signal goes on to its end.'],
      ['Why do sagas use generators and not async and await?', 'For two reasons. A generator hands over a **description** at each `yield` and not a promise that is already running. So the middleware decides whether, when and how it is carried out, and a test can compare it without a server. And one can stop a generator from outside, at any `yield`, with `return()`. An async function goes on until its end once it has been started, you can only ask it politely with a signal. The price is that errors in types are hard to find, since `yield` does not know what comes back.']
    ],
    quiz: [
      ['What does the form of a middleware look like?', '`store => next => action => { … return next(action); }`'],
      ['What does next do, what store.dispatch?', 'next: on to the next station. dispatch: from the front through the entire chain.'],
      ['`return` is missing. What is the symptom?', '`dispatch` gives `undefined`. `await dispatch(thunk)` does not wait. The state is right nevertheless.'],
      ['Which state does getState() show directly after next(action)?', 'The new one. next runs through to the reducer immediately.'],
      ['Why does the diary go behind the thunk?', 'In front of it, it sees functions instead of actions.'],
      ['Which errors does the reporter not see?', 'Those after an `await` in a thunk. They are rejected promises.'],
      ['A search field: what two things does it need?', 'Waiting until nobody types any more, and giving up the older search.']
    ],
    takeaways: [
      'Three arrows, three moments.',
      'Always return what next gives you.',
      'next goes on, dispatch begins again.',
      'Before next the old state, after it the new one.',
      'Diary at the back, listener at the front.',
      'try and catch sees only what breaks at once.',
      'For data RTK Query, for one course of events a thunk, for reacting a listener.',
      'With every search: who gives up the old one?'
    ],
    related: ['redux-flow', 'redux-toolkit', 'plugin-pipeline', 'rtk-query-vs-tanstack-query', 'fix-fetch-race'],
    staff: [
      'Middleware only for what concerns all actions.',
      'Look at the type first, and pass on everything else at once.',
      'Sagas: data to RTK Query first, then listeners, leave the rest.',
      'Test with a real small store, and always check what dispatch gives back.'
    ],
    sources: [
      ['Redux: Middleware', 'https://redux.js.org/understanding/history-and-design/middleware'],
      ['Redux: Side effects approaches', 'https://redux.js.org/usage/side-effects-approaches'],
      ['Redux Toolkit: createListenerMiddleware', 'https://redux.js.org/toolkit/api/createListenerMiddleware'],
      ['Redux: applyMiddleware', 'https://redux.js.org/api/applymiddleware'],
      ['Redux Toolkit: getDefaultMiddleware', 'https://redux.js.org/toolkit/api/getDefaultMiddleware'],
      ['redux-thunk: source and explanation', 'https://github.com/reduxjs/redux-thunk'],
      ['redux-saga: API', 'https://redux-saga.js.org/docs/api']
    ],
    portal: {
      good: [
        '`store => next => action => { …; const r = next(action); …; return r; }`. Three arrows because of three moments: building, linking, each action. Before `next` the old state, after it the new one. **`return` is a must**: otherwise `await dispatch(save())` waits for nothing. `next` goes on to the right, `store.dispatch` goes through the whole chain again.',
        'Order: listener first (`prepend`), diary last (behind thunk, or else it sees functions). A reporter with try/catch only sees errors that come at once. **Data: RTK Query. One course of events: thunk. Reacting to actions: listener. Long processes with branches: saga**, if at all. For each search: wait for a pause and give up the older one.'
      ],
      code: { lang: 'js', tags: ['redux', 'middleware', 'thunk', 'listener', 'saga'], src: "const logger = store => next => action => {\n  const before = store.getState();\n  const result = next(action);            // runs through to the reducer at once\n  console.log(action.type, before, store.getState());\n  return result;                          // or await dispatch(thunk) waits for nothing\n};\n\nconst thunk = ({ dispatch, getState }) => next => action =>\n  typeof action === 'function' ? action(dispatch, getState) : next(action);\n\nfunction applyMiddleware(...middleware) {\n  return createStore => (...args) => {\n    const store = createStore(...args);\n    let dispatch = () => { throw new Error('still building'); };\n    const api = { getState: store.getState, dispatch: (...a) => dispatch(...a) };\n    dispatch = middleware.map(m => m(api)).reduceRight((next, m) => m(next), store.dispatch);\n    return { ...store, dispatch };\n  };\n}\n\nlistener.startListening({\n  actionCreator: typed,\n  effect: async (action, api) => {\n    api.cancelActiveListeners();          // give up the older search\n    await api.delay(300);                 // wait for a pause\n    const maps = await find(action.payload, api.signal);\n    api.throwIfCancelled();\n    api.dispatch(found(maps));\n  },\n});" }
    }
  });
})();
