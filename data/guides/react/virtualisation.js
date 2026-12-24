(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`;
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', n = v => v.toLocaleString('en-GB');
  // One stepper frame, scale 1:4. The window shows 15 rows of 40 px, so 150 units. top: scroll position in px;
  // from, to: the rows that exist; fresh: tells which of them are new; lines: the text on the right.
  const fr = (top, from, to, fresh, lines) => {
    let s = `<rect class="f-none" x="20" y="65" width="230" height="150" rx="4"/>`;
    for (let i = from; i < to; i++) {
      const y = 65 + (i * 40 - top) / 4; if (y < 5 || y > 270) continue;
      s += R(30, y + 1, 210, 8, fresh(i) ? 'f-blue' : y > 55 && y < 215 ? 'f-green' : 'f-yellow');
    }
    if (from > top / 40 + 15 || to < top / 40) s += T(135, 145, 'nothing here yet', 'd-bad d-mid');
    const a = Math.ceil(top / 40);
    return s + T(262, 75, 'sheet ' + n(a + 1), S) + T(262, 213, 'sheet ' + n(Math.floor(top / 40) + 15), S) + lines.map(([t, c], i) => T(390, 62 + i * 34, t, c || 'd-text')).join('');
  };

  registerGuide('virtualisation', {
    schema: 2,
    id: 'virtualisation', track: 'react', order: 21, level: 'Medium',
    title: 'How do you render a list of 10,000 rows?',
    concepts: ['react', 'performance', 'rendering', 'virtualisation'],
    verified: '2026-12-24',
    goal: 'An archive shows 10,000 old railway timetables in one list. With all rows in the page, a slow device needs 0.8 seconds before anything appears. With 26 rows it needs a few milliseconds, and the visitor sees no difference. By the end of this guide you will be able to calculate which rows are needed, write such a list by hand in an interview, handle rows of different heights without jumps, keep the focus and the row numbers for screen readers, and say when pages or one line of CSS are the better answer.',
    question: ['How do you render a list of 10,000 rows?'],
    ask: [
      'Why is it slow to put **10,000 rows** into the page at once?',
      'Show the **calculation**: from `scrollTop` to the rows that have to exist.',
      'What changes when the rows have **different heights**?',
      'What does a virtual list **break**, how do you repair it, and when would you choose **pages** or `content-visibility` instead?'
    ],
    plain: 'A list is far longer than the screen. How do you draw only the part that somebody is looking at, so that nobody notices that the rest is missing?',
    expects: [
      'That you ask first whether anybody **needs** all the rows in one list.',
      'That you can do the calculation **without a library**: scroll position divided by row height.',
      'That you keep the **full height**, so that the scroll bar tells the truth.',
      'That you name what gets lost: **find in page, focus, printing, the number of rows**.',
      'That you use a library for **measured heights**, and can say what it does for you.'
    ],
    words: [
      ['Virtual list', 'A list in which only the rows near the visible part exist. Also called windowing.'],
      ['DOM', 'The tree of elements that the browser keeps for a page.'],
      ['Layout', 'The step in which the browser calculates the size and place of every element.'],
      ['Scroll box', 'An element with a fixed height whose content is longer and can be scrolled.'],
      ['`scrollTop`', 'How many pixels of the content have disappeared above the upper edge of the box.'],
      ['Spacer', 'An element without content of its own that is as tall as **all** rows together.'],
      ['Range', 'The numbers of the first and the last row that have to exist now.'],
      ['Overscan', 'A few additional rows above and below the visible part, kept in reserve.'],
      ['Estimate', 'The height that is assumed for a row as long as nobody has measured it.'],
      ['`ResizeObserver`', 'A function of the browser that reports when an element gets another size.'],
      ['Scroll anchoring', 'The browser moves `scrollTop` by itself, so that the text you are reading stays in its place.'],
      ['`content-visibility`', 'A CSS property that lets the browser skip the inside of elements that are out of sight.'],
      ['`aria-rowcount`', 'An attribute that tells screen readers how many rows the whole table has.'],
      ['Focus', 'The element that receives the keys at the moment.']
    ],
    prereqs: [['virtual-dom-reconciliation-keys', 'why each row needs a stable `key`'], ['usestate-vs-useref', 'why each change of state renders the list again'], ['memo-usememo-usecallback', 'how rows that have not changed are skipped']],
    analogy: {
      title: 'the archivist behind the wall',
      paras: [
        'In the reading room of the archive there is a very long table with 10,000 numbered places. Each place belongs to one timetable. A wall stands in front of it, and in the wall is a window on wheels, just wide enough for 15 sheets. The visitor pushes the window along. Behind the wall walks an archivist with a small trolley. She lays out only the sheets behind the window and a few on either side, and picks up the ones that are left behind. The visitor believes that all 10,000 are lying there.',
        'The trick works because of three rules. The table really has its **full length**, otherwise the window would hit the end after a few steps. Every sheet always lies at **its own number**. And there are always **a few more** than can be seen, in case somebody pushes fast. One thing the archivist must never do: take away a sheet while the visitor has a finger on it. That is the focus, and beginners forget it.'
      ]
    },
    figures: [
      {
        id: 'cost', viewBox: '0 0 720 262', title: 'The same list, three ways',
        desc: 'Two groups of bars, drawn to scale. Elements in the page: all rows 60,000, all rows with content-visibility 60,000, virtual list 156. Time until the list is drawn, with the processor slowed down six times: all rows about 800 milliseconds, with content-visibility about 240, virtual list about 3.',
        caption: 'The bars are to scale. The one for the virtual list is there, but it is **thinner than two pixels**.',
        svg: `${T(12, 22, 'elements for the rows', 'd-title')}${[['all rows', 60000, 'f-red'], ['with content-visibility', 60000, 'f-orange'], ['virtual list', 156, 'f-green']].map(([a, v, k], i) => `${T(12, 48 + i * 30, a)}${R(200, 34 + i * 30, Math.max(1.6, v / 60000 * 420), 20, k)}${T(210 + v / 60000 * 420, 49 + i * 30, n(v), 'd-bold')}`).join('')}
          ${T(12, 146, 'time until the list is drawn, on a slowed-down processor', 'd-title')}${[['all rows', 800, 'f-red'], ['with content-visibility', 240, 'f-orange'], ['virtual list', 3, 'f-green']].map(([a, v, k], i) => `${T(12, 174 + i * 30, a)}${R(200, 160 + i * 30, v / 800 * 420, 20, k)}${T(210 + v / 800 * 420, 175 + i * 30, v + ' ms', 'd-bold')}`).join('')}`
      },
      {
        id: 'tall', viewBox: '0 0 720 300', title: 'The full height, and hardly any rows',
        desc: 'On the left the content of the scroll box. Above, a dashed empty part for 2,095 rows, 83,800 pixels tall. In the middle the 26 rows that exist: 5 in reserve, 16 that touch the visible part, 5 in reserve. Below, a dashed empty part for 7,879 rows, 315,160 pixels. On the right the sum: 400,000 pixels, the height of the spacer. The empty parts are drawn much shorter than they are.',
        caption: 'The scroll bar sees **400,000 pixels**. React sees **26 rows**. (The empty parts are not drawn to scale.)',
        svg: `<rect class="f-none d-dash" x="12" y="8" width="220" height="66" rx="4"/>${T(122, 38, '2,095 rows left out', 'd-dim d-mid')}${T(122, 58, '83,800 px', 'd-dim d-mid d-small')}
          ${Array.from({ length: 26 }, (_, i) => R(24, 80 + i * 5, 196, 4, i > 4 && i < 21 ? 'f-green' : 'f-yellow')).join('')}<rect class="f-none" x="16" y="104" width="212" height="77" rx="3"/>
          <rect class="f-none d-dash" x="12" y="216" width="220" height="76" rx="4"/>${T(122, 250, '7,879 rows left out', 'd-dim d-mid')}${T(122, 270, '315,160 px', 'd-dim d-mid d-small')}
          ${T(246, 97, '5 in reserve', 'd-warn d-small')}${T(246, 147, 'the visible part', 'd-good d-small')}${T(246, 201, '5 in reserve', 'd-warn d-small')}
          ${B(410, 20, 298, 60, 'f-grey', ['height of the spacer', S], ['10,000 × 40 = 400,000 px', M])}${B(410, 106, 298, 74, 'f-green', ['rows in the page', S], ['5 + 15 + 1 + 5 = 26', M])}${B(410, 206, 298, 74, 'f-blue', ['place of the row with index 2,100', S], ['top: 2,100 × 40 = 84,000 px', M])}`
      },
      {
        id: 'ruler', viewBox: '0 0 720 236', title: 'From scrollTop to the range',
        desc: 'A ruler with 26 cells, one for each row that exists. An arrow for scrollTop 84,000 points to the beginning of the row with index 2,100. The five cells before it, from 2,095, are in reserve. Then come 16 cells for the visible part, up to 2,115. The five after them are in reserve and end before 2,121. Below stand the three calculations.',
        caption: 'One division and two sums. It costs the same for 100 rows and for **a million**.',
        svg: `${T(168, 20, 'scrollTop = 84,000', 'd-mono d-mid')}${A('M168 28 V52')}
          ${Array.from({ length: 26 }, (_, i) => `<rect class="${i > 4 && i < 21 ? 'f-green' : 'f-yellow'}" x="${49 + i * 24}" y="60" width="22" height="36" rx="3"/>`).join('')}
          ${T(48, 116, '2,095', 'd-mono d-small d-mid')}${T(168, 116, '2,100', 'd-mono d-small d-mid')}${T(529, 116, '2,115', 'd-mono d-small d-mid')}${T(672, 116, '2,121', 'd-mono d-small d-mid')}${T(108, 48, 'reserve', 'd-warn d-small d-mid')}${T(612, 48, 'reserve', 'd-warn d-small d-mid')}${T(360, 48, '15 rows fit, plus 1 that is cut', 'd-good d-small d-mid')}
          ${B(12, 146, 222, 74, 'f-blue', ['first', 'd-bold'], ['84,000 ÷ 40 = 2,100', M])}${B(249, 146, 222, 74, 'f-grey', ['from', 'd-bold'], ['2,100 − 5 = 2,095', M])}${B(486, 146, 222, 74, 'f-grey', ['to (not included)', 'd-bold'], ['2,100 + 15 + 1 + 5', M])}`
      },
      {
        id: 'heights', viewBox: '0 0 720 336', title: 'When the rows are really measured',
        desc: 'Two stacks of the first five rows, drawn to the same scale. Left the estimate: every row is 40 high, so they start at 0, 40, 80, 120 and 160, and end at 200. Right the measured heights 40, 88, 40, 64 and 40: they start at 0, 40, 128, 168 and 232, and end at 272. Everything behind sheet 2 has moved down by 48.',
        caption: 'One taller row moves **every** row behind it. So each row needs a start of its own.',
        svg: `${T(190, 22, 'the estimate: 40 each', 'd-title d-mid')}${T(560, 22, 'measured', 'd-title d-mid')}
          ${[[80, [40, 40, 40, 40, 40], 'f-grey'], [450, [40, 88, 40, 64, 40], 'f-green']].map(([x, hs, k]) => { let y = 0; return hs.map((h, i) => { const s = `${T(x - 10, 47 + y, String(y), 'd-mono d-small d-end')}<rect class="${h > 40 ? 'f-orange' : k}" x="${x}" y="${36 + y}" width="220" height="${h - 2}" rx="4"/>${T(x + 110, 36 + y + h / 2 + 4, 'sheet ' + (i + 1) + (h > 40 ? ', with a remark: ' + h : ''), 'd-text d-mid')}`; y += h; return s; }).join('') + T(x - 10, 47 + y, String(y), 'd-mono d-small d-end d-bold'); }).join('')}
          ${A('M304 136 L410 177', '-bad')}${T(312, 192, 'sheet 3: 48 lower', 'd-bad d-small')}${T(560, 330, '272 instead of 200', 'd-dim d-mid')}`
      },
      {
        id: 'focus', viewBox: '0 0 720 232', title: 'What happens to the link you are standing on',
        desc: 'Two rows. In the upper one the focus is on the link of sheet 2,104. After scrolling 6,000 pixels, 150 rows further, the row is removed and the focus falls back to body. In the lower one the row with the focus is kept, so 27 rows exist, and the focus stays on the link.',
        caption: 'Keep **one more row** than the calculation says: the one with the focus.',
        svg: `${T(12, 22, 'only the rows from the calculation', 'd-title')}${B(12, 34, 190, 60, 'f-blue', ['link of sheet 2,104', 'd-text'], ['has the focus', S])}${A('M202 64 H262', '-bad')}${B(270, 34, 190, 60, 'f-grey', ['scrolled 150 rows on', 'd-text'], ['its row is removed', S])}${A('M460 64 H520', '-bad')}${B(528, 34, 180, 60, 'f-red', ['body has the focus', 'd-text'], ['Enter does nothing', S])}
          ${T(12, 136, 'plus the row with the focus', 'd-title')}${B(12, 148, 190, 60, 'f-blue', ['link of sheet 2,104', 'd-text'], ['has the focus', S])}${A('M202 178 H262', '-good')}${B(270, 148, 190, 60, 'f-grey', ['scrolled 150 rows on', 'd-text'], ['26 + 1 rows exist', S])}${A('M460 178 H520', '-good')}${B(528, 148, 180, 60, 'f-green', ['link of sheet 2,104', 'd-text'], ['still has the focus', S])}`
      }
    ],
    steppers: [{
      id: 'scroll', viewBox: '0 0 720 290', title: 'The window moves along the list',
      desc: 'Seven frames, drawn to scale. A window shows 15 rows. At the start 21 rows exist, and there is no reserve above. After scrolling 120 pixels the reserve below is used up a little. React then adds three rows. A movement within the same row changes nothing. When the scroll bar is pulled to 84,000, the window is empty for a moment, until 26 new rows are there. At the end of the list there is no reserve below.',
      svg: `<g class="step-frame" data-caption="Step 1: the list opens. The first visible row has the index 0. Above it there is nothing, so only the 15 visible rows, the one that may be cut, and 5 in reserve exist: 21 in all.">${fr(0, 0, 21, () => false, [['scrollTop = 0', M], ['first = 0', M], ['rows 0 to 20 exist: 21', 'd-text'], ['yellow: exists, but out of sight', 'd-warn']])}</g>
        <g class="step-frame" data-caption="Step 2: the visitor scrolls by 120 pixels, which is three rows. The browser moves the content by itself, without waiting for React. The same 21 rows still exist. The reserve below covers the gap.">${fr(120, 0, 21, () => false, [['scrollTop = 120', M], ['React has not done anything yet', 'd-text'], ['the reserve is used', 'd-warn']])}</g>
        <g class="step-frame" data-caption="Step 3: the scroll event arrives. 120 divided by 40 is 3, so the state changes from 0 to 3, and React renders. Three rows are added at the bottom. The other 21 have the same key, so they stay as they are.">${fr(120, 0, 24, i => i > 20, [['first = 120 ÷ 40 = 3', M], ['rows 0 to 23 exist: 24', 'd-text'], ['blue: 3 new rows', 'd-accent'], ['the others are not touched', 'd-good']])}</g>
        <g class="step-frame" data-caption="Step 4: another 15 pixels. 135 divided by 40 is 3.375, rounded down again 3. The state does not change, so React does not render. Most scroll events end like this.">${fr(135, 0, 24, () => false, [['scrollTop = 135', M], ['first = 3, as before', M], ['no render', 'd-good d-bold']])}</g>
        <g class="step-frame" data-caption="Step 5: now somebody pulls the scroll bar a long way, to 84,000. No reserve is large enough for this. For a moment the window is empty.">${fr(84000, 0, 24, () => false, [['scrollTop = 84,000', M], ['the 24 rows are far above', 'd-bad'], ['a gap until React has rendered', 'd-bad']])}</g>
        <g class="step-frame" data-caption="Step 6: the event arrives, and React calculates the new range. None of the old rows are needed any more. 26 new ones are created, at their own places. It costs no more than at the beginning.">${fr(84000, 2095, 2121, () => false, [['first = 84,000 ÷ 40 = 2,100', M], ['rows 2,095 to 2,120: 26', 'd-text'], ['reserve above and below', 'd-warn']])}</g>
        <g class="step-frame" data-caption="Step 7: the end of the list. Without a limit, the calculation would ask for rows after the last one. Math.min cuts it off at 10,000. 20 rows exist, and there is nothing below.">${fr(399400, 9980, 10000, () => false, [['scrollTop = 399,400', M], ['first = 9,985', M], ['rows 9,980 to 9,999: 20', 'd-text'], ['Math.min(10,000, …)', M]])}</g>`
    }],
    bigPicture: [
      'On the screen there are perhaps 15 rows. So the question is not how to draw 10,000 rows fast, but how to **avoid** drawing them.',
      { figure: 'tall' },
      'A virtual list consists of two parts. An empty element with the full height makes the scroll bar honest. And a small calculation says which rows have to exist at this moment.'
    ],
    stepsIntro: ['The archive is `timetables.example`. A row is 40 pixels high and shows a number, a line, a year and a link. The box shows 15 rows below its header. The times were measured in Chrome 159 with a production build of React 19.3.1, partly with the processor slowed down six times, to imitate a weak phone.'],
    steps: [
      {
        title: 'find out what all the rows cost',
        body: [
          { figure: 'cost' },
          'One row consists of 6 elements, so 10,000 rows are 60,000. The largest part of the time is not React. It is the **layout**: the browser has to find a place for every element. And 60,000 elements stay in memory as long as the page is open.',
          'It also costs something later. If the list renders again because something else on the page has changed, React compares 10,000 rows. In the test this took 45 ms on the slowed-down processor, for every letter typed into a field next to the list.',
          'Be honest about the size of the problem. On a fast laptop the full list was there after less than 0.2 seconds, because the rows are simple. Pictures and menus in each row change that. The guide about the catalogue with 5,000 products deals with pictures, graphics memory and JavaScript data.'
        ]
      },
      {
        title: 'calculate the range',
        body: [
          { figure: 'ruler' },
          'The browser tells you `scrollTop`: how much has disappeared above. Divide it by the height of a row and round down. This gives the index of the **first** visible row.',
          '`from` is the first row minus the reserve, but not below 0. `to` is the first row plus the 15 that fit, plus 1, plus the reserve, but not beyond the end. Why plus 1? If you scroll by half a row, one row is cut at the top and one at the bottom, so 16 rows can be seen.',
          'An index begins at 0. The row with the index 2,100 is therefore sheet 2,101.'
        ]
      },
      {
        title: 'follow the scrolling',
        body: [
          { stepper: 'scroll' },
          'Two details make it fast. The state holds the **index** of the first row and not `scrollTop`. If the new index is the same as the old one, React has nothing to do. And each row has its number as its `key`, so that rows that stay are recognised. With the position in the array as `key`, every row would get new content at every step.',
          'The reserve is a compromise. Without it, white gaps flash up, because the browser scrolls before your code has run. With 100 rows in reserve you pay for rows nobody sees. Between 3 and 10 is a good beginning.'
        ]
      },
      {
        title: 'handle rows of different heights',
        body: [
          'Some timetables have a handwritten remark, and then the row has two or three lines. A division is no longer enough, because there is no single height to divide by.',
          { figure: 'heights' },
          'So for each row you store where it **starts**: the start of the row before it plus its height. To find the first visible row, you search this list for `scrollTop`. The starts are in order, so you can halve the list again and again. For 10,000 rows this takes about 14 steps.',
          'You know the height only when the row has been drawn. So begin with an **estimate**, measure each row when it appears, and correct the starts behind it. The scroll bar changes slightly while you scroll. That does not matter if the estimate is roughly right.'
        ]
      },
      {
        title: 'keep the place',
        body: [
          'One case does disturb people. They jump to sheet 5,000 and then scroll **up**. The rows above are only estimated. Each one that turns out to be taller pushes down everything below it, including the row they are reading. The text jumps.',
          'The repair is one line: if a row **above** the visible part becomes 48 pixels taller, add 48 to `scrollTop`. The content has moved, the window moves with it, and the visitor sees nothing. The second demo shows both. Libraries do this for you.',
          'The same idea helps when new timetables are added at the top. Ten new rows of 40 pixels mean 400 more. And when somebody opens a sheet and comes back, the box is new and starts at 0. So store the first visible sheet, and go back to it before the first picture is drawn.',
          { callout: { kind: 'version', paras: ['Browsers have scroll anchoring for normal content, Safari only since version 27 in September 2026. With absolutely positioned rows, whose places your code decides, I would not rely on it but correct `scrollTop` myself.'] } }
        ]
      },
      {
        title: 'tell everybody that there are more rows',
        body: [
          'Someone with a screen reader hears "table with 27 rows", because only these exist. So say the truth with attributes. `aria-rowcount` on the table is the number of all rows, here 10,001 with the header. `aria-rowindex` on each row is its place, counting from 1. The header is 1, so the row with the index `i` has `i + 2`.',
          { figure: 'focus' },
          'The focus needs care of its own. If the row with the focused link is removed, the focus falls back to the `body`. The keys no longer arrive, and a screen reader may lose its place. So the row with the focus must stay, even if it is far outside.',
          'The way with the Tab key works without additional code, as long as there is a reserve: the next link already exists, the browser scrolls to it, and new rows appear. In the test, 60 presses led from sheet 1 to sheet 61. Give the box itself a `tabIndex` of 0 and a name, so that it can be scrolled with the keyboard.'
        ]
      },
      {
        title: 'ask whether something simpler is enough',
        body: [
          'With Ctrl+F the browser searches the page, and a row that does not exist is not found. In the test, "9000" was found in the full list and not in the virtual one. Printing and "select all" also get only the existing rows. So a virtual list needs a **search field of its own**, and perhaps an export.',
          { table: { title: 'Three ways to show many rows', head: ['', 'Pages of 50', '`content-visibility`', 'Virtual list'], rows: [['Elements', '300', '60,000', '156'], ['Find in page', 'This page only', 'Yes', 'No'], ['Address for a place', 'Yes', 'With an anchor', 'You build it'], ['Focus, screen reader', 'Nothing to do', 'Nothing to do', 'Your task'], ['Good for', 'Search and filters', 'Some hundred rows', 'Logs, tables, endless lists']], note: 'None of the three makes the **download** smaller by itself. For that, the server has to send portions.' } },
          '`content-visibility: auto` is one line of CSS and brought the time down from 800 to 240 ms. But it does not work on the `<tr>` of a real table, only on elements such as `<div>` and `<li>`. In a test in Chrome, not one of 300 table rows was skipped.',
          'For this archive I would begin with a good search and pages of 50. If the historians say that they want to leaf through all years without a break, then the virtual list is worth its price.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to write on the whiteboard' },
      { ordered: ['A box with a fixed height and `overflow: auto`.', 'Inside it an element with the height of all rows.', '`first = Math.floor(scrollTop / rowHeight)`, stored as state.', '`from` and `to` with a reserve, cut off at 0 and at the end.', '`slice(from, to)`, each row at `index * rowHeight`, with a stable `key`.', 'Then say aloud: heights, focus, row numbers, find in page.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: when to use a library, what to test, where the limits of the browser are, and how to decide by numbers.',
    staffPoints: [
      { title: 'By hand in the interview, by library in the product', body: [
        'The version with a fixed height has about 40 lines, and I would accept it in a product too. With measured heights, corrections and lists that grow at the top, it becomes a project of its own.',
        { callout: { kind: 'version', paras: ['TanStack Virtual (`@tanstack/react-virtual` 3.15) gives you only the calculation, and all elements remain yours. That is why the roles and the focus remain **your** task too. The default for `overscan` is 1, which is little. React Compiler skips components that call `useVirtualizer`, and its lint rule `incompatible-library` says so. So put the list into a component of its own.'] } }
      ] },
      { title: 'Test what the eye does not notice', body: [
        'A virtual list looks right even when it is broken for others. So I would write four tests. The number of rows stays below 40 after a long scroll. The focused link is still focused after scrolling. Tab goes from sheet to sheet without a gap. And the row numbers in `aria-rowindex` are right in the middle of the list.',
        'They need a real browser. In a simulated one such as jsdom there is no layout, so every height is 0, and many virtual lists show nothing at all.'
      ] },
      { title: 'There is a tallest element', body: [
        'A browser cannot make an element as tall as you like. In Chrome 159 the end is at about 33.5 million pixels. With rows of 40 pixels, this is enough for 838,000. Other browsers have a limit too, and it may be lower.',
        { callout: { kind: 'staff', paras: ['Behind this limit, one maps the scroll position to the rows by a proportion. I would rather ask who scrolls through a million rows. Mostly the answer is a filter by year.'] } }
      ] },
      { title: 'Decide by numbers, and write them down', body: [
        'I would measure on the weakest device that has to be supported: time until the list is there, time for a new render, number of elements. If 500 simple rows appear after 60 ms, nobody needs a virtual list, and nobody has to maintain one.',
        'A virtual list is a loan. You get speed at once, and you pay with find in page, focus, printing and tests, for years.'
      ] }
    ],
    walks: [
      { label: 'SheetList.jsx: by hand, with a fixed row height', lang: 'jsx',
        code: `// SheetList.jsx: 10,000 rows, 26 of them in the page
import { memo, useState } from 'react';

const ROW = 40, FIT = 15, SPARE = 5;

const SheetRow = memo(function SheetRow({ sheet, index }) {
  return (
    <div role="row" aria-rowindex={index + 2} className="sheet" style={{ top: index * ROW }}>
      <span role="cell">{sheet.number}</span>
      <span role="cell">{sheet.line}</span>
      <span role="cell">{sheet.year}</span>
      <span role="cell"><a href={'/sheets/' + sheet.number}>Open</a></span>
    </div>
  );
});

export function SheetHead() {
  return (
    <div role="row" aria-rowindex={1} className="head">
      {['Number', 'Line', 'Year', 'Sheet'].map(h => <span role="columnheader" key={h}>{h}</span>)}
    </div>
  );
}

export function SheetList({ sheets }) {
  const [first, setFirst] = useState(0);
  const from = Math.max(0, first - SPARE);
  const to = Math.min(sheets.length, first + FIT + 1 + SPARE);

  return (
    <div className="box" tabIndex={0} role="region" aria-label="Timetable sheets"
      onScroll={e => setFirst(Math.floor(e.currentTarget.scrollTop / ROW))}>
      <div role="table" aria-label="Timetable sheets" aria-rowcount={sheets.length + 1}>
        <SheetHead />
        <div role="rowgroup" className="all" style={{ height: sheets.length * ROW }}>
          {sheets.slice(from, to).map((sheet, i) =>
            <SheetRow key={sheet.number} sheet={sheet} index={from + i} />)}
        </div>
      </div>
    </div>
  );
}`,
        notes: [
          '`setFirst` is called at every scroll event, but mostly with the same number. React then stops at once, without rendering the rows.',
          '`rowgroup` has the full height of 400,000 pixels. Each row stands at `index * ROW` inside it. Nothing has to be moved when other rows come or go.',
          'The header is 40 pixels high and sticks to the top. It moves the rows down by 40 and covers 40, so the calculation is still right.',
          '`memo` skips rows that stay. While you scroll by one row, one is created and one is removed, and the other 25 do nothing.'
        ] },
      { label: 'row-heights.js: starts, search and correction', lang: 'js',
        code: `// row-heights.js: where does each row start, if every row has its own height?
export function createHeights(count, estimate) {
  const measured = new Map();
  let starts = null;

  function layout() {
    if (starts) return starts;
    starts = [0];
    for (let i = 0; i < count; i++) starts.push(starts[i] + (measured.get(i) ?? estimate));
    return starts;
  }

  return {
    total: () => layout()[count],
    startOf: i => layout()[i],
    // The last row that starts at or above this position, found by halving.
    rowAt(top) {
      let low = 0, high = count - 1;
      while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        if (layout()[middle] <= top) low = middle; else high = middle - 1;
      }
      return low;
    },
    // Returns by how much scrollTop has to be moved, so that nothing jumps.
    measure(i, height, scrollTop) {
      const old = measured.get(i) ?? estimate;
      const above = layout()[i] < scrollTop;
      measured.set(i, height);
      if (height !== old) starts = null;
      return above ? height - old : 0;
    }
  };
}`,
        notes: [
          '`layout` adds up the heights: measured where possible, otherwise estimated. It is done only once after each change.',
          '`rowAt` halves the list at every step. For 10,000 rows it needs 14 steps, where a search from the front would need up to 10,000.',
          '`measure` returns the correction for `scrollTop`. It is 0 for rows that start inside the visible part or below it, because these do not push anything you are reading.',
          'For the five rows of the drawing, `startOf` gives 0, 40, 128, 168 and 232.'
        ] },
      { label: 'Archive.jsx: with TanStack Virtual, measured rows and a kept focus', lang: 'jsx',
        code: `// Archive.jsx: rows with remarks of any length, with TanStack Virtual
import { useCallback, useRef, useState } from 'react';
import { defaultRangeExtractor, useVirtualizer } from '@tanstack/react-virtual';
import { SheetHead } from './SheetList.jsx';

export function Archive({ sheets }) {
  const boxRef = useRef(null);
  const [focused, setFocused] = useState(null);

  const virtualizer = useVirtualizer({
    count: sheets.length,
    getScrollElement: () => boxRef.current,
    estimateSize: () => 40,
    overscan: 5,
    getItemKey: useCallback(index => sheets[index].number, [sheets]),
    rangeExtractor: useCallback(range => {
      const rows = defaultRangeExtractor(range);
      if (focused === null || rows.includes(focused)) return rows;
      return [...rows, focused].sort((a, b) => a - b);
    }, [focused])
  });

  return (
    <div ref={boxRef} className="box" tabIndex={0} role="region" aria-label="Timetable sheets">
      <div role="table" aria-label="Timetable sheets" aria-rowcount={sheets.length + 1}>
        <SheetHead />
        <div role="rowgroup" className="all" style={{ height: virtualizer.getTotalSize() }}>
          {virtualizer.getVirtualItems().map(({ key, index, start }) => (
            <div key={key} ref={virtualizer.measureElement} data-index={index}
              role="row" aria-rowindex={index + 2} className="sheet"
              style={{ transform: \`translateY(\${start}px)\` }}
              onFocus={() => setFocused(index)} onBlur={() => setFocused(null)}>
              <span role="cell">{sheets[index].number}</span>
              <span role="cell">{sheets[index].line} <small>{sheets[index].remark}</small></span>
              <span role="cell">{sheets[index].year}</span>
              <span role="cell"><a href={'/sheets/' + sheets[index].number}>Open</a></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`,
        notes: [
          '`estimateSize` is the assumption. `ref={virtualizer.measureElement}` measures each row and goes on observing it. The library finds the row by `data-index`, so this attribute must not be missing.',
          '`getItemKey` gives the number of the sheet. The measured heights are then stored by sheet, and they stay right when the list is sorted differently.',
          '`rangeExtractor` decides which rows exist. The default gives the visible ones with the reserve. Ours adds the row with the focus. The rows stay sorted, because `aria-rowindex` has to go up.',
          'In the test the focus was on sheet 2,104. After scrolling 6,000 pixels, 27 rows existed, and the link still had the focus. In `SheetList` it was lost.'
        ] },
      { label: 'archive.css: both lists, and the way without JavaScript', lang: 'css',
        code: `/* archive.css: the classes of both lists */
.box { height: 640px; overflow-y: auto; }
.all { position: relative; }
.head, .sheet {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 90px 1fr 80px 80px;
}
.head { position: sticky; top: 0; z-index: 1; height: 40px; background: Canvas; }
.sheet { position: absolute; top: 0; left: 0; right: 0; min-height: 40px; }

/* The alternative for a few hundred rows: all of them exist */
.long-page .sheet {
  position: static;
  content-visibility: auto;
  contain-intrinsic-size: auto 40px;
}`,
        notes: [
          'The box is 640 high: 40 for the header and 600 for 15 rows. A fixed height is necessary. If the box grew with its content, nothing would scroll in it.',
          'Every row has the same columns in pixels. With columns that follow the content, the widths would jump whenever other rows appear.',
          '`min-height` instead of `height`: a row with a remark may become taller, and then it is measured.',
          'The last block belongs to an ordinary list with all rows. `contain-intrinsic-size` is the estimate here, and `auto` lets the browser remember the real size.'
        ] }
    ],
    demos: [
      {
        title: 'A window on 10,000 timetables',
        intro: 'This list is real, and 6 rows fit into the box. Scroll it, change the reserve, or take away the full height. With the slow archivist, the rows arrive 300 ms late.',
        markup: `<div class="demo-controls"><label>Rows in reserve <select class="vl-spare"><option>0</option><option selected>5</option><option>50</option></select></label><label><span>Full height</span><input type="checkbox" class="vl-full" checked></label><label><span>Slow archivist</span><input type="checkbox" class="vl-slow"></label><button type="button" class="vl-three">Scroll 3 rows down</button><button type="button" class="vl-jump">Go to sheet 5,000</button></div>
          <div class="demo-stage"><div class="vl-box" tabindex="0" role="region" aria-label="Timetable sheets"><div class="vl-all" role="table" aria-label="Timetable sheets" aria-rowcount="10000"></div></div><p>Calculation: <strong class="vl-math"></strong></p></div><p class="demo-readout vl-read" aria-live="polite"></p>`,
        css: '.vl-box{height:240px;overflow-y:auto;border:1px solid var(--line);border-radius:8px}.vl-all{position:relative}.vl-row{position:absolute;left:0;right:0;height:40px;box-sizing:border-box;padding:8px 12px;border-bottom:1px solid var(--line);background:var(--panel);display:flex;gap:16px}.vl-row span:first-child{width:4em}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.vl-box'), all = $('.vl-all'), N = 10000, ROW = 40, FIT = 6, LINES = ['Harbour Line', 'Valley Line', 'Moor Line', 'Coast Line', 'Mill Branch'];
          const f = v => v.toLocaleString('en-GB'); let from = 0, to = 0, timer = 0, gap = 0;
          const missing = () => { const a = Math.floor(box.scrollTop / ROW), b = Math.min(N, Math.ceil((box.scrollTop + 240) / ROW)); let m = 0; for (let i = a; i < b; i++) if (i < from || i >= to) m++; return m; };
          function draw() {
            const spare = Number($('.vl-spare').value), first = Math.floor(box.scrollTop / ROW), kept = new Map([...all.children].map(e => [e.dataset.i, e]));
            from = Math.max(0, first - spare); to = Math.min(N, first + FIT + 1 + spare); all.style.height = ($('.vl-full').checked ? N : to) * ROW + 'px';
            const rows = []; let fresh = 0;
            for (let i = from; i < to; i++) {
              let e = kept.get(String(i)); if (!e) { fresh++; e = G.el('div', { class: 'vl-row', role: 'row', 'aria-rowindex': i + 1, 'data-i': i }, G.el('span', { role: 'cell' }, f(i + 1)), G.el('span', { role: 'cell' }, LINES[i % 5]), G.el('span', { role: 'cell' }, String(1890 + i % 60))); e.style.top = i * ROW + 'px'; }
              rows.push(e);
            }
            if (fresh || rows.length !== kept.size) G.put(all, rows);
            G.put($('.vl-math'), f(Math.round(box.scrollTop)) + ' ÷ 40 = row ' + f(first) + '. From ' + f(from) + ' to ' + f(to - 1) + '.');
            G.put($('.vl-read'), (to - from) + ' of 10,000 rows exist. ' + ($('.vl-full').checked ? '' : 'For the scroll bar the list ends at sheet ' + f(to) + '. ') + (gap ? 'Before they came, ' + gap + ' of the visible rows were white.' : ''));
          }
          function moved() { if (!$('.vl-slow').checked) { gap = 0; draw(); return; } gap = Math.max(gap, missing()); clearTimeout(timer); timer = setTimeout(() => { draw(); gap = 0; }, 300); G.put($('.vl-read'), gap ? gap + ' of the visible rows are white at the moment.' : 'The new rows are late, but the reserve fills the gap.'); }
          box.addEventListener('scroll', moved); ['.vl-spare', '.vl-full', '.vl-slow'].forEach(s => $(s).addEventListener('change', () => { gap = 0; draw(); }));
          $('.vl-three').addEventListener('click', () => { box.scrollTop += 3 * ROW; }); $('.vl-jump').addEventListener('click', () => { box.scrollTop = 4999 * ROW; });
          draw();
        },
        read: 'Tick "Slow archivist" and scroll three rows, first with 5 in reserve and then with 0. The reserve hides the delay, but not after the jump to sheet 5,000. Without the full height you cannot even get there.'
      },
      {
        title: 'Scrolling up into rows that nobody has measured',
        intro: 'Two of every five sheets have a remark and are taller than the estimate of 40. Go to sheet 5,000 and scroll up. The line below says how far the sheet under your eyes has really moved.',
        markup: `<div class="demo-controls"><label><span>Correct scrollTop</span><input type="checkbox" class="hj-fix"></label><button type="button" class="hj-start">Go to sheet 5,000</button><button type="button" class="hj-up">Scroll 40 px up</button></div>
          <div class="demo-stage"><div class="hj-box" tabindex="0" role="region" aria-label="Sheets with remarks"><div class="hj-all"></div></div><p>Jumps so far: <strong class="hj-count"></strong></p></div><p class="demo-readout hj-read" aria-live="polite"></p>`,
        css: '.hj-box{height:240px;overflow-y:auto;overflow-anchor:none;border:1px solid var(--line);border-radius:8px}.hj-all{position:relative}.hj-row{position:absolute;left:0;right:0;box-sizing:border-box;padding:8px 12px;border-bottom:1px solid var(--line);background:var(--panel)}.hj-row.is-eye{outline:3px solid var(--accent);outline-offset:-3px}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.hj-box'), all = $('.hj-all'), N = 10000, REAL = [40, 88, 40, 64, 40], f = v => v.toLocaleString('en-GB'); let known, starts, jumps, eye = -1;
          const layout = () => { starts = [0]; for (let i = 0; i < N; i++) starts.push(starts[i] + (known.get(i) || 40)); };
          const rowAt = top => { let low = 0, high = N - 1; while (low < high) { const mid = Math.ceil((low + high) / 2); if (starts[mid] <= top) low = mid; else high = mid - 1; } return low; };
          function draw() {
            for (let round = 0; round < 8; round++) {
              const from = Math.max(0, rowAt(box.scrollTop) - 2), to = Math.min(N, rowAt(box.scrollTop + 240) + 3), rows = [];
              for (let i = from; i < to; i++) { const e = G.el('div', { class: 'hj-row' + (i === eye ? ' is-eye' : '') }, 'Sheet ' + f(i + 1) + (REAL[i % 5] > 40 ? ', with a remark in ink' : '')); e.style.height = REAL[i % 5] + 'px'; e.style.top = starts[i] + 'px'; e.dataset.i = i; rows.push(e); }
              all.style.height = starts[N] + 'px'; G.put(all, rows);
              let shift = 0, changed = false; for (const e of rows) { const i = Number(e.dataset.i), h = e.offsetHeight, old = known.get(i) || 40; if (!known.has(i)) known.set(i, h); if (h !== old) { changed = true; if (starts[i] < box.scrollTop) shift += h - old; } }
              if (!changed) return; layout(); all.style.height = starts[N] + 'px'; if ($('.hj-fix').checked && shift) box.scrollTop += shift;
            }
          }
          const count = () => G.put($('.hj-count'), String(jumps));
          function start() { known = new Map(); jumps = 0; eye = -1; layout(); all.style.height = starts[N] + 'px'; box.scrollTop = starts[4999]; draw(); count(); G.put($('.hj-read'), 'All rows above sheet 5,000 are only estimated, except for the two in reserve.'); }
          function up() {
            eye = rowAt(box.scrollTop + 39); const before = starts[eye] - box.scrollTop; box.scrollTop -= 40; draw(); const way = Math.round(starts[eye] - box.scrollTop - before);
            if (way !== 40) jumps++; count(); G.put($('.hj-read'), 'Sheet ' + f(eye + 1) + ' has moved ' + way + ' px. ' + (way === 40 ? 'That is right.' : 'You scrolled 40, so the text jumped by ' + (way - 40) + '.'));
          }
          box.addEventListener('scroll', draw); $('.hj-up').addEventListener('click', up); $('.hj-start').addEventListener('click', start); $('.hj-fix').addEventListener('change', start);
          start();
        },
        read: 'Press "Scroll 40 px up" some ten times, first without the correction and then with it. The rows and their heights are the same. Only the one line for `scrollTop` makes the difference.'
      }
    ],
    mistakes: [
      { wrong: 'React is too slow for 10,000 rows.', right: 'Most of the time goes into the layout of 60,000 elements. Another framework would create the same ones. Create fewer.' },
      { wrong: 'I keep `scrollTop` in the state.', right: 'Then the list renders at every single pixel. Store the index of the first row, which mostly stays the same.' },
      { wrong: 'The array index is good enough as `key`.', right: 'Use a number that belongs to the row. Otherwise state, focus and measured heights go to the wrong row after sorting or adding.' },
      { wrong: 'More reserve is always better.', right: 'With 100 rows on each side you draw 216 instead of 26. Start with 5, and look at a slow device.' },
      { wrong: 'With a virtual list the page loads faster.', right: 'The download is the same if all 10,000 records are sent. Load portions as well, for example 100 at a time.' },
      { wrong: 'Ctrl+F will find it somehow.', right: 'What does not exist in the page is not found. Offer a search field that looks through the data.' },
      { wrong: 'It scrolls smoothly, so it is finished.', right: 'Now use it without a mouse. Follow the focus, listen to the row numbers, go away and come back, and test on a weak phone.' }
    ],
    say: [
      'First I would ask whether anybody needs 10,000 rows in one list. Often a search with pages is better: every page has an address, find in page works, and nothing is lost for screen readers. Let us say the list is really wanted.',
      'Then I render only what can be seen. A box scrolls, and inside it an element has the height of all rows, 10,000 times 40 pixels, so the scroll bar is right. On scroll I divide scrollTop by the row height and get the first row. I store this index and not scrollTop, so most scroll events do not cause a render. I slice the array from five rows before to five rows after, and place each row at its index times the height.',
      'If the rows have different heights, I store a start for each one, begin with an estimate, and measure what appears. If a row above the visible part turns out taller, I add the difference to scrollTop, so that nothing jumps. For that I would use a library such as TanStack Virtual.',
      'And I say what it costs. Find in page and printing see only the existing rows. I set aria-rowcount and aria-rowindex, and I keep the row with the focus in the page. For a few hundred rows I would rather take content-visibility, which is one line of CSS.'
    ],
    follow: [
      ['Why do you give the rows a `top`, instead of one empty block above them?', 'Both work. With an empty block or a padding above, all existing rows move whenever the block grows, so the browser has to lay them out again. With a place of its own, a row stays where it is as long as it exists. The disadvantage is that a taller row does not push the next one, so for different heights I have to measure.'],
      ['Can you use a real `<table>`?', 'Yes, but not with absolutely positioned rows, because then the columns fall apart. One puts an empty row above and one below, and gives them the missing height. The columns need `table-layout: fixed` with fixed widths, otherwise they change with every new row. The advantage is that the roles come for free.'],
      ['Where do you get the height of the box if it depends on the window?', 'From a `ResizeObserver` on the box. It reports the height at the beginning and after every change, for example when a phone is turned. I store the number of rows that fit. If somebody sets a larger font, the row height changes as well, so I would measure one row. A library observes the box by itself.'],
      ['How do you load the rows from the server bit by bit?', 'The list needs only the total number, and the range tells me what is missing. If the rows 2,095 to 2,120 are not there yet, I load the portion from 2,000 to 2,099 and the next one, and show empty rows of the same height meanwhile. While somebody pulls the scroll bar, I wait a moment before asking, otherwise a request goes out for every place on the way.'],
      ['Does `content-visibility` make virtual lists unnecessary?', 'For some hundred rows, often. The rows exist, so find in page, focus and screen readers go on working. But React still creates and compares every row. In a test with 10,000 rows it took 240 ms instead of 800, and the virtual list 3. All major browsers have had it since September 2025, so I would try it first and measure.']
    ],
    quiz: [
      ['`scrollTop` is 1,000, a row is 40 high, 15 fit, and 5 are in reserve. Which rows exist?', 'From 20 to 45, which is 26 rows. 1,000 ÷ 40 is 25. Minus 5 is 20. 25 + 15 + 1 + 5 is 46, and this one is no longer included.'],
      ['Somebody scrolls from 1,000 to 1,030. How often does `SheetList` draw new rows?', 'Not at all. 1,030 ÷ 40 is 25.75, rounded down still 25. The state is the same, so React stops.'],
      ['The scroll bar jumps to the end after a few steps, and then the list goes on. What is missing?', 'The full height. If the inner element is only as tall as the existing rows, the list seems to end there, and grows again after each step.'],
      ['A row above the visible part was estimated at 40 and is 64. What do you do with `scrollTop`?', 'Add 24. Everything below has moved down by 24, and so the window has to move too. If the row is below the visible part, do nothing.'],
      ['The row with the index 0 has `aria-rowindex="2"`. Is this a mistake?', 'No. ARIA counts from 1, and the header is row 1. So the first timetable is row 2, and `aria-rowcount` is 10,001.'],
      ['A colleague puts `content-visibility: auto` on the `<tr>` elements of a table with 800 rows. Nothing becomes faster. Why?', 'The property has no effect on table rows. Build the list from `<div>` or `<li>` elements with a grid, or divide it into pages.'],
      ['A settings page has 80 rows that render in 5 ms. Do you make the list virtual?', 'No. There is nothing to gain, and you would lose find in page and have to look after the focus.']
    ],
    takeaways: [
      'Draw only the rows that can be seen, plus a few in reserve.',
      'An element with the full height keeps the scroll bar honest.',
      'The first row is `scrollTop` divided by the row height, rounded down.',
      'Store the index of the first row, and not the scroll position.',
      'With different heights, estimate, measure, and correct `scrollTop` for rows above.',
      'Set `aria-rowcount` and `aria-rowindex`, and keep the row that has the focus.',
      'Find in page and printing see only the existing rows, so offer a search of your own.',
      'Try pages or `content-visibility` first, and measure before you decide.'
    ],
    related: ['catalog-5000-dom-gpu-heap', 'virtual-dom-reconciliation-keys', 'inp-5000-filter-optimization', 'memo-usememo-usecallback', 'react-profiler-slow-device-list'],
    staff: [
      'Write the fixed-height version by hand, and take a library as soon as rows are measured.',
      'Test the number of rows, the focus, the Tab key and `aria-rowindex` in a real browser.',
      'Know the limit: in Chrome an element ends at about 33.5 million pixels.',
      'See a virtual list as a loan: speed now, care for focus, search and printing for years.'
    ],
    sources: [
      ['TanStack Virtual: Virtualizer', 'https://tanstack.com/virtual/latest/docs/api/virtualizer'],
      ['MDN: aria-rowcount', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-rowcount'],
      ['MDN: aria-rowindex', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-rowindex'],
      ['MDN: content-visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility'],
      ['MDN: overflow-anchor', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-anchor'],
      ['React Docs: incompatible-library', 'https://react.dev/reference/eslint-plugin-react-hooks/lints/incompatible-library']
    ],
    portal: {
      good: [
        'Keep an element with the full height, calculate the first row from `scrollTop`, and render only the visible rows plus a small reserve, with stable keys.',
        'Name the price: find in page, printing, focus and row numbers. Use `aria-rowcount`, `aria-rowindex` and a kept focused row, or choose pages or `content-visibility`.'
      ],
      code: { lang: 'jsx', tags: ['react', 'performance', 'virtualisation'], src: "const from = Math.max(0, first - SPARE);\nconst to = Math.min(sheets.length, first + FIT + 1 + SPARE);\n\n<div className=\"box\" onScroll={e => setFirst(Math.floor(e.currentTarget.scrollTop / ROW))}>\n  <div style={{ height: sheets.length * ROW, position: 'relative' }}>\n    {sheets.slice(from, to).map((sheet, i) => <SheetRow key={sheet.number} sheet={sheet} index={from + i} />)}\n  </div>\n</div>" }
    }
  });
})();
