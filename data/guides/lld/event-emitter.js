(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the four listeners of cart:finish (state each), what is on the right, a note.
  const fr = (states, right, rk, note) => `${T(12, 22, 'the copy for this emit', S)}${[['times', 'the clock'], ['prints', 'the printer'], ['shows', 'the board'], ['cheers', 'the loudspeaker']].map(([, n], i) => { const [t, c] = { wait: ['waiting', gr], now: ['running', ye], done: ['done', ok], bad: ['failed', bad], gone: ['signed off', no], none: ['not in it', no] }[states[i]]; return B(12 + i * 176, 32, 168, 58, c, [n, 'd-bold'], [t, 'd-small']); }).join('')}${B(12, 108, 696, 38, rk, [right, 'd-small'])}${T(12, 178, note)}`;

  registerGuide('event-emitter', {
    schema: 2,
    id: 'event-emitter', track: 'lld', order: 1, level: 'Medium',
    title: 'Design an event emitter',
    concepts: ['low-level design', 'events', 'observer pattern', 'memory leaks'],
    verified: '2026-12-26',
    goal: 'At a soapbox race, home-made carts roll down the hill. When one crosses the line, the board has to show the time, a printer prints the certificate, and the loudspeaker cheers. One day the printer runs out of paper, and the board stays dark. Pernille, an invented developer, has to design the piece in between. By the end of this guide you will be able to do this in an interview: which questions you ask first, which rules you choose, why the first version of nearly everybody has four mistakes, and when you should not build an event emitter at all.',
    question: ['Design an event emitter for our app. Other teams will use it.'],
    ask: [
      'Which **questions** do you ask before you write?',
      'What happens if a listener **throws**?',
      'What applies if the list **changes** while it is being called?',
      'In which **order** do the listeners hear two events, if one triggers the other?',
      'How do you prevent it from **leaking**?'
    ],
    plain: 'Somebody calls out: "Cart 7 is at the bottom!" Whoever is interested has put their name on a list beforehand. The one who calls does not know them. The design consists of deciding what happens if one of them stumbles, leaves or joins just at that moment.',
    expects: [
      'That you ask first: may the same function be there twice, does the order count, what happens with errors?',
      'A sensible structure: `Map` of names, and in it one entry for **each** signing-on.',
      'A clear rule for changes during the call.',
      'That one broken listener does not silence the others, and that its error does not vanish.',
      'A way of signing off that nobody can forget.',
      'Types: which event brings what?',
      'That you know what the platform already has, and where a direct call is better.'
    ],
    words: [
      ['Low-level design', 'The design inside one part: its functions, data and rules.'],
      ['Event', 'Something that has happened, with a name.'],
      ['Listener', 'A function that is called when it happens.'],
      ['To emit', 'To announce that it has happened.'],
      ['Observer pattern', 'One keeps a list, the others put themselves on it.'],
      ['Coupling', 'How much two parts have to know about each other.'],
      ['Entry', 'One signing-on in the list, with everything that belongs to it.'],
      ['Copy for the call', 'The list as it was at the moment of the emit.'],
      ['Isolation', 'The mistake of one does not reach the others.'],
      ['Nested event', 'One that is emitted by a listener of another.'],
      ['AbortSignal', 'A signal that ends many things at once.'],
      ['Memory leak', 'Something is kept that nobody needs any more.'],
      ['EventTarget', 'The emitter that browsers and Node bring along.'],
      ['Payload', 'The data that an event carries.']
    ],
    prereqs: [
      ['custom-event-emitter', 'writing on, off, once and emit line by line'],
      ['js-objects-arrays', 'Map, Set and arrays'],
      ['ts-basics', 'reading simple types']
    ],
    analogy: {
      title: 'the notice on the swing door',
      paras: [
        'In a restaurant kitchen, the cook calls: "Table four is ready!" The cook does not know who carries it out, and does not have to. Whoever is on duty hears it. This works well as long as there are rules. If one waiter drops a tray, the others carry on. Whoever goes home signs off, otherwise the cook will one day be calling to people who retired long ago. And whoever begins at eight is not made to run for the calls of half past seven.',
        'But nobody would think of calling into the kitchen: "Somebody bring me the salt!" and then waiting. If you need an **answer**, you go to one particular person and ask. This is the border between an event and a call.'
      ]
    },
    figures: [
      {
        id: 'coupling', viewBox: '0 0 720 214', title: 'Who knows whom?',
        desc: 'On the left the timing gate calls the board, the printer and the loudspeaker directly, three arrows, it has to know all of them. On the right the gate only knows the hub; board, printer and loudspeaker know the hub too, but nobody knows each other.',
        caption: 'On the right you can add a fourth without touching the gate. The price: nowhere does it say any more **who** hears it.',
        svg: `${T(12, 22, 'direct calls', 'd-bold')}${B(12, 86, 90, 44, ye, ['gate', 'd-bold'])}${['board', 'printer', 'loudspeaker'].map((s, i) => B(210, 36 + i * 54, 120, 42, gr, [s, 'd-small']) + A(`M106 ${96 + i * 12} L206 ${57 + i * 54}`)).join('')}<path class="d-line d-dash" d="M356 14 V204"/>
          ${T(376, 22, 'with a hub', 'd-bold')}${B(376, 86, 80, 44, ye, ['gate', 'd-bold'])}${A('M460 108 H484')}${B(490, 80, 70, 56, bl, ['hub', 'd-bold'])}${['board', 'printer', 'loudspeaker'].map((s, i) => B(606, 36 + i * 54, 104, 42, gr, [s, 'd-small']) + `<path class="d-line d-dash" d="M602 ${57 + i * 54} L564 ${96 + i * 12}"/>`).join('')}${T(376, 206, 'dashed: has signed on', S)}`
      },
      {
        id: 'entry', viewBox: '0 0 720 230', title: 'What lies in the list?',
        desc: 'Left: Map from name to a Set of functions. Board and phone both hand in the function beep, but in a Set it is there only once. If the board signs off, the phone hears nothing any more. Right: Map from name to a Set of entries. Each signing-on is an entry of its own, so the phone stays.',
        caption: 'A set of **functions** forgets that there were two. So an entry of its own for each one who signs on.',
        svg: `${T(12, 22, 'Set of functions', 'd-bold')}${B(12, 34, 150, 36, gr, ['board: on(beep)', M])}${B(180, 34, 150, 36, gr, ['phone: on(beep)', M])}${A('M87 74 L150 104')}${A('M255 74 L192 104')}${B(96, 110, 150, 40, bad, ['beep', 'd-bold'])}${T(12, 180, 'board signs off:', 'd-small')}${T(12, 200, 'the phone hears nothing any more', 'd-bold')}<path class="d-line d-dash" d="M356 14 V216"/>
          ${T(376, 22, 'Set of entries', 'd-bold')}${B(376, 34, 150, 36, gr, ['board: on(beep)', M])}${B(546, 34, 150, 36, gr, ['phone: on(beep)', M])}${A('M451 74 V104')}${A('M621 74 V104')}${B(376, 110, 150, 40, no, ['beep, live: false', M])}${B(546, 110, 150, 40, ok, ['beep, live: true', M])}${T(376, 180, 'board signs off:', 'd-small')}${T(376, 200, 'the phone still hears it', 'd-bold')}`
      },
      {
        id: 'order', viewBox: '0 0 720 230', title: 'An event inside another one',
        desc: 'Above, without order: finish begins, the first listener emits record, all listeners of record run, and only then the rest of finish. The board shows new record before it shows the time. Below, ordered: finish runs to its end, then record.',
        caption: 'Above, the board shows "New record!" **before** the time. In our run it was exactly like that.',
        svg: `${T(12, 22, 'as usual: at once, in the middle', 'd-bold')}${B(12, 32, 500, 56, ye)}${T(24, 52, 'finish', 'd-small d-bold')}${B(90, 40, 100, 40, gr, ['clock', 'd-small'])}${B(200, 40, 176, 40, bl, ['record: board', 'd-small'])}${B(386, 40, 116, 40, gr, ['board: 39 s', 'd-small'])}<path class="d-line d-dash" d="M12 110 H708"/>
          ${T(12, 138, 'ordered: one after the other', 'd-bold')}${B(12, 148, 330, 56, ye)}${T(24, 168, 'finish', 'd-small d-bold')}${B(90, 156, 100, 40, gr, ['clock', 'd-small'])}${B(200, 156, 130, 40, gr, ['board: 39 s', 'd-small'])}${A('M348 176 H374')}${B(380, 148, 200, 56, bl)}${T(392, 168, 'record', 'd-small d-bold')}${B(460, 156, 110, 40, gr, ['board', 'd-small'])}${T(12, 224, 'time runs from left to right', S)}`
      },
      {
        id: 'leak', viewBox: '0 0 720 176', title: '200 panels that were closed long ago',
        desc: 'Three bars of the measured memory: at the start 8 megabytes, after 200 panels that signed off 8 megabytes with 0 listeners, after 200 panels that forgot it 169 megabytes with 200 listeners.',
        caption: 'Measured with Node 24. The listener holds the panel, and the hub holds the listener. So nobody can tidy up.',
        svg: `${[['at the start', 8, '8 MB', gr], ['200 panels, signed off', 8, '8 MB, 0 listeners', ok], ['200 panels, forgotten', 169, '169 MB, 200 listeners', bad]].map(([t, n, l, f], i) => T(12, 34 + i * 50, t, 'd-small') + B(200, 12 + i * 50, n * 1.9, 34, f) + T(212 + n * 1.9, 35 + i * 50, l, 'd-small')).join('')}`
      },
      {
        id: 'when', viewBox: '0 0 720 214', title: 'Event, call or state?',
        desc: 'Three columns. Event: something has happened, any number may listen, nobody answers. Call: I need an answer or something must be done, exactly one. State: the current value matters, also for those who come late.',
        caption: 'Most event emitters that become a burden were meant to be one of the two on the **right**.',
        svg: `${[['event', 'it has happened', 'none, one or many hear it', 'nobody answers', '"cart 7 is down"', ok], ['call', 'I need something', 'exactly one', 'gives an answer', '"what is its time?"', bl], ['state', 'the present value', 'also for latecomers', 'one can read it', '"in the lead: cart 7"', ye]].map(([a, b, c, d, e, f], i) => B(12 + i * 236, 12, 224, 186, f) + T(124 + i * 236, 40, a, 'd-bold d-mid') + [b, c, d].map((s, k) => T(124 + i * 236, 74 + k * 28, s, 'd-small d-mid')).join('') + T(124 + i * 236, 176, e, S + ' d-mid')).join('')}`
      }
    ],
    steppers: [{
      id: 'emit', viewBox: '0 0 720 192', title: 'Cart 7 crosses the line, and everything goes wrong at once',
      desc: 'Seven frames with four listeners: clock, printer, board, loudspeaker. A copy is made. The clock runs. The printer fails, its error is reported. The board shows the time and signs off the loudspeaker. The loudspeaker is therefore not called. A camera that signed on in the middle hears only the next cart.',
      svg: `<g class="step-frame" data-caption="Step 1: emit makes a copy of the list. From here on it is clear who can be called.">${fr(['wait', 'wait', 'wait', 'wait'], 'emit("cart:finish", { cart: 7, seconds: 39 })', bl, 'Four entries, in the order in which they signed on.')}</g>
        <g class="step-frame" data-caption="Step 2: the clock is called. Everything happens now, and not later.">${fr(['now', 'wait', 'wait', 'wait'], 'the clock notes 39 seconds', gr, 'Whoever is slow holds up all the others. So a listener should be short.')}</g>
        <g class="step-frame" data-caption="Step 3: the printer throws an error. It is caught and reported, and it goes on.">${fr(['done', 'bad', 'wait', 'wait'], 'onError(Error: no paper, { name: "cart:finish" })', bad, 'With the first version of most people, it would be over here.')}</g>
        <g class="step-frame" data-caption="Step 4: the board shows the time. It does not notice the trouble of the printer.">${fr(['done', 'bad', 'now', 'wait'], 'board: cart 7, 39 seconds', ok, 'This is isolation: one try for each listener.')}</g>
        <g class="step-frame" data-caption="Step 5: the board signs off the loudspeaker, because the neighbours want quiet from now on.">${fr(['done', 'bad', 'done', 'gone'], 'offLoudspeaker()', ye, 'It is still in the copy, but its entry says live: false.')}</g>
        <g class="step-frame" data-caption="Step 6: the loudspeaker is skipped. Signed off means signed off, from this moment.">${fr(['done', 'bad', 'done', 'gone'], 'not called any more', gr, 'With a copy of functions alone, it would still cheer once.')}</g>
        <g class="step-frame" data-caption="Step 7: in the meantime a camera has signed on. It hears the next cart, and not this one.">${fr(['done', 'bad', 'done', 'gone'], 'count("cart:finish") is now 4 again: clock, printer, board, camera', bl, 'Otherwise a listener that signs on others could go on for ever.')}</g>`
    }],
    bigPicture: [
      'The code fits on half a page, and interviewers know that. So with this task they do not want to see whether you can write `forEach`. They want to see whether you notice that **others** will use it, and that each unclear rule will one day be somebody\'s bug.',
      'So speak first about the purpose. Parts that do not have to know each other should be able to hear about something. The gate does not know the printer, and the printer can be removed without touching the gate.',
      { figure: 'coupling' },
      'If you still need the writing itself, line by line, take the guide about the custom event emitter first. Here it is about the **decisions**.'
    ],
    stepsIntro: [
      'First come the questions, then the data, then the four situations in which it becomes difficult. At the end stands the question whether we need it at all.'
    ],
    steps: [
      {
        title: 'ask five questions, and write down the answers',
        body: [
          'May the same function be there twice? In which order are they called? What happens if one throws? What applies to those who come or go during the call? And how long does the emitter live, compared with those who listen?',
          'If the interviewer says "You decide", decide aloud and with a reason: "Twice is allowed, because two parts may use the same helper. In the order of signing on, but I will not **promise** it, because otherwise people begin to rely on it."',
          'Three minutes for this are well spent. It is the part that is judged.'
        ]
      },
      {
        title: 'choose the data so that mistakes have no place',
        body: [
          'A `Map` from the name to the listeners, and not an object. With an ordinary object, the event "constructor" is already occupied. We tried it, and the first version broke with a TypeError.',
          { figure: 'entry' },
          'And in the list there are **entries**, not functions. An entry knows its function, whether it is still valid, and how it is signed off. So two parts can hand in the same function, and each one signs off only itself.',
          'An empty list is deleted. Otherwise, with names such as `cart:7:finish`, thousands of empty lists remain.'
        ]
      },
      {
        title: 'set a rule for the moment of the call',
        body: [
          { stepper: 'emit' },
          'Our rule in two sentences: whoever signs on during a call is told about the next one. Whoever signs off is not called any more, from that moment on.',
          'For the first half you need the copy. Without it, a listener that signs on another one never comes to an end: we stopped the simple version after 1,000 rounds. For the second half you need `live` in the entry.',
          'With `once` the order counts too: **first** sign off, then call. Otherwise it is called twice if it triggers the same event itself.'
        ]
      },
      {
        title: 'keep errors apart, but never swallow them',
        body: [
          'A `try` around each single listener. The board must not go dark because the printer has no paper.',
          'But where does the error go? An empty `catch` is the worst choice, because then the printer is broken for three weeks and nobody knows. We hand it to `onError`, together with the name of the event and the function. And if nobody has given an `onError`, it is thrown again a moment later, so that it appears in the console and in the error monitoring.',
          'Node does it differently: there, the first error ends the call and reaches the one who emitted. Say that you know this. For an app with several teams, separate is better, because the gate can do nothing about the printer.'
        ]
      },
      {
        title: 'think about events inside events',
        body: [
          { figure: 'order' },
          'The clock hears "finish", notices a record and emits "record". This runs **at once**, in the middle of the first event. So the board shows the record before the time. Nobody has made a mistake, and still it looks wrong.',
          'With `ordered: true`, the second event waits until the first has reached everybody. This is easier to understand, but `emit` can now come back before the event has been delivered.',
          'And two events that trigger each other go round in circles for ever, in both ways. A limit is no solution there. Draw arrows: which event leads to which? There must be no circle in the picture.'
        ]
      },
      {
        title: 'make forgetting difficult',
        body: [
          { figure: 'leak' },
          '`on` returns a function for signing off. This suits React, because an effect can return exactly this. If a part has ten listeners, an `AbortSignal` is nicer: hand it in with each one, and a single `abort()` ends all of them.',
          'And give the emitter a `count`. With it, you can check in a test that after closing there are as many as before opening. This one line finds more leaks than any tool.',
          'If someone suggests a `WeakRef`: better not. Then a listener can disappear although it is still wanted, only because nobody else holds on to its function.'
        ]
      },
      {
        title: 'give the names types, and stop in time',
        body: [
          'With TypeScript, one list says which event brings which data. A misspelt name, a missing value or a wrong field is then red in the editor. Without it, a wrong name is the quietest mistake of all: nothing happens.',
          { figure: 'when' },
          'And now the question that shows experience: is it an event at all? If you need an **answer**, call a function. If latecomers have to know the **present** value, take a store. If parent and child are talking in React, a prop is enough.',
          'Also mention `EventTarget`. It is in every browser and in Node, knows `once` and `signal`, and separates errors. It only lacks the types, and the data is hidden in `event.detail`.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Four that already exist' },
      { table: { title: 'Compared with ours', head: ['', 'ours', 'EventTarget', 'EventEmitter of Node'], rows: [['the same function twice', 'counts twice', 'counts once', 'counts twice'], ['one throws', 'the others go on', 'the others go on', 'the call stops'], ['signs off during the call', 'not called any more', 'not called any more', 'still called once'], ['signing off with a signal', 'yes', 'yes', 'with `events.once` and `events.on`'], ['types for the data', 'yes', 'by hand', 'in the types for Node']], note: 'The event "error" has a special role in Node: without a listener, it throws.' } },
      { callout: { kind: 'staff', paras: ['Interviewers like to ask: "And with wildcards, such as `cart:*`?" Ask what for. Mostly it is for logging, and for this one function that sees **everything** is enough. Real patterns cost time with each emit, and nobody can find out any more by searching who reacts to `cart:finish`. A good answer is allowed to be: "I would leave that out until somebody needs it."'] } }
    ],
    staffIntro: 'Building an emitter takes an afternoon. Living with one in a big app takes years, and there the questions are different ones.',
    staffPoints: [
      { title: 'Treat events like a public interface', body: [
        'As soon as another team listens to `cart:finish`, you can no longer simply rename it. So keep one file with all the names, their data, who emits them and who is responsible. New fields may be added, old ones may not disappear without notice. And name events in the past: `finished`, and not `showBoard`. An event that gives an order is a call in disguise, and the sender will soon rely on somebody obeying.'
      ] },
      { title: 'Give people back their arrow', body: [
        'With direct calls, the editor finds everybody who uses something. With events this thread is cut. So make up for it: names as constants or types, so that searching works again. And a switch for development that writes each event into the console, with its data and the listeners that were called. If you ever wondered for an hour why something happens "by itself", you know what this is worth.'
      ] },
      { title: 'No hub for everything', body: [
        'One big emitter for the whole app is convenient, and after two years nobody understands it. Better several small ones, each beside the part to which it belongs: `race.on(…)`, `sound.on(…)`. Then it is clear who may emit, namely only the owner. Hand out just `on`, and keep `emit` for yourself. That is a single line, and it prevents a stranger from announcing in your name that a cart has arrived.'
      ] },
      { title: 'Between separately built parts', body: [
        'If the board and the gate are built separately and only meet in the browser, each of them could bring its own copy of the hub. Then nobody hears anybody. In this case use what both have in any case: `window` with a CustomEvent, or a BroadcastChannel if it has to go across tabs. Agree on a prefix and a version number for the data. And expect that the other side may be a week older than you.'
      ] }
    ],
    walks: [
      { label: 'naive.js: how nearly everybody begins', lang: 'js',
        code: `// The version that most people write first. Four mistakes are in it.
export class Naive {
  lists = {};
  on(name, fn) { (this.lists[name] ??= new Set()).add(fn); return () => this.lists[name].delete(fn); }
  emit(name, data) { this.lists[name]?.forEach(fn => fn(data)); }
}`,
        notes: [
          'Six lines and four mistakes: the same function, an error, signing on during the call, and the name "constructor".',
          'Begin with it all the same, and say yourself where it breaks. This makes a better impression than long silence.'
        ] },
      { label: 'hub.ts: with all the rules', lang: 'ts',
        code: `type Options = { once?: boolean; signal?: AbortSignal };
type Entry = { fn: (data: any) => void; off: () => void; live: boolean; once: boolean };
type Place = { name: string; fn: Function };

// Who throws an error away hides it. So by default it is thrown again a moment later, for all to see.
const later = (error: unknown, _place: Place) => { setTimeout(() => { throw error; }); };

export function createHub<Events extends Record<string, unknown>>({ onError = later, ordered = false } = {}) {
  const lists = new Map<string, Set<Entry>>();              // a Map, so that an event may be called "constructor"
  const waiting: Array<() => void> = [];
  let busy = false;

  function on<N extends keyof Events & string>(name: N, fn: (data: Events[N]) => void, { once = false, signal }: Options = {}) {
    if (signal?.aborted) return () => {};
    const list = lists.get(name) ?? lists.set(name, new Set()).get(name)!;
    const entry: Entry = {
      fn, once, live: true,
      off() {
        if (!entry.live) return;                            // calling it twice does no harm
        entry.live = false; list.delete(entry);
        signal?.removeEventListener('abort', entry.off);
        if (!list.size && lists.get(name) === list) lists.delete(name);
      },
    };
    list.add(entry); signal?.addEventListener('abort', entry.off, { once: true });
    return entry.off;
  }

  function tell(name: string, data: unknown) {
    for (const entry of [...(lists.get(name) ?? [])]) {     // a copy: whoever comes now is told next time
      if (!entry.live) continue;                            // whoever has just gone is not told any more
      if (entry.once) entry.off();                          // first take off, then call
      try { entry.fn(data); } catch (error) { onError(error, { name, fn: entry.fn }); }
    }
  }

  function emit<N extends keyof Events & string>(name: N, data: Events[N]) {
    if (!ordered) return tell(name, data);
    waiting.push(() => tell(name, data));                   // one event after the other, never one inside another
    if (busy) return;
    busy = true;
    try { while (waiting.length) waiting.shift()!(); } finally { busy = false; }
  }

  return { on, emit, count: (name?: keyof Events & string) => name ? lists.get(name)?.size ?? 0 : [...lists.values()].reduce((n, l) => n + l.size, 0) };
}`,
        notes: [
          '`[...list]` and `live` belong together: the one for those who come, the other for those who go.',
          '`off` also removes itself from the signal. Otherwise a long-lived signal collects old listeners.',
          'Whoever wants to protect `emit` returns `{ on }` to the outside and keeps the rest.'
        ] },
      { label: 'race.ts: a record, and a printer without paper', lang: 'ts',
        code: `import { createHub } from './hub.ts';

export type RaceEvents = {
  'cart:start': { cart: string; at: number };
  'cart:finish': { cart: string; seconds: number };
  'record': { cart: string; seconds: number };
};

const hub = createHub<RaceEvents>({ onError: (e, { name }) => console.log(\`   (a listener of \${name} failed: \${(e as Error).message})\`) });
let best = 41;
hub.on('cart:finish', ({ cart, seconds }) => { if (seconds < best) { best = seconds; hub.emit('record', { cart, seconds }); } });
hub.on('cart:finish', () => { throw new Error('no paper'); });                    // the printer for the certificates
hub.on('cart:finish', ({ cart, seconds }) => console.log(\`board: \${cart}, \${seconds} s\`));
hub.on('record', ({ cart }) => console.log(\`board: NEW RECORD for \${cart}\`));
console.log('as usual, an event inside another:'); hub.emit('cart:finish', { cart: 'Bathtub', seconds: 39 });

const calm = createHub<RaceEvents>({ ordered: true });
calm.on('cart:finish', d => calm.emit('record', d));
calm.on('cart:finish', ({ cart }) => console.log(\`board: \${cart}\`)); calm.on('record', ({ cart }) => console.log(\`board: NEW RECORD for \${cart}\`));
console.log('ordered, one after the other:'); calm.emit('cart:finish', { cart: 'Bathtub', seconds: 39 });`,
        notes: [
          'The best time stood at 41 seconds, and the bathtub needed 39.',
          'The clock was the first to sign on. That is why its "record" slips in before the board.'
        ] },
      { label: 'What it printed', lang: 'text',
        code: `as usual, an event inside another:
board: NEW RECORD for Bathtub
   (a listener of cart:finish failed: no paper)
board: Bathtub, 39 s
ordered, one after the other:
board: Bathtub
board: NEW RECORD for Bathtub`,
        notes: ['Node 24, which runs TypeScript files directly by leaving out the types.'] },
      { label: 'types.ts: three mistakes that are found while writing', lang: 'ts',
        code: `import { createHub } from './hub.ts';
import type { RaceEvents } from './race.ts';
const hub = createHub<RaceEvents>();
hub.emit('cart:finish', { cart: 'Bathtub', seconds: 39 });
// @ts-expect-error the name is spelt wrongly
hub.emit('cart:finsh', { cart: 'Bathtub', seconds: 39 });
// @ts-expect-error seconds is missing
hub.emit('cart:finish', { cart: 'Bathtub' });
// @ts-expect-error a start has no seconds
hub.on('cart:start', data => data.seconds);`,
        notes: [
          'Checked with TypeScript 7.1.2 and `strict`. `@ts-expect-error` itself becomes an error if the line below is fine, so this is a test for types.'
        ] },
      { label: 'hub.test.js: both versions in the same situations', lang: 'js',
        code: `import { test, expect, vi } from 'vitest';
import { createHub } from './hub.ts';
import { Naive } from './naive.js';

test('mistake 1: two parts hand in the same function, one leaves, both are gone', () => {
  const beep = vi.fn(), n = new Naive(), a = n.on('x', beep); n.on('x', beep); a(); n.emit('x'); expect(beep).toHaveBeenCalledTimes(0);
  const h = createHub(), b = h.on('x', beep); h.on('x', beep); b(); h.emit('x'); expect(beep).toHaveBeenCalledTimes(1);
});
test('mistake 2: one throws, and the others hear nothing', () => {
  const last = vi.fn(), bad = () => { throw new Error('no paper'); }, n = new Naive(); n.on('x', bad); n.on('x', last);
  expect(() => n.emit('x')).toThrow('no paper'); expect(last).not.toHaveBeenCalled();
  const onError = vi.fn(), h = createHub({ onError }); h.on('x', bad); h.on('x', last); h.emit('x');
  expect(last).toHaveBeenCalledTimes(1); expect(onError.mock.calls[0][1]).toEqual({ name: 'x', fn: bad });
});
test('mistake 3: a listener that signs on another one is never finished', () => {
  const n = new Naive(); let calls = 0; const again = () => { if (++calls > 1000) throw new Error('endless'); n.on('x', () => again()); }; n.on('x', () => again()); expect(() => n.emit('x')).toThrow('endless');
  const h = createHub(); let k = 0; const more = () => { k++; h.on('x', () => more()); }; h.on('x', () => more()); h.emit('x'); expect(k).toBe(1); h.emit('x'); expect(k).toBe(3);
});
test('mistake 4: an event called constructor', () => {
  expect(() => new Naive().on('constructor', () => {})).toThrow(TypeError);
  const f = vi.fn(), h = createHub(); h.on('constructor', f); h.emit('constructor', 1); expect(f).toHaveBeenCalledWith(1);
});
test('whoever is signed off during the call is not called any more', () => {
  const h = createHub(), b = vi.fn(); let off; h.on('x', () => off()); off = h.on('x', b); h.emit('x'); expect(b).not.toHaveBeenCalled(); expect(h.count('x')).toBe(1);
});
test('once stays once, also if it triggers the same event again', () => {
  const h = createHub(); let n = 0; h.on('x', () => { n++; h.emit('x'); }, { once: true }); h.emit('x'); expect(n).toBe(1); expect(h.count()).toBe(0);
});
test('one signal ends everything, and leaves nothing behind', () => {
  const h = createHub(), c = new AbortController(), f = vi.fn(), remove = vi.spyOn(c.signal, 'removeEventListener');
  h.on('a', f, { signal: c.signal }); h.on('b', f, { signal: c.signal }); const off = h.on('b', f, { signal: c.signal }); off(); off(); expect(remove).toHaveBeenCalledTimes(1);
  c.abort(); h.emit('a'); h.emit('b'); expect(f).not.toHaveBeenCalled(); expect(h.count()).toBe(0); h.on('a', f, { signal: c.signal }); expect(h.count()).toBe(0);
});
test('ordered: first everybody hears A, then everybody hears B', () => {
  for (const [ordered, want] of [[false, 'A1 B2 A2'], [true, 'A1 A2 B2']]) {
    const h = createHub({ ordered }), log = []; h.on('A', () => { log.push('A1'); h.emit('B'); }); h.on('A', () => log.push('A2')); h.on('B', () => log.push('B2')); h.emit('A'); expect(log.join(' ')).toBe(want);
  }
});
test('by default an error is thrown again later', () => {
  vi.useFakeTimers(); const h = createHub(); h.on('x', () => { throw new Error('seen'); }); expect(() => h.emit('x')).not.toThrow(); expect(() => vi.runAllTimers()).toThrow('seen'); vi.useRealTimers();
});
test('what the browser brings along: EventTarget', () => {
  const t = new EventTarget(), f = vi.fn(), c = new AbortController(); t.addEventListener('x', f, { signal: c.signal }); t.addEventListener('x', f, { signal: c.signal });
  t.dispatchEvent(new CustomEvent('x', { detail: 5 })); expect(f).toHaveBeenCalledTimes(1); expect(f.mock.calls[0][0].detail).toBe(5); c.abort(); t.dispatchEvent(new CustomEvent('x')); expect(f).toHaveBeenCalledTimes(1);
});`,
        notes: [
          'All 10 passed with Vitest 5.1.2. The first four show the mistake of the simple version, and then the same thing with ours.'
        ] }
    ],
    demos: [
      {
        title: 'One of them stumbles',
        intro: 'Let a cart finish and see who hears it. Choose the version and decide what goes wrong.',
        markup: `<div class="demo-controls"><label>Version <select class="hb-kind"><option value="naive">simple</option><option value="hub">with rules</option></select></label><label><input type="checkbox" class="hb-paper"> the printer has no paper</label><label><input type="checkbox" class="hb-quiet"> the board signs off the loudspeaker</label><button type="button" class="hb-go">A cart finishes</button></div>
          <div class="demo-stage"><ol class="hb-log"></ol></div><p class="demo-readout hb-read" aria-live="polite"></p>`,
        css: '.hb-log{margin:0;padding-left:28px;min-height:7em}',
        js(root, G) {
          const $ = s => root.querySelector(s); let cart = 0;
          function make(rules, onError) {
            let list = [];
            return { on(fn) { const e = { fn, live: true }; list = [...list, e]; return () => { e.live = false; list = list.filter(x => x !== e); }; }, emit(d) { for (const e of list) { if (rules) { if (!e.live) continue; try { e.fn(d); } catch (err) { onError(err); } } else e.fn(d); } } };
          }
          $('.hb-go').addEventListener('click', () => {
            cart++; const log = [], rules = $('.hb-kind').value === 'hub', hub = make(rules, e => log.push('reported: ' + e.message)); let offLoud = () => {};
            hub.on(d => log.push('clock: notes ' + d.s + ' seconds'));
            hub.on(() => { if ($('.hb-paper').checked) throw new Error('no paper'); log.push('printer: certificate'); });
            hub.on(d => { log.push('board: cart ' + d.cart + ', ' + d.s + ' seconds'); if ($('.hb-quiet').checked) offLoud(); });
            offLoud = hub.on(() => log.push('loudspeaker: hooray!'));
            let fell = '';
            try { hub.emit({ cart, s: 38 + cart % 7 }); } catch (e) { fell = e.message; log.push('stopped: ' + e.message); }
            G.put($('.hb-log'), ...log.map(t => G.el('li', {}, t)));
            const cheer = log.some(t => t.startsWith('loud'));
            G.put($('.hb-read'), 'Cart ' + cart + ': ' + (fell ? 'the board stayed dark and nobody cheered, and the gate got the error of the printer.' : $('.hb-quiet').checked && cheer ? 'the loudspeaker cheered, although it had already been signed off.' : $('.hb-paper').checked ? 'only the certificate is missing, and the error was reported.' : 'everybody who should hear it heard it.'));
          });
          G.put($('.hb-read'), 'No cart is on its way yet.');
        },
        read: 'Try the simple version with an empty printer, and then the same with rules. Afterwards tick only the second box.'
      },
      {
        title: 'Event, call or state?',
        intro: 'Seven wishes from the race. Which tool fits?',
        markup: `<div class="demo-stage"><div class="ev-rows"></div></div><p class="demo-readout ev-read" aria-live="polite"></p>`,
        css: '.ev-rows{display:grid;gap:6px}.ev-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;border:1px solid #8791a7;border-radius:8px;padding:5px 10px}.ev-row small{grid-column:1/-1}.ev-row.ev-yes{border-color:#34d399}.ev-row.ev-no{border-color:#f87171}:root[data-theme="light"] .ev-row.ev-yes{border-color:#047857}:root[data-theme="light"] .ev-row.ev-no{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const T = [['A cart has crossed the line', 'e', 'It has happened, and any number may hear it.'], ['Work out the prize for a time', 'c', 'You need an answer, from exactly one place.'], ['Who is in the lead at the moment?', 's', 'Somebody who switches on the screen later has to know it too.'], ['Save the time, and it must not get lost', 'c', 'You have to know whether it worked. An event gives no answer.'], ['Count for the statistics how many carts have started', 'e', 'The race does not care whether anybody is counting.'], ['A button in a child tells its parent that it was pressed', 'p', 'In React, a function as a prop is enough.'], ['Light or dark on all boards', 's', 'The present value counts, and not the moment of the change.']];
          const O = [['', 'choose'], ['e', 'event'], ['c', 'call'], ['s', 'state'], ['p', 'prop']];
          const rows = T.map(([t, right, why]) => { const sel = G.el('select', { 'aria-label': 'Which tool: ' + t }, ...O.map(([v, w]) => G.el('option', { value: v }, w))), note = G.el('small', {}), row = G.el('div', { class: 'ev-row' }, G.el('span', {}, t), sel, note); sel.addEventListener('change', () => { row.classList.toggle('ev-yes', sel.value === right); row.classList.toggle('ev-no', !!sel.value && sel.value !== right); G.put(note, !sel.value ? '' : sel.value === right ? why : 'Not quite. Does anybody need an answer? And what about those who come later?'); tell(); }); return { row, sel, right }; });
          function tell() { const n = rows.filter(r => r.sel.value === r.right).length; G.put($('.ev-read'), n + ' of 7 fit.' + (n === 7 ? ' Only two of seven are really events.' : '')); }
          G.put($('.ev-rows'), ...rows.map(r => r.row)); tell();
        },
        read: 'Look at how few of them are events. In real apps, this list is often the reverse of what is in the code.'
      }
    ],
    mistakes: [
      { wrong: 'Writing at once, without a question.', right: 'Twice? Order? Errors? Coming and going? How long does it live?' },
      { wrong: 'A Set of functions.', right: 'One entry for each signing-on.' },
      { wrong: 'Going through the real list during the call.', right: 'Through a copy, and look at live.' },
      { wrong: 'catch {}', right: 'Report it: which event, which listener.' },
      { wrong: 'showBoard as the name of an event.', right: 'cart:finish. An event says what has happened.' },
      { wrong: 'Waiting for the answer of an event.', right: 'Then it is a call.' },
      { wrong: 'One hub for the whole app, and everybody may emit.', right: 'Small ones, and only the owner emits.' }
    ],
    say: [
      'First I would clarify: may the same function be there twice, is the order promised, what happens if one throws, what applies during a call, and who lives longer?',
      'I take a Map from the name to entries. Each signing-on is an entry of its own with a flag. I emit over a copy, so newcomers wait for the next event, and whoever has signed off is skipped.',
      'Each listener has its own try. Errors go to a handler with the name of the event, and if there is none, they are thrown again later. They are never swallowed.',
      'For signing off there is a returned function and an AbortSignal. And I would ask whether it is an event at all, or a call or state.'
    ],
    follow: [
      ['How would you support listeners that are asynchronous?', 'I would leave emit as it is and not wait for them. But a rejected promise would then go past my try, so I look whether something with catch comes back, and pass its error on to onError. If somebody wants to know when all of them are finished, I add a second function, emitAndWait, with allSettled. I would not change emit itself: a function that sometimes waits and sometimes does not is a trap for everybody who uses it.'],
      ['How do you make sure that one listener comes before another?', 'I first ask why. If B needs something that A has done, then this is a dependency, and it should be visible: A emits an event of its own when it has finished, or one function calls both. Priorities as numbers work for a while. Then somebody writes 100, the next one 1000, and nobody knows any more why. If it really has to be, as with plugins, then named phases: before, during, after.'],
      ['How fast is it, and does that matter?', 'With each emit the list is copied, so the cost grows with the number of listeners. For clicks and finished carts nobody notices. With 60 events a second for a mouse and hundreds of listeners, I would measure. Then one can keep the copy until the list changes, because lists change far less often than they are read. But mostly the time is in the listeners themselves, and there no emitter in the world helps.'],
      ['What would you test?', 'The rules, and not the lines. The same function twice, and one signs off. One throws, and the next one is still called. Signing on and off during a call. Once that triggers itself. A signal that ends several. And the count: open, close, as many as before. For the types I would add a file with expected errors. With these seven or eight tests, somebody else could rewrite the whole inside, and that is what they are there for.'],
      ['When have you regretted using events?', 'Answer honestly here, for example like this: "For a form with several steps, we used events between the steps. After a few months, there were eleven of them, and to understand what happens when somebody presses Next, one had to search the whole project. We replaced it with one function that contained the order from top to bottom. It was longer, and everybody understood it." If you have not experienced it, say how you would notice it: nobody can draw any more what leads to what.']
    ],
    quiz: [
      ['Why entries, and not functions, in the list?', 'Because two parts can hand in the same function, and each may sign off only itself.'],
      ['Why does emit go through a copy?', 'So that those who sign on during the call are told about the next event, and it cannot go on for ever.'],
      ['Why is the copy alone not enough?', 'Somebody who has just been signed off is still in it. The flag live prevents the call.'],
      ['Where does an error go if nobody has given an onError?', 'It is thrown again a moment later, so that the console and the monitoring see it.'],
      ['The clock emits "record" while "finish" is still running. What does the board show first?', 'The record. Only with the ordered version comes the time first.'],
      ['How much memory did the 200 forgotten panels hold?', 'About 160 MB. The hub held the listeners, and these held the panels.'],
      ['How do you recognise that you need a call and not an event?', 'You need an answer, or it must not get lost.']
    ],
    takeaways: [
      'First the rules, then the code.',
      'One entry for each signing-on.',
      'A copy for those who come.',
      'A flag for those who go.',
      'One falls, the others go on.',
      'Never swallow an error.',
      'Signing off must be easier than forgetting.',
      'Past tense: it has happened.'
    ],
    related: ['custom-event-emitter', 'plugin-pipeline', 'state-store-design', 'solid-patterns', 'cancellation-abort-backpressure'],
    staff: [
      'One file with all names, data and owners.',
      'Hand out on, and keep emit.',
      'A switch that writes down each event.',
      'Several small hubs, not one big one.'
    ],
    sources: [
      ['MDN: EventTarget', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget'],
      ['MDN: EventTarget.addEventListener()', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['MDN: AbortSignal', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal'],
      ['Node.js: Events', 'https://nodejs.org/api/events.html'],
      ['DOM Standard: Dispatching events', 'https://dom.spec.whatwg.org/#dispatching-events'],
      ['Refactoring.Guru: Observer', 'https://refactoring.guru/design-patterns/observer']
    ],
    portal: {
      good: [
        'Ask first: same function twice? order? errors? changes during emit? who lives longer? Map name → Set of ENTRIES {fn, live, off}: a Set of functions loses the second signing-on. Emit over a copy (newcomers wait), skip live=false (leavers are silent at once), once = off first, then call.',
        'try per listener, onError with event name, otherwise rethrow later; never swallow. Nested events run in the middle (record before time) unless queued. on() returns off, AbortSignal ends many, count() finds leaks. Need an answer → call; need the present value → store.'
      ],
      code: { lang: 'ts', tags: ['low-level design', 'events', 'observer pattern'], src: "export function createHub<E extends Record<string, unknown>>({ onError = (e: unknown) => { setTimeout(() => { throw e; }); } } = {}) {\n  type Entry = { fn: (d: any) => void; live: boolean; once: boolean; off: () => void };\n  const lists = new Map<string, Set<Entry>>();\n  function on<N extends keyof E & string>(name: N, fn: (d: E[N]) => void,\n    { once = false, signal }: { once?: boolean; signal?: AbortSignal } = {}) {\n    if (signal?.aborted) return () => {};\n    const list = lists.get(name) ?? lists.set(name, new Set()).get(name)!;\n    const entry: Entry = { fn, once, live: true, off() {\n      if (!entry.live) return;\n      entry.live = false; list.delete(entry); signal?.removeEventListener('abort', entry.off);\n      if (!list.size && lists.get(name) === list) lists.delete(name);\n    } };\n    list.add(entry); signal?.addEventListener('abort', entry.off, { once: true });\n    return entry.off;\n  }\n  function emit<N extends keyof E & string>(name: N, data: E[N]) {\n    for (const entry of [...(lists.get(name) ?? [])]) {        // a copy: newcomers hear the next one\n      if (!entry.live) continue;                               // leavers hear nothing any more\n      if (entry.once) entry.off();\n      try { entry.fn(data); } catch (e) { onError(e); }        // one falls, the others go on\n    }\n  }\n  return { on, emit, count: (n: keyof E & string) => lists.get(n)?.size ?? 0 };\n}" }
    }
  });
})();
