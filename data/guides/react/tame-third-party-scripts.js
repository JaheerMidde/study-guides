(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('tame-third-party-scripts', {
    schema: 3,
    id: 'tame-third-party-scripts',
    track: 'react',
    order: 27,
    level: 'Hard',
    title: 'Third-party scripts own 60% of main-thread time: tame them without losing the business',
    concepts: ['performance', 'browser', 'architecture', 'governance'],
    verified: '2026-12-29',
    goal: 'After this guide you can measure what third-party scripts really cost, choose one of five ways for each, and prevent them from piling up again.',
    ask: ['How do we know the 60 percent: from a test or from real visits?', 'Who has put the scripts in, and what are they used for?', 'Is there a tag manager?', 'What does the law say about consent?'],
    plain: 'Your own code is quick. Still, the page is slow: 60 percent of the computing time belongs to third-party scripts, for chat, statistics, advertising and recordings. You cannot simply delete them, because others in the company need them. What do you do?',
    start: {
      know: 'You know `<script>` and that JavaScript can do only one thing at a time.',
      need: 'A third-party script works in the **same line** as your code. While it is running, no click is answered. So for each script ask: does it have to run here, now, and for everybody?'
    },
    words: [
      ['Third-party script', 'Code from another company on your page.'], ['Main thread', 'The one line in which all JavaScript runs.'], ['Tag manager', 'A script that loads other scripts.'], ['Pixel', 'A small message such as "has bought", for advertising.'], ['Session recording', 'Records what visitors do.'], ['Facade', 'A light picture of a thing that loads the real one only on a click.'], ['Sampling', 'Only for a part of the visits.'], ['Server-side tagging', 'Your server passes the message on.'], ['Web worker', 'A second line for JavaScript.'], ['Consent', 'The visitor has agreed.'],
      ['SRI', 'Short for Subresource Integrity. A fingerprint in the tag. If the file has changed, the browser does not run it.'],
      ['Resource hint', 'A line in the head that prepares a connection or a file.']
    ],
    big: [
      { figure: 'line' },
      { ordered: ['Measure each one by itself.', 'Why `async` is not enough.', 'Four questions to each script.', 'Five ways.', 'Rules, so that it stays that way.'] }
    ],
    lesson: [
      {
        title: 'Who costs how much?',
        body: [
          { word: ['Third-party script', 'It is loaded from another address, but runs in your page, with all rights and in the same line.'] },
          { word: ['Tag manager', 'A program such as Google Tag Manager. Marketing enters scripts there without a developer. In the list it looks as if **it** were slow, but mostly it is what it loads.'] },
          'So measure by **leaving out**: load the page once with everything, and once without this one script. The difference is what it costs:',
          { lines: { title: 'measure.spec.js (Playwright)', lang: 'js', rows: [
            ['const suspects = [\'chat.example\', \'record.example\', \'ads.example\'];', 'The websites from which the scripts come.'],
            ['async function busy(page, blocked) {', 'Measures how long scripts keep the browser busy, with one of them switched off.'],
            ['  if (blocked) await page.route(\'**://*.\' + blocked + \'/**\', route => route.abort());', 'Block all requests to this website, if we want to measure without it.'],
            ['  const client = await page.context().newCDPSession(page);', 'A direct line to the developer tools of the browser.'],
            ['  await client.send(\'Performance.enable\');', 'Switch on the measurements.'],
            ['  await page.goto(\'/\');', 'Open the start page.'],
            ['  await page.waitForTimeout(5000);', 'Wait five seconds, because many scripts begin late.'],
            ['  const { metrics } = await client.send(\'Performance.getMetrics\');', 'Fetch all measured values.'],
            ['  return metrics.find(m => m.name === \'ScriptDuration\').value * 1000;', 'Take the total time of all scripts. It is in seconds, so multiply by 1000 for milliseconds.'],
            ['}', '']
          ] } },
          { think: { q: 'Your test measures only 10 percent, real visits 60. Why?', a: 'The test did not click on "Accept" in the cookie banner. Many scripts start only afterwards. So measure with **and** without consent.' } }
        ]
      },
      {
        title: 'Why async is not enough',
        body: [
          '"They are all `async`, so they cost nothing." Unfortunately not.',
          { word: ['Main thread', '`async` means: do not wait for the **loading**. But afterwards the script still **runs** in the same line as everything else.'] },
          { stepper: 'async' },
          { play: { id: 'block', title: 'Try it: who is blocking?', height: 120, run: true, html: "<button id=\"start\">Start a third-party script</button>\n<button id=\"click\">Click me: <span id=\"n\">0</span></button>\n<p id=\"out\" aria-live=\"polite\"></p>\n\n<script>\nclick.onclick = () => { n.textContent = Number(n.textContent) + 1; };\nstart.onclick = () => {\n  out.textContent = 'It is running …';\n  setTimeout(() => {                                   // was loaded without waiting\n    const end = performance.now() + 2000;\n    while (performance.now() < end);                   // but it runs here\n    out.textContent = 'Finished.';\n  }, 50);\n};\n</script>", task: 'Press Start, and then quickly the other button several times. When does the number react?' } },
          'So with `async` the page becomes visible sooner (LCP better), but the block hits the clicks (INP worse).',
          { think: { q: 'And what does `defer` change?', a: 'Only the time: after the HTML, in order. The work remains the same.' } }
        ]
      },
      {
        title: 'Four questions',
        body: [
          'Take the list and ask these for each script, in this order. The first "no" already gives you the way:',
          { table: { title: 'Question and way', head: ['Question', 'If not'], rows: [
            ['Does anybody still use the results?', 'delete'],
            ['Must it run in the browser?', 'to the server'],
            ['Does **every** visitor need it?', 'facade, or only a part'],
            ['Must it be there at the start?', 'later']
          ] } },
          'The first question brings the most. In almost every company there are scripts for a tool that was cancelled two years ago.',
          { demo: 0 },
          { think: { q: 'Whom do you ask, "Does anybody still use this?"', a: 'The person who had it put in, or the head of that department. If nobody answers: switch it off for two weeks, announce it, and look who gets in touch.' } }
        ]
      },
      {
        title: 'Facade: the chat',
        body: [
          'The chat costs 400 KB and half a second of computing time, and two of a hundred visitors use it.',
          { word: ['Facade', 'Show your own button that looks the same. Only anyone who presses it loads the real chat:'] },
          { lines: { title: 'Chat.jsx', lang: 'jsx', rows: [
            ['\'use client\';', 'Clicks and state need the browser.'],
            ['import Script from \'next/script\';', 'The component that loads scripts at the right time.'],
            ['import { useState } from \'react\';', 'The hook for the two states.'],
            ['export function Chat() {', 'Our light stand-in for the chat.'],
            ['  const [wanted, setWanted] = useState(false);', 'Has the user asked for the chat?'],
            ['  const [ready, setReady] = useState(false);', 'Is the real chat ready?'],
            ['  return (', ''],
            ['    <>', ''],
            ['      {!ready && (', 'Until then, show our own light button.'],
            ['        <button className="chat" onClick={() => setWanted(true)} disabled={wanted}>', 'A click only remembers the wish. After that the button is disabled, so nobody clicks twice.'],
            ['          {wanted ? \'Opening the chat …\' : \'Chat with us\'}', 'The text shows that something is happening.'],
            ['        </button>', ''],
            ['      )}', ''],
            ['      {wanted && (', 'Only after the click does the real script get onto the page.'],
            ['        <Script src="https://chat.example/widget.js"', 'Load it from the provider.'],
            ['          onReady={() => { setReady(true); window.ExampleChat.open(); }}', 'It is ready: hide our button and open the chat at once.'],
            ['          onError={() => setWanted(false)} />', 'Loading failed: back to the beginning, so that the user can try again.'],
            ['      )}', ''],
            ['    </>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          'Important: the first click must not get lost. After loading, the chat opens **by itself**. And the button says that something is happening.',
          'The same works for videos (a picture with a play button) and maps (a picture of the map).',
          { think: { q: 'Support is afraid that fewer people will write. What do you suggest?', a: 'A test: half the visitors with the facade, half without, for two weeks. Then compare the number of chats **and** orders. Numbers instead of opinions.' } }
        ]
      },
      {
        title: 'Connect in advance',
        body: [
          'A third-party script comes from another domain. Before the first byte arrives, the browser has to find the address and make an encrypted connection. On a phone that is easily 300 ms, for **each** domain.',
          { word: ['Resource hint', 'You tell the browser beforehand: "We will soon need this address." It then makes the connection while it has nothing else to do.'] },
          { lines: { title: 'The three hints', lang: 'html', rows: [
            ['<link rel="dns-prefetch" href="https://chat.example">', 'Only look up the address. Costs almost nothing.'],
            ['<link rel="preconnect" href="https://pay.example">', 'Address **and** connection. For the one or two that are needed for certain.'],
            ['<link rel="preload" href="https://pay.example/sdk.js" as="script">', 'Even fetch the file. Only if it is needed at once.']
          ] } },
          'The mistake is easy to guess: someone writes `preconnect` for all twelve domains. Each connection costs computing time and takes the line away from your own photo. Browsers also close it again after about ten seconds if nobody uses it.',
          'Together with the facade it becomes elegant. The connection begins when the mouse comes near the chat button, and the script itself only at the click:',
          { lines: { title: 'prepare the chat', lang: 'jsx', rows: [
            ['const prepare = () => {', 'Prepares the connection.'],
            ['  if (document.querySelector(\'link[data-chat]\')) return;', 'It has been done already, so stop. We recognise it by the attribute `data-chat`.'],
            ['  const link = document.createElement(\'link\');', 'Create a `<link>` element.'],
            ['  link.rel = \'preconnect\';', '`preconnect` means: only make the connection, do not load anything yet.'],
            ['  link.href = \'https://chat.example\';', 'To this website.'],
            ['  link.dataset.chat = \'\';', 'Leave the mark that we look for above.'],
            ['  document.head.append(link);', 'Now put it into the page. The browser begins at once.'],
            ['};', ''],
            ['<button onPointerEnter={prepare} onFocus={prepare} onClick={() => setWanted(true)}>Chat with us</button>', 'The mouse or the keyboard reaches the button: prepare. This saves a few tenths of a second before the click.']
          ] } },
          { think: { q: 'You have a `preconnect` for a font server, but the font is still fetched over a new connection. Why?', a: 'Fonts are fetched without cookies, in the CORS mode. This is another connection. Write `crossorigin` into the hint as well.' } }
        ]
      },
      {
        title: 'To the server, or only a part',
        body: [
          { word: ['Pixel', 'Advertising networks want to know: "This order came from your advertisement." For this, five companies each load a script.'] },
          { word: ['Server-side tagging', 'Instead the browser sends **one** message to your own server, and the server passes it on to all five. Zero third-party scripts.'] },
          { word: ['Consent', 'But careful: this changes nothing about the law. The same data go to the same companies. So the server must check the consent, before it passes anything on.'] },
          { word: ['Session recording', 'A tool that takes down what visitors do, so that you can watch it later. It is one of the most expensive.'] },
          { word: ['Sampling', 'For this, five of a hundred visits are enough. Draw lots once per visit.'] },
          'Back to the advertising. This is what passing on looks like:',
          { play: { id: 'one', title: 'Try it: one message instead of five scripts', js: "const partners = {\n  ads1: e => ({ to: 'ads-one', what: e.name, amount: e.amount }),\n  ads2: e => ({ to: 'ads-two', kind: e.name === 'bought' ? 'purchase' : e.name }),\n  stats: e => ({ to: 'statistics', name: e.name }),\n};\n\n// on YOUR server\nfunction passOn(event, consent) {\n  return Object.entries(partners)\n    .filter(([name]) => consent[name.startsWith('ads') ? 'advertising' : 'statistics'])\n    .map(([, translate]) => translate(event));\n}\n\nconst event = { name: 'bought', amount: 120, email: 'asha@example.com' };\nconsole.log(passOn(event, { statistics: true, advertising: true }));\nconsole.log(passOn(event, { statistics: true, advertising: false }));", task: 'The mail address is in the event but not in the messages. Which advantage of your own server do you see here?' } },
          { think: { q: 'How do you convince marketing that the new numbers are right?', a: 'Let both run at the same time for two weeks and compare. Only then take the old ones out.' } }
        ]
      },
      {
        title: 'The rest, at the right time',
        body: [
          'What remains must run in the browser, but not immediately. Next.js has three times to choose from:',
          { table: { title: '`strategy` in next/script', head: ['Value', 'When', 'For what'], rows: [
            ['`beforeInteractive`', 'before everything', 'almost never: consent banner'],
            ['`afterInteractive`', 'right after hydration', 'statistics'],
            ['`lazyOnload`', 'when nothing else is going on', 'everything that can wait']
          ] } },
          { word: ['Web worker', 'And could one not move everything to a second line? Tools such as Partytown try this. But a worker has no access to the page, and so chats and editors break. Good at most for pure statistics, and only after testing.'] },
          { demo: 1 },
          { think: { q: 'A company writes: "Our script must be the first thing in the head." What do you do?', a: 'Ask what really breaks if it comes later. Mostly nothing. This sentence is in every manual, because each one wants to be first.' } }
        ]
      },
      {
        title: 'So that it stays that way',
        body: [
          'Without rules everything is as before after a year. You need four things:',
          { ordered: ['A **list** in the repository: name, owner, purpose, end date.', 'A **common limit**, for example 300 ms of computing time for all together. Anyone who wants something new must make room.', 'A **test every night** against the real page, with consent. A new address that is not on the list gives an alarm.', 'Four times a year: go through the list, delete what has expired.'] },
          { play: { id: 'check', title: 'Try it: the nightly test', js: "const list = [\n  { host: 'stats.example', owner: 'Asha', until: '2027-12-31', ms: 90 },\n  { host: 'chat.example', owner: 'Ravi', until: '2027-02-28', ms: 0 },\n];\nconst found = [{ host: 'stats.example', ms: 85 }, { host: 'chat.example', ms: 0 }, { host: 'new-ads.example', ms: 340 }];\nconst today = '2027-03-05', limit = 300;\n\nfor (const f of found) {\n  const entry = list.find(e => e.host === f.host);\n  if (!entry) console.log('ALARM  unknown:', f.host, f.ms + ' ms');\n  else if (entry.until < today) console.log('ASK   ', entry.owner + ':', f.host, 'expired on', entry.until);\n}\nconst sum = found.reduce((s, f) => s + f.ms, 0);\nconsole.log('together', sum, 'of', limit, 'ms', sum > limit ? 'TOO MUCH' : 'fine');", task: 'Which department would you give the limit to, so that it decides itself what is more important?' } },
          { think: { q: 'Why do developers not simply forbid the tag manager?', a: 'Then every small change would need a release, and people look for secret ways. Better: it stays, but the nightly test sees everything that goes in.' } }
        ]
      },
      {
        title: 'What may a third-party script do?',
        body: [
          'Speed is one side. The other one is **trust**: a third-party script runs with all the rights of your page. It can read what someone types, also a card number. And its owner can change it any day, without asking you.',
          'Two locks help. The first one checks the **contents**:',
          { word: ['SRI', 'You write a fingerprint of the file into the tag. The browser calculates it again. If a single letter has changed, the script does not run.'] },
          { code: { label: 'with a fingerprint', lang: 'html', src: "<script src=\"https://cdn.example/slider@4.2.0/slider.js\"\n        integrity=\"sha384-oqVuAfXRKap7fdgcCY5uykM6+R9GqQ8K…\"\n        crossorigin=\"anonymous\" defer></script>", notes: ['This only works for files with a **fixed version**. A tag manager changes all the time, so its fingerprint would never fit.'] } },
          'The second one decides about the **addresses**: the Content Security Policy (CSP). It names the origins from which scripts may come, and also the ones to which data may be sent:',
          { code: { label: 'as a header', lang: 'http', src: "Content-Security-Policy: script-src 'self' https://pay.example; connect-src 'self' https://pay.example", notes: ['**`connect-src`** is often forgotten. It prevents a changed script from sending what it has read to an unknown server.'] } },
          { play: { id: 'sri', title: 'Try it: the fingerprint', task: 'Change one letter in the second text. Would a visitor notice the difference?', js: "const print = text => { let h = 5381; for (const c of text) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(16); };   // a toy, not sha384\n\nconst tested = \"function slide(){move()}\";\nconst integrity = print(tested);\n\nfor (const arrived of [\"function slide(){move()}\", \"function slide(){move();send(card.value)}\"]) {\n  console.log(print(arrived) === integrity ? 'runs   ' : 'BLOCKED', arrived);\n}" } },
          'For pages on which people pay, this is no longer a matter of taste. The rules of the card companies (PCI DSS) demand a list of all scripts on the payment page and a check whether they have changed.',
          { think: { q: 'The chat company says: "Please remove our script from your CSP, it blocks new functions." What do you do?', a: 'Ask which addresses they need, look at them, and add exactly those. The CSP has done its work: it has shown that the script wants to load something new.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Security', body: [
        'A third-party script can read everything on the page, also what someone types. On payment pages only what is absolutely necessary should run. A Content Security Policy limits from where scripts may come.'
      ] },
      { title: 'If their server is slow', body: [
        'A script without `async` in the head stops your page if the third-party server does not answer. Block the address once in a test, and look whether your page still works.'
      ] },
      { title: 'Recordings of visits', body: [
        'They often take down every change on the page. This is particularly expensive in large lists. Leave out areas, and never record input fields.'
      ] },
      { title: 'From the field', body: [
        'The "long animation frames" of the browser name the script and its address. So you see in real visits which third-party one is holding up the clicks.'
      ] }
    ],
    walk: [
      'An example with numbers, before and after:',
      { play: { id: 'plan', title: 'The plan for eight scripts', js: "const scripts = [\n  ['old test tool',  310, 'delete',  0],\n  ['heatmap',        220, 'delete',  0],\n  ['advert 1',       180, 'server',  0],\n  ['advert 2',       160, 'server',  0],\n  ['variant tests',  240, 'server',  0],\n  ['recording',      420, 'only 5 %', 21],\n  ['chat',           480, 'facade',  10],\n  ['statistics',      90, 'later',   90],\n];\nlet before = 0, after = 0;\nfor (const [name, ms, way, left] of scripts) {\n  console.log(name.padEnd(15), String(ms).padStart(4), 'ms ->', way.padEnd(9), left, 'ms');\n  before += ms; after += left;\n}\nconst own = 1400;\nconst share = foreign => Math.round(foreign / (foreign + own) * 100) + ' %';\nconsole.log('before:', before, 'ms,', share(before), '| after:', after, 'ms on average,', share(after));", task: 'Nobody has lost a function. Which of the lines would you begin with, and why?' } },
      { lines: { title: 'Why this way?', lang: 'text', rows: [
        ['delete', 'Nobody could say what they are for.'],
        ['server', 'Only messages, nobody has to see anything.'],
        ['only 5 %', 'Enough recordings to learn from.'],
        ['facade', 'Two of a hundred press it. On average 10 ms are left.'],
        ['later', 'Small and needed. It may stay.']
      ] } },
      'In the end look not only at milliseconds but at what counts for the company: orders, chats, complaints. That is what convinces the others.'
    ],
    mistakes: [
      { wrong: '"It is `async`, so it costs nothing."', right: 'It does not block loading, but it blocks clicks.' },
      { wrong: 'Blaming the tag manager.', right: 'Measure what it loads, one by one.' },
      { wrong: 'Deleting everything without asking.', right: 'First ask what it is for, and offer a cheaper way.' },
      { wrong: '"On the server we need no consent."', right: 'The same data, the same rules.' },
      { wrong: 'Cleaned up, finished.', right: 'List, limit, nightly test.' },
      { wrong: '`preconnect` for every third-party domain.', right: 'Only for one or two that are certainly needed soon. For others `dns-prefetch` or nothing.' }
    ],
    say: [
      'First I measure each script by leaving it out, with consent given. Then I have a list with costs, and look for an owner for each one.',
      '`async` is not enough: the script still runs on the main thread, like the clicks.',
      'I ask four questions: does anybody need it, must it run in the browser, does everybody need it, must it be there at the start? From this follow: delete, server, facade or a part, later.',
      'So that it stays that way, there is a list with owner and end date, a common limit, and a test every night.'
    ],
    follow: [
      ['How do you begin if you have only one day?', 'Measure, and look for the dead ones. Deleting costs nothing and hurts nobody.'],
      ['What do you say to "Without this tool we are blind"?', 'I ask which decision was last made with it. If there is one, we look for a cheaper way to the same number.'],
      ['Who decides about new scripts?', 'One person each from marketing, development and data protection, with the common limit as a rule. Quickly, otherwise they are bypassed.'],
      ['Does it help to host the scripts ourselves?', 'It saves a connection, but not the running. And you no longer receive updates. Only for simple, small ones.'],
      ['How do you protect yourself against a changed third-party script?', 'Files with a fixed version get a fingerprint with `integrity`. For all others a CSP limits from where scripts may come and to where they may send. On payment pages as few as possible.'],
      ['What does `preconnect` do?', 'It makes the connection to another domain in advance: address, TCP and TLS. This saves some hundred milliseconds when the file is needed.']
    ],
    quiz: [
      ['What does `async` change, and what not?', 'Loading does not block any more, running does.'],
      ['How do you measure one single script?', 'Load the page with and without it.'],
      ['What is a facade?', 'A light picture that loads the real thing on a click.'],
      ['For what is five percent enough?', 'For session recordings.'],
      ['Does server-side tagging replace consent?', 'No.'],
      ['What belongs in the list?', 'Name, owner, purpose, end date.'],
      ['For which scripts does SRI not work?', 'For those that change without a new address, such as a tag manager.']
    ],
    takeaways: [
      'Measure by leaving out.',
      'Async does not help clicks.',
      'Four questions, five ways.',
      'Talk to those who need it.',
      'List, limit, nightly test.'
    ],
    figures: [
      {
        id: 'line', viewBox: '0 0 360 170', title: 'One line for all',
        desc: 'Main thread: own 0.6 s, chat, ads, recording. A click in the middle waits until ads finish.',
        caption: 'The click has to wait, no matter whose script is running.',
        svg: `${[['own', 60, 'f-blue'], ['chat', 74, 'f-red'], ['adverts', 82, 'f-red'], ['record', 78, 'f-red'], ['own', 46, 'f-blue']].reduce((o, [n, w, c]) => { o.s += `<rect class="${c}" x="${o.x}" y="50" width="${w - 3}" height="50" rx="5"/>` + T(o.x + w / 2 - 1, 80, n, 'd-bold d-mid'); o.x += w; return o; }, { x: 10, s: '' }).s}${T(108, 24, 'click', 'd-bold d-mid')}${A('M108 30 V47')}${A('M108 130 H302')}${T(204, 152, 'waits until here', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'async', viewBox: '0 0 360 160', title: 'What async really does',
        desc: 'Without: HTML stops, load, run, HTML goes on. With async: HTML goes on while loading, but running still blocks a click.',
        svg: frames([[0, 'Without async: the HTML stops while the script is loaded and run.'], [1, 'With async: loading happens beside it. The page is visible sooner.'], [2, 'But running happens in the same line. A click at this moment waits.']].map(([n, t]) => [t, `${T(8, 34, 'page', 'd-dim d-small')}${T(8, 92, 'network', 'd-dim d-small')}${n === 0 ? B(60, 14, 60, 34, 'f-blue', 'HTML') + B(214, 14, 60, 34, 'f-red', 'run') + B(278, 14, 72, 34, 'f-blue', 'HTML') + B(122, 72, 90, 34, 'f-yellow', 'load') : B(60, 14, 130, 34, 'f-blue', 'HTML') + B(194, 14, 80, 34, 'f-red', 'run') + B(278, 14, 72, 34, 'f-blue', 'click') + B(100, 72, 90, 34, 'f-yellow', 'load')}${n === 2 ? A('M210 136 V52') + T(210, 152, 'click', 'd-bold d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Which way for this script?',
        intro: 'Answer the four questions.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="fw-1" checked> someone uses the results</label><label><input type="checkbox" class="fw-2" checked> must run in the browser</label><label><input type="checkbox" class="fw-3"> every visitor needs it</label><label><input type="checkbox" class="fw-4"> must be there at the start</label></div><div class="demo-stage"><b class="fw-o"></b></div><p class="demo-readout fw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['Delete', 'The best script is the one that is not there.'], ['To the server', 'One message from the browser, and your server passes it on. Check the consent there.'], ['Facade, or only for a part', 'Chat, video, map: on a click. Recordings: five percent.'], ['Later', 'lazyOnload, when nothing else is going on.'], ['Now, but with a limit', 'Rare: for example the consent banner. It counts towards the common limit.']];
          function draw() { const i = [1, 2, 3, 4].findIndex(n => !$('.fw-' + n).checked); const [o, r] = R[i < 0 ? 4 : i]; G.put($('.fw-o'), o); G.put($('.fw-r'), r); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('change', draw); draw();
        },
        read: 'The order is important. It is no use to load something later that nobody needs.'
      },
      {
        title: 'How long does the click wait?',
        intro: 'Third-party scripts run in the first five seconds. When does the visitor click?',
        markup: `<div class="demo-controls"><label>Third-party scripts <select class="cw-s"><option value="0">all at once</option><option value="1">with lazyOnload</option><option value="2">after cleaning up</option></select></label><label>Click after (tenths of a second) <input type="range" class="cw-t" min="0" max="50" value="12"></label></div><div class="demo-stage"><b class="cw-o"></b></div><p class="demo-readout cw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const B = [[[8, 13], [14, 18], [19, 23]], [[30, 35], [36, 40], [41, 45]], [[30, 31]]];
          function draw() { const t = +$('.cw-t').value, b = B[$('.cw-s').value].find(([a, e]) => t >= a && t < e); const w = b ? (b[1] - t) * 100 : 0; G.put($('.cw-o'), 'waits ' + w + ' ms: ' + (w <= 200 ? 'good' : w <= 500 ? 'needs work' : 'poor')); G.put($('.cw-r'), b ? 'A third-party script is just running. Even the quickest handler of yours must wait.' : 'The line is free at this moment.'); }
          for (const e of root.querySelectorAll('select, input')) e.addEventListener('input', draw); draw();
        },
        read: '"Later" moves the blocks. Only cleaning up makes them disappear.'
      }
    ],
    prereqs: [['core-web-vitals-lcp-inp-cls', 'which numbers suffer from third-party scripts'], ['inp-5000-filter-optimization', 'why a busy main thread delays every tap']],
    related: ['core-web-vitals-lcp-inp-cls', 'inp-5000-filter-optimization', 'lcp-38s-nextjs-pdp', 'lighthouse-ci-pipeline', 'use-client-bundle-bloat'],
    staff: [
      'Prove the benefit with your own experiment on bookings and chats, not with figures from an article.',
      'Run old and new data paths in parallel, with a common number for each event.',
      'Keep third-party scripts away from pages with payment and passwords.',
      'Give marketing a visible budget of its own, and keep a veto only for security and privacy.'
    ],
    sources: [
      ['web.dev: Efficiently load third-party JavaScript', 'https://web.dev/articles/optimizing-content-efficiency-loading-third-party-javascript'],
      ['Chrome for Developers: Lazy load third-party resources with facades', 'https://developer.chrome.com/docs/lighthouse/performance/third-party-facades'],
      ['Next.js Docs: Script component', 'https://nextjs.org/docs/app/api-reference/components/script'],
      ['Partytown: Trade-offs', 'https://partytown.qwik.dev/trade-offs/'],
      ['Google Tag Manager: Server-side tagging', 'https://developers.google.com/tag-platform/tag-manager/server-side'],
      ['MDN: Subresource Integrity', 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity']
    ],
    portal: {
      good: ['Measure each vendor by blocking it, with consent given. `async` only takes the loading out of the way, running still blocks clicks (INP). Questions: used at all, must run in the browser, needed by everybody, needed at the start?', 'Then delete, server-side tagging (consent is still checked), facade or sampling, `lazyOnload`. Keep it so: a list with owner and end date, a common limit, a nightly test against the real page.'],
      code: { lang: 'jsx', tags: ['performance', 'browser', 'architecture'], src: "const [wanted, setWanted] = useState(false);\nconst [ready, setReady] = useState(false);\n\n{!ready && (\n  <button onClick={() => setWanted(true)} disabled={wanted}>{wanted ? 'Opening the chat …' : 'Chat with us'}</button>\n)}\n{wanted && (\n  <Script src=\"https://chat.example/widget.js\"               // 400 KB, only for those who press\n    onReady={() => { setReady(true); window.ExampleChat.open(); }}\n    onError={() => setWanted(false)} />\n)}" }
    }
  });
})();
