(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('responsive-product-image-gallery', {
    schema: 3,
    id: 'responsive-product-image-gallery',
    track: 'design',
    order: 13,
    level: 'Medium',
    title: 'Design a responsive, fast product image gallery (srcset, sizes, formats, CLS)',
    concepts: ['performance', 'html', 'css', 'accessibility'],
    verified: '2026-12-29',
    goal: 'After this guide you can deliver a picture in the right size to every device, load the first one quickly, and build a gallery that does not jump or flash.',
    ask: ['A page shows one **large photo**, six small ones and a zoom. Which files do you need?', 'What do **`srcset`** and **`sizes`** say?', 'How do you make the first photo **fast**, and how do you keep the page from **jumping**?', 'What do you see between the click on a small photo and the large one?'],
    plain: 'A phone with 390 pixels loads a photo with 4000 pixels. It looks good, but it takes four seconds. How does each device get exactly what it needs?',
    start: {
      know: 'You know `<img>`, and that pictures are the heaviest part of most pages.',
      need: 'You do not decide which file is loaded. You offer several, and say how large the place is. The **browser** then chooses, because it knows the screen.'
    },
    words: [
      ['srcset', 'A list of files with their widths.'], ['sizes', 'How wide the picture will be on the page.'], ['Pixel density', 'A phone often has 2 or 3 real pixels for each CSS pixel.'], ['AVIF, WebP', 'Modern formats, much smaller than JPEG.'], ['LCP', 'When the largest thing on the page is visible.'], ['CLS', 'How much the page jumps while loading.'], ['fetchpriority', 'Tells the browser: this one first.'], ['object-fit', 'How a picture fits into its box.'], ['Decode', 'Turning the loaded file into pixels.']
    ],
    big: [
      { figure: 'choose' },
      { ordered: ['Offer several sizes.', 'Say how wide the place is.', 'Offer modern formats.', 'Load the first photo first.', 'Reserve the space.', 'Change without a flash.'] }
    ],
    lesson: [
      {
        title: 'Several sizes: srcset',
        body: [
          { word: ['srcset', 'You make the same photo in several widths, and list them. The `w` says how wide the file is:'] },
          { code: { label: 'offer', lang: 'html', src: "<img\n  src=\"pen-800.jpg\"\n  srcset=\"pen-400.jpg 400w, pen-800.jpg 800w, pen-1600.jpg 1600w\"\n  sizes=\"100vw\"\n  alt=\"A blue pen\">" } },
          { word: ['Pixel density', 'A phone is 390 CSS pixels wide, but really has 1170 pixels: density 3. So a sharp picture needs a larger file than you think.'] },
          'Who creates the files? A build step, or a service that changes pictures by the address (`?w=800`). `next/image` does it for you.',
          { think: { q: 'Why not always the largest file?', a: 'It would look good, but a phone would load ten times as much as necessary.' } }
        ]
      },
      {
        title: 'How wide is the place: sizes',
        body: [
          { word: ['sizes', 'The browser chooses **before** it has read the CSS. So it cannot know how wide the picture will be. You have to say it:'] },
          { lines: { title: 'Read sizes from left to right', lang: 'html', rows: [
            ['sizes="(width < 700px) 100vw,', 'On narrow windows: the whole width.'],
            ['       600px"', 'Otherwise: 600 pixels.']
          ] } },
          'The calculation: width of the place × density = needed width. Then the browser takes the next larger file.',
          { play: { id: 'pick', title: 'Try it: which file is chosen?', js: "const files = [400, 800, 1200, 1600];\n\nfunction pick(windowWidth, density) {\n  const place = windowWidth < 700 ? windowWidth : 600;      // sizes\n  const needed = place * density;\n  return files.find(width => width >= needed) ?? files.at(-1);\n}\n\nconsole.log('phone   390, density 3 ->', pick(390, 3));\nconsole.log('phone   390, density 2 ->', pick(390, 2));\nconsole.log('laptop 1440, density 1 ->', pick(1440, 1));\nconsole.log('laptop 1440, density 2 ->', pick(1440, 2));", task: 'What would the laptop with density 1 choose if `sizes` were missing? (The browser then assumes 100vw.)' } },
          { demo: 0 },
          { think: { q: 'The photo is 600 pixels wide, but `sizes` is missing. What happens on a laptop?', a: 'The browser assumes the whole window, 1440 pixels, and loads a file that is much too large.' } }
        ]
      },
      {
        title: 'Modern formats: picture',
        body: [
          { word: ['AVIF, WebP', 'The same photo often needs only half or a third of the bytes. For old browsers you offer JPEG as well:'] },
          { code: { label: 'the browser takes the first one it knows', lang: 'html', src: "<picture>\n  <source type=\"image/avif\" srcset=\"pen-400.avif 400w, pen-800.avif 800w\" sizes=\"(width < 700px) 100vw, 600px\">\n  <source type=\"image/webp\" srcset=\"pen-400.webp 400w, pen-800.webp 800w\" sizes=\"(width < 700px) 100vw, 600px\">\n  <img src=\"pen-800.jpg\" alt=\"A blue pen\" width=\"800\" height=\"600\">\n</picture>" } },
          'The `<img>` inside is always necessary. It carries the `alt`, the size and all styles. The `<source>` lines only offer other files.',
          { think: { q: 'In which order do the formats stand?', a: 'The best one first. The browser takes the first that it understands.' } }
        ]
      },
      {
        title: 'The first photo first, and nothing jumps',
        body: [
          { word: ['LCP', 'The large photo is almost always the LCP of the page. So:'] },
          { word: ['fetchpriority', '`fetchpriority="high"` on this one picture, and **no** `loading="lazy"`.'] },
          { table: { title: 'What is loaded when?', head: ['Picture', 'Attributes'], rows: [['the large photo', '`fetchpriority="high"`'], ['six small ones (visible)', 'nothing special, small files'], ['pictures further down', '`loading="lazy"`'], ['the zoom file', 'only when the zoom is opened']] } },
          { word: ['CLS', 'The browser only knows the height when the file arrives. So reserve the space: with `width` and `height`, or with `aspect-ratio` on the box.'] },
          { word: ['object-fit', 'Photos have different shapes. `contain` shows the whole product with an edge, `cover` fills the box and cuts something off.'] },
          { code: { label: 'a fixed box', lang: 'css', src: ".large { aspect-ratio: 4 / 3; background: #f4f4f4; }\n.large img { width: 100%; height: 100%; object-fit: contain; }" } },
          { think: { q: 'Which value of `object-fit` suits the large product photo?', a: '`contain`. People want to see the whole product.' } }
        ]
      },
      {
        title: 'Change without a flash',
        body: [
          'Somebody clicks on the third small photo. If you simply change the address, the box is empty for a moment, and on a slow network for a second.',
          { word: ['Decode', 'Better: load the new photo in the background, wait until it is **loaded and decoded**, and only then exchange. Until then the old one stays.'] },
          { stepper: 'swap' },
          'If somebody clicks on two photos quickly, only the **last** choice counts, even if the first file arrives later.',
          'A nice trick: begin to load as soon as the mouse is on the small photo, or it has the focus. Then it is often there when the click comes.',
          { demo: 1 },
          { think: { q: 'Why not load all six large photos at the beginning?', a: 'They compete with the first one for the network. And most visitors look at only one or two.' } }
        ]
      },
      {
        title: 'On the phone: swipe with scroll snap',
        body: [
          'On a phone nobody presses small photos. One swipes. For this you need no library and no calculation with fingers. The browser can scroll, and CSS can say where it should stop:',
          { lines: { title: 'a row that snaps', lang: 'css', rows: [
            ['.photos { display: flex; overflow-x: auto;', 'All large photos side by side. The row can be scrolled sideways.'],
            ['  scroll-snap-type: x mandatory;', 'Sideways, and it must **always** stop at a photo.'],
            ['  overscroll-behavior-x: contain; }', 'At the end of the row the browser does not go "one page back".'],
            ['.photos > * { flex: 0 0 100%;', 'Each photo is exactly as wide as the row.'],
            ['  scroll-snap-align: center;', 'The middle of the photo stops in the middle of the row.'],
            ['  scroll-snap-stop: always; }', 'A strong swipe goes only **one** photo further, not three.']
          ] } },
          '`mandatory` always stops at a photo. The other value, `proximity`, only stops if one is near. It fits long texts, in which one also wants to stop in between.',
          { play: { id: 'swipe', title: 'Try it: swipe, and the dots follow', task: 'Take away `scroll-snap-stop: always` and swipe strongly on a phone.', html: "<style>\n  .photos { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; width: 260px; }\n  .photos > div { flex: 0 0 100%; height: 110px; scroll-snap-align: center; scroll-snap-stop: always; display: grid; place-items: center; font-size: 28px; color: white; }\n  .dots button { width: 28px; height: 28px; border-radius: 50%; border: 1px solid #777; background: none; }\n  .dots [aria-current] { background: #0a58ca; }\n</style>\n<div class=\"photos\" id=\"row\" tabindex=\"0\" role=\"region\" aria-label=\"Photos of the pen\">\n  <div style=\"background:#0a58ca\">1</div><div style=\"background:#5c2d91\">2</div><div style=\"background:#146c43\">3</div>\n</div>\n<div class=\"dots\" id=\"dots\"></div>\n<script>\n  const slides = [...row.children];\n  slides.forEach((s, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Photo ' + (i + 1));\n    b.onclick = () => s.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); dots.append(b); });\n  const mark = () => { const at = Math.round(row.scrollLeft / row.clientWidth);\n    [...dots.children].forEach((b, i) => b.toggleAttribute('aria-current', i === at)); };\n  row.addEventListener('scroll', mark); mark();\n</script>" } },
          'How do the dots know which photo is visible? The script asks while scrolling: scrolled distance divided by the width. With an `IntersectionObserver` and `threshold: 0.6` it goes without calculating.',
          'Now loading matters again. In a row, photo 2 lies directly **beside** the visible one. For the browser it is "near", so `loading="lazy"` fetches it early. That is good for the second one. For photo 3 to 6 only load when photo 2 is reached.',
          { table: { title: 'Computer and phone', head: ['', 'Computer', 'Phone'], rows: [
            ['choosing', 'small photos beside it', 'swipe, dots below'],
            ['enlarging', 'click opens a dialog', 'two fingers'],
            ['how is it built?', 'the same HTML. CSS shows the small photos or the row.', 'the same']
          ] } },
          { think: { q: 'With the mouse one cannot swipe. How does one go on there?', a: 'With the small photos or arrows. They call `scrollIntoView` on the right photo, so it is the same row for everybody. And with `tabindex="0"` on the row the arrow keys work too.' } }
        ]
      },
      {
        title: 'Buttons, names and zoom',
        body: [
          { ordered: ['The small photos are **buttons** with the picture inside. The current one has `aria-current="true"`.', 'Each has a useful `alt`: "Pen from the side", not "photo 3".', 'The zoom opens a `<dialog>`. Only then is the file with 2400 pixels loaded.', 'Do not lock pinching with two fingers. Never `user-scalable=no`.'] },
          { code: { label: 'a small photo', lang: 'jsx', src: "<button aria-current={i === shown} onClick={() => choose(i)} onPointerEnter={() => preload(i)} onFocus={() => preload(i)}>\n  <img src={photo.small} alt={photo.alt} width=\"80\" height=\"60\" />\n</button>" } },
          { think: { q: 'The large photo and the small one have the same `alt`. Does a screen reader then read everything twice?', a: 'Yes, but in different roles: once as a button for choosing, once as the picture itself. For the button "Show: pen from the side" is clearer.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A blurred preview', body: [
        'A tiny picture of 20 pixels, enlarged and blurred, can stand in the box until the real one arrives. It shows colours at once. It costs some bytes in the HTML, so only for the large photo.'
      ] },
      { title: 'Different picture cut', body: [
        'If the phone should get a differently cut picture, use `<source media="(width < 700px)">`. This is called art direction. `srcset` with `w` always means the **same** picture.'
      ] },
      { title: 'How do you check it?', body: [
        'In DevTools, Network tab, set the width to 390 and the density to 3. In the console, `$0.currentSrc` shows which file was chosen.'
      ] },
      { title: 'Long storage', body: [
        'Put a sign for the content into the file name (`pen-800.4f2a.avif`), and let it be stored for a year. A new photo has a new name.'
      ] }
    ],
    walk: [
      'The gallery in React. The state distinguishes what is **shown** and what is **wanted**:',
      { code: { label: 'Gallery.jsx', lang: 'jsx', src: "async function loadPhoto(photo) {\n  const image = new Image();\n  image.sizes = '(width < 700px) 100vw, 600px';\n  image.srcset = photo.srcset;\n  image.src = photo.src;\n  await image.decode();            // loaded and turned into pixels\n}\n\nfunction Gallery({ photos, load = loadPhoto }) {\n  const [shown, setShown] = useState(0);\n  const [wanted, setWanted] = useState(0);\n  const latest = useRef(0);\n  const photo = photos[shown];\n\n  async function choose(i) {\n    latest.current = i;\n    setWanted(i);\n    try { await load(photos[i]); } catch { /* the browser then shows the alt text */ }\n    if (latest.current === i) setShown(i);        // only the last choice counts\n  }\n\n  return (\n    <section aria-label=\"Photos\">\n      <div className=\"large\" aria-busy={shown !== wanted}>\n        <img\n          src={photo.src}\n          srcSet={photo.srcset}\n          sizes=\"(width < 700px) 100vw, 600px\"\n          width={800}\n          height={600}\n          alt={photo.alt}\n          fetchPriority={shown === 0 ? 'high' : 'auto'}\n        />\n      </div>\n      <ul>\n        {photos.map((p, i) => (\n          <li key={p.src}>\n            <button\n              aria-label={'Show: ' + p.alt}\n              aria-current={i === wanted}\n              onClick={() => choose(i)}\n            >\n              <img src={p.small} alt=\"\" width={80} height={60} />\n            </button>\n          </li>\n        ))}\n      </ul>\n    </section>\n  );\n}", notes: [
        '**Shown and wanted:** the frame around the small photo changes at once, the large one only when it is ready.',
        '**`latest`** prevents a slow old photo from replacing the newest choice.',
        '**`decode()`** waits until the picture can be drawn without a pause.',
        '**`alt=""` on the small pictures:** the name is already on the button.'
      ] } }
    ],
    mistakes: [
      { wrong: '`srcset` without `sizes`.', right: 'Then the browser assumes the whole window, and loads too much.' },
      { wrong: '`loading="lazy"` on the first photo.', right: 'It is the LCP. Load it with high priority.' },
      { wrong: 'Loading all large photos in advance.', right: 'On pointing, focus or click.' },
      { wrong: 'Simply changing `src`.', right: 'Keep the old photo until the new one has been decoded.' },
      { wrong: 'No width and height.', right: 'Reserve the space, otherwise the text jumps.' },
      { wrong: 'Building swiping with pointer events.', right: '`scroll-snap` can do it without JavaScript, with the right momentum on each device.' }
    ],
    say: [
      'I offer each photo in several widths with srcset, and say with sizes how wide the place is. The browser chooses, because it knows the density of the screen. With picture I offer AVIF and WebP, JPEG for old ones.',
      'The first photo has high priority and is never lazy. The box has a fixed ratio, so nothing jumps, and the photo lies in it with contain.',
      'When somebody chooses another photo, the old one stays until the new one is loaded and decoded. Only the last choice counts. The file for the zoom is loaded only when it is opened.'
    ],
    follow: [
      ['How many widths do you make?', 'Four to six, for example 400, 800, 1200, 1600. More hardly saves anything and fills the storage.'],
      ['Would you use `next/image`?', 'In a Next.js project yes. It creates the sizes and formats. You still have to give a good `sizes`.'],
      ['How do you measure success?', 'LCP and CLS of real visitors, and the transferred bytes for pictures per page.'],
      ['What about a video in the gallery?', 'A still picture first, with a play button. Load the video only after the click.'],
      ['How do you build swiping on the phone?', 'A scrolling row with `scroll-snap-type: x mandatory`. The dots follow the scroll position, and arrows call `scrollIntoView`.']
    ],
    quiz: [
      ['What does `800w` in `srcset` mean?', 'The file is 800 pixels wide.'],
      ['What does `sizes` say?', 'How wide the picture will be on the page.'],
      ['Place 400 pixels, density 2. How wide should the file be?', '800 pixels.'],
      ['Which picture gets `fetchpriority="high"`?', 'Only the large one at the top.'],
      ['How do you prevent jumping?', 'With width and height, or `aspect-ratio`.'],
      ['When is the new photo shown?', 'When it has been loaded and decoded.'],
      ['What does `scroll-snap-stop: always` do?', 'A strong swipe stops at the next photo and does not jump over several.']
    ],
    takeaways: [
      'You offer, the browser chooses.',
      'Never `srcset` without `sizes`.',
      'AVIF first, JPEG last.',
      'First photo: high priority, reserved space.',
      'The old one stays until the new one is ready.'
    ],
    figures: [
      {
        id: 'choose', viewBox: '0 0 360 200', title: 'The browser calculates',
        desc: 'Phone: 390 pixels times 3 is 1170, so the file with 1200. Laptop: 600 pixels times 1 is 600, so the file with 800.',
        caption: 'Width of the place times density, then the next larger file.',
        svg: `${T(8, 18, 'Phone', 'd-bold')}${B(8, 28, 110, 48, 'f-blue', '390 x 3', '= 1170')}${A('M118 52 H150')}${T(8, 112, 'Laptop', 'd-bold')}${B(8, 122, 110, 48, 'f-blue', '600 x 1', '= 600')}${A('M118 146 H150')}${[400, 800, 1200, 1600].map((w, i) => `${B(154 + i * 52, 30, 46, 44, w === 1200 ? 'f-green' : 'f-grey', String(w))}${B(154 + i * 52, 124, 46, 44, w === 800 ? 'f-green' : 'f-grey', String(w))}`).join('')}`
      }
    ],
    steppers: [
      {
        id: 'swap', viewBox: '0 0 360 170', title: 'From photo 1 to photo 3',
        desc: 'Click: frame moves to 3, photo 1 stays. Photo 3 is loading. Ready: photo 3 is shown.',
        svg: frames([[1, 1, 'Photo 1 is shown.', ''], [1, 3, 'A click on photo 3. The frame moves at once, so everybody sees that something is happening. The large photo stays.', 'loading 3 …'], [3, 3, 'Photo 3 is loaded and decoded. Now it is exchanged, without an empty moment.', 'ready']].map(([shown, want, t, note]) => [t, `${B(60, 8, 240, 84, shown === 3 ? 'f-green' : 'f-blue', 'photo ' + shown, note)}${[1, 2, 3, 4].map(i => B(60 + (i - 1) * 62, 108, 54, 44, i === want ? 'f-yellow' : 'f-grey', String(i))).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'What does the browser load?',
        intro: 'Files: 400, 800, 1200, 1600 and 2400 pixels wide. The photo is 600 pixels wide on large windows, otherwise as wide as the window.',
        markup: `<div class="demo-controls"><label>Window <input type="range" class="sz-w" min="320" max="1920" step="10" value="1440"></label><label>Density <select class="sz-d"><option>1</option><option>2</option><option>3</option></select></label><label><input type="checkbox" class="sz-s" checked> sizes is given</label></div><div class="demo-stage"><p>Calculation: <b class="sz-c"></b></p><p>File: <b class="sz-f"></b></p></div><p class="demo-readout sz-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), F = [400, 800, 1200, 1600, 2400];
          function draw() { const w = +$('.sz-w').value, d = +$('.sz-d').value, s = $('.sz-s').checked, real = w < 700 ? w : 600, p = s ? real : w, pick = x => F.find(f => f >= x * d) || 2400, f = pick(p), best = pick(real); $('.sz-c').textContent = p + ' x ' + d + ' = ' + p * d; $('.sz-f').textContent = f + ' pixels wide'; G.put($('.sz-r'), 'Window ' + w + ' px. ' + (f > best ? 'Too large: ' + best + ' would be enough. About ' + Math.round((f / best) ** 2 * 10) / 10 + ' times as many pixels.' : 'The right file.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Take the tick away from "sizes" and look at a laptop.'
      },
      {
        title: 'Flash or no flash',
        intro: 'Loading takes 0.8 seconds here. Choose photos, also two quickly one after the other.',
        markup: `<div class="demo-controls"><label>Way <select class="fl-w"><option value="s">change src at once</option><option value="k">keep the old one until it is ready</option></select></label></div><div class="demo-stage"><div class="fl-p"></div><div class="fl-b"></div></div><p class="demo-readout fl-r" aria-live="polite"></p>`,
        css: `.fl-p{height:110px;border-radius:8px;display:grid;place-items:center;font-size:22px;color:#111;background:var(--line)}.fl-b{display:flex;gap:6px;margin-top:8px}.fl-b button[aria-current=true]{outline:3px solid var(--accent)}`,
        js(root, G) {
          const $ = s => root.querySelector(s), C = ['#a9cdf5', '#f5d0a9', '#b9e5b0', '#e3bdf0']; let want = 0;
          const b = C.map((_, i) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = 'Photo ' + (i + 1); x.addEventListener('click', () => choose(i)); $('.fl-b').append(x); return x; });
          function show(i) { $('.fl-p').textContent = i === null ? '' : 'Photo ' + (i + 1); $('.fl-p').style.background = i === null ? '' : C[i]; }
          function choose(i) { want = i; b.forEach((x, k) => x.setAttribute('aria-current', k === i)); const keep = $('.fl-w').value === 'k'; if (!keep) show(null); G.put($('.fl-r'), keep ? 'Photo ' + (i + 1) + ' is loading, the old one stays.' : 'The box is empty.'); setTimeout(() => { if (want === i) { show(i); G.put($('.fl-r'), 'Photo ' + (i + 1) + ' is there.'); } }, 800); }
          show(0); b.forEach((x, k) => x.setAttribute('aria-current', k === 0)); G.put($('.fl-r'), 'Press another photo.');
        },
        read: 'The empty box feels slower, although the time is the same.'
      }
    ],
    prereqs: [['performance-basics', 'LCP and CLS'], ['image-carousel', 'several pictures at one place'], ['fix-fetch-race', 'why only the last choice may count']],
    related: ['image-carousel', 'performance-basics', 'core-web-vitals-lcp-inp-cls', 'mfe-cut-lcp-pdp', 'feed', 'design-photo-sharing'],
    staff: [
      'Design the upload as well: turn, check, remove the location, store the size.',
      'Offer a cap at density 2 for the stage, and look at it on a real phone.',
      'Cut the LCP into its four parts before you change anything.',
      'Use the same few widths in the whole shop, or the CDN is always cold.'
    ],
    sources: [
      ['MDN: Responsive images', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images'],
      ['HTML Standard: Images', 'https://html.spec.whatwg.org/multipage/images.html'],
      ['web.dev: Optimise Largest Contentful Paint', 'https://web.dev/articles/optimize-lcp'],
      ['web.dev: Optimise Cumulative Layout Shift', 'https://web.dev/articles/optimize-cls'],
      ['MDN: HTMLImageElement.decode()', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/decode'],
      ['MDN: object-fit', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/object-fit'],
      ['sharp: image processing for Node.js', 'https://sharp.pixelplumbing.com/']
    ],
    portal: {
      good: ['The page describes, the browser chooses: `srcset` widths plus honest `sizes` (missing means the whole window), `<picture>` with AVIF, WebP, JPEG. First photo with `fetchpriority="high"`, never lazy; box with `aspect-ratio`.', 'Two values: shown and wanted. The old photo stays until the wanted one is decoded, the last choice wins, load on pointing or focus, the zoom file only when it is opened.'],
      code: { lang: 'jsx', tags: ['performance', 'html', 'state'], src: "async function choose(i) {\n  latest.current = i;\n  setWanted(i);                              // the frame moves at once\n  const image = new Image();\n  image.sizes = sizes;                       // before srcset\n  image.srcset = photos[i].srcset;\n  try { await image.decode(); } catch {}     // loaded and ready to draw\n  if (latest.current === i) setShown(i);     // only the last choice counts\n}" }
    }
  });
})();
