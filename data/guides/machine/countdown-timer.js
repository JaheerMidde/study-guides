(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: what happens, the clock, the two numbers in the state, and the display.
  const fr = (what, clock, endAt, left, shown, note) => `${T(12, 22, what, 'd-warn')}${T(708, 22, 'clock: ' + clock, 'd-mono d-end')}
    ${B(12, 40, 200, 56, endAt === 'null' ? 'f-grey' : 'f-green', ['endAt', 'd-bold'], [endAt, M])}${B(228, 40, 200, 56, 'f-blue', ['left', 'd-bold'], [left, M])}${B(508, 40, 200, 56, left === '0' ? 'f-red' : 'f-yellow', [shown, 'd-title'], [endAt === 'null' ? 'standing still' : 'running', S])}${A('M430 68 H504')}
    ${T(12, 132, note, 'd-text')}`;

  registerGuide('countdown-timer', {
    schema: 2,
    id: 'countdown-timer', track: 'machine', order: 15, level: 'Medium',
    title: 'Countdown Timer (useCountdown hook)',
    concepts: ['react', 'custom hooks', 'timers', 'dates', 'machine coding'],
    build: {
      time: '30 min',
      needs: [
        'Counts down to a date',
        'No drift over time',
        'Stops at zero and calls back once',
        'Pause and cleanup'
      ]
    },
    verified: '2026-12-25',
    goal: 'In a darkroom a film lies in the developer for 6 minutes and 30 seconds, and not longer. The timer on the phone is a small web page. The screen goes dark for a while, and when Noa looks again, the page still shows four minutes, although only one is left. The film is ruined. By the end of this guide you will be able to write a `useCountdown` hook in 30 minutes that is right after every sleep, pauses without losing a part of a second, ends exactly once, and also counts down to a date.',
    question: ['Countdown timer (useCountdown hook).'],
    ask: [
      'Write a hook `useCountdown` and a small page that uses it.',
      'Why do you store the **moment of the end** and not a number that you count down?',
      'How do you make sure that the end is reported **exactly once**, to the newest function?',
      'What changes if it counts down to a **date**, and the clock of the device is wrong?'
    ],
    plain: 'Show how much time is left, every second, and say when it is over. It must be right even if the page has slept in between, because somebody relies on it.',
    expects: [
      'That you **calculate** the rest from a clock and never count ticks.',
      'That you can **choose a clock**, and know what each one does while the device sleeps.',
      'That "6:30" really stands there for a second, and "0:00" means that it is over (**rounding up**).',
      'That the end comes **once**: also in Strict Mode, after a sleep, and with a new callback in each render.',
      'That Pause, Reset and leaving the page leave **no timer** behind.'
    ],
    words: [
      ['Tick', 'One run of the function that a timer calls.'],
      ['Drift', 'A small error that grows with each tick.'],
      ['Duration', 'A length of time, for example 6 minutes and 30 seconds.'],
      ['Deadline', 'A fixed moment on the calendar and the clock, for example today at 18:00.'],
      ['`setTimeout`', 'Asks the browser to call a function once, not earlier than after the given time.'],
      ['`Date.now()`', 'The clock of the device, in milliseconds since 1970. A person can change it.'],
      ['`performance.now()`', 'Milliseconds since the page was opened. Nobody can change this clock, but it may stand still while the device sleeps.'],
      ['Throttling', 'The browser lets the timers of a hidden page run less often, to save power.'],
      ['Hook', 'A function in React that may use state and effects. Its name begins with `use`.'],
      ['Cleanup', 'The function that an effect returns. It clears the timer.'],
      ['`useEffectEvent`', 'A React hook that gives an effect a function which always sees the newest values. In React since 19.2.'],
      ['Strict Mode', 'A React mode for development that runs each new effect twice, to show missing cleanups.'],
      ['Offset', 'The difference between the clock of the server and the clock of the device.'],
      ['`role="timer"`', 'Tells a screen reader that this is a timer. Changes are not read out by themselves.']
    ],
    prereqs: [
      ['stopwatch-laps', 'why a timer must not count its own ticks, measured'],
      ['stale-closure-countdown', 'why a countdown can stop at 59'],
      ['custom-hooks-debounce-fetch', 'what a hook of your own shares, and what not']
    ],
    analogy: {
      title: 'the note on the tank',
      paras: [
        'There are two ways to time a film. You can count under your breath: 390, 389, 388. If the phone rings, you lose your place, and you go on at a number that is wrong. Or you look at the wall clock once, when you pour in the developer. It says 14:20:00, so you write a note and stick it on the tank: "**out at 14:26:30**".',
        'With the note you may think about something else, answer the phone, even fall asleep for a minute. Whenever you want to know the rest, you look at the clock and subtract. If you are interrupted and take the film out of the bath, you throw the note away and write another one: "**4:10 to go**". When you go on, you make a new note from the clock. A good countdown consists of these two notes, and it never counts.'
      ]
    },
    figures: [
      {
        id: 'sleep', viewBox: '0 0 720 226', title: 'The screen goes dark for three minutes',
        desc: 'A time line of 390 seconds. The page is visible for the first 150 seconds, hidden from 150 to 330, and visible again. While hidden, ticks come once a minute. A counter of ticks shows 237 seconds left at second 330, which is 3 minutes 57. The calculated value is 60 seconds.',
        caption: 'Hidden pages get few ticks. A counter believes them, a **calculation** does not need them.',
        svg: `${[0, 60, 120, 180, 240, 300, 360].map(t => { const x = 60 + t * 1.62; return `${L(`M${x} 60 V70`)}${T(x, 88, t / 60 + ':00', 'd-dim d-small d-mid')}`; }).join('')}${L('M60 60 H692')}
          <rect class="f-green" x="60" y="26" width="243" height="26" rx="4"/>${T(181, 44, 'visible: a tick each second', 'd-text d-mid d-small')}<rect class="f-grey" x="303" y="26" width="291.6" height="26" rx="4"/>${T(449, 44, 'hidden: a tick each minute', 'd-text d-mid d-small')}<rect class="f-green" x="594.6" y="26" width="97" height="26" rx="4"/>${L('M594.6 56 V206', ' d-dash')}
          ${T(12, 122, 'when Noa looks again, after 5:30:', 'd-dim')}${B(60, 136, 250, 34, 'f-red', 'counted: 150 + 3 ticks')}${T(326, 158, '3:57 left', 'd-bad d-bold')}${B(60, 182, 250, 34, 'f-green', 'calculated: end minus now')}${T(326, 204, '1:00 left', 'd-good d-bold')}`
      },
      {
        id: 'round', viewBox: '0 0 720 200', title: 'Up or down?',
        desc: 'Three moments of a countdown of three seconds. Rounded down it shows 0:03 only at the first instant, then 0:02, 0:01, and 0:00 for the whole last second. Rounded up it shows 0:03, 0:02 and 0:01 for one second each, and 0:00 only at the end.',
        caption: 'Round **up**. Then each number is visible for one second, and 0:00 means "now".',
        svg: `${[0, 1, 2, 3].map(i => { const x = 150 + i * 170; return `${L(`M${x} 160 V170`)}${T(x, 188, i === 3 ? 'end' : 3 - i + ' s left', 'd-dim d-small d-mid')}`; }).join('')}${L('M150 165 H700')}
          ${T(12, 50, 'rounded down', 'd-bad')}${['0:02', '0:01', '0:00'].map((s, i) => B(152 + i * 170, 26, 166, 38, i === 2 ? 'f-red' : 'f-grey', s)).join('')}${T(12, 114, 'rounded up', 'd-good')}${['0:03', '0:02', '0:01'].map((s, i) => B(152 + i * 170, 90, 166, 38, 'f-green', s)).join('')}${T(686, 114, '0:00', 'd-good d-mid')}${T(577, 82, 'looks finished, one second too early', 'd-bad d-small d-mid')}`
      },
      {
        id: 'beat', viewBox: '0 0 720 178', title: 'Wait until the next number, not for one second',
        desc: 'A time line after a pause with 379.6 seconds left. The display says 6:20. The first timeout lasts 600 milliseconds, then the display changes to 6:19. A tick that comes 30 milliseconds late sets a timeout of 970, so the next change is on time again.',
        caption: '`left % 1000` is the time to the next change. A late tick makes the next wait **shorter**.',
        svg: `${L('M40 120 H700')}${[[40, 'go on'], [166, '600 ms'], [382, '1,630 ms'], [586, '2,600 ms']].map(([x, t]) => `${L(`M${x} 114 V126`)}${T(x, 146, t, 'd-dim d-small d-mid')}`).join('')}
          <rect class="f-yellow" x="42" y="40" width="122" height="34" rx="5"/>${T(103, 62, '6:20', 'd-bold d-mid')}<rect class="f-yellow" x="168" y="40" width="212" height="34" rx="5"/>${T(274, 62, '6:19', 'd-bold d-mid')}<rect class="f-yellow" x="384" y="40" width="200" height="34" rx="5"/>${T(484, 62, '6:18', 'd-bold d-mid')}<rect class="f-yellow" x="588" y="40" width="112" height="34" rx="5"/>${T(644, 62, '6:17', 'd-bold d-mid')}
          ${T(103, 100, 'wait 600', 'd-mono d-small d-mid')}${T(274, 100, 'wait 1000', 'd-mono d-small d-mid')}${T(484, 100, 'wait 970', 'd-mono d-small d-mid')}${T(382, 28, '30 ms late', 'd-warn d-small d-mid')}${T(40, 170, 'after the pause: 379,600 ms left', 'd-dim')}`
      },
      {
        id: 'clocks', viewBox: '0 0 720 200', title: 'Two clocks, two weaknesses',
        desc: 'A table. Date.now goes on while the device sleeps, but jumps when somebody changes the clock. performance.now never jumps, but on most systems it stands still while the device sleeps. For a countdown, sleeping is the more likely accident.',
        caption: 'Each clock has one weak spot. For a countdown on a phone, **sleep** is the accident that really happens.',
        svg: `${T(338, 26, 'the device sleeps', 'd-dim d-mid')}${T(588, 26, 'somebody changes the clock', 'd-dim d-mid')}${[['Date.now()', ['goes on', 'f-green'], ['jumps', 'f-red']], ['performance.now()', ['may stand still', 'f-red'], ['not touched', 'f-green']]].map(([n, a, b], i) => `${T(12, 74 + i * 74, n, 'd-mono d-bold')}${B(228, 42 + i * 74, 220, 56, a[1], [a[0], 'd-text'])}${B(478, 42 + i * 74, 220, 56, b[1], [b[0], 'd-text'])}`).join('')}`
      },
      {
        id: 'offset', viewBox: '0 0 720 218', title: 'Asking the server for the time',
        desc: 'Two lines. The device sends a question at 0 and receives the answer at 400 milliseconds. The server reads its clock at 200, where it shows 90 seconds more than the device. The answer is assumed to be half of the 400 milliseconds old. The offset is 90,000 milliseconds. The error can be at most half of the round trip, here 200 milliseconds.',
        caption: 'The answer is already a little old when it arrives. Take **half of the round trip** for its age.',
        svg: `${T(12, 45, 'device', 'd-bold')}${T(12, 145, 'server', 'd-bold')}${L('M90 40 H700')}${L('M90 140 H700')}${A('M130 42 L268 136')}${A('M272 138 L410 44')}
          ${T(130, 26, '17:00:00.0', 'd-mono d-small d-mid')}${T(410, 26, '17:00:00.4', 'd-mono d-small d-mid')}${T(270, 164, '17:01:30.2', 'd-mono d-small d-mid')}${T(436, 84, 'round trip 400 ms, half of it 200 ms', 'd-text')}${T(436, 108, 'server time now: 17:01:30.4', 'd-text')}
          ${B(436, 154, 264, 44, 'f-green', ['offset = +90,000 ms', 'd-mono d-bold'])}${T(130, 200, 'the device is 90 seconds slow', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 150', title: 'The two numbers during one bath (with a clock that starts near 0)',
      desc: 'Seven frames with the clock (it starts near 0 here, to keep the numbers short), the state endAt and left, and the display. Start at 2,000 sets endAt to 392,000. The tick at 3,000 gives 389,000 left. Pause at 12,400 clears endAt and keeps 379,600. Go on at 72,400 sets endAt to 452,000. The tick at 73,000 gives 379,000. Then the page sleeps, the next tick comes at 460,000, left is 0, endAt is null and the end is reported once.',
      svg: `<g class="step-frame" data-caption="Step 1: before the start. endAt is null: nothing runs, and left holds the full 6 minutes and 30 seconds.">${fr('the page is open', '1,500', 'null', '390,000', '6:30', 'No timer exists.')}</g>
        <g class="step-frame" data-caption="Step 2: Noa pours in the developer and presses Start. The note for the tank is written once: clock plus the rest.">${fr('Start', '2,000', '392,000', '390,000', '6:30', 'endAt = 2,000 + 390,000')}</g>
        <g class="step-frame" data-caption="Step 3: a second later. The rest is worked out, not counted: 392,000 minus 3,000.">${fr('a tick', '3,000', '392,000', '389,000', '6:29', 'left = 392,000 - 3,000')}</g>
        <g class="step-frame" data-caption="Step 4: Pause in the middle of a second. The rest is kept exactly, with its 600 ms, and the note on the tank is thrown away.">${fr('Pause', '12,400', 'null', '379,600', '6:20', 'left = 392,000 - 12,400')}</g>
        <g class="step-frame" data-caption="Step 5: a minute later Noa goes on. A new note is made from the clock and the kept rest. The minute of the pause appears nowhere.">${fr('Go on', '72,400', '452,000', '379,600', '6:20', 'endAt = 72,400 + 379,600')}</g>
        <g class="step-frame" data-caption="Step 6: the first tick comes after 600 ms, exactly when the display has to change.">${fr('a tick', '73,000', '452,000', '379,000', '6:19', 'left = 452,000 - 73,000')}</g>
        <g class="step-frame" data-caption="Step 7: the page slept, and the next tick comes 8 seconds after the end. The rest would be negative, so it is 0. endAt becomes null in the same step, so there can be no second end.">${fr('a very late tick', '460,000', 'null', '0', '0:00', 'max(0, 452,000 - 460,000) = 0, and onEnd is called once')}</g>`
    }],
    bigPicture: [
      'Noa develops a film in three baths: **developer 6:30**, **stop bath 0:30**, **fixer 5:00**. Between them the hands are needed for pouring, so each bath waits for a press on Start. And there is a second countdown on the wall: the darkroom is **booked until 18:00**. One is a length of time, the other one a moment. You will build both from the same small function.',
      { figure: 'sleep' },
      'The picture shows the accident from the beginning. The page was hidden for three minutes. We assume here that the browser gave its timer one tick a minute, as Chrome does with pages that are hidden for longer. Firefox on Android waits even 15 minutes. So the timer got three ticks instead of 180, and the counter believed them.',
      'Two guides on this site have dealt with parts of this. The stopwatch guide has measured how many ticks get lost. The guide about the stale closure explains why some countdowns stop at 59. Here you build the reusable hook, and look at its end.'
    ],
    stepsIntro: [
      'A plan for 30 minutes: ask about duration or date (2), the function without React (8), the hook with start, pause and reset (9), the end (4), the page (4), the date (3). The function without React can be tested before any button exists.'
    ],
    steps: [
      {
        title: 'ask: how long, or until when?',
        body: [
          '"Countdown" can mean two things. **How long**: 6:30 in the developer, five minutes for a code. It starts when somebody presses a button, and it can be paused. **Until when**: a sale, a booking, New Year. It runs whether the page is open or not, and nobody can pause it.',
          { figure: 'clocks' },
          'Then choose the clock. `performance.now()` looks perfect: it counts from the opening of the page, and nobody can change it. But MDN reports that on most systems it **stands still while the device sleeps**; only browsers on Windows seem to go on. On a phone whose screen goes dark, that would be our accident again.',
          '`Date.now()` goes on during a sleep. Its weakness is that somebody can change the clock of the device, and then the rest jumps. In a darkroom this hardly ever happens. So we take `Date.now()`, and we say why. For a date on the calendar there is no choice anyway, and step 7 deals with a clock that is wrong.'
        ]
      },
      {
        title: 'write the end on a note',
        body: [
          'At the start, store the **moment of the end**: `endAt = clock() + duration`. After that, the rest is always `endAt - clock()`, whenever you ask. A tick does not change the time. It only says: "Look again now."',
          'Therefore a late tick does no harm, a missing tick does no harm, and three minutes of sleep do no harm. The first tick after the sleep shows the right number. This is the whole secret, and an interviewer wants to hear it in the first two minutes.',
          '`Math.max(0, …)` keeps the rest from becoming negative when the page wakes up after the end.'
        ]
      },
      {
        title: 'round up, and wait for the next number',
        body: [
          'How do you write 389,999 ms? If you round **down**, the display jumps from 6:30 to 6:29 at once, and at the end 0:00 stands there for a whole second while the film is still in the bath.',
          { figure: 'round' },
          'So round up with `Math.ceil`. Then each number is visible for one second, and 0:00 appears at the end and not before. (A stopwatch does the opposite. It rounds down, because it shows time that has really passed.)',
          'Next: when should you look again? "Every 1,000 ms" is nearly right. But after a pause the rest is 379,600 ms, and the display must change after 600 ms, not after 1,000. The time to the next change is simply `left % 1000`.',
          { figure: 'beat' },
          'So use `setTimeout` again and again, each time with this remainder. If a tick is 30 ms late, the next wait is 970 ms. The errors do not add up; each tick corrects the one before it.'
        ]
      },
      {
        title: 'put start, pause and reset into two numbers',
        body: [
          'The hook needs two numbers. `left` is the rest that the screen shows. `endAt` is the note on the tank, or `null` when nothing runs. There is no third value `isRunning`: it is the same as `endAt !== null`.',
          { stepper: 'walk' },
          '**Start** makes a new note from the clock and the rest. **Pause** works out the rest one last time and throws the note away. **Reset** throws it away as well and puts back the full duration. "Go on" after a pause is exactly the same as Start, so there is only one function for both.',
          'Pause must read the clock **itself**. The number on the screen is up to a second old. If you kept that one, each pause would give the film up to a second more.',
          'The effect depends on `endAt`. If it is `null`, it does nothing. If it is a number, it starts the ticks and returns the function that clears the timeout. React calls that function when `endAt` changes and when the component goes away. So Pause, Reset and leaving the page are cleaned up in one place.'
        ]
      },
      {
        title: 'report the end exactly once',
        body: [
          'There are three ways to report it twice. The effect runs twice in Strict Mode. A late tick finds the end, and another tick finds it again. Or a `useEffect` watches `left === 0` and runs again when something else in its list changes.',
          'Our answer is in the state. The tick that finds the end sets `endAt` to `null` **and** calls `onEnd`. After that there is no timer, and the effect has nothing to do. Only a new Start can lead to a new end, and with 0 left Start does nothing.',
          'Now the callback. The page writes `onEnd={() => …}`, a new function in each render. If it stood in the dependency list, each render would restart the timer. If you leave it out, the effect keeps an old function. `useEffectEvent` solves it: `finish` always calls the newest `onEnd`, and it does not belong into the list.',
          { callout: { kind: 'version', paras: ['`useEffectEvent` is in React 19.2 and later. Before that, people kept the newest function in a ref. The guide about the stale closure shows this version.'] } }
        ]
      },
      {
        title: 'build the page around it',
        body: [
          'The page shows one bath at a time. Each `Bath` gets `key={bath.name}`. When the next bath begins, React throws the old component away and makes a new one, with a new countdown. Without the key, the state of the developer (0 left) would be kept for the stop bath.',
          'The display has `role="timer"`. Screen readers do not read each change of it, and that is right: a voice every second is unbearable. Instead, a line with `role="status"` says "One minute left", once. It is **derived**: while the rest is under a minute, the text is there. The end is urgent, so it uses `role="alert"`.',
          'Use digits of equal width (`tabular-nums`), or the numbers tremble. And think of the room: the page is red on black, because white light would ruin the film.'
        ]
      },
      {
        title: 'count down to a date',
        body: [
          'For the booking there is no start and no pause, so it needs no hook with buttons. The same `tickUntil` gets the moment of the end and another clock.',
          'Write the moment with its time zone: `2027-03-06T18:00:00Z`. A text without a zone, such as `2027-03-06T18:00`, means 18:00 **where the reader is**. A sale would then end at different moments in Hyderabad and in Lisbon.',
          'If the clock of the device is wrong, ask the server once. It sends its time, and you keep the **offset**.',
          { figure: 'offset' },
          'The offset can be wrong by half of the round trip at most, which is far better than a clock that is wrong by minutes. It only repairs the **display**. Whether the booking is really over is decided by the server, because a person can change everything in the browser.',
          'On a server-rendered page, do not print the rest into the HTML. It would be old when it arrives, and React would complain about a different text. Our component shows a sentence without a number first, and the number after the first effect.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What can go wrong, and what saves you' },
      { table: { title: 'Events during a countdown', head: ['What happens', 'A counter of ticks', 'Our countdown'], rows: [['the tab is hidden for three minutes', 'almost three minutes too much', 'right at the next tick'], ['the page is busy for two seconds', 'loses a second or two', 'right at the next tick'], ['the device sleeps and wakes up', 'goes on where it was', 'right at the next tick, because `Date.now()` went on'], ['the clock of the device is changed', 'no effect', 'wrong; for a date, ask the server again'], ['the page is reloaded', 'starts again', 'starts again, unless you store the end']], note: 'The sleeping device is from the documentation: we tested it with a false clock, not with a real phone.' } }
    ],
    staffIntro: 'A senior answer adds four things: what a page cannot promise, how many timers a screen needs, who decides about the end, and how to test hours in a second.',
    staffPoints: [
      { title: 'A page cannot promise to ring', body: [
        'The number is right after a sleep, but `onEnd` can only run when the page gets a tick. A hidden page may get one a minute. A phone may stop the page completely, and then the alarm rings when somebody opens it again.',
        { callout: { kind: 'staff', paras: ['If the end really matters, say so early: a film, a pot on the stove, an auction. Then the alarm belongs to something that does not sleep: a push message from a server, or the clock app of the phone. `navigator.wakeLock` can keep the screen on while the page is visible, which would have saved this film.'] } }
      ] },
      { title: 'One timer for a list of countdowns', body: [
        'A page with 200 auctions does not need 200 timers. Keep one clock that ticks once a second, and let every row work out its own rest from it. In React this is a small store and `useSyncExternalStore`. All rows then change in the same moment, which also looks calmer.',
        'Rows that are not on the screen need no ticks at all.'
      ] },
      { title: 'The display is a promise, the server decides', body: [
        'If a sale ends at 18:00, the server must refuse an order at 18:00:01, whatever the browser shows. Decide with the product owner about the grey zone: somebody pressed "Buy" at 17:59:59, and the request needed two seconds. Many shops accept a few seconds more and do not say so.',
        'At the end of a popular sale, all browsers ask the server in the same second. Spread these requests over a few seconds by chance.'
      ] },
      { title: 'Test with a false clock', body: [
        'No test should wait for real seconds. A false clock moves `Date`, `performance.now()` and all timeouts together. Or pass the clock as an argument, as our hook allows. Then a test can also do what a false timer cannot: put the page to sleep for an hour, and see what the first tick does.',
        'The best single check is the number of open timers after the end. It must be 0.'
      ] }
    ],
    walks: [
      { label: 'countdown.js: the time, without React', lang: 'js',
        code: `// countdown.js: the time that is left, and how to write it down (no React here)
export function tickUntil(endAt, clock, onTick) {
  let timer;
  (function tick() {
    const left = Math.max(0, endAt - clock());
    onTick(left);
    if (left > 0) timer = setTimeout(tick, left % 1000 || 1000);   // until the next whole second
  })();
  return () => clearTimeout(timer);
}

export function format(ms) {
  const all = Math.ceil(ms / 1000);               // up: 0:00 means that it is over
  const two = n => String(n).padStart(2, '0');
  const d = Math.floor(all / 86400);
  const h = Math.floor(all / 3600) % 24;
  const m = Math.floor(all / 60) % 60;
  const s = all % 60;
  if (d) return \`\${d} d \${two(h)}:\${two(m)}:\${two(s)}\`;
  return h ? \`\${h}:\${two(m)}:\${two(s)}\` : \`\${m}:\${two(s)}\`;
}`,
        notes: [
          '`tick` calls `onTick` at once, so the display is right before the first wait. Then it asks for the next tick only if something is left.',
          '`left % 1000 || 1000`: with exactly 389,000 ms left the remainder is 0, and the next change is a full second away.',
          'A long `setTimeout` has a limit. The time is stored in 32 bits, so more than 2,147,483,647 ms (about 24.8 days) do not fit. In Node 24 a timeout of 30 days fired after 8 ms, with a warning. Our waits are never longer than a second, so a countdown to New Year is no problem.'
        ] },
      { label: 'useCountdown.js: start, pause, reset and one end', lang: 'js',
        code: `// useCountdown.js: count down a length of time, with pause and reset
import { useEffect, useEffectEvent, useState } from 'react';
import { tickUntil } from './countdown';

export function useCountdown(duration, onEnd, clock = Date.now) {
  // endAt is null while the clock stands still. left is what the screen shows.
  const [{ endAt, left }, set] = useState({ endAt: null, left: duration });
  const finish = useEffectEvent(() => onEnd?.()); // always the latest function

  useEffect(() => {
    if (endAt === null) return;
    return tickUntil(endAt, clock, rest => {
      if (rest > 0) return set({ endAt, left: rest });
      set({ endAt: null, left: 0 });
      finish();
    });
  }, [endAt, clock]);

  return {
    left,
    running: endAt !== null,
    start() {
      if (endAt === null && left > 0) set({ endAt: clock() + left, left });
    },
    pause() {
      if (endAt !== null) set({ endAt: null, left: Math.max(0, endAt - clock()) });
    },
    reset() {
      set({ endAt: null, left: duration });
    }
  };
}`,
        notes: [
          'Both numbers are in **one** state, so they always change together. There is no moment in which the old rest stands beside the new end.',
          'In the tick at the end, `endAt: null` and `finish()` stand next to each other. That is the "exactly once".',
          '`clock` is an argument with a default. `Date.now` is the same function in each render. An arrow function written in the call would be new each time and restart the effect.',
          'Start and pause read the clock in an event handler. Reading a clock while rendering would make the render depend on the moment, which React does not allow.'
        ] },
      { label: 'Darkroom.jsx: three baths, one after the other', lang: 'jsx',
        code: `// Darkroom.jsx: three baths, one after the other
import { useState } from 'react';
import { format } from './countdown';
import { useCountdown } from './useCountdown';
import './darkroom.css';

const BATHS = [
  { name: 'Developer', ms: 390_000, next: 'Pour out the developer, pour in the stop bath.' },
  { name: 'Stop bath', ms: 30_000, next: 'Pour out the stop bath, pour in the fixer.' },
  { name: 'Fixer', ms: 300_000, next: 'Done. You may switch the light on.' }
];

function Bath({ bath, onEnd }) {
  const { left, running, start, pause, reset } = useCountdown(bath.ms, onEnd);
  const lastMinute = running && left <= 60_000 && bath.ms > 60_000;
  return (
    <section aria-label={bath.name}>
      <h2>{bath.name}</h2>
      <p role="timer" className="left">{format(left)}</p>
      <button type="button" onClick={running ? pause : start}>
        {running ? 'Pause' : left < bath.ms ? 'Go on' : 'Start'}
      </button>
      <button type="button" onClick={reset}>Start again</button>
      <p role="status">{lastMinute ? 'One minute left' : ''}</p>
    </section>
  );
}

export function Darkroom() {
  const [done, setDone] = useState(0);
  const bath = BATHS[done];
  return (
    <main>
      <p role="alert">{done > 0 && BATHS[done - 1].next}</p>
      {bath && <Bath key={bath.name} bath={bath} onEnd={() => setDone(n => n + 1)} />}
    </main>
  );
}`,
        notes: [
          'The label of the button tells what will happen: Start, Pause or Go on.',
          '`onEnd` is a new function in each render of `Darkroom`. It does no harm, thanks to `useEffectEvent`.',
          'The stop bath lasts 30 seconds. `bath.ms > 60_000` keeps "One minute left" away from it.'
        ] },
      { label: 'Booking.jsx: until 18:00, by the clock of the server', lang: 'jsx',
        code: `// Booking.jsx: a date is not a length of time
import { useEffect, useState } from 'react';
import { format, tickUntil } from './countdown';

// How far is this computer's clock behind the server? Asked once.
export async function serverOffset(url) {
  const before = Date.now();
  const res = await fetch(url, { cache: 'no-store' });
  const { now } = await res.json();               // the server's clock in milliseconds
  const after = Date.now();
  return now + (after - before) / 2 - after;      // the answer was on its way for half of the time
}

export function Booking({ until, offset = 0 }) {
  const [left, setLeft] = useState(null);         // the server does not know when you read this
  useEffect(
    () => tickUntil(Date.parse(until), () => Date.now() + offset, setLeft),
    [until, offset]
  );
  if (left === null) return <p>The room is booked for you.</p>;
  if (left === 0) return <p>Your time in the darkroom is over.</p>;
  return <p>The room is yours for <span role="timer">{format(left)}</span></p>;
}`,
        notes: [
          'No `onEnd` here. The end is a fact that the component can see: `left === 0`. So it draws another sentence.',
          '`cache: \'no-store\'` is important. A time from a cache is an old time.',
          'The page asks for the offset once and passes it down. If the tab stays open for days, ask again now and then.'
        ] },
      { label: 'countdown.test.jsx: hours in a moment', lang: 'jsx',
        code: `// countdown.test.jsx: a false clock makes six minutes last a moment
import { StrictMode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { Booking, serverOffset } from './Booking';
import { format } from './countdown';
import { Darkroom } from './Darkroom';
import { useCountdown } from './useCountdown';

beforeEach(() => vi.useFakeTimers({ now: Date.parse('2027-03-06T17:00:00Z') }));
afterEach(() => vi.useRealTimers());

const wait = ms => act(() => vi.advanceTimersByTime(ms));
const press = name => fireEvent.click(screen.getByRole('button', { name }));
const shown = () => screen.getByRole('timer').textContent;

test.each([
  [390_000, '6:30'], [389_999, '6:30'], [389_000, '6:29'],
  [1, '0:01'], [0, '0:00'], [3_600_000, '1:00:00'], [183_845_000, '2 d 03:04:05']
])('%i ms is written %s', (ms, text) => expect(format(ms)).toBe(text));

test('it changes with each second and stops at zero', () => {
  render(<Darkroom />);
  press('Start');
  expect(shown()).toBe('6:30');
  wait(1000);
  expect(shown()).toBe('6:29');
  wait(388_000);
  expect(shown()).toBe('0:01');
  wait(1000);
  expect(screen.getByRole('alert').textContent).toMatch(/pour in the stop bath/);
  expect(shown()).toBe('0:30');                   // the next bath waits for you
  expect(vi.getTimerCount()).toBe(0);
});

test('pause keeps the part of a second as well', () => {
  render(<Darkroom />);
  press('Start');
  wait(10_400);
  press('Pause');
  wait(60_000);
  expect(shown()).toBe('6:20');
  press('Go on');
  wait(599);
  expect(shown()).toBe('6:20');
  wait(1);
  expect(shown()).toBe('6:19');
});

test('after a long sleep it ends once, not many times', () => {
  const onEnd = vi.fn();
  let now = 0;
  const clock = () => now;
  function Probe() {
    const timer = useCountdown(5000, onEnd, clock);
    return <button onClick={timer.start}>{format(timer.left)}</button>;
  }
  render(<StrictMode><Probe /></StrictMode>);
  fireEvent.click(screen.getByRole('button'));
  now = 3_600_000;                                // the laptop was shut for an hour
  wait(1000);
  expect(screen.getByRole('button').textContent).toBe('0:00');
  wait(10_000);
  expect(onEnd).toHaveBeenCalledTimes(1);
});

test('the booking follows the clock of the server', async () => {
  vi.stubGlobal('fetch', async () => {            // 200 ms there, 200 ms back, 90 s ahead of us
    await vi.advanceTimersByTimeAsync(200);
    const now = Date.now() + 90_000;
    await vi.advanceTimersByTimeAsync(200);
    return { json: async () => ({ now }) };
  });
  const offset = await serverOffset('/time');
  expect(offset).toBe(90_000);
  vi.setSystemTime(Date.parse('2027-03-06T17:58:00Z'));
  render(<Booking until="2027-03-06T18:00:00Z" offset={offset} />);
  expect(shown()).toBe('0:30');
  wait(30_000);
  expect(screen.getByText(/is over/)).toBeTruthy();
  vi.unstubAllGlobals();
});`,
        notes: [
          'These 11 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0, all of them together in less than a second.',
          'The third test pauses at 10.4 seconds and then checks one millisecond before the change and the change itself.',
          'The fourth test passes its own clock and jumps an hour ahead. It runs in Strict Mode, so it would also find an end that is reported twice.'
        ] }
    ],
    demos: [
      {
        title: 'The three baths',
        intro: 'The same countdown in plain JavaScript. So that you do not have to wait for 12 minutes, the clock runs 20 times faster. Press Pause in the middle and go on.',
        markup: `<div class="demo-controls"><label>Speed <select class="cd-speed"><option value="20">20 times faster</option><option value="1">real time</option></select></label><button type="button" class="cd-zero">Begin with a new film</button></div>
          <div class="demo-stage cd-stage"><h4 class="cd-name"></h4><p class="cd-left" role="timer"></p><p><button type="button" class="cd-go"></button> <button type="button" class="cd-reset">Start again</button></p><p class="cd-news" role="status"></p></div><p class="demo-readout cd-read" aria-live="off"></p>`,
        css: '.cd-stage{background:#000;color:#ff5a4d}.cd-name{margin:0;color:inherit}.cd-left{font-size:3.4rem;line-height:1.2;margin:4px 0;font-variant-numeric:tabular-nums}.cd-news{min-height:1.6em;margin:8px 0 0}.cd-read{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s), BATHS = [['Developer', 390000, 'Pour out the developer, pour in the stop bath.'], ['Stop bath', 30000, 'Pour out the stop bath, pour in the fixer.'], ['Fixer', 300000, 'Done. You may switch the light on.']];
          let bath, endAt, left, timer = 0, ticks, base = Date.now(), shift = 0, speed = 20;
          const clock = () => shift + (Date.now() - base) * speed;
          const format = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
          function draw(news) {
            const b = BATHS[bath];
            G.put($('.cd-name'), b ? b[0] : 'The film is ready'); G.put($('.cd-left'), b ? format(left) : '0:00');
            G.put($('.cd-go'), endAt !== null ? 'Pause' : b && left < b[1] ? 'Go on' : 'Start'); $('.cd-go').disabled = $('.cd-reset').disabled = !b;
            if (news !== undefined) G.put($('.cd-news'), news); else if (endAt !== null && left <= 60000 && b[1] > 60000) { if ($('.cd-news').textContent !== 'One minute left') G.put($('.cd-news'), 'One minute left'); }
            const n = x => Math.round(x).toLocaleString('en-GB');
            G.put($('.cd-read'), 'clock ' + n(clock()) + ' · endAt ' + (endAt === null ? 'null' : n(endAt)) + ' · left ' + n(left) + ' · ticks ' + ticks);
          }
          function tick() {
            left = Math.max(0, endAt - clock()); ticks++;
            if (left > 0) { timer = setTimeout(tick, (left % 1000 || 1000) / speed); draw(); return; }
            endAt = null; const news = BATHS[bath][2]; bath++; left = BATHS[bath] ? BATHS[bath][1] : 0; ticks = 0; draw(news);
          }
          const stop = () => { clearTimeout(timer); endAt = null; };
          $('.cd-go').addEventListener('click', () => { if (endAt === null) { endAt = clock() + left; G.put($('.cd-news'), ''); tick(); } else { left = Math.max(0, endAt - clock()); stop(); draw(); } });
          $('.cd-reset').addEventListener('click', () => { stop(); left = BATHS[bath][1]; ticks = 0; draw(''); });
          $('.cd-speed').addEventListener('change', e => { shift = clock(); base = Date.now(); speed = Number(e.target.value); if (endAt !== null) { clearTimeout(timer); tick(); } });
          function zero() { stop(); bath = 0; left = BATHS[0][1]; ticks = 0; draw(''); }
          $('.cd-zero').addEventListener('click', zero); zero();
        },
        read: 'The line below shows the state. `endAt` changes only when you press a button; `left` changes with each tick. Switch to another tab for half a minute and come back: there were fewer ticks, and the time is still right.'
      },
      {
        title: 'How long was the phone dark?',
        intro: 'A calculation, without waiting. Noa watches the first 2 minutes and 30 seconds. Then the screen is dark for as long as you choose. We assume that the browser allows one tick a minute in this time.',
        markup: `<div class="demo-controls"><label>Dark for <input type="range" class="dk-range" min="0" max="300" step="5" value="180"></label></div>
          <div class="demo-stage"><div class="dk-row"><span>counts ticks</span><div class="dk-bar"><i class="dk-a"></i></div><b class="dk-at"></b></div><div class="dk-row"><span>end minus now</span><div class="dk-bar"><i class="dk-b"></i></div><b class="dk-bt"></b></div></div><p class="demo-readout dk-read" aria-live="polite"></p>`,
        css: '.dk-row{display:grid;grid-template-columns:8rem 1fr 4rem;gap:10px;align-items:center;margin:8px 0}.dk-bar{height:26px;border:1px solid #8791a7;border-radius:5px;overflow:hidden}.dk-bar i{display:block;height:100%}.dk-a{background:#b4433c}.dk-b{background:#2c8a4b}',
        js(root, G) {
          const $ = s => root.querySelector(s), TOTAL = 390, SEEN = 150;
          const format = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
          function draw() {
            const dark = Number($('.dk-range').value), counted = TOTAL - SEEN - Math.floor(dark / 60), real = Math.max(0, TOTAL - SEEN - dark), over = Math.max(0, SEEN + dark - TOTAL);
            $('.dk-a').style.width = counted / TOTAL * 100 + '%'; $('.dk-b').style.width = real / TOTAL * 100 + '%';
            G.put($('.dk-at'), format(counted)); G.put($('.dk-bt'), format(real));
            G.put($('.dk-read'), 'Dark for ' + format(dark) + '. The counter shows ' + format(counted - real) + ' too much.' + (over ? ' The film should have come out ' + format(over) + ' ago.' : ''));
          }
          $('.dk-range').addEventListener('input', draw); draw();
        },
        read: 'After a dark time of 3:00 the counter shows 3:57, and only 1:00 is left. Beyond 4:00 the bath is over while the page sleeps. The calculated display is right then, too, but no page can ring at a moment when it gets no tick.'
      }
    ],
    mistakes: [
      { wrong: '`setLeft(left - 1)` every second is close enough.', right: 'In a hidden tab it is wrong by minutes. Store the moment of the end and subtract.' },
      { wrong: '`performance.now()` is more exact, so I take it.', right: 'On many systems it stands still while the device sleeps. A countdown on a phone needs `Date.now()`.' },
      { wrong: 'I round down, as with every other number.', right: 'Then 0:00 is shown for a whole second before the end. Round a countdown up.' },
      { wrong: 'On Pause I stop the timer, and the rest is in the state.', right: 'That rest is up to a second old. Work it out from the clock at the moment of the press.' },
      { wrong: 'An effect watches `left === 0` and calls `onEnd`.', right: 'It can run again. Report the end in the tick that finds it, and set `endAt` to `null` in the same step.' },
      { wrong: 'I put `onEnd` into the dependency list, as the linter says.', right: 'Then each render of the parent restarts the timer. Wrap it with `useEffectEvent`.' },
      { wrong: 'The offer ends when the browser shows 0:00.', right: 'It ends when the server says so. The display is only a service.' }
    ],
    say: [
      'First I ask whether it is a length of time or a date. For both I use Date.now, because performance.now can stand still while a phone sleeps. For a date I add an offset from the server.',
      'I never count ticks. On start I store the end, clock plus duration, and each tick works out end minus now. So late ticks and a sleeping tab do not matter. I round up, and I wait only until the next whole second, with the remainder of the division by a thousand.',
      'The state has two numbers: endAt, which is null while it stands still, and left. Pause works out left one last time and clears endAt. One effect depends on endAt and clears its timeout in the cleanup.',
      'The tick that finds zero sets endAt to null and calls onEnd. That makes it exactly once. I wrap onEnd in useEffectEvent, so that a new function does not restart the timer. And I would say clearly that a sleeping page cannot ring.'
    ],
    follow: [
      ['Why not `requestAnimationFrame`, as in a stopwatch?', 'A stopwatch shows hundredths, so it has something new to draw in every frame. Our display changes once a second. Sixty calls a second for one change waste power on a phone. If design wants a ring that shrinks smoothly, I would let CSS animate it for the length of the rest, and keep the number on the timeout.'],
      ['How do you make the countdown survive a reload?', 'I store `endAt` in `localStorage`, and on the next visit I go on from it. This works because `Date.now()` means the same after a reload; `performance.now()` starts at 0 again. While it is paused, I store `left` instead. A person could change the stored value, so nothing that matters may depend on it.'],
      ['Would you use a library?', 'For the time itself, no: it is 20 lines. For the text, yes, if the page has several languages: `Intl.DurationFormat` writes "6 min 30 sec" in the language of the reader. I check its support first, and I keep the calculation in my own function.'],
      ['How do you show days, and what about summer time?', 'The rest is a real length, so 86,400 seconds are one "d" in my format, also when the clocks change in between. For "3 days left" in the sense of calendar days I would compare dates in the time zone of the event instead. These are two different sentences, and I ask which one is meant.'],
      ['Two people look at the same auction. How do they see the same number?', 'Both use the same end from the server and their own offset. Then they agree within half of their round trips, usually well under a second. If the end can move, because a late bid adds time, the server must send the new end, for example over server-sent events.']
    ],
    quiz: [
      ['The rest is 389,001 ms. What does the display show, and how long is the next wait?', '6:30, because it rounds up. The next wait is 1 ms, and then it shows 6:29.'],
      ['Noa pauses at a rest of 379,600 ms and goes on a minute later. When does the display change first?', 'After 600 ms, from 6:20 to 6:19. The minute of the pause does not count.'],
      ['A tab is hidden for ten minutes during a bath of five minutes. What is on the screen when it comes back?', '0:00 and the message for the end, at the next tick. The end was reported once, but too late.'],
      ['Why is `isRunning` not in the state?', 'It is the same as `endAt !== null`. A second value could disagree with the first one.'],
      ['The parent renders ten times a second and passes a new `onEnd` each time. Does the timer restart?', 'No. The effect depends on `endAt` and `clock` only, and `finish` finds the newest function by itself.'],
      ['The clock of a phone is five minutes slow. Which of the two countdowns is wrong without help?', 'Only the booking until 18:00. It would show five minutes too much. For the bath, start and end come from the same clock, so its error cancels out.'],
      ['The question was sent at 0 ms and the answer arrived at 600 ms. How far can the offset be wrong?', 'By 300 ms at most, half of the round trip.']
    ],
    takeaways: [
      'Store the moment of the end, and calculate the rest. Never count ticks.',
      'Take `Date.now()`, which goes on while the device sleeps; for a date, add the offset of the server.',
      'Round up, so that 0:00 means that it is over.',
      'Wait `left % 1000` ms, so that each tick corrects the one before.',
      'Two numbers are enough: `endAt`, which is `null` while it stands still, and `left`.',
      'End the countdown in the tick that finds zero, in one step with the callback.',
      'Every way out clears the timeout, because the cleanup of one effect does it.',
      'A sleeping page cannot ring; if it matters, let a server or the phone do it.'
    ],
    related: ['stopwatch-laps', 'stale-closure-countdown', 'react-19-2-activity-compiler', 'dates-time-zones', 'progress-bar'],
    staff: [
      'Say early what a page cannot do: ring while it is asleep.',
      'Use one clock for many countdowns on a screen.',
      'Let the server decide about the end, and agree on the grey zone of the last second.',
      'Pass the clock as an argument, so that a test can put the page to sleep.'
    ],
    sources: [
      ['MDN: Performance.now()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now'],
      ['MDN: setTimeout, delays and throttling', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout'],
      ['Chrome for Developers: heavy throttling of chained timers', 'https://developer.chrome.com/blog/timer-throttling-in-chrome-88'],
      ['React Docs: useEffectEvent', 'https://react.dev/reference/react/useEffectEvent'],
      ['MDN: the timer role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/timer_role'],
      ['MDN: date time string format', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date#date_time_string_format'],
      ['MDN: Screen Wake Lock API', 'https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API']
    ],
    portal: {
      good: [
        'Store `endAt = clock() + duration`, show `Math.ceil((endAt - clock()) / 1000)`, next tick after `left % 1000`; `Date.now()` because `performance.now()` can stop during sleep, plus an offset for dates.',
        'State `{ endAt, left }`: pause recalculates `left` and clears `endAt`; the tick that finds zero clears `endAt` and calls `onEnd` once through `useEffectEvent`; cleanup clears the timeout.'
      ],
      code: { lang: 'js', tags: ['react', 'custom hooks', 'timers'], src: "useEffect(() => {\n  if (endAt === null) return;\n  return tickUntil(endAt, clock, rest => {\n    if (rest > 0) return set({ endAt, left: rest });\n    set({ endAt: null, left: 0 });\n    finish();              // useEffectEvent: the newest onEnd, once\n  });\n}, [endAt, clock]);" }
    }
  });
})();
