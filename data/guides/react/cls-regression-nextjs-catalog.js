(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('cls-regression-nextjs-catalog', {
    schema: 3,
    id: 'cls-regression-nextjs-catalog',
    track: 'react',
    order: 25,
    level: 'Hard',
    title: 'Fix a CLS regression on a Next.js catalog route from 0.04 to 0.31',
    concepts: ['react', 'nextjs', 'cls', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can find out why a page suddenly jumps, repair the real cause and not the victim, and notice it earlier the next time.',
    ask: ['Since when, and on which page?', 'On phones, on computers, or on both?', 'Was there a release, or did someone change content?', 'Are there tests with variants, banners or advertising?'],
    plain: 'Yesterday the catalogue was quiet: CLS 0.04. Today it is 0.31, and visitors tap on the wrong product because everything jumps down. Nobody has released anything. How do you find the reason?',
    start: {
      know: 'You know that CLS measures how much a page jumps, and that Next.js sends finished HTML first.',
      need: 'Something jumps because something **else** arrived late or became larger. The report names the thing that was pushed. The culprit stands **above** it.'
    },
    words: [
      ['CLS', 'How much the page jumps. Good is up to 0.1.'], ['Layout shift', 'One single jump.'], ['Impact', 'Which share of the screen has moved.'], ['Distance', 'How far, as a share of the screen height.'], ['Hydration', 'React takes over the finished HTML.'], ['Skeleton', 'Grey placeholders while loading.'], ['Fallback font', 'The font that is shown until the real one is there.'], ['aspect-ratio', 'CSS: keep space in this shape.'], ['CMS', 'The program in which editors maintain content.'], ['Regression', 'Something that was good has become bad.']
    ],
    big: [
      { figure: 'push' },
      { ordered: ['Who is affected, and since when?', 'Which element was pushed, and by what?', 'Stop the damage.', 'Repair the cause.', 'Check the usual other causes.', 'Catch the next one.'] }
    ],
    lesson: [
      {
        title: 'The first questions',
        body: [
          { word: ['CLS', 'It comes from real visits. So first look at who is affected:'] },
          { lines: { title: 'Questions to the data', lang: 'text', rows: [
            ['Since when?', 'Tuesday, 9:10. Suddenly, not gradually.'],
            ['Which page?', 'Only the catalogue.'],
            ['Which devices?', 'Mainly phones.'],
            ['Was there a release?', 'No. The last one was on Friday.']
          ] } },
          { word: ['CMS', 'No release, and yet something has changed. So look at everything that can change **without** code: content from the CMS, tests with variants, advertising, foreign scripts.'] },
          { word: ['Regression', 'Write down everything that happened at this time and compare. Here: at 9:05 an editor switched on a banner "Free delivery until Sunday".'] },
          { think: { q: 'Why are phones hit harder than computers?', a: 'The same text needs more lines on a narrow screen, so the banner is taller. And the screen is lower, so the same number of pixels is a larger share.' } }
        ]
      },
      {
        title: 'Victim and culprit',
        body: [
          { word: ['Layout shift', 'The browser reports each jump: when, how large, and which elements were moved.'] },
          'With `web-vitals/attribution` you get the largest one from real visits. Here it says: `ul.products`, 0.27, after 1.4 seconds.',
          'Many now look for the mistake in the list. But the list has done nothing. It was **pushed**. So look for what stands above it and arrived at 1.4 seconds.',
          { word: ['Impact', 'The share of the screen that has moved.'] },
          { word: ['Distance', 'And how far, as a share of the height. Multiplied, this is the value:'] },
          { play: { id: 'calc', title: 'Try it: calculate the jump', js: "const jump = ({ screen, top, added }) => {\n  // everything from \"top\" down moves by \"added\"\n  const impact = (screen - top) / screen;\n  const distance = added / screen;\n  return { impact: impact.toFixed(2), distance: distance.toFixed(2), value: (impact * distance).toFixed(3) };\n};\n\nconsole.log('phone   ', jump({ screen: 844, top: 60, added: 245 }));\nconsole.log('computer', jump({ screen: 1000, top: 60, added: 56 }));", task: 'How high may the banner be on the phone so that the jump stays below 0.1?' } },
          { think: { q: 'The banner itself does not appear in the report. Why?', a: 'It was not there before. Something new does not count as moved. Only what was already visible and stands somewhere else now counts.' } }
        ]
      },
      {
        title: 'Which jumps count together?',
        body: [
          'A visit has many jumps. CLS is not the sum of all of them. Otherwise a page that someone keeps open for an hour would always be bad. The browser forms **groups**:',
          { list: ['Two jumps belong together if less than one second lies between them.', 'A group lasts five seconds at most.', 'The number of the page is the **worst group**.', 'Jumps within half a second after a click or a key do not count. The person has caused them.'] },
          { play: { id: 'groups', title: 'Try it: calculate CLS like the browser', task: 'Move the third jump to 2,300 ms. Which group is the worst now?', js: "const jumps = [\n  { at: 1400, value: 0.27 }, { at: 1900, value: 0.04 },        // banner, then a font\n  { at: 9000, value: 0.12 },                                    // an advert further down\n  { at: 12000, value: 0.30, afterClick: true },                 // \"Show more\"\n];\n\nlet worst = 0, group = null;\nfor (const j of jumps) {\n  if (j.afterClick) continue;\n  if (group && j.at - group.last < 1000 && j.at - group.first < 5000) { group.sum += j.value; group.last = j.at; }\n  else group = { first: j.at, last: j.at, sum: j.value };\n  console.log('at', j.at, 'group is now', group.sum.toFixed(2));\n  worst = Math.max(worst, group.sum);\n}\nconsole.log('CLS', worst.toFixed(2));" } },
          'For your work this means: look for the worst group and leave the rest alone at first. If the advert at 9 seconds is repaired, the number of this page does not change at all.',
          'And beware of the click rule. Half a second is short. If "Show more" loads for 800 ms and only then pushes the page, it **does** count. So show the space immediately after the click, with grey cards of the right height.',
          { think: { q: 'After a tap on "Filter" a panel opens with an animation of 700 ms that pushes the list down. Does it count?', a: 'The part after the first 500 ms does. Lay the panel over the page, or push with `transform`, which never counts.' } }
        ]
      },
      {
        title: 'Why does the banner come so late?',
        body: [
          { word: ['Hydration', 'Next.js sends finished HTML. After that the JavaScript is loaded, and React takes over the page.'] },
          'The banner was a client component with `useEffect`: only **after** hydration does it ask the CMS, and then it appears. At this moment the list has long been visible.',
          { stepper: 'late' },
          'First stop the damage: the editor switches the banner off. That takes one minute, and afterwards you can repair in peace.',
          { think: { q: 'Would it help to show the banner after five seconds, when everything is loaded?', a: 'No. CLS is measured during the whole visit. The jump is just as large, and people are in the middle of reading.' } }
        ]
      },
      {
        title: 'Repair the cause',
        body: [
          'The best repair: the banner is already in the **first HTML**. Then there is nothing that could be pushed:',
          { lines: { title: 'app/catalogue/page.jsx', lang: 'jsx', rows: [
            ['async function getBanner() {', 'The banner is now fetched on the server, before the page is sent.'],
            ['  try {', 'The banner comes from another server, so it can fail.'],
            ['    const answer = await fetch(\'https://cms.example.com/banner\', {', 'Ask the server that manages the banner. `await` waits for its answer.'],
            ['      next: { revalidate: 60, tags: [\'banner\'] },', 'The answer is kept for 60 seconds. The tag makes it possible to throw it away earlier.'],
            ['      signal: AbortSignal.timeout(300),', 'After 300 milliseconds we give up. The banner must never hold up the page.'],
            ['    });', ''],
            ['    return answer.ok ? await answer.json() : null;', 'A good answer: use the banner. Otherwise do without it.'],
            ['  } catch {', 'We come here if the network fails or the time is over.'],
            ['    return null;', 'A page without a banner is better than no page.'],
            ['  }', ''],
            ['}', ''],
            ['export default async function Page() {', 'The catalogue page.'],
            ['  const banner = await getBanner();', 'The banner is known before the first line of HTML is written.'],
            ['  return (', ''],
            ['    <>', ''],
            ['      {banner && <p className="banner">{banner.text}</p>}', 'If there is one, it is in the HTML from the beginning. So nothing is pushed down later.'],
            ['      <ProductList />', 'The list of products comes below it.'],
            ['    </>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          'If this is not possible, there are three other ways. All of them have in common that the space is known **beforehand**:',
          { ordered: ['Keep space free: `min-height` for the place.', 'Lay it **over** the page, for example at the bottom edge (`position: fixed`).', 'Show it only after a tap. What happens within half a second after it does not count.'] },
          { demo: 0 },
          { think: { q: 'What is wrong with `<Suspense fallback={null}><Banner /></Suspense>`?', a: 'It is the same mistake in a new dress: first nothing, then a banner that pushes everything. The placeholder must be as high as the content.' } }
        ]
      },
      {
        title: 'Show the banner to the right people without a jump',
        body: [
          'The banner should have a "Close" button, and anyone who has closed it should not see it again. Many remember that in `localStorage`. But the server does not know `localStorage`. So the HTML contains the banner, and the browser takes it away after hydration. The page jumps **up**.',
          'Two clean ways:',
          { table: { title: 'Remember "closed"', head: ['Way', 'How?', 'Price'], rows: [
            ['a cookie', 'the server reads it and leaves the banner out', 'the page depends on the visitor, so this part cannot be stored for all'],
            ['a tiny script in the head', 'sets a class before anything is painted, CSS hides the banner', 'three lines of script that block briefly']
          ] } },
          { lines: { title: 'The second way', lang: 'html', rows: [
            ['<script>', 'In the `<head>`, so before the first picture.'],
            ["  try { if (localStorage.getItem('banner') === 'closed')", 'Has this browser closed it?'],
            ["    document.documentElement.classList.add('no-banner'); } catch {}", 'Note it at the `<html>` element. If the storage is blocked: nothing happens.'],
            ['</script>', 'The end.'],
            ['<style>.no-banner .banner { display: none }</style>', 'The banner takes no space from the beginning.']
          ] } },
          'The HTML stays the same for everybody, so it can lie on the CDN. And there is no jump, because the decision falls before the first painting.',
          'When someone presses "Close", the list moves up. This does not count, because it happens directly after a click.',
          { think: { q: 'Why does the class stand at `<html>` and not at the banner?', a: 'At this moment the banner does not exist yet. The parser is still in the head. `<html>` is the only element that is certainly there.' } }
        ]
      },
      {
        title: 'The usual other causes',
        body: [
          'If you are already at it, look at the four others as well. Together with late content they make up almost all cases:',
          { word: ['aspect-ratio', '**Pictures without a size.** `width` and `height`, or a parent element with `aspect-ratio`. With `next/image` and `fill` the parent decides!'] },
          { word: ['Skeleton', '**Placeholders with the wrong height.** If the skeleton is 200 high and the card 340, everything jumps when swapping.'] },
          { word: ['Fallback font', '**Fonts.** The real font is wider, the heading suddenly needs two lines. `next/font` adjusts the replacement so that both take up the same space.'] },
          '**Animations** of `top` or `height`. With `transform` nothing jumps, and it does not count.',
          { play: { id: 'space', title: 'Try it: with and without space', height: 210, run: true, html: "<button id=\"go\">Load picture (after 1 second)</button>\n<label><input type=\"checkbox\" id=\"keep\"> keep space free</label>\n<div id=\"place\"></div>\n<p style=\"margin: 0\">This text you want to read.</p>\n\n<script>\ngo.onclick = () => {\n  place.replaceChildren();\n  place.style.minHeight = keep.checked ? '90px' : '';\n  setTimeout(() => {\n    const box = document.createElement('div');\n    box.style.cssText = 'height: 90px; background: teal';\n    place.append(box);\n  }, 1000);\n};\n</script>", task: 'Look at the text while loading. With which setting could you go on reading?' } },
          { think: { q: 'Every skeleton card is exactly as high as a real one. Can something still jump?', a: 'Yes, if the **number** is different: 12 grey ones, and then only 3 hits. Then the footer jumps up.' } }
        ]
      },
      {
        title: 'Catch the next one',
        body: [
          'The next cause may come from the CMS again, where no test of the pipeline runs. So you need two nets:',
          { ordered: ['**A test** that loads the page with the **longest** banner text, on a narrow screen, and measures the jumps.', '**An alarm** on the number from real visits, per page and per kind of device.'] },
          { lines: { title: 'cls.spec.js (Playwright)', lang: 'js', rows: [
            ['test(\'the catalogue does not jump\', async ({ page }) => {', 'A test in a real browser. `page` is its page.'],
            ['  await page.setViewportSize({ width: 360, height: 800 });', 'A small phone, because the jump is largest there.'],
            ['  await page.addInitScript(() => {', 'This code runs in the page before anything else.'],
            ['    window.jumps = [];', 'The list for all jumps.'],
            ['    new PerformanceObserver(list => {', 'An observer that hears about each layout shift.'],
            ['      for (const e of list.getEntries()) if (!e.hadRecentInput) window.jumps.push(e.value);', 'Note the size of each jump. Jumps directly after a click or key press do not count, because the user expects them.'],
            ['    }).observe({ type: \'layout-shift\', buffered: true });', '`buffered: true` also gives the jumps that happened before the observer was ready.'],
            ['  });', ''],
            ['  await page.goto(\'/catalogue?banner=longest\');', 'Open the catalogue with the longest banner. This is the worst case.'],
            ['  await page.getByRole(\'listitem\').first().waitFor();', 'Wait until the first product is visible.'],
            ['  await page.waitForTimeout(3000);', 'Give late things time to arrive.'],
            ['  const sum = await page.evaluate(() => window.jumps.reduce((a, b) => a + b, 0));', 'Add up all jumps inside the page, and bring the sum back into the test.'],
            ['  expect(sum).toBeLessThan(0.05);', '0.1 still counts as good. We are stricter, so that there is some room.'],
            ['});', '']
          ] } },
          { demo: 1 },
          { think: { q: 'Why is a fixed pause all right here, although one normally avoids it?', a: 'We are not waiting for something definite, but want to see that **nothing more** happens. For that one has to watch for a while.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Lighthouse shows 0', body: [
        'It only loads the page and does not scroll. It has no consent for advertising and perhaps gets another variant of a test. That is why real visits count.'
      ] },
      { title: 'Groups of jumps', body: [
        'Not all jumps of a visit are added up. They are grouped (less than 1 second apart, at most 5 seconds), and the worst group counts.'
      ] },
      { title: 'Personal banners', body: [
        'If the text depends on the user, the server can read it from the cookie. If this is too slow, reserve the height and fill in only the text later.'
      ] },
      { title: 'Variant tests in the browser', body: [
        'Tools that rebuild the page after loading are a frequent cause. Better decide on the server, for example in the proxy of Next.js, and send the finished variant.'
      ] }
    ],
    walk: [
      'The whole case as a plan that you can recite:',
      { code: { label: 'the first fifteen minutes', lang: 'text', src: "0 min    0.31 since Tuesday 9:10. Only /catalogue, mainly phones.\n2 min    No release since Friday. Who else can change something?\n         CMS, variant tests, advertising, foreign scripts\n4 min    Report: ul.products was pushed, 0.27, after 1.4 s\n5 min    What stands above it?   the banner\n         Since when?             CMS: switched on at 9:05\n6 min    Switch it off. The number falls.\n\n         Now in peace:\n         banner into the first HTML, with a time limit\n         pictures, placeholders, fonts checked\n         test with the longest text, alarm on real visits" } },
      'And a helper that shows you each jump in the console while you look for it:',
      { code: { label: 'console', lang: 'js', src: "new PerformanceObserver(list => {\n  for (const jump of list.getEntries()) {\n    if (jump.hadRecentInput) continue;                       // after a tap: expected\n    console.log(\n      jump.value.toFixed(3), 'after', Math.round(jump.startTime), 'ms',\n      jump.sources.map(s => [s.node, Math.round(s.currentRect.top - s.previousRect.top) + ' px']),\n    );\n  }\n}).observe({ type: 'layout-shift', buffered: true });" } },
      { lines: { title: 'How to read the output', lang: 'text', rows: [
        ['0.269 after 1412 ms', 'One large jump. The time says what was arriving just then.'],
        ['ul.products, 245 px', 'Was pushed down by 245 pixels. So something 245 high was inserted above it.']
      ] } }
    ],
    mistakes: [
      { wrong: '"The report names the list, so the list is broken."', right: 'It is the victim. Look above it.' },
      { wrong: 'Looking only at releases.', right: 'Content, tests and advertising change without code.' },
      { wrong: '`Suspense` with an empty placeholder above other content.', right: 'A placeholder with the same height.' },
      { wrong: '"We use `next/image`, so nothing can happen."', right: 'With `fill` the parent needs a shape.' },
      { wrong: 'Switched off, number good, closed.', right: 'Repair, test, alarm.' },
      { wrong: 'Reading "banner closed" from `localStorage` in an effect.', right: 'Decide before the first painting: with a cookie on the server or with a tiny script in the head.' }
    ],
    say: [
      'I begin with the data: since when, which page, which devices. Suddenly and without a release makes me think of the CMS, of variant tests or advertising.',
      'The report names the element that was pushed. The culprit stands above it and arrived at that moment. Here it is a banner that comes only after hydration.',
      'First I switch it off. Then it goes into the first HTML, with a short time limit. Everything that comes late needs a place that is reserved beforehand.',
      'Afterwards a test with the longest text on a narrow screen, and an alarm on the number from real visits.'
    ],
    follow: [
      ['Does it count when an area opens after a click?', 'No, if it happens within half a second after the click. If the content only comes from the server after two seconds, it does.'],
      ['How do you explain the priority to a product manager?', 'I show a video of someone who wants to tap "Buy" and hits the banner instead. And how many visits are affected.'],
      ['Why not simply reserve space always, also without a banner?', 'Possible, but then there is an ugly gap most of the time. That is why I prefer to know it on the server.'],
      ['How do you deal with advertising whose height is not known?', 'I reserve the most frequent height, cut off larger ones, and do not place it above the content.'],
      ['How is CLS calculated from single jumps?', 'Jumps with less than a second between them form a group of at most five seconds. The worst group is the value. Jumps within 500 ms after an input do not count.']
    ],
    quiz: [
      ['Which element does the report name?', 'The one that was moved, not the cause.'],
      ['How is one jump calculated?', 'Affected share of the screen times distance.'],
      ['What can change a page without a release?', 'CMS, variant tests, advertising, foreign scripts.'],
      ['Which repair is best for a late banner?', 'Put it into the first HTML.'],
      ['Which animation does not count?', 'One with `transform`.'],
      ['What does a skeleton need?', 'The same height as the real content.'],
      ['Is CLS the sum of all jumps of a visit?', 'No, only of the worst group.']
    ],
    takeaways: [
      'Since when, where, on what?',
      'The victim is in the report, the culprit above it.',
      'First stop, then repair.',
      'Late things need a reserved place.',
      'A test and an alarm for the next time.'
    ],
    figures: [
      {
        id: 'push', viewBox: '0 0 360 200', title: 'Who pushes whom?',
        desc: 'Before: list directly under the header. After: banner in between, list pushed down by 245 px.',
        caption: 'Red is the culprit. The report, however, names the list.',
        svg: `${T(84, 16, 'before', 'd-dim d-small d-mid')}${B(14, 24, 140, 26, 'f-grey', 'header')}${B(14, 56, 140, 134, 'f-blue', 'list')}${A('M162 104 H196')}${T(276, 16, 'after 1.4 s', 'd-dim d-small d-mid')}${B(206, 24, 140, 26, 'f-grey', 'header')}${B(206, 56, 140, 44, 'f-red', 'banner')}${B(206, 106, 140, 84, 'f-yellow', 'list', 'pushed')}`
      }
    ],
    steppers: [
      {
        id: 'late', viewBox: '0 0 360 170', title: 'The way of the banner',
        desc: '0.4 s HTML visible with list. 1.0 s hydration, useEffect asks CMS. 1.4 s banner appears, list jumps. Repaired: banner in HTML at 0.4 s.',
        svg: frames([['0.4 s', 0, 'The HTML is there. The list is visible, people begin to read.'], ['1.0 s', 0, 'React has taken over. Only now does the effect ask the CMS for a banner.'], ['1.4 s', 1, 'The answer is there. The banner is inserted, and the list jumps down.'], ['0.4 s', 2, 'Repaired: the server has already asked. The banner is in the first HTML, and nothing jumps.']].map(([s, k, t], i) => [t, `${T(60, 84, s, 'd-bold d-mid')}${k ? B(130, 14, 200, 40, k === 1 ? 'f-red' : 'f-green', 'banner') : ''}${B(130, k ? 60 : 14, 200, k ? 92 : 138, k === 1 ? 'f-yellow' : 'f-blue', 'list', i === 1 ? 'asking the CMS' : k === 1 ? 'jumped' : 'quiet')}`]))
      }
    ],
    demos: [
      {
        title: 'Does it jump?',
        intro: 'Something appears one second after loading, above the text. Which way do you choose?',
        markup: `<div class="demo-controls"><label>Way <select class="dj-w"><option value="0">simply insert it</option><option value="1">Suspense with an empty placeholder</option><option value="2">place with min-height</option><option value="3">in the first HTML</option><option value="4">at the bottom edge, over the page</option><option value="5">only after a tap</option></select></label><label>Height on the phone (pixels) <input type="range" class="dj-h" min="20" max="300" step="5" value="245"></label></div><div class="demo-stage"><b class="dj-o"></b></div><p class="demo-readout dj-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const W = ['Everything below is pushed.', 'The same as simply inserting. The placeholder has no height.', 'The space was already there. A short gap is visible.', 'It was there from the beginning.', 'It covers something, but pushes nothing.', 'Within half a second after the tap it is expected.'];
          function draw() { const w = +$('.dj-w').value, h = +$('.dj-h').value; const v = w < 2 ? (784 / 844) * (h / 844) : 0; G.put($('.dj-o'), 'jump: ' + v.toFixed(3) + (v <= 0.1 ? ', good' : v <= 0.25 ? ', needs work' : ', poor')); G.put($('.dj-r'), W[w]); }
          for (const e of root.querySelectorAll('select, input')) e.addEventListener('input', draw); draw();
        },
        read: 'Four of six ways are always 0, no matter how high the banner is.'
      },
      {
        title: 'Which cause is it?',
        intro: 'Read the observation.',
        markup: `<div class="demo-stage"><b class="wc-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Late content</button><button type="button" data-a="1">Picture without size</button><button type="button" data-a="2">Font</button><button type="button" data-a="3">Placeholder</button><button type="button" class="wc-n">Next</button></div><p class="demo-readout wc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Late content', 'Picture without size', 'Font', 'Placeholder']; const Q = [['Many small jumps, one per product, while the photos arrive', 1, 'Each photo pushes what stands below it.'], ['One tiny jump, the heading suddenly has two lines', 2, 'The real font is wider than the replacement.'], ['Exactly when the grey boxes disappear, the page becomes longer', 3, 'The placeholders were lower than the cards.'], ['Only since the editor worked in the CMS', 0, 'New content that comes after hydration.'], ['Only in the test group of a variant test', 0, 'The tool rebuilds the page after loading.']]; let at = 0;
          function draw() { G.put($('.wc-q'), Q[at][0]); G.put($('.wc-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wc-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.wc-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The moment of the jump is the best clue: what was arriving just then?'
      }
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'what the three numbers measure'], ['hydration-mismatch-production', 'from the HTML to the running app']],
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
      good: ['Since when, which page, which devices, which element? The element in the report was pushed, the cause stands above it. Without a release suspect CMS content, variant tests, advertising and foreign scripts.', 'Late content needs the first HTML, a reserved place, a layer on top, or a tap. Never `<Suspense fallback={null}>` above other content. Then: picture sizes, skeleton heights, fonts. A test with the longest text on 360 px, and an alarm on field data.'],
      code: { lang: 'jsx', tags: ['react', 'nextjs', 'cls'], src: "async function getBanner() {\n  try {\n    const answer = await fetch(URL, { next: { revalidate: 60 }, signal: AbortSignal.timeout(300) });\n    return answer.ok ? await answer.json() : null;\n  } catch { return null; }                             // no banner is better than no page\n}\nexport default async function Page() {\n  const banner = await getBanner();                    // in the first HTML: nothing is pushed later\n  return <>{banner && <p className=\"banner\">{banner.text}</p>}<ProductList /></>;\n}\n// picture with fill: the parent keeps the space\n<div style={{ position: 'relative', aspectRatio: '4 / 3' }}><Image src={p.photo} alt={p.name} fill sizes=\"240px\" /></div>" }
    }
  });
})();
