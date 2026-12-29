(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('shipping-safely', {
    schema: 3,
    id: 'shipping-safely',
    track: 'obs',
    order: 7,
    level: 'Hard',
    title: 'Shipping safely: feature flags, staged rollouts, frontend SLOs, deploy skew and fast rollback',
    concepts: ['deployment', 'feature flags', 'reliability', 'slo'],
    verified: '2026-12-29',
    goal: 'After this guide you can bring a risky change to all users in small steps, notice a problem early, and undo it within seconds.',
    ask: ['What is the difference between **deploying** and **releasing**?', 'How many people must have seen the new thing before you know anything?', 'What happens to people who have the page open while you deploy?', 'Why can going back make things worse?'],
    plain: 'You have built a new checkout. The tests are green. Do you now show it to all 8,000 customers of today at the same moment? If it has a fault that no test has found, 8,000 people have it. It is better to show it to a few first, compare, and then go on step by step. And if something is wrong, one switch brings back the old one. This guide shows how to build that switch, how to read the numbers, and what is special about it in the browser.',
    start: {
      know: 'You know that a build produces files, and that these are put on a server so that people get them.',
      need: 'Two words that are often mixed up. **Deploy** means: the code is on the server. **Release** means: people see it. As soon as you separate the two, most of this guide becomes simple.'
    },
    words: [
      ['Deploy', 'To put new code on the server.'], ['Release', 'To let people see and use it.'], ['Feature flag', 'A switch in the code, on or off, without a new deployment.'], ['Staged rollout', 'First a few people, then more, then all.'], ['Canary', 'The small group that gets something first.'], ['SLI', 'A number that shows how well it works, such as successful orders.'], ['SLO', 'The goal for this number, such as 99.5 per cent.'], ['Error budget', 'How many failures the goal still allows.'], ['Deploy skew', 'Old page in the browser, new version on the server.'], ['Rollback', 'To go back to the version before.'], ['Contract', 'What page and server have agreed on: names and shapes of the data.'],
      ['Blue/green', 'Two complete environments. One switches from one to the other.'],
      ['Dark launch', 'The new code already runs with real visitors, but nobody sees the result.'],
      ['Trunk-based development', 'Everybody works in small steps on one common branch.'],
      ['DORA', 'Four numbers that say how well a team delivers.']
    ],
    big: [
      { figure: 'steps' },
      { ordered: ['Separate deploying and releasing.', 'Decide who sees it.', 'Go in steps, and count cases.', 'Set a goal and a budget.', 'Think of the open tabs.', 'Make sure that going back works.'] }
    ],
    lesson: [
      {
        title: 'Separate deploying and releasing',
        body: [
          { word: ['Deploy', 'The new code goes to the server. It lies there, and nobody notices anything.'] },
          { word: ['Release', 'Only later you switch it on, whenever it suits you.'] },
          { word: ['Feature flag', 'The switch between them is an `if` whose answer comes from outside:'] },
          { lines: { title: 'A flag', lang: 'jsx', rows: [
            ["if (isOn('new-checkout', user.id))", 'Is it on for this person?'],
            ['  return <NewCheckout />;', 'Then the new one.'],
            ['return <OldCheckout />;', 'Otherwise the old one. It is still there, complete.']
          ] } },
          'What do you gain? You can deploy several times a day without fear. And if something goes wrong, you do not have to build anything: you turn the switch, and after a few seconds the old checkout is back.',
          'One rule belongs to it: **if the flag service does not answer, the old way applies.** The new one is the risk, so silence must never switch it on.',
          { think: { q: 'Does a colour of a button need a flag?', a: 'No. Ask: "If this is wrong tonight, do I want to switch it off without building?" For the checkout yes, for a colour no. Each flag means two versions to test.' } }
        ]
      },
      {
        title: 'Three more ways to go live',
        body: [
          '"Canary" is not the only word that you will hear. Know the relatives, and what they are good for:',
          { word: ['Blue/green', 'There are two equal environments. "Blue" is live. You put the new version on "green" and test it there. Then you switch **all** visitors over at once. If something is wrong, you switch back.'] },
          { word: ['Dark launch', 'The new code runs **along**, with real visitors and real load, but its result is thrown away. So you learn whether it holds out, before anybody depends on it.'] },
          { table: { title: 'Four ways compared', head: ['Way', 'Who sees the new thing?', 'Way back', 'Finds'], rows: [
            ['all at once', 'everybody', 'build again', 'nothing beforehand'],
            ['blue/green', 'everybody, from one second to the next', 'switch over, seconds', 'mistakes in tests on "green"'],
            ['canary', 'first 1 percent, then more', 'raise nobody any further', 'mistakes that only real people make'],
            ['dark launch', '**nobody**', 'switch off', 'too slow, other results than before']
          ] } },
          { play: { id: 'dark', title: 'Try it: the new one runs along', task: 'Let the new one sometimes be slow. Whom does this bother?', js: "const oldPrice = o => o.count * o.price;\nconst newPrice = o => o.count >= 10 ? Math.round(o.count * o.price * 0.9) : o.count * o.price;   // is supposed to do the same!\nlet differ = 0;\nfunction price(order) {\n  const answer = oldPrice(order);                                  // this is what the visitor gets\n  try {\n    const other = newPrice(order);                                 // the new one only runs along\n    if (other !== answer) { differ++; console.log('different for', JSON.stringify(order), answer, 'and', other); }\n  } catch (error) { console.log('new one failed:', error.message); }   // may never disturb the visitor\n  return answer;\n}\nfor (const o of [{ count: 2, price: 40 }, { count: 10, price: 40 }, { count: 1, price: 900 }]) price(o);\nconsole.log('different in', differ, 'of 3 cases');" } },
          'In the frontend a dark launch often looks like this. The page already asks the new API in the background, only for 5 percent, and throws the answer away. So the server team sees the real load weeks before the start.',
          'With pure files on a CDN you get blue/green for free: each version has its own folder, and switching over means changing one address. On Vercel or Netlify this is one click.',
          { think: { q: 'Blue/green and a new field in the database. What is the trap?', a: 'Both environments use the **same** database. If the new version changes the format, the old one cannot read it when switching back. So change formats in steps here too.' } }
        ]
      },
      {
        title: 'Who sees it?',
        body: [
          { word: ['Staged rollout', 'First your own team, then for example 5 per cent of the people, 25, and finally all.'] },
          { word: ['Canary', 'The first small group is called this. If something is wrong, only few people are concerned.'] },
          'How do you choose 5 per cent? Not by chance on every visit. Otherwise Asha sees the new checkout today, the old one tomorrow, and the new one again the day after. Everybody needs a **fixed place** from 0 to 99, worked out from their id:',
          { play: { id: 'place', title: 'Try it: a fixed place', js: "function place(person, flag) {\n  let h = 0;\n  for (const c of flag + ':' + person) h = (h * 31 + c.charCodeAt(0)) >>> 0;\n  h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13;      // mix well\n  return (h >>> 0) % 100;\n}\nconst people = Array.from({ length: 1000 }, (_, i) => 'user' + i);\nconst group = percent => people.filter(p => place(p, 'new-checkout') < percent);\n\nconsole.log('asha, three times:', [1, 2, 3].map(() => place('asha', 'new-checkout')).join(', '));\nfor (const percent of [5, 25, 100]) console.log(percent + ' per cent:', group(percent).length, 'of 1000');\nconsole.log('all of the 5 are in the 25:', group(5).every(p => group(25).includes(p)));", task: 'Give the flag another name. Does \"asha\" get another place? Why is that good?' } },
          'Whoever has a place below 5 sees the new version. If you raise it to 25, these people keep it, and others join them. Nobody jumps back and forth.',
          { think: { q: 'Why does the name of the flag go into the calculation?', a: 'Otherwise the same people would always come first, for every experiment. They would get all the faults, and your numbers would always come from the same group.' } }
        ]
      },
      {
        title: 'Go in steps, and count cases',
        body: [
          'Before the first person sees it, write down **three things**: which number you look at, when you go back, and who may decide it. In the middle of a problem, nobody thinks clearly.',
          { list: ['**Which number?** The success of the action: how many of those who start the checkout also finish it. Not only the errors. A button that lies under a banner throws no error.', '**Compared with what?** With the old group, in the **same hours**. Not with yesterday, because on Sundays people buy differently.', '**When is it enough?** Not after a certain time, but after enough **cases**.'] },
          'Why cases? Suppose 9 out of 10 people normally finish. In the new group there have been 4 attempts, and one failed. That is 75 per cent. Is the new checkout worse, or was it chance? With 4 attempts nobody can know.',
          { play: { id: 'decide', title: 'Try it: go back, go on, or wait?', js: "function decide(old, fresh) {\n  const share = g => (g.worked + 1) / (g.tried + 2);\n  const spread = g => share(g) * (1 - share(g)) / (g.tried + 2);\n  const worse = share(old) - share(fresh);\n  const doubt = 3 * Math.sqrt(spread(old) + spread(fresh));       // how far chance can reach\n  if (worse - doubt > 0) return 'go back';                        // worse, even with all the doubt\n  if (worse + doubt < 0.03) return 'go on';                       // at most 3 points worse\n  return 'wait';\n}\nconst old = { tried: 4000, worked: 3600 };                         // 90 per cent\nfor (const [tried, worked] of [[4, 3], [40, 27], [100, 68], [400, 358], [3000, 2700]])\n  console.log(String(tried).padStart(5), 'cases,', Math.round(worked / tried * 100), 'per cent ->', decide(old, { tried, worked }));", task: 'How many cases does it take with a success of 85 per cent until the answer is \"go back\"?' } },
          'A large damage shows after about a hundred cases. A small one needs hundreds or thousands. So "one per cent for ten minutes, and then everybody" only finds disasters.',
          { demo: 0 },
          { think: { q: 'A small site has 50 orders a day. Does 5 per cent make sense?', a: 'No, that would be two or three a day, and you would wait for weeks. Start with the team, then take 50 per cent at once, and talk to a few customers directly.' } }
        ]
      },
      {
        title: 'A goal and a budget',
        body: [
          { word: ['SLI', 'To decide calmly, you need one number that shows whether the page fulfils its purpose. For the checkout: the share of attempts that succeed.'] },
          { word: ['SLO', 'And a goal for it, for example: 99.5 per cent within 30 days.'] },
          { word: ['Error budget', 'The rest is your budget. With 8,000 attempts, 0.5 per cent is 40. So 40 failures are allowed.'] },
          { table: { title: 'What the budget is good for', head: ['State', 'What you do'], rows: [
            ['hardly used', 'you may try out something new, in larger steps'],
            ['half used', 'go on, but in small steps'],
            ['used up', 'first repair what fails, then new features']
          ] } },
          'The gain: development and business no longer argue by feeling. "Are we allowed to release today?" has an answer that both have agreed on beforehand.',
          'What counts as a failure must also be fixed. A card without money is not your fault. A page that hangs is one, even if the server says that everything is fine. So measure in the browser.',
          { think: { q: 'Why not simply set 100 per cent as the goal?', a: 'Then every single failure would forbid any change. Phones lose their connection, and nobody can prevent that. A goal that can never be reached is soon ignored.' } }
        ]
      },
      {
        title: 'Think of the open tabs',
        body: [
          'This is the special thing about frontend. After a deployment, not everybody has the new version. Many people have had the page **open since yesterday**. Their browser runs the old code, but it talks to your new server.',
          { word: ['Deploy skew', 'That is what this state is called. Two things break:'] },
          { stepper: 'skew' },
          { ordered: ['**Files are missing.** The old page loads a part later, `checkout-a1.js`. After the deployment there is only `checkout-b2.js`. So keep the old files on the server for some weeks.', '**The data does not fit.** The old page sends `name`, the new server expects `fullName`.'] },
          { word: ['Contract', 'Page and server have agreed on names and shapes. While old tabs live, you may only **add** something. You may rename or remove something only when nobody uses the old one any more.'] },
          'And if a file is missing all the same? Save what has been typed, and load the page again, but only **once**. Otherwise a permanent fault becomes an endless circle:',
          { lines: { title: 'Loading a part', lang: 'js', rows: [
            ['try { return await import(\'./checkout.js\'); }', 'The normal case.'],
            ['catch (error) {', 'The file is gone.'],
            ["  if (sessionStorage.getItem('reloaded')) throw error;", 'We have already tried that. Now show a message.'],
            ["  sessionStorage.setItem('reloaded', '1');", 'Remember it,'],
            ['  saveForm(); location.reload();', 'keep the text, and fetch the new version.'],
            ['}', 'The end of `catch (error)`.']
          ] } },
          { think: { q: 'How long do tabs live?', a: 'Longer than one thinks. On phones they often stay open for weeks. Send the version of the page with every request. Then you see how many old ones are still there.' } }
        ]
      },
      {
        title: 'With a service worker even older',
        body: [
          'A normal tab is old until it is reloaded. With a service worker a page can stay old even **after** reloading. It answers from its cache, and the new version waits until all tabs are closed.',
          { table: { title: 'Who has which version?', head: ['Visitor', 'Version after the release'], rows: [
            ['opens the page for the first time', 'new'],
            ['has it open', 'old, until reloading'],
            ['with a service worker, reloads', '**old**: the cache answers. In the background the new one is fetched.'],
            ['with a service worker, closes all tabs and comes back', 'new']
          ] } },
          'From this follow three rules:',
          { ordered: ['`sw.js` itself must never be cached for long: `Cache-Control: no-cache`. Browsers check it at least once a day by themselves.', 'Show a line "New version available" with a button. The button tells the waiting worker to take over, and then reloads the page.', 'Have an **emergency exit** ready: a `sw.js` that deletes all caches and unregisters itself. If a broken worker is out there, this is the only thing that helps. A rollback of the page alone never reaches these people.'] },
          { think: { q: 'You go back to the last version. Visitors with a service worker still see the broken one. Why?', a: 'Their worker answers from the cache with the broken version. It must first notice a new `sw.js`. So a rollback also needs a new `sw.js`, with another content.' } }
        ]
      },
      {
        title: 'Going back must really work',
        body: [
          { word: ['Rollback', 'There are two ways back. **The flag** takes seconds. **The last build** takes minutes: you put the previous version back on the server. For that it must still exist, ready to use.'] },
          'But there is a trap. Suppose the new checkout stores the address in a new form. Then you go back. The old code now reads data that it does **not understand**. The way back has made things worse.',
          'The solution is to change a format in steps. At each step, going back by one is harmless:',
          { table: { title: 'A new data format', head: ['Step', 'reads', 'writes'], rows: [
            ['1', 'old and new', 'old'],
            ['2', 'old and new', 'new'],
            ['3, weeks later', 'only new', 'new']
          ] } },
          { play: { id: 'format', title: 'Try it: can one go back?', js: "const versions = {\n  before: { reads: ['old'], writes: 'old' },\n  step1: { reads: ['old', 'new'], writes: 'old' },\n  step2: { reads: ['old', 'new'], writes: 'new' },\n};\nfunction goBack(from, to) {\n  const stored = versions[from].writes;                    // what is in the database now\n  const ok = versions[to].reads.includes(stored);\n  console.log(from, '->', to + ':', ok ? 'works' : to + ' cannot read \"' + stored + '\"');\n}\ngoBack('step1', 'before');\ngoBack('step2', 'step1');\ngoBack('step2', 'before');          // both steps in one deployment", task: 'Why is it not enough to do step 1 and step 2 on the same day, with an hour between them?' } },
          'And at the end, **tidy up**. When everybody has the new version and it has been quiet for two weeks, remove the flag and the old code. Give each flag an end date from the start, and let CI complain when it has passed.',
          { demo: 1 },
          { think: { q: 'When did you last try out the way back?', a: 'If the answer is "never", you do not have one, only a hope. Practise it on a quiet day, with a stopwatch.' } }
        ]
      },
      {
        title: 'How well does the team deliver?',
        body: [
          'Two questions are left: how do we work so that small steps are possible at all? And how do we notice whether we are getting better?',
          { word: ['Trunk-based development', 'All work on **one** common branch, `main`. Your own branch lives for one or two days at most. Unfinished things also go in, but behind a flag that is off.'] },
          'The opposite are branches that live for three weeks. Then two worlds drift apart, and merging becomes a day of work with new mistakes. Small changes are read more carefully, and when something breaks, there are only twenty lines to look at.',
          { word: ['DORA', 'A research group has compared thousands of teams. Four numbers say how well a team delivers:'] },
          { table: { title: 'Four numbers', head: ['Number', 'Question', 'Good'], rows: [
            ['how often', 'how often does something go live?', 'several times a day'],
            ['how fast', 'from the commit until it is live?', 'under a day'],
            ['how many fail', 'what share causes a problem?', 'about 5 percent'],
            ['back again', 'how long until a failed release is repaired?', 'under an hour']
          ] } },
          { play: { id: 'dora', title: 'Try it: calculate your own', task: 'Leave out the failed one. Which numbers change?', js: "const releases = [                                             // hours since the beginning of the week\n  { commit: 1, live: 4, failed: false }, { commit: 5, live: 9, failed: true, repaired: 9.5 },\n  { commit: 26, live: 29, failed: false }, { commit: 50, live: 52, failed: false }, { commit: 74, live: 98, failed: false },\n];\nconst middle = list => list.toSorted((a, b) => a - b)[Math.floor(list.length / 2)];\nconst failed = releases.filter(r => r.failed);\nconsole.log('how often:     ', (releases.length / 5).toFixed(1), 'per working day');\nconsole.log('how fast:      ', middle(releases.map(r => r.live - r.commit)), 'hours (the middle one)');\nconsole.log('how many fail: ', failed.length / releases.length * 100 + ' %');\nconsole.log('back again:    ', middle(failed.map(r => r.repaired - r.live)), 'hours');" } },
          'The surprising result of the research: quick teams are **also** the reliable ones. It is no choice between fast and safe. Both come from the same habit: small steps, tested automatically, with a quick way back.',
          'But do not use the numbers as a school report. If somebody is judged by "how often", they divide one change into five. They are good for one thing: comparing your own team with itself half a year ago.',
          { think: { q: 'Your team releases once a month, with 200 changes. What do you change first?', a: 'Make the tests in the pipeline reliable, then release weekly, then more often. With flags, unfinished things can go along. Jumping at once to "ten times a day" without tests goes wrong.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Flag in the browser or on the server?', body: [
        'For what one sees at once, decide on the server. Otherwise the old version flashes up first. For things deeper in the page the browser is enough. Never put a secret behind a flag in the browser: the code is there for everyone to read.'
      ] },
      { title: 'Letting a program decide', body: [
        'The function `decide` can run every few minutes and switch off by itself if the answer is "go back". Going **on** is better left to a person, because they also see what no number shows.'
      ] },
      { title: 'Back or forwards?', body: [
        '"I will have repaired it in a moment" often takes an hour. So first take the damage away with the flag, then repair calmly. If there is no flag, set a limit: 15 minutes, then the last build.'
      ] },
      { title: 'Old flags are dangerous', body: [
        'A flag that has been on for a year is never tested in the other position. If somebody switches it by mistake, code from last year comes to life. Fewer flags are safer flags.'
      ] }
    ],
    walk: [
      'The switch. It is small, and silence means the old way:',
      { code: { label: 'flags.js', lang: 'js', src: "// flags: { 'new-checkout': { percent: 5, team: ['asha'], off: false } }\nexport function place(person, flag) {\n  let h = 0;\n  for (const c of `${flag}:${person}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;\n  h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13;\n  return (h >>> 0) % 100;                                 // always the same for this person\n}\n\nexport function isOn(flags, name, person) {\n  const flag = flags?.[name];\n  if (!flag || flag.off) return false;                    // unknown, or switched off: the old way\n  if (flag.team?.includes(person)) return true;\n  return place(person, name) < (flag.percent ?? 0);\n}" } },
      'The judge. It compares both groups from the same hours:',
      { code: { label: 'decide.js', lang: 'js', src: "// old, fresh: { tried, worked }   bearable: how much worse is acceptable (0.03 = 3 points)\nexport function decide(old, fresh, { bearable = 0.03, sure = 3, least = 30 } = {}) {\n  if (Math.min(old.tried, fresh.tried) < least) return 'wait';\n  const share = g => (g.worked + 1) / (g.tried + 2);\n  const spread = g => share(g) * (1 - share(g)) / (g.tried + 2);\n  const worse = share(old) - share(fresh);\n  const doubt = sure * Math.sqrt(spread(old) + spread(fresh));\n  if (worse - doubt > 0) return 'back';\n  if (worse + doubt < bearable) return 'next';\n  return 'wait';\n}\n\n// How much of the budget is used? goal 0.995 = 99.5 per cent\nexport function budget({ tried, worked }, goal) {\n  const allowed = tried * (1 - goal), failed = tried - worked;\n  return { allowed: Math.round(allowed), failed, used: allowed ? failed / allowed : failed ? Infinity : 0 };\n}" } },
      'And the open tab whose file is gone:',
      { code: { label: 'load-part.js', lang: 'js', src: "// load: () => import('./checkout.js')\nexport async function loadPart(load, { memory = sessionStorage, save, reload, now = Date.now }) {\n  try { return await load(); }\n  catch (error) {\n    const last = Number(memory.getItem('reloaded') ?? 0);\n    if (now() - last < 60_000) throw error;               // just reloaded, and still missing: no circle\n    memory.setItem('reloaded', String(now()));\n    save();                                               // what has been typed\n    reload();\n    return new Promise(() => {});                         // the page is about to go away\n  }\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['if (!flag || flag.off) return false', 'Each doubt leads to the old way.'],
        ['least = 30', 'With fewer cases there is no opinion at all.'],
        ['worse - doubt > 0', 'Go back only if it is worse even with all the chance taken away.'],
        ['now() - last < 60_000', 'One new attempt, and then an honest message.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Deploying and releasing in the same moment.', right: 'Deployed and switched off. Released in steps.' },
      { wrong: 'One per cent for ten minutes, then everybody.', right: 'Count cases, not minutes.' },
      { wrong: 'Looking only at errors.', right: 'At the success of the action. A covered button throws no error.' },
      { wrong: 'Comparing with yesterday.', right: 'Both groups in the same hours.' },
      { wrong: 'Deleting the old files when deploying.', right: 'Keep them for weeks. Tabs live long.' },
      { wrong: 'Writing the new format from the first day.', right: 'First read both, and write the new one later.' },
      { wrong: 'A rollback of the page without thinking of the service worker.', right: 'Visitors with a worker keep the broken version. Publish a new `sw.js` as well.' },
      { wrong: 'Judging people by the number of releases.', right: 'Then changes are only divided up. Use the numbers to compare the team with itself.' }
    ],
    say: [
      'I separate deploying and releasing. The code goes out behind a flag that is off. Then the team sees it, then 5 per cent, 25, and all. Everybody has a fixed place, and if the flag service is silent, the old way applies.',
      'Beforehand it is written down what we look at, when we go back, and who decides. I compare both groups in the same hours by the success of the action, and I count cases instead of minutes.',
      'In the frontend there are also open tabs. So old files stay for weeks, APIs only add things, and if a part is missing, the page saves the typed text and reloads once.',
      'Going back means the flag first, in seconds, then the last build. For that to work, a new data format is introduced in two steps. An SLO with an error budget tells us how much risk we can afford at the moment.'
    ],
    follow: [
      ['How do you change an API that old tabs still use?', 'Add the new field and accept both. The page sends its version with each request, so I see when the old ones have disappeared. Only then do I remove the old field.'],
      ['Do tests become unnecessary with this?', 'No. Tests find what one has thought of, before anybody sees it. The steps find what nobody has thought of, with little damage.'],
      ['What if two flags influence each other?', 'Avoid releasing both in the same area at the same time. If it cannot be avoided, test the four combinations that can occur.'],
      ['How does this work for a micro-frontend?', 'In the same way, but each part has its own flag and its own way back. The shell must cope if a part goes back by one version.'],
      ['Blue/green or canary?', 'Blue/green switches everybody at once and goes back in seconds. Canary begins with a few and also finds mistakes that only real visitors make. With large risks both together.'],
      ['What is trunk-based development?', 'Everybody merges small changes into `main` at least every day or two. Unfinished work is behind a flag that is off.'],
      ['Which numbers do you look at for a team?', 'The four DORA numbers: how often, how fast from commit to live, what share fails, and how quickly it is repaired.']
    ],
    quiz: [
      ['What is the difference between deploying and releasing?', 'Deployed code is on the server. Released code is seen by people.'],
      ['Why does everybody get a fixed place?', 'So that nobody jumps between old and new.'],
      ['When have you seen enough?', 'After enough cases, not after a certain time.'],
      ['The goal is 99.5 per cent with 8,000 attempts. How large is the budget?', '40 failures.'],
      ['What is deploy skew?', 'An old page in the browser talks to a new server.'],
      ['How do you introduce a new data format?', 'First read both and write the old one, later write the new one.'],
      ['Who sees the result of a dark launch?', 'Nobody. The new code runs along, but its result is thrown away and only compared.']
    ],
    takeaways: [
      'Deployed is not released.',
      'Silence means the old way.',
      'Count cases, not minutes.',
      'Open tabs run old code.',
      'The way back has to be practised.'
    ],
    figures: [
      {
        id: 'steps', viewBox: '0 0 360 180', title: 'From the server to everybody',
        desc: 'Deployed and off, team, 5 per cent, 25 per cent, all. The flag leads back at any time.',
        caption: 'After each step you compare and decide. The way back is always the same switch.',
        svg: `${[['off', 26, 'f-grey'], ['team', 44, 'f-blue'], ['5 %', 62, 'f-blue'], ['25 %', 84, 'f-blue'], ['all', 112, 'f-green']].map(([n, h, c], i) => B(8 + i * 70, 130 - h, 62, h, c, n)).join('')}${A('M340 146 V160 H39 V138')}${T(190, 176, 'flag off: back in seconds', 'd-dim d-small d-mid')}${T(66, 40, 'deployed once,', 'd-dim d-small d-mid')}${T(66, 58, 'released in steps', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'skew', viewBox: '0 0 360 170', title: 'A tab from yesterday',
        desc: 'Old page and new server.',
        svg: frames([
          ['Yesterday. The page and the server have the same version. Everything fits.', 'page: old', 'open since 5 PM', 'server: old', 'checkout-a1.js', 'f-green', 'it fits'],
          ['Today there is a deployment. The tab has not been reloaded.', 'page: old', 'still open', 'server: new', 'checkout-b2.js', 'f-yellow', 'nobody notices yet'],
          ['Now the person clicks on Checkout. The old page asks for its own file.', 'page: old', 'wants a1', 'server: new', 'has only b2', 'f-red', 'file not found'],
          ['If the old files stay on the server for weeks, the old tab goes on working.', 'page: old', 'wants a1', 'server: new', 'has a1 and b2', 'f-green', 'it fits']
        ].map(([t, a, a2, b, b2, c, n]) => [t, B(6, 30, 140, 62, 'f-blue', a, a2) + B(214, 30, 140, 62, c, b, b2) + A('M152 61 H208') + T(180, 136, n, 'd-bold d-mid')]))
      }
    ],
    demos: [
      {
        title: 'How many cases does it take?',
        intro: 'The old checkout succeeds in 90 per cent of the cases. Choose how good the new one really is, and let people in.',
        markup: `<div class="demo-controls"><label>New checkout <select class="ss-t"><option value="0.68">much worse: 68 per cent</option><option value="0.85">a little worse: 85 per cent</option><option value="0.9">just as good: 90 per cent</option></select></label><button type="button" class="ss-a" data-n="20">20 more people</button><button type="button" class="ss-a" data-n="500">500 more people</button></div><div class="demo-stage"><b class="ss-v"></b></div><p class="demo-readout ss-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let n, w;
          const judge = () => { if (n < 30) return 'wait'; const o = 3601 / 4002, f = (w + 1) / (n + 2), d = 3 * Math.sqrt(o * (1 - o) / 4002 + f * (1 - f) / (n + 2)); return o - f - d > 0 ? 'go back' : o - f + d < 0.03 ? 'go on' : 'wait'; };
          const draw = () => { G.put($('.ss-v'), n + ' people, ' + w + ' finished' + (n ? ' (' + Math.round(w / n * 100) + ' per cent)' : '')); const j = judge(); G.put($('.ss-r'), n ? 'Decision: ' + j + '.' + (j === 'wait' ? ' It could still be chance.' : '') : 'Nobody has seen it yet.'); };
          const reset = () => { n = w = 0; draw(); };
          for (const b of root.querySelectorAll('.ss-a')) b.addEventListener('click', () => { const p = +$('.ss-t').value; for (let i = 0; i < +b.dataset.n; i++) { n++; if (Math.random() < p) w++; } draw(); });
          $('.ss-t').addEventListener('change', reset); reset();
        },
        read: 'A large damage shows quickly. For a small one, and for a calm "go on", you need patience.'
      },
      {
        title: 'What do you do now?',
        intro: 'Four situations during a rollout. Choose the first step.',
        markup: `<div class="demo-stage"><b class="sw-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Flag off</button><button type="button" data-a="1">Wait</button><button type="button" data-a="2">Next step</button><button type="button" data-a="3">Last build</button><button type="button" class="sw-n">Next case</button></div><p class="demo-readout sw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['flag off', 'wait', 'the next step', 'the last build']; const Q = [['5 per cent, 12 cases, 2 of them failed.', 1, 'With 12 cases that can be chance. Look at the two failures all the same.'], ['25 per cent, 600 cases: 71 instead of 90 per cent succeed.', 0, 'That is no chance any more. Off in seconds, and search for the cause afterwards.'], ['The whole page stays white since the last deployment, and the change has no flag.', 3, 'Without a flag, the quickest way is the version before.'], ['25 per cent, 4,000 cases, both groups are equal, no unusual errors.', 2, 'The plan said so beforehand, so now go on.']]; let at = 0;
          const draw = () => { G.put($('.sw-q'), Q[at][0]); G.put($('.sw-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.sw-r'), (+b.dataset.a === a ? 'Right. ' : 'Better: ' + N[a] + '. ') + w); });
          $('.sw-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'First the damage away, then the cause.'
      }
    ],
    prereqs: [['frontend-error-monitoring', 'seeing which release brought an error'], ['real-user-monitoring', 'measuring with real visitors'], ['client-feature-flags-no-flicker', 'flags without a flash of the old page']],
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
      good: ['**Deployed is not released**: behind a flag, then team, 5, 25, 100 per cent. A fixed place for each person (hash of flag and id), an off switch, the old way if the service is silent, an end date. The plan comes before the start: what we look at (success, not only errors), when back, who decides. Compare in the same hours and **count cases**: a large damage shows after about a hundred, a small one after hundreds or thousands. An SLO of 99.5 per cent with 8,000 attempts = a budget of 40 failures.', '**Open tabs**: keep old files for weeks, APIs only add, otherwise save and reload **once**. **Back**: flag (seconds), last build (minutes). It only works if the data fits: first read both and write the old format, later write the new one, then tidy up. Practise it.'],
      code: { lang: 'js', tags: ['deployment', 'feature-flags', 'rollout', 'slo', 'rollback'], src: "// Same person, same place; the 5 per cent are contained in the 25.\nconst isOn = (flags, name, person) => {\n  const f = flags?.[name];\n  if (!f || f.off) return false;                       // silence = the old way\n  return f.team?.includes(person) || place(person, name) < (f.percent ?? 0);\n};\n\n// back | next | wait, both groups from the same hours\nfunction decide(old, fresh, { bearable = 0.03, sure = 3, least = 30 } = {}) {\n  if (Math.min(old.tried, fresh.tried) < least) return 'wait';\n  const share = g => (g.worked + 1) / (g.tried + 2);\n  const spread = g => share(g) * (1 - share(g)) / (g.tried + 2);\n  const worse = share(old) - share(fresh), doubt = sure * Math.sqrt(spread(old) + spread(fresh));\n  return worse - doubt > 0 ? 'back' : worse + doubt < bearable ? 'next' : 'wait';\n}\n\n// Open tab: the file is gone after a deployment\nasync function loadPart(load, { memory, save, reload }) {\n  try { return await load(); } catch (error) {\n    if (Date.now() - Number(memory.getItem('reloaded') ?? 0) < 60_000) throw error;   // no circle\n    memory.setItem('reloaded', String(Date.now()));\n    save(); reload();\n    return new Promise(() => {});\n  }\n}" }
    }
  });
})();
