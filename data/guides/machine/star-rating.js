(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('star-rating', {
    schema: 3,
    id: 'star-rating',
    track: 'machine',
    order: 22,
    level: 'Medium',
    title: 'Star Rating Widget (half stars, keyboard, read-only, form-ready)',
    concepts: ['react', 'forms', 'accessibility', 'radio group', 'pointer events', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '45 min', needs: ['Whole and half stars', 'Preview on hover', 'Arrow keys change the value', 'Read-only mode and form value'], hints: ['Use a group of radio buttons. Then the arrow keys and the form work without any code from you.', 'Keep the preview while hovering and the chosen value in two separate states.', 'The filled share of star number `n` is `min(1, max(0, value - (n - 1)))`.'] },
    goal: 'After this guide you can build a star rating with half stars that works with mouse, finger and keyboard and sends its value with a form.',
    ask: ['Whole stars only, or halves as well?', 'Can the rating be taken back?', 'Is it saved at once or with a form?', 'Is there also a display of the average?'],
    plain: 'Five stars, and one clicks on the third. That sounds like five icons with a click. But how does someone do it with the keyboard? What does a screen reader say? And how does the value get into a form? Before you draw a star, ask: what is this thing really?',
    start: {
      know: 'You know radio buttons: several options, exactly one can be chosen. And you know `useState`.',
      need: 'A star rating **is** a group of radio buttons: choose one out of ten values. If you build it on real radio buttons, keyboard, screen reader and form work by themselves. The stars are only the picture over it.'
    },
    words: [
      ['Radio group', 'Options of which exactly one can be chosen.'], ['fieldset', 'Holds a group of fields together.'], ['legend', 'The heading of a `fieldset`.'], ['Visually hidden', 'Invisible to the eye, but there for keyboard and screen reader.'], ['Preview', 'What the mouse is just pointing at.'], ['Choice', 'What was really chosen.'], ['FormData', 'The values that a form sends.'], ['Target size', 'How large the area is that you can hit.'], ['Decorative', 'Only for the eye, not read out.'], ['Contrast', 'The difference in brightness between star and background.']
    ],
    big: [
      { figure: 'cover' },
      { ordered: ['Radio buttons that work.', 'Two halves over each star.', 'Preview and choice, separately.', 'Fill the stars with one formula.', 'Take it back.', 'The average is another component.'] }
    ],
    lesson: [
      {
        title: 'First radio buttons',
        body: [
          { word: ['Radio group', 'Ten radio buttons with the same `name`: 0.5 to 5. Tab goes into the group, the arrow keys change the value, the form sends it. All of it without a line of JavaScript.'] },
          { word: ['fieldset', 'Holds the group together.'] },
          { word: ['legend', 'Is its question. The screen reader says: "How was the bag? 3 stars, radio button, 6 of 10."'] },
          { play: { id: 'radios', title: 'Try it: ugly but complete', height: 150, html: "<form>\n  <fieldset>\n    <legend>How was the bag?</legend>\n    <label><input type=\"radio\" name=\"bag\" value=\"1\"> 1 star</label>\n    <label><input type=\"radio\" name=\"bag\" value=\"2\"> 2 stars</label>\n    <label><input type=\"radio\" name=\"bag\" value=\"3\"> 3 stars</label>\n    <label><input type=\"radio\" name=\"bag\" value=\"4\"> 4 stars</label>\n    <label><input type=\"radio\" name=\"bag\" value=\"5\"> 5 stars</label>\n  </fieldset>\n</form>", task: 'Use only the keyboard: Tab, then the arrow keys. Then give the first two another `name`. What happens?' } },
          { think: { q: 'With five `<span onClick>` you would be faster. What is missing then?', a: 'Focus, arrow keys, the value in the form, `required`, and everything a screen reader says. You would have to build all of it yourself.' } }
        ]
      },
      {
        title: 'Two halves over each star',
        body: [
          'For half stars many people calculate: "Where in the star is the mouse?" You do not need this. Put **ten labels** beside each other over the five stars. Each covers half a star. The browser finds the right one by itself.',
          { word: ['Visually hidden', 'The radio buttons themselves become invisible, but **not** with `display: none`. That would also take the keyboard away. There is a well-known set of CSS lines for it:'] },
          { lines: { title: 'stars.css', lang: 'css', rows: [
            ['.stars { position: relative; display: inline-block; }', 'The frame around everything. `relative` makes it the reference point for the layer on top.'],
            ['.pictures { display: flex; }', 'The five visible stars side by side, each 48 pixels wide.'],
            ['.halves { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(10, 1fr); }', 'An invisible layer exactly on top, divided into 10 columns. Each half star is one column.'],
            ['.halves label { cursor: pointer; }', 'A hand as the cursor shows that you can click.'],
            ['.halves label:has(:focus-visible) { outline: 3px solid; }', 'If the hidden radio button in a label has the keyboard focus, the label gets a frame.'],
            ['.sr-only {', 'For things that only screen readers should notice.'],
            ['  position: absolute; width: 1px; height: 1px; overflow: hidden;', 'The element is one pixel in size and lies outside the normal flow.'],
            ['  clip-path: inset(50%); white-space: nowrap;', 'The last pixel is cut away too. `nowrap` stops the text from being broken into single letters.'],
            ['}', '']
          ] } },
          { word: ['Target size', 'A finger needs room: at least 24 pixels per area. If half a star has 24, the whole star has 48.'] },
          { think: { q: 'Why does the visible focus frame belong to the label?', a: 'The radio button is invisible, so its frame would be, too. `:has(:focus-visible)` shows it at the label instead.' } }
        ]
      },
      {
        title: 'Preview and choice',
        body: [
          'When the mouse moves over it, the stars light up. If it leaves, the old rating is there again. So there are **two** values:',
          { word: ['Choice', 'What was really chosen. Only this goes into the form.'] },
          { word: ['FormData', 'The package the form sends when it is submitted, here `bag=3`.'] },
          { word: ['Preview', 'What the mouse is pointing at. `null` if it is not there.'] },
          { play: { id: 'two', title: 'Try it: which one is shown?', js: "let choice = null, preview = null;\nconst shown = () => preview ?? choice ?? 0;\nconst log = what => console.log(what.padEnd(16), 'shown', shown(), '| form', choice);\n\nlog('at the beginning');\npreview = 4;            log('mouse over 4');\npreview = null;         log('mouse away');\npreview = 3; choice = 3; log('click on 3');\npreview = 5;            log('mouse over 5');\npreview = null;         log('mouse away');", task: 'Do it with a single variable. At which step does it go wrong?' } },
          { stepper: 'preview' },
          { think: { q: 'With a finger there is no "over it". Why still ignore the preview for touch?', a: 'After a tap the browser often reports "pointer entered" but not "left". The preview would get stuck. So only with `event.pointerType === \'mouse\'`.' } }
        ]
      },
      {
        title: 'What a radio group does for you',
        body: [
          'We have written ten `<input type="radio">` with the same `name`. What do you get for it? Compare it with what you would have to write yourself:',
          { table: { title: 'Given by the browser', head: ['What', 'By hand it would be'], rows: [
            ['only one is chosen', 'remove the others at each click'],
            ['**one** stop for Tab, not ten', 'a roving tabindex'],
            ['arrow keys go round and round', 'a key handler with a calculation'],
            ['a screen reader says "4 stars, 8 of 10"', 'roles, names, positions'],
            ['`required` works', 'an own check with a message'],
            ['the value is sent with the form', 'a hidden field']
          ] } },
          'There is a detail that surprises many people: an arrow key does not only move, it **chooses at once**. So `change` fires at each step. For the picture this is nice, because you see the stars grow. For saving it is a trap, as you will see later.',
          'And where does Tab land? On the chosen one. If none is chosen, on the first (or with Shift+Tab on the last).',
          { play: { id: 'group', title: 'Try it: arrow keys in a group of ten', task: 'What happens at 5 with "right"? Is this good for stars?', js: "const values = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];\nfunction arrow(value, key) {                              // what the browser does for you\n  const i = values.indexOf(value);                        // -1 if nothing is chosen\n  const step = key === 'right' ? 1 : -1;\n  if (i === -1) return step === 1 ? values[0] : values.at(-1);\n  return values[(i + step + values.length) % values.length];\n}\nlet v = null;\nfor (const key of ['right', 'right', 'right', 'left', 'left', 'left']) {\n  v = arrow(v, key);\n  console.log(key.padEnd(5), '->', v);\n}" } },
          { think: { q: 'In the last step the value jumps from 0.5 to 5. Would you prevent it?', a: 'You could, with `preventDefault()` at the edge. But all radio groups behave like this, and people who use the keyboard know it. So I leave it.' } }
        ]
      },
      {
        title: 'One formula for all stars',
        body: [
          'Each star needs a share between 0 (empty) and 1 (full). No ifs, just calculate:',
          { play: { id: 'fill', title: 'Try it: the share of each star', js: "const fill = (shown, star) => Math.min(1, Math.max(0, shown - (star - 1)));\n\nfor (const shown of [0, 2.5, 4.3, 5]) {\n  console.log(String(shown).padEnd(4), [1, 2, 3, 4, 5].map(star => Number(fill(shown, star).toFixed(2))));\n}", task: 'Calculate star 3 for 2.5 by hand: 2.5 minus 2. And star 4: 2.5 minus 3, limited to 0.' } },
          'Then draw the star twice, on top of each other: once empty, once full, and the full one is cut off at this share.',
          { word: ['Decorative', 'The pictures get `aria-hidden="true"`. Everything important is already said by the radio buttons.'] },
          { word: ['Contrast', 'Pale gold on white is hard to see (contrast below 2). At least 3 is needed. A dark outline solves it.'] },
          { think: { q: 'Why is the same formula also good for an average of 4.3?', a: 'It does not know halves at all. Star 5 simply gets the share 0.3.' } }
        ]
      },
      {
        title: 'How do you draw half a star?',
        body: [
          'You know the share of a star, for example 0.5. How does it become a picture? Put two stars on top of each other. The lower one is grey, the upper one yellow. From the upper one you cut off the right part.',
          { lines: { title: 'one star', lang: 'jsx', rows: [
            ['function Star({ share }) {', 'A number between 0 and 1.'],
            ['  return (', 'Two pictures in one box.'],
            ['    <span className="star" aria-hidden="true">', 'Only decoration. The meaning is in the labels.'],
            ['      <Shape className="empty" />', 'The grey star, always complete.'],
            ['      <Shape className="full" style={{ clipPath: `inset(0 ${(1 - share) * 100}% 0 0)` }} />', 'Cut off from the right: with 0.5, one half of the width.'],
            ['    </span>', 'The end of the box.'],
            ['  );', 'The end of the picture.'],
            ['}', 'The end.']
          ] } },
          '`clip-path: inset(top right bottom left)` cuts off from all four sides. With `inset(0 50% 0 0)` only the right half disappears. The element keeps its size, so nothing jumps.',
          { play: { id: 'half', title: 'Try it: move the share', task: 'Change the grey to a very light one. Can you still see where an empty star is?', html: "<style>\n  .star { position: relative; display: inline-block; font-size: 64px; line-height: 1; }\n  .star span { display: block; }\n  .empty { color: #8a8a8a; }\n  .full { color: #b45f00; position: absolute; inset: 0; }\n</style>\n<div class=\"star\"><span class=\"empty\">★</span><span class=\"full\" id=\"full\">★</span></div>\n<p><label>Share <input type=\"range\" min=\"0\" max=\"100\" value=\"50\" id=\"r\"></label> <output id=\"o\">50 %</output></p>\n<script>\n  const draw = () => { full.style.clipPath = `inset(0 ${100 - r.value}% 0 0)`; o.textContent = r.value + ' %'; };\n  r.oninput = draw; draw();\n</script>" } },
          'Why not two pictures, a "half star" and a "full star"? It works for halves. But for an average of 4.3 you would need a picture for each tenth.',
          { think: { q: 'In a page from right to left, which side must be cut off?', a: 'The left one, because the stars fill from the right. So use a variable for the direction, or `inset-inline-end` on a box with `overflow: hidden`.' } }
        ]
      },
      {
        title: 'Take it back',
        body: [
          'A radio button cannot be switched off again. But anyone who has clicked by mistake wants back to "not rated". So offer a button "Remove rating", as soon as something is chosen.',
          'And use `null` for "not rated", not 0. Zero stars would be a very bad rating.',
          'One more trap when saving: each **arrow key** changes the value. Anyone who goes from 1 to 4 would send six requests. So wait half a second after the last change before you save.',
          { demo: 0 },
          { think: { q: 'After "Remove rating" the button disappears, and with it the focus. What do you do?', a: 'Set the focus on the first radio button of the group. Otherwise someone with a keyboard begins at the top of the page.' } }
        ]
      },
      {
        title: 'The average is something else',
        body: [
          'On product pages it says "4.3 of 5 (212 ratings)". That looks the same but is only a **display**. Nobody can choose anything. So a second, small component:',
          { code: { label: 'Average.jsx', lang: 'jsx', src: "export function Average({ value, count }) {\n  const text = value.toFixed(1) + ' of 5 stars';\n  return (\n    <p>\n      <span role=\"img\" aria-label={text} className=\"pictures\">\n        {[1, 2, 3, 4, 5].map(star => <Star key={star} share={fill(value, star)} />)}\n      </span>\n      {' '}{count} ratings\n    </p>\n  );\n}" } },
          { lines: { title: 'Why like this?', lang: 'jsx', rows: [
            ['role="img" aria-label={text}', 'One picture with one sentence. Not five stars one by one.'],
            ['toFixed(1)', '4.26 becomes 4.3. Everybody reads the same.']
          ] } },
          { demo: 1 },
          { think: { q: 'Why not use the input with `disabled` for it?', a: 'A screen reader would then read out ten switched-off radio buttons. For a display one sentence is enough.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Why not a slider?', body: [
        '`<input type="range">` can do halves and arrow keys. But it always has a value, so "not rated" is hard to show.'
      ] },
      { title: 'Without any JavaScript', body: [
        'With `:has()` CSS can colour the stars up to the chosen one, and with `:hover` the preview. Only removing needs a script.'
      ] },
      { title: 'From right to left', body: [
        'Since nothing is calculated with left and right, the grid turns round by itself with `dir="rtl"`. Only the cut-off of the full star must use `inset-inline-start`.'
      ] },
      { title: 'Two ratings on one page', body: [
        'They need different `name`s, otherwise they are **one** group. So let the parent give the name, without a default value.'
      ] }
    ],
    walk: [
      'The whole component:',
      { code: { label: 'StarRating.jsx', lang: 'jsx', src: "import { useRef, useState } from 'react';\n\nconst VALUES = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];\nconst fill = (shown, star) => Math.min(1, Math.max(0, shown - (star - 1)));\n\nfunction Star({ share }) {\n  return (\n    <span aria-hidden=\"true\" className=\"star\" data-share={share}>\n      <span className=\"empty\">☆</span>\n      <span className=\"full\" style={{ width: share * 100 + '%' }}>★</span>\n    </span>\n  );\n}\n\nexport function StarRating({ legend, name, value, onChange, required = false }) {\n  const [preview, setPreview] = useState(null);\n  const first = useRef(null);\n  const shown = preview ?? value ?? 0;\n\n  function remove() {\n    onChange(null);\n    first.current.focus();                       // the button is about to disappear\n  }\n\n  return (\n    <fieldset>\n      <legend>{legend}</legend>\n      <div className=\"stars\" onPointerLeave={() => setPreview(null)}>\n        <div className=\"pictures\">\n          {[1, 2, 3, 4, 5].map(star => <Star key={star} share={fill(shown, star)} />)}\n        </div>\n        <div className=\"halves\">\n          {VALUES.map((v, i) => (\n            <label key={v} onPointerEnter={e => e.pointerType === 'mouse' && setPreview(v)}>\n              <input\n                ref={i === 0 ? first : null} className=\"sr-only\" type=\"radio\"\n                name={name} value={v} checked={value === v} required={required}\n                onChange={() => onChange(v)}\n              />\n              <span className=\"sr-only\">{v} {v === 1 ? 'star' : 'stars'}</span>\n            </label>\n          ))}\n        </div>\n      </div>\n      <output>{value === null ? 'Not rated' : value + ' of 5'}</output>\n      {value !== null && <button type=\"button\" onClick={remove}>Remove rating</button>}\n    </fieldset>\n  );\n}" } },
      { lines: { title: 'What does which part do?', lang: 'jsx', rows: [
        ['value, onChange', 'The parent holds the choice. The component only shows it.'],
        ['preview', 'Lives here. Nobody outside needs it.'],
        ['name={name}', 'With it the browser makes a group and puts the value into the form.'],
        ['required', 'The form then demands an answer, with the message of the browser.'],
        ['onPointerLeave on the frame', 'Once for all, not at each label. So it does not flicker in between.']
      ] } },
      { play: { id: 'save', title: 'Save only when it is quiet', wait: 900, js: "function saveLater(send, ms) {\n  let timer;\n  return value => { clearTimeout(timer); timer = setTimeout(() => send(value), ms); };\n}\nconst save = saveLater(value => console.log('sent:', value), 300);\n\n// four presses of the arrow key\n[1, 1.5, 2, 2.5].forEach((value, i) => setTimeout(() => { console.log('key:', value); save(value); }, i * 80));", task: 'What should happen if someone leaves the page within the 300 milliseconds?' } }
    ],
    mistakes: [
      { wrong: 'Five `<span onClick>`.', right: 'Radio buttons, with the stars over them.' },
      { wrong: 'One state for mouse and choice.', right: 'Two: preview and choice.' },
      { wrong: '`display: none` for the radio buttons.', right: 'Then the keyboard is gone. Hide them only from the eye.' },
      { wrong: '0 for "not rated".', right: '`null`.' },
      { wrong: 'The average as a disabled input.', right: 'A picture with one sentence.' },
      { wrong: 'Saving at each `change`.', right: 'Each arrow key fires it. Wait a moment after the last change, then save once.' }
    ],
    say: [
      'A star rating is a choice of one out of ten values. So I build it on a radio group with `fieldset` and `legend`. Keyboard, screen reader and form then work from the beginning.',
      'For halves I do not calculate with the mouse. I lay ten labels as a grid over the five stars.',
      'I keep the preview and the choice apart. The stars show the preview or else the choice, the form only gets the choice.',
      'The average is a component of its own: one picture with one sentence. And I save with a short delay, because each arrow key is a change.'
    ],
    follow: [
      ['What do you test?', 'Tab and arrow keys change the value. The form contains it. Mouse over it changes only the picture. Removing gives `null` and leaves the focus in the group.'],
      ['How do you save it at once and still safely?', 'Show the new value at once, send after half a second. If the server refuses, go back to the last saved one and say why.'],
      ['How do you show it in a list with a hundred products?', 'Only the average, drawn on the server. The input component loads only on the product page.'],
      ['Which other widgets are secretly radio buttons?', 'Many: choice of size or colour, tabs of a price table, a segmented control such as day/week/month.'],
      ['What do you get for free with radio buttons?', 'One stop for Tab, arrow keys, only one choice, the position in the speech, `required`, and the value in the form.']
    ],
    quiz: [
      ['Which HTML does a star rating consist of?', 'A group of radio buttons in a `fieldset`.'],
      ['How do you get half stars without calculating?', 'Ten labels as a grid over five stars.'],
      ['What do the stars show?', 'The preview, or else the choice, or else 0.'],
      ['Which value does the form get?', 'Only the choice.'],
      ['Why not `display: none`?', 'Then you cannot reach the radio buttons with the keyboard.'],
      ['How is an average read out?', 'As one picture: "4.3 of 5 stars".'],
      ['How many stops has a radio group with ten buttons for the Tab key?', 'One. Inside it one moves with the arrow keys.']
    ],
    takeaways: [
      'First ask what it really is.',
      'Radio buttons below, stars above.',
      'Preview and choice are two things.',
      'One formula fills every star.',
      'Display and input are two components.'
    ],
    figures: [
      {
        id: 'cover', viewBox: '0 0 360 170', title: 'Three layers',
        desc: 'Stars drawn; above ten labels; each contains a hidden radio.',
        caption: 'You see the stars. You click on a label. The radio button remembers it.',
        svg: `${T(4, 22, 'picture', 'd-dim d-small')}${[0, 1, 2, 3, 4].map(i => `<rect class="${i < 3 ? 'f-yellow' : 'f-grey'}" x="${90 + i * 52}" y="6" width="48" height="30" rx="6"/>` + T(114 + i * 52, 27, '★', 'd-text d-mid')).join('')}${T(4, 78, '10 labels', 'd-dim d-small')}${Array.from({ length: 10 }, (_, i) => `<rect class="${i === 5 ? 'f-blue' : 'f-grey'}" x="${90 + i * 26}" y="60" width="23" height="30" rx="4"/>`).join('')}${A('M232 92 V114')}${B(150, 118, 164, 44, 'f-blue', 'radio, value 3', 'goes into the form')}`
      }
    ],
    steppers: [
      {
        id: 'preview', viewBox: '0 0 360 140', title: 'Mouse in, mouse out',
        desc: 'Choice 3. Mouse over 5: shown 5. Mouse away: 3. Click on 4: choice 4.',
        svg: frames([[3, 'none', 3, 'The choice is 3. Three stars shine.'], [3, '5', 5, 'The mouse is over the fifth one: five shine. The choice is still 3.'], [3, 'none', 3, 'The mouse is away. Back to 3, without anybody having remembered anything.'], [4, '4', 4, 'A click on the fourth: now the choice is 4.']].map(([c, p, s, t]) => [t, `${[1, 2, 3, 4, 5].map(i => `<rect class="${i <= s ? 'f-yellow' : 'f-grey'}" x="${40 + (i - 1) * 58}" y="16" width="50" height="46" rx="8"/>` + T(65 + (i - 1) * 58, 46, '★', 'd-bold d-mid')).join('')}${T(100, 104, 'choice: ' + c, 'd-bold d-mid')}${T(260, 104, 'preview: ' + p, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'The finished rating',
        intro: 'With mouse, finger or arrow keys.',
        markup: `<fieldset class="sr-g"><legend>How was the bag?</legend><div class="sr-s"><div class="sr-p" aria-hidden="true"></div><div class="sr-h"></div></div></fieldset><div class="demo-controls"><button type="button" class="sr-x">Remove rating</button></div><p class="demo-readout sr-r" aria-live="polite"></p>`,
        css: `.sr-g{border:1px solid var(--line);width:fit-content}.sr-s{position:relative;width:240px;height:52px}.sr-p{display:flex}.sr-p span{position:relative;width:48px;font-size:40px;line-height:52px;text-align:center;color:var(--muted)}.sr-p i{position:absolute;inset:0 auto 0 0;overflow:hidden;color:var(--accent);font-style:normal}.sr-p i b{display:block;width:48px;font-weight:400}.sr-h{position:absolute;inset:0;display:grid;grid-template-columns:repeat(10,1fr)}.sr-h label{cursor:pointer;position:relative;overflow:hidden}.sr-h label:has(:focus-visible){outline:3px solid var(--accent)}.sr-h input,.sr-h em{position:absolute;opacity:0;pointer-events:none}`,
        js(root, G) {
          const $ = s => root.querySelector(s); let choice = null, prev = null; const n = 'sr' + Math.random().toString(36).slice(2), I = [];
          const S = [1, 2, 3, 4, 5].map(() => { const s = document.createElement('span'), i = document.createElement('i'), b = document.createElement('b'); s.textContent = '☆'; b.textContent = '★'; i.append(b); s.append(i); $('.sr-p').append(s); return i; });
          function draw() { const v = prev ?? choice ?? 0; S.forEach((i, k) => { i.style.width = Math.min(1, Math.max(0, v - k)) * 48 + 'px'; }); I.forEach(x => { x.checked = +x.value === choice; }); G.put($('.sr-r'), 'Shown: ' + v + '. In the form: ' + (choice ?? 'nothing yet') + '.'); $('.sr-x').disabled = choice === null; }
          for (let v = 0.5; v <= 5; v += 0.5) { const l = document.createElement('label'), x = document.createElement('input'), e = document.createElement('em'); x.type = 'radio'; x.name = n; x.value = v; e.textContent = v + ' stars'; l.append(x, e); x.addEventListener('change', () => { choice = v; draw(); }); l.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') { prev = v; draw(); } }); I.push(x); $('.sr-h').append(l); }
          $('.sr-s').addEventListener('pointerleave', () => { prev = null; draw(); }); $('.sr-x').addEventListener('click', () => { choice = null; draw(); I[0].focus(); }); draw();
        },
        read: 'Move the mouse over it without clicking, and watch both numbers.'
      },
      {
        title: 'What does the screen reader say?',
        intro: 'The same picture, built in four ways.',
        markup: `<div class="demo-controls"><label>Built with <select class="sy-b"><option value="0">five span with onClick</option><option value="1">five button without text</option><option value="2">radio buttons with legend</option><option value="3">role="img" with a sentence (average)</option></select></label></div><div class="demo-stage"><b class="sy-o"></b></div><p class="demo-readout sy-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const A = [['"black star, black star, white star …"', 'No keyboard gets there. Nobody knows what it is for.'], ['"button, button, button, button, button"', 'Reachable, but which one is which, and what is chosen?'], ['"How was the bag? 3 stars, radio button, checked, 6 of 10"', 'Question, value, state and number of options.'], ['"4.3 of 5 stars, image"', 'One sentence. Right for a display.']];
          function draw() { const [o, r] = A[+$('.sy-b').value]; G.put($('.sy-o'), o); G.put($('.sy-r'), r); }
          $('.sy-b').addEventListener('change', draw); draw();
        },
        read: 'The third one was the least work of the first three.'
      }
    ],
    prereqs: [['toggle-switch', 'a native input under a nice surface'], ['semantic-html-landmarks', 'the right element first'], ['keyboard-navigation-focus', 'where the focus is']],
    related: ['toggle-switch', 'accessible-modal-dialog-element', 'nested-checkbox-tree', 'keyboard-navigation-focus', 'debounce', 'poll-widget'],
    staff: [
      'Wait before saving: every arrow key is a change.',
      'Always show how many people have rated.',
      'Take the texts from outside, with the right plural forms.',
      'Send averages as finished HTML, without JavaScript.'
    ],
    sources: [
      ['WAI: Radio Group Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/'],
      ['WCAG 2.2: Target Size (Minimum)', 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html'],
      ['WCAG 2.2: Non-text Contrast', 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html'],
      ['MDN: fieldset', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/fieldset'],
      ['MDN: input type radio', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio'],
      ['MDN: PointerEvent.pointerType', 'https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pointerType'],
      ['React: input', 'https://react.dev/reference/react-dom/components/input']
    ],
    portal: {
      good: ['A star rating is a radio group: `fieldset`, `legend`, ten visually hidden radio buttons with one `name`. Lay ten labels as a grid over five stars instead of calculating the half from the mouse. Stars show `preview ?? value ?? 0`, the form gets only `value`.', 'Share of each star: `min(1, max(0, shown - (star - 1)))`. The average is a component of its own: `role="img"` with "4.3 of 5 stars". `null` means not rated. Each arrow key is a change, so save with a delay.'],
      code: { lang: 'jsx', tags: ['react', 'forms', 'accessibility', 'machine coding'], src: "const shown = preview ?? value ?? 0;\n<fieldset>\n  <legend>{legend}</legend>\n  <div className=\"stars\" onPointerLeave={() => setPreview(null)}>\n    {[1, 2, 3, 4, 5].map(star => <Star key={star} share={fill(shown, star)} />)}\n    {VALUES.map(v => (                                              // 0.5 to 5: each covers half a star\n      <label key={v} onPointerEnter={() => setPreview(v)}>\n        <input className=\"sr-only\" type=\"radio\" name={name} value={v}\n          checked={value === v} onChange={() => onChange(v)} />\n        <span className=\"sr-only\">{v} stars</span>\n      </label>\n    ))}\n  </div>\n</fieldset>" }
    }
  });
})();
