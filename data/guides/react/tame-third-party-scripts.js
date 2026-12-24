(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const TAGS = [['old campaigns', 150], ['chat', 700], ['recording', 600], ['test tool', 350], ['ad pixels', 450], ['statistics', 150]];
  // One stepper frame: six tags as bars. v holds the time that is left, hot is the row of this step.
  const fr = (v, hot, note, k = 'd-dim') => {
    const sum = v.reduce((a, b) => a + b, 0);
    return TAGS.map(([n, full], i) => `${T(12, 29 + i * 30, n, i === hot ? 'd-warn d-bold' : 'd-dim')}<rect class="f-none" x="130" y="${12 + i * 30}" width="${full * 0.36}" height="24" rx="4"/>${v[i] ? `<rect class="${i === hot ? 'f-orange' : v[i] === full ? 'f-red' : 'f-green'}" x="130" y="${12 + i * 30}" width="${Math.max(4, v[i] * 0.36)}" height="24" rx="4"/>` : ''}${T(138 + full * 0.36, 29 + i * 30, v[i] ? v[i] + ' ms' : 'gone', v[i] === full ? S : 'd-good d-small')}`).join('')
      + `${B(500, 30, 200, 60, 'f-blue', ['our own code', 'd-small'], ['1,600 ms', 'd-bold'])}${B(500, 100, 200, 60, sum > 1200 ? 'f-red' : sum > 500 ? 'f-orange' : 'f-green', ['foreign code', 'd-small'], [sum.toLocaleString('en-GB') + ' ms, ' + Math.round(sum / (sum + 1600) * 100) + '%', 'd-bold'])}${T(360, 220, note, k + ' d-mid')}`;
  };

  registerGuide('tame-third-party-scripts', {
    schema: 2,
    id: 'tame-third-party-scripts', track: 'react', order: 27, level: 'Hard',
    title: 'Third-party scripts own 60% of main-thread time: tame them without losing the business',
    concepts: ['performance', 'browser', 'architecture', 'governance'],
    verified: '2026-12-24',
    goal: 'A page for booking campsites feels slow, although the team has optimised its own code for months. A recording shows why: 60 per cent of the working time belongs to scripts from other companies, for chat, statistics, adverts, and tests. Simply deleting them is not possible, because other departments live on them. By the end of this guide you will be able to prove which script costs what, choose the right treatment for each one, keep the business value, and set up rules so that the page is still fast in a year.',
    question: ['Third-party scripts own 60% of main-thread time: tame them without losing the business.'],
    ask: [
      'How do you prove **which vendor** owns that 60 per cent of main-thread time?',
      'How do you tame a heavy **live chat** without harming support?',
      'Compare **`next/script` strategies**, a **facade**, **server-side tagging**, and a **web worker**.',
      'How do you prevent twelve new heavy pixels from sneaking in next month?'
    ],
    plain: 'Other companies\' scripts make our page slow, but marketing and support need them. How do we find the expensive ones, make them cheaper, and stop new ones from piling up?',
    expects: [
      'That you **measure per vendor** before you argue with anybody.',
      'That you know why `async` helps with loading and not with the **work**.',
      'That you look for the **business need** behind each script, and not only for its size.',
      'That you can name **several treatments** and say where each one fails.',
      'That you talk about **owners and rules**, because the problem is not a technical one alone.'
    ],
    words: [
      ['Third-party script', 'JavaScript on your page that comes from another company.'],
      ['Main thread', 'The one worker of the page. All scripts share it, and so do your clicks.'],
      ['Tag manager', 'A tool with which scripts can be added to a page without a release.'],
      ['Tag', 'One entry in the tag manager: usually a script or a small piece of code.'],
      ['Pixel', 'A script or a request that tells an advertising network about a visit or a purchase.'],
      ['Session replay', 'A recording of what a visitor sees and does, to be watched later.'],
      ['Facade', 'A light imitation, such as a chat button, that loads the real thing only on a click.'],
      ['Beacon', 'A tiny message to a server that does not wait for an answer.'],
      ['Server-side tagging', 'The page sends one message to your own server, and this one informs the vendors.'],
      ['Web worker', 'A second worker for JavaScript, without direct access to the page.'],
      ['Sampling', 'Measuring only a part of the visits, for example 5 per cent.'],
      ['Consent', 'The permission of the visitor for certain scripts and cookies.'],
      ['Long animation frame', 'A browser report about a slow frame, with the scripts that were involved.'],
      ['Registry', 'A list of all permitted scripts with an owner, a purpose, and an end date.']
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'which numbers suffer from foreign scripts'], ['inp-5000-filter-optimization', 'why a busy main thread delays each tap']],
    analogy: {
      title: 'the shared kitchen',
      paras: [
        'A campsite has one kitchen with one cook. The cook prepares the meals for the guests. Over the years, others have got a key too: somebody who counts the guests, somebody who hangs up advertisements, somebody who films the cook to improve the kitchen, and a person who waits all day in case a guest has a question. Each of them stands in the way "only for a moment". The food arrives late, and the cook is blamed.',
        'Throwing everybody out would be simple and wrong, because the counting is needed for the taxes. So you ask each one three questions. Do you still work here at all? Must you stand **in the kitchen**, or could you sit in the office? Must you be there **all the time**, or is a bell enough? In the end two people keep a key, there is a list on the door, and each key has a date on which it stops working.'
      ]
    },
    figures: [
      {
        id: 'share', viewBox: '0 0 720 216', title: 'Who uses the main thread?',
        desc: 'A bar of 4,000 milliseconds of work while the page is loading on a middle-class phone. Our own code has 1,600, which is 40 per cent. Foreign scripts have 2,400: chat 700, session recording 600, ad pixels 450, test tool 350, statistics 150, old campaigns 150.',
        caption: 'Even if your own code needed **no time at all**, more than half would remain.',
        svg: `${[['our own code', 1600, 'f-blue'], ['chat', 700, 'f-red'], ['recording', 600, 'f-orange'], ['pixels', 450, 'f-purple'], ['tests', 350, 'f-yellow'], ['', 150, 'f-cyan'], ['', 150, 'f-grey']].reduce((o, [n, v, c]) => { const w = v * 0.174; o.s += B(o.x, 44, w, 70, c, ...(n ? [[n, w > 200 ? 'd-bold' : 'd-small'], [v.toLocaleString('en-GB'), S]] : [])); o.x += w; return o; }, { s: '', x: 12 }).s}${T(148, 32, '40%', 'd-accent d-bold d-mid')}${T(498, 32, '60%', 'd-bad d-bold d-mid')}
          ${A('M668 140 V120')}${T(684, 158, 'statistics 150', 'd-dim d-small d-end')}${A('M694 172 V120')}${T(706, 190, 'old campaigns 150: nobody needs them', 'd-bad d-small d-end')}${T(12, 150, '4,000 ms of work until the page is calm', S)}`
      },
      {
        id: 'async', viewBox: '0 0 720 240', title: 'async moves the script, it does not make it smaller',
        desc: 'Three time lines. A normal script: the page waits for 500 milliseconds, then it appears, and a tap later is answered at once. A script that comes later: the page appears at once, but the script runs exactly when the visitor taps, and the tap waits. A facade: neither block exists, the script comes only when somebody opens the chat.',
        caption: 'The same red block, in two places. Only in the third row is it **gone** for most visitors.',
        svg: `${[['normal script', 24], ['async, or later', 96], ['only on a click', 168]].map(([n, y]) => `${T(12, y + 22, n, 'd-bold')}${L(`M150 ${y + 44} H700`)}`).join('')}
          ${B(154, 28, 170, 36, 'f-red', ['script 500', 'd-small'])}${B(328, 28, 60, 36, 'f-blue', ['page', 'd-small'])}${A('M500 28 V64')}${T(510, 48, 'tap: at once', 'd-good d-small')}
          ${B(154, 100, 60, 36, 'f-blue', ['page', 'd-small'])}${B(410, 100, 170, 36, 'f-red', ['script 500', 'd-small'])}${A('M480 84 V98', '-bad')}${T(590, 122, 'tap: waits', 'd-bad d-small')}
          ${B(154, 172, 60, 36, 'f-blue', ['page', 'd-small'])}${A('M500 172 V208')}${T(510, 192, 'tap: at once', 'd-good d-small')}`
      },
      {
        id: 'ask', viewBox: '0 0 720 268', title: 'Four questions for every script',
        desc: 'A chain of questions. Does anybody still need it? If not, delete it. Does it have to run in the browser? If not, move it to the server. Does every visitor need it? If not, load it on a click or for a sample. Does it have to be there at the start? If not, load it later. What remains may stay, with a budget.',
        caption: 'Go from **left to right**. The first questions save the most, and the last one the least.',
        svg: `${[['does anybody', 'need it?', 'delete', 'old campaigns'], ['must it run', 'in the browser?', 'to the server', 'ad pixels, tests'], ['does everybody', 'need it?', 'click or sample', 'chat, recording'], ['right at', 'the start?', 'load later', 'surveys']].map(([a, b, c, d], i) => `${B(12 + i * 142, 24, 122, 76, 'f-blue', a, b)}${A(`M${134 + i * 142} 62 H${148 + i * 142}`)}${T(80 + i * 142, 130, 'no', 'd-dim d-small')}${A(`M${73 + i * 142} 100 V146`)}${B(12 + i * 142, 154, 122, 62, 'f-green', [c, 'd-bold'], [d, S])}`).join('')}${B(580, 24, 128, 76, 'f-yellow', ['may stay', 'd-bold'], ['with a budget', S])}${T(290, 250, '"yes" goes on to the right', 'd-dim d-mid')}`
      },
      {
        id: 'collect', viewBox: '0 0 720 252', title: 'One message instead of four scripts',
        desc: 'Left, before: the browser loads four scripts from four companies, and each sends its own data. Each has full access to the page. Right, after: the page sends one small message to our own server. The server checks the consent, removes personal data and informs the four companies.',
        caption: 'The vendors still get what they need, but **you** decide what that is.',
        svg: `${T(160, 22, 'before', 'd-title d-mid')}${T(540, 22, 'after', 'd-title d-mid')}${L('M330 10 V242')}
          ${B(12, 40, 120, 190, 'f-red', ['our page', 'd-bold'], ['4 scripts', S], ['450 ms', S])}${[0, 1, 2, 3].map(i => `${A(`M132 ${62 + i * 48} H218`, '-bad')}${B(226, 42 + i * 48, 90, 40, 'f-purple', ['network ' + 'ABCD'[i], 'd-small'])}`).join('')}
          ${B(346, 96, 90, 80, 'f-green', ['our page', 'd-bold d-small'], ['1 message', S])}${A('M436 136 H462', '-good')}${B(470, 82, 126, 108, 'f-blue', ['our server', 'd-bold'], ['consent?', S], ['remove names', S])}${[0, 1, 2, 3].map(i => `${A(`M596 136 L622 ${64 + i * 48}`)}${B(630, 42 + i * 48, 80, 40, 'f-purple', ['ABCD'[i], 'd-small'])}`).join('')}`
      },
      {
        id: 'grow', viewBox: '0 0 720 226', title: 'Without rules it grows back',
        desc: 'A curve of the foreign working time over 18 months. After the clean-up it falls from 2,400 to 200 milliseconds. Without rules it climbs again step by step with each campaign, up to 1,900 after a year. With a list, end dates and a budget it stays below 400.',
        caption: 'A clean-up is an event. Only a **rule** is a solution.',
        svg: `${L('M60 20 V180 H700')}${T(52, 34, '2,400', S + ' d-end')}${T(52, 184, '0', S + ' d-end')}<path class="d-arrow-bad" d="M70 34 H150 V166 H230 V148 H310 V128 H390 V104 H470 V88 H550 V64 H640"/><path class="d-arrow-good" d="M154 172 H270 V160 H360 V172 H480 V158 H560 V172 H640"/>${T(112, 56, 'clean-up', 'd-dim d-mid')}${T(420, 58, 'without rules', 'd-bad')}${T(652, 160, 'with a list', 'd-good d-small')}${T(150, 206, 'today', S + ' d-mid')}${T(640, 206, 'after 18 months', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'clean', viewBox: '0 0 720 236', title: 'Six scripts, six decisions',
      desc: 'Seven frames. On the left are six foreign scripts with their working time, on the right our own code with 1,600 milliseconds and the sum of the foreign ones. It starts with 2,400, 60 per cent. Old campaigns are deleted: 2,250. The chat becomes a button: 1,550. The recording runs for 5 per cent of the visits: 950. The tests move to the server: 600. The pixels move to the server: 160. Together with the statistics that is 9 per cent.',
      svg: `<g class="step-frame" data-caption="Step 1: the inventory. Six groups of foreign scripts, 2,400 milliseconds of work on a middle-class phone. That is more than our own page needs.">${fr([150, 700, 600, 350, 450, 150], -1, 'first the numbers, then the discussion', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 2: three scripts belong to campaigns that ended last year. Nobody answers when we ask about them. We pause them for two weeks, nobody complains, and then they are deleted.">${fr([0, 700, 600, 350, 450, 150], 0, 'the easiest 150 milliseconds', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: only 2 of 100 visitors open the chat. Now there is a light button that looks the same. The real chat comes on a click.">${fr([0, 0, 600, 350, 450, 150], 1, '98 of 100 visitors pay nothing', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: the recordings of visits. The design team watches 30 a week, but 40,000 are recorded. Now it is 5 per cent of the visits, chosen at random. For all the others the script is not even loaded.">${fr([0, 0, 0, 350, 450, 150], 2, 'for 95 of 100 visits: gone', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: the test tool changed headlines in the browser and hid the page while it was doing so. Now the server decides which variant somebody gets and sends it finished.">${fr([0, 0, 0, 0, 450, 150], 3, 'also better for LCP and CLS', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: four ad pixels become one small message to our own server. It passes on the booking to the networks for which there is consent.">${fr([0, 0, 0, 0, 10, 150], 4, 'four scripts become one line', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the statistics stay in the browser. They are used every day and have an owner. They get a budget of 150 milliseconds and a place in the list. From 60 per cent we have come down to 9.">${fr([0, 0, 0, 0, 10, 150], 5, 'what stays has a name, a purpose, and a limit', 'd-good')}</g>`
    }],
    bigPicture: [
      'Each foreign script was added by somebody with a good reason, and each is "only a small one". The page pays the sum. Nobody sees it, because nobody is responsible for the sum.',
      { figure: 'share' },
      'So the task has three parts. A **measuring** part: who costs what? A **technical** part: which treatment fits which script? And a part about **people**: who decides on new scripts? If you leave out the last one, you will be doing the same work again in a year.'
    ],
    stepsIntro: ['The page is `camping.example/pitches`. On a middle-class phone, 4,000 ms of work are done until it is calm, 2,400 of them by foreign scripts. All numbers belong to this example. Collect your own before you talk to anybody.'],
    steps: [
      {
        title: 'measure who costs what',
        body: [
          'Record the loading of the page in the Performance panel with a slowed-down processor. The summary lists the time for each third party. Then comes the counter-check, which convinces everybody: **block** one address after another in the Network panel, and measure again. The difference is what this script really costs, including everything that it loads itself.',
          'The second step is important, because a tag manager loads others. In the list it often looks as if the tag manager were expensive, but it is its guests.',
          'In addition, collect reports from real visitors. Browsers based on Chromium report slow frames with the addresses of the scripts involved. If you add these up per company, you get a ranking list that nobody can dismiss as "a test on your computer".'
        ]
      },
      {
        title: 'understand why async is not enough',
        body: [
          'The first advice is always "make it `async`". That is right and not sufficient.',
          { figure: 'async' },
          '`async` and `defer` prevent the **loading** of the HTML from stopping. But the script still has to be **run**, on the same main thread. If somebody taps at that moment, the tap waits. The problem has moved from LCP to INP.',
          'The same is true of the strategies in `next/script`. `afterInteractive` is the default. `lazyOnload` waits until the browser is idle. That is better for the start, but everybody still pays the full price, just a little later.'
        ]
      },
      {
        title: 'ask four questions about each script',
        body: [
          { figure: 'ask' },
          'Go through the list together with the departments, not on your own. Do not ask "can we delete this?", because then the answer is always no. Ask: "**What do you do with it?** When did you last look at it?"',
          { stepper: 'clean' },
          'Often it turns out that two tools do the same thing, or that a department has changed its supplier and the old script is still there. In our example the work began with a gift: 150 milliseconds that nobody missed.'
        ]
      },
      {
        title: 'replace what is rarely used by a facade',
        body: [
          'The chat is the classic example. It loads a small app, including a connection to its server, for 100 visitors, of whom 2 use it.',
          'A **facade** is a button that looks like the chat button and is one kilobyte in size. On a click the real script is loaded, and the chat opens. When the mouse rests on the button, or the keyboard focus reaches it, you can open the connection in advance, so that it goes faster.',
          'Say honestly what it costs: the first opening takes about a second. Show this with a text such as "Chat is opening". And check two things with the support team: does the chat open by itself for certain visitors, and does it show unread answers? Both need the real script. For visitors with an open conversation, load it straight away.'
        ]
      },
      {
        title: 'move what needs no screen to the server',
        body: [
          'An ad pixel shows nothing. It only reports "somebody has booked". For this the browser does not need four scripts.',
          { figure: 'collect' },
          'The page sends **one** message to your own server. This one checks the consent, removes what is nobody\'s business, and informs the networks. Tag managers offer this as "server-side tagging", and many networks have an interface for it.',
          'It also has limits. The networks see less, for example no cookies of their own, so their numbers may change. Marketing must know this **in advance**. And it is not a trick to avoid consent. The rules for data are the same on the server.'
        ]
      },
      {
        title: 'choose the right tool for the rest',
        body: [
          { table: { title: 'Six treatments and their limits', head: ['Treatment', 'Fits', 'Does not fit'], rows: [['Delete', 'Old campaigns, double tools', 'Anything with a user and an owner'], ['Facade', 'Chat, videos, maps', 'Things that must open by themselves'], ['Sample', 'Session recording, heat maps', 'Counting bookings'], ['To the server', 'Ad pixels, test variants', 'Tools that need to see the screen'], ['Web worker', 'Simple counting scripts', 'Chats, editors, everything with a surface'], ['Load later', 'Surveys, help texts', 'It saves no work, it only moves it']], note: 'The strategy `worker` in `next/script` is experimental and does not work in the App Router at the time of checking. It uses Partytown.' } },
          'The **web worker** sounds perfect, since the script then runs beside the main thread. But a worker cannot reach the page directly. Partytown imitates this access with a detour, which slows down each step and does not work for everything. For example, events that are sent when a page is left often get lost. Test each tool on its own.'
        ]
      },
      {
        title: 'set up rules, or it will all come back',
        body: [
          { figure: 'grow' },
          'Three simple rules are enough at the beginning. **A list**: every script has an owner, a purpose and an end date. **A budget**: together, foreign scripts may use 400 ms on our test phone. Whoever wants to add something must take something away. **A check**: an automatic test compares the page with the list every night, because a tag manager changes the page without a release.',
          'Do not make yourself the police. If marketing can see the budget and the present state on a page of their own, most discussions take place without you.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The plan for four weeks' },
      { ordered: ['Week 1: measure, block one script at a time, and make a list with costs.', 'Week 1: find an owner for each script. Pause those without one.', 'Week 2: delete the paused ones, and build the facade for the chat.', 'Week 2: record only a sample of the visits.', 'Weeks 3 and 4: move test variants and pixels to the server, with a parallel run to compare the numbers.', 'Week 4: publish the list, the budget, and the nightly test.', 'After that: look at the list once every three months.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: the language of the business, a careful change of data, security, and dealing with consent.',
    staffPoints: [
      { title: 'Talk about money and customers, not about milliseconds', body: [
        '"The chat costs 700 ms" convinces nobody in support. "The chat makes the page slow for 98 of 100 visitors who never open it, and we can keep it exactly as it is for the other two" does.',
        { callout: { kind: 'staff', paras: ['The strongest argument is an experiment of your own: for two weeks, half of the visitors get the page with the facade. Then compare the number of bookings **and** the number of chats. I would never promise a figure in advance that I have read in somebody else\'s article.'] } }
      ] },
      { title: 'Change the data path without losing the numbers', body: [
        'If you move the ad pixels to the server, the numbers will change, simply because it is counted differently. If this happens during the most important campaign of the year, nobody will trust you again.',
        'So let both ways run in parallel for a while, with a common number for each booking, so that the network can recognise duplicates. Compare them daily. Switch the old one off only when marketing agrees with the difference. During this time the page is even a little slower. Say so in advance.'
      ] },
      { title: 'Every foreign script has a master key', body: [
        'A script on your page can read everything: the form with the address, the cookies that are not protected, and every key press. If the supplier is attacked, so are your customers.',
        { callout: { kind: 'warn', paras: ['On pages with payment or passwords, foreign scripts should not be present at all, if possible. A Content Security Policy limits where scripts may come from. Subresource Integrity checks a file by its fingerprint, but works only for files that never change. Many vendors change theirs constantly.'] } }
      ] },
      { title: 'Consent decides what may be loaded at all', body: [
        'In many countries, statistics and advertising need the permission of the visitor. This is a legal question, so clear it up with the people responsible, not in the code review.',
        'Technically it means: without consent the script is **not loaded**, and not just "loaded, but told to be quiet". This is good for privacy and for speed. It also means that you have to measure the page in both states. Testing tools usually see the page without consent and report values that are far too good.'
      ] }
    ],
    walks: [
      { label: 'who-blocks.js: a ranking list from real visitors', lang: 'js',
        code: `// who-blocks.js: adds up slow script time per company
const perHost = new Map();

if (PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame')) {
  new PerformanceObserver(list => {
    for (const frame of list.getEntries()) {
      for (const script of frame.scripts) {
        const host = script.sourceURL
          ? new URL(script.sourceURL, location.href).host
          : 'unknown';
        perHost.set(host, (perHost.get(host) ?? 0) + script.duration);
      }
    }
  }).observe({ type: 'long-animation-frame', buffered: true });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden' || perHost.size === 0) return;
    const rows = [...perHost].map(([host, ms]) => ({ host, ms: Math.round(ms) }));
    navigator.sendBeacon('/metrics/scripts', JSON.stringify(rows));
    perHost.clear();
  });
}`,
        notes: [
          'Only frames of more than 50 ms are reported, and in them only scripts of more than 5 ms. So this is not the full time, but the part that hurts.',
          'Browsers without this report simply skip everything. At the time of checking these are Firefox and Safari.',
          '"Unknown" remains if the browser may not name the source. If this group is large, block scripts one at a time in the lab.',
          'This is a script on the main thread as well. It is small and sends once. Give it a sample too.'
        ] },
      { label: 'ChatButton.jsx: a facade for the chat', lang: 'jsx',
        code: `// ChatButton.jsx: looks like the chat, loads it on a click
'use client';
import { useState } from 'react';
import Script from 'next/script';
import { preconnect } from 'react-dom';

const CHAT = 'https://chat.vendor.example';

export function ChatButton({ hasOpenConversation }) {
  const [state, setState] = useState(hasOpenConversation ? 'loading' : 'idle');

  return (
    <>
      {state !== 'open' && (
        <button className="chat-button"
          onPointerEnter={() => preconnect(CHAT)}
          onFocus={() => preconnect(CHAT)}
          onClick={() => setState('loading')}
          disabled={state === 'loading'}>
          {state === 'loading' ? 'Chat is opening…'
            : state === 'failed' ? 'Chat is not available. Try again'
            : 'Chat with us'}
        </button>
      )}
      {(state === 'loading' || state === 'open') && (
        <Script src={CHAT + '/widget.js'}
          onReady={() => { window.VendorChat.open(); setState('open'); }}
          onError={() => setState('failed')} />
      )}
    </>
  );
}`,
        notes: [
          'Until the click there is one button and nothing else from the vendor. Not even a connection is opened.',
          '`preconnect` prepares the connection as soon as somebody shows interest. The browser ignores a second call for the same address.',
          'Visitors with an open conversation get the real chat at once. Support insisted on this, and they were right.',
          '`VendorChat.open()` stands for the function of your supplier. Look up its real name, and what it does when it is called twice.'
        ] },
      { label: 'app/api/event/route.js: one message, passed on by the server', lang: 'js',
        code: `// app/api/event/route.js: our page talks to us, we talk to the networks
import { after } from 'next/server';
import { cookies } from 'next/headers';
import { networks } from '@/lib/ad-networks';

const ALLOWED = new Set(['pitch_viewed', 'booking_done']);

export async function POST(request) {
  const event = await request.json().catch(() => null);
  if (!event || !ALLOWED.has(event.name)) {
    return new Response(null, { status: 400 });
  }

  const consent = (await cookies()).get('consent')?.value.split('.') ?? [];
  const clean = {
    id: String(event.id).slice(0, 40),
    name: event.name,
    value: Number(event.value) || 0,
    at: Date.now()
  };

  after(() => Promise.allSettled(
    networks
      .filter(n => consent.includes(n.key))
      .map(n => n.send(clean, { signal: AbortSignal.timeout(3000) }))
  ));
  return new Response(null, { status: 204 });
}`,
        notes: [
          'Only two events are accepted, and a new object is built from known fields. So no e-mail address gets through by accident.',
          'The consent is checked for each network separately. Without consent nothing leaves the house.',
          '`after` runs when the answer has already been sent. A slow network does not hold up anybody.',
          '`id` is the common number of the booking. With it a network recognises an event that also came through the old pixel.'
        ] },
      { label: 'tags.test.js: the nightly comparison with the list', lang: 'js',
        code: `// tags.test.js: fails for unknown hosts and expired entries
import { test, expect } from '@playwright/test';
import registry from './tags.json' with { type: 'json' };
// { "host": "stats.vendor.example", "owner": "web team",
//   "purpose": "visits per page", "until": "2027-06-30" }

test('only registered scripts are on the page', async ({ page }) => {
  const hosts = new Set();
  page.on('request', r => {
    if (r.resourceType() === 'script') hosts.add(new URL(r.url()).host);
  });

  await page.context().addCookies([
    { name: 'consent', value: 'stats.ads', url: 'https://camping.example' }
  ]);
  await page.goto('https://camping.example/pitches');
  await page.waitForTimeout(8000);
  hosts.delete('camping.example');

  const today = new Date().toISOString().slice(0, 10);
  const valid = registry.filter(t => t.until >= today).map(t => t.host);
  const unknown = [...hosts].filter(h => !valid.includes(h));
  expect(unknown, 'not in tags.json, or expired').toEqual([]);
});`,
        notes: [
          'It runs every night against the **real** page. A tag manager changes it without a commit, so a test in the pull request is not enough.',
          'The cookie gives consent to everything. Otherwise the test would see only half of the scripts.',
          'An expired entry counts like a missing one. The owner has to extend it, and for this they must think about it once.',
          'The message goes to the channel of the owner, not to the developers alone.'
        ] }
    ],
    demos: [
      {
        title: 'Treat six scripts',
        intro: 'Choose a treatment for each script. The table shows the average time per visit and what gets lost.',
        markup: `<div class="demo-controls"><button type="button" class="tp-reset">Back to the start</button></div><div class="demo-stage"><table><thead><tr><th scope="col">Script</th><th scope="col">Treatment</th><th scope="col">Time</th><th scope="col">Consequence</th></tr></thead><tbody class="tp-rows"></tbody></table></div><p class="demo-readout tp-read" aria-live="polite"></p>`,
        css: '.tp-rows select{max-width:170px}.tp-rows .is-lost{color:#f87171}:root[data-theme="light"] .tp-rows .is-lost{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), rows = [
            ['Chat', 700, { keep: [1, 'all visitors pay'], later: [1, 'the same work, only later'], click: [0.02, 'first opening takes a second'], drop: [0, 'support loses the chat', 1] }],
            ['Session recording', 600, { keep: [1, 'thousands that nobody watches'], later: [1, 'the beginning is missing', 1], sample: [0.05, 'enough to watch'], drop: [0, 'design loses its recordings', 1] }],
            ['Ad pixels', 450, { keep: [1, 'all visitors pay'], later: [1, 'quick bookings get lost', 1], server: [0.02, 'numbers change a little, tell marketing'], drop: [0, 'adverts cannot be judged', 1] }],
            ['Test tool', 350, { keep: [1, 'the page is hidden for a moment'], later: [1, 'headlines change visibly', 1], server: [0, 'needs a release for each test'], drop: [0, 'no more tests', 1] }],
            ['Statistics', 150, { keep: [1, 'used every day'], sample: [0.05, 'small pages become inaccurate', 1], drop: [0, 'no numbers at all', 1] }],
            ['Old campaigns', 150, { keep: [1, 'nobody looks at them'], drop: [0, 'nobody notices'] }]
          ], names = { keep: 'as before', later: 'load later', click: 'on a click', sample: '5% of visits', server: 'on the server', drop: 'delete' };
          let choice;
          function result() {
            let sum = 0, lost = 0;
            rows.forEach(([, ms, t], i) => { const [f, , bad] = t[choice[i]]; sum += ms * f; if (bad) lost++; });
            const share = Math.round(sum / (sum + 1600) * 100);
            G.put($('.tp-read'), Math.round(sum).toLocaleString('en-GB') + ' ms of foreign code, ' + share + '% of the work. ' + (lost ? lost + (lost === 1 ? ' department has lost something.' : ' departments have lost something.') : sum <= 400 ? 'Within the budget of 400, and nobody has lost anything.' : 'Nobody has lost anything, but the budget is 400.'));
          }
          function draw() {
            G.put($('.tp-rows'), rows.map(([n, ms, t], i) => {
              const time = G.el('td', {}), note = G.el('td', {}), sel = G.el('select', { 'aria-label': 'Treatment for ' + n }, Object.keys(t).map(k => G.el('option', { value: k }, names[k])));
              const show = () => { const [f, text, bad] = t[choice[i]]; G.put(time, Math.round(ms * f) + ' ms'); G.put(note, text); note.className = bad ? 'is-lost' : ''; };
              sel.value = choice[i]; sel.addEventListener('change', () => { choice[i] = sel.value; show(); result(); }); show();
              return G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', {}, sel), time, note);
            })); result();
          }
          $('.tp-reset').addEventListener('click', () => { choice = rows.map(() => 'keep'); draw(); });
          choice = rows.map(() => 'keep'); draw();
        },
        read: 'Set everything that offers it to "load later". The sum does not change by a single millisecond, and three departments complain.'
      },
      {
        title: 'When does the script get in the way?',
        intro: 'A foreign script blocks this page for a real 500 ms. A robot opens the page and taps on "Choose pitch" after 700 ms. Compare the three ways.',
        markup: `<div class="demo-controls"><label>The chat script <select class="tb-mode"><option value="first">in the page, as a normal script</option><option value="later">later, when the page is there</option><option value="click">only when somebody opens the chat</option></select></label><button type="button" class="tb-go">Open the page</button></div>
          <div class="demo-stage"><div class="tb-page"><p class="tb-status">The page is closed.</p></div><table><thead><tr><th scope="col">Way</th><th scope="col">Page visible after</th><th scope="col">Answer to the tap after</th></tr></thead><tbody class="tb-rows"></tbody></table></div><p class="demo-readout tb-read" aria-live="polite"></p>`,
        css: '.tb-page{border:1px solid var(--line);border-radius:8px;padding:10px 14px;margin-bottom:12px}.tb-page p{margin:0}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = { first: 'normal script', later: 'later', click: 'on a click' }, done = {}; let run = 0;
          const block = ms => { const end = performance.now() + ms; while (performance.now() < end); };
          const after = fn => requestAnimationFrame(() => setTimeout(fn, 0));
          $('.tb-go').addEventListener('click', () => {
            const id = ++run, mode = $('.tb-mode').value, start = performance.now(), res = {};
            G.put($('.tb-status'), 'Loading...'); G.put($('.tb-read'), 'The robot is at work.');
            setTimeout(() => {
              if (mode === 'first') block(500);
              G.put($('.tb-status'), 'Pitches by the lake. [Choose pitch]'); after(() => { res.seen = performance.now() - start; });
              if (mode === 'later') setTimeout(() => block(500), 500);
              const due = start + 700;
              setTimeout(() => { if (id !== run) return; G.put($('.tb-status'), 'Pitch 14 is chosen.'); after(() => {
                res.tap = performance.now() - due; done[mode] = res;
                G.put($('.tb-rows'), Object.keys(names).filter(k => done[k]).map(k => G.el('tr', {}, G.el('th', { scope: 'row' }, names[k]), G.el('td', {}, Math.round(done[k].seen) + ' ms'), G.el('td', {}, Math.round(done[k].tap) + ' ms'))));
                G.put($('.tb-read'), res.tap > 200 ? 'The tap had to wait for the foreign script.' : res.seen > 400 ? 'The tap was quick, but the page came late.' : 'Page and tap are both quick.');
              }); }, due - performance.now());
            }, 30);
          });
          G.put($('.tb-read'), 'Try all three ways one after another.');
        },
        read: '"Later" repairs the first column and spoils the second. This is the reason why a page can get a better LCP and a worse INP from the same change.'
      }
    ],
    mistakes: [
      { wrong: 'The script is `async`, so it does not cost anything.', right: 'It does not stop the HTML. It still runs on the main thread, and a tap has to wait for it.' },
      { wrong: 'The tag manager needs 1,200 ms, so we throw it out.', right: 'Most of the time belongs to the tags that it loads. Block them one by one, and you know the real costs.' },
      { wrong: 'We delete everything that marketing has put in.', right: 'Then the scripts will be back in three weeks. Ask what they are used for, and offer a cheaper way to the same thing.' },
      { wrong: 'With server-side tagging we do not need consent any more.', right: 'The same data go to the same companies. Check the consent on the server before anything is passed on.' },
      { wrong: 'We put all foreign scripts into a web worker.', right: 'Without direct access to the page, chats and editors break, and events at the end of a visit get lost. Test each tool.' },
      { wrong: 'Our lab test shows good values.', right: 'It probably never clicked on "accept". Measure with and without consent.' },
      { wrong: 'After the clean-up 9 per cent are left. The project is finished.', right: 'Without a list, end dates, a budget and a nightly test, it will be back in a year. Look at the trend every quarter.' }
    ],
    say: [
      'First I measure per vendor. In the lab I block one script after another and look at the difference, because a tag manager hides its guests. In the field I add up long animation frames per host. Then I have a list with costs, and I look for an owner for each entry.',
      'Async does not solve it. It only prevents the loading from blocking the HTML, but the work remains on the main thread and then hits INP. So I ask four questions: does anybody need it, must it run in the browser, does everybody need it, and must it be there at the start?',
      'Dead tags are deleted. The chat becomes a facade that loads on a click, since 2 per cent use it. Session recording runs for 5 per cent of the visits. Test variants and ad pixels move to the server, with consent checked there and a parallel run, so that marketing can compare the numbers. Statistics stay, with a budget.',
      'Then I make sure that it stays this way: a registry with owner, purpose and end date, a common budget, and a nightly test against the real page. I would prove the benefit with an experiment on bookings and chats, and not only with milliseconds.'
    ],
    follow: [
      ['Marketing says that the facade will cost chats. What do you answer?', 'It is a fair concern, and I do not know the answer in advance. I would propose an experiment with half of the visitors for two weeks. We agree beforehand on what we compare: started chats, solved questions, and bookings. If the number of chats falls noticeably, I would load the real chat earlier, for example after 30 seconds on the page or on the help page. The aim is not the facade, it is a quick page with working support.'],
      ['When is `lazyOnload` the right choice?', 'For something that everybody should get, that is not urgent, and that is small, for instance a survey. It keeps the start free. I would not take it for something large, since the work then falls into the time in which people begin to tap. And not for measuring visits, because short visits would be missing.'],
      ['How do you measure whether the server-side pixels count correctly?', 'I let both ways run at the same time and give each booking a number that both send. Then I compare them with our own bookings, which are the truth. The old pixels were never complete either, because of blockers and closed tabs. I expect a difference and would try to explain it, not to make it disappear.'],
      ['A vendor needs its script in the head, "as the first thing". What do you do?', 'I ask what breaks if it comes later. Usually it is a flicker in test tools, or lost visits in the first second. For tests the server is the better place. For counting, a small queue in the page can collect events until the script arrives, and many vendors support exactly this. If there is really no other way, it needs a very good reason and an entry with an owner.'],
      ['Who should decide on new scripts?', 'Not the developers alone, and not marketing alone. I would give marketing a budget that they manage themselves: 400 ms, visible to everybody. Within it they decide freely, and beyond it something has to go. Only security and privacy have a real veto. People tend to argue less about a limit that they can see than about a no.']
    ],
    quiz: [
      ['You block the tag manager, and 1,200 ms disappear. What do you know, and what not?', 'You know the sum of the tag manager and all its tags. You do not know which tag is expensive. Block them one at a time.'],
      ['A chat script needs 700 ms, and 3 per cent of visitors open it. How much does a facade save on average?', 'About 97 per cent of 700, so roughly 680 ms per visit.'],
      ['After a change to `lazyOnload`, LCP gets better and INP gets worse. Why?', 'The work now happens after the loading, exactly when people begin to tap.'],
      ['Why is a session recording with 5 per cent of the visits usually enough, but not a booking counter?', 'Recordings are examples that somebody watches. Bookings are counted, and for small numbers a sample is far too inaccurate.'],
      ['The nightly test finds a new host. Nobody has released anything. Where does it come from?', 'Probably from the tag manager, or from a script that loads another one itself. The host and the time lead you to the change.'],
      ['Why should the page not send an e-mail address with the event, even though the server would remove it?', 'What is not sent cannot get into a log or be forgotten in the filter. The server checks in addition, not instead.'],
      ['A script changes its content every week. Can you secure it with Subresource Integrity?', 'No, the fingerprint would no longer match, and the script would be blocked. Ask for a fixed version, host it yourself if the contract allows, or keep it away from sensitive pages.']
    ],
    takeaways: [
      'Measure the cost per vendor by blocking one script at a time.',
      '`async` and later loading move the work, they do not remove it.',
      'Ask first what somebody does with a script, and then how it is loaded.',
      'A facade spares all the visitors who never use a feature.',
      'What shows nothing on the screen can usually run on the server.',
      'A sample is enough for watching, but not for counting.',
      'Every foreign script can read everything on your page.',
      'A list with owners, end dates and a budget keeps the page fast.'
    ],
    related: ['core-web-vitals-lcp-inp-cls', 'inp-5000-filter-optimization', 'lcp-38s-nextjs-pdp', 'lighthouse-ci-pipeline', 'use-client-bundle-bloat'],
    staff: [
      'Prove the benefit with your own experiment on bookings and chats, not with figures from an article.',
      'Run old and new data paths in parallel, with a common number for each event.',
      'Keep foreign scripts away from pages with payment and passwords.',
      'Give marketing a visible budget of its own, and keep a veto only for security and privacy.'
    ],
    sources: [
      ['web.dev: Efficiently load third-party JavaScript', 'https://web.dev/articles/optimizing-content-efficiency-loading-third-party-javascript'],
      ['Chrome for Developers: Lazy load third-party resources with facades', 'https://developer.chrome.com/docs/lighthouse/performance/third-party-facades'],
      ['Next.js Docs: Script component', 'https://nextjs.org/docs/app/api-reference/components/script'],
      ['Partytown: Trade-offs', 'https://partytown.qwik.dev/trade-offs/'],
      ['Google Tag Manager: Server-side tagging', 'https://developers.google.com/tag-platform/tag-manager/server-side']
    ],
    portal: {
      good: [
        'Measure per vendor by blocking. Then delete, move to the server, use a facade or a sample. `async` only moves the work from LCP to INP.',
        'Keep it that way: a registry with owner and end date, a common budget, and a nightly test against the real page.'
      ],
      code: { lang: 'jsx', tags: ['performance', 'browser', 'architecture'], src: "{open\n  ? <Script src={CHAT + '/widget.js'} onReady={() => window.VendorChat.open()} />\n  : <button onClick={() => setOpen(true)}>Chat with us</button>}" }
    }
  });
})();
