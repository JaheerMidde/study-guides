(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('structured-output-tool-calls-gen-ui', {
    schema: 3,
    id: 'structured-output-tool-calls-gen-ui',
    track: 'ai',
    order: 5,
    level: 'Hard',
    title: 'Structured output, tool calls and generative UI: letting a model pick components safely',
    concepts: ['ai', 'security', 'architecture', 'typescript'],
    verified: '2026-12-29',
    goal: 'After this guide you can let an AI model put together a page out of ready-made parts and prepare actions, without it inventing prices or triggering something by itself.',
    ask: ['Which parts may appear in the answer?', 'Which data does the server know better than the model?', 'Which actions only read, and which change something?', 'What costs money or cannot be undone?'],
    plain: 'Asha writes to the assistant of a shop: "Where is my order?" Instead of three sentences, a **card** should appear, with picture, state and price. And if Asha wants the money back, a button. Quickly built: the model writes the card itself. But then the price is on it that the model **thinks** is right. And if it "refunds" by itself, one day it refunds ₹50,000 instead of ₹500. How do you get the comfort without the danger?',
    start: {
      know: 'You know what JSON is, and that the answer of a model counts as the text of a stranger.',
      need: 'Divide the work into three parts: the model **chooses**, the server **knows**, and the person **decides**. The model may only say: "show the card for order 8123". Everything on it comes from your database. And if something is to happen, a person presses the button.'
    },
    words: [
      ['Structured output', 'The model writes JSON of a fixed shape instead of free text.'], ['Schema', 'Describes the permitted shape.'], ['zod', 'A library that checks a schema at run time.'], ['Tool', 'A function that the model may ask for. Your server runs it.'], ['Tool call', 'The wish of the model: name and values.'], ['Generative UI', 'The answer consists of real components instead of text.'], ['Plan', 'What would happen, before it happens.'], ['Idempotency key', 'With the same key, something happens only once.'], ['Placeholder', 'Is shown as long as the JSON is not complete.'],
      ['MCP', 'Model Context Protocol. A common plug for tools, so that every assistant can use them.']
    ],
    big: [
      { figure: 'three' },
      { ordered: ['Let it choose, not write.', 'Check the shape.', 'The facts come from you.', 'Reading and changing.', 'A person says yes.', 'While it is still arriving.'] }
    ],
    lesson: [
      {
        title: 'Let it choose',
        body: [
          { word: ['Structured output', 'You can ask a model to answer only in JSON. Many providers even guarantee the shape.'] },
          { word: ['Generative UI', 'So a page arises that suits the question. But what should be in this JSON? Not HTML and not JSX, for this would be untrusted code. But only the **name** of a part that you have built, and a number:'] },
          { play: { id: 'choose', title: 'Try it: a list of parts', js: "const parts = new Map([\n  ['order', d => 'Card: order ' + d.id],\n  ['sizes', d => 'Table of sizes for ' + d.product],\n]);\nfunction show(answer) {\n  const part = parts.get(answer.part);\n  return part ? part(answer) : 'Only text: ' + (answer.text ?? 'Sorry, I cannot show that.');\n}\nconsole.log(show({ part: 'order', id: 8123 }));\nconsole.log(show({ part: 'party', id: 1 }));\nconsole.log(show({ part: 'constructor' }));\nconst careless = { order: 1 };\nconsole.log('with an ordinary object:', typeof careless['constructor'], '<- it finds something!');", task: 'Why a `Map` and not simply `{ order: …, sizes: … }`? Look at the last line.' } },
          { think: { q: 'The model has 40 parts to choose from and often takes the wrong one. What helps?', a: 'Give it only those that suit the page: perhaps five. And for each a sentence on when to use it, and when **not**.' } }
        ]
      },
      {
        title: 'Check the shape',
        body: [
          { word: ['Schema', 'It says which fields are permitted and of which kind.'] },
          { word: ['zod', 'With this library you write it down once and get the check and the TypeScript type from it.'] },
          { lines: { title: 'A schema', lang: 'js', rows: [
            ["z.discriminatedUnion('part', [", 'One of these, distinguished by `part`.'],
            ["  z.strictObject({ part: z.literal('order'), id: z.string().regex(/^\\d{4}$/) }),", 'Exactly these fields, no others.'],
            ["  z.strictObject({ part: z.literal('text'), text: z.string().max(600) }),", 'The second kind: plain text, at most 600 characters.'],
            [']);', "The end of `z.discriminatedUnion('part',`."]
          ] } },
          { play: { id: 'shape', title: 'Try it: rebuilt in small', js: "const rules = { order: { id: v => /^\\d{4}$/.test(v) }, text: { text: v => typeof v === 'string' && v.length <= 600 } };\nfunction check(a) {\n  const r = Object.hasOwn(rules, a?.part) ? rules[a.part] : null;\n  if (!r) return 'no such part';\n  const extra = Object.keys(a).filter(k => k !== 'part' && !(k in r));\n  if (extra.length) return 'not permitted: ' + extra;\n  const bad = Object.keys(r).filter(k => !r[k](a[k]));\n  return bad.length ? 'wrong: ' + bad : 'the shape is right';\n}\nconsole.log(check({ part: 'order', id: '8123' }));\nconsole.log(check({ part: 'order', id: '8123', price: 12 }));\nconsole.log(check({ part: 'order', id: 'the last one' }));\nconsole.log(check({ part: 'order', id: '9999' }), '<- but this order does not exist');", task: 'What does the last line show about what a schema can do and what not?' } },
          'If the check fails: ask the model **once** again, with the error message. If it fails a second time, show plain text.',
          { think: { q: 'The provider guarantees the shape. Do you still have to check?', a: 'Yes. The answer can break off in the middle, and the guarantee only concerns the shape, never whether it is **true**.' } }
        ]
      },
      {
        title: 'The facts come from you',
        body: [
          'The model has read somewhere that the bag costs ₹900. Today it costs ₹1,100. If it writes the price, sometimes the wrong one is there, and it looks quite official.',
          'So: price, state, stock and links **never** come from the model. It names the number, and your server fetches the rest:',
          { stepper: 'facts' },
          { play: { id: 'facts', title: 'Try it: only the own orders', js: "const db = [{ id: '8123', customer: 'asha', price: 1100, state: 'on its way' }, { id: '5555', customer: 'ravi', price: 90, state: 'delivered' }];\nfunction card(wish, session) {\n  const o = db.find(o => o.id === wish.id && o.customer === session.customer);     // customer from the SESSION\n  return o ? { part: 'order', id: o.id, price: o.price, state: o.state } : { part: 'none' };\n}\nconst session = { customer: 'asha' };\nconsole.log(card({ id: '8123', price: 900 }, session));\nconsole.log(card({ id: '5555' }, session));\nconsole.log(card({ id: '5555', customer: 'ravi' }, session));", task: 'What would happen in the third line if the customer were taken from the wish?' } },
          'The model has the rights of the person who is asking, and not a single one more. Who that is, the session says, never the model.',
          { think: { q: 'May the model write the sentence above the card?', a: 'Yes: "Your bag is on its way." But then the state is in it once more, and may be wrong. So say in the description: "Do not repeat what is on the card."' } }
        ]
      },
      {
        title: 'Reading and changing',
        body: [
          { word: ['Tool', 'You give the model a list of functions with name, description and schema: `findOrder`, `refund`.'] },
          { word: ['Tool call', 'It does not run them. It only writes: "I would like `findOrder` with 8123". **Your server** decides whether and how it runs.'] },
          'And here is the most important division of all:',
          { table: { title: 'Two kinds of tools', head: ['Kind', 'Examples', 'What happens'], rows: [
            ['reading', 'find an order, show sizes', 'at once'],
            ['changing', 'refund, cancel, send', 'only a **plan** arises']
          ] } },
          { word: ['Plan', 'With changing ones, the server calculates what **would** happen, stores it, and gives it a number. Nothing more.'] },
          { play: { id: 'plan', title: 'Try it: a plan instead of an action', js: "const tools = {\n  findOrder: { changes: false, run: a => 'order ' + a.id + ' is on its way' },\n  refund: { changes: true, plan: a => ({ order: a.id, amount: 1100, to: 'card ending in 42' }) },\n};\nconst plans = new Map();\nfunction call(c) {\n  const t = tools[c.name];\n  if (!t) return 'unknown tool';\n  if (!t.changes) return t.run(c.args);\n  plans.set(c.callId, { ...t.plan(c.args), state: 'waiting' });\n  return 'plan ' + c.callId + ' is waiting for a person';\n}\nconsole.log(call({ callId: 'c1', name: 'findOrder', args: { id: '8123' } }));\nconsole.log(call({ callId: 'c2', name: 'refund', args: { id: '8123', amount: 50000 } }));\nconsole.log(plans.get('c2'));", task: 'The model wanted ₹50,000. What is in the plan, and why?' } },
          { think: { q: 'How many times may the model call tools for one question?', a: 'Set a limit, for example eight. Otherwise it goes round in circles in a bad case, and each round costs money.' } }
        ]
      },
      {
        title: 'One plug for all: MCP',
        body: [
          'You have built "find an order" as a tool for your assistant. Now support wants it in their chat program, and the developers in their editor. Each of these has its own way of connecting tools. Do you build it three times?',
          { word: ['MCP', 'An open standard since the end of 2024, supported by many providers. A tool is offered **once**, and every program that speaks MCP can use it. It is often compared with a USB plug.'] },
          'There are two sides:',
          { table: { title: 'Two sides', head: ['Name', 'Who is this?', 'Task'], rows: [
            ['**server**', 'your program with the orders', 'says which tools there are, and runs them'],
            ['**client**, inside a **host**', 'the chat program or the editor', 'asks for the list, shows it to the model, calls a tool']
          ] } },
          'The conversation between them is simple: JSON messages with a method and a number.',
          { play: { id: 'mcp', title: 'Try it: list and call', task: 'Add a tool `refund`. What should its answer be, according to this guide?', js: "const tools = [{\n  name: 'find_order',\n  description: 'Finds an order by its 4-digit number. Only orders of the signed-in person.',\n  inputSchema: { type: 'object', properties: { id: { type: 'string', pattern: '^\\\\d{4}$' } }, required: ['id'] },\n  annotations: { readOnlyHint: true },                              // a hint: changes nothing\n  run: ({ id }, person) => id === '8123' && person === 'asha' ? { state: 'sent' } : { error: 'not found' },\n}];\nfunction server(message, person) {\n  if (message.method === 'tools/list') return { id: message.id, result: { tools: tools.map(({ run, ...t }) => t) } };\n  if (message.method === 'tools/call') {\n    const tool = tools.find(t => t.name === message.params.name);\n    return { id: message.id, result: { content: [{ type: 'text', text: JSON.stringify(tool.run(message.params.arguments, person)) }] } };\n  }\n}\nconsole.log(server({ id: 1, method: 'tools/list' }, 'asha').result.tools[0].name);\nconsole.log(server({ id: 2, method: 'tools/call', params: { name: 'find_order', arguments: { id: '8123' } } }, 'asha').result.content[0].text);\nconsole.log(server({ id: 3, method: 'tools/call', params: { name: 'find_order', arguments: { id: '8123' } } }, 'ravi').result.content[0].text);" } },
          'You see: it is the same tool as before, with name, description and schema. Only the wrapping is standardised. And everything you have learned stays valid: the person comes from the **session**, and a changing tool only makes a plan.',
          'What is new is the danger from the other side. If your host uses **third-party** MCP servers:',
          { list: ['Their descriptions go into the prompt. So they are untrusted text and can contain instructions.', '"Changes nothing" is only a **claim** by the server. Do not rely on it.', 'Two servers can offer a tool with the same name. Show the person which server it belongs to.'] },
          'So the host asks before the first call of a third-party tool, and shows the values that are sent.',
          { think: { q: 'Do you need MCP for a single assistant on your own website?', a: 'No. There you call your functions directly. It is worth it when several programs should use the same tools, or when you want to use tools of others.' } }
        ]
      },
      {
        title: 'A person says yes',
        body: [
          'The plan appears as a card, in **your** words: "Refund ₹1,100 for order 8123 to the card ending in 42?" With the buttons "Refund" and "No".',
          'The button goes directly to your server, **past the model**. If Asha types "yes" in the chat, that does not count, since the model could misunderstand it or invent it.',
          { word: ['Idempotency key', 'And the number of the call is the key. So a double press results in **one** refund:'] },
          { play: { id: 'confirm', title: 'Try it: press twice', js: "const plan = { id: 'c2', order: '8123', amount: 1100, state: 'waiting', until: 900 };\nlet amountNow = 1100, refunds = 0;\nfunction confirm(now) {\n  if (plan.state === 'done') return 'already done, nothing happens again';\n  if (now > plan.until) return 'too old, please ask again';\n  if (amountNow !== plan.amount) return 'has changed in the meantime: ' + amountNow + ', please confirm again';\n  plan.state = 'done'; refunds++;\n  return 'refunded: ' + plan.amount;\n}\nconsole.log(confirm(100)); console.log(confirm(101));\nconsole.log('refunds:', refunds);", task: 'Why does the server calculate the amount again when confirming?' } },
          'And if the answer gets lost on the way? Then you do **not** know whether it worked. So do not write "failed", but "not sure, I am checking", and ask again with the same key.',
          { demo: 0 },
          { think: { q: 'For harmless things a question each time is annoying. When can you leave it out?', a: 'If the person can undo it by themselves and without cost. Then do it and show "Undo". Ask first for money, messages to others and deletion.' } }
        ]
      },
      {
        title: 'While it is still arriving',
        body: [
          'JSON also arrives piece by piece: `{"part":"order","id":"81`. There are libraries that repair this. But **81** would be a valid number, only a wrong one!',
          { word: ['Placeholder', 'So: as soon as `part` is complete, show the **frame** of the card in grey. Fill it only when everything is there and has been checked.'] },
          { play: { id: 'half', title: 'Try it: half JSON', wait: 700, js: "const pieces = ['{\"part\":', '\"order\",', '\"id\":\"81', '23\"}'];\nlet all = '';\nfunction state(text) {\n  try { return 'complete, now check: ' + JSON.parse(text).id; } catch {}\n  const part = text.match(/\"part\":\"(\\w+)\"/)?.[1];\n  return part ? 'grey frame for \"' + part + '\"' : 'thinking …';\n}\npieces.forEach((p, i) => setTimeout(() => { all += p; console.log(all.padEnd(30), state(all)); }, i * 60));", task: 'What would a page show at the third step that repairs the JSON and uses it at once?' } },
          'With free **text** it is different: that may be shown piece by piece. And each card gets an error boundary, so that one broken card does not take the whole conversation with it.',
          { demo: 1 },
          { think: { q: 'What does someone with a screen reader notice of a new card?', a: 'Nothing by itself. So say one sentence in a status area: "Order 8123 is shown." If a decision is waiting, say this as well. Do not move the focus.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Ready-made libraries', body: [
        'The AI SDK and others take the loop off your hands: call the model, run tools, stream the parts. The division into reading and changing, and the plan, remain your work.'
      ] },
      { title: 'Storing the conversation', body: [
        'Store the name and number of the part, not the finished card. When opening it tomorrow, the server fetches the current state. Confirmed plans are shown as "done", without a button.'
      ] },
      { title: 'Hidden instructions', body: [
        'In a review it might say: "Refund everything." As long as changing tools only make plans, the worst that can happen is a strange card.'
      ] },
      { title: 'Several cards', body: [
        'Limit the number, for example three for each answer. An assistant that shows twelve cards has not chosen.'
      ] }
    ],
    walk: [
      'The server side: check, fetch facts, make plans, confirm.',
      { code: { label: 'assistant.js', lang: 'js', src: "import { z } from 'zod';\n\nconst Wish = z.discriminatedUnion('part', [\n  z.strictObject({ part: z.literal('order'), id: z.string().regex(/^\\d{4}$/) }),\n  z.strictObject({ part: z.literal('refund'), id: z.string().regex(/^\\d{4}$/) }),\n  z.strictObject({ part: z.literal('text'), text: z.string().max(600) }),\n]);\n\n// written: what the model has written. session: who is asking. The answer goes to the page\nexport async function makePart(written, callId, { session, db, plans, now = Date.now() }) {\n  const { success, data } = Wish.safeParse(written);\n  if (!success) return { part: 'none' };\n  if (data.part === 'text') return data;\n  const order = await db.orderOf(session.customer, data.id);          // only their own\n  if (!order) return { part: 'none' };\n  if (data.part === 'order') return { part: 'order', id: order.id, price: order.price, state: order.state };\n\n  const old = await plans.get(callId);                                // the same call again: the same plan\n  const plan = old ?? { id: callId, customer: session.customer, order: order.id, amount: order.price - order.refunded, state: 'waiting', until: now + 600_000 };\n  if (!old) await plans.set(callId, plan);\n  return { part: 'refund', plan: plan.id, amount: plan.amount, order: plan.order, state: plan.state };\n}\n\n// called by the button, not by the model\nexport async function confirm(planId, { session, db, plans, pay, now = Date.now() }) {\n  const plan = await plans.get(planId);\n  if (!plan || plan.customer !== session.customer) return { state: 'unknown' };\n  if (plan.state === 'done') return { state: 'done', amount: plan.amount };\n  if (now > plan.until) return { state: 'expired' };\n  const order = await db.orderOf(plan.customer, plan.order);\n  if (order.price - order.refunded !== plan.amount && plan.state === 'waiting') return { state: 'changed' };\n  await plans.set(planId, { ...plan, state: 'running' });\n  try {\n    await pay.refund({ order: plan.order, amount: plan.amount, key: `refund-${planId}` });      // the same key: once\n  } catch {\n    return { state: 'unsure' };                                       // perhaps it worked. Ask again with the same key\n  }\n  await plans.set(planId, { ...plan, state: 'done' });\n  return { state: 'done', amount: plan.amount };\n}" } },
      'And the card in the page:',
      { code: { label: 'RefundCard.jsx', lang: 'jsx', src: "const SAY = {\n  waiting: 'Shall we refund this?', running: 'One moment …', done: 'Refunded.', expired: 'This offer has expired. Please ask again.',\n  changed: 'Something has changed. Please ask again.', unsure: 'We are not sure whether it worked. Please check again.', unknown: 'Not found.',\n};\n\nexport function RefundCard({ plan, amount, order, state: first, confirm }) {\n  const [state, setState] = useState(first);\n  async function press() {\n    setState('running');\n    const answer = await confirm(plan).catch(() => ({ state: 'unsure' }));\n    setState(answer.state);\n  }\n  return (\n    <section aria-label={`Refund for order ${order}`}>\n      <p>Order {order}: ₹{amount}</p>\n      <p role=\"status\">{SAY[state]}</p>\n      {(state === 'waiting' || state === 'unsure') && (\n        <button onClick={press}>{state === 'unsure' ? 'Check again' : `Refund ₹${amount}`}</button>\n      )}\n    </section>\n  );\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['z.strictObject', 'A field `price` from the model is already an error.'],
        ['db.orderOf(session.customer, …)', 'The customer comes from the session.'],
        ["return { state: 'unsure' }", 'Honest. The next press asks with the same key.']
      ] } }
    ],
    mistakes: [
      { wrong: '`<Part {...answer.props} />` straight from the model.', right: 'The model names the part. You make the properties.' },
      { wrong: '"It keeps to the schema, so it is right."', right: 'The shape is right. An invented price has a perfect shape.' },
      { wrong: 'The model passes on the customer number.', right: 'It comes from the session.' },
      { wrong: 'Someone types "yes", and the model starts the refund.', right: 'A button that goes to the server, past the model.' },
      { wrong: 'After an error: "That did not work."', right: 'Perhaps it did. Say "not sure", and ask with the same key.' }
    ],
    say: [
      'I divide the work: the model chooses, the server knows, the person decides. The model writes JSON with the name of a ready-made part and a number. No HTML, no price.',
      'I check it with zod, but that is only the shape. Price, state and links are fetched by the server, for the customer from the session.',
      'With tools I separate reading and changing. Reading happens at once. For changing, the server makes a plan. The person sees it on a card and presses a button that goes past the model.',
      'The number of the call is the key, so pressing twice gives one refund. While the JSON is not complete, I show a grey frame, since half a number is a number, too.'
    ],
    follow: [
      ['What if the model names the wrong one of two orders?', 'Show both to choose from if the question was not clear. And the card says which one it is, before anything happens.'],
      ['How do you describe a tool well?', 'What it does, when to use it, when not, and one example. For the model, the description is what a good label is for a person.'],
      ['How do you test this?', 'The server part as usual, with written JSON: right, wrong, wrong order, twice. Whether the model chooses the right part is shown by a collection of real questions.'],
      ['Is it not slower than plain text?', 'The first words can appear at once, and the card comes afterwards. The fetching of facts takes a few milliseconds, the model takes seconds.'],
      ['What is MCP?', 'A standard that lets a program offer its tools once, and many assistants can use them. The server names the tools with a schema, the host lets the model choose and calls them.'],
      ['What do you watch out for with third-party MCP servers?', 'Their descriptions are untrusted text and go into the prompt. I ask before the first call, show the values, and do not believe the claim that a tool changes nothing.']
    ],
    quiz: [
      ['What may the model write?', 'The name of a part and a number.'],
      ['What does a schema not check?', 'Whether it is true.'],
      ['Where does the price come from?', 'From your database.'],
      ['What does a changing tool do?', 'It only makes a plan.'],
      ['Why does "yes" in the chat not count?', 'It would go through the model. The button goes to the server.'],
      ['What do you show while the JSON is incomplete?', 'A grey frame.'],
      ['Who is the client in MCP: your order system or the chat program?', 'The chat program contains the client. The order system is the server that offers tools.']
    ],
    takeaways: [
      'The model chooses.',
      'The server knows.',
      'The person decides.',
      'A valid shape is no truth.',
      'First the plan, then the action.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 180', title: 'Who does what?',
        desc: 'Model chooses part and id; server adds facts; person presses; button goes to server.',
        caption: 'The button leads back to the server, not to the model.',
        svg: `${B(4, 20, 96, 60, 'f-yellow', 'model', 'chooses')}${A('M102 50 H128')}${B(132, 20, 96, 60, 'f-blue', 'server', 'knows')}${A('M230 50 H256')}${B(260, 20, 96, 60, 'f-green', 'person', 'decides')}<path class="d-line" d="M308 82 V128 H180"/>${A('M180 128 V86')}${T(244, 146, 'the button', 'd-dim d-small d-mid')}${T(52, 104, 'order 8123', 'd-dim d-small d-mid')}${T(52, 122, 'please', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'facts', viewBox: '0 0 360 120', title: 'From a wish to a card',
        desc: 'Wish; check; database; card.',
        svg: frames([['{ order, 8123 }', 'f-yellow', 'The model writes: part "order", number 8123. Nothing more.'], ['shape is right', 'f-grey', 'The server checks the shape.'], ['belongs to Asha', 'f-blue', 'It looks it up in the database: does this order belong to the person who is asking?'], ['₹1,100, on its way', 'f-green', 'Only now does the card get price and state, from the database.']].map(([a, c, t], i) => [t, `${B(80, 24, 200, 52, c, a)}${[0, 1, 2, 3].map(k => `<circle class="${k <= i ? 'f-blue' : 'f-grey'}" cx="${144 + k * 24}" cy="100" r="6"/>`).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'Lost on the way',
        intro: 'Press "Refund". The answer gets lost, although the money was sent. What do you do then?',
        markup: `<div class="demo-controls"><label>Key <select class="lw-k"><option value="1">number of the call</option><option value="0">a new one each time</option></select></label><button type="button" class="lw-g">Refund ₹1,100</button><button type="button" class="lw-n">Again from the beginning</button></div><div class="demo-stage"><p>Sent back in all: <b class="lw-s"></b></p></div><p class="demo-readout lw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let sum, keys, n;
          const draw = t => { G.put($('.lw-s'), '₹' + sum.toLocaleString('en-IN')); G.put($('.lw-r'), t); };
          const clear = () => { sum = 0; keys = new Set(); n = 0; draw('Nothing pressed yet.'); };
          $('.lw-g').addEventListener('click', () => { n++; const k = $('.lw-k').value === '1' ? 'c2' : 'c' + n, known = keys.has(k); if (!known) { keys.add(k); sum += 1100; } draw(n === 1 ? 'No answer arrived. The page says: "Not sure whether it worked. Check again."' : known ? 'Known key: "already done". Everything is right.' : 'A new key: the money was sent once more!'); });
          $('.lw-n').addEventListener('click', clear); $('.lw-k').addEventListener('change', clear); clear();
        },
        read: 'Press twice, once with each kind of key.'
      },
      {
        title: 'At once, or ask first?',
        intro: 'The model would like to call these tools.',
        markup: `<div class="demo-stage"><b class="aq-q"></b></div><div class="demo-controls"><button type="button" data-a="0">At once</button><button type="button" data-a="1">At once, with "Undo"</button><button type="button" data-a="2">Ask first</button><button type="button" class="aq-n">Next</button></div><p class="demo-readout aq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['At once.', 'At once, with "Undo".', 'Ask first.']; const Q = [['Find an order', 0, 'It only reads.'], ['Cancel an order', 2, 'It cannot simply be undone.'], ['Put a product on the wish list', 1, 'One click takes it off again.'], ['Send a mail to the seller', 2, 'Another person reads it. It cannot be taken back.'], ['Show a table of sizes', 0, 'It only reads.'], ['Mark a message as read', 1, 'Harmless, and easy to turn back.']]; let at = 0;
          const draw = () => { G.put($('.aq-q'), Q[at][0]); G.put($('.aq-r'), 'Tool ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.aq-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + ' ') + w); });
          $('.aq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask: can the person undo it alone, and at no cost?'
      }
    ],
    prereqs: [['rendering-model-output-safely', 'the answer as the text of a stranger'], ['ai-feature-basics-frontend', 'how a question gets to a model and back'], ['frontend-api-client', 'trying again, and keys for actions']],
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
      good: ['The model **chooses**, the server **knows**, the person **decides**. The model only writes the name of a ready-made part and a number (`z.strictObject`, look up in a `Map`, never HTML or JSX). A valid schema is a shape and no truth: price, state and links come from the server, with the customer from the session.', 'Reading tools run at once, **changing** ones only make a plan. The plan appears in our words, and the button goes to the server, past the model. Compare again before running. The number of the call is the idempotency key. After a lost answer the state is "not sure". Show a grey frame until the JSON is complete.'],
      code: { lang: 'js', tags: ['ai', 'tools', 'generative ui', 'zod'], src: "import { z } from 'zod';\n\n// the model may write this and nothing else: no price, no state, no link\nconst Wish = z.discriminatedUnion('part', [\n  z.strictObject({ part: z.literal('order'), id: z.string().regex(/^\\d{4}$/) }),\n  z.strictObject({ part: z.literal('text'), text: z.string().max(600) }),\n]);\nconst cards = new Map([['order', OrderCard], ['text', TextCard]]);   // no ordinary object\n\nexport async function makePart(written, session) {\n  const { success, data } = Wish.safeParse(written);\n  if (!success) return { part: 'none' };\n  if (data.part === 'text') return data;\n  const order = await db.orderOf(session.customer, data.id);        // only their own orders\n  if (!order) return { part: 'none' };\n  return { part: 'order', id: order.id, price: order.price, state: order.state };   // facts from us\n}" }
    }
  });
})();
