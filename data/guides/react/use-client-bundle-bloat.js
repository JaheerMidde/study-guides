(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('use-client-bundle-bloat', {
    schema: 3,
    id: 'use-client-bundle-bloat',
    track: 'react',
    order: 33,
    level: 'Hard',
    title: 'A misplaced "use client" tripled the JS bundle and doubled the HTML size',
    concepts: ['react', 'nextjs', 'server-components', 'bundle-size', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can say what `"use client"` really marks, find the line that made the bundle large, and put it in the right place.',
    ask: ['Has the JavaScript grown, the HTML, or both?', 'Which page, and since which release?', 'What on this page really reacts to clicks?', 'Which data are handed over to client components?'],
    plain: 'A page shows an article with comments. After a small change the JavaScript is three times as large, and the HTML twice. Only one line was added: `"use client"`. How can you line do so much?',
    start: {
      know: 'You know that in Next.js components run on the server by default, and that `useState` needs `"use client"`.',
      need: 'The line does not mark **one component** but a **door**: from here on everything goes to the browser. Everything that this file imports passes through the door as well. And everything you hand over as props too.'
    },
    words: [
      ['Server component', 'Runs only on the server. Its code does not go to the browser.'], ['Client component', 'Runs on the server **and** in the browser.'], ['Boundary', 'The door between the two: a file with `"use client"`.'], ['Bundle', 'The JavaScript that the browser loads.'], ['Payload', 'The description of the page that is in the HTML.'], ['Serialise', 'Turn data into text so that they can be sent.'], ['Leaf', 'A component at the very bottom, with nothing large below it.'], ['Slot', 'A place into which others put something, such as `children`.'], ['server-only', 'A package that prevents importing in the browser.'], ['Budget', 'An agreed upper limit.']
    ],
    big: [
      { figure: 'door' },
      { ordered: ['What the line really means.', 'Two sizes, two causes.', 'Find the culprit.', 'Move the door down.', 'Hand server things through a slot.', 'Hand over only what is shown.'] }
    ],
    lesson: [
      {
        title: 'A door, not a label',
        body: [
          { word: ['Server component', 'The normal case in the App Router. It fetches data and gives finished HTML. The visitor does not receive its code.'] },
          { word: ['Client component', 'Needs something from the browser: `useState`, `onClick`, `useEffect`. For this the browser needs its code.'] },
          { word: ['Boundary', '`"use client"` at the top of a file says: **here is the door**. The file and **everything it imports** goes along, also if nothing is written there:'] },
          { play: { id: 'graph', title: 'Try it: what goes through the door?', js: "const files = {\n  'page':        { imports: ['Article', 'LikeButton'], kb: 2 },\n  'Article':     { imports: ['markdown', 'Comments'], kb: 3 },\n  'markdown':    { imports: [], kb: 180 },\n  'Comments':    { imports: ['dates'], kb: 4 },\n  'dates':       { imports: [], kb: 70 },\n  'LikeButton':  { imports: [], kb: 1 },\n};\n\nfunction shipped(doors) {\n  const found = new Set(doors);\n  for (const file of found) files[file].imports.forEach(f => found.add(f));\n  return { files: [...found], kb: [...found].reduce((s, f) => s + files[f].kb, 0) };\n}\n\nconsole.log('door at LikeButton:', shipped(['LikeButton']));\nconsole.log('door at Article:   ', shipped(['Article', 'LikeButton']));", task: 'Someone needs `useState` in Comments. How much does it cost if the door is put there?' } },
          { think: { q: 'So must you write the line in every file with a hook?', a: 'No. It is only needed at the entrance. Below it has no effect. Too high up it is expensive.' } }
        ]
      },
      {
        title: 'One file, two copies',
        body: [
          'A helper file such as `format.js` has no line at the top. A server component imports it, and a client component as well. Where does it land? In **both** bundles. There are two copies that know nothing about each other.',
          'For a pure function this is no problem. But look at a file with a memory:',
          { play: { id: 'twice', title: 'Try it: the same file, loaded twice', task: 'How would you hand the counter from the server to the browser?', js: "const fileText = () => { let count = 0; return { add: () => ++count }; };     // the contents of counter.js\n\nconst onServer = fileText();       // loaded once for the server\nconst inBrowser = fileText();      // and once for the browser\n\nonServer.add(); onServer.add();\nconsole.log('server:', onServer.add(), ' browser:', inBrowser.add());" } },
          'So a variable at the top of a file is never a bridge between server and browser. The only bridge are props.',
          'From this follows a question that costs people time: "I only import a **type** or a constant from the large file. Does it come along?" A type disappears while building, if you write `import type`. A constant pulls in the whole file, as far as the tool cannot prove that the rest is not needed.',
          { table: { title: 'What comes through the door?', head: ['You import', 'Goes into the browser?'], rows: [
            ['`import type { Article }`', 'nothing'],
            ["`import { MAX } from './config'` with only constants", 'a few bytes'],
            ["`import { MAX } from './article'` in which Markdown is imported", 'perhaps all of it'],
            ["an index file `import { Button } from '@/ui'`", 'perhaps **all** parts of `ui`']
          ] } },
          'The last one is called a **barrel file**: `index.js` that only passes on others. It is comfortable, but one wrong import in it opens the door for everything. Import from the direct file, or list the package under `optimizePackageImports` in the configuration of Next.js.',
          { think: { q: "After a harmless change the bundle is 90 KB larger. The new line is `import { formatDate } from '@/lib'`. What do you suspect?", a: '`lib/index.js` passes on all helpers, and one of them imports a large package. Import directly from `@/lib/format-date`.' } }
        ]
      },
      {
        title: 'Two sizes, two causes',
        body: [
          'Measure them separately, because they have different reasons:',
          { word: ['Bundle', '**The JavaScript** grows through **imports**: the code that goes through the door.'] },
          { word: ['Payload', '**The HTML** grows through **props**: so that React can go on in the browser, the data must go along. They are sent as text at the end of the HTML.'] },
          { word: ['Serialise', 'Everything you hand over to a client component is turned into text for this, also what you never show:'] },
          { play: { id: 'props', title: 'Try it: what is in the HTML?', js: "const article = {\n  title: 'Notebooks', likes: 12, text: 'Lorem ipsum '.repeat(300),\n  author: { name: 'Asha', email: 'asha@example.com', passwordHash: 'x9f…' },\n};\nconst size = props => (JSON.stringify(props).length / 1000).toFixed(1) + ' KB';\n\nconsole.log('<LikeButton article={article} />   ', size({ article }));\nconsole.log('<LikeButton likes={article.likes} />', size({ likes: article.likes }));\nconsole.log('contains the mail address:', JSON.stringify({ article }).includes('asha@'));", task: 'Nothing on the page shows the mail address. Can a visitor still read it?' } },
          'So this is not only about size. **Whatever is a prop of a client component can be read by everybody**, in the source code of the page.',
          { think: { q: 'A server component receives the whole article as a prop. Is that a problem, too?', a: 'No. It stays on the server. Only what goes through the door is sent.' } }
        ]
      },
      {
        title: 'Find the culprit',
        body: [
          'Three steps, and you know the line:',
          { ordered: ['`npx next experimental-analyze` (or the bundle analyzer): choose the page, the view "client", and look for the largest box.', 'Follow the chain of imports up to the first file with `"use client"`.', 'Ask: what in this file really needs the browser?'] },
          { code: { label: 'the chain', lang: 'text', src: "markdown (180 KB)\n  imported by  Article.jsx      \"use client\"   <- here is the door\n                 why?           const [open, setOpen] = useState(false)\n                 for what?      folding up the comments" } },
          'So 257 KB for one button that opens and closes.',
          { demo: 0 },
          { think: { q: 'The page looked finished right from the start. Why did nobody notice anything?', a: 'Client components are also drawn on the server, so the HTML is there. The costs come afterwards: loading, running, and clicks that do nothing yet.' } }
        ]
      },
      {
        title: 'Which costs more: loading or running?',
        body: [
          '"77 KB, that is only one photo." You often hear this sentence. But a photo and a script of the same size are not equal.',
          'A photo is unpacked beside the page. A script must be read, translated and run, all in the **one** line in which clicks also wait. And packed files are deceptive: 77 KB over the network are about 260 KB of real code.',
          { play: { id: 'cost', title: 'Try it: the same size, another price', task: 'Take 40 KB of code away. How much sooner can someone click?', js: "const phone = { mbit: 8, runPerKb: 1.6 };                    // a cheap phone: ms per KB of unpacked code\nconst files = [\n  { name: 'photo  80 KB', kb: 80, unpacked: 0 },\n  { name: 'script 80 KB', kb: 80, unpacked: 270 },\n];\nfor (const f of files) {\n  const load = f.kb * 8 / phone.mbit;\n  const run = f.unpacked * phone.runPerKb;\n  console.log(f.name, 'load', Math.round(load), 'ms, blocks the page for', Math.round(run), 'ms');\n}" } },
          'That is why "the page looks finished, but nothing reacts" is the typical picture of too much client code. The HTML from the server is there quickly. The buttons only work when all scripts of the page have run.',
          { think: { q: 'So why is the HTML from the server useful at all, if you cannot click yet?', a: 'People read first. Links work without JavaScript, also a form with a Server Action. But a menu that only opens by `onClick` is dead until then.' } }
        ]
      },
      {
        title: 'Move the door down',
        body: [
          { word: ['Leaf', 'Take out only the part that reacts, into a small file of its own. The rest stays on the server:'] },
          { stepper: 'move' },
          { code: { label: 'LikeButton.jsx', lang: 'jsx', src: "'use client';\nimport { useState } from 'react';\n\nexport function LikeButton({ likes }) {          // only a number\n  const [count, setCount] = useState(likes);\n  return <button onClick={() => setCount(c => c + 1)}>♥ {count}</button>;\n}" } },
          'In `Article.jsx` the line disappears. It draws the Markdown on the server, and the visitor receives only the finished text.',
          { think: { q: 'The search field is inside the header, and the header has the line. What do you do?', a: 'Take the search field out into its own file with the line. The header itself with logo and menu goes back to the server.' } }
        ]
      },
      {
        title: 'A slot for server things',
        body: [
          'Now the more difficult case: the **wrapping** is interactive, the content is not. The comments should open and close. The box needs `useState`, and it wraps **around** the comments.',
          'If the box imports the comments, they go through the door. But it does not have to import them. It can **receive** them:',
          { word: ['Slot', '`children` is a place into which someone else puts something. The server file puts both together:'] },
          { lines: { title: 'three files', lang: 'jsx', rows: [
            ['// Foldable.jsx', 'The first file.'],
            ['\'use client\';', 'Only this file goes to the browser.'],
            ['export function Foldable({ label, children }) {', 'It gets a label and finished content.'],
            ['  const [open, setOpen] = useState(false);', 'It needs a state, so it has to be a client component.'],
            ['  return (', ''],
            ['    <section>', ''],
            ['      <button aria-expanded={open} onClick={() => setOpen(!open)}>{label}</button>', 'The button for opening and closing.'],
            ['      {open && children}', 'Show the content if it is open.'],
            ['    </section>', ''],
            ['  );', ''],
            ['}', ''],
            ['// Comments.jsx: no line, stays on the server, may use the large package', 'The second file has no `\'use client\'`. So the large package for dates never reaches the browser.'],
            ['export async function Comments({ id }) {', 'A server component that loads its data itself.'],
            ['  const list = await loadComments(id);', 'Fetch the comments.'],
            ['  return <ul>{list.map(c => <li key={c.id}>{formatDate(c.time)}: {c.text}</li>)}</ul>;', 'Turn them into HTML on the server.'],
            ['}', ''],
            ['// page.jsx: server, knows both', 'The third file is a server component too, and it puts the other two together.'],
            ['<Foldable label="Comments">', 'The client component from the first file.'],
            ['  <Comments id={id} />', 'The server component is passed in as `children`. It is not imported there.'],
            ['</Foldable>', '']
          ] } },
          'The rule: a client component may not **import** a server component, but may **receive** one.',
          { demo: 1 },
          { think: { q: 'What does `Foldable` receive as `children`?', a: 'The finished result of the server, as a description. Not the component `Comments` itself. It does not know how it came into being.' } }
        ]
      },
      {
        title: 'Only what is shown',
        body: [
          'For the second size, the HTML: hand over single values, never the whole object from the database.',
          { word: ['server-only', 'And protect the files that fetch data. With this line the build stops if someone imports them in the browser:'] },
          { code: { label: 'data/article.js', lang: 'js', src: "import 'server-only';\n\nexport async function getArticle(id) {\n  const row = await db.article.find(id);\n  return { id: row.id, title: row.title, html: toHtml(row.text), likes: row.likes, author: row.author.name };\n}" } },
          'What does not leave this function cannot end up in a prop by mistake.',
          { word: ['Budget', 'And so that it does not come back: a limit in the pipeline, for the JavaScript **and** for the HTML of the most important pages.'] },
          { think: { q: 'You discover that password hashes were in the HTML for three weeks. Is the repair enough?', a: 'No. That is a security case: inform those responsible, empty the caches, and the passwords must be changed. Making the page smaller takes nothing back.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Why is the content in the HTML twice?', body: [
        'Once as finished HTML for quick display, once as a description for React. That is why a long list on the server is not free either: its result travels twice.'
      ] },
      { title: 'A provider in the layout', body: [
        '`<ThemeProvider>{children}</ThemeProvider>` is a client component. Does everything below it become one? No, `children` is a slot. The pages below stay on the server.'
      ] },
      { title: 'A chart that needs the browser', body: [
        'Load it with `dynamic(() => import(\'./Chart\'), { ssr: false })` in a client component. Then the large package comes only when the chart is shown.'
      ] },
      { title: 'Functions as props', body: [
        'From the server to the client you cannot hand over ordinary functions, they cannot be turned into text. Exception: server actions with `"use server"`.'
      ] }
    ],
    walk: [
      'Before and after, on the whole page:',
      { code: { label: 'before', lang: 'jsx', src: "// page.jsx\nexport default async function Page({ params }) {\n  const { id } = await params;\n  const article = await db.article.find(id);           // everything, also mail and hash\n  return <Article article={article} />;                // goes completely into the HTML\n}\n\n// Article.jsx\n'use client';                                          // because of one useState\nimport { markdown } from 'big-markdown';               // 180 KB for everybody\nimport { Comments } from './Comments';" } },
      { code: { label: 'after', lang: 'jsx', src: "// page.jsx\nimport { getArticle } from './data/article';           // server-only, only the needed fields\n\nexport default async function Page({ params }) {\n  const { id } = await params;\n  const article = await getArticle(id);\n  return (\n    <article>\n      <h1>{article.title}</h1>\n      <div dangerouslySetInnerHTML={{ __html: article.html }} />   {/* made and cleaned on the server */}\n      <LikeButton likes={article.likes} />\n      <Foldable label=\"Comments\"><Comments id={id} /></Foldable>\n    </article>\n  );\n}" } },
      { lines: { title: 'What has changed?', lang: 'text', rows: [
        ['JavaScript', 'From 260 to 3 KB of our own: only LikeButton and Foldable.'],
        ['HTML', 'Only a number and finished texts go through the door.'],
        ['Mail and hash', 'Never leave the server any more.'],
        ['The visitor', 'Sees exactly the same as before.']
      ] } },
      { play: { id: 'budget', title: 'The check in the pipeline', js: "const limits = { js: 120, html: 60 };                     // KB, compressed\nconst pages = { '/': { js: 98, html: 31 }, '/articles/1': { js: 262, html: 118 } };\n\nlet failed = false;\nfor (const [path, size] of Object.entries(pages)) {\n  for (const kind of ['js', 'html']) {\n    if (size[kind] > limits[kind]) {\n      failed = true;\n      console.log(path, kind, size[kind], 'KB, allowed', limits[kind], kind === 'js' ? '-> look at imports' : '-> look at props');\n    }\n  }\n}\nconsole.log(failed ? 'STOP' : 'fine');", task: 'Why does the message name two different places to look at?' } }
    ],
    mistakes: [
      { wrong: '"The line makes this one component a client component."', right: 'It makes the file a door for everything it imports.' },
      { wrong: '"Client components run only in the browser."', right: 'On the server as well. That is why the costs remain hidden.' },
      { wrong: 'Handing over whole objects.', right: 'Single values that are shown.' },
      { wrong: '"A client component cannot contain a server one."', right: 'It can receive one, as `children`.' },
      { wrong: 'The line in every file, to be on the safe side.', right: 'Only at the entrance, as far down as possible.' },
      { wrong: 'Importing from an index file such as `@/ui` in a client component.', right: 'Import the single file directly. Otherwise everything that the index passes on may come along.' }
    ],
    say: [
      '`"use client"` marks a boundary, an entry point into the client bundle. Everything that is imported from there goes to the browser.',
      'I measure two sizes. The JavaScript grows through imports, the HTML through props, because they are serialised into the page.',
      'I look for the largest package, follow the chain to the door, and ask what really needs the browser there. The line moves to this small part.',
      'If the wrapping is interactive, I hand the content through `children`. And data files get `server-only` and return only what is shown.'
    ],
    follow: [
      ['Does splitting the bundle help instead?', 'It delays the loading, but the code is still sent. First move the door, then split what is left.'],
      ['Should you therefore do everything on the server?', 'No. Something that reacts to every key press belongs in the browser. Otherwise each press would be a request.'],
      ['How large may the limit be?', 'I take today\'s value after the clean-up plus ten percent. It is more important that it exists than how large it is.'],
      ['How do you prevent it in a team?', 'In the review everybody looks at new `"use client"` lines: is this the smallest possible place? And the pipeline checks both sizes.'],
      ['A file is imported by a server and by a client component. How often does it exist?', 'Twice, once in each bundle. So a variable in it is not shared.'],
      ['Why is JavaScript more expensive than a picture of the same size?', 'It must be unpacked, translated and run on the main thread, and in this time clicks have to wait.']
    ],
    quiz: [
      ['What does `"use client"` mark?', 'A door: this file and everything it imports.'],
      ['What makes the HTML larger?', 'Props of client components.'],
      ['Can visitors read props that are not shown?', 'Yes, in the source code of the page.'],
      ['Where should the line go?', 'At the smallest part that reacts.'],
      ['How does server content get into a client component?', 'As `children` or another prop.'],
      ['What does `server-only` do?', 'The build stops if the file is imported in the browser.'],
      ['What does `import type` add to the bundle?', 'Nothing. It disappears while building.']
    ],
    takeaways: [
      'A door, not a label.',
      'Imports make JS large, props make HTML large.',
      'Move the door to the smallest part.',
      'Hand server content through a slot.',
      'Props are public.'
    ],
    figures: [
      {
        id: 'door', viewBox: '0 0 360 200', title: 'What passes through the door?',
        desc: 'Article with use client: markdown, Comments, dates all go to the browser. LikeButton only: only itself.',
        caption: 'Red goes to the browser. On the right the door is at the smallest part.',
        svg: `${T(86, 14, 'door at Article', 'd-dim d-small d-mid')}${B(36, 22, 100, 36, 'f-red', 'Article')}${A('M66 58 L46 84')}${A('M106 58 L126 84')}<rect class="f-red" x="2" y="88" width="82" height="36" rx="8"/>${T(43, 110, 'markdown', 'd-text d-mid')}<rect class="f-red" x="90" y="88" width="84" height="36" rx="8"/>${T(132, 110, 'Comments', 'd-text d-mid')}${A('M132 124 V148')}${B(90, 152, 84, 36, 'f-red', 'dates')}${T(272, 14, 'door at the button', 'd-dim d-small d-mid')}${B(222, 22, 100, 36, 'f-green', 'Article')}${A('M240 58 L228 84')}${A('M304 58 L316 84')}<rect class="f-green" x="188" y="88" width="82" height="36" rx="8"/>${T(229, 110, 'markdown', 'd-text d-mid')}${B(278, 88, 78, 36, 'f-red', 'button')}${T(272, 152, 'green stays', 'd-dim d-small d-mid')}${T(272, 170, 'on the server', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'move', viewBox: '0 0 360 150', title: 'The line moves',
        desc: 'At page: 260 KB. At Article: 258. At Comments: 74. At LikeButton and Foldable: 3.',
        svg: frames([['page', 260, 'The line at the page: everything is sent. The most convenient and most expensive place.'], ['Article', 258, 'At the article: Markdown and dates still go along.'], ['Comments', 75, 'At the comments: the Markdown stays on the server, the package for dates does not.'], ['button and box', 3, 'Only at the parts that react. Three kilobytes, and everything works as before.']].map(([n, kb, t]) => [t, `${T(180, 30, 'use client at: ' + n, 'd-bold d-mid')}<rect class="f-grey" x="30" y="50" width="300" height="36" rx="6"/><rect class="${kb > 100 ? 'f-red' : kb > 10 ? 'f-yellow' : 'f-green'}" x="30" y="50" width="${Math.max(6, kb / 260 * 300)}" height="36" rx="6"/>${T(180, 118, kb + ' KB', 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Where does the door stand?',
        intro: 'Which files have the line? Everything they import goes along.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="wd" value="Article" checked> Article (Markdown, comments, dates)</label><label><input type="checkbox" class="wd" value="Comments"> Comments (dates)</label><label><input type="checkbox" class="wd" value="Like"> LikeButton</label><label><input type="checkbox" class="wd" value="Fold"> Foldable</label></div><div class="demo-stage"><b class="wd-o"></b></div><p class="demo-readout wd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), X = [...root.querySelectorAll('.wd')]; const KB = { Article: 3, markdown: 180, Comments: 4, dates: 70, Like: 1, Fold: 2 }, IM = { Article: ['markdown', 'Comments'], Comments: ['dates'] };
          function draw() { const f = new Set(X.filter(x => x.checked).map(x => x.value)); for (const n of f) (IM[n] ?? []).forEach(i => f.add(i)); const kb = [...f].reduce((s, n) => s + KB[n], 0); G.put($('.wd-o'), kb + ' KB to the browser'); G.put($('.wd-r'), f.has('markdown') ? 'The Markdown package goes along, although it only makes text.' : f.has('dates') ? 'The package for dates goes along.' : f.size ? 'Only what reacts.' : 'Nothing at all. But the button does not react either.'); }
          for (const x of X) x.addEventListener('change', draw); draw();
        },
        read: 'Tick only the last two: this is the finished page.'
      },
      {
        title: 'Allowed or not?',
        intro: 'A line in a file with "use client".',
        markup: `<div class="demo-stage"><code class="al-q"></code></div><div class="demo-controls"><button type="button" data-a="0">Fine</button><button type="button" data-a="1">Works, but expensive</button><button type="button" data-a="2">Dangerous</button><button type="button" data-a="3">Does not work</button><button type="button" class="al-n">Next</button></div><p class="demo-readout al-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Fine', 'Works, but expensive', 'Dangerous', 'Does not work']; const Q = [['{open && children}', 0, 'The content comes from the server, finished.'], ["import { markdown } from 'big-markdown'", 1, '180 KB for every visitor.'], ['function Box({ user })  // the whole row', 2, 'Everything in it is in the source code of the page.'], ["import { getArticle } from './data/article'", 3, 'server-only stops the build. That is intended.'], ['function Like({ likes })', 0, 'A number.'], ['export async function List() { await load() }', 3, 'Async components exist only on the server.']]; let at = 0;
          function draw() { G.put($('.al-q'), Q[at][0]); G.put($('.al-r'), 'Line ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.al-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.al-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The third one is the most important: it shows no error and no warning.'
      }
    ],
    prereqs: [['server-vs-client-components', 'what the two kinds can do'], ['react-lazy-code-splitting', 'how a bundle is divided'], ['hydration-mismatch-production', 'what the browser does with the HTML from the server']],
    related: ['server-vs-client-components', 'react-lazy-code-splitting', 'gssp-to-app-router', 'lighthouse-ci-pipeline', 'app-router-rendering'],
    staff: [
      'Treat a new `"use client"` like a new dependency: with a reason and a size in the review.',
      'Cut the data down where they are loaded, so that it does not matter where the boundary runs.',
      'In your own component library, put the line into single files and not into the entry file.',
      'If secrets stood in the payload, treat it as an incident: make them invalid and report it.'
    ],
    sources: [
      ['React Docs: \'use client\'', 'https://react.dev/reference/rsc/use-client'],
      ['Next.js Docs: Server and Client Components', 'https://nextjs.org/docs/app/getting-started/server-and-client-components'],
      ['Next.js Docs: The Server and Client Boundary', 'https://nextjs.org/docs/app/guides/server-and-client-boundary'],
      ['Next.js Docs: Package Bundling and the Bundle Analyzer', 'https://nextjs.org/docs/app/guides/package-bundling']
    ],
    portal: {
      good: ['`"use client"` marks a door in the module graph: the file and every import below it ship. Put it at the smallest part that reacts, and hand server content through `children`.', 'JavaScript grows through imports, HTML through props: they are serialised into the page and can be read by everybody. Return only the shown fields, guard data files with `server-only`, limit both sizes in the pipeline.'],
      code: { lang: 'jsx', tags: ['react', 'nextjs', 'server-components'], src: "// Foldable.jsx: the only code that ships\n'use client';\nexport function Foldable({ label, children }) {\n  const [open, setOpen] = useState(false);\n  return <section><button aria-expanded={open} onClick={() => setOpen(!open)}>{label}</button>{open && children}</section>;\n}\n// page.jsx: server, imports both, so Comments and its packages stay on the server\n<LikeButton likes={article.likes} />                          {/* a number, not the whole article */}\n<Foldable label=\"Comments\"><Comments id={id} /></Foldable>" }
    }
  });
})();
