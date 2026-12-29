(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('intersection', {
    schema: 3,
    id: 'intersection',
    track: 'platform',
    order: 1,
    level: 'Easy',
    title: 'How do you know when something scrolls into view?',
    concepts: ['performance', 'browser-apis', 'dom'],
    verified: '2026-12-29',
    goal: 'After this guide you can let the browser tell you when an element comes into view, and load pictures or more entries with it.',
    ask: ['How can a page **find out** that an element has come into view?', 'What do **`root`**, **`rootMargin`** and **`threshold`** mean?', 'Why is this better than listening to **`scroll`**?', 'What can it **not** tell you?'],
    plain: 'You want to load something only when the user scrolls to it. How do you notice that moment?',
    start: {
      know: 'You know `querySelector`, functions, and that a function can be called later.',
      need: 'Turn the thinking round: **you** do not ask all the time "is it visible now?". You ask the browser to tell you when something changes.'
    },
    words: [
      ['Viewport', 'The part of the page that is visible in the window.'], ['IntersectionObserver', 'An object that reports when elements come into view or leave it.'], ['Target', 'The element that is watched.'], ['Root', 'The box with which it is compared. Usually the viewport.'], ['rootMargin', 'Makes this box larger or smaller, to be told earlier or later.'], ['threshold', 'How much of the element must be visible.'], ['Entry', 'One report: which element, visible or not, how much.'], ['Sentinel', 'An empty element at the end of a list that is watched.'],
      ['scrollMargin', 'Like `rootMargin`, but for boxes in between that also scroll.'],
      ['trackVisibility', 'Asks the browser to check whether something covers the element.'],
      ['content-visibility', 'A CSS property. The browser skips the content of far away parts.']
    ],
    big: [
      { figure: 'box' },
      'The word "intersection" means: two boxes overlap. One box is your element, the other the visible window. As soon as they overlap, the browser calls your function.',
      { lines: { title: 'The three steps', lang: 'js', rows: [
        ['const io = new IntersectionObserver(callback)', '1. Make an observer, with the function that should be called.'],
        ['io.observe(element)', '2. Say what should be watched.'],
        ['io.unobserve(element)', '3. Stop when it is finished.']
      ] } }
    ],
    lesson: [
      {
        title: 'Why not scroll events?',
        body: [
          { word: ['Viewport', 'It moves over the long page when you scroll.'] },
          'Earlier, people did it like this:',
          { code: { label: 'the old way', lang: 'js', src: "window.addEventListener('scroll', () => {\n  for (const img of images) {\n    const box = img.getBoundingClientRect();\n    if (box.top < window.innerHeight) load(img);\n  }\n});", notes: ['`scroll` fires many times per second.', '`getBoundingClientRect` can force the browser to calculate the layout immediately.', 'With 100 pictures, that is 100 measurements each time.'] } },
          { word: ['IntersectionObserver', 'The browser knows the positions anyway. It only calls you when something **changes**.'] },
          { think: { q: 'The user scrolls slowly over a picture that is already visible. How often is your function called?', a: 'With the normal setting not at all. It is called when the picture comes in and when it goes out.' } }
        ]
      },
      {
        title: 'The first observer',
        body: [
          { word: ['Target', 'One observer can watch many of them. You need only **one** for all pictures.'] },
          { word: ['Entry', 'Your function gets a list of them, because several can change at the same time.'] },
          { lines: { title: 'The most important parts of an entry', lang: 'js', rows: [
            ['entry.target', 'The element.'],
            ['entry.isIntersecting', '`true`: it has come in. `false`: it is outside.'],
            ['entry.intersectionRatio', 'How much is visible, from 0 to 1.']
          ] } },
          { play: { id: 'first', title: 'Try it: scroll in the box', run: true, height: 170, html: "<style>\n  .box { height: 120px; overflow: auto; border: 1px solid grey; }\n  .space { height: 200px; }\n  .target { background: lightblue; color: black; padding: 12px; }\n</style>\n\n<div class=\"box\" tabindex=\"0\" aria-label=\"Scroll here\">\n  <div class=\"space\">Scroll down…</div>\n  <p class=\"target\">Here I am</p>\n  <div class=\"space\"></div>\n</div>\n\n<script>\n  const io = new IntersectionObserver(entries => {\n    for (const entry of entries) {\n      console.log(entry.isIntersecting ? 'visible' : 'not visible');\n    }\n  }, { root: document.querySelector('.box') });\n\n  io.observe(document.querySelector('.target'));\n</script>", task: 'Press Run and look at the console **before** you scroll. Something is already there. Then scroll in the box.' } },
          { callout: { kind: 'warn', title: 'It is called once at the beginning', paras: ['Immediately after `observe`, you get a report for each element, also if it is **not** visible. So always check `isIntersecting`.'] } },
          { think: { q: 'You forget `if (entry.isIntersecting)` when loading pictures. What happens?', a: 'All pictures are loaded at once, because the first report comes for every one of them.' } }
        ]
      },
      {
        title: 'The three settings',
        body: [
          { word: ['Root', 'Leave it out, and it is the viewport. If you have a scrolling box, take that box.'] },
          { word: ['rootMargin', '`\'300px 0px\'` means: 300 px larger at the top and at the bottom. So you hear about it **earlier**, before the user sees it.'] },
          { word: ['threshold', '`0`: as soon as the first pixel is there. `0.5`: when half is there. `1`: only when all of it is there.'] },
          { code: { label: 'all three', lang: 'js', src: "const io = new IntersectionObserver(callback, {\n  root: null,               // the viewport\n  rootMargin: '300px 0px',  // 300 px in advance\n  threshold: 0              // the first pixel is enough\n});", notes: ['`rootMargin` needs units: `0px`, not `0`.'] } },
          { demo: 0 },
          { think: { q: 'An article is 3,000 px high, the window 800 px. You take `threshold: 0.5`. What happens?', a: 'Never anything. At most 800 of 3,000 px are visible, that is 27 percent. For high elements, take a small threshold.' } }
        ]
      },
      {
        title: 'Loading pictures',
        body: [
          'For normal pictures you need nothing at all: `<img loading="lazy">` does it. For other things, such as a map or a chart, you need the observer:',
          { code: { label: 'load once, then stop', lang: 'js', src: "const io = new IntersectionObserver(entries => {\n  for (const entry of entries) {\n    if (!entry.isIntersecting) continue;\n    io.unobserve(entry.target);\n    loadChart(entry.target);\n  }\n}, { rootMargin: '300px 0px' });\n\ndocument.querySelectorAll('.chart').forEach(el => io.observe(el));", notes: ['**`unobserve`**: the chart is loaded, so we do not need any more reports about it.'] } },
          'Keep the space free with a fixed height. Otherwise the page jumps when the chart arrives.',
          { think: { q: 'Texts should fade in when they come into view. What if JavaScript does not run?', a: 'Then they stay invisible for ever. So write the texts visibly in the HTML and hide them only when the script has started.' } }
        ]
      },
      {
        title: 'Let CSS do it: `content-visibility`',
        body: [
          'Often you do not want to **load** something but only save drawing work: a long article with 60 sections, of which two are in view. For this you need no observer and no JavaScript.',
          { word: ['content-visibility', 'With the value `auto`, the browser skips the layout and the painting of everything inside, as long as the part is far away. If it comes near, it is drawn.'] },
          { lines: { title: 'two lines', lang: 'css', rows: [
            ['.section {', 'Each long part of the page.'],
            ['  content-visibility: auto;', 'Far away: only the frame counts, the content is skipped.'],
            ['  contain-intrinsic-size: auto 600px;', '"Assume 600 pixels until you know it. Afterwards remember the real height."'],
            ['}', 'Without the second line the height would be 0, and the scroll bar would jump.']
          ] } },
          'Everything stays in the page. The search with Ctrl+F finds it, Tab reaches it, and a screen reader reads it. That is the great advantage over "removing what is not visible".',
          { table: { title: 'Which tool for what?', head: ['Wish', 'Tool'], rows: [
            ['a picture or a video in an `iframe`, later', '`loading="lazy"`'],
            ['save drawing in a long page', '`content-visibility: auto`'],
            ['do something **once** when it comes: load data, count, fade in', '`IntersectionObserver`'],
            ['only draw 20 of 50,000 rows', 'a virtual list']
          ] } },
          'If you need to know when the browser skips a part, there is an event for it: `contentvisibilityautostatechange`. With it you can stop an animation in a chart that nobody sees.',
          { think: { q: 'Does `content-visibility: auto` save loading time over the network?', a: 'No. The HTML is there completely. It only saves calculating and painting. Pictures in it still need `loading="lazy"`.' } }
        ]
      },
      {
        title: 'Loading more at the end',
        body: [
          { word: ['Sentinel', 'If it comes into view, the user is at the end of the list.'] },
          { stepper: 'more' },
          { code: { label: 'an endless list', lang: 'js', src: "let loading = false;\n\nconst io = new IntersectionObserver(async ([entry]) => {\n  if (!entry.isIntersecting || loading) return;\n  loading = true;\n  const { items, hasMore } = await loadNext();\n  addToList(items);\n  loading = false;\n\n  io.unobserve(sentinel);\n  if (hasMore) io.observe(sentinel);   // ask again\n}, { rootMargin: '400px 0px' });\n\nio.observe(sentinel);", notes: ['**`loading`** prevents loading twice.', '**Watching again** is the trick. Why? See the question below.'] } },
          { think: { q: 'After loading, the sentinel is still visible, because only three short entries came. Without "watching again", nothing happens any more. Why?', a: 'You only hear about **changes**. It was visible and still is visible, so there is no report. A new `observe` always sends a first report.' } }
        ]
      },
      {
        title: 'What it does not know',
        body: [
          { table: { title: 'Limits', head: ['You might think …', 'In fact'], rows: [['Visible = the user sees it', 'It can be covered by another window or be transparent'], ['Visible = the user has read it', 'Perhaps they only scrolled past'], ['It reports at once', 'A little later, together with the next picture. That is fast enough.']] } },
          'If you want to count whether something was really seen, you need time as well. For example: half visible for at least one second, while the tab is in the foreground.',
          { demo: 1 },
          { think: { q: 'How do you measure "one second visible"?', a: 'Start a timer when it comes in, and stop it when it goes out. Only if the timer runs through does it count.' } }
        ]
      },
      {
        title: 'A row inside the page: `scrollMargin`',
        body: [
          "A page shows a row of cards that you move sideways. You want to load the pictures 200 pixels before they come. So you write `rootMargin: '200px'`. It does not work. Why?",
          "`rootMargin` makes the **window** larger. But the cards are cut off by the **row**, which scrolls itself. A card to the right of the row's edge is cut off completely, however large the window is.",
          { word: ['scrollMargin', 'The same distance, but for every scrolling box between the element and the window.'] },
          { lines: { title: 'for nested boxes', lang: 'js', rows: [
            ['const io = new IntersectionObserver(callback, {', 'The root is the window.'],
            ["  rootMargin: '300px 0px',", 'Makes the window larger: useful for scrolling downwards.'],
            ["  scrollMargin: '0px 200px',", 'Makes each scrolling box in between larger: useful for the row.'],
            ['});', 'Known by the current versions of all large browsers since September 2025.']
          ] } },
          "For older browsers, make a separate observer for the row: `root: rowElement` and `rootMargin: '0px 200px'`. Now the row is the root, and `rootMargin` works on it.",
          { think: { q: 'You have ten such rows on the page. How many observers do you need without `scrollMargin`?', a: 'Ten, one per row, because each has another root. With `scrollMargin` one is enough.' } }
        ]
      },
      {
        title: 'Is something in front of it?',
        body: [
          '"In view" only means: the two boxes overlap. If a cookie banner lies over your element, `isIntersecting` is still `true`. For most tasks this does not matter. For advertising, or for a "Pay" button on which nobody may be deceived, it does.',
          { word: ['trackVisibility', 'A setting. The browser also checks whether the element is **covered**, transparent, or changed by a filter. The answer is in `entry.isVisible`.'] },
          { lines: { title: 'the stricter question', lang: 'js', rows: [
            ['const io = new IntersectionObserver(([entry]) => {', 'One element.'],
            ['  if (entry.isVisible) startCounting();', 'Really to be seen, with nothing in front of it.'],
            ['}, { trackVisibility: true, delay: 100 });', 'This check is expensive. So the browser demands at least 100 milliseconds between two reports.']
          ] } },
          'Two warnings. At the moment only Chrome and its relatives know it. In others `entry.isVisible` is `undefined`, so write: `entry.isVisible ?? entry.isIntersecting`.',
          'And the browser is careful: in cases of doubt it says "not visible". Even `opacity: 0.99` is enough for this.',
          { think: { q: 'Why does the browser not check this for everybody?', a: 'To know whether something is in front of it, it must look at all elements at this place, again and again. This costs a lot, and nearly nobody needs it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A sticky header', body: [
        'You want a shadow under the header as soon as it sticks. Put an empty element of 1 px above it and watch that. If it goes out of view, the header sticks.'
      ] },
      { title: 'Marking the current section', body: [
        'For a table of contents, `rootMargin: \'-40% 0px -55% 0px\'` makes a narrow strip out of the window. The section in this strip is the current one.'
      ] },
      { title: 'In tests', body: [
        'jsdom has no layout and no `IntersectionObserver`. So in tests you replace it with a pretend object, or you use a real browser.'
      ] },
      { title: 'Relatives', body: [
        '`ResizeObserver` reports changes of size, `MutationObserver` changes in the DOM. All three work in the same way: make an observer, watch, stop.'
      ] }
    ],
    walk: [
      'As a hook in React. You need this again and again:',
      { code: { label: 'useInView.js', lang: 'jsx', src: "import { useEffect, useRef, useState } from 'react';\n\nexport function useInView(rootMargin = '0px') {\n  const ref = useRef(null);\n  const [inView, setInView] = useState(false);\n\n  useEffect(() => {\n    const element = ref.current;\n    if (!element) return;\n\n    const io = new IntersectionObserver(\n      ([entry]) => setInView(entry.isIntersecting),\n      { rootMargin }\n    );\n    io.observe(element);\n    return () => io.disconnect();\n  }, [rootMargin]);\n\n  return [ref, inView];\n}", notes: [
        '**`ref`** goes to the element that should be watched.',
        '**`io.disconnect()`** stops everything when the component disappears.',
        '**`[ref, inView]`**: the caller gets both.'
      ] } },
      { code: { label: 'using it', lang: 'jsx', src: "function ChartSection() {\n  const [ref, inView] = useInView('300px 0px');\n  return (\n    <section ref={ref} style={{ minHeight: 300 }}>\n      {inView ? <Chart /> : <p>The chart is loaded when you come here.</p>}\n    </section>\n  );\n}", notes: ['**`minHeight`** keeps the space free.', 'Here the chart disappears again when you scroll away. If it should stay, remember in a state that it was visible once.'] } }
    ],
    mistakes: [
      { wrong: 'Not checking `isIntersecting`.', right: 'There is a first report for every element, also for invisible ones.' },
      { wrong: 'An observer for each picture.', right: 'One for all with the same settings.' },
      { wrong: '`threshold: 1` for a high element.', right: 'It can never be completely visible. Take 0 or a small number.' },
      { wrong: 'Never stopping.', right: '`unobserve` when finished, `disconnect` in the cleanup function.' },
      { wrong: 'Hiding content until the script shows it.', right: 'It must also be readable without the script.' },
      { wrong: '`rootMargin` for cards in a row that scrolls itself.', right: 'The row cuts them off. Take `scrollMargin`, or make the row the `root`.' }
    ],
    say: [
      'I use an IntersectionObserver. I give it a function and the elements, and the browser calls me when one comes into view or leaves it. So I do not have to measure at every scroll.',
      'rootMargin makes the box larger, so that I load in advance. Threshold says how much must be visible. The function is called once at the beginning, so I check isIntersecting.',
      'For an endless list I watch an empty element at the end, and watch it again after loading. Normal pictures get loading lazy, there I need no script.'
    ],
    follow: [
      ['Why is it better than `scroll` with throttle?', 'I do not measure anything myself, and I am only called when something changes. Less code and no forced layout.'],
      ['What is the difference between `unobserve` and `disconnect`?', '`unobserve` stops for one element, `disconnect` for all.'],
      ['How do you make an endless list usable by keyboard?', 'With a button "Load more" in addition. And the footer must remain reachable.'],
      ['Does it work for elements in a scrolling box?', 'Yes, then set `root` to this box. The element must lie inside it.'],
      ['Can the observer tell whether an element is covered?', 'Normally not. With `trackVisibility: true` and a `delay` of at least 100 there is `entry.isVisible`, but only in Chrome and its relatives.'],
      ['When is `content-visibility: auto` enough?', 'When I only want to save layout and painting in a long page. It needs no JavaScript, and the content can still be found and focused.']
    ],
    quiz: [
      ['Which property tells you whether the element is visible?', '`isIntersecting`.'],
      ['How do you load 200 px in advance?', "With `rootMargin: '200px 0px'`."],
      ['What does `threshold: 0.5` mean?', 'It reports when half of the element is visible.'],
      ['When is the function called for the first time?', 'Right after `observe`, for every element.'],
      ['What do you need for normal pictures?', 'Only `loading="lazy"`.'],
      ['How do you stop for all elements?', '`disconnect()`.'],
      ['What does `contain-intrinsic-size` do?', 'It gives a skipped part an assumed height. Otherwise it would be 0, and the scroll bar would jump.']
    ],
    takeaways: [
      'The browser tells you, you do not ask.',
      'One observer for many elements.',
      'Always check `isIntersecting`.',
      '`rootMargin`: earlier. `threshold`: how much.',
      'Stop when it is finished.'
    ],
    figures: [
      {
        id: 'box', viewBox: '0 0 360 230', title: 'Two boxes that overlap',
        desc: 'The window is a box over the long page. Picture 1 and 2 are in it, picture 3 is in the margin below, picture 4 is outside.',
        caption: 'With rootMargin, picture 3 is reported before the user sees it.',
        svg: `<rect class="d-line d-dash" fill="none" x="60" y="6" width="180" height="170" rx="6"/><rect class="f-blue" x="60" y="6" width="180" height="116" rx="6"/>${B(80, 16, 140, 42, 'f-green', 'picture 1')}${B(80, 68, 140, 42, 'f-green', 'picture 2')}${B(80, 128, 140, 40, 'f-yellow', 'picture 3')}${B(80, 184, 140, 40, 'f-grey', 'picture 4')}${T(250, 66, 'window (root)', 'd-dim d-small')}${T(250, 152, 'rootMargin', 'd-dim d-small')}${T(250, 208, 'outside', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'more', viewBox: '0 0 360 170', title: 'The sentinel at the end of the list',
        desc: 'The sentinel is below the window. After scrolling it comes into view, new entries are loaded and push it down again.',
        svg: frames([
          ['The sentinel is still below the window. Nothing happens.', `<rect class="f-blue" x="90" y="6" width="180" height="100" rx="6"/>${B(106, 14, 148, 26, 'f-grey', '1')}${B(106, 44, 148, 26, 'f-grey', '2')}${B(106, 74, 148, 26, 'f-grey', '3')}${B(106, 116, 148, 24, 'f-yellow', 'sentinel')}`],
          ['You scroll. The sentinel comes into view, and the browser calls your function.', `<rect class="f-blue" x="90" y="6" width="180" height="100" rx="6"/>${B(106, 14, 148, 26, 'f-grey', '2')}${B(106, 44, 148, 26, 'f-grey', '3')}${B(106, 74, 148, 26, 'f-red', 'sentinel')}`],
          ['New entries are inserted before it. They push it down, out of view.', `<rect class="f-blue" x="90" y="6" width="180" height="100" rx="6"/>${B(106, 14, 148, 26, 'f-grey', '2')}${B(106, 44, 148, 26, 'f-grey', '3')}${B(106, 74, 148, 26, 'f-green', '4')}${B(106, 110, 148, 24, 'f-green', '5')}${B(106, 138, 148, 24, 'f-yellow', 'sentinel')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'When does the browser report it?',
        intro: 'The window is 400 px high, the element 200 px. Scroll and change the settings.',
        markup: `<div class="demo-controls"><label>Scroll <input type="range" class="iv-s" min="0" max="1000" step="10" value="0"></label><label>rootMargin <select class="iv-m"><option value="0">0px</option><option value="200">200px 0px</option></select></label><label>threshold <select class="iv-t"><option>0</option><option>0.5</option><option>1</option></select></label></div><div class="demo-stage"><p>Distance to the element: <b class="iv-d"></b></p><p>Visible in the box: <b class="iv-p"></b></p></div><p class="demo-readout iv-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let was = null, n = 0;
          function draw() {
            const y = +$('.iv-s').value, m = +$('.iv-m').value, t = +$('.iv-t').value, top = y - m, bottom = y + 400 + m;
            const part = Math.max(0, Math.min(1000, bottom) - Math.max(800, top)) / 200, on = t === 0 ? part > 0 : part >= t;
            $('.iv-d').textContent = Math.max(0, 800 - (y + 400)) + ' px'; $('.iv-p').textContent = Math.round(part * 100) + '%';
            if (on !== was) { n++; was = on; G.put($('.iv-r'), 'Report ' + n + ': ' + (on ? 'it has come in.' : n === 1 ? 'not visible. This is the first report, right at the beginning.' : 'it has gone out.')); }
          }
          for (const s of ['.iv-m', '.iv-t']) $(s).addEventListener('change', () => { was = null; n = 0; draw(); });
          $('.iv-s').addEventListener('input', draw); draw();
        },
        read: 'The element begins at 800 px. With 200 px margin, the report comes 200 px earlier.'
      },
      {
        title: 'Seen or only scrolled past?',
        intro: 'It counts only after one second in view.',
        markup: `<div class="demo-controls"><button type="button" class="sn-i">Comes into view</button><button type="button" class="sn-o">Goes out</button></div><div class="demo-stage"><p>Counted: <b class="sn-c">0</b></p></div><p class="demo-readout sn-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let t = 0, c = 0, inside = false;
          $('.sn-i').addEventListener('click', () => { if (inside) return; inside = true; G.put($('.sn-r'), 'The timer is running.'); t = setTimeout(() => { c++; $('.sn-c').textContent = c; G.put($('.sn-r'), 'One second is over. It counts.'); t = 0; }, 1000); });
          $('.sn-o').addEventListener('click', () => { if (!inside) return; inside = false; if (t) { clearTimeout(t); t = 0; G.put($('.sn-r'), 'Too short. The timer was stopped, nothing is counted.'); } else G.put($('.sn-r'), 'Outside again.'); });
          G.put($('.sn-r'), 'Press the first button.');
          return () => clearTimeout(t);
        },
        read: 'Press both buttons quickly one after the other. Then wait a second in between.'
      }
    ],
    prereqs: [['dom-events', 'elements and events'], ['async-js', 'functions that run later'], ['performance-basics', 'why loading later helps']],
    related: ['lazy-loading-code-splitting', 'virtualisation', 'dom-events', 'cls-regression-nextjs-catalog', 'observer-apis-four'],
    staff: [
      'Let the script add any hiding, never the style sheet alone.',
      'Write down what a view means, and keep the personal data small.',
      'Keep observer settings in one shared module with named presets.',
      'Use another tool for pixel-exact effects and for covered elements.'
    ],
    sources: [
      ['W3C: Intersection Observer', 'https://www.w3.org/TR/intersection-observer/'],
      ['MDN: Intersection Observer API', 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API'],
      ['MDN: scrollMargin', 'https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver/scrollMargin'],
      ['web.dev: Intersection Observer v2', 'https://web.dev/articles/intersectionobserver-v2'],
      ['MDN: CSS scroll-driven animations', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations'],
      ['MDN: Page Visibility API', 'https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API'],
      ['webstatus.dev: Intersection observer', 'https://webstatus.dev/features/intersection-observer'],
      ['webstatus.dev: Scroll-driven animations', 'https://webstatus.dev/features/scroll-driven-animations'],
      ['MDN: scrollMargin', 'https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver/scrollMargin'],
      ['MDN: content-visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/content-visibility']
    ],
    portal: {
      good: ['Use one `IntersectionObserver` for many elements, set `rootMargin` to load early and `threshold` for the visible share, check `isIntersecting`, and unobserve or disconnect when done.', 'Know the limits: tall targets, the silent sentinel, covered or transparent elements, and content that must stay visible without the script.'],
      code: { lang: 'js', tags: ['browser-apis', 'dom'], src: "const io = new IntersectionObserver(entries => {\n  for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); load(e.target); }\n}, { rootMargin: '300px 0px' });\ncharts.forEach(el => io.observe(el));" }
    }
  });
})();
