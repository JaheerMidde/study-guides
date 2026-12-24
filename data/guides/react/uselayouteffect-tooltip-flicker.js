(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // A small screen with one seat and, if given, a tooltip at (tx, ty) in class k.
  const screen = (x, title, tip) => `${T(x + 95, 24, title, 'd-dim d-mid')}<rect class="f-grey" x="${x}" y="34" width="190" height="120" rx="8"/><rect class="f-blue" x="${x + 112}" y="112" width="30" height="26" rx="5"/>${tip ? `<rect class="${tip[2]}" x="${x + tip[0]}" y="${34 + tip[1]}" width="92" height="26" rx="5"/>${T(x + tip[0] + 46, 34 + tip[1] + 18, 'Row C, £42', 'd-small d-mid')}` : ''}`;
  // One stepper frame: what React does, what the page (DOM) holds, what the eye sees.
  const fr = (now, k, dom, eye) => `${B(14, 40, 210, 114, k, ...now)}${T(119, 24, 'React', 'd-dim d-mid')}${screen(266, 'the DOM', dom)}${screen(506, 'the screen', eye)}`;

  registerGuide('uselayouteffect-tooltip-flicker', {
    schema: 2,
    id: 'uselayouteffect-tooltip-flicker', track: 'react', order: 18, level: 'Medium',
    title: 'useLayoutEffect vs useEffect: fix a tooltip that flickers in the wrong position',
    concepts: ['react', 'hooks', 'rendering', 'browser'],
    verified: '2026-12-24',
    goal: 'On a theatre website you move the mouse over the seats, and a small label shows the row and the price. For the blink of an eye the label appears in the top left corner and then jumps to the seat. By the end of this guide you will know what happens between a state change and a picture on the screen, why `useEffect` often comes one picture too late, how `useLayoutEffect` cures the jump, why you should still not use it everywhere, what happens on the server, and when CSS can do the whole job.',
    question: ['useLayoutEffect vs useEffect: fix a tooltip that flickers in the wrong position.'],
    ask: [
      'Why does a tooltip positioned with `useEffect` flicker at `(0, 0)` before jumping into place?',
      'Draw the exact browser timeline for **`useLayoutEffect`** vs **`useEffect`**.',
      'Why shouldn\'t you replace every `useEffect` with `useLayoutEffect`?',
      'What happens when you use `useLayoutEffect` during Server-Side Rendering (Next.js)?'
    ],
    plain: 'A label has to be on the page before you can measure it, and measured before you know where it belongs. How do you do both without anybody seeing the label in the wrong place?',
    expects: [
      'That you can put **render, commit, paint** and the two effects in the right order.',
      'That you explain why the size is not known **before** the label is in the page.',
      'That you say `useLayoutEffect` **blocks the paint**, and that this is both the cure and the danger.',
      'That you keep `useEffect` as the **default**.',
      'That you mention **keyboard users** and the options in **CSS**.'
    ],
    words: [
      ['Render', 'React calls your components and works out what the page should look like.'],
      ['Commit', 'React writes the changes into the DOM. From then on they can be measured.'],
      ['Layout', 'The browser works out the size and position of each element.'],
      ['Paint', 'The browser draws the picture that people see.'],
      ['Frame', 'One picture on the screen. At 60 pictures per second each has about 16 ms.'],
      ['`useEffect`', 'Runs after the commit. The browser is usually allowed to paint first.'],
      ['`useLayoutEffect`', 'Runs after the commit and always **before** the browser paints.'],
      ['Flicker', 'A wrong picture that is visible for one or two frames.'],
      ['`getBoundingClientRect()`', 'Asks the browser for the size and position of an element in the visible window.'],
      ['Anchor', 'The element to which a tooltip belongs, here a seat.'],
      ['Flip', 'To place the tooltip below its anchor because there is no room above.'],
      ['Forced layout', 'You ask for a size, and the browser has to do the layout at once instead of later.'],
      ['Portal', 'A React feature that puts an element at another place in the DOM, for example at the end of `body`.'],
      ['Anchor positioning', 'A CSS feature that attaches one element to another without JavaScript.']
    ],
    prereqs: [['useeffect-deps-cleanup', 'what an effect is'], ['usestate-vs-useref', 'reaching a DOM element with a ref'], ['critical-rendering-path', 'layout and paint in the browser']],
    analogy: {
      title: 'the stage hands and the curtain',
      paras: [
        'Between two scenes the curtain is closed. The stage hands carry in a sofa, look where it fits, and push it to the wall. Then the curtain opens, and the audience sees a finished room. How often the sofa was moved is nobody\'s business. In the other theatre the curtain opens as soon as the sofa is **on the stage**. The audience watches two people push it to the wall. The room is the same in the end, but everybody saw the work.',
        '`useLayoutEffect` is the work behind the closed curtain, and `useEffect` is the work after it has opened. For most things it does not matter, because the audience does not see them: sending a message, starting a timer. For a sofa that has to move, you need the closed curtain. But while it is closed, the audience **waits**. If the stage hands do all their work then, the people go home.'
      ]
    },
    figures: [
      {
        id: 'order', viewBox: '0 0 720 226', title: 'Where the two effects stand',
        desc: 'A row of six boxes: render, commit to the DOM, useLayoutEffect in green, layout and paint, and useEffect in blue. A red dashed line marks the moment at which the user sees the picture. useLayoutEffect stands before it and useEffect after it. Below, a bracket over the first three boxes says that the screen has to wait.',
        caption: 'The **paint** lies between them. Everything in front of it is invisible, and everything in front of it makes people wait.',
        svg: `${[['render', 'React calculates', 'f-grey', 12, 118], ['commit', 'DOM changes', 'f-grey', 148, 118], ['useLayoutEffect', 'measure, correct', 'f-green', 284, 142], ['paint', 'the browser draws', 'f-orange', 444, 124], ['useEffect', 'everything else', 'f-blue', 590, 118]].map(([a, b, k, x, w], i, l) => `${B(x, 50, w, 72, k, [a, 'd-mono d-bold'], [b, S])}${i < 3 ? A(`M${x + w} 86 H${l[i + 1][3] - 4}`) : ''}`).join('')}
          ${L('M579 24 V150', ' d-dash')}${T(579, 18, 'the user sees it', 'd-bad d-mid')}${L('M12 140 V152 H426 V140')}${T(219, 174, 'the old picture stays on the screen for all this time', 'd-dim d-mid')}${T(219, 194, 'so keep it short', S + ' d-mid')}${T(649, 174, 'nobody waits', 'd-dim d-mid')}`
      },
      {
        id: 'egg', viewBox: '0 0 720 250', title: 'Why the position cannot be known in advance',
        desc: 'Two labels above the same seat. The label Row C, £42 is narrow, so its left edge is close to the seat. The label Row C, £42, restricted view is wide, so its left edge is far to the left. Next to them is the calculation: left is the middle of the seat minus half the width of the label. The width is only known when the label is in the page.',
        caption: 'The position depends on the **width**, and the width depends on text, font and zoom. So it has to be measured.',
        svg: `${B(76, 40, 120, 34, 'f-green', ['Row C, £42', 'd-text'])}${B(116, 88, 40, 36, 'f-blue', ['C7', M])}${L('M136 74 V88')}${T(136, 24, 'width 120', S + ' d-mid')}
          ${B(14, 168, 244, 34, 'f-green', ['Row C, £42, restricted view', 'd-text'])}${B(116, 208, 40, 36, 'f-blue', ['C8', M])}${T(136, 156, 'width 244', S + ' d-mid')}
          ${B(310, 40, 398, 86, 'f-grey')}${T(328, 72, 'left = seat middle - label width / 2', M)}${T(328, 98, 'top  = seat top - label height - 8', M)}
          ${A('M509 126 V156')}${B(310, 162, 398, 62, 'f-yellow', ['both sizes exist only after the commit', 'd-bold'], ['so the first render has to guess', S])}`
      },
      {
        id: 'frames', viewBox: '0 0 720 262', title: 'The same work, seen and unseen',
        desc: 'Two film strips with three frames each. With useEffect the first frame shows no label, the second shows the label in the top left corner, in red, and the third shows it above the seat. With useLayoutEffect the first frame shows no label, and the second already shows it above the seat, in green.',
        caption: 'Both versions render twice. The difference is whether a **picture** is taken in between.',
        svg: `${T(12, 24, 'useEffect', 'd-mono d-bold')}${T(12, 150, 'useLayoutEffect', 'd-mono d-bold')}
          ${[0, 1, 2].map(i => `<rect class="f-grey" x="${180 + i * 180}" y="10" width="164" height="104" rx="6"/><rect class="f-blue" x="${262 + i * 180}" y="80" width="24" height="22" rx="4"/><rect class="f-grey" x="${180 + i * 180}" y="136" width="164" height="104" rx="6"/><rect class="f-blue" x="${262 + i * 180}" y="206" width="24" height="22" rx="4"/>`).join('')}
          <rect class="f-red" x="364" y="14" width="78" height="22" rx="4"/>${T(403, 30, 'Row C', 'd-small d-mid')}<rect class="f-green" x="596" y="50" width="78" height="22" rx="4"/>${T(635, 66, 'Row C', 'd-small d-mid')}
          <rect class="f-green" x="416" y="176" width="78" height="22" rx="4"/>${T(455, 192, 'Row C', 'd-small d-mid')}<rect class="f-green" x="596" y="176" width="78" height="22" rx="4"/>${T(635, 192, 'Row C', 'd-small d-mid')}
          ${T(262, 129, 'frame 1', S + ' d-mid')}${T(442, 129, 'frame 2', S + ' d-mid')}${T(622, 129, 'frame 3', S + ' d-mid')}${T(12, 48, 'one wrong picture', 'd-bad d-small')}${T(12, 174, 'no wrong picture', 'd-good d-small')}`
      },
      {
        id: 'cost', viewBox: '0 0 720 230', title: 'What happens when the work is slow',
        desc: 'Two time lines for work of 80 milliseconds. With useEffect the picture appears after 10 milliseconds and the slow work follows. With useLayoutEffect the slow work comes first, and the picture appears only after 90 milliseconds. In between the page looks frozen, shown in red.',
        caption: 'In front of the paint, slow work freezes the page. **Measure and move** belongs there, and nothing else does.',
        svg: `${T(12, 24, 'useEffect', 'd-mono d-bold')}${B(12, 36, 60, 44, 'f-grey', ['React', 'd-small'])}${B(76, 36, 62, 44, 'f-orange', ['paint', 'd-small'])}${B(142, 36, 480, 44, 'f-blue', ['80 ms of work, the new picture is already there', 'd-small'])}${L('M138 28 V92', ' d-dash')}${T(146, 98, 'visible after about 10 ms', 'd-good d-small')}
          ${T(12, 134, 'useLayoutEffect', 'd-mono d-bold')}${B(12, 146, 60, 44, 'f-grey', ['React', 'd-small'])}${B(76, 146, 480, 44, 'f-red', ['80 ms of work, the page does not react', 'd-small'])}${B(560, 146, 62, 44, 'f-orange', ['paint', 'd-small'])}${L('M622 138 V202', ' d-dash')}${T(614, 212, 'visible after about 90 ms', 'd-bad d-small d-end')}`
      },
      {
        id: 'choose', viewBox: '0 0 720 302', title: 'Which tool places this element?',
        desc: 'A chain of three questions. Does the size of an element decide something visible? If not, use useEffect or no effect. If yes: can CSS do it, with anchor positioning or a simple rule? If yes, use CSS. If not: is it a common part such as a tooltip or a menu? If yes, use a library. Otherwise measure in useLayoutEffect.',
        caption: '`useLayoutEffect` is the answer to a **small** question. Ask three others first.',
        svg: `${[['Does a measured size change what is seen?', 'no', 'useEffect, or no effect', 'f-blue'], ['Can CSS place it on its own?', 'yes', 'CSS', 'f-green'], ['Is it a tooltip, menu or select?', 'yes', 'a tested library', 'f-green']].map(([q, a, r, k], i) => `${B(12, 12 + i * 74, 350, 50, 'f-grey', q)}${A(`M362 ${37 + i * 74} H484`)}${T(423, 29 + i * 74, a, 'd-dim d-mid')}${B(490, 12 + i * 74, 218, 50, k, r)}${A(`M187 ${62 + i * 74} V${80 + i * 74}`)}`).join('')}${B(12, 236, 350, 54, 'f-purple', ['measure in useLayoutEffect', 'd-bold'])}`
      }
    ],
    steppers: [{
      id: 'jump', viewBox: '0 0 720 170', title: 'How the label comes to jump',
      desc: 'Eight frames with three columns: what React does, what is in the DOM, and what is on the screen. The mouse moves over a seat, React puts a label at 0, 0 into the DOM, the browser paints it there, useEffect measures and sets the position, and the browser paints again. Then the same with useLayoutEffect: the DOM briefly contains the label in the corner, but the screen never shows it.',
      svg: `<g class="step-frame" data-caption="Step 1, with useEffect: the mouse moves over seat C7. React sets open to true and renders. The position is not known yet, so the state still says 0, 0.">${fr(['render', ['position: 0, 0', M]], 'f-blue', null, null)}</g>
        <g class="step-frame" data-caption="Step 2: React commits. The label is now in the DOM, in the top left corner. The screen still shows the old picture.">${fr(['commit', ['position: 0, 0', M]], 'f-blue', [6, 6, 'f-yellow'], null)}</g>
        <g class="step-frame" data-caption="Step 3: the browser paints. Now the wrong position is visible. This picture lasts for only one or two frames, and the eye notices it nevertheless, because the label jumps from there.">${fr([['the browser paints', 'd-bad'], ['React waits', S]], 'f-red', [6, 6, 'f-yellow'], [6, 6, 'f-red'])}</g>
        <g class="step-frame" data-caption="Step 4: useEffect runs. It measures the seat and the label and sets the right position. React renders again and commits. The DOM is right, and the screen is one picture behind.">${fr([['useEffect', 'd-mono d-bold'], ['measure, setPos', S], ['position: 81, 46', M]], 'f-blue', [81, 46, 'f-green'], [6, 6, 'f-red'])}</g>
        <g class="step-frame" data-caption="Step 5: the browser paints a second time. The label is where it belongs. In sum the user has seen a jump from the corner to the seat.">${fr([['the browser paints', 'd-text'], ['a second time', S]], 'f-grey', [81, 46, 'f-green'], [81, 46, 'f-green'])}</g>
        <g class="step-frame" data-caption="Step 6, now with useLayoutEffect: render and commit are the same as before. The label is in the DOM in the corner. The browser has not painted.">${fr(['commit', ['position: 0, 0', M]], 'f-blue', [6, 6, 'f-yellow'], null)}</g>
        <g class="step-frame" data-caption="Step 7: useLayoutEffect runs at once. It measures and sets the position, and React renders and commits a second time, still before the paint. The screen shows the old picture the whole time.">${fr([['useLayoutEffect', 'd-mono d-bold'], ['measure, setPos', S], ['position: 81, 46', M]], 'f-green', [81, 46, 'f-green'], null)}</g>
        <g class="step-frame" data-caption="Step 8: only now does the browser paint. The first picture with a label is already the right one. The corner existed in the DOM for a moment, and nobody has seen it.">${fr([['the browser paints', 'd-good'], ['once', S]], 'f-green', [81, 46, 'f-green'], [81, 46, 'f-green'])}</g>`
    }],
    bigPicture: [
      'When you call a setter, the page does not change at once. React first works out the new page, then writes it into the DOM, and only after that does the browser draw a picture. These are three different moments, and your eye knows only the last one.',
      { figure: 'order' },
      'The DOM can therefore be wrong for a moment without anybody noticing, as long as it is right again **before the paint**. That is the whole idea of `useLayoutEffect`. It gives you a place where the new elements exist and can be measured, while the audience still sees the old picture.'
    ],
    stepsIntro: ['The page is the seat plan of `theatre.example`. Each seat is a button. When the mouse or the focus is on it, a label with row and price should appear above it, centred, with a distance of 8 pixels.'],
    steps: [
      {
        title: 'see why you have to measure',
        body: [
          'Where does the label belong? In the middle above the seat. For that you need the position of the seat **and** the width of the label. The seat is already there. The label is not.',
          { figure: 'egg' },
          'You could guess the width from the number of letters. That goes wrong with another language, another font, or a user who has set the text to 200%. The honest way is to put the label into the page, ask the browser how large it is, and then move it.',
          'So there are always two passes: one with a provisional position and one with the right one. The question is only who gets to see the first.'
        ]
      },
      {
        title: 'follow the flicker frame by frame',
        body: [
          'The first version measures in `useEffect`. The code is right, and the label ends in the right place.',
          { stepper: 'jump' },
          'Compare frames 3 and 8. In both versions the DOM contains the label in the corner for a moment. In the first, the browser takes a picture of it.',
          'Why do some people never see the problem? React does not promise that the paint comes first. If an effect was caused by a click, React may run it before the paint, and the jump does not happen. With a mouse movement, a timer or a slow device it does. A bug that depends on such things is not repaired by luck, but by asking for the right moment.'
        ]
      },
      {
        title: 'move the measuring in front of the paint',
        body: [
          'The repair is one word: `useLayoutEffect` instead of `useEffect`. React then guarantees that your code runs after the commit and before the paint. A state change inside it is also processed at once, including the second render and the second commit.',
          { figure: 'frames' },
          'The number of renders has not changed. The label still renders twice. What has changed is that no picture is taken in between.',
          'Keep the dependency list honest here too. The position depends on the seat and on the text. If one of them changes while the label is open, it has to be measured again.'
        ]
      },
      {
        title: 'do not use it everywhere',
        body: [
          'If it is better, why not take it for every effect? Because the browser cannot draw while it runs. The user has clicked, and nothing happens.',
          { figure: 'cost' },
          'A measurement takes a fraction of a millisecond. A request, a large calculation or the start of a chart library does not belong there. INP, the figure for how quickly a page reacts, measures the time up to the next paint. Each millisecond in a layout effect that follows an input is part of it.',
          'So the rule is easy to remember. Ask: "Would the user see something **wrong** if this ran a moment later?" Only if the answer is yes, take `useLayoutEffect`. Sending statistics, loading data, starting a timer, connecting to a server: the answer is no.'
        ]
      },
      {
        title: 'measure without making the browser work twice',
        body: [
          '`getBoundingClientRect()` returns the correct size, even if the browser has not yet done the layout. It does it immediately then. That is called a forced layout, and once per label is fine.',
          'It becomes expensive when you **alternate**: measure one, move one, measure the next. Each measurement then forces a new layout. If you have to place forty labels, measure all of them first and then move all of them.',
          'For the movement itself, `transform: translate(x, y)` is a good choice. It does not affect the layout of the rest of the page. And remember that `position: fixed` uses the coordinates of the window, exactly like `getBoundingClientRect()`, so the numbers fit without conversion.'
        ]
      },
      {
        title: 'think about the server',
        body: [
          'On the server there is no layout, no screen and no measuring. Neither effect runs there. What counts is therefore the HTML of the first render.',
          'A tooltip is harmless in this respect. It appears only after a movement of the mouse, so it is not in the HTML from the server. Something that is visible **from the start** is different, such as a menu that hides entries which do not fit. The server sends its best guess, the user sees it, and the browser corrects it after hydration. No hook can prevent that jump.',
          { callout: { kind: 'version', paras: ['Up to React 18 the server printed the warning "useLayoutEffect does nothing on the server". React 19 no longer does. The trick with `useIsomorphicLayoutEffect`, which switches to `useEffect` on the server, only silenced this message. It never repaired the first picture.'] } },
          'What does help: choose a first version that is right without measuring, for example with CSS. Or show a placeholder of the same size until the page runs in the browser.'
        ]
      },
      {
        title: 'ask whether CSS can do it',
        body: [
          'Many effects that measure are a memory of the time when CSS could not do something. Before you write one, look again.',
          { figure: 'choose' },
          'CSS anchor positioning attaches the label to the seat: `position-anchor` names the seat, `position-area: top` places the label above it, and `position-try-fallbacks: flip-block` moves it below if there is no room. The browser does all this during its own layout, so there is no second pass.',
          { callout: { kind: 'version', paras: ['Anchor positioning reached the last of the large browsers only in December 2026. Many of your visitors do not have it yet. Use it with `@supports (position-area: top)` and keep a simple fallback, or let a library choose for you.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When something flickers' },
      { ordered: ['Slow the page down in DevTools (CPU slowdown) and record it, so that you can look at single frames.', 'Is the wrong picture there from the start? Then it comes from the server, and no effect will help.', 'Is something measured in `useEffect` and then moved? Use `useLayoutEffect`.', 'Is a value copied from props into state by an effect? Work it out while rendering, and you need no effect at all.', 'Does an image or a font arrive late? Reserve the space in CSS.', 'After the repair, measure how long the layout effect takes on a slow phone.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: a tooltip has to work for everybody, the position has to stay right, a library is usually the better home for this code, and layout effects need a budget.',
    staffPoints: [
      { title: 'A tooltip is not only for the mouse', body: [
        'People who use a keyboard never "hover". Show the label on focus as well, connect it to the seat with `aria-describedby`, and give it `role="tooltip"`. The accessibility rules (WCAG 1.4.13) add three wishes: it can be closed with Escape without moving the mouse, you can move the mouse onto it, and it stays until you leave.',
        { callout: { kind: 'staff', paras: ['Touch screens have no hover at all. If the price can be seen only in the tooltip, somebody on a phone will not see it before paying. Important information belongs on the page, and the tooltip may repeat it. This point is worth more in an interview than the name of the hook.'] } }
      ] },
      { title: 'Right once is not right for ever', body: [
        'After the label is placed, the user scrolls, turns the phone, or a font arrives. The seat moves, and the label stays behind. You can listen for `scroll` and `resize` and watch sizes with a `ResizeObserver`. Or you can close the label when the page scrolls, which is often enough for a tooltip.',
        'There are more traps: an ancestor with `overflow: hidden` cuts the label off, and one with a `transform` changes what `position: fixed` refers to. A portal to the end of `body`, or the browser\'s own `popover`, avoids both.'
      ] },
      { title: 'Let a library own the geometry', body: [
        'Flip, shift, arrows, nested scroll areas, zoom, virtual keyboards: the list of cases is long. Floating UI has solved them, and Radix or React Aria add the behaviour. Your code shrinks to a wrapper with the design of the house.',
        'Say in the interview that you could write it, show the fifteen lines, and then explain why you would not put them into production. Both halves count.'
      ] },
      { title: 'Give layout effects a budget', body: [
        'One tooltip that measures costs nothing. A table in which five hundred cells each have a layout effect with `setState` renders everything twice before the first picture. That happens when such an effect hides in a shared component.',
        { callout: { kind: 'staff', paras: ['Search the code base for `useLayoutEffect` in shared components, and ask each time what would look wrong without it. Measure in the parent once instead of in each child. In the performance panel, forced layouts are marked, so you can find the place that measures and writes in turn.'] } }
      ] }
    ],
    walks: [
      { label: 'SeatTooltip.jsx: before, one picture too late', lang: 'jsx',
        code: `// SeatTooltip.jsx: before, the first paint shows the label at 0, 0
function SeatTooltip({ seatRef, text }) {
  const tipRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const seat = seatRef.current.getBoundingClientRect();
    const tip = tipRef.current.getBoundingClientRect();
    setPos({ x: seat.left + seat.width / 2 - tip.width / 2, y: seat.top - tip.height - 8 });
  }, [seatRef, text]);

  const style = { position: 'fixed', left: 0, top: 0, transform: \`translate(\${pos.x}px, \${pos.y}px)\` };
  return <div ref={tipRef} role="tooltip" style={style}>{text}</div>;
}`,
        notes: [
          'The calculation is correct, and so are the dependencies. A review that looks only for wrong lines finds nothing.',
          'The start value `{ x: 0, y: 0 }` is what flashes. It is not a mistake as such, because something has to be there before the measurement.',
          'Hiding the label with `visibility: hidden` until it has been measured also avoids the wrong picture. The label then appears one frame later. That is acceptable, but it needs another state.'
        ] },
      { label: 'place.js: the geometry as a plain function', lang: 'js',
        code: `// place.js: where the label goes, without React and without a browser
export function place(seat, tip, view, gap = 8) {
  const above = seat.top - tip.height - gap;
  const fits = above >= gap;
  const middle = seat.left + seat.width / 2 - tip.width / 2;

  return {
    x: Math.max(gap, Math.min(middle, view.width - tip.width - gap)),
    y: fits ? above : seat.bottom + gap,
    side: fits ? 'above' : 'below'
  };
}`,
        notes: [
          'If there is no room above, the label goes below the seat. That is the flip.',
          '`Math.max` and `Math.min` keep the label inside the window, so the seats at the edge do not lose half of their text.',
          'The function takes numbers and returns numbers. You can test it with ten lines and without a browser, which matters, because test environments such as jsdom report 0 for every size.',
          'It also returns the side, so that CSS can point the small arrow in the right direction.'
        ] },
      { label: 'SeatTooltip.jsx: after, measured before the paint', lang: 'jsx',
        code: `// SeatTooltip.jsx: after, the first visible picture is right
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { place } from './place';

export function SeatTooltip({ seatRef, text, id }) {
  const tipRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0, side: 'above' });

  useLayoutEffect(() => {
    const view = { width: window.innerWidth, height: window.innerHeight };
    setPos(place(
      seatRef.current.getBoundingClientRect(),
      tipRef.current.getBoundingClientRect(),
      view
    ));
  }, [seatRef, text]);

  const style = { position: 'fixed', left: 0, top: 0, transform: \`translate(\${pos.x}px, \${pos.y}px)\` };
  return createPortal(
    <div ref={tipRef} id={id} role="tooltip" data-side={pos.side} style={style}>{text}</div>,
    document.body
  );
}`,
        notes: [
          'Both measurements come first, and the change comes last. The browser has to do the layout only once for them.',
          '`setPos` inside the layout effect leads to a second render before the paint. With one label nobody notices.',
          'The portal puts the label at the end of `body`. No `overflow: hidden` of the seat plan can cut it off.',
          '`document.body` does not exist on the server. The component is rendered only while a seat is active, so it never runs there.'
        ] },
      { label: 'Seat.jsx: mouse, keyboard and Escape', lang: 'jsx',
        code: `// Seat.jsx: opens the label for everybody
export function Seat({ seat, onPick }) {
  const ref = useRef(null);
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-label={'Row ' + seat.row + ', seat ' + seat.number}
        aria-describedby={open ? id : undefined}
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
        onClick={() => onPick(seat.id)}
      >
        {seat.number}
      </button>
      {open && <SeatTooltip seatRef={ref} id={id} text={'Row ' + seat.row + ', £' + seat.price} />}
    </>
  );
}`,
        notes: [
          'The label is not rendered while it is closed. For five hundred seats that is important: only one of them measures.',
          '`onFocus` serves the keyboard, and `aria-describedby` lets a screen reader read the price after the name of the seat.',
          'The label closes as soon as the mouse leaves the seat. To meet WCAG 1.4.13 fully, let it stay while the mouse is on the label itself, usually with a short delay. Libraries have that built in.',
          'The name of the seat is on the button and does not depend on the tooltip. The price should also stand in the summary next to the plan.'
        ] }
    ],
    demos: [
      {
        title: 'Watch the label in slow motion',
        intro: 'Choose a seat and a hook. The demo stops at each picture that the browser would paint, so that one frame lasts for as long as you set. The label is really measured.',
        markup: `<div class="demo-controls"><label>Hook <select class="tt-hook"><option value="effect">useEffect</option><option value="layout">useLayoutEffect</option></select></label><label>Label <select class="tt-text"><option value="Row C, £42">short</option><option value="Row C, £42, restricted view">long</option></select></label><label>One frame lasts <select class="tt-ms"><option value="700">700 ms</option><option value="16">16 ms (real)</option></select></label></div>
          <div class="demo-stage"><div class="tt-plan"><div class="tt-seats"></div><div class="tt-tip" hidden></div></div><ol class="tt-log"></ol></div><p class="demo-readout tt-read" aria-live="polite"></p>`,
        css: '.tt-plan{position:relative;height:170px;border:1px solid var(--line);border-radius:8px;overflow:hidden}.tt-seats{position:absolute;left:0;right:0;bottom:14px;display:flex;justify-content:space-around;padding:0 12px}.tt-tip{position:absolute;left:0;top:0;white-space:nowrap;background:var(--accent);color:#0b0d12;border-radius:6px;padding:3px 8px;font-size:.85rem;font-weight:600}.tt-tip.is-off{background:#f87171}',
        js(root, G) {
          const $ = s => root.querySelector(s), tip = $('.tt-tip'), plan = $('.tt-plan');
          let turn = 0;
          const wait = ms => new Promise(r => setTimeout(r, ms));
          async function hover(seat, name) {
            const mine = ++turn, layout = $('.tt-hook').value === 'layout', ms = Number($('.tt-ms').value), log = [];
            const say = t => { log.push(t); G.put($('.tt-log'), log.map(l => G.el('li', {}, l))); };
            tip.hidden = true; G.put(tip, $('.tt-text').value); G.put($('.tt-log')); G.put($('.tt-read'), 'The mouse is on seat ' + name + '.');
            await wait(Math.min(ms, 200)); if (mine !== turn) return;
            tip.hidden = false; tip.style.transform = 'translate(0px, 0px)'; tip.style.visibility = layout ? 'hidden' : 'visible'; tip.classList.toggle('is-off', !layout);
            say('commit: the label is in the DOM at 0, 0');
            if (!layout) { say('paint: the label is visible at 0, 0'); await wait(ms); if (mine !== turn) return; }
            const p = plan.getBoundingClientRect(), s = seat.getBoundingClientRect(), t = tip.getBoundingClientRect();
            const x = Math.max(4, Math.min(s.left - p.left + s.width / 2 - t.width / 2, p.width - t.width - 4)), y = s.top - p.top - t.height - 8;
            tip.style.transform = 'translate(' + x + 'px, ' + y + 'px)'; tip.style.visibility = 'visible'; tip.classList.remove('is-off');
            say((layout ? 'useLayoutEffect' : 'useEffect') + ': measured a width of ' + Math.round(t.width) + ' px, moved to ' + Math.round(x) + ', ' + Math.round(y));
            say('paint: the label is above the seat');
            G.put($('.tt-read'), layout ? 'Seat ' + name + ': one picture, and it was right.' : 'Seat ' + name + ': two pictures, and the first was wrong.');
          }
          G.put($('.tt-seats'), ['C5', 'C6', 'C7', 'C8'].map(n => { const b = G.el('button', { type: 'button' }, n); b.addEventListener('click', () => hover(b, n)); return b; }));
          G.put($('.tt-read'), 'Press a seat.');
        },
        read: 'Set the frame to 16 ms and use useEffect. You will hardly see the corner, but you will feel that something twitched. That is how users describe this bug.'
      },
      {
        title: 'What belongs in front of the paint?',
        intro: 'Pick a task and see how long the user waits for the next picture. The work is really done and really timed on your device.',
        markup: `<div class="demo-controls"><label>Task <select class="tp-task"><option value="measure">measure one label</option><option value="many">measure and move 300 boxes in turn</option><option value="batch">measure 300 boxes, then move them</option><option value="calc">a calculation of about 120 ms</option></select></label><label>Hook <select class="tp-hook"><option value="layout">useLayoutEffect</option><option value="effect">useEffect</option></select></label><button type="button" class="tp-go">Click</button></div>
          <div class="demo-stage"><p>The work took <strong class="tp-work">-</strong></p><p>In front of the next picture: <strong class="tp-wait">-</strong></p><div class="tp-box" aria-hidden="true"></div></div><p class="demo-readout tp-read" aria-live="polite"></p>`,
        css: '.tp-box{position:relative;height:0;overflow:hidden}.tp-box span{display:inline-block;padding:1px 3px}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.tp-box');
          G.put(box, Array.from({ length: 300 }, (_, i) => G.el('span', {}, 'seat ' + i)));
          const items = [...box.children];
          const tasks = {
            measure: () => { items[0].getBoundingClientRect(); },
            many: () => { items.forEach((el, i) => { const w = el.getBoundingClientRect().width; el.style.marginLeft = (w + i + turn) % 5 + 'px'; }); },
            batch: () => { const w = items.map(el => el.getBoundingClientRect().width); items.forEach((el, i) => { el.style.marginLeft = (w[i] + i + turn) % 5 + 'px'; }); },
            calc: () => { const end = performance.now() + 120; while (performance.now() < end); }
          };
          let turn = 0;
          $('.tp-go').addEventListener('click', () => {
            turn++; items.forEach(el => { el.style.marginLeft = '0px'; }); box.getBoundingClientRect();
            const t0 = performance.now(); tasks[$('.tp-task').value](); const ms = performance.now() - t0;
            const text = ms < 0.1 ? 'less than 0.1 ms' : ms.toFixed(1) + ' ms', layout = $('.tp-hook').value === 'layout';
            G.put($('.tp-work'), text); G.put($('.tp-wait'), layout ? text : 'nothing, the picture comes first');
            G.put($('.tp-read'), !layout ? 'The user sees the new picture first. If the work moves something, there is a jump.' : ms < 4 ? 'Harmless: it easily fits into one frame of 16 ms.' : ms < 16 ? 'It fits into a frame here. A cheap phone needs several times as long.' : 'Too long: the page looks frozen for ' + Math.round(ms / 16.7) + ' frames.');
          });
          G.put($('.tp-read'), 'Choose a task and press Click.');
        },
        read: 'Compare "in turn" with "measure, then move". It is the same work in another order, and only the first forces a new layout for each box.'
      }
    ],
    mistakes: [
      { wrong: '`useLayoutEffect` runs earlier, so it is faster and generally better.', right: 'It runs in front of the paint and makes the user wait. Use it only when something visible would be wrong otherwise.' },
      { wrong: 'A state change in `useLayoutEffect` still shows the old position for a moment.', right: 'React processes it before the browser paints. The first position is never on the screen.' },
      { wrong: '`useEffect` always runs after the paint.', right: 'Usually, but React does not promise it. After a click it may run before. Code that needs one of the two orders must ask for it.' },
      { wrong: 'With a `setTimeout` of 0 the flicker goes away.', right: 'It postpones the correction even further. The wrong picture lasts longer.' },
      { wrong: 'I need `useIsomorphicLayoutEffect` so that server rendering works.', right: 'It only silenced a warning that React 19 no longer has. The first HTML has to look right without measuring.' },
      { wrong: 'The tooltip shows the price, so the price is on the page.', right: 'Not on a phone, and not for the keyboard if you forget the focus. Important information has to be visible without a tooltip.' },
      { wrong: 'On my laptop it no longer flickers, so it is done.', right: 'Record it with a slowed-down CPU and look at the single frames. Then check INP in the field, because work in front of the paint shows up there.' }
    ],
    say: [
      'The label has to be in the DOM before I can measure it. So there is a first render with a provisional position and a second with the right one. With useEffect the browser usually paints between the two, and the user sees the label at 0, 0 and then the jump.',
      'The order is render, commit, useLayoutEffect, paint, useEffect. If I measure in useLayoutEffect and set the state there, React does the second render before the browser paints. The first visible picture is already right.',
      'I would not use it everywhere, because it blocks the paint. Requests, timers and statistics stay in useEffect. My question is whether the user would see something wrong if the code ran a moment later.',
      'On the server neither of them runs, and there is no layout. For a tooltip that does not matter, since it appears only after an interaction. In production I would use Floating UI or Radix, or CSS anchor positioning where it is supported. And the label must also work with the keyboard, and close with Escape.'
    ],
    follow: [
      ['Could you use a ref callback instead of an effect?', 'Yes. React calls it during the commit, also before the paint, so I can measure there and set the state. It is handy when the element appears and disappears, because the callback runs exactly then. It does not run when only the text changes, unless the function itself changes. For a label that depends on text, I find the dependency list of `useLayoutEffect` clearer.'],
      ['What is `useInsertionEffect` for?', 'It is meant for libraries that insert style rules from JavaScript. It runs before the layout effects, so that these measure with the right styles. Refs are not attached yet at that time, and you cannot set state in it. I would never use it in application code, but I would mention it to complete the order.'],
      ['How do you test that nothing flickers?', 'jsdom has no layout, so a unit test cannot see it. I test the geometry as a plain function. For the timing I would use a browser test that looks at the label in the first frame after it appears, or I read the code. Honestly, for one tooltip a review rule is enough: whoever measures and moves uses `useLayoutEffect` or a library.'],
      ['The label is inside a list that scrolls. How do you keep it in place?', 'The simplest answer is to close it on scroll, and for a tooltip that is fine. If it must stay, as with an open menu, I would let Floating UI update the position, because it listens to all the scroll containers above. Doing it by hand costs a listener and a layout for each scroll event. With CSS anchor positioning the browser does it itself.'],
      ['Would you animate the tooltip?', 'A short fade is fine, because opacity does not need a layout. I would not animate the position when it first appears, since that would turn the hidden correction into a visible movement. When moving from seat to seat, a small transition can look good. I would respect `prefers-reduced-motion`, and I would keep it under 150 ms, so that nobody waits for a price.']
    ],
    quiz: [
      ['Put into order: paint, `useEffect`, commit, render, `useLayoutEffect`.', 'Render, commit, `useLayoutEffect`, paint, `useEffect`. After an interaction React may run `useEffect` before the paint, but you cannot rely on it.'],
      ['How many times does a label render that measures itself in `useLayoutEffect` and sets its position?', 'Twice, exactly as with `useEffect`. Only the picture in between is missing.'],
      ['A page sends "seat plan opened" to a statistics server in `useLayoutEffect`. What do you say in the review?', 'Move it to `useEffect`. Nobody would see anything wrong if it is sent a moment later, and now it delays the first picture.'],
      ['A menu shows as many entries as fit and hides the rest. On the first visit all of them are visible for a second, and then some vanish. The code uses `useLayoutEffect`. Why does it not help?', 'The first picture is the HTML from the server, and there nothing was measured. The effect runs only after hydration. Start with a version that fits everywhere, or let CSS decide.'],
      ['The label for seat A1 at the top edge is cut off. What is missing?', 'The flip. If there is no room above, place it below. A library or `position-try-fallbacks` does this for you.'],
      ['A table with 500 cells measures each cell in a layout effect and sets a state. Opening it takes a second. What would you change?', 'Measure once in the parent, or let CSS do it. Now 500 components render twice, all before the first picture.'],
      ['A colleague copies the prop `price` into state with an effect, and the old price flashes for a moment. `useLayoutEffect`?', 'It would hide the flash, but no effect is needed. Use the prop directly while rendering.']
    ],
    takeaways: [
      'The order is render, commit, `useLayoutEffect`, paint, `useEffect`.',
      'An element has to be in the DOM before you can measure it, so there are always two passes.',
      '`useLayoutEffect` hides the first pass, because React finishes the second before the browser paints.',
      'Everything in front of the paint makes the user wait, so keep it to measuring and moving.',
      '`useEffect` remains the default for requests, timers and connections.',
      'Neither effect runs on the server, so the first HTML must look right without measuring.',
      'Measure everything first and move afterwards, to avoid forcing the layout again and again.',
      'Look at CSS anchor positioning and tested libraries before you write the geometry yourself.'
    ],
    related: ['useeffect-deps-cleanup', 'tooltip', 'reflow-repaint-composite', 'usestate-vs-useref', 'core-web-vitals-lcp-inp-cls'],
    staff: [
      'Make the label work with focus and Escape, and never hide information in it that people need before paying.',
      'Decide what happens on scroll and resize: close the label, or let a library or CSS keep it in place.',
      'Prefer Floating UI, Radix or anchor positioning in production, and keep your own code to a thin wrapper.',
      'Treat layout effects in shared components as a cost, and measure in the parent instead of in each child.'
    ],
    sources: [
      ['React Docs: useLayoutEffect', 'https://react.dev/reference/react/useLayoutEffect'],
      ['React Docs: useEffect, caveats', 'https://react.dev/reference/react/useEffect#caveats'],
      ['MDN: CSS anchor positioning', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_anchor_positioning'],
      ['Web Platform Status: anchor positioning', 'https://webstatus.dev/features/anchor-positioning'],
      ['WCAG 2.2: Content on Hover or Focus', 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html']
    ],
    portal: {
      good: [
        'The order is render, commit, `useLayoutEffect`, paint, `useEffect`. Measure and move in front of the paint, and the wrong position is never seen.',
        'Keep `useEffect` as the default, since layout effects delay the paint. On the server neither runs, so the first HTML must be right on its own.'
      ],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'rendering'], src: "useLayoutEffect(() => {\n  const seat = seatRef.current.getBoundingClientRect();\n  const tip = tipRef.current.getBoundingClientRect();\n  setPos(place(seat, tip)); // second render, still before the paint\n}, [seatRef, text]);" }
    }
  });
})();
