(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: what the person does, what the map holds, what has been sent.
  const fr = (act, map, sent, note, f = [bl, gr, no]) => `${T(12, 18, 'the visitor', S)}${B(12, 26, 190, 74, f[0], [act, 'd-bold'])}${A('M206 63 H232')}${T(240, 18, 'kept in the page', S)}${B(240, 26, 220, 74, f[1], ...map.map(m => [m, 'd-small']))}${A('M464 63 H490', sent[0] === 'nothing yet' ? ' d-dash' : '')}${T(498, 18, 'on the server', S)}${B(498, 26, 210, 74, f[2], ...sent.map(m => [m, 'd-small']))}${T(12, 142, note)}`;

  registerGuide('real-user-monitoring', {
    schema: 2,
    id: 'real-user-monitoring', track: 'obs', order: 3, level: 'Medium',
    title: 'Real-user monitoring and performance telemetry: collecting Web Vitals, percentiles and sampling',
    concepts: ['performance', 'monitoring', 'web vitals', 'statistics'],
    verified: '2026-12-26',
    goal: 'Mireille and Quentin hire out old jukeboxes. The average loading time of their shop is 1.8 seconds, and still people with old phones say that it never comes. By the end of this guide you will be able to collect numbers from real visits without slowing the page, count them in a way that **does not lie**, say how many visits you need, and explain why a repair can make a number worse.',
    question: ['How do you collect Web Vitals from real users?', 'Why percentiles and not averages?'],
    ask: [
      'How many visits a day? That decides about **sampling**.',
      'Is there already a tool, or shall we build it?',
      'Which **groups** do we want to compare: page, device, country, release?',
      'What do the lawyers say about consent and storing?',
      'Who looks at the numbers, and what do they do then?'
    ],
    plain: 'They want to know whether you understand the whole way: measuring, sending, counting, comparing. The browser part is ten lines. Most mistakes happen in the **counting**.',
    expects: [
      'Laboratory for the cause, real visits for the truth.',
      'INP and CLS are only certain at the end.',
      'Sending when the page becomes hidden.',
      'p75, and p95 for those who suffer.',
      'Never averaging percentiles.',
      'Sampling by visit, with the rate stored along.',
      'Splitting into groups before one says anything.'
    ],
    words: [
      ['RUM', 'Real-user monitoring: measuring with real visitors.'],
      ['Field data', 'Another word for the same.'],
      ['Percentile', 'A place in the sorted list. p75: three quarters are as good or better.'],
      ['Distribution', 'How the values are spread.'],
      ['Long tail', 'A few very slow visits, far to the right.'],
      ['Segment', 'A group of visits, such as "old phones in India".'],
      ['Sampling', 'Measuring only some of the visits.'],
      ['Rate', 'How many of them: 0.1 is every tenth.'],
      ['Beacon', 'A small message that is still sent while the page is closing.'],
      ['Attribution', 'The cause along with the number: which picture, which button.'],
      ['Histogram', 'Counters for ranges of values, instead of all values.'],
      ['Merging', 'Making one histogram out of several.'],
      ['Survivor bias', 'Only those are counted who stayed long enough.'],
      ['Cardinality', 'How many different values a field can have. Too many get expensive.']
    ],
    prereqs: [
      ['vitals', 'LCP, INP and CLS'],
      ['frontend-observability', 'what a page should send at all'],
      ['js-objects-arrays', 'sorting and counting lists']
    ],
    analogy: {
      title: 'the village run',
      paras: [
        'A trainer runs the course alone, in the morning, on an empty road: 28 minutes. That is the laboratory. On Sunday 200 people run. If somebody asks "how long does one need?", you could take the average. But one of them stopped for a picnic and came in after five hours, and so the average belongs to nobody. Better: "After 41 minutes, three out of four were at the finish." That is p75.',
        'And look at the list of results: whoever **gave up** is not on it. If next year there is water on the way, more people will reach the finish, among them the slow ones. The list then looks slower, although the run has become better. Whoever only looks at the list takes the water away again.'
      ]
    },
    figures: [
      {
        id: 'way', viewBox: '0 0 720 190', title: 'The way of a number',
        desc: 'The browser measures. The page keeps the last values. When it becomes hidden, one message goes out. The server counts into buckets by page, device and release. People compare.',
        caption: 'Ten lines in the browser. The care belongs into the last two boxes.',
        svg: `${[['measure', 'web-vitals', bl], ['keep', 'the last value', gr], ['send', 'once, when hidden', ye], ['count', 'by group', ok], ['compare', 'by release', ok]].map(([a, b, f], i) => B(12 + i * 142, 40, 128, 64, f, [a, 'd-bold'], [b, S]) + (i < 4 ? A(`M${142 + i * 142} 72 H${152 + i * 142}`) : '')).join('')}${T(12, 24, 'in the browser', S)}${T(438, 24, 'on the server', S)}<path class="d-line d-dash" d="M430 14 V124"/>${T(12, 164, 'Along with it: page type, device, release, rate. No name, no full address.', 'd-small')}`
      },
      {
        id: 'spread', viewBox: '0 0 720 226', title: '40,000 visits, one of the numbers fits nobody',
        desc: 'Most visits lie between 0.8 and 2 seconds, and a long tail reaches to the right. p50 is 1.40, the average 1.83, p75 2.12, p95 4.78 seconds.',
        caption: 'The tail pulls the average to the right. p75 and p95 each say something that you can explain in one sentence.',
        svg: `<path class="f-blue" d="M40 160 C90 158 100 40 150 34 C200 30 215 110 262 126 C320 144 420 150 500 154 C580 157 640 159 690 160 Z"/><path class="d-line" d="M40 160 H700"/>${[[1.40, 'p50', '1.40 s', 0], [1.83, 'average', '1.83 s', 1], [2.12, 'p75', '2.12 s', 0], [4.78, 'p95', '4.78 s', 0]].map(([v, n, t, dash], i) => { const x = 40 + v * 110, top = [16, 44, 72, 100][i]; return `<path class="d-line${dash ? ' d-dash' : ''}" d="M${x} ${top} V160"/>` + T(x + 6, top + 10, `${n} ${t}`, dash ? S : 'd-bold d-small'); }).join('')}${[0, 1, 2, 3, 4, 5].map(i => T(40 + i * 110, 180, i + ' s', S + ' d-mid')).join('')}${T(40, 214, 'the height shows how many visits took so long', S)}`
      },
      {
        id: 'groups', viewBox: '0 0 720 190', title: 'The total is fine, one group is not',
        desc: 'All visits p75 2.12 seconds. Computers 56 percent, 1.50 seconds. New phones 33 percent, 2.29. Old phones 11 percent, 5.75 seconds.',
        caption: 'The limit is 2.5 seconds. The total passes. Every ninth visitor waits nearly six.',
        svg: `${[['all', '100 %', 2.12, gr], ['computer', '56 %', 1.50, ok], ['new phone', '33 %', 2.29, ok], ['old phone', '11 %', 5.75, bad]].map(([n, p, v, f], i) => T(12, 38 + i * 40, n, 'd-small') + T(100, 38 + i * 40, p, S) + `<rect class="${f}" x="150" y="${20 + i * 40}" width="${v * 80}" height="28" rx="6"/>` + T(162, 39 + i * 40, v.toFixed(2) + ' s', 'd-bold')).join('')}<path class="d-line d-dash" d="M350 12 V172"/>${T(356, 184, 'limit 2.5 s', S)}`
      },
      {
        id: 'many', viewBox: '0 0 720 226', title: 'How many visits do I need?',
        desc: 'The true p75 is 2.12 seconds. With 30 visits the result lies anywhere from 1.52 to 3.00. With 100: 1.77 to 2.57. 300: 1.92 to 2.35. 1000: 2.00 to 2.26. 4000: 2.05 to 2.17.',
        caption: '500 tries each. With 30 visits you can prove anything, even an improvement that never took place.',
        svg: `${[[30, 1.52, 3.00], [100, 1.77, 2.57], [300, 1.92, 2.35], [1000, 2.00, 2.26], [4000, 2.05, 2.17]].map(([n, a, b], i) => T(12, 36 + i * 36, n.toLocaleString('en-GB') + ' visits', 'd-small') + `<rect class="${i < 2 ? 'f-red' : i < 3 ? 'f-yellow' : 'f-green'}" x="${140 + (a - 1.4) * 300}" y="${20 + i * 36}" width="${(b - a) * 300}" height="24" rx="6"/>` + T(148 + (b - 1.4) * 300, 37 + i * 36, `${a.toFixed(2)} to ${b.toFixed(2)} s`, S)).join('')}<path class="d-line d-dash" d="M356 10 V200"/>${T(356, 218, 'true: 2.12 s', S + ' d-mid')}`
      },
      {
        id: 'stay', viewBox: '0 0 720 226', title: 'Everything 10 percent quicker, and one number gets much worse',
        desc: 'Computer 1.50 to 1.35. New phone 2.29 to 2.06. Old phone 3.53 to 5.17, because those who used to leave now stay. All together 1.93 to 1.90.',
        caption: 'Nobody waits longer than before. Only now those are counted who used to give up.',
        svg: `${T(170, 20, 'before', S)}${T(320, 20, 'after', S)}${[['computer', '1.50 s', '1.35 s', ok, 'quicker'], ['new phone', '2.29 s', '2.06 s', ok, 'quicker'], ['old phone', '3.53 s', '5.17 s', bad, 'the slowest used to leave'], ['all', '1.93 s', '1.90 s', gr, 'looks like nothing']].map(([n, a, b, f, w], i) => T(12, 52 + i * 42, n, 'd-small') + B(170, 30 + i * 42, 130, 34, gr, [a, 'd-small']) + A(`M304 ${47 + i * 42} H314`) + B(320, 30 + i * 42, 130, 34, f, [b, 'd-bold']) + T(466, 52 + i * 42, w, 'd-small')).join('')}${T(12, 218, 'visits that are counted: 37,494, then 40,000', 'd-small')}`
      }
    ],
    steppers: [{
      id: 'visit', viewBox: '0 0 720 156', title: 'When does the page send what?',
      desc: 'Seven frames. The draw decides that this visit is measured. LCP comes, then CLS, then CLS again with a higher value. The page is hidden: one message. The visitor comes back and taps: INP. Hidden again: a second message with only INP.',
      svg: `<g class="step-frame" data-caption="Step 1: at the beginning of the visit there is a draw. One in ten is measured. The answer is kept for the whole visit.">${fr('opens the shop', ['chosen: yes', 'rate 0.1'], ['nothing yet'], 'If the draw says no, nothing is measured.')}</g>
        <g class="step-frame" data-caption="Step 2: the photo of the jukebox is there. The library reports LCP together with the cause.">${fr('looks', ['LCP 2.1 s, #photo'], ['nothing yet'], 'We send nothing yet. More will come.', [bl, ye, no])}</g>
        <g class="step-frame" data-caption="Step 3: the price moves a little. CLS has a first value.">${fr('looks', ['LCP 2.1 s', 'CLS 0.02, #price'], ['nothing yet'], 'This value can still grow.', [bl, ye, no])}</g>
        <g class="step-frame" data-caption="Step 4: the list of songs jumps in. CLS is reported again, and we keep only the newest value.">${fr('reads the songs', ['LCP 2.1 s', 'CLS 0.13, #songs'], ['nothing yet'], 'The same id, a new value: a Map does this by itself.', [bl, ye, no])}</g>
        <g class="step-frame" data-caption="Step 5: the visitor goes to another app. On a phone this is often the last thing that we hear. So now it goes out.">${fr('puts the phone away', ['empty'], ['LCP 2.1 s', 'CLS 0.13'], 'sendBeacon: the browser delivers it, even if the page closes.', [gr, gr, ok])}</g>
        <g class="step-frame" data-caption="Step 6: the visitor comes back and taps on play. That was slow, 240 milliseconds.">${fr('taps play', ['INP 240 ms, .play'], ['LCP 2.1 s', 'CLS 0.13'], 'So hidden is not always the end.', [bl, ye, ok])}</g>
        <g class="step-frame" data-caption="Step 7: hidden once more. Only the new value goes out. The server keeps the last value for each id.">${fr('closes the tab', ['empty'], ['LCP 2.1 s, CLS 0.13', 'INP 240 ms'], 'Two small messages for the whole visit.', [gr, gr, ok])}</g>`
    }],
    bigPicture: [
      'Quentin has a good laptop and sits next to the router. There the shop opens in 0.6 seconds. Mireille has asked customers: one waits on an old telephone behind a hill. Both tell the truth. The only question is how many there are of each kind.',
      { figure: 'way' },
      'The answer comes only from the visits themselves. For this you need little code in the browser and a clear head when counting. We have made up 40,000 visits and tried out all ways of counting on them. All the numbers in this guide come from there.'
    ],
    stepsIntro: ['First the browser, then the counting, and at the end the two traps into which even good teams fall.'],
    steps: [
      {
        title: 'collect with the library',
        body: [
          '`web-vitals/attribution` gives you the number **and** the cause: which element was the LCP, which button was slow, what jumped. Without the cause, you later know only that something is slow.',
          'Add little, but the right things: the **type** of page (`/jukeboxes/:id`, not the address), device, release. No names, no addresses with search words in them.'
        ]
      },
      {
        title: 'send once, when the page becomes hidden',
        body: [
          { stepper: 'visit' },
          'Not at `unload`: on phones it often never comes. `visibilitychange` to `hidden` is the last moment that you can rely on. `sendBeacon` hands the message to the browser, and the page may close.'
        ]
      },
      {
        title: 'draw by visit',
        body: [
          'With a million visits a day, one in ten is enough. Draw **once** per visit and keep the answer. Whoever draws for each number gets an LCP without the INP that belongs to it.',
          'Store the rate with it. If you later change from 10 to 50 percent, you can still work out the totals: each visit counts `1 / rate` times. Errors you do not sample, or much less. They are rare enough.'
        ]
      },
      {
        title: 'percentiles instead of the average',
        body: [
          { figure: 'spread' },
          'In a small sample of 1,000 visits we let three tabs hang for some minutes. The average jumped from 1.63 to 2.08 seconds. The p75 went from 1.94 to 1.95. Three people out of a thousand should not change your picture of the page.'
        ]
      },
      {
        title: 'split before you judge',
        body: [
          { figure: 'groups' },
          'So the first look at the numbers is always: by type of page, by device, by release. Then by country. Take only fields with few values. Whoever stores the full user agent as a group gets ten thousand groups of three people each.'
        ]
      },
      {
        title: 'never average percentiles',
        body: [
          'On the seven days, p75 was 1.91, 1.93, 1.93, 1.89, 1.91, 2.36 and 2.44 seconds. The average of these is 2.05. The true p75 of the week is **2.12**, because more people come at the weekend.',
          'So store counters for ranges of values. Such histograms can be **added up**, by day, by country, as you like. With 92 counters instead of 40,000 values we got 2.07. That is 2.4 percent beside the truth, and good enough.'
        ]
      },
      {
        title: 'know the two traps',
        body: [
          { figure: 'many' },
          'First trap: too few visits. If a group has 30, say nothing about it.',
          { figure: 'stay' },
          'Second trap: whoever gives up is missing. After a real improvement, the slow ones stay, and the number gets worse. So always look at the **number of visits** as well, and send a sign of life early, which counts those who leave before the LCP.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What does which source tell you?' },
      { table: { title: 'Three sources, three uses', head: ['Source', 'Good for', 'Does not see'], rows: [['Laboratory (Lighthouse)', 'finding the cause, a check in the pipeline', 'real devices, taps, INP'], ['CrUX, Google\'s public report', 'comparing with others, what counts for search', 'causes, small pages, browsers other than Chrome'], ['your own RUM', 'groups, causes, every release, after a day', 'visitors who block scripts or leave too early']] } },
      { h3: 'What about consent and other browsers?' },
      'Whether you need consent depends on the country and on what you store. In many places it matters whether you store something **on the device**. Our draw uses `sessionStorage`, so ask. If in doubt, keep it in a variable and draw again for each page. And think of Safari: it knows LCP and INP since version 26.2, but not CLS. If the CLS of iPhones is missing in your table, that is not a mistake, and it is certainly not a zero. There is also `fetchLater()`, which sends by itself when the page goes away, but so far only in Chrome.',
      { callout: { kind: 'staff', paras: ['Tell the story of the repair that made the number worse. "Every group got 10 percent quicker, and the p75 of old phones went from 3.5 to 5.2, because those who used to leave now stayed." Whoever has understood this has really worked with such data.'] } }
    ],
    staffIntro: 'Anybody can install a tool. The questions of a lead are: what do we learn from it, and which wrong decision does it save us from?',
    staffPoints: [
      { title: 'Each chart needs a question', body: [
        'I begin with three: which page is worst for which group? Has the last release changed anything? Are we over the limit? For each one there is one chart. A wall of forty charts answers no question, and nobody feels responsible for it. Whoever wants a new chart writes down what they will **do** if it goes up.'
      ] },
      { title: 'Compare like with like', body: [
        'Tuesday with Tuesday, phones with phones, the same page. And for a release: old and new version **at the same time**, by letting it out to some people first. "Before and after" is easily fooled by the weekend, by an advertisement or by a holiday. If both versions run side by side, only the version differs.'
      ] },
      { title: 'Set the cost beforehand', body: [
        'I work it out with the team: visits × numbers × size × days kept. Then: raw values for two weeks, for finding causes, and histograms for two years, for seeing trends. A rate that falls by itself when a campaign brings ten times as many people. And the measuring itself has a budget too: the script is loaded late and must not cost more than a few kilobytes.'
      ] },
      { title: 'Connect it with what people do', body: [
        'A p75 convinces no managing director. "Of the visits below 2.5 seconds, 4 in 100 hire a jukebox. Of those above, 2 in 100" does get attention. But I say honestly what it is: a connection, not a proof. People with old phones may hire less for other reasons too. For the proof I slow down nothing on purpose, but let out an improvement to half of them, and compare.'
      ] }
    ],
    walks: [
      { label: 'rum.js: the browser part', lang: 'js',
        code: `// rum.js: in the browser. The library measures, we collect and send once.
import { onCLS, onINP, onLCP } from 'web-vitals/attribution';

const RATE = 0.1;                                            // every tenth visit
export function start({ page, release, url = '/rum', random = Math.random, measure = { onLCP, onINP, onCLS } }) {
  let chosen = sessionStorage.getItem('rum');                // decided once for the whole visit, not for each number
  if (chosen === null) sessionStorage.setItem('rum', chosen = random() < RATE ? '1' : '0');
  if (chosen === '0') return;

  const latest = new Map();
  const cause = { LCP: a => a.target, INP: a => a.interactionTarget, CLS: a => a.largestShiftTarget };
  const keep = metric => latest.set(metric.name, { id: metric.id, name: metric.name, value: Math.round(metric.value * 1000) / 1000, cause: cause[metric.name](metric.attribution) });
  measure.onLCP(keep); measure.onINP(keep); measure.onCLS(keep);

  addEventListener('visibilitychange', () => {               // the last moment that phones give us for certain
    if (document.visibilityState !== 'hidden' || latest.size === 0) return;
    const device = matchMedia('(pointer: coarse)').matches ? 'phone' : 'computer';
    navigator.sendBeacon(url, JSON.stringify({ page, release, device, rate: RATE, values: [...latest.values()] }));
    latest.clear();                                          // comes the visitor back, only newer values follow
  });
}`,
        notes: [
          '`measure` and `random` can be handed in. That is how the test gets by without a browser.',
          'The names in `cause` are those of web-vitals 6: `target`, `interactionTarget`, `largestShiftTarget`.',
          'Load this file late, for example when the page is quiet. The library also receives what happened before.'
        ] },
      { label: 'buckets.js: counting on the server', lang: 'js',
        code: `// buckets.js: on the server. Count instead of keeping every value.
const STEP = 1.05;                                           // each bucket is 5 % wider than the one before
export class Buckets {
  counts = new Map(); total = 0;
  add(value, times = 1) {
    const i = Math.ceil(Math.log(Math.max(value, 1)) / Math.log(STEP));
    this.counts.set(i, (this.counts.get(i) ?? 0) + times); this.total += times;
    return this;
  }
  merge(other) { for (const [i, n] of other.counts) { this.counts.set(i, (this.counts.get(i) ?? 0) + n); this.total += n; } return this; }
  p(q) {                                                     // walk along the buckets until q of all visits are behind us
    let behind = 0;
    for (const i of [...this.counts.keys()].sort((a, b) => a - b)) { behind += this.counts.get(i); if (behind >= this.total * q) return Math.round(STEP ** (i - 0.5)); }
    return null;
  }
}
export const percentile = (list, q) => list.toSorted((a, b) => a - b)[Math.max(Math.ceil(list.length * q) - 1, 0)];`,
        notes: [
          'Buckets that grow by 5 percent each: fine where values are small, coarse where they are large.',
          '`add(value, 1 / rate)` gives each sampled visit its weight.',
          'Databases have this built in, under names such as t-digest, DDSketch or `approx_percentile`.'
        ] },
      { label: 'rum.test.js', lang: 'js',
        code: `// rum.test.js
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Buckets, percentile } from './buckets.js';
import { start } from './rum.js';

let say, sent, show;
const measure = Object.fromEntries(['onLCP', 'onINP', 'onCLS'].map(name => [name, f => { say[name] = f; }]));
beforeEach(() => {
  say = {}; sent = []; sessionStorage.clear();
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  navigator.sendBeacon = (url, body) => { sent.push([url, JSON.parse(body)]); return true; };
  show = state => { Object.defineProperty(document, 'visibilityState', { value: state, configurable: true }); dispatchEvent(new Event('visibilitychange')); };
});
afterEach(() => { vi.unstubAllGlobals(); show('visible'); });

test('one message per visit, with the last values and their causes', () => {
  start({ page: '/jukeboxes/:id', release: '41', random: () => 0.05, measure });
  say.onLCP({ id: 'a', name: 'LCP', value: 2100.4567, attribution: { target: '#photo' } });
  say.onCLS({ id: 'c', name: 'CLS', value: 0.02, attribution: { largestShiftTarget: '#price' } });
  say.onCLS({ id: 'c', name: 'CLS', value: 0.13, attribution: { largestShiftTarget: '#songs' } });
  expect(sent).toEqual([]);
  show('hidden');
  expect(sent).toEqual([['/rum', { page: '/jukeboxes/:id', release: '41', device: 'phone', rate: 0.1, values: [
    { id: 'a', name: 'LCP', value: 2100.457, cause: '#photo' }, { id: 'c', name: 'CLS', value: 0.13, cause: '#songs' }] }]]);
  show('visible'); show('hidden');
  expect(sent).toHaveLength(1);
  show('visible'); say.onINP({ id: 'i', name: 'INP', value: 240, attribution: { interactionTarget: 'button.play' } }); show('hidden');
  expect(sent[1][1].values).toEqual([{ id: 'i', name: 'INP', value: 240, cause: 'button.play' }]);
});
test('the draw is made once, and nine of ten visits measure nothing', () => {
  const random = vi.fn(() => 0.5);
  start({ page: '/', release: '41', random, measure }); start({ page: '/songs', release: '41', random, measure });
  expect([random.mock.calls.length, Object.keys(say).length]).toEqual([1, 0]);
});
test('buckets can be added up, and stray by less than 2.5 percent', () => {
  let seed = 3; const list = Array.from({ length: 5000 }, () => 200 + (seed = (seed * 48271) % 2147483647) % 6000);
  const [a, b] = [list.slice(0, 1000), list.slice(1000)].map(part => part.reduce((sum, v) => sum.add(v), new Buckets()));
  const together = a.merge(b);
  expect(together.total).toBe(5000);
  for (const q of [0.5, 0.75, 0.95]) expect(Math.abs(together.p(q) / percentile(list, q) - 1)).toBeLessThan(0.025);
  expect(new Buckets().p(0.75)).toBeNull();
});`,
        notes: [
          'All 3 tests passed, with Vitest 5.1 and web-vitals 6.2.3 in jsdom.',
          'The values come from the test and not from a real page. In real browsers we have not tried it.'
        ] },
      { label: 'crowd.js: the 40,000 visits', lang: 'js',
        code: `// crowd.js: a week of invented visits, to try out the ways of counting
import { Buckets, percentile } from './buckets.js';
let seed = 11; const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const spread = middle => Math.round(middle * Math.exp(0.45 * Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random())));   // a long tail to the right
const GROUPS = [['computer', 0.55, 1100], ['new phone', 0.33, 1700], ['old phone', 0.12, 4200]];
const average = list => Math.round(list.reduce((a, b) => a + b, 0) / list.length);
const s = ms => (ms / 1000).toFixed(2) + ' s';

const visits = [];
for (let day = 0; day < 7; day++) for (let i = 0, n = day < 5 ? 4000 : 10_000; i < n; i++) {   // at the weekend more people come, with phones
  const r = random() * (day < 5 ? 0.92 : 1.08), group = r < 0.55 ? GROUPS[0] : r < 0.88 ? GROUPS[1] : GROUPS[2];
  visits.push({ day, group: group[0], lcp: spread(group[2]) });
}
const all = visits.map(v => v.lcp);
console.log(\`1. \${visits.length} visits: average \${s(average(all))}, p50 \${s(percentile(all, 0.5))}, p75 \${s(percentile(all, 0.75))}, p95 \${s(percentile(all, 0.95))}\`);
const stuck = [...all.slice(0, 1000), 90_000, 120_000, 240_000];
console.log(\`   1,000 of them: average \${s(average(all.slice(0, 1000)))}, p75 \${s(percentile(all.slice(0, 1000), 0.75))}. With 3 tabs that hung: average \${s(average(stuck))}, p75 \${s(percentile(stuck, 0.75))}\`);

console.log('2. groups:', GROUPS.map(([g]) => { const own = visits.filter(v => v.group === g).map(v => v.lcp); return \`\${g} \${Math.round(own.length / visits.length * 100)} % p75 \${s(percentile(own, 0.75))}\`; }).join(' | '));

const days = Array.from({ length: 7 }, (_, d) => visits.filter(v => v.day === d).map(v => v.lcp));
const boxes = days.map(list => list.reduce((b, v) => b.add(v), new Buckets()));
const week = boxes.reduce((sum, b) => sum.merge(b), new Buckets());
console.log(\`3. days \${days.map(d => s(percentile(d, 0.75))).join(', ')}: average of the days \${s(average(days.map(d => percentile(d, 0.75))))}, true p75 \${s(percentile(all, 0.75))}, from merged buckets \${s(week.p(0.75))} (\${week.counts.size} counters instead of \${all.length} values)\`);

console.log('4. how far does the p75 of a sample stray? 500 tries each, 95 % of them lie between');
for (const n of [30, 100, 300, 1000, 4000]) {
  const tries = Array.from({ length: 500 }, () => percentile(Array.from({ length: n }, () => all[Math.floor(random() * all.length)]), 0.75));
  console.log(\`   \${String(n).padStart(4)} visits: \${s(percentile(tries, 0.025))} and \${s(percentile(tries, 0.975))}\`);
}

const before = visits.filter(v => !(v.group === 'old phone' && v.lcp > 4000)), after = visits.map(v => ({ ...v, lcp: Math.round(v.lcp * 0.9) }));
const p75 = (list, g) => s(percentile(list.filter(v => !g || v.group === g).map(v => v.lcp), 0.75));
console.log(\`5. old phones that waited over 4 s used to leave and send nothing. Now all is 10 % quicker, and they stay:\`);
console.log(\`   all: \${p75(before)} -> \${p75(after)} | computer: \${p75(before, 'computer')} -> \${p75(after, 'computer')} | new phone: \${p75(before, 'new phone')} -> \${p75(after, 'new phone')} | old phone: \${p75(before, 'old phone')} -> \${p75(after, 'old phone')} | visits: \${before.length} -> \${after.length}\`);`,
        notes: [
          'Line 1 printed: `40000 visits: average 1.83 s, p50 1.40 s, p75 2.12 s, p95 4.78 s`.',
          'The visits are invented, with a long tail as it is found in real data. Your numbers will be others, the traps the same.',
          'Change `0.9` near the end into `0.5`, and look at what the old phones do then.'
        ] }
    ],
    demos: [
      {
        title: 'One tab that hangs',
        intro: 'Twenty visits. Pull the slowest one to the right and look at the four numbers.',
        markup: `<div class="demo-controls"><label>Slowest visit <input type="range" class="ru-s" min="4" max="60" value="5"></label><label>Old phones among the 20 <input type="range" class="ru-o" min="0" max="8" value="0"></label></div><div class="demo-stage"><div class="ru-bars" aria-hidden="true"></div></div><p class="demo-readout ru-read" aria-live="polite"></p>`,
        css: '.ru-bars{display:flex;align-items:flex-end;gap:4px;height:120px}.ru-bars span{flex:1;background:#60a5fa;border-radius:3px 3px 0 0}.ru-bars .ru-75{background:#facc15}html[data-theme="light"] .ru-bars span{background:#2563eb}html[data-theme="light"] .ru-bars .ru-75{background:#a16207}',
        js(root, G) {
          const $ = s => root.querySelector(s), BASE = [0.8, 0.9, 1, 1, 1.1, 1.2, 1.2, 1.3, 1.4, 1.4, 1.5, 1.6, 1.7, 1.7, 1.8, 1.9, 2, 2.1, 2.2];
          const p = (l, q) => l[Math.ceil(l.length * q) - 1];
          function draw() {
            const slow = +$('.ru-s').value, old = +$('.ru-o').value, list = BASE.map((v, i) => i >= 19 - old ? v + 1.7 : v).concat(slow).sort((a, b) => a - b), avg = list.reduce((a, b) => a + b, 0) / 20, at = Math.ceil(20 * 0.75) - 1;
            G.put($('.ru-bars'), ...list.map((v, i) => { const e = G.el('span', { class: i === at ? 'ru-75' : '' }); e.style.height = Math.min(v / 6 * 100, 100) + '%'; return e; }));
            G.put($('.ru-read'), 'Average ' + avg.toFixed(2) + ' s, p50 ' + p(list, 0.5).toFixed(2) + ' s, p75 ' + p(list, 0.75).toFixed(2) + ' s (marked), p95 ' + p(list, 0.95).toFixed(2) + ' s. ' + (avg > p(list, 0.75) ? 'The average is now above p75: it describes one visit, not the page.' : 'Average and p75 still lie close together.'));
          }
          $('.ru-s').addEventListener('input', draw); $('.ru-o').addEventListener('input', draw); draw();
        },
        read: 'The first slider moves only the average. The second one moves p75 too, as soon as more than a quarter suffer.'
      },
      {
        title: 'May one say that?',
        intro: 'Seven sentences from a meeting about numbers. Is the conclusion allowed?',
        markup: `<div class="demo-stage"><p><b class="rq-q"></b></p><p class="rq-a"></p></div><div class="demo-controls"><button type="button" class="rq-yes">Allowed</button><button type="button" class="rq-no">Not allowed</button><button type="button" class="rq-next">Next sentence</button></div><p class="demo-readout rq-read" aria-live="polite"></p>`,
        css: '.rq-a{min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['"The p75 of the month is the average of the four weeks."', false, 'Percentiles cannot be averaged. Merge the histograms.'], ['"p95 is 4.8 s, so one visit in twenty takes at least that long."', true, 'Exactly this is what the number says.'], ['"In Iceland the page got twice as quick. We had 24 visits there."', false, 'With so few visits it may be chance.'], ['"p75 rose, so the release was bad."', false, 'Look at the groups and at the number of visits. Perhaps the slow ones now stay.'], ['"We measure every tenth visit, 20,000 a day. That is enough for the p75 of all."', true, 'At 4,000 the p75 already strayed by only a few hundredths of a second.'], ['"Lighthouse is green, so the visitors are content."', false, 'That was one computer, and nobody tapped.'], ['"The new version runs for half of the visitors, and there p75 is 0.3 s lower."', true, 'Same time, same mixture. Provided that there are enough visits.']];
          let i = 0, right = 0, done = false;
          function show() { done = false; if (i >= Q.length) { G.put($('.rq-q'), 'Finished.'); G.put($('.rq-a'), right + ' of 7 right.'); G.put($('.rq-read'), 'Enough visits, the same groups, the same time.'); G.put($('.rq-next'), 'Once more'); return; } G.put($('.rq-next'), 'Next sentence'); G.put($('.rq-q'), Q[i][0]); G.put($('.rq-a'), ''); G.put($('.rq-read'), 'Sentence ' + (i + 1) + ' of 7.'); }
          const answer = v => { if (done || i >= Q.length) return; done = true; const ok = Q[i][1] === v; if (ok) right++; G.put($('.rq-a'), Q[i][2]); G.put($('.rq-read'), (ok ? 'Right: ' : 'Not quite: ') + (Q[i][1] ? 'allowed.' : 'not allowed.')); };
          $('.rq-yes').addEventListener('click', () => answer(true)); $('.rq-no').addEventListener('click', () => answer(false));
          $('.rq-next').addEventListener('click', () => { if (i >= Q.length) { i = 0; right = 0; show(); return; } if (!done) { G.put($('.rq-read'), 'First decide.'); return; } i++; show(); }); show();
        },
        read: 'You have certainly heard two of these sentences in real meetings.'
      }
    ],
    mistakes: [
      { wrong: 'Showing the average.', right: 'p50, p75 and p95.' },
      { wrong: 'Sending at `unload`.', right: '`visibilitychange` to `hidden`, with `sendBeacon`.' },
      { wrong: 'Drawing anew for every number.', right: 'Once per visit, and store the rate.' },
      { wrong: 'Averaging the p75 of the days.', right: 'Merge histograms.' },
      { wrong: 'Judging a group with 30 visits.', right: 'Wait for a few hundred, better a thousand.' },
      { wrong: 'Full addresses and user agents as groups.', right: 'Type of page, class of device.' },
      { wrong: 'Looking only at p75 after a release.', right: 'Also at the number of visits and the groups.' }
    ],
    say: [
      'The laboratory tells me why, real visits tell me whether. For the second I collect LCP, INP and CLS with web-vitals, with the cause.',
      'I keep the latest values and send them in one beacon when the page becomes hidden, because INP and CLS are not certain before.',
      'I read percentiles, by page type, device and release. p75 for the limit, p95 for those who suffer. I merge histograms and never average percentiles.',
      'And I look at who is missing: whoever leaves early sends nothing. So a better page can show a worse number.'
    ],
    follow: [
      ['How do you find the cause of a bad INP in this data?', 'The attribution names the button and splits the time into waiting, working and drawing. I group by button: often two or three make up most of the slow taps. If waiting is large, something else is busy, frequently a foreign script. If working is large, it is our own code. Then I repeat exactly this tap with a slowed-down processor. So the real visits say where, and the laboratory says why.'],
      ['How large should the sample be?', 'I work backwards from the smallest group that I want to judge. If I need about a thousand visits a day for "old phones on the product page", and they are 2 percent of all, I need 50,000 measured visits a day. With a million visits, that is a rate of 5 percent. For rare groups one can also measure more, for example all visits of a new release, as long as the rate is stored with it and counted in.'],
      ['Build or buy?', 'Buy, or use what is already there, as long as the questions are the usual ones. Percentiles, groups and releases can be done by every tool. I would build something of my own if the amounts become very expensive or the data must not leave the house. Even then I would use `web-vitals` for the measuring, because the special cases of the browsers fill a whole library.'],
      ['How do you measure pages in an app that never reloads?', 'With marks of my own: one at the tap on the link, one when the most important content is there, and the difference is sent. This works everywhere. In Chrome there are now soft navigations, and web-vitals 6 can report LCP, INP and CLS for each such page if one switches it on. I would collect both for a while and keep the groups apart, because the numbers are not comparable with those of real page loads.'],
      ['Your p75 is good, but support gets complaints. What now?', 'Look at those whom p75 does not see. First p95 and the smallest groups. Then those who are missing: how many visits began, and how many sent an LCP? If 6 percent are missing there, that is my group. Then errors, because a page that fails quickly has good numbers. And at last I would call two of the people who complained and look at their screen with them.']
    ],
    quiz: [
      ['p75 is 2.1 s. What does that mean?', 'Three out of four visits took 2.1 seconds or less.'],
      ['When are INP and CLS certain?', 'Only at the end of the visit. So one sends when the page becomes hidden.'],
      ['Why store the rate of the sample?', 'So that each visit can be counted with the right weight, even if the rate changes.'],
      ['Seven daily p75 values. How do you get that of the week?', 'Merge the histograms of the days. Not the average of the seven.'],
      ['Three of 1,000 tabs hang for minutes. What moves?', 'The average. p75 stays practically the same.'],
      ['A repair makes every group quicker, and p75 of old phones rises. Why?', 'Those who used to leave now stay and are counted.'],
      ['Why not store the full address as the page?', 'Too many groups, and there may be private things in it.']
    ],
    takeaways: [
      'The library measures.',
      'Number plus cause.',
      'Send once, when hidden.',
      'Draw by visit, store the rate.',
      'p75 and p95, no average.',
      'Split first, then judge.',
      'Merge, never average.',
      'Ask who is missing.'
    ],
    related: ['vitals', 'frontend-observability', 'frontend-error-monitoring', 'core-web-vitals-lcp-inp-cls', 'shipping-safely'],
    staff: [
      'One question per chart.',
      'Two versions at the same time.',
      'Raw values for weeks, histograms for years.',
      'A connection is not a proof.'
    ],
    sources: [
      ['GitHub: web-vitals', 'https://github.com/GoogleChrome/web-vitals'],
      ['web.dev: measuring in the field', 'https://web.dev/articles/vitals-field-measurement-best-practices'],
      ['web.dev: debugging in the field', 'https://web.dev/articles/debug-performance-in-the-field'],
      ['web.dev: why lab and field differ', 'https://web.dev/articles/lab-and-field-data-differences'],
      ['MDN: sendBeacon', 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon'],
      ['Chrome: CrUX', 'https://developer.chrome.com/docs/crux']
    ],
    portal: {
      good: [
        'web-vitals/attribution, keep the latest value per metric in a Map, one sendBeacon on visibilitychange hidden, with page type, device, release, rate. Sample once per visit, weight 1/rate.',
        'p50, p75, p95, never the average; histograms can be merged, percentiles cannot be averaged. Split by page, device, release. 30 visits prove nothing, 1,000 stray by about 6 %. Survivor bias: a better page can show a worse p75, so watch the number of visits.'
      ],
      code: { lang: 'js', tags: ['performance', 'monitoring'], src: "import { onCLS, onINP, onLCP } from 'web-vitals/attribution';\n\nconst RATE = 0.1;\nlet chosen = sessionStorage.getItem('rum');                     // one draw for the whole visit\nif (chosen === null) sessionStorage.setItem('rum', chosen = Math.random() < RATE ? '1' : '0');\n\nif (chosen === '1') {\n  const latest = new Map();\n  const keep = m => latest.set(m.name, { id: m.id, name: m.name, value: m.value,\n    cause: m.attribution.interactionTarget ?? m.attribution.largestShiftTarget ?? m.attribution.target });\n  onLCP(keep); onINP(keep); onCLS(keep);\n  addEventListener('visibilitychange', () => {\n    if (document.visibilityState !== 'hidden' || !latest.size) return;\n    navigator.sendBeacon('/rum', JSON.stringify({ page: document.body.dataset.route, release: RELEASE, rate: RATE, values: [...latest.values()] }));\n    latest.clear();\n  });\n}\n// server: sort and take a place in the list, no average\nconst p = (list, q) => list.toSorted((a, b) => a - b)[Math.ceil(list.length * q) - 1];" }
    }
  });
})();
