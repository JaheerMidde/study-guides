(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the four boxes of the kite page, each with a state, and a line below.
  const fr = (order, rev, wind, sim, line, k = 'd-dim') => `${[['order form', order, 14, 200], ['reviews', rev, 226, 156], ['wind', wind, 394, 150], ['similar kites', sim, 556, 150]].map(([n, [t, c], x, w]) => B(x, 20, w, 62, c, [n, 'd-bold d-small'], [t, S])).join('')}${T(360, 118, line, k + ' d-small d-mid')}`;
  const OK = ['there', 'f-green'], W = ['one moment', 'f-grey'];

  registerGuide('mfe-fault-isolation-degradation', {
    schema: 2,
    id: 'mfe-fault-isolation-degradation', track: 'design', order: 26, level: 'Hard',
    title: 'Keep the page usable when a remote is down, slow, or half-deployed',
    concepts: ['microfrontends', 'reliability', 'performance', 'architecture'],
    verified: '2026-12-25',
    goal: 'Halloran\'s Kites sells kites on the internet. On a windy Sunday in October, the wind forecast on the kite page hung. The forecast is a small box at the bottom. For forty minutes, nobody could buy anything, because the whole page waited for it. By the end of this guide you will be able to build a page on which a part may be slow, broken or missing without anything important suffering, and to prove it before the next windy Sunday.',
    question: ['A product page consists of parts by four teams. One of them does not answer, answers after eight seconds, or has only been published halfway. How do you make sure that people can still buy?'],
    ask: [
      'What happens to the page if one part hangs for **8 seconds** while the server is building it?',
      'Which errors does an error boundary **not** catch?',
      'Why is a time limit alone not enough if a part is down for ten minutes?',
      'The user presses "Try again", and nothing happens. Why?'
    ],
    plain: 'Several teams each deliver a piece of a page. How do you build the page so that a slow or broken piece does not take the rest down with it?',
    expects: [
      'That you first ask which parts are **needed**, and which are nice to have.',
      'That there is a **time limit**, on the server and in the browser.',
      'That each part has a **bulkhead** of its own, and that you know its holes.',
      'That you say what is to be seen **instead**.',
      'That you **try it out**, by switching parts off on purpose.'
    ],
    words: [
      ['Remote, part', 'A piece of the page that another team releases.'],
      ['Bulkhead', 'A wall inside a ship. If one room fills with water, the others stay dry.'],
      ['Error boundary', 'A React component that catches errors which arise while its children are drawn.'],
      ['`Suspense`', 'A place in React at which a page may wait. Until then it shows something else.'],
      ['Streaming', 'The server sends the page piece by piece, instead of only once everything is ready.'],
      ['Time limit', 'After this time we stop waiting and go on without the part.'],
      ['Fuse', 'After several failures it blows. Then nobody asks any more for a while. Usually called a circuit breaker.'],
      ['Fallback', 'What is shown instead.'],
      ['Critical', 'Without this, the page has lost its purpose.'],
      ['Half-deployed', 'The new start file is there, some of the files it needs are not, or not any more.'],
      ['Hydration', 'React takes over the HTML of the server and connects the buttons.']
    ],
    prereqs: [['error-boundaries-suspense', 'catching errors, waiting'], ['mfe-remote-entry-contracts', 'how a part gets into the page'], ['mfe-cross-communication', 'how parts talk']],
    analogy: {
      title: 'walls in a ship',
      paras: [
        'A ship is not one big room. Walls run through its hull. If there is a hole at the front, one room fills up, the door is closed, and the ship sails on. Nobody is pleased about the wet room. But the engine runs, and people arrive.',
        'A page made of parts is such a ship, only without walls to begin with. In Halloran\'s shop, the wind forecast was a small room at the very back, and the order form was the engine. There was no door between them. Marguerite, who looks after the order form, only knew that nothing was being sold. Tobiah, who looks after the wind, only knew that the weather service was slow today. Both were right.'
      ]
    },
    figures: [
      {
        id: 'waits', viewBox: '0 0 720 210', title: 'The same slow part, three pages',
        desc: 'A part needs 8 seconds. Page one waits for everything: the first letter comes after 8.0 seconds. Page two streams with Suspense: the first letter after 15 milliseconds, but the answer ends only after 8.0 seconds. Page three also has a time limit of 800 milliseconds: first letter after 17 milliseconds, finished after 0.8 seconds.',
        caption: 'Measured with React 19.3 and a real server. `Suspense` rescues the beginning, only the time limit rescues the **end**.',
        svg: `${[['waits for all', 'f-red', 0, 8.0, '8.02 s, then everything'], ['Suspense', 'f-yellow', 0.02, 8.0, 'begins at 15 ms, ends at 8.01 s'], ['and a limit', 'f-green', 0.02, 0.82, 'begins at 17 ms, ends at 0.82 s']].map(([n, c, a, b, t], i) => `${T(14, 38 + i * 56, n, 'd-bold d-small')}<rect class="${c}" x="130" y="${20 + i * 56}" width="${b * 70}" height="26" rx="4"/>${T(i === 2 ? 200 : 146, 38 + i * 56, t, R)}`).join('')}${T(130, 200, '0 s', S)}${T(690, 200, '8 s', S + ' d-end')}`
      },
      {
        id: 'tiers', viewBox: '0 0 720 196', title: 'Three kinds of parts',
        desc: 'Needed: name, price, order form. Built into the page, no remote. If it fails, somebody is woken up. Helpful: reviews, sizes. Time limit, older version, or a sentence with Try again. Extra: similar kites, wind. If it is not there, it is simply missing, and it stands at the end.',
        caption: 'The most important line is the first: whatever is needed should not be something that is only **loaded** when the page opens.',
        svg: `${B(14, 14, 224, 168, 'f-red', ['needed', 'd-bold d-small'], ['name, price, order form', R], ['built in, no remote', S], ['works without a script', S], ['fails: somebody is called', S])}${B(248, 14, 224, 168, 'f-yellow', ['helpful', 'd-bold d-small'], ['reviews, sizes', R], ['limit 800 ms', S], ['then the version from before', S], ['or a sentence and a button', S])}${B(482, 14, 224, 168, 'f-grey', ['extra', 'd-bold d-small'], ['wind, similar kites', R], ['limit 800 ms', S], ['then simply not there', S], ['stands at the end', S])}`
      },
      {
        id: 'fuse', viewBox: '0 0 720 190', title: 'The fuse',
        desc: 'Closed: every visitor asks. After three failures in a row it blows. Open: nobody asks for 30 seconds, all get the replacement at once. Then exactly one visitor tries. If it works, the fuse is closed again. If not, another 30 seconds.',
        caption: 'With 100 visitors during an outage: without a fuse **all** waited until the limit, with a fuse **three**.',
        svg: `${B(14, 60, 180, 62, 'f-green', ['closed', 'd-bold d-small'], ['everybody asks', S])}${A('M194 80 H268', '-bad')}${T(231, 68, '3 failures', S + ' d-mid')}${B(272, 60, 180, 62, 'f-red', ['blown', 'd-bold d-small'], ['nobody asks, 0 ms', S])}${A('M452 80 H526')}${T(489, 68, '30 s later', S + ' d-mid')}${B(530, 60, 176, 62, 'f-yellow', ['trial', 'd-bold d-small'], ['exactly one asks', S])}${L('M618 60 V24 H104')}${A('M104 24 V56', '-good')}${T(361, 18, 'it works again', 'd-good d-small d-mid')}${L('M618 122 V160 H362')}${A('M362 160 V126', '-bad')}${T(490, 178, 'still broken: another 30 s', 'd-bad d-small d-mid')}`
      },
      {
        id: 'holes', viewBox: '0 0 720 218', title: 'What the wall holds back, and what it does not',
        desc: 'Caught by an error boundary: errors while drawing, in an effect, in the start of a lazy part, in an async transition, inside a setState function. Not caught: click handlers, timers, async work in an effect, on the server while rendering. Never held back by it: endless loops, CSS for the whole page.',
        caption: 'Each line on the left and in the middle was tried out with React 19. The right column cannot be caught by any code in the page.',
        svg: `${B(14, 14, 224, 190, 'f-green', ['caught', 'd-bold d-small'], ['while drawing', R], ['directly in an effect', R], ['file does not arrive (lazy)', R], ['async in a transition', R], ['inside setState(() =&gt; ...)', R])}${B(248, 14, 224, 190, 'f-red', ['not caught', 'd-bold d-small'], ['click', R], ['timer', R], ['async work in an effect', R], ['on the server', R])}${B(482, 14, 224, 190, 'f-grey', ['no wall helps', 'd-bold d-small'], ['endless loop', R], ['CSS for the whole page', R], ['changed built-in functions', R], ['only an iframe separates', S])}`
      },
      {
        id: 'half', viewBox: '0 0 720 180', title: 'Published halfway',
        desc: 'Wrong order: first the plan points to the new version, then the files are uploaded. Whoever comes in between gets a 404. Right order: first all files, then look whether they are there, then change the plan. The old files stay.',
        caption: 'The plan is changed **last**. Then a failed upload is not an accident, but only an upload that somebody repeats.',
        svg: `${T(14, 30, 'wrong', 'd-bad d-small')}${B(80, 10, 160, 36, 'f-yellow', ['plan: version 9', R])}${A('M240 28 H276')}${B(280, 10, 190, 36, 'f-red', ['visitor: chunk-2 is a 404', R])}${A('M470 28 H506')}${B(510, 10, 196, 36, 'f-grey', ['files of version 9 arrive', R])}${T(14, 110, 'right', 'd-good d-small')}${B(80, 90, 140, 36, 'f-grey', ['files of version 9', R])}${A('M220 108 H246')}${B(250, 90, 130, 36, 'f-blue', ['all there?', R])}${A('M380 108 H406', '-good')}${B(410, 90, 140, 36, 'f-green', ['plan: version 9', R])}${A('M550 108 H576')}${B(580, 90, 126, 36, 'f-grey', ['8 stays a week', R])}${T(360, 164, 'open pages still ask for files of version 8', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'sunday', viewBox: '0 0 720 128', title: 'The windy Sunday once more, with walls',
      desc: 'Seven frames with four boxes: order form, reviews, wind, similar kites. 1: order form there after 17 ms. 2: reviews after 60 ms. 3: wind reaches the limit after 800 ms and is replaced by a sentence. 4: after three failures the fuse blows, wind is missing at once. 5: reviews also fail, the version from before is shown. 6: similar kites crash while drawing, the box is empty. 7: wind works again.',
      svg: `<g class="step-frame" data-caption="Step 1: 17 milliseconds after the request, the name, the price and the form are there. The form is plain HTML. Whoever is quick can already order.">${fr(OK, W, W, W, '17 ms: the page has its purpose', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 2: the reviews arrive and slide into their place. The place was as high as they are, so nothing jumps.">${fr(OK, OK, W, OK, '60 ms: helpful parts follow', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: the weather service still has not answered. After 800 milliseconds, the server stops waiting and writes a sentence into the box. The answer is complete.">${fr(OK, OK, ['no forecast now', 'f-yellow'], OK, '800 ms: the limit', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the third visitor has waited too. The fuse blows. The fourth gets the sentence at once, and the weather service gets some rest.">${fr(OK, OK, ['at once: no forecast', 'f-yellow'], OK, 'the fuse has blown, nobody waits', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: now the reviews also stumble. For them, the last good answer is kept. It is from this morning, and that says so underneath. Nobody minds.">${fr(OK, ['from 9:40', 'f-yellow'], ['no forecast', 'f-yellow'], OK, 'old is better than empty, if it says so')}</g>
        <g class="step-frame" data-caption="Step 6: the team for similar kites releases a mistake. It crashes while drawing in the browser. The wall holds, the box stays empty, and the report names the part.">${fr(OK, OK, ['no forecast', 'f-yellow'], ['empty', 'f-red'], 'reported: similar kites, version 31', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: every 30 seconds, one visitor tries the forecast. Now it works, and the fuse closes. Nobody had to press anything. And the order form has not noticed any of this.">${fr(OK, OK, OK, ['empty', 'f-red'], 'orders today: as on any windy Sunday', 'd-good')}</g>`
    }],
    bigPicture: [
      'Each part you add is another thing that can fail. If each of ten parts works 99.9 per cent of the time and the page needs all of them, then it works 99 per cent of the time. That is seven hours a month. So the point is not to make every part perfect. It is that the page does not **need** them.',
      { figure: 'tiers' },
      'Sorting is not a technical question. Somebody from the shop has to be there. In Halloran\'s case it took half an hour, and one surprise came of it: the size table was "helpful" for the team, but whoever buys a kite for a child does not buy without it. It is now built in.'
    ],
    stepsIntro: ['The code of this guide has fourteen tests. The times come from a small server with React 19.3, whose parts were made slow and broken on purpose. What the page looks like meanwhile was not checked in a real browser.'],
    steps: [
      {
        title: 'keep what is needed out of danger',
        body: [
          'Name, price and order form are not a remote. They are built into the page as a package, tested together, and sent in the first piece of HTML. If another team owns them, that is fine: it delivers the package, and the page is built anew.',
          'And the form is a real `<form method="post">`. It works before React has taken over, and also if a script does not arrive at all. This is the cheapest fallback there is, since you do not have to notice that you need it.'
        ]
      },
      {
        title: 'a time limit on the server',
        body: [
          { figure: 'waits' },
          'The kite page used to do `await` for all four parts. So it was as slow as the slowest. With `Suspense`, the server sends what it has and fills in the rest. That looks like the solution, and is half of it: the connection stays open until the last part has come. For eight seconds, the browser shows that it is loading, and each open connection costs the server something.',
          'So each part gets a limit. `AbortSignal.timeout(800)` ends the request. And since not every library listens to a signal, we stop waiting ourselves as well. How long? Take the time within which 99 of 100 answers arrive on a normal day, and add a little.'
        ]
      },
      {
        title: 'the fuse, and the version from before',
        body: [
          { figure: 'fuse' },
          'If the forecast is down for ten minutes, a limit means: everybody waits 800 milliseconds for nothing. And the weather service, which is already struggling, gets even more questions. After three failures in a row, the fuse blows. After 30 seconds, exactly **one** visitor tries.',
          'On the server, this pays off for all visitors. In the browser it is hardly worth it, since each page would have to learn anew that something is down.',
          'For the reviews, there is something better than a sentence: the last good answer. It lies in memory, per kite, for at most a day. With the price I would not do this. An old price is worse than none.'
        ]
      },
      {
        title: 'a wall around each part in the browser',
        body: [
          'Some parts are only loaded in the browser. Each sits in its own box with three things: a limit for loading, an error boundary, and a height that is reserved from the beginning. So the page does not jump, whatever happens.',
          { stepper: 'sunday' },
          'What if something is missing? Helpful parts say it in one calm sentence, with a button. Extras are simply not there. But watch out: if a box in the middle of the page disappears, everything below it jumps up. That is why extras stand at the **end**, or their place keeps its height.',
          'No red boxes with "Error!". The user has done nothing wrong and cannot do anything about it.'
        ]
      },
      {
        title: 'know the holes in the wall',
        body: [
          { figure: 'holes' },
          'An error boundary catches what goes wrong while React is drawing. An error in a click or a timer passes it by. The page stays as it is, only the button does nothing. So there is one more listener for the whole page, `error` and `unhandledrejection`, which looks at the address of the file and says which part it was.',
          'On the server, an error boundary does **not** help. In the lab, a crash in a part that only had an error boundary around it made a 500 out of the whole page. With `Suspense` around it, the server sent the waiting text, and the browser tried again. That is what React intends. So a part on the server always needs both.',
          'And some things are not held back by anything: a loop without an end stops the whole tab, and CSS with `button { display: none }` also hits the order button. Against this, only rules help, such as names that are built into the CSS, or an iframe.'
        ]
      },
      {
        title: '"Try again" that really tries',
        body: [
          'In the first version, the button did nothing. `lazy` remembers its result, also a bad one. If one only sets the error boundary back, the same broken result is drawn again. In the test, the file was asked for exactly once, although it was tried twice. So a new round needs a **new** `lazy`.',
          { callout: { kind: 'version', paras: ['Browsers remember too. Until 2026, the HTML standard said that a module which could not be loaded stays "not loaded" as long as the page is open. The rule was changed in July 2026. Firefox does it since version 155. In Chromium, it was behind a switch in September. So do not rely on it: a second try should ask the plan again and get a file with a different name, or `?again=2` at the end.'] } },
          'That is also what helps with a part that is half-deployed, since then the old name leads nowhere, however often one asks.',
          { figure: 'half' }
        ]
      },
      {
        title: 'switch it off on purpose',
        body: [
          'A wall that nobody has tested is a drawing of a wall. So there is a switch: `?break=wind:slow` or `?break=reviews:crash`, only in the test environment. The test for the page runs once for each part and for each kind, and at the end always asks the same thing: **can one order?** With three parts and three kinds, these are nine runs. They take a minute.',
          { table: { title: 'What is broken, and what is to be seen', head: ['What happens', 'What catches it', 'What one sees'], rows: [
            ['Part hangs for 8 s', 'Limit on the server', 'Page complete after 0.8 s'],
            ['Part is down for 10 minutes', 'Fuse', 'A sentence, at once'],
            ['File is missing', 'Error boundary, new round', 'A sentence and a button'],
            ['Crash while drawing', 'Suspense, error boundary', 'Only this box is empty'],
            ['Crash when clicking', 'Listener for the page', 'Nothing, but a report'],
            ['Loop without an end', 'Nothing', 'The tab hangs']
          ] } },
          'And once a quarter, switch off a part for real, in the morning, with coffee, and with everybody knowing. What you find then does not find you on a Sunday.'
        ]
      }
    ],
    stepsAfter: [
      'If you explain this in an interview, begin with the sorting and not with the technology: what does the page need for its purpose? Then go from outside to inside: limit, fuse, wall, what is shown instead. The two sentences that show experience are "`Suspense` rescues the beginning, but not the end" and "an error boundary does not help on the server".',
      'And keep it in proportion. If all parts come from the same server and the same repository, then most of this is unnecessary. A limit for each request to foreign services, however, is worth it in every application, whether it consists of one part or of ten.'
    ],
    staffIntro: 'A staff-level answer adds four things: who is woken up, how one finds out that nobody sees a part any more, how to roll back, and what many small failures have in common.',
    staffPoints: [
      { title: 'Who is called at night?', body: [
        'If the order form fails, somebody is called. If the wind is missing, a ticket is enough, on Monday. This follows from the sorting, and it has to be written down **before**. Otherwise the loudest alarm wins.',
        { callout: { kind: 'staff', paras: ['The danger of good walls is that nobody notices anything any more. At Halloran\'s, "similar kites" was empty for three weeks, and all numbers were green. So for each part, count how often it was really **seen**, and compare it with last week. A part that quietly disappears is an outage, only a polite one.'] } }
      ] },
      { title: 'Going back must not need a release', body: [
        'If a part has a mistake since this afternoon, its team sets the plan back to the version from before. That takes a minute and no build. And the owner of the page can switch a part off completely, without asking anybody. Both have to be practised, and both have to be written down: who did it, when, why.'
      ] },
      { title: 'Everybody has the same basement', body: [
        'Four parts, four teams, and all four ask the same service who the user is. If it is slow, all of them reach their limit together, and the page is nearly empty. Walls between the parts do not help there. So draw once what each part needs in the background. What turns up everywhere deserves the most care, or a copy.'
      ] },
      { title: 'Limits inside of limits', body: [
        'The page waits 800 milliseconds for the reviews. The reviews wait two seconds for their database. Then they go on working for somebody who has long gone. Each layer should wait **less** than the one above it, and should be told when nobody is waiting any more. The signal of `fetch` closes the connection, and a good server notices this and stops.'
      ] }
    ],
    walks: [
      { label: 'parts.js: limit, fuse, last good answer', lang: 'js',
        code: `// On the server: fetch a part, never wait too long, never throw.
export function makeFuse({ limit = 3, restMs = 30_000, now = Date.now } = {}) {
  let bad = 0, until = 0;
  return {
    closed() {                                 // may we ask?
      if (bad < limit) return true;
      if (now() < until) return false;
      until = now() + restMs;                  // time is up: exactly one may try
      return true;
    },
    worked() { bad = 0; },
    failed() { if (++bad >= limit) until = now() + restMs; },
  };
}

export function makePart({ name, load, ms, keepMs = 0, fuse = makeFuse(), report = () => {}, now = Date.now }) {
  const kept = new Map();                      // the last good answer per kite
  return async function part(key) {
    let why = 'fuse';
    if (fuse.closed()) {
      try {
        const signal = AbortSignal.timeout(ms);
        const data = await Promise.race([load(key, signal), gaveUp(signal)]);
        fuse.worked();
        kept.set(key, { data, at: now() });
        return { state: 'fresh', data };
      } catch (error) {
        fuse.failed();
        why = error.name === 'TimeoutError' ? 'slow' : 'broken';
        report({ name, key, why, message: error.message });
      }
    }
    const old = kept.get(key);
    if (old && now() - old.at < keepMs) return { state: 'kept', data: old.data, why };
    return { state: 'missing', why };
  };
}

// load may ignore the signal, so we stop waiting ourselves
const gaveUp = signal => new Promise((_, no) =>
  signal.addEventListener('abort', () => no(signal.reason), { once: true }));`,
        notes: [
          '`part()` never throws. It always says what it has: `fresh`, `kept` or `missing`. The page has to deal with all three.',
          '`closed()` sets the time anew before the trial starts. So of three simultaneous visitors, only one is sent ahead. One of the tests checks just that.',
          'If the last line `gaveUp` is missing, the test with a part that ignores the signal hangs forever, just like the page on that Sunday.'
        ] },
      { label: 'page.jsx: the kite page on the server', lang: 'jsx',
        code: `import { Suspense, use } from 'react';

// The order form is built into the page. It also works before any script is there.
const Order = ({ kite }) => (
  <form method="post" action="/order">
    <h1>{kite.name}</h1><p>{kite.price}</p>
    <input type="hidden" name="kite" value={kite.id} />
    <button>Order now</button>
  </form>
);

function Part({ answer, show: Show, missing }) {
  const { state, data } = use(answer);                 // never rejects, see parts.js
  return state === 'missing' ? missing : <Show data={data} old={state === 'kept'} />;
}

export function KitePage({ kite, parts }) {
  return (
    <main>
      <Order kite={kite} />
      {parts.map(({ id, height, ...part }) => (
        <section key={id} id={id} style={{ minHeight: height }}>
          <Suspense fallback={<p>One moment ...</p>}><Part {...part} /></Suspense>
        </section>
      ))}
    </main>
  );
}`,
        notes: [
          'The requests are started outside, all at the same time. `use` only waits for the answer.',
          'The order form comes before all `Suspense` places, so it is in the first piece that is sent.'
        ] },
      { label: 'RemoteSlot.jsx: a part that is loaded in the browser', lang: 'jsx',
        code: `import { Component, Suspense, lazy, useMemo, useState } from 'react';

class Bulkhead extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { this.props.onBroken(error); }
  render() { return this.state.error ? this.props.instead : this.props.children; }
}

const inTime = (promise, ms) => {
  let timer;
  const late = new Promise((_, no) => { timer = setTimeout(no, ms, new Error('too slow')); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
};

// load(round) gives { default: Component }. Round 2 should look up the file name again.
export function RemoteSlot({ name, load, ms = 4000, height, optional = false, report, ...props }) {
  const [round, setRound] = useState(1);
  const Remote = useMemo(() => lazy(() => inTime(load(round), ms)), [load, round, ms]);

  const instead = optional ? null : (
    <p>{name} cannot be shown at the moment. <button onClick={() => setRound(r => r + 1)}>Try again</button></p>
  );
  return (
    <section aria-label={name} style={{ minHeight: height }}>
      <Bulkhead key={round} instead={instead} onBroken={e => report({ name, round, message: e.message })}>
        <Suspense fallback={<p>One moment ...</p>}><Remote {...props} /></Suspense>
      </Bulkhead>
    </section>
  );
}`,
        notes: [
          '`round` does two things: it is the `key` of the wall, so that it forgets the error, and it makes a new `lazy`.',
          '`load(round)` can ask the plan again from the second round on. In the test, the first round gives a 404, and the second one works.',
          'Whoever is extra gives `optional`: then nothing is shown instead, but the report still goes out.'
        ] },
      { label: 'blame.js: what the wall does not catch', lang: 'js',
        code: `// Which part is to blame? The address of its files says so: /parts/wind/8f3a/chunk-2.js
const partIn = text => /\\/parts\\/([\\w-]+)\\//.exec(text ?? '')?.[1] ?? 'page';

export function watchErrors(win, report) {
  win.addEventListener('error', e => {                   // clicks, timers
    if (!e.error && !e.filename) return;
    report({ part: partIn(e.error?.stack ?? e.filename), message: e.message });
  });
  win.addEventListener('unhandledrejection', e => {      // async work nobody waited for
    report({ part: partIn(e.reason?.stack), message: String(e.reason?.message ?? e.reason) });
  });
}`,
        notes: [
          'For this, the files of each part must lie under an address with its name. That costs nothing and helps with everything.',
          'Files from another domain only give "Script error." without a trace, unless they are loaded with `crossorigin` and the server allows it.'
        ] },
      { label: 'what the server really did', lang: 'text',
        code: `React 19.3.1, Node 24, one part needs 8 seconds

page                       status  first byte  end
waits for all parts        200     8017 ms     8018 ms
Suspense, no limit         200       15 ms     8014 ms
Suspense, limit 800 ms     200       17 ms      817 ms

one part throws an error while it is drawn on the server
inside of Suspense         200  the waiting text, the browser tries again
only an error boundary     500  the whole page is gone

100 visitors during an outage, limit 80 ms
without a fuse     100 waited, 8.0 s in total
with a fuse          3 waited, 0.2 s in total

React 19, does an error boundary catch it?
drawing, effect, transition (async), setState(() => ...)   yes
click, timer, async function in an effect                  no`,
        notes: ['The limit was 80 and not 800 milliseconds in the test with 100 visitors, so that it does not take so long. The relation stays the same.'] }
    ],
    demos: [
      {
        title: 'Break the kite page',
        intro: 'Choose what happens to the wind part, and how the page is built. Then open the page.',
        markup: `<div class="demo-controls"><label>The wind part <select class="bp-what"><option value="slow">needs 8 seconds</option><option value="ok">works, 60 ms</option><option value="crash">crashes on the server</option></select></label><label>The page <select class="bp-how"><option value="all">waits for everything</option><option value="sus">uses Suspense</option><option value="lim">Suspense and a limit of 800 ms</option></select></label></div>
          <div class="demo-stage"><ol class="bp-list"></ol></div><p class="demo-readout bp-read" aria-live="polite"></p>`,
        css: '.bp-list{margin:0;padding-left:20px;display:grid;gap:6px;font-size:14px}.bp-list .bp-bad{color:#dc2626;font-weight:600}.bp-list .bp-good{color:#16a34a;font-weight:600}',
        js(root, G) {
          const $ = s => root.querySelector(s), li = ([text, c]) => G.el('li', { class: c || '' }, text);
          function show() { const w = $('.bp-what').value, h = $('.bp-how').value; let rows, end;
            if (w === 'ok') { rows = h === 'all' ? [['0.06 s: the whole page', 'bp-good']] : [['0.02 s: order form', 'bp-good'], ['0.06 s: wind, 12 knots']]; end = 'As long as everything works, you hardly see a difference. That is why nobody notices it beforehand.'; }
            else if (w === 'crash') { rows = h === 'all' ? [['0.02 s: status 500, no page', 'bp-bad']] : h === 'sus' ? [['0.02 s: order form', 'bp-good'], ['0.02 s: in place of the wind "One moment ..."'], ['then the browser tries to draw the part itself']] : [['0.02 s: order form', 'bp-good'], ['0.02 s: "No wind forecast at the moment."']]; end = h === 'all' ? 'One part throws an error, and there is no page at all.' : h === 'sus' ? 'React leaves the place open for the browser. If it fails there too, the error boundary takes over.' : 'The loader has caught the error. The page only learns "missing".'; }
            else { rows = h === 'all' ? [['0 to 8 s: a white page', 'bp-bad'], ['8.02 s: everything']] : h === 'sus' ? [['0.02 s: order form', 'bp-good'], ['until 8.01 s: the browser goes on loading', 'bp-bad'], ['8.01 s: wind']] : [['0.02 s: order form', 'bp-good'], ['0.80 s: "No wind forecast at the moment."'], ['0.82 s: finished', 'bp-good']]; end = h === 'all' ? 'This was the Sunday in October.' : h === 'sus' ? 'One can order. But the connection stays open for eight seconds.' : 'One can order, and the page is really finished.'; }
            G.put($('.bp-list'), rows.map(li)); G.put($('.bp-read'), end); }
          $('.bp-what').addEventListener('change', show); $('.bp-how').addEventListener('change', show); show();
        },
        read: 'The times are those from the test with the real server, rounded.'
      },
      {
        title: 'The fuse',
        intro: 'Each press is a visitor. Let the wind service fail, and watch who has to wait.',
        markup: `<div class="demo-controls"><button type="button" class="fz-go">A visitor comes</button><button type="button" class="fz-ten">Ten visitors</button><button type="button" class="fz-time">30 seconds pass</button><label><input type="checkbox" class="fz-down" checked> the wind service is down</label><label><input type="checkbox" class="fz-on" checked> with a fuse</label></div>
          <div class="demo-stage"><p class="fz-state"></p><ul class="fz-log"></ul></div><p class="demo-readout fz-read" aria-live="polite"></p>`,
        css: '.fz-state{margin:0 0 8px;font-weight:700}.fz-log{margin:0;padding-left:20px;font-size:14px;display:grid;gap:4px}',
        js(root, G) {
          const $ = s => root.querySelector(s); let bad = 0, until = 0, now = 0, waited = 0, all = 0, n = 0, log = [];
          function visit() { n++; const fuse = $('.fz-on').checked; if (fuse && bad >= 3) { if (now < until) return log.unshift(`Visitor ${n}: 0 ms, no forecast`); until = now + 30; } const trial = fuse && bad >= 3; if ($('.fz-down').checked) { bad++; if (bad >= 3) until = now + 30; waited++; all += 800; log.unshift(`Visitor ${n}: ${trial ? 'the trial, ' : ''}800 ms, no forecast`); } else { bad = 0; all += 60; log.unshift(`Visitor ${n}: ${trial ? 'the trial, ' : ''}60 ms, 12 knots`); } }
          function show() { const on = $('.fz-on').checked; G.put($('.fz-state'), !on ? 'No fuse' : bad < 3 ? `Fuse closed, ${bad} failures in a row` : now < until ? `Fuse blown, for another ${until - now} s` : 'Fuse blown, the next visitor may try'); G.put($('.fz-log'), log.slice(0, 6).map(t => G.el('li', {}, t))); G.put($('.fz-read'), `${n} visitors, ${waited} of them waited for nothing. ${(all / 1000).toFixed(1)} s of waiting in total.`); }
          $('.fz-go').addEventListener('click', () => { visit(); show(); }); $('.fz-ten').addEventListener('click', () => { for (let i = 0; i < 10; i++) visit(); show(); }); $('.fz-time').addEventListener('click', () => { now += 30; log.unshift('30 seconds later'); show(); }); $('.fz-down').addEventListener('change', show); $('.fz-on').addEventListener('change', show); show();
        },
        read: 'Press "Ten visitors" with and without a fuse. Then repair the service, let 30 seconds pass and send one more.'
      }
    ],
    mistakes: [
      { wrong: 'Loading the order form as a remote like all the others.', right: 'What is needed is built in, and is in the first piece of HTML.' },
      { wrong: '`Suspense` without a time limit.', right: 'The page begins quickly and never finishes. Each part needs a limit.' },
      { wrong: 'One error boundary around the whole page.', right: 'Then a crash in the wind also clears away the order form. One per part.' },
      { wrong: 'Relying on the error boundary on the server.', right: 'It does not catch anything there. `Suspense` does, and a loader that never throws.' },
      { wrong: '"Try again" only sets the error back.', right: '`lazy` remembers the failure. A new round needs a new `lazy`, and best a new address.' },
      { wrong: 'Taking a box out of the middle of the page.', right: 'Everything below jumps. Keep the height, or put extras at the end.' },
      { wrong: 'Hiding missing parts and telling nobody.', right: 'Count how often each part was really seen. Quiet outages last for weeks.' }
    ],
    say: [
      'First I sort the parts together with the business: needed, helpful, extra. What is needed is no remote. It is built into the page, comes in the first piece of HTML, and the form works without a script.',
      'All others get a time limit on the server, about as long as 99 of 100 answers take. Streaming with `Suspense` alone is not enough: the beginning is quick, but the answer stays open until the slowest part arrives. After three failures in a row a circuit breaker opens, so that not everybody waits for nothing. Where it makes sense, I show the last good answer.',
      'In the browser, each part sits in its own error boundary with a reserved height and a limit for loading. It does not catch clicks, timers and async work, so there is a listener for the whole page that puts each error down to a part by the address of the file. And on the server it does not catch anything, there `Suspense` is the boundary.',
      'Against half-finished releases: first all files, then the pointer, and the old files stay. And I test it by breaking each part on purpose, slow, missing and crashing, and each time asking the same question: can one still order?'
    ],
    follow: [
      ['How long should the time limit be?', 'I look at the real times of the part. If 99 of 100 answers arrive within 400 milliseconds, then 800 is generous and 5,000 is pointless, since whoever has not answered by then will not do so in most cases. Then I look at the whole page: all parts are asked at the same time, so the largest limit counts and not the sum. If a part regularly needs longer than the page can wait, it has to be loaded later in the browser, or not at all.'],
      ['Should the server try again if a part fails?', 'Within a page, rarely. A second try doubles the load exactly when the part is struggling, and it eats up the time limit. If at all, then once, only for errors that come quickly, such as a broken connection, and only if there is still time left. In the browser it is different: there a person presses a button, and between the two tries lie seconds.'],
      ['What about the fuse if there are twenty servers?', 'Then each has its own. That is usually fine: instead of three visitors, sixty wait. A common fuse in Redis would be another thing that can fail, in the middle of the way of each request. If the traffic is so spread out that a server hardly ever sees three failures in a row, count by share instead: more than half of the last twenty.'],
      ['Does a slow part in the browser also slow down the others?', 'Yes, as soon as it calculates. All parts share one main thread. While the wind part draws a large map, no button reacts, whoever it belongs to. No error boundary and no limit helps against this. One can measure it with the long tasks per file, and give each part a budget. What cannot keep to it goes into a worker or an iframe of another site, which the browser can put into a process of its own.'],
      ['The part is there but shows nonsense. What then?', 'That is the most unpleasant case, because no error is raised. "£0.00" is a valid price. For what is important, check the content where it comes in: the form with a schema, plus a few simple rules, such as that a price is above zero. If it does not fit, treat it like a missing answer. And when releasing, first let one visitor in a hundred have the new version and compare the numbers. Nonsense is seen in the orders earlier than in the errors.']
    ],
    quiz: [
      ['A part needs 8 seconds, the page uses `Suspense` without a limit. When is the first byte there, and when is the answer finished?', 'After 15 milliseconds, and after 8 seconds.'],
      ['A part crashes on the server and only has an error boundary around it. What does the visitor get?', 'A 500 for the whole page. On the server, only `Suspense` holds an error back.'],
      ['Which of them does an error boundary catch: click, timer, effect, async transition?', 'The effect and the async transition.'],
      ['The fuse has blown, and 30 seconds are over. Three visitors come at the same time. How many ask?', 'One. The time was set anew before it asked.'],
      ['Why does "Try again" need a new `lazy`?', 'It remembers its result, also the failure.'],
      ['In which order do you publish a part?', 'All files, check them, then the pointer. The old files stay.'],
      ['All parts are fine, and yet one of them has been empty for three weeks. How would you notice?', 'By counting how often it was really seen, and comparing it.']
    ],
    takeaways: [
      'What is needed is no remote.',
      'Suspense rescues the beginning, a limit the end.',
      'Three failures: the fuse blows, one visitor tries.',
      'The last good answer beats an empty box.',
      'One error boundary per part, and a listener for the rest.',
      'On the server, only Suspense holds.',
      'A new try needs a new lazy.',
      'Break each part on purpose, and then order.'
    ],
    related: ['mfe-remote-entry-contracts', 'mfe-cross-communication', 'mfe-independent-deploys-canaries', 'mfe-observability-team-attribution', 'error-boundaries-suspense'],
    staff: [
      'Write down beforehand who is called for what.',
      'Count how often each part is seen.',
      'Going back is a pointer and no release.',
      'Look for what all parts need in the background.'
    ],
    sources: [
      ['React: Component, catching rendering errors', 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary'],
      ['React: Suspense, errors on the server', 'https://react.dev/reference/react/Suspense#providing-a-fallback-for-server-errors-and-client-only-content'],
      ['React: renderToPipeableStream', 'https://react.dev/reference/react-dom/server/renderToPipeableStream'],
      ['Martin Fowler: CircuitBreaker', 'https://martinfowler.com/bliki/CircuitBreaker.html'],
      ['MDN: AbortSignal.timeout', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static'],
      ['HTML standard: do not keep failed modules (merged in July 2026)', 'https://github.com/whatwg/html/pull/10327'],
      ['Firefox 155: the same change', 'https://bugzilla.mozilla.org/show_bug.cgi?id=2055211']
    ],
    portal: {
      good: [
        'Sort parts: needed (built in, first HTML, plain form), helpful (limit, last good answer, retry), extra (simply missing, at the end). Measured with an 8 s part: `await` all 8.0 s to first byte, `Suspense` 15 ms but open for 8.0 s, `Suspense` plus an 800 ms limit done at 0.82 s.',
        'Circuit breaker on the server (3 failures, 30 s, one trial). Error boundaries miss clicks, timers and async effects, and do nothing on the server: only `Suspense` turns a crash into a fallback there. Retry needs a new `lazy`. Publish files first, pointer last.'
      ],
      code: { lang: 'js', tags: ['resilience', 'timeout', 'circuit breaker', 'React'], src: "async function part(key) {                       // never throws, never waits too long\n  let why = 'fuse';\n  if (fuse.closed()) {\n    try {\n      const signal = AbortSignal.timeout(800);\n      const data = await Promise.race([load(key, signal), gaveUp(signal)]);\n      fuse.worked(); kept.set(key, { data, at: Date.now() });\n      return { state: 'fresh', data };\n    } catch (e) { fuse.failed(); why = e.name === 'TimeoutError' ? 'slow' : 'broken'; }\n  }\n  const old = kept.get(key);\n  if (old && Date.now() - old.at < KEEP_MS) return { state: 'kept', data: old.data, why };\n  return { state: 'missing', why };\n}" }
    }
  });
})();
