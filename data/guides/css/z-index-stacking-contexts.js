(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the page on the left, the pile of paper on the right (last entry is on top).
  const page = (menuOnTop, heron) => {
    const menu = B(40, 124, 150, 66, 'f-yellow') + T(52, 144, 'menu', 'd-bold') + T(138, 144, '9999', 'd-mono d-mid');
    const two = heron ? B(24, 150, 230, 62, 'f-blue', ['', S]) + T(244, 186, 'Heron', 'd-text d-end') : '';
    return T(24, 26, 'the page', 'd-bold') + B(24, 38, 230, 62, 'f-orange', ['Fox Wood', 'd-text']) + T(24, 118, 'Sizes', 'd-small d-text') + (menuOnTop ? two + menu : menu + two);
  };
  const fr = (left, pile, note, k = 'd-dim') => `${left}${T(500, 26, 'the pile, bottom to top', 'd-bold d-mid')}
    ${pile.map(([c, x, w, ...ls], i) => B(300 + x, 184 - i * 36, w, 30, c, ...ls)).join('')}${T(360, 246, note, k + ' d-mid')}`;

  registerGuide('z-index-stacking-contexts', {
    schema: 2,
    id: 'z-index-stacking-contexts', track: 'css', order: 8, level: 'Medium',
    title: 'Debugging "z-index: 9999 does not work" (stacking contexts)',
    concepts: ['css', 'z-index', 'stacking context', 'layering', 'modals', 'top layer'],
    verified: '2026-12-25',
    goal: 'Halina cuts pictures out of paper and sells them on a page. The menu with the sizes has `z-index: 9999`, and still it lies under the next picture. By the end of this guide you will know in which order a browser paints, what creates a stacking context today, how to find the guilty element with a short script, and which repair to try first.',
    question: ['Debugging "z-index: 9999 does not work" (stacking contexts)'],
    ask: [
      'Why can an element with **`z-index: 9999`** lie under one with `z-index: 1`?',
      'What is a **stacking context**, and what creates one?',
      'How do you **find** the element that is to blame?',
      'How do **`<dialog>`** and **popovers** avoid the whole problem?'
    ],
    plain: 'I gave my menu the biggest number I could think of, and it is still behind something. Who decides what lies on top, and what do I change if the number does not help?',
    expects: [
      'That you say a number is compared only **inside one stacking context**.',
      'That you name **accidental** causes, such as a fade-in, and not only `position`.',
      'That you **compare two chains** of ancestors instead of trying larger numbers.',
      'That you can tell a **covered** element from one that is **cut off**.',
      'That you know the **top layer** and what `z-index` means there.'
    ],
    words: [
      ['z-axis', 'The imaginary line from the page to your eye. What is higher on it covers what is lower.'],
      ['z-index', 'A whole number for the place of a box on this line, within its stacking context.'],
      ['Stacking context', 'A closed pile. Everything inside is sorted together and then painted as one piece.'],
      ['Root context', 'The pile that the `html` element creates. All others lie in it.'],
      ['Layer', 'The place of a box in its pile: negative, normal, zero or positive.'],
      ['Painting order', 'The fixed order in which a browser draws a pile, from the back to the front.'],
      ['Positioned', 'Has a `position` other than `static`.'],
      ['Tree order', 'The order of the elements in the HTML. It decides a tie.'],
      ['Fill mode', 'What an animation does before it starts and after it ends.'],
      ['Isolation', 'Creating a context on purpose, with `isolation: isolate` and no other effect.'],
      ['Containing block', 'The box from which the position and size of an element are measured.'],
      ['Clipping', 'Cutting off what sticks out of a box, for example with `overflow: hidden`.'],
      ['Portal', 'Putting an element at another place in the DOM, mostly at the end of `body`.'],
      ['Top layer', 'A separate pile of the browser, above the whole page, for modal dialogs, popovers and full screen.']
    ],
    prereqs: [['css-layout', 'what `position` does'], ['specificity', 'how to see which declaration really applies'], ['flexbox-grid-centering', 'what a flex item and a grid item are']],
    analogy: {
      title: 'sheets of paper in a frame',
      paras: [
        'Halina builds a picture from sheets of paper: the hill at the back, then the trees, the fox in front. Each sheet has a number in pencil. Then the **frame** is closed, and from now on it is carried as one piece.',
        'Now two framed pictures hang so close that they overlap, with the heron over the edge of the fox. Halina wants to see one sheet of the fox and writes **9999** on it. Nothing changes. The number sorts the sheets **inside** its frame, and the whole frame hangs behind the other one. There are three choices: hang the frame further forward, take the sheet out of it, or ask why there is a frame at all.'
      ]
    },
    figures: [
      {
        id: 'frames', viewBox: '0 0 720 268', title: 'Two frames, three sheets',
        desc: 'The root context at the top holds two cards. The card Fox Wood is a context in layer 0. In it lie its picture with the number 1 and the menu with 9999. The card Heron is a context in layer 0 as well, and comes later. In it lies its picture with the number 1. The two cards are compared with each other: 0 against 0, so the later one wins. The number 9999 is never compared with the picture of the heron.',
        caption: 'The browser compares the **frames**, 0 with 0. The 9999 never meets the 1 of the heron.',
        svg: `${B(250, 12, 220, 40, 'f-grey', ['html, the root context', 'd-bold'])}${A('M300 52 L190 82')}${A('M420 52 L540 82')}
          ${B(20, 88, 340, 130, 'f-orange')}${T(190, 112, 'card Fox Wood', 'd-bold d-mid')}${T(190, 132, 'layer 0', 'd-mono d-mid')}${B(36, 150, 144, 52, 'f-grey', ['picture', 'd-text'], ['1', M])}${B(200, 150, 144, 52, 'f-yellow', ['menu', 'd-bold'], ['9999', M])}
          ${B(400, 88, 300, 130, 'f-blue')}${T(550, 112, 'card Heron, later in the HTML', 'd-bold d-mid')}${T(550, 132, 'layer 0', 'd-mono d-mid')}${B(478, 150, 144, 52, 'f-grey', ['picture', 'd-text'], ['1', M])}
          ${T(380, 146, '=', 'd-bold d-mid')}${T(360, 250, '0 against 0: the later card is painted over the earlier one, menu and all', 'd-bad d-mid')}`
      },
      {
        id: 'order', viewBox: '0 0 720 282', title: 'The painting order inside one context',
        desc: 'Seven sheets, each one a little further forward. From the back: 1 the background and border of the context itself, 2 children with a negative z-index, 3 backgrounds of normal blocks, 4 floats, 5 text and other inline content, 6 positioned boxes with auto or 0 and contexts without a number, 7 positive numbers from small to large.',
        caption: 'The back of the pile is the box itself. So a negative number goes behind the **text**, but never behind its own context.',
        svg: `${[['f-grey', '1  background and border of the context itself'], ['f-purple', '2  negative numbers, most negative first'], ['f-cyan', '3  backgrounds of normal blocks'], ['f-cyan', '4  floats'], ['f-cyan', '5  text and other inline content'], ['f-yellow', '6  positioned with auto or 0, opacity, transform'], ['f-green', '7  positive numbers, smallest first']].map(([c, s], i) => `<rect class="${c}" x="${20 + i * 34}" y="${230 - i * 35}" width="420" height="30" rx="6"/>${T(34 + i * 34, 250 - i * 35, s, 'd-text')}`).join('')}${A('M690 236 V52')}${T(684, 34, 'your eye', 'd-dim d-mid')}${T(690, 256, 'back', 'd-dim d-mid')}`
      },
      {
        id: 'fill', viewBox: '0 0 720 262', title: 'How long a fade-in is a context',
        desc: 'Four rows on a time axis. The animation waits 0.2 seconds and then runs for 0.4 seconds. With the fill mode none and backwards, the card is a context from 0 to 0.6 seconds and then no longer. With forwards and both it remains a context after the end, without limit.',
        caption: 'A fade-in with a wait of 0.2 s. With `both` and `forwards` the animation **never lets go**, although the opacity is 1.',
        svg: `${T(150, 26, '0', 'd-dim d-mid')}${T(250, 26, '0.2 s', 'd-dim d-mid')}${T(450, 26, '0.6 s', 'd-dim d-mid')}${L('M150 34 V226')}${L('M250 34 V226', ' d-dash')}${L('M450 34 V226', ' d-dash')}
          ${[['none', 0], ['backwards', 0], ['forwards', 1], ['both', 1]].map(([n, on], i) => { const y = 42 + i * 46; return `${T(138, y + 23, n, 'd-mono d-end')}${B(150, y, 100, 34, 'f-yellow', ['waits', 'd-small'])}${B(250, y, 200, 34, 'f-yellow', ['fades in', 'd-small'])}${on ? B(450, y, 250, 34, 'f-red', ['finished, still a context', 'd-small']) : B(450, y, 250, 34, 'f-green', ['finished, no context', 'd-small'])}`; }).join('')}${T(300, 250, 'a context while it waits and runs', 'd-warn d-mid')}`
      },
      {
        id: 'clip', viewBox: '0 0 720 236', title: 'Three pictures that look the same',
        desc: 'Three panels. In the first, the lower part of the menu is covered by the picture of the next card. In the second, the menu is cut off at the edge of its own card, which has overflow hidden, and nothing lies over it. In the third, an overlay with position fixed should fill the window but fills only a card that has a transform.',
        caption: 'Only the **first** one has anything to do with layers. The other two are about edges and measuring.',
        svg: `${[0, 244, 488].map((x, i) => T(x + 112, 24, ['covered', 'cut off', 'caught'][i], 'd-bold d-mid')).join('')}
          ${B(12, 40, 200, 72, 'f-orange', 'Fox Wood')}${B(36, 96, 120, 80, 'f-yellow', '')}${T(96, 118, 'menu', 'd-text d-mid')}${B(12, 126, 200, 60, 'f-blue', 'Heron')}
          ${B(256, 40, 200, 86, 'f-orange')}${T(356, 68, 'Fox Wood', 'd-text d-mid')}<path class="f-yellow" d="M280 126 V98 H400 V126 Z"/>${T(340, 118, 'menu', 'd-text d-mid')}<rect class="f-none d-dash" x="280" y="126" width="120" height="54"/>${T(340, 158, 'missing', 'd-bad d-mid')}
          <rect class="f-none d-dash" x="500" y="40" width="208" height="146" rx="6"/>${T(604, 176, 'the window', 'd-dim d-small d-mid')}${B(520, 62, 140, 84, 'f-orange')}${B(526, 68, 128, 72, 'f-red', ['overlay', 'd-text'], ['fixed', M])}
          ${T(112, 216, 'another context', S + ' d-mid')}${T(356, 216, 'overflow: hidden', S + ' d-mid')}${T(604, 216, 'transform on the parent', S + ' d-mid')}`
      },
      {
        id: 'top', viewBox: '0 0 720 250', title: 'A second pile above the page',
        desc: 'At the bottom lies the page with its root context: header 10 and a chat of another company with 2147483647. Above it is the top layer. The size menu was opened first and has the z-index 100. A dialog was opened second and has minus 5. The dialog lies on top, because only the order of opening counts.',
        caption: 'In the top layer the **order of opening** decides. A `z-index` on these elements changes nothing.',
        svg: `<rect class="f-none d-dash" x="16" y="30" width="560" height="104" rx="8"/>${T(28, 22, 'top layer', 'd-bold')}${B(36, 42, 520, 38, 'f-green', ['dialog, opened second, z-index: -5', 'd-text'])}${B(36, 88, 520, 38, 'f-yellow', ['size menu, opened first, z-index: 100', 'd-text'])}
          <rect class="f-grey" x="16" y="168" width="560" height="66" rx="8"/>${T(28, 158, 'the page', 'd-bold')}${B(36, 182, 240, 38, 'f-blue', ['header, 10', 'd-text'])}${B(296, 182, 260, 38, 'f-pink', ['chat, 2147483647', 'd-text'])}${A('M640 228 V52')}${T(640, 36, 'your eye', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'paint', viewBox: '0 0 720 262', title: 'The browser paints Halina\'s page',
      desc: 'Seven frames with the page on the left and the pile of painted sheets on the right. The card of the fox is painted with its picture and then its menu, and is closed. The card of the heron follows and covers the menu. A larger number changes nothing. After the repair there are no frames any more, all sheets lie in one pile, and the menu is on top.',
      svg: `<g class="step-frame" data-caption="Step 1: the browser sorts the root context. It finds two cards, both contexts, both in layer 0. The tie goes to tree order: first the fox, then the heron.">${fr(T(24, 26, 'the page', 'd-bold'), [['f-grey', 0, 400, ['html', M]]], '0 and 0: tree order')}</g>
        <g class="step-frame" data-caption="Step 2: it opens the first frame and paints what is inside. The picture has the number 1, so it comes first.">${fr(T(24, 26, 'the page', 'd-bold') + B(24, 38, 230, 62, 'f-orange', 'Fox Wood'), [['f-grey', 0, 400, ['html', M]], ['f-orange', 20, 360, 'fox: picture, 1']], 'inside the first frame')}</g>
        <g class="step-frame" data-caption="Step 3: still in the first frame, the menu follows with 9999. Here the number works, over the picture of its own card.">${fr(page(false, false), [['f-grey', 0, 400, ['html', M]], ['f-orange', 20, 360, 'fox: picture, 1'], ['f-yellow', 20, 360, ['fox: menu, 9999', 'd-bold']]], '9999 is more than 1, in this frame', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: the first frame is finished. Now the browser opens the second one and paints the picture of the heron, over everything that is already there.">${fr(page(false, true), [['f-grey', 0, 400, ['html', M]], ['f-orange', 20, 360, 'fox: picture, 1'], ['f-yellow', 20, 360, ['fox: menu, 9999', 'd-bold']], ['f-blue', 20, 360, 'heron: picture, 1']], 'the menu is covered', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: somebody writes 99999. The sheet moves within its own frame, where it was already on top. The page looks the same.">${fr(page(false, true).replace('9999', '99999'), [['f-grey', 0, 400, ['html', M]], ['f-orange', 20, 360, 'fox: picture, 1'], ['f-yellow', 20, 360, ['fox: menu, 99999', 'd-bold']], ['f-blue', 20, 360, 'heron: picture, 1']], 'a bigger number, the same place', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: after the repair, the cards are no contexts any more. All sheets now lie in one pile, the root. They are sorted anew: 1, 1 and 9999.">${fr(page(true, true).split('<rect class="f-yellow"')[0], [['f-grey', 0, 400, ['html', M]], ['f-orange', 0, 400, 'fox: picture, 1'], ['f-blue', 0, 400, 'heron: picture, 1']], 'no frames: one common pile', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: the menu comes last and lies on top. The frame was the problem, not the number.">${fr(page(true, true), [['f-grey', 0, 400, ['html', M]], ['f-orange', 0, 400, 'fox: picture, 1'], ['f-blue', 0, 400, 'heron: picture, 1'], ['f-yellow', 0, 400, ['fox: menu, 9999', 'd-bold']]], '9999 is more than 1, in the same pile', 'd-good')}</g>`
    }],
    bigPicture: [
      'The page shows one card below the other. Each card has a picture, a title and a button "Sizes". The menu under this button is taller than the room below it, so it reaches into the next card, and there it disappears behind the picture.',
      { figure: 'frames' },
      'So do not ask which number is bigger. Ask in **which pile** this number counts.'
    ],
    stepsIntro: ['Everything here was tried out in Chrome 159.'],
    steps: [
      {
        title: 'check that the number counts at all',
        body: [
          '`z-index` works on **positioned** elements, and on the children of a flex or grid container even without `position`. On a normal block it does nothing. Chrome then shows the declaration pale in the Styles tab, with a hint.',
          'It must be a **whole number**. `z-index: 1.5` is invalid and is thrown away. The largest one is 2147483647, and higher values are cut down to it.',
          'The initial value is `auto`, and it is **not** the same as `0`. Both put the box in the same layer. But `0` also closes a frame around everything inside, and `auto` leaves it open. So a harmless `z-index: 0` on a parent can trap a menu.'
        ]
      },
      {
        title: 'learn the painting order of one pile',
        body: [
          'Inside one context, the browser paints from the back to the front in a fixed order.',
          { figure: 'order' },
          'So a positioned element covers a normal one that comes **later** in the HTML, because layer 6 is painted after layers 3 to 5. `opacity: 0.9` or a `transform` lifts an element into layer 6 as well, without any position. In the same layer, the later one in the tree wins.',
          'A **negative** number is painted straight after the background of the context. If the parent is a context, a shadow with `z-index: -1` lies between its background and its text. If it is not, the shadow slips through to the next context above, and lies invisible **behind** the background of the parent. `isolation: isolate` on the parent brings it back.'
        ]
      },
      {
        title: 'know what creates a context',
        body: [
          'The children of a context are sorted among themselves, and then the whole thing takes **one** place in the pile outside. No child can leave it, neither upwards nor downwards.',
          { table: { title: 'What makes an element a context', head: ['Cause', 'Note'], rows: [['`position: relative` or `absolute` **with** a number', 'not with `auto`'], ['a flex or grid item **with** a number', 'also without `position`'], ['`position: fixed` or `sticky`', 'always'], ['`opacity` below 1', '0.99 is enough'], ['`transform`, `translate`, `rotate`, `scale`, `perspective`, `offset-path`, `transform-style: preserve-3d`', 'also if nothing moves: `translateY(0)`, `scale: 1`. Not on an inline `span`'], ['`filter`, `backdrop-filter`, `clip-path`, `mask-image`, `mix-blend-mode`', '`blur(0)` counts too'], ['`isolation: isolate`', 'its only effect'], ['`will-change` with one of these names', 'before anything has changed'], ['`contain: layout`, `paint`, `content`, `strict`; `content-visibility: auto`', 'not `size` or `style`'], ['`view-transition-name`', 'at any time, not only during a transition'], ['an animation of `opacity`, `transform`, `filter` and similar', 'see step 5'], ['the root element, and everything in the top layer', 'always']], note: 'Tested in Chrome 159 with a child of z-index 5 and a neighbour of z-index 1, except for full screen.' } },
          'These do **not** create one: `overflow`, `float`, `z-index` on a normal block, `display: flow-root`.',
          { callout: { kind: 'version', paras: ['`container-type` is on many lists, on 25 December 2026 also on the one of MDN. It used to switch on layout containment. The specification has removed that, and in Chrome 159 a container is no context any more. Firefox and Safari were not tested.'] } }
        ]
      },
      {
        title: 'compare two chains, not two numbers',
        body: [
          'Take the two elements that fight: the menu and the picture over it. For each one, write down all contexts from the root to the element. Go along both chains together. The **last** context that they share is the pile that matters.',
          'Then look at the next entry in each chain. These two stand for the elements in the shared pile, and only **their** layers are compared.',
          { stepper: 'paint' },
          'For Halina, the chains are `html, card Fox Wood, menu` and `html, card Heron, picture`. They share only `html`. The next entries are the two cards, both in layer 0. So the cards are what you have to change. The script `stack.js` below makes this comparison.',
          '`document.elementFromPoint(x, y)` tells you which element is on top. The developer tools of Edge also have a 3D view with a tab for `z-index`. The Layers panel in Chrome is about something else: surfaces for the graphics card.'
        ]
      },
      {
        title: 'suspect what you cannot see',
        body: [
          'Why is the card a context? Its opacity is 1, and it has no position and no transform. The reason is one word in the fade-in: `animation: appear 0.4s both`.',
          { figure: 'fill' },
          'As long as an animation of `opacity` or `transform` holds on to an element, the element is a context. The specification demands it. The fill modes `forwards` and `both` hold on **for ever**. The Computed tab shows an innocent `opacity: 1`.',
          'Here `backwards` is enough. At the end the card goes back to its own opacity, which is 1 anyway. You need `forwards` only if the last picture **differs** from the normal style.',
          'Other quiet culprits are a `transform: translateY(0)` left over from a hover effect, and a `will-change` that nobody took away.'
        ]
      },
      {
        title: 'rule out the two look-alikes',
        body: [
          { figure: 'clip' },
          '**Cut off.** With `overflow: hidden`, `clip` or `auto`, the menu ends exactly at the edge of an ancestor. To test it, switch off `overflow` in the developer tools. No number helps here. An absolute menu escapes only if its containing block lies **outside** the clipping box.',
          '**Caught.** `position: fixed` is measured from the window, unless an ancestor has a `transform`. Then this ancestor takes the place of the window, and a full-screen overlay fills only a card.',
          { table: { title: 'Two different lists', head: ['On the ancestor', 'Context?', 'Catches `fixed`?'], rows: [['`transform`, `translate`, `filter`, `backdrop-filter`, `perspective`', 'yes', 'yes'], ['`contain: paint`, `contain: layout`', 'yes', 'yes'], ['`will-change: transform`', 'yes', 'yes'], ['`opacity: 0.9`, `isolation: isolate`, `clip-path`, `mask-image`', 'yes', 'no'], ['`container-type: inline-size`', 'no', 'no']], note: 'Measured in Chrome 159: the fixed box was either as large as the window or as large as the card.' } },
          'So for a wanted context, take `isolation`. It has no second effect.'
        ]
      },
      {
        title: 'repair in this order',
        body: [
          { ordered: ['**Remove the accidental context.** `both` becomes `backwards`, a forgotten `transform` goes. Often this is all.', '**Lift the frame.** While the menu is open, the card itself gets a higher layer: `.card:has([aria-expanded="true"]) { position: relative; z-index: 1; }`. This helps against neighbours in the same pile.', '**Isolate on purpose.** `isolation: isolate` on each component keeps its small numbers private. But now nothing gets out, menus included.', '**Move the element**, for example with a portal to the end of `body`. It leaves all frames, and also its place in the Tab order.', '**Use the top layer.** Menus and hints get the attribute `popover`, questions that block the page get `<dialog>` and `showModal()`.'] },
          { figure: 'top' },
          'An element in the top layer has the root as its parent context. No ancestor can cover it, cut it off or make it transparent. `z-index` sorts nothing there. In the test, a popover with `-5` that was opened second lay over the first one with `100`. **Inside** the popover, numbers work as usual.',
          'So points 3 and 5 belong together: every component closes its frame, and what must leave it goes to the top layer. `custom-modal-overlay` explains the dialog in detail.',
          { callout: { kind: 'warn', paras: ['A modal dialog makes everything outside it inert. If a popover outside is opened **after** the dialog, it is painted above it, but a button in it could not be focused in the test. Put such a message inside the dialog.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The short method' },
      { ordered: ['Does the number count at all?', 'Covered, cut off or caught?', 'Which context do both share last?', 'Which two boxes meet there, and why is each a context?', 'Remove, lift, isolate, move, or use the top layer.', 'Test it in a real browser.'] }
    ],
    staffIntro: 'A staff-level answer adds how a team stops the race for higher numbers, how to live with code from other companies, what all this means for the keyboard, and how to test it.',
    staffPoints: [
      { title: 'A few names instead of many numbers', body: [
        'If each component is isolated and all menus use the top layer, very few things are left in the root pile. Halina\'s page needs three names: `--layer-ribbon: 1` inside a card, and `--layer-header: 10` and `--layer-chat: 20` for the page.',
        { callout: { kind: 'staff', paras: ['A scale with twelve steps up to 9000 is a sign that components are not isolated. I would rather enforce the names: with the Stylelint rule `declaration-property-value-allowed-list`, `z-index` accepts only `var(--layer-…)`, `auto` and `0`. In a trial it reported the `9999` at once.'] } }
      ] },
      { title: 'Code from other companies', body: [
        'A chat window likes to hang itself at the end of `body` with `z-index: 2147483647`. You cannot go higher. With the same number, the later one in the HTML wins, and that is usually the chat.',
        'If the chat accepts a container, give it one: `position: relative; z-index: var(--layer-chat)`. In the test the huge number was then worth no more than its frame, and the `fixed` chat still kept to the window. If it does not, your important things go into the top layer, above it. What runs in an `iframe` is no danger: its numbers never leave the `iframe`.'
      ] },
      { title: 'The keyboard follows the HTML and not the pile', body: [
        '`z-index` changes only the picture. Tab goes by the HTML. It still reached the covered menu, so the focus was on a button that nobody could see.',
        'A portal turns it round: the menu is visible, but in the test, Tab went from "Sizes" to the next card, to the footer, and only then into the menu. With `popover` and `popovertarget`, Chrome went from "Sizes" straight into the menu, even though it stood at the end of `body`.'
      ] },
      { title: 'A test that looks at the picture', body: [
        '`toBeVisible` passes, although the menu is covered. For Playwright, visible means that the element has a size and is not hidden. jsdom cannot help: it has no layout, and in version 31 no `elementFromPoint`.',
        'The test below asks at five points which element is in front. Two limits: `elementFromPoint` skips elements with `pointer-events: none` and inert ones, and it returns `null` outside the window.'
      ] }
    ],
    walks: [
      { label: 'gallery.css: the page with the mistake', lang: 'css',
        code: `/* gallery.css: before. The menu of the first card lies under the second picture */
.card  { width: 300px; margin-bottom: 16px; animation: appear 0.4s both; }

@keyframes appear {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.cut   { display: block; position: relative; z-index: 1; }
.sizes { position: relative; }
.menu  { position: absolute; top: 100%; left: 0; z-index: 9999; }

/* The smallest repair: let go of the card when it has appeared */
.card  { animation: appear 0.4s backwards; }`,
        notes: [
          'Each rule looks right alone. But `both` keeps the last frame of the animation. So the card remains a context.',
          'With `backwards` the cards let go after 0.4 seconds. Then `.cut` and `.menu` all lie in the root pile, and 9999 beats 1.',
          'The numbers now meet across cards. That works, but each card can disturb the others.'
        ] },
      { label: 'stack.js: which frame is to blame?', lang: 'js',
        code: `// stack.js: why does one element lie over another? Paste it into the console.
const NEUTRAL = { opacity: '1', filter: 'none', backdropFilter: 'none', clipPath: 'none', maskImage: 'none',
  mixBlendMode: 'normal', isolation: 'auto', viewTransitionName: 'none' };
const NEUTRAL_BOX = { ...NEUTRAL, transform: 'none', translate: 'none', rotate: 'none', scale: 'none',
  perspective: 'none', offsetPath: 'none', transformStyle: 'flat', contentVisibility: 'visible' };
const ANIMATED = /^(opacity|filter|backdropFilter|clipPath|mixBlendMode|isolation|transform|translate|rotate|scale|transformStyle)$/;

const css = el => getComputedStyle(el);
const camel = name => name.replace(/-./g, m => m[1].toUpperCase());
const parentOf = el => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
const inTopLayer = el => el.matches(':modal, :popover-open, :fullscreen');

function takesZ(el) {
  let box = parentOf(el);
  while (box && css(box).display === 'contents') box = parentOf(box);
  return css(el).position !== 'static' || Boolean(box && /flex|grid/.test(css(box).display));
}

function reasons(el) {
  const s = css(el), inline = s.display === 'inline', neutral = inline ? NEUTRAL : NEUTRAL_BOX, list = [];
  if (s.display === 'contents') return list;
  if (el === document.documentElement) list.push('root element');
  if (inTopLayer(el)) list.push('top layer');
  if (/fixed|sticky/.test(s.position)) list.push('position: ' + s.position);
  if (s.zIndex !== 'auto' && takesZ(el)) list.push('z-index: ' + s.zIndex);
  if (!inline && /layout|paint|strict|content/.test(s.contain)) list.push('contain: ' + s.contain);
  for (const p in neutral) if (s[p] !== undefined && s[p] !== neutral[p]) list.push(p + ': ' + s[p]);
  for (const p of s.willChange.split(', ').map(camel))
    if (p in neutral || p === 'position' || p === 'contain' || (p === 'zIndex' && takesZ(el))) list.push('will-change: ' + p);
  for (const a of el.getAnimations())
    for (const p of new Set(a.effect.getKeyframes().flatMap(Object.keys)))
      if (p in neutral && ANIMATED.test(p)) list.push(\`animation of \${p}, \${a.playState}\`);
  return list;
}

function contexts(el) {
  const chain = [];
  for (let e = el; e; e = parentOf(e)) {
    if (reasons(e).length) chain.unshift(e);
    if (inTopLayer(e)) return [document.documentElement, ...chain];
  }
  return chain;
}

// Which box stands for el inside the shared context, and in which layer?
function delegate(el, shared, next) {
  let box = next;
  for (let e = el; !box && e !== shared; e = parentOf(e)) if (css(e).position !== 'static') box = e;
  if (!box) return { box: el, layer: 'normal', rank: -0.5, because: 'neither positioned nor a context' };
  const layer = inTopLayer(box) ? Infinity : (takesZ(box) && parseInt(css(box).zIndex)) || 0;
  return { box, layer, rank: layer, because: reasons(box).join(' + ') || 'positioned, z-index: auto' };
}

function compare(a, b) {
  const A = contexts(a), B = contexts(b);
  let i = 0;
  while (A[i + 1] && A[i + 1] === B[i + 1]) i++;
  const one = delegate(a, A[i], A[i + 1]), two = delegate(b, B[i], B[i + 1]);
  const bLater = one.box.compareDocumentPosition(two.box) & Node.DOCUMENT_POSITION_FOLLOWING;
  const bOnTop = A[i] === a || (B[i] !== b && (two.rank > one.rank || (two.rank === one.rank && bLater)));
  return { sharedContext: A[i], one, two, onTop: bOnTop ? b : a };
}`,
        notes: [
          '`reasons` says **why** an element is a context, in words. The two lists hold the neutral values: whatever differs from them closes a frame. A `span` in a line cannot be transformed, so it gets the shorter list.',
          '`getAnimations()` returns animations that wait, run, or have ended and still hold on. It shows the culprit from step 5, which no computed value gives away.',
          '`contexts` builds the chain. An element in the top layer jumps straight to the root. On the page above, `compare` was called with the menu and the second picture. It named `html` as the shared context, the two cards in layer 0, and as the reason for both: `animation of opacity, finished`.',
          'One limit: if both are `normal`, neither positioned nor in a context, it looks only at tree order. Floats, text and flex items can then differ.'
        ] },
      { label: 'gallery.html: closed frames, and the menu in the top layer', lang: 'html',
        code: `<!-- gallery.html: after. The numbers stay private, and the menu leaves the frame -->
<style>
  :root  { --layer-ribbon: 1; --layer-header: 10; --layer-chat: 20; }
  header { position: sticky; top: 0; z-index: var(--layer-header); }

  .card  { isolation: isolate; animation: appear 0.4s backwards; }
  .cut   { display: block; position: relative; z-index: var(--layer-ribbon); }
  @supports (position-area: bottom) {
    .menu { position-area: bottom span-right; margin: 0; }
  }
</style>

<article class="card">
  <img class="cut" src="fox-wood.jpg" alt="The Fox Wood, five layers of paper">
  <h2>The Fox Wood</h2>
  <button popovertarget="fox-sizes">Sizes</button>
  <ul class="menu" id="fox-sizes" popover>
    <li><button>Small, 20 cm</button></li>
    <li><button>Medium, 30 cm</button></li>
    <li><button>Large, 40 cm</button></li>
  </ul>
</article>`,
        notes: [
          'There is no 9999 any more. The ribbon number counts only in its card, the other two only in the root.',
          '`popovertarget` opens and closes the menu without JavaScript. Escape and a click outside close it too.',
          'The button is also the anchor, so `position-area` puts the menu directly below it. In the test it stood in the same place as before.',
          'Anchor positioning has been in all big browsers only since 8 December 2026. Without it, the popover stands in the middle of the window, which is still usable.'
        ] },
      { label: 'menu.spec.js: the test that asks what is in front', lang: 'js',
        code: `// menu.spec.js: is the open menu really on top? Runs in a real browser
import { test, expect } from '@playwright/test';

// Returns the points of the element where something else is in front.
function coveredPoints(locator) {
  return locator.evaluate(el => {
    const r = el.getBoundingClientRect();
    const points = [[0.5, 0.5], [0.05, 0.05], [0.95, 0.05], [0.05, 0.95], [0.95, 0.95]];
    return points.flatMap(([x, y]) => {
      const hit = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y);
      if (hit && el.contains(hit)) return [];
      return [\`\${x * 100}% / \${y * 100}%: \${hit ? hit.getAttribute('alt') ?? hit.tagName : 'outside the window'}\`];
    });
  });
}

test('the size menu lies over the picture below', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sizes' }).first().click();
  const menu = page.locator('#fox-sizes');
  await expect(menu).toBeVisible();
  await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)));
  expect(await coveredPoints(menu)).toEqual([]);
});`,
        notes: [
          'The points lie in the middle and near the corners. At each one, the hit must be the menu or something inside it.',
          'The line with `getAnimations()` waits until the cards have appeared. Leave out endless animations, or the test waits for ever.',
          'With the old CSS, the test failed with "Heron at Dusk" at three of the five points. With both repairs it passed. With `overflow: hidden` on a positioned card it failed as well.',
          'Do not scroll the **menu** into view first. That scrolls even boxes with `overflow: hidden`, and in a first version it hid exactly this mistake. (Playwright 1.66, Chrome 159.)'
        ] }
    ],
    demos: [
      {
        title: 'Two cards and one culprit',
        intro: 'These are real elements. Both cards get the style that you choose. The menu belongs to the first card. The line below asks your browser what lies on top at the marked point.',
        markup: `<div class="demo-controls"><label>Both cards have <select class="zc-style"><option value="both">animation: appear 0.4s both, finished</option><option value="backwards">animation: appear 0.4s backwards, finished</option><option value="">nothing special</option><option value="opacity:.99">opacity: 0.99</option><option value="transform:translateY(0)">transform: translateY(0)</option><option value="will-change:transform">will-change: transform</option><option value="filter:blur(0)">filter: blur(0)</option><option value="isolation:isolate">isolation: isolate</option><option value="container-type:inline-size">container-type: inline-size</option><option value="overflow:hidden">overflow: hidden</option></select></label><label>z-index of the menu <select class="zc-z"><option>9999</option><option>2</option><option>2147483647</option></select></label><label class="zc-row"><input type="checkbox" class="zc-lift"> Lift the first card (position: relative, z-index: 1)</label></div>
          <div class="demo-stage"><div class="zc-page"><div class="zc-card zc-one"><div class="zc-cut">Fox Wood</div><div class="zc-sizes"><span>Sizes</span><div class="zc-menu"><span>Small</span><span>Medium</span><span>Large</span></div></div></div><div class="zc-card zc-two"><div class="zc-cut">Heron at Dusk</div></div><i class="zc-dot" aria-hidden="true"></i></div></div><p class="demo-readout zc-read" aria-live="polite"></p>`,
        css: '@keyframes zc-appear{from{opacity:0}to{opacity:1}}.demo-controls .zc-row{flex-direction:row;align-items:center}.zc-page{position:relative;isolation:isolate;width:280px;height:262px}.zc-card{height:118px;margin-bottom:12px}.zc-cut{position:relative;z-index:1;height:84px;padding:6px 10px;box-sizing:border-box;border-radius:6px;background:#9a4a1c;color:#fff}.zc-two .zc-cut{background:#1f4f7a;text-align:right}.zc-sizes{position:relative;height:28px;padding-top:4px;box-sizing:border-box}.zc-menu{position:absolute;top:28px;left:10px;width:120px;padding:4px 10px;background:#ffe08a;color:#222;border:1px solid #6b5200}.zc-menu span{display:block}.zc-dot{position:absolute;left:104px;top:166px;width:12px;height:12px;margin:-6px;border:2px solid #fff;outline:2px solid #d11;border-radius:50%;z-index:3;pointer-events:none}',
        js(root, G) {
          const $ = s => root.querySelector(s), one = $('.zc-one'), two = $('.zc-two'), menu = $('.zc-menu');
          function show() {
            const style = $('.zc-style').value, lift = $('.zc-lift').checked;
            for (const card of [one, two]) {
              card.style.cssText = ''; card.getAnimations().forEach(a => a.cancel());
              if (style === 'both' || style === 'backwards') { card.style.animation = 'zc-appear .4s ' + style; card.getAnimations().forEach(a => a.finish()); } else card.style.cssText = style;
            }
            if (lift) { one.style.position = 'relative'; one.style.zIndex = '1'; }
            menu.style.zIndex = $('.zc-z').value;
            const r = $('.zc-page').getBoundingClientRect(), hit = document.elementFromPoint(r.left + 104, r.top + 166);
            const name = !hit ? '' : menu.contains(hit) ? 'menu' : two.contains(hit) ? 'heron' : 'other';
            const text = !hit || name === 'other' ? 'Scroll until both cards are in the window. Then the browser can answer.'
              : style === 'overflow:hidden' ? (name === 'heron' ? 'Your browser says: the heron. But look closely, the menu is cut off at the edge of its card. No number can help.' : 'Your browser says: the menu.')
              : name === 'heron' ? 'Your browser says: the heron. The cards are contexts, so ' + menu.style.zIndex + ' counts only inside the first one.'
              : lift ? 'Your browser says: the menu. The first card now lies one layer higher, and takes everything in it along.'
              : 'Your browser says: the menu. The cards are no contexts, so ' + menu.style.zIndex + ' is compared with the 1 of the picture.';
            G.put($('.zc-read'), text);
          }
          for (const s of ['.zc-style', '.zc-z', '.zc-lift']) $(s).addEventListener('change', show);
          new IntersectionObserver(es => { if (es.at(-1).isIntersecting) show(); }, { threshold: 0.98 }).observe($('.zc-page'));
          show();
        },
        read: 'Try each style with 9999 and with 2. The number never makes a difference, and the style does. Then choose `overflow: hidden` and lift the first card: that does not help, because there the menu is cut off and not covered.'
      },
      {
        title: 'Lift the sheets off one by one',
        intro: 'Seven sheets lie in one frame. Take off the top sheet again and again, and see in which order your browser has painted them. The yellow sheet can get another number.',
        markup: `<div class="demo-controls"><label>z-index of the yellow sheet <select class="zo-z"><option>-1</option><option>auto</option><option>0</option><option selected>1</option><option>2</option></select></label><label class="zo-row"><input type="checkbox" class="zo-iso" checked> The frame is a context (isolation: isolate)</label><button type="button" class="zo-off">Take off the top sheet</button><button type="button" class="zo-all">Put all back</button></div>
          <div class="demo-stage"><div class="zo-desk"><div class="zo-frame"><div class="zo-w"><span class="zo-s zo-inline" data-n="inline-block, layer 5"></span></div><div class="zo-w"><div class="zo-s zo-float" data-n="float, layer 4"></div></div><div class="zo-w"><div class="zo-s zo-block" data-n="normal block, layer 3"></div></div><div class="zo-s zo-move" data-n="yellow sheet"></div><div class="zo-s zo-one" data-n="z-index: 1, layer 7"></div><div class="zo-s zo-auto" data-n="position: absolute with auto, layer 6"></div><div class="zo-s zo-neg" data-n="z-index: -2, layer 2"></div></div></div><p>From top to bottom at the point where all of them overlap:</p><ol class="zo-list"></ol></div><p class="demo-readout zo-read" aria-live="polite"></p>`,
        css: '.demo-controls .zo-row{flex-direction:row;align-items:center}.zo-desk{position:relative;isolation:isolate;height:270px;width:290px}.zo-frame{position:relative;width:270px;height:260px;background:#d7d2c6;border-radius:6px}.zo-w{height:0;line-height:0}.zo-s{width:120px;height:120px;border:1px solid #222;box-sizing:border-box;border-radius:4px}.zo-s[hidden]{display:none}.zo-inline{display:inline-block;margin:72px 0 0 72px;background:#5fb7c9}.zo-float{float:left;margin:52px 0 0 52px;background:#4f8fc4}.zo-block{margin-left:32px;position:static;transform:none;background:#3d62a8}.zo-w:nth-child(3){padding-top:32px;box-sizing:border-box}.zo-neg{position:absolute;left:12px;top:12px;z-index:-2;background:#7b4fa3}.zo-auto{position:absolute;left:92px;top:92px;background:#6fae6a}.zo-one{position:absolute;left:112px;top:112px;z-index:1;background:#2f7d44}.zo-move{position:absolute;left:125px;top:125px;background:#ffd23f}.zo-list{margin:0;padding-left:1.6em}',
        js(root, G) {
          const $ = s => root.querySelector(s), frame = $('.zo-frame'), sheets = [...root.querySelectorAll('.zo-s')];
          function pile() {
            const r = $('.zo-desk').getBoundingClientRect();
            return document.elementsFromPoint(r.left + 129, r.top + 129).filter(e => e === frame || sheets.includes(e));
          }
          const nameOf = e => e === frame ? 'the background of the frame' : e.dataset.n + (e.classList.contains('zo-move') ? ', z-index: ' + $('.zo-z').value : '');
          function show(before) {
            $('.zo-move').style.zIndex = $('.zo-z').value; frame.style.isolation = $('.zo-iso').checked ? 'isolate' : 'auto';
            const list = pile(), i = list.indexOf(frame);
            G.put($('.zo-list'), list.map(e => G.el('li', {}, nameOf(e))));
            $('.zo-off').disabled = list.length < 1 || list[0] === frame;
            const lost = i < 0 ? 0 : list.length - 1 - i;
            G.put($('.zo-read'), (before || '') + (!list.length ? 'Scroll until the whole pile is in the window. Then the browser can answer.' : lost ? lost + (lost === 1 ? ' sheet has' : ' sheets have') + ' slipped behind the background of the frame.' : 'On top: ' + nameOf(list[0]) + '.'));
          }
          $('.zo-off').addEventListener('click', () => { const top = pile()[0]; if (top && top !== frame) { top.hidden = true; show('Taken off: ' + nameOf(top) + '. '); } });
          $('.zo-all').addEventListener('click', () => { sheets.forEach(s => { s.hidden = false; }); show(); });
          for (const s of ['.zo-z', '.zo-iso']) $(s).addEventListener('change', () => show());
          new IntersectionObserver(es => { if (es.at(-1).isIntersecting) show(); }, { threshold: 0.98 }).observe($('.zo-desk'));
          show();
        },
        read: 'With the number 1, the yellow sheet lies **under** the other sheet with 1, because that one comes later in the HTML. The inline sheet stands first in the HTML and still lies over the float and the block. Then uncheck the box: the sheets with negative numbers fall behind the background of the frame.'
      }
    ],
    mistakes: [
      { wrong: 'It lies underneath, so the number is too small.', right: 'First ask in which pile the number counts. In another context, a bigger one changes nothing.' },
      { wrong: 'Only `position` with `z-index` creates a stacking context.', right: 'Opacity, transforms, filters, `will-change`, `contain` and finished animations with `both` do it as well.' },
      { wrong: 'The Computed tab says `opacity: 1`, so the opacity is not to blame.', right: 'An animation that still holds on to the element is enough. Look at `getAnimations()`.' },
      { wrong: '`z-index: 0` is the same as no `z-index`.', right: 'The layer is the same as with `auto`, but `0` closes a frame around the children.' },
      { wrong: 'I put `isolation: isolate` everywhere, and then menus work.', right: 'It keeps numbers in, and menus as well. What has to get out belongs in the top layer.' },
      { wrong: 'The menu ends at the edge of the card, so it needs a higher number.', right: 'It is cut off by `overflow`. Change the clipping, or use a popover, which no ancestor can clip.' },
      { wrong: 'The test says `toBeVisible`, so the menu can be seen.', right: 'That does not check what lies over it. Ask `elementFromPoint` at several points, in a real browser.' }
    ],
    say: [
      'A z-index is compared only inside one stacking context. A context is painted as one piece: its children are sorted inside, and then the whole thing takes one place in the context around it. So a menu with 9999 in a card that lies in layer 0 loses against the next card in layer 0, because that one comes later in the HTML.',
      'To find the culprit, I write down the chain of contexts for both elements and look for the last one that they share. The next element in each chain is what is really compared. Then I ask why each of them is a context. Often it is an accident: a transform, a will-change, or a fade-in with the fill mode both, which stays a context after it has finished.',
      'I also check that the element is not simply cut off by overflow, because that looks similar.',
      'My first repair is to remove the accidental context. For components I use isolation: isolate, so that their numbers stay private, and for menus and dialogs the top layer, with popover or showModal. There z-index has no say, only the order of opening. And I add a test that asks elementFromPoint whether the menu is really in front.'
    ],
    follow: [
      ['Why did CSS not simply use one global number for all elements?', 'Then every component would have to know all the others. With a frame, its sheets 1, 2 and 3 can never slip between those of a neighbour. Effects need it too: a filter is applied to the finished picture of the whole group, so nothing from outside may lie between its parts. The price is that nothing inside can get out, and for that there is the top layer.'],
      ['When would you still use a portal today?', 'If something must leave its component but stay under the dialogs, for example a list of messages. Or if a library does it already, and works. The price is the Tab order and the inheritance: custom properties of the card do not reach an element at the end of `body`. For menus and hints I would take `popover`, since it keeps its place in the HTML.'],
      ['Is `isolation: isolate` on every component expensive?', 'It is mainly an instruction for sorting. It does not ask for a surface on the graphics card, as `will-change: transform` may do. I would still put it only on components that use numbers inside. The real cost is for people: something that should lie above a neighbour no longer can, and somebody will look for the reason.'],
      ['A sticky header disappears behind the pictures while scrolling. Why?', '`position: sticky` is always a context, but without a number it lies in layer 0. The pictures have `z-index: 1`. If their cards are no contexts, the 1 counts in the root, and the pictures win. I would isolate the cards. Then they are in layer 0 too, but come later in the HTML, so the header also needs a number of its own.'],
      ['How does this fit with view transitions?', 'An element with a `view-transition-name` is a context at any time, so the name alone can change the layers of a page. And during the transition the browser shows its pictures in a pile of their own, above everything, also above the top layer.']
    ],
    quiz: [
      ['A tooltip with `z-index: 50` lies in a tab panel with `transform: translateX(0)`. The next section has `position: relative; z-index: 1`. Who wins?', 'The section, in layer 1. The panel is a context in layer 0, and 50 counts only inside it.'],
      ['A `div` has `z-index: 5` and no `position`. Its parent is `display: grid`. Does the number count?', 'Yes. A grid item takes a `z-index` without `position`, and becomes a context with it. In a normal block it would do nothing.'],
      ['You set `z-index: -1` on a decoration, and it disappears. What do you try first?', '`isolation: isolate` on the parent. Without a context there, the decoration falls behind the background of the parent.'],
      ['Two popovers have `z-index: 10` and `z-index: 1`. The one with 1 is opened second. Which lies on top?', 'The one with 1. In the top layer only the order of opening counts.'],
      ['`animation: slide 0.3s forwards` ends with `transform: none`. Is the element a context after that?', 'Yes. The animation has ended but still holds on to the element. Without `forwards`, or with `backwards`, it would not be.'],
      ['The menu ends in a clean line at the edge of a list that scrolls. Does a portal help?', 'Yes, but not because of layers. The list cuts off what sticks out, and the portal takes the menu out of it.'],
      ['An overlay with `position: fixed; inset: 0` fills only one card. Which property do you look for?', '`transform`, `filter`, `backdrop-filter`, `perspective`, `contain` or a matching `will-change` on an ancestor. Opacity is innocent here.']
    ],
    takeaways: [
      'A `z-index` is compared only inside one stacking context.',
      'Compare the two chains of contexts. The first pair after the last shared one decides.',
      'With equal layers, the later element in the HTML is on top.',
      'Transforms, opacity, filters, `will-change` and `contain` create contexts, also without a visible effect.',
      'An animation with `forwards` or `both` keeps its element a context after it has finished.',
      'Cut off by `overflow` and caught by `transform` look similar, and need another repair.',
      'Isolate components with `isolation: isolate`, and put menus and dialogs in the top layer.',
      'In the top layer only the order of opening counts. Test it with `elementFromPoint` in a real browser.'
    ],
    related: ['custom-modal-overlay', 'uselayouteffect-tooltip-flicker', 'keyboard-navigation-focus', 'gpu-layers-will-change-containment', 'accessible-modal-dialog-element'],
    staff: [
      'Isolate components, and keep only two or three named layers for the page.',
      'Lint raw numbers in `z-index`.',
      'Give code from others a container with a layer of its own.',
      'Test menus with `elementFromPoint`, because "visible" does not mean "in front".'
    ],
    sources: [
      ['W3C: CSS Positioned Layout Level 4, painting order and top layer', 'https://drafts.csswg.org/css-position-4/'],
      ['W3C: CSS 2, Appendix E, stacking contexts', 'https://www.w3.org/TR/CSS2/zindex.html'],
      ['W3C: Web Animations, fill modes and stacking contexts', 'https://drafts.csswg.org/web-animations-1/'],
      ['W3C: CSS Will Change Level 1', 'https://drafts.csswg.org/css-will-change-1/'],
      ['W3C: CSS Conditional Rules Level 5, container-type', 'https://drafts.csswg.org/css-conditional-5/#container-type'],
      ['W3C: CSS View Transitions Level 1', 'https://drafts.csswg.org/css-view-transitions-1/'],
      ['MDN: Stacking context', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context'],
      ['MDN: Document.elementFromPoint', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/elementFromPoint'],
      ['Web platform status: anchor positioning', 'https://webstatus.dev/features/anchor-positioning'],
      ['Chrome for Developers: the top layer in DevTools', 'https://developer.chrome.com/blog/top-layer-devtools'],
      ['Microsoft Edge: the 3D View tool', 'https://learn.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/3d-view/']
    ],
    portal: {
      good: [
        'A `z-index` counts only inside its stacking context. Compare the chains of contexts of both elements; the first pair after the last shared context decides.',
        'Remove accidental contexts (transform, opacity, will-change, animations with `both`), isolate components, and use `popover` or `<dialog>` for what must be on top.'
      ],
      code: { lang: 'css', tags: ['css', 'z-index', 'stacking context'], src: ".card { isolation: isolate; animation: appear 0.4s backwards; } /* not: both */\n.menu { position-area: bottom span-right; margin: 0; }           /* <ul popover>: top layer */" }
    }
  });
})();
