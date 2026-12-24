(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: eight records on top, the reserved list or Set below, the counter at the bottom.
  const fr = (now, done, hit, isSet, count, note) => `${T(12, 20, 'stock (a small example: 8 records)', S)}${[1, 2, 3, 4, 5, 6, 7, 8].map((i, k) =>
    B(12 + k * 87, 30, 78, 36, now.includes(i) ? 'f-yellow' : done.includes(i) ? (i % 4 ? 'f-green' : 'f-red') : 'f-grey', [`R000${i}`, M])).join('')}
    ${T(12, 96, isSet ? 'reserved, as a Set' : 'reserved, as an array', S)}${['R0004', 'R0008'].map((id, k) => B(12 + k * 110, 106, 100, 36, hit.includes(id) ? 'f-yellow' : isSet ? 'f-blue' : 'f-grey', [id, M])).join('')}
    ${B(470, 96, 238, 50, 'f-purple', [count, 'd-bold'])}${T(360, 176, note, 'd-dim d-mid')}`;

  registerGuide('big-o-basics', {
    schema: 2,
    id: 'big-o-basics', track: 'web', order: 19, level: 'Easy',
    title: 'Big-O and the data structures every frontend engineer uses',
    concepts: ['algorithms', 'big-o', 'data-structures', 'performance'],
    verified: '2026-12-24',
    goal: 'Rosa runs a shop for second-hand records. Her stock list on the web page has 4,000 records, and 1,000 of them are reserved by customers. The page has to find records, hide the reserved ones and print price labels. By the end of this guide you will be able to say how the work grows when the stock grows, spot the one line that makes a page freeze, and choose between an array, an object, a `Map`, a `Set`, a stack, a queue and a tree.',
    question: ['Big-O and the data structures every frontend engineer uses.'],
    ask: [
      'What does **Big-O** measure?',
      'What are `O(1)`, `O(log n)`, `O(n)`, `O(n log n)` and `O(n²)`?',
      'How does code become **quadratic by accident**, and how do you repair it?',
      'Which **data structures** do you use in front-end work, and when does none of this matter?'
    ],
    plain: 'My list works with twenty items. What happens with four thousand, or forty thousand, and which part of my code will be the problem?',
    expects: [
      'That you say Big-O is about **growth**, not about seconds.',
      'That you find a **hidden loop** such as `includes` inside `filter`.',
      'That you repair it with a `Map` or a `Set`, and name the price in **memory**.',
      'That you distinguish **best, average and worst** case.',
      'That you **measure** before you rewrite, and leave small lists alone.'
    ],
    words: [
      ['Input size `n`', 'How many things the code has to deal with, here the number of records.'],
      ['Step', 'One basic action that we count, such as one comparison or one copy.'],
      ['Big-O', 'A short way to say how the number of steps grows when `n` grows.'],
      ['Constant, `O(1)`', 'The work does not grow with `n`.'],
      ['Linear, `O(n)`', 'Ten times the records, ten times the work.'],
      ['Quadratic, `O(n²)`', 'Ten times the records, about a hundred times the work.'],
      ['Logarithmic, `O(log n)`', 'Each step throws away half of what is left.'],
      ['Worst case', 'The most steps that any input of size `n` can need.'],
      ['Array', 'A numbered list: item 0, item 1 and so on.'],
      ['`Map`', 'A collection of pairs: from a key you get its value quickly.'],
      ['`Set`', 'A collection of values without doubles, quick to ask "is this in it?".'],
      ['Stack', 'A pile: the last thing put on is the first taken off.'],
      ['Queue', 'A line: the first to arrive is served first.'],
      ['Tree', 'Items with one parent each and any number of children, like the elements of a page.']
    ],
    prereqs: [['js-basics', 'loops, functions and conditions'], ['js-objects-arrays', 'arrays, objects and their methods']],
    analogy: {
      title: 'the crates in the shop',
      paras: [
        'A customer asks for one record. If the records lie in no order, Rosa looks through the crates one by one. With ten times more records, it takes about ten times longer. If they are sorted, she opens the middle crate, sees on which side the record must be, and forgets the other half. More records hardly matter. If she keeps a card index with the crate number for each record, she goes straight there.',
        'Now suppose she has a paper list of reserved records, and for **every** record in the shop she reads this list from the top. That is a loop inside a loop. It is fine for one crate and hopeless for a whole warehouse.'
      ]
    },
    figures: [
      {
        id: 'growth', viewBox: '0 0 720 300', title: 'Ten times the stock',
        desc: 'Two kinds of growth drawn to scale for 4,000 and 40,000 records. Linear work is a line: 22 units long for 4,000 and 220 units for 40,000, ten times as long. Quadratic work is a square: 22 by 22 and 220 by 220, a hundred times the area. The step counts are 4,000 and 40,000 for linear, 16,000,000 and 1,600,000,000 for quadratic.',
        caption: 'Drawn to scale. The stock grows **10 times**: the line grows 10 times, the square grows **100 times**.',
        svg: `${T(12, 24, 'linear: one pass, O(n)', 'd-title')}${R(20, 54, 22, 14, 'f-blue')}${T(20, 46, '4,000 records: 4,000 steps', s0)}${R(20, 108, 220, 14, 'f-blue')}${T(20, 100, '40,000 records: 40,000 steps', s0)}
          ${T(330, 24, 'quadratic: every record with every record, O(n²)', 'd-title')}${R(330, 62, 22, 22, 'f-red')}${T(330, 52, '4,000', s0)}${T(362, 78, '16,000,000 steps', s0)}
          ${R(490, 62, 220, 220, 'f-red')}${T(490, 52, '40,000', s0)}${T(600, 170, '1,600,000,000', 'd-bold d-mid')}${T(600, 192, 'steps', s0 + ' d-mid')}`
      },
      {
        id: 'halving', viewBox: '0 0 720 312', title: 'Halving 4,000 records',
        desc: 'Twelve bars drawn to scale. Before each look of a binary search, this many records can still hold the answer: 4,000, then 2,000, 1,000, 500, 250, 125, 62, 31, 15, 7, 3 and 1. After the twelfth look the search is finished.',
        caption: 'At most **12 looks** for 4,000 sorted records. One by one it can take **4,000**.',
        svg: `${[4000, 2000, 1000, 500, 250, 125, 62, 31, 15, 7, 3, 1].map((v, i) => { const y = 14 + i * 24; return `${T(12, y + 13, `look ${i + 1}`, S)}${R(80, y, Math.max(1, +(520 * v / 4000).toFixed(1)), 16, 'f-green')}${T(712, y + 13, `${v.toLocaleString('en-GB')} to search`, s0 + ' d-end')}`; }).join('')}`
      },
      {
        id: 'lookup', viewBox: '0 0 720 300', title: 'Walking a list, or going straight there',
        desc: 'At the top, includes compares the wanted number with the reserved array from the start, one entry after another, until it finds it or reaches the end. In the middle, a Set computes from the value where to look and checks that place only. At the bottom, the total for 4,000 records and 1,000 reserved ones, drawn to scale: 3,500,500 comparisons with includes, 5,000 operations with a Set, which is a line too thin to see.',
        caption: 'For 4,000 records and 1,000 reserved: **3,500,500** comparisons against **5,000** operations.',
        svg: `${T(12, 24, 'reserved.includes("R0003")', 'd-mono d-bold')}${['R0004', 'R0008', 'R0012', 'R0016'].map((id, i) => B(12 + i * 100, 36, 80, 34, 'f-yellow', [id, M]) + (i ? A(`M${92 + (i - 1) * 100} 53 H${108 + (i - 1) * 100}`, '-bad') : '')).join('')}${T(410, 58, '… all 1,000, then: no', s0)}
          ${T(12, 104, 'reservedSet.has("R0003")', 'd-mono d-bold')}${B(12, 116, 130, 34, 'f-blue', ['R0003', M])}${A('M142 133 H216', '-good')}${T(178, 126, 'where?', S + ' d-mid')}${B(222, 116, 150, 34, 'f-green', ['one place: empty', s0])}${T(390, 138, 'so: no', s0)}
          ${T(12, 188, 'all 4,000 records, to scale', S)}${T(12, 214, 'includes', s0)}${R(90, 202, 500, 16, 'f-red')}${T(600, 214, '3,500,500', s0)}${T(12, 244, 'Set', s0)}${R(90, 232, 1, 16, 'f-green')}${T(100, 244, '5,000', s0)}${T(12, 284, 'The Set costs memory: a second collection with 1,000 entries.', S)}`
      },
      {
        id: 'spread', viewBox: '0 0 720 290', title: 'Why the spread is expensive',
        desc: 'A small example with 8 records. On the left, a new object is built in every step, and all keys so far are copied: 0 in the first step, then 1, 2, 3, 4, 5, 6 and 7, together 28 copies, which form a triangle. On the right, one key is written in every step into the same object: 8 writes, a single column. For 4,000 records this is 7,998,000 copies against 4,000 writes.',
        caption: 'The triangle is about **half a square**, so the copies grow like n². Writing into one object stays a **column**.',
        svg: `${T(12, 24, '{ ...all, [id]: record }', 'd-mono d-bold')}${T(430, 24, 'all[id] = record', 'd-mono d-bold')}${[1, 2, 3, 4, 5, 6, 7, 8].map(i => { const y = 30 + i * 24; return `${T(12, y + 15, `step ${i}`, S)}${Array.from({ length: i - 1 }, (_, k) => R(80 + k * 26, y, 22, 20, 'f-red')).join('')}${R(80 + (i - 1) * 26, y, 22, 20, 'f-blue')}${T(430, y + 15, `step ${i}`, S)}${R(498, y, 22, 20, 'f-blue')}`; }).join('')}
          ${T(12, 262, 'red: copied again (28)', 'd-small d-bad')}${T(200, 262, 'blue: the new key', S)}${T(430, 262, '8 writes, nothing copied', 'd-small d-good')}${T(12, 284, '4,000 records: 7,998,000 copies', s0)}${T(430, 284, '4,000 writes', s0)}`
      },
      {
        id: 'shapes', viewBox: '0 0 720 250', title: 'Stack, queue and tree',
        desc: 'Left: a stack of price changes. The newest change, R0007 from 11 to 9 pounds, lies on top and is undone first. Middle: a queue of labels. R0007 arrived first and is printed first, new labels join at the back. Right: a tree of page elements: a list of genres, under it jazz and folk, and under jazz two records.',
        caption: 'A **stack** gives back the newest, a **queue** the oldest, and a **tree** holds things inside things.',
        svg: `${T(100, 22, 'stack: undo', 'd-title d-mid')}${B(30, 34, 140, 36, 'f-yellow', ['R0007: 11 → 9', s0])}${B(30, 76, 140, 36, 'f-grey', ['R0007: 14 → 11', s0])}${A('M186 40 V66', '-good')}${T(100, 140, 'push and pop on top', S + ' d-mid')}
          ${T(352, 22, 'queue: labels', 'd-title d-mid')}${['R0007', 'R0012', 'R0031'].map((id, i) => B(246 + i * 74, 56, 66, 36, i ? 'f-grey' : 'f-yellow', [id, M])).join('')}${A('M276 100 V128', '-good')}${T(276, 146, 'out first', S + ' d-mid')}${A('M424 128 V100', '-good')}${T(424, 146, 'in at the end', S + ' d-mid')}
          ${T(600, 22, 'tree: the page', 'd-title d-mid')}${B(552, 34, 96, 32, 'f-blue', ['genres', s0])}${A('M580 66 L540 90')}${A('M620 66 L660 90')}${B(492, 96, 90, 32, 'f-green', ['jazz', s0])}${B(618, 96, 90, 32, 'f-green', ['folk', s0])}${A('M520 128 L500 156')}${A('M550 128 L570 156')}${B(476, 162, 70, 32, 'f-grey', ['R0007', M])}${B(556, 162, 70, 32, 'f-grey', ['R0012', M])}${T(600, 222, 'each item has one parent', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'scan', viewBox: '0 0 720 186', title: 'Which records are still for sale?',
      desc: 'Seven frames with eight records, of which R0004 and R0008 are reserved. First with an array: each record is compared with the reserved list from the start. R0001 needs two comparisons, R0002 and R0003 bring the total to six, R0004 is found at the first place, and the other four records bring the total to fifteen. Then with a Set: two additions build it, and eight questions make the total ten.',
      svg: `<g class="step-frame" data-caption="Step 1: eight records, two of them reserved. We ask for each record whether it is in the reserved array, and count every comparison.">${fr([], [], [], false, '0 comparisons', 'includes starts at the front of the list every time')}</g>
        <g class="step-frame" data-caption="Step 2: R0001 is compared with R0004 and with R0008. Neither matches, so it is for sale. A record that is not reserved always costs the whole list.">${fr([1], [], ['R0004', 'R0008'], false, '2 comparisons', 'R0001: not found, 2 comparisons')}</g>
        <g class="step-frame" data-caption="Step 3: R0002 and R0003 are the same story, two comparisons each. The total is 6.">${fr([2, 3], [1], ['R0004', 'R0008'], false, '6 comparisons', 'the list is read again from the top for each')}</g>
        <g class="step-frame" data-caption="Step 4: R0004 is the first entry of the list, so one comparison is enough. The total is 7.">${fr([4], [1, 2, 3], ['R0004'], false, '7 comparisons', 'found at the first place: the best case')}</g>
        <g class="step-frame" data-caption="Step 5: R0005 to R0008 need two comparisons each, also R0008, which is the last entry. The total is 15.">${fr([5, 6, 7, 8], [1, 2, 3, 4], ['R0004', 'R0008'], false, '15 comparisons', 'now with 4,000 records and 1,000 reserved: 3,500,500')}</g>
        <g class="step-frame" data-caption="Step 6: we start again and first put the two reserved numbers into a Set. That is 2 operations, done once.">${fr([], [], [], true, '2 operations', 'building the Set costs time and memory')}</g>
        <g class="step-frame" data-caption="Step 7: now each record asks the Set once. 2 + 8 = 10 operations. With 8 records the gain is small. With 4,000 it is 5,000 instead of 3,500,500.">${fr([], [1, 2, 3, 4, 5, 6, 7, 8], [], true, '10 operations', '4,000 records: 1,000 + 4,000 = 5,000')}</g>`
    }],
    bigPicture: [
      'Big-O does not tell you how many milliseconds something takes. A new phone and an old one need different times for the same code. It tells you **how the number of steps grows** when the input grows, and that is the same on every machine.',
      { figure: 'growth' },
      'Code that is fine today can become the problem when the list grows. Big-O helps you see this while you read the code, before a customer does.',
      { stepper: 'scan' }
    ],
    stepsIntro: ['The records have the catalogue numbers `R0001` to `R4000`, and the list is sorted by number. Every fourth record is reserved: `R0004`, `R0008` and so on, 1,000 in all. In this guide `n` is **4,000** unless it says otherwise. Sometimes we compare it with a warehouse of 40,000.'],
    steps: [
      {
        title: 'count steps, not seconds',
        body: [
          'Choose what you count, for example comparisons. Then ask how that number depends on `n`. To find a record in an unsorted list, you compare until you meet it: up to 4,000 comparisons. Twice the records, at most twice the comparisons. We write this `O(n)` and say "order n".',
          'Read `O(n)` as a sentence about doubling and more: "if the input becomes ten times larger, this part does about ten times the work". The `n` is only a name for the size of the input. In another list it could be the number of customers or of comments.',
          'Big-O leaves out details that do not change the shape. If you go through the stock twice, one loop after the other, you do 8,000 steps. That is still `O(n)`, not a new class. Small extra work, such as setting up a variable, is left out too.',
          'Loops **inside** loops multiply. If every record is compared with every other record, that is 4,000 × 4,000 = 16,000,000 steps, `O(n²)`. If the inner list is a different one with `m` items, we write `O(n × m)`.',
          'Because these details are left out, Big-O cannot say which of two `O(n)` loops is faster. For that you need a measurement.'
        ]
      },
      {
        title: 'know the five common classes',
        body: [
          { table: { title: 'Steps for 4,000 and for 40,000 records', head: ['Class', 'n = 4,000', 'n = 40,000', 'In the shop'], rows: [['`O(1)`', '1', '1', 'Read `stock[0]`'], ['`O(log n)`', '12', '16', 'Halve the sorted list'], ['`O(n)`', '4,000', '40,000', 'Look at every record once'], ['`O(n log n)`', 'about 48,000', 'about 612,000', 'Sort by price'], ['`O(n²)`', '16,000,000', '1,600,000,000', 'Compare every record with every record']] } },
          '`O(1)` means that the size does not matter: the first record is as quick to read in a shop with 40,000 as in a shop with 4,000.',
          '`O(log n)` is the halving of a **binary search**. It only works if the list is sorted by what you search for.',
          { figure: 'halving' },
          'Ten times more records add only four looks, 16 instead of 12.',
          'Why is halving so strong? Start with 4,000 records. After one look about 2,000 can still be right, after two about 1,000, after three about 500. Each look removes more records than all the looks after it together.',
          'Sorting is the usual `O(n log n)`. The number is `n` multiplied by the number of halvings. The language does not promise it for `sort`, but the engines in today\'s browsers behave like this on mixed data.'
        ]
      },
      {
        title: 'ask which case, and how much memory',
        body: [
          'The same code can need very different numbers of steps. Looking one by one for `R0001` takes 1 comparison: the **best case**. For `R4000` it takes 4,000: the **worst case**. For a record picked at random it takes about 2,000: the **average case**. Big-O is usually given for the worst case, so say which you mean.',
          'Sorting shows this well. In Chrome, sorting a shuffled list of 4,000 numbers called the compare function about 42,500 times. On a list that was already sorted, only 3,999 times. The engine notices the order.',
          'Big-O also describes **memory**. Binary search needs a few variables, however long the list is: `O(1)` extra memory. A `Set` of the 1,000 reserved numbers needs room for 1,000 entries: `O(m)`. You often buy speed with memory, and you should say so.'
        ]
      },
      {
        title: 'find the hidden loop',
        body: [
          'Nobody writes `O(n²)` on purpose. It hides inside methods that look like one action. `includes`, `indexOf`, `find` and `some` each **walk through the array**. Inside `filter`, `map` or a `for` loop, that is a loop inside a loop.',
          { figure: 'lookup' },
          'The repair is to build a `Set` or a `Map` **once, outside the loop**, and to ask it inside. A `Set` answers "is it there?". A `Map` answers "what belongs to this key?", for example the customer for a catalogue number.',
          'Say that the page shows next to each reserved record who reserved it. With an array of reservations, `find` walks the array once for every record. With `new Map(reservations.map(r => [r.recordId, r.customer]))`, you walk the reservations once, and after that each record asks `get` once. The work changes from records × reservations to records + reservations.',
          'Two more forms are common. To remove doubles, people write `ids.filter((id, i) => ids.indexOf(id) === i)`. For 4,000 different numbers that is 8,002,000 comparisons, and `[...new Set(ids)]` does the job with 4,000 additions. The second form is a spread inside `reduce`.',
          { figure: 'spread' },
          'Each `{ ...all }` makes a **new** object and copies every key that is already there. The object `all` is new and belongs only to this function, so it is safe to write into it directly.'
        ]
      },
      {
        title: 'choose the container',
        body: [
          'Each structure is quick at some things and slow at others.',
          { table: { title: 'What is quick, what is slow', head: ['Structure', 'Quick', 'Slow', 'In the shop'], rows: [['Array', 'Read by position, add or remove at the **end**', 'Search by value, add or remove at the start', 'The stock in order'], ['Object', 'Read and write by a text key', 'Counting the keys means listing them', 'One record: artist, title, price'], ['`Map`', 'Get and set by any key', 'No search by value', 'Catalogue number to record'], ['`Set`', '"Is it in?", add, delete', 'No position: you cannot ask for item 5', 'Reserved numbers']] } },
          'A word of care about "quick". The JavaScript specification does **not** promise `O(1)` for `Map` and `Set`. It only says that access must be, on average, faster than linear. Today\'s engines use hash tables, which compute from the key where to look, so in practice the average is constant. Objects are not promised anything, and are quick in practice.',
          'An array is quick to read by position because the engine can go straight to item 2,500. It does not have to pass the items before it. It is slow to search by value because nothing says where `R2500` is, unless you know that the list is sorted.',
          'When do you take a `Map` and not an object? When the keys come from data, when they are not strings, when you add and remove often, or when you want `map.size`. A plain object is fine for a thing with fixed fields. It also has inherited names such as `constructor`, which a `Map` does not.'
        ]
      },
      {
        title: 'use stacks, queues and trees',
        body: [
          { figure: 'shapes' },
          'A **stack** is "last in, first out". Rosa lowers a price twice and presses Undo: the newest change must go first. An array does this with `push` and `pop`, both at the end. The browser\'s own record of function calls is a stack too.',
          'A **queue** is "first in, first out": labels are printed in the order in which they were asked for. The obvious code is `push` and `shift`. But `shift` removes the **first** item, and as the language defines it, every other item moves one place down. For 4,000 waiting labels, printing them all adds up to 7,998,000 moves. Engines often have a shortcut for this, so measure. A safe alternative is to keep the position of the next item, called a **head index**, and move nothing.',
          'A **tree** is what the page is: the `body` holds lists, the lists hold items, the items hold text. Walking the whole tree visits every element, so it is `O(n)` in the number of elements. Climbing up from one record to its genre with `closest` only visits its ancestors. Keep in a variable what you need often, and do not search the page inside a loop.'
        ]
      },
      {
        title: 'know when it does not matter',
        body: [
          'The code of this guide was measured in Chrome 159 on one Mac with an Apple M5 chip. Your numbers will differ.',
          { table: { title: 'Times on one computer (middle of several runs)', head: ['Task', '4,000 records', '40,000 records'], rows: [['Filter with `includes`', 'about 5 ms', 'about 430 ms'], ['Filter with a `Set`', 'under 1 ms', 'about 1 ms'], ['`reduce` with spread', 'about 0.7 s', 'about 98 s (one run)'], ['Plain loop into one object', 'under 1 ms', 'about 1 ms']] } },
          'Look at the first row. At 4,000 records the "bad" code takes 5 ms, and nobody notices. At 40,000 it takes about 430 ms, more than 80 times as long for 10 times the records, and the page feels stuck. The spread is bad already at 4,000.',
          'These times also show what Big-O does not say. The plain loop and the `Set` filter are both linear, and their times differ only a little. Big-O tells you which lines can become slow, and the measurement tells you whether they already are.',
          'So the rule is not "always use a `Map`". For a menu with six entries, `find` is the clearest code. Ask how large the list can **really** become. If you are not sure, measure with real sizes, with the Performance panel or `performance.now()`. The `Set` version is often just as easy to read, and then it costs nothing to use it.',
          { callout: { kind: 'warn', paras: ['A better Big-O is not always faster. For very small inputs, the fixed cost of building a `Set` can be larger than the few comparisons that it saves.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Questions to ask of a slow list' },
      { ordered: ['How large is `n` in real use, and how large can it become?', 'Is there a loop, or a method that loops, inside another loop?', 'Is something copied again in every step?', 'Can I index the data once with a `Map` or a `Set`?', 'Did I measure before and after?'] }
    ],
    staffIntro: 'A staff-level answer connects the growth of the work with what the user feels, and with the design of the data.',
    staffPoints: [
      { title: 'Work on the main thread blocks the page', body: [
        'JavaScript shares one thread with drawing and input. A filter that takes 430 ms after each letter in the search box makes typing feel broken, and it shows in the measure called INP.',
        { callout: { kind: 'staff', paras: ['I ask where the code runs and how often. 5 ms once after loading is nothing. 5 ms inside a function that runs for every record, or for every key press with ten such functions, is a problem.'] } }
      ] },
      { title: 'Index when the data arrives', body: [
        'If many parts of an app look records up by number, build the `Map` once when the list is loaded, not in every function that needs it. Keep the order in an array of numbers and the records in the `Map`.',
        'The price is that two structures must stay in step. So put changes in one place.'
      ] },
      { title: 'Change the question before the code', body: [
        'A faster filter is not the only answer to 40,000 records. The server can filter and send one page of results. A database has its own indexes. The page can draw only the rows that are visible.',
        'Big-O still helps: it shows which part grows with the stock and which part grows only with what is on the screen.',
        { callout: { kind: 'version', paras: ['Newer engines have methods such as `set.difference()` and `Map.groupBy()`. They save code. Check browser support for your users before you use them.'] } }
      ] },
      { title: 'Protect the fix', body: [
        'A quadratic line often comes back with the next feature. A short test with a large list and a time limit, or a count of calls, catches it. Set the limit generously, because shared test machines are slow and uneven.',
        'In a review, I look for the three words `includes`, `find` and `...` inside a loop.'
      ] }
    ],
    walks: [
      { label: 'stock.js: one by one, or by halving', lang: 'js',
        code: `// stock.js: the shop's stock, sorted by catalogue number
const stock = Array.from({ length: 4000 }, (_, i) => ({
  id: 'R' + String(i + 1).padStart(4, '0'),
  price: 8 + (i % 13)
}));

function findOneByOne(id) {
  let steps = 0;
  for (const record of stock) {
    steps++;
    if (record.id === id) return steps;
  }
  return steps;
}

function findByHalving(id) {
  let steps = 0, low = 0, high = stock.length - 1;
  while (low <= high) {
    steps++;
    const middle = Math.floor((low + high) / 2);
    if (stock[middle].id === id) return steps;
    if (stock[middle].id < id) low = middle + 1;
    else high = middle - 1;
  }
  return steps;
}

console.log(findOneByOne('R0001'), findOneByOne('R4000'));
console.log(Math.max(...stock.map(r => findByHalving(r.id))));
// 1 4000
// 12`,
        notes: [
          'Both functions return how many records they looked at, not the record.',
          'The first line of output shows the best and the worst case of looking one by one.',
          'The second asks for **every** record and keeps the largest count. So 12 is a real worst case, not a formula.',
          'The numbers have the same length, with leading zeros, so comparing them as text gives the right order.'
        ] },
      { label: 'reserved.js: the hidden loop and its repair', lang: 'js',
        code: `// reserved.js: which records are still for sale?
const stock = Array.from({ length: 4000 }, (_, i) => 'R' + String(i + 1).padStart(4, '0'));
const reserved = stock.filter((_, i) => i % 4 === 3); // every 4th: 1,000 records

let compared = 0;
const slow = stock.filter(id => !reserved.some(other => {
  compared++;
  return other === id;
}));

let operations = 0;
const set = new Set();
for (const id of reserved) { set.add(id); operations++; }
const fast = stock.filter(id => { operations++; return !set.has(id); });

console.log(slow.length, fast.length);
console.log(compared, operations);
// 3000 3000
// 3500500 5000`,
        notes: [
          '`some` is used here instead of `includes`, so that we can count. It does the same walk and stops at the first match.',
          'Both ways give the same 3,000 records.',
          '3,000 records that are not reserved cost 1,000 comparisons each. The 1,000 reserved ones cost 1, 2, 3 and so on up to 1,000. Together 3,500,500.',
          'A `has` counts as one operation. Inside, the engine does a little more work, but not more for a larger `Set`, on average.'
        ] },
      { label: 'copies.js: spread inside reduce', lang: 'js',
        code: `// copies.js: turn the list into "catalogue number -> record"
const stock = Array.from({ length: 4000 }, (_, i) => ({ id: 'R' + String(i + 1).padStart(4, '0') }));

let copied = 0, size = 0;
const slow = stock.reduce((all, record) => {
  copied += size++; // how many properties the spread copies now
  return { ...all, [record.id]: record };
}, {});

let written = 0;
const fast = {};
for (const record of stock) {
  fast[record.id] = record;
  written++;
}

console.log(Object.keys(slow).length, Object.keys(fast).length);
console.log(copied, written);
// 4000 4000
// 7998000 4000`,
        notes: [
          'Both results have the same 4,000 keys.',
          '`copied` adds 0, then 1, then 2, up to 3,999.',
          '`new Map(stock.map(r => [r.id, r]))` is another good way to build the index.'
        ] },
      { label: 'queue.js: a queue and a stack', lang: 'js',
        code: `// queue.js: price labels wait in a queue, price changes go on a stack
const queue = [];
let head = 0; // the next label to print

function addLabel(id) { queue.push(id); }
function printNext() { return head < queue.length ? queue[head++] : undefined; }

const undo = [];
const price = new Map([['R0007', 14]]);

function setPrice(id, value) {
  undo.push([id, price.get(id)]); // remember the old price
  price.set(id, value);
}
function undoLast() {
  const last = undo.pop(); // the newest change comes back first
  if (last) price.set(...last);
}

addLabel('R0007'); addLabel('R0012');
console.log(printNext(), printNext(), printNext());
setPrice('R0007', 11); setPrice('R0007', 9);
undoLast();
console.log(price.get('R0007'));
// R0007 R0012 undefined
// 11`,
        notes: [
          '`printNext` reads at `head` and moves the number on. No item moves.',
          'Printed labels stay in the array. In a queue that lives for hours, cut them off now and then, for example when `head` passes half of the length.',
          'The undo stack stores what is needed to go back: the number and the old price.'
        ] }
    ],
    demos: [
      {
        title: 'Count the steps',
        intro: 'Choose a task and a stock size, then run it. The code really runs in your browser and counts as it goes.',
        markup: `<div class="demo-controls"><label>Task <select class="bo-task"><option value="scan">find the last record, one by one</option><option value="half">find by halving, worst record</option><option value="includes" selected>hide reserved with includes</option><option value="set">hide reserved with a Set</option><option value="index">remove doubles with indexOf</option><option value="spread">build an object with spread</option></select></label>
          <label>Records <select class="bo-n"><option value="100">100</option><option value="1000">1,000</option><option value="4000" selected>4,000</option></select></label><button type="button" class="bo-run">Run</button></div>
          <div class="demo-stage"><p><b class="bo-steps"></b></p><p class="bo-time"></p></div><p class="demo-readout bo-read" aria-live="polite"></p>`,
        css: '.bo-steps{font-size:1.3em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const fmt = v => v.toLocaleString('en-GB');
          function run() {
            const n = Number($('.bo-n').value), task = $('.bo-task').value;
            const ids = Array.from({ length: n }, (_, i) => 'R' + String(i + 1).padStart(4, '0'));
            const reserved = ids.filter((_, i) => i % 4 === 3);
            let steps = 0, unit = 'comparisons', why = '';
            const start = performance.now();
            if (task === 'scan') { for (const id of ids) { steps++; if (id === ids[n - 1]) break; } why = 'One look per record: O(n).'; }
            if (task === 'half') {
              unit = 'looks at most';
              for (const want of ids) {
                let low = 0, high = n - 1, looks = 0;
                while (low <= high) { looks++; const mid = Math.floor((low + high) / 2); if (ids[mid] === want) break; if (ids[mid] < want) low = mid + 1; else high = mid - 1; }
                steps = Math.max(steps, looks);
              }
              why = 'Each look halves what is left: O(log n). The time shown is for searching every record once.';
            }
            if (task === 'includes') { ids.filter(id => !reserved.some(other => { steps++; return other === id; })); why = 'A walk through ' + fmt(reserved.length) + ' reserved numbers inside a walk through ' + fmt(n) + ' records: O(n × m).'; }
            if (task === 'set') { const set = new Set(); for (const id of reserved) { set.add(id); steps++; } ids.filter(id => { steps++; return !set.has(id); }); unit = 'operations'; why = 'Build once, then ask once per record: O(n + m).'; }
            if (task === 'index') { ids.filter((id, i) => { let k = 0; while (k < n) { steps++; if (ids[k] === id) break; k++; } return k === i; }); why = 'Each number is searched from the start: O(n²).'; }
            if (task === 'spread') { let size = 0; ids.reduce((all, id) => { steps += size++; return { ...all, [id]: true }; }, {}); unit = 'copied properties'; why = 'Every step copies all keys so far: O(n²).'; }
            const ms = performance.now() - start;
            G.put($('.bo-steps'), fmt(steps) + ' ' + unit);
            G.put($('.bo-time'), 'Time on your computer this run: ' + (ms < 1 ? 'under 1 ms' : 'about ' + fmt(Math.round(ms)) + ' ms'));
            G.put($('.bo-read'), why);
          }
          $('.bo-run').addEventListener('click', run); run();
        },
        read: 'For the two searches with `indexOf` and `includes`, the demo writes out the walk as a loop, so that it can count each comparison. The times include that counting and change from run to run. Compare the step counts: they are the same on every computer.'
      },
      {
        title: 'Labels and undo',
        intro: 'Add labels, print them, change the price of R0007 and take changes back.',
        markup: `<div class="demo-controls"><button type="button" class="qs-add">Add a label</button><button type="button" class="qs-print">Print next</button><button type="button" class="qs-lower">Lower price by £1</button><button type="button" class="qs-undo">Undo</button></div>
          <div class="demo-stage"><p>Queue (next one first): <b class="qs-queue"></b></p><p>Price of R0007: <b class="qs-price"></b></p><p>Undo stack (top first): <b class="qs-stack"></b></p><p>Items that the specification's <code>shift</code> would move: <b class="qs-moves"></b></p></div><p class="demo-readout qs-read" aria-live="polite"></p>`,
        css: '.qs-queue,.qs-stack{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const queue = ['R0007', 'R0012', 'R0031'], stack = [];
          let head = 0, price = 14, moves = 0, next = 32;
          function draw(message) {
            G.put($('.qs-queue'), queue.slice(head).join(', ') || 'empty');
            G.put($('.qs-price'), '£' + price);
            G.put($('.qs-stack'), stack.slice().reverse().map(p => 'was £' + p).join(', ') || 'empty');
            G.put($('.qs-moves'), String(moves));
            G.put($('.qs-read'), message);
          }
          $('.qs-add').addEventListener('click', () => { const id = 'R' + String(next++).padStart(4, '0'); queue.push(id); draw(id + ' joins at the end.'); });
          $('.qs-print').addEventListener('click', () => {
            if (head === queue.length) { draw('Nothing to print.'); return; }
            const waiting = queue.length - head, id = queue[head++];
            moves += waiting - 1;
            draw('Printed ' + id + ', the oldest. The head index moved on; shift would have moved ' + (waiting - 1) + ' other items.');
          });
          $('.qs-lower').addEventListener('click', () => { if (price <= 1) { draw('£1 is the lowest price.'); return; } stack.push(price); price--; draw('Old price pushed on the stack.'); });
          $('.qs-undo').addEventListener('click', () => { if (!stack.length) { draw('Nothing to undo.'); return; } price = stack.pop(); draw('The newest change was taken back first.'); });
          draw('Three labels are waiting.');
        },
        read: 'The queue uses a head index, so printing moves nothing. The last line only adds up what `shift`, as the language describes it, would have moved for the same prints. A real engine may do less work than that.'
      }
    ],
    mistakes: [
      { wrong: 'Two loops one after the other make `O(n²)`.', right: 'They add up: `2n` steps, still `O(n)`. Loops inside loops multiply.' },
      { wrong: '`includes` is one step.', right: 'It walks the array until it finds the value, up to `n` steps.' },
      { wrong: '`Set.has` is guaranteed to be `O(1)`.', right: 'The specification only requires better than linear on average. Today\'s engines use hash tables, so in practice it is about constant.' },
      { wrong: '`O(n)` is always faster than `O(n²)`.', right: 'For very small `n` the fixed costs can decide. Big-O describes growth.' },
      { wrong: 'Copying in `reduce` is good style, so it is free.', right: 'Each copy costs one step per key. Writing into a new local object is safe and linear.' },
      { wrong: '`shift` costs the same as `pop`.', right: '`pop` takes the last item. `shift` takes the first, and the others have to move, unless the engine has a shortcut.' },
      { wrong: 'Binary search works on any array.', right: 'Only on data that is sorted by the thing that you search for.' }
    ],
    say: [
      'Big-O says how the work or the memory grows as the input grows. It ignores constant factors, so it is not a time in seconds.',
      'Constant is a lookup by position, logarithmic is binary search on sorted data, linear is one pass, n log n is sorting, and quadratic is a loop inside a loop.',
      'In front-end code the usual problem is a hidden loop: includes or find inside filter or map, indexOf to remove doubles, or a spread inside reduce. I build a Set or a Map once and look things up there, which costs some memory.',
      'I also say which case I mean, and I check the real size of the data. For a few items I write the clearest code, and when I am unsure I measure.'
    ],
    follow: [
      ['When would you sort and use binary search instead of a `Map`?', 'When the data is already sorted and I want neighbours as well, for example all records from R0100 to R0200, or the closest price. A `Map` finds exact keys only. A `Map` costs `O(n)` extra memory, and binary search needs none, but keeping an array sorted while items are added costs moves.'],
      ['What is the difference between average and amortised?', 'Average is over different inputs or lucky and unlucky cases. **Amortised** is over a long series of operations. `push` is the usual example: now and then the engine needs a larger block and copies everything, but spread over many pushes, each one is cheap.'],
      ['How do you make this filter fast if the reserved list changes often?', 'I keep the reserved numbers in a `Set` all the time and change it with `add` and `delete`, instead of building it again for every filter.'],
      ['Is recursion slower than a loop over a tree?', 'Both visit each node once, so both are `O(n)`. Recursion uses the call stack for memory, as deep as the tree. A very deep structure can overflow it, and then I use a loop with my own stack.'],
      ['Your list has 40,000 rows. What do you do first?', 'I measure to see what is slow: computing or drawing. If it is drawing, a better lookup will not help, and I draw only the visible rows or ask the server for pages.']
    ],
    quiz: [
      ['You loop over the 4,000 records and then loop over them again. Which class is that?', '`O(n)`. It is 8,000 steps, and constant factors are left out.'],
      ['How many comparisons can `reserved.includes(id)` need with 1,000 reserved numbers?', '1,000, when the number is last or not there.'],
      ['Which is the best case for looking one by one, and which the worst, with 4,000 records?', 'Best 1 (the first record), worst 4,000 (the last one, or none).'],
      ['The warehouse has 40,000 sorted records. About how many looks does binary search need at most?', '16. Each look halves what is left.'],
      ['Why is `reduce((all, r) => ({ ...all, [r.id]: r }), {})` slow for a large list?', 'It copies all keys so far in every step: 7,998,000 copies for 4,000 records.'],
      ['Which structure fits "undo the last price change", and which fits "print labels in order"?', 'A stack for undo, a queue for the labels.'],
      ['A menu has six entries and you search it with `find`. Should you change it to a `Map`?', 'No. With six items the difference cannot be felt, and `find` is clear.']
    ],
    takeaways: [
      'Big-O describes how work grows, not how long it takes.',
      'Loops after each other add. Loops inside each other multiply.',
      'Halving a sorted list needs 12 looks for 4,000 records.',
      'Watch for `includes`, `find`, `indexOf` and spread inside a loop.',
      'Index once with a `Map` or `Set`, and count the memory.',
      'Use a stack for the newest first and a queue for the oldest first.',
      '`Map` and `Set` are only promised to be better than linear on average.',
      'Check the real size and measure before you rewrite.'
    ],
    related: ['js-objects-arrays', 'two-sum', 'performance-basics', 'virtualisation', 'lru-cache'],
    staff: [
      'Ask where the code runs and how often, not only how large the list is.',
      'Index data when it arrives, and keep changes in one place.',
      'Question the task: filter on the server, or draw less.',
      'Guard a fix with a test on a large list.'
    ],
    sources: [
      ['MDN: Map', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'],
      ['MDN: Set', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set'],
      ['MDN: Array.prototype.shift', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/shift'],
      ['MDN: Array.prototype.sort', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort'],
      ['ECMAScript: Array.prototype.shift', 'https://tc39.es/ecma262/multipage/indexed-collections.html#sec-array.prototype.shift']
    ],
    portal: {
      good: [
        'Big-O says how work or memory grows with the input. Spot hidden loops such as includes or find inside filter or map, and spread inside reduce.',
        'Build a Set or Map once and look up there, which costs some memory. Measure with real sizes, and leave small lists alone.'
      ],
      code: { lang: 'js', tags: ['algorithms', 'big-o', 'map', 'set'], src: "const reservedSet = new Set(reserved);            // once\nconst forSale = stock.filter(r => !reservedSet.has(r.id));\nconst byId = new Map(stock.map(r => [r.id, r]));" }
    }
  });
})();
