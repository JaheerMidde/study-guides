(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: three flags, the formula, and the button with or without its bubble.
  const fr = (what, hover, focus, gone, note, at) => { const open = (hover || focus) && !gone; const flag = (x, name, v) => `${B(x, 40, 130, 46, v ? (name === 'dismissed' ? 'f-red' : 'f-green') : 'f-grey', [name, 'd-bold'], [String(v), M])}`;
    return `${T(12, 22, what, 'd-warn')}${flag(12, 'hover', hover)}${flag(152, 'focus', focus)}${flag(292, 'dismissed', gone)}
    ${T(12, 122, 'open = (hover || focus) &amp;&amp; !dismissed', M)}${T(12, 148, 'open: ' + open, open ? 'd-mono d-good' : 'd-mono d-dim')}${T(12, 186, note, 'd-dim')}
    ${B(560, 128, 44, 44, focus ? 'f-blue' : 'f-grey', ['sheep', 'd-small'])}${focus ? '<rect class="f-none d-line d-dash" x="554" y="122" width="56" height="56" rx="10"/>' : ''}
    ${open ? `${B(466, 40, 232, 56, 'f-green', ['Closed until 14:00:', 'd-text'], ['sheep on the grass.', 'd-text'])}<path class="f-green" d="M574 96 L582 106 L590 96"/>` : T(582, 74, 'no bubble', 'd-dim d-mid')}
    ${at ? `<path class="f-orange" d="M${at[0]} ${at[1]} l0 18 l5 -5 l7 1 z"/>` : ''}`; };

  registerGuide('tooltip', {
    schema: 2,
    id: 'tooltip', track: 'machine', order: 13, level: 'Medium',
    title: 'Tooltip (flip, shift, hover and focus)',
    concepts: ['react', 'accessibility', 'positioning', 'popover', 'machine coding'],
    build: {
      time: '40 min',
      needs: [
        'Appears on hover and focus',
        'Moves to the other side when space is short',
        'Escape closes it',
        'Connected with aria-describedby'
      ]
    },
    verified: '2026-12-25',
    goal: 'At the take-off of a hang-gliding hill hangs a tablet with four small pictures. The sheep means "landing field". Why is it red today? A bubble would say it, but it opens only for a mouse, it sticks out of the screen, and it vanishes when you try to read it. By the end of this guide you will be able to build a tooltip in 40 minutes that opens for mouse and keyboard, stays while you read, closes on Escape, and always finds a place on the screen.',
    question: ['Tooltip (flip, shift, hover and focus).'],
    ask: [
      'Build a tooltip for a button that shows only a **picture**.',
      'Why must it open on **focus** as well as on **hover**, and when does it close?',
      'How do you place it, and what do **flip** and **shift** mean?',
      'What does not belong **into** a tooltip?'
    ],
    plain: 'A small text appears next to a thing and explains it. It should come when somebody asks for it, stay while they read, get out of the way when they want, and never hang over the edge of the screen.',
    expects: [
      'That the button has its own **name**, and the tooltip only **adds** something.',
      'That you know the three rules of WCAG: people can **dismiss** it, **reach** it with the mouse, and it **stays**.',
      'That hover and focus are **two reasons**, so one may end while the other one goes on.',
      'That the place is worked out by a **pure function** that you can test with numbers.',
      'That you say what happens on a **phone**, where nobody can hover.'
    ],
    words: [
      ['Tooltip', 'A small text that describes an element and appears on hover or focus.'],
      ['Trigger', 'The element that the tooltip belongs to. Here it is a button.'],
      ['Accessible name', 'What a screen reader calls an element. For our button: "Landing field".'],
      ['Accessible description', 'More about the element, read after the name and the role.'],
      ['`aria-describedby`', 'An attribute with the id of the element that holds the description.'],
      ['Hover', 'The mouse rests on something without a click.'],
      ['`:focus-visible`', 'Matches when the browser thinks that the focus should be seen. After a mouse click on a button it usually does not match.'],
      ['Viewport', 'The visible part of the page.'],
      ['Flip', 'To use the opposite side when there is no room on the wanted side.'],
      ['Shift', 'To slide along the edge of the trigger until the whole bubble fits on the screen.'],
      ['`getBoundingClientRect()`', 'Gives the place and size of an element, measured from the corner of the viewport.'],
      ['Layout effect', 'A React effect that runs after the page has changed and before it is painted.'],
      ['Top layer', 'A layer above the whole page, where nothing cuts an element off.'],
      ['Pure function', 'A function whose result depends only on its arguments.']
    ],
    prereqs: [
      ['uselayouteffect-tooltip-flicker', 'why you measure before the browser paints'],
      ['dropdown-menu-button', 'the top layer and the popover attribute'],
      ['accessibility-basics', 'names, roles and what a screen reader reads out']
    ],
    analogy: {
      title: 'the helper at the take-off',
      paras: [
        'On busy days Malin stands beside the sign board, with a yellow vest. If you stop in front of a sign, Malin says one sentence about it. If you only walk past, Malin says nothing; it would be tiring to hear a sentence from every sign. While you are listening, Malin does not walk off in the middle of a word. If you raise your hand, Malin stops at once.',
        'Malin also chooses where to stand: usually to the left of the board. If a glider is parked there, on the **other side** (that is a flip). If the edge of the hill is close, a step **along** the board (that is a shift). But the arm always points at the sign you asked about. Our tooltip follows the same four rules: wait a moment, stay, stop when told, and never stand over the edge.'
      ]
    },
    figures: [
      {
        id: 'name', viewBox: '0 0 720 196', title: 'The name is on the button, the bubble adds to it',
        desc: 'A button with a sheep. An arrow from the attribute aria-label gives the name Landing field. An arrow from the attribute aria-describedby gives the description Closed until 14:00, sheep on the grass. Together a screen reader says something like: Landing field, button, closed until 14:00, sheep on the grass.',
        caption: 'Take the bubble away and the button still has a **name**. That is the test.',
        svg: `${B(12, 62, 60, 60, 'f-blue', ['sheep', 'd-small'])}${A('M74 80 L156 48')}${A('M74 104 L156 136')}${B(160, 26, 200, 44, 'f-green', ['aria-label', M])}${B(160, 114, 200, 44, 'f-yellow', ['aria-describedby', M])}
          ${A('M362 48 H424')}${A('M362 136 H424')}${B(428, 26, 280, 44, 'f-green', ['name: "Landing field"', 'd-text'])}${B(428, 114, 280, 44, 'f-yellow', ['"Closed until 14:00: sheep on …"', 'd-text'])}
          ${T(12, 186, 'read out as: Landing field, button, closed until 14:00: sheep on the grass', 'd-dim')}`
      },
      {
        id: 'three', viewBox: '0 0 720 204', title: 'The three rules of WCAG 1.4.13',
        desc: 'Three boxes. Dismissible: Escape closes the bubble, without moving the mouse or the focus. Hoverable: the mouse may move from the button onto the bubble. Persistent: the bubble stays until the person leaves or closes it, it does not go away after three seconds.',
        caption: 'People who enlarge the screen see only a part of it. They must **move the mouse** to read the bubble to its end.',
        svg: `${[['dismissible', 'Escape closes it.', 'Mouse and focus', 'stay where they are.', 'f-blue'], ['hoverable', 'The mouse may go', 'onto the bubble', 'and stay there.', 'f-green'], ['persistent', 'It does not close', 'by itself after', 'some seconds.', 'f-purple']].map(([h, a, b, c, f], i) => { const x = 12 + i * 238; return `<rect class="${f}" x="${x}" y="14" width="220" height="176" rx="10"/>${T(x + 110, 48, h, 'd-title d-mid')}${T(x + 110, 92, a, 'd-text d-mid')}${T(x + 110, 116, b, 'd-text d-mid')}${T(x + 110, 140, c, 'd-text d-mid')}`; }).join('')}`
      },
      {
        id: 'delay', viewBox: '0 0 720 220', title: 'A mouse passes, a mouse rests',
        desc: 'Two time lines from 0 to 1,000 milliseconds. First: the mouse is on the wind button from 0 to 120 and leaves; the timer of 400 is cleared and nothing opens. Second: the mouse is on the radio button from 0 to 600, the bubble opens at 400; from 600 to 680 the mouse is in the gap, then it is on the bubble, and the closing timer of 150, which would have ended at 750, is cleared.',
        caption: 'Two small waits: **400 ms** before it opens, **150 ms** before it closes. Both can be called off.',
        svg: `${L('M110 190 H700')}${[0, 400, 600, 1000].map(t => { const x = 110 + t * 0.58; return `${L(`M${x} 184 V196`)}${T(x, 210, t === 1000 ? '1,000 ms' : String(t), t === 1000 ? 'd-dim d-small d-end' : 'd-dim d-small d-mid')}`; }).join('')}
          ${T(12, 44, 'passes', 'd-text')}<rect class="f-grey" x="110" y="24" width="69.6" height="30" rx="5"/>${T(196, 44, 'leaves after 120 ms: the timer is cleared, nothing opens', 'd-dim')}
          ${T(12, 104, 'rests', 'd-text')}<rect class="f-grey" x="110" y="84" width="348" height="30" rx="5"/>${T(284, 104, 'on the button', 'd-text d-mid')}<rect class="f-orange" x="458" y="84" width="46.4" height="30" rx="5"/><rect class="f-blue" x="504.4" y="84" width="185" height="30" rx="5"/>${T(597, 104, 'on the bubble', 'd-text d-mid')}${T(481, 76, 'gap: 80 ms', S + ' d-mid')}
          <rect class="f-green" x="342" y="134" width="347.4" height="30" rx="5"/>${T(515, 154, 'bubble is open', 'd-good d-mid')}${T(334, 154, 'opens at 400', 'd-dim d-end')}`
      },
      {
        id: 'place', viewBox: '0 0 720 300', title: 'In the corner of a phone',
        desc: 'Two phones, 360 pixels wide. In the left one the button stands in the upper left corner and the bubble is placed above and centred: it lies mostly outside of the screen. In the right one the bubble has been flipped below the button, to top 62, and shifted to left 8. The arrow is at 22 pixels from its left edge and still points at the middle of the button.',
        caption: '**Flip** changes the side, **shift** slides along it, and the arrow moves **against** the shift.',
        svg: `${[[72, 'above and centred', 'd-bad'], [420, 'after flip and shift', 'd-good']].map(([x, t, c]) => `${T(x, 24, t, c)}<path class="f-grey" d="M${x} 84 H${x + 288} V290 H${x} Z"/>${T(x + 280, 278, 'screen, 360 wide', S + ' d-end')}`).join('')}
          <rect class="f-blue" x="78.4" y="92" width="35.2" height="35.2" rx="5"/><rect class="f-red" x="8" y="40.8" width="176" height="44.8" rx="5"/>${T(20, 68, 'Closed until 14:00…', 'd-text')}
          <rect class="f-blue" x="426.4" y="92" width="35.2" height="35.2" rx="5"/><rect class="f-green" x="426.4" y="133.6" width="176" height="44.8" rx="5"/><path class="f-green" d="M438 133.6 l6 -6 l6 6"/>${T(436, 161, 'Closed until 14:00…', 'd-text')}
          ${T(426, 206, 'left 8, top 62', M)}${T(426, 228, 'arrow at 22', M)}${T(84, 206, 'left -80, top -54', M)}`
      },
      {
        id: 'order', viewBox: '0 0 720 128', title: 'Show, measure, place, paint',
        desc: 'Five boxes in a row: state open is true; React writes to the page; the layout effect calls showPopover and measures; the layout effect sets left and top; the browser paints. The effect stands before the paint.',
        caption: 'A hidden element has **no size**. So it must be shown first and measured second, both before the paint.',
        svg: `${[['open', 'is true', 'f-grey'], ['React', 'commits', 'f-grey'], ['showPopover,', 'then measure', 'f-green'], ['set left', 'and top', 'f-green'], ['the browser', 'paints', 'f-blue']].map(([a, b, f], i) => `${B(8 + i * 143, 40, 124, 60, f, a, b)}${i < 4 ? A(`M${133 + i * 143} 70 H${149 + i * 143}`) : ''}`).join('')}${T(427, 26, 'useLayoutEffect', 'd-mono d-mid')}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 204', title: 'Two reasons to be open, one way to say no',
      desc: 'Seven frames with the flags hover, focus and dismissed and the button with the sheep. A mouse rests on the button and the bubble opens. A click brings the focus too, but by mouse it does not count. The mouse leaves and the bubble closes. Tab brings the keyboard focus and opens it at once. The mouse comes and goes, and the bubble stays because of the focus. Escape sets dismissed and closes it, while the focus stays.',
      svg: `<g class="step-frame" data-caption="Step 1: nobody is interested in the sheep. All three flags are false.">${fr('at the beginning', false, false, false, 'no reason to be open')}</g>
        <g class="step-frame" data-caption="Step 2: a mouse has rested on the button for 400 ms. One reason is enough, so the bubble opens.">${fr('the mouse rests', true, false, false, 'one reason: hover', [588, 150])}</g>
        <g class="step-frame" data-caption="Step 3: the mouse goes onto the bubble. The bubble is inside the same wrapper as the button, so for our code the mouse has never left for longer than the gap.">${fr('the mouse goes up', true, false, false, 'still hover', [640, 74])}</g>
        <g class="step-frame" data-caption="Step 4: the mouse leaves both. After 150 ms hover is false and the bubble closes.">${fr('the mouse leaves', false, false, false, 'no reason left')}</g>
        <g class="step-frame" data-caption="Step 5: somebody presses Tab and the button gets the focus. The bubble opens at once, because a key press is never an accident on the way to something else.">${fr('Tab', false, true, false, 'one reason: focus')}</g>
        <g class="step-frame" data-caption="Step 6: a mouse passes over it and leaves again. Hover goes to true and back to false. The focus is still a reason, so the bubble stays.">${fr('the mouse comes and goes', false, true, false, 'the other reason is still true')}</g>
        <g class="step-frame" data-caption="Step 7: Escape. The reason is still there, but the person has said no. The bubble closes and the focus stays on the button.">${fr('Escape', false, true, true, 'dismissed wins over both')}</g>`
    }],
    bigPicture: [
      'On Windhover Hill the pilots look at the tablet before they start: **landing field**, **wind**, **radio** and **bus uphill**. The board is small, so each sign is a button with a picture. A press opens the full page about it. The tooltip gives the one sentence that matters today: "Closed until 14:00: sheep on the grass."',
      { figure: 'name' },
      'There are two separate jobs. The first is **when** the bubble is open. The second is **where** it stands. If you mix them, both get hard. So we solve the first with three flags, and the second with a function that knows nothing about React.',
      { figure: 'three' }
    ],
    stepsIntro: [
      'A plan for 40 minutes: name and description (5), open and close with the two reasons (12), Escape and the delays (6), the function for the place (10), show and measure (5), a phone (2). The first five minutes already help people who cannot see the picture.'
    ],
    steps: [
      {
        title: 'decide what the bubble may contain',
        body: [
          'Start with the button and not with the bubble. A picture has no name, so give the button one: `aria-label="Landing field"`, and hide the picture with `aria-hidden="true"`. Now the button works without any tooltip.',
          'The tooltip is the **description**. It has `role="tooltip"` and an id, and the button points to it with `aria-describedby`. A screen reader then reads the name first and the sentence after it. This also works while the bubble is hidden, because a description may come from a hidden element. So we keep the bubble in the page all the time.',
          'What does **not** belong into it: links, buttons, anything you can press. The bubble never gets the focus, so a keyboard cannot reach what is inside. If you need a link, build a small dialog that opens on a click. And nothing that a person **must** know: a pilot with a phone may never see the bubble. A closed landing field should be visible on the button itself, for example by a red border and a word.'
        ]
      },
      {
        title: 'treat hover and focus as two reasons',
        body: [
          'A common solution has one state, `open`. The mouse sets it to true and false, and the focus does, too. Then somebody uses the keyboard, a mouse that lies on the desk is pushed and leaves the button, and the bubble closes while the focus is still there. WCAG asks for the opposite: the bubble stays as long as **one** of the reasons is there.',
          'So keep the reasons, and work out the answer: `open = (hover || focus) && !dismissed`. No handler ever sets `open`, so no two handlers can fight over it.',
          { stepper: 'walk' },
          'Put the handlers on a wrapper around the button **and** the bubble. `pointerenter` and `pointerleave` count everything inside of the wrapper, so moving from the button to the bubble is no leaving at all, apart from the gap between them.',
          'A click also gives the focus to a button. But a person who has clicked has made a decision, and does not need the sentence. `event.target.matches(\':focus-visible\')` lets the browser decide: after a click on a button it is usually false, after Tab it is true.'
        ]
      },
      {
        title: 'wait a moment, in both directions',
        body: [
          'A mouse on its way to the radio button crosses the sheep and the wind. Without a delay, two bubbles flash up. So start a timer of 400 ms when the mouse arrives, and clear it when it leaves.',
          { figure: 'delay' },
          'The second delay is for **leaving**. Between the button and the bubble is a gap of 8 pixels. On the gap the mouse is on neither of them. With 150 ms of patience it arrives at the bubble in time, and the timer is cleared.',
          'One timer is enough for both, because each new event replaces the wish before it. Clear it when the component goes away, too. The **focus** needs no delay: nobody presses Tab by accident on the way to something else. (The ARIA text speaks of a typical delay of one to five seconds. Most design systems use much less. Agree on a number with your designer.)'
        ]
      },
      {
        title: 'let people say no',
        body: [
          'The bubble may cover something that a person wants to read. **Escape** must close it, and mouse and focus must stay where they are. That is why `dismissed` is a flag of its own: the reason is still there, and the bubble is closed anyway. The next arrival of the mouse or of the focus sets the flag back.',
          'Where do you listen for the key? Not on the button. If the mouse has opened the bubble, the focus is somewhere else, and the button never hears the key. So listen on the `document` while the bubble is open.',
          'Think of a tooltip **inside a dialog**. Escape would close both. Our listener calls `preventDefault()`. The HTML standard says that the browser then does not treat the key as a request to close, so the first Escape closes the bubble and the second one the dialog.'
        ]
      },
      {
        title: 'work out the place with plain numbers',
        body: [
          'Write a function that takes three things: the rectangle of the button, the size of the bubble and the size of the screen. It returns the side, `left`, `top` and the place of the arrow.',
          { figure: 'place' },
          'We want the bubble **above**. It is 56 pixels high, and we want 8 pixels of gap and at least 8 pixels to the edge of the screen. The button in the corner starts at 10. So the top would be 10 minus 8 minus 56, which is minus 54: outside. Below there is room, so the function **flips**.',
          'Then the other direction. The middle of the button is at 30, and the bubble is 220 wide, so its left edge would be at minus 80. It is **shifted** to 8. The arrow must not follow this shift, or it would point at nothing: its place is the middle of the button minus the left edge of the bubble, 30 minus 8, so 22.',
          'What if it fits on **neither** side? This happens on a phone in landscape with the keyboard open. Then take the side with more room. The bubble is partly outside, but the function still gives an answer.',
          { table: { title: 'Three buttons on a phone, 360 by 640', head: ['Button at', 'Side', 'left', 'top', 'arrow'], rows: [['left 158, top 300', 'above', '70', '236', '110'], ['left 158, top 10', 'below (flip)', '70', '62', '110'], ['left 8, top 10', 'below (flip)', '8 (shift)', '62', '22']], note: 'Bubble 220 by 56, button 44 by 44. These are results of the function in the walkthrough.' } }
        ]
      },
      {
        title: 'show it, measure it, and only then let it be painted',
        body: [
          'The function needs the size of the bubble, and a hidden element has none. So show it first. If you do this in an ordinary effect, the browser may paint in between, and the bubble jumps from one place to the other. `useLayoutEffect` runs before the paint.',
          { figure: 'order' },
          'The guide about the flickering tooltip in the React track shows this in slow motion, with the wrong version beside it. Here we only use the result.',
          'To escape from parents that cut it off, the bubble has `popover="manual"`, and `showPopover()` lifts it into the top layer. It stays in its place in the DOM, so it is still inside the wrapper and the mouse events still count.',
          'While it is open, the page can scroll and the window can change. Listen to both and place it again. Scroll events do not rise, so listen in the capture phase (`true` as the third argument). Then you also hear the scrolling of an inner box.',
          { callout: { kind: 'version', paras: ['With CSS anchor positioning the browser can place and flip the bubble by itself (`position-area` and `position-try-fallbacks`). The complete set of these features is in all current browsers since 8 December 2026. Then you need no measuring. In an interview "flip and shift" is the question, so build the function. We ran this component in jsdom, which has no layout, and tested the function with numbers. We did not look at it in a real browser.'] } }
        ]
      },
      {
        title: 'think of the finger',
        body: [
          'A finger cannot hover. When it touches a button, the browser also sends a `pointerenter`. Our handler ignores it, because `pointerType` is `\'touch\'`. A bubble would only get in the way of the page that opens on the press.',
          'So on a phone nobody sees the sentence. This is why step 1 was strict: the name is on the button, and important news is visible without the bubble. If the sentence is really needed on a phone, put it on the page, or offer a small "i" button that opens it with a press. Such a button with a bubble that opens on a click is called a toggletip.',
          'The same is true for **disabled** buttons. With the `disabled` attribute the button cannot have the focus, so the keyboard never sees the reason why it is locked. Use `aria-disabled="true"` and ignore the press. Then the tooltip can say "No starts after 19:00".'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What closes the bubble?' },
      { table: { title: 'Every way in and out', head: ['What happens', 'Flag', 'After'], rows: [['mouse arrives', 'hover true, dismissed false', '400 ms'], ['mouse leaves button and bubble', 'hover false', '150 ms'], ['Tab brings the focus', 'focus true, dismissed false', 'at once'], ['the focus leaves', 'focus false', 'at once'], ['Escape', 'dismissed true', 'at once'], ['some seconds pass', 'none', 'never']], note: 'The W3C pattern for tooltips asks for the same keys. It is marked there as work in progress.' } }
    ],
    staffIntro: 'A senior answer adds four things: when a tooltip is the wrong tool, how many may be open, what the browser will soon do for you, and what to test where.',
    staffPoints: [
      { title: 'A tooltip often hides a design problem', body: [
        'If people need the bubble to understand a button, the button is not clear. A word next to the picture helps everybody, also on a phone, also in a screenshot in a support mail. Tooltips are right for extra details: a shortcut, a full date, a reason.',
        { callout: { kind: 'staff', paras: ['When a team asks for tooltips on everything, I ask for one screen with visible words beside it, and five people who use both. That is cheaper than the component.'] } }
      ] },
      { title: 'One at a time, and quick after the first', body: [
        'With our component two bubbles can be open: one because of the focus, one because of the mouse. On a toolbar this looks untidy. `popover="hint"` is made for this: opening one hint closes the others, and other open popovers stay open. It is in all current browsers only since 14 December 2026, so check your numbers first.',
        'People who read one bubble often want the next one. Many design systems therefore skip the delay when a bubble was open a moment ago. For that, the tooltips need to share a small piece of state: when did the last one close?'
      ] },
      { title: 'What the platform is going to take over', body: [
        'The old `title` attribute shows a bubble for free. But it does not appear on keyboard focus in the usual browsers, you cannot style it, and on a phone it is lost. Do not use it as the only name of a button.',
        'A newer idea is the attribute `interestfor`. It connects a button with a popover and opens it on hover, on focus and with a long press, with delays that you set in CSS. According to the web platform data of today it works only in browsers built on Chromium. Watch it, because it would replace most of our handlers.'
      ] },
      { title: 'Test numbers with numbers', body: [
        'The place function has no DOM, so its test is a table of inputs and results. We also fed it 200,000 random screens: the bubble never covered its button, and never left the screen when there was room on at least one side.',
        'Hover, delays and Escape are tested in a simulated browser with a false clock. What is left for a real browser is short: is the arrow at the right place, does it follow the scrolling, and can you read the end of a long text at 400 per cent zoom?'
      ] }
    ],
    walks: [
      { label: 'place.js: flip, shift and the arrow', lang: 'js',
        code: `// place.js: where does the bubble go? Numbers in, numbers out
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

export function place(trigger, bubble, view, gap = 8, edge = 8) {
  const above = trigger.top - gap - bubble.height;
  const below = trigger.bottom + gap;
  const fitsAbove = above >= edge;
  const fitsBelow = below + bubble.height <= view.height - edge;
  const moreRoomAbove = trigger.top > view.height - trigger.bottom;
  const side = fitsAbove || (!fitsBelow && moreRoomAbove) ? 'top' : 'bottom';   // flip

  const middle = (trigger.left + trigger.right) / 2;
  const left = clamp(middle - bubble.width / 2, edge, view.width - edge - bubble.width);   // shift
  const arrow = clamp(middle - left, 12, bubble.width - 12);
  return { side, left, top: side === 'top' ? above : below, arrow };
}`,
        notes: [
          'The line with `side` holds the whole flip. Above wins if it fits. If neither side fits, the one with more room wins. In all other cases it is below.',
          '`clamp` is written as `Math.max(min, Math.min(value, max))`. If the bubble is wider than the screen, `max` is smaller than `min`. In this order `min` wins, and the bubble starts at the left edge, where people begin to read.',
          'The arrow gets its own limits, so that it never sits on a round corner of the bubble.'
        ] },
      { label: 'Tip.jsx: when it is open', lang: 'jsx',
        code: `// Tip.jsx: a description that appears on hover and on keyboard focus
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { place } from './place';

const SHOW = 400;    // milliseconds a mouse must rest on the button
const HIDE = 150;    // time to cross the gap to the bubble

export function Tip({ text, children }) {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = (hover || focus) && !dismissed;

  const wrap = useRef(null);
  const bubble = useRef(null);
  const timer = useRef(0);
  const id = useId();

  function hoverSoon(value, wait) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setHover(value);
      if (value) setDismissed(false);
    }, wait);
  }
  useEffect(() => () => clearTimeout(timer.current), []);

  // Escape works wherever the focus is, because a mouse may have opened the bubble.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      setDismissed(true);
    }
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [open]);

  // Show first, then measure, then place, all before the browser paints.
  useLayoutEffect(() => {
    if (!open) return;
    const box = bubble.current;
    box.showPopover();
    function update() {
      const view = { width: document.documentElement.clientWidth, height: window.innerHeight };
      const at = place(wrap.current.firstElementChild.getBoundingClientRect(), box.getBoundingClientRect(), view);
      box.style.left = \`\${at.left}px\`;
      box.style.top = \`\${at.top}px\`;
      box.style.setProperty('--arrow', \`\${at.arrow}px\`);
      box.dataset.side = at.side;
    }
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      box.hidePopover();
    };
  }, [open, text]);

  return (
    <span
      ref={wrap}
      className="tip"
      onPointerEnter={e => { if (e.pointerType !== 'touch') hoverSoon(true, SHOW); }}
      onPointerLeave={() => hoverSoon(false, HIDE)}
      onFocus={e => {
        if (!e.target.matches(':focus-visible')) return;    // a click is not a question
        setFocus(true);
        setDismissed(false);
      }}
      onBlur={() => setFocus(false)}
    >
      {children({ 'aria-describedby': id })}
      <span ref={bubble} id={id} role="tooltip" popover="manual">{text}</span>
    </span>
  );
}`,
        notes: [
          'The children are a function: it gets the attributes and puts them on the right element. So the wrapper does not have to guess what the trigger is.',
          '`onFocus` and `onBlur` on the wrapper work because React lets these events rise from the button.',
          'The layout effect writes `left` and `top` directly to the element. This is allowed, because React does not manage these styles, and it saves a second render.',
          'The cleanup hides the popover and removes both listeners. It runs when the bubble closes and also when the component disappears.'
        ] },
      { label: 'Board.jsx: the tablet at the take-off', lang: 'jsx',
        code: `// Board.jsx: the tablet at the take-off
import { Tip } from './Tip';
import './tip.css';

const SIGNS = [
  { icon: '🐑', name: 'Landing field', text: 'Closed until 14:00: sheep on the grass.' },
  { icon: '🌬', name: 'Wind', text: 'West, 18 km/h, gusts up to 26.' },
  { icon: '📻', name: 'Radio', text: 'Channel 7. Say your name and your colour.' },
  { icon: '🚐', name: 'Bus uphill', text: 'Every 40 minutes, last one at 17:20.' }
];

export function Board({ onOpen }) {
  return (
    <div className="board" role="group" aria-label="Today on Windhover Hill">
      {SIGNS.map(sign => (
        <Tip key={sign.name} text={sign.text}>
          {props => (
            <button type="button" aria-label={sign.name} onClick={() => onOpen(sign.name)} {...props}>
              <span aria-hidden="true">{sign.icon}</span>
            </button>
          )}
        </Tip>
      ))}
    </div>
  );
}`,
        notes: [
          'Each button has a name from `aria-label` and works without the bubble. The picture is hidden from screen readers, or they might say "ewe" as well.',
          'The group has a name, too. Somebody who lands on the first button hears where they are.'
        ] },
      { label: 'tip.css: the bubble and its arrow', lang: 'css',
        code: `/* tip.css */
.tip { display: inline-block; }
.tip [role='tooltip'] {
  position: fixed; inset: auto; margin: 0;        /* undo the centring of popovers */
  width: max-content; max-width: min(18rem, calc(100vw - 16px));
  padding: 8px 12px; border: 1px solid CanvasText; border-radius: 6px;
  background: Canvas; color: CanvasText; overflow: visible;
}
.tip [role='tooltip']::after {                    /* the arrow */
  content: ''; position: absolute; left: var(--arrow); width: 10px; height: 10px;
  background: inherit; border: inherit; border-width: 0 1px 1px 0;
}
.tip [data-side='top']::after { bottom: 0; transform: translate(-50%, 50%) rotate(45deg); }
.tip [data-side='bottom']::after { top: 0; transform: translate(-50%, -50%) rotate(225deg); }`,
        notes: [
          '`width: max-content` lets short texts stay on one line, and `max-width` keeps long ones on the screen.',
          'The arrow is a small square with two borders, turned by 45 degrees. `--arrow` comes from the function, `data-side` tells the CSS at which edge it sits.'
        ] },
      { label: 'Tip.test.jsx: numbers first, behaviour second', lang: 'jsx',
        code: `// Tip.test.jsx: first the numbers, then the behaviour
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Board } from './Board';
import { place } from './place';

const phone = { width: 360, height: 640 };
const bubble = { width: 220, height: 56 };
const at = (left, top) => ({ left, top, right: left + 44, bottom: top + 44 });

test('above in the middle of the screen, below at the top', () => {
  expect(place(at(158, 300), bubble, phone)).toEqual({ side: 'top', left: 70, top: 236, arrow: 110 });
  expect(place(at(158, 10), bubble, phone).side).toBe('bottom');
});

test('in the corner it flips and shifts, and the arrow still points at the button', () => {
  expect(place(at(8, 10), bubble, phone)).toEqual({ side: 'bottom', left: 8, top: 62, arrow: 22 });
});

beforeEach(() => {
  vi.useFakeTimers();
  HTMLElement.prototype.showPopover = function () { this.dataset.open = ''; };    // jsdom has none
  HTMLElement.prototype.hidePopover = function () { delete this.dataset.open; };
});
afterEach(() => vi.useRealTimers());

const button = name => screen.getByRole('button', { name });
const tip = name => document.getElementById(button(name).getAttribute('aria-describedby'));
const visible = name => 'open' in tip(name).dataset;
const wait = ms => act(() => vi.advanceTimersByTime(ms));
const enter = node => fireEvent.pointerEnter(node, { pointerType: 'mouse' });
const leave = node => fireEvent.pointerLeave(node);
const tabTo = name => act(() => button(name).focus());

test('keyboard focus opens at once, Escape closes, the focus stays', () => {
  render(<Board onOpen={() => {}} />);
  tabTo('Landing field');
  expect(visible('Landing field')).toBe(true);
  fireEvent.keyDown(button('Landing field'), { key: 'Escape' });
  expect(visible('Landing field')).toBe(false);
  expect(document.activeElement).toBe(button('Landing field'));
});

test('a mouse that only passes by opens nothing', () => {
  render(<Board onOpen={() => {}} />);
  enter(button('Wind'));
  wait(399);
  leave(button('Wind'));
  wait(1000);
  expect(visible('Wind')).toBe(false);
});

test('the mouse can cross the gap to the bubble', () => {
  render(<Board onOpen={() => {}} />);
  enter(button('Radio'));
  wait(400);
  leave(button('Radio'));                         // on the gap
  wait(100);
  expect(visible('Radio')).toBe(true);
  enter(tip('Radio'));
  wait(5000);
  expect(visible('Radio')).toBe(true);
  leave(tip('Radio'));
  wait(150);
  expect(visible('Radio')).toBe(false);
});

test('the mouse leaves, but the keyboard is still there', () => {
  render(<Board onOpen={() => {}} />);
  tabTo('Landing field');
  enter(button('Landing field'));
  wait(400);
  leave(button('Landing field'));
  wait(1000);
  expect(visible('Landing field')).toBe(true);
});

test('Escape also closes what the mouse has opened', () => {
  render(<Board onOpen={() => {}} />);
  enter(button('Wind'));
  wait(400);
  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(visible('Wind')).toBe(false);
});`,
        notes: [
          'These seven tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0. The two popover functions are stand-ins, because jsdom has none.',
          '`vi.useFakeTimers()` lets the test jump through time. So "399 ms is too short" takes no time and never fails by chance.',
          'One line is not covered. In jsdom every focus counts as `:focus-visible`, also after a click. Try the difference between Tab and a click by hand.'
        ] }
    ],
    demos: [
      {
        title: 'The board, with every rule on a switch',
        intro: 'Rest the mouse on a picture, or press Tab. Then try Escape. Switch a rule off and see what gets worse.',
        markup: `<div class="demo-controls"><label>Delay before it opens <select class="tt-show"><option value="400">400 ms</option><option value="0">none</option></select></label><label class="tt-check"><input type="checkbox" class="tt-reach" checked> the mouse may go onto the bubble</label><label class="tt-check"><input type="checkbox" class="tt-two" checked> hover and focus are two reasons</label></div>
          <div class="demo-stage tt-stage"><div class="tt-board" role="group" aria-label="Today on Windhover Hill"></div></div><p class="demo-readout tt-read" aria-live="polite"></p>`,
        css: '.tt-check{flex-direction:row!important;align-items:center;gap:6px!important}.tt-stage{padding:90px 12px 24px;overflow:visible}.tt-board{display:flex;justify-content:space-between}.tt-wrap{position:relative;display:inline-block}.tt-wrap button{width:48px;height:48px;font-size:1.4rem}.tt-tip{position:absolute;z-index:3;bottom:calc(100% + 8px);width:max-content;max-width:12rem;padding:8px 12px;border:1px solid #7c9cff;border-radius:6px;background:#1a1f2b;font-size:.95rem}.tt-tip[hidden]{display:none}.tt-wrap:first-child .tt-tip{left:0}.tt-wrap:last-child .tt-tip{right:0}.tt-wrap:nth-child(2) .tt-tip,.tt-wrap:nth-child(3) .tt-tip{left:50%;transform:translateX(-50%)}:root[data-theme="light"] .tt-tip{background:#fff;border-color:#2b4fc7}',
        js(root, G) {
          const $ = s => root.querySelector(s), uid = 'tt' + Math.random().toString(36).slice(2, 7);
          const SIGNS = [['🐑', 'Landing field', 'Closed until 14:00: sheep on the grass.'], ['🌬', 'Wind', 'West, 18 km/h, gusts up to 26.'], ['📻', 'Radio', 'Channel 7. Say your name and your colour.'], ['🚐', 'Bus uphill', 'Every 40 minutes, last one at 17:20.']];
          const all = [];
          const say = t => { const yes = b => b ? 'yes' : 'no'; G.put($('.tt-read'), t.name + ': hover ' + yes(t.hover) + ', focus ' + yes(t.focus) + ', dismissed ' + yes(t.gone) + '. ' + (t.tip.hidden ? 'Closed.' : 'Open.')); };
          SIGNS.forEach(([icon, name, text], i) => {
            const t = { name, hover: false, focus: false, gone: false, timer: 0 };
            t.tip = G.el('span', { class: 'tt-tip', role: 'tooltip', id: uid + i }, text);
            t.btn = G.el('button', { type: 'button', 'aria-label': name, 'aria-describedby': uid + i }, G.el('span', { 'aria-hidden': 'true' }, icon));
            t.wrap = G.el('span', { class: 'tt-wrap' }, t.btn, t.tip);
            const draw = () => { t.tip.hidden = !((t.hover || t.focus) && !t.gone); say(t); };
            t.draw = draw; t.tip.hidden = true;
            const hoverSoon = (v, ms) => { clearTimeout(t.timer); t.timer = setTimeout(() => { t.hover = v; if (v) t.gone = false; else if (!$('.tt-two').checked) t.focus = false; draw(); }, ms); };
            const area = () => $('.tt-reach').checked ? t.wrap : t.btn;
            [t.wrap, t.btn].forEach(node => {
              node.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch' && node === area()) hoverSoon(true, Number($('.tt-show').value)); });
              node.addEventListener('pointerleave', () => { if (node === area()) hoverSoon(false, $('.tt-reach').checked ? 150 : 0); });
            });
            t.btn.addEventListener('focus', () => { if (!t.btn.matches(':focus-visible')) return; t.focus = true; t.gone = false; draw(); });
            t.btn.addEventListener('blur', () => { t.focus = false; draw(); });
            all.push(t); $('.tt-board').appendChild(t.wrap);
          });
          document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; all.filter(t => !t.tip.hidden).forEach(t => { t.gone = true; t.draw(); }); }, true);
          G.put($('.tt-read'), 'All four bubbles are closed.');
        },
        read: 'Without the delay, move the mouse quickly along the row. Without the second switch, try to put the mouse onto the bubble. Without the third, press Tab to reach a picture, then let the mouse rest on it and leave: the bubble closes although the focus is still there. The bubbles in this demo stand always above; the next demo is about the place.'
      },
      {
        title: 'Push the button into a corner',
        intro: 'A small screen, 360 by 240, with a button and its bubble. Move the button with the two sliders. Switch flip and shift off to see what each one does.',
        markup: `<div class="demo-controls"><label>Button, from the left <input type="range" class="pl-x" min="0" max="316" value="8"></label><label>Button, from the top <input type="range" class="pl-y" min="0" max="196" value="10"></label><label class="pl-check"><input type="checkbox" class="pl-flip" checked> flip</label><label class="pl-check"><input type="checkbox" class="pl-shift" checked> shift</label></div>
          <div class="demo-stage pl-stage"></div><p class="demo-readout pl-read" aria-live="polite"></p>`,
        css: '.pl-check{flex-direction:row!important;align-items:center;gap:6px!important}.pl-svg{width:100%;max-width:560px;height:auto;display:block}.pl-screen{fill:none;stroke:#8791a7;stroke-width:2}.pl-btn{fill:#2b3f7a;stroke:#7c9cff;stroke-width:2}.pl-tip{fill:#17402a;stroke:#4ade80;stroke-width:2}.pl-tip.is-out{fill:#4a1d22;stroke:#f87171}.pl-svg text{fill:currentColor;font-size:13px}:root[data-theme="light"] .pl-btn{fill:#dbe4ff;stroke:#2b4fc7}:root[data-theme="light"] .pl-tip{fill:#dcf5e4;stroke:#15803d}:root[data-theme="light"] .pl-tip.is-out{fill:#fde2e2;stroke:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), W = 360, H = 240, b = { width: 200, height: 48 }, gap = 8, edge = 8;
          const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
          $('.pl-stage').appendChild(G.el('svg:svg', { class: 'pl-svg', viewBox: '-90 -70 540 380', role: 'img', 'aria-labelledby': 'pl-title pl-desc' }));
          function draw() {
            const x = Number($('.pl-x').value), y = Number($('.pl-y').value), flip = $('.pl-flip').checked, shift = $('.pl-shift').checked;
            const above = y - gap - b.height, below = y + 44 + gap, fitsAbove = above >= edge, fitsBelow = below + b.height <= H - edge;
            const side = !flip || fitsAbove || (!fitsBelow && y > H - y - 44) ? 'top' : 'bottom';
            const mid = x + 22, want = mid - b.width / 2, left = shift ? clamp(want, edge, W - edge - b.width) : want, top = side === 'top' ? above : below, arrow = clamp(mid - left, 12, b.width - 12);
            const out = left < 0 || left + b.width > W || top < 0 || top + b.height > H, tipY = side === 'top' ? top + b.height : top, d = side === 'top' ? 7 : -7;
            G.put($('.pl-svg'), G.el('svg:title', { id: 'pl-title' }, 'A screen with a button and its bubble'), G.el('svg:desc', { id: 'pl-desc' }, 'The bubble tries to stand above the button and in its middle. Where it is at the moment is written below the picture.'), G.el('svg:rect', { class: 'pl-screen', x: 0, y: 0, width: W, height: H, rx: 6 }), G.el('svg:rect', { class: 'pl-btn', x, y, width: 44, height: 44, rx: 6 }), G.el('svg:rect', { class: 'pl-tip' + (out ? ' is-out' : ''), x: left, y: top, width: b.width, height: b.height, rx: 6 }),
              G.el('svg:path', { class: 'pl-tip' + (out ? ' is-out' : ''), d: 'M' + (left + arrow - 7) + ' ' + tipY + ' l7 ' + d + ' l7 ' + -d }), G.el('svg:text', { x: left + 12, y: top + 29 }, 'Closed until 14:00: sheep'), G.el('svg:text', { x: W - 8, y: H + 18, 'text-anchor': 'end' }, 'screen 360 by 240'));
            const did = [flip && side === 'bottom' ? 'flipped below' : 'above', shift && left !== want ? 'shifted by ' + Math.round(Math.abs(left - want)) : 'not shifted'];
            G.put($('.pl-read'), 'Bubble ' + did.join(', ') + ': left ' + Math.round(left) + ', top ' + Math.round(top) + ', arrow at ' + Math.round(arrow) + '. ' + (out ? 'It leaves the screen.' : 'All of it is on the screen.'));
          }
          ['.pl-x', '.pl-y', '.pl-flip', '.pl-shift'].forEach(s => $(s).addEventListener('input', draw));
          draw();
        },
        read: 'With both switches on, the bubble stays on the screen wherever the button is. Move only the first slider and watch the arrow: near an edge the bubble stands still and the arrow walks. The bubble in this demo is 200 by 48, a little smaller than the one in the text.'
      }
    ],
    mistakes: [
      { wrong: 'The tooltip is the label of my picture button.', right: 'Then the button has no name without it. Give the button an `aria-label`, and use the bubble for more.' },
      { wrong: 'It opens on `mouseenter`, that is what a tooltip is.', right: 'People who use the keyboard never see it. Open it on focus as well.' },
      { wrong: 'The bubble has `pointer-events: none`, so it does not flicker.', right: 'Then nobody can move the mouse onto it, and people with a magnifier cannot read it to the end. Put it into the wrapper instead.' },
      { wrong: 'After three seconds it closes by itself.', right: 'Some people need longer. It stays until they leave or press Escape.' },
      { wrong: 'I listen for Escape on the button.', right: 'When the mouse has opened the bubble, the focus is somewhere else. Listen on the document while it is open.' },
      { wrong: 'I shift the bubble, and the arrow stays in its middle.', right: 'Then the arrow points past the button. Work the arrow out from the middle of the button.' },
      { wrong: 'There is a "Learn more" link in the tooltip.', right: 'The keyboard cannot reach it. Use a popover or a dialog that opens on a click.' }
    ],
    say: [
      'I split it into two questions: when is it open, and where does it stand. First the button gets its own name. The tooltip is only a description, connected with aria-describedby, and it never contains anything to press.',
      'For the first question I keep three flags: hover, focus and dismissed. It is open if one of the first two is true and the third is not. The mouse waits 400 milliseconds before it opens and 150 before it closes, so you can move onto the bubble. Focus opens it at once. Escape sets dismissed, and I listen on the document, because the mouse may have opened it.',
      'For the second question I write a pure function. It prefers above, flips below if there is no room, shifts along the edge to stay on the screen, and moves the arrow back so that it points at the button. I show and measure in a layout effect, before the paint, and use the top layer so that no parent cuts it off.',
      'On a phone there is no hover, so nothing important may live only in the bubble.'
    ],
    follow: [
      ['Why do you keep the bubble in the page while it is closed?', 'So that `aria-describedby` always points at something. A description may come from a hidden element, and a screen reader can read it as soon as the button has the focus, without waiting for my code. The cost is a few more elements. With hundreds of tooltips I would create the bubble only when it opens and accept that the description comes a little later.'],
      ['How would you support tooltips on the left and right?', 'The function gets the wanted side as an argument. The flip then compares left with right, and the shift works from top to bottom. I would write it once with a "main" and a "cross" direction instead of copying it. At that point I would look at Floating UI, which has solved exactly this.'],
      ['What about a tooltip in a list with 1,000 rows?', 'One tooltip for the whole list. A single listener on the list finds the row under the mouse, and one bubble gets the text and the place of that row. For the keyboard the focused row does the same. Rendering 1,000 wrappers works, but each one adds handlers and elements for something that is open once.'],
      ['Should a chart use this component for its values?', 'No. The values in a chart are content, not a description of a button. They need a table or a text beside the chart for people who cannot hover. The bubble in a chart follows the mouse, which is another kind of component.'],
      ['Is it a problem that the text is read out each time?', 'It can be. A description is read after the name on every visit, so keep it short. If it only repeats the name, leave it out, or people hear "Radio, button, radio".']
    ],
    quiz: [
      ['The focus is on the sheep. A mouse passes over the button and leaves. Is the bubble open?', 'Yes. Hover is false again, but the focus is still a reason.'],
      ['The mouse has opened the bubble of the wind button. The focus is in a text field. Somebody presses Escape. What must happen?', 'The bubble closes, and mouse and focus stay. This works only because the listener is on the document.'],
      ['The button stands at top 10. The bubble is 56 high, the gap and the edge are 8. Above or below?', 'Below. Above it would start at minus 54.'],
      ['The bubble starts at left 8, and the middle of the button is at 30. Where is the arrow?', 'At 22, counted from the left edge of the bubble.'],
      ['Why does the closing wait 150 ms?', 'So that the mouse can cross the gap of 8 pixels between the button and the bubble.'],
      ['Somebody measures the bubble before `showPopover()`. What do they get?', 'A width and a height of 0, because a hidden element has no box. The place is then wrong.'],
      ['A pilot uses a phone. How do they learn that the landing field is closed?', 'From the button itself or from the page behind it. The bubble does not open for a finger, so it must not be the only place.']
    ],
    takeaways: [
      'The button has its own name; the tooltip only describes.',
      'Hover and focus are two reasons. Work out `open` from them.',
      'Escape sets a third flag, and the listener belongs on the document.',
      'Wait before opening on hover, wait a little before closing, and open at once on focus.',
      'The mouse must be able to reach the bubble, and the bubble must not close by itself.',
      'Flip changes the side, shift slides along it, and the arrow keeps pointing at the button.',
      'Show, measure and place in a layout effect, before the paint.',
      'On a phone nobody hovers, so nothing important may be only in a tooltip.'
    ],
    related: ['uselayouteffect-tooltip-flicker', 'dropdown-menu-button', 'accessibility-basics', 'z-index-stacking-contexts', 'custom-modal-overlay'],
    staff: [
      'Ask first whether a visible word would do the job better than a bubble.',
      'Keep one bubble open at a time on a toolbar, and drop the delay for the second one.',
      'Watch `popover="hint"`, `interestfor` and anchor positioning: they replace most of this code.',
      'Test the place with numbers, the behaviour with a false clock, and the look once by eye.'
    ],
    sources: [
      ['W3C: WCAG 2.2, Content on Hover or Focus (1.4.13)', 'https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus'],
      ['W3C ARIA APG: Tooltip pattern (work in progress)', 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/'],
      ['W3C: WAI-ARIA, tooltip role', 'https://w3c.github.io/aria/#tooltip'],
      ['MDN: Using the Popover API', 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using'],
      ['MDN: Element.getBoundingClientRect()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect'],
      ['MDN: :focus-visible', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible'],
      ['Web platform status: popover=hint', 'https://webstatus.dev/features/popover-hint'],
      ['React Docs: useLayoutEffect', 'https://react.dev/reference/react/useLayoutEffect']
    ],
    portal: {
      good: [
        'Name on the button, text in `role="tooltip"` through `aria-describedby`; `open = (hover || focus) && !dismissed`; 400 ms to open, 150 ms to close, Escape on the document.',
        'Pure place function: above, flip below, shift inside the screen, arrow back to the middle of the button; measure in a layout effect; nothing to press inside, nothing vital only there.'
      ],
      code: { lang: 'jsx', tags: ['react', 'accessibility', 'positioning'], src: "const open = (hover || focus) && !dismissed;\n\nconst side = fitsAbove || (!fitsBelow && moreRoomAbove) ? 'top' : 'bottom';   // flip\nconst left = clamp(middle - bubble.width / 2, edge, view.width - edge - bubble.width);   // shift\nconst arrow = clamp(middle - left, 12, bubble.width - 12);" }
    }
  });
})();
