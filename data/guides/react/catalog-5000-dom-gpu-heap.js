(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: four budgets as bars. Each row is [value, width of the bar, colour].
  const NAMES = ['elements', 'pictures', 'layers', 'JS data'];
  const fr = (rows, note, k = 'd-dim') => rows.map(([v, w, c], i) => `${T(12, 41 + i * 42, NAMES[i], 'd-bold')}<rect class="f-none" x="110" y="${20 + i * 42}" width="440" height="32" rx="6"/><rect class="${c}" x="110" y="${20 + i * 42}" width="${w}" height="32" rx="6"/>${T(564, 41 + i * 42, v, c === 'f-red' ? 'd-bad' : c === 'f-green' ? 'd-good' : 'd-warn')}`).join('') + T(330, 206, note, k + ' d-mid');

  registerGuide('catalog-5000-dom-gpu-heap', {
    schema: 2,
    id: 'catalog-5000-dom-gpu-heap', track: 'react', order: 23, level: 'Hard',
    title: 'Render a 5,000-product catalog without drowning the DOM, the GPU or the heap',
    concepts: ['react', 'performance', 'memory', 'graphics'],
    verified: '2026-12-24',
    goal: 'A shop sells 5,000 wallpapers and wants to show all of them on one page. On the developer\'s laptop it scrolls well. On a phone the browser closes the tab after a few seconds, although all the data together is smaller than one holiday photo. By the end of this guide you will be able to name the four places where such a page uses memory, work out each one on paper before you write code, and keep every one of them small with paging, a virtual grid, pictures of the right size, and very few layers.',
    question: ['Render a 5,000-product catalog without drowning the DOM, the GPU or the heap.'],
    ask: [
      'Why can a 5,000-product catalog **crash mobile Safari** even if the JSON is only 2 MB?',
      'How do you calculate the **decoded bitmap memory** of product images, and how do you shrink it 25 times?',
      'How do you keep the **DOM**, the **compositor layers** and the **JS heap** small at the same time?',
      'When do you pick **grid virtualisation**, and when **pages with `content-visibility: auto`**?'
    ],
    plain: 'A page with thousands of products and photos is too much for a phone. What exactly is too much, how can you calculate it, and how do you build the page so that it stays small however far somebody scrolls?',
    expects: [
      'That you ask first whether anybody **needs** 5,000 products at once.',
      'That you know the size of a picture in memory: **width × height × 4 bytes**.',
      'That you see several separate budgets, and that "virtualise it" covers only some of them.',
      'That you explain why `will-change` on every card makes things **worse**.',
      'That you **measure** each budget with the right tool, on a modest phone.'
    ],
    words: [
      ['DOM', 'The tree of elements that the browser keeps for a page.'],
      ['JS heap', 'The memory for the objects, texts and functions of your JavaScript.'],
      ['GPU', 'The graphics chip. It puts finished surfaces together into the picture on the screen.'],
      ['Decoding', 'Unpacking a compressed picture file into single pixels, so that it can be drawn.'],
      ['Bitmap', 'The unpacked picture: usually four bytes for each pixel.'],
      ['Device pixel ratio', 'How many real pixels one CSS pixel has in each direction. On many phones it is 3.'],
      ['Layer', 'A surface that the GPU keeps separately, so that it can move it without painting it again.'],
      ['`will-change`', 'A CSS hint that something will soon be animated. The browser often makes a layer for it.'],
      ['Virtual grid', 'A grid that contains only the rows near the visible part.'],
      ['Overscan', 'A few additional rows above and below, so that no gap is seen while scrolling.'],
      ['`srcset` and `sizes`', 'A list of picture files in several widths, and the width at which the picture will be shown.'],
      ['`content-visibility`', 'A CSS property that lets the browser skip layout and painting of parts that are out of sight.'],
      ['Summary object', 'A product with only the fields that a card shows.'],
      ['Budget', 'A limit that you set yourself, for example 1,500 elements.']
    ],
    prereqs: [['virtualisation', 'how a virtual list works, with one column'], ['memo-usememo-usecallback', 'how to skip cards that have not changed'], ['core-web-vitals-lcp-inp-cls', 'why the first picture must not wait']],
    analogy: {
      title: 'the wallpaper shop with one table',
      paras: [
        'A real wallpaper shop owns 5,000 rolls. Rolled up, all of them fit into a cellar. A customer wants to look around. Nobody would unroll all 5,000 at once, because one roll needs several square metres of floor. Instead there is a table. The assistant unrolls a **small piece** of twelve patterns, and when the customer goes on, these are rolled up and the next ones are put out.',
        'The files on the server are the rolls: small, because they are rolled up. On the screen a picture has to be unrolled, and then only its **area** counts. The table is the visible part of the page. Three rules keep the shop in order: do not carry everything up from the cellar, unroll pieces only as large as the customer can see, and clear the table again. A page for 5,000 products follows the same three rules.'
      ]
    },
    figures: [
      {
        id: 'places', viewBox: '0 0 720 262', title: 'One card, four bills',
        desc: 'On the left a card with a photo, a name, a price and a heart. Four arrows lead to four boxes. DOM: 24 elements, times 5,000 is 120,000. Pictures: 2,400 by 2,400 pixels is 23 megabytes for each. Layers: a surface of its own for each card with will-change. JavaScript data: 9 kilobytes with all details, times 5,000 is 45 megabytes.',
        caption: 'Each bill is paid **separately**. If you make one small, the others remain.',
        svg: `${B(12, 30, 170, 200, 'f-blue')}${B(28, 44, 138, 100, 'f-cyan', 'photo')}${T(28, 172, 'Ferns, dark green', 'd-text d-small')}${T(28, 194, '€39 a roll', S)}${T(28, 216, '♡  add to list', S)}
          ${[['DOM', '24 elements', '× 5,000 = 120,000', 'f-orange'], ['pictures', '23 MB unpacked', 'for each large photo', 'f-red'], ['layers', 'one surface each', 'if every card has will-change', 'f-purple'], ['JS data', '9 KB with all details', '× 5,000 = 45 MB', 'f-yellow']].map(([n, a, b, k], i) => `${A(`M182 ${54 + i * 52} H242`)}${B(250, 32 + i * 52, 120, 44, k, [n, 'd-bold'])}${T(388, 59 + i * 52, a)}${T(536, 59 + i * 52, b, S)}`).join('')}`
      },
      {
        id: 'unpack', viewBox: '0 0 720 262', title: 'A small file can be a large picture',
        desc: 'Two rows. Above: a file of 350 kilobytes with 2,400 by 2,400 pixels unpacks to 23 megabytes. Below: a file of 30 kilobytes with 480 by 480 pixels unpacks to 0.9 megabytes. Both are shown at 240 CSS pixels on a screen with ratio 2 and look the same there.',
        caption: 'The compression helps on the **way**. In memory only the number of pixels counts.',
        svg: `${T(90, 22, 'the file', 'd-dim d-mid')}${T(362, 22, 'in memory', 'd-dim d-mid')}${T(628, 22, 'on the screen', 'd-dim d-mid')}
          ${B(12, 58, 156, 60, 'f-grey', '350 KB', ['2,400 × 2,400', S])}${A('M168 88 H240')}${B(248, 34, 228, 108, 'f-red', ['23 MB', 'd-bold'], ['2,400 × 2,400 × 4 bytes', S])}${A('M476 88 H550')}${B(558, 54, 140, 68, 'f-blue', '240 px wide', ['ratio 2', S])}
          ${B(12, 178, 156, 60, 'f-grey', '30 KB', ['480 × 480', S])}${A('M168 208 H320', '-good')}${B(328, 184, 68, 48, 'f-green', ['0.9 MB', 'd-bold d-small'])}${A('M396 208 H550', '-good')}${B(558, 174, 140, 68, 'f-blue', '240 px wide', ['looks the same', S])}`
      },
      {
        id: 'window', viewBox: '0 0 720 290', title: 'A virtual grid counts in rows',
        desc: 'A tall dashed box stands for the whole height of 1,000 rows with 5 cards each. Only 8 rows really exist: 4 that touch the screen and 2 more above and 2 below. An empty space above and an empty space below keep the scroll bar right. On the right the calculation: columns from the width, rows from the number, first row from the scroll position.',
        caption: '5,000 products, 1,000 rows, **40 cards** in the page. The scroll bar does not notice.',
        svg: `<rect class="f-none d-dash" x="12" y="10" width="300" height="270" rx="8"/>${T(162, 42, 'empty space', 'd-dim d-mid')}${T(162, 266, 'empty space', 'd-dim d-mid')}
          ${[0, 1, 2, 3, 4, 5, 6, 7].map(r => [0, 1, 2, 3, 4].map(c => `<rect class="${r > 1 && r < 6 ? 'f-green' : 'f-yellow'}" x="${28 + c * 54}" y="${56 + r * 23}" width="48" height="18" rx="3"/>`).join('')).join('')}<rect class="f-none" x="20" y="99" width="284" height="94" rx="6"/>
          ${T(326, 80, '2 rows in reserve', 'd-warn d-small')}${T(326, 148, 'the screen: 4 rows', 'd-good d-small')}${T(326, 222, '2 rows in reserve', 'd-warn d-small')}
          ${B(464, 40, 244, 56, 'f-grey', ['columns = width ÷ card', 'd-mono d-small'], ['5', 'd-bold'])}${A('M586 96 V114')}${B(464, 120, 244, 56, 'f-grey', ['rows = 5,000 ÷ columns', 'd-mono d-small'], ['1,000', 'd-bold'])}${A('M586 176 V194')}${B(464, 200, 244, 56, 'f-green', ['first = scrollTop ÷ height', 'd-mono d-small'], ['only these rows exist', S])}`
      },
      {
        id: 'layers', viewBox: '0 0 720 236', title: 'One surface, or one for each card',
        desc: 'Left: the scrolling area is one surface for the graphics chip, and the cards are painted on it. Right: every card has will-change and gets a surface of its own. The chip has to store all of them and put them together for each picture.',
        caption: 'Scrolling already moves **one finished surface**. Separate surfaces for each card only add work.',
        svg: `${T(170, 24, 'cards without will-change', 'd-title d-mid')}${T(545, 24, 'every card with will-change', 'd-title d-mid')}${L('M352 10 V226')}
          ${B(40, 44, 260, 130, 'f-green')}${[0, 1, 2, 3, 4, 5].map(i => `<rect class="f-none" x="${54 + (i % 3) * 80}" y="${56 + Math.floor(i / 3) * 56}" width="72" height="48" rx="4"/>`).join('')}${T(170, 206, 'the chip moves 1 surface', 'd-good d-mid')}
          ${[0, 1, 2, 3, 4, 5].map(i => `<rect class="f-purple" x="${388 + (i % 3) * 112}" y="${42 + Math.floor(i / 3) * 72}" width="84" height="52" rx="4"/><rect class="f-red" x="${396 + (i % 3) * 112}" y="${50 + Math.floor(i / 3) * 72}" width="84" height="52" rx="4"/>`).join('')}${T(545, 206, 'the chip stores and joins hundreds', 'd-bad d-mid')}`
      },
      {
        id: 'choose', viewBox: '0 0 720 272', title: 'Which kind of page?',
        desc: 'Three questions in a row. Do people find things by search and filters, or need links for search engines? Then pages of 48. Is there a long page of up to a few hundred cards? Then content-visibility auto. Must they really scroll without an end through thousands? Then a virtual grid that loads in portions.',
        caption: 'Start at the **top**. Each step down costs more code and takes something away from the user.',
        svg: `${[['People search, filter, share links', 'pages of 48', 'all built in: links, back, find in page', 'f-green'], ['One long page, a few hundred cards', 'content-visibility: auto', 'one line of CSS, elements still exist', 'f-blue'], ['Endless looking around in thousands', 'virtual grid, loaded in portions', 'find in page and focus need care', 'f-orange']].map(([q, a, b, k], i) => `${B(12, 16 + i * 84, 290, 60, 'f-grey', q)}${A(`M302 ${46 + i * 84} H362`)}${B(370, 16 + i * 84, 338, 60, k, [a, 'd-bold'], [b, S])}${i < 2 ? A(`M157 ${76 + i * 84} V${94 + i * 84}`) : ''}`).join('')}`
      }
    ],
    steppers: [{
      id: 'diet', viewBox: '0 0 720 220', title: 'The page loses weight',
      desc: 'Seven frames with four bars: elements, pictures, layers, and JavaScript data. At first all four are red. The virtual grid reduces elements, pictures and layers, but the pictures are still 920 megabytes. Pictures of the right size bring them to 37. Removing will-change brings the layers down to a few. Summary fields and portions reduce the data. At the end all four are green.',
      svg: `<g class="step-frame" data-caption="Step 1: the first version. All 5,000 cards exist, every photo is 2,400 pixels wide, every card has will-change, and the data contains all details. If everything were unpacked, the pictures alone would need 115 GB. No device gets that far.">${fr([['120,000', 440, 'f-red'], ['115 GB', 440, 'f-red'], ['5,000', 440, 'f-red'], ['45 MB', 440, 'f-red']], 'on paper: impossible', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 2: loading=lazy is added to the pictures. Now only those near the screen are loaded. That is a great help at the start, but after a long scroll many have been loaded, and all the elements still exist.">${fr([['120,000', 440, 'f-red'], ['grows by scrolling', 330, 'f-yellow'], ['5,000', 440, 'f-red'], ['45 MB', 440, 'f-red']], 'a better start, but no upper limit', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: a virtual grid keeps only 40 cards in the page. Elements are done. The layers have shrunk as well. The pictures now have an upper limit, but it is 40 times 23 megabytes.">${fr([['960', 14, 'f-green'], ['920 MB', 250, 'f-red'], ['40', 60, 'f-yellow'], ['45 MB', 440, 'f-red']], 'virtualising alone is not enough', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the pictures come in the size in which they are shown, 480 pixels wide. That is a fifth of the width and a fifth of the height, so 25 times less memory.">${fr([['960', 14, 'f-green'], ['37 MB', 18, 'f-green'], ['40', 60, 'f-yellow'], ['45 MB', 440, 'f-red']], '40 × 0.9 MB', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: will-change is removed from the cards. The scrolling area is one surface that the graphics chip moves. Nothing has become less smooth.">${fr([['960', 14, 'f-green'], ['37 MB', 18, 'f-green'], ['a few', 8, 'f-green'], ['45 MB', 440, 'f-red']], 'one line of CSS deleted', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the server sends only what a card shows: number, name, price, and picture. 200 bytes instead of 9 kilobytes. The long description is loaded when somebody opens a wallpaper.">${fr([['960', 14, 'f-green'], ['37 MB', 18, 'f-green'], ['a few', 8, 'f-green'], ['1 MB', 10, 'f-green']], 'now all 5,000 may stay in memory', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the products arrive in portions of 100 while scrolling. Most people look at fewer than 200, so most phones never load the rest. All four values have an upper limit.">${fr([['960', 14, 'f-green'], ['37 MB', 18, 'f-green'], ['a few', 8, 'f-green'], ['20 KB per 100', 4, 'f-green']], 'however far you scroll', 'd-good')}</g>`
    }],
    bigPicture: [
      'The answer "I would virtualise the list" is correct and incomplete. A card costs memory in four different places, and each place has its own remedy.',
      { figure: 'places' },
      'So go through the places one after another. For each one, ask: how much is it for **one** card, how many cards exist at the same time, and does the number have an **upper limit**? A page is safe when nothing in it keeps growing with scrolling.'
    ],
    stepsIntro: ['The shop is `wallpaper.example`. A card is 240 CSS pixels wide and consists of 24 elements. The numbers are those of this example. The way of calculating is the same for your page.'],
    steps: [
      {
        title: 'ask whether 5,000 are needed at once',
        body: [
          'Nobody looks at 5,000 wallpapers. People filter by colour, search for "ferns", look at some dozens, and open three. The best repair is often a good filter with pages of 48.',
          { figure: 'choose' },
          'Pages have many advantages for free: every page has an address, the back button works, "find in page" finds everything that is there, and search engines can follow the links. Say this in the interview **before** you talk about a virtual grid. If endless scrolling is still wanted, you know what it has to replace.'
        ]
      },
      {
        title: 'work out the pictures first',
        body: [
          'A picture file is compressed. To draw it, the browser unpacks it into pixels, and each pixel usually needs four bytes: red, green, blue, and transparency. So the formula is **width × height × 4**.',
          { figure: 'unpack' },
          'It is the width of the **file** that counts, and not the width in the page. A photo of 2,400 × 2,400 has 5.76 million pixels and needs 23 MB, even if it is shown as small as a stamp. Forty of them are 920 MB.',
          'Browsers defend themselves. They unpack pictures only when they need them, throw the pixels away again, and some can unpack certain formats at a reduced size. You cannot rely on it, and unpacking again costs time while scrolling. Calculate with the formula, and you are on the safe side.'
        ]
      },
      {
        title: 'send pictures in the size of the card',
        body: [
          'The card is 240 CSS pixels wide. On a screen with ratio 2, 480 real pixels are needed. A larger file brings nothing that an eye could see.',
          'With `srcset` you offer several widths, and with `sizes` you say how wide the picture will be in the layout. The browser knows its screen and chooses. If `sizes` is missing, it assumes the full width of the window and picks a file that is far too large. That is the most common mistake here.',
          'Add `loading="lazy"` to all cards below the first screen, and `width` and `height` to all of them, so that the place is reserved. The first row must **not** be lazy, since one of these pictures is probably the largest thing on the page, and that is what LCP measures.'
        ]
      },
      {
        title: 'keep only the visible rows in the page',
        body: [
          '120,000 elements slow down everything: the first render, each change of style, each layout. And React has to compare 5,000 cards when something changes at the top.',
          { figure: 'window' },
          'A virtual grid works like a virtual list, but the unit is a **row**. First work out the number of columns from the width of the container, then the number of rows, then the first visible row. When the window gets narrower, the number of columns changes, and with it everything else. So the width must be observed.',
          'As a side effect the pictures now have an upper limit too, because the images outside have been removed. The browser may still keep some pixels in a cache, but it can throw them away at any time.'
        ]
      },
      {
        title: 'leave the layers to the browser',
        body: [
          'Somebody has read that the graphics chip makes things fast, and has written `will-change: transform` on every card. But a layer is not free. It is a surface with four bytes per real pixel. A card of 240 × 320 on a phone with ratio 3 has 720 × 960 pixels, which is 2.8 MB. A hundred cards make 280 MB.',
          { figure: 'layers' },
          'And there is no gain. When you scroll, the browser moves the whole area as one surface anyway. A layer pays only for something that moves **on its own**, for example a dialog that slides in. Set `will-change` shortly before such an animation and take it away afterwards.',
          'The second expensive thing is `backdrop-filter: blur()` on each card. The chip then has to blur what lies behind each one, again for every picture while scrolling. A half-transparent plain colour looks nearly the same.'
        ]
      },
      {
        title: 'send only what a card shows',
        body: [
          'The product object of the shop has a description, washing instructions, all sizes, and twenty reviews: 9 KB. The card shows a name, a price and a photo. 200 bytes are enough.',
          'It is not only the download. The text must be turned into objects, which blocks the main thread, and the objects stay in memory as long as somebody holds them. A query cache such as TanStack Query keeps data for some minutes even after nobody uses it any more.',
          { stepper: 'diet' },
          'With summaries, all 5,000 are 1 MB, so the size is no longer a problem. Load them in portions nevertheless, because most visitors never get beyond the first.'
        ]
      },
      {
        title: 'measure each budget with its own tool',
        body: [
          { table: { title: 'Four budgets and where you can read them', head: ['Budget', 'Limit in our shop', 'Tool'], rows: [['Elements', 'below 1,500', '`document.querySelectorAll("*").length`'], ['Pictures', 'below 60 MB', 'the formula, plus the column "Image cache" in Chrome\'s task manager'], ['Layers', 'below 20', 'the Layers panel in DevTools'], ['JS data', 'below 30 MB', 'a heap snapshot in the Memory panel']], note: 'The limits are our own choice for a modest phone, not a standard. Choose yours, write them down, and check them after changes.' } },
          'One trap: a heap snapshot does **not** show the unpacked pictures. They lie outside the JavaScript heap. So a page can have a beautiful snapshot with 12 MB and still be closed by the phone.',
          'Scroll to the end and back again several times. The values may go up and down, but they should not climb from round to round. And test on a real, cheap phone, because a laptop with 32 GB forgives everything.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The short version, for a design round' },
      { ordered: ['Ask whether pages and a good filter are enough.', 'Calculate the pictures: width × height × 4, times the number of cards at the same time.', 'Send pictures in the size of the card, with `srcset`, `sizes`, `width` and `height`.', 'Keep only the visible rows plus a small reserve in the page.', 'No `will-change` and no blur on the cards.', 'Summary objects in portions, details only when needed.', 'Measure four budgets on a real phone, after scrolling for a while.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: what a virtual grid takes away from users, how to protect the limits, whether the server should do more, and when to stop.',
    staffPoints: [
      { title: 'Name the price of a virtual grid', body: [
        '"Find in page" does not see cards that do not exist. A screen reader announces a list of 40 entries if you do not add `aria-setsize` and `aria-posinset`. If the focus is on a card that is removed, it is lost. After going back, the scroll position has to be restored by you. And printing gives an empty page.',
        { callout: { kind: 'staff', paras: ['Each of these can be repaired, and each repair is code that somebody has to maintain. So I recommend pages first, and the virtual grid only for a view where looking around endlessly is the purpose, such as an inspiration wall.'] } }
      ] },
      { title: 'content-visibility is the cheap middle way', body: [
        'With `content-visibility: auto` the browser skips layout and painting for cards that are out of sight. The elements stay, so "find in page" and screen readers keep working. Together with `contain-intrinsic-size`, which gives an estimated height, the scroll bar stays calm.',
        { callout: { kind: 'version', paras: ['It has been available in all major browsers since Safari 26 in September 2025. Older ones ignore it and simply do all the work, so it is a safe improvement. But it does not save React any work: the components still render, and the elements still use memory. A few hundred cards are fine, 5,000 are not.'] } }
      ] },
      { title: 'Protect the limits against the next feature', body: [
        'Budgets do not break through one big mistake. Somebody adds a tooltip component to each card, somebody else a carousel with five photos. After a year the card has 60 elements and the picture budget is five times as large.',
        'So let a test open the page, scroll to row 100, and compare the number of elements and the largest file width with the limits. It takes a few lines. For tooltips and menus use **one** shared instance for the whole grid, and not one per card.'
      ] },
      { title: 'Put the picture sizes where nobody can forget them', body: [
        'If every developer writes `srcset` by hand, one of them will forget it. Build one `ProductImage` component that demands the display width, and let an image service produce the sizes from the original file. Then the editors can upload what they like.',
        'With this you also have one place to change the format or the quality later. In my view, this component saves more memory over the years than the virtual grid does.'
      ] }
    ],
    walks: [
      { label: 'WallpaperCard.jsx: one card with a picture of the right size', lang: 'jsx',
        code: `// WallpaperCard.jsx: the browser picks the smallest file that is good enough
import { memo } from 'react';

const WIDTHS = [240, 480, 720];
const file = (id, w) => \`https://img.wallpaper.example/\${id}.webp?w=\${w}\`;

export const WallpaperCard = memo(function WallpaperCard({ item, eager }) {
  return (
    <a className="card" href={'/wallpaper/' + item.id}>
      <img
        srcSet={WIDTHS.map(w => file(item.id, w) + ' ' + w + 'w').join(', ')}
        sizes="240px"
        src={file(item.id, 480)}
        width="240" height="240" alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      <span className="card-name">{item.name}</span>
      <span className="card-price">{item.price}</span>
    </a>
  );
});`,
        notes: [
          '`sizes="240px"` tells the browser the width in the layout. With ratio 2 it takes the file with 480 pixels, with ratio 3 the one with 720.',
          '`eager` is true only for the first rows of the first screen. All others wait until they come near.',
          '`decoding="async"` is a hint: the rest of the page may be shown before this picture has been unpacked. It does not save any memory.',
          'The `alt` text is empty because the name stands directly beside it in the same link. Otherwise a screen reader would say everything twice.'
        ] },
      { label: 'WallpaperGrid.jsx: a virtual grid that counts in rows', lang: 'jsx',
        code: `// WallpaperGrid.jsx: 5,000 items, about 40 cards in the page
const CARD = 240, GAP = 16, ROW = 336, SPARE = 2;

export function WallpaperGrid({ items }) {
  const boxRef = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [firstRow, setFirstRow] = useState(0);

  useLayoutEffect(() => {
    const watcher = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    watcher.observe(boxRef.current);
    return () => watcher.disconnect();
  }, []);

  const columns = Math.max(1, Math.floor((size.width + GAP) / (CARD + GAP)));
  const rows = Math.ceil(items.length / columns);
  const from = Math.max(0, firstRow - SPARE);
  const to = Math.min(rows, firstRow + Math.ceil(size.height / ROW) + 1 + SPARE);
  const shown = items.slice(from * columns, to * columns);

  return (
    <div ref={boxRef} className="grid-box"
      onScroll={e => setFirstRow(Math.floor(e.currentTarget.scrollTop / ROW))}>
      <ul className="grid" style={{
        height: rows * ROW,
        paddingTop: from * ROW,
        gridTemplateColumns: \`repeat(\${columns}, \${CARD}px)\`
      }}>
        {shown.map((item, i) => (
          <li key={item.id} aria-setsize={items.length} aria-posinset={from * columns + i + 1}>
            <WallpaperCard item={item} eager={from === 0 && i < columns} />
          </li>
        ))}
      </ul>
    </div>
  );
}`,
        notes: [
          'The state holds the **row**, not the scroll position. While you scroll inside the same row, the number stays the same, and React does nothing.',
          '`height` gives the list its full height, so the scroll bar is right. `paddingTop` pushes the existing rows to their place.',
          '`ROW` contains the gap. All rows must have the same height here, so the names are cut off after one line. For different heights take a library such as TanStack Virtual.',
          'If the number of columns changes, the same row shows other products. For a perfect result, remember the first visible **product** and scroll to its new row. The second demo shows the difference.'
        ] },
      { label: 'catalogue.css: what is there, and what is deliberately missing', lang: 'css',
        code: `/* catalogue.css: no will-change, no blur */
.grid-box { height: 100vh; overflow-y: auto; }
.grid {
  box-sizing: border-box;
  display: grid;
  gap: 16px;
  grid-auto-rows: 320px;
  align-content: start;
  margin: 0; padding: 0; list-style: none;
}
.card { display: block; height: 100%; contain: layout paint; }
.card img { width: 240px; height: 240px; object-fit: cover; }
.card-name { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

/* The alternative for a normal page with a few hundred cards */
.long-page .card {
  content-visibility: auto;
  contain-intrinsic-size: auto 320px;
}`,
        notes: [
          '320 for the row and 16 for the gap give 336, the value of `ROW` in the component. If you change one, change both.',
          '`box-sizing: border-box` makes the padding part of the height. Without it the list would grow while you scroll.',
          '`contain: layout paint` promises that nothing inside a card has an effect outside. The browser can then limit its work to that card.',
          'The last block is **not** for the virtual grid. It is for the page without one. With `auto` the browser remembers the real size once a card has been shown.'
        ] },
      { label: 'budget.test.js: the limits as a test', lang: 'js',
        code: `// budget.test.js: scrolls far down and counts
import { test, expect } from '@playwright/test';

test('the catalogue stays small after scrolling', async ({ page }) => {
  await page.goto('/wallpapers');
  const box = page.locator('.grid-box');
  for (let y = 0; y <= 60000; y += 3000) {
    await box.evaluate((el, top) => { el.scrollTop = top; }, y);
    await page.waitForTimeout(50);
  }

  const found = await page.evaluate(() => ({
    elements: document.querySelectorAll('*').length,
    pixels: [...document.images].reduce((sum, img) => {
      const real = new URL(img.currentSrc || img.src).searchParams.get('w');
      return sum + real * real;
    }, 0)
  }));

  expect(found.elements).toBeLessThan(1500);
  expect(found.pixels * 4 / 1e6).toBeLessThan(60);
});`,
        notes: [
          'The test scrolls first, because a page that is small at the start proves nothing.',
          'The width is read from the address of the chosen file. `naturalWidth` would mislead here: with `srcset` and `sizes` it is corrected by the pixel ratio and gives 240.',
          'It multiplies the width by itself because all photos of this shop are square.',
          'It is only an estimate from the formula, not a measurement. But it goes off when somebody forgets `sizes`, and that is its purpose.'
        ] }
    ],
    demos: [
      {
        title: 'The memory calculator',
        intro: 'Change the page and watch the four budgets. The numbers are calculated with the formulas from this guide. Nothing is really loaded.',
        markup: `<div class="demo-controls"><label>Cards in the page <select class="mc-cards"><option value="5000">all 5,000</option><option value="200">200 (after a long scroll)</option><option value="40">40 (virtual grid)</option></select></label><label>Width of the files <select class="mc-w"><option>2400</option><option>1200</option><option>720</option><option>480</option></select></label><label><span>will-change on each card</span><input type="checkbox" class="mc-layer" checked></label><label><span>Only summary fields</span><input type="checkbox" class="mc-sum"></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Budget</th><th scope="col">Calculation</th><th scope="col">Result</th><th scope="col">Limit</th></tr></thead><tbody class="mc-rows"></tbody></table></div><p class="demo-readout mc-read" aria-live="polite"></p>`,
        css: '.mc-rows .is-bad{color:#f87171;font-weight:700}.mc-rows .is-ok{color:#4ade80;font-weight:700}:root[data-theme="light"] .mc-rows .is-bad{color:#b91c1c}:root[data-theme="light"] .mc-rows .is-ok{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), n = v => v.toLocaleString('en-GB', { maximumFractionDigits: v < 10 ? 1 : 0 });
          const mb = v => v >= 1000 ? n(v / 1000) + ' GB' : n(v) + ' MB';
          function draw() {
            const c = Number($('.mc-cards').value), w = Number($('.mc-w').value), layer = $('.mc-layer').checked, sum = $('.mc-sum').checked;
            const pic = c * w * w * 4 / 1e6, lay = layer ? c * 720 * 960 * 4 / 1e6 : 0, data = 5000 * (sum ? 0.2 : 9) / 1000;
            const rows = [['Elements', n(c) + ' × 24', n(c * 24), '1,500', c * 24 <= 1500], ['Pictures', n(c) + ' × ' + w + ' × ' + w + ' × 4 bytes', mb(pic), '60 MB', pic <= 60],
              ['Layers of cards', layer ? n(c) + ' × 720 × 960 × 4 bytes' : 'none', mb(lay), '30 MB', lay <= 30], ['JS data', '5,000 × ' + (sum ? '0.2' : '9') + ' KB', mb(data), '30 MB', data <= 30]];
            G.put($('.mc-rows'), rows.map(r => G.el('tr', {}, G.el('th', { scope: 'row' }, r[0]), G.el('td', {}, r[1]), G.el('td', { class: r[4] ? 'is-ok' : 'is-bad' }, r[2] + (r[4] ? ' ✓' : ' ✗')), G.el('td', {}, r[3]))));
            const bad = rows.filter(r => !r[4]).map(r => r[0]);
            G.put($('.mc-read'), bad.length ? 'Over the limit: ' + bad.join(', ') + '.' : 'All four budgets are kept. Now measure on a real phone.');
          }
          ['.mc-cards', '.mc-w', '.mc-layer', '.mc-sum'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Choose the virtual grid and leave everything else. Three of the four budgets are still broken. That is why "virtualise it" is only the start of an answer.'
      },
      {
        title: 'A real virtual grid with 5,000 cards',
        intro: 'Scroll in the box, then change its width. The line below counts the cards that really exist in the page.',
        markup: `<div class="demo-controls"><label>Width of the box <input type="range" class="vg-width" min="30" max="100" step="5" value="100"></label><label><span>Keep my place when the width changes</span><input type="checkbox" class="vg-keep"></label><button type="button" class="vg-jump">Go to pattern 2,000</button></div>
          <div class="demo-stage"><div class="vg-box" tabindex="0" role="region" aria-label="Wallpaper patterns"><div class="vg-tall"></div></div></div><p class="demo-readout vg-read" aria-live="polite"></p>`,
        css: '.vg-box{height:260px;overflow-y:auto;border:1px solid var(--line);border-radius:8px;position:relative}.vg-tall{position:relative}.vg-card{position:absolute;box-sizing:border-box;width:92px;height:62px;border:1px solid var(--line);border-radius:6px;padding:6px 8px;font-size:.8rem;background:var(--panel)}.vg-card i{display:block;height:20px;border-radius:4px;margin-bottom:4px}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.vg-box'), tall = $('.vg-tall'), W = 100, H = 70, N = 5000;
          let cols = 1;
          function draw() {
            const rows = Math.ceil(N / cols), first = Math.floor(box.scrollTop / H), from = Math.max(0, first - 2), to = Math.min(rows, first + Math.ceil(box.clientHeight / H) + 3);
            tall.style.height = rows * H + 'px';
            const cards = [];
            for (let i = from * cols; i < Math.min(N, to * cols); i++) {
              const strip = G.el('i', { 'aria-hidden': 'true' }), c = G.el('div', { class: 'vg-card' }, strip, 'No. ' + (i + 1));
              strip.style.background = 'hsl(' + (i * 47) % 360 + ' 45% 50%)'; c.style.left = (i % cols) * W + 4 + 'px'; c.style.top = Math.floor(i / cols) * H + 4 + 'px'; cards.push(c);
            }
            G.put(tall, cards);
            G.put($('.vg-read'), cards.length + ' of 5,000 cards exist. ' + cols + (cols === 1 ? ' column, ' : ' columns, ') + rows.toLocaleString('en-GB') + ' rows. The first visible pattern is No. ' + (first * cols + 1).toLocaleString('en-GB') + '.');
          }
          function measure() {
            const item = Math.floor(box.scrollTop / H) * cols, next = Math.max(1, Math.floor((box.clientWidth - 4) / W));
            if (next !== cols) { cols = next; tall.style.height = Math.ceil(N / cols) * H + 'px'; if ($('.vg-keep').checked) box.scrollTop = Math.floor(item / cols) * H; }
            draw();
          }
          $('.vg-width').addEventListener('input', () => { box.style.width = $('.vg-width').value + '%'; measure(); });
          $('.vg-jump').addEventListener('click', () => { box.scrollTop = Math.floor(1999 / cols) * H; draw(); });
          box.addEventListener('scroll', draw);
          new ResizeObserver(measure).observe(box); measure();
        },
        read: 'Go to pattern 2,000 and make the box narrower. Without the tick you land somewhere else, because the same row now holds other patterns. That happens on every phone that is turned.'
      }
    ],
    mistakes: [
      { wrong: 'The photo has only 350 KB, so it needs 350 KB of memory.', right: 'That is the packed file. Unpacked it needs width × height × 4 bytes, here 23 MB.' },
      { wrong: 'I show the photo at 240 pixels, so it is small.', right: 'The CSS width does not change the file. Send a smaller file, with `srcset` and the right `sizes`.' },
      { wrong: '`will-change: transform` on each card makes scrolling smooth.', right: 'Scrolling moves the whole area already. Each card then gets a surface of its own, which costs memory and gains nothing.' },
      { wrong: 'With a virtual grid the memory is solved.', right: 'It limits the number of cards. Forty photos with 23 MB each are still far too much.' },
      { wrong: 'The heap snapshot shows 12 MB, so the page is small.', right: 'Unpacked pictures and layers are not part of the JavaScript heap. Look at the task manager and the Layers panel too.' },
      { wrong: '`loading="lazy"` belongs on every picture.', right: 'Not on the first row. Those pictures are visible at once, and lazy loading delays them and the LCP.' },
      { wrong: 'It scrolls smoothly on my laptop, so we can release it.', right: 'Scroll for some minutes on a modest phone, check the four budgets, and watch in monitoring how often the tab reloads by itself.' }
    ],
    say: [
      'First I would ask whether people need 5,000 products in one view. Pages of 48 with good filters are often better: they have addresses, the back button works, and search engines can follow them. Let me assume that endless looking around is really wanted.',
      'Then I separate four budgets. For pictures the formula is width times height times four bytes. A photo of 2,400 pixels square needs 23 MB unpacked, although the file is small. That is what kills a phone. I send files in the size of the card with srcset and sizes, which is 25 times less.',
      'For the DOM I use a virtual grid that counts in rows. I get the columns from the observed width, and only the visible rows plus two in reserve exist. For the GPU I put no will-change and no blur on the cards. For the heap the server sends summary fields only, in portions.',
      'I measure each budget with its own tool, because a heap snapshot does not contain pictures or layers. I scroll for a while on a cheap phone, and the values must not climb. The limits go into a test. I would also say what the virtual grid costs: find in page, focus, and restoring the position.'
    ],
    follow: [
      ['How do you restore the scroll position after somebody comes back from a product page?', 'The browser can do it alone only if the page has its full height at once. With a virtual grid the height is known as soon as the number of products and columns is known, so I render this first, if possible from cached data. I store the number of the first visible product, not the pixels, because the width may have changed. Then I scroll to its row in a layout effect. With pages in the address, most of this problem disappears.'],
      ['Would you use a library for the virtual grid?', 'In a product, yes. TanStack Virtual handles different heights, the page as scroll area, and measuring after rendering. I would write it by hand only to explain it, or for a very simple case with fixed heights. The library does not solve pictures, layers or data. That is my part in any case.'],
      ['Cards have different heights, because some names need two lines. What changes?', 'I would first ask the designers for a fixed height, since it makes everything simpler and calmer. If that is impossible, a row is as high as its highest card. You start with an estimate, measure each row after rendering, and correct the positions below. The scroll bar then jumps a little at the beginning. That is where I would switch to a library.'],
      ['Why not draw all the cards on one canvas?', 'Then there is only one element, and it can be very fast. But I lose links, focus, text selection, screen readers, and "open in a new tab", and I would have to rebuild all of it. For a map or a chart with 50,000 points canvas is right. For products that people want to open and buy I would stay with elements.'],
      ['How do you notice in production that phones close the tab?', 'It is difficult, because a page that has been killed can no longer report anything. One trick is a mark in session storage while the page is open, which is deleted on a normal `pagehide`. If the mark is still there at the next start, the last visit ended badly. It is not exact, but a jump after a release is a clear signal. In Chrome the Reporting API can send crash reports to a server as well.']
    ],
    quiz: [
      ['A photo file has 90 KB and 1,600 × 1,200 pixels. How much memory does it need unpacked?', '1,600 × 1,200 × 4 is about 7.7 MB. The 90 KB do not matter for this.'],
      ['You halve the width and the height of all pictures. How much memory do you save?', 'Three quarters, because the area counts. Half the width and half the height leave a quarter of the pixels.'],
      ['The virtual grid has 30 cards in the page, and the phone still closes the tab. What do you check first?', 'The width of the files that were really loaded. Probably `sizes` is missing, so the browser takes the largest one.'],
      ['Why does the component store the number of the first row and not `scrollTop`?', '`scrollTop` changes with every scrolled pixel and would cause a render each time. The row changes only now and then.'],
      ['A page has 300 cards, and "find in page" must work. What do you choose?', 'Normal cards with `content-visibility: auto` and an estimated size. All the elements exist, and the browser skips the work for the invisible ones.'],
      ['`will-change` is on a dialog that slides in once. Is that wrong too?', 'No, one surface for something that moves on its own is the purpose of it. Set it shortly before and remove it afterwards.'],
      ['After ten minutes of scrolling, the number of elements is stable, but the JS heap grows steadily. What is the likely reason?', 'Something collects data, for example the pages of an endless query that all stay in memory. Limit the number of stored pages, or send smaller objects.']
    ],
    takeaways: [
      'A card costs memory in four places: elements, pictures, layers, and JavaScript data.',
      'An unpacked picture needs width × height × 4 bytes, whatever the size of the file.',
      'Send pictures in the size in which they are shown, and never forget `sizes`.',
      'A virtual grid counts in rows, and the number of columns follows the observed width.',
      'Do not put `will-change` or blur on every card, because scrolling does not need it.',
      'Send only the fields that a card shows, and load details later.',
      'A heap snapshot shows neither pictures nor layers, so measure them separately.',
      'Pages with links are often the better product, and they are the simplest solution.'
    ],
    related: ['virtualisation', 'inp-5000-filter-optimization', 'memory-leak-8hr-retail-session', 'lcp-38s-nextjs-pdp', 'react-profiler-slow-device-list'],
    staff: [
      'Say what a virtual grid takes away: find in page, focus, printing, and the scroll position.',
      'Offer `content-visibility: auto` as the middle way for a few hundred cards.',
      'Turn the four limits into a test that scrolls first and counts afterwards.',
      'Hide the picture sizes in one shared component, so that nobody can forget them.'
    ],
    sources: [
      ['MDN: Using responsive images in HTML', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images'],
      ['MDN: will-change', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change'],
      ['MDN: content-visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility'],
      ['web.dev: Browser-level image lazy loading', 'https://web.dev/articles/browser-level-image-lazy-loading'],
      ['TanStack Virtual: Introduction', 'https://tanstack.com/virtual/latest/docs/introduction']
    ],
    portal: {
      good: [
        'Four budgets: elements (virtual rows), pictures (width × height × 4, right-sized files), layers (no blanket `will-change`), data (summary fields in portions).',
        'A 2,400 px square photo is 23 MB in memory, a 480 px one is 0.9 MB. Virtualising alone does not fix that.'
      ],
      code: { lang: 'jsx', tags: ['react', 'performance', 'memory'], src: "<img srcSet=\"a.webp?w=240 240w, a.webp?w=480 480w, a.webp?w=720 720w\"\n     sizes=\"240px\" src=\"a.webp?w=480\" width=\"240\" height=\"240\" loading=\"lazy\" alt=\"\" />" }
    }
  });
})();
