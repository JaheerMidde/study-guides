(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');

  registerGuide('regular-expressions', {
    schema: 3,
    id: 'regular-expressions',
    track: 'js',
    order: 39,
    level: 'Easy',
    title: 'Regular expressions: read and write the patterns you meet in frontend code',
    concepts: ['javascript', 'strings', 'regex'],
    verified: '2026-12-29',
    goal: 'After this guide you can read a typical regular expression piece by piece, write one to test, find or replace text, and know when not to use one.',
    ask: ['What do `\\d`, `+`, `^`, `$` and `()` mean in a pattern?', 'What is the difference between `test`, `match`, `matchAll` and `replace`?', 'What do the flags `g` and `i` change?', 'When is a regular expression the wrong tool?'],
    plain: 'I see things like `/^\\d{6}$/` in code reviews and I am afraid to touch them. How do I read them?',
    start: {
      know: 'You know strings and simple string methods such as `includes`.',
      need: 'A regular expression is a **tiny language for describing text**. Read it from left to right, one piece at a time. Each piece matches a small part of the text.'
    },
    words: [
      ['Regular expression', 'A pattern that describes text, such as "six digits". Often called regex.'],
      ['Character class', 'A set of characters that can match one position, such as `\\d` for any digit or `[aeiou]` for a vowel.'],
      ['Quantifier', 'A sign after a piece that says how many times it may appear: `+`, `*`, `?` or `{2,4}`.'],
      ['Anchor', 'A sign that matches a position, not a character: `^` is the start, `$` is the end.'],
      ['Group', 'Brackets `( )` that bundle pieces and remember what they matched.'],
      ['Flag', 'A letter after the closing slash that changes how the whole pattern works, such as `g` or `i`.']
    ],
    big: [
      { figure: 'read' },
      'Most patterns in frontend code do one of three jobs. They **check** a whole value (a PIN code), **find** parts of a text (all hashtags), or **replace** parts (spaces with dashes).'
    ],
    lesson: [
      {
        title: 'Your first pattern',
        body: [
          { word: ['Regular expression', 'Written between slashes: `/cat/`. `pattern.test(text)` answers true or false.'] },
          { play: { id: 'first', title: 'Try it: does the text contain the pattern?', task: 'Test "Concatenate". Then add the flag `i` after the last slash and test "CAT".', js: "const p = /cat/;\nconsole.log(p.test('my cat sleeps'));\nconsole.log(p.test('dog'));\nconsole.log(p.test('CAT'));" } },
          'Without extra signs, a pattern matches anywhere in the text, and it cares about upper and lower case.',
          { think: { q: 'Why is `/cat/.test(\'Concatenate\')` true?', a: 'The letters c, a, t appear one after the other inside the word. A pattern without anchors only needs to be found somewhere.' } }
        ]
      },
      {
        title: 'Classes: one position, many choices',
        body: [
          { word: ['Character class', 'Matches **one** character from a set.'] },
          { table: { title: 'Classes you will see most', head: ['Write', 'Matches one'], rows: [['`\\d`', 'digit 0 to 9'], ['`\\w`', 'letter, digit or `_`'], ['`\\s`', 'space, tab or line break'], ['`.`', 'any character except a line break'], ['`[abc]`', 'a, b or c'], ['`[a-z]`', 'any small letter from a to z'], ['`[^0-9]`', 'anything that is **not** a digit']] } },
          'A capital letter means the opposite: `\\D` is "not a digit", `\\S` is "not white space". To match a real dot, write `\\.`, because a plain `.` means "any character".',
          { think: { q: 'What does `/[A-Z]\\d/` find in "Room B7"?', a: '"B7": one capital letter followed by one digit.' } }
        ]
      },
      {
        title: 'Quantifiers and anchors',
        body: [
          { word: ['Quantifier', 'Says how many times the piece before it may repeat.'] },
          { table: { title: 'How many?', head: ['Write', 'Means'], rows: [['`+`', 'one or more'], ['`*`', 'zero or more'], ['`?`', 'zero or one, so optional'], ['`{6}`', 'exactly six'], ['`{2,4}`', 'two to four']] } },
          { word: ['Anchor', '`^` matches the start of the text and `$` the end. With both, the **whole** value must fit the pattern, not just a part of it.'] },
          { play: { id: 'pin', title: 'Try it: a six-digit PIN code', task: 'Remove `^` and `$`, then test "abc123456xyz" again. Why does it pass now?', js: "const pin = /^\\d{6}$/;\nfor (const v of ['560001', '5600', 'abc123456xyz', '56000a']) {\n  console.log(v, pin.test(v));\n}" } },
          'Quantifiers are **greedy**: they take as much text as they can. A `?` after them makes them take as little as possible.',
          { figure: 'greedy' },
          { think: { q: 'A form checks a phone number with `/\\d{10}/`. A user types 12 digits. Does it pass?', a: 'Yes, because ten digits are found inside the twelve. Add anchors: `/^\\d{10}$/`.' } }
        ]
      },
      {
        title: 'Groups: bundle and remember',
        body: [
          { word: ['Group', 'Brackets do two jobs. They let a quantifier apply to several pieces, as in `(ab)+`. And they remember what they matched, so you can use that part later.'] },
          { play: { id: 'date', title: 'Try it: take a date apart', task: 'Change the text to "due 2027-1-5". Why is the result `null`?', js: "const re = /(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})/;\nconst m = 'due 2027-01-05'.match(re);\nconsole.log(m[0]);               // the whole match\nconsole.log(m[1], m[2], m[3]);   // groups by number\nconsole.log(m.groups.day);       // group by name" } },
          'The `(?<name> … )` form gives a group a name. Named groups are easier to read than `m[3]`.',
          { think: { q: 'Why is the result `null` for "2027-1-5"?', a: 'The pattern asks for exactly two digits for month and day. One digit does not match, so `match` gives `null`.' } }
        ]
      },
      {
        title: 'Flags, find all, and replace',
        body: [
          { word: ['Flag', '`i` ignores upper and lower case. `g` means "all matches, not only the first". `m` lets `^` and `$` work per line. `u` handles emoji and other characters outside the basic set correctly.'] },
          { play: { id: 'replace', title: 'Try it: find and replace', task: 'Remove the `g` from the second pattern. How many dashes are left?', js: "const text = 'Learn #js and #css today';\nconsole.log(text.match(/#\\w+/g));                 // every tag\n\nconsole.log('My Blue  Shirt'.trim().toLowerCase().replace(/\\s+/g, '-'));\n\nfor (const m of 'a1 b22 c333'.matchAll(/([a-z])(\\d+)/g)) {\n  console.log(m[1], 'has', m[2].length, 'digits');\n}" } },
          { table: { title: 'Which method?', head: ['You want', 'Use'], rows: [['yes or no', '`re.test(text)`'], ['the first match and its groups', '`text.match(re)` without `g`'], ['all matches as text', '`text.match(re)` with `g`'], ['all matches with groups', '`text.matchAll(re)` with `g`'], ['a changed text', '`text.replace(re, …)`'], ['pieces of a text', '`text.split(re)`']] } },
          { think: { q: 'Why does `/\\s+/g` turn two spaces into one dash?', a: '`\\s+` matches the whole run of spaces as one match, so it is replaced once.' } }
        ]
      },
      {
        title: 'When not to use a regex',
        body: [
          { list: ['**Email and URL checks:** use `<input type="email">` and `new URL(text)`. Full patterns for these are huge and still miss cases.', '**HTML:** never parse HTML with a regex. Use the DOM, for example `DOMParser`.', '**User input inside a pattern:** characters like `.` or `(` change the meaning. Escape them, or use `includes` instead.', '**Patterns that can run for ages:** nested repeats like `(a+)+` can make the engine try millions of ways on a bad input and freeze the page.'] },
          { think: { q: 'A search box builds `new RegExp(userText)`. A user types `(`. What happens?', a: '`new RegExp` throws, because `(` opens a group that never closes. Escape the text first, or search with `includes`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Greedy and lazy', body: [
        'Quantifiers take as much as they can. `/<.+>/` on `<b>hi</b>` matches the whole thing. Add `?` to take as little as possible: `/<.+?>/` matches just `<b>`.'
      ] },
      { title: 'Lookahead', body: [
        '`(?=…)` checks what comes next without using it up. A password rule "at least one digit" can be written `/^(?=.*\\d).{8,}$/`, but separate small checks with clear messages are kinder to users.'
      ] },
      { title: 'The lastIndex trap', body: [
        'A pattern with `g` remembers where it stopped, in `lastIndex`. Calling `test` twice with the same `g` pattern can give true, then false. Do not use `g` with `test`.'
      ] }
    ],
    walk: [
      'A small helper that many apps need: turn a product name into a URL slug.',
      { code: { label: 'slugify.js', lang: 'js', src: "function slugify(text) {\n  return text\n    .normalize('NFKD')\n    .replace(/[\\u0300-\\u036f]/g, '')\n    .toLowerCase()\n    .replace(/[^a-z0-9]+/g, '-')\n    .replace(/^-+|-+$/g, '');\n}\n\nconsole.log(slugify('  Café Latte, Large! ')); // cafe-latte-large", notes: ['**`normalize(\'NFKD\')`** splits "é" into "e" plus an accent mark, and the next line removes the marks.', '**`[^a-z0-9]+`** turns every run of other characters into one dash.', '**`^-+|-+$`** removes dashes at the start and the end. The `|` means "or".'] } },
      { lines: { title: 'Escape user text before it goes into a pattern', lang: 'js', rows: [
        ["const safe = text.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&');", 'Put a backslash before every sign that has a meaning in a pattern.'],
        ["const re = new RegExp(safe, 'i');", 'Now the user text is matched as plain characters.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Checking a whole value without `^` and `$`.', right: 'Add both anchors, or a longer text with the right part inside still passes.' },
      { wrong: 'Writing `.` to match a dot.', right: 'Write `\\.`. A plain dot matches any character.' },
      { wrong: 'Using a `g` pattern with `test` in a loop.', right: 'Leave out `g` for `test`, because `lastIndex` makes results flip.' },
      { wrong: 'Validating email with a giant pattern.', right: 'Use `type="email"` and send a confirmation mail.' },
      { wrong: 'Passing user text straight into `new RegExp`.', right: 'Escape it first, or use `includes` for plain text search.' }
    ],
    say: [
      'A regular expression describes text with small pieces read left to right: character classes like \\d, quantifiers like + and {6}, anchors ^ and $ for start and end, and groups that bundle and remember parts.',
      'I use test for yes or no, match or matchAll with the g flag to find things, and replace for changes. Named groups make the code readable.',
      'I avoid regex for HTML, emails and URLs, escape user input before building a pattern, and watch out for nested repeats that can make the engine run for a very long time.'
    ],
    follow: [
      ['What is the difference between `match` with and without `g`?', 'Without `g` you get the first match with its groups. With `g` you get all matches as plain text, without groups.'],
      ['How do you use a group in a replacement?', 'With `$1`, or `$<name>` for a named group, or a function that receives the groups.'],
      ['Why can a regex freeze the page?', 'Some patterns, like nested repeats, can try a huge number of ways on a long input that almost matches.'],
      ['How do you make a pattern from a variable?', '`new RegExp(text, flags)`, after escaping the special characters in the text.']
    ],
    quiz: [
      ['What does `\\d` match?', 'One digit.'],
      ['What do `^` and `$` mean?', 'The start and the end of the text.'],
      ['What does `+` mean?', 'One or more of the piece before it.'],
      ['Which flag finds all matches?', '`g`.'],
      ['How do you match a real dot?', '`\\.`'],
      ['What does `m.groups.year` read?', 'The text matched by the group named year.']
    ],
    takeaways: [
      'Read a pattern left to right, one piece at a time.',
      'Classes pick one character, quantifiers say how many, anchors fix start and end.',
      'Groups bundle pieces and remember them. Name them.',
      'test for yes or no, match and matchAll to find, replace to change.',
      'Do not use regex for HTML or emails, and escape user input.'
    ],
    figures: [
      {
        id: 'read', viewBox: '0 0 360 150', title: 'Reading a pattern piece by piece',
        desc: 'The pattern for a six digit code is split into three boxes: the start anchor, six digits, and the end anchor.',
        caption: 'Each box matches one small part. Together they describe the whole value.',
        svg: `${T(180, 20, '/^\\d{6}$/', 'd-bold d-mid')}${B(10, 40, 100, 60, 'f-blue', '^', 'start here')}${B(130, 40, 100, 60, 'f-green', '\\d{6}', 'six digits')}${B(250, 40, 100, 60, 'f-blue', '$', 'end here')}${T(180, 130, '560001 passes, 5600 and 5600012 fail', 'd-dim d-small d-mid')}`
      },
      {
        id: 'greedy', viewBox: '0 0 360 130', title: 'Greedy and lazy',
        desc: 'On the text b-tag hi end-tag, the greedy pattern matches the whole text, the lazy pattern only the first tag.',
        caption: 'A ? after a quantifier makes it take as little as possible.',
        svg: `${T(180, 20, '&lt;b&gt;hi&lt;/b&gt;', 'd-bold d-mid')}${B(10, 40, 160, 60, 'f-yellow', '/&lt;.+&gt;/', 'takes all of it')}${B(190, 40, 160, 60, 'f-green', '/&lt;.+?&gt;/', 'takes only &lt;b&gt;')}`
      }
    ],
    steppers: [],
    demos: [],
    prereqs: [['js-basics', 'strings and conditions']],
    related: ['get-set-by-path', 'command-palette-cmd-k', 'html-forms', 'xss'],
    staff: [
      'Ask for a test with good and bad inputs next to every non-trivial pattern.',
      'Prefer platform checks, such as input types and URL, over home-made patterns.',
      'Look for patterns built from user text in security reviews.'
    ],
    sources: [
      ['MDN: Regular expressions', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions'],
      ['MDN: String.prototype.matchAll', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/matchAll'],
      ['MDN: RegExp lastIndex', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/lastIndex'],
      ['OWASP: Regular expression Denial of Service', 'https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS']
    ],
    portal: {
      good: ['Read left to right: classes (\\d, [a-z]), quantifiers (+, ?, {6}), anchors (^ $), groups with names. test for yes or no, match/matchAll with g to find, replace to change.', 'Not for HTML or emails; escape user input in new RegExp; avoid nested repeats; do not use g with test because of lastIndex.'],
      code: { lang: 'js', tags: ['javascript', 'regex'], src: "/^\\d{6}$/.test(pin);\n'a b'.replace(/\\s+/g, '-');\ntext.match(/(?<y>\\d{4})-(?<m>\\d{2})/).groups.y;" }
    }
  });
})();
