(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: what the open tab has, what the server has, what the user sees.
  const fr = (tab, tk, files, fk, eye, ek, arrow) => `${T(115, 24, 'the open tab', 'd-dim d-mid')}${T(360, 24, 'the server', 'd-dim d-mid')}${T(605, 24, 'the user sees', 'd-dim d-mid')}${B(14, 38, 202, 104, tk, ...tab)}${B(259, 38, 202, 104, fk, ...files)}${B(504, 38, 202, 104, ek, ...eye)}${arrow === 'ask' ? A('M216 90 H253') : arrow === 'ok' ? A('M259 90 H222', '-good') : arrow === 'bad' ? A('M259 90 H222', '-bad') : ''}`;

  registerGuide('react-lazy-code-splitting', {
    schema: 2,
    id: 'react-lazy-code-splitting', track: 'react', order: 20, level: 'Medium',
    title: 'Route-level code splitting with React.lazy: loading states, prefetch and chunk errors',
    concepts: ['react', 'performance', 'bundlers', 'routing'],
    verified: '2026-12-24',
    goal: 'A language school has a learning app. To practise ten words, a pupil on a train downloads 540 KB of JavaScript, and most of it belongs to the statistics page with its charts, which hardly anybody opens. By the end of this guide you will be able to cut the app along its pages with `React.lazy`, avoid the flash of a spinner, load the next page before it is needed, and deal with the strange error that appears for people whose tab was open during a release.',
    question: ['Route-level code splitting with React.lazy: loading states, prefetch and chunk errors.'],
    ask: [
      'Why is **route-level** code splitting usually the highest-ROI first split?',
      'Why must `React.lazy()` be called at **module scope**, never inside a component render?',
      'How do you handle a **`ChunkLoadError`** when a user with an open tab clicks a route after a new deploy?',
      'How do you make lazy routes feel **instant** (prefetching + avoiding spinner flashes)?'
    ],
    plain: 'Do not send people the whole house when they only want to see the kitchen. But how do you make sure that the other rooms are there in time, and what do you do when a room was rebuilt while they were standing in the hall?',
    expects: [
      'That you start with **pages** and heavy libraries, and not with small components.',
      'That you do **not** split the first page, because this makes it slower.',
      'That you know why `lazy` belongs **outside** the component.',
      'That you load on **intent** and keep the old page visible while waiting.',
      'That you have a plan for files that **no longer exist** after a release, without an endless reload.'
    ],
    words: [
      ['Bundle', 'The file or files into which a build tool packs your code.'],
      ['Chunk', 'One of several pieces of a bundle. It is loaded when it is needed.'],
      ['Code splitting', 'Dividing a bundle into chunks, so that people load only what they use.'],
      ['Dynamic import', 'The call `import("./file.js")`. It loads a file while the app is running and returns a promise.'],
      ['`React.lazy`', 'Turns a dynamic import into a component that React loads at the first render.'],
      ['Suspense', 'Shows a fallback while something below it is still loading.'],
      ['Module scope', 'The top level of a file, outside every function. Code there runs once.'],
      ['Default export', 'The main thing a file exports with `export default`. `lazy` expects one.'],
      ['Hash in the name', 'Letters made from the content, as in `stats-4f9a.js`. New content gives a new name.'],
      ['Prefetch', 'Loading something before it is asked for, because it will probably be needed.'],
      ['Intent', 'A sign that a click is coming, such as the mouse on a link or the focus on it.'],
      ['Transition', 'A state change marked as not urgent. React keeps the old page until the new one is ready.'],
      ['Waterfall', 'Loading one after the other, where each step must wait for the one before.'],
      ['Chunk load error', 'A chunk cannot be loaded, for example because a release has deleted it.']
    ],
    prereqs: [['error-boundaries-suspense', 'who shows the waiting and who the failure'], ['npm-bundlers', 'what a bundler does'], ['core-web-vitals-lcp-inp-cls', 'why the first load matters']],
    analogy: {
      title: 'the tool van',
      paras: [
        'An electrician could take the whole workshop to every customer. She would never lack anything, and she would need half an hour to load the van before each job. So she takes a small bag with the tools that are always needed. The rest stays in the workshop, sorted into labelled boxes, one per kind of job. If the bell needs replacing, the bag is enough.',
        'A clever electrician also listens on the telephone. "The oven has no power" means that the box for ovens goes into the van **before** she is asked for it. That is prefetching. And one day the workshop is tidied up while she is at a customer\'s. She sends for box 7, and there is no box 7 any more, because it is now called 7b. The customer must not be left standing in the dark. She needs a rule for this case, and the best rule is that old boxes are not thrown away on the same day.'
      ]
    },
    figures: [
      {
        id: 'sizes', viewBox: '0 0 720 236', title: 'What the first visit has to load',
        desc: 'Two bars. Before the split, the first visit loads 540 KB: 150 for React and the router, 60 for the lessons, 240 for statistics with charts, and 90 for the teachers\' area. After the split it loads only 210 KB. The statistics and the teachers\' area are separate dashed boxes that are loaded when they are opened.',
        caption: 'The pupil who practises words saves **330 KB**. The charts still exist, but only for those who open them.',
        svg: `${T(12, 26, 'before: 540 KB', 'd-bold')}${B(12, 38, 193, 54, 'f-blue', ['React, router', 'd-text'], ['150', S])}${B(205, 38, 77, 54, 'f-green', ['lessons', 'd-text d-small'], ['60', S])}${B(282, 38, 309, 54, 'f-red', ['statistics with charts', 'd-text'], ['240', S])}${B(591, 38, 116, 54, 'f-red', ['teachers', 'd-text'], ['90', S])}
          ${T(12, 134, 'after: 210 KB', 'd-bold')}${B(12, 146, 193, 54, 'f-blue', ['React, router', 'd-text'], ['150', S])}${B(205, 146, 77, 54, 'f-green', ['lessons', 'd-text d-small'], ['60', S])}${B(300, 146, 280, 54, 'f-none', ['statistics', 'd-dim'], ['when it is opened', S])}${B(591, 146, 116, 54, 'f-none', ['teachers', 'd-dim'], ['when opened', S])}${T(12, 226, 'numbers of the example, compressed', S)}`
      },
      {
        id: 'first', viewBox: '0 0 720 258', title: 'Why the first page stays in the main file',
        desc: 'Two time lines for the first visit. If the lessons page is lazy, the browser loads the HTML, then main.js, runs it, discovers lessons.js, loads that, and shows the page after 1,900 milliseconds. If the lessons are part of main.js, there is one step less, and the page is visible after 1,300 milliseconds.',
        caption: 'A lazy first page adds a **step**, not a saving. The browser learns only from `main.js` that it needs another file.',
        svg: `${T(12, 26, 'first page is lazy', 'd-bold')}${B(12, 38, 90, 46, 'f-grey', 'HTML')}${A('M102 61 H116')}${B(122, 38, 190, 46, 'f-blue', ['main.js', M])}${A('M312 61 H326', '-bad')}${B(332, 38, 200, 46, 'f-red', ['lessons.js', M])}${A('M532 61 H546')}${B(552, 38, 120, 46, 'f-orange', 'the page')}${T(612, 104, '1,900 ms', 'd-bad d-mid')}
          ${L('M12 124 H708')}${T(12, 154, 'first page is in main.js', 'd-bold')}${B(12, 166, 90, 46, 'f-grey', 'HTML')}${A('M102 189 H116')}${B(122, 166, 220, 46, 'f-blue', ['main.js with lessons', M])}${A('M342 189 H356', '-good')}${B(362, 166, 120, 46, 'f-green', 'the page')}${T(422, 234, '1,300 ms', 'd-good d-mid')}`
      },
      {
        id: 'scope', viewBox: '0 0 720 276', title: 'One lazy component, or a new one each time',
        desc: 'Left, lazy at the top of the file: render 1 and render 2 both use the same component Stats, so React keeps it, and its state stays. Right, lazy inside App: render 1 creates Stats A and render 2 creates Stats B. React sees two different types, removes the first and starts the second from the beginning, shown in red.',
        caption: 'React compares the **type**. A `lazy` inside the component is a new type in every render.',
        svg: `${T(175, 24, 'at the top of the file', 'd-title d-mid')}${T(545, 24, 'inside App', 'd-title d-mid')}${L('M360 10 V266')}
          ${B(100, 40, 150, 50, 'f-green', ['Stats', 'd-mono d-bold'], ['made once', S])}${A('M130 90 L90 136', '-good')}${A('M220 90 L260 136', '-good')}${B(20, 142, 145, 48, 'f-blue', 'render 1')}${B(185, 142, 145, 48, 'f-blue', 'render 2')}${T(175, 226, 'the same type: the state stays', 'd-good d-mid')}
          ${B(385, 40, 145, 48, 'f-blue', 'render 1')}${B(560, 40, 145, 48, 'f-blue', 'render 2')}${A('M457 88 V136')}${A('M632 88 V136')}${B(385, 142, 145, 50, 'f-red', ['Stats A', 'd-mono d-bold'], ['is removed', S])}${B(560, 142, 145, 50, 'f-red', ['Stats B', 'd-mono d-bold'], ['starts from zero', S])}${T(545, 226, 'two types: spinner, state lost', 'd-bad d-mid')}`
      },
      {
        id: 'wait', viewBox: '0 0 720 300', title: 'Three ways through the same 400 milliseconds',
        desc: 'Three rows on a time axis. Naive: after the click, the old page vanishes, a spinner is shown for 400 milliseconds, then the new page. With a transition: the old page stays and is slightly pale for 400 milliseconds, then the new page. With prefetch: the file is loaded while the mouse rests on the link, and after the click the new page appears at once.',
        caption: 'You can **hide** the waiting or **move** it in front of the click. The best pages do both.',
        svg: `${L('M300 14 V262', ' d-dash')}${T(300, 284, 'the click', 'd-dim d-mid')}
          ${T(12, 44, 'naive', 'd-bold')}${B(110, 22, 186, 44, 'f-grey', 'lessons')}${B(304, 22, 200, 44, 'f-red', 'spinner')}${B(508, 22, 200, 44, 'f-green', 'statistics')}
          ${T(12, 126, 'transition', 'd-bold')}${B(110, 104, 186, 44, 'f-grey', 'lessons')}${B(304, 104, 200, 44, 'f-yellow', 'lessons, a little pale')}${B(508, 104, 200, 44, 'f-green', 'statistics')}
          ${T(12, 208, 'prefetch', 'd-bold')}${B(110, 186, 186, 44, 'f-grey', 'lessons')}${B(304, 186, 404, 44, 'f-green', 'statistics')}${B(180, 236, 116, 24, 'f-blue', ['file is loading', 'd-small'])}${T(170, 253, 'mouse on the link', S + ' d-end')}`
      },
      {
        id: 'retry', viewBox: '0 0 720 312', title: 'What to do when a file does not arrive',
        desc: 'A decision path. A chunk does not load. First question: have we reloaded in the last minute because of this? If not, note the time and reload the page once, which fetches the new list of files. If yes, do not reload again, but show a message with a button. Beside it a box says that keeping the old files prevents most cases.',
        caption: 'Reload **once**. If that did not help, a second reload will not help either.',
        svg: `${B(12, 16, 240, 56, 'f-red', ['a chunk does not load', 'd-bold'])}${A('M132 72 V104')}${B(12, 110, 240, 62, 'f-grey', 'reloaded for this reason', 'in the last minute?')}${A('M252 141 H330', '-good')}${T(290, 132, 'no', 'd-dim d-mid')}${B(336, 110, 370, 62, 'f-green', ['note the time, reload the page', 'd-text'], ['the new HTML names the new files', S])}
          ${A('M132 172 V224', '-bad')}${T(144, 204, 'yes', 'd-dim')}${B(12, 230, 240, 66, 'f-orange', ['show a message', 'd-bold'], ['with a button, no loop', S])}${B(336, 230, 370, 66, 'f-blue', ['better: keep old files for some days', 'd-bold'], ['then most tabs never get here', S])}${B(336, 16, 370, 56, 'f-grey', ['old release: stats-4f9a.js', M], ['new release: stats-b71c.js', M])}`
      }
    ],
    steppers: [{
      id: 'release', viewBox: '0 0 720 158', title: 'A tab that was open during a release',
      desc: 'Seven frames with three columns: the open tab, the server, and what the user sees. The tab was loaded at 9:00 and knows the file stats-4f9a.js. At 9:30 a release replaces it with stats-b71c.js. At 9:40 the user clicks on Statistics, the tab asks for the old file, the server answers 404, and without a plan the page breaks. With a guarded reload the tab gets the new HTML and then the right file.',
      svg: `<g class="step-frame" data-caption="Step 1: at 9:00 a pupil opens the app. The main file contains the names of all the other files, for example stats-4f9a.js. The pupil does not need that one yet.">${fr([['main-22.js', M], ['knows stats-4f9a.js', S]], 'f-blue', [['main-22.js', M], ['stats-4f9a.js', M]], 'f-green', ['the lessons'], 'f-green', '')}</g>
        <g class="step-frame" data-caption="Step 2: at 9:30 the team releases a new version. The content of the statistics has changed, so its file has a new name. The old files are deleted. The open tab does not notice anything.">${fr([['main-22.js', M], ['knows stats-4f9a.js', S]], 'f-blue', [['main-23.js', M], ['stats-b71c.js', M]], 'f-orange', ['the lessons'], 'f-green', '')}</g>
        <g class="step-frame" data-caption="Step 3: at 9:40 the pupil clicks on Statistics. The old main file asks for the only name it knows.">${fr([['import(', M], ['stats-4f9a.js)', M]], 'f-yellow', [['main-23.js', M], ['stats-b71c.js', M]], 'f-orange', [['loading…', 'd-dim']], 'f-yellow', 'ask')}</g>
        <g class="step-frame" data-caption="Step 4: the server does not have this file any more. The promise is rejected, and lazy throws the error. Without an error boundary the whole page would now be white.">${fr([['the import fails', 'd-bad'], ['lazy throws', S]], 'f-red', [['404', 'd-mono d-bad'], ['no such file', S]], 'f-red', [['a broken page', 'd-bad']], 'f-red', 'bad')}</g>
        <g class="step-frame" data-caption="Step 5: with a plan, the app recognises the error, notes the time, and reloads the page once. The address is already /statistics, so the pupil does not land on the start page.">${fr([['note: 9:40', M], ['reload', S]], 'f-yellow', [['main-23.js', M], ['stats-b71c.js', M]], 'f-orange', [['a short reload', 'd-dim']], 'f-yellow', 'ask')}</g>
        <g class="step-frame" data-caption="Step 6: the new HTML names the new main file, and that one knows the right name. The statistics load. The pupil has seen a page that loaded a little slowly.">${fr([['main-23.js', M], ['knows stats-b71c.js', S]], 'f-green', [['main-23.js', M], ['stats-b71c.js', M]], 'f-green', ['the statistics'], 'f-green', 'ok')}</g>
        <g class="step-frame" data-caption="Step 7: better still, the old files stay on the server for a few days. Then the click at 9:40 simply works, and the pupil gets the new version at the next visit.">${fr([['main-22.js', M], ['knows stats-4f9a.js', S]], 'f-blue', [['stats-4f9a.js', M], ['stats-b71c.js', M], ['both are kept', S]], 'f-green', ['the statistics'], 'f-green', 'ok')}</g>`
    }],
    bigPicture: [
      'A build tool follows every `import` from the start file and packs everything it finds. That is convenient, and it means that a single import of a chart library makes the whole app heavier, for everybody, also for those who never see a chart.',
      { figure: 'sizes' },
      'It is not only about downloading. A phone also has to read and run the code, and while it does so the page does not react. A dynamic `import()` tells the build tool: "Make a cut here." What is behind it becomes a file of its own.'
    ],
    stepsIntro: ['The app is `lingo.example` with three pages: `/lessons`, `/statistics` and `/teachers`. More than 90% of the visits begin with the lessons. The numbers belong to this example. Measure your own.'],
    steps: [
      {
        title: 'cut where the user already waits',
        body: [
          'Where should the cuts be? A change of page is the best place. The user has clicked, expects something new, and accepts a short moment. And a page brings a lot of code with it that nothing else needs.',
          'The second good place is a **heavy part that few people open**: an editor, a map, a PDF viewer, a dialog with charts.',
          'A small button is a bad place. Each chunk is a request of its own, it compresses worse, and it needs a waiting state. If you cut a 2 KB component out, you pay more than you save.',
          { table: { title: 'Is a cut worth it here?', head: ['Part', 'Size', 'Cut?'], rows: [['The statistics page with charts', '240 KB, few visitors', 'Yes, first of all'], ['The teachers\' area', '90 KB, other people', 'Yes'], ['An editor inside a dialog', '120 KB, on demand', 'Yes, load it when the dialog opens'], ['The lessons page', '60 KB, nearly everyone', 'No, it is the first page'], ['A star rating', '2 KB', 'No']] } }
        ]
      },
      {
        title: 'leave the first page alone',
        body: [
          'Many projects make **all** routes lazy, because it looks tidy. For the page where people arrive that is a step backwards.',
          { figure: 'first' },
          'The browser first has to load and run `main.js` before it learns that it needs `lessons.js`. The two files come one after the other, and the largest content on the page appears later.',
          'So import the entry page in the ordinary way. If people arrive on different pages, let a framework decide per route. It knows from the address which chunk is needed and can put it into the HTML at once.'
        ]
      },
      {
        title: 'call lazy once, at the top of the file',
        body: [
          '`lazy(() => import("./Statistics"))` returns a component. It loads nothing yet. Only when React wants to render it for the first time does it call your function. `<Suspense>` above it shows the fallback until the file is there.',
          { figure: 'scope' },
          'If you write the call inside a component, each render makes a **new** component type. React takes it for something else, removes the old one with all its state, and starts again. The file itself comes from the cache, so you see only a flicker and fields that empty themselves. That makes the mistake hard to find.',
          '`lazy` expects a default export. For a named one, translate it: `import("./Statistics").then(m => ({ default: m.Statistics }))`.'
        ]
      },
      {
        title: 'keep the old page while the new one is coming',
        body: [
          'With a plain state change, React replaces the page at once with the fallback. After 80 milliseconds the real page appears. The user has seen two changes instead of one, and it feels nervous.',
          { figure: 'wait' },
          'If you mark the change as a **transition**, React keeps the old page until the new one can be shown. `useTransition` also gives you `isPending`, so you can make the link pale or show a thin bar at the top. Many routers do this for you. Look it up before you build it.',
          'The fallback is still needed, for the first visit and for direct links. Give it the shape of the page, with a heading and grey areas, so that nothing jumps when the content comes.'
        ]
      },
      {
        title: 'load before the click',
        body: [
          'Between the moment when the mouse reaches a link and the click there are often one to three hundred milliseconds. On a keyboard it is similar between focus and Enter. That is time for a present.',
          'Keep the load function in a variable, `const loadStats = () => import("./Statistics")`, and call it on `pointerenter` and `focus`. `lazy(loadStats)` uses the same function later. The browser loads a module only once, so the second call simply gets the result.',
          'On a phone there is no hover. There you can load when the link becomes visible, or when the page has been quiet for a moment. Be sparing: whoever loads **everything** in advance has undone the split. Skip it when the user has asked for less data (`navigator.connection?.saveData`).'
        ]
      },
      {
        title: 'expect that a file is gone',
        body: [
          'In tests everything is there. In real life a tab stays open for days, and in the meantime you have released three times.',
          { stepper: 'release' },
          'The error has different names. webpack calls it `ChunkLoadError`, and in Vite the browser reports something like "Failed to fetch dynamically imported module". Vite also fires the event `vite:preloadError` on `window`, so you can react in one place.',
          'A retry with the same component does not help. `lazy` remembers the failure and throws the same error again. And a file that has been deleted will not come back. What helps is the new HTML, which means a reload.'
        ]
      },
      {
        title: 'reload once, and only once',
        body: [
          'The simple repair is `window.location.reload()`. It is also dangerous. If the reason is not a release but a broken server or a firewall, the page reloads, fails, reloads, and so on, for thousands of people at once.',
          { figure: 'retry' },
          'So note in `sessionStorage` when you last reloaded for this reason. If that was less than a minute ago, show a message with a button. An error boundary around the page is the right place for it.',
          'A reload has a price: whatever the user has typed is gone. It happens just after a change of page, so there is usually nothing open. If there is, for example a draft in a side panel, save it first or ask.',
          'The better half of the solution is on the server. **Keep the old files** for a few days, longer than most tabs live. And send the HTML with `Cache-Control: no-cache`, otherwise even a reload may name the old files.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order in which to work' },
      { ordered: ['Look at the bundle with an analyser. What is large, and which page needs it?', 'Cut at the pages, except for the first one.', 'Cut out heavy libraries that need a click before they are used.', 'Give each cut a fallback in the right shape, and an error boundary.', 'Mark page changes as transitions, and load on hover and focus.', 'Keep old files on the server, and add the guarded reload.', 'Set a limit for the size of the first load in CI, so that it does not grow again.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: measure the real gain, look for waterfalls behind the cut, plan releases with open tabs in mind, and protect the result with a budget.',
    staffPoints: [
      { title: 'Measure the visit, not the file', body: [
        'A smaller `main.js` is a promise. The question is whether the page becomes visible and usable earlier on a slow phone. Compare LCP and INP for real users before and after the change, for the first page as well as for the pages you split off.',
        { callout: { kind: 'staff', paras: ['Say who pays. 330 KB less for 90% of the visits is a clear gain. In return, the first opening of the statistics becomes a little slower for 6%. With prefetching they hardly notice. A split that nobody can express in such numbers was probably not worth it.'] } }
      ] },
      { title: 'Look behind the cut', body: [
        'It often looks like this: the statistics page loads, then it renders a lazy tab, which loads, and then the tab loads a lazy chart, and the chart fetches its data. Four steps, one after the other, each of them harmless on its own.',
        'Start everything that you already know at the click: the chunk **and** the data. Routers with loaders do this. If a page always needs the chart, do not cut it out a second time.'
      ] },
      { title: 'A release does not end when the build is green', body: [
        'For hours after a release, two versions of your app talk to the same server. That concerns the files, but also the API: an old tab still sends the old format. Keep both compatible for a while.',
        'You can also show a quiet hint, "A new version is available", as soon as a tab notices that it is old, and reload at the next change of page. That is friendlier than waiting for the error. Count the chunk errors per release. If the number rises, you see at once that files were deleted too early.'
      ] },
      { title: 'Put a limit on it', body: [
        'A year later someone adds one import to the main file, and the charts are back in it. Nobody notices, because nothing breaks.',
        { callout: { kind: 'staff', paras: ['Let CI check the size of the first load and fail if it grows by more than, say, 10 KB without a comment. The guide on performance budgets shows how. A shared file such as `utils/index.js`, which exports everything, is the most common way in which a cut is lost. The analyser shows it, a code review does not.'] } }
      ] }
    ],
    walks: [
      { label: 'pages.js: the cuts in one place', lang: 'js',
        code: `// pages.js: every load function has a name, so that it can be used twice
import { lazy } from 'react';

export { Lessons } from './Lessons'; // the first page stays in the main file

const loadStatistics = () => import('./Statistics');
const loadTeachers = () => import('./Teachers').then(m => ({ default: m.Teachers }));

export const Statistics = lazy(loadStatistics);
export const Teachers = lazy(loadTeachers);

export const preload = {
  '/statistics': loadStatistics,
  '/teachers': loadTeachers
};`,
        notes: [
          '`Lessons` is a normal export. Nearly everybody needs it, so it should not cost an extra step.',
          '`lazy` is called at the top level of the file, once per page. The components are therefore the same in every render.',
          'The teachers\' page has a named export, and the `then` gives `lazy` the shape it expects.',
          'The table `preload` lets a link start the loading without knowing anything about the page behind it.'
        ] },
      { label: 'PageLink.jsx: load when the user shows interest', lang: 'jsx',
        code: `// PageLink.jsx: starts the download before the click
import { preload } from './pages';

export function PageLink({ to, onOpen, children }) {
  function warm() {
    if (navigator.connection?.saveData) return;
    preload[to]?.().catch(() => {}); // a failure here must stay silent
  }

  return (
    <a
      href={to}
      onPointerEnter={warm}
      onFocus={warm}
      onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onOpen(to);
      }}
    >
      {children}
    </a>
  );
}`,
        notes: [
          'Calling the load function several times costs nothing. After the first time the browser answers from its list of modules.',
          'The `catch` prevents an error message for something the user never asked for. If the file is really missing, the click will show it.',
          'It is a real link with an `href`. Opening it in a new tab works, and the handler keeps out of it when a modifier key is pressed.',
          '`navigator.connection` does not exist in every browser. The `?.` treats that as "no wish to save data".'
        ] },
      { label: 'App.jsx: transition, fallback and boundary', lang: 'jsx',
        code: `// App.jsx: keeps the old page until the new one is ready
export function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [isPending, startTransition] = useTransition();

  function open(to) {
    window.history.pushState(null, '', to);
    startTransition(() => setPath(to));
  }

  const Page = { '/statistics': Statistics, '/teachers': Teachers }[path] ?? Lessons;

  return (
    <>
      <Menu onOpen={open} busy={isPending} />
      <PageErrorBoundary resetKey={path}>
        <Suspense fallback={<PageSkeleton />}>
          <main aria-busy={isPending}><Page /></main>
        </Suspense>
      </PageErrorBoundary>
    </>
  );
}`,
        notes: [
          '`startTransition` marks the change as not urgent. While the file is loading, React keeps showing the old page, and `isPending` is `true`.',
          'The address changes at once. If a reload becomes necessary, the user lands on the page they wanted.',
          'The boundary gets `resetKey={path}` and not `key={path}`. A new `key` would build a new boundary and a new Suspense for each path, and a **new** Suspense shows its fallback even in a transition. The spinner would be back.',
          'In a real app a router does most of this. The four parts remain the same: a transition, a skeleton, a boundary, and a table of pages. The handler for the Back button is missing here too.'
        ] },
      { label: 'chunk-errors.js: one reload, no loop', lang: 'js',
        code: `// chunk-errors.js: a missing file leads to one reload at most
const KEY = 'reloaded-for-chunk';
const MINUTE = 60_000;

export function isChunkError(error) {
  return error?.name === 'ChunkLoadError' ||
    /dynamically imported module|Importing a module script failed/i.test(error?.message ?? '');
}

export function reloadOnce(now = Date.now()) {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (now - last < MINUTE) return false;
    sessionStorage.setItem(KEY, String(now));
  } catch {
    return false; // no storage, so no way to stop a loop
  }
  window.location.reload();
  return true;
}

// Vite reports failed chunks here, before React sees them
window.addEventListener('vite:preloadError', event => {
  if (reloadOnce()) event.preventDefault();
});`,
        notes: [
          'The messages differ between browsers, so the test looks for parts of them. They are not part of any standard and can change. Log what you do not recognise.',
          '`sessionStorage` belongs to one tab. Another tab may reload on its own account.',
          'If storage is blocked, the function does not reload at all. A message with a button is better than a loop that nobody can stop.',
          'In the error boundary of the page, call `isChunkError(error) && reloadOnce()` and otherwise show the message. Report the event in both cases.'
        ] }
    ],
    demos: [
      {
        title: 'The same click, four ways',
        intro: 'Go to the statistics and back. The file takes 900 ms the first time. Choose what the app does with this time.',
        markup: `<div class="demo-controls"><label>The app <select class="ls-mode"><option value="naive">shows a spinner at once</option><option value="transition">uses a transition</option><option value="prefetch">loads on hover and focus, with a transition</option><option value="inside">calls lazy inside the component</option></select></label><button type="button" class="ls-reset">Empty the cache</button></div>
          <div class="demo-stage"><p><button type="button" class="ls-lessons">Lessons</button> <button type="button" class="ls-stats">Statistics</button></p><div class="ls-page"></div></div><p class="demo-readout ls-read" aria-live="polite"></p>`,
        css: '.ls-page{min-height:104px;border-radius:8px;padding:8px 2px;transition:opacity .15s}.ls-page.is-pale{opacity:.45}.ls-page input{max-width:220px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let page, loaded, pending, clicked, turn = 0, note = '';
          const load = () => { if (!loaded) { const mine = turn; loaded = new Promise(r => setTimeout(() => { if (mine === turn) r(true); }, 900)); loaded.then(() => { loaded.done = true; }); } return loaded; };
          function showLessons() { page = 'lessons'; G.put($('.ls-page'), G.el('p', {}, 'Ten words for today: bread, bridge, brother…')); }
          function showStats() {
            page = 'stats'; const input = G.el('input', { type: 'text', 'aria-label': 'Note about this week' }); input.value = note;
            input.addEventListener('input', () => {
              if ($('.ls-mode').value !== 'inside') { note = input.value; return; }
              note = ''; G.put($('.ls-page'), G.el('p', {}, 'Loading…'));
              setTimeout(() => { if (page === 'stats') { showStats(); G.put($('.ls-read'), 'One letter, one render, and a new component type. The field started again, and your text is gone.'); } }, 120);
            });
            G.put($('.ls-page'), G.el('p', {}, 'You practised on 5 of 7 days.'), G.el('label', {}, 'Note about this week ', input));
          }
          async function openStats() {
            if (page === 'stats' || pending) return;
            clicked = performance.now(); const mode = $('.ls-mode').value, mine = turn, ready = loaded && loaded.done; pending = true;
            if (!ready) { if (mode === 'naive' || mode === 'inside') G.put($('.ls-page'), G.el('p', {}, 'Loading…')); else $('.ls-page').classList.add('is-pale'); G.put($('.ls-read'), 'Waiting for the file…'); }
            await load(); if (mine !== turn) return;
            pending = false; $('.ls-page').classList.remove('is-pale'); showStats();
            const ms = Math.round((performance.now() - clicked) / 10) * 10;
            G.put($('.ls-read'), mode === 'inside' ? 'The page is there. Now type something into the field.' : ms < 50 ? 'The page was there at once, because the file had already been loaded.' : 'It took ' + ms + ' ms after the click' + (mode === 'naive' ? ', and all that time you saw a spinner.' : ', and the old page stayed until then.'));
          }
          function reset() { turn++; loaded = null; pending = false; note = ''; $('.ls-page').classList.remove('is-pale'); showLessons(); G.put($('.ls-read'), 'The cache is empty. Click on Statistics.'); }
          const warm = () => { if ($('.ls-mode').value === 'prefetch') load(); };
          $('.ls-stats').addEventListener('pointerenter', warm); $('.ls-stats').addEventListener('focus', warm); $('.ls-stats').addEventListener('click', openStats);
          $('.ls-lessons').addEventListener('click', () => { if (pending) return; showLessons(); G.put($('.ls-read'), 'Back on the lessons. The file for the statistics stays loaded.'); });
          $('.ls-reset').addEventListener('click', reset); $('.ls-mode').addEventListener('change', reset); reset();
        },
        read: 'With loading on hover, rest on the button for a moment before you click. The time has not disappeared. It has moved to a place where you do not notice it.'
      },
      {
        title: 'Survive a release',
        intro: 'The tab is open and knows the old file names. Release a new version and then open the statistics. The numbers show how often the page has reloaded.',
        markup: `<div class="demo-controls"><label>When a file is missing, the app <select class="lr-plan"><option value="none">does nothing special</option><option value="blind">always reloads</option><option value="once">reloads once a minute at most</option></select></label><label><span>Old files are kept</span><input type="checkbox" class="lr-keep"></label></div>
          <div class="demo-controls"><button type="button" class="lr-release">Release a new version</button><button type="button" class="lr-outage">Break the file server</button><button type="button" class="lr-open">Open the statistics</button><button type="button" class="lr-reset">Start again</button></div>
          <div class="demo-stage"><p>The tab knows: <strong class="lr-tab"></strong></p><p>The server has: <strong class="lr-server"></strong></p><ol class="lr-log"></ol></div><p class="demo-readout lr-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s), name = v => 'stats-v' + v + '.js';
          let tab, server, down, marked, log;
          const files = () => down ? [] : $('.lr-keep').checked ? Array.from({ length: server }, (_, i) => name(i + 1)) : [name(server)];
          function draw(note) { G.put($('.lr-tab'), name(tab)); G.put($('.lr-server'), files().join(', ') || 'nothing, it is down'); G.put($('.lr-log'), log.map(l => G.el('li', {}, l))); G.put($('.lr-read'), note); }
          function reset() { tab = server = 1; down = marked = false; log = []; draw('The tab and the server have the same version.'); }
          $('.lr-release').addEventListener('click', () => { server++; marked = false; log = ['version ' + server + ' is released']; draw('The open tab has not noticed anything.'); });
          $('.lr-outage').addEventListener('click', () => { down = true; marked = false; log = ['the file server stops answering']; draw('No file can be loaded now.'); });
          $('.lr-open').addEventListener('click', () => {
            const plan = $('.lr-plan').value; let reloads = 0; log = [];
            for (;;) {
              log.push('ask for ' + name(tab));
              if (files().includes(name(tab))) { log.push('200, the page is shown'); draw(reloads ? 'It worked after ' + reloads + ' reload.' : 'It worked without a reload.'); return; }
              log.push('404 or no answer');
              if (plan === 'none') { draw('The user sees an error and does not know why.'); return; }
              if (plan === 'once' && marked) { log.push('already reloaded, show a message'); draw('No loop: the user sees a message and a button.'); return; }
              if (reloads === 6) { log.push('… and so on'); draw('Endless loop: the page reloads again and again, for every visitor.'); return; }
              marked = true; reloads++; tab = down ? tab : server; log.push('reload ' + reloads);
            }
          });
          $('.lr-reset').addEventListener('click', reset); $('.lr-plan').addEventListener('change', reset); $('.lr-keep').addEventListener('change', () => draw('The list of files has changed.')); reset();
        },
        read: 'After a release, "always reloads" and "once a minute" look the same. Only when the server is down do you see the difference, and then it is too late to change the code.'
      }
    ],
    mistakes: [
      { wrong: 'The more chunks, the faster the app.', right: 'Each chunk is a request with a waiting state. Cut at pages and heavy libraries, and leave small components together.' },
      { wrong: 'For consistency all routes are lazy, including the start page.', right: 'The start page then needs one more step before anything is visible. Import it normally.' },
      { wrong: 'I call `lazy` inside the component, because I need a prop for the path.', right: 'Each render creates a new type, and the page loses its state. Create all variants at the top of the file and choose between them.' },
      { wrong: '`lazy(() => import("./Teachers"))` works with any export.', right: 'It needs a default export. For a named one, return `{ default: m.Teachers }`.' },
      { wrong: 'If a chunk fails, the user can press Try again.', right: '`lazy` remembers the failure, and a deleted file does not come back. After a release only new HTML helps.' },
      { wrong: 'I reload on every chunk error, that has always worked.', right: 'It works after a release. In an outage it is an endless loop. Remember the last reload and stop.' },
      { wrong: 'The main file is 60% smaller, so we are done.', right: 'Check LCP and INP of real users, count chunk errors after each release, and put a size limit into CI.' }
    ],
    say: [
      'I start with the pages, because a change of page is where users accept a short wait, and a page brings most of the code that others do not need. After that come heavy libraries behind a click. I do not split the first page, because the browser would load the main file, run it, and only then discover the next one.',
      'I call lazy at the top of the module. Inside a component it would return a new type in every render, and React would remove the page and lose its state. Around it I put Suspense with a skeleton, and an error boundary.',
      'To make it feel instant, I keep the load function in a variable and call it on hover and focus. And I change the page in a transition, so the old page stays visible until the new one is ready.',
      'Then there are open tabs. After a release, the old main file asks for a chunk that no longer exists. I keep old files on the server for some days and send the HTML with no-cache. If a chunk still fails, I reload once, note that in sessionStorage, and otherwise show a message, so there is no loop.'
    ],
    follow: [
      ['Which size should a chunk have?', 'There is no magic number. I would not make a chunk that is only a few kilobytes, because the request costs more than it saves. I look at what a page needs in total and how many steps it takes to get it. With HTTP/2 several files at once are fine, but a chain of files is not. The analyser and a recording on a slow connection tell me more than a rule.'],
      ['How do you split a library that two lazy pages share?', 'The build tool puts shared modules into a common chunk by itself, and both pages load it in parallel with their own. I check that it does not end up in the main file. Grouping by hand is possible, but I am careful, because a group that is too large makes every page load things it does not need. I would do it only for something that is large and changes rarely.'],
      ['Does this work with server rendering?', 'Yes, `lazy` with Suspense works with streaming on the server, and frameworks add the right files to the HTML. In Next.js the routes are split automatically, and `next/dynamic` is there for parts inside a page. What does not work is a component that needs `window` on the server. I would load it only in the browser and reserve its space.'],
      ['What about users who are offline?', 'A chunk that was never loaded cannot be opened. A service worker can store all chunks after the first visit, which is good for an app that is used on trains. It brings its own questions about releases, because now the old version lives even longer. I would do it only if working offline is a real requirement.'],
      ['How would you test the chunk error?', 'In an end-to-end test I block the request for one chunk and click the link. I check that the page reloads once, and that a message appears the second time. For the release itself, I load the app, deploy a new build in a test environment, and continue clicking in the old tab. It takes ten minutes and finds problems with the API as well. I would do it by hand before the first release and automate the blocked request.']
    ],
    quiz: [
      ['The start page is lazy, and the main file has become smaller by 60 KB. Why does the page appear later?', 'Because of the extra step. The browser learns about the page file only after it has loaded and run the main file.'],
      ['A search field on a lazy page loses its text whenever the parent renders. Where do you look?', 'For a `lazy` call inside the parent. It makes a new type in each render, and the page starts from the beginning.'],
      ['The mouse rests on a link for 200 ms, and the chunk needs 500 ms. How long does the user wait after the click?', 'About 300 ms. The loading began at the hover. With a transition the old page stays visible during that time.'],
      ['A colleague calls `loadStatistics()` on hover, and `lazy(loadStatistics)` calls it again. Is the file loaded twice?', 'No. The browser keeps one entry per module, and the second call gets the same one.'],
      ['After a release, 2% of the sessions report "Failed to fetch dynamically imported module". A week later it is 0.1%. What happened, and what would you change?', 'Old tabs asked for deleted files, and with time those tabs were closed. Keep the old files for several days, and add the guarded reload.'],
      ['The page reloads once after a chunk error, and the error is still there, although the new files are on the server. What do you check?', 'The cache headers of the HTML. If the HTML itself comes from a cache, it still names the old files.'],
      ['A page of 90 KB is split off. 95% of all visitors open it in every session. A good cut?', 'Hardly. Nearly everybody pays for it anyway, now with an additional step. Look for something that is large **and** rarely used.']
    ],
    takeaways: [
      'Cut at pages first, and then at heavy libraries that need a click.',
      'Keep the first page in the main file, or it needs one step more.',
      'Call `lazy` once at the top of a file, never while rendering.',
      'Use a transition to keep the old page, and a skeleton for direct visits.',
      'Start the download on hover and focus, and respect the wish to save data.',
      'After a release, old tabs ask for files that no longer exist, so keep these files for some days.',
      'Reload at most once for a missing file, and otherwise show a message.',
      'Guard the result with a size limit in CI and with numbers from real users.'
    ],
    related: ['error-boundaries-suspense', 'lazy-loading-code-splitting', 'use-client-bundle-bloat', 'lighthouse-ci-pipeline', 'vite-dev-works-build-breaks'],
    staff: [
      'State who gains and who pays: kilobytes saved for the many, one more wait for the few.',
      'Look for chains of lazy parts, and start the chunk and its data together at the click.',
      'Plan for two versions at once after each release, in the files and in the API.',
      'Let CI fail when the first load grows, because one careless import undoes the cut.'
    ],
    sources: [
      ['React Docs: lazy', 'https://react.dev/reference/react/lazy'],
      ['React Docs: Suspense, preventing already revealed content from hiding', 'https://react.dev/reference/react/Suspense#preventing-already-revealed-content-from-hiding'],
      ['Vite Docs: Load Error Handling', 'https://vite.dev/guide/build.html#load-error-handling'],
      ['MDN: import()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import']
    ],
    portal: {
      good: [
        'Split at pages and heavy libraries, not at the first page. Call `lazy` at the top of the file, load on hover and focus, and switch in a transition.',
        'After a release old tabs miss their files: keep these for some days, and reload once at most, guarded by `sessionStorage`.'
      ],
      code: { lang: 'jsx', tags: ['react', 'performance', 'bundlers'], src: "const loadStats = () => import('./Statistics');\nconst Statistics = lazy(loadStats); // once, at the top of the file\n// <a onPointerEnter={loadStats} onFocus={loadStats} …>" }
    }
  });
})();
