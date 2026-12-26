(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: flag service, server with rules, HTML, what the visitor sees.
  const fr = (what, svc, srv, html, sees, note, sk = 'f-green', vk = 'f-green') => `${T(12, 20, what, 'd-warn')}
    ${T(12, 48, 'flag service', 'd-dim')}${B(12, 56, 150, 60, sk, [svc, 'd-small'])}${T(192, 48, 'server', 'd-dim')}${B(192, 56, 170, 60, 'f-blue', [srv[0], 'd-small'], [srv[1], S])}
    ${T(392, 48, 'HTML', 'd-dim')}${B(392, 56, 150, 60, html ? 'f-yellow' : 'f-none d-dash', [html || 'nothing yet', html ? M : S])}${T(572, 48, 'Ebba sees', 'd-dim')}${B(572, 56, 136, 60, sees ? vk : 'f-none d-dash', [sees || 'nothing yet', sees ? 'd-small' : S])}
    ${html ? A('M364 86 H388') : ''}${html && sees ? A('M544 86 H568') : ''}${T(12, 156, note)}`;

  registerGuide('client-feature-flags-no-flicker', {
    schema: 2,
    id: 'client-feature-flags-no-flicker', track: 'design', order: 19, level: 'Medium',
    title: 'Design client-side feature flags with safe defaults and no flicker',
    concepts: ['architecture', 'performance', 'experiments', 'reliability'],
    verified: '2026-12-25',
    goal: 'A boat takes people out to see whales, and seats are booked on a page. For one visitor in ten, the list of rows should be replaced by a plan of the deck. The switch works, but first the list appears, and half a second later the plan jumps into its place. Ebba was just about to press "Row 3" and booked a seat beside the engine. By the end of this guide you will be able to design such switches: decided before the first pixel, the same for the same person, safe when the flag service is down, honest in an experiment, and gone when nobody needs them.',
    question: ['Design client-side feature flags with safe defaults and no flicker.'],
    ask: [
      'Some visitors should see a new version of a page. **Where** and **when** is this decided?',
      'How does the same person get the **same** answer tomorrow, without a list of all persons?',
      'The flag service does **not answer**. What do visitors see, and how long do they wait?',
      'Pages come from a **CDN**. How does it know who gets which version?'
    ],
    plain: 'You see one version of the page, from the first moment, and the same one tomorrow. If something in the background is broken, you see the version that has always worked. Nobody waits for a switch.',
    expects: [
      'That you find the cause of the flicker: the decision comes **after** the first picture.',
      'That a person\'s place is **calculated** from an id, and that you know why the name of the flag is part of it.',
      'That each flag has a safe value in the code, and that no request waits for the flag service.',
      'That you think of the CDN: one page for each **value**, not for each person.',
      'That you count an experiment by what was **seen**, and that flags have an end.'
    ],
    words: [
      ['Feature flag', 'A switch in the program that can be changed without a release.'],
      ['Rule', 'Who gets it: for example 10 % of all visitors, and all colleagues.'],
      ['Value', 'The answer for one person: `true`, or `"moon"`.'],
      ['Safe value', 'What the program uses when it knows nothing. The version that has always worked.'],
      ['Flicker', 'First the old version, then a jump to the new one.'],
      ['Bucket', 'The place of a person between 0 and 9,999, calculated from an id.'],
      ['Hash', 'A calculation that makes a number from a text. Similar texts give very different numbers.'],
      ['Rollout', 'To raise the share step by step: 1 %, 10 %, 50 %, 100 %.'],
      ['Emergency switch', 'A flag that turns something off when it makes trouble. Also called kill switch.'],
      ['Experiment', 'Two versions at the same time, to compare what people do.'],
      ['Exposure', 'The message "this person has really seen this version".'],
      ['Hydration', 'React takes over the HTML of the server. Both must draw the same.'],
      ['Edge', 'A server of the CDN near the visitor that can run a little code.'],
      ['Cache key', 'What must be equal so that two visitors get the same stored page.']
    ],
    prereqs: [
      ['hydration-mismatch-production', 'why server and browser must draw the same'],
      ['cdn-cache-key', 'who gets which stored page'],
      ['performance-basics', 'LCP and CLS']
    ],
    analogy: {
      title: 'the wristband at the pier',
      paras: [
        'On the whale boat, some guests may go to the new upper deck. The steward does not carry a list of names. There is a **rule**: look at the number on the ticket, do a small sum, and if the result is below ten, the guest gets a blue wristband. The same ticket always gives the same colour, also at the next trip, and with any steward. If more guests may go up next week, the limit is raised to twenty. All who had blue before still have it.',
        'The most important thing is the place: the band is given **at the pier**, before anybody goes on board. An early version did it on the water. Guests sat down below, and ten minutes later somebody came and said: "You belong upstairs." There was pushing on the stairs, and one lost a hat. And if the radio to the office is silent, the steward does not keep the boat waiting. They use yesterday\'s rule, or nobody goes up.'
      ]
    },
    figures: [
      {
        id: 'when', viewBox: '0 0 720 210', title: 'The flicker is a question of time',
        desc: 'Two time lines. Above: the HTML with the list appears at 0.4 seconds, the script starts, flags are fetched, and at 1.1 seconds the plan jumps in. Below: the server decides before it draws, and at 0.4 seconds the plan appears and stays.',
        caption: 'Decide **before** the first picture. No trick in the browser can win back what was shown already.',
        svg: `${T(12, 40, 'in the browser', 'd-bold')}${B(170, 18, 130, 36, 'f-grey', ['waiting for HTML', 'd-small'])}${B(304, 18, 234, 36, 'f-yellow', ['the list of rows', 'd-small'])}${B(542, 18, 166, 36, 'f-green', ['the plan', 'd-small'])}${T(540, 74, 'jump', 'd-bad d-mid')}${T(420, 74, 'script, then flags', S + ' d-mid')}
          ${T(12, 136, 'on the server', 'd-bold')}${B(170, 114, 130, 36, 'f-grey', ['waiting for HTML', 'd-small'])}${B(304, 114, 404, 36, 'f-green', ['the plan', 'd-small'])}${T(300, 178, '0.4 s', S + ' d-mid')}${T(540, 178, '1.1 s', S + ' d-mid')}${T(12, 202, 'The server looks into its own memory. This takes no time that anybody notices.', 'd-dim')}`
      },
      {
        id: 'place', viewBox: '0 0 720 214', title: 'A place instead of a list',
        desc: 'The text seatmap: and the id of the visitor goes into a hash and gives a place from 0 to 9,999. For Ebba it is 640. The limit for ten percent is 1,000, so Ebba is in. When the share is raised to fifty percent, the limit moves to 5,000, and everybody who was in stays in.',
        caption: 'Raising the share only moves the **limit**. Nobody who was in falls out.',
        svg: `${B(12, 16, 210, 44, 'f-grey', ['"seatmap:" + id of Ebba', M])}${A('M224 38 H262')}${B(266, 16, 90, 44, 'f-blue', ['hash', 'd-bold'])}${A('M358 38 H396')}${B(400, 16, 100, 44, 'f-green', ['640', 'd-mono d-bold'])}${T(516, 43, 'always the same', 'd-dim')}
          ${B(12, 104, 696, 36, 'f-none d-line')}${B(12, 104, 70, 36, 'f-green', ['10 %', 'd-small'])}${`<rect class="f-blue" x="84" y="104" width="276" height="36" rx="8"/>`}${T(222, 127, 'later 50 %', 'd-small d-mid')}${A('M57 186 V144', '-good')}${T(57, 204, 'Ebba, 640', 'd-good d-mid d-small')}${T(12, 96, '0', S)}${T(708, 96, '9,999', S + ' d-end')}${T(530, 127, 'the safe value', S + ' d-mid')}`
      },
      {
        id: 'same', viewBox: '0 0 720 212', title: 'Always the same ten percent',
        desc: 'Four flags with ten percent each, measured with 100,000 ids. If only the id goes into the hash, all four flags hit the same 9,989 people, who get four new things at once. If the name of the flag goes in as well, only 7 people have all four.',
        caption: 'Without the **name of the flag**, the same people test everything, and no result can be trusted.',
        svg: `${[['hash of the id only', [0, 0, 0, 0], '9,989 people have all four', 'd-bad', 'f-red'], ['hash of flag and id', [0, 3, 6, 1.5], '7 people have all four', 'd-good', 'f-green']].map(([t, off, r, c, f], i) => `${T(12, 26 + i * 104, t, 'd-bold')}${T(708, 26 + i * 104, r, c + ' d-end')}${off.map((o, k) => `${L(`M12 ${44 + k * 14 + i * 104} H708`)}${B(12 + o * 90, 38 + k * 14 + i * 104, 70, 11, f)}`).join('')}`).join('')}`
      },
      {
        id: 'cdn', viewBox: '0 0 720 222', title: 'One stored page for each value',
        desc: 'Three keys for the cache. By address only: the first visitor decides what all others see. By the cookie of the visitor: every visitor has a page of their own, and nothing is ever found in the cache. By the value of the flags on this page: two pages for one flag, both are found nearly always.',
        caption: 'The id goes into the decision, the **value** goes into the key.',
        svg: `${[['address', '/tickets', '1 page', 'all get what the first one got', 'f-red'], ['with the person', '/tickets + id 8f2…', '50,000 pages', 'right, but never in the cache', 'f-yellow'], ['with the value', '/tickets?seatmap=true', '2 pages', 'right, and nearly always there', 'f-green']].map(([a, k, n, r, f], i) => `${T(12, 40 + i * 68, a, 'd-bold')}${B(160, 16 + i * 68, 200, 40, 'f-grey', [k, M])}${B(372, 16 + i * 68, 108, 40, f, [n, 'd-small'])}${T(492, 41 + i * 68, r, 'd-small')}`).join('')}${T(12, 216, 'A page with 10 flags would have 1,024 values. So only flags that change this page go into its key.', 'd-dim')}`
      },
      {
        id: 'life', viewBox: '0 0 720 190', title: 'Each flag has an end',
        desc: 'The way of a flag: written with a safe value and an owner, on for colleagues, 1 percent, 10 percent, 50 percent, 100 percent, and then the old branch and the flag are deleted. An arrow leads back from each step to 0 percent.',
        caption: 'The last step is the one that is forgotten. **Delete** the old branch, and then the flag.',
        svg: `${['written', 'colleagues', '1 %', '10 %', '50 %', '100 %', 'deleted'].map((t, i) => `${B(8 + i * 102, 40, 88, 44, i === 6 ? 'f-green' : i === 0 ? 'f-grey' : 'f-blue', [t, 'd-small'])}${i < 6 ? A(`M${98 + i * 102} 62 H${107 + i * 102}`) : ''}`).join('')}${A('M560 88 V126 H52 V88', '-bad')}${T(306, 118, 'trouble? back to 0 %, in seconds', 'd-bad d-mid')}${T(8, 24, 'safe value, owner, end', S)}${T(708, 24, 'with the old branch', S + ' d-end')}${T(12, 170, 'After each step: look at errors, speed and bookings before the next one.', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'trip', viewBox: '0 0 720 168', title: 'One flag, one bad afternoon',
      desc: 'Seven frames with the flag service, the server, the HTML and what Ebba sees. The server starts and knows only safe values, the rules arrive, Ebba opens the page and gets the plan in the first HTML, the flag service goes down and the last rules stay, a new server starts without rules and uses safe values, the plan makes trouble and is switched off, and the next page shows the list.',
      svg: `<g class="step-frame" data-caption="Step 1: a server starts. It has not heard from the flag service yet. It knows the safe values from the code.">${fr('a server starts', 'has an answer', ['no rules yet', 'safe values'], '', '', 'If somebody comes now, they get the list, as always.')}</g>
        <g class="step-frame" data-caption="Step 2: the rules arrive: seatmap is on for 10 percent. The server fetches them again every 30 seconds, whether somebody visits or not.">${fr('the rules arrive', 'seatmap: 10 %', ['seatmap: 10 %', 'in memory'], '', '', 'No visitor was waiting for this.')}</g>
        <g class="step-frame" data-caption="Step 3: Ebba opens the page. The server calculates the place, 640, and draws the plan. The value travels with the HTML.">${fr('Ebba opens the page', 'seatmap: 10 %', ['place 640', 'below 1,000: true'], 'seatmap: true', 'the plan', 'The first picture is the right one, and React draws the same.')}</g>
        <g class="step-frame" data-caption="Step 4: the flag service is down. The server keeps the last rules and writes a line into the log.">${fr('the flag service is down', 'no answer', ['seatmap: 10 %', '4 minutes old'], 'seatmap: true', 'the plan', 'Old rules are better than none. Nobody notices anything.', 'f-red')}</g>
        <g class="step-frame" data-caption="Step 5: in this moment, a second server starts and has never had any rules. It uses the safe values. Ebba, who reloads and lands here, sees the list.">${fr('a second server starts', 'no answer', ['no rules', 'safe values'], 'seatmap: false', 'the list', 'Not perfect, but everything works. A stored copy of the rules would help.', 'f-red', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 6: the service is back. But the plan sells the same seat twice. Somebody presses the switch: seatmap off.">${fr('trouble with the plan', 'seatmap: off', ['seatmap: off', 'after 30 s at most'], '', '', 'One press, and no release at five in the afternoon.', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 7: the next page that anybody opens has the list. The switch did not need anything from the browser.">${fr('the next page', 'seatmap: off', ['seatmap: off', 'safe value'], 'seatmap: false', 'the list', 'The version that has always worked.')}</g>`
    }],
    bigPicture: [
      'Most answers begin in the browser: a hook, a request to a flag service, a spinner until it answers. This is where the flicker comes from. The page has drawn something already, or it must wait. Both are bad, and both are avoidable.',
      { figure: 'when' },
      'The better question is: who knows the visitor **before** the first picture? The server, or the edge of the CDN. It has the cookie, and it has the rules in its memory. So it decides, draws the right version, and sends the values along. The browser only reads.',
      'So the "client-side" part is small. The rest of the design is about five questions: who gets it, what if nothing answers, what does the cache store, what do we count, and when does the flag go away?'
    ],
    stepsIntro: [
      'We follow the flag `seatmap`, which shows the plan of the deck instead of the list of rows, and an experiment with two headlines.'
    ],
    steps: [
      {
        title: 'give a person a place',
        body: [
          { figure: 'place' },
          'A share of 10 percent needs an answer to "Is this visitor one of them?", quickly and always the same. A list would have to be stored and asked. Instead we **calculate**: a hash makes a number from 0 to 9,999 out of the id, and we compare it with the limit.',
          { figure: 'same' },
          'Two mistakes are common. The first: leaving out the name of the flag. Then all flags hit the same people. The second: a sum that is too simple. We tried the sum of the letters with 100,000 ids. "10 percent" were 29.6 for one flag and 0.0 for another one. A real hash gave 9.9 to 10.0.',
          'For an experiment with two texts, use a **second** hash for the text. Then growing the experiment from 20 to 100 percent does not change the text for anybody who had one.',
          'The id must exist before the first page is drawn. For somebody who is signed in, it is the number of the account. For all others, the server makes one, puts it into a cookie, and uses it for this same answer. And think of the moment when somebody signs in: the id changes, and with it perhaps the version. For an experiment, keep the first one.'
        ]
      },
      {
        title: 'write the safe value into the code',
        body: [
          'All flags stand in one file, each with a safe value, an owner and an end. The safe value is not always `false`. For an emergency switch such as `payment`, the safe value is `true`: if nobody answers, people can still pay. Ask for each flag: **what should happen when we know nothing?**',
          'It is the same version that all people see when the flag is off. So it is tested every day, by everybody. Do not invent a third version for the emergency.',
          'The file also protects against typing mistakes. `useFlag("seatmpa")` throws an error in development. Without the file, it would simply be `false`, for weeks.'
        ]
      },
      {
        title: 'never let anybody wait',
        body: [
          { stepper: 'trip' },
          'The server fetches the **rules** every 30 seconds, in the background. For a visitor, it only looks into its memory. So the flag service can be slow or down, and no page is late.',
          'If a new answer does not come, the last rules stay. If there have never been any, the safe values count. You can close this gap by storing the last good rules on the disk, or by packing a copy into each release.',
          'What the browser gets are only the **values** for this person: `{ seatmap: true }`. The rules stay on the server. They tell too much: names of colleagues, plans for next month, and "20 percent of all people in Norway".'
        ]
      },
      {
        title: 'let both sides draw the same',
        body: [
          'The values go into the HTML, as a small piece of JSON. React reads them there before it takes over, and draws the same as the server. No jump, no warning.',
          'Reading `localStorage` while drawing breaks this. The server does not know this store, so it draws the list, and the browser draws the plan. React finds the difference, throws the HTML of the server away and draws again. We saw exactly this in the test: one error, and a second drawing.',
          'If your pages are plain files without a server, you have three honest ways. Let the edge choose between two files. Or draw a quiet box of the right size until the value is known, for a small part of the page. Or decide only for things that nobody sees at the start. What you should not do is hide the whole page until the flags are there. Some tools for experiments do this, and with a slow network it is a white page for seconds.'
        ]
      },
      {
        title: 'tell the CDN what differs',
        body: [
          { figure: 'cdn' },
          'If the CDN stores the page by its address only, the first visitor decides for all. If the plan was drawn for Ebba, everybody gets the plan. This error is hard to see, because it looks right for each single person.',
          'With `Vary: Cookie`, each visitor has a page of their own, and the cache is useless. So the edge does the sum: it reads the cookie, calculates the place, and asks its cache for `/tickets` **with seatmap=true**. There are two stored pages, and both are used by thousands.',
          'Each further flag on the same page doubles the number. So the key holds only flags that change **this** page, and an experiment that is over is removed from it.'
        ]
      },
      {
        title: 'count what was seen',
        body: [
          'In an experiment you compare two groups. Who belongs to them? Not everybody who got the value. The headline stands far below on the page, and most people never come so far. If you count them, the difference between the two texts drowns.',
          'So the component sends "seen" when it is **drawn**, once for each page. For things further down, wait until they are on the screen. Do not send it when the values are calculated on the server.',
          'Before you look at the result, look at the size of the groups. Half and half was the plan. If you see 5,000 and 5,300, something is wrong: with an honest coin this happens in about 3 of 1,000 cases. Often one version is slower, and people leave before "seen" is sent. Then the result is worth nothing, however nice it looks.'
        ]
      },
      {
        title: 'keep it steady, and take it away',
        body: [
          'While Ebba is choosing a seat, the page must not change its form, even if somebody turns the flag at this moment. The values stay for this page load. The next page may be different. The only exception is an emergency switch, and even then the page should say what has happened and keep what was chosen.',
          'A flag is **no lock**. Everybody can change values in the browser. If the new plan is only for members, the server must check it when a seat is booked.',
          { figure: 'life' },
          'And every flag doubles the number of ways through your program. Ten flags are 1,024 programs, and you test three of them. So a flag that is at 100 percent for two weeks is deleted, together with the old branch. The end date in the file helps: a small test turns red when it has passed. Emergency switches may stay. They have the word "stays" there, and somebody tries them twice a year.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Four kinds of switches' },
      { table: { title: 'They look the same in the code and live very differently', head: ['Kind', 'Who gets it', 'Safe value', 'Lives'], rows: [['rollout', '1 %, 10 %, 100 %', 'the old version', 'weeks'], ['experiment', 'half and half', 'the version of today', 'until the result'], ['emergency switch', 'everybody', 'on: people can go on', 'for ever, and tested'], ['permission, such as "members"', 'by account', 'no', 'not a flag: it belongs into the rights']] } },
      'For the service behind it, take a ready one or a table in your database with a small page for editing. **OpenFeature** is a common interface for such services, so you can change the service without changing your components. All the questions in this guide stay yours.'
    ],
    staffIntro: 'A senior answer adds four things: who may turn a switch, flags that need each other, the dark start, and the cost.',
    staffPoints: [
      { title: 'A switch is a release', body: [
        'Turning a flag changes the page for thousands of people in 30 seconds, without a review and without tests. So it needs its own small rules: who may do it, a second pair of eyes for more than 10 percent, a log with name, time and reason. And a mark in the charts at this moment. "Errors since 14:10, flag turned at 14:09" is found in a minute. Without the mark, people search in the releases of the day.'
      ] },
      { title: 'Flags that need each other', body: [
        '`seatmap` needs the new answer of the backend, which hides behind another flag. If they are turned in the wrong order, the plan is empty. Avoid it where you can: let the new backend answer to both, and release it first, without a flag. Where you cannot, let the **server** decide both together and send one value. Never write `if (a && !b)` in ten components.'
      ] },
      { title: 'Start in the dark', body: [
        'The most dangerous part of the plan is not the drawing but the load on the new service. So turn on a flag that asks the new service for 10 percent of all visitors and shows **nothing**. You see its speed and its errors, and you can compare its answers with the old ones. When this is quiet, showing it is the small step.',
        { callout: { kind: 'staff', paras: ['In an interview this is a strong sentence: "I separate releasing, running and showing. These are three switches, and I turn them on three days."'] } }
      ] },
      { title: 'What does a flag cost in the browser?', body: [
        'Both versions are in the program, although each person needs one. If the plan is large, load it with `import()` only when the flag is on. The server knows the value, so it can write a `preload` into the HTML, and there is no second wait. Look also at the script of the flag service: some are larger than the feature. With values from the server, the browser needs none.'
      ] }
    ],
    walks: [
      { label: 'bucket.js: a place for each person', lang: 'js',
        code: `// bucket.js: the same person always gets the same place, without a list
export function place(text) {                              // a number from 0 to 9999
  let hash = 2166136261;                                   // FNV-1a
  for (const byte of new TextEncoder().encode(text)) hash = Math.imul(hash ^ byte, 16777619);
  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);      // mix once more: near texts, far places
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return ((hash ^ (hash >>> 16)) >>> 0) % 10_000;
}

// rule: { on, always: [ids], share: 0 to 1, variants: ['a', 'b'] }
export function decide(name, rule, id, fallback) {
  if (!rule || typeof rule.on !== 'boolean') return fallback;               // unknown or broken: the safe answer
  if (!rule.on) return fallback;                                            // switched off for everybody
  const chosen = rule.always?.includes(id) || place(\`\${name}:\${id}\`) < (rule.share ?? 1) * 10_000;
  if (!chosen) return fallback;
  return rule.variants ? rule.variants[place(\`\${name}:variant:\${id}\`) % rule.variants.length] : true;
}`,
        notes: [
          'FNV-1a is short and good enough for this. It is not made for secrets. The lines after the loop mix once more, so that ids that differ only at the end land far apart.',
          'If the calculation also runs somewhere else, at the edge or in another language, both must give the same. Keep ten examples with their results as a test for all sides.'
        ] },
      { label: 'list.js: every flag, with owner and end', lang: 'js',
        code: `// list.js: all flags of the app, in the code, each with a safe value, an owner and an end
export const FLAGS = {
  seatmap: { safe: false, owner: 'booking', until: '2027-03-01' },          // the new plan of the deck
  headline: { safe: 'plain', owner: 'marketing', until: '2027-02-01' },     // an experiment with two texts
  payment: { safe: true, owner: 'booking', until: 'stays' },                // the emergency switch
};`,
        notes: ['A test can read this file and fail when a date has passed. With TypeScript, the names and the kinds of values come from here as well.'] },
      { label: 'rules.js: no visitor waits', lang: 'js',
        code: `// rules.js: on the server. No visitor ever waits for the flag service
import { decide } from './bucket.js';
import { FLAGS } from './list.js';

export function createRules(load, { every = 30_000, log = () => {} } = {}) {
  let rules = {};                                          // before the first answer: only safe values
  async function refresh() {
    try { rules = await load(AbortSignal.timeout(2000)); }
    catch (error) { log('flags: keeping the last rules', error.message); }
  }
  const ready = refresh(), timer = setInterval(refresh, every);
  timer.unref?.();
  return {
    ready, stop: () => clearInterval(timer),
    all(id) {                                              // values only, never the rules
      return Object.fromEntries(Object.entries(FLAGS).map(([name, { safe }]) => [name, decide(name, rules[name], id, safe)]));
    },
  };
}`,
        notes: [
          'If the service answers with a flag that the code does not know, it is not sent on. In the test this is `secret`.',
          'In a function that lives only for one request, there is no timer. Then store the rules in a cache next to it, with an age.'
        ] },
      { label: 'flags.jsx: in the page', lang: 'jsx',
        code: `// flags.jsx: in the page. The values came with the HTML and stay for this visit
import { createContext, use, useEffect, useState } from 'react';
import { FLAGS } from './list.js';

const Flags = createContext(null);
export function FlagProvider({ values, onSeen, children }) {
  const [seen] = useState(() => new Set());                // one message for each flag and page load
  return <Flags value={{ values, onSeen, seen }}>{children}</Flags>;
}

export function useFlag(name) {
  if (!(name in FLAGS)) throw new Error(\`Unknown flag: \${name}\`);           // a typing mistake, found at once
  const { values, onSeen, seen } = use(Flags), value = values[name] ?? FLAGS[name].safe;
  useEffect(() => {                                        // only what is really on the screen
    if (seen.has(name)) return;
    seen.add(name);
    onSeen?.({ flag: name, value });
  }, [name, value, onSeen, seen]);
  return value;
}`,
        notes: [
          'The set of seen flags belongs to the provider. In React\'s strict mode, effects run twice in development, and still only one message goes out.',
          '`useEffect` runs after drawing, so "seen" here means "drawn". For a part far below, use an `IntersectionObserver`.'
        ] },
      { label: 'page.js: cookie, key and inline values', lang: 'js',
        code: `// page.js: one visitor, one HTML, and a cache that knows the difference
import { randomUUID } from 'node:crypto';
import { place } from './bucket.js';

export function visitor(cookies) {                         // before anything is drawn
  if (/^[\\w-]{8,64}$/.test(cookies.visitor ?? '')) return { id: cookies.visitor };
  const id = randomUUID();
  return { id, setCookie: \`visitor=\${id}; Path=/; Max-Age=15552000; Secure; HttpOnly; SameSite=Lax\` };
}
// At the edge: the key holds the values that change THIS page, never the id of the person
export const cacheKey = (path, values, used) => \`\${path}?\${used.map(name => \`\${name}=\${values[name]}\`).join('&')}\`;

// Inside of a script tag, "<" must not appear
export const inline = values => \`<script type="application/json" id="flags">\${JSON.stringify(values).replaceAll('<', '\\\\u003c')}</script>\`;
export { place };`,
        notes: [
          'The cookie lasts for 180 days here. For an id that recognises people, many countries want a consent. Ask your legal colleagues, and have an answer for "no": then the place is calculated from an id that lives only for this visit.',
          'Values that anybody can edit in a flag service end up in your HTML. That is why `<` is written as `\\u003c`.'
        ] },
      { label: 'spread.mjs: who is in the first ten percent?', lang: 'js',
        code: `// spread.mjs: who is in the first ten percent?
import { place } from './bucket.js';
const people = Array.from({ length: 100_000 }, (_, i) => \`visitor-\${i}\`), flags = ['seatmap', 'search', 'gifts', 'dark'];
const sum = text => [...text].reduce((total, letter) => total + letter.charCodeAt(0), 0) % 100;
const ways = {
  'sum of the letters': (flag, id) => sum(\`\${flag}:\${id}\`) < 10,
  'hash of the person only': (flag, id) => place(id) < 1000,
  'hash of flag and person': (flag, id) => place(\`\${flag}:\${id}\`) < 1000,
};
for (const [name, inside] of Object.entries(ways)) {
  const share = flags.map(flag => \`\${(people.filter(id => inside(flag, id)).length / 1000).toFixed(1)} %\`);
  const all = people.filter(id => flags.every(flag => inside(flag, id))).length;
  console.log(\`\${name}: \${share.join(', ')}; in all four: \${all} of 100,000\`);
}`,
        notes: ['It printed `sum of the letters: 29.6 %, 0.0 %, 8.2 %, 1.4 %; in all four: 0 of 100,000`, then `hash of the person only: 10.0 %, 10.0 %, 10.0 %, 10.0 %; in all four: 9989 of 100,000`, and `hash of flag and person: 9.9 %, 10.0 %, 10.0 %, 9.9 %; in all four: 7 of 100,000`.'] },
      { label: 'flags.test.jsx: shares, failures, hydration', lang: 'jsx',
        code: `// flags.test.jsx
import { act, render, screen } from '@testing-library/react';
import { StrictMode, useEffect, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { describe, expect, test, vi } from 'vitest';
import { decide, place } from './bucket.js';
import { FlagProvider, useFlag } from './flags.jsx';
import { cacheKey, inline, visitor } from './page.js';
import { createRules } from './rules.js';

const people = Array.from({ length: 20_000 }, (_, i) => \`v-\${i}\`);

describe('who gets what', () => {
  test('always the same answer, and more people without losing the first ones', () => {
    const inside = share => new Set(people.filter(id => decide('seatmap', { on: true, share }, id, false)));
    const [ten, fifty] = [inside(0.1), inside(0.5)];
    expect(ten.size / people.length).toBeCloseTo(0.1, 1);
    expect([...ten].every(id => fifty.has(id))).toBe(true);
  });

  test('two texts, half and half, also when the share grows', () => {
    const rule = share => ({ on: true, share, variants: ['stars', 'moon'] });
    const small = people.map(id => decide('headline', rule(0.2), id, 'plain'));
    const large = people.map(id => decide('headline', rule(1), id, 'plain'));
    const stars = large.filter(value => value === 'stars').length;
    expect(Math.abs(stars / people.length - 0.5)).toBeLessThan(0.02);
    expect(small.every((value, i) => value === 'plain' || value === large[i])).toBe(true);
  });

  test('unknown, broken or switched off: the safe value', () => {
    for (const rule of [undefined, {}, { on: 'yes' }, { on: false, always: ['v-1'] }]) expect(decide('seatmap', rule, 'v-1', false)).toBe(false);
    expect(decide('seatmap', { on: true, share: 0, always: ['v-1'] }, 'v-1', false)).toBe(true);
  });
});

test('the flag service is down: safe values first, and later the last good rules', async () => {
  vi.useFakeTimers();
  const answers = [new Error('down'), { seatmap: { on: true, share: 1 }, secret: { on: true } }, new Error('down')], log = vi.fn();
  const rules = createRules(async () => { const next = answers.shift(); if (next instanceof Error) throw next; return next; }, { log });
  await rules.ready;
  expect(rules.all('v-1')).toEqual({ seatmap: false, headline: 'plain', payment: true });
  await vi.advanceTimersByTimeAsync(30_000);
  expect(rules.all('v-1')).toEqual({ seatmap: true, headline: 'plain', payment: true });      // "secret" is not told
  await vi.advanceTimersByTimeAsync(30_000);
  expect([rules.all('v-1').seatmap, log.mock.calls.length]).toEqual([true, 2]);
  rules.stop(); vi.useRealTimers();
});

const Plan = () => <p>{useFlag('seatmap') ? 'the deck from above' : 'a list of rows'}</p>;

describe('in the page', () => {
  async function hydrate(server, client) {
    const box = document.createElement('div'), problems = [], shown = [];
    box.innerHTML = renderToString(server); shown.push(box.textContent);
    new MutationObserver(() => shown.push(box.textContent)).observe(box, { childList: true, subtree: true, characterData: true });
    await act(async () => { hydrateRoot(box, client, { onRecoverableError: error => problems.push(error.message) }); });
    await act(() => new Promise(done => setTimeout(done, 30)));
    return { shown: [...new Set(shown)], problems: problems.length };
  }

  test('values from the HTML: one picture, no jump', async () => {
    const app = <FlagProvider values={{ seatmap: true }}><Plan /></FlagProvider>;
    expect(await hydrate(app, app)).toEqual({ shown: ['the deck from above'], problems: 0 });
  });

  test('fetched in the browser: first the old one, then a jump', async () => {
    function Late() {
      const [on, setOn] = useState(false);
      useEffect(() => { const timer = setTimeout(() => setOn(true), 10); return () => clearTimeout(timer); }, []);
      return <p>{on ? 'the deck from above' : 'a list of rows'}</p>;
    }
    expect((await hydrate(<Late />, <Late />)).shown).toEqual(['a list of rows', 'the deck from above']);
  });

  test('read from localStorage while drawing: React throws the HTML of the server away', async () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Stored = ({ on }) => <p>{on ? 'the deck from above' : 'a list of rows'}</p>;
    expect((await hydrate(<Stored on={false} />, <Stored on />)).problems).toBe(1);
    quiet.mockRestore();
  });

  test('counts only what was on the screen, and once', () => {
    const onSeen = vi.fn(), Unused = () => null;
    render(<StrictMode><FlagProvider values={{ seatmap: true, headline: 'moon' }} onSeen={onSeen}><Plan /><Plan /><Unused /></FlagProvider></StrictMode>);
    expect(screen.getAllByText('the deck from above')).toHaveLength(2);
    expect(onSeen.mock.calls).toEqual([[{ flag: 'seatmap', value: true }]]);
  });
});

test('one HTML for each value, not for each person', () => {
  const values = people.slice(0, 1000).map(id => ({ seatmap: decide('seatmap', { on: true, share: 0.5 }, id, false), headline: decide('headline', { on: true, variants: ['stars', 'moon'] }, id, 'plain') }));
  expect(new Set(values.map(value => cacheKey('/tickets', value, ['seatmap']))).size).toBe(2);
  expect(new Set(values.map(value => cacheKey('/', value, ['seatmap', 'headline']))).size).toBe(4);
});

test('the visitor keeps the number, and nothing breaks out of the script tag', () => {
  const first = visitor({});
  expect(first.setCookie).toContain(\`visitor=\${first.id}\`);
  expect(visitor({ visitor: first.id })).toEqual({ id: first.id });
  expect(visitor({ visitor: '<b>' }).setCookie).toBeDefined();
  expect(inline({ headline: '</script><script>alert(1)' })).not.toContain('</script><script>');
  expect(place('seatmap:v-1')).toBe(place('seatmap:v-1'));
});`,
        notes: [
          'These 10 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0. The jump and the clean start are both seen as a list of texts that were on the page.',
          'A real CDN, a real edge function and the shift that people feel (CLS) were not measured here.'
        ] }
    ],
    demos: [
      {
        title: 'Who gets the plan?',
        intro: 'Each square is one visitor, 200 of them. Raise the share, and look at who stays. Then leave the name of the flag out.',
        markup: `<div class="demo-controls"><label>Share, % <input type="range" class="ff-share" min="0" max="100" value="10"></label><label>Flag <select class="ff-flag"><option>seatmap</option><option>search</option><option>gifts</option></select></label><label class="ff-check"><input type="checkbox" class="ff-name" checked> the name of the flag goes into the hash</label></div>
          <div class="demo-stage"><div class="ff-grid" role="img" aria-label="200 visitors"></div></div><p class="demo-readout ff-read" aria-live="polite"></p>`,
        css: '.ff-check{flex-direction:row!important;align-items:center;gap:6px!important}.ff-grid{display:grid;grid-template-columns:repeat(25,1fr);gap:4px;max-width:560px}.ff-grid span{aspect-ratio:1;border-radius:3px;border:1px solid #64748b}.ff-grid .ff-in{background:#4ade80;border-color:#4ade80}.ff-grid .ff-first{outline:2px solid #fbbf24;outline-offset:1px}:root[data-theme="light"] .ff-grid .ff-in{background:#15803d;border-color:#15803d}:root[data-theme="light"] .ff-grid .ff-first{outline-color:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s), ids = Array.from({ length: 200 }, (_, i) => 'guest-' + i);
          const place = text => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^ (h >>> 16)) >>> 0) % 10000; };
          const text = (flag, id) => $('.ff-name').checked ? flag + ':' + id : id;
          function draw() {
            const share = +$('.ff-share').value, flag = $('.ff-flag').value, inside = (f, id) => place(text(f, id)) < share * 100;
            G.put($('.ff-grid'), ids.map(id => G.el('span', { class: (inside(flag, id) ? 'ff-in' : '') + (place(text(flag, id)) < 1000 ? ' ff-first' : '') })));
            const n = ids.filter(id => inside(flag, id)).length, all = ids.filter(id => ['seatmap', 'search', 'gifts'].every(f => inside(f, id))).length;
            G.put($('.ff-read'), n + ' of 200 have "' + flag + '" (' + (n / 2) + ' %). The framed ones were in at 10 %. All three flags at this share: ' + all + (all === 1 ? ' visitor.' : ' visitors.'));
          }
          ['.ff-share', '.ff-flag', '.ff-name'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'With 200 visitors, 10 percent are rarely exactly 20. Raise the share: the framed squares always stay green. Without the name in the hash, change the flag: the picture is the same for all three.'
      },
      {
        title: 'Decide here or there',
        intro: 'Open the booking page with a slow or a silent flag service. Try to press "Row 3" as soon as you see it.',
        markup: `<div class="demo-controls"><label>Decided <select class="fw-where"><option value="browser">in the browser</option><option value="hide">in the browser, page hidden until then</option><option value="server">on the server</option></select></label><label>Flag service <select class="fw-svc"><option value="700">0.7 s</option><option value="2500">2.5 s</option><option value="down">down</option></select></label><button type="button" class="fw-open">Open the page</button></div>
          <div class="demo-stage"><div class="fw-page"></div></div><p class="demo-readout fw-read" aria-live="polite"></p>`,
        css: '.fw-page{border:2px solid #8791a7;border-radius:12px;min-height:230px;padding:14px;box-sizing:border-box;max-width:420px}.fw-page h4{margin:0 0 10px}.fw-rows{display:grid;gap:8px;justify-items:start}.fw-deck{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:14px;border:2px solid #818cf8;border-radius:80px 80px 12px 12px}.fw-white{opacity:.6}',
        js(root, G) {
          const $ = s => root.querySelector(s); let timers = [], t0 = 0;
          const say = t => G.put($('.fw-read'), t), press = what => () => say('You have booked ' + what + ', ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s after opening.');
          const list = () => G.put($('.fw-page'), G.el('h4', {}, 'Choose a seat'), G.el('div', { class: 'fw-rows' }, [1, 2, 3, 4].map(n => G.el('button', { type: 'button', onclick: press('row ' + n) }, 'Row ' + n))));
          const plan = () => G.put($('.fw-page'), G.el('h4', {}, 'Choose a seat'), G.el('div', { class: 'fw-deck' }, ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C1', 'C2', 'C3', 'C4'].map(n => G.el('button', { type: 'button', onclick: press('seat ' + n + (n[0] === 'C' ? ', beside the engine' : '')) }, n))));
          const at = (ms, go) => timers.push(setTimeout(go, ms));
          function open() {
            timers.forEach(clearTimeout); timers = []; t0 = performance.now(); const where = $('.fw-where').value, svc = $('.fw-svc').value, ms = svc === 'down' ? 0 : +svc;
            G.put($('.fw-page'), G.el('p', { class: 'fw-white' }, 'Loading')); say('Waiting for the HTML.');
            if (where === 'server') return at(400, () => { plan(); say(svc === 'down' ? 'The plan at once. The service is down, and the server uses the rules it has.' : 'The plan at once. The service was not asked for this page.'); });
            if (where === 'hide') { at(400, () => say('The HTML is there, but hidden.')); if (svc === 'down') at(3000, () => { list(); say('After 3 s of waiting the page gives up and shows the list.'); }); else at(400 + ms, () => { plan(); say('No jump, but a white page for ' + ((400 + ms) / 1000).toFixed(1) + ' s.'); }); return; }
            at(400, () => { list(); say('The list is there. Is it the right one?'); }); if (svc !== 'down') at(400 + ms, () => { plan(); say('Jump! The plan has taken the place of the list.'); });
          }
          $('.fw-open').addEventListener('click', open); say('Press "Open the page".');
        },
        read: 'In the browser, the button under your finger becomes another one. Hiding the page trades the jump for waiting. On the server, the flag service may even be down.'
      }
    ],
    mistakes: [
      { wrong: 'A hook fetches the flags, and until then I show a spinner.', right: 'Then each visitor waits for a switch. Decide on the server or at the edge, and send the values with the HTML.' },
      { wrong: 'I calculate the place from the id alone.', right: 'Then the same people get every new thing. Put the name of the flag into the hash.' },
      { wrong: 'If the service is down, the page shows an error.', right: 'Use the last rules, and without any the safe value from the code.' },
      { wrong: 'The safe value is always `false`.', right: 'For an emergency switch it is `true`. Ask what should happen when we know nothing.' },
      { wrong: 'I send `Vary: Cookie`, so the CDN is right.', right: 'Right, and empty: each visitor has a page of their own. Put the value into the key.' },
      { wrong: 'I count everybody who got the value.', right: 'Count who has seen it. Otherwise the difference drowns in people who never came so far.' },
      { wrong: 'The flag protects the new prices from other people.', right: 'It hides them. Anybody can change a value in the browser. The server must check.' }
    ],
    say: [
      'The flicker comes from deciding after the first picture. So the server or the edge decides, draws the right version and sends the values with the HTML. The browser only reads, and hydration fits.',
      'A person\'s place is a hash of the flag name and an id from a cookie. The same person always gets the same answer, more people come in without losing the first ones, and different flags hit different people.',
      'The rules are fetched in the background. If the service is down, the last rules stay, and without any the safe value from the code counts. Nobody waits. The CDN stores one page for each value and not for each person.',
      'In an experiment I count what was seen, and first check the size of the groups. A flag is no permission. Each one has an owner and an end, and after 100 percent the old branch is deleted.'
    ],
    follow: [
      ['How do you test a page with flags?', 'Unit tests get the values directly through the provider, so each version has its own test. In the browser tests, a header or an address like `?flags=seatmap:on` sets values, but only outside of production or for colleagues. I run the important journeys with all safe values and with the values of today. Not with all combinations, because nobody can.'],
      ['A product manager wants to change the flag for one person who is on the telephone. Is this possible?', 'Yes, with the list `always` in the rule. The person\'s id must be found first, so the support page should show it. I would give each entry an end, because such lists grow for ever, and after a year nobody knows why these 300 ids are there.'],
      ['How does this work in an app for phones?', 'The app cannot ask a server before the first picture, and it may be offline. So it keeps the last values on the device, uses them at the start, and fetches new ones for the **next** start. The first start ever uses the safe values. And old versions of the app stay in use for years, so a flag must live longer there before it is deleted.'],
      ['Two experiments run on the same page. Is that a problem?', 'Usually not, because the hash with the flag name spreads people independently: each half of the one contains half of the other. It is a problem if they change the same part, such as two teams that both move the button. Then I put them into one group in which each person takes part in one of them only.'],
      ['Could you do all of this with cookies and without a hash?', 'You could draw lots at the first visit and store the value in the cookie. It works for one experiment. But raising the share from 10 to 50 percent does not reach people who already have "no", and for each flag there is one more cookie, sent with every request. With an id and a calculation, the cookie stays the same for all flags.']
    ],
    quiz: [
      ['A visitor has place 1,500 for a flag. The share goes from 10 % to 20 %. What changes?', 'The limit goes from 1,000 to 2,000. The visitor is now in.'],
      ['Place 640, share 10 %. Next week the share is 50 %. Is this visitor still in?', 'Yes. 640 is below both limits.'],
      ['The flag service has been down for an hour, and the server has rules from before. What do visitors see?', 'The same as before. The last rules stay.'],
      ['Why is the safe value of the switch `payment` true?', 'If we know nothing, people should still be able to pay. The switch exists to turn payment off in an emergency.'],
      ['A page depends on three flags with two values each. How many stored pages does the CDN need at most?', 'Eight: 2 times 2 times 2.'],
      ['The server draws with `false`, the browser reads `true` from `localStorage`. What does React do?', 'It finds the difference, throws away the HTML of the server for this part, and draws again.'],
      ['In an experiment half and half, the groups have 5,000 and 5,300 people. Do you look at the result?', 'Not yet. Such a difference is very unlikely by chance. First find out why one group is smaller.']
    ],
    takeaways: [
      'Decide before the first picture: on the server or at the edge.',
      'A hash of flag name and id gives a steady place.',
      'Each flag has a safe value in the code.',
      'Rules in the background, last ones kept. Nobody waits.',
      'Send values to the browser, never the rules.',
      'The CDN stores one page for each value.',
      'Count what was seen, and check the groups first.',
      'Owner, end date, and delete the old branch.'
    ],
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
      good: [
        'Decide before the first pixel: server/edge evaluates, HTML carries the VALUES (not the rules), React hydrates with the same. Place = hash(flag name + id from a cookie) % 10,000 < share: steady, growing, independent between flags.',
        'Rules refreshed in the background, last good ones kept, safe value in code (emergency switch: true). CDN key = values that change this page. Exposure when rendered, check group sizes first, flag is not permission, owner + end date.'
      ],
      code: { lang: 'js', tags: ['architecture', 'performance', 'reliability'], src: "// The same person always has the same place, 0 to 9999\nfunction place(text) {\n  let hash = 2166136261;                               // FNV-1a\n  for (const byte of new TextEncoder().encode(text)) hash = Math.imul(hash ^ byte, 16777619);\n  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);  // mix once more\n  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);\n  return ((hash ^ (hash >>> 16)) >>> 0) % 10_000;\n}\n\n// rule: { on, always: [ids], share: 0..1, variants: [...] }\nfunction decide(name, rule, id, safe) {\n  if (!rule || typeof rule.on !== 'boolean' || !rule.on) return safe;\n  const chosen = rule.always?.includes(id) || place(`${name}:${id}`) < (rule.share ?? 1) * 10_000;\n  if (!chosen) return safe;\n  return rule.variants ? rule.variants[place(`${name}:variant:${id}`) % rule.variants.length] : true;\n}" }
    }
  });
})();
