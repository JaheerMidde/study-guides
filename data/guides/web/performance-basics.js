(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('performance-basics', {
    schema: 3,
    id: 'performance-basics',
    track: 'web',
    order: 17,
    level: 'Easy',
    title: 'Web performance basics: what slow means and how to measure it',
    concepts: ['performance', 'vitals', 'lcp', 'measurement'],
    verified: '2026-12-29',
    goal: 'After this guide you can say in numbers how fast a page is, find the reason when it is slow, and repair the most common causes.',
    ask: ['What does **"slow"** mean for a person, and which numbers measure it?', 'What is the difference between **lab** data and **field** data?', 'Why do teams look at the **75th percentile** and not at the average?', '**Where do you look first** when a page feels slow?'],
    plain: 'Somebody says: "The page is slow." What exactly do I measure, and what do I do then?',
    start: {
      know: 'You know how a browser loads a page, and how to open the DevTools.',
      need: 'Open any website and the DevTools next to this guide. Then you can look at the numbers for a real page.'
    },
    words: [
      ['LCP', 'How long until the largest visible part of the page is there.'], ['INP', 'How fast the page reacts to clicks and keys.'], ['CLS', 'How much the content jumps.'], ['Core Web Vitals', 'These three numbers together.'], ['Lab data', 'Measured by you, in a test.'], ['Field data', 'Measured during visits of real users.'], ['Percentile', 'A value below which a certain part of all values lies.'], ['TTFB', 'The time until the first byte of the answer arrives.'], ['Budget', 'A limit that your page must not exceed.'],
      ['FCP', 'The time until the first text or image appears.'],
      ['Main thread', 'The one thread that runs your JavaScript, calculates the layout and reacts to clicks.'],
      ['Long task', 'Work that blocks the main thread for more than 50 ms.'],
      ['Web font', 'A font that the page brings along as a file.'],
      ['Third-party script', 'Code from another company on your page.']
    ],
    big: [
      '"Slow" can mean three different things. The page takes long to appear. Or it is there, but does not react. Or it reacts, but everything jumps while you read. These are three problems, with three different causes.',
      { figure: 'three' },
      'So the first question is always: **which of the three is it?** The second: **is it really so for the users, or only for me?** Only then do you change something.'
    ],
    lesson: [
      {
        title: 'Three numbers',
        body: [
          { word: ['Core Web Vitals', 'Google chose these three numbers. They are the same for every website, so you can compare.'] },
          { word: ['LCP', 'Largest Contentful Paint. The time until the largest image or text block in the visible part is shown.'] },
          { word: ['INP', 'Interaction to Next Paint. The time from a click or a key until the screen changes. One of the slowest interactions of the visit counts.'] },
          { word: ['CLS', 'Cumulative Layout Shift. Not a time but a score: how much the visible content moves without the user doing anything.'] },
          { table: { title: 'What is good?', head: ['Number', 'Good', 'Poor', 'The user says'], rows: [['LCP', 'up to 2.5 s', 'over 4 s', '"When does it come?"'], ['INP', 'up to 200 ms', 'over 500 ms', '"I clicked, but nothing happens."'], ['CLS', 'up to 0.1', 'over 0.25', '"I clicked on the wrong thing!"']] } },
          { demo: 0 },
          { think: { q: 'A page is there after one second. But when you open the menu, it takes 700 ms. Which number is poor?', a: 'INP. The loading was fast, so LCP is good. The reaction to a click is slow.' } },
          'You will also see a fourth number in every tool. It is not one of the three, but it helps you to find the cause:',
          { word: ['FCP', 'First Contentful Paint. The time until the first text or image is on the screen. Up to 1.8 seconds is good.'] },
          '**What is the difference between FCP and LCP?** FCP is the first sign of life, for example the logo. LCP is the moment when the important content is there.',
          'If both are late, something blocks the whole page: the server, or CSS and scripts in the head. If only LCP is late, it is mostly the main image.',
          '**How does the browser know the largest element?** It checks while the page loads. First the heading may be the largest, then a photo appears that is larger. Each time it reports a new candidate. When the user clicks, types or scrolls, it stops, and the last candidate counts.'
        ]
      },
      {
        title: 'Measuring: lab and field',
        body: [
          { word: ['Lab data', 'You start a test, for example with Lighthouse. One computer, one network, one visit.'] },
          { word: ['Field data', 'A small script in the page reports the numbers from real visits. Google also collects them in Chrome, in the CrUX report.'] },
          { table: { title: 'What are they good for?', head: ['', 'Lab', 'Field'], rows: [['Question', 'Why is it slow?', 'Is it slow for the users?'], ['Good', 'You can repeat it at any time', 'Real devices and networks'], ['Weak', 'It is not your users', 'It does not show the cause']] } },
          'You need both. The field finds the problem, and the lab explains it.',
          'A normal Lighthouse test does not click on anything. So it cannot measure INP. It shows the **Total Blocking Time** as a hint: how long JavaScript kept the page busy.',
          { think: { q: 'Lighthouse gives 98 points, but users complain. Who is right?', a: 'The users. Lighthouse shows one visit under chosen conditions. The users have older phones, worse networks, and they click on things.' } }
        ]
      },
      {
        title: 'Why not the average?',
        body: [
          'Ten users visit your page. For seven it takes 1 second, and for three it takes 9 seconds. The average is 3.4 seconds. But **nobody** waited 3.4 seconds.',
          { word: ['Percentile', 'Sort all values from fast to slow. The 75th percentile, or p75, is the value at three quarters of the list. 75 percent of the visits were at least that fast.'] },
          { figure: 'p75' },
          'Google uses the p75 for the Core Web Vitals. If the p75 of your LCP is 2.4 seconds, at least three out of four visits are good.',
          { play: { id: 'p75', title: 'Try it', task: 'Compare the average with the p75. Then change one of the slow values to 30 and run it again. Which number changes?', js: "const times = [1, 1.2, 0.9, 1.1, 8, 1, 9.5, 1.3];\n\nconst sorted = times.toSorted((a, b) => a - b);\nconst average = times.reduce((s, t) => s + t, 0) / times.length;\nconst p75 = sorted[Math.ceil(sorted.length * 0.75) - 1];\n\nconsole.log(sorted);\nconsole.log('average', average);\nconsole.log('p75', p75);" } },
          { think: { q: 'The p75 is 1.3 seconds. Does that mean that nobody waits long?', a: 'No. One quarter of the visits is slower, maybe much slower. For important pages, look at the p95 too.' } }
        ]
      },
      {
        title: 'Where does the time go?',
        body: [
          'Your LCP is 4 seconds. Which part of it is the problem? Divide the time into four parts:',
          { ordered: ['**Waiting for the server.** This is the TTFB.', '**Finding the image.** The browser has to notice first that it needs it.', '**Loading the image.**', '**Showing it.** CSS or JavaScript can still delay it.'] },
          { word: ['TTFB', 'Time to First Byte. Up to 0.8 seconds is good. If it is long, nothing in the frontend helps. The server or the distance is the problem.'] },
          { demo: 1 },
          'You see these parts in the DevTools, in the panel **Performance**, or in the list of files in **Network**.',
          { think: { q: 'The TTFB is 3 seconds, and the LCP is 4 seconds. Should you make the image smaller?', a: 'That saves only a little. Three of the four seconds are lost before the browser has even seen the HTML. Start with the server or with caching.' } }
        ]
      },
      {
        title: 'Why the page does not react',
        body: [
          'For LCP you look at files. For INP you look at something else: at the thread.',
          { word: ['Main thread', 'The one thread that runs your JavaScript, calculates layout, paints and reacts to clicks. It does one thing at a time.'] },
          { word: ['Long task', 'A piece of work that keeps the main thread busy for more than 50 milliseconds.'] },
          'If a click comes during a long task, it has to wait until the task is finished. The time from the click to the new picture has three parts:',
          { table: { title: 'The three parts of an interaction', head: ['Part', 'What happens', 'If it is long'], rows: [['**Input delay**', 'The click waits, because the thread is busy', 'Something else runs: a large script, a timer, a third-party script'], ['**Processing**', 'Your click functions run', 'You do too much in them. Show the change first, and do the rest later.'], ['**Presentation delay**', 'Style, layout and paint', 'Too many elements, or a large part of the page changes']] } },
          'An example: 150 ms waiting, 60 ms in your function, 90 ms for layout and paint. Together that is 300 ms, so INP needs improvement. The largest part is the waiting. It would not help to make your click function faster.',
          { think: { q: 'A click function takes only 5 ms, but the INP is 400 ms. Where do you look?', a: 'At the other two parts. Either another long task was running at that moment, or the browser needs long for the layout afterwards.' } }
        ]
      },
      {
        title: 'The common causes',
        body: [
          { table: { title: 'What is usually wrong', head: ['Problem', 'Usual cause', 'What helps'], rows: [['LCP', 'A large image, or one that is found late', 'A smaller file, the right size, `fetchpriority="high"`'], ['LCP', 'The server is slow', 'Caching, a CDN'], ['INP', 'Too much JavaScript at once', 'Load less, divide long work into pieces'], ['CLS', 'Images without a size', 'Write `width` and `height`'], ['CLS', 'A banner that appears later', 'Reserve the space for it']] } },
          { lines: { title: 'A good main image', lang: 'html', rows: [
            ['<img src="team.avif"', 'A modern format, such as AVIF or WebP. The files are smaller.'],
            ['     alt="Our team in the office"', 'The description for people who do not see it.'],
            ['     width="800" height="500"', 'The browser reserves the space. Nothing jumps.'],
            ['     fetchpriority="high">', 'Load this one first.']
          ] } },
          '`loading="lazy"` means: load the image only when the user scrolls near it. This is good for images further down. For the **main image** it is wrong, because it makes the LCP worse.',
          { play: { id: 'size', title: 'Try it', height: 210, task: 'The grey box stands for an image that has not loaded yet. Remove `height: 120px` and see where the text moves. This jump is what CLS measures.', html: '<style>\n.image {\n  height: 120px;\n  background: #ddd;\n}\n</style>\n\n<h3>News</h3>\n<div class="image"></div>\n<p>The text that you are reading.</p>' } },
          { think: { q: 'Why does `width` and `height` in the HTML help, even if CSS changes the size later?', a: 'The browser calculates the ratio from both numbers. So it knows how high the image will be, before it is loaded.' } }
        ]
      },
      {
        title: 'Fonts: text that is invisible or jumps',
        body: [
          { word: ['Web font', 'A font that is not on the device. The page brings it along as a file, usually in the format WOFF2.'] },
          'The browser notices late that it needs this file. First it reads the HTML, then the CSS, and only when a text uses the font does it start the download. What should it show until then?',
          { table: { title: 'What font-display decides', head: ['Value', 'What the user sees'], rows: [['`block`', 'Nothing for up to 3 seconds. The text is there but invisible.'], ['`swap`', 'At once a normal font, and later the web font. The text can jump.'], ['`optional`', 'A normal font. The web font is used only if it is there almost at once. Nothing jumps.']] } },
          { lines: { title: 'A good font', lang: 'css', rows: [
            ['@font-face {', 'Makes a font known to the page.'],
            ["  font-family: 'Inter';", 'The name that you use in your CSS.'],
            ["  src: url('/inter.woff2') format('woff2');", 'The file, from your **own** server. So no second connection is needed.'],
            ['  font-display: swap;', 'Show the text at once.'],
            ['}', 'The rule ends.']
          ] } },
          'A jump happens because two fonts have different widths. A line breaks at another place, and everything below moves. That counts for CLS. With `size-adjust` you can make the replacement font about as wide as the web font.',
          'And keep it small. Each weight, such as normal and bold, is a file of its own. Two files are enough for most pages. The most important one can be loaded early with `<link rel="preload">`, as in the first guide.',
          { think: { q: 'The heading is the largest element of the page and uses a web font with `font-display: block`. Which number suffers?', a: 'LCP, and probably FCP too. The heading stays invisible until the font is there.' } }
        ]
      },
      {
        title: 'Scripts from other companies',
        body: [
          { word: ['Third-party script', 'Code from another company that runs on your page: visitor statistics, advertising, a chat window.'] },
          'Such a script costs more than its size. It often comes from another domain, so DNS, TCP and TLS are needed again. It runs on **your** main thread. It can load further scripts that you never see in your code. And the other company can change it at any time.',
          'So go through them one by one, with three questions:',
          { ordered: ['**Does anybody still need it?** Many scripts belong to a project that ended long ago. Removing is the best optimisation.', '**When is it needed?** A chat window is not needed before the user wants to chat. Show a simple button, and load the script after the click.', '**How is it loaded?** Always with `async` or `defer`, so that it does not stop the parser.'] },
          { lines: { title: 'Load the chat only when it is needed', lang: 'js', rows: [
            ["chatButton.addEventListener('click', () => {", 'The user wants to chat.'],
            ["  const script = document.createElement('script');", 'Create a script element.'],
            ["  script.src = 'https://chat.example/widget.js';", 'Now the browser knows the address.'],
            ['  document.head.append(script);', 'With this, the download starts.'],
            ['}, { once: true });', 'Only at the first click.']
          ] } },
          'To see the damage, block such a script in the Network panel, as you learned in the guide on the DevTools. Measure with and without it. Then you can speak about numbers and not about opinions.',
          { think: { q: 'The marketing team needs a script for statistics. It takes 400 ms of the main thread. Do you delete it?', a: 'Not on your own. Show the numbers, and look for a way together: load it later, use fewer of its functions, or choose a lighter tool.' } }
        ]
      },
      {
        title: 'The right order of work',
        body: [
          { ordered: ['**Ask:** which page, which device, and which of the three problems?', '**Look at the field data:** is it really poor, and for whom?', '**Repeat it in the lab:** DevTools with a slow network and a slow CPU.', '**Find the largest part** of the time.', '**Change one thing.**', '**Measure again.** Keep the change only if it helped.'] },
          'Point 5 is important. If you change five things at once, you do not know which one helped. Maybe one of them even made it worse.',
          { think: { q: 'A colleague wants to begin by making all icons smaller. They are 3 kB together. What do you say?', a: 'First measure. If the main image has 2 MB, the icons do not matter. Start with the largest part.' } }
        ]
      },
      {
        title: 'Staying fast',
        body: [
          'Pages do not get slow in one day. Each week something small is added: a library, a chat window, a larger image. After a year the page is slow, and nobody knows why.',
          { word: ['Budget', 'For example: not more than 170 kB of JavaScript, and an LCP of at most 2.5 seconds. An automatic test stops a change that exceeds it.'] },
          'And somebody must look at the field data regularly. A budget without a person who feels responsible is soon ignored.',
          { think: { q: 'A new feature needs 60 kB more, and the budget is full. What are your choices?', a: 'Load the feature only when it is used, remove something else, or decide together to raise the budget. The point is that somebody decides, and that it does not just happen.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Dividing long work', body: [
        'JavaScript and clicks share one thread. If your code runs for 300 ms, a click must wait that long. Divide the work and give the browser a pause in between: `await scheduler.yield()`, or `await new Promise(r => setTimeout(r))` in older browsers.'
      ] },
      { title: 'What counts for CLS?', body: [
        'Only movements that the user did not cause. If something opens within half a second after a click, it does not count. The movements are put into groups, and the worst group is your score.'
      ] },
      { title: 'What happened to FID?', body: [
        'First Input Delay was the older number. It measured only how long the **first** click had to wait. In March 2024, INP replaced it, because it looks at all interactions and at the whole time until the screen changes.'
      ] },
      { title: 'Feeling fast', body: [
        'Not everything is a number. Show at once that something is happening: a pressed button, a grey placeholder in the right size. The waiting time is the same, but it feels shorter, and nothing jumps.'
      ] }
    ],
    walk: [
      'Here is the head of a page and its main image. Every line that has to do with speed is explained.',
      { code: { label: 'index.html', lang: 'html', src: '<head>\n  <link rel="stylesheet" href="style.css">\n  <script src="app.js" defer></script>\n</head>\n<body>\n  <h1>Our team</h1>\n  <img src="team.avif" alt="Our team in the office"\n       width="800" height="500" fetchpriority="high">\n\n  <h2>News</h2>\n  <img src="news.avif" alt="The new building"\n       width="400" height="250" loading="lazy">\n</body>', notes: [
        '**`defer`:** the script does not stop the building of the page.',
        '**The main image** is in the HTML, so the browser finds it early. It has a size and a high priority.',
        '**The image further down** is loaded later, with `loading="lazy"`. It also has a size.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself: a small report', task: 'Write a function `rate(lcp)` that returns "good" up to 2.5, "poor" above 4, and "needs work" in between.', js: "function rate(lcp) {\n  \n}\n\nconsole.log(rate(1.8));\nconsole.log(rate(3.1));\nconsole.log(rate(5));", solution: "function rate(lcp) {\n  if (lcp <= 2.5) return 'good';\n  if (lcp > 4) return 'poor';\n  return 'needs work';\n}\n\nconsole.log(rate(1.8));\nconsole.log(rate(3.1));\nconsole.log(rate(5));" } }
    ],
    mistakes: [
      { wrong: 'It is fast on my computer.', right: 'Your users have other devices. Look at the field data, or slow your test down.' },
      { wrong: 'The average is good.', right: 'An average hides the slow visits. Look at the 75th percentile.' },
      { wrong: '`loading="lazy"` on every image.', right: 'Not on the main image. It would load later.' },
      { wrong: '100 points in Lighthouse, so we are finished.', right: 'It is one test without clicks. Compare it with real visits.' },
      { wrong: 'Changing many things at once.', right: 'Change one thing, measure, and decide.' },
      { wrong: 'The INP is poor, so I make my click function faster.', right: 'First look which of the three parts is long. Often the click waits for something else.' },
      { wrong: 'Four weights of a web font, because the design has them.', right: 'Each one is a file. Take two, and load them from your own server.' }
    ],
    say: [
      'Slow can mean three things, and there is a number for each. LCP says when the main content is visible, good is up to 2.5 seconds. INP says how fast the page reacts, good is up to 200 milliseconds. CLS says how much it jumps, good is up to 0.1.',
      'I look at field data first, at the 75th percentile, because an average hides the slow visits. Then I repeat the problem in the lab, with a slow network and CPU, and look for the largest part of the time.',
      'I change one thing and measure again. Typical causes are large images, too much JavaScript and images without a size. A budget in the build keeps the page fast.'
    ],
    follow: [
      ['Why the 75th percentile and not the 95th?', 'The p75 covers most visits and is stable, also with fewer visitors. The p95 is closer to the worst cases but changes a lot. For important pages I look at both.'],
      ['How do you measure INP yourself?', 'In the field with the library `web-vitals`. In the DevTools I record in the Performance panel, and click while it is recording.'],
      ['What do you do if there is no field data?', 'I add the collection first, because it is little work. In the meantime I test the most important page on a normal phone.'],
      ['What helps against a slow TTFB?', 'Caching the HTML, a CDN near the user, and faster work on the server. In the frontend I cannot repair it.'],
      ['What is the difference between FCP and LCP?', 'FCP is the first text or image on the screen. LCP is the largest one in the visible part. If both are late, the whole page is blocked. If only LCP is late, it is usually the main image.'],
      ['What are the three parts of INP?', 'Input delay, processing and presentation delay. The click waits for the thread, then my functions run, then the browser calculates layout and paints. I look for the largest part first.'],
      ['How do web fonts affect performance?', 'They are found late, so text can stay invisible or jump. I use `font-display: swap` or `optional`, few files from my own server, and preload the most important one.'],
      ['How do you handle third-party scripts?', 'I ask whether they are still needed, load them with `async` or `defer`, and some only after a click. I measure the page with and without them.']
    ],
    quiz: [
      ['Which number is poor when the text jumps while you read?', 'CLS.'],
      ['What is a good LCP?', 'Up to 2.5 seconds, at the 75th percentile of the visits.'],
      ['What does field data tell you that lab data does not?', 'How fast the page really is for the users.'],
      ['Why should images have `width` and `height`?', 'So that the browser reserves the space, and nothing jumps.'],
      ['The TTFB is 2 seconds. Where is the problem?', 'Before the frontend: on the server, or on the way to it.'],
      ['Which number says how fast the page reacts to a click?', 'INP. Good is up to 200 ms.'],
      ['From how many milliseconds is a task called long?', 'More than 50.'],
      ['A text stays invisible for two seconds and then appears. What is the likely reason?', 'A web font with `font-display: block`, or without any value. The browser waits for the file.'],
      ['Why can removing one small third-party script help a lot?', 'It needs its own connection, runs on the main thread, and may load further scripts.']
    ],
    takeaways: [
      'Slow means: appears late (LCP), reacts late (INP) or jumps (CLS).',
      'Good is 2.5 s, 200 ms and 0.1.',
      'Field data finds the problem, lab data explains it.',
      'Look at the 75th percentile and not at the average.',
      'Repair the largest part first, one change at a time.',
      'Give images a size, and never load the main image lazily.',
      'A budget keeps the page fast.',
      'FCP is the first sign of life, LCP is the main content.',
      'A click waits while a long task runs. Look at the three parts of INP.',
      'Load few fonts from your own server, with `font-display`.',
      'Question every third-party script.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 150', title: 'Three kinds of slow',
        desc: 'Three boxes: appears late is LCP, reacts late is INP, jumps is CLS.',
        caption: 'Each problem has its own number.',
        svg: `${B(6, 14, 110, 60, 'f-blue', 'appears late')}${B(125, 14, 110, 60, 'f-yellow', 'reacts late')}${B(244, 14, 110, 60, 'f-red', 'jumps')}${A('M61 76 V98')}${A('M180 76 V98')}${A('M299 76 V98')}${T(61, 122, 'LCP', 'd-bold d-mid')}${T(180, 122, 'INP', 'd-bold d-mid')}${T(299, 122, 'CLS', 'd-bold d-mid')}`
      },
      {
        id: 'p75', viewBox: '0 0 360 190', title: 'Eight visits, sorted from fast to slow',
        desc: 'Eight bars, sorted by time. Six are short, the last two are very long. A mark stands at the sixth bar, the 75th percentile.',
        caption: 'Six of eight visits are 75 percent. The sixth value is the p75. The average is higher than six of the eight values.',
        svg: [0.9, 1, 1, 1.1, 1.2, 1.3, 8, 9.5].map((v, i) => `<rect class="${i > 5 ? 'f-red' : i === 5 ? 'f-yellow' : 'f-green'}" x="${14 + i * 42}" y="${158 - v * 13}" width="34" height="${v * 13}" rx="3"/>` + T(31 + i * 42, 180, String(v), 'd-dim d-small d-mid')).join('') + T(241, 98, 'p75', 'd-bold d-mid') + A('M241 104 V134')
      }
    ],
    demos: [
      {
        title: 'Good or poor?',
        intro: 'Move the sliders and see how the page is rated.',
        markup: `<div class="demo-controls"><label>LCP <input type="range" class="vi-l" min="0.5" max="6" step="0.1" value="2"></label><label>INP <input type="range" class="vi-i" min="50" max="700" step="10" value="350"></label><label>CLS <input type="range" class="vi-c" min="0" max="0.4" step="0.01" value="0.05"></label></div><div class="demo-stage"><p>LCP <b class="vi-lt"></b></p><p>INP <b class="vi-it"></b></p><p>CLS <b class="vi-ct"></b></p></div><p class="demo-readout vi-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), rate = (v, g, p) => v <= g ? 'good' : v > p ? 'poor' : 'needs work';
          function draw() {
            const l = +$('.vi-l').value, i = +$('.vi-i').value, c = +$('.vi-c').value, r = [rate(l, 2.5, 4), rate(i, 200, 500), rate(c, 0.1, 0.25)];
            G.put($('.vi-lt'), l.toFixed(1) + ' s: ' + r[0]); G.put($('.vi-it'), i + ' ms: ' + r[1]); G.put($('.vi-ct'), c.toFixed(2) + ': ' + r[2]);
            const bad = ['LCP', 'INP', 'CLS'].filter((_, k) => r[k] !== 'good');
            G.put($('.vi-r'), bad.length ? 'Not all three are good. Look at ' + bad.join(' and ') + '.' : 'All three are good, so the page passes.');
          }
          for (const s of ['.vi-l', '.vi-i', '.vi-c']) $(s).addEventListener('input', draw); draw();
        },
        read: 'The page passes only when **all three** are good. A fast LCP does not make up for a slow INP.'
      },
      {
        title: 'What does the change save?',
        intro: 'The LCP has four parts. Choose a repair and see what it does.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="pa-a"> Cache on the server</label><label><input type="checkbox" class="pa-b"> Image directly in the HTML</label><label><input type="checkbox" class="pa-c"> Image as AVIF, smaller</label></div><div class="demo-stage"><div class="pa-bar"></div></div><p class="demo-readout pa-r" aria-live="polite"></p>`,
        css: '.pa-bar div{display:flex;gap:10px;align-items:center;margin:6px 0;font-size:14px}.pa-bar i{display:block;height:16px;border-radius:4px;background:var(--accent)}.pa-bar span{flex:0 0 130px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const P = [['wait for the server', $('.pa-a').checked ? 300 : 900], ['find the image', $('.pa-b').checked ? 50 : 800], ['load the image', $('.pa-c').checked ? 500 : 1900], ['show it', 200]], sum = P.reduce((s, p) => s + p[1], 0);
            $('.pa-bar').replaceChildren(...P.map(([n, ms]) => { const d = document.createElement('div'), s = document.createElement('span'), i = document.createElement('i'); s.textContent = n; i.style.width = ms / 20 + 'px'; d.append(s, i, ms + ' ms'); return d; }));
            G.put($('.pa-r'), 'LCP: ' + (sum / 1000).toFixed(2) + ' s, ' + (sum <= 2500 ? 'good.' : sum > 4000 ? 'poor.' : 'needs work.'));
          }
          for (const s of ['.pa-a', '.pa-b', '.pa-c']) $(s).addEventListener('change', draw); draw();
        },
        read: 'The numbers are an example. The method is always the same: repair the longest part first.'
      }
    ],
    prereqs: [['page-load', 'how the browser loads a page'], ['html-basics', 'images with `width` and `height`'], ['devtools', 'the panels Network and Performance']],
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
      ['Chrome for Developers: CrUX methodology', 'https://developer.chrome.com/docs/crux/methodology'],
      ['web.dev: First Contentful Paint', 'https://web.dev/articles/fcp'],
      ['web.dev: INP in detail', 'https://web.dev/articles/optimize-inp'],
      ['web.dev: Best practices for fonts', 'https://web.dev/articles/font-best-practices'],
      ['web.dev: Third-party JavaScript', 'https://web.dev/articles/optimizing-content-efficiency-loading-third-party-javascript']
    ],
    portal: {
      good: ['LCP, INP and CLS say whether people can see, use and read the page. Good is 2.5 s, 200 ms and 0.1 or less, at the 75th percentile of real visits.', 'Field data finds the problem, lab tools explain it. Repair the largest part first and keep it with a budget.'],
      code: { lang: 'html', tags: ['performance', 'vitals', 'lcp', 'measurement'], src: '<script src="app.js" defer></script>\n<img src="team.avif" alt="Our team in the office"\n     width="800" height="500" fetchpriority="high">' }
    }
  });
})();
