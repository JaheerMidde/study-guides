(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('accordion', {
    schema: 3,
    id: 'accordion',
    track: 'machine',
    order: 7,
    level: 'Easy',
    title: 'Accordion (single or multiple open)',
    concepts: ['react', 'accessibility', 'state', 'aria', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '25 min', needs: ['One or several panels open', 'Real buttons inside headings', 'aria-expanded and aria-controls', 'Optional first open panel'], hints: ['Keep one array in state: the ids of the open panels.', 'Write one function that takes the array and an id and returns the next array. The rule for "only one" or "several" lives there.', 'Each header is a `<button>` inside a heading, with `aria-expanded` and `aria-controls`. A closed panel has `hidden`.'] },
    goal: 'After this guide you can build an accordion in which one or several parts are open, and that works with the keyboard and a screen reader.',
    ask: ['Build a page of questions as an accordion. **Only one** answer may be open. Then allow **several**.', 'What **HTML and ARIA** does each question need, and what do the keys do?', 'What do you keep in **state**, and can the parent control it?', 'When would you use **`details` and `summary`** instead of your own component?'],
    plain: 'A list of questions. A click on a question opens the answer. How do I build this well?',
    start: {
      know: 'You know `useState`, `map` and that you never change a list in the state in place.',
      need: 'The task looks simple. The interviewer looks at two things: what do you store, and is a real button in it?'
    },
    words: [
      ['Accordion', 'A list of headings, each of which opens its own content.'], ['Panel', 'The content that opens and closes.'], ['aria-expanded', 'Says whether the panel of this button is open.'], ['aria-controls', 'Says which panel belongs to the button.'], ['hidden', 'An attribute that takes something out of the page completely.'], ['details, summary', 'An accordion that is built into HTML.'], ['Controlled', 'The parent decides what is open.']
    ],
    big: [
      'Store only **which** parts are open. A list of ids is enough:',
      { figure: 'state' },
      'Whether one or several may be open is then only a question of how you make the next list. All the rest stays the same:',
      { lines: { lang: 'js', rows: [
        ["['a']", 'Only the first one is open.'],
        ["['a', 'c']", 'Two are open.'],
        ['[]', 'All are closed.']
      ] } }
    ],
    lesson: [
      {
        title: 'The HTML first',
        body: [
          { word: ['Accordion', 'Write one part completely first, without React.'] },
          { word: ['Panel', 'A `<div>` with an id.'] },
          { word: ['aria-expanded', 'The screen reader says "collapsed" or "expanded".'] },
          { word: ['aria-controls', 'Contains the id of the panel.'] },
          { lines: { lang: 'html', rows: [
            ['<h3>', 'A heading, so that people can jump from question to question.'],
            ['  <button type="button" aria-expanded="false" aria-controls="p1">', 'A **real button** in it. Enter and Space work by themselves.'],
            ['    How long does delivery take?', 'The question is the name of the button.'],
            ['  </button>', 'The end of the button.'],
            ['</h3>', 'The end of the heading.'],
            ['<div id="p1" hidden>Two days.</div>', 'The answer, closed.']
          ] } },
          { word: ['hidden', 'The panel is not visible, not reachable with Tab, and is not read aloud. All three are right for something that is closed.'] },
          { figure: 'part' },
          { think: { q: 'Why is the button in the heading and not the other way round?', a: 'A button may only contain simple content. A heading in a button loses its meaning: the screen reader no longer finds it in the list of headings.' } }
        ]
      },
      {
        title: 'One state for all',
        body: [
          'The data comes in as a list. The state is a list of open ids:',
          { lines: { lang: 'jsx', rows: [
            ['function Accordion({ items }) {', '`items`: `[{ id, title, content }]`'],
            ['  const [open, setOpen] = useState([]);', 'Everything is closed at the beginning.'],
            ['  function toggle(id) {', 'Runs at a click.'],
            ['    setOpen(open.includes(id)', 'Is it open?'],
            ['      ? open.filter(x => x !== id)', 'Yes: take it out.'],
            ['      : [...open, id]);', 'No: add it.'],
            ['  }', 'The end.']
          ] } },
          'In the list, each part asks: `const isOpen = open.includes(item.id);`',
          { think: { q: 'Why not a separate `useState(false)` in each part?', a: 'This is even simpler, as long as several may be open. But "only one" then does not work, because the parts do not know about each other.' } }
        ]
      },
      {
        title: 'Only one, or several',
        body: [
          'A prop decides. Only one line changes:',
          { play: { id: 'next', title: 'Try it: calculating the next list', task: 'The function gets the open list and the clicked id. Guess all five lines. Then change it so that in single mode the open one **cannot** be closed.', js: "function next(open, id, multiple) {\n  if (open.includes(id)) return open.filter(x => x !== id);\n  return multiple ? [...open, id] : [id];\n}\n\nconsole.log(next([], 'a', false));\nconsole.log(next(['a'], 'b', false));\nconsole.log(next(['a'], 'b', true));\nconsole.log(next(['a', 'b'], 'a', true));\nconsole.log(next(['a'], 'a', false));", solution: "function next(open, id, multiple) {\n  if (open.includes(id)) return multiple ? open.filter(x => x !== id) : open;\n  return multiple ? [...open, id] : [id];\n}\n\nconsole.log(next([], 'a', false));\nconsole.log(next(['a'], 'b', false));\nconsole.log(next(['a'], 'b', true));\nconsole.log(next(['a', 'b'], 'a', true));\nconsole.log(next(['a'], 'a', false));" } },
          'Because `next` is a normal function without React, you can test it with one line for each case.',
          'Ask which one is wanted. Many users find it annoying when an answer closes that they are just reading. "Several" is usually friendlier.',
          { demo: 0 },
          { think: { q: 'In the single mode, the open part may not be closed. What must the button say then?', a: '`aria-disabled="true"`. Then a screen reader user knows that a click has no effect here.' } }
        ]
      },
      {
        title: 'What happens at a click, step by step',
        body: [
          'Follow one click through React once completely. Then you understand every component that has a list and an open state.',
          { ordered: ['You click on "How do I pay?". The browser calls the function in `onClick`. It knows the id, because it was made in the loop: `() => toggle(item.id)`.', "`toggle` calculates a **new** list, for example `['a', 'c']`, and hands it to `setOpen`.", 'React compares the old and the new list. They are two different arrays, so it runs `Accordion` again.', 'In the loop each part asks `open.includes(item.id)`. For `c` the answer is now `true`.', 'React compares the picture before and after. Two things differ: `aria-expanded` and `hidden` of one part. It changes exactly these two in the page.'] },
          'Step 3 explains why you must not write `open.push(id)`. The array would be the same one, React would see no difference, and nothing would happen on the page.',
          { play: { id: 'same', title: 'Try it: is it a new list?', task: 'Write a function `close(id)` that gives a new list too.', js: "const open = ['a'];\n\nconst pushed = open;          // the same array under a second name\npushed.push('c');             // changes the old one\nconsole.log('push:  ', pushed, 'same array?', Object.is(open, pushed));\n\nconst next = [...open, 'd'];  // a new array with everything in it\nconsole.log('spread:', next, 'same array?', Object.is(open, next));\n\n// React asks exactly this question. If the answer is \"same\", it does not draw." } },
          { table: { title: 'Array or Set for the open ids?', head: ['', 'Array', '`Set`'], rows: [
            ['asking', '`includes` goes through the list', '`has` finds it at once'],
            ['a new one', '`[...open, id]`', '`new Set(open).add(id)`'],
            ['can be stored as JSON', '**yes**', 'no, only after changing it into an array'],
            ['good for', 'an accordion with ten parts', 'a tree with thousands of nodes']
          ] } },
          { think: { q: 'With 10 parts, is `includes` in the loop too slow?', a: 'No. That is at most 100 short comparisons, far less than a thousandth of a millisecond each. Choose what is easier to read.' } }
        ]
      },
      {
        title: 'Ids that fit',
        body: [
          '`aria-controls` needs the id of the panel, and ids must be unique on the **whole page**. If you use the accordion twice, `p1` would be there twice.',
          { lines: { lang: 'jsx', rows: [
            ['const base = useId();', 'React makes a text that is unique for each component.'],
            ['const panelId = `${base}-${item.id}`;', 'Unique for each panel.'],
            ['<button aria-expanded={isOpen} aria-controls={panelId} onClick={…}>', 'The button points to it.'],
            ['<div id={panelId} hidden={!isOpen}>', 'The panel has this id.']
          ] } },
          { think: { q: 'Could you leave out the panel completely when it is closed: `{isOpen && <div>…</div>}`?', a: 'Yes. But then everything that someone has typed in it is lost when it closes, and `aria-controls` points to nothing. With `hidden`, it stays.' } }
        ]
      },
      {
        title: 'When the parent decides',
        body: [
          { word: ['Controlled', 'Sometimes someone outside must know what is open: a button "Open all", or a link that leads to a certain question.'] },
          { lines: { lang: 'jsx', rows: [
            ['function Accordion({ items, value, onChange, defaultValue = [] }) {', 'Like an input: `value` or `defaultValue`.'],
            ['  const [own, setOwn] = useState(defaultValue);', 'The own memory.'],
            ['  const open = value ?? own;', 'If the parent gives a `value`, this one counts.'],
            ['  function set(list) {', 'A new list:'],
            ['    if (value === undefined) setOwn(list);', 'only remember it if nobody controls us,'],
            ['    onChange?.(list);', 'and report it in any case.'],
            ['  }', 'The end.']
          ] } },
          'You know this pattern from `<input>`. In an interview, say it, and build it only if there is time.',
          { think: { q: 'The first part should be open at the beginning. Which prop do you use?', a: "`defaultValue={['a']}`. After that, the component decides by itself." } }
        ]
      },
      {
        title: 'What HTML can already do',
        body: [
          { word: ['details, summary', 'No JavaScript at all.'] },
          { play: { id: 'native', title: 'Try it', height: 190, task: 'Open two of them. Then give all three the same `name="faq"` and try again.', html: "<details>\n  <summary>How long does delivery take?</summary>\n  <p>Two days.</p>\n</details>\n<details>\n  <summary>Can I return it?</summary>\n  <p>Yes, within 30 days.</p>\n</details>\n<details>\n  <summary>How can I pay?</summary>\n  <p>By card.</p>\n</details>", solution: "<details name=\"faq\">\n  <summary>How long does delivery take?</summary>\n  <p>Two days.</p>\n</details>\n<details name=\"faq\">\n  <summary>Can I return it?</summary>\n  <p>Yes, within 30 days.</p>\n</details>\n<details name=\"faq\">\n  <summary>How can I pay?</summary>\n  <p>By card.</p>\n</details>" } },
          { table: { title: 'Which one?', head: ['', '`details`', 'Own component'], rows: [['Code', 'None', 'Some'], ['Works without JavaScript', 'Yes', 'No'], ['Only one open', 'With the same `name`', 'Yes'], ['Search on the page (Ctrl+F) opens it', 'In many browsers', 'Not by itself'], ['Controlled by the app, animated', 'Limited', 'Freely']] } },
          'For a simple page of questions, `details` is the best answer. In the interview: name it first, and then build what is asked for.',
          { think: { q: 'How do you print a page with an accordion?', a: 'Closed panels are missing on paper. A rule helps: `@media print { [hidden] { display: block !important; } }`, but only for the panels of the accordion.' } }
        ]
      },
      {
        title: 'Opening softly',
        body: [
          '"Can you animate it?" comes nearly always. The difficulty: the height of the content is not known, and CSS could not animate from 0 to `auto` for a long time. The trick with a grid works in every browser:',
          { lines: { title: 'the grid trick', lang: 'css', rows: [
            ['.panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.25s; }', 'A grid with one row. `0fr` means: no share of the space, so the height is 0.'],
            ['.panel.open { grid-template-rows: 1fr; }', '`1fr`: as high as the content needs. From 0fr to 1fr CSS can animate.'],
            ['.panel > div { overflow: hidden; min-height: 0; }', 'The content may become smaller than its text, and what sticks out is cut off.'],
            ['@media (prefers-reduced-motion: reduce) { .panel { transition: none; } }', 'Anyone who does not want movement gets it at once.']
          ] } },
          'Now there is a new problem. With `hidden`, the closed part was really gone. With height 0 it is only **invisible**. Links in it can still be reached with Tab, and a screen reader reads them. So take them out in another way:',
          { code: { label: 'jsx', lang: 'jsx', src: "<div className={isOpen ? 'panel open' : 'panel'} inert={!isOpen}>\n  <div>{item.text}</div>\n</div>", notes: ['`inert` takes the whole part out: no focus, no clicks, no reading.'] } },
          { play: { id: 'grow', title: 'Try it: open softly', task: 'Remove `inert` in both places and press Tab while it is closed. Where does the focus go?', html: "<style>\n  .panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .3s; }\n  .panel.open { grid-template-rows: 1fr; }\n  .panel > div { overflow: hidden; min-height: 0; }\n</style>\n<button aria-expanded=\"false\" id=\"b\">How long does delivery take?</button>\n<div class=\"panel\" id=\"p\" inert><div>Two days. <a href=\"#more\">More about delivery</a></div></div>\n<button>The next button</button>\n<script>\n  b.onclick = () => {\n    const open = b.getAttribute('aria-expanded') !== 'true';\n    b.setAttribute('aria-expanded', open);\n    p.classList.toggle('open', open);\n    p.inert = !open;\n  };\n</script>" } },
          'Newer browsers can do it directly, with `interpolate-size: allow-keywords` and `height: auto`. Chrome and Edge know it, others not yet. There it simply opens without movement, and that is fine.',
          { think: { q: 'Why is `overflow: hidden` on the inner element and not on the grid?', a: 'The grid row should shrink below the height of its content. For this the **content** must allow it: `min-height: 0`, and cut off what sticks out.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Opening with an animation', body: [
        'You cannot animate from `height: 0` to `height: auto` so easily. A well-known trick: the panel is a grid, and you animate `grid-template-rows` from `0fr` to `1fr`. Then set `visibility: hidden` when it is closed, or Tab still gets into it.'
      ] },
      { title: 'Arrow keys', body: [
        'They are allowed but not required. Tab from button to button, Enter and Space are enough. Arrow keys are required in **tabs**, and people often confuse the two.'
      ] },
      { title: 'role="region"', body: [
        'With it, an open panel becomes a landmark with the name of its button. This is useful for a few large parts. With more than about six, leave it out, or the list of landmarks gets too long.'
      ] },
      { title: 'Linking to a question', body: [
        'If the address is `/help#return`, open this part at the start: read `location.hash` and put the id into `defaultValue`.'
      ] }
    ],
    walk: [
      'The finished component:',
      { code: { label: 'Accordion.jsx', lang: 'jsx', src: "function next(open, id, multiple) {\n  if (open.includes(id)) return open.filter(x => x !== id);\n  return multiple ? [...open, id] : [id];\n}\n\nfunction Accordion({ items, multiple = false, value, onChange, defaultValue = [] }) {\n  const [own, setOwn] = useState(defaultValue);\n  const open = value ?? own;\n  const base = useId();\n\n  function toggle(id) {\n    const list = next(open, id, multiple);\n    if (value === undefined) setOwn(list);\n    onChange?.(list);\n  }\n\n  return (\n    <div>\n      {items.map(item => {\n        const isOpen = open.includes(item.id);\n        const panelId = `${base}-${item.id}`;\n        return (\n          <div key={item.id}>\n            <h3>\n              <button type=\"button\" aria-expanded={isOpen} aria-controls={panelId}\n                onClick={() => toggle(item.id)}>\n                {item.title}\n              </button>\n            </h3>\n            <div id={panelId} hidden={!isOpen}>{item.content}</div>\n          </div>\n        );\n      })}\n    </div>\n  );\n}", notes: [
        '**`next`** contains the only rule. Single or multiple is decided there.',
        '**`open`** comes from the parent or from the own state. The rest of the code does not have to know which.',
        '**`hidden`** keeps the content in the page, so typed text is not lost.',
        '**The order for the interview:** HTML of one part, then `map`, then the state, then `multiple`, then the parent.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', run: true, height: 190, task: 'Plain JavaScript, one listener on the list. A click opens or closes, and only one may be open.', html: "<div id=\"faq\">\n  <h3><button aria-expanded=\"false\" aria-controls=\"p1\">Delivery</button></h3>\n  <div id=\"p1\" hidden>Two days.</div>\n  <h3><button aria-expanded=\"false\" aria-controls=\"p2\">Return</button></h3>\n  <div id=\"p2\" hidden>Within 30 days.</div>\n</div>\n\n<script>\nconst faq = document.querySelector('#faq');\n\nfaq.addEventListener('click', event => {\n  const button = event.target.closest('button');\n  if (!button) return;\n  // your code\n});\n</script>", solution: "<div id=\"faq\">\n  <h3><button aria-expanded=\"false\" aria-controls=\"p1\">Delivery</button></h3>\n  <div id=\"p1\" hidden>Two days.</div>\n  <h3><button aria-expanded=\"false\" aria-controls=\"p2\">Return</button></h3>\n  <div id=\"p2\" hidden>Within 30 days.</div>\n</div>\n\n<script>\nconst faq = document.querySelector('#faq');\n\nfaq.addEventListener('click', event => {\n  const button = event.target.closest('button');\n  if (!button) return;\n  const wasOpen = button.getAttribute('aria-expanded') === 'true';\n  for (const b of faq.querySelectorAll('button')) {\n    const open = b === button && !wasOpen;\n    b.setAttribute('aria-expanded', open);\n    document.getElementById(b.getAttribute('aria-controls')).hidden = !open;\n  }\n});\n</script>" } }
    ],
    mistakes: [
      { wrong: 'A `<div>` or the heading with a click function.', right: 'A real button in the heading.' },
      { wrong: 'Storing `isOpen` in each item of the data.', right: 'The data comes from outside. Store only the open ids.' },
      { wrong: '`open.push(id); setOpen(open)`', right: 'The same list, so no render. Make a new one.' },
      { wrong: 'Closing only with `height: 0`.', right: 'Tab still gets to the links in it. Use `hidden`.' },
      { wrong: 'Fixed ids such as `panel1`.', right: 'With two accordions they are there twice. Use `useId`.' },
      { wrong: 'Closing with height 0 only.', right: 'Links in the closed part can still be reached with Tab. Add `inert`, or use `hidden`.' }
    ],
    say: [
      'I store one list with the ids of the open parts. If only one may be open, the next list contains only the clicked id, otherwise I add it. This is one small function that I can test without React.',
      'Each part has a heading with a real button in it. The button has aria-expanded and aria-controls, and the closed panel is hidden, so it is neither read aloud nor reachable with Tab.',
      'If the parent should decide, I offer value and onChange, as with an input. For a simple page of questions I would first suggest details and summary, because this works without any JavaScript.'
    ],
    follow: [
      ['What is the difference between an accordion and tabs?', 'In tabs exactly one part is always visible, and the arrow keys change between them. In an accordion, none, one or several can be open.'],
      ['How do you load the content only when it is needed?', 'I draw a panel only from the moment when it was opened for the first time, and keep it afterwards.'],
      ['What do you test?', 'Click, `aria-expanded`, that the other part closes in single mode, and that a closed panel is not visible.'],
      ['How do you build "Open all"?', 'The parent holds the list and sets it to all ids. For this the accordion must be controlled and allow several.'],
      ['How do you animate the opening?', 'A grid whose row goes from `0fr` to `1fr`, and `overflow: hidden` on the content. The closed part gets `inert`, and with reduced motion there is no transition.']
    ],
    quiz: [
      ['What is in the state?', 'The list of the open ids.'],
      ['Which element reacts to the click?', 'A `<button>` in the heading.'],
      ['Which attribute says "open" or "closed"?', '`aria-expanded`.'],
      ['Why `hidden` and not only `opacity: 0`?', 'Because otherwise Tab and the screen reader still get into it.'],
      ['Single mode, `a` is open, click on `b`. What is the new list?', "`['b']`."],
      ['How does `details` allow only one open part?', 'All get the same `name`.'],
      ['Why does `open.push(id); setOpen(open)` draw nothing?', 'It is the same array. React compares old and new, sees no difference and does nothing.']
    ],
    takeaways: [
      'One list with the open ids.',
      'Single or multiple is one rule in one function.',
      'Heading, button in it, `aria-expanded`, panel with `hidden`.',
      'Ids with `useId`.',
      'First think of `details` and `summary`.'
    ],
    figures: [
      {
        id: 'state', viewBox: '0 0 360 200', title: 'The state and the page',
        desc: "Left the list with b in it. Right three questions: a is closed, b is open with its answer, c is closed.",
        caption: 'Each part only asks: is my id in the list?',
        svg: `${B(6, 60, 110, 56, 'f-yellow', "['b']", 'open')}${A('M120 88 H156')}${B(162, 8, 192, 36, 'f-grey', 'a  Delivery')}${B(162, 50, 192, 36, 'f-green', 'b  Return')}${B(162, 88, 192, 54, 'f-blue', 'Within 30 days.')}${B(162, 150, 192, 36, 'f-grey', 'c  Payment')}`
      },
      {
        id: 'part', viewBox: '0 0 360 170', title: 'How one part is built',
        desc: 'A heading contains a button. The button points with aria-controls to the panel below it.',
        caption: 'The button belongs in the heading. The panel stands next to the heading, not in it.',
        svg: `<rect class="f-grey" x="6" y="6" width="348" height="78" rx="10"/>${T(24, 28, 'h3', 'd-bold')}${B(60, 24, 270, 46, 'f-yellow', 'button', 'aria-expanded, aria-controls')}${A('M195 86 V108')}${B(6, 112, 348, 48, 'f-blue', 'panel', 'id, hidden')}`
      }
    ],
    demos: [
      {
        title: 'One or several',
        intro: 'Open and close the parts, and watch the list.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ac-m"> several may be open</label><button type="button" class="ac-z">Close all</button></div><div class="demo-stage"><div class="ac-l"></div><p>state: <b class="ac-s"></b></p></div><p class="demo-readout ac-r" aria-live="polite"></p>`,
        css: '.ac-l button{display:block;width:100%;text-align:left;margin:4px 0}.ac-l div{padding:4px 12px}',
        js(root, G) {
          const $ = s => root.querySelector(s), I = [['a', 'Delivery', 'Two days.'], ['b', 'Return', 'Within 30 days.'], ['c', 'Payment', 'By card.']]; let open = [];
          const parts = I.map(([id, t, c]) => { const b = document.createElement('button'), p = document.createElement('div'); b.type = 'button'; b.textContent = t; p.textContent = c; p.id = 'ac-p-' + id; b.setAttribute('aria-controls', p.id); b.addEventListener('click', () => { open = open.includes(id) ? open.filter(x => x !== id) : $('.ac-m').checked ? [...open, id] : [id]; draw(); }); $('.ac-l').append(b, p); return [id, b, p]; });
          function draw() { for (const [id, b, p] of parts) { const o = open.includes(id); b.setAttribute('aria-expanded', o); p.hidden = !o; } $('.ac-s').textContent = '[' + open.map(x => "'" + x + "'").join(', ') + ']'; G.put($('.ac-r'), open.length ? open.length + ' open.' : 'All closed.'); }
          $('.ac-m').addEventListener('change', () => { if (!$('.ac-m').checked) open = open.slice(-1); draw(); }); $('.ac-z').addEventListener('click', () => { open = []; draw(); }); draw();
        },
        read: 'When you switch from "several" back to "one", too many can be open. Here we keep the last one. Think of this case in the interview too.'
      }
    ],
    prereqs: [['react-basics', 'components, props and state'], ['semantic-html-landmarks', 'why a real button matters'], ['state', 'why you make a new list']],
    related: ['tabs-widget', 'todo-list', 'tabs-compound-components', 'controlled-vs-uncontrolled', 'semantic-html-landmarks'],
    staff: [
      'Keep the rule in one pure function that both forms use.',
      'Offer `headingLevel`, so that the outline of each page stays right.',
      'Decide on purpose whether closed content is rendered: it affects search, print and lost input.',
      'Propose the native element first when no special rule is needed.'
    ],
    sources: [
      ['W3C ARIA APG: Accordion pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/accordion/'],
      ['W3C Note of 2019: ARIA Authoring Practices 1.1 (the optional arrow keys)', 'https://www.w3.org/TR/2019/NOTE-wai-aria-practices-1.1-20190814/'],
      ['MDN: the hidden attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden'],
      ['MDN: the details element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details'],
      ['MDN: interpolate-size', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/interpolate-size'],
      ['HTML Standard: find-in-page and hidden until found', 'https://html.spec.whatwg.org/multipage/interaction.html#interaction-with-details-and-hidden=until-found'],
      ['React Docs: useId', 'https://react.dev/reference/react/useId'],
      ['Web Platform Status: hidden="until-found"', 'https://webstatus.dev/features/hidden-until-found']
    ],
    portal: { good: ['One array of open ids; single or multiple is a rule that builds the next array. Button inside a heading with `aria-expanded` and `aria-controls`, closed panels `hidden`.', 'Offer controlled and uncontrolled use, ids from `useId`, and name `details name` as the no-JavaScript choice.'], code: { lang: 'jsx', tags: ['react', 'accessibility', 'machine coding'], src: '<h3><button aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(id)}>{title}</button></h3>\n<div id={panelId} hidden={!isOpen}>{content}</div>' } },
  });
})();
