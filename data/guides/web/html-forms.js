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
    verified: '2026-12-29',
    goal: 'After this guide you can build a form with labels, the right input types and built-in checks, and explain what is sent to the server.',
    ask: ['How do you connect a label with its field?', 'What does a form send, and when do you use GET or POST?', 'Which checks does the browser do by itself, and are they enough?', 'How do you show an error so that everybody notices it?'],
    plain: 'How do I let users type something in and send it to the server?',
    start: {
      know: 'You know elements, tags and attributes from HTML basics. Nothing else is needed.',
      need: 'Try the boxes with code. A form is easiest to understand when you fill it in yourself.'
    },
    words: [
      ['Form', 'A group of fields that is sent together.'], ['Field', 'A place where the user enters something.'], ['Label', 'The text that says what belongs in a field.'], ['Submit', 'To send the form.'], ['GET', 'A request that reads something. The values are in the URL.'], ['POST', 'A request that changes something. The values are in the body of the request.'], ['Encoding', 'The way in which the values are written so that they can be sent.'], ['Validation', 'Checking whether the values follow the rules.'], ['Pattern', 'A short rule that a text has to match.']
    ],
    big: [
      'A form does three jobs. It **collects** values from the user, it **checks** them, and it **sends** them to the server.',
      { figure: 'flow' },
      'The browser can do a large part of this by itself, without any JavaScript. You only need the right elements and attributes.',
      'Steps 1 to 4 are about collecting, steps 5 and 6 are about sending, and steps 7 to 10 are about checking.'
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
          '**Why a `<form>` at all?** A field also works without it. But the form gives you four things for free. The Enter key sends it. The browser checks the values and can fill in saved ones. And it works even if JavaScript fails.',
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
          'Then nobody can check any more what the field was for. The grey is often also hard to read. Use a placeholder only for an extra example, such as "name@example.com".',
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
          { think: { q: 'Is a phone number `type="number"`?', a: 'No. You do not calculate with it, and it can start with 0 or +. Use `type="tel"`, which shows the phone keyboard.' } },
          '**Why is `number` wrong for card numbers and codes?** The browser treats the value as an amount. So the code `0042` can be sent as it is, but many programs turn it into `42`. Some browsers also show small arrows, and the mouse wheel can change the value by accident.',
          'The simple test: would you ever add 1 to it? The number of tickets, yes. A postcode, a card number or a code, no. For those, use a text field and only ask for the number keyboard:',
          { lines: { lang: 'html', rows: [
            ['<input name="code" inputmode="numeric" autocomplete="one-time-code">', '`inputmode="numeric"` shows the number keyboard but changes nothing else. `autocomplete="one-time-code"` lets the phone offer the code from the text message.'],
            ['<input name="email" type="email" autocomplete="email">', '`autocomplete` says what belongs in the field. The browser can then fill in a saved value.']
          ] } }
        ]
      },
      {
        title: 'Fields that the user cannot change',
        body: [
          'Sometimes a value should be visible but fixed, for example the order number. Two attributes look similar but behave differently:',
          { table: { title: 'disabled or readonly?', head: ['Question', '`disabled`', '`readonly`'], rows: [
            ['Can the user change it?', 'No', 'No'],
            ['Can the Tab key reach it?', 'No', 'Yes'],
            ['Can the text be copied?', 'Not in every browser', 'Yes'],
            ['**Is it sent?**', '**No**', '**Yes**'],
            ['Where does it work?', 'All fields and buttons', 'Only text fields and similar ones']
          ] } },
          'The line "Is it sent?" is the important one. A developer sets a field to `disabled`, and the server suddenly gets no value. The form is right, but the field is simply left out.',
          'There is also `<input type="hidden" name="orderId" value="42">`. The user does not see it, and it is sent. But everybody can find and change it in the developer tools. So never put a price or a secret there.',
          { think: { q: 'The email address is already known. The user should see it but not change it, and the server needs it. Which attribute?', a: '`readonly`. With `disabled`, the address would not be sent.' } }
        ]
      },
      {
        title: 'Sending: GET and POST',
        body: [
          { word: ['Submit', 'Sending the form. It happens when the user presses the button, or the Enter key in a text field.'] },
          'When a form is submitted, the browser takes each field with a `name` and builds pairs: `name=value`. Then it sends them to the address in `action`.',
          { word: ['Encoding', 'The way in which the values are written for the journey. The pairs are joined with `&`, and special characters are replaced. A space becomes `+`, and `&` becomes `%26`.'] },
          'Without the encoding, the server could not tell whether an `&` belongs to a value or separates two pairs.',
          { lines: { lang: 'html', rows: [
            ['<form action="/search" method="get">', 'Send the values to `/search`, with the method GET.'],
            ['<form action="/register" method="post">', 'Send the values to `/register`, with the method POST.']
          ] } },
          { word: ['GET', 'The values are added to the URL, for example `/search?q=html`. Use it when you only read something, such as a search.'] },
          { word: ['POST', 'The values are in the body of the request and not in the URL. Use it when something is saved or changed.'] },
          { demo: 0 },
          { think: { q: 'Which method do you use for a login form, and why?', a: 'POST. With GET, the password would be visible in the URL and in the browser history.' } },
          'This is what the server gets from a POST. You know the parts from the first guide: the method and path, the headers, an empty line and the body.',
          { lines: { lang: 'http', rows: [
            ['POST /register HTTP/1.1', 'The method and the address from `action`.'],
            ['Content-Type: application/x-www-form-urlencoded', 'The name of the encoding from above. It is the normal one for forms.'],
            ['name=Asha+Rao&age=25', 'The body, after an empty line. The space in the name has become a `+`.']
          ] } },
          '**What happens next?** The browser shows the response of the server as a new page. If the user reloads that page, the browser would send the POST again. That is why servers usually answer with a redirect to a "thank you" page.'
        ]
      },
      {
        title: 'Sending a file',
        body: [
          'With `type="file"` the user can choose a file. The page never sees the folder it came from, only the name, the size and the content.',
          { lines: { lang: 'html', rows: [
            ['<form action="/photo" method="post" enctype="multipart/form-data">', '`enctype` chooses another encoding. Each value travels as its own part, so a file fits in too.'],
            ['  <label for="photo">Your photo</label>', 'The label, as always.'],
            ['  <input id="photo" name="photo" type="file" accept="image/*">', '`accept` makes the dialog show images first. It is only a help. The user can still choose another file.'],
            ['  <button>Upload</button>', 'Sends the form.'],
            ['</form>', 'The form ends.']
          ] } },
          '**Why is another encoding needed?** The normal one replaces each special character with three characters. A photo consists almost only of such bytes, so it would become up to three times as big. `multipart/form-data` sends the bytes as they are.',
          'If you forget `enctype`, there is no error message. The server gets only the **name** of the file, and not the file. With `method="get"` it is the same.',
          'More than one file? Add the attribute `multiple`. And because `accept` can be avoided, the server must check the type and the size of each file.',
          { think: { q: 'The server receives `photo=cat.jpg` as text, but no image. What is missing in the form?', a: '`enctype="multipart/form-data"` on the `<form>`, or the method is not `post`.' } }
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
            ['<input name="code" minlength="6">', 'What the user types must have at least 6 characters.'],
            ['<input name="nick" maxlength="20">', 'The field takes no more than 20 characters. The browser does not let the user type more.'],
            ['<input name="pin" pattern="[0-9]{4}" title="Four digits">', 'The value must match a pattern. The browser may show the `title` in its message.']
          ] } },
          'If a rule is broken, the browser does not send the form. It puts the cursor into the first wrong field and shows a message.',
          { word: ['Pattern', 'A short rule for a text. It is written as a **regular expression**, a small language that JavaScript uses too.'] },
          { table: { title: 'Reading the pattern [0-9]{4}', head: ['Part', 'Meaning'], rows: [['`[0-9]`', 'One character from 0 to 9'], ['`{4}`', 'Exactly four of them'], ['`{4,6}`', 'Four to six of them'], ['`[A-Z]`', 'One capital letter from A to Z']] } },
          'The pattern must fit the **whole** value, not only a part of it. Always write in the label or next to the field which form you expect. Nobody can guess a pattern.',
          '`min` and `max` are for amounts and dates. `minlength` and `maxlength` count characters. `maxlength` also cuts off text that the user pastes, without a message. So write the limit next to the field.',
          { demo: 1 },
          { think: { q: 'A field has `type="email"` but not `required`. The user leaves it empty. Is the form sent?', a: 'Yes. An empty field is allowed. The email check only applies when something is written in it. For a mandatory field, add `required`.' } }
        ]
      },
      {
        title: 'Showing which field is wrong',
        body: [
          'You surely know forms where a wrong field gets a red border. That is done with CSS, which you learn two guides later. The idea is simple: CSS can choose an element by its **state**.',
          { lines: { lang: 'css', rows: [
            ['input:invalid { border-color: red; }', 'Each field whose value breaks a rule gets a red border. This starts at once, even in an empty form.'],
            ['input:user-invalid { border-color: red; }', 'The same, but only after the user has changed the field and left it, or has tried to send the form.']
          ] } },
          '**Take `:user-invalid`.** With `:invalid`, a new form with three required fields is red before anybody has typed a letter. That looks as if the user had already made three mistakes.',
          { play: { id: 'states', title: 'Try it', task: 'Type `asha` into the first field, then press the Tab key. After that, change `:user-invalid` to `:invalid` and look at the second field.', height: 150, html: '<style>\n  input:user-invalid { border: 3px solid red; }\n</style>\n<p><label>Email <input type="email" required></label></p>\n<p><label>Name <input required></label></p>' } },
          { think: { q: 'Is the red border enough to tell the user what is wrong?', a: 'No. It says where, but not what. Some people do not see the colour at all. The next step adds the text.' } }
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
          'The names start with `aria`, because these attributes belong to ARIA. That is a set of attributes that give a screen reader extra information. They change nothing that you can see.',
          'A red border alone is not enough. Some people do not see the colour, and a screen reader does not mention it.',
          { think: { q: 'Which message is better for a password: "Wrong format" or "Use at least 8 characters"?', a: 'The second one, because the user knows what to change.' } }
        ]
      },
      {
        title: 'The server must check again',
        body: [
          'The checks in the browser help the user. They do **not** protect your server.',
          'Anybody can open the developer tools and remove `required`. It is also possible to send a request without your page at all. So the server has to check every value again.',
          'If a value is wrong, the server answers with a status code such as 422 and says which field it was. The page then shows the message next to that field.',
          { table: { title: 'Two checks with two purposes', head: ['Check', 'Purpose'], rows: [['In the browser', 'Quick help for the user'], ['On the server', 'Safety. This one decides.']] } },
          { think: { q: 'The browser has already checked the age. Why should the server check it again?', a: 'Because the server cannot know whether the request really came from your form.' } },
          '**Two clicks, two orders.** Sending takes a moment, and nothing on the page moves. So the user clicks a second time, and the form is sent **twice**. If the form orders something, there are now two orders.',
          'In the page you prevent this by locking the button while the form is on its way:',
          { lines: { title: 'Lock the button after the first click', lang: 'js', rows: [
            ["form.addEventListener('submit', () => {", '`submit` only fires if the built-in checks were passed. So the button is not locked while a field is still wrong.'],
            ['  button.disabled = true;', 'A second click does nothing now.'],
            ["  button.textContent = 'Sending…';", 'Show the user that something is happening.'],
            ['});', 'The end.']
          ] } },
          '**Do not lock it in the `click` event.** This event comes before the checks. If a field is wrong, the form is not sent, but the button stays locked, and the user cannot go on.',
          'The lock is only for comfort. After a reload, or with the network breaking off in between, the same form can still arrive twice. So the **server** must notice it, for example by a number that is in the form and that it accepts only once.'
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
      ] },
      { title: 'One form, two buttons', body: [
        'A form can have more than one button that sends it. Give the buttons a `name` and a `value`. Only the one that was pressed is sent:',
        { lines: { lang: 'html', rows: [
          ['<button name="action" value="save">Save draft</button>', 'Sends `action=save` together with the fields.'],
          ['<button name="action" value="publish">Publish</button>', 'Sends `action=publish`.'],
          ['<button formnovalidate name="action" value="later">Finish later</button>', '`formnovalidate` skips the checks for this button only.'],
          ['<button type="button">Show help</button>', 'Does not send anything, because of `type="button"`.']
        ] } }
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
      { wrong: 'Setting a field to `disabled` so that it cannot be changed, and expecting its value on the server.', right: 'A disabled field is not sent. Use `readonly`.' },
      { wrong: '`type="number"` for a card number or a code.', right: 'You do not calculate with it. Use a text field with `inputmode="numeric"`.' },
      { wrong: 'A file field in a form without `enctype`.', right: 'Write `enctype="multipart/form-data"` and `method="post"`. Otherwise only the file name arrives.' },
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
      ['How do you send a form without loading a new page?', 'With JavaScript. The browser reports the sending as a `submit` event. I call `event.preventDefault()`, which stops the normal sending, and send the values with `fetch`, a function for requests. The guides on events and asynchronous JavaScript show how.'],
      ['What does `new FormData(form)` do?', 'It collects all named values of the form in one object. So I do not have to read each field by hand.'],
      ['What is the difference between `disabled` and `readonly`?', 'Neither can be changed by the user. But a disabled field is not sent and cannot be reached with the Tab key. A readonly field is sent and can be reached.'],
      ['How do you upload a file with a form?', 'With `<input type="file">`, `method="post"` and `enctype="multipart/form-data"`. The server then checks the type and size, because `accept` is only a help in the dialog.'],
      ['Why `:user-invalid` and not `:invalid`?', '`:invalid` matches from the start, so empty required fields look wrong before the user did anything. `:user-invalid` waits until the user has worked with the field.']
    ],
    quiz: [
      ['Which two attributes connect a label with its field?', '`for` on the label and `id` on the field. They must have the same value.'],
      ['Which attribute decides under which name a value is sent?', '`name`.'],
      ['GET or POST for a search form?', 'GET. Nothing changes on the server, and the user can share the URL of the result.'],
      ['How do you make a field mandatory?', 'With the attribute `required`.'],
      ['Why is a red border not enough as an error message?', 'Some people do not see the colour, and it does not say what is wrong. You need a text that is connected with the field.'],
      ['Which check protects the data: the one in the browser or the one on the server?', 'The one on the server.'],
      ['What does `pattern="[0-9]{4}"` allow?', 'Exactly four digits, and nothing before or after them.'],
      ['A field with a postcode has `type="number"`. What can go wrong?', 'A postcode is not an amount. A zero at the start can get lost, and the mouse wheel can change the value.'],
      ['Which of these is not sent: a hidden field, a readonly field, a disabled field?', 'The disabled field.'],
      ['Why do you lock the button in `submit` and not in `click`?', '`click` comes before the checks. If a field is wrong, the button would stay locked although nothing was sent.']
    ],
    takeaways: [
      'Every field needs a `<label>` with `for`, or a label around it.',
      '`name` decides what is sent. `id` is only for the label.',
      'Choose the right `type`. You get a better keyboard and a free check.',
      'GET is for reading, POST is for changing.',
      '`required`, `min`, `max`, `minlength`, `maxlength` and `pattern` are checks without JavaScript.',
      'A `disabled` field is not sent. A `readonly` field is.',
      'A file needs `method="post"` and `enctype="multipart/form-data"`.',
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
      ['MDN: The form element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/form'],
      ['MDN: The readonly attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/readonly'],
      ['MDN: :user-invalid', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:user-invalid'],
      ['MDN: The autocomplete attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete'],
      ['MDN: aria-describedby', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-describedby'],
      ['web.dev: Learn Forms, validation', 'https://web.dev/learn/forms/validation']
    ],
    portal: { good: ['Give each field a `<label>`, the right `type` and `autocomplete`, and a `name`, because only named fields are sent. Use GET for searching and POST for changing.', 'Use the built-in rules, show each error at its field with `aria-describedby` and `aria-invalid`, and check everything again on the server.'], code: { lang: 'html', tags: ['html', 'forms', 'validation', 'accessibility'], src: '<label for="email">Email</label>\n<input id="email" name="email" type="email" required autocomplete="email"\n       aria-invalid="true" aria-describedby="email-error">\n<p id="email-error">Write an address with an @.</p>' } },
  });
})();
