(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the page with its menu, and three facts: will-change, own layer, memory.
  const fr = (x, hint, layer, mem, note, k = 'd-dim') => `${B(12, 14, 250, 132, 'f-none', ['', R])}${T(200, 36, 'page', S)}${[0, 1, 2].map(i => L(`M150 ${60 + i * 24} H244`)).join('')}<rect class="${layer[1]}" x="${x}" y="14" width="110" height="132" rx="6"/>${x > -60 ? T((Math.max(x, 12) + x + 110) / 2, 84, 'menu', 'd-bold d-small d-mid') : ''}${[['will-change', hint], ['layer of its own', layer], ['memory for it', mem]].map(([t, v], i) => `${T(300 + i * 140 + 62, 44, t, S + ' d-mid')}${B(300 + i * 140, 56, 124, 48, v[1], [v[0], 'd-bold d-small'])}`).join('')}${T(500, 140, note, k + ' d-mid')}`;

  registerGuide('gpu-layers-will-change-containment', {
    schema: 2,
    id: 'gpu-layers-will-change-containment', track: 'css', order: 15, level: 'Hard',
    title: 'GPU layers, will-change misuse, and CSS containment',
    concepts: ['css', 'performance', 'compositing', 'will-change', 'contain', 'content-visibility'],
    verified: '2026-12-25',
    goal: 'A page with 200 cards scrolls badly on a phone. Somebody has read that `will-change: transform` makes things fast, and puts it on every card. Now the page needs nearly a gigabyte of memory for its pictures, and the browser closes the tab. By the end of this guide you will be able to say what a layer is and what it costs, use `will-change` for the right thing at the right moment, and use containment, the better tool for long pages: it lets the browser skip the work instead of storing more of it.',
    question: ['GPU layers, `will-change` misuse, and CSS containment: what helps, what hurts, and why?'],
    ask: [
      'What is a **compositor layer**, and why does it make some animations smooth?',
      'Why can `will-change: transform` on many elements make a page **slower**?',
      'What does `contain` **promise** to the browser, and what does it get for it?',
      'What does `content-visibility: auto` do, and what is its **catch**?'
    ],
    plain: 'The browser has to draw the page again and again. How can you help it to do less? By keeping finished pictures and only moving them, or by telling it what it does not need to look at?',
    expects: [
      'That you keep **two costs** apart: the moving of a picture, and the work inside a part of the page.',
      'That you can calculate the memory of a layer: width x height x 4 bytes, times the density of the screen **twice**.',
      'That you call `will-change` a **hint** that is set for a short time.',
      'That you name the side effects: a new stacking context, and `fixed` elements that are no longer fixed.',
      'That you **measure** before and after, on a slow phone.'
    ],
    words: [
      ['Layout', 'The browser calculates the position and size of every box.'],
      ['Paint', 'It writes a list of what has to be drawn: this colour here, this text there.'],
      ['Raster', 'It turns this list into real pixels.'],
      ['Composite', 'It puts finished pictures on top of each other and shows them. Mostly the work of the graphics chip.'],
      ['Layer', 'A part of the page with a picture of its own, which can be moved and faded without drawing it again.'],
      ['Main thread', 'The one worker who does JavaScript, styles, layout and paint. If it is busy, everything else waits.'],
      ['Compositor', 'A second worker, who moves layers. It can go on while the main thread is busy.'],
      ['`will-change`', 'A hint: this property of the element will change soon.'],
      ['Device pixel ratio', 'How many real pixels stand side by side for one CSS pixel. On many phones, 3.'],
      ['Stacking context', 'A group of elements that is sorted from front to back as one.'],
      ['Containment', 'A promise with `contain`: what happens in this box stays in this box.'],
      ['`content-visibility: auto`', 'The browser may skip the inside of the box while it is far from the window.'],
      ['`contain-intrinsic-size`', 'The size to be used for a box whose inside has not been looked at.'],
      ['Jank', 'Visible jerking, because a frame was not ready in time.']
    ],
    prereqs: [['reflow-repaint-composite', 'layout, paint and composite'], ['z-index-stacking-contexts', 'stacking contexts'], ['core-web-vitals-lcp-inp-cls', 'how speed is measured']],
    analogy: {
      title: 'glass plates in the butterfly house',
      paras: [
        'In the butterfly house, Priti paints the big wall picture for the entrance. If a butterfly should fly across it, she does not paint the wall again for every step. She paints the butterfly on a plate of glass and moves the plate. One plate is wonderful. But somebody had the idea of using a plate of glass for every leaf. Now 200 plates are leaning against the wall, nobody can carry them, and the floor is creaking.',
        'There is another way to save work. The house has rooms with doors. If Priti changes the plants in one room, she does not have to check whether the other rooms are still right. And rooms that no visitor can see at the moment, she does not tidy at all. That is containment: not more plates, but doors.'
      ]
    },
    figures: [
      {
        id: 'steps', viewBox: '0 0 720 224', title: 'What has to be done again?',
        desc: 'Four steps: layout, paint, raster, composite. If the width or left changes, all four are needed. If only the colour changes, paint, raster and composite. If transform or opacity of an element with its own layer changes, only composite.',
        caption: 'The further to the **right** you begin, the cheaper it is. And only the last step can go on while JavaScript is running.',
        svg: `${['layout', 'paint', 'raster', 'composite'].map((t, i) => T(262 + i * 126, 24, t, 'd-bold d-small d-mid')).join('')}${[['width, left, top', 0, 'f-red'], ['background colour', 1, 'f-orange'], ['transform, opacity', 3, 'f-green']].map(([n, from, k], r) => `${T(14, 66 + r * 54, n, M)}${[0, 1, 2, 3].map(i => `${B(206 + i * 126, 42 + r * 54, 112, 40, i < from ? 'f-none' : k, [i < from ? 'not needed' : 'again', i < from ? S : R])}`).join('')}`).join('')}${T(640, 212, 'on a worker of its own', 'd-good d-small d-mid')}${T(388, 212, 'on the main thread, or waits for it', S + ' d-mid')}`
      },
      {
        id: 'memory', viewBox: '0 0 720 236', title: 'What a layer weighs',
        desc: 'A card of 320 by 400 CSS pixels on a phone with device pixel ratio 3 is 960 by 1200 real pixels, times 4 bytes, 4.6 megabytes. A menu of 320 by 844: 9.7 megabytes. 200 cards: 922 megabytes. For comparison the whole window of the phone: 11.8 megabytes.',
        caption: 'One menu costs less than the window itself. 200 cards cost as much as **78 windows**.',
        svg: `${B(12, 22, 150, 76, 'f-blue', ['card', 'd-bold d-small'], ['320 x 400 px', R])}${A('M162 60 H206')}${T(184, 50, 'x 3', S + ' d-mid')}${B(210, 22, 170, 76, 'f-blue', ['960 x 1200', 'd-bold d-small'], ['real pixels', R])}${A('M380 60 H424')}${T(402, 50, 'x 4', S + ' d-mid')}${B(428, 22, 130, 76, 'f-yellow', ['4.6 MB', 'd-bold'], ['4 bytes each', S])}
          ${[['the window of the phone', 11.8, 'f-grey'], ['the menu, 320 x 844', 9.7, 'f-green'], ['200 cards', 922, 'f-red']].map(([n, v, k], i) => `${T(14, 142 + i * 38, n, R)}<rect class="${k}" x="190" y="${122 + i * 38}" width="${Math.max(5, v * .45)}" height="28" rx="6"/>${T(202 + Math.max(5, v * .45), 142 + i * 38, v + ' MB', 'd-bold d-small')}`).join('')}`
      },
      {
        id: 'overlap', viewBox: '0 0 720 232', title: 'One layer brings others with it',
        desc: 'On the left, side view: a badge with will-change has its own layer and lies in the middle of the stack. The text and the button come later in the order and lie on top of it. They cannot stay in the picture of the page below, so they need a layer as well. On the right: the badge is the last in the order, so nothing lies on top, and there is one extra layer.',
        caption: 'What is drawn **after** a layer and overlaps it needs a layer, too. Put animated things on top.',
        svg: `${T(180, 22, 'the badge is below', 'd-bold d-small d-mid')}${B(30, 170, 300, 34, 'f-grey', ['picture of the page', R])}${B(60, 126, 180, 34, 'f-orange', ['badge, will-change', R])}${B(90, 82, 210, 34, 'f-red', ['title: needs a layer, too', R])}${B(130, 38, 190, 34, 'f-red', ['button: also', R])}
          ${T(540, 22, 'the badge is on top', 'd-bold d-small d-mid')}${B(390, 170, 300, 34, 'f-grey', ['page, title and button', R])}${B(440, 126, 200, 34, 'f-green', ['badge, will-change', R])}${T(180, 224, 'three extra layers', 'd-bad d-small d-mid')}${T(540, 224, 'one extra layer', 'd-good d-small d-mid')}`
      },
      {
        id: 'contain', viewBox: '0 0 720 226', title: 'A door around the live counter',
        desc: 'The counter of visitors changes every second. Without containment, a change of its text could move the things around it, so the browser has to look at the page around it. With contain layout paint, the browser knows that nothing inside can have an effect outside, and only looks at the counter.',
        caption: 'You make a promise, and the browser **stops asking**. If the promise is wrong, the picture is wrong.',
        svg: `${[[12, 'without contain', 'f-orange', 'f-orange'], [372, 'contain: layout paint', 'f-grey', 'f-green']].map(([x, t, out, inn], i) => `${T(x + 168, 22, t, i ? 'd-mono d-small d-bold d-mid' : 'd-bold d-small d-mid')}${B(x, 34, 336, 146, 'f-none', ['', R])}${B(x + 14, 48, 180, 30, out, ['heading', R])}${B(x + 14, 88, 180, 78, out, ['list of species', R])}${B(x + 208, 48, 114, 60, inn, ['counter', 'd-bold d-small'], ['42 inside', R])}${B(x + 208, 118, 114, 48, out, ['footer', R])}`).join('')}${T(180, 208, 'may all have moved: look at it', 'd-warn d-small d-mid')}${T(540, 208, 'only the counter is looked at', 'd-good d-small d-mid')}`
      },
      {
        id: 'skip', viewBox: '0 0 720 262', title: 'A long page with content-visibility: auto',
        desc: '40 sections, each about 820 pixels high. Three are near the window and are laid out and painted. 37 are skipped and get the size from contain-intrinsic-size. With an estimate of 800 the page is 32,060 pixels high, the real height is 32,800. Without an estimate the page is only 2,460 pixels high at first, and the scroll bar jumps.',
        caption: 'The work for 37 sections is **not done**, but their place has to be known, or the scroll bar lies.',
        svg: `${B(12, 20, 210, 226, 'f-none', ['', R])}${[0, 1, 2, 3, 4, 5, 6].map(i => B(26, 30 + i * 30, 182, 24, i === 2 || i === 3 || i === 4 ? 'f-green' : 'f-grey', [i === 2 || i === 3 || i === 4 ? 'done' : 'skipped', i === 2 || i === 3 || i === 4 ? 'd-bold d-small' : S])).join('')}<rect class="f-blue" x="228" y="98" width="8" height="66" rx="4"/>${T(244, 136, 'window', R)}
          ${T(330, 52, 'height of the page', 'd-bold d-small')}${[['real', 32800, 'f-grey', '32,800'], ['auto 800px', 32060, 'f-green', '32,060'], ['no estimate', 2460, 'f-red', '2,460']].map(([n, v, k, t], i) => `${T(330, 92 + i * 46, n, i === 1 ? M : R)}<rect class="${k}" x="424" y="${72 + i * 46}" width="${v / 150}" height="30" rx="6"/>${T(434 + v / 150, 92 + i * 46, t, 'd-bold d-small')}`).join('')}${T(330, 222, '3 sections are done, 37 are skipped', S)}`
      }
    ],
    steppers: [{
      id: 'menu', viewBox: '0 0 720 160', title: 'will-change for as long as it is needed',
      desc: 'Seven frames with the page and its menu, and three facts: the hint, the layer, the memory. 1: menu closed, no hint, no layer, 0 memory. 2: the pointer comes near the button, the hint is set. 3: the browser makes the layer, 9.7 megabytes. 4: click, the menu slides in. 5: it is open. 6: the hint is removed. 7: with a permanent hint on 200 cards: 922 megabytes.',
      svg: `<g class="step-frame" data-caption="Step 1: the menu is closed and stands outside the window to the left. There is no hint and no layer for it, and it costs nothing.">${fr(-100, ['auto', 'f-grey'], ['no', 'f-grey'], ['0 MB', 'f-grey'], 'at rest: nothing to pay')}</g>
        <g class="step-frame" data-caption="Step 2: the pointer comes to the menu button, or the button gets the focus. A click may follow. Now the hint is set: will-change transform. There are usually some hundred milliseconds left until the click.">${fr(-100, ['transform', 'f-yellow'], ['soon', 'f-yellow'], ['0 MB', 'f-grey'], 'a hint, a little ahead of time')}</g>
        <g class="step-frame" data-caption="Step 3: the browser uses the time. It draws the menu into a picture of its own. On the phone of the example, this is 960 by 2532 real pixels, 9.7 megabytes.">${fr(-100, ['transform', 'f-yellow'], ['ready', 'f-green'], ['9.7 MB', 'f-orange'], 'drawn once, before it is needed')}</g>
        <g class="step-frame" data-caption="Step 4: the click. The menu slides in with transform. For each frame, the compositor only moves the finished picture. Even if JavaScript is busy at this moment, the movement stays smooth.">${fr(-40, ['transform', 'f-yellow'], ['moves', 'f-green'], ['9.7 MB', 'f-orange'], 'only composite, frame by frame', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: the menu is open, the movement is over. The event transitionend is fired. From now on, the layer is of no use any more.">${fr(12, ['transform', 'f-yellow'], ['idle', 'f-orange'], ['9.7 MB', 'f-orange'], 'finished: who tidies up?')}</g>
        <g class="step-frame" data-caption="Step 6: the hint is taken back. The browser may now draw the menu into the picture of the page again and free the memory. When somebody comes to the button again, everything starts from the beginning.">${fr(12, ['auto', 'f-grey'], ['no', 'f-grey'], ['0 MB', 'f-grey'], 'borrowed, and given back', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the misuse. The hint stands permanently in the stylesheet, on all 200 cards. Nothing moves, and still every card may keep a picture of its own. If all of them were kept, this would be 922 megabytes.">${fr(-100, ['200 x', 'f-red'], ['200 x', 'f-red'], ['922 MB', 'f-red'], 'permanent hints on everything', 'd-bad')}</g>`
    }],
    bigPicture: [
      'There are two ways to save work, and they are often mixed up. The first one: **keep the result** and use it again. That is a layer. It helps with movement, and it costs memory. The second one: **do not do the work at all**. That is containment. It helps with long and busy pages, and it costs nearly nothing.',
      { figure: 'steps' },
      'Most slow pages do not need more layers. They need fewer boxes to calculate. So first ask what is slow. Does something jerk while it moves? Then look at the property that is animated, and perhaps at a layer. Does the page take long to appear, or to react after a click? Then no layer will help, but containment might.'
    ],
    stepsIntro: ['The butterfly house shows 200 species on one page, each on a card with a photo. There is a menu that slides in, and a counter with the number of visitors who are inside right now. Priti runs the house, Joss builds the page. The sizes in memory are **calculated**: width times height times 4 bytes. What a browser really stores differs, because it draws in tiles and keeps only what is near the window. The rules come from the specifications and from the source code of Chromium. No browser was used for this guide, but the second demo **measures in yours**.'],
    steps: [
      {
        title: 'animate the right properties first',
        body: [
          'If `left` or `width` changes in every frame, the browser has to do the layout in every frame, on the main thread. No hint helps against that. With `transform` and `opacity`, only the last step remains, and that is done by the compositor.',
          'So a menu slides with `transform: translateX(...)`, a card lifts with `translate`, a picture fades with `opacity`. For most animations, this is the whole solution.',
          'And here is what many do not know: while a transition or an animation of these properties is **running**, the browser gives the element a layer by itself. In the source code of Chromium, there is a list of reasons for a layer, and "active transform animation" is one of them. You need no `will-change` for that.'
        ]
      },
      {
        title: 'know what a layer costs',
        body: [
          { figure: 'memory' },
          'A layer is a picture, and a picture has a size. A card of 320 by 400 pixels has nine times as many real pixels on a phone with a density of 3. With 4 bytes for each, that is 4.6 megabytes, for one card.',
          'The photo in it may have only 40 kilobytes as a file. For the layer, this does not matter. What counts is the area.',
          'In addition, every layer has to be managed: sorted, compared with the others and sent to the graphics chip. A few dozen are normal. With many hundreds, the managing takes longer than the drawing that was saved.'
        ]
      },
      {
        title: 'mind what lies on top',
        body: [
          { figure: 'overlap' },
          'The browser must keep the order. If a badge has a layer of its own and a title is drawn over it, the title cannot stay in the picture below. It needs a layer, too. In the source code, this reason is called "overlap". The browser tries to put several such elements together, but it does not always succeed.',
          'So a small moving thing in the background can give a big part of the page its own layers. Two remedies: place the moving thing on top, with a higher `z-index`. Or give the area a stacking context of its own with `isolation: isolate`, so that you know what is mixed with what.'
        ]
      },
      {
        title: 'use will-change like something borrowed',
        body: [
          { stepper: 'menu' },
          'The hint is useful for one thing: the **first** frame. Without it, the browser makes the layer at the moment when the movement begins, and with a big element this can be seen as a short stop.',
          'Set it a little earlier, for example when the pointer comes to the button or the button gets the focus. The specification says that setting it in the same moment as the change has little or no effect, because the browser has no time to prepare. And take it back when the movement is over.',
          'The specification also names an exception. For a few elements that move again and again, such as a menu or a slider under the finger, the hint may stand in the stylesheet. For 200 cards, it may not.',
          { callout: { kind: 'warn', paras: ['`will-change: transform` has side effects without any movement. The element gets a stacking context, so `z-index` inside it is compared only inside it. And an element with `position: fixed` in it is then fixed to **this** element and no longer to the window. If a dialog suddenly sticks to a card, look for this line.'] } }
        ]
      },
      {
        title: 'put a door around independent parts',
        body: [
          { figure: 'contain' },
          'The counter changes its number every second. Could the change move the footer? You know that it cannot, because the box has a fixed place. The browser does not know, and has to look. With `contain: layout paint`, you tell it.',
          { table: { title: 'What you promise', head: ['Value', 'The promise', 'What to watch out for'], rows: [
            ['`layout`', 'nothing inside has an effect on the layout outside', 'stacking context, and `fixed` inside refers to this box'],
            ['`paint`', 'nothing is drawn outside the box', 'everything that sticks out is cut off, such as a tooltip'],
            ['`size`', 'the size of the box does not depend on the content', 'without a size of its own, the box collapses to 0'],
            ['`content`', '`layout`, `paint` and `style` together', 'a good default for a widget'],
            ['`strict`', '`content` and `size` together', 'only with a fixed size']
          ] } },
          'Good candidates are parts that change often and have a fixed place: a chat window, a live counter, an advertisement, the cells of a big table. If the content may change the height of the page, do not take `size`.'
        ]
      },
      {
        title: 'let the browser skip what nobody sees',
        body: [
          { figure: 'skip' },
          '`content-visibility: auto` goes one step further. As long as a section is far from the window, the browser does not look into it: no layout, no paint. When it comes near, it is done in time. In a demo by the makers of Chrome, the work for the first picture went from 232 to 30 milliseconds. This is their number, for their page.',
          'The catch is the height. The browser does not know how high a skipped section is. Without help, it counts as nearly 0, the scroll bar is much too big and jumps while scrolling. So always add `contain-intrinsic-size: auto 800px`. The number is your estimate. The word `auto` means: once you have really seen it, remember the true size.',
          'The content is still there. The specification demands that the search of the page, the Tab key and links to a place inside go on working as usual. That is the big difference from `content-visibility: hidden` and from `display: none`.',
          'Do not use it for what is visible at once, and not for a hundred tiny things. Whole sections are right: a chapter, a block of comments, a group of cards.'
        ]
      },
      {
        title: 'measure, on a slow phone',
        body: [
          'All of this is invisible on your own computer. In Chrome, the panel **Layers** shows each layer, its size in memory and the reason for it. The option "Layer borders" draws them into the page. In the **Performance** panel, slow the processor down to a quarter or a sixth and look at how long the violet and green parts are, layout and paint.',
          'Then change one thing and measure again. If you do not see a difference, take the line out. A hint without effect is not harmless: it stays for years, and somebody will copy it.',
          'And look at the page itself after each change. Are tooltips cut off? Is the fixed bar still fixed? Does a link to `#chapter-9` land at the right place?'
        ]
      }
    ],
    stepsAfter: ['Joss removed `will-change` from the cards, put the sections with 20 cards each under `content-visibility: auto`, and gave the counter a `contain: content`. Three lines in, one line out. The menu still gets its hint, but only when somebody comes near the button.'],
    staffIntro: 'A staff-level answer adds four points: how such lines spread through a code base, virtual lists, other parts of the page that make layers, and what you promise the design system.',
    staffPoints: [
      { title: 'Old tricks live long', body: [
        '`transform: translateZ(0)` and `backface-visibility: hidden` were once the only ways to force a layer. They stand in many old projects, with a comment like "fixes flicker". Look for them, remove them one by one and look at the page. In most places, nothing happens. The few that are really needed get a comment with the reason and a date.',
        'A lint rule can forbid `will-change` in stylesheets, with a short list of exceptions. That costs an hour, once.'
      ] },
      { title: 'Skipping or virtualising?', body: [
        'With `content-visibility`, all elements are still in the document. With 200 cards or 3,000 paragraphs this is fine. With 50,000 rows, the elements themselves are the problem: they need memory, and React has to create and compare them. Then only a virtual list helps, which keeps only the visible rows. It costs you the search of the page and a lot of care for the keyboard.',
        { callout: { kind: 'staff', paras: ['So the order is: first show fewer things, for example with pages. Then `content-visibility`. Then a virtual list. Many teams begin with the last one, because it is the most interesting.'] } }
      ] },
      { title: 'Layers that you did not order', body: [
        'Videos, canvas elements, frames from other sites, fixed bars, areas that scroll, and `backdrop-filter` get layers as well. A blurred glass effect over a big area is especially expensive, because everything below it has to be calculated again for each frame. If a page jerks although nobody has written `will-change`, look there.'
      ] },
      { title: 'Promises belong into the component', body: [
        'If a card of the design system has `contain: content`, nobody can place a menu that sticks out of it. That is a decision about the interface of the component, not a detail. Write it into the documentation. Things that must stick out, such as menus and tooltips, belong into the top layer, with `popover` or `dialog`. There, no box can cut them off.'
      ] }
    ],
    walks: [
      { label: 'the menu: a hint on time, and taken back', lang: 'js',
        code: `// menu.css
//   .menu { transform: translateX(-100%); transition: transform 200ms ease-out; }
//   .menu.open { transform: none; }
//   @media (prefers-reduced-motion: reduce) { .menu { transition: none; } }

const button = document.querySelector('.menu-button');
const menu = document.querySelector('.menu');

const prepare = () => { menu.style.willChange = 'transform'; };
const release = () => { menu.style.willChange = 'auto'; };

button.addEventListener('pointerenter', prepare);
button.addEventListener('focus', prepare);

button.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  button.setAttribute('aria-expanded', String(open));
});

menu.addEventListener('transitionend', release);
button.addEventListener('pointerleave', () => { if (!menu.getAnimations().length) release(); });`,
        notes: [
          'If somebody only passes over the button, `pointerleave` takes the hint back. On a phone there is no passing over, and there the browser makes the layer when the movement begins.',
          'For a single menu, a permanent `will-change` in the stylesheet would also be all right. The code pays off with several or with big elements.'
        ] },
      { label: 'the long page', lang: 'css',
        code: `/* sections with 20 cards each. The first one is visible at once, so it is left out */
.species-group:not(:first-of-type) {
  content-visibility: auto;
  contain-intrinsic-size: auto 800px;      /* estimate, then the remembered size */
}

/* a counter that changes every second, in a place of fixed size */
.inside-now {
  contain: content;                        /* layout, paint, style */
  inline-size: 8rem;
  block-size: 3rem;
}

/* the jump to a section must not land under the fixed bar */
.species-group { scroll-margin-top: 4rem; }

/* 40 sections, each really 820 px high, three of them near the window
     real height                          40 x 820              = 32,800
     with the estimate of 800      3 x 820 + 37 x 800           = 32,060
     without contain-intrinsic-size       3 x 820               =  2,460   */`,
        notes: [
          'If the estimate is too small or too big by some per cent, nobody notices. If it is missing, everybody does.',
          'A browser that does not know `content-visibility` ignores the line and does all the work, as before. So nothing can break there.'
        ] },
      { label: 'what a layer needs', lang: 'js',
        code: `export const layerBytes = (width, height, density) =>
  Math.ceil(width * density) * Math.ceil(height * density) * 4;

const mb = bytes => (bytes / 1e6).toFixed(1) + ' MB';

mb(layerBytes(320, 400, 1));           //   0.5 MB    a card on an old monitor
mb(layerBytes(320, 400, 2));           //   2.0 MB    on a laptop
mb(layerBytes(320, 400, 3));           //   4.6 MB    on a phone
mb(layerBytes(320, 400, 3) * 200);     // 921.6 MB    200 cards

mb(layerBytes(390, 844, 3));           //  11.8 MB    the window of the phone
mb(layerBytes(320, 844, 3));           //   9.7 MB    the menu

// reasons for a layer, from the list in the source code of Chromium (a selection)
//   3D transforms                    active animation of transform, opacity, filter
//   will-change: transform, ...      fixed and sticky position (under conditions)
//   video, canvas, iframe            backdrop-filter
//   areas that scroll                overlap with another layer`,
        notes: [
          'The density counts twice, for the width and for the height. That is why the same page is so much heavier on a phone.',
          'It is an upper limit. The browser works with tiles and keeps the ones near the window. But tiles of cards that will soon be visible are kept as well.'
        ] },
      { label: 'the bad examples', lang: 'css',
        code: `/* 1. a hint for everything: up to 922 MB, and nothing moves */
.card { will-change: transform; }

/* 2. set in the same moment as the change: no time to prepare */
.card:hover { will-change: transform; transform: translateY(-4px); }
/* better, if a hint is needed at all: a little earlier, at the element around it */
.group:hover .card { will-change: transform; }

/* 3. a hint for something that needs the layout anyway */
.menu { will-change: left; transition: left 200ms; }
/* better */
.menu { transition: transform 200ms; }

/* 4. the tooltip is cut off */
.card { contain: paint; }
.card .tooltip { position: absolute; top: -2rem; }

/* 5. fixed to the card and not to the window */
.card { will-change: transform; }
.card .dialog { position: fixed; inset: 0; }

/* 6. the scroll bar jumps */
.species-group { content-visibility: auto; }`,
        notes: [
          'For number 2, a normal transition without any hint is enough. The browser makes the layer when the movement starts, and a card is small.',
          'For numbers 4 and 5, the clean solution is the top layer: `popover` for the tooltip, `showModal()` for the dialog.'
        ] }
    ],
    demos: [
      {
        title: 'What does the page need?',
        intro: 'Choose the element, the screen and how many of them get a layer of their own.',
        markup: `<div class="demo-controls"><label>Element <select class="gl-el"><option value="320,400">card, 320 x 400</option><option value="320,844">menu, 320 x 844</option><option value="390,844">whole window, 390 x 844</option><option value="48,48">icon, 48 x 48</option></select></label><label>Screen <select class="gl-dpr"><option value="3">phone, density 3</option><option value="2">laptop, density 2</option><option value="1">old monitor, density 1</option></select></label><label>How many <input type="range" class="gl-n" min="1" max="200" value="1"> <output class="gl-nv"></output></label></div>
          <div class="demo-stage"><div class="gl-track"><div class="gl-bar"></div></div><p>Upper limit: <strong class="gl-out"></strong>, as much as <strong class="gl-win"></strong> windows of a phone</p></div><p class="demo-readout gl-read" aria-live="polite"></p>`,
        css: '.gl-track{border:1px solid currentColor;border-radius:6px;height:24px;overflow:hidden}.gl-bar{height:100%;background:#7fe0a8}.gl-bar.gl-hot{background:#ff9d6e}.gl-bar.gl-bad{background:#ff7b7b}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const [w, h] = $('.gl-el').value.split(',').map(Number), d = +$('.gl-dpr').value, n = +$('.gl-n').value, one = w * d * h * d * 4 / 1e6, all = one * n;
            G.put($('.gl-nv'), String(n)); G.put($('.gl-out'), all.toFixed(1) + ' MB'); G.put($('.gl-win'), (all / 11.85).toFixed(1));
            const bar = $('.gl-bar'); bar.style.width = Math.min(100, all / 4) + '%'; bar.className = 'gl-bar' + (all > 300 ? ' gl-bad' : all > 60 ? ' gl-hot' : '');
            G.put($('.gl-read'), `One needs ${one < 1 ? one.toFixed(2) : one.toFixed(1)} MB. ` + (all > 300 ? 'On a phone, the browser may close the tab.' : all > 60 ? 'That is a lot, if nothing moves.' : 'That is fine, for something that moves.'));
          }
          for (const s of ['.gl-el', '.gl-dpr', '.gl-n']) $(s).addEventListener('input', run);
          run();
        },
        read: 'Start with one card and pull the slider to 200. Then change the screen: the density counts twice.'
      },
      {
        title: 'Measure it in your browser',
        intro: 'The button builds 300 sections with text, twice: once as usual, and once with content-visibility: auto. It measures how long the browser needs for the layout.',
        markup: `<div class="demo-controls"><button type="button" class="cv-go">Build and measure</button><label><input type="checkbox" class="cv-size" checked> with contain-intrinsic-size</label></div>
          <div class="demo-stage"><p>As usual: <strong class="cv-a">not measured yet</strong></p><p>With content-visibility: <strong class="cv-b">not measured yet</strong></p><div class="cv-box" tabindex="0" role="region" aria-label="Test sections"></div></div><p class="demo-readout cv-read" aria-live="polite"></p>`,
        css: '.cv-box{height:110px;overflow:auto;border:1px solid currentColor;border-radius:6px;padding:6px;font-size:.85rem}.cv-box p{margin:0 0 6px}.cv-auto .cv-sec{content-visibility:auto}.cv-auto.cv-known .cv-sec{contain-intrinsic-size:auto 90px}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.cv-box'), text = 'The small tortoiseshell sleeps through the winter in sheds and under roofs. In spring it looks for nettles. ';
          function measure(auto) {
            const times = []; let height = 0;
            for (let k = 0; k < 5; k++) {
              G.put(box, ''); box.className = 'cv-box' + (auto ? ' cv-auto' : '') + (auto && $('.cv-size').checked ? ' cv-known' : '');
              box.append(...Array.from({ length: 300 }, (_, i) => G.el('div', { class: 'cv-sec' }, G.el('strong', {}, 'Section ' + (i + 1)), G.el('p', {}, text + text), G.el('p', {}, text))));
              const start = performance.now(); height = box.scrollHeight; times.push(performance.now() - start);
            }
            return { ms: times.sort((a, b) => a - b)[2], height };
          }
          $('.cv-go').addEventListener('click', () => {
            const a = measure(false), b = measure(true), known = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('content-visibility', 'auto');
            G.put($('.cv-a'), `${a.ms.toFixed(1)} ms, ${a.height} px high`); G.put($('.cv-b'), `${b.ms.toFixed(1)} ms, ${b.height} px high`);
            G.put($('.cv-read'), !known ? 'This browser does not know content-visibility, so both ways do the same work.' : b.height < a.height / 3 ? 'Little work, but the height is wrong: the scroll bar will jump.' : b.ms < a.ms ? `${(a.ms / Math.max(b.ms, .1)).toFixed(1)} times as fast, measured here and now. The middle one of five runs counts.` : 'No gain in this run. On a fast computer the numbers are small. Try it on a phone.');
          });
          G.put($('.cv-read'), 'Press the button. The numbers come from your own device.');
        },
        read: 'Look at the times and at the heights. Then switch the estimate off and measure again.'
      }
    ],
    mistakes: [
      { wrong: '`will-change: transform` makes an element faster.', right: 'It only prepares the first frame of a movement. Without a movement, it costs memory and gives nothing.' },
      { wrong: '`* { will-change: transform }`, to be on the safe side.', right: 'Hundreds of layers, much memory, and more managing than drawing. On phones, the tab can be closed.' },
      { wrong: 'My animation of `left` jerks, so it needs a hint.', right: 'It needs another property. Use `transform`.' },
      { wrong: '`content-visibility: auto` on all sections, done.', right: 'Without `contain-intrinsic-size`, the scroll bar jumps. And leave out what is visible at once.' },
      { wrong: '`contain: strict` is the strongest, so I take it.', right: 'It contains `size`. Without a fixed size, the box collapses.' },
      { wrong: 'Skipped content is gone for the search and the keyboard.', right: 'With `auto`, it has to be reachable as usual. With `hidden`, it is not.' },
      { wrong: 'It is smooth on my computer.', right: 'Test on a slow phone with a high density. There, layers weigh nine times as much.' }
    ],
    say: [
      'A layer is a part of the page that has a picture of its own. The compositor can move and fade it without drawing it again, and even while JavaScript is busy. That is why transform and opacity are smooth. While such an animation is running, the browser makes the layer by itself.',
      'Will-change only says that something will move soon, so that the first frame is ready. It costs memory: width times height times four bytes, and the density of the screen counts twice. A card on a phone is 4.6 megabytes. For 200 cards, that could be more than 900. So I set it shortly before a movement and take it back.',
      'Containment saves work instead. With contain layout paint, I promise that nothing inside a box has an effect outside. Then the browser only looks at the box when something changes in it. That is good for a chat window or a live counter.',
      'For long pages, I use content-visibility auto on whole sections. The browser skips them until they come near the window. I always add contain-intrinsic-size, or the scroll bar jumps. Then I measure on a slow phone and check that no tooltip is cut off.'
    ],
    follow: [
      ['How do you see how many layers a page has?', 'In Chrome with the Layers panel, under "More tools". It shows a picture of all layers in space, and for each one the size, the memory and the reason. I look for two things: many layers with the reason "overlap", and big ones that never move. In the Rendering panel, "Layer borders" draws them into the page.'],
      ['When does `position: fixed` stop working inside an element?', 'When an ancestor has a transform, a filter, `will-change` for one of these, or `contain` with `layout` or `paint`. Then this ancestor is the reference, and no longer the window. The clean way out is the top layer with `showModal()` or `popover`, or to place the element directly under the body.'],
      ['Is `content-visibility` better than lazy loading?', 'They save different things. `loading="lazy"` saves the download of pictures. `content-visibility` saves layout and paint of what is already there. On a long page with pictures I use both. For components, `React.lazy` saves the download and running of code, and that is often the biggest part.'],
      ['Does containment help with React?', 'It does not change how often React renders. It makes the part afterwards cheaper, when the browser processes the changes. If the profiler shows that the time goes into the JavaScript of the components, I work there. If it shows layout and paint, containment is worth a try.'],
      ['Why not simply leave it to the browser?', 'Mostly, I do. Browsers have become very good at it. The two exceptions are things that the browser cannot know: that a big element will move in a moment, and that a box has no effect on the outside. Exactly for these two there are hints. I do not use them for anything else.']
    ],
    quiz: [
      ['Which steps are needed when `transform` changes on an element with a layer?', 'Only composite. No layout, no paint.'],
      ['A card of 320 x 400 on a screen with density 3. How much memory at most?', '960 x 1200 x 4 bytes, 4.6 MB.'],
      ['What is `will-change` good for if the browser makes layers during an animation anyway?', 'For the first frame: the layer is ready before the movement begins.'],
      ['A title lies over a badge that has a layer. What happens to the title?', 'It needs a layer, too, because it has to be drawn above the badge.'],
      ['What do you promise with `contain: paint`?', 'That nothing is drawn outside the box. What sticks out is cut off.'],
      ['`content-visibility: auto` without an estimate. What goes wrong?', 'The skipped sections count as nearly 0 pixels high, and the scroll bar jumps.'],
      ['Can the search of the page find text in a skipped section?', 'Yes, with `auto`. With `hidden`, it cannot.']
    ],
    takeaways: [
      'Layers keep a result. Containment avoids the work.',
      'Animate `transform` and `opacity`, then the browser does the rest.',
      'Memory of a layer: width x height x 4, times density squared.',
      '`will-change`: shortly before, for few elements, and taken back.',
      'What lies on top of a layer needs a layer, too.',
      '`contain: content` for independent parts, and watch what sticks out.',
      '`content-visibility: auto` always with `contain-intrinsic-size`.',
      'Measure on a slow phone, and remove what has no effect.'
    ],
    related: ['reflow-repaint-composite', 'z-index-stacking-contexts', 'core-web-vitals-lcp-inp-cls', 'accessible-modal-dialog-element', 'intersection'],
    staff: [
      'Search for `translateZ(0)` and permanent hints, and remove them one by one.',
      'Fewer things first, then skipping, then a virtual list.',
      'Write `contain` into the documentation of a component.',
      'Put menus and tooltips into the top layer.'
    ],
    sources: [
      ['CSS Will Change Level 1', 'https://drafts.csswg.org/css-will-change-1/'],
      ['CSS Containment Level 2', 'https://drafts.csswg.org/css-contain-2/'],
      ['MDN: will-change', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change'],
      ['MDN: Using CSS containment', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Using'],
      ['web.dev: content-visibility', 'https://web.dev/articles/content-visibility'],
      ['Chromium: the list of compositing reasons', 'https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/graphics/compositing_reasons.h'],
      ['Chrome DevTools: Layers panel', 'https://developer.chrome.com/docs/devtools/layers']
    ],
    portal: {
      good: [
        'A layer is a stored picture the compositor can move without layout or paint. Cost: width x height x 4 bytes x density squared (a 320 x 400 card on a phone: 4.6 MB). `will-change` only prepares the first frame: set it shortly before, on few elements, and remove it.',
        '`contain: content` promises that a box has no effect outside; it clips what sticks out. `content-visibility: auto` skips off-screen sections, always with `contain-intrinsic-size: auto 800px`, or the scroll bar jumps.'
      ],
      code: { lang: 'css', tags: ['css', 'performance', 'will-change', 'content-visibility'], src: ".menu { transform: translateX(-100%); transition: transform 200ms; }\n.menu.open { transform: none; }\n/* will-change only via JS on pointerenter/focus, removed on transitionend */\n\n.section:not(:first-of-type) {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 800px;\n}\n.widget { contain: content; }" }
    }
  });
})();
