(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('flex-grid-overflow-debugging', {
    schema: 3,
    id: 'flex-grid-overflow-debugging',
    track: 'css',
    order: 7,
    level: 'Medium',
    title: 'Debugging Flexbox overflow and responsive Grid tracks',
    concepts: ['css', 'flexbox', 'grid', 'overflow', 'debugging', 'min-width'],
    verified: '2026-12-29',
    goal: 'After this guide you can find the element that is too wide, explain why it does not shrink, and repair it without hiding anything.',
    ask: ['The page can be scrolled sideways on a phone. How do you **find the culprit**?', 'Why does a flex item **not shrink**, although it has `flex: 1`?', 'Why is **`1fr`** not the same as **`minmax(0, 1fr)`**?', 'Why is **`overflow: hidden`** on the page a bad solution?'],
    plain: 'On the phone, the page wobbles to the left and right. Somewhere something is wider than the screen. But where?',
    start: {
      know: 'You know Flexbox, Grid and the box model.',
      need: 'First we find the element, then we understand it, then we repair it. In this order. Anyone who starts by trying out properties, searches for a long time.'
    },
    words: [
      ['Overflow', 'Content sticks out of its box.'], ['Viewport', 'The visible part of the page.'], ['Flex item', 'A direct child of an element with `display: flex`.'], ['Min-content width', 'As narrow as possible: the longest word decides.'], ['Automatic minimum', 'Flex and grid items do not become narrower than their content.'], ['Track', 'A column or row of a grid.'], ['fr', 'A share of the space that is left.'], ['Scroll container', 'A box whose content can be scrolled.'], ['Sticky', 'An element that stops at the edge while scrolling.']
    ],
    big: [
      { stepper: 'shrink' },
      'This is the most common reason. A flex item wants to be at least as wide as its longest word. `min-width: 0` allows it to become narrower.'
    ],
    lesson: [
      {
        title: 'Find the culprit',
        body: [
          { word: ['Overflow', 'Something is wider than its place. In most cases it sticks out to the right.'] },
          { word: ['Viewport', 'So you look for the element whose right edge is outside the screen. Paste this into the console of DevTools:'] },
          { code: { label: 'in the console', lang: 'js', src: "const width = document.documentElement.clientWidth;\n\nfor (const element of document.querySelectorAll('body *')) {\n  const right = element.getBoundingClientRect().right;\n  if (right > width + 1) console.log(Math.round(right - width), 'px too wide', element);\n}" } },
          { lines: { title: 'What does it do?', lang: 'js', rows: [
            ['clientWidth', 'Width of the screen without the scroll bar.'],
            ['getBoundingClientRect().right', 'Where does the element end?'],
            ['+ 1', 'Because of fractions of pixels.']
          ] } },
          'The **first** line is usually the culprit. The rest are often its children.',
          { think: { q: 'The script reports nothing, but the page still scrolls. What can it be?', a: 'A `::before` or `::after`. The script does not find these, because they are not real elements.' } }
        ]
      },
      {
        title: 'A flex item does not want to shrink',
        body: [
          { word: ['Flex item', '`flex: 1` means: grow and shrink. But there is a lower limit.'] },
          { word: ['Min-content width', 'The width if the text wraps wherever possible. Then the longest word decides. An order number or a file name without spaces is one single long word.'] },
          { word: ['Automatic minimum', 'Flex items have `min-width: auto`. That means: not narrower than this width.'] },
          { play: { id: 'min', title: 'Try it: the missing line', html: "<div class=\"card\">\n  <div class=\"picture\">Pen</div>\n  <div class=\"text\">\n    <p>BluePenWithAVeryLongNameWithoutSpaces</p>\n  </div>\n</div>\n\n<style>\n  .card { display: flex; gap: 8px; width: 240px; border: 2px solid; padding: 8px; }\n  .picture { width: 48px; flex: none; }\n  .text { flex: 1; }\n  .text p { margin: 0; overflow-wrap: break-word; }\n</style>", task: 'The text sticks out. Give `.text` the line `min-width: 0`.', solution: "<div class=\"card\">\n  <div class=\"picture\">Pen</div>\n  <div class=\"text\">\n    <p>BluePenWithAVeryLongNameWithoutSpaces</p>\n  </div>\n</div>\n\n<style>\n  .card { display: flex; gap: 8px; width: 240px; border: 2px solid; padding: 8px; }\n  .picture { width: 48px; flex: none; }\n  .text { flex: 1; min-width: 0; }\n  .text p { margin: 0; overflow-wrap: break-word; }\n</style>", height: 130 } },
          { think: { q: '`overflow-wrap: break-word` was already there. Why did it not help alone?', a: 'It breaks a word only if the box is too narrow. But the box was as wide as the word. Only `min-width: 0` makes the box narrow.' } }
        ]
      },
      {
        title: 'Look at the calculation in DevTools',
        body: [
          'You do not have to guess which limit is at work. The browser shows it to you:',
          { ordered: ['Select the flex container. In the "Elements" panel there is a small badge `flex` beside it. Click on it, and lines appear around all items.', 'Select the item that is too wide. In Firefox, the tab "Layout" shows the whole calculation: basis, growth, shrinking, and **"Clamped to its minimum size"**.', 'In Chrome, look at `min-width` in the tab "Computed". If `auto` is there, you have found the hidden limit.'] },
          'In your code you can ask for the smallest possible width as well. Set `width: min-content` for a moment and measure:',
          { play: { id: 'smallest', title: 'Try it: how narrow can it get?', task: 'Put a space into the long number. What is the smallest width now?', html: "<style> .item { border: 1px solid grey; padding: 4px; font-family: monospace; } </style>\n<div class=\"item\">Order A7F3-99120-PUNE-000417</div>\n<script>\n  const el = document.querySelector('.item');\n  const was = el.style.width;\n  el.style.width = 'min-content';\n  console.log('smallest width:', el.offsetWidth, 'px');\n  el.style.width = 'max-content';\n  console.log('all in one line:', el.offsetWidth, 'px');\n  el.style.width = was;\n</script>" } },
          'If the smallest width is already larger than the place on the phone, no `flex-shrink` can help. Then only two things do: allow the word to break, or let the box become narrower than its content with `min-width: 0`.',
          { think: { q: 'Which width would you like to know before you choose the 200 in `minmax(200px, 1fr)`?', a: 'The smallest width of the card with its longest realistic word. The number should be a little larger than this.' } }
        ]
      },
      {
        title: 'Every level needs permission',
        body: [
          'You have written `min-width: 0`, and nothing changes? Then look at the parents. If a flex item is inside another flex item, **both** have the automatic minimum.',
          { figure: 'chain' },
          { ordered: ['Start with the element that is too wide.', 'Go up to the parent. Is it a flex or grid item?', 'If yes: `min-width: 0`.', 'Continue until you reach the page.'] },
          { think: { q: 'Does this also exist for the height?', a: 'Yes. With `flex-direction: column`, `min-height: 0` is the cure. You need it if a list in the middle is to scroll.' } }
        ]
      },
      {
        title: 'The same in a grid',
        body: [
          { word: ['Track', 'A column of a grid.'] },
          { word: ['fr', '`1fr 1fr` looks like "two equal columns". But 1fr has a hidden minimum: `minmax(auto, 1fr)`. `auto` again means: not narrower than the content.'] },
          { play: { id: 'fr', title: 'Try it: two equal columns', html: "<div class=\"grid\">\n  <div>Short</div>\n  <div>averyveryverylongwordwithoutspaces</div>\n</div>\n\n<style>\n  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 260px; }\n  .grid div { border: 2px solid; padding: 4px; overflow-wrap: break-word; }\n</style>", task: 'Make both columns the same width, with `minmax(0, 1fr)` instead of `1fr`.', solution: "<div class=\"grid\">\n  <div>Short</div>\n  <div>averyveryverylongwordwithoutspaces</div>\n</div>\n\n<style>\n  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; width: 260px; }\n  .grid div { border: 2px solid; padding: 4px; overflow-wrap: break-word; }\n</style>", height: 120 } },
          'For a product list with as many columns as fit:',
          { code: { label: 'columns without media queries', lang: 'css', src: ".list {\n  display: grid;\n  gap: 1rem;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));\n}" } },
          { think: { q: 'What is the `min(100%, 16rem)` for?', a: 'On a very narrow phone, 16rem can be wider than the screen. Then 100% applies, and nothing sticks out.' } }
        ]
      },
      {
        title: 'The other usual suspects',
        body: [
          { table: { title: 'Look here too', head: ['Culprit', 'Repair'], rows: [['a large picture', '`max-width: 100%; height: auto`'], ['`width: 100vw`', '`width: 100%`. 100vw also counts the scroll bar'], ['`width: 100%` plus padding', '`box-sizing: border-box`'], ['`white-space: nowrap`', 'only for short texts'], ['a fixed `width: 400px`', '`max-width: 400px`'], ['a wide table', 'its own scroll area, see next step']] } },
          { demo: 0 },
          { think: { q: 'Why does `width: 100vw` only make trouble on some computers?', a: 'Because the scroll bar takes up space on some systems and is above the page on others.' } }
        ]
      },
      {
        title: 'Scroll at the right place, do not hide',
        body: [
          { word: ['Scroll container', 'A wide table may be scrolled, but **on its own**, not the whole page:'] },
          { code: { label: 'a table that scrolls', lang: 'html', src: "<div class=\"scroll\" role=\"region\" aria-label=\"Prices\" tabindex=\"0\">\n  <table>…</table>\n</div>\n\n<style>\n  .scroll { overflow-x: auto; }\n</style>" } },
          '`tabindex="0"` is needed so that someone without a mouse can reach it and scroll with the arrow keys.',
          'The quick trick `body { overflow-x: hidden }` only hides the problem:',
          { ordered: ['The content on the right is cut off. Nobody can read it.', 'Your script from the first step finds the mistake no longer so easily.'] },
          { word: ['Sticky', 'And `position: sticky` stops working if an element **above it** has `overflow: hidden`.'] },
          { demo: 1 },
          { think: { q: 'You have to cut off something, for example a decoration. Which value is better?', a: '`overflow: clip`. It cuts off, but creates no scroll container. So sticky continues to work.' } }
        ]
      },
      {
        title: 'Cut text off, but properly',
        body: [
          'Sometimes there is no space for the whole name, and scrolling makes no sense. Then the text should end with three dots. For **one** line three properties must work together:',
          { lines: { title: 'One line with dots', lang: 'css', rows: [
            ['.name {', 'The element with the text.'],
            ['  overflow: hidden;', '1. What sticks out is cut off.'],
            ['  white-space: nowrap;', '2. No line break. Otherwise nothing sticks out to the right.'],
            ['  text-overflow: ellipsis;', '3. Dots in place of the cut-off text.'],
            ['  min-width: 0;', '4. If it is a flex item: permission to become narrower.'],
            ['}', 'The end.']
          ] } },
          'If one of the first three is missing, there are no dots. In a flex row the fourth one is the one that is forgotten.',
          'For **several** lines there is `line-clamp`. All browsers know it with the old spelling:',
          { code: { label: 'at most two lines', lang: 'css', src: ".title {\n  display: -webkit-box;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 2;\n  overflow: hidden;\n}", notes: ['It looks old-fashioned, but it is the official way that all browsers support.'] } },
          'And think of the people: anyone who cannot see the end must be able to reach it. A link to the full page is enough. A `title` attribute is not, because it does not appear on a phone or with the keyboard.',
          { think: { q: 'The dots do not appear, although all three properties are there. The element is a `<span>`. Why?', a: '`overflow` has no effect on inline elements. Make it `display: block` or `inline-block`, or put it into a flex row.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Why did they choose this default?', body: [
        'Without the automatic minimum, texts and pictures would be squeezed to nothing. The default protects the content. It is only surprising with long words.'
      ] },
      { title: 'break-word or anywhere?', body: [
        'Both break in the middle of a word if necessary. `anywhere` also makes the min-content width small, so the box can shrink without `min-width: 0`. But then columns can get very narrow.'
      ] },
      { title: 'Nice hyphens', body: [
        '`hyphens: auto` separates words with a hyphen, if the language is set: `<html lang="en">`. With `&shy;` you mark a place by hand.'
      ] },
      { title: '320 pixels', body: [
        'The accessibility rules demand that a page works at a width of 320 pixels without scrolling sideways. That is a normal screen at 400 % zoom.'
      ] }
    ],
    walk: [
      'A product card that survives every text:',
      { play: { id: 'card', title: 'The complete card', html: "<ul class=\"list\">\n  <li class=\"card\">\n    <div class=\"picture\">Pen</div>\n    <div class=\"text\">\n      <h3>Pen</h3>\n      <p>BluePenWithAVeryLongNameWithoutSpaces</p>\n    </div>\n  </li>\n  <li class=\"card\">\n    <div class=\"picture\">Bag</div>\n    <div class=\"text\">\n      <h3>Bag for everyday use</h3>\n      <p>Holds a laptop.</p>\n    </div>\n  </li>\n</ul>\n\n<style>\n  * { box-sizing: border-box; }\n  .list { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none;\n          grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); }\n  .card { display: flex; gap: 8px; border: 2px solid; padding: 8px; min-width: 0; }\n  .picture { flex: none; width: 48px; }\n  .text { flex: 1; min-width: 0; overflow-wrap: break-word; }\n  h3, p { margin: 0; }\n</style>", task: 'Remove one `min-width: 0` after the other. Which one do you notice at once?', height: 200 } },
      { lines: { title: 'Three lines that you should know', lang: 'css', rows: [
        ['minmax(min(100%, 200px), 1fr)', 'Columns that never become wider than the screen.'],
        ['min-width: 0', 'Permission to shrink, on both levels.'],
        ['overflow-wrap: break-word', 'Long words may be broken.']
      ] } },
      'And a test, so that it stays that way. It runs in a real browser with Playwright:',
      { code: { label: 'overflow.spec.js', lang: 'js', src: "test('no scrolling sideways at 320 px', async ({ page }) => {\n  await page.setViewportSize({ width: 320, height: 640 });\n  await page.goto('/products');\n  const extra = await page.evaluate(() => {\n    const root = document.documentElement;\n    return root.scrollWidth - root.clientWidth;\n  });\n  expect(extra).toBe(0);\n});" } }
    ],
    mistakes: [
      { wrong: '`flex: 1` makes the item as narrow as necessary.', right: 'Only down to its content. `min-width: 0` is needed too.' },
      { wrong: '`1fr 1fr` means equal columns.', right: 'Only with `minmax(0, 1fr)`.' },
      { wrong: 'I set `min-width: 0`, it does not help, so I take it out again.', right: 'It is perhaps right, but a parent needs it too.' },
      { wrong: '`body { overflow-x: hidden }` and finished.', right: 'It hides content and breaks sticky.' },
      { wrong: '`width: 100vw` for full width.', right: 'Take `100%`. 100vw counts the scroll bar.' },
      { wrong: '`text-overflow: ellipsis` alone.', right: 'It also needs `overflow: hidden` and `white-space: nowrap`, and in a flex row `min-width: 0`.' }
    ],
    say: [
      'First I look for the element: I compare the right edge of all elements with the width of the window. The first one outside is usually the culprit.',
      'If it is a flex or grid item, I think of the automatic minimum: it does not become narrower than its longest word. min-width 0 or minmax of 0 and 1fr lifts this, on every level.',
      'Then I decide what the content should do: wrap, break, or scroll in its own area. I do not hide it on the body, because this cuts off content and breaks sticky. And a test at 320 pixels makes sure it stays that way.'
    ],
    follow: [
      ['`min-width: 0` or `overflow: hidden` on the item?', 'Both lift the minimum. But `hidden` also cuts off focus rings and menus. So `min-width: 0`.'],
      ['How do you shorten a text with dots?', '`overflow: hidden; text-overflow: ellipsis; white-space: nowrap`, and `min-width: 0` on the flex item. Otherwise the dots never appear.'],
      ['Should a wide table become cards on a phone?', 'If people compare values, let it scroll. If they read one row at a time, cards can be better.'],
      ['How do you see flex and grid in DevTools?', 'With the small badges "flex" and "grid" beside the element. They draw the lines and the free space.']
    ],
    quiz: [
      ['What does `min-width: auto` mean for a flex item?', 'Not narrower than its content.'],
      ['Which line allows it to shrink?', '`min-width: 0`'],
      ['What does `1fr` mean in full?', '`minmax(auto, 1fr)`'],
      ['How do you repair a picture that is too wide?', '`max-width: 100%; height: auto`'],
      ['What does a wide table need?', 'An area of its own with `overflow-x: auto`, reachable with the keyboard.'],
      ['What does `overflow: hidden` on a parent break?', '`position: sticky`'],
      ['Which property limits a text to two lines?', '`-webkit-line-clamp: 2`, together with `display: -webkit-box` and `overflow: hidden`.']
    ],
    takeaways: [
      'First find, then repair.',
      '`min-width: 0` on every level.',
      '`minmax(0, 1fr)` for truly equal columns.',
      'Let it scroll at its own place, do not hide it.',
      'Test at 320 pixels.'
    ],
    figures: [
      {
        id: 'chain', viewBox: '0 0 360 200', title: 'The chain up to the page',
        desc: 'Page, in it a flex item main, in it a flex item text, in it a long word. Both flex items need min-width 0.',
        caption: 'One missing permission is enough, and the whole chain stays wide.',
        svg: `${B(8, 8, 344, 184, 'f-grey', '')}${T(20, 30, 'Page (flex)', 'd-bold')}${B(24, 42, 312, 138, 'f-blue', '')}${T(36, 64, 'main: flex item', 'd-bold')}${T(236, 64, 'min-width: 0', 'd-dim d-small')}${B(40, 76, 280, 92, 'f-yellow', '')}${T(52, 98, 'text: flex item', 'd-bold')}${T(220, 98, 'min-width: 0', 'd-dim d-small')}${B(56, 110, 248, 44, 'f-green', 'averylongword…')}`
      }
    ],
    steppers: [
      {
        id: 'shrink', viewBox: '0 0 360 170', title: 'The box, the word and the minimum',
        desc: 'The card is 240 wide. The text wants to be as wide as the long word, and sticks out. With min-width 0 the box fits, and the word is broken.',
        svg: frames([
          ['The card has a fixed width. On the right, space is left for the text.', `${B(8, 20, 240, 100, 'f-grey d-dash', '')}${B(20, 34, 60, 72, 'f-blue', 'picture')}${B(92, 34, 144, 72, 'f-green', 'space')}`],
          ['But the text contains one long word. The item does not become narrower than this word. It sticks out.', `${B(8, 20, 240, 100, 'f-grey d-dash', '')}${B(20, 34, 60, 72, 'f-blue', 'picture')}${B(92, 34, 260, 72, 'f-red', 'averyveryverylongword', 'too wide')}`],
          ['min-width: 0 allows it to shrink. overflow-wrap: break-word breaks the word.', `${B(8, 20, 240, 100, 'f-grey d-dash', '')}${B(20, 34, 60, 72, 'f-blue', 'picture')}${B(92, 34, 144, 72, 'f-green', 'averyvery', 'verylongword')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Which repair?',
        intro: 'Something sticks out. What do you do?',
        markup: `<div class="demo-controls"><label>Culprit <select class="wr-s"><option value="0">a flex item with a long word</option><option value="1">a photo with 1600 pixels</option><option value="2">a table with 9 columns</option><option value="3">a box with width: 100vw</option></select></label></div><div class="demo-stage"><b class="wr-o"></b></div><p class="demo-readout wr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const s = root.querySelector('.wr-s'); const A = [['min-width: 0', 'It may then become narrower than its content. Let the word break too.'], ['max-width: 100%; height: auto', 'Never wider than the parent, and the ratio stays right.'], ['overflow-x: auto on a box around it', 'Only the table scrolls, the page stays still.'], ['width: 100%', 'The scroll bar is not counted.']];
          function draw() { G.put(root.querySelector('.wr-o'), A[s.value][0]); G.put(root.querySelector('.wr-r'), A[s.value][1]); }
          s.addEventListener('change', draw); draw();
        },
        read: 'Each culprit has its own repair. Hiding is never among them.'
      },
      {
        title: 'Shrink it yourself',
        intro: 'Make the card narrower and switch the line on and off.',
        markup: `<div class="demo-controls"><label>Width <input type="range" class="sh-w" min="140" max="300" value="220"></label><label><input type="checkbox" class="sh-m"> min-width: 0</label></div><div class="demo-stage"><div class="sh-c"><span class="sh-p">Pen</span><span class="sh-t">averylongproductnamewithoutspaces</span></div></div><p class="demo-readout sh-r" aria-live="polite"></p>`,
        css: `.sh-c{display:flex;gap:8px;border:2px solid var(--line);padding:6px;border-radius:8px;box-sizing:border-box;max-width:100%}.sh-p{flex:none}.sh-t{flex:1;overflow-wrap:break-word;background:var(--accent);color:var(--card);border-radius:4px}`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const c = $('.sh-c'), t = $('.sh-t'); c.style.width = $('.sh-w').value + 'px'; t.style.minWidth = $('.sh-m').checked ? '0' : 'auto'; const out = Math.round(t.getBoundingClientRect().right - c.getBoundingClientRect().right); G.put($('.sh-r'), 'Card ' + $('.sh-w').value + ' px. ' + (out > 0 ? 'The text sticks out by ' + out + ' px.' : 'Everything fits.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Without the line, the text does not become narrower than its longest word.'
      }
    ],
    prereqs: [['flexbox-grid-centering', 'how Flexbox and Grid distribute space'], ['box-model', 'width, padding and `box-sizing`'], ['mobile-first-media-queries', 'testing at narrow widths']],
    related: ['flexbox-grid-centering', 'container-queries-product-card', 'flex-sizing-intrinsic-subgrid', 'box-model', 'mobile-first-media-queries'],
    staff: [
      'Treat 320 px without sideways scrolling as a requirement (WCAG 1.4.10), with an exception only for tables, maps and the like.',
      'Put `minmax(0, 1fr)` and `min-width: 0` into shared layout components, and not on `*`.',
      'Test several narrow widths in a real browser. A desktop width proves nothing.',
      'Use long words in other languages and pasted addresses in component examples.'
    ],
    sources: [
      ['CSS Flexible Box Layout: Automatic minimum size of flex items', 'https://www.w3.org/TR/css-flexbox-1/#min-size-auto'],
      ['CSS Grid Layout: Automatic minimum size of grid items', 'https://www.w3.org/TR/css-grid-1/#min-size-auto'],
      ['CSS Text: overflow-wrap', 'https://www.w3.org/TR/css-text-3/#overflow-wrap-property'],
      ['CSS Values: viewport units and scrollbars', 'https://drafts.csswg.org/css-values-4/#large-viewport-size'],
      ['MDN: overflow', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow'],
      ['MDN: hyphens', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/hyphens'],
      ['Chrome DevTools: Badges reference', 'https://developer.chrome.com/docs/devtools/elements/badges'],
      ['Chrome: Keyboard focusable scrollers', 'https://developer.chrome.com/blog/keyboard-focusable-scrollers'],
      ['web.dev: Ten modern layouts in one line of CSS', 'https://web.dev/articles/one-line-layouts'],
      ['W3C WAI: Understanding reflow (1.4.10)', 'https://www.w3.org/WAI/WCAG22/Understanding/reflow.html']
    ],
    portal: {
      good: ['Find the first box whose right edge is outside `documentElement.clientWidth`. Flex items and `1fr` tracks have an automatic minimum of their content, and every nested level must give it up with `min-width: 0` or `minmax(0, 1fr)`.', 'Then decide about the content: `overflow-wrap`, `max-width: 100%`, or a named scroll area for tables. Do not hide it, and test at 320 px.'],
      code: { lang: 'css', tags: ['css', 'flexbox', 'grid'], src: ".list {\n  display: grid; gap: 1rem;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));\n}\n.text { flex: 1; min-width: 0; overflow-wrap: break-word; }\n.scroll { overflow-x: auto; } /* tabindex=\"0\" role=\"region\" aria-label */" }
    }
  });
})();
