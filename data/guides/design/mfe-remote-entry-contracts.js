(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: what the shell passes, what the seats take, and whether they fit.
  const fr = (shell, gives, seats, takes, ok, note, k = 'd-dim') => `${B(14, 34, 220, 56, 'f-blue', [shell, 'd-bold d-small'], [gives, M])}${T(124, 22, 'the shell passes', S + ' d-mid')}${A('M234 62 H392', ok ? '-good' : '')}${T(313, 50, ok ? 'fits' : 'does not fit', (ok ? 'd-good' : 'd-bad') + ' d-small d-mid')}${B(396, 34, 310, 56, ok ? 'f-green' : 'f-red', [seats, 'd-bold d-small'], [takes, M])}${T(551, 22, 'the seats take', S + ' d-mid')}${T(360, 126, note, k + ' d-small d-mid')}`;

  registerGuide('mfe-remote-entry-contracts', {
    schema: 2,
    id: 'mfe-remote-entry-contracts', track: 'design', order: 23, level: 'Hard',
    title: 'Orchestrate remote-entry contracts across 6 independently deployed repos',
    concepts: ['microfrontends', 'architecture', 'reliability', 'bundling'],
    verified: '2026-12-25',
    goal: 'The ticket page of the Tarn Valley Railway consists of six parts from six repositories: shell, search, seats, basket, payment and account. Each team releases when it wants. One Tuesday, the seats team renamed one property, and for forty minutes nobody could choose a seat. The shell team had not changed anything. By the end of this guide you will be able to set things up so that this break is refused **before** anybody sees it, and explain why even the way back can break something.',
    question: ['Six teams build one page with Module Federation. Each one has its own repository and its own release. How do you make sure that they fit together at every moment, although nobody coordinates releases? What does a team have to do to change its interface?'],
    ask: [
      'Why may the file `remoteEntry.js` **not** simply be overwritten?',
      'How does the page learn **which version** of each part counts?',
      'How can one see **before** a release that it would break another part?',
      'The new version has a mistake. Is it always safe to go **back**?'
    ],
    plain: 'Six teams release their parts of one page on their own. How do you make sure that the parts always fit together, without the teams having to agree on a time?',
    expects: [
      'That finished files are **never changed**, and only a small list points to them.',
      'That each part has a **contract** which a machine can check.',
      'That changes come in **three steps** that each fit by themselves.',
      'That one page keeps to **one** list until it is reloaded.',
      'That the page still works if the list **cannot be reached**.'
    ],
    words: [
      ['Remote', 'A part that is loaded at run time. Here: search, seats, basket, payment, account.'],
      ['Shell, host', 'The page into which the parts are loaded.'],
      ['`remoteEntry.js`', 'The front door of a remote. It says which modules there are and in which files they lie.'],
      ['Chunk', 'A file that is only loaded when it is needed. Its name contains a fingerprint of the content.'],
      ['List, manifest', 'A small file: for each part, the version that counts at the moment, and its address.'],
      ['Registry', 'The service that keeps the list and checks changes to it.'],
      ['Contract', 'What a part takes in and what it reports, in a form that a machine can read.'],
      ['Revision', 'The number of the list. Grows by one with each change.'],
      ['Expand and contract', 'First accept both, then change over, then take away the old.'],
      ['Compare and set', 'Change only if nobody else has changed anything since I looked.'],
      ['Immutable', 'Never changes. So browsers and CDNs may keep it for ever.']
    ],
    prereqs: [['migrate-monolith-to-mfe', 'whether to split at all'], ['gitlab-ci-mfe-pipeline', 'how one part is built'], ['service-worker-caching-strategies', 'what browsers keep']],
    analogy: {
      title: 'six workshops and one timetable',
      paras: [
        'The railway gets its trains from six workshops. Each one builds one kind of coach, whenever it is ready. For this to work, there is a drawing of the **coupling**: so high, so wide, two hoses. Whoever keeps to it may build what they like inside the coach.',
        'In the hall hangs a board: "Today: engine 10, sleeping car 41, dining car 7." Only what hangs there goes out. If a workshop wants to have a new coach on it, Ignatius lays his ruler on the coupling. Does it fit the coaches that are on the board **today**? If not, it stays in the yard. The old coaches are not scrapped for a while. They stand on the siding, because a train that left yesterday may still need a spare part for one of them.'
      ]
    },
    figures: [
      {
        id: 'list', viewBox: '0 0 720 226', title: 'Files that never change, and one list that points to them',
        desc: 'On the right are the finished versions: seats 41, seats 42, basket 7, payment 12. They are never changed. In the middle a list: revision 5, seats 42, basket 7, payment 12. On the left the page reads the list once and loads what it names. A release changes only the list.',
        caption: 'Uploading a version changes **nothing** for anybody. Only the list decides, and it is a few lines long.',
        svg: `${B(14, 82, 120, 62, 'f-yellow', ['the page', 'd-bold d-small'], ['reads it once', S])}${A('M134 113 H196')}${B(200, 30, 200, 166, 'f-blue', ['the list, revision 5', 'd-bold d-small'], ['shell 10', M], ['seats 42', M], ['basket 7', M], ['payment 12', M])}${A('M400 96 L498 74', '-good')}${A('M400 120 L498 126', '-good')}${A('M400 146 L498 176', '-good')}${B(502, 12, 204, 36, 'f-none', ['/seats/41/', M])}${B(502, 58, 204, 36, 'f-green', ['/seats/42/', M])}${B(502, 108, 204, 36, 'f-green', ['/basket/7/', M])}${B(502, 158, 204, 36, 'f-green', ['/payment/12/', M])}${T(360, 218, '41 is still there: for open pages, and for the way back', S + ' d-mid')}`
      },
      {
        id: 'overwrite', viewBox: '0 0 720 204', title: 'A page has been open since this morning. Then there is a release',
        desc: 'Above: everything lies under latest and is overwritten. The page still knows the old name plan-KII6. The file is gone, answer 404. Below: the version is part of the address. The old file is still there, answer 200.',
        caption: 'Tried out with esbuild and a server. Whoever opens the seat plan only after lunch gets an **error** above, and below the plan they had expected.',
        svg: `${T(14, 28, '/latest/', 'd-mono d-bold')}${B(110, 12, 200, 40, 'f-grey', ['open page: plan-KII6...', R])}${A('M310 32 H396')}${T(353, 24, 'at 13:00', S + ' d-mid')}${B(400, 12, 200, 40, 'f-red', ['overwritten', R])}${T(616, 38, '404', 'd-bad d-mono')}${T(14, 118, '/41/', 'd-mono d-bold')}${B(110, 102, 200, 40, 'f-grey', ['open page: plan-KII6...', R])}${A('M310 122 H396')}${T(353, 114, 'at 13:00', S + ' d-mid')}${B(400, 102, 200, 40, 'f-green', ['still there', R])}${T(616, 128, '200', 'd-good d-mono')}${T(360, 186, 'keep old versions for as long as somebody may have a page open, and longer', S + ' d-mid')}`
      },
      {
        id: 'breaks', viewBox: '0 0 720 236', title: 'What breaks, and what does not?',
        desc: 'Harmless: a new property that may be missing, a new event, more fields in an event. A break: a new property that must be there, a different name, a different type, a field missing in an event.',
        caption: 'The rule: **be modest with what you want, and go on giving what you gave**. All these cases are in the test.',
        svg: `${T(180, 24, 'harmless', 'd-bold d-small d-mid')}${T(546, 24, 'a break', 'd-bold d-small d-mid')}${[['may also take "seats?"'.replace(/"/g, '&quot;'), 'must have "seats"'.replace(/"/g, '&quot;')], ['also reports onLeave', '"train" is now "journey"'.replace(/"/g, '&quot;')], ['onDone also has a price', 'train is now a number'], ['completely new inside', 'onDone no longer has a booking']].map(([a, b], i) => `${B(14, 38 + i * 48, 332, 38, 'f-green', [a, R])}${B(380, 38 + i * 48, 326, 38, 'f-red', [b, R])}`).join('')}`
      },
      {
        id: 'race', viewBox: '0 0 720 202', title: 'Two teams release in the same second',
        desc: 'Both read revision 5. The seats team writes revision 6 with seats 43. The basket team wants to write its list, based on 5. Without a check, the seats would be back at 42. With a check, it is told that somebody was faster, reads again and writes revision 7 with both.',
        caption: 'Without the question "is it still the list I have seen?", the second release silently takes back the first one.',
        svg: `${B(14, 76, 130, 50, 'f-blue', ['revision 5', R], ['seats 42, basket 6', S])}${A('M144 88 L206 50')}${A('M144 114 L206 152')}${B(210, 24, 170, 50, 'f-green', ['seats team', R], ['seats 43: revision 6', S])}${B(210, 128, 170, 50, 'f-yellow', ['basket team', R], ['basket 7, based on 5', S])}${A('M380 152 H440')}${B(444, 128, 262, 50, 'f-red', ['no: it is 6 already', R], ['look again, then revision 7', S])}${T(575, 54, 'both are in it at the end', 'd-good d-small d-mid')}`
      },
      {
        id: 'shell', viewBox: '0 0 720 192', title: 'The list also names the shell',
        desc: 'A page from yesterday has shell 10. The list of today is made for shell 11 and seats 43. If the old page took it, shell 10 would pass train to seats 43, which only knows journey. So it takes the list it was delivered with.',
        caption: 'A list is a **set** that has been checked together. One may not take single lines out of it.',
        svg: `${B(14, 60, 170, 60, 'f-yellow', ['page from yesterday', 'd-bold d-small'], ['shell 10', M])}${A('M184 78 L276 46')}${A('M184 102 L276 138', '-good')}${B(280, 18, 230, 54, 'f-red', ['list of today', R], ['for shell 11, seats 43', S])}${B(280, 112, 230, 54, 'f-green', ['its own list', R], ['for shell 10, seats 42', S])}${T(524, 50, 'was checked for others', 'd-bad d-small')}${T(524, 144, 'fits together', 'd-good d-small')}`
      }
    ],
    steppers: [{
      id: 'rename', viewBox: '0 0 720 146', title: 'train becomes journey, without an appointment',
      desc: 'Seven frames with what the shell passes and what the seats take. 1: shell 10 passes train, seats 41 take train. 2: seats 42 would only take journey, does not fit, refused. 3: seats 42 take both as optional, fits. 4: shell 11 passes journey, fits. 5: seats 43 only take journey, fits. 6: going back from seats 43 to 41 is refused, since shell 11 passes journey. 7: back to 42 is possible.',
      svg: `<g class="step-frame" data-caption="Step 1: this is how it is today. The seats want a train. A journey can now consist of several trains, so the name is wrong.">${fr('shell 10', 'train', 'seats 41', 'train', true, 'everything is well')}</g>
        <g class="step-frame" data-caption="Step 2: Isadora simply renames it. Her own tests are green. But the registry lays both contracts next to each other and refuses: shell 10 passes something else. Nobody on the train notices.">${fr('shell 10', 'train', 'seats 42', 'journey', false, 'refused, visitors still have 41', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: so first both. The seats take either of the two. This fits the shell of today, and the one of tomorrow.">${fr('shell 10', 'train', 'seats 42', 'train? or journey?', true, 'expand: Isadora, on Monday', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: now the shell can change over. When? Whenever Ignatius has time. He does not have to ask anybody.">${fr('shell 11', 'journey', 'seats 42', 'train? or journey?', true, 'change over: Ignatius, on Thursday', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: nobody passes train any more. The registry can see that, for it knows what everybody needs. The old name goes.">${fr('shell 11', 'journey', 'seats 43', 'journey', true, 'contract: Isadora, a week later', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: seats 43 has a mistake. Back to 41, where everything was still well? No. In the meantime, the shell passes journey, and 41 does not know it.">${fr('shell 11', 'journey', 'seats 41', 'train', false, 'the way back is refused', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: back to 42 is fine. So going back is a change like any other, and gets the same check. Better to learn this now than at night.">${fr('shell 11', 'journey', 'seats 42', 'train? or journey?', true, 'one step back fits', 'd-good')}</g>`
    }],
    bigPicture: [
      'With one application, the compiler tells you when something does not fit. If six teams put the page together only in the browser, nobody tells you any more. Each team sees green tests, and the break arises in between. So you have to rebuild what the compiler did: somebody who knows **all** parts and says no.',
      { figure: 'list' },
      'The design has two halves. Finished files that never change, and one small list that says which of them count. A release is a change to this list. That makes it quick, it can be checked, and it can be taken back. And there is exactly one place at which somebody can say: "This does not fit together."'
    ],
    stepsIntro: ['Isadora works on the seats, Ignatius on the shell and the registry. Contract check, registry and the part in the page are about 100 lines and have nine tests. Ten rules were broken on purpose. Two of them went unnoticed at first, and the tests were made sharper. Module Federation itself was not run here. The idea is the same for each way of loading parts at run time.'],
    steps: [
      {
        title: 'never overwrite',
        body: [
          { figure: 'overwrite' },
          'The front door, `remoteEntry.js`, has a fixed name, but it points to files with fingerprints. If a new version is put over it, the old files are gone, and each page that is still open runs into a 404 as soon as it needs one of them. The other way round, a cache in between may still have the old door, although everything behind it is new.',
          'So the version belongs into the address: `/seats/42/remoteEntry.js`. This folder is never changed. Browsers may keep it for a year (`immutable`), and whoever tries to upload 42 a second time gets an error. The old folders stay for at least 30 days. Storage costs next to nothing.'
        ]
      },
      {
        title: 'one list says what counts',
        body: [
          'The address of the seats does not stand in the code of the shell. Otherwise the shell would have to be released each time the seats are. It stands in the list: part, version, address. The page fetches it at the start, or the server writes it directly into the HTML, which saves a trip.',
          'The list may only be cached for a short time, 30 seconds for instance. It is small, so that does not matter. And it is changed only as a **whole**, with a new number each time.',
          { figure: 'race' }
        ]
      },
      {
        title: 'the contract, as small as possible',
        body: [
          'What does a part offer to the outside? The less, the better. "Seats" offers **one** thing: `Picker`, with a journey as input, and `onDone` when somebody has chosen. Not twenty components, no hook, no store. What is not visible from outside, Isadora can rebuild as she likes.',
          { figure: 'breaks' },
          'It is written down as data that a machine can compare. And **both** sides write: the seats say what they offer, the shell says what it needs. Only from both together does it follow whether something is a break. If nobody uses a field, it may go. Without the second half you would never know.',
          { callout: { kind: 'version', paras: ['Module Federation 2 can create TypeScript types from the remotes and hand them to the shell. That helps when writing. But it checks against the version that was current when **building**. What counts is the version that is on the list today, so it does not replace the check in the registry.'] } }
        ]
      },
      {
        title: 'change it in three steps',
        body: [
          { stepper: 'rename' },
          'Expand, change over, contract. Each step fits what is there at the moment, and each can be released by one team alone. It takes longer than renaming on one evening. But nobody has to agree on an evening.',
          'The third step is often forgotten. Then after two years a part has four names for the same thing. The registry can help: it knows that nobody passes `train` any more, and can remind the team.'
        ]
      },
      {
        title: 'the registry says no',
        body: [
          'Before a version comes onto the list, three things are checked. Do all contracts fit together, in the combination that would then be live? Do shared packages such as React have versions that go together? And does the part really start: a browser loads the page with the new list and clicks once through choosing a seat.',
          'The answer has to help. Not "contract violation", but: `shell@10 -> seats/Picker@42: wants "journey", nobody passes it`. So Isadora knows at once whom it concerns and what to do.',
          'And going back is checked **in the same way**. This surprises most people. If the shell already uses something that only the new version has, the old version is no longer a safe place. It is best to find this out during the day, by trying out the way back of each part once a week.'
        ]
      },
      {
        title: 'in the page: one list, until reloading',
        body: [
          'The page fetches the list **once** and keeps to it. If it looked again for each part, it could get the search from revision 5 and the seats from revision 6, a combination that nobody has ever checked.',
          { figure: 'shell' },
          'And what if the list does not come? It is needed on each page, so its failure would be the failure of everything. After 800 milliseconds the page takes the last good list from its memory, and if there is none, the one that was built into it. A list with nonsense in it counts as none. In the test, all four cases were tried out: error, silence, half a list, HTML instead of data.'
        ]
      },
      {
        title: 'who changed what?',
        body: [
          'When something is on fire, the first question is: "What has just changed?" The registry can answer it: revision, time, who, `seats 42 -> 43`. Each error report from the page carries the revision of its list. If the errors begin with revision 118, one knows the culprit after a minute.',
          { table: { title: 'What lies where, and for how long?', head: ['', 'May be cached', 'Is kept'], rows: [
            ['Files of a version', 'A year, never changed', 'At least 30 days'],
            ['The list', '30 seconds', 'All revisions'],
            ['The contracts', 'Not at all', 'With each version'],
            ['Built-in list', 'With the shell', 'As long as the shell']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, begin with the Tuesday: "The seats team renames a property, its tests are green, and the page is broken. Who could have known?" The answer, nobody, leads straight to the design. Then draw the two halves, files and list, and go through the renaming in three steps. If somebody asks about going back, you can show with the same example why it is not always safe.',
      'And say what is missing here. A contract knows names and types. It does not know that `price` is suddenly in pence instead of pounds. Against this only a test helps that really goes through the page. And if you notice that a contract changes every week, the parts were cut in the wrong place. Then no registry helps.'
    ],
    staffIntro: 'A staff-level answer adds four points: how to begin, shares, trust, and the registry as a danger.',
    staffPoints: [
      { title: 'Begin with a file in Git', body: [
        'You do not need a service for this. A repository with one JSON file does it: each release is a merge request that changes one line. The check runs in the pipeline, "somebody was faster" is a merge conflict, and the history is there for free. Six teams get a long way with it.',
        { callout: { kind: 'staff', paras: ['Only when the pipeline becomes too slow for going back in an emergency, or when shares for each version are needed, does a service pay off. If you propose the service first, you have a new system that somebody has to look after at night, before the first contract has been written.'] } }
      ] },
      { title: 'A share of the visitors', body: [
        'A new version for ten percent means two lists at the same time. Both must have been checked, and a visitor must keep the same one. With three parts that each try something out, there are eight combinations already. So limit it: at most two trials at once, and check all the combinations that can occur. The guide on independent releases goes into this.'
      ] },
      { title: 'Who may change the list?', body: [
        'Whoever can change the list can bring any code to all visitors. So it needs more protection than any other part: each team may only change its own line, only from the pipeline, and addresses are only allowed on your own servers. In addition the list can contain a checksum of the front door. It does not protect the chunks behind it by itself, so do not promise more than it can do.'
      ] },
      { title: 'The registry must not bring everything down', body: [
        'It is the only thing that concerns all six teams. If it fails, nobody may notice it on the page; that is what the built-in list is for. What fails then is only the releasing. Try this out: switch it off on a quiet morning. If the page is still there, the design is right. If not, you have found out in time.'
      ] }
    ],
    walks: [
      { label: 'contract.js: do the two fit?', lang: 'js',
        code: `// A contract says what a part takes in and what it reports. '?' means: may be missing.
//   offers: { props: { train: 'string', seats: 'number?' }, events: { onDone: ['booking'] } }
//   needs:  { props: { train: 'string' },                  events: { onDone: ['booking'] } }
const plain = t => t.replace('?', '');

export function clashes(offers, needs) {
  if (!offers) return ['is not offered any more'];
  const found = [];
  for (const [name, type] of Object.entries(offers.props ?? {})) {
    const given = needs.props?.[name];
    if (!given && !type.endsWith('?')) found.push(\`wants "\${name}", nobody passes it\`);
    if (given && plain(given) !== plain(type)) found.push(\`"\${name}" is \${plain(given)}, wants \${plain(type)}\`);
    if (given?.endsWith('?') && !type.endsWith('?')) found.push(\`"\${name}" may be missing, but is wanted\`);
  }
  for (const name of Object.keys(needs.props ?? {})) {
    if (!offers.props?.[name]) found.push(\`does not know "\${name}"\`);
  }
  for (const [event, fields] of Object.entries(needs.events ?? {})) {
    if (!offers.events?.[event]) found.push(\`never calls \${event}\`);
    else for (const f of fields) if (!offers.events[event].includes(f)) found.push(\`\${event} no longer has "\${f}"\`);
  }
  return found;
}`,
        notes: [
          'It looks in both directions. What does the part want that nobody gives? And what does the shell expect that no longer comes?',
          'Passing something that the part does not know is also reported. In JavaScript it would do nothing, but usually it is a typing mistake or a name that has been forgotten.'
        ] },
      { label: 'registry.js: publish, promote, back', lang: 'js',
        code: `import { clashes } from './contract.js';

// One small file says which version of each part counts. Changing it IS the release.
export function createRegistry({ now = Date.now } = {}) {
  const parts = new Map();                       // 'seats@42' -> { url, exposes, uses, react }
  let live = { revision: 0, parts: {} };
  const history = [live], log = [];

  function check(next) {
    const found = [];
    for (const [name, version] of Object.entries(next)) {
      for (const [target, needs] of Object.entries(parts.get(\`\${name}@\${version}\`).uses ?? {})) {
        const [other, door] = target.split('/');
        const offered = parts.get(\`\${other}@\${next[other]}\`)?.exposes?.[door];
        for (const c of clashes(offered, needs)) found.push(\`\${name}@\${version} -> \${target}@\${next[other]}: \${c}\`);
      }
    }
    return found;
  }

  function change(next, basedOn, note) {
    if (basedOn !== live.revision) return { ok: false, why: ['somebody else was faster, look again'] };
    const why = check(next);
    if (why.length) return { ok: false, why };
    live = Object.freeze({ revision: live.revision + 1, parts: Object.freeze({ ...next }) });
    history.push(live);
    log.push({ at: now(), revision: live.revision, ...note });
    return { ok: true, live };
  }

  return {
    publish(name, version, what) {                // puts it there, changes nothing for visitors
      const key = \`\${name}@\${version}\`;
      if (parts.has(key)) throw new Error(\`\${key} exists, and is never overwritten\`);
      parts.set(key, what);
    },
    promote: (name, version, { by, basedOn = live.revision }) =>
      parts.has(\`\${name}@\${version}\`)
        ? change({ ...live.parts, [name]: version }, basedOn, { by, what: \`\${name} \${live.parts[name] ?? '-'} -> \${version}\` })
        : { ok: false, why: ['unknown version'] },
    // Back is also a change, and may fail: does everybody get along with the OLD version?
    back(name, { by, basedOn = live.revision }) {
      const before = history.findLast(h => h.parts[name] !== undefined && h.parts[name] !== live.parts[name]);
      return before
        ? change({ ...live.parts, [name]: before.parts[name] }, basedOn, { by, what: \`\${name} back to \${before.parts[name]}\` })
        : { ok: false, why: ['there is nothing before it'] };
    },
    manifest: () => ({ revision: live.revision,
      parts: Object.fromEntries(Object.entries(live.parts).map(([n, v]) => [n, { version: v, url: parts.get(\`\${n}@\${v}\`).url }])) }),
    log,
  };
}`,
        notes: [
          '`check` always looks at the **whole** next list, not only at the part that changes. That is why it also finds a way back that does not fit.',
          '`basedOn` is the number that the team has seen. In a database this would be `update ... where revision = 5`.',
          'It lies in the memory here. A real one needs a database, rights and a log that cannot be changed.'
        ] },
      { label: 'resolve.js: in the page', lang: 'js',
        code: `// In the page: fetch the list ONCE, and keep to it until the page is reloaded.
// \`shell\` is the version of the page itself. A list made for another shell is of no use.
export function createResolver({ shell, load, builtIn, store, patience = 800 }) {
  let list;
  const fits = l => Number.isInteger(l?.revision) && l.parts?.shell?.version === shell
    && Object.values(l.parts).every(p => /^https?:\\/\\//.test(p?.url));

  async function find() {
    let timer;
    try {
      const fresh = await Promise.race([load(),
        new Promise((_, no) => { timer = setTimeout(() => no(new Error('too slow')), patience); })]);
      if (!fits(fresh)) throw new Error('not a list for me');
      store.set(fresh);
      return { ...fresh, from: 'registry' };
    } catch {
      const last = store.get();
      return fits(last) ? { ...last, from: 'last visit' } : { ...builtIn, from: 'built in' };
    } finally {
      clearTimeout(timer);
    }
  }
  return {
    list: () => (list ??= find()),
    url: async name => (await (list ??= find())).parts[name]?.url,
  };
}`,
        notes: [
          '`list ??= find()` keeps the promise and not the result. So two parts that ask at the same moment cause one request.',
          'The check for the version of the shell was missing in the first draft. Then a page from yesterday would have taken the list of today.'
        ] },
      { label: 'mount.js: loading a part with it', lang: 'js',
        code: `import { createInstance } from '@module-federation/enhanced/runtime';

const { parts, revision } = await resolver.list();

const shell = createInstance({
  name: 'shell',
  remotes: Object.entries(parts)
    .filter(([name]) => name !== 'shell')
    .map(([name, p]) => ({ name, entry: p.url })),
});
report.setTag('list', revision);                     // on each error report

const { Picker } = await shell.loadRemote('seats/Picker');`,
        notes: ['Written from the documentation of the Module Federation runtime, **not** run here. The addresses come from the list and not from the build of the shell. That is all that matters.'] },
      { label: 'what the registry answered', lang: 'text',
        code: `promote shell 11 (passes journey)       no   seats 41 do not know "journey"
promote seats 43 (only journey)         no   shell 10 passes "train"
promote seats 42 (takes both)           yes  revision 3
promote seats 43                        no   shell 10 still passes "train"
promote shell 11                        yes  revision 4
promote seats 43                        yes  revision 5

live: shell 11, seats 42
back seats to 41                        no   shell 11 passes "journey"
back shell to 10                        yes
back seats to 41                        yes

/latest/ overwritten, open page asks for its old chunk    404
/41/ still there, open page asks for its old chunk        200`,
        notes: ['Only the order expand, change over, contract gets through. Nobody had to write this rule down. It follows from the check.'] }
    ],
    demos: [
      {
        title: 'You are the registry',
        intro: 'Shell and seats, with three versions of the interface. Try to get from "train" to "journey".',
        markup: `<div class="demo-controls"><label>Seats <select class="rg-s"><option value="41">41: takes train</option><option value="42">42: takes both</option><option value="43">43: takes journey</option></select></label><label>Shell <select class="rg-h"><option value="10">10: passes train</option><option value="11">11: passes journey</option></select></label><button type="button" class="rg-go">Release</button><label><input type="checkbox" class="rg-check" checked> check contracts</label></div>
          <div class="demo-stage"><p class="rg-live"></p><ol class="rg-log" aria-label="Log"></ol></div><p class="demo-readout rg-read" aria-live="polite"></p>`,
        css: '.rg-live{font:600 17px ui-monospace,monospace;margin:0 0 10px}.rg-log{margin:0;padding-left:22px;min-height:120px;font-size:14px}',
        js(root, G) {
          const $ = s => root.querySelector(s), takes = { 41: ['train'], 42: ['train', 'journey'], 43: ['journey'] }, gives = { 10: 'train', 11: 'journey' }; let live = { s: '41', h: '10', r: 2 }, log = [];
          const fits = (s, h) => takes[s].includes(gives[h]), paint = t => { G.put($('.rg-live'), `revision ${live.r}: shell ${live.h}, seats ${live.s}`); G.put($('.rg-log'), log.slice(-6).map(l => G.el('li', {}, l))); G.put($('.rg-read'), t); };
          $('.rg-go').addEventListener('click', () => { const s = $('.rg-s').value, h = $('.rg-h').value; if (s === live.s && h === live.h) return paint('Nothing would change.'); if (s !== live.s && h !== live.h) return paint('These are two teams. Release one part after the other.'); const what = s !== live.s ? `seats ${live.s} -> ${s}` : `shell ${live.h} -> ${h}`;
            if (!fits(s, h)) { if ($('.rg-check').checked) { log.push(`${what}: refused`); return paint(`Refused: shell ${h} passes "${gives[h]}", seats ${s} only know "${takes[s].join('" and "')}". Visitors notice nothing.`); } live = { s, h, r: live.r + 1 }; log.push(`${what}: live, and broken`); return paint('Released without a check. Nobody can choose a seat any more.'); }
            live = { s, h, r: live.r + 1 }; log.push(`${what}: live`); paint(live.s === '43' && live.h === '11' ? 'Done. And now try to go back to seats 41.' : 'Fits, it is live.'); });
          paint('Everybody is still speaking of "train".');
        },
        read: 'The menus show what you want to have. Without the check, you find out only from the visitors.'
      },
      {
        title: 'Does this change break anything?',
        intro: 'The seats offer Picker. The shell passes "train" and expects "booking" in onDone. Change what the seats offer.',
        markup: `<div class="demo-controls"><label>train <select class="ck-t"><option value="string">text, must be there</option><option value="string?">text, may be missing</option><option value="number">number</option><option value="">removed</option></select></label><label>seats, new <select class="ck-n"><option value="">not there</option><option value="number?">number, may be missing</option><option value="number">number, must be there</option></select></label><label>onDone reports <select class="ck-e"><option value="booking">booking</option><option value="booking,price">booking and price</option><option value="price">price</option><option value="">is never called</option></select></label></div>
          <div class="demo-stage"><ul class="ck-l"></ul></div><p class="demo-readout ck-read" aria-live="polite"></p>`,
        css: '.ck-l{margin:0;padding-left:20px;min-height:90px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const t = $('.ck-t').value, n = $('.ck-n').value, e = $('.ck-e').value.split(',').filter(Boolean), l = []; if (!t) l.push('does not know "train", which the shell passes'); else if (t.replace('?', '') !== 'string') l.push('"train" is text, but a number is wanted'); if (n && !n.endsWith('?')) l.push('wants "seats", and nobody passes it'); if (!e.length) l.push('never calls onDone'); else if (!e.includes('booking')) l.push('onDone no longer has "booking"'); G.put($('.ck-l'), l.map(x => G.el('li', {}, x))); G.put($('.ck-read'), l.length ? `${l.length} break${l.length > 1 ? 's' : ''}. This version does not get onto the list.` : 'No break. The shell does not have to do anything.'); }
          for (const c of ['.ck-t', '.ck-n', '.ck-e']) $(c).addEventListener('change', show); show();
        },
        read: 'Wanting less and giving more is always all right. Wanting more or giving less is not.'
      }
    ],
    mistakes: [
      { wrong: 'Overwriting `/latest/remoteEntry.js`.', right: 'Open pages ask for files that are gone. The version belongs into the address, and old folders stay.' },
      { wrong: 'The address of the remote in the code of the shell.', right: 'Then the shell has to be released each time. A list decides at run time.' },
      { wrong: '"Our tests are green, so we can release."', right: 'They only know their own part. The break arises in between, so somebody has to compare both contracts.' },
      { wrong: 'Renaming in one step, both teams at 6 PM.', right: 'Expand, change over, contract. Each step fits by itself.' },
      { wrong: '"We can always go back."', right: 'Not if somebody already uses something that only the new version has. Check it like any change.' },
      { wrong: 'Asking the registry anew for each part.', right: 'Then parts from two lists get mixed. One page, one list.' },
      { wrong: 'No list, no page.', right: 'The last good one from the memory, then the built-in one.' }
    ],
    say: [
      'I separate finished files from the decision which of them count. Each version lies in a folder of its own and is never overwritten. A small list names the current version for each part, and a release is a change to this list. So it takes seconds, both forwards and back.',
      'The interface of each part is a contract as data, as small as possible: what goes in, what is reported. Both sides write, the one that offers and the one that needs. Before a version comes onto the list, the registry compares all contracts in the combination that would then be live. If it does not fit, it says who is affected.',
      'For a break there are three steps: accept both, change over, take away the old. Each is released by one team alone. Going back gets the same check, because the old version may no longer fit the shell of today.',
      'The page fetches the list once and keeps to it until it is reloaded. The list is also bound to the version of the shell. If it does not come within 800 milliseconds, the page takes the last good one or the built-in one. And each error report carries the number of the list, so that one sees at once which release is to blame.'
    ],
    follow: [
      ['How do you recognise a break that lies in the meaning and not in the type?', 'The contract cannot. If a price is in pence instead of pounds, both are numbers. Three things help. Better types, such as `{ amount, currency }` instead of a bare number. A handful of tests that go through the whole page with the new list, before it counts. And small shares at the beginning, with numbers that would show it, such as the average price in the basket. The rule for the teams: a new meaning gets a new name.'],
      ['Six repositories or one?', 'If the six teams can live with one repository, much becomes simpler: one change can renew both sides of a contract, and the compiler checks it. But they still release one after another, so in between old and new run at the same time. Three steps, list and folders stay the same. The one repository saves work when writing, not when releasing. That is why I would not make the design depend on it.'],
      ['How long do you keep old versions?', 'At least as long as pages may be open, plus the time in which one might want to go back. I would take 30 days, and always the last five versions, however old they are. A program clears up and never deletes anything that is on the list, that is built into a shell still in use, or that somebody has asked for in the last few days. The access log shows this. Clearing up too early causes errors that nobody can reproduce.'],
      ['What about server rendering?', 'Then the server and the browser need the **same** list for one page, or the HTML does not fit what the browser makes out of it. The server fetches the list, renders with it, and writes it into the page. The browser does not ask again. With this, the problem with the page from yesterday disappears as well, since the list always comes along with its shell. There is a guide of its own on this.'],
      ['A team wants to go live quickly on Friday evening and the check says no. What now?', 'There is a way past it, but it is loud: a second person has to agree, a reason has to be written down, and it stands in the log. Sometimes the check is wrong, or the building is on fire. If this way is used more often than once a month, something is wrong with the check or the contracts, and I want to know that. What I would not do is a secret switch that everybody knows.']
    ],
    quiz: [
      ['Why does an open page break when `/latest/` is overwritten?', 'It still knows the names of the old chunks, and they are gone.'],
      ['What is changed in a release?', 'Only the list. The files were there before.'],
      ['The seats now want a new property that must be there. Is this a break?', 'Yes. Nobody passes it yet. If it may be missing, it is not.'],
      ['In which order do you rename?', 'The part takes both, the shell changes over, the part takes away the old.'],
      ['Shell 11 passes "journey". May the seats go back to 41, which only know "train"?', 'No. First the shell has to go back, or only to 42.'],
      ['Two teams change the list, both based on revision 5. What happens?', 'The first one gets 6. The second one is refused and has to look again.'],
      ['The registry is down. What does a visitor see?', 'The page as always, with the last good or the built-in list.']
    ],
    takeaways: [
      'Never overwrite finished files.',
      'A release is a change to a list.',
      'A contract needs both sides.',
      'Want little, and go on giving.',
      'Three steps instead of an appointment.',
      'Going back is a change as well.',
      'One page, one list, one shell.',
      'The page must survive without the registry.'
    ],
    related: ['mfe-independent-deploys-canaries', 'mfe-react-version-skew', 'mfe-fault-isolation-degradation', 'migrate-monolith-to-mfe', 'gitlab-ci-mfe-pipeline'],
    staff: [
      'Begin with a JSON file in Git and a check in the pipeline.',
      'At most two trials at once, and check all combinations.',
      'Each team may change only its own line, only from the pipeline.',
      'Switch the registry off once on purpose.'
    ],
    sources: [
      ['Module Federation: runtime', 'https://module-federation.io/guide/runtime/'],
      ['Module Federation: types', 'https://module-federation.io/guide/basic/type-prompt'],
      ['Martin Fowler: Parallel Change', 'https://martinfowler.com/bliki/ParallelChange.html'],
      ['Pact: consumer-driven contracts', 'https://docs.pact.io/'],
      ['MDN: Cache-Control, immutable', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
      ['Semantic Versioning', 'https://semver.org/'],
      ['esbuild: splitting', 'https://esbuild.github.io/api/#splitting']
    ],
    portal: {
      good: [
        'Immutable versioned folders plus one small list that names the live version of each part. Overwriting `/latest/` gave open pages a 404 for their old chunk, `/41/` still answered 200. The registry checks offered against needed contracts for the whole next combination and refuses breaks.',
        'Rename by expand, change over, contract, each released alone. Rollback gets the same check: the old version may not fit today\'s shell. Compare-and-set on the revision, one list per page load bound to the shell version, last good or built-in list when the registry fails.'
      ],
      code: { lang: 'js', tags: ['module federation', 'contracts', 'manifest', 'rollback'], src: "function change(next, basedOn, note) {\n  if (basedOn !== live.revision) return { ok: false, why: ['somebody else was faster'] };\n  const why = [];\n  for (const [name, version] of Object.entries(next))          // the WHOLE next list\n    for (const [target, needs] of Object.entries(part(name, version).uses ?? {}))\n      why.push(...clashes(offered(target, next), needs));       // both sides\n  if (why.length) return { ok: false, why };\n  live = { revision: live.revision + 1, parts: next };          // this is the release\n  log.push({ revision: live.revision, ...note });\n  return { ok: true };\n}\n// back('seats') goes through the same function" }
    }
  });
})();
