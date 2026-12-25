(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: a stack of three lines on the left, the question in the middle, the answer on the right.
  const fr = (rows, q, a, line, c = 'f-blue', k = 'd-dim') => `${T(14, 22, 'the stack, top line first', S)}${rows.map(([t, f], i) => B(14, 32 + i * 38, 270, 32, f, [t, M])).join('')}${A('M284 86 H316')}${B(320, 56, 180, 60, 'f-grey', [q, R])}${A('M500 86 H532')}${B(536, 56, 170, 60, c, [a, 'd-bold d-small'])}${T(360, 176, line, k + ' d-small d-mid')}`;

  registerGuide('mfe-observability-team-attribution', {
    schema: 2,
    id: 'mfe-observability-team-attribution', track: 'design', order: 35, level: 'Hard',
    title: 'Attribute every error and slow interaction to the remote and team that owns it',
    concepts: ['microfrontends', 'observability', 'performance', 'staff'],
    verified: '2026-12-25',
    goal: 'Peverell hires out cranes and diggers. Its page consists of parts by three teams. On Monday, 900 messages are waiting in a channel called "frontend-errors": "Cannot read properties of undefined (reading \'length\')". Team Lifting says: "That is not ours." Team Money says the same. On Thursday the channel is muted. By the end of this guide you will be able to find out for each error, and for each slow click, which part it came from, and to send it to exactly this team, with the line in the original code.',
    question: ['A page is made up of parts by several teams, each with its own releases. How do you make sure that each error and each slow click ends up with the team that can do something about it? And how do you prove it if they say "not ours"?'],
    ask: [
      'The top line of the stack is in **shared code**. Whose error is it?',
      'Why does it sometimes only say "**Script error.**"?',
      'A click takes 400 ms. **Which part** used them up?',
      'Should each team bring its **own** tool for this?'
    ],
    plain: 'Several teams build one page. If something breaks or is slow, how does the right team hear about it automatically, with enough information to fix it, and without everybody else being disturbed?',
    expects: [
      'That there is **one** collector for the whole page.',
      'That you read the owner from the **address** in the stack, and know when this is not enough.',
      'That you know what a missing **CORS** header does to error messages.',
      'That you know about **long animation frames**, and their limits with React.',
      'That the message goes to a **team**, with version and original line.'
    ],
    words: [
      ['Stack', 'The list of functions that were running when the error happened. The top one is the last one called.'],
      ['Owner', 'The team that looks after a part and gets its messages.'],
      ['Collector', 'In this guide: the one program in the page that takes in all errors, sorts them and sends them.'],
      ['Error boundary', 'A React component that catches errors while its children are being drawn.'],
      ['Source map', 'A file that leads from the shortened code back to the original line.'],
      ['"Script error."', 'What the browser says if a script from another origin was loaded without CORS: nothing else.'],
      ['Long animation frame', 'An entry by the browser for each picture that took longer than 50 ms, with the scripts involved. LoAF for short.'],
      ['INP', 'How long the page takes to respond visibly to a click or a key.'],
      ['Profiler', 'A React component that reports how long its children took to draw.'],
      ['Trace', 'A number that travels along from the click to the last server, so that one can put the pieces together.'],
      ['Release', 'Which version of which part was on the page.']
    ],
    prereqs: [['mfe-fault-isolation-degradation', 'a boundary around each part'], ['mfe-remote-entry-contracts', 'the plan with addresses and versions'], ['core-web-vitals-lcp-inp-cls', 'INP']],
    analogy: {
      title: 'the building site',
      paras: [
        'Three firms are working on one building site. In the evening a wall is crooked. If there is only one complaints book for all, everybody writes in it and nobody reads it.',
        'So each brick has a stamp: which firm, which batch. Whoever finds a crooked brick reads the stamp and calls the right firm. Sometimes it is not that simple. The crooked thing is the ladder which everybody borrows. Then the ladder is not to blame, but whoever set it up wrongly. So one asks: who was using the ladder? And if even that is unclear, one looks at which section of the wall it was, since each section has a sign. Stamp, user, section. In this order one nearly always finds the firm.'
      ]
    },
    figures: [
      {
        id: 'one', viewBox: '0 0 720 200', title: 'One collector, three mailboxes',
        desc: 'Left: three parts, crane, price and shell. All report to one collector in the page. It adds owner, versions and count. On the server the original line is added. From there it goes to three different teams: Lifting, Money, Platform.',
        caption: 'The parts know only one function: `report(error)`. Which tool is behind it can be changed without them.',
        svg: `${['crane', 'price', 'shell'].map((p, i) => `${B(14, 20 + i * 58, 100, 42, 'f-blue', [p, R])}${A(`M114 ${41 + i * 58} L172 ${99 + (i - 1) * 12}`)}`).join('')}${B(176, 60, 160, 78, 'f-grey', ['one collector', 'd-bold d-small'], ['owner, versions,', S], ['how often', S])}${A('M336 99 H372')}${B(376, 60, 140, 78, 'f-grey', ['our server', 'd-bold d-small'], ['original line', S], ['from the map', S])}${['Lifting', 'Money', 'Platform'].map((p, i) => `${A(`M516 ${99 + (i - 1) * 12} L570 ${41 + i * 58}`, '-good')}${B(574, 20 + i * 58, 132, 42, 'f-green', [p, R])}`).join('')}`
      },
      {
        id: 'order', viewBox: '0 0 720 184', title: 'Three questions, in this order',
        desc: 'First: is there an address of a part in the stack, going from the top and skipping shared code? Then it is this part. If not: which boundary has caught it? Then it is this part. If not: platform has to look.',
        caption: 'The stack is more exact than the boundary, since a part can stand inside of another. The boundary knows something when the stack is silent.',
        svg: `${B(14, 30, 200, 70, 'f-blue', ['1  the stack', 'd-bold d-small'], ['first address of a part,', S], ['skip shared code', S])}${A('M214 65 H256')}${T(235, 54, 'no', S + ' d-mid')}${B(260, 30, 200, 70, 'f-blue', ['2  the boundary', 'd-bold d-small'], ['around which part', S], ['was it caught?', S])}${A('M460 65 H502')}${T(481, 54, 'no', S + ' d-mid')}${B(506, 30, 200, 70, 'f-yellow', ['3  Platform looks', 'd-bold d-small'], ['somebody has to', S])}${A('M114 100 V136', '-good')}${A('M360 100 V136', '-good')}${T(114, 160, 'this part', 'd-good d-small d-mid')}${T(360, 160, 'this part', 'd-good d-small d-mid')}`
      },
      {
        id: 'cors', viewBox: '0 0 720 178', title: 'The same error, with and without permission',
        desc: 'Without crossorigin and header: message Script error, no stack, no address. With crossorigin anonymous on the tag and Access-Control-Allow-Origin from the server: message, file, line and column.',
        caption: 'Two settings that belong together: one on the script tag, one on the server with the files. Only one of them does not work.',
        svg: `${B(14, 20, 250, 56, 'f-grey', ['plain script tag', R], ['other origin', S])}${A('M264 48 H336', '-bad')}${B(340, 20, 366, 56, 'f-red', ['Script error.', M], ['no stack, no file, no line', S])}${B(14, 100, 250, 60, 'f-grey', ['crossorigin="anonymous"', M], ['+ Access-Control-Allow-Origin', S])}${A('M264 130 H336', '-good')}${B(340, 100, 366, 60, 'f-green', ['reading \'length\' of undefined', M], ['crane/12/main.js, line 1, column 40', S])}`
      },
      {
        id: 'click', viewBox: '0 0 720 204', title: 'A click of 300 ms, seen twice',
        desc: 'Above: long animation frame says 200 ms shared react, 40 ms price, 10 ms no address. Below, with the Profiler: the 200 ms of React split into crane 150, price 20 and 30 for the rest.',
        caption: 'The numbers are from the test. The browser names who was **called first**, and with React this is nearly always React itself.',
        svg: `${T(14, 24, 'what the browser says', 'd-dim d-small')}${B(14, 34, 460, 44, 'f-grey', ['shared/react: 200 ms', R])}${B(480, 34, 120, 44, 'f-blue', ['price: 40', R])}${B(606, 34, 100, 44, 'f-red', ['?: 10', R])}${A('M244 78 V108')}${T(262, 98, 'who was drawn in it?', S)}${B(14, 112, 345, 44, 'f-orange', ['crane: 150 ms', 'd-bold d-small'])}${B(365, 112, 46, 44, 'f-blue', ['20', R])}${B(417, 112, 57, 44, 'f-grey', ['30', R])}${T(360, 186, 'answer: crane 150 ms, price 60 ms, React and handlers 30 ms', 'd-good d-small d-mid')}`
      },
      {
        id: 'much', viewBox: '0 0 720 170', title: 'An error in a loop, 150 times',
        desc: 'Out of 150 equal errors on one page, three are sent: the first, the tenth and the hundredth. Of different errors at most twenty.',
        caption: 'The first says **that** it happens, the others **how badly**. The other 147 would say nothing new.',
        svg: `${Array.from({ length: 30 }, (_, i) => `<rect class="${i === 0 || i === 9 ? 'f-green' : 'f-grey'}" x="${14 + i * 18}" y="30" width="13" height="36" rx="3"/>`).join('')}${T(566, 54, '...', 'd-bold')}<rect class="f-green" x="596" y="30" width="13" height="36" rx="3"/>${T(630, 54, '...', 'd-bold')}${A('M20 66 V100', '-good')}${A('M182 66 V100', '-good')}${A('M602 66 V100', '-good')}${T(14, 122, '1st', 'd-good d-small')}${T(182, 122, '10th', 'd-good d-small d-mid')}${T(602, 122, '100th', 'd-good d-small d-mid')}${T(360, 156, '3 messages rather than 150', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'find', viewBox: '0 0 720 190', title: 'Seven errors, and whose they are',
      desc: 'Seven frames. 1: top line in crane. 2: top line shared, below price. 3: shell calls crane. 4: shared component while drawing, no part in the stack, boundary says price. 5: extension. 6: Script error. 7: promise rejected with a text.',
      svg: `<g class="step-frame" data-caption="Step 1: the simple case. The top line lies in the folder of the part crane, version 12. That is Team Lifting.">${fr([['crane/12/main.js', 'f-orange'], ['shared/react/19.js', 'f-grey'], ['shared/react/19.js', 'f-grey']], 'first part in it?', 'crane, Lifting', 'nearly every simple tool gets this right', 'f-green', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 2: the shared date function fails. But it was called by price, with undefined instead of a list. So one line is skipped, and Team Money gets the message.">${fr([['shared/dates/4.js', 'f-grey'], ['price/7/main.js', 'f-orange'], ['shared/react/19.js', 'f-grey']], 'skip shared code', 'price, Money', 'the ladder is not to blame, but whoever set it up', 'f-green', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: the shell calls a function of crane, and there it breaks. The upper one counts. That the shell was involved is still noted: perhaps it passed on something wrong.">${fr([['crane/12/main.js', 'f-orange'], ['shell/90/main.js', 'f-blue'], ['shell/90/main.js', 'f-blue']], 'the upper one', 'crane, Lifting', 'also noted: shell was involved', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 4: price draws a shared component, and that one breaks. But React calls components itself, later. So price is nowhere in the stack! Only the boundary knows it.">${fr([['shared/ui/4.js', 'f-grey'], ['shared/react/19.js', 'f-grey'], ['shared/react/19.js', 'f-grey']], 'ask the boundary', 'price, Money', 'tried with real React 19.3: the stack is silent here', 'f-green', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the top line belongs to a browser extension. We cannot repair anything there. Thrown away, not even counted for a team.">${fr([['chrome-extension://...', 'f-red'], ['crane/12/main.js', 'f-orange'], ['', 'f-none']], 'foreign on top', 'nobody', 'otherwise Lifting looks for an ad blocker\'s error', 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 6: a script from another origin, loaded without CORS. The browser gives away nothing. It cannot be assigned, so Platform gets it, and the setting is corrected.">${fr([['Script error.', 'f-red'], ['', 'f-none'], ['', 'f-none']], 'nothing there', 'Platform', 'a mistake in the setting, not in a part', 'f-yellow', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: somebody wrote Promise.reject with a text. A text has no stack. Again only Platform is left. A lint rule prevents it: always reject with an Error.">${fr([['\'no price\'', 'f-red'], ['', 'f-none'], ['', 'f-none']], 'no stack', 'Platform', 'reject(new Error(...)) would have had an address', 'f-yellow', 'd-warn')}</g>`
    }],
    bigPicture: [
      'An error that belongs to everybody belongs to nobody. So the aim is not a prettier chart but an address: this error, this part, this team, this line. If this is right in 95 out of 100 cases, people start to believe the messages. If it is wrong in one out of three, they mute the channel, and rightly so.',
      { figure: 'one' },
      'The good news: with parts from separate folders, nearly everything is there already. Each part has an address of its own, `crane/12/`, and it stands in each line of the stack. One only has to read it.'
    ],
    stepsIntro: ['Araminta looks after the platform at Peverell, Crispin works in Team Lifting, Lavinia in Team Money. The code of this guide has seven tests with real stacks from Node. The errors while drawing were tried with React 19.3 in an imitated page, and the source map comes from a real build with esbuild. The data for the slow click is made up, since long animation frames exist only in a real browser.'],
    steps: [
      {
        title: 'one collector, started by the shell',
        body: [
          'If each team brings its own tool, they all listen to the same window. Each error is then reported three times, in three places, with three different opinions. And three tools have to be loaded.',
          'So the shell starts exactly one, before the parts. The parts get a function, `report(error)`, and nothing more. The collector also listens to `error` and `unhandledrejection` on the window.',
          'It adds what only it knows: all versions on this page. `crane 12, price 7, shell 90`. With this one can later ask: did it begin with price 7?'
        ]
      },
      {
        title: 'make the stack visible at all',
        body: [
          { figure: 'cors' },
          'The parts come from another origin, such as a CDN. For safety, the browser then hides everything about errors in there, unless the script was loaded with CORS. So the script tag needs `crossorigin="anonymous"`, and the server with the files has to answer with `Access-Control-Allow-Origin`.',
          'Modules, meaning `import()` and `type="module"`, are always loaded this way. With webpack it is a setting: `output.crossOriginLoading: \'anonymous\'`. In the browser, count how many "Script error." messages are left. The number should be close to zero, and whatever is left is from strangers.'
        ]
      },
      {
        title: 'read the owner from the address',
        body: [
          { figure: 'order' },
          'Go through the stack from the top. Skip shared folders: React, the date functions, the components of the design system. The first line that belongs to a part names the owner.',
          { stepper: 'find' },
          'Two traps turned up in the tests. Compare with the **beginning** of the address and with the slash at the end, or `crane/12/` will also match a different version, or a foreign address that only contains ours. And the case from step 4: React calls the components itself. If a shared component breaks while being drawn, then the part that used it is not in the stack. For this there is the boundary with the name.'
        ]
      },
      {
        title: 'send little, and nothing about people',
        body: [
          { figure: 'much' },
          'An error in a loop could send thousands of messages. The first, the tenth and the hundredth are enough. And at most 20 different errors per page, since after that the page is so broken that more does not help.',
          'Error texts often contain things that do not belong there: "order 48812 of ann@... failed". So numbers and addresses are replaced by a star before sending. This helps twice, because then the same error with a different order number is still the same error.',
          'Send with `navigator.sendBeacon`, or with `fetch` and `keepalive`, so that it still arrives when somebody closes the page.'
        ]
      },
      {
        title: 'back to the original line',
        body: [
          'In the browser it says "main.js, line 1, column 40". The source map knows that this is `src/plan.js`, line 3. When building, it is created as well, but it does not go to the CDN. It goes into a private folder: `maps/crane/12/main.js.map`.',
          'Without a note in the file and without the map in public, nobody can read your original code. Our server translates the lines after receiving them. Here, part and version from the address decide which map it is.',
          { callout: { kind: 'warn', paras: ['The address in the report comes from the browser, and anybody can send anything there. If you build a path from it, somebody will ask for `../../etc/passwd`. In the test, such a path is refused.'] } },
          'Group errors by the original place, not by the shortened one. Otherwise the same error is a "new" one after each release.'
        ]
      },
      {
        title: 'who made the click slow?',
        body: [
          { figure: 'click' },
          'For each picture that takes longer than 50 ms, Chromium browsers write an entry, with the scripts that ran for more than 5 ms. Each has a `sourceURL`. One matches these with the slow click by time, and then with the parts by address.',
          'However, according to the documentation the browser names the **entry point**, meaning the function that it called itself. If this calls a slow one, it is still only the first that is named. With React, the clicks go to React first. So it often says "shared/react", and nobody is any the wiser.',
          'This is why there is a `<Profiler id="crane">` around each part. It says how many milliseconds were spent drawing this part. With it, the 200 ms of React can be divided up. One catch I tried out: in the normal build of React it reports **nothing at all**. One needs `react-dom/profiling`. That is a bit slower, so give it to 2 % of visitors only.'
        ]
      },
      {
        title: 'to the right team, at the right volume',
        body: [
          'Not every error is a reason to wake somebody. The question is not "is there an error?", there always is one. The question is: "Is it **more** than usual for this part, per 1,000 visits?" And: "Can people still hire a crane?"',
          { table: { title: 'What goes where', head: ['What', 'To whom', 'How'], rows: [
            ['Hiring is not possible', 'Owner and Platform', 'Call, day and night'],
            ['More errors than usual', 'Owner', 'Message in their channel'],
            ['New error, rare', 'Owner', 'List for Monday'],
            ['Owner unknown', 'Platform', 'List, and find out why'],
            ['Extension', 'Nobody', 'Thrown away']
          ] } },
          'In each message: part, version, original line, how often, since when, which other versions were on the page, and a link to the change. With this Crispin can start straight away, without asking anybody.',
          'If a team says "not ours", one looks together at the stack with the original lines. That takes a minute. And if the assignment was really wrong, one corrects the **rule** and not only this one case.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview, tell the story of the muted channel. Then the order: stack without shared code, then boundary, then platform. Then the two details that show you have really done it: "Script error." without CORS, and that React calls components itself, which is why a part can be missing from the stack.',
      'For slow clicks: long animation frames, only in Chromium so far, and with React they often only point at React. Whoever knows this limit and has the Profiler as an answer is more convincing than whoever only names the API.'
    ],
    staffIntro: 'A staff-level answer adds four things: how one measures the assignment itself, who looks after shared code, how it goes on on the servers, and what it costs.',
    staffPoints: [
      { title: 'Measure how good the assignment is', body: [
        'Two numbers belong on the wall. How many per cent have the owner "unknown"? And how many were passed on by the receiving team to another? The first shows holes in the technology: missing CORS, rejected texts. The second shows wrong rules. If both are under 5 %, people trust it. Araminta looks at them each Monday, before she looks at the errors themselves.',
        { callout: { kind: 'staff', paras: ['Do not make a ranking of the teams by number of errors. The next day everybody will be catching errors silently, with an empty `catch`, and the numbers will be marvellous. Ask instead: how quickly is an error gone once a team knows about it?'] } }
      ] },
      { title: 'And if the shared code really is to blame?', body: [
        'We skip shared code, because it is usually the caller. But sometimes the date function really is broken. It can be recognised by a pattern: the same shared line, suddenly with **several** owners at once, since the shared package was updated. So an extra rule: if one line in shared code turns up for three parts within an hour, the message goes to the team of the shared package, and the others get a note.'
      ] },
      { title: 'From the click to the database', body: [
        'If the click is slow because the server is slow, the browser cannot tell. So each request carries a trace number along, in the header `traceparent`, a W3C standard. Each server passes it on and writes it in its log. In addition, put the part in: "this request comes from crane 12". Then the people at the database can see who sends them 40 requests per page. In the browser, pay attention that this header only goes to your own servers.'
      ] },
      { title: 'What it costs', body: [
        'With these tools, one pays for the amount and for the number of different values. Part, version and page are few values and fine for a chart. Customer number or complete address are millions, and make a chart expensive and useless. They belong, if at all, in the single message. Take all errors, but only a small share of the ordinary measurements, such as one visit in twenty. For a middle value, that is quite enough.'
      ] }
    ],
    walks: [
      { label: 'owner.js: whose error is it?', lang: 'js',
        code: `// Built from the plan of this page: where does each part live, and who looks after it?
//   { crane: { at: 'https://cdn.quarry.example/crane/12/', team: 'lifting' }, ... }
export function ownerOf(url, parts) {
  if (typeof url !== 'string') return null;
  for (const [part, { at, team }] of Object.entries(parts)) {
    if (url.startsWith(at)) return { part, team };                 // \`at\` ends with a slash
  }
  return null;
}

// Every address in a stack, top line first. Chrome and Firefox write the lines differently.
const ADDRESS = /((?:https?|chrome-extension|moz-extension|safari-web-extension):\\/\\/[^\\s()]+?):(\\d+):(\\d+)/g;
export const lines = stack => [...String(stack ?? '').matchAll(ADDRESS)]
  .map(([, url, line, column]) => ({ url, line: +line, column: +column }));

export function whose(error, parts, shared = /\\/shared\\//) {
  const seen = lines(error?.stack);
  if (seen.length && /-extension:/.test(seen[0].url)) return { kind: 'extension' };
  for (const { url } of seen) {
    if (shared.test(url)) continue;                                // React only does as it is told
    const owner = ownerOf(url, parts);
    if (owner) return { kind: 'stack', ...owner };
  }
  return { kind: 'unknown', team: 'platform' };                    // somebody has to look
}`,
        notes: [
          '`parts` comes from the same plan that the page is loaded with. So the list is never out of date.',
          'Chrome writes `at plan (address:3:14)`, Firefox `plan@address:3:14`. The pattern finds both.',
          'If a part is shared code itself, such as the design system, it gets a team as well, but only for the rule with several owners.'
        ] },
      { label: 'collect.js: one collector', lang: 'js',
        code: `// One collector for the whole page. Parts only ever get report(...), never a tool of their own.
import { lines, ownerOf, whose } from './owner.js';

export function makeCollector({ parts, versions, page, send, limit = 20 }) {
  const counts = new Map();

  return function report(error, near = null) {        // near: the part whose boundary caught it
    let found = whose(error, parts);
    if (found.kind === 'extension') return;
    if (found.kind === 'unknown' && parts[near]) found = { kind: 'boundary', part: near, team: parts[near].team };

    const text = String(error?.message ?? error).replace(/\\S+@\\S+|\\d{3,}/g, '*').slice(0, 200);
    const key = \`\${found.part}|\${text}\`;
    const n = (counts.get(key) ?? 0) + 1;
    if (n === 1 && counts.size >= limit) return;       // one page can only be broken so much
    counts.set(key, n);
    if (n !== 1 && n !== 10 && n !== 100) return;      // the 1st, 10th and 100th, not all

    const stack = lines(error?.stack).slice(0, 30);
    const touched = [...new Set(stack.map(l => ownerOf(l.url, parts)?.part).filter(Boolean))];
    send({ ...found, text, n, page, versions, touched, stack });
  };
}`,
        notes: [
          'Usage in the shell: `addEventListener(\'error\', e => report(e.error ?? e.message))`, and for the boundary around a part `report(error, \'crane\')`.',
          'If an error both reaches the boundary and is reported by the part, it is counted twice, but sent once.'
        ] },
      { label: 'decode.js: back to the original', lang: 'js',
        code: `// On our server. The maps lie in a private folder: maps/<part>/<version>/<file>.map
import { readFile } from 'node:fs/promises';
import { SourceMap } from 'node:module';

const safe = s => /^[\\w.-]+$/.test(s) && !s.includes('..');

export async function decode({ url, line, column }, folder) {
  const [file, version, part] = new URL(url).pathname.split('/').reverse();
  if (![part, version, file].every(s => s && safe(s))) return null;       // the browser sent this: do not trust it
  try {
    const map = new SourceMap(JSON.parse(await readFile(\`\${folder}/\${part}/\${version}/\${file}.map\`, 'utf8')));
    const at = map.findEntry(line - 1, column - 1);                       // counts from 0
    return at.originalSource ? { file: at.originalSource, line: at.originalLine + 1, name: at.name } : null;
  } catch { return null; }                                                // no map for this version
}`,
        notes: [
          '`SourceMap` is built into Node. For large amounts there are faster libraries, and most error services do this for you once you upload the maps.',
          'Keep the maps for as long as somebody could still have this version open.'
        ] },
      { label: 'slow.js: which part used up the time?', lang: 'js',
        code: `// Which part made this click slow? From three sources, all of them numbers of milliseconds:
//   click:   { start, ms }                       from an 'event' entry
//   scripts: [{ sourceURL, startTime, duration }] from 'long-animation-frame' entries
//   renders: [{ part, start, ms }]                from <Profiler>, profiling build
import { ownerOf } from './owner.js';

export function whyslow({ click, scripts, renders = [] }, parts, shared = /\\/shared\\//) {
  const end = click.start + click.ms, sum = {};
  const add = (name, ms) => { if (ms > 0) sum[name] = (sum[name] ?? 0) + ms; };

  for (const s of scripts) {
    if (s.startTime >= end || s.startTime + s.duration <= click.start) continue;   // another click
    if (!s.sourceURL) { add('no address', s.duration); continue; }                 // CORS is missing
    if (!shared.test(s.sourceURL)) { add(ownerOf(s.sourceURL, parts)?.part ?? 'foreign', s.duration); continue; }
    let rest = s.duration;                                                        // React called somebody. Whom?
    for (const r of renders) {
      if (r.start < s.startTime || r.start >= s.startTime + s.duration) continue;
      add(r.part, r.ms);
      rest -= r.ms;
    }
    add('react and handlers', rest);
  }
  return Object.entries(sum).sort((a, b) => b[1] - a[1]).map(([part, ms]) => ({ part, ms: Math.round(ms) }));
}`,
        notes: [
          'In the browser, the entries come from a `PerformanceObserver` with `event` and `long-animation-frame`.',
          'In browsers without long animation frames, only the Profiler and the clicked part are left. That is still a good hint.',
          'The library `web-vitals` has a version with attribution, which already puts click and frames together.'
        ] }
    ],
    demos: [
      {
        title: 'Whose is it?',
        intro: 'Choose an error, look at the stack, and compare three ways of finding the owner.',
        markup: `<div class="demo-controls"><label>Error <select class="ow-c"><option value="0">error in own code</option><option value="1">shared function, called by price</option><option value="2">shared component, drawn by price</option><option value="3">crane inside of the price part</option><option value="4">an extension</option><option value="5">loaded without CORS</option></select></label></div>
          <div class="demo-stage"><ol class="ow-stack"></ol><ul class="ow-list"></ul></div><p class="demo-readout ow-read" aria-live="polite"></p>`,
        css: '.ow-stack{margin:0 0 12px;padding-left:24px;font:13px ui-monospace,monospace;display:grid;gap:4px}.ow-list{margin:0;padding-left:20px;font-size:14px;display:grid;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), own = f => /^(crane|price)\//.exec(f)?.[1], cases = [[['crane/12/main.js', 'shared/react/19.js'], 'crane', 'crane', 'The simple case. All three are right.'], [['shared/dates/4.js', 'price/7/main.js', 'shared/react/19.js'], 'price', 'price', 'The date function was only the ladder.'], [['shared/ui/4.js', 'shared/react/19.js'], 'price', 'price', 'React calls components itself, so price is not in the stack. The boundary knows.'], [['crane/12/main.js', 'shared/react/19.js'], 'price', 'crane', 'The boundary belongs to price, but the error to crane. So the stack goes first.'], [['chrome-extension://abc/x.js', 'crane/12/main.js'], null, null, 'Not ours at all. Without this rule crane would get it.'], [[], null, null, 'The browser gives nothing away. Platform corrects the loading.']];
          function show() { const [stack, fence, truth, why] = cases[$('.ow-c').value], ext = stack[0]?.startsWith('chrome-'), first = stack[0] ? own(stack[0]) ?? stack[0].split('/')[0] : 'nothing', walk = stack.map(own).find(Boolean), ours = ext ? 'nobody' : walk ?? fence ?? 'platform';
            G.put($('.ow-stack'), stack.length ? stack.map(f => G.el('li', {}, f)) : [G.el('li', {}, 'Script error.')]); G.put($('.ow-list'), [`Only the top line: ${first}`, `Only the boundary: ${fence ?? 'nothing'}`, `Stack without shared code, then the boundary: ${ours}`].map(t => G.el('li', {}, t))); G.put($('.ow-read'), `${why}`); $('.ow-list').dataset.truth = truth ?? ''; }
          $('.ow-c').addEventListener('change', show); show();
        },
        read: 'Look at the third and the fourth error in a row. Each time another of the two simple ways is wrong.'
      },
      {
        title: 'A slow click',
        intro: 'Someone clicks on "Plan". It takes 300 ms. What do we find out?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sl-cors" checked> scripts loaded with CORS</label><label><input type="checkbox" class="sl-prof"> React build with Profiler</label><label>Crane draws for <input type="range" class="sl-ms" min="0" max="180" step="10" value="150"></label></div>
          <div class="demo-stage"><ol class="sl-list"></ol></div><p class="demo-readout sl-read" aria-live="polite"></p>`,
        css: '.sl-list{margin:0;padding-left:24px;font-size:14px;display:grid;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const cors = $('.sl-cors').checked, prof = $('.sl-prof').checked, ms = +$('.sl-ms').value, sum = {}, add = (k, v) => { if (v > 0) sum[k] = (sum[k] ?? 0) + v; };
            if (cors) { if (prof) { add('crane', ms); add('price', 20); add('React and handlers', 200 - ms - 20); } else add('React and handlers', 200); add('price', 40); } else add('no address', 240);
            const list = Object.entries(sum).sort((a, b) => b[1] - a[1]); G.put($('.sl-list'), list.map(([k, v]) => G.el('li', {}, `${k}: ${v} ms`))); const top = list[0][0];
            G.put($('.sl-read'), !cors ? 'Without CORS nobody can be told anything.' : top === 'crane' ? 'Message to Team Lifting: drawing the plan takes too long.' : top === 'price' ? 'Message to Team Money.' : prof ? 'The time is really in React and in the handlers. Look at the clicked part.' : 'It says React. True, and no help to anybody.'); }
          for (const i of root.querySelectorAll('input')) i.addEventListener('input', show); for (const s of ['.sl-cors', '.sl-prof']) $(s).addEventListener('change', show); show();
        },
        read: 'Tick the Profiler. Then let the crane draw faster until somebody else is at the top.'
      }
    ],
    mistakes: [
      { wrong: 'All errors into one channel.', right: 'Each error to one team. What belongs to everybody is muted.' },
      { wrong: 'The top line of the stack names the culprit.', right: 'Skip shared code. The caller is meant.' },
      { wrong: 'Only the boundary, or only the stack.', right: 'First the stack, then the boundary. Each of them is silent or wrong in some cases.' },
      { wrong: 'Scripts from the CDN without `crossorigin`.', right: 'Then there is only "Script error.", with no file and no line.' },
      { wrong: 'Putting source maps on the CDN too.', right: 'Into a private folder, by part and version.' },
      { wrong: 'Using `<Profiler>` with the normal React build.', right: 'It reports nothing there. `react-dom/profiling`, for a few visitors.' },
      { wrong: 'A ranking of teams by number of errors.', right: 'Then errors get swallowed. Measure how fast they are gone.' }
    ],
    say: [
      'The shell starts exactly one collector, and the parts only get a `report` function. With each message it sends the versions of all parts on the page. It leaves out personal data, and it sends the first, tenth and hundredth of the same error, not all.',
      'The owner is in the address, since each part lies in its own folder with its version. I go through the stack from the top and skip shared code. If there is no part in it, the error boundary around the part decides. That happens with shared components, because React calls them itself. Whatever is left goes to the platform team.',
      'For this to work, the scripts have to be loaded with CORS. Otherwise the browser only says "Script error.". The source maps lie in private by part and version, and our server translates back to the original line.',
      'For slow clicks I take long animation frames, which name the scripts. But they name the entry point, and with React that is React. So I put a Profiler around each part, with the profiling build for a small share of visitors, and divide React\'s time up among the parts.'
    ],
    follow: [
      ['Why not simply let each team use its own tool?', 'They would all hear all the errors of the page, since `window` belongs to everybody. Each team would have to filter out the errors of the others, and each would do it differently. Some errors would then be with three teams, others with none, and nobody would notice the second kind. And whoever wants to know whether the **page** is healthy would have to look in three places. A team may of course have a project of its own in the same tool. The collector then sends the message to the right project.'],
      ['What about errors that are not errors in the code? For example a part that stays empty.', 'An empty part does not throw anything. For this each part reports when it is ready: "crane 12 is there, with content, after 1.4 seconds". And the shell knows which parts should be there. What is missing after ten seconds is reported by the shell, with the owner. This is often more valuable than all stacks together. The people at the telephone never say "TypeError". They say "there is nothing there".'],
      ['How does it work if errors happen on the server while drawing?', 'In the same way, only easier. There, the stack has real file names, and the parts lie in their own folders as well. What one must not forget is that the part was replaced by its fallback, so the page looks fine. Note that as an event of its own, with part and version. If the browser then draws the part again and succeeds, you have an error that nobody saw. It is still an error, since this visitor waited longer.'],
      ['The message says crane, but crane got wrong data from price. Who is it now?', 'First of all crane, because there it broke, and there somebody can find out in a minute. For this, `touched` lists all parts in the stack. If crane finds that the data was wrong, it passes the case on, with a click and a reason. If this happens more often between the same two, the boundary between them is the problem: then the data is checked on receipt, and the check says straight away "price delivered no list". The error then names itself.'],
      ['Doesn\'t all this measuring make the page slower?', 'A little, so keep it small. The collector should start early but do little: collect, and send when the page is quiet. Reading a stack costs hardly anything, since errors are rare. The observers for clicks are run by the browser itself. The Profiler really does cost something, so it goes to a small share. And measure the measurer: once with and once without, on a slow phone. If you can see the difference in INP, it is too much.']
    ],
    quiz: [
      ['The top line is `shared/dates/4.js`, the one below `price/7/main.js`. Who gets the message?', 'Team Money. The shared line is skipped, the caller is meant.'],
      ['When is the part that caused it not in the stack at all?', 'When a shared component breaks while being drawn. React calls it, not the part.'],
      ['What do you do against "Script error."?', '`crossorigin="anonymous"` on the script tag and `Access-Control-Allow-Origin` from the server with the files.'],
      ['Why does the stack go before the boundary?', 'A part can stand inside of another. The boundary then names the outer one, the stack the right one.'],
      ['A long animation frame says "shared/react, 200 ms". What is missing?', 'Which part React was drawing. The Profiler around each part says this.'],
      ['`<Profiler>` reports nothing in the live system. Why?', 'The normal build of React leaves it out. It needs `react-dom/profiling`.'],
      ['Where do the source maps go?', 'Into a private folder, by part and version. Not to the CDN.']
    ],
    takeaways: [
      'One error, one team, one line.',
      'One collector, started by the shell.',
      'The address in the stack names the owner.',
      'Skip shared code, then ask the boundary.',
      'Without CORS: only "Script error.".',
      'Maps in private, by part and version.',
      'Slow clicks: frames, and a Profiler per part.',
      'Measure how many have no owner.'
    ],
    related: ['mfe-fault-isolation-degradation', 'mfe-independent-deploys-canaries', 'mfe-cut-lcp-pdp', 'mfe-remote-entry-contracts', 'core-web-vitals-lcp-inp-cls'],
    staff: [
      '"Unknown" and "passed on" below 5 %.',
      'One shared line with three owners: ask the shared package.',
      '`traceparent` with the part, only to your own servers.',
      'Few values for charts, the rest in the single message.'
    ],
    sources: [
      ['W3C: Long Animation Frames API', 'https://www.w3.org/TR/long-animation-frames/'],
      ['Chrome for Developers: Long Animation Frames', 'https://developer.chrome.com/articles/long-animation-frames'],
      ['MDN: PerformanceScriptTiming', 'https://developer.mozilla.org/en-US/docs/Web/API/PerformanceScriptTiming'],
      ['MDN: Window error event', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/error_event'],
      ['React: Profiler', 'https://react.dev/reference/react/Profiler'],
      ['Node.js: module.SourceMap', 'https://nodejs.org/api/module.html#class-modulesourcemap'],
      ['W3C: Trace Context', 'https://www.w3.org/TR/trace-context/']
    ],
    portal: {
      good: [
        'One collector in the shell; parts only get `report(error)`. Owner = first address of a **part** in the stack, skipping shared code; if none (a shared component breaking while React draws it), the **error boundary** around the part; else platform. Drop extension errors. Send versions of all parts, the 1st, 10th and 100th.',
        'Load scripts with `crossorigin` + CORS header or you only get \"Script error.\". Source maps private, by part and version. Slow clicks: **long animation frames** name the entry point (often just React), so add `<Profiler>` per part with `react-dom/profiling` for a few visitors: the normal build reports nothing.'
      ],
      code: { lang: 'js', tags: ['observability', 'stack', 'errors', 'ownership'], src: "// parts: { crane: { at: 'https://cdn.example/crane/12/', team: 'lifting' } }\nconst ADDRESS = /((?:https?|chrome-extension|moz-extension):\\/\\/[^\\s()]+?):\\d+:\\d+/g;\n\nexport function whose(error, parts, boundary) {\n  const urls = [...String(error?.stack ?? '').matchAll(ADDRESS)].map(m => m[1]);\n  if (/-extension:/.test(urls[0])) return null;             // not ours\n\n  for (const url of urls) {\n    if (url.includes('/shared/')) continue;                   // the caller is meant\n    for (const [part, { at, team }] of Object.entries(parts))\n      if (url.startsWith(at)) return { part, team };\n  }\n  // React calls components itself: then only the boundary knows the part\n  return parts[boundary] ? { part: boundary, team: parts[boundary].team } : { team: 'platform' };\n}" }
    }
  });
})();
