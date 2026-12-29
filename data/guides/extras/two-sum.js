(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('two-sum', {
    schema: 3,
    id: 'two-sum',
    track: 'extras',
    order: 1,
    level: 'Easy',
    title: 'Two Sum, and what a hash map buys you',
    concepts: ['algorithms', 'hash map', 'big o', 'javascript', 'arrays'],
    verified: '2026-12-29',
    goal: 'After this guide you can solve the best-known interview exercise in two ways, and explain why the second one is so much faster.',
    ask: ['Given a list of prices and a total, find the **positions** of two items that add up to it.', 'How many pairs does the simple solution check, and what does that do with a **long** list?', 'How does a **`Map`** find the answer in one pass, and why do you look up **before** you store?', 'What changes for duplicates, a **sorted** list, **all** pairs, or three items?'],
    plain: 'You have a list of numbers and a target. Which two numbers together give the target?',
    start: {
      know: 'You know loops, arrays and a little about `O(n)` and `O(n²)`.',
      need: 'Take a piece of paper. Solve the example `[4, 7, 1, 9]` with the target 10 by hand first. Watch **how** you search. That is already the second solution.'
    },
    words: [
      ['Index', 'The position in the list. It begins at 0.'], ['Target', 'The sum that you are looking for.'], ['Partner', 'The number that is still missing: target minus the current number.'], ['Brute force', 'Trying every possibility.'], ['Map', 'A collection in which you find a value by its key at once.'], ['O(n²)', 'Twice as many numbers, four times as much work.'], ['O(n)', 'Twice as many numbers, twice as much work.'], ['Two pointers', 'One finger at each end of a sorted list.'],
      ['Hash function', 'Calculates from a key in which drawer the entry lies.'],
      ['Collision', 'Two keys land in the same drawer.']
    ],
    big: [
      'An example: the list `[4, 7, 1, 9]` and the target 10. The answer is `[2, 3]`, because at position 2 there is 1, at position 3 there is 9, and 1 + 9 = 10.',
      'There are two ways to get there:',
      { figure: 'ways' },
      { table: { title: 'Comparing', head: ['', 'Try everything', 'With a Map'], rows: [['Idea', 'Each number with each other one', 'Has the partner already been there?'], ['Work', '`O(n²)`', '`O(n)`'], ['Memory', 'Nearly none', 'Up to n entries'], ['100,000 numbers', '5 billion pairs', '100,000 steps']] } }
    ],
    lesson: [
      {
        title: 'First ask',
        body: [
          'In an interview, do not begin with the code. Four short questions show that you think:',
          { ordered: ['Do you want the **positions** or the numbers themselves?', 'Is there always an answer? What should come if there is none?', 'May I use the same number twice? (Usually: not the same **position** twice.)', 'Is the list sorted?'] },
          { word: ['Index', 'Here we give back two positions, and `null` if there is no pair.'] },
          { word: ['Target', 'The wished sum.'] },
          { think: { q: 'The list is `[5, 3]` and the target 10. Is `[0, 0]` right, because 5 + 5 = 10?', a: 'No. The 5 is there only once. You may not use the same position twice. With `[5, 5]`, the answer is `[0, 1]`.' } }
        ]
      },
      {
        title: 'Trying everything',
        body: [
          { word: ['Brute force', 'Always name this solution first. It is right, and you have something to compare with.'] },
          { lines: { lang: 'js', rows: [
            ['function twoSum(nums, target) {', 'The list and the target.'],
            ['  for (let i = 0; i < nums.length; i++) {', 'The first number.'],
            ['    for (let j = i + 1; j < nums.length; j++) {', 'The second one, always to the right of the first one. So no pair comes twice.'],
            ['      if (nums[i] + nums[j] === target) return [i, j];', 'Found!'],
            ['    }', 'The end of the inner loop. All partners for this `i` were tried.'],
            ['  }', 'The end of the outer loop. All pairs were tried.'],
            ['  return null;', 'All pairs tried, nothing found.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'brute', title: 'Try it', task: 'How many pairs are checked? Make the list twice as long, and compare the number.', js: "function twoSum(nums, target) {\n  let checked = 0;\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      checked++;\n      if (nums[i] + nums[j] === target) return { answer: [i, j], checked };\n    }\n  }\n  return { answer: null, checked };\n}\n\nconsole.log(twoSum([4, 7, 1, 9], 10));\nconsole.log(twoSum([4, 7, 1, 9], 99));" } },
          { word: ['O(n²)', 'With n numbers there are about n · n / 2 pairs. Ten times as many numbers mean a hundred times as much work.'] },
          { think: { q: 'Why does `j` begin at `i + 1` and not at 0?', a: 'At `j = i` we would use the same number twice. And the pairs with a smaller `j` have already been checked.' } }
        ]
      },
      {
        title: 'The better question',
        body: [
          'Look at the number 9 with the target 10. You do not need to try all others. You know exactly what you need: **1**.',
          { word: ['Partner', '`target - nums[i]`. For 9 it is 1, for 4 it is 6.'] },
          'So the question changes. No longer "which number fits?" but "**have I already seen the 1, and where?**". For this you need a memory that answers at once.',
          { word: ['Map', '`seen.has(1)` answers at once, no matter how many entries are in it. An array with `includes` would have to search from the beginning each time.'] },
          { stepper: 'run' },
          { think: { q: 'What do we store in the Map: position → number, or number → position?', a: 'Number → position. We ask for the number and want to have the position.' } }
        ]
      },
      {
        title: 'How can a Map answer at once?',
        body: [
          '"The Map knows at once whether the 1 is there." How is this possible, with 100,000 entries? If you can explain this, you understand half of all interview tasks.',
          'Imagine a cupboard with numbered drawers. To put something away, a small calculation says **which drawer**. To find it again, do the same calculation, and open exactly this one drawer. You never look through the others.',
          { word: ['Hash function', 'The small calculation. It turns a key into a number. The same key always gives the same number.'] },
          { word: ['Collision', 'Two different keys can land in the same drawer. Then a short list lies in it, and one looks through these few.'] },
          { play: { id: 'hash', title: 'Try it: a small Map of your own', task: 'Use only 1 drawer. How many looks are necessary now, and what does this remind you of?', js: "function createTable(size) {\n  const drawers = Array.from({ length: size }, () => []);\n  let looks = 0;\n  const drawerOf = key => drawers[Math.abs(key * 31 + 7) % size];     // the calculation\n  return {\n    set(key, value) { drawerOf(key).push([key, value]); },\n    has(key) { return drawerOf(key).some(([k]) => { looks++; return k === key; }); },\n    looks: () => looks,\n  };\n}\nconst table = createTable(1000);\nfor (let i = 0; i < 1000; i++) table.set(i, 'value ' + i);\nconsole.log('is 777 there?', table.has(777), '| looks:', table.looks());\nconsole.log('is 5000 there?', table.has(5000), '| looks:', table.looks());" } },
          'If the cupboard becomes too full, there are many collisions, and it becomes slow. So the engine takes a cupboard twice as large in time and sorts everything in again. This costs something now and then, but divided over all entries it is very little.',
          'That is why one says: a Map needs `O(1)` **on average**. In the worst case, if everything landed in one drawer, it would be `O(n)`.',
          { think: { q: 'Why is searching in an array with `includes` so much slower?', a: 'An array has no calculation that says where a value lies. It must be looked through from the beginning, on average half of it.' } }
        ]
      },
      {
        title: 'The solution with a Map',
        body: [
          { lines: { lang: 'js', rows: [
            ['function twoSum(nums, target) {', 'The same input.'],
            ['  const seen = new Map();', 'The memory: number → position. Empty at the beginning.'],
            ['  for (let i = 0; i < nums.length; i++) {', 'Go through the list **once**.'],
            ['    const partner = target - nums[i];', 'Which number do I need?'],
            ['    if (seen.has(partner)) return [seen.get(partner), i];', 'Already seen? Then finished.'],
            ['    seen.set(nums[i], i);', 'Otherwise: remember this number for later.'],
            ['  }', 'The end of the loop. Every number was looked at once.'],
            ['  return null;', 'No pair.'],
            ['}', 'The end.']
          ] } },
          { word: ['O(n)', 'Each number is looked at once, and each question to the Map takes about the same short time.'] },
          { play: { id: 'map', title: 'Try it', task: 'Run it. Then write the function yourself, without looking.', js: "function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const partner = target - nums[i];\n    if (seen.has(partner)) return [seen.get(partner), i];\n    seen.set(nums[i], i);\n  }\n  return null;\n}\n\nconsole.log(twoSum([4, 7, 1, 9], 10));\nconsole.log(twoSum([5, 5], 10));\nconsole.log(twoSum([5, 3], 10));\nconsole.log(twoSum([], 10));" } },
          { think: { q: 'What do you pay for the speed?', a: 'Memory. In the worst case, all numbers are in the Map. Say this: "I exchange memory for time."' } }
        ]
      },
      {
        title: 'First look, then store',
        body: [
          'The order of the two lines is important. Take `[5, 3]` with the target 10:',
          { table: { title: 'The order', head: ['', 'First store', 'First look'], rows: [['At the 5', 'The 5 is in the Map', 'The Map is empty'], ['Partner is 5', 'Found: itself!', 'Not found'], ['Result', '`[0, 0]`, **wrong**', '`null`, right']] } },
          'If you look first, only numbers from **before** can be in the Map. So a number can never find itself.',
          'A second typical mistake: `if (seen.get(partner))`. At position 0, `get` returns 0, and 0 counts as false. So use `has`.',
          { play: { id: 'zero', title: 'Try it: the mistake with 0', task: 'The pair is at positions 0 and 1, but nothing is found. Repair the line.', js: "function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const partner = target - nums[i];\n    if (seen.get(partner)) return [seen.get(partner), i];\n    seen.set(nums[i], i);\n  }\n  return null;\n}\n\nconsole.log(twoSum([4, 6, 1], 10));", solution: "function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const partner = target - nums[i];\n    if (seen.has(partner)) return [seen.get(partner), i];\n    seen.set(nums[i], i);\n  }\n  return null;\n}\n\nconsole.log(twoSum([4, 6, 1], 10));" } },
          { think: { q: 'Does it also work with negative numbers?', a: 'Yes. With the target 3 and the number 5, the partner is -2. The Map can store it like any other number.' } }
        ]
      },
      {
        title: 'Test it before you say "finished"',
        body: [
          'Say in the interview: "Now I go through a few cases." This is worth many points. Which cases? Not ten normal ones, but one of each **kind**:',
          { table: { title: 'Kinds of cases', head: ['Kind', 'Example', 'What does it check?'], rows: [
            ['normal', '`[4, 7, 1, 9]`, 10', 'does it work at all?'],
            ['first position', '`[1, 9, 5]`, 10', 'the trap with 0'],
            ['the same number twice', '`[5, 5]`, 10', 'may be found: two positions'],
            ['the same position twice', '`[5, 3]`, 10', 'must **not** be found'],
            ['no pair', '`[1, 2]`, 100', '`null`'],
            ['empty', '`[]`, 5', 'no crash'],
            ['negative', '`[-3, 8]`, 5', 'subtraction with minus']
          ] } },
          { play: { id: 'cases', title: 'Try it: all at once', task: 'Turn round the lines "look" and "store". Which case catches the mistake?', js: "function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const partner = target - nums[i];\n    if (seen.has(partner)) return [seen.get(partner), i];   // look\n    seen.set(nums[i], i);                                   // store\n  }\n  return null;\n}\nconst cases = [\n  [[4, 7, 1, 9], 10, [2, 3]], [[1, 9, 5], 10, [0, 1]], [[5, 5], 10, [0, 1]],\n  [[5, 3], 10, null], [[1, 2], 100, null], [[], 5, null], [[-3, 8], 5, [0, 1]],\n];\nfor (const [nums, target, wanted] of cases) {\n  const got = twoSum(nums, target);\n  console.log(JSON.stringify(got) === JSON.stringify(wanted) ? 'ok   ' : 'WRONG', nums, target, '->', got);\n}" } },
          { think: { q: 'Why do we compare with `JSON.stringify` here?', a: 'Two arrays with the same content are different objects, so `===` would always be false. For small test values, comparing the text is good enough.' } }
        ]
      },
      {
        title: 'When the list is sorted',
        body: [
          { word: ['Two pointers', 'With a sorted list you do not even need the Map.'] },
          { figure: 'pointers' },
          { lines: { lang: 'js', rows: [
            ['let left = 0, right = nums.length - 1;', 'One finger at the beginning, one at the end.'],
            ['while (left < right) {', 'Until they meet:'],
            ['  const sum = nums[left] + nums[right];', 'Add both.'],
            ['  if (sum === target) return [left, right];', 'Found.'],
            ['  if (sum < target) left++;', 'Too small: the left one must get larger.'],
            ['  else right--;', 'Too large: the right one must get smaller.'],
            ['}', 'The end.']
          ] } },
          { demo: 0 },
          { think: { q: 'The list is not sorted. Should you sort it first?', a: 'Sorting takes `O(n log n)`, so longer than the solution with the Map, and it destroys the original positions. It is only worth it if memory is short, or if you need all pairs.' } }
        ]
      }
    ],
    deeper: [
      { title: 'All pairs', body: [
        'If all pairs are wanted, do not return but collect. If a number is there several times, the Map must store a list of positions for it. Ask whether equal pairs count once or several times.'
      ] },
      { title: 'Three numbers', body: [
        'Sort the list. Take each number as the first one, and search for the other two with two pointers. This is `O(n²)`, which is good for this task.'
      ] },
      { title: 'Prices with decimals', body: [
        '`0.1 + 0.2` is not exactly `0.3`. So the comparison fails. Calculate in the smallest unit: 10 and 20 paise.'
      ] },
      { title: 'Map or object?', body: [
        'An object turns all keys into text, so `1` and `"1"` would be the same. A `Map` keeps numbers as numbers and is made for this.'
      ] }
    ],
    walk: [
      'What a good answer in an interview looks like, from the beginning to the end:',
      { ordered: ['**Ask:** positions or numbers? What if there is no pair?', '**Say the simple solution:** "I could try all pairs, that is O(n²)."', '**Improve:** "For each number I know what I need. If I remember what I have seen, one pass is enough."', '**Write** the seven lines.', '**Go through an example** aloud, step by step.', '**Name the price:** "O(n) time and O(n) memory."', '**Special cases:** empty list, the same number twice, no pair.'] },
      { code: { label: 'two-sum.js', lang: 'js', src: "function twoSum(nums, target) {\n  const seen = new Map(); // number -> position\n\n  for (let i = 0; i < nums.length; i++) {\n    const partner = target - nums[i];\n    if (seen.has(partner)) return [seen.get(partner), i];\n    seen.set(nums[i], i);\n  }\n  return null;\n}", notes: [
        '**One loop.** No second one hidden inside, such as `indexOf` or `includes`.',
        '**`has` before `set`**: so no number finds itself.',
        '**The comment** says what is key and what is value. This helps you and the interviewer.'
      ] } }
    ],
    mistakes: [
      { wrong: 'Writing code before asking questions.', right: 'First find out: positions or values, no pair, duplicates.' },
      { wrong: '`nums.includes(partner)` in the loop.', right: 'This is a hidden second loop, so again `O(n²)`. Use a `Map`.' },
      { wrong: 'First `set`, then `has`.', right: 'A number can then find itself. First look, then store.' },
      { wrong: '`if (seen.get(partner))`', right: 'Position 0 counts as false. Use `has`.' },
      { wrong: 'Sorting the list although positions are wanted.', right: 'After sorting, the positions are different.' }
    ],
    say: [
      'The simple solution tries every pair and needs O of n squared. But for each number I already know which one I need: the target minus this number. So I only have to know whether I have already seen it.',
      'I go through the list once and remember each number with its position in a Map. For each number I first look for the partner, and only then store it. So a number never finds itself.',
      'This is O of n in time and O of n in memory. If the list is sorted, I use two pointers from both ends and need no extra memory.'
    ],
    follow: [
      ['Is a Map really O(1)?', 'On average, yes. In theory many keys can fall into the same place, but for normal numbers this does not matter.'],
      ['What if the list does not fit into the memory?', 'Then I sort it on the disk and use two pointers, or divide it into parts.'],
      ['The list stays the same, and there are many targets. What do you change?', 'I build the Map once for all numbers, and then answer each question. I must check that the partner is not the same position.'],
      ['Where do you need this in frontend?', 'The idea "remember what you have seen" is everywhere: finding duplicates, joining two lists by id, grouping.'],
      ['Why does a Map find a key in one step?', 'A hash function calculates from the key in which drawer the entry lies. Only this drawer is opened. With collisions there are a few entries in it, so it is O(1) on average.']
    ],
    quiz: [
      ['Target 12, current number 5. Which partner do you look for?', '7.'],
      ['How often does the solution with the Map go through the list?', 'Once.'],
      ['What is the key in the Map, and what is the value?', 'The number is the key, the position is the value.'],
      ['Why `has` and not `get`?', '`get` can return position 0, and this counts as false.'],
      ['What do you use with a sorted list?', 'Two pointers.'],
      ['What do you pay for `O(n)` time?', '`O(n)` memory.'],
      ['Which input finds the mistake "first store, then look"?', '`[5, 3]` with the target 10. The 5 would find itself.']
    ],
    takeaways: [
      'Ask first, then name the simple solution.',
      'Turn the question round: "Which number do I need?"',
      'A `Map` answers "have I seen it?" at once.',
      'First look, then store.',
      'Sorted list: two pointers, no extra memory.'
    ],
    figures: [
      {
        id: 'ways', viewBox: '0 0 360 190', title: 'All pairs, or one pass',
        desc: 'Left: four numbers with six lines between them. Right: four numbers and one arrow that goes past them once, with a Map as memory.',
        caption: 'Left every number meets every other one. Right each is looked at once.',
        svg: `${T(86, 18, 'try everything', 'd-bold d-mid')}<path class="d-line" d="M40 60 H132 M40 60 V140 M132 60 V140 M40 140 H132 M40 60 L132 140 M132 60 L40 140"/>${[[40, 60, 4], [132, 60, 7], [40, 140, 1], [132, 140, 9]].map(([x, y, n]) => `<circle class="f-blue" cx="${x}" cy="${y}" r="19"/>` + T(x, y + 5, String(n), 'd-bold d-mid')).join('')}${T(274, 18, 'with a Map', 'd-bold d-mid')}${[4, 7, 1, 9].map((n, i) => `<circle class="f-green" cx="${214 + i * 40}" cy="60" r="17"/>` + T(214 + i * 40, 65, String(n), 'd-bold d-mid')).join('')}${A('M200 90 H350')}${B(204, 116, 140, 46, 'f-yellow', 'Map', 'already seen')}`
      },
      {
        id: 'pointers', viewBox: '0 0 360 160', title: 'Two pointers in a sorted list',
        desc: 'The list 1, 4, 7, 9 with the target 11. The left pointer is at 1, the right one at 9. 1 plus 9 is 10, too small, so the left pointer moves on.',
        caption: '1 + 9 = 10 is too small for 11. So the left one moves on: 4 + 9 = 13 is too large, 4 + 7 = 11 fits.',
        svg: `${[1, 4, 7, 9].map((n, i) => B(26 + i * 80, 40, 68, 50, i === 0 || i === 3 ? 'f-yellow' : 'f-grey', String(n))).join('')}${T(60, 26, 'left', 'd-text d-mid')}${T(300, 26, 'right', 'd-text d-mid')}${A('M60 112 H132')}${T(210, 118, 'too small: left++', 'd-text d-mid')}${T(180, 148, 'target 11', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'run', viewBox: '0 0 360 160', title: 'The list 4, 7, 1, 9 with the target 10',
        desc: 'Step by step: 4 needs 6, 7 needs 3, 1 needs 9, 9 needs 1 and finds it at position 2.',
        svg: frames([[4, 6, '{ }'], [7, 3, '4→0'], [1, 9, '4→0, 7→1'], [9, 1, '4→0, 7→1, 1→2']].map(([n, p, m], i) => [
          i < 3 ? `The number ${n} needs ${p}. It is not in the Map. Remember ${n}.` : 'The number 9 needs 1. It is in the Map, at position 2. The answer is [2, 3].',
          [4, 7, 1, 9].map((v, k) => B(26 + k * 80, 8, 68, 44, k === i ? 'f-yellow' : 'f-grey', String(v))).join('') + B(26, 88, 100, 50, i === 3 ? 'f-green' : 'f-blue', 'needs ' + p) + B(144, 88, 200, 50, 'f-purple', 'Map', m)
        ]))
      }
    ],
    demos: [
      {
        title: 'How much work is it?',
        intro: 'Choose the length of the list. No pair fits, so both must go to the end.',
        markup: `<div class="demo-controls"><label>Numbers <select class="ts-n"><option>10</option><option>100</option><option>1000</option><option>10000</option></select></label><button type="button" class="ts-g">Measure</button></div><div class="demo-stage"><p>Try everything: <b class="ts-a"></b></p><p>With a Map: <b class="ts-b"></b></p></div><p class="demo-readout ts-r" aria-live="polite">Press Measure.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          $('.ts-g').addEventListener('click', () => {
            const n = +$('.ts-n').value, l = Array.from({ length: n }, (_, i) => i * 2); let c = 0, d = 0, t = performance.now();
            for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { c++; if (l[i] + l[j] === -1) return; } const a = performance.now() - t; t = performance.now(); const s = new Map();
            for (let i = 0; i < n; i++) { d++; if (s.has(-1 - l[i])) return; s.set(l[i], i); } const b = performance.now() - t;
            $('.ts-a').textContent = c.toLocaleString('en') + ' pairs, ' + a.toFixed(1) + ' ms'; $('.ts-b').textContent = d.toLocaleString('en') + ' steps, ' + b.toFixed(1) + ' ms';
            G.put($('.ts-r'), 'The first way needs ' + Math.round(c / d).toLocaleString('en') + ' times as many steps.');
          });
        },
        read: 'Go from 1000 to 10000. The steps with the Map become 10 times as many, those without become 100 times as many.'
      }
    ],
    prereqs: [['big-o-basics', 'how work grows, and what a `Map` is for'], ['js-objects-arrays', 'arrays and positions']],
    related: ['big-o-basics', 'js-objects-arrays', 'lodash-style-helpers', 'lru-cache', 'memoize'],
    staff: [
      'State the trade: memory for time, and when it is worth it.',
      'Check the fast solution against the simple one on random input.',
      'Extend to three items with sorting and two pointers.',
      'Ask how large the data can get and where it lives.'
    ],
    sources: [
      ['MDN: Map', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'],
      ['ECMAScript: Keyed collections', 'https://tc39.es/ecma262/multipage/keyed-collections.html'],
      ['MDN: Object.prototype.__proto__', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/proto'],
      ['MDN: Equality comparisons and sameness', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness'],
      ['MDN: Number', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number'],
      ['MDN: Array.prototype.sort()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort']
    ],
    portal: {
      good: ['Ask first, give the `O(n²)` version, then one pass with a `Map` from number to position: look up `target - n`, then store.', 'Never use one position twice, test with `has`, use two pointers when sorted, and whole paise for money.'],
      code: { lang: 'js', tags: ['algorithms', 'hash map'], src: 'const seen = new Map();\nfor (let i = 0; i < nums.length; i++) {\n  const partner = target - nums[i];\n  if (seen.has(partner)) return [seen.get(partner), i];\n  seen.set(nums[i], i);\n}\nreturn null;' }
    }
  });
})();
