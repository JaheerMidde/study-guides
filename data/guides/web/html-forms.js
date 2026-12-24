(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the form of Ana on the left, browser and server on the right.
  const fr = (vals, hot, hk, br, bk, sv, sk, arrow = '') => `${T(170, 22, 'the form', 'd-dim d-mid')}${B(12, 32, 316, 206, 'f-none')}
    ${['Child\'s name', 'Date of birth', 'Swims 25 m?', 'Email', 'Pool card'].map((n, i) => `${T(26, 60 + i * 38, n, s0)}${B(126, 40 + i * 38, 190, 30, hot === i ? hk : 'f-grey', [vals[i] || '&#160;', s0])}`).join('')}
    ${T(526, 22, 'the browser', 'd-dim d-mid')}${B(352, 32, 356, 82, bk, ...br)}${T(526, 144, 'the server', 'd-dim d-mid')}${B(352, 154, 356, 84, sk, ...sv)}${arrow}`;
  const empty = ['', '', '', '', ''], wrong = ['Mila Novak', '12/04/2019', 'no', 'ana.post.example', '0472'], good = ['Mila Novak', '12/04/2019', 'no', 'ana@post.example', '0472'], done = ['Mila Novak', '12/04/2019', 'no', 'ana@post.example', '0427'];

  registerGuide('html-forms', {
    schema: 2,
    id: 'html-forms', track: 'web', order: 3, level: 'Easy',
    title: 'HTML forms: inputs, labels and built-in validation',
    concepts: ['html', 'forms', 'validation', 'accessibility'],
    verified: '2026-12-24',
    goal: 'A swimming pool offers a summer course for children, and parents register on a web page. Ana does it on her phone, standing in a queue, with one hand. By the end of this guide you will be able to build a form that she can finish in a minute. You will know how to label each field, how to bring up the right keyboard, what the form really sends, how the browser checks the values for you, how to show a mistake so that everybody notices it, and why the server still has to check everything again.',
    question: ['HTML forms: inputs, labels and built-in validation.'],
    ask: [
      'How do you connect a **label** with its field, and why is a placeholder not enough?',
      'What does a form really **send**, and when do you use GET and when POST?',
      'Which **checks** does the browser do by itself, and are they enough?',
      'How do you show an **error** so that people with a screen reader notice it as well?'
    ],
    plain: 'I want people to fill in something on my page and send it to me. How do I make this easy for them, and how do I make sure that what arrives is right?',
    expects: [
      'That every field has a real **`<label>`**, and that groups have a `<fieldset>` with a `<legend>`.',
      'That you know that the **`name`** decides what is sent, and not the `id`.',
      'That you use the **built-in rules** first and write your own code only for the rest.',
      'That an error stands **next to its field**, is connected with it, and says how to repair it.',
      'That you say without being asked that the **server checks everything again**.'
    ],
    words: [
      ['Form', 'A group of fields that is filled in and sent together. In HTML it is `<form>`.'],
      ['Field', 'A place for one answer, such as `<input>`, `<select>` or `<textarea>`.'],
      ['Label', 'The visible name of a field. It is connected with the field in the code.'],
      ['Placeholder', 'Pale text inside an empty field. It disappears with the first letter.'],
      ['`name`', 'The name under which the value of a field is sent.'],
      ['`type`', 'The kind of field: text, email address, date and so on.'],
      ['Autofill', 'The browser offers values that it knows already, such as your own email address.'],
      ['Validation', 'Checking whether a value is allowed.'],
      ['Constraint', 'A rule for a field, written in the HTML, such as `required`.'],
      ['Submit', 'To send the form. The browser then opens the address in `action`.'],
      ['GET', 'A request that only reads. The values stand in the address.'],
      ['POST', 'A request that changes something. The values travel in the body.'],
      ['ARIA', 'Attributes that tell a screen reader more than HTML alone can say.'],
      ['Focus', 'The mark that shows which field receives what you type.']
    ],
    prereqs: [['html-basics', 'elements, attributes and buttons'], ['js-basics', 'variables, functions and conditions']],
    analogy: {
      title: 'the form at the counter',
      paras: [
        'In former times, Ana would have gone to the pool and filled in a sheet of paper. Next to each line was printed what belongs there. A date had three small boxes. A helpful person at the counter looked over your shoulder and said: "You have forgotten the date of birth."',
        'A web form has the same parts. The printed words are the **labels**. The small boxes are the **types**. The helpful person is the **browser**, which checks before anything is sent. But anybody can also throw a sheet into the letter box without passing the counter. So the office checks each sheet once more before it writes a child into the list. That is the **server**, and its check is the only one that counts.'
      ]
    },
    figures: [
      {
        id: 'label', viewBox: '0 0 720 250', title: 'A name that stays',
        desc: 'On the left a field with only a placeholder. Empty, it shows Child\'s name in pale letters. After typing it shows Mila Novak, and the name of the field has gone. On the right a field with a label. The label Child\'s name stands above the field and stays there. Its attribute for has the value child, and the field has the id child. A tap on the label puts the focus into the field.',
        caption: '`for` and `id` must be **the same word**. Then a tap on the label is as good as a tap on the field.',
        svg: `${T(170, 24, 'only a placeholder', 'd-title d-mid')}${T(540, 24, 'a real label', 'd-title d-mid')}${L('M352 12 V240')}
          ${T(12, 66, 'empty', S)}${B(80, 44, 250, 36, 'f-grey', ['Child\'s name', 'd-faint'])}${T(12, 126, 'filled in', S)}${B(80, 104, 250, 36, 'f-red', ['Mila Novak', 'd-text'])}${T(205, 172, 'name of the child, or of the parent?', 'd-bad d-mid')}
          ${B(380, 44, 150, 34, 'f-yellow', ['Child\'s name', 'd-bold'])}${B(380, 104, 330, 36, 'f-green', ['Mila Novak', 'd-text'])}${A('M455 78 V98', '-good')}${T(470, 95, 'a tap here lands in the field', S)}
          ${T(380, 178, '&lt;label for="child"&gt;', M)}${T(380, 204, '&lt;input id="child" name="child"&gt;', M)}${T(380, 232, 'the same word in for and id', 'd-good d-small')}`
      },
      {
        id: 'sent', viewBox: '0 0 720 330', title: 'What Ana sees, and what is sent',
        desc: 'Six rows. Child\'s name shows Mila Novak and is sent as child=Mila+Novak. Date of birth shows 12/04/2019 and is sent as born=2019-04-12. Swims 25 metres, no is chosen, and swims=no is sent. Email shows ana@post.example and is sent as email=ana%40post.example. Pool card shows 0427 and is sent as card=0427. The box Photos allowed is not ticked, and nothing is sent. A last row: a field without a name sends nothing.',
        caption: 'Each field sends `name=value`. An empty box and a field without a name send **nothing at all**, and there is no warning.',
        svg: `${T(180, 22, 'on the screen', 'd-dim d-mid')}${T(544, 22, 'in the request', 'd-dim d-mid')}${[
          ['Child\'s name', 'Mila Novak', 'child=Mila+Novak'], ['Date of birth', '12/04/2019', 'born=2019-04-12'], ['Swims 25 m?', '( ) yes (x) no ( ) not sure', 'swims=no'], ['Email', 'ana@post.example', 'email=ana%40post.example'], ['Pool card', '0427', 'card=0427'], ['Photos allowed', '[ &#160; ]', ''], ['no name', 'any value', '']
        ].map(([a, b, c], i) => { const y = 34 + i * 42; return `${T(12, y + 22, a, i === 6 ? 'd-bad' : 'd-text')}${B(126, y, 216, 34, 'f-grey', [b, s0])}${A(`M342 ${y + 17} H384`, c ? '-good' : '-bad')}${B(390, y, 318, 34, c ? 'f-green' : 'f-red', c ? [c, M] : ['nothing', 'd-small d-bad'])}`; }).join('')}`
      },
      {
        id: 'getpost', viewBox: '0 0 720 262', title: 'Two ways to send values',
        desc: 'Top row: a search for courses with GET. The address becomes /courses?age=8, the body is empty. One can save the address, share it, and load it again without harm. Bottom row: the registration with POST. The address is /register, and the values stand in the body. The address shows nothing private, and reloading would register again.',
        caption: 'GET **asks**, POST **does**. Whoever reloads a search gets the same list, and whoever reloads a registration may register twice.',
        svg: `${T(12, 30, 'GET', 'd-title')}${T(60, 30, 'find a course for a child of 8', 'd-dim')}${B(12, 42, 330, 44, 'f-blue', ['/courses?age=8', M])}${B(362, 42, 346, 44, 'f-grey', ['no body', S])}${T(177, 106, 'address', S + ' d-mid')}${T(535, 106, 'body', S + ' d-mid')}
          ${L('M12 126 H708')}${T(12, 158, 'POST', 'd-title')}${T(70, 158, 'register Mila', 'd-dim')}${B(12, 170, 330, 60, 'f-blue', ['/register', M])}${B(362, 170, 346, 60, 'f-green', ['child=Mila+Novak&amp;born=2019-04-12', M], ['&amp;swims=no&amp;email=ana%40post.example&amp;&#8230;', M])}${T(177, 250, 'address', S + ' d-mid')}${T(535, 250, 'body', S + ' d-mid')}`
      },
      {
        id: 'error', viewBox: '0 0 720 262', title: 'An error that nobody can miss',
        desc: 'On the left the email field with four parts from top to bottom: the label Email, the hint We send the confirmation here, the field with the wrong value ana.post.example, and the message Write an address with an @. On the right the attributes of the field: aria-invalid is true, and aria-describedby names email-hint and email-error. Arrows lead from these two names to the hint and the message.',
        caption: 'The message stands **at the field**, says **what to do**, and is connected with the field, so that it is read aloud as well.',
        svg: `${T(12, 32, 'Email', 'd-bold')}${B(12, 44, 316, 34, 'f-grey', ['We send the confirmation here.', s0])}${B(12, 92, 316, 40, 'f-red', ['ana.post.example', 'd-text'])}${B(12, 146, 316, 34, 'f-orange', ['Write an address with an @.', s0])}
          ${T(400, 32, 'the field says', 'd-dim')}${B(394, 92, 314, 40, 'f-blue', ['aria-invalid="true"', M])}${B(394, 44, 314, 34, 'f-blue', ['describedby: email-hint', M])}${B(394, 146, 314, 34, 'f-blue', ['describedby: email-error', M])}${A('M394 61 H334')}${A('M394 112 H334')}${A('M394 163 H334')}
          ${T(12, 210, 'one hears, roughly', 'd-dim')}${B(12, 220, 696, 34, 'f-green', ['"Email, invalid. We send the confirmation here. Write an address with an @."', s0])}`
      },
      {
        id: 'wall', viewBox: '0 0 720 262', title: 'There is a way around the browser',
        desc: 'Two ways lead to the server. At the top: the page of the pool in the browser, with the rules in the HTML, sends a checked request. At the bottom: a program such as curl, or a page that somebody has changed, sends a request without any check. Both arrive at the same door. There the server checks everything again. Only then does the value reach the list of the course.',
        caption: 'The check in the browser is **friendly**. The check on the server is **necessary**.',
        svg: `${B(12, 30, 180, 64, 'f-blue', ['the page', 'd-bold'], ['Ana, on her phone', S])}${A('M192 62 H226', '-good')}${B(232, 30, 150, 64, 'f-green', ['browser rules', 'd-bold'], ['required, type &#8230;', S])}${A('M382 62 L436 106', '-good')}
          ${B(12, 160, 180, 64, 'f-orange', ['a program', 'd-bold'], ['curl, a changed page', S])}${A('M192 192 H376 L436 152', '-bad')}${T(284, 182, 'no check on this way', 'd-small d-bad d-mid')}
          ${B(442, 88, 130, 82, 'f-yellow', ['the server', 'd-bold'], ['checks', s0], ['everything again', S])}${A('M572 129 H598', '-good')}${B(604, 98, 104, 62, 'f-green', ['the list of', s0], ['the course', s0])}`
      }
    ],
    steppers: [{
      id: 'ana', viewBox: '0 0 720 250', title: 'Ana registers Mila',
      desc: 'Seven frames with the form on the left, and browser and server on the right. Ana taps a label. The email field brings up the right keyboard. She sends the form with a wrong address, and the browser stops it. The message appears and the focus jumps to the field. After the correction the request goes out. The server does not know the card number 0472 and sends the form back with everything she typed. With 0427 it saves the registration.',
      svg: `<g class="step-frame" data-caption="Step 1: Ana taps the words Child&#39;s name, and not the narrow field. The focus still lands in the field, because the label is connected with it. The keyboard comes up.">${fr(empty, 0, 'f-yellow', [['label for="child"', M], ['focus: child', 'd-text']], 'f-blue', [['knows nothing yet', S]], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 2: at the email field the phone shows a keyboard with an @ key. The browser also offers her own address from its memory. She types it by hand, too fast.">${fr(['Mila Novak', '12/04/2019', 'no', 'ana.post', ''], 3, 'f-yellow', [['type="email"', M], ['autocomplete="email"', M]], 'f-blue', [['knows nothing yet', S]], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 3: she presses Register. The browser goes through the rules in the HTML. The address has no @, so the form is not sent. This took no time and used no network.">${fr(wrong, 3, 'f-red', [['typeMismatch: true', 'd-mono d-bad'], ['the form is not sent', 'd-text']], 'f-red', [['no request', S]], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 4: the page shows a message below the field and moves the focus there. Ana sees it, and somebody with a screen reader would hear it. Everything that she has typed is still there.">${fr(wrong, 3, 'f-red', [['"Write an address with an @."', 'd-text'], ['focus: email', 'd-text']], 'f-orange', [['no request', S]], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 5: she corrects the address. The message disappears as soon as the value is right. She presses Register again, all rules are satisfied, and now the request goes out.">${fr(good, 3, 'f-green', [['all rules satisfied', 'd-good']], 'f-green', [['POST /register', M], ['5 values in the body', S]], 'f-blue', A('M526 114 V128'))}</g>
        <g class="step-frame" data-caption="Step 6: the server checks everything again, and it knows more than the browser. The number 0472 has four digits, but there is no such card. It sends the form back with a message and with all the values.">${fr(good, 4, 'f-red', [['shows the form again', 'd-text'], ['nothing is lost', S]], 'f-orange', [['card 0472: unknown', 'd-bad'], ['nothing saved', S]], 'f-red')}</g>
        <g class="step-frame" data-caption="Step 7: she had swapped two digits. With 0427 the server saves the registration and sends the browser on to a new page. If Ana reloads this page, nothing is registered twice.">${fr(done, 4, 'f-green', [['opens /thanks', M], ['Mila has a place', 'd-good']], 'f-green', [['saved', 'd-good'], ['303, go to /thanks', M]], 'f-green')}</g>`
    }],
    bigPicture: [
      'A form is a conversation. The page asks, the person answers, and somebody checks. HTML already contains a good solution for most of it, and that solution works without a single line of JavaScript.',
      { stepper: 'ana' },
      'Two checks took place, and neither could replace the other. The browser was **fast**, and it found the missing @ before anything was sent. The server was **certain**, and only it could know which cards exist.'
    ],
    stepsIntro: ['The page is `https://pool.example/register`. The course is called "Seahorses", it begins on 19 July 2027, and it is for children aged 6 to 10. The form asks for the name of the child, the date of birth, whether the child can swim 25 metres, the email address of a parent, the pool card (if there is one), and whether photos may be taken.'],
    steps: [
      {
        title: 'give every field a label',
        body: [
          'A `<label>` is connected with its field in one of two ways. Either `for` in the label contains the `id` of the field, or the field stands inside the label.',
          { figure: 'label' },
          'What do you gain? A larger area to tap, which matters most for tiny checkboxes. And a screen reader reads the label when the focus reaches the field. Without it, one hears only "edit, blank".',
          'A placeholder cannot replace this. It disappears when you start to type, and it is usually so pale that many people cannot read it. Hints that people need, such as "four digits", belong in a line of text below the label.',
          'Questions with several choices have two levels. Each choice has its own label ("yes", "no"), and the whole question has a name as well. For this there is `<fieldset>` with `<legend>`: "Can your child swim 25 metres?" Without it, one would hear only "yes, radio button".'
        ]
      },
      {
        title: 'choose the type, the keyboard and the autofill',
        body: [
          'Three attributes make the work easier for Ana, and they are easy to mix up.',
          '`type` says **what** the value is. The browser adapts the field and checks the format. `autocomplete` says **whose** value it is, so that the browser can offer what it has stored. `inputmode` changes **only the keyboard** on the phone and checks nothing.',
          { table: { title: 'Which field for which value?', head: ['Value', 'Attributes', 'Why'], rows: [['Email of the parent', '`type="email" autocomplete="email"`', 'Keyboard with @, simple check, one tap to fill in'], ['Date of birth', '`type="date" autocomplete="off"`', 'The browser shows a calendar. It must not offer Ana\'s own birthday'], ['Pool card, 0427', '`type="text" inputmode="numeric"`', 'Keyboard with digits, but still a text'], ['Telephone', '`type="tel" autocomplete="tel"`', 'Keyboard for telephone numbers. The format is not checked'], ['Number of children', '`type="number" min="1" max="4"`', 'A real amount, with which one can calculate']] } },
          'Why is the card not a `number`? Because it is a **name made of digits**, and not an amount. Nobody adds two card numbers. In a number field, the arrow keys change the value, `1e3` counts as a valid number, and as soon as a program calculates with 0427, it becomes 427. A simple test is: does "plus one" make sense? If not, take a text field.'
        ]
      },
      {
        title: 'know what the form really sends',
        body: [
          'When the form is sent, the browser goes through all fields and builds a list of names and values. What counts is `name`. The `id` is only for the label, CSS and scripts.',
          { figure: 'sent' },
          'Look at the rows in which the two sides differ. A date is always sent as year, month, day, however it is shown. Special characters are encoded: a space becomes `+`, and `@` becomes `%40`. The server turns them back.',
          'And some things are missing. A box that is not ticked sends nothing, not even "no". So the server has to know that a missing `photos` means "not allowed". Fields with `disabled` send nothing either, while fields with `readonly` do.',
          'If a value does not arrive at the server, look for a missing `name` first. It is the most common reason, and the browser never complains about it.'
        ]
      },
      {
        title: 'choose between GET and POST, and between two buttons',
        body: [
          '`action` says where the form is sent, and `method` says how.',
          { figure: 'getpost' },
          'Use **GET** if the form only asks for something, such as a search. The address then contains the whole question, and you can save it or send it to a friend. Use **POST** if something is changed or if the values are private. Addresses end up in the history of the browser and in the logs of servers, and the name and birthday of a child do not belong there. POST does not encrypt anything, though. That is the job of `https`.',
          'After a successful POST, the server should not answer with a page directly. It answers with status 303 and a new address, here `/thanks`. The browser opens this page with GET. If Ana reloads it, only the thank-you page is loaded again.',
          'Now the buttons. A `<button>` inside a form sends it, even if you did not write that. This is the default. So a button that does something else, such as "Show the opening hours", needs `type="button"`. Without it, one tap sends a half-completed form.'
        ]
      },
      {
        title: 'let the browser check the simple rules',
        body: [
          'You write the rules as attributes, and the browser checks them when the form is sent. If a rule is broken, it does not send anything, puts the focus on the first wrong field, and shows a message.',
          { table: { title: 'The built-in rules', head: ['Attribute', 'In our form', 'What it does not notice'], rows: [['`required`', 'Name, date of birth, email', 'Three spaces count as a name'], ['`type="email"`', 'Email', '`ana@post` is accepted, and so is an address that does not exist'], ['`min`, `max`', 'Born from 2016-07-20 to 2021-07-19', 'Whether the date is true'], ['`pattern="[0-9]{4}"`', 'Pool card', 'An empty field is allowed, as long as there is no `required`'], ['`maxlength`', 'Name, at most 80 characters', 'Values that a script puts in']] } },
          'The two dates come from the age. A child who is at least 6 on 19 July 2027 was born on 19 July 2021 or earlier. A child who is not yet 11 was born on 20 July 2016 or later. Write this calculation next to the code, because it changes every summer.',
          'Be careful with strict patterns. Names contain spaces, hyphens, apostrophes and letters that you have never seen. A rule that rejects a real name is worse than none.'
        ]
      },
      {
        title: 'show errors so that everybody notices them',
        body: [
          'The messages of the browser are a good beginning, but they have limits. They look different in each browser, they disappear after a moment, and only one is visible at a time. For an important form, you can show your own messages and **keep the rules**.',
          { figure: 'error' },
          'Four things make a good message. It stands directly at its field. It says what to do, and not only "invalid". It does not rely on red alone, because not everybody sees the difference. And it is connected with the field in the code.',
          'For the connection there are two attributes. `aria-invalid="true"` says that the value is wrong. `aria-describedby` contains the `id` of the message, and of the hint too. When the focus reaches the field, a screen reader reads all of it.',
          'Then the right moment. Do not complain while somebody is still typing the first letters. Check when the form is sent, put the focus on the first wrong field, and from then on remove each message as soon as its value is right.',
          { callout: { kind: 'warn', paras: ['Never empty the form because of one mistake. Whoever has typed six answers on a phone will not do it a second time. This applies to the server as well: it sends all values back together with the message.'] } }
        ]
      },
      {
        title: 'check everything again on the server',
        body: [
          'Everything that you have built up to now runs on the device of somebody else. Anybody can open the DevTools there and delete `required`. Or they do not use your page at all.',
          { figure: 'wall' },
          'This need not be an attack. An old version of the page in an open tab, a browser extension or a mistake in your own script lead to the same result. The server sees only text, and it cannot know where the text comes from.',
          'So it checks each rule again: are all values there, is the date possible, is the name not too long? And it checks what only it can know: does this card exist, and is there a place left?',
          'Never trust hidden fields either. If the price of the course stood in `<input type="hidden">`, anybody could change it to 1. Send only the name of the course, and look up the price on the server.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Before the form goes live' },
      { ordered: ['Tap each label. Does the focus land in the right field?', 'Fill in the form on a phone, with one hand. Is the right keyboard there each time?', 'Fill it in with the keyboard alone. Does Enter send it?', 'Make every possible mistake once. Does each message say what to do?', 'Look in the Network panel at what is sent. Is each `name` there?', 'Send the request without the page, for example with `curl`. Does the server refuse wrong values?'] }
    ],
    staffIntro: 'A staff-level answer adds four points: ask for less, keep the rules in one place, be ready for the same form twice, and measure where people give up.',
    staffPoints: [
      { title: 'The best field is the one that you leave out', body: [
        'Each question costs time and is a possible mistake. And data about children have to be protected, deleted in time, and explained to the parents. What you never ask for, you cannot lose.',
        { callout: { kind: 'staff', paras: ['For each field I would ask: who reads this answer, and what do they do with it? The pool wanted a postal address "because the paper form had one". Nobody ever sent a letter, so the field went.'] } }
      ] },
      { title: 'Write each rule only once', body: [
        'The limits for the date of birth now stand in the HTML and on the server. If somebody changes only one of them next summer, parents see a form that accepts what the server refuses.',
        'So let the server fill the limits into the page, from the same settings with which it checks. If browser and server both use JavaScript, a shared description of the rules (a schema) can do this. The server still has to run the check itself. Sharing the rules does not mean trusting the result.'
      ] },
      { title: 'Expect the same form twice', body: [
        'The queue moves, the signal is weak, and Ana taps "Register" three times. Switching the button off after the first tap helps, but not if the answer is lost and she tries again.',
        'So the server puts a random number into a hidden field when it builds the form. If the same number arrives a second time, it does not register again but shows the first result. This is called an **idempotency key**. It is a rare case of a hidden field that is useful, because nobody gains anything by changing it.'
      ] },
      { title: 'Measure where people give up', body: [
        'Count for each field how often it causes an error, and how many people leave the page afterwards. Count only the name of the field and never the value.',
        'If a third of all errors come from the pool card, people are not careless. The question is unclear. Often one sentence helps more than any code: "The number is on the back, at the top."',
        { callout: { kind: 'version', paras: ['For styles there is `:user-invalid`. Unlike `:invalid`, it matches only after somebody has used the field, so an empty form is not red from the start. It works in all major browsers since November 2023.'] } }
      ] }
    ],
    walks: [
      { label: 'register.html: the form', lang: 'html',
        code: `<!-- register.html: works without any JavaScript -->
<form id="register" action="/register" method="post">
  <label for="child">Child's name</label>
  <input id="child" name="child" required maxlength="80" autocomplete="off"
         aria-describedby="child-error">
  <p id="child-error" class="error"></p>

  <label for="born">Date of birth</label>
  <input id="born" name="born" type="date" required autocomplete="off"
         min="2016-07-20" max="2021-07-19" aria-describedby="born-error">
  <p id="born-error" class="error"></p>

  <fieldset>
    <legend>Can your child swim 25 metres?</legend>
    <label><input type="radio" name="swims" value="yes"> yes</label>
    <label><input type="radio" name="swims" value="no"> no</label>
    <label><input type="radio" name="swims" value="unsure" checked> not sure</label>
  </fieldset>

  <label for="email">Email</label>
  <p id="email-hint">We send the confirmation here.</p>
  <input id="email" name="email" type="email" required autocomplete="email"
         aria-describedby="email-hint email-error">
  <p id="email-error" class="error"></p>

  <label for="card">Pool card (optional, four digits)</label>
  <input id="card" name="card" inputmode="numeric" pattern="[0-9]{4}"
         autocomplete="off" aria-describedby="card-error">
  <p id="card-error" class="error"></p>

  <label><input type="checkbox" name="photos" value="yes"> Photos allowed</label>
  <button>Register</button>
</form>`,
        notes: [
          'Each `for` has a partner with the same `id`. The choices stand inside their labels, so they need no `for`.',
          'All three choices have the same `name`. That is what makes them a group in which only one can be chosen. "Not sure" is chosen from the start, so this question cannot cause an error.',
          'The empty paragraphs wait for messages. `aria-describedby` already points to them, and as long as they are empty, nothing is read.',
          '"Optional" is written in the label. If most fields are required, mark the few that are not.',
          'The button has no `type`, so it sends the form. Here this is what we want.'
        ] },
      { label: 'the request: what leaves the phone', lang: 'http',
        code: `POST /register HTTP/1.1
Host: pool.example
Content-Type: application/x-www-form-urlencoded

child=Mila+Novak&born=2019-04-12&swims=no&email=ana%40post.example&card=0427`,
        notes: [
          'The last line is the body. It contains five pairs, joined with `&`, in the order of the form.',
          '`photos` is missing, because Ana has not ticked the box.',
          'The long word after `Content-Type` is the usual format for forms. For uploading files you need `enctype="multipart/form-data"` in the `<form>`.',
          'With GET, the same pairs would stand in the address after a `?`, visible for everybody who sees the address.'
        ] },
      { label: 'form.js: our own messages, with the rules of the browser', lang: 'js',
        code: `// form.js: loaded with defer. Without it, the browser shows its own messages
const form = document.querySelector('#register');
form.noValidate = true;

const messages = {
  child: 'Write the name of your child.',
  born: 'The course is for children born from 20 July 2016 to 19 July 2021.',
  email: 'Write an address with an @.',
  card: 'The card number has four digits.'
};

function check(field) {
  const ok = field.validity.valid;
  document.querySelector('#' + field.name + '-error').textContent = ok ? '' : messages[field.name];
  field.setAttribute('aria-invalid', String(!ok));
  return ok;
}

form.addEventListener('submit', event => {
  const wrong = Object.keys(messages).map(name => form.elements[name]).filter(field => !check(field));
  if (wrong.length > 0) {
    event.preventDefault();
    wrong[0].focus();
  }
});

form.addEventListener('input', event => {
  if (event.target.getAttribute('aria-invalid') === 'true') check(event.target);
});`,
        notes: [
          '`noValidate` switches off the bubbles of the browser, but **not** its rules. `field.validity.valid` still tells us the result. Because a script sets it, the built-in check remains if the script does not load.',
          '`check` writes or removes the message and sets `aria-invalid`. There is no second description of the rules here.',
          'On sending, **all** four fields are checked, so all messages appear together. Then the focus goes to the first wrong field.',
          'If nothing is wrong, the script does nothing. The browser sends the form in the usual way.',
          'The last part removes a message as soon as the value is right. It leaves fields alone that have not been marked yet.'
        ] },
      { label: 'check-registration.js: the check that counts', lang: 'js',
        code: `// check-registration.js: runs on the server, with Node
const cards = new Set(['0427', '1180']);
const isDate = s => !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;

function checkRegistration(body) {
  const data = new URLSearchParams(body);
  const get = name => (data.get(name) ?? '').trim();
  const errors = {};

  if (get('child') === '' || get('child').length > 80) errors.child = 'Write the name of your child.';
  if (!isDate(get('born')) || get('born') < '2016-07-20' || get('born') > '2021-07-19') {
    errors.born = 'The course is for children born from 20 July 2016 to 19 July 2021.';
  }
  if (!['yes', 'no', 'unsure'].includes(get('swims'))) errors.swims = 'Choose one of the three answers.';
  if (!/^[^@\\s]+@[^@\\s]+$/.test(get('email'))) errors.email = 'Write an address with an @.';
  if (get('card') !== '' && !cards.has(get('card'))) errors.card = 'We do not know this card.';
  return errors;
}

console.log(checkRegistration('child=Mila+Novak&born=2019-04-12&swims=no&email=ana%40post.example&card=0427'));
console.log(checkRegistration('child=+++&born=2019-02-30&card=0472'));
// {}
// { child: ..., born: ..., swims: ..., email: ..., card: 'We do not know this card.' }`,
        notes: [
          '`URLSearchParams` takes the body apart and turns `+` and `%40` back into a space and an @.',
          '`trim` removes spaces at both ends. So three spaces are not a name here, although they satisfied `required` in the browser.',
          '`isDate` refuses 30 February, and also half a date such as `2019-04`. After that, dates can be compared like words, because the year comes first.',
          'An empty object means that everything is right. Otherwise the server builds the form again, with all values and with these messages at the fields.',
          'The email check is deliberately simple. Only the confirmation message shows whether the address really works.'
        ] }
    ],
    demos: [
      {
        title: 'What is really sent?',
        intro: 'This is a real form, but it sends nothing. Change the answers, and watch the request that the browser would build.',
        markup: `<form class="fs-form"><div class="demo-controls"><label>Child's name <input type="text" name="child" value="Mila Novak" autocomplete="off"></label><label>Date of birth <input type="date" name="born" value="2019-04-12"></label><label>Pool card <input type="text" name="card" value="0427" inputmode="numeric" autocomplete="off" class="fs-card"></label></div>
          <fieldset class="fs-set"><legend>Can your child swim 25 metres?</legend><label><input type="radio" name="swims" value="yes"> yes</label> <label><input type="radio" name="swims" value="no" checked> no</label> <label><input type="radio" name="swims" value="unsure"> not sure</label></fieldset>
          <p><label><input type="checkbox" name="photos" value="yes" class="fs-photos"> Photos allowed</label></p></form>
          <div class="demo-controls"><label>Method <select class="fs-method"><option value="POST">POST</option><option value="GET">GET</option></select></label><label>The pool card field <select class="fs-state"><option value="ok">is written correctly</option><option value="noname">has no name</option><option value="disabled">is disabled</option></select></label></div>
          <div class="demo-stage"><p>Address: <code class="fs-address"></code></p><p>Body: <code class="fs-body"></code></p></div><p class="demo-readout fs-read" aria-live="polite"></p>`,
        css: '.fs-set{border:1px solid #64748b;border-radius:8px;margin:10px 0;padding:8px 14px}.fs-set label{margin-right:14px}.fs-address,.fs-body{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s), form = $('.fs-form'), card = $('.fs-card');
          function draw() {
            const state = $('.fs-state').value, get = $('.fs-method').value === 'GET';
            if (state === 'noname') card.removeAttribute('name'); else card.setAttribute('name', 'card'); card.disabled = state === 'disabled';
            const data = new FormData(form), text = new URLSearchParams(data).toString(), count = [...data].length;
            G.put($('.fs-address'), '/register' + (get ? '?' + text : '')); G.put($('.fs-body'), get ? '(empty)' : text);
            const missing = [data.has('card') ? null : 'the pool card', data.has('photos') ? null : 'the box for photos'].filter(Boolean);
            G.put($('.fs-read'), count + ' values are sent.' + (missing.length ? ' Missing: ' + missing.join(' and ') + '.' : ' Nothing is missing.') + (get ? ' All of them can be read in the address.' : ''));
          }
          form.addEventListener('submit', e => e.preventDefault()); root.addEventListener('input', draw); root.addEventListener('change', draw); draw();
        },
        read: 'The list comes from `FormData`, which collects the fields in the same way as a real form. Take away the `name` of the card field: on the screen nothing changes, and the value is gone.'
      },
      {
        title: 'Ask the browser for its opinion',
        intro: 'Choose a field, type something, or go through the examples. The answer comes from your own browser.',
        markup: `<div class="demo-controls"><label>Field <select class="fv-kind"><option value="email">Email</option><option value="child">Child's name</option><option value="card">Pool card</option><option value="born">Date of birth</option></select></label><span class="fv-slot"></span><button type="button" class="fv-next">Next example</button></div>
          <div class="demo-stage"><p>In the HTML: <code class="fv-html"></code></p><p>Broken rules: <code class="fv-flags"></code></p><p>Message of the browser: <span class="fv-own"></span></p></div><p class="demo-readout fv-read" aria-live="polite"></p>`,
        css: '.fv-html{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s); let field, at = 0;
          const kinds = {
            email: [{ type: 'email', required: true }, ['ana.post.example', 'ana@post', 'ana@post.example', '']], child: [{ type: 'text', required: true, maxlength: '80' }, ['', '   ', 'Mila Novak']],
            card: [{ type: 'text', inputmode: 'numeric', pattern: '[0-9]{4}' }, ['427', '0427', '']], born: [{ type: 'date', required: true, min: '2016-07-20', max: '2021-07-19' }, ['2022-01-01', '2015-05-05', '2019-04-12', '']]
          };
          function draw() {
            const v = field.validity, flags = [], value = field.value, kind = $('.fv-kind').value; for (const k in v) if (v[k] === true && k !== 'valid') flags.push(k);
            G.put($('.fv-flags'), flags.join(', ') || 'none'); G.put($('.fv-own'), field.validationMessage || 'none');
            let text = v.valid ? 'Allowed.' : 'Not allowed. The form would not be sent.';
            if (v.valid && kind === 'child' && !value.trim()) text += ' But these are only spaces. The server has to look more closely.';
            if (v.valid && kind === 'email' && !value.split('@')[1].includes('.')) text += ' But there is probably something missing after the @.';
            if (v.valid && kind === 'card' && value === '') text += ' The field is empty, and without "required" that is fine.';
            G.put($('.fv-read'), text);
          }
          function example(i) { const list = kinds[$('.fv-kind').value][1]; at = i % list.length; field.value = list[at]; draw(); }
          function build() {
            const attrs = kinds[$('.fv-kind').value][0]; field = G.el('input', Object.assign({ class: 'fv-field', autocomplete: 'off' }, attrs)); field.addEventListener('input', draw);
            G.put($('.fv-slot'), G.el('label', {}, 'Value ', field)); G.put($('.fv-html'), '<input ' + Object.entries(attrs).map(([k, x]) => x === true ? k : k + '="' + x + '"').join(' ') + '>'); example(0);
          }
          $('.fv-kind').addEventListener('change', build); $('.fv-next').addEventListener('click', () => example(at + 1)); build();
        },
        read: 'Look at the values that are allowed although they are wrong: `ana@post` as an address, and three spaces as a name. The built-in rules look only at the form of a value and not at its sense. The message appears in the language of your browser.'
      }
    ],
    mistakes: [
      { wrong: 'The placeholder says what belongs in the field, so I do not need a label.', right: 'It disappears with the first letter and is often too pale. Use a `<label>`, and use a placeholder at most for an example.' },
      { wrong: 'The field has an `id`, so its value is sent.', right: 'Only the `name` counts. A field without a `name` is left out without any warning.' },
      { wrong: 'It consists of digits, so it is `type="number"`.', right: 'Card numbers, postcodes and codes are names made of digits. Use a text field with `inputmode="numeric"`.' },
      { wrong: 'The browser has checked it, so the server can save it.', right: 'Anybody can send a request without your page. The server must check every rule again.' },
      { wrong: 'I paint the frame of the field red, and that is enough.', right: 'Not everybody sees red, and a screen reader does not see any frame. Write a sentence, and connect it with the field.' },
      { wrong: 'POST is safe, because nobody can see the values.', right: 'POST only keeps them out of the address. `https` encrypts them on the way, with GET and with POST.' },
      { wrong: 'I tested it with correct values, and it works.', right: 'Make each mistake once, on a phone and with the keyboard alone. After the release, count the errors for each field.' }
    ],
    say: [
      'I start with a real form element and a label for each field, connected with for and id. Groups of radio buttons get a fieldset with a legend. A placeholder is not a label, because it disappears.',
      'Then I choose type, autocomplete and inputmode, so that the phone shows the right keyboard and the browser can fill in known values. The name of a field decides what is sent. I use GET for a search and POST when something changes, and after a successful POST the server redirects.',
      'For checking I use the built-in rules first: required, type, min and max, pattern. If I want my own messages, I switch off the bubbles with noValidate and read the result from validity. The message stands at the field, is linked with aria-describedby, the field gets aria-invalid, and the focus goes to the first error.',
      'All of this is only help for the user. The server checks everything again, because a request can be sent without my page. If something is wrong, it sends the form back with all the values.'
    ],
    follow: [
      ['Should the button be disabled until everything is right?', 'I would not do it. A grey button does not say what is missing, and with the keyboard it may not even be reachable. If people can press it, they get a clear list of what is still wrong. The price is that some press too early, but that costs nothing, because the check takes place in the browser. While the request is running, I do block a second one.'],
      ['When do you check: while typing, when leaving the field, or when sending?', 'When sending in any case. Checking when somebody leaves a field can help in long forms, but it also complains about fields that somebody only passed through. While typing I only remove messages, and never add them. An exception is something like the strength of a new password, where constant feedback helps.'],
      ['What is the difference between `submit()` and `requestSubmit()`?', '`form.submit()` sends at once: no check of the rules and no `submit` event. `form.requestSubmit()` behaves as if somebody had pressed the button, with both. So I use `requestSubmit()` in scripts. With `submit()` one would skip exactly the code that shows the messages.'],
      ['Why not simply send everything with `fetch`?', 'That is possible and sometimes nicer, because the page stays. But then I have to do by hand what the browser does for nothing: show that something is happening, deal with errors, block double sending, move the focus. I would first build the form so that it works without a script and then add `fetch`. If the script fails to load, parents can still register.'],
      ['How do you deal with a long form?', 'First I would try to make it shorter. If that is not possible, I would divide it into steps with one topic each, show how many there are, and save after each step. For six fields as here, one page is clearly better.']
    ],
    quiz: [
      ['A parent types a value into a field, but it does not arrive at the server. All the others do. What do you look at first?', 'The `name` of this field. If it is missing, the value is not sent. After that, look whether the field is `disabled`.'],
      ['The box "Photos allowed" is not ticked. What does the server receive?', 'Nothing. There is no `photos` in the request at all. The server has to treat the missing value as "not allowed".'],
      ['A tap on "Show the opening hours" inside the form sends the form. Why?', 'A `<button>` in a form has the type `submit` if nothing else is written. Give it `type="button"`.'],
      ['The value is `ana@post`. Does `type="email"` accept it?', 'Yes. The rule requires something before and after the @, but no dot. Whether the address works is shown only by a message to it.'],
      ['A child was born on 20 July 2021. Does the field with `max="2021-07-19"` accept the date?', 'No. On the first day of the course, 19 July 2027, the child is still 5. The flag is called `rangeOverflow`.'],
      ['Your form has `noValidate`, and `form.js` calls `field.validity.valid`. Does `required` still have an effect?', 'Yes. `noValidate` only stops the automatic check when the form is sent. The rules still exist, and `validity` reports them.'],
      ['A colleague puts the price of the course into a hidden field, so that the server need not look it up. What do you say?', 'No. Anybody can change it before sending. The server should receive only the course and find the price itself.']
    ],
    takeaways: [
      'Every field needs a `<label>`, and every group of choices needs a `<fieldset>` with a `<legend>`.',
      '`type` says what a value is, `autocomplete` whose it is, and `inputmode` only chooses the keyboard.',
      'The `name` decides what is sent. Empty boxes and fields without a name send nothing.',
      'GET asks and shows the values in the address. POST changes something and puts them in the body.',
      'A `<button>` in a form sends it, unless you write `type="button"`.',
      'Use the built-in rules first, and read their result from `validity` if you want your own messages.',
      'An error stands at its field, says what to do, and is linked with `aria-describedby`.',
      'The server checks everything again, and it never throws away what somebody has typed.'
    ],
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
    portal: {
      good: [
        'Give each field a `<label>`, the right `type` and `autocomplete`, and a `name`, because only named fields are sent. Use GET for searching and POST for changing.',
        'Use the built-in rules, show each error at its field with `aria-describedby` and `aria-invalid`, and check everything again on the server.'
      ],
      code: { lang: 'html', tags: ['html', 'forms', 'validation', 'accessibility'], src: '<label for="email">Email</label>\n<input id="email" name="email" type="email" required autocomplete="email"\n       aria-invalid="true" aria-describedby="email-error">\n<p id="email-error">Write an address with an @.</p>' }
    }
  });
})();
