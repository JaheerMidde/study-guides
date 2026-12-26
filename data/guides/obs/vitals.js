(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: a small screen, the time, and the three numbers so far.
  const fr = (time, screen, lcp, inp, cls, note, f = [gr, gr, gr]) => `${B(12, 12, 150, 172, 'f-none')}${screen}${T(190, 34, 'time', S)}${T(190, 60, time, 'd-bold')}${[['LCP', lcp], ['INP', inp], ['CLS', cls]].map(([n, v], i) => T(292 + i * 142, 34, n, S) + B(292 + i * 142, 44, 132, 48, f[i], [v, 'd-bold'])).join('')}${T(190, 140, note)}`;
  const title = B(20, 20, 134, 26, bl, ['Firefly walk', 'd-small']), photo = (y, c = ok, t = 'photo') => B(20, y, 134, 62, c, [t, 'd-small']), text = (y, c = gr) => B(20, y, 134, 30, c, ['choose evening', 'd-small']), box = B(20, 52, 134, 26, ye, ['weather', 'd-small']);

  registerGuide('vitals', {
    schema: 2,
    id: 'vitals', track: 'obs', order: 2, level: 'Medium',
    title: 'What are Core Web Vitals?',
    concepts: ['performance', 'monitoring'],
    verified: '2026-12-26',
    goal: 'Clio and Elwin lead walks through a wood at night, to see the fireflies. Their page has a large photo, a button "choose evening" and a small box with the weather. People say that it is "somehow slow". By the end of this guide you will be able to turn this "somehow" into one of three numbers, work out each of them **by hand**, take it apart, and name the repair that fits the slow part.',
    question: ['What are Core Web Vitals?', 'Our LCP is 3.4 seconds. What do you do?'],
    ask: [
      'Do the numbers come from **real visits** or from a test?',
      'Which **page**, and which devices?',
      'Is it the 75th percentile or an average?',
      'Is it an app that changes pages without loading?',
      'What has changed since the number was still good?'
    ],
    plain: 'Whoever asks this wants to hear three things: what each number **feels** like, what the limits are, and that you go from a red number to its cause in an orderly way. The last is what separates the answers.',
    expects: [
      'LCP: is the main thing there? 2.5 seconds.',
      'INP: does the page answer? 200 milliseconds.',
      'CLS: does it stay still? 0.1.',
      'Measured at the 75th percentile of real visits.',
      'LCP consists of four parts, INP of three.',
      'First find the slow part, then repair.',
      'The laboratory explains, the real visits decide.'
    ],
    words: [
      ['LCP', 'Largest Contentful Paint: when the largest picture or text is there.'],
      ['INP', 'Interaction to Next Paint: from the tap to the next picture on the screen.'],
      ['CLS', 'Cumulative Layout Shift: how much jumps without anybody having asked for it.'],
      ['Threshold', 'The limit up to which a value counts as good.'],
      ['p75', 'Three out of four visits are as good as this or better.'],
      ['Field data', 'From real visits.'],
      ['Lab data', 'From a test on one computer.'],
      ['TTFB', 'Time to First Byte: until the server has sent the first piece.'],
      ['Main thread', 'The one who does everything: JavaScript, layout, answering.'],
      ['Long task', 'A piece of work of more than 50 ms.'],
      ['Session window', 'Jumps close together, counted as one.'],
      ['Preload scanner', 'Looks ahead in the HTML for files, while the rest is still waiting.'],
      ['Baseline', 'Says since when all large browsers can do something.'],
      ['Soft navigation', 'A new page inside an app, without loading a document.']
    ],
    prereqs: [
      ['core-web-vitals-lcp-inp-cls', 'the three numbers in a visit'],
      ['performance-basics', 'loading and drawing'],
      ['event-loop', 'why the main thread is busy']
    ],
    analogy: {
      title: 'the lift in a tall house',
      paras: [
        'You press the button and the lift should come. Three things decide whether you like this lift. How long until it is **there**? That is LCP. How soon does the button **light up** after you have pressed it? That is INP: the lift may still be far away, but you know that you have been heard. And does it stop **level** with the floor, or do you stumble on the way out? That is CLS.',
        'If the lift is slow, nobody simply orders a stronger motor. The caretaker looks first: does it stop at every floor? Is the door slow? Does somebody hold it open in the cellar? Each reason has another remedy. The same goes for a slow page. "3.4 seconds" is not a cause yet. Only the four parts of it show where the time goes.'
      ]
    },
    figures: [
      {
        id: 'three', viewBox: '0 0 720 212', title: 'Three feelings, three numbers',
        desc: 'LCP: is it there? Good up to 2.5 seconds, poor over 4. INP: does it answer? Good up to 200 milliseconds, poor over 500. CLS: does it stay still? Good up to 0.1, poor over 0.25.',
        caption: 'A page passes if all three are good at the 75th percentile.',
        svg: `${[['LCP', 'Is it there?', '2.5 s', '4 s'], ['INP', 'Does it answer?', '200 ms', '500 ms'], ['CLS', 'Does it stay still?', '0.1', '0.25']].map(([n, q, g, p], i) => T(12, 42 + i * 62, n, 'd-bold') + T(66, 42 + i * 62, q, 'd-small') + B(220, 18 + i * 62, 170, 40, ok, ['good', 'd-small']) + B(394, 18 + i * 62, 150, 40, ye, ['could be better', 'd-small']) + B(548, 18 + i * 62, 160, 40, bad, ['poor', 'd-small']) + T(392, 74 + i * 62, g, 'd-small d-mid') + T(546, 74 + i * 62, p, 'd-small d-mid')).join('')}`
      },
      {
        id: 'lcp', viewBox: '0 0 720 222', title: 'The 3.4 seconds of the photo',
        desc: 'Before: server 500, waiting 1400, download 1200, painting 300, together 3400 milliseconds. After: server 500, waiting 100, download 700, painting 100, together 1400.',
        caption: 'The longest part is the one in which nobody does anything. A smaller picture alone would not have been enough.',
        svg: `${T(12, 20, 'before: 3,400 ms', 'd-bold')}${[['server 500', 500, bl], ['waiting 1,400', 1400, bad], ['download 1,200', 1200, ye], ['300', 300, gr]].reduce(([out, x], [t, w, c]) => [out + B(x, 30, w * 0.2 - 4, 48, c, [t, 'd-small']), x + w * 0.2], ['', 12])[0]}${T(12, 116, 'after: 1,400 ms', 'd-bold')}${[['server 500', 500, bl], ['', 100, bad], ['download 700', 700, ye], ['', 100, gr]].reduce(([out, x], [t, w, c]) => [out + B(x, 126, w * 0.2 - 4, 48, c, [t, 'd-small']), x + w * 0.2], ['', 12])[0]}<path class="d-line d-dash" d="M512 84 V180"/>${T(520, 194, 'limit: 2,500 ms', S)}${T(12, 214, 'waiting 1,400: the browser did not know about the photo. It stood in the CSS.', 'd-small')}`
      },
      {
        id: 'inp', viewBox: '0 0 720 176', title: 'One tap: 420 milliseconds',
        desc: 'Before: 40 waiting, 320 working, 60 drawing. After: 40 waiting, 30 for the first answer, 30 drawing. The rest, 290, comes after the picture.',
        caption: 'The work is the same. But the person sees after 100 ms that the tap has arrived.',
        svg: `${T(12, 20, 'before', S)}${B(12, 28, 60, 44, gr, ['40', 'd-small'])}${B(76, 28, 480, 44, bad, ['320: work out all free evenings', 'd-small'])}${B(560, 28, 88, 44, ok, ['60: draw', 'd-small'])}${T(660, 55, '420', 'd-bold')}${T(12, 102, 'after', S)}${B(12, 110, 60, 44, gr, ['40', 'd-small'])}${B(76, 110, 44, 44, ye, ['30', 'd-small'])}${B(124, 110, 44, 44, ok, ['30', 'd-small'])}${T(182, 138, '100', 'd-bold')}${B(226, 110, 430, 44, gr, ['290: the rest, after the picture', 'd-small'])}`
      },
      {
        id: 'cls', viewBox: '0 0 720 214', title: 'How large is the jump?',
        desc: 'The screen is 800 pixels high. The weather box is 120 high and pushes everything from 200 downwards. 600 of 800 pixels are touched: 0.75. It moved by 120 of 800: 0.15. Together 0.1125, just over the limit.',
        caption: 'Part of the screen that is touched × distance. One single box is enough to miss the limit.',
        svg: `${B(12, 12, 130, 180, 'f-none')}${B(20, 20, 114, 28, bl, ['title', 'd-small'])}${B(20, 54, 114, 130, gr, ['all the rest', 'd-small'])}${A('M150 100 H184')}${B(192, 12, 130, 180, 'f-none')}${B(200, 20, 114, 28, bl, ['title', 'd-small'])}${B(200, 54, 114, 28, ye, ['weather', 'd-small'])}${B(200, 88, 114, 96, gr, ['all the rest', 'd-small'])}
          ${B(350, 20, 168, 56, gr, ['touched', S], ['600 / 800 = 0.75', 'd-small'])}${T(530, 53, '×', 'd-bold')}${B(548, 20, 160, 56, gr, ['moved', S], ['120 / 800 = 0.15', 'd-small'])}${B(350, 96, 358, 48, bad, ['0.1125, and 0.1 is the limit', 'd-bold'])}${T(350, 182, 'With space kept free: 0', 'd-small')}`
      },
      {
        id: 'way', viewBox: '0 0 720 190', title: 'From a red number to the repair',
        desc: 'Real visits show which number is red and on which page. Taking it apart shows which part is slow. The laboratory shows why. Then one change, and back to real visits.',
        caption: 'Whoever begins on the right with a list of tips repairs something, but perhaps not that which hurts.',
        svg: `${[['real visits', 'which number, where?', bl], ['take it apart', 'which part?', ye], ['laboratory', 'why?', gr], ['one change', 'and only one', ok]].map(([a, b, f], i) => B(12 + i * 178, 30, 158, 64, f, [a, 'd-bold'], [b, S]) + (i < 3 ? A(`M${172 + i * 178} 62 H${186 + i * 178}`) : '')).join('')}${A('M625 98 V140 H91 V102', ' d-dash')}${T(360, 164, 'measure again with real visits', 'd-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'visit', viewBox: '0 0 720 196', title: 'One visit to the page, before the repair',
      desc: 'Seven frames. Empty page. Title at 1.2 seconds: LCP for now 1.2. At 2.0 the weather box jumps in: CLS 0.11. At 3.4 the photo: LCP 3.4. A tap: INP 420. More taps change nothing. At the end the three numbers are sent.',
      svg: `<g class="step-frame" data-caption="Step 1: the address has been typed in. After half a second the first piece of HTML is there. Nothing can be seen yet.">${fr('0.5 s', '', 'none', 'none', '0', 'The page is empty. All three numbers wait.')}</g>
        <g class="step-frame" data-caption="Step 2: the title appears. It is the largest thing so far, and so it is the LCP for the time being.">${fr('1.2 s', title + photo(52, no, 'kept free') + text(118), '1.2 s', 'none', '0', 'If the visitor left now, it would stay at 1.2.', [ok, gr, gr])}</g>
        <g class="step-frame" data-caption="Step 3: the weather box comes in and pushes everything else down.">${fr('2.0 s', title + box + photo(84, no, 'kept free') + text(150), '1.2 s', 'none', '0.11', 'Whoever wanted to tap now hits the wrong thing.', [ok, gr, ye])}</g>
        <g class="step-frame" data-caption="Step 4: the photo is there. It is larger than the title, and so the LCP moves to 3.4 seconds.">${fr('3.4 s', title + box + photo(84) + text(150), '3.4 s', 'none', '0.11', 'It had a place of its own, so nothing jumps.', [ye, gr, ye])}</g>
        <g class="step-frame" data-caption="Step 5: a tap on choose evening. The page needs 420 milliseconds until something changes. From now on the LCP stands fixed.">${fr('5.0 s', title + box + photo(84) + text(150, ye), '3.4 s', '420 ms', '0.11', 'After the first tap no new LCP is taken.', [ye, ye, ye])}</g>
        <g class="step-frame" data-caption="Step 6: three more taps, all quick. INP stays with the slowest one.">${fr('20 s', title + box + photo(84) + text(150), '3.4 s', '420 ms', '0.11', 'One slow tap is what people remember.', [ye, ye, ye])}</g>
        <g class="step-frame" data-caption="Step 7: the visitor goes to another tab. Now the three numbers are fixed and are sent off.">${fr('31 s', title + box + photo(84) + text(150), '3.4 s', '420 ms', '0.11', 'Three times yellow. We can work with that.', [ye, ye, ye])}</g>`
    }],
    bigPicture: [
      '"The page is slow" can mean three things. The photo of the fireflies does not come. The button does not answer. Or everything jumps, and one has tapped on the wrong evening. All three annoy people, and each has other causes. That is why there are three numbers and not one.',
      { figure: 'three' },
      'Google also takes them as one of many signals for search. But the better reason is a simpler one: they are the shortest honest description of how a page feels, and the makers of all large browsers now measure at least two of them in the same way.'
    ],
    stepsIntro: ['We take the visit from the pictures, look at each number by itself, and then repair what the parts show.'],
    steps: [
      {
        title: 'watch one visit',
        body: [
          { stepper: 'visit' },
          'Two things surprise many people. LCP can **move back** while loading, because something larger appears. And INP and CLS are only certain at the end, because the worst tap can still come.'
        ]
      },
      {
        title: 'take LCP apart into four pieces',
        body: [
          { figure: 'lcp' },
          'Server, waiting, download, painting. The most common mistake is to look only at the download and to press the picture smaller. Here, waiting was the largest piece: the photo was in the CSS as a background, and so the browser found it only after the CSS.',
          'Repair: a real `<img>` in the HTML, with `fetchpriority="high"` and **without** `loading="lazy"`. Then a smaller format with `srcset`.'
        ]
      },
      {
        title: 'take INP apart into three',
        body: [
          { figure: 'inp' },
          'Waiting (the main thread is busy with something else), working (your event handler), drawing. For the button it was the working: 320 ms to work out all evenings of the summer.',
          'Repair: first show the reaction, then let the browser draw (`await scheduler.yield()`, or a `setTimeout` as a stand-in), and then do the rest. Or do not do the rest at all until somebody looks at it.'
        ]
      },
      {
        title: 'work out CLS',
        body: [
          { figure: 'cls' },
          'Jumps that lie less than a second apart go into one window, of five seconds at most. The **worst** window counts, not the sum. And whatever follows within half a second of a tap is free, because then you wanted it.',
          'Repair: keep the space free, with `width` and `height` on pictures and `min-height` for boxes that come later. Or lay the box over the page instead of pushing.'
        ]
      },
      {
        title: 'believe the right numbers',
        body: [
          'Lighthouse runs on one computer, and nobody taps there. So it shows **no** INP at all, only a stand-in, the Total Blocking Time. For the question "do we pass?", only real visits count, at p75.',
          'And look at the pages one by one. The home page can be fine, while the page with the evenings fails.'
        ]
      },
      {
        title: 'repair one thing and look again',
        body: [
          { figure: 'way' },
          'One change per release, otherwise you will not know afterwards what helped. Google\'s public figures cover the last 28 days. So they move slowly. With your own measuring you see it after a day.'
        ]
      },
      {
        title: 'prevent it from coming back',
        body: [
          'Pages do not get slow in one go but by twenty small steps. So put a budget into the pipeline (size of JavaScript, Total Blocking Time), and an alarm on the p75 of real visits.',
          'And write next to each number who looks after it. A number without an owner turns red, and everybody has seen it.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which part, which repair?' },
      { table: { title: 'Begin with the longest part', head: ['Number', 'Slow part', 'Look first at'], rows: [['LCP', 'server', 'cache, CDN, redirects'], ['LCP', 'waiting', 'picture in the HTML, `fetchpriority`, no `lazy`'], ['LCP', 'download', 'format, `srcset`, size'], ['LCP', 'painting', 'JavaScript and CSS that block, fonts'], ['INP', 'waiting', 'other people\'s scripts, long tasks'], ['INP', 'working', 'less in the handler, first the answer'], ['INP', 'drawing', 'too many elements, `content-visibility`'], ['CLS', 'pictures, boxes', '`width`, `height`, `min-height`'], ['CLS', 'fonts', '`size-adjust`, a similar substitute']] } },
      { h3: 'What is new in 2026' },
      'LCP and INP can be measured in all large browsers since December 2025, when Safari 26.2 came. CLS still only in Chrome and its relatives. So for visitors with an iPhone you now see two of the three. And for apps that change pages without loading there are **soft navigations**: Chrome can measure each such page by itself, and Google\'s public report has had trial figures for it since October 2026. The official numbers and limits have stayed the same.',
      { callout: { kind: 'staff', paras: ['If somebody asks "our LCP is 3.4 seconds, what do you do?", do not begin with pictures. Say: "First I take it apart. Server, waiting, download, painting. Which one is it?" That is the whole difference between a list of tips and a diagnosis.'] } }
    ],
    staffIntro: 'The three numbers are quickly explained. The difficult part is making them useful to a team that also has other things to do.',
    staffPoints: [
      { title: 'Choose by people times pain', body: [
        'If ten pages are red, I multiply: how many visits, how far over the limit, how important is the page? A booking page at 2.9 seconds with a hundred thousand visits comes before an old blog post at 6. I bring this list, sorted, with three rows and not thirty. Three can be done in a quarter. Thirty are only admired.'
      ] },
      { title: 'A good number is not the aim', body: [
        'One can make numbers prettier without helping anybody: show a large grey box early, or fade in the photo later so that a text counts as the LCP. I ask of every change: does somebody **notice** it? And I look at the number together with one that belongs to the business, such as finished bookings. If only one of the two moves, I want to understand why.'
      ] },
      { title: 'Know the blind spots', body: [
        'The numbers do not see whether the content is right, whether a list loads after a tap (INP ends with the **first** picture, for example the turning wheel), or whether somebody gave up before the page appeared. For such things I measure points of my own, such as "evenings are visible", with `performance.mark`. Three official numbers plus two of one\'s own are a good set.'
      ] },
      { title: 'Agree on the way before the fire', body: [
        'I settle with the teams beforehand: from which value do we do something, who does it, and what do we stop for it? For example: if p75 is over the limit for a week, the next piece of work is this and not a feature. Agreed in quiet times, that is a rule. If one says it for the first time in a crisis, it is a quarrel.'
      ] }
    ],
    walks: [
      { label: 'scores.js: the three numbers by hand', lang: 'js',
        code: `// scores.js: how the three numbers come about, from what the browser has seen
const LIMITS = { LCP: [2500, 4000], INP: [200, 500], CLS: [0.1, 0.25] };
export const rate = (name, value) => value <= LIMITS[name][0] ? 'good' : value <= LIMITS[name][1] ? 'needs improvement' : 'poor';

// LCP in four parts. Each part has another remedy.
export function lcpParts({ firstByte, imageStart, imageEnd, painted }) {
  return { 'server': firstByte, 'waiting': imageStart - firstByte, 'download': imageEnd - imageStart, 'painting': painted - imageEnd };
}

// INP: every tap counts with its slowest event. For each 50 taps, one of the worst may be left out.
export function inp(events) {
  const taps = new Map();
  for (const { tap, duration } of events) if (tap) taps.set(tap, Math.max(duration, taps.get(tap) ?? 0));
  const slowest = [...taps.values()].sort((a, b) => b - a);
  return slowest[Math.min(Math.floor(taps.size / 50), slowest.length - 1)] ?? null;      // nobody tapped: no value
}

// One jump: how much of the screen is touched, times how far it moved
export const shift = ({ top, height, by, screen }) => {
  const end = Math.min(top + height + by, screen);
  return (end - top) / screen * (by / screen);
};
// CLS: jumps close together belong to one window. The worst window counts, not the sum of the visit.
export function cls(shifts) {
  let worst = 0, sum = 0, first = -Infinity, last = -Infinity;
  for (const { time, value, afterTap } of shifts) {
    if (afterTap) continue;                                                              // you wanted that one
    if (time - last >= 1000 || time - first >= 5000) { sum = 0; first = time; }          // a new window
    sum += value; last = time;
    worst = Math.max(worst, sum);
  }
  return worst;
}`,
        notes: [
          'In real life you take the `web-vitals` library. This file is for understanding.',
          'In `inp`, one worst tap is left out for each 50. On a page with 60 taps a single slip does not count.',
          'In `cls`, a new window begins after a pause of one second, or after five seconds.'
        ] },
      { label: 'scores.test.js: checked against web-vitals', lang: 'js',
        code: `// scores.test.js
import { beforeEach, expect, test, vi } from 'vitest';
import { cls, inp, lcpParts, rate, shift } from './scores.js';

test('the limits: up to and including counts as good', () => {
  expect([rate('LCP', 2500), rate('LCP', 2501), rate('INP', 501), rate('CLS', 0.1)]).toEqual(['good', 'needs improvement', 'poor', 'good']);
});
test('LCP of the walk page: most of the time nobody does anything', () => {
  const parts = lcpParts({ firstByte: 500, imageStart: 1900, imageEnd: 3100, painted: 3400 });
  expect(parts).toEqual({ server: 500, waiting: 1400, download: 1200, painting: 300 });
});
test('INP: one tap has several events, and only its slowest counts', () => {
  expect(inp([{ tap: 1, duration: 40 }, { tap: 1, duration: 420 }, { tap: 2, duration: 90 }])).toBe(420);
  const many = Array.from({ length: 60 }, (_, i) => ({ tap: i + 1, duration: i === 7 ? 900 : 100 + i }));
  expect([inp(many), inp(many.slice(0, 40)), inp([])]).toEqual([159, 900, null]);
});
test('CLS: a weather box of 120 pixels pushes the page down', () => {
  const value = shift({ top: 200, height: 600, by: 120, screen: 800 });
  expect(value).toBeCloseTo(0.1125);
  expect(rate('CLS', value)).toBe('needs improvement');
  expect(cls([{ time: 100, value: 0.05 }, { time: 900, value: 0.04 }, { time: 4000, value: 0.06 }, { time: 4100, value: 0.3, afterTap: true }])).toBeCloseTo(0.09);
});

// The same recordings go into Google's library. A small stand-in plays the browser.
let watchers;
beforeEach(() => {
  watchers = [];
  vi.stubGlobal('PerformanceEventTiming', class { get interactionId() { return 0; } });
  vi.stubGlobal('PerformanceObserver', class {
    static supportedEntryTypes = ['paint', 'event', 'first-input', 'layout-shift'];
    constructor(callback) { this.callback = callback; this.types = []; watchers.push(this); }
    observe({ type }) { this.types.push(type); }
    takeRecords() { return []; }
    disconnect() {}
  });
});
const send = (type, entries) => { for (const w of [...watchers]) if (w.types.includes(type)) w.callback({ getEntries: () => entries }); };
const settle = () => new Promise(done => setTimeout(done, 0));

test('200 random visits: the same results as web-vitals', async () => {
  let seed = 7; const random = n => (seed = (seed * 48271) % 2147483647) % n;
  let same = 0;
  for (let visit = 0; visit < 200; visit++) {
    vi.resetModules(); watchers.length = 0;
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    Object.defineProperty(performance, 'interactionCount', { value: 0, configurable: true });
    const { onCLS, onINP } = await import('web-vitals'), got = {};
    onCLS(m => { got.CLS = m.value; }); onINP(m => { got.INP = m.value; });
    await settle();
    let time = 100;
    const shifts = Array.from({ length: random(12) }, () => ({ time: time += random(1800), value: (1 + random(90)) / 1000, afterTap: random(5) === 0 }));
    const taps = random(130) + 1, events = Array.from({ length: taps * 2 }, (_, i) => ({ tap: Math.floor(i / 2) + 1, duration: 16 + 8 * random(90) }));
    Object.defineProperty(performance, 'interactionCount', { value: taps, configurable: true });
    send('paint', [{ entryType: 'paint', name: 'first-contentful-paint', startTime: 50, duration: 0 }]);
    await settle(); await settle();
    for (const s of shifts) send('layout-shift', [{ entryType: 'layout-shift', startTime: s.time, duration: 0, value: s.value, hadRecentInput: s.afterTap }]);
    send('event', events.map((e, i) => ({ entryType: 'event', startTime: i * 10, duration: e.duration, interactionId: e.tap })));
    await settle(); await settle();
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    await settle(); await settle();
    if (Math.abs((got.CLS ?? -1) - cls(shifts)) < 1e-9 && got.INP === inp(events)) same++;
  }
  expect(same).toBe(200);
}, 60_000);`,
        notes: [
          'All 5 tests passed, with Vitest 5.1 and web-vitals 6.2.3 in jsdom.',
          'The last one invents 200 visits and hands them to both. The results were the same 200 times.',
          'jsdom draws nothing. So this checks the **calculation**, not how quick a real page is.'
        ] },
      { label: 'The page, repaired', lang: 'html',
        code: `<h1>Firefly walk</h1>

<!-- CLS: the box is empty at first, but it already has its height -->
<div id="weather" style="min-height: 120px"></div>

<!-- LCP: found in the HTML at once, loaded first, in the right size -->
<img src="/wood-800.avif" srcset="/wood-800.avif 800w, /wood-1600.avif 1600w" sizes="100vw"
     width="1600" height="900" fetchpriority="high" alt="Hundreds of fireflies between dark trees">

<button id="choose">Choose evening</button>
<p id="answer" role="status"></p>
<script type="module" src="/evenings.js"></script>`,
        notes: [
          '`width` and `height` give the relation of the sides, and the browser keeps the space free.',
          'Only **one** picture on the page gets `fetchpriority="high"`.',
          'We have not measured this page in a real browser. The milliseconds in the pictures are an example.'
        ] },
      { label: 'evenings.js: answer first', lang: 'js',
        code: `const nextTurn = () => globalThis.scheduler?.yield ? scheduler.yield() : new Promise(done => setTimeout(done, 0));

document.querySelector('#choose').addEventListener('click', async () => {
  document.querySelector('#answer').textContent = 'Looking for free evenings…';   // this is what INP waits for
  await nextTurn();                                                              // the browser may draw
  const evenings = findFreeEvenings();                                           // 290 ms, but nobody waits blindly
  document.querySelector('#answer').textContent = evenings.length + ' evenings are free.';
});`,
        notes: [
          'The long work still blocks while it runs. If it is longer, cut it into pieces or give it to a worker.',
          '`scheduler.yield` lets your own work go on earlier than `setTimeout` would.'
        ] }
    ],
    demos: [
      {
        title: 'How large is the jump?',
        intro: 'A screen of 800 pixels. Something is put in, and everything below it is pushed down. Where and how large?',
        markup: `<div class="demo-controls"><label>Height of the box <input type="range" class="vt-h" min="0" max="300" step="10" value="120"></label><label>Put in at <input type="range" class="vt-t" min="0" max="700" step="50" value="200"></label><label><input type="checkbox" class="vt-k"> Space was kept free</label></div><div class="demo-stage"><div class="vt-screen" aria-hidden="true"><div class="vt-top"></div><div class="vt-box"></div><div class="vt-rest"></div></div></div><p class="demo-readout vt-read" aria-live="polite"></p>`,
        css: '.vt-screen{width:130px;height:200px;border:2px solid #64748b;border-radius:10px;overflow:hidden;margin:auto;display:flex;flex-direction:column}.vt-top{background:#1d4ed8;flex:none}.vt-box{background:#facc15;flex:none}.vt-rest{background:#475569;flex:1 0 200px}html[data-theme="light"] .vt-top{background:#93c5fd}html[data-theme="light"] .vt-rest{background:#cbd5e1}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const h = +$('.vt-h').value, top = +$('.vt-t').value, kept = $('.vt-k').checked, touched = (800 - top) / 800, moved = h / 800, value = kept || !h ? 0 : touched * moved;
            $('.vt-top').style.height = top / 4 + 'px'; $('.vt-box').style.height = h / 4 + 'px';
            const word = value <= 0.1 ? 'good' : value <= 0.25 ? 'could be better' : 'poor';
            G.put($('.vt-read'), kept ? 'The space was already there. Nothing moves: 0, good.' : !h ? 'No box, no jump: 0, good.' : 'Touched ' + touched.toFixed(2) + ' × moved ' + moved.toFixed(2) + ' = ' + value.toFixed(3) + ', ' + word + '.');
          }
          for (const [s, e] of [['.vt-h', 'input'], ['.vt-t', 'input'], ['.vt-k', 'change']]) $(s).addEventListener(e, draw); draw();
        },
        read: 'Push the place down to 700. The same box hardly counts there. So what comes late should come at the bottom.'
      },
      {
        title: 'Which number is it?',
        intro: 'Eight remarks from visitors. Which number will be red?',
        markup: `<div class="demo-stage"><p><b class="vq-q"></b></p><p class="vq-a"></p></div><div class="demo-controls vq-kinds"></div><div class="demo-controls"><button type="button" class="vq-next">Next remark</button></div><p class="demo-readout vq-read" aria-live="polite"></p>`,
        css: '.vq-a{min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), kinds = ['LCP', 'INP', 'CLS', 'None of the three'];
          const Q = [['"I tapped on the 12th and got the 13th, because everything slid down."', 2, 'Something arrived late and pushed.'], ['"For ages I see only the title and a dark area."', 0, 'The large photo is late. Take its four parts apart.'], ['"I tap, nothing happens, I tap again."', 1, 'The answer comes too late. Show something at once.'], ['"The list of evenings turns and turns after the tap."', 3, 'The wheel came quickly, so INP is good. The slow request needs a measuring point of its own.'], ['"When the pretty font comes, the lines break in another place."', 2, 'A substitute font with similar widths helps.'], ['"While I type my name, the letters lag behind."', 1, 'Each key is an interaction too.'], ['"The page was white for three seconds, on the train."', 0, 'Nothing large is there as long as nothing is there. Probably the server or files that block.'], ['"The date of the walk is wrong."', 3, 'A quick page can still be wrong.']];
          let i = 0, right = 0, done = false;
          function show() { done = false; if (i >= Q.length) { G.put($('.vq-q'), 'Finished.'); G.put($('.vq-a'), right + ' of 8 right.'); G.put($('.vq-read'), 'Is it there? Does it answer? Does it stay still?'); G.put($('.vq-next'), 'Once more'); return; } G.put($('.vq-next'), 'Next remark'); G.put($('.vq-q'), Q[i][0]); G.put($('.vq-a'), ''); G.put($('.vq-read'), 'Remark ' + (i + 1) + ' of 8.'); }
          G.put($('.vq-kinds'), ...kinds.map((w, k) => { const b = G.el('button', { type: 'button' }, w); b.addEventListener('click', () => { if (done || i >= Q.length) return; done = true; const ok = Q[i][1] === k; if (ok) right++; G.put($('.vq-a'), Q[i][2]); G.put($('.vq-read'), (ok ? 'Yes, ' : 'No, ') + (Q[i][1] === 3 ? 'none of the three' : kinds[Q[i][1]]) + '.'); }); return b; }));
          $('.vq-next').addEventListener('click', () => { if (i >= Q.length) { i = 0; right = 0; show(); return; } if (!done) { G.put($('.vq-read'), 'First choose a number.'); return; } i++; show(); }); show();
        },
        read: 'Two of the eight are seen by none of the three. That is worth a sentence in an interview.'
      }
    ],
    mistakes: [
      { wrong: 'Naming the three letters, but not the feeling.', right: 'Is it there, does it answer, does it stay still?' },
      { wrong: '"LCP is slow, so make the picture smaller."', right: 'First look which of the four parts is slow.' },
      { wrong: '`loading="lazy"` on the main picture.', right: 'Load it at once, with `fetchpriority="high"`.' },
      { wrong: 'Quoting a Lighthouse score as proof.', right: 'Real visits at p75.' },
      { wrong: 'Taking an average.', right: 'It hides those who suffer.' },
      { wrong: 'Adding up all jumps for CLS.', right: 'The worst window counts.' },
      { wrong: 'Five changes in one release.', right: 'One, and then look.' }
    ],
    say: [
      'Three numbers for three feelings: LCP for being there, 2.5 seconds. INP for answering, 200 milliseconds. CLS for staying still, 0.1. All at the 75th percentile of real visits.',
      'If a number is red, I take it apart first. LCP has four pieces, INP three, and each piece has its own remedy.',
      'The laboratory tells me why. Real visits tell me whether.',
      'And I know what they do not see: a slow list after a quick wheel, for example.'
    ],
    follow: [
      ['Lighthouse shows 98, but Search Console says "poor". Who is right?', 'Both, they measure different things. Lighthouse loads the page once, on one computer, without anybody tapping. Search Console shows the visits of real Chrome users during the last 28 days, with old phones and weak networks. For the question whether we pass, only the second counts. I would look which page and which number is affected, then repeat exactly this in the laboratory, with a slowed-down processor and network, until I see it too.'],
      ['Why the 75th percentile and not the 95th?', 'It is a compromise. At p75, at least three out of four visits are good, and single bad lines do not ruin the number. At p95 one would mainly see broken networks that nobody can repair. For myself I look at p95 as well, because that is where the people with the oldest phones are. Officially, p75 decides, separately for phones and computers.'],
      ['How do you repair an INP that is caused by a foreign script?', 'First prove it: the long animation frames in Chrome name the script. Then in this order: do we still need it? If not, out with it. If so, load it later, only after the first tap or when the page is quiet. If that is not enough, ask the maker for a lighter version, or put it into an `<iframe>` of another origin, which often gets a process of its own. And I put a cost on it: this chat costs us 80 ms with every tap. Then others can decide as well.'],
      ['How does it work in an app with one page?', 'Until now, the numbers counted for the whole visit, from loading to closing. LCP then only described the first page. Chrome can now recognise soft navigations and measure each page anew, and `web-vitals` supports this since version 6, if you switch it on. In Google\'s report they are still trial figures. I would collect them beside the official ones, but not set goals for them yet.'],
      ['Does this really help in search?', 'It is one signal among many, and good content on a middling page beats poor content on a quick one. I would therefore not promise any place in the results. I argue with people: fewer give up, fewer tap on the wrong thing. That can be measured on one\'s own page with an experiment, and this number convinces more than any foreign study.']
    ],
    quiz: [
      ['What are the three limits?', '2.5 seconds, 200 milliseconds, 0.1.'],
      ['Which four parts does the LCP of a picture have?', 'Server, waiting until the request, download, painting.'],
      ['Why can the LCP become later while the page loads?', 'Because something larger appears.'],
      ['A box of 120 px is put in at 200 px, on a screen of 800. CLS?', '0.75 × 0.15 = 0.1125. Just over the limit.'],
      ['There are 60 taps on a page. Which one is the INP?', 'The second slowest. For each 50 taps, one may be left out.'],
      ['Which of the three can Safari not measure?', 'CLS. LCP and INP it can since version 26.2.'],
      ['A tap shows a turning wheel at once, the list comes after 4 seconds. Is INP good?', 'Yes. It ends with the first picture. The list needs a measuring point of its own.']
    ],
    takeaways: [
      'There, answers, stays still.',
      '2.5 s, 200 ms, 0.1.',
      'p75 of real visits.',
      'Take the number apart first.',
      'Main picture: in the HTML, first.',
      'First the answer, then the work.',
      'Keep space free.',
      'One change, then measure.'
    ],
    related: ['core-web-vitals-lcp-inp-cls', 'real-user-monitoring', 'performance-basics', 'tame-third-party-scripts', 'frontend-observability'],
    staff: [
      'Sort by visits × pain.',
      'Would somebody notice it?',
      'Add two measuring points of your own.',
      'Agree beforehand when work stops for it.'
    ],
    sources: [
      ['web.dev: Web Vitals', 'https://web.dev/articles/vitals'],
      ['web.dev: improving LCP', 'https://web.dev/articles/optimize-lcp'],
      ['web.dev: improving INP', 'https://web.dev/articles/optimize-inp'],
      ['web.dev: Cumulative Layout Shift', 'https://web.dev/articles/cls'],
      ['web.dev: LCP and INP are now Baseline', 'https://web.dev/blog/lcp-and-inp-are-now-baseline-newly-available'],
      ['web.dev: soft navigations in CrUX', 'https://web.dev/blog/crux-experimental-soft-navs/']
    ],
    portal: {
      good: [
        'LCP (there) 2.5 s / 4 s, INP (answers) 200 / 500 ms, CLS (still) 0.1 / 0.25, at p75 of real visits. LCP = server + waiting + download + painting. INP = waiting + working + drawing, slowest tap, one left out per 50. CLS = touched × moved, worst window (1 s pause, 5 s).',
        'Repairs: main image in HTML with fetchpriority high, never lazy; answer first, then scheduler.yield; width, height, min-height. Lab explains, field decides. LCP and INP in Safari since 26.2, CLS only Chromium.'
      ],
      code: { lang: 'html', tags: ['performance', 'web vitals'], src: "<!-- LCP: found at once, loaded first. CLS: space is kept free -->\n<img src=\"/wood-800.avif\" srcset=\"/wood-800.avif 800w, /wood-1600.avif 1600w\" sizes=\"100vw\"\n     width=\"1600\" height=\"900\" fetchpriority=\"high\" alt=\"Fireflies between dark trees\">\n<div id=\"weather\" style=\"min-height: 120px\"></div>\n\n<script type=\"module\">\n  // INP: answer first, let the browser draw, then do the work\n  const nextTurn = () => globalThis.scheduler?.yield ? scheduler.yield() : new Promise(done => setTimeout(done, 0));\n  choose.addEventListener('click', async () => {\n    answer.textContent = 'Looking for free evenings…';\n    await nextTurn();\n    answer.textContent = findFreeEvenings().length + ' evenings are free.';\n  });\n</script>" }
    }
  });
})();
