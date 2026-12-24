(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: a phone with blocks [height, colour, text], and the running score beside it.
  const fr = (time, blocks, shift, sum, note, k = 'd-dim') => {
    let y = 14;
    const body = blocks.map(([h, c, t]) => { const r = y + h > 232 ? 232 - y : h; const s = r > 8 ? B(28, y, 164, r - 4, c, ...(r > 20 && t ? [[t, 'd-small']] : [])) : ''; y += h; return s; }).join('');
    return `<rect class="f-none" x="20" y="8" width="180" height="228" rx="12"/>${body}${T(240, 40, time, 'd-dim')}${T(240, 86, 'this shift', S)}${T(240, 110, shift, 'd-bold')}${T(420, 86, 'CLS so far', S)}${T(420, 110, sum, (Number(sum) > 0.25 ? 'd-bad' : Number(sum) > 0.1 ? 'd-warn' : 'd-good') + ' d-bold')}
      <rect class="f-none" x="240" y="130" width="440" height="22" rx="4"/><rect class="${Number(sum) > 0.25 ? 'f-red' : Number(sum) > 0.1 ? 'f-orange' : 'f-green'}" x="240" y="130" width="${Math.max(3, Number(sum) * 1100)}" height="22" rx="4"/>${L('M350 124 V160', ' d-dash')}${T(350, 176, '0.1', S + ' d-mid')}${L('M515 124 V160', ' d-dash')}${T(515, 176, '0.25', S + ' d-mid')}${T(240, 214, note, k)}`;
  };

  registerGuide('cls-regression-nextjs-catalog', {
    schema: 2,
    id: 'cls-regression-nextjs-catalog', track: 'react', order: 25, level: 'Hard',
    title: 'Fix a CLS regression on a Next.js catalog route from 0.04 to 0.31',
    concepts: ['react', 'nextjs', 'cls', 'performance'],
    verified: '2026-12-24',
    goal: 'A shop for second-hand bicycles had a calm catalogue page. Since last night it jumps while it loads, people tap on the wrong bike, and the measured value has gone from 0.04 to 0.31. Nobody has released any code. By the end of this guide you will be able to calculate such a shift by hand, find the culprit in a quarter of an hour, repair the five usual causes in a Next.js app, and build a test that notices the next one before your users do.',
    question: ['Fix a CLS regression on a Next.js catalog route from 0.04 to 0.31.'],
    ask: [
      'CLS on `/catalog` jumped overnight from **0.04** to **0.31**. Walk me through your first 15 minutes.',
      'What are the **five most common causes** of a sudden CLS regression on a Next.js route?',
      'How can one **banner** cause a jump of `0.27` just after the page has loaded?',
      'How do you fix **web fonts**, **images without a size**, and **skeletons that do not match** for good?'
    ],
    plain: 'While a page is loading, things suddenly slide down, and you tap on the wrong one. How is this measured, how do you find out what pushes, and how do you prevent it?',
    expects: [
      'That you look for changes in **content**, tests and tags, and not only in the code.',
      'That you can explain the formula: how much moved, times how far.',
      'That you use **data from real visitors** to find the element, separated into phones and computers.',
      'That you **stop the damage first** and repair the cause afterwards.',
      'That you leave something behind that **catches** the next case.'
    ],
    words: [
      ['CLS', 'Cumulative Layout Shift. A score for how much a page jumps without the user having done anything.'],
      ['Layout shift', 'A visible element is suddenly in another place in the next picture.'],
      ['Impact fraction', 'The share of the screen that is touched by the moved elements, before and after together.'],
      ['Distance fraction', 'The longest distance an element moved, divided by the longer side of the screen.'],
      ['Session window', 'A group of shifts with less than one second between them, five seconds long at most.'],
      ['Field data', 'Measurements from real visitors.'],
      ['Attribution', 'Extra information for a measured value: which element, when, and how much.'],
      ['CMS', 'A content system in which editors change texts and banners without a release.'],
      ['Hydration', 'React takes over the finished HTML from the server and connects its events.'],
      ['Skeleton', 'Grey shapes that keep a place until the content comes.'],
      ['Fallback font', 'The font that is used until the web font has arrived.'],
      ['`aspect-ratio`', 'A CSS property that keeps the proportion of width and height, even when a box is empty.'],
      ['Feature flag', 'A switch that turns something on or off without a release.'],
      ['Regression', 'Something that used to be good has become worse.']
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'what the three values measure'], ['hydration-mismatch-production', 'what happens between the HTML and the running app']],
    analogy: {
      title: 'the shelf that somebody pushes',
      paras: [
        'You stand in front of a shelf and reach for the blue helmet. In this moment somebody at the other end pushes a new box in at the beginning of the row. Everything slides along by one box width, and you have the red helmet in your hand. The new box itself has done nothing bad. It is the **sliding of the others** that annoys you.',
        'There are three ways to add a box without annoying anybody. Put it there **before** the shop opens. Leave a **gap** of the right size for it. Or put it **on top** of the shelf, where nothing has to move. If a customer asks "please put my box there", then moving is fine, because they expect it. All repairs of layout shifts are one of these four.'
      ]
    },
    figures: [
      {
        id: 'formula', viewBox: '0 0 720 262', title: 'How much moved, times how far',
        desc: 'A phone before and after. Before: a header of 56 pixels and below it the list of bikes, which fills the remaining 788 pixels. After: a banner of 245 pixels between the header and the list. The list has moved down by 245. On the right the calculation: 788 divided by 844 is 0.93, 245 divided by 844 is 0.29, and the product is 0.27.',
        caption: 'The banner is not counted. What counts is everything **below** it, because that has moved.',
        svg: `${T(90, 20, 'before', 'd-dim d-mid')}<rect class="f-none" x="20" y="30" width="140" height="216" rx="12"/>${B(26, 36, 128, 16, 'f-grey')}${B(26, 56, 128, 182, 'f-blue', 'bikes')}
          ${A('M170 138 H206')}${T(286, 20, 'after', 'd-dim d-mid')}<rect class="f-none" x="216" y="30" width="140" height="216" rx="12"/>${B(222, 36, 128, 16, 'f-grey')}${B(222, 56, 128, 62, 'f-orange', 'banner')}${B(222, 122, 128, 116, 'f-blue', 'bikes')}${A('M366 58 V118', '-bad')}${T(376, 94, '245 px', 'd-bad d-small')}
          ${T(440, 50, 'how much of the screen', S)}${T(440, 74, '788 ÷ 844 = 0.93', M)}${T(440, 116, 'how far', S)}${T(440, 140, '245 ÷ 844 = 0.29', M)}${L('M440 158 H690')}${T(440, 186, '0.93 × 0.29 = 0.27', 'd-mono d-bold d-bad')}${T(440, 212, 'more than 0.25 is "poor",', S)}${T(440, 230, 'and this is only one shift', S)}`
      },
      {
        id: 'screens', viewBox: '0 0 720 246', title: 'The same banner on two screens',
        desc: 'On a phone of 390 by 844 pixels the text wraps into four lines, the button goes below it, and the banner is 245 pixels high. The shift is 0.27. On a computer of 1440 by 900 the text fits into one line, the banner is 72 pixels high, and the distance is divided by the longer side of 1440. The shift is 0.05.',
        caption: 'The person who tested the banner had a **computer**. Always look at the two groups separately.',
        svg: `<rect class="f-none" x="40" y="20" width="110" height="206" rx="12"/>${B(46, 28, 98, 14, 'f-grey')}${B(46, 46, 98, 60, 'f-orange', ['4 lines', 'd-small'], ['+ button', S])}${B(46, 110, 98, 108, 'f-blue')}${T(170, 60, 'phone', 'd-bold')}${T(170, 84, '390 × 844', S)}${T(170, 122, 'banner 245 px', 'd-text d-small')}${T(170, 144, '÷ 844', S)}${T(170, 184, '0.27', 'd-bad d-bold')}
          ${L('M288 20 V226')}<rect class="f-none" x="310" y="34" width="250" height="156" rx="8"/>${B(316, 40, 238, 12, 'f-grey')}${B(316, 56, 238, 14, 'f-orange')}${B(316, 74, 238, 110, 'f-blue')}${T(580, 60, 'computer', 'd-bold')}${T(580, 84, '1440 × 900', S)}${T(580, 122, 'banner 72 px', 'd-text d-small')}${T(580, 144, '÷ 1440', S)}${T(580, 184, '0.05', 'd-good d-bold')}`
      },
      {
        id: 'windows', viewBox: '0 0 720 226', title: 'Only the worst group counts',
        desc: 'A time line from 0 to 10 seconds. Three shifts lie close together: 0.02 at 0.6 seconds, 0.02 at 1.1 and 0.27 at 1.8. They form one session window with 0.31. At 8 seconds an advertisement causes 0.03, which is a window of its own. The CLS is the larger one, 0.31, and not the sum.',
        caption: 'The value is the **largest** group, not the sum of a whole visit. A later shift is not hidden, it only starts a new group.',
        svg: `${B(36, 40, 160, 116, 'f-none')}${L('M20 150 H700')}${[0, 2, 4, 6, 8, 10].map(s => `${L(`M${30 + s * 65} 150 V156`)}${T(30 + s * 65, 174, s + ' s', S + ' d-mid')}`).join('')}
          ${[[0.6, 12, '0.02', 'f-yellow'], [1.1, 12, '0.02', 'f-yellow'], [1.8, 84, '0.27', 'f-red'], [8, 16, '0.03', 'f-yellow']].map(([s, h, v, k]) => `<rect class="${k}" x="${22 + s * 65}" y="${150 - h}" width="18" height="${h}" rx="2"/>${T(31 + s * 65, 143 - h, v, 'd-text d-small d-mid')}`).join('')}${T(116, 28, 'group 1: 0.31', 'd-bad d-mid d-bold')}${T(550, 106, 'group 2: 0.03', 'd-good d-mid')}${T(360, 208, 'CLS = 0.31', 'd-bold d-mid')}`
      },
      {
        id: 'ways', viewBox: '0 0 720 250', title: 'Four ways to add something later',
        desc: 'Four small pages. First: the content is already in the first HTML. Second: an empty place of the right size waits for it. Third: it lies on top of the page and moves nothing. Fourth: it appears directly after a tap. All four have a shift of zero.',
        caption: 'If something late does not fit into one of these four, it will **push**.',
        svg: `${[['in the first HTML', 'the server knows it'], ['a reserved place', 'the size is known'], ['on top', 'nothing moves'], ['after a tap', 'within 500 ms']].map(([a, b], i) => { const x = 14 + i * 178; return `<rect class="f-none" x="${x + 24}" y="16" width="110" height="160" rx="10"/>${B(x + 30, 22, 98, 12, 'f-grey')}${i === 0 ? B(x + 30, 38, 98, 40, 'f-green', 'banner') + B(x + 30, 82, 98, 88, 'f-blue') : i === 1 ? `<rect class="f-none d-dash" x="${x + 30}" y="38" width="98" height="40" rx="6"/>${T(x + 79, 63, 'place', 'd-good d-mid')}` + B(x + 30, 82, 98, 88, 'f-blue') : i === 2 ? B(x + 30, 38, 98, 132, 'f-blue') + B(x + 34, 130, 90, 34, 'f-green', 'banner') : B(x + 30, 38, 98, 24, 'f-purple', ['tap', 'd-small']) + B(x + 30, 66, 98, 34, 'f-green', 'opens') + B(x + 30, 104, 98, 66, 'f-blue')}${T(x + 79, 204, a, 'd-bold d-mid')}${T(x + 79, 226, b, S + ' d-mid')}`; }).join('')}`
      },
      {
        id: 'font', viewBox: '0 0 720 226', title: 'Why a font pushes the page',
        desc: 'Left: the fallback font is narrower. The heading needs two lines. When the web font arrives, it needs three, and everything below moves down. Right: the fallback font has been adjusted, so that it takes the same space as the web font. It has two shapes, but the same line breaks. Nothing moves.',
        caption: 'The letters may change. The **lines** must not.',
        svg: `${T(170, 22, 'without adjusting', 'd-title d-mid')}${T(545, 22, 'with adjusting', 'd-title d-mid')}${L('M352 10 V216')}
          ${B(20, 40, 130, 60, 'f-grey', ['Used city bikes', 'd-small'], ['near you', 'd-small'])}${B(20, 106, 130, 60, 'f-blue', 'photo')}${A('M154 100 H178')}${B(186, 40, 150, 78, 'f-grey', ['Used city', 'd-bold'], ['bikes near', 'd-bold'], ['you', 'd-bold'])}${B(186, 124, 150, 60, 'f-blue', 'photo')}${T(178, 208, 'one line more: the photo jumps', 'd-bad d-mid')}
          ${B(374, 40, 150, 78, 'f-grey', 'Used city', 'bikes near', 'you')}${B(374, 124, 150, 60, 'f-blue', 'photo')}${A('M528 100 H550', '-good')}${B(558, 40, 150, 78, 'f-grey', ['Used city', 'd-bold'], ['bikes near', 'd-bold'], ['you', 'd-bold'])}${B(558, 124, 150, 60, 'f-blue', 'photo')}${T(545, 208, 'the same lines: nothing moves', 'd-good d-mid')}`
      }
    ],
    steppers: [{
      id: 'load', viewBox: '0 0 720 244', title: 'One page load, shift by shift',
      desc: 'Seven frames. On the left is a phone, on the right the size of the present shift and the sum. At 0.4 seconds there is the HTML with a skeleton. At 0.6 the web font makes the heading a little higher, 0.02. At 1.1 the cards replace a skeleton that is a little too low, 0.02. At 1.8 the banner arrives and pushes everything down, 0.27, the sum is 0.31. Then the repairs: banner in the HTML, font adjusted, skeleton of the right size, and the sum is 0.',
      svg: `<g class="step-frame" data-caption="Step 1: after 0.4 seconds the HTML from the server is visible. The heading uses the fallback font, and grey shapes keep the place of the bikes. Nothing has moved yet.">${fr('0.4 s', [[24, 'f-grey', 'header'], [24, 'f-none', 'Used city bikes'], [80, 'f-grey', 'skeleton'], [80, 'f-grey', 'skeleton'], [30, 'f-grey', '']], '0', '0', 'a good start')}</g>
        <g class="step-frame" data-caption="Step 2: the web font has arrived. The heading becomes a little higher, and everything below moves by a few pixels. Nearly the whole screen has moved, but only a little way: 0.02.">${fr('0.6 s', [[24, 'f-grey', 'header'], [30, 'f-yellow', 'Used city bikes'], [80, 'f-grey', 'skeleton'], [80, 'f-grey', 'skeleton'], [30, 'f-grey', '']], '0.02', '0.02', 'the font: hardly visible', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: the bikes replace the skeleton. A real card is a little higher than a grey one, so the second row moves. Again 0.02. This was the state of the last months: 0.04, which is good.">${fr('1.1 s', [[24, 'f-grey', 'header'], [30, 'f-none', 'Used city bikes'], [88, 'f-blue', 'bikes'], [88, 'f-yellow', 'bikes']], '0.02', '0.04', 'until yesterday it ended here', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: since last night there has been a banner. A client component asks the content system after hydration and inserts it at the top. All the bikes jump down by 245 pixels. Somebody was just about to tap on one.">${fr('1.8 s', [[24, 'f-grey', 'header'], [66, 'f-red', 'spring sale'], [30, 'f-none', 'Used city bikes'], [88, 'f-blue', 'bikes'], [40, 'f-blue', '']], '0.27', '0.31', 'one banner, seven times the old value', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: first repair. The server asks the content system itself, and the banner is part of the first HTML. It is still just as large, but it pushes nobody.">${fr('0.4 s', [[24, 'f-grey', 'header'], [66, 'f-green', 'spring sale'], [30, 'f-none', 'Used city bikes'], [80, 'f-grey', 'skeleton'], [40, 'f-grey', '']], '0', '0', 'the banner is there from the start', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the two old small shifts are repaired as well. The fallback font takes the same space, and the skeleton uses the same card shape as the real card.">${fr('1.1 s', [[24, 'f-grey', 'header'], [66, 'f-green', 'spring sale'], [30, 'f-none', 'Used city bikes'], [88, 'f-blue', 'bikes'], [40, 'f-blue', '']], '0', '0', 'the content changes, the places do not', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: a test loads the page with the longest banner text that the content system allows, on a narrow screen. It fails if the value is higher than 0.05. The next banner will not get through unnoticed.">${fr('test', [[24, 'f-grey', 'header'], [66, 'f-green', 'longest text'], [30, 'f-none', 'Used city bikes'], [88, 'f-blue', 'bikes'], [40, 'f-blue', '']], '0', '0', 'and field data show the rest', 'd-good')}</g>`
    }],
    bigPicture: [
      'A jump has always the same shape: something gets a size **late**, and everything below it has to move. The guilty element is rarely the one that moves. It is the one **above** it.',
      { figure: 'formula' },
      'That a value changes overnight is a clue in itself. Code does not change overnight if nobody has released it. Content does, and so do tests, adverts and scripts from other companies. So the first question is not "which commit?" but "**what is different since yesterday?**".'
    ],
    stepsIntro: ['The page is `bikes.example/catalog`, built with the App Router of Next.js. The first four steps are the first quarter of an hour. The other three are the repair that remains.'],
    steps: [
      {
        title: 'look at who is affected, and since when',
        body: [
          'Open the field data and split the value: by page, by phones and computers, by country, and by hour. The hour gives you the starting point. In our case it is 22:00 yesterday, and nobody released anything then.',
          { figure: 'screens' },
          'Phones are at 0.31 and computers at 0.08. This points to something whose height depends on the width, that is to text that wraps.',
          'Then put all changes of this evening side by side: releases, the content system, running tests, the tag manager, the consent banner, adverts. Most teams have no common list for this, and that is why the search often takes hours.'
        ]
      },
      {
        title: 'ask the data for the element',
        body: [
          'The library `web-vitals` names the element that moved in the largest shift, how large it was, and when it happened. Here it says: `ul.bike-grid`, 0.27, after 1.8 seconds.',
          'Read this correctly. It names what **was moved**, and not what pushed. So look directly above the list, at things that arrive after about 1.8 seconds.',
          'Then see it with your own eyes: a phone-sized window, a slow network, and an empty cache in the Performance panel. The track for layout shifts shows each one, and a click shows where the elements were before and after.'
        ]
      },
      {
        title: 'stop the damage',
        body: [
          'Now you know that it is the banner "Spring sale". Before you write a beautiful repair, take it out: a switch in the content system, two minutes.',
          'If marketing needs the banner today, there is a quick compromise: show it at the lower edge, with `position: fixed`, on top of the page. There it pushes nothing. It is not lovely, but nobody taps on the wrong bike any more.',
          'Write down the time. In the data of the next hours you will see whether you were right. The value reported by Google takes longer, because it covers 28 days.'
        ]
      },
      {
        title: 'understand how the value is made up',
        body: [
          'Shifts that follow each other closely are added up. A group ends when nothing has moved for a second, or after five seconds. The CLS is the **largest** group of the whole visit.',
          { figure: 'windows' },
          'Two things follow from this. First: hiding the shift by delaying it does not help. It then forms a group of its own with 0.27. Second: when you have repaired the largest group, the second largest becomes visible. So do not be surprised if the value does not fall to zero.',
          'Not counted are shifts within 500 ms after a tap, a click or a key press, because the user expects something to happen then. Scrolling is **not** such an action. And movements with `transform` do not count, because they do not push anything.'
        ]
      },
      {
        title: 'repair the cause: the banner',
        body: [
          { stepper: 'load' },
          'There are only four ways for something late to do no harm.',
          { figure: 'ways' },
          'For the banner the first one is right: the server fetches it and writes it into the first HTML. In the App Router this is a normal server component. If the content system is slow, set a short time limit, and show the page without a banner rather than late.',
          'One trap is typical of Next.js. Somebody wraps the banner in `<Suspense fallback={null}>`, so that it does not hold up the page. Then the server sends it later, and it pushes exactly as before. A `null` as a fallback **above** other content is a shift that has been programmed.'
        ]
      },
      {
        title: 'clear up the other usual causes',
        body: [
          'While you are here, go through the list once. Nearly every regression on a Next.js page is one of these five.',
          { table: { title: 'Five causes and their repair', head: ['Cause', 'How you recognise it', 'Repair'], rows: [['Something inserted late: banner, test variant, advert', 'A large shift, one to three seconds after the start', 'Into the first HTML, a reserved place, or on top'], ['A picture without a size', 'The page grows picture by picture', '`width` and `height`, or a parent with `aspect-ratio`'], ['A skeleton that does not match', 'A shift at the moment the data arrives', 'The same card shape for both'], ['A web font', 'A small shift, whole paragraphs', '`next/font`, which adjusts the fallback font'], ['Something known only to the browser: login, saved filters', 'A shift directly after hydration', 'Cookies instead of `localStorage`, or a reserved place']], note: '`next/image` protects you only with `width` and `height`. With `fill` the picture fills its parent, and then the parent needs a height.' } },
          { figure: 'font' },
          '`next/font` works out how much wider or narrower your font is and adjusts the fallback font accordingly. That is why the lines break in the same places.'
        ]
      },
      {
        title: 'build something that catches the next one',
        body: [
          'This regression came through the content system. A test that runs with every pull request would not have seen it, since there was no pull request. So you need two nets.',
          '**Before the release**: a test that loads the page with the longest text that editors may enter, on a narrow screen. **After it**: an alarm on the field data, for each page, separately for phones, which goes off within hours and not after 28 days.',
          'And a rule for the content system: a limit for the length of a banner text, with a preview for a phone. This would have prevented the whole evening.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The first quarter of an hour, as a list' },
      { ordered: ['Since when, which page, phones or computers?', 'What changed at that time? Releases, content, tests, tags, adverts.', 'Which element moved, how far, how many seconds after the start?', 'What arrives above this element at that moment?', 'Switch it off, or move it to the lower edge. Note the time.', 'Check in the data of the next hours whether the value falls.', 'Only now start the real repair.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: who is allowed to change a page, what a single-page app does to the value, how to handle adverts, and which repairs only move the problem.',
    staffPoints: [
      { title: 'Treat content as a release', body: [
        'A banner on the most visited page reaches more people than most releases do. Yet often one person can switch it on at 22:00 without anybody else seeing it.',
        { callout: { kind: 'staff', paras: ['I would not take this freedom away from the editors, because it is the reason for having a content system. I would give the component limits: a maximum length, fixed places, a preview at 360 pixels. And all changes, whether code or content, go into one common list that the on-call person can look at.'] } }
      ] },
      { title: 'Know whose value it is', body: [
        'In a single-page app, the value belongs to the page that was **loaded**. If somebody starts on the home page, goes on to the catalogue, and the jump happens there, it is counted for the home page. Then you search in the wrong place.',
        { callout: { kind: 'version', paras: ['Chrome and Edge have been able to report such soft navigations separately since version 151 (July 2026). Check whether your measuring tool already uses this. If it does not, send the present path at the time of the largest shift as well. Layout shifts are reported only by Chromium browsers at the time of checking, so visitors with Safari are missing from the data.'] } }
      ] },
      { title: 'Adverts and embedded content of unknown size', body: [
        'With adverts you do not know the height in advance. Look at the sizes delivered in the last weeks and reserve the most common one. If a smaller one comes, a little space stays empty. If none comes, do **not** collapse the place, because that is a shift as well, only upwards.',
        'Place such boxes further down, where at the start nobody is looking. Shifts outside the visible part do not count, and they do not disturb anybody either.'
      ] },
      { title: 'Do not buy a good value with something worse', body: [
        'The value can be tricked. If the whole page stays invisible until everything is there, nothing jumps. But then people look at an empty page for three seconds, and LCP becomes poor.',
        'The same goes for places that are reserved far too large. The value is zero and half of the phone screen is empty. The aim is a page that people can use undisturbed. The number is only a sign of it.'
      ] }
    ],
    walks: [
      { label: 'PromoBanner.jsx: before, the banner arrives after hydration', lang: 'jsx',
        code: `// PromoBanner.jsx: before, pushes everything below it
'use client';
import { useEffect, useState } from 'react';

export function PromoBanner() {
  const [promo, setPromo] = useState(null);

  useEffect(() => {
    fetch('/api/promo').then(r => r.json()).then(setPromo);
  }, []);

  if (!promo) return null;
  return (
    <section className="promo">
      <p>{promo.text}</p>
      <a href={promo.url}>{promo.button}</a>
    </section>
  );
}`,
        notes: [
          'In the first HTML there is nothing, not even an empty place. `return null` is the root of the evil.',
          'The effect runs only after the JavaScript has been loaded and has run. Then comes the request. On a phone that is about 1.8 seconds.',
          'As long as marketing had no banner, `promo` was always empty. The mistake had been in the code for months and did not show.'
        ] },
      { label: 'app/catalog/page.jsx: after, the server knows the banner', lang: 'jsx',
        code: `// app/catalog/page.jsx: the banner is part of the first HTML
import { Suspense } from 'react';
import { BikeGrid, BikeGridSkeleton } from './bike-grid';

async function getPromo() {
  try {
    const res = await fetch('https://cms.bikes.example/promo', {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(300)
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export default async function CatalogPage() {
  const promo = await getPromo();
  return (
    <main>
      {promo && (
        <section className="promo">
          <p>{promo.text}</p>
          <a href={promo.url}>{promo.button}</a>
        </section>
      )}
      <h1>Used city bikes</h1>
      <Suspense fallback={<BikeGridSkeleton count={12} />}>
        <BikeGrid />
      </Suspense>
    </main>
  );
}`,
        notes: [
          'The page waits for the banner, but for 300 ms at most. The answer is kept for 60 seconds, so nearly all visitors wait for nothing.',
          'If the content system fails, the page appears without a banner. That is better than a late one.',
          'The slow part, the list, is in `Suspense`. That is fine here, because nothing stands **below** it and the skeleton has the right size.',
          'No `"use client"` is needed. The banner has no state, only a text and a link.'
        ] },
      { label: 'catalog.css: one shape for the card and its skeleton', lang: 'css',
        code: `/* catalog.css: the place exists before the content does */
.bike-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 16px;
}
.bike-photo {
  position: relative;
  aspect-ratio: 4 / 3;
}
.bike-name {
  height: 2.8em;
  line-height: 1.4;
  overflow: hidden;
}
.bike-price { height: 1.4em; line-height: 1.4; }

/* A place for an advert keeps its height, even if none comes */
.advert { min-height: 250px; }`,
        notes: [
          'The real card and the skeleton both use `.bike-photo`, `.bike-name` and `.bike-price`. So they cannot have different heights.',
          '`aspect-ratio` gives the box a height before the picture exists. `position: relative` is needed for `next/image` with `fill`.',
          'The name always gets two lines of space. Otherwise a long name makes its whole row higher as soon as the data arrives.',
          'Heights in `em` grow with the font. A user who has set larger letters does not get cut-off text.'
        ] },
      { label: 'catalog-shift.spec.js: the worst banner on a narrow screen', lang: 'js',
        code: `// catalog-shift.spec.js: fails when the page jumps
import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 360, height: 740 } });

test('the catalogue does not jump', async ({ page }) => {
  await page.addInitScript(() => {
    window.shifts = [];
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) {
        if (e.hadRecentInput) continue;
        const moved = e.sources.map(s => s.node?.className || s.node?.nodeName);
        window.shifts.push({ value: e.value, at: Math.round(e.startTime), moved });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  await page.goto('/catalog?promo=longest');
  await page.waitForTimeout(4000);

  const shifts = await page.evaluate(() => window.shifts);
  const sum = shifts.reduce((s, x) => s + x.value, 0);
  expect(sum, JSON.stringify(shifts, null, 2)).toBeLessThan(0.05);
});`,
        notes: [
          '`promo=longest` is an address for tests in which the server uses the longest permitted text. On the public site it does nothing.',
          'If the test fails, the message shows each shift with its time and its elements. So you do not have to search.',
          'It simply adds up everything. That is stricter than the real calculation with groups, and good enough for four seconds.',
          'It works in Chromium only, because the other browsers do not report layout shifts.'
        ] }
    ],
    demos: [
      {
        title: 'Push the page and calculate',
        intro: 'Choose a screen, the height of the banner and the way in which it appears. The value is calculated with the formula, with a header of 56 pixels.',
        markup: `<div class="demo-controls"><label>Screen <select class="cs-screen"><option value="phone">phone, 390 × 844</option><option value="desk">computer, 1440 × 900</option></select></label><label>Height of the banner <input type="range" class="cs-h" min="0" max="400" step="5" value="245"></label><label>It appears <select class="cs-how"><option value="push">late, above the list</option><option value="html">in the first HTML</option><option value="place">late, in a reserved place</option><option value="top">late, on top of the page</option><option value="tap">late, directly after a tap</option></select></label><button type="button" class="cs-go">Load the page</button></div>
          <div class="demo-stage"><div class="cs-page"><div class="cs-head"></div><div class="cs-place"></div><div class="cs-list">bikes</div><div class="cs-over"></div></div></div><p class="demo-readout cs-read" aria-live="polite"></p>`,
        css: '.cs-page{position:relative;overflow:hidden;margin:0 auto;border:2px solid var(--line);border-radius:10px;display:flex;flex-direction:column;box-sizing:content-box}.cs-head{background:var(--line);flex:none}.cs-place{flex:none;box-sizing:border-box;text-align:center;font-size:.8rem;overflow:hidden}.cs-place.is-empty{border:1px dashed var(--muted)}.cs-place.is-full,.cs-over.is-full{background:#f59e0b;color:#111}.cs-list{flex:1 0 100%;background:var(--panel);text-align:center;padding-top:14px;font-size:.85rem}.cs-over{position:absolute;left:0;right:0;bottom:0;text-align:center;font-size:.8rem;overflow:hidden}',
        js(root, G) {
          const $ = s => root.querySelector(s); let timer = 0;
          const screen = () => $('.cs-screen').value === 'phone' ? { w: 390, h: 844, k: 0.3 } : { w: 1440, h: 900, k: 0.25 };
          function paint(late) {
            const s = screen(), h = Number($('.cs-h').value), how = $('.cs-how').value, px = v => v * s.k + 'px', place = $('.cs-place'), over = $('.cs-over');
            $('.cs-page').style.width = px(s.w); $('.cs-page').style.height = px(s.h); $('.cs-head').style.height = px(56);
            const visible = how === 'html' || late, inFlow = how !== 'top';
            place.style.height = px(inFlow && (visible || how === 'place') ? h : 0); place.className = 'cs-place' + (inFlow && visible ? ' is-full' : how === 'place' ? ' is-empty' : ''); G.put(place, inFlow && visible && h * s.k > 16 ? 'banner' : '');
            over.style.height = px(!inFlow && late ? h : 0); over.className = 'cs-over' + (late && !inFlow ? ' is-full' : ''); G.put(over, late && !inFlow && h * s.k > 16 ? 'banner' : '');
          }
          function result() {
            const s = screen(), h = Number($('.cs-h').value), how = $('.cs-how').value, impact = (s.h - 56) / s.h, dist = Math.min(h, s.h - 56) / Math.max(s.w, s.h), v = impact * dist;
            const why = { html: 'It was there from the start.', place: 'The place was free. Nothing had to move.', top: 'It covers something, but it moves nothing.', tap: 'The list moved, but the user had just tapped. It is not counted.' }[how];
            G.put($('.cs-read'), how === 'push' ? impact.toFixed(2) + ' × ' + dist.toFixed(2) + ' = ' + v.toFixed(2) + '. ' + (v <= 0.1 ? 'Good, if nothing else moves.' : v <= 0.25 ? 'Needs improvement, and that with one shift.' : 'Poor, with one single shift.') : 'Shift: 0. ' + why);
          }
          function load() { clearTimeout(timer); paint(false); G.put($('.cs-read'), 'Loading...'); timer = setTimeout(() => { paint(true); result(); }, 700); }
          $('.cs-go').addEventListener('click', load);
          ['.cs-screen', '.cs-how'].forEach(q => $(q).addEventListener('change', load));
          $('.cs-h').addEventListener('input', () => { clearTimeout(timer); paint(true); result(); });
          paint(true); result();
        },
        read: 'Leave the height at 245 and change to the computer. The value falls to 0.16, because the longer side is now the width. The real banner is only about 70 pixels high there. Set that, and it looks harmless.'
      },
      {
        title: 'Which group counts?',
        intro: 'Four shifts of one visit. Remove some of them, or let the banner come later, and see which group is the largest.',
        markup: `<div class="demo-controls"><label><span>Font, 0.02</span><input type="checkbox" class="cw-0" checked></label><label><span>Skeleton, 0.02</span><input type="checkbox" class="cw-1" checked></label><label><span>Banner, 0.27</span><input type="checkbox" class="cw-2" checked></label><label><span>Advert, 0.03</span><input type="checkbox" class="cw-3" checked></label><label>The banner comes after <select class="cw-at"><option value="1.8">1.8 s</option><option value="4">4 s</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Group</th><th scope="col">Shifts</th><th scope="col">Sum</th></tr></thead><tbody class="cw-rows"></tbody></table></div><p class="demo-readout cw-read" aria-live="polite"></p>`,
        css: '.cw-rows .is-max{font-weight:700;color:var(--accent)}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const on = i => $('.cw-' + i).checked, list = [];
            if (on(0)) list.push([0.6, 0.02, 'font']); if (on(1)) list.push([1.1, 0.02, 'skeleton']); if (on(2)) list.push([Number($('.cw-at').value), 0.27, 'banner']); if (on(3)) list.push([8, 0.03, 'advert']);
            list.sort((a, b) => a[0] - b[0]);
            const groups = [];
            for (const s of list) { const g = groups[groups.length - 1]; if (g && s[0] - g[g.length - 1][0] < 1 && s[0] - g[0][0] < 5) g.push(s); else groups.push([s]); }
            const sum = g => g.reduce((a, s) => a + s[1], 0), max = Math.max(0, ...groups.map(sum));
            G.put($('.cw-rows'), groups.length ? groups.map((g, i) => G.el('tr', { class: sum(g) === max ? 'is-max' : null }, G.el('th', { scope: 'row' }, String(i + 1)), G.el('td', {}, g.map(s => s[2] + ' at ' + s[0] + ' s').join(', ')), G.el('td', {}, sum(g).toFixed(2)))) : G.el('tr', {}, G.el('td', { colspan: '3' }, 'No shifts')));
            G.put($('.cw-read'), 'CLS: ' + max.toFixed(2) + ', ' + (max <= 0.1 ? 'good' : max <= 0.25 ? 'needs improvement' : 'poor') + '. All shifts together would be ' + list.reduce((a, s) => a + s[1], 0).toFixed(2) + '.');
          }
          ['.cw-0', '.cw-1', '.cw-2', '.cw-3', '.cw-at'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Remove the banner, then the font and the skeleton as well. Now the advert is the largest group. It was there all the time. And a banner after 4 seconds is a group of its own that is still poor.'
      }
    ],
    mistakes: [
      { wrong: 'The value got worse overnight, so somebody released bad code.', right: 'Look also at content, tests, tags and adverts. They change without a release.' },
      { wrong: 'The report names `ul.bike-grid`, so the list has a mistake.', right: 'The list was moved. Look for the thing above it that got its size late.' },
      { wrong: 'I put the banner in `<Suspense fallback={null}>`, then it does not hold anything up.', right: 'It arrives later and pushes everything below it. Give the place a fixed size, or wait briefly on the server.' },
      { wrong: 'We use `next/image`, so pictures cannot push.', right: 'With `fill` the parent decides. If it has no height or `aspect-ratio`, it can still be wrong.' },
      { wrong: 'If the banner comes after five seconds, nobody measures it any more.', right: 'The whole visit is measured. The banner then forms a group of its own with the same 0.27.' },
      { wrong: 'Every movement on the page makes the value worse.', right: 'Animations with `transform` do not count, nor do shifts within 500 ms after a tap, a click or a key.' },
      { wrong: 'The banner is off and the value falls, so the matter is closed.', right: 'Repair the component, add the test with the longest text, and set an alarm on the field data for phones.' }
    ],
    say: [
      'I start with the data: since when, which page, phones or computers. A jump overnight without a release makes me think of the content system, a test or the tag manager. I compare the time with all changes, and not only with commits.',
      'The attribution data give me the element that moved most, the size and the time. This element is the victim. The culprit is above it and arrives at that moment. Here a banner was inserted by a client component after hydration. On a phone it is 245 pixels high, so it moves 93 per cent of the screen by 29 per cent. That is 0.27.',
      'First I switch it off. Then I repair the cause: the server fetches the banner with a short time limit and writes it into the first HTML. I would not use Suspense with an empty fallback above other content. In the same go I check picture sizes, skeletons and fonts.',
      'Finally I add two nets. A test loads the page with the longest banner text on a narrow screen. And an alarm watches the field data for each page, because the next cause may come from the content system again, where no test runs.'
    ],
    follow: [
      ['The banner depends on the user. How do you render it on the server?', 'The server can see cookies, so the group of the user can be stored in one, and the decision is made before the HTML is sent. The page is then dynamic for this part, or an earlier step at the edge chooses between a few prepared versions. If only the browser knows the answer, I reserve a place of fixed height. If even that is impossible, I show the banner on top at the lower edge.'],
      ['How do you handle an A/B test tool that changes the page in the browser?', 'Such tools often hide the page until they are ready, or they change it afterwards. The first harms LCP and the second harms CLS. I would move the decision to the server and use the tool only for the evaluation. If this is not possible at once, I would limit it to tests that do not change heights, such as texts of the same length or colours.'],
      ['Lighthouse shows 0, the field shows 0.31. How can that be?', 'Lighthouse loads the page once, with its own screen size, without cookies, and it does not scroll. It may not have received the banner at all. Real visitors scroll, have different widths and stay longer. For CLS the field is always right. I use the lab to repeat a case that I already know from the field.'],
      ['Is an animated opening of an area a layout shift?', 'If it happens directly after a tap, it is not counted within the first 500 ms. If the animation of the height lasts longer than that, the rest counts. So I keep it short. If content is loaded after the tap, I show the place for it at once, in its final height. Then the arrival of the data does not move anything.'],
      ['How do you explain the priority of this to a product manager?', 'I would not begin with the number. I show a short recording on a phone in which somebody wants to tap a bike and opens the banner instead. Then I look for figures of our own: wrong taps that are followed by a quick return, or a lower rate of opened bikes since 22:00. If I cannot find an effect, I say so. The repair is small enough in any case.']
    ],
    quiz: [
      ['On a phone of 400 × 800, an element of 80 px pushes in under a header of 80 px. How large is the shift?', 'The rest of the screen is 720 ÷ 800 = 0.9, and the distance is 80 ÷ 800 = 0.1. The product is 0.09.'],
      ['Shifts: 0.05 at 1 s, 0.05 at 1.5 s, 0.08 at 4 s. What is the CLS?', '0.10. The first two form a group. The third comes more than a second later and forms its own group with 0.08.'],
      ['An advert appears below the visible part of the page. Does it count?', 'No, as long as no visible element moves. If the user has already scrolled past it and it pushes from above, it does, unless the browser compensates by scroll anchoring.'],
      ['A picture uses `fill` in a `div` without any height. What do you see?', 'Usually nothing at all, because the parent is 0 high and `fill` positions the picture absolutely. If something else gives it a height later, everything below it jumps. Give the parent an `aspect-ratio`.'],
      ['After hydration the header shows "Hello Mia" instead of "Log in" and gets a second line. Which cause of the five is it?', 'Something known only to the browser. Decide it on the server with a cookie, or give the place a fixed height.'],
      ['The shift comes from the home page, according to the report, but you cannot find anything there. What is your next idea?', 'It happened on another route after a soft navigation. Send the present path with the largest shift.'],
      ['A colleague hides the page with `opacity: 0` until everything is loaded. CLS is 0. Do you agree?', 'No. Users now look at an empty page, and LCP gets worse. The value is good, and the experience is not.']
    ],
    takeaways: [
      'A layout shift is the share of the screen that moved, times the distance.',
      'The report names the element that was pushed, and the cause is usually above it.',
      'Without a release, look at content, tests, tags and adverts.',
      'Compare phones and computers, because text wraps on narrow screens.',
      'Late content needs a place in the first HTML, a reserved place, a layer on top, or a tap.',
      'An empty Suspense fallback above other content is a built-in shift.',
      'The value is the largest group of a visit, so delaying a shift does not hide it.',
      'Test with the longest text on a narrow screen, and set an alarm on the field data.'
    ],
    related: ['core-web-vitals-lcp-inp-cls', 'lcp-38s-nextjs-pdp', 'hydration-mismatch-production', 'lighthouse-ci-pipeline', 'tame-third-party-scripts'],
    staff: [
      'Keep one common list of all changes: code, content, tests and tags.',
      'Send the present path with the largest shift, because soft navigations blur the page it belongs to.',
      'Reserve the most common advert size, and never collapse an empty place.',
      'Give editors limits and a phone preview, and leave them their freedom.'
    ],
    sources: [
      ['web.dev: Cumulative Layout Shift (CLS)', 'https://web.dev/articles/cls'],
      ['web.dev: How to improve CLS', 'https://web.dev/articles/optimize-cls'],
      ['Next.js Docs: Image component', 'https://nextjs.org/docs/app/api-reference/components/image'],
      ['Next.js Docs: Font module', 'https://nextjs.org/docs/app/api-reference/components/font'],
      ['web-vitals: attribution of CLS', 'https://github.com/GoogleChrome/web-vitals#clsattribution']
    ],
    portal: {
      good: [
        'Since when, which screens, which element? The element in the report was pushed, the cause is above it. Without a release, suspect content, tests and tags.',
        'Late content needs the first HTML, a reserved place, a layer on top, or a tap. Never `<Suspense fallback={null}>` above other content.'
      ],
      code: { lang: 'jsx', tags: ['react', 'nextjs', 'cls'], src: "<div style={{ position: 'relative', aspectRatio: '4 / 3' }}>\n  <Image src={bike.photo} alt={bike.name} fill sizes=\"(max-width: 600px) 50vw, 240px\" />\n</div>" }
    }
  });
})();
