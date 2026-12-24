(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Stepper pieces: one render box per render that has happened.
  const R = (n, count, c) => B(20 + (n - 1) * 175, 40, 155, 72, c, [`Render ${n}`, 'd-bold'], [`count = ${count}`, M]);
  const screen = (n, c = 'd-text') => `${T(630, 66, 'on screen', 'd-dim d-small d-mid')}${T(630, 98, n, `d-title d-mid ${c}`)}`;

  registerGuide('stale-closure-countdown', {
    schema: 2,
    id: 'stale-closure-countdown', track: 'react', order: 12, level: 'Medium',
    title: 'Debug a stale closure: a countdown that never goes below 59',
    concepts: ['react', 'hooks', 'closures', 'debugging'],
    verified: '2026-12-24',
    goal: 'A ticket shop holds your seats for 60 seconds. The countdown goes from 60 to 59 and then stays at 59, although the timer is still firing every second. By the end of this guide you will know why each render has its own `count`, how to prove which one the timer is using, which of four fixes to choose, how to call `onFinish` safely, and why a real countdown should not count ticks at all.',
    question: ['Debug a stale closure: a countdown that never goes below 59.'],
    ask: [
      'Why does `useEffect(() => { const id = setInterval(() => setCount(count - 1), 1000); return () => clearInterval(id); }, [])` drop from `60` to `59` and stay stuck at `59` forever?',
      'Compare fixing it with `setCount(c => c - 1)` and adding `[count]` to the dependency array.',
      'What if the interval also needs to call an `onFinish()` prop without resetting the timer?',
      'How does `useEffectEvent` (React 19.2) clean up latest-value callbacks?'
    ],
    plain: 'A timer keeps doing the same sum with the same old number. Why does it not notice that the number changed, and how do you give it the new one without starting the timer again every second?',
    expects: [
      'That you explain the bug through **renders and closures**, not "React state is asynchronous".',
      'That you can **trace the values** tick by tick: 60, 59, 59, 59.',
      'That you know what `[count]` really does: it **works, but builds a new interval every second**.',
      'That you keep **side effects out of the updater function**, and can say why.',
      'That you separate "read the latest value" from "start again when this changes".',
      'That you notice a tick is **not a unit of time**, and store an end time instead.'
    ],
    words: [
      ['Render', 'One call of your component function. Each call has its own arguments and its own local variables.'],
      ['Closure', 'A function together with the variables that were around it when it was created. The function can still use them later, after the outer function has finished.'],
      ['Snapshot', 'The set of values that belong to one render. In render 1, `count` is 60, and it stays 60 inside that render for ever.'],
      ['Stale closure', 'A function from an earlier render that is still being called. It works perfectly, but on old values.'],
      ['Effect', 'Code passed to `useEffect`. React runs it after the render is on screen. It is for connecting to things outside React, such as timers.'],
      ['Dependency array', 'The list at the end of `useEffect`. React runs the effect again when a value in the list differs from last time. An empty list, `[]`, means "only after the first render".'],
      ['Cleanup', 'The function an effect returns. React calls it before running the effect again, and when the component leaves the page.'],
      ['`setInterval`', 'A browser function that calls your function again and again, waiting at least the given number of milliseconds between calls. It keeps the exact function you gave it.'],
      ['Updater function', 'A function passed to a setter, as in `setCount(c => c - 1)`. React calls it with the current value and stores what it returns.'],
      ['Pure function', 'A function that only calculates a result from its inputs. It does not start timers, send requests or change anything else.'],
      ['Ref', 'A box that lasts for the life of the component: `ref.current`. Every render sees the same box, and changing its contents does not cause a render.'],
      ['Effect Event', 'A function made with `useEffectEvent`. An effect can call it, and it always sees the values from the latest render.'],
      ['StrictMode', 'A development tool that runs some of your code twice, to reveal code that is not pure or does not clean up. It does not do this in production.'],
      ['Drift', 'The growing gap between a timer that counts ticks and the real clock.']
    ],
    analogy: {
      title: 'the assistant with a photograph',
      paras: [
        'You run a raffle and keep the number of tickets left on a board: 60. You photograph the board, hand the photo to an assistant and say, "Every minute, take the number, subtract one, and write the answer on the board." After one minute the assistant looks at the photo, sees 60 and writes 59. After two minutes they look at the same photo, see 60, and write 59 again.',
        'The assistant is not lazy and the board is not broken. They are working from a picture of the past. You could hand over a new photo every minute, which works but keeps you busy: that is `[count]`. Better to change the instruction to "subtract one from whatever the board says now", which needs no photo: that is `setCount(c => c - 1)`. The fix is never to shout at the assistant to look harder at the photo.'
      ]
    },
    figures: [
      {
        id: 'snapshots', viewBox: '0 0 720 320', title: 'Each render has its own count, and the timer holds render 1',
        desc: 'Three render boxes sit in a row. Render 1 has count 60, render 2 has count 59 and render 3 also has count 59. Below them is a single interval callback. A red arrow leads from the callback up to render 1 only. The callback calculates 60 minus 1 on every tick. No arrow connects it to render 2 or render 3.',
        caption: 'There are **several variables called `count`**, one per render. The callback was created in render 1, so it can only see that one.',
        svg: `${B(20, 30, 200, 84, 'f-red', ['Render 1', 'd-bold'], ['const count = 60', M])}${B(260, 30, 200, 84, 'f-grey', ['Render 2', 'd-bold'], ['const count = 59', M])}${B(500, 30, 200, 84, 'f-grey', ['Any later render', 'd-bold'], ['const count = 59', M])}
          ${A('M220 72 H254')}${A('M460 72 H494')}
          ${B(20, 210, 440, 84, 'f-blue', ['the interval callback, created in render 1', 'd-bold'], ['() =&gt; setCount(count - 1)', M])}
          ${A('M120 210 V120', '-bad')}${T(134, 158, 'reads this count,', 'd-bad d-small')}${T(134, 174, 'on every tick', 'd-bad d-small')}
          ${T(480, 236, 'tick 1: 60 - 1 = 59', M)}${T(480, 258, 'tick 2: 60 - 1 = 59', 'd-mono d-bad')}${T(480, 280, 'tick 3: 60 - 1 = 59', 'd-mono d-bad')}`
      },
      {
        id: 'compare', viewBox: '0 0 720 330', title: 'Three versions over four seconds',
        desc: 'Three rows share a time axis from 0 to 4 seconds. The original version has one long interval and shows 60, 59, 59, 59, 59. The version with count in the dependency array shows 60, 59, 58, 57, 56 but uses five separate short intervals, one per value. The updater version shows the same correct values with one long interval.',
        caption: 'The last two rows show the same numbers. The difference is the **bars**: one interval for the whole countdown, or a new one for every second.',
        svg: `${[0, 1, 2, 3, 4].map(i => T(230 + i * 105, 22, `${i} s`, 'd-dim d-small d-mid') + L(`M${230 + i * 105} 30 V318`, ' d-dash')).join('')}
          ${[['[ ] with count - 1', [60, 59, 59, 59, 59], 'f-red', 1], ['[count]', [60, 59, 58, 57, 56], 'f-yellow', 5], ['[ ] with c =&gt; c - 1', [60, 59, 58, 57, 56], 'f-green', 1]].map(([n, v, c, bars], r) => { const y = 46 + r * 94; return T(12, y + 32, n, M) +
            v.map((x, i) => `<rect class="${c}" x="${208 + i * 105}" y="${y}" width="44" height="30" rx="6"/>${T(230 + i * 105, y + 20, x, 'd-mono d-mid')}`).join('') +
            (bars === 1 ? `<rect class="f-blue" x="230" y="${y + 42}" width="462" height="18" rx="5"/>${T(461, y + 56, 'one interval', 'd-small d-mid')}` : v.map((x, i) => `<rect class="f-orange" x="${232 + i * 105}" y="${y + 42}" width="${i < 4 ? 99 : 41}" height="18" rx="5"/>${i < 4 ? T(281 + i * 105, y + 56, `interval ${i + 1}`, 'd-small d-mid') : T(252 + i * 105, y + 56, '5', 'd-small d-mid')}`).join('')); }).join('')}`
      },
      {
        id: 'updater', viewBox: '0 0 720 270', title: 'A finished answer or an instruction',
        desc: 'Two paths into React are compared while React holds the current count, 58. In the top path the callback works out the answer itself from its old count and sends the value 59, so the screen goes back up to 59. In the bottom path the callback sends the instruction c gives c minus 1. React applies it to the 58 it holds and stores 57.',
        caption: 'With an updater, **React supplies the current value**. The callback no longer needs to know it, so it cannot be out of date.',
        svg: `${B(16, 36, 210, 66, 'f-red', ['setCount(count - 1)', M], ['sends the answer: 59', S])}${B(290, 36, 170, 66, 'f-grey', ['React holds 58', 'd-bold'], ['replaces it with 59', S])}${B(524, 36, 180, 66, 'f-red', ['stored: 59', 'd-mono d-bad'], ['the count went up', S])}
          ${A('M226 69 H284', '-bad')}${A('M460 69 H518', '-bad')}${L('M16 134 H704')}
          ${B(16, 166, 210, 66, 'f-green', ['setCount(c =&gt; c - 1)', M], ['sends an instruction', S])}${B(290, 166, 170, 66, 'f-grey', ['React holds 58', 'd-bold'], ['calls it with c = 58', S])}${B(524, 166, 180, 66, 'f-green', ['stored: 57', 'd-mono d-good'], ['correct', S])}
          ${A('M226 199 H284', '-good')}${A('M460 199 H518', '-good')}`
      },
      {
        id: 'latest', viewBox: '0 0 720 310', title: 'Two jobs that one dependency array mixes up',
        desc: 'The effect has two kinds of input. isRunning is listed as a dependency, and an arrow from it says: start or stop the interval. onFinish is not listed. It goes through a yellow box, the Effect Event named finished, which always holds the latest version of the function. The effect calls that box when the countdown ends, so a new onFinish from the parent does not restart the interval.',
        caption: 'Ask of each value: **should a change restart the timer?** If yes, it is a dependency. If you only need its latest version when something happens, go through an Effect Event or a ref.',
        svg: `${B(20, 36, 190, 66, 'f-blue', ['isRunning', M], ['changes once, at zero', S])}${B(20, 206, 190, 66, 'f-blue', ['onFinish prop', M], ['new on each parent render', S])}
          ${B(480, 36, 220, 236, 'f-green', ['the effect', 'd-bold'], ['[isRunning]', M], '', ['owns one interval', S])}
          ${A('M210 69 H474', '-good')}${T(342, 60, 'change: start or stop', 'd-good d-small d-mid')}
          ${B(260, 206, 150, 66, 'f-yellow', ['finished()', M], ['always the latest', S])}${A('M210 239 H254')}${A('M480 239 H416', '-good')}${T(448, 196, 'calls it', S + ' d-mid')}${T(342, 296, 'a change here restarts nothing', S + ' d-mid')}`
      },
      {
        id: 'drift', viewBox: '0 0 720 300', title: 'Sixty real seconds with the tab in the background',
        desc: 'A time line runs from 0 to 60 seconds. The tab is visible for 10 seconds, hidden from 10 to 50 on a busy phone that delivers one tick every 5 seconds, and visible again to 60. The version that counts ticks received only 28 ticks and shows 32 seconds left. The version that compares with an end time shows 0.',
        caption: 'A tick means "at least a second has passed". **Only the clock knows how much time has really gone.**',
        svg: `${B(110, 40, 95, 40, 'f-green', 'visible')}${B(205, 40, 380, 40, 'f-grey', 'hidden: one tick every 5 s')}${B(585, 40, 95, 40, 'f-green', 'visible')}
          ${T(110, 26, '0 s', S + ' d-mid')}${T(205, 26, '10 s', S + ' d-mid')}${T(585, 26, '50 s', S + ' d-mid')}${T(680, 26, '60 s', S + ' d-mid')}
          ${T(12, 66, 'the tab', 'd-bold')}${T(12, 128, 'ticks', 'd-bold')}
          ${Array.from({ length: 10 }, (_, i) => L(`M${119 + i * 9.5} 110 V134`)).join('')}${Array.from({ length: 8 }, (_, i) => L(`M${252 + i * 47.5} 110 V134`)).join('')}${Array.from({ length: 10 }, (_, i) => L(`M${594 + i * 9.5} 110 V134`)).join('')}
          ${B(110, 166, 280, 100, 'f-red', ['count ticks', 'd-bold'], ['60 - 28 ticks', M], ['32 s left', 'd-title d-bad'])}${B(410, 166, 280, 100, 'f-green', ['compare with an end time', 'd-bold'], ['endAt - Date.now()', M], ['0 s left', 'd-title d-good'])}`
      }
    ],
    steppers: [{
      id: 'trace', viewBox: '0 0 720 300', title: 'Trace the bug, one event at a time',
      desc: 'Seven frames trace the broken countdown. Render 1 has count 60 and its effect starts an interval that holds the render 1 callback. The first tick sets 59 and causes render 2, but the effect does not run again. The second and third ticks still use render 1, set 59 again, and nothing on screen changes.',
      svg: `<g data-steps="1">${R(1, 60, 'f-blue')}</g><g data-steps="2-">${R(1, 60, 'f-red')}</g><g data-steps="4-">${R(2, 59, 'f-blue')}${A('M176 76 H190')}</g>
        <g data-steps="1-3">${screen('60')}</g><g data-steps="4-">${screen('59')}</g>
        <g data-steps="2-">${B(20, 196, 330, 72, 'f-grey', ['interval callback from render 1', 'd-bold'], ['() =&gt; setCount(count - 1)', M])}${A('M97 196 V118', '-bad')}${T(110, 160, 'its count is 60', 'd-bad d-small')}</g>
        <g class="step-frame" data-caption="Step 1: React calls the component for the first time. In this render, count is a constant with the value 60.">${T(400, 236, 'nothing is ticking yet', S)}</g>
        <g class="step-frame" data-caption="Step 2: after the page shows 60, the effect runs. It hands setInterval a function created in render 1. That function can see render 1's count and no other.">${T(400, 236, 'the interval starts', S)}</g>
        <g class="step-frame" data-caption="Step 3: one second passes. The callback calculates 60 minus 1 and calls setCount(59). So far everything looks right, which is why the bug is easy to miss.">${T(400, 226, 'tick 1', 'd-bold')}${T(400, 248, 'setCount(60 - 1)', M)}</g>
        <g class="step-frame" data-caption="Step 4: React calls the component again. Render 2 has a new constant, also named count, with the value 59. The one in render 1 is still 60.">${T(400, 226, 'a second count exists', 'd-bold')}${T(400, 248, 'the first has not changed', S)}</g>
        <g class="step-frame" data-caption="Step 5: React looks at the dependency array. It is empty, so the effect does not run again. The interval keeps the function it was given in step 2.">${T(400, 226, 'deps: [ ]', M)}${T(400, 248, 'nothing to compare, so skip', S)}</g>
        <g class="step-frame" data-caption="Step 6: the second tick fires. The same callback reads the same count, 60, and calls setCount(59). React already holds 59, so there is nothing to change on screen.">${T(400, 226, 'tick 2', 'd-bold')}${T(400, 248, 'setCount(60 - 1)', 'd-mono d-bad')}</g>
        <g class="step-frame" data-caption="Step 7: every later tick repeats step 6. The timer is alive and doing work once a second, and the page says 59 until the user gives up.">${T(400, 226, 'tick 3, 4, 5 and so on', 'd-bold')}${T(400, 248, 'setCount(59), for ever', 'd-mono d-bad')}</g>`
    }],
    bigPicture: [
      'In code, the photograph is a **closure**. The callback you give to `setInterval` was created during one particular render, and it carries that render\'s `count` with it. Later renders create new values and new callbacks, but the interval never hears about them.',
      { figure: 'snapshots' },
      'That is why a stale closure is not really a timer bug. The same thing happens to a scroll listener, a WebSocket handler or a promise: anything that keeps a function from an old render and calls it later. Once you can see the renders as separate boxes, every version of the bug looks the same.',
      { figure: 'compare' }
    ],
    stepsIntro: ['We will follow the seat timer from `tickets.example`. First we find out exactly what goes wrong, then we compare the fixes, and finally we make the timer survive a real phone.'],
    steps: [
      {
        title: 'each render gets its own count',
        body: [
          'It is natural to imagine `count` as one box whose contents change. It is not. Look at the line again: `const [count, setCount] = useState(60)`. It is a `const`, and a constant cannot change. What happens instead is that React calls the whole function again, and that new call has a new constant.',
          'So after one tick there are two variables called `count`. The one in render 1 is 60. The one in render 2 is 59. `setCount(59)` did not touch the first; it asked React to call the component again and hand out 59 this time.',
          'React\'s documentation calls this "state as a snapshot". A useful habit when you debug is to replace the variable with its value. In render 1 the callback is not `setCount(count - 1)`. It is `setCount(60 - 1)`.'
        ]
      },
      {
        title: 'the interval keeps the function from render 1',
        body: [
          'The effect has an empty dependency array, so it runs once, after render 1. It passes a function to `setInterval`, and the browser stores that exact function. Nothing in the browser knows about React, and nothing swaps the function for a newer one.',
          'Render 2 does create a fresh callback, one that would calculate `59 - 1`. But it is created inside an effect that React decides not to run, so it is thrown away unused.',
          { stepper: 'trace' },
          'This explains the odd symptom exactly. The first tick is correct because the snapshot was still current. Every tick after it repeats the same sum. If the display had stayed at 60 you would suspect the timer. Stopping at 59 tells you that the timer works and the number it reads does not move.'
        ]
      },
      {
        title: 'prove it before you fix it',
        body: [
          'In an interview, and at work, show how you would confirm the theory. Add one log inside the callback: `console.log("tick", count)`. If the closure is stale, you will see `tick 60` once a second for ever. If the timer were dead you would see nothing, and if state were not being saved you would see the number change while the screen did not.',
          'Next, look at the linter. The rule `react-hooks/exhaustive-deps` warns that the effect uses `count` and does not list it. Most stale closures in real projects sit directly under a comment that switches this rule off, so searching for that comment is a quick audit.',
          { callout: { kind: 'warn', paras: ['The dependency array is not where you say when you would *like* the effect to run. It is a list of what the effect reads. If you want a shorter list, change the code so that it reads less.'] } }
        ]
      },
      {
        title: 'the obvious fix, [count], works but rebuilds the timer',
        body: [
          'Add `count` to the array and the numbers are right. After each tick, render 2 has a different `count`, so React runs the cleanup, which clears the old interval, and then runs the effect again, which starts a new one with a fresh callback. The countdown reaches 0.',
          'Look at what you have built, though. Each interval lives for one tick and is then replaced. You wrote `setInterval` and got a chain of one-shot timers. Every replacement starts its second from zero after the render finishes, so a few milliseconds are lost each time and the countdown runs slightly slow.',
          'It gets worse when anything else sits in the array. If the parent passes a new `onFinish` function on each of its renders, and the parent renders ten times a second, the interval is cleared before its first second is ever up. The countdown freezes at 60.',
          'So call this fix correct but fragile. For a small widget it may be fine. Say that you know the cost, then offer the better one.'
        ]
      },
      {
        title: 'the better fix is to stop reading count',
        body: [
          'Why does the callback need `count`? Only to work out the next value from the current one. React already holds the current one. So send React an instruction rather than an answer: `setCount(c => c - 1)`.',
          { figure: 'updater' },
          'Here `c` is not captured from any render. It is an argument, and React fills it in when it applies the update. The callback now reads nothing from the component except `setCount`, which React guarantees to be the same function in every render. The empty array has become honest: there is nothing to list, and the linter is quiet.',
          'The countdown also has to stop. `setCount(c => Math.max(0, c - 1))` keeps it from passing zero, but the interval would still fire for ever. Calculate `const isRunning = count > 0` and depend on that. It changes from true to false once, so the interval is created once and cleared once.'
        ]
      },
      {
        title: 'call onFinish from the effect, never from the updater',
        body: [
          'The shop needs to release the seats at zero, so the component receives an `onFinish` prop. The tempting place to call it is inside the updater, where you can see the value reach zero. Do not. React expects an updater to be pure, and in StrictMode it calls each one twice during development to catch exactly this. Your seats would be released twice.',
          'Call it from the effect when `isRunning` becomes false. That raises a new question, because the effect now reads `onFinish`. Listed as a dependency, a new function from the parent restarts the timer. Left out, the effect may call an old version, which is the same bug again in a different place.',
          { figure: 'latest' },
          'The way out is to notice that there are two kinds of input. `isRunning` should restart the effect. `onFinish` should not: you only want its latest version at the moment you call it. `useEffectEvent` says precisely that. It gives you a function that always sees the newest props and state, and that you leave out of the array.',
          { callout: { kind: 'version', paras: ['`useEffectEvent` became stable in React 19.2 (verify on your React version). You may call an Effect Event only from inside effects or from other Effect Events. Do not pass it to another component or call it while rendering. On older versions, keep the function in a ref and update that ref in an effect.'] } }
        ]
      },
      {
        title: 'a tick is not a second',
        body: [
          'The fixed version counts every tick, so it is finished, or so it seems. Then a customer switches to their banking app to find a card number, comes back a minute later, and still has 32 seconds left. The server released the seats long ago.',
          '`setInterval` promises a **minimum** wait, not an exact one. Browsers slow down timers in hidden tabs to save battery. Chrome checks them about once per second at first, and for a page that has been hidden and silent for more than five minutes it may check them only once per minute. A busy phone can delay them too, and a sleeping laptop stops them completely.',
          { figure: 'drift' },
          'The cure is to store when the countdown **ends** and work out the remaining time from the clock: `Math.ceil((endAt - Date.now()) / 1000)`. A missed tick then costs nothing, because the next one gives the correct answer. Notice that this also removes the closure problem, since the callback only says "look at the clock again".'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'A debugging order for any "stuck value" bug' },
      { ordered: ['Log inside the callback. An old value that repeats means a stale closure.', 'Find who is holding the function: a timer, a listener, a socket or a promise.', 'Ask why the callback reads the value. To work out the next state? Use an updater.', 'Only to use the latest version when something happens? Use an Effect Event, or a ref on older React.', 'Should a change really start again from the beginning? Then list it, and check that the cleanup is complete.', 'If the value is a duration, replace the counting with an end time.'] },
      { table: { title: 'Four fixes side by side', head: ['Fix', 'What it solves', 'What it costs'], rows: [['`setCount(c => c - 1)`', 'The next state depends on the current one', 'Nothing here. It cannot read props or call other code'], ['`[count]` in the array', 'The callback is always fresh', 'A new interval every tick, and small delays that add up'], ['Ref with the latest value', 'Any value, on any React version', 'More code, and the linter cannot check it for you'], ['`useEffectEvent`', 'Latest props and state inside an effect', 'React 19.2 or later, and only callable from effects']], note: 'The first and last rows work well together: an updater for the number and an Effect Event for the callback.' } }
    ],
    staffIntro: 'A staff-level answer goes past the one-line fix and covers four things: time comes from the clock, updaters stay pure, the interval\'s life is tied to one boolean, and the linter rule stays on.',
    staffPoints: [
      { title: 'Time comes from the clock, and the deadline from the server', body: [
        'If money or stock depends on the countdown, the browser must not decide when it ends. The server creates the hold and returns the moment it expires. The page only displays the difference, and a refresh or a second tab shows the same number, because both read the same deadline.',
        { callout: { kind: 'staff', paras: ['The user\'s clock may be wrong by minutes. Send the server\'s current time along with the deadline, calculate the offset once, and apply it to each reading. Still treat zero on the page as a hint: the server rejects a late order whatever the page says.'] } }
      ] },
      { title: 'Updaters stay pure, because React may call them again', body: [
        'The double call in StrictMode is a warning about a rule that matters elsewhere too. React is allowed to repeat rendering work, and updaters are part of that work. An updater that sends analytics or clears a timer has made its effect depend on how often React chose to run it.',
        'In a review, look for anything in an updater other than arithmetic, copying and comparison. If the code needs to react to reaching a value, put that in an effect or in the event handler that caused it.'
      ] },
      { title: 'Give the interval one owner and one switch', body: [
        'With `[isRunning]`, the effect reads like a sentence: while the countdown is running, there is an interval. When it stops, or when the component leaves the page, cleanup removes the interval. No other code calls `clearInterval`, so there is no path where a timer is left behind.',
        'Compare the version that keeps the interval id in a ref and clears it from three handlers. It works until somebody adds a fourth. Timers that outlive their component are a common source of slow memory growth in pages that stay open all day.'
      ] },
      { title: 'Treat a silenced dependency warning as a defect', body: [
        'Every bug in this guide starts with an effect that reads something it does not list. The linter finds these mechanically, so the cheapest prevention is to keep the rule as an error and to ask for a written reason next to each exception.',
        { callout: { kind: 'staff', paras: ['`useEffectEvent` can be misused as a new way to silence the rule. The test is meaning, not convenience. If the user would expect the effect to start again when the value changes, such as a different `roomId`, it is a dependency.'] } }
      ] }
    ],
    walks: [
      { label: 'Countdown.jsx: the broken version', lang: 'jsx',
        code: `// Countdown.jsx: stops at 59
import { useEffect, useState } from 'react';

export function Countdown() {
  const [count, setCount] = useState(60);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(count - 1); // always 60 - 1
    }, 1000);
    return () => clearInterval(id);
  }, []); // the effect reads count, but the list does not say so

  return <p>{count} seconds left</p>;
}`,
        notes: [
          'Everything here is almost right. The interval is created in an effect, and it is cleared when the component leaves the page.',
          'The problem needs two lines together. The callback reads `count`, and the empty array keeps the first callback for ever. Change either line and the bug goes away, which is why there are two families of fix.'
        ] },
      { label: 'Countdown.jsx: an updater and one switch', lang: 'jsx',
        code: `// Countdown.jsx: counts to zero with a single interval
export function Countdown({ start = 60 }) {
  const [count, setCount] = useState(start);
  const isRunning = count > 0;

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => setCount(c => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  return <p>{count} seconds left</p>;
}`,
        notes: [
          'The callback no longer mentions `count`. It passes an instruction, and React supplies the current number as `c`.',
          '`isRunning` is calculated during the render, not stored. It is true for 60 renders in a row, so React sees no change and leaves the interval alone. When it becomes false, the cleanup clears the interval, and the new run of the effect returns early.',
          'This is a good answer to the question as asked. It still counts ticks, so the next two units take it further.'
        ] },
      { label: 'SeatTimer.jsx: a real deadline and a safe onFinish', lang: 'jsx',
        code: `// SeatTimer.jsx: endAt is a timestamp in milliseconds from the server
import { useEffect, useEffectEvent, useState } from 'react';

export function SeatTimer({ endAt, onFinish }) {
  const [now, setNow] = useState(() => Date.now());
  const secondsLeft = Math.max(0, Math.ceil((endAt - now) / 1000));
  const isRunning = secondsLeft > 0;

  const finished = useEffectEvent(() => onFinish?.());

  useEffect(() => {
    if (!isRunning) {
      finished();
      return;
    }
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [isRunning]);

  return <p role="timer">{secondsLeft} seconds left</p>;
}`,
        notes: [
          'State now holds the last time we looked at the clock. The remaining seconds are calculated from it, so there is no counter that can fall behind.',
          'The interval runs four times a second. That is not for accuracy, because each reading is accurate anyway. It keeps the change of number close to the real second instead of up to a second late.',
          '`finished` always calls the newest `onFinish`, and it is not in the array, so a parent that renders often cannot restart the timer. If the component first appears after the deadline, StrictMode runs the effect twice in development, so `onFinish` should be safe to call twice.',
          'If this component is rendered on a server, the first `Date.now()` there differs from the one in the browser. The hydration guide listed below explains how to handle that.'
        ] },
      { label: 'useLatest.js: the same idea before React 19.2', lang: 'jsx',
        code: `// useLatest.js: a ref that always holds the newest value
import { useEffect, useRef } from 'react';

export function useLatest(value) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

// In the component:
const onFinishRef = useLatest(onFinish);
// In the effect, when the countdown ends:
onFinishRef.current?.();`,
        notes: [
          'A ref is one box shared by every render. An old callback that holds the box can open it and find a new value, which is the opposite of holding a snapshot.',
          'The assignment happens in an effect without an array, so it runs after every render. Writing to a ref during the render itself is against React\'s rules, because a render may be repeated or thrown away.',
          'Declare this hook above the effect that uses it. Effects in one component run in order, so the box is up to date before the countdown effect opens it.'
        ] }
    ],
    demos: [
      {
        title: 'Countdown lab: which count did the callback see?',
        intro: 'Choose a version of the effect and press Tick. Each row shows the number the callback read and the number it stored.',
        markup: `<div class="demo-controls"><label>The effect
          <select class="sc-mode"><option value="stale">setCount(count - 1) with []</option><option value="deps">setCount(count - 1) with [count]</option><option value="fn">setCount(c =&gt; c - 1) with []</option></select></label>
          <button type="button" class="sc-tick">Tick one second</button><button type="button" class="sc-run" aria-pressed="false">Run</button><button type="button" class="sc-reset">Reset</button></div>
          <div class="demo-stage"><p class="sc-big"></p><table><thead><tr><th scope="col">Tick</th><th scope="col">Callback made in</th><th scope="col">It read</th><th scope="col">Stored</th></tr></thead><tbody class="sc-rows"></tbody></table><p class="sc-made"></p></div><p class="demo-readout sc-read" aria-live="polite"></p>`,
        css: '.sc-big{font-size:1.6rem;font-weight:700;margin:0 0 8px;font-variant-numeric:tabular-nums}.sc-made{margin:8px 0 0}.sc-rows .is-old td{color:var(--bad)}',
        js(root, G) {
          const $ = s => root.querySelector(s), mode = $('.sc-mode'), run = $('.sc-run');
          let count, tick, render, made, rows, timer = null;
          function draw() {
            G.put($('.sc-big'), count + ' seconds left');
            G.put($('.sc-rows'), rows.slice(-5).map(r => G.el('tr', { class: r.old ? 'is-old' : null }, G.el('th', { scope: 'row' }, r.tick), G.el('td', {}, r.from), G.el('td', {}, r.saw), G.el('td', {}, r.set))));
            G.put($('.sc-made'), 'Intervals created so far: ' + made);
            G.put($('.sc-read'), !tick ? 'Press Tick a few times.'
              : mode.value === 'stale' ? (tick < 2 ? 'Tick 1 looks correct. Press Tick again.' : 'The callback from render 1 has read 60 on all ' + tick + ' ticks, so it keeps storing 59.')
              : mode.value === 'deps' ? 'The numbers are right, and ' + made + ' intervals were needed for ' + tick + (tick === 1 ? ' tick.' : ' ticks.')
              : 'The numbers are right, with one interval. React passed the current count in as c.');
          }
          function stop() { clearInterval(timer); timer = null; run.setAttribute('aria-pressed', 'false'); G.put(run, 'Run'); }
          function step() {
            if (count === 0) { stop(); return; }
            tick++;
            const stale = mode.value === 'stale', saw = stale ? 60 : count, set = saw - 1;
            rows.push({ tick, from: mode.value === 'deps' ? 'render ' + render : 'render 1', saw: mode.value === 'fn' ? 'c = ' + saw : 'count = ' + saw, set, old: stale && tick > 1 });
            if (set !== count) render++;
            count = set;
            if (mode.value === 'deps') made++;
            draw();
          }
          function reset() { stop(); count = 60; tick = 0; render = 1; made = 1; rows = []; draw(); }
          $('.sc-tick').addEventListener('click', step);
          run.addEventListener('click', () => {
            if (timer) { stop(); return; }
            timer = setInterval(() => { if (!root.isConnected) { stop(); return; } step(); }, 500);
            run.setAttribute('aria-pressed', 'true'); G.put(run, 'Pause');
          });
          $('.sc-reset').addEventListener('click', reset);
          mode.addEventListener('change', reset);
          reset();
        },
        read: 'Compare the second column between versions. In the updater version the callback also comes from render 1, and that is harmless, because it reads nothing from that render.'
      },
      {
        title: 'Hide the tab: ticks against the clock',
        intro: 'The countdown starts at 60. The tab is hidden after 10 seconds. Change how long it stays hidden and how often the browser delivers a tick, then move real time forward.',
        markup: `<div class="demo-controls"><label>Hidden for <input class="sd-hide" type="range" min="0" max="50" step="5" value="40"></label>
          <label>While hidden, one tick every <select class="sd-every"><option value="1">1 second</option><option value="5" selected>5 seconds</option><option value="60">60 seconds</option></select></label>
          <label>Real seconds passed <input class="sd-time" type="range" min="0" max="100" value="60"></label></div>
          <div class="demo-stage"><p class="sd-now"></p><p>Counting ticks: <b class="sd-a"></b></p><div class="sd-track"><div class="sd-bar sd-bar-a"></div></div><p>Comparing with endAt: <b class="sd-b"></b></p><div class="sd-track"><div class="sd-bar sd-bar-b"></div></div></div><p class="demo-readout sd-read" aria-live="polite"></p>`,
        css: '.sd-track{height:12px;border:1px solid var(--line);border-radius:6px;overflow:hidden;margin:4px 0 12px}.sd-bar{height:100%}.sd-bar-a{background:#fb923c}.sd-bar-b{background:#4ade80}.demo-stage .sd-now,.demo-stage p{margin:0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const hide = Number($('.sd-hide').value), every = Number($('.sd-every').value), t = Number($('.sd-time').value);
            let ticks = 0;
            for (let s = 1; s <= t; s++) { const hidden = s > 10 && s <= 10 + hide; if (!hidden || (s - 10) % every === 0) ticks++; }
            const a = Math.max(0, 60 - ticks), b = Math.max(0, 60 - t);
            G.put($('.sd-now'), 'Hidden for ' + hide + ' s. Real time: ' + t + ' s. Ticks delivered: ' + ticks + '.');
            G.put($('.sd-a'), a + ' s left'); G.put($('.sd-b'), b + ' s left');
            $('.sd-bar-a').style.width = a / 60 * 100 + '%'; $('.sd-bar-b').style.width = b / 60 * 100 + '%';
            G.put($('.sd-read'), a === b ? 'Both versions agree.' : 'The tick counter is ' + (a - b) + ' seconds behind' + (b === 0 ? '. The seats are gone, and it still promises ' + a + ' s.' : '.'));
          }
          ['.sd-hide', '.sd-every', '.sd-time'].forEach(s => $(s).addEventListener('input', draw));
          draw();
        },
        read: 'With one tick per second the two agree, which is why this bug never appears on the developer\'s own screen.'
      }
    ],
    mistakes: [
      { wrong: 'State updates are asynchronous, so the interval runs before React has saved the value.', right: 'A whole second passes between ticks, and React saved 59 long ago. The callback reads the `count` that belongs to render 1, and that one never changes.' },
      { wrong: 'The timer must have stopped, because the number stopped.', right: 'It fires every second and stores 59 each time. One `console.log` in the callback proves it.' },
      { wrong: 'I turned off the dependency warning because I only want the effect to run once.', right: 'The warning was the bug report. Use an updater, so that the effect reads nothing that changes and `[]` becomes true.' },
      { wrong: '`setCount(c => { if (c === 1) onFinish(); return c - 1; })` is neat, because it knows the exact moment.', right: 'React may call an updater more than once, and StrictMode does so on purpose. Call `onFinish` from an effect when `isRunning` becomes false.' },
      { wrong: 'Put `count` in a ref and the problem disappears.', right: 'The callback will read the right number, but changing a ref does not render, so the page will not update. Keep the number in state and use a ref only for things the page does not show.' },
      { wrong: 'With `useEffectEvent`, I never need to think about dependencies again.', right: 'It is for values that should not restart the effect. A `roomId` that should reconnect the chat still belongs in the array.' },
      { wrong: 'It counts down to 0 on my machine, so we can close the ticket.', right: 'Test with the tab in the background for a minute. Add a test with fake timers that moves the clock by 60 seconds and expects 0, then compare hold expiries on the server with the late orders customers attempt.' }
    ],
    say: [
      'The first thing I notice is that it stops at 59, not at 60. So the timer works, and the first tick was right. The callback was created in render 1, where `count` is 60. The dependency array is empty, so the effect never runs again and the interval keeps that first callback. Every tick calculates 60 minus 1. That is a stale closure.',
      'Adding `count` to the array fixes the numbers but clears and creates an interval every second. I prefer `setCount(c => c - 1)`, because React passes in the current value and the callback no longer reads anything from the render. I would also depend on `isRunning`, so the interval is cleared once at zero.',
      'For `onFinish`, I call it from the effect and never inside the updater, because updaters must be pure and StrictMode calls them twice. To use the latest `onFinish` without restarting the timer I use `useEffectEvent` in React 19.2, or a ref before that.',
      'In production I would not count ticks at all. Browsers slow timers in hidden tabs, so I store an end time from the server and show the difference from the clock. To keep the bug from coming back, I keep the dependency lint rule as an error.'
    ],
    follow: [
      ['Why not simply add `count` to the dependency array?', 'It gives the right numbers, so it is a valid fix. The effect then runs after every tick, which clears one interval and creates another, and each new one starts its second from zero. The small delays add up, and any other changing dependency can restart the timer too. I would accept it in a small widget, but the updater is shorter and has none of those costs.'],
      ['Why does `setCount` not need to be in the array?', 'React guarantees that the setter is the same function for the life of the component, so it can never be out of date. The linter knows this and does not ask for it. The guarantee applies to setters that come straight from `useState` in the same component. If a setter arrives as a prop, the linter cannot tell, so you list it, which costs nothing when it is stable.'],
      ['When is a ref better than `useEffectEvent`?', 'When your project is on React before 19.2, or when the code that needs the value is not an effect. For example, a function handed to a map library may be called at any time. The trade-off is that a ref has no rules for the linter to check, so you must remember to update it and never read it while rendering. Inside an effect, the Effect Event states the intention better.'],
      ['How would you test this component?', 'Use fake timers. Render it with a deadline 60 seconds away, advance the clock by 30 seconds and expect 30, then advance by 30 more and expect 0 and one call to `onFinish`. Also render the parent again halfway through with a new `onFinish`, and check that the new one is called. Fake timers are fast and exact, but they do not copy background throttling, so check that once by hand.'],
      ['Where else do you see the same bug?', 'Anywhere a function from one render is kept for later: `window.addEventListener` in an effect with `[]`, a WebSocket message handler, a debounced function made once with `useMemo`, or code after an `await`. The test is the same each time: who is holding the function, and which render did it come from? The fix depends on whether a change should restart the work.']
    ],
    quiz: [
      ['A counter starts at 0 and uses `setInterval(() => setN(n + 1), 1000)` with `[]`. What is on screen after 5 seconds?', '1. The callback always calculates 0 + 1. It is the same bug counting upwards.'],
      ['A click handler calls `setCount(count - 1)` three times in a row while `count` is 10. What is the next value?', '9. All three calls read the same snapshot and store 9. With `setCount(c => c - 1)` three times the result is 7, because each updater receives the result of the one before.'],
      ['The effect uses `[count]`. How many times is `setInterval` called while the count goes from 60 to 55?', 'Six times: once at the start and once after each of the five changes. The updater version with `[isRunning]` calls it once.'],
      ['The parent renders every 200 ms and passes `onFinish={() => release(id)}`. The effect lists `[isRunning, onFinish]`. What does the user see?', 'A frozen countdown. Each parent render makes a new function, so the interval is cleared after 200 ms and never reaches its first second. Read `onFinish` through an Effect Event.'],
      ['`onFinish` is called inside the updater. In development the seats are released twice, but in production only once. Is it safe to ship?', 'No. StrictMode has shown that the updater is not pure, and React does not promise to call it only once. Move the call into an effect.'],
      ['The tab is hidden for 40 seconds and receives 8 ticks in that time. How wrong is a countdown that counts ticks?', '32 seconds. It should have gone down by 40 and went down by 8. A version based on `endAt` corrects itself on its next tick.'],
      ['A chat effect connects to `roomId`. Somebody wraps `roomId` in an Effect Event to make the lint warning go away. What breaks?', 'Switching rooms. The effect no longer runs again, so the user stays connected to the first room. A change of `roomId` should restart the connection, so it is a real dependency.']
    ],
    takeaways: [
      'Each render has its own constant called `count`, and setting state creates a new render rather than changing the old constant.',
      'A stale closure is a function from an old render that something still calls, such as an interval or an event listener.',
      'A countdown stuck at 59 means that the timer works and that its callback keeps reading 60.',
      'When the next state depends on the current one, pass an updater such as `c => c - 1` so that React supplies the current value.',
      'Updater functions must be pure, so callbacks, requests and timers belong in effects or event handlers.',
      'List a value as a dependency when a change should restart the effect, and use `useEffectEvent` or a ref when you only need its latest version.',
      'Show remaining time as an end time minus the clock, because browsers deliver ticks late in hidden tabs.',
      'Keep the `exhaustive-deps` lint rule on, because it reports this bug before a user does.'
    ],
    prereqs: [['closures', 'what a function remembers from where it was created'], ['useeffect-deps-cleanup', 'when effects run and what cleanup does'], ['usestate-vs-useref', 'why changing a ref does not render']],
    related: ['strictmode-double-effects', 'rules-of-hooks', 'react-19-2-activity-compiler', 'hydration-mismatch-production', 'countdown-timer'],
    staff: [
      'Take time from the clock and the deadline from the server: hidden tabs and sleeping laptops deliver ticks late or not at all.',
      'Keep updater functions pure, because React may call them again and StrictMode does so on purpose.',
      'Tie the interval to one boolean such as `isRunning`, so that it is created once and cleared once.',
      'Treat a silenced `exhaustive-deps` warning as a defect, and use `useEffectEvent` for meaning rather than convenience.'
    ],
    sources: [
      ['React Docs: State as a Snapshot', 'https://react.dev/learn/state-as-a-snapshot'],
      ['React Docs: useState (updater functions)', 'https://react.dev/reference/react/useState'],
      ['React Docs: useEffectEvent', 'https://react.dev/reference/react/useEffectEvent'],
      ['Chrome for Developers: timer throttling in Chrome 88', 'https://developer.chrome.com/blog/timer-throttling-in-chrome-88'],
      ['MDN: setInterval', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval']
    ],
    portal: {
      good: [
        'The empty array keeps the callback from render 1, where `count` is 60, so every tick stores 59.',
        'Fix it with a pure `setCount(c => Math.max(0, c - 1))`, call `onFinish` through `useEffectEvent` or a ref, and show `endAt - Date.now()`.'
      ],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'closures'], src: "const id = setInterval(() => {\n  setCount(c => Math.max(0, c - 1)); // React supplies the current value\n}, 1000);" }
    }
  });
})();
