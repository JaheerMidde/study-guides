(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // May 2026, from Monday. The first of May is a Friday. inn: days in the stay, foc: focus, bad: taken.
  const may = (x, y, inn = [], foc = 0, bad = [], u = 40, h = 25) => ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d, i) => T(x + i * u + u / 2 - 2, y - 6, d, S + ' d-mid')).join('') +
    Array.from({ length: 31 }, (_, i) => { const d = i + 1, p = i + 4, cx = x + (p % 7) * u, cy = y + Math.floor(p / 7) * h; return `${inn.includes(d) ? `<rect class="f-green" x="${cx}" y="${cy}" width="${u - 4}" height="${h - 3}" rx="3"/>` : ''}${foc === d ? `<rect class="f-none d-line" x="${cx}" y="${cy}" width="${u - 4}" height="${h - 3}" rx="3"/>` : ''}${T(cx + u / 2 - 2, cy + h / 2 + 4, d, (bad.includes(d) ? 'd-bad' : 'd-text') + ' d-small d-mid')}`; }).join('');
  // One stepper frame.
  const fr = (what, inn, foc, state, says) => `${T(12, 20, what, 'd-warn')}${may(16, 56, inn, foc, [20])}${T(330, 66, 'range', 'd-dim')}${B(330, 74, 378, 34, 'f-blue', [state, 'd-mono d-small'])}${T(330, 142, 'says', 'd-dim')}${T(330, 166, says)}${T(330, 196, '20 May is taken', 'd-bad d-small')}`;
  const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  registerGuide('calendar-date-picker', {
    schema: 2,
    id: 'calendar-date-picker', track: 'extras', order: 8, level: 'Medium',
    title: 'Calendar and date picker: month grid, keyboard and ranges',
    concepts: ['ui', 'accessibility', 'dates', 'algorithms'],
    verified: '2026-12-25',
    goal: 'On a lake in Finland floats a small raft with a sauna on it. People rent it for whole days. Priska, who lives in New York, books it from 1 May, and the confirmation says 30 April. Another guest pays for 25 October twice. By the end of this guide you will be able to build a calendar for a stay from one day to another: with days that are the same day everywhere on Earth, a month grid, all keys of the W3C pattern, and a clear answer to the question whether you should build it at all.',
    question: ['Calendar and date picker: month grid, keyboard and ranges.'],
    ask: [
      'How do you build the **grid of a month** for any month and any first day of the week?',
      "Why does `new Date('2026-05-01')` show **30 April** in New York?",
      'Why is **adding 24 hours** not the same as "the next day"?',
      'Which **roles and keys** does a calendar need, and how do two clicks become a **range**?'
    ],
    plain: 'A page shows a month as a table of days. You choose the first and the last day, with the mouse or with the keyboard. The day that you have clicked is the day that is booked.',
    expects: [
      'That you ask first whether `<input type="date">` is enough.',
      'That a **day** is not a moment, and that you store it as `2026-05-01`.',
      'That you can show both date bugs, with a time zone and with the change of the clocks.',
      'That the grid is one Tab stop, and that Page Up on 31 March leads to 28 February.',
      'That the second click may be **before** the first one, and that a stay may not cover a taken day.'
    ],
    words: [
      ['Time zone', 'A region with the same clock, such as `Europe/Helsinki`.'],
      ['UTC', 'The world time to which all time zones refer. It never changes its clock.'],
      ['Daylight saving time', 'In spring the clock jumps forward an hour, in autumn back. Short: DST.'],
      ['ISO date', 'A day written as year, month, day: `2026-05-01`.'],
      ['Moment', 'One point in time for the whole world. A `Date` in JavaScript is a moment.'],
      ['Leap year', 'A year in which February has 29 days.'],
      ['Grid pattern', 'The W3C description of a table in which the arrow keys move from cell to cell.'],
      ['Roving `tabindex`', 'Only one cell can be reached with Tab. This cell moves along with the focus.'],
      ['Range', 'A first and a last day.'],
      ['Preview', 'What the range would be if you clicked now.'],
      ['`Intl.DateTimeFormat`', 'Writes dates in the language and the form of a country.'],
      ['Temporal', 'The new date objects of JavaScript, with a type for a day without a time.'],
      ['`PlainDate`', 'The type in Temporal for exactly this: a day, no clock, no zone.'],
      ['Clamp', 'To push a value back to the nearest allowed one.']
    ],
    prereqs: [
      ['keyboard-navigation-focus', 'one Tab stop and arrow keys'],
      ['accessibility-basics', 'names, roles and states'],
      ['js-basics', 'texts, numbers and comparing them']
    ],
    analogy: {
      title: 'the wall calendar and the wrist watch',
      paras: [
        'In the hut by the lake hangs a paper calendar. Rauha, who owns the raft, writes "Priska" into the square of 1 May. This square is **a day**. It has no clock. If somebody carries the calendar to New York, the name still stands in the same square.',
        'A wrist watch is different. When it is midnight at the lake, it is five in the afternoon in New York, and **the day before**. A `Date` in JavaScript is such a watch: one moment, and each place reads another time from it. Most mistakes in this task have the same root: somebody writes a square of the wall calendar down as a time on a watch, sends it around the world, and reads it from another watch.'
      ]
    },
    figures: [
      {
        id: 'zone', viewBox: '0 0 720 214', title: 'One text, one moment, two days',
        desc: "The text 2026-05-01 is given to new Date. It becomes the moment midnight UTC on 1 May. In New York this moment is 30 April, 20:00. In Helsinki it is 1 May, 03:00. Below: a day kept as a text is 1 May in both places.",
        caption: '`new Date(\'2026-05-01\')` means **midnight in UTC**. West of Greenwich that is still the day before.',
        svg: `${B(12, 38, 170, 50, 'f-grey', ["'2026-05-01'", M])}${A('M184 63 H216')}${B(220, 38, 190, 50, 'f-yellow', ['one moment', 'd-bold'], ['1 May, 00:00 UTC', S])}${A('M412 54 L466 34', '-bad')}${A('M412 72 L466 92')}${B(470, 10, 238, 46, 'f-red', 'New York: 30 April, 20:00')}${B(470, 72, 238, 46, 'f-grey', 'Helsinki: 1 May, 03:00')}
          ${B(12, 150, 170, 50, 'f-green', ["'2026-05-01'", M])}${A('M184 175 H466', '-good')}${T(325, 166, 'stays a text', 'd-good d-mid')}${B(470, 150, 238, 50, 'f-green', '1 May, everywhere')}`
      },
      {
        id: 'dst', viewBox: '0 0 720 190', title: 'The day with 25 hours',
        desc: 'A time line in Helsinki in October 2026. 24 October 00:00, plus 24 hours is 25 October 00:00, plus 24 hours is 25 October 23:00 because this day has 25 hours, plus 24 hours is 26 October 23:00. So 25 October comes twice.',
        caption: 'Helsinki, October 2026: adding 24 hours gives **25 October twice**. In spring a day can be skipped.',
        svg: `${B(12, 60, 200, 44, 'f-grey', '24 October', ['24 hours', S])}${B(216, 60, 208, 44, 'f-yellow', ['25 October', 'd-bold'], ['25 hours', S])}${B(428, 60, 200, 44, 'f-grey', '26 October', ['24 hours', S])}
          ${[[12, '24 Oct, 00:00'], [216, '25 Oct, 00:00'], [416, '25 Oct, 23:00'], [620, '26 Oct, 23:00']].map(([x, t], i) => `${L(`M${x} 52 V118`)}${T(x + (i === 2 ? -6 : i === 3 ? 6 : 4), 138, t, (i === 2 ? 'd-bad' : 'd-text') + ' d-small' + (i ? ' d-mid' : ''))}`).join('')}${A('M20 44 C80 18 160 18 212 44')}${A('M222 44 C280 18 360 18 412 44', '-bad')}${A('M422 44 C480 18 560 18 616 44')}${T(114, 18, '+ 24 h', S + ' d-mid')}${T(316, 18, '+ 24 h', S + ' d-mid')}${T(520, 18, '+ 24 h', S + ' d-mid')}${T(12, 176, 'In UTC every day has 24 hours. There the same sum is always right.', 'd-dim')}`
      },
      {
        id: 'grid', viewBox: '0 0 720 226', title: 'How many places are empty before the first day?',
        desc: 'The grid of May 2026 with the week from Monday. The first of May is a Friday, so four places are empty before it. The formula is the weekday minus the first day of the week, plus seven, modulo seven: 5 minus 1 plus 7 is 11, modulo 7 is 4. With the week from Sunday it is 5.',
        caption: '`(weekday - firstDay + 7) % 7` places stay **empty**. The rest is counting.',
        svg: `${Array.from({ length: 4 }, (_, i) => `<rect class="f-none d-dash" x="${16 + i * 40}" y="46" width="36" height="22" rx="3"/>`).join('')}${may(16, 46, [1], 0, [])}
          ${T(330, 58, '1 May 2026 is a Friday: 5', 'd-bold')}${T(330, 92, 'week from Monday (1):', 'd-text')}${T(330, 114, '(5 - 1 + 7) % 7 = 4', M)}${T(330, 148, 'week from Sunday (0):', 'd-text')}${T(330, 170, '(5 - 0 + 7) % 7 = 5', M)}${T(330, 206, 'Always six rows, so the page does not jump.', 'd-dim')}`
      },
      {
        id: 'clicks', viewBox: '0 0 720 204', title: 'Two clicks make a stay',
        desc: 'Three states. Nothing chosen. After the first click: from is set, to is empty, and a preview follows the mouse or the focus. After the second click: a range, sorted by day. If a taken day is in between, the second click counts as a new first click. A third click begins again.',
        caption: 'Only **three** states. The order of the clicks does not matter.',
        svg: `${B(12, 64, 160, 62, 'f-grey', ['nothing', 'd-bold'], ['from: -, to: -', S])}${A('M174 95 H252')}${T(213, 84, 'click', S + ' d-mid')}${B(256, 64, 190, 62, 'f-yellow', ['first day', 'd-bold'], ['a preview follows', S])}${A('M448 95 H526', '-good')}${T(487, 84, 'click', S + ' d-mid')}${B(530, 64, 178, 62, 'f-green', ['stay', 'd-bold'], ['sorted: from, to', S])}
          ${A('M310 128 C300 176 400 176 392 130', '-bad')}${T(352, 190, 'a taken day in between: begin again here', 'd-bad d-mid')}${A('M620 62 C600 14 400 14 372 60')}${T(500, 18, 'a third click begins a new stay', 'd-dim d-mid')}`
      },
      {
        id: 'choose', viewBox: '0 0 720 194', title: 'Do you need a calendar of your own?',
        desc: 'Three cases. A birthday: three text fields or input type date, no calendar. One day soon: input type date with min and max, the browser brings a calendar. A stay with taken days or prices: your own calendar, or a tested library.',
        caption: 'Build your own only when the browser cannot show what matters: **taken days, prices, a stay**.',
        svg: `${[['a birthday', 'text fields', 'nobody turns 400 months back', 'f-green'], ['one day soon', '<input type="date">'.replace('<', '&lt;').replace('>', '&gt;'), 'min and max are enough', 'f-green'], ['a stay, taken days, prices', 'your own, or a library', 'this guide', 'f-yellow']].map(([a, b, c, f], i) => `${B(12, 12 + i * 60, 210, 48, 'f-grey', [a, i === 2 ? 'd-bold d-small' : 'd-bold'])}${A(`M224 ${36 + i * 60} H256`)}${B(260, 12 + i * 60, 210, 48, f, [b, i === 1 ? 'd-mono d-small' : 'd-text'])}${T(486, 41 + i * 60, c, 'd-dim')}`).join('')}`
      }
    ],
    steppers: [{
      id: 'stay', viewBox: '0 0 720 210', title: 'Priska chooses four days, with the keyboard',
      desc: 'Seven frames with the grid of May 2026, the range and the message. The focus is on 13 May, moves to 14 May, Enter sets the first day, the arrows show a preview up to 17 May, Space sets the last day. Then a new first day on 18 May and a second click on 22 May fails because 20 May is taken.',
      svg: `<g class="step-frame" data-caption="Step 1: Tab leads into the grid, to one single day: today, 13 May. The next Tab would leave the grid again.">${fr('Tab', [], 13, 'from: null, to: null', 'Wednesday, 13 May 2026, today')}</g>
        <g class="step-frame" data-caption="Step 2: one arrow to the right, the next day.">${fr('Arrow right', [], 14, 'from: null, to: null', 'Thursday, 14 May 2026')}</g>
        <g class="step-frame" data-caption="Step 3: Enter chooses the first day. The status asks for the last one.">${fr('Enter', [14], 14, "from: '2026-05-14', to: null", 'From 14 May. Now choose the last day.')}</g>
        <g class="step-frame" data-caption="Step 4: three arrows. The preview follows the focus, exactly as it follows the mouse of other people.">${fr('three times arrow right', seq(14, 17), 17, "from: '2026-05-14', to: null", 'Sunday, 17 May 2026')}</g>
        <g class="step-frame" data-caption="Step 5: Space chooses the last day. Four days, both ends included.">${fr('Space', seq(14, 17), 17, "from: '2026-05-14', to: '2026-05-17'", '14 May to 17 May 2026, 4 days.')}</g>
        <g class="step-frame" data-caption="Step 6: Priska changes her mind. A third choice begins a new stay, here on 18 May.">${fr('Arrow right, Enter', [18], 18, "from: '2026-05-18', to: null", 'From 18 May. Now choose the last day.')}</g>
        <g class="step-frame" data-caption="Step 7: 22 May. But the 20th is taken, so there is no stay from 18 to 22. The new click becomes the first day.">${fr('to 22 May, Enter', [22], 22, "from: '2026-05-22', to: null", 'From 22 May. Now choose the last day.')}</g>`
    }],
    bigPicture: [
      'This task looks like a table with 31 numbers. The table is the easy part. There are two hard ones: what a **day** is in a program, and how somebody moves through the table without a mouse.',
      { figure: 'choose' },
      'So begin with the question that many people forget. The browser has a date field, with a calendar, with the language of the person and with the wheel that phone users know. It works in all current browsers since October 2021. For one free day soon, it is better than most things that you will build in an hour.',
      'Rauha needs more: a **stay** from one day to another, and days on which the raft is taken. The built-in field can show neither. So we build one.'
    ],
    stepsIntro: [
      'First the days, without any page. Then the grid, the keys, and at the end the two clicks.'
    ],
    steps: [
      {
        title: 'store a day as a text',
        body: [
          { figure: 'zone' },
          'In JavaScript, a text with only a date is read as midnight **in UTC**. In New York it is then 30 April, eight in the evening. This is the bug of Priska. The same thing happens in the other direction: `new Date(2026, 4, 1)` is midnight at the lake, and `toISOString()` makes `2026-04-30T21:00:00.000Z` of it. So a program in Helsinki sends the wrong day, and in London, in winter, all tests are green.',
          'The answer is not a clever conversion. Do not convert at all. A day is the text `2026-05-01`, in the state, in the form, on the way to the server and in the database.',
          'This form has a present for you: texts can be compared. `\'2026-05-09\' < \'2026-05-10\'` is true, because the year comes first and all parts have the same length.'
        ]
      },
      {
        title: 'count in UTC, where no clock changes',
        body: [
          { figure: 'dst' },
          'To count, we need a number for a moment. In local time, a day can have 23 or 25 hours, and in some countries the clock changes exactly at midnight, so that 00:00 does not exist on that day. We tried it with Cairo: `new Date(2026, 3, 24)` gives 24 April, **01:00**.',
          'UTC has no such days. So `days.js` takes the text, thinks of it as midnight in UTC, adds, and makes a text again. Here, 24 times 60 times 60 times 1,000 milliseconds are really one day. The famous rule "never add 86,400,000" is about local time.',
          'The number never leaves this file. Whoever uses `addDays` gives a text and gets a text.',
          'Months need care. What is one month after 31 January? `setMonth` says 3 March, because it counts on from the 31st of a month with 28 days. People, and the W3C pattern, want the **last day** of February. So compute the length of the target month and take the smaller number.'
        ]
      },
      {
        title: 'build the grid',
        body: [
          { figure: 'grid' },
          'On which weekday is the first day of the month, and with which day does the week begin? From this comes the number of empty places. Then count on, six weeks of seven places.',
          'The first day of the week is not a detail. In Finland it is Monday, in the United States Sunday, in Egypt Saturday. `new Intl.Locale(\'en-US\').getWeekInfo().firstDay` tells you; it gives 7 for Sunday. It is in all current browsers since July 2026, so for older ones keep a value of your own ready.',
          'Always make **six rows**. Months need four, five or six, and if the height changes, the button "Next month" moves away under the finger.',
          'We leave the places before and after the month empty. Some calendars show grey days of the neighbours there. Then 1 June exists twice, on two pages, and a click on it must turn the page. Empty places have no such questions.'
        ]
      },
      {
        title: 'move with the keys of the pattern',
        body: [
          { stepper: 'stay' },
          'There is one state for the focus: `active`, a day. The shown month is simply the month of this day. So an arrow on 31 May leads to 1 June, and the page turns by itself, without a special case.',
          { table: { title: 'Keys, from the W3C example of a date picker', head: ['Key', 'Goes to'], rows: [['left, right', 'the day before, the next day'], ['up, down', 'the same weekday, one week away'], ['Home, End', 'the first and the last day of this week'], ['Page Up, Page Down', 'the month before, the next month'], ['Shift + Page Up, Page Down', 'the year before, the next year'], ['Enter, Space', 'choose']], note: 'If the target month has no such day, take its last one.' } },
          'After a key, the focus must move to the new cell. But this cell may not exist before React has drawn the new month. So remember "it was a key", and set the focus in an effect. After a click on "Next month" the focus must **stay on the button**, or nobody can press it twice.',
          'Days that are taken or over are not skipped. They get `aria-disabled` and the words "not free". Somebody who cannot see the grid would otherwise wonder where Wednesday has gone.'
        ]
      },
      {
        title: 'give each day a name',
        body: [
          'A cell with "14" is clear if you see the column and the heading. A screen reader reads only the button. So its name is complete: "Thursday, 14 May 2026, first day". The words come from `Intl.DateTimeFormat`, in the language of the page.',
          'Give the formatter `timeZone: \'UTC\'`. This is the third place where the wrong day can creep in: the number is midnight in UTC, and without this option the formatter in New York writes 30 April again.',
          'The heading has `aria-live="polite"`, so turning the page is announced. The names of the weekdays are short on the screen and long in the attribute `abbr`.',
          'Making a formatter is slow, and a month needs 31 names. So `write` keeps each formatter in a `Map`.'
        ]
      },
      {
        title: 'make a stay of two clicks',
        body: [
          { figure: 'clicks' },
          'The first click sets `from`. The second one sets `to`. If the second day is earlier, change the two: nobody should get an error for clicking on the end first. A third click begins again.',
          'Between the clicks, show what would happen. The end of the preview is the day under the mouse, or, if there is no mouse, the day with the focus. Many calendars forget the second half, and people with a keyboard choose blindly.',
          'If a taken day is in between, there is no such stay. We take the new day as a new beginning. It is what the person most probably wants, and the status says it.',
          'Say aloud what the numbers mean. The raft is rented by **days**, so 14 to 17 May are four. A hotel sells **nights**, and there the same choice is three. This difference has cost more money than all time zones together.'
        ]
      },
      {
        title: 'ask for today only in one place',
        body: [
          'All of our code works without a clock, except for one question: which day is today? The answer depends on where you ask. When it is five in the morning on 1 May at the lake, it is still 30 April in New York.',
          'For the raft, the lake decides. Rauha cannot rent it out for a day that is already over **there**. So the page asks `todayIn(\'Europe/Helsinki\')` and passes the result in as `today`. The calendar itself never looks at a clock, and that is why its tests need no tricks.',
          'And the server checks again. A page that was left open over midnight has an old `today`.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'And with Temporal?' },
      'JavaScript has a type for exactly this: `Temporal.PlainDate`. With it, `Temporal.PlainDate.from(\'2026-01-31\').add({ months: 1 })` gives `2026-02-28`, and there is no time and no zone in it.',
      'On 14 December 2026 it reached the last of the large browsers, so it is very new. Node 24 does not have it yet. For a public page you need a polyfill for a while. Our `days.js` has 40 lines and the same rules, so you can exchange its inside later, and nobody else will notice. We compared `addDays`, `addMonths` and `weekday` with the calendar of Python for each of the 73,476 days from December 1899 to January 2101, and they agreed.',
      { table: { title: 'What to use for what', head: ['You have', 'Store', 'Example'], rows: [['a day', '`YYYY-MM-DD`', 'a birthday, a stay, a public holiday'], ['a moment', 'UTC, with a `Z` at the end', 'when an order came in'], ['a meeting at a place', 'local time and the name of the zone', '3 June 2027, 18:00, `Europe/Helsinki`']], note: 'The third one is not a moment yet. If a country changes its rules for the clock before June 2027, the meeting is still at 18:00.' } }
    ],
    staffIntro: 'A senior answer adds four things: when to take a library, large amounts of taken days, phones, and other calendars of the world.',
    staffPoints: [
      { title: 'Build, take, or leave out', body: [
        'A calendar for ranges with all keys, languages and screen readers is weeks of work, not 45 minutes. In a product, look first at a library that brings behaviour without a look, such as React Aria. In the review, test three things: the keyboard, a name for each day, and what it gives you, a day or a `Date`.',
        { callout: { kind: 'staff', paras: ['Always offer a text field next to the calendar. Many people know their date and type it quicker than they can find it. Accept a few ways of writing, and show what was understood: "14.5." becomes "Thursday, 14 May 2026".'] } }
      ] },
      { title: 'Taken days come from the server', body: [
        'Load them for each month, and load the next month before somebody turns the page. While they are loading, no day may look free. And between looking and booking somebody else can be quicker. So the server has the last word, and the page must be able to say "18 May has just been taken" and keep the rest of the choice.',
        'For a year with prices, do not check each day in a list. A `Set` of taken days answers at once.'
      ] },
      { title: 'A phone is not a small desktop', body: [
        'There is no mouse, so there is no preview before the second tap. Show the first day clearly, and the sentence below the grid. Seven columns on a screen of 320 pixels are about 45 pixels each, which is just enough for a finger. Two months side by side do not fit; let them stand one below the other.'
      ] },
      { title: 'Not everybody counts like this', body: [
        '`Intl` can write our days in other calendars, for example with the year 2569 in Thailand. Writing is easy. A **grid** for a calendar with other months is another matter, because our `month` is a part of the text. For such a product, begin with Temporal, which knows these calendars, and not with this code.'
      ] }
    ],
    walks: [
      { label: 'days.js: days without a clock', lang: 'js',
        code: `// days.js: a day is a text such as '2026-05-01'. No clock, no time zone.
const DAY = 24 * 60 * 60 * 1000;                  // exact in UTC, where no hour is ever skipped
const toNumber = day => Date.parse(\`\${day}T00:00:00Z\`);
const toDay = number => new Date(number).toISOString().slice(0, 10);

export function isDay(text) {
  const number = /^\\d{4}-\\d\\d-\\d\\d$/.test(text) ? toNumber(text) : NaN;
  return !Number.isNaN(number) && toDay(number) === text;     // refuses 2026-02-30
}

export const addDays = (day, n) => toDay(toNumber(day) + n * DAY);
export const daysBetween = (a, b) => (toNumber(b) - toNumber(a)) / DAY;
export const weekday = day => new Date(toNumber(day)).getUTCDay();    // 0 is Sunday

// 31 January plus one month is the last day of February
export function addMonths(day, n) {
  const [year, month, date] = day.split('-').map(Number);
  const first = Date.UTC(year, month - 1 + n, 1);
  const last = new Date(Date.UTC(year, month + n, 0)).getUTCDate();
  return toDay(first + (Math.min(date, last) - 1) * DAY);
}

// Six weeks of seven places. A place outside of the month is null.
export function monthGrid(month, firstDay = 1) {
  const first = \`\${month}-01\`;
  const before = (weekday(first) - firstDay + 7) % 7;
  return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, place) => {
    const day = addDays(first, week * 7 + place - before);
    return day.startsWith(month) ? day : null;
  }));
}

const formats = new Map();
export function write(day, options, locale) {
  const key = JSON.stringify([locale, options]);
  if (!formats.has(key)) formats.set(key, new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }));
  return formats.get(key).format(toNumber(day));
}

// "Today" is the one question that needs a place
export const todayIn = timeZone =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());`,
        notes: [
          '`isDay` turns the text into a number and back. For `2026-02-30` the number exists, V8 reads it as 2 March, but the text that comes back is another one.',
          '`Date.UTC(year, month + n, 0)` is the day **before** the first of the next month, so the last day of the target month. `Date.UTC` also understands month 12 or -1.',
          '`day.startsWith(month)` decides whether a place is in the month. No numbers are compared.',
          '`en-CA` writes dates as year, month, day with hyphens. This is how `todayIn` gets its text.'
        ] },
      { label: 'range.js: the two clicks', lang: 'js',
        code: `// range.js: two clicks make a stay
import { addDays } from './days.js';

export const sorted = (a, b) => (a <= b ? { from: a, to: b } : { from: b, to: a });   // texts compare correctly
export const inside = (day, { from, to }) => Boolean(from && to) && from <= day && day <= to;

export function choose(range, day, isTaken) {
  if (isTaken(day)) return range;
  if (!range.from || range.to) return { from: day, to: null };        // the first click
  const stay = sorted(range.from, day);
  for (let d = stay.from; d <= stay.to; d = addDays(d, 1)) {
    if (isTaken(d)) return { from: day, to: null };                   // something in between: begin again
  }
  return stay;
}

const STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
export const stepFor = key => STEPS[key];`,
        notes: [
          'The loop asks for each day of the stay. For some weeks this is nothing. If a stay can last for years, ask for the first taken day after `from` instead.',
          'A click on a taken day gives back the same object, so nothing is drawn.'
        ] },
      { label: 'StayCalendar.jsx: heading, grid, status', lang: 'jsx',
        code: `// StayCalendar.jsx: choose the first and the last day of a stay
import { useEffect, useRef, useState } from 'react';
import { addDays, addMonths, daysBetween, monthGrid, weekday, write } from './days.js';
import { choose, inside, sorted, stepFor } from './range.js';

const LONG = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
const SHORT = { day: 'numeric', month: 'long', year: 'numeric' };

export function StayCalendar({ range, onChange, today, min = today, max = addMonths(today, 12), isTaken = () => false, firstDay = 1, locale = 'en-GB' }) {
  const [active, setActive] = useState(range.from ?? today);          // the day with the focus
  const [hover, setHover] = useState(null);
  const cell = useRef(null);
  const byKey = useRef(false);
  const month = active.slice(0, 7);                                   // the shown month follows it
  const closed = day => day < min || day > max || isTaken(day);
  const shown = range.from && !range.to ? sorted(range.from, hover ?? active) : range;

  useEffect(() => {
    if (byKey.current) cell.current?.focus();
    byKey.current = false;
  }, [active]);

  function go(day, key = false) {
    byKey.current = key;
    setActive(day < min ? min : day > max ? max : day);
  }

  function onKeyDown(e) {
    const inWeek = (weekday(active) - firstDay + 7) % 7;
    const target =
      stepFor(e.key) !== undefined ? addDays(active, stepFor(e.key))
      : e.key === 'Home' ? addDays(active, -inWeek)
      : e.key === 'End' ? addDays(active, 6 - inWeek)
      : e.key === 'PageUp' ? addMonths(active, e.shiftKey ? -12 : -1)
      : e.key === 'PageDown' ? addMonths(active, e.shiftKey ? 12 : 1)
      : null;
    if (!target) return;
    e.preventDefault();
    go(target, true);
  }

  function pick(day) {
    if (closed(day)) return;
    setActive(day);
    setHover(null);
    onChange(choose(range, day, closed));
  }

  const note = day => [
    day === today && 'today',
    day === range.from && 'first day', day === range.to && 'last day',
    closed(day) && 'not free'
  ].filter(Boolean).map(text => \`, \${text}\`).join('');

  return (
    <div className="calendar">
      <div className="head">
        <button type="button" onClick={() => go(addMonths(active, -1))} aria-label="Month before">‹</button>
        <h2 id="calendar-month" aria-live="polite">{write(active, { month: 'long', year: 'numeric' }, locale)}</h2>
        <button type="button" onClick={() => go(addMonths(active, 1))} aria-label="Next month">›</button>
      </div>
      <table role="grid" aria-labelledby="calendar-month" onKeyDown={onKeyDown} onPointerLeave={() => setHover(null)}>
        <thead>
          <tr>
            {monthGrid('2026-06', firstDay)[1].map(day => (
              <th key={day} scope="col" abbr={write(day, { weekday: 'long' }, locale)}>{write(day, { weekday: 'short' }, locale)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthGrid(month, firstDay).map((week, i) => (
            <tr key={i}>
              {week.map((day, j) => (
                <td key={j} aria-selected={day ? inside(day, range) : undefined} data-in={(day && inside(day, shown)) || undefined}>
                  {day && (
                    <button
                      type="button"
                      ref={day === active ? cell : undefined}
                      tabIndex={day === active ? 0 : -1}
                      aria-label={write(day, LONG, locale) + note(day)}
                      aria-disabled={closed(day)}
                      aria-current={day === today ? 'date' : undefined}
                      onClick={() => pick(day)}
                      onPointerEnter={() => setHover(day)}
                    >
                      {Number(day.slice(8))}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status">
        {!range.from ? 'Choose the first day.'
          : !range.to ? \`From \${write(range.from, SHORT, locale)}. Now choose the last day.\`
          : \`\${write(range.from, SHORT, locale)} to \${write(range.to, SHORT, locale)}, \${daysBetween(range.from, range.to) + 1} days.\`}
      </p>
      <input type="hidden" name="from" value={range.from ?? ''} />
      <input type="hidden" name="to" value={range.to ?? ''} />
    </div>
  );
}`,
        notes: [
          '`byKey` is a ref: it must not cause a render, it is only a note for the effect.',
          'The names of the weekdays come from a full week of June 2026. Any full week would do.',
          '`go` pushes a day back between `min` and `max`. So Page Up in the current month leads to today and not into the past.',
          'The two hidden fields send the days with a normal form, as texts.'
        ] },
      { label: 'calendar.css: space for six rows', lang: 'css',
        code: `/* calendar.css: six rows always, so nothing below jumps */
.calendar table { border-collapse: collapse; }
.calendar td, .calendar th { width: 2.75rem; height: 2.75rem; padding: 0; text-align: center; }
.calendar td button { width: 100%; height: 100%; border: 0; background: none; font: inherit; color: inherit; }
.calendar [data-in] { background: var(--stay, #cfe8d5); color: #111; }
.calendar [aria-current='date'] { font-weight: 700; text-decoration: underline; }
.calendar [aria-disabled='true'] { text-decoration: line-through; opacity: 0.6; }
.calendar button:focus-visible { outline: 3px solid; outline-offset: -3px; }
.calendar .head { display: flex; justify-content: space-between; align-items: center; max-width: 19.25rem; }`,
        notes: [
          'The empty cells have the same height as the others. That is all that is needed for a calm page.',
          'Taken days are crossed out and not only grey, so the difference does not depend on the contrast.'
        ] },
      { label: 'calendar.test.jsx: four time zones and all keys', lang: 'jsx',
        code: `// calendar.test.jsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterAll, describe, expect, test, vi } from 'vitest';
import { addDays, addMonths, isDay, monthGrid, todayIn, weekday, write } from './days.js';
import { choose } from './range.js';
import { StayCalendar } from './StayCalendar.jsx';

const home = process.env.TZ;
afterAll(() => { process.env.TZ = home; });

describe.each(['America/New_York', 'Europe/Helsinki', 'Asia/Kolkata', 'Africa/Cairo'])('days, on a computer in %s', zone => {
  test('the same answers everywhere, also when the clocks change', () => {
    process.env.TZ = zone;
    expect(write('2026-05-01', { day: 'numeric', month: 'long' }, 'en-GB')).toBe('1 May');
    expect([addDays('2026-10-24', 1), addDays('2026-10-24', 2)]).toEqual(['2026-10-25', '2026-10-26']);
    expect([addDays('2026-03-28', 2), addDays('2026-12-31', 1), addDays('2028-02-28', 1)]).toEqual(['2026-03-30', '2027-01-01', '2028-02-29']);
    expect(weekday('2026-05-01')).toBe(5);
    expect(monthGrid('2026-04').flat().filter(Boolean).length).toBe(30);
  });
});

test('a month later: the last day, if the number does not exist', () => {
  expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
  expect(addMonths('2028-02-29', -12)).toBe('2027-02-28');
  expect(addMonths('2026-11-15', 3)).toBe('2027-02-15');
});

test('the grid of May 2026, from Monday and from Sunday', () => {
  const [first] = monthGrid('2026-05', 1);
  expect(first).toEqual([null, null, null, null, '2026-05-01', '2026-05-02', '2026-05-03']);
  expect(monthGrid('2026-05', 0)[0].indexOf('2026-05-01')).toBe(5);
  expect(monthGrid('2026-02', 0)[0][0]).toBe('2026-02-01');              // four full weeks, two empty ones
  expect(monthGrid('2026-08', 1).filter(week => week.some(Boolean)).length).toBe(6);
});

test('only real days are days', () => {
  expect(['2026-05-01', '2028-02-29'].every(isDay)).toBe(true);
  expect(['2026-02-29', '2026-02-30', '2026-13-01', '1/5/2026', '2026-5-1', ''].some(isDay)).toBe(false);
});

test('"today" depends on the place', () => {
  vi.useFakeTimers({ now: Date.parse('2026-05-01T02:00:00Z') });
  expect([todayIn('Europe/Helsinki'), todayIn('America/New_York')]).toEqual(['2026-05-01', '2026-04-30']);
  vi.useRealTimers();
});

test('two clicks, in any order, and never over a day that is taken', () => {
  const free = () => false;
  const taken = day => day === '2026-05-05';
  const one = choose({ from: null, to: null }, '2026-05-08', free);
  expect(one).toEqual({ from: '2026-05-08', to: null });
  expect(choose(one, '2026-05-06', free)).toEqual({ from: '2026-05-06', to: '2026-05-08' });
  expect(choose(one, '2026-05-08', free)).toEqual({ from: '2026-05-08', to: '2026-05-08' });
  expect(choose(one, '2026-05-02', taken)).toEqual({ from: '2026-05-02', to: null });
  expect(choose(one, '2026-05-05', taken)).toBe(one);
  expect(choose({ from: '2026-05-01', to: '2026-05-03' }, '2026-05-10', free)).toEqual({ from: '2026-05-10', to: null });
});

function Page(props) {
  const [range, setRange] = useState({ from: null, to: null });
  return <form><StayCalendar range={range} onChange={setRange} today="2026-05-13" isTaken={day => day === '2026-05-20'} {...props} /></form>;
}
const status = () => screen.getByRole('status').textContent;
const focused = () => document.activeElement.getAttribute('aria-label');

test('one Tab stop, and all keys of the W3C pattern', async () => {
  const user = userEvent.setup();
  render(<Page min="2025-01-01" />);
  await user.tab(); await user.tab(); await user.tab();
  expect(focused()).toBe('Wednesday, 13 May 2026, today');
  const after = async keys => { await user.keyboard(keys); return focused().replace(/ 20\\d\\d.*/, ''); };
  expect(await after('{ArrowRight}')).toBe('Thursday, 14 May');
  expect(await after('{ArrowDown}')).toBe('Thursday, 21 May');
  expect(await after('{Home}')).toBe('Monday, 18 May');
  expect(await after('{End}')).toBe('Sunday, 24 May');
  expect(await after('{ArrowDown}{ArrowDown}')).toBe('Sunday, 7 June');
  expect(screen.getByRole('heading').textContent).toBe('June 2026');
  expect(await after('{PageUp}')).toBe('Thursday, 7 May');
  await user.keyboard('{Shift>}{PageUp}{/Shift}');
  expect(focused()).toBe('Wednesday, 7 May 2025');
});

test('a stay with the keyboard, and what the form sends', async () => {
  const user = userEvent.setup();
  const { container } = render(<Page />);
  await user.tab(); await user.tab(); await user.tab();
  await user.keyboard('{ArrowRight}{Enter}');
  expect(status()).toBe('From 14 May 2026. Now choose the last day.');
  await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
  expect(container.querySelectorAll('[data-in]').length).toBe(4);       // the preview follows the focus
  await user.keyboard(' ');
  expect(status()).toBe('14 May 2026 to 17 May 2026, 4 days.');
  expect(Object.fromEntries(new FormData(container.querySelector('form')))).toEqual({ from: '2026-05-14', to: '2026-05-17' });
});

test('days that are over or taken can be read, but not chosen', async () => {
  const user = userEvent.setup();
  render(<Page />);
  await user.click(screen.getByRole('button', { name: 'Wednesday, 20 May 2026, not free' }));
  await user.click(screen.getByRole('button', { name: /^Tuesday, 12 May/ }));
  expect(status()).toBe('Choose the first day.');
  await user.click(screen.getByRole('button', { name: 'Month before' }));
  expect(screen.getByRole('heading').textContent).toBe('May 2026');     // nothing to see before today
});`,
        notes: [
          'These 12 tests passed with Vitest 5.1.2, React 19.3.1, jsdom 31.3.0 and Node 24.',
          'Node changes its zone when you set `process.env.TZ`. So one run shows what happens in New York and in Cairo.',
          'The comma in "Wednesday, 13 May 2026" comes from the language data of Node, and it can be different in another version. If this breaks your tests too often, let them build the expected text with `write`.'
        ] }
    ],
    demos: [
      {
        title: 'Book the raft',
        intro: 'In this demo, today is 13 May 2026. Choose a first and a last day, with the mouse or with Tab, the arrow keys, Page Up and Page Down, and Enter.',
        markup: `<div class="demo-controls"><label>Week begins on <select class="cl-first"><option value="1">Monday</option><option value="0">Sunday</option><option value="6">Saturday</option></select></label><label>Language <select class="cl-lang"><option value="en-GB">English</option><option value="fi-FI">Finnish</option><option value="de-DE">German</option><option value="hi-IN">Hindi</option></select></label></div>
          <div class="demo-stage"><div class="cl-head"><button type="button" class="cl-prev" aria-label="Month before">‹</button><h4 class="cl-title" aria-live="polite"></h4><button type="button" class="cl-next" aria-label="Next month">›</button></div><table class="cl-grid" role="grid" aria-label="Days"></table><p class="cl-say" role="status"></p></div><p class="demo-readout cl-read" aria-live="off"></p>`,
        css: '.cl-head{display:flex;justify-content:space-between;align-items:center;max-width:322px}.cl-head h4{margin:0}.cl-head button{min-width:44px;min-height:44px;font-size:1.4rem}.cl-grid{border-collapse:collapse;margin:6px 0;width:auto;display:table}.cl-grid td,.cl-grid th{width:46px;height:44px;padding:0;text-align:center;border:0}.cl-grid td button{width:100%;height:100%;padding:0;border:0;border-radius:4px;background:none;color:inherit;font:inherit;cursor:pointer}.cl-grid .is-in{background:#166534;color:#fff}.cl-grid .is-off button{text-decoration:line-through;opacity:.6;cursor:default}.cl-grid .is-today button{font-weight:700;text-decoration:underline}.cl-grid button:focus-visible{outline:3px solid #fbbf24;outline-offset:-3px}:root[data-theme="light"] .cl-grid .is-in{background:#86efac;color:#052e16}:root[data-theme="light"] .cl-grid button:focus-visible{outline-color:#b45309}',
        js(root, G) {
          const $ = s => root.querySelector(s), DAY = 864e5, num = d => Date.parse(d + 'T00:00:00Z'), txt = n => new Date(n).toISOString().slice(0, 10), add = (d, n) => txt(num(d) + n * DAY), wd = d => new Date(num(d)).getUTCDay();
          const addM = (d, n) => { const [y, m, k] = d.split('-').map(Number), last = new Date(Date.UTC(y, m + n, 0)).getUTCDate(); return txt(Date.UTC(y, m - 1 + n, 1) + (Math.min(k, last) - 1) * DAY); };
          const today = '2026-05-13', max = '2027-05-13', taken = new Set(['2026-05-20', '2026-05-29', '2026-05-30', '2026-06-06']); let active = today, from = null, to = null, hover = null;
          const write = (d, o) => new Intl.DateTimeFormat($('.cl-lang').value, { ...o, timeZone: 'UTC' }).format(num(d)), closed = d => d < today || d > max || taken.has(d), first = () => +$('.cl-first').value;
          const cells = new Map();
          function build(focus) {
            cells.clear(); const month = active.slice(0, 7), start = month + '-01', before = (wd(start) - first() + 7) % 7, row = (n, f) => G.el('tr', {}, Array.from({ length: 7 }, (_, i) => f(n * 7 + i)));
            G.put($('.cl-title'), write(active, { month: 'long', year: 'numeric' }));
            G.put($('.cl-grid'), G.el('thead', {}, row(0, i => { const d = add('2026-06-07', first() + i); return G.el('th', { scope: 'col', abbr: write(d, { weekday: 'long' }) }, write(d, { weekday: 'short' })); })),
              G.el('tbody', {}, Array.from({ length: 6 }, (_, w) => row(w, i => { const d = add(start, i - before); if (!d.startsWith(month)) return G.el('td', {}); const b = G.el('button', { type: 'button', onclick: () => pick(d), onpointerenter: () => { hover = d; paint(); } }, String(+d.slice(8))), td = G.el('td', {}, b); cells.set(d, td); return td; }))));
            paint(); if (focus) cells.get(active).firstChild.focus();
          }
          function paint() {
            const end = to || (from && (hover || active)), a = from && (from < end ? from : end), b = from && (from < end ? end : from);
            cells.forEach((td, d) => { const off = closed(d); td.className = [from && d >= a && d <= b && 'is-in', off && 'is-off', d === today && 'is-today'].filter(Boolean).join(' '); td.setAttribute('aria-selected', !!(to && d >= from && d <= to)); const btn = td.firstChild; btn.tabIndex = d === active ? 0 : -1; btn.setAttribute('aria-disabled', off); btn.setAttribute('aria-label', write(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + (d === today ? ', today' : '') + (d === from ? ', first day' : '') + (d === to ? ', last day' : '') + (off ? ', not free' : '')); });
            const s = { day: 'numeric', month: 'long', year: 'numeric' }; G.put($('.cl-say'), !from ? 'Choose the first day.' : !to ? 'From ' + write(from, s) + '. Now choose the last day.' : write(from, s) + ' to ' + write(to, s) + ', ' + ((num(to) - num(from)) / DAY + 1) + ' days.');
            G.put($('.cl-read'), 'active: ' + active + ' · from: ' + from + ' · to: ' + to);
          }
          function pick(d) { if (closed(d)) return; const turn = d.slice(0, 7) !== active.slice(0, 7); active = d; hover = null; if (!from || to) { from = d; to = null; } else { let [a, b] = from < d ? [from, d] : [d, from], ok = true; for (let x = a; x <= b; x = add(x, 1)) if (closed(x)) ok = false; if (ok) { from = a; to = b; } else from = d; } if (turn) build(true); else paint(); }
          function go(d, focus) { active = d < today ? today : d > max ? max : d; hover = null; build(focus); }
          $('.cl-grid').addEventListener('keydown', e => { const i = (wd(active) - first() + 7) % 7, step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -i, End: 6 - i }[e.key], m = { PageUp: -1, PageDown: 1 }[e.key]; if (step === undefined && !m) return; e.preventDefault(); go(m ? addM(active, m * (e.shiftKey ? 12 : 1)) : add(active, step), true); });
          $('.cl-grid').addEventListener('pointerleave', () => { hover = null; paint(); });
          $('.cl-prev').addEventListener('click', () => go(addM(active, -1))); $('.cl-next').addEventListener('click', () => go(addM(active, 1))); $('.cl-first').addEventListener('change', () => build()); $('.cl-lang').addEventListener('change', () => build()); build();
        },
        read: 'Choose 18 May and then 22 May: the 20th is taken, so the 22nd becomes a new first day. Then go to 31 May with the arrows and press the right arrow. The month turns by itself. The readout shows three texts, and nothing else is stored.'
      },
      {
        title: 'The same moment in five places',
        intro: 'Choose a day and see what `new Date(day)` is in different places. Below, one day is counted on by adding 24 hours, in the time of the chosen place.',
        markup: `<div class="demo-controls"><label>Day <input type="date" class="tz-day" value="2026-05-01"></label><label>Count in <select class="tz-zone"><option>Europe/Helsinki</option><option>America/New_York</option><option>Asia/Kolkata</option><option>UTC</option></select></label><label>From <select class="tz-from"><option value="2026-10-24">24 October 2026</option><option value="2026-03-27">27 March 2026</option><option value="2026-10-31">31 October 2026</option></select></label></div>
          <div class="demo-stage"><ul class="tz-list"></ul><p class="tz-count"></p></div><p class="demo-readout tz-read" aria-live="polite"></p>`,
        css: '.tz-list{margin:0;padding-inline-start:20px}.tz-list .is-bad{color:#f87171;font-weight:600}.tz-count{font:14px/1.7 ui-monospace,Menlo,Consolas,monospace}:root[data-theme="light"] .tz-list .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), zones = ['America/Los_Angeles', 'America/New_York', 'Europe/Helsinki', 'Asia/Kolkata', 'Pacific/Auckland'];
          const parts = (n, zone) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(n).map(p => [p.type, p.value]));
          const at = (n, zone) => { const p = parts(n, zone); return [p.year + '-' + p.month + '-' + p.day, p.hour + ':' + p.minute]; };
          function midnight(day, zone) { let n = Date.parse(day + 'T00:00:00Z'); for (let i = 0; i < 3; i++) { const [d, t] = at(n, zone); n += Date.parse(day + 'T00:00:00Z') - Date.parse(d + 'T' + t + ':00Z'); } return n; }
          function draw() {
            const day = $('.tz-day').value; if (!day) return; const n = Date.parse(day);
            const rows = zones.map(z => [z, ...at(n, z)]); G.put($('.tz-list'), rows.map(([z, d, t]) => G.el('li', { class: d === day ? null : 'is-bad' }, z.split('/')[1].replace('_', ' ') + ': ' + d + ', ' + t)));
            const zone = $('.tz-zone').value; let m = midnight($('.tz-from').value, zone); const seen = []; for (let i = 0; i < 4; i++) { seen.push(at(m, zone)); m += 864e5; }
            G.put($('.tz-count'), seen.map(([d, t]) => d + ' ' + t).join('  →  ')); const days = seen.map(s => s[0]), twice = days.find((d, i) => days.indexOf(d) !== i);
            G.put($('.tz-read'), rows.filter(r => r[1] !== day).length + ' of 5 places show another day. Counting: ' + (twice ? twice + ' comes twice.' : seen.some(s => s[1] !== '00:00') ? 'no day comes twice, but the time has moved.' : 'all right here.'));
          }
          ['.tz-day', '.tz-zone', '.tz-from'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'Los Angeles and New York show the day before. With "24 October" and Helsinki, 25 October comes twice. New York changes its clock a week later, so there the same count goes wrong from 31 October. In UTC and in Kolkata nothing happens, and a developer who sits there never sees the bug.'
      }
    ],
    mistakes: [
      { wrong: "`new Date('2026-05-01')` is the first of May.", right: 'It is a moment, midnight in UTC. In America it is still April. Keep the text.' },
      { wrong: 'The next day is `date.getTime() + 86400000`.', right: 'Not in local time. Count in UTC, or let `setDate` do it.' },
      { wrong: 'I send `date.toISOString()` to the server.', right: 'East of Greenwich this is the day before. Send the day as `YYYY-MM-DD`.' },
      { wrong: 'All 31 days are Tab stops.', right: 'Then the next field is 31 presses away. One Tab stop, arrows inside.' },
      { wrong: 'After "Next month" the focus jumps to the first day.', right: 'Then nobody can press the button twice. Move the focus only after a key in the grid.' },
      { wrong: 'If the last day is before the first one, I show an error.', right: 'Change the two. The person has told you everything that you need.' },
      { wrong: 'The preview works with `mouseenter`.', right: 'And with a keyboard there is none. Use the day with the focus when there is no mouse.' }
    ],
    say: [
      'First I would ask whether the date field of the browser is enough. For a stay with taken days it is not, so I build a calendar.',
      'A day is a text such as `2026-05-01`, everywhere. It has no time zone, and it can be compared. For counting I use UTC inside of one small file, because there every day has 24 hours. `new Date` with a date text means midnight in UTC, and that is why Americans see the day before.',
      'The grid has six rows. The number of empty places is the weekday of the first day minus the first day of the week, plus seven, modulo seven. One state, the active day, decides about the focus and the shown month. The keys are those of the W3C pattern, and a missing 31st becomes the last day.',
      'Two clicks make a range, in any order. The preview follows the mouse or the focus. If a taken day is in between, the second click begins a new range. Each day has a full name, and a status says how many days it is.'
    ],
    follow: [
      ['How do you put the calendar into a popup?', 'A text field and a button next to it. The button opens a dialog with the calendar, and the focus goes to the chosen day or to today. Escape closes it, and the focus goes back to the button. The name of the button then says "Change date, Thursday, 14 May". I would use the `dialog` element, because it keeps the focus inside by itself.'],
      ['How do you check what somebody types?', 'With a form for the country of the page, for example day, month, year. I read the three numbers, build `YYYY-MM-DD` and ask `isDay`. Then I show the full date with the weekday, because people notice a wrong weekday at once. A text such as 3/4/2026 is not clear, so the field must say which order it expects.'],
      ['The raft can now be rented by the hour. What changes?', 'Then I need moments, and the zone of the lake. The choice is still a day and a clock time at the lake, but I store it as a moment in UTC together with the zone. In the night when the clocks go back, 03:30 exists twice. I would simply not rent it out in that hour.'],
      ['Why not a library such as date-fns?', 'It is good, and if it is in the project, I use its functions. But most of them work with `Date`, so the question "a day or a moment?" stays mine. For new code I look at Temporal first, because the type itself then prevents the mix-up.'],
      ['How do you show two months side by side?', 'The state stays one active day. I draw the grid for its month and for the next one, with the same keys. One detail: if the arrow leads from the right month to a later one, both should turn by one month and not by two. I would add a state for the first shown month and change it only when the active day leaves the view.']
    ],
    quiz: [
      ["A person in Los Angeles runs `new Date('2026-05-01').getDate()`. What do they get?", '30. The moment is midnight in UTC, and in Los Angeles that is the afternoon of 30 April.'],
      ["Is `'2026-10-02' > '2026-9-30'` true?", 'No, it is false. The comparison works only if all months and days have two digits. The text "1" comes before "9".'],
      ['The first day of a month is a Sunday, and the week begins on Monday. How many places are empty?', 'Six: (0 - 1 + 7) % 7 = 6.'],
      ['The focus is on 31 March, and somebody presses Page Up. Where does it go in 2026?', 'To 28 February. The month has no 31st, so its last day is taken.'],
      ['First click on 8 May, second on 6 May. What is the stay?', 'From 6 to 8 May. The two are put in order.'],
      ['Why do taken days not get `disabled`?', 'They could not have the focus. The arrow keys would get stuck, and a screen reader could not say that this day is not free.'],
      ['Why does the calendar get `today` as a prop?', 'Because today depends on the place. The page knows that the raft is in Finland, and tests can choose any day.']
    ],
    takeaways: [
      'Ask first: is `<input type="date">` enough?',
      'A day is a text, a `Date` is a moment. Do not mix them.',
      'Count in UTC, in one small file, and give the formatter UTC as well.',
      'Empty places: `(weekday - firstDay + 7) % 7`. Always six rows.',
      'One active day decides about focus and month.',
      'All keys of the pattern, and the last day if the number does not exist.',
      'Two clicks in any order, a preview for mouse and keyboard, no stay over a taken day.',
      'Test in several time zones. In UTC and in India you never see the bugs.'
    ],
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
      good: [
        'A day is the text `YYYY-MM-DD`; count in UTC inside one file; `new Date(\'2026-05-01\')` is midnight UTC, so America sees 30 April; +24 h in local time repeats 25 October in Helsinki.',
        'Grid: six rows, `(weekday - firstDay + 7) % 7` empty places; one `active` day drives focus and month; APG keys with clamping; range in any click order, preview by hover or focus, no taken day inside.'
      ],
      code: { lang: 'js', tags: ['dates', 'ui', 'accessibility'], src: "const DAY = 86_400_000;                       // exact, because we stay in UTC\nconst toNumber = day => Date.parse(`${day}T00:00:00Z`);\nconst toDay = number => new Date(number).toISOString().slice(0, 10);\nconst addDays = (day, n) => toDay(toNumber(day) + n * DAY);\n\nfunction monthGrid(month, firstDay = 1) {      // '2026-05', 1 is Monday\n  const first = `${month}-01`;\n  const before = (new Date(toNumber(first)).getUTCDay() - firstDay + 7) % 7;\n  return Array.from({ length: 6 }, (_, week) =>\n    Array.from({ length: 7 }, (_, place) => {\n      const day = addDays(first, week * 7 + place - before);\n      return day.startsWith(month) ? day : null;\n    }));\n}" }
    }
  });
})();
