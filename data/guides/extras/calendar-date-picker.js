(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('calendar-date-picker', {
    schema: 3,
    id: 'calendar-date-picker',
    track: 'extras',
    order: 8,
    level: 'Medium',
    title: 'Calendar and date picker: month grid, keyboard and ranges',
    concepts: ['ui', 'accessibility', 'dates', 'algorithms'],
    verified: '2026-12-29',
    goal: 'After this guide you can build the grid of a month, move in it with the keyboard, choose a range, and avoid the typical mistakes with dates.',
    ask: ['How do you build the **grid of a month** for any month?', 'Why does `new Date(\'2027-05-01\')` show **30 April** in New York?', 'Why is **adding 24 hours** not the same as "the next day"?', 'Which **keys** does a calendar need?'],
    plain: 'A calendar looks simple: seven columns, a few rows of numbers. Where does the 1st stand, and why is the date sometimes wrong by one day?',
    start: {
      know: 'You know arrays, the remainder `%` and roving tabindex.',
      need: 'The biggest trap is not the grid, but the type `Date`. It is a **moment**, not a **day**. So we first decide how we store a day.'
    },
    words: [
      ['Time zone', 'In Delhi it is already morning while it is still evening in New York.'], ['UTC', 'The common reference time of the world, without summer time.'], ['Summer time', 'Twice a year a day has 23 or 25 hours.'], ['ISO date', 'The spelling `2027-05-01`.'], ['Moment', 'One point in time, the same for the whole world.'], ['Grid', 'Table with rows and columns, here weeks and weekdays.'], ['Range', 'From one day to another.'], ['Intl.DateTimeFormat', 'Writes dates in the language of the user.']
    ],
    big: [
      { figure: 'grid' },
      { ordered: ['Store a day as text.', 'Calculate in UTC.', 'Build the grid.', 'Move with the keyboard.', 'Choose a range.'] }
    ],
    lesson: [
      {
        title: 'Ask first: is the browser enough?',
        body: [
          { code: { label: 'for one single date', lang: 'html', src: "<label>Date <input type=\"date\" min=\"2027-01-01\" max=\"2027-12-31\"></label>" } },
          'This is ready, works with the keyboard, on every phone and in every language. For a birthday it is always the better choice.',
          'You need your own calendar if several months should be seen, if some days are taken, or for a range from … to.',
          { think: { q: 'What is wrong with a calendar for a birthday?', a: 'You would have to go back hundreds of months. Typing is faster.' } }
        ]
      },
      {
        title: 'A day is a text',
        body: [
          { word: ['Moment', '`Date` stores milliseconds since 1970: a point in time for the whole world.'] },
          { word: ['Time zone', 'Which **day** this is depends on where you are.'] },
          { word: ['ISO date', 'So we store a day as text: `\'2027-05-01\'`. It has no time and no zone, so nothing can shift. And you can compare it: `\'2027-05-01\' < \'2027-05-12\'` is right, because the year stands at the front.'] },
          { play: { id: 'shift', title: 'Try it: the wrong day', js: "const date = new Date('2027-05-01');         // means: midnight in UTC\n\nfor (const timeZone of ['Asia/Kolkata', 'Europe/London', 'America/New_York']) {\n  const text = date.toLocaleDateString('en-GB', { timeZone, day: 'numeric', month: 'long' });\n  console.log(timeZone, '->', text);\n}", task: 'Which places in the world see the wrong day: those east or west of London?' } },
          { think: { q: 'What do you send to the server for a booking?', a: 'The text `\'2027-05-01\'`. Not `toISOString()`, which can already be the day before or after.' } }
        ]
      },
      {
        title: 'Calculate in UTC',
        body: [
          { word: ['Summer time', 'In many countries the clock is changed twice a year. Then one day has 25 hours. If you add 24 hours, you land on the **same** day.'] },
          { word: ['UTC', 'There is no summer time. Every day has exactly 24 hours. So we calculate there, and return to the text at once:'] },
          { play: { id: 'add', title: 'Try it: addDays', js: "const DAY = 24 * 60 * 60 * 1000;\nconst toNumber = day => Date.parse(day + 'T00:00:00Z');         // Z means UTC\nconst toDay = number => new Date(number).toISOString().slice(0, 10);\nconst addDays = (day, count) => toDay(toNumber(day) + count * DAY);\n\nconsole.log(addDays('2027-05-01', 1));\nconsole.log(addDays('2027-05-01', -1));\nconsole.log(addDays('2028-02-28', 1));        // leap year\nconsole.log(addDays('2027-12-31', 1));\nconsole.log((toNumber('2027-05-12') - toNumber('2027-05-01')) / DAY, 'nights');", task: 'How many days are there between today and the end of the year?' } },
          { think: { q: 'Why do we not have to think of leap years ourselves?', a: '`Date` knows how long each month is. We only add milliseconds.' } }
        ]
      },
      {
        title: 'Build the grid',
        body: [
          { word: ['Grid', 'Seven columns. The only question: under which weekday does the 1st stand? Before it there are empty places.'] },
          '`getUTCDay()` returns 0 for Sunday, 1 for Monday, up to 6. If the week begins with Monday, we have to shift: `(weekday - 1 + 7) % 7`.',
          { stepper: 'build' },
          { play: { id: 'grid', title: 'Try it: monthGrid', js: "const DAY = 86400000;\nconst toNumber = day => Date.parse(day + 'T00:00:00Z');\nconst toDay = number => new Date(number).toISOString().slice(0, 10);\n\nfunction monthGrid(month, firstDay = 1) {            // '2027-05', 1 = Monday\n  const first = toNumber(month + '-01');\n  const empty = (new Date(first).getUTCDay() - firstDay + 7) % 7;\n  return Array.from({ length: 42 }, (_, i) => {      // always 6 weeks\n    const day = toDay(first + (i - empty) * DAY);\n    return day.startsWith(month) ? day : null;       // not this month: empty\n  });\n}\n\nconst grid = monthGrid('2027-05');\nconsole.log('Mo Tu We Th Fr Sa Su');\nfor (let week = 0; week < 6; week++) {\n  console.log(grid.slice(week * 7, week * 7 + 7).map(d => d ? d.slice(8) : ' .').join(' '));\n}", task: 'In India and the USA calendars often begin with Sunday. Call `monthGrid(\'2027-05\', 0)` and change the heading.' } },
          { think: { q: 'Why always six rows, although five are often enough?', a: 'So that the calendar does not change its height when you turn the page. The buttons would jump.' } }
        ]
      },
      {
        title: 'From one state to the whole picture',
        body: [
          'Beginners often store the month, the year, the grid, the selected day and the active day. Then five things must fit together. How little is enough?',
          { table: { title: 'What is stored, what is calculated?', head: ['Thing', 'Stored?', 'Where does it come from?'], rows: [
            ['chosen day', 'yes', "`'2027-05-12'`"],
            ['active day (focus)', 'yes', "`'2027-05-31'`"],
            ['shown month', 'no', '`active.slice(0, 7)`'],
            ['grid with 42 days', 'no', '`monthGrid(month)`'],
            ['heading "May 2027"', 'no', 'formatted from the month'],
            ['is this day grey?', 'no', 'does it belong to another month?'],
            ['is this day chosen?', 'no', '`day === chosen`']
          ] } },
          { play: { id: 'month', title: 'Try it: everything from two values', task: "Set `active` to `'2027-02-28'`. In which row does the month end?", js: "const DAY = 86_400_000;\nconst toNumber = day => Date.parse(day + 'T00:00:00Z');\nconst toDay = n => new Date(n).toISOString().slice(0, 10);\n\nfunction monthGrid(month, weekStart = 1) {                     // '2027-05', 1 = Monday\n  const first = toNumber(month + '-01');\n  const shift = (new Date(first).getUTCDay() - weekStart + 7) % 7;   // how many days of the last month come first?\n  return Array.from({ length: 42 }, (_, i) => toDay(first + (i - shift) * DAY));\n}\nconst active = '2027-05-31', chosen = '2027-05-12';\nconst month = active.slice(0, 7);\nconst grid = monthGrid(month);\nconsole.log(month, '  Mo  Tu  We  Th  Fr  Sa  Su');\nfor (let w = 0; w < 6; w++) console.log('        ' + grid.slice(w * 7, w * 7 + 7).map(day => {\n  const n = day.startsWith(month) ? String(Number(day.slice(8))) : '.';\n  return (day === chosen ? '(' + n + ')' : day === active ? '[' + n + ']' : n).padStart(4);\n}).join(''));" } },
          'Now change only `active`, and everything else follows: the month, the heading, the grid. "Next month" is nothing but a new active day. There is no second state that one could forget.',
          { think: { q: 'You press "arrow down" on 31 May. What has to be done so that June appears?', a: 'Nothing special. `active` becomes `2027-06-07`, and since the month is calculated from it, June is drawn.' } }
        ]
      },
      {
        title: 'Move with the keyboard',
        body: [
          '31 days must not be 31 tab stops. So one day is reachable with Tab, and arrow keys move inside (roving tabindex).',
          { table: { title: 'The keys', head: ['Key', 'Goes to'], rows: [['left, right', 'one day'], ['up, down', 'one week: ±7 days'], ['Home, End', 'beginning and end of the week'], ['Page Up, Page Down', 'previous, next month'], ['Enter, Space', 'choose']] } },
          'With `addDays` these are single lines. If the day lands in another month, the calendar shows that month. So **one** state is enough: the active day. The month is its first seven characters: `active.slice(0, 7)`.',
          { demo: 0 },
          { think: { q: '31 May, and then "next month". Which day is active?', a: 'There is no 31 June. Take the last day of the month: 30 June.' } }
        ]
      },
      {
        title: 'One month further, and the 31st',
        body: [
          '"Same day, next month" sounds easy. But 31 May plus one month: there is no 31 June. What does JavaScript do?',
          { play: { id: 'overflow', title: 'Try it: 31 May plus one month', task: 'What comes for `2028-01-31` plus one month? 2028 is a leap year.', js: "const naive = day => { const d = new Date(day + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + 1); return d.toISOString().slice(0, 10); };\n\nfunction addMonths(day, n) {\n  const [y, m, d] = day.split('-').map(Number);\n  const target = new Date(Date.UTC(y, m - 1 + n, 1));                                        // the first of the target month\n  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();   // its last day\n  target.setUTCDate(Math.min(d, last));                                                      // never further than that\n  return target.toISOString().slice(0, 10);\n}\nfor (const day of ['2027-05-15', '2027-05-31', '2027-01-31'])\n  console.log(day, '| naive:', naive(day), '| right:', addMonths(day, 1));" } },
          'JavaScript calculates "31 June" as "one day after 30 June", so 1 July. A whole month is skipped. This mistake only appears on the last days of a month, so it is often found by customers and not by developers.',
          'The little trick in the function is the day **0**: `Date.UTC(2027, 6, 0)` is "one day before 1 July", so the last day of June. So you do not need a list of the lengths of the months, and leap years are right too.',
          { think: { q: 'From 31 January one month forwards, and then one back. Where are you?', a: 'On 28 January. The 31 was lost in February. If this disturbs people, remember the wanted day "31" as long as somebody only changes months.' } }
        ]
      },
      {
        title: 'Names and ranges',
        body: [
          { word: ['Intl.DateTimeFormat', 'A button with only "12" says little. Give it the full name: "Wednesday, 12 May 2027". In every language, without your own list of months:'] },
          { play: { id: 'name', title: 'Try it: the full name', js: "function fullName(day, language) {\n  return new Intl.DateTimeFormat(language, { dateStyle: 'full', timeZone: 'UTC' })\n    .format(new Date(day + 'T00:00:00Z'));\n}\n\nconsole.log(fullName('2027-05-12', 'en-IN'));\nconsole.log(fullName('2027-05-12', 'en-US'));\nconsole.log(fullName('2027-05-12', 'hi-IN'));", task: 'Leave out `timeZone: \'UTC\'`. For whom would the day then be wrong?' } },
          { word: ['Range', 'First click: beginning. Second click: end. If the second day is **before** the first one, simply exchange them. No error message is needed.'] },
          { code: { label: 'two clicks', lang: 'js', src: "function click(range, day) {\n  if (!range.from || range.to) return { from: day, to: null };        // begin anew\n  return day < range.from ? { from: day, to: range.from } : { from: range.from, to: day };\n}\nconst isInside = day => range.to && day >= range.from && day <= range.to;" } },
          { demo: 1 },
          { think: { q: 'Why can we compare days with `<`?', a: 'As text `2027-05-12` the year stands first, then month, then day, always with two digits. So alphabetical order is time order.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Which day is today?', body: [
        'This is the only question that needs a time zone. `new Intl.DateTimeFormat(\'sv-SE\').format(new Date())` returns `2027-05-01` in the zone of the user. Swedish spelling is ISO spelling.'
      ] },
      { title: 'Temporal', body: [
        'The new type `Temporal.PlainDate` is a day without a time zone, exactly what we need. `date.add({ days: 1 })` is always right. Check whether your browsers know it, otherwise there is a polyfill.'
      ] },
      { title: 'Locked days', body: [
        'Use `aria-disabled` and not `disabled`, so that you can go over them with the arrow keys. In the name say why: "12 May, already taken".'
      ] },
      { title: 'In a popup', body: [
        'If the calendar opens on a button, use `<dialog>`. The focus goes to the active day, and after choosing back to the button, whose name contains the chosen date.'
      ] }
    ],
    walk: [
      'The complete calendar with keyboard:',
      { code: { label: 'Calendar.jsx', lang: 'jsx', src: "const DAY = 86_400_000;\nconst toNumber = day => Date.parse(day + 'T00:00:00Z');\nconst toDay = number => new Date(number).toISOString().slice(0, 10);\nconst addDays = (day, count) => toDay(toNumber(day) + count * DAY);\nconst weekday = day => new Date(toNumber(day)).getUTCDay();\n\nfunction addMonths(day, count) {\n  const [year, month, date] = day.split('-').map(Number);\n  const last = new Date(Date.UTC(year, month + count, 0)).getUTCDate();   // last day of the month\n  return toDay(Date.UTC(year, month - 1 + count, Math.min(date, last)));\n}\n\nfunction monthGrid(month, firstDay) {\n  const first = month + '-01';\n  const empty = (weekday(first) - firstDay + 7) % 7;\n  return Array.from({ length: 42 }, (_, i) => {\n    const day = addDays(first, i - empty);\n    return day.startsWith(month) ? day : null;\n  });\n}\n\nconst write = (day, options) =>\n  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(toNumber(day));\n\nfunction Calendar({ value, onChange, firstDay = 1 }) {\n  const [active, setActive] = useState(value);\n  const gridRef = useRef(null);\n  const grid = monthGrid(active.slice(0, 7), firstDay);\n\n  function onKeyDown(event) {\n    const place = (weekday(active) - firstDay + 7) % 7;\n    const next = {\n      ArrowLeft: () => addDays(active, -1),\n      ArrowRight: () => addDays(active, 1),\n      ArrowUp: () => addDays(active, -7),\n      ArrowDown: () => addDays(active, 7),\n      Home: () => addDays(active, -place),\n      End: () => addDays(active, 6 - place),\n      PageUp: () => addMonths(active, -1),\n      PageDown: () => addMonths(active, 1),\n    }[event.key];\n    if (!next) return;\n    event.preventDefault();\n    flushSync(() => setActive(next()));\n    gridRef.current.querySelector('[tabindex=\"0\"]').focus();\n  }\n\n  return (\n    <div>\n      <button onClick={() => setActive(addMonths(active, -1))}>Previous month</button>\n      <h2 aria-live=\"polite\">{write(active, { month: 'long', year: 'numeric' })}</h2>\n      <button onClick={() => setActive(addMonths(active, 1))}>Next month</button>\n\n      <div ref={gridRef} role=\"grid\" aria-label=\"Choose a day\" onKeyDown={onKeyDown}>\n        {[0, 1, 2, 3, 4, 5].map(week => (\n          <div role=\"row\" key={week} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 2.5rem)' }}>\n            {grid.slice(week * 7, week * 7 + 7).map((day, i) => (\n              <div role=\"gridcell\" key={i} aria-selected={day !== null && day === value}>\n                {day && (\n                  <button\n                    tabIndex={day === active ? 0 : -1}\n                    aria-label={write(day, { dateStyle: 'full' })}\n                    onClick={() => { setActive(day); onChange(day); }}\n                  >\n                    {Number(day.slice(8))}\n                  </button>\n                )}\n              </div>\n            ))}\n          </div>\n        ))}\n      </div>\n    </div>\n  );\n}", notes: [
        '**One state, `active`.** The month shown is calculated from it.',
        '**`flushSync`** draws the new day at once, so that it can be focused. It may be in another month.',
        '**After "Next month"** the focus stays on this button. So you can press it several times.',
        '**`addMonths`:** day 0 of the following month is the last day of this month. A useful trick of `Date`.'
      ] } },
      { code: { label: 'App.jsx', lang: 'jsx', src: "function App() {\n  const [day, setDay] = useState('2027-05-12');\n  return (\n    <>\n      <Calendar value={day} onChange={setDay} />\n      <p role=\"status\">Chosen: {day}</p>\n    </>\n  );\n}" } }
    ],
    mistakes: [
      { wrong: '`new Date(\'2027-05-01\')` is the first of May.', right: 'It is a moment: midnight in UTC. In America it is still April.' },
      { wrong: 'Tomorrow is `Date.now() + 24 * 60 * 60 * 1000`.', right: 'Not with summer time. Calculate with days in UTC.' },
      { wrong: '`toISOString()` for the server.', right: 'It may shift the day. Send the text of the day.' },
      { wrong: 'Each day is a tab stop.', right: 'One stop, arrow keys inside.' },
      { wrong: 'An error if the end is before the beginning.', right: 'Simply exchange the two.' },
      { wrong: '`setUTCMonth(m + 1)` on the 31st.', right: 'It jumps over a month. Go to the first of the target month, and limit the day to its last one.' }
    ],
    say: [
      'First I ask whether input type date is enough. If not, I store a day as text in the form 2027-05-01. It has no time zone and can be compared.',
      'I calculate in UTC, because every day has 24 hours there. The grid has six weeks, and the number of empty places is the weekday of the first minus the first day of the week, modulo seven.',
      'One state, the active day, decides about focus and month. Arrow keys move by a day or a week, Page Up and Down by a month. Each day has its full name. Two clicks make a range, in any order.'
    ],
    follow: [
      ['With which day does the week begin?', 'It depends on the country: Monday in Europe, Sunday in the USA and often in India. `new Intl.Locale(\'en-US\').getWeekInfo()` knows it in newer browsers.'],
      ['How do you test it?', 'With February in a leap year, a month that begins on Sunday, 31 January plus one month, and with the browser in another time zone.'],
      ['Would you use a library?', 'For real projects often yes, for example React Aria. For calculating, date-fns or Temporal.'],
      ['What changes with times, for example 14:00?', 'Then you need the time zone of the place. "14:00 in Pune" is a moment, and the same for everybody only with its zone.'],
      ['What is 31 May plus one month?', 'JavaScript says 1 July, because there is no 31 June. I limit the day to the last one of the target month, so 30 June.'],
      ['How much state does the calendar need?', 'Two days: the chosen one and the active one. Month, heading and grid are calculated.']
    ],
    quiz: [
      ['How do we store a day?', 'As text: `2027-05-01`.'],
      ['What is `new Date(\'2027-05-01\')`?', 'A moment: midnight in UTC.'],
      ['Why do we calculate in UTC?', 'There every day has 24 hours.'],
      ['The 1st is a Saturday, the week begins on Monday. How many empty places?', 'Five.'],
      ['Which key goes to the same weekday in the next week?', 'Arrow down.'],
      ['Which state does the calendar need?', 'Only the active day.'],
      ['How do you get the last day of a month?', 'Day 0 of the following month: `new Date(Date.UTC(y, m + 1, 0))`.']
    ],
    takeaways: [
      'A day is a text, not a `Date`.',
      'Calculate in UTC.',
      'Empty places: weekday, modulo 7.',
      'One active day for focus and month.',
      'Names come from `Intl`.'
    ],
    figures: [
      {
        id: 'grid', viewBox: '0 0 360 210', title: 'May 2027',
        desc: 'Seven columns from Monday to Sunday. The first of May is a Saturday, so there are five empty places before it.',
        caption: '1 May 2027 is a Saturday: five empty places come before it.',
        svg: `${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d, i) => T(30 + i * 50, 18, d, 'd-dim d-small d-mid')).join('')}${Array.from({ length: 21 }, (_, i) => { const n = i - 4; return B(8 + (i % 7) * 50, 30 + Math.floor(i / 7) * 58, 44, 50, n < 1 ? 'f-grey d-dash' : n === 1 ? 'f-yellow' : 'f-blue', n < 1 ? '' : String(n)); }).join('')}`
      }
    ],
    steppers: [
      {
        id: 'build', viewBox: '0 0 360 160', title: 'How many empty places?',
        desc: 'getUTCDay gives 6 for Saturday. Minus 1 for Monday is 5. For Sunday: 0 minus 1 plus 7 is 6.',
        svg: frames([
          ['May 2027: the 1st is a Saturday. getUTCDay() returns 6.', `${B(8, 20, 344, 48, 'f-yellow', 'weekday = 6', 'Sunday 0, Monday 1, … Saturday 6')}`],
          ['The week begins with Monday (1). So (6 - 1 + 7) % 7 = 5 empty places.', `${B(8, 20, 344, 48, 'f-yellow', '(6 - 1 + 7) % 7 = 5')}${[0, 1, 2, 3, 4, 5, 6].map(i => B(8 + i * 50, 86, 44, 44, i < 5 ? 'f-grey d-dash' : 'f-green', i < 5 ? '' : String(i - 4))).join('')}`],
          ['August 2027 begins on a Sunday: 0. (0 - 1 + 7) % 7 = 6. Without the + 7 it would be -1.', `${B(8, 20, 344, 48, 'f-yellow', '(0 - 1 + 7) % 7 = 6')}${[0, 1, 2, 3, 4, 5, 6].map(i => B(8 + i * 50, 86, 44, 44, i < 6 ? 'f-grey d-dash' : 'f-green', i < 6 ? '' : '1')).join('')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Move and choose a range',
        intro: 'Tab into the calendar, move with the arrow keys and Page Down, and press Enter twice for a range.',
        markup: `<div class="demo-controls"><button type="button" class="cp-b">Previous month</button><b class="cp-m"></b><button type="button" class="cp-n">Next month</button></div><div class="demo-stage"><div class="cp-g" role="group" aria-label="Days"></div></div><p class="demo-readout cp-r" aria-live="polite"></p>`,
        css: `.cp-g{display:grid;grid-template-columns:repeat(7,38px);gap:3px}.cp-g button{height:34px;padding:0;border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:6px}.cp-g .in{background:var(--accent);color:var(--card)}`,
        js(root, G) {
          const $ = s => root.querySelector(s), D = 864e5, num = d => Date.parse(d + 'T00:00:00Z'), day = n => new Date(n).toISOString().slice(0, 10), add = (d, n) => day(num(d) + n * D), wr = (d, o) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' }).format(num(d));
          let a = '2027-05-12', f = null, t = null; const mon = (d, c) => { const [y, m, x] = d.split('-').map(Number); return day(Date.UTC(y, m - 1 + c, Math.min(x, new Date(Date.UTC(y, m + c, 0)).getUTCDate()))); };
          function pick(d) { if (!f || t) { f = d; t = null; } else if (d < f) { t = f; f = d; } else t = d; a = d; draw(true, t ? 'From ' + wr(f, { day: 'numeric', month: 'long' }) + ' to ' + wr(t, { day: 'numeric', month: 'long' }) + ': ' + ((num(t) - num(f)) / D + 1) + ' days.' : 'Beginning: ' + wr(f, { dateStyle: 'full' }) + '. Now the end.'); }
          function draw(foc, msg) { const m = a.slice(0, 7), e = (new Date(num(m + '-01')).getUTCDay() + 6) % 7; $('.cp-m').textContent = wr(a, { month: 'long', year: 'numeric' }); $('.cp-g').replaceChildren(...Array.from({ length: 42 }, (_, i) => { const d = add(m + '-01', i - e); if (!d.startsWith(m)) return document.createElement('span'); const b = document.createElement('button'); b.type = 'button'; b.textContent = Number(d.slice(8)); b.tabIndex = d === a ? 0 : -1; b.setAttribute('aria-label', wr(d, { dateStyle: 'full' })); if (d === f || (t && d >= f && d <= t)) b.className = 'in'; b.addEventListener('click', () => pick(d)); return b; })); if (foc) $('.cp-g [tabindex="0"]').focus(); G.put($('.cp-r'), msg || 'Active: ' + wr(a, { dateStyle: 'full' })); }
          $('.cp-g').addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (s) a = add(a, s); else if (e.key === 'PageDown') a = mon(a, 1); else if (e.key === 'PageUp') a = mon(a, -1); else return; e.preventDefault(); draw(true); });
          $('.cp-b').addEventListener('click', () => { a = mon(a, -1); draw(); }); $('.cp-n').addEventListener('click', () => { a = mon(a, 1); draw(); }); draw();
        },
        read: 'Choose the later day first: the two are exchanged.'
      },
      {
        title: 'Which day is it there?',
        intro: 'The moment new Date("2027-05-01"), seen from different places.',
        markup: `<div class="demo-controls"><label>Place <select class="tz-s"><option value="Asia/Kolkata">Delhi</option><option value="Asia/Tokyo">Tokyo</option><option value="Europe/London">London</option><option value="America/New_York">New York</option><option value="America/Los_Angeles">Los Angeles</option></select></label></div><div class="demo-stage"><b class="tz-o"></b></div><p class="demo-readout tz-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const s = root.querySelector('.tz-s'), d = new Date('2027-05-01');
          function draw() { const o = { timeZone: s.value, dateStyle: 'long', timeStyle: 'short' }, day = new Intl.DateTimeFormat('en-GB', { timeZone: s.value, day: 'numeric' }).format(d); G.put(root.querySelector('.tz-o'), new Intl.DateTimeFormat('en-GB', o).format(d)); G.put(root.querySelector('.tz-r'), day === '1' ? 'The right day, by luck.' : 'The day before! The text "2027-05-01" would have been right everywhere.'); }
          s.addEventListener('change', draw); draw();
        },
        read: 'West of London it is still the day before at this moment.'
      }
    ],
    prereqs: [['keyboard-navigation-focus', 'one tab stop and arrow keys'], ['accessibility-basics', 'names and roles'], ['js-basics', 'texts and numbers']],
    related: ['keyboard-navigation-focus', 'tic-tac-toe-nxn', 'countdown-timer', 'accessibility-basics', 'html-forms'],
    staff: [
      'A text field next to the calendar helps everybody who knows the date.',
      'The server has the last word about free days, and the page must take a no well.',
      'Say whether you sell days or nights, in words, next to the number.',
      'Hide the way of counting behind a few functions, and exchange it for Temporal later.'
    ],
    sources: [
      ['W3C APG: Date Picker Dialog Example', 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/'],
      ['W3C APG: Grid pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/grid/'],
      ['MDN: Date, date time string format', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date#date_time_string_format'],
      ['MDN: Temporal.PlainDate', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal/PlainDate'],
      ['MDN: Intl.Locale.prototype.getWeekInfo()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Locale/getWeekInfo'],
      ['MDN: input type="date"', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date'],
      ['Web Platform Status: Temporal', 'https://webstatus.dev/features/temporal']
    ],
    portal: {
      good: ['A day is the text `YYYY-MM-DD`; calculate in UTC. `new Date(\'2027-05-01\')` is midnight UTC, so America sees 30 April; adding 24 hours in local time fails with summer time.', 'Grid: six weeks, `(weekday - firstDay + 7) % 7` empty places; one active day drives focus and month; arrow keys, Page Up and Down; a range in any click order.'],
      code: { lang: 'js', tags: ['dates', 'ui', 'accessibility'], src: "const DAY = 86_400_000;                       // exact, because we stay in UTC\nconst toNumber = day => Date.parse(`${day}T00:00:00Z`);\nconst toDay = number => new Date(number).toISOString().slice(0, 10);\nconst addDays = (day, n) => toDay(toNumber(day) + n * DAY);\n\nfunction monthGrid(month, firstDay = 1) {      // '2027-05', 1 is Monday\n  const first = `${month}-01`;\n  const empty = (new Date(toNumber(first)).getUTCDay() - firstDay + 7) % 7;\n  return Array.from({ length: 42 }, (_, i) => {\n    const day = addDays(first, i - empty);\n    return day.startsWith(month) ? day : null;\n  });\n}" }
    }
  });
})();
