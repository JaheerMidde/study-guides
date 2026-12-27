(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('devtools', {
    schema: 3,
    id: 'devtools',
    track: 'web',
    order: 11,
    level: 'Easy',
    title: 'Browser DevTools: inspect, debug and measure',
    concepts: ['devtools', 'debugging', 'performance'],
    verified: '2026-12-24',
    goal: 'After this guide you can open the DevTools, choose the right panel for a problem, and find out why something looks wrong, does not work or loads slowly.',
    ask: ['How do you find out **why an element looks wrong**?', 'How do you find a mistake in JavaScript with the **Console** and with **breakpoints**?', 'How do you check **requests**, and see what a slow connection does?', 'What do the **Performance**, **Application** and **Lighthouse** panels and **device mode** add?'],
    plain: 'My page does not do what I want. How do I find the reason?',
    start: {
      know: 'You know the basics of HTML, CSS and JavaScript.',
      need: 'Use a computer with Chrome or Edge. Phones have no DevTools. Open them now with **F12**, or with **Cmd + Option + I** on a Mac, and try each step on this page.'
    },
    words: [
      ['DevTools', 'Tools in the browser with which you look inside a page.'], ['Panel', 'One tab in the DevTools, such as Elements or Network.'], ['Console', 'The panel for error messages and your own output.'], ['Breakpoint', 'A mark on a line. The code stops there.'], ['Scope', 'All variables that exist at the place where the code stopped.'], ['Call stack', 'The list of functions that called each other to get here.'], ['Status code', 'A number that says how a request ended.'], ['Throttling', 'Making the connection or the processor slow on purpose.'], ['Cache', 'Files that the browser has saved from an earlier visit.']
    ],
    big: [
      'When something is wrong, beginners often change the code and hope. That takes long. The DevTools show you what the browser really did. Then you only have to compare: what did I expect, and what happened?',
      'There are many panels, but you do not have to know them all. **Start with the problem, and then choose the panel:**',
      { figure: 'which' },
      'Every step in this guide belongs to one of these problems.'
    ],
    lesson: [
      {
        title: 'It looks wrong: Elements',
        body: [
          { word: ['DevTools', 'Every browser has them. You also open them with a right click on an element and then **Inspect**.'] },
          { word: ['Panel', 'You change it at the top: Elements, Console, Sources, Network and so on.'] },
          'The **Elements** panel shows the page as a tree. Click on an element there. The tab **Styles** then shows its CSS.',
          { lines: { title: 'What you see in Styles', lang: 'css', rows: [
            ['.note { color: red; }', 'The rule that wins is at the top.'],
            ['p { color: blue; }', 'Its `color` is **crossed out**. That means: another rule was stronger.'],
            ['p { colr: green; }', 'Crossed out with a warning sign: the browser does not know this property. A typing mistake.']
          ] } },
          'If your rule does not appear at all, its selector does not match the element. If it is crossed out, it lost. So you know at once what to look for.',
          'You can click on a value and change it. The page changes immediately. **But:** the change is gone when you load the page again. Copy it into your file.',
          { play: { id: 'look', title: 'Practise here', task: 'The heading should be blue. Right-click it, choose **Inspect**, and look in Styles for the crossed-out line. Then repair the code.', height: 120, html: '<style>\n#top { color: red; }\n.title { color: blue; }\n</style>\n\n<h2 id="top" class="title">I should be blue</h2>', solution: '<style>\n.title { color: blue; }\n</style>\n\n<h2 id="top" class="title">I should be blue</h2>' } },
          { think: { q: 'Your rule does not appear in the Styles tab. What is the reason?', a: 'The selector does not match, for example because of a typing mistake in the class name. Or the CSS file was not loaded at all.' } }
        ]
      },
      {
        title: 'There is an error: Console',
        body: [
          { word: ['Console', 'Errors appear here in red. You can also type JavaScript here and run it with Enter.'] },
          'Read an error message in three parts:',
          { lines: { title: 'An error message', lang: 'text', rows: [
            ['Uncaught TypeError:', 'The kind of error. Here: a value has the wrong type.'],
            ["Cannot read properties of null (reading 'textContent')", 'What happened. Something is `null`, and you want to read `textContent` from it.'],
            ['app.js:12', 'Where: in the file `app.js`, line 12. Click on it to see the line.']
          ] } },
          'If there are many errors, **always start with the first one**. The others are often only a result of it.',
          'With `console.log` you show values yourself. Give them a name, so that you recognise them: `console.log({ price, count })`.',
          { play: { id: 'error', title: 'Try it', run: true, height: 130, task: 'Run it and read the error. What is wrong? Repair the code.', html: "<h2>Notebook</h2>\n\n<script>\nconst title = document.querySelector('.title');\ntitle.textContent = 'New title';\n</script>", solution: "<h2 class=\"title\">Notebook</h2>\n\n<script>\nconst title = document.querySelector('.title');\ntitle.textContent = 'New title';\n</script>" } },
          { think: { q: 'The message says "Cannot set properties of null". Which value is null, and why?', a: '`title` is `null`. `querySelector` found no element with the class `title`, because the heading has no class.' } }
        ]
      },
      {
        title: 'No error, but a wrong result: breakpoints',
        body: [
          'The console is empty, but the total is wrong. Now you want to watch the code while it runs.',
          { word: ['Breakpoint', 'Open the panel **Sources**, choose the file and click on a line number. The next time, the code stops **before** this line.'] },
          { word: ['Scope', 'While the code is stopped, you see here every variable with its current value.'] },
          { word: ['Call stack', 'It shows how the code got here: which function called which.'] },
          { table: { title: 'The buttons', head: ['Button', 'What it does'], rows: [['Resume', 'Go on until the next breakpoint'], ['Step over', 'Run this line, and stop at the next one'], ['Step into', 'Go into the function that is called here'], ['Step out', 'Run the function to its end']] } },
          { demo: 0 },
          'You can also write `debugger;` into your code. The browser stops there when the DevTools are open. Remove it again before you save your work.',
          { think: { q: 'What can a breakpoint do that `console.log` cannot?', a: 'You see **all** variables and not only the ones that you thought of. And you can go on line by line, without changing the code.' } }
        ]
      },
      {
        title: 'Something does not load: Network',
        body: [
          'The **Network** panel lists every file and every request. Open it first, and then load the page again. It records only while it is open.',
          { table: { title: 'The most important columns', head: ['Column', 'What it tells you'], rows: [['Name', 'Which file or address'], ['Status', '200 is fine, 404 is not found, 500 is an error on the server'], ['Size', 'How much was sent, or "from cache"'], ['Time', 'How long it took']] } },
          { word: ['Status code', 'The first digit is enough at the beginning: 2 is good, 3 is somewhere else, 4 is a mistake in your request, 5 is a mistake on the server.'] },
          'Click on a request to see more. **Payload** shows what you sent, **Response** shows what came back.',
          'Two settings at the top are important:',
          { word: ['Cache', 'Tick **Disable cache** while you work. Otherwise you may see an old file and wonder why your change does nothing.'] },
          { word: ['Throttling', 'Choose a slow connection, for example 3G. Then you see what users with a bad network see.'] },
          { think: { q: 'A list stays empty. The request has the status 200, and the Response is `[]`. Where is the problem?', a: 'Not in the display. The server answered, but with an empty list. So look at what you sent (Payload), or at the server.' } }
        ]
      },
      {
        title: 'It is slow: Performance and Lighthouse',
        body: [
          '**Lighthouse** is the quick way. It loads the page, gives points from 0 to 100, and lists what you can improve: speed, accessibility and more. Run it in a private window, so that browser extensions do not change the result.',
          '**Performance** is the exact way. You record a few seconds and see what the browser did in this time. Long yellow blocks are JavaScript that runs too long. In this time, the page does not react.',
          { callout: { kind: 'tip', title: 'Your computer is too fast', paras: ['You probably work with a fast computer and a good network. Many users do not. Set the CPU to **4x slowdown** before you record.'] } },
          { think: { q: 'Lighthouse gives 95 points on your computer. Is the page fast for everybody?', a: 'You cannot know that. It was one load on one machine. For real users you need measurements from their visits.' } }
        ]
      },
      {
        title: 'Stored data and small screens',
        body: [
          'The **Application** panel shows what the page has saved in the browser: cookies, `localStorage` and the cache. This explains problems that only one user has. You can also delete everything here, to test the page like a new visitor.',
          '**Device mode** is the small icon with a phone and a tablet. It shows the page in the size of a phone and simulates touch.',
          { figure: 'device' },
          { think: { q: 'The page works for you, but one colleague always sees an old design. What do you ask?', a: 'Whether it works in a private window. If yes, something is stored in the browser: an old file in the cache, or an old value in `localStorage`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'More kinds of breakpoints', body: [
        { list: ['**Conditional:** right-click on the line number and write a condition, such as `price === undefined`. The code stops only then.', '**Logpoint:** shows a value in the console and does not stop. You do not have to change the file.', '**Event listener breakpoint:** stops at every click, for example. Useful in code that you do not know.', '**DOM breakpoint:** stops when an element changes. You set it in Elements with a right click.'] }
      ] },
      { title: 'Short helpers in the console', body: [
        '`$0` is the element that you selected in Elements. `console.table(list)` shows an array of objects as a table. `copy(value)` puts a value on the clipboard. These helpers exist only in the DevTools and not in your code.'
      ] },
      { title: 'Source maps', body: [
        'On a live website the code is shortened: no spaces, and names such as `a` and `b`. A **source map** tells the DevTools which original line belongs to it. So you can debug your real files.'
      ] },
      { title: 'Be careful with exported requests', body: [
        'You can save the whole network list as a HAR file, or copy a request with **Copy as cURL**. Both can hold cookies and access tokens. Treat them like a password.'
      ] }
    ],
    walk: [
      'A complete example. The total in a shopping cart is wrong: it shows 1020 instead of 30. This is how you find the reason, step by step.',
      { stepper: 'case' },
      { code: { label: 'the mistake and the repair', lang: 'js', src: "// before\nconst total = price + shipping;\n\n// after\nconst total = Number(price) + Number(shipping);", notes: ['Both values came from input fields, so they are texts. `\'10\' + \'20\'` gives `\'1020\'`. The breakpoint showed the quotes around the values, and that was the answer.'] } },
      { play: { id: 'own', title: 'Find the mistake', task: 'The result should be 30. Use `console.log(typeof price)` to find the reason, then repair it.', js: "const price = '10';\nconst shipping = '20';\n\nconst total = price + shipping;\nconsole.log(total);", solution: "const price = '10';\nconst shipping = '20';\n\nconsole.log(typeof price);\nconst total = Number(price) + Number(shipping);\nconsole.log(total);" } }
    ],
    mistakes: [
      { wrong: 'I changed the style in the DevTools, so it is repaired.', right: 'The change is gone after loading the page again. Write it into your file.' },
      { wrong: 'The console is empty, so the code is right.', right: 'Code can be wrong without an error. Use a breakpoint and look at the values.' },
      { wrong: 'Starting with the last error in the list.', right: 'Start with the first one. The others often follow from it.' },
      { wrong: 'My change does nothing, so it must be wrong.', right: 'Maybe you see an old file. Tick **Disable cache** and load the page again.' },
      { wrong: 'It is fast on my computer.', right: 'Test with throttling, for the network and for the CPU.' }
    ],
    say: [
      'I start with the symptom and choose the panel. If something looks wrong, I use Elements. The Styles tab shows every matching rule, and a crossed-out line tells me that another rule won.',
      'For behaviour I read the first error in the Console. If there is no error, I set a breakpoint in Sources, go through the code line by line, and compare the values with what I expect.',
      'For missing or slow things I use Network, with the cache disabled and a slow connection. For speed I use Lighthouse first and then a recording in Performance. At the end I repair the file and repeat the same steps, to be sure.'
    ],
    follow: [
      ['How do you find the code behind a button?', 'I select it in Elements and open the tab **Event Listeners**. It has a link to the code. If that is not clear, I set an event listener breakpoint for `click`.'],
      ['The problem exists only on the live website. What do you do?', 'I open the DevTools there, and look at Console and Network. I check that the source maps work, and compare the data with my local version.'],
      ['How do you find out why a request failed?', 'First the status code. Then I compare what I sent with what the server expects, and read the Response. It often holds a message.'],
      ['How do you find a memory leak?', 'I take two pictures of the memory in the **Memory** panel, before and after an action that I repeat. Then I compare what has grown.']
    ],
    quiz: [
      ['A rule is crossed out in Styles. What does that mean?', 'The rule matches, but another one won. Or the property is not valid, and then there is a warning sign.'],
      ['Which panel shows the status code of a request?', 'Network.'],
      ['A breakpoint is on line 10. Has line 10 already run when the code stops?', 'No. The code stops **before** the line.'],
      ['Why should you tick Disable cache?', 'So that you always see the newest files while you work.'],
      ['Where do you see what a page has stored in the browser?', 'In the Application panel.'],
      ['There is no error, but the value is wrong. What do you do?', 'Set a breakpoint and look at the variables in Scope.']
    ],
    takeaways: [
      'Start with the problem, then choose the panel.',
      'Elements for the look, Console and Sources for the code, Network for requests.',
      'Read the first error first.',
      'A breakpoint stops before the line and shows all values.',
      'Work with the cache disabled, and test with a slow connection.',
      'Changes in the DevTools are only a test. Write them into your file.'
    ],
    figures: [
      {
        id: 'which', viewBox: '0 0 360 250', title: 'From the problem to the panel',
        desc: 'Five rows. It looks wrong: Elements. There is an error: Console. The result is wrong: Sources. It does not load: Network. It is slow: Lighthouse and Performance.',
        caption: 'Name the problem first. Then open one panel.',
        svg: [['It looks wrong', 'Elements', 'f-blue'], ['There is an error', 'Console', 'f-red'], ['Wrong result', 'Sources', 'f-yellow'], ['It does not load', 'Network', 'f-green'], ['It is slow', 'Performance', 'f-purple']].map(([a, b, c], i) => B(6, 6 + i * 48, 164, 40, 'f-grey', a) + A(`M174 ${26 + i * 48} H202`) + B(206, 6 + i * 48, 148, 40, c, b)).join('')
      },
      {
        id: 'device', viewBox: '0 0 360 180', title: 'The same page in two sizes',
        desc: 'On the left a wide window with three columns, on the right a narrow phone with one column.',
        caption: 'Device mode shows the layout of a phone. It does not show the real speed of a phone.',
        svg: `<rect class="f-grey" x="8" y="12" width="222" height="140" rx="8"/>${B(20, 30, 62, 104, 'f-blue', '1')}${B(88, 30, 62, 104, 'f-blue', '2')}${B(156, 30, 62, 104, 'f-blue', '3')}<rect class="f-grey" x="260" y="12" width="88" height="140" rx="12"/>${B(270, 24, 68, 36, 'f-blue', '1')}${B(270, 64, 68, 36, 'f-blue', '2')}${B(270, 104, 68, 36, 'f-blue', '3')}${T(119, 172, 'computer', 'd-dim d-small d-mid')}${T(304, 172, 'phone', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'case', viewBox: '0 0 360 130', title: 'Finding a mistake',
      desc: 'Five pictures: the page shows 1020 and not 30, the console has no errors, the code is stopped at a breakpoint, both values are texts, and after the repair the page shows 30.',
      svg: frames([
        ['Repeat the problem first. You enter the price 10 and the shipping 20, and the page shows 1020. You expected 30.', `${B(10, 30, 160, 64, 'f-green', 'expected', '30')}${B(190, 30, 160, 64, 'f-red', 'shown', '1020')}`],
        ['You open the Console. There is no error. So the code runs, but it calculates something else.', B(60, 30, 240, 64, 'f-grey', 'Console', 'no errors')],
        ['You search for "total" in Sources and set a breakpoint on this line. Then you repeat the action, and the code stops.', `${B(10, 34, 40, 52, 'f-blue', '12')}${B(56, 34, 294, 52, 'f-yellow', 'total = price + shipping')}`],
        ["In Scope you see price: '10' and shipping: '20'. The quotes tell you that both are texts, and texts are put together.", `${B(10, 30, 160, 64, 'f-red', "price: '10'", 'a text')}${B(190, 30, 160, 64, 'f-red', "shipping: '20'", 'a text')}`],
        ['You change both to numbers in the file, load the page again and repeat the same action. Now it shows 30.', B(60, 30, 240, 64, 'f-green', '30', 'the same steps again')]
      ])
    }],
    demos: [
      {
        title: 'Go through code with a breakpoint',
        intro: 'The code is stopped on the marked line. Press **Step over** and watch the variables.',
        markup: `<div class="demo-controls"><button type="button" class="bp-n">Step over</button><button type="button" class="bp-r">Start again</button></div><div class="demo-stage"><div class="bp-code"></div><p>Scope: <b class="bp-s"></b></p></div><p class="demo-readout bp-t" aria-live="polite"></p>`,
        css: '.bp-code{font:14px/1.9 ui-monospace,Menlo,monospace}.bp-code div{padding:0 6px;border-left:3px solid transparent;white-space:pre-wrap}.bp-code .on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 18%,transparent)}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const C = ['const prices = [10, 20];', 'let sum = 0;', 'for (const p of prices) {', '  sum = p;', '}', 'console.log(sum);'];
          const S = [[1, 'prices: [10, 20]', 'The first line has run. The marked line has not run yet.'], [2, 'prices: [10, 20], sum: 0', 'Now sum exists.'], [3, 'prices: [10, 20], sum: 0, p: 10', 'The loop begins with the first price.'], [2, 'prices: [10, 20], sum: 10', 'sum is 10. That is still right.'], [3, 'prices: [10, 20], sum: 10, p: 20', 'The second round. sum should be 30 after this line.'], [2, 'prices: [10, 20], sum: 20', 'sum is 20 and not 30! The line replaces the value. It should be sum = sum + p.'], [5, 'prices: [10, 20], sum: 20', 'The loop is finished. You have found the mistake, although there was no error message.']];
          C.forEach(c => { const d = document.createElement('div'); d.textContent = c; $('.bp-code').append(d); });
          let at = 0;
          function draw() { const [l, s, t] = S[at]; [...$('.bp-code').children].forEach((d, i) => d.classList.toggle('on', i === l)); G.put($('.bp-s'), s); G.put($('.bp-t'), t); $('.bp-n').disabled = at === S.length - 1; }
          $('.bp-n').addEventListener('click', () => { at++; draw(); }); $('.bp-r').addEventListener('click', () => { at = 0; draw(); }); draw();
        },
        read: 'At each step, compare the value with what you expect. The first difference is the place of the mistake.'
      }
    ],
    prereqs: [['css-basics', 'selectors, and which rule wins'], ['dom-events', 'elements and listeners'], ['async-js', 'requests and status codes']],
    related: ['css-basics', 'async-js', 'performance-basics', 'find-memory-leak', 'specificity'],
    staff: [
      'Collect errors and speed data from real visits, not only from your own machine.',
      'Treat HAR files and copied requests as secrets.',
      'Ship source maps to your error service so that reports are readable.',
      'Turn every fixed fault into a test.'
    ],
    sources: [
      ['Chrome for Developers: DevTools overview', 'https://developer.chrome.com/docs/devtools/overview'],
      ['Chrome: Find invalid, overridden, inactive and other CSS', 'https://developer.chrome.com/docs/devtools/css/issues'],
      ['Chrome: Pause your code with breakpoints', 'https://developer.chrome.com/docs/devtools/javascript/breakpoints'],
      ['Chrome: Network features reference', 'https://developer.chrome.com/docs/devtools/network/reference'],
      ['Chrome: Performance panel', 'https://developer.chrome.com/docs/devtools/performance/overview'],
      ['Chrome: Lighthouse overview', 'https://developer.chrome.com/docs/lighthouse/overview'],
      ['web.dev: Web Vitals', 'https://web.dev/articles/vitals']
    ],
    portal: { good: ['Pick the panel from the symptom: Elements for looks, Console and Sources for behaviour, Network for missing or slow files, Performance and Lighthouse for speed, Application for stored data.', 'Test with the cache off and throttling on, fix the source file, and repeat the steps that showed the fault.'], code: { lang: 'js', tags: ['devtools', 'debugging', 'performance'], src: '// In the Console only\n$0;                    // selected element\n$$(\'button\');          // all buttons as an array\ngetEventListeners($0); // listeners on the selected element\ndebugger;              // pause here when DevTools is open' } },
  });
})();
