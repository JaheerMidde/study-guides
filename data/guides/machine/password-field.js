(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: Nell's form on the left, what the code knows on the right.
  // o: field, pressed, rules (3 booleans), strength, err, facts (lines), k, note
  const fr = o => `${T(180, 20, 'what Nell sees', 'd-dim d-mid')}${T(540, 20, 'what the code knows', 'd-dim d-mid')}
    ${B(12, 30, 336, 214, 'f-none')}${B(24, 42, 200, 32, o.err ? 'f-red' : 'f-grey', [o.field, M])}${B(232, 42, 104, 32, o.pressed ? 'f-blue' : 'f-grey', ['Show password', s0])}
    ${['15 characters', 'not common', 'not club or email'].map((s, i) => T(28, 104 + i * 26, (o.rules[i] ? '✓ ' : '○ ') + s + (o.rules[i] ? ': done' : ': to do'), (o.rules[i] ? 'd-good' : 'd-dim') + ' d-small')).join('')}
    ${T(28, 190, o.strength, s0)}${o.err ? T(28, 220, 'cannot be used yet', 'd-bad d-small') : ''}
    ${B(372, 30, 336, 214, o.k || 'f-purple')}${o.facts.map((s, i) => T(388, 62 + i * 28, s, M)).join('')}
    ${B(12, 256, 696, 38, 'f-none', [o.note, s0])}`;

  registerGuide('password-field', {
    schema: 2,
    id: 'password-field', track: 'machine', order: 6, level: 'Easy',
    title: 'Password Field (show/hide, rules, strength)',
    concepts: ['react', 'forms', 'accessibility', 'security', 'machine coding'],
    build: {
      time: '25 min',
      needs: [
        'Show and hide button',
        'Live list of rules',
        'Strength shown with text, not only colour',
        'Focus stays in the field when toggling'
      ]
    },
    verified: '2026-12-24',
    goal: 'Nell is opening an account at the Hedgerow Seed Swap club, where members list the beans and tomatoes they can share. One field stands between her and the account: the password. By the end of this guide you will be able to build that field in React: a show button that does not steal the cursor, a list of rules that follows the typing, a strength text that does not pretend, the attributes that password managers and screen readers need, and the rules that current guidance asks for.',
    question: ['Password Field (show/hide, rules, strength).'],
    ask: [
      'Build a password field with a **show and hide** button, a **live list of rules** and a **strength** shown in words.',
      'Where does the **focus** go when somebody presses Show?',
      'Which **rules** should a password really have today?',
      'What must the **server** still do?'
    ],
    plain: 'Somebody has to invent a password and type it blind. How do I help them to get it right, without annoying them and without making anything less safe?',
    expects: [
      'That you **calculate** the rules and the strength from the value instead of storing them.',
      'That the show control is a real **button** with a clear name and state, and does not submit the form.',
      'That errors appear **after a try**, and are connected to the field.',
      'That password managers can **fill and paste**, with the right `autocomplete` values.',
      'That you prefer **length and a blocklist** to rules about capitals and symbols, and that the server checks again.'
    ],
    words: [
      ['Derived value', 'A value that is calculated from state while rendering, and is not stored separately.'],
      ['Accessible name', 'The words that say which control this is, such as "Show password".'],
      ['`aria-pressed`', 'Marks a button as a toggle and says whether it is on.'],
      ['`aria-describedby`', 'Points from a field to text that a screen reader reads after its name.'],
      ['`aria-invalid`', 'Says that the value of a field is not accepted.'],
      ['`autocomplete`', 'An attribute that tells the browser and password managers what a field is for.'],
      ['Password manager', 'A program that invents, stores and fills in passwords.'],
      ['Passphrase', 'A long password made of several words.'],
      ['Composition rules', 'Rules such as "one capital, one number and one symbol".'],
      ['Blocklist', 'A list of passwords that are refused, because attackers try them first.'],
      ['NIST SP 800-63B', 'A guideline of a United States standards body about signing in, followed far beyond the government.'],
      ['OWASP', 'A non-profit project that publishes advice on web security, including short "cheat sheets".'],
      ['Hash', 'A scrambled form of a password that the server stores instead of the password itself.'],
      ['Code point', 'One character in Unicode. Some, such as 🌱, take two units in a JavaScript string.']
    ],
    prereqs: [['html-forms', 'labels, types and submitting a form'], ['react-basics', 'state and controlled fields'], ['accessibility-basics', 'names, states and announcements']],
    analogy: {
      title: 'the new lock on the seed cupboard',
      paras: [
        'The club has a cupboard with a number lock, and every new member sets an own code. The volunteer at the desk helps. They cover the dial while you turn it, and lift their hand if you ask to see. They say "that one is too short" while you are still standing there, not a week later.',
        'The volunteer does **not** say "it must have a seven and a nine in it", because then everybody would choose the same kind of code. They refuse the codes that thieves try first. They do not write your code on a list. And the cupboard itself checks the code, not only the volunteer. The field you build is this volunteer: **helpful at the desk, but not the lock**.'
      ]
    },
    figures: [
      {
        id: 'parts', viewBox: '0 0 720 262', title: 'One field and what belongs to it',
        desc: 'On the left the label New password, the input, the button Show password, the list of three rules, the strength line and, after a failed try, an error line. Arrows from the input to the rules, the strength line and the error show that aria-describedby connects them.',
        caption: 'The help texts are **attached** to the field, so a screen reader reads them when Nell arrives there.',
        svg: `${T(130, 24, 'New password', 'd-bold')}${B(130, 34, 260, 38, 'f-blue', ['input', M])}${B(404, 34, 150, 38, 'f-grey', ['Show password', s0])}
          ${B(130, 96, 424, 70, 'f-grey', ['rules: 15 characters, not common,', s0], ['not the club name or your email', s0])}${B(130, 178, 424, 30, 'f-grey', ['strength, in words', s0])}${B(130, 220, 424, 30, 'f-red d-dash', ['error: only after a try', s0])}
          ${L('M130 53 H60 V235')}${A('M60 131 H126')}${A('M60 193 H126')}${A('M60 235 H126')}${T(568, 135, 'described by', S)}${T(568, 197, 'described by', S)}${T(568, 239, 'only when invalid', S)}`
      },
      {
        id: 'derive', viewBox: '0 0 720 208', title: 'Calculated, not stored',
        desc: 'Two pieces of state, the password and the email, go into the function checkPassword. It returns the three rules, the strength text and whether the password is accepted. Nothing of this output is stored.',
        caption: 'Change the password and **everything** on the right follows in the same render.',
        svg: `${B(12, 46, 170, 44, 'f-purple', ['state: password', s0])}${B(12, 110, 170, 44, 'f-purple', ['state: email', s0])}${A('M182 68 L262 92')}${A('M182 132 L262 108')}${B(268, 70, 190, 60, 'f-blue', ['checkPassword()', M], ['a plain function', S])}
          ${A('M458 86 L530 44', '-good')}${A('M458 100 H530', '-good')}${A('M458 114 L530 156', '-good')}${B(536, 24, 172, 40, 'f-green', ['3 rules', s0])}${B(536, 80, 172, 40, 'f-green', ['strength text', s0])}${B(536, 136, 172, 40, 'f-green', ['accepted: yes or no', s0])}${T(360, 196, 'no useState and no useEffect for any of the green boxes', 'd-dim d-mid')}`
      },
      {
        id: 'focus', viewBox: '0 0 720 252', title: 'Where the focus goes',
        desc: 'Three rows. A mouse click on a plain button moves the focus to the button. With preventDefault on mousedown the focus and the cursor stay in the field. With the keyboard the user tabs to the button, and the focus stays on the button after pressing it; Shift and Tab back to the field selects all its text.',
        caption: 'The mouse should not **pull** the focus away. The keyboard user went there on purpose.',
        svg: `${[['mouse, plain button', 'focus jumps to the button', 'f-red'], ['mouse, preventDefault on mousedown', 'focus and cursor stay in the field', 'f-green'], ['keyboard: Tab, then Space', 'focus stays on the button', 'f-blue']].map(([a, b, k], i) => `${B(12, 16 + i * 62, 330, 46, 'f-grey', [a, s0])}${A(`M342 ${39 + i * 62} H388`)}${B(394, 16 + i * 62, 314, 46, k, [b, s0])}`).join('')}${T(360, 220, 'seen in Chrome 159. After Shift+Tab back, the whole text was selected.', 'd-dim d-mid d-small')}${T(360, 242, 'the cursor was at position 3 before each case', S + ' d-mid')}`
      },
      {
        id: 'length', viewBox: '0 0 720 208', title: 'The numbers of NIST, drawn to scale',
        desc: 'A line from 0 to 64 characters. A mark at 8: the least when the password is only one of two sign-in steps. A mark at 15: the least when the password is the only step. A mark at 64: a site should accept at least this many. Nell tries 9 characters, which is below 15, then 27, which is above.',
        caption: 'The club has **no second step**, so the minimum is 15.',
        svg: `${L('M40 100 H680')}${[[0, '0'], [8, '8'], [15, '15'], [64, '64']].map(([n, t]) => L(`M${40 + n * 10} 92 V108`) + T(40 + n * 10, 126, t, S + ' d-mid')).join('')}
          <rect class="f-red" x="40" y="94" width="150" height="12"/><rect class="f-green" x="190" y="94" width="490" height="12"/>
          ${T(120, 56, 'with a second step: 8', 'd-end d-small d-text')}${A('M122 62 V90')}${T(190, 36, 'password alone: 15', 'd-bold d-small d-mid')}${A('M190 44 V90', '-good')}${T(680, 56, 'accept at least 64', 'd-end d-small d-text')}${A('M680 64 V90')}
          ${A('M130 158 V134', '-bad')}${T(130, 176, 'sunflower: 9', 'd-bad d-small d-mid')}${A('M310 158 V134', '-good')}${T(310, 176, 'my beans climb the old gate: 27', 'd-good d-small d-mid')}`
      },
      {
        id: 'server', viewBox: '0 0 720 222', title: 'The browser helps, the server decides',
        desc: 'Left: the browser shows rules and strength. Anybody can skip it by sending a request directly. Right: the server checks the rules again, limits the number of tries, and stores a salt and an Argon2id hash. The password itself is not stored and not logged.',
        caption: 'A check in the browser is **advice**. The check on the server is the rule.',
        svg: `${B(12, 24, 250, 130, 'f-blue', ['browser', 'd-bold'], ['rules and strength', s0], ['helps Nell while she types', S])}${A('M262 70 H414')}${T(338, 60, 'HTTPS, POST', S + ' d-mid')}${B(420, 24, 288, 130, 'f-green', ['server', 'd-bold'], ['checks again, limits tries', s0], ['stores salt + Argon2id hash', s0])}
          <path class="d-arrow-bad d-dash" d="M12 196 C 200 196, 330 190, 414 140"/>${T(20, 186, 'a request without your page', 'd-bad d-small')}${T(564, 192, 'never logged, never stored as text', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'nell', viewBox: '0 0 720 300', title: 'Nell chooses a password',
      desc: 'Seven frames with Nell\'s form on the left and the values in the code on the right. She types sunflower, presses Show password, tries to create the account and is told that it cannot be used yet, then types the club name with a year, which is weak, then a long passphrase, and finally the server checks and stores a hash.',
      svg: `<g class="step-frame" data-caption="Step 1: the empty form. All three rules say to do. No error is shown, because Nell has not done anything wrong yet.">${fr({ field: '', rules: [0, 0, 0], strength: 'Strength: nothing typed yet', facts: ['password: ""', 'show: false', 'tried: false'], note: 'aria-invalid is false' })}</g>
        <g class="step-frame" data-caption="Step 2: Nell types sunflower, 9 characters. Two rules are done, the length is not. The status region says: 2 of 3 rules done.">${fr({ field: '•••••••••', rules: [0, 1, 1], strength: 'Strength: too short, 6 more to go', facts: ['password: 9 characters', 'show: false', 'tried: false'], note: 'all three lines are calculated during rendering' })}</g>
        <g class="step-frame" data-caption="Step 3: she presses Show password with the mouse. The type becomes text and the button is pressed. The focus stays in the field.">${fr({ field: 'sunflower', pressed: 1, rules: [0, 1, 1], strength: 'Strength: too short, 6 more to go', facts: ['password: 9 characters', 'show: true', 'aria-pressed: true'], note: 'only the type of the input has changed' })}</g>
        <g class="step-frame" data-caption="Step 4: she presses Create account. The field is hidden again and marked invalid, a message appears, and the focus goes to the field.">${fr({ field: '•••••••••', err: 1, rules: [0, 1, 1], strength: 'Strength: too short, 6 more to go', facts: ['tried: true', 'show: false', 'aria-invalid: true', 'focus: the field'], k: 'f-red', note: 'now, and not before, an error is shown' })}</g>
        <g class="step-frame" data-caption="Step 5: she types hedgerowseedswap2026. It has 20 characters, but it is the club name with a year, so an attacker would try it early.">${fr({ field: '••••••••••••••••••••', err: 1, rules: [1, 1, 0], strength: 'Strength: weak, would be guessed early', facts: ['characters: 20', 'without the year:', '  the club name', 'aria-invalid: true'], k: 'f-orange', note: 'long is not enough if it is expected' })}</g>
        <g class="step-frame" data-caption="Step 6: she types a passphrase of 27 characters with spaces. All rules are done, the error goes away, and the strength says long.">${fr({ field: '•••••••••••••••••••••••', rules: [1, 1, 1], strength: 'Strength: long, use it on this site only', facts: ['characters: 27', 'ok: true', 'aria-invalid: false'], k: 'f-green', note: 'no capital, number or symbol was needed' })}</g>
        <g class="step-frame" data-caption="Step 7: she sends the form. The server checks the rules again, adds a random salt, computes an Argon2id hash and stores salt and hash. The password itself is kept nowhere.">${fr({ field: '•••••••••••••••••••••••', rules: [1, 1, 1], strength: 'account created', facts: ['server: checks again', 'stores: salt, hash', 'stores no password', 'logs no password'], k: 'f-green', note: 'the dots are on the screen only' })}</g>`
    }],
    bigPicture: [
      'A password field is an ordinary input with three helpers around it: a switch for seeing, a list that explains what is wanted, and an honest word about strength. The difficulty is in the details, because a small mistake here hits **every** member, at the door.',
      { figure: 'parts' },
      'Keep one fact in mind through the whole exercise. Everything you build in the browser exists to **help the person**. It protects nothing, because anybody can send a request to your server without opening your page.'
    ],
    stepsIntro: ['You have 25 minutes. Build in this order: the form and the field, the show button, the rules as a function, the connections for screen readers, then submit. Say early that the server must check everything again, and that this is not a real strength estimator.'],
    steps: [
      {
        title: 'start with a form that managers understand',
        body: [
          'Use a real `<form>` with a `<label>` for each field. The password input gets `type="password"` and `autocomplete="new-password"`. This value tells a password manager that a new password is wanted, so it can offer to invent one and will not fill in an old one. On a sign-in form the value is `current-password`, and the field with the email gets `autocomplete="username"`.',
          'Set `method="post"` on the form. If your script has not loaded yet and Nell presses Enter, a form without it sends the values in the **address** of the page, where they land in the history and in server logs.',
          'Add `autoCapitalize="none"` and `spellCheck={false}`. Both matter once the text is visible. A phone would otherwise capitalise the first letter, and MDN warns that some spelling checkers send the text of a field to another company.',
          'Do not add `maxLength`. A browser silently cuts off what goes beyond it, so a long pasted password would be saved shorter than Nell thinks. Set the upper limit on the server, and answer with an error.'
        ]
      },
      {
        title: 'add a show button that keeps the cursor',
        body: [
          'Seeing the password is good for security: people can use long ones and still get them right. The control is a `<button type="button">`. Without that attribute, a button in a form **submits** it.',
          'Give it a name and a state in **one** way. Either the name stays "Show password" and `aria-pressed` says on or off, or the name changes between "Show password" and "Hide password" and there is no `aria-pressed`. Both at once gives "Hide password, pressed", and nobody knows what is on. The ARIA Authoring Practices say that the label of a toggle button must not change. This guide uses the fixed name.',
          { figure: 'focus' },
          'A click moves the focus to the button, so Nell would have to click back into the field. Calling `event.preventDefault()` in `onMouseDown` stops the focus from moving, and the click still happens. It worked with an emulated tap too.',
          'For a keyboard user nothing has to move. They reached the button with Tab, and pulling them away would be a surprise. One thing to know: when they go back with Shift+Tab, Chrome selected the whole password, so typing replaces it. Press the End key to add to it.'
        ]
      },
      {
        title: 'calculate the rules from the value',
        body: [
          'Do not keep `hasLength` or `strength` in state. Two copies of one fact can disagree, for example when a password manager fills the field and one handler is forgotten. Write a plain function that takes the password and returns the rules, and call it during rendering.',
          { figure: 'derive' },
          'Count characters with `[...password].length`. The property `length` counts units of UTF-16, so 8 seedlings, 🌱, count as 16. NIST asks to count each Unicode code point as one character.',
          { stepper: 'nell' }
        ]
      },
      {
        title: 'let a screen reader follow without shouting',
        body: [
          'Show the rules as a list. Each line has a mark for the eye, hidden with `aria-hidden`, and words for everybody: "done" or "to do". Colour is extra, never the only sign. Point `aria-describedby` of the input at the list and the strength line, and they are read when Nell enters the field.',
          'Do **not** make the list a live region. It would read three lines after almost every key. Instead, a hidden `role="status"` says "2 of 3 rules done". Its text changes only when the count changes, so it speaks a few times, not with each letter. Keep that element on the page from the start.',
          'Show no error while somebody is still typing for the first time. After a press on Create account, set `aria-invalid`, show one message, add its id to `aria-describedby`, and move the focus to the field. In React, the new attributes are on the page only after the next render, so wrap the two state changes in `flushSync` before calling `focus()`.'
        ]
      },
      {
        title: 'ask for the rules that help',
        body: [
          'Many forms still demand a capital, a number and a symbol. People answer with "Password1!", which follows every rule and is among the first guesses. The current revision of NIST SP 800-63B says that a site **shall not** impose such rules, and OWASP gives the same advice.',
          { figure: 'length' },
          { table: { title: 'What the current guidance says', head: ['Topic', 'NIST SP 800-63B, revision 4', 'OWASP Authentication Cheat Sheet'], rows: [['Shortest, password alone', '15 characters (required)', 'Shorter than 15 is weak'], ['Shortest, with a second step', '8 characters (required)', 'Shorter than 8 is weak'], ['Longest', 'Accept at least 64 (recommended)', 'At least 64'], ['Capitals, numbers, symbols', 'Must not be demanded', 'Should not be demanded'], ['Regular changes', 'Must not be forced; change after a leak', 'Avoid; change after a leak'], ['Known bad passwords', 'Must be checked against a blocklist', 'Block common and leaked ones']], note: 'NIST also requires a limit on failed sign-in attempts. Your company may have other rules. Say which you follow and why.' } },
          'The blocklist compares the **whole** password, not parts of it. So the long passphrase may contain "gate" or even the club name. What is refused is the club name alone, or with digits behind it, and the email address. A real list holds many thousands of leaked passwords and lives on the server. The four in the code are placeholders.'
        ]
      },
      {
        title: 'say only what you know about strength',
        body: [
          'A bar that turns green suggests that somebody has measured the password. Your function has not. It knows the length, a tiny list and two words about this club. So let it say just that: too short, on the list, accepted, long.',
          'Fifteen times the letter "a" passes these rules. Say this limit out loud in the interview, because it shows that you know what you built. A better estimate comes from **zxcvbn**, or its maintained TypeScript version zxcvbn-ts, which looks for common words, names, dates and keyboard patterns. OWASP names it for strength meters. It brings word lists with it, so load it only when somebody uses the field.',
          'Even a good estimator cannot know that Nell uses the same password on ten other sites. That is why the text for a long password ends with "use it on this site only".',
          { callout: { kind: 'staff', paras: ['Do not block the button for a "weak" rating from an estimator that the server does not run. Both sides should apply the same hard rules, and the estimate should stay advice.'] } }
        ]
      },
      {
        title: 'finish safely: managers, sending, server, tests',
        body: [
          'Let password managers work: do not block paste, do not split the field into boxes, do not clear it while they fill it. NIST requires that managers and autofill are allowed, and WCAG 3.3.8 treats blocking them as a barrier to signing in.',
          'When the form is sent, set `show` back to false, so that the password does not stay readable on the screen. Send it only over HTTPS. Never write it to the console, to analytics, to an error report or to a server log. Check that tools which record sessions or request bodies leave it out.',
          { figure: 'server' },
          'The server runs the rules **again**, refuses very long input, normalises the text, and stores a salted hash. OWASP recommends Argon2id with at least 19 MiB of memory, 2 passes and parallelism 1. A normal fast hash is not suitable, because it lets a thief try guesses very quickly.',
          'For tests, type, paste, press the button with mouse and keyboard, and submit a bad and a good password. Check the type of the field, the pressed state, the focus and `aria-invalid`. These are the promises.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to say while you type' },
      { ordered: ['"`new-password`, so that a manager can suggest one."', '"The button is `type=button` with `aria-pressed` and a fixed name."', '"Rules are derived, not stored."', '"No error before a try."', '"Length and a blocklist, no symbol rules."', '"The server repeats all of it and stores a hash."'] }
    ],
    staffIntro: 'A staff-level answer looks past the field: where the leaked-password check lives, how sign-in resists guessing, how to live without passwords, and what never to record.',
    staffPoints: [
      { title: 'Check for leaked passwords without sending the password', body: [
        'The Pwned Passwords service takes only the first 5 characters of a SHA-1 hash of the password. It answers with all endings of hashes that start like this, and your server looks for its own among them. The service never learns which one you asked about. SHA-1 is used here only for this lookup, never for storing.',
        'Decide what happens when the service does not answer. Most teams let the sign-up go on and check a local list, because a broken helper should not close the club.'
      ] },
      { title: 'The form is one layer of several', body: [
        'Strong passwords do not stop somebody who tries one leaked password on many accounts. That needs limits on attempts, a second sign-in step, and messages that do not reveal whether an email has an account.',
        { callout: { kind: 'staff', paras: ['Be careful with lockouts. Locking an account after a few wrong tries lets a stranger lock Nell out on purpose. Slowing down the attempts, per account and per source, is usually kinder. NIST asks for a limit; how you build it is a product decision.'] } }
      ] },
      { title: 'Offer a way without a password', body: [
        'A **passkey** is a key pair kept by the device or the password manager. The site stores only the public half, so there is no password to steal from it, and it works only on the right site. Offer it next to the password, and plan what a member does after losing the device.',
        'For a small club, signing in through a service that members already use may be safer than storing passwords at all. That is worth saying before you polish the field.'
      ] },
      { title: 'Keep the password out of your own tools', body: [
        'Most leaks of this kind come from helpful software: an error reporter that captures form state, a session replay, a debug line that prints the whole request. Make masking the default in those tools, and review it when a new one is added.',
        'In the form itself, keep the password only as long as needed. React state is not a safe: it is ordinary memory, and browser extensions with access to the page can read the field. After a successful sign-up, leave the page or clear the form.'
      ] }
    ],
    walks: [
      { label: 'NewPasswordForm.jsx: the whole sign-up form', lang: 'jsx', code: "// NewPasswordForm.jsx: opening an account at the seed swap club\nimport { useId, useRef, useState } from 'react';\nimport { flushSync } from 'react-dom';\nimport { PasswordInput } from './PasswordInput.jsx';\nimport { checkPassword } from './rules.js';\n\nexport function NewPasswordForm({ onCreate }) {\n  const [email, setEmail] = useState('');\n  const [password, setPassword] = useState('');\n  const [show, setShow] = useState(false);\n  const [tried, setTried] = useState(false);\n  const field = useRef(null);\n  const id = useId();\n\n  // Derived during rendering, never stored.\n  const { rules, strength, ok } = checkPassword(password, email);\n  const met = rules.filter(rule => rule.ok).length;\n  const invalid = tried && !ok;\n\n  function handleSubmit(event) {\n    event.preventDefault();\n    // Render now, so the field is hidden and marked before it gets focus.\n    flushSync(() => { setShow(false); setTried(true); });\n    if (!ok) { field.current.focus(); return; }\n    onCreate({ email, password });\n  }\n\n  return (\n    <form method=\"post\" onSubmit={handleSubmit}>\n      <label htmlFor={`${id}email`}>Email</label>\n      <input id={`${id}email`} name=\"email\" type=\"email\" required\n        autoComplete=\"username\" value={email}\n        onChange={e => setEmail(e.target.value)} />\n\n      <label htmlFor={id}>New password</label>\n      <PasswordInput\n        id={id} ref={field} show={show} onToggle={() => setShow(s => !s)}\n        autoComplete=\"new-password\"\n        value={password} onChange={e => setPassword(e.target.value)}\n        aria-invalid={invalid}\n        aria-describedby={`${id}rules ${id}strength${invalid ? ` ${id}error` : ''}`}\n      />\n\n      <ul id={`${id}rules`}>\n        {rules.map(rule => (\n          <li key={rule.id} className={rule.ok ? 'met' : 'unmet'}>\n            <span aria-hidden=\"true\">{rule.ok ? '✓ ' : '○ '}</span>\n            {rule.text}: {rule.ok ? 'done' : 'to do'}\n          </li>\n        ))}\n      </ul>\n      <p id={`${id}strength`}>Strength: {strength}</p>\n      {invalid && (\n        <p id={`${id}error`} role=\"alert\" className=\"error\">\n          This password cannot be used yet. See the rules marked “to do”.\n        </p>\n      )}\n      <p role=\"status\" className=\"visually-hidden\">\n        {password ? `${met} of ${rules.length} rules done` : ''}\n      </p>\n      <button type=\"submit\">Create account</button>\n    </form>\n  );\n}",
        notes: [
          'State holds what Nell typed and two switches, `show` and `tried`. Rules, strength and `ok` are calculated in the line with `checkPassword`.',
          '`handleSubmit` stops the normal sending, hides the password and marks the try. `flushSync` makes React render at once, so the field already has `aria-invalid` when it receives the focus.',
          'The status text contains only a count. The error has `role="alert"` and exists only after a failed try; it goes away when the password becomes acceptable.',
          '`onCreate` receives the values. A real one sends them with POST over HTTPS and shows what the server answers.'
        ] },
      { label: 'PasswordInput.jsx: the field and its show button', lang: 'jsx', code: "// PasswordInput.jsx: a password field with its show button\nexport function PasswordInput({ id, show, onToggle, ...rest }) {\n  // In React 19 a function component receives ref as a normal prop.\n  return (\n    <div className=\"password-row\">\n      <input\n        id={id}\n        name=\"password\"\n        type={show ? 'text' : 'password'}\n        autoCapitalize=\"none\"\n        spellCheck={false}\n        {...rest}\n      />\n      <button\n        type=\"button\"                             // not a submit button\n        aria-pressed={show}                       // the state\n        aria-controls={id}\n        onMouseDown={e => e.preventDefault()}     // focus stays in the field\n        onClick={onToggle}\n      >\n        Show password\n      </button>\n    </div>\n  );\n}",
        notes: [
          'The parent owns `show`, because it must hide the password on submit.',
          '`...rest` passes `autoComplete`, the ARIA attributes, the value and the `ref` on to the input.',
          'In Chrome 159, switching the type while the field had focus kept the cursor position, so no code restores it. Test this in the browsers that you support.'
        ] },
      { label: 'rules.js: the rules and the strength text', lang: 'js', code: "// rules.js: everything is calculated from what is in the field\nexport const MIN = 15; // the club has no second sign-in step\n\n// Four examples. A real list has many thousands, and lives on the server.\nconst COMMON = new Set(['passwordpassword', '123456789012345', 'qwertyuiopasdfgh', 'password1!']);\n\nexport function checkPassword(password, email = '') {\n  // Count characters, not UTF-16 units: '🌱'.length is 2.\n  const length = [...password].length;\n  const lower = password.toLowerCase();\n  // Compare the WHOLE password, with spaces and a number at the end removed.\n  const core = lower.replace(/\\s/g, '').replace(/[\\d!?.]+$/, '');\n  const address = email.toLowerCase();\n  const expected = ['hedgerowseedswap', address, address.split('@')[0]].filter(Boolean);\n  const typed = password !== '';\n\n  const rules = [\n    { id: 'length', text: `At least ${MIN} characters`, ok: length >= MIN },\n    { id: 'common', text: 'Not a common password', ok: typed && !COMMON.has(lower) },\n    { id: 'own', text: 'Not just the club name or your email',\n      ok: typed && !expected.includes(core) && !expected.includes(lower) }\n  ];\n\n  let strength = 'nothing typed yet';\n  if (typed && (!rules[1].ok || !rules[2].ok)) strength = 'weak, this would be guessed early';\n  else if (typed && length < MIN) strength = `too short, ${MIN - length} more to go`;\n  else if (typed && length < 20) strength = 'accepted, a longer one is better';\n  else if (typed) strength = 'long, use it on this site only';\n\n  return { rules, strength, ok: rules.every(rule => rule.ok) };\n}",
        notes: [
          '`core` removes spaces and trailing digits, so "Hedgerow Seed Swap 2026" is recognised as the club name. The comparison is with the whole text, never a part.',
          'Every rule is "to do" while the field is empty, because of `typed`.',
          'The function has no React in it. The server can import the same file.'
        ] },
      { label: 'SignInForm.jsx: current-password and no rules', lang: 'jsx', code: "// SignInForm.jsx: signing in later. No rules here.\nimport { useId, useState } from 'react';\nimport { PasswordInput } from './PasswordInput.jsx';\n\nexport function SignInForm({ onSignIn }) {\n  const [show, setShow] = useState(false);\n  const id = useId();\n\n  function handleSubmit(event) {\n    event.preventDefault();\n    setShow(false);\n    const data = new FormData(event.currentTarget); // read, do not store\n    onSignIn({ email: data.get('email'), password: data.get('password') });\n  }\n\n  return (\n    <form method=\"post\" onSubmit={handleSubmit}>\n      <label htmlFor={`${id}email`}>Email</label>\n      <input id={`${id}email`} name=\"email\" type=\"email\"\n        autoComplete=\"username\" required />\n      <label htmlFor={id}>Password</label>\n      <PasswordInput id={id} show={show} onToggle={() => setShow(s => !s)}\n        autoComplete=\"current-password\" required />\n      <button type=\"submit\">Sign in</button>\n    </form>\n  );\n}",
        notes: [
          'No rules and no strength here. An old password may not meet today\'s rules, and a sign-in form must still accept it.',
          'The fields are not controlled. The values are read once from the form when it is sent.'
        ] },
      { label: 'server.mjs: check again, then hash', lang: 'js', code: "// server.mjs: the server checks again. Node 24.7 or newer has Argon2.\nimport { argon2Sync, randomBytes } from 'node:crypto';\nimport { checkPassword } from './rules.js';\n\nexport function createAccount({ email, password }) {\n  if (typeof password !== 'string' || [...password].length > 128) {\n    return { status: 400, error: 'password-invalid' };\n  }\n  const normal = password.normalize('NFC'); // same letters, same bytes\n  if (!checkPassword(normal, email).ok) {\n    return { status: 400, error: 'password-rejected' }; // never echo it\n  }\n  const salt = randomBytes(16);\n  const hash = argon2Sync('argon2id', {\n    message: normal, nonce: salt,\n    memory: 19456, passes: 2, parallelism: 1, // memory in KiB: 19 MiB\n    tagLength: 32\n  });\n  // Store the salt, the hash and the settings. Not the password.\n  return { status: 201, record: { email, salt, hash } };\n}\n\nconsole.log(createAccount({ email: 'nell@example.org', password: 'sunflower' }).error);\nconsole.log(createAccount({ email: 'nell@example.org', password: 'hedgerowseedswap2026' }).error);\nconst made = createAccount({ email: 'nell@example.org', password: 'my beans climb the old gate' });\nconsole.log(made.status, made.record.hash.length, 'bytes');",
        notes: [
          'The server limits the length first, because hashing very long input costs time.',
          'It was run with Node 26.15.1 and printed `password-rejected`, `password-rejected` and `201 32 bytes`. Argon2 is built into Node from 24.7, and a common library does the same on older versions.',
          'A real route also limits attempts, and answers with an error code, never with the password.'
        ] },
      { label: 'Password.test.jsx: focus, state and errors', lang: 'jsx', code: "// Password.test.jsx: npx vitest run --environment jsdom\nimport { StrictMode } from 'react';\nimport { render, screen, cleanup } from '@testing-library/react';\nimport userEvent from '@testing-library/user-event';\nimport { afterEach, expect, test, vi } from 'vitest';\nimport { NewPasswordForm } from './NewPasswordForm.jsx';\nimport { checkPassword } from './rules.js';\n\nafterEach(cleanup);\n\nfunction setup() {\n  const onCreate = vi.fn();\n  render(<StrictMode><NewPasswordForm onCreate={onCreate} /></StrictMode>);\n  return {\n    onCreate,\n    user: userEvent.setup(),\n    field: screen.getByLabelText('New password'),\n    toggle: screen.getByRole('button', { name: 'Show password' }),\n    send: screen.getByRole('button', { name: 'Create account' })\n  };\n}\n\ntest('rules count characters, and compare the whole password', () => {\n  expect(checkPassword('🌱'.repeat(8)).rules[0].ok).toBe(false); // length 16\n  expect(checkPassword('hedgerowseedswap2026').ok).toBe(false);\n  expect(checkPassword('the hedgerow seed swap is fun').ok).toBe(true);\n});\n\ntest('the toggle keeps focus in the field and says its state', async () => {\n  const { user, field, toggle } = setup();\n  await user.type(field, 'sunflower');\n  await user.click(toggle);\n  expect(field.type).toBe('text');\n  expect(toggle.getAttribute('aria-pressed')).toBe('true');\n  expect(document.activeElement).toBe(field);\n});\n\ntest('the toggle works with the keyboard', async () => {\n  const { user, field, toggle } = setup();\n  toggle.focus();\n  await user.keyboard('{Enter}');\n  expect(field.type).toBe('text');\n  await user.keyboard(' ');\n  expect(field.type).toBe('password');\n});\n\ntest('paste works and the status counts the rules', async () => {\n  const { user, field } = setup();\n  await user.click(field);\n  await user.paste('my beans climb the old gate');\n  expect(field.value).toBe('my beans climb the old gate');\n  expect(screen.getByRole('status').textContent).toBe('3 of 3 rules done');\n});\n\ntest('no error before a try; hidden and marked after it', async () => {\n  const { user, field, toggle, send, onCreate } = setup();\n  await user.type(screen.getByLabelText('Email'), 'nell@example.org');\n  await user.type(field, 'sunflower');\n  await user.click(toggle);\n  expect(field.getAttribute('aria-invalid')).toBe('false');\n  await user.click(send);\n  expect(field.type).toBe('password');\n  expect(field.getAttribute('aria-invalid')).toBe('true');\n  expect(document.activeElement).toBe(field);\n  expect(screen.getByRole('alert').textContent).toContain('cannot be used yet');\n  expect(onCreate).not.toHaveBeenCalled();\n});\n\ntest('a good password is sent once, and nothing is logged', async () => {\n  const log = vi.spyOn(console, 'log');\n  const { user, field, send, onCreate } = setup();\n  await user.type(screen.getByLabelText('Email'), 'nell@example.org');\n  await user.type(field, 'my beans climb the old gate');\n  await user.click(send);\n  expect(onCreate).toHaveBeenCalledTimes(1);\n  expect(log).not.toHaveBeenCalled();\n});",
        notes: [
          '`userEvent` behaves like a person: it moves focus on a click unless `mousedown` is cancelled, so the focus test is meaningful.',
          'All six tests passed with Vitest 5.1.2, jsdom, React 19.3.1 and StrictMode. The focus behaviour was checked in Chrome as well. jsdom cannot test a password manager.'
        ] }
    ],
    demos: [
      {
        title: 'Open an account',
        intro: '**Do not type a real password here.** Make one up. The demo sends and stores nothing, and clears the field after a successful try. It is the working field in plain JavaScript.',
        markup: '<form class="pf-form" method="post" autocomplete="off"><div class="demo-controls"><label>Email <input type="email" class="pf-email" value="nell@example.org"></label><label>New password <input type="password" class="pf-pass" autocomplete="off" autocapitalize="none" spellcheck="false" aria-invalid="false"></label><button type="button" class="pf-show" aria-pressed="false">Show password</button><button type="submit">Create account</button></div><div class="demo-stage"><ul class="pf-rules"></ul><p class="pf-strength"></p><p class="pf-error"></p><p class="pf-status" role="status"></p></div></form><p class="demo-readout pf-read" aria-live="polite"></p>',
        css: '.pf-pass{min-width:14em}.pf-rules{list-style:none;padding-left:0}.pf-rules .is-met{color:#4ade80}.pf-error{color:#f87171;font-weight:700}.pf-pass[aria-invalid="true"]{border:2px solid #f87171}.pf-status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}:root[data-theme="light"] .pf-rules .is-met{color:#15803d}:root[data-theme="light"] .pf-error{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), field = $('.pf-pass'), btn = $('.pf-show'), n = 'pf' + Math.floor(Math.random() * 1e9);
          const COMMON = ['passwordpassword', '123456789012345', 'qwertyuiopasdfgh', 'password1!'];
          let tried = false;
          $('.pf-rules').id = n + 'r'; $('.pf-strength').id = n + 's'; $('.pf-error').id = n + 'e'; field.id = n + 'f'; btn.setAttribute('aria-controls', field.id);
          function check(password, email) {
            const length = [...password].length, lower = password.toLowerCase(), core = lower.replace(/\s/g, '').replace(/[\d!?.]+$/, ''), address = email.toLowerCase();
            const expected = ['hedgerowseedswap', address, address.split('@')[0]].filter(Boolean), typed = password !== '';
            const rules = [['At least 15 characters', length >= 15], ['Not a common password', typed && !COMMON.includes(lower)], ['Not just the club name or your email', typed && !expected.includes(core) && !expected.includes(lower)]];
            let strength = 'nothing typed yet';
            if (typed && (!rules[1][1] || !rules[2][1])) strength = 'weak, this would be guessed early';
            else if (typed && length < 15) strength = 'too short, ' + (15 - length) + ' more to go';
            else if (typed && length < 20) strength = 'accepted, a longer one is better';
            else if (typed) strength = 'long, use it on this site only';
            return { rules, strength, ok: rules.every(r => r[1]) };
          }
          function draw() {
            const r = check(field.value, $('.pf-email').value), invalid = tried && !r.ok;
            G.put($('.pf-rules'), r.rules.map(([text, ok]) => G.el('li', { class: ok ? 'is-met' : null }, G.el('span', { 'aria-hidden': 'true' }, ok ? '✓ ' : '○ '), text + (ok ? ': done' : ': to do'))));
            G.put($('.pf-strength'), 'Strength: ' + r.strength);
            const err = invalid ? 'This password cannot be used yet. See the rules marked “to do”.' : '';
            if ($('.pf-error').textContent !== err) { if (err) $('.pf-error').setAttribute('role', 'alert'); else $('.pf-error').removeAttribute('role'); G.put($('.pf-error'), err); }
            field.setAttribute('aria-invalid', String(invalid));
            field.setAttribute('aria-describedby', n + 'r ' + n + 's' + (invalid ? ' ' + n + 'e' : ''));
            const count = field.value ? r.rules.filter(x => x[1]).length + ' of 3 rules done' : '';
            if ($('.pf-status').textContent !== count) G.put($('.pf-status'), count);
            return r;
          }
          function show(on) { field.type = on ? 'text' : 'password'; btn.setAttribute('aria-pressed', String(on)); }
          btn.addEventListener('mousedown', e => e.preventDefault());
          btn.addEventListener('click', () => { const on = field.type === 'password'; show(on); G.put($('.pf-read'), on ? 'The password is visible.' : 'The password is hidden.'); });
          field.addEventListener('input', draw); $('.pf-email').addEventListener('input', draw);
          $('.pf-form').addEventListener('submit', e => {
            e.preventDefault(); show(false); tried = true;
            if (!draw().ok) { field.focus(); G.put($('.pf-read'), 'Not accepted. The field is hidden again and has the focus.'); return; }
            field.value = ''; tried = false; draw(); G.put($('.pf-read'), 'Accepted. Nothing was sent or stored, and the field has been cleared.');
          });
          draw(); G.put($('.pf-read'), 'Type a made-up password.');
        },
        read: 'Type sunflower, then click Show password: you can go on typing without clicking back. Press Create account to see the error. Then try hedgerowseedswap2026, and after that a sentence of your own invention with 20 or more characters. With the keyboard, Tab to the button and press Space.'
      },
      {
        title: 'Old rules against current rules',
        intro: 'Choose one of the examples. No typing is needed, and none of these should ever be used as a real password.',
        markup: '<div class="demo-controls"><label>Example <select class="po-pick"><option value="Password1!">Password1!</option><option value="sunflower">sunflower</option><option value="hedgerowseedswap2026">hedgerowseedswap2026</option><option value="my beans climb the old gate">my beans climb the old gate</option><option value="aaaaaaaaaaaaaaa">aaaaaaaaaaaaaaa</option><option value="🌱🌱🌱🌱🌱🌱🌱🌱">8 seedlings 🌱</option></select></label></div><div class="demo-stage"><table><tbody class="po-rows"></tbody></table></div><p class="demo-readout po-read" aria-live="polite"></p>',
        css: '.po-rows th{text-align:left}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function update() {
            const p = $('.po-pick').value, chars = [...p].length;
            const old = p.length >= 8 && /[A-Z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);
            const core = p.toLowerCase().replace(/\s/g, '').replace(/[\d!?.]+$/, '');
            const bad = p.toLowerCase() === 'password1!' || core === 'hedgerowseedswap';
            const now = bad ? 'refused: expected or common' : chars < 15 ? 'refused: too short' : 'accepted';
            G.put($('.po-rows'), [['Characters (code points)', chars], ['JavaScript length', p.length], ['8+, capital, number, symbol', old ? 'accepted' : 'refused'], ['15+ and not on the list', now]].map(([a, b]) => G.el('tr', {}, G.el('th', { scope: 'row' }, a), G.el('td', {}, String(b)))));
            G.put($('.po-read'), 'Old rules: ' + (old ? 'accepted' : 'refused') + '. Current rules: ' + now + '.');
          }
          $('.po-pick').addEventListener('change', update); update();
        },
        read: 'The old rules accept the first example and refuse the long sentence. The current rules do the opposite. They also accept fifteen times the letter a, which is the limit of a length rule and a short list.'
      }
    ],
    mistakes: [
      { wrong: 'I keep `isLongEnough` and `strength` in state and update them in `onChange`.', right: 'Calculate them while rendering. There is then nothing that can get out of step.' },
      { wrong: 'The show button says "Hide password" and also has `aria-pressed="true"`.', right: 'Choose one: a fixed name with `aria-pressed`, or a changing name without it.' },
      { wrong: 'A `<span>` with an eye icon is enough as a toggle.', right: 'It has no focus, no keys and no name. Use `<button type="button">`.' },
      { wrong: 'Capitals, numbers and symbols make passwords safe.', right: 'Current NIST guidance forbids demanding them. Ask for length and refuse known passwords.' },
      { wrong: 'I block paste so that people type the password carefully.', right: 'That stops password managers and leads to shorter passwords. Allow paste.' },
      { wrong: 'I show "too short" in red from the first letter and announce it.', right: 'The list already says "to do". Show an error after a try, and announce only changes of the count.' },
      { wrong: 'The page checks the rules, so the server can trust the value.', right: 'Requests can be sent without the page. The server checks again, limits attempts and stores only a hash.' }
    ],
    say: [
      'It is a controlled input, and its type is `password` or `text` depending on one boolean. The toggle is a `type="button"` with a fixed name and `aria-pressed`, and it cancels `mousedown` so that the focus stays in the field.',
      'Rules and strength are derived from the value. The rules are a list with words, connected by `aria-describedby`, and a status region announces only how many are done. `aria-invalid` and an error appear after a try.',
      'I use `autocomplete="new-password"` here and `current-password` on sign-in, allow paste, and set no `maxLength`. For the policy I follow NIST: at least 15 characters when the password is the only factor, no composition rules, and a blocklist.',
      'My strength text is not a real estimator; zxcvbn would be. The server repeats the checks, limits attempts, hashes with Argon2id, and the password never goes into a log.'
    ],
    follow: [
      ['Do you still need a "confirm password" field?', 'With a show button and a password manager, often not. It doubles the typing on a phone, and a typing mistake can be checked by looking. A reset flow must exist anyway. If the team wants it, give it `new-password` too and compare after a try.'],
      ['Should the button be disabled while the rules are not met?', 'I would not. A disabled button gives no reason, and it is skipped by Tab, so some people never find out what is wrong. A working button that shows the error and moves to the field explains itself.'],
      ['How do you make a password manager generate a fitting password?', '`autocomplete="new-password"` invites it. The simplest help is not to have odd rules: a long random password then passes everywhere. I would test with the managers our users have.'],
      ['Why hide the password again on submit?', 'The person has finished typing, and the page may stay open while the server answers. It should not stay readable for whoever walks past. NIST speaks of offering to show it until it is submitted.'],
      ['Is it safe to keep the password in React state?', 'It is as safe as the field itself: both are in the memory of the page. The real risks are scripts you did not check and tools that record state. Keep it local to the form, never put it in a global store, a URL or local storage.']
    ],
    quiz: [
      ['A button in the form has no `type`. What happens when Nell presses it to see her password?', 'The form is submitted, because `submit` is the default for a button in a form.'],
      ['`password.length` is 16 for 8 seedlings. How many characters does NIST count?', '8, one for each code point. Count with `[...password].length`.'],
      ['Is "hedgerowseedswap2026" accepted? It has 20 characters.', 'No. Without the year it is the name of the club, which is on the list of expected passwords.'],
      ['Is "my beans climb the old gate" accepted although it has no capital, number or symbol?', 'Yes. It has 27 characters and is on no list. Composition rules are not used.'],
      ['Which `autocomplete` value does the sign-in form use?', '`current-password`, so that the manager fills the stored password. `new-password` is for making one.'],
      ['Why is the rules list not inside a live region?', 'It would be read out again and again while typing. A short count in a status region is enough.'],
      ['Somebody sends "sunflower" straight to the server. What happens with the code here?', 'It answers 400 with `password-rejected`, because it runs `checkPassword` again. Without that line, the account would be created.']
    ],
    takeaways: [
      'Use `new-password` for new and `current-password` for existing passwords.',
      'The show control is a `type="button"` with one naming method.',
      'Cancel `mousedown` on it, so that the focus stays in the field.',
      'Derive rules and strength from the value.',
      'Error and `aria-invalid` come after a try.',
      'Ask for length and refuse known passwords; do not demand symbols.',
      'Allow paste and managers, and never log the password.',
      'The server checks again and stores only a salted, slow hash.'
    ],
    related: ['html-forms', 'security-basics', 'accessibility-basics', 'state', 'textarea-character-counter'],
    staff: [
      'Check leaked passwords on the server by sending only a hash prefix.',
      'Limit sign-in attempts without letting strangers lock members out.',
      'Offer passkeys, and plan for a lost device.',
      'Mask password fields in replay, analytics and error tools by default.'
    ],
    sources: [
      ['NIST SP 800-63B, revision 4: Authentication and Authenticator Management', 'https://pages.nist.gov/800-63-4/sp800-63b.html'],
      ['OWASP: Authentication Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html'],
      ['OWASP: Password Storage Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html'],
      ['OWASP: Logging Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html'],
      ['ARIA Authoring Practices: button pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/button/'],
      ['WCAG 2.2: Understanding Accessible Authentication', 'https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html'],
      ['MDN: the autocomplete attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete'],
      ['MDN: spellcheck, security and privacy', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/spellcheck'],
      ['MDN: aria-invalid', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid'],
      ['zxcvbn-ts: documentation', 'https://zxcvbn-ts.github.io/zxcvbn/']
    ],
    portal: {
      good: [
        'Input type follows a `show` flag; `type="button"` toggle with `aria-pressed`; rules derived from the value; `aria-describedby`, and `aria-invalid` only after a try; `new-password`.',
        'Length and a blocklist instead of symbol rules, paste allowed, never logged, server checks again and hashes with Argon2id.'
      ],
      code: { lang: 'jsx', tags: ['react', 'forms', 'security'], src: "<input type={show ? 'text' : 'password'} autoComplete=\"new-password\"\n  aria-describedby={rulesId} aria-invalid={tried && !ok} />\n<button type=\"button\" aria-pressed={show}\n  onMouseDown={e => e.preventDefault()} onClick={toggle}>Show password</button>" }
    }
  });
})();
