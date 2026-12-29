(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('server-vs-client-components', {
    schema: 3,
    id: 'server-vs-client-components',
    track: 'modern-react',
    order: 5,
    level: 'Medium',
    title: 'Server Components vs Client Components: the mental model',
    concepts: ['react', 'server-components', 'client-components', 'nextjs', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you know which component runs where, where the border goes, and what may cross it.',
    ask: ['Which code runs **where**?', 'What does the line **`\'use client\'`** mark: a component, a file, or something else?', 'What **travels** from the server to the browser, and what may be a prop?', 'Why can a client component **show** a server component, but not import it?'],
    plain: 'Some components run only on the server, others also in the browser. How do you decide, and how do they work together?',
    start: {
      know: 'You know components, props and state, and you have seen a Next.js page.',
      need: 'Think of **two programs** that work together. One runs on the server, the other in the browser. We draw the border between them.'
    },
    words: [
      ['Server component', 'Runs only on the server. Its code never reaches the browser.'], ['Client component', 'Also runs in the browser. It can have state and clicks.'], ['use client', 'The line at the top of a file that marks the border.'], ['Hydration', 'React brings the finished HTML in the browser to life.'], ['RSC payload', 'The description of the finished page that the server sends.'], ['Serialisable', 'Can be written as text and sent.'], ['Slot', 'A place that someone else fills, for example through `children`.'], ['server-only', 'A package that prevents a file from getting into the browser.'],
      ['client-only', 'An import that stops the build if a server file uses this file.']
    ],
    big: [
      { figure: 'border' },
      { table: { title: 'Which one do I take?', head: ['I need …', 'Component'], rows: [['data from a database or a secret key', 'server'], ['`useState`, `useEffect`, `onClick`', 'client'], ['`window`, `localStorage`', 'client'], ['only text and pictures', 'server']] } },
      'In the App Router of Next.js, everything is a server component at first. You say it only if you need the browser.'
    ],
    lesson: [
      {
        title: 'Two programs',
        body: [
          { word: ['Server component', 'It may be `async` and read data directly. No state, no clicks: it is finished before the browser sees anything.'] },
          { code: { label: 'page.jsx (server)', lang: 'jsx', src: "export default async function ProductPage() {\n  const product = await db.getProduct(7);   // directly, without an API\n  return <h1>{product.name}</h1>;\n}" } },
          { word: ['Client component', 'It has `\'use client\'` at the top. A button that counts needs this.'] },
          { code: { label: 'AddButton.jsx (client)', lang: 'jsx', src: "'use client';\nimport { useState } from 'react';\n\nexport function AddButton() {\n  const [count, setCount] = useState(0);\n  return <button onClick={() => setCount(count + 1)}>In the cart: {count}</button>;\n}" } },
          { word: ['Hydration', 'A surprise: client components run on the server **too**, for the first HTML. Afterwards they run again in the browser, and the buttons start to work.'] },
          { think: { q: 'So what happens with `window.innerWidth` directly in a client component?', a: 'An error on the server: `window` does not exist there. Read it in an effect, because effects run only in the browser.' } }
        ]
      },
      {
        title: 'The border goes between files',
        body: [
          { word: ['use client', 'The line does not mark one component, but a **door**. The file with this line and **everything it imports** go into the browser.'] },
          { figure: 'tree' },
          'So only the files that are imported **by a server file** need the line. Everything behind the door comes along by itself.',
          'A component without the line belongs to anyone who imports it. `Price.jsx` can run on the server on one page, and in the browser on another.',
          { think: { q: 'What happens if you write `\'use client\'` at the top of the root layout?', a: 'Everything the layout imports goes into the browser. You lose the advantages. Put the line as far down as possible: at the button, not at the page.' } }
        ]
      },
      {
        title: 'What travels over the border',
        body: [
          { word: ['RSC payload', 'The server does not send your component, but its **result**: finished tags. For client components it sends a note: "Here comes `AddButton`, with these props."'] },
          { word: ['Serialisable', 'So props must be things that can be written down.'] },
          { table: { title: 'May it be a prop?', head: ['Value', 'Over the border?'], rows: [['text, number, true, null', 'yes'], ['lists and simple objects', 'yes'], ['`Date`, `Map`, `Set`', 'yes'], ['a promise', 'yes, read it with `use`'], ['JSX', 'yes, that is important'], ['a normal function', '**no**'], ['an instance of your own class', '**no**']] } },
          { demo: 0 },
          { think: { q: 'Why does `<AddButton onAdd={() => …} />` in a server component cause an error?', a: 'The function exists only on the server. It cannot be sent as text. Write the handler in the client component, or use a server function.' } }
        ]
      },
      {
        title: 'Look at what is really sent',
        body: [
          'Many explanations stay vague here. So let us build a small version. The server calls its own components until only tags are left. At a client component it stops and leaves a note:',
          { play: { id: 'payload2', title: 'Try it: from components to a description', task: 'Pass a function as a prop to `AddButton`. What is missing in the text?', js: "const el = (type, props = {}, ...children) => ({ type, props, children });\nconst AddButton = Object.assign(() => {}, { client: './AddButton.js' });        // marked with 'use client'\n\nasync function render(node) {\n  if (typeof node !== 'object') return node;                                    // text\n  if (node.type.client) return { client: node.type.client, props: node.props }; // only a note\n  if (typeof node.type === 'function') return render(await node.type(node.props));   // run it here\n  return [node.type, node.props, await Promise.all(node.children.map(render))];\n}\n\nconst loadProduct = async id => ({ id, name: 'Pen', cost: 3 });\nasync function Page({ id }) {\n  const product = await loadProduct(id);\n  return el('main', {}, el('h1', {}, product.name), el(AddButton, { productId: product.id }));\n}\n\nrender(el(Page, { id: 7 })).then(result => console.log(JSON.stringify(result, null, 1)));" } },
          'Read the result: no `Page`, no `loadProduct`, and no `cost`. The browser never learns that they exist. For `AddButton` there is an address and the props. The browser loads this file and calls it with these props.',
          'Two things are sent at the first visit: the **HTML**, so that something is visible at once, and this **description**, so that React knows the tree.',
          'When you click on a `<Link>`, only the description comes. This is why the state of a menu in the layout survives: React compares descriptions and does not replace the page.',
          'In the Network tab you find such requests with `_rsc` in the address. Look at one, and you see your page as text.',
          { think: { q: 'The same long text stands in the HTML and once more in the description. Is that waste?', a: 'Partly, yes. It is the price for being able to update the page later. Compression makes it smaller, because the text is repeated. So do not pass on large data that nobody shows.' } }
        ]
      },
      {
        title: 'Props are public',
        body: [
          'Everything that crosses the border stands readable in the page source. Even if you display only the name:',
          { code: { label: 'a leak', lang: 'jsx', src: "const user = await db.getUser(id);      // contains email and passwordHash\nreturn <Avatar user={user} />;          // everything is in the page source!\n\nreturn <Avatar name={user.name} />;     // right: only what is needed" } },
          { word: ['server-only', '`import \'server-only\'` at the top of a file makes the build fail if someone imports it into the browser. This protects secret keys. But it does not protect against props that are too large.'] },
          { play: { id: 'payload', title: 'Try it: what does the browser see?', wait: 100, js: "const user = { name: 'Asha', email: 'asha@example.com', passwordHash: 'x9f…' };\n\nconst send = props => JSON.stringify(['Avatar', props]);\n\nconsole.log('wrong:', send({ user }));\nconsole.log('right:', send({ name: user.name }));", task: 'How would you find such a leak in a finished page? (Right click, "View page source", then search.)' } },
          { think: { q: 'A text is hidden with CSS. Is it secret?', a: 'No. It is in the page source. Do not send what nobody may see.' } }
        ]
      },
      {
        title: 'The other direction: client-only',
        body: [
          '`server-only` protects files that must not go into the browser. There is also the opposite: a file that makes no sense on the server, because it uses `window` or `localStorage`.',
          { word: ['client-only', "`import 'client-only'` at the top of the file. If a server component imports it, the build stops with a clear message. Without it you get \"window is not defined\" somewhere at run time."] },
          { lines: { title: 'Two locks', lang: 'js', rows: [
            ["import 'server-only';", 'In `lib/db.js`: keys and database. Never into the browser.'],
            ["import 'client-only';", 'In `lib/theme.js`: works with `localStorage`. Not from a server component.']
          ] } },
          'But be careful: a **client component** may import the file, and client components also run on the server once, for the first HTML. So `client-only` does not help against `window` in the body of a component. That still belongs in an effect or an event.',
          'What if a library cannot run on the server at all, for example a map? Then load it only in the browser:',
          { code: { label: 'Map without server HTML', lang: 'jsx', src: "'use client';\nimport dynamic from 'next/dynamic';\n\nexport const Map = dynamic(() => import('./RealMap'), {\n  ssr: false,\n  loading: () => <div style={{ height: 300 }}>Loading the map…</div>\n});", notes: ['**`ssr: false`** says: leave this part out of the first HTML. This is allowed only in a client file. **`loading`** keeps the space free.'] } },
          { think: { q: "Is `'use client'` the same as `import 'client-only'`?", a: "No. `'use client'` **opens** a door: server files may import this one, and its code goes to the browser. `client-only` **closes** the door for server files." } }
        ]
      },
      {
        title: 'Server content in a client component',
        body: [
          'You have a box that opens and closes: that needs state, so client. Its content is a long text from the database: that should stay on the server. How does it fit together?',
          'A client component cannot **import** a server component. The import would pull it over the border into the browser.',
          { word: ['Slot', 'But it can **receive** it, as `children`. The server fills the slot with finished content:'] },
          { lines: { title: 'put together on the server', lang: 'jsx', rows: [
            ['// page.jsx (server)', 'The first file runs on the server.'],
            ['<Fold title="Details">', '`Fold` runs in the browser, and we give it something to show.'],
            ['  <ProductText id={7} />', 'This part is finished on the server. The browser gets only its result.'],
            ['</Fold>', ''],
            ['// Fold.jsx (client)', 'The second file.'],
            ['\'use client\';', 'This line marks the file as client code. Here it may use state and clicks.'],
            ['export function Fold({ title, children }) {', '`children` is the finished content from the server. `Fold` does not know what is inside.'],
            ['  const [open, setOpen] = useState(false);', 'Remember whether it is open.'],
            ['  return (', ''],
            ['    <section>', ''],
            ['      <button aria-expanded={open} onClick={() => setOpen(!open)}>{title}</button>', 'The button switches it. `aria-expanded` tells screen readers whether it is open.'],
            ['      {open && children}', 'Show the content only if it is open.'],
            ['    </section>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          { stepper: 'slot' },
          { think: { q: 'Does the browser get the code of `ProductText`?', a: 'No, only its result. If it uses a large library for formatting, that library stays on the server.' } }
        ]
      },
      {
        title: 'A good division',
        body: [
          'Ask for each component: does it read data? Does it need state or clicks? If **both** are true, split it in two:',
          { ordered: ['The server component reads the data.', 'It passes on only what is needed.', 'A small client component does the interactive part.'] },
          'Providers (theme, query client) need state, so they are client components. Give them `children`. Then the page below them stays on the server:',
          { code: { label: 'a provider around everything', lang: 'jsx', src: "// layout.jsx (server)\n<Providers>        {/* 'use client' */}\n  {children}      {/* remains server content */}\n</Providers>" } },
          { demo: 1 },
          { think: { q: 'Does everything below a client component become a client component?', a: 'No. What counts is who **imports** it, not where it stands in the tree. `children` from the server stay server content.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Is this the same as SSR?', body: [
        'No. SSR means: the first HTML is created on the server. This has been possible for a long time, and all the code still went into the browser. With server components, the code **stays** on the server.'
      ] },
      { title: 'New data', body: [
        'After a change, the server renders its part again and sends a new description. React puts it into the page. The state of the client components is kept.'
      ] },
      { title: 'Functions over the border after all', body: [
        'A function with `\'use server\'` may be passed on. The browser does not get the function, but an address that it can call. More about this in the guide on Server Actions.'
      ] },
      { title: 'Always necessary?', body: [
        'An internal tool behind a login with many tables and clicks also works well as a pure browser app. The gain is greatest for public pages with a lot of content.'
      ] }
    ],
    walk: [
      'A product page with all three kinds:',
      { code: { label: 'app/product/[id]/page.jsx (server)', lang: 'jsx', src: "import { AddButton } from './AddButton';\nimport { Fold } from './Fold';\nimport { getProduct } from '@/lib/products';\n\nexport default async function ProductPage({ params }) {\n  const { id } = await params;\n  const product = await getProduct(id);\n\n  return (\n    <main>\n      <h1>{product.name}</h1>\n      <AddButton productId={product.id} />\n      <Fold title=\"Details\">\n        <p>{product.text}</p>\n      </Fold>\n    </main>\n  );\n}", notes: [
        '**No `\'use client\'`:** the page stays on the server.',
        '**`AddButton`** gets only the id, not the whole product.',
        '**`Fold`** gets finished content as `children`.'
      ] } },
      { code: { label: 'lib/products.js (server only)', lang: 'js', src: "import 'server-only';\nimport { db } from './db';\n\nexport async function getProduct(id) {\n  const row = await db.products.find(Number(id));\n  return { id: row.id, name: row.name, text: row.text };\n}", notes: ['**Only three fields** leave the function. So nobody can accidentally send too much.'] } }
    ],
    mistakes: [
      { wrong: 'Client components run only in the browser.', right: 'Also on the server, for the first HTML. There is no `window` there.' },
      { wrong: 'Every interactive component needs `\'use client\'`.', right: 'Only the door. What it imports comes along.' },
      { wrong: 'A client component cannot contain server content.', right: 'It cannot import it, but it can show it as `children`.' },
      { wrong: 'What is not displayed is secret.', right: 'Props are in the page source. Send only the fields you need.' },
      { wrong: '`\'use client\'` at the top of the page, then everything works.', right: 'Then everything lands in the browser. Put it as far down as possible.' },
      { wrong: "Expecting that `import 'client-only'` makes `window` safe in a component.", right: 'The component also runs on the server for the first HTML. Use `window` only in effects and events.' }
    ],
    say: [
      'I think of two programs. Server components run only on the server, read data, and send their finished result. Client components run on the server for the first HTML and then again in the browser.',
      'use client marks the border between files: this file and everything it imports go into the browser. Only serialisable props may cross it, and they are public. Normal functions may not.',
      'A client component cannot import a server component, but it can receive it as children. If something needs data and clicks, I split it, and keep the client part small.'
    ],
    follow: [
      ['Why does a server component have no state?', 'It runs once and is finished. There is nothing left that could change when someone clicks.'],
      ['How does a client component get new data?', 'From props after a refresh, with a server action, or with TanStack Query through an API.'],
      ['How do you find out what is in the browser?', 'With the bundle analyser, and with a search in the page source.'],
      ['Which errors do you see most often?', '"You\'re importing a component that needs useState": the line `\'use client\'` is missing. And "Functions cannot be passed directly to Client Components".'],
      ['What is `client-only` for?', 'It stops the build if a server component imports a file that needs the browser. It is the counterpart to `server-only`.'],
      ['What does the browser receive from a server component?', 'Its result: a description of tags, and for client components the address of their file and the props. The code of the server component is never sent.']
    ],
    quiz: [
      ['Where does a client component run?', 'On the server for the first HTML, then in the browser.'],
      ['What does `\'use client\'` mark?', 'The border: this file and everything it imports.'],
      ['May you pass a `Date` as a prop over the border?', 'Yes.'],
      ['And an `onClick` function from a server component?', 'No.'],
      ['How does server content get into a client component?', 'Through `children` or another prop.'],
      ['What does `server-only` do?', 'The build fails if the file would get into the browser.'],
      ['Where may `ssr: false` be used?', 'Only in a client file.']
    ],
    takeaways: [
      'Server by default, client only if needed.',
      '`\'use client\'` is a door between files.',
      'Props must be serialisable, and they are public.',
      'Do not import, but pass in: `children`.',
      'Put the border as far down as possible.'
    ],
    figures: [
      {
        id: 'border', viewBox: '0 0 360 210', title: 'Two programs and a border',
        desc: 'Server: database, page, product text. Browser: add button and fold. Over the border go finished tags and props.',
        caption: 'Over the border go only results and props, never the code of the server.',
        svg: `${T(80, 18, 'server', 'd-bold d-mid')}${T(286, 18, 'browser', 'd-bold d-mid')}<path class="d-line d-dash" fill="none" d="M182 8 V200"/>${B(10, 30, 140, 42, 'f-grey', 'database')}${A('M80 72 V88')}${B(10, 92, 140, 42, 'f-blue', 'ProductPage')}${A('M80 134 V150')}${B(10, 154, 140, 42, 'f-blue', 'ProductText')}${A('M150 113 H216')}${B(220, 30, 132, 42, 'f-green', 'AddButton', 'useState')}${B(220, 92, 132, 42, 'f-yellow', 'finished tags', 'and props')}${B(220, 154, 132, 42, 'f-green', 'Fold', 'useState')}`
      },
      {
        id: 'tree', viewBox: '0 0 360 210', title: 'Everything behind the door comes along',
        desc: 'page imports Text and Cart. Cart has use client and imports Button and icons. These need no line of their own.',
        caption: 'Only Cart.jsx needs the line.',
        svg: `${B(120, 8, 120, 42, 'f-blue', 'page.jsx', 'server')}${A('M150 50 L78 84')}${A('M210 50 L270 84')}${B(8, 88, 130, 42, 'f-blue', 'Text.jsx', 'server')}${B(196, 88, 156, 42, 'f-yellow', 'Cart.jsx', "'use client': the door")}${A('M250 130 L214 156')}${A('M300 130 L318 156')}${B(160, 160, 104, 42, 'f-green', 'Button.jsx', 'comes along')}${B(272, 160, 80, 42, 'f-green', 'icons.js', 'too')}`
      }
    ],
    steppers: [
      {
        id: 'slot', viewBox: '0 0 360 150', title: 'How the content gets into the box',
        desc: 'The server renders ProductText first, sends the finished result and a note for Fold. The browser runs Fold and puts the result into the slot.',
        svg: frames([
          ['On the server: ProductText is run. The result is finished tags.', `${B(8, 20, 130, 48, 'f-blue', 'ProductText', 'on the server')}${A('M138 44 H166')}${B(170, 20, 182, 48, 'f-yellow', 'finished tags', 'A blue pen …')}`],
          ['The server writes: "Here stands Fold, and in its slot are these tags."', `${B(170, 20, 182, 48, 'f-yellow', 'finished tags', 'A blue pen …')}${B(8, 86, 344, 48, 'f-grey', 'Fold + tags', 'sent to the browser')}${A('M260 68 V82')}`],
          ['In the browser: Fold runs, with its state. The slot is still closed.', `${B(8, 20, 344, 48, 'f-green', 'Fold', 'open = false')}`],
          ['A click: Fold shows the finished tags. The browser never needed the code of ProductText.', `${B(8, 20, 344, 100, 'f-green', '')}${T(20, 42, 'Fold, open = true', 'd-bold')}${B(24, 56, 312, 50, 'f-yellow', 'A blue pen …', 'finished tags in the slot')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'May it cross the border?',
        intro: 'A server component passes this to a client component.',
        markup: `<div class="demo-stage"><code class="cb-q"></code></div><div class="demo-controls"><button type="button" data-a="ok">Allowed</button><button type="button" data-a="err">Error</button><button type="button" data-a="leak">Allowed, but dangerous</button><button type="button" class="cb-n">Next</button></div><p class="demo-readout cb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['name="Pen"', 'ok', 'A text.'], ['onClick={() => save()}', 'err', 'A normal function cannot be sent.'], ['user={userWithPasswordHash}', 'leak', 'It works, and then the hash is in the page source.'], ['<Fold><ProductText /></Fold>', 'ok', 'The finished result goes into the slot.'], ['date={new Date()}', 'ok', 'React can write down a Date.'], ['action={saveOnServer} with \'use server\'', 'ok', 'Only an address is sent, not the function.']]; let at = 0;
          function draw() { G.put($('.cb-q'), Q[at][0]); G.put($('.cb-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.cb-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.cb-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Two questions: can it be written as text? And may everybody read it?'
      },
      {
        title: 'Server or client?',
        intro: 'What is needed for this part?',
        markup: `<div class="demo-stage"><b class="sc-q"></b></div><div class="demo-controls"><button type="button" data-a="s">Server</button><button type="button" data-a="c">Client</button><button type="button" data-a="b">Split it</button><button type="button" class="sc-n">Next</button></div><p class="demo-readout sc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['An article from the database', 's', 'Only reading and showing.'], ['A dark/light switch', 'c', 'State, and the browser remembers it.'], ['A table from the database with a button per row', 'b', 'The table on the server, the button as a small client component.'], ['The footer with links', 's', 'No state, no data. It costs no code in the browser.'], ['A map that you can drag', 'c', 'It lives from mouse events. The places can come from the server as a prop.']]; let at = 0;
          function draw() { G.put($('.sc-q'), Q[at][0]); G.put($('.sc-r'), 'Part ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.sc-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'I would do it differently. ') + Q[at][2]));
          $('.sc-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Reads data: server. State or clicks: client. Both: split.'
      }
    ],
    prereqs: [['react-basics', 'components, props and state'], ['design-csr-ssr-ssg-isr', 'HTML from the server and hydration'], ['esm-vs-cjs', 'what an import does']],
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
      good: ['`"use client"` marks a border between module graphs: that file and all its imports also run in the browser, and client components run on the server too for the first HTML.', 'Finished tags, client references and serialisable props cross the border; server content gets into a client component through `children`, never by import.'],
      code: { lang: 'jsx', tags: ['react', 'server-components', 'nextjs'], src: "// page.jsx, on the server\n<AddButton productId={product.id} />\n<Fold title=\"Details\">\n  <p>{product.text}</p> {/* finished on the server */}\n</Fold>" }
    }
  });
})();
