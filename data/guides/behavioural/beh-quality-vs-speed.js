(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the day, two bars (must be right / may be simple), who knows, a note.
  const fr = (when, right, simple, says, note) => `${T(12, 22, when, 'd-warn')}${T(12, 54, 'must be right', S)}<rect class="f-none d-line" x="140" y="38" width="568" height="24" rx="8"/>${right ? B(140, 38, right * 5.68, 24, ok) : ''}${T(12, 90, 'may be simple', S)}<rect class="f-none d-line" x="140" y="74" width="568" height="24" rx="8"/>${simple ? B(140, 74, simple * 5.68, 24, ye) : ''}${B(12, 112, 696, 34, bl, [says, 'd-small'])}${T(12, 176, note)}`;

  registerGuide('beh-quality-vs-speed', {
    schema: 2,
    id: 'beh-quality-vs-speed', track: 'behavioural', order: 10, level: 'Medium',
    title: 'A tight-deadline trade-off: quality versus speed',
    concepts: ['trade-offs', 'technical debt', 'planning'],
    verified: '2026-12-26',
    goal: 'A riding club wants the results of its tournament online. The day is fixed, and there are three weeks for something that needs six. Milena, an invented developer, has to decide what may be simple, and what may not under any circumstances. By the end of this guide you will be able to tell such a story in about two minutes: how you separated the two, who agreed to the shortcut, what it cost, and whether you really paid it back. And you will have a small check that reminds you of it.',
    question: ['Tell me about a time you had to choose between quality and speed.'],
    ask: [
      'What did you **leave out**, and what did you refuse to leave out?',
      'By what did you **decide** it?',
      '**Who** knew about the shortcut and agreed?',
      'Did you ever go **back** and repair it?'
    ],
    plain: 'The thing is there on the day. Where a mistake would hurt somebody, there is none. And where it was only simple, it says so somewhere, with a day on which it will get better.',
    expects: [
      'That you do not see it as "good or quick", but ask: good **where**?',
      'That you name one thing that you would **not** give up.',
      'That the reason for the date is understandable.',
      'That somebody who bears the consequences **agreed**.',
      'That the shortcut had a **border**: works for this, not for that.',
      'An honest end about paying it back, also if it was late.'
    ],
    words: [
      ['Trade-off', 'More of the one costs some of the other.'],
      ['Shortcut', 'A simpler way, taken on purpose, with a known price.'],
      ['Sloppiness', 'The same, but without purpose, and without anybody knowing it.'],
      ['External quality', 'What users notice: works, is quick, is pleasant.'],
      ['Internal quality', 'What only developers notice: easy to understand and to change.'],
      ['Blast radius', 'How many people a mistake hits, and how hard.'],
      ['Non-negotiable', 'What stays, no matter how little time there is.'],
      ['By hand', 'A person does it for the time being, and not the program.'],
      ['Technical debt', 'Work that you put off, and that costs a little more each week.'],
      ['Paying back', 'Doing later what was left out.'],
      ['Feature flag', 'A switch with which one can turn something off again.'],
      ['Trial run', 'Trying it out with old or invented data, before it counts.'],
      ['Trigger', 'A sign at which you act earlier than planned.'],
      ['Rollback', 'Going back to the last state that worked.']
    ],
    prereqs: [
      ['beh-push-back-scope', 'taking things out, before one becomes less careful'],
      ['staff-tech-debt-business', 'what it costs to put things off'],
      ['star', 'the shape of a story']
    ],
    analogy: {
      title: 'cooking for thirty guests',
      paras: [
        'In two hours, thirty people are coming, and there is food for twelve. A good cook does not do **everything** a little worse. The cook decides. The starter is bread and olives. The napkins are made of paper. The dessert comes from the shop, and it says so. But the chicken gets its full time in the oven, and the hands are washed, even if the bell is already ringing. With raw chicken, one does not save time.',
        'And the one guest with the nut allergy is asked **twice**. The next day, nobody talks about the napkins. But if somebody had ended up in hospital, nobody would say: "Well, you only had two hours." Afterwards the cook writes something on the calendar: buy proper napkins, before the next party. Not "some time".'
      ]
    },
    figures: [
      {
        id: 'piles', viewBox: '0 0 720 250', title: 'One question makes two piles',
        desc: 'At the top the question: what happens if it is wrong? Left pile, must be right: ranking, prize money, who may change results, usable with a screen reader. Right pile, may be simple: design, start list by hand, photos none, corrections by telephone. Below across both: always, a way back and a copy of the results.',
        caption: 'Not "how much time does it take?", but "**what happens if it is wrong**?" The first question comes afterwards.',
        svg: `${B(180, 10, 360, 36, ye, ['What happens if it is wrong?', 'd-bold'])}${A('M260 48 L200 70')}${A('M460 48 L520 70')}${B(12, 74, 340, 122, ok)}${T(182, 96, 'must be right', 'd-bold d-mid')}${['ranking, also with equal times', 'prize money, to the cent', 'who may change results', 'usable with a screen reader'].map((s, i) => T(182, 120 + i * 21, s, 'd-small d-mid')).join('')}
          ${B(368, 74, 340, 122, gr)}${T(538, 96, 'may be simple', 'd-bold d-mid')}${['one design, from last year', 'start list pasted by hand', 'no photos', 'corrections by telephone'].map((s, i) => T(538, 120 + i * 21, s, 'd-small d-mid')).join('')}${B(12, 206, 696, 34, bl, ['always: a way back in one minute, and a copy of the results each evening', 'd-small'])}`
      },
      {
        id: 'spread', viewBox: '0 0 720 206', title: 'A little worse everywhere, or simple in one place?',
        desc: 'Two pictures with five bars each. Above, everything at sixty percent: ranking, money, design, list, photos. Below: ranking and money at a hundred percent, design and list at thirty, photos zero. The work is the same.',
        caption: 'The upper picture comes into being by itself, if nobody **decides**.',
        svg: `${['ranking', 'money', 'list', 'design', 'photos'].map((s, i) => T(205 + i * 111, 18, s, S + ' d-mid')).join('')}${T(12, 64, 'nobody decided', 'd-bold')}${[60, 60, 60, 60, 60].map((h, i) => `<rect class="f-none d-line" x="${157 + i * 111}" y="28" width="96" height="70" rx="6"/><rect class="${i < 2 ? bad : gr}" x="${157 + i * 111}" y="${98 - h * 0.7}" width="96" height="${h * 0.7}" rx="6"/>`).join('')}
          ${T(12, 152, 'decided', 'd-bold')}${[100, 100, 60, 40, 0].map((h, i) => `<rect class="f-none d-line" x="${157 + i * 111}" y="114" width="96" height="70" rx="6"/>${h ? `<rect class="${i < 2 ? ok : gr}" x="${157 + i * 111}" y="${184 - h * 0.7}" width="96" height="${h * 0.7}" rx="6"/>` : ''}`).join('')}${T(12, 202, 'the same amount of work', S)}`
      },
      {
        id: 'price', viewBox: '0 0 720 196', title: 'What does the shortcut cost, and when?',
        desc: 'A time line. In April saves 10 days. In May costs 4 days for paying it back. In between, half an hour for each tournament. If it is not paid back: half an hour each time, and at the second tournament on the same day it breaks.',
        caption: 'A shortcut is a loan. Before you take it, say the **sum**, the day, and what happens if you do not pay.',
        svg: `${B(12, 40, 200, 56, ok, ['now', S], ['saves 10 days', 'd-bold'])}${A('M218 68 H250')}${B(258, 40, 200, 56, ye, ['each tournament', S], ['half an hour by hand', 'd-small'])}${A('M464 68 H496')}${B(504, 40, 204, 56, bl, ['by 14 May', S], ['costs 4 days', 'd-bold'])}${T(12, 22, 'if it is paid back', S)}
          <path class="d-line" d="M12 116 H708"/>${T(12, 138, 'if not', S)}${B(258, 128, 450, 46, bad, ['by hand for ever, and it breaks when two', 'd-small'], ['tournaments run on the same day', 'd-small'])}`
      },
      {
        id: 'agree', viewBox: '0 0 720 184', title: 'Who has to know about it?',
        desc: 'Three boxes. Nobody knows: it is a surprise and belongs to you alone. The team knows: they can help. The person who bears the consequences knows and has agreed: a decision. Under it the sentence that makes it one.',
        caption: 'The difference between a **trade-off** and a trick is one talk of five minutes.',
        svg: `${[['nobody', 'a surprise,', 'and it is yours alone', bad], ['the team', 'can help,', 'but not decide', ye], ['the one who bears it', 'has said yes:', 'a decision', ok]].map(([a, b, c, f], i) => B(12 + i * 236, 12, 224, 96, f, [a, 'd-bold'], [b, 'd-small'], [c, 'd-small'])).join('')}${T(12, 140, '"This saves two weeks now, and costs us four days in May.', 'd-text')}${T(12, 164, 'It works for one tournament, and not for two at the same time. All right?"', 'd-text')}`
      },
      {
        id: 'arc', viewBox: '0 0 720 172', title: 'Sorting and doing are the middle',
        desc: 'A bar divided by the words of the example: headline 31, situation 41, how I sorted 55, what I did 76, who knew about it 40, result 37, today 19. Together 299 words, about two minutes and ten seconds.',
        caption: 'If "who knew about it" is missing, it is a story about **luck**.',
        svg: `${[['headline', 31, gr], ['situation', 41, gr], ['sorted', 55, ok], ['did', 76, bl], ['who knew', 40, ye], ['result', 37, ok], ['today', 19, gr]].reduce(([o, x], [t, n, f], i) => { const w = n * 2.28; return [o + B(x, 36, w - 3, 50, f, [String(n), 'd-bold']) + T(x + w / 2, i % 2 ? 128 : 106, t, 'd-small d-mid'), x + w]; }, ['', 18])[0]}${T(12, 22, 'words for each part', S)}${T(12, 162, '299 words, about two minutes and ten seconds', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'weeks', viewBox: '0 0 720 190', title: 'Three weeks, and the two months after',
      desc: 'Seven frames with two bars, how far the part that must be right has come and how far the simple part. The strict part is begun first and is ready before the simple one. Then the trial with old lists, the tournament, the late paying back.',
      svg: `<g class="step-frame" data-caption="Step 1: two piles, on one sheet. Nothing has been written yet.">${fr('Friday, 2 April', 0, 0, '"What happens if it is wrong?"', 'It took an hour, and it was the most important hour of the three weeks.')}</g>
        <g class="step-frame" data-caption="Step 2: Rosalind says yes to the shortcut, with its price and its border.">${fr('the same day', 0, 0, '"Saves two weeks, costs four days in May. All right?" "All right."', 'It is written down, with a day and a name.')}</g>
        <g class="step-frame" data-caption="Step 3: first the strict part. So the time runs out at the photos, and not at the money.">${fr('week 1', 80, 0, 'ranking and prize money, with tests', 'Whoever begins with the pretty part is quick at the wrong end.')}</g>
        <g class="step-frame" data-caption="Step 4: the trial run with three old tournaments from paper. One place is wrong.">${fr('week 2', 100, 40, 'two riders with the same time, and only one second place', 'Found in the club house, and not in front of 600 people.')}</g>
        <g class="step-frame" data-caption="Step 5: the simple part, really simple. Nobody misses the photos.">${fr('week 3', 100, 100, 'one design, the list by hand, no photos', '"Could we just quickly add…?" "After the 24th, gladly."')}</g>
        <g class="step-frame" data-caption="Step 6: the tournament. The ranking is right, and two names are spelt wrongly.">${fr('Saturday, 24 April', 100, 100, '58 riders, each result within two minutes', 'The mistakes happened where they were allowed to happen.')}</g>
        <g class="step-frame" data-caption="Step 7: the paying back, three weeks too late. Milena says so, without being asked.">${fr('4 June', 100, 100, 'the list now comes from the federation by itself', 'The days had not been in the calendar. Since then, they are.')}</g>`
    }],
    bigPicture: [
      'The question sounds as if there were a scale with "good" at one end and "quick" at the other. If you answer on this scale, you lose either way. "I never make compromises" sounds as if you had never had a date. "We just hacked it together" sounds as if you would do it again.',
      'The way out is a second question: good **where**? One thing consists of twenty parts, and they do not all need the same care. Somebody with experience does not spread the lack evenly, but puts it where it hurts nobody.',
      { figure: 'piles' },
      'And one more thing is often confused. If one works carelessly on the **inside**, one is not quicker, at least not for long. Martin Fowler writes that the loss often shows up within weeks and not only after months. So it is mostly wiser to build **less** than to build worse.'
    ],
    stepsIntro: [
      'First take something out. What is left goes into two piles. Then one person has to say yes to it.'
    ],
    steps: [
      {
        title: 'choose a story with a real border',
        body: [
          'It needs a date that one can understand: a tournament, a holiday, a new law. "My boss wanted it on Friday" is not enough. And it needs one thing on which you did **not** save. Without it, it is only a story about hurry.',
          'It is also good if somebody could have been harmed: money, data, health, exclusion. It does not have to be dramatic. Wrong prize money in front of 600 people is unpleasant enough.',
          'Before that, one step that belongs to another guide: did everything on the list have to be there at all? In our example, photos were left out completely. What is not built needs no quality.'
        ]
      },
      {
        title: 'show by what you sorted',
        body: [
          'Say the question aloud, in the interview too: "I asked: what happens if it is wrong?" Then two examples, one for each pile. If the page is ugly, nobody is harmed. If the ranking is wrong, somebody gets the wrong money.',
          { figure: 'spread' },
          'Some things **always** belong in the left pile: money, personal data, who may do what, what cannot be undone, and whether people with a screen reader or a keyboard can use it. The last one is often forgotten. To shut somebody out is no saving, it is a decision against people.',
          'And two things are never saved on, because they make everything else less dangerous: a way back, and a copy of the data.'
        ]
      },
      {
        title: 'build the strict part first',
        body: [
          'The order protects you. If the time runs out, it runs out at the **end**. Whoever begins with the design is standing there on the last evening with the money.',
          'Milena wrote tests for the ranking, and then did something that is worth telling: three old tournaments, calculated again from the paper lists. In one of them, the place of two riders with the same time was wrong. This took half a day, and it was the best half day of the three weeks.',
          'Such a trial with real, old data is possible nearly everywhere: old invoices, old orders, last year’s registrations.'
        ]
      },
      {
        title: 'make the simple part really simple',
        body: [
          'A half-built machine is worse than none. Pasting a list by hand is **honest**: everybody sees how it works, and it cannot break secretly at night. A connection to the federation that is only half finished would have been the opposite.',
          'Ask for each thing: can a person do it for now? For 60 riders, that is half an hour. For 6,000 it would not be possible. So write the border next to it: "Holds for one tournament at a time."',
          'The simple part also gets an understandable error message. This takes five minutes, and it saves you a telephone call on the day.'
        ]
      },
      {
        title: 'get a yes from the person who bears it',
        body: [
          { figure: 'agree' },
          'Not from your colleague at the next desk, but from the person who has to live with it. In their words, with a price: "This saves two weeks now, and costs us four days in May. And it works for one tournament, not for two at the same time."',
          { figure: 'price' },
          'If you do not say it, you are carrying a risk that does not belong to you. And the person who asked for the date gets the impression that everything was easily possible. The next date will then be even tighter.',
          'But do not offer everything for sale. "Shall we leave out the tests for the prize money?" is not a question for Rosalind. This you know better, so do not ask it, but say how long it takes **with** them.'
        ]
      },
      {
        title: 'write down the way back',
        body: [
          'Four things: what, until when, who, and a sign at which you do it earlier. In the program, the shortcut stands as one line in a fixed form, and a small check looks for it in each build. If the day has passed, the build turns red. Then nobody has to remember it.',
          'A note without a day is not a plan. In most projects, there are dozens of "TODO", and nobody knows who meant them.',
          { figure: 'arc' }
        ]
      },
      {
        title: 'tell honestly how it ended',
        body: [
          { stepper: 'weeks' },
          '"The connection came in June, three weeks later than promised." This half sentence is worth more than a smooth ending. Because the interviewer knows how it goes with paying back, and has probably asked for exactly that reason.',
          'If you never paid it back, say so too, and why. Perhaps it turned out that by hand was enough. Then it was a very good shortcut. Or it was forgotten. Then say what came of it, and what you do differently today.',
          'The last sentence should be a habit. "I enter the days for the paying back in the calendar before we start."'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'May I save on this?' },
      { table: { title: 'A list for the first hour', head: ['The thing', 'If it is wrong', 'Pile'], rows: [['money, prices, places', 'somebody loses something', 'must be right'], ['personal data, passwords', 'cannot be taken back', 'must be right'], ['deleting something', 'cannot be taken back', 'must be right'], ['keyboard, screen reader, contrast', 'somebody is shut out', 'must be right'], ['look, animation, icons', 'it is less pretty', 'may be simple'], ['speed for 60 people', 'nobody notices it', 'may be simple'], ['a report that is read once a month', 'one can calculate it by hand', 'may be simple'], ['neat code in a trial that is thrown away', 'nobody, if it is **really** thrown away', 'may be simple']] } },
      'Beware of the last line. The trial that "will be thrown away" is the most long-lived kind of program there is.',
      { callout: { kind: 'staff', paras: ['Interviewers like to add: "And if there had been only one week?" Do not answer with more hours. Answer with the piles: "Then the results would have come from a sheet of paper, photographed, and online. But the ranking would still have been calculated twice."'] } }
    ],
    staffIntro: 'With more responsibility, you decide less yourself. You see to it that others can take shortcuts without breaking their necks.',
    staffPoints: [
      { title: 'Lay down the red pile once for all', body: [
        'If each team has to think anew about what must be right, somebody will get it wrong at eleven at night. So write down half a page for everybody: what we never save on, no matter who is asking. Money, access, personal data, deleting, people who use a keyboard or a screen reader, a way back. It should be short, so that one can know it by heart. And it helps the youngest most, because they can point to it when somebody senior pushes.'
      ] },
      { title: 'Make the right thing the quick one', body: [
        'When does somebody leave out tests? When it takes half a day to write the first one. So the best answer to "quality or speed" is often to make the good way shorter: a template with login, tests and a way back already in it. Then nobody has to choose. A story at this level goes: "I noticed that three teams took the same shortcut. So the detour was too long, and I shortened it."'
      ] },
      { title: 'Count how often it is urgent', body: [
        'One tight date is a story. Five in a row are a pattern. Then talk no more about the individual shortcut, but about where the dates come from. Collect them: which ones were fixed, which were only wished, how many shortcuts have been paid back? If of eleven only two were, you need no opinion any more, you have a list. With it, you go to the people who make the dates, and offer to be there earlier.'
      ] },
      { title: 'Stand in front of it when it goes wrong', body: [
        'If a shortcut that you had agreed to breaks, somebody will ask who wrote it. The answer is: "I agreed to it, and I would like to explain why." If you do not do this once, your people will never again tell you about a shortcut. They will still take them, but in secret. And for the review afterwards, the note is worth a lot: what did we know, what did we expect, was the border right?'
      ] }
    ],
    walks: [
      { label: 'spoken.txt: the whole answer (invented)', lang: 'text',
        code: `[HEADLINE]
"We got the results of a riding tournament online in three weeks
and not in six, by being very strict in one place and very simple in
all of the others."

[THE SITUATION]
"I was building the page for a riding club. The tournament was on a
fixed day, 24 April, and we had three weeks. Rosalind, who organises
it, wanted the start list, the results after each ride, photos and
the prize money."

[HOW I SORTED]
"I did not ask what is quick and what is good. I asked: what happens
if it is wrong? If the page is ugly, nobody is harmed. If the
ranking is wrong, somebody gets the wrong prize money, in front of
600 people. So there were two piles: must be right, and may be
simple."

[WHAT I DID]
"The ranking and the money I built as if we had all the time in the
world, with tests, and I calculated three old tournaments again from
the paper lists. In one of them, my place for two riders with the same
time was wrong. The rest became simple. No photos. One design. And
the start list was pasted in by hand, in place of the connection to
the federation, which would have cost two weeks."

[WHO KNEW ABOUT IT]
"I told Rosalind: this saves two weeks now, and costs us four days in
May. And it works for one tournament, not for two at the same time.
Rosalind agreed, and we wrote it down with a day: 14 May."

[RESULT]
"On the day, 58 riders started, and each result was online within two
minutes. The ranking was right. Two names were spelt wrongly, because
of the pasting. The connection came in June, three weeks later than
promised."

[WHAT I DO TODAY]
"Today I enter the days for the paying back in the calendar before we
start, and not after it."`,
        notes: [
          '299 words, about two minutes and ten seconds at 140 words a minute.',
          'The question "what happens if it is wrong?" is spoken aloud. It is what remains in the memory.',
          'Two things went wrong, and both are said: the names, and the late connection.'
        ] },
      { label: 'weak.txt: the same three weeks, without a decision (invented)', lang: 'text',
        code: `"We had a crazy deadline, so we had to cut corners. We skipped the
tests and just hacked it together. It worked in the end. Of course it
was not clean, but sometimes you have to be pragmatic. We always
wanted to clean it up later, but then there were other things."`,
        notes: [
          'What was protected? Nothing is mentioned.',
          '"Other things" is the most common ending of such stories. That is why everybody recognises it.'
        ] },
      { label: 'note.txt: the shortcut on half a page (invented)', lang: 'text',
        code: `SHORTCUT: THE START LIST IS PASTED BY HAND

Decided   2 April, Rosalind and Milena
Saves     about 10 working days now
Costs     about 4 days later, and half an hour for each tournament
Holds for one tournament at a time, about 60 riders
Breaks if two tournaments run at the same time, or the list changes
          on the day
Paid back by 14 May, Milena. The four days are in the calendar.
Sign      if we paste more than twice on one day, we bring it forward`,
        notes: [
          '"Holds for" and "breaks if": with this, somebody else can judge the risk too.',
          'The sign at the end helps when it turns out differently from what was expected.'
        ] },
      { label: 'ranking.js: here nothing was saved on', lang: 'js',
        code: `// Who gets the prize money? This part was never allowed to be "simple for now".
// ride: { rider, faults, time, out }   out: eliminated or given up
export function ranking(rides) {
  const done = rides.filter(r => !r.out).sort((a, b) => a.faults - b.faults || a.time - b.time);
  const list = done.map(r => ({ ...r }));
  list.forEach((r, i) => { const above = list[i - 1]; r.place = above && above.faults === r.faults && above.time === r.time ? above.place : i + 1; });
  return [...list, ...rides.filter(r => r.out).map(r => ({ ...r, place: null }))];
}

// Two on one place share the money of both places. In cents, and not one cent is lost.
export function prizes(places, money) {                              // money: [50000, 30000, 20000] in cents, first place first
  const paid = places.filter(r => r.place).map(r => ({ ...r, cents: 0 })), groups = Map.groupBy(paid, r => r.place);
  for (const [place, group] of groups) {
    const pot = money.slice(place - 1, place - 1 + group.length).reduce((a, b) => a + b, 0), each = Math.floor(pot / group.length);
    group.forEach((r, i) => { r.cents = each + (i < pot - each * group.length ? 1 : 0); });
  }
  return paid;
}`,
        notes: [
          'Two on the same place share the money of both places, and the next place is left out.',
          'It calculates in cents. With euros and commas, a cent is soon missing.'
        ] },
      { label: 'shortcuts.mjs: a reminder that cannot be overlooked', lang: 'js',
        code: `// node shortcuts.mjs folder : every shortcut has a day. When the day has passed, the build turns red.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const FORM = /SHORTCUT until (\\d{4}-\\d\\d-\\d\\d) \\(([^,)]+)[^)]*\\): (.+)/g, LOOSE = /\\b(?:TODO|FIXME|HACK)\\b.*/g;

export function findShortcuts(files, today) {                         // files: [[name, text]]
  const found = files.flatMap(([file, text]) => [...text.matchAll(FORM)].map(([, until, who, what]) => ({ file, until, who, what, days: Math.round((Date.parse(until) - Date.parse(today)) / 86_400_000) })));
  const loose = files.flatMap(([file, text]) => [...text.matchAll(LOOSE)].map(([line]) => ({ file, line: line.trim() })));
  return { found: found.sort((a, b) => a.days - b.days), late: found.filter(s => s.days < 0), loose };
}

if (import.meta.main) {
  const folder = process.argv[2] ?? '.', files = readdirSync(folder, { recursive: true }).filter(f => /\\.[jt]sx?$/.test(f) && !/node_modules|\\.test\\./.test(f)).map(f => [f, readFileSync(join(folder, f), 'utf8')]);
  const { found, late, loose } = findShortcuts(files, new Date().toISOString().slice(0, 10));
  for (const s of found) console.log(\`\${s.days < 0 ? 'LATE ' : 'open '} \${s.until}  \${s.who}  \${s.file}: \${s.what}\`);
  if (loose.length) console.log(\`and \${loose.length} without a day and a name\`);
  process.exitCode = late.length ? 1 : 0;
}`,
        notes: [
          'In our example folder, it said: open 2027-05-14 Milena start-list.js, with the reason behind it.',
          'A red build because of a day is annoying, and that is the intention. Whoever needs more time changes the day, and everybody sees it.'
        ] },
      { label: 'quality.test.js: both piles, tested differently', lang: 'js',
        code: `// @vitest-environment node
import { expect, test } from 'vitest';
import { prizes, ranking } from './ranking.js';
import { readList } from './start-list.js';
import { findShortcuts } from './shortcuts.mjs';

const ride = (rider, faults, time, out) => ({ rider, faults, time, out });
const places = list => ranking(list).map(r => [r.rider, r.place]);

test('fewer faults first, then the quicker one', () => expect(places([ride('A', 4, 61.2), ride('B', 0, 70.1), ride('C', 0, 68.9)])).toEqual([['C', 1], ['B', 2], ['A', 3]]));
test('two on the same place, and the next place is left out', () => expect(places([ride('A', 0, 60), ride('B', 0, 60), ride('C', 4, 55)])).toEqual([['A', 1], ['B', 1], ['C', 3]]));
test('whoever is out has no place', () => expect(places([ride('A', 0, 60, true), ride('B', 8, 90)])).toEqual([['B', 1], ['A', null]]));
test('two share the money of both places', () => expect(prizes(ranking([ride('A', 0, 60), ride('B', 0, 60), ride('C', 4, 55)]), [50000, 30001, 20000]).map(r => r.cents)).toEqual([40001, 40000, 20000]));
test('in 2,000 invented tournaments, not one cent is lost', () => {
  const some = n => Math.floor(Math.random() * n);
  for (let i = 0; i < 2000; i++) {
    const rides = Array.from({ length: 5 + some(20) }, (_, k) => ride('R' + k, some(3) * 4, 60 + some(4), some(10) === 0)), money = [50000, 30001, 19999, 7777];
    const list = ranking(rides), inPlace = list.filter(r => r.place).length;
    expect(prizes(list, money).reduce((s, r) => s + r.cents, 0)).toBe(money.slice(0, inPlace).reduce((a, b) => a + b, 0));
  }
});
test('the shortcut says clearly what it cannot do', () => {
  expect(readList('Ada, Comet\\n\\nBo; Juno')).toHaveLength(2); expect(() => readList('Ada')).toThrow('line 1: rider and horse are needed');
});
test('a shortcut with a day is found, and is late one day after it', () => {
  const files = [['a.js', '// SHORTCUT until 2027-05-14 (Milena, agreed with Rosalind): by hand'], ['b.js', '// TODO nicer']];
  expect(findShortcuts(files, '2027-05-14').late).toEqual([]); const { late, loose } = findShortcuts(files, '2027-05-15'); expect(late).toMatchObject([{ who: 'Milena', days: -1 }]); expect(loose).toHaveLength(1);
});`,
        notes: [
          'All 7 tests passed with Vitest 5.1.2 on Node 24. Five are about ranking and money, one about the pasted list.',
          'One of them invents 2,000 tournaments and looks whether the money adds up to the last cent.'
        ] }
    ],
    demos: [
      {
        title: 'Fifteen days, and six things',
        intro: 'Set for each thing how carefully you build it. You have fifteen days.',
        markup: `<div class="demo-stage"><div class="qs-rows"></div></div><p class="demo-readout qs-read" aria-live="polite"></p>`,
        css: '.qs-rows{display:grid;gap:6px}.qs-rows label{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;border:1px solid #8791a7;border-radius:8px;padding:5px 10px}.qs-rows label.qs-bad{border-color:#f87171;border-width:2px}:root[data-theme="light"] .qs-rows label.qs-bad{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), L = ['left out', 'simple', 'careful'];
          const T = [['Ranking and prize money', [0, 2, 5], 2, 'Without it there are no results at all.', 'Wrong money, in front of 600 people.'], ['Who may change results', [0, 1, 3], 2, 'Anybody can enter a result.', 'A simple password that everybody knows.'], ['Usable with keyboard and screen reader', [0, 1, 2], 2, 'Some people are shut out.', 'Some people get only half of it.'], ['Start list', [0, 1, 11], 1, 'Nobody knows who is riding.', ''], ['Design', [0, 1, 5], 1, 'Only black text. It would work.', ''], ['Photos', [0, 2, 6], 0, '', '']];
          const sel = T.map(([n]) => { const s = G.el('select', {}, ...L.map((t, i) => G.el('option', { value: String(i) }, t))); s.value = '1'; s.addEventListener('change', draw); return s; });
          G.put($('.qs-rows'), ...T.map(([n], i) => G.el('label', {}, G.el('span', {}, n), sel[i])));
          function draw() {
            const v = sel.map(s => +s.value), days = T.reduce((n, t, i) => n + t[1][v[i]], 0), risks = [];
            T.forEach((t, i) => { const low = v[i] < t[2]; sel[i].parentNode.classList.toggle('qs-bad', low && t[2] === 2); if (low && v[i] === 0 && t[3]) risks.push(t[3]); else if (low && v[i] === 1 && t[4]) risks.push(t[4]); });
            G.put($('.qs-read'), days + ' of 15 days. ' + (days > 15 ? 'Too much by ' + (days - 15) + '. ' : '') + (risks.length ? 'On the day: ' + risks.join(' ') : days <= 15 ? 'Strict where it hurts, and simple where it does not. ' + (15 - days) + (15 - days === 1 ? ' day is' : ' days are') + ' left for a trial run.' : 'All of it is good, but not on the day.'));
          }
          draw();
        },
        read: 'Everything on "simple" needs only 8 days and feels sensible. Look what happens on the day. The days are invented.'
      },
      {
        title: 'Is it a shortcut, or only a TODO?',
        intro: 'Write a note about something that you have put off. The demo checks the form that our small program looks for.',
        markup: `<div class="demo-controls"><button type="button" class="sh-bad">Load a TODO</button><button type="button" class="sh-good">Load a shortcut</button><label>Today is <input type="date" class="sh-day" value="2027-05-01"></label></div>
          <div class="demo-stage"><label class="sh-label">The line in the program <textarea class="sh-text" rows="3" spellcheck="false"></textarea></label><ul class="sh-list"></ul></div><p class="demo-readout sh-read" aria-live="polite"></p>`,
        css: '.sh-label{display:block}.sh-text{display:block;width:100%;box-sizing:border-box;margin-top:4px;font-family:monospace}.sh-list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:4px}.sh-list li{border-left:4px solid #f87171;padding-left:10px}.sh-list li.sh-ok{border-color:#34d399}:root[data-theme="light"] .sh-list li{border-color:#b91c1c}:root[data-theme="light"] .sh-list li.sh-ok{border-color:#047857}',
        js(root, G) {
          const $ = s => root.querySelector(s), FORM = /SHORTCUT until (\d{4}-\d\d-\d\d) \(([^,)]+)([^)]*)\): (.+)/;
          function draw() {
            const t = $('.sh-text').value.trim(), m = FORM.exec(t), today = $('.sh-day').value, day = /\d{4}-\d\d-\d\d/.test(t), checks = [['a day', day], ['a name', !!m], ['who agreed to it', /agreed with \w+/i.test(t)], ['what it is', !!m && m[4].length > 15], ['where it stops working', /\b(not (good )?enough for|only for|holds for|breaks if|not for)\b/i.test(t)]];
            if (!t) { G.put($('.sh-list')); G.put($('.sh-read'), 'No line yet.'); return; }
            G.put($('.sh-list'), ...checks.map(([n, ok]) => G.el('li', { class: ok ? 'sh-ok' : '' }, (ok ? 'there: ' : 'missing: ') + n)));
            const left = m && today ? Math.round((Date.parse(m[1]) - Date.parse(today)) / 86400000) : null;
            G.put($('.sh-read'), !m ? 'The program would not find this. It needs: SHORTCUT until 2027-05-14 (name): what.' : left < 0 ? 'Late by ' + -left + (left === -1 ? ' day' : ' days') + '. The build is red, until ' + m[2] + ' does it or changes the day.' : 'Found. ' + left + (left === 1 ? ' day' : ' days') + ' left for ' + m[2] + '.');
          }
          $('.sh-text').addEventListener('input', draw); $('.sh-day').addEventListener('input', draw);
          $('.sh-bad').addEventListener('click', () => { $('.sh-text').value = '// TODO make this nicer later'; draw(); }); $('.sh-good').addEventListener('click', () => { $('.sh-text').value = '// SHORTCUT until 2027-05-14 (Milena, agreed with Rosalind): the list is pasted by hand. Not good enough for two tournaments at the same time.'; draw(); }); $('.sh-good').click();
        },
        read: 'Set the day to 20 May. This is the moment for which the line was written.'
      }
    ],
    mistakes: [
      { wrong: '"I never make compromises with quality."', right: 'Say where not, and where you do.' },
      { wrong: '"We just hacked it together."', right: 'Say what you protected, and by what you decided it.' },
      { wrong: 'Everything a little worse.', right: 'Strict in a few places, really simple in the others.' },
      { wrong: 'Begin with the pretty part.', right: 'First what must be right. Then the time runs out at the right end.' },
      { wrong: 'Tell only the team about the shortcut.', right: 'Get a yes from the person who bears the consequences.' },
      { wrong: '"TODO: clean up later."', right: 'A day, a name, a border, and a sign.' },
      { wrong: 'Leave out what became of it.', right: 'Say it, also if it was three weeks late.' }
    ],
    say: [
      'I do not ask "good or quick?", but "what happens if it is wrong?" Out of this come two piles.',
      'What must be right I build first, and as if I had time. Here it was the ranking and the prize money, and I tried it out with old tournaments.',
      'The rest was really simple, and Rosalind had agreed to it: saves two weeks, costs four days in May, holds for one tournament.',
      'It was paid back three weeks late. Since then, the days are in the calendar before we start.'
    ],
    follow: [
      ['What would you never leave out, no matter how little time there is?', 'A short list that I can say at once: a way back, a copy of the data, who may do what, and everything about money. Also that people can use it with a keyboard and a screen reader, because otherwise I am deciding who may take part. And I would look at the result myself once, on a real phone. If there is not even time for this, then we should not put it online, but take a sheet of paper.'],
      ['Your boss says: "Leave out the tests, we have no time." What do you do?', 'I ask back which part is meant. For the design, yes, gladly. For the prize money I say: "Without a test, I will need just as long, because then I check it by hand, each time again." This is mostly true. I do not make a question of principle out of it. I give a time **with** tests, for the few places where it hurts, and do not offer the other version. If a mistake there can harm somebody and I am still supposed to leave it out, I say no, and give the reason in writing.'],
      ['Tell me about a shortcut that you regret.', 'Honest, and with a price. For example: "We had put the names of the clubs into the program, for one evening. It became two years, and each new club cost a release. The mistake was not the shortcut, but that nobody had written a day next to it." Then what you do today. It is good if one hears that you would take the shortcut itself again, only differently. This shows that you do not become a perfectionist out of fear.'],
      ['How do you deal with a colleague who wants everything to be perfect?', 'First I ask what is behind it. Often there is a bad experience, and it is worth hearing. Then I do not talk about "good enough", but about the pile: "In which pile would you put this?" With this, it is no longer about their standards, but about the thing. And I give such people the strict part, because there I need exactly them. If somebody has the feeling that their care is welcome somewhere, they can let go in other places.'],
      ['And the other way round: when was it right to be slow?', 'When something cannot be taken back. A move of data, a public interface, deleting things. There I would rather bring bad news about a date than a quick result. An example should show what the slowness was good for: "We ran both systems side by side for two weeks. On the ninth day, we found that 300 records had two owners." Without this find, it would only have been caution. With it, it was the right decision, and one can see it.']
    ],
    quiz: [
      ['Which question sorts the parts into two piles?', '"What happens if it is wrong?"'],
      ['Name three things that always belong to the strict pile.', 'For example money, personal data, deleting, access rights, use with a keyboard or a screen reader.'],
      ['Why build the strict part first?', 'Because the time runs out at the end, and then it hits something that may be simple.'],
      ['What makes a shortcut into a decision?', 'The person who bears the consequences knows its price and its border, and has said yes.'],
      ['How was the ranking tried out before it counted?', 'With three old tournaments, calculated again from the paper lists.'],
      ['What does a note need so that it is no mere TODO?', 'A day, a name, what it is, where it stops working, and best a sign for doing it earlier.'],
      ['You have never paid it back. What do you say in the interview?', 'That it is so, why, what came of it, and what you do differently today.']
    ],
    takeaways: [
      'Good where?',
      'What happens if it is wrong?',
      'Less, rather than worse.',
      'The strict part first.',
      'Simple means really simple.',
      'A yes from the person who bears it.',
      'A day, a name, a border.',
      'The honest end is the best one.'
    ],
    related: ['beh-push-back-scope', 'staff-tech-debt-business', 'beh-failed-missed-deadline', 'star', 'frontend-testing-strategy'],
    staff: [
      'Write down once what nobody ever saves on.',
      'Make the careful way the shorter one.',
      'Count how many shortcuts were really paid back.',
      'Stand in front of a shortcut that you had agreed to.'
    ],
    sources: [
      ['Martin Fowler: Is high quality software worth the cost?', 'https://martinfowler.com/articles/is-quality-worth-cost.html'],
      ['Martin Fowler: Tradable quality hypothesis', 'https://martinfowler.com/bliki/TradableQualityHypothesis.html'],
      ['Martin Fowler: Technical debt', 'https://martinfowler.com/bliki/TechnicalDebt.html'],
      ['Martin Fowler: Technical debt quadrant', 'https://martinfowler.com/bliki/TechnicalDebtQuadrant.html'],
      ['National Careers Service: The STAR method', 'https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method'],
      ['Amazon: Interview guide', 'https://aboutamazon.com/news/workplace/amazon-interview-guide']
    ],
    portal: {
      good: [
        'Not "good or quick" but "good where?": sort by "what happens if it is wrong?". Strict: money, data, access, deleting, keyboard/screen reader; always a way back and a copy. Build the strict part first, try it with old real data; make the rest really simple (by hand is fine) instead of half-built.',
        'Shortcut = decision only when the person who bears it said yes to its price and border ("saves 2 weeks, costs 4 days in May, holds for one tournament"). Note: day, name, border, trigger; the build turns red after the day. Tell honestly whether it was paid back.'
      ],
      code: { lang: 'js', tags: ['trade-offs', 'planning', 'behavioural'], src: "// In the code, one line in a fixed form:\n// SHORTCUT until 2027-05-14 (Milena, agreed with Rosalind): list pasted by hand. Not for two events at once.\n\nconst FORM = /SHORTCUT until (\\d{4}-\\d\\d-\\d\\d) \\(([^,)]+)[^)]*\\): (.+)/g;\nfunction findShortcuts(files, today) {               // files: [[name, text]], today: '2027-05-20'\n  return files.flatMap(([file, text]) => [...text.matchAll(FORM)].map(([, until, who, what]) => ({\n    file, until, who, what, late: until < today,     // ISO dates can be compared as text\n  }))).sort((a, b) => (a.until < b.until ? -1 : 1));\n}\n// In the build: if (findShortcuts(files, today).some(s => s.late)) process.exitCode = 1;\n\n/* THE TALK  \"This saves <days> now, and costs us <days> in <month>. It holds for <...>, and not for <...>. All right?\"\n   THE STORY headline / date and why / what happens if it is wrong? two piles / strict part first, trial with old data /\n             who agreed, with price and border / result, also what went wrong / paid back when / habit today */" }
    }
  });
})();
