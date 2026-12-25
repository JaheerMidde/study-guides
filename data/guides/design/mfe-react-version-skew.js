(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the shell and three parts, each with the versions it can live with.
  const fr = (sh, a, b, c, line, k = 'd-dim') => `${[['shell', sh, 14], ['programme', a, 190], ['archive', b, 366], ['requests', c, 542]].map(([n, [t, col], x]) => B(x, 20, 164, 62, col, [n, 'd-bold d-small'], [t, M])).join('')}${T(360, 118, line, k + ' d-small d-mid')}`;

  registerGuide('mfe-react-version-skew', {
    schema: 2,
    id: 'mfe-react-version-skew', track: 'design', order: 27, level: 'Hard',
    title: 'React version skew across federated remotes: singleton negotiation and upgrade waves',
    concepts: ['microfrontends', 'react', 'bundling', 'architecture'],
    verified: '2026-12-25',
    goal: 'The website of Radio Saltwind consists of a shell with the player and of parts from three teams. One Tuesday, the team for the programme updated React in its part, from 19.3.0 to 19.3.1, a tiny step. After that, the whole website was white, also the player, although nobody had touched the shell. By the end of this guide you will be able to explain how that can happen, set up the sharing so that it cannot, and move from React 18 to 19 without all teams having to do it on the same day.',
    question: ['Several teams release parts of one page separately, all with React. How do you make sure that there is only one React on the page? What happens if the versions differ? And how do all of them get to the next major version?'],
    ask: [
      'Why does a **second copy** of React break hooks, even if it is exactly the same version?',
      'A part brings a **newer** React than the shell. Who wins?',
      '`singleton: true` is set, and the page crashes all the same. How?',
      'One team cannot do the upgrade before spring. Does everybody **wait**?'
    ],
    plain: 'Several programs on one page use the same library, but perhaps in different versions. Which one is used, what goes wrong, and how do you change the version step by step?',
    expects: [
      'That you know **why** hooks need the same React as the one that draws.',
      'That you do not think of `singleton` as a guarantee, and know who **offers** which version.',
      'That `react` and `react-dom` belong **together**, down to the last digit.',
      'That the upgrade goes in **waves**, with the shell last.',
      'That there is a way out for stragglers, with its **price**.'
    ],
    words: [
      ['Shell', 'The app that loads the parts. Also called host.'],
      ['Part', 'A piece of the page with its own release. Also called remote.'],
      ['Module Federation', 'A feature of webpack and Rspack by which one build loads modules from another at run time.'],
      ['Share scope', 'A list in the page of who offers which library in which version.'],
      ['`singleton`', 'From this library, only one version may be taken from the list. The highest one.'],
      ['`requiredVersion`', 'Which versions my code can live with, for example `^19.0.0`.'],
      ['`strictVersion`', 'If the version does not fit: throw an error instead of a warning.'],
      ['`import: false`', 'I do not bring this library along. I only take what is offered.'],
      ['Dispatcher', 'A place inside of the package `react` at which `react-dom` puts the real hooks while it draws.'],
      ['Skew', 'The state in which parts of one system have different versions.'],
      ['Island', 'In this guide: a part that draws in its own box with its own React.'],
      ['Wave', 'A step of an upgrade that is finished before the next one begins.']
    ],
    prereqs: [['mfe-remote-entry-contracts', 'how a part gets into the page'], ['mfe-fault-isolation-degradation', 'what happens if a part breaks'], ['rules-of-hooks', 'how hooks are found and counted']],
    analogy: {
      title: 'one conductor',
      paras: [
        'The orchestra of the radio plays with one conductor. The musicians look over and know where they are. If somebody has put a television with **another** conductor in front of the violins, they look there. It is even the same conductor, only recorded yesterday. The violins wait for a sign that never comes. That is a second copy of React: the same, but not the one that is conducting now.',
        'On that Tuesday, something else happened. The violins had sent a newer conductor, and the hall has a rule: only one, and it is the newest. So the newer one took the stand. But the old conductor\'s assistant was still there, and the two only work together if they come from the same house on the same day. The concert did not begin at all.'
      ]
    },
    figures: [
      {
        id: 'dispatcher', viewBox: '0 0 720 218', title: 'Why hooks need the same copy',
        desc: 'React-dom puts the hooks into the place in copy A of react before it calls a component. The programme part has imported useState from copy B. In copy B, the place is empty: null. So: Cannot read properties of null, reading useState.',
        caption: '`useState` itself does almost nothing. It looks in **its own** package for who is drawing now.',
        svg: `${B(14, 20, 170, 56, 'f-blue', ['react-dom', 'd-bold d-small'], ['draws the page', S])}${A('M184 40 H266', '-good')}${T(225, 30, 'puts in', S + ' d-mid')}${B(270, 14, 200, 70, 'f-green', ['react, copy A', 'd-bold d-small'], ['place: real hooks', M])}${B(270, 128, 200, 70, 'f-red', ['react, copy B', 'd-bold d-small'], ['place: null', M])}${B(536, 20, 170, 56, 'f-green', ['player', 'd-bold d-small'], ['useState from A', S])}${B(536, 134, 170, 56, 'f-red', ['programme', 'd-bold d-small'], ['useState from B', S])}${A('M536 48 H474', '-good')}${A('M536 162 H474', '-bad')}${L('M99 76 V163 H262', 'd-line d-dash')}${T(180, 184, 'knows nothing of B', S + ' d-mid')}`
      },
      {
        id: 'highest', viewBox: '0 0 720 226', title: 'That Tuesday',
        desc: 'The shell offers react 19.3.0 and react-dom 19.3.0. The programme part offers react 19.3.1, because it only uses react. The highest wins, separately for each package: react 19.3.1, react-dom 19.3.0. React-dom compares and throws: Incompatible React versions.',
        caption: 'Webpack only offers what a part really **uses**. The part never used `react-dom`, so it only sent one half.',
        svg: `${B(14, 20, 190, 80, 'f-blue', ['shell offers', 'd-bold d-small'], ['react 19.3.0', M], ['react-dom 19.3.0', M])}${B(14, 128, 190, 80, 'f-yellow', ['programme offers', 'd-bold d-small'], ['react 19.3.1', M])}${A('M204 60 H272')}${A('M204 168 L272 100')}${B(276, 48, 190, 86, 'f-grey', ['the highest wins', 'd-bold d-small'], ['react 19.3.1', M], ['react-dom 19.3.0', M])}${A('M466 90 H518', '-bad')}${B(522, 48, 184, 86, 'f-red', ['Incompatible', 'd-bold d-small'], ['React versions', 'd-bold d-small'], ['the page stays white', S])}${T(490, 186, 'each package is chosen by itself', S + ' d-mid')}`
      },
      {
        id: 'nobring', viewBox: '0 0 720 178', title: 'Only the shell brings a React',
        desc: 'The shell offers react and react-dom in exactly one version. The parts have import false: they offer nothing and only take. No part can change the React of the page any more.',
        caption: 'Tried out: with `import: false` in the part, the same build with 19.3.1 ran without trouble on the 19.3.0 of the shell.',
        svg: `${B(14, 52, 210, 72, 'f-green', ['shell', 'd-bold d-small'], ['react + react-dom', M], ['one version, both the same', S])}${[['programme', 24], ['archive', 74], ['requests', 124]].map(([n, y]) => `${B(520, y, 186, 38, 'f-blue', [`${n}: only takes`, R])}${A(`M224 88 L516 ${y + 19}`, '-good')}`).join('')}${T(360, 34, 'import: false', M + ' d-mid')}`
      },
      {
        id: 'waves', viewBox: '0 0 720 186', title: 'From 18 to 19 in four waves',
        desc: 'Wave 1: all go to 18.3 and work through its warnings. Wave 2: each part is tested with 18 and 19, in its own time. Wave 3: once all are ready, the shell moves, first for a few visitors. Wave 4: clear away what was only for 18.',
        caption: 'The parts can do wave 2 in **any order** and take as long as they need. Only wave 3 is one moment for all, and it needs no release from any part.',
        svg: `${[['1  warnings', 'all on 18.3', 'f-grey', 'nothing changes'], ['2  both', 'tested with 18 and 19', 'f-yellow', 'each team by itself'], ['3  the shell', '18.3 becomes 19', 'f-blue', '1 of 100 visitors first'], ['4  clear up', '18 is gone', 'f-green', 'new things allowed']].map(([a, b, c, d], i) => `${B(14 + i * 178, 40, 158, 70, c, [a, 'd-bold d-small'], [b, S])}${i < 3 ? A(`M${172 + i * 178} 75 H${188 + i * 178}`) : ''}${T(93 + i * 178, 136, d, S + ' d-mid')}`).join('')}`
      },
      {
        id: 'island', viewBox: '0 0 720 184', title: 'An island for the straggler',
        desc: 'The shell with React 19 has an empty box. The part requests brings its own React 18 with react-dom and exports a function mount. Shell and part only exchange plain values and functions. Costs about 69 kilobytes. No common context, no common Suspense.',
        caption: 'No component crosses the border, only a function call. So the two Reacts never meet. The price: about **69 KB** more, compressed.',
        svg: `${B(14, 20, 330, 144, 'f-blue', ['']) }${T(179, 44, 'shell, React 19', 'd-bold d-small d-mid')}<rect class="f-none" x="44" y="62" width="270" height="86" rx="6"/>${T(179, 110, 'an empty box', S + ' d-mid')}${B(470, 20, 236, 144, 'f-yellow', ['requests', 'd-bold d-small'], ['its own React and react-dom', R], ['mount(box, values)', M], ['update(values), unmount()', M])}${A('M466 104 H318', '-good')}${T(407, 92, 'draws in it', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'plan', viewBox: '0 0 720 128', title: 'Half a year at Radio Saltwind',
      desc: 'Seven frames with the shell and three parts and the React versions they know. 1: all 18.2. 2: all 18.3. 3: programme knows 18 and 19. 4: archive too. 5: requests cannot, becomes an island. 6: shell to 19. 7: cleared up.',
      svg: `<g class="step-frame" data-caption="Step 1: January. The shell brings React 18.2, and all take it. Nobody has a React of their own any more, that was the first task after the Tuesday.">${fr(['brings 18.2', 'f-blue'], ['18', 'f-grey'], ['18', 'f-grey'], ['18', 'f-grey'], 'one React, brought by the shell')}</g>
        <g class="step-frame" data-caption="Step 2: the shell moves to 18.3. It does the same as 18.2, and warns about everything that will be missing in 19. Each team gets a list with its own warnings.">${fr(['brings 18.3', 'f-blue'], ['18, 4 warnings', 'f-grey'], ['18, 31 warnings', 'f-grey'], ['18, 212 warnings', 'f-grey'], 'now one knows how much work it is')}</g>
        <g class="step-frame" data-caption="Step 3: the programme team is quick. Its tests run twice in the pipeline, with 18.3 and with 19. It is released as usual, and on the page it still gets 18.3.">${fr(['brings 18.3', 'f-blue'], ['18 and 19', 'f-green'], ['18', 'f-grey'], ['18', 'f-grey'], 'ready, and nobody has noticed', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: March. The archive follows. One old library for tables was in the way, and was replaced.">${fr(['brings 18.3', 'f-blue'], ['18 and 19', 'f-green'], ['18 and 19', 'f-green'], ['18', 'f-grey'], 'two of three', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: the requests team has no time before summer. So its part becomes an island: it brings its own React 18 and draws in its own box. It is heavier, but nobody waits.">${fr(['brings 18.3', 'f-blue'], ['18 and 19', 'f-green'], ['18 and 19', 'f-green'], ['own 18', 'f-yellow'], '69 KB more, with an end date', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the check says that nobody is in the way. The shell moves to 19, first for one visitor in a hundred. No part is released for this. If something is wrong, one goes back in a minute.">${fr(['brings 19.3', 'f-green'], ['gets 19.3', 'f-green'], ['gets 19.3', 'f-green'], ['own 18', 'f-yellow'], 'one switch, in one place', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: July. The requests part has moved as well, and the island is taken away. Now the tests with 18 are deleted, and everybody may use what only exists in 19.">${fr(['brings 19.3', 'f-green'], ['19', 'f-green'], ['19', 'f-green'], ['19', 'f-green'], 'the way is clear for new things', 'd-good')}</g>`
    }],
    bigPicture: [
      'Most libraries may exist twice on a page. Two copies of a date library cost some kilobytes, and that is it. React is different. The components of all parts sit in **one** tree, drawn by one `react-dom`, and the hooks in them have to find this `react-dom`. So there must be exactly one copy, and `react` and `react-dom` must fit together exactly.',
      { figure: 'dispatcher' },
      'Tools such as Module Federation help with this. But they only do what is configured, and the setting that stands in most examples, `singleton: true` for everybody, has a hole. Who has the hole on their page finds out on the day on which one team makes a small update.'
    ],
    stepsIntro: ['Winifred looks after the shell with the player, Benedikt after the programme. For this guide, a shell and a part were built with real webpack 5.98 and its Module Federation, and loaded into each other in thirteen variants, with React 19.3.1 and a preview version of 19.3.0. React 18 itself was not at hand. What is said about it comes from the documentation, apart from one test. The parts ran in Node with an imitated browser.'],
    steps: [
      {
        title: 'see the mistake with your own eyes',
        body: [
          'First without any sharing. Each side brings its own React 19.3.1, so the **same** version. The result: `Invalid hook call`, then `Cannot read properties of null (reading \'useState\')`. The version is not what matters. What matters is whether it is the same copy.',
          'And now the nasty part: a component **without** hooks from the second copy is drawn without trouble. So a part can live with a wrong setup for months. Then somebody adds a `useState`, and "their change" has broken the page.'
        ]
      },
      {
        title: 'understand who wins',
        body: [
          'With `singleton: true`, all sides put their React on a list, and the highest version is taken, wherever it comes from. That sounds sensible. It means: **each part can change the React of the whole page**.',
          { figure: 'highest' },
          'In the lab, this happened exactly as on that Tuesday. The list has a separate entry for each package. The part only uses `react`, so webpack only offers that. Now `react` came from the part and `react-dom` from the shell. Since version 19, `react-dom` compares both and refuses anything but an exact match.',
          'Notice what did not help: `singleton` was set, the versions fitted `^19.0.0` everywhere, and there was no warning.'
        ]
      },
      {
        title: 'only the shell brings React',
        body: [
          { figure: 'nobring' },
          'The solution is one line: `import: false` in every part. It then offers nothing and brings no copy as a reserve either. If the shell is missing, it does not run at all, which is fine: a part without a shell is of no use to anybody. For working on it alone there is a tiny shell for development.',
          'The configuration comes from one shared file, for shell and parts. If each team writes its own, one of them will have a mistake in it. By the way: it was not necessary to share `react/jsx-runtime` as well. It asks for `react`, and gets the shared one.',
          'The same rule applies to everything that has a context of its own or a state in the module: the router, a store, the component library if it uses a theme context.'
        ]
      },
      {
        title: 'warn or refuse?',
        body: [
          'If a part says `requiredVersion: \'^18.2.0\'` and the shell brings 19.3.1, then webpack gives a **warning** and carries on: "Unsatisfied version 19.3.1 from host of shared singleton module react (required ^18.2.0)". With `strictVersion: true`, loading the part fails with the same sentence.',
          'What is better? In the browser of a visitor, both are too late. Often the part would have worked with 19, and strict would have removed it for nothing. So I leave it at the warning, have it reported, and do the real check **before** the release. If a part is dangerous when it runs on the wrong version, such as a payment form, then strict, with a good replacement behind it.'
        ]
      },
      {
        title: 'waves instead of a big day',
        body: [
          { figure: 'waves' },
          'The first idea is: "On 1 March everybody changes over." Then all teams stop their work for two weeks, and in the end one of them is not ready.',
          'It is easier the other way round. The parts first learn to live with **both** versions. For this, 18.3 is the right place to begin: according to the React team it is the same as 18.2, plus warnings for what will be missing in 19. After that, the tests run with both. When all are through, the shell moves. That is a single release in a single place, and it can be taken back.',
          { callout: { kind: 'version', paras: ['Gone in React 19, among others: `ReactDOM.render`, `findDOMNode`, string refs, `defaultProps` for functions, the old context. Whoever still has the old JSX transform also has to change it. An element made by React 18 is not accepted by 19 any more. In the lab, one built by hand was refused with "A React Element from an older version of React was rendered".'] } },
          'What must not happen in between: a part uses something that only exists in 19, because it works so well on its own computer. The tests with 18 catch that.'
        ]
      },
      {
        title: 'an island for whoever cannot come along',
        body: [
          { figure: 'island' },
          'One team has no time. Or a library in its part will never learn 19. Then this part gets its own React, but in its **own** box. It no longer exports a component, but a function `mount(box, values)`. Two Reacts on one page are allowed, as long as they do not draw in the same tree.',
          'In the lab, 19.3.1 and the preview of 19.3.0 ran side by side in this way, with clicks and with new values from outside. What does not cross the border: context, `Suspense`, error boundaries. The theme has to come from CSS variables, and an error has to be reported by the part itself.',
          { stepper: 'plan' },
          'The price is about 69 KB, compressed, and the time to run it. An island therefore gets a date by which it is gone. Otherwise there are three of them next year.'
        ]
      },
      {
        title: 'check before the release, count in the page',
        body: [
          'Each part writes down in its manifest with which versions its tests have run. Before the shell moves, a small program asks everybody who is **live**, not who is in the main branch. "archive was only tested with 18.3.1" is an answer one can work with.',
          'And in the page, each part registers the React that it really got. If there are ever two different ones, a report goes out. This finds the library that somebody has built with its own React inside, before the first hook in it does.',
          { table: { title: 'What was tried, and what happened', head: ['Setup', 'Result'], rows: [
            ['Nothing shared, same version', '`Invalid hook call`'],
            ['Nothing shared, no hooks', 'Works, for now'],
            ['All `singleton`, part newer', 'Page white: versions do not match'],
            ['All `singleton`, part older', 'Works, the shell\'s React is used'],
            ['Part with `import: false`', 'Works, always the shell\'s React'],
            ['Part wants 18, gets 19', 'A warning, it goes on'],
            ['The same with `strictVersion`', 'The part is not loaded']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, many can say "with two Reacts, the hooks break, so singleton". The next question is then why, and here the sentence about the empty place in the second copy helps. And if you add that `singleton` takes the highest version, so that any part can exchange the React of the shell, you are already further than most.',
      'And ask back: why are these parts loaded at run time at all? If they were packages that are put together when building, there would be one lockfile, one React and a red pipeline instead of a white page. Loading at run time is worth it if the teams really release independently every day. For two teams and one release a week it is a lot of work for little.'
    ],
    staffIntro: 'A staff-level answer adds four things: who decides about versions, how an upgrade becomes boring, what about the other libraries, and what the end of an island looks like.',
    staffPoints: [
      { title: 'React belongs to the platform', body: [
        'Somebody has to own the shared versions: which ones there are, when they move, for how long the old one is supported. If this is nobody\'s job, then the versions are decided by whoever releases last. I would give it to the team of the shell and write down one promise: "We say it eight weeks ahead, and we never move while one of you is red in the check."'
      ] },
      { title: 'Small steps, all the time', body: [
        'A team that takes each small version within a week hardly notices the big ones. So the shell moves automatically: a bot opens the change, all parts are tested against it, and it goes to one per cent of visitors. The one who waits for two years has a project.',
        { callout: { kind: 'staff', paras: ['Also test in the other direction. Each night, the live parts are loaded into a shell with the **next** React, also with the preview versions. The errors come half a year earlier, in peace, and go to the right team. This costs one job in the pipeline.'] } }
      ] },
      { title: 'A short list of shared things', body: [
        'Whatever is shared at run time has to be upgraded together. So share only what **must** exist once: React, the router, perhaps the store. Not the date library, not the icons, not the helper functions, although "we load that twice!" is tempting. Two copies of 8 KB are cheaper than one conversation among six teams.'
      ] },
      { title: 'Newer than the shell', body: [
        'With `import: false`, the opposite problem appears: Benedikt develops with 19.3 and uses something that the shell, still on 19.1, does not have. Locally it runs, on the page it is `undefined`. So parts are built and tested against the version that is **live**. It stands in one place that all pipelines read, and not in the head of the person who set up the project.'
      ] }
    ],
    walks: [
      { label: 'share.cjs: one configuration for everybody', lang: 'js',
        code: `// @saltwind/share: one file for the shell and all parts
const packages = ['react', 'react-dom', 'react-dom/client'];

exports.shareForShell = version => Object.fromEntries(packages.map(name =>
  [name, { singleton: true, version, requiredVersion: version }]));

// import: false means: this part never offers a React of its own
exports.shareForPart = range => Object.fromEntries(packages.map(name =>
  [name, { singleton: true, import: false, requiredVersion: range }]));

// webpack.config.js of a part
// new ModuleFederationPlugin({
//   name: 'programme', filename: 'entry.js',
//   exposes: { './Tonight': './src/Tonight.js' },
//   shared: shareForPart('^18.3.0 || ^19.0.0'),
// })`,
        notes: [
          'The first two functions were used in the test. A part built with 19.3.1 took the 19.3.0 of the shell.',
          '`react-dom/client` is an entry of its own in the list. Whoever forgets it has a second `react-dom` in the bundle.',
          'The shell needs a gap before React is used: `import(\'./start.js\')` as the only line in the first file. Or `eager: true`, only in the shell.'
        ] },
      { label: 'mount.jsx: in the part with its own React', lang: 'jsx',
        code: `// In the part that brings its own React: no component goes out, only a function.
import { version } from 'react';
import { createRoot } from 'react-dom/client';
import { Requests } from './Requests.jsx';

export function mount(box, props) {
  const root = createRoot(box);
  const update = next => root.render(<Requests {...next} />);
  update(props);
  return { update, unmount: () => root.unmount(), version };
}`,
        notes: [
          'With React 18 it looks the same, `createRoot` has existed since then.',
          'This part has no `shared` at all. Its React is in its own bundle.'
        ] },
      { label: 'Island.jsx: in the shell', lang: 'jsx',
        code: `// In the shell: a place in which somebody else draws.
import { useEffect, useRef } from 'react';

export function Island({ load, ...props }) {
  const box = useRef(null), part = useRef(null), latest = useRef(props);

  useEffect(() => {
    latest.current = props;
    part.current?.update(props);
  });
  useEffect(() => {
    let gone = false;
    load().then(({ mount }) => {
      if (!gone) part.current = mount(box.current, latest.current);
    });
    return () => {
      gone = true;
      part.current?.unmount();
      part.current = null;
    };
  }, [load]);

  return <div ref={box} />;
}`,
        notes: [
          'New values that come while the part is still loading are kept in `latest`. Without this, the box shows the old show.',
          'If the visitor has already gone on when the part arrives, it is not started any more.'
        ] },
      { label: 'gate.js: before the release, and in the page', lang: 'js',
        code: `// Before a release: does every part that is live know the React that the shell has?
const major = version => Number(version.split('.')[0]);

export function notReady(shellVersion, parts) {
  return parts
    .filter(part => !part.ownReact)                    // draws in an island of its own
    .filter(part => !part.testedWith.some(v => major(v) === major(shellVersion)))
    .map(part => \`\${part.name} was only tested with \${part.testedWith.join(', ') || 'nothing'}\`);
}

// In the page: every part registers the React it really got.
export function countReacts(win, React, part) {
  const seen = win[Symbol.for('saltwind.reacts')] ??= new Map();
  if (!seen.has(React.useState)) seen.set(React.useState, []);
  seen.get(React.useState).push(\`\${part} \${React.version}\`);
  return seen.size;                                    // more than 1: report it
}`,
        notes: [
          'It compares `useState` and not the whole package, since bundlers like to put a new wrapper around a package. The function inside is the same.',
          'An island does not call `countReacts`, because its second React is on purpose.'
        ] },
      { label: 'what webpack and React really said', lang: 'text',
        code: `webpack 5.98, Module Federation, react 19.3.1 and 19.3.0 (preview)

nothing shared, both 19.3.1
   Invalid hook call.
   Cannot read properties of null (reading 'useState')

singleton everywhere, shell 19.3.0, part 19.3.1
   Incompatible React versions: The "react" and "react-dom"
   packages must have the exact same version. Instead got:
     - react:      19.3.1
     - react-dom:  19.3.0-canary-89d7b2b4-20261123

part with import: false and requiredVersion ^18.2.0, shell 19.3.1
   Unsatisfied version 19.3.1 from host of shared singleton
   module react (required ^18.2.0)
   ... and it runs. With strictVersion: the same text as an error.

react + react-dom/client, minified    223 KB, 69 KB with gzip`,
        notes: ['The rule "the highest wins" is that of webpack and of the default of the newer Module Federation runtime, `version-first`. There, `loaded-first` can be set as well, which takes what is already loaded. This was not tried out.'] }
    ],
    demos: [
      {
        title: 'Who brings which React?',
        intro: 'Set the versions of the shell and the part. The programme part only uses react, not react-dom.',
        markup: `<div class="demo-controls"><label>Shell <select class="wb-shell"><option>19.3.0</option><option>19.3.1</option><option>19.4.0</option></select></label><label>Part <select class="wb-part"><option>19.3.0</option><option selected>19.3.1</option><option>19.4.0</option></select></label><label>Sharing <select class="wb-how"><option value="single">singleton on both sides</option><option value="none">nothing shared</option><option value="take">the part has import: false</option></select></label><label><input type="checkbox" class="wb-hook" checked> the part uses hooks</label></div>
          <div class="demo-stage"><dl class="wb-out"><div><dt>react for the part</dt><dd class="wb-r"></dd></div><div><dt>react for the shell</dt><dd class="wb-s"></dd></div><div><dt>react-dom</dt><dd class="wb-d"></dd></div></dl></div><p class="demo-readout wb-read" aria-live="polite"></p>`,
        css: '.wb-out{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0}.wb-out div{border:1px solid var(--line);border-radius:8px;padding:10px}.wb-out dt{font-size:13px}.wb-out dd{margin:4px 0 0;font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s), higher = (a, b) => a.localeCompare(b, 'en', { numeric: true }) > 0;
          function show() { const s = $('.wb-shell').value, p = $('.wb-part').value, how = $('.wb-how').value, hook = $('.wb-hook').checked, wins = how === 'single' && higher(p, s), shell = wins ? p : s, part = how === 'none' ? p : shell;
            G.put($('.wb-r'), how === 'none' ? `${p}, its own copy` : `${part}, from the ${wins ? 'part' : 'shell'}`); G.put($('.wb-s'), `${shell}, from the ${wins ? 'part' : 'shell'}`); G.put($('.wb-d'), `${s}, from the shell`);
            G.put($('.wb-read'), how === 'none' ? (hook ? `Invalid hook call. ${s === p ? 'And that although both are the same version.' : 'The part looks for its hooks in the wrong copy.'}` : 'It works. Until somebody adds the first hook.') : wins ? `White page: react is ${shell}, react-dom is ${s}. They must be exactly the same.` : how === 'take' ? 'It works, whatever the part was built with. Only the shell decides.' : s === p ? 'It works. As long as nobody updates the part.' : 'It works, because the shell has the higher version.'); }
          for (const c of ['.wb-shell', '.wb-part', '.wb-how', '.wb-hook']) $(c).addEventListener('change', show); show();
        },
        read: 'The first setting is that Tuesday. The rules are those that were measured with webpack.'
      },
      {
        title: 'May the shell move?',
        intro: 'Tick with which versions the parts were tested. The check says whether the shell may go to React 19.',
        markup: `<div class="demo-controls"><div class="gt-parts"></div></div><div class="demo-stage"><ul class="gt-list"></ul></div><p class="demo-readout gt-read" aria-live="polite"></p>`,
        css: '.gt-parts{display:grid;gap:8px}.gt-parts fieldset{border:1px solid var(--line);border-radius:8px;display:flex;flex-wrap:wrap;gap:12px}.gt-list{margin:0;padding-left:20px;font-size:14px}',
        js(root, G) {
          const $ = s => root.querySelector(s), parts = [{ name: 'programme', t: { 18: true, 19: true }, own: false }, { name: 'archive', t: { 18: true, 19: false }, own: false }, { name: 'requests', t: { 18: true, 19: false }, own: false }];
          const box = (text, on, set) => { const i = G.el('input', { type: 'checkbox' }); i.checked = on; i.addEventListener('change', () => { set(i.checked); show(); }); return G.el('label', {}, [i, ` ${text}`]); };
          G.put($('.gt-parts'), parts.map(p => G.el('fieldset', { 'data-part': p.name }, [G.el('legend', {}, p.name), box('tested with 18', true, v => { p.t[18] = v; }), box('tested with 19', p.t[19], v => { p.t[19] = v; }), box('island with its own React', false, v => { p.own = v; })])));
          function show() { const stop = v => parts.filter(p => !p.own && !p.t[v]).map(p => p.name), now = stop(18), next = stop(19), isles = parts.filter(p => p.own).length; G.put($('.gt-list'), [G.el('li', {}, now.length ? `On 18 now: broken for ${now.join(', ')}` : 'On 18 now: all work'), G.el('li', {}, next.length ? `On 19: ${next.join(' and ')} would be in the way` : 'On 19: nobody is in the way'), G.el('li', {}, `Extra weight: ${isles * 69} KB`)]); G.put($('.gt-read'), now.length ? 'Too early: whoever gives up 18 before the shell has moved breaks today\'s page.' : next.length ? 'The shell stays on 18. The parts can go on at their own speed.' : `The shell may move${isles ? ', and the island needs an end date' : ''}.`); }
          show();
        },
        read: 'There are two ways to get the last part out of the way. Which one costs what?'
      }
    ],
    mistakes: [
      { wrong: '"We all have 19.3.1, so we do not need to share it."', right: 'Two copies of the same version are two Reacts. Hooks only work with one.' },
      { wrong: '`singleton: true` everywhere, and that is that.', right: 'Then the highest version wins, also from a part. Only the shell should offer React.' },
      { wrong: 'Sharing `react`, but forgetting `react-dom`.', right: 'Since 19, both have to match exactly. Always share and move them together.' },
      { wrong: '`strictVersion` as protection for visitors.', right: 'It turns a warning into a missing part. The check belongs before the release.' },
      { wrong: 'A date on which all teams change over.', right: 'First all learn both versions, then the shell moves alone.' },
      { wrong: 'Handing a component from React 18 to a tree of React 19.', right: 'Hand over a function that draws in its own box.' },
      { wrong: 'Sharing every library, in order to save kilobytes.', right: 'Each shared one has to be upgraded together. Only what must exist once.' }
    ],
    say: [
      'Hooks look in their own copy of `react` for the renderer that is active now. `react-dom` has only announced itself in one copy. In a second one, the place is empty, so `useState` crashes, even if the version is the same. That is why React may exist only once per tree.',
      'In Module Federation, `singleton` takes the highest version that anybody offers. So a part can exchange the React of the whole page with a small update, and because `react` and `react-dom` are chosen separately, they may no longer match. I therefore let only the shell offer React. The parts have `import: false`.',
      'For a major upgrade, all go to 18.3 first and work through the warnings. Then each part runs its tests with both versions, in its own time. Once a check says that all live parts have passed, the shell moves alone, first for one per cent. No part needs a release for that.',
      'Whoever cannot come along becomes an island: its own React in its own box, with `mount`, `update` and `unmount` instead of a component. That costs about 69 KB, and context does not cross the border, so it gets an end date. And in the page I count the different Reacts and report if there is more than one.'
    ],
    follow: [
      ['Why does React not simply look up a global place, so that several copies work?', 'Then two different versions would share one place whose form they do not agree on. The insides change between versions, and nobody promises that they fit. One copy per tree is a clear rule. There are a few symbols that all copies share, for instance the one by which elements are recognised. That is why a component without hooks from another copy can be drawn. But this is not a promise either, as one saw with the change from 18 to 19.'],
      ['Does this also apply on the server?', 'Yes, it is even stricter there. When rendering on the server, `react-dom/server` announces itself in its copy in the same way. If the parts are loaded on the server at run time, the same list of versions is needed there, and the browser has to get the same result. This is the subject of the guide on server rendering for remotes. Many leave the parts out on the server for exactly this reason, and then pay with a slower first picture.'],
      ['What about native ESM with an import map instead of Module Federation?', 'The principle becomes simpler: the import map says once that `react` means this address, and that is it. There is no list and no negotiation, and nobody can win by accident. For that you have to provide React as ESM yourself, and whoever needs another version gets it by a scope in the map. The rest stays the same: tests with both versions, the shell moves, islands for stragglers.'],
      ['How do you find a library that has its own React inside?', 'By the counter in the page, and before that in the build. Look in the bundle for the text of the hook error or for the version, or use the tool that shows what is in a bundle. In the library, React has to stand in `peerDependencies` and be marked as external when building. Often it is a small internal package that somebody has built in an afternoon and that nobody has looked at since.'],
      ['Preact or Vue in one of the parts, is that a problem?', 'Not as an island. A part with `mount`, `update` and `unmount` can be written in anything, since only values cross the border. That is the advantage of this form, and for teams with really different needs I would use it from the start for all parts. It becomes hard if somebody replaces React by `preact/compat` in one part only and still wants to deliver components. Then you are back at two copies in one tree.']
    ],
    quiz: [
      ['Shell and part each have their own React 19.3.1. The part uses `useState`. What happens?', '`Invalid hook call`. The same version is not the same copy.'],
      ['Shell offers 19.3.0, part offers 19.3.1, both `singleton`. Which `react` does the shell use?', '19.3.1, from the part. The highest wins.'],
      ['Why was the page white after that?', '`react-dom` still came from the shell with 19.3.0. Both must match exactly.'],
      ['What does `import: false` do in a part?', 'It offers no React and brings none. It only takes that of the shell.'],
      ['Part wants `^18.2.0`, shell brings 19, no `strictVersion`. What happens?', 'A warning, and the part runs with 19.'],
      ['In which order do shell and parts move from 18 to 19?', 'First all parts learn both. Then the shell moves, alone.'],
      ['What can not cross the border of an island?', 'Context, Suspense, error boundaries and components. Only values and functions.']
    ],
    takeaways: [
      'One tree, one copy of React.',
      'The same version is not the same copy.',
      'Singleton means: the highest wins, whoever brings it.',
      'Only the shell brings React, the parts take it.',
      'react and react-dom always move together.',
      'Parts learn both versions, then the shell moves.',
      'Stragglers get an island and an end date.',
      'Count the Reacts in the page.'
    ],
    related: ['mfe-remote-entry-contracts', 'mfe-fault-isolation-degradation', 'mfe-design-system-distribution', 'mfe-ssr-versions-hydration-cache', 'rules-of-hooks'],
    staff: [
      'One team owns the shared versions.',
      'Every night, test the live parts with the next React.',
      'Share only what must exist once.',
      'Parts are built against the version that is live.'
    ],
    sources: [
      ['React: Rules of Hooks, duplicate React', 'https://react.dev/warnings/invalid-hook-call-warning'],
      ['React: version mismatch', 'https://react.dev/warnings/version-mismatch'],
      ['React 19 upgrade guide', 'https://react.dev/blog/2024/04/25/react-19-upgrade-guide'],
      ['webpack: ModuleFederationPlugin, sharing hints', 'https://webpack.js.org/plugins/module-federation-plugin/'],
      ['webpack: Module Federation concepts', 'https://webpack.js.org/concepts/module-federation/'],
      ['React: createRoot', 'https://react.dev/reference/react-dom/client/createRoot'],
      ['MDN: import maps', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap']
    ],
    portal: {
      good: [
        'Hooks need the **same copy** of `react` as the renderer; the same version is not enough. `singleton` picks the highest version **anyone** offers, per package: a remote on 19.3.1 gave the 19.3.0 host its `react` but not `react-dom`, and React 19 threw "Incompatible React versions". Fix: remotes use `import: false`, only the host provides.',
        'Upgrade: 18.3 warnings, every remote tested on both majors, then the host moves alone behind a canary. Stragglers export `mount(el, props)` with their own React in their own root (about 69 KB gzip, no shared context) and an end date.'
      ],
      code: { lang: 'js', tags: ['Module Federation', 'React', 'singleton', 'upgrade'], src: "const packages = ['react', 'react-dom', 'react-dom/client'];\n\n// host: the only one that provides React\nconst forShell = version => Object.fromEntries(packages.map(n =>\n  [n, { singleton: true, version, requiredVersion: version }]));\n\n// remotes: take it, never offer one\nconst forPart = range => Object.fromEntries(packages.map(n =>\n  [n, { singleton: true, import: false, requiredVersion: range }]));\n\n// straggler: own React, own root, no component crosses the border\nexport function mount(box, props) {\n  const root = createRoot(box);\n  const update = next => root.render(<Requests {...next} />);\n  update(props);\n  return { update, unmount: () => root.unmount() };\n}" }
    }
  });
})();
