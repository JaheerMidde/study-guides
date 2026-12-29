(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('big-o-basics', {
    schema: 3,
    id: 'big-o-basics',
    track: 'web',
    order: 19,
    level: 'Easy',
    title: 'Big-O and the data structures every frontend engineer uses',
    concepts: ['algorithms', 'big-o', 'data-structures', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can say how much slower your code gets with more data, find a hidden loop, and choose between an array, a `Set` and a `Map`.',
    ask: ['What does **Big-O** measure?', 'What are `O(1)`, `O(log n)`, `O(n)`, `O(n log n)` and `O(n²)`?', 'How does code become **quadratic by accident**, and how do you repair it?', 'Which **data structures** do you use in front-end work, and when does none of this matter?'],
    plain: 'My code is fast with 10 items. Will it still be fast with 10,000?',
    start: {
      know: 'You know loops, arrays and methods such as `filter`.',
      need: 'You need no mathematics except multiplying. We only count how often a line runs.'
    },
    words: [
      ['Big-O', 'It says how the work grows when the data grows.'], ['n', 'The number of items.'], ['Constant', 'Always the same amount of work.'], ['Linear', 'Twice the data, twice the work.'], ['Quadratic', 'Twice the data, four times the work.'], ['Logarithmic', 'Twice the data, only one more step.'], ['Set', 'A collection without duplicates, with a very fast search.'], ['Map', 'A collection of keys and values, with a very fast search.'], ['Stack', 'The last one in is the first one out.'], ['Queue', 'The first one in is the first one out.'],
      ['Exponential', 'One more item, twice the work.'],
      ['Hash table', 'The structure behind Set and Map. It calculates where a value is stored.'],
      ['Linked list', 'A chain in which each item knows the next one.'],
      ['Recursion', 'A function that calls itself.']
    ],
    big: [
      'How fast is your code? In seconds you cannot answer that, because every computer is different. So we ask another question: **how many steps does it need, and how does this number grow?**',
      { table: { title: 'Steps for different amounts of data', head: ['Items', 'One loop', 'A loop in a loop'], rows: [['10', '10', '100'], ['1,000', '1,000', '1,000,000'], ['100,000', '100,000', '10,000,000,000']] } },
      'With 10 items you notice no difference. With 100,000 items, one version is finished at once, and the other one freezes the browser. **Big-O** is the short way to write this down.'
    ],
    lesson: [
      {
        title: 'Counting steps',
        body: [
          { word: ['n', 'The usual letter for the number of items. If the list has 500 items, n is 500.'] },
          { word: ['Big-O', 'You write `O(n)` and say "order of n".'] },
          { lines: { lang: 'js', rows: [
            ['function has(list, value) {', 'Is the value in the list?'],
            ['  for (const item of list) {', 'In the worst case, this runs n times.'],
            ['    if (item === value) return true;', 'One comparison per round.'],
            ['  }', 'The end of the loop.'],
            ['  return false;', 'Not found, after n comparisons.'],
            ['}', 'So the function is O(n).']
          ] } },
          'Two rules make it easy. **Leave out fixed factors:** two loops one after the other are 2n steps, and you still write O(n). **Keep only the largest part:** n² + n becomes O(n²).',
          { play: { id: 'count', title: 'Try it', task: 'The code counts the steps. Change 100 to 200. By how much does each number grow?', js: "const n = 100;\nlet one = 0;\nlet two = 0;\n\nfor (let i = 0; i < n; i++) {\n  one++;\n}\n\nfor (let i = 0; i < n; i++) {\n  for (let j = 0; j < n; j++) {\n    two++;\n  }\n}\n\nconsole.log('one loop:', one);\nconsole.log('loop in a loop:', two);" } },
          { think: { q: 'n doubles from 100 to 200. Why does the second number become four times as large?', a: 'The outer loop runs twice as often, and in each round the inner one does too. 2 times 2 is 4.' } }
        ]
      },
      {
        title: 'The usual classes',
        body: [
          { word: ['Constant', '**O(1)**. Reading `list[5]` takes the same time with 10 and with a million items.'] },
          { word: ['Logarithmic', '**O(log n)**. In each step, half of the data is out. A million items need only about 20 steps.'] },
          { word: ['Linear', '**O(n)**. You look at each item once.'] },
          { word: ['Quadratic', '**O(n²)**. For each item, you go through all items again.'] },
          { word: ['Exponential', '**O(2ⁿ)**. With each additional item, the work doubles. This class is useless for more than about 30 items.'] },
          'Between linear and quadratic there is **O(n log n)**. This is what sorting costs. It is only a little more than linear.',
          { demo: 0 },
          { think: { q: 'You look for a name in a sorted list. You look in the middle, and then you know in which half it is. Which class is that?', a: 'O(log n). In each step, half of the list is left out. This is called binary search.' } },
          '**What is a logarithm?** You need only one sentence: log n says how often you can halve n until 1 is left. 8 becomes 4, 2, 1. That is three times, so log 8 is 3. For a million, it is about 20 times.',
          '**Where does exponential work come from?** From trying all combinations. With 3 switches there are 8 ways to set them, with 10 there are 1,024, and with 30 more than a billion.',
          { table: { title: 'Steps for each class', head: ['n', 'log n', 'n', 'n log n', 'n²', '2ⁿ'], rows: [['10', '3', '10', '33', '100', '1,024'], ['20', '4', '20', '86', '400', '1,048,576'], ['30', '5', '30', '147', '900', '1,073,741,824'], ['1,000', '10', '1,000', '9,966', '1,000,000', 'a number with 302 digits']] } },
          { word: ['Recursion', 'A function that calls itself with a smaller task, until the task is trivial.'] },
          'The classic example is the Fibonacci sequence. Each number is the sum of the two before it. The short version calls itself twice in each step, so the calls multiply:',
          { play: { id: 'fib', title: 'Try it', task: 'Look at the number of calls. Change 20 to 25 and run it again. Then look at the solution, which remembers each result.', js: "let calls = 0;\n\nfunction fib(n) {\n  calls++;\n  if (n < 2) return n;\n  return fib(n - 1) + fib(n - 2);\n}\n\nconsole.log('result', fib(20));\nconsole.log('calls', calls);", solution: "let calls = 0;\nconst known = new Map();\n\nfunction fib(n) {\n  calls++;\n  if (n < 2) return n;\n  if (known.has(n)) return known.get(n);\n  const result = fib(n - 1) + fib(n - 2);\n  known.set(n, result);\n  return result;\n}\n\nconsole.log('result', fib(20));\nconsole.log('calls', calls);" } },
          'The solution stores each result in a `Map` and never calculates it twice. This is called **memoisation**. It turns more than 20,000 calls into 39.'
        ]
      },
      {
        title: 'The hidden loop',
        body: [
          'Hardly anybody writes a loop in a loop on purpose. It is hidden in a method. Look at this:',
          { lines: { lang: 'js', rows: [
            ['products.filter(p =>', 'Goes through all products: n rounds.'],
            ['  soldIds.includes(p.id)', '`includes` goes through all sold ids. This is a loop too!'],
            [');', 'Together: n times m. If both lists are long, that is quadratic.']
          ] } },
          'These methods all have a loop inside: `includes`, `indexOf`, `find`, `filter`, `map`, `some`, and also the spread `[...list]`. If one of them stands **inside** a loop or a callback, multiply.',
          { play: { id: 'hidden', title: 'Try it', task: 'Compare the times. Then double `n` and run it again. Your numbers will be different from others, but look at how they grow.', js: "const n = 5000;\nconst ids = Array.from({ length: n }, (_, i) => i * 2);\nconst products = Array.from({ length: n }, (_, i) => i);\n\nlet start = performance.now();\nproducts.filter(id => ids.includes(id));\nconsole.log('includes:', Math.round(performance.now() - start), 'ms');\n\nstart = performance.now();\nconst set = new Set(ids);\nproducts.filter(id => set.has(id));\nconsole.log('Set:', Math.round(performance.now() - start), 'ms');" } },
          { think: { q: 'Is there a hidden loop in `items.reduce((all, x) => [...all, x], [])`?', a: 'Yes. The spread copies the whole list in every round. So this harmless line is O(n²). Use `push`, or simply `[...items]`.' } }
        ]
      },
      {
        title: 'Set and Map',
        body: [
          'The repair is nearly always the same: build a structure **once** in which you can search quickly.',
          { word: ['Set', 'Holds each value only once. `set.has(x)` is O(1), no matter how large it is.'] },
          { word: ['Map', 'Holds pairs of key and value. `map.get(key)` is O(1) too.'] },
          { lines: { lang: 'js', rows: [
            ['const sold = new Set(soldIds);', 'Once through the list: O(n).'],
            ['products.filter(p => sold.has(p.id));', 'n rounds, one step each: O(n).'],
            ['const byId = new Map(users.map(u => [u.id, u]));', 'A Map from id to user.'],
            ['byId.get(17);', 'Finds the user at once, without a loop.']
          ] } },
          { figure: 'lookup' },
          'It is not free. The Set needs additional memory for n values. This exchange is typical: **a little more memory for much less time.**',
          { play: { id: 'dup', title: 'Try it', task: 'The function finds out whether a list has duplicates. Write it with a Set, so that one loop is enough.', js: "function hasDuplicates(list) {\n  for (let i = 0; i < list.length; i++) {\n    for (let j = i + 1; j < list.length; j++) {\n      if (list[i] === list[j]) return true;\n    }\n  }\n  return false;\n}\n\nconsole.log(hasDuplicates([1, 2, 3]));\nconsole.log(hasDuplicates([1, 2, 1]));", solution: "function hasDuplicates(list) {\n  const seen = new Set();\n  for (const x of list) {\n    if (seen.has(x)) return true;\n    seen.add(x);\n  }\n  return false;\n}\n\nconsole.log(hasDuplicates([1, 2, 3]));\nconsole.log(hasDuplicates([1, 2, 1]));" } },
          { think: { q: 'What would be wrong with `products.filter(p => new Set(soldIds).has(p.id))`?', a: 'The Set is built again for every product. That is a loop inside a loop again. Build it once, outside.' } }
        ]
      },
      {
        title: 'How a Map finds something at once',
        body: [
          'How can a Map with a million keys find one of them in a single step? It does not search. It **calculates** where the key must be.',
          { word: ['Hash table', 'An array of places, called **buckets**, and a function that turns each key into the number of a bucket.'] },
          { ordered: ['You call `map.set(\'pen\', 20)`.', 'A hash function turns the text `\'pen\'` into a large number. You know such functions from Git.', 'The rest after dividing by the number of buckets gives the place. With 8 buckets, that is a number from 0 to 7.', 'The pair is stored there. With `map.get(\'pen\')`, the same calculation leads to the same bucket.'] },
          { lines: { title: 'The idea in code, much simplified', lang: 'js', rows: [
            ['const buckets = Array.from({ length: 8 }, () => []);', 'Eight empty places.'],
            ['function placeOf(key) {', 'Turns a text into a number from 0 to 7.'],
            ['  let h = 0;', 'The start.'],
            ['  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;', 'Mixes each letter in. `>>> 0` keeps the number positive and in 32 bits.'],
            ['  return h % 8;', 'The rest after dividing by 8.'],
            ['}', 'The same key always gives the same place.']
          ] } },
          '**What if two keys land in the same bucket?** This is called a **collision**, and it is normal. Then both are in this bucket, and the Map compares the few entries in it.',
          'So that the buckets stay short, the table grows. When it gets too full, it is made about twice as large, and all entries are placed again. That is rare, so on average one step is still enough. In the very worst case, if all keys landed in one bucket, it would be O(n).',
          { think: { q: 'Why does a Map have no `map.getByValue(20)` that is just as fast?', a: 'The place is calculated from the **key**. The value says nothing about the place. To find a value, you have to go through all entries, which is O(n).' } }
        ]
      },
      {
        title: 'Which structure for what?',
        body: [
          { table: { title: 'The most important ones', head: ['Structure', 'Good for', 'Fast', 'Slow'], rows: [['Array', 'Things in an order', 'Reading `list[i]`, `push`, `pop`', 'Searching, `shift`, inserting in the middle'], ['Set', 'Is it in there? No duplicates', '`has`, `add`, `delete`', ''], ['Map', 'Finding something by its key', '`get`, `set`', ''], ['Object', 'Fixed names', 'Reading a property', '']] } },
          { word: ['Stack', 'With an array: `push` and `pop`. Example: the undo function. The last change is taken back first.'] },
          { word: ['Queue', 'With an array: `push` and `shift`. Example: requests that wait for their turn.'] },
          { figure: 'stackqueue' },
          { think: { q: 'Why is `shift()` on a long array slow, but `pop()` is not?', a: 'After `shift`, all other items must move one place forward. After `pop`, nothing has to move.' } },
          'In interviews you will also hear about a structure that JavaScript does not have ready-made:',
          { word: ['Linked list', 'A chain. Each item is an object that holds its value and a reference to the next item.'] },
          { lines: { lang: 'js', rows: [
            ["const c = { value: 'C', next: null };", 'The last item. After it comes nothing.'],
            ["const b = { value: 'B', next: c };", 'Points to `c`.'],
            ["const a = { value: 'A', next: b };", 'The first item, called the **head**.'],
            ['for (let node = a; node; node = node.next) {', 'Go from item to item until there is no next one.'],
            ['  console.log(node.value);', 'Shows A, B, C.'],
            ['}', 'The end of the chain was reached.']
          ] } },
          { table: { title: 'Array or linked list?', head: ['Task', 'Array', 'Linked list'], rows: [['Read the item at position 500', 'O(1)', 'O(n): you have to walk there'], ['Insert at the start', 'O(n): all others move', 'O(1): change one reference'], ['Insert after a known item', 'O(n)', 'O(1)']] } },
          'In daily work you nearly always take the array. But the idea is everywhere. In React, each component knows its next neighbour and its parent in exactly this way.'
        ]
      },
      {
        title: 'When it does not matter',
        body: [
          'With 50 items, every version is fast enough. Then the code that is easiest to read is the best one.',
          { ordered: ['How many items will there really be? In the worst case, not in the test.', 'How often does it run? Once, or at every key that the user presses?', 'Measure before you change something. Often it is not the calculation that is slow, but drawing thousands of elements.'] },
          { callout: { kind: 'tip', title: 'A rough guide', paras: ['Up to about 100 items, do not think about it. From about 1,000 items, avoid a loop in a loop. From about 10,000 items, ask yourself whether all of it has to be in the browser at all.'] } },
          { think: { q: 'A list with 40,000 rows is slow. A colleague wants to replace an array with a Map. Will it help?', a: 'Only if the search is the slow part. Measure first. Probably the drawing of 40,000 rows is slow. Then only show the visible ones.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Best case, worst case', body: [
        'If the value is at the first place, `includes` needs one step. If it is missing, it needs n. When you say only "O(n)", you usually mean the **worst case**.'
      ] },
      { title: 'Memory has a Big-O too', body: [
        'A `Set` from n items needs O(n) memory. A single loop with one counter needs O(1). In an interview, name both: "O(n) time and O(n) space".'
      ] },
      { title: 'Amortised', body: [
        '`push` is normally one step. Sometimes the array is full, and the engine must copy everything to a larger place. That is rare. Spread over many calls, `push` is still O(1). This is called **amortised**.'
      ] },
      { title: 'Trees', body: [
        'The DOM is a tree, and so are comments with answers and folders with folders. If you visit each node once, that is O(n), no matter whether with recursion or with a loop.'
      ] }
    ],
    walk: [
      'A typical task: you have orders and users, and you want to show the name of the user for each order.',
      { code: { label: 'slow and fast', lang: 'js', src: "// slow: O(orders * users)\nconst slow = orders.map(o => ({\n  ...o,\n  name: users.find(u => u.id === o.userId)?.name\n}));\n\n// fast: O(orders + users)\nconst byId = new Map(users.map(u => [u.id, u]));\n\nconst fast = orders.map(o => ({\n  ...o,\n  name: byId.get(o.userId)?.name\n}));", notes: [
        '**Slow:** `find` is a hidden loop. It runs again for every order.',
        '**Fast:** first one loop over the users, then one over the orders. With 1,000 orders and 1,000 users, these are about 2,000 steps in place of up to 1,000,000.',
        '**Both** give the same result.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Count how often each word appears. Use a `Map`, and go through the list only once.', js: "const words = ['red', 'blue', 'red', 'green', 'red'];\nconst count = new Map();\n\n// your code\n\nconsole.log(count.get('red'));\nconsole.log(count.get('blue'));", solution: "const words = ['red', 'blue', 'red', 'green', 'red'];\nconst count = new Map();\n\nfor (const word of words) {\n  count.set(word, (count.get(word) ?? 0) + 1);\n}\n\nconsole.log(count.get('red'));\nconsole.log(count.get('blue'));" } }
    ],
    mistakes: [
      { wrong: 'O(n) means that it takes n seconds.', right: 'It only says how the work grows. It is not a time.' },
      { wrong: '`list.filter(x => other.includes(x))` is one loop.', right: 'It is two, one inside the other. Make a `Set` from `other`.' },
      { wrong: 'Two loops one after the other are O(n²).', right: 'They are O(n). Only loops **inside** each other are multiplied.' },
      { wrong: 'A `Map` is always better.', right: 'For small lists an array is simpler and fast enough.' },
      { wrong: 'Making code faster without measuring.', right: 'First find out what is slow. Often it is the drawing.' },
      { wrong: 'O(log n) and O(n) are nearly the same.', right: 'For a million items it is 20 steps against a million.' },
      { wrong: 'A `Map` is O(1) for everything.', right: 'Only for finding a key. If you search for a value, you go through all entries.' }
    ],
    say: [
      'Big-O says how the work or the memory grows with the number of items. It says nothing about seconds. I leave out constant factors and keep the largest part.',
      'Constant is a lookup in a Map, logarithmic is binary search, linear is one loop, n log n is sorting, and quadratic is a loop in a loop. In frontend code the inner loop is usually hidden, for example includes inside filter.',
      'I repair that by building a Set or a Map once, and then searching in it. That costs O(n) memory. For small lists I choose the readable version, and before I optimise I measure.'
    ],
    follow: [
      ['When would you sort and use binary search?', 'When the data is sorted already, and I also want neighbours, such as all prices from 100 to 200. A `Map` finds only exact keys.'],
      ['Is recursion slower than a loop?', 'Not in Big-O. But each call needs memory on the call stack. With very deep data it can overflow, and then I use a loop with my own stack.'],
      ['What does sorting cost?', 'O(n log n). So sorting inside a loop is expensive. I sort once, outside.'],
      ['How do you explain O(log n) simply?', 'In each step, half of the data is out. So even a million items need only about 20 steps.'],
      ['How does a hash table work?', 'A hash function turns the key into a number, and the number leads to a bucket. So the place is calculated and not searched. If two keys land in the same bucket, the few entries there are compared.'],
      ['What is an example of exponential work, and how do you repair it?', 'The simple recursive Fibonacci function. It calculates the same values again and again. If I store each result in a Map, every value is calculated once, and it becomes O(n).'],
      ['When is a linked list better than an array?', 'When you insert or remove often at the start or in the middle, and never need the item at position i. Reading by position is O(n) in a list and O(1) in an array.']
    ],
    quiz: [
      ['Which class is `list[0]`?', 'O(1). It does not depend on the length.'],
      ['Which class is `list.map(x => x * 2)`?', 'O(n).'],
      ['Two loops one after the other, each over n items. Which class?', 'O(n).'],
      ['What is the hidden loop in `a.filter(x => b.includes(x))`?', '`includes`. It goes through `b` for each item of `a`.'],
      ['Which structure do you use for "have I seen this value before?"', 'A `Set`.'],
      ['Undo: stack or queue?', 'A stack. The last action is taken back first.'],
      ['How often can you halve 16 until 1 is left?', 'Four times: 8, 4, 2, 1. So log 16 is 4.'],
      ['What is a collision in a hash table?', 'Two different keys lead to the same bucket. Both are stored there, and the keys are compared.'],
      ['An algorithm is O(2ⁿ) and needs 1 second for 20 items. How long does it need for 25?', 'About 32 seconds. Each additional item doubles the time, and 2 multiplied by itself five times is 32.']
    ],
    takeaways: [
      'Big-O says how the work grows, not how long it takes.',
      'One loop is O(n), a loop in a loop is O(n²).',
      '`includes`, `find` and spread are hidden loops.',
      'Build a `Set` or a `Map` once, and then search in it.',
      'That costs memory and saves time.',
      'With small lists, choose the code that is easy to read.',
      'O(2ⁿ) doubles with each item. Remembering results often repairs it.',
      'A Map calculates the place of a key. That is why it needs no search.',
      'Reading by position: array O(1), linked list O(n).'
    ],
    figures: [
      {
        id: 'lookup', viewBox: '0 0 360 190', title: 'Searching in an array and in a Set',
        desc: 'Above, an array: the search for 7 looks at every box one after the other. Below, a Set: the search goes directly to the box with 7.',
        caption: 'The array looks at one item after the other. The Set goes there directly.',
        svg: `${T(10, 22, 'array: step by step', 'd-text')}${[3, 9, 1, 7].map((n, i) => B(10 + i * 88, 34, 70, 40, n === 7 ? 'f-green' : 'f-grey', String(n)) + (i ? A(`M${i * 88 - 6} 54 H${i * 88 + 8}`) : '')).join('')}${T(10, 114, 'Set: directly', 'd-text')}${B(10, 126, 110, 44, 'f-blue', 'has(7)')}${A('M124 148 H270')}${B(274, 126, 70, 44, 'f-green', '7')}`
      },
      {
        id: 'stackqueue', viewBox: '0 0 360 200', title: 'Stack and queue',
        desc: 'Left a stack: new items are put on the top, and items are taken from the top. Right a queue: new items come in at the end, and the first one goes out at the front.',
        caption: 'Stack: the last one in is out first. Queue: the first one in is out first.',
        svg: `${T(80, 20, 'stack', 'd-bold d-mid')}${B(30, 66, 100, 36, 'f-yellow', '3')}${B(30, 106, 100, 36, 'f-grey', '2')}${B(30, 146, 100, 36, 'f-grey', '1')}${A('M60 34 V60')}${A('M100 60 V34')}${T(42, 52, 'in', 'd-dim d-small d-mid')}${T(122, 52, 'out', 'd-dim d-small d-mid')}${T(268, 20, 'queue', 'd-bold d-mid')}${B(200, 88, 40, 44, 'f-yellow', '1')}${B(246, 88, 40, 44, 'f-grey', '2')}${B(292, 88, 40, 44, 'f-grey', '3')}${A('M196 110 H172')}${A('M358 110 H337')}${T(184, 150, 'out', 'd-dim d-small d-mid')}${T(344, 150, 'in', 'd-dim d-small d-mid')}`
      }
    ],
    demos: [
      {
        title: 'How the steps grow',
        intro: 'Choose the number of items and compare the classes.',
        markup: `<div class="demo-controls"><label>Items (n) <select class="gr-n"><option>10</option><option selected>1000</option><option>100000</option><option>1000000</option></select></label></div><div class="demo-stage"><div class="gr-l"></div></div><p class="demo-readout gr-r" aria-live="polite"></p>`,
        css: '.gr-l div{display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-bottom:1px solid var(--line)}',
        js(root, G) {
          const $ = s => root.querySelector(s), f = new Intl.NumberFormat('en-GB');
          function draw() {
            const n = +$('.gr-n').value, lg = Math.ceil(Math.log2(n));
            $('.gr-l').replaceChildren(...[['O(1), read list[5]', 1], ['O(log n), binary search', lg], ['O(n), one loop', n], ['O(n log n), sorting', n * lg], ['O(n²), loop in a loop', n * n]].map(([a, b]) => { const d = document.createElement('div'), x = document.createElement('span'), y = document.createElement('b'); x.textContent = a; y.textContent = f.format(b); d.append(x, y); return d; }));
            const s = n * n / 1e8; G.put($('.gr-r'), 'With 100 million steps per second, the loop in a loop takes ' + (s < 1 ? 'less than a second.' : s < 120 ? 'about ' + Math.round(s) + ' seconds.' : 'about ' + f.format(Math.round(s / 3600 * 10) / 10) + ' hours.'));
          }
          $('.gr-n').addEventListener('change', draw); draw();
        },
        read: 'Look at the second and the last row. From 10 to a million items, binary search grows from 4 to 20 steps, and the loop in a loop from 100 to a million millions.'
      }
    ],
    prereqs: [['js-basics', 'loops and functions'], ['js-objects-arrays', 'arrays and their methods']],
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
      ['ECMAScript: Array.prototype.shift', 'https://tc39.es/ecma262/multipage/indexed-collections.html#sec-array.prototype.shift'],
      ['MDN: Map', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'],
      ['MDN: Keyed collections', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Keyed_collections']
    ],
    portal: {
      good: ['Big-O says how work or memory grows with the input. Spot hidden loops such as includes or find inside filter or map, and spread inside reduce.', 'Build a Set or Map once and look up there, which costs some memory. Measure with real sizes, and leave small lists alone.'],
      code: { lang: 'js', tags: ['algorithms', 'big-o', 'map', 'set'], src: 'const sold = new Set(soldIds); // once\nconst left = products.filter(p => !sold.has(p.id));\nconst byId = new Map(users.map(u => [u.id, u]));' }
    }
  });
})();
