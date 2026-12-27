(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('html-forms', {
    schema: 3,
    id: 'html-forms',
    track: 'web',
    order: 3,
    level: 'Easy',
    title: 'HTML forms: inputs, labels and built-in validation',
    concepts: ['html', 'forms', 'validation', 'accessibility'],
    verified: '2026-12-24',
    goal: 'After this guide you can build a form with labels, the right input types and built-in checks, and explain what is sent to the server.',
    ask: ['How do you connect a label with its field?', 'What does a form send, and when do you use GET or POST?', 'Which checks does the browser do by itself, and are they enough?', 'How do you show an error so that everybody notices it?'],
    plain: 'How do I let users type something in and send it to the server?',
    start: {
      know: 'You know elements, tags and attributes from HTML basics. Nothing else is needed.',
      need: 'Try the boxes with code. A form is easiest to understand when you fill it in yourself.'
    },
    words: [
      ['Form', 'A group of fields that is sent together.'], ['Field', 'A place where the user enters something.'], ['Label', 'The text that says what belongs in a field.'], ['Submit', 'To send the form.'], ['GET', 'A request that reads something. The values are in the URL.'], ['POST', 'A request that changes something. The values are in the body of the request.'], ['Validation', 'Checking whether the values follow the rules.']
    ],
    big: [
      'A form does three jobs. It **collects** values from the user, it **checks** them, and it **sends** them to the server.',
      { figure: 'flow' },
      'The browser can do a large part of this by itself, without any JavaScript. You only need the right elements and attributes.',
      'Steps 1 to 3 are about collecting, step 4 is about sending, and steps 5 to 7 are about checking.'
    ],
    lesson: [
      {
        title: 'A form with one field',
        body: [
          { word: ['Form', 'The element `<form>`. Everything inside it is sent together.'] },
          { word: ['Field', 'An element for input. The most common one is `<input>`. It has no closing tag.'] },
          'This is the smallest useful form:',
          { lines: { lang: 'html', rows: [
            ['<form>', 'The form starts.'],
            ['  <label for="name">Name</label>', 'The label for the field.'],
            ['  <input id="name" name="name">', 'A text field.'],
            ['  <button>Send</button>', 'The button that sends the form.'],
            ['</form>', 'The form ends.']
          ] } },
          'The `input` has two attributes that look the same but do different things. `id` connects the field with its label. `name` is the name under which the value is sent.',
          { think: { q: 'A field has an `id` but no `name`. What is missing when the form is sent?', a: 'The whole field. Only fields with a `name` are sent.' } }
        ]
      },
      {
        title: 'Labels',
        body: [
          { word: ['Label', 'The element `<label>`. Its attribute `for` holds the `id` of the field.'] },
          { figure: 'label' },
          'Why is that connection important?',
          { list: ['Pressing the label puts the cursor into the field. That makes small checkboxes much easier to use.', 'A screen reader reads the label aloud when the user reaches the field.'] },
          'Do not use a `placeholder` instead of a label. A placeholder is the grey text inside an empty field. It disappears as soon as the user types.',
          { play: { id: 'label', title: 'Try it', task: 'Press the word "Email" and watch the cursor. Then change `for="email"` to `for="mail"` and press the word again.', height: 110, html: '<label for="email">Email</label>\n<input id="email" name="email">' } },
          { think: { q: 'In the box above, why does pressing the word stop working after the change?', a: 'Because `for` must be exactly the same as the `id` of the field. There is no field with the id `mail`.' } }
        ]
      },
      {
        title: 'Choosing the right type',
        body: [
          'The attribute `type` tells the browser what kind of value you expect. The browser then shows a fitting field, and on a phone a fitting keyboard.',
          { table: { title: 'The types you need most', head: ['Type', 'Use it for', 'What you get'], rows: [['`text`', 'Names and other short text', 'A normal field. This is the default.'], ['`email`', 'Email addresses', 'A keyboard with @, and a check'], ['`password`', 'Passwords', 'Hidden characters'], ['`number`', 'Amounts you can count', 'Only numbers are accepted'], ['`date`', 'Dates', 'A calendar'], ['`checkbox`', 'Yes or no', 'A box to tick'], ['`radio`', 'One choice out of a few', 'Round buttons']] } },
          'Two more elements are useful: `<textarea>` for long text, and `<select>` for a list to choose from.',
          { play: { id: 'types', title: 'Try it', task: 'Use each field. Then change `type="date"` to `type="number"`.', height: 200, html: '<p><label>Email <input type="email" name="email"></label></p>\n<p><label>Birthday <input type="date" name="birthday"></label></p>\n<p><label><input type="checkbox" name="news"> Send me news</label></p>' } },
          'In this example the field stands **inside** the label. Then you do not need `for` and `id`.',
          { think: { q: 'Is a phone number `type="number"`?', a: 'No. You do not calculate with it, and it can start with 0 or +. Use `type="tel"`, which shows the phone keyboard.' } }
        ]
      },
      {
        title: 'Sending: GET and POST',
        body: [
          { word: ['Submit', 'Sending the form. It happens when the user presses the button, or the Enter key in a text field.'] },
          'When a form is submitted, the browser takes each field with a `name` and builds pairs: `name=value`. Then it sends them to the address in `action`.',
          { lines: { lang: 'html', rows: [
            ['<form action="/search" method="get">', 'Send the values to `/search`, with the method GET.'],
            ['<form action="/register" method="post">', 'Send the values to `/register`, with the method POST.']
          ] } },
          { word: ['GET', 'The values are added to the URL, for example `/search?q=html`. Use it when you only read something, such as a search.'] },
          { word: ['POST', 'The values are in the body of the request and not in the URL. Use it when something is saved or changed.'] },
          { demo: 0 },
          { think: { q: 'Which method do you use for a login form, and why?', a: 'POST. With GET, the password would be visible in the URL and in the browser history.' } }
        ]
      },
      {
        title: 'Built-in checks',
        body: [
          { word: ['Validation', 'Checking the values. The browser does it when the user submits the form.'] },
          'You write the rules as attributes:',
          { lines: { lang: 'html', rows: [
            ['<input name="name" required>', 'The field must not be empty.'],
            ['<input name="email" type="email">', 'The value must look like an email address.'],
            ['<input name="age" type="number" min="18" max="99">', 'The number must be from 18 to 99.'],
            ['<input name="code" minlength="6">', 'What the user types must have at least 6 characters.']
          ] } },
          'If a rule is broken, the browser does not send the form. It puts the cursor into the first wrong field and shows a message.',
          { demo: 1 },
          { think: { q: 'A field has `type="email"` but not `required`. The user leaves it empty. Is the form sent?', a: 'Yes. An empty field is allowed. The email check only applies when something is written in it. For a mandatory field, add `required`.' } }
        ]
      },
      {
        title: 'Your own error messages',
        body: [
          'The messages of the browser are short and you cannot style them. Many websites show their own text below the field. It must be connected with the field, so that a screen reader reads it too:',
          { lines: { lang: 'html', rows: [
            ['<input id="email" name="email"', 'The field.'],
            ['  aria-invalid="true"', 'Says: the value in this field is wrong.'],
            ['  aria-describedby="email-error">', 'Says: the explanation has the id `email-error`.'],
            ['<p id="email-error">Enter an address with an @.</p>', 'The explanation itself.']
          ] } },
          'A good message says what to do. "Enter an address with an @" helps. "Invalid input" does not.',
          'A red border alone is not enough. Some people do not see the colour, and a screen reader does not mention it.',
          { think: { q: 'Which message is better for a password: "Wrong format" or "Use at least 8 characters"?', a: 'The second one, because the user knows what to change.' } }
        ]
      },
      {
        title: 'The server must check again',
        body: [
          'The checks in the browser help the user. They do **not** protect your server.',
          'Anybody can open the developer tools and remove `required`. It is also possible to send a request without your page at all. So the server has to check every value again.',
          { table: { title: 'Two checks with two purposes', head: ['Check', 'Purpose'], rows: [['In the browser', 'Quick help for the user'], ['On the server', 'Safety. This one decides.']] } },
          { think: { q: 'The browser has already checked the age. Why should the server check it again?', a: 'Because the server cannot know whether the request really came from your form.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Groups of radio buttons', body: [
        'Radio buttons with the same `name` belong together, and only one of them can be chosen. The question for the whole group goes into a `<legend>` inside a `<fieldset>`:',
        { lines: { lang: 'html', rows: [
          ['<fieldset>', 'A group of fields.'],
          ['  <legend>Size</legend>', 'The question for the group.'],
          ['  <label><input type="radio" name="size" value="s"> Small</label>', 'The first choice. `value` is what is sent.'],
          ['  <label><input type="radio" name="size" value="l"> Large</label>', 'The second choice, with the same `name`.'],
          ['</fieldset>', 'The end of the group.']
        ] } }
      ] },
      { title: 'Helping the browser to fill in values', body: [
        'With `autocomplete`, the browser can fill in what it already knows: `autocomplete="email"`, `autocomplete="name"`, or `autocomplete="current-password"`.',
        'With `inputmode`, you only choose the keyboard. For a code made of digits, write `inputmode="numeric"` on a normal text field.'
      ] },
      { title: 'Checking with JavaScript', body: [
        'If you want your own messages, add `novalidate` to the form. The browser then shows no messages, but you can still ask it for the result: `field.validity.valid` is `true` or `false`, and `field.validity.valueMissing` says whether a required value is missing.',
        'In a script, use `form.requestSubmit()` to send the form. The older `form.submit()` skips all checks.'
      ] }
    ],
    walk: [
      'This is a complete registration form. Say for each field what it collects and how it is checked.',
      { code: { label: 'register.html', lang: 'html', src: '<form action="/register" method="post">\n  <p>\n    <label for="name">Name</label>\n    <input id="name" name="name" autocomplete="name" required>\n  </p>\n  <p>\n    <label for="email">Email</label>\n    <input id="email" name="email" type="email" autocomplete="email" required>\n  </p>\n  <p>\n    <label for="age">Age</label>\n    <input id="age" name="age" type="number" min="18">\n  </p>\n  <button>Register</button>\n</form>', notes: [
        '**The first line** says where the values go and how. Registering changes something on the server, so the method is `post`.',
        '**Each field** has a label, an `id` for the label and a `name` for the server.',
        '**Name and email** are required. The age may stay empty, but if it is filled in, it must be at least 18.'
      ] } },
      { play: { id: 'own', title: 'Build it yourself', task: 'Write a contact form: a required email field, a required message in a `<textarea>`, and a button. Give both fields a label.', height: 240, html: '<form>\n  \n</form>', solution: '<form>\n  <p>\n    <label for="email">Email</label>\n    <input id="email" name="email" type="email" required>\n  </p>\n  <p>\n    <label for="message">Message</label>\n    <textarea id="message" name="message" required></textarea>\n  </p>\n  <button>Send</button>\n</form>' } },
      'This box only shows the form. It cannot send anything.'
    ],
    mistakes: [
      { wrong: 'Using a placeholder instead of a label.', right: 'The placeholder disappears when the user types. Always write a `<label>`.' },
      { wrong: 'Giving a field an `id` but no `name`.', right: 'Without a `name`, the value is not sent.' },
      { wrong: 'A second button that sends the form by accident.', right: 'A `<button>` inside a form submits it. Write `type="button"` if it should do something else.' },
      { wrong: 'POST is encrypted, and GET is not.', right: '`https` encrypts both. POST only keeps the values out of the URL.' },
      { wrong: 'The browser has checked the values, so the server can trust them.', right: 'The server has to check everything again.' }
    ],
    say: [
      'I use a real form element and give each field a label, connected with for and id. A placeholder is not a label. Then I choose the right type, so that the phone shows a fitting keyboard and the browser can check the value.',
      'The name of a field decides what is sent. I use GET for reading, like a search, and POST when something changes.',
      'For checks I start with required, type, min and max. My own messages are linked to the field with aria-describedby, and the field gets aria-invalid. The server checks everything again, because the checks in the browser can be skipped.'
    ],
    follow: [
      ['Should the button be disabled until all fields are correct?', 'I would not do that. A disabled button does not say what is missing. If the user can press it, the form can show the exact errors.'],
      ['When do you show an error: while typing or when submitting?', 'When submitting in any case. While the user is still typing the first time, errors are annoying. If an error is already visible, I remove it as soon as the value is right.'],
      ['How do you send a form without loading a new page?', 'I listen to the `submit` event, call `event.preventDefault()` and send the values with `fetch`. Then I have to show the loading state and the errors myself.'],
      ['What does `new FormData(form)` do?', 'It collects all named values of the form in one object. So I do not have to read each field by hand.']
    ],
    quiz: [
      ['Which two attributes connect a label with its field?', '`for` on the label and `id` on the field. They must have the same value.'],
      ['Which attribute decides under which name a value is sent?', '`name`.'],
      ['GET or POST for a search form?', 'GET. Nothing changes on the server, and the user can share the URL of the result.'],
      ['How do you make a field mandatory?', 'With the attribute `required`.'],
      ['Why is a red border not enough as an error message?', 'Some people do not see the colour, and it does not say what is wrong. You need a text that is connected with the field.'],
      ['Which check protects the data: the one in the browser or the one on the server?', 'The one on the server.']
    ],
    takeaways: [
      'Every field needs a `<label>` with `for`, or a label around it.',
      '`name` decides what is sent. `id` is only for the label.',
      'Choose the right `type`. You get a better keyboard and a free check.',
      'GET is for reading, POST is for changing.',
      '`required`, `min`, `max` and `minlength` are checks without JavaScript.',
      'The server must always check again.'
    ],
    figures: [
      {
        id: 'flow', viewBox: '0 0 360 130', title: 'The three jobs of a form',
        desc: 'Three boxes from left to right: collect, check, send. Below each box an example: label and input, required, and method post.',
        caption: 'Collect the values, check them, send them.',
        svg: `${B(8, 20, 98, 56, 'f-blue', 'collect')}${B(131, 20, 98, 56, 'f-yellow', 'check')}${B(254, 20, 98, 56, 'f-green', 'send')}${A('M108 48 H127')}${A('M231 48 H250')}${T(57, 102, 'label, input', 'd-dim d-small d-mid')}${T(180, 102, 'required, type', 'd-dim d-small d-mid')}${T(303, 102, 'GET or POST', 'd-dim d-small d-mid')}`
      },
      {
        id: 'label', viewBox: '0 0 360 130', title: 'How label and field are connected',
        desc: 'Two boxes one below the other: label with for equals email, and input with id equals email. A line connects the two values, which are the same.',
        caption: 'The value of `for` and the value of `id` must be the same.',
        svg: `${B(20, 12, 250, 40, 'f-blue', '&lt;label for="email"&gt;')}${B(20, 76, 250, 40, 'f-green', '&lt;input id="email"&gt;')}${L('M272 32 H300 V96 H272')}${T(330, 68, 'same', 'd-small d-text d-mid')}`
      }
    ],
    demos: [
      {
        title: 'What does the form send?',
        intro: 'Change the values and the method, and look at the request.',
        markup: `<div class="demo-controls"><label>name="q" <input class="sn-q" value="html"></label><label>name="page" <input class="sn-p" value="2"></label><label>Method <select class="sn-m"><option value="get">GET</option><option value="post">POST</option></select></label></div><div class="demo-stage"><div class="sn-out"></div></div><p class="demo-readout sn-read" aria-live="polite"></p>`,
        css: '.sn-out{font:14px/1.7 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const data = new URLSearchParams([['q', $('.sn-q').value], ['page', $('.sn-p').value]]).toString(), get = $('.sn-m').value === 'get';
            G.put($('.sn-out'), get ? 'GET /search?' + data : 'POST /search\n\n' + data);
            G.put($('.sn-read'), get ? 'The values are part of the URL.' : 'The values are in the body, below the empty line. The URL stays clean.');
          }
          for (const s of ['.sn-q', '.sn-p', '.sn-m']) $(s).addEventListener('input', draw); draw();
        },
        read: 'The pairs are the same in both cases. Only their place is different. Type a space to see that special characters are written in another way.'
      },
      {
        title: 'Which rule is broken?',
        intro: 'This field has `type="email"` and `required`. Type something and see what the browser says about it.',
        markup: `<form class="va-form" novalidate><div class="demo-controls"><label>Email <input class="va-i" type="email" required></label><button>Check</button></div></form><p class="demo-readout va-read" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const v = $('.va-i').validity;
            G.put($('.va-read'), v.valueMissing ? 'Broken rule: required. The field is empty.' : v.typeMismatch ? 'Broken rule: type="email". This does not look like an email address.' : 'All rules are kept. The form would be sent.');
          }
          $('.va-form').addEventListener('submit', e => { e.preventDefault(); draw(); }); draw();
        },
        read: 'Try nothing, then `asha`, then `asha@example.com`. The browser only checks the form of the address. It does not know whether the address exists.'
      }
    ],
    prereqs: [['html-basics', 'elements, tags and attributes']],
    related: ['html-basics', 'accessibility-basics', 'dom-events', 'security-basics', 'controlled-vs-uncontrolled'],
    staff: [
      'Ask for less: each field costs time, and data that you do not have cannot be lost.',
      'Keep each rule in one place, and let the server fill it into the page.',
      'Expect the same form twice, and recognise it by an idempotency key.',
      'Count errors for each field, without the values, and improve the question first.'
    ],
    sources: [
      ['MDN: Constraint validation', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation'],
      ['MDN: The input element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input'],
      ['MDN: The autocomplete attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete'],
      ['MDN: aria-describedby', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-describedby'],
      ['web.dev: Learn Forms, validation', 'https://web.dev/learn/forms/validation']
    ],
    portal: { good: ['Give each field a `<label>`, the right `type` and `autocomplete`, and a `name`, because only named fields are sent. Use GET for searching and POST for changing.', 'Use the built-in rules, show each error at its field with `aria-describedby` and `aria-invalid`, and check everything again on the server.'], code: { lang: 'html', tags: ['html', 'forms', 'validation', 'accessibility'], src: '<label for="email">Email</label>\n<input id="email" name="email" type="email" required autocomplete="email"\n       aria-invalid="true" aria-describedby="email-error">\n<p id="email-error">Write an address with an @.</p>' } },
  });
})();
