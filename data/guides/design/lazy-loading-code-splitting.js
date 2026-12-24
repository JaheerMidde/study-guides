(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the button and panel on the left, the network on the right.
  const fr = (ms, button, panel, pv, plan, note, k = 'd-dim') => `${T(360, 22, ms, 'd-bold d-mid')}
    ${B(12, 40, 190, 40, button[0], [button[1], 'd-small'])}${B(12, 90, 190, 70, panel[0], ...panel.slice(1).map(s => [s, S]))}
    ${T(232, 66, 'preview chunk', 'd-small d-text')}${R(352, 52, 350, 20, 'f-grey')}${pv ? R(352, 52, pv, 20, 'f-blue') : ''}
    ${T(232, 116, 'plan chunk', 'd-small d-text')}${R(352, 102, 350, 20, 'f-grey')}${plan ? R(352, 102, plan, 20, 'f-orange') : ''}
    ${T(360, 192, note, k + ' d-mid')}`;

  registerGuide('lazy-loading-code-splitting', {
    schema: 2,
    id: 'lazy-loading-code-splitting', track: 'design', order: 10, level: 'Easy',
    title: 'Lazy loading and code splitting: what to defer, and how',
    concepts: ['performance', 'bundling', 'react', 'architecture'],
    verified: '2026-12-24',
    goal: 'A club of model railway builders has a planner on the web. Few people ever save a PDF, yet every visitor used to download the PDF library before laying any track. By the end of this guide you will know what to leave for later, how `import()` and a bundler make that happen, what must never be left for later, how to hide the wait, what to do when a late file is missing, and how to check with numbers that it helped.',
    question: ['Lazy loading and code splitting: what would you defer, and how?'],
    ask: [
      'What do **code splitting** and **lazy loading** mean, and why do they make a page faster?',
      'What would you load **later**, and what must load **at once**?',
      'What do you do while a part is on its way, and when it **never arrives**?',
      'How do you **measure** that the split was worth it?'
    ],
    plain: 'Do not make people wait for things they have not asked for. Which things are these, how do you fetch them later, and what can go wrong when you do?',
    expects: [
      'That you say what **deferred** code saves.',
      'That you split by **page** and by **action**.',
      'That you know a split can create a **chain of requests**.',
      'That you plan the **waiting state** and the **failure**.',
      'That you **measure** before and after.'
    ],
    words: [
      ['Bundle', 'The file, or files, that a build tool makes out of your many source files.'],
      ['Bundler', 'The build tool that does this, for example esbuild, Vite or webpack.'],
      ['Chunk', 'One of the output files of a build.'],
      ['Code splitting', 'Cutting the bundle into several chunks.'],
      ['Lazy loading', 'Fetching something only when it is needed, or nearly needed.'],
      ['Static import', '`import x from "./x.js"` at the top of a file. The module is loaded before your code runs.'],
      ['Dynamic import', '`import("./x.js")` inside your code. It returns a promise, and loads when that line runs.'],
      ['Parse', 'The browser reads the text of the code and checks it, before it can run it.'],
      ['Waterfall', 'Requests that wait for each other, one after the other, instead of starting together.'],
      ['Preload', 'Fetching a file early, because you will need it soon.'],
      ['Tree shaking', 'Leaving out code that nothing uses.'],
      ['LCP', 'Largest Contentful Paint: the moment when the largest picture or text block of the first screen is shown.'],
      ['Layout shift', 'Things on the screen jump because something new takes up room.'],
      ['Hashed name', 'A file name with letters made from the content, such as `chunk-LSCRGOES.js`. New content gives a new name.']
    ],
    prereqs: [['npm-bundlers', 'what a bundler does with your files'], ['async-js', 'promises and `await`, which `import()` uses'], ['performance-basics', 'how to measure what a visitor waits for']],
    analogy: {
      title: 'the tool boxes at the club evening',
      paras: [
        'Rosa builds model railways at a club that meets on Thursdays. Rosa could carry **everything** there each time: the track, the glue, the airbrush, the soldering iron and three folders of catalogues. That means arriving late and tired, although tonight the plan is only to lay track. So Rosa takes what is needed every time, and the airbrush stays in the cupboard until somebody paints.',
        'A web page is the same bag. The **track editor** is the track: it goes with everybody. The 3D preview, the parts catalogue and the PDF export are the airbrush. **Code splitting** packs them in separate boxes, and **lazy loading** fetches a box when somebody reaches for it. The price is a short wait, so a good planner fetches the box when the hand starts to move, and says when it cannot be found.'
      ]
    },
    figures: [
      {
        id: 'start', viewBox: '0 0 720 262', title: 'Before and after the split, to scale',
        desc: 'Bars drawn to scale. JavaScript at the start, compressed: 396 kB in one file against 1.3 kB when split. Time until the editor works: 2,960 milliseconds against 499. Time until the large photo is shown: 1,552 milliseconds against 952. All on a slowed connection and a slowed processor.',
        caption: 'The editor is ready **six times sooner**, and the photo is faster too, because it no longer shares the line with 396 kB of code.',
        svg: `${T(12, 22, 'JavaScript at the start (compressed)', 'd-bold')}${R(150, 34, 440, 20, 'f-red')}${T(12, 49, 'one file', S)}${T(598, 49, '396 kB', 'd-bad d-small')}${R(150, 58, 2, 20, 'f-green')}${T(12, 73, 'split', S)}${T(160, 73, '1.3 kB', 'd-good d-small')}
          ${T(12, 106, 'editor works after', 'd-bold')}${R(150, 118, 444, 20, 'f-red')}${T(12, 133, 'one file', S)}${T(602, 133, '2,960 ms', 'd-bad d-small')}${R(150, 142, 75, 20, 'f-green')}${T(12, 157, 'split', S)}${T(233, 157, '499 ms', 'd-good d-small')}
          ${T(12, 190, 'large photo shown after', 'd-bold')}${R(150, 202, 233, 20, 'f-red')}${T(12, 217, 'one file', S)}${T(391, 217, '1,552 ms', 'd-bad d-small')}${R(150, 226, 143, 20, 'f-green')}${T(12, 241, 'split', S)}${T(301, 241, '952 ms', 'd-good d-small')}`
      },
      {
        id: 'chunks', viewBox: '0 0 720 280', title: 'What the build produced',
        desc: 'The files of the split build, with bars drawn to scale by size before compression. At the start: main.js and two small shared chunks, together 2.2 kB. On demand: the 3D preview 549 kB, the PDF export 420 kB, the catalogue 0.6 kB. Libraries that the PDF library only asks for when certain functions are used: html2canvas 204 kB, canvg 170 kB, DOMPurify 35 kB.',
        caption: 'Green goes to **everybody**, blue waits for a **click**, and grey is fetched only if a certain function of the PDF library is used.',
        svg: `${[['main.js + 2 shared', '2.2 kB', 2, 'f-green'], ['3D preview', '549 kB', 360, 'f-blue'], ['PDF export', '420 kB', 275, 'f-blue'], ['parts catalogue', '0.6 kB', 2, 'f-blue'], ['html2canvas', '204 kB', 134, 'f-grey'], ['canvg', '170 kB', 112, 'f-grey'], ['DOMPurify', '35 kB', 23, 'f-grey']].map(([n, s, w, c], i) => `${T(12, 40 + i * 36, n, 'd-bold')}${R(200, 24 + i * 36, w, 22, c)}${T(208 + w, 40 + i * 36, s, S)}`).join('')}`
      },
      {
        id: 'fall', viewBox: '0 0 720 240', title: 'One click, three ways of waiting',
        desc: 'Three rows on one time scale, with the click at 0. Cold: the preview chunk loads from 0 to 846 milliseconds, then the plan chunk from 848 to 1,008, and the preview is drawn at 1,077. Both asked for at the click: they load side by side and the preview is drawn at 929. Preview fetched 300 milliseconds before the click: drawn at 779.',
        caption: 'The small orange file costs a **whole round trip** when it is discovered late, although it has only 222 bytes.',
        svg: `${L('M298 26 V210', ' d-dash')}${T(298, 18, 'click', 'd-dim d-mid')}
          ${T(12, 62, 'cold', 'd-bold')}${R(298, 40, 305, 16, 'f-blue')}${R(603, 58, 58, 16, 'f-orange')}${L('M686 36 V78')}${T(712, 96, 'drawn 1,077', 'd-bad d-small d-end')}
          ${T(12, 126, 'both at the click', 'd-bold')}${R(298, 104, 305, 16, 'f-blue')}${R(298, 122, 58, 16, 'f-orange')}${L('M632 100 V142')}${T(640, 127, '929', 'd-warn d-small')}
          ${T(12, 190, 'fetched on hover', 'd-bold')}${R(190, 168, 305, 16, 'f-blue')}${R(495, 186, 58, 16, 'f-orange')}${L('M578 164 V206')}${T(586, 191, '779', 'd-good d-small')}${T(190, 160, '300 ms early', S)}
          ${T(360, 230, 'preview chunk blue, plan chunk orange, the line is the finished drawing', 'd-faint d-small d-mid')}`
      },
      {
        id: 'screen', viewBox: '0 0 720 270', title: 'What goes first, and what may wait',
        desc: 'A sketch of the planner. At once: the large photo of the club layout, the toolbar and the drawing area of the track editor. Later: the 3D preview and the PDF export after a click, the parts catalogue after a click with its photos as they come near, and a map of the clubhouse far down the page.',
        caption: 'Everything the visitor **sees or uses first** is loaded at once. The rest waits for a sign of interest.',
        svg: `<rect class="f-none" x="12" y="14" width="330" height="244" rx="10"/>${B(24, 26, 306, 84, 'f-green', ['large photo of the layout', 'd-bold'], ['never lazy', S])}${B(24, 120, 306, 36, 'f-green', ['toolbar', 'd-small'])}${B(24, 166, 306, 80, 'f-green', ['track editor', 'd-bold'], ['used by everybody', S])}
          ${[['3D preview', 'on click'], ['PDF export', 'on click'], ['parts catalogue', 'on click, photos when near'], ['map of the clubhouse', 'when near, or on click']].map(([a, b], i) => `${B(420, 26 + i * 58, 288, 48, 'f-blue', [a, 'd-bold'], [b, S])}${A(`M346 ${50 + i * 58} H414`)}`).join('')}`
      },
      {
        id: 'room', viewBox: '0 0 720 240', title: 'Keep a place for what comes late',
        desc: 'Two pages side by side. Without reserved space, the text below the panel jumps down by 300 pixels when the preview arrives. With a panel that already has its height, the text stays where it is.',
        caption: 'The preview is late in both cases. Only on the left does it **push** what the visitor is reading.',
        svg: `${T(180, 22, 'no space kept', 'd-bad d-mid')}${T(540, 22, 'space kept by CSS', 'd-good d-mid')}
          ${B(30, 36, 140, 24, 'f-grey', ['button', S])}${B(30, 66, 140, 24, 'f-yellow', ['text', S])}${A('M180 78 H196')}${B(202, 36, 140, 24, 'f-grey', ['button', S])}${B(202, 66, 140, 112, 'f-blue', ['preview', S])}${B(202, 184, 140, 24, 'f-red', ['text jumped', S])}
          ${B(390, 36, 140, 24, 'f-grey', ['button', S])}<rect class="f-none d-dash" x="390" y="66" width="140" height="112" rx="8"/>${T(460, 127, 'empty box', 'd-faint d-small d-mid')}${B(390, 184, 140, 24, 'f-yellow', ['text', S])}${A('M540 122 H556', '-good')}${B(562, 36, 140, 24, 'f-grey', ['button', S])}${B(562, 66, 140, 112, 'f-blue', ['preview', S])}${B(562, 184, 140, 24, 'f-yellow', ['text stays', S])}
          ${T(360, 232, 'a test page with a 300 px box scored 0.06 on the left and 0 on the right', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'click', viewBox: '0 0 720 204', title: 'The first click on 3D preview',
      desc: 'Seven frames. The button is pressed, the preview chunk is requested, after 300 milliseconds a loading message appears, the preview chunk arrives and names another file, that plan chunk is requested and arrives, the code draws the preview, and finally the message says that it is ready and the focus moves to the panel.',
      svg: `<g class="step-frame" data-caption="Step 1: at 0 ms Rosa presses 3D preview. The button says that it is busy, and a second press does nothing.">${fr('0 ms', ['f-yellow', '3D preview (busy)'], ['f-none', 'empty panel', 'height already kept'], 0, 0, 'the click has arrived, the code has not')}</g>
        <g class="step-frame" data-caption="Step 2: the line with import() runs. The browser asks the server for the preview chunk, 549 kB before compression and 138 kB on the wire.">${fr('a few ms', ['f-yellow', '3D preview (busy)'], ['f-none', 'empty panel'], 70, 0, 'one request is on its way')}</g>
        <g class="step-frame" data-caption="Step 3: at 300 ms the preview is still not there, so the page says Loading the 3D preview. A quick load would never show this message.">${fr('300 ms', ['f-yellow', '3D preview (busy)'], ['f-none', 'empty panel', 'Loading the 3D preview…'], 124, 0, 'silence longer than this feels broken', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: at 846 ms the preview chunk has arrived. The browser reads its first lines and only now finds out that it needs the plan chunk too.">${fr('846 ms', ['f-yellow', '3D preview (busy)'], ['f-none', 'empty panel', 'Loading the 3D preview…'], 350, 0, 'a file discovered late: the waterfall', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: at 1,008 ms the plan chunk is here. It has only 222 bytes on the wire, but asking and answering still took about 160 ms.">${fr('1,008 ms', ['f-yellow', '3D preview (busy)'], ['f-none', 'empty panel', 'Loading the 3D preview…'], 350, 350, '222 bytes, one full round trip', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: all files are there. The browser runs them and the code draws the track in three dimensions inside the box that was kept free.">${fr('1,077 ms', ['f-grey', '3D preview'], ['f-blue', 'the 3D drawing', 'no jump below'], 350, 350, 'drawn', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the status line says The 3D preview is ready. The focus was still on the button, so it moves to the panel. A second visit to the preview needs no download.">${fr('then', ['f-grey', '3D preview'], ['f-green', 'the 3D drawing', 'has the focus'], 350, 350, 'announced, and the next click is instant', 'd-good')}</g>`
    }],
    bigPicture: [
      'JavaScript is expensive twice. First it has to **travel**, and then the browser has to **parse and run** it, on the same thread that answers clicks. Code that a visitor never uses costs both and gives nothing back.',
      'The planner of the club has four parts. The **track editor** is used by everybody. The **3D preview**, the **PDF export** and a **parts catalogue** with 120 photos are used less. At first all four arrived together.',
      { figure: 'start' },
      'These numbers come from a test copy built for this guide, measured in Chrome 159 with a delay of 150 ms for each request, 200,000 bytes a second and a processor slowed four times. Each value is the middle of five runs.'
    ],
    stepsIntro: ['The site is `trackplan.example`. It is written in plain JavaScript modules and built with esbuild 0.28.2, with `three` for the 3D preview and `jsPDF` for the export. No framework is needed.'],
    steps: [
      {
        title: 'measure what arrives before anything works',
        body: [
          'Do not begin with cutting. Begin by finding out what the first visit pays for. With the cache off and a slow connection, note the bytes of JavaScript, when the page can be used, and when the largest picture appears.',
          'The planner in one file sends 1,391 kB of JavaScript, 396 kB after compression. The browser unpacks it and works on all 1,391 kB.',
          'The **Coverage** panel of Chrome DevTools shows how much of each file has run. Reload with it recording, do nothing else, and read the column of unused bytes. In the planner 81.6% of the code had not run when the editor was ready. It does not say what to delete. It tells you where to **look**.',
          'Then separate the download from the work. With no network throttling, parsing and running the big file took about 50 ms, against 18 ms for the split one. On the slow line, most of the 2,960 ms was **waiting for bytes**.'
        ]
      },
      {
        title: 'write import() where a part begins',
        body: [
          'A **static** import stands at the top of a file and means: that module is here before this file runs.',
          'A **dynamic** import is a call that returns a promise of the module. Nothing is fetched until the line runs, and a bundler cuts there.',
          { table: { title: 'Two ways to say import', head: ['', 'Static', 'Dynamic'], rows: [['Written', '`import { show } from "./preview3d.js"`', '`await import("./preview3d.js")`'], ['Where', 'top of the file', 'anywhere, for example in a click handler'], ['When it loads', 'before the file runs', 'when the line runs'], ['Can it fail at run time?', 'the whole page fails to start', 'the promise rejects, and you can handle it']] } },
          'Where should the cuts go? The first good place is a **page** or route. A click on a link is a clear wish, and people accept a short wait there. The second good place is a **heavy feature behind an action**: a preview, an editor, a chart, an export. ',
          'A tiny button component is a bad place: it saves little and adds a request and a possible failure.'
        ]
      },
      {
        title: 'read what the bundler made',
        body: [
          'The same source was built twice: with static imports into one file, and with `import()` and `--splitting --format=esm`. `--metafile=meta.json` adds a report of every output file and what it imports.',
          { figure: 'chunks' },
          'A name such as `chunk-LSCRGOES.js` contains a **hash** of the content, so the browser may keep the file for a year. New code gets a new name.',
          'Look at what you did not ask for. The geometry of the track is used by the editor and by the preview, so the bundler made a **shared chunk** of it, 412 bytes long. Another shared chunk of 300 bytes holds the measurements of the drawing, used by the preview and the export. And `jsPDF` itself calls `import()` for three further libraries, which become three chunks that are fetched only if you use the functions that need them. The one-file build folds all three in: about 120 kB compressed that nobody had asked for.',
          'Splitting has a partner called **tree shaking**: the bundler leaves out exports that nothing imports. It works on static `import` and `export`, where the names can be seen. A test with `three` shows it. A file that uses one class, `Vector3`, built to 254 kB. A file that picks the class by a name known only at run time built to 761 kB, because the bundler must keep everything. So write names out. The preview needs the renderer and stays at 549 kB.',
          { callout: { kind: 'version', paras: ['The esbuild documentation says that its code splitting is **still a work in progress**, works only with the `esm` format and has a known issue with the order of imports across chunks. Vite (which uses Rolldown from version 8) and webpack make the same kinds of chunks, with their own names and settings. Check the report of the tool you use.'] } }
        ]
      },
      {
        title: 'decide what must not wait',
        body: [
          { figure: 'screen' },
          'The editor, its styles and the large photo of the club layout are loaded **at once**. If you make the first page lazy as well, the browser first loads `main.js`, runs it, and only then learns which file it really needs.',
          'The large photo is the **LCP element** of this page. Never give it `loading="lazy"`. The browser then waits until it has worked out the layout before it asks for the photo. On the test copy, with a style sheet on the page, the photo was requested after 503 ms instead of 165 ms, and the largest paint moved from 1,124 ms to 1,264 ms.',
          '`fetchpriority="high"` does the opposite. On this small page it made no clear difference.',
          'Also keep the menu and the error reporter at once. A lazy reporter misses the errors of the start.'
        ]
      },
      {
        title: 'break the waterfall',
        body: [
          'Splitting can turn one wait into several. The browser learns about a file only when it reads the file that imports it.',
          { stepper: 'click' },
          { figure: 'fall' },
          'The same thing happens at the start: `main.js` imports the two shared chunks, so they are requested only after `main.js` has arrived. The repair is to name them in the HTML with `<link rel="modulepreload">`. Then the browser fetches and prepares them beside `main.js`. On the test copy the editor was ready after **348 ms instead of 499 ms**. `modulepreload` does not run the module; it only has it ready. Vite adds such links by itself and also fetches the shared files of a dynamic import together with it.',
          'For a part behind a button, start early. When the pointer reaches the button, or the focus lands on it, call the same `import()`. A head start of 300 ms took the click from 1,077 ms to 779 ms.',
          'When the page is quiet, you can fetch what most people will want next. The planner does this for the 3D preview, and the click then took **69 ms**. `requestIdleCallback` finds such a quiet moment, but Safari does not have it, so keep a timer as a second way. Be sparing, or you pay for everything after all. Skip it when `navigator.connection.saveData` is set.',
          'Data can queue as well as code. If the preview first imports its chunk and then asks for the list of models, the two waits add up. Start both at once with `Promise.all`. In the test this saved one round trip: 1,044 ms against 1,197 ms.'
        ]
      },
      {
        title: 'make the wait and the failure visible',
        body: [
          'While a part is on its way, show **at once** that the click was noticed, add a message after about 300 ms, and announce the arrival in a `role="status"` line that is already in the page.',
          'Move the **focus** to the new panel only if Rosa is still at the button. After going on to draw, leave it where it is.',
          'Keep the **space**. Give the panel its height in CSS from the start.',
          { figure: 'room' },
          'Do not rely on the rule that shifts shortly after a click are not counted. It covers only **500 ms**. A part that arrives after 900 ms is charged like any late content.',
          'Now the failure. `import()` rejects with a `TypeError` such as `Failed to fetch dynamically imported module`. The network may have dropped, or a **release** has deleted the old files while the tab of Rosa stayed open.',
          'For the first case, let the person try again. In Chrome 159 a second `import()` of the same file asked the server again and worked. Vite says that older browsers remember the failure and need a reload. For the second case no retry can work. Compare a small `version.json` with the version of the open page, and if they differ, **offer** a reload, after saving the plan. A button cannot loop.',
          { callout: { kind: 'warn', paras: ['The better half of the answer is on the server. **Keep old hashed files** for some days after a release, serve them with a long `Cache-Control`, and serve the HTML with `no-cache`, so that a reload really gets the new names.'] } }
        ]
      },
      {
        title: 'let pictures, frames and distant content wait',
        body: [
          'For pictures and frames the browser has lazy loading built in: `loading="lazy"`. It works on `<img>` and `<iframe>`, not on CSS backgrounds, and is in all major browsers. It does not wait until the picture is visible. It fetches some distance **ahead**, and how far depends on the connection.',
          'A test page had pictures every 500 px in a window 800 px high. On a fast connection Chrome fetched the first **5**, on an emulated 3G connection **7**, and on an emulated 2G connection **14**. web.dev gives 1,250 px for fast connections and 2,500 px for 3G or slower, which fits the first two. These distances belong to Chrome and may change.',
          'Always write `width` and `height`. They let the browser keep the right space. Without them every waiting picture is 0 px high, so they all seem to be near the top: the same test fetched all **60**.',
          'A video player or map is a whole program in a frame. Near the top of a page, show a still picture with a real button, and create the frame on the click. Say on the button what will happen, and move the focus to the frame afterwards.',
          '`content-visibility: auto` is something else. The content is already downloaded and in the page, but the browser skips the layout and painting of parts that are far away. Give them a `contain-intrinsic-size`, or the scroll bar jumps. It has been in all major browsers since September 2025.',
          'And do not cut too finely. The catalogue code of the planner is a chunk of 570 bytes. It costs a round trip like a large one. If almost everybody opened it, it would belong in the main file.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Frameworks do the same with other words' },
      { table: { title: 'Deferring code in common tools', head: ['Tool', 'How you ask', 'What you get'], rows: [['Plain JavaScript', '`import()`', 'a promise, you build the waiting state'], ['React', '`lazy` with `<Suspense>`', 'fallback from Suspense, errors go to an error boundary'], ['Next.js', 'routes are split by itself, `next/dynamic` for parts', 'a `loading` option or `loading.js`'], ['Vue', '`defineAsyncComponent`, lazy routes', 'loading and error components'], ['Angular', '`loadComponent` in routes, `@defer` in templates', 'blocks for waiting and error']] } },
      'The guide on route splitting with `React.lazy` covers the React side: transitions, preloading links and one automatic reload.',
      { h3: 'Keep it that way: a budget' },
      'A split decays. Somebody adds a static import of the PDF code to show one helper, and 256 kB are back at the start without any error. So write a **budget**, for example "JavaScript for the first view under 100 kB compressed", and let the build fail when it is broken. When it does, read the bundle report: `--analyze` in esbuild, or a visualiser plug-in elsewhere. Then confirm in the field with LCP and INP.'
    ],
    staffIntro: 'A staff-level answer adds four points: choose cuts from how people really use the app, treat releases as part of the design, think about who owns the budget, and know when not to split.',
    staffPoints: [
      { title: 'Cut along behaviour, not along folders', body: [
        'The useful question is what share of visits uses a part, and how soon. The export is used by very few, so it waits for a click. The preview is used by many after some minutes, so it is split **and** fetched in a quiet moment. What everybody uses at once is not split.',
        'Count button presses before you decide.'
      ] },
      { title: 'A split makes releases part of the frontend', body: [
        'With many chunks, an old tab fetches pieces later from a server that has moved on. The team has to decide how long old files stay.',
        { callout: { kind: 'staff', paras: ['Count failed imports as their own metric, with the release of the open page. A rise just after a deploy says that old files were removed. A low steady rate is ordinary network trouble.'] } }
      ] },
      { title: 'Give the budget an owner and a gate', body: [
        'Put the limit in the build pipeline, show the change in size in each review, and name who may raise the limit. Raising it should be a written decision.'
      ] },
      { title: 'Know when to leave it alone', body: [
        'An internal tool with 80 kB of code on a fast network gains little from twelve chunks and pays for each in complexity. I would make the two or three cuts that pay, and stop.',
        'Often **removing** a heavy library beats splitting it.'
      ] }
    ],
    walks: [
      { label: 'main.js: what arrives at once, and what on a click', lang: 'js',
        code: `// main.js: the editor is here at once, three parts arrive when asked
import { layout, startEditor } from './editor.js';
import { openPart } from './open-part.js';

startEditor(document.querySelector('#plan'), document.querySelector('#sum'));

const panel = document.querySelector('#panel');
const status = document.querySelector('#status');
const part = (id, name, load, run) =>
  openPart({ button: document.querySelector(id), panel, status, name, load, run });

part('#open-3d', '3D preview', () => import('./preview3d.js'), m => m.show(layout, panel));
part('#open-parts', 'parts catalogue', () => import('./catalogue.js'), m => m.show(panel));
part('#save-pdf', 'PDF export', () => import('./pdf.js'), m => m.save(layout));`,
        notes: [
          'The two static imports at the top are needed by everybody.',
          'Each `load` is a function that **would** import. Nothing is fetched while these lines run. The path is written out, so that the bundler can see it.',
          'The page needs two elements from the start: `<p id="status" role="status"></p>` and `<section id="panel" tabindex="-1" aria-label="Panel"></section>` with its height set in CSS. `tabindex="-1"` lets the script put the focus there.'
        ] },
      { label: 'open-part.js and version.js: waiting, ready and missing', lang: 'js',
        code: `// open-part.js: one click handler with waiting, success and failure
import { newerVersionExists } from './version.js';

export function openPart({ button, panel, status, name, load, run }) {
  button.addEventListener('click', async () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    button.setAttribute('aria-disabled', 'true');
    const slow = setTimeout(() => { status.textContent = \`Loading the \${name}…\`; }, 300);
    try {
      await run(await load());
      status.textContent = \`The \${name} is ready.\`;
      // move the focus only if the person is still waiting at the button
      if (document.activeElement === button) panel.focus();
    } catch (error) {
      console.error(error);
      if (await newerVersionExists()) offerReload(status);
      else status.textContent = \`The \${name} did not load. Check the connection and press the button again.\`;
    } finally {
      clearTimeout(slow);
      button.removeAttribute('aria-disabled');
    }
  });
}

function offerReload(status) {
  const reload = document.createElement('button');
  reload.type = 'button';
  reload.textContent = 'Reload now';
  reload.onclick = () => location.reload();
  status.replaceChildren('A new version of the planner is out. Your plan is saved. ', reload);
}

// version.js: has there been a release since this page was opened?
export async function newerVersionExists(mine = document.documentElement.dataset.version) {
  try {
    const response = await fetch('/version.json', { cache: 'no-store' });
    if (!response.ok) return false;
    return (await response.json()).version !== mine;
  } catch {
    return false; // offline is not a new version
  }
}`,
        notes: [
          '`aria-disabled` and the first line stop a second press. A real `disabled` would drop the keyboard focus in Chrome.',
          'The loading message is set on a timer. A quick load clears the timer and shows nothing, so there is no flash.',
          'The build writes the same version into `version.json` and into `<html data-version="…">`. The sentence "Your plan is saved" must be true: the editor has to store the plan, for example in `localStorage`, on each change.',
          'In Chrome, a lost chunk showed the retry message, a changed version the reload button.'
        ] },
      { label: 'warm.js and preload-tags.mjs: fetching a little early', lang: 'js',
        code: `// warm.js: fetch a part a little before it is needed
const spare = () => !navigator.connection?.saveData;

export function warmOnIntent(button, load) {
  const go = () => { if (spare()) load().catch(() => {}); };
  button.addEventListener('pointerenter', go);
  button.addEventListener('focus', go);
}

export function warmWhenQuiet(load) {
  const go = () => { if (spare()) load().catch(() => {}); };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 5000 });
  else setTimeout(go, 2000); // Safari has no requestIdleCallback
}

// preload-tags.mjs: run after the build, writes the tags for the HTML
import { readFileSync } from 'node:fs';

const { outputs } = JSON.parse(readFileSync('meta.json', 'utf8'));

function withStaticImports(file, found = new Set()) {
  if (found.has(file)) return found;
  found.add(file);
  for (const i of outputs[file].imports)
    if (i.kind === 'import-statement') withStaticImports(i.path, found);
  return found;
}

for (const file of withStaticImports('dist-split/main.js'))
  if (file !== 'dist-split/main.js')
    console.log(\`<link rel="modulepreload" href="/\${file}">\`);`,
        notes: [
          'A failure while warming stays silent. The click will try again and report it.',
          'For the preview the planner calls both: `warmOnIntent` for the person who goes straight to the button, and `warmWhenQuiet` for everybody else. The export gets only the first.',
          'The script follows only static links, or the split would be undone.',
          'On the test build it prints two tags, for the two shared chunks of the start. The names change with the content, so never type them by hand.'
        ] },
      { label: 'catalogue.js: 120 cards whose photos wait', lang: 'js',
        code: `// catalogue.js: 120 cards whose photos wait until they are near
const parts = Array.from({ length: 120 }, (_, i) => ({
  name: \`Track part \${i + 1}\`, photo: \`photos/\${i + 1}.png\`
}));

export function show(panel) {
  const list = document.createElement('ul');
  for (const part of parts) {
    const item = document.createElement('li');
    const photo = document.createElement('img');
    photo.loading = 'lazy';  // set this before src
    photo.width = 320;       // the space is reserved
    photo.height = 240;      // before the file arrives
    photo.alt = '';
    photo.src = part.photo;
    item.append(photo, part.name);
    list.append(item);
  }
  panel.replaceChildren(list);
}`,
        notes: [
          'This module is lazy twice: the code arrives when somebody opens the catalogue, and each photo when the visitor scrolls towards it.',
          '`loading` is set **before** `src`. Setting `src` first may start the download at once.',
          '`alt` is empty because the name of the part stands right beside the picture.',
          'With thousands of cards you would need pages or a virtual list.'
        ] }
    ],
    demos: [
      {
        title: 'Decide what the first visit pays for',
        intro: 'Tick what should be in the first file. Sizes are compressed, from the test build. The time is only calculated, from 200,000 bytes a second plus one delay of 150 ms.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="lz-p3d"> 3D preview at the start</label><label><input type="checkbox" class="lz-pdf"> PDF export at the start</label><label><input type="checkbox" class="lz-cat"> catalogue at the start</label></div>
          <div class="demo-stage"><p class="lz-first"></p><ul class="lz-later"></ul></div><p class="demo-readout lz-read" aria-live="polite"></p>`,
        css: '.lz-later{margin:0;padding-left:1.2em}.lz-first{font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const parts = [['lz-p3d', '3D preview', 138187, 138187], ['lz-pdf', 'PDF export', 256400, 136593], ['lz-cat', 'parts catalogue', 373, 373]];
          const kb = n => n < 10000 ? (n / 1000).toFixed(1) + ' kB' : Math.round(n / 1000) + ' kB';
          const secs = n => (n / 200000 + 0.15).toFixed(2) + ' s';
          function draw() {
            let first = 1260; const later = [];
            for (const [cls, name, inside, alone] of parts) {
              if ($('.' + cls).checked) first += inside; else later.push(name + ': ' + kb(alone) + ' at the first click, about ' + secs(alone));
            }
            G.put($('.lz-first'), 'At the start: ' + kb(first) + ', about ' + secs(first) + ' of download');
            G.put($('.lz-later'), later.map(t => G.el('li', {}, t)));
            G.put($('.lz-read'), later.length === 3 ? 'Everybody gets only the editor. Each other part costs a short wait when it is first opened.' : later.length === 0 ? 'No part waits at a click, and every visitor pays for all of them first.' : later.length + ' part' + (later.length === 1 ? ' waits' : 's wait') + ' for a click.');
          }
          root.querySelectorAll('input').forEach(i => i.addEventListener('change', draw));
          draw();
        },
        read: 'The PDF export weighs 256 kB when it is in the first file and 137 kB when it is split, because the one-file build also folds in the three extra libraries. Ticking the catalogue changes almost nothing.'
      },
      {
        title: 'The button, the wait and the missing file',
        intro: 'An imitation of open-part.js. Choose the delay and the outcome, then press the button.',
        markup: `<div class="demo-controls"><label>Time to arrive <select class="lp-time"><option value="100">100 ms</option><option value="1500">1,500 ms</option></select></label><label>Outcome <select class="lp-out"><option value="ok">the file arrives</option><option value="lost">the connection drops</option><option value="new">old file deleted by a release</option></select></label></div>
          <div class="demo-controls"><button type="button" class="lp-open">3D preview</button><button type="button" class="lp-else">Keep drawing</button></div>
          <div class="demo-stage"><p class="lp-status" role="status"></p><button type="button" class="lp-reload" hidden>Reload now</button><div class="lp-panel" tabindex="-1" aria-label="Panel"></div></div><p class="demo-readout lp-read" aria-live="polite"></p>`,
        css: '.lp-panel{height:5em;border:2px dashed #64748b;border-radius:8px;display:grid;place-items:center;text-align:center;padding-top:1.5em}.lp-panel.is-on{border-style:solid;border-color:#38bdf8}:root[data-theme="light"] .lp-panel.is-on{border-color:#0369a1}',
        js(root, G) {
          const $ = s => root.querySelector(s), open = $('.lp-open'), panel = $('.lp-panel'), status = $('.lp-status');
          let timers = [];
          function reset() {
            timers.forEach(clearTimeout); timers = []; open.removeAttribute('aria-disabled'); $('.lp-reload').hidden = true;
            panel.classList.remove('is-on'); G.put(panel); G.put(status);
          }
          open.addEventListener('click', () => {
            if (open.getAttribute('aria-disabled') === 'true') return;
            reset(); open.setAttribute('aria-disabled', 'true'); open.focus();
            const ms = Number($('.lp-time').value), out = $('.lp-out').value;
            G.put($('.lp-read'), 'The button is busy.');
            if (ms > 300) timers.push(setTimeout(() => { G.put(status, 'Loading the 3D preview…'); }, 300));
            timers.push(setTimeout(() => {
              timers.forEach(clearTimeout); open.removeAttribute('aria-disabled');
              if (out === 'ok') {
                const waiting = document.activeElement === open;
                panel.classList.add('is-on'); G.put(panel, 'the 3D drawing'); G.put(status, 'The 3D preview is ready.');
                if (waiting) panel.focus();
                G.put($('.lp-read'), (ms > 300 ? 'A loading message was shown.' : 'Too quick for a loading message.') + (waiting ? ' The focus moved to the panel.' : ' The focus stayed where you put it.'));
              } else if (out === 'lost') {
                G.put(status, 'The 3D preview did not load. Check the connection and press the button again.');
                G.put($('.lp-read'), 'Same version on the server, so a retry can work.');
              } else {
                G.put(status, 'A new version of the planner is out. Your plan is saved.'); $('.lp-reload').hidden = false;
                G.put($('.lp-read'), 'No retry can bring the old file back. The page offers a reload and does not force it.');
              }
            }, ms));
          });
          $('.lp-else').addEventListener('click', e => { e.currentTarget.focus(); });
          $('.lp-reload').addEventListener('click', () => { reset(); G.put($('.lp-read'), 'The page was imitated as reloaded: it now has the new file names.'); });
          G.put($('.lp-read'), 'Press 3D preview.');
        },
        read: 'With 1,500 ms press "Keep drawing" while you wait: the focus is then not taken away from you. The panel has the same height before and after the drawing arrives, which is the reserved space of the guide.'
      }
    ],
    mistakes: [
      { wrong: 'Split every component, more chunks are always faster.', right: 'Each chunk is a request with a waiting state and a way to fail. Cut at pages and at heavy, rarely used features.' },
      { wrong: 'Add `loading="lazy"` to all images, it costs nothing.', right: 'Not to the large picture of the first screen. There it delays the request and the largest paint.' },
      { wrong: 'The route chunk arrived, so the part is ready.', right: 'Its static imports may still be missing. Watch the network for files that start only after another has ended, and preload them.' },
      { wrong: 'A lazy part that fails is rare, the console will show it.', right: 'Catch the rejected `import()`, tell the visitor, and handle releases. An unhandled failure looks like a dead button.' },
      { wrong: 'A spinner is enough.', right: 'Keep the space, wait a moment before showing a message, announce the result, and move the focus only if the person is still waiting.' },
      { wrong: 'The bundle report shows a small main file, so we are done.', right: 'Measure the visit: time until usable, LCP and the wait at each click.' },
      { wrong: 'Preload everything when idle, then nobody waits.', right: 'Then everybody pays for everything again. Fetch what is likely, and nothing when the visitor saves data.' }
    ],
    say: [
      'I start by measuring: bytes of JavaScript on the first visit, the time until the page is usable, the LCP, and in the Coverage panel how much code has not run. That tells me where a cut can pay.',
      'Then I split with dynamic import, first by route and then at heavy features behind a click. I keep the first screen in the main file, and I never lazy load the LCP image.',
      'I plan for the new problems: modulepreload for shared chunks, preloading on hover, focus or idle time, a busy and a loading state with reserved space, and handling a failed import. After a release old chunks may be gone, so the server keeps them for a while and the page offers a reload.',
      'For media below the fold I use lazy loading with sizes, and a click for heavy embeds. A size budget in the build keeps the gain.'
    ],
    follow: [
      ['Is code splitting still needed with HTTP/2 and HTTP/3?', 'Yes. Several chunks become cheaper, but unused code still travels, is parsed and runs, and a file discovered late is still requested late.'],
      ['How do you choose what to preload?', 'From what people do next. If most open the preview, I fetch it in a quiet moment. If few export, I fetch on hover or focus, and on a phone in quiet moments. A wrong guess wastes bytes, so I respect data saving.'],
      ['What is the difference between preload, prefetch and modulepreload?', '`preload` says that this page needs the file soon, so fetch it with high importance. `prefetch` is a low-priority hint for later. `modulepreload` is like preload for JavaScript modules: it also prepares the module, without running it.'],
      ['Does tree shaking replace code splitting?', 'No. Tree shaking removes code that **nobody** imports. Splitting moves code that **somebody** will need to a later moment. I want both, and I check the report.'],
    ],
    quiz: [
      ['A file begins with `import { save } from "./pdf.js"` and calls `save` only in a click handler. Is the PDF code deferred?', 'No. A static import is loaded before the file runs. Write `await import("./pdf.js")` inside the handler.'],
      ['The large photo at the top has `loading="lazy"`. What happens?', 'The browser asks for it only after layout, so it appears later. Remove the attribute.'],
      ['60 lazy images have no `width` and `height`. Why are all of them fetched?', 'Before loading, each is 0 px high, so all lie near the top.'],
      ['A click loads chunk A in 800 ms, and A imports chunk B of 200 bytes. Why does B cost more than a moment?', 'B is discovered only when A has been read, so it needs a round trip of its own. Ask for both at once with modulepreload.'],
      ['After a release, some people get `Failed to fetch dynamically imported module`. What is the likely reason and the repair?', 'Their open page asks for old file names that the server has deleted. Keep old files for some days, and offer a reload when the version has changed.'],
      ['The export takes 100 ms to load. Should a spinner flash up?', 'No. Show a message only when the wait is longer than about 300 ms. A flash is more disturbing than a short pause.'],
      ['Coverage shows 80% of your code unused at the start. Can you delete it?', 'No, not from that alone. It may be needed after a click. It shows what to look at: split what is used later, and remove what is never used.']
    ],
    takeaways: [
      'Code that is not needed yet should not be downloaded, parsed or run yet.',
      '`import()` defers a module and tells the bundler where to cut.',
      'Split by route first, then at heavy features behind a click.',
      'Keep the first screen and the LCP picture eager.',
      'Break request chains with modulepreload, and fetch early.',
      'Every lazy part needs reserved space, a waiting state, an announcement and a failure path.',
      'Keep old chunks on the server after a release.',
      'Give lazy images `width` and `height`.',
      'Measure the visit before and after, and hold the gain with a size budget.'
    ],
    related: ['react-lazy-code-splitting', 'lcp-38s-nextjs-pdp', 'critical-rendering-path', 'vite-dev-vs-prod', 'tame-third-party-scripts'],
    staff: [
      'Choose cuts from how many visits use a part and how soon.',
      'Treat keeping old chunks as part of every release.',
      'Count failed imports, with the release of the open page.',
      'Enforce a size budget in the build, and remove code before you split it.'
    ],
    sources: [
      ['esbuild: API, code splitting', 'https://esbuild.github.io/api/#splitting'],
      ['Vite: building for production, load error handling', 'https://vite.dev/guide/build'],
      ['Vite: features, build optimisations', 'https://vite.dev/guide/features'],
      ['MDN: import()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import'],
      ['MDN: rel=modulepreload', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/modulepreload'],
      ['web.dev: browser-level image lazy loading', 'https://web.dev/articles/browser-level-image-lazy-loading'],
      ['web.dev: the effect of lazy loading on LCP', 'https://web.dev/articles/lcp-lazy-loading'],
      ['web.dev: optimise Cumulative Layout Shift', 'https://web.dev/articles/optimize-cls'],
      ['web.dev: content-visibility', 'https://web.dev/articles/content-visibility'],
      ['Chrome DevTools: the Coverage panel', 'https://developer.chrome.com/docs/devtools/coverage'],
      ['webstatus.dev: lazy-loading images and iframes', 'https://webstatus.dev/features/loading-lazy']
    ],
    portal: {
      good: [
        'Defer what is not needed now: split with `import()` by route and at heavy features, keep the first screen and the LCP picture eager, and lazy load media below the fold with sizes.',
        'Plan the side effects: preload to avoid waterfalls, reserve space, handle a failed import and releases, and prove the gain with measurements and a budget.'
      ],
      code: { lang: 'js', tags: ['performance', 'bundling'], src: "button.addEventListener('click', async () => {\n  const { save } = await import('./pdf.js'); // its own chunk\n  save(layout);\n});" }
    }
  });
})();
