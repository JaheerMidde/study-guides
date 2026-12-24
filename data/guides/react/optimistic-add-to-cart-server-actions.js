(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: Mira on the left, the server in the middle, Jonas on the right.
  const fr = (time, mira, server, jonas, note, k = 'd-dim', arrows = '') => `${T(360, 20, time, 'd-dim d-mid')}${T(100, 44, 'Mira', 'd-bold d-mid')}${T(360, 44, 'the server', 'd-bold d-mid')}${T(620, 44, 'Jonas', 'd-bold d-mid')}
    ${B(12, 56, 176, 92, mira[0], ...mira[1])}${B(256, 56, 208, 92, server[0], ...server[1])}${B(532, 56, 176, 92, jonas[0], ...jonas[1])}${arrows}${T(360, 184, note, k + ' d-mid')}`;

  registerGuide('optimistic-add-to-cart-server-actions', {
    schema: 2,
    id: 'optimistic-add-to-cart-server-actions', track: 'react', order: 36, level: 'Hard',
    title: 'Optimistic add-to-cart with Server Actions: races, rollback and double submits',
    concepts: ['react', 'nextjs', 'server-actions', 'useOptimistic', 'forms'],
    verified: '2026-12-24',
    goal: 'A shop for running shoes has one last pair in size 42, and two people press "Add to cart" within the same second. Both carts jump to 3 at once, because the page does not wait for the server. One of the two numbers is wrong. By the end of this guide you will be able to show a guess at once, take it back honestly, make a double click harmless, and say who decides about stock and price.',
    question: ['Optimistic add-to-cart with Server Actions: races, rollback and double submits.'],
    ask: [
      'What does **`useOptimistic`** do, how long does its value live, and what happens when the server says no?',
      'Two people want the **last pair**. Who gets it, and where is that decided?',
      'Why can a **double click** add two pairs, and what stops this for certain?',
      'Three quick clicks send three actions. In which **order** do they run?'
    ],
    plain: 'The page may show the likely result before the server has answered. How do you do this so that it feels fast, and still never leaves a lie on the screen or a second pair in the cart?',
    expects: [
      'That you call the optimistic number a **guess on top of the real one**, and not a second state.',
      'That you know that the way back is **automatic**, and that the explanation for it is not.',
      'That stock and price are decided **on the server, in one step** with the saving.',
      'That you protect against repeats with a **key that both clicks share**, and do not rely on a disabled button.',
      'That you can say where optimism is the **wrong** choice.'
    ],
    words: [
      ['Optimistic update', 'Showing the expected result at once, before the server has confirmed it.'],
      ['Server Function', 'An async function marked with `"use server"`. It runs on the server, and the browser calls it over the network.'],
      ['Server Action', 'A Server Function that is used as an action, for example by a form.'],
      ['Action', 'In React: a function that runs inside a transition, often an async one.'],
      ['Transition', 'An update that React tracks from its start until its result is on the screen.'],
      ['Pending', 'The action has started and has not finished yet.'],
      ['Rollback', 'Going back to the state before. On the screen, or in a database.'],
      ['Race', 'Two things run at the same time, and the result depends on which one is first.'],
      ['Double submit', 'The same wish arrives at the server twice.'],
      ['Idempotent', 'Doing it twice has the same effect as doing it once. Pressing the button for the lift is idempotent.'],
      ['Idempotency key', 'A unique text that belongs to one wish. The server uses it to recognise a repeat.'],
      ['Transaction', 'Several changes in the database that happen all together or not at all.'],
      ['Tag', 'A label on cached data, so that you can throw away exactly these data later.'],
      ['Progressive enhancement', 'The form works as plain HTML first, and JavaScript makes it nicer.']
    ],
    prereqs: [['fix-fetch-race', 'what happens when answers arrive in the wrong order'], ['gssp-to-app-router', 'server and client components in Next.js'], ['error-boundaries-suspense', 'where an error goes that nobody has caught']],
    analogy: {
      title: 'the assistant who already fetches a bag',
      paras: [
        'You stand in a shoe shop and say: "I will take this one in 42." The assistant does not first go down to the store room, look at the shelf, and come back. He nods, fetches a bag, and writes "1 pair" on the slip. Nearly always this is right. That is the optimistic update.',
        'Down in the store room, however, another assistant may be holding the last pair at this very moment. Then the first one has to cross out the slip and **say why**. If he only took the bag away without a word, you would be annoyed. The store room decides, never the slip. And if you repeat your sentence because it was loud in the shop, he must notice that it is still the **same wish**, and not bring two pairs.'
      ]
    },
    figures: [
      {
        id: 'now', viewBox: '0 0 720 236', title: 'When does the number change?',
        desc: 'Three rows on a time axis from 0 to 800 milliseconds. Without a guess the cart shows 2 until 600 milliseconds, then 3. With a guess it shows 3 from the start, first as a guess and from 600 milliseconds on as the real number. If the server refuses, it shows 3 as a guess until 600 milliseconds, and then 2 with a reason.',
        caption: 'The server needs 600 ms in all three rows. Only the **time until something is seen** has changed.',
        svg: `${T(12, 62, 'waiting', 'd-bold')}${T(12, 122, 'with a guess', 'd-bold')}${T(12, 182, 'refused', 'd-bold')}
          ${B(130, 36, 420, 42, 'f-grey', 'Cart (2)')}${B(550, 36, 150, 42, 'f-green', 'Cart (3)')}${B(130, 96, 420, 42, 'f-yellow', 'Cart (3), a guess')}${B(550, 96, 150, 42, 'f-green', 'Cart (3), real')}${B(130, 156, 420, 42, 'f-yellow', 'Cart (3), a guess')}${B(550, 156, 150, 42, 'f-orange', 'Cart (2) + why')}
          ${T(130, 22, 'click', 'd-dim')}${T(550, 22, 'the answer is here', 'd-dim d-mid')}${T(130, 222, '0 ms', 'd-dim')}${T(550, 222, '600 ms', 'd-dim d-mid')}`
      },
      {
        id: 'sum', viewBox: '0 0 720 240', title: 'The number on the screen is a sum',
        desc: 'Three rows. While the action runs, the real count is 2 and one guess of plus one lies on top, so the page shows 3. After it was saved, the real count is 3 and there is no guess, so the page shows 3. After a refusal, the real count is 2 and there is no guess, so the page shows 2.',
        caption: 'Nobody writes "go back to 2". The guess is **no longer added**, and what remains is the real number.',
        svg: `${T(250, 24, 'real count', 'd-dim d-mid')}${T(430, 24, 'guess', 'd-dim d-mid')}${T(620, 24, 'on the screen', 'd-dim d-mid')}
          ${[['while it runs', '2', '+1', '3', 'f-yellow'], ['saved', '3', 'none', '3', 'f-green'], ['refused', '2', 'none', '2', 'f-green']].map(([a, b, c, d, k], i) => { const y = 38 + i * 66; return `${T(12, y + 30, a, 'd-bold')}${B(190, y, 120, 50, 'f-blue', [b, 'd-bold'])}${T(340, y + 30, '+', 'd-title d-mid')}${B(370, y, 120, 50, c === 'none' ? 'f-none' : 'f-yellow', c)}${T(524, y + 30, '=', 'd-title d-mid')}${B(558, y, 124, 50, k, [d, 'd-bold'])}`; }).join('')}`
      },
      {
        id: 'queue', viewBox: '0 0 720 250', title: 'The queue stands in the browser',
        desc: 'A time axis from 0 to 1800 milliseconds. The browser of Mira sends three actions, one after the other: from 0 to 600, from 600 to 1200, and from 1200 to 1800. The browser of Jonas sends one from 200 to 800, at the same time as the first one from Mira.',
        caption: 'One browser waits in line with itself. **Two browsers do not wait for each other**, so the server must be ready for both at once.',
        svg: `${T(12, 60, 'Mira\'s browser', 'd-bold')}${T(12, 144, 'Jonas\'s browser', 'd-bold')}
          ${[0, 1, 2].map(i => B(150 + i * 180, 34, 176, 44, 'f-blue', 'action ' + (i + 1))).join('')}${B(210, 118, 176, 44, 'f-orange', 'his action')}
          <path class="d-line d-dash" d="M210 80 V116"/><path class="d-line d-dash" d="M326 80 V116"/>${T(338, 104, 'both at the server at the same time', 'd-warn')}
          ${T(150, 204, '0 ms', 'd-dim')}${T(330, 204, '600', 'd-dim d-mid')}${T(510, 204, '1200', 'd-dim d-mid')}${T(690, 204, '1800', 'd-dim d-mid')}${T(360, 236, 'the page shows the sum of all guesses until the last action has finished', 'd-dim d-mid')}`
      },
      {
        id: 'key', viewBox: '0 0 720 270', title: 'Whose key is it: of the click or of the form?',
        desc: 'Left: every click makes a new key. A double click sends a1 and b7. The server knows neither of them and saves two pairs. Right: the form has one key. A double click sends a1 twice. The server saves the first one and recognises the second as a repeat.',
        caption: 'A key helps only if the **repeat has the same one**. A new key for every click makes every repeat look like a new wish.',
        svg: `${T(180, 24, 'a new key for every click', 'd-title d-mid')}${T(540, 24, 'one key for the form', 'd-title d-mid')}${L('M360 10 V258')}
          ${[[12, 'a1', 'b7'], [372, 'a1', 'a1']].map(([x, p, q]) => `${B(x, 44, 130, 50, 'f-blue', ['click 1: ' + p, M])}${B(x, 124, 130, 50, 'f-blue', ['click 2: ' + q, M])}`).join('')}
          ${A('M142 69 H200', '-good')}${A('M142 149 H200', '-bad')}${B(208, 44, 132, 50, 'f-green', 'saved')}${B(208, 124, 132, 50, 'f-red', 'saved again')}
          ${A('M502 69 H560', '-good')}${A('M502 149 H560')}${B(568, 44, 132, 50, 'f-green', 'saved')}${B(568, 124, 132, 50, 'f-grey', 'known: a repeat')}
          ${T(180, 220, '2 pairs in the cart', 'd-bad d-mid')}${T(540, 220, '1 pair in the cart', 'd-good d-mid')}`
      },
      {
        id: 'end', viewBox: '0 0 720 320', title: 'Four ways in which the action can end',
        desc: 'A table. Saved and updateTag called: the server sends the real count 3, and the page shows 3. Saved but nothing refreshed: the page still has the old count 2 and falls back to 2, although the pair is saved. Refused with a returned text: the count is 2, and the page shows 2 and the text. An error is thrown: an error page stands where the shop was.',
        caption: 'The second row is the nasty one: the **server was right, and the page takes the good news back**.',
        svg: `${T(12, 24, 'the action', 'd-dim')}${T(390, 24, 'real count in the page', 'd-dim d-mid')}${T(602, 24, 'the person sees', 'd-dim d-mid')}
          ${[['saved, updateTag called', '3', 'Cart (3)', 'f-green'], ['saved, nothing refreshed', 'still 2', 'Cart (2)', 'f-red'], ['"sold out" returned', '2', 'Cart (2) and the reason', 'f-green'], ['error thrown', 'none', 'an error page', 'f-red']].map(([a, b, c, k], i) => { const y = 40 + i * 68; return `${T(12, y + 30, a, 'd-bold')}${B(300, y, 180, 50, 'f-blue', b)}${A(`M480 ${y + 25} H496`)}${B(502, y, 206, 50, k, c)}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'last', viewBox: '0 0 720 200', title: 'One pair, two people, 200 milliseconds apart',
      desc: 'Seven frames with Mira on the left, the server in the middle, and Jonas on the right. Both carts show 2, and one pair is left. Mira clicks and sees 3 at once. Jonas clicks 200 milliseconds later and also sees 3. The server gives the pair to Mira. For Jonas there is none left. The count of Mira stays at 3, and that of Jonas goes back to 2 with a reason. At last a repeat of the request from Mira arrives, and the server recognises it by its key.',
      svg: `<g class="step-frame" data-caption="Step 1: Mira and Jonas both look at the same shoe. Each has two things in the cart, and the server has one pair left in size 42.">${fr('before', ['f-grey', [['Cart (2)', 'd-bold']]], ['f-green', [['1 pair left', 'd-bold']]], ['f-grey', [['Cart (2)', 'd-bold']]], 'the page has told both of them "1 left"')}</g>
        <g class="step-frame" data-caption="Step 2: Mira clicks. Her page adds a guess on top of the real 2 and shows 3 at once. The request has only just been sent, and the server knows nothing yet.">${fr('0 ms', ['f-yellow', [['Cart (3)', 'd-bold'], ['a guess', S]]], ['f-green', [['1 pair left', 'd-bold']]], ['f-grey', [['Cart (2)', 'd-bold']]], 'the request is on its way', 'd-dim', A('M188 102 H248'))}</g>
        <g class="step-frame" data-caption="Step 3: Jonas clicks 200 milliseconds later. His page guesses in the same way. Now two screens promise the same pair, and neither of them can know it.">${fr('200 ms', ['f-yellow', [['Cart (3)', 'd-bold'], ['a guess', S]]], ['f-green', [['1 pair left', 'd-bold']]], ['f-yellow', [['Cart (3)', 'd-bold'], ['a guess', S]]], 'two guesses, one pair', 'd-warn', A('M532 102 H472'))}</g>
        <g class="step-frame" data-caption="Step 4: the request from Mira is dealt with first. In one transaction the server writes the line into her cart and takes one pair from the stock. Now there are none left.">${fr('about 300 ms', ['f-yellow', [['Cart (3)', 'd-bold'], ['a guess', S]]], ['f-green', [['0 pairs left', 'd-bold'], ['1 line for Mira', S]]], ['f-yellow', [['Cart (3)', 'd-bold'], ['a guess', S]]], 'set pairs = pairs - 1 where pairs &gt; 0', 'd-mono d-good')}</g>
        <g class="step-frame" data-caption="Step 5: the request from Jonas arrives. The same command finds no row with more than 0 pairs, so it changes nothing. The server undoes his line and answers: sold out.">${fr('about 500 ms', ['f-yellow', [['Cart (3)', 'd-bold'], ['a guess', S]]], ['f-red', [['0 pairs left', 'd-bold'], ['no row changed', S]]], ['f-yellow', [['Cart (3)', 'd-bold'], ['a guess', S]]], 'no line for Jonas, and never minus 1 pair', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the answers are back. For Mira the real count is now 3, so nothing moves. For Jonas the real count is still 2. The guess is gone, the number goes back, and the text next to the button says why.">${fr('600 ms and 800 ms', ['f-green', [['Cart (3)', 'd-bold'], ['real', S]]], ['f-grey', [['0 pairs left', 'd-bold']]], ['f-red', [['Cart (2)', 'd-bold'], ['last pair just sold', S]]], 'each page now shows what the server says', 'd-good', A('M256 102 H196', '-good') + A('M464 102 H524', '-bad'))}</g>
        <g class="step-frame" data-caption="Step 7: the connection of Mira was bad, and her request arrives a second time. It carries the same key. The server finds the line that is already there, changes nothing, and gives the same answer again.">${fr('later: a repeat', ['f-green', [['Cart (3)', 'd-bold'], ['key a1 again', S]]], ['f-green', [['key a1 is known', 'd-bold'], ['nothing changes', S]]], ['f-grey', [['Cart (2)', 'd-bold']]], 'one wish, one pair', 'd-good', A('M188 102 H248'))}</g>`
    }],
    bigPicture: [
      'The server of the shop needs 600 milliseconds to save a pair. That is long enough for people to think that the button is broken. Some of them click again.',
      { figure: 'now' },
      'So we show the likely result at once. This brings a new duty with it: from now on, something stands on the screen that may be wrong. Three things can happen: the server says no, two wishes meet, or one wish arrives twice.'
    ],
    stepsIntro: ['The shop is `kilometre.example`, built with Next.js 16 and React 19. Everything here was tried out with Next.js 16.5 and React 19.3 in a production build, with an action that was slowed down to 600 milliseconds.'],
    steps: [
      {
        title: 'build the slow and correct version first',
        body: [
          'Begin with a form and a Server Action, without any guess. The browser sends which shoe is wanted. It does **not** send who is buying, what the shoe costs, or how many are left. All of this the server finds out by itself.',
          'A Server Action looks like a normal function, but it is an address on the network that anybody can call with any content. Whatever comes from the form is a **wish**, and never a fact.',
          'Such a form also works before the JavaScript of the page has loaded. We blocked the script files in our test and clicked. The browser sent the form in the old way, and the new page came back with the pair in the cart and the text at the button.'
        ]
      },
      {
        title: 'put the guess on top',
        body: [
          { figure: 'sum' },
          '`useOptimistic` gets the real value and a function that says how a guess changes it. It returns the number for the screen, and a function to add a guess.',
          'The guess lives exactly **as long as the transition** in which it was made. After that, React shows the real value again. When the new real value comes with the answer, React swaps both in the same render, and the number does not flicker.',
          'So the guess must be made inside of an action. A form action already runs in a transition. In your own event handler you wrap it in `startTransition`. If you forget this, React gives a warning, and the guess is visible only for a moment.'
        ]
      },
      {
        title: 'let the server decide, in one step',
        body: [
          { stepper: 'last' },
          'The obvious code reads the stock, checks that it is more than 0, and then writes. In the gap between, Mira and Jonas can both read "1", and then both get the pair.',
          'So the check belongs **into** the writing: `update … set pairs = pairs - 1 where pairs > 0`. The database carries this out for one after the other. Then ask how many rows were changed. One means that you have the pair, and none means sold out.',
          'The line in the cart and the lower stock belong together. Put both into one transaction. Otherwise a crash between them leaves a pair that has gone from the stock and lies in nobody\'s cart.'
        ]
      },
      {
        title: 'make the end of the action clean',
        body: [
          { figure: 'end' },
          'The way back needs no code. But look at the second row: if the action saves and then **refreshes nothing**, the page still has the old real count. The guess ends, and Cart (3) turns into Cart (2). In our test the text "The pair is in your cart" even stood next to it.',
          { table: { title: 'How does the page get the new count?', head: ['Call in the action', 'What it does', 'For our cart'], rows: [['`updateTag(tag)`', 'Throws away the cached data with this tag. The answer brings the page with fresh data', 'Right: the stock is cached, and the count comes along'], ['`refresh()`', 'Builds the page again, but leaves cached data alone', 'The count is right, but the page still says "1 left"'], ['`revalidateTag(tag, "max")`', 'Marks the data as old. They are renewed at a later visit', 'Wrong here: the number falls back to 2'], ['none', 'Sends only the return value', 'Wrong: the number falls back to 2']], note: 'All four rows were tried out. `updateTag` and `refresh` work only in Server Actions.' } },
          '**Return** everything that is part of normal business: sold out, not logged in, no longer for sale. Throw only for real faults. A thrown error goes to the nearest error boundary, and in our test the whole shop was replaced by an error page because of one pair of shoes.'
        ]
      },
      {
        title: 'say why, next to the button',
        body: [
          'A number in the corner jumps from 3 back to 2. Most people will not notice it, and they will go to the checkout without shoes. So the reason belongs directly at the button, where the person is looking.',
          '`useActionState` keeps the last return value of the action, and tells you with `pending` whether it is still running. The text goes into an element with `role="alert"`, so that a screen reader reads it out. This element should be there **from the beginning**, empty. If element and text appear together, some screen readers say nothing.',
          'And do not announce the guess. A spoken sentence cannot be taken back, so the voice says only what the server has confirmed.',
          'Keep the button in place while it works. With `disabled`, the button lost the keyboard focus in our test in Chrome. With `aria-disabled` and a check in the handler, the focus stays where it is.'
        ]
      },
      {
        title: 'recognise a wish that comes twice',
        body: [
          { figure: 'key' },
          'Blocking the button is polite, but it is no protection. Two clicks can come before React has drawn the page again. And if the form was sent without JavaScript, a reload of the page sends it once more. In our test the key caught exactly this.',
          'So each wish gets a key. The server saves it together with the line in the cart, and the database allows each key only **once per person**. If it comes again, the answer is the same as the first time.',
          'It matters where the key comes from. Many examples make it in the click handler. Then a double click has two different keys, and the server saves two pairs. We make it on the server, **once for each form** that is sent out. After a success the page comes back with a new key, so a second pair can be bought on purpose.'
        ]
      },
      {
        title: 'know the order, and test the bad cases',
        body: [
          { figure: 'queue' },
          'Next.js sends the Server Actions of one browser **one after the other**. In our test, three quick clicks took 1.8 seconds, and the page showed 3, 4 and 5. Only after the last answer did it change to the real number. So an older answer cannot overwrite a newer one.',
          'But this queue is in the browser. Jonas has his own, and so has a second tab of Mira. And if you call your own endpoints with `fetch`, there is no queue at all. Then send the target ("make it 3") and not the step ("one more"), or ignore answers that are older than the newest request.',
          { ordered: ['Two people, one pair: exactly one line, and the stock is 0 and not minus 1.', 'The same key twice: one line, and the same answer both times.', 'The action refuses: the number goes back, and the reason is read out.', 'The action succeeds: the number does **not** go back.', 'The script files are blocked: the button still works.'] }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Who solves what?' },
      { list: ['**The browser** solves the waiting: guess at once.', '**The database** solves the race: check and write in one step.', '**The key** solves the repeat: one wish, one line.', '**The text** solves the disappointment: say why.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: where optimism does not belong, what the word "cart" promises, the numbers that tell you whether it works, and what happens during a release.',
    staffPoints: [
      { title: 'Decide for each action whether to guess', body: [
        'Ask two questions. How often is the guess right? And what does it cost if it is wrong? For a normal shoe with 50 pairs in stock, the answer is "nearly always" and "very little". For a payment, even one wrong success is too many.',
        { callout: { kind: 'staff', paras: ['The last pair is an interesting case. Exactly here the guess is wrong most often, and exactly here it hurts most. So I would not guess if three pairs or fewer are left. The button then says "Reserving…" and waits for the 600 milliseconds.'] } }
      ] },
      { title: 'Agree on what "in the cart" promises', body: [
        'In our shop the pair is taken from the stock as soon as it is in the cart. But if Mira forgets it, the pair lies there and nobody can buy it. So such a reservation needs an end, for example after 15 minutes, and somebody has to write the job that puts the pair back.',
        'Many shops decide only at the checkout. Then adding never fails, but the refusal comes later, when the person has already typed in the address. Neither is wrong, but the business has to decide it.'
      ] },
      { title: 'Measure how often you take it back', body: [
        'Three numbers are enough. How often does the server refuse after a guess? How often does a known key arrive? And how long does the action take?',
        { callout: { kind: 'staff', paras: ['If refusals rise, the stock on the page is probably too old, and the place to repair is the cache and not the button. If repeats rise, the connection or the server has become slow.'] } }
      ] },
      { title: 'Think of the page that is older than the server', body: [
        'Each Server Action has an id that is made during the build. If somebody has had the page open since yesterday, and a new version was released in the meantime, the server may no longer know this id. Then the action fails before your code runs.',
        { callout: { kind: 'version', paras: ['The documentation of Next.js describes this error as "Failed to find Server Action". It advises to release gradually, to keep the encryption key the same on all servers, and to offer the person a way to try again. A reload brings the new id. Nothing was saved before it, so trying again is safe.'] } }
      ] }
    ],
    walks: [
      { label: 'lib/shop-db.js: check, save and count down in one step', lang: 'js',
        code: `// lib/shop-db.js: the only place that decides about stock and price
import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(process.env.SHOP_DB);

export function addPair({ userId, sku, key }) {
  db.exec('begin immediate');
  try {
    const answer = decide(userId, sku, key);
    db.exec(answer === 'added' ? 'commit' : 'rollback');
    return answer;
  } catch (error) {
    db.exec('rollback');
    throw error;
  }
}

function decide(userId, sku, key) {
  const shoe = db.prepare('select price from shoes where sku = ?').get(sku);
  if (!shoe) return 'unknown';

  const line = db.prepare(\`insert into cart_lines (user_id, key, sku, price)
    values (?, ?, ?, ?) on conflict (user_id, key) do nothing\`)
    .run(userId, key, sku, shoe.price);
  if (line.changes === 0) return 'repeat';

  const stock = db.prepare(\`update shoes set pairs = pairs - 1
    where sku = ? and pairs > 0\`).run(sku);
  return stock.changes === 1 ? 'added' : 'sold-out';
}`,
        notes: [
          '`decide` returns a word, and `addPair` keeps the changes only for `added`. For "sold-out", the line that was just written is undone as well.',
          'The price comes from the table `shoes`. There is no price among the arguments, so nobody can send a wrong one.',
          '`primary key (user_id, key)` in the table is what makes `on conflict` work. Two identical requests at the same moment cannot both write a line.',
          'It runs with the SQLite that is built into Node. In PostgreSQL the same three SQL commands work, with `$1` in place of `?`.'
        ] },
      { label: 'app/shoes/page.jsx: the real count and one key per form', lang: 'jsx',
        code: `// app/shoes/page.jsx: the server hands out the real count and one key per form
import { randomUUID } from 'node:crypto';
import { Suspense } from 'react';
import { AddToCart, CartCount, CartProvider } from '@/components/cart';
import { countLines, getShoe } from '@/lib/cart';
import { getUserId } from '@/lib/session';

async function Shoe({ sku }) {
  const userId = await getUserId();
  const shoe = await getShoe(sku);

  return (
    <CartProvider count={countLines(userId)}>
      <CartCount />
      <h1>{shoe.name}, size 42</h1>
      <p>€{shoe.price / 100}, {shoe.pairs} left</p>
      <AddToCart sku={sku} formKey={randomUUID()} />
    </CartProvider>
  );
}

export default function Page() {
  return <Suspense fallback={<p>One moment</p>}><Shoe sku="ridge-42" /></Suspense>;
}`,
        notes: [
          '`countLines` asks the database at every visit. This is the real value.',
          '`getShoe` is cached and has the tag `shoe-ridge-42`. That is why the action has to throw this tag away.',
          '`randomUUID()` runs on the server and goes to the browser as a prop. If a client component made it while rendering, server and browser would have two different keys.',
          'After each action with `updateTag`, this component runs again. The new count and the new key arrive together with the answer.'
        ] },
      { label: 'app/shoes/actions.js: a wish comes in, an answer goes out', lang: 'js',
        code: `// app/shoes/actions.js: runs on the server, and anybody can call it
'use server';
import { updateTag } from 'next/cache';
import { getUserId } from '@/lib/session';
import { addPair } from '@/lib/shop-db';

const texts = {
  added: 'The pair is in your cart.',
  repeat: 'The pair is in your cart.',
  'sold-out': 'Sorry, the last pair has just been sold.',
  unknown: 'We do not sell this shoe any more.'
};

export async function addToCart(previous, formData) {
  const userId = await getUserId();
  if (!userId) return 'Please log in first.';

  const sku = String(formData.get('sku'));
  const key = String(formData.get('key'));
  const answer = addPair({ userId, sku, key });

  if (answer !== 'unknown') updateTag('shoe-' + sku);
  return texts[answer];
}`,
        notes: [
          'The person comes from the session and not from the form. A hidden field with a user id could be changed by anybody.',
          '`repeat` has the same text as `added`. For the person it is the same result: the pair is in the cart.',
          'For "sold-out" the tag is thrown away too. Then the page of Jonas also changes from "1 left" to "0 left".',
          'Nothing is thrown here for normal cases. If the database is down, an error is thrown, and that is right.'
        ] },
      { label: 'components/cart.jsx: guess, send, answer', lang: 'jsx',
        code: `// components/cart.jsx: shows the guess, sends the wish, says the answer
'use client';
import { createContext, startTransition, useActionState, useContext, useOptimistic } from 'react';
import { addToCart } from '@/app/shoes/actions';

const CartContext = createContext(null);

export function CartProvider({ count, children }) {
  const [shown, addOne] = useOptimistic(count, current => current + 1);
  return <CartContext value={{ shown, addOne }}>{children}</CartContext>;
}

export function CartCount() {
  return <a href="/cart">Cart ({useContext(CartContext).shown})</a>;
}

export function AddToCart({ sku, formKey }) {
  const { addOne } = useContext(CartContext);
  const [answer, formAction, pending] = useActionState(addToCart, '');

  function handleSubmit(event) {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);
    startTransition(() => {
      addOne();
      formAction(formData);
    });
  }

  return (
    <form action={formAction} onSubmit={handleSubmit}>
      <input type="hidden" name="sku" value={sku} />
      <input type="hidden" name="key" value={formKey} />
      <button aria-disabled={pending} aria-describedby="add-answer">
        {pending ? 'Adding…' : 'Add to cart'}
      </button>
      <p id="add-answer" role="alert">{pending ? '' : answer}</p>
    </form>
  );
}`,
        notes: [
          'The provider holds the guess, so that the number in the header and the button can be in different places of the page.',
          '`action={formAction}` is for the time before the script has loaded. After that, `onSubmit` takes over, stops the normal way, and starts the transition itself.',
          '`addOne()` and `formAction(…)` stand in the same transition. So the guess ends when the action ends.',
          '`if (pending) return` stops the usual impatient click. The key takes care of the ones that slip through.'
        ] }
    ],
    demos: [
      {
        title: 'A button that guesses',
        intro: 'Choose what the server will do, and press the button. The server is slowed down to 1.2 seconds here, so that you can watch.',
        markup: `<div class="demo-controls"><label>The server <select class="oa-kind"><option value="saved">saves and refreshes</option><option value="stale">saves, but refreshes nothing</option><option value="sold">says "sold out"</option><option value="throw">throws an error</option></select></label><label class="oa-tick"><input type="checkbox" class="oa-guess" checked> Show a guess at once</label><button type="button" class="oa-again">Start again</button></div>
          <div class="demo-stage"><div class="oa-shop"><p><strong class="oa-count"></strong></p><p>Ridge Runner, size 42, €129</p><p><button type="button" class="oa-add">Add to cart</button> <span class="oa-text"></span></p></div><ol class="oa-log"></ol></div><p class="demo-readout oa-read" aria-live="polite"></p>`,
        css: '.demo-controls .oa-tick{flex-direction:row;align-items:center}.oa-shop{border:1px solid var(--border);border-radius:10px;padding:4px 14px;margin-bottom:10px}.oa-count.is-guess{color:#fbbf24}.oa-log{margin:0;padding-left:1.4em}:root[data-theme="light"] .oa-count.is-guess{color:#92400e}',
        js(root, G) {
          const $ = s => root.querySelector(s); let real, busy, timer, start;
          const cart = (n, guess) => { G.put($('.oa-count'), 'Cart (' + n + ')'); $('.oa-count').className = 'oa-count' + (guess ? ' is-guess' : ''); };
          const log = text => $('.oa-log').appendChild(G.el('li', {}, (start ? Math.round((performance.now() - start) / 100) / 10 : 0).toFixed(1) + ' s: ' + text));
          function reset() {
            clearTimeout(timer); real = 2; busy = false; start = 0; cart(2); G.clear($('.oa-log')); G.clear($('.oa-text')); $('.oa-shop').hidden = false;
            G.put($('.oa-add'), 'Add to cart'); $('.oa-add').setAttribute('aria-disabled', 'false'); G.put($('.oa-read'), 'The real count is 2. Press "Add to cart".');
          }
          function finish(kind) {
            busy = false; G.put($('.oa-add'), 'Add to cart'); $('.oa-add').setAttribute('aria-disabled', 'false');
            if (kind === 'throw') { $('.oa-shop').hidden = true; log('the error boundary has replaced the shop'); G.put($('.oa-read'), 'The whole shop is gone because of one button. Return expected refusals instead.'); return; }
            if (kind === 'saved') real = 3;
            cart(real); log('the answer is here, the page shows the real count: ' + real);
            G.put($('.oa-text'), kind === 'sold' ? 'Sorry, the last pair has just been sold.' : 'The pair is in your cart.');
            G.put($('.oa-read'), kind === 'saved' ? 'The real count is now 3. Nothing jumps.' : kind === 'sold' ? 'The count is 2 again, and the text says why.' : 'The pair is saved, but the count says 2. The action has forgotten to refresh the page.');
          }
          $('.oa-add').addEventListener('click', () => {
            if (busy) return;
            const kind = $('.oa-kind').value, guess = $('.oa-guess').checked; busy = true; start = performance.now(); G.clear($('.oa-log')); G.clear($('.oa-text')); G.put($('.oa-add'), 'Adding…'); $('.oa-add').setAttribute('aria-disabled', 'true');
            log(guess ? 'click, the page shows a guess: ' + (real + 1) : 'click, the count does not change'); cart(guess ? real + 1 : real, guess);
            G.put($('.oa-read'), guess ? 'Yellow means: this is only a guess.' : 'The person waits, and may click again.'); timer = setTimeout(() => finish(kind), 1200);
          });
          $('.oa-again').addEventListener('click', reset); $('.oa-kind').addEventListener('change', reset); $('.oa-guess').addEventListener('change', reset); reset();
        },
        read: 'Try "saves, but refreshes nothing". The server has done everything right, and still the person sees that the pair is taken away again.'
      },
      {
        title: 'One wish, sent several times',
        intro: 'Mira wants one pair. The button is not blocked here, so every click is sent. Choose where the key comes from, and look at what ends up in her cart.',
        markup: `<div class="demo-controls"><label>Key <select class="dk-key"><option value="none">no key</option><option value="click">a new one for every click</option><option value="form">one for the form</option></select></label><label>Quick clicks <select class="dk-clicks"><option>1</option><option selected>2</option><option>3</option></select></label><label>Size <select class="dk-size"><option value="50">43, 50 pairs left</option><option value="1">42, the last pair</option></select></label><label class="dk-tick"><input type="checkbox" class="dk-net"> The last request is sent twice</label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Request</th><th scope="col">Key</th><th scope="col">Answer of the server</th></tr></thead><tbody class="dk-rows"></tbody></table></div><p class="demo-readout dk-read" aria-live="polite"></p>`,
        css: '.demo-controls .dk-tick{flex-direction:row;align-items:center}.dk-rows .is-extra{color:#f87171;font-weight:700}:root[data-theme="light"] .dk-rows .is-extra{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['a1', 'b7', 'c4'];
          function draw() {
            const how = $('.dk-key').value, clicks = Number($('.dk-clicks').value), known = new Set(); let stock = Number($('.dk-size').value), pairs = 0, last = '';
            const sent = Array.from({ length: clicks }, (_, i) => ['click ' + (i + 1), how === 'none' ? null : how === 'click' ? names[i] : 'a1']);
            if ($('.dk-net').checked) sent.push(['click ' + clicks + ', sent again', sent[clicks - 1][1]]);
            G.put($('.dk-rows'), sent.map(([who, key]) => {
              const repeat = key !== null && known.has(key);
              if (repeat) last = 'a repeat, nothing changes'; else if (stock > 0) { stock--; pairs++; if (key) known.add(key); last = pairs === 1 ? 'saved' : 'saved, pair number ' + pairs; } else last = 'sold out';
              return G.el('tr', {}, G.el('th', { scope: 'row' }, who), G.el('td', {}, key || 'none'), G.el('td', { class: (!repeat && pairs > 1) || last === 'sold out' ? 'is-extra' : null }, last));
            }));
            G.put($('.dk-read'), pairs > 1 ? 'Mira wanted one pair and has ' + pairs + ' in her cart.' : last === 'sold out' ? 'Mira has the pair. But the last answer says "sold out", and this is the one that she reads.' : 'Mira has one pair, and the last answer says so.');
          }
          ['.dk-key', '.dk-clicks', '.dk-size', '.dk-net'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Choose "a new one for every click" and the last pair in size 42. Mira gets the pair with her first click, and her second click tells her that it is sold out.'
      }
    ],
    mistakes: [
      { wrong: 'If the action fails, I have to set the number back myself.', right: 'The guess ends with the transition, and the real value remains. What you do have to write is the reason, next to the button.' },
      { wrong: 'It was saved, so the number will surely stay at 3.', right: 'Only if the action also refreshes the page. Without `updateTag` or `refresh`, the page falls back to the old count.' },
      { wrong: 'The button is disabled while sending, so double submits are impossible.', right: 'Two clicks can come before the next render, and a reload or a retry can send the request again. Only the server can recognise a repeat.' },
      { wrong: 'I call `crypto.randomUUID()` in the click handler, so every request has a key.', right: 'Then a double click has two keys and counts as two wishes. Make the key once per form.' },
      { wrong: 'I read the stock, and if it is more than 0, I save.', right: 'Two people can read the same 1. Put the condition into the `update` itself, and count the changed rows.' },
      { wrong: 'Next.js runs the actions one after the other, so there are no races.', right: 'That is true for one browser. Two people, or two tabs, reach the server at the same time.' },
      { wrong: 'It feels fast and rolls back, so it is finished.', right: 'Test two people with one pair, the same key twice, and blocked scripts. Then watch how often the server refuses after a guess.' }
    ],
    say: [
      'I keep the real cart count from the server, and lay a guess on top with useOptimistic. The guess lives only as long as the transition. If the action is refused, it simply ends and the real count is shown again. So I write no rollback, but I do have to say why. That text comes back from the action through useActionState, and stands next to the button in an alert region.',
      'On success, the action must also refresh the page, in Next.js 16 with updateTag. Otherwise the guess ends, the page still has the old count, and the number jumps back although the pair was saved.',
      'The server decides about stock and price. For the last pair I use one update with the condition that there is more than zero, in the same transaction as the line in the cart. Next.js sends the actions of one browser one at a time, but two people arrive in parallel, so the database has to settle it.',
      'Against double submits I use an idempotency key that is made once per form, and saved with the line. A key per click would not help against a double click. Blocking the button is only politeness. And I would not guess for payments, or when only the last few pairs are left.'
    ],
    follow: [
      ['Why not simply use `useState` and set it back in a `catch`?', 'It works for one click. With two clicks at once, an answer that comes late can set back the wrong one. `useOptimistic` always starts from the real value and lays the open guesses on top. If the real value changes in between, React calculates again with the new one, provided that you use the function in the second argument.'],
      ['Can the browser show a price, and can the server still have another one?', 'Yes, for example if the price was changed while the page was open. I would send the price that the person **has seen** along with the wish. The server does not use it for calculating, but only compares it. If they differ, it returns "The price is now €139. Add it anyway?". The person decides, and nobody is surprised at the checkout.'],
      ['Does the form really work without JavaScript?', 'Before the script files have loaded, yes. We blocked them, and the pair arrived in the cart. If JavaScript is switched off completely, there is a limit: in our test the content inside of `Suspense` stayed invisible, because a small script in the page moves it to its place. To serve these people too, the form would have to stand outside of such a boundary.'],
      ['How long do you keep the keys?', 'Here the key is stored in the line of the cart, so it lives as long as the line. For orders and payments I would use a table of its own, together with the answer that was given. Keep it longer than any repeat can take, for example a day, and then tidy up. If you delete it too early, a late repeat counts as a new wish.'],
      ['Three clicks on "plus one" take 1.8 seconds. How do you make that faster?', 'By not sending three wishes. For a quantity I let the person click, show the guess at once, and send only the final target after a short pause: "make it 5". That is one request, and sending it twice does no harm. I would also not use Server Actions for loading data, because a slow one holds up all the others from the same browser.']
    ],
    quiz: [
      ['The cart shows 2. Mira clicks, sees 3, and after 600 ms sees 2 again. The database has her third line. What is missing?', 'A refresh in the action, for example `updateTag`. The guess has ended, and the page still has the old real count.'],
      ['The action returns "sold out". Which line of code sets the number from 3 back to 2?', 'None. The transition is over, so the guess is no longer added to the real 2.'],
      ['You make the key in the click handler. Mira double-clicks, and 50 pairs are in stock. How many does she get?', 'Two, if both clicks get through. The keys are different, so the server sees two wishes.'],
      ['Two requests arrive at the same time and both run `select pairs`. Both read 1. What happens next?', 'Both think that they may sell. Use one `update` with `where pairs > 0`, and only one of them changes a row.'],
      ['Three quick clicks, 600 ms per action, one browser. When does the page show the final real number?', 'After about 1.8 seconds. The actions run one after the other, and the guesses stay until the last one has finished.'],
      ['The form has a hidden field with the price of €129. What do you say in the review?', 'Anybody can change it to €1. The server must read the price itself. At most, the field may be used for a comparison.'],
      ['A `role="alert"` element is added to the page together with its text, and a screen reader is silent. Why?', 'Some of them only notice changes in an element that was already there. Render it empty from the start, and then put the text in.']
    ],
    takeaways: [
      'An optimistic value is a guess on top of the real value, and it lives as long as the transition.',
      'The way back is automatic, but the explanation is your work.',
      'After saving, refresh the page with `updateTag` or `refresh`, or the good news is taken back.',
      'Stock and price are decided on the server, with the condition inside of the `update`.',
      'One browser sends its Server Actions one after the other, but two people arrive at the same time.',
      'Make the idempotency key once per form and not once per click.',
      'Return expected refusals, and throw only real faults.',
      'Do not guess where a wrong success is expensive, or where a refusal is likely.'
    ],
    related: ['fix-fetch-race', 'gssp-to-app-router', 'controlled-vs-uncontrolled', 'error-boundaries-suspense', 'use-client-bundle-bloat'],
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
      good: [
        '`useOptimistic` lays a guess on the real count for the length of the transition. A refusal needs no rollback code, but a reason at the button. A success needs `updateTag`, or the count falls back.',
        'The server decides stock and price with one conditional `update` in a transaction, and an idempotency key made once per form makes double clicks and resent requests harmless.'
      ],
      code: { lang: 'jsx', tags: ['react', 'server-actions', 'useOptimistic'], src: "const [shown, addOne] = useOptimistic(count, current => current + 1);\nconst [answer, formAction, pending] = useActionState(addToCart, '');\n\nstartTransition(() => {\n  addOne();\n  formAction(formData);\n});" }
    }
  });
})();
