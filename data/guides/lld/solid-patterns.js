(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the four old functions (how much of each is left), the new table, tests, a note.
  const fr = (left, rows, tests, k, note) => `${T(12, 20, 'before.js', S)}${['price', 'label', 'possible', 'icon'].map((s, i) => B(12, 28 + i * 34, 130, 28, left[i] ? bad : no, [s + '()', M])).join('')}${T(170, 20, 'deliveries.js', S)}${['post', 'bike', 'pickup', 'boat'].map((s, i) => rows[i] ? B(170, 28 + i * 34, 350, 28, s === 'boat' ? ye : ok, [s + ': { ' + rows[i] + ' }', M]) : B(170, 28 + i * 34, 350, 28, no, ['', S])).join('')}${T(548, 20, 'tests', S)}${B(548, 28, 160, 62, k, [tests, 'd-small'])}${T(12, 188, note)}`;

  registerGuide('solid-patterns', {
    schema: 2,
    id: 'solid-patterns', track: 'lld', order: 3, level: 'Medium',
    title: 'SOLID and the factory, strategy and adapter patterns in frontend code',
    concepts: ['low-level design', 'design patterns', 'solid', 'refactoring'],
    verified: '2026-12-26',
    goal: 'Amrit sells spices, and the shop delivers by post, by cargo bike, or you pick them up. Now a boat is to be added, and Malek, who looks after the program, has to change four functions and forgets one. (Both are invented.) By the end of this guide you will be able to explain the five letters of SOLID with things that you meet every day in the frontend, to turn a growing `if` into a table, to keep foreign data at the border, and to say when you would rather leave the `if` as it is.',
    question: ['Explain SOLID with examples from the frontend, and show me the strategy, adapter and factory patterns.'],
    ask: [
      'This function has a growing `if / else`. How do you improve it **without breaking** anything?',
      'What does the L in SOLID mean for a **component**?',
      'When do you need an **adapter**?',
      'What does a **factory** decide?',
      'Can one have **too many** patterns?'
    ],
    plain: 'SOLID is five ways of saying: a change should have to be made in one place, and nobody should be surprised by it. The three patterns are the three simplest tools for that.',
    expects: [
      'Examples from buttons, forms and data, and not from animals that inherit.',
      'For each letter the **pain** that it prevents.',
      'That in JavaScript a strategy is mostly an ordinary object with functions.',
      'That data is translated where it comes in, once.',
      'That a rebuilding is protected by tests, and done in small steps.',
      'The judgement to say: here an `if` is enough.'
    ],
    words: [
      ['Single responsibility', 'S: a part has only one reason to change.'],
      ['Open/closed', 'O: something new is added, without opening the old.'],
      ['Liskov substitution', 'L: a stand-in must be able to do what the original can.'],
      ['Interface segregation', 'I: ask only for what you need.'],
      ['Dependency inversion', 'D: the rules of the core come first, the details adapt.'],
      ['Strategy', 'Several ways of doing the same thing, chosen by a name.'],
      ['Adapter', 'Translates a foreign shape into your own.'],
      ['Factory', 'A function that decides what is created, and how.'],
      ['Facade', 'One simple call that hides several steps.'],
      ['Refactoring', 'Rebuilding the inside without changing the behaviour.'],
      ['Characterisation test', 'Writes down what the code does **today**, right or wrong.'],
      ['Contract', 'What every implementation promises.'],
      ['Border', 'The place where foreign data comes in.'],
      ['Rule of three', 'Wait for the third case before you generalise.']
    ],
    prereqs: [
      ['js-objects-arrays', 'objects with functions inside'],
      ['dependency-injection', 'the D, and handing in parts'],
      ['react-basics', 'components and props']
    ],
    analogy: {
      title: 'the drawer with the cutters',
      paras: [
        'You bake biscuits. At first there is only the star, and it is fixed to the handle. For the heart, somebody welds a second shape to it, with a lever. For the moon a third one, with two levers. In the end the thing weighs a kilo, and whoever wants to add a fish has to take the whole of it apart and hope that the star still works afterwards.',
        'Now the other kitchen. There is **one** handle and a drawer full of shapes, and each of them has the same click-on edge. The fish is put into the drawer, and nobody has to touch the star. This is the strategy. The one shape from your grandmother has another edge, so you put a small ring in between: the adapter. And whoever takes the right ones out of the drawer in the morning is the factory. But if you only ever bake stars, please simply take the star.'
      ]
    },
    figures: [
      {
        id: 'five', viewBox: '0 0 720 262', title: 'Five letters, five everyday annoyances',
        desc: 'Table with five rows. S: a change of the design breaks the price calculation. O: a new way of delivery means changes in four functions. L: the pretty input cannot be reached by its label. I: a label demands the whole customer to show one name. D: the core knows the field names of the supplier.',
        caption: 'If you explain the **annoyance** first, everybody understands the letter.',
        svg: `${[['S', 'one reason to change', 'a new colour breaks the price', 'separate calculating and showing'], ['O', 'add, do not open', 'a new way: four functions to change', 'a table with one entry each'], ['L', 'a true stand-in', 'the pretty input loses its label', 'pass on everything it is given'], ['I', 'ask for little', 'a label wants the whole customer', 'name and grams are enough'], ['D', 'the core sets the rules', 'eur_per_kg in thirty files', 'translate it once, at the border']].map(([l, n, p, f], i) => B(12, 10 + i * 49, 42, 40, bl, [l, 'd-bold']) + T(66, 27 + i * 49, n, 'd-small d-bold') + T(66, 45 + i * 49, 'pain: ' + p, S) + B(400, 10 + i * 49, 308, 40, ok, [f, 'd-small'])).join('')}`
      },
      {
        id: 'table', viewBox: '0 0 720 230', title: 'The same knowledge, cut differently',
        desc: 'A grid with four functions as rows (price, label, possible, icon) and three ways as columns (post, bike, pickup). Before, it is cut along the rows: each function knows all the ways, a new way touches all four. Afterwards it is cut along the columns: each way knows everything about itself, a new way is one new column.',
        caption: 'Neither cut is wrong. Ask: what is added **more often**, a new way or a new question?',
        svg: `${T(12, 22, 'before: cut by question', 'd-bold')}${['price', 'label', 'possible', 'icon'].map((r, j) => `<rect class="${bad}" x="80" y="${50 + j * 38}" width="250" height="32" rx="6"/>` + T(12, 71 + j * 38, r, M) + ['post', 'bike', 'pickup'].map((c, i) => T(122 + i * 84, 71 + j * 38, '•', 'd-text d-mid')).join('')).join('')}${['post', 'bike', 'pickup'].map((c, i) => T(122 + i * 84, 42, c, S + ' d-mid')).join('')}
          ${T(376, 22, 'afterwards: cut by way', 'd-bold')}${['post', 'bike', 'pickup'].map((c, i) => `<rect class="${ok}" x="${450 + i * 64}" y="50" width="56" height="146" rx="6"/>` + T(478 + i * 64, 42, c, S + ' d-mid')).join('')}<rect class="${ye}" x="642" y="50" width="56" height="146" rx="6"/>${T(670, 42, 'boat', S + ' d-mid')}${['price', 'label', 'possible', 'icon'].map((r, j) => T(376, 71 + j * 38, r, M) + [0, 1, 2, 3].map(i => T(478 + i * 64, 71 + j * 38, '•', 'd-text d-mid')).join('')).join('')}${T(80, 222, 'a boat: four places', 'd-small')}${T(450, 222, 'a boat: one place', 'd-small')}`
      },
      {
        id: 'border', viewBox: '0 0 720 208', title: 'Two suppliers, and only one language inside',
        desc: 'On the left two suppliers with different data: Harbour with product_name and eur_per_kg as text 14,50, Malabar with spice and price_100g 1.45. Each goes through its own adapter at a dashed border. On the right the shop knows only name and centsPerKg 1450.',
        caption: 'If a supplier renames a field, **one** line changes. And a price "on request" is noticed here, and not in the shopping basket.',
        svg: `${B(12, 22, 210, 62, gr, ['Harbour', 'd-bold'], ['eur_per_kg: "14,50"', M])}${B(12, 118, 210, 62, gr, ['Malabar', 'd-bold'], ['price_100g: 1.45', M])}${A('M228 53 H256')}${A('M228 149 H256')}${B(262, 30, 130, 46, ye, ['fromHarbour', M])}${B(262, 126, 130, 46, ye, ['fromMalabar', M])}<path class="d-line d-dash" d="M424 8 V196"/>${A('M398 53 L476 88')}${A('M398 149 L476 112')}${B(482, 66, 226, 70, ok, ['{ name: "Cumin",', M], ['centsPerKg: 1450 }', M])}${T(262, 200, 'outside', S)}${T(440, 200, 'inside: 30 files that know only this', S)}`
      },
      {
        id: 'stand', viewBox: '0 0 720 212', title: 'Can it stand in for an input?',
        desc: 'Table with three columns: input, WeightInput, PrettyInput. Rows: label, name, ref, aria, event, onBlur. Input and WeightInput have all six. PrettyInput has none of them.',
        caption: 'Measured with one test for all three. The pretty one **looks** the same, and loses six things.',
        svg: `${['label', 'name', 'ref', 'aria', 'event', 'onBlur'].map((s, i) => T(222 + i * 82, 26, s, M + ' d-mid')).join('')}${[['&lt;input&gt;', 1], ['WeightInput', 1], ['PrettyInput', 0]].map(([n, y], j) => T(12, 64 + j * 48, n, 'd-mono') + [0, 1, 2, 3, 4, 5].map(i => B(186 + i * 82, 42 + j * 48, 72, 34, y ? ok : bad, [y ? 'yes' : 'lost', 'd-small'])).join('')).join('')}${T(12, 202, 'the difference is one line: {...rest}', 'd-small')}`
      },
      {
        id: 'when', viewBox: '0 0 720 204', title: 'When is a pattern worth it?',
        desc: 'A line from left to right with the number of cases. One case: write it. Two cases: an if. Three and more, or one that changes every month: a table. Above, the cost for the reader, below, the danger of forgetting.',
        caption: 'With two cases, the `if` is not a sin. It is the most readable solution.',
        svg: `${[['1 case', 'just write it', gr], ['2 cases', 'an if', gr], ['3 cases', 'look what really varies', ye], ['4 and more', 'a table', ok]].map(([a, b, f], i) => B(12 + i * 176, 46, 168, 62, f, [a, 'd-bold'], [b, 'd-small'])).join('')}${T(12, 28, 'how often has it really happened?', S)}${A('M12 128 H700')}${T(12, 152, 'on the left one more step for the reader costs more,', 'd-small')}${T(12, 172, 'on the right forgetting one place costs more', 'd-small')}${T(12, 196, '"perhaps we will need it one day" counts as zero cases', S)}`
      }
    ],
    steppers: [{
      id: 'rebuild', viewBox: '0 0 720 198', title: 'From four functions to one table, and always green',
      desc: 'Seven frames. On the left the four old functions, in the middle the new table with a row for each way, on the right the state of the tests. First tests are written that note today\'s behaviour. Then the price moves, then the label and the rest, then the old functions go, and only then the boat is added.',
      svg: `<g class="step-frame" data-caption="Step 1: four functions, each with the same if. Nobody dares to touch them.">${fr([1, 1, 1, 1], [], 'none', bad, 'There is no test. So this is the first thing that is missing.')}</g>
        <g class="step-frame" data-caption="Step 2: write down what they do today, with 5,000 invented orders. Not what they should do.">${fr([1, 1, 1, 1], [], '5,000 orders noted', ok, 'If something strange comes to light: note it, and do not repair it now.')}</g>
        <g class="step-frame" data-caption="Step 3: only the price moves into the table. The old function asks the table.">${fr([1, 1, 1, 1], ['price', 'price', 'price'], 'still green', ok, 'After each step one could stop and go home.')}</g>
        <g class="step-frame" data-caption="Step 4: label, possible and icon follow, one after the other.">${fr([1, 1, 1, 1], ['price, label, possible, icon', 'price, label, possible, icon', 'price, label, possible, icon'], 'still green', ok, 'What belongs to the bike now stands beside the bike.')}</g>
        <g class="step-frame" data-caption="Step 5: those who call are moved over, and the old functions are deleted.">${fr([0, 0, 0, 0], ['price, label, possible, icon', 'price, label, possible, icon', 'price, label, possible, icon'], 'still green', ok, 'Up to here, nobody outside has noticed anything. That was the aim.')}</g>
        <g class="step-frame" data-caption="Step 6: a promise is written down that each way has to keep.">${fr([0, 0, 0, 0], ['price, label, possible, icon', 'price, label, possible, icon', 'price, label, possible, icon'], 'plus: the promise', ok, 'Whole cents, never negative, heavier is never cheaper, and a label.')}</g>
        <g class="step-frame" data-caption="Step 7: and only now the boat. One entry, and it is asked the same questions as the others.">${fr([0, 0, 0, 0], ['price, label, possible, icon', 'price, label, possible, icon', 'price, label, possible, icon', 'price, label, possible, icon'], 'green, with a boat', ok, 'Rebuild first, then add. Never both in the same commit.')}</g>`
    }],
    bigPicture: [
      'If you learn SOLID by heart, you know five sentences that sound clever and help nobody. So do it the other way round. Think of the last change that annoyed you: why did you have to touch so many files? Behind it there is nearly always one of the five letters.',
      { figure: 'five' },
      'The words come from a time of classes and inheritance. In the frontend there is hardly any inheritance, but there are components, props, hooks and data from elsewhere, and the annoyances are the same.',
      'And the patterns are not a goal. A strategy is, in JavaScript, an object with functions in it. An adapter is a function that builds another object. You do not have to be proud of them. You only have to notice **when** they are needed.'
    ],
    stepsIntro: [
      'We take the delivery prices of the spice shop and rebuild them until the boat fits in. On the way we pass all five letters.'
    ],
    steps: [
      {
        title: 'see what varies',
        body: [
          'In `before.js` the same three words appear in four functions. Together there are nine comparisons with `order.delivery ===`. Whoever wants to add a boat has to find all of them.',
          'The dangerous part is at the end: the last `else`. In our test, an unknown way of delivery had the price `undefined` and the label "I will pick it up". No error, no warning, only a customer who waits.',
          'So ask: what is added often here? Ways of delivery. What stays? The four questions to them. This is exactly the line along which you cut.'
        ]
      },
      {
        title: 'make a table out of the if',
        body: [
          { figure: 'table' },
          'That is the **strategy**: each way of delivery is an object that answers the same four questions. Which one applies is found by its name. The boat is one entry, and no old line is touched. This is the **O**: open for new things, closed for changes.',
          'But look at the picture once more. If tomorrow a fifth question is added, for example the CO₂, you have to touch each entry. That is the price. If questions are added more often than ways, the old cut was the better one.'
        ]
      },
      {
        title: 'rebuild without breaking anything',
        body: [
          { stepper: 'rebuild' },
          'First write down what the old code does **today**, and not what you think is right. We sent 5,000 invented orders through both versions and compared all four answers. So nobody has to believe you.',
          'And keep two things apart: rebuilding and adding. If both are in one commit and something breaks, you do not know which of them it was.'
        ]
      },
      {
        title: 'let every stand-in keep the promise',
        body: [
          'The **L** sounds hard and is simple: if something may be used in the place of something else, it must not surprise. Our ways of delivery promise a price in whole cents. A drone that returns `null` above two kilos breaks this. The page would show "null €", although the drone has a function called `price`.',
          { figure: 'stand' },
          'With components you meet it every day. `PrettyInput` looks like an input, but its label does not work, `ref` leads nowhere, and `onBlur` is swallowed. The cure is mostly one line: pass on everything that you are given, with `{...rest}`.',
          'Write the promise as **one** test that runs for all of them. Then a new entry cannot forget it.'
        ]
      },
      {
        title: 'translate foreign things at the border',
        body: [
          { figure: 'border' },
          'The **adapter** is a function that turns their shape into yours. It stands where the data comes in, and nowhere else. Inside there is only `centsPerKg`, and nobody there has ever heard of `eur_per_kg`.',
          'This is the **D** in its everyday form. The core says what it would like to have, and the supplier is adapted to it.',
          'The adapter is also the right place to be strict. "on request" is not a price. If you notice it here, there is one understandable error. If you do not, there is a NaN somewhere in the shopping basket.'
        ]
      },
      {
        title: 'decide in one place what is created',
        body: [
          'The **factory** `createShop({ only: ["post", "pickup"] })` gets the settings and returns a finished shop. For the shop on the island there is no cargo bike, and in a test there is only what the test needs. The component only calls `shop.offers(order)`.',
          'A good factory refuses what it does not know. With `Object.hasOwn`, by the way, and not simply with `ways[id]`: otherwise "constructor" would be a valid way of delivery.',
          'Do not confuse it with a **facade**. The factory decides **what** you get. The facade hides several steps behind one call, such as "check, save, send a mail".'
        ]
      },
      {
        title: 'keep the parts small, and stop in time',
        body: [
          'Now the **S** and the **I**, which you need most often. A component that loads, calculates and draws has three reasons to change. So separate at least the calculating: `offers()` needs no React, and it was quicker to test than any component.',
          'And ask for little. `<Label name={…} grams={…} />` can be used everywhere. `<Label customer={…} />` drags the whole customer with it, needs a complete one in each test, and is drawn anew at each change of their address.',
          { figure: 'when' },
          'For two cases take an `if`. A pattern that is there before the need is guessed, and mostly guessed wrong. In an interview, the sentence "I would not use a pattern here yet" is often the best one of the whole conversation.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Where you already use them' },
      { table: { title: 'Nothing new, only with names', head: ['You know it as', 'It is a'], rows: [['`sort((a, b) => …)`', 'strategy: the comparison is handed in'], ['`{ success: Green, error: Red }[kind]`', 'strategy, as a table of components'], ['a function `toUser(json)`', 'adapter'], ['`createStore()`, `createBrowserRouter()`', 'factory'], ['a file `api.js` with `placeOrder()`', 'facade'], ['`children`', 'open/closed: new content without a new prop']] } },
      { callout: { kind: 'staff', paras: ['Interviewers like to ask: "Which letter do you use most?" Do not take the one that sounds the most clever. "The I. If a component has fifteen props, it nearly always gets things that it only passes on." With an example from your own work, this is worth more than all five definitions.'] } }
    ],
    staffIntro: 'With several teams it is no longer about nice code. It is about whether two people can change something on the same day without having to talk to each other.',
    staffPoints: [
      { title: 'Look into the history, and not into the book', body: [
        'Which files are changed together again and again? Git knows. If `price.js`, `label.js` and `icon.js` appear together in nine of ten commits, they belong together, whatever a principle says about it. And a file that is changed by five teams every week has five reasons to change. Begin there. A wonderful cut in a file that nobody has touched for two years is a hobby.'
      ] },
      { title: 'A shared component with a wish for each team', body: [
        'It begins with `<Card>`. Then `showPrice`, then `compactForCheckout`, then `isMarketingVariant`. After a year it has thirty props, half of which exclude each other, and nobody dares to change it. The way back is not a better prop. Take out the core that is really the same, and let each team build its own card with it. Doubling twenty lines is cheaper than a component on which everybody waits for everybody.'
      ] },
      { title: 'A promise needs a test that travels with it', body: [
        'If other teams write their own entries for your table, a note in the wiki is not enough. Hand out the promise as a function: `keepsItsPromise(way)`. They call it in their own tests, and it says in words what is wrong: "price null at 2100 g". So you find mistakes with them, and not on Friday evening with you. If you change the promise, everybody sees at once whom it hits.'
      ] },
      { title: 'Take abstractions back', body: [
        'In many projects the opposite of what the books warn about is true: there is too much of it. A factory for one product. An interface with one implementation. An adapter that passes on everything unchanged. Each of them is a jump for everybody who reads. So once a quarter, look for a layer in which nothing happens, and take it out. It is worth saying in an interview too: "I am proud of an abstraction that I deleted."'
      ] }
    ],
    walks: [
      { label: 'before.js: four functions, nine comparisons', lang: 'js',
        code: `// It grew one if at a time. Whoever adds a way of delivery has to find four places.
export function price(order) {
  if (order.delivery === 'post') return order.grams <= 500 ? 390 : 390 + Math.ceil((order.grams - 500) / 500) * 120;
  else if (order.delivery === 'bike') return order.km <= 3 ? 250 : 250 + (order.km - 3) * 80;
  else if (order.delivery === 'pickup') return 0;
}
export function label(order) {
  if (order.delivery === 'post') return 'By post';
  else if (order.delivery === 'bike') return 'Cargo bike, today';
  else return 'I will pick it up';
}
export function possible(order) {
  if (order.delivery === 'bike') return order.km <= 12 && order.grams <= 20000;
  if (order.delivery === 'post') return order.grams <= 30000;
  return true;
}
export function icon(order) { return order.delivery === 'bike' ? 'bike' : order.delivery === 'post' ? 'parcel' : 'shop'; }`,
        notes: [
          'It works, and it has a trap: `label` and `icon` end with an `else` for everything unknown.'
        ] },
      { label: 'deliveries.js: the strategy as a table', lang: 'js',
        code: `// Strategy: one thing for each way of delivery, and all of them can do the same.
export const deliveries = {
  post: {
    label: 'By post', icon: 'parcel',
    possible: ({ grams }) => grams <= 30000,
    price: ({ grams }) => 390 + Math.max(0, Math.ceil((grams - 500) / 500)) * 120,
  },
  bike: {
    label: 'Cargo bike, today', icon: 'bike',
    possible: ({ km, grams }) => km <= 12 && grams <= 20000,
    price: ({ km }) => 250 + Math.max(0, km - 3) * 80,
  },
  pickup: { label: 'I will pick it up', icon: 'shop', possible: () => true, price: () => 0 },
};`,
        notes: [
          'Each entry answers the same four questions. More is not needed for a strategy, and no class either.',
          'With TypeScript, one type for the entries and `satisfies` make sure that none of them forgets an answer.'
        ] },
      { label: 'suppliers.js: two adapters at the border', lang: 'js',
        code: `// Adapter: two suppliers, two languages. Behind this file there is only one: { name, centsPerKg }.
const cents = text => {
  const n = Number(String(text).replace(',', '.'));
  if (!Number.isFinite(n) || n < 0) throw new TypeError('not a price: ' + text);
  return Math.round(n * 100);
};

export const fromHarbour = list => list.items.map(i => ({ name: i.product_name.trim(), centsPerKg: cents(i.eur_per_kg) }));

export const fromMalabar = rows => rows.filter(r => r.stock !== 'none').map(r => ({ name: r.spice, centsPerKg: Math.round(cents(r.price_100g) * 10) }));`,
        notes: [
          'A comma or a point, a kilo or 100 grams: all this is unknown behind this file.',
          '`cents` throws an error for "on request". A quiet NaN would travel all the way into the basket.'
        ] },
      { label: 'shop.js: the factory', lang: 'js',
        code: `import { deliveries } from './deliveries.js';

// Factory: here it is decided what a shop is made of. Everybody else only gets the finished shop.
export function createShop({ ways = deliveries, only = Object.keys(ways) } = {}) {
  const chosen = only.map(id => { if (!Object.hasOwn(ways, id)) throw new Error('Unknown way of delivery: ' + id); return [id, ways[id]]; });
  return {
    offers: order => chosen.filter(([, way]) => way.possible(order))
      .map(([id, way]) => ({ id, label: way.label, icon: way.icon, cents: way.price(order) }))
      .sort((a, b) => a.cents - b.cents),
  };
}`,
        notes: [
          'The table is handed in and only has a default. This is dependency injection, and the test with the boat lives on it.',
          'What is not possible is not offered at all. So nobody has to deal with a price of `null`.'
        ] },
      { label: 'WeightInput.jsx: a true stand-in, and a false one', lang: 'jsx',
        code: `// Both look nice. Only one of them can stand in for an <input>.
export function PrettyInput({ value, onChange }) {
  return <span className="weight"><input value={value} onChange={e => onChange(e.target.value)} /> g</span>;
}

export function WeightInput({ className, ...rest }) {
  return <span className={className}><input inputMode="numeric" {...rest} /> g</span>;
}`,
        notes: [
          'Since React 19, `ref` is an ordinary prop, so it travels along in `...rest`. Before that one needed `forwardRef`.',
          '`PrettyInput` gives a string to `onChange`. This is allowed, but then please under another name, such as `onValueChange`.'
        ] },
      { label: 'solid.test.js: nothing has changed, and the promise', lang: 'js',
        code: `import { test, expect, describe } from 'vitest';
import * as old from './before.js';
import { deliveries } from './deliveries.js';
import { fromHarbour, fromMalabar } from './suppliers.js';
import { createShop } from './shop.js';

let seed = 11; const rnd = n => (seed = (seed * 16807) % 2147483647) % n;
const some = () => ({ grams: rnd(35000), km: rnd(20) });

test('rebuilt, but nothing has changed: 5,000 invented orders', () => {
  for (let i = 0; i < 5000; i++) for (const id of ['post', 'bike', 'pickup']) {
    const order = { ...some(), delivery: id }, way = deliveries[id];
    expect([way.price(order), way.label, way.icon, way.possible(order)]).toEqual([old.price(order), old.label(order), old.icon(order), old.possible(order)]);
  }
});
test('and the old one: an unknown way costs undefined, and looks like picking up', () => {
  const order = { delivery: 'drone', grams: 100, km: 1 }; expect(old.price(order)).toBeUndefined(); expect(old.label(order)).toBe('I will pick it up');
});

// What each way of delivery promises. New ones are asked the same.
export function keepsItsPromise(way) {
  for (let i = 0; i < 500; i++) {
    const order = Object.freeze(some()); if (!way.possible(order)) continue;
    const cents = way.price(order); if (!Number.isInteger(cents) || cents < 0) return \`price \${cents} at \${order.grams} g\`;
    if (way.price({ ...order, grams: order.grams + 100 }) < cents) return 'heavier is cheaper';
  }
  return typeof way.label === 'string' && way.label ? 'yes' : 'no label';
}
describe('promise', () => {
  test.each(Object.keys(deliveries))('%s keeps it', id => expect(keepsItsPromise(deliveries[id])).toBe('yes'));
  test('a drone that says null above 2 kilos does not', () => {
    const drone = { label: 'Drone', icon: 'drone', possible: () => true, price: ({ grams }) => grams > 2000 ? null : 900 };
    expect(keepsItsPromise(drone)).toMatch(/^price null at/);
    expect(keepsItsPromise({ ...drone, possible: ({ grams }) => grams <= 2000, price: () => 900 })).toBe('yes');
  });
});
test('a new way is one entry, and no other file is touched', () => {
  const shop = createShop({ ways: { ...deliveries, boat: { label: 'By boat', icon: 'boat', possible: ({ km }) => km > 5, price: () => 700 } } });
  expect(shop.offers({ grams: 400, km: 6 }).map(o => o.id)).toEqual(['pickup', 'post', 'bike', 'boat']);
});
test('two suppliers, one shape', () => {
  const a = fromHarbour({ items: [{ product_name: ' Cumin ', eur_per_kg: '14,50' }] }), b = fromMalabar([{ spice: 'Cumin', price_100g: 1.45, stock: 'some' }, { spice: 'Mace', price_100g: 9, stock: 'none' }]);
  expect(a).toEqual([{ name: 'Cumin', centsPerKg: 1450 }]); expect(b).toEqual(a);
});
test('a broken price is noticed at the border', () => expect(() => fromHarbour({ items: [{ product_name: 'Mace', eur_per_kg: 'on request' }] })).toThrow('not a price: on request'));
test('the factory refuses what it does not know', () => { expect(() => createShop({ only: ['rocket'] })).toThrow('rocket'); expect(() => createShop({ only: ['constructor'] })).toThrow('constructor'); expect(createShop({ only: ['pickup'] }).offers({ grams: 1, km: 1 })).toHaveLength(1); });`,
        notes: [
          'All 10 passed, and 3 more for the inputs, with Vitest 5.1.2, React 19.3.1 and jsdom.',
          '`keepsItsPromise` answers with a sentence. So the test says at once **what** is broken.'
        ] }
    ],
    demos: [
      {
        title: 'The drawer: which ways are there today?',
        intro: 'Tick the ways of delivery for this shop, and change the weight and the distance. No line of the shop itself changes.',
        markup: `<div class="demo-controls sd-ways"></div><div class="demo-controls"><label>Weight in kg <input type="range" class="sd-kg" min="0.5" max="35" step="0.5" value="2"></label><label>Distance in km <input type="range" class="sd-km" min="0" max="20" value="6"></label></div>
          <div class="demo-stage"><ul class="sd-list"></ul></div><p class="demo-readout sd-read" aria-live="polite"></p>`,
        css: '.sd-list{list-style:none;margin:0;padding:0;display:grid;gap:6px}.sd-list li{border:1px solid #8791a7;border-left:6px solid #34d399;border-radius:8px;padding:6px 10px;display:flex;justify-content:space-between;gap:10px}:root[data-theme="light"] .sd-list li{border-left-color:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const WAYS = {
            post: { label: 'By post', possible: o => o.grams <= 30000, price: o => 390 + Math.max(0, Math.ceil((o.grams - 500) / 500)) * 120 },
            bike: { label: 'Cargo bike, today', possible: o => o.km <= 12 && o.grams <= 20000, price: o => 250 + Math.max(0, o.km - 3) * 80 },
            pickup: { label: 'I will pick it up', possible: () => true, price: () => 0 },
            boat: { label: 'By boat', possible: o => o.km > 5, price: () => 700 },
            drone: { label: 'Drone', possible: o => o.grams <= 2000 && o.km <= 8, price: () => 900 }
          };
          const box = Object.entries(WAYS).map(([id, w]) => { const i = G.el('input', { type: 'checkbox', value: id }); i.checked = id !== 'boat' && id !== 'drone'; i.addEventListener('change', draw); return [i, G.el('label', {}, i, ' ' + w.label)]; });
          G.put($('.sd-ways'), ...box.map(b => b[1]));
          function draw() {
            const order = { grams: +$('.sd-kg').value * 1000, km: +$('.sd-km').value }, on = box.filter(([i]) => i.checked).map(([i]) => WAYS[i.value]);
            const offers = on.filter(w => w.possible(order)).map(w => ({ label: w.label, cents: w.price(order) })).sort((a, b) => a.cents - b.cents);
            G.put($('.sd-list'), ...offers.map(o => G.el('li', {}, G.el('span', {}, o.label), G.el('b', {}, o.cents ? '€' + (o.cents / 100).toFixed(2) : 'free'))));
            G.put($('.sd-read'), order.grams / 1000 + ' kg over ' + order.km + ' km: ' + offers.length + ' of ' + on.length + ' ways are possible.' + (on.length === offers.length ? '' : ' Not today: ' + on.filter(w => !w.possible(order)).map(w => w.label).join(', ') + '.'));
          }
          ['.sd-kg', '.sd-km'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'Add the drone and raise the weight above 2 kg. It disappears, because it says itself what is possible. In the old version there would have been an if for that in four places.'
      },
      {
        title: 'Does it keep the promise?',
        intro: 'Six new entries have been handed in. Ask each of them the same questions, 500 times with invented orders.',
        markup: `<div class="demo-controls"><label>Entry <select class="sp-pick"></select></label><button type="button" class="sp-go">Ask 500 times</button></div>
          <div class="demo-stage"><p><code class="sp-code"></code></p><ul class="sp-list"></ul></div><p class="demo-readout sp-read" aria-live="polite"></p>`,
        css: '.sp-code{overflow-wrap:anywhere}.sp-list{list-style:none;margin:0;padding:0;display:grid;gap:4px}.sp-list li{border-left:4px solid #34d399;padding-left:10px}.sp-list li.sp-no{border-color:#f87171}:root[data-theme="light"] .sp-list li{border-color:#047857}:root[data-theme="light"] .sp-list li.sp-no{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), yes = () => true;
          const E = [['Boat', 'price: () => 700', { possible: yes, price: () => 700 }], ['Drone', 'price: o => o.grams > 2000 ? null : 900', { possible: yes, price: o => o.grams > 2000 ? null : 900 }], ['Taxi', 'price: o => 300 + o.km * 82.5', { possible: yes, price: o => 300 + o.km * 82.5 }], ['Pigeon', 'price: o => 900 - o.grams / 100', { possible: yes, price: o => 900 - Math.floor(o.grams / 100) }], ['Neighbour', 'price: o => { o.grams = 0; return 100; }', { possible: yes, price: o => { o.grams = 0; return 100; } }], ['Drone, honest', 'possible: o => o.grams <= 2000, price: () => 900', { possible: o => o.grams <= 2000, price: () => 900 }]];
          G.put($('.sp-pick'), ...E.map(([n], i) => G.el('option', { value: String(i) }, n)));
          const show = () => { G.put($('.sp-code'), E[+$('.sp-pick').value][1]); G.put($('.sp-list')); G.put($('.sp-read'), 'Not asked yet.'); };
          $('.sp-pick').addEventListener('change', show);
          $('.sp-go').addEventListener('click', () => {
            const [name, , way] = E[+$('.sp-pick').value]; let seed = 7, asked = 0; const rnd = n => (seed = (seed * 16807) % 2147483647) % n, bad = {};
            for (let i = 0; i < 500; i++) {
              const o = { grams: 100 + rnd(9000), km: rnd(20) }, before = o.grams; if (!way.possible(o)) continue; asked++;
              const c = way.price(o); if (!Number.isInteger(c)) bad.whole ??= 'it said ' + c + ' at ' + before + ' g and ' + o.km + ' km'; else if (c < 0) bad.minus ??= 'it said ' + c + ' at ' + before + ' g';
              if (o.grams !== before) { bad.touch ??= 'grams were ' + before + ' and then ' + o.grams; o.grams = before; }
              const more = way.price({ grams: before + 1000, km: o.km }); if (typeof c === 'number' && typeof more === 'number' && more < c) bad.less ??= before + ' g cost ' + c + ', and ' + (before + 1000) + ' g cost ' + more;
            }
            const Q = [['whole', 'a price in whole cents'], ['minus', 'never negative'], ['less', 'heavier is never cheaper'], ['touch', 'leaves the order alone']];
            G.put($('.sp-list'), ...Q.map(([k, t]) => G.el('li', { class: bad[k] ? 'sp-no' : '' }, (bad[k] ? 'broken: ' : 'kept: ') + t + (bad[k] ? ' (' + bad[k] + ')' : ''))));
            const n = Object.keys(bad).length; G.put($('.sp-read'), name + ': asked for ' + asked + ' possible orders, ' + (n ? n + (n === 1 ? ' promise' : ' promises') + ' broken. It must not go into the table.' : 'all promises kept. It may go in.'));
          });
          show();
        },
        read: 'Compare the two drones. The honest one says beforehand what it cannot do, and then keeps its word. This is the L in SOLID.'
      }
    ],
    mistakes: [
      { wrong: 'Reciting five definitions.', right: 'One annoyance from your own work for each letter.' },
      { wrong: 'An else for everything unknown.', right: 'Refuse what you do not know, with an error.' },
      { wrong: 'Rebuilding and adding in one commit.', right: 'First rebuild with green tests, then add.' },
      { wrong: 'A pretty component that swallows ref and onBlur.', right: '{...rest}, and one test for all stand-ins.' },
      { wrong: 'eur_per_kg in the components.', right: 'Translate it once, where the data comes in.' },
      { wrong: 'A factory for a single product.', right: 'Wait for the third case.' },
      { wrong: '<Label customer={customer} />', right: '<Label name={…} grams={…} />' }
    ],
    say: [
      'I explain SOLID by the pain that it prevents: many reasons in one file, many files for one addition, stand-ins that surprise, too many props, and foreign field names everywhere.',
      'A growing if becomes a table: each way is an object that answers the same questions. That is the strategy pattern. Beforehand I write down with tests what the code does today.',
      'An adapter translates foreign data once, at the border, and is strict there. A factory decides in one place what is created.',
      'With two cases I leave the if. An abstraction costs every reader one more jump, so it has to have deserved it.'
    ],
    follow: [
      ['What is the difference between strategy and polymorphism with classes?', 'The thought is the same: different things answer the same question. With classes, each way would inherit from a class Delivery and override price. In JavaScript an object with functions does the same with less ceremony, and one can hand it in, spread it and test it. I would take classes if each way had a state of its own that changes, for example a connection that has to be opened and closed. For calculating prices there is nothing like that.'],
      ['Where is the border between an adapter and a check of the data?', 'I do both in the same place, but one after the other. First the check: is it at all what they promised? For this I like to use a schema, for example with Zod. Then the translation into my shape. If I only translate, a missing field becomes undefined and travels on. If I only check, their names remain in my code. The result of both is an object that everybody inside can trust, and that is why nobody there needs to check anything any more.'],
      ['How do you use the strategy pattern in React?', 'As a table of components: const View = { list: ListView, map: MapView }[view], and then <View items={items} />. Beforehand I decide what happens with an unknown name. Important: the table stands outside of the component, otherwise everything is new at each draw. And if each view needs different props, this is a sign that they are not the same strategy after all. Then I would rather write two branches.'],
      ['When does SOLID get in the way?', 'When something is supposed to be thrown away, and when nobody knows yet what it will become. In the first two weeks of a new idea I write it into one file and copy without shame. If I cut too early, I cut in the wrong place, and moving a wrong border is more expensive than drawing a missing one. The time for it comes when the same change is needed in the third place, or when a second team begins to use it.'],
      ['How do you convince a team of this?', 'Not with the word. I take the next task that comes anyway, such as the boat, and show the change of it twice: four files in the old way, one in the new. Then I ask which of the two they would rather review. If the difference is small, I leave it. This is important, because otherwise it becomes a matter of faith. And I never announce a week for rebuilding, but rebuild what I have to touch in any case, a little each time.']
    ],
    quiz: [
      ['What does the O in SOLID mean, with the delivery prices?', 'A new way of delivery is one new entry, and no existing line has to be changed.'],
      ['Why is the last else in label() dangerous?', 'An unknown way gets the text "I will pick it up", without any error.'],
      ['What do you do before you rebuild old code?', 'Write tests that note what it does today, for example with many invented orders.'],
      ['A drone returns null for heavy parcels. Which letter does it break?', 'The L. It cannot stand in for the others. Better: it says possible: false.'],
      ['Where does the adapter belong?', 'At the border where the foreign data comes in, and only there.'],
      ['What is the difference between a factory and a facade?', 'The factory decides what is created. The facade hides several steps behind one call.'],
      ['When does the cut by question suit better than the cut by way?', 'When new questions are added more often than new ways.']
    ],
    takeaways: [
      'Begin with the pain, not with the letter.',
      'What changes together belongs together.',
      'A growing if is a table.',
      'First the tests, then the rebuilding.',
      'A stand-in must not surprise.',
      'Foreign names stay outside.',
      'Ask for little.',
      'Two cases are an if.'
    ],
    related: ['dependency-injection', 'plugin-pipeline', 'component-api-design', 'staff-tech-debt-business', 'frontend-api-client'],
    staff: [
      'Let the history of the files show you the cut.',
      'Hand out the promise as a test.',
      'Rather double twenty lines than thirty props.',
      'Once a quarter, delete a layer.'
    ],
    sources: [
      ['Robert C. Martin: Solid relevance', 'https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html'],
      ['Refactoring.Guru: Strategy', 'https://refactoring.guru/design-patterns/strategy'],
      ['Refactoring.Guru: Adapter', 'https://refactoring.guru/design-patterns/adapter'],
      ['Refactoring.Guru: Factory method', 'https://refactoring.guru/design-patterns/factory-method'],
      ['Martin Fowler: Workflows of refactoring', 'https://martinfowler.com/articles/workflowsOfRefactoring/'],
      ['Sandi Metz: The wrong abstraction', 'https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction']
    ],
    portal: {
      good: [
        'SOLID by pain: S one reason to change (calculate ≠ draw); O new way = one entry, not four ifs; L a stand-in keeps the promise (PrettyInput loses label, ref, onBlur → {...rest}); I ask for name and grams, not the customer; D translate foreign names once, at the border.',
        'Strategy = object of functions chosen by name; adapter = toMyShape(theirs), strict; factory = decides what is created and refuses the unknown (Object.hasOwn). Rebuild: tests that note today’s behaviour, then small steps, then add. One contract test for all entries. Two cases → if.'
      ],
      code: { lang: 'js', tags: ['solid', 'design patterns', 'refactoring'], src: "// Strategy: every way answers the same questions\nconst deliveries = {\n  post:   { label: 'By post',    possible: o => o.grams <= 30000, price: o => 390 + Math.max(0, Math.ceil((o.grams - 500) / 500)) * 120 },\n  bike:   { label: 'Cargo bike', possible: o => o.km <= 12,       price: o => 250 + Math.max(0, o.km - 3) * 80 },\n  pickup: { label: 'Pick it up', possible: () => true,            price: () => 0 },\n};\n\n// Factory: decides what this shop is made of, refuses the unknown\nfunction createShop({ ways = deliveries, only = Object.keys(ways) } = {}) {\n  const chosen = only.map(id => { if (!Object.hasOwn(ways, id)) throw new Error('Unknown: ' + id); return [id, ways[id]]; });\n  return { offers: o => chosen.filter(([, w]) => w.possible(o)).map(([id, w]) => ({ id, label: w.label, cents: w.price(o) })) };\n}\n\n// Adapter: their shape -> ours, once, and strict\nconst cents = t => { const n = Number(String(t).replace(',', '.')); if (!Number.isFinite(n) || n < 0) throw new TypeError('not a price: ' + t); return Math.round(n * 100); };\nconst fromHarbour = list => list.items.map(i => ({ name: i.product_name.trim(), centsPerKg: cents(i.eur_per_kg) }));\n\n// Contract: the same questions for every entry (Liskov)\nfunction keepsItsPromise(way, orders) {\n  for (const o of orders.filter(way.possible)) {\n    const c = way.price(Object.freeze({ ...o }));\n    if (!Number.isInteger(c) || c < 0) return `price ${c} at ${o.grams} g`;\n  }\n  return 'yes';\n}\n\n// A true stand-in for <input>: pass on everything\nconst WeightInput = ({ className, ...rest }) => <span className={className}><input inputMode=\"numeric\" {...rest} /> g</span>;" }
    }
  });
})();
