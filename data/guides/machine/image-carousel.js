(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('image-carousel', {
    schema: 3,
    id: 'image-carousel',
    track: 'machine',
    order: 18,
    level: 'Medium',
    title: 'Image Carousel (autoplay, pause, swipe)',
    concepts: ['react', 'accessibility', 'pointer events', 'timers', 'performance', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '45 min', needs: ['Next, previous and dots', 'Autoplay that can be paused and respects reduced motion', 'Swipe on touch screens', 'Only nearby images are loaded'], hints: ['Keep one number in state: the index of the visible picture.', 'For next and previous, use the remainder operator: `(index + 1) % n` and `(index - 1 + n) % n`.', 'Start a new timeout for each slide, clear it in the cleanup, and stop autoplay for good when someone presses a control.'] },
    goal: 'After this guide you can build a picture carousel with arrows, dots, autoplay and swiping that nobody is annoyed by.',
    ask: ['Build a carousel with **arrows, dots, autoplay and swipe**.', 'When must the **autoplay** stop?', 'How do you recognise a **swipe**, without preventing the page from scrolling?', 'Which pictures are **loaded** at the beginning?'],
    plain: 'Five pictures, but only one can be seen. Arrows, dots, and after a few seconds it goes on by itself. What must you think of?',
    start: {
      know: 'You know `useState`, `useEffect` with a timer, and events.',
      need: 'The heart is **one number**: which picture is shown? Everything else only changes this number: arrows, dots, the timer and the finger.'
    },
    words: [
      ['Carousel', 'Several pictures at the same place, one after the other.'], ['Slide', 'One picture with its text.'], ['Index', 'The number of the slide, beginning with 0.'], ['Modulo', '`%`: the remainder of a division. For going round and round.'], ['Autoplay', 'It goes on by itself.'], ['Pointer events', 'Events for mouse, finger and pen together.'], ['touch-action', 'Tells the browser which movements it keeps for itself.'], ['inert', 'Cannot be reached: not by Tab, not by click.'], ['Reduced motion', 'A setting of people who get dizzy from movements.']
    ],
    big: [
      { figure: 'one' },
      { ordered: ['One number and two arrows.', 'Show only one slide.', 'Dots.', 'Autoplay with a stop button.', 'Swiping.', 'Load only what is needed.'] }
    ],
    lesson: [
      {
        title: 'Ask first: is it needed?',
        body: [
          { word: ['Carousel', 'Most visitors see only the first picture. For important things a simple row or a grid is often better.'] },
          'And if it should be a row that is moved with the finger, CSS can do it without JavaScript:',
          { play: { id: 'snap', title: 'The simple way: a row that snaps', html: "<div class=\"row\" tabindex=\"0\" role=\"region\" aria-label=\"Products\">\n  <div>Pen</div><div>Bag</div><div>Book</div><div>Cup</div>\n</div>\n\n<style>\n  .row { display: flex; gap: 8px; overflow-x: auto; scroll-snap-type: x mandatory; }\n  .row div { flex: 0 0 80%; height: 90px; scroll-snap-align: center;\n             display: grid; place-items: center; background: lightblue; color: black; }\n</style>", task: 'Move the row sideways. It always stops at a card. Make the cards 45% wide.', height: 130 } },
          'Say this in the interview. Then build what is asked for.',
          { think: { q: 'What can this row not do?', a: 'Go on by itself, and go from the last to the first one.' } }
        ]
      },
      {
        title: 'One number, round and round',
        body: [
          { word: ['Index', 'With five slides: 0, 1, 2, 3, 4.'] },
          { word: ['Modulo', 'After 4 comes 0 again. `(4 + 1) % 5` is 0. For going back we add the length first, because `-1 % 5` is -1 in JavaScript.'] },
          { play: { id: 'mod', title: 'Try it: next and back', js: "const count = 5;\nconst next = index => (index + 1) % count;\nconst back = index => (index - 1 + count) % count;\n\nconsole.log('after 4 comes', next(4));\nconsole.log('before 0 comes', back(0));\nconsole.log('without the trick:', (0 - 1) % count);", task: 'Write one function `go(index, step)` for both directions.' } },
          { word: ['Slide', 'The visible one is `index === i`. All others are hidden.'] },
          { word: ['inert', 'If a hidden slide contains a link, Tab would still reach it. The attribute `inert` prevents that.'] },
          { think: { q: 'Would you store "previous slide" and "next slide" in the state?', a: 'No. Both can be calculated from the index.' } }
        ]
      },
      {
        title: 'Autoplay, but polite',
        body: [
          { word: ['Autoplay', 'After 5 seconds go to the next one. A timer per slide, not one for everything:'] },
          { code: { label: 'one timer per slide', lang: 'jsx', src: "useEffect(() => {\n  if (!playing) return;\n  const timer = setTimeout(() => setIndex(next(index)), 5000);\n  return () => clearTimeout(timer);\n}, [playing, index]);" } },
          'Because `index` is in the dependencies, the 5 seconds begin again after each change. If you press "Next", it does not jump on again after half a second.',
          { table: { title: 'When does it stop?', head: ['Situation', 'Reaction'], rows: [['mouse or focus on it', 'pause, because someone is reading'], ['arrow, dot or swipe', 'stop. The person decides from now on'], ['stop button', 'stop. **It is required** (WCAG 2.2.2)'], ['reduced motion', 'do not start at all'], ['tab in the background', 'pause']] } },
          { word: ['Reduced motion', 'Asked with `matchMedia(\'(prefers-reduced-motion: reduce)\').matches`.'] },
          { demo: 0 },
          { think: { q: 'Why is "pause with the mouse on it" not enough?', a: 'On a phone there is no mouse, and with the keyboard neither. So a visible button is needed.' } }
        ]
      },
      {
        title: 'Recognise a swipe',
        body: [
          { word: ['Pointer events', '`pointerdown` begins, `pointermove` moves, `pointerup` ends. They are the same for mouse, finger and pen.'] },
          'We remember where the finger went down. At the end we compare: more than 50 pixels to the left means "next", to the right "back".',
          { word: ['touch-action', 'With `touch-action: pan-y` you say: "Moving up and down belongs to the browser, sideways to me." So the page can still be scrolled.'] },
          { lines: { title: 'start and end', lang: 'jsx', rows: [
            ['const startX = useRef(null);', 'Remembers where the finger went down. A ref is enough, because nothing on the page depends on it.'],
            ['onPointerDown={event => { startX.current = event.clientX; }}', 'Finger down: note the horizontal position.'],
            ['onPointerUp={event => {', 'Finger up: now we decide.'],
            ['  if (startX.current === null) return;', 'There was no start, so there is no swipe.'],
            ['  const moved = event.clientX - startX.current;', 'The distance. A negative number means: moved to the left.'],
            ['  startX.current = null;', 'Reset it for the next time.'],
            ['  if (Math.abs(moved) > 50) go(moved < 0 ? 1 : -1);', '`Math.abs` ignores the direction. Over 50 pixels it counts as a swipe. To the left means the next picture, to the right the previous one.'],
            ['}}', ''],
            ['onPointerCancel={() => { startX.current = null; }}', 'The browser has taken over, for example for scrolling. Then forget the start.']
          ] } },
          { stepper: 'swipe' },
          '`pointercancel` comes when the browser takes over the finger, for example for scrolling. Then we forget the start.',
          { demo: 1 },
          { think: { q: 'What would happen with `touch-action: none`?', a: 'Nobody could scroll the page any more when the finger is on the carousel. On a phone this can be the whole screen.' } }
        ]
      },
      {
        title: 'Slow, fast or by accident?',
        body: [
          'Our rule "more than 50 pixels" is simple. But try it on a phone: a short, quick flick of 30 pixels does nothing, although everybody means "next". And someone who scrolls down slightly diagonally changes the slide by mistake.',
          'Three questions make it better: how far, how fast, and in which direction?',
          { play: { id: 'swipe', title: 'Try it: far, fast or by accident', task: 'A picture is 300 pixels wide. Would half of it be a better limit than 50?', js: "function decide({ dx, dy, ms }) {\n  if (Math.abs(dy) > Math.abs(dx)) return 'nothing (more down than sideways)';\n  const speed = Math.abs(dx) / ms;                      // pixels per millisecond\n  const enough = Math.abs(dx) > 50 || (Math.abs(dx) > 15 && speed > 0.4);\n  if (!enough) return 'back to the old place';\n  return dx < 0 ? 'next' : 'previous';                  // the finger goes left: the next one comes\n}\nconsole.log('slow, 80 px left:   ', decide({ dx: -80, dy: 5, ms: 600 }));\nconsole.log('quick flick, 30 px: ', decide({ dx: -30, dy: 4, ms: 60 }));\nconsole.log('hesitating, 30 px:  ', decide({ dx: -30, dy: 4, ms: 500 }));\nconsole.log('scrolling down:     ', decide({ dx: -60, dy: 140, ms: 300 }));\nconsole.log('to the right:       ', decide({ dx: 90, dy: 0, ms: 200 }));" } },
          'Why does "the finger goes left" mean "next"? Imagine paper cards in a row. You push the row to the left, and the next card comes in from the right.',
          'In a page from right to left (Arabic) it is the other way round. Multiply `dx` by -1 there.',
          { think: { q: 'Why should the slide jump back if the swipe was not enough?', a: 'Then the person sees: my movement was noticed, but it was too short. If it simply stayed halfway, nobody would know which slide counts.' } }
        ]
      },
      {
        title: 'Load only what is needed',
        body: [
          'Five large pictures at once make the page slow, although only one is visible.',
          { table: { title: 'Order of loading', head: ['Slide', 'Loading'], rows: [['the first one', 'at once: `loading="eager"`, `fetchPriority="high"`'], ['the neighbours', 'as soon as the page is quiet'], ['all others', 'only when they become neighbours']] } },
          'In React this is simple: create the `<img>` only if the slide is the current one, a neighbour, or has already been seen.',
          { think: { q: 'Why the neighbours at all?', a: 'So that "Next" shows the picture at once, without an empty area.' } }
        ]
      },
      {
        title: 'Let the browser decide: `loading="lazy"`',
        body: [
          'You have used `loading` in the table. What exactly does it do?',
          { table: { title: 'Two attributes', head: ['Attribute', 'Value', 'What the browser does'], rows: [
            ['`loading`', '`eager` (the normal case)', 'loads the picture at once'],
            ['`loading`', '`lazy`', 'waits until the place of the picture comes **near** the window'],
            ['`fetchpriority`', '`high`', 'loads it before other pictures'],
            ['`fetchpriority`', '`low`', 'loads it after other things']
          ] } },
          '"Near" is generous. Chrome begins about 1,250 pixels before with a quick connection, and 2,500 with a slow one. So in a row that you move sideways, slide 2 and 3 load with slide 1.',
          'But in our carousel all slides lie **on top of each other**, in the same place. For the browser they are all in view, so `lazy` alone saves nothing. It would load all five. That is why the component decides itself:',
          { play: { id: 'near', title: 'Try it: which pictures are created?', task: 'Go back once with index 4 after 0. Which pictures are loaded then?', js: "const count = 6;\nconst seen = new Set();                                   // whatever was loaded once stays\nfunction visit(index) {\n  const near = [index, (index + 1) % count, (index - 1 + count) % count];\n  const fresh = near.filter(i => !seen.has(i));\n  near.forEach(i => seen.add(i));\n  console.log('slide', index, '| new:', fresh, '| not loaded:', count - seen.size);\n}\n[0, 1, 2].forEach(visit);" } },
          'Never put `lazy` on the **first** picture. It is usually the largest thing on the page, and the browser would find it later. This makes the LCP worse, which is the time until the largest thing is visible.',
          'And always give `width` and `height`. Then the browser knows the shape before the picture is there, and the page does not jump.',
          { lines: { title: 'the picture of one slide', lang: 'jsx', rows: [
            ['{show && (', 'Only for the current slide, its neighbours and the ones already seen.'],
            ['  <img', 'An ordinary picture.'],
            ['    src={slide.src} alt={slide.alt}', 'The text describes what is in the picture.'],
            ['    width={1200} height={600}', 'The shape. CSS may still make it smaller.'],
            ["    loading={i === 0 ? 'eager' : 'lazy'}", 'The first one at once.'],
            ["    fetchPriority={i === 0 ? 'high' : 'auto'}", 'In React the name has a capital P.'],
            ['    decoding="async"', 'Unpacking a large picture may take time. Do not wait for it with the rest of the page.'],
            ['  />', 'The tag closes itself.'],
            [')}', 'If it is not needed yet, nothing is drawn.']
          ] } },
          'For different screens add `srcset`: a phone then gets a picture of 600 pixels and not one of 2,400. How this works is explained in the guide on pictures.',
          { think: { q: 'The carousel is far down on the page. What changes?', a: 'Then the first slide may be `lazy` too, because nobody sees it at the beginning. `eager` and high priority are only for things in the first window.' } }
        ]
      },
      {
        title: 'Say which one is shown',
        body: [
          { ordered: ['The whole thing is a `<section>` with a name and `aria-roledescription="carousel"`.', 'Each slide has the label "3 of 5".', 'Arrows and dots are real buttons with names: "Next slide", "Slide 3".', 'The current dot has `aria-current="true"`.', 'The stop button comes **first** in the order.'] },
          'After "Next", a screen reader should hear which slide is there. A status line does this. But **not** during autoplay: it would interrupt every five seconds.',
          { think: { q: 'How do you achieve this?', a: '`aria-live={playing ? \'off\' : \'polite\'}` on the area with the slides.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A smooth transition', body: [
        'Let the slides lie on top of each other and fade with `opacity`, or move them with `transform`. Both are cheap for the browser. With reduced motion, change without a transition.'
      ] },
      { title: 'The slide follows the finger', body: [
        'For this you write the distance into a CSS variable during `pointermove`: `--x`. Not into the React state, otherwise it renders 60 times per second.'
      ] },
      { title: 'Several slides at once', body: [
        'With three visible slides it is no longer clear which one is "the current one". Then the row with scroll snap is almost always better.'
      ] },
      { title: 'Clicks after a swipe', body: [
        'If a slide is a link, a swipe would also open it. Set `draggable={false}`, and ignore the click if the finger has moved.'
      ] }
    ],
    walk: [
      'The complete component:',
      { code: { label: 'Carousel.jsx', lang: 'jsx', src: "function Carousel({ label, slides, delay = 5000 }) {\n  const [index, setIndex] = useState(0);\n  const [playing, setPlaying] = useState(\n    () => !matchMedia('(prefers-reduced-motion: reduce)').matches,\n  );\n  const [resting, setResting] = useState(false);          // mouse or focus on it\n  const [seen, setSeen] = useState(() => new Set([0]));\n  const startX = useRef(null);\n  const count = slides.length;\n\n  function show(next) {\n    const i = (next + count) % count;\n    setIndex(i);\n    setSeen(old => new Set(old).add(i));\n  }\n  function go(step) {              // a person has decided\n    setPlaying(false);\n    show(index + step);\n  }\n\n  useEffect(() => {\n    if (!playing || resting) return;\n    const timer = setTimeout(() => show(index + 1), delay);\n    return () => clearTimeout(timer);\n  }, [playing, resting, index, delay]);\n\n  const isNear = i => i === (index + 1) % count || i === (index - 1 + count) % count;\n\n  return (\n    <section\n      aria-label={label}\n      aria-roledescription=\"carousel\"\n      onPointerEnter={() => setResting(true)}\n      onPointerLeave={() => setResting(false)}\n      onFocus={() => setResting(true)}\n      onBlur={() => setResting(false)}\n    >\n      <button onClick={() => setPlaying(!playing)}>{playing ? 'Stop' : 'Play'}</button>\n      <button onClick={() => go(-1)} aria-label=\"Previous slide\">←</button>\n      <button onClick={() => go(1)} aria-label=\"Next slide\">→</button>\n\n      <div\n        className=\"slides\"\n        aria-live={playing ? 'off' : 'polite'}\n        onPointerDown={event => { startX.current = event.clientX; }}\n        onPointerCancel={() => { startX.current = null; }}\n        onPointerUp={event => {\n          if (startX.current === null) return;\n          const moved = event.clientX - startX.current;\n          startX.current = null;\n          if (Math.abs(moved) > 50) go(moved < 0 ? 1 : -1);\n        }}\n      >\n        {slides.map((slide, i) => (\n          <div key={slide.id} role=\"group\" aria-label={`${i + 1} of ${count}`} hidden={i !== index}>\n            {(seen.has(i) || isNear(i)) && (\n              <img\n                src={slide.src}\n                alt={slide.alt}\n                width={800}\n                height={450}\n                draggable={false}\n                fetchPriority={i === 0 ? 'high' : 'low'}\n              />\n            )}\n            <p>{slide.text}</p>\n          </div>\n        ))}\n      </div>\n\n      <div className=\"dots\">\n        {slides.map((slide, i) => (\n          <button\n            key={slide.id}\n            aria-label={`Slide ${i + 1}`}\n            aria-current={i === index}\n            onClick={() => { setPlaying(false); show(i); }}\n          />\n        ))}\n      </div>\n    </section>\n  );\n}", notes: [
        '**Two values for the timer:** `playing` is the decision of the user, `resting` only a short pause. If you mix them up, it starts again after the mouse leaves, although someone has pressed Stop.',
        '**`hidden`** takes the other slides out completely. So `inert` is not needed here.',
        '**`seen`:** a picture that was once loaded remains in the page.',
        '**`matchMedia` in the function of `useState`** is asked only once, at the beginning.'
      ] } },
      { code: { label: 'carousel.css', lang: 'css', src: ".slides { touch-action: pan-y; }              /* the page can still be scrolled */\n.slides img { width: 100%; height: auto; }\n.dots button { width: 24px; height: 24px; }   /* large enough for a finger */\n.dots button[aria-current=true] { background: navy; }" } }
    ],
    mistakes: [
      { wrong: 'One `setInterval` for everything.', right: 'A `setTimeout` per slide, so that the time begins again after a click.' },
      { wrong: 'No stop button, because it pauses with the mouse.', right: 'On a phone there is no mouse. The button is required.' },
      { wrong: '`touch-action: none`', right: '`pan-y`, otherwise the page cannot be scrolled.' },
      { wrong: 'Hidden slides can be reached with Tab.', right: '`hidden` or `inert`.' },
      { wrong: 'Loading all pictures at once.', right: 'The first one at once, then the neighbours.' },
      { wrong: '`loading="lazy"` on the first slide.', right: 'It is the largest picture of the page. Load it at once and with high priority.' }
    ],
    say: [
      'First I ask whether a carousel is right, because a row with scroll snap does a lot without JavaScript. If it is wanted, I keep one number, the index, and calculate with modulo.',
      'Autoplay is a timeout per slide. It pauses with the mouse or focus, stops for good as soon as a person presses something, and does not start with reduced motion. A stop button is always there.',
      'For swiping I use pointer events and touch-action pan-y. I load the first picture at once and then only the neighbours. Hidden slides cannot be reached with Tab.'
    ],
    follow: [
      ['What happens with only one slide?', 'Then show no arrows, no dots and no autoplay.'],
      ['How do you test the autoplay?', 'With fake timers: move the time forward by 5 seconds, and check the label "2 of 5".'],
      ['Should the arrow keys change the slide?', 'Not on the whole page. If the dots are built like tabs, the arrow keys belong there.'],
      ['Why does the carousel often hurt the LCP value?', 'If the first picture is loaded late or faded in. So load it with high priority, without fading.'],
      ['Why is `loading="lazy"` not enough in a carousel?', 'All slides lie in the same place, so the browser regards all of them as near. I create the `<img>` only for the current one and its neighbours.']
    ],
    quiz: [
      ['What does the state mainly contain?', 'One number: the index of the current slide.'],
      ['What is `(0 - 1 + 5) % 5`?', '4: before the first one comes the last one.'],
      ['Why a new timeout for each slide?', 'So that each one gets the full time, also after a click.'],
      ['Which button is required for autoplay?', 'A stop button.'],
      ['What does `touch-action: pan-y` do?', 'The browser keeps scrolling up and down, sideways belongs to us.'],
      ['Which pictures are loaded first?', 'The visible one, then the neighbours.'],
      ['What does `fetchpriority="high"` do?', 'The browser loads this picture before the others. Use it for the one large picture at the top.']
    ],
    takeaways: [
      'One number, and modulo.',
      'Anyone who presses something takes over the control.',
      'Always a stop button.',
      '`touch-action: pan-y` for swiping.',
      'Load the first one and its neighbours.'
    ],
    figures: [
      {
        id: 'one', viewBox: '0 0 360 180', title: 'Everything changes one number',
        desc: 'Arrows, dots, timer and finger all lead to the index. The index decides which slide is visible.',
        caption: 'Four ways in, one way out.',
        svg: `${['arrows', 'dots', 'timer', 'finger'].map((t, i) => `${B(8, 6 + i * 43, 92, 36, 'f-grey', t)}${A('M100 ' + (24 + i * 43) + ' L148 ' + (70 + i * 10))}`).join('')}${B(152, 60, 84, 50, 'f-yellow', 'index', '2')}${A('M236 85 H262')}${B(266, 50, 88, 70, 'f-green', 'slide 3', 'visible')}`
      }
    ],
    steppers: [
      {
        id: 'swipe', viewBox: '0 0 360 170', title: 'From the finger to the next slide',
        desc: 'Finger goes down at 220. Moves to 90. Lifted: 130 pixels to the left, more than 50, so next slide.',
        svg: frames([
          ['pointerdown: the finger goes down. We remember x = 220.', `${B(30, 10, 300, 110, 'f-blue', 'slide 2')}${B(204, 76, 34, 34, 'f-yellow', '')}${T(180, 150, 'start: 220', 'd-text d-mid')}`],
          ['The finger moves to the left.', `${B(30, 10, 300, 110, 'f-blue', 'slide 2')}${A('M204 93 H112')}${B(74, 76, 34, 34, 'f-yellow', '')}${T(180, 150, 'now: 90', 'd-text d-mid')}`],
          ['pointerup: 90 minus 220 is -130. More than 50, and to the left: next slide.', `${B(30, 10, 300, 110, 'f-green', 'slide 3')}${T(180, 150, 'moved: -130, so next', 'd-bold d-mid')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'When does the autoplay run?',
        intro: 'Set the situation.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ap-p" checked> playing (nobody has pressed Stop)</label><label><input type="checkbox" class="ap-m"> mouse or focus on it</label><label><input type="checkbox" class="ap-r"> reduced motion is set</label><button type="button" class="ap-n">Press "Next"</button></div><div class="demo-stage"><p>Timer: <b class="ap-o"></b></p></div><p class="demo-readout ap-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw(t) { const p = $('.ap-p').checked, m = $('.ap-m').checked; G.put($('.ap-o'), p && !m ? 'runs' : 'stands still'); G.put($('.ap-t'), t || (!p ? 'Stopped for good. Only the Play button starts it again.' : m ? 'A short pause. It goes on as soon as the mouse is gone.' : 'After 5 seconds comes the next slide.')); }
          $('.ap-p').addEventListener('change', () => draw()); $('.ap-m').addEventListener('change', () => draw());
          $('.ap-r').addEventListener('change', e => { if (e.target.checked) { $('.ap-p').checked = false; draw('It does not start by itself. Anyone who wants it can press Play.'); } else draw(); });
          $('.ap-n').addEventListener('click', () => { $('.ap-p').checked = false; draw('Someone has decided. From now on, only the person moves the slides.'); }); draw();
        },
        read: 'Pause and stop are two different things.'
      },
      {
        title: 'The finished carousel',
        intro: 'Use arrows and dots, or swipe over the coloured area.',
        markup: `<div class="demo-controls"><button type="button" class="ic-b" aria-label="Previous slide">←</button><button type="button" class="ic-n" aria-label="Next slide">→</button></div><div class="demo-stage"><div class="ic-s"></div><div class="ic-d"></div></div><p class="demo-readout ic-r" aria-live="polite"></p>`,
        css: `.ic-s{height:120px;border-radius:10px;display:grid;place-items:center;font-size:24px;color:#111;touch-action:pan-y;user-select:none}.ic-d{display:flex;gap:6px;justify-content:center;margin-top:8px}.ic-d button{width:26px;height:26px;border-radius:50%;border:1px solid var(--line);background:none;padding:0}.ic-d [aria-current=true]{background:var(--accent)}`,
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['Pen', 'Bag', 'Book', 'Cup'], C = ['#a9cdf5', '#f5d0a9', '#b9e5b0', '#e3bdf0']; let i = 0, x = null;
          const dots = N.map((n, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Slide ' + (k + 1)); b.addEventListener('click', () => show(k, 'Dot.')); $('.ic-d').append(b); return b; });
          function show(k, why) { i = (k + N.length) % N.length; const s = $('.ic-s'); s.textContent = N[i]; s.style.background = C[i]; dots.forEach((d, j) => d.setAttribute('aria-current', j === i)); G.put($('.ic-r'), why + ' ' + (i + 1) + ' of ' + N.length + ': ' + N[i]); }
          $('.ic-n').addEventListener('click', () => show(i + 1, 'Next.')); $('.ic-b').addEventListener('click', () => show(i - 1, 'Back.'));
          $('.ic-s').addEventListener('pointerdown', e => { x = e.clientX; }); $('.ic-s').addEventListener('pointercancel', () => { x = null; });
          $('.ic-s').addEventListener('pointerup', e => { if (x === null) return; const m = Math.round(e.clientX - x); x = null; if (Math.abs(m) > 50) show(i + (m < 0 ? 1 : -1), 'Swiped by ' + m + ' px.'); else G.put($('.ic-r'), 'Only ' + m + ' px: this was no swipe.'); }); show(0, 'Start.');
        },
        read: 'On the first slide press the left arrow: the last one appears.'
      }
    ],
    prereqs: [['useeffect-deps-cleanup', 'an effect with a timer'], ['dom-events', 'events'], ['countdown-timer', 'timers in the browser']],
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
      good: ['One index, a new timeout per slide; any action of a person stops the autoplay, hover and focus only pause it, reduced motion never starts it; the stop button comes first.', 'Pointer events with `touch-action: pan-y` for the swipe, `pointercancel` handled; hidden slides out of the Tab order; first picture with priority, then only the neighbours.'],
      code: { lang: 'jsx', tags: ['react', 'timers', 'pointer events'], src: "const show = next => setIndex((next + count) % count);\nconst go = step => { setPlaying(false); show(index + step); };   // a person decided\n\nuseEffect(() => {\n  if (!playing || resting) return;\n  const timer = setTimeout(() => show(index + 1), delay);        // new for each slide\n  return () => clearTimeout(timer);\n}, [playing, resting, index, delay]);" }
    }
  });
})();
