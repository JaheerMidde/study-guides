(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: visitor, edge server, kept page, and what the visitor sees.
  const fr = (v, edge, ec, page, sees, sc, line, k = 'd-dim') => `${B(14, 24, 150, 62, 'f-yellow', ['visitor', 'd-bold d-small'], [v, M])}${A('M164 55 H196')}${B(200, 24, 170, 62, ec, ['edge', 'd-bold d-small'], [edge, S])}${A('M370 55 H402')}${B(406, 24, 140, 62, 'f-grey', ['kept page', 'd-bold d-small'], [page, S])}${A('M546 55 H568')}${B(572, 24, 134, 62, sc, ['on the screen', 'd-bold d-small'], [sees, S])}${T(360, 122, line, k + ' d-small d-mid')}`;

  registerGuide('mfe-concurrent-ab-experiments', {
    schema: 2,
    id: 'mfe-concurrent-ab-experiments', track: 'design', order: 32, level: 'Hard',
    title: 'Run 30 concurrent A/B experiments across micro-frontends without flicker or cache poisoning',
    concepts: ['microfrontends', 'experiments', 'caching', 'performance'],
    verified: '2026-12-25',
    goal: 'Honeysuckle Lane sends flowers. Five teams try things out on the website, thirty experiments at the same time. In one of them, the new button "Send flowers" was better by three per cent, and people were already celebrating. Then Cosima noticed that 52 per cent of visitors had seen one version and 48 the other. It should have been 50 and 50. Half of the visitors had been shown the wrong button. By the end of this guide you will be able to run many experiments side by side, keep your pages in the cache, show nobody a flickering button, and recognise a broken experiment before anybody celebrates.',
    question: ['Several teams test up to 30 changes at the same time on a page that comes from a cache. Each visitor should always see the same version. Nothing should flicker, the cache should go on working, and in the end the numbers should be right. How do you build it?'],
    ask: [
      '30 experiments with two versions each: how many different **pages** are there?',
      'What does "**poisoned** cache" mean, and how does one notice?',
      'Two teams change the **same** button. What now?',
      'Nothing at all was changed. How often does one of 30 tests still say "**winner**"?'
    ],
    plain: 'A shop wants to try out many small changes at the same time, each with half of the visitors. How do you decide who sees what, without slowing the page down and without fooling yourself with the numbers?',
    expects: [
      'That who sees what is **calculated** from the visitor, and not drawn by lot.',
      'That you see the **2 to the power of 30** and avoid it.',
      'That the decision is made **before** the page arrives.',
      'That experiments that touch each other **exclude** each other.',
      'That you check the **split** before you look at the result.'
    ],
    words: [
      ['Experiment, A/B test', 'Some visitors see version A, others version B. Then one compares.'],
      ['Variant', 'One of the versions. A is usually what has always been there.'],
      ['Hash', 'A calculation that turns a text into a number. The same text always gives the same number.'],
      ['Edge', 'A small program at the CDN, close to the visitor, through which each request passes.'],
      ['Cache key', 'The name under which a kept page is found again. Usually the address.'],
      ['Poisoned cache', 'A page for one person was kept under a name that everybody uses.'],
      ['Flicker', 'First the old button is there, then it jumps to the new one.'],
      ['Layer', 'A group of experiments in which each visitor can only be in one.'],
      ['Exposure', 'The note "this visitor has really seen this variant".'],
      ['Split check', 'Are the groups as large as planned? Usually called SRM, sample ratio mismatch.'],
      ['p-value', 'How often chance alone would give a result at least this extreme.']
    ],
    prereqs: [['mfe-ssr-versions-hydration-cache', 'kept pages and their labels'], ['mfe-federated-nextjs-routing', 'the gate in front of the parts'], ['mfe-cross-communication', 'one decision for all parts']],
    analogy: {
      title: 'coloured wristbands',
      paras: [
        'At a village fair, two sorts of lemonade are to be compared. At the entrance everybody gets a wristband, red or blue, by the first letter of their name. So whoever comes back gets the same colour. At the stand, nobody has to ask or remember anything. They look at the wrist and pour.',
        'With thirty comparisons, one does not hand out thirty wristbands, or the entrance is blocked. One calculates the colour for each stand anew, from the name **and** the name of the stand. And before one counts which lemonade was liked better, one counts the wristbands. If there were 520 red and 480 blue ones instead of 500 each, one does not ask about lemonade. One asks who has mixed up the boxes at the entrance.'
      ]
    },
    figures: [
      {
        id: 'explode', viewBox: '0 0 720 218', title: 'How many pages have to be kept?',
        desc: 'Four ways with their share of hits in the cache, calculated for 200 bouquets and 100,000 visits. All 30 experiments in the key: 97,152 different pages, 2.8 percent hits. The 4 of this page: 3,199 pages, 96.8 percent. Only the one that changes the layout: 400 pages, 99.6 percent. None, places are filled in: 200 pages, 99.8 percent.',
        caption: 'Calculated without an expiry date. In real life pages expire, and then the difference between 200 and 3,199 pages hurts **much** more.',
        svg: `${[['all 30 in the key', '97,152', 2.8, 'f-red'], ['only the 4 of this page', '3,199', 96.8, 'f-yellow'], ['only the 1 with another layout', '400', 99.6, 'f-green'], ['none: places are filled in', '200', 99.8, 'f-green']].map(([n, p, h, c], i) => `${T(14, 48 + i * 40, n, R)}${T(330, 48 + i * 40, p, 'd-bold d-small d-end')}<rect class="f-none" x="350" y="${32 + i * 40}" width="280" height="24" rx="4"/><rect class="${c}" x="350" y="${32 + i * 40}" width="${Math.max(h * 2.8, 5)}" height="24" rx="4"/>${T(642, 49 + i * 40, `${h} %`, 'd-bold d-small')}`).join('')}${T(330, 18, 'pages', S + ' d-end')}${T(490, 18, 'found in the cache', S + ' d-mid')}${T(360, 206, '2 to the power of 30 would be about 1 billion per bouquet', S + ' d-mid')}`
      },
      {
        id: 'poison', viewBox: '0 0 720 200', title: 'How the boxes got mixed up',
        desc: 'The first visitor is in group B and gets a page with the button Send flowers. The page is kept under the address alone. The next visitor is in group A, finds the kept page and sees the button of B. The note says A, the screen shows B.',
        caption: 'In the calculation, **half** of all visitors saw the wrong variant. The page does not crash, nobody complains. Only the numbers are nonsense.',
        svg: `${B(14, 20, 170, 56, 'f-yellow', ['first visitor', 'd-bold d-small'], ['belongs to B', S])}${A('M184 48 H236')}${B(240, 20, 230, 56, 'f-red', ['page is kept as', R], ['/bouquet/peony', M])}${T(490, 44, 'contains the button of B,', S)}${T(490, 62, 'and the name does not say so', S)}${B(14, 122, 170, 56, 'f-yellow', ['second visitor', 'd-bold d-small'], ['belongs to A', S])}${A('M184 150 L286 82')}${A('M424 82 L532 146', '-bad')}${B(536, 122, 170, 56, 'f-red', ['sees B', 'd-bold d-small'], ['is counted as A', S])}`
      },
      {
        id: 'layers', viewBox: '0 0 720 216', title: 'Layers: who may meet whom?',
        desc: 'Three layers of 10,000 places each. Layer order box: button test takes places 0 to 4,999, price test 5,000 to 9,999. Layer photo: photo test takes everything. Layer reviews: sorting test 0 to 1,999, the rest free. Each visitor has a place in each layer, independent of the others.',
        caption: 'In one line, each visitor is in one test at most. Between the lines, everything is mixed evenly.',
        svg: `${[['order box', [[0, 0.5, 'f-blue', 'button'], [0.5, 1, 'f-yellow', 'price shown larger']]], ['photo', [[0, 1, 'f-green', 'with a vase']]], ['reviews', [[0, 0.2, 'f-blue', 'sorting'], [0.2, 1, 'f-none', 'free']]]].map(([n, parts], i) => `${T(14, 48 + i * 56, n, 'd-bold d-small')}${parts.map(([a, b, c, t]) => B(130 + a * 570, 26 + i * 56, (b - a) * 570 - 4, 36, c, [t, R])).join('')}`).join('')}${T(130, 200, 'place 0', S)}${T(696, 200, '9,999', S + ' d-end')}${[[185, 44], [520, 100], [146, 156]].map(([x, y]) => `<circle class="f-orange" cx="${x}" cy="${y}" r="7"/>`).join('')}${T(415, 200, 'the dot is visitor 81: another place in each line', S + ' d-mid')}`
      },
      {
        id: 'luck', viewBox: '0 0 720 178', title: 'Nothing was changed, and yet there is a winner',
        desc: 'Bars of false alarms if A and B are the same. Looked at once at the end: 5 percent. Looked at every day for 20 days, stopping at the first winner: 25 percent. 30 experiments, at least one winner: 79 percent.',
        caption: 'Simulated 20,000 times. The usual limit of 5 per cent is only valid if one looks **once**, at **one** experiment.',
        svg: `${[['looked once, at the end', 5.0, 'f-green'], ['looked every day for 20 days', 25.1, 'f-yellow'], ['at least one of 30 experiments', 78.6, 'f-red']].map(([n, p, c], i) => `${T(240, 42 + i * 46, n, R + ' d-end')}<rect class="${c}" x="254" y="${22 + i * 46}" width="${p * 4.6}" height="30" rx="4"/>${T(262 + p * 4.6, 42 + i * 46, `${p} %`, 'd-bold d-small')}`).join('')}${T(360, 168, 'false "winners", although both versions are the same', S + ' d-mid')}`
      },
      {
        id: 'when', viewBox: '0 0 720 190', title: 'Where is the decision made?',
        desc: 'Three places. In the browser, with a script from outside: page first shows A, then jumps, or stays white until the script is there. On the server while drawing: no flicker, but each page has to be drawn anew. At the edge: the kept page is taken and the marked places are filled in. No flicker, and the cache works.',
        caption: 'On the right, the decision takes well under a millisecond, because it is only a calculation and asks nobody.',
        svg: `${B(14, 14, 224, 162, 'f-red', ['in the browser', 'd-bold d-small'], ['old button, then a jump', R], ['or white, until the', R], ['script has arrived', R])}${B(248, 14, 224, 162, 'f-yellow', ['when drawing', 'd-bold d-small'], ['nothing jumps', R], ['but no page can', R], ['be kept', R])}${B(482, 14, 224, 162, 'f-green', ['at the edge', 'd-bold d-small'], ['nothing jumps', R], ['one kept page for all', R], ['places are filled in', R])}`
      }
    ],
    steppers: [{
      id: 'visit', viewBox: '0 0 720 134', title: 'One page, filled in for each visitor',
      desc: 'Seven frames with visitor, edge, kept page and screen. 1: page is drawn once with a marked place. 2: visitor 81 gets B. 3: B is filled in. 4: visitor 82 gets A, same page. 5: visitor 81 comes back, again B. 6: visitor scrolls to the button, exposure is noted. 7: experiment is switched off, all get the usual one.',
      svg: `<g class="step-frame" data-caption="Step 1: the page for the peony bouquet is drawn once. At the place of the button there is only a mark. The page knows nothing about visitors or groups.">${fr('nobody yet', 'waiting', 'f-grey', '[place: button]', '', 'f-none', 'one page for everybody')}</g>
        <g class="step-frame" data-caption="Step 2: visitor 81 comes. The number stands in a cookie that the edge has set. From 81 and the name of the experiment, it calculates: B. It does not ask a database.">${fr('81', '81 + button gives B', 'f-blue', '[place: button]', '', 'f-none', 'the same input always gives the same result')}</g>
        <g class="step-frame" data-caption="Step 3: the edge takes the kept page and puts the button of B into the place. The visitor gets a finished page. Nothing jumps, since there never was another button.">${fr('81', 'fills in B', 'f-green', '[place: button]', 'Send flowers', 'f-green', 'finished before it arrives', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: visitor 82 belongs to A. It is the same kept page, but something else is filled in. The cache has one page instead of two.">${fr('82', 'fills in A', 'f-green', '[place: button]', 'Order', 'f-green', 'one hit in the cache, two different screens', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: three days later, 81 comes back. The same calculation, the same button. Nobody had to remember anything.">${fr('81 again', '81 + button gives B', 'f-blue', '[place: button]', 'Send flowers', 'f-green', 'nobody sees both versions', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: only now does 81 scroll down to the button. Only now is it noted: has seen B. Whoever never gets there does not count, since the button cannot have had any effect.">${fr('81 scrolls', 'no longer needed', 'f-grey', 'already sent', 'noted: has seen B', 'f-yellow', 'seen, not only decided')}</g>
        <g class="step-frame" data-caption="Step 7: B has a mistake in Safari. The experiment is switched off. From the next request on, all get the usual button, without a release and without emptying the cache.">${fr('81', 'button is off', 'f-red', '[place: button]', 'Order', 'f-green', 'off within seconds', 'd-warn')}</g>`
    }],
    bigPicture: [
      'A single experiment is easy: one `if`, two buttons, done. With thirty, by five teams, on a page from the cache, three things get in each other\'s way. The cache wants all visitors to get the **same**. The experiments want them to get something **different**. And the numbers are only right if nobody has mixed anything up.',
      { figure: 'when' },
      'The way out is to separate the two: one common page with marked places, and a tiny calculation that fills the places in, just before the page goes out. All parts of the page get the same decisions, and none of them brings its own tool for experiments along.'
    ],
    stepsIntro: ['Lysander builds the platform for experiments, Cosima looks after the order box. The code of this guide has eight tests. The hits in the cache, the mixed-up variants and the false winners were simulated, with 100,000 visits and 20,000 repetitions. A real CDN was not used, so the edge is only a function here.'],
    steps: [
      {
        title: 'calculate instead of drawing lots',
        body: [
          'Each visitor has a random number in a cookie. From this number **and** the name of the experiment, a hash gives a place between 0 and 9,999. The same visitor always gets the same place. No table, no question to a server, and all parts of the page come to the same result.',
          'The name of the experiment is important. If one leaves it out, the same visitors are in group B in **all** thirty experiments. In the calculation, two experiments then agreed to 100 per cent. The result of one is the result of the other, and nobody can tell which change had the effect. With the name, it was 50.2 per cent, so pure chance, as it should be.',
          'And take a proper hash. Adding up the letters or "the last digit of the customer number" gives crooked groups.'
        ]
      },
      {
        title: 'keep one page, fill in the places',
        body: [
          { figure: 'explode' },
          'If all thirty decisions are in the cache key, there are over a billion possible pages for each bouquet. In the calculation, only 2.8 per cent of visits still found a kept page. So one goes through three questions.',
          'Does the experiment belong to this page at all? Of thirty, four do. Does it change only a **place**, such as a button, a text, a picture? Then it is a mark in the page, and the edge fills it in. Does it change the whole layout? Then it may go into the key, but only this one, and at most two at the same time.',
          { stepper: 'visit' },
          'Most teams believe that their experiment is one of the third kind. Usually it is one of the second.'
        ]
      },
      {
        title: 'understand what went wrong with the button',
        body: [
          { figure: 'poison' },
          'The order box had been drawn on the server, with the button of the group. The page was kept, but under the address alone. So whoever came first after the page had expired decided for all others, for one hour. In the calculation, 49.9 per cent of visitors saw something different from what was noted for them.',
          'If half of each group sees the other version, both groups are the same. Each real effect disappears. And whatever remains is chance, which looks like a result.',
          { callout: { kind: 'warn', paras: ['This is the same mistake as with personal data in a kept page. Today it is a button, tomorrow "Good evening, Cosima". The rule is the same: the server that draws pages for the store gets no cookies. Then it cannot know the group at all.'] } }
        ]
      },
      {
        title: 'check the split before anything else',
        body: [
          'If 100,000 people are divided into two equal groups, there may be 50,310 on one side. 50,600 may not: by chance, that happens only once in several thousand cases. So the first number on each report is not the result but the **split check**. If p is below 0.001, there is no result, but a red bar: "something is broken here".',
          'With the button, this check would have raised the alarm after a few hours. 52 to 48 with 100,000 visitors is practically impossible.',
          'Typical causes: a poisoned cache, robots, a variant that crashes in one browser, or a redirect that only one group has to go through. In all of these cases, exactly those people are missing who would have changed the result.'
        ]
      },
      {
        title: 'layers for whatever gets in each other\'s way',
        body: [
          { figure: 'layers' },
          'The button in the order box and the photo at the top do not disturb each other. Everybody can be in both, and since the groups are mixed evenly, the effects cancel out. But "another button" and "no button at all, order by swiping" cannot both apply.',
          'So such experiments go into one **layer** and share its 10,000 places. Whoever is in one is not in the other. The price is that each only gets half of the visitors, and needs twice as long. That is why a layer for "the whole page" is a bad idea.',
          'A check in the pipeline compares the places: "button and price overlap in layer order". Nobody has to notice it in a meeting. And if an experiment is made larger, all who are already in it stay in their group. One of the tests makes sure of that.'
        ]
      },
      {
        title: 'note only what was seen',
        body: [
          'The decision is made for each page view. But whoever leaves before the button is visible was not influenced by it. If these people are counted as well, they dilute the effect. So the exposure is only noted once the place is at least half visible, and once per page.',
          'The note contains what was **decided** and what was really **in the page**. If the two differ, one has found the poisoned cache within minutes, and not after three weeks. This costs one attribute: `data-variant`.',
          'In React, the decisions are part of the data with which the page was drawn. The component reads them from there, on the server as in the browser. If it calculated them again in an effect, the button would jump after all.'
        ]
      },
      {
        title: 'do not be fooled by luck',
        body: [
          { figure: 'luck' },
          'The usual limit accepts one false alarm in twenty. With thirty experiments that change **nothing**, the chance that at least one "wins" is 79 per cent. And if one looks every day and stops as soon as it is green, one experiment alone has 25 instead of 5.',
          'Three habits help. Write down beforehand how long the experiment runs and **which one** number counts. Look at the split and at crashes in between, but not at the winner, or use a method that is made for looking in between (sequential testing). And whatever is really important is repeated once.',
          { table: { title: 'What was simulated', head: ['Case', 'Result'], rows: [
            ['Hash without the name of the experiment', 'Same group in all: 100 %'],
            ['Hash with the name', '50.2 % agree, so chance'],
            ['30 experiments in the key', '2.8 % hits'],
            ['Places are filled in', '99.8 % hits'],
            ['Variant in the HTML, not in the key', '49.9 % see the wrong one'],
            ['Nothing changed, looked at daily', '25 % "winners"'],
            ['Nothing changed, 30 experiments', '79 %: at least one "winner"']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'If you are asked this in an interview, calculate aloud: "Two to the power of thirty, that is a billion versions of each page. So the decisions must not be in the key." From this you come to the marked places by yourself. Then add the split check. Hardly anybody mentions it, and it is the sentence that shows that you have really run experiments.',
      'And say when an experiment is not worth it. If only 200 people a day come by, it takes a year to prove a small improvement. Then ask ten people directly, or simply decide. An experiment is a way of answering a question, and not a stamp that makes a change official.'
    ],
    staffIntro: 'A staff-level answer adds four things: ending experiments, adding up successes honestly, one platform for five teams, and what must not be tested.',
    staffPoints: [
      { title: 'Every experiment has an end', body: [
        'An experiment that is over but still in the code is a fork that nobody walks along any more. With thirty at a time and a new one each week, there are two hundred such forks after three years. So each gets an owner and a date when it is created. After the date, the pipeline of this team turns red until either A or B has been deleted. Not a reminder by mail. Red.',
        { callout: { kind: 'staff', paras: ['Limit the number instead of the wishes. If each team may only run six at a time, it ends the old one before it begins the new one. This works better than any cleaning week.'] } }
      ] },
      { title: 'Ten times one per cent is not ten per cent', body: [
        'Each team reports its successes, and at the end of the year the sum is larger than the whole growth of the shop. That is not a lie, but chance, short effects and changes that take from each other. An honest number comes from a group of perhaps two per cent of visitors who get **none** of the new things for half a year. The difference to all others is what the teams have really achieved together. It is usually sobering, and always useful.'
      ] },
      { title: 'One platform, five teams', body: [
        'If each part brings its own tool, five scripts calculate five decisions for the same visitor, and none knows about the others. So: one list of experiments, one calculation at the gate, one note format. The teams decide what they test and how long. What they cannot decide is how the hash works. The list is a file in the repository, each change is a merge request, and the overlap check runs along with it.'
      ] },
      { title: 'What is not tested', body: [
        'Whether people can cancel. Whether the price is shown honestly. Whether a warning about lilies and cats is legible. If B "wins" because people overlook something, it has not won. Such things need a decision by somebody who stands up for it. And tell people in the privacy notice that you try things out. The random number in the cookie is a mark for a person as well, so it is subject to the same rules as the others.'
      ] }
    ],
    walks: [
      { label: 'decide.js: who sees what', lang: 'js',
        code: `// Who sees what? The same visitor always gets the same answer, without a database.
export function bucket(text, size = 10_000) {
  let h = 0x811c9dc5;                                  // FNV-1a, then stirred once more
  for (const c of new TextEncoder().encode(text)) h = Math.imul(h ^ c, 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) % size;
}

// Experiments in one layer share its 10,000 places, so nobody is in two of them.
export function decide(visitor, page, experiments) {
  const result = {};
  for (const e of experiments) {
    if (!e.on || !e.pages.includes(page)) continue;
    const place = bucket(\`\${visitor}:layer:\${e.layer}\`);
    if (place < e.from || place >= e.to) continue;     // not in this experiment at all
    const half = bucket(\`\${visitor}:\${e.id}\`, e.variants.length);
    result[e.id] = e.variants[half];
  }
  return result;
}

export function overlaps(experiments) {                // in the pipeline: nobody takes a taken place
  return experiments.flatMap((a, i) => experiments.slice(i + 1)
    .filter(b => a.on && b.on && a.layer === b.layer && a.from < b.to && b.from < a.to)
    .map(b => \`\${a.id} and \${b.id} overlap in layer \${a.layer}\`));
}`,
        notes: [
          'Two numbers per experiment: the place in the layer (is this visitor in it at all?) and the variant. They have to be independent, so they use different texts.',
          'The last lines of `bucket` stir the number once more. Without this, similar visitor numbers may lie close together.',
          'With 100,000 visitors and 100 groups, all groups were between 850 and 1,150 in the test.'
        ] },
      { label: 'fill.js: at the edge', lang: 'js',
        code: `// The kept page is the same for all. Only the marked places are filled in per visitor.
export function fill(html, decisions, pieces) {
  const data = JSON.stringify(decisions).replace(/</g, '\\\\u003c');
  return html
    .replace(/<!--place:([\\w-]+)-->/g, (_, id) => {
      const options = pieces[id];
      return options[decisions[id]] ?? options.usual;  // not in the experiment: as always
    })
    .replace('</head>', () => \`<script type="application/json" id="experiments">\${data}</script></head>\`);
}`,
        notes: [
          '`pieces` contains finished HTML for each variant, drawn once when releasing. The edge does not need React.',
          'The functions in `replace` are on purpose: in a plain text, `$&` in a button would be replaced by something else. One of the tests has such a button.',
          'The browser reads the decisions from the page and hydrates with the same variant.'
        ] },
      { label: 'split.js: is the split right?', lang: 'js',
        code: `// Is the split what it should be? Small p: something is broken, do not read the result.
export function splitCheck(counts, shares) {
  const n = counts.reduce((a, b) => a + b, 0);
  const chi = counts.reduce((sum, c, i) => sum + (c - n * shares[i]) ** 2 / (n * shares[i]), 0);
  const p = counts.length === 2 ? erfc(Math.sqrt(chi / 2)) : NaN;    // exact for two variants
  return { chi, p, broken: p < 0.001 };
}

function erfc(x) {                                     // Numerical Recipes, good to about 1e-7
  const t = 1 / (1 + x / 2);
  return t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
    t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
    t * (-0.82215223 + t * 0.17087277)))))))));
}`,
        notes: [
          'Known values from the test: 310 too many of 100,000 gives p = 0.05. 600 too many gives p well below 0.001.',
          'For the decision "broken or not", this precision is more than enough. For more than two variants, take a statistics library.'
        ] },
      { label: 'seen.js: noted once it is visible', lang: 'js',
        code: `// Only who has really seen the place counts, and only once per page.
export function makeSeen({ send, decisions, Observer = IntersectionObserver }) {
  const told = new Set();
  const watch = new Observer(entries => {
    for (const { isIntersecting, target } of entries) {
      const id = target.dataset.experiment;
      if (!isIntersecting || told.has(id)) continue;
      told.add(id);
      watch.unobserve(target);
      send({ experiment: id, variant: target.dataset.variant, decided: decisions[id] });
    }
  }, { threshold: 0.5 });
  return element => {
    if (decisions[element.dataset.experiment]) watch.observe(element);   // others are not in it
  };
}`,
        notes: [
          '`variant` comes from the page, `decided` from the decision. If they differ, the cache is poisoned.',
          'Whoever is not in the experiment is not observed at all.'
        ] }
    ],
    demos: [
      {
        title: 'What is in the cache key?',
        intro: 'Choose how many experiments are in the key. 2,000 visits to 50 bouquets are really played through here.',
        markup: `<div class="demo-controls"><label>Experiments in the key <input type="range" class="ck-n" min="0" max="12" value="12"> <output class="ck-o">12</output></label><label><input type="checkbox" class="ck-p"> forget the key, but keep the variant in the HTML</label></div>
          <div class="demo-stage"><dl class="ck-out"><div><dt>Possible pages per bouquet</dt><dd class="ck-a"></dd></div><div><dt>Pages drawn</dt><dd class="ck-b"></dd></div><div><dt>Found in the cache</dt><dd class="ck-c"></dd></div><div><dt>Saw the wrong variant</dt><dd class="ck-d"></dd></div></dl></div><p class="demo-readout ck-read" aria-live="polite"></p>`,
        css: '.ck-out{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0}.ck-out div{border:1px solid var(--line);border-radius:8px;padding:10px}.ck-out dt{font-size:13px}.ck-out dd{margin:4px 0 0;font-weight:700;font-size:18px}',
        js(root, G) {
          const $ = s => root.querySelector(s), bucket = (t, n) => { let h = 0x811c9dc5; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193); h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) % n; };
          function show() { const n = +$('.ck-n').value, bad = $('.ck-p').checked, kept = new Map(); $('.ck-o').value = n; let hits = 0, wrong = 0, seed = 5; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
            for (let i = 0; i < 2000; i++) { const page = Math.floor(50 * rnd() ** 2), v = Math.floor(rnd() * 1500), group = Array.from({ length: n }, (_, e) => bucket(`${v}:e${e}`, 2)).join(''), key = bad ? `${page}` : `${page}:${group}`; if (kept.has(key)) { hits++; if (kept.get(key) !== group) wrong++; } else kept.set(key, group); }
            G.put($('.ck-a'), bad ? '1' : (2 ** n).toLocaleString('en')); G.put($('.ck-b'), String(kept.size)); G.put($('.ck-c'), `${(hits / 20).toFixed(1)} %`); G.put($('.ck-d'), `${(wrong / 20).toFixed(1)} %`);
            G.put($('.ck-read'), bad && n ? 'A wonderful hit rate, and worthless numbers: whoever came first decided for all.' : n === 0 ? 'One page per bouquet. The variants are filled in at the edge.' : hits > 1200 ? 'It still works. Each further experiment halves it again.' : 'The cache hardly helps any more. The server draws nearly every page itself.'); }
          $('.ck-n').addEventListener('input', show); $('.ck-p').addEventListener('change', show); show();
        },
        read: 'Go from 12 down to 0. Then set 1 and tick "forget the key": this is what happened with the button.'
      },
      {
        title: 'Is the split still all right?',
        intro: 'Planned was half and half. Set how many people were counted, and by how much the split is off.',
        markup: `<div class="demo-controls"><label>People counted <select class="sp-n"><option>1000</option><option>10000</option><option selected>100000</option><option>1000000</option></select></label><label>Share of A in per cent <input type="range" class="sp-s" min="48" max="52" step="0.1" value="52"> <output class="sp-o">52.0</output></label></div>
          <div class="demo-stage"><p class="sp-c"></p></div><p class="demo-readout sp-read" aria-live="polite"></p>`,
        css: '.sp-c{margin:0;font-weight:700;font-size:18px}',
        js(root, G) {
          const $ = s => root.querySelector(s), erfc = x => { const t = 1 / (1 + x / 2), c = [0.17087277, -0.82215223, 1.48851587, -1.13520398, 0.27886807, -0.18628806, 0.09678418, 0.37409196, 1.00002368]; return t * Math.exp(-x * x - 1.26551223 + t * c.reduce((a, b) => a * t + b)); };
          function show() { const n = +$('.sp-n').value, share = +$('.sp-s').value; $('.sp-o').value = share.toFixed(1); const a = Math.round(n * share / 100), chi = 4 * (a - n / 2) ** 2 / n, p = Math.min(1, erfc(Math.sqrt(chi / 2))); G.put($('.sp-c'), `A: ${a.toLocaleString('en')}, B: ${(n - a).toLocaleString('en')}`); G.put($('.sp-read'), `p = ${p < 0.0001 ? 'less than 0.0001' : p.toFixed(4)}. ${p < 0.001 ? 'Something is broken. Do not read the result, look for the cause.' : p < 0.05 ? 'A little unusual, but this happens. Keep an eye on it.' : 'All right. This much can be chance.'}`); }
          $('.sp-n').addEventListener('change', show); $('.sp-s').addEventListener('input', show); show();
        },
        read: '52 to 48 is harmless with 1,000 people and an alarm with 10,000. That is why one calculates instead of guessing.'
      }
    ],
    mistakes: [
      { wrong: '`Math.random()` on each visit.', right: 'Then people see one version today and the other tomorrow. Calculate it from the visitor and the experiment.' },
      { wrong: 'The same hash for all experiments.', right: 'Then all of them have the same groups. The name of the experiment belongs in it.' },
      { wrong: 'All decisions in the cache key.', right: 'A billion versions. Fill in the places, or only the one that changes the layout.' },
      { wrong: 'Variant in the HTML, but not in the key.', right: 'Whoever comes first decides for all. The server that draws for the store must not know the group.' },
      { wrong: 'Hiding the page until the script has decided.', right: 'Two seconds of white for everybody. Decide before the page arrives.' },
      { wrong: 'Looking at the winner first.', right: 'First the split. If it is wrong, there is no result.' },
      { wrong: 'Looking every day and stopping when it is green.', right: '25 instead of 5 per cent false alarms. Fix the duration beforehand.' }
    ],
    say: [
      'The assignment is a pure calculation: a hash of the visitor and the experiment. So each visitor always sees the same, no database is needed, and all remotes come to the same result. The name of the experiment has to be in the hash, otherwise the groups of all experiments are the same.',
      'Thirty experiments with two variants would be two to the power of thirty versions of each page. So the page is kept once, neutral, with marked places, and the edge fills in the variant just before delivery. Only experiments that change the whole layout go into the cache key, two at most. Nothing flickers, since the decision is made before the page arrives.',
      'Experiments that could contradict each other go into one layer and share its places, so that nobody is in two of them. Everything else overlaps freely, and the independent hashes mix it evenly.',
      'Before I look at a result, I check the split. If 50 to 50 turns into 52 to 48 with 100,000 people, something is broken, often the cache. Exposure is only noted when the place was visible. Duration and the deciding number are fixed beforehand, because with thirty experiments one of them nearly always wins by chance.'
    ],
    follow: [
      ['What do you do with people who are signed in on two devices?', 'If the hash uses the random number from the cookie, they are possibly in different groups on the phone and on the computer. If that matters, one takes the customer number after signing in. But then somebody may change groups at the moment of signing in. So I decide for each experiment: before signing in, the cookie; for experiments deep inside of the account, the customer number. And in the report, I leave out people who have seen both. If there are many of them, it was the wrong number.'],
      ['Does filling in at the edge also work with React and hydration?', 'Yes, if two things are right. The HTML that is filled in has to be exactly what the component would draw for this variant. That is why it is made from the component when releasing, and not written by hand. And the browser has to know the decision before it hydrates, so it is in the head of the page. If the places are islands of their own, this is easy. If the button sits deep inside of a large tree, put a small island there.'],
      ['How long does an experiment have to run?', 'It depends on how small an effect you want to be able to see. Roughly: if one in twenty orders, and you want to find an improvement of five per cent, you need a good hundred thousand people per group. Work it out beforehand with a calculator for sample sizes. And always whole weeks, since people buy differently on Sundays. If it comes out at half a year, then the change is too small to be tested, or the page has too few visitors.'],
      ['A visitor blocks cookies. What happens?', 'The edge cannot recognise them and would assign them anew on each visit. So they get the usual version and are not counted. The same applies to known robots. This has to happen **before** the assignment, for both groups in the same way. If one only takes them out in the report, and one variant happens to be friendlier to robots, the split is wrong again.'],
      ['How quickly can an experiment be switched off?', 'As quickly as the edge gets the new list. If it reads it from a small store and remembers it for 30 seconds, then after 30 seconds. The kept pages do not have to be thrown away, because they are neutral. With the variant in the HTML it would be different: there one would have to empty the cache first. For things that could do harm, such as in the order box, I would try switching off once before the experiment begins.']
    ],
    quiz: [
      ['30 experiments with two variants. How many versions of a page?', 'Two to the power of 30, about a billion.'],
      ['Why does the name of the experiment belong in the hash?', 'Otherwise the same people are in group B everywhere.'],
      ['The variant is in the HTML, but not in the cache key. What happens?', 'The first visitor decides what all others see. Half of them see the wrong one.'],
      ['Two experiments change the same button. What helps?', 'One layer: they share the places, and nobody is in both.'],
      ['100,000 people, split 52 to 48. What do you do with the result?', 'Nothing. First look for the cause.'],
      ['When is an exposure noted?', 'When the place was really visible, and once per page.'],
      ['30 experiments without any effect. How likely is at least one "winner"?', 'About 79 per cent.']
    ],
    takeaways: [
      'Calculated from visitor and experiment, not drawn by lot.',
      'One neutral page, places are filled in.',
      'The variant never in the HTML without being in the key.',
      'What gets in each other\'s way shares a layer.',
      'First the split, then the result.',
      'Only what was seen counts.',
      'With thirty experiments, one always wins.',
      'Every experiment has an end date.'
    ],
    related: ['mfe-ssr-versions-hydration-cache', 'mfe-independent-deploys-canaries', 'mfe-observability-team-attribution', 'mfe-cut-lcp-pdp', 'mfe-federated-nextjs-routing'],
    staff: [
      'After its date, an experiment turns the pipeline red.',
      'Two per cent of visitors get nothing new, for comparison.',
      'One list, one calculation, one format for all teams.',
      'Some things are decided and not tested.'
    ],
    sources: [
      ['Kohavi and others: Trustworthy Online Controlled Experiments', 'https://experimentguide.com/'],
      ['Microsoft Research: Diagnosing Sample Ratio Mismatch', 'https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/'],
      ['Google: Overlapping Experiment Infrastructure (layers)', 'https://research.google/pubs/overlapping-experiment-infrastructure-more-better-faster-experimentation/'],
      ['MDN: Vary, and what belongs in a cache key', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary'],
      ['MDN: Intersection Observer API', 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API'],
      ['Cloudflare: HTMLRewriter at the edge', 'https://developers.cloudflare.com/workers/runtime-apis/html-rewriter/'],
      ['React: hydrateRoot', 'https://react.dev/reference/react-dom/client/hydrateRoot']
    ],
    portal: {
      good: [
        'Assign by hash of visitor **plus experiment name** (without the name all experiments share the same groups). 30 flags in the cache key: 2^30 pages, 2.8 % hits in a simulation; one neutral page with places filled in at the edge: 99.8 %, no flicker. Variant in the HTML but not in the key poisons the cache: 50 % saw the wrong one.',
        'Conflicting tests share a **layer** (each visitor in one at most). Check the split first (SRM, p < 0.001 means broken). Note exposure only when visible. With no real effect: 5 % false winners, 25 % if you peek daily for 20 days, 79 % for at least one of 30.'
      ],
      code: { lang: 'js', tags: ['A/B testing', 'cache key', 'SRM', 'edge'], src: "function decide(visitor, page, experiments) {\n  const result = {};\n  for (const e of experiments) {\n    if (!e.on || !e.pages.includes(page)) continue;\n    const place = bucket(`${visitor}:layer:${e.layer}`);          // 0 ... 9999\n    if (place < e.from || place >= e.to) continue;                // not in it\n    result[e.id] = e.variants[bucket(`${visitor}:${e.id}`, e.variants.length)];\n  }\n  return result;\n}\n// edge: one kept page for all, only the marked places differ\nconst fill = (html, decisions, pieces) =>\n  html.replace(/<!--place:([\\w-]+)-->/g, (_, id) => pieces[id][decisions[id]] ?? pieces[id].usual);" }
    }
  });
})();
