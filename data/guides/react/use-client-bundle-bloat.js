(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', F = 'd-mono d-small';
  // One stepper frame: the files of the page as a tree, and two meters. Orange files travel to the browser.
  const KIDS = [['row-counter', 10], ['instructions', 152], ['yarn-list', 294], ['size-chart', 436], ['comments', 578]];
  const fr = (hot, js, html, note, k = 'd-dim', counter = true) => {
    const c = n => hot.includes(n) ? 'f-orange' : 'f-grey';
    return `${B(294, 8, 132, 32, 'f-grey', ['page.jsx', F])}${L('M360 40 V54')}${B(283, 54, 154, 32, c('view'), ['pattern-view.jsx', F])}
      ${L(`M360 86 V98 M${counter ? 76 : 218} 98 H644`)}${KIDS.filter(([n]) => counter || n !== 'row-counter').map(([n, x]) => `${L(`M${x + 66} 98 V110`)}${B(x, 110, 132, 32, c(n), [n + '.jsx', F])}`).join('')}
      ${L('M218 142 V160')}${B(152, 160, 132, 46, c('libs'), ['marked,', F], ['sanitize-html', F])}${L('M360 142 V160')}${B(294, 160, 132, 46, c('yarns'), ['yarns.json', F], ['9,600 yarns', S])}
      ${B(10, 12, 120, 62, js[1], ['JavaScript', S], [js[0], 'd-bold'])}${B(590, 12, 120, 62, html[1], ['HTML', S], [html[0], 'd-bold'])}${T(360, 236, note, k + ' d-mid')}`;
  };

  registerGuide('use-client-bundle-bloat', {
    schema: 2,
    id: 'use-client-bundle-bloat', track: 'react', order: 33, level: 'Hard',
    title: 'A misplaced "use client" tripled the JS bundle and doubled the HTML size',
    concepts: ['react', 'nextjs', 'server-components', 'bundle-size', 'performance'],
    verified: '2026-12-24',
    goal: 'A page with a knitting pattern needs one small button that counts rows. Somebody writes `"use client"` at the top of the wrong file, the button works, and the page now loads 411 kB of JavaScript instead of 137. Its HTML grows from 44 to 93 kB and contains things that nobody should ever see. By the end of this guide you will know what this one line really marks, how code and data cross the boundary, how to find the wrong place with the analyser of Next.js, and how to repair it and keep it repaired.',
    question: ['A misplaced "use client" tripled the JS bundle and doubled the HTML size.'],
    ask: [
      'What exactly does **`"use client"`** mark: a component, a file, or more?',
      'Why did the **JavaScript** triple, and why did the **HTML** grow as well?',
      'How do you find the line that caused it, and **where should it stand** instead?',
      'How can a client component contain **server components**, and how do you stop this from happening again?'
    ],
    plain: 'One line of text can decide whether a piece of your page stays on the server or is sent to every visitor, together with everything it needs. How do you find out what is being sent, and how do you send only what is needed?',
    expects: [
      'That you know that the boundary follows the **imports**, and not the picture on the screen.',
      'That you separate the two costs: **code** through imports, **data** through props.',
      'That you can move the boundary to the **leaves** and pass server components as **`children`**.',
      'That you see the **security side**: whatever is a prop can be read by everybody.',
      'That you **measure** before and after, and set a limit in the pipeline.'
    ],
    words: [
      ['Server Component', 'A component that runs only on the server. Its result is sent, its code is not. In the App Router this is the default.'],
      ['Client Component', 'A component whose code is also sent to the browser. It is needed for clicks and state.'],
      ['`"use client"`', 'A line at the very top of a file. It says: from here on, the code belongs to the browser too.'],
      ['Boundary', 'The place where the server part passes over to the client part.'],
      ['Module', 'A JavaScript file. Files import other files, and so they form a graph.'],
      ['Bundle', 'The JavaScript files that the build tool makes for the browser.'],
      ['Hydration', 'React goes through the HTML from the server in the browser and connects the clicks.'],
      ['Props', 'The values that one component passes to another.'],
      ['Serialise', 'To turn values into text, so that they can travel over the network.'],
      ['RSC payload', 'A description of the page as text, made by the server. React in the browser reads it.'],
      ['Leaf', 'A component at the very end of a branch, for example a button.'],
      ['Slot', 'An empty place in a component, into which another component puts something. Usually `children`.'],
      ['`server-only`', 'A package that makes the build fail if a file reaches the browser by mistake.'],
      ['Budget', 'A limit for the size of a page. Above it the pipeline turns red.']
    ],
    prereqs: [['server-vs-client-components', 'what the two kinds of component can do'], ['react-lazy-code-splitting', 'how a bundle is cut into pieces'], ['hydration-mismatch-production', 'what the browser does with the HTML from the server']],
    analogy: {
      title: 'the finished jumper and the wool',
      paras: [
        'You order a jumper. The workshop knits it and sends you the **finished jumper**. The parcel is small. The needles, the machine and the wool store stay in the workshop. This is a Server Component. Now you would like one button that you can sew on yourself. So the workshop adds the button, a needle and some thread. This is a small Client Component.',
        'One day a new assistant sticks the label "customer does it" on the box, and not on the little bag with the button. From now on you receive the finished jumper, **and in addition** the knitting machine, the complete wool store, and the file card with your address and those of all other customers. After all, you could need it for knitting it again. Nobody did anything bad. The label was stuck on the wrong thing. The repair is not to forbid labels, but to stick them on **the smallest thing** that the customer really does.'
      ]
    },
    figures: [
      {
        id: 'bill', viewBox: '0 0 720 250', title: 'What one line cost',
        desc: 'Bars for two sizes. JavaScript, compressed: 137 kilobytes before the change, 411 after it. The additional part consists of 101 kilobytes for instructions.jsx with its two libraries and 173 for yarn-list.jsx with the catalogue. All bars have the same scale. HTML, uncompressed: 44 kilobytes before, 93 after.',
        caption: 'Measured in a rebuilt example, all bars in the same scale. Apart from the button, the page looks **exactly the same**.',
        svg: `${T(12, 24, 'JavaScript, compressed', 'd-bold')}${T(12, 60, 'before', 'd-dim')}${B(86, 34, 184, 40, 'f-green', ['React, Next.js', 'd-small'])}${T(280, 60, '137 kB', 'd-good')}
          ${T(12, 110, 'after', 'd-dim')}${B(86, 84, 184, 40, 'f-grey', ['React, Next.js', 'd-small'], ['137 kB', S])}${B(270, 84, 136, 40, 'f-orange', ['instructions.jsx', 'd-small'], ['101 kB', S])}${B(406, 84, 232, 40, 'f-red', ['yarn-list.jsx', 'd-small'], ['173 kB', S])}${T(650, 110, '411 kB', 'd-bad')}
          ${L('M12 142 H708', ' d-dash')}
          ${T(12, 168, 'HTML, uncompressed', 'd-bold')}${T(12, 198, 'before', 'd-dim')}${B(86, 178, 59, 30, 'f-green')}${T(155, 198, '44 kB', 'd-good')}${T(12, 236, 'after', 'd-dim')}${B(86, 216, 125, 30, 'f-red')}${T(221, 236, '93 kB', 'd-bad')}`
      },
      {
        id: 'ways', viewBox: '0 0 720 250', title: 'Two ways across the boundary',
        desc: 'On the left the server, on the right the browser, and between them the boundary. Upper way: code crosses through imports. Everything that a file with use client imports is sent. Lower way: data cross through props. They are turned into text and written into the page. A database query and a secret stay on the left.',
        caption: '**Imports** decide how much JavaScript is sent. **Props** decide how much data is sent.',
        svg: `${B(10, 34, 270, 206, 'f-grey')}${T(145, 24, 'server', 'd-title d-mid')}${B(440, 34, 270, 206, 'f-grey')}${T(575, 24, 'browser', 'd-title d-mid')}${L('M360 14 V240', ' d-dash')}
          ${B(26, 50, 238, 52, 'f-orange', ['file with "use client"', 'd-text'], ['and all that it imports', S])}${A('M264 76 H446', '-bad')}${T(320, 68, 'code', 'd-mid d-bad')}${B(456, 50, 238, 52, 'f-orange', ['JavaScript', 'd-bold'], ['loaded, run, hydrated', S])}
          ${B(26, 114, 238, 52, 'f-yellow', ['props', 'd-text'], ['turned into text', S])}${A('M264 140 H446')}${T(320, 132, 'data', 'd-mid d-warn')}${B(456, 114, 238, 52, 'f-yellow', ['RSC payload', 'd-bold'], ['part of the HTML', S])}
          ${B(26, 178, 238, 52, 'f-green', ['database, secrets', 'd-text'], ['stay here, if you let them', S])}${T(575, 208, 'nothing arrives here', 'd-good d-mid')}`
      },
      {
        id: 'payload', viewBox: '0 0 720 226', title: 'What is inside the HTML?',
        desc: 'Three bars. In the good version the HTML consists of 16 kilobytes for the visible page and 28 of payload. With the wrong boundary and all props it is 16 and 77. With the wrong boundary but only the needed fields it is 16 and 20.',
        caption: 'The visible part is **always the same**. The rest is a second copy for React, and there it matters what you pass.',
        svg: `${[['boundary at the button', 28, 'f-green', '44 kB'], ['boundary on top, all fields', 77, 'f-red', '93 kB'], ['boundary on top, three fields', 20, 'f-yellow', '36 kB']].map(([a, p, k, sum], i) => { const y = 16 + i * 60; return `${T(12, y + 23, a, 'd-small d-text')}${B(212, y, 74, 36, 'f-blue', ['16', 'd-small'])}${B(286, y, p * 4.6, 36, k, [String(p), 'd-small'])}${T(296 + p * 4.6, y + 23, sum, 'd-bold')}`; }).join('')}
          ${B(212, 194, 18, 18, 'f-blue')}${T(238, 208, 'visible page', S)}${B(340, 194, 18, 18, 'f-grey')}${T(366, 208, 'payload for React (green, red or yellow above)', S)}`
      },
      {
        id: 'leaf', viewBox: '0 0 720 268', title: 'The line moves to the leaf',
        desc: 'Two trees of files. Left: the line use client stands on pattern-view, which holds the button itself. Its four imports instructions, yarn-list, size-chart and comments are orange as well, because they travel to the browser. Right: the button has a file of its own, row-counter, and the line stands there. Only this file is orange. Pattern-view and the four others stay on the server.',
        caption: 'Orange travels to the browser. The page does the same on both sides. Only the **place of the line** differs.',
        svg: `${T(170, 22, 'on top', 'd-title d-mid')}${T(550, 22, 'on the leaf', 'd-title d-mid')}${L('M360 8 V258')}
          ${[[10, true], [382, false]].map(([x, bad]) => { const c = bad ? 'f-orange' : 'f-grey', rows = ['instructions', 'yarn-list', 'size-chart', 'comments']; return `${B(x, 108, 124, 54, c, ['pattern-view', F], [bad ? '"use client"' : 'server', bad ? 'd-small d-bad' : S])}${L(`M${x + 124} 135 H${x + 150} M${x + 150} ${bad ? 91 : 53} V205`)}${bad ? '' : `${L(`M${x + 150} 53 H${x + 172}`)}${B(x + 172, 36, 154, 34, 'f-orange', ['row-counter', F])}`}${rows.map((n, i) => `${L(`M${x + 150} ${91 + i * 38} H${x + 172}`)}${B(x + 172, 76 + i * 38, 154, 30, c, [n, F])}`).join('')}`; }).join('')}
          ${T(524, 58, '"use client"', 'd-small d-good d-end')}${T(170, 250, 'every import comes along', 'd-bad d-mid')}${T(550, 250, 'one file comes along', 'd-good d-mid')}`
      },
      {
        id: 'slot', viewBox: '0 0 720 252', title: 'A client component with a slot',
        desc: 'Pattern-view runs on the server. It imports both Collapsible and Comments. It gives the finished comments to Collapsible as children. Collapsible does not import the comments. So only Collapsible is sent as code, and the comments arrive as a finished result.',
        caption: 'What counts is **who imports**, and not who lies inside whom on the screen.',
        svg: `${B(230, 10, 260, 50, 'f-grey', ['pattern-view', M], ['server: imports both', S])}${A('M290 60 L190 98')}${T(216, 74, 'import', 'd-dim d-small d-end')}${A('M430 60 L530 98')}${T(504, 74, 'import', 'd-dim d-small')}
          ${B(50, 106, 260, 130, 'f-orange')}${T(180, 130, 'collapsible', 'd-mono d-mid')}${T(180, 149, '"use client", imports only React', S + ' d-mid')}<rect class="f-none d-dash" x="80" y="164" width="200" height="56" rx="8"/>${T(180, 197, '{children}', 'd-mono d-mid')}
          ${B(440, 106, 200, 56, 'f-grey', ['comments', M], ['runs on the server', S])}${A('M540 162 V192 H290', '-good')}${T(420, 212, 'finished result, no code', 'd-good d-mid')}`
      }
    ],
    steppers: [{
      id: 'pull', viewBox: '0 0 720 250', title: 'One line, and what it pulls along',
      desc: 'Seven frames show the files of the page as a tree and two meters for JavaScript and HTML. At first everything is on the server: 137 and 44 kilobytes. The line use client is put on pattern-view. Then instructions with its two libraries comes along, then yarn-list with the catalogue, then the two harmless files. The props make the HTML grow to 93. At the end the line moves to row-counter, and both meters are back.',
      svg: `<g class="step-frame" data-caption="Step 1: the page as it was. Every file runs on the server only. The browser gets the finished page, and the 137 kB are React and Next.js themselves.">${fr([], ['137 kB', 'f-green'], ['44 kB', 'f-green'], 'grey: stays on the server', 'd-dim', false)}</g>
        <g class="step-frame" data-caption="Step 2: the page is to get a button that counts rows. With useState in pattern-view.jsx the build stops and suggests marking the file or its parent. So somebody writes the line at the top of this file. The error is gone, and the button works.">${fr(['view'], ['?', 'f-yellow'], ['?', 'f-yellow'], '"use client" at the top of pattern-view.jsx', 'd-mono d-warn', false)}</g>
        <g class="step-frame" data-caption="Step 3: pattern-view imports instructions. That file turns Markdown into HTML and needs two libraries. None of these files has the line, but they are all imported from here, so they come along: 101 kB more.">${fr(['view', 'instructions', 'libs'], ['238 kB', 'f-orange'], ['?', 'f-yellow'], '137 + 101', 'd-warn', false)}</g>
        <g class="step-frame" data-caption="Step 4: yarn-list imports the complete catalogue in order to show three names from it. On the server that did not matter. Now the whole file with 9,600 yarns goes to every visitor: another 173 kB.">${fr(['view', 'instructions', 'libs', 'yarn-list', 'yarns'], ['411 kB', 'f-red'], ['?', 'f-yellow'], '238 + 173', 'd-bad', false)}</g>
        <g class="step-frame" data-caption="Step 5: size-chart and comments come along too. As files they are tiny. But the browser now has to run them all once more during hydration, although nothing in them can be clicked.">${fr(['view', 'instructions', 'libs', 'yarn-list', 'yarns', 'size-chart', 'comments'], ['411 kB', 'f-red'], ['?', 'f-yellow'], 'small, but hydrated for nothing', 'd-warn', false)}</g>
        <g class="step-frame" data-caption="Step 6: the page passes the whole pattern as a prop. So everything in it is written into the HTML as text: 60 comments with the complete record of each author, including the e-mail address and the password hash.">${fr(['view', 'instructions', 'libs', 'yarn-list', 'yarns', 'size-chart', 'comments'], ['411 kB', 'f-red'], ['93 kB', 'f-red'], 'pattern={…}: all fields of 60 comments', 'd-bad', false)}</g>
        <g class="step-frame" data-caption="Step 7: the repair. The button gets a file of its own, and the line stands there. Everything else runs on the server again. The page has the same button, and both sizes are back where they were.">${fr(['row-counter'], ['137 kB', 'f-green'], ['44 kB', 'f-green'], 'the line stands on the leaf', 'd-good')}</g>`
    }],
    bigPicture: [
      'With Server Components, a page has two halves. One half is worked out on the server and arrives finished. The other half arrives as a building kit, because it has to react to clicks. The line `"use client"` marks the place where the second half begins.',
      { figure: 'bill' },
      'The most common misunderstanding is in the word "marks". The line does not mark a component, and it does not mark a spot on the screen. It marks an **entrance into the graph of files**. Whatever can be reached from there by imports belongs to the browser as well. And whatever is handed in at this entrance as a prop travels too.',
      { figure: 'ways' }
    ],
    stepsIntro: ['The site is `stitch.example`. The page shows the pattern "Fjord jumper": instructions in Markdown, a table of sizes, three yarns and 60 comments. For this guide the page was rebuilt with Next.js 16.5.3 and React 19.3, with made-up data, and all sizes were measured there. JavaScript is given compressed, HTML uncompressed, 1 kB being 1,000 bytes.'],
    steps: [
      {
        title: 'measure the two sizes separately',
        body: [
          '"The page has become slow" is not a finding. Open the Network tab, load the page without cache, and write down two numbers: all JavaScript together, and the document itself.',
          { table: { title: 'The page before and after the button', head: ['Size', 'Before', 'After', 'Factor'], rows: [['JavaScript, compressed', '137 kB', '411 kB', '3.0'], ['JavaScript, unpacked', '459 kB', '1,862 kB', '4.1'], ['HTML, uncompressed', '44 kB', '93 kB', '2.1'], ['HTML, compressed', '7.5 kB', '22.9 kB', '3.1']], note: 'The browser has to read and run the unpacked size. That hurts slow phones more than the download does.' } },
          'The two numbers have different causes. Too much JavaScript comes from **imports**. Too much HTML comes from **props**. So the numbers already tell you where to look, and here it was both.',
          'Do not wait for the build to warn you. In Next.js 16, `next build` lists the routes, but no longer their sizes.'
        ]
      },
      {
        title: 'understand what the line pulls along',
        body: [
          'How did the line get there? The build itself suggested it. Its message says that `useState` works only in Client Components, and that you should mark the file or its parent. That is correct. But it does not say that this file imports half of the site.',
          { stepper: 'pull' },
          'Files below the entrance need no line of their own. And if one of them has the line all the same, it changes nothing there. This is why a search for `"use client"` finds only the entrances and never the extent.',
          'By the way, Client Components also run on the server, for the first HTML. "Client" does not mean "only in the browser" but "**also** in the browser". That is why nobody noticed anything: the page still came finished from the server.'
        ]
      },
      {
        title: 'find the heavy piece with the analyser',
        body: [
          'Do not guess. Next.js has had its own analyser for Turbopack since version 16.1. Start it with `npx next analyze`. It shows each file as a rectangle, and the area is its size.',
          'Choose the route and the environment "client". Then look at the largest rectangles and ask one question of each: **why does the browser need this?** For `yarns.json` there was no answer. Click on it, and you see the chain of imports: `yarns.json`, `yarn-list.jsx`, `pattern-view.jsx`. The last file in this chain that has the line is the place you are looking for.',
          { callout: { kind: 'version', paras: ['With `next analyze --output` the result is written to `.next/diagnostics/analyze`, so that you can compare before and after. Since 16.4, `next analyze export` gives it out as text for scripts. Projects that still build with webpack use the plugin `@next/bundle-analyzer` instead.'] } }
        ]
      },
      {
        title: 'move the line to the leaf',
        body: [
          'Now ask what really needs the browser. Here it is one number and one click. So the button gets a file of its own, `row-counter.jsx`, with the line and the state. `pattern-view.jsx` loses both.',
          { figure: 'leaf' },
          'Typical reasons for the line are state, effects, click handlers and things such as `localStorage`. These are **not** reasons: loading data, formatting text, drawing tables, or "it is an interactive page". A page is not interactive. Single parts of it are.',
          'Before you make something a client component, check whether HTML can already do it. A `<details>` element opens and closes without any JavaScript of yours.'
        ]
      },
      {
        title: 'pass server components through a slot',
        body: [
          'Sometimes the interactive part lies **around** the content. The comments are to be folded in and out. The state then belongs to the frame, and inside there are 60 comments that never change.',
          { figure: 'slot' },
          'If `collapsible.jsx` imported the comments, they would come along. Instead it has a slot, `children`. The server component above puts the finished comments into it. So a client component may **contain** server components. It just must not **import** them.',
          'The same trick helps with providers. A `ThemeProvider` has to be a client component, but it can take `children`. Then the whole page may lie inside it and still stay on the server.'
        ]
      },
      {
        title: 'pass only what is shown',
        body: [
          { figure: 'payload' },
          'The first load contains everything twice: as HTML for the eyes, and as RSC payload for React. That is normal. It becomes expensive when the payload contains things that are **nowhere on the page**. Here each comment came with the complete record of its author.',
          'This is no longer a question of speed only. The password hashes and reset tokens stood in the source text of a public page. You do not see them on the screen, but "view source" is enough. So the reset tokens have to be made invalid, and the people responsible for data protection have to be told.',
          { callout: { kind: 'warn', paras: ['The figure also has a surprise. With only three fields, the version with the wrong boundary has the **smallest** HTML: 36 kB. For a server component, the payload contains the finished result with all its tags, and for a client component only the raw data. So moving things to the server does not always make the HTML smaller. But it saved 274 kB of JavaScript here.'] } }
        ]
      },
      {
        title: 'put up three fences',
        body: [
          'The line will be in the wrong place again some day. It is short, it works, and it is hardly noticed in a review.',
          { table: { title: 'Which fence catches what?', head: ['Fence', 'Catches', 'Does not catch'], rows: [['`import \'server-only\'` in files with data access', 'Database code that reaches the browser', 'Data passed as a prop'], ['A function that returns only the needed fields', 'Secret fields in props', 'Heavy libraries'], ['A budget in the pipeline', 'Every growth, whatever the reason', 'The reason itself']], note: 'Each fence has a hole. That is why there are three.' } },
          'With `server-only` the build stops with a clear message, and it shows the chain of imports as well. In our story the catalogue was simply a JSON file. If it had been read in a file with this line, the mistake would never have gone live.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order of work' },
      { ordered: ['Measure JavaScript and HTML separately.', 'Follow the chain of imports from the heaviest file to the line.', 'Ask what really needs the browser, and give exactly that a file of its own.', 'If the interactive part lies around the content, use `children`.', 'Check each prop at the boundary: is it shown? May everybody read it?', 'Measure again, and write the new size into the pipeline as a limit.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: how the team makes the boundary visible, why props are a public interface, what to do about shared libraries, and when a large client part is right.',
    staffPoints: [
      { title: 'Make the boundary visible in reviews', body: [
        'One added line with twelve characters does not look like an architectural decision, but it is one. So I would treat each new `"use client"` like a new dependency: the description of the change says what needs the browser and what it costs.',
        { callout: { kind: 'staff', paras: ['A bot can write the difference in size under each change. It should not block anything at first. If "+274 kB" stands there, the conversation starts by itself, and nobody has to play the police.'] } }
      ] },
      { title: 'A prop at the boundary is a public interface', body: [
        'As long as everything runs on the server, passing a whole record is harmless. As soon as a component becomes a client component, the same line of code publishes it. The **caller** has not changed anything and does not notice.',
        'So the protection must not depend on who receives the props. Load the data in one place, and let this place return only what may be shown. Then it does not matter where the boundary runs tomorrow. This is also why "the hash is not shown anywhere" is not an argument.'
      ] },
      { title: 'Shared libraries carry the line with them', body: [
        'Many libraries of buttons and dialogs have a single entry file that passes on everything. If the line stands there, all of it is client code, including headings and tables that never needed it. How much of it reaches the page then depends on what the build tool can leave out.',
        'For a library of your own, put the line into the single files that need it. For a foreign component without the line, write a small file that has the line and passes the component on. So you decide about the boundary, and not the library.'
      ] },
      { title: 'Sometimes the large client part is right', body: [
        'An editor in which knitters draw their own charts needs state in every cell. Cutting it into forty tiny client components with server parts in between would only make it hard to read.',
        'Then the right question is not "how do I avoid it?" but "**when** does it have to be there?". Load it when somebody opens it. The goal is not few lines with `"use client"`. The goal is that no visitor pays for something that they do not use.'
      ] }
    ],
    walks: [
      { label: 'pattern-view.jsx: before, one line for one button', lang: 'jsx',
        code: `// ui/pattern-view.jsx: before, one line for one button
'use client';
import { useState } from 'react';
import { Instructions } from './instructions'; // marked, sanitize-html
import { SizeChart } from './size-chart';
import { YarnList } from './yarn-list';        // yarns.json, 9,600 yarns
import { Comments } from './comments';

export function PatternView({ pattern }) {
  const [row, setRow] = useState(0);
  return (
    <main>
      <h1>{pattern.name}</h1>
      <button onClick={() => setRow(row + 1)}>Row {row}</button>
      <Instructions text={pattern.instructions} />
      <SizeChart sizes={pattern.sizes} />
      <YarnList ids={pattern.yarnIds} />
      <Comments list={pattern.comments} />
    </main>
  );
}`,
        notes: [
          'Two lines need the browser: the one with `useState` and the one with `onClick`. All the rest is only display.',
          'The four imports are the bill. Each of these files, with everything it imports itself, goes into the bundle.',
          '`pattern` is handed over at the boundary. So the whole object is written into the page, not only the fields that are used here.',
          'There is another cost that no size shows: with each click, React renders the instructions and all 60 comments again, unless the React Compiler prevents it.'
        ] },
      { label: 'pattern-view.jsx and collapsible.jsx: after', lang: 'jsx',
        code: `// ui/pattern-view.jsx: after, a Server Component again
import { Collapsible } from './collapsible';
import { Comments } from './comments';
import { Instructions } from './instructions';
import { RowCounter } from './row-counter';
import { SizeChart } from './size-chart';
import { YarnList } from './yarn-list';

export function PatternView({ pattern }) {
  return (
    <main>
      <h1>{pattern.name}</h1>
      <RowCounter />
      <Instructions text={pattern.instructions} />
      <SizeChart sizes={pattern.sizes} />
      <YarnList ids={pattern.yarnIds} />
      <Collapsible label={\`Comments (\${pattern.comments.length})\`}>
        <Comments list={pattern.comments} />
      </Collapsible>
    </main>
  );
}

// ui/collapsible.jsx: client code, but it imports only React
'use client';
import { useState } from 'react';

export function Collapsible({ label, children }) {
  const [open, setOpen] = useState(true);
  return (
    <section>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>{label}</button>
      <div hidden={!open}>{children}</div>
    </section>
  );
}`,
        notes: [
          'These are two files. The line must stand at the top of its own file, before all imports. Only comments may come before it.',
          '`RowCounter` takes over the state and the button. It is a tiny file, and the only other one that travels.',
          '`Comments` stands between the tags of `Collapsible`, but it is imported **here**, in a server file. So its code stays on the server.',
          'From the server you can pass text, numbers, dates, lists, plain objects, promises and finished elements. An ordinary function such as `onSave` leads to an error. What has to react to clicks belongs in the client file.'
        ] },
      { label: 'lib/patterns.js: the only door to the data', lang: 'js',
        code: `// lib/patterns.js: the only way from the database to the page
import 'server-only';
import { db } from './db';

export async function getPattern(id) {
  const row = await db.pattern.findUnique({
    where: { id },
    include: { comments: { include: { author: true } } }
  });
  if (!row) return null;

  return {
    name: row.name,
    instructions: row.instructions,
    sizes: row.sizes,
    yarnIds: row.yarnIds,
    comments: row.comments.map(c => ({ id: c.id, text: c.text, author: c.author.name }))
  };
}`,
        notes: [
          '`import \'server-only\'` has no function to call. It only has to be there. If the file is reached from client code, the build stops.',
          'The object is put together **field by field**. A new column in the database therefore does not appear in the page by itself.',
          'Deleting single fields would be the wrong way round: whoever forgets one publishes it.',
          'It would be even better not to load the author in full. With `select` the database gives out only the name.'
        ] },
      { label: 'budget.mjs: the pipeline counts along', lang: 'js',
        code: `// scripts/budget.mjs: after "next build", against a running "next start"
import { gzipSync } from 'node:zlib';

const BASE = process.env.BASE ?? 'http://localhost:3000';
const LIMITS = { '/patterns/fjord': { js: 160, html: 60 } }; // kB
const NEVER = /passwordHash|resetToken/;

for (const [path, limit] of Object.entries(LIMITS)) {
  const html = await (await fetch(BASE + path)).text();
  const files = new Set([...html.matchAll(/<script\\b[^>]*\\bsrc="([^"]+)"[^>]*>/g)]
    .filter(([tag]) => !/nomodule/i.test(tag)).map(([, src]) => src));

  let js = 0;
  for (const src of files) {
    const res = await fetch(new URL(src, BASE));
    js += gzipSync(Buffer.from(await res.arrayBuffer())).length;
  }

  const size = { js: js / 1000, html: Buffer.byteLength(html) / 1000 };
  for (const kind of ['js', 'html']) {
    const ok = size[kind] <= limit[kind];
    console.log(\`\${ok ? 'ok  ' : 'FAIL'} \${path} \${kind}: \${size[kind].toFixed(0)} of \${limit[kind]} kB\`);
    if (!ok) process.exitCode = 1;
  }
  if (NEVER.test(html)) { console.log(\`FAIL \${path} contains a secret\`); process.exitCode = 1; }
}`,
        notes: [
          'It asks the finished page and not the build tool. So it goes on working if the analyser or the names of the files change.',
          'Scripts with `noModule` are for very old browsers and are not counted.',
          'For the repaired page it reports 137 of 160 and 44 of 60 kB. For the old one it reports three errors: 411 kB, 93 kB, and the secret.',
          'The limits leave some air above the present values. A limit without any air is soon switched off by annoyed colleagues. Pieces that are loaded only later, for example after a click, are not counted here.'
        ] }
    ],
    demos: [
      {
        title: 'Where do you put the line?',
        intro: 'Here are the most important files of the page. Tick the ones that get `"use client"` at the top, and see which files travel to the browser and why. The sizes are those from the measurement.',
        markup: `<fieldset class="bl-set"><legend>"use client" at the top of</legend><div class="demo-controls bl-checks"></div></fieldset>
          <div class="demo-stage"><table><thead><tr><th scope="col">File</th><th scope="col">Runs in</th><th scope="col">Why</th></tr></thead><tbody class="bl-rows"></tbody></table><p>JavaScript: <strong class="bl-js"></strong></p><div class="bl-bar"><span class="bl-fill"></span></div></div><p class="demo-readout bl-read" aria-live="polite"></p>`,
        css: '.bl-set{border:1px solid var(--line);border-radius:8px;margin:0 0 12px;padding:8px 12px}.bl-checks label{display:inline-flex;flex-direction:row;align-items:center;gap:6px}.bl-rows .is-client td{color:#fbbf24}:root[data-theme="light"] .bl-rows .is-client td{color:#92400e}.bl-bar{height:16px;border:1px solid var(--line);border-radius:8px;overflow:hidden}.bl-fill{display:block;height:100%;background:#fbbf24}:root[data-theme="light"] .bl-fill{background:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const files = { 'pattern-view.jsx': ['row-counter.jsx', 'instructions.jsx', 'yarn-list.jsx', 'comments.jsx'], 'row-counter.jsx': [], 'instructions.jsx': ['marked, sanitize-html'], 'yarn-list.jsx': ['yarns.json'], 'comments.jsx': [], 'marked, sanitize-html': [], 'yarns.json': [] };
          const cost = { 'marked, sanitize-html': 101, 'yarns.json': 173 }, own = Object.keys(files).slice(0, 5), marked = new Set(['pattern-view.jsx']);
          function draw() {
            const why = new Map(), go = (f, from) => { if (why.has(f)) return; why.set(f, from); files[f].forEach(x => go(x, f)); };
            own.forEach(f => { if (marked.has(f)) go(f, null); });
            const sum = 137 + [...why.keys()].reduce((n, f) => n + (cost[f] || 0), 0), broken = !why.has('row-counter.jsx');
            G.put($('.bl-rows'), Object.keys(files).map(f => { const c = why.has(f), from = why.get(f); return G.el('tr', { class: c ? 'is-client' : null }, G.el('th', { scope: 'row' }, f), G.el('td', {}, c ? 'server and browser' : 'server only'), G.el('td', {}, !c ? 'not reached from any line' : from ? 'imported by ' + from + (marked.has(f) ? ', its own line changes nothing' : '') : 'has the line')); }));
            G.put($('.bl-js'), broken ? 'no build' : sum + ' kB'); $('.bl-fill').style.width = broken ? '0%' : sum / 4.11 + '%';
            G.put($('.bl-read'), broken ? 'The build stops: row-counter.jsx uses useState, and this works only in Client Components.' : why.size === 1 ? 'Only the button travels. This is the goal.' : why.size + ' of 7 files travel, ' + (sum - 137) + ' kB more than necessary.');
          }
          G.put($('.bl-checks'), own.map(f => { const box = G.el('input', { type: 'checkbox', value: f }); box.checked = marked.has(f); box.addEventListener('change', () => { if (box.checked) marked.add(f); else marked.delete(f); draw(); }); return G.el('label', {}, box, f); }));
          draw();
        },
        read: 'Untick all, and read the message. Then tick only `row-counter.jsx`. After that, add `yarn-list.jsx`: one small file, and the bundle more than doubles. In the first version it makes no difference whether you tick more files below `pattern-view.jsx`, because they travel anyway.'
      },
      {
        title: 'Look into the payload',
        intro: 'A server passes comments to a client component. Choose what it passes, and see the text that is written into the page. The demo makes its own small records, so the numbers differ from those in the guide.',
        markup: `<div class="demo-controls"><label>Passed for each comment <select class="pl-what"><option value="all">the whole record</option><option value="three">only id, text and name</option></select></label><label>Number of comments <select class="pl-n"><option>10</option><option selected>60</option><option>200</option></select></label></div>
          <div class="demo-stage"><p>On the screen: <strong class="pl-seen"></strong>. As props in the page: <strong class="pl-sent"></strong></p><p>The first comment as text:</p><div class="pl-text"></div><p>Can be read by everybody: <strong class="pl-leak"></strong></p></div><p class="demo-readout pl-read" aria-live="polite"></p>`,
        css: '.pl-text{white-space:pre-wrap;overflow-wrap:anywhere;font:.85em/1.5 ui-monospace,Menlo,Consolas,monospace}.pl-leak.is-bad{color:#f87171}:root[data-theme="light"] .pl-leak.is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), says = ['The yoke sits well, and the lines are neat.', 'I went down one needle size, my tension is loose.', 'The sleeves came out long. I knit five rows fewer.', 'Lovely gift for my sister. It took three weeks.'];
          const record = i => ({ id: i, text: says[i % 4], author: { name: 'Knitter ' + i, email: 'knitter' + i + '@mail.example', passwordHash: '$2b$12$' + 'k7Qz9XwLmT4rVb2N'.repeat(3), resetToken: 'r' + (100000 + i * 7919), street: 'Harbour Lane ' + i, city: 'Bergen' }, createdAt: '2026-11-10T10:00:00.000Z', status: 'approved' });
          const bytes = s => new TextEncoder().encode(s).length, kb = n => (n / 1000).toFixed(1) + ' kB';
          function draw() {
            const full = Array.from({ length: Number($('.pl-n').value) }, (_, i) => record(i + 1)), all = $('.pl-what').value === 'all';
            const props = all ? full : full.map(c => ({ id: c.id, text: c.text, name: c.author.name }));
            const seen = bytes(full.map(c => c.author.name + c.text).join('')), sent = bytes(JSON.stringify(props));
            G.put($('.pl-seen'), kb(seen)); G.put($('.pl-sent'), kb(sent)); G.put($('.pl-text'), JSON.stringify(props[0], null, 2));
            G.put($('.pl-leak'), all ? 'e-mail address, password hash, reset token, street' : 'nothing that is not on the screen'); $('.pl-leak').className = 'pl-leak' + (all ? ' is-bad' : '');
            G.put($('.pl-read'), 'The props are ' + (sent / seen).toFixed(1) + ' times as large as the text on the screen.' + (all ? ' And they contain secrets of ' + full.length + ' people.' : ''));
          }
          $('.pl-what').addEventListener('change', draw); $('.pl-n').addEventListener('change', draw); draw();
        },
        read: 'Change the number of comments: the factor hardly changes, but the size grows with every comment. This is why such a page is fast during development with three comments, and heavy a year later.'
      }
    ],
    mistakes: [
      { wrong: '`"use client"` makes this one component a client component.', right: 'It makes the file an entrance. Everything that is imported from there goes to the browser as well.' },
      { wrong: 'Client Components run only in the browser.', right: 'They also run on the server for the first HTML. So the page looks finished, and the cost stays hidden.' },
      { wrong: 'A client component cannot contain a server component.', right: 'It cannot import one. But it can receive one as `children` or as another prop.' },
      { wrong: 'I write the line into every file with a hook, to be on the safe side.', right: 'It is needed only at the entrance. Below it has no effect, and higher up it is expensive.' },
      { wrong: 'The hash is only in the props and is not displayed, so nobody sees it.', right: 'Props of client components are part of the page source. Pass only what everybody may read.' },
      { wrong: 'On the server everything is free, so all of it goes there.', right: 'The result travels as well, with all its tags. And something that reacts to each key press belongs in the browser.' },
      { wrong: 'The bundle is small again, so we are done.', right: 'Without a budget it will grow again. And if secrets were in the page, exchange them. Making the page smaller does not take them back.' }
    ],
    say: [
      '"use client" does not mark a component. It marks an entry point in the module graph. Everything imported from that file, directly or indirectly, becomes part of the browser bundle, whether or not it has the directive itself.',
      'There are two costs, and I measure them separately. Code crosses through imports, so a Markdown parser or a JSON catalogue suddenly ships to everybody. Data crosses through props: they are serialised into the RSC payload, which is inlined in the HTML. If I pass a whole database record, all of it is in the page source.',
      'To find it, I run next analyze, filter for the client side of the route, pick the largest module, and follow its import chain up to the file with the directive. Then I ask what really needs state or events and move the directive to that leaf. If the interactive part wraps static content, I pass the content as children from a server component.',
      'To keep it that way, I put server-only into data access files, return only the needed fields, and set a budget in CI for JavaScript and HTML. If secrets were in the props, that is an incident and not just a performance bug.'
    ],
    follow: [
      ['Why does the payload repeat what is already in the HTML?', 'The HTML is for the eyes and is there at once. But React needs to know which parts belong to which component, and with which props the client components start. It cannot read that from the HTML. So the server sends its description along. On later navigations inside the app only this description is fetched, without HTML. The repetition costs less after compression, but React still has to read it.'],
      ['How do you use a chart library that needs the browser?', 'First I ask whether the chart must react to anything. A fixed chart can be drawn on the server as SVG. If it has to be interactive, it gets a file of its own with the line, and I pass only the points that it draws. If it is far down the page, I load it with `next/dynamic` when it is needed. The library is then still large, but it no longer holds up the first view.'],
      ['Does it help to split the bundle instead?', 'It helps with code that is needed **later**, for example an editor behind a button. It does not help with code that nobody needs in the browser at all. That only moves the cost. So first the boundary, then the splitting. In our case there was nothing left to split afterwards.'],
      ['The whole layout needs a theme. Does everything become client code then?', 'No. The provider is a small client component with `children`. The layout stays on the server and puts the page into it. Only components that **read** the theme with a hook must be client components. Often it is even simpler to set a class on the `html` element and let CSS do the rest. Then not even those are needed.'],
      ['How large may the budget be?', 'I start from the present value after the repair, plus some air, and not from a number out of an article. Then I look at the slowest devices of our visitors and tighten the limit where it hurts. Each important route gets its own limit, because an average hides exactly the one bad page. If a team needs more, it may raise the limit, but in the same change and with a reason.']
    ],
    quiz: [
      ['`date.js` has no directive. It is imported by a server file and by a client file. Where does it run?', 'In both places. For the client file it is also put into the bundle. The same module can belong to both graphs.'],
      ['You add `"use client"` to `comments.jsx`, which is already imported by a client file. What changes in the bundle?', 'Nothing. The file was already in it. The line has an effect only where server code imports the file.'],
      ['The JavaScript has the same size as before, but the HTML has grown from 44 to 93 kB. Where do you look first?', 'At the props of the client components. Probably a whole record is being passed instead of a few fields.'],
      ['`Collapsible` is a client component, and `Comments` stands between its tags in a server file. Does the code of `Comments` go to the browser?', 'No. Only its result does. `Comments` is imported by the server file, not by `Collapsible`.'],
      ['A server component passes `onSave={() => save(id)}` to a client component. What happens?', 'An error. An ordinary function cannot be turned into text. Define it in the client file, or use a Server Function marked with `"use server"`.'],
      ['Which file should contain `import \'server-only\'`?', 'Every file that touches the database, secrets or large data for the server. If client code reaches it, the build stops and shows the way there.'],
      ['A colleague moves a plain list from the client to the server, and the HTML becomes a little larger. Was that wrong?', 'Not necessarily. The payload now contains the finished tags instead of the raw data. Compare it with the saved JavaScript, and look at both numbers.']
    ],
    takeaways: [
      '`"use client"` marks an entrance into the graph of files, and everything imported from there comes along.',
      'Imports decide about JavaScript, props decide about the payload.',
      'Put the line on the smallest part that has state or events.',
      'A client component may contain server components through `children`, but not import them.',
      'Props at the boundary are public. Pass single fields and never whole records.',
      'Find the cause with `next analyze` and the chain of imports, not by guessing.',
      '`server-only` stops code, but not data in props.',
      'A budget for JavaScript and HTML in the pipeline keeps the repair alive.'
    ],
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
      good: [
        '`"use client"` marks an entry point in the module graph: every import below it ships, so put it on the smallest interactive leaf and pass server content as `children`.',
        'Props are serialised into the RSC payload inside the HTML, so return only the fields you show, guard data files with `server-only`, and set a budget in CI.'
      ],
      code: { lang: 'jsx', tags: ['react', 'nextjs', 'server-components'], src: "// server file: imports both, so only Collapsible ships as code\n<Collapsible label=\"Comments\">\n  <Comments list={pattern.comments} />\n</Collapsible>" }
    }
  });
})();
