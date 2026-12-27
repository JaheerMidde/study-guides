(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the message, the time that is left, the reasons to wait, the focus.
  const fr = (msg, leftMs, holds, focus, note, k = 'd-dim') => `${B(12, 34, 250, 46, msg ? 'f-blue' : 'f-none', msg ? ['Ammonite removed  |  Undo', R] : ['no message', S])}${T(12, 104, 'time left', S)}<rect class="f-none" x="80" y="92" width="182" height="16" rx="4"/>${leftMs ? `<rect class="${holds === 'none' ? 'f-green' : 'f-yellow'}" x="80" y="92" width="${182 * leftMs / 10}" height="16" rx="4"/>` : ''}${T(12, 134, leftMs === null ? '' : leftMs + ' of 10 seconds', M)}${T(376, 24, 'reasons to wait', S + ' d-mid')}${B(300, 34, 152, 46, holds === 'none' ? 'f-grey' : 'f-yellow', [holds, 'd-bold d-small'])}${T(584, 24, 'focus', S + ' d-mid')}${B(484, 34, 200, 46, 'f-grey', [focus, 'd-bold d-small'])}${T(492, 122, note, k + ' d-small d-mid')}`;

  registerGuide('toast-notification-system', {
    schema: 2,
    id: 'toast-notification-system', track: 'machine', order: 24, level: 'Hard',
    title: 'Toast Notification System (queue, pause-on-hover, live regions)',
    concepts: ['react', 'context', 'timers', 'accessibility', 'live regions', 'machine coding'],
    build: {
      time: '60 min',
      needs: [
        'Call it from anywhere',
        'Queue with a maximum',
        'Pauses on hover and focus',
        'Announced without stealing focus'
      ]
    },
    verified: '2026-12-25',
    goal: 'A shop for fossils removes a wrong article from a parcel, and in the corner appears: "Ammonite removed. Undo". Five seconds later it is gone. Easy, until somebody moves the mouse there to read it, until twenty errors arrive at once, and until somebody who uses only the keyboard wants to press Undo. By the end of this guide you will be able to build a message system that can be called from anywhere, whose clocks really stand still when they should, and which people can also hear and reach.',
    question: ['Build a toast system: `toast("Saved")` from anywhere, at most three at once, a pause on hover and focus, an Undo button, and it has to be read out without taking the focus away.'],
    ask: [
      'Where does the list of messages live, so that **any** code can add one?',
      'How does a clock **pause** and go on later with the rest of its time?',
      'What happens when **twenty** messages come at once, or three errors that stay?',
      'How does a **screen reader** learn of it, and how does the keyboard get to Undo?'
    ],
    plain: 'Short messages appear in the corner and go away by themselves. How do you make sure that nobody misses one, nobody is disturbed, and nobody has to hurry?',
    expects: [
      'That the list and the clocks live **outside** of the components.',
      'That time only runs for messages that can be **seen**.',
      'That you think of **two reasons** for a pause at the same moment.',
      'That the place that is read out is **always there** and holds only text.',
      'That errors do not disappear, and that the focus does not get lost.'
    ],
    words: [
      ['Toast', 'A short message at the edge of the page. It goes away by itself and does not block anything.'],
      ['Store', 'An object outside of React that holds data and tells others when it changes.'],
      ['`useSyncExternalStore`', 'The hook with which a component reads such a store.'],
      ['Queue', 'Messages that wait until there is room.'],
      ['Live region', 'A place in the page whose changes are read out by a screen reader.'],
      ['`role="status"`', 'A polite live region: it waits until the person has finished.'],
      ['`role="alert"`', 'An urgent one: it interrupts. Only for errors.'],
      ['Hold', 'A reason why time stands still: mouse, focus, hidden page.'],
      ['Snapshot', 'The state of the store at one moment. As long as nothing changes, it must be the same object.'],
      ['Undo', 'Takes back the last action. Better than a question before it.'],
      ['Fake timers', 'Clocks for tests that one can turn by hand.'],
      ['Region', 'A part of the page with a name, which screen readers can jump to.'],
      ['Shortcut', 'A key that brings the focus to the messages. Here F8.'],
      ['Duplicate', 'The same message again, while the first one is still there.']
    ],
    prereqs: [['pubsub-broker', 'a list of listeners'], ['choosing-state-management', 'reading a store in React'], ['keyboard-navigation-focus', 'where the focus goes']],
    analogy: {
      title: 'the notes on the packing table of the fossil shop',
      paras: [
        'In the Whitlow Fossil Shop, Clemency packs parcels. If something happens, somebody puts a note on the edge of her table: "Label printed". She does not have to stop packing for this. A small sand glass stands on each note, and when it has run out, the note is taken away. There is room for three. The others stay in the box, and their sand glasses have not been turned yet.',
        'If she picks up a note, all sand glasses are laid on their side, not only the one. Otherwise another note would be pulled out from under her hand. Red notes have no sand glass, they stay until she has read them. And Rafe, who packs with his eyes on the fragile things, has every note read out to him, but only the text and not "here is a note with a corner to tear it off".'
      ]
    },
    figures: [
      {
        id: 'parts', viewBox: '0 0 720 230', title: 'One store, two ways out',
        desc: 'On the left: a button, an API helper and a timer call toast. In the middle the store with the list, the clocks and the reasons to wait. On the right the Toaster component, which draws the list for the eyes and writes only the text into two live regions for the ears.',
        caption: 'The store knows **nothing** of React. So a fetch helper can also report an error, without a hook.',
        svg: `${['a button', 'fetch helper', 'a timer'].map((t, i) => `${B(14, 22 + i * 62, 130, 42, 'f-grey', [t, R])}${A(`M144 ${43 + i * 62} L206 ${86 + i * 18}`)}`).join('')}${T(152, 14, 'toast(...)', M)}${B(210, 44, 200, 130, 'f-blue', ['toasts.js', 'd-mono d-bold'], ['the list', R], ['the clocks', R], ['reasons to wait', R])}${A('M410 82 L482 62')}${A('M410 136 L482 158')}${B(486, 32, 220, 62, 'f-green', ['for the eyes', 'd-bold d-small'], ['text, Undo, close', S])}${B(486, 128, 220, 62, 'f-purple', ['for the ears', 'd-bold d-small'], ['only the text', S])}${T(310, 208, 'one list for the whole page', S + ' d-mid')}`
      },
      {
        id: 'pause', viewBox: '0 0 720 228', title: 'Two reasons to pause, and the usual mistake',
        desc: 'A message with 5 seconds. The mouse comes at second 2, the focus at second 3, the mouse leaves at second 4, the focus stays. The usual code subtracts the time twice: at second 2 there are 3 seconds left, at second 3 there are 0. When the mouse leaves at second 4, the message disappears at once, though the focus is still in it. With a set of reasons, 3 seconds are left until both are gone.',
        caption: 'The usual `onPointerEnter={pause} onFocus={pause}` was measured: the message was gone at **4.0 seconds**, with the focus still on Undo.',
        svg: `${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `${L(`M${150 + i * 64} 34 V178`, 'd-line d-dash')}${T(150 + i * 64, 24, i + ' s', S + ' d-mid')}`).join('')}${T(14, 62, 'mouse', R)}${B(278, 46, 128, 24, 'f-yellow')}${T(14, 94, 'focus', R)}${B(342, 78, 320, 24, 'f-yellow')}${T(14, 132, 'usual code', R)}${B(150, 114, 256, 28, 'f-red', ['gone at 4 s', 'd-bold d-small'])}${T(14, 170, 'set of reasons', R)}${B(150, 152, 512, 28, 'f-green', ['still there, 3 seconds left', 'd-bold d-small'])}${T(406, 212, 'the mouse leaves at 4 s, the focus stays inside', S + ' d-mid')}`
      },
      {
        id: 'queue', viewBox: '0 0 720 226', title: 'Whose clock is running?',
        desc: 'Three messages with a time are visible and their clocks run. An error is visible too, without a clock, and does not count. Two more messages wait, their clocks have not started: 5 seconds each.',
        caption: 'Time begins when a message is **seen**. If errors counted towards the three, three errors would block everything.',
        svg: `${T(180, 22, 'visible', 'd-bold d-small d-mid')}${T(560, 22, 'waiting', 'd-bold d-small d-mid')}${[['Label 1 printed', '1.2 s', 'f-green', 40], ['Label 2 printed', '2.0 s', 'f-green', 66], ['Label 3 printed', '4.4 s', 'f-green', 146]].map(([t, s, k, w], i) => `${B(14, 34 + i * 40, 200, 32, 'f-blue', [t, R])}<rect class="f-none" x="226" y="${42 + i * 40}" width="110" height="16" rx="4"/><rect class="${k}" x="226" y="${42 + i * 40}" width="${w * .66}" height="16" rx="4"/>${T(346, 55 + i * 40, s, M)}`).join('')}${B(14, 162, 200, 32, 'f-red', ['No connection', R])}${T(226, 183, 'no clock, does not count', S)}${L('M420 14 V206', 'd-line d-dash')}${['Label 4 printed', 'Label 5 printed'].map((t, i) => `${B(450, 34 + i * 40, 160, 32, 'f-grey', [t, S])}${T(622, 55 + i * 40, '5.0 s', M)}`).join('')}${T(560, 146, 'their time has not begun', S + ' d-mid')}`
      },
      {
        id: 'ears', viewBox: '0 0 720 208', title: 'What is read out',
        desc: 'If the whole message is in the live region, one hears: Ammonite removed, Undo, button, Close Ammonite removed, button. If only the text is in the region, one hears: Ammonite removed. The visible message with its buttons stands in a region with a name.',
        caption: 'The live region is an **announcement**, not a place to go to. Buttons do not belong in it.',
        svg: `${B(14, 34, 300, 60, 'f-orange', ['the whole message in role=status', 'd-bold d-small'])}${A('M314 64 H366')}${B(370, 34, 336, 60, 'f-orange', ['"Ammonite removed, Undo,', R], ['Close: Ammonite removed"', R])}${B(14, 120, 300, 60, 'f-green', ['only the text in role=status', 'd-bold d-small'])}${A('M314 150 H366', '-good')}${B(370, 120, 336, 60, 'f-green', ['"Ammonite removed"', 'd-bold d-small'])}`
      },
      {
        id: 'jump', viewBox: '0 0 720 216', title: 'The button that runs away',
        desc: 'The mouse is on the way to Undo in the second message. If only this message is paused, the first one disappears, everything moves up, and the click hits the Undo of the third message. If all are paused, nothing moves.',
        caption: 'Pause **all** messages, not only the one under the mouse. Otherwise the wrong thing is undone.',
        svg: `${[[14, 'before', ['Label printed', 'Ammonite removed', 'Trilobite removed']], [260, 'one is paused', ['Ammonite removed', 'Trilobite removed', '']], [506, 'all are paused', ['Label printed', 'Ammonite removed', 'Trilobite removed']]].map(([x, t, l], c) => `${T(x + 100, 24, t, 'd-bold d-small d-mid')}${l.map((s, i) => s ? B(x, 38 + i * 42, 200, 34, i === 1 ? (c === 1 ? 'f-red' : 'f-green') : 'f-grey', [s, i === 1 ? 'd-bold d-small' : S]) : '').join('')}<circle class="f-yellow" cx="${x + 186}" cy="97" r="7"/>`).join('')}${T(360, 196, 'the circle is the mouse: it has not moved', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'undo', viewBox: '0 0 720 150', title: 'Undo without a mouse and without hurry',
      desc: 'Seven frames with the message, the time that is left, the reasons to wait and the focus. 1: nothing. 2: message with 10 seconds, focus stays. 3: 4 seconds have passed, F8. 4: a minute passes, still 6 seconds left. 5: Tab to Undo. 6: Enter, undone, message gone, focus back. 7: nothing held.',
      svg: `<g class="step-frame" data-caption="Step 1: Clemency stands with the keyboard on the button Remove of the ammonite. No message is there, but the two places for reading out are already in the page, empty.">${fr(false, null, 'none', 'Remove', 'the places are ready')}</g>
        <g class="step-frame" data-caption="Step 2: she presses Enter. The ammonite is gone, and the message appears. The text goes into the place with the role status and is read out. The focus stays where it was.">${fr(true, 10, 'none', 'Remove', 'read out, nothing taken away', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: four seconds later she notices that it was the wrong one. She presses F8. The focus jumps to the messages, and this is a reason to wait. The clock stands still at 6 seconds.">${fr(true, 6, 'focus', 'Messages', 'F8: the clock stands still', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: a whole minute passes. The telephone rang. The message is still there, and there are still 6 seconds left.">${fr(true, 6, 'focus', 'Messages', 'one minute later', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: Tab. The focus is on Undo. It is still inside the messages, so nothing changes about the reason.">${fr(true, 6, 'focus', 'Undo', 'inside is inside', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: Enter. The ammonite is back, the message disappears, and with it the button that has the focus. The component notices this and puts the focus back on the button from the beginning.">${fr(false, null, 'none', 'Remove', 'the focus goes home', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the next message comes. Because the reason focus was taken back as well, its clock runs normally. If this were forgotten, no message would ever go away again.">${fr(true, 10, 'none', 'Remove', 'time runs again', 'd-good')}</g>`
    }],
    bigPicture: [
      'A message system consists of three parts that have little to do with each other. A **list** with clocks, which decides what is visible now. A **picture** of this list in the corner. And an **announcement** for those who do not see the picture. If you keep the three apart, each one is small.',
      { figure: 'parts' },
      'Many begin with a component `<Toast>` that starts its own `setTimeout`. Then the clocks live in ten places, no one knows of the others, and "pause all" can no longer be built. So put the clocks into the list.'
    ],
    stepsIntro: ['The Whitlow Fossil Shop packs parcels all day. Clemency uses the page, Rafe builds it. A plan for 60 minutes: the store with add and remove (10), clocks and queue (15), the component (10), reading out (5), focus and Undo (10), tests (10). The store has no React in it, so you can test it with fake timers in a few seconds. All eight tests ran. What a screen reader really says was **not** tested.'],
    steps: [
      {
        title: 'put the list outside of React',
        body: [
          '`createToasts()` returns an object with `add`, `remove`, `subscribe` and `getShown`. One instance of it is exported, and with it the short function `toast`. A button can call it, but so can a helper that has just received an error 500 and knows nothing of components.',
          'The component reads the list with `useSyncExternalStore`. It demands one thing: as long as nothing has changed, `getShown` must return the **same** array. That is why the visible list is calculated in `update` and not in `getShown`. With a `filter` in it, React would see a new array each time and render without end.',
          'A context with a provider is also a good answer. It is more to write, and code outside of components does not get at it.'
        ]
      },
      {
        title: 'start the clock only when it is seen',
        body: [
          { figure: 'queue' },
          'Three messages with a time are visible, the rest waits. After each change, the store looks at which clocks should be running and starts or stops them. This is one place, `update`, for adding, removing, pausing and going on.',
          'Errors get no clock. What should somebody do with a message that explains what went wrong and is gone after five seconds? But then they must not count towards the three. In the first version, three errors would have blocked the queue for ever.',
          'By the way: `setTimeout(remove, Infinity)` does not mean "never". In a test, it fired after 11 milliseconds. So there is no timer at all for these messages.'
        ]
      },
      {
        title: 'pause with a set of reasons',
        body: [
          { figure: 'pause' },
          'The usual solution calls `pause` when the mouse comes and `start` when it leaves, and the same for the focus. As long as only one of them happens, this works. If both come together, the time is subtracted twice, and one of them starts the clock although the other one is still there.',
          'Instead, the store has a **set** of reasons: `hold(\'pointer\')`, `hold(\'focus\')`, `hold(\'hidden\')`. As long as the set is not empty, no clock runs. The third reason is easy to forget: if the page is in the background, nobody can read anything. `visibilitychange` takes care of it.'
        ]
      },
      {
        title: 'pause all of them',
        body: [
          { figure: 'jump' },
          'If only the message under the mouse stops, the others go on. One of them disappears, the list moves up, and under the mouse there is now a different button. With "Undo", this is not only annoying, but wrong.',
          'So the reason applies to the whole list. This also makes the code shorter: there is one set and not one for each message.'
        ]
      },
      {
        title: 'say it once, and only the text',
        body: [
          { figure: 'ears' },
          'A live region must be in the page **before** something is written into it. If it is created together with its text, many screen readers stay silent. So there are two empty places from the beginning: `role="status"` for normal messages, `role="alert"` for errors.',
          'They contain only the text and are visually hidden. The visible message with its buttons stands in a `section` with a name, "Messages (F8)". It is not a live region.',
          'Each text gets a `key` with the number of the message. If "Saved" is reported twice within an hour, a new paragraph is created the second time. If the text were just the same in the same element, nothing would have changed, and nothing would be said.'
        ]
      },
      {
        title: 'make Undo reachable',
        body: [
          { stepper: 'undo' },
          'A message must not take the focus. Whoever is typing would suddenly write into nothing. But the keyboard must be able to get there. With Tab, it would be a long way: the messages stand at the end of the page. So there is a shortcut, F8, and it stands in the name of the region, so that it is read out.',
          'After pressing Undo or closing, the button is gone. If other messages are left, the focus stays in the region. If not, it goes back to where it came from. And the reason `focus` is taken back, or time stands still for ever.',
          { callout: { kind: 'warn', paras: ['A time limit for an action is a problem for people who need longer. The rules for accessibility ask that it can be switched off, extended or stopped. Here it stops as soon as somebody goes there. Even better: "Undo" is also available elsewhere, for example in a list of removed articles.'] } }
        ]
      },
      {
        title: 'count instead of repeating',
        body: [
          'If the connection breaks off, twenty requests fail within a second. Twenty red messages help nobody. The store looks for the same text with the same kind. If it is still there, the counter goes up and the time starts again: "No connection (20 times)".',
          'In the test, twenty calls gave one message with the count 20. Not everything should be put together, though: "Label printed" for three different parcels are three pieces of news. Write the difference into the text, "Label for parcel 12 printed", then they are different by themselves.'
        ]
      }
    ],
    stepsAfter: [
      'One question should come up before the code: does this need a toast at all? If somebody presses Save, the best answer is at the button itself: "Saved" for two seconds, exactly where the eyes are. A toast is right if the thing it belongs to is no longer visible, or if it happens later: an upload is finished, a parcel was removed, the connection is back.',
      'And never put anything into a toast that one **must** know. It is easy to miss, especially with a magnified screen, where the corner is outside of what is visible. An error in a field belongs next to the field.',
      'If the time gets short in the interview, build in this order: the store with a list, a clock for each visible message, the two live regions, then the pause. Say about the rest what it would look like: the shortcut, the way back for the focus, the counting. The order matters, because each of these parts works without the following ones. If you begin with the movement of sliding in, you have something nice after half an hour that nobody can stop, reach or hear.',
      'One detail that interviewers like to ask about: where do new messages appear? New ones at the bottom of the list mean that the old ones do not move when something is added. If the list stands at the lower edge of the window, it grows upwards, and the newest one is nearest to the corner. Whatever you choose, the order in the document should be the same as the order on the screen, or Tab jumps back and forth.'
    ],
    staffIntro: 'A staff-level answer adds four points: rules for the whole product, long-running work, the top layer, and more than one tab.',
    staffPoints: [
      { title: 'Fewer messages', body: [
        'If every team can call `toast()`, every team does. After a year, saving, copying and loading are all reported in the corner, and nobody reads it any more. Write down when a toast is right, and offer three functions instead of a free one: something happened, something can be undone, something failed.',
        'Measure it: how often is Undo pressed, how often is an error closed within half a second? The second number shows that nobody reads it.'
      ] },
      { title: 'From loading to finished', body: [
        'For longer work, one message changes: "Printing 40 labels", then "40 labels printed". For this, `add` returns the number, and an `update(id, ...)` exchanges the text and starts the clock. Do not show two messages, and do not report each per cent. A screen reader would talk without a break.',
        'If the work fails, the same message becomes an error and stays. Then the person knows what it belongs to.'
      ] },
      { title: 'Above everything, and still dead', body: [
        'If a modal dialog is open, the messages lie behind it and are inert: they cannot be clicked. With `popover="manual"`, they get into the top layer and are visible, but they stay inert as long as the modal is open.',
        { callout: { kind: 'staff', paras: ['Decide this once for the whole product. A good rule: what happens in a dialog is said in the dialog. Messages with Undo wait until it is closed. For the store, an open dialog is simply one more reason: `hold(\'dialog\')`.'] } }
      ] },
      { title: 'Several tabs, several places', body: [
        'If the shop is open in two tabs, the same message from the server appears twice. With a `BroadcastChannel`, the tabs can agree on which one shows it, mostly the visible one.',
        'On the server, the exported store is shared by all visitors. So never call `toast()` while rendering on the server, or one person sees the message of another. The list belongs only into the browser.'
      ] }
    ],
    walks: [
      { label: 'toasts.js: the list and the clocks', lang: 'js',
        code: `// toasts.js: the list and the clocks. No React in here.
export function createToasts({ max = 3 } = {}) {
  let list = [];
  let shown = [];
  let nextId = 1;
  const listeners = new Set();
  const left = new Map();                       // id -> milliseconds that remain
  const clocks = new Map();                     // id -> { since, handle }
  const holds = new Set();                      // why the time stands still

  function update(next = list) {
    list = next;
    const timed = list.filter(t => t.ms !== Infinity).slice(0, max);
    shown = list.filter(t => t.ms === Infinity || timed.includes(t));

    const running = holds.size ? [] : timed;
    for (const [id, clock] of clocks) {
      if (running.some(t => t.id === id)) continue;
      clearTimeout(clock.handle);
      left.set(id, left.get(id) - (Date.now() - clock.since));
      clocks.delete(id);
    }
    for (const { id } of running) {
      if (clocks.has(id)) continue;
      clocks.set(id, { since: Date.now(), handle: setTimeout(remove, left.get(id), id) });
    }
    listeners.forEach(tell => tell());
  }

  function add(text, { kind = 'info', action, ms = kind === 'error' ? Infinity : action ? 10_000 : 5_000 } = {}) {
    const same = list.find(t => t.text === text && t.kind === kind);
    if (same) {                                 // the same again: count it, start its time again
      clearTimeout(clocks.get(same.id)?.handle);
      clocks.delete(same.id);
      left.set(same.id, ms);
      update(list.map(t => (t === same ? { ...t, count: t.count + 1, action } : t)));
      return same.id;
    }
    const id = nextId++;
    left.set(id, ms);
    update([...list, { id, text, kind, action, ms, count: 1 }]);
    return id;
  }

  function remove(id) {
    clearTimeout(clocks.get(id)?.handle);
    clocks.delete(id);
    left.delete(id);
    update(list.filter(t => t.id !== id));
  }

  return {
    add, remove,
    hold(why) { holds.add(why); update(); },
    release(why) { holds.delete(why); update(); },
    subscribe(tell) { listeners.add(tell); return () => listeners.delete(tell); },
    getShown: () => shown,
    waiting: () => list.length - shown.length
  };
}

export const toasts = createToasts();
export const toast = (text, options) => toasts.add(text, options);`,
        notes: [
          'All ways lead through `update`. There, and only there, are clocks started and stopped.',
          'The time is measured with `Date.now()`. If the clock of the computer is changed in between, a message stays too long or not long enough. `performance.now()` would be more exact.'
        ] },
      { label: 'Toaster.jsx: for the eyes and for the ears', lang: 'jsx',
        code: `import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';

const say = t => (t.count > 1 ? \`\${t.text} (\${t.count} times)\` : t.text);

export function Toaster({ store }) {
  const shown = useSyncExternalStore(store.subscribe, store.getShown, store.getShown);
  const box = useRef(null);
  const before = useRef(null);                  // where the focus came from
  const inside = useRef(false);

  // the time stands still while nobody can see the page
  useEffect(() => {
    const look = () => (document.hidden ? store.hold('hidden') : store.release('hidden'));
    const jump = e => { if (e.key === 'F8') { e.preventDefault(); box.current.focus(); } };
    document.addEventListener('visibilitychange', look);
    document.addEventListener('keydown', jump);
    return () => {
      document.removeEventListener('visibilitychange', look);
      document.removeEventListener('keydown', jump);
    };
  }, [store]);

  // the message with the focus has disappeared: do not let the focus fall into nothing
  useLayoutEffect(() => {
    if (!inside.current || box.current.contains(document.activeElement)) return;
    if (shown.length) box.current.focus();
    else { inside.current = false; store.release('focus'); before.current?.focus(); }
  }, [shown, store]);

  return (
    <>
      <section
        ref={box} className="toaster" aria-label="Messages (F8)" tabIndex={-1}
        onPointerEnter={() => store.hold('pointer')}
        onPointerLeave={() => store.release('pointer')}
        onFocus={e => {
          if (box.current.contains(e.relatedTarget)) return;
          if (!inside.current) before.current = e.relatedTarget;
          inside.current = true;
          store.hold('focus');
        }}
        onBlur={e => {
          if (box.current.contains(e.relatedTarget)) return;
          if (!e.target.isConnected || !document.hasFocus()) return;   // removed, or another window
          inside.current = false;
          store.release('focus');
        }}
      >
        <ol>
          {shown.map(t => (
            <li key={t.id} className={\`toast \${t.kind}\`}>
              <span>{say(t)}</span>
              {t.action && (
                <button type="button" onClick={() => { t.action.run(); store.remove(t.id); }}>
                  {t.action.label}
                </button>
              )}
              <button type="button" aria-label={\`Close: \${t.text}\`} onClick={() => store.remove(t.id)}>×</button>
            </li>
          ))}
        </ol>
      </section>

      {/* for screen readers: only the text, in two places that are always there */}
      <div role="status" className="sr-only">
        {shown.filter(t => t.kind !== 'error').map(t => <p key={t.id}>{say(t)}</p>)}
      </div>
      <div role="alert" className="sr-only">
        {shown.filter(t => t.kind === 'error').map(t => <p key={t.id}>{say(t)}</p>)}
      </div>
    </>
  );
}`,
        notes: [
          'Put `<Toaster store={toasts} />` once at the end of the page, and not in a part that is loaded later.',
          'The line with `hasFocus` treats two cases that were not tested here: the element was removed, or the person went to another window. In both, the reason stays until something else happens.'
        ] },
      { label: 'toasts.test.jsx: eight tests with a clock to turn', lang: 'jsx',
        code: `import { render, screen, cleanup, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createToasts } from './toasts';
import { Toaster } from './Toaster';

// The clock stands still, so user-event and Testing Library have to turn it themselves.
// setup.js, named under setupFiles, because Testing Library only looks for "jest":
//   globalThis.jest = { advanceTimersByTime: ms => vi.advanceTimersByTime(ms) };
beforeEach(() => vi.useFakeTimers());
afterEach(() => { cleanup(); vi.useRealTimers(); });

const texts = store => store.getShown().map(t => t.text);
const wait = ms => act(() => vi.advanceTimersByTime(ms));

test('three at once, the others wait, and their time has not begun', () => {
  const store = createToasts();
  for (const n of [1, 2, 3, 4, 5]) store.add(\`Label \${n}\`);
  expect(texts(store)).toEqual(['Label 1', 'Label 2', 'Label 3']);
  wait(5000);
  expect(texts(store)).toEqual(['Label 4', 'Label 5']);
  wait(4900);
  expect(texts(store)).toHaveLength(2);
  wait(100);
  expect(texts(store)).toHaveLength(0);
});

test('an error stays, and does not block the others', () => {
  const store = createToasts({ max: 1 });
  store.add('No connection', { kind: 'error' });
  store.add('Saved');
  expect(texts(store)).toEqual(['No connection', 'Saved']);
  wait(60_000);
  expect(texts(store)).toEqual(['No connection']);
});

test('the same message is counted, not repeated', () => {
  const store = createToasts();
  for (let i = 0; i < 20; i++) store.add('No connection', { kind: 'error' });
  expect(store.getShown()).toHaveLength(1);
  expect(store.getShown()[0].count).toBe(20);
});

test('the same message again starts its time again', () => {
  const store = createToasts();
  store.add('Saved'); wait(4000);
  store.add('Saved'); wait(4900);
  expect(store.getShown()[0].count).toBe(2);
  wait(100);
  expect(texts(store)).toEqual([]);
});

test('two reasons to wait: the time goes on only after both', () => {
  const store = createToasts();
  store.add('Saved');
  wait(2000); store.hold('pointer');
  wait(1000); store.hold('focus');
  wait(9000); store.release('pointer');
  wait(9000); expect(texts(store)).toEqual(['Saved']);
  store.release('focus');
  wait(2990); expect(texts(store)).toEqual(['Saved']);
  wait(10); expect(texts(store)).toEqual([]);
});

test('undo with the keyboard, and the focus goes back', async () => {
  const user = userEvent.setup({ advanceTimers: ms => vi.advanceTimersByTime(ms) });
  const store = createToasts();
  const undo = vi.fn();
  render(<><button>Remove ammonite</button><Toaster store={store} /></>);
  await user.tab();
  act(() => { store.add('Ammonite removed', { action: { label: 'Undo', run: undo } }); });
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Remove ammonite' }));
  await user.keyboard('{F8}');
  wait(60_000);                                                         // no hurry
  await user.tab();
  await user.keyboard('{Enter}');
  expect(undo).toHaveBeenCalledTimes(1);
  expect(texts(store)).toEqual([]);
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Remove ammonite' }));
  act(() => { store.add('Saved'); });
  wait(5000);
  expect(texts(store)).toEqual([]);                                     // the time runs again
});

test('closing one of two, then clicking somewhere else', async () => {
  const user = userEvent.setup({ advanceTimers: ms => vi.advanceTimersByTime(ms) });
  const store = createToasts();
  render(<Toaster store={store} />);
  act(() => { store.add('Saved'); store.add('Label printed'); });
  await user.keyboard('{F8}');
  await user.tab();
  await user.keyboard('{Enter}');
  expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Messages (F8)' }));
  wait(60_000);
  expect(texts(store)).toEqual(['Label printed']);
  await user.click(document.body);
  wait(5000);
  expect(texts(store)).toEqual([]);
});

test('the text is in a place that was there before', () => {
  const store = createToasts();
  render(<Toaster store={store} />);
  const place = screen.getByRole('status');
  expect(place.textContent).toBe('');
  act(() => { store.add('Saved'); });
  expect(place.textContent).toBe('Saved');                              // no "Close", no "×"
});`,
        notes: [
          'All eight pass on the real Vitest 5 and Testing Library. Without `advanceTimers` and the line in `setup.js`, the two tests with a keyboard hang until the time limit: the clock is faked, and `await user.tab()` waits for a timer that never rings.',
          'Parts of the code were taken out one after the other: the reason `focus`, giving it back, the subtraction, the special case for errors. Each time, a test failed.'
        ] },
      { label: 'the usual version, and where it breaks', lang: 'jsx',
        code: `function Toast({ text, onDone }) {
  const left = useRef(5000);
  const since = useRef(0);
  const timer = useRef(0);

  const start = () => {
    clearTimeout(timer.current);
    since.current = Date.now();
    timer.current = setTimeout(onDone, left.current);
  };
  const pause = () => {
    clearTimeout(timer.current);
    left.current -= Date.now() - since.current;
  };

  useEffect(() => { start(); return () => clearTimeout(timer.current); }, []);

  return (
    <div role="status" onPointerEnter={pause} onPointerLeave={start} onFocus={pause} onBlur={start}>
      {text} <button onClick={onDone}>×</button>
    </div>
  );
}

//  0 s   appears                      left 5000
//  2 s   the mouse comes, pause       left 3000
//  3 s   the focus comes, pause       left    0      since was not renewed: 3 s subtracted again
//  4 s   the mouse leaves, start      gone at once, with the focus on the button`,
        notes: [
          'The numbers are measured, with the clock of the test.',
          '`role="status"` on the message itself has two more problems: the place is created together with the text, and the button is read out as well.'
        ] }
    ],
    demos: [
      {
        title: 'The packing table',
        intro: 'Send messages and move the mouse over them, or press F8 while the focus is in this example. The bars show whose clock is running.',
        markup: `<div class="demo-controls"><button type="button" class="tt-label">Print a label</button><button type="button" class="tt-undo">Remove the ammonite</button><button type="button" class="tt-err">Lose the connection</button><button type="button" class="tt-many">20 errors</button><label>Pause <select class="tt-mode"><option value="all">all messages</option><option value="one">only the one under the mouse</option></select></label></div>
          <div class="demo-stage"><p>In the parcel: <strong class="tt-box">ammonite, trilobite</strong></p><div class="tt-region" role="group" aria-label="Messages (F8)" tabindex="-1"><ol class="tt-list"></ol></div><p>Waiting: <strong class="tt-wait"></strong></p></div><p class="demo-readout tt-read" aria-live="polite"></p>`,
        css: '.tt-region{min-height:150px;max-width:420px;border:1px dashed var(--line);border-radius:10px;padding:8px}.tt-list{list-style:none;margin:0;padding:0;display:grid;gap:6px}.tt-toast{border:1px solid var(--line);border-left:5px solid #7cc4ff;border-radius:8px;padding:6px 10px;background:var(--card)}.tt-toast.tt-error{border-left-color:#ff7b7b}.tt-row{display:flex;gap:8px;align-items:center;justify-content:space-between}.tt-bar{height:4px;border-radius:2px;background:#7fe0a8;margin-top:4px}.tt-bar.tt-still{background:#ffc24d}',
        js(root, G) {
          const $ = s => root.querySelector(s), MAX = 3; let list = [], id = 1, labels = 0, over = null, inside = false, last = 0, timer = 0, removed = false, before = null; const say = t => G.put($('.tt-read'), t);
          const shown = () => { const timed = list.filter(t => t.ms).slice(0, MAX); return list.filter(t => !t.ms || timed.includes(t)); };
          const held = t => inside || ($('.tt-mode').value === 'all' ? over !== null : over === t.id);
          function draw() {
            const seen = shown(), had = $('.tt-region').contains(document.activeElement) && document.activeElement !== $('.tt-region'), key = had ? document.activeElement.dataset.k : null;
            G.put($('.tt-list'), seen.map(t => {
              const row = G.el('div', { class: 'tt-row' }, G.el('span', {}, t.text + (t.count > 1 ? ` (${t.count} times)` : ''))), side = G.el('span', {});
              if (t.undo) { const u = G.el('button', { type: 'button' }, 'Undo'); u.dataset.k = 'u' + t.id; u.addEventListener('click', () => { removed = false; G.put($('.tt-box'), 'ammonite, trilobite'); drop(t.id); say('The ammonite is back.'); }); side.append(u); }
              const x = G.el('button', { type: 'button', 'aria-label': 'Close: ' + t.text }, '×'); x.dataset.k = 'x' + t.id; x.addEventListener('click', () => drop(t.id)); side.append(' ', x); row.append(side);
              const li = G.el('li', { class: 'tt-toast' + (t.kind === 'error' ? ' tt-error' : '') }, row); if (t.ms) { t.bar = G.el('div', { class: 'tt-bar' }); li.append(t.bar); paint(t); }
              li.addEventListener('pointerenter', () => { over = t.id; paintAll(); }); li.addEventListener('pointerleave', () => { if (over === t.id) over = null; paintAll(); }); return li;
            }));
            G.put($('.tt-wait'), list.length - seen.length ? String(list.length - seen.length) : 'none');
            if (had) { const b = [...root.querySelectorAll('.tt-region button')].find(b => b.dataset.k === key); if (b) b.focus(); else if (seen.length) $('.tt-region').focus(); else { inside = false; if (before) before.focus(); } }
          }
          const paint = t => { t.bar.style.width = Math.max(0, t.left / t.ms * 100) + '%'; t.bar.className = 'tt-bar' + (held(t) ? ' tt-still' : ''); }, paintAll = () => shown().forEach(t => t.ms && t.bar && paint(t));
          function drop(i) { list = list.filter(t => t.id !== i); if (over === i) over = null; draw(); }
          function tick() { const now = Date.now(), d = now - last; last = now; let gone = false; for (const t of shown()) if (t.ms && !held(t)) { t.left -= d; if (t.left <= 0) { list = list.filter(x => x !== t); gone = true; } } if (gone) draw(); else paintAll(); if (!list.some(t => t.ms)) { clearInterval(timer); timer = 0; } }
          function add(text, o) { const same = list.find(t => t.text === text); if (same) { same.count++; same.left = same.ms; } else list.push({ id: id++, text, count: 1, ms: 5000, ...o, left: (o && 'ms' in o ? o.ms : 5000) }); if (!timer) { last = Date.now(); timer = setInterval(tick, 100); } draw(); say(text + (same && same.count > 1 ? ` (${same.count} times)` : '')); }
          $('.tt-label').addEventListener('click', () => add(`Label ${++labels} printed`));
          $('.tt-undo').addEventListener('click', () => { if (removed) { say('It is already removed.'); return; } removed = true; G.put($('.tt-box'), 'trilobite'); add('Ammonite removed', { ms: 10000, undo: true }); });
          $('.tt-err').addEventListener('click', () => add('No connection', { ms: 0, kind: 'error' }));
          $('.tt-many').addEventListener('click', () => { for (let i = 0; i < 20; i++) add('No connection', { ms: 0, kind: 'error' }); });
          root.addEventListener('keydown', e => { if (e.key === 'F8') { e.preventDefault(); $('.tt-region').focus(); } });
          $('.tt-region').addEventListener('focusin', e => { if (!$('.tt-region').contains(e.relatedTarget)) { if (!inside) before = e.relatedTarget; inside = true; paintAll(); } });
          $('.tt-region').addEventListener('focusout', e => { if (e.relatedTarget && !$('.tt-region').contains(e.relatedTarget)) { inside = false; paintAll(); } });
          draw(); say('Send a message.');
        },
        read: 'Print five labels quickly, then put the mouse on the second one. Then choose the other way to pause and watch how the list moves under your mouse.'
      },
      {
        title: 'When does it disappear?',
        intro: 'One message with 5 seconds. Set when the mouse and the focus come and go. Both kinds of code get the same events.',
        markup: `<div class="demo-controls"><label>Mouse comes <input type="range" class="pt-a" min="0" max="10" value="2"> <output class="pt-av"></output></label><label>Mouse leaves <input type="range" class="pt-b" min="0" max="10" value="4"> <output class="pt-bv"></output></label><label>Focus comes <input type="range" class="pt-c" min="0" max="10" value="3"> <output class="pt-cv"></output></label><label>Focus leaves <input type="range" class="pt-d" min="0" max="10" value="8"> <output class="pt-dv"></output></label></div>
          <div class="demo-stage"><p>Usual code: <strong class="pt-old"></strong></p><p>Set of reasons: <strong class="pt-new"></strong></p></div><p class="demo-readout pt-read" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), v = s => +$(s).value * 1000;
          function sim(kind, ev) {
            let left = 5000, since = 0, running = true, gone = null; const held = new Set();
            for (const [t, who, on] of ev) {
              if (running && since + left <= t) { gone = since + left; break; }
              if (kind === 'old') { if (on) { left -= t - since; running = false; } else { since = t; running = true; left = Math.max(0, left); } }
              else { const was = held.size; if (on) held.add(who); else held.delete(who); if (!was && held.size) { left -= t - since; running = false; } if (was && !held.size) { since = t; running = true; } }
            }
            return gone ?? (running ? since + left : null);
          }
          function run() {
            const a = v('.pt-a'), b = Math.max(a, v('.pt-b')), c = v('.pt-c'), d = Math.max(c, v('.pt-d'));
            for (const [s, x] of [['.pt-av', a], ['.pt-bv', b], ['.pt-cv', c], ['.pt-dv', d]]) G.put($(s), x / 1000 + ' s');
            const ev = [...(b > a ? [[a, 'mouse', true], [b, 'mouse', false]] : []), ...(d > c ? [[c, 'focus', true], [d, 'focus', false]] : [])].sort((x, y) => x[0] - y[0]);
            const o = sim('old', ev), n = sim('new', ev), show = t => t === null ? 'does not disappear' : 'gone at ' + (t / 1000).toFixed(1) + ' s'; G.put($('.pt-old'), show(o)); G.put($('.pt-new'), show(n));
            const inFocus = o !== null && d > c && o > c && o < d, inMouse = o !== null && b > a && o > a && o < b;
            G.put($('.pt-read'), inFocus || inMouse ? `The usual code takes the message away while the ${inFocus ? 'focus' : 'mouse'} is still on it.` : o === n ? 'Both agree here.' : `They differ by ${(Math.abs(n - o) / 1000).toFixed(1)} s.`);
          }
          for (const s of ['.pt-a', '.pt-b', '.pt-c', '.pt-d']) $(s).addEventListener('input', run);
          run();
        },
        read: 'Pull the focus so far that it does not overlap with the mouse. Then both agree. Every overlap brings the mistake back.'
      }
    ],
    mistakes: [
      { wrong: 'Each toast has its own `setTimeout`.', right: 'Then nobody can stop all of them. Put the clocks into the store.' },
      { wrong: '`pause` for the mouse and `pause` for the focus.', right: 'Together they subtract the time twice. Collect the reasons in a set.' },
      { wrong: '`setTimeout(remove, Infinity)` for errors.', right: 'It fires at once. No timer at all for messages that stay.' },
      { wrong: 'Errors count towards the maximum of three.', right: 'Three of them block the queue for ever.' },
      { wrong: 'The live region is created with the first message.', right: 'Then it is often not read out. It must be there before, empty.' },
      { wrong: 'The toast gets the focus, so that it is noticed.', right: 'It takes it away from somebody who is typing. Announce it, and offer a shortcut.' },
      { wrong: 'After Undo, everything is done.', right: 'The button with the focus is gone. Set the focus back, and take back the reason to wait.' }
    ],
    say: [
      'I divide it into three parts: a store with the list and the clocks, a component that draws it, and two live regions that only contain the text. The store is a small object outside of React, so toast can be called from anywhere, and the component reads it with useSyncExternalStore.',
      'At most three messages with a time are visible. The clock starts only when a message is seen. Errors stay until they are closed and do not count towards the three. If the same message comes again, I count it and start its time again.',
      'For pausing I keep a set of reasons: mouse, focus, hidden page. While the set is not empty, all clocks stand still, not only one, because otherwise the list moves under the mouse. The usual code with pause and start for each event subtracts the time twice if mouse and focus overlap.',
      'For accessibility, the live regions are in the page from the beginning, status for normal messages and alert for errors. The message never takes the focus. F8 brings the keyboard there, and when the button that was pressed has gone, I set the focus back. I test the store with fake timers.'
    ],
    follow: [
      ['Why not a context?', 'It works, and in an interview it is a good first version. Two disadvantages: only components can use it, and every component that calls `useToast` renders again when the list changes, if the list is in the same context. So one would split it: a context with the functions, which never changes, and one with the list. The store outside is less code.'],
      ['How long should a message be visible?', 'As a rule of thumb: five seconds, and one second more for every three words beyond ten. More important is that it stands still when somebody looks at it, and that nothing is only there. With an action, at least ten seconds. Errors have no end.'],
      ['When is "removed" really sent to the server?', 'Two ways. Either at once, and Undo sends a second request that brings it back. Or only when the message disappears. The second is easier on the server, but if somebody closes the tab in the meantime, nothing was removed. I take the first one and mark the entry as removed on the server for a while instead of deleting it.'],
      ['How do you animate them away?', 'The entry gets the mark "leaving" and is removed after the transition, with a normal timer and not with `transitionend`, because this event may not come. While it is leaving, it can no longer be clicked. With `prefers-reduced-motion`, it disappears at once. The live region does not take part in this at all.'],
      ['Would you take a library?', 'In a product, probably yes. I would check four things: does it pause all messages together, is there a key to get there, what is read out, and where is the focus after closing. The first and the last are exactly the places where the simple versions fail. In the interview, I build the store by hand, because it shows the interesting part.']
    ],
    quiz: [
      ['Why do the clocks belong into the store?', 'Because only then all of them can be stopped together, and because it can be tested without React.'],
      ['Mouse at 2 s, focus at 3 s, mouse leaves at 4 s. What does the usual code do?', 'It takes the message away at 4 s, though the focus is still in it.'],
      ['When does the time of a waiting message begin?', 'When it becomes visible.'],
      ['What does `setTimeout(f, Infinity)` do?', 'It calls `f` almost at once.'],
      ['Why must `getShown` return the same array?', 'Because React compares it. A new array each time means rendering without end.'],
      ['What belongs into the live region?', 'Only the text. No buttons, and it must be there from the beginning.'],
      ['Why do you pause all messages?', 'Otherwise another one disappears, the list moves, and the click hits the wrong button.']
    ],
    takeaways: [
      'Three parts: list with clocks, picture, announcement.',
      'A store outside of React: callable from anywhere, easy to test.',
      'Time runs only for what is visible.',
      'A set of reasons to wait, for all messages at once.',
      'Errors stay and do not count.',
      'The live regions are there from the beginning and hold only text.',
      'Never take the focus. Offer a key, and bring the focus back.',
      'Count the same message instead of repeating it.'
    ],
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
      good: [
        'Toast store outside React: list, clocks, and a `Set` of holds (pointer, focus, hidden). Only visible, timed toasts tick; errors stay and do not count towards the max of 3. Separate `pause()` calls for hover and focus subtract the time twice.',
        'Pause all toasts, or the list shifts under the mouse. Live regions exist from the start and hold only text. Never steal focus: F8 jumps there, and focus returns when the pressed button disappears.'
      ],
      code: { lang: 'js', tags: ['react', 'timers', 'accessibility', 'live regions'], src: "function update(next = list) {\n  list = next;\n  const timed = list.filter(t => t.ms !== Infinity).slice(0, max);\n  shown = list.filter(t => t.ms === Infinity || timed.includes(t));\n  const running = holds.size ? [] : timed;\n  // stop the clocks that should not run (left -= now - since), start the others\n  listeners.forEach(tell => tell());\n}\nhold(why) { holds.add(why); update(); }\nrelease(why) { holds.delete(why); update(); }" }
    }
  });
})();
