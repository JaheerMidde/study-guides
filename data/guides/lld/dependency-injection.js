(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the four supplied parts, the core with its decision, a note.
  const fr = (clock, rain, tap, mem, hot, core, k, note) => `${[['now', clock], ['forecast', rain], ['tap', tap], ['memory', mem]].map(([n, v], i) => B(12 + i * 176, 12, 168, 56, hot === i ? ye : gr, [n, 'd-mono d-small'], [v, 'd-small']) + `<path class="d-line${hot === i ? '' : ' d-dash'}" d="M${96 + i * 176} 68 V98"/>`).join('')}${B(12, 100, 696, 44, k, [core, 'd-small'])}${T(12, 176, note)}`;

  registerGuide('dependency-injection', {
    schema: 2,
    id: 'dependency-injection', track: 'lld', order: 2, level: 'Medium',
    title: 'What is dependency injection?',
    concepts: ['low-level design', 'testing', 'coupling', 'architecture'],
    verified: '2026-12-26',
    goal: 'The bowling green of a village is watered by a program: in the evening, when it will not rain, and only once a day. One Tuesday somebody runs the tests, and in the middle of a match the sprinkler goes on. The program had fetched its tap itself. By the end of this guide you will be able to say in one sentence what dependency injection is, rebuild such a program so that you can test every hour of the day in a millisecond, do the same in React, and say from when on it becomes too much.',
    question: ['What is dependency injection, and where do you use it in frontend code?'],
    ask: [
      'Explain it in **one sentence**, without a framework.',
      'How does it make code easier to **test**?',
      'What do you use for it in **React**?',
      'What is the difference from a **global** variable, or from replacing a module in a test?',
      'When is it **too much**?'
    ],
    plain: 'A piece of code does not go and get what it needs. It is handed it. That is all. The rest are different ways of handing over.',
    expects: [
      'A definition that fits into one sentence.',
      'That a **parameter** is already dependency injection.',
      'An example from before and after, best with a clock or a network.',
      'That somewhere there is **one** place at which the real things are chosen.',
      'Props and context as the ways in React.',
      'Honesty: false parts can lie, and a container is rarely necessary in the frontend.'
    ],
    words: [
      ['Dependency', 'Something that code needs to do its work: a clock, a network, a store.'],
      ['To inject', 'To hand it in from outside.'],
      ['Hidden dependency', 'One that you cannot see from outside, such as `Date.now()` in the middle.'],
      ['Factory', 'A function that gets the parts and returns something finished.'],
      ['Interface', 'What a part must be able to do, no matter how it does it.'],
      ['Composition root', 'The one place at which the real parts are plugged together.'],
      ['Fake', 'A simple stand-in that really works, only smaller.'],
      ['Mock', 'A stand-in that notes how it was called.'],
      ['Seam', 'A place at which one can exchange something without cutting.'],
      ['Closure', 'A function that remembers the parts with which it was made.'],
      ['Context', 'The way in React to hand something down over many levels.'],
      ['Container', 'A program that does the plugging together by itself.'],
      ['Service locator', 'A global place at which each one fetches things. The opposite of handing in.'],
      ['Contract test', 'The same questions to the false part and to the real one.']
    ],
    prereqs: [
      ['js-objects-arrays', 'objects and functions as values'],
      ['async-js', 'promises and waiting'],
      ['react-context-rerenders', 'handing something down in React']
    ],
    analogy: {
      title: 'the plug and the wall',
      paras: [
        'A lamp does not have a power station of its own inside it. It has a plug. It says: "I need 230 volts, and I do not care where they come from." So you can use it in the kitchen, at your aunt\'s, and on a camping site with a generator. And if you want to see whether it works, you do not have to go to the river where the power is made. You take a battery with the right socket.',
        'Now imagine a lamp that is walled in, with its cable running straight to the power station. It shines just as brightly. But to test it, you have to switch on the power station. This is what code is like that writes `fetch` and `new Date()` in the middle. The **socket** is the interface, and the electrician, who decides once what is behind the wall, is the composition root.'
      ]
    },
    figures: [
      {
        id: 'inside', viewBox: '0 0 720 230', title: 'Fetching it, or being handed it',
        desc: 'On the left a box called evening, with clock, fetch, tap and localStorage inside it, not visible from outside. On the right the box watering with four sockets on its outside; above it real parts, below it paper parts that fit into the same sockets.',
        caption: 'On the left you have to open the box to exchange anything. On the right you see **from outside** what it needs.',
        svg: `${T(12, 22, 'it fetches everything itself', 'd-bold')}${B(12, 36, 290, 150, bad)}${T(157, 60, 'evening()', 'd-mono d-mid')}${['new Date()', 'fetch(…)', 'openTap(…)', 'localStorage'].map((s, i) => B(28 + (i % 2) * 134, 76 + Math.floor(i / 2) * 50, 124, 38, gr, [s, M])).join('')}${T(12, 214, 'from outside: evening()', S)}<path class="d-line d-dash" d="M326 14 V218"/>
          ${T(346, 22, 'it is handed everything', 'd-bold')}${['now', 'forecast', 'tap', 'memory'].map((s, i) => B(346 + i * 91, 36, 85, 34, ok, ['real', 'd-small']) + `<path class="d-line" d="M${388 + i * 91} 70 V90 M${388 + i * 91} 140 V160"/>` + B(346 + i * 91, 160, 85, 34, ye, ['paper', 'd-small'])).join('')}${B(346, 92, 358, 46, bl, ['createWatering({ now, forecast, tap, memory })', M])}${T(346, 214, 'above for the green, below for the test', S)}`
      },
      {
        id: 'root', viewBox: '0 0 720 212', title: 'One place knows the real things',
        desc: 'In the middle main.js, the composition root. It takes the browser things fetch, Date, localStorage and the real tap and hands them to createWatering. createWatering goes to the button. The test is a second such place with paper parts.',
        caption: 'Somebody has to know them. The trick is that it is only **one** file, at the edge.',
        svg: `${T(12, 20, 'the outside world', S)}${['Date', 'fetch', 'real tap', 'localStorage'].map((s, i) => B(12, 30 + i * 44, 130, 36, gr, [s, M]) + A(`M146 ${48 + i * 44} L208 ${84 + i * 14}`)).join('')}${B(214, 66, 160, 76, ye, ['main.js', 'd-bold'], ['plugs it together', S])}${A('M380 104 H414')}${B(420, 72, 140, 64, bl, ['watering', 'd-bold'], ['knows no names', S])}${A('M566 104 H594')}${B(600, 72, 108, 64, gr, ['button', 'd-bold'])}${T(214, 178, 'each test is a second main.js, with paper parts', 'd-small')}${T(214, 200, 'so each test starts from zero', S)}`
      },
      {
        id: 'ways', viewBox: '0 0 720 218', title: 'Five ways of handing over',
        desc: 'A ladder from simple to heavy: a parameter, a factory with closure, props, context, a container. Beside each, when it is enough.',
        caption: 'Take the **lowest** step that suffices. Most frontend code never leaves the first four.',
        svg: `${[['parameter', 'greet(name, now)', 'one function needs one thing', ok], ['factory', 'createWatering({ … })', 'several functions share the same parts', ok], ['props', '&lt;Button onWater={…} /&gt;', 'one level down', bl], ['context', 'useServices()', 'many levels down, rarely changes', bl], ['container', 'container.get("app")', 'the plugging together is itself work', ye]].map(([a, b, c, f], i) => B(12 + i * 18, 10 + i * 41, 110, 34, f, [a, 'd-bold']) + T(136 + i * 18, 32 + i * 41, b, M) + T(420, 32 + i * 41, c, 'd-small')).join('')}`
      },
      {
        id: 'compare', viewBox: '0 0 720 214', title: 'What a test has to do before it can begin',
        desc: 'Two columns. For the old version: turn the clock of the whole program, replace global fetch, replace localStorage, and the real tap still opens: 120 litres. For the new one: hand in four small functions, the real tap stays closed: 0 litres.',
        caption: 'We ran both. In the test of the old version, **120 litres** went through the "real" tap, because nobody had thought of it.',
        svg: `${T(12, 22, 'the old version', 'd-bold')}${['turn the clock of the whole program', 'replace the global fetch', 'invent a localStorage', 'the tap? forgotten'].map((s, i) => B(12, 32 + i * 36, 336, 30, i === 3 ? bad : gr, [s, 'd-small'])).join('')}${T(12, 200, '120 litres through the real tap', 'd-bold')}
          ${T(372, 22, 'the new version', 'd-bold')}${['now: () =&gt; new Date("…T19:00")', 'forecast: async () =&gt; 0', 'tap: { open: async m =&gt; … }', 'memory: { last, remember }'].map((s, i) => B(372, 32 + i * 36, 336, 30, ok, [s, M])).join('')}${T(372, 200, '0 litres', 'd-bold')}`
      },
      {
        id: 'lie', viewBox: '0 0 720 196', title: 'Paper parts can lie',
        desc: 'A list of questions in the middle: is it empty at first, does it remember the last one. Arrows go to the paper memory and to the real memory. Both must give the same answers. Under it an example of a lie: the paper forecast always returns a number, the real one can answer with status 500.',
        caption: 'So ask both the **same** questions. Then a paper part may stand in for the real one with a good conscience.',
        svg: `${B(250, 14, 220, 72, bl, ['the same questions', 'd-bold'], ['empty at first?', 'd-small'], ['remembers the last?', 'd-small'])}${A('M246 50 H200')}${A('M474 50 H520')}${B(12, 22, 182, 56, ye, ['paper', 'd-bold'], ['a variable', S])}${B(526, 22, 182, 56, ok, ['real', 'd-bold'], ['localStorage', S])}<path class="d-line d-dash" d="M12 108 H708"/>${T(12, 136, 'a lie:', 'd-bold')}${T(70, 136, 'the paper forecast always answers. The real one also says 500.')}${T(12, 164, 'Without a test for it, the program would have taken "undefined" for a dry evening.', 'd-small')}${T(12, 184, 'undefined &gt; 5 is false in JavaScript', M)}`
      }
    ],
    steppers: [{
      id: 'evenings', viewBox: '0 0 720 190', title: 'Seven evenings in one second',
      desc: 'Seven frames. Above the four handed-in parts now, forecast, tap and memory with their values in this test, below the decision. Five in the morning: not now. Seven in the evening and dry: watered. Again: already done. Rain 6 millimetres: it will rain. No forecast: 5 minutes. Tap stuck: error, and not marked as done. Then with the real parts.',
      svg: `<g class="step-frame" data-caption="Step 1: five in the morning. The test does not wait until then, it simply says so.">${fr('05:00', 'dry', 'paper', 'empty', 0, 'not now', gr, 'With new Date() in the middle, this test would only be right at certain hours.')}</g>
        <g class="step-frame" data-caption="Step 2: seven in the evening, and dry. The paper tap writes down that it was opened.">${fr('19:00', 'dry', 'opened: [10]', 'empty', 2, 'watered for 10 minutes', ok, 'Nobody gets wet. We only look at what the tap was told.')}</g>
        <g class="step-frame" data-caption="Step 3: once more on the same evening. The memory says no.">${fr('19:00', 'dry', 'opened: [10]', 'today', 3, 'already done today', gr, 'The memory was handed in too. So each test begins with an empty one.')}</g>
        <g class="step-frame" data-caption="Step 4: a new test, a new lawn. Six millimetres of rain are coming.">${fr('19:00', '6 mm', 'opened: []', 'empty', 1, 'it will rain', bl, 'Waiting for real rain would take a while in July.')}</g>
        <g class="step-frame" data-caption="Step 5: the forecast does not answer. This one can hardly be tried out with the real one.">${fr('19:00', 'no line', 'opened: [5]', 'empty', 1, 'watered for 5 minutes', ye, 'Failures are the best reason for handing things in.')}</g>
        <g class="step-frame" data-caption="Step 6: the tap is stuck. The evening must not count as done.">${fr('19:00', 'dry', 'stuck', 'still empty', 2, 'Error: stuck', bad, 'If remember came before open, the lawn would stay dry until tomorrow.')}</g>
        <g class="step-frame" data-caption="Step 7: and now main.js plugs in the real parts. Not a single line of the core changes.">${fr('real clock', 'real weather', 'real tap', 'localStorage', -1, 'the same code', ok, 'One small test makes sure that they are plugged in correctly.')}</g>`
    }],
    bigPicture: [
      'The word sounds like a hospital, but the idea is one of the smallest there is. `greet()` looks at the clock itself. `greet(now)` is told what time it is. The second one is dependency injection. You have been doing it for years, whenever you hand over a function.',
      { figure: 'inside' },
      'What do you gain? Three things. You see from outside what a piece of code needs. You can exchange a part without opening the code. And you can test it without switching on the world: no network, no waiting for the evening, no water.',
      'It costs something too: more parameters, and one jump more until you find out who is really behind a name. So it is worth it for what is slow, dangerous, changeable or from somebody else. It is not worth it for a function that adds two numbers.'
    ],
    stepsIntro: [
      'We take the program that watered the match, find what is hidden in it, and rebuild it in small steps.'
    ],
    steps: [
      {
        title: 'find what is hidden',
        body: [
          'Go through the code and look for everything that reaches **outwards**: `new Date()`, `Date.now()`, `Math.random()`, `fetch`, `localStorage`, `window`, an imported library that does something in the world.',
          'In our old version there are four of them in ten lines, and from outside one sees only `evening()`. Whoever wants to test it has to read it first.',
          '`if (hour < 18)` stays where it is. This is **the** knowledge of the program. What we take out is where the hour comes from.'
        ]
      },
      {
        title: 'hand in the smallest thing that is enough',
        body: [
          'The program does not need a date library. It needs to know what time it is: `now()`. It does not need `fetch`. It needs the millimetres: `forecast()`. The smaller the part, the easier it is to replace.',
          'And name it after what **your** code wants, and not after the library. `forecast()` survives a change of the weather service. `axiosWeatherClient` does not.',
          'A function is often enough. You do not need a class, and you do not need the word "service".'
        ]
      },
      {
        title: 'build it with a factory',
        body: [
          'If several functions need the same parts, you would hand them in with every call. That gets tiring. So hand them in **once**: `createWatering({ now, forecast, tap, memory })` returns an object whose functions remember the parts. Behind it is nothing but a closure.',
          { figure: 'ways' },
          'Take one object with names, and not four parameters in a row. Then nobody confuses the third with the fourth, and a test can say `{ ...parts, rain: 6 }`.'
        ]
      },
      {
        title: 'plug it together in one place',
        body: [
          { figure: 'root' },
          'Somewhere the real things have to be chosen. In the frontend this is usually the file with `createRoot`. It is called the composition root, and it is allowed to know everything. In return, nobody else knows it.',
          'Do **not** let the parts be fetched from a global shelf: `services.get("tap")` in the middle of the function looks similar, but it is the opposite. Then the need is hidden again, and a test has to fill the shelf beforehand and tidy it up afterwards.'
        ]
      },
      {
        title: 'write the tests that were impossible before',
        body: [
          { stepper: 'evenings' },
          'Each test gets a lawn of its own made of paper and changes only what it is about. We let 1,000 evenings go by, and it took 7 milliseconds.',
          { figure: 'compare' },
          'Of course one can also test the old version: turn the clock with fake timers, replace `fetch` globally, replace whole modules with `vi.mock`. That works, and with foreign code it is often the only way. But it holds on to **how** something is built. If you move a file, the test breaks, although nothing is wrong. And what you forget to replace is real.'
        ]
      },
      {
        title: 'do the same in React',
        body: [
          'A prop is dependency injection. `<WaterButton onWater={…} />` does not know what is behind it. For one or two levels, this is the best.',
          'If it is needed far below, take a **context** with the finished parts: `useServices()`. Three things make it pleasant. Without a provider it throws an error with an understandable sentence. The value is built once outside of the component, so that not everybody is drawn anew each time. And only what hardly ever changes goes in: tools, and not data.',
          'In the test, you put a provider with paper parts around it. For requests, replacing the network itself is often nicer still, as with MSW, because then the real code for fetching is tested too.'
        ]
      },
      {
        title: 'check the paper, and know when to stop',
        body: [
          { figure: 'lie' },
          'A paper part only shows that your code gets along with **your idea** of the world. So ask the paper one and the real one the same questions, in one test that runs twice. And test `main.js` once, with the real plugging together.',
          'When is it too much? If there is only one way and there will never be a second. If somebody writes an interface for each function "just in case". If you need five files to find out that a button says hello.',
          'And a **container**? We built one with about a dozen lines. It makes each thing once and finds circles. In the backend with 200 parts, this is a blessing. In a React app with six, the plugging together is six lines, and everybody can read them.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Hand in, or simply import?' },
      { table: { title: 'A quick test', head: ['The thing', 'Hand it in?', 'Because'], rows: [['time, chance', 'yes', 'otherwise a test is right only sometimes'], ['network, storage, payment', 'yes', 'slow, dangerous, can fail'], ['analytics, error monitoring', 'yes', 'gets exchanged, and must not send anything in a test'], ['a function that formats a price', 'no', 'same input, same result'], ['React, a component library', 'no', 'you would not exchange it without rewriting'], ['your own rules', 'no', 'this is exactly what you want to test']] } },
      { callout: { kind: 'staff', paras: ['Interviewers like to ask: "Is that not the same as dependency **inversion**?" No, but they are related. Injection is how something gets in: from outside. Inversion, the D in SOLID, is about who sets the rules: the core says "I need `forecast()`", and the weather service adapts to it, and not the other way round. One can inject without inverting, for example a whole Axios object.'] } }
    ],
    staffIntro: 'In one file it is a trick for tests. Across many teams it decides who has to wait for whom.',
    staffPoints: [
      { title: 'Draw the border where the pain is', body: [
        'If you hand in everything, nobody finds anything any more. If you hand in nothing, each change hits everybody. So look at the last six months: what was exchanged, what failed, what made tests red without a reason? Usually it is the same three or four things, for example the network, the analytics, the sign-in. These get a clean socket. The rest may stay an ordinary import, and that is no shame, but a decision.'
      ] },
      { title: 'A socket belongs to those who use it', body: [
        'If the team of the weather service writes the interface, it will look like their service, with eleven methods and their error codes. If the lawn writes it, it is called `forecast()` and returns a number. Between the two there is then a small adapter, and this is the only place that knows both. If the service is changed, one file is touched. This sounds like a detail, but it is the difference between "we have moved in an afternoon" and "we are planning a quarter for it".'
      ] },
      { title: 'With separately built parts it becomes serious', body: [
        'Several teams, several bundles, one page: who creates the client for the network? If each one brings its own, there are four sign-ins and four caches. So let the shell create it, and hand it to the parts when they are mounted, with a version number in the interface. And agree on what a part does if something is missing. "Then I work without analytics" is a good answer. "Then the page stays white" is not.'
      ] },
      { title: 'Teach it through a bug, and not through the word', body: [
        'If you write "please use dependency injection" in a review, you get an interface for each file. Say instead: "This test will be red tomorrow after six in the evening." Then show the smallest change, a parameter `now` with a sensible default: `function isOpen(now = new Date())`. This one sign of equality brings most of the benefit into old code, and nobody who calls it has to change anything.'
      ] }
    ],
    walks: [
      { label: 'before.js: the version that watered the match', lang: 'js',
        code: `// Everything it needs, it fetches itself. From outside one sees nothing of it.
import { openTap } from './real-tap.js';

export async function evening() {
  const hour = new Date().getHours();
  if (hour < 18 || hour > 21) return 'not now';
  const { rain } = await (await fetch('/api/forecast')).json();
  if (rain > 5) return 'it will rain';
  await openTap(10);
  localStorage.setItem('last', Date.now());
  return 'watered';
}`,
        notes: [
          'Four hidden things: the clock, the network, the tap, the storage.',
          'And a bug that nobody could test: if the forecast is missing, nothing at all happens.'
        ] },
      { label: 'watering.js: the same knowledge, with four sockets', lang: 'js',
        code: `// It says what it needs. Who supplies it is none of its business.
export function createWatering({ now, forecast, tap, memory }) {
  return {
    async evening() {
      const hour = now().getHours();
      if (hour < 18 || hour > 21) return 'not now';
      if (memory.last() === now().toDateString()) return 'already done today';
      const rain = await forecast().catch(() => null);                    // no answer: better a little than nothing
      if (rain > 5) return 'it will rain';
      const minutes = rain === null ? 5 : 10;
      await tap.open(minutes);
      memory.remember(now().toDateString());
      return \`watered for \${minutes} minutes\`;
    },
  };
}`,
        notes: [
          'The first line is now the list of everything it needs.',
          '`remember` comes **after** `open`. The test with the stuck tap watches over it.'
        ] },
      { label: 'main.js: the one place with the real things', lang: 'js',
        code: `// The one place where the real things are chosen and plugged together.
import { createWatering } from './watering.js';
import { openTap } from './real-tap.js';

export const start = ({ fetch, storage }) => createWatering({
  now: () => new Date(),
  forecast: async () => { const r = await fetch('/api/forecast'); if (!r.ok) throw new Error('forecast ' + r.status); return (await r.json()).rain; },
  tap: { open: openTap },
  memory: { last: () => storage.getItem('last'), remember: day => storage.setItem('last', day) },
});`,
        notes: [
          'Here, and only here, does it say that the forecast comes from `/api/forecast`.',
          'The line with `r.ok` belongs here too. The core only wants a number or an error.'
        ] },
      { label: 'watering.test.js: a lawn made of paper', lang: 'js',
        code: `import { test, expect, vi, describe } from 'vitest';
import { createWatering } from './watering.js';
import { start } from './main.js';
import { createContainer } from './container.js';
import * as real from './real-tap.js';

// A lawn made of paper. Each test changes only what it is about.
function lawn({ at = '2026-07-14T19:00', rain = 0, ...other } = {}) {
  const opened = []; let last = null;
  const parts = { now: () => new Date(at), forecast: async () => rain, tap: { open: async m => { opened.push(m); } }, memory: { last: () => last, remember: d => { last = d; } }, ...other };
  return { ...createWatering(parts), opened };
}

test.each([['05:00', 'not now'], ['17:59', 'not now'], ['18:00', 'watered for 10 minutes'], ['21:59', 'watered for 10 minutes'], ['22:00', 'not now']])('at %s: %s', async (time, answer) => {
  expect(await lawn({ at: '2026-07-14T' + time }).evening()).toBe(answer);
});
test.each([[5, [10]], [6, []]])('%i mm of rain opens the tap %j', async (rain, opened) => { const g = lawn({ rain }); await g.evening(); expect(g.opened).toEqual(opened); });
test('without a forecast it gives a little', async () => { const g = lawn({ forecast: async () => { throw new Error('no line'); } }); expect(await g.evening()).toBe('watered for 5 minutes'); });
test('only once a day', async () => { const g = lawn(); await g.evening(); expect(await g.evening()).toBe('already done today'); expect(g.opened).toEqual([10]); });
test('if the tap is stuck, today does not count as done', async () => {
  let stuck = true; const g = lawn({ tap: { open: async () => { if (stuck) throw new Error('stuck'); } } });
  await expect(g.evening()).rejects.toThrow('stuck'); stuck = false; expect(await g.evening()).toBe('watered for 10 minutes');
});
test('in all these tests, the real tap stayed closed', () => expect(real.litres).toBe(0));

test('the version before: it needs three tricks, and it opens the real tap', async () => {
  vi.useFakeTimers({ now: new Date('2026-07-14T19:00') }); vi.stubGlobal('fetch', async () => ({ json: async () => ({ rain: 0 }) })); vi.stubGlobal('localStorage', { setItem() {} });
  const { evening } = await import('./before.js'); expect(await evening()).toBe('watered'); expect(real.litres).toBe(120);
  vi.useRealTimers(); vi.unstubAllGlobals();
});

// Do the false things behave like the real ones? The same questions to both.
const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) }; };
const memories = { paper: () => { let last = null; return { last: () => last, remember: d => { last = d; } }; }, real: () => { const storage = store(); return { last: () => storage.getItem('last'), remember: d => storage.setItem('last', d) }; } };
describe.each(Object.keys(memories))('memory: %s', which => { test('remembers the last day, and knows nothing at first', () => { const m = memories[which](); expect(m.last()).toBeNull(); m.remember('Tue'); m.remember('Wed'); expect(m.last()).toBe('Wed'); }); });

test('main plugs it together: an answer 500 is no rain, but an error', async () => {
  vi.useFakeTimers({ now: new Date('2026-07-14T19:00') }); const w = start({ fetch: async () => ({ ok: false, status: 500 }), storage: store() }); expect(await w.evening()).toBe('watered for 5 minutes'); vi.useRealTimers();
});

test('container: makes each thing once, names what is missing, finds circles', () => {
  const made = vi.fn(() => ({ t: 1 })), c = createContainer({ tap: made, a: get => ({ tap: get('tap') }), b: get => ({ tap: get('tap'), a: get('a') }), x: get => get('y'), y: get => get('x'), z: get => get('hose') });
  expect(c.get('b').a.tap).toBe(c.get('b').tap); expect(made).toHaveBeenCalledTimes(1);
  expect(() => c.get('x')).toThrow('In a circle: x > y > x'); expect(() => c.get('z')).toThrow('Nobody knows how to make "hose" (needed by z)');
  expect(c.with({ tap: () => 'paper' }).get('a').tap).toBe('paper'); expect(c.get('a').tap).toEqual({ t: 1 });
});`,
        notes: [
          'In all, 18 tests passed with Vitest 5.1.2, 2 of them for React.',
          'The test "the version before" shows both: the three tricks, and the 120 litres.',
          'The memories are asked the same questions: a variable, and the one from `main.js`. Behind the second one there is a Map in place of the localStorage of a browser.'
        ] },
      { label: 'Green.jsx: handed down with a context', lang: 'jsx',
        code: `import { createContext, useContext, useState } from 'react';

const Services = createContext(null);
export const ServicesProvider = Services.Provider;
export function useServices() {
  const services = useContext(Services);
  if (!services) throw new Error('useServices needs a <ServicesProvider> around it');
  return services;
}

export function WaterButton() {
  const { watering } = useServices(), [answer, setAnswer] = useState('');
  return <><button onClick={async () => setAnswer(await watering.evening())}>Water</button><p role="status">{answer}</p></>;
}`,
        notes: [
          'The start value of the context is `null` on purpose. A sensible-looking default would hide a forgotten provider.',
          'In the test, the button simply gets a watering that always says "it will rain".'
        ] },
      { label: 'container.js: what the big ones do, in small', lang: 'js',
        code: `// A tiny container: names in, finished things out. Worth it only when the wiring itself becomes work.
export function createContainer(recipes) {
  const ready = new Map(), path = [];
  const get = name => {
    if (ready.has(name)) return ready.get(name);
    if (!Object.hasOwn(recipes, name)) throw new Error(\`Nobody knows how to make "\${name}" (needed by \${path.at(-1) ?? 'you'})\`);
    if (path.includes(name)) throw new Error('In a circle: ' + [...path, name].join(' > '));
    path.push(name);
    try { const thing = recipes[name](get); ready.set(name, thing); return thing; } finally { path.pop(); }
  };
  return { get, with: other => createContainer({ ...recipes, ...other }) };
}`,
        notes: [
          'A recipe gets `get` and fetches the parts it needs. Each thing is made once.',
          'Circles are reported with the whole way: "In a circle: x > y > x".',
          'Angular has such a thing built in. In a React app you will rarely miss it.'
        ] }
    ],
    demos: [
      {
        title: 'Turn the clock by hand',
        intro: 'The same function, twice. On the left it looks at the clock itself, on the right it is handed one. Try to test all hours.',
        markup: `<div class="demo-controls"><label>Handed-in hour <input type="range" class="cl-hour" min="0" max="23" value="5"></label><label>Rain in mm <input type="range" class="cl-rain" min="0" max="12" value="0"></label><button type="button" class="cl-all">Test all 24 hours</button></div>
          <div class="demo-stage cl-two"><div><b>evening()</b><p class="cl-own"></p></div><div><b>evening(now, rain)</b><p class="cl-in"></p></div></div><p class="demo-readout cl-read" aria-live="polite"></p>`,
        css: '.cl-two{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}.cl-two>div{border:1px solid #8791a7;border-radius:8px;padding:8px 12px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const decide = (hour, rain) => hour < 18 || hour > 21 ? 'not now' : rain > 5 ? 'it will rain' : 'watered';
          const own = () => decide(new Date().getHours(), 0), show = t => { const h = +$('.cl-hour').value, r = +$('.cl-rain').value; G.put($('.cl-own'), 'It is ' + new Date().getHours() + ' o’clock with you: ' + own() + '. You cannot change this from outside.'); G.put($('.cl-in'), 'At ' + h + ' o’clock with ' + r + ' mm: ' + decide(h, r) + '.'); G.put($('.cl-read'), t); };
          const draw = () => show('On the left, the sliders have no effect.');
          ['.cl-hour', '.cl-rain'].forEach(s => $(s).addEventListener('input', draw));
          $('.cl-all').addEventListener('click', () => { const hours = Array.from({ length: 24 }, (_, h) => h), yes = hours.filter(h => decide(h, 0) === 'watered'); show('Right: all 24 hours tested, it waters at ' + yes.join(', ') + '. Left: 1 of 24 hours tested. For the others you would have to come back.'); });
          draw();
        },
        read: 'Move the hour to 18 and the rain to 6. This border, 5 or 6 millimetres, is exactly what a test should check.'
      },
      {
        title: 'Real or paper?',
        intro: 'Plug the program together. Choose for each socket what goes in, and let one evening go by.',
        markup: `<div class="demo-controls di-parts"></div><div class="demo-controls"><button type="button" class="di-go">Let one evening go by</button></div>
          <div class="demo-stage"><p class="di-kind"></p></div><p class="demo-readout di-read" aria-live="polite"></p>`,
        css: '.di-kind{margin:0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const P = [['now', 'Clock', [['real', 'real, now 11 in the morning', 11], ['paper', 'paper, 19:00', 19]]], ['rain', 'Forecast', [['real', 'real, takes 3 seconds', 0], ['paper', 'paper, 0 mm', 0], ['paper', 'paper, 8 mm', 8], ['paper', 'paper, no line', null]]], ['tap', 'Tap', [['real', 'real', true], ['paper', 'paper', false]]]];
          const sel = P.map(([, label, os]) => G.el('select', { 'aria-label': label }, ...os.map(([, t], i) => G.el('option', { value: String(i) }, t))));
          G.put($('.di-parts'), ...P.map(([, label], i) => G.el('label', {}, label + ' ', sel[i])));
          const pick = () => P.map((p, i) => p[2][+sel[i].value]);
          function kind() { const n = pick().filter(p => p[0] === 'real').length; G.put($('.di-kind'), n === 3 ? 'All parts are real: this is main.js, the program at the green.' : n === 0 ? 'All parts are paper: this is a unit test.' : n + ' of 3 parts real: a mixture. Know why you want it.'); }
          sel.forEach(s => s.addEventListener('change', kind));
          $('.di-go').addEventListener('click', () => {
            const [now, rain, tap] = pick(); let t;
            if (now[2] < 18) t = 'It said "not now". ' + (now[0] === 'real' ? 'With the real clock you would have to come back in the evening.' : '');
            else if (rain[2] > 5) t = 'It said "it will rain". The tap was not touched.';
            else { const m = rain[2] === null ? 5 : 10; t = 'It opened the tap for ' + m + ' minutes. ' + (tap[2] ? 'The real one! ' + m * 12 + ' litres on the players.' : 'On paper: we read "open(' + m + ')", and everybody stayed dry.'); }
            G.put($('.di-read'), t + (now[2] >= 18 && rain[0] === 'real' ? ' And you waited 3 seconds for the forecast.' : ''));
          });
          kind(); G.put($('.di-read'), 'Nothing has happened yet.');
        },
        read: 'Take a paper clock and leave the tap real. This is what happened on that Tuesday. The numbers are invented.'
      }
    ],
    mistakes: [
      { wrong: '"Dependency injection needs a framework."', right: 'A parameter is enough.' },
      { wrong: 'new Date() in the middle of a rule.', right: 'now() as a part, with a sensible default.' },
      { wrong: 'Handing in the whole Axios client.', right: 'The smallest thing: forecast().' },
      { wrong: 'services.get("tap") inside the function.', right: 'This is a shelf, and the need is hidden again.' },
      { wrong: 'Data that changes often in the services context.', right: 'Only tools. Data belongs in state or a store.' },
      { wrong: 'Trusting only the paper parts.', right: 'The same questions to the real one, and one test for main.js.' },
      { wrong: 'An interface for each function.', right: 'Only where something is slow, dangerous or exchanged.' }
    ],
    say: [
      'Dependency injection means: code does not fetch what it needs, it is handed it. A parameter is already enough for this.',
      'It pays off with time, network, storage and everything that acts in the world. So I can test each hour of the day and each failure, quickly and without side effects.',
      'I hand in the smallest thing, named after what my code wants. At one place at the edge the real parts are plugged together.',
      'In React these are props and, for tools far below, context. I have rarely needed a container in the frontend.'
    ],
    follow: [
      ['Why not simply replace the module in the test?', 'I do that with foreign code that I cannot change. But vi.mock holds on to the path of a file, so the test knows how the inside is built. If I move the file, it goes red, although everything works. And what I forget to replace is real. With parameters, a missing part is noticed at once, because it is undefined. A good middle way for requests is MSW: it replaces the network, and my whole code stays real.'],
      ['How do you bring this into an old project?', 'Not by rebuilding. I look for the place that hurts, for example a test that is red in the evening. There I add a parameter with a default: function isOpen(now = new Date()). Nobody who calls it has to change anything, and the test can now say the time. If there are more of them in one file, I make a factory out of it, and the old export calls it with the real parts. So it goes on file by file, and it can be stopped at any time.'],
      ['Does it make the code slower or bigger?', 'You will not measure it. A call through a property costs next to nothing. There is one real point: a bundler can throw away what nobody imports. If I hand in one big object with forty functions, all forty stay in the bundle. So small parts help here too. With a container that finds things by name, this effect is stronger still, because the bundler cannot know any more which names are used.'],
      ['How do Server Components change this?', 'Context is not available in Server Components. There I import a module that is allowed to run only on the server, or hand the parts in as ordinary arguments to a function that I call. For things that belong to one request, like the signed-in person, one uses cache from React, so that each request gets its own. The idea stays the same: the page should not know which database is behind it. Only the way of handing over is a different one.'],
      ['What is the difference between a fake and a mock?', 'A fake really works, only in a simple way: a memory in a variable, a tap that writes down minutes. A mock mainly notes how it was called, and the test then checks the calls. I prefer fakes, because they check the result and not the way. If a test says "open was called once with 10", that is fine here, since opening is the result. If it checks five calls in their order, it only copies the code.']
    ],
    quiz: [
      ['Say in one sentence what dependency injection is.', 'Code does not fetch what it needs itself, but is handed it from outside.'],
      ['Which hidden dependencies were in the old version?', 'The clock, fetch, the tap and localStorage.'],
      ['What is the composition root?', 'The one place at which the real parts are chosen and plugged together, here main.js.'],
      ['Why is services.get("tap") in the middle of the code not the same?', 'The need is hidden again. From outside one does not see that a tap is needed.'],
      ['Why did 120 litres flow in the test of the old version?', 'Clock, fetch and storage had been replaced, and the tap had been forgotten.'],
      ['How do you make sure that a paper part does not lie?', 'Ask it and the real part the same questions, in the same test.'],
      ['What belongs in a services context in React, and what does not?', 'Tools that hardly ever change. Not data that changes often.']
    ],
    takeaways: [
      'Do not fetch it, be handed it.',
      'A parameter is enough.',
      'Time, chance and network do not belong in rules.',
      'Hand in the smallest thing.',
      'One place knows the real parts.',
      'Failures become easy to test.',
      'Paper can lie, so check it.',
      'A container only when plugging in is work.'
    ],
    related: ['solid-patterns', 'mock-network-msw', 'frontend-testing-strategy', 'event-emitter', 'frontend-api-client'],
    staff: [
      'Sockets where it has hurt before.',
      'The user of a socket decides its shape.',
      'The shell creates it, the parts are given it.',
      'Show the red test, not the word.'
    ],
    sources: [
      ['Martin Fowler: Inversion of control containers and the dependency injection pattern', 'https://martinfowler.com/articles/injection.html'],
      ['Martin Fowler: Mocks aren’t stubs', 'https://martinfowler.com/articles/mocksArentStubs.html'],
      ['Mark Seemann: Composition root', 'https://blog.ploeh.dk/2011/07/28/CompositionRoot/'],
      ['React: Passing data deeply with context', 'https://react.dev/learn/passing-data-deeply-with-context'],
      ['Vitest: Mocking modules', 'https://vitest.dev/guide/mocking/modules'],
      ['Angular: Dependency injection', 'https://angular.dev/guide/di']
    ],
    portal: {
      good: [
        'Code does not fetch what it needs, it is handed it; a parameter is enough (function isOpen(now = new Date())). Worth it for time, chance, network, storage, analytics. Hand in the smallest thing, named after your need: forecast(), not axiosClient. Factory + closure for several functions; one composition root (main.js) picks the real parts.',
        'React: props, or a services context for tools (throws without a provider, stable value). Not a service locator: services.get() hides the need again. Fakes can lie → same contract test for fake and real, plus one test of the wiring. Containers rarely needed in the frontend.'
      ],
      code: { lang: 'js', tags: ['dependency injection', 'testing', 'low-level design'], src: "// The core: knows the rules, not the world\nexport function createWatering({ now, forecast, tap, memory }) {\n  return {\n    async evening() {\n      const hour = now().getHours();\n      if (hour < 18 || hour > 21) return 'not now';\n      if (memory.last() === now().toDateString()) return 'already done today';\n      const rain = await forecast().catch(() => null);\n      if (rain > 5) return 'it will rain';\n      await tap.open(rain === null ? 5 : 10);\n      memory.remember(now().toDateString());            // only after it worked\n      return 'watered';\n    },\n  };\n}\n\n// main.js: the one place with the real parts\n// createWatering({ now: () => new Date(), forecast: getRain, tap: realTap, memory: browserMemory });\n\n// In a test: a lawn made of paper\nconst lawn = (part = {}) => { let last = null; const opened = [];\n  return { opened, ...createWatering({ now: () => new Date('2026-07-14T19:00'), forecast: async () => 0,\n    tap: { open: async m => { opened.push(m); } }, memory: { last: () => last, remember: d => { last = d; } }, ...part }) }; };\n// await lawn({ forecast: async () => 8 }).evening()  -> 'it will rain'\n\n// React: tools far below\nconst Services = createContext(null);\nexport function useServices() {\n  const s = useContext(Services);\n  if (!s) throw new Error('useServices needs a <ServicesProvider> around it');\n  return s;\n}" }
    }
  });
})();
