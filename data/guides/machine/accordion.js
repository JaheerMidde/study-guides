(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const HEADS = [['arrive', 'How do I get there?'], ['power', 'Is there electricity?'], ['bring', 'What should I bring?'], ['cancel', 'Can I cancel?']];
  // One stepper frame: four headers on the left, the mode and the state on the right.
  const fr = (mode, open, clicked, state, note, k = 'd-dim') => `${HEADS.map(([id, q], i) => { const on = open.includes(id), y = 14 + i * 46; return `${B(12, y, 300, 38, on ? 'f-green' : 'f-grey')}${T(26, y + 24, q)}${T(300, y + 24, on ? '−' : '+', 'd-bold d-end')}${clicked === id ? A(`M356 ${y + 19} H320`, '-bad') + T(362, y + 24, 'click', 'd-bad d-small') : ''}`; }).join('')}
    ${B(420, 14, 288, 44, 'f-blue', [mode, 'd-bold'])}${T(564, 90, 'openIds', 'd-dim d-mid')}${B(420, 102, 288, 44, 'f-yellow', [state, M])}${T(564, 176, note, k + ' d-mid')}`;

  registerGuide('accordion', {
    schema: 2,
    id: 'accordion', track: 'machine', order: 7, level: 'Easy',
    title: 'Accordion (single or multiple open)',
    concepts: ['react', 'accessibility', 'state', 'aria', 'machine coding'],
    build: {
      time: '25 min',
      needs: [
        'One or several panels open',
        'Real buttons inside headings',
        'aria-expanded and aria-controls',
        'Optional first open panel'
      ]
    },
    verified: '2026-12-24',
    goal: 'A lighthouse on Gannet Point can be rented for one night, and its questions page has four questions that open and close. By the end of this guide you will be able to build such an accordion in React in 25 minutes: one or several panels open, a real button in a heading for each question, the right ARIA attributes, a first panel that is open from the start, and tests. You will also know when the browser can do the job without your code.',
    question: ['Accordion (single or multiple open).'],
    ask: [
      'Build the questions page as an accordion. **Only one** answer may be open. Then allow **several**.',
      'What **HTML and ARIA** does each question need, and what do the keys do?',
      'What do you keep in **state**, and can the parent control it?',
      'When would you use **`details` and `summary`** instead of your own component?'
    ],
    plain: 'A list of questions. You press one, and its answer appears under it. Make it work with a mouse, a keyboard and a screen reader, and decide whether one answer or many may be open.',
    expects: [
      'That you keep **one small piece of state**, the ids of the open panels, and work out the rest.',
      'That each header is a **real button inside a heading**, and not a `div` with a click handler.',
      'That `aria-expanded` and `aria-controls` come **from the state**.',
      'That a closed answer is **really gone** for the keyboard and the screen reader.',
      'That you know the native **`details` element with `name`** and what it cannot do.'
    ],
    words: [
      ['Accordion', 'A list of headings. Each one shows or hides the content under it.'],
      ['Header button', 'The `<button>` that holds the question. Pressing it opens or closes the answer.'],
      ['Panel', 'The box with the answer that belongs to one header.'],
      ['State', 'The data a component remembers between renders. When it changes, React draws again.'],
      ['ARIA', 'Extra HTML attributes that tell screen readers what a part of the page is and what state it is in.'],
      ['`aria-expanded`', 'On a button: `true` if the thing it controls is shown, `false` if not.'],
      ['`aria-controls`', 'On a button: the id of the element that it shows and hides.'],
      ['Landmark', 'A named area of a page that screen reader users can jump to. `role="region"` with a name makes one.'],
      ['Tab order', 'The order in which the Tab key moves from one control to the next.'],
      ['Screen reader', 'A program that reads the page aloud or shows it on a braille display.'],
      ['Controlled component', 'A component whose value is given by its parent through a prop.'],
      ['Uncontrolled component', 'A component that keeps the value in its own state.'],
      ['`useId`', 'A React hook that gives a text that is different for each copy of a component.'],
      ['Find in page', 'The browser search that opens with Ctrl+F or Cmd+F.']
    ],
    prereqs: [['react-basics', 'how components, props and state work'], ['accessibility-basics', 'why a real button matters for keyboard and screen reader'], ['state', 'why you make a new array and do not change the old one']],
    analogy: {
      title: 'the drawers in the keeper’s desk',
      paras: [
        'The old lighthouse keeper has a desk with four drawers, and each drawer has a label: getting there, electricity, what to bring, cancelling. A visitor reads the labels without opening anything. To see an answer, they pull one drawer. The label stays where it is, and the contents come out under it.',
        'Some desks let only one drawer out at a time, so that the desk does not tip over. Others let you pull all four. This is the whole difference between **single** and **multiple** mode. The desk does not need four notes about four drawers. It needs one short list: which drawers are out now. And a closed drawer must be really closed. If your hand can still reach inside, something is wrong.'
      ]
    },
    figures: [
      {
        id: 'anatomy', viewBox: '0 0 720 230', title: 'One question and its answer',
        desc: 'A level 3 heading holds a button with the text How do I get there?. The button has aria-expanded true and aria-controls with the id of the panel. Under it is the panel with role region and aria-labelledby with the id of the button. One arrow goes from the button to the panel, and one from the panel back to the button.',
        caption: 'The button says **whether** the panel is open and **which** panel it is. The panel takes its name from the button.',
        svg: `<rect class="f-none d-dash" x="12" y="14" width="420" height="92" rx="10"/>${T(24, 36, '&lt;h3&gt;  the place in the page outline', S)}${B(30, 46, 384, 46, 'f-blue', ['&lt;button&gt; How do I get there?', 'd-bold'])}
          ${B(30, 130, 384, 76, 'f-green', ['panel: Across the causeway …', 'd-text'], ['id="…-arrive-panel"', M])}
          ${A('M414 78 C470 78 470 148 418 148', '-good')}${A('M30 182 C2 182 2 70 26 70')}
          ${T(474, 66, 'aria-expanded="true"', M)}${T(474, 88, 'aria-controls="…-panel"', M)}${T(474, 162, 'role="region"', M)}${T(474, 184, 'aria-labelledby="…-head"', M)}`
      },
      {
        id: 'state', viewBox: '0 0 720 240', title: 'One list drives everything',
        desc: 'Two rows. In the first, multiple mode, the state is the array arrive, power, and the boxes for arrive and power are open while bring and cancel are closed. In the second, single mode, the state is the array power, and only the power box is open.',
        caption: 'The screen is **worked out** from the array. No panel keeps its own yes or no.',
        svg: `${[['multiple', ['arrive', 'power'], "['arrive', 'power']", 20], ['single', ['power'], "['power']", 136]].map(([mode, open, st, y]) => `${T(12, y + 12, mode + ' mode', 'd-title')}${B(12, y + 26, 236, 52, 'f-yellow', [st, M])}${A(`M252 ${y + 52} H290`)}${HEADS.map(([id], i) => B(296 + i * 105, y + 26, 98, 52, open.includes(id) ? 'f-green' : 'f-grey', [id, M], [open.includes(id) ? 'open' : 'closed', S])).join('')}`).join('')}`
      },
      {
        id: 'hide', viewBox: '0 0 720 256', title: 'Four ways to close a panel',
        desc: 'A table with four ways of closing and three questions. Height zero only: the Tab key still reaches links inside, and it is not really closed. The hidden attribute: Tab does not reach them, and find in page does not search them. Height zero with visibility hidden: Tab does not reach them, find in page does not search them, and it can be animated. Hidden until found: Tab does not reach them, find in page can open it in browsers that support it.',
        caption: 'A panel that only **looks** closed is the classic fault. The keyboard still goes inside.',
        svg: `${T(330, 24, 'Tab reaches a link?', 'd-dim d-mid')}${T(478, 24, 'found by search?', 'd-dim d-mid')}${T(632, 24, 'can animate?', 'd-dim d-mid')}${[['height: 0 only', ['yes', 'f-red'], ['yes, unseen', 'f-red'], ['yes', 'f-grey']], ['hidden', ['no', 'f-green'], ['no', 'f-grey'], ['not this way', 'f-grey']], ['0 + visibility', ['no', 'f-green'], ['no', 'f-grey'], ['yes', 'f-green']], ['until-found', ['no', 'f-green'], ['yes, where known', 'f-green'], ['not this way', 'f-grey']]].map(([name, ...cells], i) => `${T(12, 68 + i * 54, name, 'd-bold')}${cells.map(([s, k], j) => B(262 + j * 151, 40 + i * 54, 136, 44, k, s)).join('')}`).join('')}`
      },
      {
        id: 'control', viewBox: '0 0 720 222', title: 'Who owns the list?',
        desc: 'Left, uncontrolled: the accordion keeps the array in its own state. A click changes it and the accordion draws again. The parent only gives defaultOpen for the start. Right, controlled: the parent keeps the array and passes it as openIds. A click calls onOpenChange with the wanted array, and nothing changes until the parent passes a new openIds.',
        caption: 'Controlled means: the accordion only **asks**. The parent decides.',
        svg: `${T(170, 24, 'uncontrolled', 'd-title d-mid')}${T(540, 24, 'controlled', 'd-title d-mid')}${L('M352 10 V212')}
          ${B(30, 46, 280, 44, 'f-grey', ['parent', 'd-bold'])}${A('M170 90 V128', '-good')}${T(182, 114, "defaultOpen, once", S)}${B(30, 132, 280, 70, 'f-green', ['Accordion', 'd-bold'], ['keeps the array itself', 'd-text'])}
          ${B(400, 46, 280, 70, 'f-green', ['parent', 'd-bold'], ['keeps the array', 'd-text'])}${B(400, 156, 280, 46, 'f-grey', ['Accordion', 'd-bold'])}${A('M462 116 V152', '-good')}${T(450, 140, 'openIds', 'd-mono d-end')}${A('M590 156 V120')}${T(578, 140, 'onOpenChange', 'd-mono d-end')}`
      },
      {
        id: 'choose', viewBox: '0 0 720 224', title: 'Native element or your own component?',
        desc: 'A decision in two questions. First: do you need the open panel to stay open, or does the parent need to control which panels are open? If yes, build your own with buttons. If no, use details and summary, and add the same name to each for only one open at a time.',
        caption: 'Start with the question **what would the browser not do**, and only then write code.',
        svg: `${B(150, 14, 420, 66, 'f-blue', ['Must one panel always stay open,', 'd-text'], ['or must the parent control it?', 'd-text'])}${A('M250 80 V122', '-good')}${T(232, 108, 'no', 'd-good d-end')}${A('M470 80 V122')}${T(488, 108, 'yes', 'd-dim')}
          ${B(20, 128, 330, 80, 'f-green', ['&lt;details name="faq"&gt;', M], ['no JavaScript needed', 'd-text'])}${B(370, 128, 330, 80, 'f-yellow', ['button in a heading', 'd-bold'], ['plus your state', 'd-text'])}`
      }
    ],
    steppers: [{
      id: 'clicks', viewBox: '0 0 720 196', title: 'Clicks and the array',
      desc: 'Seven frames with the four questions on the left and the array openIds on the right. In single mode, arrive is open at the start. A click on power replaces it. A second click on power closes it. In multiple mode, clicks add and remove single ids. In single mode that may not collapse, a click on the open question changes nothing.',
      svg: `<g class="step-frame" data-caption="Step 1: single mode, and the page starts with the first answer open. The array has one id, arrive.">${fr('single mode', ['arrive'], '', "['arrive']", 'defaultOpen')}</g>
        <g class="step-frame" data-caption="Step 2: the visitor presses the electricity question. In single mode the new array holds only the clicked id, so the first answer closes.">${fr('single mode', ['power'], 'power', "['power']", 'replaced', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: the visitor presses the same question again. It is open, and closing is allowed, so the id is removed and the array is empty.">${fr('single mode', [], 'power', '[]', 'all closed', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: now the multiple mode, again from an empty array. A click on the first question adds arrive.">${fr('multiple mode', ['arrive'], 'arrive', "['arrive']", 'added', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: a click on the third question adds bring. The first answer stays open.">${fr('multiple mode', ['arrive', 'bring'], 'bring', "['arrive', 'bring']", 'added', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: a click on the open first question removes only arrive. The other id stays in the array.">${fr('multiple mode', ['bring'], 'arrive', "['bring']", 'removed', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: single mode where one panel must stay open. A click on the open question returns the same array, so nothing changes. The button says so with aria-disabled.">${fr('single, not collapsible', ['bring'], 'bring', "['bring']", 'same array, no change', 'd-warn')}</g>`
    }],
    bigPicture: [
      'The page of the lighthouse answers four questions: **How do I get there?**, **Is there electricity?**, **What should I bring?** and **Can I cancel?** A night costs £140. With all answers on the page, a visitor on a phone scrolls a long way. With an accordion they see four lines and open the one they need.',
      { figure: 'anatomy' },
      'An accordion **hides** text. If visitors need most of the answers, four headings with all the text are better. Say this in one sentence, and then build.'
    ],
    stepsIntro: [
      'You have 25 minutes. Build in this order, and say the order aloud: data, markup, state, keyboard check, then the extras. A working single mode after ten minutes beats a half built animation.'
    ],
    steps: [
      {
        title: 'decide what the parent passes in',
        body: [
          'There are two common shapes. With **data**, the parent passes an array: each item has an `id`, a `title` and a `content`. With **children**, the parent writes `<Accordion.Item>` elements itself. Data is shorter to build and to test. Children are freer, because each item can look different, but the parts must share state through context. That design is shown in the tabs guide `tabs-compound-components`.',
          'Take the data form in a 25 minute round, and say why: "The questions come from a list, so I pass a list. If designers need free markup, I would move to compound components."',
          'The four ids are `arrive`, `power`, `bring` and `cancel`. Use words from the data and not the position in the array. If a fifth question is added at the top, the position of every other question changes, but its id does not. An id must have no spaces, because `aria-controls` reads a space as the gap between two ids.'
        ]
      },
      {
        title: 'write the markup before the state',
        body: [
          'Each question is a heading, and inside the heading is **only** a button. The heading puts the question into the outline of the page, so a screen reader user can jump from question to question. The button gives you focus, the Enter key and the Space key without any code.',
          'The level of the heading depends on the page. If the accordion sits under an `h2` with the text "Questions", its items are `h3`. In another place they may be `h4`. So make it a prop, `headingLevel`, and do not hard-code it.',
          'The button carries `aria-expanded`, which is `true` or `false`, and `aria-controls`, which holds the id of its panel. A screen reader then says something like "How do I get there?, button, expanded". The plus or minus sign is only for the eyes, so it gets `aria-hidden="true"`. Without that, the sign can become part of the name.',
          { callout: { kind: 'warn', paras: ['A `div` with `onClick` looks the same and is wrong three times: the Tab key skips it, Enter and Space do nothing, and a screen reader does not know that it can be pressed.'] } }
        ]
      },
      {
        title: 'keep one array, and add the single rule on top',
        body: [
          'What can change on this page? Only which answers are open. So keep an array of open ids, `openIds`. Each panel asks `openIds.includes(item.id)`. You need no flag inside each item.',
          { figure: 'state' },
          'Use the same array in both modes. Single mode is not another kind of state. It is a **rule** for making the next array. In multiple mode a click adds or removes one id. In single mode a click on a closed question gives an array with just that id.',
          'Why an array and not a `Set`? A `Set` also works. But with a `Set` it is easy to call `add` on the old one, give React the same object back, and see nothing happen. An array invites `filter` and `[...open, id]`, which make new arrays. It is also easy to pass as a prop and to write into an address. With four or forty questions, speed is no argument.',
          { stepper: 'clicks' },
          { table: { title: 'The next array after a click on `id`', head: ['Mode', 'id was closed', 'id was open'], rows: [['Multiple', 'old ids plus `id`', 'old ids without `id`'], ['Single', '`[id]`', '`[]`'], ['Single, not collapsible', '`[id]`', 'the same array']], note: 'The optional first open panel is only the starting value: `defaultOpen={[\'arrive\']}`.' } }
        ]
      },
      {
        title: 'decide whether the open panel may close',
        body: [
          'In single mode there is a question that many candidates miss. May the visitor close the answer that is open, so that all four are closed? For a questions page, yes. For a checkout where one section must always show, no. Make it a prop, `collapsible`, and set it to `true` by default.',
          'If closing is not allowed, the click on the open header does nothing. A button that silently does nothing is confusing, so the pattern of the W3C asks for `aria-disabled="true"` on it. The screen reader can then say that it is not available. Do not use the `disabled` attribute: it takes the button out of the Tab order, and the keyboard user can no longer reach the heading of the open panel.',
          'With `collapsible={false}` and no `defaultOpen`, all panels are closed until the first click. After that, one is always open. If the page must start with one open, pass it.'
        ]
      },
      {
        title: 'let the parent take control if it wants',
        body: [
          'By default the accordion keeps the array itself. This is the **uncontrolled** form, and `defaultOpen` is read only once, for the first render. Sometimes the page wants to decide. A link in a booking email should open the cancelling answer, or a button should close everything.',
          { figure: 'control' },
          'For this, accept `openIds` and `onOpenChange`. If `openIds` is passed, show exactly that array and only report clicks. If it is not passed, use your own state. It takes three lines: one to choose the array, one to skip your setter, and one to call the callback.',
          'For a link such as `#cancel`, the parent reads `location.hash`, passes `[\'cancel\']`, and updates the array in `onOpenChange`. Mention this and do not build it unless asked.'
        ]
      },
      {
        title: 'close panels properly, then animate if there is time',
        body: [
          'Put the `hidden` attribute on a closed panel. The browser does not show it, the Tab key does not go into it, and a screen reader does not read it. ',
          { figure: 'hide' },
          'A panel with `height: 0` and `overflow: hidden` only **looks** closed. A link inside is still in the Tab order. The keyboard user presses Tab, the focus goes to something that nobody can see, and they think the page is broken.',
          'For an animation you cannot use `hidden`, because it switches the panel off at once. Wrap the panel in a grid and change `grid-template-rows` from `0fr` to `1fr`, together with `visibility`. While closing, the panel stays visible until the end of the transition, and then it leaves the Tab order. Put the padding on an inner element, or the row cannot become zero. Put the `transition` inside `prefers-reduced-motion: no-preference`, so people who asked for less motion get none.',
          { callout: { kind: 'version', paras: ['`interpolate-size: allow-keywords` lets CSS animate to `height: auto` directly. On 2026-12-24 it was supported in Chrome and Edge 129 and later, and not in Firefox or Safari. The grid row method works in all current browsers. Check again before you choose.'] } }
        ]
      },
      {
        title: 'think about search, print and the native element',
        body: [
          'A visitor presses Ctrl+F and types "causeway". The word is in a closed panel. With `hidden`, the browser finds nothing. HTML has a second value, `hidden="until-found"`: the panel stays closed, but find in page and links to an id inside it can open it. The browser then removes the attribute and fires a `beforematch` event, so your state can follow.',
          { callout: { kind: 'version', paras: ['On 2026-12-24 `hidden="until-found"` was in Chrome and Edge 102 and later and Firefox 148 and later, but not in Safari. Safari treats it like `hidden`. React 19.3.1 also needs help here: in a test it wrote `hidden=""` for `hidden="until-found"` and ignored an `onBeforeMatch` prop. The fourth code example sets the attribute through a ref. Test your React version, because this may change.'] } },
          'Printing is the same problem on paper: a closed answer does not print. A few lines in `@media print` show all panels.',
          'Last, the browser has its own version. `<details>` with a `<summary>` opens and closes with no JavaScript, and several `details` with the same `name` allow only one open at a time. Exclusive groups have worked in all major browsers since September 2024.',
          { figure: 'choose' },
          { table: { title: 'Your component against `details`', head: ['Need', 'Own component', '`details`'], rows: [['Only one open', 'your rule', 'same `name`'], ['One must stay open', '`collapsible={false}`', 'not possible without script'], ['Parent sets what is open', '`openIds`', 'set `open` and listen for `toggle`'], ['Works before JavaScript loads', 'only the server HTML, not the clicks', 'yes'], ['A heading per question', 'the pattern asks for it', 'a heading inside `summary`; check with screen readers']], note: 'For a plain questions page with no special rule, `details` is a good answer. Say it, then ask whether you should still build your own.' } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What the keys do' },
      'The keyboard needs very little. **Enter** and **Space** on a header open or close it. **Tab** moves to the next focusable thing, which is a link inside an open panel or the next header. **Shift+Tab** goes back. A real button and `hidden` give all of this for free.',
      'Do arrow keys belong to an accordion? Older versions of the W3C pattern (2019) listed Down, Up, Home and End as **optional**. The current text, read on 2026-12-24, lists only Enter, Space, Tab and Shift+Tab. So you do not need arrows, and you should not take Tab away from the headers as you would in a tab list. If an interviewer asks for them, add them on top and keep every header in the Tab order.',
      { h3: 'When role="region" helps, and when it is too much' },
      'A panel may have `role="region"` and `aria-labelledby` pointing at its button. It then becomes a landmark, which helps to see where an answer with its own headings begins and ends. But every landmark is one more stop in the list of landmarks. The W3C pattern advises against it when more than about six panels can be open at the same time. So our component adds the role when only one can be open, or when there are six items or fewer.'
    ],
    staffIntro: 'A senior answer adds four things: an API that others cannot misuse, ids that stay right on the server, a plan for heavy content, and tests that look at the page as a user does.',
    staffPoints: [
      { title: 'Two forms, one code path', body: [
        'Controlled and uncontrolled must share the same rule function. If they have two click handlers, one of them will get the collapsible rule wrong one day. Here `nextOpen` is a plain function with no React in it. It is easy to test.',
        { callout: { kind: 'staff', paras: ['Decide what happens when a component switches from uncontrolled to controlled. React warns about this for inputs. For your own component, say in the documentation that the parent must pick one form and keep it.'] } }
      ] },
      { title: 'Ids must match on server and browser', body: [
        'Two accordions on one page must not share ids, or `aria-controls` points at the wrong panel. `useId` gives each copy its own prefix, and it gives the same one on the server and in the browser. A counter in a module variable or `Math.random()` does not. Keys still come from the data.'
      ] },
      { title: 'Heavy panels', body: [
        'A closed panel with `hidden` is still rendered. For four short answers that is right. For a map or a video in each panel, render the content only after the first opening, and keep it after that, so that a half filled form inside is not lost.',
        'Note the price: content that is not rendered cannot be found by search, cannot be printed, and is not in the server HTML.'
      ] },
      { title: 'Test what a user can tell', body: [
        'Find headers by role and name, press keys, and read `aria-expanded`. Do not test the state variable or the class names. Such a test breaks only when a user would notice.',
        'A test in a simulated browser does not see layout. Whether a link in a closed animated panel can get the focus must be tried in a real browser.'
      ] }
    ],
    walks: [
      { label: 'Accordion.jsx: the complete component', lang: 'jsx',
        code: `// Accordion.jsx: one or many panels open, controlled or not
import { useId, useState } from 'react';

export function nextOpen(open, id, { multiple, collapsible }) {
  if (open.includes(id)) {
    if (!multiple && !collapsible) return open;
    return open.filter(x => x !== id);
  }
  return multiple ? [...open, id] : [id];
}

export function Accordion({
  items,
  multiple = false,
  collapsible = true,
  defaultOpen = [],
  openIds,
  onOpenChange,
  headingLevel = 3
}) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = openIds ?? ownOpen;
  const base = useId();
  const Heading = \`h\${headingLevel}\`;
  // landmarks only when at most about six can be open at once
  const regions = !multiple || items.length <= 6;

  function toggle(id) {
    const next = nextOpen(open, id, { multiple, collapsible });
    if (next === open) return;
    if (openIds === undefined) setOwnOpen(next);
    onOpenChange?.(next);
  }

  return (
    <div className="acc">
      {items.map(item => {
        const isOpen = open.includes(item.id);
        const locked = isOpen && !multiple && !collapsible;
        const headId = \`\${base}-\${item.id}-head\`;
        const panelId = \`\${base}-\${item.id}-panel\`;
        return (
          <div className="acc-item" key={item.id}>
            <Heading className="acc-title">
              <button
                type="button"
                id={headId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-disabled={locked || undefined}
                onClick={() => toggle(item.id)}
              >
                {item.title}
                <span className="acc-icon" aria-hidden="true">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
            </Heading>
            <div
              id={panelId}
              className="acc-panel"
              role={regions ? 'region' : undefined}
              aria-labelledby={regions ? headId : undefined}
              hidden={!isOpen}
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}`,
        notes: [
          '`nextOpen` holds all the rules. It returns the **same** array when a click must do nothing, and `toggle` then stops. Type this function first and say the three cases aloud.',
          '`openIds ?? ownOpen` is the whole controlled and uncontrolled switch. An empty array is a real value, so `??` keeps it. With `||` it would also work for arrays, but `??` says what you mean.',
          '`type="button"` stops the button from sending a form if the accordion stands inside one. `aria-disabled={locked || undefined}` leaves the attribute away when the button is not locked.',
          'The call from a parent is short: `<Accordion items={faq} defaultOpen={[\'arrive\']} />` for one at a time, and add `multiple` for several.'
        ] },
      { label: 'accordion.css: look, focus, print and the animated version', lang: 'css',
        code: `/* accordion.css */
.acc-item { border-bottom: 1px solid #8a94a6; }
.acc-title { margin: 0; }
.acc-title button {
  display: flex; justify-content: space-between; gap: 1rem;
  width: 100%; min-height: 44px; padding: 0.75rem;
  background: none; border: 0; font: inherit; color: inherit;
  text-align: left; cursor: pointer;
}
.acc-title button:focus-visible {
  outline: 3px solid #2b6cb0; outline-offset: -3px;
}
.acc-title button[aria-disabled='true'] { cursor: default; }
.acc-panel { padding: 0 0.75rem 0.75rem; }

/* Animated version: a wrapper with data-open replaces \`hidden\` */
.acc-wrap { display: grid; grid-template-rows: 0fr; visibility: hidden; }
.acc-wrap[data-open] { grid-template-rows: 1fr; visibility: visible; }
.acc-wrap > div { min-height: 0; overflow: hidden; }
@media (prefers-reduced-motion: no-preference) {
  .acc-wrap { transition: grid-template-rows 250ms, visibility 250ms; }
}

@media print {
  .acc-panel { display: block !important; content-visibility: visible !important; }
  .acc-wrap { grid-template-rows: 1fr; visibility: visible; transition: none; }
  .acc-icon { display: none; }
}`,
        notes: [
          'The button fills the row, so the whole line can be pressed. It is at least 44 pixels high, a comfortable size for a finger. `font: inherit` is needed because buttons do not take the font of the page by themselves.',
          'The focus ring is drawn **inside** the button, so that a parent with `overflow: hidden` cannot cut it off.',
          'For the animated version, replace the panel in the component with this: `<div className="acc-wrap" data-open={isOpen || undefined}><div>` around the panel, and remove `hidden`. The wrapper with `visibility: hidden` now does the closing.',
          'In print, the panels show again and the signs disappear.'
        ] },
      { label: 'Accordion.test.jsx: keys, modes and names', lang: 'jsx',
        code: `// Accordion.test.jsx: find things the way a user does
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { Accordion } from './Accordion';

afterEach(cleanup);

const items = [
  { id: 'arrive', title: 'How do I get there?', content: <a href="/tides">Tide table</a> },
  { id: 'power', title: 'Is there electricity?', content: <p>Yes.</p> }
];
const header = name => screen.getByRole('button', { name });
const expanded = name => header(name).getAttribute('aria-expanded');

test('single mode closes the other panel', async () => {
  const user = userEvent.setup();
  render(<Accordion items={items} defaultOpen={['arrive']} />);
  await user.click(header('Is there electricity?'));
  expect(expanded('Is there electricity?')).toBe('true');
  expect(expanded('How do I get there?')).toBe('false');
  expect(screen.queryByRole('link', { name: 'Tide table' })).toBeNull();
});

test('keyboard: Tab, Enter, Space', async () => {
  const user = userEvent.setup();
  render(<Accordion items={items} multiple />);
  await user.tab();
  await user.keyboard('{Enter}');
  await user.tab();                     // the link in the open panel
  expect(document.activeElement.textContent).toBe('Tide table');
  await user.tab();                     // the next header
  await user.keyboard(' ');
  expect(expanded('How do I get there?')).toBe('true');
  expect(expanded('Is there electricity?')).toBe('true');
});

test('the locked panel stays open and says so', async () => {
  const user = userEvent.setup();
  render(<Accordion items={items} collapsible={false} defaultOpen={['arrive']} />);
  await user.click(header('How do I get there?'));
  expect(expanded('How do I get there?')).toBe('true');
  expect(header('How do I get there?').getAttribute('aria-disabled')).toBe('true');
});

test('controlled: reports, and waits for the parent', async () => {
  const user = userEvent.setup();
  const onOpenChange = vi.fn();
  render(<Accordion items={items} openIds={[]} onOpenChange={onOpenChange} />);
  await user.click(header('Is there electricity?'));
  expect(onOpenChange).toHaveBeenCalledWith(['power']);
  expect(expanded('Is there electricity?')).toBe('false');
});

test('each button controls a panel inside a level 3 heading', () => {
  render(<Accordion items={items} />);
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
  const id = header('Is there electricity?').getAttribute('aria-controls');
  expect(document.getElementById(id).hidden).toBe(true);
});`,
        notes: [
          'These five tests passed with Vitest 5 and React 19.3.1 in jsdom, also with Strict Mode switched on.',
          'The button name is just the question, because the plus sign has `aria-hidden`. If somebody removes that attribute, `getByRole` no longer finds the button and the tests tell you.',
          '`queryByRole` returns `null` for something that is not there for a user. A hidden link is not there.'
        ] },
      { label: 'FoundPanel.jsx: a closed panel that search can open', lang: 'jsx',
        code: `// FoundPanel.jsx: a closed panel that find in page can still open
import { useLayoutEffect, useRef } from 'react';

export function FoundPanel({ open, onFound, children, ...rest }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const panel = ref.current;
    if (open) panel.removeAttribute('hidden');
    else panel.setAttribute('hidden', 'until-found');
  }, [open]);

  useLayoutEffect(() => {
    const panel = ref.current;
    panel.addEventListener('beforematch', onFound);
    return () => panel.removeEventListener('beforematch', onFound);
  }, [onFound]);

  // hidden={!open} is for the server HTML; the effect upgrades it
  return <div ref={ref} {...rest} hidden={!open}>{children}</div>;
}`,
        notes: [
          'Use it in place of the panel `div`, with `open={isOpen}` and `onFound={() => toggle(item.id)}`. The event fires only for a closed panel, so `toggle` opens it.',
          'Why not simply `hidden="until-found"` in JSX? In the test with React 19.3.1 the attribute arrived in the page as `hidden=""`, with no error for it. The panel then stayed closed for search. This is the usual mistake.',
          'A browser without support, such as Safari today, sees an ordinary `hidden` panel. Nothing breaks. It was tried in Chrome: a link to an id inside opened the panel and fired the event.'
        ] }
    ],
    demos: [
      {
        title: 'The questions page of the lighthouse',
        intro: 'This is the accordion, rebuilt in plain JavaScript with the same rules, roles and attributes. Use the mouse, or press Tab and then Enter or Space.',
        markup: `<div class="demo-controls"><label class="ac-check"><input type="checkbox" class="ac-multi"> several open at once</label><label class="ac-check"><input type="checkbox" class="ac-coll" checked> the open one may close</label></div>
          <div class="demo-stage"><div class="ac-list"></div></div><p class="demo-readout ac-read" aria-live="polite"></p>`,
        css: '.ac-check{flex-direction:row!important;align-items:center;gap:6px!important}.ac-list h4{margin:0;border-bottom:1px solid #4a5368}.ac-list h4 button{display:flex;justify-content:space-between;width:100%;min-height:44px;padding:10px;background:none;border:0;font:inherit;color:inherit;text-align:left;cursor:pointer}.ac-list h4 button[aria-disabled="true"]{cursor:default;opacity:.75}.ac-list h4 button:focus-visible{outline:3px solid #7c9cff;outline-offset:-3px}.ac-list [role=region]{padding:8px 10px}:root[data-theme="light"] .ac-list h4{border-color:#c3cad8}:root[data-theme="light"] .ac-list h4 button:focus-visible{outline-color:#2b4fc7}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const data = [['arrive', 'How do I get there?', 'Across the causeway. It floods from 2 hours before high tide until 2 hours after.'], ['power', 'Is there electricity?', 'Solar panels give enough for lights and a kettle, but not for a hair dryer.'], ['bring', 'What should I bring?', 'A sleeping bag. There are 127 steps, so pack light.'], ['cancel', 'Can I cancel?', 'Yes, free of charge up to 7 days before your night.']];
          let open = ['arrive'];
          const uid = 'ac' + Math.random().toString(36).slice(2, 7), parts = [];
          const locked = id => open.includes(id) && !$('.ac-multi').checked && !$('.ac-coll').checked;
          function draw(note) {
            parts.forEach(([id, btn, sign, panel]) => {
              const isOpen = open.includes(id);
              btn.setAttribute('aria-expanded', String(isOpen)); panel.hidden = !isOpen;
              if (locked(id)) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled');
              G.put(sign, isOpen ? '−' : '+');
            });
            G.put($('.ac-read'), 'openIds = [' + open.map(x => "'" + x + "'").join(', ') + ']. ' + note);
          }
          function toggle(id) {
            const multi = $('.ac-multi').checked;
            if (locked(id)) return draw('Nothing changed: one panel must stay open.');
            const was = open.includes(id);
            open = was ? open.filter(x => x !== id) : multi ? [...open, id] : [id];
            draw(was ? 'Removed ' + id + '.' : multi ? 'Added ' + id + '.' : 'The array now holds only ' + id + '.');
          }
          data.forEach(([id, q, a]) => {
            const sign = G.el('span', { 'aria-hidden': 'true' });
            const btn = G.el('button', { type: 'button', id: uid + id + 'h', 'aria-controls': uid + id + 'p', onclick: () => toggle(id) }, q, sign);
            const panel = G.el('div', { id: uid + id + 'p', role: 'region', 'aria-labelledby': uid + id + 'h' }, a);
            parts.push([id, btn, sign, panel]);
            $('.ac-list').appendChild(G.el('h4', {}, btn));
            $('.ac-list').appendChild(panel);
          });
          $('.ac-multi').addEventListener('change', () => { if (!$('.ac-multi').checked) open = open.slice(0, 1); draw('Mode changed.'); });
          $('.ac-coll').addEventListener('change', () => draw('Rule changed.'));
          draw('The first answer is open at the start.');
        },
        read: 'Untick "the open one may close" and press the open question: the array stays the same, and the button has aria-disabled but keeps its place in the Tab order. When you untick "several open at once", the demo keeps only the first open id.'
      },
      {
        title: 'Who can still reach a closed panel?',
        intro: 'The same panel is closed in four ways. It holds one button. Choose a way and press Check: the demo measures the height and really tries to move the focus to that button.',
        markup: `<div class="demo-controls"><label>Way of closing <select class="hd-way"><option value="height">height: 0 and overflow: hidden</option><option value="hidden">the hidden attribute</option><option value="grid">grid row 0fr and visibility: hidden</option><option value="found">hidden="until-found"</option></select></label><button type="button" class="hd-check">Check</button></div>
          <div class="demo-stage"><p>Closed panel "How do I get there?" below this line:</p><div class="hd-box"></div><p>end of the panel</p></div><p class="demo-readout hd-read" aria-live="polite"></p>`,
        css: '.hd-height{height:0;overflow:hidden}.hd-grid{display:grid;grid-template-rows:0fr;visibility:hidden}.hd-grid>div{min-height:0;overflow:hidden}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let target;
          function build() {
            const way = $('.hd-way').value;
            target = G.el('button', { type: 'button' }, 'Show the tide table');
            const inner = G.el('div', {}, target);
            const panel = G.el('div', { class: way === 'height' ? 'hd-height' : way === 'grid' ? 'hd-grid' : null }, inner);
            if (way === 'hidden') panel.setAttribute('hidden', '');
            if (way === 'found') panel.setAttribute('hidden', 'until-found');
            G.put($('.hd-box'), panel);
            G.put($('.hd-read'), 'The panel looks closed. Press Check.');
          }
          function check() {
            const height = Math.round($('.hd-box').getBoundingClientRect().height);
            target.focus();
            const reached = document.activeElement === target;
            $('.hd-check').focus();
            G.put($('.hd-read'), 'Height on screen: ' + height + ' px. Focus on the hidden button: ' + (reached ? 'possible. This panel only looks closed.' : 'not possible. It is really closed.'));
          }
          $('.hd-way').addEventListener('change', build);
          $('.hd-check').addEventListener('click', check);
          build();
        },
        read: 'All four ways give a height of 0 px. Only the first one lets the focus get to the button inside, and so a keyboard user would land on something that they cannot see. The demo does not test find in page or screen readers. In a browser that does not know until-found, the fourth choice behaves like the second.'
      }
    ],
    mistakes: [
      { wrong: 'A `div` with `onClick` is enough as a header.', right: 'Use a `button` inside a heading. It gives focus, Enter, Space and the right role for free.' },
      { wrong: 'I set `height: 0`, so the panel is closed.', right: 'Links inside can still get the focus. Use `hidden`, or `visibility: hidden` when you animate.' },
      { wrong: 'Each item gets its own `isOpen` state.', right: 'Then single mode needs the items to talk to each other. Keep one array of open ids in the parent.' },
      { wrong: 'I call `openIds.add(id)` on the `Set` and pass it to the setter.', right: 'React sees the same object and does not draw again. Make a new array or a new `Set`.' },
      { wrong: 'The arrow keys are required by the pattern.', right: 'The current text lists Enter, Space, Tab and Shift+Tab. Arrows are an extra that older versions called optional.' },
      { wrong: 'Every panel must be a `region`.', right: 'Too many landmarks are noise. Leave the role out when many panels can be open at once.' },
      { wrong: '`hidden="until-found"` in JSX works like in HTML.', right: 'React 19.3.1 wrote `hidden=""` in a test. Set the attribute through a ref, and check your version.' }
    ],
    say: [
      'I will pass the questions as data with stable ids. Each one is a button inside a heading, with aria-expanded and aria-controls, and the panel is hidden when closed. The heading level is a prop.',
      'The only state is an array of open ids. Single or multiple is a rule in one small function that returns the next array. A second rule says whether the open one may close, and if not I mark its button with aria-disabled. The first open panel is just the starting value.',
      'For control from outside I accept openIds and onOpenChange and keep my own state only if openIds is missing. Ids come from useId, so two accordions do not clash and server rendering matches.',
      'Enter, Space and Tab come with the button, so I add no key handlers unless you want arrow keys. If the page only needs simple folding, I would propose details with a shared name instead.'
    ],
    follow: [
      ['Why put the button inside a heading and not the heading inside the button?', 'A button shows its contents as one label. A heading inside it would lose its meaning as a heading, so the outline of the page would be gone. Heading outside and button inside keeps both roles. The price is one more element and a `margin: 0` in the CSS.'],
      ['How would you open the cancel answer from a link in an email?', 'I would make the accordion controlled. The page reads `location.hash`, starts with `[\'cancel\']` if it matches, and writes the hash again in `onOpenChange`. I would also scroll to the heading. The server does not see the hash, so this happens in the browser.'],
      ['Would you use a `Set` or an array?', 'Both are fine. I take an array because it is easy to pass as a prop and because its usual methods return new arrays. A `Set` reads well with `has`, but I must remember to copy it before every change.'],
      ['How do you animate to the natural height?', 'With a grid wrapper that goes from `0fr` to `1fr`, plus `visibility` so that the closed content is really gone. `interpolate-size` is the nicer way, but on 2026-12-24 it was only in Chromium browsers. I would not measure heights in JavaScript unless a design asks for something that CSS cannot do.'],
      ['When would you not use an accordion at all?', 'When people must compare answers, or there are only two short ones. Plain headings with text are then better, perhaps with links at the top.']
    ],
    quiz: [
      ['`openIds` is `[\'power\']` in single mode, collapsible. The visitor presses the electricity question. What is the next array?', '`[]`. The clicked id was open and closing is allowed, so it is removed.'],
      ['The same, but `collapsible={false}`. What happens?', 'Nothing. `nextOpen` returns the same array, `toggle` stops, and the button has `aria-disabled="true"`.'],
      ['A parent passes `openIds={[]}` and no `onOpenChange`. What does a click do?', 'Nothing visible. The accordion is controlled, so it waits for a new `openIds` that never comes.'],
      ['A colleague closes panels with `max-height: 0` and `overflow: hidden`. A keyboard user complains. Why?', 'The links in closed panels are still in the Tab order. The focus goes to something that cannot be seen.'],
      ['`<details name="faq">` appears four times. The visitor opens the third. What happens to the others?', 'The one that was open closes. Elements with the same `name` form a group with at most one open.'],
      ['The accordion has 12 items and `multiple`. Does our component give the panels `role="region"`?', 'No. More than six items can be open together, so the landmarks would crowd the list.'],
      ['The word "causeway" is in a panel closed with `hidden`. Can Ctrl+F find it?', 'No. It needs `hidden="until-found"` in a browser that supports it, or the panel must be open.']
    ],
    takeaways: [
      'The state is one array of open ids. Single mode is a rule, not another state.',
      'Each header is a button, alone inside a heading of the right level.',
      '`aria-expanded` and `aria-controls` come from the state and from `useId`.',
      'A closed panel must be out of the Tab order: `hidden`, or `visibility: hidden`.',
      'If the open panel may not close, mark its button with `aria-disabled`, not `disabled`.',
      'Enter, Space and Tab are enough. Arrow keys are an extra.',
      'Use `role="region"` with care, and not for long lists of panels.',
      '`details` with `name` does simple accordions with no JavaScript.'
    ],
    related: ['tabs-widget', 'todo-list', 'tabs-compound-components', 'controlled-vs-uncontrolled', 'semantic-html-landmarks'],
    staff: [
      'Keep the rule in one pure function that both forms use.',
      'Offer `headingLevel`, so that the outline of each page stays right.',
      'Decide on purpose whether closed content is rendered: it affects search, print and lost input.',
      'Propose the native element first when no special rule is needed.'
    ],
    sources: [
      ['W3C ARIA APG: Accordion pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/accordion/'],
      ['W3C Note of 2019: ARIA Authoring Practices 1.1 (the optional arrow keys)', 'https://www.w3.org/TR/2019/NOTE-wai-aria-practices-1.1-20190814/'],
      ['MDN: the hidden attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden'],
      ['MDN: the details element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details'],
      ['MDN: interpolate-size', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/interpolate-size'],
      ['HTML Standard: find-in-page and hidden until found', 'https://html.spec.whatwg.org/multipage/interaction.html#interaction-with-details-and-hidden=until-found'],
      ['React Docs: useId', 'https://react.dev/reference/react/useId'],
      ['Web Platform Status: hidden="until-found"', 'https://webstatus.dev/features/hidden-until-found']
    ],
    portal: {
      good: [
        'One array of open ids; single or multiple is a rule that builds the next array. Button inside a heading with `aria-expanded` and `aria-controls`, closed panels `hidden`.',
        'Offer controlled and uncontrolled use, ids from `useId`, and name `details name` as the no-JavaScript choice.'
      ],
      code: { lang: 'jsx', tags: ['react', 'accessibility', 'machine coding'], src: "<h3><button aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(id)}>{title}</button></h3>\n<div id={panelId} hidden={!isOpen}>{content}</div>" }
    }
  });
})();
