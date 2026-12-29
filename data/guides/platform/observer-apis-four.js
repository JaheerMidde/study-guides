(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('observer-apis-four', {
    schema: 3,
    id: 'observer-apis-four',
    track: 'platform',
    order: 2,
    level: 'Medium',
    title: 'The Observer APIs: Intersection, Resize, Mutation and Performance observers',
    concepts: ['browser-apis', 'performance', 'dom', 'observability'],
    verified: '2026-12-29',
    goal: 'After this guide you know the four observers of the browser, what each of them watches, and which mistake is typical for each.',
    ask: ['What does each of the **four** watch?', 'Why is `ResizeObserver` better than the event **`resize`** of the window?', '**When** does each one call you: at once, before the picture, or later?', 'What is the classic **trap** of each?'],
    plain: 'You want to load a picture only when it becomes visible. Or react when a box becomes narrower. Do you have to ask all the time? No: the browser tells you. With which tools?',
    start: {
      know: 'You know how to find elements with `querySelector`, and what a callback is. You know the IntersectionObserver. New here are its three relatives.',
      need: 'All four observers work in the same way: you create one, give it a function, and say what it should watch. If you have understood one, you know all of them. So we begin with the common pattern.'
    },
    words: [
      ['Observer', 'An object that watches something and calls your function.'], ['Callback', 'Your function that is called.'], ['Entry', 'One report: what has happened to which element.'], ['IntersectionObserver', 'Is an element visible?'], ['ResizeObserver', 'How big is a box?'], ['MutationObserver', 'What has changed in the HTML?'], ['PerformanceObserver', 'What has the browser measured?'], ['disconnect', 'Stops watching.'], ['Frame', 'One new picture on the screen, about 60 times per second.'],
      ['ReportingObserver', 'Reports what the browser itself wants to complain about.'],
      ['devicePixelContentBox', 'The size of a box in real pixels of the screen.']
    ],
    big: [
      { figure: 'four' },
      { word: ['Observer', 'Before them, people listened to `scroll` or asked with a timer 60 times per second. That is wasteful. An observer only calls you when something has really happened.'] }
    ],
    lesson: [
      {
        title: 'The common pattern',
        body: [
          { word: ['Callback', 'You hand over a function. The browser calls it with a **list** of reports.'] },
          { word: ['Entry', 'Each report belongs to one element: `entry.target`.'] },
          { word: ['disconnect', 'And when you no longer need it, you stop watching. Otherwise it keeps running.'] },
          { lines: { title: 'Always the same', lang: 'js', rows: [
            ['const observer = new SomeObserver(entries => {', 'Create it with your function.'],
            ['  for (const entry of entries) { … }', 'It is always a list, even with one report.'],
            ['});', 'End of your function.'],
            ['observer.observe(element);', 'Start watching.'],
            ['observer.disconnect();', 'Stop everything.']
          ] } },
          { think: { q: 'Why a list, and not one call per element?', a: 'If twenty pictures become visible at the same time, one call is enough. That is quicker.' } }
        ]
      },
      {
        title: 'Visible or not?',
        body: [
          { word: ['IntersectionObserver', 'It reports when an element comes into the visible area or leaves it.'] },
          { play: { id: 'inter', title: 'Try it: scroll in the box', height: 230, run: true, html: "<style>\n  #box { height: 120px; overflow: auto; border: 1px solid #888; }\n  .space { height: 160px; padding: 8px; }\n  #target { background: gold; color: black; padding: 8px; }\n</style>\n<p>Yellow box: <b id=\"out\">?</b></p>\n<div id=\"box\" tabindex=\"0\">\n  <div class=\"space\">Scroll down …</div>\n  <div id=\"target\">Here I am</div>\n  <div class=\"space\">… and on</div>\n</div>\n<script>\n  const observer = new IntersectionObserver(([entry]) => {\n    out.textContent = entry.isIntersecting ? 'visible' : 'not visible';\n  }, { root: box });\n  observer.observe(target);\n</script>", task: 'Add `rootMargin: \'100px\'` after `root: box,`. When does it report now?' } },
          'With `rootMargin: \'200px\'` it reports 200 pixels **earlier**. So a picture is there before you see it.',
          '**The trap:** the first call always comes immediately, also for elements that are not visible. So check `entry.isIntersecting`.',
          { think: { q: 'For loading pictures late, do you need this observer at all?', a: 'No. `<img loading="lazy">` does it without JavaScript. The observer is for everything else: loading more entries, counting what was seen, starting animations.' } }
        ]
      },
      {
        title: 'How big is a box?',
        body: [
          { word: ['ResizeObserver', 'It reports when the size of an element changes, **for whatever reason**.'] },
          'The event `resize` only reports a change of the **window**. But a card also becomes narrower when a menu opens beside it, or when a longer text comes in.',
          { play: { id: 'size', title: 'Try it: change the size', height: 210, run: true, html: "<style>\n  #card { resize: horizontal; overflow: auto; width: 220px; max-width: 100%; border: 2px solid teal; padding: 10px; }\n</style>\n<div id=\"card\">Drag me at the lower right corner</div>\n<button id=\"b\">or make me narrower</button>\n<p id=\"out\"></p>\n<script>\n  const observer = new ResizeObserver(([entry]) => {\n    const width = Math.round(entry.contentRect.width);\n    out.textContent = width + ' px wide: ' + (width > 150 ? 'wide layout' : 'narrow layout');\n  });\n  observer.observe(card);\n  b.onclick = () => { card.style.width = card.clientWidth > 150 ? '120px' : '260px'; };\n</script>", task: 'At which width does the text change? Move the limit to 200.' } },
          '**The trap:** if your function changes the size of the **same** box, it is called again, and so on. The browser stops this with an error. So watch the outer box, and only change what is inside.',
          { think: { q: 'You only want to switch from one to two columns. Do you need JavaScript?', a: 'No. A container query in CSS does exactly that. The observer is for things CSS cannot do, for example drawing a chart again.' } }
        ]
      },
      {
        title: 'Sharp lines on a canvas',
        body: [
          'You draw a chart on a `<canvas>`, and the lines look blurred. Why? A page counts in CSS pixels. A modern screen has two or three **real** pixels for each of them. If the canvas has only one point per CSS pixel, the browser enlarges it, and it becomes blurred.',
          'The usual repair is: width times `devicePixelRatio`. But with a zoom of 110 % this gives numbers with decimals, and rounding is sometimes one pixel wrong. Then everything is blurred after all.',
          { word: ['devicePixelContentBox', 'The browser tells you the exact number of real pixels itself. There is nothing left to round.'] },
          { lines: { title: 'exact to the pixel', lang: 'js', rows: [
            ['const observer = new ResizeObserver(([entry]) => {', 'One canvas.'],
            ['  const real = entry.devicePixelContentBoxSize?.[0];', 'The size in real pixels. Not every browser knows it, therefore `?.`.'],
            ['  const width = real ? real.inlineSize : Math.round(entry.contentRect.width * devicePixelRatio);', 'Exact, or calculated as before.'],
            ['  const height = real ? real.blockSize : Math.round(entry.contentRect.height * devicePixelRatio);', 'The same for the height.'],
            ['  canvas.width = width; canvas.height = height;', 'So many points does the picture have. Setting this **empties** the canvas.'],
            ['  draw(canvas, width, height);', 'So draw again.'],
            ['});', 'The end.'],
            ["try { observer.observe(canvas, { box: 'device-pixel-content-box' }); }", 'Ask for exactly this size.'],
            ['catch { observer.observe(canvas); }', 'Browsers that do not know the word throw an error. Then the normal way.']
          ] } },
          { play: { id: 'ratio', title: 'Try it: when is rounding wrong?', task: 'Try a width of 100.4 and a zoom of 1.25.', js: "for (const [css, ratio] of [[300, 1], [300, 2], [333.33, 1.1], [100.5, 1.5]]) {\n  const exact = css * ratio;\n  console.log('css', css, '× ratio', ratio, '=', exact.toFixed(2), '-> rounded', Math.round(exact), Number.isInteger(Number(exact.toFixed(2))) ? '' : '(a guess: the browser may take the other one)');\n}" } },
          'The browser places boxes on whole pixels. It depends on where the box begins whether 366.66 becomes 366 or 367. Only the browser itself knows this.',
          'Do you need it for every canvas? No. For charts with thin lines and for text it is worth it. For photos nobody sees the difference.',
          { think: { q: 'Why does the canvas have to be drawn again at each change?', a: 'Setting `width` or `height` empties it, even if the number is the same. So first compare whether something has changed.' } }
        ]
      },
      {
        title: 'What has changed?',
        body: [
          { word: ['MutationObserver', 'It reports changes in the HTML: new elements, removed ones, changed attributes, changed text.'] },
          { play: { id: 'mutation', title: 'Try it: watch a list', height: 200, run: true, html: "<ul id=\"list\"><li>Pen</li></ul>\n<button id=\"add\">Add 3</button>\n<p id=\"out\">No change yet</p>\n<script>\n  let calls = 0;\n  const observer = new MutationObserver(records => {\n    calls++;\n    const added = records.flatMap(r => [...r.addedNodes]).length;\n    out.textContent = 'call ' + calls + ': ' + added + ' new entries at once';\n  });\n  observer.observe(list, { childList: true });\n\n  add.onclick = () => {\n    for (const name of ['Bag', 'Book', 'Cup']) {\n      const li = document.createElement('li');\n      li.textContent = name;\n      list.append(li);\n    }\n  };\n</script>", task: 'Three changes, but only one call. What would happen if you add an `<li>` in the callback itself? (Better only think about it.)' } },
          '**The trap:** if you change in the callback what you are watching, it calls itself again forever, and the page freezes.',
          'And the most important question: do you need it? In your **own** app you know when something changes, because you change the state. The observer is for **third-party** code, for example a widget that you cannot influence.',
          { think: { q: 'Someone types into an `<input>`. Does the `MutationObserver` report it?', a: 'No. The value is no part of the HTML tree. For this there is the event `input`.' } }
        ]
      },
      {
        title: 'What has the browser measured?',
        body: [
          { word: ['PerformanceObserver', 'The browser measures a lot by itself: when the largest content appeared (LCP), what jumped (CLS), long tasks. This observer gives you the results.'] },
          { code: { label: 'read the LCP', lang: 'js', src: "const observer = new PerformanceObserver(list => {\n  for (const entry of list.getEntries()) {\n    console.log('LCP after', Math.round(entry.startTime), 'ms:', entry.element);\n  }\n});\nobserver.observe({ type: 'largest-contentful-paint', buffered: true });" } },
          '`buffered: true` also gives you what was measured **before** your script was running. Without it you would miss the most important part.',
          '**The trap:** `buffered` only works with `type`, not with `entryTypes: […]`. There it is ignored without a message.',
          { think: { q: 'Do you have to write this yourself for Core Web Vitals?', a: 'Better take the small library `web-vitals`. It knows the many special cases.' } }
        ]
      },
      {
        title: 'What does the browser complain about?',
        body: [
          'Sometimes the browser prints yellow lines in the console: "This function will be removed", "I have blocked this script". On **your** computer you see them. What about the visitors?',
          { word: ['ReportingObserver', 'Gives you these messages in your code. You can send them to your monitoring.'] },
          { lines: { title: 'two kinds', lang: 'js', rows: [
            ['const observer = new ReportingObserver(reports => {', 'A list of messages.'],
            ['  for (const { type, body } of reports) {', 'What kind, and what about?'],
            ['    send({ type, text: body.message, file: body.sourceFile, line: body.lineNumber });', 'Which file, which line?'],
            ['  }', 'The end of the loop.'],
            ["}, { types: ['deprecation', 'intervention'], buffered: true });", '`deprecation`: will be removed one day. `intervention`: the browser has stopped something. `buffered`: also older ones.'],
            ['observer.observe();', 'No element here. It is about the whole page.']
          ] } },
          '"Deprecation" is the more useful one: you learn months beforehand that a third-party script uses something that is going to disappear.',
          "Not every browser has it. Check with `'ReportingObserver' in window`. And for blocked content (CSP) there is another way that works everywhere: the header `Reporting-Endpoints`. Then the browser sends the messages itself to an address of yours, also if your script was never loaded.",
          { think: { q: 'Why is the header better than the observer for CSP?', a: 'If a rule blocks your own script, there is nobody who could observe. The browser sends the message by itself.' } }
        ]
      },
      {
        title: 'When do they call?',
        body: [
          { word: ['Frame', 'For each picture the browser goes through the same steps: JavaScript, layout, painting. The observers call at different places:'] },
          { stepper: 'when' },
          { demo: 0 },
          { demo: 1 },
          { think: { q: 'With which one can you still correct something before the person sees it?', a: 'With Mutation and Resize: they come before painting. Intersection comes afterwards.' } }
        ]
      }
    ],
    after: [
      'In React they belong in an effect, with the clean-up as the return value:',
      { code: { label: 'in React', lang: 'jsx', src: "useEffect(() => {\n  const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));\n  observer.observe(box.current);\n  return () => observer.disconnect();\n}, []);" } }
    ],
    deeper: [
      { title: 'Several thresholds', body: [
        '`threshold: 0.5` reports when half is visible, `threshold: [0, 0.5, 1]` at three points. Useful for "at least half was visible for one second".'
      ] },
      { title: 'Do not render for every pixel', body: [
        'If you put the width into the state while someone drags, React renders with every pixel. Better store the **meaning**: `narrow` or `wide`. Then it only changes at the border.'
      ] },
      { title: 'Not lost before stopping', body: [
        '`observer.takeRecords()` gives you reports that have been collected but not yet delivered. Call it before `disconnect()` if every change matters.'
      ] },
      { title: 'Testing', body: [
        'jsdom knows `MutationObserver`, but neither Intersection nor Resize, because it has no layout. In tests put in a pretended class whose function you call yourself, and check the rest in a real browser.'
      ] }
    ],
    walk: [
      'A typical use: load more as soon as the end of the list comes near. The observer watches a small invisible element at the end:',
      { code: { label: 'EndlessList.jsx', lang: 'jsx', src: "function EndlessList({ load }) {\n  const [items, setItems] = useState([]);\n  const [cursor, setCursor] = useState(0);       // null: nothing more\n  const end = useRef(null);\n\n  useEffect(() => {\n    if (cursor === null) return;\n    let active = true;\n    const observer = new IntersectionObserver(([entry]) => {\n      if (!entry.isIntersecting) return;          // the first call also comes when it is not visible\n      observer.disconnect();                      // load only once per page\n      load(cursor).then(page => {\n        if (!active) return;\n        setItems(old => [...old, ...page.items]);\n        setCursor(page.next);\n      });\n    }, { rootMargin: '300px' });                  // 300 px early\n\n    observer.observe(end.current);\n    return () => { active = false; observer.disconnect(); };\n  }, [cursor, load]);\n\n  return (\n    <>\n      <ul>{items.map(item => <li key={item.id}>{item.name}</li>)}</ul>\n      <p ref={end} role=\"status\">{cursor === null ? 'That was everything' : 'Loading…'}</p>\n    </>\n  );\n}" } },
      { lines: { title: 'The important lines', lang: 'jsx', rows: [
        ['if (!entry.isIntersecting) return;', 'The trap of the first call.'],
        ['observer.disconnect();', 'Otherwise it would load twice.'],
        ["rootMargin: '300px'", 'Begin before the person arrives.'],
        ['return () => { … }', 'Clean up when the component disappears.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Listening to `resize` of the window for the width of a card.', right: '`ResizeObserver`. The card can also change without the window.' },
      { wrong: 'The first call means: visible.', right: 'It comes for every element. Check `isIntersecting`.' },
      { wrong: 'Changing the box that you watch in the `ResizeObserver`.', right: 'Watch the outer box, and change only what is inside.' },
      { wrong: 'A `MutationObserver` on the whole page of your own app.', right: 'You know your state. Use it only for untrusted code.' },
      { wrong: 'Forgetting `disconnect()`.', right: 'It belongs in the clean-up of the effect.' },
      { wrong: 'A canvas with the size in CSS pixels.', right: 'On modern screens it is blurred. Take the real pixels, with `devicePixelContentBoxSize` or `devicePixelRatio`.' }
    ],
    say: [
      'Intersection watches what is visible, Resize the size of a box, Mutation changes in the HTML, and Performance what the browser has measured. All of them collect and call with a list.',
      'They come at different moments: Mutation directly after my code, Resize after the layout and before painting, Intersection and Performance afterwards.',
      'First I ask whether CSS or HTML can do it: container queries, loading="lazy". I know the traps: the first call, loops if I change what I watch, and buffered only with type. And I always clean up.'
    ],
    follow: [
      ['How do you write a hook `useSize`?', 'A ref, a `ResizeObserver` in an effect, and the size in the state. Better: a function that turns the size into a word, so that it does not render for each pixel.'],
      ['Can an `IntersectionObserver` see that something covers the element?', 'No, only the position. A closed menu on top of it does not matter to it.'],
      ['One observer per element or one for all?', 'One for all with the same settings. It can watch many elements, and `entry.target` says which one it is.'],
      ['Is there also an observer for scrolling?', 'No. For the end of scrolling there is the event `scrollend`, and for animations while scrolling there is CSS.'],
      ['Why is my chart blurred, and what do you do?', 'The canvas has one point per CSS pixel, the screen has more. I set `width` and `height` to the real pixels that the `ResizeObserver` reports, and draw again.']
    ],
    quiz: [
      ['Which observer for "load more at the end"?', '`IntersectionObserver`'],
      ['Which one for the width of a card?', '`ResizeObserver`'],
      ['What does `rootMargin: \'300px\'` do?', 'It reports 300 pixels earlier.'],
      ['When does the first call of the `IntersectionObserver` come?', 'Immediately, visible or not.'],
      ['What is `buffered: true` for?', 'To also get earlier measurements.'],
      ['What belongs in the clean-up?', '`observer.disconnect()`'],
      ['What does `ReportingObserver` report?', 'Messages of the browser itself: things that will be removed, and things it has stopped.']
    ],
    takeaways: [
      'Do not ask, let yourself be told.',
      'Visible, size, change, measurement.',
      'CSS first.',
      'Do not change what you watch.',
      'Always clean up.'
    ],
    figures: [
      {
        id: 'four', viewBox: '0 0 360 180', title: 'Four observers, four questions',
        desc: 'Intersection: visible? Resize: how big? Mutation: what is different? Performance: how quick?',
        caption: 'Same pattern, different question.',
        svg: `${B(8, 10, 166, 70, 'f-blue', 'Intersection', 'Is it visible?')}${B(186, 10, 166, 70, 'f-green', 'Resize', 'How big is it?')}${B(8, 96, 166, 70, 'f-yellow', 'Mutation', 'What has changed?')}${B(186, 96, 166, 70, 'f-grey', 'Performance', 'How quick was it?')}`
      }
    ],
    steppers: [
      {
        id: 'when', viewBox: '0 0 360 160', title: 'One picture, and who calls when',
        desc: 'JavaScript, then Mutation. Layout, then Resize. Painting, then Intersection and Performance.',
        svg: frames([[0, 'Mutation', 'Your code has run. Directly afterwards, the MutationObserver calls.'], [1, 'Resize', 'The layout is calculated, all sizes are known. Now the ResizeObserver calls, before painting.'], [2, 'Intersection, Performance', 'The picture is on its way to the screen. The other two call afterwards.']].map(([k, w, t]) => [t, `${['JavaScript', 'Layout', 'Painting'].map((n, i) => B(6 + i * 120, 20, 106, 48, i === k ? 'f-yellow' : 'f-grey', n) + (i < 2 ? L('M' + (112 + i * 120) + ' 44 H' + (126 + i * 120)) : '')).join('')}${A('M' + (59 + k * 120) + ' 68 V104')}${B(k === 2 ? 130 : 6 + k * 120, 108, k === 2 ? 224 : 106, 40, 'f-green', w)}`]))
      }
    ],
    demos: [
      {
        title: 'Which one do you take?',
        intro: 'Choose a task.',
        markup: `<div class="demo-controls"><label>Task <select class="wo-t"><option value="0">load a picture only when it comes near</option><option value="1">start a video when half of it is visible</option><option value="2">two columns if the card is wide</option><option value="3">draw a chart again if its box changes</option><option value="4">notice when a third-party widget has finished</option><option value="5">send the loading time of real visitors</option></select></label></div><div class="demo-stage"><b class="wo-o"></b></div><p class="demo-readout wo-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [['No observer: loading="lazy"', 'HTML can do this by itself.'], ['IntersectionObserver, threshold 0.5', 'And stop it again when it leaves.'], ['No observer: a container query', 'CSS can do this by itself.'], ['ResizeObserver', 'CSS cannot draw a chart.'], ['MutationObserver', 'You cannot influence untrusted code, so you watch it.'], ['PerformanceObserver', 'Or the library web-vitals, which uses it.']];
          function draw() { const [o, r] = D[+$('.wo-t').value]; G.put($('.wo-o'), o); G.put($('.wo-r'), r); }
          $('.wo-t').addEventListener('change', draw); draw();
        },
        read: 'Twice the answer is: none at all. Always ask that first.'
      },
      {
        title: 'The first call',
        intro: 'Five pictures, two of them visible. What does the callback do?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="fc-c"> check isIntersecting</label><button type="button" class="fc-b">Start observing</button></div><div class="demo-stage"><div class="fc-g"></div></div><p class="demo-readout fc-r" aria-live="polite"></p>`,
        css: '.fc-g{display:flex;gap:6px;flex-wrap:wrap}.fc-g span{border:1px solid var(--line);border-radius:6px;padding:6px 8px}.fc-g .l{background:var(--good);color:#06120a}.fc-g .x{background:var(--bad);color:#1a0505}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw(on) { const c = $('.fc-c').checked; $('.fc-g').replaceChildren(...[1, 2, 3, 4, 5].map(n => { const e = document.createElement('span'), v = n < 3, l = on && (v || !c); e.textContent = n + (v ? ' visible' : ' further down') + (l ? ', loaded' : ''); e.className = l ? (v ? 'l' : 'x') : ''; return e; })); G.put($('.fc-r'), !on ? 'Nothing is being watched yet.' : c ? 'Only the two visible pictures are loaded.' : 'All five were loaded at once! The first call comes for each element.'); }
          $('.fc-b').addEventListener('click', () => draw(true)); $('.fc-c').addEventListener('change', () => draw(false)); draw(false);
        },
        read: 'One forgotten `if`, and the whole effort was for nothing.'
      }
    ],
    prereqs: [['intersection', 'the first observer in detail'], ['event-loop', 'tasks and frames'], ['react-basics', 'effects and their clean-up']],
    related: ['intersection', 'event-loop', 'infinite-scroll-feed', 'frontend-observability', 'memory-leak-8hr-retail-session'],
    staff: [
      'Share one observer in long lists, and only there.',
      'Give components a word for the size, and not a number.',
      'Put third-party widgets into a frame before you watch them.',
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
      good: ['Intersection = visible part (after painting; the first call comes for every element, check `isIntersecting`); Resize = box size (after layout, before painting); Mutation = changes in the HTML (directly after your code, collected); Performance = measurements (`type` + `buffered: true`).', 'Traps: changing the watched box gives a resize loop; a MutationObserver that changes its own target freezes the page; `entryTypes` ignores `buffered`. HTML and CSS first (`loading="lazy"`, container queries). Always `disconnect()` in the clean-up.'],
      code: { lang: 'js', tags: ['browser-apis'], src: "// every start returns the function that ends it: fits into an effect\nfunction onVisible(element, tell, margin = '0px') {\n  const o = new IntersectionObserver(([entry]) => tell(entry.isIntersecting), { rootMargin: margin });\n  o.observe(element);\n  return () => o.disconnect();\n}\nfunction onSize(element, tell) {                    // watch the outer box, change only what is inside\n  const o = new ResizeObserver(([entry]) => tell(Math.round(entry.contentRect.width)));\n  o.observe(element);\n  return () => o.disconnect();\n}\nfunction onMeasured(type, tell) {                   // e.g. 'largest-contentful-paint'\n  const o = new PerformanceObserver(list => list.getEntries().forEach(tell));\n  o.observe({ type, buffered: true });              // buffered works only with type\n  return () => o.disconnect();\n}" }
    }
  });
})();
