(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the phone on the left, the clock and the files on the right.
  // o: t (time), warn, title, photo ('none'|'half'|'full'), text, button, beds, files [[name, status, colour]], note
  const fr = o => { const up = o.warn ? 44 : 0;
    return `${T(130, 20, 'Jonah\'s phone', 'd-dim d-mid')}<rect class="f-none" x="30" y="30" width="200" height="300" rx="16"/>
    ${o.warn ? B(42, 42, 176, 38, 'f-yellow', ['weather warning', s0]) : ''}${o.title ? T(42, 62 + up, 'Stonepass Hut', 'd-bold') : ''}
    ${o.photo === 'full' ? B(42, 74 + up, 176, 100, 'f-blue', ['photo of the hut', s0]) : o.photo === 'half' ? `<rect class="f-none d-dash" x="42" y="${74 + up}" width="176" height="100"/>` + B(42, 74 + up, 176, 46, 'f-blue', ['photo, arriving', s0]) : ''}
    ${o.text ? L(`M42 ${190 + up} H214 M42 ${204 + up} H214 M42 ${218 + up} H160`) + B(42, 232 + up, 130, 30, 'f-green', [o.button || 'Show free beds', s0]) : T(130, 180, 'blank screen', 'd-faint d-mid')}
    ${o.beds ? T(42, 278 + up, o.beds, s0) : ''}
    ${T(474, 20, o.t, 'd-title d-mid')}${o.files.map(([n, s, k], i) => B(260, 34 + i * 42, 190, 34, 'f-grey', [n, s0]) + B(458, 34 + i * 42, 250, 34, k, [s, s0])).join('')}
    ${B(260, 252, 448, 78, 'f-none', [o.note[0], 'd-text'], [o.note[1], S])}`; };
  const files = (a, b, c, d, e) => [['page (HTML)', ...a], ['style sheet', ...b], ['script, 300 KB', ...c], ['photo, 602 KB', ...d], ['font, 380 KB', ...e]];
  const no = ['not asked yet', 'f-none'], way = ['on the way', 'f-yellow'], ok = t => ['arrived at ' + t, 'f-green'];

  registerGuide('performance-basics', {
    schema: 2,
    id: 'performance-basics', track: 'web', order: 17, level: 'Easy',
    title: 'Web performance basics: what slow means and how to measure it',
    concepts: ['performance', 'vitals', 'lcp', 'measurement'],
    verified: '2026-12-24',
    goal: 'A mountain hut has a small website where walkers check whether there is a free bed. They check it on the path, with a weak signal. By the end of this guide you will be able to say what "slow" means in numbers, measure it in your browser, tell a test result from the experience of real visitors, find the usual causes, and set a limit that stops the page from growing heavy again.',
    question: ['Web performance basics: what slow means and how to measure it.'],
    ask: [
      'What does **"slow"** mean for a person, and which numbers measure it?',
      'What is the difference between **lab** data and **field** data?',
      'Why do teams look at the **75th percentile** and not at the average?',
      '**Where do you look first** when a page feels slow?'
    ],
    plain: 'People say that my website is slow. How do I find out what exactly is slow, for whom, and what to repair first?',
    expects: [
      'That you turn "slow" into **moments a person notices**: seeing, tapping, holding still.',
      'That you **measure before you change** anything.',
      'That you know the three **Core Web Vitals** and their limits.',
      'That you can show with an example why an **average** hides unhappy visitors.',
      'That you attack the **largest part** of the waiting first, and then keep it that way.'
    ],
    words: [
      ['Performance', 'How quickly and smoothly a page does what the visitor wants.'],
      ['Metric', 'A number that is measured in an agreed way, so that two results can be compared.'],
      ['Round trip', 'The time for a question to reach the server and for the start of the answer to come back.'],
      ['TTFB', 'Time to First Byte: how long until the first piece of the page arrives.'],
      ['FCP', 'First Contentful Paint: when the first text or picture appears.'],
      ['LCP', 'Largest Contentful Paint: when the largest picture or block of text in view has appeared.'],
      ['INP', 'Interaction to Next Paint: how long the page takes to show something after a tap or a key.'],
      ['CLS', 'Cumulative Layout Shift: a score for how much the content jumps around.'],
      ['Core Web Vitals', 'The three metrics LCP, INP and CLS, with limits published by Google.'],
      ['Lab data', 'Measurements from a test that you run yourself, under conditions that you choose.'],
      ['Field data', 'Measurements from the devices of real visitors.'],
      ['75th percentile (p75)', 'The value that three quarters of the visits are at or below.'],
      ['Main thread', 'The one worker in a tab that runs your scripts and also draws the page.'],
      ['Performance budget', 'A limit that a team agrees on, such as a weight in kilobytes, and checks automatically.']
    ],
    prereqs: [['page-load', 'how the browser turns an address into a page'], ['html-basics', 'pictures, width and height'], ['devtools', 'how to open the panels of the browser']],
    analogy: {
      title: 'calling the hut from the path',
      paras: [
        'You stand on the path and call the hut to ask for a bed. Three things can annoy you. It rings and rings before anybody says a word. Then you ask your question, and there is a long silence before the answer. And while you are writing down the price, the voice says "wait, I meant something else" and everything you noted is wrong.',
        'A slow page annoys in the same three ways: you see nothing for a long time, you tap and nothing happens, or the content jumps while you read. Each has its own number. And "our telephone works fine" says little if the person saying it sits next to the hut. To know how it is on the path, you have to **measure on the path**.'
      ]
    },
    figures: [
      {
        id: 'three', viewBox: '0 0 720 348', title: 'Three questions, three scales',
        desc: 'Three scales, each with a good, a middle and a poor zone. LCP: good up to 2.5 seconds, poor above 4; the hut page took 25.7 seconds before, far beyond the scale, and 2.3 after. INP: good up to 200 milliseconds, poor above 500; 420 before and at most 40 after. CLS: good up to 0.1, poor above 0.25; 0.15 before and 0 after.',
        caption: 'Green is **good**, yellow **needs improvement**, red is **poor**. The arrows show the hut page before and after its repair, in a test.',
        svg: (() => { const x = (v, max) => 40 + v / max * 640;
          const mark = (v, max, y, label, k, anchor = 'd-mid') => `${A(`M${x(v, max)} ${y - 8} V${y + 12}`, k)}${T(x(v, max), y - 14, label, (k === '-bad' ? 'd-bad ' : 'd-good ') + anchor)}`;
          return [['Do I see it? LCP, seconds', 6, 2.5, 4, 62, ['0', '2.5', '4', '6']], ['Does it answer? INP, milliseconds', 750, 200, 500, 180, ['0', '200', '500', '750']], ['Does it hold still? CLS, score', 0.375, 0.1, 0.25, 298, ['0', '0.1', '0.25', '']]].map(([name, max, a, b, y, ticks]) =>
            `${T(40, y - 40, name, 'd-bold')}${R(x(0, max), y + 14, x(a, max) - x(0, max), 18, 'f-green')}${R(x(a, max), y + 14, x(b, max) - x(a, max), 18, 'f-yellow')}${R(x(b, max), y + 14, x(max, max) - x(b, max), 18, 'f-red')}${[0, a, b, max].map((v, i) => T(x(v, max), y + 48, ticks[i], S + ' d-mid')).join('')}`).join('') +
          mark(2.3, 6, 62, 'after 2.3', '-good') + `${A('M620 62 H700', '-bad')}${T(690, 48, 'before: 25.7', 'd-bad d-end')}` + mark(420, 750, 180, 'before 420', '-bad') + mark(40, 750, 180, 'after: 40 or less', '-good', '') + mark(0.15, 0.375, 298, 'before 0.15', '-bad') + mark(0, 0.375, 298, 'after 0', '-good', ''); })()
      },
      {
        id: 'water', viewBox: '0 0 720 404', title: 'The load before and after, drawn to one scale',
        desc: 'A waterfall from 0 to 29 seconds. Before: the page arrives at 1.5 seconds, the style sheet at 2.8, the script of 300 KB at 14.2, the photo at 25.7. The font is asked for only at 14.5 and arrives at 27.9, the warning at 28.2. The first paint is at 14.5 and the LCP at 25.7. After, on the same scale: page at 0.3, style sheet 0.7, script 1.9, photo and LCP at 2.3 seconds.',
        caption: 'Same scale for both. Before, the screen stayed blank until **14.5 s**, waiting for the script.',
        svg: (() => { const x = t => 110 + t * 20;
          const row = (name, a, b, y, k) => `${T(12, y + 14, name, s0)}<rect class="${k}" x="${x(a)}" y="${y}" width="${(b - a) * 20}" height="18" rx="3"/>`;
          return `${T(12, 20, 'before', 'd-bold')}${row('page', 0, 1.5, 32, 'f-grey')}${row('style', 1.5, 2.8, 56, 'f-purple')}${row('script', 1.5, 14.2, 80, 'f-orange')}${row('photo', 1.5, 25.7, 104, 'f-blue')}${row('font', 14.5, 27.9, 128, 'f-pink')}${row('warning', 27.9, 28.2, 152, 'f-yellow')}
            ${L(`M${x(14.5)} 26 V176`, ' d-dash')}${T(x(14.5), 20, 'first paint 14.5 s', 'd-bad d-mid')}${L(`M${x(25.7)} 26 V176`, ' d-dash')}${T(x(25.7), 20, 'LCP 25.7 s', 'd-bad d-mid')}${L('M12 190 H708')}
            ${T(12, 214, 'after', 'd-bold')}${row('page', 0, 0.3, 226, 'f-grey')}${row('style', 0.3, 0.7, 250, 'f-purple')}${row('script', 0.3, 1.9, 274, 'f-orange')}${row('photo', 0.3, 2.3, 298, 'f-blue')}${L(`M${x(2.3)} 220 V322`, ' d-dash')}${T(x(2.3) + 8, 240, 'LCP 2.3 s', 'd-good')}
            ${L(`M${x(0)} 350 H${x(29)}`)}${[0, 5, 10, 15, 20, 25].map(t => L(`M${x(t)} 350 V356`) + T(x(t), 374, String(t), S + ' d-mid')).join('')}${T(x(12.5), 396, 'seconds', 'd-dim d-mid')}`; })()
      },
      {
        id: 'p75', viewBox: '0 0 720 236', title: 'Twelve visits on one line',
        desc: 'Twelve dots on a time axis from 0 to 6 seconds. Eight are between 0.8 and 1.2 seconds, the visits from the valley. Four are between 4.4 and 5.6 seconds, the visits from the mountain. The median is at 1.1, the average at 2.33, the good limit at 2.5 and the 75th percentile at 4.4.',
        caption: 'The average is just **inside** the limit, although one visitor in three waited more than **four seconds**.',
        svg: (() => { const x = v => 40 + v * 105, seen = {};
          return `${[0.8, 0.9, 0.9, 1.0, 1.0, 1.1, 1.1, 1.2, 4.4, 4.8, 5.2, 5.6].map(v => { const n = seen[v] = (seen[v] || 0) + 1; return `<circle class="${v < 2 ? 'f-green' : 'f-red'}" cx="${x(v)}" cy="${170 - (n - 1) * 17}" r="7"/>`; }).join('')}
            ${L(`M${x(0)} 184 H${x(6)}`)}${[0, 1, 2, 3, 4, 5, 6].map(v => L(`M${x(v)} 184 V190`) + T(x(v), 208, v + ' s', S + ' d-mid')).join('')}
            ${L(`M${x(1.1)} 50 V140`, ' d-dash')}${T(x(1.1), 42, 'median 1.1', 'd-text d-mid')}${L(`M${x(2.33)} 84 V184`, ' d-dash')}${T(x(2.33) - 6, 76, 'average 2.33', 'd-warn d-end')}${L(`M${x(2.5)} 84 V184`, ' d-dash')}${T(x(2.5) + 6, 76, 'good limit 2.5', 'd-good')}${L(`M${x(4.4)} 50 V158`, ' d-dash')}${T(x(4.4), 42, 'p75 4.4', 'd-bad d-mid')}
            ${T(x(1), 230, 'valley', 'd-dim d-mid')}${T(x(5), 230, 'mountain', 'd-dim d-mid')}`; })()
      },
      {
        id: 'shift', viewBox: '0 0 720 292', title: 'A late box pushes everything down',
        desc: 'Two phone screens. On the first, the title, the photo, some text and the button are in view. On the second, a weather warning has been inserted at the top, and the title, photo, text and button have all moved down by the height of the warning.',
        caption: 'The score for this jump on the hut page was **0.15**. With the warning in the page from the start it was 0.',
        svg: [['before the warning', 40, 0], ['after it has arrived', 450, 62]].map(([h, x, d]) => `${T(x + 115, 20, h, 'd-dim d-mid')}<rect class="f-none" x="${x}" y="32" width="230" height="252" rx="16"/>${d ? B(x + 14, 44, 202, 52, 'f-yellow', ['weather warning', s0]) : ''}${B(x + 14, 46 + d, 202, 24, 'f-none', ['Stonepass Hut', 'd-bold d-small'])}${B(x + 14, 76 + d, 202, 70, 'f-blue', ['photo', s0])}${L(`M${x + 14} ${162 + d} H${x + 216} M${x + 14} ${176 + d} H${x + 180}`)}${B(x + 14, 188 + d, 130, 28, 'f-green', ['Show free beds', s0])}`).join('') + A('M300 100 L420 162', '-bad') + T(360, 112, 'all of it', 'd-bad d-mid') + T(360, 180, 'moves down', 'd-bad d-mid')
      },
      {
        id: 'budget', viewBox: '0 0 720 290', title: 'Weight against the budget, drawn to scale',
        desc: 'For script, photo, font and total, a bar for before, a bar for after and a mark for the budget. Script: 300 KB before, 30 after, budget 50. Photo: 602, 50, budget 80. Font: 380, 0, budget 40. Total: 1,297, 81, budget 150.',
        caption: 'The dashed mark is the **budget**. Before, every bar went far past it.',
        svg: [['script', 300, 30, 50], ['photo', 602, 50, 80], ['font', 380, 0, 40], ['total', 1297, 81, 150]].map(([n, a, b, m], i) => { const y = 14 + i * 68, w = v => v * 0.38; return `${T(12, y + 30, n, 'd-bold')}<rect class="f-red" x="90" y="${y}" width="${w(a)}" height="22" rx="3"/>${T(98 + w(a), y + 16, a.toLocaleString('en-GB') + ' KB', s0)}<rect class="f-green" x="90" y="${y + 28}" width="${Math.max(1, w(b))}" height="22"/>${T(Math.max(98 + w(b), 98 + w(m)), y + 44, b + ' KB after, budget ' + m, s0)}${L(`M${90 + w(m)} ${y - 4} V${y + 56}`, ' d-dash')}`; }).join('')
      }
    ],
    steppers: [{
      id: 'path', viewBox: '0 0 720 338', title: 'The slow page on Jonah\'s phone',
      desc: 'Seven frames of the hut page on a slow connection. At 0 seconds the screen is blank and the page is asked for. At 1.5 seconds the HTML arrives. At 2.8 the style sheet is there and the screen is still blank because of the script. At 14.5 the first text appears and the font is asked for. At 25.7 the photo is complete. At 28.2 a weather warning appears on top and everything jumps down. Then a tap on the button takes 420 milliseconds to show an answer.',
      svg: `<g class="step-frame" data-caption="Step 1: Jonah taps the link on the path. His phone asks the server for the page. There is nothing to see yet.">${fr({ t: '0 s', files: files(way, no, no, no, no), note: ['The request is on its way', 'the server builds the page from its database'] })}</g>
        <g class="step-frame" data-caption="Step 2: after 1.5 seconds the HTML arrives. The server needed that long to answer. In the HTML the browser finds the style sheet, the script and the photo, and asks for all three.">${fr({ t: '1.5 s', files: files(ok('1.5 s'), way, way, way, no), note: ['TTFB: 1.5 s', 'three files now share one weak line'] })}</g>
        <g class="step-frame" data-caption="Step 3: the style sheet is there after 2.8 seconds. The screen stays blank. The script stands in the head without defer, so the browser may not show what comes after it until the script has arrived and run.">${fr({ t: '2.8 s', files: files(ok('1.5 s'), ok('2.8 s'), way, way, no), note: ['Still blank', 'the browser is waiting for the script'] })}</g>
        <g class="step-frame" data-caption="Step 4: at 14.5 seconds the title and text appear. That is the first contentful paint. The photo is still arriving, and only now does the browser learn that it needs the font, so it asks for it.">${fr({ t: '14.5 s', title: 1, photo: 'half', text: 1, files: files(ok('1.5 s'), ok('2.8 s'), ok('14.2 s'), way, way), note: ['FCP: 14.5 s', 'many people would have given up'] })}</g>
        <g class="step-frame" data-caption="Step 5: the photo is complete at 25.7 seconds. It is the largest thing on the screen, so this is the LCP. The limit for good is 2.5 seconds.">${fr({ t: '25.7 s', title: 1, photo: 'full', text: 1, files: files(ok('1.5 s'), ok('2.8 s'), ok('14.2 s'), ok('25.7 s'), way), note: ['LCP: 25.7 s', 'ten times the limit for good'] })}</g>
        <g class="step-frame" data-caption="Step 6: at 27.9 seconds the font arrives and the letters change shape. At 28.2 the script adds a weather warning at the top, and everything jumps down. That jump gives a CLS of 0.15.">${fr({ t: '28.2 s', warn: 1, title: 1, photo: 'full', text: 1, files: files(ok('1.5 s'), ok('2.8 s'), ok('14.2 s'), ok('25.7 s'), ok('27.9 s')), note: ['CLS: 0.15', 'the button has moved under his finger'] })}</g>
        <g class="step-frame" data-caption="Step 7: Jonah taps Show free beds. The handler works for 400 milliseconds before anything can be drawn, so the answer appears after about 420 milliseconds. That is the INP of this visit.">${fr({ t: 'a tap', warn: 1, title: 1, photo: 'full', text: 1, beds: 'Dormitory: 6 beds ...', files: files(ok('1.5 s'), ok('2.8 s'), ok('14.2 s'), ok('25.7 s'), ok('27.9 s')), note: ['INP: 420 ms', 'the main thread was busy in the handler'] })}</g>`
    }],
    bigPicture: [
      '"The site is slow" is a complaint, not a measurement. It can mean that nothing appears, that a tap does nothing, or that things jump around. Each has another cause and another repair, so the first job is to find out **which one**, for **whom**.',
      'Follow Jonah, a walker on his way to a mountain hut, through one slow visit. Every number in it was measured with a test copy of the hut\'s page.',
      { stepper: 'path' },
      { figure: 'three' }
    ],
    stepsIntro: [
      'The website belongs to Stonepass Hut, high in the mountains. Resi, the warden, hears from walkers that the page for free beds "never loads". The page has a title, a large photo, a short text and a button that shows the free beds.',
      'The test copy was loaded in Chrome 159 at the size of a phone. The connection was slowed to **50 KB per second** with a round trip of 300 ms, and the server was made to take 1.5 s. The processor was not slowed. Its photo, script and texts are stand-ins made for the test. KB here means 1,000 bytes.'
    ],
    steps: [
      {
        title: 'ask what the person is waiting for',
        body: [
          'Old tools reported when the page had "finished loading". A person does not care. Jonah cares about three moments, and the three **Core Web Vitals** measure them.',
          { table: { title: 'The three Core Web Vitals', head: ['Metric', 'Question', 'Good', 'Poor'], rows: [['**LCP**', 'Can I see the main thing?', '2.5 s or less', 'more than 4 s'], ['**INP**', 'Does it react when I tap?', '200 ms or less', 'more than 500 ms'], ['**CLS**', 'Does it hold still?', '0.1 or less', 'more than 0.25']], note: 'Between the two limits the value "needs improvement". The limits are judged at the 75th percentile of visits, explained in step 3.' } },
          'LCP is about loading. INP and CLS are watched during the **whole visit**: a tap after five minutes counts too.',
          'CLS has no unit. It combines how much of the screen moved with how far it moved. A jump right after your own tap, such as a menu opening, does not count.',
          { callout: { kind: 'version', paras: ['As of December 2026, Chrome, Edge, Firefox and Safari can report LCP and interaction times (Safari since version 26.2), but only Chrome and Edge report layout shifts. A missing value means "not measured", not "good".'] } },
          'Two more numbers help to explain LCP. **TTFB** says when the first piece of the page arrived, with 0.8 s or less as a rough guide for good. **FCP** says when anything appeared at all, good up to 1.8 s.'
        ]
      },
      {
        title: 'measure in the lab and in the field',
        body: [
          'A **lab** test is one that you run yourself: on your computer, or on a test machine, with conditions that you choose. Chrome DevTools and Lighthouse are lab tools. They can slow down the network and the processor, give you a detailed trace, and can be repeated after each change.',
          '**Field** data comes from the visitors: their phones, their signal, their taps. You collect it with a small script, such as the `web-vitals` library, or you look at the Chrome User Experience Report (CrUX), public data from Chrome users who share usage statistics. CrUX covers the last 28 days, and only sites with enough visitors.',
          { table: { title: 'Which one for which question?', head: ['Question', 'Lab', 'Field'], rows: [['Is it slow for real people?', 'no', 'yes'], ['Why is it slow?', 'yes, in detail', 'only hints'], ['Did my change help, before release?', 'yes', 'no'], ['What happens when people tap?', 'only if the test taps', 'yes']] } },
          'The two often disagree, and neither is lying. Resi tests from the valley with good signal and an already filled cache, and everything is instant. Jonah is on the path. **Start with the field to learn what hurts, then use the lab to learn why.**'
        ]
      },
      {
        title: 'read the 75th percentile, not the average',
        body: [
          'Every visit gives its own value, and you need one number to judge the page. Suppose the repaired page has twelve visits in a week. These values are invented to show the method.',
          'Eight come from the valley: 0.8, 0.9, 0.9, 1.0, 1.0, 1.1, 1.1 and 1.2 seconds. Four come from the mountain, where the signal is even weaker than in the test: 4.4, 4.8, 5.2 and 5.6 seconds.',
          'The **average** adds all twelve, 28.0 seconds, and divides by 12: **2.33 s**. That is below 2.5, so the page looks fine. Yet not one visit took about 2.33 seconds, and a third of the people waited more than four.',
          { figure: 'p75' },
          'The **75th percentile** puts the values in order and asks: below which value are three quarters of the visits? Three quarters of 12 is 9, so take the 9th value: **4.4 s**. That is in the poor zone. Tools differ a little in how they calculate between two values, but not in what they tell you here.',
          'The average moves a lot when a few visits are very slow, and hides a slow group behind many fast ones. The p75 makes one plain promise: at least three of four visits were this good or better. Look at phones and computers separately, and at each important page on its own.'
        ]
      },
      {
        title: 'see the parts of loading',
        body: [
          'Loading is a chain. First the phone finds the server and opens a connection. Then it asks for the page and waits. Then it reads the HTML, and fetches the style sheet, the scripts, the pictures and the fonts. The guide `web/page-load` follows this chain link by link.',
          { figure: 'water' },
          'A diagram like this is called a **waterfall**, and the Network panel of DevTools draws one for you. Read it from the left and ask at each gap: what was the browser waiting for?',
          'The hut page has three answers. Until 1.5 s it waits for the server. Until 14.5 s it waits for a script before it may show anything. Until 25.7 s it waits for a large photo, which shares the line with the script. The largest part is where a repair pays most. The guide `react/core-web-vitals-lcp-inp-cls` shows how to split LCP into exact parts.'
        ]
      },
      {
        title: 'know the four usual causes',
        body: [
          { h3: 'Pictures that are far too large' },
          'The photo had 2,400 pixels of width and 602 KB, and the phone showed it about 360 wide. A file of 780 pixels, enough for a sharp picture on that screen, has 50 KB. Give the picture `width` and `height`, and do not lazy-load the main one.',
          { h3: 'Much JavaScript' },
          'A script costs twice: the download, and then the work on the **main thread**, which cannot draw or react while it is busy. Send less, add `defer` so that the page is not held back, and in a handler show a first answer before the long work. A task longer than 50 ms is called a long task.',
          { h3: 'Fonts that arrive late' },
          'The browser asks for a font only when some text needs it. Until then it shows a substitute or nothing, depending on `font-display`, and the text may move when the font arrives. A system font costs nothing. If you need your own, make it small and preload it.',
          { h3: 'A slow server' },
          'Nothing can start before the HTML. If the server builds the same page again for every visitor, keep a ready copy (a cache), and place copies near your visitors.',
          'One more source of trouble is not about speed: content that arrives late and has no reserved place.',
          { figure: 'shift' }
        ]
      },
      {
        title: 'look in this order',
        body: [
          'When somebody says "it is slow", work through these questions. Each one narrows the next.',
          { ordered: ['**Who and where?** Which page, phone or computer, which signal. Look at field data if there is any.', '**Which number is bad?** LCP, INP or CLS. Do not repair what is already good.', '**Reproduce it.** In DevTools, slow the network in the Network panel and the processor in the Performance panel, and load the page again.', '**Find the largest part.** A waterfall for loading, a Performance recording for taps.', '**Change one thing and measure again**, several times. Keep the change only if the number moved.'] },
          'For the hut, the repair was: a ready copy of the page on the server (in the test, a wait of 0.1 s), a small photo, a smaller script with `defer`, no web font, the warning in the HTML, and no long work left in the tap. In the same test, LCP went from 25.7 s to **2.3 s**, CLS from 0.15 to **0**, and INP from 420 ms to **40 ms or less**.',
          { table: { title: 'The test results', head: ['', 'Before', 'After'], rows: [['Weight', '1,297 KB', '81 KB'], ['TTFB', '1.5 s', '0.3 s'], ['FCP', '14.5 s', '0.7 s'], ['LCP', '25.7 s', '2.3 s'], ['CLS', '0.15', '0'], ['INP', '420 ms', '40 ms or less']] } }
        ]
      },
      {
        title: 'keep it fast with a budget',
        body: [
          'A page rarely becomes slow in one day. It grows: a new picture, a map, a tracking script. A **performance budget** is a limit that the team agrees on **before** that happens, and a check that runs on every change.',
          { figure: 'budget' },
          'Start with things that do not vary between runs, such as the weight of the files. You can add timing limits from a lab tool later, with some room, because times differ from run to run.',
          'Set the budget from what your visitors have. At 50 KB per second, 150 KB take 3 seconds of pure download. When the check fails, the team has a choice to make: save weight elsewhere, or raise the budget on purpose. The guide `react/lighthouse-ci-pipeline` shows how to run such checks on every pull request.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What the lab test left out' },
      'The test slowed the connection, but it did not add the time to set up a secure connection, and it did not slow the processor. A real old phone on the path would be slower. That is one more reason to compare with field data.'
    ],
    staffIntro: 'A staff-level answer adds four points: ask which visit matters, tie numbers to what people came for, make somebody own each number, and think beyond the first load.',
    staffPoints: [
      { title: 'Choose the visit you design for', body: [
        'Averages of the whole site hide the walker. Pick the journey that matters, here checking a bed on the path, and measure that page on the kind of phone and signal it is used with.',
        { callout: { kind: 'staff', paras: ['I ask first: "Who waits, for what, on which device?" A team that cannot answer tends to make the start page fast, because it is the one they look at.'] } }
      ] },
      { title: 'Connect the number with the purpose', body: [
        '"LCP is 4.4 s" convinces few people. "One walker in three waits more than four seconds to learn whether there is a bed" does. Follow the metric together with something the owner cares about, such as completed checks or phone calls to the hut.',
        'Be careful with claims of cause. Visitors with weak signal may behave differently for other reasons.'
      ] },
      { title: 'Every number needs an owner', body: [
        'Decide who looks at the field values, how often, and what happens when a limit is passed. Watch the value per page and per release, so that a change can be traced.',
        'With few visitors, a p75 jumps from week to week. Say how many visits are behind a number before anybody acts on it.'
      ] },
      { title: 'The next visit and the missing signal', body: [
        'Walkers come back. Good cache headers let the phone keep the photo and the script, so that only the list of beds must be fetched.',
        'And sometimes there is no signal at all. Showing the last known list with its time, or the telephone number of the hut, may help more than saving another 10 KB.'
      ] }
    ],
    walks: [
      { label: 'hut.html: the repaired page', lang: 'html',
        code: `<!doctype html>
<!-- hut.html: the repaired page of Stonepass Hut -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Stonepass Hut</title>
  <link rel="stylesheet" href="style.css">
  <script src="app.js" defer></script>
</head>
<body>
  <p class="warning">Weather warning: fresh snow above 2,000 m. Allow one extra hour.</p>
  <h1>Stonepass Hut</h1>
  <img src="hut.jpg" alt="The hut below the pass"
       width="780" height="520" fetchpriority="high">
  <p>Check the free beds before you walk up.</p>
  <button>Show free beds</button>
  <ul></ul>
</body>
</html>`,
        notes: [
          'The warning is written into the HTML by the server, so it has its place from the first paint. Nothing is pushed away later.',
          '`defer` lets the browser read and show the page while the script downloads. The script runs when the HTML has been read.',
          '`width` and `height` reserve the space for the photo, and `fetchpriority="high"` says that it matters more than other pictures. In CSS, `max-width: 100%; height: auto` makes it fit the screen.',
          'There is no web font. The text uses a font that the phone already has. The text here is a little shorter than in the test copy.'
        ] },
      { label: 'vitals.js: measure in your own console', lang: 'js',
        code: `// vitals.js: paste into the console of the page you are checking
new PerformanceObserver(list => {
  const last = list.getEntries().at(-1);
  console.log('LCP', (last.startTime / 1000).toFixed(1), 's', last.element?.tagName);
}).observe({ type: 'largest-contentful-paint', buffered: true });

let shift = 0;
new PerformanceObserver(list => {
  for (const e of list.getEntries()) if (!e.hadRecentInput) shift += e.value;
  console.log('layout shift so far', shift.toFixed(2));
}).observe({ type: 'layout-shift', buffered: true });

let worst = 0;
new PerformanceObserver(list => {
  for (const e of list.getEntries()) if (e.interactionId && e.duration > worst) {
    worst = e.duration;
    console.log('slowest tap or key so far', worst, 'ms');
  }
}).observe({ type: 'event', durationThreshold: 16 });`,
        notes: [
          'On the slow hut page it printed `LCP 25.7 s IMG`, a shift of `0.15`, and after the tap 424 ms.',
          '`buffered: true` also delivers what happened before you pasted the code. For taps, paste first and then tap.',
          'This is a rough version. The real CLS and INP follow more rules, so use the `web-vitals` library for data you collect. Try it in Chrome: not every browser reports all of these.'
        ] },
      { label: 'beds.js: answer first, then work', lang: 'js',
        code: `// beds.js: two ways to handle the tap
const busy = ms => { const end = performance.now() + ms; while (performance.now() < end) {} };
const list = () => document.querySelector('ul');
const prepareBeds = () => { busy(400); return 'Dormitory: 6 beds. Small room: 2 beds.'; };

function slowClick() {
  list().textContent = prepareBeds();
}

async function fastClick() {
  list().textContent = 'Checking...';
  await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve)));
  list().textContent = prepareBeds();
}`,
        notes: [
          '`busy` stands for 400 ms of real work, so that you can feel it.',
          '`slowClick` changes the page only after the work. In the test the tap took about 420 ms.',
          '`fastClick` writes "Checking...", waits until the browser has had a chance to draw, and then works. The measured time fell to about 30 ms.',
          'The page is still busy for 400 ms afterwards. Answering first helps the person, but less work is the better repair.'
        ] },
      { label: 'p75.js: one number for many visits', lang: 'js',
        code: `// p75.js: one number for many visits (run with: node p75.js)
const lcp = [0.8, 0.9, 0.9, 1.0, 1.0, 1.1, 1.1, 1.2,   // in the valley
             4.4, 4.8, 5.2, 5.6];                       // on the mountain

function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(p * sorted.length / 100) - 1];  // nearest rank
}

const average = lcp.reduce((sum, v) => sum + v, 0) / lcp.length;
console.log('average', average.toFixed(2), 's');
console.log('median ', percentile(lcp, 50), 's');
console.log('p75    ', percentile(lcp, 75), 's');`,
        notes: [
          'It prints `average 2.33 s`, `median 1.1 s` and `p75 4.4 s`.',
          '`sort((a, b) => a - b)` is needed. Without it, JavaScript sorts numbers as text.',
          'The median is the 50th percentile, the middle of the list. It describes the typical visit and says nothing about the slow third.'
        ] },
      { label: 'budget.mjs: a check that can fail', lang: 'js',
        code: `// budget.mjs: fails when the page gets too heavy (node budget.mjs fast)
import { readdirSync, statSync } from 'node:fs';

const folder = process.argv[2];
const budget = { '.js': 50, '.jpg': 80, '.ttf': 40, total: 150 };   // KB
const size = { '.js': 0, '.jpg': 0, '.ttf': 0, total: 0 };

for (const name of readdirSync(folder)) {
  const kb = statSync(\`\${folder}/\${name}\`).size / 1000;
  const type = name.slice(name.lastIndexOf('.'));
  if (type in size) size[type] += kb;
  size.total += kb;
}

for (const [key, limit] of Object.entries(budget)) {
  const over = size[key] > limit;
  console.log(\`\${over ? 'FAIL' : 'ok  '} \${key.padEnd(6)} \${Math.round(size[key])} KB of \${limit} KB\`);
  if (over) process.exitCode = 1;
}`,
        notes: [
          'Run on the folder of the old page it prints four lines with `FAIL` (300, 602, 380 and 1,297 KB). On the new one it prints four with `ok` (30, 50, 0 and 81 KB).',
          '`process.exitCode = 1` makes the run count as failed, which is what stops a merge in CI.',
          'It counts file sizes on disk. A server usually compresses text files, so a real check should measure what is sent.'
        ] }
    ],
    demos: [
      {
        title: 'How long just to carry the weight?',
        intro: 'Choose the parts of the page and the signal.',
        markup: `<div class="demo-controls"><label>Photo <select class="pw-photo"><option value="602">602 KB</option><option value="50">50 KB</option></select></label><label>Script <select class="pw-js"><option value="300">300 KB</option><option value="30">30 KB</option></select></label><label>Web font <select class="pw-font"><option value="380">380 KB</option><option value="0">none</option></select></label><label>Page and style sheet <select class="pw-rest"><option value="15">15 KB</option><option value="1">1 KB</option></select></label><label>Signal <select class="pw-speed"><option value="50">weak: 50 KB per second</option><option value="200">fair: 200 KB per second</option><option value="1000">good: 1,000 KB per second</option></select></label></div>
          <div class="demo-stage"><div class="pw-bar"><span class="pw-fill"></span></div></div><p class="demo-readout pw-read" aria-live="polite"></p>`,
        css: '.pw-bar{height:18px;border:1px solid #64748b;border-radius:9px;overflow:hidden}.pw-fill{display:block;height:100%;background:#60a5fa}:root[data-theme="light"] .pw-fill{background:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), v = s => Number($(s).value), n = x => x.toLocaleString('en-GB', { maximumFractionDigits: 1 });
          function show() {
            const kb = v('.pw-photo') + v('.pw-js') + v('.pw-font') + v('.pw-rest'), sec = kb / v('.pw-speed');
            $('.pw-fill').style.width = Math.max(1, kb / 1297 * 100) + '%';
            G.put($('.pw-read'), n(Math.round(kb)) + ' KB: about ' + n(sec) + ' seconds of downloading. The bar compares the weight with the heaviest choice.');
          }
          ['.pw-photo', '.pw-js', '.pw-font', '.pw-rest', '.pw-speed'].forEach(s => $(s).addEventListener('change', show)); show();
        },
        read: 'This is a division, weight by speed. The first choices add up to the old hut page, 1,297 KB, and the other sizes to the new one, 81 KB. It is not the LCP: round trips, the server and the order of the files come on top or overlap.'
      },
      {
        title: 'Average against 75th percentile',
        intro: 'There are always twelve visits. Choose how many come from the mountain.',
        markup: `<div class="demo-controls"><label>Visits from the mountain <select class="pp-n"><option value="0">0</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4" selected>4</option><option value="5">5</option><option value="6">6</option></select></label></div>
          <div class="demo-stage"><p class="pp-list"></p></div><p class="demo-readout pp-read" aria-live="polite"></p>`,
        css: '.pp-list{margin:0;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s), valley = [0.8, 0.9, 0.9, 1.0, 1.0, 1.1, 1.1, 1.2, 1.2, 1.3, 1.3, 1.4], hill = [4.4, 4.8, 5.2, 5.6, 5.8, 6.0];
          const judge = x => x <= 2.5 ? 'good' : x <= 4 ? 'needs improvement' : 'poor';
          function show() {
            const k = Number($('.pp-n').value), all = valley.slice(0, 12 - k).concat(hill.slice(0, k)).sort((a, b) => a - b);
            const avg = all.reduce((s, x) => s + x, 0) / 12, p75 = all[8];
            G.put($('.pp-list'), 'Twelve visits in seconds: ' + all.map(x => x.toFixed(1)).join(', '));
            G.put($('.pp-read'), 'Average ' + avg.toFixed(2) + ' s (' + judge(Math.round(avg * 100) / 100) + '). 75th percentile ' + p75.toFixed(1) + ' s (' + judge(p75) + ').');
          }
          $('.pp-n').addEventListener('change', show); show();
        },
        read: 'The 75th percentile is the 9th of the twelve sorted values. It stays low while at most three visits are slow, and jumps as soon as a fourth one is. The average creeps up a little with each.'
      }
    ],
    mistakes: [
      { wrong: 'It is fast on my computer, so it is fast.', right: 'You have good hardware, good signal and a filled cache. Check the field, or at least slow the test down.' },
      { wrong: 'The average load time is fine.', right: 'An average hides a slow group. Look at the 75th percentile, per page and per kind of device.' },
      { wrong: 'The Lighthouse score is 100, so users are happy.', right: 'A lab run is one visit under chosen conditions, and it does not tap. Compare with field data.' },
      { wrong: 'I add loading="lazy" to every picture.', right: 'Not to the main one in view. Lazy loading there delays the LCP.' },
      { wrong: 'The page weighs little, so it cannot be slow to react.', right: 'A small script can still block the main thread for a long time. INP is about work, not only weight.' },
      { wrong: 'I optimise everything at once.', right: 'Then you do not know what helped. Start with the largest part and measure after each change.' },
      { wrong: 'We made it fast, the job is done.', right: 'Without a budget and someone watching, the weight comes back.' }
    ],
    say: [
      'Slow means different things to a person: the main content appears late, the page does not react, or it jumps. The Core Web Vitals measure these: LCP with a good limit of 2.5 seconds, INP with 200 milliseconds and CLS with 0.1.',
      'Field data from real visitors tells me whether there is a problem, and I read it at the 75th percentile per page and device, because an average hides slow groups. Lab tools tell me why, and let me check a change before release.',
      'First I find which number is bad and for whom, reproduce it with a slowed network and processor, and look for the largest part: server, render-blocking files, a large picture, or script work.',
      'Then I change one thing, measure again, and protect the result with a budget in CI and monitoring in the field.'
    ],
    follow: [
      ['Why the 75th percentile and not the 95th?', 'The 75th covers most visits and is stable enough with moderate traffic. The 95th is closer to the worst cases and jumps more. For an important journey I would watch both.'],
      ['What happened to FID?', 'First Input Delay measured only the waiting time before the first interaction was handled. INP replaced it in March 2024, because it covers the whole visit, and each interaction until the screen is drawn again.'],
      ['Can I measure INP in Lighthouse?', 'A normal Lighthouse page load has no interaction, so it reports Total Blocking Time as a hint. To see INP in the lab, interact with the page in the DevTools Performance panel.'],
      ['Is a single-page app measured differently?', 'The classic LCP belongs to loading a document. When the app changes views without a new document, measure those changes yourself. Browsers have begun to add support for this, so check the present state.'],
      ['What would you do first with no field data at all?', 'Add the collection, because it takes little work. Meanwhile I would test the most important page on a slowed connection and a mid-range phone.']
    ],
    quiz: [
      ['A page shows its main photo after 3.1 seconds at the 75th percentile. How is its LCP rated?', 'Needs improvement. Good ends at 2.5 s and poor starts above 4 s.'],
      ['Eight visits: 1, 1, 1, 1, 1, 1, 5 and 5 seconds. What is the 75th percentile, nearest rank?', 'Three quarters of 8 is 6, and the 6th value is 1 s. Only a quarter is slow. One more slow visit instead of a fast one would move it to 5 s.'],
      ['The first photo of a page has `loading="lazy"`. Which number suffers, and why?', 'LCP. The browser waits until it knows that the picture is in view before it asks for the file.'],
      ['A button does nothing visible for 700 ms after a tap. Which number, and what is a first step?', 'INP, rated poor. Show a first answer at once, then reduce or split the work.'],
      ['A banner loads two seconds late and pushes the text down. How do you repair it?', 'Put it into the HTML from the server, or reserve its space with a box of fixed minimum height. That repairs CLS.'],
      ['Lighthouse on your laptop says LCP 1.2 s. CrUX says 4.6 s at the 75th percentile. Which do you believe?', 'The field value describes your visitors. Then make the lab test more like them, and find out why.'],
      ['At 50 KB per second, how long does it take only to download a page of 400 KB?', '8 seconds, before counting round trips and server time.']
    ],
    takeaways: [
      'Split "slow" into seeing, reacting and holding still.',
      'Good is LCP 2.5 s, INP 200 ms and CLS 0.1 or less.',
      'Field data says whether people suffer. Lab data says why.',
      'Judge at the 75th percentile, per page and device, not by the average.',
      'Read the waterfall and repair the largest part first.',
      'The usual causes are large pictures, much JavaScript, late fonts and a slow server.',
      'Reserve space for everything that arrives late.',
      'Agree on a budget and check it on every change.'
    ],
    related: ['core-web-vitals-lcp-inp-cls', 'page-load', 'lighthouse-ci-pipeline', 'lcp-38s-nextjs-pdp', 'cls-regression-nextjs-catalog'],
    staff: [
      'Decide which journey on which device matters, and measure that.',
      'Report the number together with what the person was trying to do.',
      'Give each field number an owner and say how many visits stand behind it.',
      'Think about the second visit and about no signal at all.'
    ],
    sources: [
      ['web.dev: Web Vitals', 'https://web.dev/articles/vitals'],
      ['web.dev: Largest Contentful Paint', 'https://web.dev/articles/lcp'],
      ['web.dev: Interaction to Next Paint', 'https://web.dev/articles/inp'],
      ['web.dev: Cumulative Layout Shift', 'https://web.dev/articles/cls'],
      ['web.dev: Time to First Byte', 'https://web.dev/articles/ttfb'],
      ['web.dev: Lab and field data differences', 'https://web.dev/articles/lab-and-field-data-differences'],
      ['web.dev: Performance budgets 101', 'https://web.dev/articles/performance-budgets-101'],
      ['Chrome for Developers: CrUX methodology', 'https://developer.chrome.com/docs/crux/methodology']
    ],
    portal: {
      good: [
        'LCP, INP and CLS say whether people can see, use and read the page. Good is 2.5 s, 200 ms and 0.1 or less, at the 75th percentile of real visits.',
        'Field data finds the problem, lab tools explain it. Repair the largest part first and keep it with a budget.'
      ],
      code: { lang: 'html', tags: ['performance', 'vitals', 'lcp', 'measurement'], src: '<script src="app.js" defer></script>\n<p class="warning">Sent with the page, so nothing jumps.</p>\n<img src="hut.jpg" alt="The hut below the pass"\n     width="780" height="520" fetchpriority="high">' }
    }
  });
})();
