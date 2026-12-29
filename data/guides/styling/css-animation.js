(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('css-animation', {
    schema: 3,
    id: 'css-animation',
    track: 'styling',
    order: 5,
    level: 'Hard',
    title: 'CSS animation and transitions: what is cheap, FLIP, WAAPI and View Transitions',
    concepts: ['styling', 'animation', 'performance', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can animate changes on a page so that they stay smooth, can be interrupted, and disturb nobody.',
    ask: ['Why is `transform` cheap and `top` expensive?', 'How does a row slide if the browser has already put it in its new place?', 'What happens if the list changes **again** on the way?', 'Who does not want any movement, and what do these people see instead?'],
    plain: 'You press "Up", and a row in a list jumps to its new place. It works, but the eye does not see **what** has moved. If the row slides there in a quarter of a second, everybody understands it at once. This guide shows how to build such movements. The difficult part is not to start them. It is to make them cheap for the browser, and to cope when somebody presses again in the middle.',
    start: {
      know: 'You know how to style an element with CSS, and how to react to a click with JavaScript.',
      need: 'One idea: a screen shows about 60 pictures per second. Each picture is called a frame. The browser has about 16 milliseconds to prepare the next one. A movement looks smooth only if it manages this **every** time.'
    },
    words: [
      ['Frame', 'One of about 60 pictures per second.'], ['Transition', 'CSS slides from the old value to the new one.'], ['Animation', 'A movement with steps of its own, described in advance.'], ['@keyframes', 'The list of these steps.'], ['Easing', 'How the speed changes on the way.'], ['Layout', 'The browser calculates where everything is and how large it is.'], ['Paint', 'It fills in the colours.'], ['Composite', 'It puts finished layers on top of each other.'], ['FLIP', 'First, Last, Invert, Play: move once, then slide.'], ['WAAPI', 'Web Animations API: animations from JavaScript with `el.animate()`.'], ['View Transition', 'The browser takes a picture before and after, and blends them.'], ['prefers-reduced-motion', 'A setting: this person wants less movement.']
    ],
    big: [
      'A change in the page goes through up to three kinds of work. The fewer of them a movement needs, the smoother it is:',
      { figure: 'work' },
      { ordered: ['Two ways to move: transition and keyframes.', 'What is cheap, and what is expensive.', 'FLIP: slide after a change of order.', 'Being interrupted.', 'Let the browser do it: View Transitions.', 'Less movement for those who want it.'] }
    ],
    lesson: [
      {
        title: 'Two ways to move something',
        body: [
          { word: ['Frame', 'If a value changes a little in each frame, the eye sees a movement. CSS can calculate the values in between by itself.'] },
          { word: ['Transition', 'You say which property should slide and for how long. Whenever the value changes, it slides there:'] },
          { lines: { title: 'A transition', lang: 'css', rows: [
            ['.box {', 'The normal state. The transition stands here so that it applies in both directions.'],
            ['  transition: transform 200ms ease-out;', 'If `transform` changes, take 200 ms for it.'],
            ['}', 'The end of `.box`.'],
            ['.box.open { transform: translateX(120px); }', 'The new value. The way there is done by the browser.']
          ] } },
          { word: ['Animation', 'With this, a movement runs without a change of value. It can have several steps, and it can repeat, like a loading spinner.'] },
          { word: ['@keyframes', 'Its steps have a name and stand in a block of their own.'] },
          { word: ['Easing', 'Nothing in it has to run evenly. `ease-out` begins fast and brakes gently. That fits most reactions to a click, because something happens at once.'] },
          { play: { id: 'two', title: 'Try it: both ways', height: 220, html: "<style>\n  .box, .dot { width: 60px; height: 40px; background: seagreen; border-radius: 8px; margin: 12px 0; }\n  .box { transition: transform 200ms ease-out; }\n  .box.open { transform: translateX(120px); }\n\n  @keyframes breathe { 50% { transform: scale(0.7); } }\n  .dot { width: 40px; border-radius: 50%; background: steelblue; animation: breathe 1.2s ease-in-out infinite; }\n</style>\n\n<button onclick=\"document.querySelector('.box').classList.toggle('open')\">Move</button>\n<div class=\"box\"></div>\n<div class=\"dot\"></div>", task: 'Press the button quickly twice. The green box turns round on the way. Then change `200ms` to `1500ms` and try once more.' } },
          'How long? For reactions to a click, 150 to 250 milliseconds are usually good. Below that one hardly sees anything, above that one waits.',
          { think: { q: 'A menu opens and closes at a click. Transition or keyframes?', a: 'A transition. If somebody closes it half-way, it turns round where it is at the moment. A keyframe animation would begin again from its first step, and one would see a jump.' } }
        ]
      },
      {
        title: 'Easing: why does it look natural?',
        body: [
          'Things in the world do not start with full speed. They begin slowly or run down slowly. A curve describes this: how far is the movement at which time?',
          { table: { title: 'Curves', head: ['Name', 'Feels like', 'For'], rows: [
            ['`linear`', 'a machine', 'turning loading circles, bars that follow a time'],
            ['`ease-out`', 'arrives and brakes', 'something comes in or reacts to a click'],
            ['`ease-in`', 'starts slowly, then away', 'something leaves'],
            ['`ease-in-out`', 'starts and brakes', 'something moves from A to B on the screen'],
            ['`linear(0, 1.1, 0.95, 1)`', 'swings', 'a small spring effect']
          ] } },
          { play: { id: 'curve', title: 'Try it: see the curves', task: 'Which curve has already covered most of the way after a quarter of the time?', js: "const curves = {\n  linear: t => t,\n  'ease-in': t => t ** 3,\n  'ease-out': t => 1 - (1 - t) ** 3,\n  'ease-in-out': t => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,\n};\nfor (const [name, f] of Object.entries(curves)) {\n  console.log(name.padEnd(12), [0, 0.25, 0.5, 0.75, 1].map(t => '·'.repeat(Math.round(f(t) * 20)).padEnd(21, ' ')).map((s, i) => `${i * 25}%:${Math.round(f(i / 4) * 100)}`).join('  '));\n}" } },
          'After a quarter of the time `ease-out` has already covered 58 percent. That is why it feels **quick**, although it takes just as long. For reactions to a click it is nearly always the right one.',
          'A rule of thumb for the length: the longer the way, the longer the time, but not in the same proportion. A small switch 150 ms, a dialog 200, a whole side menu 300. And leaving may be a third quicker than coming. Nobody wants to wait for something that they have closed.',
          { think: { q: 'Why does `linear` look strange for a menu?', a: 'It starts with full speed and stops abruptly. The eye expects braking. Only with things that turn evenly is `linear` right.' } }
        ]
      },
      {
        title: 'What is cheap',
        body: [
          'Now the most important question of this subject: **which** property do you move?',
          { word: ['Layout', 'If you change `top`, `width`, `height` or `margin`, the browser has to calculate where everything is. One larger box may push all the others.'] },
          { word: ['Paint', 'If you change a colour or a shadow, no place changes, but the area has to be painted again.'] },
          { word: ['Composite', 'If you change `transform` or `opacity`, the element can be a finished layer. It is only moved or made more transparent. This can even go on if your JavaScript is busy.'] },
          { table: { title: 'What has to be done again, for each frame', head: ['Property', 'Work'], rows: [
            ['`top`, `left`, `width`, `height`, `margin`', 'layout, paint, composite'],
            ['`background-color`, `box-shadow`', 'paint, composite'],
            ['`transform`, `opacity`', 'only composite']
          ] } },
          'So the rule is: **animate only `transform` and `opacity`** where you can. `translate`, `scale` and `rotate` are part of it.',
          { demo: 0 },
          { think: { q: 'Would it be good to put `will-change: transform` on every element?', a: 'No. With this you ask the browser for a layer of its own, and each layer costs memory. Use it only where you have measured a problem, and only as long as something moves.' } }
        ]
      },
      {
        title: 'How do you find out what stutters?',
        body: [
          '"The animation jerks on my phone." Do not guess. The browser shows you which of the three kinds of work it is:',
          { ordered: ['Open the developer tools, "Performance", and set the processor to "4x slowdown". Otherwise your quick computer hides the problem.', 'Record while the movement runs, one or two seconds.', 'Look at **one** frame. At 60 per second it has 16.7 milliseconds. What fills it up?'] },
          { table: { title: 'What you see, and what to do', head: ['Colour in the picture', 'Meaning', 'Remedy'], rows: [
            ['yellow', 'JavaScript', 'less work per frame, or give it to CSS'],
            ['purple', 'style and layout', 'does something move with `top` or `width`? Take `transform`.'],
            ['green', 'painting', 'large shadows, blur, large areas. Make them smaller, or fade a finished one with `opacity`.'],
            ['nearly nothing, but it jerks', 'too many layers', 'remove `will-change` from things that do not move']
          ] } },
          { play: { id: 'budget', title: 'Try it: does it fit into a frame?', task: 'At 120 pictures per second there are only 8.3 ms. What still fits?', js: "const frame = 1000 / 60;\nconst ways = { 'left + shadow': { js: 1, layout: 9, paint: 8, compose: 1 }, 'left': { js: 1, layout: 9, paint: 3, compose: 1 }, 'transform': { js: 0, layout: 0, paint: 0, compose: 1 } };\nfor (const [name, work] of Object.entries(ways)) {\n  const sum = Object.values(work).reduce((a, b) => a + b);\n  console.log(name.padEnd(14), String(sum).padStart(2), 'ms', sum > frame ? `too long: only ${Math.round(1000 / (Math.ceil(sum / frame) * frame))} pictures per second` : 'fits');\n}" } },
          'Do you notice the jump? If a frame takes 19 instead of 16.7 ms, it does not become a little slower. It misses the moment and has to wait for the next one. From 60 pictures it becomes 30 at once.',
          'An animation with only `transform` has a further advantage: it runs on another thread. Even if JavaScript is busy for 300 ms, it goes on smoothly.',
          { think: { q: 'An animation of the shadow is too slow. How do you keep the effect?', a: 'Put the finished shadow on a pseudo-element and only animate its `opacity`. It is painted once and then only faded.' } }
        ]
      },
      {
        title: 'FLIP: slide after a change of order',
        body: [
          'A row should move from place 3 to place 1. But as soon as you change the order in the HTML, the browser puts it in its new place **at once**. There is no value between "third child" and "first child". So what could slide?',
          { word: ['FLIP', 'The trick: let the change happen, then push the row **back** to its old place with `transform`, and let this push slide to zero. The name comes from the four steps:'] },
          { stepper: 'flip' },
          { word: ['WAAPI', 'For the last step you use `el.animate()`. It takes a list of values and a time, and hands back an object with which you can stop the movement.'] },
          { lines: { title: 'FLIP for one element', lang: 'js', rows: [
            ['const before = el.getBoundingClientRect().top;', '**First**: where is it now?'],
            ['list.prepend(el);', 'Change the order. The page is finished now.'],
            ['const after = el.getBoundingClientRect().top;', '**Last**: where is it afterwards?'],
            ['const way = before - after;', '**Invert**: how far would one have to push it back?'],
            ["el.animate({ transform: [`translateY(${way}px)`, 'none'] }, 200);", '**Play**: from the old place to zero.']
          ] } },
          { play: { id: 'flip', title: 'Try it: rows that slide', height: 250, html: "<style>\n  li { background: #dbe9ff; color: #111; margin: 6px 0; padding: 10px; border-radius: 8px; list-style: none; }\n  ul { padding: 0; }\n</style>\n<button id=\"go\">Last one to the top</button>\n<ul><li>Pen</li><li>Bag</li><li>Book</li></ul>\n<script>\n  const list = document.querySelector('ul');\n  document.querySelector('#go').onclick = () => {\n    const rows = [...list.children];\n    const before = rows.map(el => el.getBoundingClientRect().top);   // first: read everything\n    list.prepend(list.lastElementChild);                              // change once\n    const after = rows.map(el => el.getBoundingClientRect().top);    // last: read everything\n    rows.forEach((el, i) => {\n      const way = before[i] - after[i];\n      if (way) el.animate({ transform: ['translateY(' + way + 'px)', 'none'] }, { duration: 400, easing: 'ease-out' });\n    });\n  };\n</script>", task: 'Press quickly several times. When does a row jump? The next step explains it.' } },
          'Notice the order: first read **all** places, then write. If you read and write alternately, the browser has to calculate the layout again for each row.',
          { think: { q: 'With 1,000 rows, does one have to animate all of them?', a: 'No. Only those that can be seen. Whoever is outside the window before and after needs no movement.' } }
        ]
      },
      {
        title: 'Being interrupted',
        body: [
          'In the example, the row is on its way, and somebody presses again. Two things have to be right:',
          { ordered: ['**Read the visible place.** `getBoundingClientRect()` includes a running `transform`. So it tells you where the row is on the screen, and not where it would be at the end. That is just what you need.', '**Then stop the old movement**, before you measure the new place. Otherwise the old push is still in the measurement, and the row jumps.'] },
          { lines: { title: 'The right order', lang: 'js', rows: [
            ['const before = rows.map(place);', 'Where one **sees** them, in the middle of a movement.'],
            ['rows.forEach(el => el.getAnimations().forEach(a => a.cancel()));', 'Remove the old movements.'],
            ['change();', 'Rearrange.'],
            ['const after = rows.map(place);', 'Now without any push.']
          ] } },
          'The same goes for the data: **change the state first, and let the movement follow**. If you delete a row only when it has faded out, a second click may meet a row that should no longer be there.',
          { demo: 1 },
          { think: { q: 'Why does a CSS transition need none of this?', a: 'It always starts from the value that can be seen at the moment. That is why it is the first choice for simple changes between two states.' } }
        ]
      },
      {
        title: 'Let the browser do it',
        body: [
          { word: ['View Transition', 'Since 2025 all large browsers can do something similar by themselves. You hand over the change as a function. The browser keeps a picture of the old state, carries out the change, and blends from old to new.'] },
          { lines: { title: 'A change with a transition', lang: 'js', rows: [
            ['function change(update) {', '`update` changes the page.'],
            ['  if (!document.startViewTransition) return update();', 'An older browser: change without a movement.'],
            ['  document.startViewTransition(update);', 'Otherwise: picture, change, blend.'],
            ['}', 'The end of `function change(update)`.']
          ] } },
          'By default the whole page fades. If a certain element should **travel**, it gets a name: `view-transition-name: photo`. If the name exists before and after, the browser moves it from one place to the other. It may even be another element, such as the small and the large picture of a product.',
          { play: { id: 'view', title: 'Try it: from small to large', height: 280, html: "<style>\n  .photo { width: 70px; height: 50px; background: linear-gradient(135deg, seagreen, gold); border-radius: 8px; view-transition-name: photo; }\n  .large .photo { width: 230px; height: 150px; margin-left: 40px; }\n  ::view-transition-group(photo) { animation-duration: 300ms; }\n</style>\n<button id=\"go\">Small or large</button>\n<div id=\"page\"><p>Bag, \u20b9900</p><div class=\"photo\"></div></div>\n<script>\n  const update = () => document.querySelector('#page').classList.toggle('large');\n  document.querySelector('#go').onclick = () =>\n    document.startViewTransition ? document.startViewTransition(update) : update();\n</script>", task: 'Delete the line with the name (`view-transition-name: photo;`). What does the browser do now?' } },
          'Important: at any moment each name may exist only **once**. In a list, each row needs its own name, for example with its id. With a name twice, the browser skips the movement. The change itself still happens.',
          { think: { q: 'When FLIP by hand, and when a View Transition?', a: 'View Transition if a whole area changes, for example from a list to a detail page. During it the page is briefly covered by pictures. If people should keep clicking while rows are moving, FLIP is better.' } }
        ]
      },
      {
        title: 'Less movement for those who want it',
        body: [
          { word: ['prefers-reduced-motion', 'Some people feel sick when areas slide or grow on the screen. They can switch this off in their system. The browser tells you about it.'] },
          { lines: { title: 'In CSS and in JavaScript', lang: 'css', rows: [
            ['@media (prefers-reduced-motion: reduce) {', 'If this person wants less movement:'],
            ['  .box { transition: none; }', 'the change comes at once.'],
            ['}', 'The end of `@media (prefers-reduced-motion: reduce)`.'],
            ["/* JS */ matchMedia('(prefers-reduced-motion: reduce)').matches", 'And the same question for `el.animate()`. It knows nothing of the CSS rule.']
          ] } },
          'Less movement does not mean **no** feedback. A short fade is usually fine, because nothing changes its place. And the information must not be lost: what the slide showed, a text or a mark can say as well.',
          { play: { id: 'calm', title: 'Try it: what is set on your device?', js: "const calm = matchMedia('(prefers-reduced-motion: reduce)');\nconsole.log('less movement wanted:', calm.matches);\n\nfunction options(calm) {\n  return calm ? { keyframes: { opacity: [0, 1] }, duration: 100 }\n              : { keyframes: { transform: ['translateY(40px)', 'none'] }, duration: 250 };\n}\nconsole.log('normal:', JSON.stringify(options(false)));\nconsole.log('calm:  ', JSON.stringify(options(true)));", task: 'Look for \"reduce motion\" in the settings of your system, switch it on, and run it again.' } },
          { think: { q: 'What must happen if the movement fails or is skipped?', a: 'The page must be right all the same. The movement is an extra. No data and no button may wait for it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Something that was not there before', body: [
        'A new element has no old value, so a transition has nothing to start from. `@starting-style { opacity: 0 }` states this first value. For fading out with `display: none`, `transition-behavior: allow-discrete` lets the element stay visible until the end.'
      ] },
      { title: 'Opening to a height that nobody knows', body: [
        '`height: auto` cannot simply be used as a goal. A common way: a grid with one row that slides from `grid-template-rows: 0fr` to `1fr`, with `overflow: hidden` inside. This needs layout in each frame, which is all right for one small area.'
      ] },
      { title: 'A change of size with FLIP', body: [
        'If an element becomes larger, you use `scale` in addition to `translate`. But text and round corners are then distorted on the way. A View Transition, which blends two pictures, often looks better.'
      ] },
      { title: 'Two pages instead of one', body: [
        'With `@view-transition { navigation: auto; }` in the CSS of both pages, the browser also blends when changing from one page to the next, on the same site. Without support the page changes normally.'
      ] }
    ],
    walk: [
      'One function for lists. It can be interrupted, handles new rows, and respects the setting for less movement:',
      { code: { label: 'flip.js', lang: 'js', src: "const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;\nconst place = el => el.getBoundingClientRect();\n\n// change: a function that rearranges, adds or removes children of `list`\nexport function flip(list, change, duration = 200) {\n  const before = new Map([...list.children].map(el => [el, place(el)]));   // what one sees now\n\n  for (const el of before.keys()) for (const a of el.getAnimations()) a.cancel();\n  change();                                                                // the state is right from here on\n\n  const rows = [...list.children];\n  const after = rows.map(place);                                           // read everything ...\n  const less = calm();\n\n  rows.forEach((el, i) => {                                                // ... then write\n    const from = before.get(el);\n    if (!from) return void el.animate({ opacity: [0, 1] }, duration);      // new: fade in\n    if (less) return;                                                      // no sliding\n    const x = from.left - after[i].left, y = from.top - after[i].top;\n    if (x || y) el.animate({ transform: [`translate(${x}px, ${y}px)`, 'none'] }, { duration, easing: 'ease-out' });\n  });\n}" } },
      { code: { label: 'using it', lang: 'js', src: "document.querySelector('#sort').addEventListener('click', () => {\n  flip(list, () => {\n    const rows = [...list.children].sort((a, b) => a.textContent.localeCompare(b.textContent));\n    list.append(...rows);            // append moves existing elements\n  });\n});" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['new Map(… [el, place(el)])', 'Remembers each element itself, not its number. The number changes.'],
        ['a.cancel()', 'After reading, before measuring again.'],
        ['if (!from)', 'Not there before, so there is nothing to push back.'],
        ['if (less) return', 'The new order is there all the same.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Animating `top`, `left` or `height`.', right: '`transform` and `opacity`. For a changed layout: FLIP.' },
      { wrong: 'Reading and writing in turns in one loop.', right: 'First read all places, then write.' },
      { wrong: 'Forgetting old movements with FLIP.', right: 'Read the visible place, `cancel()`, then rearrange.' },
      { wrong: '`@keyframes` for opening and closing.', right: 'A transition. It turns round where it is.' },
      { wrong: 'Deleting only after the fade-out.', right: 'Change the state first. The movement follows.' },
      { wrong: 'Asking about less movement only in CSS.', right: 'In JavaScript as well, before `el.animate()`.' }
    ],
    say: [
      'First I ask what the movement explains. Then I animate only `transform` and `opacity`, because the browser just moves finished layers. With `top` or `height` it calculates the layout for every frame.',
      'For a changed order I use FLIP: read the old places, change once, read the new places, push back with `transform` and let it slide to zero. First all reading, then all writing.',
      'Movements must be interruptible. A transition can do that by itself. With FLIP I read the visible place and cancel the old animation before I measure again.',
      'For whole areas I use View Transitions, and without support the page simply changes. I respect `prefers-reduced-motion` in CSS and in JavaScript, and the data never waits for the picture.'
    ],
    follow: [
      ['When would you take a library?', 'If movements follow a finger, if springs are wanted, or if elements should fade out after React has removed them. For three transitions I would not.'],
      ['How do you test animations?', 'I test the state, not the movement: after the click the order is right. For picture tests I switch the movement off, for example with the setting for less motion.'],
      ['How do you find out why something is not smooth?', 'I record it in the Performance panel. There I see whether layout or paint runs in each frame, or whether a long script keeps the page busy.'],
      ['Can a movement depend on scrolling?', 'Yes, with `animation-timeline` in CSS. It needs no scroll listener. It is still new in some browsers, so the page has to work without it.'],
      ['Which easing do you choose for a menu?', '`ease-out` when it opens, since it reacts at once and brakes at the end. When closing a bit shorter. `linear` only for things that turn evenly.'],
      ['How do you examine an animation that stutters?', 'Record in the performance tools with a slowed processor, look at one frame, and see whether script, layout or painting takes too long.']
    ],
    quiz: [
      ['Which two properties are cheap to animate?', '`transform` and `opacity`.'],
      ['What does FLIP stand for?', 'First, Last, Invert, Play.'],
      ['Why first read everything and then write?', 'Otherwise the browser calculates the layout again and again.'],
      ['What does `getBoundingClientRect()` say in the middle of a movement?', 'The place that one sees at the moment.'],
      ['What happens with two elements that have the same view transition name?', 'The movement is skipped, the change takes place.'],
      ['Does `el.animate()` respect `prefers-reduced-motion` by itself?', 'No. You have to ask.'],
      ['How much time does a frame have at 60 pictures per second?', '16.7 milliseconds.']
    ],
    takeaways: [
      'A movement should explain something.',
      '`transform` and `opacity` are cheap.',
      'FLIP: change once, then slide.',
      'Read the visible place, then cancel.',
      'The state first, the picture afterwards.'
    ],
    figures: [
      {
        id: 'work', viewBox: '0 0 360 190', title: 'Which work does a change need?',
        desc: 'top needs layout, paint and composite. Colour needs paint and composite. transform needs only composite.',
        caption: 'The further to the right a change begins, the cheaper it is.',
        svg: `${T(36, 24, 'change', 'd-dim d-small d-mid')}${T(122, 24, 'layout', 'd-bold d-mid')}${T(214, 24, 'paint', 'd-bold d-mid')}${T(306, 24, 'composite', 'd-bold d-mid')}${[['top', 0], ['colour', 1], ['transform', 2]].map(([n, from], r) => T(38, 62 + r * 50, n, 'd-text d-small d-mid') + [0, 1, 2].map(i => `<rect class="${i < from ? 'f-grey' : ['f-red', 'f-yellow', 'f-green'][i]}" x="${84 + i * 92}" y="${40 + r * 50}" width="76" height="34" rx="8"/>` + T(122 + i * 92, 62 + r * 50, i < from ? 'no' : 'again', i < from ? 'd-dim d-small d-mid' : 'd-text d-small d-mid')).join('')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'flip', viewBox: '0 0 360 180', title: 'First, Last, Invert, Play',
        desc: 'Book moves from the third place to the first.',
        svg: frames([
          ['First: read where Book is now. It is in the third place.', [['Pen', 20, 0], ['Bag', 70, 0], ['Book', 120, 1]], 'before the change'],
          ['Last: change the order and read again. Now Book is in the first place.', [['Book', 20, 1], ['Pen', 70, 0], ['Bag', 120, 0]], 'after the change'],
          ['Invert: push it back with transform. On the screen it looks as before.', [['Pen', 20, 0], ['Bag', 70, 0], ['Book', 120, 1]], 'pushed back'],
          ['Play: let the push slide to zero. Everything glides into its new place.', [['Book', 20, 1], ['Pen', 70, 0], ['Bag', 120, 0]], 'slides to zero']
        ].map(([t, rows, note], i) => [t, rows.map(([n, y, on]) => B(20, y, 170, 40, on ? 'f-green' : 'f-blue', n)).join('') + T(276, 60, ['First', 'Last', 'Invert', 'Play'][i], 'd-bold d-mid') + T(276, 82, note, 'd-dim d-small d-mid') + (i === 3 ? A('M210 146 V34') : '')]))
      }
    ],
    demos: [
      {
        title: 'Which work is needed?',
        intro: 'Choose a property. The list shows what the browser does again in each frame.',
        markup: `<div class="demo-controls"><label>Property <select class="ca-p"><option>transform</option><option>opacity</option><option>background-color</option><option>box-shadow</option><option>top</option><option>height</option></select></label><button type="button" class="ca-g">Move it</button></div><div class="demo-stage ca-s"><div class="ca-b"></div></div><p class="demo-readout ca-r" aria-live="polite"></p>`,
        css: '.ca-s{position:relative;height:90px}.ca-b{position:absolute;top:10px;left:10px;width:50px;height:30px;background:var(--accent);border-radius:8px}',
        js(root, G) {
          const $ = s => root.querySelector(s), V = { transform: ['none', 'translateX(120px)', 0], opacity: [1, 0.2, 0], 'background-color': ['', 'var(--bad)', 1], 'box-shadow': ['none', '0 0 20px var(--text)', 1], top: ['10px', '50px', 2], height: ['30px', '70px', 2] };
          const say = () => { const n = V[$('.ca-p').value][2]; G.put($('.ca-r'), 'In each frame: ' + ['only composite. Cheap.', 'paint and composite. All right for small areas.', 'layout, paint and composite. Expensive.'][n]); };
          $('.ca-g').addEventListener('click', () => { const p = $('.ca-p').value, b = $('.ca-b'); b.style.transition = 'none'; b.removeAttribute('style'); b.style.transition = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : p + ' 500ms ease-out'; b.style.setProperty(p, V[p][0]); void b.offsetWidth; b.style.setProperty(p, V[p][1]); say(); });
          $('.ca-p').addEventListener('change', say); say();
        },
        read: 'All six look simple. The difference is in the work behind them.'
      },
      {
        title: 'Pressed again on the way',
        intro: 'Move the box slowly, and press again in the middle. Compare the two ways.',
        markup: `<div class="demo-controls"><label>Way <select class="cb-w"><option value="0">start from the visible place</option><option value="1">start from the old goal</option></select></label><button type="button" class="cb-g">Left or right</button></div><div class="demo-stage cb-s"><div class="cb-b"></div></div><p class="demo-readout cb-r" aria-live="polite">Press twice, quickly.</p>`,
        css: '.cb-s{height:60px;overflow:hidden}.cb-b{width:50px;height:40px;background:var(--accent);border-radius:8px}',
        js(root, G) {
          const $ = s => root.querySelector(s), b = $('.cb-b'); let at = 0;
          $('.cb-g').addEventListener('click', () => { const run = b.getAnimations(), base = b.parentNode.getBoundingClientRect().left + parseFloat(getComputedStyle(b.parentNode).paddingLeft || 0), seen = Math.round(b.getBoundingClientRect().left - base), old = at, on = run.length > 0; run.forEach(a => a.cancel()); at = at ? 0 : 160; const from = $('.cb-w').value === '0' ? seen : old; b.style.transform = `translateX(${at}px)`; b.animate({ transform: [`translateX(${from}px)`, `translateX(${at}px)`] }, { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1200, easing: 'ease-out' }); const jump = Math.abs(seen - from); G.put($('.cb-r'), !on ? 'It is on its way. Press again now.' : jump > 3 ? `It was at ${seen}, but started at ${from}: a jump of ${jump} pixels.` : `It turned round at ${seen}. No jump.`); });
        },
        read: 'Whoever starts from the visible place never jumps.'
      }
    ],
    prereqs: [['event-loop', 'when the browser gets round to painting'], ['kanban-board', 'another list whose rows move'], ['custom-properties-tokens', 'where names for times and curves belong']],
    related: ['kanban-board', 'modern-css-production', 'custom-properties-tokens', 'event-loop', 'vitals'],
    staff: [
      'Three times and two curves with names, in one place.',
      'Never set times to 0 if somebody is waiting for transitionend.',
      'One movement for each action.',
      'Go through the product once with less movement before each release.'
    ],
    sources: [
      ['web.dev: How to create high-performance CSS animations', 'https://web.dev/articles/animations-guide'],
      ['W3C: CSS Transitions, faster reversing of interrupted transitions', 'https://www.w3.org/TR/css-transitions-1/'],
      ['MDN: View Transition API', 'https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API'],
      ['MDN: Web Animations API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API'],
      ['web.dev: Animating entry effects', 'https://web.dev/blog/baseline-entry-animations'],
      ['Web features: cross-document view transitions', 'https://web-platform-dx.github.io/web-features-explorer/features/cross-document-view-transitions'],
      ['W3C: Understanding 2.3.3, Animation from interactions', 'https://w3c.github.io/wcag/understanding/animation-from-interactions.html']
    ],
    portal: {
      good: ['Animate only `transform` and `opacity`: finished layers are moved, no layout. For a changed order **FLIP**: read the old places, change once, read the new ones, push back with `transform`, slide to `none`. First read everything, then write. Interrupted: read the **visible** place, then `cancel()`, then rearrange. Transitions turn round by themselves, `@keyframes` begin again.', '**View Transitions** for whole areas: each name only once, and the change takes place even if the movement is skipped. `prefers-reduced-motion`: no sliding, at most a short fade, and ask in **JavaScript** too. 150 to 250 ms, `ease-out`. The state first, the picture afterwards.'],
      code: { lang: 'js', tags: ['css', 'animation', 'flip', 'waapi', 'view-transitions', 'a11y'], src: "const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;\nconst place = el => el.getBoundingClientRect();\n\nfunction flip(list, change, duration = 200) {\n  const before = new Map([...list.children].map(el => [el, place(el)]));   // visible place\n  for (const el of before.keys()) for (const a of el.getAnimations()) a.cancel();\n  change();                                     // once, the state is right from here on\n  const rows = [...list.children], after = rows.map(place);   // read all, then write\n  const less = calm();\n  rows.forEach((el, i) => {\n    const from = before.get(el);\n    if (!from) return void el.animate({ opacity: [0, 1] }, duration);\n    if (less) return;\n    const x = from.left - after[i].left, y = from.top - after[i].top;\n    if (x || y) el.animate({ transform: [`translate(${x}px, ${y}px)`, 'none'] }, { duration, easing: 'ease-out' });\n  });\n}\n\n// whole areas: the browser does it, the change always happens\nconst view = update => calm() || !document.startViewTransition ? update() : document.startViewTransition(update);" }
    }
  });
})();
