(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('optimistic-add-to-cart-server-actions', {
    schema: 3,
    id: 'optimistic-add-to-cart-server-actions',
    track: 'react',
    order: 36,
    level: 'Hard',
    title: 'Optimistic add-to-cart with Server Actions: races, rollback and double submits',
    concepts: ['react', 'nextjs', 'server-actions', 'useOptimistic', 'forms'],
    verified: '2026-12-29',
    goal: 'After this guide you can build an "add to cart" button that reacts at once, tells the truth when the server refuses, and never adds twice.',
    ask: ['Which number counts in the end? The one from the server.', 'How often does the server refuse, for example because nothing is left?', 'Must it work without JavaScript?', 'What should happen with a double click: once or twice?'],
    plain: 'You click "Add to cart". The server needs 600 milliseconds. The number in the header should change **at once**. But what if the server says: "sold out"? And what if someone clicks twice because nothing seems to happen?',
    start: {
      know: 'You know server actions: a function on the server that a form calls directly.',
      need: 'You show a **guess** before the answer is there. The guess is only laid over the real number, it never replaces it. If the server says no, the guess disappears, and the real number is visible again.'
    },
    words: [
      ['Optimistic', 'Show the expected result before the answer.'], ['Server Action', 'A function on the server that is called from a form.'], ['Transition', 'An update that React marks as "still running".'], ['Pending', 'The action is still running.'], ['Rollback', 'Going back to the old value.'], ['Race', 'Two things at the same time, and the order decides.'], ['Double submit', 'The same wish arrives twice.'], ['Idempotency key', 'A number that says: this is the same wish.'], ['Transaction', 'Several changes in the database, all or none.'],
      ['Optimistic update', 'Show the expected result before the server has confirmed it, and take it back after a refusal.']
    ],
    big: [
      { figure: 'layer' },
      { ordered: ['First the slow and correct version.', 'Lay a guess over it.', 'End the action cleanly.', 'Say why not.', 'The last one in stock: the server decides.', 'The same wish twice.'] }
    ],
    lesson: [
      {
        title: 'First slow and correct',
        body: [
          { word: ['Server Action', 'The function with `"use server"` runs on the server. A form calls it, also without JavaScript:'] },
          { lines: { title: 'actions.js', lang: 'js', rows: [
            ['\'use server\';', 'All functions in this file run on the server.'],
            ['import { updateTag } from \'next/cache\';', 'This function throws away stored data by its tag.'],
            ['export async function addToCart(previous, form) {', '`previous` is the last answer, and `form` contains the fields.'],
            ['  const user = await currentUser();', 'Who is it? Never take this from the form.'],
            ['  if (!user) return { error: \'Please sign in.\' };', 'We expect this case, so there is a message and no error.'],
            ['  const result = await saveLine(user.id, form.get(\'product\'), form.get(\'key\'));', 'Save the line. The `key` makes sure that a repeated click does not count twice.'],
            ['  if (!result.ok) return { error: \'Sold out.\' };', 'No stock left.'],
            ['  updateTag(\'cart-\' + user.id);', 'Throw away the stored cart, so that the page fetches the new number.'],
            ['  return { error: \'\' };', 'An empty text means: everything is fine.'],
            ['}', '']
          ] } },
          { word: ['Pending', 'With `useActionState` you get the last answer and whether it is still running:'] },
          { code: { label: 'AddButton.jsx, first version', lang: 'jsx', src: "'use client';\nconst [state, action, pending] = useActionState(addToCart, { error: '' });\n\n<form action={action}>\n  <input type=\"hidden\" name=\"product\" value={id} />\n  <button disabled={pending}>{pending ? 'Adding …' : 'Add to cart'}</button>\n  <p role=\"alert\">{state.error}</p>\n</form>" } },
          'It is finished. It is just not quick: the number changes after 600 ms.',
          { think: { q: 'Why build this version first?', a: 'It is right in every case, also without JavaScript. The guess afterwards is only decoration. If it fails, this one remains.' } }
        ]
      },
      {
        title: 'Lay a guess over it',
        body: [
          { word: ['Optimistic', 'Show at once what will most probably come.'] },
          { word: ['Transition', 'React knows while an action is running. For exactly this time a guess is valid:'] },
          { lines: { title: 'useOptimistic', lang: 'jsx', rows: [
            ['const [shown, guess] = useOptimistic(', '`shown` is drawn.'],
            ['  count,', 'The **real** number, from the server.'],
            ['  (now, extra) => now + extra,', 'How the guess is calculated.'],
            [');', 'The end of the call.'],
            ['guess(1)', 'In the action. Immediately `shown` is one higher.']
          ] } },
          { stepper: 'life' },
          { word: ['Rollback', 'You need **not** set anything back. When the action is finished, React throws the guess away and shows `count` again. If the server has refused, that is the old number.'] },
          { play: { id: 'layer', title: 'Try it: a guess as a layer', js: "// a small model of useOptimistic\nlet real = 2, guesses = [];\nconst shown = () => guesses.reduce((n, g) => n + g, real);\nconst log = text => console.log(text.padEnd(22), 'real', real, '| shown', shown());\n\nlog('at the beginning');\nguesses.push(1); log('click');\nguesses = [];    log('server: sold out');\n\nguesses.push(1); log('click again');\nreal = 3; guesses = []; log('server: saved');", task: 'Swap the last line: clear the guesses, but do not raise `real`. What does the person see?' } },
          { think: { q: 'Why is `useState` with "in `catch` set back to the old one" worse?', a: 'With two clicks at once you no longer know which value is the old one. With layers, each guess only removes itself.' } }
        ]
      },
      {
        title: 'End it cleanly',
        body: [
          'A frequent mistake: the number jumps to 3, then **back** to 2, although everything was saved. Why?',
          'The guess ends with the action. If the page does not know the new real number at this moment, the old one is shown.',
          'So the action must bring along the new number, before it ends: `updateTag(…)` or `refresh()`. Next.js then sends the freshly drawn page with the answer. The guess disappears, and beneath it stands the real 3.',
          { demo: 0 },
          { think: { q: 'After success the number is suddenly 5 instead of 3. Is this a mistake?', a: 'No. Perhaps the person added two things on their phone. The real number always wins, and that is right.' } }
        ]
      },
      {
        title: 'Say why not',
        body: [
          'If the server refuses, the number goes back by itself. But the person asks: "Did I not click?" So the **reason** must be written next to the button.',
          { list: ['`role="alert"`, so that screen readers read it out', 'next to the button, not in a corner of the page', 'with what you can do now: "Sold out. Notify me when it is back."'] },
          'For expected refusals `return { error: … }`. Throw only for real failures, those go to the next error boundary.',
          'And do not guess everywhere. It is worth it if the server **almost always** says yes and a "no" does little harm:',
          { table: { title: 'Guess or wait?', head: ['Case', ''], rows: [
            ['like, cart, tick off', 'guess'],
            ['only two left in stock', 'better wait'],
            ['payment, deleting for good', 'never guess']
          ] } },
          { think: { q: 'Why is a wrong "paid!" so much worse than a wrong "3 in the cart"?', a: 'The person closes the page and relies on it. With the cart they still see the correction.' } }
        ]
      },
      {
        title: 'The last one in stock',
        body: [
          { word: ['Race', 'Asha and Ravi click at the same moment on the last bag. Next.js runs the actions of **one** browser one after the other. But these are two browsers.'] },
          { play: { id: 'race', title: 'Try it: read, then write', js: "const pause = ms => new Promise(done => setTimeout(done, ms));\nlet stock;\n\nasync function carelessly(name) {\n  const seen = stock;              // both read 1\n  await pause(10);                 // the way to the database and back\n  if (seen < 1) return name + ': sold out';\n  stock = stock - 1;\n  return name + ': yours';\n}\nasync function inOneStep(name) {   // like UPDATE … SET stock = stock - 1 WHERE stock > 0\n  await pause(10);\n  if (stock < 1) return name + ': sold out';\n  stock = stock - 1;\n  return name + ': yours';\n}\nasync function main() {\n  for (const buy of [carelessly, inOneStep]) {\n    stock = 1;\n    console.log(await Promise.all([buy('Asha'), buy('Ravi')]), 'stock:', stock);\n  }\n}\nmain();", task: 'A stock of -1: what does it mean in the real shop?' } },
          'So check and change in **one** step, in the database:',
          { word: ['Transaction', 'And the line in the cart in the same transaction. Either both happen or nothing:'] },
          { code: { label: 'saveLine (SQL)', lang: 'text', src: "BEGIN;\nUPDATE products SET stock = stock - 1 WHERE id = 7 AND stock > 0;\n   -- 0 rows changed?  ROLLBACK, answer \"sold out\"\nINSERT INTO cart_lines (user_id, product_id, key) VALUES (…);\nCOMMIT;" } },
          { think: { q: 'Why does it not help to look in the browser whether something is still in stock?', a: 'The browser only knows how it was when loading. Only the database knows the present state, and only it can keep two people apart.' } }
        ]
      },
      {
        title: 'Never believe the browser',
        body: [
          'The button sends the product. In some code you find this next to it:',
          { code: { label: 'dangerous', lang: 'jsx', src: "<input type=\"hidden\" name=\"product\" value=\"7\" />\n<input type=\"hidden\" name=\"price\" value=\"500\" />" } },
          'A hidden field is not secret. Anybody can open the DevTools, write 1 in place of 500, and press the button. If the server believes the field, the bag costs one rupee.',
          'So the browser may only say **what** it wants: which product, how many. Everything that counts is fetched by the server itself:',
          { lines: { title: 'What does the server take from where?', lang: 'js', rows: [
            ['const user = await currentUser();', 'The person: from the **session**, never from a field.'],
            ["const id = Number(form.get('product'));", 'The product: from the form. But check whether it is a number.'],
            ["const amount = Math.min(10, Math.max(1, Number(form.get('amount')) || 1));", 'The amount: between 1 and 10. Someone could send -3.'],
            ['const { price } = await db.product.find(id);', 'The price: from the **database**.']
          ] } },
          { play: { id: 'minus', title: 'Try it: a negative amount', task: 'Repair `total` so that no cart can be cheaper than 0.', js: "const price = { bag: 500, pen: 20 };\nconst total = lines => lines.reduce((sum, l) => sum + price[l.product] * l.amount, 0);\n\nconsole.log('honest:   ', total([{ product: 'bag', amount: 1 }]));\nconsole.log('attacker: ', total([{ product: 'bag', amount: 1 }, { product: 'pen', amount: -24 }]));" } },
          'And the guess of `useOptimistic`? It may calculate with the price that is on the page. It is only a picture. Afterwards the real number from the server appears.',
          'What if the price has changed since the page was drawn? Send along the price that the person has **seen**, but only for comparing. If it differs, say so, and let them decide.',
          { think: { q: 'Is a price in a hidden field all right if you sign it?', a: 'It would be safe against changes, but it can be old: someone keeps the page open until the price rises. Take it from the database, that is simpler.' } }
        ]
      },
      {
        title: 'The same wish twice',
        body: [
          { word: ['Double submit', 'Double click, bad network, a reload: the same request arrives twice. Locking the button is polite but no protection: the second click may come before the next drawing.'] },
          { word: ['Idempotency key', 'Give each **wish** a number. The server remembers it. If the same number comes again, it does nothing more and gives the same answer:'] },
          { play: { id: 'key', title: 'Try it: the same number', js: "const saved = new Map();\nlet cart = [];\n\nfunction add({ product, key }) {\n  if (saved.has(key)) return saved.get(key) + ' (known already)';\n  cart = [...cart, product];\n  const answer = 'in the cart: ' + cart.length;\n  saved.set(key, answer);\n  return answer;\n}\n\nconst wish = { product: 'Bag', key: 'k-1' };\nconsole.log(add(wish));\nconsole.log(add(wish));                                   // double click\nconsole.log(add({ product: 'Bag', key: 'k-2' }));         // really a second one", task: 'Now make the key again for each call. Does it still protect?' } },
          'The key must come into being **once per wish**, not per click. After success, a new one is made, so that a second bag is possible.',
          'In the database: a `UNIQUE` rule on the column `key`. Then even two servers at the same time cannot save it twice.',
          { demo: 1 },
          { think: { q: 'Someone makes the key in the click handler with `crypto.randomUUID()`. What is wrong?', a: 'A double click then has two keys. For the server they are two wishes.' } }
        ]
      },
      {
        title: 'When someone clicks a thousand times',
        body: [
          'A Server Action is a public address. A program can call it a hundred times per second. With a rare bag, this is a real case: bots put the whole stock into carts, and real people see "Sold out".',
          'So limit how often **one** person may do it:',
          { play: { id: 'bucket', title: 'Try it: a bucket with tokens', task: 'Let three seconds pass between the clicks. Is anybody refused then?', js: "const buckets = new Map();\nconst SIZE = 5, PER_SECOND = 1;                       // five at once, then one per second\n\nfunction allowed(user, now) {\n  const b = buckets.get(user) ?? { tokens: SIZE, at: now };\n  b.tokens = Math.min(SIZE, b.tokens + (now - b.at) * PER_SECOND);     // it fills up slowly\n  b.at = now;\n  buckets.set(user, b);\n  if (b.tokens < 1) return false;\n  b.tokens--;\n  return true;\n}\nconst result = [];\nfor (let i = 0; i < 12; i++) result.push(allowed('asha', i * 0.25) ? 'ok' : 'NO');\nconsole.log(result.join(' '));" } },
          'This is called a **token bucket**. It allows a short burst, for example three quick clicks, but no endless fire. In real life it lies in Redis, because several servers must count together.',
          "At a refusal answer in a friendly way: `return { error: 'That was very quick. Please try again in a moment.' }`. The guess disappears by itself, and the real number is still there.",
          'And put a limit on the thing itself, too: at most two of this bag per person, and a line in the cart keeps the stock only for ten minutes.',
          { think: { q: 'Why per person and not only per IP address?', a: 'In a company or a dormitory hundreds of people share one address. For people who are not signed in, take the address together with the session cookie.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Optimistic update', 'Show the expected result before the server has confirmed it, and take it back after a refusal.'] }
    ],
    deeper: [
      { title: 'Three quick clicks on "+"', body: [
        'Next.js sends the actions of a browser one after the other: 3 times 600 ms. For quantities it is better to send the **target** after a short pause: "make it 5". This is also harmless if it arrives twice.'
      ] },
      { title: 'Guess outside an action?', body: [
        'React then warns, and the guess disappears at once. It must be in an action or in `startTransition`.'
      ] },
      { title: 'Without JavaScript', body: [
        'The form is sent quite normally, the action runs, and the page arrives again. The key was drawn on the server as a hidden field, so it works here, too.'
      ] },
      { title: 'How long do you keep the keys?', body: [
        'As long as a repetition is possible: a day is mostly enough. For payments, longer.'
      ] }
    ],
    walk: [
      'The finished button with the number:',
      { code: { label: 'Product.jsx', lang: 'jsx', src: "import { useActionState, useOptimistic, useState, startTransition } from 'react';\n\nexport function Product({ id, count, addToCart }) {\n  const [shown, guess] = useOptimistic(count, (now, extra) => now + extra);\n  const [key, setKey] = useState(() => crypto.randomUUID());          // once per wish\n  const [state, action, pending] = useActionState(async (previous, form) => {\n    guess(1);                                                          // at once\n    const result = await addToCart(previous, form);\n    if (!result.error) startTransition(() => setKey(crypto.randomUUID()));   // the next wish\n    return result;\n  }, { error: '' });\n\n  return (\n    <form action={action}>\n      <p>In the cart: <output>{shown}</output></p>\n      <input type=\"hidden\" name=\"product\" value={id} />\n      <input type=\"hidden\" name=\"key\" value={key} />\n      <button aria-busy={pending}>Add to cart</button>\n      <p role=\"alert\">{state.error}</p>\n    </form>\n  );\n}" } },
      { lines: { title: 'Three things to look at', lang: 'jsx', rows: [
        ['guess(1)', 'Inside the action, before the `await`. So it is valid exactly until the end.'],
        ['setKey(…)', 'Only after success. After a refusal or a failure the same wish is still open.'],
        ['aria-busy', 'Says "is working". The button stays usable, the key protects.']
      ] } },
      'And the tests you should have:',
      { ordered: ['One in stock, two people at the same time: exactly one gets it.', 'The same key twice: one line in the cart.', 'The server refuses: the number is as before, and the reason is written there.', 'JavaScript off: it still works.'] }
    ],
    mistakes: [
      { wrong: 'Setting the number back yourself after a refusal.', right: 'The guess ends by itself. But you must say why.' },
      { wrong: 'Forgetting `updateTag` after success.', right: 'Otherwise the number jumps back.' },
      { wrong: '"The button is locked, so nothing can come twice."', right: 'Only a key on the server is certain.' },
      { wrong: 'Read the stock, then write.', right: 'Condition and change in one step.' },
      { wrong: 'Guessing for a payment.', right: 'Wait for the answer there.' },
      { wrong: 'Taking the price or the person from a hidden field.', right: 'The person comes from the session, the price from the database. The form only says what and how many.' }
    ],
    say: [
      'I first build the slow and correct version with a form and `useActionState`. Then I add an optimistic update with `useOptimistic`.',
      'The guess lives as long as the action. After a refusal the real number is visible by itself. I only have to write the reason next to the button. After success the action must refresh the page, otherwise the number jumps back.',
      'The last one in stock is decided by the database, with one conditional update in a transaction.',
      'Against double submits there is an idempotency key per intent, which the server saves with a unique constraint.'
    ],
    follow: [
      ['What if the network breaks off in the middle?', 'You do not know whether it was saved. That is exactly what the key is for: send the same thing once more, without danger.'],
      ['Is `useOptimistic` only for server actions?', 'No, it works with every asynchronous action, also with an ordinary request in `startTransition`.'],
      ['How does the number in the header get to know it?', 'The guess must lie where both can see it: in a shared provider around header and button. Or the header simply waits for the refreshed page.'],
      ['How do you observe it in live operation?', 'I measure how often the server refuses after a guess. If it is more than one or two percent, guessing is the wrong idea there.'],
      ['What does the server believe of the form?', 'Only the wish: product and amount, and it checks both. Person, price and stock it fetches itself.'],
      ['How do you protect the action against bots?', 'With a limit per person, for example a token bucket in Redis, a maximum per product, and a time limit for reserved stock.']
    ],
    quiz: [
      ['How long does a guess live?', 'As long as the action runs.'],
      ['What must you do yourself after a refusal?', 'Write the reason.'],
      ['Why does the number jump back after success?', 'The page was not refreshed.'],
      ['Who decides about the last one?', 'The database, in one step.'],
      ['When does a new key come into being?', 'After success, for the next wish.'],
      ['Where do you never guess?', 'With payments and final deletions.'],
      ['Why check that the amount is positive?', 'A negative one could make the whole cart cheaper.']
    ],
    takeaways: [
      'First correct, then quick.',
      'The guess is a layer, not the truth.',
      'Say why it did not work.',
      'The server decides about stock.',
      'One key per wish.'
    ],
    figures: [
      {
        id: 'layer', viewBox: '0 0 360 170', title: 'A layer over the truth',
        desc: 'Real 2, guess +1 on top, shown 3. After refusal the layer is gone: 2. After success: real 3.',
        caption: 'The guess never changes the real number. It only lies on top.',
        svg: `${B(8, 78, 96, 44, 'f-blue', 'real 2')}${B(8, 28, 96, 40, 'f-yellow d-dash', 'guess +1')}${T(56, 148, 'shown: 3', 'd-bold d-mid')}${A('M108 56 L148 38')}${A('M108 94 L148 112')}${B(154, 14, 88, 46, 'f-blue', 'real 2')}${T(300, 34, 'refused', 'd-bold d-mid')}${T(300, 52, 'layer gone', 'd-dim d-small d-mid')}${B(154, 90, 88, 46, 'f-green', 'real 3')}${T(300, 110, 'saved', 'd-bold d-mid')}${T(300, 128, 'layer gone, too', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'life', viewBox: '0 0 360 150', title: 'The life of a guess',
        desc: 'Before: shown 2. Click: shown 3, action running. Answer sold out: shown 2 with reason.',
        svg: frames([['2', 'nothing runs', 'f-blue', '', 'The real number is 2.'], ['3', 'action runs', 'f-yellow', 'guess +1', 'Click: 3 is shown at once. The server does not know anything yet.'], ['2', 'action over', 'f-red', 'Sold out.', 'The server refuses. The guess ends, 2 is shown again, and the reason next to it.']].map(([n, s, c, x, t]) => [t, `${B(30, 30, 130, 66, c, 'cart: ' + n, s)}${x ? T(260, 68, x, 'd-bold d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Click and see',
        intro: 'The server needs one and a half seconds here, so you can follow it.',
        markup: `<div class="demo-controls"><label>The server <select class="oc-s"><option value="0">saves, page is refreshed</option><option value="1">saves, but refresh was forgotten</option><option value="2">refuses: sold out</option></select></label><label><input type="checkbox" class="oc-g" checked> show a guess</label></div><div class="demo-stage"><p>In the cart: <b class="oc-n">2</b></p><button type="button" class="oc-b">Add to cart</button></div><p class="demo-readout oc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let real = 2, run = 0;
          const show = (n, t) => { G.put($('.oc-n'), n); G.put($('.oc-r'), t); };
          $('.oc-b').addEventListener('click', () => { const c = $('.oc-s').value, g = $('.oc-g').checked, me = ++run; show(real + (g ? 1 : 0), g ? 'Guess shown, the server is working …' : 'The server is working …'); setTimeout(() => { if (me !== run) return; if (c === '0') { real++; show(real, 'Saved. The real number is now ' + real + '.'); } else if (c === '1') show(real, 'It was saved, but the page still knows only the old number. It jumped back!'); else show(real, 'Sold out. Without this sentence nobody would know why.'); }, 1500); });
          for (const e of root.querySelectorAll('select, input')) e.addEventListener('change', () => { run++; real = 2; show(2, 'Ready.'); }); show(2, 'Ready.');
        },
        read: 'Try the second case: exactly like this it is often reported: "sometimes the number jumps".'
      },
      {
        title: 'What stops the second one?',
        intro: 'The same wish reaches the server twice.',
        markup: `<div class="demo-controls"><label>Why twice? <select class="dw-w"><option value="0">very quick double click</option><option value="1">reload after a broken connection</option><option value="2">two servers at the same moment</option></select></label><label>Protection <select class="dw-p"><option value="0">lock the button</option><option value="1">key per click</option><option value="2">key per wish, unique in the database</option></select></label></div><div class="demo-stage"><b class="dw-o"></b></div><p class="demo-readout dw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const w = +$('.dw-w').value, p = +$('.dw-p').value; const ok = p === 2; G.put($('.dw-o'), ok ? '1 in the cart' : p === 0 && w === 0 ? '1 or 2, by chance' : '2 in the cart'); G.put($('.dw-r'), ok ? 'The database refuses the same key a second time, anyone who comes.' : p === 1 ? 'Two clicks, two keys: for the server two wishes.' : ['The second click may come before React has drawn the lock.', 'After the reload the button is free again.', 'The button has long since had nothing to do with it.'][w]); }
          for (const e of root.querySelectorAll('select')) e.addEventListener('change', draw); draw();
        },
        read: 'Only one row is right in all three cases.'
      }
    ],
    prereqs: [['fix-fetch-race', 'what happens if answers come in the wrong order'], ['gssp-to-app-router', 'server and client components in Next.js'], ['error-boundaries-suspense', 'where an error goes that nobody has caught']],
    related: ['fix-fetch-race', 'gssp-to-app-router', 'controlled-vs-uncontrolled', 'error-boundaries-suspense', 'use-client-bundle-bloat', 'design-product-page'],
    staff: [
      'Decide per action whether to guess: how often is it right, and what does a wrong one cost?',
      'Agree with the business on whether a cart reserves the pair, and for how long.',
      'Count refusals after a guess and repeated keys, because both show problems elsewhere.',
      'Expect pages that are older than the server, and offer a safe way to try again.'
    ],
    sources: [
      ['React Docs: useOptimistic', 'https://react.dev/reference/react/useOptimistic'],
      ['React Docs: useActionState', 'https://react.dev/reference/react/useActionState'],
      ['Next.js Docs: Server Actions and Mutations', 'https://nextjs.org/docs/app/guides/server-actions'],
      ['Next.js Docs: updateTag', 'https://nextjs.org/docs/app/api-reference/functions/updateTag']
    ],
    portal: {
      good: ['`useOptimistic` lays a guess over the real count for as long as the action runs. A refusal needs no rollback, but a reason next to the button (`role="alert"`). A success needs `updateTag`, or the number jumps back.', 'Stock is decided by one conditional `UPDATE` in a transaction with the cart line. An idempotency key made once per wish, with a unique rule in the database, stops double clicks and repeated requests. Never guess for payments.'],
      code: { lang: 'jsx', tags: ['react', 'server-actions', 'useOptimistic'], src: "const [shown, guess] = useOptimistic(count, (now, extra) => now + extra);\nconst [key, setKey] = useState(() => crypto.randomUUID());            // per wish, not per click\nconst [state, action, pending] = useActionState(async (previous, form) => {\n  guess(1);\n  const result = await addToCart(previous, form);                     // checks stock and key, updateTag\n  if (!result.error) startTransition(() => setKey(crypto.randomUUID()));\n  return result;                                                      // { error: 'Sold out.' }\n}, { error: '' });" }
    }
  });
})();
