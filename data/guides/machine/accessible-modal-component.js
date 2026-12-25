(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the stack from the side, the focus, and who may be used.
  const fr = (layers, focus, state, note, k = 'd-dim') => `${layers.map(([t, c], i) => B(20 + i * 26, 104 - i * 42, 270, 34, c, [t, i === layers.length - 1 ? 'd-bold d-small' : S])).join('')}${T(440, 30, 'focus', S + ' d-mid')}${B(360, 40, 160, 38, 'f-blue', [focus, 'd-bold d-small'])}${T(620, 30, 'state in React', S + ' d-mid')}${B(540, 40, 160, 38, state[1], [state[0], 'd-mono d-small'])}${T(530, 122, note, k + ' d-small d-mid')}`;

  registerGuide('accessible-modal-component', {
    schema: 2,
    id: 'accessible-modal-component', track: 'machine', order: 23, level: 'Hard',
    title: 'Accessible Modal Dialog (focus trap, inert background, stacking)',
    concepts: ['react', 'accessibility', 'dialog', 'focus management', 'portals', 'machine coding'],
    build: {
      time: '60 min',
      needs: [
        'Focus moves in, stays in and returns',
        'Background is inert and does not scroll',
        'Escape and backdrop close it',
        'Modals on top of modals'
      ]
    },
    verified: '2026-12-25',
    goal: 'A workshop that makes snow globes needs a window to edit an order, and on top of it a second one that asks "Really cancel it?". You write `<Modal open onClose>` in twenty minutes, and it works. Then somebody presses Escape twice while it is saving. Somebody marks a text with the mouse and lets go outside. In development, the window closes by itself. By the end of this guide you will be able to build a modal component that survives all of this, and explain for every line which mistake it prevents.',
    question: ['Build a reusable `<Modal open onClose>` in React: focus, inert background, Escape, a click outside, no scrolling, and one modal on top of another.'],
    ask: [
      'Who **decides** whether the window is open: React or the browser?',
      'What happens when the browser closes it **by itself**?',
      'What has to be right when a second window lies **on top** of the first?',
      'How do you do it **without** `<dialog>`, if the interviewer asks for that?'
    ],
    plain: 'The parent says: open. The user says: away with it. The browser has an opinion as well. How do you write a component in which all three always agree?',
    expects: [
      'That you take the native `<dialog>` and explain what it does for you.',
      'That the parent **owns** the state, and the window only **asks** to be closed.',
      'That you handle the case where the browser closes **without asking**.',
      'That you find the traps: StrictMode, events that rise through React, dragging, the count of scroll locks.',
      'That you can build the inert background and the stack **by hand**, too.'
    ],
    words: [
      ['Controlled', 'The parent holds `open`. The component only reports wishes with `onClose`.'],
      ['Modal', 'The rest of the page cannot be used while it is open.'],
      ['`showModal()`', 'The method of `<dialog>` that opens it as modal.'],
      ['`cancel`', 'The event when Escape is pressed. It can be stopped, but not always.'],
      ['`close`', 'The event after closing, whoever did it.'],
      ['Inert', 'Cannot be clicked, cannot be focused, not read out.'],
      ['Focus trap', 'Keeps the Tab key inside. With an inert background, it is not needed.'],
      ['Stack', 'Several windows on top of each other. Only the top one is alive.'],
      ['Portal', 'React draws something in another place of the document, but it stays a child in React.'],
      ['Bubbling', 'An event rises from the inside to the outside. In React it rises through the components.'],
      ['Layout effect', '`useLayoutEffect`: runs before the browser draws, and tidies up before the element is removed.'],
      ['StrictMode', 'In development, React runs every effect, tidies up and runs it again, to find mistakes.'],
      ['Scroll lock', 'The page behind the window cannot be scrolled.'],
      ['`closedby`', 'An attribute of `<dialog>`: which actions of the user may close it.']
    ],
    prereqs: [['accessible-modal-dialog-element', 'what the native element does'], ['custom-modal-overlay', 'the same without React'], ['keyboard-navigation-focus', 'how focus works']],
    analogy: {
      title: 'the glass dome in the snow globe workshop',
      paras: [
        'Ottilie works on one globe at a time. She puts a glass dome over the table, and only what is under the dome can be touched. If a question comes up in the middle of the work, she puts a smaller dome into the big one. First the small one has to go, then the big one. And when all are gone, she takes up the tool that she had put down.',
        'There is one rule in the workshop: nobody lifts a dome themselves. One asks Ottilie, and she lifts it or says "not now, the glue is wet". Only the fire alarm does not ask. If it rings, the domes fly up, and she must notice it. Otherwise she goes on believing for the rest of the day that there is a dome on the table.'
      ]
    },
    figures: [
      {
        id: 'ask', viewBox: '0 0 720 226', title: 'Everybody asks, one decides',
        desc: 'Escape, a click outside and a button lead to onClose, the question to the parent. The parent sets open to false. The effect calls close on the dialog. A dashed way shows the exception: the browser closes by itself, and the event close reports it afterwards.',
        caption: 'The way is a **circle** in one direction: wish, state, effect. The exception has its own way back.',
        svg: `${['Escape', 'click outside', 'button'].map((t, i) => `${B(14, 18 + i * 46, 126, 36, 'f-grey', [t, R])}${A(`M140 ${36 + i * 46} L196 ${70 + i * 12}`)}`).join('')}${B(200, 56, 126, 52, 'f-yellow', ['onClose(...)', 'd-mono d-small d-bold'], ['a wish', S])}${A('M326 82 H376')}${B(380, 56, 140, 52, 'f-blue', ['the parent', 'd-bold d-small'], ['open = false', M])}${A('M520 82 H570')}${B(574, 56, 132, 52, 'f-green', ['effect', 'd-bold d-small'], ['dialog.close()', M])}
          ${B(380, 168, 326, 40, 'f-orange', ['the browser closes it by itself', R])}${A('M380 188 H263 V112')}${T(180, 180, 'event close:', S + ' d-mid')}${T(180, 198, 'told afterwards', S + ' d-mid')}`
      },
      {
        id: 'agree', viewBox: '0 0 720 200', title: 'Do they agree?',
        desc: 'Four cases. React open, browser open: fine. React closed, browser closed: fine. React open, browser closed: the button does nothing any more. React closed, browser open: a window that cannot be closed.',
        caption: 'The case below on the left is the usual one: after Escape, the button to open is **dead**, because `open` is already `true`.',
        svg: `${T(290, 24, 'window visible', 'd-bold d-small d-mid')}${T(570, 24, 'window not visible', 'd-bold d-small d-mid')}${T(14, 72, 'open = true', M)}${T(14, 146, 'open = false', M)}${B(156, 40, 268, 56, 'f-green', ['they agree', 'd-bold d-small'])}${B(436, 40, 268, 56, 'f-red', ['the button is dead', 'd-bold d-small'], ['React thinks: nothing to do', S])}${B(156, 114, 268, 56, 'f-red', ['cannot be closed', 'd-bold d-small'], ['nobody calls close()', S])}${B(436, 114, 268, 56, 'f-green', ['they agree', 'd-bold d-small'])}`
      },
      {
        id: 'drag', viewBox: '0 0 720 206', title: 'Pressed inside, released outside',
        desc: 'The user marks a text in the window with the mouse, moves outside and lets go there. The browser fires a click on the nearest common parent, and this is the dialog itself. It looks like a click on the dark area. The remedy: remember where the pointer went down.',
        caption: 'The browser reports a **click on the dialog**. Only the start of the movement shows that it was none.',
        svg: `${B(14, 14, 420, 176, 'f-grey', ['', R])}${T(30, 36, 'dark area', S)}${B(90, 52, 220, 104, 'f-blue', ['', R])}${T(200, 78, 'Note', S + ' d-mid')}${B(106, 90, 188, 32, 'f-yellow', ['more snow', R])}${L('M200 106 H384', 'd-line d-dash')}${A('M370 106 H396')}${T(150, 142, '1 pressed', 'd-bold d-small d-mid')}${T(372, 94, '2 released', 'd-bold d-small d-mid')}${B(460, 40, 246, 44, 'f-red', ['click on: dialog', M], ['closes, text gone', S])}${B(460, 120, 246, 44, 'f-green', ['pointerdown on: input', M], ['so it was no click outside', S])}`
      },
      {
        id: 'locks', viewBox: '0 0 720 246', title: 'Three ways to lock scrolling, two windows',
        desc: 'Order: A opens, B opens, A closes, B closes. Simple: hidden, hidden, scrolls although B is open, scrolls. Save and restore: hidden, hidden, scrolls although B is open, and at the end hidden for ever. Counter: hidden, hidden, hidden, scrolls.',
        caption: '"Save the old value and put it back" sounds careful, and in this order it leaves a page that can **never** be scrolled again.',
        svg: `${['A opens', 'B opens', 'A closes', 'B closes'].map((t, i) => T(242 + i * 132, 26, t, 'd-bold d-small d-mid')).join('')}${[['set and clear', ['hidden', 'hidden', 'scrolls', 'scrolls'], [2]], ['save, put back', ['hidden', 'hidden', 'scrolls', 'hidden'], [2, 3]], ['count', ['hidden', 'hidden', 'hidden', 'scrolls'], []]].map(([n, v, bad], r) => `${T(14, 72 + r * 58, n, R)}${v.map((t, i) => B(182 + i * 132, 46 + r * 58, 120, 42, bad.includes(i) ? 'f-red' : 'f-green', [t, bad.includes(i) ? 'd-bold d-small' : R])).join('')}`).join('')}${T(440, 232, 'red: wrong at this moment', S + ' d-mid')}`
      },
      {
        id: 'strict', viewBox: '0 0 720 176', title: 'Why it closes by itself in development',
        desc: 'In StrictMode: showModal, then the tidying calls close, then showModal again. The event close comes later, when the dialog is already open again. A handler that calls onClose without looking closes the window. The check dialog.open prevents this.',
        caption: 'The event is **old news** when it arrives. So look at the dialog before you believe it.',
        svg: `${[['showModal()', 'f-blue'], ['close()', 'f-orange'], ['showModal()', 'f-blue'], ['event close', 'f-yellow']].map(([t, k], i) => `${B(14 + i * 180, 22, 152, 42, k, [t, 'd-mono d-small d-bold'])}${i < 3 ? A(`M${166 + i * 180} 43 H${190 + i * 180}`) : ''}`).join('')}${T(90, 84, 'effect', S + ' d-mid')}${T(270, 84, 'tidying up', S + ' d-mid')}${T(450, 84, 'effect again', S + ' d-mid')}${T(630, 84, 'too late', S + ' d-mid')}${B(200, 108, 240, 46, 'f-red', ['onClose() at once', 'd-bold d-small'], ['the window disappears', S])}${B(464, 108, 242, 46, 'f-green', ['first: dialog.open?', M], ['yes, so ignore the event', S])}`
      }
    ],
    steppers: [{
      id: 'stack', viewBox: '0 0 720 152', title: 'Two windows and one save',
      desc: 'Seven frames with the stack from the side, the focus and the state. 1: page. 2: edit window. 3: question on top. 4: Escape closes only the question. 5: saving, busy. 6: Escape is ignored. 7: saved, closed, focus back at the button.',
      svg: `<g class="step-frame" data-caption="Step 1: only the page. The focus is on the button Edit the order. Nothing is inert.">${fr([['page', 'f-blue']], 'Edit the order', ['nothing open', 'f-grey'], 'everything can be used')}</g>
        <g class="step-frame" data-caption="Step 2: the parent sets editing to true. The effect calls showModal. The page is inert, the window gets the focus. The browser remembers the button.">${fr([['page', 'f-grey'], ['Lighthouse globe', 'f-blue']], 'field Note', ['editing', 'f-blue'], 'the page behind it is inert')}</g>
        <g class="step-frame" data-caption="Step 3: Cancel the order opens the second window. It lies on top, because it was opened later. Now the first window is inert as well.">${fr([['page', 'f-grey'], ['Lighthouse globe', 'f-grey'], ['Really cancel it?', 'f-blue']], 'Keep it', ['editing, asking', 'f-blue'], 'only the top one is alive')}</g>
        <g class="step-frame" data-caption="Step 4: Escape. Only the upper window gets the event. It asks its parent, and asking becomes false. The focus is back on Cancel the order, in the first window.">${fr([['page', 'f-grey'], ['Lighthouse globe', 'f-blue']], 'Cancel the order', ['editing', 'f-blue'], 'one Escape, one window', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: Save. The window gets busy. The attribute closedby changes to none, so that the browser does not react to Escape either.">${fr([['page', 'f-grey'], ['Lighthouse globe', 'f-yellow']], 'Saving...', ['editing, busy', 'f-yellow'], 'please wait', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: Escape, twice, and a click outside. Nothing happens. Without closedby, the second Escape would close the window in spite of preventDefault.">${fr([['page', 'f-grey'], ['Lighthouse globe', 'f-yellow']], 'Saving...', ['editing, busy', 'f-yellow'], 'Escape, Escape, click: nothing', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: it is saved. The parent sets editing to false, the effect tidies up with close, and the browser puts the focus back on the button where everything began.">${fr([['page', 'f-blue']], 'Edit the order', ['nothing open', 'f-grey'], 'back where it began', 'd-good')}</g>`
    }],
    bigPicture: [
      'What a modal has to do is explained in the guide about the element `<dialog>`: a name, the focus, an inert page, a way out. The browser does most of it. The difficult part of the **component** is something else: there are two who know whether the window is open. React has a state, and the browser has a dialog. If they do not agree, strange things happen.',
      { figure: 'agree' },
      'So there is one rule: **the parent decides**. Escape, a click outside and the button only express a wish. The parent changes its state, and an effect carries this over to the browser. And for the case that the browser acts by itself, it reports it afterwards.',
      { figure: 'ask' }
    ],
    stepsIntro: ['Marlow Snow Globes takes orders by phone. Ottilie edits them in a window, Barnaby writes the component. A plan for 60 minutes: the dialog with effect and name (10), Escape and the way back (10), a click outside (5), two windows (10), busy (5), tests (15), questions (5). All tests of this guide ran in jsdom with React 19.3.1, on a **copy of the steps** in the HTML standard, because jsdom knows no `showModal()`. A real browser was not used.'],
    steps: [
      {
        title: 'carry the state over with a layout effect',
        body: [
          'If `open` is true, the effect calls `showModal()`. Its tidying function calls `close()`. This covers three cases: `open` becomes false, the component is removed, and StrictMode.',
          'Why `useLayoutEffect` and not `useEffect`? Because of the second case. If somebody writes `{on && <Modal open ...>}`, React removes the whole dialog. The tidying of a normal effect runs **after** that. Then the dialog is no longer in the document, and the browser gives the focus to nobody. A layout effect tidies up while the element is still there. In the test, the focus was lost with `useEffect` and came back with `useLayoutEffect`.',
          'You do not have to remember the button yourself. `showModal()` does that.'
        ]
      },
      {
        title: 'turn Escape into a question',
        body: [
          'On `cancel`, call `preventDefault()` and then `onClose(\'escape\')`. Now nothing closes until the parent has agreed. If it has a good reason, such as unsaved text, it does nothing, and the window stays.',
          'But the browser has the last word. If somebody presses Escape twice without doing anything in between, the second one cannot be stopped. So there must also be `onClose` on the element. It reports what has already happened, and the parent adjusts its state.',
          'The check is `open && !dialog.open`: the parent still believes it is open, and it is not. If the parent has closed it itself, `open` is already false, and `onClose` is not called a second time.'
        ]
      },
      {
        title: 'expect the event that comes too late',
        body: [
          { figure: 'strict' },
          'The event `close` is not fired at once, but a little later. In StrictMode, the dialog has been opened again by then. Without the check, `onClose` is called, the parent closes, and in development a window that is open from the beginning disappears at once.',
          'This looks like a mistake of React, and many people then switch StrictMode off. But it is a real gap: if somebody closes and opens quickly, the same happens in production.'
        ]
      },
      {
        title: 'recognise a real click outside',
        body: [
          { figure: 'drag' },
          'A click on the dark area arrives at the dialog itself. For this, the dialog must have no padding of its own. All the content lies in an inner element.',
          'But that is not enough. Whoever marks a text and lets go outside also causes a click on the dialog. So remember on `pointerdown` whether the movement began outside. Only if both are true, it is meant.',
          'Newer browsers can do this with `closedby="any"`. For a component that must ask the parent first and works in older browsers, the few lines are still useful.'
        ]
      },
      {
        title: 'put windows on top of each other',
        body: [
          { stepper: 'stack' },
          'The native dialog manages the stack itself: what is opened last lies on top, everything else is inert, Escape goes to the top one. You do not need a `z-index` or a list.',
          'There is one trap in React. In the browser, `cancel` and `close` do not rise to the parents. In React they do, through the **component tree**. If the question stands inside the first window, its Escape also arrives at `onCancel` of the outer one, and both close. In the test this happened. The remedy is one line: `if (e.target !== e.currentTarget) return`.',
          'For the same reason, a click in a window can start the `onClick` of a card in which `<Modal>` stands. This also happens with a portal. So place the modal **next to** the card and not in it.'
        ]
      },
      {
        title: 'lock the scrolling only once',
        body: [
          { figure: 'locks' },
          'With the native dialog, CSS is enough: `html:has(dialog:modal) { overflow: hidden }`. As long as any modal is open, the rule applies. There is nothing to count and nothing to forget.',
          'If you do it with JavaScript, count: lock at the first one, unlock at the last one. The two shorter ways fail as soon as two windows overlap. And they fail in a way that nobody sees in a test with a single window.'
        ]
      },
      {
        title: 'protect a running save',
        body: [
          'While something is being saved, the window should not disappear, or nobody learns whether it worked. The property `busy` switches all ways off: the wishes are ignored, and `closedby="none"` tells the browser to ignore Escape as well. Without this attribute, the second Escape closed the window in the test.',
          'A browser that does not know `closedby` closes at the second Escape. That is bearable, because `onClose` reports it. The save goes on, and the page shows the result. But do not keep anybody waiting without an end: after a few seconds, an error message has to come, and the window has to be free again.',
          { callout: { kind: 'staff', paras: ['The children are only rendered while the window is open. Otherwise the text of the last order would still be in the field when the next one is opened. In the test with this line left out, "more snow" was still there.'] } }
        ]
      }
    ],
    stepsAfter: [
      'And if the interviewer says: "Without `<dialog>`, please"? Then three things have to be built, and all three can come from **one** list. Put each open window at the end of the list. After each change, go through the children of `body` and set `inert` on all of them except the last window. If the list is empty, nothing is inert. The scroll lock depends on the same list, so there is nothing to count.',
      'The order when closing is important: first make the page usable again, then set the focus. An inert button cannot have the focus, and `focus()` says nothing if it fails.',
      'Do you need a focus trap in addition? With `inert`, no. There is nothing else to reach. If the interviewer still wants one, it is this: on Tab at the last element, go to the first, and on Shift+Tab at the first, go to the last. Say what makes it fragile: the list of focusable elements changes while the window is open, and a video or an embedded page inside it does not follow the rule.'
    ],
    staffIntro: 'A staff-level answer adds four points: the shape of the interface, routes, movement when closing, and foreign libraries in your window.',
    staffPoints: [
      { title: 'A small interface with few properties', body: [
        '`open`, `onClose`, `title`, `busy`, `children`. Everything else is a wish of a single team: footer, size, icon, cross on or off. After two years, there are thirty properties, and nobody dares to change one.',
        'Better are parts that one puts together, such as `Modal.Title` and `Modal.Actions`, or simply `children`. But the name must stay required. A modal without a title should be an error in the editor.',
        'The reason that `onClose` passes on, such as `escape` or `outside`, costs nothing. The parent can use it to ask about unsaved text only when somebody leaves by accident.'
      ] },
      { title: 'Where does the state belong?', body: [
        'If the window shows something with an identity of its own, such as order 4711, it belongs into the address. Then the back button closes it, a link opens it, and reloading does not lose it. In that case, `open` is not a `useState`, but comes from the router, and `onClose` navigates. The component does not notice the difference. This is the advantage of a controlled component.'
      ] },
      { title: 'Movement when closing', body: [
        'If the children disappear at once when `open` becomes false, the window shrinks before it has faded out. Either there is no movement when closing, which is quite all right for a tool, or the children stay until the transition has ended. With `transition-behavior: allow-discrete`, CSS can do the hiding, but React must not remove the content too early.',
        'Never wait for `transitionend` in order to change the state. If movement is switched off in the system, the event never comes, and the window stays open for ever.'
      ] },
      { title: 'Things that break out of the window', body: [
        'Select boxes, calendars and hints from libraries often draw themselves at the end of `body`. Below a native modal, they are inert: visible perhaps, but dead. Give them the dialog as their container, or use `popover`, which lies above and works if it stands inside the dialog.',
        'The same applies to messages such as "Saved". Whoever builds the message system and the modal should talk to each other once.'
      ] }
    ],
    walks: [
      { label: 'Modal.jsx, on the native dialog', lang: 'jsx',
        code: `import { useId, useLayoutEffect, useRef } from 'react';

export function Modal({ open, onClose, title, busy = false, children }) {
  const ref = useRef(null);
  const startedOutside = useRef(false);
  const id = useId();

  // React decides, the browser follows
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open) return;
    dialog.showModal();
    return () => dialog.close();              // also when the component is removed
  }, [open]);

  const ask = reason => { if (!busy) onClose(reason); };

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={id}
      closedby={busy ? 'none' : 'closerequest'}
      onCancel={e => {                        // Escape: do not close yet, ask first
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        ask('escape');
      }}
      onClose={e => {                         // closed by the browser, without asking
        if (open && !e.currentTarget.open) onClose('browser');
      }}
      onPointerDown={e => { startedOutside.current = e.target === e.currentTarget; }}
      onClick={e => {
        if (e.target === e.currentTarget && startedOutside.current) ask('outside');
      }}
    >
      {open && (
        <div className="modal-body">
          <h2 id={id}>{title}</h2>
          {children}
        </div>
      )}
    </dialog>
  );
}`,
        notes: [
          'Every condition in this file was taken out once, and each time one of the ten tests failed. So nothing in it is only decoration.',
          '`closedby` is written in small letters here. It goes into the HTML as it is.'
        ] },
      { label: 'Order.jsx: two windows and a save', lang: 'jsx',
        code: `import { useState } from 'react';
import { Modal } from './Modal';

export function Order({ save, onRemove, log = () => {} }) {
  const [editing, setEditing] = useState(false);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try { await save(new FormData(e.target).get('note')); setEditing(false); }
    finally { setBusy(false); }
  }

  return (
    <>
      <button type="button" onClick={() => setEditing(true)}>Edit the order</button>

      <Modal open={editing} busy={busy} title="Lighthouse globe, two pieces" onClose={r => { log(r); setEditing(false); }}>
        <form onSubmit={submit}>
          <label>Note <input name="note" /></label>
          <button disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </form>
        <button type="button" onClick={() => setAsking(true)}>Cancel the order</button>
      </Modal>

      <Modal open={asking} title="Cancel the lighthouse globe?" onClose={() => setAsking(false)}>
        <button type="button" onClick={() => setAsking(false)}>Keep it</button>
        <button type="button" onClick={() => { setAsking(false); setEditing(false); onRemove(); }}>Cancel it</button>
      </Modal>
    </>
  );
}`,
        notes: [
          'The question stands next to the first window, not in it. So the events cannot get mixed up at all.',
          'If saving fails, the window stays open with the text in it. What is missing here is the error message, and in the interview you should say so.'
        ] },
      { label: 'five of the ten tests', lang: 'jsx',
        code: `import { StrictMode, useState } from 'react';
import { render, screen, cleanup, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { Modal } from './Modal';
import { Order } from './Order';

afterEach(() => { cleanup(); document.body.click(); });   // a click, so that Escape can be stopped again
const button = name => screen.getByRole('button', { name });
const title = () => window.modalOnTop()?.querySelector('h2').textContent ?? 'none';
const escape = () => act(async () => { window.pressEscape(); await new Promise(r => setTimeout(r, 5)); });

test('two windows: Escape closes only the upper one', async () => {
  const user = userEvent.setup();
  render(<Order />);
  await user.click(button('Edit the order'));
  await user.click(button('Cancel the order'));
  expect(title()).toBe('Cancel the lighthouse globe?');
  await escape();
  expect(title()).toBe('Lighthouse globe, two pieces');
  expect(document.activeElement).toBe(button('Cancel the order'));
});

test('while it is saving, nothing closes it', async () => {
  const user = userEvent.setup(), log = vi.fn();
  let done;
  render(<Order log={log} save={() => new Promise(r => { done = r; })} />);
  await user.click(button('Edit the order'));
  await user.click(button('Save'));
  await escape(); await escape();
  await user.click(window.modalOnTop());                  // outside
  expect(title()).toBe('Lighthouse globe, two pieces');
  expect(log).not.toHaveBeenCalled();
  await act(async () => { done(); });
  expect(title()).toBe('none');
});

test('marking text and letting go outside does not close it', async () => {
  const onClose = vi.fn();
  render(<Modal open title="Note" onClose={onClose}><input aria-label="Text" /></Modal>);
  const dialog = window.modalOnTop();
  fireEvent.pointerDown(screen.getByLabelText('Text'));   // pressed inside ...
  fireEvent.click(dialog);                                // ... released outside
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.pointerDown(dialog);
  fireEvent.click(dialog);
  expect(onClose).toHaveBeenCalledWith('outside');
  fireEvent.click(screen.getByLabelText('Text'));         // a key press, no pointer
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('removed from the page while open: the focus still goes back', async () => {
  const user = userEvent.setup();
  function Page() {
    const [on, setOn] = useState(false);
    return <><button onClick={() => setOn(true)}>Open</button>
      {on && <Modal open title="Note" onClose={() => {}}><button onClick={() => setOn(false)}>Done</button></Modal>}</>;
  }
  render(<Page />);
  await user.click(button('Open'));
  await user.click(button('Done'));
  expect(document.activeElement).toBe(button('Open'));
});

test('already open at the start, in StrictMode', async () => {
  const onClose = vi.fn();
  render(<StrictMode><Modal open title="Note" onClose={onClose} /></StrictMode>);
  await act(async () => { await new Promise(r => setTimeout(r, 5)); });
  expect(title()).toBe('Note');
  expect(onClose).not.toHaveBeenCalled();
});`,
        notes: [
          '`window.pressEscape` and `window.modalOnTop` belong to the copy of the dialog steps, not to a library. In a real project, run the same tests with Playwright: `page.keyboard.press(\'Escape\')` and `expect(button).toBeFocused()`.',
          'The library functions also ran on a small stand-in here, because Testing Library and Vitest were not installed.'
        ] },
      { label: 'byHand.jsx: without the native element', lang: 'jsx',
        code: `import { useId, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const stack = [];                               // open windows, the top one last

function closeTheRest() {                       // everything but the top one is inert
  const top = stack.at(-1);
  for (const el of document.body.children) el.toggleAttribute('inert', Boolean(top) && el !== top);
  document.documentElement.style.overflow = top ? 'hidden' : '';
}

export function HandModal({ onClose, title, children }) {
  const ref = useRef(null);
  const id = useId();

  useLayoutEffect(() => {
    const box = ref.current;
    const before = document.activeElement;
    stack.push(box);
    closeTheRest();
    (box.querySelector('[data-first-focus]') ?? box).focus();
    return () => {
      stack.splice(stack.indexOf(box), 1);
      closeTheRest();                           // first open the page again ...
      before?.focus();                          // ... then the focus can go there
    };
  }, []);

  return createPortal(
    <div ref={ref} className="modal" role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}
      onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); onClose('escape'); } }}>
      <h2 id={id}>{title}</h2>
      {children}
    </div>,
    document.body
  );
}`,
        notes: [
          'In the test with two windows, the children of `body` were: page inert, A inert, B alive. After Escape: page inert, A alive. After the second one: nothing inert, and the focus back on "Open A".',
          'This version is mounted only while it is open: `{on && <HandModal ... />}`. What it does not do: a click outside, and elements that were inert before for another reason.'
        ] }
    ],
    demos: [
      {
        title: 'The order, with two real windows',
        intro: 'Two native dialogs of your browser. Open the order, then the question. Press Escape and read the list of what happened.',
        markup: `<div class="demo-controls"><button type="button" class="mo-open">Edit the order</button><label><input type="checkbox" class="mo-drag" checked> check where the mouse was pressed</label></div>
          <dialog class="mo-a" aria-labelledby="mo-ta"><div class="mo-body"><h3 id="mo-ta">Lighthouse globe</h3><p><label>Note <input class="mo-note" value="more snow"></label></p><p class="mo-state"></p><button type="button" class="mo-save">Save</button> <button type="button" class="mo-ask">Cancel the order</button> <button type="button" class="mo-x">Close</button></div></dialog>
          <dialog class="mo-b" aria-labelledby="mo-tb"><div class="mo-body"><h3 id="mo-tb">Really cancel it?</h3><button type="button" class="mo-keep">Keep it</button> <button type="button" class="mo-yes">Cancel it</button></div></dialog>
          <div class="demo-stage"><ol class="mo-log"></ol></div><p class="demo-readout mo-read" aria-live="polite"></p>`,
        css: '.mo-a,.mo-b{border:1px solid var(--line);border-radius:12px;background:var(--card);color:inherit;padding:0;max-width:min(92vw,30rem)}.mo-b{max-width:min(84vw,20rem)}.mo-a::backdrop,.mo-b::backdrop{background:rgb(0 0 0/.5)}.mo-body{padding:18px 20px}.mo-body h3{margin:0 0 .5em}.mo-log{margin:0;padding-left:1.4em;min-height:4em}',
        js(root, G) {
          const $ = s => root.querySelector(s), a = $('.mo-a'), b = $('.mo-b'), lines = []; let busy = false, timer = 0;
          const log = t => { lines.push(t); G.put($('.mo-log'), lines.slice(-7).map(x => G.el('li', {}, x))); G.put($('.mo-read'), t); };
          const open = (d, t) => { if (typeof d.showModal !== 'function') { log('This browser does not know showModal().'); return; } if (!d.open) { d.showModal(); log(t + ' is open.'); } };
          const wire = (d, name, isBusy) => {
            let outside = false;
            const ask = why => { if (isBusy()) { log(`${name}: ${why}, but it is saving. No.`); return; } log(`${name}: ${why}. The parent says yes.`); d.close(); };
            d.addEventListener('cancel', e => { e.preventDefault(); ask('Escape'); });
            d.addEventListener('pointerdown', e => { outside = e.target === d; });
            d.addEventListener('click', e => { if (e.target !== d) return; if (outside || !$('.mo-drag').checked) ask('click outside'); else log(`${name}: pressed inside, released outside. That is no wish.`); });
            d.addEventListener('close', () => { const f = document.activeElement; log(`${name} is closed. Focus: ${f && f !== document.body ? '"' + f.textContent.trim() + '"' : 'nowhere'}.`); });
          };
          wire(a, 'Order', () => busy); wire(b, 'Question', () => false);
          const setBusy = v => { busy = v; a.setAttribute('closedby', v ? 'none' : 'closerequest'); $('.mo-save').textContent = v ? 'Saving...' : 'Save'; G.put($('.mo-state'), v ? 'Please wait three seconds.' : ''); };
          $('.mo-open').addEventListener('click', () => open(a, 'Order')); $('.mo-ask').addEventListener('click', () => open(b, 'Question')); $('.mo-x').addEventListener('click', () => { if (!busy) a.close(); });
          $('.mo-keep').addEventListener('click', () => b.close()); $('.mo-yes').addEventListener('click', () => { b.close(); if (!busy) a.close(); });
          $('.mo-save').addEventListener('click', () => { if (busy) return; setBusy(true); log('Saving begins.'); clearTimeout(timer); timer = setTimeout(() => { setBusy(false); log('Saved.'); a.close(); }, 3000); });
          G.put($('.mo-read'), 'Open the order.');
        },
        read: 'Try three things: mark the text in the field with the mouse and let go outside. Press Save and then Escape twice. Switch the check off and mark the text again.'
      },
      {
        title: 'Who unlocks the page?',
        intro: 'Open and close two windows in any order. Three ways to lock scrolling run at the same time.',
        markup: `<div class="demo-controls"><button type="button" class="lk-a">Open A</button><button type="button" class="lk-b">Open B</button><button type="button" class="lk-r">Start again</button></div>
          <div class="demo-stage"><p>Open: <strong class="lk-o"></strong></p><ul class="lk-list"></ul></div><p class="demo-readout lk-read" aria-live="polite"></p>`,
        css: '.lk-list{list-style:none;margin:0;padding:0}.lk-list li{padding:4px 0}.lk-ok{color:#7fe0a8;font-weight:700}.lk-no{color:#ff9d9d;font-weight:700}:root[data-theme="light"] .lk-ok{color:#11683a}:root[data-theme="light"] .lk-no{color:#a11d1d}',
        js(root, G) {
          const $ = s => root.querySelector(s); let open, simple, saved, store, count, path;
          function show() {
            const want = open.size ? 'hidden' : ''; const rows = [['Set and clear', simple], ['Save and put back', saved], ['Count', count > 0 ? 'hidden' : '']];
            G.put($('.lk-o'), open.size ? [...open].join(' and ') : 'nothing'); G.put($('.lk-a'), open.has('A') ? 'Close A' : 'Open A'); G.put($('.lk-b'), open.has('B') ? 'Close B' : 'Open B');
            G.put($('.lk-list'), rows.map(([n, v]) => G.el('li', {}, `${n}: ${v ? 'page is locked' : 'page scrolls'} `, G.el('span', { class: v === want ? 'lk-ok' : 'lk-no' }, v === want ? 'right' : 'wrong'))));
            const wrong = rows.filter(r => r[1] !== want).map(r => r[0]);
            G.put($('.lk-read'), (path.length ? path.join(', ') + '. ' : '') + (!wrong.length ? 'All three are right so far.' : !open.size ? 'Nothing is open, and the page stays locked for ever.' : 'Wrong: ' + wrong.join(' and ') + '.'));
          }
          function reset() { open = new Set(); simple = ''; saved = ''; store = {}; count = 0; path = []; show(); }
          function toggle(w) {
            if (open.has(w)) { open.delete(w); simple = ''; saved = store[w]; count--; path.push('close ' + w); } else { open.add(w); simple = 'hidden'; store[w] = saved; saved = 'hidden'; count++; path.push('open ' + w); }
            show();
          }
          $('.lk-a').addEventListener('click', () => toggle('A')); $('.lk-b').addEventListener('click', () => toggle('B')); $('.lk-r').addEventListener('click', reset); reset();
        },
        read: 'First close them in the usual order: open A, open B, close B, close A. Then the other way round: open A, open B, close A, close B.'
      }
    ],
    mistakes: [
      { wrong: 'Only `onCancel`, no `onClose` on the element.', right: 'If the browser closes it by itself, React does not learn of it. The button to open is dead afterwards.' },
      { wrong: '`useEffect` for closing.', right: 'If the component is removed, it tidies up too late, and the focus is lost. Take `useLayoutEffect`.' },
      { wrong: 'It closes at once in development, so StrictMode goes.', right: 'The event comes late. Check `dialog.open` before you believe it.' },
      { wrong: 'A click on the dialog means a click outside.', right: 'Not if the mouse was pressed inside. Remember `pointerdown`.' },
      { wrong: 'Events of the inner window stay in the inner window.', right: 'In React they rise through the components, also out of a portal. Compare `target` and `currentTarget`.' },
      { wrong: 'Save `overflow` and put it back at the end.', right: 'With two windows, the page can stay locked for ever. Count, or use CSS with `:has()`.' },
      { wrong: 'First the focus, then take `inert` away.', right: 'The other way round. An inert button cannot have the focus.' }
    ],
    say: [
      'I build the modal on the native dialog element, because showModal gives me the top layer, an inert page, the focus and Escape. The component is controlled: the parent holds open, and Escape, a click outside and buttons only call onClose. A layout effect calls showModal, and its cleanup calls close.',
      'The interesting part is that two sides know whether it is open. So on cancel I prevent the default and ask the parent. And I also listen to close, for the case that the browser closes without asking, for example at the second Escape. I only report it if open is still true and the dialog is really closed. That also makes it safe in StrictMode.',
      'Several windows are no problem with the native element: the last one is on top, the rest is inert. I only have to know that React passes cancel and close up through the components, so I compare target and currentTarget. For scrolling, one CSS rule with has is enough.',
      'Without the native element, I keep a list of open windows. After each change, I set inert on everything except the top one, and when closing I first open the page and then set the focus. I test this with real keys: Escape, two windows, a click that began inside, and a save that is running.'
    ],
    follow: [
      ['Why not close it with `dialog.close()` directly in the button?', 'Then the browser would be the owner, and React would hear of it afterwards. It would even work here, because `onClose` reports it. But the parent could no longer say no, for example with unsaved text, and in tests one would have to wait for the event. One direction is easier to follow: state first, then the browser.'],
      ['Do you need a portal?', 'Not with `showModal()`, because the top layer lies above everything, no matter where the element stands. There are two exceptions: a parent with `display: none` hides the dialog as well, and a form inside another form is not allowed. Without the native element, a portal to `body` is needed, or `overflow` and stacking contexts of the parents get in the way.'],
      ['How would you open it from anywhere, without passing state down?', 'With a provider and a function such as `await confirm("Really cancel it?")`, which returns a promise. That is convenient for short questions, because the answer stands where it is needed. Inside, it is the same component with a list in the state. For windows with a form, I stay with a normal state in the parent.'],
      ['What about the back button on a phone?', 'On Android, the back gesture counts as a wish to close, like Escape, in browsers that support it. The dialog gets `cancel`, and nothing has to be added. Do not count on it on an iPhone: there, going back may simply leave the page. If this is important, the window gets an address of its own.'],
      ['How do you test it in a component library?', 'The logic with a few tests in jsdom, though it needs a stand-in for `showModal`. The behaviour with Playwright in three browsers: open, Tab through, Escape, compare the focus, two windows. And once per version, somebody listens with a screen reader whether the title is read out. The tests in the browser are the ones I trust.']
    ],
    quiz: [
      ['Who owns the state `open`?', 'The parent. The modal only asks with `onClose`.'],
      ['Why is there an `onClose` on the element in addition to `onCancel`?', 'Because the browser may close it without asking, for example at the second Escape in a row.'],
      ['Why `useLayoutEffect`?', 'So that `close()` runs before the element is removed. Otherwise, the focus does not return.'],
      ['A window closes at once in StrictMode. Why?', 'The event `close` of the first round arrives after the second `showModal()`.'],
      ['Escape in the inner window closes both. Why?', 'React passes the event up through the component tree. Compare `target` with `currentTarget`.'],
      ['A opens, B opens, A closes, B closes. What happens with "save and put back"?', 'The page stays locked for ever.'],
      ['By hand: which order when closing?', 'First take `inert` away, then set the focus.']
    ],
    takeaways: [
      'The parent decides. Everything else is a wish.',
      'Listen to `cancel` for asking and to `close` for the truth.',
      'Tidy up in a layout effect, so the focus comes back.',
      'Before you believe `close`, look at `dialog.open`.',
      'A click outside must also have begun outside.',
      'In React, dialog events rise through the components.',
      'One rule with `:has()`, or a counter, for scrolling.',
      'By hand: one list, `inert` for all but the last.'
    ],
    related: ['accessible-modal-dialog-element', 'custom-modal-overlay', 'toast-notification-system', 'dropdown-menu-button', 'star-rating'],
    staff: [
      'Few properties, and the title is required.',
      'If it has an identity, put it into the address.',
      'Never wait for `transitionend` to change the state.',
      'Give libraries the dialog as their container.'
    ],
    sources: [
      ['HTML standard: the dialog element', 'https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element'],
      ['WAI: Dialog (Modal) Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/'],
      ['MDN: dialog', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog'],
      ['MDN: inert', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert'],
      ['React: useLayoutEffect', 'https://react.dev/reference/react/useLayoutEffect'],
      ['React: createPortal', 'https://react.dev/reference/react-dom/createPortal'],
      ['React: StrictMode', 'https://react.dev/reference/react/StrictMode']
    ],
    portal: {
      good: [
        'Controlled `<Modal open onClose>` on native `<dialog>`: a layout effect calls `showModal()`, its cleanup `close()`. `onCancel` prevents and asks the parent; `onClose` reports only if `open && !dialog.open` (second Escape, StrictMode).',
        'Traps: React bubbles `cancel` and `close` through components, a drag that ends outside is a click on the dialog, and "save and restore overflow" locks the page for ever with two modals. By hand: one stack, `inert` on all but the top.'
      ],
      code: { lang: 'jsx', tags: ['react', 'accessibility', 'dialog', 'machine coding'], src: "useLayoutEffect(() => {\n  const dialog = ref.current;\n  if (!open) return;\n  dialog.showModal();\n  return () => dialog.close();\n}, [open]);\n\n<dialog ref={ref} aria-labelledby={id}\n  onCancel={e => { if (e.target !== e.currentTarget) return; e.preventDefault(); onClose('escape'); }}\n  onClose={e => { if (open && !e.currentTarget.open) onClose('browser'); }}>\n  {open && <div><h2 id={id}>{title}</h2>{children}</div>}\n</dialog>" }
    }
  });
})();
