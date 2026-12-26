(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: what we know about the error so far, and what is still missing.
  const fr = (n, what, know, miss, note, f = gr) => `${B(12, 24, 170, 70, bl, [what, 'd-bold'])}${A('M186 59 H214')}${T(222, 16, 'this is what we know now', S)}${B(222, 24, 486, 70, f, ...know.map(k => [k, M]))}${T(12, 128, note)}${T(12, 158, 'still missing: ' + miss, S)}`;

  registerGuide('frontend-error-monitoring', {
    schema: 2,
    id: 'frontend-error-monitoring', track: 'obs', order: 4, level: 'Medium',
    title: 'Frontend error monitoring: global handlers, error boundaries, source maps, release tagging and noise control',
    concepts: ['monitoring', 'error handling', 'react', 'source maps'],
    verified: '2026-12-26',
    goal: 'In the web shop of Isolde\'s stationery business you can have names engraved on pencils. Since yesterday fewer orders have come in, and nobody has complained. Tobiah finds the reason after three hours: whoever leaves the name empty gets a dead button. By the end of this guide you will be able to catch errors in **every** place where they can happen, turn `r is at 1:24` back into a line of your code, say which release brought them, and keep the list so short that people still read it.',
    question: ['How do you find out about errors in production?', 'The tool reports 50,000 errors a day. What do you do?'],
    ask: [
      'Is there already a tool, such as Sentry or Datadog?',
      'Which framework? React catches some errors itself.',
      'How often do we release?',
      'May the source maps be public?',
      'Who looks at the reports, and **who** repairs?'
    ],
    plain: '"We use Sentry" is half an answer. They want to hear which errors which net catches, how a report becomes readable, and why a list with 50,000 entries is as good as no list.',
    expects: [
      'Four nets: React, `error`, `unhandledrejection`, requests.',
      'What an error boundary does **not** catch.',
      'Source maps: uploaded, not public.',
      'The release with every report.',
      'Grouping, so that 1,000 reports become one entry.',
      'Counting people, not reports.',
      'Alarms only for new, growing or returned ones.'
    ],
    words: [
      ['Uncaught error', 'Nobody has caught it with `try` and `catch`.'],
      ['Global handler', 'A listener on `window` that hears of it.'],
      ['Unhandled rejection', 'A promise failed, and nobody had a `catch`.'],
      ['Error boundary', 'A React component that shows something else when its children break.'],
      ['Stack', 'The list of functions that led to the error.'],
      ['Minified', 'Shortened for production. `engravingPrice` becomes `r`.'],
      ['Source map', 'A file that knows which place in the short code came from which line.'],
      ['Release', 'The version of the code, often a number or the commit.'],
      ['Fingerprint', 'What decides whether two reports are the same problem.'],
      ['Issue', 'One problem with all of its reports.'],
      ['Breadcrumbs', 'The last steps before the error.'],
      ['Noise', 'Reports on which nobody can or should act.'],
      ['Regression', 'It was solved and has come back.'],
      ['Triage', 'Looking through and deciding: now, later, never.']
    ],
    prereqs: [
      ['frontend-observability', 'what a page should tell at all'],
      ['error-boundaries-suspense', 'how a boundary works'],
      ['async-js', 'promises and `async`']
    ],
    analogy: {
      title: 'smoke detectors in an old house',
      paras: [
        'One smoke detector in the hall is not enough. In the kitchen, in the cellar and under the roof something can burn too. And when one goes off, it should say **where** it is: "second floor, room 12" and not "somewhere". In our shop, the rooms are React, the click handlers, the promises and the requests. The sign with the room number is the source map.',
        'But if the detector in the kitchen goes off with every slice of toast, then after three days somebody takes the battery out. That is not stupid, it is human. And then nobody hears the real fire. So the most important work is not putting up detectors. It is making sure that a noise always **means** something.'
      ]
    },
    figures: [
      {
        id: 'nets', viewBox: '0 0 720 250', title: 'Which net catches what?',
        desc: 'Rendering: React, boundary. Action from useTransition: boundary. Click handler, timer, startTransition: window error. Promise without catch: unhandledrejection. Server answers 500: none, unless you check yourself. Caught and swallowed: none.',
        caption: 'We tried this with React 19.3. The two rows at the bottom are the ones that nobody hears.',
        svg: `${[['while rendering', 'error boundary, onCaughtError', ok], ['action of useTransition', 'error boundary, onCaughtError', ok], ['click handler, timer', 'window: error', ok], ['promise without catch', 'window: unhandledrejection', ok], ['server answers 500', 'nobody. Check answer.ok yourself', bad], ['catch (e) {}', 'nobody. It has been swallowed', bad]].map(([a, b, f], i) => B(12, 10 + i * 39, 250, 33, gr, [a, 'd-small']) + A(`M266 ${27 + i * 39} H304`) + B(312, 10 + i * 39, 396, 33, f, [b, 'd-small'])).join('')}`
      },
      {
        id: 'map', viewBox: '0 0 720 206', title: 'The same error, before and after the map',
        desc: 'What arrives: at r shop-41.js 1:24, at t shop-41.js 1:65. With the map: at price.js line 2, const letters = name.trim().length, and order.js line 4.',
        caption: 'A real run. The message is the same in both. Only the place makes it useful.',
        svg: `${T(12, 20, 'what arrives', S)}${B(12, 28, 330, 90, bad, ['Cannot read … of null (reading \'trim\')', 'd-small'], ['at r  shop-41.js:1:24', M], ['at t  shop-41.js:1:65', M])}${A('M346 73 H372')}${T(380, 20, 'with the source map of release 41', S)}${B(380, 28, 328, 90, ok, ['Cannot read … of null (reading \'trim\')', 'd-small'], ['price.js:2  name.trim().length', M], ['order.js:4  engravingPrice(form.name)', M])}${B(12, 142, 696, 46, gr, ['The map must belong to exactly this release. That of release 42 would point to a wrong line.', 'd-small'])}`
      },
      {
        id: 'maps', viewBox: '0 0 720 186', title: 'Where the source map goes, and where not',
        desc: 'The build makes shop-41.js and shop-41.js.map. The code goes to the web server and to the browser. The map goes to the monitoring tool, not to the web server. The browser sends short stacks to the tool. There they are made readable.',
        caption: 'The map contains your whole source code. The tool needs it, the world does not.',
        svg: `${B(12, 66, 120, 54, bl, ['build 41', 'd-bold'])}${A('M136 82 L188 50')}${A('M136 104 L188 136')}${B(196, 22, 150, 50, gr, ['shop-41.js', M])}${B(196, 114, 150, 50, ye, ['shop-41.js.map', M])}${A('M350 47 H396')}${B(404, 22, 130, 50, gr, ['web server', 'd-small'], ['and browser', S])}${A('M350 139 H520')}${B(528, 106, 180, 66, ok, ['monitoring tool', 'd-bold'], ['reads the stacks', S])}${A('M538 47 H618 V98')}${T(560, 38, 'short stack', S)}`
      },
      {
        id: 'group', viewBox: '0 0 720 200', title: '1,012 reports become two entries',
        desc: 'One tab in a loop sends a thousand reports: one person. Twelve visitors leave the name empty: twelve reports, twelve people. Sorted by people, the second is on top.',
        caption: 'Sorted by reports, the mad tab would stand on top. Sorted by people, that which costs orders does.',
        svg: `${B(12, 24, 200, 60, gr, ['1,000 reports', 'd-bold'], ['one tab in a loop', S])}${B(12, 112, 200, 60, gr, ['12 reports', 'd-bold'], ['name left empty', S])}${A('M216 54 L268 130')}${A('M216 142 L268 66')}${T(276, 18, 'the list, by people', S)}${B(276, 26, 432, 60, bad, ['1.  12 people: no name', 'd-bold'], ['since release 41', S])}${B(276, 106, 432, 60, gr, ['2.  1 person: loop', 'd-bold'], ['since release 41, 1,000 reports', S])}`
      },
      {
        id: 'alarm', viewBox: '0 0 720 200', title: 'When is somebody told?',
        desc: 'New: yes. Ten, a hundred, a thousand people: yes. Solved and back again: yes. The hundredth report of a known one: no, it stands in the list. From an extension: thrown away.',
        caption: 'Of 32 reports in our test, three told somebody. The other 29 only counted.',
        svg: `${[['never seen before', 'tell', bad], ['now 10, 100, 1,000 people', 'tell', bad], ['was solved, is back', 'tell', bad], ['known, one more', 'only count', gr], ['browser extension', 'throw away', no]].map(([a, b, f], i) => B(12, 10 + i * 37, 330, 31, gr, [a, 'd-small']) + A(`M346 ${26 + i * 37} H384`) + B(392, 10 + i * 37, 316, 31, f, [b, 'd-small'])).join('')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 172', title: 'From a dead button to the right line',
      desc: 'Seven frames. First only fewer orders. Then a net: a message. Then the stack, short. Then the map: price.js line 2. Then the release. Then the steps. Then repaired and watched.',
      svg: `<g class="step-frame" data-caption="Step 1: without any net. Isolde notices that fewer orders come in. That is all.">${fr(1, 'no net', ['fewer orders since yesterday'], 'everything', 'Nobody writes to a shop because a button is dead. They go elsewhere.', bad)}</g>
        <g class="step-frame" data-caption="Step 2: with a net on window, a message arrives.">${fr(2, 'a net', ['Cannot read properties of null (reading &#39;trim&#39;)'], 'where', 'There are 40 places in the code that say trim.', ye)}</g>
        <g class="step-frame" data-caption="Step 3: the stack says where, but in the short language of the build.">${fr(3, 'the stack', ['at r  shop-41.js:1:24', 'at t  shop-41.js:1:65'], 'which line of ours', 'All of the code stands in line 1.', ye)}</g>
        <g class="step-frame" data-caption="Step 4: the source map translates.">${fr(4, 'the map', ['price.js:2  const letters = name.trim().length', 'order.js:4  engravingPrice(form.name)'], 'since when', 'So the name is null. But why only since yesterday?', ok)}</g>
        <g class="step-frame" data-caption="Step 5: every report carries its release. The first one came with 41.">${fr(5, 'the release', ['since release 41, yesterday 15:10', 'never with 40'], 'how it happens', 'Between 40 and 41 there are six changes. One of them is the form.', ok)}</g>
        <g class="step-frame" data-caption="Step 6: the last steps tell how one gets there.">${fr(6, 'the steps', ['opens /pencils, chooses blue', 'leaves the name empty, taps order'], 'nothing', 'Now Tobiah can do it at the desk in ten seconds.', ok)}</g>
        <g class="step-frame" data-caption="Step 7: release 42 repairs it. The issue is marked as solved in 42. If it comes back, somebody is told.">${fr(7, 'release 42', ['solved in 42', 'old tabs with 41 still report it for a while'], 'a test, so that it stays so', 'A report from 41 is no alarm. One from 43 would be.', ok)}</g>`
    }],
    bigPicture: [
      'On a server, an error lands in a log. In the browser, it lands in the console of a person who never opens it. So the page has to tell us itself. For that you need three things: **catching** in all places, making it **readable**, and **sorting**, so that somebody still looks in three months.',
      { figure: 'nets' },
      'Most teams do the first in an afternoon. The second fails because nobody uploads the maps. And the third is never finished, because it is not a technical question but one of tidiness.'
    ],
    stepsIntro: ['We follow the pencil from the dead button to the repaired line. Everything that is printed here comes from a real run.'],
    steps: [
      {
        title: 'put up the four nets',
        body: [
          { stepper: 'way' },
          'First: `createRoot` takes `onCaughtError`, `onUncaughtError` and `onRecoverableError`. There you also get the list of components. Second and third: `error` and `unhandledrejection` on `window`. Fourth: a small wrapper around `fetch`, because an answer with 500 is not an error for `fetch`.',
          'Set up the nets **before** the rest of the code. Whatever breaks before that, nobody hears.'
        ]
      },
      {
        title: 'know what the boundary misses',
        body: [
          'An error boundary catches what goes wrong **while rendering**. Click handlers, timers and promises it does not hear. In our test, the page simply stayed, with a button that does nothing.',
          'One thing that surprised us: an action started with `start` from `useTransition` goes to the boundary when it fails. The same action with the imported `startTransition` goes to `window`. So a small difference in the import decides which net you need.'
        ]
      },
      {
        title: 'make it readable',
        body: [
          { figure: 'map' },
          'The build makes the map. In the pipeline you upload it to the tool, together with the release, and then delete it from the folder that goes to the web server.',
          { figure: 'maps' },
          'If a report stays unreadable, it is nearly always the wrong release. So let one place say the number: the build writes it into the code **and** gives it to the upload.'
        ]
      },
      {
        title: 'add what one would ask anyway',
        body: [
          'Release, type of page, browser, switched-on features, and the last ten steps. That answers most questions beforehand.',
          'Leave out names, e-mail addresses and what people type in. And careful with the message: "Order 4711 of Mrs Brand not found" has two things in it that do not belong there. Put numbers into fields of their own, and personal details nowhere.'
        ]
      },
      {
        title: 'make one entry out of many reports',
        body: [
          { figure: 'group' },
          'The fingerprint consists of the kind of error, the message without numbers and quoted words, and the first line of the stack. Tools do it in a similar way. If something is grouped wrongly, you can help them with a fingerprint of your own.'
        ]
      },
      {
        title: 'throw away the noise',
        body: [
          'Errors from browser extensions are not ours. `ResizeObserver loop` is harmless nearly always. "Script error." without anything else comes from a foreign script. If it is one that matters to you, load it with `crossorigin`, and the server must allow it. Then you get the details.',
          'Write to each rule **why** it exists and look through them twice a year. A filter that is too wide is worse than noise, because you do not notice it.'
        ]
      },
      {
        title: 'tell people only when they should do something',
        body: [
          { figure: 'alarm' },
          'And each entry gets one of three answers within a day or two: repair it, ignore it with a reason, or watch it until a date. An entry without an answer is the beginning of the end of the list.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The usual suspects' },
      { table: { title: 'What do I do if I see this?', head: ['Message', 'Mostly means', 'Then'], rows: [['`Failed to fetch`', 'no network, a blocker, CORS', 'count it as a rate, no alarm for single ones'], ['`Failed to fetch dynamically imported module`', 'a new release, the old file is gone', 'reload once, keep old files for some days'], ['`Script error.`', 'a foreign script', '`crossorigin`, or throw it away'], ['`ResizeObserver loop …`', 'harmless', 'filter'], ['hydration mismatch', 'server and browser wrote something different', 'take it seriously, see `onRecoverableError`'], ['`… is not a function` in one browser only', 'something is missing there', 'check the support, add a polyfill']] } },
      { h3: 'What error monitoring does not see' },
      'A button without a handler throws nothing. A list that stays empty throws nothing. In our story there would have been silence too if somebody had written `name?.trim()` and sent a pencil without a name. So count the **successes** as well: orders per hour, compared with last week. If this number falls and there are no errors, you have the most interesting case. And check the monitoring itself: after each release, one test error should arrive, readable. Otherwise a quiet list may only mean that the detector has no battery.',
      { callout: { kind: 'staff', paras: ['To "50,000 errors a day" do not answer with a filter. Say: "First I sort by people and not by reports. Then I usually see that a handful of problems makes up nearly everything, and that half of it is not ours. After that we have a list of twenty, and each one gets a name beside it."'] } }
    ],
    staffIntro: 'The tool can be bought. What cannot be bought is that people believe in it. That is your work.',
    staffPoints: [
      { title: 'An owner for each part', body: [
        'A list that belongs to all belongs to nobody. I assign by place in the code or by type of page: whatever comes from `checkout/` goes to the checkout team. It lands in their channel and not in a shared one. And if a part has no owner, then that is the first thing to be solved, before the errors.'
      ] },
      { title: 'Zero is not the aim', body: [
        'A browser is not a machine of ours. There are extensions, old devices, tunnels. So I agree on a rate: 99.8 percent of visits without an uncaught error. While we are above it, we work on features. If we fall below it, on errors. With this number nobody has to quarrel anew each time, and nobody has to hide a harmless error.'
      ] },
      { title: 'Use it as a brake when releasing', body: [
        'A new version goes to 5 percent of the visitors first. After half an hour I compare: are there issues that **only** the new one has? Is its rate worse? If so, go back, without a discussion. For this to work, every report must carry the release, and the threshold must have been agreed on beforehand. This has more effect than any alarm, because only few people are affected.'
      ] },
      { title: 'Cleaning up belongs to the week', body: [
        'One person, one hour, every week, in turn. They look through what is new, close what is dead, and propose what we will repair. After four weeks we look at the filters. That sounds small. But I know of no other way in which a list stays readable for longer than half a year. Whoever does it only "when there is time" starts anew each year.'
      ] }
    ],
    walks: [
      { label: 'nets.js: the browser side', lang: 'js',
        code: `// nets.js: the browser side. Four nets, one way out.
const IGNORE = [/ResizeObserver loop/, /^Script error\\.?$/];
const FOREIGN = /(chrome|moz|safari-web)-extension:\\/\\//;

export function createNets({ release, send, limit = 5, context = () => ({}) }) {
  const seen = new WeakSet(), times = new Map(), steps = [];

  function report(problem, how, more = {}) {
    const error = problem instanceof Error ? problem : new Error(String(problem?.message ?? problem));
    if (seen.has(error)) return; seen.add(error);                          // the same error may fall into two nets
    if (IGNORE.some(rule => rule.test(error.message)) || FOREIGN.test(error.stack ?? '')) return;
    const n = (times.get(error.message) ?? 0) + 1; times.set(error.message, n);
    if (n > limit) return;                                                 // a loop must not send a thousand
    send({ message: error.message, name: error.name, stack: error.stack, how, release, steps: [...steps], ...context(), ...more });
  }

  addEventListener('error', event => { if (event.error || event.message) report(event.error ?? event, 'window'); });
  addEventListener('unhandledrejection', event => report(event.reason, 'promise'));

  return {
    report,
    step(text) { steps.push(text); if (steps.length > 10) steps.shift(); },
    root: {                                                                // createRoot(element, nets.root)
      onCaughtError: (error, info) => report(error, 'boundary', { components: info.componentStack }),
      onUncaughtError: (error, info) => report(error, 'react', { components: info.componentStack }),
      onRecoverableError: (error, info) => report(error, 'recovered', { components: info.componentStack }),
    },
    async request(url, options) {                                          // fetch is content with a 500. We are not.
      const answer = await fetch(url, options);
      if (!answer.ok) throw Object.assign(new Error(\`\${options?.method ?? 'GET'} \${url.replace(/\\d+/g, ':id')} answered \${answer.status}\`), { name: 'RequestError' });
      return answer;
    },
  };
}`,
        notes: [
          'The `WeakSet` makes sure that an error which falls into two nets is reported once.',
          'The limit of five protects your server from a loop, and the visitor\'s phone too.',
          'In `request`, numbers in the address become `:id`. Otherwise each order would be a problem of its own.',
          'Use it like this: `createRoot(element, nets.root).render(<App />)`.'
        ] },
      { label: 'nets.test.jsx: which net catches what?', lang: 'jsx',
        code: `// nets.test.jsx: which net catches what?
import { act, Component, startTransition, useTransition } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createNets } from './nets.js';

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p>This part does not work right now.</p> : this.props.children; }
}
const Broken = () => { throw new Error('in render'); };
const Clicks = ({ run }) => <button onClick={run}>go</button>;
const fail = async () => { throw new Error('in an action'); };
function Action() { const [, start] = useTransition(); return <button onClick={() => start(fail)}>go</button>; }

let sent, nets, root, box, remove;
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const own = []; const add = window.addEventListener.bind(window);
  vi.stubGlobal('addEventListener', (type, f) => { own.push([type, f]); add(type, f); });
  sent = []; nets = createNets({ release: '41', send: e => sent.push(e), context: () => ({ page: '/pencils' }) });
  remove = () => own.forEach(([type, f]) => window.removeEventListener(type, f));
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box, nets.root);
});
afterEach(async () => { await act(async () => root.unmount()); box.remove(); remove(); vi.unstubAllGlobals(); });
const show = ui => act(async () => root.render(ui));
const click = () => act(async () => box.querySelector('button').click());
const how = () => sent.map(e => [e.how, e.message]);

test('rendering, inside a boundary', async () => {
  await show(<Boundary><Broken /></Boundary>);
  expect(how()).toEqual([['boundary', 'in render']]);
  expect(sent[0].components).toMatch(/Broken[\\s\\S]*Boundary/);
  expect(box.textContent).toBe('This part does not work right now.');
});
test('rendering, without a boundary: the page is empty', async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = false;                              // act would throw the error at the test
  root.render(<main>Pencils <Broken /></main>);
  await vi.waitFor(() => expect(sent).toHaveLength(1));
  expect([how(), box.innerHTML]).toEqual([[['react', 'in render']], '']);
});
test('a click handler: the boundary hears nothing, and the page stays', async () => {
  await show(<Boundary><Clicks run={() => { throw new Error('in a click'); }} /></Boundary>);
  await click();
  expect([how(), box.textContent]).toEqual([[['window', 'in a click']], 'go']);
});
test('a timer', async () => {
  jsdom.window.setTimeout(() => { throw new Error('in a timer'); }, 0);      // the browser's timer, not that of Node
  await vi.waitFor(() => expect(how()).toEqual([['window', 'in a timer']]));
});
test('an action from useTransition goes to the boundary, one from startTransition to the window', async () => {
  await show(<Boundary><Clicks run={() => startTransition(fail)} /></Boundary>);
  await click();
  expect([how(), box.textContent]).toEqual([[['window', 'in an action']], 'go']);
  await show(<Boundary><Action /></Boundary>);
  await click();
  expect([how()[1], box.textContent]).toEqual([['boundary', 'in an action'], 'This part does not work right now.']);
});
test('a promise that nobody waits for', () => {
  window.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: new Error('in a promise') }));
  window.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: 'only a text' }));
  expect(how()).toEqual([['promise', 'in a promise'], ['promise', 'only a text']]);
});
test('a 500: fetch says nothing, our own request does', async () => {
  vi.stubGlobal('fetch', async () => new Response('', { status: 500 }));
  await fetch('/orders/4711');
  expect(sent).toEqual([]);
  await nets.request('/orders/4711', { method: 'PUT' }).catch(error => nets.report(error, 'request'));
  expect(how()).toEqual([['request', 'PUT /orders/:id answered 500']]);
});
test('one error only once, a loop only five times, foreign ones never', () => {
  const same = new Error('twice'); nets.report(same, 'a'); nets.report(same, 'b');
  for (let i = 0; i < 1000; i++) nets.report(new Error('loop'), 'window');
  nets.report(new Error('ResizeObserver loop completed with undelivered notifications.'), 'window');
  nets.report(Object.assign(new Error('x is null'), { stack: 'at chrome-extension://abc/a.js:1:1' }), 'window');
  expect(how().map(([, m]) => m)).toEqual(['twice', 'loop', 'loop', 'loop', 'loop', 'loop']);
});
test('the last ten steps and the release travel along', () => {
  for (let i = 1; i <= 12; i++) nets.step(\`step \${i}\`);
  nets.report(new Error('x'), 'window');
  expect([sent[0].steps[0], sent[0].steps.length, sent[0].release, sent[0].page]).toEqual(['step 3', 10, '41', '/pencils']);
});`,
        notes: [
          'All 9 tests passed, with React 19.3, Vitest 5.1 and jsdom.',
          'jsdom does not send `unhandledrejection` by itself, so the test sends the event. The other cases happen for real.'
        ] },
      { label: 'read.js: read a stack with the map', lang: 'js',
        code: `// read.js: node read.js. Build the shop, let it fail, and read the stack with the source map
import { build } from 'esbuild';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SourceMapConsumer } from 'source-map-js';

const out = await mkdtemp(join(tmpdir(), 'pencils-'));
await build({ entryPoints: [join(import.meta.dirname, 'app/order.js')], bundle: true, minify: true, format: 'esm', sourcemap: 'external', outfile: join(out, 'shop-41.js') });
await import(join(out, 'shop-41.js'));

export function readable(stack, map) {
  const consumer = new SourceMapConsumer(map);
  return stack.split('\\n').map(line => {
    const place = line.match(/shop-41\\.js:(\\d+):(\\d+)/);
    if (!place) return line.includes('    at ') ? null : line;
    const { source, line: row, name } = consumer.originalPositionFor({ line: Number(place[1]), column: Number(place[2]) - 1 });
    const code = consumer.sourceContentFor(source).split('\\n')[row - 1].trim();
    return \`    at \${source.split('/').pop()}:\${row}   \${code}\`;
  }).filter(Boolean).join('\\n');
}
try { orderPencil({ name: null, pencils: 12 }); } catch (error) {
  console.log('what arrives:\\n' + error.stack.split('\\n').slice(0, 3).join('\\n').replaceAll('file://' + out, 'https://shop.example/assets'));
  console.log('with the map:\\n' + readable(error.stack, JSON.parse(await readFile(join(out, 'shop-41.js.map'), 'utf8'))));
}
console.log('last line of the file:', (await readFile(join(out, 'shop-41.js'), 'utf8')).trim().split('\\n').at(-1).slice(-60));`,
        notes: [
          'It builds the shop with esbuild, lets it fail and translates the stack. Your tool does the same after each report.',
          'It printed `at r (https://shop.example/assets/shop-41.js:1:24)`, and with the map `at price.js:2   const letters = name.trim().length;`.',
          '`sourcemap: \'external\'` makes the map, but writes **no** hint to it into the code.'
        ] },
      { label: 'issues.js: from reports to a list', lang: 'js',
        code: `// issues.js: on the server. From many reports to a short list
export const fingerprint = ({ name, message, stack }) => [name, message.replace(/https?:\\/\\/\\S+/g, ':url').replace(/"[^"]*"|'[^']*'/g, ':text').replace(/\\d+/g, ':n'), stack?.split('\\n').find(line => line.includes('    at '))?.trim() ?? ''].join(' | ');

export class Issues {
  list = new Map();
  add(event) {                                                             // says whether somebody has to be told
    const key = fingerprint(event), old = this.list.get(key);
    const issue = old ?? { title: event.message, users: new Set(), events: 0, first: event.release, state: 'open' };
    issue.events++; issue.users.add(event.visit); issue.last = event.release;
    this.list.set(key, issue);
    if (!old) return 'new';
    if (issue.state === 'solved' && Number(event.release) >= issue.solvedIn) { issue.state = 'open'; return 'back again'; }
    if ([10, 100, 1000].includes(issue.users.size) && issue.told !== issue.users.size) { issue.told = issue.users.size; return \`\${issue.users.size} people\`; }
    return null;                                                           // it is in the list, nobody has to be woken
  }
  solve(key, release) { Object.assign(this.list.get(key), { state: 'solved', solvedIn: Number(release) }); }
  top() { return [...this.list.values()].filter(i => i.state === 'open').sort((a, b) => b.users.size - a.users.size).map(i => \`\${i.users.size} people, \${i.events} reports, since release \${i.first}: \${i.title}\`); }
}`,
        notes: [
          '`visit` is a random number per visit. It counts people without knowing who they are.',
          'A report from an old release does not open a solved issue again. Some tabs stay open for weeks.'
        ] },
      { label: 'issues.test.js', lang: 'js',
        code: `// issues.test.js
import { expect, test } from 'vitest';
import { fingerprint, Issues } from './issues.js';

const event = (message, visit, release = '41', at = 'price.js:2') => ({ name: 'TypeError', message, visit, release, stack: \`TypeError: \${message}\\n    at \${at}\\n    at order.js:4\` });

test('numbers, names and addresses do not make new issues, another place does', () => {
  const key = (m, at) => fingerprint(event(m, 1, '41', at));
  expect(key('Order 4711 not found')).toBe(key('Order 4712 not found'));
  expect(key('No such colour "red"')).toBe(key('No such colour "deep blue"'));
  expect(key('Order 4711 not found')).not.toBe(key('Order 4711 not found', 'basket.js:9'));
});
test('one tab that goes mad is one person', () => {
  const issues = new Issues();
  for (let i = 0; i < 1000; i++) issues.add(event('loop', 'visit-1'));
  for (let i = 0; i < 12; i++) issues.add(event('no name', \`visit-\${i}\`, '41', 'order.js:4'));
  expect(issues.top()).toEqual(['12 people, 12 reports, since release 41: no name', '1 people, 1000 reports, since release 41: loop']);
});
test('people are told three times: new, many, back again', () => {
  const issues = new Issues(), told = [];
  for (let i = 0; i < 30; i++) told.push(issues.add(event('no name', \`visit-\${i}\`)));
  expect(told.filter(Boolean)).toEqual(['new', '10 people']);
  issues.solve([...issues.list.keys()][0], '42');
  expect(issues.add(event('no name', 'visit-99', '41'))).toBe(null);        // an old tab, still with the old release
  expect(issues.add(event('no name', 'visit-100', '43'))).toBe('back again');
});`,
        notes: ['All 3 tests passed.', 'The third is the picture with the alarms: 32 reports, three of which told somebody.'] }
    ],
    demos: [
      {
        title: 'Which net catches it?',
        intro: 'Eight errors in the shop. Who hears of them first?',
        markup: `<div class="demo-stage"><p><b class="en-q"></b></p><p class="en-a"></p></div><div class="demo-controls en-kinds"></div><div class="demo-controls"><button type="button" class="en-next">Next error</button></div><p class="demo-readout en-read" aria-live="polite"></p>`,
        css: '.en-a{min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), kinds = ['Error boundary', 'window: error', 'unhandledrejection', 'Nobody'];
          const Q = [['A component reads `price.cents`, but price is null.', 0, 'That happens while rendering.'], ['In onClick, `name.trim()` is called, and name is null.', 1, 'React does not render at that moment. The boundary hears nothing.'], ['`loadColours()` fails, and there is neither await nor catch.', 2, 'A promise without anybody who waits for it.'], ['The request for the orders gets the answer 500, and nobody checks it.', 3, 'For fetch that is an answer like any other. Check answer.ok.'], ['`try { save(); } catch {}`', 3, 'Caught and thrown away. At least report it.'], ['`setTimeout(() => boom(), 1000)`', 1, 'The timer runs outside React.'], ['`const [p, start] = useTransition(); start(async () => { throw … })`', 0, 'Actions from the hook go to the boundary.'], ['The button has no onClick at all.', 3, 'Nothing has gone wrong. Only a success rate shows it.']];
          let i = 0, right = 0, done = false;
          const plain = s => s.replaceAll('`', '');
          function show() { done = false; if (i >= Q.length) { G.put($('.en-q'), 'Finished.'); G.put($('.en-a'), right + ' of 8 right.'); G.put($('.en-read'), 'Three nets do much, but three of the eight fell through all of them.'); G.put($('.en-next'), 'Once more'); return; } G.put($('.en-next'), 'Next error'); G.put($('.en-q'), plain(Q[i][0])); G.put($('.en-a'), ''); G.put($('.en-read'), 'Error ' + (i + 1) + ' of 8.'); }
          G.put($('.en-kinds'), ...kinds.map((w, k) => { const b = G.el('button', { type: 'button' }, w); b.addEventListener('click', () => { if (done || i >= Q.length) return; done = true; const ok = Q[i][1] === k; if (ok) right++; G.put($('.en-a'), Q[i][2]); G.put($('.en-read'), (ok ? 'Yes: ' : 'No: ') + kinds[Q[i][1]] + '.'); }); return b; }));
          $('.en-next').addEventListener('click', () => { if (i >= Q.length) { i = 0; right = 0; show(); return; } if (!done) { G.put($('.en-read'), 'First choose a net.'); return; } i++; show(); }); show();
        },
        read: 'The three with "Nobody" are the ones to mention in an interview.'
      },
      {
        title: 'From noise to a list',
        intro: 'One day in the shop. Switch the rules on one after the other and look at what is left.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="el-g"> Group the same ones</label><label><input type="checkbox" class="el-f"> Throw away what is not ours</label><label><input type="checkbox" class="el-p"> Sort by people</label></div><div class="demo-stage"><ol class="el-list"></ol></div><p class="demo-readout el-read" aria-live="polite"></p>`,
        css: '.el-list{margin:0;padding-inline-start:1.6em}.el-list li{padding:3px 0}.el-ours{font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const D = [['loop in one tab', 31000, 1, true], ['ResizeObserver loop', 9400, 5200, false], ['x is null (extension)', 5100, 900, false], ['Failed to fetch', 2600, 1400, true], ['Script error.', 1500, 1100, false], ['Cannot read … (reading trim)', 380, 310, true], ['Order not found', 20, 18, true]];
          function draw() {
            const group = $('.el-g').checked, filter = $('.el-f').checked, people = $('.el-p').checked;
            let rows = D.filter(d => !filter || d[3]); const sum = rows.reduce((a, d) => a + d[1], 0), f = n => n.toLocaleString('en-GB');
            rows = rows.toSorted((a, b) => people && group ? b[2] - a[2] : b[1] - a[1]);
            G.put($('.el-list'), ...(group ? rows.map(d => G.el('li', { class: d[3] ? 'el-ours' : '' }, d[0] + ': ' + f(d[2]) + (d[2] === 1 ? ' person, ' : ' people, ') + f(d[1]) + ' reports')) : Array.from({ length: 6 }, () => G.el('li', {}, rows[0][0]))));
            const at = rows.findIndex(d => d[0].includes('trim')) + 1;
            G.put($('.el-read'), group ? f(sum) + ' reports in ' + rows.length + ' entries. The pencil error, which costs orders, stands in place ' + at + '.' : f(sum) + ' reports, one below the other. You see the first six. The pencil error is somewhere among them.');
          }
          for (const s of ['.el-g', '.el-f', '.el-p']) $(s).addEventListener('change', draw); draw();
        },
        read: '50,000 becomes 4. No error has been repaired, and still the day has become better.'
      }
    ],
    mistakes: [
      { wrong: 'Trusting that the error boundary catches everything.', right: 'It hears only what happens while rendering, plus actions from `useTransition`.' },
      { wrong: 'Taking a 500 for an error that somebody throws.', right: 'Check `answer.ok`.' },
      { wrong: 'Source maps on the public server, or none at all.', right: 'Upload them to the tool, per release.' },
      { wrong: 'Order numbers in the message.', right: 'In a field of their own, otherwise nothing can be grouped.' },
      { wrong: 'An alarm for every error.', right: 'New, growing, back again.' },
      { wrong: 'Counting reports.', right: 'Counting people.' },
      { wrong: '`catch {}`', right: 'Report it, or write down why it does not matter.' }
    ],
    say: [
      'I put up four nets: the callbacks of React, `error`, `unhandledrejection`, and a check of `answer.ok` for requests.',
      'An error boundary only sees rendering. A broken click handler leaves the page standing, with a dead button.',
      'Each report carries the release, and in the pipeline we upload the source maps for exactly this release. They are not public.',
      'I sort by people, and somebody is only told if something is new, grows or comes back. And I count successes, because a dead button throws nothing.'
    ],
    follow: [
      ['How do you handle errors in Server Components?', 'They happen on the server and so belong into its log. In production, the browser gets only a general message and a short code, the digest, so that nothing secret gets out. In Next.js `error.tsx` shows the replacement. I report the digest from the browser and write the same into the server log. Then one can put the two together: whom did it affect, and what really happened.'],
      ['After every release there are "Failed to fetch dynamically imported module" errors. Why?', 'Somebody has the old page open and goes to another part. This part had another file name in the old version, and that file is gone. So first, keep the old files for some days. Second, catch this one error and reload the page once, with a mark in `sessionStorage` so that it does not go round in circles. After that I count how many are left. A few always remain, because the network also fails sometimes.'],
      ['How do you test that the monitoring works?', 'With a real error. After each release, a small page that nobody links to throws one with the release number in it. The pipeline asks the tool a minute later: is it there, and does the stack show our file name? If not, the release is not finished. This finds the most common break, missing or wrong source maps, on the same day and not at the next emergency.'],
      ['Does this not slow the page down?', 'The nets themselves cost next to nothing. The programs of the large tools are another matter, some are bigger than a small framework. So I put a tiny script of my own into the head that only collects, and load the large one when the page is quiet. It then takes over what has gathered. Recordings of the screen I switch on only for visits with an error, if at all, and only after talking to those responsible for data protection.'],
      ['Who should be woken at night?', 'Only for something that costs people money or data **now** and that somebody can change **now**. For the shop that is: orders per hour fall below half of what is usual, or the payment page fails for more than two percent. Single new errors wait until the morning. I would go through the last ten alarms with the team: for how many did somebody get up and do something? If it was fewer than half, the rules are wrong.']
    ],
    quiz: [
      ['A click handler throws. What does the error boundary show?', 'Nothing. It does not hear of it, and the page stays as it is.'],
      ['Which errors does a source map help with, and which file does it need to match?', 'It translates minified places back, and it must come from the same release as the code.'],
      ['Why does `fetch` with a 500 not end up in `unhandledrejection`?', 'Because the promise succeeds. An answer has arrived.'],
      ['1,000 reports from one tab, 12 from twelve visitors. Which first?', 'The twelve. People count, not reports.'],
      ['An issue is solved in 42. A report from 41 arrives. Alarm?', 'No, an old tab. From 42 on it would be one.'],
      ['How do you notice a button without a handler?', 'By a success rate, such as orders per hour.'],
      ['What belongs to every filter rule?', 'The reason, and a date on which it is looked at again.']
    ],
    takeaways: [
      'Four nets.',
      'The boundary hears only rendering.',
      'Check answer.ok.',
      'Maps to the tool, not to the world.',
      'Release in every report.',
      'Count people.',
      'New, growing, back again.',
      'Count successes too.'
    ],
    related: ['frontend-observability', 'error-boundaries-suspense', 'real-user-monitoring', 'shipping-safely', 'async-js'],
    staff: [
      'Each part has an owner.',
      'Agree on a rate, not on zero.',
      'Compare releases while rolling out.',
      'One hour of tidying each week.'
    ],
    sources: [
      ['React: createRoot, error callbacks', 'https://react.dev/reference/react-dom/client/createRoot'],
      ['React: error boundaries', 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary'],
      ['MDN: error event on window', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/error_event'],
      ['MDN: unhandledrejection', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event'],
      ['MDN: crossorigin', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/crossorigin'],
      ['esbuild: source maps', 'https://esbuild.github.io/api/#sourcemap']
    ],
    portal: {
      good: [
        'Nets: createRoot onCaughtError / onUncaughtError / onRecoverableError, window error, unhandledrejection, and answer.ok for requests. A boundary sees rendering and useTransition actions, not handlers, timers, promises, or the imported startTransition.',
        'Release id in code and in the source map upload, maps not public. Fingerprint = kind + message without numbers + first stack line. Sort by people, filter extensions and ResizeObserver, tell somebody only for new, growing, back again. Also count successes.'
      ],
      code: { lang: 'jsx', tags: ['monitoring', 'errors', 'react'], src: "const seen = new WeakSet();\nfunction report(problem, how, more = {}) {\n  const error = problem instanceof Error ? problem : new Error(String(problem?.message ?? problem));\n  if (seen.has(error)) return; seen.add(error);\n  navigator.sendBeacon('/errors', JSON.stringify({ message: error.message, stack: error.stack, how, release: RELEASE, ...more }));\n}\naddEventListener('error', e => report(e.error ?? e, 'window'));\naddEventListener('unhandledrejection', e => report(e.reason, 'promise'));\n\ncreateRoot(document.getElementById('root'), {\n  onCaughtError: (error, info) => report(error, 'boundary', { components: info.componentStack }),\n  onUncaughtError: (error, info) => report(error, 'react', { components: info.componentStack }),\n}).render(<App />);\n\nasync function request(url, options) {               // a 500 is no error for fetch\n  const answer = await fetch(url, options);\n  if (!answer.ok) throw new Error(`${url.replace(/\\d+/g, ':id')} answered ${answer.status}`);\n  return answer;\n}" }
    }
  });
})();
