(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('toast-notification-system', {
    schema: 3,
    id: 'toast-notification-system',
    track: 'machine',
    order: 24,
    level: 'Hard',
    title: 'Toast Notification System (queue, pause-on-hover, live regions)',
    concepts: ['react', 'context', 'timers', 'accessibility', 'live regions', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '60 min', needs: ['Call it from anywhere', 'Queue with a maximum', 'Pauses on hover and focus', 'Announced without stealing focus'], hints: ['Keep the list of messages and their timers in a store outside React, so that every file can add one.', 'Store why the timers wait in a `Set`: mouse, focus, hidden tab. The timers run only while the set is empty.', 'Put the live regions on the page from the start. A region that is added together with its text is often not announced.'] },
    goal: 'After this guide you can build small messages that any code can send, that wait while somebody is reading, and that a screen reader reads out.',
    ask: ['How many may be visible at the same time?', 'Do errors disappear by themselves as well?', 'Are there buttons in them, such as "Undo"?', 'Must they be callable from code outside of React?'],
    plain: 'After saving, "Saved" appears at the bottom and disappears after five seconds. Simple? Then twenty come at once. Somebody is reading, and it disappears in the middle of the sentence. Somebody with a screen reader notices nothing. And an error that vanishes by itself was never seen by anyone. What belongs to it?',
    start: {
      know: 'You know `setTimeout` and a store, that is an object that holds state and informs listeners.',
      need: 'A toast has two sides: a **list with clocks** and a **picture** of it. The list belongs outside of React. Then every piece of code can send something. And all clocks can be stopped together while somebody is reading.'
    },
    words: [
      ['Toast', 'A small message that appears and goes away.'], ['Store', 'Holds the list and tells listeners.'], ['useSyncExternalStore', 'Connects React with something outside.'], ['Queue', 'Those that still have to wait.'], ['Hold', 'A reason to stop the clocks.'], ['Live region', 'An area whose changes are read out.'], ['role="status"', 'Read out politely, when there is a pause.'], ['role="alert"', 'Read out at once.'], ['Snapshot', 'The state at this moment, as an unchanged object.'], ['Undo', 'Take the action back.'],
      ['Swipe to dismiss', 'Pushing a message away with the finger.'],
      ['Promise toast', 'One message that follows a task: running, done, failed.']
    ],
    big: [
      { figure: 'parts' },
      { ordered: ['The list outside of React.', 'At most three, the rest waits.', 'Clocks that can pause.', 'Reasons in a set.', 'Reading out.', 'Undo with the keyboard, and duplicates.'] }
    ],
    lesson: [
      {
        title: 'The list outside of React',
        body: [
          { word: ['Toast', 'You want to write everywhere `toast(\'Saved\')`: in a component, in a helper, in the code that catches errors. A hook could not do this.'] },
          { word: ['Store', 'So a small object outside: a list, a function to add, listeners:'] },
          { play: { id: 'store', title: 'Try it: the core', js: "let list = [], id = 0;\nconst listeners = new Set();\nconst tell = () => listeners.forEach(f => f());\n\nconst toast = (text, options = {}) => { list = [...list, { id: ++id, text, ...options }]; tell(); return id; };\nconst dismiss = which => { list = list.filter(t => t.id !== which); tell(); };\n\nlisteners.add(() => console.log('drawn:', list.map(t => t.text)));      // later: React\nconst first = toast('Saved');\ntoast('Copied');\ndismiss(first);", task: 'Why `list = [...list, …]` and not `list.push(…)`? Think of the next word.' } },
          { word: ['Snapshot', 'React compares: is it still the same object? With `push` it would be, and nothing would be drawn.'] },
          { word: ['useSyncExternalStore', 'The bridge: "This is how you listen, this is how you read."'] },
          { code: { label: 'in React', lang: 'jsx', src: "const toasts = useSyncExternalStore(store.subscribe, store.getShown);" } },
          { think: { q: 'Would Context not do as well?', a: 'Within components yes. But an error handler for requests is no component. With the store both work.' } }
        ]
      },
      {
        title: 'At most three',
        body: [
          { word: ['Queue', 'If twenty come, nobody can read them. Show three, the others wait until there is room.'] },
          'Two rules belong to it:',
          { ordered: ['The clock of a message starts only when it is **visible**. Otherwise the fourth has already expired while waiting.', '**Errors** stay until somebody closes them. They do not count towards the three. Otherwise three errors would block everything after them for ever.'] },
          { play: { id: 'shown', title: 'Try it: who is visible?', js: "const MAX = 3;\nconst stays = t => t.ms === Infinity;\nconst shown = list => {\n  const timed = list.filter(t => !stays(t)).slice(0, MAX);\n  return list.filter(t => stays(t) || timed.includes(t)).map(t => t.text);\n};\nconst ms = 5000;\nconst list = [{ text: 'A', ms }, { text: 'Error 1', ms: Infinity }, { text: 'B', ms }, { text: 'C', ms }, { text: 'D', ms }];\nconsole.log(shown(list));\nconsole.log(shown(list.filter(t => t.text !== 'A')));", task: 'Let errors count as well (`list.slice(0, 3)`) and put three errors at the front. What happens to A?' } },
          { think: { q: 'Somebody writes `setTimeout(remove, Infinity)` for errors. What happens?', a: 'It is removed **at once**: `Infinity` becomes 0. For those that stay, set no clock at all.' } }
        ]
      },
      {
        title: 'One message for a whole task',
        body: [
          'Somebody saves a file. First "Saving …", then "Saved". With two separate toasts, the first one disappears and a second one pops up. That flickers, and two messages lie on top of each other.',
          { word: ['Promise toast', '**One** entry that changes: "Saving …", then "Saved" or "That did not work". It keeps its `id` and its place.'] },
          { play: { id: 'promise', title: 'Try it: the entry changes', task: 'Let the second task fail with another text. Where does the text come from?', js: "let list = [], id = 0;\nconst show = () => console.log(list.map(t => `[${t.id} ${t.kind}] ${t.text}`).join('  ') || '(empty)');\nconst add = t => { list = [...list, { id: ++id, ...t }]; show(); return id; };\nconst update = (key, change) => { list = list.map(t => t.id === key ? { ...t, ...change } : t); show(); };\n\nfunction follow(promise, { loading, success, error }) {\n  const key = add({ kind: 'loading', text: loading });        // no clock while it is running\n  promise.then(\n    value => update(key, { kind: 'status', text: success(value) }),   // from now on 5 seconds\n    reason => update(key, { kind: 'error', text: error(reason) }),    // errors stay\n  );\n  return promise;                                             // the caller can still wait for it\n}\nconst texts = { loading: 'Saving …', success: n => n + ' saved', error: e => 'Not saved: ' + e.message };\nfollow(Promise.resolve('report.pdf'), texts);\nfollow(Promise.reject(new Error('no connection')), texts).catch(() => {});" } },
          'Four details that make the difference:',
          { ordered: ['While it is running there is **no** clock. The time begins only with the result.', 'It returns the promise, so that the caller can go on: `await follow(save(), …)`.', 'If the task takes less than about half a second, do not show "Saving …" at all. Otherwise it only flickers.', 'A screen reader gets "Saving …" and "Saved" in the area with `role="status"`, and an error in the one with `role="alert"`.'] },
          'What if somebody closes the message while it is still running? Then `update` finds no entry with this id and does nothing. For a success this is fine. But an **error** must appear again, because otherwise nobody learns of it.',
          { think: { q: 'Somebody saves the same file three times quickly. Three messages?', a: 'Better one. Give it a key such as `save-7`, and let a newer task take over the entry. An answer of an older task is then ignored.' } }
        ]
      },
      {
        title: 'Clocks that can pause',
        body: [
          'If the mouse is on a message, somebody is reading. The clock should stand still and later go on with the **rest**.',
          'A `setTimeout` cannot be paused. So: remember when it started, clear it, and calculate the rest.',
          { play: { id: 'clock', title: 'Try it: a clock with a rest', wait: 900, js: "function createClock(ms, done) {\n  let left = ms, since = null, timer;\n  return {\n    start() { if (since !== null) return; since = Date.now(); timer = setTimeout(done, left); },\n    stop() { if (since === null) return; clearTimeout(timer); left -= Date.now() - since; since = null; },\n    left: () => Math.round(left / 50) * 50,\n  };\n}\nconst begin = Date.now();\nconst clock = createClock(300, () => console.log('gone after about', Math.round((Date.now() - begin) / 100) * 100, 'ms'));\nclock.start();\nsetTimeout(() => { clock.stop(); console.log('mouse on it, left:', clock.left()); }, 100);\nsetTimeout(() => { console.log('mouse away'); clock.start(); }, 400);", task: 'Remove the first check in `stop`, and call `stop` twice. What does the clock then calculate with?' } },
          { stepper: 'pause' },
          'And pause **all** visible ones, not only the one under the mouse. Otherwise the upper ones disappear, the list slides, and somebody presses the wrong button.',
          { think: { q: 'How long should a message without a pause be visible?', a: 'At least 5 seconds, longer with longer texts. As a rule of thumb: one second per ten characters, but never under five.' } }
        ]
      },
      {
        title: 'Push it away with the finger',
        body: [
          'On a phone, people push a message aside. This is a known movement, and it can be added without changing the store: at the end, only `remove(id)` is called.',
          { word: ['Swipe to dismiss', 'Press, pull sideways, let go. Far enough or fast enough: gone. Otherwise the message slides back.'] },
          { lines: { title: 'three events', lang: 'jsx', rows: [
            ['<li', 'One message.'],
            ["  onPointerDown={e => { start.current = { x: e.clientX, time: e.timeStamp }; hold('swipe'); }}", 'Remember the beginning. The clocks stand still while a finger is on it.'],
            ['  onPointerMove={e => { if (start.current) pull(e.clientX - start.current.x); }}', 'Let the message follow the finger.'],
            ['  onPointerUp={e => finish(e.clientX - start.current.x, e.timeStamp - start.current.time)}', 'Decide: away or back.'],
            ['  onPointerCancel={() => finish(0, 1)}', 'The browser has taken the finger, for example for scrolling: back.'],
            ["  style={{ touchAction: 'pan-y' }}", 'Downwards the browser may scroll. Sideways belongs to us.'],
            ['>', 'The text and the buttons follow.']
          ] } },
          'While pulling, do not store the distance in the state of React. It changes 60 times per second. Write it directly into the style: `element.style.transform`.',
          { play: { id: 'away', title: 'Try it: far or fast', task: 'A message at the bottom left should only go to the left. What do you change?', js: "function decide(dx, ms, width = 320) {\n  const share = Math.abs(dx) / width;                    // how much of its own width?\n  const speed = Math.abs(dx) / ms;                       // pixels per millisecond\n  if (share > 0.4 || (Math.abs(dx) > 20 && speed > 0.5)) return dx > 0 ? 'away to the right' : 'away to the left';\n  return 'slides back';\n}\n// While pulling it becomes paler: one sees that something will happen.\nconst opacity = (dx, width = 320) => Math.max(0.2, 1 - Math.abs(dx) / width).toFixed(2);\n\nconsole.log('150 px, slowly:', decide(150, 900), '| opacity at the end', opacity(150));\nconsole.log('60 px, slowly: ', decide(60, 900), '| opacity at the end', opacity(60));\nconsole.log('60 px, quickly:', decide(-60, 80));" } },
          { callout: { kind: 'warn', title: 'Never the only way', paras: ['Pulling is not possible with a keyboard, and hard for some hands. The button "Close" always stays. That is the rule WCAG 2.5.7: everything that needs dragging must also work with a single press.'] } },
          'And think of the buttons in the message. Somebody presses "Undo" and moves the finger by three pixels. This is a press and no swipe. So begin to pull only after about 10 pixels.',
          { think: { q: 'Should pushing away an "Order deleted. Undo" also mean "do not undo"?', a: 'Yes. The message is closed, and the action stays. But nothing may happen that would not have happened after waiting.' } }
        ]
      },
      {
        title: 'Reasons in a set',
        body: [
          { word: ['Hold', 'There are several reasons to wait: the mouse is on it, the focus is in it, the tab is in the background. They can overlap.'] },
          'With `pause()` and `resume()` something goes wrong. The mouse goes away while the focus is still in it, and the clock runs again. Therefore collect the reasons in a `Set`:',
          { play: { id: 'holds', title: 'Try it: overlapping reasons', js: "const holds = new Set();\nconst state = () => (holds.size ? 'stands still' : 'runs').padEnd(12) + ' reasons: ' + ([...holds].join(', ') || 'none');\nconst hold = why => { holds.add(why); console.log('+', why.padEnd(6), state()); };\nconst release = why => { holds.delete(why); console.log('-', why.padEnd(6), state()); };\n\nhold('mouse');\nhold('focus');\nrelease('mouse');      // the focus is still in it\nrelease('focus');", task: 'What would happen with a simple `paused = true / false` at the third line?' } },
          'The rule is then one sentence: **the clocks run if the set is empty.**',
          { think: { q: 'Why should the clocks stand still if the tab is in the background?', a: 'Nobody is looking. If the person comes back after a minute, the message would otherwise long be gone.' } }
        ]
      },
      {
        title: 'Reading out',
        body: [
          'A toast must **never** take the focus. Somebody may be typing right now. It must be read out nevertheless:',
          { word: ['Live region', 'An area of which the screen reader reads out every change, without the focus moving.'] },
          { word: ['role="status"', 'For ordinary messages. Read out when there is a pause.'] },
          { word: ['role="alert"', 'For errors. Interrupts at once.'] },
          { lines: { title: 'Three rules', lang: 'jsx', rows: [
            ['<div role="status" className="sr-only">{…}</div>', 'It must be in the page **from the beginning**, empty. If it comes together with the text, many read nothing.'],
            ['only the text', 'Not the buttons. Otherwise one hears "Saved, Undo, button, Close, button".'],
            ['two regions', 'One polite, one for errors.']
          ] } },
          { demo: 0 },
          { think: { q: 'Why not `role="alert"` for everything, so that nobody misses anything?', a: 'Each one would interrupt the reading. After the third "Saved" in the middle of a sentence one switches it off.' } }
        ]
      },
      {
        title: 'Undo, and duplicates',
        body: [
          { word: ['Undo', 'A button in the message. With the mouse it is easy. With the keyboard one would have to go through the whole page to get there. So offer a key (often F8) that jumps to the messages.'] },
          'If the button is pressed, the message disappears together with the focus. Remember where it was before, and put it back.',
          'And if the same message comes ten times ("No connection")? Do not show ten of them. Count: "No connection (10)", and start the clock anew.',
          { demo: 1 },
          { think: { q: 'With "Deleted. Undo": when does the server really delete?', a: 'Two ways: only when the message has gone (but then closing the tab must be thought of), or at once, and Undo restores it. The second one is safer.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Making them disappear softly', body: [
        'Mark the entry with `leaving: true`, and remove it after 200 ms with an ordinary timer. Do not rely on `transitionend`: the event does not come if the tab is hidden or movement is switched off.'
      ] },
      { title: 'Above an open dialog', body: [
        'An open modal lies in the top layer, and the rest of the page is inert. A toast below it is neither visible nor read out. Show it with `popover="manual"` in the top layer, or report in the dialog itself.'
      ] },
      { title: 'Testing', body: [
        'The store is ordinary code. With fake timers (`vi.useFakeTimers()`) one tests waiting and pausing in milliseconds, without a page.'
      ] },
      { title: 'When not a toast?', body: [
        'If the message belongs to a field, write it at the field. If one must decide something, a dialog. A toast is for "by the way".'
      ] }
    ],
    walk: [
      'The whole store. It knows nothing of React:',
      { code: { label: 'toast-store.js', lang: 'jsx', src: "export function createToastStore({ max = 3 } = {}) {\n  let list = [], shown = [], id = 0;\n  const listeners = new Set(), holds = new Set();\n  const stays = t => t.ms === Infinity;\n\n  function update(next) {\n    list = next;\n    const timed = list.filter(t => !stays(t)).slice(0, max);\n    shown = list.filter(t => stays(t) || timed.includes(t));\n    for (const t of list) {\n      const run = timed.includes(t) && holds.size === 0;\n      const c = t.clock;\n      if (run && c.since === null) {\n        c.since = Date.now();\n        c.timer = setTimeout(() => dismiss(t.id), c.left);\n      } else if (!run && c.since !== null) {\n        clearTimeout(c.timer);\n        c.left -= Date.now() - c.since;\n        c.since = null;\n      }\n    }\n    for (const tell of listeners) tell();\n  }\n\n  function toast(text, { type = 'status', ms = type === 'alert' ? Infinity : 5000, action } = {}) {\n    const same = list.find(t => t.text === text && t.type === type);\n    if (same) {\n      clearTimeout(same.clock.timer);\n      const again = { ...same, count: same.count + 1, clock: { left: ms, since: null } };\n      update(list.map(t => t === same ? again : t));\n      return same.id;\n    }\n    update([...list, { id: ++id, text, type, ms, action, count: 1, clock: { left: ms, since: null } }]);\n    return id;\n  }\n\n  function dismiss(which) {\n    clearTimeout(list.find(t => t.id === which)?.clock.timer);\n    update(list.filter(t => t.id !== which));\n  }\n\n  return {\n    toast, dismiss,\n    hold(why) { holds.add(why); update(list); },\n    release(why) { holds.delete(why); update(list); },\n    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },\n    getShown: () => shown,\n  };\n}" } },
      'And the picture of it:',
      { code: { label: 'Toaster.jsx', lang: 'jsx', src: "import { useEffect, useRef, useSyncExternalStore } from 'react';\n\nexport function Toaster({ store }) {\n  const shown = useSyncExternalStore(store.subscribe, store.getShown);\n  const area = useRef(null);\n  const before = useRef(null);\n\n  useEffect(() => {\n    const jump = e => { if (e.key === 'F8') { before.current = document.activeElement; area.current.focus(); } };\n    const look = () => document.hidden ? store.hold('hidden') : store.release('hidden');\n    document.addEventListener('keydown', jump);\n    document.addEventListener('visibilitychange', look);\n    return () => { document.removeEventListener('keydown', jump); document.removeEventListener('visibilitychange', look); };\n  }, [store]);\n\n  function finish(t, run) {\n    run?.();\n    store.dismiss(t.id);\n    store.release('focus');                       // the button disappears, no blur will come\n    before.current?.focus();\n  }\n  const last = type => shown.findLast(t => t.type === type)?.text ?? '';\n\n  return (\n    <>\n      <div role=\"status\" className=\"sr-only\">{last('status')}</div>\n      <div role=\"alert\" className=\"sr-only\">{last('alert')}</div>\n      <section\n        ref={area} tabIndex={-1} aria-label=\"Messages (F8)\"\n        onPointerEnter={() => store.hold('mouse')} onPointerLeave={() => store.release('mouse')}\n        onFocus={() => store.hold('focus')} onBlur={() => store.release('focus')}\n      >\n        {shown.map(t => (\n          <div key={t.id} className={'toast ' + t.type}>\n            <span>{t.text}{t.count > 1 && ` (${t.count})`}</span>\n            {t.action && <button onClick={() => finish(t, t.action.run)}>{t.action.label}</button>}\n            <button aria-label={'Close: ' + t.text} onClick={() => finish(t)}>x</button>\n          </div>\n        ))}\n      </section>\n    </>\n  );\n}" } },
      { lines: { title: 'The core in one sentence each', lang: 'js', rows: [
        ['timed', 'The first three that have a clock.'],
        ['run', 'It may run if it is visible and nobody is holding.'],
        ['since === null', 'The clock stands still. So one never starts or stops twice.'],
        ['update', 'The only place where something changes. After each change, all clocks are put right.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Each toast has its own `setTimeout` in an effect.', right: 'Then nobody can stop all of them. Clocks belong in the store.' },
      { wrong: '`pause()` for the mouse and `pause()` for the focus.', right: 'Collect the reasons in a set.' },
      { wrong: '`setTimeout(remove, Infinity)`.', right: 'Fires at once. No clock for messages that stay.' },
      { wrong: 'Creating the live region with the first message.', right: 'It must be there from the beginning, empty.' },
      { wrong: 'Giving the toast the focus so that it is noticed.', right: 'Read it out, and offer a key.' },
      { wrong: 'Two toasts for one task: "Saving …" and "Saved".', right: 'One entry that changes its text and its kind. It keeps its place.' }
    ],
    say: [
      'I divide it: a store with list and clocks, a component that draws it, and two live regions with only the text. The store lies outside of React, so any code can call `toast`.',
      'Three with a clock are visible. The clock starts only when one is visible. Errors stay until somebody closes them, and do not count.',
      'For pausing I keep a set of reasons: mouse, focus, hidden tab. The clocks run only if it is empty, and always all together.',
      'The focus stays where it is. F8 jumps to the messages, and after pressing a button the focus goes back.'
    ],
    follow: [
      ['Would you take a library?', 'For real work gladly, if it can do live regions, pausing and the keyboard. I would test exactly these three.'],
      ['Where on the screen?', 'Below or above in the middle on phones, in a corner on large screens. Never over important buttons, and not over the keyboard of the phone.'],
      ['How does it work on the server?', '`useSyncExternalStore` needs a third function there that returns an empty list. It must always be the same one, not a new `[]` each time.'],
      ['What if the texts come from the server?', 'Show them as text, never as HTML.'],
      ['How do you show a task that takes some time?', 'One toast that follows the promise: loading without a clock, then success with 5 seconds, or an error that stays.'],
      ['How do you build swipe to dismiss?', 'Pointer events, `touch-action: pan-y`, the movement directly in the style. Far or fast enough means `remove(id)`. The close button always stays.']
    ],
    quiz: [
      ['Why does the list lie outside of React?', 'So that any code can send a message.'],
      ['When does the clock start?', 'When the message becomes visible.'],
      ['Why do errors not count towards the three?', 'Otherwise three of them block the queue.'],
      ['When do the clocks run?', 'If the set of reasons is empty.'],
      ['Which role for "Saved"?', '`status`.'],
      ['Does a toast take the focus?', 'Never.'],
      ['When does the clock of a promise toast start?', 'When the result is there. As long as the task is running, the message stays.']
    ],
    takeaways: [
      'Store outside, picture inside.',
      'Three visible, errors stay.',
      'One set of reasons stops all clocks.',
      'Read out, do not take the focus.',
      'Count the same ones.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 180', title: 'One list, two outputs',
        desc: 'Any code calls toast; store with list and clocks; outputs picture and live region.',
        caption: 'The eyes get the picture, the screen reader only the text.',
        svg: `${B(2, 24, 100, 40, 'f-grey', 'component')}${B(4, 110, 96, 40, 'f-grey', 'helper')}${A('M100 44 L128 74')}${A('M100 130 L128 104')}${B(132, 56, 100, 64, 'f-blue', 'store', 'list, clocks')}${A('M232 74 L256 46')}${A('M232 102 L256 130')}${B(260, 20, 94, 46, 'f-green', 'picture', 'at most 3')}${B(260, 108, 94, 46, 'f-yellow', 'live region', 'only text')}${T(50, 94, 'toast(…)', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'pause', viewBox: '0 0 360 140', title: 'A clock with a rest',
        desc: '5 s; after 2 s mouse on; rest 3; mouse away; runs 3.',
        svg: frames([[5, 'runs', 'f-blue', 'The message appears. Five seconds.'], [3, 'stands still', 'f-yellow', 'After two seconds the mouse comes. Three are left, and they are remembered.'], [3, 'stands still', 'f-yellow', 'It is read for a whole minute. Still three.'], [3, 'runs', 'f-blue', 'The mouse goes away. It goes on with the three seconds, not from the beginning.'], [0, 'gone', 'f-grey', 'Finished.']].map(([n, s, c, t]) => [t, `<rect class="f-grey" x="30" y="30" width="300" height="34" rx="6"/>${n ? `<rect class="${c}" x="30" y="30" width="${n * 60}" height="34" rx="6"/>` : ''}${T(180, 100, n + ' s left: ' + s, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Send messages',
        intro: 'Send five quickly. Then put the mouse on one of them.',
        markup: `<div class="demo-controls"><button type="button" class="tm-s">Saved</button><button type="button" class="tm-n">New message</button><button type="button" class="tm-e">Error</button></div><div class="demo-stage"><ul class="tm-l"></ul></div><p class="demo-readout tm-r" aria-live="polite"></p>`,
        css: `.tm-l{list-style:none;padding:0;margin:0;min-height:150px;display:grid;gap:6px;align-content:start}.tm-l li{display:flex;gap:8px;justify-content:space-between;align-items:center;border:1px solid var(--line);border-radius:6px;padding:4px 10px;background:var(--card)}.tm-l li.err{border-color:var(--bad)}`,
        js(root, G) {
          const $ = s => root.querySelector(s); let list = [], id = 0, held = false; const vis = () => { const t = list.filter(x => !x.err).slice(0, 3); return list.filter(x => x.err || t.includes(x)); };
          function draw() { const v = vis(); $('.tm-l').replaceChildren(...v.map(x => { const li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button'); if (x.err) li.className = 'err'; s.textContent = x.t + (x.n > 1 ? ' (' + x.n + ')' : '') + (x.err ? '' : ' · ' + Math.ceil(x.left) + ' s'); b.type = 'button'; b.textContent = 'x'; b.setAttribute('aria-label', 'Close: ' + x.t); b.addEventListener('click', () => { list = list.filter(y => y !== x); draw(); }); li.append(s, b); return li; })); G.put($('.tm-r'), (list.length - v.length) + ' waiting. ' + (held ? 'All clocks stand still.' : 'Clocks run.')); }
          function add(t, err) { const s = list.find(x => x.t === t); if (s) { s.n++; s.left = 5; } else list.push({ t, err, n: 1, left: 5 }); draw(); }
          $('.tm-s').addEventListener('click', () => add('Saved')); $('.tm-n').addEventListener('click', () => add('Message ' + ++id)); $('.tm-e').addEventListener('click', () => add('No connection', true));
          $('.tm-l').addEventListener('pointerenter', () => { held = true; draw(); }); $('.tm-l').addEventListener('pointerleave', () => { held = false; draw(); });
          const iv = setInterval(() => { if (!root.isConnected) return clearInterval(iv); if (held || !list.length) return; const v = vis().filter(x => !x.err); if (!v.length) return; for (const x of v) x.left -= .5; list = list.filter(x => x.err || x.left > 0); draw(); }, 500); draw();
        },
        read: 'Press "Saved" several times: it counts. And errors remain until you close them.'
      },
      {
        title: 'Which kind of message?',
        intro: 'What do you take for this case?',
        markup: `<div class="demo-stage"><b class="wk-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Toast, polite</button><button type="button" data-a="1">Toast that stays (alert)</button><button type="button" data-a="2">Text at the field</button><button type="button" data-a="3">Dialog</button><button type="button" class="wk-n">Next</button></div><p class="demo-readout wk-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Toast, polite. ', 'Toast that stays. ', 'Text at the field. ', 'Dialog. ']; const Q = [['The link was copied', 0, 'Nice to know, no harm if one misses it.'], ['The mail address is wrong', 2, 'Where one can correct it.'], ['Saving failed, please try again', 1, 'It must not disappear by itself.'], ['Really delete the account?', 3, 'Here somebody has to decide.'], ['Bag deleted. Undo', 0, 'With a button and enough time.']]; let at = 0;
          function draw() { G.put($('.wk-q'), Q[at][0]); G.put($('.wk-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wk-r'), (+b.dataset.a === a ? 'Right. ' : N[a]) + w); });
          $('.wk-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Question: is it bad if somebody misses it? Then not a toast that disappears.'
      }
    ],
    prereqs: [['pubsub-broker', 'a list of listeners'], ['choosing-state-management', 'reading a store in React'], ['keyboard-navigation-focus', 'where the focus goes']],
    related: ['pubsub-broker', 'choosing-state-management', 'accessible-modal-component', 'optimistic-add-to-cart-server-actions', 'keyboard-navigation-focus'],
    staff: [
      'Write down when a toast is right, and measure whether anybody reads it.',
      'One message that changes, instead of "started" and "finished".',
      'An open dialog is one more reason to wait.',
      'Never fill the shared store on the server.'
    ],
    sources: [
      ['MDN: ARIA live regions', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions'],
      ['WAI: Alert Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/alert/'],
      ['WCAG 2.2: Timing Adjustable', 'https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html'],
      ['WCAG 2.2: Status Messages', 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html'],
      ['React: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['MDN: setTimeout, maximum delay', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout'],
      ['MDN: visibilitychange', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event']
    ],
    portal: {
      good: ['A store outside of React: list, clocks, and a `Set` of reasons to wait (mouse, focus, hidden tab). Only visible messages with a clock run, and only if the set is empty. Errors stay and do not count towards the maximum of three.', 'Pause all together, or the list slides under the mouse. Two live regions (`status`, `alert`) are in the page from the beginning and contain only text. Never take the focus: F8 jumps there, and it goes back when the pressed button disappears.'],
      code: { lang: 'js', tags: ['react', 'timers', 'accessibility', 'live regions'], src: "function update(next) {\n  list = next;\n  const timed = list.filter(t => t.ms !== Infinity).slice(0, max);\n  shown = list.filter(t => t.ms === Infinity || timed.includes(t));\n  for (const t of list) {\n    const run = timed.includes(t) && holds.size === 0, c = t.clock;\n    if (run && c.since === null) { c.since = Date.now(); c.timer = setTimeout(() => dismiss(t.id), c.left); }\n    if (!run && c.since !== null) { clearTimeout(c.timer); c.left -= Date.now() - c.since; c.since = null; }\n  }\n  listeners.forEach(tell => tell());\n}" }
    }
  });
})();
