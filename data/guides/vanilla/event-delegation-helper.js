(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // The chain from the outer shelf down to the path of the icon, as a column of boxes.
  const chain = ['li (shelf)', 'ul#things', 'li (thing 17)', 'button.claim', 'svg', 'path'];
  const fr = (marks, side, note, k = 'd-dim') => `${chain.map((n, i) => B(40 + i * 22, 8 + i * 36, 170, 30, marks[i] || 'f-grey', [n, M])).join('')}
    ${side.map(([t, c], i) => T(380, 40 + i * 34, t, c)).join('')}${T(360, 236, note, k + ' d-mid')}`;

  registerGuide('event-delegation-helper', {
    schema: 2,
    id: 'event-delegation-helper', track: 'vanilla', order: 4, level: 'Easy',
    title: 'Event Delegation Helper',
    concepts: ['dom', 'events', 'performance', 'accessibility'],
    verified: '2026-12-24',
    goal: 'A lost property office has a list of things that people have handed in: an umbrella, house keys, a canvas bag with a glove inside. Each row has a Claim button with a small icon. New rows are added all day. By the end of this guide you will be able to write `delegate(root, type, selector, handler)`, the small helper that puts one listener on the list and calls you with the right element, and you will know which events it cannot catch and why.',
    question: ['Write an event delegation helper.'],
    ask: [
      'Write `delegate(root, type, selector, handler)` that returns a function to **remove** it.',
      'Why is `event.target.matches(selector)` not enough?',
      'Why must the match be checked to be **inside** `root`?',
      'Which events **do not bubble**, and what other limits does delegation have?'
    ],
    plain: 'Instead of a listener on every button, put one on the list, and work out which button was meant.',
    expects: [
      'That you use **`closest`**, so that a click on an icon inside a button still counts.',
      'That you check the match is **inside `root`**.',
      'That you return a way to **remove** the listener, and accept an `AbortSignal`.',
      'That you know that some events **do not bubble**.',
      'That you keep the buttons real buttons, so that the **keyboard** works.'
    ],
    words: [
      ['Event', 'Something that happened, such as a click or a key press.'],
      ['Listener', 'A function that the browser calls when an event of a chosen type happens.'],
      ['Bubbling', 'After reaching the element, the event travels up through its parents.'],
      ['Capture', 'The first part of the journey, from the window down to the element, before bubbling.'],
      ['Event delegation', 'One listener on a parent does the work for all its children.'],
      ['`event.target`', 'The deepest element the event happened on, for example an icon.'],
      ['`closest(selector)`', 'Starting at an element, walk up and give the first one that matches, or `null`.'],
      ['`matches(selector)`', 'Does this one element match? Yes or no.'],
      ['Selector', 'The CSS way of naming elements, such as `button.claim`.'],
      ['`contains`', '`a.contains(b)` is true if `b` is `a` or lies inside it.'],
      ['`AbortSignal`', 'An object that says "stop". One signal can remove many listeners.'],
      ['Text node', 'The piece of the page tree that holds plain text.'],
      ['SVG', 'A way to draw icons with tags. Its elements are not `HTMLElement`s.'],
      ['Shadow DOM', 'A private tree inside an element, hidden from the page around it.']
    ],
    prereqs: [['dom-events', 'how a click travels and what `addEventListener` does'], ['js-basics', 'functions, variables and `this`']],
    analogy: {
      title: 'one clerk at the desk',
      paras: [
        'The office could hire one clerk for each shelf compartment, to stand there and wait for somebody to ask. With two hundred compartments that is silly, and every new box needs a new clerk. Instead, one clerk sits at the desk. People point at a thing. The clerk looks at what they pointed at, finds the label that belongs to it, and checks that it is one of **their own** shelves.',
        'The desk is `root`. Pointing is the click, and the event travels to the clerk by bubbling. Finding the label is `closest`. Checking that it is the right shelf is `contains`. And if somebody upstairs stops the message before it reaches the desk, the clerk never hears of it.'
      ]
    },
    figures: [
      {
        id: 'path', viewBox: '0 0 720 270', title: 'One click climbs to the list',
        desc: 'A tree from the outer shelf li to the path of an icon. A click lands on the path, the deepest element, and bubbles up through svg, button, li, to the list ul, where the one listener sits.',
        caption: 'The click lands on the **path** of the icon, and bubbling carries it up to the **one listener** on the list.',
        svg: `${chain.map((n, i) => B(40 + i * 44, 8 + i * 42, 170, 32, i === 5 ? 'f-yellow' : i === 1 ? 'f-green' : 'f-grey', [n, M])).join('')}
          ${T(470, 40, 'listener on ul#things', 'd-good')}${A('M466 46 H256 V60', '-good')}${T(470, 232, 'event.target', 'd-warn')}${A('M466 232 H436', '')}${T(12, 250, 'bubbling goes up', S)}${A('M20 236 V90')}`
      },
      {
        id: 'matches', viewBox: '0 0 720 214', title: 'matches looks once, closest climbs',
        desc: 'Left: matches asks only the path, which is not a button, so nothing happens. Right: closest asks path, then svg, then the button, which matches, and returns it.',
        caption: '`matches` asks **one** element. `closest` climbs until it finds one.',
        svg: `${T(175, 22, 'target.matches(\'button\')', 'd-mono d-mid')}${T(545, 22, 'target.closest(\'button\')', 'd-mono d-mid')}
          ${B(100, 34, 150, 30, 'f-grey', ['button', M])}${B(100, 84, 150, 30, 'f-grey', ['svg', M])}${B(100, 134, 150, 30, 'f-red', ['path (target)', M])}${T(175, 196, 'no: nothing happens', 'd-bad d-mid')}
          ${B(470, 34, 150, 30, 'f-green', ['button', M])}${B(470, 84, 150, 30, 'f-yellow', ['svg', M])}${B(470, 134, 150, 30, 'f-yellow', ['path (target)', M])}${A('M640 148 V54 H624', '-good')}${T(545, 196, 'yes: the button', 'd-good d-mid')}`
      },
      {
        id: 'root', viewBox: '0 0 720 226', title: 'The match may be outside the list',
        desc: 'The outer box is a shelf, an li. Inside it is the list ul#things, which is root. Inside that are the things, also li. A click on the empty space of the list is closest to the shelf li, which is outside root, so it is rejected.',
        caption: '`closest` does not stop at `root`. You must ask `root.contains(match)`.',
        svg: `<rect class="f-orange" x="8" y="8" width="704" height="208" rx="10"/>${T(24, 34, 'li (shelf), matches the selector li', 'd-small d-text')}
          <rect class="f-blue" x="60" y="52" width="600" height="148" rx="10"/>${T(76, 76, 'ul#things, this is root', 'd-small d-text')}
          ${B(90, 90, 250, 40, 'f-green', ['li thing 17: inside', M])}${B(380, 90, 250, 40, 'f-green', ['li thing 18: inside', M])}
          ${T(360, 168, 'click in an empty spot: closest("li") is the shelf', 'd-small d-bad d-mid')}${T(360, 188, 'root.contains(shelf) is false', 'd-small d-bad d-mid')}`
      },
      {
        id: 'bubble', viewBox: '0 0 720 230', title: 'Which events reach the parent',
        desc: 'A table. click, focusin and mouseover bubble, so a listener on the list hears them. focus and mouseenter do not bubble; a parent hears them only with capture. For focus prefer focusin, and for hover use mouseover with relatedTarget.',
        caption: 'If an event does not bubble, use its **bubbling twin**, or listen in the **capture** phase.',
        svg: `${T(110, 24, 'event', 'd-title d-mid')}${T(330, 24, 'bubbles?', 'd-title d-mid')}${T(560, 24, 'on a parent, use', 'd-title d-mid')}
          ${[['click', 'yes', 'click', 'f-green'], ['focus', 'no', 'focusin', 'f-red'], ['mouseenter', 'no', 'mouseover', 'f-red'], ['keydown', 'yes', 'keydown', 'f-green']].map(([a, b, c, k], i) => B(30, 38 + i * 46, 160, 36, 'f-grey', [a, M]) + B(250, 38 + i * 46, 160, 36, k, [b, 'd-bold']) + B(470, 38 + i * 46, 180, 36, 'f-blue', [c, M])).join('')}`
      },
      {
        id: 'shadow', viewBox: '0 0 720 214', title: 'From outside, a shadow tree looks closed',
        desc: 'A button sits inside a shadow root of a host element. A listener on the page body sees the host as target, not the button, so closest cannot find the button. composedPath shows the real button for an open shadow root. A listener placed inside the shadow root sees the button.',
        caption: 'Outside a shadow tree the target is the **host**. Delegate **inside** the tree instead.',
        svg: `${B(16, 24, 250, 52, 'f-blue', ['listener on body', 'd-bold'], ['target is the host', S])}${A('M270 50 H330', '')}
          <rect class="f-purple" x="338" y="8" width="366" height="196" rx="10"/>${T(354, 32, 'host element', 'd-small d-text')}
          <rect class="f-grey" x="360" y="46" width="322" height="142" rx="8"/>${T(376, 68, '#shadow-root', M)}${B(400, 84, 240, 36, 'f-green', ['button.claim', M])}${B(400, 138, 240, 36, 'f-yellow', ['listener on the shadow root', 'd-small'])}`
      }
    ],
    steppers: [{
      id: 'climb', viewBox: '0 0 720 250', title: 'One click through the helper',
      desc: 'Seven frames with the chain of elements from the shelf li down to the path of the icon. The first five follow a click on the icon: target, bubbling to the list, closest, contains, handler. The last two follow a click in an empty spot of the list, where closest finds the shelf, which is outside the root.',
      svg: `<g class="step-frame" data-caption="Step 1: somebody clicks the icon. The deepest element under the pointer is the path, so event.target is the path.">${fr({ 5: 'f-yellow' }, [['event.target = path', 'd-warn']], 'a click on the icon')}</g>
        <g class="step-frame" data-caption="Step 2: the event bubbles upwards. On ul#things sits the only listener, and it now runs.">${fr({ 1: 'f-blue', 5: 'f-yellow' }, [['listener on ul#things', 'd-accent'], ['runs', 'd-text']], 'one listener for every row')}</g>
        <g class="step-frame" data-caption="Step 3: closest('button.claim') starts at the path and climbs: path is not a button, svg is not, the button is.">${fr({ 3: 'f-green', 4: 'f-red', 5: 'f-red' }, [['closest(\'button.claim\')', 'd-mono'], ['path: no', 'd-bad'], ['svg: no', 'd-bad'], ['button: yes', 'd-good']], 'it stops at the first match')}</g>
        <g class="step-frame" data-caption="Step 4: root.contains(button) asks whether the match is inside the list. It is.">${fr({ 1: 'f-blue', 3: 'f-green' }, [['root.contains(button)', 'd-mono'], ['true', 'd-good']], 'so the match is accepted')}</g>
        <g class="step-frame" data-caption="Step 5: the helper calls the handler, with this set to the button, and the event and the button as arguments.">${fr({ 3: 'f-green' }, [['handler.call(button,', 'd-mono'], ['event, button)', 'd-mono'], ['thing 17 claimed', 'd-good']], 'your code sees the button, not the path', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: now a click in an empty spot of the list, with the selector li. The target is the list itself. closest('li') climbs past the root and finds the shelf.">${fr({ 0: 'f-orange', 1: 'f-yellow' }, [['event.target = ul', 'd-warn'], ['closest(\'li\') = shelf', 'd-mono d-warn']], 'closest does not know about root', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: the shelf is not inside the list, so root.contains(shelf) is false and nothing happens. Without this check, the handler would have run for the shelf.">${fr({ 0: 'f-red', 1: 'f-blue' }, [['root.contains(shelf)', 'd-mono'], ['false: ignored', 'd-bad']], 'the check saved us', 'd-bad')}</g>`
    }],
    bigPicture: [
      'The office page is a list. The shelves are `li` elements, and on a shelf there is a second list, `ul#things`, with one `li` for each thing. A row looks like this: an item name, and a `button.claim` that holds an icon drawn with `<svg>` and the word "Claim".',
      'The thing with number 17 is a black umbrella, 18 a set of house keys, 19 a canvas bag, and inside the bag there is a list with number 20, a glove. The helper must cope with all of them, also with rows that are added later in the day.',
      { figure: 'path' },
      'Two finished guides are close to this one. The guide "The DOM and events" shows delegation on one list. The guide on DOM event phases explains capture and bubbling in detail. Here the subject is the **helper** itself: what it must get right to be reusable.'
    ],
    stepsIntro: ['We build `delegate` in seven steps. After each step we ask what can still go wrong. The behaviour described here was tried in headless Chrome.'],
    steps: [
      {
        title: 'the first version and its bug',
        body: [
          'The obvious version adds a listener to `root` and asks `event.target.matches(selector)`. It works for a plain button with plain text.',
          'On our page it fails. A click on the icon makes the target the `<path>` inside the `<svg>`, and a click on the word "Claim" makes it the `<span>`. Neither matches `button.claim`, so nothing happens. A button with padding works when you click the edge, which makes the bug look random.',
          { figure: 'matches' },
          'So the question is not "is the target a button?" but "is the target **inside** a button?".'
        ]
      },
      {
        title: 'climb with closest',
        body: [
          '`event.target.closest(selector)` starts at the target and walks up, parent by parent, until an element matches. It gives `null` if none does.',
          'One detail about the target. Most mouse events give an element, but some events can give a **text node**: in Chrome, `selectstart` has one when you drag across text. A text node has no `closest`, so the helper starts from its parent element.',
          'And do not test `target instanceof HTMLElement`. The path and the icon are SVG elements, which are not `HTMLElement`s. The helper checks `nodeType`, which is 1 for every element.'
        ]
      },
      {
        title: 'stay inside root',
        body: [
          '`closest` does not know about your `root`. It walks up as far as the top of the page.',
          { figure: 'root' },
          'On the office page the shelf is an `li` and each thing is an `li` too. With `delegate(list, \'click\', \'li\', …)`, a click on an empty spot of the list finds the **shelf**, outside the list. The line `if (!root.contains(match)) return;` rejects it.',
          '`contains` counts the element itself. So if `root` matches the selector, a click on `root` calls the handler for `root`. Usually that is fine. If it is not, add `match !== root`.',
          'A related point: the selector is checked against the **whole page**, not only inside `root`. `delegate(list, \'click\', \'#office button\', …)` works if the button is inside `#office`, even if `root` is deeper.'
        ]
      },
      {
        title: 'handle nesting and give the handler the element',
        body: [
          { stepper: 'climb' },
          'With nested rows, such as the glove inside the bag, `closest` gives the **nearest** one. A click on the glove\'s button reports thing 20, not the bag. If you need every match from inside outwards, call `closest` again from `match.parentElement` in a loop.',
          'Then give the handler the matched element. Call it with `handler.call(match, event, match)`. A normal function sees the element as `this`, and an arrow function gets it as the second argument. `event.target` stays what it was, the deepest element.'
        ]
      },
      {
        title: 'let it be removed',
        body: [
          'Return a function that removes the listener. `removeEventListener` needs the **same** function and the same `capture` value, so the helper must keep its own inner function.',
          'Better still, pass options through to `addEventListener`, so that `{ signal }` works. One `AbortController` can then remove all the listeners of a page part with one call. A signal that is already aborted adds nothing.',
          '`once` needs care. The native `once` removes the listener after the **first event**, even if that event did not match. A click on an empty spot would use it up. The helper therefore removes `once` itself, and only after a real match.'
        ]
      },
      {
        title: 'know which events do not bubble',
        body: [
          { figure: 'bubble' },
          'Delegation listens on a parent, so the event must get there. `focus` does not bubble. `focusin` does, so use it. Another way is to pass `true` as the option, which listens in the **capture** phase: the parent then hears events on their way down.',
          '`mouseenter` does not bubble either. With capture it reaches the parent, but it also fires each time the pointer enters a **child**, such as the icon inside a row. A safer way is `mouseover` together with a test that the pointer really came from outside: `!match.contains(event.relatedTarget)`. `mouseout` with the same test is the matching "leave".',
          { table: { title: 'Events that need another approach', head: ['You want', 'Use', 'Note'], rows: [['focus, blur', '`focusin`, `focusout`', 'they bubble'], ['mouse enters and leaves a row', '`mouseover`, `mouseout`', 'check `relatedTarget`'], ['`load` of an image, `scroll` of a box', 'capture, or listen on the element', 'they do not bubble']] } }
        ]
      },
      {
        title: 'respect the limits',
        body: [
          'A **disabled** button does not send a `click`. In the test with Chrome, a click on a span inside a disabled button produced no `click` at all, not even for a capture listener on the document, although `pointerdown` still arrived. So you cannot use delegation to react to a click on a disabled button.',
          'If a listener further inside calls `stopPropagation()`, the event stops there and your helper is silent. A listener in the capture phase hears it before the inner one, because capture runs first. Do not use this to fight other code without a good reason.',
          { figure: 'shadow' },
          'With **shadow DOM**, a listener outside sees the shadow **host** as the target, so `closest` cannot see the button inside. `event.composedPath()` shows it for an open shadow root. The clean way is to call `delegate(shadowRoot, …)` from the component that owns the tree.',
          'And keep real `<button>` elements. A click from the keyboard, with Enter or Space, reaches the helper like a mouse click. A clickable `div` does not.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A day at the desk, as a bug report' },
      'The clerk, Mrs Okafor, writes: "The Claim button works for some people and not for others." This is the sort of report that the first version produces, and it is worth reading closely. Nothing is random. People who click the white edge of the button reach the `button` itself, and people who click the icon or the word reach something inside it.',
      'To find such a fault, log `event.target` in the listener and click in different places. The log names the element you really hit. If it is not the element you expected, ask which of its parents you meant. That is the question that `closest` answers for you, and the reason the helper starts from the target.',
      { table: { title: 'Symptom and likely cause', head: ['What the clerk sees', 'Likely cause', 'Fix'], rows: [['the button works only near its edge', '`matches` on the target', '`closest`'], ['clicking an empty spot does something', 'no `contains` check', '`root.contains(match)`'], ['rows added today do nothing', 'listeners on each button', 'delegate on the list'], ['nothing happens after one click elsewhere', 'native `once`', 'remove after a match'], ['the focus highlight never shows', '`focus` does not bubble', '`focusin`']] } },
      { h3: 'Questions to ask before you write' },
      'Ask what `root` will be and whether rows are added or removed later. Ask whether the elements are buttons and links, or plain boxes, because this decides the keyboard question. Ask which events are needed: a click helper is small, but hover and focus need the extra rules above. Ask whether components with shadow DOM are involved, because that changes where the listener must go. Each answer changes a line of the helper or a test.',
      'Then say your plan: a listener on `root`, `closest` from the target, a `contains` check, a remove function. Build the plain case first, show the icon bug by clicking it, and fix it. Saying the bug aloud before fixing it shows the interviewer that you know why each line is there, and not only that you remember it. If time is short, say which limits you would handle next, and in which order, so that a small solution does not look like an unfinished one.',
      { h3: 'When not to delegate' },
      'Delegation is a tool, not a rule. If there are two or three buttons that never change, a listener on each is shorter and easier to follow. If the handler needs to stop the event before other code sees it, a listener on the element itself is more reliable. If an event does not bubble and capture gives awkward results, listen on the element.',
      'It is also fine to mix: delegate the clicks for the many rows, and keep a direct listener for the one search field. Choose per event and per element, and write down why, so that the next person does not "tidy" it into the wrong shape. A short comment above the call, saying which events it covers and why, is usually enough.',
      { h3: 'Checklist before you say you are finished' },
      { ordered: ['`closest` and not `matches`.', '`root.contains(match)` before the handler.', 'Text nodes and SVG targets handled.', 'Returns a remove function, and passes `signal` through.', '`once` counts matches, not events.', 'You can name the events that do not bubble, and the limits.'] }
    ],
    staffIntro: 'A stronger answer adds four points: when delegation is worth it, how the helper should treat the handler and its errors, how to test it honestly, and what it means for accessibility.',
    staffPoints: [
      { title: 'Delegate where it pays', body: [
        'Delegation saves memory and set-up work when there are many similar elements, and it covers rows added later, which is often the bigger gain. For three buttons, direct listeners are simpler and clearer.',
        'Very broad listeners have a cost too. A listener on `document` runs for every click on the whole page. Put it on the nearest common parent.'
      ] },
      { title: 'Decide the rules for the handler', body: [
        'Say what happens with `this`, with the second argument and with errors. An exception in your handler does not remove the listener. It is reported like any error in an event listener, and the next click works again.',
        { callout: { kind: 'warn', paras: ['A helper that accepts a selector from outside input can throw: `closest` with an invalid selector raises a `SyntaxError` at each event. A helper for a team might check the selector once, with `root.matches(selector)` inside a `try`, when it is set up.'] } }
      ] },
      { title: 'Test behaviour, not the listener', body: [
        'A test should click the icon, the word, the empty spot and a row added later, and look at what the handler received. The test walk uses jsdom, which is a browser-like tree in Node.',
        'jsdom is not a browser. It does not draw, and it cannot show what a disabled button or a real pointer does. Those points were tried in headless Chrome, and a shipping project should test them in the browsers it supports.'
      ] },
      { title: 'Delegation and accessibility', body: [
        'Delegation changes how you attach listeners, not what an element is. A row that is clickable as a whole still needs a button or link inside it, so keyboard and screen reader users can reach the action.',
        'When rows are added and removed, the focus may vanish with a removed row. Move it to a sensible place, such as the next row, and tell users what changed.'
      ] }
    ],
    walks: [
      { label: 'delegate-first.js: breaks on the icon', lang: 'js',
        code: `// delegate-first.js: breaks on a button with an icon
export function delegateFirst(root, type, selector, handler) {
  root.addEventListener(type, event => {
    if (event.target.matches(selector)) handler(event);
  });
}`,
        notes: [
          'It adds one listener to `root`, which is the right idea.',
          '`matches` asks only the deepest element. A click on the icon or the word gives `false`.',
          'There is no way to remove it, and the handler has to work out the element again.'
        ] },
      { label: 'delegate.js: the complete helper', lang: 'js',
        code: `// delegate.js
export function delegate(root, type, selector, handler, options = {}) {
  const { once = false, ...rest } = typeof options === 'boolean' ? { capture: options } : options;

  function listener(event) {
    let start = event.target;
    if (start.nodeType !== 1) start = start.parentElement;   // a text node
    const match = start?.closest(selector);
    if (!match || !root.contains(match)) return;
    if (once) remove();
    handler.call(match, event, match);
  }

  const remove = () => root.removeEventListener(type, listener, rest);
  root.addEventListener(type, listener, rest);
  return remove;
}`,
        notes: [
          'The first line accepts `true` for capture, as `addEventListener` does, and takes `once` out so that we can handle it ourselves.',
          '`nodeType !== 1` means "not an element". `?.` covers the rare case where there is no parent, such as an event on the document.',
          '`remove` passes the same `rest`, so `capture` matches and the removal works.',
          'With `once`, the listener is removed **before** the handler runs, so a handler that causes the same event again cannot run twice.'
        ] },
      { label: 'office.js: the lost property list', lang: 'js',
        code: `// office.js: the list of the lost property office
import { delegate } from './delegate.js';

export function wireOffice(list, { claim }) {
  const controller = new AbortController();
  const { signal } = controller;

  delegate(list, 'click', 'button.claim', (event, button) => {
    claim(button.closest('li').dataset.id);
  }, { signal });

  delegate(list, 'focusin', 'li', (event, item) => {
    item.classList.add('active');
  }, { signal });

  delegate(list, 'focusout', 'li', (event, item) => {
    if (!item.contains(event.relatedTarget)) item.classList.remove('active');
  }, { signal });

  return () => controller.abort();
}`,
        notes: [
          '`claim` gets the number from `data-id` on the row, so it works for rows added later.',
          '`focusin` and `focusout` bubble, so they can be delegated, unlike `focus` and `blur`.',
          'Moving the focus from one part of a row to another also fires `focusout`. The `contains` test keeps the highlight.',
          'One `abort()` removes all three listeners.',
          'With nested rows, only the nearest row is highlighted. For simple hover looks, CSS `:hover` is easier than events.'
        ] },
      { label: 'delegate.test.js: what a user does', lang: 'js',
        code: `// delegate.test.js: run with  node --test delegate.test.js  (needs jsdom)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { delegate } from './delegate.js';

function setup() {
  const { window } = new JSDOM(\`<ul id="shelves"><li id="shelfA">
    <ul id="things">
      <li data-id="17"><button class="claim">
        <svg><path d="M0 0h1v1z"/></svg> <span>Claim</span></button></li>
    </ul></li></ul>\`);
  const doc = window.document;
  const q = s => doc.querySelector(s);
  const click = el => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  return { window, q, click, root: q('#things') };
}

test('a click on the icon or the word reaches the button', () => {
  const { q, click, root } = setup();
  const seen = [];
  delegate(root, 'click', 'button', function (event, button) {
    seen.push([this === button, event.target.tagName]);
  });
  click(q('path'));
  click(q('span'));
  assert.deepEqual(seen, [[true, 'path'], [true, 'SPAN']]);
});

test('a text node target uses its parent', () => {
  const { q, click, root } = setup();
  let count = 0;
  delegate(root, 'click', 'span', () => count++);
  click(q('span').firstChild);
  assert.equal(count, 1);
});

test('matches above the root are ignored', () => {
  const { click, root } = setup();
  let count = 0;
  delegate(root, 'click', '#shelfA', () => count++);
  click(root);
  assert.equal(count, 0);
});

test('new rows work, and remove and signal stop', () => {
  const { window, q, click, root } = setup();
  const ids = [];
  const off = delegate(root, 'click', 'li', (e, li) => ids.push(li.dataset.id));
  const controller = new window.AbortController();
  delegate(root, 'click', 'li', () => ids.push('signal'), { signal: controller.signal });
  const row = window.document.createElement('li');
  row.dataset.id = '18';
  root.append(row);
  click(row);
  off();
  controller.abort();
  click(row);
  assert.deepEqual(ids, ['18', 'signal']);
});

test('once means the first match, not the first event', () => {
  const { q, click, root } = setup();
  let count = 0;
  delegate(root, 'click', 'button', () => count++, { once: true });
  click(root);
  click(q('span'));
  click(q('span'));
  assert.equal(count, 1);
});`,
        notes: [
          '`jsdom` builds a page in Node. Install it with `npm i jsdom`.',
          'The signal must come from the same `window` as the elements, so the test uses `window.AbortController`.',
          '`dispatchEvent` on the path or the text node plays a click on exactly that node.',
          'All five tests passed with Node 26.'
        ] }
    ],
    demos: [
      {
        title: 'Claim a thing',
        intro: 'The same list with four versions of the listener. Click the icon, the word, the name of a thing, or an empty spot of the list.',
        markup: `<div class="demo-controls"><label>Listener <select class="dg-ver"><option value="matches">target.matches('button.claim')</option><option value="button">closest('button.claim') and contains</option><option value="nocheck">closest('li'), no contains</option><option value="check">closest('li') and contains</option></select></label><button type="button" class="dg-add">Hand in a scarf</button></div>
          <div class="demo-stage"><ul class="dg-shelves"><li class="dg-shelf" data-name="shelf A"><span>Shelf A</span><ul class="dg-things"></ul></li></ul></div><p class="demo-readout dg-read" aria-live="polite"></p>`,
        css: '.dg-shelves{list-style:none;padding:0;margin:0}.dg-shelf{border:1px solid #94a3b8;border-radius:8px;padding:10px}.dg-things{list-style:none;padding:12px 0 12px 16px;margin:6px 0 0;border:1px dashed #94a3b8;border-radius:6px}.dg-things li{margin:6px 0;display:flex;gap:10px;align-items:center}.dg-things button svg{width:12px;height:12px;margin-right:4px;vertical-align:-1px;fill:currentColor}:root[data-theme="light"] .dg-shelf,:root[data-theme="light"] .dg-things{border-color:#475569}',
        js(root, G) {
          const $ = s => root.querySelector(s), list = $('.dg-things');
          const svg = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 10 10'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', 'M0 5l4 4 6-8z'); s.append(p); return s; };
          let next = 19;
          const row = (id, name) => G.el('li', { 'data-id': id }, G.el('span', { class: 'dg-name' }, id + ' ' + name), G.el('button', { type: 'button', class: 'claim' }, svg(), G.el('span', {}, 'Claim')));
          list.append(row(17, 'black umbrella'), row(18, 'house keys'));
          function listener(event) {
            const v = $('.dg-ver').value, target = event.target, sel = v === 'button' || v === 'matches' ? 'button.claim' : 'li';
            let match = v === 'matches' ? (target.matches(sel) ? target : null) : target.closest(sel);
            if (v !== 'nocheck' && match && !list.contains(match)) match = null;
            const what = match ? (match.dataset.name || (match.dataset.id ? 'thing ' + match.dataset.id : 'the button of thing ' + match.closest('li').dataset.id)) : '';
            G.put($('.dg-read'), 'target: ' + target.tagName.toLowerCase() + '. ' + (match ? 'Handler runs for ' + what + '.' : 'Handler does not run.'));
          }
          list.addEventListener('click', listener);
          $('.dg-add').addEventListener('click', () => { list.append(row(next, 'blue scarf')); next++; G.put($('.dg-read'), 'A row was added. No new listener was needed.'); });
          G.put($('.dg-read'), 'Click something in the list.');
        },
        read: 'With `matches`, a click on the icon or the word does nothing. With `closest` and `button.claim` it works. With `closest(\'li\')` without `contains`, a click in an empty part of the list reports shelf A.'
      },
      {
        title: 'Which events reach the list?',
        intro: 'One listener sits on a list with two fields. Choose the event and whether it listens in capture. Then click into a field or move the pointer over a row.',
        markup: `<div class="demo-controls"><label>Event <select class="ev-type"><option value="focus">focus</option><option value="focusin">focusin</option><option value="mouseenter">mouseenter</option><option value="mouseover">mouseover</option></select></label><label><input type="checkbox" class="ev-cap"> capture</label><button type="button" class="ev-clear">Clear log</button></div>
          <div class="demo-stage"><ul class="ev-list"><li><label>Umbrella note <input type="text" class="ev-a"></label></li><li><label>Keys note <input type="text" class="ev-b"></label></li></ul><ol class="ev-log"></ol></div><p class="demo-readout ev-read" aria-live="polite"></p>`,
        css: '.ev-list{list-style:none;padding:0}.ev-list li{padding:8px;margin:4px 0;border:1px solid #94a3b8;border-radius:6px}.ev-log{margin:0;padding-left:1.4em}:root[data-theme="light"] .ev-list li{border-color:#475569}',
        js(root, G) {
          const $ = s => root.querySelector(s), list = $('.ev-list'); let lines = [], remove = () => {};
          const show = () => G.put($('.ev-log'), lines.slice(-6).map(l => G.el('li', {}, l)));
          function attach() {
            remove(); lines = []; show();
            const type = $('.ev-type').value, capture = $('.ev-cap').checked;
            const fn = e => { lines.push('list heard ' + e.type + ' from ' + e.target.tagName.toLowerCase()); show(); G.put($('.ev-read'), 'The list heard it.'); };
            list.addEventListener(type, fn, capture);
            remove = () => list.removeEventListener(type, fn, capture);
            G.put($('.ev-read'), 'Listening for ' + type + (capture ? ' in capture.' : ' in bubbling.'));
          }
          $('.ev-type').addEventListener('change', attach); $('.ev-cap').addEventListener('change', attach);
          $('.ev-clear').addEventListener('click', () => { lines = []; show(); });
          attach();
        },
        read: 'Choose `focus` and click into a field: the log stays empty until you tick capture. `focusin` works without it. `mouseenter` without capture reports only the list itself, not the rows inside it. With capture it also reports the row, the label and the field as the pointer goes in, so one row gives several events.'
      }
    ],
    mistakes: [
      { wrong: 'I check `event.target.matches(selector)`.', right: 'A click on an icon or a span inside the button misses. Use `closest`.' },
      { wrong: '`closest` is enough on its own.', right: 'It can find an element above `root`. Ask `root.contains(match)`.' },
      { wrong: 'I test `target instanceof HTMLElement`.', right: 'SVG elements fail that test. Use `closest` from any element, and take the parent for text nodes.' },
      { wrong: 'I delegate `focus`.', right: '`focus` does not bubble. Use `focusin`, or listen with capture.' },
      { wrong: 'I delegate `mouseenter` with capture and it is fine.', right: 'It also fires on each child. Use `mouseover` and check `relatedTarget`.' },
      { wrong: 'I pass `{ once: true }` straight to `addEventListener`.', right: 'The first event, even one that matches nothing, removes the listener. Handle `once` after a match.' },
      { wrong: 'A `div` with a click handler is as good as a button.', right: 'It cannot be used with the keyboard. Keep real buttons and delegate to them.' }
    ],
    say: [
      'I put one listener on a common parent and use the event target to work out which element was meant. That saves listeners and covers rows that are added later.',
      'I take the target, move to its parent if it is a text node, and call closest with the selector. Then I check that the match is inside root, and call the handler with the element as `this` and as an argument.',
      'I return a remove function and pass options through, so an AbortSignal can clean up. If I offer once, I remove it after the first match, not the first event.',
      'The limits: events that do not bubble, such as focus and mouseenter; code that stops propagation; disabled buttons; and shadow DOM. I would test with a click on the icon, an empty spot and a new row.'
    ],
    follow: [
      ['Why not add a listener to every button?', 'With many rows that means many functions and more set-up work, and new rows need new listeners, which is easy to forget. Delegation needs one listener. The trade-off is that the handler is farther from the element and other code can stop the event before it arrives.'],
      ['What if two delegated listeners match the same click?', 'Both run, in the order they were added, on the same `root`. If they are on different levels, the inner one runs first while bubbling. `stopPropagation` affects other elements, not other listeners on the same element, for which there is `stopImmediatePropagation`. I would avoid relying on either in a shared helper.'],
      ['How would you support a selector that matches several levels?', 'The helper calls the handler for the nearest only. To call it for every match, loop: take `match.parentElement?.closest(selector)` while the result is inside `root`. It costs a little more work and the rules get harder to explain, so I add it only if a feature needs it.'],
      ['Does it work with React?', 'React already listens high up and passes events to your handlers, so you rarely write delegation in React code. A helper like this is for plain DOM code, or for third-party widgets outside React. Mixing both needs care with `stopPropagation`.'],
      ['What about touch and passive listeners?', 'The options are passed through, so `{ passive: true }` works for scroll-related events, which lets the browser scroll without waiting for your handler. A passive listener cannot call `preventDefault`. Choose it for listeners that only watch.']
    ],
    quiz: [
      ['A click lands on the `<path>` of the Claim icon. What is `event.target`, and what does `closest(\'button.claim\')` give?', 'The target is the path. `closest` walks up through `svg` to the button and gives the button.'],
      ['With selector `li`, why check `root.contains(match)`?', 'The shelf outside the list is also an `li`. A click on an empty part of the list would otherwise call the handler for the shelf.'],
      ['A click on the glove\'s button inside the bag: which `li` does the handler get?', 'The glove\'s `li`, number 20, because `closest` gives the nearest match.'],
      ['You call the returned function, but the handler still runs. You wrote your own remove with a different capture value. Why?', '`removeEventListener` only removes a listener with the same function and the same capture value. Use the function that `delegate` returns.'],
      ['Your delegated `focus` handler never runs. What do you change?', 'Use `focusin`, or pass `true` as the option to listen in capture.'],
      ['A user clicks a disabled Claim button. Does your helper run?', 'No. A disabled button sends no `click`, so it never reaches the list.'],
      ['The button is inside a shadow root, and your listener is on `document.body`. What happens?', 'The target it sees is the host element, so `closest` does not find the button. Delegate inside the shadow root.']
    ],
    takeaways: [
      'One listener on a parent can serve many elements, including later ones.',
      'Use `closest` from the target, not `matches` on the target.',
      'Check that the match is inside `root`.',
      'Text nodes and SVG are valid targets to plan for.',
      'Return a remove function and let an `AbortSignal` clean up.',
      '`focus` and `mouseenter` do not bubble: use `focusin`, or `mouseover` with `relatedTarget`.',
      'Disabled buttons, `stopPropagation` and shadow DOM limit delegation.',
      'Keep real buttons so the keyboard works.'
    ],
    related: ['dom-events', 'js-dom-events', 'debounce', 'custom-modal-overlay', 'shadow-dom-slots-a11y'],
    staff: [
      'Delegate at the nearest common parent, not at the document.',
      'Define `this`, the arguments and the behaviour on errors, and write it down.',
      'Test clicks on the icon, the gap and a new row, and try disabled and keyboard in a real browser.',
      'Keep real interactive elements, whatever listener you use.'
    ],
    sources: [
      ['DOM Standard: events', 'https://dom.spec.whatwg.org/#events'],
      ['MDN: Element.closest', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/closest'],
      ['MDN: EventTarget.addEventListener', 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'],
      ['MDN: Element mouseenter event', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/mouseenter_event'],
      ['MDN: Element focusin event', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/focusin_event']
    ],
    portal: {
      good: [
        'One listener on a parent; `closest` from the target; check `root.contains`; return a remove function; accept a signal.',
        'Know the limits: events that do not bubble, `stopPropagation`, disabled buttons and shadow DOM.'
      ],
      code: { lang: 'js', tags: ['dom', 'events'], src: "function delegate(root, type, selector, handler, options) {\n  const listener = event => {\n    const match = event.target.closest?.(selector);\n    if (match && root.contains(match)) handler.call(match, event, match);\n  };\n  root.addEventListener(type, listener, options);\n  return () => root.removeEventListener(type, listener, options);\n}" }
    }
  });
})();
