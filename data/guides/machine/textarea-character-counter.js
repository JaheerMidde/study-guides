(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('textarea-character-counter', {
    schema: 3,
    id: 'textarea-character-counter',
    track: 'machine',
    order: 3,
    level: 'Easy',
    title: 'Textarea with Character Counter',
    concepts: ['react', 'forms', 'accessibility', 'unicode', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '20 min', needs: ['Live count of characters left', 'Clear state near and past the limit', 'Counts emoji the way people do', 'Screen readers hear the limit without being flooded'], hints: ['Keep only the text in state. Calculate the count while rendering.', '`.length` counts UTF-16 units, so one emoji can count as 2 or more. `Intl.Segmenter` counts visible characters.', 'Connect the counter with `aria-describedby`, and announce it only near the limit.'] },
    goal: 'After this guide you can build a text field with a counter, and you know why an emoji is sometimes two or even eight characters long.',
    ask: ['Build a textarea with a **character counter** and a limit.', 'What is **one character**? Does an emoji count as one?', 'Would you **block** typing at the limit, or let people go over it?', 'How does a **screen reader** user learn how much room is left?'],
    plain: 'A text field may contain at most 100 characters. How do I show how many are left, and what happens at the end?',
    start: {
      know: 'You know controlled inputs in React: `value` and `onChange`.',
      need: 'The first version takes five minutes. After that come two questions that hardly anybody expects: what is a character, and what does somebody hear who cannot see the counter?'
    },
    words: [
      ['Textarea', 'A text field with several lines.'], ['Derived value', 'A value that you calculate and do not store.'], ['Soft limit', 'The user may go over it, but cannot send.'], ['Hard limit', 'The field accepts nothing more.'], ['Code unit', 'What `.length` counts. An emoji often has several.'], ['Grapheme', 'What a person sees as one character.'], ['Live region', 'An area whose changes a screen reader reads aloud.'], ['aria-describedby', 'Connects a field with an explaining text.']
    ],
    big: [
      'You need exactly **one** piece of state: the text. Everything else follows from it:',
      { figure: 'derive' },
      { lines: { title: 'The heart of it', lang: 'jsx', rows: [
        ["const [text, setText] = useState('');", 'The only state.'],
        ['const left = max - count(text);', 'How many are left? Calculated at each render.'],
        ['const over = left < 0;', 'Too many? Calculated too.']
      ] } }
    ],
    lesson: [
      {
        title: 'The simple version',
        body: [
          { word: ['Textarea', 'In React it has a `value`, like an input. You do not write the text between the tags.'] },
          { word: ['Derived value', 'Do not make a second state for the number. It could become wrong.'] },
          { lines: { lang: 'jsx', rows: [
            ['function Comment({ max = 100 }) {', 'The limit comes from outside.'],
            ["  const [text, setText] = useState('');", 'The text.'],
            ['  return (', 'What is on the page:'],
            ['    <label>', 'The label belongs to the field.'],
            ['      Comment', 'The name.'],
            ['      <textarea value={text} onChange={e => setText(e.target.value)} />', 'Controlled.'],
            ['      {max - text.length} left', 'The counter.'],
            ['    </label>', 'The end of the label.'],
            ['  );', 'The end.'],
            ['}', 'The end of the component.']
          ] } },
          { think: { q: 'Some people write a `useEffect` that sets the number when the text changes. What is the disadvantage?', a: 'It renders twice, and for a moment the old number is there. The calculation in the component is simpler and always right.' } }
        ]
      },
      {
        title: 'What is one character?',
        body: [
          '`.length` does not count what you see:',
          { play: { id: 'len', title: 'Try it', task: 'Guess the first number of each line. Then add a character of your own.', js: "const list = ['A', 'é', '👍', '👍🏽', '👨‍👩‍👧', '🇮🇳'];\nconst seg = new Intl.Segmenter('en', { granularity: 'grapheme' });\n\nfor (const s of list) {\n  console.log(s, 'length:', s.length, 'seen:', [...seg.segment(s)].length);\n}" } },
          { word: ['Code unit', 'JavaScript stores text in small pieces of 16 bits. Many emoji need two or more of them.'] },
          { word: ['Grapheme', 'A family is made of several emoji that are joined invisibly. You see one picture.'] },
          { lines: { title: 'Counting what people see', lang: 'js', rows: [
            ["const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });", 'A helper of the browser. Create it once, outside of the component.'],
            ['const count = text => [...seg.segment(text)].length;', 'Divide the text and count the parts.']
          ] } },
          'This is also important for Hindi or Telugu, where one sign often consists of several parts.',
          { think: { q: 'The database allows 100 characters. Must it count in the same way?', a: 'Yes, or at least you must know how it counts. If the page says "0 left" and the server refuses the text, the user does not understand anything any more. Ask in the interview: "How does the server count?"' } }
        ]
      },
      {
        title: 'How does a computer store a character?',
        body: [
          'Why does an emoji count as 2 or even as 11? To understand this, look at how text is stored.',
          'Each character has a number in a large list called **Unicode**. `A` is 65, `क` is 2325, and 😀 is 128512. JavaScript stores text in small boxes, and each box can hold numbers up to 65535. This is one **code unit**.',
          "Numbers above 65535 do not fit. So they are split into **two** boxes. That is why `'😀'.length` is 2.",
          'And a family emoji is several emojis, glued together with an invisible sign (number 8205, "zero width joiner"). You see one picture, but it consists of many boxes:',
          { play: { id: 'units', title: 'Try it: look into the boxes', task: 'Try your own name, a flag, and a letter in Hindi or Telugu.', js: "const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });\nfor (const text of ['A', 'é', 'क्षि', '😀', '👨‍👩‍👧']) {\n  const units = text.length;                                    // boxes\n  const points = [...text].length;                              // numbers in the Unicode list\n  const seen = [...seg.segment(text)].length;                   // what people see\n  const bytes = new TextEncoder().encode(text).length;          // size when it is sent\n  console.log(text, 'units', units, '| points', points, '| seen', seen, '| bytes', bytes);\n}" } },
          { table: { title: 'Four ways to count', head: ['Way', 'Code', 'Who counts like this?'], rows: [
            ['code units', '`text.length`', 'JavaScript, `maxLength`'],
            ['code points', '`[...text].length`', 'many databases, for example PostgreSQL with `varchar(100)`'],
            ['graphemes', '`Intl.Segmenter`', 'people'],
            ['bytes', '`new TextEncoder().encode(text).length`', 'limits of a file or a message on the network']
          ] } },
          'So always ask: "100 **what**?" A text of 100 visible characters can have 400 bytes. If the database counts bytes, it refuses a text that your page has allowed.',
          { think: { q: 'Your page counts graphemes, the database counts code points. A text with 100 family emojis is sent. What happens?', a: 'The page says "100, fine", but the database sees 500 code points and refuses. So the limit in the database must be higher, or both must count in the same way.' } }
        ]
      },
      {
        title: 'Block or let them go over?',
        body: [
          { word: ['Hard limit', 'With `maxLength={100}` on the field. The browser does it, but it cuts off a pasted text **silently**.'] },
          { word: ['Soft limit', 'The user can go on typing and sees "12 too many". Then they shorten the text and send it.'] },
          { table: { title: 'Which one?', head: ['', 'Hard limit', 'Soft limit'], rows: [['Pasting a long text', 'The end is missing, often unnoticed', 'Everything is there, and you can shorten it'], ['Writing first, shortening later', 'Not possible', 'Possible'], ['Code', 'One attribute', 'A little more'], ['Good for', 'Post code, codes', 'Comments, messages']] } },
          'For a comment, the soft limit is friendlier. `maxLength` also counts code units, so an emoji counts double.',
          { think: { q: 'Somebody pastes an address of 120 characters into a field with a hard limit of 100. What happens?', a: 'The last 20 are gone, and nothing tells them. Maybe they notice it only when the parcel does not arrive.' } }
        ]
      },
      {
        title: 'Three states, in words',
        body: [
          'Show the user where they are. Not only with colour, but also with **words**:',
          { figure: 'states' },
          { lines: { lang: 'jsx', rows: [
            ["const status = left < 0 ? 'over' : left <= 20 ? 'near' : 'ok';", 'Three states out of one number.'],
            ['<p className={status}>', 'The class changes the colour.'],
            ['  {left >= 0 ? `${left} left` : `${-left} too many`}', 'The words change too. `-left` makes 12 out of -12.'],
            ['</p>', 'The end.']
          ] } },
          { demo: 0 },
          { think: { q: 'Why is red alone not enough for "over"?', a: 'People who cannot tell red from green do not see the difference. The words "12 too many" work for everybody.' } }
        ]
      },
      {
        title: 'For people who do not see the counter',
        body: [
          { word: ['aria-describedby', 'When the user enters the field, the screen reader also reads the text with this id: "Comment, edit, 100 left".'] },
          { word: ['Live region', '`role="status"`: the screen reader reads every change aloud.'] },
          'If you make the visible counter a live region, the user hears at **every key press**: "99 left, 98 left, 97 left…". Nobody can write like that. So you need two texts:',
          { ordered: ['The visible counter. It is connected with `aria-describedby`, but is **not** a live region.', 'A hidden text with `role="status"`. It changes only when it matters, and after a short pause.'] },
          { lines: { title: 'Speaking only when it matters', lang: 'jsx', rows: [
            ["const [spoken, setSpoken] = useState('');", 'What should be read aloud.'],
            ['useEffect(() => {', 'After each change of the text:'],
            ["  const t = setTimeout(() => setSpoken(left <= 20 ? message : ''), 1000);", 'Wait one second. Say something only near the limit.'],
            ['  return () => clearTimeout(t);', 'If somebody types on: cancel and wait again.'],
            ['}, [left, message]);', 'When the number changes.']
          ] } },
          { think: { q: 'This is a debounce. Where do you see it?', a: 'Each key press cancels the old timer and starts a new one. Only when there is a pause of one second does it run.' } }
        ]
      },
      {
        title: 'Sending',
        body: [
          'If the text is too long, it must not be sent. There are two ways:',
          { ordered: ['Disable the button. Simple, but the user does not learn why.', 'Leave the button active, and say at the click what is wrong. This is friendlier.'] },
          { lines: { lang: 'jsx', rows: [
            ['function submit(event) {', 'When the form is sent:'],
            ['  event.preventDefault();', 'Do not load a new page.'],
            ['  if (left < 0) {', 'Too long:'],
            ['    field.current.focus();', 'back into the field. The screen reader reads the description there.'],
            ['    return;', 'Do not send.'],
            ['  }', 'The end of the check. We only come here if the text is short enough.'],
            ['  onSend(text);', 'Everything is fine.'],
            ['}', 'The end.']
          ] } },
          'Also set `aria-invalid={over}` on the field. Then the screen reader says "invalid entry".',
          { think: { q: 'The page checks the length. Must the server check it too?', a: 'Always. Anybody can send a request without your page.' } }
        ]
      },
      {
        title: 'How often does it draw, and is this too slow?',
        body: [
          'Each key press changes the state, and the component is drawn again. Many beginners fear this. But look at what really happens:',
          { ordered: ['You press a key. The browser reports `input`.', '`setText` stores the new text. React runs your function `Comment` once.', 'React compares the result with the last one. Only the number and perhaps a class are different.', 'It changes exactly these two places in the page.'] },
          'For one text field this takes far less than a millisecond. The eye notices something only from about 100 milliseconds on.',
          'When does it become slow? If the text is stored **high up** in a large page. Then the whole page runs again at each letter. The repair is not a trick but a place: keep the text in the small component, and hand it up only when it is sent.',
          { table: { title: 'Where does the text live?', head: ['Place', 'What runs at each key press'], rows: [
            ['in `Comment`', 'only `Comment`'],
            ['in the page with 500 comments', 'the page and all 500'],
            ['in the page, rows with `memo`', 'the page and the one changed row']
          ] } },
          { think: { q: 'Would a debounce for the number help?', a: 'It would make it worse. The number would limp behind the typing. Counting is cheap. Only the spoken message needs a pause.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A field that grows', body: [
        '`textarea { field-sizing: content; }` lets it grow with the text. It does not work in every browser yet, there it simply stays as it is. The old way: set the height to `auto` and then to `scrollHeight` after each change.'
      ] },
      { title: 'Line breaks', body: [
        'In the browser, a line break is one character. When a form is sent, it becomes two (`\\r\\n`). If the server is strict, a text with many lines can suddenly be too long.'
      ] },
      { title: 'Counting for very long texts', body: [
        '`Intl.Segmenter` is slower than `.length`. With some thousand characters you do not notice it. With a whole book, count only after a pause.'
      ] },
      { title: 'Asian keyboards', body: [
        'In Japanese or Chinese, people type several letters before one sign is finished. The counter jumps a little in the process. That is fine, as long as you do not cut the text while they type.'
      ] }
    ],
    walk: [
      'The finished component:',
      { code: { label: 'Comment.jsx', lang: 'jsx', src: "const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });\nconst count = text => [...seg.segment(text)].length;\n\nfunction Comment({ max = 100, onSend }) {\n  const [text, setText] = useState('');\n  const [spoken, setSpoken] = useState('');\n  const field = useRef(null);\n  const id = useId();\n\n  const left = max - count(text);\n  const over = left < 0;\n  const message = over ? `${-left} too many` : `${left} left`;\n\n  useEffect(() => {\n    const t = setTimeout(() => setSpoken(left <= 20 ? message : ''), 1000);\n    return () => clearTimeout(t);\n  }, [left, message]);\n\n  function submit(event) {\n    event.preventDefault();\n    if (over) return field.current.focus();\n    onSend(text);\n    setText('');\n  }\n\n  return (\n    <form onSubmit={submit}>\n      <label htmlFor={id}>Comment</label>\n      <textarea\n        id={id} ref={field} value={text}\n        onChange={e => setText(e.target.value)}\n        aria-describedby={id + '-info'} aria-invalid={over}\n      />\n      <p id={id + '-info'} className={over ? 'over' : ''}>{message}</p>\n      <p role=\"status\" className=\"hidden\">{spoken}</p>\n      <button>Send</button>\n    </form>\n  );\n}", notes: [
        '**Two states**: the text, and what is read aloud. The number is calculated.',
        '**`useId`** makes ids that are unique, also if the component is on the page several times.',
        '**The visible text** changes at every key. **The spoken one** only after a pause and near the limit.',
        '**The class `hidden`** hides it only from the eye. With `display: none`, the screen reader would not read it either.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', run: true, height: 170, task: 'Show how many of 20 characters are left. From 5 on add the class `near`, and below 0 write "3 too many" with the class `over`.', html: "<style>\n  .near { color: darkorange; }\n  .over { color: red; font-weight: bold; }\n</style>\n\n<label for=\"t\">Comment</label><br>\n<textarea id=\"t\" rows=\"3\" aria-describedby=\"info\"></textarea>\n<p id=\"info\">20 left</p>\n\n<script>\nconst field = document.querySelector('#t');\nconst info = document.querySelector('#info');\n\nfield.addEventListener('input', () => {\n  // your code\n});\n</script>", solution: "<style>\n  .near { color: darkorange; }\n  .over { color: red; font-weight: bold; }\n</style>\n\n<label for=\"t\">Comment</label><br>\n<textarea id=\"t\" rows=\"3\" aria-describedby=\"info\"></textarea>\n<p id=\"info\">20 left</p>\n\n<script>\nconst field = document.querySelector('#t');\nconst info = document.querySelector('#info');\nconst seg = new Intl.Segmenter('en', { granularity: 'grapheme' });\n\nfield.addEventListener('input', () => {\n  const left = 20 - [...seg.segment(field.value)].length;\n  info.textContent = left < 0 ? -left + ' too many' : left + ' left';\n  info.className = left < 0 ? 'over' : left <= 5 ? 'near' : '';\n});\n</script>" } }
    ],
    mistakes: [
      { wrong: 'A second state for the number.', right: 'Calculate it from the text.' },
      { wrong: '`.length` counts characters.', right: 'It counts code units. A thumbs-up counts 2. Use `Intl.Segmenter`.' },
      { wrong: '`maxLength` for a long comment.', right: 'It cuts off pasted texts silently. Let the user go over the limit and show it.' },
      { wrong: 'The visible counter as a live region.', right: 'It speaks at every key press. Use a second text that waits.' },
      { wrong: 'Red as the only sign.', right: 'Also change the words: "12 too many".' }
    ],
    say: [
      'I keep only the text in the state and calculate how many characters are left. For counting I use Intl.Segmenter, because length counts an emoji as two or more.',
      'I prefer a soft limit. The user may go over it, sees how many are too many, and cannot send. A hard limit cuts off pasted text without a word.',
      'The counter is connected to the field with aria-describedby. For announcements there is a separate hidden status that speaks only near the limit and after a pause. And the server counts again, in the same way.'
    ],
    follow: [
      ['What if the server counts bytes?', 'Then I count bytes too: `new TextEncoder().encode(text).length`. The number on the page and the check must fit together.'],
      ['How do you test the announcement?', 'With fake timers: type, check that nothing is there yet, move the clock by one second, and check the text.'],
      ['Would you disable the button?', 'I would rather leave it active and explain what is wrong. A grey button does not tell anybody why.'],
      ['How do you keep the text if the user closes the page by accident?', 'I save a draft in `localStorage` after a short pause.'],
      ["Why is `'😀'.length` 2?", 'JavaScript stores text in units of 16 bits. The number of this emoji does not fit into one unit, so it takes two.']
    ],
    quiz: [
      ['How many states does the counter itself need?', 'One: the text.'],
      ["What does `'👍'.length` give?", '2.'],
      ['Which browser function counts what people see?', '`Intl.Segmenter` with `grapheme`.'],
      ['What is the disadvantage of `maxLength` when pasting?', 'It cuts off the text silently.'],
      ['Which attribute connects the counter with the field?', '`aria-describedby`.'],
      ['Why does the spoken text wait for a second?', 'So that it does not talk at every key press.'],
      ['Which way of counting does `maxLength` use?', 'Code units, like `.length`. So an emoji counts at least double.']
    ],
    takeaways: [
      'Only the text is state. Calculate the rest.',
      '`.length` is not the number of visible characters.',
      'Soft limit for texts, hard limit for codes.',
      'State in words and not only in colour.',
      'Speak rarely: near the limit and after a pause.'
    ],
    figures: [
      {
        id: 'derive', viewBox: '0 0 360 160', title: 'One state, three calculated values',
        desc: 'The text is state. From it follow the number left, whether it is too long, and the message.',
        caption: 'Only the text is stored. Everything else always fits to it.',
        svg: `${B(110, 8, 140, 48, 'f-yellow', 'text', 'state')}${A('M140 60 L70 94')}${A('M180 60 V94')}${A('M220 60 L290 94')}${B(6, 98, 108, 50, 'f-blue', 'left', '12')}${B(126, 98, 108, 50, 'f-blue', 'over', 'false')}${B(246, 98, 108, 50, 'f-blue', 'message', '12 left')}`
      },
      {
        id: 'states', viewBox: '0 0 360 110', title: 'The three states',
        desc: 'ok: 57 left. near: 8 left. over: 12 too many.',
        caption: 'Colour and words change together.',
        svg: `${B(6, 14, 108, 60, 'f-green', '57 left', 'ok')}${B(126, 14, 108, 60, 'f-yellow', '8 left', 'near')}${B(246, 14, 108, 60, 'f-red', '12 too many', 'over')}${T(180, 100, 'typing', 'd-dim d-small d-mid')}${A('M210 96 H350')}`
      }
    ],
    demos: [
      {
        title: 'The finished field',
        intro: 'The limit is 30. Type a little, use an emoji, and go over the limit. Below you see what is read aloud.',
        markup: `<div class="demo-controls"><label>Comment <textarea class="cc-t" rows="3" aria-describedby="cc-info"></textarea></label></div><div class="demo-stage"><p id="cc-info" class="cc-i"></p><p>.length: <b class="cc-l"></b></p><p>Read aloud: <b class="cc-s" role="status"></b></p></div><p class="demo-readout cc-r" aria-live="off"></p>`,
        css: '.cc-t{width:100%;box-sizing:border-box}.cc-i.near{color:var(--accent)}.cc-i.over{color:var(--bad);font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s); let t;
          const count = s => typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s)].length : [...s].length;
          function draw() {
            const s = $('.cc-t').value, left = 30 - count(s), m = left < 0 ? -left + ' too many' : left + ' left';
            $('.cc-i').textContent = m; $('.cc-i').className = 'cc-i ' + (left < 0 ? 'over' : left <= 10 ? 'near' : ''); $('.cc-l').textContent = s.length; $('.cc-t').setAttribute('aria-invalid', left < 0);
            $('.cc-r').textContent = left < 0 ? 'Going over is allowed, sending is not.' : left <= 10 ? 'Near the limit: after a pause, this is also read aloud.' : 'There is enough space. Nothing is read aloud.';
            clearTimeout(t); t = setTimeout(() => { $('.cc-s').textContent = left <= 10 ? m : ''; }, 1000);
          }
          $('.cc-t').addEventListener('input', draw); draw();
        },
        read: 'Type quickly near the limit: the line "Read aloud" stays still, and changes only when you stop.'
      }
    ],
    prereqs: [['controlled-vs-uncontrolled', 'who holds the text of a field'], ['useeffect-deps-cleanup', 'the timer for the announcement'], ['accessibility-basics', 'names, descriptions and announcements']],
    related: ['counter-quantity-stepper', 'toggle-switch', 'html-forms', 'accessibility-basics', 'react-basics'],
    staff: [
      'Share one counting function between page, server and tests.',
      'Check the database unit for the column.',
      'Keep the typed words safe.',
      'Translate whole sentences with plural forms.'
    ],
    sources: [
      ['MDN: textarea element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/textarea'],
      ['MDN: maxlength attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/maxlength'],
      ['MDN: Intl.Segmenter', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter'],
      ['MDN: setCustomValidity', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/setCustomValidity'],
      ['HTML Standard: the textarea element', 'https://html.spec.whatwg.org/multipage/form-elements.html#the-textarea-element'],
      ['MDN: field-sizing', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/field-sizing'],
      ['Web platform status: field-sizing', 'https://webstatus.dev/features/field-sizing'],
      ['Web platform status: Intl.Segmenter', 'https://webstatus.dev/features/intl-segmenter']
    ],
    portal: { good: ['One state for the text; count graphemes with `Intl.Segmenter` during rendering. Soft limit with words, `aria-invalid` and custom validity.', 'Counter in `aria-describedby`; a separate status speaks after a pause near the end. The server counts again the same way.'], code: { lang: 'jsx', tags: ['react', 'machine coding', 'unicode'], src: 'const seg = new Intl.Segmenter(undefined, { granularity: \'grapheme\' });\nconst left = max - [...seg.segment(text)].length;' } },
  });
})();
