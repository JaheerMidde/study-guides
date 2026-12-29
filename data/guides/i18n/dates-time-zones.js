(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('dates-time-zones', {
    schema: 3,
    id: 'dates-time-zones',
    track: 'i18n',
    order: 4,
    level: 'Medium',
    title: 'How do you store dates and time zones?',
    concepts: ['internationalisation', 'time zones', 'data modelling'],
    verified: '2026-12-29',
    goal: 'After this guide you can decide for each date how it is stored: as a moment, as a day, or as a clock time in a place.',
    ask: ['Has it **already happened**, or is it still to come?', 'Does it need a **time**, or only a day?', 'Whose clock counts: that of a **place**, or that of the reader?', 'Does it repeat?', 'May people move to another zone, and what should then happen to their reminders?'],
    plain: '"Always store UTC." You hear this advice everywhere. It is right for much, but wrong for a birthday and for an appointment next summer. When does which one apply?',
    start: {
      know: 'You know `new Date()` and have seen a text such as `2027-03-05T18:30:00Z`.',
      need: 'The word "date" means **three different things**. As soon as you know which one it is, the way of storing it follows almost by itself.'
    },
    words: [
      ['UTC', 'The common world time, without summer time.'], ['Moment', 'One point in time, the same everywhere in the world.'], ['Plain date', 'A day in the calendar, without a time and without a place.'], ['Clock time', 'What the clock on the wall shows.'], ['Offset', 'The difference from UTC, for example `+05:30`.'], ['Time zone', 'A place with its rules, for example `Europe/Berlin`.'], ['Daylight saving time', 'The clock is put forward in spring and back in autumn.'], ['Gap', 'A clock time that does not exist on that night.'], ['Overlap', 'A clock time that exists twice.'], ['ISO 8601', 'The common way of writing: `2027-03-05T18:30:00Z`.'], ['Temporal', 'The new part of JavaScript for dates.']
    ],
    big: [
      { figure: 'three' },
      { ordered: ['What has happened: a **moment**, stored in UTC.', 'A birthday or a holiday: a **day**, without a time.', 'An appointment in the future: **clock time and place**.', 'Convert for the reader only when showing it.'] }
    ],
    lesson: [
      {
        title: 'What has happened: a moment',
        body: [
          { word: ['Moment', '"Paid", "sent", "registered": it happened at one point in time, and this was the same for the whole world.'] },
          { word: ['UTC', 'So store it in the common world time. The `Z` at the end means UTC:'] },
          { word: ['ISO 8601', '`new Date().toISOString()` gives you exactly this text. As text it can even be sorted.'] },
          { play: { id: 'moment', title: 'Try it: one moment, three clocks', js: "const paidAt = '2027-03-05T18:30:00Z';\n\nfor (const zone of ['Asia/Kolkata', 'Europe/Berlin', 'America/New_York']) {\n  const text = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: zone });\n  console.log(zone.padEnd(18), text.format(new Date(paidAt)));\n}\n\nconst all = ['2027-03-05T18:30:00Z', '2026-12-31T23:59:00Z', '2027-03-05T09:00:00Z'];\nconsole.log(all.sort());", task: 'On which day was it paid? Why does the answer depend on whom you ask?' } },
          { think: { q: 'A server writes `new Date(\'2027-03-05T18:30\')` without a `Z`. What is the trap?', a: 'Then the time is taken in the zone of the computer. On your laptop in India that is another moment than on the server.' } }
        ]
      },
      {
        title: 'A birthday: a day',
        body: [
          { word: ['Plain date', 'A birthday has no time and no place. The birthday of Asha is on 25 June, in India as well as in New York.'] },
          'If you store it as a moment, `2001-06-25T00:00:00Z`, then in New York it is still the evening of the 24th. So store only `2001-06-25`. In the database this is the type `date` and not `timestamp`.',
          { play: { id: 'day', title: 'Try it: the birthday that moves', js: "const birthday = '2001-06-25';\nconst show = zone => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', timeZone: zone })\n  .format(new Date(birthday));\n\nconsole.log('zone New York:', show('America/New_York'));\nconsole.log('zone UTC:     ', show('UTC'));\n\nfunction age(birthday, today) {\n  const [y, m, d] = birthday.split('-').map(Number);\n  const [ty, tm, td] = today.split('-').map(Number);\n  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);\n}\nconsole.log(age('2001-06-25', '2027-06-24'), age('2001-06-25', '2027-06-25'));", task: 'Why is `(today - birthday) / 365.25 days` not a good way to calculate an age?' } },
          'When showing it, always write `timeZone: \'UTC\'`. `new Date(\'2001-06-25\')` means midnight in UTC, and so it stays the same day.',
          { think: { q: 'Is "valid until 31 March" a day or a moment?', a: 'Ask. "Until the end of the day in India" is a clock time in a place. If nobody has decided it, some customers will complain.' } }
        ]
      },
      {
        title: 'An appointment: clock time and place',
        body: [
          { word: ['Clock time', '"The course begins on 7 July at 18:00 in Berlin." What counts is the clock on the wall there.'] },
          { word: ['Offset', '`+02:00` only says how far away it is from UTC **today**.'] },
          { word: ['Time zone', '`Europe/Berlin` contains all rules: when the clocks change, now and in future. Governments change these rules, sometimes with only a few weeks\' notice.'] },
          'So for something in the future store the clock time **and** the name of the zone:',
          { lines: { title: 'What is stored', lang: 'js', rows: [
            ["{ at: '2027-07-07T18:00',", 'No Z: only the clock.'],
            ["  zone: 'Europe/Berlin' }", 'The name, not the offset.']
          ] } },
          { stepper: 'rules' },
          'For searching ("everything in the next hour") you also need the moment. Store it **in addition**, as a calculated copy that may be calculated again.',
          { think: { q: 'India has no daylight saving time. Is `+05:30` enough there?', a: 'Today it would work. But the name costs nothing, and as soon as someone from another country uses the app, it is needed.' } }
        ]
      },
      {
        title: 'How does an API talk about time?',
        body: [
          'Most mistakes with dates do not arise when calculating, but when **handing over**. A field called `date` with the text "2027-03-05" can mean all three kinds. So show in the name what it is:',
          { table: { title: 'Names that say it', head: ['Name', 'Example', 'Kind'], rows: [
            ['`paidAt`, `createdAt`', '`2027-03-05T18:30:00Z`', 'moment. Always with `Z` at the end.'],
            ['`birthday`, `validOn`', '`2027-03-05`', 'day. Never with a time.'],
            ['`startsLocal` + `zone`', '`2027-07-07T18:00` + `Europe/Berlin`', 'appointment. Always both together.']
          ] } },
          'Let the entrance of your app check it. Then a wrong value is noticed at the place where it arises, and not three weeks later in an invoice:',
          { play: { id: 'check', title: 'Try it: which kind is it?', task: 'Which of the last two is dangerous, and why?', js: "const kinds = {\n  moment: /^\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d(:\\d\\d(\\.\\d+)?)?(Z|[+-]\\d\\d:\\d\\d)$/,\n  day: /^\\d{4}-\\d\\d-\\d\\d$/,\n  clock: /^\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d(:\\d\\d)?$/,\n};\nconst kindOf = text => Object.keys(kinds).find(k => kinds[k].test(text)) ?? 'NOT ALLOWED';\nfor (const text of ['2027-03-05T18:30:00Z', '2027-03-05', '2027-07-07T18:00', '05/03/27', '1772735400'])\n  console.log(text.padEnd(22), kindOf(text));\nconst seconds = 1772735400;\nconsole.log('seconds taken for milliseconds:', new Date(seconds).toISOString(), '| right:', new Date(seconds * 1000).toISOString());" } },
          'The last line shows a classic. Many servers send **seconds** since 1970, JavaScript counts **milliseconds**. If you see a date in January 1970, you now know where it comes from: the factor 1,000 is missing.',
          'And in a form? `<input type="date">` gives exactly a day, `<input type="datetime-local">` a clock time without a zone. So ask for the place as well, or say beside the field which zone applies.',
          { think: { q: 'An API sends "2027-03-05T00:00:00Z" for a birthday. What do you do?', a: 'Do not turn it into a `Date` and show it in the zone of the reader. Take the first ten characters, and tell the server team that a day should be sent without a time.' } }
        ]
      },
      {
        title: 'The two odd nights',
        body: [
          { word: ['Daylight saving time', 'In Germany and many other countries the clock is changed twice a year.'] },
          { word: ['Gap', 'In spring it jumps from 02:00 to 03:00. **02:30 does not exist** on that night.'] },
          { word: ['Overlap', 'In autumn it goes back from 03:00 to 02:00. **02:30 exists twice.**'] },
          { play: { id: 'odd', title: 'Try it: which offset applies?', js: "// Offset of a zone at a moment, in minutes\nfunction offset(moment, zone) {\n  const parts = new Intl.DateTimeFormat('en-GB', {\n    timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',\n  }).formatToParts(moment);\n  const p = Object.fromEntries(parts.map(x => [x.type, Number(x.value)]));\n  return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - moment) / 60000;\n}\n\nfor (const text of ['2027-03-28T00:59:00Z', '2027-03-28T01:00:00Z', '2027-10-31T00:59:00Z', '2027-10-31T01:00:00Z']) {\n  const moment = new Date(text);\n  const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', timeStyle: 'short' }).format(moment);\n  console.log(text, '->', clock, 'offset', offset(moment, 'Europe/Berlin'));\n}", task: 'From one minute to the next the clock jumps by 61 minutes. Which hour is missing in March, and which comes twice in October?' } },
          'You have to decide what applies then. Common: in the gap one hour later, in the overlap the first of the two. And for nightly jobs: do not plan them between 2 and 3 o\'clock.',
          { demo: 0 },
          { think: { q: 'How many hours does such a day have?', a: 'In spring 23, in autumn 25. Anyone who calculates "one day = 24 hours" is wrong twice a year.' } }
        ]
      },
      {
        title: 'What repeats',
        body: [
          '"Every Tuesday at 18:00 in Berlin": what repeats is the **clock**, and not the distance. If you add 7 × 24 hours, the course is suddenly at 19:00 after the change.',
          { word: ['Temporal', 'The new part of JavaScript has types of its own for all three kinds: `Temporal.Instant` (moment), `Temporal.PlainDate` (day), `Temporal.ZonedDateTime` (clock and place).'] },
          { code: { label: 'with Temporal', lang: 'js', src: "const first = Temporal.ZonedDateTime.from('2027-03-23T18:00[Europe/Berlin]');\nconst next = first.add({ weeks: 1 });          // adds to the clock\n\nnext.toPlainTime().toString();                 // 18:00:00\nfirst.toInstant().toString();                  // 2027-03-23T17:00:00Z\nnext.toInstant().toString();                   // 2027-03-30T16:00:00Z  (one hour earlier in UTC)" } },
          'Some browsers have Temporal already. For the others there is a polyfill (`@js-temporal/polyfill`). Without it one takes a library such as Luxon or date-fns with its time zone package.',
          'Store the **rule** ("weekly, Tuesday, 18:00, Europe/Berlin") and not a hundred finished dates. Exceptions are added separately.',
          { think: { q: 'Someone moves from Berlin to Delhi. What happens to the reminder "take your medicine at 8:00"?', a: 'It should move along: 8 o\'clock wherever the person is. For "dentist in Berlin" it should not. So the data must say which of the two is meant.' } }
        ]
      },
      {
        title: 'Calculate with months',
        body: [
          '"One month after 31 January." What is that? February has no 31st. `Date` has an answer, but surely not the one you want:',
          { play: { id: 'month', title: 'Try it: the end of the month', task: 'Start on 30 January. And in the leap year 2028?', js: "const show = d => d.toISOString().slice(0, 10);\nconst start = new Date('2027-01-31');\nconst naive = new Date(start); naive.setUTCMonth(naive.getUTCMonth() + 1);\nconsole.log('Date alone: ', show(naive), '(runs over into March)');\nfunction addMonths(date, n) {\n  const day = date.getUTCDate();\n  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + n, 1));\n  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();\n  target.setUTCDate(Math.min(day, last));                 // at most the last day of the month\n  return target;\n}\nconsole.log('better:     ', [1, 2, 3].map(n => show(addMonths(start, n))).join(', '));\nlet step = start; const chain = [];\nfor (let i = 0; i < 3; i++) chain.push(show(step = addMonths(step, 1)));\nconsole.log('step by step:', chain.join(', '), '<- the 31st is lost');" } },
          'Compare the last two lines. If you go from month to month, the 31st gets lost in February and never comes back. So always calculate from the **first** date: start plus 1, start plus 2, start plus 3. A subscription that is charged on the 28th from February on is exactly this mistake.',
          "Temporal cuts at the end of the month by itself: `Temporal.PlainDate.from('2027-01-31').add({ months: 1 })` is 28 February. Libraries such as date-fns do the same. But the step from date to date is your decision there too.",
          { think: { q: 'How many days are there between two dates? Is dividing by 86,400,000 right?', a: 'Only if both are midnight in UTC. In a zone with daylight saving time a day may have 23 or 25 hours, and then the result is not whole. So calculate days in UTC, or use `until` of Temporal.' } }
        ]
      },
      {
        title: 'Show it to the reader',
        body: [
          'Convert only at the very end. The zone of the reader is given by `Intl.DateTimeFormat().resolvedOptions().timeZone`.',
          'With an appointment in a place, show **the clock there** and write the place beside it: "18:00 in Berlin". For an online meeting add the own time: "18:00 in Berlin, 21:30 for you".',
          { demo: 1 },
          'Between frontend and server send ISO texts, never finished ones such as "05/03/27". Nobody knows whether this is March or May.',
          { think: { q: 'Two people see different times on the same page. How do you find out quickly whether that is right?', a: 'If the zone is written beside the time, you can see it at once. That is why it should always be there.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Offset is not zone', body: [
        '`+01:00` may be Berlin in winter, Lagos all year round or London in summer. From the offset you cannot find the way back to the zone.'
      ] },
      { title: 'In the database', body: [
        'In PostgreSQL: `timestamptz` for moments, `date` for days, and for appointments `timestamp` without a zone plus a text column with the name of the zone.'
      ] },
      { title: 'Changing rules', body: [
        'The names and rules come from the IANA database, which is updated several times a year. After an update calculate the copies of future moments again.'
      ] },
      { title: 'Testing', body: [
        'Run your tests once with `TZ=UTC` and once with `TZ=America/New_York`. Mistakes with days then show up at once. And test a date on the last Sunday of March.'
      ] }
    ],
    walk: [
      'A small shop with courses needs all three kinds. First how they are stored:',
      { code: { label: 'a row in the database', lang: 'js', src: "const booking = {\n  paidAt: '2027-03-05T18:30:00Z',                       // moment\n  birthday: '2001-06-25',                               // day\n  course: { at: '2027-07-07T18:00', zone: 'Europe/Berlin' },   // clock and place\n  courseMoment: '2027-07-07T16:00:00Z',                 // calculated copy, only for searching\n};" } },
      'And a function that makes the moment out of clock and place. It works with `Intl` alone:',
      { play: { id: 'full', title: 'From the clock to the moment', js: "function offset(moment, zone) {\n  const parts = new Intl.DateTimeFormat('en-GB', {\n    timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',\n  }).formatToParts(moment);\n  const p = Object.fromEntries(parts.map(x => [x.type, Number(x.value)]));\n  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - moment;\n}\n\nfunction toMoment({ at, zone }) {\n  const asIfUtc = new Date(at + ':00Z').getTime();\n  let guess = asIfUtc - offset(asIfUtc, zone);        // first guess\n  guess = asIfUtc - offset(guess, zone);              // once more, in case the change lies in between\n  return new Date(guess).toISOString();\n}\n\nconsole.log(toMoment({ at: '2027-07-07T18:00', zone: 'Europe/Berlin' }));\nconsole.log(toMoment({ at: '2027-01-07T18:00', zone: 'Europe/Berlin' }));\nconsole.log(toMoment({ at: '2027-07-07T18:00', zone: 'Asia/Kolkata' }));\n\n// every Tuesday at 18:00: add to the clock\nconst first = new Date('2027-03-23T18:00:00Z');       // only as a calendar\nfor (let week = 0; week < 3; week++) {\n  const at = new Date(first.getTime() + week * 7 * 86400000).toISOString().slice(0, 16);\n  console.log(at, '->', toMoment({ at, zone: 'Europe/Berlin' }));\n}", task: 'Between which two weeks did the clocks change? How do you see it?' } },
      { lines: { title: 'The important lines', lang: 'js', rows: [
        ['asIfUtc', 'We pretend for a moment that the clock on the wall was UTC.'],
        ['asIfUtc - offset(…)', 'And then take away the difference that applies there.'],
        ['slice(0, 16)', 'Only the calendar and the clock, without `Z`.']
      ] } },
      'In a project take Temporal or a library for this. Here it is about seeing that there is no magic behind it.'
    ],
    mistakes: [
      { wrong: 'Storing everything in UTC, next summer\'s appointment too.', right: 'Clock and zone. The moment only as a copy.' },
      { wrong: 'A birthday as `2001-06-25T00:00:00Z`.', right: 'As a plain day.' },
      { wrong: 'Storing `+02:00` as the zone.', right: '`Europe/Berlin`' },
      { wrong: 'Next week = now + 7 × 24 hours.', right: 'Add a week to the clock and ask the zone again.' },
      { wrong: '`new Date(\'2027-04-03T18:00\')` on the server.', right: 'Without a `Z` it takes the zone of the computer.' },
      { wrong: 'Sending a field `date` without saying which kind it is.', right: 'Names such as `paidAt`, `birthday`, `startsLocal` plus `zone` show it, and a check at the entrance protects it.' },
      { wrong: 'Adding a month to the last result again and again.', right: 'The 31st gets lost in February. Calculate each date from the first one.' }
    ],
    say: [
      'First I ask which kind it is: a moment, a day, or a clock time in a place.',
      'What has happened I store in UTC. A birthday stays a day.',
      'A future appointment I store as clock time with the name of the zone, because the rules may still change. The UTC time beside it is only a copy for searching.',
      'When it repeats, the clock repeats. In the week of the change, that is not 168 hours.'
    ],
    follow: [
      ['Can a zone really change so suddenly?', 'Yes. Countries have introduced or abolished daylight saving time with a few weeks\' notice. Anyone who has stored only UTC is then one hour wrong for all future appointments.'],
      ['How do you send an appointment in JSON?', 'As two fields, `at` and `zone`. There is also a way of writing with both in one text: `2027-07-07T18:00:00+02:00[Europe/Berlin]`. Temporal understands it.'],
      ['Do you need a library?', 'For showing no, there is Intl. For calculating with zones yes, or Temporal. I would not write it myself in a project.'],
      ['What is wrong with `new Date(2027, 3, 5)`?', 'Months begin at 0, so this is April. And it takes the zone of the computer. Write an ISO text instead.'],
      ['You see dates in January 1970. What has happened?', 'Seconds were taken for milliseconds. The factor 1,000 is missing.'],
      ['How do you calculate a monthly payment on the 31st?', 'Each time from the first date, and at most until the last day of the month. If you go from date to date, it stays on the 28th.']
    ],
    quiz: [
      ['Which three kinds are there?', 'Moment, day, clock time in a place.'],
      ['How do you store "paid at"?', 'In UTC.'],
      ['How do you store a birthday?', 'As a day, without a time.'],
      ['How do you store an appointment next summer?', 'As clock time plus the name of the zone.'],
      ['What is the difference between offset and zone?', 'The offset is a number for now, the zone contains the rules.'],
      ['Which two odd nights are there?', 'In spring an hour is missing, in autumn one comes twice.'],
      ['What does `<input type="datetime-local">` give?', 'A clock time without a zone. You must know the place in addition.']
    ],
    takeaways: [
      'First ask which kind it is.',
      'The past: UTC.',
      'A day has no zone.',
      'The future: clock and place.',
      'What repeats is the clock.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 220', title: 'Three kinds of date',
        desc: 'Has it happened? Moment, UTC. Only a day? Plain date. In the future at a place? Clock and zone.',
        caption: 'Ask from top to bottom.',
        svg: `${[['has it happened?', 'moment', 'UTC, with Z', 'f-green'], ['only a day?', 'day', '2001-06-25', 'f-blue'], ['still to come?', 'clock, place', '18:00, Berlin', 'f-yellow']].map(([q, a, b, c], i) => B(6, 12 + i * 70, 160, 52, 'f-grey', q) + A('M166 ' + (38 + i * 70) + ' H188') + B(192, 12 + i * 70, 162, 52, c, a, b)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'rules', viewBox: '0 0 360 200', title: 'What if the rules change?',
        desc: 'Course at 18:00 in July. Stored UTC 16:00 and stored clock 18:00. The country abolishes summer time. UTC now shows 17:00, the clock still 18:00.',
        svg: frames([[1, 'A course in July at 18:00. Once stored as UTC, once as clock and place.'], [2, 'The country decides: from now on no summer time any more.'], [3, 'From the UTC time it is now 17:00. Everybody comes an hour too early. The clock still says 18:00.']].map(([n, t]) => [t, `${B(6, 20, 160, 52, 'f-blue', '16:00 UTC', 'stored as UTC')}${B(194, 20, 160, 52, 'f-blue', '18:00', 'Europe/Berlin')}${n > 1 ? B(60, 84, 240, 34, 'f-yellow', 'new rule: +01:00') : ''}${n > 2 ? B(6, 132, 160, 52, 'f-red', '17:00', 'wrong') + B(194, 132, 160, 52, 'f-green', '18:00', 'right') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Which kind is it?',
        intro: 'How would you store it?',
        markup: `<div class="demo-stage"><b class="wk-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Moment</button><button type="button" data-a="1">Day</button><button type="button" data-a="2">Clock and place</button><button type="button" class="wk-n">Next</button></div><p class="demo-readout wk-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['a moment', 'a day', 'clock and place']; const Q = [['when a message was sent', 0, 'It has happened. UTC.'], ['a public holiday', 1, 'It applies all day, wherever one is.'], ['a concert next summer in Pune', 2, 'The clock on the wall there counts.'], ['the end of a session after 30 minutes', 0, 'A distance from now. The clock on the wall does not matter.'], ['the alarm clock, every day at 7', 2, 'Here the place is "wherever I am".']]; let at = 0;
          function draw() { G.put($('.wk-q'), Q[at][0]); G.put($('.wk-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wk-r'), (+b.dataset.a === a ? 'Right. ' : 'I would say ' + N[a] + '. ') + w); });
          $('.wk-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Not every time in the future is an appointment. A distance is a moment.'
      },
      {
        title: 'What time is it for me?',
        intro: 'An online course on 7 July 2027. Choose the clock there and your place.',
        markup: `<div class="demo-controls"><label>Clock in Berlin <input type="range" class="tm-h" min="0" max="23" value="18"></label><label>You are in <select class="tm-z"><option>Asia/Kolkata</option><option>America/New_York</option><option>Asia/Tokyo</option><option>Europe/London</option></select></label></div><div class="demo-stage"><b class="tm-o"></b></div><p class="demo-readout tm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const h = +$('.tm-h').value, z = $('.tm-z').value, m = new Date(Date.UTC(2027, 6, 7, h - 2)); const f = new Intl.DateTimeFormat('en-GB', { timeZone: z, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(m); G.put($('.tm-o'), String(h).padStart(2, '0') + ':00 in Berlin'); const d = new Intl.DateTimeFormat('en-GB', { timeZone: z, day: 'numeric' }).format(m); G.put($('.tm-r'), 'For you: ' + f + '.' + (d !== '7' ? ' That is already another day!' : '')); }
          for (const e of root.querySelectorAll('input, select')) e.addEventListener('input', draw); draw();
        },
        read: 'Your browser calculates it with the rules of the zones.'
      }
    ],
    prereqs: [['intl', 'first steps with Intl'], ['js-objects-arrays', 'objects and their fields']],
    related: ['intl-apis', 'intl', 'calendar-date-picker', 'i18n-at-scale', 'design-frontend-i18n'],
    staff: [
      'Field names tell the kind.',
      'Only one place works out the next time.',
      'The zone list needs updates too.',
      'Test in New York and in Auckland.'
    ],
    sources: [
      ['MDN: Temporal', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal'],
      ['MDN: ZonedDateTime, ambiguity and gaps', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/ZonedDateTime'],
      ['MDN: Date', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date'],
      ['IANA: Time Zone Database', 'https://www.iana.org/time-zones'],
      ['PostgreSQL: Date/Time Types', 'https://www.postgresql.org/docs/current/datatype-datetime.html'],
      ['RFC 5545: iCalendar, recurrence rules', 'https://www.rfc-editor.org/rfc/rfc5545']
    ],
    portal: {
      good: ['Three kinds. Moment (paid, sent): UTC, timestamptz, Temporal.Instant. Day (birthday, holiday): date, PlainDate, show with timeZone UTC. Future local event: clock time plus IANA zone name, ZonedDateTime, with the UTC moment only as an indexed copy that is calculated again when the zone rules change.', 'Offset is not a zone. Spring gap (02:30 does not exist, 23 h), autumn overlap (02:30 twice, 25 h): disambiguation compatible, earlier, later, reject. Recurrence repeats the clock, not 168 hours. Show with Intl and write the place beside it.'],
      code: { lang: 'js', tags: ['i18n', 'data'], src: "const booking = {\n  paidAt: '2027-03-05T18:30:00Z',                               // moment\n  birthday: '2001-06-25',                                       // day\n  course: { at: '2027-07-07T18:00', zone: 'Europe/Berlin' },    // clock + place\n};\nconst toMoment = ({ at, zone }) => Temporal.PlainDateTime.from(at).toZonedDateTime(zone).toInstant();\ntoMoment(booking.course).toString();                            // 2027-07-07T16:00:00Z\n\n// every Tuesday at 18:00: add weeks to the clock, ask the zone each time\nconst first = Temporal.PlainDateTime.from('2027-03-23T18:00');\n[0, 1].map(i => first.add({ weeks: i }).toZonedDateTime('Europe/Berlin').toInstant().toString());\n// 17:00Z on 23 March, 16:00Z on 30 March\n\n// a day is not a moment: always UTC when showing it\nnew Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(booking.birthday));   // 25 June" }
    }
  });
})();
