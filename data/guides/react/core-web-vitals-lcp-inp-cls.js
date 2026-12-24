(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: a small phone screen on the left, facts on the right.
  const fr = (screen, time, cand, k, note) => `${B(40, 10, 190, 230, 'f-grey')}${screen}${T(280, 50, 'time', 'd-dim')}${T(420, 50, time, 'd-title')}${T(280, 100, 'largest so far', 'd-dim')}${T(420, 100, cand, k)}${T(280, 150, note, 'd-dim')}`;
  const head = c => B(52, 24, 166, 34, c, ['Lemon cake', 'd-small']), pic = c => B(52, 66, 166, 100, c, ['photo', 'd-small']), txt = c => B(52, 174, 166, 54, c, ['ingredients', 'd-small']);

  registerGuide('core-web-vitals-lcp-inp-cls', {
    schema: 2,
    id: 'core-web-vitals-lcp-inp-cls', track: 'react', order: 10, level: 'Easy',
    title: 'Core Web Vitals: what LCP, INP and CLS measure, and how to collect them',
    concepts: ['performance', 'web-vitals', 'rum', 'browser'],
    verified: '2026-12-24',
    goal: 'A recipe site scores 98 in Lighthouse on your laptop. The search team says that it fails Core Web Vitals. Both are telling the truth. By the end of this guide you will know what the three numbers measure in the life of a visit, which limits apply and why the 75th percentile is used, what each number is made of so that you can find the slow part, why the laboratory and real life disagree, and how to collect the values from real users without losing them.',
    question: ['Core Web Vitals: what LCP, INP and CLS measure, and how to collect them.'],
    ask: [
      'What do LCP, INP, and CLS measure, and what are the "Good" thresholds for each?',
      'Why did **INP** replace **FID**?',
      'Why does **lab data** (Lighthouse) often disagree with **field data** (CrUX / RUM)?',
      'How do you collect Core Web Vitals reliably in production using JS?'
    ],
    plain: 'How can you put a number on whether a page feels quick, answers promptly and stays still, and how do you get that number from the people who really use it?',
    expects: [
      'That you connect each metric with **a feeling**: is it there, does it answer, does it stay still.',
      'That you know the limits **2.5 s, 200 ms and 0.1**, measured at the **75th percentile**.',
      'That you can take LCP and INP **apart** into their pieces, because the repair depends on the piece.',
      'That you explain why a good **Lighthouse** score does not prove that users are well served.',
      'That you send the values when the page is **hidden**, and never rely on `unload`.'
    ],
    words: [
      ['Core Web Vitals', 'Three measurements chosen by Google to describe how a page feels to its users.'],
      ['LCP', 'Largest Contentful Paint: the time until the largest image or block of text is visible.'],
      ['INP', 'Interaction to Next Paint: how long the page takes to show a reaction after a click, a tap or a key press.'],
      ['CLS', 'Cumulative Layout Shift: how much visible content jumps around without the user having caused it. It is a score without a unit.'],
      ['FID', 'First Input Delay, the older measurement that INP replaced in 2024.'],
      ['Paint', 'The moment when the browser draws pixels on the screen.'],
      ['Main thread', 'The part of the browser that runs your JavaScript, calculates the layout and answers input. It does one thing at a time.'],
      ['75th percentile (p75)', 'Sort all visits from best to worst. The value at which 75 of 100 visits are as good or better is the p75.'],
      ['Lab data', 'Measurements from a test on one known device and network, such as Lighthouse.'],
      ['Field data', 'Measurements from real visits, with all kinds of devices. Also called RUM, real user monitoring.'],
      ['CrUX', 'The Chrome User Experience Report: public field data collected by Chrome.'],
      ['TTFB', 'Time to First Byte: how long the first piece of the HTML takes to arrive.'],
      ['TBT', 'Total Blocking Time: a lab value that adds up how long the main thread was too busy to answer.'],
      ['Beacon', 'A small message that the browser still delivers when the page is already closing.']
    ],
    prereqs: [['html-basics', 'pages, images and attributes'], ['async-js', 'why JavaScript can block'], ['performance-basics', 'loading and rendering in general']],
    analogy: {
      title: 'judging a café',
      paras: [
        'You want to know whether a café is pleasant. You could ask three questions. How long after I sit down is my main dish on the table? How long does the waiter take to react when I raise my hand, at the **worst** moment of the evening? And does anybody move my plate while I am eating? The first is LCP, the second is INP and the third is CLS.',
        'You also need to ask the right people. The owner tries the café on a quiet Monday with the best table, and everything is perfect. That is the laboratory. The guests come on Saturday in the rain. If you ask a hundred of them and want to know whether **most** are happy, you do not use the average, because three very fast evenings can hide a bad one. You ask: what did it feel like for guest number 75?'
      ]
    },
    figures: [
      {
        id: 'visit', viewBox: '0 0 720 260', title: 'Which part of a visit does each number cover?',
        desc: 'A time line of one visit. LCP covers the beginning, from the click on the link until the largest element is visible. INP covers all interactions during the whole visit, shown as five marks, of which the slowest is red. CLS covers unexpected movement during the whole visit, shown as two small groups.',
        caption: 'Only LCP is about loading. **INP and CLS go on** until the visitor leaves.',
        svg: `${A('M110 226 H700')}${T(110, 248, 'opens the page', S)}${T(700, 248, 'leaves', S + ' d-end')}
          ${T(12, 48, 'LCP', 'd-bold')}${B(110, 24, 130, 40, 'f-blue', 'loading')}${T(252, 49, 'the main thing is visible', 'd-dim')}
          ${T(12, 116, 'INP', 'd-bold')}${L('M110 112 H700', ' d-dash')}${[[170, 14, 'f-green'], [270, 20, 'f-green'], [380, 60, 'f-red'], [520, 24, 'f-green'], [640, 16, 'f-green']].map(([x, w, c]) => B(x, 96, w, 32, c)).join('')}${T(410, 88, 'a slow one', 'd-bad d-small d-mid')}
          ${T(12, 184, 'CLS', 'd-bold')}${L('M110 180 H700', ' d-dash')}${B(200, 164, 70, 32, 'f-yellow', ['jump', 'd-small'])}${B(560, 164, 50, 32, 'f-yellow', ['jump', 'd-small'])}`
      },
      {
        id: 'limits', viewBox: '0 0 720 230', title: 'The limits',
        desc: 'Three rows with three zones each. LCP is good up to 2.5 seconds, needs improvement up to 4 seconds and is poor above that. INP is good up to 200 milliseconds and poor above 500. CLS is good up to 0.1 and poor above 0.25.',
        caption: 'A page passes when **75 of 100 visits** are in the green zone, for all three numbers.',
        svg: `${T(250, 22, 'good', 'd-good d-mid')}${T(430, 22, 'needs work', 'd-warn d-mid')}${T(610, 22, 'poor', 'd-bad d-mid')}
          ${[['LCP', 'loading', 'up to 2.5 s', 'up to 4 s', 'above 4 s'], ['INP', 'answering', 'up to 200 ms', 'up to 500 ms', 'above 500 ms'], ['CLS', 'staying still', 'up to 0.1', 'up to 0.25', 'above 0.25']].map(([a, b, g, y, r], i) => T(12, 56 + i * 64, a, 'd-bold') + T(12, 74 + i * 64, b, S) + B(165, 36 + i * 64, 170, 50, 'f-green', g) + B(345, 36 + i * 64, 170, 50, 'f-yellow', y) + B(525, 36 + i * 64, 170, 50, 'f-red', r)).join('')}`
      },
      {
        id: 'lcpparts', viewBox: '0 0 720 250', title: 'LCP is four waiting times in a row',
        desc: 'Two bars. The first adds up to 4.2 seconds: 0.8 waiting for the HTML, 1.6 before the image request starts, 1.2 downloading the image and 0.6 until it is drawn. The second bar, after the image can be found in the HTML, adds up to 2.4 seconds: 0.8, 0.2, 1.2 and 0.2.',
        caption: 'The photo was not too large. The browser **found it too late**. A smaller file would have shortened the wrong part.',
        svg: (() => { const bar = (y, parts) => { let x = 12; return parts.map(([s, c]) => { const w = s * 148, r = B(x, y, w - 4, 52, c, [s.toFixed(1), w > 50 ? 'd-bold' : 'd-small']); x += w; return r; }).join('') + T(x + 6, y + 32, (parts.reduce((a, p) => a + p[0], 0)).toFixed(1) + ' s', 'd-bold'); }; return `${T(12, 24, 'before', 'd-bad')}${bar(34, [[0.8, 'f-grey'], [1.6, 'f-red'], [1.2, 'f-blue'], [0.6, 'f-orange']])}${T(12, 122, 'after', 'd-good')}${bar(132, [[0.8, 'f-grey'], [0.2, 'f-red'], [1.2, 'f-blue'], [0.2, 'f-orange']])}`; })() +
          [['f-grey', 'first byte'], ['f-red', 'load delay'], ['f-blue', 'load duration'], ['f-orange', 'render delay']].map(([c, t], i) => B(12 + i * 172, 212, 18, 18, c) + T(38 + i * 172, 226, t, S)).join('')
      },
      {
        id: 'inpparts', viewBox: '0 0 720 240', title: 'What happens between a tap and the reaction',
        desc: 'A line with three blocks. After the tap comes the input delay of 90 milliseconds, because another script is running. Then the processing time of 240 milliseconds, in which your event handlers run. Then the presentation delay of 90 milliseconds, in which the browser calculates and draws. Together they are 420 milliseconds.',
        caption: 'INP ends when the **screen changes**, not when your handler returns.',
        svg: `${A('M40 40 V90')}${T(40, 30, 'tap', 'd-bold d-mid')}${A('M680 90 V44', '-good')}${T(680, 30, 'seen', 'd-good d-mid')}${B(40, 96, 137, 60, 'f-grey', ['input delay', 'd-bold'], ['90 ms', M])}${B(177, 96, 366, 60, 'f-red', ['processing', 'd-bold'], ['240 ms', M])}${B(543, 96, 137, 60, 'f-orange', ['presentation', 'd-bold'], ['90 ms', M])}
          ${T(108, 180, 'another script', S + ' d-mid')}${T(108, 196, 'is running', S + ' d-mid')}${T(360, 180, 'your event handlers', S + ' d-mid')}${T(612, 180, 'layout and', S + ' d-mid')}${T(612, 196, 'drawing', S + ' d-mid')}${T(360, 226, '90 + 240 + 90 = 420 ms, more than the 200 allowed', 'd-bad d-mid')}`
      },
      {
        id: 'shift', viewBox: '0 0 720 310', title: 'How one jump gets its score',
        desc: 'Two phone screens, each 800 pixels high. Before, the text block is 400 high and starts at 100. After, an advert 160 high has pushed it down. A dashed frame marks the area touched by the block before and after, 560 of 800, which is 0.7. The block moved 160 of 800, which is 0.2. The product is 0.14.',
        caption: 'Size of the affected area **times** distance. A large block that moves a little can be as bad as a small one that moves far.',
        svg: `${T(110, 20, 'before', 'd-dim d-mid')}${T(300, 20, 'after', 'd-dim d-mid')}${B(30, 30, 160, 256, 'f-grey')}${B(40, 62, 140, 128, 'f-blue', 'text')}${B(220, 30, 160, 256, 'f-grey')}${B(230, 62, 140, 49, 'f-red', ['advert', 'd-small'])}${B(230, 113, 140, 128, 'f-blue', 'text')}<rect class="d-line d-dash" x="224" y="59" width="152" height="185" rx="4"/>
          ${T(420, 70, 'area touched', 'd-dim')}${T(560, 70, '560 / 800 = 0.7', M)}${T(420, 110, 'distance', 'd-dim')}${T(560, 110, '160 / 800 = 0.2', M)}${L('M420 130 H700')}${T(420, 158, 'score', 'd-bold')}${T(560, 158, '0.7 × 0.2 = 0.14', 'd-mono d-bad')}${T(420, 200, 'The limit is 0.1, so this one', S)}${T(420, 218, 'jump is already too much.', S)}`
      },
      {
        id: 'p75', viewBox: '0 0 720 290', title: 'Why the 75th percentile and not the average',
        desc: 'Eight visits sorted by LCP, drawn as bars: 1.2, 1.4, 1.6, 1.9, 2.2, 2.9, 3.8 and 6.5 seconds. A dashed line marks the limit of 2.5. Five bars are under it, in green. The sixth bar, 2.9 seconds, is marked as p75 and is above the limit. The median would be about 2 seconds and would look fine.',
        caption: 'Half of the visitors are happy, and the page still fails. The p75 speaks for the people **with slower phones**.',
        svg: `${[1.2, 1.4, 1.6, 1.9, 2.2, 2.9, 3.8, 6.5].map((v, i) => B(60 + i * 78, 250 - v * 34, 56, v * 34, v <= 2.5 ? 'f-green' : v <= 4 ? 'f-yellow' : 'f-red') + T(88 + i * 78, 240, v.toFixed(1), 'd-mono d-mid')).join('')}${L('M40 165 H700', ' d-dash')}${T(40, 157, '2.5 s', S)}${T(88 + 5 * 78, 274, 'p75', 'd-bold d-warn d-mid')}${T(88 + 3.5 * 78, 274, 'median', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'lcp', viewBox: '0 0 720 260', title: 'How the browser finds the largest element',
      desc: 'Seven frames of a loading recipe page. The screen is empty, then the heading appears at 0.9 seconds and becomes the largest element. The ingredients replace it at 1.3 seconds. The photo appears at 2.9 seconds and becomes the largest. The user scrolls, and the browser stops looking. LCP is 2.9 seconds.',
      svg: `<g class="step-frame" data-caption="Step 1: the user has tapped the link. The clock is running, and the screen is empty. The time until the HTML arrives already counts.">${fr('', '0.4 s', 'nothing', 'd-dim', 'waiting for the HTML')}</g>
        <g class="step-frame" data-caption="Step 2: the heading appears. It is the only content, so it is the largest element so far. The browser reports a first candidate at 0.9 seconds.">${fr(head('f-green'), '0.9 s', 'the heading', 'd-good', 'candidate 1')}</g>
        <g class="step-frame" data-caption="Step 3: the ingredients appear. This block covers more space than the heading, so the browser reports a second candidate.">${fr(head('f-blue') + txt('f-green'), '1.3 s', 'the ingredients', 'd-good', 'candidate 2')}</g>
        <g class="step-frame" data-caption="Step 4: nothing new for a while. The photo is still loading. The page may look finished to a program, but the visitor is waiting for the picture of the cake.">${fr(head('f-blue') + pic('f-grey') + txt('f-blue'), '2.0 s', 'the ingredients', 'd-text', 'the photo is on its way')}</g>
        <g class="step-frame" data-caption="Step 5: the photo is drawn. It is larger than everything before, so it is the third candidate. The time that counts is when it is visible, not when the download began.">${fr(head('f-blue') + pic('f-green') + txt('f-blue'), '2.9 s', 'the photo', 'd-good', 'candidate 3')}</g>
        <g class="step-frame" data-caption="Step 6: the visitor scrolls. From this moment the browser reports no more candidates, because new content now appears as a result of what the user does.">${fr(head('f-blue') + pic('f-blue') + txt('f-blue'), '3.5 s', 'the photo', 'd-text', 'the user scrolls: stop')}</g>
        <g class="step-frame" data-caption="Step 7: the last candidate wins. LCP is 2.9 seconds, which is above the limit of 2.5. The element is known as well, so you know what to work on.">${fr(head('f-blue') + pic('f-red') + txt('f-blue'), '2.9 s', 'the photo', 'd-bad', 'this is the LCP, and the limit is 2.5 s')}</g>`
    }],
    bigPicture: [
      'For many years, people measured when a page had "finished loading". That moment says little. A page can finish and still be empty, or it can be useful long before the last script has arrived.',
      'Core Web Vitals start from what a person notices. Is the main thing there? Does the page answer me? Does it hold still while I read?',
      { figure: 'visit' },
      'Each question gets one number and one limit. The numbers come from real visits, so they include cheap phones, bad connections and impatient fingers.',
      { figure: 'limits' }
    ],
    stepsIntro: ['We will look at a recipe page on `recipes.example`. It has a heading, a large photo of the cake, a list of ingredients, an advert, and a button that recalculates the amounts for more people.'],
    steps: [
      {
        title: 'LCP: when is the main thing visible?',
        body: [
          'The browser cannot know what your main content is, so it uses a simple rule: the largest image or block of text that is visible without scrolling. While the page loads, a larger element can replace the current one.',
          { stepper: 'lcp' },
          'Images count, and so do the poster of a video, background images from CSS, and blocks with text. The clock starts with the navigation, so a slow server and redirects are included.',
          'On many pages the largest element is one photo. That makes LCP easier to improve than it sounds, because you know exactly which file to look at.'
        ]
      },
      {
        title: 'take LCP apart before you repair it',
        body: [
          'An LCP of 4.2 seconds does not tell you what to do. It is the sum of four waiting times: the first byte of the HTML, the delay until the browser asks for the image, the download itself, and the time until it is drawn.',
          { figure: 'lcpparts' },
          'In our case the largest part is the **load delay**. The photo was inserted by JavaScript, so the browser learned about it only after the script had run. The repair is an ordinary `<img>` in the HTML with `fetchpriority="high"`. Making the file smaller would have saved a few tenths and missed the real problem.',
          'A frequent mistake makes the same part worse: `loading="lazy"` on the main photo. The browser then waits for the layout before it asks for the file. Lazy loading is for images further down.'
        ]
      },
      {
        title: 'INP: how quickly does the page answer?',
        body: [
          'INP looks at clicks, taps and key presses during the whole visit. For each one it measures the time until the browser draws the next picture. The slowest interaction becomes the result. On pages with very many interactions, one of the slowest is ignored for every 50, so that a single accident does not decide.',
          { figure: 'inpparts' },
          'Its predecessor, FID, measured only the first interaction, and only the waiting time **before** your code began. A page could freeze for a second while handling a click and still have a perfect FID. In 2024 INP took its place, because it covers all interactions and the complete time.',
          'The repair depends on the part again. A long input delay means that something else is keeping the main thread busy. Long processing means that your own handler does too much at once. A long presentation delay means that the browser has to lay out or draw too much.'
        ]
      },
      {
        title: 'CLS: does the page stay still?',
        body: [
          'You are about to tap "Save recipe". An advert loads above it, everything moves down, and you tap the advert. CLS counts this kind of movement.',
          { figure: 'shift' },
          'Not every movement counts. If content moves within half a second after a click or a key press, the browser assumes that the user wanted it. Opening a menu is therefore fine. Moving something with a CSS `transform` does not count either, because it does not push other content around.',
          'Jumps that follow each other closely are added up as a group: with less than a second between them, and at most five seconds in total. The worst group is the result. A page that stays open all day is not punished for its length.',
          'The usual repair is to reserve space. Give images a `width` and a `height`, and give the advert a box with a minimum height.'
        ]
      },
      {
        title: 'why 75 of 100, and which 100',
        body: [
          'Every visit has its own values. To get one number per page, you take the 75th percentile.',
          { figure: 'p75' },
          'The average is misleading in both directions. A few very slow visits can spoil it, and many fast ones can hide a large unhappy group. The p75 makes a clear statement: at least three quarters of the visits were this good or better.',
          'Look at mobile and desktop separately, and at each kind of page. One number for the whole site mixes a light home page with a heavy recipe page, and then nobody knows where to begin.'
        ]
      },
      {
        title: 'why Lighthouse and real users disagree',
        body: [
          'Lighthouse loads the page once, on one device, with fixed settings and usually an empty cache. Nobody accepts cookies, nobody scrolls, and nobody taps. This is useful, because the same test gives similar results tomorrow, and it lists suggestions.',
          'It cannot tell you what happens to people. In particular, a normal Lighthouse run contains no interaction, so there is no INP. It reports **TBT** instead, which is a hint that the page might answer slowly.',
          { table: { title: 'Lab and field answer different questions', head: ['Question', 'Lab: Lighthouse', 'Field: real visits'], rows: [['Did my change make it slower?', 'Good, before the release', 'Only after the release'], ['How do people experience it?', 'No', 'Yes'], ['INP', 'No, only TBT as a hint', 'Yes'], ['CLS after scrolling', 'Usually missed', 'Included'], ['Why is it slow?', 'Many details', 'Only what you send along']], note: 'Use the field to find the problem and to confirm the repair. Use the lab to study it.' } },
          'If they disagree, believe the field. Then ask what your visitors have that the test does not: old phones, a consent banner, adverts, or pages opened from the back button.'
        ]
      },
      {
        title: 'collect the values without losing them',
        body: [
          'The `web-vitals` library from Google measures the numbers in the way Chrome does. You pass a function to `onLCP`, `onINP` and `onCLS`, and it is called when a value is ready to be reported.',
          'The difficult question is **when to send**. INP and CLS can change until the visitor leaves, and on a phone people rarely "leave" a page. They switch to another app, and the system closes the browser later without telling you. The last reliable signal is that the page has become **hidden**. The library reports at that moment.',
          'For the sending itself, use `navigator.sendBeacon`. The browser delivers the message even if the page disappears. Do not use the `unload` event. It is unreliable on phones, it can prevent the browser from keeping your page ready for the back button, and Chrome is removing it.',
          'Send enough context to act on: the kind of page, the device class, the version of your code, and the element or interaction that caused the value. The library has an "attribution" build that adds the last part.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'From a red number to a repair' },
      { ordered: ['Start with field data. Which metric, which kind of page, mobile or desktop?', 'Find the element or interaction behind it from the attribution data.', 'Find the largest part: one of the four parts of LCP, or one of the three of INP.', 'Reproduce it on your machine with a slowed CPU and network.', 'Change one thing, and compare in the lab.', 'After the release, watch the p75 of that kind of page. Public Chrome data covers 28 days, so your own measurements show the effect sooner.'] },
      { callout: { kind: 'version', paras: ['Not every browser reports all three metrics, and support has been changing. Check the current table before you compare browsers with each other. A missing value means "not measured", and it must not be counted as good.'] } }
    ],
    staffIntro: 'A staff-level answer adds four points: connect the numbers with the business, guard them with budgets, know the blind spots, and treat collecting as a system with a cost of its own.',
    staffPoints: [
      { title: 'Tie each number to a decision', body: [
        '"INP is 420 milliseconds" moves nobody. "On mid-range phones, a third of the people who tap Recalculate wait almost half a second" starts a conversation. Put the metric beside a result that the product team already follows, such as saved recipes.',
        { callout: { kind: 'staff', paras: ['Be honest about cause and effect. Slow visits come from weaker phones and poorer connections, and those visitors may behave differently anyway. If the claim matters, run an A/B test in which only the speed differs.'] } }
      ] },
      { title: 'Use the lab as a gate and the field as a judge', body: [
        'In CI, set budgets for things that hardly vary: the amount of JavaScript, the number of requests, TBT with a generous margin. A budget on the Lighthouse score itself fails at random, and a team soon learns to press "run again".',
        'In production, alert on the p75 per kind of page and per release. Give every kind of page an owner. A red number without an owner stays red.'
      ] },
      { title: 'Know what the three numbers do not see', body: [
        'LCP measures the first load. When a single-page app changes its view without a new document, the classic metric does not start again. Measure such changes yourself, with marks in your code.',
        'INP says nothing about the quality of the answer. A button that immediately shows a spinner has a good INP, even if the result takes eight seconds. And a page that fails with an error can have excellent values. Read the metrics together with error rates and with the time a whole task takes.'
      ] },
      { title: 'Plan the collection like any other service', body: [
        'If you have many visitors, record a sample and store the sampling rate with the data. Below a few hundred visits per group, the p75 jumps around, so do not raise an alarm for a page that hardly anyone opens.',
        { callout: { kind: 'staff', paras: ['Look at what you send. The text of an element or a full URL can contain names, search terms or tokens. Send the route pattern, such as `/recipes/:id`, and not the address. Ask your privacy team before the first release, not after it.'] } }
      ] }
    ],
    walks: [
      { label: 'recipe.html: a photo that is found early and holds its place', lang: 'html',
        code: `<!-- recipe.html: before -->
<div id="hero"></div>            <!-- filled by JavaScript later -->
<img src="/ads/banner.jpg">      <!-- pushes the text down -->

<!-- recipe.html: after -->
<img src="/img/lemon-cake-800.jpg"
     srcset="/img/lemon-cake-400.jpg 400w, /img/lemon-cake-800.jpg 800w"
     sizes="100vw" width="800" height="600"
     fetchpriority="high" alt="Lemon cake with icing">

<div class="ad" style="min-height: 160px"></div>

<img src="/img/step-4.jpg" width="800" height="600"
     loading="lazy" alt="Pour the icing over the cake">`,
        notes: [
          'The main photo is in the HTML, so the browser can request it at once. `fetchpriority="high"` says that it is more important than other images.',
          '`width` and `height` give the browser the proportions. It reserves the right space before the file arrives, and the CSS may still change the displayed size.',
          'The box for the advert is there from the start. If no advert comes, the space stays empty, and that is better than a jump.',
          'Only the photo further down is lazy. On the main photo, `loading="lazy"` would delay the LCP.'
        ] },
      { label: 'Servings.jsx: answer first, calculate afterwards', lang: 'jsx',
        code: `// Servings.jsx: before, one long task and no reaction until the end
function onChange(event) {
  setServings(Number(event.target.value));
  setAmounts(recalculate(recipe, Number(event.target.value))); // 240 ms
}

// Servings.jsx: after, the number changes at once
function onChange(event) {
  const next = Number(event.target.value);
  setServings(next);
  setStatus('Calculating…');
  setTimeout(() => {
    setAmounts(recalculate(recipe, next));
    setStatus('');
  }, 0);
}`,
        notes: [
          'In the first version the browser cannot draw until both lines are finished. The user presses and sees nothing for 240 milliseconds.',
          'In the second, the handler ends almost immediately. The browser can draw the new number and the message, and that ends the measured interaction.',
          'The calculation still blocks the page for 240 milliseconds. If the user presses again in that time, the next interaction waits. Making the calculation faster, splitting it up or moving it to a worker is the complete repair.',
          'If several presses follow quickly, cancel the older timer so that only the last number is calculated.'
        ] },
      { label: 'vitals.js: collecting from real visits', lang: 'js',
        code: `// vitals.js: queue the values and send them when the page is hidden
import { onCLS, onINP, onLCP } from 'web-vitals/attribution';

const queue = new Map();

function add(metric) {
  queue.set(metric.name, {
    id: metric.id, name: metric.name, value: metric.value,
    page: document.body.dataset.route,   // "/recipes/:id", not the address
    release: document.body.dataset.release,
    target: metric.attribution.interactionTarget
      ?? metric.attribution.largestShiftTarget
      ?? metric.attribution.target
  });
}
onLCP(add); onINP(add); onCLS(add);

function flush() {
  if (!queue.size) return;
  navigator.sendBeacon('/vitals', JSON.stringify([...queue.values()]));
  queue.clear();
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flush();
});`,
        notes: [
          'The library may call `add` more than once for the same metric, because the value can grow. The `Map` keeps only the latest per name.',
          'A page can be hidden and shown several times. Each time, newer values may be sent with the same `id`. On the server, keep the last value for each `id`.',
          'The listener is registered after the library, so the final values are already in the queue when `flush` runs.',
          'The names of the attribution fields have changed between major versions (verify on your version). `??` takes the first one that exists.'
        ] },
      { label: 'vitals.sql: the p75 for each kind of page', lang: 'sql',
        code: `-- vitals.sql: one row per page type and device, last 7 days
SELECT page, device, name,
       COUNT(*) AS visits,
       PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY value) AS p75
FROM vitals_last_value
WHERE received_at > NOW() - INTERVAL '7 days'
GROUP BY page, device, name
HAVING COUNT(*) >= 300
ORDER BY name, p75 DESC;`,
        notes: [
          '`PERCENTILE_CONT(0.75)` sorts the values in each group and takes the one at three quarters. `AVG` would be the wrong function here.',
          'Mobile and desktop stay apart, because their problems usually differ.',
          '`HAVING` removes groups with few visits, whose p75 would be chance.',
          'Do not calculate a p75 per day and then take the average of the days. Percentiles cannot be averaged. Go back to the individual values.'
        ] }
    ],
    demos: [
      {
        title: 'Feel an interaction',
        intro: 'The button really keeps your browser busy for the time you choose. The page measures how long it takes until the next picture can be drawn.',
        markup: `<div class="demo-controls"><label>Work after the click <select class="wv-ms"><option value="20">20 ms</option><option value="240" selected>240 ms</option><option value="600">600 ms</option></select></label><label><span><input class="wv-first" type="checkbox"> Answer first, work afterwards</span></label><button type="button" class="wv-go">Recalculate</button></div>
          <div class="demo-stage"><p>Amounts for <strong class="wv-serv"></strong> people <span class="wv-status"></span></p><p>Time to the next picture: <strong class="wv-time"></strong></p><p>Worst so far: <strong class="wv-worst"></strong></p></div><p class="demo-readout wv-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          let people = 4, worst = 0;
          const busy = ms => { const end = performance.now() + ms; while (performance.now() < end) { /* keep the main thread busy */ } };
          $('.wv-go').addEventListener('click', () => {
            const start = performance.now(), ms = Number($('.wv-ms').value), first = $('.wv-first').checked;
            people++; G.put($('.wv-serv'), people);
            if (first) { G.put($('.wv-status'), '(calculating…)'); requestAnimationFrame(() => setTimeout(() => { busy(ms); G.put($('.wv-status'), ''); }, 0)); } else busy(ms);
            requestAnimationFrame(() => {
              const t = Math.round(performance.now() - start); worst = Math.max(worst, t);
              G.put($('.wv-time'), t + ' ms'); G.put($('.wv-worst'), worst + ' ms');
              G.put($('.wv-read'), (t <= 200 ? 'Good: ' : t <= 500 ? 'Needs work: ' : 'Poor: ') + (first ? 'the number changed at once, and the work came afterwards. Press quickly several times, and you will notice that the page is still blocked.' : 'the number could change only after the work was finished.'));
            });
          });
          G.put($('.wv-serv'), people); G.put($('.wv-time'), '?'); G.put($('.wv-worst'), '?'); G.put($('.wv-read'), 'Press Recalculate and watch when the number changes.');
        },
        read: 'This is a simplified measurement. The real INP also contains the waiting time before the handler and the drawing itself.'
      },
      {
        title: 'Score a jump',
        intro: 'A text block, 400 pixels high, starts 100 pixels from the top of a screen that is 800 high. Choose the height of the advert that loads above it.',
        markup: `<div class="demo-controls"><label>Height of the advert <input class="wc-h" type="range" min="0" max="300" step="10" value="160"></label><label><span><input class="wc-space" type="checkbox"> Space is reserved</span></label></div>
          <div class="demo-stage"><div class="wc-screens"><div class="wc-phone"><div class="wc-gap wc-gap1"></div><div class="wc-text">text</div></div><div class="wc-phone"><div class="wc-ad"></div><div class="wc-text">text</div></div></div><table><tbody><tr><th scope="row">Area touched</th><td class="wc-impact"></td></tr><tr><th scope="row">Distance</th><td class="wc-dist"></td></tr><tr><th scope="row">Score</th><td class="wc-score"></td></tr></tbody></table></div><p class="demo-readout wc-read" aria-live="polite"></p>`,
        css: '.wc-screens{display:flex;gap:16px;margin-bottom:10px}.wc-phone{width:110px;height:200px;border:2px solid var(--line);border-radius:8px;overflow:hidden;padding-top:25px}.wc-text{height:100px;border:2px solid var(--accent);border-radius:4px;margin:0 6px;text-align:start;padding:4px 8px}.wc-ad{background:var(--bad);border-radius:4px;margin:0 6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), screen = 800, top = 100, height = 400;
          function draw() {
            const ad = Number($('.wc-h').value), reserved = $('.wc-space').checked, moved = reserved ? 0 : ad;
            const area = moved ? (Math.min(screen, top + height + moved) - top) / screen : 0, dist = moved / screen, score = area * dist;
            $('.wc-ad').style.height = ad / 4 + 'px'; $('.wc-gap1').style.height = (reserved ? ad / 4 : 0) + 'px';
            G.put($('.wc-impact'), area.toFixed(3)); G.put($('.wc-dist'), dist.toFixed(3)); G.put($('.wc-score'), score.toFixed(3));
            G.put($('.wc-read'), 'The advert is ' + ad + ' pixels high. ' + (reserved ? 'Its space was empty before, so the text does not move.' : !moved ? 'Nothing moves.' : score <= 0.1 ? 'This single jump stays under 0.1, but a second one soon after it would be added.' : score <= 0.25 ? 'This jump alone is above 0.1.' : 'This jump alone is above 0.25, which counts as poor.'));
          }
          $('.wc-h').addEventListener('input', draw); $('.wc-space').addEventListener('change', draw); draw();
        },
        read: 'The advert itself does not count as shifted, because it is new. What counts is the text that was there and had to move.'
      }
    ],
    mistakes: [
      { wrong: 'Lighthouse gives 100, so we pass Core Web Vitals.', right: 'Lighthouse is one simulated visit. Whether a page passes is decided by the p75 of real visits, with real phones and interactions.' },
      { wrong: 'Lighthouse shows our INP.', right: 'A normal run has no interactions, so it shows TBT, which is only a hint. Measure INP with real users, or by interacting yourself in DevTools.' },
      { wrong: 'All images should have `loading="lazy"`.', right: 'Not the main photo at the top. Lazy loading delays its request and makes LCP worse. Use it for images further down.' },
      { wrong: 'CLS is measured in pixels.', right: 'It has no unit. Each jump is the share of the screen that is affected, multiplied by the distance as a share of the screen.' },
      { wrong: 'INP measures only my event handler.', right: 'It also contains the waiting time before the handler and the time until the next picture is drawn.' },
      { wrong: 'I send the metrics in the `unload` event.', right: 'It often does not fire on phones, and it can block the back button cache. Send when `visibilityState` becomes `hidden`, with `sendBeacon`.' },
      { wrong: 'The lab shows an improvement, so we are done.', right: 'Wait for the p75 of real visits on that kind of page, split by device and release. Set an alert on it, so that the next large script does not go unnoticed.' }
    ],
    say: [
      'There are three Core Web Vitals. LCP is the time until the largest image or text block is visible, and it should be at most 2.5 seconds. INP is how long the page takes to show a reaction to clicks, taps and keys, and it should be at most 200 milliseconds. CLS scores unexpected movement, and it should be at most 0.1. All of them are judged at the 75th percentile of real visits.',
      'INP replaced FID in 2024. FID looked only at the first interaction and only at the delay before the handler started. INP covers the whole visit and the full time until the screen changes.',
      'Lab tools such as Lighthouse run one controlled test. They are good for finding causes and for catching regressions before a release, but they have no real devices and no interactions. If they disagree with field data, I trust the field.',
      'To collect the values, I use the web-vitals library with its attribution build. I send them with sendBeacon when the page becomes hidden, together with the page type, the device and the release. Then I look at the largest part first, for example the load delay of the main image, before I change anything.'
    ],
    follow: [
      ['The main photo is small, and LCP is still 4 seconds. Where do you look?', 'At the four parts. If the first byte is slow, it is the server, a redirect or a missing cache. If the load delay is long, the browser found the image late, for example because JavaScript or CSS inserts it. If the render delay is long, a script or a stylesheet is blocking the drawing. The file size matters only for the load duration, so I would not start there.'],
      ['How do you improve INP on a page with many third-party scripts?', 'First I find out which part is long. If it is the input delay, the third-party scripts are probably running at the wrong moment, and I load them later, or not at all on this page. That is often a negotiation with marketing, because each script has an owner and a purpose. Showing numbers per script helps more than a general complaint.'],
      ['Does passing Core Web Vitals improve the ranking in Google?', 'Google says that page experience is one of many signals and that relevant content matters more. I would not promise a better position. The stronger argument is the visitors themselves, because a page that answers late loses people whatever its position is.'],
      ['How would you measure a single-page app?', 'The first load is covered by the normal metrics. For view changes I set a mark when the user clicks and another when the new view is drawn, and send the difference with the route. INP and CLS continue over the whole visit, so I add the route at the moment of the event. The extra code is a cost, so I start with the two or three most used changes.'],
      ['Why not simply measure every visit in full detail?', 'The measuring code loads and runs as well, and storing everything costs money. I usually record a sample, and more details for the bad visits only. If I select by bad results, though, the percentiles are no longer right, so I keep an unselected sample for the statistics.']
    ],
    quiz: [
      ['A page has LCP values of 1, 1, 1, 1, 2, 2, 5 and 9 seconds. What is the p75, and does it pass?', 'Sorted, the sixth of eight is 2 seconds, so it passes. The average is 2.75 seconds and would suggest a failure. The two slow visits still deserve a look.'],
      ['A heading is drawn at 1 second. At 3 seconds a cookie banner with a lot of text covers half of the screen. What may the LCP element be?', 'The banner, because its text block can be the largest visible content. Show it as part of the first HTML, or make it smaller. The attribution data reveals such cases.'],
      ['A menu opens 200 milliseconds after a click and pushes the content down. Does this add to CLS?', 'No. It happens within 500 milliseconds of the click, so it counts as expected. If the menu waited 800 milliseconds for data, it would count.'],
      ['The handler takes 30 milliseconds, and INP is 380. What could be responsible for the rest?', 'The time before it, if another script was running, or the time after it, if the browser had to lay out and draw a very large page. Look at the input delay and the presentation delay.'],
      ['After a repair, Lighthouse is better, and the CrUX figure is unchanged after three days. Did the repair fail?', 'You cannot tell yet. CrUX covers 28 days, so most of the visits in it are from before. Your own field data, filtered by release, shows the effect within a day or two.'],
      ['The p75 for mobile is 2.4 on Monday and 2.6 on Tuesday. May you report 2.5 for both days?', 'No. Percentiles cannot be averaged. Calculate the p75 again from all visits of the two days.'],
      ['A team adds `width` and `height` to all images. Which metric improves, and which does not?', 'CLS improves, because the space is reserved. LCP and INP stay about the same, since the images do not load faster and the main thread does the same work.']
    ],
    takeaways: [
      'LCP asks when the main content is visible, INP asks how fast the page answers, and CLS asks whether it stays still.',
      'Good means at most 2.5 seconds, 200 milliseconds and 0.1 for 75 of 100 real visits.',
      'LCP has four parts and INP has three, and the largest part tells you what to repair.',
      'INP replaced FID because it covers all interactions and the time until the screen changes.',
      'Reserve space for images and adverts, and never lazy-load the main photo.',
      'Lab data helps you find causes, and field data shows what people experience.',
      'Send the values with `sendBeacon` when the page becomes hidden, not in `unload`.',
      'Split the results by page type, device and release, and never average percentiles.'
    ],
    related: ['lcp-38s-nextjs-pdp', 'inp-5000-filter-optimization', 'cls-regression-nextjs-catalog', 'lighthouse-ci-pipeline', 'instant-back-forward'],
    staff: [
      'Put each metric beside a result that the product team follows, and prove cause and effect with an A/B test if it matters.',
      'Gate releases on steady lab values such as script size, and judge success by the field p75 per page type.',
      'Remember the blind spots: view changes in single-page apps, slow results behind a spinner, and pages that fail.',
      'Sample, store the rate, ignore tiny groups, and send route patterns instead of addresses that may hold personal data.'
    ],
    sources: [
      ['web.dev: Web Vitals', 'https://web.dev/articles/vitals'],
      ['web.dev: Interaction to Next Paint (INP)', 'https://web.dev/articles/inp'],
      ['web.dev: LCP and its four parts', 'https://web.dev/articles/optimize-lcp'],
      ['GitHub: the web-vitals library', 'https://github.com/GoogleChrome/web-vitals']
    ],
    portal: {
      good: [
        'At the p75 of real visits: LCP up to 2.5 s, INP up to 200 ms (it replaced FID), CLS up to 0.1.',
        'Split LCP and INP into parts before repairing. Send values with `sendBeacon` when the page is hidden.'
      ],
      code: { lang: 'javascript', tags: ['performance', 'web-vitals', 'rum'], src: "import { onCLS, onINP, onLCP } from 'web-vitals/attribution';\nonLCP(add); onINP(add); onCLS(add); // queue the latest value\ndocument.addEventListener('visibilitychange', () => {\n  if (document.visibilityState === 'hidden') flush(); // navigator.sendBeacon\n});" }
    }
  });
})();
