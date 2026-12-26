(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: a bar with the share of people, three facts, a verdict.
  const fr = (pct, facts, verdict, tone, note = '') => `${T(14, 38, `${pct} per cent`, 'd-bold')}<rect class="f-none" x="140" y="18" width="566" height="30" rx="4"/>${pct ? `<rect class="${tone === 'bad' ? 'f-red' : tone === 'good' ? 'f-green' : 'f-blue'}" x="140" y="18" width="${Math.max(8, pct * 5.66)}" height="30" rx="4"/>` : ''}${facts.map((f, i) => B(14 + i * 236, 66, 220, 50, 'f-grey', [f[0], M], [f[1], S])).join('')}${B(14, 134, 692, 36, tone === 'bad' ? 'f-red' : tone === 'good' ? 'f-green' : 'f-yellow', [verdict, R])}${T(360, 194, note, 'd-dim d-small d-mid')}`;

  registerGuide('shipping-safely', {
    schema: 2,
    id: 'shipping-safely', track: 'obs', order: 7, level: 'Hard',
    title: 'Shipping safely: feature flags, staged rollouts, frontend SLOs, deploy skew and fast rollback',
    concepts: ['deployment', 'feature flags', 'reliability', 'slo'],
    verified: '2026-12-26',
    goal: 'Ashcombe offers evening classes. On a Thursday at four, the new enrolment form goes out to everybody. 50 minutes later, 41 of 186 people have not been able to enrol. Zebulon goes back to the old version, and it gets worse: now those who had already begun see a broken form. And everybody with an open tab gets an error on the next page. Three accidents, and only the first one was a bug. By the end of this guide you will be able to release such a form in such a way that a mistake reaches a handful of people, that you know when to stop, and that going back really goes back.',
    question: ['How would you release a risky frontend change to many users, and what do you do if it goes wrong?'],
    ask: [
      'What is the difference between **deploying** and **releasing**?',
      'How many people have to have seen the new thing before you know anything?',
      'What happens to people who have the page open while you deploy?',
      'Why can a rollback make things worse?'
    ],
    plain: 'New versions have to go out, and some of them are broken. Testing finds a lot, but not everything. How do you arrange it so that the rest hurts only a few, for a short time, and nobody has to be brave?',
    expects: [
      'That you separate deploying and releasing.',
      'That the limits are fixed **before** the start, with numbers.',
      'That you know how little one per cent can tell you.',
      'That you think of old tabs. That is where frontend experience shows.',
      'That you plan going back, including the data.'
    ],
    words: [
      ['Deploy', 'New code is on the servers. Nobody has to notice anything.'],
      ['Release', 'People see the new behaviour.'],
      ['Feature flag', 'A switch in the code that can be changed without a deployment.'],
      ['Staged rollout', 'First a few people, then more, with a look at the numbers in between.'],
      ['Canary', 'The first small group.'],
      ['SLI', 'A number for quality: good events divided by all events.'],
      ['SLO', 'The goal for it, for example 99.5 per cent in 28 days.'],
      ['Error budget', 'What the goal allows to fail: 100 per cent minus the SLO.'],
      ['Deploy skew', 'Old and new versions are in use at the same time.'],
      ['Rollback', 'Back to the last good version.'],
      ['Contract', 'The last step of a change of format: the old way is removed.']
    ],
    prereqs: [['frontend-error-monitoring', 'seeing which release brought an error'], ['real-user-monitoring', 'measuring with real visitors'], ['client-feature-flags-no-flicker', 'flags without a flash of the old page']],
    analogy: {
      title: 'the new bridge beside the old one',
      paras: [
        'The new bridge is finished, but the barrier is down. That is deployed and not released. Then the barrier is raised for a few cars, and people look at the sensors. Before that it was written down which value is too high. If it is reached, the barrier goes down, without a meeting. The traffic takes the old bridge.',
        'That only works because the old bridge **is still standing**. And because the road to it has not been dug up in the meantime. This second thing is forgotten most often. In our field the road is the data: if the new version has already written it in a different form, there is no way back to the old one.'
      ]
    },
    figures: [
      {
        id: 'two', viewBox: '0 0 720 184', title: 'Two different days',
        desc: 'Above: deploy on Monday with the flag off. Then the team, 5, 25, 100 per cent. Emergency switch: back within seconds. Below: everything at once.',
        caption: 'Deploying is a technical event, releasing a decision. If both happen at the same moment, every deployment is exciting.',
        svg: `${T(14, 26, 'separated', 'd-bold d-small')}${[['deployed', 'flag off', 'f-grey'], ['team', '6 people', 'f-blue'], ['5 %', 'look', 'f-blue'], ['25 %', 'look', 'f-blue'], ['100 %', 'remove the flag', 'f-green']].map(([a, b, c], i) => `${B(14 + i * 142, 36, 122, 44, c, [a, 'd-bold d-small'], [b, S])}${i < 4 ? A(`M${136 + i * 142} 58 H${152 + i * 142}`) : ''}`).join('')}${T(360, 104, 'from every step: switch off, in seconds', 'd-good d-small d-mid')}${T(14, 136, 'the Thursday', 'd-bold d-small')}${B(156, 120, 266, 40, 'f-red', ['deployed = 100 % at once', M])}${T(440, 144, 'back only with another deployment', 'd-bad d-small')}`
      },
      {
        id: 'many', viewBox: '0 0 720 226', title: 'How many have to have tried it?',
        desc: 'Bars: probability of noticing. 22 points worse: with 30 cases 42 per cent, with 60 cases 88, with 100 cases 100. 5 points worse: with 200 cases 25, with 400 cases 78, with 800 cases 99.',
        caption: 'Simulation with `decide`, 600 repetitions each. A small damage needs many people before it can be seen. One per cent of a small site can remain silent for days.',
        svg: `${T(14, 24, '22 points worse', 'd-bold d-small')}${T(14, 122, '5 points worse', 'd-bold d-small')}${[['30 cases', 42, 34], ['60 cases', 88, 58], ['100 cases', 100, 82], ['200 cases', 25, 132], ['400 cases', 78, 156], ['800 cases', 99, 180]].map(([a, p, y]) => `${T(230, y + 14, a, 'd-small d-end')}<rect class="f-none" x="244" y="${y}" width="380" height="18" rx="3"/><rect class="${p > 95 ? 'f-green' : p > 60 ? 'f-yellow' : 'f-red'}" x="244" y="${y}" width="${p * 3.8}" height="18" rx="3"/>${T(636, y + 14, `${p} %`, 'd-small')}`).join('')}${T(360, 218, 'share of the cases in which the damage is noticed', 'd-dim d-small d-mid')}`
      },
      {
        id: 'tab', viewBox: '0 0 720 200', title: 'The open tab',
        desc: 'Tab with version 41 asks for form-41.js. Server after deployment: only form-42, 404. Better: both. As a last resort save and reload once.',
        caption: 'Tried with a real small server: replacing gives an error, keeping gives both files.',
        svg: `${B(14, 70, 170, 56, 'f-blue', ['tab, open since noon', 'd-bold d-small'], ['wants form-41.js', M])}${B(300, 20, 180, 50, 'f-red', ['only form-42.js', M], ['files replaced', S])}${B(300, 126, 180, 50, 'f-green', ['form-41.js, form-42.js', M], ['files kept', S])}${A('M184 86 L296 48', '-bad')}${A('M184 110 L296 148', '-good')}${T(496, 40, '404, ChunkLoadError', 'd-bad d-small')}${T(496, 60, 'save, reload once', 'd-warn d-small')}${T(496, 156, 'nobody notices anything', 'd-good d-small')}`
      },
      {
        id: 'data', viewBox: '0 0 720 214', title: 'A new format, so that one can still go back',
        desc: 'Three releases: 1 reads both, writes old. 2 reads both, writes new. 3 reads new only. After the first and second one can go back by one step each. At Ashcombe: new format at once, old version cannot read it.',
        caption: 'First learn to read, then learn to write. Between them lies the time in which you might still go back.',
        svg: `${[['release 42', 'reads old + new', 'writes old', 'f-green'], ['release 43', 'reads old + new', 'writes new', 'f-green'], ['release 50', 'reads new', 'writes new', 'f-grey']].map(([a, b, c, k], i) => `${B(14 + i * 242, 20, 208, 72, k, [a, 'd-bold d-small'], [b, M], [c, M])}`).join('')}${A('M222 46 H252')}${A('M256 72 H226', '-good')}${A('M464 56 H494')}${T(239, 112, 'back: works', 'd-good d-small d-mid')}${T(480, 112, 'after weeks', 'd-dim d-small d-mid')}${B(14, 142, 450, 40, 'f-red', ['the Thursday: writes new at once, 41 reads NaN', M])}${T(480, 166, 'back: worse than before', 'd-bad d-small')}${T(14, 206, 'this applies to storage in the browser, to the API and to the database', 'd-dim d-small')}`
      },
      {
        id: 'budget', viewBox: '0 0 720 178', title: 'The error budget as a tank',
        desc: '8,000 attempts in 28 days, goal 99.5 per cent, 40 may fail. The Thursday alone: 41.',
        caption: 'One afternoon has used up the whole month. With 5 per cent it would have been about a third.',
        svg: `${T(14, 44, 'allowed: 40', 'd-bold d-small')}<rect class="f-none" x="170" y="24" width="400" height="30" rx="4"/>${T(14, 90, 'the Thursday: 41', 'd-small')}<rect class="f-red" x="170" y="70" width="410" height="30" rx="4"/>${T(592, 90, 'used up', 'd-bad d-small')}${T(14, 136, 'with 5 per cent: 15', 'd-small')}<rect class="f-green" x="170" y="116" width="150" height="30" rx="4"/>${T(332, 136, 'at the moment it is noticed, after 60 cases', 'd-good d-small')}${T(360, 170, 'goal 99.5 per cent of 8,000 attempts in 28 days', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'second', viewBox: '0 0 720 206', title: 'The second attempt, two weeks later',
      desc: 'Seven frames with the share of people as a bar, three facts and a verdict. From 0 per cent through team, 5, off, 5, 25 to 100.',
      svg: `<g class="step-frame" data-caption="Step 1, Monday: deployed. The form is on the servers, and nobody sees it. Josephine has written down three things: what we look at, when we go back, who may do it.">${fr(0, [['enrolments that work', 'what we look at'], ['certainly worse', 'then back'], ['anybody on duty', 'may switch off, no asking']], 'the plan is ready before the first visitor', '')}</g>
        <g class="step-frame" data-caption="Step 2, Monday afternoon: only the team. Six people enrol for real, on their own telephones. Mirabel finds that the button is covered by the keyboard on a small telephone. Exactly this was the bug of the Thursday.">${fr(0, [['6 people', 'by name in the flag'], ['1 finds it', 'small telephone'], ['repaired', 'same day']], 'one afternoon with real devices', 'good')}</g>
        <g class="step-frame" data-caption="Step 3, Tuesday: 5 per cent. About eleven people an hour. After two hours the numbers say nothing yet, and the program says so too: wait.">${fr(5, [['old: 418, 406 worked', '97 per cent'], ['new: 22, 21 worked', '95 per cent'], ['decide: wait', 'too few cases']], 'nobody guesses, nobody is nervous', '')}</g>
        <g class="step-frame" data-caption="Step 4, Tuesday evening: 60 cases, 47 worked. That is 78 per cent against 97. It cannot be chance any more. Back, by switch, in 20 seconds.">${fr(5, [['old: 1,140, 1,106 worked', '97 per cent'], ['new: 60, 47 worked', '78 per cent'], ['decide: back', '18.7 points worse']], 'switched off. 13 people had trouble', 'bad')}</g>
        <g class="step-frame" data-caption="Step 5: the cause is a course with a waiting list, which nobody had tested. Whoever had begun carries on in the old form, since version 42 still writes the old format.">${fr(0, [['cause', 'waiting list'], ['drafts', 'readable by both'], ['old form', 'was never gone']], 'going back really goes back', 'good')}</g>
        <g class="step-frame" data-caption="Step 6, the following week: 5 per cent, then 25, since a small damage needs more cases. A slightly slower form would never have been noticed in 60 cases.">${fr(25, [['old: 3,000, 2,910 worked', '97.0 per cent'], ['new: 1,000, 975 worked', '97.5 per cent'], ['decide: next', 'certainly not much worse']], 'on to everybody', 'good')}</g>
        <g class="step-frame" data-caption="Step 7: 100 per cent. And then the step which is almost always forgotten: the flag and the old form are removed. It had an end date from the beginning.">${fr(100, [['flag until 31 January', 'then CI complains'], ['old form', 'deleted'], ['new format', 'may now be written']], 'only now is it finished', 'good')}</g>`
    }],
    bigPicture: [
      'Shipping safely does not mean making no mistakes. It means that a mistake is **small, noticed and quickly over**. You can work on each of these three separately: few people, good numbers, an easy way back.',
      { figure: 'two' },
      'The Thursday had none of them. Everybody at once, noticed by telephone calls after 50 minutes, and a way back that led into a ditch. All of this can be repaired with about a hundred lines of code and one page of paper.'
    ],
    stepsIntro: ['Ashcombe and its people are invented. The programs are real and have nine tests: flag, decision, budget, the open tab (with a real small web server) and the drafts. The figures on noticing come from a simulation with chance numbers. A flag service, a real CDN and real browsers were not part of it.'],
    steps: [
      {
        title: 'separate deploying and releasing',
        body: [
          'Put the new form behind a flag and deploy it, switched off. Then nothing happens, and that is the point. Small deployments, several a day, and unfinished things behind flags: then the list of suspects is short if something breaks.',
          'A flag needs four properties. The same person always sees the same thing. If you go from 5 to 25 per cent, the first 5 are still included. An emergency switch beats everything. And if the flag service is silent, the **old way** applies.',
          '`place` calculates a fixed place from 0 to 100 from the person and the name of the flag. No list, no dice. Because the name is included, it is not always the same unlucky people who get everything first.'
        ]
      },
      {
        title: 'write the plan before the first visitor',
        body: [
          'One page, four lines. **What do we look at?** The success of the thing that was changed: enrolments that work, not only errors in the log. On the Thursday there was not a single error message, since a covered button throws nothing. **When back? When on? Who may do it?** The answer to the last one should be: anybody on duty, without asking.',
          'During an accident nobody thinks well. Whoever is tired finds reasons to wait another ten minutes. The page has no reasons.'
        ]
      },
      {
        title: 'go in steps, and wait long enough',
        body: [
          { stepper: 'second' },
          { figure: 'many' },
          'Always compare both groups **in the same hours**. If you compare with yesterday, you are measuring the weather, the campaign and the weekend as well.',
          'And think about the number of cases. Ashcombe has some 220 attempts an hour. 5 per cent of that is eleven. The large damage of the Thursday would have been found with 88 per cent probability after 60 cases, so after five and a half hours. Damage of 5 points needs 400 to 800. That is why "one per cent for ten minutes" is only theatre on a small site.',
          { callout: { kind: 'warn', paras: ['Whoever looks often finds something. If two **equal** versions are compared once, the usual limit (1.96) gives a false alarm in 1 per cent of the simulated cases. With 24 looks it is nearly 12. So `decide` uses a stricter limit of 3, and then it is 0.5.'] } }
        ]
      },
      {
        title: 'set a goal and a budget',
        body: [
          { figure: 'budget' },
          'When is the site good enough? Without an answer every discussion is about feelings. So take a number: **good events divided by all**. For Ashcombe: 99.5 per cent of the attempts to enrol work, over 28 days. The rest, 0.5 per cent, is the error budget: 40 of 8,000.',
          'This turns a dispute into a rule. If there is budget, you may take risks. If it is used up, there are only repairs until it recovers. Google’s handbook recommends four rolling weeks and also mentions stopping launches when the budget is empty.',
          'For a frontend, three such goals are enough: success of the most important action, speed for the slowest quarter, and pages that work after a click. Not twenty.'
        ]
      },
      {
        title: 'think of the open tabs',
        body: [
          { figure: 'tab' },
          'On a server the old version is gone after the deployment. In the frontend it lives on, in every open tab, sometimes for days. This old page then asks for parts whose names no longer exist.',
          'In this order. **Keep the old files**, for some weeks, since names with a fingerprint do not get in each other’s way. **Change APIs in such a way that old pages still understand them**: add, but do not rename. **As a last resort reload**, once, and save beforehand what has been typed. `part` remembers the time. Otherwise a page whose file is really missing would reload for ever.',
          'Some platforms do it for you. Vercel’s skew protection sends requests of an old page to the matching old deployment, by default for twelve hours or a day depending on the plan. By default, with Next.js this does not apply to your own `fetch` calls.'
        ]
      },
      {
        title: 'make sure that back really means back',
        body: [
          { figure: 'data' },
          { table: { title: 'Ways back, the fastest first', head: ['Way', 'Takes', 'If'], rows: [
            ['switch off the flag', 'seconds', 'it is behind a flag'],
            ['activate the last build', 'minutes', 'it is still there'],
            ['undo the change and build', 'as long as CI', 'only one thing is bad'],
            ['repair forwards', 'nobody knows', 'there is no way back']
          ] } },
          'On the Thursday the new version had stored drafts in a new form. The old one could not read them and showed `NaN` as the group. That was the second accident.',
          'The cure is a sequence. First a version that **reads** both and still **writes** the old one. If it has been out for a while and nobody wants to go back, write the new one. Weeks later remove the old one. This is slower, but at each point one step back is possible.',
          'And practise it. Once a month, on an ordinary Tuesday, activate the last build. A way back that nobody has tried is a hope.'
        ]
      },
      {
        title: 'clean up',
        body: [
          'A flag at 100 per cent is not finished, it is a fork in the road that nobody takes. Ten flags are more than a thousand combinations, and nobody tests them. So each flag gets an end date when it is created, and `overdue` makes CI complain. Martin Fowler’s site describes the same as a "time bomb": the test fails when the date has passed.',
          'There are exceptions with a long life: the emergency switch for the payment provider, for example. Mark them as such.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview tell it as one release: deployed and off, team, 5, 25, 100, cleaned up. Name the numbers at which you stop. Then say, unasked, what happens to open tabs and to stored data. Hardly anybody does that.',
      'And say when you would do less: a corrected spelling mistake needs no steps.'
    ],
    staffIntro: 'At staff level the aim is that people do not have to think of all this. The system does the usual, and stops by itself. The rest are agreements between departments, and honest reviews.',
    staffPoints: [
      { title: 'Let the system go back by itself', body: [
        'The comparison of both groups can run by itself every few minutes. If it says "back", it switches off and writes to the team. Nobody has to be awake. Two warnings. The machine may only go **back** alone at first. Going on is something a person confirms, until you trust the numbers. And check it with a flag behind which nothing is hidden: in this test nothing should happen for a month. If it raises an alarm, your measuring is wrong, not your code.',
        { callout: { kind: 'staff', paras: ['An automatic way back needs a brake as well: at most once per flag, then a person. Otherwise it switches back and forth at night, and each change is worse for people than either version.'] } }
      ] },
      { title: 'The budget is a contract', body: [
        'An error budget only works if product and development signed it together **before** it was used up, including the uncomfortable sentence: "If it is empty, the launch waits." Write down who may make an exception, and count the exceptions. If there are more than two in half a year, the goal is wrong and should be changed openly. And begin with a goal that you are reaching today. A goal of 99.99 per cent, which nobody has ever measured, only teaches people to ignore it.'
      ] },
      { title: 'What cannot be taken back', body: [
        'Emails that have gone out. Payments. Deleted data. A service worker that serves the old page to people for ever. For these things flag and rollback do not help, so they need a different kind of care: a trial run that only writes down what it would do, a limit ("never more than 100 emails an hour"), a delay with a cancel button, and for deletion a waste bin with 30 days. Make a list of such steps in your system. It is usually short, and every point on it deserves a second pair of eyes.'
      ] },
      { title: 'Speed is safety', body: [
        'After an accident many companies add approvals and a release day. That makes things **more** dangerous: the changes grow larger, the list of suspects longer, and the way back rarer. Better are smaller changes, more frequent ones, and a shorter way from "seen" to "off". So measure four things: how often deployed, how long from finished to live, how many releases need a repair, how long until it is good again. If the last number falls, you may let the first one rise.'
      ] }
    ],
    walks: [
      { label: 'flag.js: a fixed place, an emergency switch, an end', lang: 'js',
        code: `// A fixed place from 0 to 99.99 for each person and flag. No list, no dice.
export function place(person, flag) {
  let h = 2166136261;
  for (const c of \`\${flag}:\${person}\`) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0;             // mix once more
  h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) % 10000 / 100;
}
// flags: what the flag service has said. If it says nothing: the old way.
export function isOn(flags, name, person) {
  const f = flags?.[name];
  if (!f || f.off) return false;                                // the emergency switch beats everything
  if (f.team?.includes(person)) return true;
  return place(person, name) < (f.percent ?? 0);
}
export const overdue = (flags, today) => Object.keys(flags).filter(n => !(flags[n].until >= today));`,
        notes: [
          'In the test with 20,000 people the share is right to within one point, and everybody from the 5 per cent is also in the 25.',
          '`flags?.[name]` and `return false`: if the flag service is silent, the old way applies.'
        ] },
      { label: 'decide.js and budget.js: back, on, or wait', lang: 'js',
        code: `// old, fresh: { tried, worked } from the SAME hours. bearable: how much worse may it be?
export function decide(old, fresh, { bearable = 0.03, sure = 3, least = 30 } = {}) {
  if (Math.min(old.tried, fresh.tried) < least) return { do: 'wait', because: 'too few cases' };
  const a = old.worked / old.tried, b = fresh.worked / fresh.tried, worse = a - b;
  // Agresti-Caffo: one extra success and failure each, so that 100 per cent has a doubt too
  const p = (old.worked + 1) / (old.tried + 2), q = (fresh.worked + 1) / (fresh.tried + 2);
  const doubt = sure * Math.sqrt(p * (1 - p) / (old.tried + 2) + q * (1 - q) / (fresh.tried + 2));
  if (worse - doubt > 0) return { do: 'back', because: \`\${(worse * 100).toFixed(1)} points worse\` };
  if (worse + doubt < bearable) return { do: 'next', because: 'certainly not much worse' };
  return { do: 'wait', because: 'could still be either' };
}

// goal 0.995 means: of 8,000 attempts in 28 days, 40 may fail.
export function budget({ goal, attempts, failed, day, days = 28 }) {
  const allowed = attempts * (1 - goal), used = failed / allowed;
  const pace = used / (day / days);                             // 1 = exactly used up on the last day
  return { allowed: Math.round(allowed), used, pace, then: used >= 1 ? 'only repairs' : pace > 2 ? 'slower' : 'carry on' };
}`,
        notes: [
          'Three answers, not two. "Wait" is the most frequent and the most honest one.',
          '`bearable` is a decision and not mathematics: how much worse would we accept? Write it into the plan.'
        ] },
      { label: 'oldtab.js: reload once, and never in circles', lang: 'js',
        code: `// A part of the page is loaded later, and in the meantime there was a new version.
export async function part(load, { memory, save, reload, now = Date.now }) {
  try { return await load(); } catch (e) {
    const last = Number(memory.getItem('reloaded') ?? 0);
    if (now() - last < 60_000) throw e;                        // already tried: do not go round in circles
    memory.setItem('reloaded', String(now()));
    save();                                                     // what people have typed
    reload();
    return new Promise(() => {});                               // the page is going away
  }
}

// const Form = lazy(() => part(() => import('./form.js'),
//   { memory: sessionStorage, save: saveDraft, reload: () => location.reload() }));`,
        notes: [
          'The order counts: save first, then reload. In the test exactly this is checked.',
          'A second failure within a minute goes through to the error boundary. Then the file is really missing.'
        ] },
      { label: 'draft.js: first read both, later write the new one', lang: 'js',
        code: `// Old format 1: { course: 'pottery 2' }.  New format 2: { v: 2, course: 'pottery', group: 2 }
export function read(text) {
  try {
    const d = JSON.parse(text);
    if (d?.v === 2) return { course: d.course, group: d.group };
    if (d && !d.v && typeof d.course === 'string') {
      const [course, group = '1'] = d.course.split(' ');
      return { course, group: Number(group) };
    }
  } catch { /* not readable: an empty form is better than a white page */ }
  return null;
}
// Release 1 reads both and writes the OLD one. Only when nobody goes back any more: 'new'.
export const write = ({ course, group }, format) => JSON.stringify(
  format === 'new' ? { v: 2, course, group } : { course: \`\${course} \${group}\` });`,
        notes: [
          'A number for the version in the data costs six characters and saves a lot of guessing later on.',
          'Anything unreadable gives `null`, so an empty form, and never an error.'
        ] }
    ],
    demos: [
      {
        title: 'Your release day',
        intro: 'There are 220 attempts an hour. The new form may be broken. Let the hours pass and decide when to stop.',
        markup: `<div class="demo-controls"><label>Share with the new form <select class="re-p"><option value="5">5 per cent</option><option value="25">25 per cent</option><option value="100">100 per cent</option></select></label><label>The new form is <select class="re-b"><option value="22">22 points worse</option><option value="5">5 points worse</option><option value="0">just as good</option></select></label></div>
          <div class="demo-controls"><button type="button" class="re-h">One hour passes</button><button type="button" class="re-n">Start again</button></div>
          <div class="demo-stage"><p class="re-out"></p></div><p class="demo-readout re-read" aria-live="polite"></p>`,
        css: '.re-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s); let hours;
          function show() {
            const share = +$('.re-p').value / 100, worse = +$('.re-b').value / 100, all = 220 * hours, n = Math.round(all * share), o = all - n, fw = Math.round(n * (.97 - worse)), ow = Math.round(o * .97), extra = Math.round(n * worse);
            let say = 'too few cases, wait';
            if (share === 1) say = hours ? 'nobody to compare with. You wait for telephone calls' : 'nobody to compare with';
            else if (n >= 30) { const p = (ow + 1) / (o + 2), q = (fw + 1) / (n + 2), doubt = 3 * Math.sqrt(p * (1 - p) / (o + 2) + q * (1 - q) / (n + 2)), w = ow / o - fw / n; say = w - doubt > 0 ? 'certainly worse: switch it off' : w + doubt < .03 ? 'certainly not much worse: go on' : 'could still be either, wait'; }
            G.put($('.re-out'), `after ${hours} ${hours === 1 ? 'hour' : 'hours'}\nold: ${ow} of ${o}\nnew: ${fw} of ${n}`);
            G.put($('.re-read'), `Because of the change ${extra} could not enrol. The comparison says: ${say}.`);
          }
          const reset = () => { hours = 0; show(); };
          $('.re-h').addEventListener('click', () => { hours++; show(); }); $('.re-n').addEventListener('click', reset); $('.re-p').addEventListener('input', reset); $('.re-b').addEventListener('input', reset); reset();
        },
        read: 'With 25 per cent you know it after one hour, but more people are affected in that hour. With 5 per cent it takes longer and hurts fewer. Then try "5 points worse". (Average values, without chance.)'
      },
      {
        title: 'The open tab',
        intro: 'A tab with version 41 is open. You deploy 42, then the person goes to the form.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ot-k"> keep old files</label><label><input type="checkbox" class="ot-r"> save and reload once</label><label><input type="checkbox" class="ot-w"> version 42 writes the new draft format</label></div>
          <div class="demo-controls"><button type="button" class="ot-a">Deploy 42, go to the form</button><button type="button" class="ot-b">Now go back to 41</button></div>
          <p class="demo-readout ot-read" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let on = 41, draft = 'old'; const say = t => G.put($('.ot-read'), t);
          function reset() { on = 41; draft = 'old'; say('Version 41 is live, the tab is open, a course has been chosen.'); }
          $('.ot-a').addEventListener('click', () => { const keep = $('.ot-k').checked, re = $('.ot-r').checked; if (!keep && !re) return say('ChunkLoadError: form-41.js is gone. The page stays white.'); on = 42; draft = $('.ot-w').checked && !keep ? 'new' : 'old'; say(keep ? 'form-41.js is still there. Nobody notices anything.' : `Saved, reloaded, version 42 opens with the chosen course. The draft is now in the ${draft} format.`); });
          $('.ot-b').addEventListener('click', () => { if (on === 41) return say('There is nothing to go back from yet.'); on = 41; say(draft === 'new' ? 'Version 41 cannot read the draft: "pottery, group NaN". Going back has made it worse.' : 'Version 41 reads the draft. Going back works.'); draft = 'old'; });
          for (const s of ['.ot-k', '.ot-r', '.ot-w']) $(s).addEventListener('change', reset); reset();
        },
        read: 'Tick "reload once" and "new draft format", deploy and go back. That was the second accident of the Thursday.'
      }
    ],
    mistakes: [
      { wrong: 'Deploying and releasing in the same moment.', right: 'Deployed and off. Released in steps.' },
      { wrong: 'One per cent for ten minutes, then everybody.', right: 'Count cases, not minutes.' },
      { wrong: 'Looking only at errors.', right: 'At the success of the action. A covered button throws no error.' },
      { wrong: 'Comparing with yesterday.', right: 'Both groups in the same hours.' },
      { wrong: 'Deleting old files when deploying.', right: 'Keep them for weeks. Tabs live long.' },
      { wrong: 'Writing the new format from the first day.', right: 'First read both, write new later.' },
      { wrong: 'Leaving flags in the code.', right: 'An end date, and CI complains.' }
    ],
    say: [
      'I separate deploying and releasing. The code goes out behind a flag and is switched off. Then the team sees it, then 5 per cent, 25, everybody. Each person stays in the same group, and if the flag service fails, the old way applies.',
      'Before the start it is written down what we look at, when we go back and who may do it. I compare both groups in the same hours, by the success of the action. And I count cases: a large damage can be seen after about sixty, a small one only after hundreds.',
      'In the frontend, old tabs come on top. So old files stay for weeks, APIs only add things, and if a part is nevertheless missing, the page saves what was typed and reloads once.',
      'Back is the flag first, in seconds, then the last build. For that to work, a new data format has to be introduced in two steps: first read both and write the old one, later write the new one. Finally the flag is removed. An SLO with an error budget tells us how much risk we can afford at present.'
    ],
    follow: [
      ['Which steps for a small site with 50 enrolments a day?', 'Then the comparison of groups is of little use. With 5 per cent there would be two or three cases a day, and after a month one still knows nothing. So I would rely on other things: the team with real devices, two or three friendly customers, and then half of the people at once, on a quiet morning, with somebody watching each enrolment. With so few it is possible to look at every single failure. The emergency switch and the sequence for data formats remain, since they do not depend on the size.'],
      ['Flag in the browser or on the server?', 'If possible on the server or at the edge, so that the page arrives in the right version straight away. If the browser decides only after loading, the old form flashes first, and this also distorts the measurement. For parts that appear only after a click, the browser is fine. And flags in the browser are visible to everybody: names like `takeover-of-company-x` do not belong there. A flag also protects nothing. Whoever is not allowed to do something has to be refused by the server.'],
      ['When not back but forwards?', 'If going back would destroy more: when data has already been changed in a way that the old version cannot read, or if the old version contains the security hole that has just been closed. Or if the correction is really tiny and understood, and the way through CI takes five minutes. But be careful with "I’ll have it in a moment". My rule: first the damage off, by flag. Then you have time, and may think slowly. If there is no flag, a time limit: if it is not repaired in 15 minutes, go back.'],
      ['How do you change an API that old tabs still use?', 'In three steps, too. Expand: the server accepts both the old and the new, and answers with both. Move: the new page uses the new thing. Then measure: how many requests still use the old one, and how old are those pages? Only when this is close to zero, contract. If somebody stays for weeks, let the server answer with "your version is too old", and the page asks people politely to reload. A version number in each request makes this measurable at all.'],
      ['Do you need flags for everything?', 'No. Each flag is a fork that has to be tested in both directions, and somebody has to remove it. For a corrected text or a pure clean-up a small deployment with a fast rollback is enough. I use a flag if the change touches money or enrolment, if it is large and grows over weeks, or if I want to compare. A good question is: "If this goes wrong tonight, do I want to be able to switch it off without building?" If yes, a flag.']
    ],
    quiz: [
      ['What is the difference between deploying and releasing?', 'Deploying puts the code on the servers. Releasing lets people see it.'],
      ['Why does the place of a person include the name of the flag?', 'So that it is not always the same people who get new things first.'],
      ['Two hours at 5 per cent, 22 cases, one failed. What now?', 'Wait. Too few cases to know anything.'],
      ['Goal 99.5 per cent, 8,000 attempts. How many may fail?', '40 in the 28 days.'],
      ['What are three protections for open tabs?', 'Keep old files, APIs that old pages understand, save and reload once.'],
      ['Why did going back make it worse?', 'The new version had stored drafts in a format that the old one could not read.'],
      ['When is a rollout finished?', 'When the flag and the old code have been removed.']
    ],
    takeaways: [
      'Deployed is not released.',
      'The limits come before the start.',
      'Count cases, not minutes.',
      'Compare in the same hours.',
      'Old tabs live for days.',
      'First read, then write the new format.',
      'Practise the way back.',
      'Every flag has an end.'
    ],
    related: ['frontend-error-monitoring', 'real-user-monitoring', 'client-feature-flags-no-flicker', 'mfe-independent-deploys-canaries', 'monorepos'],
    staff: [
      'Going back may be automatic, going on needs a person at first.',
      'An empty budget means only repairs, agreed beforehand.',
      'List the steps that nobody can take back.',
      'Smaller and more often is safer than rarely and large.'
    ],
    sources: [
      ['Martin Fowler’s site, Pete Hodgson: Feature Toggles', 'https://martinfowler.com/articles/feature-toggles.html'],
      ['Google SRE Workbook: Implementing SLOs', 'https://sre.google/workbook/implementing-slos/'],
      ['Vercel: Skew Protection', 'https://vercel.com/docs/skew-protection'],
      ['Malte Ubl: Version Skew', 'https://www.industrialempathy.com/posts/version-skew/'],
      ['Martin Fowler: Parallel Change', 'https://martinfowler.com/bliki/ParallelChange.html'],
      ['Google SRE Workbook: Canarying Releases', 'https://sre.google/workbook/canarying-releases/'],
      ['MDN: import()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import']
    ],
    portal: {
      good: [
        '**Deployed is not released**: behind a flag, then team, 5, 25, 100 per cent. A fixed place for each person (hash of flag and id), emergency switch, old way if the service is silent, end date. The plan comes before the start: what we look at (success, not only errors), when back, who may. Compare in the same hours and **count cases**: 22 points worse needs about 60 to 100, 5 points 400 to 800. SLO 99.5 per cent of 8,000 = 40 failures of budget.',
        '**Open tabs**: keep old files for weeks, APIs only add, otherwise save and reload **once**. **Back**: flag (seconds), last build (minutes). It only works if the data fits: first read both and write the old format, later the new one, then clean up. Practise it.'
      ],
      code: { lang: 'js', tags: ['deployment', 'feature-flags', 'rollout', 'slo', 'rollback'], src: "// Same person, same place; 5 per cent are contained in 25.\nconst isOn = (flags, name, person) => {\n  const f = flags?.[name];\n  if (!f || f.off) return false;                       // silence = the old way\n  return f.team?.includes(person) || place(person, name) < (f.percent ?? 0);\n};\n\n// back | next | wait, from the same hours\nfunction decide(old, fresh, { bearable = 0.03, sure = 3, least = 30 } = {}) {\n  if (Math.min(old.tried, fresh.tried) < least) return 'wait';\n  const worse = old.worked / old.tried - fresh.worked / fresh.tried;\n  const p = (old.worked + 1) / (old.tried + 2), q = (fresh.worked + 1) / (fresh.tried + 2);\n  const doubt = sure * Math.sqrt(p * (1 - p) / (old.tried + 2) + q * (1 - q) / (fresh.tried + 2));\n  return worse - doubt > 0 ? 'back' : worse + doubt < bearable ? 'next' : 'wait';\n}\n\n// Open tab: the part is gone after a deployment\nasync function part(load, { memory, save, reload }) {\n  try { return await load(); } catch (e) {\n    if (Date.now() - Number(memory.getItem('reloaded') ?? 0) < 60_000) throw e;   // no circles\n    memory.setItem('reloaded', String(Date.now()));\n    save(); reload();\n    return new Promise(() => {});\n  }\n}" }
    }
  });
})();
