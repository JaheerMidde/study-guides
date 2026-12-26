(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: week, mode of the script policy, reports, what is on the list, checkout.
  const fr = (what, mode, mk, reports, list, lk, shop, sk, note) => `${T(12, 20, what, 'd-warn')}
    ${T(12, 50, 'scripts', 'd-dim')}${B(90, 32, 250, 30, mk, [mode, 'd-small'])}${T(362, 50, 'reports', 'd-dim')}${B(440, 32, 268, 30, 'f-grey', [reports, 'd-small'])}
    ${T(12, 94, 'to do', 'd-dim')}${B(90, 76, 250, 30, lk, [list, 'd-small'])}${T(362, 94, 'tickets', 'd-dim')}${B(440, 76, 268, 30, sk, [shop, 'd-small'])}${T(12, 144, note)}`;
  const no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';

  registerGuide('security-headers-csp', {
    schema: 2,
    id: 'security-headers-csp', track: 'security', order: 4, level: 'Medium',
    title: 'Security headers and Content Security Policy: a safe rollout',
    concepts: ['security', 'http', 'browser', 'devops'],
    verified: '2026-12-25',
    goal: 'The "Winter Masquerade" sells 3,000 tickets for a ball in one weekend. A security report says that a Content Security Policy is missing, so Ottilie copies one from the internet and puts it on the server, on a Friday at five. The page looks fine. But the button "Choose a table" does nothing, and nobody can pay until Saturday noon. By the end of this guide you will be able to say what each security header does, write a script policy that really stops foreign scripts, let it watch for two weeks before it blocks, and read its reports without drowning in them.',
    question: ['Which security headers should a web app send, and how do you introduce a Content Security Policy without breaking it?'],
    ask: [
      'What does a **Content Security Policy** do, and what makes one strong or weak?',
      'What are a **nonce** and **`strict-dynamic`**?',
      'How do you introduce it in an app that is **already in use**?',
      'Which **other headers** belong to it, and which one can lock you out for a year?'
    ],
    plain: 'If somebody manages to smuggle a foreign script into the page, the browser refuses to run it. Nobody can put the page into a hidden frame, and the connection is always encrypted. You notice nothing of this, because everything was tried out before it began to block.',
    expects: [
      'That a CSP is a **second** wall. The first one is still to put text into the page as text.',
      'That a list of allowed companies is weak, and a **nonce** for each answer is strong.',
      'That there is a mode that **only reports**, and that both modes can run side by side.',
      'That most reports are **noise** from browser extensions, and how to get a short list out of them.',
      'That HSTS cannot be taken back quickly, so it begins with minutes.'
    ],
    words: [
      ['Response header', 'A line that the server sends with an answer. The browser follows it, the user does not see it.'],
      ['CSP', 'Content Security Policy: rules for a page, about which scripts may run and more.'],
      ['Directive', 'One rule in it, such as `script-src` or `frame-ancestors`.'],
      ['Nonce', '"Number used once": a random value, new for each answer of the server.'],
      ['Hash source', 'The fingerprint of a script. It fits as long as not one letter changes.'],
      ['`strict-dynamic`', 'A trusted script may load further scripts, and lists of addresses are ignored.'],
      ['Inline script', 'Code directly in the HTML, between the script tags.'],
      ['Inline handler', 'Code in an attribute, such as `onclick="…"`.'],
      ['Report-Only', 'The browser blocks nothing and sends a report about what it would have blocked.'],
      ['HSTS', '`Strict-Transport-Security`: from now on, use only https for this host.'],
      ['Clickjacking', 'A foreign page puts yours into an invisible frame, and you click on it without knowing.'],
      ['`nosniff`', 'The browser must believe the type of a file, and not guess.'],
      ['Referrer', 'The address of the page that you come from. It is sent along with requests.'],
      ['Canary', 'A small group of users that gets a change first.']
    ],
    prereqs: [
      ['xss', 'how a foreign script gets into a page, and the first wall'],
      ['cookies-samesite-csrf', 'what a foreign page can do'],
      ['security-basics', 'origins, sessions and https']
    ],
    analogy: {
      title: 'the door of a masked ball',
      paras: [
        'At a masked ball, the people at the door cannot see who comes in. In the first year, they had a list: "Everybody from the bakery may come in, everybody from the theatre, everybody with a black coat." It was a long list, and by midnight half of the guests were strangers in black coats. This is a policy with a **list of addresses**.',
        'In the second year, each guest got a **stamp on the hand** when the ticket was sold, with a pattern that was made for this one evening. No stamp, no entry, and yesterday\'s stamp does not help. That is the **nonce**. A guest with a stamp may bring the musicians along: `strict-dynamic`. And for the first two evenings, the people at the door let everybody in, but **wrote down** who had no stamp. They found the cook and the pianist on this list, and gave them stamps before the door became strict.'
      ]
    },
    figures: [
      {
        id: 'walls', viewBox: '0 0 720 190', title: 'Where the policy stands',
        desc: 'From left to right: foreign text goes into the page. First wall: write text as text. Second wall: the policy, the script does not run. Behind it the visitor. A dashed line shows that a hole in the first wall is caught by the second.',
        caption: 'The policy does not repair the hole. It takes the **power** out of what comes through.',
        svg: `${B(12, 50, 140, 60, bad, ['foreign text', 'd-bold'], ['"&lt;img onerror…"', M])}${A('M156 80 H206', '-bad')}${B(210, 30, 150, 100, bl, ['first wall', 'd-bold'], ['text stays text', S], ['(your code)', S])}${A('M364 80 H414', '-bad')}${T(389, 68, 'a hole', S + ' d-mid')}${B(418, 30, 150, 100, ok, ['second wall', 'd-bold'], ['no nonce,', S], ['so it does not run', S])}${A('M572 80 H606')}${B(610, 50, 98, 60, gr, ['visitor', 'd-bold'], ['sees odd text', S])}${T(12, 176, 'The odd text is still on the page. So repair the hole, too.', 'd-dim')}`
      },
      {
        id: 'compare', viewBox: '0 0 720 262', title: 'A list of names, and a nonce',
        desc: 'Rows with scripts: our own file, a script that our file loads, injected inline script, injected handler, an old library from an allowed company, our own file with a forgotten nonce. Columns: list of names with unsafe-inline, and nonce with strict-dynamic. The list lets all of them run. The nonce lets only the first two run.',
        caption: 'The list on the left looks like protection. It lets **everything** through that an attacker needs.',
        svg: `${T(420, 22, 'list of names', 'd-dim d-mid')}${T(600, 22, 'nonce + strict-dynamic', 'd-dim d-mid')}${[['our own file', 'runs', 'runs', ok, ok], ['a script that our file loads', 'if it is on the list', 'runs', ye, ok], ['injected: code in the page', 'runs', 'stopped', bad, ok], ['injected: onerror="…"', 'runs', 'stopped', bad, ok], ['injected: old library from a listed name', 'runs', 'stopped', bad, ok], ['our own file, nonce forgotten', 'runs', 'stopped', ok, ye]].map(([t, a, b, f, g], r) => `${T(12, 56 + r * 38, t)}${B(334, 36 + r * 38, 172, 30, f, [a, 'd-small'])}${B(516, 36 + r * 38, 172, 30, g, [b, 'd-small'])}`).join('')}`
      },
      {
        id: 'two', viewBox: '0 0 720 208', title: 'Two policies in one answer',
        desc: 'The answer of the server contains two headers. Content-Security-Policy with object-src, base-uri and frame-ancestors: it blocks from the first day. Content-Security-Policy-Report-Only with script-src: it only reports. Later, the second one moves into the first.',
        caption: 'So you do not have to wait with the easy part until the hard part is ready.',
        svg: `${B(12, 30, 420, 58, ok, ['Content-Security-Policy', M], ['object-src, base-uri, frame-ancestors', S])}${A('M436 59 H500', '-good')}${B(504, 34, 204, 50, ok, ['blocks, from day one', 'd-small'])}${B(12, 108, 420, 58, ye, ['Content-Security-Policy-Report-Only', M], ['script-src, form-action', S])}${A('M436 137 H500')}${B(504, 112, 204, 50, ye, ['only writes down', 'd-small'], ['two weeks or more', S])}${T(12, 196, 'Later, the lower line moves into the upper one: first for 5 % of the visitors, then for all.', 'd-dim')}`
      },
      {
        id: 'funnel', viewBox: '0 0 720 196', title: 'From 41,000 reports to five things to do',
        desc: 'Boxes from left to right, each smaller: 41,000 reports; minus extensions of the visitors, 6,200; without names, numbers and queries, grouped by rule, page and cause, 23 lines; without old versions and one-time oddities, 5 things to repair.',
        caption: 'An example with round numbers. The shape is always like this: **most reports are not yours**.',
        svg: `${[['41,000', 'reports', 150, 110, gr], ['6,200', 'not from extensions', 160, 86, gr], ['23', 'grouped lines', 128, 64, bl], ['5', 'to repair', 110, 46, ok]].reduce(([out, x], [n, t, w, h, f], i) => [out + B(x, 80 - h / 2, w, h, f, [n, 'd-bold'], [t, S]) + (i < 3 ? A(`M${x + w + 4} 80 H${x + w + 42}`) : ''), x + w + 46], ['', 12])[0]}${T(12, 168, 'Group by rule, page and cause. Take away numbers and queries first: they can hold names.', 'd-dim')}`
      },
      {
        id: 'others', viewBox: '0 0 720 262', title: 'The other headers, and what can go wrong',
        desc: 'Table with rows: Strict-Transport-Security, always https, risk: a sister domain without https is locked out. nosniff, types are believed, risk: files with a wrong type. Referrer-Policy, foreign sites see only the host, nearly no risk. frame-ancestors, nobody frames us, risk: partners who embed. Cross-Origin-Opener-Policy, windows are separated, risk: sign-in in a popup. Permissions-Policy, camera and so on are off, only in Chrome and Edge.',
        caption: 'All of them can go out this week. Only the **first** needs patience.',
        svg: `${T(12, 20, 'header', S)}${T(250, 20, 'what it does', S)}${T(480, 20, 'look at this first', S)}${[['Strict-Transport-Security', 'always https', 'sister domains without https', ye], ['X-Content-Type-Options', 'believes the type of a file', 'files with a wrong type', ok], ['Referrer-Policy', 'foreign sites see only the host', 'nearly nothing', ok], ['frame-ancestors (in the CSP)', 'nobody puts us into a frame', 'partners who embed you', ok], ['Cross-Origin-Opener-Policy', 'separates windows', 'sign-in in a popup', ok], ['Permissions-Policy', 'camera, place, … are off', 'only Chrome and Edge follow it', ok]].map(([h, w, r, f], i) => `${B(8, 30 + i * 38, 226, 30, f, [h, M])}${T(250, 50 + i * 38, w, 'd-small')}${T(480, 50 + i * 38, r, 'd-small')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'rollout', viewBox: '0 0 720 156', title: 'The second try, over five weeks',
      desc: 'Seven frames with the mode of the script policy, the number of reports, the list of things to do and the state of the ticket shop. First only easy headers, then watching, grouping, repairing, blocking for five percent, for all, and a year later.',
      svg: `<g class="step-frame" data-caption="Step 1: Monday. The easy headers go out: frame-ancestors, nosniff, Referrer-Policy, and HSTS for five minutes.">${fr('week 1, Monday', 'no policy yet', no, 'none', 'nothing', no, 'on sale', ok, 'These protect from the first hour, and nobody notices them.')}</g>
        <g class="step-frame" data-caption="Step 2: Tuesday. The strict script policy is added, but it only reports.">${fr('week 1, Tuesday', 'nonce, only watching', ye, '2,900 on the first day', 'unknown', gr, 'on sale', ok, 'On the page, nothing has changed at all.')}</g>
        <g class="step-frame" data-caption="Step 3: after a week, extensions are filtered out and the rest is grouped. A long list becomes a short one.">${fr('week 2', 'nonce, only watching', ye, '20,300, but 14 lines', '5 things', bad, 'on sale', ok, 'One line is onclick on "Choose a table". This was the button that died.')}</g>
        <g class="step-frame" data-caption="Step 4: the team repairs. Handlers move into files, the chat gets a nonce, the bank is added to form-action.">${fr('week 3', 'nonce, only watching', ye, '40 on a day', '1 thing', ye, 'on sale', ok, 'Each repair can be seen: its line gets no new reports.')}</g>
        <g class="step-frame" data-caption="Step 5: for five visitors in a hundred, the policy now blocks. The team compares sales in both groups.">${fr('week 4', 'blocks for 5 %', bl, '38 on a day', '1 thing', ye, 'the same in both groups', ok, 'The number to look at is tickets sold, not reports.')}</g>
        <g class="step-frame" data-caption="Step 6: the policy blocks for everybody, on a Tuesday morning and not on a Friday. HSTS goes up to a year.">${fr('week 5, Tuesday', 'blocks for all', ok, '35 on a day', 'nothing', ok, 'on sale', ok, 'One line in the settings turns it back to watching, if needed.')}</g>
        <g class="step-frame" data-caption="Step 7: months later, reports jump up. Somebody has added a new advertising script by hand, without a nonce.">${fr('in summer', 'blocks for all', ok, '9,000 since 10 o\'clock', 'one new line', ye, 'on sale', ok, 'The alarm is useful for ever. And the script did not run.')}</g>`
    }],
    bigPicture: [
      'A browser trusts your HTML completely. If there is a script in it, it runs, whoever put it there. A **Content Security Policy** changes this: the server says in a header which scripts it knows, and the browser refuses all others.',
      { figure: 'walls' },
      'It is a **second** wall. The first one is the work of the guide about XSS: text from outside goes into the page as text. A policy without this first wall is a lock on an open window. But walls have holes, and one forgotten place in 400 files is enough. Then it is good to have the second one.',
      'The hard part is not writing the policy. Ten lines are enough. The hard part is that your page has grown for years, and nobody knows all scripts in it. So most of this guide is about **finding out before blocking**.'
    ],
    stepsIntro: [
      'The first step brings the most for the least work. The policy for scripts comes after it.'
    ],
    steps: [
      {
        title: 'send the easy headers this week',
        body: [
          { figure: 'others' },
          '**`X-Content-Type-Options: nosniff`**: a picture that contains JavaScript stays a picture. **`Referrer-Policy: strict-origin-when-cross-origin`**: foreign sites learn that somebody came from `ball.example`, and not that it was `/orders/4711`. Browsers do this by themselves today, but a line in the server also covers older ones. **`frame-ancestors \'none\'`**: nobody can put your page into an invisible frame and collect clicks. It replaces the old `X-Frame-Options`.',
          '**`Permissions-Policy`** turns off the camera, the microphone and the position for the page and everything in it. At the moment, only Chrome and Edge follow it. **`Cross-Origin-Opener-Policy`** separates your window from others that opened it. If somebody signs in through a popup, take `same-origin-allow-popups`, or the popup cannot answer.'
        ]
      },
      {
        title: 'begin HSTS with five minutes',
        body: [
          'Without it, the first request of a visitor who types `ball.example` may go out without encryption. In a café, somebody can catch it. `Strict-Transport-Security: max-age=31536000` tells the browser: for one year, only https, whatever is typed.',
          'And here is the trap. The browser **remembers** it. If your certificate is broken next week, there is no way round for the visitor and no button "go on anyway". With `includeSubDomains`, this is true for each name below yours, also for the old printer server that never had https.',
          'So begin with `max-age=300`. Look, then a day, then a month, then a year. If something is wrong, send `max-age=0`, but each browser learns this only at its next successful visit over https. The **preload list** goes one step further: the rule is built into the browser. To get off this list takes months, so do it last or never.'
        ]
      },
      {
        title: 'see why a list of names is weak',
        body: [
          { figure: 'compare' },
          'The first idea is a list: `script-src \'self\' https://cdn.jsdelivr.net https://www.google.com`. Two things make it weak. A big public server has **every** library that was ever published, also old ones with holes, and the attacker simply loads one of those. And some addresses answer with whatever function name you put into them, so they run foreign code on order.',
          'And then the page does not work, somebody adds `\'unsafe-inline\'`, and the wall is gone. This word allows exactly what an attacker injects.',
          'You can measure this. The tool `csp_evaluator` from Google found **five serious** problems in this list with `\'unsafe-inline\'`, and none in the policy that we build now.'
        ]
      },
      {
        title: 'mark your own scripts with a nonce',
        body: [
          'For each answer, the server makes a random value, puts it into the header, and into each script tag that it writes itself: `<script nonce="…">`. An injected script does not have it, and nobody can know it in advance.',
          'Three words complete it. **`\'strict-dynamic\'`**: a script with a nonce may load others, by creating a script element. So the program for paying can load its parts, and you need no list. Tags in the HTML without a nonce are still refused. **`object-src \'none\'`**: no old plug-ins. **`base-uri \'none\'`**: nobody can bend your relative addresses to a foreign server with a `<base>` tag.',
          'The value must be **new for every answer**. If a cache stores the HTML, a thousand people get the same nonce, and an attacker can read it. So such pages get `no-store`. Is your page made once and stored on a CDN? Then use **hashes**: at build time, the fingerprint of each inline script goes into the header. One changed space, and it does not fit any more, so let a machine do it.'
        ]
      },
      {
        title: 'let it watch first',
        body: [
          { figure: 'two' },
          '`Content-Security-Policy-Report-Only` contains the same rules, but the browser blocks nothing. It only sends a report. Both headers can stand in one answer. So the easy rules block from today, and the one for scripts watches.',
          'Where do the reports go? Send both, `report-uri` and `report-to` with `Reporting-Endpoints`. The first one is old and officially on its way out, but all browsers know it. The second one is new, and Firefox knows it only since version 149. The two have **different formats**, so your server must read both.',
          'How long? Until everything has happened at least once: the end of a month, a cancelled order, the page for the press, the mail with the old link. For most apps, two weeks are a good beginning. Add `\'report-sample\'`, and the report shows the first 40 letters of the script. Then you find it much faster.'
        ]
      },
      {
        title: 'turn the reports into a short list',
        body: [
          { figure: 'funnel' },
          'On the first day, the reports look terrible. Most of them are not about you. Extensions of your visitors put their own scripts into every page, and the browser reports those as well. Filter everything that comes from `chrome-extension:` and its relatives.',
          'Then **group** what is left by rule, page and cause. Before that, take numbers and queries out of the addresses, `/orders/4711` becomes `/orders/:n`. This makes groups out of single cases, and it keeps names out of your logs. In our example, two reports in two formats become one line: `script-src-attr | /orders/:n | inline`.',
          'What stands on such a list, nearly always? Handlers in attributes, such as `onclick="openMap()"`: move them into a file and use `addEventListener`. A piece of code in the head from some service: give it the nonce. A form that sends to a bank, or is sent on there: add the bank to `form-action`. Browsers do not agree whether this rule also counts for a redirect after the form, so test the payment in all of them.',
          'And take care of the address for reports itself. **Everybody** can send to it. So limit the size and the number, and never show a report as HTML in your tool.'
        ]
      },
      {
        title: 'block for a few, then for all, and go on listening',
        body: [
          { stepper: 'rollout' },
          'When the list is empty, begin with 5 of 100 visitors. The guide on feature flags shows how to choose them, so that each one stays in the same group. Do not look at the number of reports now. Look at what matters: **tickets sold**, in both groups. A dead button sends one report, and costs a hundred sales.',
          'Then go to all of them, on a morning in the middle of the week. Keep a switch that turns blocking back into watching, without a new release.',
          'And do not turn the reports off. In summer, somebody adds a new script by hand, and you know it within minutes. This is not a disturbance but the reason for the whole thing. If you want to make the rules stricter later, put the stricter ones into a second header that only watches, and begin again at step five.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What a policy does not do' },
      { table: { title: 'Six dangers, and who is responsible', head: ['Danger', 'Does a strict CSP help?', 'What helps'], rows: [['injected script', 'yes, it does not run', 'and still repair the hole'], ['injected text or a false form', 'a little, with `form-action`', 'write text as text'], ['a bad new version of a package in your own bundle', 'no, it has your nonce', 'the guide on packages and other people\'s scripts'], ['data sent to a foreign server', 'only with a strict `connect-src` and `img-src`', 'fewer foreign scripts'], ['CSRF', 'no', '`SameSite` and a check on the server'], ['a forgotten right on the server', 'no', 'ask for the right with each request']] } },
      'The third line surprises many people. A policy asks **where** a script comes from, and not whether it is good.'
    ],
    staffIntro: 'A senior answer adds four things: who may add scripts, the framework, one place for all headers, and when the effort is not worth it.',
    staffPoints: [
      { title: 'The tag manager is a door', body: [
        'Many companies have a tool in which the marketing team can add scripts without the developers. It gets the nonce, so with `strict-dynamic` everything that it loads may run. The policy then has a door that is managed by other people. Close the free fields for code in this tool, keep a list of the scripts with an owner for each, and take the ticket shop out of it completely. On a page where people pay, there is nothing that must be measured by five companies.'
      ] },
      { title: 'Let the framework do it, and look once', body: [
        'Next.js, for example, puts the nonce into its own script tags if it finds it in the header of the request. The price: the page must be made for each request, so it cannot be stored as a finished file. Decide this per route. The marketing pages get hashes or a simple policy and stay on the CDN, and the part behind the sign-in gets nonces. Then look once into the finished HTML, whether the nonce is really on **all** script tags. Here, one forgotten tag is a white page.'
      ] },
      { title: 'One place, and a test', body: [
        'If the CDN, the server and the framework all set headers, one day there are two policies in one answer. The browser then follows **both**, and the stricter one wins for each rule. Nobody finds this quickly. So define the headers in one file, and let a test ask the real address after each release, for five kinds of pages: the start page, a page with an error, a file, the API, a page after the sign-in. The page with the error is the one that is forgotten.',
        { callout: { kind: 'staff', paras: ['A policy that grows by one address each month is not kept up, it is slowly switched off. Look at its history once a year.'] } }
      ] },
      { title: 'When it is not worth it', body: [
        'A page with opening hours, without sign-in and without foreign text, does not need five weeks of work. Give it the easy headers and a policy with `\'self\'`, and go on. For an old app that will be replaced in half a year and has 900 handlers in attributes, let the policy only watch, and spend the time on the first wall. Say this openly, with a date for looking again.'
      ] }
    ],
    walks: [
      { label: 'headers.js: two policies, and the rest', lang: 'js',
        code: `import { randomBytes } from 'node:crypto';

export const newNonce = () => randomBytes(16).toString('base64');       // for one answer, never for two

// Two policies. The easy one blocks from the first day. The one for scripts only watches, until enforce is true.
export function headers({ nonce, enforce = false, partners = [], httpsFor = 300 }) {
  const easy = [
    \`object-src 'none'\`,                                               // no old plug-ins
    \`base-uri 'none'\`,                                                 // nobody bends our relative addresses
    \`frame-ancestors 'none'\`,                                          // who may put us into a frame
  ];
  const scripts = [
    \`script-src 'nonce-\${nonce}' 'strict-dynamic' 'report-sample'\`,    // who may run
    \`form-action \${["'self'", ...partners].join(' ')}\`,                // where forms may go
    \`report-uri /csp-reports\`,                                         // older browsers
    \`report-to csp\`,                                                   // newer ones
  ];
  return {
    'content-security-policy': [...easy, ...(enforce ? scripts : [])].join('; '),
    ...(enforce ? {} : { 'content-security-policy-report-only': scripts.join('; ') }),
    'reporting-endpoints': 'csp="/csp-reports"',
    'strict-transport-security': \`max-age=\${httpsFor}\`,                // begin with 5 minutes
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=(), geolocation=()',
    'cross-origin-opener-policy': 'same-origin-allow-popups',
  };
}`,
        notes: [
          '16 random bytes are enough. The time or a counter is not, because it can be guessed.',
          '`httpsFor` begins with 300 seconds. Raise it by hand, step by step.',
          'Without `default-src`, this policy says nothing about pictures and styles. That is on purpose: scripts are what matters, and each further rule makes the start harder.'
        ] },
      { label: 'runs.js: would this script run?', lang: 'js',
        code: `// A small model of script-src: would the browser run this script?
// script: { kind: 'inline' | 'handler' | 'file', nonce, src, by: 'html' | 'script' }
//   by: 'script' = put into the page by a script that already runs, with createElement
export function runs(script, sources, page = 'https://ball.example') {
  const strict = sources.some(s => /^'(nonce|sha\\d+)-/.test(s));
  const dynamic = strict && sources.includes("'strict-dynamic'");
  if (script.nonce && sources.includes(\`'nonce-\${script.nonce}'\`)) return true;

  if (script.kind !== 'file') return !strict && sources.includes("'unsafe-inline'");   // a nonce switches this off
  if (dynamic) return script.by === 'script';                                          // addresses do not count any more
  const from = new URL(script.src, page).origin;
  return sources.some(s => (s === "'self'" ? from === page : s === from));
}`,
        notes: [
          'A model for learning, much smaller than the real rules. Left out: hashes that fit, paths, wildcards and workers.',
          'Look at the second line of the function: with `strict-dynamic`, addresses in the list are not read at all.'
        ] },
      { label: 'reports.js: many reports, few lines', lang: 'js',
        code: `const NOISE = /^(chrome|moz|safari-web|ms-browser)-extension|^about$|^data$/;
const short = address => { try { const u = new URL(address); return u.origin === 'null' ? u.protocol.slice(0, -1) : u.origin + u.pathname; } catch { return address || 'inline'; } };

// Two formats, one line: which rule, on which page, against what?
export function read(body) {
  const list = Array.isArray(body) ? body.filter(r => r.type === 'csp-violation').map(r => r.body) : [body['csp-report']];
  return list.filter(Boolean).map(r => ({
    rule: (r.effectiveDirective ?? r['effective-directive'] ?? r['violated-directive'] ?? '').split(' ')[0],
    page: new URL(short(r.documentURL ?? r['document-uri'])).pathname.replace(/\\d+/g, ':n'),   // no names, no query
    against: short(r.blockedURL ?? r['blocked-uri']),
    file: short(r.sourceFile ?? r['source-file']),
    sample: r.sample ?? r['script-sample'] ?? '',
  }));
}

// A thousand reports become a list of five things to repair.
export function group(reports) {
  const found = new Map();
  for (const r of reports) {
    if (NOISE.test(r.against.split(':')[0]) || NOISE.test(r.file.split(':')[0])) continue;   // not ours
    const key = [r.rule, r.page, r.against].join(' | ');
    found.set(key, { key, count: (found.get(key)?.count ?? 0) + 1, sample: r.sample });
  }
  return [...found.values()].sort((a, b) => b.count - a.count);
}`,
        notes: [
          'The old format has `document-uri` and `blocked-uri`, the new one `documentURL` and `blockedURL`.',
          'The filter is a beginning. Your own reports will show more noise, for example from programs that translate pages.'
        ] },
      { label: 'page.js: a server with nonce and reports', lang: 'js',
        code: `import { createServer } from 'node:http';
import { headers, newNonce } from './headers.js';
import { read } from './reports.js';

const escape = s => s.replace(/[&<>"']/g, c => \`&#\${c.charCodeAt(0)};\`);

export function createPage({ enforceFor = () => false, onReport = () => {} } = {}) {
  return createServer(async (req, res) => {
    if (req.method === 'POST' && req.url === '/csp-reports') {
      let body = ''; for await (const part of req) if ((body += part).length > 20_000) break;   // anybody can send here
      try { read(JSON.parse(body)).forEach(onReport); } catch { /* not a report */ }
      return res.writeHead(204).end();
    }
    const nonce = newNonce(), mask = new URL(req.url, 'http://x').searchParams.get('mask') ?? 'owl';
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', ...headers({ nonce, enforce: enforceFor(req) }) });
    res.end(\`<!doctype html><title>Winter ball</title><h1>Your mask: \${escape(mask)}</h1>
<script nonce="\${nonce}" src="/tickets.js"></script>\`);
  });
}`,
        notes: [
          '`escape` is the first wall. The policy is the second.',
          '`enforceFor` decides per request who is blocked: first a small group, then `() => true`.',
          'A real address for reports also needs a limit for the number of requests.'
        ] },
      { label: 'hashes.js: for pages that are made once', lang: 'js',
        code: `import { createHash } from 'node:crypto';

// For pages that are made once and stored: a fingerprint of each inline script.
export function hashes(html) {
  const scripts = [...html.matchAll(/<script(?![^>]*\\ssrc=)[^>]*>([\\s\\S]*?)<\\/script>/g)].map(m => m[1]);
  return [...new Set(scripts.map(s => \`'sha256-\${createHash('sha256').update(s).digest('base64')}'\`))];
}`,
        notes: ['A regular expression is enough for HTML that your own build has written. The result was compared with `openssl` for one script.'] },
      { label: 'look.mjs: how strong is it?', lang: 'js',
        code: `import { CspEvaluator } from 'csp_evaluator/dist/evaluator.js';
import { CspParser } from 'csp_evaluator/dist/parser.js';
import helmet from 'helmet';
import { headers } from './headers.js';

const helmets = {}; helmet()({}, { setHeader: (k, v) => { helmets[k] = v; }, removeHeader() {} }, () => {});
const policies = {
  'long list of names': "script-src 'self' 'unsafe-inline' https://www.google.com https://cdn.jsdelivr.net",
  'helmet, as it comes': helmets['Content-Security-Policy'],
  'ours': headers({ nonce: 'cmFuZG9tcmFuZG9tcmFuZA==', enforce: true })['content-security-policy'],
};
for (const [name, policy] of Object.entries(policies)) {
  const found = new CspEvaluator(new CspParser(policy).csp).evaluate().filter(f => f.severity <= 50);
  console.log(\`\${name}: \${found.length} serious\`);
  for (const f of found) console.log(\`  \${f.severity} \${f.directive} \${f.value ?? ''}: \${f.description.replace(/\\s+/g, ' ').slice(0, 110)}\`);
}`,
        notes: [
          'With csp_evaluator 1.1.8 and helmet 9.0.0, it printed 5 serious findings for the list of names, 1 for the policy of helmet as it comes (`\'self\'` is only as good as the files on your own server), and 0 for ours.',
          'Put such a check into the pipeline. It takes a second, and it notices `unsafe-inline`.'
        ] },
      { label: 'csp.test.js: walls, reports, nonces', lang: 'js',
        code: `// @vitest-environment node
import { afterEach, expect, test } from 'vitest';
import { headers, newNonce } from './headers.js';
import { runs } from './runs.js';
import { read, group } from './reports.js';
import { hashes } from './hashes.js';
import { createPage } from './page.js';

const LIST = ["'self'", "'unsafe-inline'", 'https://cdn.example'];
const STRICT = ["'nonce-abc'", "'strict-dynamic'"];

test('a list of names lets the attacker in, a nonce does not', () => {
  const attacks = { inline: { kind: 'inline', by: 'html' }, handler: { kind: 'handler', by: 'html' }, cdn: { kind: 'file', by: 'html', src: 'https://cdn.example/old-library.js' } };
  expect(Object.values(attacks).map(a => runs(a, LIST))).toEqual([true, true, true]);
  expect(Object.values(attacks).map(a => runs(a, STRICT))).toEqual([false, false, false]);
});

test('our own scripts, and what they load', () => {
  expect(runs({ kind: 'file', by: 'html', src: '/tickets.js', nonce: 'abc' }, STRICT)).toBe(true);
  expect(runs({ kind: 'file', by: 'html', src: '/tickets.js' }, STRICT)).toBe(false);            // forgotten nonce
  expect(runs({ kind: 'file', by: 'script', src: 'https://pay.example/v3.js' }, STRICT)).toBe(true);
  expect(runs({ kind: 'file', by: 'script', src: 'https://pay.example/v3.js' }, ["'nonce-abc'"])).toBe(false);
  expect(runs({ kind: 'inline', by: 'html' }, ["'nonce-abc'", "'unsafe-inline'"])).toBe(false);  // ignored beside a nonce
});

let server; afterEach(() => server?.close());
const start = async options => { server = createPage(options); await new Promise(r => server.listen(0, r)); return \`http://localhost:\${server.address().port}\`; };

test('each answer has a new nonce, in the header and in the page', async () => {
  const at = await start({ enforceFor: req => req.headers['x-group'] === 'canary' });
  const seen = new Set();
  for (let i = 0; i < 50; i++) {
    const res = await fetch(at), nonce = /'nonce-([^']+)'/.exec(res.headers.get('content-security-policy-report-only'))[1];
    expect(await res.text()).toContain(\`<script nonce="\${nonce}" src="/tickets.js">\`);
    seen.add(nonce);
  }
  expect(seen.size).toBe(50);
  expect((await fetch(at)).headers.get('content-security-policy')).toBe("object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
  const canary = await fetch(at, { headers: { 'x-group': 'canary' } });
  expect(canary.headers.get('content-security-policy')).toMatch(/frame-ancestors 'none'; script-src 'nonce-/);
  expect(canary.headers.has('content-security-policy-report-only')).toBe(false);
  expect(await (await fetch(at + '/?mask=%3Cscript%3Ealert(1)%3C/script%3E')).text()).not.toContain('<script>alert');
});

const old = { 'csp-report': { 'document-uri': 'https://ball.example/orders/4711?name=Ottilie', 'violated-directive': 'script-src-attr', 'effective-directive': 'script-src-attr', 'blocked-uri': 'inline', 'script-sample': 'openMap()' } };
const fresh = [{ type: 'csp-violation', body: { documentURL: 'https://ball.example/orders/12', effectiveDirective: 'script-src-attr', blockedURL: 'inline', sample: 'openMap()' } }, { type: 'deprecation', body: {} }];

test('two formats of reports become one line, without names', () => {
  expect(read(old)).toEqual([{ rule: 'script-src-attr', page: '/orders/:n', against: 'inline', file: 'inline', sample: 'openMap()' }]);
  expect(group([...read(old), ...read(fresh)])).toEqual([{ key: 'script-src-attr | /orders/:n | inline', count: 2, sample: 'openMap()' }]);
});

test('extensions are not our problem', () => {
  const noise = read([{ type: 'csp-violation', body: { documentURL: 'https://ball.example/', effectiveDirective: 'script-src-elem', blockedURL: 'inline', sourceFile: 'chrome-extension://abcdef/content.js' } }]);
  expect(group(noise)).toEqual([]);
});

test('the server takes reports, and does not fall over nonsense', async () => {
  const got = [], at = await start({ onReport: r => got.push(r) });
  const send = body => fetch(at + '/csp-reports', { method: 'POST', body });
  expect((await send(JSON.stringify(fresh))).status).toBe(204);
  expect((await send('hello')).status).toBe(204);
  expect((await send('x'.repeat(200_000))).status).toBe(204);
  expect(got).toHaveLength(1);
});

test('fingerprints for a stored page', () => {
  const html = \`<script>start()</script><script src="/a.js"></script><script>start()</script>\`;
  expect(hashes(html)).toEqual(["'sha256-DIm7WJS6ZKDYe5qFLPy+h4JFI9Bol5QmYC57mt3Fb00='"]);   // the same as openssl
  expect(hashes(html.replaceAll('start()', 'start() '))).not.toEqual(hashes(html));      // one space, another fingerprint
});

test('nonces are long and never repeated', () => {
  expect(Buffer.from(newNonce(), 'base64')).toHaveLength(16);
  expect(headers({ nonce: 'a', enforce: true })['content-security-policy']).not.toMatch(/unsafe/);
});`,
        notes: [
          'These 8 tests passed with Vitest 5.1.2 on Node 24, the ones with the server over real connections on the same computer.',
          'No real browser was used here. Whether your page runs under the policy can only be seen in one.'
        ] }
    ],
    demos: [
      {
        title: 'Which scripts run?',
        intro: 'Choose a policy. The first three scripts are yours, the last three were injected by an attacker.',
        markup: `<div class="demo-controls"><label>Policy <select class="sc-policy"><option value="none">no policy</option><option value="list">list of names, 'unsafe-inline'</option><option value="names">list of names, without it</option><option value="nonce">nonce</option><option value="strict" selected>nonce, 'strict-dynamic'</option></select></label><label class="sc-check"><input type="checkbox" class="sc-forget"> nonce forgotten at tickets.js</label></div>
          <div class="demo-stage"><code class="sc-line"></code><ul class="sc-list"></ul></div><p class="demo-readout sc-read" aria-live="polite"></p>`,
        css: '.sc-check{flex-direction:row!important;align-items:center;gap:6px!important}.sc-line{display:block;overflow-wrap:anywhere;margin-bottom:12px}.sc-list{list-style:none;margin:0;padding:0;display:grid;gap:7px}.sc-list li{display:flex;justify-content:space-between;gap:12px;border:1px solid #8791a7;border-radius:8px;padding:6px 11px}.sc-list li.sc-bad{border-color:#f87171;border-width:2px}.sc-list li.sc-good{border-color:#4ade80;border-width:2px}:root[data-theme="light"] .sc-list li.sc-bad{border-color:#b91c1c}:root[data-theme="light"] .sc-list li.sc-good{border-color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), LINE = { none: 'no header', list: "script-src 'self' 'unsafe-inline' cdn.example pay.example", names: "script-src 'self' cdn.example pay.example", nonce: "script-src 'nonce-r4nd0m'", strict: "script-src 'nonce-r4nd0m' 'strict-dynamic'" };
          function draw() {
            const p = $('.sc-policy').value, forgot = $('.sc-forget').checked, names = p === 'list' || p === 'names', strict = p === 'strict', open = p === 'none';
            const rows = [['tickets.js, our own file', true, open || names || !forgot], ['pay.example/v3.js, loaded by tickets.js', true, open || names || (strict && !forgot)], ['a piece of code in the head, written by us with the nonce', true, open || p === 'list' || !names], ['injected: code between script tags', false, open || p === 'list'], ['injected: a picture with onerror', false, open || p === 'list'], ['injected: old library from cdn.example', false, open || names]];
            G.put($('.sc-line'), LINE[p]); G.put($('.sc-list'), ...rows.map(([t, ours, runs]) => G.el('li', { class: runs === ours ? 'sc-good' : 'sc-bad' }, G.el('span', {}, t), G.el('strong', {}, runs ? 'runs' : 'stopped'))));
            const broken = rows.filter(r => r[1] && !r[2]).length, through = rows.filter(r => !r[1] && r[2]).length;
            G.put($('.sc-read'), (through ? through + ' of 3 attacks get through. ' : 'No attack gets through. ') + (broken ? broken + ' of our own scripts ' + (broken === 1 ? 'does' : 'do') + ' not run.' : 'All of our own scripts run.'));
          }
          ['.sc-policy', '.sc-forget'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Only the last policy stops all attacks and keeps the shop running. And if you forget the nonce, two things are gone at once: the file, and what it loads.'
      },
      {
        title: 'Friday at five, or after two weeks?',
        intro: 'These lines came in while the policy was only watching. Repair what is yours, then switch it to blocking.',
        markup: `<div class="demo-stage"><div class="sr-list"></div></div><div class="demo-controls"><button type="button" class="sr-go">Switch to blocking</button><button type="button" class="sr-back">Back to watching</button></div><p class="demo-readout sr-read" aria-live="polite"></p>`,
        css: '.sr-list{display:grid;gap:8px}.sr-item{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;border:1px solid #8791a7;border-radius:8px;padding:8px 12px}.sr-item.sr-done{border-color:#4ade80}.sr-item.sr-broken{border-color:#f87171;border-width:2px}:root[data-theme="light"] .sr-item.sr-done{border-color:#15803d}:root[data-theme="light"] .sr-item.sr-broken{border-color:#b91c1c}.sr-item code{font-size:.85em;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s); let blocking = false;
          const items = [
            { n: '14,100', line: 'script-src-elem | / | chrome-extension', repair: 'Ignore it', ours: false, breaks: '' },
            { n: '3,800', line: 'script-src-attr | /tables | inline "openMap()"', repair: 'Move onclick into a file', ours: true, breaks: '"Choose a table" does nothing' },
            { n: '1,900', line: 'script-src-elem | / | chat.example/box.js', repair: 'Add the nonce', ours: true, breaks: 'the help chat is gone' },
            { n: '310', line: 'form-action | /pay | https bank.example', repair: 'Add the bank', ours: true, breaks: 'nobody can pay' }
          ].map(i => ({ ...i, done: false }));
          function draw() {
            G.put($('.sr-list'), ...items.map(i => G.el('div', { class: 'sr-item' + (i.done ? ' sr-done' : blocking && i.ours ? ' sr-broken' : '') }, G.el('span', {}, G.el('strong', {}, i.n + ' '), G.el('code', {}, i.line)), i.done ? G.el('span', {}, i.ours ? 'repaired' : 'filtered') : G.el('button', { type: 'button', onclick: () => { i.done = true; draw(); } }, i.repair))));
            const left = items.filter(i => i.ours && !i.done);
            $('.sr-go').disabled = blocking; $('.sr-back').disabled = !blocking;
            G.put($('.sr-read'), blocking ? (left.length ? 'Blocking, and broken: ' + left.map(i => i.breaks).join('; ') + '.' : 'Blocking, and the shop works. Now sleep well on Friday.') : 'Watching. The shop works. ' + (left.length ? left.length + ' of our own things would break.' : 'Nothing of ours would break.'));
          }
          $('.sr-go').addEventListener('click', () => { blocking = true; draw(); }); $('.sr-back').addEventListener('click', () => { blocking = false; draw(); }); draw();
        },
        read: 'Switch it on at once and see what Ottilie saw. The largest number is not your problem, and the smallest one is the most expensive.'
      }
    ],
    mistakes: [
      { wrong: 'We have a CSP, so XSS is solved.', right: 'It is the second wall. Text from outside must still go into the page as text.' },
      { wrong: 'I add `\'unsafe-inline\'` until the errors are gone.', right: 'Then injected code runs as well. Move handlers into files, and give your own code the nonce.' },
      { wrong: 'The nonce is made once, when the server starts.', right: 'Then everybody can read it in the page. It is new for each answer.' },
      { wrong: 'The page with the nonce is stored by the CDN.', right: 'All visitors get the same nonce. Use `no-store`, or hashes for stored pages.' },
      { wrong: 'We test it on our own computers and switch it on.', right: 'You do not know all pages, partners and old links. Let it watch for some weeks.' },
      { wrong: 'HSTS with a year, all subdomains and preload, on the first day.', right: 'One forgotten host without https is locked out for months. Begin with five minutes.' },
      { wrong: 'After the start, we turn the reports off.', right: 'They are your alarm for the next script that somebody adds.' }
    ],
    say: [
      'A CSP is a second wall against XSS. I use a nonce, new for each answer, with `strict-dynamic`, `object-src \'none\'` and `base-uri \'none\'`. I do not use lists of addresses, because big public servers have something for every attacker.',
      'I send the easy headers at once: `frame-ancestors`, `nosniff`, `Referrer-Policy`. HSTS starts with minutes and grows to a year.',
      'The script policy starts as Report-Only for at least two weeks. I filter out extensions, group by rule, page and cause, and repair what is ours.',
      'Then it blocks for five percent, and I compare sales and not reports. After that for everybody, with a switch back. The reports stay on for ever.'
    ],
    follow: [
      ['Can you put a CSP into a meta tag?', 'Yes, for a page without control over the headers, and with limits. `frame-ancestors`, the reports and the mode that only watches do not work there. And the tag protects only what comes after it in the document. So I use it only where there is no other way, for example with a simple host for static files, and then with hashes.'],
      ['What about styles? Do you need a nonce for them too?', 'I would leave them for later. Foreign CSS can do some harm: hide things, or guess values in fields with clever selectors. But scripts are far more dangerous, and many libraries write styles into the page. So first the strict rule for scripts, and `style-src` in a second round, watching first. If a library cannot do without inline styles, I accept `\'unsafe-inline\'` **for styles only**, and write down why.'],
      ['How does `strict-dynamic` work with a bundler that loads parts later?', 'It is made for this. The start file has the nonce, creates script elements for the parts, and those may run. This also holds for a normal `import()`. What does not work: tags that are written into the HTML with `innerHTML` or `document.write`. And the tags for preloading modules in the HTML also need the nonce, so I check the finished page.'],
      ['Somebody says: "Our app only has one page, and it is static. How do we get a nonce?"', 'Not at all. A static file cannot have a value that is new for each answer. Use hashes: the build makes the fingerprint of each inline script and writes the header. For the start file, a small inline script with a hash can load it, together with `strict-dynamic`. Another way is a small function at the edge that puts a nonce into the file for each request, but then the finished page is no longer cached as it is.'],
      ['How do Trusted Types belong to this?', 'They are the next step inside of the policy. The nonce stops foreign script **tags**. Trusted Types stop dangerous **places in your own code**: `innerHTML = text` throws an error, unless the value went through a checked function. All current browsers have known them since February 2026. I would introduce them the same way: watch, group, repair, block. The guide on Trusted Types goes through it.']
    ],
    quiz: [
      ['An attacker gets `<script>steal()</script>` into your page. The policy is `script-src \'nonce-abc\'`. What happens?', 'The script does not run, because it has no nonce. The hole is still there and must be repaired.'],
      ['Why is `https://cdn.jsdelivr.net` in the list a problem?', 'Every published library lies there, also old ones with holes that an attacker can use.'],
      ['`\'unsafe-inline\'` and a nonce stand in the same rule. What do current browsers do?', 'They ignore `\'unsafe-inline\'`. It counts only in very old browsers.'],
      ['Which header blocks nothing and still tells you everything?', '`Content-Security-Policy-Report-Only`.'],
      ['14,000 reports come from `chrome-extension:`. What do you do?', 'Filter them. They come from programs of the visitors and are not a mistake in your page.'],
      ['You sent HSTS for a year, and now a subdomain has no https. Can you take it back?', 'Only slowly. `max-age=0` reaches each browser at its next successful visit over https. Repairing the certificate is faster.'],
      ['The page is stored on a CDN. Nonce or hash?', 'Hash. A stored nonce would be the same for all visitors.']
    ],
    takeaways: [
      'A CSP is the second wall, never the first.',
      'Lists of names are weak. A nonce for each answer is strong.',
      '`strict-dynamic` lets your own scripts load others.',
      'Easy rules block today, the script rule watches first.',
      'Most reports are noise. Filter, take names out, group.',
      'Block for a few first, and look at sales.',
      'HSTS begins with five minutes.',
      'Keep the reports for ever. They are an alarm.'
    ],
    related: ['xss', 'trusted-types-dom-sinks', 'supply-chain-third-party-sri', 'cookies-samesite-csrf', 'client-feature-flags-no-flicker'],
    staff: [
      'Keep the tag manager away from the page where people pay.',
      'Define all headers in one file, and test them at the real address.',
      'Check the policy in the pipeline, and look for `unsafe-inline`.',
      'Say openly where the effort is not worth it.'
    ],
    sources: [
      ['MDN: Content Security Policy', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP'],
      ['W3C: Content Security Policy Level 3', 'https://www.w3.org/TR/CSP3/'],
      ['web.dev: Mitigate cross-site scripting with a strict CSP', 'https://web.dev/articles/strict-csp'],
      ['Google: csp_evaluator', 'https://github.com/google/csp-evaluator'],
      ['OWASP: HTTP Security Response Headers Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html'],
      ['MDN: Strict-Transport-Security', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security'],
      ['MDN: form-action', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/form-action'],
      ['Helmet', 'https://helmetjs.github.io/']
    ],
    portal: {
      good: [
        'Strict CSP: nonce new per response + `strict-dynamic`, `object-src none`, `base-uri none`; no domain lists (public CDNs host old vulnerable libraries), no `unsafe-inline`. Cached pages use hashes. Second layer only: output encoding stays first.',
        'Rollout: easy headers now (`frame-ancestors`, `nosniff`, `Referrer-Policy`, HSTS from 300 s up), script policy as Report-Only beside them for 2+ weeks, drop extension noise, strip ids and queries, group by rule + page + cause, fix, enforce for 5%, compare sales, then all. Keep reports on.'
      ],
      code: { lang: 'js', tags: ['security', 'http'], src: "import { randomBytes } from 'node:crypto';\nconst newNonce = () => randomBytes(16).toString('base64');      // new for EVERY answer\n\n// Easy rules block from day one. The script rule only watches, until enforce is true.\nfunction policies({ nonce, enforce = false, partners = [] }) {\n  const easy = [\"object-src 'none'\", \"base-uri 'none'\", \"frame-ancestors 'none'\"];\n  const scripts = [\n    `script-src 'nonce-${nonce}' 'strict-dynamic' 'report-sample'`,\n    `form-action ${[\"'self'\", ...partners].join(' ')}`,\n    'report-uri /csp-reports',                                  // older browsers\n    'report-to csp',                                            // newer ones, needs Reporting-Endpoints\n  ];\n  return {\n    'content-security-policy': [...easy, ...(enforce ? scripts : [])].join('; '),\n    ...(enforce ? {} : { 'content-security-policy-report-only': scripts.join('; ') }),\n    'reporting-endpoints': 'csp=\"/csp-reports\"',\n    'x-content-type-options': 'nosniff',\n    'referrer-policy': 'strict-origin-when-cross-origin',\n    'strict-transport-security': 'max-age=300',                 // raise slowly to a year\n  };\n}" }
    }
  });
})();
