(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('analog-clock', {
    schema: 3,
    id: 'analog-clock',
    track: 'machine',
    order: 32,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Build an analogue clock',
    concepts: ['react', 'css', 'timers', 'svg', 'machine coding'],
    build: { time: '30 min', needs: ['Hour, minute and second hand at the right angle', 'The hour hand moves between the hours', 'Correct after the tab was in the background', 'Readable for a screen reader'], hints: ['A full circle has 360 degrees. The second hand moves 6 degrees per second. Work out the other two in the same way.', 'Calculate all angles from the current time, and not from the previous angle.', 'Rotate around the centre: `transform: rotate(90deg)` with the origin at the end of the hand, or `rotate(angle cx cy)` in SVG.'] },
    goal: 'After this guide you can turn a time into three angles, draw the hands with SVG, and keep the clock right without counting.',
    ask: ['How do you calculate the **angle** of each hand?', 'Why must the hour hand stand **between** 3 and 4 at half past three?', 'How often does it have to **update**, and when exactly?', 'What does a **screen reader** say about it?'],
    plain: 'A round clock with three hands. It looks like a drawing task, but it is mostly a small calculation, and a timer that must not drift.',
    start: {
      know: 'You know `useState`, `useEffect` with a cleanup, and `Date`.',
      need: 'Do the calculation on paper before you write code. If the three angles are right, the rest is quick. If they are not, no CSS helps.'
    },
    words: [
      ['Angle', 'Measured in degrees from 12 o\'clock, clockwise. A full circle is 360.'], ['Transform origin', 'The point around which an element is rotated.'], ['SVG', 'A format for drawings made of shapes, which stands directly in the HTML.'], ['viewBox', 'The coordinate system of an SVG drawing: `0 0 200 200` means 200 units wide and high, whatever its size on the page.'], ['Drift', 'A small delay per tick that adds up.'], ['time element', 'An HTML element for a time that programs can read as well.'],
      ['Polar coordinates', 'A place given by angle and distance, instead of x and y.'],
      ['Visibility', 'The page can ask whether its tab is just being looked at.']
    ],
    big: [
      { figure: 'angles' },
      { table: { title: 'Degrees per unit', head: ['Hand', 'One round takes', 'Per second', 'Formula'], rows: [['Second', '60 s', '6°', '`s * 6`'], ['Minute', '3,600 s', '0.1°', '`m * 6 + s * 0.1`'], ['Hour', '43,200 s', '0.0083°', '`(h % 12) * 30 + m * 0.5`']] } }
    ],
    lesson: [
      {
        title: 'From the time to the angles',
        body: [
        { word: ['Angle', '360 degrees divided by 60 marks are 6 degrees per mark. For the hours it is 360 / 12 = 30.'] },
        { play: { id: 'angles', title: 'Try it: three angles', task: 'Check by hand: where does the hour hand stand at 6:00, and where at 9:45?', js: 'function angles(h, m, s) {\n  return {\n    hour: (h % 12) * 30 + m * 0.5,\n    minute: m * 6 + s * 0.1,\n    second: s * 6\n  };\n}\nconsole.log(angles(3, 0, 0));\nconsole.log(angles(15, 30, 0));\nconsole.log(angles(0, 0, 45));' } },
        { think: { q: 'Why `m * 0.5` for the hour hand?', a: 'In one hour it moves 30 degrees. That is 0.5 degrees per minute. Without this part, the hand would stand exactly on the 3 at 3:59 and jump to the 4 one minute later. This is the detail that interviewers look at first.' } }
        ]
      },
      {
        title: 'Drawing with SVG',
        body: [
        { word: ['SVG', 'Lines and circles with coordinates. No tricks with `div` elements and borders are needed.'] },
        { word: ['viewBox', 'We calculate with 200 by 200, and the centre is 100, 100. The size on the page comes from the CSS.'] },
        { lines: { title: 'One hand', lang: 'jsx', rows: [
          ['<line x1="100" y1="100"', 'It begins in the centre.'],
          ['  x2="100" y2="40"', 'It ends straight above. In SVG, y grows **downwards**, so a smaller y is higher up.'],
          ['  transform={`rotate(${angle} 100 100)`}', 'Rotate by this angle around the point 100, 100.'],
          ['  stroke="currentColor" strokeWidth="6"', 'The colour of the text, so it also fits a dark theme.'],
          ['  strokeLinecap="round" />', 'Round ends.']
        ] } },
        { word: ['Transform origin', 'If you use a `div` instead, the hand rotates around its own centre by default. Then you need `transform-origin: bottom center`. In the SVG attribute, the point stands directly in `rotate`.'] },
        { think: { q: 'How do you draw the twelve marks without writing twelve lines?', a: '`Array.from({ length: 12 }, (_, i) => <line key={i} … transform={`rotate(${i * 30} 100 100)`} />)`. It is one short line at the edge, rotated twelve times. The same trick works for sixty minute marks.' } }
        ]
      },
      {
        title: 'Where do the numbers go?',
        body: [
          '`rotate` turns a finished line. But what about the **numbers** 1 to 12? If you turn them, the 6 stands on its head. You need their place as x and y.',
          { word: ['Polar coordinates', '"In which direction, and how far?" For the clock: angle and radius. The page wants x and y. The change is made by sine and cosine.'] },
          "You do not need to remember school maths for this, only one picture: `sin` says how far to the **right**, `cos` how far **up**. At 12 o'clock: right 0, up 1. At 3 o'clock: right 1, up 0.",
          { play: { id: 'place', title: 'Try it: the twelve numbers', task: 'Which number comes out at x 100, y 180? And what if you forget the minus?', js: "function place(hour, radius = 80, centre = 100) {\n  const angle = hour * 30 * Math.PI / 180;               // degrees to radians: JavaScript calculates with these\n  return { x: Math.round(centre + radius * Math.sin(angle)), y: Math.round(centre - radius * Math.cos(angle)) };\n}\nfor (const hour of [12, 1, 3, 6, 9]) console.log(String(hour).padStart(2), place(hour));" } },
          'Two typical traps stand in this function. `Math.sin` wants **radians**: a full circle is 2 × π and not 360. And on the page y grows **downwards**, so there is a minus in front of the cosine. Without it the clock is upside down.',
          { lines: { title: 'The numbers in SVG', lang: 'jsx', rows: [
            ['{Array.from({ length: 12 }, (_, i) => {', '0 to 11.'],
            ['  const { x, y } = place(i + 1);', '1 to 12.'],
            ['  return <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="central">{i + 1}</text>;', 'The point is the **middle** of the text, both across and down. Otherwise all the numbers would be shifted.'],
            ['})}', 'The end.']
          ] } },
          'With the same function you can do the reverse: someone drags the hand, and you calculate the time from the place. For that there is `Math.atan2(right, up)`, which gives you the angle back.',
          { think: { q: 'Why `rotate` for the hands and calculated places for the numbers?', a: 'A hand may turn, a number must stay upright. For the hands `rotate` is shorter and can be animated by CSS.' } }
        ]
      },
      {
        title: 'The timer',
        body: [
        { word: ['Drift', '`setInterval(tick, 1000)` often comes some milliseconds late. If each tick adds one second, the clock is slow after an hour.'] },
        'So the tick calculates nothing. It only says "look at the clock again": `setNow(new Date())`. If a tick is late or missing, the next one is right again.',
        { lines: { title: 'Wait for the next full second', lang: 'jsx', rows: [
          ['useEffect(() => {', 'After each change of `now`:'],
          ['  const wait = 1000 - (Date.now() % 1000);', 'How many milliseconds are left until the next full second?'],
          ['  const id = setTimeout(() => setNow(new Date()), wait);', 'Then look at the clock.'],
          ['  return () => clearTimeout(id);', 'Stop when the component disappears.'],
          ['}, [now]);', 'The new time starts the next wait.']
        ] } },
        { think: { q: 'What is the advantage over `setInterval` with 1000?', a: 'The hand jumps exactly when the second changes, at the same moment as the clock of the computer. With an interval it jumps at the moment at which the component was mounted, for example always 700 ms too late.' } }
        ]
      },
      {
        title: 'What happens in the background?',
        body: [
          'The tab is hidden for an hour. What does your timer do? Browsers slow timers in hidden tabs down to once a second and later to once a minute. This saves battery.',
          { word: ['Visibility', '`document.visibilityState` is `visible` or `hidden`, and the event `visibilitychange` reports the change.'] },
          'For our clock slow ticks are harmless: it looks at the real time again each time. But when someone comes back, the clock may show a wrong time for a moment, until the next tick. So look immediately:',
          { lines: { title: 'Update as soon as someone comes back', lang: 'jsx', rows: [
            ['useEffect(() => {', 'A second effect, for its own purpose.'],
            ['  const look = () => { if (!document.hidden) setNow(new Date()); };', 'Only when becoming visible.'],
            ["  document.addEventListener('visibilitychange', look);", 'An event of `document`, not of `window`.'],
            ["  return () => document.removeEventListener('visibilitychange', look);", 'Tidy up.'],
            ['}, []);', 'Once is enough.']
          ] } },
          { play: { id: 'sleep', title: 'Try it: who is right after a nap?', task: 'The clock with `count + 1`: by how much is it wrong at the end?', js: "const real = [0, 1, 2, 62, 122, 123];                 // seconds at which the timer really ran\nlet count = 0;\nfor (const now of real.slice(1)) {\n  count++;\n  console.log('counted', String(count).padStart(2), '| looked at the clock', now, now - count > 5 ? '<- wrong by ' + (now - count) + ' s' : '');\n}" } },
          'This is why nearly every rule about time is: **do not count, look**. It applies to a countdown, a stopwatch and a clock.',
          'A countdown has one more problem. If the clock of the computer is wrong, so is your countdown. When it matters, for example with a sale, take the time of the server once and calculate the difference.',
          { think: { q: 'Can you rely on a timer of 1,000 ms ever coming too early?', a: 'Practically it does not come too early, but too late, and that by any amount. So never derive from the number of ticks how much time has passed.' } }
        ]
      },
      {
        title: 'Smooth, or once a second?',
        body: [
        'If the second hand should glide, `requestAnimationFrame` with 60 renders per second is possible. But CSS can do it without any JavaScript.',
        { play: { id: 'css', title: 'Try it: a hand with CSS only', height: 200, task: 'Change `linear` to `steps(60)`. Which kind of clock is it now?', html: '<style>\n  .face { width: 150px; height: 150px; border: 4px solid #111; border-radius: 50%; position: relative; }\n  .hand { position: absolute; left: 73px; bottom: 75px; width: 4px; height: 60px; background: #dc2626;\n    transform-origin: bottom center; animation: turn 60s linear infinite; animation-delay: -15s; }\n  @keyframes turn { to { transform: rotate(360deg); } }\n</style>\n<div class="face"><div class="hand"></div></div>' } },
        'A negative delay starts the animation in the middle. With `-15s` the hand begins at 3 o\'clock. So you need the current time only once, when mounting.',
        { think: { q: 'What do you do for people who prefer less motion?', a: 'In `@media (prefers-reduced-motion: reduce)`, leave out the second hand or let it jump. A clock that shows hours and minutes is still a clock.' } }
        ]
      },
      {
        title: 'For everybody',
        body: [
        { word: ['time element', '`<time dateTime="15:30">15:30</time>` gives the time as text. We hide it only from the eyes.'] },
        'The drawing itself gets `aria-hidden="true"`. A screen reader should read "15:30", and not sixty lines. The text is **not** a live region, or it would speak all day long.',
        { think: { q: 'How often should the hidden text change?', a: 'Once a minute is enough, since it contains no seconds. React only changes the DOM if the text is different, so this happens by itself when you format without seconds.' } }
        ]
      },
      {
        title: 'How do you test a clock?',
        body: [
          'A test that waits for a real minute is useless. And one that compares with "now" is green in the morning and red in the evening. So **give** the time to the clock:',
          { lines: { title: 'Testable, because the time comes from outside', lang: 'jsx', rows: [
            ['export function Face({ now }) {', 'Draws only. Gets the time as a prop. No timer, no `new Date()`.'],
            ['  const { hour, minute, second } = angles(now);', 'The pure function from the first step.'],
            ['  return <svg viewBox="0 0 200 200" aria-hidden="true">…</svg>;', 'Three hands, twelve numbers.'],
            ['}', 'The end.'],
            ['export function Clock() {', 'The thin shell with the timer.'],
            ['  return <Face now={useNow()} />;', 'Hands it on.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'test', title: 'Try it: edge cases without waiting', task: 'Which of these three times would have found a missing `% 12`?', js: "function angles(now) {\n  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();\n  return { hour: (h % 12) * 30 + m * 0.5, minute: m * 6 + s * 0.1, second: s * 6 };\n}\nconst at = (h, m, s) => new Date(2027, 0, 1, h, m, s);\nconst cases = [[at(0, 0, 0), 0, 0], [at(15, 30, 0), 105, 180], [at(23, 59, 59), 359.5, 359.9]];\nfor (const [now, hour, minute] of cases) {\n  const a = angles(now);\n  const ok = Math.abs(a.hour - hour) < 0.01 && Math.abs(a.minute - minute) < 0.01;\n  console.log(ok ? 'ok   ' : 'WRONG', now.toTimeString().slice(0, 8), a);\n}" } },
          'Three well-chosen times find nearly every mistake: midnight, an afternoon time with half an hour, and one second before midnight.',
          'For the timer itself, test tools have a false clock: `vi.useFakeTimers()` and `vi.advanceTimersByTime(60_000)`. A minute then passes in no time.',
          { think: { q: 'Why not test the component `Clock` alone?', a: 'It mixes timer and drawing. Separated, the drawing can be tested with any time, and only one small test is left for the timer.' } }
        ]
      }
    ],
    after: [{ stepper: 'origin' }],
    deeper: [
      { title: 'Other time zones', body: [
        'A world clock needs the hour of another place. Do not add hours by hand, because of daylight saving time. `new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tokyo", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(now)` gives the right parts.'
      ] },
      { title: 'The jump from 59 to 0', body: [
        'With a CSS `transition` on the second hand, something ugly happens at the full minute: the angle goes from 354 back to 0, and the hand runs backwards through the whole circle. Either no transition, or an angle that keeps growing: 360, 366 and so on.'
      ] },
      { title: 'Server rendering', body: [
        'If the server renders the clock, its time differs from the one in the browser, and React reports a hydration mismatch: the HTML from the server does not fit the first render. Begin with `null` and set the time in an effect. Until then, show the empty face.'
      ] },
      { title: 'Many clocks', body: [
        'Ten clocks need no ten timers. Put the timer into one hook at the top and pass `now` down, or use a small store with `useSyncExternalStore`. Then all hands jump at the same moment.'
      ] }
    ],
    walk: [
      'The finished clock:',
      { code: { label: 'Clock.jsx', lang: 'jsx', src: 'function useNow() {\n  const [now, setNow] = useState(() => new Date());\n  useEffect(() => {\n    const id = setTimeout(() => setNow(new Date()), 1000 - (Date.now() % 1000));\n    return () => clearTimeout(id);\n  }, [now]);\n  return now;\n}\n\nfunction Hand({ angle, length, width, color = \'currentColor\' }) {\n  return (\n    <line x1="100" y1="100" x2="100" y2={100 - length}\n      transform={`rotate(${angle} 100 100)`}\n      stroke={color} strokeWidth={width} strokeLinecap="round" />\n  );\n}\n\nfunction Clock() {\n  const now = useNow();\n  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();\n  const text = String(h).padStart(2, \'0\') + \':\' + String(m).padStart(2, \'0\');\n  return (\n    <div>\n      <svg viewBox="0 0 200 200" width="200" aria-hidden="true">\n        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="4" />\n        {Array.from({ length: 12 }, (_, i) => (\n          <line key={i} x1="100" y1="10" x2="100" y2="22" stroke="currentColor" strokeWidth="4"\n            transform={`rotate(${i * 30} 100 100)`} />\n        ))}\n        <Hand angle={(h % 12) * 30 + m * 0.5} length={48} width={7} />\n        <Hand angle={m * 6 + s * 0.1} length={70} width={5} />\n        <Hand angle={s * 6} length={78} width={2} color="crimson" />\n      </svg>\n      <time className="visually-hidden" dateTime={text}>{text}</time>\n    </div>\n  );\n}', notes: ['**`useNow`** contains the timer, `Clock` only the drawing. So each part can be tested alone.', '**`Hand`** is one component for all three. Only angle, length and width differ.', '**The order in the SVG** is the order of painting: the second hand comes last, so it lies on top.', '**Nothing is stored** except `now`. All angles are calculated.'] } }
    ],
    mistakes: [
      { wrong: '`h * 30` for the hour hand.', right: '`(h % 12) * 30 + m * 0.5`, so that it moves between the hours.' },
      { wrong: 'Adding 6 degrees per tick.', right: 'Calculate the angle from the current time.' },
      { wrong: 'Rotating without setting the origin.', right: '`transform-origin: bottom center`, or the centre in the `rotate` of SVG.' },
      { wrong: 'A transition on the second hand that restarts at 0.', right: 'Let it jump, or let the angle go on growing.' },
      { wrong: 'Handing degrees to `Math.sin`.', right: 'It wants radians: `degrees * Math.PI / 180`.' }
    ],
    say: [
      'I store only the current time and derive the three angles. A second is 6 degrees, a minute is 6 degrees plus a tenth per second, and an hour is 30 degrees plus half a degree per minute.',
      'I draw it with SVG, because rotate takes the centre as an argument. The marks are one line, rotated in a loop.',
      'The timer never counts. It waits until the next full second and reads the clock again, so it cannot drift, and it is right after the tab was in the background.',
      'For screen readers, the drawing is hidden and a time element holds the text.'
    ],
    follow: [
      ['What happens in a hidden tab?', 'The browser slows down the timers. Nothing breaks, because each tick reads the real time. When the tab is visible again, the next tick shows the right time.'],
      ['How do you test it?', 'With fake timers: set the time to 15:30:00, render, and read the `transform` of the hour hand: 105 degrees. The calculation itself I test as a pure function.'],
      ['How would you let the user set the time by dragging a hand?', 'With pointer events. I take the position relative to the centre and calculate the angle: `Math.atan2(x, -y) * 180 / Math.PI`. Then I round it to the next 6 degrees and turn it back into minutes.'],
      ['Canvas or SVG?', 'SVG: few shapes, sharp at any size, and it can be styled with CSS. Canvas is worth it with thousands of moving objects.'],
      ['How do you place the numbers?', 'With sine for right and cosine for up, times the radius, plus the centre. In SVG y points downwards, therefore a minus.'],
      ['How do you test the clock?', 'The drawing gets the time as a prop. So I test midnight, 15:30 and 23:59:59 directly. For the timer I use a fake clock.']
    ],
    quiz: [
      ['How many degrees does the minute hand move per minute?', '6.'],
      ['Where does the hour hand stand at 6:30?', 'At 195 degrees: 180 plus 15.'],
      ['Why wait `1000 - (Date.now() % 1000)`?', 'So that the tick falls on the change of the second.'],
      ['Around which point does a `div` rotate by default?', 'Around its own centre.'],
      ['Which value is state?', 'Only the current time.'],
      ['What does a hidden tab do to your timer?', 'It is slowed down, to once a second and later about once a minute.']
    ],
    takeaways: [
      'Paper first: 6, 6 and 30 degrees.',
      'The hour hand needs the minutes.',
      'Read the clock, never count.',
      'SVG `rotate(angle cx cy)`.',
      'Give the time as text too.'
    ],
    figures: [
      { id: 'angles', viewBox: '0 0 360 190', title: 'Half past three', desc: 'Clock with the hour hand at 105 degrees, the minute hand at 180 degrees.', caption: 'At 3:30, the hour hand stands at 105 degrees, in the middle between 3 (90) and 4 (120).',
        svg: `<circle class="f-grey" cx="100" cy="95" r="84"/>${[['12', 100, 28], ['3', 172, 100], ['6', 100, 172], ['9', 28, 100]].map(([s, x, y]) => T(x, y, s, 'd-text d-mid')).join('')}<path class="d-line" d="M100 95 L148 108" stroke-width="6"/><path class="d-line" d="M100 95 V154" stroke-width="4"/>${B(204, 20, 150, 44, 'f-blue', 'hour: 105°', '3 * 30 + 30 * 0.5')}${B(204, 74, 150, 44, 'f-green', 'minute: 180°', '30 * 6')}${B(204, 128, 150, 44, 'f-yellow', 'second: 0°', '0 * 6')}` }
    ],
    steppers: [
      { id: 'origin', viewBox: '0 0 360 170', title: 'The point of rotation', desc: 'Rotating around the middle of the hand moves it away from the centre. Rotating around its lower end is right.',
        svg: frames([[0, 0, 'The hand at 12 o\'clock. The dot is the centre of the clock.'], [1, 0, 'Rotated by 90 degrees around the middle of the hand. It no longer touches the centre.'], [0, 1, 'Rotated by 90 degrees around its lower end. Now it points to 3.']].map(([m, e, t]) => [t, `<circle class="f-grey" cx="180" cy="85" r="78"/>${m ? '<path class="d-line" d="M150 55 H210" stroke-width="6"/>' : e ? '<path class="d-line" d="M180 85 H240" stroke-width="6"/>' : '<path class="d-line" d="M180 85 V25" stroke-width="6"/>'}<circle class="f-red" cx="180" cy="85" r="5"/>`])) }
    ],
    demos: [],
    prereqs: [['countdown-timer', 'timers without drift'], ['useeffect-deps-cleanup', 'the cleanup of a timer'], ['stopwatch-laps', 'look at the clock, do not count']],
    related: ['stopwatch-laps', 'countdown-timer', 'traffic-light', 'css-animation', 'dates-time-zones'],
    staff: ['Say the formulas aloud and test them with one example before you draw.', 'Separate time, geometry and drawing into three small parts.', 'Ask whether it has to show another time zone.'],
    sources: [
      ['MDN: SVG transform attribute', 'https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/transform'],
      ['MDN: transform-origin', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-origin'],
      ['MDN: The time element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/time']
    ],
    portal: { good: ['State is only the current time. Angles: `s * 6`, `m * 6 + s * 0.1`, `(h % 12) * 30 + m * 0.5`.', 'Draw with SVG `rotate(angle 100 100)`. Wait for the next full second and read the clock again, so nothing drifts. Hide the drawing from screen readers and add a `<time>`.'], code: { lang: 'jsx', tags: ['react', 'svg', 'machine coding'], src: 'const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();\nconst hour = (h % 12) * 30 + m * 0.5;\nconst minute = m * 6 + s * 0.1;\nconst second = s * 6;\nuseEffect(() => {\n  const id = setTimeout(() => setNow(new Date()), 1000 - (Date.now() % 1000));\n  return () => clearTimeout(id);\n}, [now]);\n<line x1="100" y1="100" x2="100" y2="40" transform={`rotate(${hour} 100 100)`} />' } }
  });
})();
