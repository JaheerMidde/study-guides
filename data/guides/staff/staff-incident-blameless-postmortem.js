(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('staff-incident-blameless-postmortem', {
    schema: 3,
    id: 'staff-incident-blameless-postmortem',
    track: 'staff',
    order: 7,
    level: 'Hard',
    title: 'Lead an incident and write a blameless postmortem',
    concepts: ['staff', 'reliability', 'observability', 'leadership'],
    verified: '2026-12-29',
    goal: 'After this guide you can lead a team through a serious outage, and afterwards learn from it without looking for someone to blame.',
    ask: ['How many people are affected, and by what?', 'What has changed in the past hours?', 'Who leads, and who writes the messages?', 'By what do we recognise that it is really over?'],
    plain: 'Friday, 6 PM. In the shop, paying does not work any more. In the chat 14 people write at the same time: "Is it the bank?" "I am looking at the logs." "Did someone change something?" Three repair the same thing, nobody informs support, and the boss asks every two minutes when it will be finished. All of them are good at their work. What is missing is someone who **leads**, and an order in which you do things.',
    start: {
      know: 'You know that errors are reported automatically, and that you can switch a new version back.',
      need: 'Separate two times. **In the evening** only one thing counts: that it stops, even if nobody understands why. **In the week after** you find out how it could happen. Anyone who mixes the two looks for causes while customers cannot pay.'
    },
    words: [
      ['Incident', 'Something works so badly that people have to drop everything else.'], ['Severity', 'How bad it is, in levels. Level 1 is the worst.'], ['Incident commander', 'Anyone who leads. This person repairs nothing.'], ['Mitigation', 'Stop the damage, even without understanding it.'], ['Rollback', 'Back to the previous version.'], ['Status message', 'Short, at fixed times: who is affected, what is happening.'], ['Postmortem', 'The review afterwards, in writing.'], ['Blameless', 'It asks "how?", not "who?".'], ['Contributing factor', 'One of several things that made it possible.'],
      ['MTTD', 'Mean time to detect: how long until someone notices it.'],
      ['MTTR', 'Mean time to recover: how long until it works again.']
    ],
    big: [
      { figure: 'two' },
      { ordered: ['Declare it, and lead.', 'What has changed?', 'Stop the damage.', 'Short messages.', 'When is it over?', 'The review without blame.'] }
    ],
    lesson: [
      {
        title: 'Declare it, and lead',
        body: [
          { word: ['Incident', 'Say it aloud, in one sentence: "This is an incident of level 1. I am leading. Everything goes into this channel."'] },
          { word: ['Severity', 'Agree on the levels **beforehand**, by what people cannot do any more:'] },
          { table: { title: 'Three levels', head: ['Level', 'Example', 'What happens'], rows: [
            ['1', 'nobody can pay', 'wake people up, at once'],
            ['2', 'search is slow for many', 'today, in working hours'],
            ['3', 'a picture is missing', 'on the list']
          ] } },
          { word: ['Incident commander', 'Anyone who leads keeps the overview and hands out tasks. They look at **no** code. As soon as you begin to repair, nobody leads any more.'] },
          { play: { id: 'level', title: 'Try it: which level?', js: "function level({ share, canPay, minutes }) {\n  if (!canPay && share >= 5) return 1;\n  if (share >= 20 || (!canPay && share > 0)) return 2;\n  return 3;\n}\nconsole.log('60 % cannot pay:      level', level({ share: 60, canPay: false }));\nconsole.log('30 % have slow search: level', level({ share: 30, canPay: true }));\nconsole.log('1 % cannot pay:        level', level({ share: 1, canPay: false }));\nconsole.log('2 % miss a picture:    level', level({ share: 2, canPay: true }));", task: 'Why is it better to declare one level too high than one too low?' } },
          'And hand out tasks by **name** and with a time. Not "Can someone have a look?", but: "Ravi, what has gone live since 3 PM? I will ask you in two minutes."',
          { think: { q: 'You are the only one there who knows the payment code. Should you lead?', a: 'No, then you are needed for repairing. Say: "I know the code. Asha, are you leading?" And wait for the clear yes.' } }
        ]
      },
      {
        title: 'What has changed?',
        body: [
          'Not "What is the cause?" but: "What has **changed**?" Systems that worked yesterday rarely break by themselves.',
          'Collect everything of the past hours, and not only new versions: settings, switches, texts, certificates that have expired, a partner, advertising that brings many people.',
          { play: { id: 'changes', title: 'Try it: put the changes beside the start', js: "const start = 18.05;                                          // 6:03 PM, errors begin\nconst changes = [\n  { at: 11.0, what: 'text in the help' }, { at: 15.5, what: 'version 42 of the search' },\n  { at: 18.03, what: 'switch: new payment page for all' }, { at: 18.2, what: 'server restarted (already a reaction)' },\n];\nfor (const c of changes.filter(c => c.at <= start).sort((a, b) => b.at - a.at)) console.log(((start - c.at) * 60).toFixed(0).padStart(4), 'minutes before:', c.what);", task: 'The last change before it is the first suspect. Why does this not prove anything?' } },
          { think: { q: 'Where should all changes be written automatically?', a: 'In one single channel: releases, switches, settings, texts. Then the question is answered in ten seconds and not after 15 minutes of asking around.' } }
        ]
      },
      {
        title: 'Stop the damage',
        body: [
          { word: ['Mitigation', 'Now turn back the most suspicious change, **although** you do not yet understand it. If it was wrong, you have lost two minutes. If it was right, hundreds of people can pay again.'] },
          { word: ['Rollback', 'For this it has to be easy: a switch or a button. If going back takes 40 minutes, that is already the first point for the review.'] },
          { stepper: 'evening' },
          'Say it before you do it: "We are turning back the payment page. Any strong objection?" Silence is a yes.',
          { play: { id: 'cost', title: 'Try it: understand first, or stop first?', js: "const perMinute = 12;                                         // people who cannot pay\nconst understand = 35, back = 3, right = 0.7;                  // minutes, minutes, chance that it was that\nconst first = understand * perMinute;\nconst stop = back * perMinute + (1 - right) * understand * perMinute;\nconsole.log('first understand, then repair:', first, 'people');\nconsole.log('first turn back:              ', Math.round(stop), 'people on average');", task: 'How small may `right` become so that turning back is still the better way?' } },
          { think: { q: 'Before the server is restarted: what do you still save quickly?', a: 'Logs and a picture of the curves, if it takes seconds. A restart wipes out the traces. But do not let customers wait for it.' } }
        ]
      },
      {
        title: 'Short messages',
        body: [
          { word: ['Status message', 'One person writes, at **fixed times**, always the same three things:'] },
          { ordered: ['**Who is affected**: "About 6 of 10 customers cannot pay."', '**What we are doing**: "We are turning back a change."', '**When the next message comes**: "At 6:40 PM."'] },
          'Never promise an end: "It will work in ten minutes" is wrong nearly every time, and afterwards nobody believes the next message. A time for the next **message** you can always keep.',
          { play: { id: 'message', title: 'Try it: good or bad?', js: "function check(text) {\n  const missing = [];\n  if (!/\\d/.test(text)) missing.push('no number');\n  if (!/next message/i.test(text)) missing.push('when does the next one come?');\n  if (/will work|soon|in \\d+ minutes it/i.test(text)) missing.push('a promise that you cannot keep');\n  return missing.length ? missing.join(', ') : 'good';\n}\nconsole.log(check('We have problems, it will work again soon.'));\nconsole.log(check('6 of 10 customers cannot pay. We are turning back a change. Next message at 6:40 PM.'));", task: 'It is 6:40, and there is nothing new. What do you write?' } },
          { think: { q: 'The boss keeps writing questions into the working channel. What do you do?', a: 'Point them to the messages: "Next one at 6:40, there you will find everything." If they give orders to single people, ask clearly: "Are you taking over the lead?"' } }
        ]
      },
      {
        title: 'When is it over?',
        body: [
          'The errors have gone to zero. Finished? Careful: errors also stop when **nobody comes any more**.',
          'So it is over when people can do again what they want: as many orders per minute as usual, and that for 15 minutes.',
          { play: { id: 'over', title: 'Try it: is it over?', js: "const usual = 12;                                             // orders per minute on a Friday\nfunction over(last15) {\n  const orders = last15.reduce((s, m) => s + m.orders, 0) / last15.length, errors = last15.reduce((s, m) => s + m.errors, 0);\n  if (orders >= usual * 0.9) return 'over: ' + orders.toFixed(1) + ' orders per minute, ' + errors + ' errors';\n  return errors === 0 ? 'NOT over: no errors, but only ' + orders.toFixed(1) + ' orders' : 'NOT over: ' + errors + ' errors';\n}\nconsole.log(over(Array(15).fill({ orders: 2, errors: 0 })));\nconsole.log(over(Array(15).fill({ orders: 11.6, errors: 0 })));", task: 'Where could the visitors in the first case have gone?' } },
          'Then a last message: it is over, since when, and when the review takes place. And say thank you to everybody. Nobody looks for the deeper cause at 10 PM.',
          { demo: 0 },
          { think: { q: 'What do you do on the same evening for the review?', a: 'Ten minutes: write down the times and who did what, as long as everybody still remembers. After the weekend half of it is gone.' } }
        ]
      },
      {
        title: 'Two numbers over the year',
        body: [
          'One incident tells a story. Twenty of them show whether you are getting better. For this there are two well-known numbers:',
          { word: ['MTTD', '"Mean time to detect." From the **beginning** of the damage until someone notices it.'] },
          { word: ['MTTR', '"Mean time to recover." From the beginning until people can work again. Some count only from noticing it. So always say which one you mean.'] },
          { play: { id: 'mttr', title: 'Try it: calculate both', task: 'Leave out the longest incident. How much do the numbers change?', js: "const incidents = [                               // minutes after the beginning\n  { name: 'payment',  noticed: 17, stopped: 24, by: 'customers' },\n  { name: 'pictures', noticed: 2,  stopped: 9,  by: 'alarm' },\n  { name: 'search',   noticed: 3,  stopped: 31, by: 'alarm' },\n  { name: 'sign-in',  noticed: 65, stopped: 78, by: 'customers' },\n];\nconst mean = list => list.reduce((a, b) => a + b, 0) / list.length;\nconst middle = list => { const s = [...list].sort((a, b) => a - b); return (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2; };\nconst detect = incidents.map(i => i.noticed), recover = incidents.map(i => i.stopped);\nconsole.log('until noticed: mean', mean(detect).toFixed(1), '| middle one', middle(detect), 'minutes');\nconsole.log('until it works: mean', mean(recover).toFixed(1), '| middle one', middle(recover), 'minutes');\nconsole.log('noticed by customers first:', incidents.filter(i => i.by === 'customers').length, 'of', incidents.length);\nconsole.log('share of the time before anybody knew:', Math.round(mean(detect) / mean(recover) * 100) + ' %');" } },
          'Read the last two lines. More than half of the time passed before anybody knew of it! Then it helps little to become faster at repairing. The better investment is an alarm that watches what people **do**: orders per minute, and not only whether the server answers.',
          'And look at the difference between the mean and the middle one. A single bad incident pulls the mean far up. With four incidents a year both numbers are only a hint. So never promise "We will halve the MTTR". Better: "In the next incident of this kind we notice it within two minutes."',
          { think: { q: 'The MTTR rises, although the team has become better. How can this be?', a: 'The small, quickly repaired incidents no longer happen at all. Only the difficult ones remain, and they take longer. So look at the number and the damage as well.' } }
        ]
      },
      {
        title: 'The review without blame',
        body: [
          { word: ['Postmortem', 'A few days later you sit down together and write down what happened.'] },
          { word: ['Blameless', 'The rule: everybody acted sensibly with what they **knew at that moment**. So not "Why did you press the switch?", but "What did the page show when you pressed it?"'] },
          'This is not only kindness. Anyone who fears blame keeps quiet, and next time you do not learn of the most important thing.',
          { word: ['Contributing factor', 'And do not look for **the** cause. There are always several, and if one had been missing, it would have turned out all right:'] },
          { list: ['The switch applied to everybody at once.', 'The test system had other data.', 'The alarm came after 17 minutes.', 'Only one person knew how to go back.'] },
          { play: { id: 'time', title: 'Try it: where did the time go?', js: "const t = { began: 0, noticed: 17, declared: 26, stopped: 31, over: 46 };\nconst phases = { 'notice it': t.noticed - t.began, 'begin to lead': t.declared - t.noticed, 'stop it': t.stopped - t.declared, 'be sure': t.over - t.stopped };\nfor (const [what, min] of Object.entries(phases)) console.log(what.padEnd(14), String(min).padStart(2), 'min', '#'.repeat(min));", task: 'Which change would have saved the most? Not \"which mistake was the worst\".' } },
          'At the end come two or three changes, each with **one name and one day**, and someone tries them out. "We will be more careful" is a wish and no change.',
          { demo: 1 },
          { think: { q: 'The alarm now comes after one minute. How do you know that this is true?', a: 'By trying it: on a quiet morning, announce it, break payment on the test system, and stop the time.' } }
        ]
      },
      {
        title: 'How do you run the hour?',
        body: [
          'A good review does not come by itself. If everybody just talks, after ten minutes someone asks "Who approved this?", and then nobody says anything any more. A plan for sixty minutes:',
          { table: { title: 'One hour', head: ['Minutes', 'What', 'Sentence for it'], rows: [
            ['5', 'the rule', '"Everybody did what seemed sensible with what they knew at that time."'],
            ['15', 'the course of events, only facts and times', '"What did you **see** at 6:10?"'],
            ['20', 'what made it possible?', '"What would have made it easier?"'],
            ['15', 'at most three changes, name and day', '"Which one would have saved the most minutes?"'],
            ['5', 'what went well', '"What do we want to keep?"']
          ] } },
          'The most useful question is "What did you see?" and not "Why did you do that?". "Why" forces people to defend themselves. "What did you see" brings out that the screen showed green while nobody could pay. **This** is the thing to repair.',
          { lines: { title: 'Turn sentences round', lang: 'text', rows: [
            ['"Tom did not test it."', 'Blame. After this Tom will say nothing any more.'],
            ['"Why did the test system not show the mistake?"', 'The same event, and suddenly there is something to repair.'],
            ['"The alarm was ignored."', 'Also blame, only without a name.'],
            ['"The alarm came 40 times that week. How should you recognise the real one?"', 'Now everybody sees that there were too many alarms.']
          ] } },
          'And afterwards? Send the document to everybody, also to those who were not there. Other teams have the same gap and do not know it yet. Put the three changes into the normal plan, not into a list of their own. A list of its own is never opened again.',
          { think: { q: 'Someone from management wants to know the name of the person responsible. What do you say?', a: '"One person pressed the button. The system allowed it to hit everybody at once. If we name the person, next time we will hear of it later." And offer the three changes instead.' } }
        ]
      }
    ],
    deeper: [
      { title: 'And if it really was a mistake by one person?', body: [
        'Then the question is: why was **one** mistake enough? People make mistakes each day. A good system catches them. If someone has acted against the rules on purpose, that is another conversation, and not in the review.'
      ] },
      { title: 'Turning back did not help', body: [
        'Say it at once, and go on to the next suspect. Set yourself a time beforehand: "If the errors have not halved by 6:30, it was not that."'
      ] },
      { title: 'It takes a long time', body: [
        'After about four hours hand over the lead, with everything you know, in two minutes and in writing. Tired people make the second incident.'
      ] },
      { title: 'What was lucky?', body: [
        'Ask that in every review: "Asha happened to be still in the office." Luck is a gap for which one has not yet paid.'
      ] }
    ],
    walk: [
      'A sheet for the evening. Print it out:',
      { code: { label: 'evening.txt', lang: 'text', src: "FIRST SENTENCE\n  This is level 1. I am leading. Everything goes into this channel.\n\nTASKS (name, task, time)\n  Ravi:  what has changed since 3 PM? I will ask in 2 minutes.\n  Meena: writes the messages. The first one at 6:26 PM.\n  Tom:   can you turn it back? What would be needed?\n\nSTOP IT\n  We are turning back ... Any strong objection?\n  If the errors have not halved by ..., it was not that.\n\nMESSAGE\n  Who is affected: ...    Now: ...    Next message at ...\n\nOVER\n  Usual number of orders for 15 minutes. Last message. Review on ...\n  Write down the times now. Thank everybody." } },
      'And for the week after, a small program that calculates the times:',
      { code: { label: 'review.js', lang: 'js', src: "// events: [{ at: '18:03', what: 'began' | 'noticed' | 'declared' | 'stopped' | 'over' | any text }]\nconst minutes = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };\nconst ORDER = ['began', 'noticed', 'declared', 'stopped', 'over'];\n\nexport function phases(events) {\n  const at = Object.fromEntries(events.filter(e => ORDER.includes(e.what)).map(e => [e.what, minutes(e.at)]));\n  const missing = ORDER.filter(w => !(w in at));\n  if (missing.length) throw new Error(`Missing: ${missing.join(', ')}`);\n  const list = ORDER.slice(1).map((what, i) => {\n    let took = at[what] - at[ORDER[i]];\n    if (took < 0) took += 24 * 60;                                       // over midnight\n    return { what, took };\n  });\n  return { list, longest: list.reduce((a, b) => (b.took > a.took ? b : a)).what };\n}\n\nexport function openActions(actions) {                                    // what is still only a wish?\n  return actions.filter(a => !a.who || !a.until || !a.tried).map(a => {\n    const need = [!a.who && 'a name', !a.until && 'a day', !a.tried && 'a trial'].filter(Boolean);\n    return `${a.what}: needs ${need.join(', ')}`;\n  });\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['longest', 'Begin with the longest phase, not with the most embarrassing one.'],
        ['!a.tried', 'A change that nobody has tried is a hope.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Looking for the cause while customers cannot pay.', right: 'First turn back, then understand.' },
      { wrong: 'Leading and repairing at the same time.', right: 'Anyone who leads touches no code.' },
      { wrong: '"Can someone have a look?"', right: 'A name, a task, a time.' },
      { wrong: '"It will work again in ten minutes."', right: '"Next message at 6:40 PM."' },
      { wrong: 'One guilty person, and "we will be more careful".', right: 'Several factors, and changes with a name and a day.' },
      { wrong: 'Only getting faster at repairing.', right: 'First look where the time goes. Often more than half passes before anybody notices it.' }
    ],
    say: [
      'I separate the evening from the week after. In the evening it is about stopping the damage. I say in one sentence that it is an incident and that I am leading, and hand out tasks by name. I repair nothing myself.',
      'The first question is what has changed. The newest change is turned back, even if nobody understands the cause yet. One person writes short messages at fixed times, without a promise.',
      'It is over when as many people as usual can do what they want, for a quarter of an hour. No errors is not enough.',
      'A few days later comes the review without blame: what did it look like at that moment? We look for several factors, see where the time went, and decide on a few changes with a name and a day, and try them out.'
    ],
    follow: [
      ['What if two people want to lead?', 'Ask aloud: "Who is leading?" Both are all right. Only nobody or both at once is dangerous.'],
      ['How do you practise something like this?', 'Once every three months, one hour: someone plays the incident from a list, on the test system. The new ones lead, the experienced ones are silent.'],
      ['Who reads the review?', 'Everybody in the company may. Other teams often have the same gap. This is also why it must not name anybody as guilty.'],
      ['Nobody has time for the changes. What do you do?', 'Take the one that would have saved the most minutes, and calculate: "One day of work, and on Friday 200 people more could have paid."'],
      ['What are MTTD and MTTR?', 'The mean time until an incident is noticed, and the mean time until people can work again. I look at both, because a long MTTD needs better alarms, a long MTTR needs a quicker way back.'],
      ['How do you prevent blame in a review?', 'I ask "What did you see?" instead of "Why did you do that?", begin with facts and times, and end with at most three changes with a name and a day.']
    ],
    quiz: [
      ['What does anyone who leads not do?', 'Repair anything.'],
      ['What is the first question?', 'What has changed?'],
      ['Do you turn back before you understand it?', 'Yes.'],
      ['Which three things are in a message?', 'Who is affected, what is happening, when the next one comes.'],
      ['When is it over?', 'When as many people as usual get through, for 15 minutes.'],
      ['What does "blameless" mean?', 'You ask how it could happen, and not who it was.'],
      ['An incident begins at 6:00, is noticed at 6:17 and stopped at 6:24. Which times are these?', 'Seventeen minutes until detection, 24 until recovery.']
    ],
    takeaways: [
      'First stop it, then understand it.',
      'One leads and does not repair.',
      'Promise a message, never an end.',
      'No errors is not the same as good.',
      'How, not who.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 160', title: 'Two different jobs',
        desc: 'Evening stop; week after understand.',
        caption: 'At least one night passes in between. Nobody understands complicated things at 10 PM.',
        svg: `${B(8, 16, 160, 60, 'f-red', 'the evening', 'stop it')}${B(192, 16, 160, 60, 'f-blue', 'the week after', 'understand it')}${['lead, by name', 'turn back', 'messages'].map((x, i) => T(88, 102 + i * 20, x, 'd-dim d-small d-mid')).join('')}${['how, not who', 'several factors', 'few changes'].map((x, i) => T(272, 102 + i * 20, x, 'd-dim d-small d-mid')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'evening', viewBox: '0 0 360 130', title: 'Friday evening, minute by minute',
        desc: 'Orders line drop; declared; turned back; normal.',
        svg: frames([['6:03 PM', 'M20 40 H90 L110 92 H140', '', 'The orders collapse. An alarm reports it only later.'], ['6:20 PM', 'M20 40 H90 L110 92 H190', 'declared', 'Declared as an incident. One leads, the others get tasks.'], ['6:25 PM', 'M20 40 H90 L110 92 H220', 'turned back', 'The newest change is turned back. Nobody has understood it yet.'], ['6:45 PM', 'M20 40 H90 L110 92 H220 L250 42 H340', 'over', 'As many orders as usual, for a quarter of an hour. Now it is over.']].map(([h, d, r, t]) => [t, `<path class="d-line d-dash" d="M20 40 H340"/>${T(300, 30, 'usual', 'd-dim d-small d-mid')}${L(d)}${T(60, 122, h, 'd-dim d-small d-mid')}${r ? T(250, 122, r, 'd-bold d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'You are leading',
        intro: 'What is the best next step?',
        markup: `<div class="demo-stage"><p><b class="yl-q"></b></p></div><div class="demo-controls"><button type="button" class="yl-a" data-i="0"></button><button type="button" class="yl-a" data-i="1"></button><button type="button" class="yl-n">Next</button></div><p class="demo-readout yl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['14 people are writing at the same time.', ['"I am leading. Ravi, what has changed?"', 'Read along until it becomes clear.'], 0, 'Someone has to say it. Even if it is only you.'], ['You think that you have seen the bug in the code.', ['Correct it quickly yourself.', 'Tell someone by name, and go on leading.'], 1, 'As soon as you are in the code, nobody leads.'], ['A switch was turned two minutes before the start. Nobody knows whether it is connected.', ['Turn it back.', 'First find out how it is connected.'], 0, 'Two minutes against half an hour.'], ['The boss: "When will it work?"', ['"In ten minutes, I think."', '"I do not know yet. Next message at 6:40."'], 1, 'Promise only what you can keep.'], ['No more errors. Orders: 2 per minute instead of 12.', ['It is over.', 'Not over. Where are the people?'], 1, 'Perhaps they do not even get to the payment page.']]; let at = 0;
          const draw = () => { G.put($('.yl-q'), Q[at][0]); root.querySelectorAll('.yl-a').forEach((b, i) => { b.textContent = Q[at][1][i]; }); G.put($('.yl-r'), 'Moment ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('.yl-a')) b.addEventListener('click', () => { const [, , a, w] = Q[at]; G.put($('.yl-r'), (+b.dataset.i === a ? 'Yes. ' : 'Better the other one. ') + w); });
          $('.yl-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'None of the good answers contains a technical explanation.'
      },
      {
        title: 'Blame, or question?',
        intro: 'Sentences from a review. Do they belong in it?',
        markup: `<div class="demo-stage"><b class="bq-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Belongs in it</button><button type="button" data-a="0">Say it differently</button><button type="button" class="bq-n">Next</button></div><p class="demo-readout bq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['"Tom forgot to test it."', 0, 'Rather: "The test system did not contain this case."'], ['"The switch applied to all visitors at once."', 1, 'A factor that you can change.'], ['"We must be more careful."', 0, 'Rather: "By Friday Meena adds a second confirmation."'], ['"The alarm came after 17 minutes."', 1, 'A number, and a clear starting point.'], ['"The root cause was human error."', 0, 'This ends the thinking exactly where it should begin.'], ['"We were lucky that Asha was still there."', 1, 'An honest sentence that shows a gap.']]; let at = 0;
          const draw = () => { G.put($('.bq-q'), Q[at][0]); G.put($('.bq-r'), 'Sentence ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.bq-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'It does belong in it. ' : 'Better differently. ')) + w); });
          $('.bq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'A test: could the person concerned read the sentence aloud without swallowing?'
      }
    ],
    prereqs: [['frontend-error-monitoring', 'how you learn of errors'], ['shipping-safely', 'why there is a switch to turn back'], ['staff-influence-without-authority', 'leading without being the boss']],
    related: ['beh-production-incident', 'shipping-safely', 'frontend-error-monitoring', 'staff-influence-without-authority', 'migration'],
    staff: [
      'Practise once a quarter, with someone leading who has never led.',
      'Speak to the person who pressed the button before anybody else writes.',
      'Read twenty reviews together and look for the longest time.',
      'Leaving a hole open is all right, as a decision with a name.'
    ],
    sources: [
      ['Google SRE Book: Managing incidents', 'https://sre.google/sre-book/managing-incidents/'],
      ['Google SRE Book: Postmortem culture', 'https://sre.google/sre-book/postmortem-culture/'],
      ['Google SRE Workbook: a bad and a good postmortem', 'https://sre.google/workbook/postmortem-culture/'],
      ['PagerDuty: Incident commander training', 'https://docs.pagerduty.com/ops-guides/incident-response-guide/incident-commander'],
      ['PagerDuty: Incident response guide', 'https://docs.pagerduty.com/ops-guides/incident-response-guide'],
      ['Etsy, John Allspaw: Blameless postmortems', 'https://www.etsy.com/codeascraft/blameless-postmortems'],
      ['Atlassian: Incident communication best practices', 'https://www.atlassian.com/blog/statuspage/incident-communication-best-practices']
    ],
    portal: {
      good: ['**The evening:** declare it in one sentence ("Level 1, I am leading, everything here"). Anyone who leads repairs nothing and hands out tasks by name and with a time. First question: what has changed? Turn back the newest change **before** you understand it. Messages: who is affected, what now, **next message at 6:40 PM**, never a promised end. Over = the usual number of orders for 15 minutes.', '**The week after:** a review without blame: what did it look like **at that moment**? Several contributing factors and not one root cause. Divide the time into noticing, leading, stopping, and begin with the longest part. A few changes, each with a name, a day and a trial. "Be more careful" is a wish.'],
      code: { lang: 'text', tags: ['staff', 'incident', 'postmortem', 'leadership'], src: "FIRST SENTENCE\n  This is level 1. I am leading. Everything goes into this channel.\n\nTASKS (name, task, time)\n  Ravi:  what has changed since 3 PM? I will ask in 2 minutes.\n  Meena: writes the messages. The first one at 6:26 PM.\n\nSTOP IT\n  We are turning back ... Any strong objection?\n  If the errors have not halved by ..., it was not that.\n\nMESSAGE\n  Who is affected ... | Now ... | Next message at ...\n\nREVIEW (some days later)\n  What did it look like at that moment? Which factors? Where were we lucky?\n  Change | one name | one day | tried out on" }
    }
  });
})();
