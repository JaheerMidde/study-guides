(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('client-feature-flags-no-flicker', {
    schema: 3,
    id: 'client-feature-flags-no-flicker',
    track: 'design',
    order: 19,
    level: 'Medium',
    title: 'Design client-side feature flags with safe defaults and no flicker',
    concepts: ['architecture', 'performance', 'experiments', 'reliability'],
    verified: '2026-12-29',
    goal: 'After this guide you can show a new version to only a part of the visitors, without flicker, and with a safe answer when something fails.',
    ask: ['Some visitors should see a new version of a page. **Where** and **when** is this decided?', 'How does the same person get the **same** answer tomorrow, without a list of all persons?', 'The flag service does **not answer**. What do visitors see, and how long do they wait?', 'Pages come from a **CDN**. How does it know who gets which version?'],
    plain: 'You want to show a new checkout to 10 percent of the visitors first. If something goes wrong, you switch it off without a release. How does it work?',
    start: {
      know: 'You know React, and that a server can create HTML (hydration).',
      need: 'At first a flag is only an `if`. The question is: who fills in the answer, when, and what happens if there is none? With the wrong moment the page flickers.'
    },
    words: [
      ['Feature flag', 'A switch in the code that can be changed without a release.'], ['Rule', 'Who gets the new version, for example "10 percent".'], ['Value', 'The answer for one person: on or off.'], ['Safe value', 'The answer when nothing is known.'], ['Flicker', 'First the old version appears, then the new one.'], ['Hash', 'A calculation that makes the same number from the same text.'], ['Rollout', 'Giving it to more and more people, step by step.'], ['Experiment', 'Two groups see different versions, and one compares.'], ['Exposure', 'The note: this person has really seen this version.']
    ],
    big: [
      { figure: 'when' },
      { ordered: ['Decide on the server, before the first picture.', 'Give every person a fixed place with a hash.', 'Have a safe value in the code.', 'Tell the CDN what differs.', 'Remove the flag when it is finished.'] }
    ],
    lesson: [
      {
        title: 'A flag is an if',
        body: [
          { word: ['Feature flag', 'Both versions are in the code. A value from outside decides:'] },
          { code: { label: 'Checkout.jsx', lang: 'jsx', src: "return flags.newCheckout ? <NewCheckout /> : <OldCheckout />;" } },
          { table: { title: 'What are flags used for?', head: ['Use', 'Example', 'How long?'], rows: [['release step by step', '1, 10, 50, 100 percent', 'weeks'], ['experiment', 'green or blue button', 'weeks'], ['emergency switch', 'switch off the search when it is overloaded', 'permanent']] } },
          { word: ['Rule', 'It is on the server: "newCheckout: 10 percent, and always for Asha".'] },
          { word: ['Value', 'And this is the result for **one** person: `true` or `false`. The browser only needs the value, never the rule.'] },
          { think: { q: 'Is a flag suitable for protecting something secret?', a: 'No. Anybody can change values in their browser. The server must check permissions itself.' } }
        ]
      },
      {
        title: 'Where does the flicker come from?',
        body: [
          'The obvious solution is a request in the browser. Look what happens:',
          { stepper: 'flicker' },
          { word: ['Flicker', 'The page has already been painted before the answer comes. Then everything jumps.'] },
          'A spinner instead is not better: then **all** visitors wait for a switch, even the 90 percent for whom nothing changes.',
          'So decide **before** the first picture: the server knows the values, draws the right version, and sends the values along in the HTML. The browser reads them and draws the same.',
          { code: { label: 'on the server', lang: 'jsx', src: "// app/layout.jsx\nexport default async function Layout({ children }) {\n  const flags = await flagsFor(await cookies());\n  return <FlagProvider flags={flags}>{children}</FlagProvider>;    // also goes to the browser\n}" } },
          { demo: 0 },
          { think: { q: 'Why must server and browser have the same value?', a: 'Otherwise React reports a hydration error, because the HTML from the server does not match.' } }
        ]
      },
      {
        title: 'Give every person a fixed place',
        body: [
          'With `Math.random() < 0.1`, the version would change with every visit. And a list of all persons is too large.',
          { word: ['Hash', 'It makes a number from a text. The same text always gives the same number. From it we make a place from 0 to 99.'] },
          { play: { id: 'place', title: 'Try it: the place', js: "function place(text) {\n  let hash = 2166136261;\n  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);\n  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);     // mix well once more\n  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);\n  return ((hash ^ (hash >>> 16)) >>> 0) % 100;\n}\n\nfor (const id of ['visitor-1', 'visitor-2', 'visitor-3']) {\n  console.log(id, place('newCheckout:' + id), place('newCheckout:' + id), '| other flag:', place('newSearch:' + id));\n}\n\n// is it really 10 percent?\nlet count = 0;\nfor (let i = 0; i < 10000; i++) if (place('newCheckout:' + i) < 10) count++;\nconsole.log(count, 'of 10000');", task: 'You do not have to understand the calculation. Important: same text, same number. What changes with 20 percent instead of 10?' } },
          { word: ['Rollout', 'From 10 to 20 percent: places 0 to 9 stay in, 10 to 19 are added. Nobody loses the new version again.'] },
          { stepper: 'rollout' },
          { think: { q: 'Why is the name of the flag also in the text?', a: 'Otherwise the same people would always be the first to get everything new, with all its mistakes.' } }
        ]
      },
      {
        title: 'When nothing is known',
        body: [
          { word: ['Safe value', 'It is in the code, right beside the flag. It counts if the service does not answer, if the rule is broken, or if the flag has been deleted.'] },
          { play: { id: 'safe', title: 'Try it: always an answer', js: "const place = id => Number(id.at(-1)) * 10;          // very simple, only for this example\n\nfunction decide(rule, id, safe) {\n  if (!rule || typeof rule.on !== 'boolean') return safe;      // nothing known\n  if (!rule.on) return false;                                    // switched off for all\n  if (rule.always?.includes(id)) return true;\n  return place(id) < rule.percent;\n}\n\nconst rule = { on: true, percent: 30, always: ['asha-9'] };\nconsole.log('ravi-1:', decide(rule, 'ravi-1', false));\nconsole.log('ravi-7:', decide(rule, 'ravi-7', false));\nconsole.log('asha-9:', decide(rule, 'asha-9', false));\nconsole.log('switched off:', decide({ ...rule, on: false }, 'asha-9', false));\nconsole.log('service is down:', decide(undefined, 'ravi-1', false));", task: 'For an emergency switch "search is allowed", which safe value would be right?' } },
          'And nobody waits for the service: the server fetches the rules every 30 seconds **in the background** and keeps the last good ones. Deciding is then only a calculation without a network.',
          { think: { q: 'Is the safe value always `false`?', a: 'No. For "search is allowed" it is `true`. Ask: what should happen if we know nothing?' } }
        ]
      },
      {
        title: 'A rule with conditions, step by step',
        body: [
          '"10 percent" is the simplest rule. In reality there are more: "The team sees it always. In India for 50 percent. Otherwise nobody, and never on version 3 of the app." How does one decide in such a case?',
          'A rule is a list of lines. One goes through it **from top to bottom**, and the first line that fits decides:',
          { play: { id: 'rules', title: 'Try it: the first line that fits', task: 'Put the last line at the top. Who sees the new version now?', js: "const hash = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 100; };\n\nconst flag = { name: 'newCheckout', safe: false, lines: [\n  { if: { app: v => v === 3 },              give: false },                 // known to be broken there\n  { if: { mail: v => v?.endsWith('@shop.example') }, give: true },         // the team\n  { if: { country: v => v === 'IN' },       percent: 50, give: true },     // half of India\n] };\n\nfunction decide(flag, person) {\n  for (const line of flag.lines) {\n    const fits = Object.entries(line.if).every(([field, test]) => test(person[field]));\n    if (!fits) continue;                                                   // next line\n    if (line.percent !== undefined && hash(flag.name + person.id) >= line.percent) continue;\n    return { value: line.give, why: Object.keys(line.if).join() };\n  }\n  return { value: flag.safe, why: 'nothing fitted' };\n}\nconsole.log(decide(flag, { id: 'u1', app: 3, mail: 'asha@shop.example' }));\nconsole.log(decide(flag, { id: 'u2', app: 4, mail: 'asha@shop.example' }));\nfor (const id of ['u3', 'u4', 'u5', 'u6']) console.log(id, decide(flag, { id, app: 4, country: 'IN' }));" } },
          'The order is important. "Never on version 3" stands at the top, so that not even the team gets it.',
          'And each answer says **why**. When support asks "Why does this customer see the old page?", you can give an answer. Without the reason one searches for hours.',
          { callout: { kind: 'warn', title: 'Do not send the rules to the browser', paras: ['They contain addresses and plans. The browser only gets the finished values: `{ newCheckout: true }`.'] } },
          { think: { q: 'Somebody moves from India to Germany. What happens to the version they see?', a: 'The third line no longer fits, so they get the old one. If this must not happen in the middle of an experiment, remember the first decision for each person.' } }
        ]
      },
      {
        title: 'The CDN must know it',
        body: [
          'A CDN stores finished pages. If it stores the new version, suddenly **everybody** gets it. So the value belongs in the key under which it is stored:',
          { table: { title: 'What is in the key?', head: ['Key', 'Copies per page', ''], rows: [['only the address', '1', 'wrong: all see the same'], ['address + cookie', 'one per visitor', 'right, but useless'], ['address + value of the flag', '2', 'right and fast']] } },
          'For this, a small function runs at the CDN (middleware or edge). It reads the id from the cookie, calculates the value, and chooses the matching copy.',
          { think: { q: 'Three flags with two values each on one page. How many copies?', a: 'Up to 2 × 2 × 2 = 8. So take only those flags into the key that change this very page.' } }
        ]
      },
      {
        title: 'Measure, and clean up',
        body: [
          { word: ['Experiment', 'One half sees A, the other B. Afterwards you compare, for example the number of orders.'] },
          { word: ['Exposure', 'Count only those who have really **seen** the place. If the change is at the checkout, a visitor of the start page does not belong in the experiment.'] },
          { demo: 1 },
          'Each flag doubles the paths through the code. So give it an **owner** and an **end date** at the start. At 100 percent you delete the `if`, the old version and the rule.',
          { think: { q: 'After two years there are 80 old flags. What is the danger?', a: 'Nobody knows any more what happens if one is switched. And nobody can test all combinations.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A page without a server', body: [
        'If the page is only files, the edge can still set the value. Without that: a tiny script in the head that reads the values from a cookie before anything is painted.'
      ] },
      { title: 'Before and after login', body: [
        'The id from the cookie changes to the id of the user after logging in. Then the version could change in the middle. For such flags keep the id from the cookie.'
      ] },
      { title: 'Check the groups first', body: [
        'With 50/50 both groups must have about the same size. If it is 5,300 to 4,700, something is wrong with the measurement, and the result is worthless.'
      ] },
      { title: 'Tests', body: [
        'Test with fixed values: once on, once off. The calculation and the rules have their own small tests.'
      ] }
    ],
    walk: [
      'The part in the browser is tiny, because everything has already been decided:',
      { code: { label: 'flags.jsx', lang: 'jsx', src: "const SAFE = { newCheckout: false, searchAllowed: true };\nconst FlagContext = createContext(SAFE);\n\nfunction FlagProvider({ flags, children }) {\n  const [fixed] = useState(() => ({ ...SAFE, ...flags }));     // does not change during the visit\n  return <FlagContext value={fixed}>{children}</FlagContext>;\n}\n\nfunction useFlag(name) {\n  return useContext(FlagContext)[name];\n}\n\nfunction Checkout({ onSeen }) {\n  const isNew = useFlag('newCheckout');\n  useEffect(() => { onSeen('newCheckout', isNew); }, [isNew, onSeen]);    // exposure\n  return isNew ? <h1>New checkout</h1> : <h1>Checkout</h1>;\n}", notes: [
        '**`SAFE`** lists all flags. So a typing mistake is noticed quickly, and each one has a safe value.',
        '**`useState` with a function** keeps the values fixed. Nobody wants the checkout to change while they are typing.',
        '**The effect** runs only if the checkout is really shown.'
      ] } },
      { lines: { title: 'The order for each request', lang: 'text', rows: [
        ['1 read the id from the cookie', 'Without one: create a new one and set it.'],
        ['2 decide(rule, id, safe)', 'Without a network, with the last good rules.'],
        ['3 choose the copy', 'Address and value are the key.'],
        ['4 HTML with the values', 'The browser draws the same.']
      ] } },
      'You do not have to build the service itself. There are finished ones, for example LaunchDarkly, Unleash or Flagsmith. The questions about flicker, safe values and the CDN remain with you.'
    ],
    mistakes: [
      { wrong: 'A hook loads the flags, and until then there is a spinner.', right: 'Decide on the server, and send the values along.' },
      { wrong: '`Math.random()` decides.', right: 'A hash of flag name and id. Then the answer stays the same.' },
      { wrong: 'The safe value is always `false`.', right: 'It is `true` for an emergency switch.' },
      { wrong: '`Vary: Cookie`, so that the CDN is right.', right: 'Then each visitor has their own copy. Put the value in the key.' },
      { wrong: 'The flag protects secret data.', right: 'It only hides. The server must check.' }
    ],
    say: [
      'The flicker comes from deciding after the first picture. So the server or the edge decides, draws the right version, and sends the values in the HTML.',
      'A person\'s place, the bucket, is a stable hash of the flag name and an id from a cookie. So the answer stays the same, and with more percent only new people are added.',
      'The rules are fetched in the background. If the service fails, the last ones count, and otherwise the safe value from the code. The CDN has the value in its key. And each flag has an owner and an end date.'
    ],
    follow: [
      ['How does a colleague see the new version before all others?', 'With a list "always" in the rule. For a preview, also with an address or a cookie that is only accepted from employees.'],
      ['Two experiments are running on the same page. Is this a problem?', 'With independent hashes the groups mix evenly. Only if both change the same place should one exclude the other.'],
      ['How quickly does the emergency switch work?', 'As quickly as the rules are fetched, so about 30 seconds. And the stored pages at the CDN must not live longer either.'],
      ['Why not simply one cookie per flag?', 'It works for a few. With many, every request becomes larger, and changing the percentage is difficult.'],
      ['How do you evaluate a flag with several conditions?', 'A list of lines from top to bottom, the first that fits decides. Then a percentage with a hash. I store the reason, so that one can explain a decision later.']
    ],
    quiz: [
      ['Where is the decision made?', 'On the server or at the edge, before the first picture.'],
      ['Why a hash?', 'The same person always gets the same answer.'],
      ['What happens from 10 to 20 percent?', 'The first 10 percent stay, others are added.'],
      ['When does the safe value count?', 'When there is no rule or no service.'],
      ['What belongs in the key of the CDN?', 'The values that change this page.'],
      ['When is a flag finished?', 'When the `if` and the old version are deleted.'],
      ['Where are the rules evaluated?', 'On the server or at the edge. The browser only gets the finished values.']
    ],
    takeaways: [
      'Decide before the first picture.',
      'A hash gives a fixed place.',
      'A safe value for each flag.',
      'The value belongs in the CDN key.',
      'Every flag has an end.'
    ],
    figures: [
      {
        id: 'when', viewBox: '0 0 360 190', title: 'Decided before the page is drawn',
        desc: 'The visitor sends the id in a cookie. The server decides with the rule, draws the right version and sends HTML and values.',
        caption: 'The browser gets the finished answer.',
        svg: `${B(8, 60, 90, 52, 'f-blue', 'Browser', 'id: visitor-1')}${A('M98 74 L146 74')}${T(122, 64, 'id', 'd-dim d-small d-mid')}${B(150, 50, 100, 72, 'f-yellow', 'Server', 'decides')}${B(268, 10, 84, 44, 'f-grey', 'Rule', '10 percent')}${A('M284 54 L252 76')}${A('M150 100 H102')}${T(126, 140, 'HTML + values', 'd-dim d-small d-mid')}${T(180, 172, 'newCheckout: true', 'd-text d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'flicker', viewBox: '0 0 360 160', title: 'Decided too late',
        desc: 'The browser shows the old page, then asks for the flags, then jumps to the new page.',
        svg: frames([['old version', 'f-grey', '0.5 s', 'The HTML arrives. The old version is visible.'], ['old version', 'f-grey', '1.2 s: request for the flags', 'Only now does the JavaScript start and ask for the flags.'], ['NEW VERSION', 'f-red', '1.5 s: answer "on"', 'The answer is there: everything jumps. Perhaps you were just about to press a button.']].map(([p, c, z, t]) => [t, `${B(90, 16, 180, 84, c, p)}${T(180, 134, z, 'd-text d-mid')}`]))
      },
      {
        id: 'rollout', viewBox: '0 0 360 130', title: 'More and more places',
        desc: 'Ten places from 0 to 90. At 10 percent one is on, at 30 percent three, at 100 percent all.',
        svg: frames([[1, '10 percent: only places 0 to 9 see the new version.'], [3, '30 percent: the first ones are still in, and others are added.'], [10, '100 percent: all of them. Now the flag can be deleted.']].map(([n, t]) => [t, `${Array.from({ length: 10 }, (_, i) => B(8 + i * 35, 30, 30, 40, i < n ? 'f-green' : 'f-grey', String(i * 10))).join('')}${T(180, 106, n * 10 + ' percent', 'd-text d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Three ways to decide',
        intro: 'Choose where the decision is made, and load the page.',
        markup: `<div class="demo-controls"><label>Way <select class="ff-w"><option value="a">in the browser</option><option value="b">in the browser, with a spinner</option><option value="c">on the server</option></select></label><button type="button" class="ff-b">Load page</button></div><div class="demo-stage"><div class="ff-p"></div></div><p class="demo-readout ff-r" aria-live="polite"></p>`,
        css: '.ff-p{min-height:90px;border:1px solid var(--line);border-radius:8px;padding:12px;display:grid;place-items:center;font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s); let run = 0;
          function show(t, s) { $('.ff-p').textContent = t; $('.ff-p').style.fontSize = s; }
          $('.ff-b').addEventListener('click', () => { const me = ++run, w = $('.ff-w').value; show('', ''); G.put($('.ff-r'), 'Loading…'); setTimeout(() => { if (me !== run) return; if (w === 'c') { show('NEW CHECKOUT', '26px'); return G.put($('.ff-r'), 'The right version is there with the first picture.'); } show(w === 'a' ? 'Old checkout' : 'Please wait…', '16px'); setTimeout(() => { if (me !== run) return; show('NEW CHECKOUT', '26px'); G.put($('.ff-r'), w === 'a' ? 'It has jumped!' : 'No jump, but everybody had to wait.'); }, 1200); }, 500); });
          show('(empty)', '16px'); G.put($('.ff-r'), 'Press "Load page".');
        },
        read: 'Only the third way is quick and quiet.'
      },
      {
        title: 'Change the percentage',
        intro: 'Twelve visitors, each with a fixed place. Move the slider.',
        markup: `<div class="demo-controls"><label>Percent <input type="range" min="0" max="100" step="5" value="10" class="fp-s"></label></div><div class="demo-stage"><div class="fp-g"></div></div><p class="demo-readout fp-r" aria-live="polite"></p>`,
        css: '.fp-g{display:flex;flex-wrap:wrap;gap:6px}.fp-g span{border:1px solid var(--line);border-radius:6px;padding:4px 8px}.fp-g span.on{background:var(--good);color:#06120a}',
        js(root, G) {
          const $ = s => root.querySelector(s); const P = [4, 63, 27, 91, 12, 48, 75, 8, 36, 57, 83, 19];
          function draw() { const v = +$('.fp-s').value; $('.fp-g').replaceChildren(...P.map(p => { const e = document.createElement('span'); e.textContent = 'place ' + p + (p < v ? ': new' : ': old'); e.className = p < v ? 'on' : ''; return e; })); G.put($('.fp-r'), v + ' percent: ' + P.filter(p => p < v).length + ' of 12 visitors see the new version. With so few people it is never exact.'); }
          $('.fp-s').addEventListener('input', draw); draw();
        },
        read: 'Whoever is in stays in, as long as you only go up.'
      }
    ],
    prereqs: [['hydration-mismatch-production', 'why server and browser must draw the same'], ['cdn-cache-key', 'who gets which stored page'], ['performance-basics', 'why jumping pages are bad']],
    related: ['hydration-mismatch-production', 'cdn-cache-key', 'performance-basics', 'mfe-concurrent-ab-experiments', 'lazy-loading-code-splitting'],
    staff: [
      'Treat a turned switch like a release: who, when, why, and a mark in the charts.',
      'Let the server combine flags that need each other into one value.',
      'Run the new service in the dark before you show anything.',
      'Load the new version only when its flag is on.'
    ],
    sources: [
      ['Martin Fowler: Feature Toggles', 'https://martinfowler.com/articles/feature-toggles.html'],
      ['OpenFeature: specification and SDKs', 'https://openfeature.dev/docs/reference/intro'],
      ['React: hydrateRoot', 'https://react.dev/reference/react-dom/client/hydrateRoot'],
      ['web.dev: Optimise Cumulative Layout Shift', 'https://web.dev/articles/optimize-cls'],
      ['RFC 9111: cache keys with Vary', 'https://www.rfc-editor.org/rfc/rfc9111#name-calculating-cache-keys-with'],
      ['FNV: the hash function', 'http://www.isthe.com/chongo/tech/comp/fnv/']
    ],
    portal: {
      good: ['Decide before the first picture: server or edge evaluates, the HTML carries the values (not the rules), the browser draws the same. Place = hash(flag name + id from a cookie): steady, growing, independent between flags.', 'Rules refreshed in the background, last good ones kept, safe value in the code (emergency switch: true). CDN key = values that change this page. Count exposure when shown; a flag is no permission; owner and end date.'],
      code: { lang: 'js', tags: ['architecture', 'performance', 'reliability'], src: "// the same person always has the same place, 0 to 99\nfunction place(text) {\n  let hash = 2166136261;                                  // FNV-1a\n  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);\n  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);     // mix once more\n  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);\n  return ((hash ^ (hash >>> 16)) >>> 0) % 100;\n}\n\n// rule: { on, percent, always: [ids] }\nfunction decide(name, rule, id, safe) {\n  if (!rule || typeof rule.on !== 'boolean') return safe;   // nothing known\n  if (!rule.on) return false;\n  return Boolean(rule.always?.includes(id)) || place(name + ':' + id) < rule.percent;\n}" }
    }
  });
})();
