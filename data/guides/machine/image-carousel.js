(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // The stage in the middle, one slide on it, others left and right.
  const row = (y, left, now, right, f = 'f-green') => `<rect class="f-none d-dash" x="270" y="${y - 6}" width="180" height="62" rx="10"/>${left ? B(80, y, 168, 50, 'f-grey', left) : ''}${now ? B(276, y, 168, 50, f, [now, 'd-bold']) : ''}${right ? B(472, y, 168, 50, 'f-grey', right) : ''}`;
  // One stepper frame: event, stage, clock, words for a screen reader.
  const fr = (what, l, n, r, clock, says, f) => `${T(12, 22, what, 'd-warn')}${row(44, l, n, r, f)}${T(12, 132, 'clock: ' + clock, 'd-text')}${T(12, 156, 'says: ' + says, 'd-dim')}`;

  registerGuide('image-carousel', {
    schema: 2,
    id: 'image-carousel', track: 'machine', order: 18, level: 'Medium',
    title: 'Image Carousel (autoplay, pause, swipe)',
    concepts: ['react', 'accessibility', 'pointer events', 'timers', 'performance', 'machine coding'],
    build: {
      time: '45 min',
      needs: [
        'Next, previous and dots',
        'Autoplay that can be paused and respects reduced motion',
        'Swipe on touch screens',
        'Only nearby images are loaded'
      ]
    },
    verified: '2026-12-25',
    goal: 'Tibor rents out five treehouses. The start page shows them one after the other, every six seconds. Berit reads how to climb up to The Owl, and in the middle of the sentence the picture slides away. By the end of this guide you will be able to build a carousel in 45 minutes with buttons, dots, a swipe and a clock that knows when to be quiet, and to load only the pictures that somebody is about to see.',
    question: ['Image carousel (autoplay, pause, swipe).'],
    ask: [
      'Build a carousel with **arrows, dots, autoplay and swipe**.',
      'When must the **autoplay** stop, and when may it start again?',
      'How do you recognise a **swipe** without a library, and how can the page still be scrolled with the same finger?',
      'How does a person with a **screen reader** know which picture is shown, and what is loaded when the page opens?'
    ],
    plain: 'One picture is visible at a time. You get to the next one with a button, with a small dot, with a finger, or by waiting. As soon as you do something yourself, the waiting stops.',
    expects: [
      'That one number, the **index**, is enough, and that everything else is worked out from it.',
      'That the **clock** is an effect with clean-up, and that you know at least four reasons to stop it.',
      'That there is a visible **button** to stop and start the movement.',
      'That a swipe has a rule, survives `pointercancel`, and does not block scrolling up and down.',
      'That hidden slides cannot be reached with the Tab key, and hidden pictures are not all loaded.'
    ],
    words: [
      ['Carousel', 'A part of a page that shows a row of things one at a time.'],
      ['Slide', 'One of these things, here a picture with a link.'],
      ['Index', 'The number of the slide that is shown, starting at 0.'],
      ['Autoplay', 'The slides change by themselves. The W3C calls it rotation.'],
      ['Modulo', 'The rest of a division, `%`. With it, the number after the last one is the first one.'],
      ['Pointer events', 'One family of events for mouse, finger and pen: `pointerdown`, `pointermove`, `pointerup`.'],
      ['`pointercancel`', 'The browser tells you: I have taken this finger, for example to scroll.'],
      ['`touch-action`', 'A CSS property: which movements of a finger does the browser handle itself?'],
      ['Pointer capture', 'All further events of a pointer go to one element, even if the finger leaves it.'],
      ['`inert`', 'An HTML attribute: nothing in here can be clicked, focused or read out.'],
      ['`transform`', 'A CSS property that moves the picture of an element without a new layout.'],
      ['Reduced motion', 'A setting of the operating system. CSS and JavaScript can ask for it with `prefers-reduced-motion`.'],
      ['`fetchPriority`', 'A hint for the browser about how urgent a file is.'],
      ['Scroll snap', 'CSS that lets a scrolling row stop exactly at an element.']
    ],
    prereqs: [
      ['useeffect-deps-cleanup', 'an effect with a timer and a clean-up'],
      ['dom-events', 'events, bubbling and preventDefault'],
      ['countdown-timer', 'why a timer in a hidden tab is a special case']
    ],
    analogy: {
      title: 'the photo album on the sofa',
      paras: [
        'You sit on a sofa with somebody who shows you an album. They turn a page every few seconds. That is pleasant, as long as you only want to look. Then you put your finger on a photo: "Who is that?" A polite person **stops turning**. They do not turn the page while you point at it, and they do not go on when you have looked up for a second. They wait until you say "Go on".',
        'A second thing happens in the lap of this person. The album lies open at one page. They already hold the **next** page between two fingers, so turning is quick. But they did not take all twenty albums out of the cupboard. Our carousel does the same: it shows one, it holds the neighbours ready, and the rest stays where it is.'
      ]
    },
    figures: [
      {
        id: 'sides', viewBox: '0 0 720 232', title: 'All slides lie on one spot, and a number moves them away',
        desc: 'Two rows. In the first row the index is 0: The Owl is on the stage, The Wren and The Bat wait on the right with side plus 1, The Woodpecker and The Squirrel wait on the left with side minus 1. In the second row the index is 4: The Woodpecker is on the stage, The Owl waits on the right, The Squirrel on the left.',
        caption: '**0** is the stage, **1** waits right, **-1** waits left. After the last one, the first one stands ready on the right.',
        svg: `${T(12, 22, 'index 0', 'd-mono d-bold')}${row(40, 'Woodpecker', 'The Owl', 'The Wren')}${T(164, 112, 'and Squirrel: side -1', S + ' d-mid')}${T(360, 112, 'side 0', S + ' d-mid')}${T(556, 112, 'and Bat: side 1', S + ' d-mid')}
          ${T(12, 142, 'index 4', 'd-mono d-bold')}${row(158, 'The Squirrel', 'Woodpecker', 'The Owl')}${T(164, 228, 'side -1', S + ' d-mid')}${T(556, 228, 'side 1: no long way back', S + ' d-mid')}`
      },
      {
        id: 'modes', viewBox: '0 0 720 228', title: 'Three modes of the clock',
        desc: 'The mode auto: the clock runs by itself, and waits while the mouse is on the carousel or the tab is hidden. From auto a click, focus, a swipe or the stop button lead to the mode off. Only the start button leads from off to on. In the mode on the mouse does not matter, only a hidden tab stops the clock. With reduced motion the carousel begins in off.',
        caption: 'Every action of a person leads to **off**. Only the button leads out of it.',
        svg: `${B(12, 60, 200, 84, 'f-blue', ['auto', 'd-bold'], 'runs by itself', ['waits for the mouse', S])}${A('M214 102 H284')}${B(288, 60, 160, 84, 'f-red', ['off', 'd-bold'], 'stands still')}${A('M450 88 H518')}${A('M518 118 H450')}${B(522, 60, 186, 84, 'f-green', ['on', 'd-bold'], 'runs, with or', 'without the mouse')}
          ${T(249, 32, 'a button, a dot, focus or a swipe', 'd-dim d-mid')}${L('M249 40 V94', '')}${T(484, 32, 'only: Start slide rotation', 'd-good d-mid')}${T(484, 176, 'any other action', 'd-dim d-mid')}
          ${B(248, 186, 240, 34, 'f-none', ['reduced motion begins here', 'd-small'])}${A('M368 184 V148')}`
      },
      {
        id: 'judge', viewBox: '0 0 720 266', title: 'When is it a swipe?',
        desc: 'A chart for a stage of 400 pixels. To the right the time from 0 to 600 milliseconds, upwards the distance from 0 to 200 pixels. Above 100 pixels every movement counts. Below that, only quick movements count, left of a sloping line of half a pixel per millisecond. Below 20 pixels nothing counts.',
        caption: '**Far** counts always. **Short** counts only when it was quick. A trembling finger never counts.',
        svg: `${L('M80 230 H690')}${L('M80 230 V20')}<path class="f-green" d="M80 30 H680 V130 H280 L120 210 H80 Z"/><path class="f-grey" d="M80 210 H120 L280 130 H680 V230 H80 Z"/>
          ${T(420, 86, 'the next or the previous slide', 'd-bold d-mid')}${T(480, 186, 'stays, and slides back', 'd-mid')}${T(70, 134, '100 px', S + ' d-end')}${T(70, 214, '20 px', S + ' d-end')}${T(70, 36, '200 px', S + ' d-end')}${T(280, 250, '200 ms', S + ' d-mid')}${T(480, 250, '400 ms', S + ' d-mid')}${T(680, 250, '600 ms', S + ' d-mid')}`
      },
      {
        id: 'finger', viewBox: '0 0 720 210', title: 'One finger, two wishes',
        desc: 'A finger goes down on the stage. If it moves sideways, the page gets pointermove events, takes the pointer and moves the picture, until pointerup. If it moves up or down, touch-action pan-y lets the browser scroll. The page then gets pointercancel and leaves the picture alone.',
        caption: '`touch-action: pan-y` shares the work: **sideways** is ours, **up and down** belongs to the browser.',
        svg: `${B(12, 74, 140, 60, 'f-blue', ['pointerdown', M], ['a finger lands', S])}${A('M154 92 L212 50', '-good')}${A('M154 118 L212 162')}
          ${B(216, 20, 150, 60, 'f-green', ['sideways', 'd-bold'], ['more than 8 px', S])}${A('M368 50 H396', '-good')}${B(400, 20, 150, 60, 'f-green', ['pointermove', M], ['the picture follows', S])}${A('M552 50 H574', '-good')}${B(578, 20, 130, 60, 'f-green', ['pointerup', M], ['decide', S])}
          ${B(216, 132, 150, 60, 'f-grey', ['up or down', 'd-bold'], ['the browser scrolls', S])}${A('M368 162 H396')}${B(400, 132, 308, 60, 'f-yellow', ['pointercancel', M], ['forget it, the picture stays', S])}`
      },
      {
        id: 'load', viewBox: '0 0 720 176', title: 'Three pictures instead of five',
        desc: 'Five boxes for the five slides with the index 0. The Owl is loaded with high priority. The Wren and The Woodpecker, its two neighbours, are loaded with low priority. The Bat and The Squirrel are not asked for yet.',
        caption: 'The shown picture first, the two **neighbours** after it, and nothing else.',
        svg: `${[['The Owl', 'now, high', 'f-green'], ['The Wren', 'soon, low', 'f-blue'], ['The Bat', 'not yet', 'f-none d-dash'], ['The Squirrel', 'not yet', 'f-none d-dash'], ['Woodpecker', 'soon, low', 'f-blue']].map(([n, s, f], i) => B(12 + i * 141, 20, 132, 76, f, [n, 'd-bold'], [s, 'd-small'])).join('')}${A('M78 100 C78 150 642 150 642 104')}${T(360, 162, 'the last one is a neighbour of the first one', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'berit', viewBox: '0 0 720 170', title: 'Berit looks at the treehouses',
      desc: 'Seven frames with the stage, the clock and the words for a screen reader. The first slide is shown, the clock runs, the mouse makes it wait, it goes on, a click on Next stops it, a swipe goes back, and the start button lets it run again.',
      svg: `<g class="step-frame" data-caption="Step 1: the page opens. The Owl is on the stage, its neighbours wait outside. Nothing is announced: the reader is at another place of the page.">${fr('the page opens', 'Woodpecker', 'The Owl', 'The Wren', 'runs, 6 seconds for this slide', 'nothing')}</g>
        <g class="step-frame" data-caption="Step 2: six seconds later. The index is 1. The Owl waits on the left now, The Bat comes near and is loaded.">${fr('six seconds later', 'The Owl', 'The Wren', 'The Bat', 'runs, 6 seconds from now', 'nothing')}</g>
        <g class="step-frame" data-caption="Step 3: Berit moves the mouse onto the picture to read. The clock waits, however long it takes.">${fr('the mouse comes', 'The Owl', 'The Wren', 'The Bat', 'waits for the mouse to go', 'nothing', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 4: the mouse leaves. The slide gets its full six seconds again, not only the rest.">${fr('the mouse goes', 'The Owl', 'The Wren', 'The Bat', 'runs, 6 seconds from now', 'nothing')}</g>
        <g class="step-frame" data-caption="Step 5: Berit presses Next. From now on a person decides. The clock is off, and the new slide is announced.">${fr('presses Next slide', 'The Wren', 'The Bat', 'The Squirrel', 'off', '3 of 5: The Bat')}</g>
        <g class="step-frame" data-caption="Step 6: a swipe to the right, 140 pixels far. The slide before comes back.">${fr('swipes to the right, 140 px', 'The Owl', 'The Wren', 'The Bat', 'off', '2 of 5: The Wren')}</g>
        <g class="step-frame" data-caption="Step 7: Berit presses the start button. It runs, although the mouse is still on the button. Somebody asked for it.">${fr('presses Start slide rotation', 'The Owl', 'The Wren', 'The Bat', 'on, 6 seconds from now', 'nothing')}</g>`
    }],
    bigPicture: [
      'The page is called "Sleep in a tree". It has five houses: The Owl, The Wren, The Bat, The Squirrel and The Woodpecker. Each slide has a picture and a link to the house.',
      'The whole state is one number, the index, and one small helper: **from** which slide we came. Everything that you see is worked out from these two.',
      { figure: 'sides' },
      'Many solutions put the pictures into one long row and push the row. That is simple, but after the last picture the row runs all the way back. We put all slides on **one spot** instead, and give each a side: here, right or left. Then there is no end, and the way from the last one to the first one is one step.',
      'The hard part of the task is not the movement. It is the question **when it must not move**.'
    ],
    stepsIntro: [
      'A plan for 45 minutes: questions (4), the arithmetic (6), slides, buttons and dots (10), the clock (10), the swipe (10), loading (2), words for a screen reader (3).'
    ],
    steps: [
      {
        title: 'ask whether it should move at all',
        body: [
          'Begin with a friendly question: "Do the slides have to change by themselves?" Many readers find it annoying, and few see the fifth slide. Here Tibor insists, so we build it well. But say the sentence; it shows judgement.',
          'Then ask three more. How many slides are there? (Five; with this design at least three.) What is on a slide? (A picture and one link.) Is it the first big picture of the page? (Yes, so it must load quickly.)'
        ]
      },
      {
        title: 'keep one number and compute the sides',
        body: [
          'The next slide is `(index + 1) % count`. The previous one needs care, because in JavaScript `-1 % 5` is `-1` and not `4`. So `wrap` adds the count once more.',
          '`side(i, index, count)` goes the **shorter way round**. For slide 0 with index 4, one step forward is shorter than four steps back, so it waits on the right.',
          'With an even number of slides, one of them is exactly opposite, and both ways are equally long. The rule for this case must fit in both directions: if A stands right of B, then B stands left of A. Our test checks it for 2 to 9 slides and all pairs. A first idea such as "always right" fails here, and both pictures then leave to the same side.',
          'CSS does the rest: `translateX(calc(var(--side) * 100%))`. A percentage in `translateX` means the width of the slide itself, so you never measure anything.'
        ]
      },
      {
        title: 'move two slides and leave the others alone',
        body: [
          'When the index changes, some waiting slides change from left to right. If they had an animation, they would fly across the stage behind your picture. So only **two** slides get a transition: the new one and the one that we came from. That is why we keep `from`.',
          'All slides that are not shown get the attribute `inert`. They are outside the stage but still in the page, and without `inert` the Tab key would walk through the links of four invisible houses. `inert` works in all current browsers since April 2023.',
          'The dots are buttons. Each has the name of its house, not only a number. In the W3C pattern the dot of the shown slide gets `aria-disabled="true"`, so it can still be reached and read. Make a dot at least 24 pixels wide and high.'
        ]
      },
      {
        title: 'give the clock a mode instead of five flags',
        body: [
          'Write down the reasons to stand still first:',
          { table: { title: 'When the pictures must not move', head: ['Reason', 'For how long', 'Why'], rows: [['the mouse is on it', 'until it leaves', 'somebody is reading or aiming at the link'], ['the focus is in it', 'until the start button is pressed', 'the link under the focus would slide away'], ['a button, a dot or a swipe', 'until the start button is pressed', 'a person has chosen this slide'], ['the stop button', 'until the start button is pressed', 'WCAG 2.2.2 demands a way to stop it'], ['reduced motion', 'from the beginning', 'the person has asked for it in the system'], ['the tab is hidden', 'until it is visible', 'nobody looks']], note: 'The first five are about people. Only the last one is about saving work.' } },
          { figure: 'modes' },
          'With one true-or-false value for each reason you soon have 64 combinations. Three modes are enough: `auto`, `off` and `on`.',
          'The mode `on` solves a small trap. Berit presses "Start slide rotation" with the mouse. The mouse is now **on the carousel**, so the hover rule stops it at once, and the button seems to be broken. If somebody asks for it, the hover rule must be silent. The example of the W3C does the same.',
          'The clock itself is one effect with `setTimeout`. It depends on the index, so each new slide starts a new clock with the full time, also after a click.'
        ]
      },
      {
        title: 'read the finger with pointer events',
        body: [
          { figure: 'finger' },
          'On `pointerdown` remember the place and the time. On `pointermove` compute the distance. Below 8 pixels do nothing: it may still be a click. After that, capture the pointer, so that the events keep coming when the finger leaves the stage.',
          'While the finger moves, do **not** call a state setter. Write one CSS variable, `--dx`, on the stage. The browser moves the three slides that matter, and React has nothing to do.',
          'Now the most forgotten line: `touch-action: pan-y`. Without it, the browser takes the finger for scrolling after a few pixels, sends `pointercancel`, and your swipe ends. With `touch-action: none`, the swipe works, but nobody can scroll the page past the carousel. `pan-y pinch-zoom` leaves scrolling up and down and zooming with two fingers to the browser.',
          { figure: 'judge' },
          'On `pointerup` decide. A quarter of the width is far enough. A short, quick flick counts, too. In all other cases both slides go back.',
          'Two small things: a drag ends with a click event, so stop it in the capture phase, or the link opens. And set `draggable={false}` on picture and link, or the mouse starts to drag a copy of the picture.'
        ]
      },
      {
        title: 'load the neighbours and nothing else',
        body: [
          { figure: 'load' },
          'Only slides that are near get an `img`. The first picture is probably the largest thing on the page, so it gets `fetchPriority="high"`, and the neighbours get `low`.',
          'Why not simply `loading="lazy"` for all? The browser then loads a picture when it comes near the visible part of the page. But a slide that is cut off by `overflow: hidden` may count as not visible, and then loading starts only when it slides in. We want it **one step earlier**, and only we know which one is next.',
          'Write `width` and `height` on each picture, or use `aspect-ratio`. Then the page below does not jump when a picture arrives.'
        ]
      },
      {
        title: 'say which one is shown',
        body: [
          { stepper: 'berit' },
          'The frame is a `section` with a label and `aria-roledescription="carousel"`. Each slide is a `group` with the name of the house. Do not write the word "carousel" into the label as well, or it is read twice.',
          'A person who presses "Next" and does not see the page needs an answer. A hidden `role="status"` says "3 of 5: The Bat". While the clock runs, it is empty. A voice that says something new every six seconds would make the whole page unusable.',
          'The stop button comes **first** in the carousel. Somebody with a keyboard must find it before the things that move. Its text says what it will do, "Stop slide rotation" or "Start slide rotation", so it needs no `aria-pressed`.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which way to build it?' },
      { table: { title: 'Three designs', head: ['Design', 'Good at', 'Costs'], rows: [['sides on one spot (this guide)', 'going round without an end, control over loading', 'your own swipe'], ['one long row with `translateX`', 'quick to write', 'runs back from the last to the first; all slides in one row'], ['a scrolling row with scroll snap', 'swipe, trackpad and keyboard come from the browser', 'no going round; the index must be read from the scroll position']], note: 'If nobody asked for going round, name the third one first. It is the least code.' } }
    ],
    staffIntro: 'A senior answer adds four things: the browser can do a lot of this, a carousel can hide what matters, moving costs power, and the numbers decide.',
    staffPoints: [
      { title: 'Let the browser swipe', body: [
        'A row with `overflow-x: auto` and `scroll-snap-type: x mandatory` can be swiped on every phone, with the right feeling and without a line of JavaScript. Scroll snap works in all current browsers since January 2020. The code is in the walkthrough.',
        'Chrome can even make the arrows and the dots in CSS, with `::scroll-button()` and `::scroll-marker` since version 135. On 25 December 2026 these two are still missing in other browsers, so treat them as an extra.'
      ] },
      { title: 'The fifth slide is nearly invisible', body: [
        'If something is important, do not put it on slide three. Before you build, ask for a number: how many people see each slide, and how many press the link on it?',
        { callout: { kind: 'staff', paras: ['Offer the other design in one sentence: five small pictures in a grid. All are visible at once, nothing moves, and there is no clock, no swipe and no stop button to build and to test.'] } }
      ] },
      { title: 'Do not animate what nobody sees', body: [
        'The tab can be visible and the carousel still far below. An `IntersectionObserver` can add one more reason to wait. It saves power on a phone, and it keeps the first slide for the moment when somebody arrives.',
        '`transform` is the right property to animate. The browser can move a finished picture of the slide, without a new layout for each frame. `left` or `margin` cannot do that.'
      ] },
      { title: 'The first picture is a speed question', body: [
        'If the carousel is at the top, its first picture is often the largest visible thing, and it decides how quickly the page feels ready. It must be in the HTML from the server, not added by a script, and never with `loading="lazy"`. Offer several sizes with `srcset`, because a phone does not need 1,200 pixels.'
      ] }
    ],
    walks: [
      { label: 'slides.js: going round, sides and the swipe rule', lang: 'js',
        code: `// slides.js: the arithmetic of a carousel (no React here)
export const wrap = (i, count) => ((i % count) + count) % count;

// Where does slide i stand: on the stage (0), waiting right (1) or left (-1)?
export function side(i, index, count) {
  const ahead = wrap(i - index, count);           // steps forward from the current one
  if (ahead === 0) return 0;
  if (ahead * 2 === count) return i > index ? 1 : -1;   // exactly opposite
  return ahead * 2 < count ? 1 : -1;
}

// The current slide and its two neighbours
export const isNear = (i, index, count) => [0, 1, count - 1].includes(wrap(i - index, count));

// A finger moved dx pixels in ms milliseconds: 1 next, -1 previous, 0 stay
export function judge(dx, ms, width) {
  const far = Math.abs(dx) > width / 4;
  const quick = Math.abs(dx) > 20 && Math.abs(dx) / ms > 0.5;
  return far || quick ? -Math.sign(dx) : 0;
}`,
        notes: [
          '`ahead` is the number of steps forward from the shown slide. Less than half of the count means: it waits on the right.',
          'A finger that goes to the **left** has a negative `dx` and wants the **next** slide, hence the minus sign.',
          'The three numbers in `judge` are taste. Keep them together, so that somebody with a phone in hand can tune them.'
        ] },
      { label: 'useRotation.js: the clock and its reasons', lang: 'js',
        code: `// useRotation.js: when may the pictures move by themselves?
import { useEffect, useState, useSyncExternalStore } from 'react';

const watchTab = tell => {
  document.addEventListener('visibilitychange', tell);
  return () => document.removeEventListener('visibilitychange', tell);
};

export function useRotation(next, index, every) {
  // 'off', 'auto' (by itself) or 'on' (somebody pressed the button)
  const [mode, setMode] = useState('off');
  const [hover, setHover] = useState(false);
  const tabHidden = useSyncExternalStore(watchTab, () => document.hidden, () => true);

  useEffect(() => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setMode('auto');
  }, []);

  const ticking = !tabHidden && (mode === 'on' || (mode === 'auto' && !hover));
  useEffect(() => {
    if (!ticking) return;
    const id = setTimeout(next, every);
    return () => clearTimeout(id);
  }, [ticking, index, every]);                    // a new slide gets the full time

  return { mode, setMode, setHover };
}`,
        notes: [
          'It begins with `off` and changes to `auto` only in the browser, after a look at the setting for motion. If JavaScript never arrives, nothing pretends to run.',
          '`useSyncExternalStore` reads `document.hidden`. Its third argument is the answer on the server: treat the tab as hidden, so nothing starts there.',
          '`next` is not in the list of dependencies. It changes with every rendering, but the effect starts again for each `index`, and so it always has the right one. Leave a comment for the lint rule.'
        ] },
      { label: 'Carousel.jsx: buttons, stage and finger', lang: 'jsx',
        code: `// Carousel.jsx: one slide at a time, by button, dot, finger or clock
import { useRef, useState } from 'react';
import { isNear, judge, side, wrap } from './slides.js';
import { useRotation } from './useRotation.js';

export function Carousel({ label, slides, every = 6000 }) {
  const count = slides.length;
  const [{ index, from }, setShown] = useState({ index: 0, from: 0 });
  const show = to => setShown({ index: wrap(to, count), from: index });
  const { mode, setMode, setHover } = useRotation(() => show(index + 1), index, every);
  const stage = useRef(null);
  const drag = useRef({ down: false, moving: false });

  function choose(to) {                           // a person decided: the clock stops
    setMode('off');
    show(to);
  }

  function onPointerDown(e) {
    if (!e.isPrimary || e.button !== 0) return;
    drag.current = { down: true, moving: false, x: e.clientX, at: e.timeStamp };
  }

  function onPointerMove(e) {
    const d = drag.current;
    if (!d.down || e.buttons === 0) return;
    const dx = e.clientX - d.x;
    if (!d.moving) {
      if (Math.abs(dx) < 8) return;               // still a click
      d.moving = true;
      setMode('off');
      stage.current.setPointerCapture(e.pointerId);
      stage.current.dataset.dragging = '';
    }
    stage.current.style.setProperty('--dx', \`\${dx}px\`);   // no rendering while it moves
  }

  function onPointerEnd(e) {
    const d = drag.current;
    d.down = false;
    if (!d.moving) return;
    const dx = e.clientX - d.x;
    const by = e.type === 'pointerup' ? judge(dx, e.timeStamp - d.at, stage.current.clientWidth) : 0;
    delete stage.current.dataset.dragging;
    stage.current.style.removeProperty('--dx');
    if (by) show(index + by);
    else setShown({ index, from: wrap(index - Math.sign(dx), count) });   // both slide back
  }

  return (
    <section
      className="carousel"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={e => setHover(e.pointerType === 'mouse')}
      onPointerLeave={() => setHover(false)}
      onFocus={e => { if (!e.target.closest('[data-rotation]')) setMode('off'); }}
    >
      <div className="bar">
        <button type="button" data-rotation onClick={() => setMode(mode === 'off' ? 'on' : 'off')}>
          {mode === 'off' ? 'Start slide rotation' : 'Stop slide rotation'}
        </button>
        <button type="button" onClick={() => choose(index - 1)}>Previous slide</button>
        <button type="button" onClick={() => choose(index + 1)}>Next slide</button>
        <div role="group" aria-label="Choose slide to display" className="dots">
          {slides.map((slide, i) => (
            <button key={slide.id} type="button" aria-label={slide.title} aria-disabled={i === index}
              onClick={() => { if (i !== index) choose(i); }} />
          ))}
        </div>
      </div>
      <div
        ref={stage}
        className="stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={e => { if (drag.current.moving) e.preventDefault(); }}
      >
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={slide.title}
            inert={i !== index}
            data-moves={i === index || i === from || undefined}
            style={{ '--side': side(i, index, count) }}
          >
            {(isNear(i, index, count) || i === from) && (
              <img src={slide.src} alt={slide.alt} draggable={false} width="1200" height="675"
                fetchPriority={i === index ? 'high' : 'low'} />
            )}
            <a href={slide.href} draggable={false}>{slide.title}</a>
          </div>
        ))}
      </div>
      <p role="status" className="hidden">
        {mode === 'off' && \`\${index + 1} of \${count}: \${slides[index].title}\`}
      </p>
    </section>
  );
}`,
        notes: [
          '`show` is for the clock, `choose` is for people. The only difference is that `choose` stops the clock.',
          'When a swipe was too short, `from` becomes the neighbour that was already half visible. So both get the transition and go back together.',
          'The hover rule looks at `pointerType`, because a finger sends `pointerenter`, too. The clock should wait for a mouse only.',
          'The part `|| i === from` keeps the old picture until it has left the stage, also after a long jump with a dot.'
        ] },
      { label: 'carousel.css: one spot, two numbers', lang: 'css',
        code: `/* carousel.css: all slides lie on one spot, and --side moves them away */
.stage {
  display: grid;
  overflow: hidden;
  touch-action: pan-y pinch-zoom;   /* up and down stay with the browser */
  user-select: none;
}
.stage > div {
  grid-area: 1 / 1;                 /* one on top of the other, so the height stays */
  transform: translateX(calc(var(--side) * 100% + var(--dx, 0px)));
}
.stage > [data-moves] { transition: transform 300ms ease-out; }
.stage[data-dragging] > div { transition: none; }

.stage img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; }
.dots button { width: 24px; height: 24px; border-radius: 50%; }
.dots [aria-disabled='true'] { outline: 3px solid; }

@media (prefers-reduced-motion: reduce) {
  .stage > [data-moves] { transition: none; }
}
.hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }`,
        notes: [
          '`grid-area: 1 / 1` puts all slides into the same cell. The cell gets the height of the tallest one, so nothing jumps.',
          'With reduced motion the slides change without sliding. The buttons still work.'
        ] },
      { label: 'snap.css: the short way', lang: 'css',
        code: `/* snap.css: the short way, a row that scrolls and stops at each picture */
.row {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;
}
.row > * {
  flex: 0 0 100%;
  scroll-snap-align: start;
}
@media (prefers-reduced-motion: no-preference) {
  .row { scroll-behavior: smooth; }
}`,
        notes: [
          'Give the row a label and `tabindex="0"`, so that it can be scrolled with the arrow keys. This file is from the documentation and not tried on a phone for this guide.'
        ] },
      { label: 'carousel.test.jsx: a false clock and a false finger', lang: 'jsx',
        code: `// carousel.test.jsx
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Carousel } from './Carousel.jsx';
import { isNear, judge, side, wrap } from './slides.js';

const houses = ['The Owl', 'The Wren', 'The Bat', 'The Squirrel', 'The Woodpecker'].map((title, i) => ({
  id: \`h\${i}\`, title, src: \`/h\${i}.jpg\`, alt: \`Treehouse \${title}\`, href: \`/houses/h\${i}\`
}));
let calm = false;                                 // prefers-reduced-motion?
let tabHidden = false;
const start = () => render(<Carousel label="Our treehouses" slides={houses} every={6000} />);
const wait = ms => act(() => vi.advanceTimersByTime(ms));
const shown = () => [...document.querySelectorAll('.stage > div')].findIndex(slide => !slide.hasAttribute('inert'));
const button = name => screen.getByRole('button', { name });
const pictures = () => [...document.querySelectorAll('img')].map(img => img.getAttribute('src').at(-5)).join('');
const stage = () => document.querySelector('.stage');
const at = (type, clientX, timeStamp, more) => {
  const e = new window.PointerEvent(type, { bubbles: true, cancelable: true, isPrimary: true, buttons: 1, clientX, ...more });
  Object.defineProperty(e, 'timeStamp', { value: timeStamp });
  fireEvent(stage(), e);
};

beforeEach(() => {
  vi.useFakeTimers();
  calm = tabHidden = false;
  window.matchMedia = () => ({ matches: calm });
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => tabHidden });
  Element.prototype.setPointerCapture = () => {};
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 400 });
});
afterEach(() => vi.useRealTimers());

test('the arithmetic goes round in both directions', () => {
  expect([wrap(5, 5), wrap(-1, 5), wrap(3, 5)]).toEqual([0, 4, 3]);
  expect([0, 1, 2, 3, 4].map(i => side(i, 4, 5))).toEqual([1, 1, -1, -1, 0]);
  expect([0, 1, 2, 3, 4].filter(i => isNear(i, 0, 5))).toEqual([0, 1, 4]);
});

test('the old and the new slide always stand on opposite sides', () => {
  for (let count = 2; count <= 9; count++) {
    for (let a = 0; a < count; a++) {
      for (let b = 0; b < count; b++) if (a !== b) expect(side(a, b, count)).toBe(-side(b, a, count));
    }
  }
});

test('a finger: far enough, quick enough, or neither', () => {
  expect(judge(-120, 900, 400)).toBe(1);          // far to the left: next
  expect(judge(60, 80, 400)).toBe(-1);            // short and quick to the right: previous
  expect(judge(60, 600, 400)).toBe(0);            // short and slow: stay
  expect(judge(-10, 5, 400)).toBe(0);             // a trembling finger
});

test('next, previous and dots, round the end', () => {
  start();
  fireEvent.click(button('Previous slide'));
  expect(shown()).toBe(4);
  fireEvent.click(button('Next slide'));
  expect(shown()).toBe(0);
  fireEvent.click(button('The Bat'));
  expect(shown()).toBe(2);
  expect(button('The Bat').getAttribute('aria-disabled')).toBe('true');
});

test('it moves by itself every six seconds and starts again at the end', () => {
  start();
  wait(5999);
  expect(shown()).toBe(0);
  wait(1);
  expect(shown()).toBe(1);
  for (let i = 0; i < 4; i++) wait(6000);
  expect(shown()).toBe(0);
});

test('the mouse on it: it waits, and then the slide gets its full time again', () => {
  start();
  const box = screen.getByRole('region', { name: 'Our treehouses' });
  wait(5000);
  fireEvent.pointerEnter(box, { pointerType: 'mouse' });
  wait(60000);
  expect(shown()).toBe(0);
  fireEvent.pointerLeave(box);
  wait(5999);
  expect(shown()).toBe(0);
  wait(1);
  expect(shown()).toBe(1);
});

test('focus inside stops it for good', () => {
  start();
  act(() => screen.getByRole('link', { name: 'The Owl' }).focus());
  act(() => document.activeElement.blur());
  wait(60000);
  expect(shown()).toBe(0);
  expect(button('Start slide rotation')).toBeTruthy();
});

test('the button starts it, although the mouse is still on it', () => {
  start();
  fireEvent.pointerEnter(screen.getByRole('region'), { pointerType: 'mouse' });
  fireEvent.click(button('Stop slide rotation'));
  fireEvent.click(button('Start slide rotation'));
  wait(6000);
  expect(shown()).toBe(1);
});

test('somebody who wants less motion gets none', () => {
  calm = true;
  start();
  wait(60000);
  expect(shown()).toBe(0);
  fireEvent.click(button('Start slide rotation')); // but may ask for it
  wait(6000);
  expect(shown()).toBe(1);
});

test('nothing moves in a hidden tab', () => {
  start();
  tabHidden = true;
  fireEvent(document, new Event('visibilitychange'));
  wait(60000);
  tabHidden = false;
  fireEvent(document, new Event('visibilitychange'));
  expect(shown()).toBe(0);
  wait(6000);
  expect(shown()).toBe(1);
});

test('only the picture and its neighbours are asked for', () => {
  start();
  expect(pictures()).toBe('014');
  fireEvent.click(button('The Bat'));
  expect(pictures()).toBe('0123');                // 0 is still sliding away
  fireEvent.click(button('Next slide'));
  expect(pictures()).toBe('234');
});

test('a swipe to the left shows the next slide', () => {
  start();
  at('pointerdown', 300, 0, { button: 0 });
  at('pointermove', 180, 200);
  expect(stage().style.getPropertyValue('--dx')).toBe('-120px');
  at('pointerup', 180, 210);
  expect(shown()).toBe(1);
  expect(stage().style.getPropertyValue('--dx')).toBe('');
  expect(button('Start slide rotation')).toBeTruthy();
});

test('the browser takes the finger for scrolling: nothing changes', () => {
  start();
  at('pointerdown', 300, 0, { button: 0 });
  at('pointermove', 180, 200);
  at('pointercancel', 0, 210);
  expect(shown()).toBe(0);
  expect('dragging' in stage().dataset).toBe(false);
});

test('a drag does not open the link, a click does', () => {
  start();
  const link = screen.getByRole('link', { name: 'The Owl' });
  at('pointerdown', 300, 0, { button: 0 });
  at('pointerup', 302, 90);
  expect(fireEvent.click(link)).toBe(true);
  at('pointerdown', 300, 100, { button: 0 });
  at('pointermove', 270, 500);
  at('pointerup', 270, 510);
  expect(fireEvent.click(link)).toBe(false);      // false: somebody called preventDefault
  expect(shown()).toBe(0);
});

test('only the shown slide can be reached, and a choice is announced', () => {
  start();
  expect(screen.getByRole('status').textContent).toBe('');       // quiet while it moves by itself
  fireEvent.click(button('Next slide'));
  expect(screen.getByRole('status').textContent).toBe('2 of 5: The Wren');
  expect(document.querySelectorAll('.stage > [inert]').length).toBe(4);
});`,
        notes: [
          'These 15 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0.',
          'jsdom has no layout, so the test sets a width of 400 pixels and gives each event its own time.',
          'What these tests **cannot** show: whether the movement is smooth, and whether a real phone shares the finger as we want. Try both on a phone.'
        ] }
    ],
    demos: [
      {
        title: 'Sleep in a tree',
        intro: 'Wait six seconds, or drag the picture, or use the buttons. Put the mouse on it and see what the clock says.',
        markup: `<div class="ca-box" role="region" aria-roledescription="carousel" aria-label="Our treehouses"><div class="demo-controls"><button type="button" class="ca-play">Stop slide rotation</button><button type="button" class="ca-prev">Previous slide</button><button type="button" class="ca-next">Next slide</button><span class="ca-dots" role="group" aria-label="Choose slide to display"></span></div>
          <div class="ca-stage"></div></div><p class="ca-clock"></p><p class="demo-readout ca-read" aria-live="polite"></p>`,
        css: '.ca-stage{display:grid;overflow:hidden;touch-action:pan-y pinch-zoom;user-select:none;border-radius:10px;max-width:520px;cursor:grab}.ca-stage>div{grid-area:1/1;transform:translateX(calc(var(--side)*100% + var(--dx,0px)))}.ca-stage>[data-moves]{transition:transform .3s ease-out}.ca-stage[data-dragging]>div{transition:none}.ca-stage svg{display:block;width:100%;height:auto}.ca-empty{aspect-ratio:16/9;background:#334155}.ca-name{margin:0;padding:8px 12px;font-weight:600;background:#1e293b;color:#f1f5f9}.ca-dots{display:inline-flex;gap:8px;align-items:center}.ca-dots button{width:28px;height:28px;min-width:28px;min-height:28px;padding:0;border-radius:50%}.ca-dots [aria-disabled="true"]{outline:3px solid #60a5fa;outline-offset:2px}@media (prefers-reduced-motion:reduce){.ca-stage>[data-moves]{transition:none}}:root[data-theme="light"] .ca-name{background:#e2e8f0;color:#0f172a}:root[data-theme="light"] .ca-empty{background:#cbd5e1}:root[data-theme="light"] .ca-dots [aria-disabled="true"]{outline-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['The Owl', 'The Wren', 'The Bat', 'The Squirrel', 'The Woodpecker'], n = names.length;
          const walls = ['#b45309', '#0e7490', '#6d28d9', '#be123c', '#4d7c0f'], skies = ['#93c5fd', '#fde68a', '#312e81', '#fecaca', '#a5f3fc'];
          const wrap = i => ((i % n) + n) % n, side = (i, at) => { const a = wrap(i - at); return !a ? 0 : a * 2 < n ? 1 : -1; }, near = (i, at) => [0, 1, n - 1].includes(wrap(i - at));
          let index = 0, from = 0, mode = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'auto', hover = false, timer = 0, drag = null, moved = false; const asked = new Set();
          const shape = (tag, at) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
          function picture(i) {
            const s = shape('svg', { viewBox: '0 0 320 180', role: 'img', 'aria-labelledby': 'ca-t' + i + ' ca-d' + i }), w = 70 + i * 8, x = 160 - w / 2;
            const title = shape('title', { id: 'ca-t' + i }), desc = shape('desc', { id: 'ca-d' + i }); title.textContent = 'The treehouse ' + names[i]; desc.textContent = 'A drawing: a small wooden house with a ladder, high up in a tree.';
            s.append(title, desc, shape('rect', { width: 320, height: 180, fill: skies[i] }), shape('rect', { y: 160, width: 320, height: 20, fill: '#3f6212' }), shape('rect', { x: 148, y: 90, width: 24, height: 75, fill: '#78350f' }), shape('circle', { cx: 110, cy: 62, r: 42, fill: '#166534' }), shape('circle', { cx: 210, cy: 62, r: 42, fill: '#166534' }), shape('circle', { cx: 160, cy: 40, r: 38, fill: '#15803d' }),
              shape('rect', { x, y: 74, width: w, height: 44, fill: walls[i] }), shape('path', { d: `M${x - 8} 76 L160 ${50 - i * 3} L${x + w + 8} 76 Z`, fill: '#1c1917' }), shape('rect', { x: 150, y: 90, width: 20, height: 28, fill: '#fef3c7' }), shape('path', { d: 'M186 118 L200 164 M198 118 L212 164 M190 130 H202 M194 143 H206 M198 156 H210', stroke: '#451a03', 'stroke-width': 3 }));
            return s;
          }
          const slides = names.map((name, i) => G.el('div', { role: 'group', 'aria-roledescription': 'slide', 'aria-label': name }, G.el('div', { class: 'ca-pic' }, G.el('div', { class: 'ca-empty' })), G.el('p', { class: 'ca-name' }, name)));
          const dots = names.map((name, i) => G.el('button', { type: 'button', 'aria-label': name, onclick: () => i !== index && choose(i) }));
          $('.ca-stage').append(...slides); $('.ca-dots').append(...dots);
          function draw() {
            slides.forEach((s, i) => {
              s.style.setProperty('--side', side(i, index)); s.toggleAttribute('data-moves', i === index || i === from); s.toggleAttribute('inert', i !== index);
              if (near(i, index) && !asked.has(i)) { asked.add(i); G.put(s.querySelector('.ca-pic'), picture(i)); }
              dots[i].setAttribute('aria-disabled', i === index);
            });
            G.put($('.ca-play'), mode === 'off' ? 'Start slide rotation' : 'Stop slide rotation'); clock();
            G.put($('.ca-read'), mode === 'off' ? (index + 1) + ' of ' + n + ': ' + names[index] + '. Pictures asked for so far: ' + asked.size + '.' : 'Pictures asked for so far: ' + asked.size + '.');
          }
          function clock() {
            clearTimeout(timer); const runs = !document.hidden && (mode === 'on' || (mode === 'auto' && !hover));
            G.put($('.ca-clock'), 'Clock: ' + (runs ? 'runs, 6 seconds for each slide' : mode === 'off' ? 'off, until somebody presses the start button' : 'waits') + ' (mode ' + mode + ')');
            if (runs) timer = setTimeout(() => { if (root.isConnected) show(index + 1); }, 6000);
          }
          function show(to) { from = index; index = wrap(to); draw(); }
          function choose(to) { mode = 'off'; show(to); }
          $('.ca-prev').addEventListener('click', () => choose(index - 1)); $('.ca-next').addEventListener('click', () => choose(index + 1));
          $('.ca-play').addEventListener('click', () => { mode = mode === 'off' ? 'on' : 'off'; draw(); });
          const box = $('.ca-box'), stage = $('.ca-stage');
          box.addEventListener('pointerenter', e => { hover = e.pointerType === 'mouse'; clock(); }); box.addEventListener('pointerleave', () => { hover = false; clock(); });
          box.addEventListener('focusin', e => { if (e.target !== $('.ca-play') && mode !== 'off') { mode = 'off'; draw(); } });
          document.addEventListener('visibilitychange', () => { if (root.isConnected) clock(); });
          stage.addEventListener('pointerdown', e => { if (e.isPrimary && e.button === 0) { drag = { x: e.clientX, at: e.timeStamp }; moved = false; } });
          stage.addEventListener('pointermove', e => { if (!drag || !e.buttons) return; const dx = e.clientX - drag.x; if (!moved) { if (Math.abs(dx) < 8) return; moved = true; mode = 'off'; draw(); stage.setPointerCapture(e.pointerId); stage.dataset.dragging = ''; } stage.style.setProperty('--dx', dx + 'px'); });
          const end = e => { if (!drag) return; const dx = e.clientX - drag.x, ms = e.timeStamp - drag.at; drag = null; if (!moved) return; delete stage.dataset.dragging; stage.style.removeProperty('--dx'); const go = e.type === 'pointerup' && (Math.abs(dx) > stage.clientWidth / 4 || (Math.abs(dx) > 20 && Math.abs(dx) / ms > 0.5)); if (go) show(index - Math.sign(dx)); else { from = wrap(index - Math.sign(dx)); draw(); } };
          stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
          draw();
        },
        read: 'Go backwards from the first house: The Woodpecker comes from the left, one step. Three pictures are asked for at the beginning, and the fourth and the fifth only when you come near. Now press the start button with the mouse: the mode is "on", so the mouse does not stop it.'
      },
      {
        title: 'Is it a swipe?',
        intro: 'Set the distance and the time of a movement on a stage of 400 pixels, or draw a movement on the pad.',
        markup: `<div class="demo-controls"><label>Distance <input type="range" class="sw-far" min="0" max="200" step="5" value="60"></label><label>Time <input type="range" class="sw-long" min="20" max="600" step="10" value="300"></label></div>
          <div class="demo-stage"><div class="sw-pad">draw a movement to the left or to the right here</div><div class="sw-chart"></div></div><p class="demo-readout sw-read" aria-live="polite"></p>`,
        css: '.sw-pad{height:84px;display:grid;place-items:center;border:2px dashed #8791a7;border-radius:10px;touch-action:pan-y pinch-zoom;user-select:none;text-align:center;padding:8px;cursor:grab}.sw-chart svg{display:block;width:100%;max-width:520px;height:auto;margin-top:12px}.sw-yes{fill:#166534}.sw-no{fill:#334155}.sw-dot{fill:#fbbf24;stroke:#0f172a;stroke-width:2}.sw-word{fill:#f8fafc;font:14px system-ui,sans-serif;text-anchor:middle}:root[data-theme="light"] .sw-yes{fill:#bbf7d0}:root[data-theme="light"] .sw-no{fill:#e2e8f0}:root[data-theme="light"] .sw-word{fill:#0f172a}',
        js(root, G) {
          const $ = s => root.querySelector(s), shape = (tag, at, text) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); if (text) e.textContent = text; return e; };
          const chart = shape('svg', { viewBox: '0 0 600 200', role: 'img', 'aria-labelledby': 'sw-title sw-desc' }), dot = shape('circle', { class: 'sw-dot', r: 8 });
          chart.append(shape('title', { id: 'sw-title' }, 'Far or quick enough?'), shape('desc', { id: 'sw-desc' }, 'A chart with the time to the right and the distance upwards. Far or quick movements lie in the area "moves on", the others in "slides back". The dot is your movement.'), shape('path', { class: 'sw-yes', d: 'M0 0 H600 V100 H200 L40 180 H0 Z' }), shape('path', { class: 'sw-no', d: 'M0 180 H40 L200 100 H600 V200 H0 Z' }), shape('text', { class: 'sw-word', x: 330, y: 56 }, 'moves on'), shape('text', { class: 'sw-word', x: 400, y: 160 }, 'slides back'), dot);
          $('.sw-chart').append(chart);
          function tell(dx, ms) {
            const d = Math.abs(dx), far = d > 100, quick = d > 20 && d / ms > 0.5;
            dot.setAttribute('cx', Math.min(ms, 600)); dot.setAttribute('cy', 200 - Math.min(d, 200));
            G.put($('.sw-read'), d + ' px in ' + ms + ' ms, ' + (d / ms).toFixed(2) + ' px per ms: ' + (far ? 'far enough, it moves on.' : quick ? 'short but quick, it moves on.' : d <= 20 ? 'too small, it slides back.' : 'too slow for so short a way, it slides back.'));
          }
          const sliders = () => tell(+$('.sw-far').value, +$('.sw-long').value);
          $('.sw-far').addEventListener('input', sliders); $('.sw-long').addEventListener('input', sliders);
          let down = null; const pad = $('.sw-pad');
          pad.addEventListener('pointerdown', e => { down = { x: e.clientX, at: e.timeStamp }; pad.setPointerCapture(e.pointerId); });
          pad.addEventListener('pointerup', e => { if (down) tell(Math.round(e.clientX - down.x), Math.max(1, Math.round(e.timeStamp - down.at))); down = null; });
          pad.addEventListener('pointercancel', () => { down = null; G.put($('.sw-read'), 'pointercancel: the browser took the finger for scrolling.'); });
          sliders();
        },
        read: 'At the beginning, 60 pixels in 300 milliseconds is too slow. Make the time 100, and the same distance moves on. On a phone, draw downwards over the pad: the page scrolls, and the readout shows `pointercancel`.'
      }
    ],
    mistakes: [
      { wrong: 'The clock is a `setInterval` that starts once.', right: 'Then a click on Next after 5.9 seconds is followed by another change at once. Start a new `setTimeout` for each slide.' },
      { wrong: 'It stops while the mouse is on it, so nobody needs a stop button.', right: 'On a phone there is no mouse, and with a keyboard neither. WCAG 2.2.2 asks for a way to stop it.' },
      { wrong: 'I use `touch-action: none`, now the swipe works.', right: 'And the page cannot be scrolled there. Use `pan-y pinch-zoom`.' },
      { wrong: 'The other slides are outside, so nobody can reach them.', right: 'The Tab key can. Set `inert` on them.' },
      { wrong: 'I listen for `pointerup` and nothing else.', right: 'If the browser takes the finger, only `pointercancel` comes. Without it, the picture stays between two places.' },
      { wrong: 'I put `aria-live` on it, so everything is read.', right: 'Every six seconds, in the middle of another sentence. Speak only when the clock is off.' },
      { wrong: 'All five pictures get `loading="lazy"`.', right: 'Then the first one is late, too. The first one is urgent, the neighbours are next, the rest can wait.' }
    ],
    say: [
      'I keep one number, the index, and the slide that we came from. All slides lie on the same spot. A small function gives each a side, left, right or here, by the shorter way round, so the last one and the first one are neighbours.',
      'The clock is an effect with a timeout for each slide. It has three modes. In "auto" it waits for the mouse. Any action of a person switches it off, and only the start button brings it back. With reduced motion it begins switched off, and in a hidden tab it stands still.',
      'For the swipe I use pointer events. After 8 pixels I capture the pointer and write one CSS variable. A quarter of the width or a quick flick counts. `touch-action: pan-y` leaves scrolling to the browser, and pointercancel puts the slide back.',
      'Only the shown picture and its neighbours are loaded. The other slides are inert. The stop button comes first, and a status line says "3 of 5: The Bat" when a person has chosen.'
    ],
    follow: [
      ['It works with five slides. What about two?', 'The buttons work: the other picture comes from the right and goes back to the right. A drag to the wrong side shows an empty place, because the only neighbour cannot wait on both sides. I would either show no swipe for two, or put copies into the page, so that there are four. With one slide I show just the picture, without any control.'],
      ['How do you show three slides at once?', 'The step stays one, but the stage shows a window of three. `side` is no longer enough; each slide needs its distance, such as -1, 0, 1, 2, and its width is a third. The words change as well: the status must say "2 to 4 of 9". At this point I would seriously consider a scrolling row instead.'],
      ['How would you count which slides are seen?', 'I would send an event when a slide has been on the stage for one second and at least half of the carousel is on the screen, once for each visit and slide. I would keep "shown by the clock" and "chosen by a person" apart, because the first says little about interest.'],
      ['The page is written from right to left. What changes?', 'In Arabic or Hebrew the next slide should come from the left. I read the direction from the document and turn the sign of the sides and of the swipe. The names "Previous slide" and "Next slide" stay, only their places change, and CSS does that by itself if I use logical properties.'],
      ['Why not a library?', 'For a shop with ten carousels I would take one, and I would test three things first: can it be stopped, can the hidden slides be reached with Tab, and how large is it. For one simple gallery, scroll snap and two buttons are less code than the settings of a library.']
    ],
    quiz: [
      ['There are five slides, and the index is 4. On which side does slide 1 wait?', 'On the right. It is two steps forward and three steps back, so forward is shorter.'],
      ['The clock has run for five seconds on a slide. The mouse comes, stays ten seconds and leaves. When does the slide change?', 'Six seconds after the mouse has left. The clock starts again from the beginning.'],
      ['Somebody presses a dot and goes away for an hour. Which slide is shown then?', 'The same one. A choice switches the clock off, and only the start button switches it on.'],
      ['A finger moves 60 pixels to the left in 80 milliseconds on a stage of 400 pixels. What happens?', 'The next slide comes. It is less than a quarter of the width, but 0.75 pixels per millisecond is quick.'],
      ['Which pictures are asked for when the page opens with five slides?', 'Three: the first one, the second one and the last one.'],
      ['What does the browser send when it begins to scroll with your finger?', '`pointercancel`. No `pointerup` comes after it.'],
      ['Why do only two slides get a transition?', 'Because a waiting slide may change its side, and with a transition it would fly across the stage.']
    ],
    takeaways: [
      'One index, and a side for each slide by the shorter way round.',
      'A transition only for the new slide and the old one.',
      'The clock has modes: auto, off and on. People switch it off, only the button switches it on.',
      'A new timeout for each slide gives everybody the full time.',
      '`touch-action: pan-y pinch-zoom` keeps the page scrollable.',
      'Handle `pointercancel`, and stop the click after a drag.',
      '`inert` for hidden slides, a status line only when a person has chosen.',
      'Load the shown picture first and then its two neighbours.'
    ],
    related: ['countdown-timer', 'useeffect-deps-cleanup', 'responsive-product-image-gallery', 'lazy-loading-code-splitting', 'accessibility-basics'],
    staff: [
      'Ask whether it has to move, and offer a grid as the honest alternative.',
      'Scroll snap gives you the swipe for free; build your own only for going round.',
      'The first picture belongs into the HTML of the server and is never lazy.',
      'Let the clock wait as well when the carousel is not on the screen.'
    ],
    sources: [
      ['W3C APG: Carousel (Slide Show or Image Rotator) pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/carousel/'],
      ['W3C: Understanding WCAG 2.2.2 Pause, Stop, Hide', 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html'],
      ['W3C: Understanding WCAG 2.5.7 Dragging Movements', 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html'],
      ['MDN: touch-action', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action'],
      ['MDN: pointercancel event', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/pointercancel_event'],
      ['MDN: inert', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert'],
      ['MDN: CSS scroll snap', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_snap']
    ],
    portal: {
      good: [
        'One index plus `from`; slides stacked on one grid cell with `--side` (-1, 0, 1) by the shorter way round, transition only for the two that move.',
        'Clock modes auto/off/on: hover waits, any human action switches off, reduced motion starts off; swipe by pointer events with `touch-action: pan-y`, `pointercancel`, `inert` for hidden slides, only neighbours loaded.'
      ],
      code: { lang: 'js', tags: ['react', 'pointer events', 'timers'], src: "const wrap = (i, count) => ((i % count) + count) % count;\n\n// 0 on the stage, 1 waits right, -1 waits left\nfunction side(i, index, count) {\n  const ahead = wrap(i - index, count);\n  if (ahead === 0) return 0;\n  if (ahead * 2 === count) return i > index ? 1 : -1;\n  return ahead * 2 < count ? 1 : -1;\n}\n\nuseEffect(() => {\n  if (!ticking) return;\n  const id = setTimeout(next, 6000);   // a new slide gets the full time\n  return () => clearTimeout(id);\n}, [ticking, index]);" }
    }
  });
})();
