(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: what the thunk does, the actions so far, the sending part of the state, a note.
  const fr = (on, acts, state, k, note) => `${['tap', 'condition', 'pending', 'request', 'answer'].map((s, i) => B(12 + i * 140, 12, 128, 34, on === i ? ye : gr, [s, on === i ? 'd-bold' : 'd-small'])).join('')}${T(12, 78, 'actions that reach the reducer', S)}${acts.length ? acts.map(([s, c], i) => B(12 + i * 236, 88, 224, 34, c, [s, M])).join('') : B(12, 88, 224, 34, no, ['none', S])}${T(12, 150, 'state.packing.sending', S)}${B(12, 160, 696, 34, k, [state, M])}${T(12, 224, note)}`;

  registerGuide('redux-toolkit', {
    schema: 2,
    id: 'redux-toolkit', track: 'redux', order: 2, level: 'Medium',
    title: 'Redux Toolkit: createSlice, Immer and createAsyncThunk',
    concepts: ['redux', 'redux toolkit', 'immutability', 'async'],
    verified: '2026-12-26',
    goal: 'An inflatable whale, as big as a real one, travels from school to school, and children can walk around inside it. Before the van leaves, everything has to be in its crate: the whale, the lamp, the cables. Zoltan and Ludvik, two invented people, tick it off on their phones, and at the end they send the list to the next town. By the end of this guide you will be able to build this with Redux Toolkit, explain why `item.packed = true` is allowed there and not elsewhere, follow a request through its three actions, and prevent double sending and late answers.',
    question: ['Explain Redux Toolkit. What do createSlice, Immer and createAsyncThunk do for you?'],
    ask: [
      'Why may one write `state.items.push(item)` in a **slice**?',
      'What exactly does **createAsyncThunk** send, and when?',
      'What happens if somebody taps **twice**, or if an old answer comes late?',
      'What does **configureStore** switch on by itself?',
      'When would you take **RTK Query** instead of thunks?'
    ],
    plain: 'Redux Toolkit is the short way to write Redux. You describe one area in one place, change it as if it were an ordinary object, and for each request you get three messages: begun, worked, failed.',
    expects: [
      'That Redux Toolkit is **the** recommended way, and no second library beside Redux.',
      'That Immer hands you a **draft**, and builds a new object out of your changes.',
      'The rule: change the draft **or** return something new.',
      'The three actions pending, fulfilled and rejected, and that the thunk itself never throws.',
      '`condition` against double sending, `requestId` against late answers.',
      'That for loading data from a server, RTK Query is mostly the better choice.'
    ],
    words: [
      ['Redux Toolkit', 'The official package for writing Redux, RTK for short.'],
      ['Slice', 'One area of the state, with its name, its start and its changes.'],
      ['Reducer', 'A function: old state and action in, new state out.'],
      ['Action', 'A small object that says what happened.'],
      ['Action creator', 'A function that builds such an object.'],
      ['Immer', 'The library that turns "changing" into "making anew".'],
      ['Draft', 'A stand-in for the state, on which you may write.'],
      ['Structural sharing', 'What did not change is reused, and not copied.'],
      ['Thunk', 'A function that you dispatch, and that may wait.'],
      ['extraReducers', 'Where a slice reacts to actions of others.'],
      ['requestId', 'A number that belongs to exactly one call of a thunk.'],
      ['unwrap', 'Gives the result, or throws the error.'],
      ['Serialisable', 'Can be turned into text and back without a loss.'],
      ['RTK Query', 'The part of the package that loads and caches server data.']
    ],
    prereqs: [
      ['redux-flow', 'action, reducer and store'],
      ['shallow-deep-copy', 'why a changed object is not a new one'],
      ['async-js', 'promises and waiting']
    ],
    analogy: {
      title: 'the assistant with the transparent sheet',
      paras: [
        'On the wall hangs the packing plan, behind glass. Nobody may write on it. But there is an assistant with a transparent sheet. The assistant lays it over the plan and says: "Write." You cross out the 1 behind the lamp and write a 3, just as if it were the plan itself. Then the sheet goes away, and the assistant prints a **new** plan. The old one stays as it was, and all pages on which you wrote nothing are simply taken over.',
        'If you write nothing at all, the assistant prints nothing either, and hands you the old plan back. And one thing makes the assistant angry: if you write on the sheet **and** at the same time hand over a plan of your own. Which one is to count? This is Immer, and that is its one rule.'
      ]
    },
    figures: [
      {
        id: 'slice', viewBox: '0 0 720 252', title: 'One description, three products',
        desc: 'On the left, what you write: name packing, initialState, reducers with packed and moved. An arrow to createSlice. On the right, what comes out: the reducer, the action creators packed and moved, and the action types packing/packed and packing/moved. Below, extraReducers listens to actions of others.',
        caption: 'You write each name **once**. The type `packing/packed` is put together out of the two.',
        svg: `${T(12, 22, 'you write', S)}${B(12, 32, 250, 128, bl, ['name: "packing"', M], ['initialState: { … }', M], ['reducers: {', M], ['  packed(state, action) { … }', M], ['  moved(state, action) { … } }', M])}${A('M268 96 H300')}${B(306, 72, 128, 48, ye, ['createSlice', 'd-bold'])}${A('M440 96 H472')}
          ${T(478, 22, 'you get', S)}${B(478, 32, 230, 38, ok, ['slice.reducer', M])}${B(478, 77, 230, 38, ok, ['packed("lamp")', M])}${B(478, 122, 230, 38, ok, ['type "packing/packed"', M])}
          <path class="d-line d-dash" d="M12 178 H708"/>${B(12, 192, 250, 44, gr, ['actions of others,', 'd-small'], ['for example a thunk', 'd-small'])}${A('M268 214 H300')}${B(306, 192, 402, 44, ye, ['extraReducers: builder =&gt; builder.addCase(…)', M])}`
      },
      {
        id: 'draft', viewBox: '0 0 720 236', title: 'What is new after one tick?',
        desc: 'Two trees. On the left the old state with items, whale and lamp. On the right the new one after draft.items.whale.packed = true. The state, items and whale are new. Lamp and order are the same objects as before, shown by a line from the old tree.',
        caption: 'Only the way **down to** the change is new. Whoever looks at the lamp has nothing to draw.',
        svg: `${T(12, 20, 'before', S)}${B(100, 14, 120, 34, gr, ['packing', 'd-small'])}${B(30, 78, 110, 34, gr, ['order', 'd-small'])}${B(180, 78, 110, 34, gr, ['items', 'd-small'])}${B(120, 146, 110, 46, gr, ['whale', 'd-small'], ['packed: false', M])}${B(240, 146, 110, 46, gr, ['lamp', 'd-small'], ['packed: false', M])}<path class="d-line" d="M150 48 L90 78 M170 48 L230 78 M225 112 L180 146 M245 112 L290 146"/>
          ${T(640, 20, 'after', S)}${B(500, 14, 120, 34, ok, ['packing: new', 'd-small'])}${B(570, 78, 120, 34, ok, ['items: new', 'd-small'])}${B(580, 146, 126, 46, ok, ['whale: new', 'd-small'], ['packed: true', M])}<path class="d-line" d="M580 48 L620 78 M636 112 L642 146"/><path class="d-line d-dash" d="M520 48 C440 70 300 60 142 88 M572 108 C500 130 430 150 352 162"/>${T(370, 52, "the same order", S)}${T(446, 170, 'the same lamp', S)}${T(12, 226, 'draft.items.whale.packed = true', M)}`
      },
      {
        id: 'rules', viewBox: '0 0 720 214', title: 'Four lines, two of them wrong',
        desc: 'Change the draft: works. Return a new value: works. Change and also return something: error. Assign the parameter itself: nothing happens.',
        caption: 'The third one breaks loudly. The **fourth** is worse, because it is silent.',
        svg: `${[['state.order.push(id);', 'the draft is changed', ok], ['return { ...empty, town };', 'something new is returned', ok], ['state =&gt; state.order.push(id)', 'both: push gives back a number. Error!', bad], ['state = empty;', 'only the name points elsewhere. Nothing!', bad]].map(([a, b, f], i) => B(12, 10 + i * 50, 300, 40, f, [a, M]) + T(330, 36 + i * 50, b)).join('')}`
      },
      {
        id: 'late', viewBox: '0 0 720 214', title: 'The first question gets the last answer',
        desc: 'Two bars on a time line. Lund is asked first and takes 60 milliseconds. Malmo is asked right after it and takes 20. Malmo answers first, Lund last. Without a check, Lund stands on the screen although Malmo was chosen. With the requestId, the late answer is ignored.',
        caption: 'pending notes the number of the **newest** question. Whoever comes back with another one is too late.',
        svg: `${T(12, 52, 'Lund', 'd-bold')}${B(90, 32, 480, 34, bad, ['id a1', M])}${T(582, 54, 'ignored', S)}${T(12, 102, 'Malmo', 'd-bold')}${B(110, 82, 180, 34, ok, ['id b2', M])}${T(302, 104, 'shown', S)}${A('M110 22 V74')}${T(120, 24, 'loading.id = b2', M)}<path class="d-line" d="M90 134 H700"/>${[[90, '0'], [250, '20 ms'], [570, '60 ms']].map(([x, t]) => T(x, 152, t, S)).join('')}${T(12, 184, 'if (state.loading.id !== meta.requestId) return;', M)}${T(12, 206, 'one line in fulfilled, and one in rejected', S)}`
      },
      {
        id: 'size', viewBox: '0 0 720 200', title: 'What does it weigh?',
        desc: 'Bars of the measured sizes, minified and with gzip: redux alone 1.2 kilobytes, configureStore and createSlice 9.0, with createAsyncThunk 10.0, with RTK Query 28.8.',
        caption: 'Measured with esbuild 0.28.2 and RTK 2.17.0, without React. The **thunk** costs one kilobyte, and Immer is the biggest part of the rest.',
        svg: `${[['redux alone', 1.2, gr], ['+ configureStore, createSlice', 9.0, bl], ['+ createAsyncThunk', 10.0, bl], ['+ RTK Query', 28.8, ye]].map(([t, n, f], i) => T(12, 34 + i * 42, t, 'd-small') + B(230, 14 + i * 42, n * 14, 30, f) + T(240 + n * 14, 35 + i * 42, n.toFixed(1) + ' kB', 'd-small')).join('')}${T(12, 192, 'gzip, thousand bytes', S)}`
      }
    ],
    steppers: [{
      id: 'thunk', viewBox: '0 0 720 238', title: '"We can drive": one tap, and what Redux gets to see',
      desc: 'Seven frames. Five stations: tap, condition, pending, request, answer. Below them the actions that reach the reducer and the sending part of the state. First idle, then running after pending. A second tap ends at the condition without an action. The server refuses, rejected comes with the reason. After the ticks a second attempt ends with fulfilled.',
      svg: `<g class="step-frame" data-caption="Step 1: the tap calls dispatch(sendList()). What is dispatched is a function, and not yet an action.">${fr(0, [], '{ status: "idle" }', gr, 'The thunk middleware recognises the function and runs it.')}</g>
        <g class="step-frame" data-caption="Step 2: condition is asked first. Is something being sent already? No, so go on.">${fr(1, [], '{ status: "idle" }', gr, 'If it returned false, there would be no action at all.')}</g>
        <g class="step-frame" data-caption="Step 3: pending is dispatched, before the request goes out. The button can change at once.">${fr(2, [['sendList/pending', bl]], '{ status: "running" }', bl, 'With it comes meta.requestId, the number of this one call.')}</g>
        <g class="step-frame" data-caption="Step 4: an impatient second tap. It ends at the condition, and nobody notices anything.">${fr(1, [['sendList/pending', bl]], '{ status: "running" }', bl, 'The server is asked only once.')}</g>
        <g class="step-frame" data-caption="Step 5: the server answers: the lamp is missing. rejectWithValue hands on the reason.">${fr(4, [['sendList/pending', bl], ['sendList/rejected', bad]], '{ status: "failed", error: { code: "open", missing: 1 } }', bad, 'action.payload holds our own reason, and not only a text.')}</g>
        <g class="step-frame" data-caption="Step 6: the lamp is ticked, and it is tried again. pending clears the old error away.">${fr(3, [['packing/packed', gr], ['sendList/pending', bl]], '{ status: "running" }', bl, 'If the old error stayed, both would be on the screen.')}</g>
        <g class="step-frame" data-caption="Step 7: fulfilled. unwrap gives the button the time, and the van can drive.">${fr(4, [['packing/packed', gr], ['sendList/pending', bl], ['sendList/fulfilled', ok]], '{ status: "done", at: "22:40" }', ok, 'One status, and never two of them at the same time.')}</g>`
    }],
    bigPicture: [
      'Redux itself is tiny: a store, an action, a function. The rest was habit, and the habit was long. For one tick on a list you wrote a constant, an action creator, a `case`, and copied three objects by hand. If you forgot one of the copies, the screen stood still. Redux Toolkit takes this over. Since then, nobody should write Redux without it, and the Redux documentation says so too.',
      'Three parts carry it. `createSlice` puts one area in one place. **Immer** lets you write changes simply. `createAsyncThunk` makes clear messages out of a request. And `configureStore` puts them together and watches over mistakes while you develop.',
      { figure: 'slice' },
      'What it does **not** do: decide what belongs in Redux at all. A form that only one page needs is well off in `useState`, with or without Toolkit.'
    ],
    stepsIntro: [
      'We build the packing list: first the slice, then the store, then the requests. At the end we look at how to test it.'
    ],
    steps: [
      {
        title: 'describe the area as a slice',
        body: [
          'A name, a start, and the changes. Name them after what **happened**: `packed`, `moved`, and not `setItems`. Then the log in the DevTools reads like a diary.',
          'The items lie in an object by their id, and a separate list holds the order. So one item can be found without searching, and a change touches only this one.',
          'If an action needs something random, like a new id, it belongs in `prepare`. A reducer must give the same result for the same input, otherwise replaying the log is of no use.'
        ]
      },
      {
        title: 'write on the draft',
        body: [
          '`state.items[id].packed = true` changes nothing in the store. `state` is a draft, a stand-in that notes down what you do. Out of these notes, Immer builds the new state.',
          { figure: 'draft' },
          'We printed it: the old whale stays on `false`, the new one is `true`, and the lamp is the **same** object as before. And if you set something that already had this value, the old state comes back unchanged. So nothing is drawn for nothing.',
          { figure: 'rules' },
          'The third line hits everybody once: an arrow without braces **returns** what is on its right. Write braces, then the problem is gone. And if you want to look at a draft with `console.log`, use `current(state)`, otherwise you see a proxy.'
        ]
      },
      {
        title: 'put the store together',
        body: [
          '`configureStore({ reducer: { packing } })` is enough. It switches on the thunk middleware and the connection to the DevTools. In development two watchers are added, which are missing in the finished program.',
          'One notices when somebody changes the state **outside** a reducer. The other notices when something is in the state or in an action that is not serialisable, for example a `Date`. We put one in and saw the message: "A non-serializable value was detected in an action". Store a text or a number for it.',
          'With `extraArgument` you hand the thunks what they need from outside, here an `api`. In the test you hand in another one, and nobody has to replace whole files.'
        ]
      },
      {
        title: 'make three messages out of one request',
        body: [
          '`createAsyncThunk` gets a name and an async function. When you dispatch it, `pending` comes first, then your function runs, and at the end comes `fulfilled` or `rejected`. The slice listens to it in `extraReducers`.',
          { stepper: 'thunk' },
          'Keep **one** word for the state: idle, running, done, failed. With three switches called isLoading, isError and isDone there are eight combinations, and half of them are nonsense.',
          'There are two kinds of failure. The line is broken: your function throws, and `action.error` holds a name and a text. Or the server says no, for a good reason: then `rejectWithValue({ code, missing })`, and `action.payload` holds exactly this.'
        ]
      },
      {
        title: 'know that the thunk does not throw',
        body: [
          'The promise that `dispatch` returns is **always** fulfilled, also when everything went wrong. It then contains the `rejected` action. This surprises many: a `try` around it catches nothing.',
          'If a component wants to know how it went, use `.unwrap()`. It gives you the result itself or throws your reason. This suits things that are said once, like "Sent at 22:40". What several places need to know belongs in the state.',
          'And if nobody uses `unwrap`, look into the state. Otherwise the failure gets lost without a sound.'
        ]
      },
      {
        title: 'plan for impatient people',
        body: [
          'Whoever taps twice wants to send **once**. `condition` is asked before anything happens. If it returns `false`, there is no action and no request. In our run, two taps gave one `pending`, and the server was asked once.',
          { figure: 'late' },
          'When choosing a town it is the other way round: there the **newest** tap counts. So `pending` notes the `requestId`, and `fulfilled` compares. In the log, the late answer for Lund is there, but Malmo stays on the screen.',
          'Whoever really wants to stop a request keeps the promise and calls `abort()`. Then `rejected` comes at once with `meta.aborted`. But the request itself only stops if you pass `signal` on to `fetch`.'
        ]
      },
      {
        title: 'test it from outside, and weigh it',
        body: [
          'A reducer is a function, so for the simple changes one line is enough. For everything with waiting, take a real store with a false `api`, dispatch, and look at the state. So you may rebuild the inside later without touching the tests.',
          'We also wrote the five changes once more **by hand**, and sent 3,000 random actions through both. The states were the same each time. It took about 25 dense lines by hand. In the slice, the same five are 8 lines, and one can read them.',
          { figure: 'size' },
          'Nine kilobytes for this are little if you need Redux. They are a lot if one `useState` would have been enough.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A thunk or RTK Query?' },
      { table: { title: 'Who does what?', head: ['Task', 'Take', 'Because'], rows: [['Load a list and show it', 'RTK Query', 'cache, waiting, errors and loading again are included'], ['Two pages need the same data', 'RTK Query', 'it asks only once'], ['Send something, and then load the list again', 'RTK Query', 'tags say what has become old'], ['Several steps one after the other, with decisions', 'thunk', 'you write the order yourself'], ['Something that is not a request, like a file or a timer', 'thunk', 'there is nothing to cache'], ['React to actions of others, with stopping and waiting', 'listener middleware', 'it belongs to no single button']] } },
      'In our packing list, `loadList` would really be a case for RTK Query. It stands here as a thunk because interviewers ask about it, and because one understands afterwards what RTK Query takes off your hands.',
      { callout: { kind: 'staff', paras: ['Interviewers like to ask: "Is Immer slow?" An honest answer: it costs something, because each access goes through a stand-in. With small changes nobody notices. If a reducer goes through ten thousand rows on each key press, measure it first. Then you may write exactly this one by hand and return the new value. The rule "change **or** return" allows it.'] } }
    ],
    staffIntro: 'In a big project, the question is no longer how to write a slice. It is what belongs in one, and how thirty of them stay understandable.',
    staffPoints: [
      { title: 'Cut by what changes together', body: [
        'A slice for each table of the database seems tidy. But then one tap needs four slices, and somebody starts to dispatch four actions in a row. In between, the state is half finished, and the screen shows it. So: **one** thing happened, one action, and several slices may listen to it in `extraReducers`. If you see many actions in a row in the log that always occur together, the cut is wrong.'
      ] },
      { title: 'Do not hold a copy of the server', body: [
        'In old Redux projects, most of the state is a copy of what the server knows, and most of the bugs come from this copy being old. Move this part to RTK Query or to another cache, page by page. What is left is astonishingly small: what is open, what is selected, what has not been sent yet. This is also the honest answer to "do we still need Redux?". Look at it only **after** moving.'
      ] },
      { title: 'Bring an old project over in small pieces', body: [
        'You do not have to rewrite anything at once. `configureStore` accepts old reducers as they are, and its watchers will immediately show where state is being changed in secret. That is the most valuable week. After that, each file that somebody touches anyway becomes a slice. The types of the actions can stay the same, as in our example, so that old and new listen to each other. Say beforehand which files will never be worth it.'
      ] },
      { title: 'Load slices with their page', body: [
        'If all slices are in one file, each page loads the state of all the others. With `combineSlices` and `inject`, a slice comes only with its part of the program. This is worth it when there are many areas that few people use, such as an administration. But it makes the types harder and the start less easy to follow. Measure first what it saves. Often it is less than one picture.'
      ] }
    ],
    walks: [
      { label: 'slice.js: the packing list', lang: 'js',
        code: `import { createSlice, createAsyncThunk, nanoid } from '@reduxjs/toolkit';

// Work that waits for an answer. \`extra.api\` is handed in at the store, so a test can replace it.
export const loadList = createAsyncThunk('packing/loadList',
  (town, { extra, signal }) => extra.api.load(town, signal));

export const sendList = createAsyncThunk('packing/sendList',
  async (_, { getState, extra, signal, rejectWithValue }) => {
    const { town, order, items } = getState().packing;
    const answer = await extra.api.send({ town, items: order.map(id => items[id]) }, signal);
    return answer.ok ? answer.at : rejectWithValue({ code: answer.code, missing: answer.missing });
  },
  { condition: (_, { getState }) => getState().packing.sending.status !== 'running' }); // a second tap does nothing

const empty = { town: null, order: [], items: {}, loading: { status: 'idle', id: null, error: null }, sending: { status: 'idle', at: null, error: null } };

const packing = createSlice({
  name: 'packing',
  initialState: empty,
  reducers: {
    // state is a draft: write as if you were changing it
    packed(state, { payload: id }) { if (state.items[id]) state.items[id].packed = true; },
    unpacked(state, { payload: id }) { if (state.items[id]) state.items[id].packed = false; },
    moved(state, { payload: { id, crate } }) { if (state.items[id]) state.items[id].crate = crate; },
    removed(state, { payload: id }) { delete state.items[id]; state.order = state.order.filter(x => x !== id); },
    // the random id is made in prepare, because a reducer must not do anything random
    added: {
      prepare: (name, crate) => ({ payload: { id: nanoid(), name, crate, packed: false } }),
      reducer(state, { payload }) { state.items[payload.id] = payload; state.order.push(payload.id); },
    },
  },
  extraReducers: builder => builder
    .addCase(loadList.pending, (state, { meta }) => { state.loading = { status: 'running', id: meta.requestId, error: null }; })
    .addCase(loadList.fulfilled, (state, { payload, meta }) => {
      if (state.loading.id !== meta.requestId) return;       // an older question: too late
      state.town = meta.arg;
      state.order = payload.map(p => p.id);
      state.items = Object.fromEntries(payload.map(p => [p.id, p]));
      state.loading.status = 'done';
    })
    .addCase(loadList.rejected, (state, { error, meta }) => {
      if (state.loading.id !== meta.requestId) return;
      state.loading.status = 'failed'; state.loading.error = error.message;
    })
    .addCase(sendList.pending, state => { state.sending = { status: 'running', at: null, error: null }; })
    .addCase(sendList.fulfilled, (state, { payload }) => { state.sending = { status: 'done', at: payload, error: null }; })
    .addCase(sendList.rejected, (state, { payload, error }) => {
      state.sending = { status: 'failed', at: null, error: payload ?? { code: error.name === 'AbortError' ? 'stopped' : 'network' } };
    }),
  selectors: {
    missing: state => state.order.filter(id => !state.items[id].packed).length,
    sending: state => state.sending,
    loading: state => state.loading,
  },
});

export const { packed, unpacked, moved, removed, added } = packing.actions;
export const { missing, sending, loading } = packing.selectors;
export default packing.reducer;`,
        notes: [
          'The five changes are at the top, the answers to requests below. One can read it from top to bottom.',
          'In `loadList` both answers check the number. In `sendList` this is not needed, because `condition` allows only one at a time.',
          '`selectors` get only their own area. From outside you call them with the whole state.'
        ] },
      { label: 'by-hand.js: the same five changes without Toolkit', lang: 'js',
        code: `// The same five changes without Redux Toolkit.
export const PACKED = 'packing/packed', UNPACKED = 'packing/unpacked', MOVED = 'packing/moved', REMOVED = 'packing/removed', ADDED = 'packing/added';
export const packed = id => ({ type: PACKED, payload: id });
export const unpacked = id => ({ type: UNPACKED, payload: id });
export const moved = (id, crate) => ({ type: MOVED, payload: { id, crate } });
export const removed = id => ({ type: REMOVED, payload: id });
export const added = (id, name, crate) => ({ type: ADDED, payload: { id, name, crate, packed: false } });

const change = (state, id, part) => {
  const old = state.items[id];
  if (!old || Object.keys(part).every(k => old[k] === part[k])) return state;
  return { ...state, items: { ...state.items, [id]: { ...old, ...part } } };
};
export default function reducer(state, action) {
  switch (action.type) {
    case PACKED: return change(state, action.payload, { packed: true });
    case UNPACKED: return change(state, action.payload, { packed: false });
    case MOVED: return change(state, action.payload.id, { crate: action.payload.crate });
    case REMOVED: {
      const { [action.payload]: gone, ...items } = state.items;
      return { ...state, items, order: state.order.filter(x => x !== action.payload) };
    }
    case ADDED: return { ...state, items: { ...state.items, [action.payload.id]: action.payload }, order: [...state.order, action.payload.id] };
    default: return state;
  }
}`,
        notes: [
          'Three levels are copied for one tick. If you forget the middle one, the tick is there and the screen does not show it.',
          'And without the line with `every`, each needless tap would create a new state.'
        ] },
      { label: 'store.js: put together, with an api from outside', lang: 'js',
        code: `import { configureStore } from '@reduxjs/toolkit';
import packing from './slice.js';

export const makeStore = (api, preloadedState) => configureStore({
  reducer: { packing },
  preloadedState,
  middleware: getDefault => getDefault({ thunk: { extraArgument: { api } } }),
});`,
        notes: [
          'A function and not a finished store, so that each test gets a fresh one. On a server, each request needs its own too.',
          '`getDefault()` keeps the watchers. Whoever writes a bare list here loses them, and the thunks as well.'
        ] },
      { label: 'Packing.jsx: the button and a row', lang: 'jsx',
        code: `import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { packed, unpacked, sendList, missing, sending } from './slice.js';

export function SendButton() {
  const dispatch = useDispatch();
  const open = useSelector(missing), { status } = useSelector(sending);
  const [note, setNote] = useState('');
  async function send() {
    try { setNote('Sent at ' + await dispatch(sendList()).unwrap()); }
    catch (e) { if (e.name !== 'ConditionError') setNote(e.code === 'open' ? \`\${e.missing} still missing\` : 'Not sent. Please try again.'); }
  }
  return <><button onClick={send} aria-disabled={status === 'running'}>{status === 'running' ? 'Sending' : 'We can drive'}</button><p role="status">{note || \`\${open} open\`}</p></>;
}

export function Row({ id }) {
  const dispatch = useDispatch();
  const item = useSelector(s => s.packing.items[id]);
  return <label><input type="checkbox" checked={item.packed} onChange={e => dispatch((e.target.checked ? packed : unpacked)(id))} /> {item.name}, crate {item.crate}</label>;
}`,
        notes: [
          '`unwrap` is in a `try`. A second tap throws a `ConditionError`, and it is ignored on purpose.',
          'The button says "Sending", but it stays reachable with the keyboard: `aria-disabled` in place of `disabled`.',
          'Each row looks only at its own item. So a tick draws one row.'
        ] },
      { label: 'thunk.js, printed: what went through the store', lang: 'text',
        code: `Lund, then quickly Malmo:
    loadList/pending Lund
    loadList/pending Malmo
    loadList/fulfilled Malmo
    loadList/fulfilled Lund
    on the screen: Malmo
send, tapped twice:
    sendList/pending
    sendList/rejected
    state: {"status":"failed","at":null,"error":{"code":"open","missing":2}}
unwrap throws: {"code":"open","missing":2}
all packed, sent at 22:40 | missing 0
stopped: packing/sendList/rejected | aborted true | {"status":"failed","at":null,"error":{"code":"stopped"}}`,
        notes: [
          'Lund answers last, and the action really comes. Only the reducer lets it fall.',
          'Two taps, one `pending`.',
          'Node 24, Redux Toolkit 2.17.0, Immer 11.2.26. The server is an invented one with a timer.'
        ] },
      { label: 'slice.test.js: from outside, with a false server', lang: 'js',
        code: `import { test, expect, vi } from 'vitest';
import reducer, { packed, unpacked, moved, removed, added, loadList, sendList, missing } from './slice.js';
import byHand, * as hand from './by-hand.js';
import { makeStore } from './store.js';

const later = () => { let done, fail; const p = new Promise((a, b) => { done = a; fail = b; }); return { p, done, fail }; };
const two = [{ id: 'whale', name: 'Whale', crate: 1, packed: false }, { id: 'lamp', name: 'Lamp', crate: 2, packed: false }];
const full = () => reducer(reducer(undefined, loadList.pending('r1', 'Lund')), loadList.fulfilled(two, 'r1', 'Lund'));

test('a change leaves the old state alone and reuses the rest', () => {
  const before = full(), after = reducer(before, packed('whale'));
  expect(before.items.whale.packed).toBe(false); expect(after.items.whale.packed).toBe(true);
  expect(after.items.lamp).toBe(before.items.lamp); expect(after.order).toBe(before.order);
});
test('a change that changes nothing returns the same object', () => {
  const s = reducer(full(), packed('whale')); expect(reducer(s, packed('whale'))).toBe(s); expect(reducer(s, packed('ghost'))).toBe(s);
});
test('prepare makes the id, the reducer does not', () => {
  const a = added('Cable', 3); expect(a.payload).toMatchObject({ name: 'Cable', crate: 3, packed: false }); expect(a.payload.id).toHaveLength(21);
  expect(reducer(full(), a)).toEqual(reducer(full(), a));
});
test('the slice and the version by hand agree over 3,000 random actions', () => {
  let seed = 7; const rnd = n => (seed = (seed * 16807) % 2147483647) % n;
  let a = full(), b = full(); const ids = ['whale', 'lamp', 'map', 'ghost'];
  for (let i = 0; i < 3000; i++) {
    const id = ids[rnd(4)], k = rnd(5);
    if (k === 4 && a.items[id]) continue;
    const act = [packed(id), unpacked(id), moved({ id, crate: rnd(3) }), removed(id), hand.added(id, id, 1)][k];
    const pa = a, pb = b; a = reducer(a, act); b = byHand(b, act);
    expect(a).toEqual(b); expect(act.type).toBe([hand.PACKED, hand.UNPACKED, hand.MOVED, hand.REMOVED, hand.ADDED][k]);
    if (k < 3) expect(a === pa).toBe(b === pb);
  }
});
test('the answer to an older question is ignored', async () => {
  const q = { Lund: later(), Malmo: later() }, s = makeStore({ load: t => q[t].p });
  const one = s.dispatch(loadList('Lund')), other = s.dispatch(loadList('Malmo'));
  q.Malmo.done(two); await other; q.Lund.done([]); await one;
  expect(s.getState().packing).toMatchObject({ town: 'Malmo', order: ['whale', 'lamp'], loading: { status: 'done' } });
});
test('two taps send once', async () => {
  const w = later(), send = vi.fn(() => w.p), s = makeStore({ send }, { packing: full() });
  const a = s.dispatch(sendList()), b = await s.dispatch(sendList());
  expect(b.meta.condition).toBe(true); w.done({ ok: true, at: '22:40' });
  expect((await a).payload).toBe('22:40'); expect(send).toHaveBeenCalledTimes(1); expect(s.getState().packing.sending.status).toBe('done');
});
test('a refusal by the server keeps its details, a broken line gets a name', async () => {
  const s = makeStore({ send: async () => ({ ok: false, code: 'open', missing: 2 }) }, { packing: full() });
  await expect(s.dispatch(sendList()).unwrap()).rejects.toEqual({ code: 'open', missing: 2 });
  const t = makeStore({ send: async () => { throw new TypeError('no line'); } }, { packing: full() });
  const end = await t.dispatch(sendList()); expect(end.error.message).toBe('no line'); expect(t.getState().packing.sending.error).toEqual({ code: 'network' });
});
test('abort ends it at once and reaches the request', async () => {
  let got; const s = makeStore({ send: (_, signal) => { got = signal; return new Promise(() => {}); } }, { packing: full() });
  const run = s.dispatch(sendList()); await Promise.resolve(); run.abort();
  expect((await run).meta.aborted).toBe(true); expect(got.aborted).toBe(true); expect(s.getState().packing.sending.error.code).toBe('stopped');
});
test('the selector sits on the slice', () => expect(missing({ packing: reducer(full(), packed('whale')) })).toBe(1));`,
        notes: [
          'All 9 passed with Vitest 5.1.2, and 2 more with React 19.3.1 and jsdom for the button.',
          'The order of the answers is decided by the test itself, not by a timer. So it cannot fail by chance.'
        ] }
    ],
    demos: [
      {
        title: 'What is new, and what is reused?',
        intro: 'Choose a line. The demo contains a tiny draft of its own and shows which objects are new afterwards.',
        markup: `<div class="demo-controls"><label>In the reducer <select class="im-pick"></select></label><button type="button" class="im-go">Run</button><button type="button" class="im-reset">Start again</button></div>
          <div class="demo-stage"><ul class="im-tree"></ul></div><p class="demo-readout im-read" aria-live="polite"></p>`,
        css: '.im-tree{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-family:monospace}.im-tree li{border:1px solid #8791a7;border-left-width:6px;border-radius:6px;padding:5px 10px;overflow-wrap:anywhere}.im-tree li.im-new{border-left-color:#34d399}.im-pick{max-width:100%}:root[data-theme="light"] .im-tree li.im-new{border-left-color:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const start = () => ({ order: ['whale', 'lamp'], items: { whale: { name: 'Whale', packed: false }, lamp: { name: 'Lamp', packed: false } } });
          // A very small Immer: a stand-in that copies an object only when somebody writes on it.
          function produce(base, recipe) {
            const make = (obj, up) => { let copy = null; const kids = new Map(), own = () => { if (!copy) { copy = Array.isArray(obj) ? obj.slice() : { ...obj }; up(copy); } return copy; };
              return new Proxy(obj, {
                get(_, k) { const v = (copy || obj)[k]; if (v === null || typeof v !== 'object') return v; if (!kids.has(k)) kids.set(k, make(v, c => { own()[k] = c; })); return kids.get(k); },
                set(_, k, v) { if ((copy || obj)[k] !== v || !(k in (copy || obj))) own()[k] = v; return true; }
              }); };
            let next = base; const back = recipe(make(base, c => { next = c; }));
            if (back !== undefined) { if (next !== base) throw new Error('changed the draft and returned something as well'); next = back; }
            return next;
          }
          const L = [
            ['state.items.whale.packed = true;', s => { s.items.whale.packed = true; }],
            ['state.items.lamp.packed = false;', s => { s.items.lamp.packed = false; }],
            ['state.order.push("cable");', s => { s.order.push('cable'); }],
            ['state => state.order.push("cable")', s => s.order.push('cable')],
            ['state = { order: [], items: {} };', s => { s = { order: [], items: {} }; }],
            ['return { order: [], items: {} };', () => ({ order: [], items: {} })]
          ];
          G.put($('.im-pick'), ...L.map(([t], i) => G.el('option', { value: String(i) }, t)));
          let now, words;
          const parts = s => [['state', s], ['state.order', s.order], ['state.items', s.items], ...Object.keys(s.items).map(k => ['state.items.' + k, s.items[k]])];
          function show(old) { G.put($('.im-tree'), ...parts(now).map(([n, o]) => { const isNew = old && !parts(old).some(p => p[1] === o); return G.el('li', { class: isNew ? 'im-new' : '' }, (isNew ? 'new: ' : 'same: ') + n + ' = ' + JSON.stringify(o)); })); G.put($('.im-read'), words); }
          const reset = () => { now = start(); words = 'This is the start. Nothing is packed.'; show(now); };
          $('.im-go').addEventListener('click', () => { const old = now, i = +$('.im-pick').value; try { now = produce(old, L[i][1]); const n = parts(now).filter(([, o]) => !parts(old).some(p => p[1] === o)).length; words = n ? n + (n === 1 ? ' object is' : ' objects are') + ' new, the others are reused.' : i === 4 ? 'Nothing happened, and there was no error either. Only the name "state" pointed elsewhere.' : 'Nothing changed, so it is the same state object. Nothing is drawn.'; } catch (e) { words = 'Error: ' + e.message + '. The state stays as it was.'; } show(old); });
          $('.im-reset').addEventListener('click', reset); reset();
        },
        read: 'Run the first line twice. The second time, nothing is new. The real Immer can do much more, but the idea is this one.'
      },
      {
        title: 'Two taps, two kinds of protection',
        intro: 'Lund answers slowly, Malmo quickly. Tap on Lund, and then quickly on Malmo. Try it without and with protection.',
        markup: `<div class="demo-controls"><button type="button" class="tk-lund">Lund (slow)</button><button type="button" class="tk-malmo">Malmo (quick)</button><button type="button" class="tk-send">We can drive</button><label><input type="checkbox" class="tk-guard"> compare the requestId</label><label><input type="checkbox" class="tk-cond"> condition</label></div>
          <div class="demo-stage"><p>On the screen: <b class="tk-town">nothing yet</b>. The server received <b class="tk-count">0</b> sent lists.</p><ol class="tk-log"></ol></div><p class="demo-readout tk-read" aria-live="polite"></p>`,
        css: '.tk-log{margin:8px 0 0;padding-left:28px;max-height:220px;overflow:auto;font-family:monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s); let state = { town: null, id: null, wanted: null, sending: 0, sent: 0 }, n = 0, log = [];
          const say = t => G.put($('.tk-read'), t);
          function note(t) { log = [...log, t].slice(-10); G.put($('.tk-log'), ...log.map(x => G.el('li', {}, x))); G.put($('.tk-town'), state.town || 'nothing yet'); G.put($('.tk-count'), String(state.sent)); }
          function load(town, ms) { const id = 'r' + (++n); state.id = id; state.wanted = town; note('loadList/pending ' + town + ' (' + id + ')'); say('Waiting for ' + town + '.');
            setTimeout(() => { const late = state.id !== id; if (late && $('.tk-guard').checked) { note('loadList/fulfilled ' + town + ' (' + id + '), ignored'); say(town + ' was too late, and ' + state.wanted + ' stays.'); return; } state.town = town; note('loadList/fulfilled ' + town + ' (' + id + ')'); say(town === state.wanted ? town + ' is on the screen, as chosen.' : 'Wrong: you chose ' + state.wanted + ', and ' + town + ' is on the screen.'); }, ms); }
          $('.tk-lund').addEventListener('click', () => load('Lund', 1600)); $('.tk-malmo').addEventListener('click', () => load('Malmo', 400));
          $('.tk-send').addEventListener('click', () => { if (state.sending && $('.tk-cond').checked) { say('Already sending. The second tap did nothing, and there is no action in the log.'); return; } state.sending++; state.sent++; note('sendList/pending'); say(state.sending > 1 ? 'The same list is on its way ' + state.sending + ' times.' : 'Sending.'); setTimeout(() => { state.sending--; note('sendList/fulfilled'); if (!state.sending) say('Sent. The server has received ' + state.sent + ' in all.'); }, 900); });
          say('Nothing has been tapped yet.');
        },
        read: 'Look at the log: with the requestId, the late action still comes, but it changes nothing. With condition there is not even an action.'
      }
    ],
    mistakes: [
      { wrong: '"In Redux Toolkit one may change the state."', right: 'One changes a draft, and Immer builds a new state.' },
      { wrong: 'An arrow without braces: state => state.order.push(id).', right: 'Write braces, otherwise you change and return.' },
      { wrong: 'state = action.payload', right: 'return action.payload' },
      { wrong: 'try { await dispatch(sendList()) } catch …', right: 'It never throws. Use .unwrap(), or look into the state.' },
      { wrong: 'isLoading, isError and isDone side by side.', right: 'One status with four words.' },
      { wrong: 'A Date, a Map or a promise in the state.', right: 'Text and numbers. The watcher in development warns about it.' },
      { wrong: 'A thunk for each list that is loaded.', right: 'For server data mostly RTK Query.' }
    ],
    say: [
      'Redux Toolkit is the official way to write Redux. A slice holds the name, the start and the changes, and makes the reducer and the action creators out of them.',
      'In the reducer I write on a draft from Immer. It builds a new state and reuses what did not change. I change the draft or return something new, never both.',
      'createAsyncThunk sends pending and then fulfilled or rejected. Its promise never throws, for this there is unwrap. Against double taps I use condition, and against late answers the requestId.',
      'For loading and caching server data I would take RTK Query, and thunks for sequences with decisions.'
    ],
    follow: [
      ['How does Immer work inside?', 'It hands the reducer a proxy, a stand-in for the object. Reading goes through to the original. At the first write, a shallow copy of this one object is made, and its parents are marked as changed. At the end, Immer takes the copies where there are any, and the originals everywhere else. In addition it freezes the result, so a later secret change throws an error. That is why one cannot use a draft after the reducer: the stand-in is switched off then.'],
      ['Why should the state be serialisable?', 'Because the whole benefit of Redux hangs on it. Jumping back in the DevTools, storing the state, sending it from the server to the browser, a log for a bug report: everything goes through text. A Date becomes a text on the way and does not come back as a Date. A promise becomes nothing at all. If something really has to stay outside, like a connection, it belongs in a middleware or in the extraArgument.'],
      ['How do you update the screen before the server has answered?', 'In pending I already make the change and keep what was there before, by the requestId. In rejected I put it back. With one item this is simple. With several changes at the same time it becomes difficult, because putting back the first must not destroy the second. RTK Query has patches for that, which can be undone one by one. So I would do it there, and first ask whether the wait is noticeable at all.'],
      ['What is the difference between reducers and extraReducers?', 'For what is in reducers, the slice creates an action creator too. These are its own events. In extraReducers it only listens: to thunks, to actions of other slices, to something like "signed out", at which everybody has to empty themselves. There, no new action creators come into being. With addMatcher one can also catch a whole group, for example all actions that end in rejected.'],
      ['Would you still choose Redux today for a new project?', 'Not automatically. First I would put server data into a cache such as RTK Query or TanStack Query, and what one page needs into useState. If after that there is much left that many places change together, and if I want to be able to retrace what happened, Redux Toolkit is a good choice. For three values and a theme, the context or a small store is enough. I would decide by what is left, and not at the beginning.']
    ],
    quiz: [
      ['Which three things does createSlice create out of your description?', 'The reducer, the action creators and the types of the actions, such as packing/packed.'],
      ['After draft.items.whale.packed = true: which objects are new?', 'The state, items and whale. The order and the lamp are reused.'],
      ['Why does state => state.order.push(id) throw an error?', 'push changes the draft, and the arrow returns the new length at the same time.'],
      ['Which actions does a thunk send if condition returns false?', 'None at all.'],
      ['dispatch(sendList()) fails. What does the await give you?', 'The rejected action. It does not throw, only unwrap() does.'],
      ['How do you prevent an old answer from winning?', 'Note the requestId in pending, and compare it in fulfilled and rejected.'],
      ['Where does nanoid() belong, and why?', 'In prepare or in the thunk, because a reducer must give the same for the same input.']
    ],
    takeaways: [
      'One area, one slice.',
      'You write on a draft.',
      'Change or return, never both.',
      'Unchanged parts stay the same objects.',
      'Begun, worked, failed: three actions.',
      'dispatch does not throw, unwrap does.',
      'condition against twice, requestId against late.',
      'Server data belongs in a cache.'
    ],
    related: ['redux-flow', 'redux-selectors', 'redux-middleware', 'rtk-query-vs-tanstack-query', 'choosing-state-management'],
    staff: [
      'One event, one action, several listeners.',
      'Move the copy of the server out first.',
      'Bring over old code piece by piece.',
      'Decide about Redux by what is left.'
    ],
    sources: [
      ['Redux Toolkit: createSlice', 'https://redux-toolkit.js.org/api/createSlice'],
      ['Redux Toolkit: createAsyncThunk', 'https://redux-toolkit.js.org/api/createAsyncThunk'],
      ['Redux Toolkit: configureStore', 'https://redux-toolkit.js.org/api/configureStore'],
      ['Redux Toolkit: Writing reducers with Immer', 'https://redux-toolkit.js.org/usage/immer-reducers'],
      ['Redux: Why Redux Toolkit is how to use Redux today', 'https://redux.js.org/introduction/why-rtk-is-redux-today'],
      ['Redux: Writing tests', 'https://redux.js.org/usage/writing-tests'],
      ['Immer: Pitfalls', 'https://immerjs.github.io/immer/pitfalls']
    ],
    portal: {
      good: [
        'createSlice: name + initialState + reducers → reducer, action creators, types. The state in a reducer is an Immer draft: change it OR return a new value; unchanged parts keep their identity. Random ids go in prepare. configureStore adds thunk, DevTools and (dev only) mutation + serialisability checks.',
        'createAsyncThunk: pending → fulfilled/rejected; the promise never throws, use .unwrap(). rejectWithValue for reasons, condition against double taps (no action at all), requestId in pending to ignore late answers, abort() + signal. For server data prefer RTK Query.'
      ],
      code: { lang: 'js', tags: ['redux', 'redux toolkit', 'async'], src: "export const sendList = createAsyncThunk('packing/sendList',\n  async (_, { getState, extra, signal, rejectWithValue }) => {\n    const res = await extra.api.send(getState().packing, signal);\n    return res.ok ? res.at : rejectWithValue({ code: res.code, missing: res.missing });\n  },\n  { condition: (_, { getState }) => getState().packing.sending.status !== 'running' });   // double tap: nothing\n\nconst packing = createSlice({\n  name: 'packing',\n  initialState: { order: [], items: {}, loadId: null, sending: { status: 'idle' } },\n  reducers: {\n    packed(state, { payload: id }) { state.items[id].packed = true; },                    // a draft\n    added: { prepare: name => ({ payload: { id: nanoid(), name, packed: false } }),\n             reducer(state, { payload }) { state.items[payload.id] = payload; state.order.push(payload.id); } },\n  },\n  extraReducers: b => b\n    .addCase(loadList.pending, (s, { meta }) => { s.loadId = meta.requestId; })\n    .addCase(loadList.fulfilled, (s, { payload, meta }) => { if (s.loadId === meta.requestId) s.items = payload; })\n    .addCase(sendList.pending, s => { s.sending = { status: 'running' }; })\n    .addCase(sendList.fulfilled, (s, { payload }) => { s.sending = { status: 'done', at: payload }; })\n    .addCase(sendList.rejected, (s, { payload }) => { s.sending = { status: 'failed', error: payload ?? { code: 'network' } }; }),\n});\n// const at = await dispatch(sendList()).unwrap();   // throws the reason; without unwrap it never throws" }
    }
  });
})();
