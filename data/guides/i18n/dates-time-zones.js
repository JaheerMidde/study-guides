registerGuide("dates-time-zones", {
  id: "dates-time-zones",
  track: "i18n",
  order: 4,
  level: "Medium",
  title: "How do you store dates and time zones?",
  concepts: ["internationalisation", "time zones", "data modelling"],
  goal: "You will be able to choose the right way to store a birthday, a payment and next year's meeting, explain why 'always store UTC' is only half of the truth, and avoid the bugs that come with clock changes.",
  expects: "The expected first answer is 'UTC'. The good answer continues: that is right for things that have happened, but a future local event needs its local time and time zone, and a birthday needs neither.",
  ask: [
    "How do you store dates?",
    "Is UTC always the right choice?",
    "What is the difference between an offset and a time zone?",
    "Why does a date sometimes appear one day early?"
  ],
  words: [
    ["UTC", "The world's common clock. All local times are measured from it."],
    ["Instant", "One exact moment, the same for everybody in the world."],
    ["Offset", "The difference to UTC at one moment, such as +02:00."],
    ["Time zone", "A region with its own clock rules, such as `Europe/Berlin`. Its offset can change."],
    ["IANA name", "The official name of a time zone, such as `America/New_York`."],
    ["Daylight saving time (DST)", "Moving clocks forward and back during the year."],
    ["ISO 8601", "The standard way to write dates: `2026-03-04T09:00:00Z`. Z means UTC."],
    ["Calendar date", "A day without a time, such as a birthday."],
    ["Local date and time", "What the clock on the wall shows, without saying where."],
    ["Gap", "Local times that do not exist, because clocks jump forward."],
    ["Overlap", "Local times that happen twice, because clocks go back."],
    ["Temporal", "JavaScript's newer date API with separate types for these cases."]
  ],
  like: [
    "Three kinds of notes",
    "'The parcel arrived at this exact second' is the same moment for everyone. 'My birthday is 4 March' is a square in the calendar, wherever you are. 'We meet at 9 in the Berlin office next summer' belongs to the clock on the wall in Berlin, even if the clock rules change before then.",
    [
      ["The parcel", "An instant: store UTC."],
      ["The birthday", "A calendar date: store only the day."],
      ["The meeting in Berlin", "Local time plus time zone."]
    ]
  ],
  flow: [
    "1. Ask: is it a moment, a day, or a time on someone's clock?",
    "2. Moment: store it in UTC",
    "3. Day: store `YYYY-MM-DD` only",
    "4. Future local time: store local time and the zone name",
    "5. Format in the reader's zone, only when showing it"
  ],
  who: ["which kind?", "moment", "day", "wall clock", "show late"],
  read: "The first question decides everything. Most date bugs come from storing one kind as if it were another.",
  explain: [
    "'Store everything in UTC' is a good rule for things that have happened: a payment, a login, a sent message. These are exact moments. Save them as `2026-03-04T08:00:00Z`, and show them in each reader's own time zone.",
    "But some dates are not moments. A birthday is a square in the calendar. If you save it as midnight UTC, it becomes the evening before in New York, and the user sees the wrong day. Save `2026-03-04` as a plain date and never convert it.",
    "Future events on a local clock are the third kind. 'Every Monday at 9:00 in Berlin' is a promise about the wall clock there. In UTC this is 8:00 in winter and 7:00 in summer. Governments also change clock rules, sometimes with short notice. If you saved only UTC, the meeting moves by an hour. So save the local time and the zone's name, `Europe/Berlin`, and calculate the moment from them. An offset such as `+01:00` is not enough, because it describes one moment and not the rules of the region."
  ],
  steps: [
    ["Name the kind", "Moment, calendar day, or wall clock?", "Each one needs different fields in the database."],
    ["Store moments in UTC", "A `timestamptz` column, or ISO text ending in Z.", "Sorting and comparing then work everywhere."],
    ["Store days as days", "A `date` column, or text like `2026-03-04`.", "Without a time there is nothing that could move."],
    ["Store future local events with their zone", "`2026-07-06T09:00` and `Europe/Berlin`. Keep the calculated UTC time as well, for searching.", "You can calculate it again when the rules change."],
    ["Convert only for display", "Use `Intl.DateTimeFormat` with the reader's zone, and show the zone when it matters.", "'9:00' without a zone confuses people in other places."],
    ["Test the difficult days", "Clock changes in both directions, the 31st, 29 February, and a server in another zone.", "Most bugs appear only on these days."]
  ],
  detail: {
    gives: "Dates that stay correct across countries, seasons and changes in the law.",
    not: "UTC does not remember where the user was. If you need 'the local day of the sale', save the zone as well."
  },
  tables: [
    {
      at: 1,
      title: "What to store",
      head: ["Example", "Kind", "Store", "Show"],
      rows: [
        ["Payment, log entry, message", "Moment", "UTC", "In the reader's zone"],
        ["Birthday, public holiday", "Calendar day", "`2026-03-04`", "The same for everyone"],
        ["Meeting, shop opening time", "Wall clock", "Local time and zone name", "In the event's zone, maybe also the reader's"],
        ["Countdown to a worldwide release", "Moment", "UTC", "As remaining time"],
        ["Alarm at 7:00 wherever I am", "Floating time", "`07:00` only", "On the device's clock"]
      ],
      note: "If you are not sure, ask: 'If the user flies to Tokyo, should this change?'"
    },
    {
      at: 4,
      title: "Offset and time zone",
      head: ["", "Offset `+01:00`", "Zone `Europe/Berlin`"],
      rows: [
        ["Describes", "One moment", "All rules of a region"],
        ["Knows about summer time", "No", "Yes"],
        ["Right for future events", "No", "Yes"],
        ["Changes with new laws", "No", "Yes, through data updates"]
      ],
      note: "Short names such as 'CST' are unclear: it can be Chicago or China."
    }
  ],
  more: {
    4: {
      how: "The same 9:00 in Berlin is a different moment in winter and summer:",
      lang: "js",
      code: "const inBerlin = (iso) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));\nconsole.log('winter, 08:00 UTC is', inBerlin('2026-01-05T08:00:00Z'));\nconsole.log('summer, 08:00 UTC is', inBerlin('2026-07-06T08:00:00Z'));",
      out: "winter, 08:00 UTC is 09:00\nsummer, 08:00 UTC is 10:00",
      see: "A weekly meeting stored as '08:00 UTC' moves to 10:00 in summer."
    }
  },
  staff: [
    "Once you're comfortable with the three kinds, make them visible in names and types: `paidAt` for a moment, `birthDate` for a day, `startsAtLocal` with `timeZone` for a wall clock.",
    "Plan what happens in gaps and overlaps. If 02:30 does not exist, move forward, and if it happens twice, usually take the first. Write the rule down.",
    "Keep time zone data current on servers. Old data gives wrong results when a country changes its rules.",
    "Reports need a decision: whose day is it? Sales 'per day' are different in UTC and in the shop's zone."
  ],
  deeper: {
    titles: ["Types that show the kind", "Gaps and overlaps", "Updating zone data", "Whose day is it?"],
    next: ["intl-apis", "intl", "i18n-basics"]
  },
  practice: {
    title: "Which kind is it?",
    after: 1,
    points: [
      ["'Order placed'", "Moment: UTC."],
      ["'Passport valid until'", "Calendar day."],
      ["'Yoga every Tuesday at 18:00'", "Wall clock with a zone."]
    ]
  },
  senior: {
    layers: {
      title: "Date bugs and their causes",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["A birthday appears one day early", "Saved or read as midnight UTC", "A plain date, formatted with `timeZone: 'UTC'`"],
        ["A meeting moves by an hour in March", "Only UTC or an offset was saved", "Local time and zone name"],
        ["'Add one day' gives 23 or 25 hours", "86,400 seconds were added", "Calculate with calendar days in the zone"],
        ["Tests fail only on the server", "It runs in UTC, and laptops do not", "Set `TZ` in tests, and try two zones"],
        ["`new Date('2026-03-04 10:00')` differs", "No zone in the text, so the local one is used", "Always write Z or an offset"]
      ],
      note: "In JavaScript a date without a time is read as UTC, but a date with a time and no zone is read as local."
    },
    groups: [["Date and Temporal", [
      ["`Date`", "Knows only a moment. It cannot describe a day or a zone, months start at 0, and it can be changed by accident."],
      ["`Temporal.Instant`", "A moment."],
      ["`Temporal.PlainDate`", "A calendar day."],
      ["`Temporal.ZonedDateTime`", "A wall clock in a zone."]
    ]]],
    measure: ["Support tickets on the days after a clock change.", "Date columns without a clear kind."],
    code: {
      lang: "js",
      src: "const day = new Date('2026-03-04');\nconst show = (timeZone) => new Intl.DateTimeFormat('en-GB', { timeZone, day: 'numeric', month: 'short' }).format(day);\nconsole.log('New York:', show('America/New_York'), '| UTC:', show('UTC'));",
      see: "`New York: 3 Mar | UTC: 4 Mar`. This is the famous birthday bug."
    },
    add: "A strong answer sorts dates into moment, day and wall clock, explains offset and zone, gives the summer-time example, and tests the difficult days."
  },
  sources: [
    ["W3C: Working with Time and Timezones", "https://www.w3.org/TR/timezone/"],
    ["MDN: Date", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date"],
    ["Temporal documentation", "https://tc39.es/proposal-temporal/docs/"]
  ],
  code: `// Three kinds of dates, three kinds of fields
const payment = { paidAt: '2026-03-04T08:15:00Z' };                       // a moment: UTC
const person  = { birthDate: '1990-03-04' };                              // a day, no time
const meeting = { startsAtLocal: '2026-07-06T09:00', timeZone: 'Europe/Berlin' }; // a wall clock

// A moment: the reader's zone
const showMoment = (iso, locale, timeZone) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone }).format(new Date(iso));

// A day: format in UTC, so it never moves
const showDay = (day, locale) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(day));

// A wall clock -> a moment, with the rules of that zone
function toInstant(local, timeZone) {
  const wanted = Date.parse(local + ':00Z');            // read it as if it were UTC
  const offsetAt = (ms) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    }).formatToParts(ms).map((x) => [x.type, Number(x.value)]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms;
  };
  const guess = wanted - offsetAt(wanted);
  return new Date(wanted - offsetAt(guess)).toISOString();   // second step handles clock changes
}

console.log(showMoment(payment.paidAt, 'en-GB', 'Asia/Tokyo'));
console.log(showDay(person.birthDate, 'en-GB'));
console.log(toInstant(meeting.startsAtLocal, meeting.timeZone));
console.log(toInstant('2026-01-05T09:00', 'Europe/Berlin'));

// With Temporal the last function is one line:
// Temporal.PlainDateTime.from(local).toZonedDateTime(timeZone).toInstant().toString()`,
  walk: [
    "The field names already say which kind of date it is.",
    "`showMoment` needs the reader's zone. The payment at 08:15 UTC is 17:15 in Tokyo.",
    "`showDay` formats in UTC, because the text was read as midnight UTC. Both sides fit together.",
    "`toInstant` finds the offset of the zone at that time. It shows what a library does. In a real project use Temporal or a tested library.",
    "The last two lines print 07:00Z in July and 08:00Z in January, for the same 9:00 on the wall."
  ],
  blocks: {
    main: ["js", "Storing and showing three kinds of dates"],
    intro: "What happens at a clock change:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "The night with a missing hour",
        src: "const ny = (iso) => new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));\nconsole.log(ny('2026-03-08T06:59:00Z'));\nconsole.log(ny('2026-03-08T07:00:00Z'));",
        out: "01:59\n03:00",
        verify: false,
        notes: ["One minute later the clock shows 03:00. On this night, 02:30 does not exist in New York."]
      }
    ]
  },
  demo: {
    controls: [
      { id: "kind", label: "What is it?", options: ["a payment", "a birthday", "a weekly meeting in Berlin"] },
      { id: "utc", label: "Stored as UTC only? (0 = no, 1 = yes)", min: 0, max: 1, value: 1 }
    ],
    run: v => {
      const good = { "a payment": "UTC", "a birthday": "the plain day, 2026-03-04", "a weekly meeting in Berlin": "09:00 and Europe/Berlin" }[v.kind];
      const bad = { "a birthday": "It can appear one day early in America.", "a weekly meeting in Berlin": "It moves by an hour when the clocks change." }[v.kind];
      if (v.utc && bad) return `<b style='color:#f87171'>Problem.</b> ${bad}<br>Better: ${good}.`;
      return `<b style='color:#4ade80'>${v.utc ? "Correct." : "Store this:"}</b> ${good}.`;
    }
  },
  exercises: [
    ["Design the fields", "A hotel booking has an arrival day, a departure day, and the time when it was paid. What do you store?", "Which are days and which is a moment?", "Two plain dates for the stay, which belong to the hotel's place, and a UTC moment for the payment."],
    ["Explain the bug", "A reminder is set for '24 hours before the event'. After the clock change it arrives an hour early or late on the wall clock. Is this a bug?", "Is it 24 hours or one day?", "It depends on the meaning. '24 hours' is a duration. 'The day before at the same time' is a calendar calculation in the zone. Ask which is wanted."],
    ["Offset or zone?", "A form saves `2026-11-10T09:00+02:00` for an event in Berlin, entered in July. What is wrong?", "What is the offset in November?", "In November Berlin has +01:00, so the event is an hour off. Save the local time with `Europe/Berlin`."]
  ],
  myths: [
    ["Always store UTC, and you are safe.", "It is right for moments. Days and future local events need something else."],
    ["An offset is a time zone.", "An offset is one number at one moment. A zone contains all rules."],
    ["Every day has 24 hours.", "With clock changes, a day can have 23 or 25."],
    ["Time zones differ by whole hours.", "India has +05:30, and Nepal has +05:45."],
    ["JavaScript's Date stores a time zone.", "It stores only a moment. The zone is used for display."]
  ],
  mistakes: [
    "Saving a birthday as a timestamp.",
    "Adding 86,400,000 milliseconds to get 'tomorrow'.",
    "Saving only an offset for a future event.",
    "Showing a time without its zone to people in several places."
  ],
  say: "I first ask what kind of date it is. If it's a moment that has happened, like a payment, I store UTC and show it in the reader's time zone. If it's a calendar day, like a birthday, I store only the day. As midnight UTC it would show up a day early in America. And if it's a future time on a local clock, like a meeting at nine in Berlin, I store the local time and the zone name, Europe/Berlin. UTC alone isn't enough there, because nine o'clock in Berlin is eight in winter and seven in summer, and countries can change their rules. An offset like plus one isn't enough either, because it describes one moment and not the region's rules. I keep a calculated UTC value next to it for searching. For display I use Intl with an explicit zone. I add calendar days, not 24 hours, and I test the nights when clocks change, with the server in another zone. Temporal makes this easier, because it has separate types for each kind.",
  follow: [
    "Say 'UTC for moments' first, then add 'but'. The second half is what impresses.",
    ["How do you find the user's time zone?", "`Intl.DateTimeFormat().resolvedOptions().timeZone`. Save it in the profile and let people change it."],
    ["What if a local time doesn't exist?", "Choose a rule, usually moving forward to the next valid time, and tell the user."],
    ["How do you store 'every weekday at 9'?", "Save the rule (for example as an RRULE) with the local time and the zone, and calculate the next dates from it."],
    ["Which database type fits?", "In PostgreSQL `timestamptz` for moments, `date` for days, and `timestamp` plus a text column with the zone for wall-clock times."]
  ],
  check: [
    ["What do you store for a past event?", "The moment in UTC."],
    ["What do you store for a future meeting at a place?", "The local time and the name of the time zone."]
  ],
  quiz: [
    ["Why is `+01:00` not enough for a meeting next summer?", "The offset changes with summer time and new laws. A zone name contains the rules."],
    ["How do you store a birthday?", "As a plain date, such as `1990-03-04`."],
    ["How many hours can a day have?", "23, 24 or 25, because of clock changes."],
    ["How does JavaScript read `'2026-03-04'`?", "As midnight UTC."]
  ],
  keys: [
    "Moment, day, or wall clock: ask first.",
    "UTC for moments, plain dates for days.",
    "Local time plus zone name for the future.",
    "Convert only for display."
  ],
  moreKeys: ["An offset is not a zone.", "Test the nights when clocks change."],
  rule: "Store what it means, not only when it is.",
  portal: {
    good: [
      "Past moments: UTC. Calendar days (birthday): `YYYY-MM-DD` only. Future local events: local time plus IANA zone (`Europe/Berlin`).",
      "An offset describes one moment, and a zone contains the rules, including summer time.",
      "Convert for display with `Intl` and an explicit `timeZone`. Days can have 23 or 25 hours."
    ],
    code: { lang: "js", tags: ["time zones", "i18n"], src: "const payment = { paidAt: '2026-03-04T08:15:00Z' };\nconst person  = { birthDate: '1990-03-04' };\nconst meeting = { startsAtLocal: '2026-07-06T09:00', timeZone: 'Europe/Berlin' };" }
  }
});
