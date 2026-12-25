(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the door with its share, the old house with its rooms, the new part.
  const fr = (pct, old, neu, note, k = 'd-dim') => `${B(14, 36, 110, 60, 'f-yellow', ['the door', 'd-bold d-small'], [pct, M])}${A('M124 66 H158')}${T(330, 24, 'the old house', S + ' d-mid')}${['rooms', 'bar', 'spa', 'account'].map((p, i) => B(162 + i * 86, 36, 80, 60, p === 'spa' ? old : 'f-grey', [p, old === 'f-none' && p === 'spa' ? S : R])).join('')}${T(622, 24, 'new', S + ' d-mid')}${B(540, 36, 166, 60, neu, ['spa', 'd-bold d-small'], ['its own team', S])}${T(360, 130, note, k + ' d-small d-mid')}`;

  registerGuide('migrate-monolith-to-mfe', {
    schema: 2,
    id: 'migrate-monolith-to-mfe', track: 'design', order: 22, level: 'Hard',
    title: 'Migrate a legacy monolith to micro-frontends incrementally, and know when not to',
    concepts: ['architecture', 'microfrontends', 'migration', 'staff'],
    verified: '2026-12-25',
    goal: 'The website of the Grand Hotel Belvoir is eleven years old, and seven teams work in it. If the bar changes its menu, all seven have to wait for the same release. Somebody wants to rebuild everything from scratch, eighteen months, and then switch over. Wilhelmina says: "We do not close the hotel. We rebuild one room after another." By the end of this guide you will be able to plan a rebuild like this, with a door that sends visitors to the old or the new part, and a way back that takes a second. And you will know when it is better to leave the whole thing alone.',
    question: ['You have a large old frontend, and several teams get in each other\'s way. Management has heard of micro frontends. Would you do it? If yes, how do you get there without stopping for a year? If no, what do you do instead?'],
    ask: [
      'What exactly **hurts**, and would micro frontends help against it?',
      'Which part do you take out **first**?',
      'How does a visitor get to the old or to the new page, **without noticing**?',
      'The new part has a mistake on a Friday evening. What happens in the **next minute**?'
    ],
    plain: 'How do you replace an old, large website piece by piece while people are using it, and when is it wiser not to split it up at all?',
    expects: [
      'That you ask for the **reason** first and are ready to say no.',
      'That you cut by **subjects**, such as "spa", and not by header, sidebar and button.',
      'That there is a **door** in front, and a way back without a new release.',
      'That you begin with something **small** that has few connections.',
      'That the old part is really **deleted** in the end.'
    ],
    words: [
      ['Monolith', 'One application, one release, all teams in it.'],
      ['Modular monolith', 'One application, but with firm borders between the parts.'],
      ['Micro frontend', 'A part of the site that a team builds and releases by itself.'],
      ['Strangler', 'Growing the new around the old until nothing is left of the old. Named after a fig tree.'],
      ['Door', 'The place that every request passes, and that decides: old or new. A proxy or a CDN.'],
      ['Share', 'How many out of a hundred visitors get the new part.'],
      ['Sticky', 'The same person always gets the same answer.'],
      ['Way back', 'A switch that sends everybody to the old part again. Rollback.'],
      ['Seam', 'The place where old and new meet. The simplest one is a normal link.'],
      ['Distributed monolith', 'Many releases that only work together. The worst of both worlds.'],
      ['Golden path', 'A ready-made way for a new part: build, release, monitoring.']
    ],
    prereqs: [['mfe-remote-entry-contracts', 'what the parts promise each other'], ['gitlab-ci-mfe-pipeline', 'how a part is released'], ['design-method', 'asking first, then drawing']],
    analogy: {
      title: 'rebuilding a hotel while guests are staying in it',
      paras: [
        'Two owners rebuild their hotels. The first one closes for a year and a half. In that time his guests get used to another hotel, the plans change twice, and on the opening day the hot water does not work anywhere. The second one is Wilhelmina. She begins with the **spa**, because it has a door of its own to the garden and only few guests need it.',
        'At the reception, Leopold sends ten of a hundred spa guests into the new one. If the water is cold there, he sends everybody to the old one again, and nobody has to leave. Only when the new spa has run well for a month does she have the old one torn down. This last step matters. Whoever keeps both heats two spas for ever. And the seventh room she leaves as it is, because a new coat of paint is enough there.'
      ]
    },
    figures: [
      {
        id: 'decide', viewBox: '0 0 720 226', title: 'What hurts, and what helps against it?',
        desc: 'The build takes 18 minutes: cache, tests side by side, no splitting. Everybody changes everything: borders within one application. Seven teams wait for the same release: micro frontends can help. The page is slow: they do not help, rather the opposite.',
        caption: 'Micro frontends solve **one** problem: teams that wait for each other when releasing. For the others there are cheaper means.',
        svg: `${[['the build takes 18 minutes', 'cache, tests side by side', 'f-green'], ['everybody changes everything', 'borders in one application', 'f-green'], ['seven teams wait for one release', 'micro frontends', 'f-yellow'], ['the page is slow', 'not this: it gets slower', 'f-red']].map(([a, b, k], i) => `${B(14, 16 + i * 50, 290, 40, 'f-grey', [a, R])}${A(`M304 ${36 + i * 50} H396`)}${B(400, 16 + i * 50, 306, 40, k, [b, R])}`).join('')}`
      },
      {
        id: 'door', viewBox: '0 0 720 226', title: 'The door: one address, two houses behind it',
        desc: 'All visitors come to belvoir.example. The door looks at the path. For /spa it calculates a number from 0 to 99 from the part and the visitor. Below 10 it goes to the new part, otherwise to the old house. Everything else goes to the old house. If the new part answers with an error when reading, the door asks the old house.',
        caption: 'Visitors only ever see **one** address. So neither links nor search engines have to know anything.',
        svg: `${B(14, 80, 110, 56, 'f-grey', ['visitors', R])}${A('M124 108 H172')}${B(176, 60, 190, 96, 'f-yellow', ['the door', 'd-bold d-small'], ['/spa: number below 10?', S], ['the switch is on?', S])}${A('M366 84 L482 48', '-good')}${T(414, 52, 'yes', S + ' d-mid')}${B(486, 20, 220, 56, 'f-green', ['new: spa', R], ['its own release', S])}${A('M366 132 L482 168')}${T(414, 168, 'no', S + ' d-mid')}${B(486, 140, 220, 56, 'f-blue', ['the old house', R], ['everything else', S])}${L('M596 76 V136', 'd-line d-dash')}${T(466, 112, 'error when reading', S)}`
      },
      {
        id: 'who', viewBox: '0 0 720 208', title: 'Six new parts, each for 10 % of the visitors: who gets them?',
        desc: 'If the number is calculated only from the visitor, the same 10 percent get all six new parts, and 90 percent never see any. If the name of the part is included, 47 percent get at least one, and practically nobody gets all six.',
        caption: 'On the left, one group of people tries out everything, for months. And if something goes wrong with them, nobody can tell which of the six parts it was.',
        svg: `${T(180, 24, 'number from the visitor', 'd-bold d-small d-mid')}${T(546, 24, 'number from part and visitor', 'd-bold d-small d-mid')}${[0, 1].map(s => Array.from({ length: 50 }, (_, i) => { const n = s ? [1, 0, 2, 0, 1, 0, 0, 1, 0, 1][(i * 7 + Math.floor(i / 10) * 3) % 10] : i % 10 === 3 ? 6 : 0; return `<circle class="${n > 2 ? 'f-red' : n ? 'f-green' : 'f-none'}" cx="${40 + s * 366 + (i % 10) * 31}" cy="${50 + Math.floor(i / 10) * 26}" r="9"/>`; }).join('')).join('')}${T(180, 194, '10 % get all six', 'd-bad d-small d-mid')}${T(546, 194, '47 % get some of them', 'd-good d-small d-mid')}`
      },
      {
        id: 'weight', viewBox: '0 0 720 154', title: 'What a page costs when each part brings everything along',
        desc: 'One application with six small parts and one React: 69 kilobytes compressed. Six parts that each bring their own React: 414 kilobytes.',
        caption: 'Measured with esbuild and React 19.3, compressed. Sharing React helps, but then all parts depend on the same version again.',
        svg: `${T(14, 48, 'one application', 'd-bold d-small')}<rect class="f-green" x="200" y="24" width="67" height="40" rx="6"/>${T(280, 50, '69 KB', 'd-bold d-small')}${T(14, 110, 'six, each with its React', 'd-bold d-small')}<rect class="f-red" x="200" y="86" width="402" height="40" rx="6"/>${T(614, 112, '414 KB', 'd-bold d-small')}`
      },
      {
        id: 'first', viewBox: '0 0 720 220', title: 'Which part first?',
        desc: 'The parts of the hotel and who needs whom. Rooms, spa and account need money. Rooms also needs account. The bar needs nobody. Money is needed by three. Order: bar, spa, rooms, account, money.',
        caption: 'Begin at the **edge**: with a part that few others need. What sits in the middle, such as prices, comes last or stays.',
        svg: `${B(290, 84, 140, 52, 'f-red', ['money', 'd-bold d-small'], ['needed by 3', S])}${B(14, 20, 140, 52, 'f-green', ['bar', 'd-bold d-small'], ['needs nobody', S])}${B(14, 148, 140, 52, 'f-green', ['spa', 'd-bold d-small'], ['needs money', S])}${B(566, 20, 140, 52, 'f-orange', ['rooms', 'd-bold d-small'], ['needs two', S])}${B(566, 148, 140, 52, 'f-orange', ['account', 'd-bold d-small'], ['needed by rooms', S])}${A('M154 168 L286 126')}${A('M566 52 L434 98')}${A('M566 168 L434 126')}${A('M636 72 V144')}`
      }
    ],
    steppers: [{
      id: 'spa', viewBox: '0 0 720 146', title: 'The spa moves out: seven moments',
      desc: 'Seven frames with the share at the door, the old spa and the new spa. 1: the door is there, 0 percent. 2: only employees. 3: 10 percent. 4: an error, switch off, 0 percent. 5: corrected, 10 percent, then 50. 6: 100 percent, the old one is still there. 7: the old one is deleted.',
      svg: `<g class="step-frame" data-caption="Step 1: first only the door is built. Everything still goes to the old house. This sounds like nothing, but it is the riskiest step: from now on each request passes here. So it goes alone, without a new part.">${fr('0 %', 'f-blue', 'f-none', 'the door is there, and nobody notices')}</g>
        <g class="step-frame" data-caption="Step 2: the new spa is there, but only employees get in, by a special cookie. They book, cancel and complain for two weeks.">${fr('us', 'f-blue', 'f-yellow', 'real data, only our own people')}</g>
        <g class="step-frame" data-caption="Step 3: ten of a hundred visitors. Whoever is in stays in. In the numbers there are two groups that can be compared: bookings, errors, speed.">${fr('10 %', 'f-blue', 'f-green', 'the same people each time')}</g>
        <g class="step-frame" data-caption="Step 4: Friday, 18:20. In the new spa, bookings for two do not work. Leopold turns the switch. The next request goes to the old spa. Then he looks for the mistake, without hurry.">${fr('off', 'f-blue', 'f-red', 'one switch, no release', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: corrected and tried out with employees. 10 percent again, after three days 50. Both spas write into the same booking system, so nobody loses an appointment when switching.">${fr('50 %', 'f-blue', 'f-green', 'both write to the same place', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: all visitors get the new spa. The old one is still there for four weeks, in case something turns up at the end of the month.">${fr('100 %', 'f-orange', 'f-green', 'the way back is still open', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the old spa is deleted: code, tests, texts, database fields. Only now is the move finished. As long as both exist, each change costs double.">${fr('100 %', 'f-none', 'f-green', 'finished means: deleted', 'd-good')}</g>`
    }],
    bigPicture: [
      'Two sentences belong at the beginning of this question. The first one: micro frontends are a solution for **people**, not for code. They help when teams wait for each other. The second one: never exchange everything at once. Whoever says these two things and can give reasons for them has already shown most of what is being looked for.',
      { figure: 'decide' },
      'Splitting has a price, and it has to be paid each day. More data for the visitor, more things that can fail separately, more versions at the same time, and somebody has to look after the common ground. With seven teams this can pay off. With two it hardly ever does.'
    ],
    stepsIntro: ['Wilhelmina is responsible for the website, Leopold for the spa team. The door was built in Node, about 55 lines, and tried out with real HTTP requests between three servers. It has eight tests, and nine of its rules were broken on purpose, each with a test that noticed. In operation, a CDN or a proxy would take over this job; the rules stay the same.'],
    steps: [
      {
        title: 'question the reason',
        body: [
          '"The code is a mess" is not a reason. A mess that is cut into seven pieces is seven messes, with a network in between. "The build is slow" is not one either. For that there are caches, and tests that run side by side.',
          'Ask for numbers. How often do we release, and how often did somebody have to **wait** for another team? How many releases were taken back because of somebody else\'s mistake? At Belvoir: one release per week, and in four of the last ten, at least five teams waited for one. That is a reason.',
          'And then offer the cheap way first: one application with **borders**. Each part has a folder and one official entrance. Whoever reaches past it gets a red test. This takes days and not months, and it is the best preparation, for it shows where the borders really run. Often it is enough.'
        ]
      },
      {
        title: 'cut by subjects',
        body: [
          'A part is something for which a guest comes: book a room, look at the bar, visit the spa. One team can finish a wish in it **alone**, from the text to the button to the request to the server.',
          'Not good: "team header", "team sidebar", "team buttons". Then each wish needs three teams, and one has to agree more often than before. If you notice that two parts are always released together, they are **one** part.',
          { figure: 'first' },
          'For the first part, look at who needs whom. The same program that watches the borders can count it. The first one should be at the edge, small, and not the place where the money is earned. You will make all beginner\'s mistakes with it: sign-in, styles, monitoring. Better in the bar than when booking rooms.'
        ]
      },
      {
        title: 'build the door',
        body: [
          { figure: 'door' },
          'The door is the only new thing at the beginning. It knows a list: which path belongs to which part, what share, on or off. This list can be changed without a release.',
          'Three details decide whether it works. The path must be compared up to the slash: with a simple `startsWith`, `/spa` also catches `/spare-parts`. The decision has to be **sticky**, or somebody gets the old page, then the new one, then the old one. And the number is calculated from the **part and the visitor** together.',
          { figure: 'who' }
        ]
      },
      {
        title: 'move out, with a way back',
        body: [
          { stepper: 'spa' },
          'If the new part fails when reading, the door may ask the old house instead. The visitor gets the old page and notices nothing. But only when **reading**. If a booking gets no answer, nobody knows whether it was carried out. If the door sent it to the old house as well, the guest would have two appointments. In the test, one can see that such a request goes out exactly once.',
          { callout: { kind: 'warn', paras: ['A way back needs more than a switch. The old part has to understand what the new one has stored. As long as you want to be able to go back, both write in the same form, or the new one also writes the old one. This is the part of the plan that most people forget.'] } }
        ]
      },
      {
        title: 'the simplest seam',
        body: [
          'How do old and new meet? The simplest way is a **link**. From the rooms, which are old, one gets to the new spa by a normal page change. No shared memory, no common version of React, no parts loaded at run time. The browser does it, and it has been working for thirty years.',
          'This costs a moment when changing, and what stood in the memory of the page is gone. For a hotel that is fine, since people rarely jump back and forth between bar and rooms. Only if several parts have to be visible on **one** page do you need something like Module Federation. That is a second decision, for later, and not the entrance ticket.',
          'What both sides need from the beginning: the same sign-in by cookie, the same header (as a small package, or put together by the server), and the same colours.',
          { figure: 'weight' }
        ]
      },
      {
        title: 'a path for the next ones',
        body: [
          'The first part takes three months, of which two are for things that have nothing to do with the spa. Write them down and make a template out of it: a new part with build, tests, release, monitoring and a place in the list of the door, in one day. Two or three people look after this template. Without them, each team invents its own way, and after a year you have seven build systems.',
          'What stays common is written down as well, and it should be little: how one signs in, how errors are reported with the name of the part, how much JavaScript a part may bring along, and which versions of React are allowed.',
          { table: { title: 'When do you stop and think again?', head: ['Sign', 'What it means'], rows: [
            ['One wish needs releases of three parts', 'Cut in the wrong place'],
            ['Parts must go out in a fixed order', 'A distributed monolith'],
            ['The template has no owner', 'Soon there will be seven'],
            ['After six months there are still two spas', 'Nobody is deleting']
          ] } }
        ]
      },
      {
        title: 'delete, measure, and stop in time',
        body: [
          'The old part goes four weeks after 100 percent. Put this into the plan as a task of its own with a name beside it, or it stays for ever. Then each change costs double, and new people do not know which of the two counts.',
          'Before you begin, note the numbers that it is about: how often do we release, how long does somebody wait, how many mistakes, how quick is the page, how many bookings. After the third part, compare. If waiting has not become less, **stop**. That is no defeat. You then have a tidy application with three independent parts, and that is a good state.',
          'Not everything has to move. The imprint of eleven years ago harms nobody. A part that is changed twice a year may stay old until the end.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview, the first two minutes are decisive. Whoever begins to draw remotes and shells at once has lost the thread. Ask: "How many teams, how often do they release, and what have they already tried?" If the answer is "one team of eight people, and the build is slow", then the right answer to the question is **no**, together with a plan for the build. Many interviewers wait for exactly that.',
      'If the answer is "twelve teams", say your plan in one breath: first borders, then the door, then a small part at the edge, with share and switch, simple links as the seam, a template, delete. For each step you can then say what goes wrong if one leaves it out.'
    ],
    staffIntro: 'A staff-level answer adds four points: how you convince people, what happens to the old one in the meantime, the data, and what you do when somebody has already split things wrongly.',
    staffPoints: [
      { title: 'Get a decision, not applause', body: [
        'Write two pages. What does waiting cost us today, in weeks per year? What would the cheap way bring, and what the expensive one? After which part do we look again, and by which number do we decide? Whoever signs this has also agreed to stopping.',
        { callout: { kind: 'staff', paras: ['The most frequent death of such a project is not technical. After the second part, the old house works well enough again, the people are needed elsewhere, and there it stands: half old, half new, for years. So each step has to be worth it by itself. If nobody goes on after the third part, everything must still be good.'] } }
      ] },
      { title: 'The old house goes on living', body: [
        'During the rebuild, new wishes keep coming in. The rule: what is moving out at the moment gets no new functions for six weeks, only repairs. Everything else goes on as normal. Whoever freezes the whole old house for a year will lose the project in month four, when the first important wish arrives.'
      ] },
      { title: 'Micro frontends in front of one backend', body: [
        'If seven independent frontends all need the same server, and it is released once a week, they are not independent. Look at the whole way of a wish. Sometimes the right first step is not in the frontend at all, but a small server for each part that puts together exactly what its page needs.'
      ] },
      { title: 'When it was cut wrongly', body: [
        'You join a company with fourteen micro frontends and four teams. Each wish touches three of them. Do not add a framework to manage them. Put them **together** again: those that are always released together become one. The door helps in this direction as well, since for it, "two parts become one" is the same as "old becomes new". Nobody is ever celebrated for this, but it helps more than anything else.'
      ] }
    ],
    walks: [
      { label: 'route.js: who goes where?', lang: 'js',
        code: `import { createHash } from 'node:crypto';

// 0 to 99, always the same for the same person and the same part.
// The name of the part is in it. Otherwise the same people would try out everything.
export const bucket = (part, visitor) =>
  createHash('sha256').update(\`\${part}:\${visitor}\`).digest().readUInt32BE(0) % 100;

// "/spa" means /spa and /spa/..., but not /spare-parts.
const inside = (path, prefix) => path === prefix || path.startsWith(prefix + '/');

export function choose({ path, visitor, rules }) {
  const rule = rules.filter(r => inside(path, r.prefix))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0];      // the most exact one
  if (!rule || rule.off) return 'old';
  return bucket(rule.part, visitor) < rule.percent ? rule.part : 'old';
}`,
        notes: [
          'With 20,000 visitors, a share of 10 gave between 9 and 11 percent. And whoever is in at 10 is also in at 25, because their number does not change.',
          'If two rules fit, the longer one counts. So `/spa/vouchers` can stay old, although `/spa` is new.'
        ] },
      { label: 'door.js: the proxy', lang: 'js',
        code: `import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { choose } from './route.js';

// The only address that visitors know. Behind it stand the old house and the new parts.
export function createDoor({ rules, houses, log = () => {} }) {
  return http.createServer((req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    const known = /(?:^|;\\s*)visitor=([\\w-]+)/.exec(req.headers.cookie ?? '')?.[1];
    const visitor = known ?? randomUUID();
    const asset = /^\\/_parts\\/([\\w-]+)\\//.exec(path)?.[1];          // files of a part always go there
    const to = asset && houses[asset] ? asset : choose({ path, visitor, rules: rules() });

    pass(to);

    function pass(house) {
      const out = http.request({ ...houses[house], path: req.url, method: req.method,
        headers: { ...req.headers, 'x-visitor': visitor } }, answer => {
        if (house !== 'old' && answer.statusCode >= 500 && again()) return answer.resume();
        const headers = { ...answer.headers, 'x-house': house };
        if (!known) headers['set-cookie'] = [answer.headers['set-cookie'] ?? [],
          \`visitor=\${visitor}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly\`].flat();
        res.writeHead(answer.statusCode, headers);
        answer.pipe(res);
      });
      out.on('error', () => {
        if (res.headersSent) return res.destroy();
        if (house === 'old' || !again()) res.writeHead(502).end('Please try again.');
      });
      // Only reading may be done twice. A booking must never go to both houses.
      function again() {
        if (asset || !['GET', 'HEAD'].includes(req.method)) return false;
        log({ path, house, fell: 'back to old' });
        pass('old');
        return true;
      }
      if (['GET', 'HEAD'].includes(req.method)) out.end(); else req.pipe(out);
    }
  });
}`,
        notes: [
          'Files of a part have an address of their own and always go there, even if the switch is off. Otherwise a page that is still open could no longer load its files.',
          '`again` is only for reading. This is the most important line in the file.',
          'A real door also needs time limits, limits for size, and encrypted connections. A proxy such as nginx or the edge of a CDN brings these along.'
        ] },
      { label: 'borders.js: parts within one application', lang: 'js',
        code: `// The parts of ONE application, with borders that a test watches over.
import fs from 'node:fs';
import path from 'node:path';

const IMPORT = /(?:from|import)\\s*\\(?\\s*['"]([^'"]+)['"]/g;

export function borders(root) {
  const files = fs.readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(f => f.isFile() && /\\.[jt]sx?$/.test(f.name)).map(f => path.join(f.parentPath, f.name));
  const part = f => path.relative(root, f).split(path.sep)[0];
  const uses = new Map(), wrong = [];

  for (const file of files) {
    for (const [, to] of fs.readFileSync(file, 'utf8').matchAll(IMPORT)) {
      if (!to.startsWith('.')) continue;
      const target = path.resolve(path.dirname(file), to), other = part(target), own = part(file);
      if (other === own) continue;
      uses.set(own, (uses.get(own) ?? new Set()).add(other));
      const inner = path.relative(path.join(root, other), target).replace(/\\.[jt]sx?$/, '');
      if (inner && inner !== 'index') wrong.push(\`\${path.relative(root, file)} reaches into \${other}/\${inner}\`);
    }
  }
  const parts = [...new Set(files.map(part))];
  const usedBy = p => parts.filter(o => uses.get(o)?.has(p));
  return { wrong, parts: parts.map(p => ({ part: p, uses: [...uses.get(p) ?? []], usedBy: usedBy(p) }))
    .sort((a, b) => a.uses.length + 2 * a.usedBy.length - b.uses.length - 2 * b.usedBy.length) };
}`,
        notes: [
          'As a test in the pipeline: `assert.deepEqual(borders(\'src\').wrong, [])`. For a large application there are finished rules, for instance in Nx or for ESLint.',
          'The order says who could move out most easily. Being needed counts double, because each one that needs a part has to be changed when it moves out.'
        ] },
      { label: 'what was measured', lang: 'text',
        code: `the door, over HTTP, three servers
  /spa/pool         -> new        /spare-parts      -> old
  new part answers 500, reading   -> the old page, nobody notices
  new part answers 500, booking   -> 500, and sent exactly once
  switch off                      -> old with the next request
  files of the new part           -> still there

100,000 visitors, six new parts at 10 % each
                                 at least one     all six
  number from the visitor            10.1 %        10.1 %
  number from part and visitor       46.9 %         0.0 %

six small parts, React 19.3, compressed
  one application                    69 KB
  six, each with its own React      414 KB`,
        notes: ['The order of the borders test for the hotel: bar, spa, rooms, account, money.'] }
    ],
    demos: [
      {
        title: 'At the door',
        intro: 'A hundred visitors want to go to the spa. Set the share, break the new part, and turn the switch.',
        markup: `<div class="demo-controls"><label>Share of the new spa <input type="range" class="dr-p" min="0" max="100" value="10"></label><label><input type="checkbox" class="dr-off"> switch off</label><label><input type="checkbox" class="dr-bad"> the new part answers 500</label><label>They want to <select class="dr-do"><option value="read">look at the page</option><option value="book">book an appointment</option></select></label></div>
          <div class="demo-stage"><div class="dr-grid" role="img" aria-label="One hundred visitors, coloured by the house that answers"></div></div><p class="demo-readout dr-read" aria-live="polite"></p>`,
        css: '.dr-grid{display:grid;grid-template-columns:repeat(20,1fr);gap:5px}.dr-grid i{aspect-ratio:1;border-radius:50%;background:#64748b}.dr-grid .dr-n{background:#16a34a}.dr-grid .dr-f{background:#f59e0b}.dr-grid .dr-x{background:#dc2626}',
        js(root, G) {
          const $ = s => root.querySelector(s), nums = Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100);
          function show() { const p = +$('.dr-p').value, off = $('.dr-off').checked, bad = $('.dr-bad').checked, book = $('.dr-do').value === 'book'; let n = 0, f = 0, x = 0; G.put($('.dr-grid'), nums.map(v => { const neu = !off && v < p; let c = ''; if (neu) { if (!bad) { n++; c = 'dr-n'; } else if (book) { x++; c = 'dr-x'; } else { f++; c = 'dr-f'; } } return G.el('i', { class: c }); })); G.put($('.dr-read'), `Share ${p} %${off ? ', switched off' : ''}. New: ${n}, old: ${100 - n - f - x}` + (f ? `, sent back to the old one without noticing: ${f}` : '') + (x ? `, see an error: ${x}. A booking must not be sent twice, so only the switch helps.` : '.')); }
          for (const c of ['.dr-p']) $(c).addEventListener('input', show); for (const c of ['.dr-off', '.dr-bad', '.dr-do']) $(c).addEventListener('change', show); show();
        },
        read: 'Green: new. Grey: old. Orange: the door has asked the old house instead. Move the share slowly: whoever is green stays green.'
      },
      {
        title: 'Should we split at all?',
        intro: 'Describe your situation. The advice follows the questions of step 1.',
        markup: `<div class="demo-controls"><label>Teams in the same frontend <input type="range" class="sp-t" min="1" max="15" value="3"></label><label>Out of ten releases, how many waited for another team? <input type="range" class="sp-w" min="0" max="10" value="1"></label><label>What do people complain about most? <select class="sp-c"><option value="build">the build is slow</option><option value="mess">everybody changes everything</option><option value="wait">we wait for each other</option><option value="slow">the page is slow</option></select></label><label><input type="checkbox" class="sp-b"> there are firm borders in the code already</label></div>
          <div class="demo-stage"><p class="sp-big"></p><p class="sp-why"></p></div><p class="demo-readout sp-read" aria-live="polite"></p>`,
        css: '.sp-big{font-size:20px;font-weight:700;margin:0 0 6px}.sp-why{margin:0;min-height:48px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const t = +$('.sp-t').value, w = +$('.sp-w').value, c = $('.sp-c').value, b = $('.sp-b').checked; let a, y;
            if (c === 'slow') [a, y] = ['Do not split', 'It makes the page heavier. Measure what is slow, and repair that.']; else if (c === 'build') [a, y] = ['Do not split', 'Cache the build and run the tests side by side. That takes weeks and not years.']; else if (t < 4 || w < 3) [a, y] = b ? ['Leave it as it is', 'You have borders, and hardly anybody waits. Enjoy it.'] : ['Borders in one application', 'Few teams or little waiting. One entrance per part and a test that watches over it.']; else if (!b) [a, y] = ['First borders, then we shall see', 'There is a reason to split, but nobody knows yet where the borders run. Find out within one application.']; else [a, y] = ['Move out one part, with a door', 'Several teams, a lot of waiting, known borders. Begin at the edge, and compare after the third part.'];
            G.put($('.sp-big'), a); G.put($('.sp-why'), y); G.put($('.sp-read'), `${t} team${t === 1 ? '' : 's'}, ${w} of 10 releases waited${b ? ', borders are there' : ', no borders yet'}.`); }
          for (const c of ['.sp-t', '.sp-w']) $(c).addEventListener('input', show); for (const c of ['.sp-c', '.sp-b']) $(c).addEventListener('change', show); show();
        },
        read: 'The limits, four teams and three of ten, are a rule of thumb from this guide and not a law. Belvoir has seven teams and four of ten.'
      }
    ],
    mistakes: [
      { wrong: 'Splitting because the build is slow or the code is untidy.', right: 'This solves neither. Caches for the one, borders for the other.' },
      { wrong: 'Rebuilding everything and switching over on one day.', right: 'One part after another, with a share and a way back.' },
      { wrong: 'Teams for header, sidebar and buttons.', right: 'Each wish then needs three teams. Cut by what a guest comes for.' },
      { wrong: 'Beginning with the booking of rooms.', right: 'You make the beginner\'s mistakes with the first part. Take one at the edge.' },
      { wrong: '`path.startsWith(\'/spa\')`.', right: 'Also catches `/spare-parts`. Compare up to the slash.' },
      { wrong: 'Sending a failed booking to the old house as well.', right: 'Then there may be two bookings. Only reading may be repeated.' },
      { wrong: 'Leaving the old part there "just in case".', right: 'After four weeks it goes. Otherwise each change costs double.' }
    ],
    say: [
      'First I would ask what hurts. Micro frontends help when teams wait for each other when releasing. They do not help against a slow build, untidy code or a slow page; the page even gets heavier. With few teams I would take one application with firm borders and a test that watches over them.',
      'If there are many teams and they really wait, I would never exchange everything at once. I put a door in front, a proxy or the CDN, which decides by path and visitor whether the old or the new page comes. At first it sends everybody to the old one. Then one small part at the edge moves out: employees, ten percent, half, all.',
      'The decision is sticky and is calculated from the part and the visitor together. There is a switch that works without a release. When reading, the door may fall back to the old part, but not with a booking. And both parts write the data in a form that the other one understands, or the way back is only an illusion.',
      'As a seam I begin with normal links. For the next parts there is a template with an owner. The old one is deleted four weeks after 100 percent. After the third part we compare the waiting with before, and if it has not become less, we stop.'
    ],
    follow: [
      ['Where do you put the door: CDN, proxy, or in the old application?', 'Where it can be changed most quickly and fails least often. At the edge of a CDN it is close to the visitors, and the switch works worldwide within seconds. If there is a proxy already, take that one. In the old application itself I would only do it in an emergency, since then its failure takes the new parts with it, and each change of the list needs a release, which is exactly what one wanted to get away from.'],
      ['How does it go together with the cache of the CDN?', 'If the page is the same for everybody, the cache must know which of the two variants it has. So the decision, "old" or "new", belongs into the key of the cache, and not the number of the visitor, or it never hits. The order is: decide first, then look into the cache. If one does it the other way round, the first visitor decides for all others what they see.'],
      ['How do you share the header between old and new?', 'In the beginning I copy it, honestly. Two copies for three months are cheaper than a mechanism. If it turns out that it changes often, I make a small package with HTML and CSS that both take in, or the door puts it into the page. What I would avoid is loading it at run time from a third place, for then the page depends on something that it does not need for its task.'],
      ['Search engines and speed: what do you watch?', 'The addresses stay the same, that is the advantage of the door. I compare the titles, descriptions and links of old and new automatically, page by page, before the first visitor gets there. For speed, I look at both groups separately: largest picture, reaction to clicks, amount of JavaScript. If the new one is slower, it does not get past ten percent. Nobody will thank us for a slower spa.'],
      ['Module Federation, iframes, or web components for putting parts together on one page?', 'First ask whether they really have to be on one page. If yes: Module Federation if all use React and one can agree on versions. Iframes for something that must not touch the page, such as a payment or a partner. Web components if the frameworks are different. Putting together on the server if the first picture counts. For each of them, the parts have to promise each other something, and that is the real work.']
    ],
    quiz: [
      ['Which one problem do micro frontends solve?', 'Teams that wait for each other when releasing.'],
      ['Why is the first step a door that does nothing?', 'From then on, each request passes it. This risk should come alone.'],
      ['Why does the name of the part go into the calculation?', 'Otherwise the same 10 percent get all new parts, and nobody can tell which one is to blame.'],
      ['The new part answers a booking with 500. May the door ask the old one?', 'No. Nobody knows whether the booking was carried out. It could be there twice.'],
      ['What does a way back need besides a switch?', 'The old part must understand what the new one has stored.'],
      ['Which part comes first: bar, or money that three others need?', 'The bar. It is at the edge.'],
      ['When is a move finished?', 'When the old part has been deleted.']
    ],
    takeaways: [
      'First ask what hurts.',
      'Borders in one application are often enough.',
      'Cut by what a guest comes for.',
      'A door in front, with share and switch.',
      'Sticky, and calculated per part.',
      'Only reading may be repeated.',
      'A normal link is a good seam.',
      'Finished means deleted.'
    ],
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
      good: [
        'Micro-frontends help only when teams block each other on releases, not against slow builds, messy code or slow pages (six parts with their own React: 414 KB instead of 69 KB). First try one app with tested borders. Otherwise strangle: a door in front, one edge part at a time.',
        'The door decides by path (up to the slash) and a sticky hash of part + visitor; hashing the visitor alone gives the same 10 % every new part. A switch without a release, fallback to the old page only for reads, data readable by both sides, and the old part deleted after four weeks.'
      ],
      code: { lang: 'js', tags: ['microfrontends', 'migration', 'strangler', 'canary'], src: "const inside = (path, prefix) => path === prefix || path.startsWith(prefix + '/');\n\nfunction choose({ path, visitor, rules }) {\n  const rule = rules.filter(r => inside(path, r.prefix))\n    .sort((a, b) => b.prefix.length - a.prefix.length)[0];\n  if (!rule || rule.off) return 'old';                       // the switch, no release\n  return bucket(rule.part + ':' + visitor) < rule.percent    // 0-99, sticky, per part\n    ? rule.part : 'old';\n}\n// new part answers 5xx: GET -> ask the old one; POST -> never send it twice" }
    }
  });
})();
