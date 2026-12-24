(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Code lines that keep their leading spaces.
  const C = (x, y, s, c = 'd-mono d-small') => `<text class="${c}" xml:space="preserve" x="${x}" y="${y}">${s}</text>`;
  const CODE = ['1  const qty = qtyInput.value;', '2  const fee = button.dataset.fee;', '3  const subtotal = qty * 8;', '4  const total = subtotal + fee;', '5  output.textContent = `Total: £${total}`;'];
  // One stepper frame: the code with the current line, and what DevTools or the page shows.
  const fr = (line, head, rows, color = 'f-grey') => `${T(12, 20, 'app.js (sketch)', 'd-dim')}<rect class="f-none" x="12" y="30" width="394" height="160" rx="8"/>
    ${line ? `<rect class="f-yellow" x="18" y="${38 + (line - 1) * 30}" width="382" height="24" rx="4"/>` : ''}${CODE.map((s, i) => C(26, 55 + i * 30, s)).join('')}
    ${B(422, 30, 286, 160, color, [head, 'd-bold'], ...rows)}`;

  registerGuide('devtools', {
    schema: 2,
    id: 'devtools', track: 'web', order: 11, level: 'Easy',
    title: 'Browser DevTools: inspect, debug and measure',
    concepts: ['devtools', 'debugging', 'performance'],
    verified: '2026-12-24',
    goal: 'The website of the Lindwell Community Choir has three faults. The "Join us" button cannot be read. An order for two concert tickets shows a total of £161. The list of songs is missing. The page is also slow. You cannot find any of this by staring at the code. By the end of this guide you will know which tool in the browser answers which question, and how to use it to find each fault.',
    question: ['Browser DevTools: inspect, debug and measure.'],
    ask: [
      'How do you find out **why an element looks wrong**?',
      'How do you find a fault in JavaScript with the **Console** and with **breakpoints**?',
      'How do you check **requests**, and see what a slow connection does?',
      'What do the **Performance**, **Application** and **Lighthouse** panels and **device mode** add?'
    ],
    plain: 'Every browser has a set of tools built in for looking inside a running page. Which tool do you open for which kind of problem, and how do you read what it shows?',
    expects: [
      'That you start from the **symptom** and choose a panel, and do not click around at random.',
      'That you read the **Styles** tab well enough to say why a rule lost.',
      'That you can set a **breakpoint**, step through code and read the values.',
      'That you read the **Network** list for status, size and time.',
      'That you know a measurement on your own fast laptop is **not** what your visitors feel.'
    ],
    words: [
      ['DevTools', 'The developer tools inside the browser.'],
      ['Panel', 'One of the main tabs of DevTools, such as Elements or Network.'],
      ['Elements panel', 'Shows the live tree of the page and the styles of each element.'],
      ['Specificity', 'The rule that decides which of two CSS selectors is stronger.'],
      ['Console', 'The panel that shows messages and lets you type JavaScript.'],
      ['Breakpoint', 'A mark on a line where the code stops, so that you can look around.'],
      ['Scope', 'The variables that exist at the place where the code is stopped, with their values.'],
      ['Call stack', 'The list of functions that led to the current line.'],
      ['Waterfall', 'A chart of requests over time: when each one starts and ends.'],
      ['Status code', 'The number in a server\'s answer, such as 200 for success or 404 for "not found".'],
      ['Cache', 'A store of files that the browser keeps so that it need not fetch them again.'],
      ['Throttling', 'Making the network or the processor slow on purpose, to imitate a weaker device.'],
      ['LCP', 'Largest Contentful Paint: the time until the biggest thing in view is drawn.'],
      ['localStorage', 'A small store of text in the browser, which stays after the page is closed.']
    ],
    prereqs: [['css-basics', 'selectors and which rule wins'], ['dom-events', 'elements and listeners'], ['async-js', 'fetch and status codes']],
    analogy: {
      title: 'the doctor\'s instruments',
      paras: [
        'A doctor does not guess from the doorway. She listens to the patient, and then picks an instrument for the question. A stethoscope tells her about the heart, a thermometer about fever, an X-ray about a bone. Using all of them on everybody would waste a day, and using the wrong one would tell her nothing.',
        'DevTools is that bag of instruments. "It looks wrong" goes to the Elements panel. "It does the wrong thing" goes to the Console and the Sources panel. "Something is missing or slow" goes to Network and Performance. The skill is not knowing every button. It is asking a clear question first.'
      ]
    },
    figures: [
      {
        id: 'map', viewBox: '0 0 720 290', title: 'Which panel answers which question',
        desc: 'Five rows, each pairing a symptom with a panel. It looks wrong: Elements. It does the wrong thing: Console and Sources. Something is missing or late: Network. It feels slow: Performance and Lighthouse. It remembers something: Application.',
        caption: 'Start from what you **see**, and pick one panel.',
        svg: `${T(170, 22, 'what you see', 'd-dim d-mid')}${T(534, 22, 'where to look', 'd-dim d-mid')}${[['it looks wrong', 'Elements', 'f-blue'], ['it does the wrong thing', 'Console, Sources', 'f-purple'], ['something is missing or late', 'Network', 'f-orange'], ['it feels slow', 'Performance, Lighthouse', 'f-yellow'], ['it remembers something', 'Application', 'f-green']].map(([a, b, k], i) => { const y = 34 + i * 50; return `${B(12, y, 318, 40, 'f-grey', [a])}${A(`M330 ${y + 20} H374`)}${B(380, y, 328, 40, k, [b, 'd-bold'])}`; }).join('')}`
      },
      {
        id: 'styles', viewBox: '0 0 720 250', title: 'The Styles tab for the Join us button',
        desc: 'A sketch of the Styles tab. The rule .hero a sets the colour #1a5fb4 and wins. The rule .join sets the background #1a5fb4 and the colour #ffffff, and its colour line is crossed out. The result is blue text on a blue background, so the box looks empty.',
        caption: 'A sketch, not a screenshot. A **crossed-out** line lost to another rule.',
        svg: `${T(12, 20, 'Styles (sketch), strongest rule first', 'd-dim')}<rect class="f-none" x="12" y="30" width="400" height="210" rx="8"/>
          ${C(28, 56, '.hero a {')}${C(28, 76, '  color: #1a5fb4;', 'd-mono d-small d-good')}${C(28, 96, '}')}
          ${C(28, 130, '.join {')}${C(28, 150, '  background: #1a5fb4;')}${C(28, 170, '  color: #ffffff;', 'd-mono d-small d-dim')}${C(28, 190, '  padding: 12px 20px;')}${C(28, 210, '}')}
          ${L('M41 166 H155')}${T(180, 170, 'crossed out: lost', 'd-bad d-small')}${T(180, 76, '(0,1,1) wins', 'd-good d-small')}${T(180, 130, '(0,1,0)', 'd-dim d-small')}
          ${T(564, 66, 'what the visitor sees', 'd-dim d-mid')}<rect class="f-blue" x="466" y="84" width="196" height="60" rx="8"/>${T(564, 160, 'the words are there, unseen', 'd-dim d-mid d-small')}${T(564, 188, 'blue text on blue', 'd-bad d-mid')}${T(564, 212, 'contrast 1:1', 'd-bad d-mid')}`
      },
      {
        id: 'water', viewBox: '0 0 720 260', title: 'The first load of the choir page',
        desc: 'A waterfall with five requests on a time scale of 0 to 3400 milliseconds. index.html runs from 0 to 100. style.css from 100 to 200, app.js from 100 to 220, choir.jpg from 100 to 3300, and song.json from 220 to 280 with status 404.',
        caption: 'Drawn to scale, with invented numbers. One **long bar** is the photo of 2.4 MB, and one **red** request is the 404.',
        svg: `${[['index.html', 0, 100, 'f-blue', '200'], ['style.css', 100, 200, 'f-blue', '200'], ['app.js', 100, 220, 'f-blue', '200'], ['choir.jpg 2.4 MB', 100, 3300, 'f-orange', ''], ['song.json', 220, 280, 'f-red', '404']].map(([n, a, b, k, s], i) => { const y = 18 + i * 38, x = 190 + a * 0.15; return `${T(12, y + 17, n, 'd-mono d-small')}<rect class="${k}" x="${x}" y="${y}" width="${(b - a) * 0.15}" height="24" rx="3"/>${s ? T(190 + b * 0.15 + 8, y + 17, s, s === '404' ? 'd-bad d-small' : 'd-dim d-small') : T(445, y + 17, '200, 3200 ms', 'd-small d-text d-mid')}`; }).join('')}
          ${L('M190 220 H700')}${[0, 1000, 2000, 3000].map(t => `${L(`M${190 + t * 0.15} 216 V224`)}${T(190 + t * 0.15, 242, t / 1000 + ' s', 'd-dim d-mid d-small')}`).join('')}`
      },
      {
        id: 'paused', viewBox: '0 0 720 210', title: 'Stopped before line 4',
        desc: 'A sketch of the Sources panel. The code is paused before line 4. The Scope section shows qty as the string 2, fee as the string 1, and subtotal as the number 16. The variable total has no value yet.',
        caption: 'A sketch, not a screenshot. The quotation marks around **"1"** give the fault away.',
        svg: `${fr(4, 'Scope', [['qty: "2"', M], ['fee: "1"', 'd-mono d-bad'], ['subtotal: 16', M], ['total: not set yet', 'd-mono d-dim']], 'f-blue')}`
      },
      {
        id: 'lcp', viewBox: '0 0 720 200', title: 'Before and after the smaller photo',
        desc: 'Two bars on a time scale of 0 to 3.5 seconds. Before: the largest content appears at about 3.3 seconds, past the dashed line at 2.5 seconds. After the photo is made 240 kilobytes: about 0.4 seconds.',
        caption: 'Drawn to scale, with invented numbers. The line at **2.5 s** is the limit for a good LCP.',
        svg: `${T(12, 46, 'before', 'd-bold')}<rect class="f-red" x="130" y="30" width="495" height="26" rx="4"/>${T(380, 48, 'about 3.3 s', 'd-small d-text d-mid')}
          ${T(12, 96, 'after', 'd-bold')}<rect class="f-green" x="130" y="80" width="63" height="26" rx="4"/>${T(202, 98, 'about 0.4 s', 'd-good d-small')}
          ${L('M505 14 V130', ' d-dash')}${T(505, 154, 'good LCP: 2.5 s or less', 'd-warn d-mid')}
          ${L('M130 170 H655')}${[0, 1, 2, 3].map(t => `${L(`M${130 + t * 150} 166 V174`)}${T(130 + t * 150, 192, t + ' s', 'd-dim d-mid d-small')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'hunt', viewBox: '0 0 720 200', title: 'Hunting the total of £161',
      desc: 'Seven frames. The page shows £161 for two tickets. The Console has no error. A breakpoint is set on line 4. The button is pressed and the code stops. The Scope shows that fee is a string. The fee is converted to a number. The page then shows £17.',
      svg: `<g class="step-frame" data-caption="Step 1: reproduce the fault. Choose 2 tickets and press Order. The page says Total: £161. It should say £17: two tickets at £8 and a booking fee of £1.">${fr(0, 'the page', [['Total: £161', 'd-bad'], ['wanted: £17', 'd-dim']])}</g>
        <g class="step-frame" data-caption="Step 2: open the Console. There is no red message. The code did not crash. It did exactly what was written, which is not what was meant.">${fr(0, 'Console', [['no errors', 'd-text'], ['the fault is in the logic', 'd-dim']])}</g>
        <g class="step-frame" data-caption="Step 3: in the Sources panel, open app.js and click the number of line 4. A blue mark shows the breakpoint.">${fr(4, 'Breakpoints', [['app.js, line 4', 'd-mono'], ['waiting for a click', 'd-dim']])}</g>
        <g class="step-frame" data-caption="Step 4: press Order again. The code stops before line 4 runs, and the page freezes while it waits for you.">${fr(4, 'Paused', [['line 4 has not run yet', 'd-warn']])}</g>
        <g class="step-frame" data-caption="Step 5: read the Scope. qty is the string 2, fee is the string 1, and subtotal is the number 16. A number plus a string joins them as text.">${fr(4, 'Scope', [['qty: "2"', M], ['fee: "1"', 'd-mono d-bad'], ['subtotal: 16', M], ['16 + "1" = "161"', 'd-mono d-warn']], 'f-blue')}</g>
        <g class="step-frame" data-caption="Step 6: the fix is on line 2: turn the fee into a number with Number. Test it in the paused Console first: subtotal + Number(fee) gives 17.">${fr(2, 'Console, while paused', [['subtotal + Number(fee)', 'd-mono'], ['17', 'd-mono d-good']])}</g>
        <g class="step-frame" data-caption="Step 7: change the file in your editor, reload, and order 2 tickets again. The total is £17. Remove the breakpoint.">${fr(0, 'the page', [['Total: £17', 'd-good'], ['fixed in the source file', 'd-dim']], 'f-green')}</g>`
    }],
    bigPicture: [
      'A web page is running code and a tree of elements. Reading your files tells you what you **meant**. DevTools shows what the browser **did**. A fault is always in the gap between the two.',
      { figure: 'map' },
      'Each panel looks at the same page from another side. You do not need to learn them all today. Learn the question that each one answers, and then learn buttons as you need them.',
      'This guide describes **Google Chrome** on a computer. The names were checked against the Chrome documentation on 24 December 2026. Firefox and Safari have tools for the same jobs, with other names. Panels move between versions, so if a button is not where this guide says, search for its name.',
      'Open DevTools with a right-click and **Inspect**, or with Command+Option+I on a Mac and Control+Shift+I on Windows and Linux. A very useful door is the **Command Menu**: Command+Shift+P on a Mac, Control+Shift+P elsewhere. Type a few letters of any tool to open it.'
    ],
    stepsIntro: ['Hana looks after the choir website. She has found three faults: an unreadable **Join us** button, a ticket total of **£161** for two tickets at £8 with a £1 booking fee, and an empty list of songs. The page also feels slow. All file names, times and sizes in this story are invented. We take them one at a time.'],
    steps: [
      {
        title: 'ask why the button is unreadable',
        body: [
          'Right-click the button and choose **Inspect**. The Elements panel opens with that element selected in the tree. On the side, the **Styles** tab lists every CSS rule that matches it, with the stronger rules higher up.',
          { figure: 'styles' },
          'The line `color: #ffffff` in `.join` is **crossed out**. That means another declaration won. Above it, `.hero a` sets the same property. It is stronger because it has a class and an element name, and `.join` has only a class.',
          'You can prove it at once. Untick the box beside the winning line, and the text turns white. Changes made here are **not saved**: reload, and they are gone. When you have found the fix, write it in the CSS file, for example as `.hero .join { color: #ffffff; }`.',
          { table: { title: 'Signs in the Styles tab', head: ['You see', 'It means'], rows: [['a crossed-out line', 'another declaration won, or the value is invalid (then there is a warning icon)'], ['a pale line with an info icon', 'valid, but it has no effect here, such as `justify-content` on a block'], ['a rule that you expected is not there', 'the selector does not match, or the file did not load'], ['`element.style`', 'styles written directly on this element']] } },
          'The **Computed** tab shows the final value of each property. The box drawing shows margin, border, padding and content, which helps when a gap has an unknown origin. The `:hov` button lets you pretend that the mouse is over an element, so that you can inspect its hover styles.',
          'The tree itself can be changed as well. Double-click a text or an attribute to edit it, or delete an element with the Delete key. This is a quick way to try out longer words in a button, or to see what the layout does without a picture. As with styles, a reload brings the old page back.'
        ]
      },
      {
        title: 'read what the Console says',
        body: [
          'Open the Console. Errors are red, and each has a link on the right with the file and line. Click it and you land on that line.',
          'For the song list there are two red messages. One says that a file named `song.json` was answered with **404**. The other is a `SyntaxError` about an unexpected `<`: the code tried to read the "not found" page as JSON. The first message is the cause and the second its result. Read errors **from the first one**.',
          'The Console also runs any JavaScript in the context of the page. `$0` is the element you last selected in the Elements panel. `$$(\'button\')` gives all the buttons as an array. These two only work in the Console, not in your files.',
          'Be careful with code that somebody asks you to paste here. It runs with your login, on the page you are on. Attackers ask people to do exactly this.',
          'You can filter messages by level, and you can write your own with `console.log`. For a list of objects, `console.table` is far easier to read.'
        ]
      },
      {
        title: 'stop the code with a breakpoint',
        body: [
          'The ticket total gives no error. Nothing crashed. When the result is wrong and the Console is quiet, stop the code and watch it.',
          { stepper: 'hunt' },
          'While paused, **Step over** runs one line and stops again. **Step into** goes inside a function call, and **Resume** carries on. The **Call Stack** shows which functions led here. You can **watch** an expression so that its value is shown at every stop.',
          { figure: 'paused' },
          'The two variables show a classic fault. Values from inputs and from `data-` attributes are **strings**. `qty * 8` turns `"2"` into a number, because `*` only works with numbers. `16 + "1"` joins text, and gives `"161"`.'
        ]
      },
      {
        title: 'use the other kinds of breakpoint',
        body: [
          'You do not always know which line to mark. DevTools can stop for other reasons.',
          { table: { title: 'More ways to stop', head: ['Kind', 'Stops when', 'Use it for'], rows: [['conditional', 'a line is reached and your condition is true', 'the 40th row of a loop'], ['logpoint', 'never: it only prints a message', 'logging without editing the file'], ['event listener', 'for example any `click` listener runs', 'finding the code behind a button'], ['exception', 'an error is thrown', 'finding where a crash starts'], ['DOM change', 'an element is changed or removed', 'something on the page vanishes']] } },
          'You can also write `debugger;` in your code. With DevTools open, the code stops there. Remove it before you publish.',
          'When the code is stopped, the Console still works, and it can see the variables of the stopped line. This is the cheapest way to try a repair: type the expression as you would like to write it and look at the result, before you touch the file.',
          'For large sites the files that the browser runs are often squeezed into one line. A **source map** lets DevTools show your original files instead. If you see one enormous line, the map is missing.'
        ]
      },
      {
        title: 'look at the requests',
        body: [
          'Open the **Network** panel and **reload**. It records only while DevTools is open. Each row is one request, with its status, type, what started it, size and time.',
          { figure: 'water' },
          'Two rows stand out. `song.json` is **404**: the real file is `songs.json`, with an s. And `choir.jpg` is **2.4 MB** and takes 3200 ms on this example connection of 6 megabits per second. Click a row to see its headers, its response and its **Timing**. "Waiting for server response" is the time until the first byte, and "Content download" is the time to receive the body.',
          'Two settings make the test honest. Tick **Disable cache**, so that the browser fetches everything again, as a first visitor would. Then choose a slower preset, such as **Slow 4G**, in the throttling menu next to it. Both work only while DevTools is open.',
          'A tip that saves time: the **Preserve log** box keeps the list when the page reloads or moves on, which you need for a form that sends you to another page.',
          'The **Initiator** column answers another common question: why was this file asked for at all? It names what caused the request, often with the line of code. A request that should not exist, or that happens twice, can be traced back from there.'
        ]
      },
      {
        title: 'measure, do not guess',
        body: [
          'The **Performance** panel shows live numbers for the page as soon as you open it: LCP for loading and CLS for jumping content, and after you click something, INP for response to input. For a closer look, record while you reload or use the page. The recording shows what the main thread did, and marks long tasks.',
          'Your laptop is faster than a cheap phone. In the capture settings you can slow the processor, for example **4x**, and the network. This is throttling, and it is still an estimate.',
          'An important difference is between **lab** and **field** data. A lab test is one load, on your machine, with settings you chose. Field data comes from real visits on many devices. The Performance panel can show field data beside your own numbers for public sites that have enough visitors. A small choir site will probably not have any, so the lab test is what Hana has.',
          'The **Lighthouse** panel loads the page and gives scores for performance, accessibility, best practices and SEO, with a list of things to fix. Run it in a private window, so that your extensions do not disturb it. Scores change a little between runs, so read the advice more than the number.',
          { figure: 'lcp' },
          'For Hana, Lighthouse and the Performance panel point at the same thing: the photo. She saves it smaller, **240 kB** instead of 2.4 MB, which at 6 megabits per second takes 320 ms instead of 3200 ms.'
        ]
      },
      {
        title: 'check what the browser remembers, and a small screen',
        body: [
          'The choir page stores the chosen voice part in **localStorage** under the key `voice`. Open the **Application** panel, and under Storage open Local Storage. You can see the value, edit it or delete it. Cookies are there too.',
          'This matters for faults that only one person has. Her old stored value may not fit the new code. Delete it, or use **Clear site data** in the Storage view, and you see the page as a new visitor does.',
          'Clearing storage removes things the visitor may care about, such as a saved choice or a login. In your own browser that is fine. Do not tell a user to do it before you have looked at what is stored, because the value may be your best clue.',
          'Finally, press the **device toolbar** button, the icon with a phone and a tablet. Set the width to 390 pixels and check the button and the photo again. Device mode imitates the screen size and touch, not the real phone. Test on a real device before you say that it works there.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The three faults and their repairs' },
      { table: { title: 'What Hana found', head: ['Symptom', 'Panel', 'Cause', 'Repair'], rows: [['unreadable button', 'Elements', '`.hero a` beats `.join`', '`.hero .join { color: #ffffff }`'], ['total £161', 'Sources', 'the fee is a string', '`Number(button.dataset.fee)`'], ['no songs', 'Console, Network', 'wrong file name, 404', 'ask for `songs.json`'], ['slow page', 'Network, Performance', 'photo of 2.4 MB', 'a photo of 240 kB']] } },
      { h3: 'A way to work' },
      { ordered: ['Reproduce the fault, the same way every time.', 'Say what you see and what you expected.', 'Pick one panel from that sentence.', 'Change one thing and look again.', 'Fix the source file, reload, and repeat the steps that showed the fault.'] }
    ],
    staffIntro: 'A stronger answer adds four points about faults that do not happen on your own computer.',
    staffPoints: [
      { title: 'Your computer is the best case', body: [
        'You have a fast machine, a good network and a full cache. Your visitors may have none of these. A lab test in DevTools helps you find causes. To know what people really meet, you need measurements from real visits.',
        { callout: { kind: 'staff', paras: ['Compare like with like: the same throttling, the same page state, and more than one run. One Lighthouse score on one machine proves very little.'] } }
      ] },
      { title: 'Debugging what you cannot open', body: [
        'A customer\'s browser is not on your desk. Errors must reach you by a logging or monitoring service, with the version of the site and the address of the page. Source maps let the service show your real file names and lines.',
        { callout: { kind: 'warn', paras: ['A recording of network traffic, saved as a HAR file, or a request copied as cURL, can contain cookies and tokens. Treat them as secrets, and clean them before you send them to anybody.'] } }
      ] },
      { title: 'Extensions and old files', body: [
        'When only one person sees a fault, suspect an extension, an old cached file, an old stored value or a service worker that still serves yesterday\'s version.',
        'A private window with extensions off is the fastest way to rule most of them out.'
      ] },
      { title: 'Leave a trace for next time', body: [
        'When the fault is fixed, add a test that would have caught it, such as one for the ticket total. Write one line about the cause in the change description.',
        'The next person who meets it then finds your note and not the whole puzzle.'
      ] }
    ],
    walks: [
      { label: 'style.css: the rule that lost, and the repair', lang: 'css',
        code: `/* style.css: before */
.join {
  background: #1a5fb4;
  color: #ffffff;
  padding: 12px 20px;
}
.hero a {
  color: #1a5fb4;
}

/* the repair: one more rule, stronger than .hero a */
.hero .join {
  color: #ffffff;
}`,
        notes: [
          '`.join` counts as (0,1,0): one class. `.hero a` counts as (0,1,1): a class and an element. The second wins although both are short.',
          '`.hero .join` counts as (0,2,0), two classes, which beats (0,1,1).',
          'Avoid `!important`. It hides the problem, and the next rule has to shout louder.'
        ] },
      { label: 'app.js: the ticket total, fixed', lang: 'js',
        code: `// app.js: <button id="order" data-fee="1">Order</button>
const qtyInput = document.querySelector('#qty');
const button = document.querySelector('#order');
const output = document.querySelector('#total');

button.addEventListener('click', () => {
  const qty = Number(qtyInput.value);
  const fee = Number(button.dataset.fee);   // was a string
  const subtotal = qty * 8;
  const total = subtotal + fee;
  output.textContent = \`Total: £\${total}\`;
});`,
        notes: [
          'For 2 tickets: subtotal 16, fee 1, total **17**.',
          'Without `Number` on the fee, the same code prints £161.',
          'Converting at the point where the value is read is safer than converting later.'
        ] },
      { label: 'app.js: the song list, with a clear message', lang: 'js',
        code: `// app.js: the second part
const list = document.querySelector('#songs');

async function showSongs() {
  const response = await fetch('songs.json');   // was 'song.json'
  if (!response.ok) {
    list.textContent = 'The songs could not be loaded.';
    console.error('songs.json answered', response.status);
    return;
  }
  for (const title of await response.json()) {
    const item = document.createElement('li');
    item.textContent = title;
    list.append(item);
  }
}

showSongs();`,
        notes: [
          'The check of `response.ok` turns a confusing error about `<` into a clear one with the status.',
          'The visitor sees a sentence and not an empty gap.',
          'Titles go in with `textContent`, so a title is never read as HTML.'
        ] },
      { label: 'Console: commands worth knowing', lang: 'js',
        code: `// Type these in the Console, not in your files.
$0                        // the element selected in Elements
$$('button').length       // how many buttons there are
getEventListeners($0)     // which listeners sit on it
copy(localStorage.voice)  // put a value on the clipboard
console.table([{ part: 'alto', singers: 9 }, { part: 'bass', singers: 6 }])`,
        notes: [
          '`$0`, `$$`, `getEventListeners` and `copy` are helpers of the Console. A script of your own cannot use them.',
          '`console.table` is an ordinary method and works anywhere.'
        ] }
    ],
    demos: [
      {
        title: 'An imitation of the Styles tab',
        intro: 'This is not DevTools. It is a small model with made-up rules, the same as in the story. Tick and untick declarations and watch which one wins.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sy-a" checked> <code>.hero a { color: #1a5fb4 }</code></label><label><input type="checkbox" class="sy-j" checked> <code>.join { color: #ffffff }</code></label><label><input type="checkbox" class="sy-f"> <code>.hero .join { color: #ffffff }</code></label></div>
          <div class="demo-stage"><ul class="sy-list"></ul><p class="sy-preview">Join us</p></div><p class="demo-readout sy-read" aria-live="polite"></p>`,
        css: '.sy-list{list-style:none;padding:0;font-family:monospace}.sy-list .is-lost{text-decoration:line-through;opacity:.6}.sy-preview{display:inline-block;background:#1a5fb4;padding:12px 20px;border-radius:6px;font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const rules = [['.hero .join', [0, 2, 0], '#ffffff', '.sy-f'], ['.hero a', [0, 1, 1], '#1a5fb4', '.sy-a'], ['.join', [0, 1, 0], '#ffffff', '.sy-j']];
          function draw() {
            const on = rules.filter(r => $(r[3]).checked), winner = on[0];
            G.put($('.sy-list'), on.map(r => G.el('li', { class: r === winner ? null : 'is-lost' }, r[0] + ' (' + r[1].join(',') + ') color: ' + r[2])));
            $('.sy-preview').style.color = winner ? winner[2] : '#0000ee';
            G.put($('.sy-read'), !winner ? 'No rule sets the colour, so the browser uses its own link colour: dark blue on blue.' : winner[0] + ' wins. ' + (winner[2] === '#1a5fb4' ? 'Blue on blue: the words cannot be read.' : 'White on blue: readable.'));
          }
          ['.sy-a', '.sy-j', '.sy-f'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'With the two rules of the story, `.hero a` wins and the words vanish into the background. Untick it and `.join` wins: white. Or keep it and tick `.hero .join`, which is stronger than both. The rules are listed with the strongest first, as in the real tab, and the losers are crossed out.'
      },
      {
        title: 'An imitation of the debugger',
        intro: 'Again not DevTools, but a model of five lines from app.js. Step through them and read the values. The faulty version has the fee as a string.',
        markup: `<div class="demo-controls"><label>Code <select class="db-kind"><option value="bad">as Hana found it</option><option value="good">with Number on the fee</option></select></label><label>Tickets <select class="db-qty"><option>1</option><option selected>2</option><option>3</option><option>4</option></select></label><button type="button" class="db-step">Step over</button><button type="button" class="db-run">Resume</button><button type="button" class="db-again">Start again</button></div>
          <div class="demo-stage"><ol class="db-code"></ol><p>Scope: <span class="db-scope"></span></p></div><p class="demo-readout db-read" aria-live="polite"></p>`,
        css: '.db-code{font-family:monospace;padding-left:2em}.db-code .is-next{background:rgba(251,191,36,.28)}:root[data-theme="light"] .db-code .is-next{background:rgba(161,98,7,.18)}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let at = 0;
          function state() {
            const bad = $('.db-kind').value === 'bad', n = $('.db-qty').value;
            const qty = n, fee = bad ? '1' : 1, subtotal = qty * 8, total = subtotal + fee;
            const lines = ['const qty = qtyInput.value;', bad ? 'const fee = button.dataset.fee;' : 'const fee = Number(button.dataset.fee);', 'const subtotal = qty * 8;', 'const total = subtotal + fee;', 'output.textContent = `Total: £${total}`;'];
            const vars = [['qty', qty], ['fee', fee], ['subtotal', subtotal], ['total', total]];
            return { lines, vars, total };
          }
          function draw() {
            const s = state();
            G.put($('.db-code'), s.lines.map((l, i) => G.el('li', { class: i === at ? 'is-next' : null }, l)));
            const known = s.vars.slice(0, at).map(([k, v]) => k + ': ' + (typeof v === 'string' ? '"' + v + '"' : v));
            G.put($('.db-scope'), known.length ? known.join(', ') : 'nothing has a value yet');
            G.put($('.db-read'), at === 5 ? 'The page shows Total: £' + s.total + '.' : 'Paused before line ' + (at + 1) + '.');
            $('.db-step').disabled = $('.db-run').disabled = at === 5;
          }
          const restart = () => { at = 0; draw(); };
          $('.db-step').addEventListener('click', () => { at = Math.min(5, at + 1); draw(); });
          $('.db-run').addEventListener('click', () => { at = 5; draw(); });
          $('.db-again').addEventListener('click', restart);
          $('.db-kind').addEventListener('change', restart); $('.db-qty').addEventListener('change', restart);
          restart();
        },
        read: 'With 2 tickets the faulty version ends at £161 and the fixed one at £17. Step slowly and watch the quotation marks: `qty` is a string in both versions and causes no harm, because `qty * 8` makes a number. The string that hurts is the fee, on the line with `+`. With 4 tickets the faulty total is £321.'
      }
    ],
    mistakes: [
      { wrong: 'I changed the style in DevTools and it works, so I am done.', right: 'The change is gone after a reload. Write it in the source file and check again.' },
      { wrong: 'The Console is empty, so the code is fine.', right: 'Code can run without any error and give the wrong answer. Use a breakpoint and read the values.' },
      { wrong: 'I add `!important` to beat the other rule.', right: 'Find out why it lost, in the Styles tab, and write a selector with the right strength.' },
      { wrong: 'The page is fast on my laptop.', right: 'Disable the cache, throttle the network and the processor, and check real measurements.' },
      { wrong: 'The request is in the list, so it worked.', right: 'Look at the status and at the response. A 404 is also in the list.' },
      { wrong: 'A Lighthouse score of 100 means the site is good.', right: 'It is one lab run of one page load. It does not show what people meet or what a tool cannot test.' },
      { wrong: 'Device mode shows exactly what the phone shows.', right: 'It imitates the size and touch. Test on a real phone as well.' }
    ],
    say: [
      'I start with the symptom and pick the panel. For looks I use Elements: the Styles tab shows every matching rule, and a crossed-out line tells me that it lost.',
      'For behaviour I read the Console from the first error, and if there is no error I set a breakpoint in Sources and step through, watching the Scope for wrong types or values.',
      'For missing or slow things I open Network, disable the cache and throttle, and look at status, size and timing. For loading speed I use the Performance panel and Lighthouse.',
      'For stored state I look in Application, and for layout on phones I use device mode, and then a real phone. Then I fix the source and repeat the steps that showed the fault.'
    ],
    follow: [
      ['How do you find the code that runs when a button is clicked?', 'I select the button and look at the Event Listeners tab in the Elements panel, which links to the code. If there are too many, I set an event listener breakpoint for `click` in Sources and press the button.'],
      ['The fault appears only in production. What now?', 'I open DevTools on the live page and read the Console and Network. I check that source maps are there, look for differences in data, settings and cached files, and try a private window.'],
      ['What is the difference between a breakpoint and `console.log`?', 'A log shows only what I thought of asking. A breakpoint stops the program and lets me read every variable, walk on line by line, and try expressions. A logpoint prints without editing the file.'],
      ['Why use a throttled network?', 'A fast connection hides waiting. Slow presets show what a large file or a long chain of requests costs. It is still a model and not a real phone network.'],
      ['What can the Application panel tell you about a login fault?', 'It shows cookies and storage. I can see whether a cookie exists, its flags and its expiry, and whether an old value in storage disagrees with what the server expects.']
    ],
    quiz: [
      ['`.card p { color: grey }` and `.note { color: red }` both match a paragraph. Which wins, and what does the Styles tab show?', '`.card p` wins: (0,1,1) beats (0,1,0). The `color: red` line in `.note` is crossed out.'],
      ['Two tickets at £8 and a fee read from `dataset` as `"1"`. What does `16 + "1"` give?', 'The text `"161"`, because `+` with a string joins them.'],
      ['The Network list shows `song.json 404`. What is the first thing to check?', 'The address: is the file name or path right? Here it should be `songs.json`.'],
      ['You tick Disable cache, close DevTools and reload. Is the cache still off?', 'No. It works only while DevTools is open.'],
      ['The choir photo of 2.4 MB takes 3200 ms on a 6 megabit line. How long for 240 kB?', 'A tenth: about **320 ms**.'],
      ['Lighthouse gives 92, then 87, on the same page. What does it mean?', 'Probably nothing changed. Runs differ. Look at several runs and at the advice.'],
      ['Only one member sees an old voice part. Where do you look first?', 'In the Application panel, at `localStorage`, key `voice`.']
    ],
    takeaways: [
      'Start from the symptom, then choose one panel.',
      'A crossed-out declaration lost to another one.',
      'Changes made in DevTools vanish on reload.',
      'Read the first error first.',
      'No error but a wrong result: set a breakpoint.',
      'In Network check status, size and time, with the cache off.',
      'Your laptop is not your visitor\'s phone: throttle and measure.',
      'Stored values and old files explain faults that only one person has.'
    ],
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
    portal: {
      good: [
        'Pick the panel from the symptom: Elements for looks, Console and Sources for behaviour, Network for missing or slow files, Performance and Lighthouse for speed, Application for stored data.',
        'Test with the cache off and throttling on, fix the source file, and repeat the steps that showed the fault.'
      ],
      code: { lang: 'js', tags: ['devtools', 'debugging', 'performance'], src: "// In the Console only\n$0;                    // selected element\n$$('button');          // all buttons as an array\ngetEventListeners($0); // listeners on the selected element\ndebugger;              // pause here when DevTools is open" }
    }
  });
})();
