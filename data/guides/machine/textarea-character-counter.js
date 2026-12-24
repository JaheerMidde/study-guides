(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the plaque text on the left, the counter, and what is spoken.
  const fr = (lines, used, msg, spoken, k = 'd-text', box = 'f-grey') => `${T(20, 20, 'the textarea', S)}<rect class="${box}" x="14" y="28" width="392" height="92" rx="8"/>${lines.map((l, i) => T(26, 52 + i * 24, l, 'd-small d-text')).join('')}
    ${B(424, 28, 282, 44, box, [`${used} of 60 used`, 'd-mono'])}${B(424, 76, 282, 44, box, [msg, k])}${T(20, 146, 'spoken by the screen reader', S)}${B(14, 154, 692, 34, 'f-none d-dash', [spoken, spoken === 'nothing' ? 'd-dim' : 'd-good'])}`;

  registerGuide('textarea-character-counter', {
    schema: 2,
    id: 'textarea-character-counter', track: 'machine', order: 3, level: 'Easy',
    title: 'Textarea with Character Counter',
    concepts: ['react', 'forms', 'accessibility', 'unicode', 'machine coding'],
    build: {
      time: '20 min',
      needs: [
        'Live count of characters left',
        'Clear state near and past the limit',
        'Counts emoji the way people do',
        'Screen readers hear the limit without being flooded'
      ]
    },
    verified: '2026-12-24',
    goal: 'A town lets people order a small brass plaque for a park bench. The engraver can fit 60 characters. By the end of this guide you will be able to build the box where the words are typed, in React: a textarea that shows how many characters are left, counts an emoji as one, warns near the end and past it, speaks to screen readers without talking at every key, and grows with the text.',
    question: ['Textarea with Character Counter.'],
    ask: [
      'Build a textarea with a **character counter** and a limit.',
      'What is **one character**? Does an emoji count as one?',
      'Would you **block** typing at the limit, or let people go over it?',
      'How does a **screen reader** user learn how much room is left?'
    ],
    plain: 'A box for writing, and a line under it that says how much room is left. It must count like a person counts, and it must not interrupt while somebody writes.',
    expects: [
      'That you work the count out from the text, and keep **one** state.',
      'That you know `length` does **not** count what people see.',
      'That you choose between a **hard** and a **soft** limit, and say why.',
      'That you make the state visible in **words**, not only in colour.',
      'That the screen reader hears **little**, and at the right time.'
    ],
    words: [
      ['Textarea', 'A field for text with several lines.'],
      ['Hard limit', 'The field refuses more text once it is full.'],
      ['Soft limit', 'The field accepts more text and shows that it is too long.'],
      ['`maxlength`', 'The HTML attribute for a hard limit on the number of UTF-16 code units.'],
      ['Code unit', 'A piece of 16 bits. `length` counts these.'],
      ['Code point', 'One number of the Unicode list, such as the one for a letter or a single emoji part.'],
      ['Grapheme cluster', 'What a person sees as one character, which may be made of several code points.'],
      ['`Intl.Segmenter`', 'A built-in tool that splits text into graphemes, words or sentences.'],
      ['Derived value', 'Something worked out from state during rendering, and not stored.'],
      ['Live region', 'A place on the page whose changes a screen reader reads out.'],
      ['Description', 'Extra text read after the label, joined with `aria-describedby`.'],
      ['Constraint validation', 'The browser checks of a form field, which can stop it from being sent.'],
      ['Byte', 'The unit that storage and network limits use. An emoji needs several.'],
      ['Debounce', 'Waiting until nothing new has happened for a while, before acting.']
    ],
    prereqs: [['react-basics', 'state, props and events in React'], ['html-forms', 'textarea, labels and what a form sends'], ['accessibility-basics', 'names, descriptions and announcements']],
    analogy: {
      title: 'the engraver and the brass plate',
      paras: [
        'An engraver cuts letters into a brass plate on a park bench. There is room for **60**. A small tree counts as one mark, because the engraver cuts one little picture. The engraver does not care that your computer stores it in two or eight pieces.',
        'A good engraver does not tear your paper when you write one word too many. You hear "that is one too long" and you decide what to cut. A bad one quietly cuts off the end. And while you are still writing, a good engraver does not call out the number after every letter, but waits until you stop, and speaks up only when you are close to the end.'
      ]
    },
    figures: [
      {
        id: 'counts', viewBox: '0 0 720 250', title: 'One family, four different numbers',
        desc: 'The family emoji is one visible character. It is made of five code points: a man, a joiner, a woman, a joiner and a girl. In UTF-16 it takes 8 code units, which is what length returns. In UTF-8 it takes 18 bytes. As a grapheme cluster it counts as 1.',
        caption: 'The same text is **1**, **5**, **8** or **18**. Say which one your limit means.',
        svg: `${B(280, 14, 160, 58, 'f-yellow', ['👨‍👩‍👧', 'd-title'], ['what you see', S])}
          ${[['👨', 'man'], ['ZWJ', 'joiner'], ['👩', 'woman'], ['ZWJ', 'joiner'], ['👧', 'girl']].map(([a, b], i) => B(60 + i * 124, 100, 108, 52, 'f-grey', [a, i % 2 ? M : 'd-title'], [b, S])).join('')}
          ${A('M360 74 V96')}
          ${[['graphemes: 1', 'f-green'], ['code points: 5', 'f-blue'], ['UTF-16 units: 8', 'f-red'], ['UTF-8 bytes: 18', 'f-purple']].map(([t, k], i) => B(12 + i * 176, 190, 168, 44, k, [t, 'd-bold d-small d-text'])).join('')}${T(360, 176, 'count the same text four ways', S + ' d-mid')}`
      },
      {
        id: 'cut', viewBox: '0 0 720 210', title: 'What maxlength does to an emoji',
        desc: 'With maxlength 5, the text abc followed by the family emoji needs 11 code units. Chrome kept abc and the man, 5 units, and dropped the rest. The family turned into one man.',
        caption: 'Tried in Chrome: the limit cut **between the people** of one emoji.',
        svg: `${T(12, 24, 'pasted text', S)}${['a', 'b', 'c'].map((c, i) => B(12 + i * 52, 34, 44, 40, 'f-grey', [c, M])).join('')}${B(168, 34, 200, 40, 'f-yellow', ['👨‍👩‍👧 (8 units)', 'd-small d-text'])}${T(390, 60, '3 + 8 = 11 units', 'd-dim')}
          ${A('M190 82 V118', '-bad')}${T(206, 106, 'maxlength="5"', 'd-mono d-small d-bad')}
          ${T(12, 132, 'what is left', S)}${['a', 'b', 'c'].map((c, i) => B(12 + i * 52, 142, 44, 40, 'f-grey', [c, M])).join('')}${B(168, 142, 60, 40, 'f-red', ['👨', 'd-small d-text'])}${T(250, 168, '3 + 2 = 5 units: a man, alone', 'd-bad')}`
      },
      {
        id: 'derived', viewBox: '0 0 720 210', title: 'One state, many answers',
        desc: 'The only state is the text. During each render the count of characters left is worked out. From it follow the message, the warning class, the invalid mark and the text that may be spoken.',
        caption: 'Store the **text**. Work out everything else, so it can never be out of step.',
        svg: `${B(20, 80, 160, 56, 'f-blue', ['text (state)', 'd-bold'], ['"In memory…"', M])}${A('M182 108 H238')}${B(244, 80, 160, 56, 'f-yellow', ['left', 'd-bold'], ['60 − count', M])}
          ${[['message', '"14 characters left"', 16], ['class', 'is-near / is-over', 64], ['aria-invalid', 'left &lt; 0', 112], ['spoken text', 'later, when near', 160]].map(([a, b, y]) => `${B(480, y, 228, 40, 'f-grey', [`${a}: ${b}`, 'd-small d-text'])}${A(`M406 108 L474 ${y + 20}`)}`).join('')}`
      },
      {
        id: 'quiet', viewBox: '0 0 720 200', title: 'When does it speak?',
        desc: 'A time line. Six key presses follow each other quickly. Each one cancels the waiting timer and starts a new one of one second. Only one second after the last key, and only when ten or fewer characters are left, the message is spoken once.',
        caption: 'A timer is restarted at **every** key, so the screen reader hears one sentence after a **pause**.',
        svg: `${L('M20 120 H700')}${[60, 110, 160, 210, 260, 310].map(x => `${B(x - 16, 98, 32, 44, 'f-grey', ['key', S])}`).join('')}${T(186, 80, 'typing: each key restarts the 1 second timer', 'd-dim d-mid')}
          ${L('M326 120 V150', ' d-dash')}${L('M576 120 V150', ' d-dash')}${T(451, 166, '1 second of silence', 'd-warn d-mid')}${L('M326 150 H576')}
          ${B(560, 40, 150, 48, 'f-green', ['speaks once', 'd-bold'], ['"1 character left"', S])}${A('M576 120 V94', '-good')}${T(186, 188, 'only if 10 or fewer are left', S + ' d-mid')}`
      },
      {
        id: 'newline', viewBox: '0 0 720 210', title: 'A line break, in the page and on the wire',
        desc: 'In the textarea value a line break is one character, line feed. When the browser sends a form itself, it becomes two characters, carriage return and line feed. As a grapheme it is still one, but length and code points count two. The server turns it back into one before it counts or stores the text.',
        caption: 'Graphemes count `\\r\\n` as **one**, `length` as **two**. Turn it into `\\n` first, and every count agrees.',
        svg: `${B(12, 30, 200, 64, 'f-blue', ['in the page', 'd-bold'], ['"a\\nb": length 3', M])}${A('M214 62 H288')}${T(251, 52, 'send', S + ' d-mid')}
          ${B(294, 30, 200, 64, 'f-red', ['on the wire', 'd-bold'], ['"a\\r\\nb": length 4', M])}${A('M496 62 H514')}${B(520, 30, 188, 64, 'f-green', ['server', 'd-bold'], ['normalise: 3', M])}
          ${T(360, 138, 'if the server uses length and counts 4 where the page counted 3,', 'd-dim d-mid')}${T(360, 162, 'a text that fits in the page is refused by the server', 'd-bad d-mid')}`
      }
    ],
    steppers: [{
      id: 'writing', viewBox: '0 0 720 196', title: 'Writing the plaque',
      desc: 'Seven frames. The person writes In memory of Rosa Lind, then a second line and a tree. The count goes from 60 left to 37, 16 and 14. More words bring it to 1 left, and after a pause this is spoken. A family emoji makes it one too many. Removing some words leaves 12 characters free.',
      svg: `<g class="step-frame" data-caption="Step 1: the box is empty. All 60 characters are free. Nothing is spoken, because there is nothing to warn about.">${fr(['(empty)'], 0, '60 characters left', 'nothing')}</g>
        <g class="step-frame" data-caption="Step 2: they type the first line. 23 characters are used, so 37 are left. Still far from the limit, so still silent.">${fr(['In memory of Rosa Lind,'], 23, '37 characters left', 'nothing')}</g>
        <g class="step-frame" data-caption="Step 3: Enter and the second line. The line break counts as one, so 44 are used and 16 are left.">${fr(['In memory of Rosa Lind,', 'who loved this view.'], 44, '16 characters left', 'nothing')}</g>
        <g class="step-frame" data-caption="Step 4: a space and a tree. It counts as one, so 46 are used, although length says 47. 14 are left.">${fr(['In memory of Rosa Lind,', 'who loved this view. 🌳'], 46, '14 characters left', 'nothing')}</g>
        <g class="step-frame" data-caption="Step 5: a third line. 59 are used and 1 is left. After one second without a key, the screen reader hears it.">${fr(['In memory of Rosa Lind,', 'who loved this view. 🌳', 'We miss her.'], 59, '1 character left', '"1 character left"', 'd-warn', 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 6: they add a space and a family. That is 2 more, so 61. The text stays, the field is marked invalid, and after a pause it says that 1 is too many.">${fr(['In memory of Rosa Lind,', 'who loved this view. 🌳', 'We miss her. 👨‍👩‍👧'], 61, '⚠ 1 character too many', '"1 character too many"', 'd-bad', 'f-red')}</g>
        <g class="step-frame" data-caption="Step 7: they delete the words We miss her, and keep the family. 48 are used and 12 are left. That is not near the limit, so nothing is spoken.">${fr(['In memory of Rosa Lind,', 'who loved this view. 🌳 👨‍👩‍👧'], 48, '12 characters left', 'nothing')}</g>`
    }],
    bigPicture: [
      'It looks like the simplest task there is: a field, and a number under it. The interviewer chooses it to see whether you notice the small things. They are counting, the limit, and the noise for people who listen to the screen.',
      { figure: 'derived' },
      'There are four traps in this small task. The first is a second copy of the number that falls out of step. The second is that the computer and the person count differently. The third is a limit that silently destroys what somebody typed or pasted. The fourth is a screen reader that reads a number after every letter. Each of them has a short answer, and the rest of this guide takes them one at a time.',
      'Say your plan first. "The only state is the text. The number of characters left is worked out from it. I count what people see, I let them go over and show it, and I speak only near the end." That is the whole design, and you can say it in ten seconds.'
    ],
    stepsIntro: ['The plan for twenty minutes: the field and label (3 minutes), the count (4), the states near and over (4), the description and quiet announcement (5), the form and server check (2), and a test (2). Growing with the text is a single line of CSS, so add it at the end.'],
    steps: [
      {
        title: 'keep only the text',
        body: [
          'Hold the text in one state. Do **not** hold a second state for the count. Every extra copy is a chance for the two to disagree: somebody sets the text from a button or a saved draft and forgets the number.',
          'So work the number out in the body of the component: `const left = max - countCharacters(text)`. This runs at every render. For a plaque of 60 characters the cost is nothing. For a very long field you would measure first and only then use `useMemo`.',
          'The component can be controlled or uncontrolled, as in the counter and stepper guide: with a `value` prop the parent owns the text, and without it the component keeps its own, starting from `defaultValue`. The textarea itself is always controlled by React here, with `value` and `onChange`.'
        ]
      },
      {
        title: 'count what a person sees',
        body: [
          'A computer stores text as numbers. Unicode gives each letter and sign one number, a **code point**. JavaScript strings are stored in pieces of 16 bits, called code units, and a code point that does not fit in one piece takes two of them. Then several code points can join to make one visible sign: a man, a joiner, a woman, a joiner and a girl show as one family.',
          'In JavaScript `length` counts UTF-16 code units. A tree 🌳 has length 2. A family has length 8. Spreading the string, `[...text].length`, counts code points, which splits the family into 5. To get what people see, use `Intl.Segmenter` with `granularity: "grapheme"`.',
          { figure: 'counts' },
          { table: { title: 'The same text, counted', head: ['Text', '`length`', 'Code points', 'Graphemes', 'UTF-8 bytes'], rows: [['`tree 🌳`', '7', '6', '6', '9'], ['`👍🏽`', '4', '2', '1', '8'], ['`👨‍👩‍👧`', '8', '5', '1', '18'], ['`é` as one code point', '1', '1', '1', '2'], ['`é` as `e` plus an accent', '2', '2', '1', '3']], note: 'Run with Node 26 and Chrome 159. The last two rows look the same on screen.' } },
          '`Intl.Segmenter` is widely available according to webstatus.dev, so you do not need a library. It is built once, outside the component, and used many times. A form sends a line break as `\\r\\n`. The segmenter counts that pair as one, but `length` counts two, so the function turns it into `\\n` first and does not depend on the way of counting.',
          { callout: { kind: 'warn', paras: ['One grapheme can be very large: a letter followed by thousands of accent marks is still one. So a limit of 60 graphemes does **not** limit the size of the text. The server also needs a plain limit on the raw length, checked first.'] } }
        ]
      },
      {
        title: 'choose a soft limit',
        body: [
          'Ask the interviewer what the limit is for. Here it is a piece of brass, so the true rule is the number of marks. For a database column it might be a number of bytes, and for a text message a number of parts. The count you show should follow the true rule.',
          'The easy answer is `maxlength="60"`. The browser then refuses more text. It looks safe, but it has two problems. It counts code units, so it does not agree with your count. And when somebody **pastes** a long text, the end disappears without a word.',
          { figure: 'cut' },
          'In Chrome, a `maxlength` of 5 with `abc` and a family gave `abc👨`: the emoji was cut apart and left a single man. A plaque with such a mistake would be embarrassing. So let people go over, show it clearly, and stop the **form** instead of the typing.',
          'Pasting deserves its own check in your head. With a soft limit a pasted letter of 300 characters arrives whole, the count says "240 characters too many", and the person can cut it down where they like. With a hard limit it is cut at a place the person did not choose, often in the middle of a word, and nothing tells them that anything is missing. You need no `paste` handler for the soft version: pasting fires the same `change` event as typing.',
          'A hard limit is right when the data has a fixed size and pasting is unlikely, such as a code of 6 digits. Say which you choose and why. If you must use a hard limit on graphemes, cut in `onChange` with the segmenter and tell the person that text was removed, and take care with input methods that compose characters, such as those for Japanese.'
        ]
      },
      {
        title: 'show near and over in words',
        body: [
          'Use three states: far from the limit, near it (10 or fewer), and over it. The message says it in words: "14 characters left", "1 character too many". Watch the plural: "1 character", not "1 characters".',
          { stepper: 'writing' },
          'Choose the warning point with the limit in mind. 10 of 60 is one sixth, which gives a person time to plan the last words. For a limit of 2,000 you might warn at 100. Make it a prop, `warnAt`, so each form can choose.',
          'Colour helps, but it is not enough, because some people do not see the difference. So the words change, a warning sign is added when over, and the border becomes thicker. Mark the field with `aria-invalid="true"` when it is too long, and not before.'
        ]
      },
      {
        title: 'describe the field, and speak little',
        body: [
          'A screen reader user needs two things: to know the limit **before** writing, and to be warned **while** writing, without being disturbed. These are different jobs, so they use different tools.',
          'Join the textarea to the hint and the counter with `aria-describedby`. The attribute takes a list of ids, separated by spaces, and reads them in the order given: first the hint, then the count. When somebody reaches the field, the screen reader reads the label "Words for the plaque", then the hint, then the current count. So the person knows the rule **before** writing.',
          'But do not make the counter a live region. Then every key would speak a new number, over the letters that the person is typing. Use a second, hidden element with `role="status"`, and put text into it only when **both** are true: 10 or fewer are left, and no key has been pressed for 1 second.',
          { figure: 'quiet' },
          'The waiting is a debounce in an effect: each change of the message clears the old timer and starts a new one. The effect also checks that the field has the focus, so nothing is spoken on page load. The element is always in the page, and only its text changes.',
          { callout: { kind: 'warn', paras: ['Screen readers differ in how they read descriptions and status messages, and these were not tested with one for this guide. The numbers 10 and 1 second are choices. Try them with real users and change them.'] } }
        ]
      },
      {
        title: 'stop the form, and check on the server',
        body: [
          'The browser does not know about your grapheme limit. Tell it with `setCustomValidity`: a non-empty message marks the field invalid, and the browser then shows it and stops the form. An empty string means the field is fine. It is a change of the DOM, so it goes in an effect.',
          'The field is also `required`, so an empty plaque is refused by the browser with its own message. A text of only spaces passes `required`, so the server checks `trim()`. Do not add `noValidate` to the form unless you then show your own messages, or the browser will not stop anything.',
          'Keep the submit button enabled. A disabled button explains nothing, while a press on an enabled one shows the message and moves focus to the field.',
          { figure: 'newline' },
          'The browser check is only for comfort. Anybody can send a request without your page. The server must count again with the same function, after turning line breaks into one character. It also limits the raw length before the slow work, and refuses empty text.'
        ]
      },
      {
        title: 'let it grow, and test',
        body: [
          'The CSS property `field-sizing: content` makes the textarea as tall as its text. According to webstatus.dev it became available in all the main browsers in June 2026, so older browsers will ignore it and keep the size from `rows`. That is acceptable, as the field still scrolls and can be resized.',
          'With this property `rows` no longer sets the height, so give a `min-height`, and a `max-height` after which the field scrolls. In the test page the height went from 72 pixels, when empty, to 116 with six lines, and stopped at 192. For older browsers you could set the height from `scrollHeight` in a script, if the design needs it.',
          'In the tests, the changes are made with `fireEvent.change`, which gives the field a whole text at once. That is close to a paste. To test the timing of the announcement, use the fake timers of the test runner, move the clock by 900 milliseconds and check that nothing was said, then by 100 more and check the sentence. A test in jsdom cannot show growing, colours or what a screen reader says, so look at those in a browser.',
          { table: { title: 'What a test should cover', head: ['Case', 'Expected'], rows: [['The plaque with the tree', '14 characters left, not 13'], ['Two over', 'Invalid, and the text is not cut'], ['A pause near the end', 'Spoken once'], ['Typing far from the end', 'Silent'], ['A line break from a form', 'Counted as one on the server'], ['A giant grapheme', 'Refused by the raw limit']] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to say while you type' },
      { ordered: ['"One state, the text. The count is derived."', '"I count graphemes, so an emoji is one."', '"A soft limit, so pasted text is never cut."', '"The counter is a description; a separate quiet region speaks."', '"The server counts again with the same function."'] }
    ],
    staffIntro: 'A staff-level answer widens the view from the field to the whole product.',
    staffPoints: [
      { title: 'One counting rule for every place', body: [
        'The page, the server and the database must agree. A database column has its own unit, often code points or bytes, so a text that fits in 60 graphemes may still be too big for the column. Write the rule down, share the function, and test it with the same list of strings in all places. Normalise text to one Unicode form if you compare or search it, as the two ways of writing `é` show.'
      ] },
      { title: 'Count is not width', body: [
        'The engraver cares about width. Sixty narrow letters take less room than sixty wide ones, and an emoji is wider than an i. If the limit is about space, measure the text with the real font, or give the limit as lines and characters per line, and show a preview of the plate.'
      ] },
      { title: 'Do not lose the words', body: [
        'Somebody may spend ten minutes on these words. Save a draft in `sessionStorage`, warn before leaving a changed form, and keep the text when the server answers with an error. Never clear a long field because one check failed.'
      ] },
      { title: 'Translate the whole sentence', body: [
        '"1 character" and "2 characters" differ, and other languages have more forms than two. Use `Intl.PluralRules` or your translation library, and translate whole sentences, not single words that are glued together. A count of characters also means something different for Chinese or Japanese writing, so the number may need to change per language.'
      ] }
    ],
    walks: [
      { label: 'count.js and counted-textarea.jsx: the component', lang: 'jsx', code: "// count.js\nconst segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });\n\n// What a person sees as one character counts as one. A form may send a line\n// break as CR and LF. That pair is one grapheme, but two for length.\nexport function countCharacters(text) {\n  return [...segmenter.segment(text.replace(/\\r\\n?/g, '\\n'))].length;\n}\n\n// counted-textarea.jsx\nimport { useEffect, useId, useRef, useState } from 'react';\nimport './plaque.css';\nimport { countCharacters } from './count';\n\nconst plural = n => `${n} ${n === 1 ? 'character' : 'characters'}`;\n\nexport function CountedTextarea({ label, hint, max, value, defaultValue = '',\n    onChange, warnAt = 10, delay = 1000, ...textareaProps }) {\n  const id = useId();\n  const [ownText, setOwnText] = useState(defaultValue);\n  const text = value === undefined ? ownText : value;\n\n  // Worked out at every render. There is no second state for the count.\n  const left = max - countCharacters(text);\n  const near = left <= warnAt;\n  const message = left < 0 ? `${plural(-left)} too many` : `${plural(left)} left`;\n\n  const field = useRef(null);\n  const [spoken, setSpoken] = useState('');\n\n  // Tell the form that a text over the limit is not acceptable.\n  useEffect(() => {\n    field.current.setCustomValidity(left < 0 ? `Please remove ${plural(-left)}.` : '');\n  }, [left]);\n\n  // Speak only near the limit, and only after a pause in typing.\n  useEffect(() => {\n    const timer = setTimeout(() => {\n      const typing = document.activeElement === field.current;\n      setSpoken(near && typing ? message : '');\n    }, delay);\n    return () => clearTimeout(timer);\n  }, [near, message, delay]);\n\n  return (\n    <div className={`counted${left < 0 ? ' is-over' : near ? ' is-near' : ''}`}>\n      <label htmlFor={id}>{label}</label>\n      <p id={`${id}-hint`}>{hint}</p>\n      <textarea {...textareaProps} id={id} ref={field} rows={3} value={text}\n        aria-describedby={`${id}-hint ${id}-count`} aria-invalid={left < 0}\n        onChange={event => {\n          setOwnText(event.target.value);\n          onChange?.(event.target.value);\n        }} />\n      <p id={`${id}-count`} className=\"count\">\n        {left < 0 && <span aria-hidden=\"true\">⚠ </span>}\n        {message}\n      </p>\n      <p role=\"status\" className=\"visually-hidden\">{spoken}</p>\n    </div>\n  );\n}",
        notes: [
          'The only state about the text is `ownText`; `left`, `near` and `message` are derived.',
          '`setCustomValidity` lets the form refuse a text that is too long, without cutting it.',
          'The timer is cleared and restarted whenever the message changes, so only a pause lets it speak.',
          '`rows={3}` is the start size where growing is not supported.',
          'There is no `maxlength`, on purpose.'
        ] },
      { label: 'plaque-form.jsx and check-plaque.js: the parent and the server', lang: 'jsx', code: "// plaque-form.jsx\nimport { useState } from 'react';\nimport { CountedTextarea } from './counted-textarea';\n\nexport const LIMIT = 60; // what fits on the brass plaque\n\nexport function PlaqueForm({ onOrder }) {\n  const [text, setText] = useState('');\n\n  function order(event) {\n    event.preventDefault(); // the browser has already checked validity\n    onOrder(text);\n  }\n\n  return (\n    <form onSubmit={order}>\n      <CountedTextarea name=\"plaque\" required\n        label=\"Words for the plaque\"\n        hint={`At most ${LIMIT} characters. An emoji counts as one.`}\n        max={LIMIT} value={text} onChange={setText} />\n      <button>Order plaque</button>\n    </form>\n  );\n}\n\n// check-plaque.js: runs on the server, with the same count as the page\nimport { countCharacters } from './count.js';\n\nexport function checkPlaque(input) {\n  if (typeof input !== 'string') return 'Missing text.';\n  if (input.length > 1000) return 'Much too long.'; // before the costly work\n  const text = input.replace(/\\r\\n?/g, '\\n');\n  if (text.trim() === '') return 'Write something for the plaque.';\n  if (countCharacters(text) > 60) return 'At most 60 characters fit.';\n  return null; // fine\n}",
        notes: [
          'The form holds the text, so the parent can clear it or fill it from a draft.',
          'The submit handler runs only when the browser found every field valid.',
          'The server checks the type and the raw length first, so a huge input costs little.',
          'Both sides import the same `countCharacters`.'
        ] },
      { label: 'plaque.css: growing and states', lang: 'css', code: ".counted textarea {\n  field-sizing: content;       /* grow with the text where supported */\n  min-height: 4.5em;           /* because rows=\"3\" is then ignored */\n  max-height: 12em;            /* then it scrolls */\n  width: 100%;\n  box-sizing: border-box;\n  border: 2px solid #555;\n  font: inherit;\n}\n.counted textarea:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }\n\n.is-near .count { color: #8a4b00; font-weight: 700; }\n.is-over .count { color: #b91c1c; font-weight: 700; }\n.is-over textarea { border-color: #b91c1c; border-width: 4px; }\n\n.visually-hidden {\n  position: absolute; width: 1px; height: 1px; overflow: hidden;\n  clip-path: inset(50%); white-space: nowrap;\n}",
        notes: [
          '`field-sizing: content` is one line; the limits above and below keep the layout calm.',
          'The over state is a thicker border and bold text, not only red.',
          'The hidden class keeps the status message out of sight but readable.',
          'In forced colours your reds are replaced. The words and the thicker border remain.'
        ] },
      { label: 'counted-textarea.test.jsx: the rules that must stay', lang: 'jsx', code: "// @vitest-environment jsdom\nimport { afterEach, expect, test, vi } from 'vitest';\nimport { act, cleanup, fireEvent, render, screen } from '@testing-library/react';\nimport { countCharacters } from './count';\nimport { CountedTextarea } from './counted-textarea';\nimport { checkPlaque } from './check-plaque';\n\nafterEach(() => { cleanup(); vi.useRealTimers(); });\n\nconst plaque = 'In memory of Rosa Lind,\\nwho loved this view. 🌳';\nconst family = '👨‍👩‍👧';\n\ntest('count what a person sees', () => {\n  expect(plaque.length).toBe(47);\n  expect(countCharacters(plaque)).toBe(46);\n  expect(family.length).toBe(8);\n  expect(countCharacters(family)).toBe(1);\n  expect(countCharacters('a\\r\\nb')).toBe(3);\n});\n\nconst show = () => render(<CountedTextarea label=\"Words\" hint=\"At most 60.\" max={60} />);\nconst box = () => screen.getByRole('textbox', { name: 'Words' });\nconst type = text => fireEvent.change(box(), { target: { value: text } });\n\ntest('the count follows the text, and too long is invalid', () => {\n  show();\n  type(plaque);\n  expect(screen.getByText('14 characters left')).toBeTruthy();\n  type(`${plaque}\\nWe miss her. ${family}`);\n  expect(box().getAttribute('aria-invalid')).toBe('true');\n  expect(box().validationMessage).toBe('Please remove 1 character.');\n  expect(box().maxLength).toBe(-1); // nothing is cut off\n});\n\ntest('it speaks once, after a pause, and only near the limit', () => {\n  vi.useFakeTimers();\n  show();\n  const status = screen.getByRole('status');\n  box().focus();\n  type(plaque);\n  act(() => vi.advanceTimersByTime(2000));\n  expect(status.textContent).toBe(''); // 14 left: quiet\n  type(`${plaque}\\nWe miss her`);\n  act(() => vi.advanceTimersByTime(900));\n  expect(status.textContent).toBe(''); // still typing\n  act(() => vi.advanceTimersByTime(100));\n  expect(status.textContent).toBe('2 characters left');\n});\n\ntest('the server applies the same rule', () => {\n  expect(checkPlaque(plaque.replace('\\n', '\\r\\n'))).toBeNull();\n  expect(checkPlaque('a'.repeat(61))).toBe('At most 60 characters fit.');\n  expect(checkPlaque('a' + '\\u0301'.repeat(5000))).toBe('Much too long.');\n});",
        notes: [
          'These four tests pass with React 19.3.1, Vitest 5.1.2 and Testing Library in jsdom.',
          '`fireEvent.change` is used because it sets a whole text at once, with line breaks.',
          'Fake timers check the silence at 900 ms and the sentence at 1000 ms.',
          'The server function is tested with the same texts.'
        ] },
      { label: 'before.jsx: the usual mistakes, three in one', lang: 'jsx', code: "// before.jsx: three common mistakes in one small component\nimport { useState } from 'react';\n\nexport function CounterBefore() {\n  const [text, setText] = useState('');\n  const [left, setLeft] = useState(60); // 1: a second copy of a fact\n\n  return (\n    <>\n      <textarea value={text} maxLength={60}  /* 2: cuts pasted text */\n        onChange={event => {\n          setText(event.target.value);\n          setLeft(60 - event.target.value.length); // 3: counts UTF-16 units\n        }} />\n      <p aria-live=\"polite\">{left} characters left</p> {/* talks at every key */}\n    </>\n  );\n}",
        notes: [
          'The second state goes wrong as soon as the text is set from outside.',
          '`maxLength` cuts. The whole plaque with the family is 69 code units, and this field, tried in Chrome, kept 60 of them: the space and the family were gone.',
          'The count then shows "0 characters left", while a person counts 59.',
          'The live region is updated at every key, so it may talk all the time.'
        ] }
    ],
    demos: [
      {
        title: 'Write the plaque',
        intro: 'The finished field, rebuilt in plain JavaScript. Type, paste or press the button, then press Order. Watch the line for spoken messages, which is shown here but hidden in the real component.',
        markup: `<form class="pq-form"><label for="pq-text">Words for the plaque</label><p id="pq-hint">At most 60 characters. An emoji counts as one.</p><textarea id="pq-text" class="pq-text" rows="3" required aria-describedby="pq-hint pq-count"></textarea><p id="pq-count" class="pq-count"></p><div class="demo-controls"><button type="button" class="pq-fill">Put in the example</button><button type="button" class="pq-clear">Clear</button><button type="submit">Order plaque</button></div></form><p>Spoken: <span class="demo-readout pq-read" aria-live="polite"></span></p><p class="pq-result"></p>`,
        css: '.pq-text{width:100%;box-sizing:border-box;min-height:4.5em;max-height:12em;field-sizing:content;border:2px solid #9ca3af;background:transparent;color:inherit;font:inherit;padding:6px}.pq-form label{font-weight:700}.pq-form.is-near .pq-count{color:#fbbf24;font-weight:700}.pq-form.is-over .pq-count{color:#f87171;font-weight:700}.pq-form.is-over .pq-text{border-width:4px;border-color:#f87171}:root[data-theme="light"] .pq-form.is-near .pq-count{color:#8a4b00}:root[data-theme="light"] .pq-form.is-over .pq-count{color:#b91c1c}:root[data-theme="light"] .pq-form.is-over .pq-text{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), form = $('.pq-form'), field = $('.pq-text'), seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
          const count = t => [...seg.segment(t.replace(/\r\n?/g, '\n'))].length, plural = n => n + (n === 1 ? ' character' : ' characters');
          let timer;
          function paint(typing) {
            const left = 60 - count(field.value), message = left < 0 ? plural(-left) + ' too many' : plural(left) + ' left';
            form.classList.toggle('is-near', left >= 0 && left <= 10); form.classList.toggle('is-over', left < 0);
            field.setAttribute('aria-invalid', String(left < 0)); field.setCustomValidity(left < 0 ? 'Please remove ' + plural(-left) + '.' : '');
            G.put($('.pq-count'), (left < 0 ? '⚠ ' : '') + message);
            clearTimeout(timer);
            if (!typing) return;
            timer = setTimeout(() => G.put($('.pq-read'), left <= 10 ? message : ''), 1000);
          }
          const set = text => { field.value = text; G.put($('.pq-read'), ''); G.put($('.pq-result'), ''); paint(false); };
          field.addEventListener('input', () => { G.put($('.pq-result'), ''); paint(true); });
          form.addEventListener('submit', e => { e.preventDefault(); G.put($('.pq-result'), 'Ordered: ' + count(field.value) + ' characters.'); });
          form.addEventListener('invalid', () => G.put($('.pq-result'), 'Not sent: ' + field.validationMessage), true);
          $('.pq-fill').addEventListener('click', () => set('In memory of Rosa Lind,\nwho loved this view. 🌳'));
          $('.pq-clear').addEventListener('click', () => set(''));
          set('');
        },
        read: 'The count changes at every key, but the spoken line waits for one second without typing and fills only when 10 or fewer characters are left. Over the limit, nothing is cut, and Order shows the reason instead of sending.'
      },
      {
        title: 'How many characters is that?',
        intro: 'Choose a text or type your own. The table shows four ways of counting it. The second field has maxlength="5": paste a text into it to see what your browser keeps.',
        markup: `<div class="demo-controls"><label>Example <select class="hm-pick"><option value="tree">tree 🌳</option><option value="thumb">👍🏽</option><option value="family">👨‍👩‍👧</option><option value="flag">🇮🇳</option><option value="accent">é written as e plus accent</option></select></label><label>Text <input class="hm-text" type="text"></label></div><table><thead><tr><th scope="col">Way of counting</th><th scope="col">Result</th></tr></thead><tbody><tr><th scope="row">graphemes, what people see</th><td class="hm-g"></td></tr><tr><th scope="row">code points</th><td class="hm-c"></td></tr><tr><th scope="row">UTF-16 units (length)</th><td class="hm-u"></td></tr><tr><th scope="row">UTF-8 bytes</th><td class="hm-b"></td></tr></tbody></table><p><label>maxlength="5" <input class="hm-max" type="text" maxlength="5"></label></p><p class="demo-readout hm-read" aria-live="polite"></p>`,
        css: '.hm-text,.hm-max{font-size:1.1em}',
        js(root, G) {
          const $ = s => root.querySelector(s), seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
          const texts = { tree: 'tree 🌳', thumb: '\u{1F44D}\u{1F3FD}', family: '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}', flag: '\u{1F1EE}\u{1F1F3}', accent: 'e\u0301' };
          const sizes = t => [[...seg.segment(t)].length, [...t].length, t.length, new TextEncoder().encode(t).length];
          function show() {
            const t = $('.hm-text').value, v = sizes(t);
            ['.hm-g', '.hm-c', '.hm-u', '.hm-b'].forEach((s, i) => G.put($(s), String(v[i])));
            G.put($('.hm-read'), 'People see ' + v[0] + ', and length says ' + v[2] + '.');
          }
          $('.hm-pick').addEventListener('change', () => { $('.hm-text').value = texts[$('.hm-pick').value]; show(); });
          $('.hm-text').addEventListener('input', show);
          $('.hm-max').addEventListener('input', () => { const t = $('.hm-max').value; G.put($('.hm-read'), 'The limited field holds ' + sizes(t)[2] + ' of 5 units, ' + sizes(t)[0] + ' graphemes: "' + t + '".'); });
          $('.hm-text').value = texts.tree; show();
        },
        read: 'For the family the table shows 1, 5, 8 and 18. In the limited field, a long paste is cut after 5 code units in the browser tried here, which can break an emoji into its parts.'
      }
    ],
    mistakes: [
      { wrong: 'I keep a second state for the number of characters.', right: 'Work it out from the text during rendering. A stored copy goes wrong when the text changes elsewhere.' },
      { wrong: 'I count with `text.length`.', right: 'That counts code units. A family emoji gives 8. Count graphemes with `Intl.Segmenter`.' },
      { wrong: 'I set `maxlength` and I am done.', right: 'Pasted text is cut silently and emoji may be split. Prefer a soft limit with a clear message.' },
      { wrong: 'The counter is `aria-live`, so blind users hear it.', right: 'It then talks over every key. Speak after a pause and only near the end.' },
      { wrong: 'Red means over the limit.', right: 'Add words and a sign, and thicken the border. Colour alone is not seen by everybody.' },
      { wrong: 'The page counted, so the server can trust it.', right: 'Count again on the server with the same rule, and limit the raw length too.' },
      { wrong: 'The server counts the same as the page without any care.', right: 'A form may send a line break as `\\r\\n`, which is two for `length` and for code points. Turn it into `\\n` first, and count with the same function.' }
    ],
    say: [
      'The only state is the text, and the number left is derived from it. I count grapheme clusters with Intl.Segmenter, so an emoji is one for the user.',
      'I use a soft limit: typing and pasting are never cut, the message turns into "too many", the field gets aria-invalid and a custom validity, so the form refuses it.',
      'The hint and the counter are joined with aria-describedby. A separate status region speaks only when ten or fewer are left and the person has paused for a second.',
      'The server counts again with the same function after normalising line breaks, and limits the raw length, because one grapheme can be very long.'
    ],
    follow: [
      ['Would you ever use `maxlength`?', 'Yes, for data with a fixed shape and short size, such as a postcode or a code of 6 digits, where code units and characters are the same. For free text that people may paste, I avoid it.'],
      ['What if the designer wants the number of words?', 'Use the same `Intl.Segmenter` with `granularity: "word"` and count the parts that are words. Do not split on spaces, because Chinese and Japanese text has none.'],
      ['Should the count be shown while far from the limit?', 'It is a design choice. Showing it always teaches the limit. Some products show it only near the end. The description should still tell the limit before the person writes.'],
      ['How do you handle input methods that compose characters?', 'With a soft limit you do not need to care, because nothing is changed while typing. With a hard limit, wait for `compositionend` before cutting, or the half-written word breaks.'],
      ['Can the count differ between browsers?', 'The rules for graphemes come from Unicode, and newer versions add new emoji, so an old browser may count a new one as several. This is another reason why the server has the final word.']
    ],
    quiz: [
      ['What is `"👨‍👩‍👧".length`?', '8. It is one grapheme, 5 code points and 18 UTF-8 bytes.'],
      ['What did Chrome keep with `maxlength="5"` from `abc` plus the family?', '`abc👨`: 5 code units, so the family was split.'],
      ['A plaque says `In memory of Rosa Lind,` on one line and `who loved this view. 🌳` on the next. How many are left of 60?', '14. The count is 46, and the line break counts as one.'],
      ['When does the status region speak?', 'Only after 1 second without typing, and only when 10 or fewer are left or the limit is passed.'],
      ['Why is the counter in `aria-describedby`?', 'So it is read when the person reaches the field, without speaking at every key.'],
      ['Why limit the raw length on the server?', 'One grapheme can hold thousands of code units, so a grapheme limit does not limit the size.'],
      ['What does `setCustomValidity("")` mean?', 'That the field has no custom error any more.']
    ],
    takeaways: [
      'Store the text; derive the count.',
      'Count graphemes, not `length`.',
      'Soft limit for free text, so nothing is cut.',
      'Say near and over in words, not only in colour.',
      'Describe the field, and speak only after a pause near the end.',
      'Stop the form with `setCustomValidity`.',
      'The server counts again, the same way.',
      '`field-sizing: content` grows the field where supported.'
    ],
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
    portal: {
      good: [
        'One state for the text; count graphemes with `Intl.Segmenter` during rendering. Soft limit with words, `aria-invalid` and custom validity.',
        'Counter in `aria-describedby`; a separate status speaks after a pause near the end. The server counts again the same way.'
      ],
      code: { lang: 'jsx', tags: ['react', 'machine coding', 'unicode'], src: "const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });\nconst left = max - [...seg.segment(text)].length;" }
    }
  });
})();
