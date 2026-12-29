(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('ts-branded-zod', {
    schema: 3,
    id: 'ts-branded-zod',
    track: 'ts',
    order: 5,
    level: 'Hard',
    title: 'Branded types, type-safe APIs and runtime validation with Zod',
    concepts: ['typescript', 'branded types', 'zod', 'runtime validation', 'api types'],
    verified: '2026-12-29',
    goal: 'After this guide you can check data from outside with one description, get the type from it for free, and stop two ids from being mixed up.',
    ask: ['Which data come from outside: server, form, address, storage?', 'What should happen if they are wrong?', 'Which texts look the same but mean different things?', 'How important is the size of the JavaScript?'],
    plain: 'TypeScript shows no error. Still, the page says: "Total: 205" instead of 25. The server had sent the price as text, `"20"`, and `"20" + 5` is `"205"`. Why did TypeScript not notice anything?',
    start: {
      know: 'You know types such as `{ name: string }`, and that `response.json()` brings data from the server.',
      need: 'TypeScript checks your **code**, not your **data**. Before the program runs, all types are removed. So for data from outside you need a second check, one that really runs. Zod does this, and gives you the type in addition.'
    },
    words: [
      ['Runtime', 'The time while the program is running.'], ['Assertion', '`as X`: a claim, not a check.'], ['unknown', 'The honest type for "I do not know yet".'], ['Schema', 'A description of how data must look.'], ['parse', 'Check, and throw if something is wrong.'], ['safeParse', 'Check, and return the result.'], ['z.infer', 'Gets the type out of the schema.'], ['Coerce', 'Turn into another type while checking.'], ['Branded type', 'A type with a label that only the check gives.'], ['Border', 'The place where data come in from outside.'],
      ['Discriminated union (Zod)', 'Several shapes in one list. One field says which one it is.']
    ],
    big: [
      { figure: 'border' },
      { ordered: ['Where you only believe.', 'Describe the data once.', 'Throw or return?', 'Careful with converting.', 'A label against mixing up.', 'Only at the border, and what it costs.'] }
    ],
    lesson: [
      {
        title: 'Where you only believe',
        body: [
          { word: ['Runtime', 'When the program runs, there are no types any more. What remains is plain JavaScript.'] },
          { word: ['Assertion', '`(await response.json()) as Product` tells TypeScript: "Believe me." It checks nothing. If the server sends something else, the mistake appears somewhere completely different:'] },
          { play: { id: 'believe', title: 'Try it: the mistake shows up later', js: "// const product = (await response.json()) as Product\nconst product = JSON.parse('{ \"name\": \"Pen\", \"price\": \"20\" }');\n\nconst withShipping = p => p.price + 5;\nconst inTwoParts = p => p.price / 2;\nconsole.log('with shipping:', withShipping(product), '(expected 25)');\nconsole.log('half of it:   ', inTwoParts(product), '(right by chance)');\nconsole.log([product, { name: 'Bag', price: 9 }].sort((a, b) => a.price > b.price ? 1 : -1).map(p => p.name));", task: 'No line throws an error. How long would you search if the page were large?' } },
          { word: ['unknown', 'The honest type. `const data: unknown = await response.json()`. TypeScript then lets you do nothing with it before you have checked.'] },
          { think: { q: 'The server is our own, and we know what it sends. Do we still have to check?', a: 'It is worth it. Servers are changed, too, and by other people. Without the check you notice it only when customers complain.' } }
        ]
      },
      {
        title: 'Describe once',
        body: [
          { word: ['Schema', 'A description of the data that exists **while the program is running**:'] },
          { word: ['z.infer', 'And from the same description you get the type. So the two can never drift apart:'] },
          { lines: { title: 'product.ts', lang: 'ts', rows: [
            ['import { z } from \'zod\';', 'The library that checks data while the program runs.'],
            ['export const Product = z.object({', 'The description of a product. It exists while the program runs.'],
            ['  id: z.string().min(1),', 'A text with at least one character.'],
            ['  name: z.string(),', 'Any text.'],
            ['  price: z.number().nonnegative(),', 'A number that is not negative.'],
            ['  color: z.enum([\'red\', \'blue\']).optional(),', 'One of two texts. `optional` means that it may be missing.'],
            ['});', ''],
            ['export type Product = z.infer<typeof Product>;', 'Derive the TypeScript type from the description. So you write it only once.'],
            ['// { id: string; name: string; price: number; color?: \'red\' | \'blue\' }', 'This is what comes out.']
          ] } },
          'What does such a schema do inside? It is less than you think:',
          { play: { id: 'mini', title: 'Try it: a tiny Zod', js: "const string = v => typeof v === 'string' ? [] : ['is no text'];\nconst number = v => typeof v === 'number' ? [] : ['is no number'];\nconst object = shape => v => v === null || typeof v !== 'object' ? ['is no object']\n  : Object.entries(shape).flatMap(([key, check]) => check(v[key]).map(problem => key + ' ' + problem));\n\nconst Product = object({ name: string, price: number, maker: object({ city: string }) });\n\nconsole.log(Product({ name: 'Pen', price: 20, maker: { city: 'Pune' } }));\nconsole.log(Product({ name: 'Pen', price: '20', maker: {} }));\nconsole.log(Product(null));", task: 'Add `list(check)`: every element must pass, and the problem should name its number.' } },
          { think: { q: 'Someone keeps an `interface Product` beside the schema. What will happen?', a: 'One day only one of the two is changed. Then the type claims something other than what is checked. Always take `z.infer`.' } }
        ]
      },
      {
        title: 'Shapes in shapes, and either-or',
        body: [
          'Real data are nested. A schema can contain others, as an object can contain others:',
          { lines: { title: 'order.ts', lang: 'ts', rows: [
            ['const Address = z.object({ street: z.string(), city: z.string() });', 'A small description for an address.'],
            ['const Order = z.object({', 'The description of an order.'],
            ['  id: z.string(),', 'The id is a text.'],
            ['  to: Address,', 'One description inside another.'],
            ['  lines: z.array(z.object({', 'A list of objects.'],
            ['    product: z.string(),', 'Each line has a product …'],
            ['    amount: z.number().int().positive(),', '… and an amount: a whole number above zero.'],
            ['  })).min(1),', 'There must be at least one line.'],
            ['  note: z.string().nullable(),', 'A text or `null`. The field itself must exist.'],
            ['});', '']
          ] } },
          "If something is wrong deep inside, the message contains the **way** to it: `path: ['lines', 2, 'amount']`. So you can show it at the third line of the form.",
          'Now either-or. A payment is a card **or** a bank transfer, and each has other fields:',
          { word: ['Discriminated union (Zod)', 'You name the field that decides. Zod looks there first and then checks only the fitting shape.'] },
          { lines: { title: 'Payment', lang: 'ts', rows: [
            ["const Payment = z.discriminatedUnion('kind', [", '`kind` decides.'],
            ["  z.object({ kind: z.literal('card'), last4: z.string().length(4) }),", 'Case 1.'],
            ["  z.object({ kind: z.literal('transfer'), iban: z.string() }),", 'Case 2.'],
            [']);', 'The end.'],
            ['type Payment = z.infer<typeof Payment>;', 'A discriminated union, as you know it. A `switch` over `kind` works.']
          ] } },
          'There is also the plain `z.union([A, B])`. It tries one after the other. If none fits, you get the messages of **all**: "last4 is missing" and "iban is missing", although only one of them is meant. With the decisive field you get one clear message.',
          { play: { id: 'union', title: 'Try it: why the deciding field helps', task: "Send `{ kind: 'cash' }`. Which message is more useful?", js: "const card = x => typeof x.last4 === 'string' && x.last4.length === 4 ? [] : ['last4: 4 digits'];\nconst transfer = x => typeof x.iban === 'string' ? [] : ['iban: is missing'];\n\nconst union = x => { const all = [card(x), transfer(x)]; return all.some(p => p.length === 0) ? 'ok' : all.flat().join(' | '); };\nconst byKind = x => { const check = { card, transfer }[x.kind]; return check ? (check(x).join(' | ') || 'ok') : 'kind: must be card or transfer'; };\n\nconst wrong = { kind: 'card', last4: '12' };\nconsole.log('union:        ', union(wrong));\nconsole.log('discriminated:', byKind(wrong));" } },
          'Two more helpers save repeating: `Product.pick({ id: true })` takes only some fields, and `Product.partial()` makes all optional, for example for "change something".',
          { think: { q: 'The server sends a new kind `wallet`, which your page does not know. What happens?', a: 'The check fails, and the whole order is refused. If you want to be prepared, add a last case for unknown kinds, and show "Another way of paying".' } }
        ]
      },
      {
        title: 'Throw or return?',
        body: [
          { word: ['parse', 'Gives the checked data or **throws**. Right where a mistake is a surprise: the answer of a server.'] },
          { word: ['safeParse', 'Gives an object with `success`. Right where a mistake is **normal**: a form.'] },
          { lines: { title: 'both', lang: 'ts', rows: [
            ['// server: surprise. Throw, report, show the error page', 'The first case: data from your own server. If it is wrong, something is broken.'],
            ['export async function loadProduct(id: string): Promise<Product> {', 'The function promises a real `Product`.'],
            ['  const response = await fetch(\'/api/products/\' + id);', 'Ask the server and wait for the answer.'],
            ['  if (!response.ok) throw new Error(\'server answered \' + response.status);', 'A bad status is an error.'],
            ['  const data: unknown = await response.json();', 'We do not know yet what this is, so its type is `unknown`.'],
            ['  return Product.parse(data);', 'Check it. If something is wrong, `parse` throws an error.'],
            ['}', ''],
            ['// form: normal. Show the messages at the fields', 'The second case: input from a person. Mistakes are normal here.'],
            ['const result = Product.safeParse(input);', '`safeParse` never throws. It gives back a result object.'],
            ['if (!result.success) {', 'Ask whether it went well.'],
            ['  const messages = z.flattenError(result.error).fieldErrors;', 'Get the messages, sorted by field.'],
            ['}', '']
          ] } },
          { demo: 0 },
          { think: { q: 'In a list of 50 products a single one is broken. Should the page show nothing?', a: 'That is a decision. Often better: check each one separately, show the 49 good ones, and report the broken one.' } }
        ]
      },
      {
        title: 'Careful with converting',
        body: [
          { word: ['Coerce', 'In forms and addresses everything is text. `z.coerce.number()` makes a number out of it. Practical, but with a trap:'] },
          { play: { id: 'coerce', title: 'Try it: what Number does', js: "// z.coerce.number() calls Number(value)\nfor (const typed of ['20', ' 20 ', '', '20 kg', null]) {\n  console.log(JSON.stringify(typed).padEnd(8), '->', Number(typed));\n}\n\nconst price = typed => {\n  if (typeof typed !== 'string' || typed.trim() === '') return 'please enter a price';\n  const n = Number(typed);\n  return Number.isNaN(n) ? 'this is no number' : n;\n};\nconsole.log(['20', '', '20 kg'].map(price));", task: 'Which of the five results is the most dangerous, and why?' } },
          'An **empty field becomes 0**, and that is a valid price. So first demand that something is there:',
          { code: { label: 'in the schema', lang: 'ts', src: "const PriceField = z.string().trim().min(1, 'Please enter a price')\n  .transform(Number)\n  .pipe(z.number('This is no number').nonnegative('Not below zero'));" } },
          { think: { q: 'And `z.coerce.boolean()` with the text `"false"`?', a: 'Gives `true`, since every text that is not empty counts as true. Better `z.stringbool()` or a comparison with `"true"`.' } }
        ]
      },
      {
        title: 'A label against mixing up',
        body: [
          'A second problem: a product number and an order number are both `string`. TypeScript lets you mix them up:',
          { lines: { title: 'No error', lang: 'ts', rows: [
            ['function cancelOrder(id: string) { … }', 'Accepts any text.'],
            ['cancelOrder(product.id);', 'Wrong! But string is string.']
          ] } },
          { word: ['Branded type', 'Stick a label on it that exists only for TypeScript. Only the check may give it:'] },
          { lines: { title: 'ids.ts', lang: 'ts', rows: [
            ['export const ProductId = z.string().regex(/^P-\\d+$/).brand<\'ProductId\'>();', 'A product number begins with `P-`. `brand` puts an invisible label on the type.'],
            ['export const OrderId = z.string().regex(/^O-\\d+$/).brand<\'OrderId\'>();', 'An order number begins with `O-` and has another label.'],
            ['export type ProductId = z.infer<typeof ProductId>;', 'The type for product numbers.'],
            ['export type OrderId = z.infer<typeof OrderId>;', 'The type for order numbers.'],
            ['function cancelOrder(id: OrderId) { /* … */ }', 'This function accepts only order numbers.'],
            ['cancelOrder(OrderId.parse(\'O-7\'));', 'Correct: checked and labelled.'],
            ['// cancelOrder(ProductId.parse(\'P-7\'));', 'An error, because the label is a different one. In both cases it is a text, so without the label nobody would notice.'],
            ['// cancelOrder(\'O-7\');', 'An error, because a bare text was never checked.']
          ] } },
          { stepper: 'label' },
          'While running, `OrderId` is a completely ordinary text. The label costs nothing.',
          { think: { q: 'Why should nobody write `id as OrderId`?', a: 'Then the label says "checked" although nobody has checked. It is worth something only if it comes from one single place.' } }
        ]
      },
      {
        title: 'Only at the border',
        body: [
          { word: ['Border', 'Where data come in: network, form, address, `localStorage`, environment variables. Check **there**, once. Inside, the type is the proof, and nobody has to check again.'] },
          { demo: 1 },
          'And what does it cost? Computing time hardly matters. The **size** does: the whole of Zod is some dozens of kilobytes in the browser. There is `zod/mini` for a few kilobytes. Or you check on the server only, where size does not matter.',
          'One more thing: describe only the fields you **use**. Then an additional field from the server breaks nothing.',
          { think: { q: 'Should you also check in every small function, to be on the safe side?', a: 'No. It is slow and long. And it tells the reader that you cannot rely on the types here. One strong border instead of a hundred weak ones.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A brand without Zod', body: [
        '`type OrderId = string & { readonly __brand: \'OrderId\' }`, and a function that checks and then writes `as OrderId`. This one place may do that.'
      ] },
      { title: 'Unknown fields', body: [
        '`z.object` leaves them out of the result. `z.strictObject` reports them, good for configuration files. `z.looseObject` lets them through.'
      ] },
      { title: 'Alternatives', body: [
        'Valibot (very small), ArkType, or a type guard written by hand. Many libraries accept all of them through the common interface "Standard Schema".'
      ] },
      { title: 'Types directly from the server?', body: [
        'With tRPC or generated types from OpenAPI, both sides match while writing. A check while running remains sensible, since an old server or an old tab can still answer.'
      ] }
    ],
    walk: [
      'Check environment variables when starting. This finds mistakes in the first second rather than at the first customer:',
      { code: { label: 'env.ts', lang: 'ts', src: "import { z } from 'zod';\n\nconst Env = z.object({\n  DATABASE_URL: z.url(),\n  PORT: z.string().regex(/^\\d+$/).transform(Number).default(3000),\n  MODE: z.enum(['test', 'live']),\n});\n\nexport function readEnv(source: Record<string, string | undefined>) {\n  const result = Env.safeParse(source);\n  if (!result.success) throw new Error('Wrong settings:\\n' + z.prettifyError(result.error));\n  return result.data;\n}" } },
      'And a list in which one broken entry does not spoil everything:',
      { code: { label: 'load-list.ts', lang: 'ts', src: "import { z } from 'zod';\n\nexport function goodOnes<T>(schema: z.ZodType<T>, data: unknown, report: (text: string) => void): T[] {\n  return z.array(z.unknown()).parse(data).flatMap((entry, index) => {\n    const result = schema.safeParse(entry);\n    if (result.success) return [result.data];\n    report('entry ' + index + ': ' + z.prettifyError(result.error));\n    return [];\n  });\n}" } },
      { lines: { title: 'Line by line', lang: 'ts', rows: [
        ['z.array(z.unknown()).parse(data)', 'It must at least be a list. Otherwise throw.'],
        ['schema.safeParse(entry)', 'Each one for itself.'],
        ['return [result.data] … return []', '`flatMap`: one or none.'],
        ['report(…)', 'Silently leaving out would be dangerous. Someone must hear of it.']
      ] } },
      { play: { id: 'list', title: 'The same idea without Zod', js: "const isProduct = v => typeof v?.name === 'string' && typeof v?.price === 'number';\n\nfunction goodOnes(check, data, report) {\n  if (!Array.isArray(data)) throw new Error('is no list');\n  return data.flatMap((entry, i) => check(entry) ? [entry] : (report('entry ' + i + ' is broken'), []));\n}\nconst answer = [{ name: 'Pen', price: 20 }, { name: 'Bag', price: '900' }, { name: 'Book', price: 150 }];\nconsole.log(goodOnes(isProduct, answer, console.log));\ntry { goodOnes(isProduct, { error: 'x' }, console.log); } catch (e) { console.log(e.message); }", task: 'If more than a tenth of the entries are broken, it should throw. Why is this sensible?' } }
    ],
    mistakes: [
      { wrong: '`(await response.json()) as Product`, "so I have a product".', right: 'You have a claim. Take `unknown` and check.' },
      { wrong: 'An interface beside the schema.', right: '`z.infer`, one truth.' },
      { wrong: '`z.coerce.number()` for a form field.', right: 'An empty field becomes 0. First demand something.' },
      { wrong: '`parse` in a form.', right: '`safeParse` and messages at the fields.' },
      { wrong: '`as OrderId` wherever it is needed.', right: 'Only the check gives the label.' },
      { wrong: '`z.union` for shapes with a deciding field.', right: "`z.discriminatedUnion('kind', …)`. It is quicker and gives one clear message." }
    ],
    say: [
      'Types are removed before the program runs. An `as` after `json()` is therefore only a claim. I take data from outside as `unknown` and check them where they come in.',
      'With Zod I write one schema: it checks while running, and with `z.infer` I get the type from it.',
      'With a server I use `parse` and report the error, with forms `safeParse` and show messages.',
      'Against mixing up ids I use branded types. The label exists only for TypeScript, and only the check gives it. I check only at the border.'
    ],
    follow: [
      ['Why not a type guard written by hand?', 'For two fields, gladly. For twenty it gets long, and TypeScript does not check whether the guard fits the type.'],
      ['How do you treat amounts of money?', 'As an integer in the smallest unit, with a brand such as `Paise`. Then nobody adds rupees and paise.'],
      ['What do you do if the server changes a field?', 'The check reports at the border at once, with the name of the field. With optional new fields nothing happens at all.'],
      ['Do you use the same schema in the browser and on the server?', 'Yes, for forms. In the browser for quick messages, on the server because you may not trust the browser.'],
      ['What is the difference between `z.union` and `z.discriminatedUnion`?', '`union` tries all shapes and collects all messages. `discriminatedUnion` looks at one field first and checks only the right shape.']
    ],
    quiz: [
      ['Does TypeScript check data while running?', 'No, there are no types any more by then.'],
      ['Which type does unchecked data get?', '`unknown`.'],
      ['How do you get the type from a schema?', '`z.infer<typeof Schema>`.'],
      ['`parse` or `safeParse` for a form?', '`safeParse`.'],
      ['What does `Number("")` give?', '0.'],
      ['What does a brand prevent?', 'Mixing up two things of the same shape.'],
      ["What does `path: ['lines', 2, 'amount']` in a Zod message mean?", 'The field `amount` in the third entry of `lines`.']
    ],
    takeaways: [
      'Types check code, schemas check data.',
      'One description, type for free.',
      'Throw with servers, return with forms.',
      'An empty field is not zero.',
      'Check at the border, trust inside.'
    ],
    figures: [
      {
        id: 'border', viewBox: '0 0 360 190', title: 'One check at the border',
        desc: 'Server, form, address go in as unknown, are checked, and inside typed data.',
        caption: 'Outside nobody knows anything. Inside everybody may rely on the types.',
        svg: `${B(4, 12, 86, 40, 'f-grey', 'server')}${B(4, 72, 86, 40, 'f-grey', 'form')}${B(4, 132, 86, 40, 'f-grey', 'address')}${A('M90 32 L120 74')}${A('M90 92 H118')}${A('M90 152 L120 110')}${T(47, 186, 'unknown', 'd-dim d-small d-mid')}${B(124, 56, 92, 72, 'f-yellow', 'schema', 'checks')}${A('M216 92 H244')}${B(248, 46, 106, 92, 'f-green', 'your app', 'types are true')}${A('M170 128 V154')}${T(170, 172, 'wrong: report', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'label', viewBox: '0 0 360 150', title: 'Where the label comes from',
        desc: 'Text O-7 without label: refused. parse: gets label OrderId. cancelOrder accepts. P-7 has another label: refused.',
        svg: frames([["'O-7'", 'only string', 'refused', 'f-grey', 'A plain text. Nobody has checked it, so the function does not accept it.'], ["'O-7'", 'OrderId', 'accepted', 'f-green', 'After the check it carries the label OrderId.'], ["'P-7'", 'ProductId', 'refused', 'f-red', 'Checked as well, but with another label. No mixing up.']].map(([v, l, r, c, t]) => [t, `${B(16, 36, 120, 60, c, v, l)}${A('M136 66 H176')}${B(182, 36, 162, 60, 'f-blue', 'cancelOrder', 'wants an OrderId')}${T(262, 126, r, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'What does the check say?',
        intro: 'The schema wants: name is a text, price is a number from 0.',
        markup: `<div class="demo-controls"><label>Answer of the server <select class="zc-a"><option value="0">{ name: "Pen", price: 20 }</option><option value="1">{ name: "Pen", price: "20" }</option><option value="2">{ name: "Pen" }</option><option value="3">{ name: "Pen", price: 20, weight: 8 }</option><option value="4">null</option></select></label></div><div class="demo-stage"><p>With <code>as Product</code>: <b class="zc-x"></b></p><p>With the schema: <b class="zc-y"></b></p></div><p class="demo-readout zc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const A = [['25', 'all right', 'Both work.'], ['205', 'price: expected number, received string', 'The claim gives a wrong amount without an error.'], ['NaN', 'price: expected number, received undefined', '"NaN" on the page, and nobody knows from where.'], ['25', 'all right, weight is left out', 'Additional fields do no harm.'], ['crashes somewhere', 'expected object, received null', 'The schema names the place at once.']];
          function draw() { const [x, y, r] = A[+$('.zc-a').value]; G.put($('.zc-x'), 'price + 5 = ' + x); G.put($('.zc-y'), y); G.put($('.zc-r'), r); }
          $('.zc-a').addEventListener('change', draw); draw();
        },
        read: 'The second case is the worst: no error, just a wrong number.'
      },
      {
        title: 'Check here or not?',
        intro: 'Is this place a border?',
        markup: `<div class="demo-stage"><b class="bo-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Check</button><button type="button" data-a="0">Not necessary</button><button type="button" class="bo-n">Next</button></div><p class="demo-readout bo-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['The answer of a third-party API', 1, 'You have no influence on what comes.'], ['A function that adds up two prices', 0, 'The prices were checked when they came in.'], ['Something from localStorage', 1, 'It may come from an old version of your app.'], ['Props of your own component', 0, 'TypeScript checks this while writing.'], ['The number in the address: ?page=2', 1, 'Anybody can type anything there.'], ['Environment variables when starting', 1, 'A typing error is found in the first second.']]; let at = 0;
          function draw() { G.put($('.bo-q'), Q[at][0]); G.put($('.bo-r'), 'Place ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.bo-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Check. ' : 'Not necessary. ')) + w); });
          $('.bo-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Question: could someone other than our own, typed code have written this value?'
      }
    ],
    prereqs: [['unknown', 'any, unknown and guards'], ['ts-types-from-values', 'how a type is made from a value'], ['ts-narrowing-unions', 'narrowing and discriminated unions']],
    related: ['unknown', 'ts-types-from-values', 'ts-typing-react', 'frontend-api-client', 'server-actions-route-handlers'],
    staff: [
      'Describe only the fields that you use, and leave room for new values.',
      'Give both sides one source for the agreement.',
      'Report the field and the kind of mistake, never the value.',
      'Introduce a check first as a report, then as a stop.'
    ],
    sources: [
      ['Zod: Basic usage', 'https://zod.dev/basics'],
      ['Zod: Defining schemas', 'https://zod.dev/api'],
      ['Zod: Formatting errors', 'https://zod.dev/error-formatting'],
      ['Zod Mini', 'https://zod.dev/packages/mini'],
      ['Zod: Codecs', 'https://zod.dev/codecs'],
      ['TypeScript Handbook: Type Compatibility', 'https://www.typescriptlang.org/docs/handbook/type-compatibility.html'],
      ['Standard Schema', 'https://standardschema.dev/']
    ],
    portal: {
      good: ['Types vanish before the data arrive: `(await response.json()) as T` checks nothing. Take data from outside as `unknown`, run a schema at the border, and get the type with `z.infer`. `parse` for servers, `safeParse` for forms.', 'A branded type gives two ids of the same shape different labels. Only the check may give the label, and it does not exist while running. Trap: `z.coerce.number()` turns an empty field into 0.'],
      code: { lang: 'ts', tags: ['zod', 'typescript', 'branded types', 'validation'], src: "const OrderId = z.string().regex(/^O-\\d+$/).brand<'OrderId'>();\nconst Order = z.object({ id: OrderId, total: z.number().nonnegative() });\ntype Order = z.infer<typeof Order>;                    // type and check from one description\n\nconst data: unknown = await response.json();\nconst result = Order.safeParse(data);\nif (!result.success) report(z.prettifyError(result.error));\nelse cancelOrder(result.data.id);                      // accepts only an OrderId" }
    }
  });
})();
