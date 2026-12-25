(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the server, what travels, and the browser.
  const fr = (server, way, browser, note, nk = 'd-dim', arrows = '') => `${T(118, 24, 'server', 'd-dim d-mid')}${B(12, 36, 212, 100, server[0], ...server[1])}
    ${T(360, 24, 'on the way', 'd-dim d-mid')}${way ? B(264, 48, 192, 76, way[0], ...way[1]) : B(264, 48, 192, 76, 'f-none d-dash', ['nothing', 'd-dim'])}
    ${T(602, 24, 'browser', 'd-dim d-mid')}${B(496, 36, 212, 100, browser[0], ...browser[1])}${arrows}${T(360, 168, note, nk + ' d-mid')}`;
  const right = A('M224 86 H256') + A('M456 86 H488'), left = A('M496 86 H464') + A('M264 86 H232');

  registerGuide('server-vs-client-components', {
    schema: 2,
    id: 'server-vs-client-components', track: 'modern-react', order: 5, level: 'Medium',
    title: 'Server Components vs Client Components: the mental model',
    concepts: ['react', 'server-components', 'client-components', 'nextjs', 'architecture'],
    verified: '2026-12-25',
    goal: 'The web page of a plant label: a long text, a price from a file, and one small part that reacts to clicks, a watering reminder. Which code runs on the server, which in the browser, and which in both? By the end of this guide you will be able to say this for every line, explain what `"use client"` really marks, read the data that travels between the two sides, put server content into a client component, and understand the most common error messages.',
    question: ['Server Components vs Client Components: what is your mental model? Where does each one run, what crosses the border, and how do you decide?'],
    ask: [
      'Which code runs **where**, and how often?',
      'What does the line **`"use client"`** mark: a component, a file, or something else?',
      'What **travels** from the server to the browser, and what can be a prop?',
      'Why can a client component **show** a server component, but not import it?'
    ],
    plain: 'A page is put together from two kinds of parts. One kind is finished on the server, the other also works in the browser. How do you know which is which, and how do they fit together?',
    expects: [
      'That you know that client components **also run on the server**, for the first HTML.',
      'That you describe `"use client"` as a **border between modules**.',
      'That you can explain the **payload**: finished tags, references and props.',
      'That you use **`children`** as a slot, and can say why it works.',
      'That you decide by **need**, and not by the size of a component.'
    ],
    words: [
      ['Server component', 'A component that runs only on the server. The browser gets its result and never its code.'],
      ['Client component', 'A component whose code is also sent to the browser. It can use state, effects and clicks.'],
      ['`"use client"`', 'A line at the top of a file. It marks the point where server code hands over to browser code.'],
      ['Module', 'One JavaScript file with its imports and exports.'],
      ['Module graph', 'All modules that can be reached from a starting file by following the imports.'],
      ['RSC payload', 'The text in which the server describes its result for React in the browser.'],
      ['Serialisable', 'Can be written as text and built again on the other side.'],
      ['Client reference', 'A note in the payload: "here belongs the component X from this file".'],
      ['Hydration', 'React in the browser runs the client components once and connects them with the finished HTML.'],
      ['Slot', 'A place in a component that somebody else fills, usually through `children`.'],
      ['Shared component', 'A component without a directive that is used on both sides.'],
      ['Provider', 'A component that hands a value to everything inside it through context.'],
      ['Server function', 'A function marked with `"use server"`. The browser can call it, and it runs on the server.'],
      ['`server-only`', 'A package that stops the build when a file reaches the browser side.']
    ],
    prereqs: [['react-basics', 'components, props and state'], ['design-csr-ssr-ssg-isr', 'how HTML from a server and hydration work together'], ['esm-vs-cjs', 'what an import does']],
    analogy: {
      title: 'the printed label and the dial',
      paras: [
        'In the small garden of Fernhollow, Linnea prints the plant labels in the office. For the quince tree Linnea looks up the text and the price in a big folder, prints them, and carries only the finished label outside. The folder stays in the office. A visitor cannot see what the garden itself paid for the tree.',
        'Some labels have a small **dial**: "Water again in 7 days". A dial must work outside, so Linnea takes the whole mechanism out and screws it on. At the print, a picture of the dial in its starting position is already on the label, so that nobody sees a hole. The print is a server component, the dial is a client component. And Linnea can mount a dial **on** a print, or put a print **behind** a little door that opens with a mechanism. The door does not need to know what is printed behind it.'
      ]
    },
    figures: [
      {
        id: 'tree', viewBox: '0 0 720 270', title: 'One page, two kinds of parts, mixed',
        desc: 'The tree of the page. At the top is Label, a server component. It has four children: a heading, a line with the price that contains Days, the WateringReminder, and Fold. Heading, price and the first Days belong to the server. WateringReminder is a client component and contains a second Days, which is client code there. Fold is a client component, and inside it is a paragraph with the long text, which comes from the server.',
        caption: 'The page is not cut into two halves. Under a **client** component there can be server content again, and `Days` appears on both sides.',
        svg: `${B(270, 12, 180, 44, 'f-blue', ['Label', 'd-bold'])}${A('M300 56 L104 92')}${A('M335 56 L272 92')}${A('M385 56 L448 92')}${A('M420 56 L618 92')}
          ${B(20, 98, 148, 48, 'f-blue', ['heading', 'd-text'])}${B(186, 98, 160, 48, 'f-blue', ['price', 'd-text'])}${B(364, 98, 168, 48, 'f-orange', ['WateringReminder', 'd-bold'])}${B(550, 98, 150, 48, 'f-orange', ['Fold', 'd-bold'])}
          ${A('M266 146 V172')}${A('M448 146 V172')}${A('M625 146 V172')}${B(186, 178, 160, 44, 'f-blue', ['Days', 'd-bold'])}${B(364, 178, 168, 44, 'f-orange', ['Days', 'd-bold'])}${B(550, 178, 150, 44, 'f-blue', ['the long text', 'd-text'])}
          ${B(186, 240, 18, 18, 'f-blue')}${T(212, 254, 'only on the server', 'd-dim')}${B(364, 240, 18, 18, 'f-orange')}${T(390, 254, 'server and browser', 'd-dim')}`
      },
      {
        id: 'graph', viewBox: '0 0 720 282', title: 'The border runs between files',
        desc: 'Two areas. Left the server graph with page.jsx, labels.js and days.jsx. Right the client graph with watering-reminder.jsx, fold.jsx and a second copy of days.jsx. Two arrows cross the border: page.jsx imports watering-reminder.jsx and fold.jsx, and both files begin with use client. The import from watering-reminder.jsx to days.jsx stays inside the client graph.',
        caption: 'The line marks the two **doors**. Behind a door no further line is needed: `days.jsx` comes along by itself.',
        svg: `<rect class="f-none d-dash" x="8" y="34" width="330" height="236" rx="10"/><rect class="f-none d-dash" x="382" y="34" width="330" height="236" rx="10"/>${T(173, 22, 'server graph', 'd-title d-mid')}${T(547, 22, 'client graph', 'd-title d-mid')}
          ${B(100, 52, 150, 50, 'f-blue', ['page.jsx', M])}${B(24, 186, 136, 50, 'f-blue', ['labels.js', M], ['server-only', S])}${B(186, 186, 136, 50, 'f-blue', ['days.jsx', M], ['first copy', S])}${A('M140 102 L98 178')}${A('M210 102 L250 178')}
          ${B(440, 52, 236, 50, 'f-orange', ['watering-reminder.jsx', M], ['"use client"', S])}${B(440, 128, 236, 50, 'f-orange', ['fold.jsx', M], ['"use client"', S])}${B(440, 204, 236, 50, 'f-orange', ['days.jsx', M], ['second copy, no directive', S])}
          ${A('M250 77 H432', '-good')}${A('M250 90 L432 146', '-good')}${L('M676 77 H698 V229')}${A('M698 229 H684')}`
      },
      {
        id: 'runs', viewBox: '0 0 720 266', title: 'Counted: how often does each component run?',
        desc: 'A table with four rows and four columns. For the first visit there is a server and a browser column. Label: once on the server, never in the browser. WateringReminder: once on the server and once in the browser. Fold: the same. Then three clicks on Later: only WateringReminder, three times in the browser. Then asking for the price again: Label once on the server and WateringReminder twice in the browser, Fold once.',
        caption: 'A client component runs in **both** places at the first visit. After that, clicks stay in the browser.',
        svg: `${T(262, 22, 'first visit', 'd-dim d-mid')}${T(262, 42, 'server, browser', S + ' d-mid')}${T(450, 22, 'three clicks on Later', 'd-dim d-mid')}${T(450, 42, 'server, browser', S + ' d-mid')}${T(626, 22, 'ask for the price', 'd-dim d-mid')}${T(626, 42, 'server, browser', S + ' d-mid')}
          ${[['Label', 'f-blue', [1, 0, 0, 0, 1, 0]], ['WateringReminder', 'f-orange', [1, 1, 0, 3, 0, 2]], ['Fold', 'f-orange', [1, 1, 0, 0, 0, 1]]].map(([n, k, v], r) => { const y = 56 + r * 68; return `${T(8, y + 32, n, 'd-bold')}${v.map((c, i) => { const x = [188, 264, 376, 452, 552, 628][i]; return B(x, y, 72, 52, c ? k : 'f-grey', [String(c), c ? 'd-bold' : 'd-dim']); }).join('')}`; }).join('')}`
      },
      {
        id: 'slot', viewBox: '0 0 720 262', title: 'Import it, or let somebody put it in',
        desc: 'Two rows. Top: fold.jsx imports label-text.jsx. The text becomes part of the JavaScript, and the file for the browser has 4,028 bytes. Bottom: page.jsx fills the slot of Fold with the text. The JavaScript has 1,066 bytes, and the text travels once in the payload. The bars are drawn to scale.',
        caption: 'Both pages look the same. An import pulls the **code** over, a slot only the finished **result**.',
        svg: `${T(12, 24, 'fold.jsx imports the text', 'd-bold')}${B(12, 36, 150, 44, 'f-orange', ['fold.jsx', M])}${A('M162 58 H196', '-bad')}${B(204, 36, 170, 44, 'f-orange', ['label-text.jsx', M])}${B(400, 36, 292, 44, 'f-red', ['4,028 bytes of JavaScript', 'd-text'])}${T(400, 100, 'the text is now code', 'd-bad')}
          ${L('M12 122 H708', 'd-dash')}${T(12, 152, 'page.jsx fills the slot', 'd-bold')}${B(12, 164, 150, 44, 'f-orange', ['fold.jsx', M], ['{children}', S])}${A('M204 186 H170', '-good')}${B(204, 164, 170, 44, 'f-blue', ['the finished text', 'd-text'])}${B(400, 164, 77, 44, 'f-green', ['1,066', 'd-text'])}${T(400, 228, 'the text stays data', 'd-good')}${T(12, 250, 'own JavaScript of the page, uncompressed, to scale', S)}`
      },
      {
        id: 'decide', viewBox: '0 0 720 262', title: 'Four questions for a new component',
        desc: 'A chain of four questions. First: does it read files, a database or a secret? Then it stays on the server. Second: does it need state, effects, clicks or something that only the browser has? If not, it needs no directive. Third: can only a small part of it have this need? Then cut that part out. Fourth: does it only surround other content? Then give it a slot. Otherwise write use client at the top of the small file.',
        caption: 'If the first **and** the second answer are yes, it is two components.',
        svg: `${[['1. Does it read files, a database or a secret?', 'yes: server', 'f-blue'], ['2. Does it need state, effects, clicks, the browser?', 'no: no directive', 'f-blue'], ['3. Is it only a small part that needs this?', 'yes: cut it out', 'f-orange'], ['4. Does it only surround other content?', 'yes: give it a slot', 'f-orange']].map(([q, a, k], i) => `${B(12, 10 + i * 62, 420, 44, 'f-grey', q)}${A(`M432 ${32 + i * 62} H470`)}${B(478, 10 + i * 62, 230, 44, k, [a, 'd-bold'])}${i < 3 ? A(`M222 ${54 + i * 62} V${66 + i * 62}`) : ''}`).join('')}`
      }
    ],
    steppers: [{
      id: 'visit', viewBox: '0 0 720 182', title: 'Corin opens the label of the quince tree',
      desc: 'Seven frames with the server on the left, what travels in the middle and the browser on the right. The server reads the file and runs Label. The result becomes a payload. The client components run on the server for the HTML. The browser shows the HTML and hydrates. Corin sets the reminder to 10 days without the server. The price changes to 19 euros, Corin asks again, and only a payload comes back. The price is new and the 10 days are still there.',
      svg: `<g class="step-frame" data-caption="Step 1: Corin opens the page. On the server the component Label starts. It reads the file with the labels and waits for it. In the browser there is nothing yet.">${fr(['f-blue', [['Label', 'd-bold'], ['reads labels.json', S]]], ['f-grey', [['GET /labels/quince', M]]], ['f-grey', [['(waiting)', 'd-dim']]], 'only the server can read this file', 'd-dim', left)}</g>
        <g class="step-frame" data-caption="Step 2: Label is finished. Its result is a description: a heading, the price 24, and two places marked for client components. The code of Label is not in it, and neither is the purchase price.">${fr(['f-blue', [['Label is finished', 'd-bold'], ['heading, €24', S], ['two places left open', S]]], null, ['f-grey', [['(waiting)', 'd-dim']]], 'this description is the payload')}</g>
        <g class="step-frame" data-caption="Step 3: now the two client components run too, still on the server. That gives HTML for the open places. The reminder starts with 7 days, and Fold is closed.">${fr(['f-orange', [['WateringReminder', 'd-bold'], ['Fold', 'd-bold'], ['once, for the HTML', S]]], ['f-purple', [['HTML', 'd-bold'], ['and the payload', S]]], ['f-grey', [['(waiting)', 'd-dim']]], 'client components run on the server as well', 'd-warn', right)}</g>
        <g class="step-frame" data-caption="Step 4: Corin can read the label. Then the JavaScript arrives. The browser runs WateringReminder and Fold once and connects the buttons. Label does not run here, because its code never came.">${fr(['f-grey', [['done', 'd-dim']]], ['f-purple', [['JavaScript', 'd-bold'], ['of the two parts', S]]], ['f-orange', [['€24', 'd-text'], ['reminder: 7 days', 'd-text'], ['buttons work', S]]], 'hydration', 'd-dim', right)}</g>
        <g class="step-frame" data-caption="Step 5: Corin presses Later three times. WateringReminder runs three times in the browser. The server hears nothing of it.">${fr(['f-grey', [['hears nothing', 'd-dim']]], null, ['f-orange', [['€24', 'd-text'], ['reminder: 10 days', 'd-bold']]], 'state lives in the browser', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: meanwhile Linnea has written 19 euros into the file. Corin asks whether the price is still right. The server runs Label again and sends a new payload, this time without any HTML.">${fr(['f-blue', [['Label again', 'd-bold'], ['reads €19', S]]], ['f-purple', [['only the payload', 'd-bold']]], ['f-orange', [['€24', 'd-text'], ['reminder: 10 days', 'd-text']]], 'router.refresh()', 'd-mono d-dim', right)}</g>
        <g class="step-frame" data-caption="Step 7: React compares the new description with the page. The price changes. WateringReminder is still in the same place, so it keeps its state: 10 days.">${fr(['f-grey', [['done', 'd-dim']]], null, ['f-green', [['€19', 'd-bold'], ['reminder: 10 days', 'd-bold']]], 'new content from the server, old state in the browser', 'd-good')}</g>`
    }],
    bigPicture: [
      'The names are unlucky. "Server" and "client" sound like two places. In fact there are two **programs**. The first one runs only on the server and produces a description of the page. The second one gets this description and runs on the server **and** in the browser. Server components belong to the first program, client components to the second.',
      { figure: 'tree' },
      'With this picture most of the rules explain themselves. The first program is over when the second one begins. So a server component has no state and no clicks, and a client component cannot call it back. It can only show what it has been given.'
    ],
    stepsIntro: ['The page `/labels/quince` was built with Next.js 16.5.3 and React 19.3.1 and measured as a production build in Chrome 159. The label text has 2,894 characters, the tree costs 24 euros, and the garden itself paid 9. This last number must never leave the server. How large a wrong border can make a page is the subject of "A misplaced use client tripled the JS bundle".'],
    steps: [
      {
        title: 'count where the code runs',
        body: [
          'For this count, each component got a `console.log`.',
          { figure: 'runs' },
          'The first two columns surprise many people. `WateringReminder` ran on the server and in the browser. Without the first run, there would be a hole in the page until the JavaScript has arrived. So `window` does not exist in the first run, and a value that differs between the two runs is a hydration error.',
          '`Label` never ran in the browser. But do not rely on its exact number on the server. The picture was counted without `partialPrefetching`. With this option, which a new project switches on, Next.js called `Label` **twice** for one visit. So a server component may read, but it must not count, send or save anything.',
          'Clicks do not reach the server. When Corin opened the long text, only `Fold` ran, in the browser. The text was already there.'
        ]
      },
      {
        title: 'see the border between files',
        body: [
          '`"use client"` does not say "this component is a client component". It says: "whoever comes **from the server** and imports this file, passes through a door here."',
          { figure: 'graph' },
          'Everything that such a file imports lies behind the door as well, without a line of its own. So you never need the line in every file, only at the entrances.',
          'And `days.jsx`? It has no directive. It is no server component by nature. It belongs to **whoever imports it**. The page imports it, and there it runs only on the server. The reminder imports it, and there it goes to the browser. In the test, the first line of this file ran twice in one server process, because there were two copies. So a variable at the top of a shared file is not one common variable.',
          'This is practical, as long as the component uses nothing that exists on one side only.'
        ]
      },
      {
        title: 'read what travels',
        body: [
          'The result of the first program is a text, the **RSC payload**. At the first visit it stands in the HTML inside of script tags, and later it comes alone. The third code example below shows the piece for our page.',
          'There are three things in it. The tags of server components are **finished**: a heading, a paragraph, the number 24. For client components there is a **reference** with a file and a name, plus the **props**. And long texts get a line of their own.',
          'Notice what is missing. There is no `Label`, no `getLabel` and no `Days` from the server side: only the `strong` that it produced. But notice as well what is there: the long text, although `Fold` is closed and nobody sees it. "Not visible" is not the same as "not sent".'
        ]
      },
      {
        title: 'check each prop at the border',
        body: [
          'Props from a server component to a client component are written into this text. So the question is always: can the other side build it again?',
          { table: { title: 'What crosses the border?', head: ['Prop', 'Crosses?', 'What the client component gets'], rows: [['Text, number, `null`, `undefined`', 'Yes', 'The same'], ['Array, plain object, `Date`, `Map`, `Set`', 'Yes', 'A new object with the same content'], ['Finished JSX', 'Yes', 'Something to show, not to look into'], ['A promise', 'Yes', 'A promise, for `use`'], ['A server function', 'Yes', 'A function that sends a request'], ['Any other function, `onClick` too', 'No', 'Error'], ['An object of your own class', 'No', 'Error']], note: 'This holds only at the border. Between two client components everything is allowed, as always.' } },
          'A function is code with access to the variables around it, and neither can be written as text. An object of a class would lose its methods. React stops both with an error, and does not pass on half of it.',
          'Everything that crosses is **public**. Pass `name` and `start`, and never the whole record.'
        ]
      },
      {
        title: 'use children as a slot',
        body: [
          'Corin should be able to fold the long text away. So `Fold` needs state. Does the text have to become client code now?',
          { figure: 'slot' },
          'If `fold.jsx` **imports** the text component, it lies behind the door. If the file has nothing that needs the server, there is no error at all. It simply becomes browser code, silently.',
          'With a slot, the page puts it in: `<Fold><p>…</p></Fold>`. The page is a server component, so the paragraph is finished before `Fold` even starts. `Fold` receives it as `children` and decides only **whether** to show it. It cannot change it.',
          'So "client components cannot contain server components" is wrong. They cannot **import** or start them, because the first program is already over. `children` is not special, by the way: every prop can carry finished JSX, for example `title`.'
        ]
      },
      {
        title: 'put providers around, and not above everything',
        body: [
          'Context works only among client components, since it belongs to the second program. `createContext` in a server file stops the build.',
          'A provider is therefore a client component with a slot. In a test, a `UnitsProvider` stood around the whole label, with a button for centimetres or inches. The page inside stayed on the server. At a click only the provider ran, and the small `Height` component that reads the context. The server part did not run again.',
          'If a server component needs the same value, it does not get it from the context. Read it on the server and pass it on. If several server components need the same data, wrap the function in `cache` from React, so that it runs once per request.'
        ]
      },
      {
        title: 'know what survives a refresh',
        body: [
          { stepper: 'visit' },
          'The server can deliver a new description at any time: after a server function, on navigation, or with `router.refresh()`. React compares it with the page. A client component that stands in the same place **keeps its state**, as in every other React update.',
          'This is mostly what you want, but it has a flip side. In the same test Linnea also changed the watering from 7 to 5 days. The sentence from the server said "every 5 days" at once, and the reminder stayed at 10. `start` is only the **starting value** of a state. If a new value should win, give the component a `key` that contains it: `key={plant.waterEvery}`.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A decision in four questions' },
      { figure: 'decide' },
      'Size is not among the questions, and neither is "this is an interactive page". The price comes from a file (1: yes), and next to it there is a button (2: yes). So there are two components: `Label` reads, and `WateringReminder` reacts.',
      { h3: 'What the error messages want to say' },
      { table: { title: 'Seen with Next.js 16.5.3', head: ['Message (shortened)', 'What happened', 'Repair'], rows: [['"You\'re importing a module that depends on `useState` into a React Server Component module."', 'A hook in a server file', 'Move the part with the hook into its own file with the line'], ['"Event handlers cannot be passed to Client Component props."', '`onClick` in a server component, even on a plain `button`', 'The same'], ['"Functions cannot be passed directly to Client Components unless you explicitly expose it by marking it with "use server"."', 'A function as a prop', 'A server function, or move the function to the other side'], ['"Only plain objects, and a few built-ins, can be passed to Client Components from Server Components."', 'An object of a class', 'Pass single fields'], ['"Attempted to call … from the server but … is on the client."', 'A helper stands in a file with `"use client"`', 'Move the helper to a file without a directive'], ['"\'server-only\' cannot be imported from a Client Component module"', 'A server file lies behind the door', 'Follow the import trace below the message']], note: 'The first and the last one stop the bundler. The others appear when a page is rendered, so perhaps not until a visit.' } }
    ],
    staffIntro: 'A staff-level answer adds four points: how secrets are really protected, what the model costs, how to handle libraries, and which tests protect the border.',
    staffPoints: [
      { title: 'server-only protects files, not data', body: [
        '`import "server-only"` in `labels.js` stops the build as soon as a client file imports it, and the message shows the way there. That is worth one line in every file that reads data.',
        { callout: { kind: 'warn', paras: ['It does not see **props**. When the whole record was passed to the reminder, the build was green, and `"cost":9` stood in the source text of the page. So the function that reads the data returns only the fields that may be seen. React also has functions that forbid passing on certain objects, `taintObjectReference` for example. They exist only in experimental versions so far, so I would not rely on them.'] } }
      ] },
      { title: 'The model has a price', body: [
        'Each question to the server part is a request. A filter that is worked out on the server at every key press feels slow, however little JavaScript it needs. If the data are small and already in the browser, a client component is the better place.',
        'And the team must know two worlds. I would make the border visible: client files are small, have clear names, and take few props. Then you can see in a review what is about to travel.'
      ] },
      { title: 'Libraries know their side, or they do not', body: [
        'A calendar with hooks but without a directive breaks the build when a server component imports it. A small file of your own helps: `"use client"` and below it `export { Calendar } from "some-calendar"`. This is the door that the library has forgotten.',
        'The other way round, a formatting library without hooks belongs in a server component if only finished text is needed.'
      ] },
      { title: 'Test the border from outside', body: [
        'Client components can be tested as before. For the border, a test of the finished page is more useful: is the text in it, is the secret not in it, and is the text absent from the JavaScript?',
        'Such a test takes a fraction of a second and finds what no component test sees: an import in the wrong place, or a prop too many.'
      ] }
    ],
    walks: [
      { label: 'labels.js and page.jsx: only on the server', lang: 'jsx',
        code: `// lib/labels.js: the only way to the file with texts and prices
import 'server-only';
import { readFile } from 'node:fs/promises';

export async function getLabel(id) {
  const file = await readFile('data/labels.json', 'utf8');
  const plant = JSON.parse(file)[id];
  if (!plant) return null;

  const { name, text, waterEvery, price } = plant;
  return { name, text, waterEvery, price };
}

// app/labels/[id]/page.jsx: runs only on the server
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getLabel } from '@/lib/labels';
import { Days } from '@/ui/days';
import { Fold } from '@/ui/fold';
import { WateringReminder } from '@/ui/watering-reminder';

async function Label({ params }) {
  const { id } = await params;
  const plant = await getLabel(id);
  if (!plant) notFound();

  return (
    <main>
      <h1>{plant.name}</h1>
      <p>€{plant.price}. Water it every <Days n={plant.waterEvery} />.</p>
      <WateringReminder name={plant.name} start={plant.waterEvery} />
      <Fold title="The whole label">
        <p>{plant.text}</p>
      </Fold>
    </main>
  );
}

export default function Page({ params }) {
  return <Suspense fallback={<p>One moment…</p>}><Label params={params} /></Suspense>;
}`,
        notes: [
          'There is no directive in the page. In the `app` folder, the server side is where everything begins.',
          '`Label` is `async` and simply waits for the file. Client components cannot do this.',
          '`getLabel` picks four fields. `cost` stays behind, whatever anybody writes in the page later.',
          'The `<p>` inside `Fold` is written **here**. That is why it belongs to the server, although it is shown by a client component.'
        ] },
      { label: 'days.jsx, watering-reminder.jsx, fold.jsx: the browser side', lang: 'jsx',
        code: `// ui/days.jsx: no directive, so it belongs to whoever imports it
export function Days({ n }) {
  return <strong>{n} {n === 1 ? 'day' : 'days'}</strong>;
}

// ui/watering-reminder.jsx: the first line opens the door to the browser
'use client';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Days } from './days';

export function WateringReminder({ name, start }) {
  const [days, setDays] = useState(start);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <section aria-label={\`Reminder for the \${name}\`}>
      <p>Remind me in <Days n={days} />.</p>
      <button onClick={() => setDays(days - 1)} disabled={days === 1}>Sooner</button>
      <button onClick={() => setDays(days + 1)}>Later</button>
      <button onClick={() => startTransition(() => router.refresh())}>
        {isPending ? 'Asking…' : 'Is the price still right?'}
      </button>
    </section>
  );
}

// ui/fold.jsx: knows how to open and close, and not what is inside
'use client';
import { useState } from 'react';

export function Fold({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>{title}</button>
      {open && children}
    </section>
  );
}`,
        notes: [
          '`Days` has no line, and it needs none. The reminder pulls it along.',
          '`router.refresh()` asks the server for a new description of this page. The transition gives us `isPending` until it is there.',
          '`Fold` has no idea what is in `children`. If it is closed, the text is not in the page, but it is in the payload.',
          'These three files together became one JavaScript file of 1,066 bytes. React and Next.js come on top of that.'
        ] },
      { label: 'view source: the payload of the label, with line breaks added', lang: 'js',
        code: `18:"WateringReminder"
19:I[46942,["$2","$17"],"$18"]
1a:I[98874,["$2","$17"],"Fold"]
1b:Tb4e,The quince is a small tree from the Caucasus …
a:["$","main",null,{"children":[
  ["$","h1",null,{"children":"Quince tree"}],
  ["$","p",null,{"children":["€",24,". Water it every ",
    ["$","strong",null,{"children":[7," ","days"]}],"."]}],
  ["$","$L19",null,{"name":"Quince tree","start":7}],
  ["$","$L1a",null,{"title":"The whole label",
    "children":["$","p",null,{"children":"$1b"}]}]]}]`,
        notes: [
          'Each line has a number in front of the colon, so that others can point to it. `I` means import: a module number, the JavaScript files, and the name of the component.',
          '`["$","h1",…]` is a finished element. `"$L19"` instead of a tag name means: here belongs the component from line 19. Next to it are its props.',
          '`1b` is the long text. `T` stands for text, and `b4e` is its length as a hexadecimal number: 2,894.',
          'The format is not documented and may change with each version. Read it to understand your page, but write no code that depends on it.'
        ] },
      { label: 'labels.test.mjs: is everything on the right side?', lang: 'js',
        code: `// labels.test.mjs: node --test, against "next build" and "next start"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const BASE = process.env.BASE ?? 'http://localhost:3000';
const plants = JSON.parse(await readFile('data/labels.json', 'utf8'));

for (const [id, plant] of Object.entries(plants)) {
  test(\`\${id}: the page has the label, and nothing secret\`, async () => {
    const html = await (await fetch(\`\${BASE}/labels/\${id}\`)).text();
    assert.ok(html.includes(plant.name) && html.includes(plant.text));
    assert.doesNotMatch(html, /\\\\?"cost\\\\?"/);
  });

  test(\`\${id}: the text is not in the JavaScript\`, async () => {
    const html = await (await fetch(\`\${BASE}/labels/\${id}\`)).text();
    const files = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]);
    assert.ok(files.length > 0);
    for (const file of files) {
      const js = await (await fetch(new URL(file, BASE))).text();
      assert.ok(!js.includes(plant.text), file);
    }
  });
}`,
        notes: [
          'It runs against `next build` and `next start`, because only there you see what visitors get.',
          'The first test failed as soon as the whole record was passed as a prop. The pattern also finds the quotes with a backslash, as they stand in the payload.',
          'The second one failed when `fold.jsx` imported the text. The file had 4,028 bytes then.',
          '`cost` is written into the test by hand. A new secret field needs a new line here.'
        ] }
    ],
    demos: [
      {
        title: 'Count the runs yourself',
        intro: 'Every button does what Corin or Linnea do. The table counts how often each component has run, on the server and in the browser. The last action is marked with a plus.',
        markup: `<div class="demo-controls"><button type="button" class="cr-visit">Visit the page</button><button type="button" class="cr-later">Later</button><button type="button" class="cr-fold">Open or close the text</button><button type="button" class="cr-price">Price to €19, and ask again</button></div>
          <div class="demo-stage"><p class="cr-page"></p><table><thead><tr><th scope="col">Component</th><th scope="col">Server</th><th scope="col">Browser</th></tr></thead><tbody class="cr-rows"></tbody></table></div><p class="demo-readout cr-read" aria-live="polite"></p>`,
        css: '.cr-rows .is-new{color:#fbbf24;font-weight:700}:root[data-theme="light"] .cr-rows .is-new{color:#92400e}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['Label', 'WateringReminder', 'Fold', 'Days'];
          const cost = { visit: [[1, 0], [1, 1], [1, 1], [2, 1]], later: [[0, 0], [0, 1], [0, 0], [0, 1]], fold: [[0, 0], [0, 0], [0, 1], [0, 0]], price: [[1, 0], [0, 2], [0, 1], [1, 2]] };
          let sum = names.map(() => [0, 0]), page = null, price = 24;
          function draw(last) {
            G.put($('.cr-rows'), names.map((n, i) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), [0, 1].map(j => { const plus = last ? cost[last][i][j] : 0; return G.el('td', { class: plus ? 'is-new' : null }, sum[i][j] + (plus ? ' (+' + plus + ')' : '')); }))));
            G.put($('.cr-page'), page ? '€' + page.price + '. Remind me in ' + page.days + ' days. The text is ' + (page.open ? 'open.' : 'closed.') : 'No page is open.');
            ['.cr-later', '.cr-fold', '.cr-price'].forEach(s => { $(s).disabled = !page; });
          }
          function act(name, text) { sum = sum.map((v, i) => [v[0] + cost[name][i][0], v[1] + cost[name][i][1]]); draw(name); G.put($('.cr-read'), text); }
          $('.cr-visit').addEventListener('click', () => { page = { price, days: 7, open: false }; act('visit', 'The client components have run in both places. Label has run only on the server.'); });
          $('.cr-later').addEventListener('click', () => { page.days++; act('later', 'Only the browser has worked.'); });
          $('.cr-fold').addEventListener('click', () => { page.open = !page.open; act('fold', 'Only Fold has run. The text was in the payload from the beginning.'); });
          $('.cr-price').addEventListener('click', () => { price = 19; page.price = 19; act('price', 'Label has run again on the server. The price is €19, and the ' + page.days + ' days are still there.'); });
          draw(); G.put($('.cr-read'), 'Visit the page first.');
        },
        read: 'The numbers come from the log of the real page, built without `partialPrefetching`. `WateringReminder` runs twice at the last button: once for "Asking…" and once for the result. `Days` runs twice on the server at a visit, once for the page and once inside the reminder. A second visit starts with 7 days again, because the state was in the page that is gone.'
      },
      {
        title: 'Does this prop get across?',
        intro: 'A server component passes one prop to a client component. Choose the value, and see what is written into the payload or which error appears.',
        markup: `<div class="demo-controls"><label>Value of the prop <select class="pc-value"><option value="number">24</option><option value="date">new Date("2026-12-25T09:00:00Z")</option><option value="map">new Map([["May", "flowers"]])</option><option value="jsx">&lt;em&gt;new&lt;/em&gt;</option><option value="promise">Promise.resolve(24)</option><option value="server">a server function</option><option value="fn">() =&gt; 24</option><option value="cls">new Plant("Quince tree")</option></select></label></div>
          <div class="demo-stage"><p>In the payload: <code class="pc-wire"></code></p><p>The client component gets: <strong class="pc-got"></strong></p></div><p class="demo-readout pc-read" aria-live="polite"></p>`,
        css: '.pc-wire{overflow-wrap:anywhere}.pc-got.is-bad{color:#f87171}:root[data-theme="light"] .pc-got.is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), all = {
            number: ['{"v":24}', 'the number 24', 'Numbers and texts stand there as they are.'],
            date: ['{"v":"$D2026-12-25T09:00:00.000Z"}', 'a new Date object', 'The mark $D says: build a Date from this text.'],
            map: ['{"v":"$Qb"} and in line b: [["May","flowers"]]', 'a new Map', '$Q points to another line with the entries.'],
            jsx: ['{"v":["$","em",null,{"children":"new"}]}', 'a finished element that it can show', 'This is what happens to children, too.'],
            promise: ['{"v":"$@c"} and later in line c: 24', 'a promise', 'Line c may arrive much later. Until then the promise is open.'],
            server: ['{"v":"$hd"} and in line d: the number of the function', 'a function that sends a request', 'Only the number travels. The code stays on the server.'],
            fn: [null, 'nothing, the page fails', 'Functions cannot be passed directly to Client Components unless you explicitly expose it by marking it with "use server".'],
            cls: [null, 'nothing, the page fails', 'Only plain objects, and a few built-ins, can be passed to Client Components from Server Components.']
          };
          function show() { const [wire, got, text] = all[$('.pc-value').value]; G.put($('.pc-wire'), wire ?? '(nothing)'); G.put($('.pc-got'), got); $('.pc-got').classList.toggle('is-bad', !wire); G.put($('.pc-read'), text); }
          $('.pc-value').addEventListener('change', show); show();
        },
        read: 'The demo is a list of real results: the lines were copied from the payload of a page built with Next.js 16.5.3, and the two errors from its build. The letters behind the dollar sign are an internal matter of React. What counts is the idea: everything becomes text, and what cannot become text does not cross.'
      }
    ],
    mistakes: [
      { wrong: 'Client components run only in the browser.', right: 'For the first HTML they run on the server as well. `window` does not exist there.' },
      { wrong: 'Each interactive component needs `"use client"` in its file.', right: 'Only the files that a server file imports need it. Everything behind them comes along.' },
      { wrong: 'A component without a directive is a server component.', right: 'It belongs to the side that imports it. `Days` was on both.' },
      { wrong: 'A client component cannot contain server components.', right: 'It cannot import them. Through `children` or another prop it can show their result.' },
      { wrong: 'The text is folded away, so the browser does not have it.', right: 'It stands in the payload. Do not send what nobody may see.' },
      { wrong: 'We use `server-only`, so nothing secret can leak.', right: 'It stops imports, not props. Return only the fields that may be seen.' },
      { wrong: 'The page works, so the border is right.', right: 'Text as code and secrets in props look perfect on the screen. Look at the page source and the JavaScript, and let a test do this at each build.' }
    ],
    say: [
      'I think of two programs. The first runs only on the server: server components read data and produce a description of the page. The second gets this description and runs on the server for the first HTML and then again in the browser. Those are the client components.',
      '`"use client"` marks the border between the two module graphs. The file with this line is a door, and everything it imports lies behind it. A component without a directive belongs to whoever imports it, so it can be on both sides.',
      'Over the border goes the RSC payload: finished tags, references to client components, and their props. So props must be serialisable, and they are public. Functions do not cross, except for server functions. A client component cannot import a server component, but it can receive its finished result as `children`.',
      'To decide, I ask whether it reads data and whether it needs state, clicks or the browser. If both are true, I split it. I put `server-only` into files with data access, return only the needed fields, and test the finished page for secrets and for text that has slipped into the JavaScript.'
    ],
    follow: [
      ['Is a server component the same as server-side rendering?', 'No. Server-side rendering makes HTML from components, also from client components, and afterwards their code runs in the browser. A server component produces a description, and its code never reaches the browser. The two work together. Server components can also run without a server at each visit, for example once during the build.'],
      ['Why does a server component have no state?', 'State needs a place where something lives on between two renders. A server component runs, delivers its result and is over. The next run knows nothing of the last one. What should stay belongs in a database, in a cookie, in the address, or in a client component. The address is often forgotten: a filter in the URL is state that both sides can read.'],
      ['How does a client component get new data from the server?', 'There are several ways. `router.refresh()` or a navigation runs the server part again. A server function can change something and send the new page back with the answer. And a client component can load by itself, for example with TanStack Query. For data that change every few seconds I take the last way, because otherwise the whole server part would run again for one number.'],
      ['May I write `"use client"` in the root layout?', 'It works, but it moves the door to the front of the house. Everything that the layout **imports** becomes client code. The pages stay on the server, because they come in as `children`. The layout itself can then no longer read data or export `metadata`. I put providers and menus into files of their own.'],
      ['Do I need this at all for an app behind a login?', 'It depends. If every screen is a tool with a lot of state, most of it will be client code anyway, and a plain React app is simpler to run. Server components pay off when there is much to read and little to operate, when data and secrets lie close to the page, or when large libraries only produce text.']
    ],
    quiz: [
      ['`Header` has no directive and is imported by a file with `"use client"`. Is it sent to the browser?', 'Yes. It lies behind the door, so it belongs to the client graph.'],
      ['You write `const width = window.innerWidth` at the top of a client component. What happens at the first visit?', 'An error on the server, because the component runs there for the HTML and `window` does not exist. Read it in an effect or in a click handler.'],
      ['Corin presses Later. How often does `Label` run?', 'Not at all. State changes render only client components, in the browser.'],
      ['A server component passes `onSave={() => save(id)}` to a form component. What do you do?', 'The function cannot cross. Make `save` a server function with `"use server"` and pass that one.'],
      ['`Fold` is closed. Can a visitor find the text all the same?', 'Yes, in the page source. It is part of the payload, whether it is shown or not.'],
      ['After `router.refresh()` the server sends `start={5}`. The reminder still says 10. Is this a bug?', 'No. `start` is only the starting value of the state. If the new value should win, use it as the `key`.'],
      ['A component reads the database and has a "Show more" button. Which kind is it?', 'Two components. The one that reads stays on the server and passes its list as `children` to a small one with the button.']
    ],
    takeaways: [
      'Server components run only on the server, client components on the server **and** in the browser.',
      '`"use client"` marks a door between two module graphs, and not a single component.',
      'Without a directive, a component belongs to whoever imports it.',
      'Finished tags, references and props travel, never the code of a server component.',
      'Every prop at the border must be serialisable, and it is public.',
      'A client component shows server content through `children`, without importing it.',
      'State survives new content from the server, as long as the place stays the same.',
      '`server-only` protects files. Picking the fields protects the data.'
    ],
    related: ['use-client-bundle-bloat', 'use-hook-suspense', 'react19-forms-actions', 'hydration-mismatch-production', 'nextjs-from-zero'],
    staff: [
      'Write `server-only` into every file with data access, and return only the needed fields.',
      'Keep client files small, with clear names and few props.',
      'Do not ask the server for what the browser already has.',
      'Test the finished page: text there, secret not there, no text in the JavaScript.'
    ],
    sources: [
      ['React Docs: Server Components', 'https://react.dev/reference/rsc/server-components'],
      ['React Docs: \'use client\' and serialisable types', 'https://react.dev/reference/rsc/use-client'],
      ['React Docs: experimental_taintObjectReference', 'https://react.dev/reference/react/experimental_taintObjectReference'],
      ['Next.js Docs: Server and Client Components', 'https://nextjs.org/docs/app/getting-started/server-and-client-components'],
      ['Next.js Docs: useRouter and refresh', 'https://nextjs.org/docs/app/api-reference/functions/use-router']
    ],
    portal: {
      good: [
        '`"use client"` marks a border between module graphs: that file and all its imports also run in the browser, and client components run on the server too for the first HTML.',
        'Finished tags, client references and serialisable props cross the border; server content gets into a client component through `children`, never by import.'
      ],
      code: { lang: 'jsx', tags: ['react', 'server-components', 'nextjs'], src: "// page.jsx, on the server\n<WateringReminder name={plant.name} start={plant.waterEvery} />\n<Fold title=\"The whole label\">\n  <p>{plant.text}</p> {/* finished on the server */}\n</Fold>" }
    }
  });
})();
