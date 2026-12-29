(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('progress-bar', {
    schema: 3,
    id: 'progress-bar',
    track: 'machine',
    order: 4,
    level: 'Easy',
    title: 'Progress Bar (determinate and indeterminate)',
    concepts: ['react', 'accessibility', 'css', 'animation', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '20 min', needs: ['Shows a value from 0 to 100', 'A second mode for unknown length', 'Correct progressbar role and values', 'Smooth without moving the layout'], hints: ['Clamp the value to 0 to 100 before you render it.', 'For an unknown progress, leave out `aria-valuenow` and run an animation.', 'Animate `transform: scaleX()` instead of `width`, so that the browser does not calculate the layout again.'] },
    goal: 'After this guide you can build a progress bar that is right in both cases: when you know how much is left, and when you do not.',
    ask: ['Build a progress bar that shows a value from **0 to 100**, and has a second mode for an **unknown** amount.', 'What does a **screen reader** get in each mode?', 'How do you animate it **without moving the layout**?', 'How do you show the **real progress of an upload**?'],
    plain: 'Something takes a while. How do I show the user how far it is?',
    start: {
      know: 'You know props in React and a little CSS.',
      need: 'The bar itself is two boxes. The interesting questions are: what is a wrong number, what happens if I do not know the progress, and is it still smooth?'
    },
    words: [
      ['Determinate', 'You know the progress, for example 40%.'], ['Indeterminate', 'You only know that something is happening.'], ['Track', 'The empty background of the bar.'], ['Fill', 'The coloured part.'], ['role="progressbar"', 'Tells a screen reader what this is.'], ['Clamp', 'Push a number into the range from 0 to 100.'], ['scaleX', 'Makes something narrower without changing the layout.'],
      ['aria-valuetext', 'A text that a screen reader says in place of the number.'],
      ['Stream', 'Data that arrives in pieces, so that you can use each piece at once.']
    ],
    big: [
      'A progress bar is a box in a box. The inner one gets wider:',
      { figure: 'bar' },
      { table: { title: 'Two modes', head: ['', 'Known', 'Unknown'], rows: [['Example', 'Upload of a file', 'The server is calculating'], ['Prop', '`value={40}`', '`value` is missing'], ['It looks like', 'A part is filled', 'Something moves to and fro'], ['`aria-valuenow`', '`40`', '**left out**']] } }
    ],
    lesson: [
      {
        title: 'The browser already has one',
        body: [
          'Say this first in the interview:',
          { lines: { lang: 'html', rows: [
            ['<label for="p">Upload</label>', 'The name.'],
            ['<progress id="p" value="40" max="100"></progress>', 'Known: 40 of 100.'],
            ['<progress id="q"></progress>', 'Without `value`: unknown. The browser animates it by itself.']
          ] } },
          { word: ['Determinate', 'With `value`.'] },
          { word: ['Indeterminate', 'Without `value`.'] },
          { play: { id: 'native', title: 'Try it', height: 110, task: 'Change the value. Then delete `value="40"` altogether.', html: "<label for=\"p\">Upload</label><br>\n<progress id=\"p\" value=\"40\" max=\"100\"></progress>" } },
          'Role, value and name for the screen reader are included. The only disadvantage: it looks different in each browser and is hard to style. If the design asks for something of its own, you build it yourself.',
          { think: { q: 'What is the difference between `<progress>` and `<meter>`?', a: '`<progress>` shows how far a task is. `<meter>` shows a state, for example how full a disk is.' } }
        ]
      },
      {
        title: 'Your own bar',
        body: [
          { word: ['Track', 'The outer box.'] },
          { word: ['Fill', 'The inner one.'] },
          { word: ['role="progressbar"', 'Two boxes mean nothing to a screen reader. The role and the numbers do.'] },
          { lines: { lang: 'jsx', rows: [
            ['<div', 'The track.'],
            ['  role="progressbar"', '"This is a progress bar."'],
            ['  aria-label="Upload"', 'Its name.'],
            ['  aria-valuemin={0} aria-valuemax={100}', 'The range.'],
            ['  aria-valuenow={value}', 'The current value.'],
            ['>', 'The opening tag ends here. The fill stands inside.'],
            ['  <div className="fill" style={{ width: value + \'%\' }} />', 'The coloured part.'],
            ['</div>', 'The end.']
          ] } },
          { think: { q: 'Why is there no text such as "40%" in the code yet?', a: 'A screen reader makes "40 percent" out of the numbers itself. For the eye you can write the number next to the bar.' } }
        ]
      },
      {
        title: 'When a percentage says too little',
        body: [
          'From `aria-valuenow="40"` a screen reader makes "40 percent". Often this is right. But sometimes the number alone says nothing:',
          { word: ['aria-valuetext', 'A text for the value. If it is there, the screen reader says it **in place of** the percentage.'] },
          { table: { title: 'Which text?', head: ['Situation', 'Without the text', 'With `aria-valuetext`'], rows: [
            ['step 3 of 5 in a form', '"60 percent"', '"Step 3 of 5: address"'],
            ['files', '"25 percent"', '"3 of 12 files"'],
            ['a rating of the disk', '"92 percent"', '"92 percent, nearly full"']
          ] } },
          { lines: { title: 'with a text', lang: 'jsx', rows: [
            ['<div', 'The track, as before.'],
            ['  role="progressbar" aria-label="Upload"', 'Role and name stay.'],
            ['  aria-valuemin={0} aria-valuemax={12}', 'The limits in the real unit: 12 files.'],
            ['  aria-valuenow={3}', 'The number is still needed. Programs calculate with it.'],
            ['  aria-valuetext="3 of 12 files"', 'This is what is read out.'],
            ['>', 'The opening tag ends. The fill follows inside.']
          ] } },
          'Two rules: never give the text without the number, and keep it short. It is read out completely each time somebody comes to the bar.',
          'If a plain "40 percent" says everything, leave the text out. More words are not better.',
          { think: { q: 'The bar shows 3 of 12 files. A colleague writes `aria-valuetext="3"`. What does a blind user hear?', a: 'Only "3". That is less than before. The text must be complete: "3 of 12 files".' } }
        ]
      },
      {
        title: 'Wrong numbers',
        body: [
          'What does the component do with 120, with -5 or with `NaN`? In the interview somebody will ask.',
          { word: ['Clamp', 'Everything below 0 becomes 0, everything above 100 becomes 100.'] },
          { play: { id: 'clean', title: 'Try it', task: 'Guess the five results. `null` stands for "unknown" here.', js: "function clean(value, max = 100) {\n  if (!Number.isFinite(value) || !(max > 0)) return null;\n  return Math.min(100, Math.max(0, (value / max) * 100));\n}\n\nconsole.log(clean(40));\nconsole.log(clean(120));\nconsole.log(clean(-5));\nconsole.log(clean(NaN));\nconsole.log(clean(3, 12));" } },
          'With `max` you can also pass other units: 3 of 12 files gives 25%.',
          { think: { q: 'Why does `clean(0, 0)` have to be handled? This would be "0 of 0 files".', a: '`0 / 0` gives `NaN`. Without the check, `NaN%` would be in the CSS. So we say "unknown".' } }
        ]
      },
      {
        title: 'Smooth, without moving the layout',
        body: [
          'If you change `width`, the browser must calculate the layout again at every step. With `transform` it only moves a finished picture.',
          { word: ['scaleX', '0.4 means: 40% of the full width.'] },
          { lines: { lang: 'css', rows: [
            ['.track { height: 8px; border-radius: 4px; overflow: hidden; background: #ddd; }', '`overflow: hidden` cuts off the corners of the fill.'],
            ['.fill { height: 100%; background: green;', 'Always as wide as the track.'],
            ['  transform-origin: left;', 'Shrink towards the left edge, not towards the middle.'],
            ['  transition: transform 0.3s; }', 'The way from 40 to 60 takes 0.3 seconds.']
          ] } },
          'In React: `style={{ transform: `scaleX(${percent / 100})` }}`.',
          { think: { q: 'What happens without `transform-origin: left`?', a: 'The fill shrinks towards the middle. At 40%, there would be an empty space on the left and on the right.' } }
        ]
      },
      {
        title: 'What the browser does for one step',
        body: [
          'Why is `transform` cheaper than `width`? The browser makes a picture in several stages:',
          { table: { title: 'The stages of a picture', head: ['Stage', 'What it does', '`width` changes', '`transform` changes'], rows: [
            ['style', 'which CSS rules apply?', 'yes', 'yes'],
            ['layout', 'where is everything, and how large?', '**yes, again**', 'no'],
            ['paint', 'colour the pixels', '**yes, again**', 'no'],
            ['composite', 'put finished layers together', 'yes', 'yes']
          ] } },
          'With `width`, all four stages run for each picture, 60 times per second. With `transform`, the bar is already painted. The graphics chip only stretches it. The rest of the page is not touched.',
          'And a second advantage: the chip does this even while your JavaScript is busy. An animation of `width` would stop then.',
          'There is one small price: `scaleX` stretches **everything**, also round corners. A corner of 4 px becomes flat at 10 %. So give the round corners to the track, with `overflow: hidden`, and not to the fill. That is why the CSS above looks like this.',
          { think: { q: 'Would you see the difference for one bar on a page?', a: 'Hardly. On a fast laptop both look smooth. On a cheap phone, with twenty uploads at once, you see it. And it costs nothing to do it right from the start.' } }
        ]
      },
      {
        title: 'When you do not know the progress',
        body: [
          'Never invent a number. If you do not know anything, say so:',
          { ordered: ['Leave out `aria-valuenow` completely. Then the screen reader says "busy" or only the name.', 'Show an animation in place of the fill.', 'If possible, write what is happening: "Processing the pictures…"'] },
          { lines: { title: 'An animation that runs to and fro', lang: 'css', rows: [
            ['.unknown .fill { animation: move 1.2s infinite alternate; }', 'Endless, there and back.'],
            ['@keyframes move {', 'What happens in it:'],
            ['  from { transform: translateX(0) scaleX(0.3); }', 'A small piece on the left.'],
            ['  to { transform: translateX(70%) scaleX(0.3); }', 'The same piece on the right.'],
            ['}', 'The end.']
          ] } },
          'For people who have switched on "reduce motion", let it stand still or blink slowly.',
          { demo: 0 },
          { think: { q: 'Many programs jump to 90% and then wait. Is this a good idea?', a: 'It is a lie, and users notice it. Better: first the real upload in percent, and after that the unknown mode with the text "Processing…".' } }
        ]
      },
      {
        title: 'Where the real number comes from',
        body: [
          'For an **upload**, `fetch` does not report progress. The older `XMLHttpRequest` does:',
          { lines: { lang: 'js', rows: [
            ['const xhr = new XMLHttpRequest();', 'The old way of sending requests.'],
            ["xhr.upload.addEventListener('progress', e => {", 'Is called several times during the upload.'],
            ['  if (e.lengthComputable) {', 'Is the total size known?'],
            ['    setPercent(e.loaded / e.total * 100);', 'Already sent, divided by everything.'],
            ['  }', 'The end of the check. Without a known size we do not change the number.'],
            ['});', 'The end.'],
            ["xhr.addEventListener('load', () => setDone(true));", 'Only now has the server answered.']
          ] } },
          { figure: 'phases' },
          '100% sent does not mean finished. The server still has to store the file. So show 99%, or change to "Processing…", until the answer is there.',
          { think: { q: 'How do you show the progress of a **download** with `fetch`?', a: 'Read the answer in pieces with `res.body.getReader()`, add up the sizes, and divide by the header `Content-Length`. If it is missing, use the unknown mode.' } },
          'For a **download**, the way is different. `fetch` gives you the answer as a stream:',
          { word: ['Stream', 'Data that arrives in pieces. You do not have to wait for the whole file.'] },
          { lines: { title: 'download with a number', lang: 'js', rows: [
            ["const response = await fetch('/report.pdf');", 'The head of the answer is here. The file itself is still coming.'],
            ["const total = Number(response.headers.get('content-length'));", 'The whole size in bytes, if the server says it. Otherwise 0.'],
            ['let loaded = 0;', 'How much has arrived.'],
            ['const parts = [];', 'The pieces.'],
            ['for await (const piece of response.body) {', 'Waits for the next piece again and again, until the end.'],
            ['  parts.push(piece); loaded += piece.length;', 'Keep it, and count its bytes.'],
            ['  show(total ? loaded / total * 100 : null);', 'Without a size: `null`, so the bar without a number.'],
            ['}', 'The file is complete.'],
            ['const file = new Blob(parts);', 'Put the pieces together again.']
          ] } },
          'Beware: if the server compresses the answer, `content-length` is the compressed size, but the pieces are unpacked. The number would run past 100 %. That is another reason for the `clamp`.',
          'Not every browser knows `for await` on a body yet. The form that works everywhere is `const reader = response.body.getReader()` and then `await reader.read()` in a loop.'
        ]
      }
    ],
    deeper: [
      { title: 'Telling people when it is finished', body: [
        'A screen reader does not read each new percentage aloud, and that is good. But tell it the important moments with `role="status"`: "Upload finished". Not every number.'
      ] },
      { title: 'When to show nothing at all', body: [
        'If something takes less than half a second, a bar only flickers. Show it only after a short delay.'
      ] },
      { title: 'Several files', body: [
        'Add up the bytes and not the percentages. One large file at 10% and one small one at 100% are not 55% together.'
      ] },
      { title: 'Right to left', body: [
        'In Arabic the bar should fill from the right. Set `transform-origin: right` there, for example with `:dir(rtl)`.'
      ] }
    ],
    walk: [
      'The finished component with its CSS:',
      { code: { label: 'Progress.jsx', lang: 'jsx', src: "function Progress({ value, max = 100, label }) {\n  const known = Number.isFinite(value) && max > 0;\n  const percent = known ? Math.min(100, Math.max(0, (value / max) * 100)) : null;\n\n  return (\n    <div\n      className={known ? 'track' : 'track unknown'}\n      role=\"progressbar\"\n      aria-label={label}\n      aria-valuemin={0}\n      aria-valuemax={100}\n      aria-valuenow={known ? Math.floor(percent) : undefined}\n    >\n      <div\n        className=\"fill\"\n        style={known ? { transform: `scaleX(${percent / 100})` } : undefined}\n      />\n    </div>\n  );\n}", notes: [
        '**`known`** decides between the two modes.',
        '**`undefined`** makes React leave the attribute out. That is exactly what we need for "unknown".',
        '**`Math.floor`** and not `Math.round`: so "100" appears only when it really is 100.'
      ] } },
      { code: { label: 'progress.css', lang: 'css', src: ".track { height: 8px; border-radius: 4px; overflow: hidden; background: #ddd; }\n.fill  { height: 100%; background: green; transform-origin: left; transition: transform 0.3s; }\n\n.unknown .fill { animation: move 1.2s infinite alternate ease-in-out; }\n@keyframes move {\n  from { transform: translateX(0) scaleX(0.3); }\n  to   { transform: translateX(70%) scaleX(0.3); }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .fill { transition: none; }\n  .unknown .fill { animation: none; transform: none; opacity: 0.5; }\n}" } },
      { play: { id: 'own', title: 'Write it yourself', run: true, height: 140, task: 'Complete `show(value)`: move the fill with `scaleX`, set `aria-valuenow`, and handle 120 and -5.', html: "<style>\n  .track { height: 16px; border-radius: 8px; overflow: hidden; background: #ddd; }\n  .fill { height: 100%; background: green; transform-origin: left; transform: scaleX(0); transition: transform 0.3s; }\n</style>\n\n<div class=\"track\" role=\"progressbar\" aria-label=\"Upload\" aria-valuemin=\"0\" aria-valuemax=\"100\" aria-valuenow=\"0\"><div class=\"fill\"></div></div>\n<p>\n  <button data-v=\"40\">40</button> <button data-v=\"80\">80</button>\n  <button data-v=\"120\">120</button> <button data-v=\"-5\">-5</button>\n</p>\n\n<script>\nconst track = document.querySelector('.track');\nconst fill = document.querySelector('.fill');\n\nfunction show(value) {\n  // your code\n}\n\nfor (const b of document.querySelectorAll('button')) {\n  b.addEventListener('click', () => { show(Number(b.dataset.v)); console.log(track.getAttribute('aria-valuenow')); });\n}\n</script>", solution: "<style>\n  .track { height: 16px; border-radius: 8px; overflow: hidden; background: #ddd; }\n  .fill { height: 100%; background: green; transform-origin: left; transform: scaleX(0); transition: transform 0.3s; }\n</style>\n\n<div class=\"track\" role=\"progressbar\" aria-label=\"Upload\" aria-valuemin=\"0\" aria-valuemax=\"100\" aria-valuenow=\"0\"><div class=\"fill\"></div></div>\n<p>\n  <button data-v=\"40\">40</button> <button data-v=\"80\">80</button>\n  <button data-v=\"120\">120</button> <button data-v=\"-5\">-5</button>\n</p>\n\n<script>\nconst track = document.querySelector('.track');\nconst fill = document.querySelector('.fill');\n\nfunction show(value) {\n  const percent = Math.min(100, Math.max(0, value));\n  fill.style.transform = 'scaleX(' + percent / 100 + ')';\n  track.setAttribute('aria-valuenow', percent);\n}\n\nfor (const b of document.querySelectorAll('button')) {\n  b.addEventListener('click', () => { show(Number(b.dataset.v)); console.log(track.getAttribute('aria-valuenow')); });\n}\n</script>" } }
    ],
    mistakes: [
      { wrong: 'Animating `width`.', right: 'Use `transform: scaleX()`. Then the layout stays as it is.' },
      { wrong: '`aria-valuenow={0}` when the progress is unknown.', right: 'This says "0 percent". Leave the attribute out.' },
      { wrong: 'Inventing a progress.', right: 'Use the unknown mode with a short text.' },
      { wrong: '100% as soon as all bytes are sent.', right: 'The server is still working. Wait for its answer.' },
      { wrong: 'A bar without a name.', right: 'Add `aria-label` or `aria-labelledby`.' },
      { wrong: '`aria-valuetext` without `aria-valuenow`.', right: 'Always give both. The number is for programs, the text for people.' }
    ],
    say: [
      'First I would ask whether the native progress element is enough. If I need my own design, I build a track with a fill inside and give it the role progressbar, a name and the values.',
      'There are two modes. If the value is known, I limit it to 0 to 100 and set aria-valuenow. If not, I leave the attribute out and show a calm animation. I never invent a number.',
      'I animate with scaleX and not with width, so the layout is not calculated again. For an upload, the numbers come from the progress event of XMLHttpRequest, and I show finished only after the answer of the server.'
    ],
    follow: [
      ['How do you announce the progress?', 'Not every percent. Only the start, the end and errors, with `role="status"`.'],
      ['Why does `fetch` not report the progress of an upload?', 'It has no event for it. That is why people still use `XMLHttpRequest` or a library for this.'],
      ['How do you test it?', 'The value goes into `aria-valuenow`, 120 becomes 100, and without a value the attribute is missing.'],
      ['What if the number goes backwards?', 'For example when a second file is added. I add up all bytes. If it still goes back, I show the highest value so far, because a shrinking bar worries people.'],
      ['When do you use `aria-valuetext`?', 'When the percentage alone says too little, for example "Step 3 of 5" or "3 of 12 files". It replaces the number in the speech.']
    ],
    quiz: [
      ['Which native element shows progress?', '`<progress>`.'],
      ['What do you do with `aria-valuenow` when the progress is unknown?', 'Leave it out.'],
      ['Why `transform-origin: left`?', 'So that the fill begins at the left edge.'],
      ['3 of 12 files are finished. How many percent?', '25.'],
      ['Which object reports the progress of an upload?', '`XMLHttpRequest`, with `xhr.upload`.'],
      ['Why `Math.floor` and not `Math.round`?', '99.6 should not already be shown as 100.'],
      ['Why does the bar run past 100 % in some downloads?', 'The size in the header is the compressed one, and the pieces are unpacked. So limit the number, or show the bar without a number.']
    ],
    takeaways: [
      'First think of `<progress>`.',
      'Known: value from 0 to 100. Unknown: no value, but an animation.',
      'Clean the numbers before you draw.',
      '`scaleX` instead of `width`.',
      'Finished means: the server has answered.'
    ],
    figures: [
      {
        id: 'bar', viewBox: '0 0 360 160', title: 'The two modes',
        desc: 'Above a bar that is filled to 40 percent. Below a bar with a small piece that moves to and fro.',
        caption: 'Above: 40% is known. Below: only "something is happening".',
        svg: `${T(12, 20, 'known: 40%', 'd-bold')}<rect class="f-grey" x="12" y="30" width="336" height="26" rx="13"/><rect class="f-green" x="12" y="30" width="134" height="26" rx="13"/>${T(12, 98, 'unknown', 'd-bold')}<rect class="f-grey" x="12" y="108" width="336" height="26" rx="13"/><rect class="f-yellow" x="120" y="108" width="100" height="26" rx="13"/>${A('M228 121 H300')}${A('M112 121 H50')}`
      },
      {
        id: 'phases', viewBox: '0 0 360 110', title: 'The phases of an upload',
        desc: 'First sending with real percentages, then the server works and the progress is unknown, then finished.',
        caption: 'After sending comes a part for which you have no numbers.',
        svg: `${B(6, 18, 104, 62, 'f-green', 'sending', '0 to 99%')}${B(128, 18, 104, 62, 'f-yellow', 'processing', 'unknown')}${B(250, 18, 104, 62, 'f-blue', 'finished', '100%')}${A('M112 49 H124')}${A('M234 49 H246')}`
      }
    ],
    demos: [
      {
        title: 'An honest upload',
        intro: 'First the file is sent (known), and then the server works on it (unknown).',
        markup: `<div class="demo-controls"><button type="button" class="pb-g">Start the upload</button></div><div class="demo-stage"><div class="pb-t" role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="pb-f"></div></div><p>aria-valuenow: <b class="pb-v">0</b></p></div><p class="demo-readout pb-r" aria-live="polite">Ready.</p>`,
        css: '.pb-t{height:14px;border-radius:7px;overflow:hidden;background:var(--line)}.pb-f{height:100%;background:var(--good);transform-origin:left;transform:scaleX(0);transition:transform .25s}.pb-u .pb-f{animation:pb-m 1.1s infinite alternate ease-in-out;background:var(--accent)}@keyframes pb-m{from{transform:translateX(0) scaleX(.3)}to{transform:translateX(70%) scaleX(.3)}}@media (prefers-reduced-motion:reduce){.pb-u .pb-f{animation:none;transform:none;opacity:.5}}',
        js(root, G) {
          const $ = s => root.querySelector(s), t = $('.pb-t');
          function set(p) { t.classList.toggle('pb-u', p === null); if (p === null) { t.removeAttribute('aria-valuenow'); $('.pb-f').style.transform = ''; $('.pb-v').textContent = 'left out'; } else { t.setAttribute('aria-valuenow', p); $('.pb-f').style.transform = 'scaleX(' + p / 100 + ')'; $('.pb-v').textContent = p; } }
          $('.pb-g').addEventListener('click', () => {
            const b = $('.pb-g'); b.disabled = true; let p = 0; set(0); G.put($('.pb-r'), 'Sending the file…');
            const id = setInterval(() => { p = Math.min(99, p + 11); set(p); if (p === 99) { clearInterval(id); setTimeout(() => { set(null); G.put($('.pb-r'), 'Everything is sent. The server is working…'); setTimeout(() => { set(100); b.disabled = false; G.put($('.pb-r'), 'Finished.'); }, 2600); }, 400); } }, 250);
          });
        },
        read: 'Only three messages are announced: sending, working, finished. Not each percentage.'
      }
    ],
    prereqs: [['react-basics', 'components and props'], ['accessibility-basics', 'names, roles and announcements'], ['css-basics', 'selectors and classes']],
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
    portal: { good: ['Two modes: determinate with `aria-valuenow`, indeterminate without it. Prefer `<progress>`; a custom bar needs `role="progressbar"` and a name. Clamp, and animate `scaleX`.', 'For uploads use XMLHttpRequest upload events, hold at 99% until the server answers, and announce phases in a status region.'], code: { lang: 'jsx', tags: ['react', 'accessibility', 'machine coding'], src: '<div role="progressbar" aria-labelledby={id} aria-valuemin={0} aria-valuemax={100}\n  aria-valuenow={known ? Math.floor(percent) : undefined}>\n  <div className="fill" style={known ? { transform: `scaleX(${percent / 100})` } : undefined} />\n</div>' } },
  });
})();
