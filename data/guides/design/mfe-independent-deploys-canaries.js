(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the share of visitors on 42 as a bar, the plan file on the left, what the judge says on the right.
  const fr = (share, plan, judge, line, c = 'f-blue', k = 'd-dim', v = 42) => `${B(14, 14, 300, 56, 'f-grey', ['plan file', 'd-bold d-small'], [plan, M])}${B(406, 14, 300, 56, c, ['the judge says', 'd-bold d-small'], [judge, R])}<rect class="f-green" x="14" y="92" width="692" height="34" rx="6"/>${share ? `<rect class="f-orange" x="14" y="92" width="${Math.max(10, 6.92 * share)}" height="34" rx="6"/>` : ''}${share < 60 ? T(690, 114, 'version 41', R + ' d-end') : ''}${share ? T(share >= 25 ? 26 : 34 + 6.92 * share, 114, `${share} % on ${v}`, 'd-bold d-small') : ''}${T(360, 156, line, k + ' d-small d-mid')}`;

  registerGuide('mfe-independent-deploys-canaries', {
    schema: 2,
    id: 'mfe-independent-deploys-canaries', track: 'design', order: 34, level: 'Hard',
    title: 'Independent deploys with per-remote canaries and rollback in seconds',
    concepts: ['microfrontends', 'devops', 'reliability', 'architecture'],
    verified: '2026-12-25',
    goal: 'Wrenfield delivers boxes of vegetables. Clementine\'s team builds the part in which people choose their delivery time. On a Tuesday, version 42 of it goes out to everybody. In some browsers, the button "Save" does nothing. Somebody notices it after 40 minutes. Going back takes another 25, because everything has to be built again for that. By the end of this guide you will be able to let a new version of one part loose on a few visitors first, have a small program judge whether it is worse, and go back within seconds, without building anything.',
    question: ['Six teams release their parts of one page independently. How do you make sure that a bad version reaches only a few people, is noticed by itself and is gone again within seconds? And what if two teams are trying out something new at the same moment?'],
    ask: [
      'Why must going back **not** need a new build?',
      '**Who** gets the new version, and do they keep it?',
      'Three errors at 5 %: is this **bad**, or bad luck?',
      'Version 42 has **saved** something. Can 41 read it?'
    ],
    plain: 'A team wants to release something new without risking everything. How do you try it out on a few people, notice early if it is bad, and undo it immediately, for one part of the page and not for all?',
    expects: [
      'That you separate **uploading** from **switching on**.',
      'That each visitor **stays** in their group, and each part has its own dice.',
      'That a **program** decides, by a rule that knows chance.',
      'That you know what cannot be undone: **saved data**.',
      'That an open page is not exchanged under people\'s hands.'
    ],
    words: [
      ['Canary', 'A new version that only a few visitors get at first. Named after the birds that miners took with them as a warning.'],
      ['Uploading', 'Putting the files of a version on the server, under an address of their own. Nobody sees them yet.'],
      ['Switching on', 'Changing a line in the plan file, so that visitors get this version.'],
      ['Plan file', 'A small file: which part, which version, for how many per cent.'],
      ['Share', 'How many per cent of the visitors get the new version.'],
      ['Sticky', 'The same person gets the same version again on the next page.'],
      ['Dice', 'In this guide: a number from 0 to 100, calculated from part, version and visitor. Always the same for the same three.'],
      ['Rollback', 'Going back to the previous version.'],
      ['Judge', 'In this guide: the small program that compares old and new each minute.'],
      ['False alarm', 'A good version is stopped because it had bad luck.'],
      ['Preview', 'Staff look at a version which visitors do not get yet.']
    ],
    prereqs: [['mfe-remote-entry-contracts', 'how a part is found by its version'], ['mfe-concurrent-ab-experiments', 'dealing out groups'], ['mfe-observability-team-attribution', 'errors by part']],
    analogy: {
      title: 'a new recipe in the canteen',
      paras: [
        'A canteen has a new recipe for its soup. It could cook the big pot with it straight away. If it is too salty, 400 people have a bad lunch, and cooking a new one takes an hour.',
        'Instead the old pot stays on the stove, warm. The new soup is in a small pot next to it. Twenty people get a ladle from it, always the same twenty. Somebody counts how many bowls come back half full, from both pots. If it is clearly more from the new one, the ladle goes back into the old pot. This takes two seconds, since the old soup was there all the time. And one more thing: at the same table, please do not try out a new bread as well with exactly the same twenty people. Otherwise nobody knows what they did not like.'
      ]
    },
    figures: [
      {
        id: 'two', viewBox: '0 0 720 196', title: 'Uploading is slow, switching on is fast',
        desc: 'Left: build and test version 42, 25 minutes, then the files lie next to those of 40 and 41 on the server. Right: a small plan file says slots, stable 41, next 42, share 5. Changing it takes seconds, in both directions.',
        caption: 'Both directions, forwards and backwards, are a change to **one line**. The files of 41 were never away.',
        svg: `${B(14, 20, 150, 56, 'f-blue', ['build and test 42', R], ['25 minutes, once', S])}${A('M164 48 H200')}${B(204, 14, 220, 170, 'f-grey', ['on the server, side by side', 'd-bold d-small'], ['/slots/40/', M], ['/slots/41/', M], ['/slots/42/', M], ['kept for weeks', S])}${B(490, 14, 216, 110, 'f-green', ['plan file', 'd-bold d-small'], ['slots', M], ['stable 41', M], ['next 42, share 5', M])}${A('M490 70 H428', '-good')}${T(598, 152, 'to change it: seconds', 'd-good d-small d-mid')}${T(89, 104, 'slow, but nobody', S + ' d-mid')}${T(89, 122, 'is waiting for it', S + ' d-mid')}`
      },
      {
        id: 'dice', viewBox: '0 0 720 214', title: 'Three words go into the dice',
        desc: 'The text slots, 42, visitor v7 becomes the number 3.1: less than 5, so new version. For recipes, 8, v7 the number is 61: old version. For slots, 43, v7 it is 88: next time somebody else is hit. Without the part name all parts hit the same people. Without the version always the same people get everything new.',
        caption: 'The numbers here are made up. What matters: change one word and the number is an entirely different one.',
        svg: `${[['slots : 42 : v7', '3.1', 'below 5: gets the new one', 'f-orange'], ['recipes : 8 : v7', '61', 'another part, another number', 'f-green'], ['slots : 43 : v7', '88', 'next release, other people', 'f-green']].map(([a, b, c, f], i) => `${B(14, 14 + i * 54, 220, 42, 'f-blue', [a, M])}${A(`M234 ${35 + i * 54} H286`)}${B(290, 14 + i * 54, 90, 42, f, [b, 'd-bold'])}${T(400, 40 + i * 54, c, R)}`).join('')}${T(360, 200, 'the number stays; only the limit moves: 1, 5, 25, 50, 100', 'd-good d-small d-mid')}`
      },
      {
        id: 'chance', viewBox: '0 0 720 208', title: 'Two rules, 2,000 simulated releases each',
        desc: 'Bars. Harmless version stopped within an hour: rule twice as many errors 15.8 per cent, rule by chance 0.1 per cent. Version that breaks 30 per cent of all visits: first rule after 5 minutes, second after 1 minute. Three times as many errors: first rule 5 minutes, second 15 minutes.',
        caption: '2,000 visits a minute, 5 % of them on the new version, normally 0.4 % errors. Looked at each minute for an hour. Times are the middle value.',
        svg: `${T(250, 26, 'twice as many errors', 'd-dim d-small')}${T(490, 26, 'more than chance allows', 'd-dim d-small')}${[['harmless: false alarm', '15.8 %', 'f-red', '0.1 %', 'f-green'], ['breaks 30 % of visits', 'after 5 min', 'f-yellow', 'after 1 min', 'f-green'], ['three times the errors', 'after 5 min', 'f-green', 'after 15 min', 'f-yellow']].map(([a, b, bc, c, cc], i) => `${T(14, 66 + i * 54, a, R)}${B(250, 40 + i * 54, 216, 42, bc, [b, 'd-bold d-small'])}${B(490, 40 + i * 54, 216, 42, cc, [c, 'd-bold d-small'])}`).join('')}`
      },
      {
        id: 'blame', viewBox: '0 0 720 196', title: 'Two teams try something new. Recipes is bad.',
        desc: 'Same dice: the quarter with new slots is the same quarter with new recipes, so both look bad: slots is blamed in 96 per cent of the runs. Own dice: among the people with new slots, only a quarter have new recipes, the same as among the others. Slots is blamed in 0 per cent, recipes in 99.',
        caption: '200 runs with 20,000 visits each, both at 25 %. Own dice make two trials at once possible in the first place.',
        svg: `${T(14, 28, 'same dice', 'd-bold d-small')}<rect class="f-green" x="14" y="40" width="330" height="26"/><rect class="f-orange" x="14" y="40" width="83" height="26"/>${T(110, 58, 'new slots', R)}<rect class="f-green" x="14" y="76" width="330" height="26"/><rect class="f-red" x="14" y="76" width="83" height="26"/>${T(110, 94, 'new recipes: same people', R)}${B(14, 120, 330, 60, 'f-red', ['slots blamed: 96 %', 'd-bold d-small'], ['although it is harmless', S])}${T(376, 28, 'own dice', 'd-bold d-small')}<rect class="f-green" x="376" y="40" width="330" height="26"/><rect class="f-orange" x="376" y="40" width="83" height="26"/>${T(472, 58, 'new slots', R)}<rect class="f-green" x="376" y="76" width="330" height="26"/>${[0, 1, 2, 3].map(i => `<rect class="f-red" x="${376 + i * 83}" y="76" width="21" height="26"/>`).join('')}${B(376, 120, 330, 60, 'f-green', ['slots blamed: 0 %', 'd-bold d-small'], ['recipes blamed: 99 %', S])}`
      },
      {
        id: 'undo', viewBox: '0 0 720 172', title: 'What the switch takes back, and what it does not',
        desc: 'Taken back within seconds: which files new pages load. Later: pages that are already open, on their next load. Not at all: what version 42 has saved in the browser and sent to the server.',
        caption: 'Going back is only fast for **code**. For data you have to have thought about it beforehand.',
        svg: `${B(14, 20, 220, 90, 'f-green', ['new pages', 'd-bold d-small'], ['get 41 within seconds', R])}${B(250, 20, 220, 90, 'f-yellow', ['open pages', 'd-bold d-small'], ['keep 42 until they', R], ['are loaded anew', R])}${B(486, 20, 220, 90, 'f-red', ['saved data', 'd-bold d-small'], ['stays as 42', R], ['has written it', R])}${T(124, 140, 'the switch', S + ' d-mid')}${T(360, 140, 'patience, or a notice', S + ' d-mid')}${T(596, 140, '41 must be able to read it', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'ramp', viewBox: '0 0 720 170', title: 'Two releases, one of them bad',
      desc: 'Seven frames with the plan file, the judge and a bar with the share. 1: 42 uploaded, share 0, staff look. 2: 1 per cent. 3: 5 per cent. 4: 31 errors in one minute, share 0. 5: 43 begins with 1 per cent, other people. 6: 25 per cent, all is well. 7: 100 per cent, 43 becomes stable.',
      svg: `<g class="step-frame" data-caption="Step 1: version 42 is uploaded. The share is 0, so no visitor gets it. Clementine opens the real page as a member of staff and wishes for 42.">${fr(0, 'stable 41, next 42, share 0', 'nothing to judge yet', 'uploaded, but not switched on')}</g>
        <g class="step-frame" data-caption="Step 2: one per cent. That is 20 visits a minute. The judge waits for 2,000 visits, so this takes a good hour and a half. A very bad error would be noticed sooner.">${fr(1, 'stable 41, next 42, share 1', 'too early to say', 'slow at the beginning, on purpose')}</g>
        <g class="step-frame" data-caption="Step 3: five per cent. The people from the first per cent are still in it, new ones have been added. Now, in some browsers, the first errors turn up.">${fr(5, 'stable 41, next 42, share 5', 'looks every minute', 'nobody changes sides')}</g>
        <g class="step-frame" data-caption="Step 4: 31 errors in 100 visits, whereas the old version has 8 in 1,900. That is no bad luck. The judge sets the share to 0. Nobody had to be woken up, and nothing was built.">${fr(0, 'stable 41, next 42, share 0', 'more than chance allows', 'back after one minute, 5 % were affected', 'f-red', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: two days later comes 43, with the error corrected. It begins again with one per cent. The dice contain the version, so these are different people than last time.">${fr(1, 'stable 41, next 43, share 1', 'too early to say', '42 is never repaired, there is a 43', 'f-blue', 'd-dim', 43)}</g>
        <g class="step-frame" data-caption="Step 6: 25 per cent. As many errors as in the old version. After 15 minutes and 2,000 visits the judge allows the next step.">${fr(25, 'stable 41, next 43, share 25', 'on to 50 %', 'the errors are the same on both sides', 'f-green', 'd-good', 43)}</g>
        <g class="step-frame" data-caption="Step 7: everybody has 43. A day later it is entered as stable. Version 41 stays on the server for a few more weeks, since nobody knows what else will come.">${fr(100, 'stable 43, next none', 'finished', 'the old files stay warm', 'f-green', 'd-good', 43)}</g>`
    }],
    bigPicture: [
      'In many teams, "releasing" is one step: build, upload, everybody has it. Then going back is the same step again, only in a panic. The trick is to cut this step in two. **Uploading** may take 25 minutes, it does not change anything for anybody. **Switching on** is a line in a small file, and takes seconds. As soon as these are two things, everything else becomes possible.',
      { figure: 'two' },
      'It is only since the switch is a number that it can be turned slowly. And only since it is quick that a program may operate it.'
    ],
    stepsIntro: ['Clementine builds the part "slots", the choice of a delivery time, at Wrenfield. Peregrine looks after what all parts share. The code in this guide has nine tests, and I simulated the numbers with 2,000 visits a minute. It was not tried on a real CDN or with real visitors.'],
    steps: [
      {
        title: 'upload each version next to the others',
        body: [
          'Each version gets an address of its own: `/slots/42/`. What is there once is never changed. The files may be cached for ever, and the old ones stay for some weeks. That costs next to nothing.',
          'It is built **once**. The files that staff look at are the same ones that visitors get later, byte for byte. Whoever builds anew for the live system has tested something else than what they release.',
          'Before uploading, everything runs that a machine can check: tests, the agreement with the shell, the size. This is where time may be spent. Nobody is waiting.'
        ]
      },
      {
        title: 'switch on with a small file',
        body: [
          'The plan file has a few lines per part: `stable`, `next`, `share`, and which versions are still `kept`. The server that puts the page together reads it. It is cached for 10 seconds at most, so a change is everywhere after about 10 seconds.',
          'It is the most important file of the platform. So: each change is logged with name and reason. It is checked before it is taken over: does this version exist, is the share between 0 and 100? And if it cannot be read, the last good one is used and not an empty one.',
          'Before the first visitor, staff look at the real page. They log in and wish for `slots: 42`. That must not work simply by an addition to the address. Otherwise anybody could send others a link to an old version with a known security hole. That is why the wish only counts after a staff login, and only for versions under `kept`.'
        ]
      },
      {
        title: 'roll the dice so that they stay',
        body: [
          { figure: 'dice' },
          'With `Math.random()`, the same person would have a different picture on each page. So the number is calculated from a text. The same text always gives the same number, on each server, without storing anything.',
          'Because only the limit moves, nobody falls out when 5 % turns into 25 %. This is one of the tests: everybody who was in at 5 was still in at 25.',
          'The version belongs in the text. I calculated ten releases with 5 % each. **With** the version, 40 % of the visitors were hit once at least, and nobody by all ten. **Without** it, always the same 5 % got all ten. These people test your errors all year round, and they do not know it.'
        ]
      },
      {
        title: 'let a program judge',
        body: [
          'A person looks after 40 minutes, a program each minute. But by which rule? The popular one is: "stop if the new version has twice as many errors, from 500 visits on".',
          { figure: 'chance' },
          'With few visits, twice as many is nothing special. Two errors are expected, four occur. Of the harmless versions, 16 % were stopped. After the third false alarm somebody switches off the judge. And if everything is broken, this rule stubbornly waits for its 500 visits.',
          'The better question is: "How likely would this be if both were equally good?" The code calculates it exactly, in ten lines. It stops at less than 1 in 10,000. So strict because it looks 60 times an hour, and each look is another chance to be wrong. A heavy error stands out after a single minute.',
          { callout: { kind: 'staff', paras: ['Compare with the old version **now**, not with yesterday. If the payment provider is down, both get errors, and the new version is not to blame. The judge sees this by itself, because it only ever looks at the difference.'] } }
        ]
      },
      {
        title: 'turn up slowly',
        body: [
          { stepper: 'ramp' },
          'The steps are 1, 5, 25, 50 and 100. Before each further one, at least 15 minutes and 2,000 visits on the new version have to pass. With 2,000 visits a minute, this takes 100 minutes for the first step, then 20, 15 and 15: two and a half hours in all. For a small shop, begin with 10 %. With 1 % you would be waiting for days and learn nothing.',
          'Errors are not everything. The part can be without errors and yet useless, because the button is hidden behind a picture. So also count what the part is there for: how many people save a delivery time? It takes longer until one can see this difference. For that there is the stay at 50 %.',
          'On an ordinary day all of this runs by itself. The team gets a message at the end, or as soon as something was stopped.'
        ]
      },
      {
        title: 'make two trials at once possible',
        body: [
          { figure: 'blame' },
          'With six teams, two are always trying something. If both use the same dice, the same people have both new versions, and nobody can say which one was bad. With dice of their own, the bad one is spread equally over both groups of the other team, and drops out of the comparison.',
          'For this, each error message has to carry the complete list of versions on this page: `slots 42, recipes 7, basket 19`. Then somebody can also find out later that only the **combination** of slots 42 and basket 19 breaks something.',
          'Only in the checkout do we do one after the other. There each hour with an unclear cause costs money, and only two teams work there. For all others, waiting for each other would be more expensive.'
        ]
      },
      {
        title: 'be able to go back',
        body: [
          { figure: 'undo' },
          'New pages get 41 after about 10 seconds. A page that is already open keeps its versions. If one exchanged them in the middle, parts of 41 and 42 would be mixed, and that would be a new error. For bad cases the page can ask for the plan again when an error occurs, and offer "Please reload".',
          'Then the data. Version 42 has saved a **second** delivery time. Now 41 reads this. It has to do two things: ignore what it does not know, and not throw it away when it writes. In the test it goes from 42 to 41 and back to 42, and the second time is still there.',
          { callout: { kind: 'warn', paras: ['If a new version cannot be read by the old one, there is no way back. Then do it in two releases: first one that can **read** both forms and still writes the old one. Only when it is everywhere comes the one that writes the new form. The same goes for the server and its database.'] } },
          { table: { title: 'Who does what, on a bad day', head: ['Time', 'What happens'], rows: [
            ['0 min', 'Share goes to 5 %'],
            ['1 min', 'The judge sees 31 errors in 100 visits, share 0'],
            ['1 min 10 s', 'New pages have 41 everywhere'],
            ['2 min', 'Message to Clementine\'s team, with the versions'],
            ['next day', 'Error found, 43 uploaded'],
            ['later', 'A test that would have caught it']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, start with the cut: uploading and switching on are two things. From it follow the quick way back, the slow turning up and the preview. Then comes the point that most leave out: how does the program know that it was not bad luck? Whoever says "with twice as many errors after 500 visits I would have a false alarm in one out of six releases" has obviously thought about it.',
      'And say what your method does not catch. A leak that only shows after a day. An error that affects only a certain holiday. A slow decline that is smaller than chance. For these there are other means, and the versions stay on the server just because of them.'
    ],
    staffIntro: 'A staff-level answer adds four things: who watches the judge, what one does with teams that have few visitors, how one gets people to use it, and when one does without all of it.',
    staffPoints: [
      { title: 'The switch itself must not fail', body: [
        'All parts depend on the plan file now. If somebody writes nonsense into it, everything is broken at once, and in seconds, too. So the file goes through a check of its own, changes only one part at a time, and is itself switched over step by step across the regions. And there is a way by hand, written down and practised, for the day on which the tool that changes it is down.',
        { callout: { kind: 'staff', paras: ['Practise going back once a month, on a normal Tuesday, with a harmless version. The measured time is on the wall. A way back that nobody has used since spring is a hope and not a plan.'] } }
      ] },
      { title: 'Teams with few visitors', body: [
        'The team of the imprint page has 30 visits an hour. No judge in the world can find anything there. Do not force them to take part in the five steps. For them: tests, a preview for staff, half a day at 50 %, and the quick way back. It is better to be honest about this than to show a green tick which rests on eleven visits.'
      ] },
      { title: 'So that teams really use it', body: [
        'The safe way has to be the most convenient one. One command, and the rest happens by itself, with a message at the end. If the canary means clicking four times by hand and looking at a dashboard for two hours, people will go around it on the first stressful day. For urgent corrections there is an official short way with fewer minutes per step. It is logged, but nobody needs to justify themselves.'
      ] },
      { title: 'When a switch in the code is better', body: [
        'A canary is for "is this version broken?". It is not for "should people have this new function?". For that there are feature flags: the code is released everywhere, and the function is switched on separately, for a country or for certain customers. If you hold a version at 25 % for three weeks because marketing is not ready yet, you are using the wrong tool. Meanwhile nobody can release anything else in this part.'
      ] }
    ],
    walks: [
      { label: 'pick.js: who gets which version', lang: 'js',
        code: `// plan: { slots: { stable: '41', next: '42', share: 5, kept: ['40', '41', '42'] }, recipes: {...} }
import { createHash } from 'node:crypto';

// Always the same number from 0 to 100 for the same text.
const place = text => createHash('sha256').update(text).digest().readUInt32BE(0) / 2 ** 32 * 100;

export function pick(plan, visitor, wish = {}) {        // wish: only from a staff login
  const versions = {};
  for (const [part, { stable, next, share, kept }] of Object.entries(plan)) {
    const wanted = Object.hasOwn(wish, part) && kept.includes(wish[part]) ? wish[part] : null;
    const early = next && place(\`\${part}:\${next}:\${visitor}\`) < share;
    versions[part] = wanted ?? (early ? next : stable);
  }
  return versions;                                      // stays with this page until it is loaded anew
}`,
        notes: [
          'It runs once per page on the server. The result is written into the page, and all later chunks of a part come from the same version.',
          '`visitor` is a random number in a cookie. No login and no name is needed.',
          'With share 0, `next` is nobody\'s. With `next: null`, there is no trial.'
        ] },
      { label: 'judge.js: bad or bad luck?', lang: 'js',
        code: `// Is the new version worse, or was it only bad luck?
// Given all errors together: how likely is it that so many fall on the new one by chance?
export function chance(newErrors, newVisits, oldErrors, oldVisits) {
  const all = newErrors + oldErrors, p = newVisits / (newVisits + oldVisits);
  let below = 0, log = all * Math.log(1 - p);          // start: no error on the new one
  for (let k = 0; k < newErrors; k++) {
    below += Math.exp(log);
    log += Math.log((all - k) / (k + 1) * p / (1 - p));
  }
  return Math.max(0, 1 - below);
}

const steps = [1, 5, 25, 50, 100];                                // per cent
const enough = { minutes: 15, visits: 2000 };                     // before each next step

// One look per minute. Changes nothing itself: says what to do, and why.
export function judge({ share, minutes, now, old }) {
  const p = chance(now.errors, now.visits, old.errors, old.visits);
  if (now.errors >= 5 && p < 0.0001) return { share: 0, why: 'more errors than chance allows' };
  if (minutes < enough.minutes || now.visits < enough.visits) return { share, why: 'too early to say' };
  const next = steps.find(s => s > share) ?? 100;
  return { share: next, why: share === 100 ? 'finished' : \`on to \${next} %\` };
}`,
        notes: [
          'The calculation goes over logarithms, so that it also works with thousands of errors. In the tests it agrees with the direct formula.',
          '`now.errors >= 5` prevents three errors on the very first ten visits from stopping everything.',
          'The function changes nothing. So it can be tested, and one can let it run along silently for two weeks before it is allowed to switch.'
        ] },
      { label: 'saved.js: readable in both directions', lang: 'js',
        code: `// The chosen delivery time in localStorage. Version 42 adds a second time.
//   41 writes { slot: 'tue-am' }        42 writes { slot: 'tue-am', second: 'thu-pm' }
const KEY = 'slots.v1';                          // new name only when the meaning changes

export function read(store) {
  try {
    const data = JSON.parse(store.getItem(KEY));
    return typeof data?.slot === 'string' ? data : null;            // unknown extras: fine
  } catch { return null; }                                          // broken: as if nothing were there
}

export function write(store, change) {
  store.setItem(KEY, JSON.stringify({ ...read(store), ...change })); // keep what we do not know
}`,
        notes: [
          'Version 41 has to contain this already. When 42 is out, it is too late.',
          'A second person in a second tab can have 41 while the first has 42. So this happens even without going back.'
        ] },
      { label: 'the plan file and a change to it', lang: 'json',
        code: `{
  "slots":   { "stable": "41", "next": "42", "share": 5, "kept": ["40", "41", "42"] },
  "recipes": { "stable": "7",  "next": null, "share": 0, "kept": ["6", "7"] },
  "basket":  { "stable": "19", "next": "20", "share": 1, "kept": ["18", "19", "20"] },

  "log": [
    { "at": "2026-12-22T10:41:00Z", "part": "slots", "share": "5 to 0",
      "by": "judge", "why": "31 of 100 against 8 of 1900" }
  ]
}`,
        notes: [
          'For real, the log is a list of its own and not in the file that each page needs.',
          'The judge may only change `share`, and only downwards or by one step. It cannot enter a version.'
        ] }
    ],
    demos: [
      {
        title: 'Minute by minute',
        intro: 'Version 42 is at 5 %: 100 of 2,000 visits a minute. The old one has 0.4 % errors. Choose how bad 42 is, and let time pass. Average numbers, without chance.',
        markup: `<div class="demo-controls"><label>Errors in 42 <select class="cn-r"><option value="0.004">0.4 %, the same</option><option value="0.012">1.2 %, three times</option><option value="0.05">5 %</option><option value="0.3" selected>30 %</option></select></label><button type="button" class="demo-btn cn-one">One minute</button><button type="button" class="demo-btn cn-five">Five minutes</button><button type="button" class="demo-btn cn-new">Start again</button></div>
          <div class="demo-stage"><ul class="cn-list"></ul></div><p class="demo-readout cn-read" aria-live="polite"></p>`,
        css: '.cn-list{margin:0;padding-left:20px;font-size:14px;display:grid;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s); let m = 0;
          const chance = (a, n, b, o) => { const all = a + b, p = n / (n + o); let below = 0, log = all * Math.log(1 - p); for (let k = 0; k < a; k++) { below += Math.exp(log); log += Math.log((all - k) / (k + 1) * p / (1 - p)); } return Math.max(0, 1 - below); };
          function show() { const n = m * 100, o = m * 1900, a = Math.round(n * +$('.cn-r').value), b = Math.round(o * 0.004); if (!m) { G.put($('.cn-list'), [G.el('li', {}, 'No visits yet.')]); G.put($('.cn-read'), 'Version 42 has just been switched on.'); return; }
            const p = chance(a, n, b, o), stop = a >= 5 && p < 0.0001, twice = n >= 500 && a / n > 2 * b / o; G.put($('.cn-list'), [`Minute ${m}: ${a} errors in ${n} visits on 42.`, `${b} errors in ${o.toLocaleString('en-GB')} visits on 41.`, `By chance alone: ${p < 0.0001 ? 'less than 1 in 10,000' : p > 0.99 ? 'nearly certain' : `about ${(100 * p).toFixed(p < 0.01 ? 2 : 0)} %`}.`, `The rule "twice as many from 500 visits on" says: ${n < 500 ? 'wait for 500' : twice ? 'stop' : 'fine'}.`].map(t => G.el('li', {}, t)));
            G.put($('.cn-read'), stop ? `The judge sets the share to 0. About ${a} people have seen the error.` : m >= 20 ? 'Twenty minutes and 2,000 visits: on to 25 %.' : 'Too early to say. The judge waits.'); $('.cn-one').disabled = $('.cn-five').disabled = stop || m >= 20; }
          const go = k => () => { m = Math.min(20, m + k); show(); }; const fresh = () => { m = 0; $('.cn-one').disabled = $('.cn-five').disabled = false; show(); };
          $('.cn-one').addEventListener('click', go(1)); $('.cn-five').addEventListener('click', go(5)); $('.cn-new').addEventListener('click', fresh); $('.cn-r').addEventListener('change', fresh); show();
        },
        read: 'With 30 % one minute is enough. With 1.2 % see how long the judge hesitates. In the simulation with real chance it took 15 minutes, as the middle value.'
      },
      {
        title: 'Who is hit?',
        intro: 'A hundred visitors. Move the limit, change the release, and take a word out of the dice.',
        markup: `<div class="demo-controls"><label>Share <input type="range" class="wh-s" min="0" max="100" value="5"></label><label>Release <select class="wh-v"><option>42</option><option>43</option><option>44</option></select></label><label><input type="checkbox" class="wh-in" checked> version in the dice</label></div>
          <div class="demo-stage"><div class="wh-grid" role="img"></div></div><p class="demo-readout wh-read" aria-live="polite"></p>`,
        css: '.wh-grid{display:grid;grid-template-columns:repeat(20,1fr);gap:4px}.wh-dot{height:16px;border-radius:4px;border:1px solid var(--line,#8884)}.wh-dot.wh-new{background:#ea580c}',
        js(root, G) {
          const $ = s => root.querySelector(s), place = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return ((h ^ h >>> 16) >>> 0) / 4294967296 * 100; };
          function show() { const s = +$('.wh-s').value, own = $('.wh-in').checked, hit = v => Array.from({ length: 100 }, (_, i) => place(`slots:${own ? v : ''}:v${i}`) < s), now = hit($('.wh-v').value), n = now.filter(Boolean).length, all = ['42', '43', '44'].map(hit), always = now.filter((_, i) => all.every(a => a[i])).length;
            G.put($('.wh-grid'), now.map(on => G.el('span', { class: 'wh-dot' + (on ? ' wh-new' : '') }))); $('.wh-grid').setAttribute('aria-label', `${n} of 100 visitors get the new version`);
            G.put($('.wh-read'), `${n} of 100 get release ${$('.wh-v').value} at ${s} %. ${always} of them get all three releases early.`); }
          $('.wh-s').addEventListener('input', show); $('.wh-v').addEventListener('change', show); $('.wh-in').addEventListener('change', show); show();
        },
        read: 'Move the slider: dots are added, none goes away. Then untick the box and change the release: always the same people.'
      }
    ],
    mistakes: [
      { wrong: 'Going back means: revert the commit and build again.', right: 'The old files are still there. Change one line in the plan file.' },
      { wrong: '`Math.random() < 0.05` per page.', right: 'Then people jump back and forth. Calculate the number from part, version and visitor.' },
      { wrong: 'The same dice for all parts.', right: 'Two trials then hit the same people, and the harmless one is blamed too.' },
      { wrong: '"Stop at twice as many errors."', right: 'With few visits that is often chance: 16 % false alarms in the simulation.' },
      { wrong: 'Comparing with last week.', right: 'Compare with the old version at the same moment. Then outages elsewhere cancel out.' },
      { wrong: 'Version 42 changes the saved form, and 41 cannot read it.', right: 'Release first what can read both, then what writes the new one.' },
      { wrong: 'A preview via `?slots=39` for everybody.', right: 'Only after a staff login, and only versions that are still kept.' }
    ],
    say: [
      'I separate uploading from switching on. Each version is built once and gets an address of its own that never changes. A small plan file says for each part which version is stable, which is next, and for how many per cent. Going back is one line in this file, and the old files are still there. New pages have it after about ten seconds.',
      'The group comes from a hash of part, version and visitor. So people keep their version, nobody falls out when the share grows, other people are hit next time, and two teams can try something at once without their results getting mixed up.',
      'A program looks each minute and compares with the old version at the same moment. It does not ask "twice as many?" but "could this be chance?", with a strict limit, because it looks so often. Heavy errors stop the release after a minute. Otherwise it goes 1, 5, 25, 50, 100, each with a minimum of time and visits.',
      'What the switch does not bring back is data. So the old version has to be able to read what the new one saves, and to leave alone what it does not know. If that is not possible, I make two releases out of it. And an open page keeps its versions until it is loaded anew.'
    ],
    follow: [
      ['Where does the number of visits come from, and how fast?', 'The page sends a line when a part has started, and one when an error happens in it, each with the versions. They are summed up per minute, version and part. It does not need more: four numbers per minute. What matters is the delay. If your monitoring needs ten minutes to show something, the judge reacts after eleven at the earliest. For the canary, a small way of its own with counters is therefore often worth it, next to the large system for analysis.'],
      ['What if the new version breaks so badly that it does not even send errors?', 'Then the start message is missing. So the server counts too: how many pages were given version 42? If 100 pages went out and only 60 parts report that they have started, whereas it is 97 with the old one, that is the strongest sign of all. The same calculation works for it, with "did not report" in place of "error". That is an important addition, because precisely the worst errors are silent.'],
      ['Why not simply blue-green, two complete environments?', 'This is the same idea for a whole server: two environments, one switch. For static files you do not need any second environment, a second folder is enough. And with six teams, one switch for everything would be the wrong size: if the recipes are bad, the delivery times would have to go back as well. Blue-green still makes sense for the shell or for the server that puts the pages together.'],
      ['How do you handle a visitor with two devices?', 'Without a login, they are two visitors, and may see two versions. For errors this does not matter. If you are logged in, take the customer number for the dice rather than the cookie, so that both devices are the same. But decide on one of the two for each trial. Whoever changes from cookie to customer number in the middle, at the moment of logging in, makes people jump, and in just the place where they are most sensitive.'],
      ['Could one do without the canary if the tests are good enough?', 'For small changes, many teams do so and live well. Tests check what somebody has thought of. The canary finds the rest: the strange browser, the extension, the slow network, the combination with another part. Think about what an hour of a fault costs in this part, and how often there was one in the last year. For the imprint page this comes to nothing. For the delivery times at Wrenfield it was one Tuesday, with 65 minutes, and this made the calculation quite easy.']
    ],
    quiz: [
      ['What are the two halves of a release?', 'Uploading, which is slow and changes nothing, and switching on, which is fast.'],
      ['Which three words go into the dice, and why each?', 'The part, so that teams are independent. The version, so that other people are hit next time. The visitor, so that it stays.'],
      ['The share goes from 5 to 25 %. What happens to the first 5 %?', 'They stay in. Only the limit moves, not their number.'],
      ['Four errors rather than the expected two, after 500 visits. Stop?', 'No, that happens often by chance. Wait for more visits.'],
      ['Why is the limit as strict as 1 in 10,000?', 'The judge looks each minute. Many looks mean many chances of a false alarm.'],
      ['The share is 0 again. What does somebody with an open page see?', 'Still version 42, until they load the page again.'],
      ['Version 42 has saved an additional field. What must 41 do?', 'Ignore it when reading and keep it when writing.']
    ],
    takeaways: [
      'Uploading and switching on are two things.',
      'Built once, kept for weeks.',
      'Dice from part, version and visitor.',
      'Only the limit moves, nobody changes sides.',
      'Ask for chance, not for "twice as many".',
      'Compare with the old version, now.',
      'A bad version is gone after a minute.',
      'The old one must be able to read the new data.'
    ],
    related: ['mfe-remote-entry-contracts', 'mfe-concurrent-ab-experiments', 'mfe-observability-team-attribution', 'mfe-fault-isolation-degradation', 'mfe-ssr-versions-hydration-cache'],
    staff: [
      'The plan file needs a check and a way by hand of its own.',
      'Practise going back once a month.',
      'Few visitors: no judge, but a quick way back.',
      'Is it broken: canary. Do we want it: flag.'
    ],
    sources: [
      ['Google SRE Workbook: Canarying Releases', 'https://sre.google/workbook/canarying-releases/'],
      ['Martin Fowler: Canary Release (Danilo Sato)', 'https://martinfowler.com/bliki/CanaryRelease.html'],
      ['Martin Fowler: Feature Toggles (Pete Hodgson)', 'https://martinfowler.com/articles/feature-toggles.html'],
      ['Martin Fowler: Parallel Change (Danilo Sato)', 'https://martinfowler.com/bliki/ParallelChange.html'],
      ['Node.js: crypto.createHash', 'https://nodejs.org/api/crypto.html#cryptocreatehashalgorithm-options'],
      ['MDN: HTTP caching', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching'],
      ['MDN: Window.localStorage', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage']
    ],
    portal: {
      good: [
        'Separate **upload** (build once, immutable `/part/42/`, kept for weeks) from **switching on** (a plan file: stable, next, share; cached ~10 s). Rollback = one line, no build. Sticky group = hash of `part:version:visitor`: nobody falls out as the share grows, other people next time, two canaries do not blame each other.',
        'Automatic judge each minute against the old version **at the same moment**: not \"twice the errors\" (16 % false alarms in a simulation) but \"could this be chance?\" with a strict limit. 1, 5, 25, 50, 100 % with minimum time and visits. Open pages keep their versions; the old version must be able to **read data the new one saved**.'
      ],
      code: { lang: 'js', tags: ['canary', 'rollback', 'deploy', 'hash'], src: "import { createHash } from 'node:crypto';\n\n// the same text always gives the same number from 0 to 100\nconst place = text =>\n  createHash('sha256').update(text).digest().readUInt32BE(0) / 2 ** 32 * 100;\n\n// plan: { slots: { stable: '41', next: '42', share: 5 } }\nexport const pick = (plan, visitor) => Object.fromEntries(\n  Object.entries(plan).map(([part, { stable, next, share }]) => [\n    part,\n    next && place(`${part}:${next}:${visitor}`) < share ? next : stable,\n  ]));\n\n// rollback: share 0. No build, the files of 41 are still there." }
    }
  });
})();
