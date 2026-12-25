(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  const no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the four watchers, which one speaks, what it says, what the page does.
  const WHO = ['Mutation', 'Resize', 'Intersection', 'Performance'];
  const fr = (what, on, says, page, note) => `${T(12, 20, what, 'd-warn')}${WHO.map((w, i) => B(12 + i * 176, 34, 166, 34, i === on ? ok : gr, [w, i === on ? 'd-bold' : S])).join('')}
    ${T(12, 100, 'says', 'd-dim')}${B(66, 82, 642, 30, on < 0 ? no : bl, [says, 'd-small'])}${T(12, 140, 'page', 'd-dim')}${B(66, 122, 642, 30, ye, [page, 'd-small'])}${T(12, 180, note)}`;

  registerGuide('observer-apis-four', {
    schema: 2,
    id: 'observer-apis-four', track: 'platform', order: 2, level: 'Medium',
    title: 'The Observer APIs: Intersection, Resize, Mutation and Performance observers',
    concepts: ['browser-apis', 'performance', 'dom', 'observability'],
    verified: '2026-12-25',
    goal: '"Twelve Tunnels" grows mushrooms in an old railway cutting. Its page has twelve live cards, one for each tunnel. Each card draws a curve of the damp air. When Nils closes the menu at the side, the cards get wider, but the curves stay narrow. The curves at the very bottom are drawn ten times in a second, although nobody sees them. A map from another company puts a banner over the opening hours. And the report about the speed of the page is empty. By the end of this guide you will be able to choose the right one of the four observers of the browser, know when each of them speaks, avoid the trap that belongs to each, and say when plain CSS does it better.',
    question: ['Compare the four Observer APIs of the browser. When do you use which one?'],
    ask: [
      'What does each of the **four** watch?',
      'Why is `ResizeObserver` better than the event **`resize`** of the window?',
      '**When** does each one call you: at once, before the picture, or later?',
      'What is the classic **trap** of each?'
    ],
    plain: 'You notice nothing, and that is the point. Curves fit into their cards. What you do not see costs no battery. And the people who build the page see how quick it really was for you.',
    expects: [
      'That you can say in one sentence what each one watches: visible, size, content, time.',
      'That all four **collect** and tell you later, so none of them is called for each small thing.',
      'That you know the traps: the resize loop, the endless loop of changes, and the forgotten `buffered`.',
      'That you first ask whether **CSS** can do it: container queries, `content-visibility`, lazy loading.',
      'That you **stop** each observer when its element goes away.'
    ],
    words: [
      ['Observer', 'An object of the browser that watches something and calls your function.'],
      ['Callback', 'The function that you give, and that is called later.'],
      ['Entry, record', 'One message in the list that you get.'],
      ['`IntersectionObserver`', 'Is it visible, and how much of it?'],
      ['`ResizeObserver`', 'How big is this element now?'],
      ['`MutationObserver`', 'What was added, taken away or changed in the page?'],
      ['`PerformanceObserver`', 'What has the browser measured?'],
      ['Content box', 'The inner size of an element, without padding and border.'],
      ['Container query', 'CSS that depends on the size of a box, and not of the window.'],
      ['Microtask', 'Work that is done right after the running code, before anything else.'],
      ['Frame', 'One round of the browser: scripts, layout, picture.'],
      ['Resize loop', 'A size changes in answer to a change of size, again and again.'],
      ['`buffered`', 'The wish to get also what was measured before you came.'],
      ['`disconnect`', 'To end the watching.']
    ],
    prereqs: [
      ['intersection', 'the first observer in detail, with its three settings'],
      ['event-loop', 'microtasks, tasks and frames'],
      ['react-basics', 'effects and their clean-up']
    ],
    analogy: {
      title: 'four people on the night watch',
      paras: [
        'At night, four people watch over the mushroom tunnels. The first one stands at a **window** beside the moving belt and says when a basket comes into view and when it leaves. The second has a **tape measure** and says when a bed or a curtain has another width. The third sits at the **door** with a notebook and writes down who came in, who went out and what was moved. The fourth has a **stopwatch** and notes how long the fans needed to start.',
        'None of them runs to the director for each small thing. They collect their notes and bring them **together**, each at a fixed time. This is good. But each has a weakness. The one with the tape measure gets confused if the director moves the curtain each time after hearing about the curtain. The one at the door writes down also what the director carries in, and tells it to the director, who carries in something else. And the one with the stopwatch says nothing about the time before the shift began, unless you **ask for the old notes**.'
      ]
    },
    figures: [
      {
        id: 'four', viewBox: '0 0 720 226', title: 'Which one for which question?',
        desc: 'Four rows. Is it visible: IntersectionObserver, or first loading lazy and content-visibility. How big is it: ResizeObserver, or first a container query in CSS. What has changed in the page: MutationObserver, or first your own state or event. How quick was it: PerformanceObserver, nothing in CSS.',
        caption: 'Look at the **right** column first. The best observer is the one that you do not need.',
        svg: `${T(12, 20, 'your question', S)}${T(200, 20, 'the observer', S)}${T(440, 20, 'try this first', S)}${[['is it visible?', 'IntersectionObserver', 'loading="lazy", content-visibility', bl], ['how big is it?', 'ResizeObserver', 'container queries in CSS', ok], ['what has changed?', 'MutationObserver', 'your own state, or an event', ye], ['how quick was it?', 'PerformanceObserver', 'nothing else can do it', gr]].map(([q, o, f, k], i) => `${T(12, 58 + i * 48, q, 'd-bold')}${B(200, 36 + i * 48, 216, 36, k, [o, M])}${T(440, 58 + i * 48, f, 'd-small')}`).join('')}`
      },
      {
        id: 'frame', viewBox: '0 0 720 214', title: 'When does each one speak?',
        desc: 'A time line of one frame: your script, microtasks with MutationObserver, requestAnimationFrame, layout, ResizeObserver, IntersectionObserver is worked out, the picture is painted, then tasks with the callbacks of IntersectionObserver and, some time later, PerformanceObserver.',
        caption: 'Two speak **before** the picture, so they can still repair it. Two speak **after** it, and must not try.',
        svg: `${[['your code', gr, 84], ['microtasks', ye, 92], ['animation frame', gr, 118], ['layout', gr, 70], ['resize', ok, 70], ['picture', gr, 78], ['tasks', bl, 128]].reduce(([o, x], [t, f, w], i) => [o + B(x, 60, w - 6, 40, f, [t, 'd-small']) + (i === 5 ? `<path class="d-line d-dash" d="M${x + w + 3} 40 V170"/>` : ''), x + w + (i === 5 ? 12 : 4)], ['', 12])[0]}${T(148, 42, 'MutationObserver', 'd-small d-mid')}${T(420, 42, 'ResizeObserver', 'd-small d-mid')}${T(636, 42, 'IntersectionObserver', 'd-small d-mid')}${T(636, 126, 'PerformanceObserver,', 'd-small d-mid')}${T(636, 144, 'when there is time', S + ' d-mid')}${A('M12 172 H700')}${T(12, 200, 'one frame, about 16 milliseconds', 'd-dim')}`
      },
      {
        id: 'window', viewBox: '0 0 720 206', title: 'The window has not changed, the card has',
        desc: 'Left: a page with an open menu at the side and a narrow card with a curve that fits. Right: the menu is closed, the card is wide, the curve is still narrow, because no resize event of the window came. Below: ResizeObserver on the card tells 620 pixels.',
        caption: 'The event `resize` belongs to the window. A menu, a longer word or a loaded font do **not** set it off.',
        svg: `<rect class="f-none d-line" x="12" y="24" width="320" height="110" rx="8"/>${B(22, 34, 90, 90, gr, ['menu', 'd-small'])}${B(122, 34, 200, 90, bl)}<path class="d-line" d="M132 100 C160 60 200 110 240 80 S290 60 312 90"/>${T(12, 16, 'before', S)}<rect class="f-none d-line" x="388" y="24" width="320" height="110" rx="8"/>${B(398, 34, 300, 90, bl)}<path class="d-line" d="M408 100 C436 60 476 110 516 80 S566 60 588 90"/>${T(646, 84, 'empty', S + ' d-mid')}${T(388, 16, 'the menu is closed', S)}
          ${T(12, 164, "window.addEventListener('resize')", 'd-mono d-small')}${T(330, 164, 'silent', 'd-warn')}${T(12, 190, 'ResizeObserver on the card', 'd-mono d-small')}${T(330, 190, '"I am 300 pixels wide now."', 'd-bold')}`
      },
      {
        id: 'loop', viewBox: '0 0 720 236', title: 'Why the resize loop is broken off',
        desc: 'Three boxes inside of each other: page, card, chart. Rule: in one frame, after the callback for the card only deeper boxes are told. Case one: the card changes the chart inside, allowed. Case two: the card changes itself, has to wait for the next frame, error event. Case three: the chart changes the card around it, has to wait too.',
        caption: '**Inwards** is fine, in the same frame. Yourself or outwards has to wait, and the browser reports it.',
        svg: `${B(12, 12, 200, 190, 'f-grey')}${T(24, 32, 'page', S)}${B(28, 44, 168, 142, 'f-blue')}${T(40, 64, 'card', S)}${B(44, 78, 136, 92, 'f-green', ['chart', 'd-small'])}
          ${[['the card changes the chart', 'told in the same frame', ok], ['the card changes itself', 'must wait for the next frame', bad], ['the chart changes the card', 'must wait for the next frame', bad]].map(([a, b, f], i) => `${T(232, 48 + i * 52, a, 'd-small d-bold')}${B(452, 28 + i * 52, 256, 32, f, [b, 'd-small'])}`).join('')}${T(240, 198, 'If something must wait, the window gets the event error:', 'd-small')}${T(240, 220, 'ResizeObserver loop completed with undelivered notifications.', M)}`
      },
      {
        id: 'buffered', viewBox: '0 0 720 196', title: 'You always come too late',
        desc: 'A time line: at 0.4 seconds the first picture, at 1.1 seconds the largest element, at 1.8 seconds your script starts, at 2.5 seconds a click. Without buffered you get only the click. With type and buffered true you get all of it. With entryTypes, buffered is ignored.',
        caption: 'The three lower lines were tried in Node with marks. The third is the one that surprises.',
        svg: `<path class="d-line" d="M12 50 H700"/>${[[90, 'first picture', gr], [250, 'largest element', gr], [410, 'your script', ye], [570, 'a click', gr]].map(([x, t, f]) => `<circle class="${f}" cx="${x}" cy="50" r="7"/>${T(x, 32, t, 'd-small d-mid')}`).join('')}${[["{ type: 'mark' }", 0], ["{ type: 'mark', buffered: true }", 1], ["{ entryTypes: ['mark'], buffered: true }", 0]].map(([c, all], i) => `${T(12, 98 + i * 34, c, M)}${B(330, 80 + i * 34, 378, 27, all ? ok : bad, [all ? 'everything, also from before' : 'only what comes from now on', 'd-small'])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'evening', viewBox: '0 0 720 194', title: 'One minute on the page of Twelve Tunnels',
      desc: 'Seven frames with the four observers, the one that speaks, what it says and what the page does. The page has loaded, performance tells about the largest element, two cards are visible, a card scrolls out, the menu is closed, the chart is drawn anew, the foreign map adds a banner, the page is left and everything is ended.',
      svg: `<g class="step-frame" data-caption="Step 1: the page is there. The script for measuring starts late, but it asks for the old notes with buffered.">${fr('after 1.8 seconds', 3, 'largest-contentful-paint: 1,120 ms, the picture of the old tunnel', 'puts the number aside, and sends it later', 'This entry is older than the script that reads it.')}</g>
        <g class="step-frame" data-caption="Step 2: two of the twelve cards are visible. Only these two begin to draw their curves.">${fr('the first cards', 2, 'card 1 and 2: visible. The other ten: not visible.', 'starts two curves, and not twelve', 'The first message always comes, also for what is not visible.')}</g>
        <g class="step-frame" data-caption="Step 3: Nils scrolls down. One card leaves, another one comes.">${fr('scrolling', 2, 'card 1: gone. Card 3: visible.', 'stops one curve, starts another', 'No code ran while scrolling, only twice at the edges.')}</g>
        <g class="step-frame" data-caption="Step 4: Nils closes the menu at the side. The window is as wide as before, but the cards are not.">${fr('menu closed', 1, 'card 2: 620 × 240. Card 3: 620 × 240.', 'sets the width of the canvas, before the picture', 'The curve is right at once. Nothing flickers.')}</g>
        <g class="step-frame" data-caption="Step 5: the size of the canvas changes inside of the card. This is deeper, so it is allowed in the same frame.">${fr('the same frame', 1, 'canvas in card 2: 620 × 200', 'draws the curve anew', 'If it changed the card itself, the browser would break off here.')}</g>
        <g class="step-frame" data-caption="Step 6: the map of the other company adds a banner. The page cannot ask the map, but it can watch its box.">${fr('a foreign banner', 0, 'in the box of the map: one element was added', 'moves the opening hours below the map', 'Only this box is watched, and only for added elements.')}</g>
        <g class="step-frame" data-caption="Step 7: Nils goes to another page of the app. Each start gave back a function that ends it, and now all of them are called.">${fr('leaving', -1, 'nobody speaks any more', 'calls stop() four times', 'Without this, the curves would go on in the dark.')}</g>`
    }],
    bigPicture: [
      'Before there were observers, pages **asked** all the time. At each scroll event: is it visible now? Four times in a second: is it wider now? Each question made the browser stop and measure. An observer turns this round. You say once what interests you, and you are called when there is news.',
      { figure: 'four' },
      'All four have the same form: make one with your function, `observe(…)`, and at the end `disconnect()`. This makes them look like brothers. But they watch different things, and they speak at **different moments**. This second difference is what people get wrong, and it explains most of the traps.',
      { figure: 'frame' }
    ],
    stepsIntro: [
      'One step for each observer, then the moments, the end, and a way to use all four in the same manner.'
    ],
    steps: [
      {
        title: 'visible or not: IntersectionObserver',
        body: [
          'It says when an element comes into view or leaves it. Use it to start and stop work: draw a curve, play a film, load the next part of a list. The Easy guide on this observer explains its three settings, so here are only the points that matter next to the others.',
          'It speaks **after** the picture, so it is always a little late. For loading, make the area larger with `rootMargin: "300px"`, and you are early again. For things that must be exact in each frame, such as a line that follows the scrolling, take CSS: `position: sticky` or scroll animations.',
          'The first call comes for **every** element, also for those that are not visible. If your function begins with "now it is visible, load it", all of it is loaded. Look at `isIntersecting`. One observer can watch hundreds of elements, so do not make one for each card.'
        ]
      },
      {
        title: 'how big: ResizeObserver, but CSS first',
        body: [
          { figure: 'window' },
          'If only the **look** should change, such as two columns in a wide card and one in a narrow one, you need no JavaScript. Container queries do it, in all current browsers since February 2023. An observer is for things that CSS cannot do: drawing on a `<canvas>`, giving a size to a library for charts, counting how many lines fit.',
          'It speaks after the layout and **before** the picture. So you can still correct something, and nobody sees the wrong state. The entry already contains the size, `entry.contentBoxSize[0].inlineSize`. Do not measure again with `getBoundingClientRect`.',
          'Two small things from our lab. The size may be 299.8 and then 300.2, without any difference on the screen, so round it and compare. And for sharp lines on a canvas, `devicePixelContentBoxSize` gives the real pixels, but Safari does not have it. There, multiply by `devicePixelRatio`.'
        ]
      },
      {
        title: 'do not turn the screw that you are watching',
        body: [
          { figure: 'loop' },
          'Your function hears "the card is 300 wide", and makes the card 10 pixels wider. This is news again. Without a rule, the browser would never get to paint. So there is a rule: in one frame, after a message about a box, only boxes **deeper inside** are reported. Everything else has to wait for the next frame, and the window gets an `error` event with the famous sentence.',
          'The sentence says "undelivered", and not "crashed". Often it is harmless, for example when a scroll bar appears and disappears. But if it comes in each frame, your code has a circle. Then do not hide it with `requestAnimationFrame`. This only spreads the circle over many frames. Ask: **which** size depends on **which**, and cut one of the two.',
          'A good rule: watch the **outer** box, and change only things inside of it.'
        ]
      },
      {
        title: 'what has changed: MutationObserver, for foreign things',
        body: [
          'It says which elements were added or removed, which attribute was changed, which text. In your own app you rarely need it: you made the change yourself, so you know about it. It is made for things that are **not yours**: a widget of another company, a text editor, the page around a browser extension.',
          'It speaks very early: right after the running code, as a microtask. A hundred changes in one go give **one** call with a hundred records. That is cheap. What is expensive is watching too much. `subtree: true` with `attributes: true` on `document.body` reports every small animation. Watch the smallest box, and only the kind of change that you need. For attributes there is `attributeFilter`.',
          'The trap: your function changes something in the same box and calls itself. This is worse than with sizes, because microtasks run until there are none left. In our test, it went round 1,000 times, and in this time no timer ran. In a browser, the page would be **frozen**, without an error. The remedy: `disconnect()`, change, `observe()` again.'
        ]
      },
      {
        title: 'how quick: PerformanceObserver, and the old notes',
        body: [
          { figure: 'buffered' },
          'The browser measures a lot by itself: when the largest element appeared, how long each click took, which files were loaded. This observer gives you the notes. Since December 2025, the largest element and the times of clicks are known in Chrome, Firefox **and** Safari. Jumps of the layout and long frames are still only in Chrome and Edge.',
          'So ask first: `PerformanceObserver.supportedEntryTypes.includes(type)`. And your script nearly always starts **after** the interesting moment. With `buffered: true` you get the old notes as well. But only together with `type`. If you write `entryTypes: ["mark"]` with a list, `buffered` is ignored, and nobody tells you. We tried it.',
          'For real numbers from visitors, take the small library `web-vitals`. The rules, such as when the number for the largest element is final, are full of special cases. The Hard guides on performance and on observing pages go into this.'
        ]
      },
      {
        title: 'end what you have begun',
        body: [
          'An observer that is not ended goes on, and holds your function and everything that the function knows. In an app that changes its pages without a reload, this adds up over the hours.',
          'So give all four the same form: a function that **starts** and gives back a function that **ends**. This fits exactly to the effects of React: `useEffect(() => onSize(ref.current, setSize), [])`.',
          'There is one more thing at the end. What has been noted but not yet reported is **lost** with `disconnect()`. In our test, a change right before it was never seen. For a clean end, first call `takeRecords()` and work through the rest. This exists for changes, visibility and measurements, but not for sizes.'
        ]
      },
      {
        title: 'choose, and say why not the others',
        body: [
          { stepper: 'evening' },
          'The page of Twelve Tunnels needs all four, and each only for its own job. The curves start and stop with visibility. The canvas follows the size of its card. The foreign map is watched at one single box. And the measurements ask for the old notes.',
          'And what it does **not** need: an observer for "two columns or one", because this is a container query. One for the list of its own tunnels, because the state knows it. And one for the images, because `loading="lazy"` is one word.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'All four, side by side' },
      { table: { title: 'The table that is asked for in interviews', head: ['', 'Intersection', 'Resize', 'Mutation', 'Performance'], rows: [['watches', 'visible part', 'size of a box', 'elements, attributes, text', 'measurements'], ['speaks', 'after the picture', 'before the picture', 'right after your code', 'when there is time'], ['first call', 'always, at once', 'always, at once', 'only after a change', 'at once, with `buffered`'], ['the trap', 'forgetting `isIntersecting`', 'changing the same box', 'an endless loop', '`buffered` with `entryTypes`'], ['one for many elements', 'yes', 'yes', 'yes', 'one for each type'], ['all browsers since', 'March 2019', 'July 2020', 'July 2015', 'depends on the type']] } }
    ],
    staffIntro: 'A senior answer adds four things: how many observers, sizes that travel through the whole app, foreign code, and errors that are none.',
    staffPoints: [
      { title: 'One observer or five hundred?', body: [
        'A list with 500 rows, each with its own observer: each has its own callback, and the browser has to call 500 functions. One shared observer gets **one** call with all entries. For visibility and for sizes, this is a noticeable difference in long lists. In our lab file, all elements with the same setting share one. The price is a small table that says which function belongs to which element, and it must be tidied up. For five cards, do not do it.'
      ] },
      { title: 'Do not send sizes through the whole app', body: [
        'It is tempting: a hook that gives the width of a box, and components that ask `if (width > 600)`. Then each change of size draws half of the page anew, at each step while somebody drags a divider. And on the server, there is no width, so the first picture is wrong and jumps. Use container queries for the look. If JavaScript really must know, give it a **class** ("narrow", "wide") and not a number, so that it changes twice and not 200 times.'
      ] },
      { title: 'A widget that you cannot trust', body: [
        'Watching a foreign widget with a `MutationObserver` is a repair, and not an agreement. The next version of the widget has other elements, and your code does nothing, or the wrong thing. Before that, ask whether there is an event or a setting for it. If not, write down why, watch as little as possible, and let a test in a real browser run each night against the real widget. If the widget is important for sales, put it into a frame, where it cannot touch your page at all.'
      ] },
      { title: 'The error that fills your reports', body: [
        '"ResizeObserver loop completed with undelivered notifications" is the most frequent entry in many error reports, and nearly always harmless for the user. Do not simply throw all of them away. Count them for each page. A few at the change of a scroll bar are normal. If one page suddenly has a thousand times more after a release, somebody has built a circle, and the battery of the visitors pays for it. For everything else, a filter with a limit is right.'
      ] }
    ],
    walks: [
      { label: 'watch.js: four observers, one form', lang: 'js',
        code: `// Four observers, one form: start something, and get back the function that ends it.

const shared = new Map();                                              // one IntersectionObserver for all elements with the same settings
export function onView(element, tell, { near = '0px' } = {}) {
  if (!shared.has(near)) {
    const tells = new Map();
    shared.set(near, { tells, observer: new IntersectionObserver(entries => { for (const e of entries) tells.get(e.target)?.(e.isIntersecting); }, { rootMargin: near }) });
  }
  const { observer, tells } = shared.get(near);
  tells.set(element, tell); observer.observe(element);
  return () => { observer.unobserve(element); tells.delete(element); };
}

export function onSize(element, tell) {
  let last = '';
  const observer = new ResizeObserver(([entry]) => {
    const { inlineSize, blockSize } = entry.contentBoxSize[0], width = Math.round(inlineSize), height = Math.round(blockSize), key = width + 'x' + height;
    if (key !== last) { last = key; tell({ width, height }); }          // half a pixel is no news
  });
  observer.observe(element);
  return () => observer.disconnect();
}

export function onChange(element, tell, what = { childList: true }) {
  const observer = new MutationObserver(records => {
    observer.disconnect();                                             // what tell() changes is not reported to ourselves
    try { tell(records); } finally { if (!ended) observer.observe(element, what); }
  });
  let ended = false;
  observer.observe(element, what);
  return () => { ended = true; const rest = observer.takeRecords(); observer.disconnect(); if (rest.length) tell(rest); };
}

export function onTiming(type, tell, options = {}) {
  if (!PerformanceObserver.supportedEntryTypes.includes(type)) return () => {};
  const observer = new PerformanceObserver(list => list.getEntries().forEach(tell));
  observer.observe({ type, buffered: true, ...options });              // buffered: also what happened before us
  return () => { observer.takeRecords().forEach(tell); observer.disconnect(); };
}`,
        notes: [
          '`onChange` stops listening while your function works. So it may change the same box.',
          '`onTiming` does nothing in browsers that do not know the type. An unknown type is no error there, only a warning in the console, so it is better to ask before.'
        ] },
      { label: 'useSize.js: a hook that gives a word', lang: 'js',
        code: `import { useEffect, useRef, useState } from 'react';
import { onSize } from './watch.js';

// const [ref, kind] = useSize(({ width }) => (width < 400 ? 'narrow' : 'wide'));
export function useSize(turnInto = size => size) {
  const ref = useRef(null), turn = useRef(turnInto), [value, setValue] = useState(null);   // null: not known yet, also on the server
  useEffect(() => { turn.current = turnInto; });
  useEffect(() => onSize(ref.current, size => setValue(turn.current(size))), []);          // start gives back the end
  return [ref, value];
}`,
        notes: [
          'If the caller turns the size into a word, React draws the component only when the word changes. In our test, 201 different widths led to fewer than 8 drawings.',
          'For the look alone, a container query is still better.'
        ] },
      { label: 'frame.js: the resize loop as a small model', lang: 'js',
        code: `// A small model of what the browser does with ResizeObservers in one frame.
// boxes: { name: { depth, size } }     react(name, boxes) may change sizes, like a callback does.
export function frame(boxes, seen, react) {
  let shallowest = -1; const log = [];
  for (;;) {
    const changed = Object.keys(boxes).filter(n => seen[n] !== boxes[n].size);
    const active = changed.filter(n => boxes[n].depth > shallowest);    // only deeper than the last round
    if (!active.length) return { log, left: changed };                  // left: told in the next frame, with an error event
    shallowest = Math.min(...active.map(n => boxes[n].depth));
    for (const n of active) seen[n] = boxes[n].size;
    for (const n of active) { log.push(\`\${n}: \${boxes[n].size}\`); react(n, boxes); }
  }
}`,
        notes: [
          'This follows the rule in the specification: after each round, only boxes that are deeper than the shallowest one of this round.',
          'It is a model for understanding. The browser does the same with real layouts.'
        ] },
      { label: 'watch.test.js: what can be proved without a browser', lang: 'js',
        code: `import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { PerformanceObserver as NodeObserver, performance as clock } from 'node:perf_hooks';
import { onChange, onSize, onTiming, onView } from './watch.js';
import { frame } from './frame.js';

const tick = () => new Promise(r => setTimeout(r, 0));
let made;
beforeEach(() => {
  made = [];
  class Pretend { constructor(tell, options) { Object.assign(this, { tell, options, elements: new Set() }); made.push(this); } observe(e) { this.elements.add(e); } unobserve(e) { this.elements.delete(e); } disconnect() { this.elements.clear(); } }
  vi.stubGlobal('IntersectionObserver', class extends Pretend {}); vi.stubGlobal('ResizeObserver', class extends Pretend {});
});
afterEach(() => vi.unstubAllGlobals());

test('100 changes, one message, after the running code', async () => {
  const box = document.createElement('div'), calls = [];
  new MutationObserver(records => calls.push(records.length)).observe(box, { childList: true });
  for (let i = 0; i < 100; i++) box.append('x');
  expect(calls).toEqual([]);
  await Promise.resolve(); expect(calls).toEqual([100]);
});

test('an observer that changes what it watches never ends', async () => {
  const box = document.createElement('div'); let rounds = 0, timerRan = false;
  const observer = new MutationObserver(() => { if (++rounds === 1000) observer.disconnect(); else box.append('!'); });
  observer.observe(box, { childList: true }); setTimeout(() => { timerRan = true; }, 0);
  box.append('start');
  while (rounds < 1000) await Promise.resolve();
  expect(timerRan).toBe(false);                                         // 1,000 rounds, and no timer, no click, no picture in between
});

test('onChange may tidy up without hearing itself, and loses nothing at the end', async () => {
  const box = document.createElement('div'), told = [];
  const stop = onChange(box, records => { told.push(records.length); box.append('tidy'); });
  box.append('a', 'b'); await tick(); expect(told).toEqual([1]);
  box.append('c'); await tick(); expect(told).toEqual([1, 1]);
  box.append('d'); stop(); expect(told).toEqual([1, 1, 1]); await tick(); expect(told).toHaveLength(3);
});

test('disconnect alone throws the last changes away', async () => {
  const box = document.createElement('div'), told = vi.fn(), observer = new MutationObserver(told);
  observer.observe(box, { childList: true }); box.append('last words'); observer.disconnect();
  await tick(); expect(told).not.toHaveBeenCalled();
});

test('PerformanceObserver: what was before it came', async () => {
  clock.mark('early'); const got = { plain: [], buffered: [], list: [] };
  const by = (name, options) => { const o = new NodeObserver(l => got[name].push(...l.getEntries().map(e => e.name))); o.observe(options); return o; };
  const all = [by('plain', { type: 'mark' }), by('buffered', { type: 'mark', buffered: true }), by('list', { entryTypes: ['mark'], buffered: true })];
  clock.mark('late'); await new Promise(r => setTimeout(r, 20)); all.forEach(o => o.disconnect());
  expect(got).toEqual({ plain: ['late'], buffered: ['early', 'late'], list: ['late'] });        // buffered needs type, not entryTypes
});

test('onTiming passes over what the browser does not know', () => {
  expect(PerformanceObserver.supportedEntryTypes ?? []).not.toContain('no-such-thing');
  vi.stubGlobal('PerformanceObserver', NodeObserver); expect(() => onTiming('no-such-thing', () => {})()).not.toThrow();
});

test('onView: one observer for 200 elements, and a clean end', () => {
  const seen = []; const cards = Array.from({ length: 200 }, () => document.createElement('i')), stops = cards.map((c, i) => onView(c, v => seen.push([i, v])));
  expect(made).toHaveLength(1); made[0].tell([{ target: cards[7], isIntersecting: true }]); expect(seen).toEqual([[7, true]]);
  stops.forEach(s => s()); expect(made[0].elements.size).toBe(0); made[0].tell([{ target: cards[7], isIntersecting: false }]); expect(seen).toHaveLength(1);
});

test('onSize: only whole pixels, only news', () => {
  const told = []; onSize(document.createElement('div'), s => told.push(s.width));
  for (const inlineSize of [300, 300.2, 299.8, 310]) made[0].tell([{ contentBoxSize: [{ inlineSize, blockSize: 100 }] }]);
  expect(told).toEqual([300, 310]);
});

test('the resize loop, as a model', () => {
  const grow = (n, b) => { if (n === 'card') b.card.size += 10; };
  expect(frame({ card: { depth: 2, size: 100 } }, {}, grow)).toEqual({ log: ['card: 100'], left: ['card'] });           // it changes itself: the rest waits
  const inner = (n, b) => { if (n === 'card') b.chart.size = b.card.size - 20; };
  expect(frame({ card: { depth: 2, size: 100 }, chart: { depth: 3, size: 0 } }, { chart: 0 }, inner)).toEqual({ log: ['card: 100', 'chart: 80'], left: [] });   // deeper is fine
  const outer = (n, b) => { if (n === 'chart') b.card.size += 5; };
  expect(frame({ card: { depth: 2, size: 100 }, chart: { depth: 3, size: 50 } }, { card: 100 }, outer).left).toEqual(['card']);  // upwards is not
});`,
        notes: [
          'These 9 tests, and one for the hook, passed with Vitest 5.1.2 on Node 24. The changes were watched with the real `MutationObserver` of jsdom, the measurements with the real `PerformanceObserver` of Node.',
          'jsdom has no layout, so visibility and size were played by a pretended class. **No real browser** was used. The order inside of a frame comes from the specifications.'
        ] }
    ],
    demos: [
      {
        title: 'Two of the four, live',
        intro: 'Make the box wider or narrower, and add notes to it. The page writes down who speaks, and how often.',
        markup: `<div class="demo-controls"><label>Width of the box <input type="range" class="ob-width" min="30" max="100" value="70"></label><button type="button" class="ob-one">Add one note</button><button type="button" class="ob-many">Add 50 notes at once</button><button type="button" class="ob-clear">Empty</button></div>
          <div class="demo-stage"><div class="ob-box"><canvas class="ob-canvas" height="60" aria-hidden="true"></canvas><div class="ob-notes"></div></div></div><p class="demo-readout ob-read" aria-live="polite"></p>`,
        css: '.ob-box{border:2px solid #60a5fa;border-radius:10px;padding:10px;box-sizing:border-box}.ob-canvas{display:block;width:100%;height:60px}.ob-notes{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px;max-height:90px;overflow:auto}.ob-notes i{font-style:normal;font-size:.8em;border:1px solid #8791a7;border-radius:5px;padding:1px 6px}:root[data-theme="light"] .ob-box{border-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.ob-box'), canvas = $('.ob-canvas'), notes = $('.ob-notes'); let sizes = 0, changes = 0, records = 0, width = 0, n = 0;
          const say = who => G.put($('.ob-read'), who + ' ResizeObserver: ' + sizes + (sizes === 1 ? ' call' : ' calls') + (width ? ', now ' + width + ' pixels wide' : '') + '. MutationObserver: ' + changes + (changes === 1 ? ' call' : ' calls') + ', ' + records + (records === 1 ? ' record.' : ' records.'));
          function curve() { const c = canvas.getContext && canvas.getContext('2d'); if (!c) return; canvas.width = width; c.strokeStyle = getComputedStyle(box).borderTopColor; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= width; x += 4) c.lineTo(x, 30 + 18 * Math.sin(x / 26) + 6 * Math.sin(x / 7)); c.stroke(); }
          if (typeof ResizeObserver === 'function') new ResizeObserver(([e]) => { const w = Math.round(e.contentBoxSize ? e.contentBoxSize[0].inlineSize : e.contentRect.width); if (w === width) return; width = w; sizes++; curve(); say('The size has changed.'); }).observe(box);
          new MutationObserver(list => { changes++; records += list.length; say('The content has changed.'); }).observe(notes, { childList: true });
          const add = k => { for (let i = 0; i < k; i++) notes.append(G.el('i', {}, 'note ' + ++n)); };
          $('.ob-width').addEventListener('input', e => { box.style.width = e.target.value + '%'; }); box.style.width = '70%';
          $('.ob-one').addEventListener('click', () => add(1)); $('.ob-many').addEventListener('click', () => add(50)); $('.ob-clear').addEventListener('click', () => { G.put(notes); }); say('Nothing yet.');
        },
        read: 'Fifty notes are one call with fifty records. And the curve is drawn anew only when the width has really changed.'
      },
      {
        title: 'A resize loop, round by round',
        intro: 'What does your function change after it hears about the card? Look which boxes are told in the first frame.',
        markup: `<div class="demo-controls"><label>The function changes <select class="ol-what"><option value="chart">the chart inside</option><option value="card">the card itself</option><option value="page">the column around it</option></select></label><button type="button" class="ol-next">Next frame</button><button type="button" class="ol-reset">Start again</button></div>
          <div class="demo-stage"><ol class="ol-log"></ol></div><p class="demo-readout ol-read" aria-live="polite"></p>`,
        css: '.ol-log{margin:0;padding-left:24px;display:grid;gap:6px;max-height:210px;overflow:auto}.ol-log li{border:1px solid #8791a7;border-radius:7px;padding:5px 10px}.ol-log li.ol-wait{border-color:#f87171;border-width:2px}:root[data-theme="light"] .ol-log li.ol-wait{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s); let boxes, seen, frames, log, errors;
          function reset() { boxes = { column: { depth: 1, size: 640 }, card: { depth: 2, size: 600 }, chart: { depth: 3, size: 200 } }; seen = { column: 640, card: 580, chart: 200 }; frames = errors = 0; log = []; next(); }
          function next() {
            const what = $('.ol-what').value; let top = -1, told = 0; frames++;
            for (;;) {
              const changed = Object.keys(boxes).filter(k => seen[k] !== boxes[k].size), active = changed.filter(k => boxes[k].depth > top);
              if (!active.length) { if (changed.length) { errors++; log.push([frames, changed.join(', ') + ': has to wait. The window gets an error event.', true]); } else if (!told) log.push([frames, 'nothing new, nobody is called', false]); break; }
              top = Math.min(...active.map(k => boxes[k].depth)); active.forEach(k => { seen[k] = boxes[k].size; });
              for (const k of active) { told++; log.push([frames, k + ' is told: ' + boxes[k].size + ' pixels', false]); if (k === 'card') { if (what === 'chart') boxes.chart.size = boxes.card.size - 20; if (what === 'card') boxes.card.size += 10; if (what === 'page') boxes.column.size += 10; } if (k === 'column') boxes.card.size = boxes.column.size - 40; }
            }
            G.put($('.ol-log'), ...log.map(([f, t, w]) => G.el('li', { class: w ? 'ol-wait' : '' }, 'frame ' + f + ', ' + t)));
            G.put($('.ol-read'), errors ? errors + (errors === 1 ? ' error event' : ' error events') + ' in ' + frames + (frames === 1 ? ' frame.' : ' frames.') + ' Press "Next frame": does it ever come to rest?' : 'No error in ' + frames + (frames === 1 ? ' frame.' : ' frames.'));
          }
          $('.ol-next').addEventListener('click', next); $('.ol-reset').addEventListener('click', reset); $('.ol-what').addEventListener('change', reset); reset();
        },
        read: 'Only the first choice comes to rest. The other two go on in each frame, for as long as the page is open.'
      }
    ],
    mistakes: [
      { wrong: 'For the width of a card, I listen to `resize` of the window.', right: 'A menu, a font or a longer text change the card without the window. Use `ResizeObserver`, or CSS.' },
      { wrong: 'A `ResizeObserver` decides between one and two columns.', right: 'This is a container query, and needs no JavaScript.' },
      { wrong: 'The function of a `ResizeObserver` changes the size of the same box.', right: 'Watch the outer box, and change only what is inside.' },
      { wrong: 'A `MutationObserver` on the whole `body`, for all kinds of changes.', right: 'Watch the smallest box and only what you need. In your own app, use your state.' },
      { wrong: '`entryTypes: [...]` together with `buffered: true`.', right: '`buffered` works only with `type`. Make one observer for each type.' },
      { wrong: 'The first call means that the element is visible.', right: 'It comes for all elements. Look at `isIntersecting`.' },
      { wrong: 'The component is gone, the observer is still there.', right: 'End it in the clean-up, and take the last records with you.' }
    ],
    say: [
      'Intersection watches what is visible, Resize the size of a box, Mutation what changes in the page, and Performance what the browser has measured. All four collect and call me later.',
      'They speak at different moments. Mutation comes right after my code, Resize after the layout and before the picture, Intersection and Performance after it.',
      'Each has a trap. Resize: do not change the box that you watch. Mutation: an endless loop, if I change what I watch. Performance: `buffered` works only with `type`.',
      'First I ask whether CSS can do it: container queries, lazy loading, `content-visibility`. And whatever I start, I end in the clean-up.'
    ],
    follow: [
      ['How would you write a hook `useSize` for React?', 'It takes a ref and gives back width and height. In an effect, it starts `onSize`, and the function that ends it is the clean-up. The first value is `null`, because on the server and in the first picture there is no size, and the component must be able to live with that. I round, and set the state only for a new value. If the caller needs only "narrow or wide", I let them give a function that turns the size into a word, so that the component is not drawn for each pixel.'],
      ['Can an `IntersectionObserver` tell that something lies on top of the element?', 'The normal one cannot. It only compares rectangles with the visible area. Chrome has an extension, `trackVisibility` with a `delay`, that also looks whether something covers the element or whether it is transparent. It is made for advertisements and payment buttons, against tricks with invisible frames. Firefox and Safari do not have the whole of it. For my own page, I would solve the covering in the layout.'],
      ['Why does a `MutationObserver` not fire for the text in an input field?', 'Because typing changes the **property** `value` and not the attribute, and no element is added. For fields there is the event `input`. The same goes for a checkbox and for the scroll position. The observer sees the tree of elements with its attributes and texts, and nothing of the inner state.'],
      ['How do you test code with these observers?', 'In two parts. The logic, "what do I do when it is visible", gets a pretended observer whose function the test calls by hand. This runs in milliseconds. The rest, whether the real observer really fires with my settings, I check in a real browser: scroll, look whether the picture has come. In jsdom there are only `MutationObserver` and what Node offers for measuring. The other two are missing completely, because there is no layout.'],
      ['Are there more of them?', 'A few, for special jobs. `ReportingObserver` hands you warnings of the browser, for example about old functions, and `PressureObserver` tells how busy the processor is, in Chrome. They have the same form. If somebody asks for a "scroll observer": there are `scrollend` and scroll animations in CSS, and in most cases the visibility was what they wanted to know.']
    ],
    quiz: [
      ['A menu at the side is closed, and a chart gets wider. Which observer?', '`ResizeObserver` on the box around the chart.'],
      ['Which of the four speak before the picture is painted?', '`MutationObserver` and `ResizeObserver`.'],
      ['50 elements are added in one loop. How often is the function of a `MutationObserver` called?', 'Once, with 50 records.'],
      ['Your function hears about the card and changes the chart inside of it. Is there an error?', 'No. Deeper boxes are told in the same frame.'],
      ['`observe({ entryTypes: ["mark"], buffered: true })`: do you get old marks?', 'No. `buffered` works only with `type`.'],
      ['A card should show its picture on the left when it is wide, and on top when it is narrow. What do you use?', 'A container query in CSS, and no observer.'],
      ['What is lost with `disconnect()`, and how do you save it?', 'The records that were not reported yet. Call `takeRecords()` before.']
    ],
    takeaways: [
      'Visible, size, content, time: four questions, four observers.',
      'All of them collect, and call you later.',
      'Two speak before the picture, two after it.',
      'Watch the outer box, change the inner one.',
      'Never change what a `MutationObserver` watches without a pause.',
      '`buffered` needs `type`.',
      'CSS first: container queries and lazy loading.',
      'Starting gives back a function that ends.'
    ],
    related: ['intersection', 'event-loop', 'infinite-scroll-feed', 'frontend-observability', 'memory-leak-8hr-retail-session'],
    staff: [
      'Share one observer in long lists, and only there.',
      'Give components a word for the size, and not a number.',
      'Put foreign widgets into a frame before you watch them.',
      'Count resize loop errors for each page, and look at jumps.'
    ],
    sources: [
      ['MDN: ResizeObserver', 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver'],
      ['CSSWG: Resize Observer, processing model', 'https://drafts.csswg.org/resize-observer/#processing-model'],
      ['MDN: IntersectionObserver', 'https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver'],
      ['MDN: MutationObserver', 'https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver'],
      ['MDN: PerformanceObserver.observe()', 'https://developer.mozilla.org/en-US/docs/Web/API/PerformanceObserver/observe'],
      ['MDN: CSS container queries', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries'],
      ['WHATWG HTML: Update the rendering', 'https://html.spec.whatwg.org/multipage/webappapis.html#update-the-rendering'],
      ['web-vitals', 'https://github.com/GoogleChrome/web-vitals']
    ],
    portal: {
      good: [
        'Intersection = visible part (after paint, first call for every element, check `isIntersecting`); Resize = box size (after layout, before paint); Mutation = DOM edits (microtask, batched); Performance = measurements (`type` + `buffered: true`, `entryTypes` ignores `buffered`).',
        'Traps: changing the observed box gives "loop completed with undelivered notifications", only deeper boxes are told in the same frame; a MutationObserver that edits its own target freezes the page. CSS first (container queries, `loading=lazy`). Always return a stop function; `takeRecords()` before `disconnect()`.'
      ],
      code: { lang: 'js', tags: ['browser-apis'], src: "// Every start gives back the function that ends it. Fits useEffect(() => onSize(ref.current, setSize), [])\nfunction onView(element, tell, near = '0px') {\n  const o = new IntersectionObserver(([e]) => tell(e.isIntersecting), { rootMargin: near });\n  o.observe(element); return () => o.disconnect();\n}\nfunction onSize(element, tell) {                         // watch the outer box, change only what is inside\n  let last = '';\n  const o = new ResizeObserver(([e]) => {\n    const { inlineSize, blockSize } = e.contentBoxSize[0], width = Math.round(inlineSize), height = Math.round(blockSize);\n    if (last !== (last = width + 'x' + height)) tell({ width, height });\n  });\n  o.observe(element); return () => o.disconnect();\n}\nfunction onChange(element, tell, what = { childList: true }) {\n  let ended = false;\n  const o = new MutationObserver(records => {\n    o.disconnect();                                      // do not hear what tell() changes itself\n    try { tell(records); } finally { if (!ended) o.observe(element, what); }\n  });\n  o.observe(element, what);\n  return () => { ended = true; const rest = o.takeRecords(); o.disconnect(); if (rest.length) tell(rest); };\n}\nfunction onTiming(type, tell) {                          // 'largest-contentful-paint', 'event', 'mark', …\n  if (!PerformanceObserver.supportedEntryTypes.includes(type)) return () => {};\n  const o = new PerformanceObserver(list => list.getEntries().forEach(tell));\n  o.observe({ type, buffered: true });                   // buffered works with type, not with entryTypes\n  return () => o.disconnect();\n}" }
    }
  });
})();
