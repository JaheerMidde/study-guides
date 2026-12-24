(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', s0 = 'd-small d-text';
  // A bar drawn to scale: track, then a fill from `from` to `to` (both 0 to 1).
  const bar = (x, y, w, from, to, c = 'f-blue') => `<rect class="f-grey" x="${x}" y="${y}" width="${w}" height="16" rx="4"/><rect class="${c}" x="${x + w * from}" y="${y}" width="${Math.max(0, w * (to - from))}" height="16" rx="4"/>`;
  // One stepper frame: Marta's screen on the left, what the code and the accessibility tree hold on the right.
  const fr = o => `${T(180, 20, "what Marta sees", 'd-dim d-mid')}${T(540, 20, 'what the bar says', 'd-dim d-mid')}
    ${B(12, 32, 336, 168, 'f-none')}${B(100, 44, 160, 30, o.btn === 'busy' ? 'f-grey' : 'f-blue', ['Send 36 slides', s0])}
    ${o.bar === null ? T(180, 120, 'no bar', 'd-faint d-mid') : T(28, 102, 'Upload of the slides', s0) + bar(28, 112, 304, o.bar[0], o.bar[1], o.fill || 'f-blue') + T(28, 148, o.num, 'd-bold d-small')}
    ${T(180, 180, o.msg, 'd-small d-text d-mid')}
    ${B(372, 32, 336, 168, o.k || 'f-purple')}${o.attrs.map((s, i) => T(388, 62 + i * 30, s, M)).join('')}
    ${B(12, 214, 696, 42, 'f-none', [o.note, 'd-text'])}`;

  registerGuide('progress-bar', {
    schema: 2,
    id: 'progress-bar', track: 'machine', order: 4, level: 'Easy',
    title: 'Progress Bar (determinate and indeterminate)',
    concepts: ['react', 'accessibility', 'css', 'animation', 'machine coding'],
    build: {
      time: '20 min',
      needs: [
        'Shows a value from 0 to 100',
        'A second mode for unknown length',
        'Correct progressbar role and values',
        'Smooth without moving the layout'
      ]
    },
    verified: '2026-12-24',
    goal: 'Marta has scanned 36 old family slides and sends them to an online album. The upload takes a minute and a half, and then the album needs a few more seconds. By the end of this guide you will be able to build the bar that tells her the truth all the way: exact when the amount is known, moving when it is not, read out correctly by a screen reader, smooth without moving the page, and never at 100% before the album has answered.',
    question: ['Progress Bar (determinate and indeterminate).'],
    ask: [
      'Build a progress bar that shows a value from **0 to 100**, and has a second mode for an **unknown** amount.',
      'What does a **screen reader** get in each mode?',
      'How do you animate it **without moving the layout**?',
      'How do you show the **real progress of an upload**?'
    ],
    plain: 'Something takes a while. How do I show how far it has got, what do I show when nobody knows, and how does somebody who cannot see the bar get the same news?',
    expects: [
      'That you see **two modes** and switch between them because of the data, not because it looks nicer.',
      'That you know the native `<progress>` element, and can give a custom bar `role="progressbar"` with the right **ARIA values**.',
      'That you **clean bad input**: too large, negative, not a number, and a maximum of zero.',
      'That you move the fill with `transform`, so that the page is **not laid out again** in every frame.',
      'That you are honest at the end: **all bytes sent** is not the same as **saved**.'
    ],
    words: [
      ['Determinate', 'The amount of work is known, so the bar can show a share, such as 72 of 180 MB.'],
      ['Indeterminate', 'Work is going on, but nobody knows how much is left. The bar moves without showing a number.'],
      ['Track and fill', 'The track is the empty groove of the bar. The fill is the coloured part inside it.'],
      ['`<progress>`', 'The HTML element for progress. Without a `value` attribute it is indeterminate.'],
      ['ARIA', 'Extra HTML attributes that tell assistive technology what an element is and what state it is in.'],
      ['Screen reader', 'A program that reads the page aloud or shows it in braille.'],
      ['Accessible name', 'The words that say which thing this is, such as "Upload of the slides".'],
      ['`aria-valuenow`', 'The current value of a bar, such as 40. It is left out when the value is unknown.'],
      ['`aria-valuetext`', 'Words that replace the bare number, such as "72 of 180 MB".'],
      ['Clamp', 'To force a number into a range. 130 becomes 100 and -5 becomes 0.'],
      ['Layout', 'The step in which the browser calculates the size and place of the elements.'],
      ['`transform: scaleX()`', 'Draws an element narrower or wider without changing the space it takes.'],
      ['Live region', 'A part of the page whose changes a screen reader reads out, for example an element with `role="status"`.'],
      ['XMLHttpRequest', 'The older way to send a request from JavaScript. It reports how much of an upload has been sent.']
    ],
    prereqs: [['react-basics', 'components, props and state'], ['accessibility-basics', 'names, roles and announcements'], ['css-basics', 'selectors and custom styles']],
    analogy: {
      title: 'the counter at the photo lab',
      paras: [
        'You hand a box of 36 slides over the counter of a photo lab. While the assistant puts them into the scanner one by one, she can tell you exactly how far she is: "14 of 36". This is **determinate** progress. There is a total, and there is a count.',
        'Then the box goes into the back room, and you hear nothing. She cannot say "70 per cent", because she does not know what happens there. She can only say "they are working on it", and that is **indeterminate** progress. A good assistant never says "finished" when the box has only left her hands. She says it when the back room has confirmed it. Your bar has to behave like this assistant.'
      ]
    },
    figures: [
      {
        id: 'modes', viewBox: '0 0 720 250', title: 'Two modes of the same bar',
        desc: 'Top: a determinate bar. 72 of 180 megabytes are sent, so the fill covers exactly 40 per cent of the track, and the element carries aria-valuenow 40. Bottom: an indeterminate bar. A block of 40 per cent of the track slides from left to right, and the element has no aria-valuenow at all.',
        caption: 'The difference for a screen reader is one attribute: **`aria-valuenow`** is there, or it is not.',
        svg: `${T(12, 28, 'determinate: 72 of 180 MB', 'd-title')}${bar(12, 44, 400, 0, 0.4)}${T(12, 82, 'the fill is exactly 40% of the track', S)}${B(440, 30, 268, 56, 'f-purple', ['aria-valuenow="40"', M])}
          ${L('M12 112 H708')}${T(12, 146, 'indeterminate: waiting for the album', 'd-title')}${bar(12, 162, 400, 0.3, 0.7, 'f-orange')}${A('M292 196 H372')}${T(12, 200, 'a block slides, over and over', S)}${B(440, 148, 268, 56, 'f-purple', ['no aria-valuenow', M])}${T(360, 236, 'both have a name: "Upload of the slides"', 'd-dim d-mid')}`
      },
      {
        id: 'parts', viewBox: '0 0 720 262', title: 'The parts of the component',
        desc: 'From top to bottom: a span with the name, Upload of the slides. Below it the track, a div with role progressbar, aria-labelledby pointing to the name, aria-valuemin 0, aria-valuemax 100 and aria-valuenow 40. Inside the track the fill, a div with transform scaleX 0.4. Below, a span with the visible text 40 per cent.',
        caption: 'The **track** carries the role and the values. The fill is only paint.',
        svg: `${T(12, 30, 'Upload of the slides', 'd-bold')}${bar(12, 70, 330, 0, 0.4)}${T(12, 130, '40%', 'd-bold')}
          ${B(400, 10, 308, 34, 'f-grey', ['span: the name', s0])}${B(400, 56, 308, 126, 'f-purple')}${['role="progressbar"', 'aria-labelledby: the name', 'aria-valuemin="0"', 'aria-valuemax="100"', 'aria-valuenow="40"'].map((s, i) => T(414, 76 + i * 23, s, M)).join('')}
          ${B(400, 196, 308, 56, 'f-blue', ['fill: a div inside the track', s0], ['transform: scaleX(0.4)', M])}
          ${A('M396 26 H190')}${A('M396 78 H348')}${A('M396 224 H80 V90')}${T(150, 130, 'span: the visible number', S)}`
      },
      {
        id: 'layout', viewBox: '0 0 720 232', title: 'What one second of animation cost',
        desc: 'Two rows of the steps of the browser: style, layout, paint, composite. Animating width: during a transition of one second, 62 layout passes were counted. Animating transform: the layout step is skipped, 0 layout passes were counted.',
        caption: 'With `transform` the browser can **skip layout**. Both versions moved nothing else on the page.',
        svg: `${[['width', ['f-yellow', 'f-red', 'f-yellow', 'f-yellow'], '62 layout passes', 'd-bad', 50], ['transform', ['f-yellow', 'f-none d-dash', 'f-grey', 'f-green'], '0 layout passes', 'd-good', 142]].map(([name, ks, count, k, y]) => `${T(12, y + 28, 'animating ' + name, 'd-bold d-small')}${['style', 'layout', 'paint', 'composite'].map((s, i) => B(150 + i * 104, y, 90, 46, ks[i], [s, s0]) + (i < 3 ? A(`M${240 + i * 104} ${y + 23} H${252 + i * 104}`) : '')).join('')}${T(576, y + 28, count, k + ' d-small')}`).join('')}
          ${T(360, 24, 'counted in Chrome 159 during a transition of 1 second', 'd-dim d-mid')}${T(360, 218, 'paint may still happen: it depends on the browser and the element', S + ' d-mid')}`
      },
      {
        id: 'time', viewBox: '0 0 720 244', title: 'Where 100% would be a lie',
        desc: 'A time line from 0 to 96 seconds, drawn to scale. From 0 to 90 seconds the 180 megabytes are sent at 2 megabytes a second, and the bar rises from 0 to at most 99 per cent. From 90 to 96 seconds the album stores the slides and has not answered yet, and the bar is indeterminate. At 96 seconds the answer 201 arrives and the bar shows 100 per cent.',
        caption: 'For **6 seconds** every byte is sent and nothing is confirmed.',
        svg: `${T(12, 26, 'Marta\'s upload, drawn to scale', 'd-title')}${B(30, 70, 600, 46, 'f-blue', ['sending: 180 MB at 2 MB a second', s0])}${B(630, 70, 40, 46, 'f-orange')}${B(672, 70, 36, 46, 'f-green')}
          ${L('M30 132 H708')}${[[30, '0 s'], [270, '36 s'], [630, '90 s'], [672, '96 s']].map(([x, t]) => L(`M${x} 126 V138`) + T(x, 154, t, S + ' d-mid')).join('')}
          ${T(270, 60, '72 MB sent: 40%', 'd-mid d-small d-text')}${L('M270 64 V70')}${T(30, 188, 'bar: 0 to 99%', s0)}${T(650, 188, 'no number', 'd-end d-small d-warn')}${A('M650 176 V120')}
          ${T(708, 214, 'answer 201: now 100%', 'd-end d-small d-good')}${A('M690 200 V120', '-good')}`
      },
      {
        id: 'clamp', viewBox: '0 0 720 250', title: 'What the bar does with strange input',
        desc: 'Five inputs and what happens. 72 with a maximum of 180 gives 40 per cent. 200 with a maximum of 180 is clamped to 100 per cent. Minus 5 is clamped to 0 per cent. Not a number is treated as unknown. 0 with a maximum of 0 is also unknown.',
        caption: 'Too big and too small are **clamped**. Not a number means **unknown**, not zero.',
        svg: `${T(130, 22, 'input', 'd-dim d-mid')}${T(380, 22, 'what is drawn', 'd-dim d-mid')}${T(620, 22, 'result', 'd-dim d-mid')}
          ${[['value 72, max 180', 0, .4, '40%', 'f-blue'], ['value 200, max 180', 0, 1, '100%', 'f-blue'], ['value -5, max 100', 0, 0, '0%', 'f-blue'], ['value NaN', .3, .7, 'unknown', 'f-orange'], ['value 0, max 0', .3, .7, 'unknown', 'f-orange']].map(([a, f, t, r, k], i) => { const y = 34 + i * 43; return `${B(12, y, 236, 34, 'f-grey', [a, M])}${bar(270, y + 9, 220, f, t, k)}${B(520, y, 188, 34, k, [r, 'd-bold'])}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'upload', viewBox: '0 0 720 268', title: 'Marta sends her 36 slides',
      desc: 'Seven frames. On the left Marta\'s screen with the button, the bar, its number and a status message. On the right the attributes of the bar. Before the click there is no bar. After the click the bar is indeterminate. At 72 of 180 megabytes it shows 40 per cent. When all bytes have been handed over it shows 99 per cent. Then it is indeterminate again while the album stores the slides. When the server answers 201 it shows 100 per cent. The last frame shows the other ending, where the server answers with an error.',
      svg: `<g class="step-frame" data-caption="Step 1: before the click. There is no bar. The status region is already on the page and empty, so that a screen reader can notice the first change in it.">${fr({ bar: null, msg: '', attrs: ['(no progress bar)'], note: 'phase: idle' })}</g>
        <g class="step-frame" data-caption="Step 2: Marta clicks Send. The first report from the browser has not arrived, so nothing is known yet. The bar is indeterminate and has no aria-valuenow.">${fr({ btn: 'busy', bar: [0.3, 0.7], fill: 'f-orange', num: '', msg: 'Uploading 36 slides.', attrs: ['role="progressbar"', 'no aria-valuenow'], note: 'phase: sending, amount unknown' })}</g>
        <g class="step-frame" data-caption="Step 3: after 36 seconds, 72 of 180 MB have been sent. The bar shows 40%. The status message has not changed, so a screen reader is not interrupted.">${fr({ btn: 'busy', bar: [0, 0.4], num: '40%', msg: 'Uploading 36 slides.', attrs: ['aria-valuenow="40"', 'aria-valuetext=', '  "72 of 180 MB"'], note: 'phase: sending, 72 of 180 MB' })}</g>
        <g class="step-frame" data-caption="Step 4: after 90 seconds the browser reports 180 of 180 MB. A plain calculation gives 100%. The code holds it at 99%, because nobody has confirmed anything.">${fr({ btn: 'busy', bar: [0, 0.99], num: '99%', msg: 'Uploading 36 slides.', attrs: ['aria-valuenow="99"', 'aria-valuetext=', '  "180 of 180 MB"'], note: 'all bytes handed over: held at 99' })}</g>
        <g class="step-frame" data-caption="Step 5: the upload load event fires: the last byte has left. The album is still storing the slides and making small previews. How long this takes is unknown, so the bar is indeterminate again.">${fr({ btn: 'busy', bar: [0.3, 0.7], fill: 'f-orange', num: '', msg: 'All sent. Waiting for the album to answer.', attrs: ['role="progressbar"', 'no aria-valuenow'], note: 'phase: waiting' })}</g>
        <g class="step-frame" data-caption="Step 6: after 96 seconds the server answers 201. Only now the bar shows 100%, and the status says that the slides are in the album.">${fr({ bar: [0, 1], fill: 'f-green', num: '100%', msg: 'Done. 36 slides are in the album.', attrs: ['aria-valuenow="100"'], k: 'f-green', note: 'phase: done' })}</g>
        <g class="step-frame" data-caption="Step 7: the other ending. The server answers 500. The bar is removed, the message says what happened, and the button can be used again. A bar stuck at 99% would say nothing.">${fr({ bar: null, msg: 'Upload failed. The slides are still here.', attrs: ['(no progress bar)'], k: 'f-red', note: 'phase: failed' })}</g>`
    }],
    bigPicture: [
      'A progress bar answers one question: "is it still working, and how long?" It can only answer the second half when there is a **total** to compare with. So the first decision is not about looks. It is about what your data can tell.',
      { figure: 'modes' },
      'In Marta\'s case both modes appear in one upload. The sending part has a total, the size of the files. The storing part on the server has none. A component that handles both, chosen by whether it gets a `value`, covers the whole story.'
    ],
    stepsIntro: ['You have 20 minutes. Build in this order, and say each decision while you type it: first the element with its role and values, then the cleaning of the input, then the fill in CSS, then the unknown mode, and at last the parent that uploads.'],
    steps: [
      {
        title: 'choose the right element',
        body: [
          'Start by saying which tool you would pick, because the platform already has one. `<progress value="72" max="180">` is a progress bar that screen readers understand with no ARIA at all. Without the `value` attribute it is indeterminate. A `<label>` names it.',
          'So why build one by hand? The look. The native element is drawn differently by each browser, and styling its fill needs special selectors that differ between them. When the design asks for one exact look and an own animation, teams draw the bar with two `div`s. Then **you** must supply everything the element gave for free.',
          { table: { title: 'Which one do you need?', head: ['Thing', 'Use it for', 'Not for'], rows: [['`<progress>`', 'A task moving towards its end, known or unknown', 'A level such as disk space'], ['`role="progressbar"`', 'The same, when you need your own look', 'Anything `<progress>` already does well enough'], ['`<meter>`', 'A measure inside a range, such as a full disk or a battery', 'Loading or upload progress'], ['A spinner', 'A short wait in a small space, such as inside a button', 'A long task where a total is known']], note: 'A spinner is indeterminate progress drawn as a circle. It needs a name too.' } },
          'The ARIA Authoring Practices have no separate pattern for progress bars. Their page on the meter pattern says it plainly: a meter should not show progress, use the `progressbar` role for that. A progress bar is **not focusable** and has no keys.'
        ]
      },
      {
        title: 'write the role, the name and the values',
        body: [
          { figure: 'parts' },
          'On a custom bar, put `role="progressbar"` on the **track**. Give it a name with `aria-labelledby`, pointing at the visible text, or with `aria-label` if there is no visible text.',
          'Set `aria-valuemin={0}`, `aria-valuemax={100}` and `aria-valuenow`. The standard says that 0 and 100 are the defaults, so the first two are optional here, but writing them shows that you know them.',
          'When the amount is unknown, **leave `aria-valuenow` out**. Do not write 0. "0 per cent" means "nothing has happened", which is false. In React, passing `undefined` removes the attribute.',
          'When a percentage is not the most useful thing to hear, add `aria-valuetext`, here "72 of 180 MB". It replaces the number, so keep it short and true. Children of a progress bar are ignored by assistive technology, so text placed **inside** the track is not a reliable way to say anything. Put visible text next to it.'
        ]
      },
      {
        title: 'clean the numbers before you draw them',
        body: [
          { figure: 'clamp' },
          'A component receives what it receives. A server may report more bytes than the total, a subtraction may give -5, and before the total is known, `0 / 0` gives `NaN`, which means "not a number". Handle it in **one small function**.',
          'The function here returns a number from 0 to 100, or `null` for "unknown". Too large is clamped to 100 and negative to 0. `NaN`, `Infinity` and a maximum of 0 become unknown. Returning 0 for them would be a guess that looks like a fact.',
          'Round **down** with `Math.floor`. With `Math.round`, 99.6 would be shown as 100, and Marta would read "done" while files are still on their way.'
        ]
      },
      {
        title: 'move the fill without moving the page',
        body: [
          'The obvious fill is `width: 40%`. It works, and it is not a disaster. But `width` is a layout property: each new width, and each frame of a transition between two widths, makes the browser calculate layout again.',
          { figure: 'layout' },
          'Use a fill that is always full width, and scale it: `transform: scaleX(0.4)` with `transform-origin: left`. The origin is the point that stays still, so the bar grows from the left edge and not from the middle. The track has `overflow: hidden` and the rounded corners.',
          'Be exact about words here. **Layout work** and **layout shift** are different things. Layout shift means that something visible jumps to another place. Neither version of the fill caused one. Shifts come from the things around the bar: a bar that appears above content pushes it down, which Chrome counted as a shift in the same test. So reserve the space, or place the bar where nothing sits below it.',
          'Give the number its own line and `font-variant-numeric: tabular-nums`, which makes all digits equally wide.'
        ]
      },
      {
        title: 'draw the unknown amount, calmly',
        body: [
          'For the indeterminate mode, make the fill 40% wide and slide it across with a CSS animation that moves only `transform`. It starts fully left of the track and ends fully right of it. Such an animation can usually stay smooth while your code is busy.',
          'There is a trap when the mode changes. If the same `div` goes from "sliding" to "40%", the transition may start from a full-width fill and visibly shrink. Giving the fill a different `key` for each mode makes React create a new element, so nothing is carried over.',
          { h3: 'Three readers of the same bar' },
          { list: ['**Reduced motion.** Some people ask their system for less movement, and CSS sees it as `prefers-reduced-motion: reduce`. Stop the sliding. Here the block rests in the middle and slowly fades in and out, and the message next to it still says what is happening.', '**Forced colours.** In this high contrast mode the browser replaces your background colours. When it was emulated in Chrome, a custom fill and its track both became black, so the bar **disappeared**. The native `<progress>` stayed visible. The fix is `background: CanvasText` for the fill inside `@media (forced-colors: active)`, and a border on the track.', '**Right to left.** On an Arabic or Hebrew page the bar should fill from the right. `transform-origin: left` does not turn around by itself. Set it to `right` with the `:dir(rtl)` selector and mirror the slide too. Playing it backwards is not enough: the block now rests at the right edge, so it must travel from `100%` to `-250%`.'] },
          'A moving block that lasts more than five seconds next to other content touches the WCAG rule "Pause, Stop, Hide" (2.2.2). Its notes allow a loading animation as essential in some cases, for example while nothing else can be done. Marta can still use the page during the upload, so do not lean on that: keep the movement small and offer **Cancel** for a long task.'
        ]
      },
      {
        title: 'feed it with real progress, and stop at 99',
        body: [
          'Marta\'s bar must show bytes, not a timer. The tool for this is **XMLHttpRequest**: its `upload` object fires `progress` events with `loaded` and `total`, then `load` when the whole body has been sent. The request\'s own `load` event comes later, with the server\'s answer. Add the listeners **before** `send()`. Listening on `upload` also makes a cross-origin request need a CORS preflight.',
          { callout: { kind: 'version', paras: ['`fetch` has no upload progress event. Since December 2026 all main browsers can send a `ReadableStream` as the request body, but counting what you feed into the stream measures what was **read**, not what arrived. Chrome also rejects such a request over HTTP/1.1. For a progress bar, use XMLHttpRequest, and check this again in a year.'] } },
          { figure: 'time' },
          'Now the honest part. `loaded` counts bytes that the browser has handed to the network. It does not know what the server has received, checked or saved. In a test with a server that waited 1.5 seconds before it answered, the upload was "complete" about 1.4 seconds before the response arrived.',
          'So there are three rules. While sending, never show more than **99**. When all bytes are sent, switch to **unknown**. Show **100** only when the response says success. A status such as 500 is still a `load` event, so check `xhr.status` yourself.',
          { stepper: 'upload' }
        ]
      },
      {
        title: 'tell people once, then test it',
        body: [
          'A bar that changes is not an announcement. Some screen readers report changes of a progress bar on their own, depending on their settings, and others say nothing. For the moments that matter, use a small **status region**: an element with `role="status"` that is always on the page, and whose text changes only when the phase changes.',
          'That gives three sentences for one upload: started, waiting, done (or failed). Do **not** put the percentage into it. A live region that changes dozens of times talks over everything else that Marta wants to read.',
          'Focus stays where it is. Mark the Send button with `aria-disabled` while busy, because a focused button that gets `disabled` loses focus in Chrome.',
          'Then test the **promises**, not the pixels. Ask for the bar by role and name, read `aria-valuenow`, and drive a fake XMLHttpRequest by hand: 72 MB, then 180 MB, then the upload\'s end, then the answer. The test can stop between any two events.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to say while you type' },
      { ordered: ['"There are two modes. I pick by whether I have a total."', '"`<progress>` does this natively. I draw my own because of the design, so I add the role and values."', '"I clamp, I treat `NaN` as unknown, and I round down."', '"I animate `transform`, so no layout per frame."', '"Sent is not saved. I show 100 only after the response."'] }
    ],
    staffIntro: 'A staff-level answer goes beyond the component: several files at once, tasks that finish too fast or stop moving, leaving and cancelling, and where the number really comes from.',
    staffPoints: [
      { title: 'Weigh an overall bar by size', body: [
        'Suppose Marta sends the 180 MB of slides and also a 720 MB film of the same summer. The slides are done, and a quarter of the film, 180 MB, has gone. The honest overall value is 360 of 900 MB, which is **40%**.',
        'Averaging the two percentages gives (100 + 25) / 2 = 62.5%. The small file counts as much as the large one, so the bar races and then crawls. Add up the bytes, and divide once.'
      ] },
      { title: 'Think about time, short and long', body: [
        'A task that takes a tenth of a second makes a bar flash. Many teams show it only after a short delay, such as 300 ms.',
        { callout: { kind: 'staff', paras: ['A long task has the opposite problem. If no `progress` event arrives for a long while, the bar just stands there. Watch for that, say that the connection seems slow, and offer to cancel with `xhr.abort()`. Surviving a reload needs a resumable upload, which is a larger design.'] } }
      ] },
      { title: 'The number from the client is only the first half', body: [
        'Proxies and load balancers between Marta and the application may hold the whole body before they pass it on. Then the bar runs ahead of the real server by a lot, and the waiting phase grows.',
        'If the waiting is long, the server should return quickly with a job number and report its own progress, for example "12 of 36 previews made". The page asks for it, or the server pushes it. Then the second phase can become determinate too, with its **own** label, so that the bar does not jump from 99% back to 0 without explanation.'
      ] },
      { title: 'Make it one component for the whole product', body: [
        'Every team that builds its own bar forgets something else. One shared component with a required `label` prop, the input rules, the reduced motion and forced colour styles, and tests is cheap, and it removes a whole group of accessibility bugs.',
        'Keep it dumb: it draws a value, and the screen around it owns the phases.'
      ] }
    ],
    walks: [
      { label: 'ProgressBar.jsx: the whole component', lang: 'jsx', code: "// ProgressBar.jsx: one component for a known and an unknown amount of work\nimport { useId } from 'react';\n\n// Returns a number from 0 to 100, or null for \"we do not know\".\nexport function toPercent(value, max = 100) {\n  if (value === undefined || value === null) return null;\n  const v = Number(value);\n  const m = Number(max);\n  if (!Number.isFinite(v) || !Number.isFinite(m) || m <= 0) return null;\n  return Math.min(100, Math.max(0, (v / m) * 100));\n}\n\nexport function ProgressBar({ label, value, max = 100, valueText }) {\n  const labelId = useId();\n  const percent = toPercent(value, max);\n  const known = percent !== null;\n  const shown = known ? Math.floor(percent) : null; // round down\n\n  return (\n    <div className=\"progress\">\n      <span id={labelId}>{label}</span>\n      <div\n        role=\"progressbar\"\n        aria-labelledby={labelId}\n        aria-valuemin={0}\n        aria-valuemax={100}\n        aria-valuenow={known ? shown : undefined}\n        aria-valuetext={valueText}\n        className={known ? 'progress-track' : 'progress-track is-unknown'}\n      >\n        {/* The key gives each mode a new element, so no transition runs between them. */}\n        <div\n          key={known ? 'known' : 'unknown'}\n          className=\"progress-fill\"\n          style={known ? { transform: `scaleX(${percent / 100})` } : undefined}\n        />\n      </div>\n      <span className=\"progress-number\">{known ? `${shown}%` : ''}</span>\n    </div>\n  );\n}",
        notes: [
          '`toPercent` is the only place that knows the input rules. `null` means unknown, and every other result lies between 0 and 100.',
          '`useId` gives a unique id for the label, so that two bars on one page do not share a name.',
          'For an unknown amount, `aria-valuenow` gets `undefined`, and React leaves the attribute out. The fill gets no inline style, so the CSS animation controls it.',
          'The `key` creates a new fill when the mode changes. `Math.floor` is used for the attribute and the visible text, so the two always agree.'
        ] },
      { label: 'progress.css: scaleX, the sliding block and three special cases', lang: 'css', code: "/* progress.css */\n.progress-track {\n  height: 12px;\n  overflow: hidden;                 /* cuts off the moving block */\n  border: 1px solid #64748b;        /* the empty track stays visible */\n  border-radius: 6px;\n  background: #e2e8f0;\n}\n.progress-fill {\n  height: 100%;\n  background: #2563eb;\n  transform-origin: left;           /* scaleX grows from the start edge */\n  transition: transform 200ms linear;\n}\n.progress-number { display: block; min-height: 1.5em; font-variant-numeric: tabular-nums; }\n\n/* Unknown amount: a block of 40% slides across. 250% of 40% is the whole track. */\n.is-unknown .progress-fill { width: 40%; animation: progress-slide 1.2s linear infinite; }\n@keyframes progress-slide {\n  from { transform: translateX(var(--from, -100%)); }\n  to { transform: translateX(var(--to, 250%)); }\n}\n\n/* Right-to-left pages: mirror both modes. */\n.progress-fill:dir(rtl) { transform-origin: right; --from: 100%; --to: -250%; }\n\n@media (prefers-reduced-motion: reduce) {\n  .progress-fill { transition: none; }\n  .is-unknown .progress-fill { margin-inline: auto; animation: progress-pulse 2s ease-in-out infinite; }\n  @keyframes progress-pulse { 50% { opacity: 0.4; } }\n}\n\n/* Forced colours replace background colours, so name system colours. */\n@media (forced-colors: active) {\n  .progress-fill { background: CanvasText; }\n}",
        notes: [
          '`transform` is the only property that changes while the bar moves. `overflow: hidden` on the track hides the sliding block outside it.',
          'The block is 40% wide, so moving it by 250% of its own width carries it across the whole track.',
          'For reduced motion the block is centred with `margin-inline: auto` and only fades. The message beside the bar carries the meaning.',
          'These rules were checked in headless Chrome 159 with emulated reduced motion, forced colours and a right-to-left container. They were not checked in Firefox or Safari.'
        ] },
      { label: 'SlideUpload.jsx: the parent that knows the phases', lang: 'jsx', code: "// SlideUpload.jsx: 36 scanned slides, one request, honest progress\nimport { useState } from 'react';\nimport { ProgressBar } from './ProgressBar.jsx';\n\n// fetch has no upload progress events, XMLHttpRequest has them.\nfunction upload(url, body, { onSending, onSent }) {\n  return new Promise((resolve, reject) => {\n    const xhr = new XMLHttpRequest();\n    // Add the listeners before send().\n    xhr.upload.addEventListener('progress', e => {\n      if (e.lengthComputable) onSending(e.loaded, e.total);\n    });\n    xhr.upload.addEventListener('load', onSent); // the last byte has left\n    xhr.addEventListener('load', () => {         // the server has answered\n      if (xhr.status >= 200 && xhr.status < 300) resolve();\n      else reject(new Error(`HTTP ${xhr.status}`));\n    });\n    xhr.addEventListener('error', () => reject(new Error('network')));\n    xhr.addEventListener('abort', () => reject(new Error('aborted')));\n    xhr.open('POST', url);\n    xhr.send(body);\n  });\n}\n\nconst MESSAGES = {\n  idle: '',\n  sending: 'Uploading 36 slides.',\n  waiting: 'All sent. Waiting for the album to answer.',\n  done: 'Done. 36 slides are in the album.',\n  failed: 'Upload failed. The slides are still on this computer.'\n};\nconst mb = bytes => Math.floor(bytes / 1_000_000);\n\nexport function SlideUpload({ body }) {\n  const [phase, setPhase] = useState('idle');\n  const [bytes, setBytes] = useState(null); // { sent, total }\n  const busy = phase === 'sending' || phase === 'waiting';\n\n  async function start() {\n    if (busy) return;\n    setPhase('sending');\n    setBytes(null);\n    try {\n      await upload('/albums/summer-1974/slides', body, {\n        onSending: (sent, total) => setBytes({ sent, total }),\n        onSent: () => setPhase('waiting')\n      });\n      setPhase('done');\n    } catch {\n      setPhase('failed');\n    }\n  }\n\n  let value;    // undefined means unknown\n  let valueText;\n  if (phase === 'done') value = 100;\n  if (phase === 'sending' && bytes) {\n    value = Math.min(99, (bytes.sent / bytes.total) * 100); // never 100 yet\n    valueText = `${mb(bytes.sent)} of ${mb(bytes.total)} MB`;\n  }\n\n  return (\n    <section>\n      <button type=\"button\" aria-disabled={busy} onClick={start}>Send 36 slides</button>\n      {(busy || phase === 'done') && (\n        <ProgressBar label=\"Upload of the slides\" value={value} valueText={valueText} />\n      )}\n      <p role=\"status\">{MESSAGES[phase]}</p>\n    </section>\n  );\n}",
        notes: [
          '`upload` wraps XMLHttpRequest in a promise. It reports sending and the end of sending, and it resolves only for a 2xx status, which means success.',
          'The component keeps one `phase`, and the two numbers. The bar\'s value is **calculated** from them during rendering and is not stored a second time.',
          '`Math.min(99, …)` is the line that keeps the promise. In the phases `waiting` and at the start of `sending`, `value` stays `undefined`.',
          'The `<p role="status">` is rendered in every phase, also when it is empty. The `body` would be a `FormData` with the 36 files.'
        ] },
      { label: 'NativeBar.jsx: the variant with <progress>', lang: 'jsx', code: "// NativeBar.jsx: the same rules, drawn by the browser\nimport { useId } from 'react';\nimport { toPercent } from './ProgressBar.jsx';\n\nexport function NativeBar({ label, value, max = 100 }) {\n  const id = useId();\n  const percent = toPercent(value, max);\n  return (\n    <div>\n      <label htmlFor={id}>{label}</label>\n      {/* No value attribute means: the amount is unknown. */}\n      <progress id={id} max={100}\n        value={percent === null ? undefined : Math.floor(percent)} />\n    </div>\n  );\n}",
        notes: [
          'The same input rules, and no ARIA at all. The `<label>` names the element.',
          'React removes the `value` attribute when you pass `undefined`, and the element becomes indeterminate. This was checked with React 19.3.1.',
          'Do not rely on the element to clean up for you. In Chrome, setting `progress.value = NaN` from JavaScript throws a `TypeError`, and the attribute `value="NaN"` is read as 0.',
          'Offer this variant when the browser\'s own look is acceptable.'
        ] },
      { label: 'SlideUpload.test.jsx: 100% only after the answer', lang: 'jsx', code: "// SlideUpload.test.jsx: npx vitest run --environment jsdom\nimport { StrictMode } from 'react';\nimport { render, screen, cleanup, fireEvent, act } from '@testing-library/react';\nimport { afterEach, beforeEach, expect, test, vi } from 'vitest';\nimport { ProgressBar, toPercent } from './ProgressBar.jsx';\nimport { SlideUpload } from './SlideUpload.jsx';\n\n// A stand-in for XMLHttpRequest: the test decides what happens and when.\nlet xhr;\nclass FakeXhr extends EventTarget {\n  upload = new EventTarget();\n  open() {}\n  send() { xhr = this; }\n}\nbeforeEach(() => vi.stubGlobal('XMLHttpRequest', FakeXhr));\nafterEach(() => { cleanup(); vi.unstubAllGlobals(); });\n\nconst bar = () => screen.getByRole('progressbar', { name: 'Upload of the slides' });\nconst now = () => bar().getAttribute('aria-valuenow');\nconst status = () => screen.getByRole('status').textContent;\nconst fire = (target, type, extra) =>\n  act(async () => { target.dispatchEvent(Object.assign(new Event(type), extra)); });\nconst sending = (loaded) =>\n  fire(xhr.upload, 'progress', { lengthComputable: true, loaded, total: 180e6 });\n\ntest('bad values are clamped or count as unknown', () => {\n  expect(toPercent(72, 180)).toBe(40);\n  expect(toPercent(130)).toBe(100);\n  expect(toPercent(-5)).toBe(0);\n  expect(toPercent(NaN)).toBe(null);\n  expect(toPercent(0, 0)).toBe(null);\n  expect(toPercent(undefined)).toBe(null);\n});\n\ntest('an unknown amount has no aria-valuenow', () => {\n  render(<ProgressBar label=\"Upload of the slides\" />);\n  expect(bar().hasAttribute('aria-valuenow')).toBe(false);\n});\n\ntest('100% appears only after the server has answered', async () => {\n  render(<StrictMode><SlideUpload body=\"slides\" /></StrictMode>);\n  fireEvent.click(screen.getByRole('button'));\n  expect(now()).toBe(null);\n\n  await sending(72e6);\n  expect(now()).toBe('40');\n  expect(bar().getAttribute('aria-valuetext')).toBe('72 of 180 MB');\n  expect(status()).toBe('Uploading 36 slides.'); // no number in the message\n\n  await sending(180e6);\n  expect(now()).toBe('99');\n\n  await fire(xhr.upload, 'load');\n  expect(now()).toBe(null);\n  expect(status()).toBe('All sent. Waiting for the album to answer.');\n\n  xhr.status = 201;\n  await fire(xhr, 'load');\n  expect(now()).toBe('100');\n  expect(status()).toBe('Done. 36 slides are in the album.');\n});\n\ntest('a server error is not success', async () => {\n  render(<SlideUpload body=\"slides\" />);\n  fireEvent.click(screen.getByRole('button'));\n  await sending(180e6);\n  xhr.status = 500;\n  await fire(xhr, 'load');\n  expect(screen.queryByRole('progressbar')).toBe(null);\n  expect(status()).toContain('Upload failed');\n});",
        notes: [
          '`FakeXhr` has just enough of the real object. The test decides when each event happens.',
          '`getByRole` with a `name` fails if the role or the label is missing, so the accessibility is tested without extra work.',
          'The long test runs inside `StrictMode`. It passed with Vitest 5.1.2, jsdom and React 19.3.1, four tests out of four.',
          'jsdom draws nothing. The animation, the colours and the direction need a real browser.'
        ] }
    ],
    demos: [
      {
        title: 'Send the slides',
        intro: 'This is the working component in plain JavaScript, with the same roles, names and phases. The upload is simulated and takes about 3 seconds instead of 96. Watch the line under the bar.',
        markup: '<div class="demo-controls"><button type="button" class="pg-send">Send 36 slides</button><label>The album answers with <select class="pg-end"><option value="201">201, saved</option><option value="500">500, server error</option></select></label></div><div class="demo-stage"><div class="pg-box"></div><p class="pg-attr"></p></div><p class="demo-readout pg-read" role="status"></p>',
        css: '.pg-track{height:12px;overflow:hidden;border:1px solid #94a3b8;border-radius:6px;background:#334155}.pg-fill{height:100%;background:#60a5fa;transform-origin:left;transition:transform 200ms linear}.pg-unknown .pg-fill{width:40%;animation:pg-slide 1.2s linear infinite}@keyframes pg-slide{from{transform:translateX(-100%)}to{transform:translateX(250%)}}.pg-num{display:block;min-height:1.5em;font-variant-numeric:tabular-nums}.pg-attr{font-family:ui-monospace,monospace;font-size:.85rem;margin:8px 0 0}.pg-send[aria-disabled="true"]{opacity:.5}:root[data-theme="light"] .pg-track{background:#e2e8f0}:root[data-theme="light"] .pg-fill{background:#2563eb}@media (prefers-reduced-motion:reduce){.pg-fill{transition:none}.pg-unknown .pg-fill{animation:none;margin-inline:auto}}@media (forced-colors:active){.pg-fill{background:CanvasText}}',
        js(root, G) {
          const $ = s => root.querySelector(s); let busy = false, track, fill, num;
          const id = 'pg-name-' + Math.floor(Math.random() * 1e9);
          function build() {
            fill = G.el('div', { class: 'pg-fill' });
            track = G.el('div', { class: 'pg-track', role: 'progressbar', 'aria-labelledby': id, 'aria-valuemin': '0', 'aria-valuemax': '100' }, fill);
            num = G.el('span', { class: 'pg-num' });
            G.put($('.pg-box'), G.el('span', { id }, 'Upload of the slides'), track, num);
          }
          function draw(mb) {
            const known = mb !== null, p = known ? Math.floor(mb) : null;
            const next = G.el('div', { class: 'pg-fill' });
            if (track.classList.contains('pg-unknown') === known) { track.replaceChild(next, fill); fill = next; }
            track.classList.toggle('pg-unknown', !known);
            if (known) { track.setAttribute('aria-valuenow', p); fill.style.transform = 'scaleX(' + p / 100 + ')'; } else { track.removeAttribute('aria-valuenow'); track.removeAttribute('aria-valuetext'); }
            G.put(num, known ? p + '%' : '');
            attr();
          }
          function attr() {
            const now = track.getAttribute('aria-valuenow'), text = track.getAttribute('aria-valuetext');
            G.put($('.pg-attr'), now === null ? 'no aria-valuenow' : 'aria-valuenow="' + now + '"' + (text ? '  aria-valuetext="' + text + '"' : ''));
          }
          const say = t => G.put($('.pg-read'), t);
          function send() {
            if (busy) return;
            busy = true; $('.pg-send').setAttribute('aria-disabled', 'true'); build(); draw(null); say('Uploading 36 slides.');
            let sent = 0;
            const tick = setInterval(() => {
              sent += 12;
              track.setAttribute('aria-valuetext', sent + ' of 180 MB');
              draw(Math.min(99, sent / 180 * 100));
              if (sent < 180) return;
              clearInterval(tick);
              setTimeout(() => {
                draw(null); say('All sent. Waiting for the album to answer.');
                setTimeout(() => {
                  busy = false; $('.pg-send').setAttribute('aria-disabled', 'false');
                  if ($('.pg-end').value === '201') { draw(100); say('Done. 36 slides are in the album.'); }
                  else { G.clear($('.pg-box')); G.put($('.pg-attr'), 'no progress bar'); say('Upload failed. The slides are still on this computer.'); }
                }, 1500);
              }, 400);
            }, 150);
          }
          $('.pg-send').addEventListener('click', send);
          G.put($('.pg-attr'), 'no progress bar');
        },
        read: 'The number stops at 99% when all 180 MB are sent. Then it vanishes while the album is silent, and 100% appears only with the answer 201. The message at the bottom changes three times, not fifteen. Reach the button with Tab and press Enter or Space: focus stays on it while it is busy.'
      },
      {
        title: 'Feed it strange numbers',
        intro: 'Type any value and any maximum. The result uses the same rules as `toPercent`. Try 200 of 180, -5, an empty box and a maximum of 0.',
        markup: '<div class="demo-controls"><label>value <input type="text" class="pn-value" value="72" inputmode="decimal"></label><label>max <input type="text" class="pn-max" value="180" inputmode="decimal"></label></div><div class="demo-stage"><p>Native element: <progress class="pn-bar" max="100" aria-label="Result of your numbers"></progress></p></div><p class="demo-readout pn-read" aria-live="polite"></p>',
        css: '.pn-value,.pn-max{width:8em}.pn-bar{width:min(100%,320px);vertical-align:middle}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function update() {
            const vt = $('.pn-value').value.trim(), mt = $('.pn-max').value.trim();
            const v = vt === '' ? NaN : Number(vt), m = mt === '' ? NaN : Number(mt);
            let p = null;
            if (Number.isFinite(v) && Number.isFinite(m) && m > 0) p = Math.min(100, Math.max(0, v / m * 100));
            const bar = $('.pn-bar');
            if (p === null) bar.removeAttribute('value'); else bar.setAttribute('value', Math.floor(p));
            G.put($('.pn-read'), p === null ? 'Unknown: the bar is indeterminate.' : 'Shown as ' + Math.floor(p) + '%.' + (v > m ? ' Clamped: the value was above the maximum.' : v < 0 ? ' Clamped: the value was below zero.' : ''));
          }
          $('.pn-value').addEventListener('input', update); $('.pn-max').addEventListener('input', update); update();
        },
        read: 'An empty box counts as unknown here, like `undefined` in the React code. The bar above is a real `<progress>`, so it looks the way your browser draws it.'
      }
    ],
    mistakes: [
      { wrong: 'While the amount is unknown, I set `aria-valuenow` to 0.', right: 'Leave the attribute out. Zero claims that nothing has happened.' },
      { wrong: 'When `loaded` equals `total`, the upload is finished.', right: 'The bytes are sent, not confirmed. Hold at 99, then show an indeterminate bar until the response.' },
      { wrong: 'The bar animates `width`. It is only one element, so it costs nothing.', right: 'Each frame of the transition needs layout. `scaleX` avoids that. Say it calmly: it is a small saving, not a crisis.' },
      { wrong: 'The track and fill are coloured `div`s, so everybody can see them.', right: 'In forced colours mode both may get the same colour. Name a system colour for the fill and test it.' },
      { wrong: 'I announce every new percentage in a live region, so blind users stay informed.', right: 'That is constant talking. Announce start, waiting and the end. The value is on the bar for whoever asks.' },
      { wrong: 'For several files I average their percentages.', right: 'Add up sent bytes and total bytes, then divide once.' },
      { wrong: 'My server is slow to answer, so I let a timer move the bar up to 95%.', right: 'That invents progress. Show the unknown mode and say what is being done.' }
    ],
    say: [
      'A progress bar has two modes, and the data decides. If I have a total, it is determinate. If not, it is indeterminate, and then I leave out `aria-valuenow`.',
      'The native `progress` element does both. If the design needs its own look, I draw a track with `role="progressbar"`, a name, min, max and now, and a fill inside. I clamp the input, treat `NaN` as unknown and round down.',
      'I move the fill with `scaleX`, so there is no layout work per frame. I stop the sliding for reduced motion, and I check forced colours and right-to-left pages.',
      'For an upload I use XMLHttpRequest for its upload progress events. Sent is not the same as saved, so I hold at 99, switch to indeterminate, and show 100 only after a successful response. A status region announces the few changes that matter, and I test with a fake request.'
    ],
    follow: [
      ['Why not use `fetch` for the upload?', '`fetch` gives no upload progress events. You can stream the body and count what you feed in, but that measures reading, and Chrome needs HTTP/2 or newer for it. XMLHttpRequest reports the bytes it has sent. It is still the direct tool, and I would wrap it in a promise.'],
      ['How would you show progress for several files?', 'One bar for each file, named with the file name, and one overall bar weighted by bytes. I would not announce each file, only the start, the failures and the end. With hundreds of files I would show one bar and a count.'],
      ['When is a spinner the better choice?', 'For a short wait with no total in a small space, such as inside a button. It still needs a name, and it should stop for reduced motion. For anything with a total, a bar says more.'],
      ['Should focus move to the bar when it appears?', 'No. The bar cannot be operated, and moving focus takes the user away from what they were doing. The status message tells them that something has started. If the whole page is blocked by the upload, that is a dialog, with its own focus rules.'],
      ['Is a progress bar a WCAG requirement?', 'WCAG does not ask for a bar. It asks, in 4.1.3, that status messages about the success or progress of a process can be noticed by assistive technology without moving focus. It also asks for names and roles. A bar with a status region is one good way to meet this.']
    ],
    quiz: [
      ['The total is not known yet, and the code computes `0 / 0`. What should the bar show?', 'The indeterminate mode. `0 / 0` is `NaN`, and `toPercent(0, 0)` returns `null`. Showing 0% would be a guess.'],
      ['`loaded` is 180 MB of 180 MB. What does Marta see?', '99%, then the indeterminate bar once the upload has ended. 100% comes only with a successful response.'],
      ['A bar shows `aria-valuenow="40"` and `aria-valuetext="72 of 180 MB"`. Which is likely to be read?', 'The value text. It replaces the plain number for assistive technology, though the exact words differ between screen readers.'],
      ['Why is the fill scaled and not resized?', 'Changing the width needs layout in every frame of a transition. A `transform` does not, and in the Chrome test there were 62 layout passes against 0.'],
      ['The bar looks fine, but in forced colours it is gone. Why?', 'The browser replaced the background colours of track and fill with the same system colour. Set `background: CanvasText` on the fill in a `forced-colors` media query.'],
      ['Slides: 180 MB, all sent. Film: 720 MB, a quarter sent. What does the overall bar show?', '40%, because 180 + 180 = 360 of 900 MB. The average of 100% and 25% would wrongly give 62.5%.'],
      ['The server answers 500. The XMLHttpRequest fires `load`. Is the upload successful?', 'No. `load` only means that a response arrived. Check the status, and treat everything outside 200 to 299 as failure here.']
    ],
    takeaways: [
      'Use the determinate mode only when there is a real total, and the indeterminate mode otherwise.',
      '`<progress>` is the first choice; a custom bar needs `role="progressbar"`, a name and the values.',
      'Leave `aria-valuenow` out when the amount is unknown.',
      'Clamp, treat `NaN` and a zero maximum as unknown, and round down.',
      'Animate `transform: scaleX`, not `width`.',
      'Check reduced motion, forced colours and right-to-left.',
      'Sent is not saved: show 100% only after the server has confirmed.',
      'Announce the phases, not the percentages.'
    ],
    related: ['file-uploader', 'toast-notification-system', 'state', 'performance-basics', 'page-load'],
    staff: [
      'Weigh overall progress by bytes, never by averaging percentages.',
      'Plan for stalls, cancel and failure, not only for the happy path.',
      'Let a long server job report its own progress, with its own label.',
      'Ship one shared bar with a required label and tested styles.'
    ],
    sources: [
      ['MDN: the progress element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/progress'],
      ['HTML Standard: the progress element', 'https://html.spec.whatwg.org/multipage/form-elements.html#the-progress-element'],
      ['WAI-ARIA 1.2: progressbar role', 'https://www.w3.org/TR/wai-aria-1.2/#progressbar'],
      ['ARIA Authoring Practices: meter pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/meter/'],
      ['WCAG 2.2: Understanding Status Messages', 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html'],
      ['WCAG 2.2: Understanding Pause, Stop, Hide', 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html'],
      ['MDN: XMLHttpRequestUpload', 'https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequestUpload'],
      ['Chrome for Developers: streaming requests with fetch', 'https://developer.chrome.com/docs/capabilities/web-apis/fetch-streaming-requests'],
      ['MDN: the media query for forced colour mode', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors'],
      ['MDN: prefers-reduced-motion', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion']
    ],
    portal: {
      good: [
        'Two modes: determinate with `aria-valuenow`, indeterminate without it. Prefer `<progress>`; a custom bar needs `role="progressbar"` and a name. Clamp, and animate `scaleX`.',
        'For uploads use XMLHttpRequest upload events, hold at 99% until the server answers, and announce phases in a status region.'
      ],
      code: { lang: 'jsx', tags: ['react', 'accessibility', 'machine coding'], src: "<div role=\"progressbar\" aria-labelledby={id} aria-valuemin={0} aria-valuemax={100}\n  aria-valuenow={known ? Math.floor(percent) : undefined}>\n  <div className=\"fill\" style={known ? { transform: `scaleX(${percent / 100})` } : undefined} />\n</div>" }
    }
  });
})();
