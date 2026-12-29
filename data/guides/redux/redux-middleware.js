(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('redux-middleware', {
    schema: 3,
    id: 'redux-middleware',
    track: 'redux',
    order: 6,
    level: 'Hard',
    title: 'Middleware internals: write one, and thunks versus sagas',
    concepts: ['redux', 'middleware', 'async', 'functions'],
    verified: '2026-12-29',
    goal: 'After this guide you can write a middleware yourself, explain the three arrows, and choose between thunk, listener and saga.',
    ask: ['Should something happen before or after the change?', 'Is it about loading data?', 'Does it react to an action, or is it one course of events?', 'What happens if the same thing is started twice?'],
    plain: 'In Redux an action goes straight to the reducer, and this calculates the new state. But where do you put what does **not** belong into a reducer: write a log, call a server, save, wait half a second? For this there is a place in between: the middleware. When you look at its code for the first time, you see `store => next => action =>`. Three arrows in a row. What is that supposed to mean?',
    start: {
      know: 'You know Redux: an action goes to the reducer, and a new state arises. And you know that an inner function remembers the variables of the outer one.',
      need: 'Think of a row of stations. Each one gets the action, may do something, and hands it on to the **next**. When the last one is finished, the way goes back through all of them. So each station has a "before" and an "after". The three arrows are only three moments in which something is handed over.'
    },
    words: [
      ['Middleware', 'A station between `dispatch` and the reducer.'], ['dispatch', 'Sends an action on its way, from the very front.'], ['next', 'Hands the action on to the next station.'], ['Chain', 'All stations in their order.'], ['Thunk', 'A function that one dispatches instead of an action.'], ['Listener', 'Reacts to certain actions.'], ['Saga', 'A long process, written as a generator.'], ['takeLatest', 'Only the newest one counts, the older one is given up.']
    ],
    big: [
      { figure: 'chain' },
      { ordered: ['The first middleware.', 'Why three arrows?', '`return` is not a trifle.', '`next` or `dispatch`?', 'Build the chain yourself.', 'Thunk, listener, saga.'] }
    ],
    lesson: [
      {
        title: 'The first middleware',
        body: [
          { word: ['Middleware', 'We would like to write down each action, with the state before and after.'] },
          { lines: { title: 'A log', lang: 'js', rows: [
            ['const log = store => next => action => {', 'We will look at the arrows in a moment.'],
            ['  const before = store.getState();', 'Before the change.'],
            ['  const result = next(action);', 'Hand it on. When this line is finished, the reducer has run.'],
            ['  console.log(action.type, before, store.getState());', 'After it: the new state.'],
            ['  return result;', 'Hand back what came back.'],
            ['};', 'The end of `const log = store => next => action =>`.']
          ] } },
          { play: { id: 'log', title: 'Try it: before and after', js: "let state = { n: 1 };\nconst store = { getState: () => state };\nconst reducer = action => { if (action.type === 'add') state = { n: state.n + action.by }; return action; };\nconst log = store => next => action => {\n  const before = store.getState().n;\n  const result = next(action);\n  console.log(action.type + ':', before, '->', store.getState().n);\n  return result;\n};\nconst send = log(store)(reducer);\nsend({ type: 'add', by: 4 });\nsend({ type: 'unknown' });", task: 'Leave out the line with `next`. What happens to the action?' } },
          { think: { q: 'Why does this not belong in the reducer?', a: 'A reducer only calculates: the same input, the same result. As soon as it writes, loads or takes the time, you can no longer test or repeat it.' } }
        ]
      },
      {
        title: 'Why three arrows?',
        body: [
          'There are three moments at which something is handed over. Each arrow runs at another time:',
          { stepper: 'arrows' },
          { table: { title: 'Three moments', head: ['Arrow', 'When', 'How often'], rows: [
            ['`store =>`', 'the store is built', 'once'],
            ['`next =>`', 'the chain is put together', 'once'],
            ['`action =>`', 'an action comes', 'each time']
          ] } },
          { play: { id: 'when', title: 'Try it: when does what run?', js: "const count = store => {\n  console.log('1: built');\n  let n = 0;                                   // remembered between the actions\n  return next => {\n    console.log('2: linked');\n    return action => { n++; console.log('3: action', n, action.type); return next(action); };\n  };\n};\nconst send = count({})(a => a);\nsend({ type: 'a' }); send({ type: 'b' });", task: 'Where would you put a timer that all actions share? And why not into the innermost function?' } },
          'With one function with three parameters, you would have to hand over `store` and `next` again with each action. So the inner function simply **remembers** them.',
          { think: { q: 'What is this called: a function that remembers variables from outside?', a: 'A closure. A middleware is a closure in a closure. Nothing more is behind it.' } }
        ]
      },
      {
        title: 'return is not a trifle',
        body: [
          'If you forget `return result`, nearly everything goes on working. The state changes, the page is right. Only this no longer works:',
          { play: { id: 'ret', title: 'Try it: waiting for nothing', wait: 300, js: "const save = () => new Promise(r => setTimeout(() => { console.log('   saved'); r('ok'); }, 50));\nconst thunk = () => next => a => typeof a === 'function' ? a() : next(a);\nconst good = () => next => a => { const r = next(a); return r; };\nconst forgets = () => next => a => { next(a); };\n(async () => {\n  for (const [name, m] of [['with return', good], ['without', forgets]]) {\n    const send = m()(thunk()(a => a));\n    const answer = await send(save);\n    console.log(name + ': go on, answer =', answer);\n    await new Promise(r => setTimeout(r, 80));\n  }\n})();", task: 'What would happen in the second case if after the `await` one leaves the page?' } },
          'The mistake is so nasty because it shows in quite another place: in a button that says "Saved!" too early.',
          { think: { q: 'May you write `async action => { … }`?', a: 'Then **each** dispatch returns a promise, even for the simplest action. Much relies on this not being so. Call `next` at once and return its result. Start whatever has to wait beside it.' } }
        ]
      },
      {
        title: 'next or dispatch?',
        body: [
          { word: ['next', 'Goes on **to the right**, to the next station.'] },
          { word: ['dispatch', '`store.dispatch` begins **from the very front** again, through all stations.'] },
          { play: { id: 'loop', title: 'Try it: a circle', js: "let rounds = 0;\nfunction build(middleware) {\n  const store = {};\n  const chain = middleware(store)(a => a);\n  store.dispatch = a => { if (++rounds > 5) throw new Error('goes round for ever'); return chain(a); };\n  return store.dispatch;\n}\nconst wrong = store => next => a => store.dispatch(a);                 // the same action again from the front\ntry { build(wrong)({ type: 'x' }); } catch (e) { console.log(e.message); }\nrounds = 0;\nconst right = store => next => a => { const r = next(a); if (a.type === 'saved') store.dispatch({ type: 'message', text: 'Saved.' }); return r; };\nbuild(right)({ type: 'saved' });\nconsole.log('right: went through', rounds, 'times');", task: 'Which condition prevents the circle in the second one?' } },
          'Rule: for the **same** action take `next`. For a **new** one take `dispatch`, and with a condition.',
          { think: { q: 'What happens if a station calls neither?', a: 'The action is swallowed. This can be intended, for example: "not signed in, so do not send it".' } }
        ]
      },
      {
        title: 'Build the chain',
        body: [
          { word: ['Chain', 'How do the stations come together? One begins at the **back**: the last one gets the reducer as its `next`, the one before it gets the last one, and so on.'] },
          { play: { id: 'apply', title: 'Try it: applyMiddleware in eight lines', js: "function createStore(reducer, state, list) {\n  const store = { getState: () => state };\n  const last = action => { state = reducer(state, action); return action; };\n  store.dispatch = () => { throw new Error('not built yet'); };\n  const api = { getState: store.getState, dispatch: a => store.dispatch(a) };       // looks up the finished one later\n  store.dispatch = list.map(m => m(api)).reduceRight((next, m) => m(next), last);\n  return store;\n}\nconst say = name => () => next => a => { console.log(name, 'before'); const r = next(a); console.log(name, 'after'); return r; };\nconst s = createStore((n, a) => a.type === 'add' ? n + 1 : n, 0, [say('A'), say('B')]);\ns.dispatch({ type: 'add' });\nconsole.log('state:', s.getState());", task: 'Why is `dispatch: a => store.dispatch(a)` written there, and not `dispatch: store.dispatch`?' } },
          'So the order matters: A is on the outside, B on the inside. The log belongs at the very **end**, since otherwise it also sees functions and not only finished actions.',
          { demo: 0 },
          { think: { q: 'In Redux Toolkit you write `getDefaultMiddleware().concat(log)`. What happens with only `[log]`?', a: 'Then thunk is missing, and the helpful checks as well. All `createAsyncThunk` calls break. So always add to the default list.' } }
        ]
      },
      {
        title: 'Three useful ones that are asked in interviews',
        body: [
          '"Write a middleware that …" is a popular task. With the pattern from step 1 each of them is only a few lines. Three that you should have written once:',
          { play: { id: 'three', title: 'Try it: crash report, delay, once', task: 'Write a fourth: it counts how often each action type came.', js: "const report = store => next => action => {                    // 1. mistakes in the reducer\n  try { return next(action); }\n  catch (error) { console.log('REPORT', action.type, error.message); throw error; }\n};\nconst delay = store => next => action => {                     // 2. { meta: { delay: 50 } }: send it later\n  const ms = action.meta?.delay;\n  if (!ms) return next(action);\n  const timer = setTimeout(() => next(action), ms);\n  return () => clearTimeout(timer);                            // anyone who sent it can take it back\n};\nconst once = store => { const seen = new Set();                // 3. the same id only once\n  return next => action => {\n    const id = action.meta?.id;\n    if (id && seen.has(id)) return;                            // stop it here: no next\n    if (id) seen.add(id);\n    return next(action);\n  };\n};\nconst reducer = (n, a) => { if (a.type === 'bad') throw new Error('broken'); return a.type === 'add' ? n + 1 : n; };\nlet state = 0;\nconst store = { getState: () => state, dispatch: null };\nconst chain = [report, delay, once].map(m => m(store));\nstore.dispatch = chain.reduceRight((next, m) => m(next), a => { state = reducer(state, a); return a; });\n\nstore.dispatch({ type: 'add', meta: { id: 'x1' } });\nstore.dispatch({ type: 'add', meta: { id: 'x1' } });\nconsole.log('twice with the same id:', state);\nconst cancel = store.dispatch({ type: 'add', meta: { delay: 20 } }); cancel();\ntry { store.dispatch({ type: 'bad' }); } catch {}\nsetTimeout(() => console.log('the delayed one was cancelled:', state), 60);" } },
          'Look at where each one keeps its memory. `once` needs a `Set` that lives as long as the store. So it is created in the **outermost** function.',
          'And at what each one returns. `delay` returns a function for cancelling. This is allowed: `dispatch` returns whatever the outermost station returns. That is exactly how a thunk gives back its promise.',
          '`meta` is the usual place for such additions. The reducer does not look at it. It is for the stations on the way.',
          { think: { q: 'Why does `report` throw the error again after reporting it?', a: 'Otherwise everybody would think that all is well. The state did not change, and the button did nothing. Report it, but do not hide it.' } }
        ]
      },
      {
        title: 'Thunk, listener, saga',
        body: [
          { word: ['Thunk', 'A small middleware: if what arrives is a function, call it with `dispatch` and `getState`. So you can wait in it.'] },
          { word: ['Listener', '`createListenerMiddleware`: "**if** this action comes, then do that". Good for reacting.'] },
          { word: ['Saga', 'A generator describes a long process in steps. Powerful, but a library and a way of thinking of its own.'] },
          { table: { title: 'Which one when?', head: ['Task', 'Take'], rows: [
            ['load data', '**RTK Query** (none of the three!)'],
            ['a single course of events, such as saving', 'thunk'],
            ['react to an action, such as saving after each change', 'listener'],
            ['a long process with branches', 'listener, or saga if it is already there']
          ] } },
          { word: ['takeLatest', 'With a search you also have to **give up** the older one, or a slow old answer overwrites the new one:'] },
          { play: { id: 'latest', title: 'Try it: only the newest counts', wait: 500, js: "function takeLatest(work) {\n  let stop;\n  return value => { stop?.abort(); stop = new AbortController(); return work(value, stop.signal); };\n}\nconst slow = { p: 120, pe: 80, pen: 40 };                       // the older ones answer later!\nconst load = (text, signal) => setTimeout(() => console.log(text.padEnd(4), signal.aborted ? 'given up' : 'SHOWN'), slow[text]);\nconst search = takeLatest(load);\n['p', 'pe', 'pen'].forEach((t, i) => setTimeout(() => search(t), i * 10));", task: 'What would one see at the end without `abort()`?' } },
          { demo: 1 },
          { think: { q: 'In a listener, how do you wait for a pause in typing?', a: '`cancelActiveListeners()` ends the older ones, then `await delay(300)`. If another letter comes in the meantime, this one is ended as well.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Catching errors', body: [
        'A `try` around `next(action)` only catches what breaks **immediately**, so mistakes in the reducer. Errors after an `await` sit in the promise and need a `.catch` of their own.'
      ] },
      { title: 'Why generators in sagas?', body: [
        'A generator hands out descriptions: "call this, wait for that". The library runs them. So you can test it without a network, and stop it from outside at any `yield`.'
      ] },
      { title: 'Middleware or enhancer?', body: [
        'A middleware changes what happens with `dispatch`. An enhancer changes the whole store. In practice you will hardly ever need a second one.'
      ] },
      { title: 'And outside Redux?', body: [
        'The same shape is everywhere: Express, Koa, Hono, the fetch interceptors of an API client. Anyone who has understood `next` once understands all of them.'
      ] }
    ],
    walk: [
      'Everything together: a small store, and three middlewares of your own.',
      { code: { label: 'middleware.js', lang: 'js', src: "export function createStore(reducer, state, list = []) {\n  const subs = new Set(), store = { getState: () => state, subscribe: f => (subs.add(f), () => subs.delete(f)) };\n  const last = action => { state = reducer(state, action); subs.forEach(f => f()); return action; };\n  store.dispatch = () => { throw new Error('dispatch while the chain is being built'); };\n  const api = { getState: store.getState, dispatch: action => store.dispatch(action) };\n  store.dispatch = list.map(m => m(api)).reduceRight((next, m) => m(next), last);\n  return store;\n}\n\nexport const thunk = ({ dispatch, getState }) => next => action =>\n  typeof action === 'function' ? action(dispatch, getState) : next(action);\n\nexport const log = print => ({ getState }) => next => action => {\n  const before = getState(), result = next(action);\n  print(action.type, before, getState());\n  return result;\n};\n\n// \"if this action comes, do that\". A newer one gives up the older one\nexport function listen(when, effect) {\n  return ({ dispatch, getState }) => {\n    let stop;\n    return next => action => {\n      const result = next(action);                                    // first through to the reducer\n      if (when(action)) {\n        stop?.abort();\n        const mine = stop = new AbortController();\n        const wait = ms => new Promise((done, fail) => {\n          const t = setTimeout(done, ms);\n          mine.signal.addEventListener('abort', () => { clearTimeout(t); fail(mine.signal.reason); });\n        });\n        Promise.resolve(effect(action, { dispatch: a => mine.signal.aborted || dispatch(a), getState, wait, signal: mine.signal }))\n          .catch(error => { if (!mine.signal.aborted) dispatch({ type: 'listener/failed', message: error.message }); });\n      }\n      return result;\n    };\n  };\n}" } },
      'And the same in Redux Toolkit, as you would write it at work:',
      { code: { label: 'store.js', lang: 'js', src: "const listener = createListenerMiddleware();\n\nlistener.startListening({\n  actionCreator: searchChanged,\n  effect: async (action, api) => {\n    api.cancelActiveListeners();                       // give up the older one\n    await api.delay(300);                              // wait for a pause\n    const res = await fetch(`/search?q=${encodeURIComponent(action.payload)}`, { signal: api.signal });\n    api.dispatch(found(await res.json()));\n  },\n});\n\nexport const store = configureStore({\n  reducer: { search: searchReducer },\n  middleware: getDefault => getDefault().prepend(listener.middleware).concat(log(console.log)),\n});" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['reduceRight', 'Put together from the back to the front.'],
        ['dispatch: action => store.dispatch(action)', 'Looks up the finished function only when it is called.'],
        ['.prepend(…) … .concat(…)', 'Listener at the front, log at the very end.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Leaving out `return`.', right: 'Always hand back the result of `next(action)`.' },
      { wrong: 'Dispatching the same action again.', right: '`next` for the same one, `dispatch` only for a new one, with a condition.' },
      { wrong: 'The log in front of thunk.', right: 'At the very end. Otherwise it sees functions.' },
      { wrong: '`middleware: () => [log]`', right: '`getDefaultMiddleware().concat(log)`.' },
      { wrong: 'A saga for loading data.', right: 'RTK Query.' }
    ],
    say: [
      'A middleware stands between `dispatch` and the reducer. It has three arrows because something is handed over at three moments: when building, when linking, and with each action. The inner function remembers the outer ones.',
      'Before `next` you see the old state, after it the new one. I always return the result, or anyone who waits for `dispatch` waits for nothing.',
      '`next` goes to the next station, `store.dispatch` begins again from the front. The chain is put together from the back, so that each one knows its successor.',
      'For data I take RTK Query, for one course of events a thunk, for reacting to actions a listener. Sagas only for long processes, or if they are already there. In a search the older request must always be cancelled.'
    ],
    follow: [
      ['Write a middleware that holds back actions until someone has signed in.', 'Keep a list. As long as nobody is signed in, put them in it. When "signed in" comes: first `next` for this, then `dispatch` for each one that is waiting. And empty the list when signing out.'],
      ['How do you test a middleware?', 'Without Redux: pretend `store` and `next`, call `m(store)(next)(action)`, and look at whether `next` was called and what came back.'],
      ['How do you stop a listener when the page is left?', '`startListening` returns a function for stopping. Or let it listen to an action such as "page left".'],
      ['Is a middleware the right place for analytics?', 'Yes, a very good one: it sees all actions. But send only what you really want to count, and never whole states, since there may be something personal in them.'],
      ['Write a middleware that delays an action.', 'If `action.meta.delay` is set, start a timer that calls `next(action)` later, and return a function that clears the timer. Otherwise simply `return next(action)`.']
    ],
    quiz: [
      ['Where does a middleware stand?', 'Between `dispatch` and the reducer.'],
      ['How often does `next =>` run?', 'Once, when the chain is put together.'],
      ['What happens without `return`?', 'Anyone who waits for `dispatch` waits for nothing.'],
      ['What is the difference between `next` and `dispatch`?', '`next` goes on, `dispatch` begins from the front.'],
      ['Where does the log belong?', 'At the very end of the list.'],
      ['What do you take for loading data?', 'RTK Query.'],
      ['Where does the `Set` of a middleware belong that remembers ids?', 'Into the outermost function, `store =>`. It runs once, so all actions share it.']
    ],
    takeaways: [
      'A row of stations.',
      'Three arrows, three moments.',
      'Always return.',
      'next goes on, dispatch begins again.',
      'The older search is given up.'
    ],
    figures: [
      {
        id: 'chain', viewBox: '0 0 360 160', title: 'There and back',
        desc: 'dispatch, A, B, reducer; back.',
        caption: 'Above on the way there you see the old state, below on the way back the new one.',
        svg: `${B(4, 48, 72, 60, 'f-grey', 'dispatch')}${B(108, 48, 58, 60, 'f-blue', 'A')}${B(198, 48, 58, 60, 'f-blue', 'B')}${B(288, 48, 68, 60, 'f-green', 'reducer')}${[[78, 104], [168, 194], [258, 284]].map(([a, b]) => A(`M${a} 64 H${b}`) + A(`M${b} 94 H${a}`)).join('')}${T(180, 30, 'before', 'd-dim d-small d-mid')}${T(180, 134, 'after', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'arrows', viewBox: '0 0 360 120', title: 'One arrow after the other',
        desc: 'store, next, action.',
        svg: frames([[0, 'The store is built. The outermost function runs, once, and gets store.'], [1, 'The chain is put together. The middle one runs, once, and gets next.'], [2, 'An action comes. Only the innermost one runs. It still knows store and next.'], [2, 'The next action: again only the innermost one.']].map(([n, t], k) => [t, `${['store', 'next', 'action'].map((x, i) => B(8 + i * 118, 30, 108, 50, i === n ? 'f-green' : i < n ? 'f-blue' : 'f-grey', x + ' =>')).join('')}${T(180, 108, ['once', 'once', 'with each action', 'with each action'][k], 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'The order of the stations',
        intro: 'A function (thunk) is dispatched, which then sends the action "loaded". What does the log see?',
        markup: `<div class="demo-controls"><label>Order <select class="ro-o"><option value="0">thunk, log</option><option value="1">log, thunk</option></select></label><button type="button" class="ro-g">dispatch(load())</button></div><div class="demo-stage"><ol class="ro-l"></ol></div><p class="demo-readout ro-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() { const out = []; const log = () => next => a => { out.push('log sees: ' + (typeof a === 'function' ? 'a function, without a type' : a.type)); return next(a); }, thunk = s => next => a => typeof a === 'function' ? a(s.dispatch) : next(a); const list = $('.ro-o').value === '0' ? [thunk, log] : [log, thunk]; const s = { dispatch: a => chain(a) }; const chain = list.map(m => m(s)).reduceRight((n, m) => m(n), a => { out.push('reducer: ' + a.type); return a; }); s.dispatch(d => d({ type: 'loaded' })); $('.ro-l').replaceChildren(...out.map(x => { const li = document.createElement('li'); li.textContent = x; return li; })); G.put($('.ro-r'), list[0] === thunk ? 'The log only sees real actions.' : 'The log also sees the function, and action.type is undefined.'); }
          $('.ro-g').addEventListener('click', run); $('.ro-o').addEventListener('change', run); run();
        },
        read: 'So: thunk before, log at the very end.'
      },
      {
        title: 'Which tool?',
        intro: 'What do you take for this?',
        markup: `<div class="demo-stage"><b class="wt-q"></b></div><div class="demo-controls"><button type="button" data-a="0">RTK Query</button><button type="button" data-a="1">Thunk</button><button type="button" data-a="2">Listener</button><button type="button" data-a="3">Own middleware</button><button type="button" class="wt-n">Next</button></div><p class="demo-readout wt-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['RTK Query', 'a thunk', 'a listener', 'an own middleware']; const Q = [['Load the list of products and keep it', 0, 'Loading, caching, repeating are finished there.'], ['Save the draft one second after each change', 2, '"If this action comes, then wait and save."'], ['Place an order: check, send, empty the basket', 1, 'One course of events with a clear beginning.'], ['Write down every action, no matter which', 3, 'It concerns all of them, without a condition.'], ['After signing out, empty all lists', 2, 'A reaction to one action. (The reducers could also do it themselves.)']]; let at = 0;
          const draw = () => { G.put($('.wt-q'), Q[at][0]); G.put($('.wt-r'), 'Task ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wt-r'), (+b.dataset.a === a ? 'Right. ' : 'Better ' + N[a] + '. ') + w); });
          $('.wt-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask: do I start it (thunk), or does it react (listener)?'
      }
    ],
    prereqs: [['redux-flow', 'how an action becomes a new state'], ['redux-toolkit', 'configureStore and slices'], ['closures', 'why the inner function still knows the outer ones']],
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
      good: ['`store => next => action => { …; const r = next(action); …; return r; }`. Three arrows because of three moments: building, linking, each action. Before `next` the old state, after it the new one. **`return` is a must**, otherwise `await dispatch(save())` waits for nothing. `next` goes on, `store.dispatch` begins again from the front.', 'Order: listener at the front (`prepend`), log at the very end (behind thunk, otherwise it sees functions). **Data: RTK Query. One course of events: thunk. Reacting to actions: listener. Long processes with branches: saga**, if at all. With each search: wait for a pause and give up the older one.'],
      code: { lang: 'js', tags: ['redux', 'middleware', 'thunk', 'listener'], src: "const log = store => next => action => {\n  const before = store.getState();\n  const result = next(action);            // runs through to the reducer at once\n  console.log(action.type, before, store.getState());\n  return result;                          // otherwise await dispatch(thunk) waits for nothing\n};\n\nconst thunk = ({ dispatch, getState }) => next => action =>\n  typeof action === 'function' ? action(dispatch, getState) : next(action);\n\n// applyMiddleware: put together from the back to the front\nfunction apply(store, list) {\n  const api = { getState: store.getState, dispatch: a => store.dispatch(a) };\n  store.dispatch = list.map(m => m(api)).reduceRight((next, m) => m(next), store.dispatch);\n  return store;\n}" }
    }
  });
})();
