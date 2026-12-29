(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('design-calendar-app', {
    schema: 3,
    id: 'design-calendar-app',
    track: 'method',
    order: 16,
    level: 'Hard',
    title: 'Design a calendar app with day, week and month views',
    concepts: ['system-design', 'time zones', 'layout', 'drag and drop', 'caching'],
    verified: '2026-12-29',
    goal: 'After this guide you can design the frontend of a calendar: the data model with time zones and repeating events, laying out events that overlap, fetching by date range, and moving events by drag or keyboard.',
    ask: ['Which **views**: day, week, month, agenda?', 'Do users work across **time zones**?', 'Are there **repeating** events, and can one occurrence be changed?', 'Can events be **dragged**, and must that work with a keyboard?'],
    plain: 'A team in Hyderabad and London shares a calendar. A weekly stand-up repeats every Monday, one Monday is moved, two meetings overlap, and someone drags a meeting to Tuesday. What does the frontend need to get right?',
    start: {
      know: 'You know `Date`, `Intl.DateTimeFormat`, CSS grid and basic caching.',
      need: 'Hold on to one rule: **store instants and a time zone, show local wall-clock time.** Most calendar bugs come from mixing the two.'
    },
    words: [
      ['Instant', 'One exact moment, stored in UTC, such as `2026-12-29T04:30:00Z`.'],
      ['Wall-clock time', 'What a clock in a place shows, such as 10:00 in Kolkata. The same instant is 04:30 in London.'],
      ['Recurrence rule', 'A rule such as "every Monday" (RRULE in the iCalendar standard), expanded into dates for the range you show.'],
      ['Exception', 'One changed or cancelled occurrence of a repeating event.'],
      ['Overlap group', 'Events whose times touch each other, which must share the width of a day column.'],
      ['Date range fetch', 'Asking the server for events between two instants, such as the visible week plus a margin.']
    ],
    big: [
      { figure: 'layers' },
      { ordered: ['Requirements and views.', 'Time: instants, zones and all-day events.', 'Repeating events and exceptions.', 'Laying out overlapping events.', 'Loading by range and caching.', 'Moving events: drag, keyboard and conflicts.'] }
    ],
    lesson: [
      {
        title: 'Time done right',
        body: [
          { word: ['Instant', 'A timed event stores `start` and `end` as instants plus the time zone it was created in, such as `Asia/Kolkata`.'] },
          { word: ['Wall-clock time', 'To draw it, convert the instant to the viewer\'s zone with `Intl.DateTimeFormat`. The grid is always in the viewer\'s local time.'] },
          { play: { id: 'zones', title: 'Try it: one instant, three clocks', task: 'Add "America/New_York". Then try the instant on the day the clocks change in London, "2026-03-29T00:30:00Z".', js: "const instant = new Date('2026-12-29T04:30:00Z');\nfor (const timeZone of ['Asia/Kolkata', 'Europe/London', 'Asia/Tokyo']) {\n  const text = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(instant);\n  console.log(timeZone.padEnd(14), text);\n}" } },
          '**All-day events** are different. A birthday is a **date**, not an instant. Store it as `2026-06-25` with no time and no zone, or it moves to the 24th for someone west of you.',
          { think: { q: 'A daily 9:00 meeting is created in London. When the UK changes to summer time, at what time does it show in Kolkata?', a: 'It stays 9:00 in London, so in Kolkata it moves from 14:30 to 13:30. That is why the rule keeps the creator\'s zone, and each date is expanded in that zone.' } }
        ]
      },
      {
        title: 'Repeating events',
        body: [
          { word: ['Recurrence rule', 'Store one master event with a rule such as `FREQ=WEEKLY;BYDAY=MO`. Never store every future Monday.'] },
          { word: ['Exception', 'Moving one Monday stores an override for that original date. Deleting one adds that date to a list of skipped dates.'] },
          { code: { label: 'expand for the visible range', lang: 'ts', src: "type EventMaster = { id: string; title: string; start: string; durationMin: number;\n  tz: string; rrule?: string; exdates?: string[] };\ntype Override = { masterId: string; originalStart: string; start: string; end: string; title?: string };\n\nfunction occurrences(master, overrides, rangeStart, rangeEnd) {\n  const dates = expandRule(master, rangeStart, rangeEnd);   // a library such as rrule\n  return dates\n    .filter(d => !master.exdates?.includes(d))\n    .map(d => overrides.find(o => o.masterId === master.id && o.originalStart === d)\n             ?? { masterId: master.id, originalStart: d, start: d, end: addMinutes(d, master.durationMin) });\n}", notes: ['Expand **only the visible range**, plus a small margin.', 'The **original start** identifies an occurrence, even after it has been moved.', 'Editing asks: **this event, this and following, or all**. "This and following" usually splits the rule into two masters.'] } },
          { think: { q: 'Why expand repeating events in the client instead of asking the server for every occurrence?', a: 'Both work. Expanding on the client saves bandwidth and works offline, but the client and server must use the same rules. Many apps let the server expand for the requested range to keep one source of truth.' } }
        ]
      },
      {
        title: 'Laying out overlapping events',
        body: [
          { word: ['Overlap group', 'Sort events by start. Walk through them, and start a new group when an event starts after every event in the current group has ended.'] },
          'Inside a group, give each event the first column that is free at its start. Every event in the group then gets a width of `1 / columns`.',
          { play: { id: 'layout', title: 'Try it: assign columns', task: 'Add an event from 9:15 to 9:45. How many columns does the first group need now?', js: "const events = [\n  { id: 'a', s: 9.0, e: 10.0 }, { id: 'b', s: 9.5, e: 10.5 },\n  { id: 'c', s: 10.0, e: 11.0 }, { id: 'd', s: 12.0, e: 13.0 },\n].sort((x, y) => x.s - y.s || y.e - x.e);\n\nconst groups = [];\nlet group = [], groupEnd = -1;\nfor (const ev of events) {\n  if (ev.s >= groupEnd && group.length) { groups.push(group); group = []; }\n  group.push(ev); groupEnd = Math.max(groupEnd, ev.e);\n}\nif (group.length) groups.push(group);\n\nfor (const g of groups) {\n  const colEnds = [];\n  for (const ev of g) {\n    let col = colEnds.findIndex(end => end <= ev.s);\n    if (col === -1) { col = colEnds.length; colEnds.push(0); }\n    colEnds[col] = ev.e; ev.col = col;\n  }\n  for (const ev of g) console.log(ev.id, 'column', ev.col + 1, 'of', colEnds.length);\n}" } },
          { figure: 'columns' },
          'Position each event with `top` from its start minute and `height` from its length, inside a day column that is relatively positioned. One minute is often one pixel, or a variable for zoom.',
          { think: { q: 'An event lasts 5 minutes. What goes wrong when you draw it?', a: 'It is too short to read or click. Give events a minimum height, and count that height when you decide overlaps, or the next event draws on top.' } }
        ]
      },
      {
        title: 'Loading and caching',
        body: [
          { word: ['Date range fetch', 'Ask for `GET /events?from=2026-12-28T00:00Z&to=2027-01-04T00:00Z`. Cache by range, and prefetch the next and previous week when the user is idle.'] },
          { table: { title: 'Choices for the client cache', head: ['Question', 'Choice'], rows: [['what is the cache key', 'calendar id plus week start'], ['when is it stale', 'after a sync event, or a few minutes'], ['how do changes arrive', 'push a "changed" signal, then fetch the changed events since a sync token'], ['how much offline', 'a few weeks around today, in IndexedDB']] } },
          'The **month view** does not need exact times. It can ask for a lighter shape: title, colour and start date, and show "3 more" when a day is full.',
          { think: { q: 'The user jumps from December to next June. What should the screen show while June loads?', a: 'The grid at once, with a light loading state in the event area. The grid comes from the date alone, so only the events wait.' } }
        ]
      },
      {
        title: 'Moving events',
        body: [
          { stepper: 'drag' },
          { list: ['**Snap** drops to 15 minutes, and show the new time in a label while dragging.', '**Optimistic update:** draw the event in its new place at once, send the change, and move it back with a message if the server refuses.', '**Keyboard:** focus an event, press arrows to move it by 15 minutes or a day, Enter to confirm, Escape to cancel. Announce the new time in a live region.', '**Repeating events:** after the drop, ask "this event or all events?" before saving.', '**Guests:** if there are invitees, ask whether to send them an update.'] },
          { play: { id: 'snap', title: 'Try it: pixels to a time', task: 'Change the snap to 30 minutes. Then drop at 523 px.', js: "const DAY_START_MIN = 0, PX_PER_MIN = 1, SNAP = 15;\n\nfunction dropToTime(offsetY) {\n  const minutes = DAY_START_MIN + offsetY / PX_PER_MIN;\n  const snapped = Math.round(minutes / SNAP) * SNAP;\n  const h = String(Math.floor(snapped / 60)).padStart(2, '0');\n  const m = String(snapped % 60).padStart(2, '0');\n  return h + ':' + m;\n}\n\nfor (const y of [600, 607, 608, 845]) console.log(y + ' px ->', dropToTime(y));" } },
          { think: { q: 'Two people drag the same meeting at the same time. What should happen?', a: 'Send a version with the change. The server accepts the first and refuses the second, and the second client shows the new time with a short message.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Accessibility of the grid', body: [
        'A week view is a grid of times and days, but a screen reader user mostly wants a list. Offer an agenda view with the same events as a list, and give each event a full name such as "Stand-up, Monday 29 December, 10:00 to 10:15".'
      ] },
      { title: 'Temporal', body: [
        'The `Temporal` API has separate types for instants, zoned date-times and plain dates, which match a calendar\'s needs exactly. Where it is not available, use a date library with time zone support.'
      ] }
    ],
    walk: [
      'How to run the interview:',
      { lines: { title: 'A 45-minute plan', lang: 'text', rows: [
        ['5 min: requirements', 'Views, time zones, repeats, drag, guests, offline.'],
        ['10 min: data model', 'Instants with zone, plain dates for all-day, masters, rules and overrides.'],
        ['10 min: rendering', 'Grid by date alone, overlap groups and columns, minimum heights.'],
        ['10 min: data loading', 'Range fetch, cache by week, prefetch, sync token.'],
        ['10 min: editing', 'Drag with snap, keyboard moves, optimistic update, repeat and guest questions.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Storing all-day events as midnight instants.', right: 'Store them as plain dates with no zone.' },
      { wrong: 'Storing every occurrence of a repeating event.', right: 'One master with a rule, plus overrides and skipped dates.' },
      { wrong: 'Drawing overlapping events on top of each other.', right: 'Group overlaps and share the width in columns.' },
      { wrong: 'Loading all events at start.', right: 'Fetch by date range and prefetch nearby weeks.' },
      { wrong: 'Drag only with a mouse.', right: 'Arrow keys move a focused event, with a live announcement.' }
    ],
    say: [
      'Timed events store instants plus the creator\'s time zone and are drawn in the viewer\'s zone with Intl, while all-day events are plain dates. Repeating events are one master with a rule, overrides keyed by original start, and skipped dates, expanded only for the visible range.',
      'For the day view I sort events, split them into overlap groups, put each into the first free column and give it top and height from its minutes, with a minimum height that also counts for overlaps.',
      'Data is fetched by date range and cached per week with prefetch and a sync token. Drag snaps to 15 minutes, updates optimistically with a version for conflicts, asks about repeats and guests, and the same move works with arrow keys and a live announcement.'
    ],
    follow: [
      ['How do you show a meeting that crosses midnight?', 'Split it into two drawn parts, one per day, but keep one event in the data.'],
      ['How does a user see two time zones?', 'A second time column for another zone next to the grid, calculated from the same instants.'],
      ['How do you handle the week start, Sunday or Monday?', 'From the user\'s setting or locale, used when building the grid.'],
      ['How do you show free and busy for guests?', 'Ask the server for busy blocks only, without titles, for the range, and draw them as grey bands.']
    ],
    quiz: [
      ['How do you store a timed event?', 'As instants in UTC plus a time zone.'],
      ['How do you store a birthday?', 'As a plain date.'],
      ['What identifies one occurrence of a repeating event?', 'Its original start.'],
      ['How do overlapping events get their width?', 'One over the number of columns in their overlap group.'],
      ['What do you fetch for a week view?', 'Events between two instants, the week plus a margin.'],
      ['What does a keyboard user press to move an event?', 'Arrow keys, then Enter to confirm.']
    ],
    takeaways: [
      'Instants plus zone, shown in local time.',
      'All-day events are plain dates.',
      'Repeats are rules with overrides.',
      'Overlap groups and columns for layout.',
      'Range fetch, optimistic moves, keyboard too.'
    ],
    figures: [
      {
        id: 'layers', viewBox: '0 0 360 160', title: 'From data to the grid',
        desc: 'Masters and overrides from the server are expanded into occurrences for the visible range, converted to local time, then laid out in columns.',
        caption: 'Expand, convert, lay out. In that order.',
        svg: `${B(10, 20, 100, 54, 'f-blue', 'masters', 'rules, overrides')}${A('M114 47 H130')}${B(134, 20, 100, 54, 'f-yellow', 'occurrences', 'this week only')}${A('M238 47 H254')}${B(258, 20, 92, 54, 'f-green', 'local time', 'Intl')}${B(70, 96, 220, 50, 'f-grey', 'layout', 'groups, columns, top, height')}${A('M300 78 L250 94')}`
      },
      {
        id: 'columns', viewBox: '0 0 360 170', title: 'Columns in an overlap group',
        desc: 'Events a, b and c form one group. a and c share column 1, b is in column 2. Event d is later and alone, so it is full width.',
        caption: 'c fits under a, because a has ended when c starts.',
        svg: `${B(60, 10, 140, 50, 'f-blue', 'a 9:00')}${B(205, 35, 140, 50, 'f-green', 'b 9:30')}${B(60, 62, 140, 50, 'f-yellow', 'c 10:00')}${B(60, 125, 285, 40, 'f-grey', 'd 12:00')}${T(30, 30, '9', 'd-dim d-small d-mid')}${T(30, 82, '10', 'd-dim d-small d-mid')}${T(30, 145, '12', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'drag', viewBox: '0 0 360 120', title: 'Dragging an event',
        desc: 'Pointer down picks up the event. While moving, a ghost snaps to 15 minutes and shows the time. On drop, the event moves at once and the change is sent.',
        svg: frames([
          ['Pointer down on the event. A ghost copy follows the pointer, and the original fades.', `${B(20, 30, 140, 60, 'f-blue', 'Stand-up', '10:00')}${B(200, 30, 140, 60, 'f-grey', 'ghost', 'following')}`],
          ['While moving, the ghost snaps to 15 minutes and its label shows the new time.', `${B(20, 30, 140, 60, 'f-grey', 'original', 'faded')}${B(200, 30, 140, 60, 'f-yellow', 'ghost', '11:15')}`],
          ['On drop, the event is drawn at 11:15 at once and the change is sent with its version.', `${B(20, 30, 140, 60, 'f-green', 'Stand-up', '11:15')}${A('M164 60 H196')}${B(200, 30, 140, 60, 'f-grey', 'server', 'version 7')}`],
          ['If the server refuses, the event goes back to 10:00 and a short message explains why.', `${B(20, 30, 140, 60, 'f-red', 'server', 'conflict')}${A('M164 60 H196')}${B(200, 30, 140, 60, 'f-blue', 'Stand-up', 'back to 10:00')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['design-method', 'the steps of a frontend design interview']],
    related: ['dates-time-zones', 'design-email-client', 'design-travel-booking', 'intl-apis'],
    staff: [
      'Pick one recurrence library and use the same rules on client and server.',
      'Test every release around the dates when clocks change.',
      'Keep an agenda list view as the accessible path, not an afterthought.'
    ],
    sources: [
      ['RFC 5545: iCalendar, recurrence rules', 'https://www.rfc-editor.org/rfc/rfc5545'],
      ['MDN: Intl.DateTimeFormat', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat'],
      ['MDN: Temporal', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal'],
      ['Google Calendar API: Recurring events', 'https://developers.google.com/workspace/calendar/api/guides/recurringevents']
    ],
    portal: {
      good: ['Timed events are UTC instants plus the creator\'s zone, drawn with Intl in the viewer\'s zone; all-day events are plain dates; repeats are a master with RRULE, overrides keyed by original start and exdates, expanded per range.', 'Overlap groups and first-free-column layout with top and height from minutes; range fetch cached per week with prefetch and sync; drag snaps to 15 minutes, optimistic with versions, keyboard moves with announcements.'],
      code: { lang: 'js', tags: ['system design', 'time zones'], src: "new Intl.DateTimeFormat('en-GB', { timeZone: viewerZone, hour: '2-digit', minute: '2-digit' }).format(new Date(event.start));" }
    }
  });
})();
