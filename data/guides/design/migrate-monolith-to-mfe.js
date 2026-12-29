(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('migrate-monolith-to-mfe', {
    schema: 3,
    id: 'migrate-monolith-to-mfe',
    track: 'design',
    order: 22,
    level: 'Hard',
    title: 'Migrate a legacy monolith to micro-frontends incrementally, and know when not to',
    concepts: ['architecture', 'microfrontends', 'migration', 'staff'],
    verified: '2026-12-29',
    goal: 'After this guide you can judge whether one large frontend should be split at all, and if so, how to do it piece by piece without a risky day.',
    ask: ['What exactly hurts today?', 'How many teams work on it, and do they wait for each other?', 'How often is it released?', 'What happens if the new part has a mistake?'],
    plain: 'A frontend has grown for eight years. Seven teams work on it. Anyone who wants to release waits for the others. "We split it into micro-frontends." A year later there are seven small apps, the page is slower, and people still wait for each other. Sometimes splitting is right. Often it is not. How do you find out, and how do you do it if it is?',
    start: {
      know: 'You know what a build and a release are, and what a proxy or CDN in front of a website does.',
      need: 'Micro-frontends solve **one** problem: teams that wait for each other when releasing. They do not make the code tidier and not the page quicker. And if you split, then never in one go: a **door** in front sends visitors to the old or the new part, and one part after the other moves.'
    },
    words: [
      ['Monolith', 'One app, one build, one release.'], ['Modular monolith', 'One app, but with firm borders inside.'], ['Micro-frontend', 'A part of the page with its own build and release.'], ['Strangler', 'Replace the old one bit by bit until nothing is left.'], ['Door', 'The place that decides: old or new?'], ['Share', 'How many percent get the new part.'], ['Sticky', 'The same person always gets the same.'], ['Way back', 'Switch to the old part without a release.'], ['Seam', 'How the parts are put together.'], ['Distributed monolith', 'Split up, and yet everybody waits for everybody.']
    ],
    big: [
      { figure: 'door' },
      { ordered: ['Question the reason.', 'Cut by subject.', 'Build the door.', 'Move with a way back.', 'The simplest seam.', 'Delete, measure, stop.'] }
    ],
    lesson: [
      {
        title: 'Question the reason',
        body: [
          { word: ['Micro-frontend', 'A part with its own repository or folder, its own build and its own release. That is its only real advantage: **a team can release alone**.'] },
          { table: { title: 'What hurts, and what helps', head: ['Problem', 'What helps'], rows: [
            ['the build takes 20 minutes', 'caching, Vite, Turborepo'],
            ['the code is a mess', 'borders within the app'],
            ['the page is slow', 'less JavaScript. Splitting makes it **worse**'],
            ['seven teams wait for each other', 'micro-frontends can help']
          ] } },
          { word: ['Modular monolith', 'The cheaper step comes first: one app, but each team has its folder, and a linter forbids reaching into other teams\' folders. For many this is enough.'] },
          { play: { id: 'worth', title: 'Try it: is it worth it?', js: "function advice({ teams, waitDays, buildMin }) {\n  if (teams < 4) return 'one app with borders inside';\n  if (waitDays < 1) return buildMin > 15 ? 'make the build quicker' : 'leave it as it is';\n  return 'splitting can help';\n}\nconsole.log(advice({ teams: 2, waitDays: 3, buildMin: 25 }));\nconsole.log(advice({ teams: 7, waitDays: 0.2, buildMin: 25 }));\nconsole.log(advice({ teams: 7, waitDays: 4, buildMin: 10 }));", task: 'The numbers are only a feeling. Which number should you measure before you begin?' } },
          { think: { q: 'Why does the page become slower?', a: 'Each part brings its own code, perhaps even its own React. What used to be there once is now loaded several times.' } }
        ]
      },
      {
        title: 'Cut by subject',
        body: [
          'How do you cut? The bad way is by **technology**: a team for the header, one for buttons, one for the state. Then each wish needs three teams.',
          'The good way is by what a person **wants to do**: search, product page, checkout, account. A team then owns it from the button to the data.',
          { word: ['Distributed monolith', 'Test for a cut: take the last 20 wishes. How many would have touched **one** part only? If it is fewer than 15, the cut is wrong. Then you have all the effort, and everybody still waits.'] },
          { play: { id: 'cut', title: 'Try it: check the cut', js: "const wishes = [['search'], ['checkout'], ['product'], ['product', 'checkout'], ['account'], ['checkout'], ['search'], ['product']];\nconst byLayer = { search: ['header', 'lists', 'state'], checkout: ['forms', 'state'], product: ['lists', 'buttons'], account: ['forms'] };\nconst alone = cut => wishes.filter(w => new Set(w.flatMap(cut)).size === 1).length;\nconsole.log('by subject:   ', alone(s => [s]), 'of', wishes.length, 'need only one team');\nconsole.log('by technology:', alone(s => byLayer[s]), 'of', wishes.length);", task: 'Which two subjects should perhaps belong together?' } },
          { think: { q: 'The page is made of header, product and basket preview. Who owns the page as a whole?', a: 'The team of the product. It includes the others. There must always be one team that answers for a page.' } }
        ]
      },
      {
        title: 'Build the door',
        body: [
          { word: ['Strangler', 'Never build everything from scratch and switch over on one day. This almost always goes wrong. Instead, the new grows around the old until nothing is left of it.'] },
          { word: ['Door', 'For this put something in front: a proxy or the CDN. It looks at the address and decides. At first it sends **everybody** to the old app. So it can be tested without any risk.'] },
          { stepper: 'move' },
          { play: { id: 'path', title: 'Try it: which rule fits?', js: "const inside = (path, prefix) => path === prefix || path.startsWith(prefix + '/');\nconst rules = [{ prefix: '/shop', part: 'shop' }, { prefix: '/shop/help', part: 'help' }];\nfunction choose(path) {\n  const fits = rules.filter(r => inside(path, r.prefix)).sort((a, b) => b.prefix.length - a.prefix.length);\n  return fits[0]?.part ?? 'old';\n}\nfor (const p of ['/shop', '/shop/pen', '/shop/help/1', '/shopping-list', '/']) console.log(p.padEnd(15), choose(p));", task: 'Use only `path.startsWith(prefix)`. Which address goes wrong?' } },
          { think: { q: 'Why test a door that still sends everybody to the old app?', a: 'It is a new place through which everything goes. If it has a mistake, everything is gone. So get it running first, before anything else is new.' } }
        ]
      },
      {
        title: 'Move with a way back',
        body: [
          'Take a **small part at the edge** first, not the checkout. With the first part you make all beginner\'s mistakes.',
          { word: ['Share', 'Then go in steps: the own company, 5 percent, 25, 50, 100. Wait a day or two in between and compare: errors, speed, sales.'] },
          { word: ['Sticky', 'One person must not see the old page now and then the new one. So calculate the decision from their id, not by chance:'] },
          { play: { id: 'sticky', title: 'Try it: always the same', js: "function bucket(text) {                                 // 0 to 99\n  let h = 2166136261;\n  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);\n  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;\n  return (h >>> 0) % 100;\n}\nconst goesNew = (part, visitor, percent) => bucket(part + ':' + visitor) < percent;\nconsole.log('v7, three times:', goesNew('help', 'v7', 25), goesNew('help', 'v7', 25), goesNew('help', 'v7', 25));\nconst people = Array.from({ length: 10000 }, (_, i) => 'v' + i);\nfor (const p of [5, 25, 50]) console.log(p + ' %:', people.filter(v => goesNew('help', v, p)).length);", task: 'Calculate the bucket only from the visitor, without the part. Who then gets **every** new part first?' } },
          { word: ['Way back', 'And there must be a switch that takes effect within a minute, without a release. For this both parts have to understand the data that the other one has written.'] },
          'If the new part answers with an error, the door may fetch the old page instead. But only when **reading** (GET). A sent order must never go to both.',
          { demo: 0 },
          { think: { q: 'The new part stores addresses in a new form. What is now with the way back?', a: 'The old part cannot read them. So during the move, write in a form that both understand. Only afterwards tidy up.' } }
        ]
      },
      {
        title: 'What stays shared for a long time',
        body: [
          'The first page has moved. Behind the scenes both still hang together. Clear up these five things **before** the first real visitor:',
          { table: { title: 'Shared things', head: ['What', 'A good solution during the move'], rows: [
            ['sign-in', 'one session cookie for the whole domain. Both ask the same service who it is.'],
            ['header and menu', 'one version only. The old app delivers it as a piece of HTML, or both take it from one package.'],
            ['data', 'the new part asks the **API**, never the database of the old one directly'],
            ['language, dark mode', 'cookie or address, never the memory of one app'],
            ['error reports', 'one system, with the field `part` in each message']
          ] } },
          'The third line is the most frequent sin. "We just quickly read from the old table." With this the new part depends on the inner structure of the old one. If a column is renamed there, the new part breaks. Then you have two apps that must be released together: a distributed monolith.',
          'If there is no API, the old app gets a small one, for exactly this part. This looks like a detour. But it is the seam at which you can later separate.',
          { play: { id: 'depends', title: 'Try it: who breaks whom?', task: 'Turn `db` into `api` in the second line. What happens then?', js: "const uses = [                                       // who uses what of the old app\n  { part: 'account', via: 'api', name: 'GET /orders' },\n  { part: 'help',    via: 'db',  name: 'orders.state' },\n];\nconst change = { renamedColumns: ['orders.state'], api: ['GET /orders'] };   // the API still answers as before\nfor (const u of uses) {\n  const breaks = u.via === 'db' && change.renamedColumns.includes(u.name);\n  console.log(u.part.padEnd(8), 'via', u.via.padEnd(3), breaks ? 'BREAKS: both must be released together' : 'does not notice anything');\n}" } },
          { think: { q: 'The old app has the header in 40 templates, mixed with logic. How do you share it?', a: 'Let the old app deliver it at an address of its own, `/fragments/header`, and the door puts it into the new pages. Later you turn the direction round: the new part delivers it.' } }
        ]
      },
      {
        title: 'The simplest seam',
        body: [
          { word: ['Seam', 'How do the parts come together? From simple to complicated:'] },
          { table: { title: 'Seams', head: ['Way', 'Good for', 'Price'], rows: [
            ['links between pages', 'almost always, begin here', 'the page loads again when crossing'],
            ['put together on the server', 'header and footer', 'the server has to know both'],
            ['Module Federation', 'several parts on one page', 'shared versions, more that can break'],
            ['`<iframe>`', 'outside, separate things', 'height, focus and sharing are laborious']
          ] } },
          'Begin with links: `/shop` is one app, `/account` another. Each page belongs to one team. That alone gives 90 percent of the benefit.',
          { think: { q: 'How does the page look the same everywhere, although there are several apps?', a: 'With a shared package for header, colours and buttons. Therefore you need a design system **before** one splits.' } }
        ]
      },
      {
        title: 'What do you say in the interview?',
        body: [
          '"Would you split our app?" This is a trap for people who like technology. A good answer has four sentences, and the first one is a question:',
          { ordered: ['"What hurts today, and since when? How long does a finished change wait before it is live?"', '"If it is the build or the mess, I would first put the borders **within** the app and speed up the pipeline. That helps in weeks."', '"If seven teams really wait for each other, I would cut by subject and begin with a small part at the edge, behind a door, with links as the seam."', '"I would decide after the third part whether we go on, by the waiting time of a change."'] },
          { table: { title: 'What interviewers like to hear', head: ['Sentence', 'What it shows'], rows: [
            ['"What would speak against it?"', 'no love for a tool'],
            ['"The page becomes slower at first, about this much."', 'knows the price'],
            ['"Three parts and a rest is a fine end."', 'no perfectionism'],
            ['"Who runs the platform?"', 'thinks of people']
          ] } },
          'And count the costs honestly: a team for the platform, usually two to four people all the time. With five developers in total this is out of the question.',
          { think: { q: '"Our competitor has it as well." What do you answer?', a: '"They perhaps have 200 developers. The question is whether **our** teams wait for each other. Shall we measure this for two weeks?"' } }
        ]
      },
      {
        title: 'Delete, measure, stop',
        body: [
          { word: ['Monolith', 'The work is not finished at 100 percent. The old part has to be **deleted**. Otherwise each change must be made twice, and nobody knows what counts. Set a date: four weeks after 100 percent.'] },
          'And measure what it was about: how long does a finished change wait before it is live? After the third part, compare with the beginning.',
          { demo: 1 },
          'If it has not become better, **stop**. That is not a defeat. Three parts and one remaining app are an entirely good state.',
          { think: { q: 'Who builds the template, the pipeline and the monitoring for the parts?', a: 'A small team for the platform. Without it, each team invents its own, and after a year there are seven kinds of everything.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The cache in front', body: [
        'If the CDN stores the page, the decision "old" or "new" has to be part of the cache key. But not the number of the visitor, or nothing is ever found. So first decide, then look into the cache.'
      ] },
      { title: 'Signing in', body: [
        'Old and new on the same domain can use the same cookie. This is one more reason for paths (`/shop`) and against subdomains.'
      ] },
      { title: 'Search engines', body: [
        'The addresses should not change. If they must, redirect permanently. And compare titles, descriptions and structured data before the first percent.'
      ] },
      { title: 'One repository or several?', body: [
        'Separate releases also work in **one** repository. This makes shared changes easier. Many begin like this, and it is a good beginning.'
      ] }
    ],
    walk: [
      'The door as one small function. It can run in a CDN worker or in a proxy:',
      { code: { label: 'door.js', lang: 'js', src: "const inside = (path, prefix) => path === prefix || path.startsWith(prefix + '/');\n\nexport function bucket(text) {\n  let h = 2166136261;\n  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);\n  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;\n  return (h >>> 0) % 100;\n}\n\nexport function choose({ path, visitor, rules }) {\n  const rule = rules\n    .filter(r => inside(path, r.prefix))\n    .sort((a, b) => b.prefix.length - a.prefix.length)[0];                   // the longest fits best\n  if (!rule || rule.off) return 'old';                                       // the switch\n  return bucket(rule.part + ':' + visitor) < rule.percent ? rule.part : 'old';\n}\n\nexport function createDoor({ origins, getRules, load = fetch, report = () => {} }) {\n  return async function handle(request) {\n    const url = new URL(request.url);\n    const known = /visitor=([\\w-]+)/.exec(request.headers.get('cookie') ?? '')?.[1];\n    const visitor = known ?? crypto.randomUUID();\n    const target = choose({ path: url.pathname, visitor, rules: await getRules() });\n    const ask = name => load(new Request(origins[name] + url.pathname + url.search, request));\n\n    let answer;\n    try { answer = await ask(target); } catch { answer = new Response('', { status: 502 }); }\n    if (answer.status >= 500 && target !== 'old') {\n      report({ target, path: url.pathname, status: answer.status });\n      if (request.method === 'GET') answer = await ask('old');               // only when reading\n    }\n    const out = new Response(answer.body, answer);\n    if (!known) out.headers.append('set-cookie', `visitor=${visitor}; Path=/; Max-Age=31536000; Secure; SameSite=Lax`);\n    return out;\n  };\n}" } },
      'And the rules. This is the only thing that changes in the everyday work:',
      { code: { label: 'rules.json', lang: 'json', src: "[\n  { \"prefix\": \"/help\", \"part\": \"help\", \"percent\": 100 },\n  { \"prefix\": \"/shop\", \"part\": \"shop\", \"percent\": 25 },\n  { \"prefix\": \"/account\", \"part\": \"account\", \"percent\": 5, \"off\": true }\n]" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ["rule.part + ':' + visitor", 'With each part other people are the first.'],
        ['if (!rule || rule.off)', 'One word in the rules, and everybody is back.'],
        ["request.method === 'GET'", 'An order is never sent twice.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Splitting because the code is untidy or the page is slow.', right: 'Only if teams wait for each other when releasing.' },
      { wrong: 'Build everything from scratch and switch over on one day.', right: 'Part after part, with a share and a way back.' },
      { wrong: 'Teams for header, lists and buttons.', right: 'Cut by what people want to do.' },
      { wrong: 'Beginning with the checkout.', right: 'Beginning with a small part at the edge.' },
      { wrong: 'The old part remains "just in case".', right: 'Delete it after four weeks.' },
      { wrong: 'The new part reads directly from the database of the old app.', right: 'Give the old app a small API for it. Otherwise both must always be released together.' }
    ],
    say: [
      'First I ask what hurts. Micro-frontends help if teams wait for each other when releasing, and not against slow builds or slow pages. With few teams I take one app with firm borders inside.',
      'If it is right, I put a door in front that decides by path between old and new. At first it sends everybody to the old one. Then a small part at the edge moves: own company, 5 percent, 25, 100.',
      'The decision is sticky and calculated from part and visitor. There is a switch without a release. When reading, the door may fall back to the old part, but never with an order.',
      'As a seam I begin with links between pages. The old part is deleted after four weeks. After the third part I measure whether releases wait less, and if not, I stop.'
    ],
    follow: [
      ['How do you convince someone who wants to do it all at once?', 'With numbers: how many months would nothing new appear? And I offer the first part in six weeks. After that one can decide again with experience.'],
      ['How do the parts share the basket?', 'The truth lives on the server. Each part asks for it. For the small number in the header an event is enough. A shared state in the browser ties the parts together again.'],
      ['What do you do with shared libraries?', 'React and the design system in the same major version everywhere, agreed on for a period. Each team updates by itself within it.'],
      ['How do you roll back if the database has changed?', 'Data only in small steps: first add, then use, then remove the old one. As long as the old part is running, its form must still be filled.'],
      ['What do old and new share during the move?', 'One sign-in, one header, one system for errors, and the data through an API. Never the database and never the memory of the browser of one app.']
    ],
    quiz: [
      ['Which problem do micro-frontends solve?', 'Teams that wait for each other when releasing.'],
      ['What is the cheaper first step?', 'One app with firm borders inside.'],
      ['How do you cut?', 'By what people want to do, not by technology.'],
      ['What does the door do at first?', 'It sends everybody to the old app.'],
      ['Why is the decision calculated from an id?', 'So the same person always gets the same.'],
      ['When may the door fall back to the old part by itself?', 'Only with GET.'],
      ['With how many developers are micro-frontends worth considering?', 'There is no fixed number. It needs several teams that wait for each other, and people for the platform. With one team hardly ever.']
    ],
    takeaways: [
      'Ask first what hurts.',
      'Cut by subject.',
      'The door first, then the parts.',
      'Always a way back.',
      'Delete the old, and dare to stop.'
    ],
    figures: [
      {
        id: 'door', viewBox: '0 0 360 180', title: 'The door in front',
        desc: 'Visitor to door; door to old and to new parts.',
        caption: 'The address stays the same. The visitor does not notice who answers.',
        svg: `${B(4, 66, 80, 46, 'f-grey', 'visitor')}${A('M86 89 H112')}${B(116, 60, 88, 58, 'f-yellow', 'door', 'path, share')}${A('M206 80 L246 40')}${A('M206 98 L246 138')}${B(250, 10, 106, 56, 'f-grey', 'old app', 'the rest')}${B(250, 82, 106, 40, 'f-green', 'help')}${B(250, 130, 106, 40, 'f-green', 'shop')}`
      }
    ],
    steppers: [
      {
        id: 'move', viewBox: '0 0 360 120', title: 'Part after part',
        desc: 'All old; help new; shop too; old small.',
        svg: frames([[['help', 'shop', 'account', 'checkout'], 0, 'The door is there. Everything is still old.'], [['help', 'shop', 'account', 'checkout'], 1, 'A small part at the edge moves first.'], [['help', 'shop', 'account', 'checkout'], 2, 'Then the next. The rest goes on as always.'], [['help', 'shop', 'account', 'checkout'], 3, 'Here you can stop. The checkout may remain in the old app if nobody has to wait for it.']].map(([l, n, t]) => [t, l.map((x, i) => B(4 + i * 89, 28, 83, 54, i < n ? 'f-green' : 'f-grey', x, i < n ? 'new' : 'old')).join('')]))
      }
    ],
    demos: [
      {
        title: 'Turn up the share',
        intro: '100 visitors. The new part has a mistake that only shows sometimes.',
        markup: `<div class="demo-controls"><label>Share <input type="range" class="sh-p" min="0" max="100" step="5" value="5"></label><button type="button" class="sh-o" aria-pressed="false">Switch: all back to old</button></div><div class="demo-stage"><div class="sh-g" role="img" aria-label="Visitors"></div></div><p class="demo-readout sh-r" aria-live="polite"></p>`,
        css: `.sh-g{display:grid;grid-template-columns:repeat(20,1fr);gap:3px}.sh-g i{aspect-ratio:1;border-radius:3px;background:var(--line)}.sh-g .n{background:var(--good)}.sh-g .b{background:var(--bad)}`,
        js(root, G) {
          const $ = s => root.querySelector(s); let off = false; const b = Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100);
          function draw() { const p = off ? 0 : +$('.sh-p').value; let bad = 0; $('.sh-g').replaceChildren(...b.map((x, i) => { const e = document.createElement('i'); if (x < p) { const k = x % 8 === 3; e.className = k ? 'b' : 'n'; bad += k; } return e; })); $('.sh-o').setAttribute('aria-pressed', off); $('.sh-o').textContent = off ? 'Switch: use the share again' : 'Switch: all back to old'; G.put($('.sh-r'), off ? 'All are back on the old part. Without a release.' : p + ' of 100 see the new part, ' + bad + ' of them have an error.'); }
          $('.sh-p').addEventListener('input', () => { off = false; draw(); }); $('.sh-o').addEventListener('click', () => { off = !off; draw(); }); draw();
        },
        read: 'Go up and down again. The same boxes always come first. That is what "sticky" means.'
      },
      {
        title: 'Did it help?',
        intro: 'Compare before and after. Would you go on splitting?',
        markup: `<div class="demo-controls"><label>Days a finished change waited, before <input type="range" class="hp-a" min="0" max="10" step="0.5" value="6"></label><label>now, after three parts <input type="range" class="hp-b" min="0" max="10" step="0.5" value="1"></label></div><div class="demo-stage"><b class="hp-o"></b></div><p class="demo-readout hp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const a = +$('.hp-a').value, b = +$('.hp-b').value; G.put($('.hp-o'), a + ' days before, ' + b + ' days now'); G.put($('.hp-r'), a < 1 ? 'Nobody waited before. The splitting had no reason.' : b <= a / 2 ? 'It has helped. Go on with the part for which people wait longest.' : b < a ? 'A little. Look first at what they are still waiting for.' : 'No improvement. Stop, and look for the real reason.'); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Anyone who has not measured the first number before the beginning can never answer this question.'
      }
    ],
    prereqs: [['design-method', 'ask first, then draw']],
    related: ['mfe-remote-entry-contracts', 'mfe-independent-deploys-canaries', 'mfe-fault-isolation-degradation', 'mfe-federated-nextjs-routing', 'gitlab-ci-mfe-pipeline'],
    staff: [
      'Each step must be worth it by itself.',
      'Only what is moving out gets no new functions, for six weeks.',
      'Look at the backend too: is it independent?',
      'Parts that are always released together become one again.'
    ],
    sources: [
      ['Martin Fowler: Strangler Fig', 'https://martinfowler.com/bliki/StranglerFigApplication.html'],
      ['Cam Jackson: Micro Frontends', 'https://martinfowler.com/articles/micro-frontends.html'],
      ['Martin Fowler: Monolith First', 'https://martinfowler.com/bliki/MonolithFirst.html'],
      ['Node.js: http', 'https://nodejs.org/api/http.html'],
      ['RFC 9110: safe and idempotent methods', 'https://www.rfc-editor.org/rfc/rfc9110#name-common-method-properties'],
      ['Nx: Enforce module boundaries', 'https://nx.dev/docs/features/enforce-module-boundaries'],
      ['Module Federation', 'https://module-federation.io/']
    ],
    portal: {
      good: ['Micro-frontends help only if teams wait for each other when releasing, not against slow builds, untidy code or slow pages. First one app with firm borders. Otherwise the strangler: a door in front, then part after part, beginning at the edge.', 'The door decides by path (up to the slash) and a sticky number from part + visitor. A switch without a release. Falling back to the old part only for GET. Both sides understand the data, and the old part is deleted after four weeks.'],
      code: { lang: 'js', tags: ['microfrontends', 'migration', 'strangler', 'canary'], src: "const inside = (path, prefix) => path === prefix || path.startsWith(prefix + '/');\n\nfunction choose({ path, visitor, rules }) {\n  const rule = rules.filter(r => inside(path, r.prefix))\n    .sort((a, b) => b.prefix.length - a.prefix.length)[0];\n  if (!rule || rule.off) return 'old';                        // the switch, no release\n  return bucket(rule.part + ':' + visitor) < rule.percent     // 0 to 99, always the same\n    ? rule.part : 'old';\n}\n// the new part answers with 5xx: GET -> ask the old one. POST -> never send it twice" }
    }
  });
})();
