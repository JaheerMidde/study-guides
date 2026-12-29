(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('design-method', {
    schema: 3,
    id: 'design-method',
    track: 'method',
    order: 1,
    level: 'Easy',
    title: 'How do you run a frontend design interview?',
    concepts: ['architecture', 'communication', 'system-design'],
    verified: '2026-12-29',
    goal: 'After this guide you have a fixed plan for every frontend design question, so that you never sit there and do not know what to say next.',
    ask: ['How do you use the **first minutes** of a frontend design interview?', 'What must your answer **cover**, and in which order?', 'How do you choose what to look at **deeply**?', 'What do you do with a **hint**, a **silence**, or a question you can only answer with **"it depends"**?'],
    plain: 'Somebody says "Design a news feed" and gives you 45 minutes. What do you do?',
    start: {
      know: 'You have built pages with React and loaded data from a server.',
      need: 'There is no single right solution here. The interviewer wants to see **how you think**. So a clear order is worth more than many technical words.'
    },
    words: [
      ['Requirements', 'What the thing must be able to do.'], ['Scope', 'What belongs to the task and what does not.'], ['Component tree', 'Which component lies inside which other one.'], ['Data model', 'What the data looks like.'], ['API', 'The agreed requests between page and server.'], ['Trade-off', 'You win something and pay for it with something else.'], ['Deep dive', 'One part that you explain in detail.']
    ],
    big: [
      'Learn this plan by heart. It fits nearly every design question:',
      { figure: 'plan' },
      { table: { title: 'The plan for 45 minutes', head: ['Minutes', 'What you do'], rows: [['0 to 5', '**Ask:** who, what, how many?'], ['5 to 10', '**Draw:** the page and its components'], ['10 to 17', '**Data:** state, data model, API'], ['17 to 23', '**Loading:** what comes first, and all states'], ['23 to 35', '**Deep dive:** one or two difficult parts'], ['35 to 42', '**Quality:** speed, accessibility, security, tests'], ['42 to 45', '**Summary**']] } },
      'As an example, we use "Design a product list with search" in the whole guide.'
    ],
    lesson: [
      {
        title: 'Ask first',
        body: [
          'Most people start to draw at once. That is the most frequent mistake. "Product list" can mean 20 products or 2 million.',
          { word: ['Requirements', 'There are two kinds: what can the user **do**, and how **good** must it be?'] },
          { word: ['Scope', 'Also say what you leave out: "I will not look at payment."'] },
          { table: { title: 'Good questions', head: ['Question', 'What the answer changes'], rows: [['How many products are there?', '20: load all. A million: search on the server.'], ['Phone or computer?', 'Small first load, large buttons'], ['Must search engines find it?', 'Then the server makes the HTML'], ['How new must the prices be?', 'How long you may cache'], ['What does the user do most often?', 'What is loaded first']] } },
          'A question is good if the answer **changes something in your design**. "Which colour is the button?" changes nothing.',
          { think: { q: 'The interviewer says: "Decide that yourself." What do you do?', a: 'Name an assumption aloud and write it down: "Then I assume about 10,000 products, mostly on phones." Now you both have the same task.' } }
        ]
      },
      {
        title: 'From a sentence to numbers',
        body: [
          '"Many users" is not a number. With a rough calculation you know whether something is a problem at all. You need no exact values, only the right **size**: thousand, million or billion.',
          'Learn a few numbers by heart, then you can calculate everything in your head:',
          { table: { title: 'Numbers to remember', head: ['Thing', 'Rough size'], rows: [
            ['a day', '86,400 seconds, so about 100,000'],
            ['busy hour', 'about 3 times the average'],
            ['JSON of one entry in a list', '0.5 to 1 kB'],
            ['small preview picture', '20 to 50 kB'],
            ['large picture', '100 to 200 kB'],
            ['good first load of JavaScript', 'under 170 kB'],
            ['slow phone network', 'about 1.5 Mbit per second, so 200 kB per second']
          ] } },
          { play: { id: 'estimate', title: 'Try it: calculate a product list', task: 'A visitor scrolls through 200 products. How long would they wait if you loaded all pictures at once?', js: "const visitors = 2_000_000, pagesEach = 5;               // per day\nconst perSecond = visitors * pagesEach / 100_000;        // a day has about 100,000 seconds\nconsole.log('requests per second on average:', perSecond, '| in the busy hour:', perSecond * 3);\n\nconst items = 24, json = 0.7, picture = 40;              // kB\nconst all = items * (json + picture), visible = 6 * picture + items * json;\nconst slow = 200;                                        // kB per second\nconsole.log('all 24 pictures: ', Math.round(all), 'kB,', (all / slow).toFixed(1), 's on a slow phone');\nconsole.log('only 6 visible:  ', Math.round(visible), 'kB,', (visible / slow).toFixed(1), 's');" } },
          'Now a sentence such as "I load pictures only when they come into view" is no longer a habit but a **result**: 1.3 seconds instead of 4.9.',
          'Say each calculation aloud and round boldly. "2 million times 5, divided by 100,000, that is 100 per second." Nobody checks whether it was 115.',
          { think: { q: 'Is 300 requests per second a lot?', a: 'For a server that has to calculate each time, already noticeable. For a CDN that hands out a stored answer, nothing. So the next question is: may one store the answer?' } }
        ]
      },
      {
        title: 'Draw the whole',
        body: [
          { word: ['Component tree', 'First the page as boxes, then the boxes as a tree.'] },
          { figure: 'tree' },
          'For each box, say one sentence: "The search field holds nothing itself. It tells the page what was typed."',
          'Then say **where the state lives**. You know the rule: in the lowest component that contains everybody who needs it. Search text and filters are needed by the field and by the list. So they belong to the page, or even better: into the URL.',
          { think: { q: 'Why begin with the whole page and not with the most interesting part?', a: 'So the interviewer sees where you are going, and can steer you. If time runs out, there is a complete picture and not only half of a detail.' } }
        ]
      },
      {
        title: 'Data and API',
        body: [
          { word: ['Data model', 'Write down one real object. This prevents misunderstandings.'] },
          { word: ['API', 'One real request with its answer is worth more than ten sentences.'] },
          { code: { label: 'one request and its answer', lang: 'http', src: "GET /api/products?q=pen&sort=price&after=p20\n\n200 OK\n{\n  \"items\": [\n    { \"id\": \"p21\", \"name\": \"Blue pen\", \"price\": 1000, \"image\": \"/img/p21\" }\n  ],\n  \"next\": \"p40\"\n}", notes: ['**`after` and `next`**: pages of data, so that not everything is loaded at once.', '**The price in paise**, so that there are no decimal mistakes.'] } },
          'Also say **which kind of state** each thing is:',
          { table: { title: 'Four kinds of state', head: ['Kind', 'Example', 'Where'], rows: [['From the server', 'The products', 'In a cache, for example TanStack Query'], ['In the address', 'Search text, filters', 'URL'], ['Of the page', 'Is the menu open?', '`useState`'], ['For the whole app', 'Theme, user', 'Context or a store']] } },
          { think: { q: 'Why does the search text belong in the URL?', a: 'The user can share the link, reload the page, and use the Back button. Many candidates forget this.' } }
        ]
      },
      {
        title: 'Loading, and all states',
        body: [
          'Say what the user sees first, and what comes later:',
          { ordered: ['The frame of the page and the first products, already as HTML from the server.', 'Then the pictures that are visible. All others only when scrolling.', 'Then code that is not needed at once, for example the filter menu on the phone.'] },
          'And then the question that interviewers like most: "**What if something goes wrong?**" For each part there are at least five states:',
          { demo: 0 },
          { think: { q: 'What do you show if the search finds nothing?', a: 'Not an empty page. "Nothing found for \'pne\'", a suggestion, and a button that removes the filters.' } }
        ]
      },
      {
        title: 'The deep dive',
        body: [
          { word: ['Deep dive', 'Here you show what you can do. Take the part that can **most easily go wrong**.'] },
          'In our example this could be the search while typing. Let the interviewer choose: "I could go into the search or into the long list. What interests you more?"',
          { word: ['Trade-off', 'There is hardly ever a solution without a disadvantage. Name it yourself.'] },
          'A good sentence always has the same form:',
          { lines: { title: 'The pattern', lang: 'text', rows: [
            ['I take …', '"I wait 300 ms after the last key press."'],
            ['because …', '"So not every letter sends a request."'],
            ['The price is …', '"The result comes a little later."'],
            ['If …, I would …', '"If the search ran in the browser, I would not wait at all."']
          ] } },
          { think: { q: 'The interviewer asks: "Why not simply Redux?" How do you answer?', a: 'With the pattern: "For server data I take a query library, because it brings caching and retrying. Redux could do it, the price would be more code. If the app already uses Redux, I would take RTK Query."' } }
        ]
      },
      {
        title: 'How are you judged?',
        body: [
          'The interviewer has a sheet in front of them. It hardly ever says "found the right solution". There is no single right one. It usually asks about these things:',
          { table: { title: 'What is on the sheet', head: ['Point', 'One sees it in', 'A frequent mistake'], rows: [
            ['understands the task', 'useful questions, a clear limit', 'begins at once with React'],
            ['structure', 'one always knows where you are', 'jumps from topic to topic'],
            ['knowledge', 'names the browser feature and how it works', 'only names of libraries'],
            ['weighing up', 'says what is lost', '"that is simply best practice"'],
            ['depth', 'goes down to an error case', 'stays on the surface everywhere'],
            ['working together', 'takes hints, asks back', 'defends the first idea']
          ] } },
          'From this follows how you use the time. An average answer to **everything** is worth less than a complete overview and **one** part that goes really deep.',
          'How deep is deep? Use the four questions of the guides: what does it do, how does it work inside, what does it cost, what goes wrong? Take "search while typing":',
          { ordered: ['**What:** ask after a pause of 250 milliseconds.', '**Inside:** each key clears the old timer and sets a new one.', '**Costs:** the answer comes a quarter of a second later.', '**Goes wrong:** an old answer overtakes a new one. So each answer carries its question, and I throw away what does not fit.'] },
          'With four such sentences, everybody notices that you have really built this.',
          { think: { q: 'You notice after 20 minutes that your first idea was bad. What do you do?', a: 'Say it: "With the long list my idea does not hold, because … I change it to …" This is a good sign and not a mistake. Real design works exactly like this.' } }
        ]
      },
      {
        title: 'Quality and the end',
        body: [
          'Go through this list quickly, with **one concrete sentence** for each point:',
          { table: { title: 'One sentence each', head: ['Topic', 'Example'], rows: [['Speed', '"The first products must be visible in 2.5 seconds."'], ['Accessibility', '"After a search, the number of results is announced."'], ['Security', '"Product texts are shown as text and never as HTML."'], ['Tests', '"I test the search with a fake server that is slow or fails."'], ['Release', '"First for 5% of the users, and I watch the errors."']] } },
          'And now the three situations that make people nervous:',
          { ordered: ['**A hint**, such as "What happens with a slow connection?" This is help. Say thank you, take it, and change your design.', '**Silence.** Think aloud: "I am weighing up two possibilities …" Nobody can judge thoughts that they do not hear.', '**"It depends."** Allowed only if you finish the sentence: "It depends on the number. With 100 products I load all, with 100,000 I search on the server."'] },
          'At the end: "I have designed … The most important decision was … With more time I would look at …"',
          { think: { q: 'You do not know a technology that is asked about. What do you say?', a: '"I have not used it. As I understand it, it solves … I would find out …" Do not invent anything. Interviewers notice this at once.' } }
        ]
      }
    ],
    deeper: [
      { title: 'What is different from a backend design', body: [
        'There, it is about servers, databases and queues. Here, it is about what the user sees and does: components, state, loading, slow phones, keyboards. If you talk about databases for ten minutes, you have missed the topic.'
      ] },
      { title: 'Numbers help', body: [
        'A rough calculation makes a good impression: "1,000 products with a picture of 50 KB each are 50 MB. So I cannot load all of them."'
      ] },
      { title: 'If time is running out', body: [
        'Say it openly: "I have five minutes left. I would rather talk about errors than about the filter menu." Choosing is a strength.'
      ] },
      { title: 'How to practise', body: [
        'Take a page that you use every day. Set a clock to 45 minutes and speak aloud. Record it and listen to it. After three rounds, the plan runs by itself.'
      ] }
    ],
    walk: [
      'The beginning of a good interview, word for word. Read it aloud:',
      { code: { label: 'the first five minutes', lang: 'text', src: "\"Before I begin, may I ask a few questions?\n How many products are there, and do people mostly use phones?\"\n\n        \"About 100,000. Mostly phones.\"\n\n\"Must search engines find the products?\"\n\n        \"Yes.\"\n\n\"Then I write down:\n   can do:    search, filter, open a product\n   must be:   fast on a phone, findable by Google\n   not today: payment, login\n Does that fit?\"\n\n        \"Yes.\"\n\n\"Good. Then I first draw the page, then I talk about the data,\n and after that I would go into the search. All right?\"", notes: [
        '**Three questions**, and each one changes the design.',
        '**The three lines** are written down, so that both can see them.',
        '**The last sentence** tells the interviewer the plan. Now they know that you have one.'
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'Starting to draw at once.', right: 'First three to five questions, then write down the result.' },
      { wrong: 'Showing only the case in which everything works.', right: 'Loading, empty, error, offline: say them without being asked.' },
      { wrong: 'Naming technologies without a reason.', right: '"I take … because … The price is …"' },
      { wrong: 'Defending your design against every hint.', right: 'Take the hint and improve the design.' },
      { wrong: 'Going into one detail for 30 minutes.', right: 'Keep an eye on the clock. First the whole, then one or two parts.' }
    ],
    say: [
      'I follow a fixed order. First I ask who uses it, what they do and how many there are, and I write down what belongs to the task. Then I draw the page with its components, and say where the state lives.',
      'After that come the data and one real request, then the loading and all states, also empty, error and offline. Then I go into one or two parts that can most easily go wrong.',
      'For each decision I say why, and what I pay for it. At the end I speak briefly about speed, accessibility, security and tests, and sum up the most important decisions.'
    ],
    follow: [
      ['What do you do if the interviewer asks a detail right at the beginning?', 'I answer briefly and say that I will come back to it. Then I return to my plan.'],
      ['Do you need to write code?', 'Usually not. A type, a request or a small function can make something clearer. Ask if they would like to see code.'],
      ['How do you choose the deep dive?', 'I ask: where would this most likely break in real life? Or what is special in this task? For a chat it is the connection, for a feed the long list.'],
      ['What if I have never built such a thing?', 'Say it, and go back to what you know: components, state, requests, errors. The plan works all the same.'],
      ['How do you estimate the load?', 'Users times actions, divided by 100,000 seconds per day, times three for the busy hour. I only want to know the size, not the exact number.']
    ],
    quiz: [
      ['What do you do in the first five minutes?', 'Ask questions, and write down what belongs to the task.'],
      ['When is a question a good one?', 'If the answer changes the design.'],
      ['Which states does a list have, apart from "loaded"?', 'Loading, empty, error, offline or out of date.'],
      ['How does a good sentence about a decision go?', 'I take …, because …, the price is …'],
      ['What do you do with a hint?', 'Take it and change the design.'],
      ['How do you finish "It depends"?', 'With: "on what", and a decision for each case.'],
      ['10 million actions per day: how many per second, roughly?', 'About 100 on average, about 300 in the busy hour.']
    ],
    takeaways: [
      'Ask, draw, data, loading, deep dive, quality, summary.',
      'Write down what belongs to the task and what does not.',
      'Say all states, not only the good one.',
      '"I take …, because …, the price is …"',
      'Think aloud, and see hints as help.'
    ],
    figures: [
      {
        id: 'plan', viewBox: '0 0 360 200', title: 'The seven steps',
        desc: 'Ask, draw, data, loading, deep dive, quality, summary, in two rows with arrows.',
        caption: 'Always the same order. Only the content changes.',
        svg: `${['Ask', 'Draw', 'Data', 'Loading'].map((t, i) => B(6 + i * 89, 20, 80, 52, 'f-blue', t) + (i < 3 ? A(`M${87 + i * 89} 46 H${93 + i * 89}`) : '')).join('')}${A('M313 76 V108')}${B(230, 112, 124, 60, 'f-yellow', 'Deep dive', '12 minutes')}${A('M228 142 H222')}${B(118, 112, 102, 60, 'f-green', 'Quality')}${A('M116 142 H110')}${B(6, 112, 102, 60, 'f-grey', 'Summary')}`
      },
      {
        id: 'tree', viewBox: '0 0 360 210', title: 'The components of the product list',
        desc: 'ProductPage at the top with the state for search and filter. Below it SearchField, Filters and ProductList. Below the list there is ProductCard.',
        caption: 'The page owns the search text, because the field and the list need it.',
        svg: `${B(100, 8, 160, 50, 'f-yellow', 'ProductPage', 'search, filters')}${A('M140 62 L64 88')}${A('M180 62 V88')}${A('M220 62 L296 88')}${B(6, 92, 108, 44, 'f-blue', 'SearchField')}${B(126, 92, 108, 44, 'f-blue', 'Filters')}${B(246, 92, 108, 44, 'f-blue', 'ProductList')}${A('M300 140 V158')}${B(246, 162, 108, 40, 'f-grey', 'ProductCard')}`
      }
    ],
    demos: [
      {
        title: 'The five states of a list',
        intro: 'Choose a state. Did you think of all of them?',
        markup: `<div class="demo-controls"><label>State <select class="dm-s"><option value="0">loading</option><option value="1">loaded</option><option value="2">empty</option><option value="3">error</option><option value="4">offline</option></select></label></div><div class="demo-stage"><div class="dm-v"></div></div><p class="demo-readout dm-r" aria-live="polite"></p>`,
        css: '.dm-v>div{border:1px solid var(--line);border-radius:8px;padding:10px;margin:6px 0;min-height:1.4em}.dm-v .sk{background:var(--line);opacity:.6}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const S = [[['', '', ''], 'Grey rows in the right size, so that nothing jumps later.'], [['Blue pen, 10 INR', 'Red pen, 12 INR', 'Bag, 90 INR'], 'The normal case. Most candidates speak only about this one.'], [['Nothing found for "pne". Remove the filters?'], 'Say what was searched for, and offer a way out.'], [['The products could not be loaded.  [Try again]'], 'Short, without technical words, and with a button.'], [['No connection. Here is what was loaded last:', 'Blue pen, 10 INR', 'Red pen, 12 INR'], 'Old data with a note is better than none.']];
          function draw() { const i = +$('.dm-s').value; $('.dm-v').replaceChildren(...S[i][0].map(t => { const d = document.createElement('div'); d.textContent = t; if (i === 0) d.className = 'sk'; return d; })); G.put($('.dm-r'), S[i][1]); }
          $('.dm-s').addEventListener('change', draw); draw();
        },
        read: 'Make it a habit: for each part of the page, name these five aloud.'
      },
      {
        title: 'A clock for practising',
        intro: 'Choose the minute and see where you should be.',
        markup: `<div class="demo-controls"><label>Minute <input type="range" class="dk-m" min="0" max="45" value="0"> <span class="dk-v"></span></label></div><div class="demo-stage"><p>Now: <b class="dk-n"></b></p></div><p class="demo-readout dk-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const P = [[5, 'Ask', 'Say: "Who uses it, and how many products are there?"'], [10, 'Draw', 'Say: "The page has a search field, filters and a list."'], [17, 'Data', 'Say: "A request looks like this, and this is the answer."'], [23, 'Loading', 'Say: "The user first sees …, and in case of an error …"'], [35, 'Deep dive', 'Say: "I would like to go into the search. Is that all right?"'], [42, 'Quality', 'Say: "For the speed I set a limit of 2.5 seconds."'], [46, 'Summary', 'Say: "The most important decision was …"']];
          function draw() { const m = +$('.dk-m').value, p = P.find(x => m < x[0]); $('.dk-v').textContent = m; G.put($('.dk-n'), p[1]); G.put($('.dk-r'), p[2]); }
          $('.dk-m').addEventListener('input', draw); draw();
        },
        read: 'You do not have to be exact to the minute. But if you are still drawing after 20 minutes, go on.'
      }
    ],
    prereqs: [['react-basics', 'components and state'], ['props-vs-state', 'where state belongs'], ['performance-basics', 'the numbers that describe speed']],
    related: ['design-realtime-dashboard', 'design-offline-first-app', 'design-autocomplete-e2e', 'realtime-polling-sse-ws', 'http-caching-etag', 'system-design-rapid-fire', 'mock-system-design-round'],
    staff: [
      'Name the biggest risk early and the plan for it.',
      'Use rough sums to rule choices in or out.',
      'Do not rely on the clock of the phone to judge how old data are.',
      'Say what ships first and what would make you build the rest.'
    ],
    sources: [
      ['web.dev: Web Vitals and their thresholds', 'https://web.dev/articles/vitals'],
      ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
      ['MDN: Conditional requests', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Conditional_requests'],
      ['MDN: Using server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events'],
      ['MDN: Navigator.onLine', 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine'],
      ['W3C: Understanding Pause, Stop, Hide', 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html'],
      ['W3C: Understanding Status Messages', 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html'],
      ['MDN: Intl.DateTimeFormat', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat']
    ],
    portal: { good: ['Ask first, sketch the whole, give one real request, then go deep in one or two risky parts and state each trade-off.', 'Cover states, accessibility, security, testing and rollout, and end with choices, risks and next steps.'], code: { lang: 'text', tags: ['architecture', 'communication'], src: '0-5    requirements, out of scope\n5-10   sketch and components\n10-17  state, data model, API\n17-23  loading and states\n23-35  two deep dives\n35-42  quality and rollout\n42-45  summary' } },
  });
})();
