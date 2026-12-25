(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the window (200 px, drawn half as big) with the rows, and the numbers.
  const fr = (rows, place, top, total, note, k = 'd-dim') => `${rows.map(([t, y, h, c]) => B(70, 76 + y / 2, 190, h / 2 - 3, c, [t, R])).join('')}<rect class="f-none" x="54" y="75" width="222" height="100" rx="6"/>${T(286, 130, 'window', S)}${[['place', place, 'f-yellow'], ['scrollTop', top, 'f-blue'], ['Day 6 begins at', total, 'f-grey']].map(([n, v, c], i) => `${T(420 + i * 118, 60, n, S + ' d-mid')}${B(366 + i * 118, 72, 108, 42, c, [v, 'd-mono d-small d-bold'])}`).join('')}${T(538, 156, note, k + ' d-small d-mid')}`;

  registerGuide('virtualized-list-dynamic-heights', {
    schema: 2,
    id: 'virtualized-list-dynamic-heights', track: 'machine', order: 26, level: 'Hard',
    title: 'Virtualized List with Dynamic Row Heights',
    concepts: ['react', 'virtualization', 'performance', 'ResizeObserver', 'algorithms', 'machine coding'],
    build: {
      time: '75 min',
      needs: [
        'Only visible rows are in the page',
        'Rows may have any height',
        'No jumping when heights are measured',
        'Scroll to a row, and keyboard support'
      ]
    },
    verified: '2026-12-25',
    goal: 'The weather station on Mount Corrie has kept a diary for 27 years: 10,000 days, one line on some of them, half a page on others. The page shows only the days that are visible right now. But how high is a day that nobody has drawn yet? One has to guess, and every wrong guess pushes the text away under the eyes of the reader. By the end of this guide you will be able to build this list as a component, with one idea that removes nearly all the jumps: remember a **place** in the text, not a number of pixels.',
    question: ['Build a list for 10,000 entries of different heights that keeps only the visible ones in the page, does not jump, can go to any entry and works with the keyboard.'],
    ask: [
      'How do you know where row 7,000 begins, if most rows have **never been drawn**?',
      'How do you find the first visible row **quickly**?',
      'What happens to the reader when a row **above** turns out to be higher than guessed?',
      'What becomes of the **focus** when its row leaves the page?'
    ],
    plain: 'A very long text, but only the piece in the window exists. How do you make it feel as if everything were there, although you do not know how long the rest is?',
    expects: [
      'That you guess first, then **measure**, then correct.',
      'That you store heights by the **id** of the entry and not by its position.',
      'That you find the first row by **halving** the search area.',
      'That the position on the screen is tied to an **entry**.',
      'That you name the price: search in the page, screen readers, focus. And that you ask whether it is needed.'
    ],
    words: [
      ['Virtual list', 'Only the rows near the window are in the document.'],
      ['Window', 'The visible part of the list, here 480 pixels high.'],
      ['Estimate', 'The height that is assumed for a row until it has been measured.'],
      ['`ResizeObserver`', 'The browser reports how big an element is, and again whenever this changes.'],
      ['Beginnings', 'A list of numbers: at which pixel each row begins. Each one is the sum of all heights before it.'],
      ['Binary search', 'Look in the middle, throw away one half, and again.'],
      ['Extra rows', 'A few rows above and below the window that are drawn too.'],
      ['Place', 'An entry and a distance: "Day 4,711, 12 pixels in".'],
      ['`scrollTop`', 'How many pixels of the list lie above the window.'],
      ['Spacer', 'An empty element that is as high as the whole list, so that the scroll bar is right.'],
      ['`translateY`', 'Moves a row to its place without a new layout of the others.'],
      ['`overflow-anchor`', 'The browser has an anchor of its own for scrolling. Here it is switched off.'],
      ['`flushSync`', 'React draws at once and not a little later.'],
      ['`aria-setsize`', 'Tells a screen reader how many entries there really are.']
    ],
    prereqs: [['virtualisation', 'the idea, with rows of the same height'], ['infinite-scroll-feed', 'loading more at the end'], ['reflow-repaint-composite', 'layout and paint']],
    analogy: {
      title: 'the bookmark in the weather diary',
      paras: [
        'Tamsin reads the old diaries of the weather station, which are being typed up at the moment. If she wrote down "I am at 1.52 metres from the cover", this would be wrong as soon as somebody adds a page at the front. So she puts in a bookmark: "17 May, third line". Whatever happens before it, she finds her place again.',
        'Euan has to say how thick the finished book will be. He has typed up forty days and takes the average for the rest. With every day that is finished, his number gets better, and nobody minds, as long as the bookmark stays at 17 May.'
      ]
    },
    figures: [
      {
        id: 'place', viewBox: '0 0 720 222', title: 'A pixel, or a place?',
        desc: 'The same position, stored in two ways. As a pixel: 400. As a place: Day 6, 0 pixels in. Then Day 5, above the window, turns out to be 140 high instead of 80. The pixel 400 now lies in the middle of Day 5. The place Day 6 is at 460, and the list is moved there.',
        caption: 'Pixels change their meaning whenever something **above** changes. A place does not.',
        svg: `${B(14, 20, 200, 76, 'f-grey', ['scrollTop = 400', 'd-mono d-bold d-small'], ['a number', S])}${B(14, 126, 200, 76, 'f-yellow', ['Day 6, 0 px in', 'd-mono d-bold d-small'], ['a place', S])}${T(360, 24, 'Day 5: 140 high, not 80', S + ' d-mid')}${A('M214 58 H476', '-bad')}${A('M214 164 H476', '-good')}${B(480, 20, 226, 76, 'f-red', ['middle of Day 5', 'd-bold d-small'], ['everything slips by 60 px', S])}${B(480, 126, 226, 76, 'f-green', ['still Day 6', 'd-bold d-small'], ['scrollTop becomes 460', S])}`
      },
      {
        id: 'tops', viewBox: '0 0 720 236', title: 'Which row lies at pixel 300?',
        desc: 'Eight rows with the heights 40, 120, 80, 60, 80, 80, 80, 80. The beginnings are 0, 40, 160, 240, 300, 380, 460, 540. Search for 300: middle of 0 to 7 is 4, it begins at 300, not behind it, so look from 4 on. Middle 6 begins at 460, too far. Middle 5 begins at 380, too far. Result: row 4.',
        caption: 'Three looks for 8 rows, **14** for 10,000, 17 for 100,000. Each look throws away half of the rest.',
        svg: `${T(14, 26, 'height', S)}${T(14, 72, 'begins at', S)}${[[40, 0], [120, 40], [80, 160], [60, 240], [80, 300], [80, 380], [80, 460], [80, 540]].map(([h, t], i) => `${B(92 + i * 77, 8, 70, 30, i < 4 ? 'f-green' : 'f-grey', [h + (i < 4 ? '' : ' ?'), M])}${B(92 + i * 77, 52, 70, 34, i === 4 ? 'f-yellow' : 'f-blue', [String(t), 'd-mono d-small d-bold'])}`).join('')}${T(14, 122, 'look 1', S)}${L('M92 118 H701')}${B(400, 104, 70, 28, 'f-green', ['300: fits', R])}${T(14, 162, 'look 2', S)}${L('M400 158 H701')}${B(554, 144, 70, 28, 'f-red', ['too far', R])}${T(14, 202, 'look 3', S)}${L('M400 198 H547')}${B(477, 184, 70, 28, 'f-red', ['too far', R])}${T(110, 232, 'green: measured, ? : estimated', S)}${T(435, 226, 'row 4', 'd-good d-small d-mid')}`
      },
      {
        id: 'jumps', viewBox: '0 0 720 234', title: 'Twenty steps upwards, 100 pixels each',
        desc: 'Bars for each of 20 steps: how many pixels more or less than 100 the text has moved, in the version with pixels: 0, 219, minus 1, 0, minus 38, 0, 144, minus 26, 97, 69, 0, 109, 105, 0, minus 39, 0, 131, minus 17, 0, 177. In the version with a place: all below 1.',
        caption: 'Measured: the version with pixels slipped by up to **219** pixels in one step. With a place, never by a whole pixel.',
        svg: `${L('M40 172 H700')}${[0, 219, -1, 0, -38, 0, 144, -26, 97, 69, 0, 109, 105, 0, -39, 0, 131, -17, 0, 177].map((v, i) => { const h = Math.max(2, Math.abs(v) * .62), x = 48 + i * 33; return `<rect class="${Math.abs(v) < 2 ? 'f-green' : 'f-red'}" x="${x}" y="${v >= 0 ? 172 - h : 172}" width="22" height="${h}" rx="3"/>${Math.abs(v) > 60 ? T(x + 11, 166 - h, String(v), S + ' d-mid') : ''}`; }).join('')}${T(40, 222, 'extra pixels in each step, though the finger moved 100 each time', S)}`
      },
      {
        id: 'ids', viewBox: '0 0 720 216', title: 'Whose height is this?',
        desc: 'Before: positions 0, 1, 2 hold Day 1 with 120, Day 2 with 40, Day 3 with 90. A new entry is added at the top. Stored by position: the new entry gets 120, Day 1 gets 40, Day 2 gets 90, all wrong. Stored by id: Day 1 keeps 120, Day 2 40, Day 3 90, the new one is estimated.',
        caption: 'After adding one entry at the top, **every** height by position belongs to its neighbour.',
        svg: `${T(120, 24, 'before', 'd-bold d-small d-mid')}${T(370, 24, 'stored by position', 'd-bold d-small d-mid')}${T(612, 24, 'stored by id', 'd-bold d-small d-mid')}${[['Day 1', 120], ['Day 2', 40], ['Day 3', 90]].map(([n, h], i) => B(30, 78 + i * 42, 180, 34, 'f-grey', [n + ': ' + h, M])).join('')}${[['new', 120, 'f-red'], ['Day 1', 40, 'f-red'], ['Day 2', 90, 'f-red'], ['Day 3', '80 ?', 'f-orange']].map(([n, h, k], i) => B(280, 36 + i * 42, 180, 34, k, [n + ': ' + h, M])).join('')}${[['new', '80 ?', 'f-orange'], ['Day 1', 120, 'f-green'], ['Day 2', 40, 'f-green'], ['Day 3', 90, 'f-green']].map(([n, h, k], i) => B(522, 36 + i * 42, 180, 34, k, [n + ': ' + h, M])).join('')}${A('M210 120 H274')}`
      },
      {
        id: 'cost', viewBox: '0 0 720 194', title: 'What does it cost to calculate everything again?',
        desc: 'All beginnings calculated again: 10,000 rows 0.8 milliseconds, 100,000 rows 10.8 milliseconds, 1,000,000 rows 365 milliseconds. One frame has 16.7 milliseconds. Finding a row costs less than a thousandth of a millisecond.',
        caption: 'For 10,000 rows, the simple loop is **fast enough**. A clever tree would only pay off from about 100,000 on.',
        svg: `${[['10,000 rows', .77, '0.8 ms', 'f-green'], ['100,000 rows', 10.83, '10.8 ms', 'f-orange'], ['1,000,000 rows', 365, '365 ms', 'f-red']].map(([n, v, t, k], i) => `${T(14, 48 + i * 48, n, R)}<rect class="${k}" x="150" y="${26 + i * 48}" width="${Math.min(480, Math.max(4, v * 18))}" height="34" rx="6"/>${T(160 + Math.min(480, Math.max(4, v * 18)), 48 + i * 48, t, 'd-bold d-small')}`).join('')}${L('M450 12 V168', 'd-line d-dash')}${T(450, 186, 'one frame, 16.7 ms', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'measure', viewBox: '0 0 720 222', title: 'A row above is measured',
      desc: 'Seven frames with the window, the rows around it, and three numbers: place, scrollTop and beginning of Day 6. 1: jump to Day 6, five rows of 80 above are only guessed. 2: Day 5 is drawn as an extra row. 3: it is really 140 high. 4: Day 6 now begins at 460. 5: with pixels, everything slips. 6: with a place, scrollTop becomes 460. 7: scrolling up by 100.',
      svg: `<g class="step-frame" data-caption="Step 1: Tamsin jumps to Day 6. The five days before it have never been drawn. Each is assumed to be 80 pixels high, so Day 6 should begin at 400.">${fr([['Day 6', 0, 100, 'f-blue'], ['Day 7', 100, 100, 'f-blue']], 'Day 6 + 0', '400', '400', '5 x 80, all of it guessed')}</g>
        <g class="step-frame" data-caption="Step 2: Day 5 and Day 8 are drawn as well, as extra rows outside of the window. Nobody sees them. For Day 5, a height of 80 is still assumed.">${fr([['Day 5, 80 ?', -80, 80, 'f-grey'], ['Day 6', 0, 100, 'f-blue'], ['Day 7', 100, 100, 'f-blue'], ['Day 8', 200, 80, 'f-grey']], 'Day 6 + 0', '400', '400', 'one extra row on each side')}</g>
        <g class="step-frame" data-caption="Step 3: the ResizeObserver reports. There was a storm on Day 5, and the entry is 140 pixels high. The estimate was 60 too low.">${fr([['Day 5, really 140', -140, 140, 'f-orange'], ['Day 6', 0, 100, 'f-blue'], ['Day 7', 100, 100, 'f-blue'], ['Day 8', 200, 80, 'f-grey']], 'Day 6 + 0', '400', '400', '60 pixels more than guessed', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the beginnings are calculated again. Day 6 now begins at 4 x 80 + 140 = 460. The question is what happens to the window.">${fr([['Day 5', -140, 140, 'f-green'], ['Day 6', 0, 100, 'f-blue'], ['Day 7', 100, 100, 'f-blue'], ['Day 8', 200, 80, 'f-grey']], 'Day 6 + 0', '400 ?', '460', 'the number 400 is out of date')}</g>
        <g class="step-frame" data-caption="Step 5: the usual version leaves scrollTop at 400. Then the last 60 pixels of Day 5 appear at the top, and Day 6 slips down, though nobody has touched anything.">${fr([['Day 5', -80, 140, 'f-red'], ['Day 6', 60, 100, 'f-red'], ['Day 7', 160, 80, 'f-red']], '-', '400', '460', 'the text slips by 60 pixels', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: our version knows the place, Day 6 and 0 pixels. It calculates scrollTop from it: 460. In the window, nothing has moved. This happens before the browser paints.">${fr([['Day 5', -140, 140, 'f-green'], ['Day 6', 0, 100, 'f-blue'], ['Day 7', 100, 100, 'f-blue'], ['Day 8', 200, 80, 'f-grey']], 'Day 6 + 0', '460', '460', 'nothing has moved', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: now she scrolls up by 100 pixels herself. The new place is Day 5, 40 pixels in. Day 4 is drawn as the next extra row and will be measured in the same way.">${fr([['Day 5', -40, 140, 'f-blue'], ['Day 6', 100, 100, 'f-blue'], ['Day 7', 200, 80, 'f-grey']], 'Day 5 + 40', '360', '460', '100 pixels, and not one more', 'd-good')}</g>`
    }],
    bigPicture: [
      'With rows of the same height, everything is multiplication: row 7,000 begins at 7,000 times 80. With different heights, one has to add up, and most of the numbers are not known. So the list works with **estimates** that turn into real heights one after the other. This means that the length of the list changes all the time, and so does the position of everything in it.',
      'Most solutions store `scrollTop` and try to repair it: "this row was 60 higher, so add 60". It works for a while, until several things happen at once. It is easier the other way round. We store the **place**, an entry and a distance. The pixels are calculated from it, each time anew.',
      { figure: 'place' }
    ],
    stepsIntro: ['The diary of Mount Corrie holds 10,000 days. In the examples a day is between 40 and 199 pixels high, and the estimate is 80. A plan for 75 minutes: the calculation without React (15), drawing and scrolling (15), measuring (15), the place (10), jump and focus (10), tests (10). jsdom has no layout. So the tests **say** how high each entry is, and a rebuilt `ResizeObserver` reports it. How smooth it is in a real browser was not measured.'],
    steps: [
      {
        title: 'calculate the beginnings',
        body: [
          'A loop over all ids: each row begins where the one before it ends. For a height that is not known, take the estimate. The result is a list of 10,001 numbers. The last one is the height of the whole list and goes to the spacer, so that the scroll bar is right.',
          { figure: 'cost' },
          'Is it bad to do this again after each measurement? In an interview, many talk about trees at this point. Measured with Node.js, the simple loop takes 0.8 milliseconds for 10,000 rows. So begin with it, and say from which number on you would do something else.'
        ]
      },
      {
        title: 'find the first row by halving',
        body: [
          { figure: 'tops' },
          'The beginnings are sorted. So one looks in the middle: does this row begin before the pixel we are looking for? Then it may be this one or a later one. If not, it is an earlier one. After 14 looks, one row out of 10,000 is left.',
          'The usual mistake is an endless loop. If two rows are left and the middle is rounded down, it stays at the first one for ever. With `Math.ceil`, it goes on. Test the edges: 0, exactly at a border, one pixel before it, and far beyond the end.'
        ]
      },
      {
        title: 'draw the range and measure it',
        body: [
          'Drawn are all rows from the first to the last visible one, and three extra ones on each side. Each is moved to its beginning with `translateY`.',
          'Each row reports to one `ResizeObserver`. It tells the height at the beginning, and again whenever it changes: a picture is loaded, a font arrives, somebody opens a detail. You do not have to know the reasons.',
          'The browser calls the observer after the layout and **before** painting. With `flushSync`, React draws the correction at this moment, so nobody sees the wrong version. The extra rows have a second task: they are measured before they come into view.'
        ]
      },
      {
        title: 'store the heights by id',
        body: [
          { figure: 'ids' },
          'Heights by position look simpler, and they are right as long as nothing is added, removed or sorted. Then all of them belong to the wrong entry. In the test with five new entries at the top, the rows no longer fitted together.',
          'A `Map` with the id as its key survives all of this. For the same reason, the id is also the `key` in React.'
        ]
      },
      {
        title: 'keep the place, not the pixels',
        body: [
          { stepper: 'measure' },
          'When somebody scrolls, we ask once: which entry is at the upper edge, and how far is it cut off? This is stored. From then on, `scrollTop` is only a **result**. After each change, it is calculated from the place and set in a layout effect.',
          { figure: 'jumps' },
          'Setting `scrollTop` also triggers a scroll event. So the component remembers the number that it has set and ignores this one event. And the browser has an anchor of its own, which would correct a second time. It is switched off with `overflow-anchor: none`.'
        ]
      },
      {
        title: 'get everything else for nothing',
        body: [
          'With the place, other wishes become small. **Go to day 7,000**: the place is "Day 7,000, 0 pixels in". Though thousands of rows above it have never been measured, it stands exactly at the edge, and it stays there while its neighbours are being measured. A version with pixels has to jump, look, and correct several times.',
          '**New entries at the top**: the place does not change, so what is being read stays. **The window gets narrower** and all entries get higher: the same entry stays at the top. All three are a test, and none of them needed a line of code of its own.'
        ]
      },
      {
        title: 'do not lose the keyboard and the ears',
        body: [
          'If somebody has the focus on a button in Day 2 and scrolls away, this row is thrown out, and the focus with it. So the component remembers which row has the focus and keeps drawing it, even if it is 2,000 rows away. It stays in the right order in the document, so that Tab goes on correctly.',
          'The list itself has `tabIndex={0}`, so that one can scroll it with the arrow keys and Page Down. `aria-setsize` and `aria-posinset` tell a screen reader "2 of 10,000". Otherwise it would count only the few rows in the page.',
          { callout: { kind: 'warn', paras: ['Searching in the page finds only what is drawn. If people search for a word in the diary, you need a search field of your own that jumps to the entry. Printing and copying everything do not work either. Say this before the interviewer asks.'] } }
        ]
      }
    ],
    stepsAfter: [
      'What was left out? Lists that grow at the bottom, such as a chat: there the place is "at the very end", and as long as somebody is there, they should stay there. Horizontal lists and grids: the same calculation, once for each direction. And very long lists: browsers limit the height of an element to some ten million pixels. With 100,000 entries of 120 pixels, this is reached. Then one has to show parts, for example one year after the other.',
      'Before all this, try one line of CSS: `content-visibility: auto` with `contain-intrinsic-size`. The browser then leaves out the layout of what is not visible, search and focus go on working, and you write no component. With 10,000 simple rows, this is often enough. With 10,000 rows full of buttons and pictures, mostly not, because React has to create all of them.',
      'And how do you divide the 75 minutes if things go badly? The first version may use one height for all rows. It shows the spacer, the range and the extra rows, and it runs after half an hour. Then replace the multiplication by the list of beginnings, still with the estimate for every row: nothing visible changes, and you can check it. Only then comes the measuring, and with it the jumps. Show the jump to the interviewer before you repair it. It makes clear what the place is for, and it proves that you have understood the problem and not only learned a solution.'
    ],
    staffIntro: 'A staff-level answer adds four points: a better estimate, what really costs time, the decision to build or buy, and scrolling on a phone.',
    staffPoints: [
      { title: 'A better estimate', body: [
        'The mean of the real heights in the example is 119, not 80. So at the beginning, the list seems to be 800,000 pixels long, and in the end it is 1,194,760. The scroll bar gets shorter while one is scrolling. With the average of the rows measured so far, this gets better after a few seconds.',
        'Even better is a value from the content: number of characters divided by the characters in a line, times the line height, plus a picture. Or the server delivers it. It does not have to be right, only close. The place takes care of the rest.'
      ] },
      { title: 'What really costs time', body: [
        'Not the calculation, but the drawing of new rows. While somebody is scrolling fast, dozens of rows come and go in each frame. So `Row` is a `memo`, and it only pays off if `renderItem` does not change with each drawing. Pictures get a fixed size, and heavy parts are filled in when it has become quiet.',
        { callout: { kind: 'staff', paras: ['Measure on the slowest device you support, with the real content of a row. A virtual list with three words in each row always looks good. In reality there is a menu, a picture and a date format in each row.'] } }
      ] },
      { title: 'Build or buy?', body: [
        'In a product, take a library such as TanStack Virtual or React Virtuoso. They know the peculiarities of the browsers. But check your cases: can it go to an unmeasured row, does the text stay when something is added at the top, what becomes of the focus? The third one is mostly left to you.',
        'In the interview, you build it, because it shows how you deal with something that is not known yet.'
      ] },
      { title: 'Scrolling with a swing', body: [
        'On a phone, the list goes on rolling after a swipe. If a script sets `scrollTop` during this time, some browsers stop the movement. Whoever scrolls up into unknown rows then feels a jerk at each correction. Helpful are more extra rows, a better estimate, and correcting only when the movement has ended, with the difference put into the `translateY` of all rows until then. This has to be tried on real devices. It was not tried here.'
      ] }
    ],
    walks: [
      { label: 'layout.js: beginnings and search', lang: 'js',
        code: `// layout.js: where does each row begin? Pure calculation, no React.
export function makeLayout(ids, heights, estimate) {
  const tops = new Float64Array(ids.length + 1);        // tops[i]: where row i begins, tops[n]: the end
  const indexOf = new Map();
  for (let i = 0; i < ids.length; i++) {
    tops[i + 1] = tops[i] + (heights.get(ids[i]) ?? estimate);
    indexOf.set(ids[i], i);
  }

  // the row that lies at pixel y: halve the search area again and again
  function rowAt(y) {
    let low = 0;
    let high = ids.length - 1;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (tops[middle] <= y) low = middle;
      else high = middle - 1;
    }
    return low;
  }

  return { tops, total: tops[ids.length], rowAt, indexOf };
}`,
        notes: [
          'A `Float64Array` holds numbers without gaps and is faster than a normal array of this length.',
          'This file knows neither React nor the browser. It can be tested in one line for each case.'
        ] },
      { label: 'VirtualList.jsx: draw, measure, stay', lang: 'jsx',
        code: `import { memo, useImperativeHandle, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { makeLayout } from './layout';

const Row = memo(function Row({ item, index, top, of, observer, renderItem }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    observer.observe(el);
    return () => observer.unobserve(el);
  }, [observer]);
  return (
    <div ref={ref} role="listitem" data-id={item.id} aria-posinset={index + 1} aria-setsize={of}
      style={{ position: 'absolute', insetInline: 0, top: 0, transform: \`translateY(\${top}px)\` }}>
      {renderItem(item)}
    </div>
  );
});

export function VirtualList({ items, height = 480, estimate = 80, extra = 3, label, renderItem, ref }) {
  const box = useRef(null);
  const [heights] = useState(() => new Map());           // id -> measured height
  const [version, redraw] = useReducer(n => n + 1, 0);
  const place = useRef({ id: items[0]?.id, offset: 0 }); // the truth: this row, this many pixels in
  const expected = useRef(0);
  const [focused, setFocused] = useState(null);

  const ids = useMemo(() => items.map(item => item.id), [items]);
  const layout = useMemo(() => makeLayout(ids, heights, estimate), [ids, heights, estimate, version]);

  const [observer] = useState(() => new ResizeObserver(entries => {
    let changed = false;
    for (const { target, borderBoxSize } of entries) {
      const id = Number(target.dataset.id);
      const now = borderBoxSize[0].blockSize;
      if (Math.abs((heights.get(id) ?? -1) - now) > 0.5) { heights.set(id, now); changed = true; }
    }
    if (changed) flushSync(redraw);                      // before the browser paints
  }));

  // from the place to pixels, for this layout
  const placeIndex = layout.indexOf.get(place.current.id) ?? 0;
  const scrollTop = Math.max(0, Math.min(layout.tops[placeIndex] + place.current.offset, layout.total - height));
  const first = Math.max(0, layout.rowAt(scrollTop) - extra);
  const last = Math.min(items.length - 1, layout.rowAt(scrollTop + height) + extra);

  useLayoutEffect(() => {
    expected.current = scrollTop;
    if (Math.abs(box.current.scrollTop - scrollTop) > 0.5) box.current.scrollTop = scrollTop;
  });

  function onScroll() {
    const now = box.current.scrollTop;
    if (Math.abs(now - expected.current) <= 1) return;   // that was us
    const i = layout.rowAt(now);
    place.current = { id: ids[i], offset: now - layout.tops[i] };
    redraw();
  }

  useImperativeHandle(ref, () => ({
    scrollToRow(id) { place.current = { id, offset: 0 }; redraw(); }
  }), []);

  const rows = [];
  for (let i = first; i <= last; i++) rows.push(i);
  const kept = focused === null ? undefined : layout.indexOf.get(focused);
  if (kept !== undefined && kept < first) rows.unshift(kept);
  if (kept !== undefined && kept > last) rows.push(kept);

  return (
    <div ref={box} role="list" aria-label={label} tabIndex={0} onScroll={onScroll}
      onFocus={e => setFocused(Number(e.target.closest('[data-id]')?.dataset.id) || null)}
      onBlur={() => setFocused(null)}
      style={{ height, overflow: 'auto', position: 'relative', overflowAnchor: 'none' }}>
      <div style={{ height: layout.total }} />
      {rows.map(i => (
        <Row key={ids[i]} item={items[i]} index={i} top={layout.tops[i]} of={items.length}
          observer={observer} renderItem={renderItem} />
      ))}
    </div>
  );
}`,
        notes: [
          'The layout effect without a list of dependencies runs after each drawing. It compares and mostly does nothing.',
          '`Number(...)` for the id, because `data-id` always contains a text. If your ids are texts, leave it out.',
          'If the entry of the place is deleted, the component falls back to the first row. In a real product, one would take the neighbour.'
        ] },
      { label: 'VirtualList.test.jsx: seven tests with made-up heights', lang: 'jsx',
        code: `import { createRef, useState } from 'react';
import { render, screen, cleanup, act } from '@testing-library/react';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { makeLayout } from './layout';
import { VirtualList } from './VirtualList';

// jsdom has no layout, so the test says how high each entry is: between 40 and 199 px
let wide = 1;
const real = id => Math.round((40 + (id * 37) % 160) * wide);
const watched = new Set();
let report;
globalThis.ResizeObserver = class {
  constructor(tell) { report = els => els.length && tell(els.map(el => ({ target: el, borderBoxSize: [{ blockSize: real(+el.dataset.id) }] }))); }
  observe(el) { watched.add(el); this.new ??= []; this.new.push(el); queueMicrotask(() => { const n = this.new.filter(e => watched.has(e)); this.new = []; report(n); }); }
  unobserve(el) { watched.delete(el); }
};

const entries = Array.from({ length: 10_000 }, (_, i) => ({ id: i + 1, text: \`Day \${i + 1}\` }));
const settle = () => act(() => new Promise(r => setTimeout(r, 20)));
const box = () => screen.getByRole('list');
const scroll = async y => { await act(async () => { box().scrollTop = y; box().dispatchEvent(new Event('scroll')); }); await settle(); };
const topOf = el => parseFloat(el.style.transform.slice(11)) - box().scrollTop;      // as seen in the window
const rowOf = id => box().querySelector(\`[data-id="\${id}"]\`);
// what is at the upper edge, and how far is it cut off?
const edge = () => { const el = [...box().querySelectorAll('[data-id]')].find(e => topOf(e) + real(+e.dataset.id) > 0); return [+el.dataset.id, Math.round(topOf(el))]; };

// each row begins where the one before it ends
const seamless = () => { const r = [...box().querySelectorAll('[data-id]')]; return r.slice(1).every((el, i) => Math.abs(topOf(el) - topOf(r[i]) - real(+r[i].dataset.id)) < 1); };

const show = props => render(<VirtualList items={entries} label="Weather diary" renderItem={e => <button>{e.text}</button>} {...props} />);
beforeEach(() => { wide = 1; });
afterEach(() => { cleanup(); watched.clear(); });

test('the right row at each pixel', () => {
  const layout = makeLayout([1, 2, 3, 4], new Map([[1, 40], [2, 120]]), 80);
  expect([...layout.tops]).toEqual([0, 40, 160, 240, 320]);
  expect([0, 39, 40, 159, 160, 999].map(layout.rowAt)).toEqual([0, 0, 1, 1, 2, 3]);
});

test('10,000 entries, but only a few in the page', async () => {
  show();
  await settle();
  expect(box().querySelectorAll('[data-id]').length).toBeLessThan(20);
  expect(rowOf(1).getAttribute('aria-setsize')).toBe('10000');
});

test('scrolling up into rows that were never measured: no jump', async () => {
  show();
  await scroll(400_000);
  let worst = 0;
  for (let step = 0; step < 20; step++) {
    const [id, y] = edge();
    await scroll(box().scrollTop - 100);
    worst = Math.max(worst, Math.abs(topOf(rowOf(id)) - (y + 100)));      // it must move 100 px, not more
  }
  expect(worst).toBeLessThan(1);
});

test('jump to an entry: it stands exactly at the upper edge', async () => {
  const ref = createRef();
  show({ ref });
  await act(async () => ref.current.scrollToRow(7000));
  await settle();
  expect(edge()).toEqual([7000, 0]);
});

test('five new entries at the top: what is being read stays', async () => {
  let add;
  function Page() {
    const [items, setItems] = useState(entries);
    add = () => setItems(old => [...[20001, 20002, 20003, 20004, 20005].map(id => ({ id, text: 'new' })), ...old]);
    return <VirtualList items={items} label="Weather diary" renderItem={e => e.text} />;
  }
  render(<Page />);
  await scroll(5000);
  const before = edge();
  await act(async () => add());
  await settle();
  expect(edge()).toEqual(before);
  expect(seamless()).toBe(true);
});

test('the window gets narrower, everything gets higher: the same entry stays', async () => {
  show();
  await scroll(300_000);
  const [id] = edge();
  wide = 1.7;
  await act(async () => report([...watched]));
  await settle();
  expect(edge()[0]).toBe(id);
});

test('the focus stays, though its row is far away', async () => {
  show();
  await settle();
  act(() => screen.getByRole('button', { name: 'Day 2' }).focus());
  await scroll(200_000);
  expect(document.activeElement.textContent).toBe('Day 2');
  expect(box().querySelectorAll('[data-id]')[0]).toBe(rowOf(2));          // and first in the order
});`,
        notes: [
          'The function `edge` asks what a person would see: which entry is at the top, and how far is it cut off? All tests about jumping compare only this.',
          'If the heights were stored by position, or `scrollTop` were the truth, tests failed. Vitest and Testing Library were replaced by a small stand-in.'
        ] },
      { label: 'the usual correction, and where it ends', lang: 'js',
        code: `// scrollTop is the truth, and it gets repaired
const observer = new ResizeObserver(entries => {
  let shift = 0;
  for (const entry of entries) {
    const i = Number(entry.target.dataset.index);        // position, not id
    const now = entry.borderBoxSize[0].blockSize;
    const old = heights[i] ?? estimate;
    heights[i] = now;
    if (i < firstVisible) shift += now - old;            // only rows above the window
  }
  box.scrollTop += shift;
});

// works for:       a row above gets measured
// fails for:       new entries at the top              nobody was measured, so shift is 0
//                  sorting, removing                   heights belong to the wrong entries
//                  "go to day 7,000"                   where is that? jump, look, repair, look ...
//                  firstVisible from the last drawing  one event too old, one row too many or too few

// without any repair, 20 steps of 100 px upwards slipped by
// 0 219 -1 0 -38 0 144 -26 97 69 0 109 105 0 -39 0 131 -17 0 177   pixels`,
        notes: [
          'This version is not wrong for a list that never changes. In an interview it is a good first step, as long as you say what it cannot do.'
        ] }
    ],
    demos: [
      {
        title: 'The diary of Mount Corrie',
        intro: '10,000 days in a box. Choose what the list remembers and press the buttons. The line below says what stands at the upper edge.',
        markup: `<div class="demo-controls"><label>It remembers <select class="vl-mode"><option value="place">the place</option><option value="pixel">the pixels</option></select></label><button type="button" class="vl-go">Go to day 7,000</button><button type="button" class="vl-up">Up by 100 pixels</button><button type="button" class="vl-add">Five new days at the top</button><button type="button" class="vl-big">Change the text size</button></div>
          <div class="demo-stage"><div class="vl-box" tabindex="0" role="list" aria-label="Weather diary"><div class="vl-space"></div></div><p>Rows in the page: <strong class="vl-n"></strong>, height of the list: <strong class="vl-h"></strong></p></div><p class="demo-readout vl-read" aria-live="polite"></p>`,
        css: '.vl-box{height:240px;overflow:auto;position:relative;overflow-anchor:none;border:1px solid var(--line);border-radius:10px}.vl-row{position:absolute;left:0;right:0;top:0;box-sizing:border-box;border-bottom:1px solid var(--line);padding:6px 12px;overflow:hidden}.vl-box:focus-visible{outline:3px solid #7cc4ff}:root[data-theme="light"] .vl-box:focus-visible{outline-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.vl-box'), H = 240, EST = 80, sky = ['fog', 'storm from the west', 'clear', 'first snow', 'rain', 'frost on the instruments']; let ids = Array.from({ length: 10000 }, (_, i) => i + 1), size = 1, known = new Map(), tops, place = { id: 1, offset: 0 }, px = 0, set = -1, next = 10001; const rows = new Map();
          const real = id => Math.round((40 + (id * 37) % 160) * size), name = id => id > 10000 ? 'New day ' + (id - 10000) : 'Day ' + id.toLocaleString('en-GB');
          function calc() { tops = new Float64Array(ids.length + 1); for (let i = 0; i < ids.length; i++) tops[i + 1] = tops[i] + (known.get(ids[i]) ?? EST); }
          function at(y) { let a = 0, b = ids.length - 1; while (a < b) { const m = Math.ceil((a + b) / 2); if (tops[m] <= y) a = m; else b = m - 1; } return a; }
          const top = () => { const want = $('.vl-mode').value === 'place' ? tops[Math.max(0, ids.indexOf(place.id))] + place.offset : px; return Math.max(0, Math.min(want, tops[ids.length] - H)); };
          function draw() {
            for (let round = 0; round < 6; round++) {
              calc(); const t = top(), a = Math.max(0, at(t) - 3), b = Math.min(ids.length - 1, at(t + H) + 3), want = new Set(ids.slice(a, b + 1)); let changed = false;
              for (const [id, el] of rows) if (!want.has(id)) { el.remove(); rows.delete(id); }
              for (let i = a; i <= b; i++) { const id = ids[i]; let el = rows.get(id); if (!el) { el = G.el('div', { class: 'vl-row', role: 'listitem' }, G.el('strong', {}, name(id)), ': ' + sky[id % 6]); box.append(el); rows.set(id, el); } el.style.height = real(id) + 'px'; el.style.fontSize = size + 'em'; el.style.transform = `translateY(${tops[i]}px)`; el.setAttribute('aria-setsize', String(ids.length)); el.setAttribute('aria-posinset', String(i + 1)); const now = el.offsetHeight || real(id); if (known.get(id) !== now) { known.set(id, now); changed = true; } }
              if (!changed) { $('.vl-space').style.height = tops[ids.length] + 'px'; px = t; set = t; if (Math.abs(box.scrollTop - t) > .5) box.scrollTop = t; break; }
            }
            G.put($('.vl-n'), String(rows.size)); G.put($('.vl-h'), Math.round(tops[ids.length]).toLocaleString('en-GB') + ' px');
          }
          const edge = () => { const t = px, i = at(t); return { id: ids[i], cut: Math.round(t - tops[i]) }; }, words = e => `${name(e.id)}, ${e.cut} pixels in`;
          const remember = () => { const i = at(px); place = { id: ids[i], offset: px - tops[i] }; };
          function moved(e, wish) { const y = tops[ids.indexOf(e.id)] - px, extra = Math.round(y - (wish - e.cut)); return extra === 0 ? 'Nothing slipped.' : `The text slipped by ${Math.abs(extra)} pixels.`; }
          function act(text, f, wish = 0) { const e = edge(); f(); draw(); G.put($('.vl-read'), `${text} At the edge: ${words(edge())}. ` + (wish === null ? '' : moved(e, wish))); }
          box.addEventListener('scroll', () => { if (Math.abs(box.scrollTop - set) <= 1) return; px = box.scrollTop; remember(); draw(); G.put($('.vl-read'), 'At the edge: ' + words(edge()) + '.'); });
          $('.vl-go').addEventListener('click', () => { known = new Map(); act('Jumped, and all heights are forgotten.', () => { place = { id: 7000, offset: 0 }; calc(); px = tops[ids.indexOf(7000)]; }, null); });
          $('.vl-up').addEventListener('click', () => act('Up.', () => { px = Math.max(0, px - 100); remember(); }, 100));
          $('.vl-add').addEventListener('click', () => act('Five days added.', () => { ids = [next, next + 1, next + 2, next + 3, next + 4, ...ids]; next += 5; }));
          $('.vl-big').addEventListener('click', () => act(size === 1 ? 'Bigger text.' : 'Normal text.', () => { size = size === 1 ? 1.5 : 1; known = new Map(); }));
          $('.vl-mode').addEventListener('change', () => { remember(); draw(); G.put($('.vl-read'), 'At the edge: ' + words(edge()) + '.'); }); draw(); G.put($('.vl-read'), 'At the edge: ' + words(edge()) + '.');
        },
        read: 'Choose the pixels, go to day 7,000, and press "Up by 100 pixels" ten times. Then add five days. Do the same with the place.'
      },
      {
        title: 'Looking for the row',
        intro: 'Move the pixel. The list shows where the search looks, one line for each look.',
        markup: `<div class="demo-controls"><label>Number of rows <select class="bs-n"><option value="10000">10,000</option><option value="100000">100,000</option><option value="16">16</option></select></label><label>Position in the list <input type="range" class="bs-y" min="0" max="1000" value="700"> <output class="bs-yv"></output></label></div>
          <div class="demo-stage"><ol class="bs-list"></ol></div><p class="demo-readout bs-read" aria-live="polite"></p>`,
        css: '.bs-list{margin:0;padding-left:2em;columns:2;column-gap:2em;font-family:ui-monospace,monospace;font-size:.85rem}@media(max-width:560px){.bs-list{columns:1}}',
        js(root, G) {
          const $ = s => root.querySelector(s); let n = 0, tops;
          function run() {
            if (+$('.bs-n').value !== n) { n = +$('.bs-n').value; tops = new Float64Array(n + 1); for (let i = 0; i < n; i++) tops[i + 1] = tops[i] + 40 + ((i + 1) * 37) % 160; }
            const y = Math.min(tops[n] - 1, Math.round(tops[n] * $('.bs-y').value / 1000)), f = x => x.toLocaleString('en-GB'), out = []; let a = 0, b = n - 1;
            while (a < b) { const m = Math.ceil((a + b) / 2), ok = tops[m] <= y; out.push(`row ${f(m)}: ${ok ? 'here or later' : 'earlier'}`); if (ok) a = m; else b = m - 1; }
            G.put($('.bs-yv'), 'pixel ' + f(y)); G.put($('.bs-list'), out.map(t => G.el('li', {}, t)));
            G.put($('.bs-read'), `Row ${f(a)} begins at ${f(tops[a])} and ends at ${f(tops[a + 1])}. ${out.length} looks. One after the other, it would have been ${f(a + 1)}.`);
          }
          $('.bs-n').addEventListener('change', run); $('.bs-y').addEventListener('input', run); run();
        },
        read: 'Ten times as many rows need only three or four more looks.'
      }
    ],
    mistakes: [
      { wrong: 'Remember `scrollTop` and repair it.', right: 'Remember an entry and a distance. Then nothing has to be repaired.' },
      { wrong: 'Store heights by position.', right: 'After adding or sorting they belong to the wrong entries. Take the id.' },
      { wrong: 'Measure all rows first, invisibly.', right: 'Then all of them have been drawn, and nothing is won. Guess, and measure what is needed.' },
      { wrong: 'A tree for the sums, because a loop is slow.', right: 'For 10,000 rows the loop takes less than a millisecond. Measure first.' },
      { wrong: 'Leave the browser\'s own anchor on.', right: 'Then both correct. `overflow-anchor: none`.' },
      { wrong: 'Throw out the row with the focus.', right: 'The keyboard is lost. Keep this one row in the page.' },
      { wrong: 'A virtual list for 300 rows.', right: 'It costs search, printing and care. Try `content-visibility` or pages first.' }
    ],
    say: [
      'I only draw the rows near the window. A spacer has the height of the whole list, and each row is moved to its place with a transform. For the heights, I begin with an estimate and measure each drawn row with a ResizeObserver. I store them by id.',
      'From the heights I calculate where each row begins, a simple loop. For 10,000 rows this takes less than a millisecond, so I do it again after each measurement. The first visible row is found with binary search, that is 14 looks.',
      'The important decision is what I remember. Not scrollTop, but a place: this entry, so many pixels in. When a row above turns out to be higher, or something is added at the top, I calculate scrollTop from the place, before the browser paints. So nothing jumps, and going to any entry is just setting the place.',
      'I also keep the row with the focus, even if it is far away, and tell screen readers the real number of entries. The price is that searching in the page does not find everything. So first I would ask whether one line of CSS, content-visibility, is enough.'
    ],
    follow: [
      ['How would you do it for a chat that grows at the bottom?', 'The place gets a second form: "at the end". If somebody is within, say, 50 pixels of the end, I remember this instead of an entry. A new message then pulls the list down with it. If somebody has scrolled up, the place is an entry as usual, nothing moves, and a small button says "3 new messages". Old messages loaded at the top are the case that already works.'],
      ['When is a tree worth it?', 'A Fenwick tree finds and changes the sums in about 17 steps for 100,000 rows, instead of a loop over all of them. The loop took 10.8 milliseconds for this, most of one frame. But adding and sorting are harder in a tree. A good step in between: calculate again only from the first changed row on. While scrolling down, that is only the rest, and it is one line.'],
      ['Why is there no scroll event in the calculation of `scrollTop`?', 'Because it goes in one direction. If a person scrolls, the event gives the new place. If anything else changes, the place gives the new `scrollTop`. Setting it triggers an event, too, and this one is recognised and ignored. Without a clear direction, both would influence each other, and the list begins to tremble.'],
      ['How do you handle pictures in the rows?', 'With `width` and `height`, or `aspect-ratio`, so that the room is there before the picture. Then the first measurement is already right. If this is not possible, the `ResizeObserver` reports the change, and thanks to the place nothing above disturbs. But below the picture, the text in the window still slips. No list can prevent this.'],
      ['How do you test it without a browser?', 'The calculation directly. The component in jsdom, by saying how high each entry is and letting a rebuilt observer report it. Then I ask what stands at the edge, before and after. What this cannot show: whether it is smooth and whether something flashes. For that I use a real browser, scroll with a script and count the frames that took too long.']
    ],
    quiz: [
      ['Row 7,000 was never drawn. Where does it begin?', 'At the sum of all heights before it, with the estimate for those that are not known.'],
      ['How many looks does the search need for 10,000 rows?', '14 at most.'],
      ['Day 5 is 140 high instead of 80 and lies above the window. What happens with stored pixels?', 'The text slips by 60 pixels.'],
      ['Why do you store heights by id?', 'So that they still belong to the right entry after adding, removing or sorting.'],
      ['When does a `ResizeObserver` report?', 'At the beginning and on each change of size, after layout and before painting.'],
      ['What does the component do with the focused row that is out of view?', 'It keeps drawing it, in the right order.'],
      ['Which line of CSS should you try first?', '`content-visibility: auto`, together with `contain-intrinsic-size`.']
    ],
    takeaways: [
      'Guess, draw, measure, calculate again.',
      'The place is the truth, pixels are a result.',
      'Heights belong to ids, not to positions.',
      'Halving finds a row out of 10,000 in 14 looks.',
      'A loop is fast enough. Measure before you build a tree.',
      'Going to a row and adding at the top come for nothing.',
      'Keep the row with the focus.',
      'Ask first whether a virtual list is needed.'
    ],
    related: ['virtualisation', 'infinite-scroll-feed', 'gpu-layers-will-change-containment', 'data-table', 'chat-ui-autoscroll-optimistic'],
    staff: [
      'Estimate from the content, or let the server deliver it.',
      'Test with the real content of a row, on the slowest device.',
      'With a library, check: unmeasured target, new at the top, focus.',
      'On a phone, do not set `scrollTop` in the middle of a swing.'
    ],
    sources: [
      ['MDN: ResizeObserver', 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver'],
      ['W3C: Resize Observer', 'https://drafts.csswg.org/resize-observer/'],
      ['MDN: overflow-anchor', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-anchor'],
      ['React: flushSync', 'https://react.dev/reference/react-dom/flushSync'],
      ['MDN: aria-setsize', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-setsize'],
      ['TanStack Virtual', 'https://tanstack.com/virtual/latest'],
      ['MDN: content-visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility']
    ],
    portal: {
      good: [
        'Remember a place (entry id plus pixels into it), not `scrollTop`. Heights: estimate, then `ResizeObserver`, stored by id. Row starts are a running sum (0.8 ms for 10,000 rows), the first row comes from binary search (14 looks).',
        'After every change compute `scrollTop` from the place in a layout effect. That makes measuring above, prepending, resizing and scroll-to-row stable. Keep the focused row mounted, set `overflow-anchor: none`, and try `content-visibility: auto` first.'
      ],
      code: { lang: 'js', tags: ['react', 'virtualization', 'ResizeObserver', 'machine coding'], src: "// place = { id, offset }   the truth\nconst scrollTop = tops[indexOf.get(place.id)] + place.offset;\n\nfunction rowAt(y) {\n  let low = 0, high = ids.length - 1;\n  while (low < high) {\n    const middle = Math.ceil((low + high) / 2);\n    if (tops[middle] <= y) low = middle; else high = middle - 1;\n  }\n  return low;\n}\n// on scroll: place = { id: ids[rowAt(y)], offset: y - tops[rowAt(y)] }" }
    }
  });
})();
