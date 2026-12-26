(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: a box of 1,000 px drawn 500 wide, the bar, the pointer, and what is known.
  const fr = (px, pointer, value, note, k = 'd-dim') => { const w = px / 2; return `${w ? B(14, 40, w, 74, 'f-blue', ['Scan', R]) : ''}<rect class="f-yellow" x="${15 + w}" y="40" width="5" height="74" rx="2"/>${B(21 + w, 40, 493 - w, 74, 'f-grey', ['Text', R])}${pointer === null ? '' : `${A(`M${14 + pointer / 2} 148 V120`)}${T(Math.max(60, 14 + pointer / 2), 166, 'pointer ' + pointer, S + ' d-mid')}`}${T(620, 34, 'aria-valuenow', S + ' d-mid')}${B(560, 44, 120, 42, 'f-green', [value, 'd-mono d-bold'])}${T(620, 116, note, k + ' d-small d-mid')}`; };

  registerGuide('resizable-split-pane', {
    schema: 2,
    id: 'resizable-split-pane', track: 'extras', order: 10, level: 'Hard',
    title: 'Resizable split pane: pointer and keyboard',
    concepts: ['dom', 'accessibility', 'events', 'ui'],
    verified: '2026-12-25',
    goal: 'In the archive of Alder House, Cressida copies out old letters: the scan at the left, her text at the right. She pulls the bar in between, it jumps away from the pointer, and when the window gets smaller, the text is squeezed to a stripe. By the end of this guide you will be able to build a split view that follows the hand exactly, keeps both sides usable at each width, can be closed and opened, works with the keyboard, and does not draw its contents a single time while it is being pulled.',
    question: ['Build a split view with a bar that can be pulled. Both sides have a smallest width, the left one can be closed. It works with mouse, finger and keyboard, and the size is remembered.'],
    ask: [
      'What makes sure that the bar **stays** under the pointer, even with a quick hand?',
      'What happens to the size when the **window** gets narrower and wider again?',
      'Do the contents have to be **drawn** for each movement?',
      'Which role has the bar, and what do the **keys** do?'
    ],
    plain: 'Two things stand side by side, and everybody wants to divide the space differently. How do you build a border that can be moved, by everybody, and that never makes one side useless?',
    expects: [
      'That you use pointer events with **capture**.',
      'That you remember **where** the bar was grabbed.',
      'That the smallest widths also hold when the window changes, best of all in **CSS**.',
      'That the bar is a `separator` with a value and keys.',
      'That a closed side cannot be reached with **Tab**.'
    ],
    words: [
      ['Pane', 'One of the two sides.'],
      ['First pane', 'The side whose size the bar states. Here the scan.'],
      ['Bar', 'The border that can be moved. In ARIA: `separator`.'],
      ['Pointer', 'Mouse, finger or pen.'],
      ['Capture', 'From now on, this element gets all events of this pointer.'],
      ['Grabbing point', 'The distance between the pointer and the edge when it was pressed.'],
      ['Wish', 'The size that somebody has set. It may not be possible at the moment.'],
      ['`minmax()`', 'CSS for "at least this, at most that" in a grid.'],
      ['`fr`', 'In a grid: a share of the space that is left.'],
      ['Closing', 'The first pane is gone, only the bar is still there.'],
      ['`lostpointercapture`', 'The event that says: the holding on is over, for whatever reason.'],
      ['`hidden`', 'Not visible, not in the Tab order, not read out.'],
      ['`iframe`', 'A page inside the page, with a document of its own.'],
      ['Container query', 'CSS that asks for the width of the box and not of the window.']
    ],
    prereqs: [['js-dom-events', 'pointer events'], ['keyboard-navigation-focus', 'what can be reached with Tab'], ['kanban-board', 'another thing to be dragged']],
    analogy: {
      title: 'the sliding door in the reading room',
      paras: [
        'In the reading room of Alder House, a sliding door separates two halves. Whoever pushes it puts a hand somewhere on its handle. The door does not jump so that its edge lies exactly under the thumb. It keeps the distance the hand had at the beginning, and moves along.',
        'There is a wooden block on the floor on both sides. The door cannot be pushed further than to the block, or one half would be too small for a chair. Only one thing is possible in addition: if one pushes hard, the door goes over the block and closes altogether. A tiny gap in which nobody can sit is of no use to anybody.'
      ]
    },
    figures: [
      {
        id: 'parts', viewBox: '0 0 720 196', title: 'What one sees, and what one grabs',
        desc: 'The scan on the left, the text on the right. In between a line of 2 pixels that one sees. Around it lies an area of 24 pixels that one can grab. In the layout, 8 pixels are reserved for the bar.',
        caption: 'The line may be thin. The area for the hand must not be: **24 pixels** are the least according to WCAG 2.2.',
        svg: `${B(14, 30, 290, 130, 'f-blue', ['Scan', 'd-bold'], ['first pane', S])}${B(416, 30, 290, 130, 'f-grey', ['Text', 'd-bold'], ['the rest', S])}<rect class="f-none" x="324" y="30" width="72" height="130" rx="4"/><rect class="f-yellow" x="357" y="30" width="6" height="130" rx="3"/>${T(360, 180, '24 px to grab, 2 px to see', S + ' d-mid')}${T(360, 20, 'bar', 'd-bold d-small d-mid')}`
      },
      {
        id: 'fit', viewBox: '0 0 720 190', title: 'From the hand to the size: box of 1,000 pixels',
        desc: 'Below 90 the pane is closed. From 90 to 180 it stays at 180. From 180 to 752 it follows the hand. Above 752 it stays at 752, so that the text keeps 240 pixels and the bar 8.',
        caption: 'Four areas, one small function. **Below half** of the smallest width, "small" becomes "closed".',
        svg: `${[[0, 90, 'f-red', 'closed'], [90, 180, 'f-orange', '180'], [180, 752, 'f-green', 'follows the hand'], [752, 1000, 'f-orange', 'stays at 752']].map(([a, b, k, t]) => B(14 + a * .69, 56, (b - a) * .69 - 3, 54, k, [t, R])).join('')}${[0, 90, 180, 752, 1000].map(v => `${L(`M${14 + v * .69} 112 V124`)}${T(v === 1000 ? 692 : v ? 14 + v * .69 : 18, 142, v, M + ' d-mid')}`).join('')}${T(360, 34, 'where the hand wants the edge to be', S + ' d-mid')}${T(360, 176, '1,000 - 8 for the bar - 240 for the text = 752', M + ' d-mid')}`
      },
      {
        id: 'grab', viewBox: '0 0 720 184', title: 'The jump at the beginning',
        desc: 'The edge is at 500, the hand presses at 503. If the size is simply set to the position of the pointer, the bar jumps by 3 pixels at the first movement. In a box that does not begin at 0 it is much more: with a side menu of 220 pixels, the bar jumps by 223.',
        caption: 'Do not calculate **where** the pointer is, but how far it has **moved** since it was pressed.',
        svg: `${T(14, 44, 'size = pointer', 'd-bold d-small')}${B(210, 20, 160, 40, 'f-grey', ['edge at 500', R])}${A('M370 40 H436')}${B(440, 20, 266, 40, 'f-red', ['503, or with a menu: 723', R])}${T(14, 114, 'size = beginning + way', 'd-bold d-small')}${B(210, 90, 160, 40, 'f-grey', ['edge at 500', R])}${A('M370 110 H436', '-good')}${B(440, 90, 266, 40, 'f-green', ['500, and then along with it', R])}${T(360, 164, 'pressed at 503, not yet moved', S + ' d-mid')}`
      },
      {
        id: 'wish', viewBox: '0 0 720 214', title: 'The wish survives a narrow window',
        desc: 'The wish is 70 percent. In a box of 1,000 pixels: 700 and 292. In a box of 600: 70 percent would be 420, and only 172 would be left for the text. With minmax, the scan gets 352 and the text 240. At 1,000 again: 700.',
        caption: 'CSS keeps both limits by itself. The 70 % are still there, so everything is **as before** when the window grows.',
        svg: `${[[1000, 700, 'window 1,000', 'f-blue'], [600, 352, 'window 600', 'f-orange'], [1000, 700, '1,000 again', 'f-blue']].map(([t, a, n, k], i) => { const y = 24 + i * 62, s = .55; return `${T(14, y + 26, n, R)}${B(140, y, a * s, 42, k, [a, 'd-mono d-small d-bold'])}${B(140 + (a + 8) * s, y, (t - a - 8) * s, 42, 'f-grey', [t - a - 8, M])}`; }).join('')}${T(600, 112, '70 % would be 420', S + ' d-mid')}`
      },
      {
        id: 'draws', viewBox: '0 0 720 158', title: '200 movements: how often is the content drawn?',
        desc: 'If the contents are written inside the component with the state, they are drawn 200 times. If they are handed in from outside, as children or props, 0 times.',
        caption: 'Counted in React 19. The contents are the **same objects** as before, so React does not look into them.',
        svg: `${[['content written inside', 200, 'f-red'], ['content handed in', 0, 'f-green']].map(([n, v, k], i) => `${T(14, 48 + i * 58, n, R)}<rect class="${k}" x="230" y="${26 + i * 58}" width="${Math.max(4, v * 1.9)}" height="36" rx="6"/>${T(242 + Math.max(4, v * 1.9), 49 + i * 58, v + ' times', 'd-bold d-small')}`).join('')}${T(360, 146, 'without memo, without tricks', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'pull', viewBox: '0 0 720 178', title: 'Cressida pulls the bar',
      desc: 'Seven frames, box of 1,000 pixels. 1: 50 percent. 2: pressed at 503, nothing jumps. 3: pointer at 303, 30 percent. 4: pointer at 153, the bar stays at 180 pixels, 18 percent. 5: pointer at 63, closed, 0. 6: pointer back at 253, open again, 25 percent. 7: let go, saved once.',
      svg: `<g class="step-frame" data-caption="Step 1: the scan and the text share the space. The bar says: 50.">${fr(500, null, '50', 'both sides equal')}</g>
        <g class="step-frame" data-caption="Step 2: she presses at 503, three pixels beside the edge. We remember: pressed at 503, the edge was at 500. Nothing moves yet.">${fr(500, 503, '50', 'no jump', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: the pointer is at 303, so it has moved 200 to the left. The edge is at 300. The bar is still under the hand.">${fr(300, 303, '30', '500 - 200 = 300')}</g>
        <g class="step-frame" data-caption="Step 4: the pointer is at 153, the edge would be at 150. But the scan needs 180. The bar stays there, and the hand goes on alone. Thanks to the capture, the events keep coming.">${fr(180, 153, '18', 'the bar waits', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: at 63 the edge would be at 60, below 90. Now the scan closes altogether.">${fr(0, 63, '0', 'closed')}</g>
        <g class="step-frame" data-caption="Step 6: that was too much. Without letting go, she comes back to 253, and the scan is there again. Nothing has been saved up to now.">${fr(250, 253, '25', 'still the same pull')}</g>
        <g class="step-frame" data-caption="Step 7: she lets go. One single time, the size is saved. If she had pressed Escape, 50 would be there again.">${fr(250, null, '25', 'saved once', 'd-good')}</g>`
    }],
    bigPicture: [
      'A split view is a grid with three columns: the first pane, the bar, the rest. Only **one** number changes, the size of the first pane. All the rest are rules about this number. How does it come about from the hand? Which values are allowed? Who may change it, and when is it remembered?',
      { figure: 'parts' },
      'The number is a **wish** in percent. What really fits is decided by CSS, for each width of the window anew. This is the most important decision in this guide, because it saves all the code that would otherwise run after each change of the window.'
    ],
    stepsIntro: ['Cressida works with a box of 1,000 pixels. The scan needs at least 180, the text at least 240, the bar has 8. Bertram, who checks her work, prefers a large text and often closes the scan. The tests ran in jsdom with React 19.3.1. There is no layout there, so the widths were given by hand. Try the CSS in a real browser.'],
    steps: [
      {
        title: 'let the grid do the work',
        body: [
          '`grid-template-columns: minmax(180px, var(--size)) 8px minmax(240px, 1fr)`. Read it like this: the first column wants `--size`, but never gets less than 180. The last one gets the rest, but never less than 240. If both do not fit, the first one gives way, down to its 180.',
          { figure: 'wish' },
          'Many write a `ResizeObserver` for this, which calculates the size anew when the window changes. That has a mistake built in: if it overwrites the wish, the 70 % are lost, and on the large screen the scan stays small.'
        ]
      },
      {
        title: 'turn the hand into a size',
        body: [
          { figure: 'fit' },
          'The function `fit` knows the same limits as the CSS, because the bar has to know what it says. It is a plain function without a browser, so it is tested in two lines.',
          'Between 90 and 180, the pane stays at 180. Only below that does it close. If it closed at 179 already, everybody who only wants it "as small as possible" would close it by mistake.'
        ]
      },
      {
        title: 'hold on to the pointer',
        body: [
          { figure: 'grab' },
          'On `pointerdown`, three things happen: `setPointerCapture`, measure the box once, and remember where the pointer and the edge were. From then on, `beginning + way` applies. Whoever takes `clientX` directly forgets that the box perhaps does not begin at the left edge of the window.',
          'Without capture, the bar loses the hand as soon as it moves faster than the page draws. It is only a few pixels wide. With capture, the events keep coming, even outside of the window.',
          { stepper: 'pull' }
        ]
      },
      {
        title: 'end it properly, whatever happens',
        body: [
          'A pull can end in four ways: letting go, Escape, `pointercancel` when the system takes the finger away, or the loss of the capture. If one of them is missing, the bar sticks to the mouse, although nobody is pressing any more. Everybody has seen this once.',
          'All four go into **one** function `end`, which does nothing the second time. This matters because `lostpointercapture` also comes after each normal `pointerup`. In the test, it is saved exactly once.',
          { callout: { kind: 'warn', paras: ['An `iframe` in one of the panes used to swallow the movements of the mouse. With capture, the events should go to the bar all the same. Many libraries switch off `pointer-events` for the panes during the pull anyway, and so do we: it is one line of CSS, and it also keeps the cursor from flickering.'] } }
        ]
      },
      {
        title: 'draw without drawing the contents',
        body: [
          { figure: 'draws' },
          'One often reads that `setState` must never be called for each movement, because then the whole editor is drawn again. We counted it. If the contents come in from outside as `left` and `right`, they are **not drawn once** in 200 movements. React sees the same objects as before and leaves them alone.',
          'What does cost something is the **layout**: the browser has to break the lines of a long text anew for each width. No trick with a CSS variable helps against that. If it is too slow, put `contain: strict` on the panes, or move only a line during the pull and change the size at the end.'
        ]
      },
      {
        title: 'give the bar a role, a value and keys',
        body: [
          '`role="separator"` with `tabIndex={0}` makes it a control. `aria-valuenow` says how large the first pane is, 0 is closed. Its name is the name of the first pane, "Scan". So one hears "Scan, 30, separator".',
          'The arrows move by 20 pixels, with Shift by 100. Home closes, End makes it as large as possible, Enter closes and opens. When opening, the size from before comes back.',
          'A key starts from what one **sees**, and not from the wish. If the window is narrow and the wish is 70 %, but only 50 % fit, the first press to the left would otherwise do nothing. Nor would the second. Nobody would understand that.'
        ]
      },
      {
        title: 'close it, really',
        body: [
          'A pane of 0 pixels is still there. Its buttons can be reached with Tab, and the focus disappears into nothing. So the closed pane gets `hidden`. The content stays in the page, so the zoom of the scan is kept. The scroll position may get lost, so store it if it matters.',
          'Remember the size only when the pull is over, not for each movement. `localStorage` writes at once and blocks while doing so. And when reading, check it: a 4 from an old version, or `null`, must not make the page useless.'
        ]
      }
    ],
    stepsAfter: [
      'And on a phone? There is no room for two panes side by side. 180 + 8 + 240 makes 428 pixels, and many phones are narrower. A container query puts them on top of each other then, and hides the bar. Or one shows two tabs, "Scan" and "Text". Decide this first, since the best bar is useless if it is only the wrong form.',
      'What do you leave out if the time gets short? The double click, the large steps, the remembering. What must not be missing: capture, the way instead of the position, both limits, the arrow keys. This is about forty lines and can be done in twenty minutes.',
      'Before you write your own, look at what the product has already. Many component libraries contain a split view, and one with a good keyboard is better than a new one without. But check it with three questions. Does the bar have a role and a value? Does the size come back when the window gets wide again? Can one tab into the closed side? Many well-known ones fail one of the three. After this guide you know what to look for, and that is worth as much as having built it.',
      'One more detail for the end: do not animate the pull itself. A `transition` on the columns makes the bar lag behind the hand, and that feels like rubber. For closing and opening with Enter, a short one of 150 ms is pleasant. So switch the transition off while the bar is pressed, and leave it out altogether for everybody who has asked their system for less motion.'
    ],
    staffIntro: 'A staff-level answer adds four points: several panes, percent or pixels, writing from right to left, and what is remembered for whom.',
    staffPoints: [
      { title: 'Three panes and more', body: [
        'With three panes, there are two bars, and each one has two neighbours. If the left bar is pushed to the right, who gives way? In most programs only the direct neighbour, and once that has reached its smallest width, the bar pushes the next one along.',
        'Then a list of sizes that together make 100 is better than one number. Each pull changes two neighbours and leaves the sum the same. Or one nests two simple split views, as many editors do. This is less code and is enough in most cases.'
      ] },
      { title: 'Percent or pixels?', body: [
        'If both sides are equally important, as here, percent is right. When the window grows, both grow.',
        { callout: { kind: 'staff', paras: ['A side menu is different. Nobody wants a menu that is 600 pixels wide on a large screen. There, remember pixels: `minmax(180px, 280px)`. Ask in an interview which of the two is meant. It is a question that shows experience, and the answer changes only one unit in the CSS.'] } }
      ] },
      { title: 'From right to left', body: [
        'In Arabic and Hebrew, the first pane is at the right. A grid turns itself round, but our calculation does not: the way has to be counted the other way round, and the arrow keys as well. The arrow to the left then makes the first pane larger. Read the direction with `getComputedStyle(box).direction` when the pull begins, and multiply by minus one.'
      ] },
      { title: 'Remember what, and for whom', body: [
        'The size belongs to the device, not to the account. What is right on a large screen at work is wrong on a laptop. So `localStorage`, with a name for each place in the product.',
        'If the page is drawn on the server, the server does not know this number. First one sees 50 %, then it jumps. A cookie helps, or a tiny script in the head that sets `--size` before anything is drawn.'
      ] }
    ],
    walks: [
      { label: 'SplitPane.jsx: the whole component', lang: 'jsx',
        code: `import { useId, useRef, useState } from 'react';

export const limits = { left: 180, right: 240, bar: 8, close: 90 };          // pixels

// a wish in pixels becomes a width that is allowed: closed, or between the two limits
export function fit(px, total) {
  if (px < limits.close) return 0;
  return Math.max(limits.left, Math.min(px, total - limits.bar - limits.right));
}

export function SplitPane({ left, right, name, start = 50, onSave }) {
  const [size, setSize] = useState(start);                                    // percent, 0 is closed
  const box = useRef(null);
  const first = useRef(null);
  const drag = useRef(null);
  const before = useRef(start || 50);                                         // the last size that was not 0
  const id = useId();

  // what is really on the screen: the CSS limits may have changed our wish
  const measure = () => ({ total: box.current.getBoundingClientRect().width, now: size === 0 ? 0 : first.current.getBoundingClientRect().width });
  const wish = (px, total) => { const next = (fit(px, total) / total) * 100; setSize(next); return next; };
  function keep(next) { if (next) before.current = next; setSize(next); onSave?.(next); }

  function onPointerDown(e) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { total, now } = measure();                                         // once, not for each movement
    drag.current = { x: e.clientX, total, from: now, old: size, next: size };
  }
  function onPointerMove(e) {
    const d = drag.current;
    if (d) d.next = wish(d.from + e.clientX - d.x, d.total);
  }
  function end(valid) {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (!valid) return setSize(d.old);
    if (d.next !== d.old) keep(d.next);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') return end(false);
    const { total, now } = measure();
    const step = e.shiftKey ? 100 : 20;
    const to = {
      ArrowLeft: () => (now <= limits.left ? 0 : fit(Math.max(now - step, limits.left), total)),
      ArrowRight: () => fit(Math.max(now + step, limits.left), total),
      Home: () => 0,
      End: () => fit(total, total),
      Enter: () => (size === 0 ? fit((before.current / 100) * total, total) : 0)
    }[e.key];
    if (!to) return;
    e.preventDefault();
    keep((to() / total) * 100);
  }

  return (
    <div ref={box} className={size === 0 ? 'split closed' : 'split'} style={{ '--size': \`\${size}%\` }}>
      <section ref={first} id={id} aria-label={name} hidden={size === 0}>{left}</section>
      <div role="separator" tabIndex={0} aria-label={name} aria-controls={id} aria-orientation="vertical"
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(size)}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove}
        onPointerUp={() => end(true)} onLostPointerCapture={() => end(true)} onPointerCancel={() => end(false)}
        onDoubleClick={() => keep(start)} onKeyDown={onKeyDown} />
      <div className="rest">{right}</div>
    </div>
  );
}`,
        notes: [
          '`drag` is a ref and not state: it holds what was true when the pull began, and nobody has to draw because of it.',
          '`end` takes the value out of `drag` and empties it at once. The second call finds nothing and returns.',
          '`onDoubleClick` goes back to the beginning. Say it somewhere, or nobody will ever find it.'
        ] },
      { label: 'split.css: the limits', lang: 'css',
        code: `.split {
  display: grid;
  grid-template-columns: minmax(180px, var(--size)) 8px minmax(240px, 1fr);
}
.split.closed { grid-template-columns: 0 8px 1fr; }
.split.closed > [role="separator"] { grid-column: 2; }      /* the hidden pane takes no column */
.split.closed > .rest { grid-column: 3; }
.split > * { min-width: 0; overflow: auto; }

[role="separator"] {
  position: relative; overflow: visible; cursor: col-resize;
  touch-action: none;                                        /* or the finger scrolls */
}
[role="separator"]::before { content: ''; position: absolute; inset: 0 -8px; }        /* 24 px to grab */
[role="separator"]::after { content: ''; position: absolute; inset: 0 3px; background: currentColor; }
[role="separator"]:focus-visible::after { inset: 0 1px; outline: 2px solid Highlight; }

/* while pulling: nothing gets selected, no iframe interferes */
.split:has([role="separator"]:active) { user-select: none; cursor: col-resize; }
.split:has([role="separator"]:active) > :not([role="separator"]) { pointer-events: none; }

/* no room for two */
@container page (width < 428px) {
  .split { display: block; }
  [role="separator"] { display: none; }
}`,
        notes: [
          'For the last rule, the element around it needs `container: page / inline-size`. An element cannot ask for its own width.',
          '`min-width: 0` is needed, because a grid column otherwise never gets narrower than its longest word.',
          'These rules follow the grid specification. They could not be tried in a browser here, so look at them there before you rely on them.'
        ] },
      { label: 'SplitPane.test.jsx: seven tests', lang: 'jsx',
        code: `import { render, screen, cleanup, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { fit, SplitPane } from './SplitPane';

afterEach(cleanup);

// jsdom has no layout: the box is 1,000 px wide, and the first pane does what the CSS would do
function setup(width = 1000, props) {
  const onSave = vi.fn();
  let draws = 0;
  const Text = () => { draws++; return <button>Copy</button>; };
  render(<SplitPane name="Scan" left={<button>Zoom</button>} right={<Text />} onSave={onSave} {...props} />);
  const bar = screen.getByRole('separator', { name: 'Scan' });
  const box = bar.parentElement;
  bar.setPointerCapture = () => {};
  box.getBoundingClientRect = () => ({ width });
  box.firstChild.getBoundingClientRect = () => ({ width: Math.max(180, Math.min(parseFloat(box.style.getPropertyValue('--size')) / 100 * width, width - 248)) });
  const at = () => Number(bar.getAttribute('aria-valuenow'));
  return { bar, box, at, onSave, draws: () => draws, user: userEvent.setup() };
}
const down = (bar, x) => fireEvent.pointerDown(bar, { clientX: x, button: 0, pointerId: 1 });
const go = (bar, x) => fireEvent.pointerMove(bar, { clientX: x, pointerId: 1 });

test('the limits: closed, at least 180, and 240 for the other side', () => {
  expect([50, 89, 90, 150, 400, 900].map(px => fit(px, 1000))).toEqual([0, 0, 180, 180, 400, 752]);
  expect(fit(300, 400)).toBe(180);                                        // too narrow for both: ours is kept
});

test('dragging: the bar stays under the pointer, and saving happens once', () => {
  const { bar, at, onSave, draws } = setup();
  down(bar, 503); fireEvent.pointerUp(bar, { pointerId: 1 });             // only touched
  expect(onSave).not.toHaveBeenCalled();
  down(bar, 503);                                                         // grabbed 3 px beside its edge
  for (let x = 502; x >= 303; x--) go(bar, x);
  expect(at()).toBe(30);
  expect(onSave).not.toHaveBeenCalled();
  fireEvent.pointerUp(bar, { pointerId: 1 });
  act(() => bar.dispatchEvent(new Event('lostpointercapture', { bubbles: true })));   // comes after every pointerup
  expect(onSave.mock.calls).toEqual([[30]]);
  expect(draws()).toBe(1);                                                // 200 movements, and the text was not drawn again
});

test('broken off: Escape and pointercancel bring the old size back', () => {
  const { bar, at, onSave } = setup();
  down(bar, 500); go(bar, 300); fireEvent.keyDown(bar, { key: 'Escape' });
  expect(at()).toBe(50);
  go(bar, 200);
  expect(at()).toBe(50);                                                  // nobody holds it any more
  down(bar, 500); go(bar, 300); fireEvent.pointerCancel(bar, { pointerId: 1 });
  expect(at()).toBe(50);
  expect(onSave).not.toHaveBeenCalled();
});

test('pulled far to the left it closes, and nobody can tab into it', async () => {
  const { bar, box, at, user } = setup();
  down(bar, 500); go(bar, 60); fireEvent.pointerUp(bar, { pointerId: 1 });
  expect(at()).toBe(0);
  expect(box.className).toBe('split closed');
  expect(box.firstChild.hidden).toBe(true);
  act(() => bar.focus());
  await user.keyboard('{Enter}');
  expect(at()).toBe(50);                                                  // the size from before
});

test('the keyboard: small and large steps, both ends', async () => {
  const { bar, at, user, onSave } = setup();
  act(() => bar.focus());
  await user.keyboard('{ArrowRight}'); expect(at()).toBe(52);
  await user.keyboard('{End}'); expect(at()).toBe(75);
  await user.keyboard('{Home}'); expect(at()).toBe(0);
  await user.keyboard('{ArrowRight}'); expect(at()).toBe(18);             // from closed to the smallest size
  await user.keyboard('{ArrowLeft}'); expect(at()).toBe(0);
  expect(onSave).toHaveBeenCalledTimes(5);
});

test('after the window got narrower, a key starts from what one sees', async () => {
  const { bar, at, user } = setup(500, { start: 70 });                    // 70 % would be 350, but only 252 are allowed
  act(() => bar.focus());
  await user.keyboard('{ArrowLeft}');
  expect(at()).toBe(46);                                                  // 232 of 500, and not 330
});

test('a double click goes back to the beginning', () => {
  const { bar, at } = setup();
  down(bar, 500); go(bar, 300); fireEvent.pointerUp(bar, { pointerId: 1 });
  fireEvent.dblClick(bar);
  expect(at()).toBe(50);
});`,
        notes: [
          'Test 2 sends 200 movements and checks three things at once: the bar is in the right place, saved only once, the text not drawn again.',
          'Ten parts were broken on purpose, among them the grabbing point, the double end, `hidden` and the measuring. One of them was noticed only after another line had been added to the tests. Vitest and Testing Library were replaced by a small stand-in.'
        ] },
      { label: 'remembering the size, carefully', lang: 'js',
        code: `const key = 'split:letters';

export function load() {
  try {
    const size = Number(JSON.parse(localStorage.getItem(key)));      // null becomes 0
    return size > 0 && size < 100 ? size : 50;
  } catch { return 50; }                                              // broken, or storage forbidden
}
export function save(size) {
  try { localStorage.setItem(key, JSON.stringify(size)); } catch { /* full or forbidden: not a tragedy */ }
}

// load() with  null -> 50   "30" -> 30   "{" -> 50   "400" -> 50`,
        notes: [
          'A closed pane is saved as 0 and comes back as 50. That is on purpose: whoever opens the page the next day would otherwise look for the scan.'
        ] }
    ],
    demos: [
      {
        title: 'Scan and text',
        intro: 'Pull the bar, or set the focus on it and use the arrows, Home, End and Enter. The slider makes the whole box narrower.',
        markup: `<div class="demo-controls"><label>Width of the box <input type="range" class="sp-width" min="45" max="100" value="100"></label><label><input type="checkbox" class="sp-jump"> forget the grabbing point</label></div>
          <div class="demo-stage"><div class="sp-outer"><div class="sp-box"><section class="sp-first" aria-label="Scan"><button type="button">Zoom</button><p>Dear sister, the ship leaves on Tuesday.</p></section><div class="sp-bar" role="separator" tabindex="0" aria-label="Scan" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"></div><section class="sp-rest" aria-label="Text"><p>Dear sister, the ship leaves on Tuesday. The cook has a cat.</p></section></div></div></div><p class="demo-readout sp-read" aria-live="polite"></p>`,
        css: '.sp-outer{width:100%}.sp-box{display:grid;grid-template-columns:minmax(90px,var(--size,50%)) 8px minmax(110px,1fr);height:170px;border:1px solid var(--line);border-radius:10px;overflow:hidden}.sp-box.sp-closed{grid-template-columns:0 8px 1fr}.sp-box.sp-closed .sp-bar{grid-column:2}.sp-box.sp-closed .sp-rest{grid-column:3}.sp-first,.sp-rest{min-width:0;overflow:auto;padding:10px}.sp-first{background:rgba(124,196,255,.12)}.sp-bar{position:relative;cursor:col-resize;touch-action:none;background:#7a88a8}.sp-bar::before{content:"";position:absolute;inset:0 -8px}.sp-bar:focus-visible{outline:3px solid #ffd479;outline-offset:-1px}.sp-box:has(.sp-bar:active){user-select:none}:root[data-theme="light"] .sp-bar{background:#56627c}:root[data-theme="light"] .sp-bar:focus-visible{outline-color:#8a5a00}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.sp-box'), bar = $('.sp-bar'), first = $('.sp-first'), min = 90, rest = 110, w = 8; let size = 50, last = 50, drag = null, saved = 0;
          const total = () => box.getBoundingClientRect().width || 600, now = () => size === 0 ? 0 : first.getBoundingClientRect().width || size / 100 * total(), fit = (px, t) => px < min / 2 ? 0 : Math.max(min, Math.min(px, t - w - rest));
          const say = t => G.put($('.sp-read'), t), show = n => { size = n; box.style.setProperty('--size', n + '%'); box.classList.toggle('sp-closed', n === 0); first.hidden = n === 0; bar.setAttribute('aria-valuenow', String(Math.round(n))); };
          const keep = n => { if (n) last = n; show(n); saved++; say(n === 0 ? `The scan is closed. Saved ${saved} times.` : `The scan has ${Math.round(n)} %. Saved ${saved} times.`); };
          bar.addEventListener('pointerdown', e => { if (e.button) return; if (bar.setPointerCapture) bar.setPointerCapture(e.pointerId); const t = total(); drag = { x: e.clientX, t, from: now(), old: size, next: size, n: 0, left: box.getBoundingClientRect().left }; });
          bar.addEventListener('pointermove', e => { if (!drag) return; drag.n++; const px = $('.sp-jump').checked ? e.clientX : drag.from + e.clientX - drag.x; drag.next = fit(px, drag.t) / drag.t * 100; show(drag.next); say(`${drag.n} movements, the bar says ${Math.round(drag.next)}. Not saved yet.`); });
          const end = ok => { const d = drag; if (!d) return; drag = null; if (!ok) { show(d.old); return say('Broken off. The old size is back.'); } if (d.next !== d.old) keep(d.next); };
          bar.addEventListener('pointerup', () => end(true)); bar.addEventListener('lostpointercapture', () => end(true)); bar.addEventListener('pointercancel', () => end(false)); bar.addEventListener('dblclick', () => keep(50));
          bar.addEventListener('keydown', e => {
            if (e.key === 'Escape') return end(false); const t = total(), n = now(), step = e.shiftKey ? 60 : 15, to = { ArrowLeft: () => n <= min + .5 ? 0 : fit(Math.max(n - step, min), t), ArrowRight: () => fit(Math.max(n + step, min), t), Home: () => 0, End: () => fit(t, t), Enter: () => size === 0 ? fit(last / 100 * t, t) : 0 }[e.key];
            if (!to) return; e.preventDefault(); keep(to() / t * 100);
          });
          $('.sp-width').addEventListener('input', e => { $('.sp-outer').style.width = e.target.value + '%'; say(`The box is at ${e.target.value} % of its width. The wish is still ${Math.round(size)} %.`); }); show(50); say('The scan has 50 %.');
        },
        read: 'Tick the box and pull again: the bar jumps, because the box does not begin at the left edge of the window. Make the bar large, the box narrow, and the box wide again.'
      },
      {
        title: 'From the hand to the size',
        intro: 'Set where the hand wants the edge to be, and how wide the box is. The function answers.',
        markup: `<div class="demo-controls"><label>The hand is at <input type="range" class="ft-px" min="0" max="1000" step="5" value="400"></label><label>Width of the box <input type="range" class="ft-total" min="400" max="1000" step="10" value="1000"></label></div>
          <div class="demo-stage"><div class="ft-line"><span class="ft-a"></span><span class="ft-b"></span></div></div><p class="demo-readout ft-read" aria-live="polite"></p>`,
        css: '.ft-line{display:flex;gap:1%;height:46px}.ft-a,.ft-b{display:flex;align-items:center;justify-content:center;border-radius:8px;overflow:hidden;white-space:nowrap;font-size:14px}.ft-a{background:#1d4e78;color:#fff}.ft-b{background:#3b4358;color:#fff}:root[data-theme="light"] .ft-a{background:#cfe6fb;color:#0d2c47}:root[data-theme="light"] .ft-b{background:#dfe4ee;color:#1c2333}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const px = +$('.ft-px').value, t = +$('.ft-total').value, most = t - 248, size = px < 90 ? 0 : Math.max(180, Math.min(px, most)), rest = t - 8 - size; $('.ft-a').style.width = size / 10 + '%'; $('.ft-b').style.width = rest / 10 + '%'; G.put($('.ft-a'), size ? String(size) : ''); G.put($('.ft-b'), String(rest)); G.put($('.ft-read'), `${px} becomes ${size}: ${px < 90 ? 'below 90, so it closes.' : most < 180 ? 'the box is too narrow for both. The scan keeps 180, the text gets too little.' : px < 180 ? 'at least 180 for the scan.' : px > most ? `at most ${most}, so that the text keeps 240.` : 'it follows the hand.'}`); }
          for (const c of ['.ft-px', '.ft-total']) $(c).addEventListener('input', show); show();
        },
        read: 'Put the hand at 900 and make the box narrower. Below 428 pixels, two panes side by side no longer make sense.'
      }
    ],
    mistakes: [
      { wrong: 'The size is the position of the pointer.', right: 'The bar jumps. Calculate with the way since it was pressed.' },
      { wrong: 'Listening for `mousemove` on the bar.', right: 'It loses the hand, and fingers do not work. Pointer events with capture.' },
      { wrong: 'Only `pointerup` ends the pull.', right: 'If the system takes the pointer away, the bar sticks. Also `pointercancel` and `lostpointercapture`.' },
      { wrong: 'A `ResizeObserver` overwrites the size.', right: 'Then the wish is lost. Leave the limits to `minmax()`.' },
      { wrong: 'A closed pane is only 0 wide.', right: 'Tab still goes into it. Put `hidden` on it.' },
      { wrong: 'Saving for each movement.', right: 'Once at the end is enough.' },
      { wrong: 'A bar of 4 pixels to grab.', right: 'Draw it thin, but make the area for the hand 24 pixels.' }
    ],
    say: [
      'It is a grid with three columns, and only one number changes: the size of the first pane, in percent. The smallest widths are in CSS, with `minmax`. So both sides stay usable in a narrow window, and the size that was set comes back when it gets wider.',
      'For pulling I use pointer events with capture. When it is pressed, I measure once and remember the pointer and the edge. After that, only the way counts, so the bar does not jump. Letting go, Escape, `pointercancel` and the loss of the capture all go into one function, and the size is saved once.',
      'I hand in the contents from outside. Then they are not drawn while pulling: 0 times in 200 movements when I counted it. What costs something is the layout of the contents. If that is too slow, I move only a line and change the size at the end.',
      'The bar is a separator with a value from 0 to 100 and the name of the first pane. The arrows move it, Home and End go to the ends, Enter closes and opens. A closed pane gets `hidden`, so that nobody lands in it with Tab. And for the hand there are 24 pixels, even if the line is thin.'
    ],
    follow: [
      ['Could one do it with `resize: horizontal` in CSS alone?', 'For a very simple case, yes. The browser then draws a small corner that can be pulled. But it works only with a mouse in most browsers, cannot be reached with the keyboard, and can hardly be styled. For an internal tool that may be enough. It is worth mentioning, because it shows that one looks for the simplest solution first.'],
      ['How do you build it from top to bottom?', 'Rows instead of columns, `clientY` instead of `clientX`, height instead of width, the arrows up and down. `aria-orientation` becomes `horizontal`, because it describes the bar and not the direction in which it is moved. This is mixed up often. In the code, I would keep these pairs in one small object, so that there are not two components.'],
      ['Does the pull have to be throttled?', 'Mostly not. Browsers already collect `pointermove` and deliver it at most once per picture. Whoever needs all the points in between, as for drawing, gets them with `getCoalescedEvents()`. If each movement takes too long, throttling only makes it jerky. Then the work per movement has to become smaller.'],
      ['How do you test it in a real browser?', 'With Playwright: press the mouse on the bar, move it in ten steps, let go, and then measure the width. Once with a quick move far beyond the edge, to check the capture. Once with a narrow window and a wide one afterwards. And take one picture of each limit, since most mistakes here are in the CSS, which jsdom does not see.'],
      ['What if the first pane holds a map or an editor that has to know its size?', 'They need a message when their width changes. A `ResizeObserver` inside the content is right for this. It reports at most once per picture. But then such a map is calculated anew for each picture during the pull. Often it is better to let it wait until the pull is over, and to stretch the old picture until then.']
    ],
    quiz: [
      ['The edge is at 500, pressed at 503, now the pointer is at 403. Where is the edge?', 'At 400. It has gone the same way as the pointer.'],
      ['The hand wants 120. How wide is the scan?', '180. It closes only below 90.'],
      ['The wish is 70 %, the box has 600 pixels. How wide is the scan?', '352: 600 minus 8 minus 240.'],
      ['How often is the content drawn if it is handed in from outside?', 'Not at all. React sees the same objects.'],
      ['Which event comes after each `pointerup`?', '`lostpointercapture`. So the end must be able to bear being called twice.'],
      ['What does `aria-valuenow="0"` mean?', 'The first pane is closed.'],
      ['Why does the closed pane need `hidden`?', 'So that its buttons cannot be reached with Tab.']
    ],
    takeaways: [
      'One number, three columns.',
      'Keep the wish, let CSS keep the limits.',
      'The way counts, not the position.',
      'Capture the pointer, and end in one function.',
      'Hand in the contents, then they are not drawn.',
      'A separator with a name, a value and keys.',
      'Closed means `hidden`.',
      'Thin to see, 24 pixels to grab.'
    ],
    related: ['js-dom-events', 'keyboard-navigation-focus', 'kanban-board', 'text-editor-undo-redo', 'choosing-state-management'],
    staff: [
      'Several panes: a list of sizes, or nested views.',
      'Percent for halves, pixels for a menu.',
      'From right to left, turn the way and the arrows round.',
      'The size belongs to the device.'
    ],
    sources: [
      ['W3C APG: Window Splitter Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/'],
      ['MDN: setPointerCapture', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture'],
      ['MDN: lostpointercapture', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/lostpointercapture_event'],
      ['MDN: minmax()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/minmax'],
      ['MDN: separator role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/separator_role'],
      ['W3C: Understanding 2.5.8 Target Size', 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html'],
      ['MDN: hidden', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden']
    ],
    portal: {
      good: [
        'Grid `minmax(180px, var(--size)) 8px minmax(240px, 1fr)`: the stored percentage is a wish, CSS keeps both limits, and the wish returns when the window grows. No `ResizeObserver`.',
        'Pointer capture, measure once, size = start + distance moved. One idempotent end for `pointerup`, Escape, `pointercancel`, `lostpointercapture`. Panes passed as props are not rendered during the drag. `role="separator"` with value and keys, closed pane `hidden`.'
      ],
      code: { lang: 'jsx', tags: ['pointer events', 'accessibility', 'css grid', 'react'], src: "function onPointerDown(e) {\n  e.currentTarget.setPointerCapture(e.pointerId);\n  drag.current = { x: e.clientX, from: firstPane.offsetWidth, total: box.offsetWidth, old: size };\n}\nfunction onPointerMove(e) {\n  const d = drag.current;\n  if (d) setSize((d.next = fit(d.from + e.clientX - d.x, d.total) / d.total * 100));\n}\nfunction end(valid) {            // pointerup, lostpointercapture, pointercancel, Escape\n  const d = drag.current;\n  if (!d) return;\n  drag.current = null;\n  valid ? save(d.next) : setSize(d.old);\n}" }
    }
  });
})();
