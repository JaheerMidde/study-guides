(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: a clock on the left, orders per minute as a bar, one event.
  const fr = (time, orders, who, what, line, c = 'f-blue', k = 'd-dim') => `${B(14, 14, 120, 56, 'f-none', [time, 'd-bold'])}${T(152, 34, 'orders a minute', S)}<rect class="f-none" x="152" y="44" width="240" height="22" rx="4"/><rect class="${orders < 8 ? 'f-red' : 'f-green'}" x="152" y="44" width="${orders * 20}" height="22" rx="4"/>${T(402, 61, orders, 'd-bold d-small')}${T(706, 40, who, S + ' d-end')}${B(14, 86, 692, 42, c, [what, R])}${T(360, 156, line, k + ' d-small d-mid')}`;

  registerGuide('staff-incident-blameless-postmortem', {
    schema: 2,
    id: 'staff-incident-blameless-postmortem', track: 'staff', order: 7, level: 'Hard',
    title: 'Lead an incident and write a blameless postmortem',
    concepts: ['staff', 'reliability', 'observability', 'leadership'],
    verified: '2026-12-26',
    goal: 'It is Friday evening, 18:19. Coldharbour sells tickets for open-air concerts, and suddenly most customers cannot pay. Seventeen people write into four chats at the same time. Three are looking for the fault, two of them for the same one. The managing director asks every four minutes how long it will take. Nobody is leading. By the end of this guide you will be able to lead such an evening: stop the damage first and understand it afterwards, calm the others down with short messages, and on Tuesday hold a conversation after which the same thing does not happen again.',
    question: ['A large part of the customers cannot pay. You are the most experienced person who can be reached. What do you do in the next 30 minutes, and what do you do in the week after that?'],
    ask: [
      'What are the first **three things** you do?',
      'What do you say when somebody asks: "**When** will it work again?"',
      'How do you know that it is really **over**?',
      'Why is "we will be more careful" not a result?'
    ],
    plain: 'Something important is broken, and everybody is excited. How do you make sure that people can work again quickly? And how do you talk about it afterwards so that everybody tells you honestly what happened?',
    expects: [
      'That you **stop the damage** before you look for the cause.',
      'That **one** person leads and does not repair anything at the same time.',
      'That you promise the next **message** and not an end.',
      'That you ask **how** it was possible, and not who it was.',
      'That a few changes come out of it, with a name and a day.'
    ],
    words: [
      ['Incident', 'Something is broken now, people notice it, and it cannot wait until tomorrow.'],
      ['Level, severity', 'How bad it is. Level 1, or SEV1: many people cannot do what is most important.'],
      ['Incident commander', 'The person who leads. Decides and distributes, repairs nothing.'],
      ['Mitigate', 'Stop the damage, even if nobody knows the cause yet.'],
      ['Roll back', 'Go back to the last version that worked.'],
      ['Kill switch', 'A setting that turns off one single function, immediately.'],
      ['Status message', 'Who is affected, what is happening now, when the next message comes.'],
      ['Postmortem', 'The written review after an incident. Here simply: review.'],
      ['Blameless', 'One assumes that everybody did what looked sensible with what they knew.'],
      ['Contributing factor', 'One of several things that had to come together. Mostly there is not just one cause.'],
      ['MTTD, MTTR', 'The average time until one notices something, and until it works again.']
    ],
    prereqs: [['frontend-error-monitoring', 'how one finds out about faults at all'], ['shipping-safely', 'why there is a switch that one can turn back'], ['staff-influence-without-authority', 'how to lead without being the boss']],
    analogy: {
      title: 'water is running from the ceiling',
      paras: [
        'You come home and water is dripping from the kitchen ceiling. You could now find out which pipe it is, how old it is, and who fitted it. Or you go into the cellar and turn off the main tap. Everybody turns off the tap first. It is a nuisance, since now nobody has water. But the damage no longer grows, and you have time.',
        'A week later you ask why it took so long. Not because the plumber was bad. The main tap was behind the shelf, nobody but you knew where, and the smoke detector does not react to water. So you clear the shelf away, put up a sign, and buy a sensor for 15 pounds. "Everybody should look after the pipes better" would not have changed anything.'
      ]
    },
    figures: [
      {
        id: 'time', viewBox: '0 0 720 178', title: 'Where the 25 minutes went',
        desc: '17 minutes until somebody noticed, 4 until somebody led, 4 until it stopped. The largest part is noticing.',
        caption: 'Everybody wanted to talk about the faulty button. The picture shows something else: two thirds of the damage arose before anybody knew about it.',
        svg: `<rect class="f-red" x="20" y="40" width="462" height="46" rx="4"/>${T(251, 68, '17 min: nobody has noticed it', 'd-bold d-small d-mid')}<rect class="f-yellow" x="486" y="40" width="106" height="46" rx="4"/>${T(539, 60, '4 min', 'd-bold d-small d-mid')}${T(539, 76, 'who leads?', S + ' d-mid')}<rect class="f-green" x="596" y="40" width="106" height="46" rx="4"/>${T(649, 60, '4 min', 'd-bold d-small d-mid')}${T(649, 76, 'turned back', S + ' d-mid')}${['18:02', '18:19', '18:23', '18:27'].map((t, i) => T([20, 484, 594, 702][i], 30, t, M + (i === 3 ? ' d-end' : i ? ' d-mid' : ''))).join('')}${T(251, 112, '119 orders lost', 'd-bad d-small d-mid')}${T(539, 112, '28', 'd-bad d-small d-mid')}${T(649, 112, '28', 'd-bad d-small d-mid')}${T(360, 152, '7 orders a minute x 25 minutes = 175', S + ' d-mid')}`
      },
      {
        id: 'roles', viewBox: '0 0 720 214', title: 'Who does what',
        desc: 'Cecily leads and decides. Fitzroy and Roderick look and turn back. Ursula writes to everybody outside. One more person writes down times. All of it in one single channel. The managing director asks Ursula, not Fitzroy.',
        caption: 'With three people one person can do two things. Only leading and repairing do not go together.',
        svg: `${B(260, 14, 200, 54, 'f-blue', ['Cecily leads', 'd-bold d-small'], ['decides, repairs nothing', S])}${B(14, 116, 210, 54, 'f-green', ['Fitzroy, Roderick', 'd-bold d-small'], ['look, turn back', S])}${B(254, 116, 212, 54, 'f-grey', ['whoever is free', 'd-bold d-small'], ['writes down the times', S])}${B(496, 116, 210, 54, 'f-yellow', ['Ursula', 'd-bold d-small'], ['writes to everybody else', S])}${A('M300 68 L160 112')}${A('M360 68 V112')}${A('M420 68 L560 112')}${T(601, 200, 'the managing director asks here', 'd-dim d-small d-mid')}${T(119, 200, 'and does not disturb here', 'd-dim d-small d-mid')}`
      },
      {
        id: 'message', viewBox: '0 0 720 196', title: 'A status message, and what does not belong in it',
        desc: 'Left the good message: who is affected, what is happening now, next message at 18:40. Right: it will work in ten minutes; probably the database; sorry sorry.',
        caption: 'You can keep the promise of a next message. You cannot keep the promise of an end.',
        svg: `${B(14, 20, 340, 140, 'f-green')}${T(30, 46, 'About 6 of 10 customers cannot pay.', R)}${T(30, 64, 'who is affected', 'd-good d-small')}${T(30, 92, 'We are turning back a change.', R)}${T(30, 110, 'what is happening now', 'd-good d-small')}${T(30, 138, 'Next message: 18:40.', R)}${T(196, 138, 'when we speak again', 'd-good d-small')}${B(374, 20, 332, 140, 'f-red')}${T(390, 46, '"It will work in ten minutes."', R)}${T(390, 64, 'nobody knows that', 'd-bad d-small')}${T(390, 92, '"Probably the database."', R)}${T(390, 110, 'a guess that will be passed on', 'd-bad d-small')}${T(390, 138, '"Everything is fine again!"', R)}${T(594, 138, 'after 2 minutes', 'd-bad d-small')}`
      },
      {
        id: 'layers', viewBox: '0 0 720 212', title: 'Five things had to come together',
        desc: 'Button waits for a key press; test types; the week at 10 per cent was with regular customers; the switch goes to 100 with one click; the alarm only counts errors. An arrow passes through all five holes. One closed hole would have been enough.',
        caption: 'There is not one cause. Each of the five would have been harmless alone, and each one closed would have been enough. So choose the one that is easiest to close, and that also helps next time.',
        svg: `${[['button', 'waits for a key'], ['test', 'always types'], ['trial week', 'saved cards only'], ['switch', '10 to 100'], ['alarm', 'counts errors']].map(([a, b], i) => `<rect class="f-grey" x="${50 + i * 132}" y="24" width="96" height="56" rx="4"/><rect class="f-grey" x="${50 + i * 132}" y="112" width="96" height="56" rx="4"/>${T(98 + i * 132, 48, a, 'd-bold d-small d-mid')}${T(98 + i * 132, 188, b, S + ' d-mid')}`).join('')}${A('M14 96 H700', '-bad')}`
      },
      {
        id: 'ask', viewBox: '0 0 720 190', title: 'The same evening, asked about twice',
        desc: 'Who turned the switch? Roderick. Result: silence, and next time nobody says it. What did it look like to you at 18:02? A week at 10 per cent without an error. Result: the trial week measured the wrong people.',
        caption: 'The first question ends with a name. The second one ends with something that can be changed.',
        svg: `${B(14, 20, 220, 44, 'f-red', ['"Who was it?"', R])}${A('M234 42 H266', '-bad')}${B(270, 20, 130, 44, 'f-none', ['Roderick', R])}${A('M400 42 H432', '-bad')}${B(436, 20, 270, 44, 'f-red', ['next time nobody says it', R])}${B(14, 100, 220, 56, 'f-green', ['"What did it look like', R], ['to you at 18:02?"', R])}${A('M234 128 H266', '-good')}${B(270, 100, 130, 56, 'f-none', ['a week without', R], ['any error', R])}${A('M400 128 H432', '-good')}${B(436, 100, 270, 56, 'f-green', ['the trial week had', R], ['measured the wrong people', R])}`
      }
    ],
    steppers: [{
      id: 'night', viewBox: '0 0 720 170', title: 'Friday evening at Coldharbour, and the week after',
      desc: 'Seven frames with time, orders per minute and event. 18:02 the switch. 18:19 noticed. 18:23 somebody leads. 18:27 turned back. 18:43 over. Tuesday review. June: tried out.',
      svg: `<g class="step-frame" data-caption="Step 1, 18:02: Roderick turns the new payment form from 10 to 100 per cent. For a week there was no error. A sensible decision. From now on, of 12 orders a minute, only 5 come in.">${fr('18:02', 5, 'nobody knows yet', 'new payment form for everybody', 'no alarm: a grey button is not an error', 'f-yellow', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 2, 18:19: Ursula from support has the third letter with the same sentence: &quot;I cannot press Pay.&quot; It is pure chance that somebody is still there. 17 minutes have passed.">${fr('18:19', 5, 'Ursula', 'three letters: the button stays grey', '119 orders lost up to here', 'f-red', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3, 18:23: Cecily writes one sentence: &quot;Level 1, I am leading, everything in this channel.&quot; Fitzroy gets one task, Ursula another. The other fourteen may go back to their evening.">${fr('18:23', 5, 'Cecily', 'I am leading. Fitzroy: what has changed? Two minutes.', 'names instead of: can somebody look?')}</g>
        <g class="step-frame" data-caption="Step 4, 18:27: three things were changed in the last hours, the newest at 18:02. Nobody has understood yet why. Cecily: &quot;We are turning it back. Any strong objections?&quot; None. Done.">${fr('18:27', 5, 'Roderick', 'switch back to 10 per cent, cause unknown', 'the damage no longer grows', 'f-blue', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5, 18:43: from 18:28 on, 12 orders a minute have been coming in again, for a quarter of an hour. Only now does Cecily say: over. And thanks everybody by name.">${fr('18:43', 12, 'Cecily', 'usual orders for 15 minutes: it is over', 'not: the errors have stopped, but: people are buying', 'f-green', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6, Tuesday, 10:00: one hour for the review. Roderick tells first what it looked like at 18:02. In the end there are five factors and four changes, each with a name and a day.">${fr('Tuesday', 12, 'everybody who was there', 'five factors, four changes', 'nobody was asked who it was', 'f-green', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7, in June: on a quiet morning Fitzroy lets the orders fall on purpose, in the test system. The new alarm goes off after three minutes. Only now is the matter closed.">${fr('June', 12, 'Fitzroy', 'alarm tried out: 3 minutes instead of 17', 'a repair nobody has tried out is a hope', 'f-green', 'd-good')}</g>`
    }],
    bigPicture: [
      'An incident is two different tasks, and most people mix them up. On Friday it is about **time**: stop the damage, whatever the cause. On Tuesday it is about **understanding**: now there is as much time as you want. Whoever looks for the cause on Friday loses orders. Whoever is in a hurry on Tuesday loses the lesson.',
      { figure: 'time' },
      'At Coldharbour the picture surprised everybody. They had spoken for days about the grey button. But the button accounts for only one of the five factors, and the largest part of the time had passed before anybody knew anything. The most useful repair was not in the form. It was an alarm that counts orders instead of errors.'
    ],
    stepsIntro: ['Coldharbour, the people and the evening are invented. The four small programs for it are real and have six tests: finding suspects, saying when it is over, dividing up the time, and checking the list of changes. The rules for leading follow the published handbooks of Google and PagerDuty.'],
    steps: [
      {
        title: 'say that it is an incident, and who leads',
        body: [
          { stepper: 'night' },
          'One sentence is enough: "This is level 1. I am leading. Everything in this channel." You do not have to be the boss for this, and not the best expert either. Google gives three questions for when to do so: does a second team have to help? Do customers see it? Is it still unsolved after an hour of concentrated work? One yes is enough. If in doubt, declare it. Calling it off afterwards costs nothing.',
          { figure: 'roles' },
          'Whoever leads touches nothing. As soon as you are reading a log yourself, nobody has the overview. PagerDuty states it clearly: the incident commander does not carry out any repairs, look at any graphs or examine any logs.',
          'Give tasks to **one person by name, with a time**: "Fitzroy, please find out what has changed since 15:00. I will ask you in two minutes." Not: "Can somebody have a look?" Then either nobody looks or five people do.'
        ]
      },
      {
        title: 'ask what has changed',
        body: [
          'Most incidents begin with a change. So the first question is not "Where is the fault?" but "What was different shortly before?" `suspects` collects everything: releases, switches, settings of the CDN, scripts from other companies. The newest one before the beginning is at the top.',
          'You need such a list **before** the incident, in one place. If somebody has to ask in five teams at 18:23, it takes a quarter of an hour. And if nothing was changed, look at what changes by itself: certificates that run out, full disks, a date, much more traffic than usual.'
        ]
      },
      {
        title: 'stop the damage, without understanding it',
        body: [
          'Cecily had the switch turned back at 18:27, and nobody knew why the button stayed grey. That is right. Going back to what worked yesterday is almost always quicker and safer than a repair written in a hurry on a Friday evening. If it does not help, you have lost two minutes and ruled something out.',
          'Ask: "Any **strong** objections?" and wait briefly. Do not ask "Does everybody agree?". The first question brings out what matters, the second one brings a discussion.',
          'Before you turn something back, save what will be gone afterwards: a screenshot, the log, the number of the version. That takes 30 seconds and saves you an entire day later. But if every minute costs a lot, turn back first.',
          { callout: { kind: 'warn', paras: ['Not everything can be turned back. If the new version has already stored data that the old one cannot read, going back makes it worse. Then only the one function is switched off, or there is a small repair. Ask this question **before** each release, not on the evening itself.'] } }
        ]
      },
      {
        title: 'write short messages at fixed times',
        body: [
          { figure: 'message' },
          'Three lines: who is affected, what is happening now, when the next message comes. The third one is the most important. It means that nobody has to ask in between. If you write "18:40", then you write at 18:40, even if there is nothing new.',
          'Do not promise an end. "In ten minutes" is a guess, and after eleven minutes nobody believes you any more. If somebody insists: "I do not know yet. I will know more at 18:40."',
          'Write it for people who do not know the system. "The hydration of the payment widget fails" tells the support team nothing. "Six in ten cannot pay, tickets already bought are fine" they can pass on straight away.'
        ]
      },
      {
        title: 'only call it over when people can work again',
        body: [
          'Errors stopping is a bad sign for the end. They also stop when nobody comes any more. `overAt` therefore looks at what customers **do**: are the orders back at nine tenths of the usual number, and have they stayed there for 15 minutes? If they drop once in between, the counting begins from the start.',
          'After that comes the tidying up. Who was charged but got no ticket? Who wrote and is waiting for an answer? Which half-finished orders are still lying around? For customers the incident is over only when this is done.',
          'If it lasts longer than about two to four hours, hand over. Aloud and clearly: "Fitzroy, you are leading now, all right?" Tired people turn back the wrong version.'
        ]
      },
      {
        title: 'review: ask how, not who',
        body: [
          { figure: 'ask' },
          'Do it within a few days, as long as everybody still remembers. One hour, with those who were there. First the course of events with times, and everybody tells what they saw and knew at that time. **What they could know then**, not what we know today.',
          'John Allspaw wrote at Etsy why this has to happen without punishment: whoever expects a reprimand has no reason to give the details one needs in order to understand it. So the fault remains hidden, and it comes back, with the same person or with another.',
          { figure: 'layers' },
          'Then look for the factors, plural. With each one, ask: "What would have had to be different so that it does not happen, or that we notice it sooner, or that it hits fewer people?" And ask about luck. Ursula was still in the office by chance. That is not a good point, that is a hole.',
          'Blameless does not mean that nothing follows from it. Names may be in the review: "Roderick turned the switch at 18:02." That is a fact. "Roderick should have checked" is a judgement, and it does not help.'
        ]
      },
      {
        title: 'choose a few changes, and try them out',
        body: [
          '`weak` goes through the list. "Be more careful" is a wish: nothing is different tomorrow. "The team" as the owner is nobody. Without a day it will not happen. And at least one point should help you **notice sooner**, since that is what is forgotten most often.',
          'Rather four that get done than fourteen in a table. Put them where the normal work is, with a high priority, and look at them once a week until they are finished. Google writes that a postmortem that nobody has reviewed might as well not exist.',
          'And try the repair out. Let the orders fall in the test system. Does the alarm come? To whom? Does this person know what to do?',
          { table: { title: 'Weak and strong changes', head: ['Weak', 'Strong', 'What it changes'], rows: [
            ['"Watch the orders more closely"', 'Alarm when they are a third down for 3 minutes', '17 minutes become 3'],
            ['"No releases on Fridays"', 'Switches go 10, 50, 100, an hour apart', 'a tenth is affected instead of all'],
            ['"Test better"', 'A test in which the browser fills in the card', 'this fault does not come back'],
            ['"Better communication"', 'Support can wake the person on duty', 'no longer depends on chance'],
            ['"Training for Roderick"', 'Nothing. The next person would have done the same', '']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, divide your answer into two clearly separate parts: "First the evening, then the week after." Many tell only the first one. The second one shows whether somebody works at staff level.',
      'Say the first sentence that you would really write into the channel. "This is level 1, I am leading, everything here" is more convincing than any description of roles.'
    ],
    staffIntro: 'A staff-level answer adds four things: preparing before anything happens, protecting people, looking across many incidents, and deciding when a review is not worth it.',
    staffPoints: [
      { title: 'Prepare it, so that the evening is boring', body: [
        'What decides the evening is what exists on Thursday. A list of all changes in one place. A switch for each larger new function. A page with who leads, where one writes, and three ready-made messages. An alarm on what customers do, not only on errors. And practice: once in a quarter, somebody plays an incident for an hour, and a person leads who has never led before. Google advises using the process regularly, until it becomes second nature. A good side effect: small incidents are the best practice for large ones, so declare them too.'
      ] },
      { title: 'Protect the person who pressed the button', body: [
        'Roderick slept badly that weekend. Cecily rang on Saturday morning, before anybody wrote anything: "You took a sensible decision with what you knew. On Tuesday we need you, since nobody else can say what it looked like." At the review Roderick spoke first, and Cecily stopped the head of sales, who began with "How can somebody on a Friday". If the first sentence of blame remains without an answer, the review is over, whatever is written at the top of the document.',
        { callout: { kind: 'staff', paras: ['Tell of a mistake of your own first, a real one. "I brought down the search in my second year, on a Tuesday, with a comma." Whoever is senior decides by this what others will dare to tell.'] } }
      ] },
      { title: 'Look at twenty reviews at once', body: [
        'A single review explains a single evening. Twenty show a pattern. Put the three times next to each other: if noticing takes longest everywhere, another test in one team does not help, but an alarm that all teams can use does. Watch out for average values, since one long night distorts them all. Better: the middle one, and the three longest. And never make the number of incidents a goal. Then there will be fewer reports, and just as many incidents.'
      ] },
      { title: 'Not every incident deserves a review', body: [
        'Fix beforehand from when on you write one. Google names among others: noticeable failure beyond a threshold, any loss of data, a case in which somebody on duty had to intervene, and a failure of the monitoring. For everything smaller, three sentences in the channel are enough. And accept that some holes stay open. If closing it takes three months and it happens once in two years for five minutes, write that down as a decision, with the name of the person who made it. That is honest. A point which has been "in progress" for eleven months is not.'
      ] }
    ],
    walks: [
      { label: 'updates.txt: three messages (invented)', lang: 'text',
        code: `18:26  LEVEL 1, WE ARE WORKING ON IT
       Who is affected: about 6 of 10 customers cannot pay.
                        Tickets already bought are fine.
       Now:             we are turning back a change from 18:02.
       Next message:    18:40, also if there is nothing new.

18:40  LEVEL 1, LOOKS BETTER
       Who is affected: since 18:28 orders are coming in as usual.
       Now:             we are waiting to see whether it stays so.
       Next message:    18:55

18:47  OVER
       From 18:02 to 18:27 most customers could not pay.
       That is about 175 orders. Nobody was charged twice.
       Now:             support writes to the 31 who asked.
       What we learnt:  review on Tuesday, 10:00, open to everybody.`,
        notes: [
          'No cause, since none was known at 18:26. No end either.',
          '"Nobody was charged twice" had been checked. If you do not know it, write that you are checking it.'
        ] },
      { label: 'suspects.js and times.js: before and after', lang: 'js',
        code: `// What was changed shortly before it began? The newest change first.
// \`changes\` holds everything: releases, switches, the CDN, scripts of others.
export function suspects(changes, began, hours = 3) {
  return changes
    .filter(c => c.at <= began && c.at > began - hours * 60)
    .sort((a, b) => b.at - a.at)
    .map(c => ({ ...c, before: began - c.at }));
}

// Where did the time go? The longest part deserves the first repair.
export function parts({ began, noticed, led, stopped }) {
  const p = {
    'until somebody noticed': noticed - began,
    'until somebody led':     led - noticed,
    'until it stopped':       stopped - led,
  };
  if (Object.values(p).some(n => n < 0)) throw new Error('the times are in the wrong order');
  const longest = Object.keys(p).reduce((a, b) => (p[b] > p[a] ? b : a));
  return { ...p, together: stopped - began, longest };
}`,
        notes: [
          'The newest change is a suspect and not a culprit. Turning it back is the test.',
          '`longest` says where the first repair belongs. For this evening: until somebody noticed.'
        ] },
      { label: 'over.js: is it over?', lang: 'js',
        code: `// Is it really over? Not when the errors stop, but when the ORDERS
// are back, and have stayed there. No visitors, no errors.
export function overAt(minutes, { usual, quiet = 15, enough = 0.9 }) {
  let good = 0;
  for (const m of minutes) {
    const fine = m.orders >= usual * enough && m.errors <= 1;
    good = fine ? good + 1 : 0;
    if (good === quiet) return m.at;
  }
  return null;                       // not over yet
}`,
        notes: [
          'With zero visitors there are zero errors. That is why orders come first.',
          '`usual` must be the usual number for this hour and this weekday. On a Sunday night twelve would be a lot.'
        ] },
      { label: 'review.txt and review.js: the review', lang: 'text',
        code: `REVIEW: PAYING DID NOT WORK, FRIDAY 8 MAY, 18:02 TO 18:27 (UK TIME)

What people noticed
  The button "Pay" stayed grey when the browser had filled in the
  card by itself. About 7 of 12 orders a minute were lost, 175 in all.

What it consisted of
  - The button was waiting for a key to be pressed.
  - Our test types the card number. So it always pressed keys.
  - The week at 10 per cent was with regular customers. Their card
    is saved with us, they never see the field.
  - The switch goes from 10 to 100 with one click, at any time.
  - A grey button is not an error. So no alarm.

What went well    One person led. Switched back before we knew why.
Where we were     Ursula happened to be still in the office at 18:19.
lucky             The alarm for orders would have come at 20:00.

What we change                              who       by      helps
  Alarm: orders a third down for 3 minutes  Fitzroy   14 May  notice sooner
  Switches only go 10, 50, 100, an hour
    apart                                   Roderick  21 May  fewer affected
  Test the form filled in by the browser    Roderick  19 May  not again
  Support can wake the person on duty       Ursula    12 May  notice sooner

----------------------------------------------- review.js

const WISHES = /\\b(be (more )?careful|pay (more )?attention|remember to|try to|make sure|double.check)\\b/i;

// Is this list of actions worth anything? Returns what is missing.
export function weak(actions, people = []) {
  const found = [];
  for (const a of actions) {
    const say = why => found.push(\`\${a.what}: \${why}\`);
    if (WISHES.test(a.what)) say('a wish, not a change');
    if (!a.owner) say('nobody owns it');
    else if (/\\b(team|everybody|all)\\b/i.test(a.owner)) say('a group is nobody');
    if (!a.by) say('no day');
    if (people.some(p => a.what.includes(p))) say('names a person as the cause');
  }
  if (!actions.some(a => a.helps === 'notice sooner')) found.push('nothing helps you notice sooner');
  if (actions.length > 5) found.push(\`\${actions.length} actions: choose five\`);
  return found;
}`,
        notes: [
          'The program finds only the coarse mistakes. Whether a change is a good one, people have to decide.',
          'Roderick has taken on two of the four changes, voluntarily. Whoever was closest often knows best what helps.'
        ] }
    ],
    demos: [
      {
        title: 'When do you say that it is over?',
        intro: 'Go forward minute by minute and say "over" when you think it is right. After that you see what followed.',
        markup: `<div class="demo-controls"><label>Evening <select class="ov-k"><option value="0">A</option><option value="1">B</option><option value="2">C</option></select></label><button type="button" class="ov-n">Two minutes later</button><button type="button" class="ov-y">Say: over</button></div>
          <div class="demo-stage"><p class="ov-out"></p></div><p class="demo-readout ov-read" aria-live="polite"></p>`,
        css: '.ov-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s); let at = 0, said = null;
          const days = [
            { o: [5, 5, 8, 12, 12, 12, 11, 12, 12, 12, 12, 12, 12, 12, 12, 12, 11, 12], e: Array(18).fill(0), t: 'It stays good.' },
            { o: [5, 7, 12, 12, 12, 11, 5, 5, 6, 12, 12, 12, 11, 12, 12, 12, 12, 12], e: [0, 0, 0, 0, 0, 0, 9, 9, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0], t: 'After ten minutes the cache runs out, and it comes back.' },
            { o: [5, ...Array(17).fill(0)], e: [40, 30, ...Array(16).fill(0)], t: 'No errors, because the page no longer opens for anybody.' }];
          function right(d) { let g = 0; for (let i = 0; i < d.o.length; i++) { g = d.o[i] >= 10.8 && d.e[i] <= 1 ? g + 1 : 0; if (g === 8) return i; } return -1; }
          function show() { const d = days[+$('.ov-k').value], end = said === null ? at : d.o.length - 1; G.put($('.ov-out'), d.o.slice(0, end + 1).map((n, i) => `${String(i * 2).padStart(2)} min  orders ${String(n).padStart(2)}  errors ${String(d.e[i]).padStart(2)}  ${'█'.repeat(n)}${i === said ? '  <- over, you said' : ''}`).join('\n')); const r = right(d); G.put($('.ov-read'), said === null ? `Usual are 12 orders a minute. ${at === d.o.length - 1 ? 'The table ends here. Is it over?' : 'Go on, or say over?'}` : `${d.t} ${r < 0 ? 'It was never over.' : said >= r ? 'You had waited long enough.' : `Too early. The rule of 15 minutes says: from minute ${r * 2} on.`}`); $('.ov-n').disabled = said !== null || at === d.o.length - 1; $('.ov-y').disabled = said !== null; }
          $('.ov-n').addEventListener('click', () => { if (at < 17) at++; show(); }); $('.ov-y').addEventListener('click', () => { said = at; show(); }); $('.ov-k').addEventListener('input', () => { at = 0; said = null; show(); }); show();
        },
        read: 'In evening B many people say "over" after six minutes. In evening C look at the errors only, and then at the orders.'
      },
      {
        title: 'Is this change worth anything?',
        intro: 'Write down what is to change after an incident. The rules come from the last program.',
        markup: `<div class="demo-controls"><label>What <input type="text" class="wk-w" value="Be more careful with switches"></label><label>Who <input type="text" class="wk-o" value="the team"></label><label>By when <input type="text" class="wk-b" value=""></label></div>
          <p class="demo-readout wk-read" aria-live="polite"></p>`,
        css: '.wk-w{width:min(100%,26rem)}',
        js(root, G) {
          const $ = s => root.querySelector(s), wish = /\b(be (more )?careful|pay (more )?attention|remember to|try to|make sure|double.check)\b/i;
          function show() { const w = $('.wk-w').value.trim(), o = $('.wk-o').value.trim(), b = $('.wk-b').value.trim(), bad = []; if (!w) bad.push('nothing is written there yet'); if (wish.test(w)) bad.push('this is a wish: what is different tomorrow, even if everybody forgets it?'); if (!o) bad.push('nobody owns it'); else if (/\b(team|everybody|all)\b/i.test(o)) bad.push('a group is nobody: one name'); if (!b) bad.push('no day'); G.put($('.wk-read'), bad.length ? `Not yet: ${bad.join('; ')}.` : 'It can be done and checked. Does it also help you notice sooner?'); }
          for (const s of ['.wk-w', '.wk-o', '.wk-b']) $(s).addEventListener('input', show); show();
        },
        read: 'Turn it into a change that works even on a bad day: a setting, an alarm, a test. Then a name and a date.'
      }
    ],
    mistakes: [
      { wrong: 'Looking for the cause while customers cannot pay.', right: 'Turn back the last change first. The cause has time until Tuesday.' },
      { wrong: 'Leading and repairing at the same time.', right: 'Whoever leads touches nothing.' },
      { wrong: '"Can somebody have a look?"', right: 'One name, one task, one time.' },
      { wrong: '"It will work in ten minutes."', right: '"Next message at 18:40."' },
      { wrong: 'Calling it over as soon as the errors stop.', right: 'Usual orders for a quarter of an hour.' },
      { wrong: 'One single "root cause".', right: 'Five factors. Close the ones that also help next time.' },
      { wrong: '"We will be more careful."', right: 'A change with a name, a day and a trial.' }
    ],
    say: [
      'I separate the evening from the week after. In the evening it is about stopping the damage. I say in one sentence that this is an incident and that I am leading, and collect everybody in one channel. I hand out tasks by name and with a time, and I repair nothing myself.',
      'The first question is: what has changed? The newest change is turned back, even if nobody understands the cause yet. Meanwhile one person writes short messages: who is affected, what is happening now, when the next message comes. I never promise an end.',
      'It is over when customers can do their thing again as usual, and that for a quarter of an hour. Errors stopping is not enough, since they also stop when nobody comes any more.',
      'A few days later comes the review, without blame. I ask what it looked like at that time, and look for several factors, not for one cause. The result is a handful of changes with a name and a day, and at least one of them helps us to notice sooner. And we try it out.'
    ],
    follow: [
      ['Two people want to lead, or your boss interferes. What do you do?', 'Ask, clearly and aloud: "Are you taking over the lead?" If the answer is yes, hand over properly, with everything you know, and tell everybody. If it is no, thank the person and go on. Both are fine, only the state in between is dangerous. PagerDuty has a set question for exactly this. If the boss needs information, say who writes the messages and when the next one comes. If the boss gives instructions to individual people past you, say it briefly afterwards in private, not in the channel.'],
      ['Turning back did not help. What now?', 'Then this change was not it, or not alone. Say so aloud, so that nobody goes on building on it. Next in the list, but at the same time split up: one person goes on turning back, another looks at where the failure begins. For all or only some? Which browser, which country, signed in or not? The narrowest group shows the direction. And consider whether you can go round the damage: switch off the new form, show a telephone number, put a queue in front. Give each attempt a time limit, or else you will dig in the wrong place for an hour.'],
      ['What if it really was one person’s mistake?', 'Everybody makes mistakes, every day. The interesting question is why this one reached the customers. If one click is enough to do great damage, the click is badly built. Whoever sits there tomorrow will press it too. It is different if somebody acted on purpose or ignores the same agreement again and again. That is a conversation between two people with the manager, and it does not belong in the review. It is needed rarely. And if one does it in the review, one gets no honest answers for the next two years.'],
      ['Are the "five whys" a good method?', 'They are a good beginning, since they take you away from the first answer. But they lead along **one** line to one cause, and five people arrive at five different ends. Real incidents have branches. So I ask at each point: "What else had to be there for this to happen?" And rather "how" than "why": "Why did you turn the switch?" sounds like an accusation. "How did it come about that the switch was turned at 18:02?" brings the story with the trial week.'],
      ['The team has no time for the changes from the review. What do you do?', 'Then there were probably too many of them. Take the one that would save the most minutes, and calculate: "This alarm takes one day. With it, on Friday 17 minutes would have become 3. That is about 98 orders." This is a sentence with which a product manager can work. The rest I write down honestly as not planned, with a name. What I do not accept is a list on which everything is important and nothing happens. If the same thing occurs a second time, the old review lies on the table, and then it gets done quickly.']
    ],
    quiz: [
      ['What comes first: finding the cause or stopping the damage?', 'Stopping the damage, mostly by turning back the last change.'],
      ['What does the person who leads not do?', 'Repair, read logs, look at graphs.'],
      ['What do you promise in a status message?', 'The time of the next message, never the end.'],
      ['Why is "no more errors" not proof that it is over?', 'There are also none if nobody can open the page any more.'],
      ['What does blameless mean?', 'One assumes that everybody did what looked sensible with what they knew, and looks for what can be changed.'],
      ['25 minutes: 17 until noticed, 4 until led, 4 until stopped. What do you improve first?', 'Noticing, for example with an alarm on the orders.'],
      ['What does a useful change need?', 'It has to be a real change, with one name, one day, and somebody has to try it out.']
    ],
    takeaways: [
      'First the tap, then the pipe.',
      'One person leads and touches nothing.',
      'What has changed? Turn that back.',
      'Promise the next message, not the end.',
      'Over means: people can do their thing again, for a quarter of an hour.',
      'Ask what it looked like back then.',
      'Several factors, few changes.',
      'Noticing sooner is mostly the best repair.'
    ],
    related: ['beh-production-incident', 'shipping-safely', 'frontend-error-monitoring', 'staff-influence-without-authority', 'migration'],
    staff: [
      'Practise once a quarter, with somebody leading who has never led.',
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
      good: [
        '**The evening:** declare it in one sentence ("Level 1, I am leading, everything here"). Whoever leads repairs nothing and hands out tasks by name and with a time. First question: what has changed? Turn the newest change back **before** you understand it. Messages: who is affected, what now, **next message at 18:40**, never a promised end. Over = usual orders for 15 minutes, not "no more errors".',
        '**The week after:** a blameless review: what did it look like **then**? Several contributing factors, not one root cause, and where were we lucky? Divide the time into noticing, leading, stopping, and repair the longest part first. Few changes, each with one name, one day, tried out. "Be more careful" is a wish.'
      ],
      code: { lang: 'text', tags: ['staff', 'incident', 'postmortem', 'leadership'], src: 'FIRST SENTENCE\n  This is level 1. I am leading. Everything in this channel.\n\nTASKS\n  Fitzroy: what has changed since 15:00? I will ask you in 2 minutes.\n  Ursula:  first message to everybody at 18:26.\n  "We are turning it back. Any strong objections?"\n\nMESSAGE\n  Who is affected:  about 6 of 10 customers cannot pay.\n  Now:              we are turning back a change from 18:02.\n  Next message:     18:40, also if there is nothing new.\n\nREVIEW (within a few days)\n  Times:    noticed after 17, led after 4, stopped after 4 minutes\n  Factors:  what had to come together? What was luck?\n  Changes:  what | one name | one day | notice sooner / fewer affected / not again\n  Check:    tried out on ...' }
    }
  });
})();
