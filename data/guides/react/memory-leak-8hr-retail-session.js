(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: three snapshots as bars on the left, the finding on the right.
  const fr = (h, hot, title, lines, note, k = 'd-dim') => `${L('M20 160 H270')}${h.map((v, i) => `${v ? `<rect class="${i === hot ? 'f-orange' : 'f-grey'}" x="${36 + i * 78}" y="${160 - v}" width="54" height="${v}" rx="4"/>${T(63 + i * 78, 152 - v, 40 + Math.round((v - 40) * 1) + ' MB', 'd-text d-small d-mid')}` : ''}${T(63 + i * 78, 178, 'snapshot ' + (i + 1), S + ' d-mid')}`).join('')}
    ${B(310, 20, 398, 34, 'f-grey', [title, 'd-bold'])}${lines.map(([s, c, t], i) => B(310, 62 + i * 38, 398, 32, c, [s, t || 'd-mono d-small'])).join('')}${T(360, 206, note, k + ' d-mid')}`;

  registerGuide('memory-leak-8hr-retail-session', {
    schema: 2,
    id: 'memory-leak-8hr-retail-session', track: 'react', order: 28, level: 'Hard',
    title: 'Hunt down a memory leak that crashes an 8-hour retail-store session',
    concepts: ['react', 'memory', 'devtools', 'debugging'],
    verified: '2026-12-24',
    goal: 'A bakery uses a web app as its till. The tablet is switched on at six in the morning, and at two in the afternoon, with a long queue in front of the counter, the page goes white. Developers cannot repeat it, because nobody tests for eight hours. By the end of this guide you will be able to squeeze eight hours into five minutes, find the objects that never go away with three snapshots, read the chain that holds them, repair the four usual causes in a React app, and leave behind a test that sells bread all night.',
    question: ['Hunt down a memory leak that crashes an 8-hour retail-store session.'],
    ask: [
      'A till app crashes with **Out of Memory** after about eight hours, and never in a two-minute test. How do you hunt it down?',
      'Explain the technique with **three heap snapshots**, step by step.',
      'What are the most common **real leaks** in a React app that runs all day?',
      'Apart from the bug fix: which **safeguards** keep a shop running?'
    ],
    plain: 'An app gets slower during the day and finally crashes, because it never throws anything away. How do you find out what it is keeping, and who is holding on to it?',
    expects: [
      'That you **shorten** the eight hours: repeat one action many times.',
      'That you distinguish **high** memory use from **growing** memory use.',
      'That you can explain why an object **stays**: somebody still has a reference to it.',
      'That you read the **retainers** instead of searching through the code at random.',
      'That you also think of the **shop**: what happens at the counter until the repair is there?'
    ],
    words: [
      ['Memory leak', 'Objects that nobody needs any more, but that something still holds on to.'],
      ['Heap', 'The memory area in which JavaScript keeps its objects.'],
      ['Garbage collection', 'The automatic tidying up. It removes everything that can no longer be reached.'],
      ['Reachable', 'There is a chain of references from a root, such as `window`, to the object.'],
      ['Heap snapshot', 'A list of all objects in memory at one moment, and who holds them.'],
      ['Shallow size', 'The memory of the object alone.'],
      ['Retained size', 'The memory that would become free if this object disappeared.'],
      ['Retainer', 'Somebody who holds an object. The list of them is the chain back to the root.'],
      ['Detached element', 'An element that has been taken out of the page, but that JavaScript still holds.'],
      ['Closure', 'A function together with the variables that it remembers.'],
      ['Cleanup', 'The function that an effect returns. React calls it before the next run and at the end.'],
      ['Cache', 'A store for results, so that they need not be fetched again.'],
      ['Ring buffer', 'A list with a fixed length. The newest entry pushes out the oldest.'],
      ['Soak test', 'A test that repeats the same action for a very long time.']
    ],
    prereqs: [['useeffect-deps-cleanup', 'when an effect cleans up after itself'], ['stale-closure-countdown', 'why a function remembers old variables'], ['devtools', 'the panels of the browser tools']],
    analogy: {
      title: 'the cloakroom and the forgotten tickets',
      paras: [
        'A theatre has a cloakroom with 500 hooks. The rule of the attendant is strict: a coat hangs there as long as **somebody has the ticket** for it. If nobody has the ticket any more, it is taken away in the evening. That is garbage collection, and it works perfectly.',
        'One day all the hooks are full, although the theatre is empty. The attendant has made no mistake. In the office there is a spike on which somebody has put a second copy of **every ticket**, "just in case". Each copy says: this coat is still needed. Searching among the coats is useless, because they all look innocent. Take one of them, ask "who has the ticket for you?", and follow the answer to the spike. That is exactly what you do with a heap snapshot.'
      ]
    },
    figures: [
      {
        id: 'saw', viewBox: '0 0 720 232', title: 'High is not the same as growing',
        desc: 'Two curves over eight hours. The first goes up and down like a saw, and its lowest points stay at the same height. This is healthy. The second also goes up and down, but each lowest point is a little higher than the one before, until it reaches the limit of the device, and the page crashes.',
        caption: 'Look at the **lowest points**, right after tidying up. What is left there is really being held.',
        svg: `${L('M40 20 V180 H700')}${L('M40 34 H700', ' d-dash')}${T(696, 28, 'limit of the tablet', S + ' d-end')}${T(40, 200, '6:00', S)}${T(690, 200, '14:00', S + ' d-end')}
          <path class="d-arrow-good" d="M44 160 ${Array.from({ length: 11 }, (_, i) => `L${44 + i * 58 + 50} 128 L${44 + i * 58 + 56} 160`).join(' ')}"/>
          <path class="d-arrow-bad" d="M44 156 ${Array.from({ length: 10 }, (_, i) => `L${44 + i * 58 + 50} ${122 - i * 9.4} L${44 + i * 58 + 56} ${145 - i * 10.4}`).join(' ')} L668 32"/>${T(120, 216, 'the lowest points stay: healthy', 'd-good')}${T(420, 216, 'the lowest points climb: a leak', 'd-bad')}`
      },
      {
        id: 'chain', viewBox: '0 0 720 236', title: 'Who is holding the old receipt?',
        desc: 'A chain from left to right. The window has a list of its listeners. One of them is the function handleScan of a sale that has long been finished. This function remembers the variables sale and list. list is an element that has been taken out of the page, and it holds 40 rows and 40 photos, 1.6 megabytes. A cross marks the place at which the chain has to be cut: between the window and the function.',
        caption: 'The receipt is innocent. The chain has to be cut at the **window**, where nobody has signed off.',
        svg: `${B(12, 40, 110, 66, 'f-grey', ['window', 'd-mono d-bold'], ['lives all day', S])}${A('M122 73 H186', '-bad')}${T(154, 30, 'cut here', 'd-good d-small d-mid')}${L('M154 38 V108', ' d-dash')}
          ${B(194, 40, 150, 66, 'f-orange', ['handleScan', M], ['of sale no. 17', S])}${A('M344 73 H380')}${B(388, 40, 130, 66, 'f-purple', ['closure', 'd-bold'], ['sale, list', M])}${A('M518 73 H554')}${B(562, 40, 146, 66, 'f-red', ['detached &lt;ul&gt;', M], ['no longer visible', S])}
          ${A('M635 106 V136')}${[0, 1, 2, 3].map(i => B(414 + i * 75, 144, 68, 36, 'f-red', ['row, photo', 'd-small'])).join('')}${T(708, 208, '40 rows with photos: 1.6 MB for each sale', 'd-bad d-end')}${T(12, 160, '640 customers a day', 'd-dim')}${T(12, 184, '= 640 such chains', 'd-bad d-bold')}`
      },
      {
        id: 'sizes', viewBox: '0 0 720 208', title: 'A small object can hold a large one',
        desc: 'On the left a function with a shallow size of 64 bytes. An arrow goes to a list with 1.6 megabytes. The retained size of the function is therefore 1.6 megabytes. On the right a table with two sortings: by shallow size the function is at the bottom, by retained size it is at the top.',
        caption: 'Sort by **retained size**. Otherwise the guilty object is on the last page.',
        svg: `${B(16, 50, 120, 76, 'f-orange', ['handleScan', M], ['64 bytes', S])}${A('M136 88 H176')}${B(184, 36, 160, 104, 'f-red', ['old receipt', 'd-bold'], ['1.6 MB', S])}<rect class="f-none d-dash" x="6" y="24" width="348" height="130" rx="10"/>${T(180, 180, 'retained size of the function: 1.6 MB', 'd-warn d-mid')}
          ${T(462, 34, 'by shallow size', 'd-dim d-mid')}${T(630, 34, 'by retained size', 'd-dim d-mid')}${[['texts', 'f-grey'], ['arrays', 'f-grey'], ['…', 'f-none'], ['handleScan', 'f-orange']].map(([n, k], i) => B(384, 46 + i * 36, 156, 30, k, [n, 'd-small'])).join('')}${[['handleScan', 'f-orange'], ['detached &lt;ul&gt;', 'f-red'], ['arrays', 'f-grey'], ['texts', 'f-grey']].map(([n, k], i) => B(552, 46 + i * 36, 156, 30, k, [n, 'd-small'])).join('')}`
      },
      {
        id: 'three', viewBox: '0 0 720 222', title: 'Three snapshots, and what each one is for',
        desc: 'A time line. First warm up with three sales. Then the first snapshot. Then twenty sales, back to the start screen, and the second snapshot. Again twenty sales, back to the start screen, and the third. Look in the third for objects that were created between the first and the second and are still there.',
        caption: 'What was created in round one and has **survived round two** has no business being there.',
        svg: `${B(12, 60, 100, 50, 'f-grey', ['warm up', 'd-small'], ['3 sales', S])}${A('M112 85 H132')}${B(140, 56, 56, 58, 'f-blue', ['1', 'd-bold'])}${A('M196 85 H216')}${B(224, 60, 140, 50, 'f-orange', ['round one', 'd-small'], ['20 sales', S])}${A('M364 85 H384')}${B(392, 56, 56, 58, 'f-blue', ['2', 'd-bold'])}${A('M448 85 H468')}${B(476, 60, 140, 50, 'f-grey', ['round two', 'd-small'], ['20 sales', S])}${A('M616 85 H636')}${B(644, 56, 56, 58, 'f-blue', ['3', 'd-bold'])}
          ${T(168, 44, 'snapshot', S + ' d-mid')}${T(420, 44, 'snapshot', S + ' d-mid')}${T(672, 44, 'snapshot', S + ' d-mid')}<path class="d-arrow-bad" d="M294 110 V160 H672 V118"/>${T(480, 180, 'created here, still there at the end: suspicious', 'd-bad d-mid')}${T(480, 204, 'always go back to the same screen first', 'd-dim d-mid')}`
      },
      {
        id: 'bounds', viewBox: '0 0 720 244', title: 'Everything that collects needs an end',
        desc: 'Four rows. Listeners and timers end with the cleanup of the effect. The cache ends after a time without use. The queue for offline sales has a maximum length and is stored on the device. The log is a ring of the last 200 entries.',
        caption: 'Ask of every list: **who takes something out?** If there is no answer, it is a leak.',
        svg: `${[['listeners, timers', 'cleanup of the effect', 'f-orange'], ['cache of prices', 'gone after 10 minutes without use', 'f-purple'], ['queue for offline sales', 'on the disk, sent when online', 'f-blue'], ['log for errors', 'only the last 200 lines', 'f-yellow']].map(([a, b, k], i) => `${B(12, 16 + i * 54, 200, 42, k, [a, 'd-bold d-small'])}${A(`M212 ${37 + i * 54} H252`, '-good')}${B(260, 16 + i * 54, 250, 42, 'f-green', [b, 'd-small'])}`).join('')}${T(530, 42, 'ends with the component', S)}${T(530, 96, 'ends by time', S)}${T(530, 150, 'ends with the task', S)}${T(530, 204, 'ends by number', S)}`
      }
    ],
    steppers: [{
      id: 'hunt', viewBox: '0 0 720 220', title: 'The hunt in seven steps',
      desc: 'Seven frames. On the left the three snapshots grow from 40 to 80 to 120 megabytes. On the right the finding in each case: the comparison shows 20 new detached lists. Their retainers lead through a closure to a listener on window. The effect has no cleanup. After the repair the three snapshots are 40, 46 and 46. A cache of prices still grows slightly and gets a limit.',
      svg: `<g class="step-frame" data-caption="Step 1: warm up. Three sales, then back to the start screen, then tidy up by hand and take the first snapshot. Everything that is loaded once, such as fonts and libraries, is now inside and will not disturb us later.">${fr([40, 0, 0], 0, 'before the first round', [['3 sales to warm up', 'f-grey', 'd-small'], ['back to the start screen', 'f-grey', 'd-small'], ['collect garbage', 'f-blue', 'd-small']], 'the starting value: 40 MB')}</g>
        <g class="step-frame" data-caption="Step 2: a script sells twenty times and returns to the start screen. The page looks exactly as before, but it has 40 megabytes more. That is 2 megabytes for each sale.">${fr([40, 80, 0], 1, 'after 20 sales', [['+ 40 MB', 'f-orange', 'd-bold'], ['÷ 20 = 2 MB for each sale', 'f-orange', 'd-small']], '640 sales a day would be 1.3 GB', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: again twenty sales. Again 40 megabytes more. So it is not something that has to be loaded only once. It grows with each customer, and now we can repeat it in five minutes.">${fr([40, 80, 120], 2, 'after another 20', [['+ 40 MB once more', 'f-red', 'd-bold'], ['the growth is regular: a leak', 'f-red', 'd-small']], 'eight hours have become five minutes', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: in the third snapshot we show only the objects that were created between the first and the second. Twenty detached lists. Twenty is the number of our sales, and that is no coincidence.">${fr([40, 80, 120], 2, 'objects between snapshot 1 and 2', [['Detached &lt;ul class="receipt"&gt;  × 20', 'f-red'], ['Detached &lt;img&gt;  × 800', 'f-orange'], ['Object {sku, price}  × 1,200', 'f-yellow']], 'look for numbers that match your action', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: click on one of the lists and read its retainers from top to bottom. A variable called list in a closure, a function called handleScan, a listener for scan, and finally window. The function belongs to our own code.">${fr([40, 80, 120], 2, 'retainers of one list', [['list in Context', 'f-purple'], ['handleScan() Receipt.jsx:14', 'f-orange'], ['listener "scan" of Window', 'f-grey']], 'the chain ends in our own file', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the effect in line 14 adds a listener and returns nothing. We add the cleanup and repeat the measurement. It is 40, 46 and 52 now. Much better, but it still climbs.">${fr([40, 46, 52], -1, 'after the first repair', [['Detached &lt;ul&gt;  × 0', 'f-green'], ['Object {sku, price}  × 1,200', 'f-yellow']], 'a leak seldom comes alone', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: the rest is a cache of prices that never deletes anything. It gets a time limit. Now the third snapshot is as large as the second, and the test for the night can take over.">${fr([40, 46, 46], 2, 'after the second repair', [['nothing grows with the number of sales', 'f-green', 'd-small'], ['the soak test runs every night', 'f-green', 'd-small']], 'the tablet lasts until the evening', 'd-good')}</g>`
    }],
    bigPicture: [
      'JavaScript tidies up by itself. It removes everything that nobody can reach any more. So a leak is never a mistake of the cleaning. It is a **reference** that you have forgotten.',
      { figure: 'saw' },
      'In a normal website nobody notices this, because the next page load wipes the slate clean. An app at a till, on a wall in a factory or in a control room is **never** reloaded. There, 2 megabytes per customer are 1.3 gigabytes on a normal day.'
    ],
    stepsIntro: ['The app is `bakery.example/till`. A sale opens the page "Receipt", the scanner reads the bread labels, the customer pays, and the next sale begins. About 80 sales an hour, 640 in a shift. The numbers are those of this example.'],
    steps: [
      {
        title: 'collect facts from the shop',
        body: [
          'Before you open DevTools, ask. Does it really happen after a certain **time**, or after a certain **number** of sales? Is it all tablets or only one kind? What was the last thing that worked slowly?',
          'In our bakery, the branch at the station crashes at noon and the quiet one in the village not at all. So it depends on the number of customers and not on the clock. This one piece of information saves days, since you now know **what** to repeat.',
          'At the same time help the shop: reload the page automatically when no sale is open, for example at ten and at two o\'clock. This is a plaster and not a cure. But the queue at the counter cannot wait for your analysis.'
        ]
      },
      {
        title: 'squeeze eight hours into five minutes',
        body: [
          'Write a small script that does one sale from beginning to end and returns to the start screen. Let it run twenty times. Now you have a quarter of an hour of shop life in less than a minute.',
          'Watch the "Performance monitor" of the browser tools: size of the JS heap, number of DOM nodes, number of event listeners. If one of them climbs with every sale and never falls back, you already know the direction.',
          'Work in a private window without extensions, and with the **production** build. Do not write any objects to the console, because the open console holds on to everything that has been logged. This is a leak that you have made yourself.'
        ]
      },
      {
        title: 'take three snapshots',
        body: [
          { figure: 'three' },
          'One snapshot shows a hundred thousand objects and tells you nothing. The comparison tells you something. Always return to the **same screen** and press the button for tidying up first, so that only things remain that are really held.',
          'Why three and not two? After the first round there are always new things that are loaded once and then stay. What was created in round one and is still there after round two cannot be explained in this way.',
          'In the Memory panel, open the third one and choose "Objects allocated between snapshot 1 and snapshot 2" from the list. Recent versions also have ready-made filters, for example for objects that are held by detached elements or by the console.'
        ]
      },
      {
        title: 'ask who is holding on',
        body: [
          { figure: 'sizes' },
          'Sort by retained size, and look for numbers that match your action. After twenty sales, twenty or a multiple of it is suspicious.',
          'Then click on one of these objects and read the list "Retainers". It leads from the object back to the root.',
          { figure: 'chain' },
          'Follow the chain until you recognise the first name from **your own code**. There you have to cut. Names in minified code are hard to read, so make a build without shortened names, or give the functions names of their own.'
        ]
      },
      {
        title: 'know the usual four in React',
        body: [
          { stepper: 'hunt' },
          { table: { title: 'What a React app forgets to let go', head: ['Cause', 'How you recognise it', 'Repair'], rows: [['Listener or timer without cleanup', 'Number of listeners climbs, functions from effects in the chain', 'Cleanup, or an `AbortController`'], ['Foreign library without `destroy`', 'Names of the library, `canvas`, many detached elements', 'Call its end function in the cleanup'], ['Cache or `Map` without a limit', 'Many small equal objects, `Map` in the chain', 'Limit by time or by number'], ['Subscription or socket stays open', 'Messages arrive for pages that are long closed', 'Unsubscribe in the cleanup']], note: 'JSX events such as `onClick` are not among them. React takes care of these itself.' } },
          'Something that is **not** a leak: an element with a listener on itself. If the element disappears, both go. And two objects that point to each other are no problem either, as long as nobody else points to them.'
        ]
      },
      {
        title: 'repair, and measure again',
        body: [
          'Cut the chain and repeat exactly the same procedure. If the third snapshot is not larger than the second, this leak is closed.',
          'Do not be surprised if a rest remains. Leaks hide behind each other, and the largest covers the others. Also, a single old copy can remain, because React keeps the last version of a component for a while. That is a **constant** amount. Only what grows with the number of sales is dangerous.',
          { figure: 'bounds' },
          'Then go through the app once with the question from the last picture: which lists are only ever added to?'
        ]
      },
      {
        title: 'let a robot sell bread at night',
        body: [
          'A leak comes back with the next feature. So a test must do what no person does: sell 300 times and then compare the memory with the beginning.',
          'In the shop itself, an app that runs all day needs a report: every ten minutes the size of the heap, the number of sales since the start, and the number of elements. If you see a line climbing in the morning, you can act before noon.',
          'And plan the reload as a normal part of the app: at a quiet moment, never in an open sale, with all the data saved. Even without any leak this is sensible, because new versions have to reach the tablets somehow.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The procedure as a list' },
      { ordered: ['Time or number? Which action, which devices?', 'A plaster for the shop: reload at a quiet moment.', 'A script that repeats the action twenty times and returns to the start screen.', 'Private window, production build, no logging of objects.', 'Snapshots 1, 2 and 3, tidying up before each one.', 'Objects between 1 and 2 that still exist in 3, sorted by retained size.', 'Read the retainers up to the first name of your own. Cut there.', 'Measure again, and leave a soak test behind.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: memory beyond the JS heap, limits as part of the design, observing without help from the browser, and the operation of devices nobody looks after.',
    staffPoints: [
      { title: 'The heap is not the whole memory', body: [
        'The heap snapshot does not show decoded pictures, canvas contents, video, WebAssembly, or the memory of the graphics chip. If the snapshots are all the same size and the tablet crashes nevertheless, look at the task manager of the browser, which shows the whole memory of the tab.',
        { callout: { kind: 'staff', paras: ['A typical example: the app creates an address with `URL.createObjectURL` for each printed receipt and never calls `revokeObjectURL`. The heap contains only a short text, but the browser keeps the whole file. In a snapshot you will not notice it.'] } }
      ] },
      { title: 'Make limits part of the design', body: [
        'Every store of data in an app that runs all day needs an answer to three questions: how much at most, what is thrown out first, and what happens then. Write it beside the code.',
        'This is particularly important for the queue of sales during a network failure. You must not simply throw away the oldest, because it is money. So it belongs on the disk, in IndexedDB, and not in a variable. In memory there is only the part that is being sent. And after a certain number the app has to say clearly that something is wrong.'
      ] },
      { title: 'Observe honestly', body: [
        'There is no exact and simple memory value in all browsers. `performance.memory` is old, inaccurate and exists only in browsers based on Chromium. `measureUserAgentSpecificMemory()` is better, but it also exists only there and requires a specially isolated page.',
        { callout: { kind: 'version', paras: ['If your tablets all have the same browser, use what this one offers. Otherwise count what you can always count: elements in the page, entries in your caches, open subscriptions, sales since the start. These numbers are often more useful, because they name the cause at the same time.'] } }
      ] },
      { title: 'Devices need an operating plan', body: [
        'A tablet at a till is more like a machine than like a visitor. Who notices that it has crashed? How does it start again? Does an open sale survive?',
        'Store the open sale after every scan, and offer it again after a restart. Then a crash costs ten seconds instead of a whole purchase. In my opinion this is worth more than the last megabyte, because one day there will be a reason for a crash that you have not thought of.'
      ] }
    ],
    walks: [
      { label: 'Receipt.jsx: before, each sale leaves something behind', lang: 'jsx',
        code: `// Receipt.jsx: before, 2 MB stay in memory for each sale
const priceCache = new Map();

export function Receipt({ sale, onAdd }) {
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;

    async function handleScan(event) {
      const sku = event.detail;
      if (!priceCache.has(sku + sale.id)) {
        priceCache.set(sku + sale.id, await loadPrice(sku));
      }
      onAdd(sale.id, priceCache.get(sku + sale.id));
      list.scrollTop = list.scrollHeight;
    }

    window.addEventListener('scan', handleScan);
    setInterval(() => saveDraft(sale), 5000);
  }, [sale, onAdd]);

  return (
    <ul className="receipt" ref={listRef}>
      {sale.items.map(i => <ReceiptRow key={i.id} item={i} />)}
    </ul>
  );
}`,
        notes: [
          'The listener stays on `window` after the receipt has gone. It holds `list`, and `list` holds all the rows and photos.',
          '`setInterval` gives back a number that nobody stores. So it cannot be stopped any more and saves old sales every five seconds until the evening.',
          'The key of the cache contains the number of the sale. So nothing is ever found again, and it only grows.',
          'The effect runs again after **each** change of `sale`, so after every scanned bread. It is worse than one listener per customer.'
        ] },
      { label: 'Receipt.jsx: after, everything has an end', lang: 'jsx',
        code: `// Receipt.jsx: after, the effect takes back what it has done
export function Receipt({ sale, onAdd }) {
  const listRef = useRef(null);
  const saleId = sale.id;

  useEffect(() => {
    const stop = new AbortController();

    async function handleScan(event) {
      const price = await getPrice(event.detail);
      if (stop.signal.aborted) return;
      onAdd(saleId, price);
    }

    window.addEventListener('scan', handleScan, { signal: stop.signal });
    return () => stop.abort();
  }, [saleId, onAdd]);

  useEffect(() => {
    const timer = setTimeout(() => saveDraft(sale), 1000);
    return () => clearTimeout(timer);
  }, [sale]);

  useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [sale.items.length]);

  return (
    <ul className="receipt" ref={listRef}>
      {sale.items.map(i => <ReceiptRow key={i.id} item={i} />)}
    </ul>
  );
}`,
        notes: [
          'One `AbortController` ends all the listeners that have received its `signal`. You cannot forget one, and you do not have to keep the function.',
          'The check after `await` prevents a slow answer from putting bread on the receipt of a customer who has already left.',
          'The effect depends on `saleId` and no longer on the whole sale. So it is not set up again for each scan.',
          '`onAdd` should be stable, for example a `dispatch`. If not, the effect runs more often, but it still leaves nothing behind.'
        ] },
      { label: 'limits.js: a cache and a log that cannot grow for ever', lang: 'js',
        code: `// limits.js: two stores with an upper limit
export function createCache(load, { max = 500, maxAge = 10 * 60_000 } = {}) {
  const entries = new Map();

  return async function get(key) {
    const hit = entries.get(key);
    if (hit && Date.now() - hit.at < maxAge) {
      entries.delete(key);
      entries.set(key, hit);
      return hit.value;
    }
    const value = await load(key);
    entries.delete(key);
    entries.set(key, { value, at: Date.now() });
    if (entries.size > max) entries.delete(entries.keys().next().value);
    return value;
  };
}

export const getPrice = createCache(loadPrice);

const log = [];
export function note(line) {
  log.push(Date.now() + ' ' + String(line).slice(0, 200));
  if (log.length > 200) log.shift();
}`,
        notes: [
          'A `Map` remembers the order of its entries. Whoever is used is deleted and inserted again, and so moves to the end. The first one has then not been used for the longest time.',
          'The age is important as well: a price from this morning may be wrong now. In a shop, that is worse than a leak.',
          'The log stores **texts** and not objects. A logged object would hold on to everything that it points to.',
          'With TanStack Query, `gcTime` does this job. Its default is five minutes after the last use. `Infinity` switches the tidying up off.'
        ] },
      { label: 'soak.spec.js: 300 sales every night', lang: 'js',
        code: `// soak.spec.js: Chromium only, sells and compares the memory
import { test, expect } from '@playwright/test';

async function sellOnce(page) {
  await page.getByRole('button', { name: 'New sale' }).click();
  for (const sku of ['rye', 'roll', 'pretzel']) {
    await page.evaluate(s => window.dispatchEvent(new CustomEvent('scan', { detail: s })), sku);
  }
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await page.getByRole('button', { name: 'Paid' }).click();
  await expect(page.getByText('Ready for the next customer')).toBeVisible();
}

test('the till does not grow', async ({ page }) => {
  test.setTimeout(15 * 60_000);
  await page.goto('/till');
  const cdp = await page.context().newCDPSession(page);

  async function heapMB() {
    await cdp.send('HeapProfiler.collectGarbage');
    const { usedSize } = await cdp.send('Runtime.getHeapUsage');
    return usedSize / 1e6;
  }

  for (let i = 0; i < 20; i++) await sellOnce(page);
  const start = await heapMB();
  for (let i = 0; i < 300; i++) await sellOnce(page);
  const growth = await heapMB() - start;

  expect(growth, growth.toFixed(1) + ' MB more after 300 sales').toBeLessThan(5);
});`,
        notes: [
          'The first twenty sales warm the app up. Without them, the test would measure what is loaded once.',
          'It tidies up before each measurement. Otherwise the result depends on when the browser last did so.',
          'The limit of 5 MB leaves room for small variations. With the old code it would have been about 600.',
          'It runs at night and not with each pull request, because it takes some minutes. If it fails, there is one day of changes to look through.'
        ] }
    ],
    demos: [
      {
        title: 'One listener too many, audible and visible',
        intro: 'Each sale adds a real listener. Finish some sales without cleanup, and then scan a bread. The counter shows how many functions answer.',
        markup: `<div class="demo-controls"><label><span>The effect cleans up</span><input type="checkbox" class="lk-clean"></label><button type="button" class="lk-sale">Next customer</button><button type="button" class="lk-scan">Scan a bread</button><button type="button" class="lk-reload">Reload the page</button></div>
          <div class="demo-stage"><p>Sale no. <strong class="lk-no"></strong> is open. Listeners on the window: <strong class="lk-count"></strong></p><ul class="lk-log"></ul></div><p class="demo-readout lk-read" aria-live="polite"></p>`,
        css: '.lk-log{max-height:150px;overflow:auto;margin:0;padding-left:1.2em}.lk-log .is-ghost{color:#f87171}:root[data-theme="light"] .lk-log .is-ghost{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s); let shop, sale, stop, alive;
          function open() {
            sale++; const id = sale; stop = new AbortController(); alive++;
            const mine = stop; mine.signal.addEventListener('abort', () => { alive--; });
            shop.addEventListener('scan', () => $('.lk-log').append(G.el('li', { class: id === sale ? null : 'is-ghost' }, 'Sale no. ' + id + (id === sale ? ' adds a bread.' : ' is long finished and answers all the same.'))), { signal: mine.signal });
            G.put($('.lk-no'), String(sale)); G.put($('.lk-count'), String(alive)); G.put($('.lk-log'));
          }
          function start() { shop = new EventTarget(); sale = 0; alive = 0; open(); G.put($('.lk-read'), 'A fresh page: one sale, one listener.'); }
          $('.lk-sale').addEventListener('click', () => { if ($('.lk-clean').checked) stop.abort(); open(); G.put($('.lk-read'), alive === 1 ? 'The old listener has gone.' : 'The page looks the same, but ' + (alive - 1) + (alive === 2 ? ' old sale is' : ' old sales are') + ' still being held.'); });
          $('.lk-scan').addEventListener('click', () => { G.put($('.lk-log')); shop.dispatchEvent(new Event('scan')); G.put($('.lk-read'), alive === 1 ? 'One scan, one answer.' : 'One scan, ' + alive + ' answers. ' + (alive - 1) + ' of them come from ghosts.'); });
          $('.lk-reload').addEventListener('click', start); start();
        },
        read: 'Tick the cleanup only after some customers. The old listeners stay, because nobody has their ticket any more. Only reloading helps then, and that is why the plaster works in the shop.'
      },
      {
        title: 'Will the tablet last until the evening?',
        intro: 'Choose the branch and the repairs. The model calculates with 1.6 MB for a receipt, 0.3 MB for cached prices and 0.1 MB for the log per sale, and with 1,250 MB of free memory.',
        markup: `<div class="demo-controls"><label>Branch <select class="tl-shop"><option value="80">normal, 80 sales an hour</option><option value="105">at the station, 105 an hour</option><option value="15">in the village, 15 an hour</option></select></label><label><span>Listeners are removed</span><input type="checkbox" class="tl-a"></label><label><span>Cache has a limit</span><input type="checkbox" class="tl-b"></label><label><span>Log has a limit</span><input type="checkbox" class="tl-c"></label><label><span>Reload at 9:00</span><input type="checkbox" class="tl-d"></label></div>
          <div class="demo-stage"><div class="tl-bars" aria-hidden="true"></div></div><p class="demo-readout tl-read" aria-live="polite"></p>`,
        css: '.tl-bars{display:flex;align-items:flex-end;gap:6px;height:150px;border-bottom:1px solid var(--line)}.tl-bars span{flex:1;display:flex;flex-direction:column;justify-content:flex-end;text-align:center;font-size:.8rem;color:var(--muted);height:100%}.tl-bars i{display:block;background:#4ade80;border-radius:4px 4px 0 0}.tl-bars i.is-dead{background:#f87171}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = s => $(s).checked, LIMIT = 1250;
          function draw() {
            const rate = Number($('.tl-shop').value), per = (on('.tl-a') ? 0 : 1.6) + (on('.tl-b') ? 0 : 0.3) + (on('.tl-c') ? 0 : 0.1);
            let mb = 0, dead = null; const bars = [];
            for (let h = 1; h <= 12; h++) {
              if (h === 4 && on('.tl-d')) mb = 0;
              const before = mb; mb += rate * per;
              if (dead === null && mb >= LIMIT) dead = 6 + h - 1 + (LIMIT - before) / (rate * per);
              const b = G.el('i', { class: dead !== null ? 'is-dead' : null }); b.style.height = Math.max(2, Math.min(1, mb / LIMIT) * 118) + 'px'; bars.push(G.el('span', {}, b, String(6 + h)));
              if (dead !== null) break;
            }
            G.put($('.tl-bars'), bars);
            const clock = dead === null ? '' : Math.floor(dead) + ':' + String(Math.floor(dead % 1 * 60)).padStart(2, '0');
            G.put($('.tl-read'), per === 0 ? 'Nothing grows any more. The tablet could run for weeks.' : dead === null ? 'It lasts until 18:00 with ' + Math.round(mb) + ' MB. But the leak is still there: ' + per.toFixed(1) + ' MB for each sale.' : 'White page at ' + clock + '. ' + per.toFixed(1) + ' MB stay behind for each sale.');
          }
          ['.tl-shop', '.tl-a', '.tl-b', '.tl-c', '.tl-d'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'In the village the app lasts all day, even with every leak. That is why "it works here" is no proof. Then try the reload at the station: it helps for some hours, but not until the evening.'
      }
    ],
    mistakes: [
      { wrong: 'The app uses 300 MB, so it has a leak.', right: 'High is not growing. Only if the lowest points climb with each action is something being held.' },
      { wrong: 'React removes all my listeners when a component disappears.', right: 'Only the events from JSX. What you add to `window` in an effect, you have to remove yourself.' },
      { wrong: 'I compare two snapshots, everything new is the leak.', right: 'After the first round there are always things that are loaded only once. Three snapshots separate them from the real growth.' },
      { wrong: 'I sort by shallow size, then the largest is at the top.', right: 'You will find texts and arrays there. A tiny function can hold megabytes, so sort by retained size.' },
      { wrong: 'Leaks can be found quickly with `console.log(sale)`.', right: 'The console holds on to each logged object. You are building another leak while you search.' },
      { wrong: 'We reload the tablets every night, so the leak is solved.', right: 'With twice as many customers it crashes at noon again. The reload is a safety net, not a repair.' },
      { wrong: 'The heap no longer grows on my computer, so it is finished.', right: 'Let the soak test run at night, and watch the curves of the real tablets for some busy days.' }
    ],
    say: [
      'First I ask whether the crash depends on the time or on the number of sales, and I give the shop a safe reload between two sales as a stopgap. Then I shorten the eight hours: a script repeats one sale twenty times and returns to the start screen.',
      'I work with the production build in a private window and take three snapshots, with garbage collection before each. In the third I look at objects that were created between the first and the second. What has survived the second round should not be there. I sort by retained size and look for multiples of twenty.',
      'Then I read the retainers from the object back to the root, up to the first name in our own code. In React apps it is usually an effect that adds a listener to window or starts a timer without a cleanup, a library without destroy, a cache without a limit, or an open subscription.',
      'I repair one, measure again, and expect a second one behind it. A soak test then sells 300 times each night and compares the heap. The tablets report heap size, number of elements and number of sales. And the open sale is saved after each scan, so that a crash never costs a purchase.'
    ],
    follow: [
      ['The heap stays flat, but the tablet still crashes. Where do you look?', 'Outside the JS heap. I open the task manager of the browser and compare the memory of the tab with the heap. Suspects are pictures, canvas, object URLs that are never released, and videos. After that, I would look at the graphics memory. If the tab is small too, another app on the tablet may be the reason, or the system closes the browser for a different reason.'],
      ['Would `WeakMap` or `WeakRef` solve the problem?', 'Sometimes. A `WeakMap` is good for additional data that belongs to an object, for example measurements for an element. When the element goes, so does the entry. For a cache with texts as keys it does not work, because the keys have to be objects. `WeakRef` makes the time of disappearing unpredictable, and I would use it only in libraries. A clear limit is easier to understand.'],
      ['How do you find a leak that appears only in production?', 'I look for the difference: other data, other extensions, longer sessions, a foreign script. The figures from the tablets show with which action the curve climbs. If I can get hold of one of the devices, I connect it to my computer and take snapshots there after a few hours. A snapshot may contain customer data, so I treat the file as such.'],
      ['Does StrictMode help against leaks?', 'Yes, with one kind. In development, React runs each effect once, cleans up, and runs it again. If the cleanup is missing, a listener exists twice, and a scan puts two breads on the receipt. You notice this at once. It does not help against caches without a limit or against libraries outside React.'],
      ['How much growth would you accept?', 'I would calculate backwards. A tablet has, for example, 1 GB of room, the busiest branch has 1,300 sales a day, and I want at least a factor of four in reserve. That gives about 0.2 MB for each sale as an absolute limit. The test is stricter, because a regular growth has always a cause, and small ones are easier to find when they are new.']
    ],
    quiz: [
      ['After 50 repetitions, the snapshot shows 100 detached `<form>` elements. What does the number tell you?', 'Two forms remain for each repetition. Look in the action for something that creates two of them, or for a component that is built twice.'],
      ['An element with a listener on itself is taken out of the page. Is this a leak?', 'No, if nobody else holds the element. Element and function then only refer to each other and are both removed.'],
      ['Why do you return to the start screen before every snapshot?', 'So that all three show the same state. Otherwise you find the objects of the open page and take them for a leak.'],
      ['`gcTime: Infinity` was set so that prices appear immediately. What do you suggest?', 'A finite time, such as ten minutes, and preloading for the hundred best-selling products. Then it is quick, and there is an upper limit.'],
      ['The chain of retainers ends in "DevTools console". What have you found?', 'Your own logging. Empty the console, or better, open a new private window without logging, and measure again.'],
      ['The village branch never crashes. Why is the leak there nevertheless?', 'It has fewer customers, so the memory lasts until the tablet is switched off in the evening. The growth per sale is the same.'],
      ['The queue for offline sales grows during a network failure. May you limit it to 200 and throw away the oldest?', 'No, these are real sales. Store them on the disk, keep only a small part in memory, and warn the staff when there are too many.']
    ],
    takeaways: [
      'A leak is a forgotten reference, not a failure of the garbage collection.',
      'Look at the lowest points of the curve, because only what remains there is being held.',
      'Find the action that makes it grow and repeat it twenty times.',
      'Three snapshots separate one-off loading from real growth.',
      'Sort by retained size and read the retainers up to your own code.',
      'Every listener, timer and subscription in an effect needs a cleanup.',
      'Every cache, queue and log needs an upper limit.',
      'A nightly soak test and a planned reload protect the shop.'
    ],
    related: ['useeffect-deps-cleanup', 'stale-closure-countdown', 'strictmode-double-effects', 'catalog-5000-dom-gpu-heap', 'react-profiler-slow-device-list'],
    staff: [
      'Compare the heap with the memory of the whole tab, because pictures and object URLs are not in the snapshot.',
      'For each store, write down the maximum, the order of throwing out, and what happens then.',
      'Report countable things such as elements, cache entries and subscriptions, since they name the cause as well.',
      'Save the open sale after each step, so that no crash costs a purchase.'
    ],
    sources: [
      ['Chrome DevTools: Record heap snapshots', 'https://developer.chrome.com/docs/devtools/memory-problems/heap-snapshots'],
      ['Chrome DevTools: Fix memory problems', 'https://developer.chrome.com/docs/devtools/memory-problems'],
      ['MDN: Memory management', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management'],
      ['MDN: measureUserAgentSpecificMemory()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/measureUserAgentSpecificMemory'],
      ['TanStack Query: Important defaults', 'https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults']
    ],
    portal: {
      good: [
        'Repeat one action 20 times, take three snapshots, look at what was created in round one and survived round two, and read its retainers.',
        'Usual causes: effects without cleanup, libraries without `destroy`, caches without a limit, open subscriptions. Then a nightly soak test.'
      ],
      code: { lang: 'jsx', tags: ['react', 'memory', 'devtools'], src: "useEffect(() => {\n  const stop = new AbortController();\n  window.addEventListener('scan', handleScan, { signal: stop.signal });\n  return () => stop.abort();\n}, [saleId]);" }
    }
  });
})();
