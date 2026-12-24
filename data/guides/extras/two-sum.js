(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const books = [['Atlas', 350], ['Birds', 725], ['Cooking', 200], ['Drawing', 900], ['Elephants', 475], ['Fables', 650]];
  // A row of the six books; colour(i) picks the fill of each box.
  const shelf = (y, colour) => books.map(([n, p], i) => `${B(12 + i * 118, y, 106, 56, colour(i), [n, S], [String(p), M])}${T(65 + i * 118, y + 72, 'position ' + i, S + ' d-mid')}`).join('');
  // One stepper frame: the shelf, the question for the current book, and the Map.
  const fr = (at, hit, head, map, note, k = 'd-dim') => `${T(360, 20, head, 'd-mono d-mid')}${shelf(32, i => i === at ? 'f-yellow' : i === hit ? 'f-green' : i < at ? 'f-blue' : 'f-grey')}
    ${T(12, 146, 'Map: price → position', 'd-bold')}${B(12, 156, 696, 34, 'f-none', [map, M])}${T(360, 214, note, k + ' d-mid')}`;

  registerGuide('two-sum', {
    schema: 2,
    id: 'two-sum', track: 'extras', order: 1, level: 'Easy',
    title: 'Two Sum, and what a hash map buys you',
    concepts: ['algorithms', 'hash map', 'big o', 'javascript', 'arrays'],
    verified: '2026-12-24',
    goal: 'A customer at a charity bookshop has a book token worth £12.00 and wants two books that cost exactly that together, because the shop gives no change. By the end of this guide you will be able to ask the right questions first, solve it by trying every pair, then solve it in one pass with a `Map`, avoid the traps of pairing a book with itself and of prices in pounds, and say honestly what the faster version costs and when it is not faster.',
    question: ['Two Sum, and what a hash map buys you.'],
    ask: [
      'Given a list of prices and a total, find the **positions** of two items that add up to it.',
      'How many pairs does the simple solution check, and what does that do with a **long** list?',
      'How does a **`Map`** find the answer in one pass, and why do you look up **before** you store?',
      'What changes for duplicates, a **sorted** list, **all** pairs, or three items?'
    ],
    plain: 'There is a list of numbers and one number to reach. Which two entries of the list add up to it? Can you find them without trying every pair, and what do you give up for that?',
    expects: [
      'That you **ask** what exactly is wanted before you write code.',
      'That you start with a **working** simple answer and state its cost.',
      'That you can explain the `Map` solution as **remembering what you have seen**.',
      'That you handle duplicates and never use **one item twice**.',
      'That you name the price of speed, **memory**, and know when it is not worth it.'
    ],
    words: [
      ['Array', 'An ordered list in JavaScript. Each entry has a position, counted from 0. The position is also called the index.'],
      ['Target', 'The total we want to reach. Here it is the value of the book token.'],
      ['Complement', 'The number that is missing: target minus the current number. The code calls it `need`.'],
      ['Brute force', 'Trying every possibility. Simple to write and to check, often slow for long lists.'],
      ['`Map`', 'A collection of pairs: you store a value under a key, and get it back quickly with the key.'],
      ['Hash map', 'The general name for such a structure. It works out from the key where to look, instead of searching one by one.'],
      ['One pass', 'Going through the list once, from start to end.'],
      ['Big O', 'A short way to say how the work grows when the input grows. See the guide `big-o-basics`.'],
      ['`O(n²)`', 'Ten times the items means about a hundred times the work.'],
      ['`O(n)`', 'Ten times the items means about ten times the work.'],
      ['Space complexity', 'How much extra memory a method needs, apart from the input.'],
      ['Two pointers', 'Two positions that move through a list, here one from each end.'],
      ['Floating point', 'The way JavaScript stores numbers with decimals. Many of them are stored only roughly.'],
      ['Edge case', 'An unusual input that a first solution often gets wrong, such as an empty list or two equal prices.']
    ],
    prereqs: [['big-o-basics', 'how work grows, and what a `Map` is for'], ['js-objects-arrays', 'arrays, objects and their positions and keys']],
    analogy: {
      title: 'the slips of paper at the till',
      paras: [
        'Hana volunteers at the bookshop. A customer holds a £12.00 token. One way to help is to pick up the first book and compare it with each of the others, then pick up the second and compare it with each one after it, and so on. It works. With a whole wall of books it takes all afternoon.',
        'The other way uses a notepad. Hana walks along the shelf once. At each book she works out what its partner would have to cost, and looks on the pad: "Have I seen that price?" If yes, she is done. If not, she writes down this price and where the book stands. She never walks back. The pad is the `Map`, and the paper it needs is the price of the speed.'
      ]
    },
    figures: [
      {
        id: 'shelf', viewBox: '0 0 720 170', title: 'The shelf and the token',
        desc: 'Six books in a row with prices in pence: Atlas 350, Birds 725, Cooking 200, Drawing 900, Elephants 475, Fables 650, at positions 0 to 5. Birds and Elephants are marked: 725 plus 475 is 1200, the value of the token.',
        caption: 'The answer is the two **positions**, 1 and 4, not the two prices.',
        svg: `${T(360, 24, 'token: 1200 pence (£12.00)', 'd-title d-mid')}${shelf(44, i => i === 1 || i === 4 ? 'f-green' : 'f-grey')}${T(360, 156, '725 + 475 = 1200, so the answer is [1, 4]', 'd-good d-mid')}`
      },
      {
        id: 'pairs', viewBox: '0 0 720 282', title: 'Every pair, once each',
        desc: 'A triangular table of the pairs of six books, rows for the first position i and columns for the second position j, which is always larger. There are 15 pairs, numbered in the order they are tried. The eighth, positions 1 and 4, is the answer and is marked.',
        caption: 'Six books make **15** pairs. The loop finds ours at pair number **8**.',
        svg: (() => { let n = 0, out = ''; for (let j = 1; j < 6; j++) out += T(178 + j * 64, 30, 'j = ' + j, 'd-dim d-mid'); for (let i = 0; i < 5; i++) { out += T(150, 64 + i * 42, 'i = ' + i, 'd-dim d-mid'); for (let j = i + 1; j < 6; j++) { n++; out += B(150 + j * 64, 40 + i * 42, 56, 34, n === 8 ? 'f-green' : n < 8 ? 'f-blue' : 'f-grey', [String(n), M]); } } return out + T(150, 270, 'blue: tried and wrong', S) + T(340, 270, 'green: the answer', 'd-good d-small') + T(500, 270, 'grey: never tried', S); })()
      },
      {
        id: 'order', viewBox: '0 0 720 222', title: 'Look first, then store',
        desc: 'The same single book of 600 pence and a token of 1200. On the left the code looks before storing: the Map is empty, nothing is found, then 600 is stored. On the right the code stores first: it then finds the 600 it has just written and wrongly answers with position 0 twice.',
        caption: 'If you store first, one book can pair with **itself**.',
        svg: `${T(180, 24, 'look, then store', 'd-title d-mid')}${T(540, 24, 'store, then look', 'd-title d-mid')}${L('M360 10 V212')}
          ${B(50, 44, 260, 40, 'f-grey', ['1. is 600 in the Map? no', 'd-text'])}${A('M180 86 V112')}${B(50, 118, 260, 40, 'f-blue', ['2. store 600 → 0', M])}${T(180, 190, 'no partner: correct', 'd-good d-mid')}
          ${B(410, 44, 260, 40, 'f-blue', ['1. store 600 → 0', M])}${A('M540 86 V112')}${B(410, 118, 260, 40, 'f-red', ['2. is 600 in the Map? yes', 'd-text'])}${T(540, 190, '[0, 0]: one book, bought twice', 'd-bad d-mid')}`
      },
      {
        id: 'pointers', viewBox: '0 0 720 242', title: 'Closing in from both ends',
        desc: 'The six prices sorted: 200, 350, 475, 650, 725, 900. Four tries. 200 plus 900 is 1100, too small, so the low end moves up. 350 plus 900 is 1250, too big, so the high end moves down. 350 plus 725 is 1075, too small. 475 plus 725 is 1200, found.',
        caption: 'Each try throws away **one book for good**, so there are never more than five tries for six books.',
        svg: [[0, 5, '1100: too small', 'd-warn'], [1, 5, '1250: too big', 'd-warn'], [1, 4, '1075: too small', 'd-warn'], [2, 4, '1200: found', 'd-good']].map(([lo, hi, t, k], r) => `${T(12, 40 + r * 54, 'try ' + (r + 1), 'd-dim')}${[200, 350, 475, 650, 725, 900].map((p, i) => B(90 + i * 74, 18 + r * 54, 64, 34, i === lo || i === hi ? (r === 3 ? 'f-green' : 'f-yellow') : i < lo || i > hi ? 'f-none d-dash' : 'f-grey', [String(p), M])).join('')}${T(548, 40 + r * 54, t, k)}`).join('') + T(360, 234, 'dashed: ruled out, never looked at again', S + ' d-mid')
      },
      {
        id: 'cost', viewBox: '0 0 720 252', title: 'Faster for long lists, slower for short ones',
        desc: 'Two bar charts, each with its own scale. With 100,000 prices and no pair, every pair takes 1,619 milliseconds and the Map version 4.7 milliseconds. With six books, every pair takes about 6 nanoseconds per call and the Map version about 34. Measured with Node 26.15.1 on an Apple M5.',
        caption: 'For **100,000** prices the `Map` wins by far. For **six books** the plain loops are about five times quicker.',
        svg: `${T(14, 26, '100,000 prices, no pair fits', 'd-bold')}${[['every pair', 1619, '1,619 ms', 'f-red'], ['Map', 4.7, '4.7 ms', 'f-green']].map(([a, v, t, c], i) => `${T(14, 58 + i * 34, a)}<rect class="${c}" x="130" y="${40 + i * 34}" width="${(v / 1619 * 480).toFixed(1)}" height="24" rx="2"/>${T(138 + v / 1619 * 480, 57 + i * 34, t, M)}`).join('')}
          ${T(14, 142, '6 books, one call', 'd-bold')}${[['every pair', 6.4, 'about 6 ns', 'f-green'], ['Map', 34, 'about 34 ns', 'f-orange']].map(([a, v, t, c], i) => `${T(14, 174 + i * 34, a)}<rect class="${c}" x="130" y="${156 + i * 34}" width="${(v / 34 * 480).toFixed(1)}" height="24" rx="2"/>${T(138 + v / 34 * 480, 173 + i * 34, t, M)}`).join('')}${T(360, 244, 'Node 26.15.1 on an Apple M5; each chart has its own scale', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'pass', viewBox: '0 0 720 226', title: 'One pass along the shelf',
      desc: 'Seven frames with the six books and the Map. The Map starts empty. For Atlas, Birds, Cooking and Drawing the needed partner price is not yet in the Map, so each price is stored with its position. At Elephants the needed price, 725, is found at position 1, and the answer is positions 1 and 4. Fables is never looked at.',
      svg: `<g class="step-frame" data-caption="Step 1: Hana stands at the start of the shelf with an empty pad. The token is 1200 pence. The Map holds nothing yet.">${fr(-1, -1, 'token = 1200', '(empty)', 'remember each price and where it stands')}</g>
        <g class="step-frame" data-caption="Step 2: Atlas costs 350, so its partner would cost 850. The Map has no 850. Only now does she write down 350, position 0.">${fr(0, -1, 'need = 1200 − 350 = 850', '350 → 0', 'not found, so store 350')}</g>
        <g class="step-frame" data-caption="Step 3: Birds costs 725 and needs a partner of 475. That price has not been seen yet, although it is further along the shelf. She stores 725.">${fr(1, -1, 'need = 1200 − 725 = 475', '350 → 0,  725 → 1', 'not seen yet, so store 725')}</g>
        <g class="step-frame" data-caption="Step 4: Cooking costs 200 and needs 1000. Nothing on the pad says 1000. She stores 200.">${fr(2, -1, 'need = 1200 − 200 = 1000', '350 → 0,  725 → 1,  200 → 2', 'not found, so store 200')}</g>
        <g class="step-frame" data-caption="Step 5: Drawing costs 900 and needs 300. No book at 300 has passed. She stores 900.">${fr(3, -1, 'need = 1200 − 900 = 300', '350 → 0,  725 → 1,  200 → 2,  900 → 3', 'not found, so store 900')}</g>
        <g class="step-frame" data-caption="Step 6: Elephants costs 475 and needs 725. The pad has 725, written at position 1. The partner was found looking backwards.">${fr(4, 1, 'need = 1200 − 475 = 725', '350 → 0,  725 → 1,  200 → 2,  900 → 3', 'found: 725 is at position 1', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the function returns [1, 4] at once. Five books were visited, and Fables was never looked at. Every pair would have needed 8 sums for the same answer.">${fr(4, 1, 'return [1, 4]', '350 → 0,  725 → 1,  200 → 2,  900 → 3', '5 look-ups instead of 8 pair sums', 'd-good')}</g>`
    }],
    bigPicture: [
      'Two Sum is a warm-up question, and a good one. The problem fits in one sentence, a first answer takes three minutes, and the better answer shows one idea that you will use again and again: **spend some memory to avoid searching**.',
      { figure: 'shelf' },
      'The idea works because the question turns around. "Which two books add up to 1200?" asks about pairs, and there are many pairs. "I hold a book at 475. Is there one at 725?" asks about one price, and a `Map` answers that without searching. The guide `big-o-basics` explains how work grows, and this guide does not repeat it.',
      'In an interview, the code is short. What is judged is what you do around it: the questions before, the order in which you build, the traps you name yourself, and how you check the result.'
    ],
    stepsIntro: ['The numbers used everywhere below: six books in pence, `[350, 725, 200, 900, 475, 650]`, and a token of `1200`. Work through the steps in the order you would use in an interview.'],
    steps: [
      {
        title: 'ask before you write',
        body: [
          'A short question can change the whole solution. Ask these before you touch the keyboard, and write the answers as a comment at the top of your code.',
          { table: { title: 'Questions worth asking', head: ['Question', 'Why it matters', 'Our shop'], rows: [['Positions or prices?', 'Positions must be stored, and sorting loses them', 'Positions'], ['Exactly one answer?', 'Stop at the first, or collect all', 'Any one pair'], ['The same item twice?', 'One book cannot be bought two times', 'No, but two books may cost the same'], ['Is the list sorted?', 'Then there is a method with no extra memory', 'No'], ['Negative numbers or zero?', 'They break shortcuts such as skipping dear items', 'No, though a returns list might'], ['Whole numbers?', 'Decimals are stored roughly', 'Yes, pence'], ['What if nothing fits?', 'The caller must be able to tell', 'Return `null`']] } },
          'Then say an example aloud: "For these six prices and 1200 the answer is positions 1 and 4." You and the interviewer now agree on the meaning of the task.'
        ]
      },
      {
        title: 'try every pair first',
        body: [
          'Take each position `i`, and for it each later position `j`. If the two prices add up to the token, return both. Starting `j` at `i + 1` means that no book is paired with itself and no pair is tried twice.',
          { figure: 'pairs' },
          'With `n` items there are `n × (n − 1) / 2` pairs. That is 15 for our shelf, 499,500 for 1,000 prices and 49,995,000 for 10,000. Ten times the items gives about a hundred times the pairs, and this is what `O(n²)` means.',
          'Do not apologise for this version. It needs no extra memory, it is easy to check, and it is the judge for the faster one later. Say its cost and say what you want to improve: "For each book I search the rest of the list for one price. I can remember prices instead."'
        ]
      },
      {
        title: 'remember what you have seen',
        body: [
          'Walk along the list once. For each price work out `need = token - price`. Ask the `Map` whether `need` has been seen. If so, you have both positions. If not, store the current price with its position and go on.',
          { stepper: 'pass' },
          'The key of the `Map` is the **price**, because that is what you ask about. The value is the **position**, because that is what you must return. Beginners often store it the other way round, and then cannot look up a price.',
          'Each book causes one `has` and at most one `set`. A `Map` is built to answer these without walking through its entries, so the total grows with `n`. The language standard only promises that access is faster on average than going through every entry. In practice engines use hash tables, and we treat each look-up as constant on average.'
        ]
      },
      {
        title: 'look before you store, or check the position',
        body: [
          'The order of the two lines is not a matter of taste. When the code looks first, the `Map` contains only **earlier** books, so whatever it finds is a different book.',
          { figure: 'order' },
          'Duplicates need no special code. For the prices `[3, 3]` and the total 6, the first 3 is stored. The second 3 needs a 3, finds it, and the answer is `[0, 1]`.',
          'Some people first put **all** prices into the `Map`, then walk the list again. That also works and is also `O(n)`, but it has a trap: the `Map` now contains the current book too. For one book at 600 and a token of 1200, `need` is 600 and the look-up finds the book itself. So this version must check `j !== i`.',
          'A second trap hides in the test itself. `if (seen.get(need))` is false when the stored position is **0**, so a pair with the first book is missed. Ask `seen.has(need)`, or compare with `undefined`.'
        ]
      },
      {
        title: 'choose the container and the unit',
        body: [
          'Why a `Map` and not a plain object? Object keys are always strings or symbols, so the number 600 is stored as `"600"`. A `Map` keeps the key as it is. An object also has names that it inherits, so it can seem to contain keys that you never stored.',
          { table: { title: 'A plain object against a Map (run in Node 26.15.1)', head: ['Code', 'Result', 'Meaning'], rows: [['`o[600] = 1; Object.keys(o)`', '`["600"]`', 'The number became text'], ['`"constructor" in {}`', '`true`', 'An inherited name'], ['`o["__proto__"] = 0; Object.keys(o)`', '`[]`', 'No entry was made'], ['`map.set(NaN, 1).get(NaN)`', '`1`', 'A `Map` finds `NaN` too'], ['`map.set(-0, 2).get(0)`', '`2`', '`-0` and `0` are one key']], note: 'With numbers as keys an object would work here. With names from users as keys it can go wrong. `Map` is the safer habit.' } },
          'Money is the other choice. Use whole pence. In pounds, `12 - 1.12` is `10.879999999999999`, so a book at £10.88 is **not** found, although `1.12 + 10.88` gives exactly `12`. Trying every pair finds it and the `Map` does not. In pence, `1200 - 112` is `1088`, with no rounding.',
          'Whole numbers are exact in JavaScript up to `Number.MAX_SAFE_INTEGER`, about 9 thousand million million. Negative numbers need no change. Only a shortcut such as "skip any price above the token" breaks: with `[-200, 1400]` and 1200, the answer needs the 1400.'
        ]
      },
      {
        title: 'use the order when there is one',
        body: [
          'If the list is already sorted, you need no `Map`. Put one pointer on the cheapest book and one on the dearest. If the sum is too small, only a dearer cheap end can help, so move `low` up. If it is too big, move `high` down.',
          { figure: 'pointers' },
          'It takes `O(n)` time and `O(1)` extra memory. If the list is not sorted you must sort it first, which costs `O(n log n)`, and the old positions are lost unless you sort pairs of price and position. Sort numbers with `(a, b) => a - b`, since plain `sort()` compares them as text: `[1000, 200, 350]` stays in that order.',
          'Sometimes the customer wants **every** choice. With many equal prices the number of position pairs can grow with `n²`, so ask what "all pairs" means. Usually it means different **price** pairs, each listed once. Keep a `Set` of prices seen, and a `Map` of the pairs found, keyed by the cheaper price. The second walk shows it: `[475, 725, 475, 725, 600]` gives the single pair `[475, 725]`.'
        ]
      },
      {
        title: 'say what it costs',
        body: [
          'The `Map` version trades memory for time. It may store up to `n` entries. In one measurement a `Map` of 10,000 numbers took about 0.4 MB, and one of a million about 20 MB: between 20 and 50 bytes for each entry, apart from the list itself.',
          { table: { title: 'No pair fits, the worst case (middle of several runs)', head: ['Prices', 'Pairs to try', 'Every pair', 'With a `Map`'], rows: [['1,000', '499,500', '0.2 ms', '0.04 ms'], ['10,000', '49,995,000', '16 ms', '0.4 ms'], ['100,000', '4,999,950,000', '1.6 s', '4.7 ms']], note: 'Measured with Node 26.15.1 on an Apple M5. Another computer or engine gives other times. The growth is what carries over.' } },
          { figure: 'cost' },
          'Big O says how work **grows**. It does not say which code is faster for a small input. Creating a `Map` and hashing keys costs more than a few additions. For a shelf of six books the nested loops won clearly, and both are far too fast for anybody to notice.',
          'So a good answer ends with a choice: "For a shelf, I would keep the simple loops. For a catalogue of many thousands, or a search that runs on every key press, I would use the `Map`."'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'How to talk while you solve' },
      { ordered: ['Repeat the task in your own words, with an example.', 'Ask about positions, duplicates, sorting and "nothing fits".', '"The simple way checks every pair, `O(n²)`, no extra memory."', '"For each price I only need one other price, so I remember what I saw."', 'Write it, then run `[350, 725, 200, 900, 475, 650]` through it by hand.', 'Name the edge cases and the cost in time and memory.'] },
      'If you are stuck, say what you are looking at: "I am searching the list again and again for the same kind of thing." That sentence often leads you, or a helpful interviewer, to the `Map`. Silence gives nobody anything to help with.'
    ],
    staffIntro: 'A staff-level answer looks past the puzzle: what comes after two, how to know the code is right, and what a real shop would do.',
    staffPoints: [
      { title: 'Three books instead of two', body: [
        'For three items with one total, sort a copy, take each price in turn, and run the two-pointer search on the rest for what is missing. That is `O(n²)` instead of `O(n³)` for three nested loops. To list each set of prices once, skip a first price equal to the one before, and after a hit move past equal prices. The fourth walk has it. For our shelf it finds `200 + 350 + 650`.'
      ] },
      { title: 'Let the slow version check the fast one', body: [
        'The nested loops are so simple that you can trust them. Make thousands of small random lists, with repeats, zeros and negative numbers, and compare: both must find a pair or both must find none, and a returned pair must be two different positions with the right sum. Do not compare the positions themselves, because a list can hold several answers. The third walk does this with 10,000 lists.'
      ] },
      { title: 'When the data does not fit', body: [
        'In V8, the engine of Chrome and Node, one `Map` stopped at 16,777,216 entries in a test. Long before that, memory may be the limit. For data on disk, sort it outside memory and use two pointers, or split it so that a price and its complement land in the same part.'
      ] },
      { title: 'The real shop has other problems', body: [
        'Stock changes while the customer looks, so a suggested pair may be gone. The search belongs where the stock is, often in the database, which has its own index for "price equals". And a kind shop might prefer "the closest pair not above the token", which is a different question. The two-pointer method can answer it: remember the best sum that is not too big.'
      ] }
    ],
    walks: [
      { label: 'two-sum.js: every pair, one pass, two passes', lang: 'js', code: "// Every pair once: j always starts after i.\nexport function twoSumBrute(prices, token) {\n  for (let i = 0; i < prices.length; i++) {\n    for (let j = i + 1; j < prices.length; j++) {\n      if (prices[i] + prices[j] === token) return [i, j];\n    }\n  }\n  return null;\n}\n\n// One pass: look first, then store.\nexport function twoSum(prices, token) {\n  const seen = new Map(); // price -> position\n  for (let i = 0; i < prices.length; i++) {\n    const need = token - prices[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(prices[i], i);\n  }\n  return null;\n}\n\n// Two passes: store everything, then look. Note the check j !== i.\nexport function twoSumTwoPass(prices, token) {\n  const position = new Map(prices.map((price, i) => [price, i]));\n  for (let i = 0; i < prices.length; i++) {\n    const j = position.get(token - prices[i]);\n    if (j !== undefined && j !== i) return [i, j];\n  }\n  return null;\n}",
        notes: [
          'All three return the two positions, or `null`. A caller can test `if (result)`, because an array is always truthy.',
          'In `twoSum` the order is look, then `set`. That order alone stops a book from pairing with itself.',
          'When a price appears twice, `set` replaces the old position with the newer one. Either is a correct partner.',
          '`twoSumTwoPass` needs `j !== i`, and tests `undefined` because position 0 is a real answer.'
        ] },
      { label: 'sorted.js: two pointers, and all price pairs', lang: 'js', code: "// prices must be sorted from low to high.\nexport function twoSumSorted(prices, token) {\n  let low = 0;\n  let high = prices.length - 1;\n  while (low < high) {\n    const sum = prices[low] + prices[high];\n    if (sum === token) return [low, high];\n    if (sum < token) low++; // need more: move the cheap end up\n    else high--;            // too much: move the dear end down\n  }\n  return null;\n}\n\n// Every pair of PRICES that fits, each one once.\nexport function pricePairs(prices, token) {\n  const seen = new Set();\n  const found = new Map(); // cheaper price -> dearer price\n  for (const price of prices) {\n    const need = token - price;\n    if (seen.has(need)) {\n      found.set(Math.min(price, need), Math.max(price, need));\n    }\n    seen.add(price);\n  }\n  return [...found];\n}",
        notes: [
          '`twoSumSorted` returns positions in the **sorted** list. Map them back if the caller needs shelf positions.',
          '`low < high` keeps the two pointers on different books.',
          '`pricePairs` uses the cheaper price as the key, so a pair found again only overwrites itself.'
        ] },
      { label: 'two-sum.test.js: what must stay true', lang: 'js', code: "import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { twoSumBrute, twoSum, twoSumTwoPass } from './two-sum.js';\nimport { twoSumSorted, pricePairs } from './sorted.js';\nimport { threeSum } from './three-sum.js';\n\nconst shelf = [350, 725, 200, 900, 475, 650]; // pence\nconst all = [twoSumBrute, twoSum, twoSumTwoPass];\n\ntest('the book token of 1200 pence', () => {\n  for (const f of all) assert.deepEqual(f(shelf, 1200), [1, 4]);\n});\n\ntest('duplicates, one book only, nothing fits', () => {\n  for (const f of all) {\n    assert.deepEqual(f([3, 3], 6), [0, 1]);\n    assert.equal(f([350, 600, 200], 1200), null); // not 600 twice\n    assert.equal(f([], 1200), null);\n    assert.deepEqual(f([-200, 1400], 1200), [0, 1]);\n  }\n});\n\ntest('sorted list, all pairs, triples', () => {\n  const sorted = [...shelf].sort((a, b) => a - b);\n  assert.deepEqual(twoSumSorted(sorted, 1200), [2, 4]); // 475 and 725\n  assert.deepEqual(pricePairs([475, 725, 475, 725, 600], 1200), [[475, 725]]);\n  assert.deepEqual(threeSum(shelf, 1200), [[200, 350, 650]]);\n});\n\ntest('10,000 random shelves agree with trying every pair', () => {\n  const random = n => Math.floor(Math.random() * n);\n  for (let run = 0; run < 10_000; run++) {\n    const prices = Array.from({ length: random(9) }, () => random(9) - 2);\n    const token = random(12) - 2;\n    const exists = twoSumBrute(prices, token) !== null;\n    for (const f of [twoSum, twoSumTwoPass]) {\n      const found = f(prices, token);\n      assert.equal(found !== null, exists);\n      if (found) {\n        const [i, j] = found;\n        assert.notEqual(i, j);\n        assert.equal(prices[i] + prices[j], token);\n      }\n    }\n  }\n});",
        notes: [
          'Run it with `node --test`. All four tests passed with Node 26.15.1.',
          'The edge cases are one line each: two equal prices, one book only, an empty list, a negative number.',
          'The last test compares the fast versions with the nested loops, so a mistake in the order of lines would show up at once.'
        ] },
      { label: 'three-sum.js: one step further', lang: 'js', code: "// All different triples of prices that add up to the token. O(n²).\nexport function threeSum(prices, token) {\n  const sorted = [...prices].sort((a, b) => a - b); // a copy\n  const triples = [];\n  for (let i = 0; i < sorted.length - 2; i++) {\n    if (i > 0 && sorted[i] === sorted[i - 1]) continue; // same first price\n    let low = i + 1;\n    let high = sorted.length - 1;\n    while (low < high) {\n      const sum = sorted[i] + sorted[low] + sorted[high];\n      if (sum < token) low++;\n      else if (sum > token) high--;\n      else {\n        triples.push([sorted[i], sorted[low], sorted[high]]);\n        const usedLow = sorted[low];\n        while (low < high && sorted[low] === usedLow) low++;\n      }\n    }\n  }\n  return triples;\n}",
        notes: [
          'The copy keeps the caller\'s array unchanged, because `sort` sorts in place.',
          'For each first price, the rest of the job is Two Sum on a sorted list.',
          'The result lists prices, not positions, since sorting has mixed up the positions.'
        ] }
    ],
    demos: [
      {
        title: 'Walk the shelf yourself',
        intro: 'Choose a token and take one book at a time. Watch what the Map holds, and compare with the number of pairs the nested loops would try.',
        markup: `<div class="demo-controls"><label>Token <select class="ws-token"><option value="1200">£12.00</option><option value="1100">£11.00</option><option value="5000">£50.00</option></select></label><button type="button" class="ws-next">Next book</button><button type="button" class="ws-restart">Restart</button></div><div class="demo-stage"><ol class="ws-books" start="0"></ol><p>Map (price → position): <code class="ws-map"></code></p></div><p class="demo-readout ws-read" aria-live="polite"></p>`,
        css: '.ws-books{margin:0;padding-left:2em}.ws-books .is-now{color:#fbbf24;font-weight:700}.ws-books .is-hit{color:#4ade80;font-weight:700}:root[data-theme="light"] .ws-books .is-now{color:#92400e}:root[data-theme="light"] .ws-books .is-hit{color:#166534}',
        js(root, G) {
          const $ = s => root.querySelector(s), prices = [350, 725, 200, 900, 475, 650], names = ['Atlas', 'Birds', 'Cooking', 'Drawing', 'Elephants', 'Fables'];
          let at, seen, found;
          const brute = token => { let n = 0; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { n++; if (prices[i] + prices[j] === token) return n; } return n; };
          function paint(text) {
            G.put($('.ws-books'), prices.map((p, i) => G.el('li', { class: found && found.includes(i) ? 'is-hit' : i === at ? 'is-now' : null }, names[i] + ', ' + p + 'p' + (found && found.includes(i) ? ' (in the answer)' : i === at ? ' (looking)' : ''))));
            G.put($('.ws-map'), seen.size ? [...seen].map(([p, i]) => p + ' → ' + i).join(', ') : '(empty)');
            G.put($('.ws-read'), text);
          }
          function restart() { at = -1; seen = new Map(); found = null; $('.ws-next').setAttribute('aria-disabled', 'false'); paint('Nothing looked at yet.'); }
          $('.ws-next').addEventListener('click', () => {
            if ($('.ws-next').getAttribute('aria-disabled') === 'true') return;
            const token = Number($('.ws-token').value); at++;
            const need = token - prices[at];
            if (seen.has(need)) { found = [seen.get(need), at]; $('.ws-next').setAttribute('aria-disabled', 'true'); return paint('Found: positions [' + found.join(', ') + '] after ' + (at + 1) + ' books. Every pair would need ' + brute(token) + ' sums.'); }
            seen.set(prices[at], at);
            if (at === 5) { $('.ws-next').setAttribute('aria-disabled', 'true'); return paint('No two books fit, after 6 books. Every pair would need ' + brute(token) + ' sums.'); }
            paint(names[at] + ' needs a partner of ' + need + 'p. Not seen, so ' + prices[at] + 'p is stored.');
          });
          $('.ws-restart').addEventListener('click', restart); $('.ws-token').addEventListener('change', restart);
          restart();
        },
        read: 'With £12.00 the walk ends at Elephants with positions [1, 4]. With £11.00 it ends at Drawing with [2, 3]. With £50.00 all six prices are stored and nothing fits, after six books instead of 15 pair sums.'
      },
      {
        title: 'Break it on purpose',
        intro: 'Pick a small shelf and a way of writing the search. The answer is compared with trying every pair, which serves as the judge.',
        markup: `<div class="demo-controls"><label>Shelf <select class="br-shelf"><option value="one">one book at 600p, token 1200p</option><option value="two">two books at 600p, token 1200p</option><option value="first">350p and 850p, token 1200p</option><option value="pounds">£1.12 and £10.88, token £12</option></select></label><label>Search <select class="br-way"><option value="right">Map: look, then store</option><option value="store">Map: store, then look</option><option value="truthy">object, tested with if (seen[need])</option></select></label></div><p class="demo-readout br-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          const cases = { one: [[350, 600, 200], 1200], two: [[600, 200, 600], 1200], first: [[350, 850], 1200], pounds: [[1.12, 10.88], 12] };
          function judge(p, t) { for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] + p[j] === t) return [i, j]; return null; }
          function run(p, t, way) {
            const map = new Map(), object = {};
            for (let i = 0; i < p.length; i++) {
              const need = t - p[i];
              if (way === 'store') map.set(p[i], i);
              if (way === 'truthy') { if (object[need]) return [object[need], i]; object[p[i]] = i; continue; }
              if (map.has(need)) return [map.get(need), i];
              map.set(p[i], i);
            }
            return null;
          }
          const show = r => r ? '[' + r.join(', ') + ']' : 'nothing';
          function paint() {
            const [p, t] = cases[$('.br-shelf').value], got = run(p, t, $('.br-way').value), want = judge(p, t);
            const ok = got ? got[0] !== got[1] && p[got[0]] + p[got[1]] === t : want === null;
            G.put($('.br-read'), 'Prices [' + p.join(', ') + ']. This search answers ' + show(got) + ', every pair answers ' + show(want) + '. ' + (ok ? 'Correct.' : 'Wrong.'));
          }
          $('.br-shelf').addEventListener('change', paint); $('.br-way').addEventListener('change', paint);
          paint();
        },
        read: 'Storing first is wrong for the single book at 600p, and also for the two books at 600p, because the first one pairs with itself. The object test misses a pair whose earlier book is at position 0, as in the second and third shelf. All three searches miss the pounds pair, so the cure there is to use pence.'
      }
    ],
    mistakes: [
      { wrong: 'I start the inner loop at `j = 0`.', right: 'Then a book can pair with itself and each pair is tried twice. Start at `i + 1`.' },
      { wrong: 'I store the current price, then look for the complement.', right: 'Look first. Otherwise the current item can be its own partner.' },
      { wrong: '`if (seen.get(need))` checks whether it was found.', right: 'Position 0 is falsy. Use `seen.has(need)`.' },
      { wrong: 'I sort the list first, then return the positions.', right: 'Sorting moves the items. Keep each price together with its old position, or use the `Map`.' },
      { wrong: 'I search the rest of the list with `indexOf` inside the loop, so there is only one loop.', right: '`indexOf` is a loop of its own. The work is still `O(n²)`.' },
      { wrong: 'The `Map` version is always faster.', right: 'For a handful of items the plain loops can be quicker. It wins when the list is long.' },
      { wrong: 'Prices in pounds are fine as keys.', right: 'Decimals are stored roughly, and an exact look-up can miss. Convert to whole pence.' }
    ],
    say: [
      'Before I code: do you want positions or values, is there exactly one answer, may an element be used twice, and is the list sorted? For the example, I expect positions 1 and 4.',
      'The direct way tries every pair with j after i. That is n times n minus 1 over 2 sums, so quadratic time, and no extra memory.',
      'For each price only one partner will do, the target minus the price. I keep a Map from price to position, and for each element I look up the partner first and then store the element. That is one pass, linear on average, with linear memory. Looking first means an element never pairs with itself, and duplicates work without extra code.',
      'If the input were sorted I would use two pointers and no extra memory. For money I use whole pence. And for a very short list I would keep the simple loops.'
    ],
    follow: [
      ['Can you do it without extra memory on an unsorted list?', 'Yes, with the nested loops in `O(n²)` time, or by sorting in place and using two pointers in `O(n log n)`. Sorting in place changes the caller\'s array and loses the positions, so I would ask if that is allowed.'],
      ['How would you count how many position pairs fit?', 'Keep a `Map` from price to how often it has been seen. For each price add the count of its complement to the total, then raise the count of the price. Four books at 600 give 6 pairs, and the method stays `O(n)` although the pairs grow with `n²`.'],
      ['What if the numbers arrive one at a time, for ever?', 'The one-pass method already works on a stream: look up, then store, and report a pair as soon as it appears. The memory grows with the number of different prices, so for an endless stream I would ask for a limit, such as only the last thousand items.'],
      ['Why is a look-up in a `Map` fast?', 'It computes a number from the key, the hash, and goes to the matching place, where only a few entries need comparing. Many keys landing in the same place would make it slow, which is why one says constant **on average**.'],
      ['Would a `Set` be enough?', 'If only yes or no is asked, or the two prices are wanted, yes. For positions you need to remember where each price was, so a `Map`.']
    ],
    quiz: [
      ['For `[350, 725, 200, 900, 475, 650]` and 1200, what is returned?', '`[1, 4]`: the positions of 725 and 475.'],
      ['How many pairs are there for 1,000 prices?', '499,500, which is 1,000 × 999 / 2.'],
      ['What is in the `Map` when the walk reaches Elephants?', '350, 725, 200 and 900 with positions 0 to 3. Elephants has not been stored yet.'],
      ['Why does `[3, 3]` with 6 work?', 'The first 3 is stored. The second finds it, so the answer is `[0, 1]`, two different positions.'],
      ['A colleague writes `if (seen[need])` with an object. When does it fail?', 'When the partner is at position 0, because 0 is falsy.'],
      ['The list is sorted and the sum of the two ends is too big. What moves?', '`high` moves down. Only a cheaper book at the dear end can lower the sum.'],
      ['Why work in pence?', 'Because `12 - 1.12` is not exactly `10.88`, so a look-up in pounds can miss a pair that is there.']
    ],
    takeaways: [
      'Ask about positions, duplicates, sorting and "nothing fits" first.',
      'Nested loops: simple, `O(n²)` time, no extra memory.',
      'A `Map` from price to position gives one pass.',
      'Look up before you store.',
      'Test with `has`, because position 0 is falsy.',
      'Sorted input allows two pointers with no extra memory.',
      'Use whole pence, not decimals.',
      'The `Map` costs memory, and wins only when lists are long.'
    ],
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
      good: [
        'Ask first, give the `O(n²)` version, then one pass with a `Map` from price to position: look up `target - price`, then store.',
        'Never use one item twice, test with `has`, use two pointers when sorted, and whole pence for money.'
      ],
      code: { lang: 'js', tags: ['algorithms', 'hash map'], src: "const seen = new Map();\nfor (let i = 0; i < prices.length; i++) {\n  const need = token - prices[i];\n  if (seen.has(need)) return [seen.get(need), i];\n  seen.set(prices[i], i);\n}\nreturn null;" }
    }
  });
})();
