(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: three lanterns on the left, the state of the layout and the counter on the right.
  const fr = (op, boxes, state, count, note, k = 'd-dim') => `${T(12, 26, op, 'd-bold')}
    ${['Dumplings', 'Tea', 'Corn'].map((n, i) => B(12 + i * 148, 44, 136, 74, boxes[i][0], [n, 'd-bold'], [boxes[i][1], M])).join('')}
    ${T(580, 26, 'the layout is', 'd-dim d-mid')}${B(484, 44, 116, 74, state[0], [state[1], 'd-bold'])}${B(616, 44, 92, 74, 'f-grey', ['layouts', S], [String(count), 'd-bold'])}${T(360, 152, note, k + ' d-mid')}`;
  const g = ['f-grey', ' '], ok = ['f-green', 'valid'], old = ['f-orange', 'out of date'];

  registerGuide('reflow-repaint-composite', {
    schema: 2,
    id: 'reflow-repaint-composite', track: 'css', order: 10, level: 'Medium',
    title: 'Reflow vs repaint vs composite, and fixing layout thrashing',
    concepts: ['css', 'rendering pipeline', 'performance', 'layout thrashing', 'animation'],
    verified: '2026-12-25',
    goal: 'On the page of a night market, 120 paper lanterns float up and down, one for each stall. On a cheap phone they jerk, and the whole page answers late. By the end of this guide you will know which steps of a frame a change needs, find the script that makes the browser calculate the page 120 times per picture, repair it, move the work off the main thread, and write a test that fails if the mistake comes back.',
    question: ['Explain reflow, repaint and composite, and fix a page with layout thrashing.'],
    ask: [
      'What is the difference between **layout** (reflow), **paint** and **composite**?',
      'Which properties are cheap to animate, and **how do you know**?',
      'What is **layout thrashing**, and how do you repair it?',
      'How do you **find** it, and how do you make sure that it does not return?'
    ],
    plain: 'A page moves, and it stutters. Which part of the drawing work is done too often, and which part need not be done at all?',
    expects: [
      'That you can name the steps of a frame and say **where a change enters**.',
      'That you explain a **forced layout** as a question the browser has to answer at once.',
      'That you repair thrashing by **reading first and writing afterwards**, and do not hide it in a `requestAnimationFrame`.',
      'That you know what the **compositor thread** can do alone, and what makes it give up.',
      'That you **measure**, and know the limits of the tools.'
    ],
    words: [
      ['Frame', 'One picture on the screen. A screen with 60 hertz shows 60 of them per second.'],
      ['Style', 'The step in which the browser finds out which CSS rules apply to which element.'],
      ['Layout, or reflow', 'The step that calculates size and position. Both words mean the same.'],
      ['Paint', 'The step that writes down the drawing commands: this box, this text, this shadow.'],
      ['Raster', 'Turning the drawing commands into pixels, on other threads.'],
      ['Composite', 'Putting finished surfaces together into the picture.'],
      ['Layer', 'A surface with pixels of its own. It can be moved without drawing it again.'],
      ['Main thread', 'The one worker for JavaScript, style, layout and paint.'],
      ['Compositor thread', 'A second worker. It scrolls, and it moves layers.'],
      ['Forced layout', 'A layout in the middle of a script, because the script has asked for a size.'],
      ['Layout thrashing', 'Many forced layouts one after the other, because reading and writing alternate.'],
      ['Jank', 'Visible stuttering, because pictures come too late.'],
      ['Containment', 'A promise in CSS: what happens inside this box does not concern the outside.'],
      ['FLIP', 'First, Last, Invert, Play: a way to show a change of layout as a cheap movement.']
    ],
    prereqs: [['page-load', 'the four steps from a tree to pixels, explained slowly'], ['event-loop', 'when the browser gets the chance to draw'], ['box-model', 'what a width and a height consist of']],
    analogy: {
      title: 'the seating plan of a banquet',
      paras: [
        'A host plans the tables for a banquet. If one table becomes wider, the plan has to be calculated again, because the neighbours may have to move. That is **layout**. If a tablecloth gets another colour, nobody moves, but somebody has to dye it. That is **paint**. And a tray that a waiter carries through the room only changes its place. That is **composite**.',
        'Now an impatient guest asks after every single move of a chair: "And how much room is there now?" The host has to calculate the whole plan before answering. With 120 chairs, that is 120 plans, and 119 of them end in the bin. This is **layout thrashing**. The solution: the guest asks everything **first**, then all chairs are moved, and the plan is calculated once.'
      ]
    },
    figures: [
      {
        id: 'steps', viewBox: '0 0 720 262', title: 'Where does a change enter?',
        desc: 'Five steps in a row: JavaScript, style, layout, paint, composite. The first four run on the main thread, the last one on the compositor. Below, three changes. Changing top needs style, layout, paint and composite. Changing the colour skips layout. Changing transform on an element with its own layer skips layout and paint. A last row shows a CSS animation of transform that is already running: only composite.',
        caption: 'A change never gets cheaper by going **faster** through the steps, but by **skipping** some of them.',
        svg: `${T(12, 24, 'main thread', 'd-dim')}${T(610, 24, 'compositor', 'd-dim')}${L('M594 10 V252', ' d-dash')}
          ${[['JavaScript', 'f-yellow'], ['style', 'f-purple'], ['layout', 'f-purple'], ['paint', 'f-green']].map(([n, c], i) => B(178 + i * 102, 36, 94, 38, c, [n, 'd-bold'])).join('')}${B(610, 36, 98, 38, 'f-blue', ['composite', 'd-bold'])}
          ${[['top', [1, 1, 1, 1, 1]], ['color', [1, 1, 0, 1, 1]], ['transform, own layer', [1, 1, 0, 0, 1]], ['running animation', [0, 0, 0, 0, 1]]].map(([n, v], r) => T(12, 110 + r * 42, n, r === 3 ? 'd-text' : 'd-text') + v.map((on, i) => { const x = i === 4 ? 610 : 178 + i * 102, w = i === 4 ? 98 : 94; return on ? R(x, 92 + r * 42, w, 26, ['f-yellow', 'f-purple', 'f-purple', 'f-green', 'f-blue'][i]) : T(x + w / 2, 110 + r * 42, 'skipped', 'd-faint d-small d-mid'); }).join('')).join('')}`
      },
      {
        id: 'budget', viewBox: '0 0 720 258', title: 'Work of the main thread, drawn to scale',
        desc: 'A time axis from 0 to 50 milliseconds with lines at 16.7, 33.3 and 50, the moments of a 60 hertz screen. The old script needs 26 milliseconds per picture, so its blocks follow each other without a gap and cross the lines. Reading first and writing top needs 4 milliseconds in each frame. Writing transform needs 3.4. The CSS animation shows no block at all.',
        caption: 'Chrome 159 with the processor slowed down six times. The old script gives 40 pictures a second, all the others 60.',
        svg: (() => { const x = ms => 170 + ms * 10.4, tick = [0, 16.7, 33.3, 50]; return `${tick.map(t => L(`M${x(t)} 30 V178`, ' d-dash') + T(x(t), 22, t + ' ms', 'd-dim d-small d-mid')).join('')}
          ${T(12, 62, 'read, write, …', 'd-text')}${[0, 26].map(s => R(x(s), 44, (Math.min(s + 26, 50) - s) * 10.4 - 2, 28, 'f-red')).join('')}${T(x(13), 63, '26 ms', 'd-text d-mid')}${T(x(38), 63, '26 ms', 'd-text d-mid')}
          ${T(12, 108, 'reads, then top', 'd-text')}${tick.slice(0, 3).map(s => R(x(s), 90, 44, 28, 'f-yellow') + T(x(s) + 54, 109, '4.2 ms', 'd-small d-text')).join('')}
          ${T(12, 154, 'only transform', 'd-text')}${tick.slice(0, 3).map(s => R(x(s), 136, 35, 28, 'f-green') + T(x(s) + 54, 155, '3.4 ms', 'd-small d-text')).join('')}
          ${T(12, 200, 'CSS animation', 'd-text')}${T(x(25), 200, 'nothing to do on the main thread', 'd-good d-mid')}${T(360, 246, 'the time that is left belongs to taps, typing and other scripts', 'd-dim d-mid')}`; })()
      },
      {
        id: 'order', viewBox: '0 0 720 236', title: 'The same work in another order',
        desc: 'Two rows for three lanterns. In the upper row a read and a write alternate, and a layout is needed after each write: read, write, layout, read, write, layout, read, write, layout. In the lower row three reads come first, then three writes, then one single layout.',
        caption: 'The number of reads and writes is **the same**. Only the order decides how many layouts are needed.',
        svg: `${T(12, 26, 'alternating: 3 lanterns, 3 layouts', 'd-bad')}${[0, 1, 2].map(i => B(12 + i * 234, 38, 60, 40, 'f-blue', 'read') + B(78 + i * 234, 38, 60, 40, 'f-yellow', 'write') + B(144 + i * 234, 38, 84, 40, 'f-red', ['layout', 'd-bold'])).join('')}
          ${T(12, 126, 'separated: 3 lanterns, 1 layout', 'd-good')}${[0, 1, 2].map(i => B(12 + i * 66, 138, 60, 40, 'f-blue', 'read') + B(210 + i * 66, 138, 60, 40, 'f-yellow', 'write')).join('')}${B(408, 138, 84, 40, 'f-red', ['layout', 'd-bold'])}${T(508, 163, 'and the script is done', 'd-dim')}${T(360, 216, 'with 120 lanterns: 120 layouts against 1', 'd-text d-mid')}`
      },
      {
        id: 'blocked', viewBox: '0 0 720 250', title: 'One second in which the main thread is busy',
        desc: 'A time axis of one second. The main thread is one long red block. Below, the pictures that reached the screen. An animation of transform goes on evenly, about 53 new pictures. An animation of left shows no new picture until the end. An animation that a script moves in requestAnimationFrame shows none either.',
        caption: 'Counted from pictures that Chrome sent out while a loop blocked the page for one second.',
        svg: `${T(12, 56, 'main thread', 'd-text')}${B(190, 32, 480, 38, 'f-red', ['a loop runs for 1 second', 'd-bold'])}
          ${[['transform', 1], ['left', 0], ['rAF + transform', 0]].map(([n, on], r) => T(12, 112 + r * 44, n, 'd-mono') + (on ? Array.from({ length: 53 }, (_, i) => R(191 + i * 9.05, 94, 5, 26, 'f-green')).join('') : R(182, 94 + r * 44, 5, 26, 'f-orange') + L(`M196 ${107 + r * 44} H664`, ' d-dash') + R(673, 94 + r * 44, 5, 26, 'f-orange'))).join('')}
          ${T(430, 142, 'no new picture', 'd-bad d-small d-mid')}${T(430, 186, 'no new picture', 'd-bad d-small d-mid')}${T(190, 236, '0 s', S)}${T(670, 236, '1 s', S + ' d-end')}`
      },
      {
        id: 'flip', viewBox: '0 0 720 250', title: 'FLIP: change at once, move afterwards',
        desc: 'Four panels, each with the stalls Tea, Corn and Fans in a column. First: Fans is at the bottom, and its place is measured. Last: the list has been sorted, Fans is at the top, and the new place is measured. Invert: a transform puts every stall back to where it was, so nobody sees the change. Play: the transform goes to none, and the stalls glide to their new places.',
        caption: 'The layout changes **once**. What the eye follows is only `transform`.',
        svg: `${[['First', 'measure', ['Tea', 'Corn', 'Fans'], 'f-grey'], ['Last', 'sort, measure again', ['Fans', 'Tea', 'Corn'], 'f-grey'], ['Invert', 'transform puts it back', ['Tea', 'Corn', 'Fans'], 'f-yellow'], ['Play', 'transform to none', ['Fans', 'Tea', 'Corn'], 'f-green']].map(([n, t, ls, c], i) => { const x = 12 + i * 180; return `${T(x + 78, 26, n, 'd-bold d-mid')}${ls.map((l, k) => B(x + 18, 42 + k * 48, 120, 38, l === 'Fans' ? c === 'f-grey' ? 'f-blue' : c : 'f-grey', l)).join('')}${T(x + 78, 212, t, 'd-dim d-small d-mid')}${i < 3 ? A(`M${x + 146} 108 H${x + 188}`) : ''}`; }).join('')}${T(360, 240, 'panels 1 and 3 look the same on the screen', 'd-text d-mid')}`
      }
    ],
    steppers: [{
      id: 'force', viewBox: '0 0 720 170', title: 'One frame of the old script, with three lanterns',
      desc: 'Seven frames. The layout is valid at the start. The script reads the size of the lantern Dumplings, which is free, and writes its new place, which makes the layout out of date. Reading the lantern Tea forces the first layout. This repeats with Corn. At the end the browser needs one more layout for the picture. The last frame shows the repaired version: three writes of transform and no layout.',
      svg: `<g class="step-frame" data-caption="Step 1: a new frame begins. Nothing has changed since the last picture, so the browser knows the size and the place of everything.">${fr('the frame begins', [g, g, g], ok, 0, 'the answers from the last picture are still right')}</g>
        <g class="step-frame" data-caption="Step 2: the script asks for the height of the first lantern. The answer is ready, and the read costs almost nothing.">${fr('Dumplings: read offsetHeight', [['f-blue', 'read'], g, g], ok, 0, 'free: the browser only looks it up', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: the script writes top. The browser does not calculate anything yet. It only makes a note that the layout is out of date. This is clever, because more changes may follow.">${fr('Dumplings: write top', [['f-yellow', 'write'], g, g], old, 0, 'cheap as well: only a note')}</g>
        <g class="step-frame" data-caption="Step 4: the script asks for the height of the second lantern. The browser may not give an old answer. So it stops the script, calculates the layout of the page, and then replies. This is a forced layout.">${fr('Tea: read offsetHeight', [g, ['f-red', 'read'], g], ok, 1, 'forced: the script waits for a whole layout', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: Tea is written, and the layout is out of date again. The read of the third lantern forces the second layout. The height of Corn has not changed at all, but the browser cannot know this in advance.">${fr('Tea: write, then Corn: read', [g, ['f-yellow', 'write'], ['f-red', 'read']], ok, 2, 'the same question, the same answer, a new calculation', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: Corn is written, and the script ends. Now the browser does the layout that it needs for the picture anyway. Three lanterns, three layouts. With 120 lanterns it is 120.">${fr('Corn: write, end of the script', [g, g, ['f-yellow', 'write']], ok, 3, 'only this last layout was needed', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: the repaired script. The heights were read once, when the page was built. In the frame it only writes transform, which does not make the layout out of date. No layout at all.">${fr('after the repair: three writes of transform', [['f-green', 'write'], ['f-green', 'write'], ['f-green', 'write']], ok, 0, 'nothing to calculate, nothing to wait for', 'd-good')}</g>`
    }],
    bigPicture: [
      'Everything that you see on a page has gone through the same steps. JavaScript changes something, or a CSS animation does. Then come **style**, **layout**, **paint** and **composite**. The guide on how a browser loads a page shows them for the first picture. Here we look at all the pictures after it.',
      { figure: 'steps' },
      'The browser is lazy in a good sense. It repeats only the steps that a change really needs, and it waits with them until the script has finished. Two habits take this laziness away: animating a property that needs layout, and **asking for sizes at the wrong moment**.'
    ],
    stepsIntro: ['The page is `market.example`. Linh has built it, and Kofi, who sells tea there, reports the jerking lanterns. All numbers were measured with Chrome 159 in a window of 390 by 800 pixels, with the processor slowed down **six times** unless something else is said.'],
    steps: [
      {
        title: 'see where a change enters',
        body: [
          'Lists of "expensive" and "cheap" properties get old. This one was made by changing a single lantern and reading the trace that Chrome recorded.',
          { table: { title: 'One property of one lantern changes (Chrome 159)', head: ['Property', 'Layout', 'Paint', 'New pixels'], rows: [['`width`, `padding`, `font-size`', 'yes', 'yes', 'yes'], ['`top`, `left`', 'yes', 'yes', 'yes'], ['`top`, lantern on its own layer', 'yes', 'no', 'no'], ['`color`, `background-color`, `box-shadow`, `border-radius`', 'no', 'yes', 'yes'], ['`transform`, `opacity`, `filter`', 'no', 'no', 'yes'], ['the same three on their own layer', 'no', 'no', 'no']], note: 'Style and composite are needed in every row. "New pixels" means that raster work was recorded.' } },
          'One row surprises people. A `transform` without its own layer is **not** free: the lantern and what lies under it have to be drawn again.',
          'One trap: the **first** step from `transform: none` to a value did cause one layout, and so did the first step away from `opacity: 1`. The element then becomes a stacking context. After that, no more layouts followed.'
        ]
      },
      {
        title: 'find the layouts that nobody ordered',
        body: [
          'For one lantern after the other, the old script works out its room, the height of the field minus the height of the lantern, and writes `top`.',
          { stepper: 'force' },
          'This is a **forced synchronous layout**. One of them is fine: a tooltip that measures itself needs exactly one. Alternating in a loop is what hurts. This is **layout thrashing**.',
          { table: { title: 'What makes the browser calculate, right after a size was written?', head: ['Read', 'Result'], rows: [['`offsetHeight`, `clientWidth`, `scrollTop`, `getBoundingClientRect()`', 'layout'], ['`getComputedStyle(el).height`, `innerText`, `scrollY`, `elementFromPoint()`', 'layout'], ['`scrollIntoView()`, `focus()` on another element', 'layout'], ['`getComputedStyle(el).color`', 'only style'], ['`textContent`, `el.style.top`, `matchMedia()`', 'nothing'], ['`innerWidth`', 'nothing on a computer, layout on a page for phones']], note: 'Tried 20 times each in Chrome 159. If only a colour or a `transform` was written before, the first two rows cost a style calculation and no layout.' } },
          '`innerText` and `scrollY` do not look like measuring, and they often hide in a library.'
        ]
      },
      {
        title: 'read first, then write',
        body: [
          { figure: 'order' },
          'The smallest repair changes only the order: first a loop that reads all heights, then one that writes all places. The layouts fell from 120 to 1 per frame, and the main thread worked 4.2 ms instead of 26.',
          'But why read in each frame at all? The heights change only if the text or the window changes. A `ResizeObserver` reports exactly this. It is called **after** the layout, so reading sizes in it costs nothing extra. And if the script writes `transform` instead of `top`, the last layout goes too.',
          { figure: 'budget' },
          '`requestAnimationFrame` alone is not the solution. It runs your code once per frame, at the right moment. The old script was **already** in one. What helps is a rule for the whole page: read at the beginning of the frame, write at the end.',
          'Do not count frames, either. A screen with 120 hertz calls you twice as often and gives you 8.3 ms instead of 16.7, minus the work of the browser itself. A lantern that moves "2 pixels per call" is twice as fast there. So `share()` uses the **time** that the callback receives.'
        ]
      },
      {
        title: 'leave the main thread',
        body: [
          'The third version has no script. A CSS animation goes from the top to the bottom of the field. The percentage in `translateY(…)` refers to the lantern itself, and `100cqh` is the height of the field. So `100cqh - 100%` is the free room, and nobody has to measure anything.',
          'Once the animation runs, the **compositor thread** moves the finished layers alone. The main thread worked less than 3 ms per second for all 120 lanterns. With the repaired script it was about 200.',
          { figure: 'blocked' },
          'This is the real reason for "animate `transform` and `opacity`". They go on while a script or an advertisement keeps the main thread busy. In Chrome 159, `background-color` and `clip-path` went on as well, which older articles deny. An animated `blur()` did not, and nor did `box-shadow`.',
          { callout: { kind: 'warn', paras: ['One wrong property spoils the others. With `transform` and `left` in **the same** `@keyframes`, everything stood still in the blocked second. With two separate animations on the element, the transform went on. And the **start** always needs the main thread: a transition that was triggered during the blocked second began only after it.'] } },
          'The same holds for movement that follows the scroll position. A `scroll` listener runs on the main thread, and in the blocked page its lantern stood still while the page scrolled on. With `animation-timeline: scroll()` and `transform`, it moved along. All large browsers can do this since Firefox 159 (October 2026). Put it behind `@supports` for older versions.'
        ]
      },
      {
        title: 'change a size without moving the neighbours',
        body: [
          'A tap on a stall opens its menu. Here a size really changes. Each way was tried with a transition of 300 ms.',
          { table: { title: 'Opening a menu', head: ['Way', 'Layouts', 'What else to know'], rows: [['`height: 0` to `120px`', '18', 'you have to know the height'], ['`grid-template-rows: 0fr` to `1fr`', '18', 'finds the height itself'], ['`height: auto` with `interpolate-size`', '20', 'Chrome and Edge only, since version 129'], ['`transform: scaleY()`', '1', 'squeezes the text, the room is taken at once'], ['`clip-path: inset()`', '0', 'uncovers cleanly, the room is taken at once']], note: 'The transition lasts about 18 frames. So the first three ways need one layout per frame.' } },
          'The grid is often praised as "without layout". It is only **convenient**. One layout per frame is fine if the page below is not huge. For a menu that lies above the page, take `clip-path`.',
          { figure: 'flip' },
          'If stalls change places, use **FLIP**. Measure where they are. Change the list. Measure again. Then give each stall a `transform` that puts it back, and animate this to `none`. This forces exactly one layout, for 3 stalls or for 40.'
        ]
      },
      {
        title: 'make layouts smaller, and layers few',
        body: [
          'If a layout is needed, its size matters. Above the field hangs a sign, "Now playing: drums", whose text size changes. On a test page with 400 stalls this took 1.57 ms, although nothing else moved. With `contain: strict` on the box of the sign it took 0.15 ms: Chrome started at the sign and looked at 3 objects instead of the whole page.',
          '`strict` includes `size`: the box no longer grows with its content, and without a height it collapses. If you do not know the size, `contain: layout` helped nearly as much here (0.27 ms).',
          '`content-visibility: auto` goes further. It skips what is far outside the window. When the width of all 400 stalls changed, the layout took 1.4 instead of 8.6 ms. `contain-intrinsic-size` gives the skipped stalls a height, so that the scrollbar does not jump. All large browsers have it since September 2025.',
          'And `will-change: transform`? It gives the lantern its own layer **before** the movement begins. A running animation gets one anyway. With all 120 lanterns animated, Chrome used 10.3 instead of 4.9 MB for surfaces on a screen with ratio 3. Written on `*`, it gave the page 481 layers, and moving **one** lantern cost 2.9 instead of 1.5 ms per frame. Set it shortly before a movement and take it away afterwards.'
        ]
      },
      {
        title: 'find it, and keep it away',
        body: [
          'Open the **Performance** panel, set the CPU to a slowdown, record two seconds, and stop. In the track "Main", look for a wide block with your function and a comb of small "Recalculate style" and "Layout" blocks **below** it. A layout under a function is a forced one.',
          'In the sidebar, the insight **Forced reflow** names the function. The track **Animations** marks every animation with a red triangle that the compositor could not take over. In the tab **Rendering**, "Paint flashing" shows repainted areas in green.',
          { callout: { kind: 'version', paras: ['These are the names in the documentation at the end of 2026. The small steps "Pre-paint", "Layerize" and "Commit" stand between layout and composite.'] } },
          'For real visitors there is the **long animation frames** API. An entry of the type `long-animation-frame` lists the scripts of a slow frame, each with `forcedStyleAndLayoutDuration`. With a slowdown of twenty times it reported `driftBefore`: 76.5 of 76.6 ms were forced. Only Chrome and Edge have it, since version 123.',
          'The best guard is a test. Chrome counts its layouts, and Playwright can read the counter. The old page needed 3,600 in 30 frames.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order for the interview' },
      { ordered: ['Record it, with a slowed processor.', 'A layout below a function? Read first, then write.', 'The same read in every frame? Measure once and observe.', 'An animation that needs layout? Take `transform`, or FLIP.', 'Can CSS do it alone? Then the main thread is free.', 'Is a layout still needed? Make it smaller with containment.', 'Write a test that counts layouts.'] }
    ],
    staffIntro: 'A senior answer adds four points: the limits of the tools, movement and people, containment as a contract, and when to stop.',
    staffPoints: [
      { title: 'Know when the tools are silent', body: [
        'The old script needs 26 ms per frame. That is visible jank. But the insight "Forced reflow" appears only if the forced work in one task adds up to **30 ms** or more, and a long animation frame starts at **50 ms**. With the slowdown of six, the API did not report one single entry for a page that lost a third of its pictures.',
        { callout: { kind: 'staff', paras: ['So "no insight" does not mean "no thrashing". I count layouts per frame. This number is 120 on a fast laptop too, where the page still ran at 60 pictures a second.'] } }
      ] },
      { title: 'Ask whether it has to move', body: [
        'Large movement makes some people dizzy or sick. They set "reduce motion" in their system, and the page can read this with `prefers-reduced-motion`. In the CSS of the market, the animation exists **only** inside `no-preference`. Whoever asks for less gets still lanterns.',
        'Movement that runs by itself for longer than five seconds beside other content needs a way to pause it, says WCAG 2.2 (criterion 2.2.2, level A). So the page needs a button "Stop".'
      ] },
      { title: 'Containment is a contract', body: [
        'Whoever sets `contain: strict` promises that nothing sticks out. Three months later somebody adds a tooltip to the sign, and it is cut off.',
        { callout: { kind: 'staff', paras: ['I would put containment into shared components, with a comment that says why. `contain: layout paint` on each stall did nothing for a change that concerned all stalls.'] } }
      ] },
      { title: 'Stop when it is good', body: [
        'The step from 26 to 4.2 ms changed two lines. From 4.2 to 3.4 it took an observer. CSS needs no script. But if the lanterns had to follow a finger, a script would be right, and 3.4 ms would be good enough.',
        'So I decide by the budget and not by a rule. On a screen with 120 hertz, 3.4 of 8.3 ms is a lot.'
      ] }
    ],
    walks: [
      { label: 'drift.js: before and after', lang: 'js', code: `// drift.js: the lanterns float between the top and the bottom of the field
const field = document.querySelector('#field');
const lanterns = [...field.querySelectorAll('.lantern')];
const share = (i, now) => (Math.sin(now / 900 + i) + 1) / 2;   // 0 at the top, 1 at the bottom

// Before: read, write, read, write. Each read asks for a page that the last write has spoiled.
function driftBefore(now) {
  lanterns.forEach((el, i) => {
    const room = field.clientHeight - el.offsetHeight;         // read
    el.style.top = share(i, now) * room + 'px';                // write
  });
  requestAnimationFrame(driftBefore);
}

// After: read only when a size has changed, and write only transform.
let rooms = [];
function measure() {
  const height = field.clientHeight;
  rooms = lanterns.map(el => height - el.offsetHeight);
}
function driftAfter(now) {
  lanterns.forEach((el, i) => {
    el.style.transform = \`translateY(\${share(i, now) * rooms[i]}px)\`;
  });
  requestAnimationFrame(driftAfter);
}
function start() {
  const sizes = new ResizeObserver(measure);
  [field, ...lanterns].forEach(el => sizes.observe(el));
  measure();
  requestAnimationFrame(driftAfter);
}`,
        notes: [
          'In `driftBefore` the mistake is not in one line but between two rounds: the write of one lantern spoils the read of the next.',
          '`measure` reads everything in one go. The `ResizeObserver` calls it again when a lantern or the field changes its size. With larger text, the lanterns still stopped exactly at the lower edge.',
          '`share` turns the time into a number between 0 and 1. So the lanterns are equally fast on 60 and on 120 hertz.',
          'Writing `transform` never changes a size, so the observer is not called by its own work.'
        ] },
      { label: 'lanterns.css: without a script', lang: 'css', code: `/* lanterns.css: no script at all, and the compositor does the moving */
#field { position: relative; height: 480px; overflow: hidden; container-type: size; }
.lantern { position: absolute; top: 0; }

@media (prefers-reduced-motion: no-preference) {
  .lantern {
    animation: float 2.8s ease-in-out infinite alternate;
    animation-delay: calc(var(--i) * -0.45s);
  }
}
@keyframes float {
  from { transform: translateY(0); }
  to { transform: translateY(calc(100cqh - 100%)); }
}

/* the menu of a stall opens to its natural height */
.menu { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 200ms; }
.menu.is-open { grid-template-rows: 1fr; }
.menu > div { overflow: hidden; min-height: 0; visibility: hidden; transition: visibility 200ms; }
.menu.is-open > div { visibility: visible; }

/* stalls far below the window are not laid out and not painted */
.stall { content-visibility: auto; contain-intrinsic-size: auto 160px; }`,
        notes: [
          '`container-type: size` makes the field the measure for `100cqh`. The field needs a height of its own for this.',
          'The negative delay lets each lantern start in the middle of its way. The HTML gives each one its number: `style="--i:7"`.',
          'The menu closes with `visibility: hidden`. Without it, links in the closed menu could still be reached with the Tab key.',
          '`contain-intrinsic-size: auto 160px` means: guess 160 pixels at first, and then remember the real height.'
        ] },
      { label: 'flip.js: stalls glide to their new places', lang: 'js', code: `// flip.js: First, Last, Invert, Play
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function flip(items, change) {
  if (calm.matches) return change();
  const first = items.map(el => el.getBoundingClientRect());   // where they are, even in mid-flight
  for (const el of items) {
    for (const a of el.getAnimations()) if (a.id === 'flip') a.cancel();
  }
  change();                                                    // the only write that moves anything
  const last = items.map(el => el.getBoundingClientRect());    // one forced layout for all
  items.forEach((el, i) => {
    if (!el.isConnected) return;
    const x = first[i].left - last[i].left, y = first[i].top - last[i].top;
    if (!x && !y) return;
    el.animate(
      [{ transform: \`translate(\${x}px, \${y}px)\` }, { transform: 'none' }],
      { id: 'flip', duration: 250, easing: 'ease-out' }
    );
  });
}`,
        notes: [
          'Use it like this: `flip([...list.children], () => sortStalls("open now"))`.',
          'The first round of reading includes a movement that is still running. So a second sorting starts from where the stalls **are**. Then the old animation is cancelled, because it would falsify the second round.',
          'For 40 stalls, Chrome counted two layouts: the forced one and the one for the picture.',
          'Whoever wants less motion gets the new order at once. A removed stall is skipped.'
        ] },
      { label: 'layouts.test.mjs: the guard', lang: 'js', code: `// layouts.test.mjs: fails as soon as somebody reads and writes in turn again
import { test, expect } from '@playwright/test';

const FRAMES = 30;

test('the lanterns need at most one layout per frame', async ({ page }) => {
  await page.goto(process.env.MARKET_URL ?? 'http://localhost:3000/market');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  const read = async name =>
    (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name === name).value;

  await page.evaluate(() => document.fonts.ready);
  const before = await read('LayoutCount');
  const seen = await page.evaluate(n => new Promise(done => {
    const top = () => document.querySelector('.lantern').getBoundingClientRect().top;
    const places = new Set();
    requestAnimationFrame(function step() {
      places.add(top());
      if (--n) requestAnimationFrame(step); else done(places.size);
    });
  }), FRAMES);
  const layouts = await read('LayoutCount') - before;

  expect(seen).toBeGreaterThan(FRAMES / 2);          // they really move
  expect(layouts).toBeLessThanOrEqual(FRAMES + 5);   // one per frame, and a small reserve
});`,
        notes: [
          'It was run with Playwright 1.66 and Chrome 159. The old page failed with 3,600 layouts instead of at most 35. The other three versions passed.',
          'A count is better than a time here. It is the same on a fast laptop and on a tired build server.',
          'The first check catches the cheapest way to pass: lanterns that no longer move.',
          'The test itself reads a position in each frame. So the limit is not zero. The counter exists only in browsers built on Chromium.'
        ] }
    ],
    demos: [
      {
        title: 'Thrash your own browser',
        intro: 'These lanterns are real elements, and the times are measured on your device. Choose how many there are, and let the three ways run.',
        markup: `<div class="demo-controls"><label>Number of lanterns <select class="rt-n"><option>30</option><option selected>120</option><option>400</option></select></label><button type="button" class="rt-run">Move them 10 times in each way</button></div>
          <div class="demo-stage"><div class="rt-field" aria-hidden="true"></div><table><thead><tr><th scope="col">Way</th><th scope="col">Layouts forced by reading, per move</th><th scope="col">Time of the script, per move</th></tr></thead><tbody class="rt-rows"></tbody></table></div><p class="demo-readout rt-read" aria-live="polite"></p>`,
        css: '.rt-field{position:relative;height:110px;overflow:hidden;border-radius:8px;background:#1b2440;margin-bottom:10px}.rt-l{position:absolute;top:0;width:26px;padding:3px 0;border-radius:6px;background:#fb923c;color:#1a1206;font-size:10px;text-align:center}:root[data-theme="light"] .rt-field{background:#dbe4ff}',
        js(root, G) {
          const $ = s => root.querySelector(s), field = $('.rt-field'); let els = [], turn = 0;
          const build = () => { els = Array.from({ length: +$('.rt-n').value }, (_, i) => G.el('div', { class: 'rt-l', style: 'left:' + (i % 20) * 5 + '%;transform:translateY(' + (Math.sin(i) + 1) * 42 + 'px)' }, String(i + 1))); G.put(field, els); G.put($('.rt-rows')); G.put($('.rt-read'), els.length + ' lanterns are ready.'); };
          // Each way returns how many reads came right after a write that made the layout out of date.
          const place = (i, room) => (Math.sin(turn + i) + 1) / 2 * room;
          const ways = [
            ['read, write top, read, …', () => { let old = false, forced = 0; els.forEach((el, i) => { if (old) forced++; const room = field.clientHeight - el.offsetHeight; el.style.top = place(i, room) + 'px'; old = true; }); return forced; }],
            ['all reads, then write top', () => { const h = field.clientHeight, rooms = els.map(el => h - el.offsetHeight); els.forEach((el, i) => { el.style.top = place(i, rooms[i]) + 'px'; }); return 0; }],
            ['all reads, then write transform', () => { const h = field.clientHeight, rooms = els.map(el => h - el.offsetHeight); els.forEach((el, i) => { el.style.transform = 'translateY(' + place(i, rooms[i]) + 'px)'; }); return 0; }]
          ];
          function run() {
            const out = ways.map(([name, move]) => {
              els.forEach(el => { el.style.top = '0px'; el.style.transform = 'translateY(0px)'; }); let sum = 0, forced = 0;
              for (let k = 0; k < 10; k++) { turn += 0.7; field.getBoundingClientRect(); const t = performance.now(); forced = move(); sum += performance.now() - t; }
              return [name, forced, sum / 10];
            });
            G.put($('.rt-rows'), out.map(([n, f, ms]) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', {}, String(f)), G.el('td', {}, ms.toFixed(2) + ' ms'))));
            const a = out[0][2], b = Math.max(out[1][2], 0.01);
            G.put($('.rt-read'), 'With ' + els.length + ' lanterns, alternating took ' + a.toFixed(2) + ' ms per move' + (a > b * 1.5 ? ', about ' + Math.round(a / b) + ' times as long as reading first.' : '. On this device the difference is small. Try more lanterns.'));
          }
          $('.rt-n').addEventListener('change', build); $('.rt-run').addEventListener('click', run); build();
        },
        read: 'The times contain only the script. In the second way one layout still follows, for the picture. In the third there is none. With 400 lanterns the gap grows: more layouts, **and** more to calculate in each.'
      },
      {
        title: 'Block the page for one second',
        intro: 'Two lanterns glide to and fro. The upper one always uses a `transform` animation. Choose how the lower one moves or changes, make a guess, and then block the main thread.',
        markup: `<div class="demo-controls"><label>Lower lantern <select class="bk-how"><option value="left">animation of left</option><option value="both">transform and box-shadow in one animation</option><option value="bg">animation of the background colour</option><option value="raf">transform, set by a script in each frame</option></select></label><button type="button" class="bk-go" aria-pressed="false">Move the lanterns</button><button type="button" class="bk-block">Block for one second</button></div>
          <div class="demo-stage"><div class="bk-track" aria-hidden="true"><div class="bk-l">transform</div></div><div class="bk-track" aria-hidden="true"><div class="bk-l bk-low">left</div></div></div><p class="demo-readout bk-read" aria-live="polite"></p>`,
        css: '.bk-track{position:relative;height:44px;border-radius:8px;background:#1b2440;margin:6px 0;overflow:hidden}.bk-l{position:absolute;left:0;top:6px;width:120px;padding:5px 0;border-radius:8px;background:#fb923c;color:#1a1206;text-align:center;font-size:13px}:root[data-theme="light"] .bk-track{background:#dbe4ff}',
        js(root, G) {
          const $ = s => root.querySelector(s), [up, low] = root.querySelectorAll('.bk-l'); let on = false, raf = 0, anims = [];
          const words = { left: 'left', both: 'both', bg: 'colour', raf: 'script' };
          const told = {
            left: 'In Chrome 159 the lower lantern stands still, because left needs a layout for every picture.',
            both: 'In Chrome 159 the lower lantern stands still. The shadow has to be painted, and it takes the transform down with it.',
            bg: 'In Chrome 159 the colour goes on changing. Older articles say that it cannot.',
            raf: 'The lower lantern stands still in every browser: the script that moves it cannot run while another one does.'
          };
          function stop() { anims.forEach(a => a.cancel()); anims = []; cancelAnimationFrame(raf); low.style.transform = ''; }
          function start() {
            stop(); const how = $('.bk-how').value, w = Math.max(0, up.parentNode.clientWidth - up.offsetWidth), t = { duration: 1600, iterations: Infinity, direction: 'alternate' };
            anims.push(up.animate({ transform: ['translateX(0px)', 'translateX(' + w + 'px)'] }, t));
            if (how === 'left') anims.push(low.animate({ left: ['0px', w + 'px'] }, t));
            if (how === 'both') anims.push(low.animate({ transform: ['translateX(0px)', 'translateX(' + w + 'px)'], boxShadow: ['0 0 0px #fff', '0 0 9px #fff'] }, t));
            if (how === 'bg') anims.push(low.animate({ backgroundColor: ['#fb923c', '#60a5fa'] }, t));
            if (how === 'raf') { const s = performance.now(); (function step(now) { const p = ((now || s) - s) / 1600 % 2; low.style.transform = 'translateX(' + (p > 1 ? 2 - p : p) * w + 'px)'; raf = requestAnimationFrame(step); })(); }
          }
          function show() { on ? start() : stop(); $('.bk-go').setAttribute('aria-pressed', String(on)); G.put(low, words[$('.bk-how').value]); G.put($('.bk-read'), on ? 'Both are running. Now block the page.' : 'Nothing moves yet.'); }
          $('.bk-go').addEventListener('click', () => { on = !on; show(); });
          $('.bk-how').addEventListener('change', show);
          $('.bk-block').addEventListener('click', () => {
            if (!on) { G.put($('.bk-read'), 'Let the lanterns move first.'); return; }
            G.put($('.bk-read'), 'Blocking …');
            setTimeout(() => { const s = performance.now(); while (performance.now() - s < 1000); G.put($('.bk-read'), 'The main thread was busy for one second. ' + told[$('.bk-how').value]); }, 300);
          });
          show();
        },
        read: 'In the blocked second no button answers, but the upper lantern does not notice. The descriptions were tested in Chrome 159. Another browser may differ.'
      }
    ],
    mistakes: [
      { wrong: 'I have put it into `requestAnimationFrame`, so there is no thrashing.', right: 'It only says when the code runs. If reads and writes alternate inside it, every read still forces a layout.' },
      { wrong: '`transform` costs nothing.', right: 'Without its own layer, new pixels are needed. Only a running animation is handled by the compositor alone.' },
      { wrong: 'Animating `grid-template-rows` avoids layout.', right: 'It needs one layout per frame, just like `height`. But you do not have to know the height.' },
      { wrong: '`will-change` on everything makes the page fast.', right: 'Each layer takes memory and has to be arranged in each frame. In the test, 481 layers doubled the work for one moving lantern.' },
      { wrong: 'Reading `offsetHeight` is always slow.', right: 'It is slow only after a write. At the beginning of a frame the answer is ready.' },
      { wrong: 'The panel shows no "Forced reflow", so all is well.', right: 'The insight has a limit of 30 ms. Count the layouts below your function.' },
      { wrong: 'It runs at 60 pictures a second on my laptop, so it is done.', right: 'The old page did too. Slow the processor down, and add the test that counts layouts.' }
    ],
    say: [
      'After a change the browser runs style, layout, paint and composite, and skips what is not needed. Layout, or reflow, calculates sizes and places. Paint writes down how things are drawn. Composite puts layers together, on another thread. So `top` starts at layout, a colour at paint, and a transform on its own layer skips both.',
      'Layout thrashing is a loop that writes a style and then reads a size. The browser would like to wait with the layout until the script has finished. But a read must be answered correctly, so it calculates at once, and the next write makes the result useless. 120 elements give 120 layouts per frame.',
      'I repair it by reading everything first and writing afterwards. Then I ask whether I have to read in every frame at all, and I write transform instead of top. Best of all is a CSS animation of transform: it goes on even while the main thread is busy.',
      'To find it I record in the Performance panel with a slowed processor and look for layouts below a function. In the field I use long animation frames with their forced layout time. And I add a test that counts layouts per frame.'
    ],
    follow: [
      ['Is a forced layout always a mistake?', 'No. One forced layout per interaction is normal, and FLIP does it on purpose. It becomes a mistake when the number grows with the number of elements, or when it happens in every frame. On a very large page even one can be too long, and then I make it smaller with containment.'],
      ['Why not animate everything with `transform`, sizes as well?', 'A scale squeezes the text, the border and the rounded corners, and the neighbours do not move. For a menu I would rather uncover it with `clip-path`, or accept one layout per frame.'],
      ['What does this have to do with INP?', 'INP measures the time from an input to the next picture. If an animation keeps the main thread busy, every tap waits for it. A forced layout inside a click handler counts as well. So thrashing in a decoration makes a button slow that has nothing to do with it.'],
      ['How do you get this right in React?', 'Reads belong in `useLayoutEffect`, before the picture. The danger is that 40 components each measure and then set a style directly. That is a thrashing loop, although nobody has written a loop. If they only set state, React collects the updates. For lists I measure in the parent, once for all.'],
      ['Is there an API for this today?', 'View transitions do something similar. The browser takes a picture of the old state and moves to the new one. That is less code, also between two pages. But it works with pictures of the elements, and a second change cuts the first one short. For a list that is sorted often and quickly, I would still take FLIP.']
    ],
    quiz: [
      ['A loop sets `el.style.color` and then reads `el.offsetWidth`, for 50 elements. How many layouts?', 'None in the loop. A colour does not make the layout out of date. But 50 style calculations are forced.'],
      ['`el.style.width = "50px"; el.style.height = "20px"; const w = el.offsetWidth;` How many forced layouts?', 'One. Two writes in a row are only noted. The read forces a single layout for both.'],
      ['A drawer slides in with `left` and jerks while data loads. Why is `transform` the better choice twice?', 'It needs no layout per frame, and a running animation of `transform` goes on while the main thread reads the data.'],
      ['The keyframes contain `transform` and `box-shadow`. What happens to the movement when the main thread is blocked?', 'In Chrome 159 it stops, because the whole animation then runs on the main thread. Split it into two animations.'],
      ['Your callback adds 2 pixels per frame. What happens on a phone with 120 hertz?', 'The movement is twice as fast. Work out the position from the time that the callback receives.'],
      ['You set `contain: strict` on a card, and the card disappears. Why?', '`strict` includes `size`, so the content no longer gives the card a height. Set a height, or use `contain: content`.'],
      ['The API for long animation frames reports nothing, and Kofi still sees jerking. Is the report wrong?', 'No. It starts at 50 ms. Frames of 26 ms are below that and still too long for 60 pictures a second.']
    ],
    takeaways: [
      'Layout and reflow are the same: sizes and places are calculated again.',
      'A change is cheap if it skips steps: a colour skips layout, a `transform` on its own layer skips paint too.',
      'A read after a write forces a layout. Alternating in a loop is thrashing.',
      'Read everything first, then write. Better still, do not read in every frame.',
      '`requestAnimationFrame` sets the moment, not the order.',
      'Running animations of `transform` and `opacity` go on while the main thread is blocked.',
      'Containment makes a layout smaller. `will-change` everywhere makes every frame more expensive.',
      'Count layouts per frame: it is the one number that does not depend on the machine.'
    ],
    related: ['uselayouteffect-tooltip-flicker', 'inp-5000-filter-optimization', 'catalog-5000-dom-gpu-heap', 'critical-rendering-path', 'gpu-layers-will-change-containment'],
    staff: [
      'The tools have limits: 30 ms for the insight, 50 ms for long animation frames. Count layouts instead.',
      'Animate only inside `prefers-reduced-motion: no-preference`, and offer a way to stop endless movement.',
      'Containment is a contract. Put it into shared components, and measure whether it helps.',
      'Decide by the budget of the frame.'
    ],
    sources: [
      ['web.dev: Rendering performance', 'https://web.dev/articles/rendering-performance'],
      ['web.dev: Avoid large, complex layouts and layout thrashing', 'https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing'],
      ['Chrome for Developers: Forced reflow (performance insight)', 'https://developer.chrome.com/docs/performance/insights/forced-reflow'],
      ['Chrome for Developers: Performance panel, features reference', 'https://developer.chrome.com/docs/devtools/performance/reference'],
      ['Chrome for Developers: Long Animation Frames API', 'https://developer.chrome.com/docs/web-platform/long-animation-frames'],
      ['MDN: will-change', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change'],
      ['web.dev: content-visibility', 'https://web.dev/articles/content-visibility'],
      ['Web Platform Status: scroll-driven animations', 'https://webstatus.dev/features/scroll-driven-animations'],
      ['W3C: Understanding 2.2.2 Pause, Stop, Hide', 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html']
    ],
    portal: {
      good: [
        'Style, layout (reflow), paint, composite: a change is cheap if it skips steps. `top` needs layout, a colour only paint, a running `transform` animation only the compositor, which goes on while the main thread is blocked.',
        'Layout thrashing is reading a size right after writing a style, in a loop. Read everything first, then write, or measure once with a `ResizeObserver`. Count layouts per frame in a test.'
      ],
      code: { lang: 'js', tags: ['css', 'performance', 'layout thrashing'], src: "const rooms = lanterns.map(el => field.clientHeight - el.offsetHeight); // all reads\nlanterns.forEach((el, i) => {                                          // then all writes\n  el.style.transform = `translateY(${share(i, now) * rooms[i]}px)`;\n});" }
    }
  });
})();
