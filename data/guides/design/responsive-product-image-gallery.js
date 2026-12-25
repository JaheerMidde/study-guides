(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  const names = ['side', 'seat', 'stitching', 'stamp'];
  // One stepper frame: the stage, four small photos, what is loaded, a remark.
  const fr = (what, shown, wanted, open, ready, note, zoom) => `${T(12, 20, what, 'd-warn')}${B(12, 34, 230, 110, zoom ? 'f-yellow' : 'f-green', [shown, 'd-bold'], [zoom || 'on the stage', S])}
    ${names.map((n, i) => B(12 + i * 59, 154, 53, 34, wanted === n ? 'f-blue' : 'f-grey', [n.slice(0, 6), 'd-small'])).join('')}
    ${T(280, 52, 'asked for', 'd-dim')}${names.map((n, i) => B(280 + i * 106, 62, 98, 32, open.includes(n) ? 'f-blue' : 'f-none d-dash', [open.includes(n) ? n : 'not yet', 'd-small'])).join('')}
    ${T(280, 118, 'ready to show', 'd-dim')}${names.map((n, i) => B(280 + i * 106, 128, 98, 32, ready.includes(n) ? 'f-green' : 'f-none d-dash', [ready.includes(n) ? n : 'no', 'd-small'])).join('')}${T(280, 186, note)}`;

  registerGuide('responsive-product-image-gallery', {
    schema: 2,
    id: 'responsive-product-image-gallery', track: 'design', order: 13, level: 'Medium',
    title: 'Design a responsive, fast product image gallery (srcset, sizes, formats, CLS)',
    concepts: ['performance', 'html', 'css', 'accessibility'],
    verified: '2026-12-25',
    goal: '"The Tack Room" sells used saddles. Buyers want to see the leather and the stitching closely before they pay 900 euros. So the shop put its best photos on the page, and now the page is slow, the text jumps, and between two photos there is a white flash. By the end of this guide you will be able to design a gallery that sends each device the right file, keeps the place free, shows the first photo early, changes without a flash, and loads the really large photo only for the zoom.',
    question: ['Design a responsive, fast product image gallery.'],
    ask: [
      'A page shows one **large photo**, six small ones and a zoom. Which files do you make, and who chooses among them?',
      'What do **`srcset`** and **`sizes`** say, and what happens if `sizes` is missing?',
      'How do you make the first photo **quick**, and how do you keep the text from **jumping**?',
      'What happens on the screen between a press on a small photo and the moment the large one is there?'
    ],
    plain: 'The first photo is there quickly, also on a phone. Nothing jumps while the page loads. If you choose another photo, the old one stays until the new one is ready. If you want to see the stitching, you press the photo and get a much larger one.',
    expects: [
      'That you say who **decides**: the page offers files and describes the place, the browser chooses.',
      'That `sizes` describes **your layout**, and that you know the result when it is wrong.',
      'That the first photo is in the HTML, has priority and is **not lazy**.',
      'That the place is kept free by CSS, also for photos of different shapes.',
      'That you think about the **change** between photos: no flash, and the last choice wins.'
    ],
    words: [
      ['Stage', 'Our word for the place of the large photo.'],
      ['`srcset`', 'A list of files with the same picture, and how wide each one is.'],
      ['`sizes`', 'How wide the picture will be on the page, for each width of the window.'],
      ['Width descriptor', 'The `800w` in `srcset`: this file is 800 pixels wide.'],
      ['Density', 'How many real pixels stand behind one CSS pixel. 2 or 3 on phones.'],
      ['`<picture>`', 'A frame around `<img>` that offers other formats or other pictures.'],
      ['AVIF, WebP', 'Newer formats for pictures. The same photo with fewer bytes than JPEG.'],
      ['Preload scanner', 'A part of the browser that finds files in the HTML before the page is built.'],
      ['LCP', 'Largest Contentful Paint. Here it is nearly always the first photo.'],
      ['CLS', 'Cumulative Layout Shift: how much things jump while the page loads.'],
      ['`fetchpriority`', 'A hint that this file is more important than others of its kind.'],
      ['Decode', 'To turn a compressed file into pixels. This takes time after the download.'],
      ['`object-fit`', 'CSS that says how a picture fills its box: `contain` shows all of it, `cover` cuts.'],
      ['Image CDN', 'A service that makes sizes and formats from one original, by the address.']
    ],
    prereqs: [
      ['performance-basics', 'LCP, CLS, and why the largest thing counts'],
      ['image-carousel', 'moving slides with a finger; here the photos stand still'],
      ['core-web-vitals-lcp-inp-cls', 'how these numbers are measured']
    ],
    analogy: {
      title: 'leather from the tannery',
      paras: [
        'Bram, the saddler, orders leather by telephone. The tannery has the same leather in five sizes on the shelf. Bram does not say "send me number three". Bram says: "The piece on my bench is **so wide**." The person at the tannery looks at the shelf and takes the smallest one that is large enough. If Bram forgets to say the width, they send a skin for the whole bench, to be safe. It is heavy and expensive, and Bram cuts most of it away.',
        'Before the leather comes, Bram draws its **place with chalk** on the bench. The tools are laid around it, and nothing has to be moved later. The old piece stays on the saddle until the new one is on the bench, because nobody wants to see a bare saddle. And the largest skin, with every pore, is fetched only for a customer who asks: "Can I look at it closely?"'
      ]
    },
    figures: [
      {
        id: 'choice', viewBox: '0 0 720 226', title: 'The page describes, the browser chooses',
        desc: 'The page says two things: the shelf, srcset with files of 400, 800, 1200 and 1600 pixels, and the place, sizes with 647 pixels on a wide window. The browser knows the window, the density and the network. It calculates 647 times 1 on a laptop and takes 800, 358 times 3 on a phone and takes 1200.',
        caption: '`srcset` is the shelf, `sizes` is the width of the place. The browser adds what only it knows.',
        svg: `${T(12, 24, 'the page says', 'd-dim')}${B(12, 36, 220, 54, 'f-blue', ['srcset: the shelf', 'd-text'], ['400w, 800w, 1200w, 1600w', M])}${B(12, 106, 220, 54, 'f-blue', ['sizes: the place', 'd-text'], ['… 647px', M])}${A('M234 63 L286 92')}${A('M234 133 L286 108')}
          ${T(290, 48, 'the browser knows', 'd-dim')}${B(290, 60, 160, 80, 'f-yellow', ['window', S], ['density', S], ['formats, network', S])}${A('M452 86 L496 62', '-good')}${A('M452 114 L496 142', '-good')}
          ${B(500, 32, 208, 62, 'f-green', ['laptop: 647 x 1 = 647', M], ['takes 800w', 'd-bold'])}${B(500, 112, 208, 62, 'f-green', ['phone: 358 x 3 = 1074', M], ['takes 1200w', 'd-bold'])}${T(360, 212, 'The choice is made while the HTML is read, before the CSS is there.', 'd-dim d-mid')}`
      },
      {
        id: 'missing', viewBox: '0 0 720 214', title: 'What it costs to leave out sizes',
        desc: 'Bars for a laptop with a window of 1440 pixels. With sizes the browser takes 800 pixels, 31 kilobytes. Without sizes it believes the photo is as wide as the window, needs 1440 pixels and takes 1600, 94 kilobytes. On a phone, the photo is nearly as wide as the window, and both choose the same file.',
        caption: 'Without `sizes` the browser assumes **the whole window**. On the phone nobody notices it, on the laptop the file is three times as heavy.',
        svg: `${T(12, 30, 'laptop, 1440 px', 'd-bold')}${T(12, 64, 'with sizes')}${B(170, 44, 150, 30, 'f-green', ['800w, 31 KB', M])}${T(12, 104, 'without')}${B(170, 84, 455, 30, 'f-red', ['1600w, 94 KB', M])}
          ${T(12, 152, 'phone, 390 px x 3', 'd-bold')}${T(12, 192, 'with, without')}${B(170, 172, 290, 30, 'f-grey', ['1200w, 60 KB, both times', M])}`
      },
      {
        id: 'formats', viewBox: '0 0 720 236', title: 'One photo, three formats',
        desc: 'Measured file sizes of the same photo at 800 pixels: JPEG 56 kilobytes, WebP 45, AVIF 31. At 1600 pixels: JPEG 177, WebP 125, AVIF 94.',
        caption: 'Measured with sharp 0.35.6: one photo of a saw in a workshop, quality 75 for JPEG and WebP, 50 for AVIF. **Your photos will differ**, the order rarely does.',
        svg: `${[['800 px', [['JPEG', 56, 'f-red'], ['WebP', 45, 'f-yellow'], ['AVIF', 31, 'f-green']], 12], ['1600 px', [['JPEG', 177, 'f-red'], ['WebP', 125, 'f-yellow'], ['AVIF', 94, 'f-green']], 126]].map(([t, rows, y]) => `${T(12, y + 54, t, 'd-bold')}${rows.map(([n, kb, f], i) => `${T(104, y + 22 + i * 32, n)}${B(160, y + 4 + i * 32, kb * 2.6, 26, f)}${T(172 + kb * 2.6, y + 22 + i * 32, kb + ' KB', M)}`).join('')}`).join('')}`
      },
      {
        id: 'order', viewBox: '0 0 720 224', title: 'What is loaded, and when',
        desc: 'A time line. First, with the HTML: photo 1 with high priority. At the same time the small photos, about four kilobytes each. After pointing at a small photo or giving it focus: its large version. On a press on the stage: the file with 2400 pixels, 217 kilobytes.',
        caption: 'Five photos are **not** loaded until somebody shows interest. Many visitors look at one or two.',
        svg: `${L('M150 200 H700')}${[['photo 1', 150, 150, 'f-green', '31 KB, high priority', 12], ['six small ones', 190, 150, 'f-grey', '4 KB each', 56], ['photo 3', 400, 130, 'f-blue', 'pointed at, or focus', 100], ['zoom', 580, 120, 'f-yellow', '217 KB, on a press', 144]].map(([t, x, w, f, s, y]) => `${T(12, y + 23, t, 'd-bold')}${B(x, y, w, 34, f, [s, 'd-small'])}`).join('')}${T(150, 218, 'the page opens', S)}${T(700, 218, 'time', S + ' d-end')}`
      },
      {
        id: 'place', viewBox: '0 0 720 210', title: 'The chalk on the bench',
        desc: 'Left: without a reserved place, the price and the button stand at the top, and jump down when the photo arrives. Right: the stage has aspect ratio 5 to 4 from the beginning, the price stays where it is. A wide photo and a tall one both fit into the same stage with object-fit contain.',
        caption: 'The **stage** has the shape, not the photo. So photos of any shape can come, and nothing moves.',
        svg: `${T(12, 22, 'no place kept', 'd-bad')}${B(12, 34, 130, 30, 'f-grey', ['price, Buy', 'd-small'])}${A('M152 90 H186')}${B(196, 34, 130, 104, 'f-yellow', ['photo', 'd-text'])}${B(196, 146, 130, 30, 'f-red', ['price, Buy', 'd-small'])}${T(12, 200, 'the finger hits the wrong thing', 'd-dim')}
          ${T(382, 22, 'the stage is 5 to 4', 'd-good')}${B(382, 34, 130, 104, 'f-none d-dash')}${B(382, 58, 130, 56, 'f-yellow', ['wide', 'd-small'])}${B(560, 34, 130, 104, 'f-none d-dash')}${B(594, 34, 62, 104, 'f-yellow', ['tall', 'd-small'])}${B(382, 146, 130, 30, 'f-green', ['price, Buy', 'd-small'])}${B(560, 146, 130, 30, 'f-green', ['price, Buy', 'd-small'])}${T(382, 200, 'always at the same place', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'change', viewBox: '0 0 720 202', title: 'From the side to the stitching',
      desc: 'Seven frames with the stage, four small photos, what has been asked for and what is ready. The first photo is shown, pointing at the seat loads it, choosing it shows it at once, choosing stamp and then stitching quickly keeps the seat on the stage, stamp arrives and is not shown, stitching arrives and is shown, and the zoom loads the largest file.',
      svg: `<g class="step-frame" data-caption="Step 1: the page is open. Only the first photo was asked for. The others are not yet on the way.">${fr('the page opens', 'side', 'side', ['side'], ['side'], 'One large photo, and four small ones.')}</g>
        <g class="step-frame" data-caption="Step 2: the pointer comes to the small photo of the seat. Its large version is loaded quietly. The stage does not change.">${fr('points at "seat"', 'side', 'side', ['side', 'seat'], ['side', 'seat'], 'Warm, but nobody has chosen it.')}</g>
        <g class="step-frame" data-caption="Step 3: a press. The seat is ready already, so it is shown at once.">${fr('chooses "seat"', 'seat', 'seat', ['side', 'seat'], ['side', 'seat'], 'No waiting: it was ready.')}</g>
        <g class="step-frame" data-caption="Step 4: two quick presses, first stamp, then stitching. Both are loaded. The seat stays on the stage, so there is no white flash.">${fr('chooses "stamp", then "stitching"', 'seat', 'stitching', ['side', 'seat', 'stitching', 'stamp'], ['side', 'seat'], 'The old photo stays. Wanted: stitching.')}</g>
        <g class="step-frame" data-caption="Step 5: the stamp arrives first. It is remembered as ready, but it is not what is wanted now. The stage does not change.">${fr('"stamp" arrives first', 'seat', 'stitching', ['side', 'seat', 'stitching', 'stamp'], ['side', 'seat', 'stamp'], 'Ready, but not wanted: not shown.')}</g>
        <g class="step-frame" data-caption="Step 6: the stitching has arrived and has been decoded. Now it takes the place of the seat, in one step.">${fr('"stitching" is ready', 'stitching', 'stitching', ['side', 'seat', 'stitching', 'stamp'], ['side', 'seat', 'stitching', 'stamp'], 'Wanted and ready: shown.')}</g>
        <g class="step-frame" data-caption="Step 7: a press on the stage opens the large view. Only now the file with 2400 pixels is loaded.">${fr('presses the large photo', 'stitching', 'stitching', ['side', 'seat', 'stitching', 'stamp'], ['side', 'seat', 'stitching', 'stamp'], 'For most visitors, this file never loads.', 'zoom, 2400 px')}</g>`
    }],
    bigPicture: [
      'A gallery looks like a job for a component. In fact it is mostly a job for **HTML**. The browser knows how large the window is, how fine the screen is, which formats it can read, and often how good the network is. JavaScript would have to find all of this out, and it would be late.',
      { figure: 'choice' },
      'So the design has two halves. The first one is a good **description**: files, place, formats, shape, priority. It works without JavaScript. The second one is small: what happens when somebody chooses another photo.',
      'The guide "Image Carousel" is about moving slides, with a clock and a finger. Here nothing moves by itself. The questions are bytes, time and place.'
    ],
    stepsIntro: [
      'We follow a page with a used saddle: six photos, some wide and some tall, a price and a button next to them.'
    ],
    steps: [
      {
        title: 'ask what the photos are for',
        body: [
          'Before the files, the questions. "How large is the photo on the page, on a phone and on a wide screen?" "How many photos, and do they have the same shape?" (Six; a side view is wide, a girth strap is tall.) "Who makes them, and in which size?" (Bram, with a phone, 4,000 pixels.) "Is there an image CDN?" "How closely do buyers look?"',
          'The last one matters here. For a T-shirt, a zoom is nice. For used leather, it is the reason to buy. So the largest file is needed, but not at the beginning.',
          'Then a budget. "On a phone with a slow network, the first photo is there in 2.5 seconds, and the page loads less than 150 KB of pictures before anybody touches it." With a number like this, all later decisions become easy to defend.'
        ]
      },
      {
        title: 'put the sizes on the shelf',
        body: [
          'From one original we make 400, 800, 1200 and 1600 pixels for the stage, 80 and 160 for the small photos, and 2400 for the zoom. More steps save little. A step is useful when the next file is noticeably heavier, and here each one is one and a half times to three times the one before.',
          { figure: 'formats' },
          'Three formats make it lighter still. AVIF works in all current browsers since January 2024, WebP since September 2020. In `<picture>`, the browser takes the **first** `<source>` whose type it knows, so AVIF stands first, then WebP, and the `<img>` with JPEG is for everything else, also for programs that show a preview of a link.',
          'Nobody makes these files by hand. An image CDN makes them from the address, `/saddle-12/800.avif`, and keeps them. Some look at the `Accept` header of the browser and send the best format under **one** address. Then `<picture>` is not needed, but the cache must know about it with `Vary: Accept`, or a browser gets a file that it cannot read.'
        ]
      },
      {
        title: 'say how wide the place is',
        body: [
          'The browser looks for pictures while it reads the HTML, before the CSS has arrived. This is good, because the first photo starts early. But then it cannot know how wide the photo will be. `sizes` tells it.',
          { figure: 'missing' },
          'If `sizes` is missing, the browser believes that the photo is as wide as the window. On the phone this is nearly right. On a laptop, where the photo takes half of the page, it takes a file with four times as many pixels as the right one. Developers often look at the phone view, so this mistake can live for years.',
          '`sizes` is a **copy of the layout** in another language. Copies grow apart. So we keep it in one constant beside the CSS, and a test compares both for each window width from 320 to 2,000 pixels. When somebody changes the columns, the test fails. For lazy pictures there is `sizes="auto"`, which asks the layout itself; in December 2026 it does not work in all current browsers yet, and never for the first photo, because that one must not wait for the layout.',
          'One more thing: the browser is **free** to choose. If you test with a warm cache, you may see a larger file than calculated, because it was there already. Test with an empty cache.'
        ]
      },
      {
        title: 'draw the place with chalk',
        body: [
          { figure: 'place' },
          'The photo needs time, and the text is there at once. Without a kept place, the text stands at the top and jumps down. `width` and `height` on the `<img>` tell the browser the shape before the file arrives. This is enough for a picture in a text.',
          'A gallery needs a bit more, because the next photo may have another shape. If the stage took the shape of each photo, the price would jump at each choice. So the **stage** has a fixed shape, `aspect-ratio: 5 / 4`, and the photo is laid into it.',
          'With `object-fit: contain` the whole photo is visible, with a quiet colour beside it. `cover` would fill the stage and cut off what does not fit, and a buyer who does not see the end of the girth strap asks, or leaves. For the small photos `cover` is right, because they are only signs.'
        ]
      },
      {
        title: 'let the first photo go first',
        body: [
          { figure: 'order' },
          'On this page the first photo **is** the LCP. Three things make it early. It is in the HTML that the server sends, and not added by a component later. It has `fetchpriority="high"`, because pictures normally begin with a low priority until the browser knows that they are visible. And it has **no** `loading="lazy"`, which would tell the browser to wait for the layout.',
          'The other five large photos are not in the HTML at all. `loading="lazy"` would not hold them back here: they lie on the same stage and not further down. So we decide it ourselves, in the next step.',
          'The six small photos need about 4 KB each at 160 pixels, 23 KB together. Give them their own small files. Many shops put the large files into 80-pixel boxes, and then the row of small photos is heavier than the stage.'
        ]
      },
      {
        title: 'change without a flash',
        body: [
          { stepper: 'change' },
          'The simplest code changes the `src`. Then the stage may be empty until the new file is there. With a slow network this looks broken. The better rule: **the old photo stays until the new one is ready.**',
          'We keep four small things: which photo is shown, which one is wanted, which ones were asked for, and which ones are ready. When a photo becomes ready, it is shown only if it is still the wanted one. So a slow photo that was chosen earlier can never push away the last choice.',
          '"Ready" is more than loaded. A photo must be **decoded**, and for a large one this can take some milliseconds in which the page stands still. `img.decode()` does this beforehand and tells us when it is finished.',
          'And we can win time. Between pointing at a small photo and pressing it, there is often a fifth of a second or more. So pointing, or focus with the keyboard, starts the loading. On a phone nobody points, so there the wait is a little longer, and the old photo with "loading" is an honest answer.'
        ]
      },
      {
        title: 'look closely, and serve everybody',
        body: [
          'A press on the stage opens a `<dialog>` with the file of 2,400 pixels, 217 KB as WebP in our measurement. The picture is put into the page only when the dialog opens. The browser gives us the rest: focus goes into the dialog, Escape closes it, and focus comes back to the photo.',
          'The stage is a real button, and each small photo is a real button with a name: "Show photo 3: the stitching under the flap". The chosen one has `aria-current`. The pictures inside have an empty `alt`, or everything would be read twice. We do not need special arrow keys. Six buttons are quick to walk through with Tab, and nobody has to learn anything.',
          'The `alt` text of the large photo belongs to the product, not to the design. "Photo 3" helps nobody. "Two loose stitches at the left girth strap" sells a used saddle honestly. Give the person who uploads the photo a field for it, and an example beside it.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'And if JavaScript does not arrive?' },
      'The first photo is there, with the right file and the right place. The small ones are there, but pressing them does nothing. If this matters, make each small photo a **link** to its large file. Then it works without JavaScript, and with JavaScript the press is caught and changes the stage.',
      { h3: 'Which files, for which device?' },
      { table: { title: 'What the browser needs, from our layout', head: ['Device', 'Place × density', 'File', 'Without `sizes`'], rows: [['phone, 390 px', '358 × 3 = 1,074', '1200, 60 KB', '1200, 60 KB'], ['small phone, 360 px', '328 × 2 = 656', '800, 31 KB', '800, 31 KB'], ['tablet, 820 px', '394 × 2 = 788', '800, 31 KB', '1600, 94 KB'], ['laptop, 1,440 px', '647 × 1 = 647', '800, 31 KB', '1600, 94 KB']], note: 'Calculated with "the smallest file that is large enough". Browsers may choose a little differently.' } }
    ],
    staffIntro: 'A senior answer adds four things: who feeds the pictures in, how fine is fine enough, the numbers from the field, and the cost of the cache.',
    staffPoints: [
      { title: 'The best code cannot repair a bad upload', body: [
        'Bram uploads what the phone makes: 4,000 pixels, 6 MB, turned on its side, with the place where it was taken written inside the file. The upload must check the smallest size, turn the photo, **remove the location**, and make the first files at once, so that the first customer does not wait for them. It also stores width, height and a colour for the place. All of this is part of the design, although it is not on the page.'
      ] },
      { title: 'Three real pixels for one is rarely worth it', body: [
        'A phone with density 3 asks for 1,074 pixels. Most people cannot see the difference between 2 and 3 on a small screen, but the file is nearly twice as heavy: 60 instead of 31 KB. Some teams cap it. With `<picture>` and a media query, or with a CDN that knows the density, a phone gets at most density 2.',
        { callout: { kind: 'staff', paras: ['Say it as an offer, not as a rule: "I would cap at 2 on the stage, look at it with Bram on a real phone, and keep the full file for the zoom."'] } }
      ] },
      { title: 'Measure the photo of the visitors', body: [
        'The LCP can be cut into four parts: until the HTML comes, until the file is asked for, the download, and until it is painted. The parts tell you what to do. A long second part means that the photo was found late. A long third part means that the file is too heavy. Collect this from real visits, by device, because your laptop has neither the phone\'s network nor its processor.'
      ] },
      { title: 'Each file is a cache entry', body: [
        'Seven widths and three formats are up to 21 files for each photo. With 5,000 saddles and six photos, that is 630,000 files, and many of them are asked for once in a month. Then the CDN has to make them anew, and the visitor waits. So keep the list short, use the **same** widths everywhere in the shop, and put a version into the address, so that files can be kept for a year.'
      ] }
    ],
    walks: [
      { label: 'photo.js: the shelf and the place', lang: 'js',
        code: `// photo.js: one place that knows the layout and the files
export const WIDTHS = [400, 800, 1200, 1600];     // for the stage; 2400 is only for the zoom
const SHOP = 'https://img.tack.example';

export const file = (id, width, format) => \`\${SHOP}/\${id}/\${width}.\${format}\`;
export const srcset = (id, format, widths = WIDTHS) => widths.map(width => \`\${file(id, width, format)} \${width}w\`).join(', ');

// The same rules as in gallery.css. Whoever changes one changes the other.
export const SIZES = '(max-width: 719px) calc(100vw - 32px), (max-width: 1279px) calc(55vw - 57px), 647px';

export function stageWidth(viewport) {            // what the CSS makes of it, for the test
  if (viewport < 720) return viewport - 32;       // one column, 16 px on each side
  const inner = Math.min(viewport, 1280) - 64;    // two columns, at most 1280 px wide
  return (inner - 40) * 0.55;                     // 40 px between them, 55% for the photos
}`,
        notes: [
          '`stageWidth` is not used by the page. It exists for the test, so that the layout is written down a second time in numbers.',
          'The last value in `sizes` has no condition. It counts when no other line fits.'
        ] },
      { label: 'gallery.css: the layout that sizes describes', lang: 'css',
        code: `/* gallery.css: the numbers here are the numbers in SIZES */
.product { max-width: 1280px; margin-inline: auto; padding-inline: 16px; }
.stage { display: block; width: 100%; aspect-ratio: 5 / 4; padding: 0; border: 0; background: #f3efe8; }
.stage img { display: block; width: 100%; height: 100%; object-fit: contain; }   /* the whole saddle, never cut */
.stage picture:not([hidden]) { display: contents; }
.thumbs { display: flex; gap: 8px; padding: 0; list-style: none; overflow-x: auto; }
.thumbs img { display: block; width: 80px; height: 80px; object-fit: cover; }
.thumbs [aria-current] { outline: 3px solid #7c4a1e; outline-offset: 2px; }

@media (min-width: 720px) {
  .product { display: grid; grid-template-columns: 55fr 45fr; gap: 40px; padding-inline: 32px; }
}`,
        notes: [
          '`55fr 45fr` after a gap of 40 pixels gives the 647 pixels for windows from 1,280 on: (1,216 − 40) × 0.55.',
          'The colour of the stage is close to the background of the photos. So the empty stripes beside a tall photo do not look like a mistake.'
        ] },
      { label: 'gallery.js: shown, wanted, open, ready', lang: 'js',
        code: `// gallery.js: which photo is shown, which one is wanted, which ones are there
export const START = { shown: 0, wanted: 0, open: [0], ready: [0] };
const add = (list, i) => (list.includes(i) ? list : [...list, i]);

export function gallery(old, { type, i }) {
  switch (type) {
    case 'warm': return { ...old, open: add(old.open, i) };                       // load it, change nothing
    case 'choose': return { ...old, open: add(old.open, i), wanted: i, shown: old.ready.includes(i) ? i : old.shown };
    case 'ready': return { ...old, ready: add(old.ready, i), shown: old.wanted === i ? i : old.shown };
    default: throw new Error(\`Unknown action: \${type}\`);
  }
}`,
        notes: [
          'The first photo counts as ready from the start. It comes with the HTML, and its `load` event may have happened before React was there to hear it.',
          'There is no timer and no counter for requests. "Is it still the wanted one?" is the whole protection against late photos.'
        ] },
      { label: 'Gallery.jsx: description, choice and zoom', lang: 'jsx',
        code: `// Gallery.jsx
import { useReducer, useRef, useState } from 'react';
import { START, gallery } from './gallery.js';
import { SIZES, file, srcset } from './photo.js';

function Photo({ photo, first, hidden, onReady }) {
  const done = event => (event.currentTarget.decode?.() ?? Promise.resolve()).catch(() => {}).then(onReady);
  return (
    <picture hidden={hidden}>
      <source type="image/avif" srcSet={srcset(photo.id, 'avif')} sizes={SIZES} />
      <source type="image/webp" srcSet={srcset(photo.id, 'webp')} sizes={SIZES} />
      <img src={file(photo.id, 800, 'jpg')} srcSet={srcset(photo.id, 'jpg')} sizes={SIZES}
        width={photo.width} height={photo.height} alt={photo.alt}
        fetchPriority={first ? 'high' : undefined} onLoad={done} onError={onReady} />
    </picture>
  );
}

export function Gallery({ name, photos }) {
  const [state, send] = useReducer(gallery, START);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef(null);
  const now = photos[state.shown], text = \`Photo \${state.shown + 1} of \${photos.length}\`;

  return (
    <section className="gallery" aria-label={\`Photos of \${name}\`}>
      <button type="button" className="stage" aria-describedby="zoom-hint"
        onClick={() => { setZoomed(true); dialog.current.showModal(); }}>
        {state.open.map(i => (
          <Photo key={photos[i].id} photo={photos[i]} first={i === 0} hidden={i !== state.shown} onReady={() => send({ type: 'ready', i })} />
        ))}
      </button>
      <p id="zoom-hint">Press the photo to see it larger.</p>
      <p role="status">{text}{state.wanted !== state.shown && ', loading the next one'}</p>

      <ul className="thumbs">
        {photos.map((photo, i) => (
          <li key={photo.id}>
            <button type="button" aria-label={\`Show photo \${i + 1}: \${photo.alt}\`} aria-current={i === state.wanted || undefined}
              onPointerEnter={() => send({ type: 'warm', i })} onFocus={() => send({ type: 'warm', i })} onClick={() => send({ type: 'choose', i })}>
              <img src={file(photo.id, 80, 'webp')} srcSet={\`\${file(photo.id, 160, 'webp')} 2x\`} width="80" height="80" alt="" />
            </button>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} aria-label={\`\${name}, large photo\`} onClose={() => setZoomed(false)}>
        <form method="dialog"><button>Close</button></form>
        {zoomed && <img src={file(now.id, 2400, 'webp')} width={now.width} height={now.height} alt={now.alt} />}
      </dialog>
    </section>
  );
}`,
        notes: [
          'A photo that was opened stays in the page, but hidden. Going back to it costs nothing.',
          'A new photo is loaded by the same `<picture>` that shows it later. With `new Image()` in JavaScript you could load the JPEG first, and then the page would take the AVIF, and both would be downloaded.',
          'A file that cannot be loaded counts as ready too. The browser then shows its `alt` text, and the gallery is not stuck.'
        ] },
      { label: 'devices.mjs: what sizes is worth', lang: 'js',
        code: `// devices.mjs: what "sizes" is worth. KB measured with sizes.mjs, AVIF, quality 50
import { WIDTHS, stageWidth } from './photo.js';
const KB = { 400: 10, 800: 31, 1200: 60, 1600: 94 };
const pick = pixels => WIDTHS.find(width => width >= pixels) ?? WIDTHS.at(-1);

for (const [name, viewport, density] of [['phone', 390, 3], ['small phone', 360, 2], ['tablet', 820, 2], ['laptop', 1440, 1], ['large screen', 1920, 1]]) {
  const slot = Math.round(stageWidth(viewport));
  const right = pick(slot * density), without = pick(viewport * density);
  console.log(\`\${name.padEnd(13)} place \${slot} px x \${density} = \${slot * density}: \${right} (\${KB[right]} KB), without sizes \${without} (\${KB[without]} KB)\`);
}`,
        notes: [
          'One of the five lines it printed: `laptop        place 647 px x 1 = 647: 800 (31 KB), without sizes 1600 (94 KB)`.',
          'The small file sizes come from one photo. Put in the numbers of your own photos before you argue with them.'
        ] },
      { label: 'gallery.test.jsx: layout, HTML, order and zoom', lang: 'jsx',
        code: `// gallery.test.jsx
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { beforeAll, describe, expect, test } from 'vitest';
import { Gallery } from './Gallery.jsx';
import { SIZES, stageWidth } from './photo.js';

const photos = ['side', 'seat', 'stitching', 'stamp'].map(id => ({ id, width: 2500, height: 2000, alt: \`The \${id}\` }));
const tick = () => act(() => new Promise(done => setTimeout(done)));
const thumb = i => screen.getByRole('button', { name: new RegExp(\`Show photo \${i}:\`) });
const stage = () => document.querySelector('.stage');
const visible = () => [...stage().querySelectorAll('picture:not([hidden]) img')].map(img => img.alt);
const loaded = async name => { fireEvent.load(stage().querySelector(\`img[alt="The \${name}"]\`)); await tick(); };

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };    // not every jsdom has it
});

test('sizes tells the truth about the layout, from 320 to 2000 px', () => {
  const parts = SIZES.split(', ').map(part => part.match(/^(?:\\(max-width: (\\d+)px\\) )?(?:calc\\((\\d+)vw - (\\d+)px\\)|(\\d+)px)$/));
  const said = viewport => {
    const [, , vw, minus, px] = parts.find(([, max]) => !max || viewport <= Number(max));
    return px ? Number(px) : viewport * vw / 100 - minus;
  };
  for (let viewport = 320; viewport <= 2000; viewport++) expect(Math.abs(said(viewport) - stageWidth(viewport))).toBeLessThan(1);
});

test('the HTML of the server has one large photo, with priority, size and no lazy', () => {
  const page = document.createElement('div');
  page.innerHTML = renderToString(<Gallery name="Saddle 12" photos={photos} />);
  const large = page.querySelectorAll('.stage img');
  expect(large).toHaveLength(1);
  expect(large[0].getAttribute('fetchpriority')).toBe('high');
  expect(large[0].hasAttribute('loading')).toBe(false);
  expect([large[0].getAttribute('width'), large[0].getAttribute('height')]).toEqual(['2500', '2000']);
  expect([...page.querySelectorAll('source')].map(source => source.type)).toEqual(['image/avif', 'image/webp']);
  expect(page.innerHTML).not.toContain('2400');
});

describe('changing the photo', () => {
  test('the old photo stays until the new one is ready', async () => {
    render(<Gallery name="Saddle 12" photos={photos} />);
    fireEvent.click(thumb(3));
    expect(visible()).toEqual(['The side']);
    expect(screen.getByRole('status').textContent).toBe('Photo 1 of 4, loading the next one');
    expect(thumb(3).getAttribute('aria-current')).toBe('true');
    await loaded('stitching');
    expect(visible()).toEqual(['The stitching']);
    expect(screen.getByRole('status').textContent).toBe('Photo 3 of 4');
  });

  test('two quick choices: the last one wins, in whatever order they arrive', async () => {
    render(<Gallery name="Saddle 12" photos={photos} />);
    fireEvent.click(thumb(2)); fireEvent.click(thumb(3));
    await loaded('stitching'); await loaded('seat');
    expect(visible()).toEqual(['The stitching']);
  });

  test('a photo that was pointed at is there at once', async () => {
    render(<Gallery name="Saddle 12" photos={photos} />);
    fireEvent.pointerEnter(thumb(2));
    expect(visible()).toEqual(['The side']);
    await loaded('seat');
    expect(visible()).toEqual(['The side']);
    fireEvent.click(thumb(2));
    expect(visible()).toEqual(['The seat']);
  });

  test('a broken file does not block the gallery', () => {
    render(<Gallery name="Saddle 12" photos={photos} />);
    fireEvent.click(thumb(4));
    fireEvent.error(stage().querySelector('img[alt="The stamp"]'));
    expect(visible()).toEqual(['The stamp']);
  });
});

test('the largest file is asked for only in the zoom', () => {
  render(<Gallery name="Saddle 12" photos={photos} />);
  expect(document.body.innerHTML).not.toContain('2400');
  fireEvent.click(stage());
  const dialog = document.querySelector('dialog');
  expect(dialog.querySelector('img').src).toContain('/side/2400.webp');
  fireEvent(dialog, new Event('close'));
  expect(document.body.innerHTML).not.toContain('2400');
});`,
        notes: [
          'These 7 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0. jsdom loads no pictures and has no layout, so the `load` events are sent by hand.',
          'Which file a real browser takes, whether something jumps, and how the dialog feels on a phone was not tested here. Look at it in the Network panel, with an empty cache.'
        ] }
    ],
    demos: [
      {
        title: 'Which file comes?',
        intro: 'Set the window and the density, and forget `sizes` for once.',
        markup: `<div class="demo-controls"><label>Window, CSS px <input type="range" class="gs-view" min="320" max="1920" step="10" value="1440"></label><label>Density <select class="gs-dens"><option>1</option><option>2</option><option>3</option></select></label><label class="gs-check"><input type="checkbox" class="gs-sizes" checked> <code>sizes</code> is written</label></div>
          <div class="demo-stage"><div class="gs-page"><div class="gs-photo">photo</div><div class="gs-text">price, Buy</div></div><div class="gs-files"></div></div><p class="demo-readout gs-read" aria-live="polite"></p>`,
        css: '.gs-check{flex-direction:row!important;align-items:center;gap:6px!important}.gs-page{display:flex;gap:2%;border:2px solid #8791a7;border-radius:10px;padding:8px;margin-inline:auto;height:110px;box-sizing:border-box}.gs-photo,.gs-text{display:grid;place-items:center;border-radius:6px;background:#7c4a1e;color:#fff;min-width:0}.gs-text{flex:1;background:none;color:inherit;border:1px dashed #8791a7}.gs-files{display:grid;gap:6px;margin-block-start:14px}.gs-file{border-radius:6px;padding:6px 10px;border:1px solid #64748b;white-space:nowrap;box-sizing:border-box;min-width:104px}.gs-taken{background:#4f46e5;color:#fff;border-color:#4f46e5}',
        js(root, G) {
          const $ = s => root.querySelector(s), files = [[400, 10], [800, 31], [1200, 60], [1600, 94]];
          function draw() {
            const view = +$('.gs-view').value, dens = +$('.gs-dens').value, slot = view < 720 ? view - 32 : (Math.min(view, 1280) - 104) * 0.55, said = $('.gs-sizes').checked ? slot : view, need = Math.round(said * dens);
            const pick = n => files.find(f => f[0] >= n) || files[3], got = pick(need), right = pick(Math.round(slot * dens));
            $('.gs-page').style.width = view / 19.2 + '%'; $('.gs-page').style.flexDirection = view < 720 ? 'column' : 'row'; $('.gs-photo').style.width = view < 720 ? '100%' : slot / view * 100 + '%'; $('.gs-photo').style.flex = view < 720 ? '1' : 'none';
            G.put($('.gs-files'), files.map(f => { const d = G.el('div', { class: 'gs-file' + (f === got ? ' gs-taken' : '') }, f[0] + 'w, ' + f[1] + ' KB' + (f === got ? ', taken' : '')); d.style.width = f[0] / 16 + '%'; return d; }));
            G.put($('.gs-read'), 'The place is ' + Math.round(slot) + ' px wide. The browser believes ' + Math.round(said) + ' px, times ' + dens + ': ' + need + '. It takes ' + got[0] + 'w.' + (got[1] > right[1] ? ' Needed was ' + right[0] + 'w: ' + (got[1] - right[1]) + ' KB too many.' : need > 1600 ? ' More would be needed, but the shelf ends here.' : ''));
          }
          ['.gs-view', '.gs-dens', '.gs-sizes'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'At 1,440 pixels, take away the tick: 63 KB too many. Now go to 390 and density 3: no difference at all. That is why this mistake is not found on a phone.'
      },
      {
        title: 'Choose a photo on a slow network',
        intro: 'Each photo needs 1.2 seconds to arrive. Try both rules, and choose two photos quickly.',
        markup: `<div class="demo-controls"><label class="gp-check"><input type="checkbox" class="gp-keep" checked> the old photo stays until the new one is ready</label><label class="gp-check"><input type="checkbox" class="gp-place" checked> the stage keeps its place</label><button type="button" class="gp-reset">Empty the cache</button></div>
          <div class="demo-stage"><div class="gp-stage"></div><div class="gp-price">Saddle 12, 900 euros</div><ul class="gp-thumbs"></ul></div><p class="demo-readout gp-read" aria-live="polite"></p>`,
        css: '.gp-check{flex-direction:row!important;align-items:center;gap:6px!important}.gp-stage{max-width:320px;background:#f3efe8;border-radius:10px;overflow:hidden}.gp-fixed{height:200px}.gp-pic{display:grid;place-items:center;margin-inline:auto;color:#fff;font-weight:700}.gp-price{padding:10px 0;font-weight:700}.gp-thumbs{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0;padding:0}.gp-thumbs [aria-current]{outline:3px solid #818cf8;outline-offset:2px}',
        js(root, G) {
          const $ = s => root.querySelector(s), pics = [['side', 320, 200, '#7c4a1e'], ['seat', 250, 200, '#92400e'], ['strap', 110, 200, '#5b3a1a'], ['stamp', 320, 140, '#a16207']];
          let shown = 0, wanted = 0, ready, asked, run = 0;
          function reset(say) { run++; shown = wanted; ready = new Set([wanted]); asked = new Set([wanted]); draw(say); }
          function load(i) { if (asked.has(i)) return; asked.add(i); const mine = run; setTimeout(() => { if (mine !== run) return; ready.add(i); if (wanted === i) { shown = i; draw('"' + pics[i][0] + '" is ready and wanted: shown.'); } else draw('"' + pics[i][0] + '" is ready, but nobody wants it now.'); }, 1200); }
          function choose(i) { wanted = i; load(i); if (ready.has(i)) { shown = i; draw('"' + pics[i][0] + '" was ready already: no waiting.'); } else draw('Loading "' + pics[i][0] + '".' + ($('.gp-keep').checked ? ' "' + pics[shown][0] + '" stays.' : ' The stage is empty.')); }
          function draw(say) {
            const i = $('.gp-keep').checked || ready.has(wanted) ? shown : -1, p = pics[i], stage = $('.gp-stage');
            stage.classList.toggle('gp-fixed', $('.gp-place').checked);
            if (p) { const d = G.el('div', { class: 'gp-pic' }, p[0]); d.style.width = p[1] + 'px'; d.style.maxWidth = '100%'; d.style.height = p[2] + 'px'; d.style.background = p[3]; G.put(stage, d); } else G.put(stage, []);
            if (!$('.gp-thumbs').children.length) G.put($('.gp-thumbs'), pics.map((x, k) => G.el('li', {}, G.el('button', { type: 'button', onclick: () => choose(k), onpointerenter: () => load(k) }, x[0]))));
            [...$('.gp-thumbs').querySelectorAll('button')].forEach((b, k) => k === wanted ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
            if (say) G.put($('.gp-read'), say);
          }
          $('.gp-reset').addEventListener('click', () => reset('The cache is empty. Only the current photo is there.')); $('.gp-keep').addEventListener('change', () => draw()); $('.gp-place').addEventListener('change', () => draw());
          reset('Choose another photo.');
        },
        read: 'Take away both ticks, empty the cache and choose "seat": the stage closes, the price jumps up, and then down again. With a mouse, wait a moment on a button before you press: the photo is already on its way.'
      }
    ],
    mistakes: [
      { wrong: '`srcset` is enough, the browser sees how large the picture is.', right: 'It chooses before the CSS is there. Without `sizes` it assumes the whole window.' },
      { wrong: 'All pictures get `loading="lazy"`, that is best practice.', right: 'Not the first photo. It is the LCP, and lazy makes it wait for the layout.' },
      { wrong: 'The large photos are preloaded, so the gallery feels quick.', right: 'Then the first one shares the network with five others. Load on interest.' },
      { wrong: '`object-fit: cover` looks tidier.', right: 'It cuts the product. Use `contain` on the stage and `cover` for the small photos.' },
      { wrong: 'I load the next photo with `new Image()` and the JPEG address.', right: 'The page then takes the AVIF, and both are downloaded. Load with the same `<picture>`.' },
      { wrong: 'On a press I change `src`.', right: 'The stage may be empty for a second, and a late photo can win. Keep the old one until the wanted one is ready.' },
      { wrong: 'The small photos use the large files, they are in the cache anyway.', right: 'They are not, at the start. Six files of 31 KB are 186 KB instead of 23.' }
    ],
    say: [
      'I ask how large the photo is on each screen, how many there are, whether the shapes differ, and how closely people look. Then I set a budget for the first view.',
      'The page describes, the browser chooses. `srcset` lists the widths, `sizes` says how wide the place is, and `<picture>` offers AVIF, then WebP, then JPEG. Without `sizes`, a laptop takes a file three times as heavy in our example.',
      'The first photo is in the HTML, with high priority and never lazy. The stage has a fixed shape, and the photo lies in it with `contain`, so nothing jumps, whatever shape comes next.',
      'When somebody chooses a photo, the old one stays until the new one is loaded and decoded, and only the last choice is shown. Pointing or focus starts the loading. The file for the zoom comes only when the dialog opens.'
    ],
    follow: [
      ['Marketing wants a video as the second item. What changes?', 'The state stays the same, because "shown" and "wanted" do not care what is shown. A video gets a still picture as `poster`, with the same rules for size and place, and loads nothing but its first data until somebody presses play. It never starts with sound. In the row of small photos it gets a sign and the word "Video" in its name.'],
      ['The shop has colours: choosing "black" shows other photos. How?', 'Each colour has its own list of photos, and the gallery gets a new `key`, so it starts fresh with photo 1 of that colour. The address of the page changes too, so a link shows the right colour. The first photo of the most popular other colour can be loaded on pointing at its button, by the same idea.'],
      ['How do you find out whether `sizes` is right on the live page?', 'In the browser, compare `img.currentSrc` with the measured width times the density. A small script can do this for all pictures of a page and print the ones that are more than one and a half times too large. Lighthouse has a similar check. I would run it for the ten most visited templates, at three widths, in the release pipeline.'],
      ['The photos should fill the whole width on phones, from edge to edge. What do you change?', 'Two things together: the CSS, where the stage loses its side margin, and the first line of `sizes`, from `calc(100vw - 32px)` to `100vw`. If I change only one, the test over all widths fails. That is the reason for this test.'],
      ['Would you use a ready component such as next/image?', 'Yes, if the project uses the framework. It makes `srcset`, takes care of the place and asks for width and height. But it cannot know my layout, so `sizes` is still my job, and so is telling it which photo is the first one. The change without a flash is also not part of it.']
    ],
    quiz: [
      ['The place is 500 px wide, the density is 2. The shelf has 400, 800, 1200 and 1600. Which file is the smallest that is large enough?', '1200, because 1,000 real pixels are needed.'],
      ['`sizes` is missing. How wide does the browser think the picture is?', 'As wide as the window, `100vw`.'],
      ['In `<picture>`, WebP stands before AVIF. What does a browser take that knows both?', 'WebP. It takes the first source whose type it knows, not the best one.'],
      ['Why is the shape set on the stage and not only on the photo?', 'Because the next photo may have another shape. The place of the price would change at each choice.'],
      ['Somebody presses photo 2 and then photo 3. Photo 2 arrives last. What is on the stage?', 'Photo 3. Photo 2 is remembered as ready, but it is not the wanted one.'],
      ['Which attribute must the first photo not have?', '`loading="lazy"`.'],
      ['When is the file with 2,400 pixels loaded?', 'When the dialog opens. Before that, its address is not in the page.']
    ],
    takeaways: [
      'The page describes files and place, the browser chooses.',
      '`sizes` is a copy of your layout. Test that both say the same.',
      'AVIF first, then WebP, then JPEG.',
      'The stage has a fixed shape, and `contain` shows the whole product.',
      'The first photo: in the HTML, high priority, never lazy.',
      'Other large photos on interest, the largest only for the zoom.',
      'The old photo stays until the wanted one is loaded and decoded.',
      'Real buttons with names, and an `alt` text that tells something.'
    ],
    related: ['image-carousel', 'performance-basics', 'core-web-vitals-lcp-inp-cls', 'mfe-cut-lcp-pdp', 'feed'],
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
      good: [
        'Page describes, browser chooses: `srcset` widths + honest `sizes` (missing = whole window), `<picture>` AVIF, WebP, JPEG. First photo in the HTML, `fetchpriority="high"`, never lazy; stage with `aspect-ratio`, `object-fit: contain`.',
        'State = shown, wanted, open, ready: old photo stays until the wanted one is decoded, last choice wins, load on pointer or focus, 2400 px only when the zoom dialog opens; real buttons with useful names.'
      ],
      code: { lang: 'js', tags: ['performance', 'html', 'state'], src: "// <picture>\n//   <source type=\"image/avif\" srcset=\"400.avif 400w, 800.avif 800w, 1200.avif 1200w\" sizes=\"...\">\n//   <img src=\"800.jpg\" sizes=\"(max-width: 719px) calc(100vw - 32px), 647px\"\n//        width=\"2500\" height=\"2000\" fetchpriority=\"high\" alt=\"...\">     first photo: never lazy\n// </picture>\n\n// The old photo stays until the wanted one is ready\nconst add = (list, i) => (list.includes(i) ? list : [...list, i]);\nfunction gallery(old, { type, i }) {\n  switch (type) {\n    case 'warm': return { ...old, open: add(old.open, i) };\n    case 'choose': return { ...old, open: add(old.open, i), wanted: i, shown: old.ready.includes(i) ? i : old.shown };\n    case 'ready': return { ...old, ready: add(old.ready, i), shown: old.wanted === i ? i : old.shown };\n  }\n}" }
    }
  });
})();
