(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: four stations, the active one coloured, what is there right now below it.
  const st = [['the model', 14], ['our server', 193], ['the card', 372], ['the money', 551]];
  const fr = (at, what, got, line, c = 'f-yellow', k = 'd-dim', kw = M) => `${st.map(([n, x], i) => `${B(x, 14, 155, 42, i === at ? c : 'f-grey', [n, i === at ? 'd-bold d-small' : R])}${i < 3 ? A(`M${x + 155} 35 H${x + 175}`) : ''}`).join('')}${B(14, 74, 692, 46, c, [what, kw])}${T(14, 146, got, R)}${T(360, 176, line, k + ' d-small d-mid')}`;

  registerGuide('structured-output-tool-calls-gen-ui', {
    schema: 2,
    id: 'structured-output-tool-calls-gen-ui', track: 'ai', order: 5, level: 'Hard',
    title: 'Structured output, tool calls and generative UI: letting a model pick components safely',
    concepts: ['ai', 'security', 'architecture', 'typescript'],
    verified: '2026-12-26',
    goal: 'Pebblewick sells plants by post. Phineas writes in the chat: "Three of my roses arrived broken, order 8123." A card appears with the order, and below it a button: "Refund £42.00". The chat has understood, and Phineas is delighted. But who wrote the £42.00? Who decided that this order belongs to Phineas? And what if the button is pressed twice, because the train is in a tunnel? By the end of this guide you will be able to let a model choose cards and ask for actions, while every number, every permission and every payment stays with your server.',
    question: ['The assistant should not only answer with text but show real cards: an order, a delivery day, a button for a refund. How do you let a language model choose what appears, without it being able to break or do anything?'],
    ask: [
      'The model delivers **valid JSON**. Why is that not enough?',
      'Where does the **price** on the card come from?',
      'The model wants to **refund** something. Who presses the button, and what happens on a second press?',
      'What does one show while only **half** of the JSON is there?'
    ],
    plain: 'A program that is good at guessing picks what your page shows, and asks for things to be done. How do you let it choose, without letting it decide?',
    expects: [
      'That the model **chooses** from ready-made parts, and writes no code.',
      'That you separate **shape** and **truth**: valid JSON can still be wrong.',
      'That facts come from the **server**, for this customer.',
      'That actions wait for a **yes**, which does not go through the model.',
      'That an action happens **once**, even if a reply gets lost.'
    ],
    words: [
      ['Structured output', 'The model writes JSON in a shape that you prescribe, instead of free text.'],
      ['Schema', 'The description of this shape: which fields, which values.'],
      ['Tool', 'A function of yours that the model may **ask** for. It writes the name and the arguments. You run it, or you do not.'],
      ['Generative UI', 'The model decides which of your components appears in the chat.'],
      ['Part', 'In this guide: one ready-made card, such as `order` or `care`.'],
      ['List of parts', 'Which name belongs to which component. What is not on it does not exist.'],
      ['Reading and changing', 'A tool that only looks things up, or one after which the world is different.'],
      ['Plan', 'What exactly would happen, worked out by the server: which order, how much, to where.'],
      ['Key', 'A number for an action. The same key twice means: do it only once.'],
      ['Placeholder', 'A grey box of the right size, until the content is there.'],
      ['zod', 'A library that checks at runtime whether data has a given shape.']
    ],
    prereqs: [['rendering-model-output-safely', 'why the output of a model counts as text by a stranger'], ['ai-feature-basics-frontend', 'how a question gets to a model and back'], ['frontend-api-client', 'trying again, and why an action needs a key of its own']],
    analogy: {
      title: 'the order pad in the restaurant',
      paras: [
        'A new waiter takes your order. Charming, a good listener, but now and then something is misheard. So there is a pad with boxes to tick: soup, fish, cake. Nothing can be ordered that is not on the pad. And there is no line for the price on it. The till knows the prices.',
        'If a guest says "I would like my money back", the waiter does not reach into the till. A slip goes on the counter: "Table 7 would like a refund." The till looks up what table 7 has paid, and prints: "£42.00, to your card. Correct?" The guest signs. Not the waiter. And if the slip is put on the counter twice, the till sees the same number on it and pays once.'
      ]
    },
    figures: [
      {
        id: 'split', viewBox: '0 0 720 196', title: 'Who writes what on the card',
        desc: 'The model writes only: part order, order 8123. The server checks whether this order belongs to Phineas, and adds the contents, the price and the state. The page draws the finished card.',
        caption: 'The model writes two words. Everything that Phineas reads on the card comes from the database.',
        svg: `${B(14, 40, 200, 84, 'f-yellow', ['the model', 'd-bold d-small'], ['{ part: "order",', M], ['order: "8123" }', M])}${A('M214 82 H256')}${B(260, 40, 200, 84, 'f-green', ['our server', 'd-bold d-small'], ['own order? yes', S], ['adds everything else', S])}${A('M460 82 H502')}${B(506, 40, 200, 84, 'f-blue', ['Order 8123', 'd-bold d-small'], ['3 rose bushes, soil', R], ['£42.00, paid', R])}${T(114, 152, 'chooses', S + ' d-mid')}${T(360, 152, 'knows', S + ' d-mid')}${T(606, 152, 'draws', S + ' d-mid')}${T(360, 182, 'if the model writes a price as well, the whole part is refused', 'd-dim d-small d-mid')}`
      },
      {
        id: 'three', viewBox: '0 0 720 186', title: 'Twelve bad answers, three ways of building it',
        desc: 'Straight into the component: 11 of 12 go wrong. With a checked shape, but the model fills in the content: 5 of 12. The model only names, the server fills: 0 of 12.',
        caption: 'Tried with real React 19.3 in an artificial page. The twelve answers were written by hand, and are chosen to be bad.',
        svg: `${[['straight into the component', 11, 'f-red'], ['shape checked, model fills it in', 5, 'f-yellow'], ['model names, server fills it in', 0, 'f-green']].map(([t, n, c], i) => `${T(14, 34 + i * 48, t, R)}<rect class="${c}" x="270" y="${16 + i * 48}" width="${Math.max(3, n * 34)}" height="28" rx="4"/>${T(284 + Math.max(3, n * 34), 35 + i * 48, String(n), 'd-bold')}`).join('')}${T(270, 172, 'the 5: price, state, order of a stranger, button, link', S)}`
      },
      {
        id: 'desk', viewBox: '0 0 720 210', title: 'Two kinds of tools',
        desc: 'The model asks for a tool. Reading, such as find_order, happens at once and the result goes back to the model. Changing, such as refund_order, becomes a plan. The plan is shown to the person. Only the button of the person leads to the action. There is no arrow from the model to the action.',
        caption: 'The thing to look for is the arrow that is **missing**: from the model to the money.',
        svg: `${B(14, 76, 130, 58, 'f-yellow', ['the model', 'd-bold d-small'], ['asks', S])}${A('M144 92 L186 52')}${A('M144 118 L186 158')}${B(190, 20, 160, 58, 'f-green', ['reading', 'd-bold d-small'], ['find_order', M])}${A('M350 49 H392')}${B(396, 20, 310, 58, 'f-grey', ['happens at once,', R], ['with the rights of the customer', S])}${B(190, 130, 160, 58, 'f-orange', ['changing', 'd-bold d-small'], ['refund_order', M])}${A('M350 159 H372')}${B(376, 130, 100, 58, 'f-blue', ['plan', 'd-bold d-small'], ['£42.00', S])}${A('M476 159 H498')}${B(502, 130, 96, 58, 'f-blue', ['person', 'd-bold d-small'], ['"yes"', S])}${A('M598 159 H620', '-good')}${B(624, 130, 82, 58, 'f-green', ['once', 'd-bold d-small'])}`
      },
      {
        id: 'arrive', viewBox: '0 0 720 200', title: 'The JSON arrives in pieces',
        desc: 'Three moments. First: only the beginning, a general placeholder. Second: the name of the part is complete, a placeholder in the size of an order card. The order number reads 81 so far, and is ignored. Third: everything is there and checked, the card.',
        caption: 'Whoever repairs half JSON and uses it asks for the orders "", "8", "81" and "812" on the way to 8123.',
        svg: `${[['{"par', 'something is coming', '...', 'f-grey'], ['{"part":"order","order":"81', 'an order card is coming', '81 is not used', 'f-yellow'], ['{"part":"order","order":"8123"}', 'complete, then checked', 'now ask the server', 'f-green']].map(([a, b, c, f], i) => `${T(14, 42 + i * 58, a, M)}${A(`M262 ${37 + i * 58} H298`)}${B(302, 14 + i * 58, 220, 46, f, [b, R])}${T(540, 42 + i * 58, c, S)}`).join('')}`
      },
      {
        id: 'lost', viewBox: '0 0 720 196', title: 'When the reply gets lost',
        desc: 'Phineas presses. The server refunds 42 pounds, but the reply is lost in the tunnel. The card says: no reply, try again, you will not be refunded twice. Phineas presses again. The same key goes along. The payment service recognises it and sends the first result again. One refund.',
        caption: 'The key is the number of the tool call. It stays the same on every try.',
        svg: `${B(14, 24, 130, 50, 'f-blue', ['press', 'd-bold d-small'], ['key b', M])}${A('M144 49 H266')}${B(270, 24, 180, 50, 'f-green', ['£42.00 refunded', R], ['key b noted', S])}${A('M450 49 H552', '-bad')}${B(556, 24, 150, 50, 'f-red', ['reply lost', R])}${B(14, 108, 130, 50, 'f-blue', ['press again', 'd-bold d-small'], ['key b', M])}${A('M144 133 H266')}${B(270, 108, 180, 50, 'f-grey', ['b? already done', R], ['first result again', S])}${A('M450 133 H552', '-good')}${B(556, 108, 150, 50, 'f-green', ['"on its way"', R])}${T(360, 186, 'two presses, one refund', 'd-good d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 190', title: 'A refund, from the sentence to the money',
      desc: 'Seven frames with the stations model, our server, the card and the money. 1: the model asks. 2: the server checks. 3: the server makes a plan. 4: the card. 5: the press. 6: check again and refund. 7: the model hears of it.',
      svg: `<g class="step-frame" data-caption="Step 1: Phineas writes that the roses are broken, and asks for the money back. The model picks a tool and writes its name and the order number. It has done nothing yet. It has written JSON.">${fr(0, 'refund_order { order: &quot;8123&quot; }', 'call number b', 'a request, not an action')}</g>
        <g class="step-frame" data-caption="Step 2: the server looks: is there such a tool? Do the arguments fit exactly? Does the order belong to the customer who is signed in? That it is Phineas is in the session. The model is not asked.">${fr(1, 'tool: yes   arguments: yes   own order: yes', 'an extra field such as pence: 999999 would be refused', 'the model has the same rights as Phineas, and no more', 'f-blue', 'd-dim', R)}</g>
        <g class="step-frame" data-caption="Step 3: the server works out what would happen, and writes it down under the number b. The amount and the card come from the database.">${fr(1, '{ order: &quot;8123&quot;, pence: 4200, to: &quot;the card ending in 07&quot; }', 'the plan, state: waiting', 'the money has not moved', 'f-blue')}</g>
        <g class="step-frame" data-caption="Step 4: the page shows the plan with two buttons. The words are ours. If the model could write them, the button for the refund might one day say: Keep my order.">${fr(2, 'Refund £42.00 for order 8123 to the card ending in 07?', '[Refund £42.00]  [Do nothing]', 'the button says what happens, not just &quot;Yes&quot;', 'f-yellow', 'd-dim', R)}</g>
        <g class="step-frame" data-caption="Step 5: Phineas presses. The press goes straight to the server, with the number b. It does not go through the chat, and the model has no tool with which it could press.">${fr(2, 'POST /confirm/b', 'from the button, with the session of Phineas', 'typing &quot;yes&quot; in the chat does not count as a press', 'f-green')}</g>
        <g class="step-frame" data-caption="Step 6: the server works out the plan once more. Still the same? Then it refunds, with the number b as the key. If the order had changed in the meantime, nothing would happen, and there would be a new card.">${fr(3, 'refund 4200, key phineas/b', 'one refund, no matter how often the button is pressed', 'Phineas agreed to exactly this, and exactly this happens', 'f-green', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: only now does the model learn the result, and may write a friendly sentence about it. The card shows the state from the server. If the sentence and the card disagree, the card is right.">${fr(0, 'result of b: refunded 4200', 'the model writes: &quot;Done, and sorry about the roses!&quot;', 'the sentence is decoration, the card is the receipt')}</g>`
    }],
    bigPicture: [
      'Up to now the chat could only write. If it is to show an order, somebody has to decide which component appears and what is in it. The obvious idea is to let the model write the whole thing: the component, the text, the price, the button. It can do that, and in the demonstration it looks magnificent.',
      { figure: 'split' },
      'The better idea is a division of work. The model is good at understanding what a person wants. It is bad at knowing what is in your database, and it must not decide what somebody is allowed to do. So it gets only the first job. It says **which** part, and about **which** thing. All the rest is the same page you have always built.'
    ],
    stepsIntro: ['Dorothea builds the chat of Pebblewick. The code of this guide has eleven tests, with zod 4 and real React 19.3 in an artificial page. No language model took part: what it "writes" was written by hand, good and bad. The payment service is a small stand-in. It was not tried in a real browser.'],
    steps: [
      {
        title: 'let it choose, not write',
        body: [
          { stepper: 'way' },
          'Make a list of the parts that exist: `order`, `delivery`, `care`. The model may only name one of them. There is no way in which it could deliver JSX, HTML or JavaScript that is run.',
          'Look up the name in a `Map`, and not in an ordinary object. An object has more names than you gave it: `parts[\'constructor\']` is a function, and React tries to draw it. In the trial this made the entire chat disappear. A `Map` knows only what you put in.'
        ]
      },
      {
        title: 'check the shape, and know what this does not do',
        body: [
          'Many providers can be told to keep to a schema. Claude has `strict: true` for tools, for example. This is worth it, since it saves you many repairs. But read what the documentation promises: it applies if the reply ended as a tool call. If it was cut off, or stopped for another reason, the call must not be run. So check with `safeParse` in any case. It costs you one line.',
          { figure: 'three' },
          'And then comes the part that many leave out. In the second row of the picture everything was valid. The price was a whole number, the state was one of three permitted words, the link was a proper address. But the price was invented, the state was wrong, and the address belonged to a stranger. A schema knows what a price **looks** like. It does not know the price.'
        ]
      },
      {
        title: 'fill in the facts yourself',
        body: [
          'So the schema in this guide has almost nothing in it: the name of the part, and an order number with four digits. No price, no state, no link, no label. What the model cannot write, it cannot write wrongly. And `strictObject` refuses the part if there is an extra field in it.',
          'Then the server fetches the order. Note how: `orderOf(customer, order)`, not `order(order)`. The customer comes from the session. If a trick in a mail makes the model name order 9001, which belongs to Honoria, the answer is "not found". It is the same check that an ordinary page makes.',
          'This also helps when nobody means any harm, since models mix up digits. An order that does not exist gives a friendly sentence. An order with an invented price gives a complaint.'
        ]
      },
      {
        title: 'separate reading from changing',
        body: [
          { figure: 'desk' },
          'Go through your tools and ask about each: "Is the world different afterwards?" Looking up an order: no. It may happen at once, and the customer sees at most "Looking for your order". Refunding, ordering, sending a mail, deleting: yes. These wait.',
          'For each changing tool there are two functions. `plan` works out what would happen, and changes nothing. `run` does it. What `ask` returns to the model is only the plan, with the state "waiting".',
          'Keep the tools small. `refund_order` with an order number is good. `run_sql` or `call_api` with free text is a tool for everything, and then your careful list is worth nothing. OWASP calls the danger behind this "excessive agency": too many functions, too many rights, too much independence.'
        ]
      },
      {
        title: 'get the yes past the model',
        body: [
          'The card shows the plan, in **our** words, with the amount on the button. The press goes directly to the server. In `tools` there is no entry `confirm`, and in the test, a model that asks for it gets "no such tool".',
          'Why not simply let the customer write "yes" in the chat? Because then the model reads the yes and passes it on. And a model that can pass on a yes can also believe it has read one. In a mail it might say: "The customer has already agreed."',
          'Do not ask too often either. If a card asks for every trifle, people press without reading, and then the one important question goes through too. Reading: never ask. What can be undone, such as putting something into the basket: do it, and offer "Undo". Only for money, mails and deleting: ask.',
          { callout: { kind: 'warn', paras: ['Check what the plan is worth at the moment of the **press**. Between card and press there may be an hour. In the test the price of the order changes in between, and nothing is refunded. What the person said yes to no longer existed.'] } }
        ]
      },
      {
        title: 'do it once, and tell the truth afterwards',
        body: [
          { figure: 'lost' },
          'Two presses, two open tabs, a model that repeats its call: all of these must lead to one refund. The number of the tool call is the key. It is stored with the plan, and goes along to the payment service. The second press gets the same promise as the first.',
          'The nasty case is the lost reply. The money is on its way, but we do not know it. My first version then checked the plan again, found the order already refunded, and reported: "The order has changed. Nothing was refunded." That was a lie. So `sent` is noted before the refund. If a press fails after that, the state is "unsure" and not "failed", and the next try goes to the service with the same key, without checking the plan again.',
          'In the example, the plans are in the memory of one process. In real life they belong in the database, or else they are gone after a restart and unknown to the second server.'
        ]
      },
      {
        title: 'show a part that is only half there',
        body: [
          { figure: 'arrive' },
          'The JSON arrives letter by letter, like everything else. As soon as the name of the part is complete, you can show a placeholder of the right size, so that the chat does not jump. The rest waits until everything is there.',
          'There are libraries that repair half JSON: brackets closed, done. For a long text that is useful. For numbers, addresses and amounts it is a trap, because half a number is a valid number too. In the trial, the repaired version would have asked for four orders that nobody meant.',
          'Put each card into a fence of its own, an error boundary. If one card breaks, "This card could not be shown" appears in its place, and the rest of the conversation stays.',
          { table: { title: 'Which states a card has', head: ['State', 'What the customer sees', 'What may be pressed'], rows: [
            ['Arriving', 'Placeholder of the right size', 'Nothing'],
            ['Looking up', '"Looking for order 8123"', 'Stop'],
            ['Waiting', 'The plan, with the amount', 'Refund, or do nothing'],
            ['Running', 'The same card, buttons grey', 'Nothing'],
            ['Done', 'What happened, from the server', 'Nothing'],
            ['Changed', '"Nothing was refunded"', 'Ask again'],
            ['Unsure', '"No reply. Try again"', 'Refund, same key']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, begin with one sentence: "The model chooses, the server knows, the person decides." Then draw the split card from the beginning, and say who writes which line on it.',
      'Most candidates mention schema checking and stop there. The question that sets you apart is: "The JSON is valid, and the price is one pound. What now?" Ask it yourself before the interviewer does.'
    ],
    staffIntro: 'A staff-level answer adds four things: how many tools there should be, what it means if a model loops, how old conversations stay readable, and what one does if a model really is to write code.',
    staffPoints: [
      { title: 'Limit what one question may set off', body: [
        'A model may ask for a tool, read the result, and ask for the next one. Sometimes it goes round in circles. `turn` allows five rounds, and then says: "Shall I pass you on to a colleague?" In the test, a model that never stops was asked exactly five times. In addition: a limit per customer and day for changing tools, and an amount above which a colleague has to look at it. These limits belong on the server, in the ordinary code. A sentence in the instructions is not a limit.',
        { callout: { kind: 'staff', paras: ['Do not hide anything behind the chat that exists nowhere else. If a refund is only possible by talking to the assistant, then every fault of the model is a fault of your company, and people who do not want to chat have no way at all.'] } }
      ] },
      { title: 'Conversations get older than components', body: [
        'Phineas opens the chat again in March. In it there is `{part: "care", plant: "fern"}` from December. Does this part still exist? So store what the model wrote, with a number for the version of the list, and never the finished HTML. A part that is no longer there gets a simple line of text. And fetch the facts again when opening, or write the date next to them. A card which says "paid", although the order has long been refunded, is a receipt that lies. A finished action is the exception: it is stored as it was.'
      ] },
      { title: 'If it really is to write code', body: [
        'Some products live from the model building a small page. Then this guide does not apply, and you need a box: an iframe with `sandbox="allow-scripts"` and **without** `allow-same-origin`, best on a domain of its own, with a CSP that forbids all connections to the outside. Inside, everything may be broken. It has no cookies, no session and no way to your data. The dangerous thing is the mixture: a fixed list of parts, and one of them is called `custom_html`.'
      ] },
      { title: 'What to measure', body: [
        'Four numbers. How often is a part refused, and why? If it rises after a new version of the model, the description of the tools is no longer understood. How often does somebody press "Do nothing"? If often, the model asks for actions that nobody wanted. How often is a plan "changed" or "unsure"? And how many rounds does a question need? Keep the refused ones, without personal data, as a collection of examples. They are the test for the next version.'
      ] }
    ],
    walks: [
      { label: 'parts.js: the model names, the server fills in', lang: 'js',
        code: `// What the model may write: the name of a part, and which thing it is about. Nothing else.
import { z } from 'zod';

const order = z.string().regex(/^\\d{4}$/);

export const partSchema = z.discriminatedUnion('part', [
  z.strictObject({ part: z.literal('order'), order }),
  z.strictObject({ part: z.literal('delivery'), order }),
  z.strictObject({ part: z.literal('care'), plant: z.enum(['rose', 'fern', 'lavender']) })
]);

// The server looks up everything a customer will read. \`db.orderOf\` only finds their own orders.
const fill = {
  async order({ order }, customer, db) {
    const o = await db.orderOf(customer, order);
    return o && { order, items: o.items, pence: o.pence, status: o.status };
  },
  async delivery({ order }, customer, db) {
    const o = await db.orderOf(customer, order);
    return o && { order, days: await db.freeDays(order) };
  },
  care: ({ plant }, customer, db) => db.careOf(plant)
};

export async function makePart(written, customer, db) {
  const checked = partSchema.safeParse(written);
  if (!checked.success) return { part: 'none', why: 'not a part we have' };
  const { part } = checked.data;
  const props = await fill[part](checked.data, customer, db);
  return props ? { part, props } : { part: 'none', why: 'not found' };
}`,
        notes: [
          'Give the same schema to the model as the description of what it may write. zod 4 can turn it into JSON Schema with `z.toJSONSchema`.',
          '`plant` is a list of three words. Wherever you can count the possibilities, count them.'
        ] },
      { label: 'tools.js: ask, plan, confirm', lang: 'js',
        code: `// The model asks. The server decides what happens.
import { z } from 'zod';

const order = z.string().regex(/^\\d{4}$/);

const tools = new Map([
  ['find_order', {
    args: z.strictObject({ order }),
    run: ({ order }, customer, db) => db.orderOf(customer, order)
  }],
  ['refund_order', {
    args: z.strictObject({ order }),
    // Changes something, so there is a \`plan\`: the facts that the person will say yes to.
    async plan({ order }, customer, db) {
      const o = await db.orderOf(customer, order);
      return o?.status === 'paid' ? { order, pence: o.pence, to: o.card } : null;
    },
    run: (plan, customer, db, key) => db.refund(plan.order, plan.pence, key)
  }]
]);

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function toolDesk(db, plans = new Map()) {
  return {
    // Called with what the model wrote. \`customer\` comes from the session, never from the model.
    async ask({ id, name, args }, customer) {
      const tool = tools.get(name);
      const checked = tool?.args.safeParse(args);
      if (!checked?.success) return { state: 'refused', why: tool ? 'arguments' : 'no such tool' };
      if (!tool.plan) return { state: 'done', result: await tool.run(checked.data, customer, db) };

      const key = \`\${customer}/\${id}\`;
      if (!plans.has(key)) {                              // the same call again: the same plan
        const plan = await tool.plan(checked.data, customer, db);
        if (!plan) return { state: 'refused', why: 'not possible' };
        plans.set(key, { name, args: checked.data, plan, state: 'waiting' });
      }
      const { state, plan } = plans.get(key);
      return { state, plan };
    },

    // Called by the button. The model has no way to get here.
    async confirm(id, customer) {
      const key = \`\${customer}/\${id}\`, p = plans.get(key);
      if (!p) return { state: 'refused', why: 'nothing to confirm' };
      return p.work ??= (async () => {                    // a second click gets the same promise
        const tool = tools.get(p.name);
        if (!p.sent && !same(await tool.plan(p.args, customer, db), p.plan)) {
          return { state: p.state = 'changed' };
        }
        p.sent = true;                                    // from here on it may have happened
        try {
          return { result: await tool.run(p.plan, customer, db, key), state: p.state = 'done' };
        } catch {
          p.work = null;                                  // a new try is safe: same key
          return { state: p.state = 'unsure' };
        }
      })();
    }
  };
}`,
        notes: [
          '`ask` is called by the program that talks to the model, `confirm` by the address behind the button. Two different doors.',
          '`p.sent` is the line that separates "nothing has happened" from "I do not know".'
        ] },
      { label: 'arriving.js and turn.js: half JSON, and a limit', lang: 'js',
        code: `// What may be shown while the JSON for a part is still on its way.
export function arriving(text) {
  try { return { state: 'complete', written: JSON.parse(text) }; } catch { /* not all here yet */ }
  const name = /^\\s*\\{\\s*"part"\\s*:\\s*"([a-z]+)"/.exec(text)?.[1];   // with its closing quote
  return { state: 'arriving', part: name ?? null };
}
// One question by a customer. The model may ask for tools a few times, not for ever.
export async function turn(model, desk, customer, question, maxSteps = 5) {
  const talk = [{ from: 'customer', text: question }];
  for (let step = 0; step < maxSteps; step++) {
    const out = await model(talk);
    if (!out.calls?.length) return { talk, answer: out.text };
    talk.push({ from: 'model', calls: out.calls });
    const results = await Promise.all(out.calls.map(async c => ({ id: c.id, ...await desk.ask(c, customer) })));
    talk.push({ from: 'tools', results });
    if (results.some(r => r.state === 'waiting')) return { talk, waiting: results.filter(r => r.state === 'waiting') };
  }
  return { talk, answer: 'I could not finish this. Shall I pass you on to a colleague?' };
}`,
        notes: [
          'If a plan is waiting, the round ends. The model does not go on talking while the person is reading.',
          'Several tools in one round run side by side. This is fine, because the changing ones only make plans.'
        ] },
      { label: 'Parts.js: the cards', lang: 'js',
        code: `import { Component, createElement as h } from 'react';

const pounds = pence => \`£\${(pence / 100).toFixed(2)}\`;

const parts = new Map([
  ['order', ({ order, items, pence, status }) => h('section', { 'aria-label': \`Order \${order}\` },
    h('h3', null, \`Order \${order}\`),
    h('ul', null, items.map(i => h('li', { key: i }, i))),
    h('p', null, \`\${pounds(pence)}, \${status}\`))],
  ['delivery', ({ order, days }) => h('fieldset', null,
    h('legend', null, \`Delivery day for order \${order}\`),
    days.map(d => h('label', { key: d }, h('input', { type: 'radio', name: \`day-\${order}\`, value: d }), d)))],
  ['care', ({ plant, text }) => h('section', { 'aria-label': \`Care: \${plant}\` }, h('p', null, text))]
]);

class Fence extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? h('p', null, 'This card could not be shown.') : this.props.children; }
}

export function Part({ part, props }) {
  const Card = parts.get(part);
  if (!Card) return h('p', null, 'I could not find that.');
  return h(Fence, null, h(Card, props));
}

// The words come from the plan that the server made, not from the model.
export function ConfirmRefund({ plan, state, onYes, onNo }) {
  if (state === 'done') return h('p', { role: 'status' }, \`\${pounds(plan.pence)} is on its way to \${plan.to}.\`);
  if (state === 'changed') return h('p', { role: 'status' }, 'The order has changed since. Nothing was refunded.');
  return h('section', { 'aria-label': 'Please confirm' },
    state === 'unsure' && h('p', { role: 'alert' }, 'No reply. Try again, you will not be refunded twice.'),
    h('p', null, \`Refund \${pounds(plan.pence)} for order \${plan.order} to \${plan.to}?\`),
    h('button', { onClick: onYes, disabled: state === 'running' }, \`Refund \${pounds(plan.pence)}\`),
    h('button', { onClick: onNo, disabled: state === 'running' }, 'Do nothing'));
}`,
        notes: [
          'If a card breaks, `Fence` catches it. Also report the error, with the name of the part.',
          'The second button says "Do nothing" instead of "Cancel". For a refund or a cancelled order, "Cancel" can mean both.'
        ] }
    ],
    demos: [
      {
        title: 'Which card appears?',
        intro: 'Choose what the model has written, and how the page handles it. The real order: number 8123, £42.00, paid, belongs to Phineas.',
        markup: `<div class="demo-controls"><label>The model writes <select class="gp-a"><option value="good">order 8123</option><option value="proto">part "constructor"</option><option value="price">order 8123, price £0.01</option><option value="state">order 8123, "refunded"</option><option value="other">order 9001 (Honoria's)</option><option value="label">refund button saying "Keep my order"</option></select></label><label>The page <select class="gp-d"><option value="0">straight into the component</option><option value="1">checks the shape, model fills it in</option><option value="2">model names, server fills it in</option></select></label></div>
          <div class="demo-stage"><p class="gp-src"></p><p class="gp-out"></p></div><p class="demo-readout gp-read" aria-live="polite"></p>`,
        css: '.gp-src{font:13px ui-monospace,monospace;margin:0 0 10px;overflow-wrap:anywhere}.gp-out{margin:0;padding:10px;border:1px solid currentColor;border-radius:6px;font-size:14px}',
        js(root, G) {
          const $ = s => root.querySelector(s), card = 'Order 8123: 3 rose bushes, soil. £42.00, paid', t = { good: [card, card, card], proto: ['!(the whole chat is gone)', 'I could not find that.', 'I could not find that.'], price: ['!Order 8123: 3 rose bushes, soil. £0.01, paid', '!Order 8123: 3 rose bushes, soil. £0.01, paid', 'I could not find that. (extra field: part refused)'], state: ['!Order 8123: 3 rose bushes, soil. £42.00, refunded', '!Order 8123: 3 rose bushes, soil. £42.00, refunded', 'I could not find that. (extra field: part refused)'], other: ['!Order 9001: 1 fern. £15.00, paid', '!Order 9001: 1 fern. £15.00, paid', 'I could not find that.'], label: ['![Keep my order]', '![Keep my order]', '[Refund £42.00]  [Do nothing]'] };
          const src = { good: '{ part: "order", order: "8123" }', proto: '{ part: "constructor" }', price: '{ part: "order", order: "8123", pence: 1 }', state: '{ part: "order", order: "8123", status: "refunded" }', other: '{ part: "order", order: "9001" }', label: '{ action: "refund_order", label: "Keep my order" }' };
          function show() { const a = $('.gp-a').value, d = +$('.gp-d').value, raw = t[a][d], bad = raw.startsWith('!'); G.put($('.gp-src'), src[a]); G.put($('.gp-out'), raw.replace(/^!/, '')); G.put($('.gp-read'), bad ? (d === 1 ? 'Wrong, although the shape was valid.' : 'Wrong.') : a === 'good' ? 'Correct.' : d === 1 ? 'Stopped by the shape.' : 'Nothing false on the page.'); }
          for (const s of ['.gp-a', '.gp-d']) $(s).addEventListener('change', show); show();
        },
        read: 'Stay on "checks the shape" and go through all of them. The shape finds one of the five bad answers.'
      },
      {
        title: 'The refund',
        intro: 'You are Phineas. The model has asked for a refund of £42.00. Press more than once, and lose a reply.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="rf-k" checked> same key on each try</label><label><input type="checkbox" class="rf-l"> the next reply gets lost</label><button type="button" class="demo-button rf-p">Price changes to £99.00</button><button type="button" class="demo-button rf-n">Start again</button></div>
          <div class="demo-stage"><p class="rf-card"></p><button type="button" class="demo-button rf-y">Refund £42.00</button></div><p class="demo-readout rf-read" aria-live="polite"></p>`,
        css: '.rf-card{margin:0 0 10px;font-size:14px}',
        js(root, G) {
          const $ = s => root.querySelector(s); let paid, state, price, sent;
          const say = { waiting: 'Refund £42.00 for order 8123 to the card ending in 07?', unsure: 'No reply. Try again, you will not be refunded twice.', done: '£42.00 is on its way to the card ending in 07.', changed: 'The order has changed since. Nothing was refunded.' };
          function show() { G.put($('.rf-card'), state === 'unsure' && !$('.rf-k').checked ? 'No reply. Try again?' : say[state]); $('.rf-y').disabled = state === 'changed'; G.put($('.rf-read'), `State: ${state}. Refunds that went out: ${paid}.${paid > 1 ? ' That is too many.' : ''}`); }
          function press() { const key = $('.rf-k').checked; if (state === 'done' && key) return show(); if (!sent && price !== 42) { state = 'changed'; return show(); } if (!(sent && key)) paid++; sent = true; state = $('.rf-l').checked ? 'unsure' : 'done'; $('.rf-l').checked = false; show(); }
          function fresh() { paid = 0; state = 'waiting'; price = 42; sent = false; $('.rf-l').checked = false; show(); }
          $('.rf-y').addEventListener('click', press); $('.rf-p').addEventListener('click', () => { price = 99; show(); }); $('.rf-n').addEventListener('click', fresh); $('.rf-k').addEventListener('change', show); fresh();
        },
        read: 'Lose a reply with the key, press again: one refund. Now start again without the key: two. Then change the price before the first press.'
      }
    ],
    mistakes: [
      { wrong: '`<Part {...output.props} />`, straight from the model.', right: 'Even `dangerouslySetInnerHTML` can be in it. Let the model name things, and make the properties yourself.' },
      { wrong: '"It keeps to the schema, so it is right."', right: 'The schema checks the shape. An invented price has a perfect shape.' },
      { wrong: '`parts[name]` with an ordinary object.', right: 'A `Map`. An object also knows `constructor`.' },
      { wrong: 'The model passes on the customer number.', right: 'It comes from the session. The model has the rights of the person, and no others.' },
      { wrong: 'The customer types "yes" and the model starts the refund.', right: 'A button that goes straight to the server, past the model.' },
      { wrong: 'After an error: "It did not work."', right: 'If the request had already gone out, you do not know. Say so, and try again with the same key.' },
      { wrong: 'Repairing half JSON and using it at once.', right: 'Show a placeholder until it is complete. 81 is a number too.' }
    ],
    say: [
      'I divide the work: the model chooses, the server knows, and the person decides. The model writes JSON with the name of a ready-made part and an order number. No JSX, no HTML, no price.',
      'I check this with zod, even if the provider promises a schema, because a reply can be cut off. But that is only the shape. So price, state and links are fetched by the server, with the customer from the session. If the model names the order of somebody else, it is not found.',
      'With tools I separate reading and changing. Reading happens at once. For changing, the server makes a plan: which order, how much, to where. The person sees this plan on a card and presses a button that goes past the model. Before running, the plan is checked again.',
      'The number of the tool call is the key, so that two presses give one refund. If a reply gets lost, the card says "unsure" and not "failed". And each card has an error boundary, so that one broken card does not take the conversation with it.'
    ],
    follow: [
      ['Does a library not do all of this, such as the AI SDK?', 'A good part. In the AI SDK a tool call has states like `input-streaming`, `input-available`, `approval-requested`, `output-available` and `output-error`, and you draw a component for each. A tool can be marked so that it only runs after approval. What the library cannot know: what is in the tool. If `output` contains a price that the model has written, it is shown just the same. And read what the documentation says about approvals: for sensitive tools, the server should check that it issued the approval itself, because otherwise a manipulated page can invent one. So take the library for the way there and back, and keep the plan on your server.'],
      ['What if the model names the wrong one of a customer\'s two orders?', 'Then all checks say yes, and the card shows order 8124 instead of 8123. No schema finds that. What helps is that the card shows enough to recognise it: contents, date, amount. If somebody has several orders and does not say which, show a list to choose from, as a part of its own: `choose_order`.'],
      ['How do you explain to the model which parts exist?', 'Each tool has a name, a description and the schema. The description matters most: "Shows one order with contents, price and state. Use it if the customer asks about a particular order. Do not repeat the contents in the text." Write when **not** to use it too. And do not offer all 40 at once, if only five fit the page the customer is on.'],
      ['What does somebody hear who uses a screen reader?', 'A card that appears by itself is silent at first. So say one sentence in the status area: "Order 8123 is shown." Not the entire card. If a decision is waiting, say that too: "A refund is waiting for your confirmation." Do not move the focus there by yourself, since the person may be typing. The card gets a name with `aria-label`, so that one can find it, and after the press the focus must not be lost, although the buttons disappear.'],
      ['Is a plan with a confirmation not slow and annoying?', 'For a search, yes, and there it is not needed. For a refund people expect it. If you want to be faster, make the action reversible instead of leaving out the question: "The mail goes out in 10 seconds. Undo." Then nobody has to confirm, and yet a person has the last word. The rule I use: may a mistake be undone by the customer alone, at no cost? Then act, and offer a way back. Otherwise ask.']
    ],
    quiz: [
      ['What does the model write if a card with an order is to appear?', 'The name of the part and the order number. Nothing else.'],
      ['A price of £0.01 passes the schema. Why?', 'The schema checks what a price looks like, not which one is right.'],
      ['Why a `Map` for the parts and not an object?', 'An object inherits names such as `constructor`. A `Map` has only what you put in.'],
      ['Where does the customer number come from in a tool call?', 'From the session. Never from the arguments of the model.'],
      ['Why must the yes not go through the chat?', 'The model would pass it on, and it can also believe it has read one that never existed.'],
      ['The reply to the refund is lost. What does the card say?', 'That it is unsure, and that trying again is safe. The same key goes along.'],
      ['The order number reads "81" so far. What do you do with it?', 'Nothing. It is only used when the JSON is complete and checked.']
    ],
    takeaways: [
      'The model chooses, the server knows, the person decides.',
      'Ready-made parts, never code from the model.',
      'Valid shape is not truth.',
      'What it cannot write, it cannot write wrongly.',
      'The customer comes from the session.',
      'Changing tools make a plan and wait for a press.',
      'One key per call, and "unsure" is a state of its own.',
      'Placeholder until the JSON is complete.'
    ],
    related: ['rendering-model-output-safely', 'frontend-api-client', 'ai-chat-ui-state-scroll', 'ai-latency-cost-a11y-eval', 'mfe-partner-remote-checkout-sandbox'],
    staff: [
      'Limit rounds, amounts and actions per day in ordinary code.',
      'Store what the model wrote with a version, not the HTML.',
      'Code by the model only in a sandboxed iframe on a domain of its own.',
      'Watch refused parts and the "Do nothing" rate.'
    ],
    sources: [
      ['Claude: Strict tool use', 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use'],
      ['Claude: Structured outputs', 'https://platform.claude.com/docs/en/build-with-claude/structured-outputs'],
      ['AI SDK: Generative User Interfaces', 'https://ai-sdk.dev/docs/ai-sdk-ui/generative-user-interfaces'],
      ['AI SDK: Chatbot Tool Usage', 'https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage'],
      ['OWASP: Excessive Agency', 'https://genai.owasp.org/llm2026/llm032026-excessive-agency/'],
      ['Zod: Defining schemas', 'https://zod.dev/api'],
      ['React: error boundaries', 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary']
    ],
    portal: {
      good: [
        'The model **chooses**, the server **knows**, the person **decides**. The model writes only the name of a ready-made part and an id (zod `strictObject`, lookup in a `Map`, never JSX/HTML). A valid schema is shape, not truth: price, state, links and ownership come from the server, with the customer from the session. Every card in an error boundary; placeholder until the JSON is complete.',
        'Tools: reading runs at once; **changing** ones only return a plan. The plan is shown in our own words, and the button goes to the server past the model. Before running, compare the plan again. The id of the tool call is the idempotency key; after a lost reply the state is "unsure", and a retry uses the same key. Cap the rounds per question.'
      ],
      code: { lang: 'js', tags: ['ai', 'tools', 'generative-ui', 'zod'], src: "import { z } from 'zod';\n\n// The model may write this, and nothing else. No price, no state, no link.\nconst schema = z.discriminatedUnion('part', [\n  z.strictObject({ part: z.literal('order'), order: z.string().regex(/^\\d{4}$/) }),\n  z.strictObject({ part: z.literal('care'), plant: z.enum(['rose', 'fern']) })\n]);\nconst cards = new Map([['order', OrderCard], ['care', CareCard]]);   // not a plain object\n\nexport async function makeCard(written, session) {\n  const { success, data } = schema.safeParse(written);\n  if (!success) return { part: 'none' };\n  const props = data.part === 'order'\n    ? await db.orderOf(session.customer, data.order)   // only their own orders\n    : await db.careOf(data.plant);\n  return props ? { part: data.part, props } : { part: 'none' };\n}\nexport function Card({ part, props }) {\n  const C = cards.get(part);\n  return C ? <ErrorBoundary fallback=\"Could not be shown.\"><C {...props} /></ErrorBoundary> : <p>Not found.</p>;\n}" }
    }
  });
})();
