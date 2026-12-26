(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: the Tuesday, Berlin, UTC, New York, and what 168 hours would have made of it.
  const fr = (date, berlin, utc, ny, naive, note, f = [gr, gr]) => `${B(12, 26, 130, 60, gr, ['Tuesday', S], [date, 'd-bold'])}${T(160, 18, 'Berlin, fixed', S)}${B(160, 26, 120, 60, ok, [berlin, 'd-bold'])}${A('M284 56 H308')}${T(316, 18, 'the moment in UTC', S)}${B(316, 26, 150, 60, f[0], [utc, 'd-mono'])}${A('M470 56 H494')}${T(502, 18, 'New York', S)}${B(502, 26, 206, 60, f[1], [ny, 'd-bold'])}${naive ? T(12, 122, 'with + 168 hours:', S) + B(160, 102, 306, 34, naive === 'the same' ? gr : bad, [naive, 'd-small']) : ''}${T(12, 168, note)}`;

  registerGuide('dates-time-zones', {
    schema: 2,
    id: 'dates-time-zones', track: 'i18n', order: 4, level: 'Medium',
    title: 'How do you store dates and time zones?',
    concepts: ['internationalisation', 'time zones', 'data modelling'],
    verified: '2026-12-26',
    goal: 'Wendel in Berlin and Ottoline in New York are pen pals. They found each other through a small app. It shows when a letter was sent, reminds them of birthdays, and rings every Tuesday at six for their telephone call. By the end of this guide you will know why these are **three different kinds** of time, how to store each one, and why "always UTC" is right for one of them and wrong for the other two.',
    question: ['How do you store dates and time zones?', 'Or: a meeting next summer has moved by an hour. How could that happen?'],
    ask: [
      'Has it **already happened**, or is it still to come?',
      'Does it need a **time**, or only a day?',
      'Whose clock counts: that of a **place**, or that of the reader?',
      'Does it repeat?',
      'May people move to another zone, and what should then happen to their reminders?'
    ],
    plain: 'Most people answer "in UTC". The person asking waits for the second sentence: "That is right for everything that has happened. For an appointment next summer I store the clock time and the place, because the rules can still change until then."',
    expects: [
      'Moments in UTC, with `Z` at the end.',
      'Days without a time as plain days: `1998-04-03`.',
      'Future appointments as clock time **and** name of the zone.',
      'Names such as `Europe/Berlin`, not `+01:00` or "CET".',
      'Two odd nights: an hour missing, an hour twice.',
      'Repeating: the clock repeats, not 168 hours.',
      'Showing only at the edge, with `Intl`.'
    ],
    words: [
      ['UTC', 'The one clock for the whole world, without summer time.'],
      ['Moment', 'A point in time, the same for all people. Temporal calls it `Instant`.'],
      ['Clock time', 'What a clock on a wall shows. Without a place, one does not know when that is.'],
      ['Plain date', 'A day in the calendar, without time and place.'],
      ['Offset', 'How far a place is ahead of UTC at the moment: +02:00.'],
      ['Time zone', 'A place with all of its rules, past and future: `Europe/Berlin`.'],
      ['IANA database', 'The list of all zones and rules. It is updated several times a year.'],
      ['Summer time', 'The clock is one hour ahead for part of the year.'],
      ['Gap', 'The hour that is missing in spring.'],
      ['Overlap', 'The hour that comes twice in autumn.'],
      ['ISO 8601', 'The way of writing `2026-04-03T22:30:00Z`.'],
      ['Temporal', 'The new date tools in JavaScript, with a type for each kind.'],
      ['Ambiguous', 'There are two possible answers.'],
      ['RRULE', 'A text for "every Tuesday", known from calendar files.']
    ],
    prereqs: [
      ['intl-apis', 'show times in the right way'],
      ['intl', 'first steps with Intl'],
      ['js-objects-arrays', 'objects and their fields']
    ],
    analogy: {
      title: 'the photo, the birthday and the invitation',
      paras: [
        'A **photo** of a flash of lightning shows a moment. All over the world it was the same flash, only the clocks showed something else. A **birthday** is a square on the calendar. Whoever is born on 3 April has their birthday on 3 April, in Tokyo as in Lima. Nobody says "but in New York it is still the 2nd, so you may not celebrate yet".',
        'And an **invitation** says: "Tuesday, six o\'clock, at my place." It means the clock that hangs in that kitchen. If the country abolishes summer time before then, the invitation still says six o\'clock. Only the moment is another. Whoever has written down the moment instead of the invitation rings the bell at the wrong time.'
      ]
    },
    figures: [
      {
        id: 'kinds', viewBox: '0 0 720 216', title: 'Three kinds, three ways of storing',
        desc: 'A letter sent: a moment, stored in UTC as 2026-04-03T22:30:00Z. A birthday: a day, stored as 1998-04-03. A call: clock and place, stored as 2026-07-07T18:00 and Europe/Berlin.',
        caption: 'First the question "which kind is it?", and only then the column in the database.',
        svg: `${[['Letter sent', 'it has happened', 'a moment', '2026-04-03T22:30:00Z', bl], ['Birthday', 'the same day everywhere', 'a day', '1998-04-03', ok], ['Call on Tuesday', 'the clock in Berlin counts', 'clock + place', '2026-07-07T18:00', ye]].map(([a, b, c, d, f], i) => { const x = 12 + i * 236; return B(x, 12, 224, 62, gr, [a, 'd-bold'], [b, S]) + A(`M${x + 112} 78 V94`) + B(x, 100, 224, 40, f, [c, 'd-bold']) + B(x, 150, 224, 54, f, [d, M], ...(i === 2 ? [['Europe/Berlin', M]] : [])); }).join('')}`
      },
      {
        id: 'offset', viewBox: '0 0 720 176', title: 'An offset is not a zone',
        desc: 'Europe/Berlin is +01:00 in winter and +02:00 in summer. Asia/Kathmandu is always +05:45. Asia/Almaty was +06:00 until the end of February 2024 and is +05:00 since then.',
        caption: '`+02:00` says how it is **now**. `Europe/Berlin` says how it was, is and will be.',
        svg: `${[['Europe/Berlin', ['winter +01:00', 'summer +02:00'], 'twice a year'], ['Asia/Kathmandu', ['always +05:45'], 'not only full hours'], ['Asia/Almaty', ['until 2024 +06:00', 'since then +05:00'], 'a law changed it']].map(([z, o, n], i) => T(12, 38 + i * 54, z, 'd-mono') + o.map((s, j) => B(170 + j * 176, 14 + i * 54, o.length > 1 ? 168 : 344, 40, j ? ye : bl, [s, 'd-small'])).join('') + T(534, 39 + i * 54, n, 'd-small')).join('')}`
      },
      {
        id: 'birthday', viewBox: '0 0 720 172', title: 'How a birthday slips to the day before',
        desc: '1998-04-03 is read by new Date as midnight in UTC. In New York it is then still the evening of 2 April. So the page shows 2 April.',
        caption: 'The mistake is in the first step: a day was made into a moment.',
        svg: `${B(12, 40, 150, 60, ok, ['1998-04-03', 'd-mono'], ['a day', S])}${A('M166 70 H212')}${T(168, 60, 'Date', S)}${B(220, 40, 210, 60, bl, ['3 April, 00:00 UTC', 'd-bold'], ['now a moment', S])}${A('M434 70 H480')}${B(488, 40, 220, 60, bad, ['2 April, in the evening', 'd-bold'], ['New York', S])}${T(12, 148, 'Right: show it with timeZone: \'UTC\', or take Temporal.PlainDate')}`
      },
      {
        id: 'nights', viewBox: '0 0 720 224', title: 'Two odd nights in Berlin, 2026',
        desc: '29 March: after 01:59 comes 03:00. 02:30 does not exist, and the day has 23 hours. 25 October: 02:00 to 02:59 comes twice, first with +02:00 and then with +01:00, and the day has 25 hours.',
        caption: 'For both nights you have to decide something. The usual way: in the gap forward, in the overlap the first of the two.',
        svg: `${T(12, 20, '29 March: 23 hours', 'd-bold')}${B(12, 32, 160, 44, gr, '01:00 to 01:59')}${B(180, 32, 180, 44, no, ['02:00 to 02:59', 'd-small'], ['does not exist', S])}${B(368, 32, 160, 44, gr, '03:00 to 03:59')}${T(544, 59, '02:30 becomes 03:30', 'd-small')}
          ${T(12, 126, '25 October: 25 hours', 'd-bold')}${B(12, 138, 160, 44, gr, '01:00 to 01:59')}${B(180, 138, 170, 44, ye, ['02:00 to 02:59', 'd-small'], ['first, +02:00', S])}${B(358, 138, 170, 44, ye, ['02:00 to 02:59', 'd-small'], ['again, +01:00', S])}${B(536, 138, 172, 44, gr, '03:00 to 03:59')}${T(12, 212, 'Which 02:30 is meant? The clock alone does not say it.', 'd-small')}`
      },
      {
        id: 'law', viewBox: '0 0 720 196', title: 'What if the rules change in between?',
        desc: 'An appointment at 18:00 is stored. Then a country changes its offset. Stored only as UTC: it now stands at 17:00. Stored as clock and place: it still stands at 18:00, and the moment is worked out anew.',
        caption: 'This is not made up: in Almaty the clocks went back by an hour for good on 1 March 2024.',
        svg: `${B(12, 66, 160, 56, gr, ['18:00 in Almaty', 'd-bold'], ['agreed in winter', S])}${A('M176 84 L212 46')}${A('M176 104 L212 142')}${B(220, 18, 200, 52, bl, ['stored as UTC', 'd-bold'], ['12:00Z', M])}${B(220, 118, 200, 52, ye, ['clock and place', 'd-bold'], ['18:00 Asia/Almaty', M])}${A('M424 44 H480')}${A('M424 144 H480')}${B(488, 18, 220, 52, bad, ['rings at 17:00', 'd-bold'], ['an hour too early', S])}${B(488, 118, 220, 52, ok, ['rings at 18:00', 'd-bold'], ['now 13:00Z', S])}${T(424, 100, 'new rules', S)}`
      }
    ],
    steppers: [{
      id: 'tuesday', viewBox: '0 0 720 180', title: 'Every Tuesday at six, in the spring of 2026',
      desc: 'Seven frames. The call stands at 18:00 in Berlin. New York sees 12:00, then for three weeks 13:00, then 12:00 again. Adding 168 hours would land at 19:00 in Berlin on 31 March.',
      svg: `<g class="step-frame" data-caption="Step 1: 3 March. In both cities it is winter time. Six in Berlin is noon in New York.">${fr('3 March', '18:00', '17:00Z', '12:00', '', 'Stored: every Tuesday, 18:00, Europe/Berlin.')}</g>
        <g class="step-frame" data-caption="Step 2: 10 March. America changed its clocks on the 8th. For Wendel nothing has happened, Ottoline has the call at one now.">${fr('10 March', '18:00', '17:00Z', '13:00', '', 'The moment is the same. New York has moved.', [gr, ye])}</g>
        <g class="step-frame" data-caption="Step 3: 17 March. Still so. Europe changes later than America.">${fr('17 March', '18:00', '17:00Z', '13:00', 'the same', 'For three weeks in spring the distance is another.', [gr, ye])}</g>
        <g class="step-frame" data-caption="Step 4: 24 March. The last Tuesday before the change in Berlin.">${fr('24 March', '18:00', '17:00Z', '13:00', 'the same', 'Up to here, + 168 hours would have worked too.', [gr, ye])}</g>
        <g class="step-frame" data-caption="Step 5: 31 March. Berlin has summer time since the 29th. The clock stays at six, and the moment goes one hour forward.">${fr('31 March', '18:00', '16:00Z', '12:00', '', 'We asked the zone again. That is the whole trick.', [ye, gr])}</g>
        <g class="step-frame" data-caption="Step 6: and if we had simply added 168 hours to the moment? Then the telephone would have rung at seven.">${fr('31 March', '18:00', '16:00Z', '12:00', '17:00Z = 19:00 in Berlin', 'A week is not always 168 hours long.', [ye, gr])}</g>
        <g class="step-frame" data-caption="Step 7: the same happens in autumn, the other way round. Europe changes on 25 October, America on 1 November.">${fr('27 October', '18:00', '17:00Z', '13:00', '16:00Z = 17:00 in Berlin', 'So repeat the clock and work out each moment by itself.', [ye, ye])}</g>`
    }],
    bigPicture: [
      'One summer, Wendel sat beside the telephone an hour too early. The app had stored the call as "17:00 UTC", in winter. In summer that is seven o\'clock in Berlin. The programmers had done what stands everywhere: store everything in UTC. For the letters that was right. For the call it was not.',
      { figure: 'kinds' },
      'So there is no single best format. There is a question that you have to ask of every field: is it a moment, a day, or a clock in a place? If that is clear, the rest is nearly given.'
    ],
    stepsIntro: ['We take the three fields one after the other, and after that the hard part: the call that repeats.'],
    steps: [
      {
        title: 'what has happened goes into UTC',
        body: [
          'The letter was sent at `2026-04-03T22:30:00Z`. For Wendel that is 4 April, 00:30. For Ottoline it is 3 April, 18:30. For a friend in Kathmandu it is 4 April, 04:15. One value, three right answers.',
          'This holds for payments, messages, logs and everything else that a server stamps. In Postgres, the type is `timestamptz`. Despite its name it does not store a zone. It stores the moment.'
        ]
      },
      {
        title: 'a day stays a day',
        body: [
          { figure: 'birthday' },
          'In the database this is `date`, in JSON `"1998-04-03"`. The same goes for public holidays, hotel nights and the "date of invoice". As soon as you see `T00:00:00Z` in such a field, somebody will soon see the day before.'
        ]
      },
      {
        title: 'an appointment is a clock and a place',
        body: [
          'For the call we store **two** fields: `at: \'2026-07-07T18:00\'` and `zone: \'Europe/Berlin\'`. No `Z`, because it is not yet a moment.',
          { figure: 'offset' },
          'Always take the name from the IANA list. An abbreviation such as "CST" means Chicago to some and Shanghai to others. And an offset does not know when summer time begins.',
          { figure: 'law' }
        ]
      },
      {
        title: 'store the moment as well, but as a copy',
        body: [
          'A server that asks every minute "what is due?" cannot work out all zones each time. So add a third field, `next_at`, in UTC and with an index. It is **worked out** from clock and place, and it may be thrown away.',
          'If a new version of the zone rules comes, work out `next_at` anew for everything that lies in the future. The truth stays with clock and place.'
        ]
      },
      {
        title: 'decide the two odd nights',
        body: [
          { figure: 'nights' },
          'With `Temporal` this is one option, `disambiguation`. The default is `compatible`: 02:30 becomes 03:30 in spring, and in autumn it takes the first one. With `reject` you get an error and can ask the person. For a pill reminder, take the default. For a night train, ask.',
          'If you can choose, plan nightly jobs for 04:30 and not for 02:30.'
        ]
      },
      {
        title: 'repeat the clock',
        body: [
          { stepper: 'tuesday' },
          'So "every Tuesday" is stored as a **rule** and not as fifty moments. The usual form is `RRULE:FREQ=WEEKLY;BYDAY=TU`, with start and zone beside it. For one that is cancelled or moved, you store the exception.',
          'For a repeating call, one of the two has to be the owner of the clock. Say so in the interface: "Every Tuesday, 18:00 Berlin time".'
        ]
      },
      {
        title: 'show it only at the edge',
        body: [
          'In the browser you learn the zone from `Intl.DateTimeFormat().resolvedOptions().timeZone`. Suggest it, but let people change it. Whoever travels still wants their call at home time.',
          'And if two people in different places look at a time, write the place next to it: "18:00 in Berlin, 12:00 for you". This little line prevents more trouble than any library.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What belongs where' },
      { table: { title: 'For each field, ask first', head: ['Field', 'Kind', 'Postgres', 'Temporal'], rows: [['sent, paid, signed in', 'moment', '`timestamptz`', '`Instant`'], ['birthday, holiday', 'day', '`date`', '`PlainDate`'], ['call, flight, dentist', 'clock + place', '`timestamp` and `text`', '`ZonedDateTime`'], ['"open from 9"', 'clock, no day', '`time`, the shop has the zone', '`PlainTime`'], ['"every Tuesday"', 'rule + clock + place', '`text` (RRULE), start, zone', 'work out by loop'], ['"in 20 minutes"', 'duration', 'store the end as a moment', '`Duration`']] } },
      { h3: 'Temporal is here, with a small gap' },
      'Since December 2026, `Temporal` has been in Chrome, Firefox and Safari. For somewhat older browsers and for Node 24 without a flag it is still missing, so load the polyfill for them. We ran all of the examples below twice, once with the version built into Node (behind `--harmony-temporal`) and once with the polyfill. Both printed the same. What `Date` cannot do: it knows only moments, and the zone of the computer. It has no type for a day and none for a place. That is why nearly all the mistakes in this guide begin with `new Date(…)`.',
      { callout: { kind: 'staff', paras: ['Say the three kinds before you say UTC: "A payment is a moment, a birthday is a day, and a meeting next year is a clock in a place." With this sentence you have answered the question, and the follow-ups come to where you feel at home.'] } }
    ],
    staffIntro: 'A wrong type for a date is like a wrong key in a database: it works for a year, and then it costs a week. So it is worth looking early.',
    staffPoints: [
      { title: 'Let the name of the field say the kind', body: [
        'I use fixed endings: `sent_at` is always a moment in UTC, `birth_date` always a day, `starts_local` always a clock, and beside it stands `starts_zone`. Then a wrong pairing is noticed in the review. In TypeScript, I add different types for them, so that nobody hands a day to a function that expects a moment. This costs one afternoon.'
      ] },
      { title: 'Repair old data honestly', body: [
        'If appointments were stored as UTC for years, one can often work back to the clock, **if** the zone of the person was known at the time. For the past it does not matter. For the future, take each appointment, turn it back with the zone, and look: do many of them stand on a full or half hour? Then the guess is good. The others I would show to the person rather than change them silently.'
      ] },
      { title: 'Rules are data that go out of date', body: [
        'The zone list is updated several times a year, sometimes only days before a change. It is in the operating system, in Node, in the database and in every browser, each with its own version. So I log the version (`process.versions.tz`) of the server, update it regularly, and let only **one** place work out `next_at`. Otherwise the server and the telephone ring at different times.'
      ] },
      { title: 'Test with a clock that you control', body: [
        'I never let code ask `Date.now()` in the middle. The time comes in from outside. Then four tests are enough for a lot: the night in spring, the night in autumn, a zone with a crooked offset such as Kathmandu, and 31 January plus one month. And I let the whole test run go through once with `TZ=America/New_York` and once with `TZ=Pacific/Auckland`. Whoever has mixed up a day and a moment sees it then.'
      ] }
    ],
    walks: [
      { label: 'dates.js: three kinds, one small file', lang: 'js',
        code: `// Three kinds of time, three kinds of fields.
export const pal = {
  writtenAt: '2026-04-03T22:30:00Z',                                  // a moment: UTC
  birthday: '1998-04-03',                                             // a day: no time, no zone
  call: { at: '2026-07-07T18:00', zone: 'Europe/Berlin' },            // the clock on a wall: time and place
};

// Showing
export const showMoment = (iso, locale, zone) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: zone }).format(new Date(iso));
export const showDay = (day, locale) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(day));

// The clock on the wall -> the moment. With Temporal it is one line, and it says what happens on the two odd nights.
export const toMoment = ({ at, zone }, odd = 'compatible') => Temporal.PlainDateTime.from(at).toZonedDateTime(zone, { disambiguation: odd }).toInstant().toString();

// Without Temporal: ask Intl how far the zone is ahead of UTC a day before and a day after, and see which of the two fits.
export function toMomentByHand({ at, zone }) {
  const clock = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const ahead = ms => { const p = Object.fromEntries(clock.formatToParts(ms).map(x => [x.type, Number(x.value)])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms; };
  const wanted = Date.parse(at + ':00Z'), day = 24 * 3_600_000, before = ahead(wanted - day), after = ahead(wanted + day);
  const fits = [before, after].find(offset => ahead(wanted - offset) === offset);
  return new Date(wanted - (fits ?? before)).toISOString().replace('.000Z', 'Z');   // none fits: the hour is missing
}

// Every Tuesday at six: repeat the clock, not the 168 hours.
export function weekly({ at, zone }, times) {
  const first = Temporal.PlainDateTime.from(at);
  return Array.from({ length: times }, (_, i) => first.add({ weeks: i }).toZonedDateTime(zone).toInstant().toString());
}
export const age = (birthday, today) => Temporal.PlainDate.from(birthday).until(today, { largestUnit: 'years' }).years;`,
        notes: [
          '`toMoment` is the line that matters: clock and place in, moment out.',
          '`toMomentByHand` does the same without Temporal. It tries the offset of the day before and that of the day after. If neither fits, the hour is missing.',
          '`weekly` adds weeks to the **clock** and asks the zone again for each one.',
          '`age` compares days. No milliseconds, no 365.25.'
        ] },
      { label: 'show.js: and what it prints', lang: 'js',
        code: `// node --harmony-temporal show.js
import { age, pal, showDay, showMoment, toMoment, toMomentByHand, weekly } from './dates.js';
console.log('a message   ', showMoment(pal.writtenAt, 'en-GB', 'Europe/Berlin'), '|', showMoment(pal.writtenAt, 'en-GB', 'America/New_York'), '|', showMoment(pal.writtenAt, 'en-GB', 'Asia/Kathmandu'));
process.env.TZ = 'America/New_York';
console.log('a birthday  ', 'wrong:', new Date(pal.birthday).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), '| right:', showDay(pal.birthday, 'en-GB'));
console.log('a call      ', toMoment(pal.call), '| by hand:', toMomentByHand(pal.call), '| in New York:', showMoment(toMoment(pal.call), 'en-GB', 'America/New_York'));

console.log('every Tuesday at 18:00 in Berlin, from 3 March 2026');
for (const iso of weekly({ at: '2026-03-03T18:00', zone: 'Europe/Berlin' }, 5)) console.log('  ', iso, ' New York', showMoment(iso, 'en-GB', 'America/New_York').split(', ')[1]);
const naive = new Date(Date.parse('2026-03-24T17:00:00Z') + 7 * 24 * 3_600_000);
console.log('  7 x 24 hours after 24 March:', showMoment(naive, 'en-GB', 'Europe/Berlin'));

console.log('the night of 29 March, 02:30 does not exist:', toMoment({ at: '2026-03-29T02:30', zone: 'Europe/Berlin' }), '=', showMoment(toMoment({ at: '2026-03-29T02:30', zone: 'Europe/Berlin' }), 'en-GB', 'Europe/Berlin').split(', ')[1]);
const night = { at: '2026-10-25T02:30', zone: 'Europe/Berlin' };
console.log('the night of 25 October, 02:30 exists twice:', toMoment(night, 'earlier'), 'and', toMoment(night, 'later'));
try { toMoment(night, 'reject'); } catch (error) { console.log("  with 'reject':", error.name); }
const hours = day => Temporal.PlainDate.from(day).toZonedDateTime('Europe/Berlin').hoursInDay;
console.log('hours in the day:', ['2026-03-29', '2026-07-07', '2026-10-25'].map(d => \`\${d} \${hours(d)}\`).join(', '));
console.log('age:', age(pal.birthday, '2026-04-02'), age(pal.birthday, '2026-04-03'), ' one month after 31 January:', Temporal.PlainDate.from('2026-01-31').add({ months: 1 }).toString(), ' with Date:', new Date(Date.UTC(2026, 1, 31)).toISOString().slice(0, 10));

let same = 0, all = 0;
for (const zone of ['Europe/Berlin', 'America/New_York', 'Australia/Lord_Howe']) for (let i = 0; i < 365 * 48; i++, all++) {   // every half hour of 2026
  const at = new Date(Date.UTC(2026, 0, 1) + i * 1_800_000).toISOString().slice(0, 16);
  if (toMoment({ at, zone }) === toMomentByHand({ at, zone })) same++;
}
console.log('by hand and Temporal agree in', same, 'of', all);`,
        notes: [
          'The birthday, with the computer in New York: `wrong: 2 April | right: 3 April`.',
          'The five Tuesdays: `17:00Z`, `17:00Z`, `17:00Z`, `17:00Z`, `16:00Z`. In New York 12:00, 13:00, 13:00, 13:00, 12:00.',
          'Hours in the day: `2026-03-29 23, 2026-07-07 24, 2026-10-25 25`.',
          'One month after 31 January: Temporal says 28 February, `Date` says 3 March.',
          'The last line compares both ways for every half hour of 2026 in three zones: `agree in 52560 of 52560`. We ran it on Node 24.24 with the zone list 2026e.'
        ] },
      { label: 'The tables', lang: 'sql',
        code: `create table letters (
  id         bigint generated always as identity primary key,
  sent_at    timestamptz not null default now()      -- a moment
);

create table people (
  id         bigint generated always as identity primary key,
  birth_date date,                                   -- a day
  zone       text not null                           -- 'Europe/Berlin'
);

create table calls (
  id           bigint generated always as identity primary key,
  starts_local timestamp not null,                   -- the clock on the wall, without a zone
  starts_zone  text not null,                        -- and the place where it hangs
  rule         text,                                 -- 'FREQ=WEEKLY;BYDAY=TU'
  next_at      timestamptz not null                  -- worked out, may be made anew at any time
);
create index calls_due on calls (next_at);`,
        notes: [
          'We did not run this one here. It is meant to show the types.',
          'The comment on `next_at` is the most important line. Without it, somebody will take the field for the truth in two years.'
        ] },
      { label: 'Showing both clocks', lang: 'jsx',
        code: `import { showMoment, toMoment } from './dates.js';

export function CallTime({ call, locale, myZone }) {
  const moment = toMoment(call);
  const place = call.zone.split('/').pop().replaceAll('_', ' ');
  return (
    <p>
      <time dateTime={moment}>{showMoment(moment, locale, call.zone)}</time> in {place}
      {myZone !== call.zone && <> ({showMoment(moment, locale, myZone)} for you)</>}
    </p>
  );
}`,
        notes: [
          '`myZone` comes from the settings of the person. The browser only makes the suggestion.',
          'In a real app, the words "in" and "for you" belong into the translations.'
        ] }
    ],
    demos: [
      {
        title: 'What does the clock mean?',
        intro: 'Choose a day, a time and a place. The demo works out the moment with the list of zones in your browser. Try the two odd nights too.',
        markup: `<div class="demo-controls"><label>Day <select class="dz-d"><option value="2026-01-15">15 January 2026</option><option value="2026-03-10">10 March 2026</option><option value="2026-03-29">29 March 2026</option><option value="2026-07-07">7 July 2026</option><option value="2026-10-25">25 October 2026</option></select></label><label>Time <select class="dz-t"><option>02:30</option><option selected>18:00</option></select></label><label>Place <select class="dz-z"><option>Europe/Berlin</option><option>America/New_York</option><option>Asia/Kathmandu</option></select></label></div><div class="demo-stage"><dl class="dz-out"></dl></div><p class="demo-readout dz-read" aria-live="polite"></p>`,
        css: '.dz-out{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;margin:0}.dz-out dt{opacity:.8}.dz-out dd{margin:0;font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s), DAY = 864e5;
          const ahead = (ms, zone) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(ms).map(x => [x.type, Number(x.value)])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms; };
          const show = (ms, zone) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: zone }).format(ms);
          const sign = o => (o < 0 ? '-' : '+') + String(Math.floor(Math.abs(o) / 36e5)).padStart(2, '0') + ':' + String(Math.abs(o) / 6e4 % 60).padStart(2, '0');
          function draw() {
            const zone = $('.dz-z').value, wanted = Date.parse($('.dz-d').value + 'T' + $('.dz-t').value + ':00Z');
            const both = [...new Set([ahead(wanted - DAY, zone), ahead(wanted + DAY, zone)])], fits = both.filter(o => ahead(wanted - o, zone) === o), offset = fits.length ? fits[0] : both[0], ms = wanted - offset;
            const rows = [['The moment', new Date(ms).toISOString().replace('.000Z', 'Z')], ['Offset there', sign(ahead(ms, zone))], ['Berlin', show(ms, 'Europe/Berlin')], ['New York', show(ms, 'America/New_York')], ['Kathmandu', show(ms, 'Asia/Kathmandu')]];
            G.put($('.dz-out'), ...rows.flatMap(([a, b]) => [G.el('dt', {}, a), G.el('dd', {}, b)]));
            G.put($('.dz-read'), fits.length === 0 ? 'This time does not exist there on that night. We go forward by the missing hour.' : fits.length === 2 ? 'This time comes twice there on that night: at ' + new Date(wanted - fits[0]).toISOString().slice(11, 16) + ' and at ' + new Date(wanted - fits[1]).toISOString().slice(11, 16) + ' UTC. We take the first.' : 'An ordinary time: there is exactly one moment for it.');
          }
          for (const s of ['.dz-d', '.dz-t', '.dz-z']) $(s).addEventListener('change', draw); draw();
        },
        read: 'Leave Berlin and 18:00 and go through the days. New York shows 12:00, 13:00 or 12:00, depending on who has already changed the clocks.'
      },
      {
        title: 'Moment, day or clock with place?',
        intro: 'Eight fields. Which kind is it?',
        markup: `<div class="demo-stage"><p><b class="dq-q"></b></p><p class="dq-a"></p></div><div class="demo-controls dq-kinds"></div><div class="demo-controls"><button type="button" class="dq-next">Next field</button></div><p class="demo-readout dq-read" aria-live="polite"></p>`,
        css: '.dq-a{min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), kinds = ['a moment', 'a day', 'clock and place'];
          const Q = [['When a payment arrived.', 0, 'It has happened. UTC.'], ['The birthday of a friend.', 1, 'The same square on the calendar everywhere.'], ['The dentist, next June, 9:15.', 2, 'The clock in the practice counts, whatever the rules are then.'], ['"Last seen" in a chat.', 0, 'Stored once, shown in each reader\'s own zone.'], ['The night of a hotel booking.', 1, 'From day to day. The hour of arrival is something else.'], ['Every working day at 8: "Water the plants".', 2, 'Plus a rule for repeating. The clock repeats, not 24 hours.'], ['When a login ends, 20 minutes from now.', 0, 'A duration from now gives a fixed moment. No clock on a wall is involved.'], ['The departure of a flight in spring.', 2, 'On the ticket stands the clock of the airport.']];
          let i = 0, right = 0, done = false;
          function show() { done = false; if (i >= Q.length) { G.put($('.dq-q'), 'Finished.'); G.put($('.dq-a'), right + ' of 8 right.'); G.put($('.dq-read'), 'Has it happened? Moment. No time of day? Day. Still to come and tied to a place? Clock and place.'); G.put($('.dq-next'), 'Once more'); return; } G.put($('.dq-next'), 'Next field'); G.put($('.dq-q'), Q[i][0]); G.put($('.dq-a'), ''); G.put($('.dq-read'), 'Field ' + (i + 1) + ' of 8.'); }
          G.put($('.dq-kinds'), ...kinds.map((w, k) => { const b = G.el('button', { type: 'button' }, w[0].toUpperCase() + w.slice(1)); b.addEventListener('click', () => { if (done || i >= Q.length) return; done = true; const ok = Q[i][1] === k; if (ok) right++; G.put($('.dq-a'), Q[i][2]); G.put($('.dq-read'), (ok ? 'Yes, ' : 'No, ') + kinds[Q[i][1]] + '.'); }); return b; }));
          $('.dq-next').addEventListener('click', () => { if (i >= Q.length) { i = 0; right = 0; show(); return; } if (!done) { G.put($('.dq-read'), 'First choose a kind.'); return; } i++; show(); }); show();
        },
        read: 'The flight is the best example for an interview: it is to come, it is fixed to a place, and everybody has already looked at such a ticket.'
      }
    ],
    mistakes: [
      { wrong: 'Storing everything in UTC, next summer\'s appointment too.', right: 'Clock and zone. The moment only as a copy.' },
      { wrong: 'A birthday as `1998-04-03T00:00:00Z`.', right: 'As a plain day.' },
      { wrong: 'Storing `+02:00` or "CEST" as the zone.', right: '`Europe/Berlin`.' },
      { wrong: 'Next week = now + 7 × 24 hours.', right: 'Add a week to the clock and ask the zone again.' },
      { wrong: '`new Date("2026-04-03T18:00")` on the server.', right: 'Without a `Z` it takes the zone of the computer. So always name one.' },
      { wrong: 'A nightly job at 02:30.', right: '04:30, or in UTC.' },
      { wrong: 'Working out an age with 365.25 days.', right: 'Compare days: `until` with years.' }
    ],
    say: [
      'First I ask which kind it is: a moment, a day, or a clock in a place.',
      'What has happened I store in UTC. A birthday stays a day.',
      'A future appointment I store as local time with the name of the zone, because the rules may still change. The UTC time beside it is only a copy for searching.',
      'When it repeats, the clock repeats. In the week of the change, that is not 168 hours.'
    ],
    follow: [
      ['Can a zone really change so suddenly?', 'Yes. Governments decide it, sometimes only a few weeks ahead. Kazakhstan put the whole country on one time on 1 March 2024, and in Almaty the clocks went back an hour. Whoever had stored "12:00 UTC" for an appointment at 18:00 was at 17:00 from then on. With clock and place, one only has to update the zone list and work out the copies anew.'],
      ['How do you send such an appointment in JSON?', 'As two fields, `"at": "2026-07-07T18:00"` and `"zone": "Europe/Berlin"`. That is clear, and every language can read it. There is also a newer way of writing with both in one text, `2026-07-07T18:00:00+02:00[Europe/Berlin]`, which Temporal understands. I would only take it when all readers can do it. Also useful: send the worked-out moment along as a third field, so that simple clients do not have to calculate.'],
      ['The person moves from Berlin to Lisbon. What happens to the reminders?', 'That is a question for the product and not for the code. "Take the pill at 8" should move along, so there I store the clock and take the zone from the person. "Dentist in Berlin" should stay in Berlin, so there the zone belongs to the appointment. I would therefore distinguish between "my time" and "a fixed place" in the data. After a move I would ask once, instead of changing everything silently.'],
      ['Why not simply store the offset too?', 'One can, as additional information for the past: then you still know what the clock showed for the person at the time. For the future it does not help, because it is only valid for that one moment. From +01:00 you cannot tell whether it is Berlin, which changes in summer, or Lagos, which does not.'],
      ['Do you need a library for this?', 'Less and less. For showing, `Intl` is enough. For calculating I take `Temporal`, and for browsers that do not have it yet, the polyfill. An app that only shows moments and days needs neither the one nor the other. What I would not do is to write zone rules myself. The small function by hand here works only because `Intl` brings the list along.']
    ],
    quiz: [
      ['Which three kinds are there?', 'A moment, a day, and a clock in a place.'],
      ['What is stored for a call next July at 18:00 in Berlin?', '`2026-07-07T18:00` and `Europe/Berlin`, plus the moment as a copy.'],
      ['Why is `+01:00` not enough as a zone?', 'It does not say when summer time begins, nor whether there is any.'],
      ['How many hours did 25 October 2026 have in Berlin?', '25. The hour from two to three came twice.'],
      ['For three weeks in March, Ottoline has the call at one instead of noon. Why?', 'America changes its clocks earlier than Europe.'],
      ['What does Temporal make of 02:30 on 29 March 2026 in Berlin, if you say nothing?', '03:30. The missing hour is jumped over.'],
      ['Does `timestamptz` in Postgres store the zone?', 'No. It stores the moment and shows it in the zone of the connection.']
    ],
    takeaways: [
      'First the kind, then the column.',
      'Happened: UTC.',
      'Birthday: a plain day.',
      'To come: clock plus zone name.',
      'UTC beside it is a copy.',
      'Two odd nights a year.',
      'The clock repeats, not the hours.',
      'Write the place next to the time.'
    ],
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
      good: [
        'Three kinds. Moment (paid, sent): UTC, timestamptz, Temporal.Instant. Day (birthday, holiday): date, PlainDate, show with timeZone UTC. Future local event: clock time plus IANA zone name, ZonedDateTime, with the UTC moment only as an indexed copy that is worked out again when the zone rules change.',
        'Offset is not a zone. Spring gap (02:30 does not exist, 23 h), autumn overlap (02:30 twice, 25 h): disambiguation compatible, earlier, later, reject. Recurrence repeats the clock, not 168 hours. Show with Intl and write the place beside it.'
      ],
      code: { lang: 'js', tags: ['i18n', 'data'], src: "const row = {\n  sent_at: '2026-04-03T22:30:00Z',                               // moment\n  birth_date: '1998-04-03',                                      // day\n  call: { at: '2026-07-07T18:00', zone: 'Europe/Berlin' },       // clock + place\n};\nconst toMoment = ({ at, zone }) => Temporal.PlainDateTime.from(at).toZonedDateTime(zone).toInstant();\ntoMoment(row.call).toString();                                   // 2026-07-07T16:00:00Z\n\n// every Tuesday at 18:00: add weeks to the clock, ask the zone each time\nconst start = Temporal.PlainDateTime.from('2026-03-24T18:00');\n[0, 1].map(i => start.add({ weeks: i }).toZonedDateTime('Europe/Berlin').toInstant().toString());\n// 17:00Z on 24 March, 16:00Z on 31 March\n\n// a day is not a moment: always UTC when showing it\nnew Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(row.birth_date));   // 3 April" }
    }
  });
})();
